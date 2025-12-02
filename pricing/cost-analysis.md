# AWS Sentiment Analysis Dashboard - Cost Analysis Report

**Generated on:** December 1, 2025  
**Project:** Sentiment Analysis Dashboard  
**Region:** us-east-1  
**Architecture:** Serverless (API Gateway + Lambda + DynamoDB + Bedrock)

## Executive Summary

This cost analysis provides pricing estimates for a serverless sentiment analysis dashboard built on AWS. The solution uses API Gateway for REST endpoints, Lambda functions for business logic, DynamoDB for data storage, and Amazon Bedrock with Claude 4 for AI-powered sentiment analysis.

**Key Cost Drivers:**
- Amazon Bedrock Claude 4 usage (primary cost component)
- API Gateway REST API requests
- Lambda compute time and requests
- DynamoDB storage and read/write operations

## Architecture Components

### Core Services
- **API Gateway REST API** - 4 endpoints for feedback management
- **AWS Lambda** - 4 functions (Node.js 18.x runtime)
- **Amazon DynamoDB** - Single table for feedback storage
- **Amazon Bedrock** - Claude 4 model for sentiment analysis

### Data Flow
1. Frontend → API Gateway → Lambda → DynamoDB (feedback storage)
2. Lambda → Bedrock Claude 4 → sentiment analysis → DynamoDB update
3. Dashboard queries via API Gateway → Lambda → DynamoDB

## Pricing Analysis

### Usage Scenarios

#### Low Usage Scenario (100 feedback submissions/month)
- **Monthly Feedback:** 100 submissions
- **API Calls:** ~400 requests/month (4 endpoints average)
- **Lambda Executions:** ~500 invocations/month
- **Bedrock Tokens:** ~50K input + 5K output tokens/month
- **DynamoDB Operations:** ~1K writes, ~2K reads/month

#### Medium Usage Scenario (1,000 feedback submissions/month)
- **Monthly Feedback:** 1,000 submissions
- **API Calls:** ~4,000 requests/month
- **Lambda Executions:** ~5,000 invocations/month
- **Bedrock Tokens:** ~500K input + 50K output tokens/month
- **DynamoDB Operations:** ~10K writes, ~20K reads/month

#### High Usage Scenario (10,000 feedback submissions/month)
- **Monthly Feedback:** 10,000 submissions
- **API Calls:** ~40,000 requests/month
- **Lambda Executions:** ~50,000 invocations/month
- **Bedrock Tokens:** ~5M input + 500K output tokens/month
- **DynamoDB Operations:** ~100K writes, ~200K reads/month

## Detailed Cost Breakdown

### Amazon Bedrock (Claude 4) - Primary Cost Component

**Pricing Structure:**
- Input tokens: $0.0008 per 1K tokens
- Output tokens: $0.0016 per 1K tokens

**Cost Calculations:**

**Low Usage (100 submissions/month):**
- Input: 50K tokens × $0.0008/1K = $0.04
- Output: 5K tokens × $0.0016/1K = $0.008
- **Total Bedrock: $0.048**

**Medium Usage (1,000 submissions/month):**
- Input: 500K tokens × $0.0008/1K = $0.40
- Output: 50K tokens × $0.0016/1K = $0.08
- **Total Bedrock: $0.48**

**High Usage (10,000 submissions/month):**
- Input: 5M tokens × $0.0008/1K = $4.00
- Output: 500K tokens × $0.0016/1K = $0.80
- **Total Bedrock: $4.80**

### API Gateway REST API

**Pricing Structure:**
- First 333M requests: $3.50 per million
- Next 667M requests: $2.80 per million
- Next 19B requests: $2.38 per million
- Over 20B requests: $1.51 per million

**Cost Calculations:**

**Low Usage (400 requests/month):**
- 0.0004M requests × $3.50 = $0.0014
- **Total API Gateway: $0.001**

**Medium Usage (4,000 requests/month):**
- 0.004M requests × $3.50 = $0.014
- **Total API Gateway: $0.014**

**High Usage (40,000 requests/month):**
- 0.04M requests × $3.50 = $0.14
- **Total API Gateway: $0.14**

### AWS Lambda

**Pricing Structure:**
- Requests: $0.0000002 per request
- Duration: $0.0000166667 per GB-second (first 6B GB-seconds)

**Assumptions:**
- Average memory: 512 MB (0.5 GB)
- Average execution time: 2 seconds per invocation
- GB-seconds per invocation: 0.5 GB × 2s = 1 GB-second

**Cost Calculations:**

**Low Usage (500 invocations/month):**
- Requests: 500 × $0.0000002 = $0.0001
- Duration: 500 × 1 GB-second × $0.0000166667 = $0.0083
- **Total Lambda: $0.008**

**Medium Usage (5,000 invocations/month):**
- Requests: 5,000 × $0.0000002 = $0.001
- Duration: 5,000 × 1 GB-second × $0.0000166667 = $0.083
- **Total Lambda: $0.084**

**High Usage (50,000 invocations/month):**
- Requests: 50,000 × $0.0000002 = $0.01
- Duration: 50,000 × 1 GB-second × $0.0000166667 = $0.83
- **Total Lambda: $0.84**

### Amazon DynamoDB

**Pricing Structure (On-Demand):**
- Write requests: $1.25 per million
- Read requests: $0.25 per million
- Storage: $0.25 per GB-month

**Assumptions:**
- Average item size: 1 KB
- Storage growth: 1 KB per feedback item

**Cost Calculations:**

**Low Usage (1K writes, 2K reads, 0.1 GB storage):**
- Writes: 0.001M × $1.25 = $0.00125
- Reads: 0.002M × $0.25 = $0.0005
- Storage: 0.1 GB × $0.25 = $0.025
- **Total DynamoDB: $0.027**

**Medium Usage (10K writes, 20K reads, 1 GB storage):**
- Writes: 0.01M × $1.25 = $0.0125
- Reads: 0.02M × $0.25 = $0.005
- Storage: 1 GB × $0.25 = $0.25
- **Total DynamoDB: $0.268**

**High Usage (100K writes, 200K reads, 10 GB storage):**
- Writes: 0.1M × $1.25 = $0.125
- Reads: 0.2M × $0.25 = $0.05
- Storage: 10 GB × $0.25 = $2.50
- **Total DynamoDB: $2.675**

## Monthly Cost Summary

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| Amazon Bedrock | $0.048 | $0.48 | $4.80 |
| API Gateway | $0.001 | $0.014 | $0.14 |
| AWS Lambda | $0.008 | $0.084 | $0.84 |
| DynamoDB | $0.027 | $0.268 | $2.675 |
| **TOTAL** | **$0.084** | **$0.846** | **$8.455** |

## Cost Optimization Recommendations

### Immediate Optimizations
1. **API Gateway Alternative**: Consider HTTP API instead of REST API for 70% cost reduction
   - HTTP API: $1.00 per million vs REST API: $3.50 per million
   - Potential savings: $0.001-$0.098/month depending on usage

2. **Lambda Memory Optimization**: Right-size Lambda memory allocation
   - Monitor CloudWatch metrics to optimize memory vs execution time
   - Potential 10-30% cost reduction on Lambda compute

3. **Bedrock Token Optimization**: Implement prompt engineering best practices
   - Reduce input token usage through concise prompts
   - Cache common sentiment analysis results
   - Potential 20-40% reduction in Bedrock costs

### Advanced Optimizations
1. **DynamoDB Provisioned Capacity**: For predictable workloads above medium usage
   - Switch from on-demand to provisioned capacity
   - Potential 20-60% savings for consistent traffic patterns

2. **API Gateway Caching**: Enable caching for dashboard statistics endpoint
   - Cache TTL: 5-15 minutes for stats endpoint
   - Reduce Lambda invocations and DynamoDB reads
   - Cost: $0.02-$3.80/hour depending on cache size

3. **Lambda Provisioned Concurrency**: For consistent low-latency requirements
   - Only recommended for high-usage scenarios with strict latency SLAs
   - Additional cost but eliminates cold starts

## Free Tier Benefits

### AWS Lambda Free Tier (First 12 months)
- 1M requests per month
- 400,000 GB-seconds compute time per month
- **Covers all usage scenarios for Lambda costs**

### DynamoDB Free Tier (Always available)
- 25 GB storage
- 25 read capacity units (2.5M reads/month)
- 25 write capacity units (2.5M writes/month)
- **Covers low and medium usage scenarios**

### API Gateway Free Tier (First 12 months)
- 1M REST API calls per month
- **Covers all usage scenarios for API Gateway costs**

## Assumptions and Exclusions

### Assumptions
- Standard ON DEMAND pricing model
- us-east-1 region pricing
- Average feedback text: 500 characters (~125 tokens)
- Average sentiment response: 50 tokens
- Lambda memory: 512 MB, execution time: 2 seconds
- DynamoDB item size: 1 KB average
- No caching or optimization applied initially

### Exclusions
- Data transfer costs (minimal for API calls)
- CloudWatch Logs storage costs (typically <$1/month)
- Development and maintenance costs
- Custom domain and SSL certificate costs
- Monitoring and alerting setup costs
- Network ACL and security group costs (free)

## Risk Factors

### Cost Variability Risks
1. **Bedrock Token Usage**: Highly dependent on feedback text length
   - Longer feedback = higher token costs
   - Mitigation: Implement text truncation limits

2. **API Gateway Request Patterns**: Dashboard polling frequency
   - High-frequency polling increases costs
   - Mitigation: Implement WebSocket for real-time updates

3. **DynamoDB Hot Partitions**: Uneven access patterns
   - Can trigger throttling and higher costs
   - Mitigation: Design proper partition key distribution

### Scaling Considerations
- **Linear Cost Growth**: Most services scale linearly with usage
- **Bedrock Dominance**: At scale, Bedrock becomes 50-60% of total cost
- **Storage Growth**: DynamoDB storage costs accumulate over time

## Conclusion

The serverless sentiment analysis dashboard offers excellent cost efficiency for variable workloads:

- **Low Usage**: $0.084/month (mostly covered by free tier)
- **Medium Usage**: $0.846/month (partially covered by free tier)
- **High Usage**: $8.455/month (production-ready scaling)

Amazon Bedrock represents the primary cost driver, making prompt optimization and token management critical for cost control. The serverless architecture provides automatic scaling with pay-per-use pricing, making it ideal for unpredictable workloads.

**Recommendation**: Start with the current architecture and implement cost optimization strategies as usage patterns become clear. The free tier coverage makes this solution extremely cost-effective for development and early production phases.
