import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { Construct } from 'constructs';

export class SentimentAnalysisStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '120120252026';

    // DynamoDB table for feedback storage
    const feedbackTable = new dynamodb.Table(this, `FeedbackTable${suffix}`, {
      tableName: `Feedback${suffix}`,
      partitionKey: { name: 'feedbackId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Enable auto scaling
    feedbackTable.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    feedbackTable.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    // IAM role for Lambda functions
    const lambdaRole = new iam.Role(this, `LambdaRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'dynamodb:PutItem',
                'dynamodb:GetItem',
                'dynamodb:UpdateItem',
                'dynamodb:Scan',
                'dynamodb:Query',
              ],
              resources: [feedbackTable.tableArn],
            }),
          ],
        }),
        BedrockAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['bedrock:InvokeModel'],
              resources: [
                `arn:aws:bedrock:us-east-1:${this.account}:inference-profile/global.anthropic.claude-sonnet-4-20250514-v1:0`,
                `arn:aws:bedrock:*::foundation-model/anthropic.claude-sonnet-4-20250514-v1:0`,
              ],
            }),
          ],
        }),
      },
    });

    // Lambda function for submitting feedback
    const submitFeedbackFunction = new lambda.Function(this, `SubmitFeedback${suffix}`, {
      functionName: `submitFeedback${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
const { DynamoDBClient, PutItemCommand } = require('@aws-sdk/client-dynamodb');
const { randomUUID } = require('crypto');

const dynamodb = new DynamoDBClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const body = JSON.parse(event.body);
    const { text } = body;

    if (!text || text.trim().length === 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Feedback text is required' }),
      };
    }

    if (text.length > 5000) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Feedback text exceeds 5000 characters' }),
      };
    }

    const feedbackId = randomUUID();
    const timestamp = new Date().toISOString();

    await dynamodb.send(new PutItemCommand({
      TableName: 'Feedback${suffix}',
      Item: {
        feedbackId: { S: feedbackId },
        text: { S: text },
        timestamp: { S: timestamp },
        status: { S: 'pending' },
      },
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ feedbackId, status: 'submitted' }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
      `),
      environment: {
        TABLE_NAME: feedbackTable.tableName,
      },
    });

    // Lambda function for sentiment analysis
    const analyzeSentimentFunction = new lambda.Function(this, `AnalyzeSentiment${suffix}`, {
      functionName: `analyzeSentiment${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
      code: lambda.Code.fromInline(`
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');
const { DynamoDBClient, UpdateItemCommand, ScanCommand } = require('@aws-sdk/client-dynamodb');

const bedrock = new BedrockRuntimeClient({ region: 'us-east-1' });
const dynamodb = new DynamoDBClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  try {
    // Get pending feedback items
    const scanResult = await dynamodb.send(new ScanCommand({
      TableName: 'Feedback${suffix}',
      FilterExpression: '#status = :status',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': { S: 'pending' } },
    }));

    for (const item of scanResult.Items || []) {
      const feedbackId = item.feedbackId.S;
      const text = item.text.S;

      try {
        const prompt = \`Analyze the sentiment of this customer feedback and respond with only a JSON object in this exact format:
{"sentiment": "positive|negative|neutral", "confidence": 0.85}

Customer feedback: "\${text}"\`;

        const response = await bedrock.send(new InvokeModelCommand({
          modelId: 'global.anthropic.claude-sonnet-4-20250514-v1:0',
          body: JSON.stringify({
            anthropic_version: 'bedrock-2023-05-31',
            max_tokens: 100,
            messages: [{ role: 'user', content: prompt }],
          }),
          contentType: 'application/json',
        }));

        const responseBody = JSON.parse(new TextDecoder().decode(response.body));
        const content = responseBody.content[0].text;
        
        // Extract JSON from markdown-wrapped response
        const jsonMatch = content.match(/\`\`\`json\\s*([\\s\\S]*?)\\s*\`\`\`/) || content.match(/({[^}]*})/);
        const analysisResult = JSON.parse(jsonMatch ? jsonMatch[1] : content);

        await dynamodb.send(new UpdateItemCommand({
          TableName: 'Feedback${suffix}',
          Key: { feedbackId: { S: feedbackId } },
          UpdateExpression: 'SET sentiment = :sentiment, confidence = :confidence, #status = :status',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: {
            ':sentiment': { S: analysisResult.sentiment },
            ':confidence': { N: analysisResult.confidence.toString() },
            ':status': { S: 'processed' },
          },
        }));
      } catch (error) {
        console.error(\`Error processing feedback \${feedbackId}:\`, error);
        await dynamodb.send(new UpdateItemCommand({
          TableName: 'Feedback${suffix}',
          Key: { feedbackId: { S: feedbackId } },
          UpdateExpression: 'SET #status = :status',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: { ':status': { S: 'error' } },
        }));
      }
    }

    return { statusCode: 200, body: JSON.stringify({ processed: scanResult.Items?.length || 0 }) };
  } catch (error) {
    console.error('Error:', error);
    return { statusCode: 500, body: JSON.stringify({ error: 'Internal server error' }) };
  }
};
      `),
      environment: {
        TABLE_NAME: feedbackTable.tableName,
      },
    });

    // Lambda function for getting feedback
    const getFeedbackFunction = new lambda.Function(this, `GetFeedback${suffix}`, {
      functionName: `getFeedback${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
const { DynamoDBClient, ScanCommand } = require('@aws-sdk/client-dynamodb');

const dynamodb = new DynamoDBClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const limit = parseInt(event.queryStringParameters?.limit || '20');
    
    const result = await dynamodb.send(new ScanCommand({
      TableName: 'Feedback${suffix}',
      Limit: limit,
    }));

    const items = (result.Items || []).map(item => ({
      feedbackId: item.feedbackId?.S,
      text: item.text?.S,
      timestamp: item.timestamp?.S,
      sentiment: item.sentiment?.S,
      confidence: item.confidence?.N ? parseFloat(item.confidence.N) : null,
      status: item.status?.S,
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ items }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
      `),
      environment: {
        TABLE_NAME: feedbackTable.tableName,
      },
    });

    // Lambda function for dashboard stats
    const getDashboardStatsFunction = new lambda.Function(this, `GetDashboardStats${suffix}`, {
      functionName: `getDashboardStats${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      role: lambdaRole,
      code: lambda.Code.fromInline(`
const { DynamoDBClient, ScanCommand } = require('@aws-sdk/client-dynamodb');

const dynamodb = new DynamoDBClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const result = await dynamodb.send(new ScanCommand({
      TableName: 'Feedback${suffix}',
    }));

    const items = result.Items || [];
    const totalFeedback = items.length;
    
    const sentimentCounts = { positive: 0, negative: 0, neutral: 0 };
    const recentFeedback = [];

    items.forEach(item => {
      const sentiment = item.sentiment?.S;
      if (sentiment && sentimentCounts.hasOwnProperty(sentiment)) {
        sentimentCounts[sentiment]++;
      }
      
      if (item.status?.S === 'processed') {
        recentFeedback.push({
          feedbackId: item.feedbackId?.S,
          text: item.text?.S?.substring(0, 100) + (item.text?.S?.length > 100 ? '...' : ''),
          timestamp: item.timestamp?.S,
          sentiment: item.sentiment?.S,
          confidence: item.confidence?.N ? parseFloat(item.confidence.N) : null,
        });
      }
    });

    recentFeedback.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        totalFeedback,
        sentimentDistribution: sentimentCounts,
        recentFeedback: recentFeedback.slice(0, 10),
      }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
      `),
      environment: {
        TABLE_NAME: feedbackTable.tableName,
      },
    });

    // API Gateway
    const api = new apigateway.RestApi(this, `SentimentAPI${suffix}`, {
      restApiName: `SentimentAnalysisAPI${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    // API endpoints
    const feedbackResource = api.root.addResource('feedback');
    feedbackResource.addMethod('POST', new apigateway.LambdaIntegration(submitFeedbackFunction));
    feedbackResource.addMethod('GET', new apigateway.LambdaIntegration(getFeedbackFunction));

    const dashboardResource = api.root.addResource('dashboard');
    const statsResource = dashboardResource.addResource('stats');
    statsResource.addMethod('GET', new apigateway.LambdaIntegration(getDashboardStatsFunction));

    // Output API Gateway URL
    new cdk.CfnOutput(this, 'ApiGatewayUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    // Schedule sentiment analysis to run every minute
    const rule = new events.Rule(this, `AnalysisSchedule${suffix}`, {
      schedule: events.Schedule.rate(cdk.Duration.minutes(1)),
    });
    rule.addTarget(new targets.LambdaFunction(analyzeSentimentFunction));
  }
}
