# Technical Design Document

## Architecture Overview

The Sentiment Analysis Dashboard follows a serverless architecture using AWS services. The system consists of a React frontend hosted locally, API Gateway for REST endpoints, Lambda functions for business logic, DynamoDB for data storage, and Amazon Bedrock with Claude 4 for sentiment analysis.

## System Components

### Frontend Layer
- **Technology**: React.js application
- **Hosting**: Local development server
- **Responsibilities**: User interface, feedback submission, dashboard visualization
- **Communication**: REST API calls to API Gateway

### API Layer
- **Service**: Amazon API Gateway
- **Type**: REST API
- **Endpoints**:
  - POST /feedback - Submit new feedback
  - GET /feedback - Retrieve feedback list with pagination
  - GET /feedback/{id} - Get specific feedback details
  - GET /dashboard/stats - Get sentiment statistics

### Business Logic Layer
- **Service**: AWS Lambda
- **Runtime**: Node.js 18.x
- **Functions**:
  - `submitFeedback` - Process feedback submission
  - `analyzeSentiment` - Perform sentiment analysis using Bedrock
  - `getFeedback` - Retrieve feedback data
  - `getDashboardStats` - Calculate sentiment statistics

### AI/ML Layer
- **Service**: Amazon Bedrock
- **Model**: Claude 4 (Anthropic)
- **Purpose**: Sentiment analysis processing
- **Input**: Customer feedback text
- **Output**: Sentiment classification (positive, negative, neutral) and confidence score

### Data Layer
- **Service**: Amazon DynamoDB
- **Tables**:
  - `Feedback` - Stores feedback data and sentiment results
    - Partition Key: `feedbackId` (String)
    - Attributes: `text`, `timestamp`, `sentiment`, `confidence`, `status`

## Data Flow

1. User submits feedback through React frontend
2. Frontend sends POST request to API Gateway `/feedback` endpoint
3. API Gateway triggers `submitFeedback` Lambda function
4. Lambda stores feedback in DynamoDB with status "pending"
5. Lambda invokes `analyzeSentiment` function asynchronously
6. `analyzeSentiment` function calls Bedrock Claude 4 for sentiment analysis
7. Analysis results are stored back in DynamoDB
8. Dashboard polls for updated statistics via `/dashboard/stats` endpoint

## Security Considerations

- API Gateway configured with throttling limits
- Lambda functions use least privilege IAM roles
- DynamoDB access restricted to Lambda execution roles
- No authentication required (prototype environment)

## Deployment Architecture

- **Infrastructure as Code**: AWS CDK
- **Deployment**: Single CDK stack
- **Environment**: Development/prototype
- **Region**: us-east-1

## Database Schema

### Feedback Table (DynamoDB)
```json
{
  "feedbackId": "uuid-string",
  "text": "customer feedback text",
  "timestamp": "2024-12-01T20:27:27.608Z",
  "sentiment": "positive|negative|neutral",
  "confidence": 0.85,
  "status": "pending|processed|error"
}
```

## API Specifications

### POST /feedback
- **Request**: `{ "text": "feedback content" }`
- **Response**: `{ "feedbackId": "uuid", "status": "submitted" }`

### GET /feedback
- **Query Parameters**: `limit`, `lastKey`
- **Response**: `{ "items": [...], "lastKey": "..." }`

### GET /dashboard/stats
- **Response**: 
```json
{
  "totalFeedback": 100,
  "sentimentDistribution": {
    "positive": 45,
    "negative": 25,
    "neutral": 30
  },
  "recentFeedback": [...]
}
```

## Performance Considerations

- DynamoDB on-demand billing for variable workloads
- Lambda concurrent execution limits
- API Gateway caching for dashboard statistics
- Frontend pagination for large datasets

## Monitoring and Logging

- CloudWatch Logs for Lambda functions
- CloudWatch Metrics for API Gateway
- DynamoDB CloudWatch metrics
- Error handling and retry logic in Lambda functions
