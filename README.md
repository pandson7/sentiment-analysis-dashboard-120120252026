# Sentiment Analysis Dashboard

A comprehensive sentiment analysis dashboard built with React frontend and AWS CDK backend infrastructure.

## Project Overview

This project provides a real-time sentiment analysis dashboard that processes text data and displays sentiment insights through an intuitive web interface.

## Architecture

- **Frontend**: React application with TypeScript and Tailwind CSS
- **Backend**: AWS CDK infrastructure with Lambda functions
- **Services**: AWS Comprehend for sentiment analysis, DynamoDB for data storage

## Components

### Frontend (`/frontend`)
- React-based dashboard with sentiment visualization
- Real-time data updates
- Responsive design with Tailwind CSS
- TypeScript for type safety

### Backend (`/backend`)
- AWS CDK infrastructure as code
- Lambda functions for API endpoints
- DynamoDB for data persistence
- AWS Comprehend integration

### Architecture Diagrams (`/generated-diagrams`)
- System architecture diagrams
- Data flow visualizations
- Deployment architecture

### Documentation (`/specs`)
- Technical requirements
- Design specifications
- Task breakdown

### Cost Analysis (`/pricing`)
- AWS cost estimates
- Resource utilization analysis

## Getting Started

### Prerequisites
- Node.js 18+
- AWS CLI configured
- AWS CDK CLI installed

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Backend Deployment
```bash
cd backend
npm install
cdk deploy
```

## Features

- Real-time sentiment analysis
- Interactive dashboard
- Historical data tracking
- Cost-optimized AWS infrastructure
- Scalable architecture

## Project Structure

```
sentiment-analysis-dashboard-120120252026/
├── frontend/           # React application
├── backend/           # AWS CDK infrastructure
├── generated-diagrams/ # Architecture diagrams
├── specs/             # Documentation
├── pricing/           # Cost analysis
└── README.md          # This file
```

## Generated Artifacts

This project was generated using Echo Architect and includes:
- Complete frontend and backend implementation
- Infrastructure as code with AWS CDK
- Architecture diagrams and documentation
- Cost analysis and optimization recommendations
- Jira stories for project management

## License

This project is licensed under the MIT License.
