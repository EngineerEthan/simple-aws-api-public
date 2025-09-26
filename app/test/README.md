# Tests

This directory contains comprehensive tests. For detailed testing conventions, patterns, and guidelines, see [ARCHITECTURE.md](../../../ARCHITECTURE.md).

## Prerequisites

### For Unit Tests
- Node.js and npm
- Jest test framework (already configured)

### For Integration Tests
- Docker and Docker Compose
- Local DynamoDB container

## Running the Tests

### Setup Local DynamoDB (for Integration Tests)

1. Start the local DynamoDB container:
```bash
docker-compose -f docker-compose.test.yml up -d
```

2. Verify DynamoDB is running:
```bash
# Check if container is up
docker ps

# Test connection (should return empty table list)
aws dynamodb list-tables --endpoint-url http://localhost:8000 --region us-east-1
```

3. Set up test tables:
```bash
# From project root
npm run test:setup

# Or from app directory
cd app && npm run test:setup
```

4. (Optional) Access DynamoDB Admin UI at http://localhost:8001

### Test Database Setup

Integration tests require specific DynamoDB tables to exist before running. The test setup utility creates these tables with proper schema and indexes.

**Table Setup Features:**
- Creates test tables with correct schema (PK/SK structure and GSI1 index)
- Waits for table to become ACTIVE before completing (polls every second for up to 10 seconds)
- Skips creation if table already exists
- Handles connection errors gracefully

**Why Separate Setup?**
- **CI/CD Friendly**: Tables can be pre-created in CI environments
- **Performance**: Avoids table creation/deletion overhead during test runs
- **Reliability**: Proper table state validation before tests run

### Run Unit Tests Only
```bash
npm test -- --testPathPattern="unit"
```

### Run Integration Tests Only
```bash
npm test -- --testPathPattern="integration"
```

### Run All Tests
```bash
npm test
```

### Run with Coverage
```bash
npm test -- --coverage
```

## Troubleshooting

### DynamoDB Connection Issues
- Ensure Docker is running and containers are up
- Check if port 8000 is available
- Verify AWS CLI configuration (not required, but helps with testing)

### Test Failures
- Check if DynamoDB container has sufficient time to start (increase timeout if needed)
- Ensure no other processes are using ports 8000/8001
- Clear Docker volumes if persistent data causes issues: `docker-compose -f docker-compose.test.yml down -v`

### Import/Path Issues  
- Verify `@app/*` path mappings in `tsconfig.json` and `jest.config.js`
- Ensure all dependencies are installed: `npm install`
