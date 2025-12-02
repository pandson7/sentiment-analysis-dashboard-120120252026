# Sentiment Analysis Dashboard - AWS Architecture Diagrams

This directory contains AWS architecture diagrams generated for the Sentiment Analysis Dashboard project.

## Generated Diagrams

### 1. High-Level Architecture (`sentiment-analysis-architecture.png`)
- **Purpose**: Shows the overall system architecture and component relationships
- **Components**: 
  - React Frontend (local development)
  - API Gateway (REST endpoints)
  - Lambda Functions (business logic)
  - Amazon Bedrock with Claude 4 (sentiment analysis)
  - DynamoDB (data storage)

### 2. Data Flow Diagram (`sentiment-analysis-dataflow.png`)
- **Purpose**: Illustrates detailed data flow and API endpoint interactions
- **Key Flows**:
  - Feedback submission and processing
  - Asynchronous sentiment analysis
  - Dashboard statistics retrieval
  - Feedback list pagination

### 3. Deployment Architecture (`deployment-architecture.png`)
- **Purpose**: Shows deployment strategy and infrastructure provisioning
- **Components**:
  - Development environment setup
  - AWS CDK for infrastructure as code
  - Security and monitoring components
  - Regional deployment (us-east-1)

## Architecture Highlights

- **Serverless Design**: Uses Lambda functions for scalable compute
- **AI-Powered**: Amazon Bedrock with Claude 4 for sentiment analysis
- **NoSQL Storage**: DynamoDB for flexible data storage
- **RESTful API**: API Gateway for clean endpoint management
- **Infrastructure as Code**: AWS CDK for reproducible deployments

## File Locations

All diagrams are saved as PNG files in this directory:
- `/home/pandson/echo-architect-artifacts/sentiment-analysis-dashboard-120120252026/generated-diagrams/generated-diagrams/`

## Technical Specifications

- **Frontend**: React.js (local development server)
- **API**: Amazon API Gateway (REST)
- **Compute**: AWS Lambda (Node.js 18.x)
- **AI/ML**: Amazon Bedrock (Claude 4)
- **Database**: Amazon DynamoDB (on-demand)
- **Deployment**: AWS CDK
- **Region**: us-east-1

Generated on: December 1, 2025
