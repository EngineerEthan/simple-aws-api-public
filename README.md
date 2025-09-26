# simple-aws-api-public
A simple API with backend, written in AWS CDK.

📋 **[View Architecture & Standards Documentation →](./ARCHITECTURE.md)** 

# Coding Standards

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed coding standards, architecture principles, and testing guidelines.


## Running the app

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment**:
   ```bash
   cd app
   cp .env.example .env
   # ...
   cd build
   cp .env.example .env

   ```

3. **Run locally**:
   ```bash
   cd app
   npm run dev
   ```

4. **Run tests**:
   ```bash
   cd app
   npm test
   ```

**Note**: Access localhost:8001 to see the DynamoDB table when running/testing locally (see docker-compose.test.yml)

### Dependencies
- Docker
- Node.js 20+
- npm

## Deploying the App

1. **Build and deploy to AWS**:
   ```bash
   # For diff
   npm run diff:dev
   # For deployment
   npm run deploy:dev
   ```

2. **For other environments**:
   ```bash
   npm run deploy:qa
   npm run deploy:prod
   ```

## Questions for Production Release
- What are the expected traffic patterns and scaling requirements?
- What authentication/authorization strategy should be used?
- Which database technology is preferred (DynamoDB, RDS, etc.)?
- What are the monitoring and alerting requirements?
- What are the security and compliance requirements?
- What is the desired deployment strategy (blue-green, canary, etc.)?
- Is the "City State Country" location format valid for all countries in which we will be using this API? Some countries don't have a state (i.e. Monaco)
- Why do the specs indicate that we should update the lat/lon when we update a location? Do we need to add the rest of the street address for the branch location or are branches moving cities frequently? (the physical building's location may change from time to time, maybe that's what was assumed)
- How do we want to handle "deletes"? Do we want to use an IsActive flag and filter it out of our responses with a ConditionalExpression? Or do we want to truly delete them? 
- When we say "update" do we mean a PATCH or a PUT? 

## Architecture

This API follows **iDesign** principles with volatility-based decomposition. For detailed architecture documentation, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Fastify
- **Language**: TypeScript
- **Database**: DynamoDB (single table design)
- **Infrastructure**: AWS CDK
- **Deployment**: AWS Lambda + API Gateway
- **External API**: Nominatim (OpenStreetMap) for geocoding

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/locations` | Create a new location |
| GET | `/locations/{id}` | Get location by ID |
| PUT | `/locations/{id}` | Update existing location |
| GET | `/locations` | List all locations |
| GET | `/health` | Health check |



## Data Model

### Location Entity
```typescript
{
  locationId: string;      // UUID
  locationName: string;    // Human readable name
  address: {
   city: string;           // City name
   state?: string;         // State/province
   country: string;        // Country name
  };
  coordinates: {
   longitude: number;      // From geocoding
   latitude: number;       // From geocoding
  };
  createdAt: string;      // ISO timestamp
  updatedAt: string;      // ISO timestamp
  version: number;        // For optimistic locking
}
```

### DynamoDB Table Design
Single table with the following access patterns:
- Locations
   - **PK**: `LOCATION#{locationId}` 
   - **SK**: `METADATA#CREATED#{createdAt}`
   - **GSI1PK**: `LOCATION` (for listing all)
   - **GSI1SK**: `CREATED#{timestamp}#{locationId}` (sorted by creation)

- Primary Key
   - **PK**: `METADATA#NEXT_LOCATION_ID` 
   - **SK**: `COUNTER`

# Future Improvements for Prod Robustness

## Security & Access Control
- Add WAF to protect the API Gateway endpoints
- Add API authentication (JWT/API keys)  
- Add request rate limiting and throttling
- Add IP whitelist capability for smoke testing in prod before GA
- Add robust input sanitization and validation middleware

## Monitoring & Observability
- CloudWatch alerts & dashboards for key metrics
- SES/SNS integration for CloudWatch alerts
- Structured logging with correlation IDs
- Distributed tracing with X-Ray
- Error tracking and reporting
- Performance monitoring and alerting (possibly 3rd party service; depends on how much we want to use CloudWatch)
- Add Middy middleware for comprehensive audit logging in Lambda handlers

## Infrastructure & Networking
- VPC configuration with private subnets for Lambda
- Security Groups for fine-grained network access
- Route53 + ACM for custom domain and SSL
- Multi-AZ deployment for high availability
- Blue/green deployment strategy

## Data & Reliability
- Database backups and point-in-time recovery (possibly using S3)
- Connection pooling and circuit breakers
- Graceful degradation when geocoding API is unavailable
- Caching layer (ElastiCache, DAX, API GW caching) for frequently accessed locations
- Load testing and performance benchmarking
- Optimistic locking with version fields & ConditionalExpression for update
- Pagination support for location listing endpoints

## Development & Operations
- Complete CI/CD pipeline with automated testing
- Environment-specific configuration management  
- Feature flags for controlled rollouts
- Audit logging for all write operations
- Emergency "killswitch" capability
- Implement route registration interface for clean, maintainable route handling

## Business Logic Enhancements
- Bulk import/export capabilities
- Location search and filtering

## Operational Excellence
- Autoscaling policies
- Cost optimization and cost monitoring
- Disaster recovery procedures (mentioned above as well)
- Documentation
- On-call procedures and incident response
- Regular security audits and penetration testing

## Documentation & Code Quality
- Create an architecture diagram
- Expose / create an OpenAPI (Swagger) doc or similar
- Add comprehensive JSDoc documentation to all functions and classes (if team prefers)

## Testing & Code Quality Improvements
- Add comprehensive test cases for each required field validation in acceptance tests
- Handle potential side effects in LocationDetailsAccess error unit tests
- Create unit test mother for LocationController to reduce test setup duplication
- Remove near-duplicate tests in Location unit tests for better maintainability
- Use constants for hardcoded error messages in unit tests
- Make test constants and cleanup delete statements in DynamoDB unit tests
- Remove unnecessary interface definitions in test mothers; find more efficient way (use DTOs?)
- Use LocationDTO classes in acceptance mother when available
- Remove redundant request object type definitions in integration mother
- Add time comparison tooling for the tests - either our own or npm package
- 90%+ test coverage (we got close)
- Fix the `import.meta` issue with the build tests

## Configuration & Infrastructure Refinements
- Find better DynamoDB client pattern to reduce boilerplate in LocationAccess

# References
- iDesign Architecture: https://www.idesign.net/
- DynamoDB Single Table Design: https://www.alexdebrie.com/posts/dynamodb-single-table/
- Commit message format: https://www.conventionalcommits.org/