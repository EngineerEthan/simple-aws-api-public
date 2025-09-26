# Build - AWS CDK Infrastructure

This directory contains the AWS CDK infrastructure code for the Simple AWS API, providing a complete serverless deployment of the Location API service.

## Architecture Overview

The CDK stack deploys a serverless architecture with the following AWS components:

- **API Gateway (HTTP API)** - RESTful API endpoint with Lambda proxy integration
- **AWS Lambda** - Node.js 22.x runtime hosting the Fastify application
- **DynamoDB** - Single table design with GSI for efficient data access patterns
- **CloudWatch Logs** - Centralized logging with 1-month retention

## Infrastructure Components

### Stack Structure

```
SimpleAwsApiStack
├── DynamoDbConstruct      # DynamoDB table and GSI configuration
├── LambdaConstruct        # Lambda function and logging setup
└── ApiGatewayConstruct    # HTTP API with proxy integration
```

### DynamoDB Configuration

**Table Design:**
- **Table Name:** `{stage}-{appName}`
- **Primary Key:** PK (Partition Key), SK (Sort Key)
- **Global Secondary Index:** GSI1 with GSI1PK/GSI1SK
- **Billing Mode:** Pay-per-request for cost optimization

**Access Patterns:**
- Direct item access: `PK = LOCATION#{locationId}`, `SK = METADATA`
- List all locations: Query GSI1 with `GSI1PK = LOCATION`
- ID generation: `PK = METADATA#NEXT_LOCATION_ID`, `SK = COUNTER`

### Lambda Configuration

**Runtime:** Node.js 22.x
**Memory:** 128 MB
**Timeout:** 5 seconds
**Handler:** Fastify application with AWS Lambda adapter

**Environment Variables:**
- `NODE_ENV` - Target environment (dev/qa/prod)
- `TABLE_NAME` - DynamoDB table name for data access

### API Gateway Configuration

**Type:** HTTP API (API Gateway v2)
**Integration:** Lambda proxy with catch-all routing
**Stage:** `$default` with auto-deployment enabled
**Routes:** `/{proxy+}` handles all HTTP methods

## Environments

The infrastructure supports three deployment environments:

| Environment | Stack Name | Purpose |
|-------------|------------|---------|
| **dev** | `DevSimpleAwsApiStack` | Development testing and feature validation |
| **qa** | `QaSimpleAwsApiStack` | Quality assurance and integration testing |
| **prod** | `ProdSimpleAwsApiStack` | Production workloads |

## Deployment

### Prerequisites

1. **AWS CLI configured** with appropriate credentials and region
2. **CDK environment variables** set in your shell or `.env` file:
   ```bash
   CDK_DEFAULT_ACCOUNT=your-aws-account-id
   CDK_DEFAULT_REGION=us-east-1
   APP_NAME=simple-aws-api
   LIMIT_ACCESS=true
   ```
3. **AWS CDK v2** installed globally (`npm install -g aws-cdk`)

### Deployment Commands

**Development Environment:**
```bash
# Preview changes
npm run diff:dev

# Deploy infrastructure
npm run deploy:dev
```

**QA Environment:**
```bash
# Preview changes
npm run diff:qa

# Deploy infrastructure
npm run deploy:qa
```

**Production Environment:**
```bash
# Preview changes
npm run diff:prod

# Deploy infrastructure
npm run deploy:prod
```

### Configuration Management

Environment-specific configuration is managed through:

- **CDK Context:** `--context env={environment}` passed to CDK commands
- **Environment Variables:** Read from shell environment or `.env` files
- **Stack Props:** Environment-specific settings defined in `config.ts`

## Development

### Local Development

The CDK code is written in TypeScript and uses ES modules:

```bash
# Install dependencies (from project root)
npm install

# Run CDK commands
cd build
npx cdk diff --context env=dev
```

### Testing

```bash
# Run CDK infrastructure tests
npm test
```

Test files validate:
- Stack configuration and resource properties
- Environment-specific settings
- CDK construct integration

### Project Structure

```
build/
├── bin/
│   └── build.ts              # CDK app entry point
├── lib/
│   ├── config.ts             # Environment configuration
│   ├── simple-aws-api-stack.ts  # Main stack definition
│   ├── database/
│   │   └── ddb.ts           # DynamoDB construct
│   ├── networking-and-security/
│   │   └── apigw.ts         # API Gateway construct
│   └── server/
│       ├── lambda.ts        # Lambda construct
│       └── lambda-handlers/
│           └── index.ts     # Lambda entry point
├── test/                    # CDK infrastructure tests
├── cdk.json                 # CDK configuration
├── package.json             # NPM dependencies and scripts
└── README.md               # This file
```

## Resource Tagging

All AWS resources are automatically tagged with:

- **App:** Application name (capitalized)
- **Author:** Ethan Benson
- **Environment:** Target environment (dev/qa/prod)

## Outputs

Each deployment provides CloudFormation outputs for:

- **DynamoDB Table ARN** - For external integrations and monitoring
- **Lambda Function ARN** - For debugging and AWS console access
- **HTTP API URL** - The public API endpoint for client applications

## Cost Optimization

The infrastructure is designed for cost efficiency:

- **Pay-per-request DynamoDB** - No fixed costs, scales with usage
- **Lambda with minimal memory** - 128 MB allocation for cost optimization
- **HTTP API Gateway** - Lower cost than REST API for simple proxy use cases
- **CloudWatch log retention** - 1-month retention to balance debugging and cost

## Security Considerations

Current security features:

- **IAM least privilege** - Lambda has only required DynamoDB permissions
- **VPC isolation** - Resources deploy in default VPC (can be customized)
- **Resource-level permissions** - DynamoDB access scoped to specific table

**Production Security Enhancements** (see main README for full list):
- WAF integration for API Gateway protection
- Custom VPC with private subnets for Lambda
- API authentication (JWT/API keys)
- Rate limiting and request throttling

## Monitoring and Observability

Built-in monitoring:

- **CloudWatch Logs** - Lambda execution logs with 1-month retention
- **CloudWatch Metrics** - Automatic Lambda and API Gateway metrics
- **X-Ray Tracing** - Can be enabled for distributed tracing

## Troubleshooting

**Common deployment issues:**

1. **Missing environment variables** - Ensure all required CDK variables are set
2. **AWS credentials** - Verify AWS CLI profile is configured correctly
3. **CDK context** - Ensure correct `--context env=` parameter
4. **Table name conflicts** - Each environment uses unique table names

**Debugging deployed resources:**

```bash
# Check stack resources
aws cloudformation describe-stack-resources --stack-name DevSimpleAwsApiStack

# View Lambda logs
aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/dev-simple-aws-api"
```
API endpoints

```bash
# 1. Health Check
curl https://{api-id}.execute-api.us-east-2.amazonaws.com/health

# 2. Create Location (Correct payload structure)
curl -X POST https://{api-id}.execute-api.us-east-2.amazonaws.com/locations \
  -H "Content-Type: application/json" \
  -d '{
    "locationName": "Test Location", 
    "city": "Columbus",
    "state": "OH", 
    "country": "USA"
  }'

# 3. Get Location by ID
curl https://{api-id}.execute-api.us-east-2.amazonaws.com/locations/{location-id}

# 4. List All Locations  
curl https://{api-id}.execute-api.us-east-2.amazonaws.com/locations

# 5. Update Location (Partial update)
curl -X PUT https://{api-id}.execute-api.us-east-2.amazonaws.com/locations/{location-id} \
  -H "Content-Type: application/json" \
  -d '{
    "locationName": "Updated Location Name"
  }'

# 6. Update Location (Multiple fields)
curl -X PUT https://{api-id}.execute-api.us-east-2.amazonaws.com/locations/{location-id} \
  -H "Content-Type: application/json" \
  -d '{
    "locationName": "Updated Location",
    "city": "Boston",
    "state": "MA",
    "country": "USA"
  }'
```

## Migration and Rollback

**Rollback procedure:**
1. Identify previous working stack version
2. Revert CDK code to previous commit
3. Run `npm run deploy:{env}` to update infrastructure
4. Verify application functionality

**Data migration considerations:**
- DynamoDB table updates may require data migration scripts
- Breaking schema changes need careful migration planning
- Consider blue-green deployment for zero-downtime updates

## Contributing

When modifying infrastructure:

1. **Test locally** - Use `cdk diff` to preview changes
2. **Deploy to dev first** - Validate changes in development environment
3. **Update documentation** - Keep README and code comments current
4. **Follow CDK best practices** - Use constructs, proper naming, and tagging