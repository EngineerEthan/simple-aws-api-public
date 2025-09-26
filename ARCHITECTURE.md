# Architecture & Testing Standards

## Overview

This document defines the architecture and testing standards for modern API projects. The architecture follows **iDesign** principles with volatility-based decomposition combined with **Domain Driven Design** concepts, prioritizing clean separation of concerns, testability, and maintainability.

## Architecture Standards

### Layer Architecture

#### Controller Layer (HTTP Boundary)
**Purpose**: Handle HTTP concerns and route requests to business logic

**Responsibilities**:
- Parse and validate HTTP request structure
- Route requests to appropriate Manager
- Format HTTP responses with proper status codes
- Handle authentication/authorization concerns
- Transform HTTP data to/from domain models

**Rules**:
- Controllers are thin - no business logic
- Only structural validation (required fields, data types)
- Always return proper HTTP status codes
- Use dependency injection for Managers

**Example**:
```typescript
export class EntityController {
  constructor(private entityManager: EntityManager) {}

  public async createEntity(request: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    try {
      const createRequest = this.parseCreateRequest(request.body);
      const entity = await this.entityManager.createEntity(createRequest);
      return formatApiResponse(201, entity);
    } catch (error) {
      return formatErrorResponse(error);
    }
  }
}
```

#### Manager Layer (Business Orchestration)
**Purpose**: Coordinate business workflows and enforce business rules

**Responsibilities**:
- Orchestrate business operations across multiple Access/Engine layers
- Enforce business rules and domain validation
- Handle cross-cutting concerns (logging, transactions)
- Coordinate complex workflows involving multiple entities
- Transform between request/response and domain models

**Rules**:
- Contains all business logic and validation
- Never directly accesses external resources (use Access/Engine layers)
- Should be technology-agnostic
- One Manager per aggregate root or business domain

**Example**:
```typescript
export class EntityManager {
  constructor(
    private entityAccess: EntityAccess,
    private processingEngine: ProcessingEngine
  ) {}

  public async createEntity(request: CreateEntityRequest): Promise<Entity> {
    this.validateBusinessRules(request);
    
    const processedData = await this.processingEngine.process(request);
    const entity = new Entity({
      entityId: generateId(),
      ...request,
      processedField: processedData.value,
      calculatedField: processedData.calculation
    });
    
    return await this.entityAccess.create(entity);
  }
}
```

#### Engine Layer (Specialized Processing)
**Purpose**: Handle complex, domain-specific processing that would clutter Managers

**Responsibilities**:
- Complex calculations and transformations
- External API integrations
- Specialized business algorithms
- Data processing and enrichment

**Rules**:
- Laser-focused on one specific concern
- Should be stateless and pure when possible
- Used when Manager would become too complex
- Can be called by Managers, never by Controllers

**Example**:
```typescript
export class ProcessingEngine {
  public async process(entityData: EntityData): Promise<ProcessedResult> {
    const query = this.buildProcessingQuery(entityData);
    const response = await this.callExternalAPI(query);
    return this.parseProcessedData(response);
  }
}
```

#### Access Layer (Data Boundary)
**Purpose**: Pure data access to external systems

**Responsibilities**:
- Database operations (CRUD)
- External API calls for data
- File system operations
- Data mapping and transformation
- Connection management

**Rules**:
- No business logic whatsoever
- Follow consistent naming: `create()`, `getByEntityId()`, `get()`
- Return domain models, not raw data
- Handle connection errors and retries
- Should be easily mockable for testing

**Example**:
```typescript
export class EntityAccess {
  public async create(entity: Entity): Promise<Entity> {
    const item = this.mapToDbRecord(entity);
    await this.docClient.put({ TableName: this.tableName, Item: item }).promise();
    return entity;
  }

  public async getByEntityId(entityId: string): Promise<Entity | null> {
    const result = await this.docClient.get({
      TableName: this.tableName,
      Key: { PK: `ENTITY#${entityId}`, SK: 'METADATA' }
    }).promise();
    
    return result.Item ? this.mapToDomain(result.Item) : null;
  }
}
```

### Error Handling Strategy

#### Custom Error Types
```typescript
// Validation errors (400)
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Business rule violations (422)  
export class BusinessRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BusinessRuleError';
  }
}

// Data access issues (500)
export class DatabaseError extends Error {
  constructor(message: string, public readonly originalError?: Error) {
    super(message);
    this.name = 'DatabaseError';
  }
}
```

#### Error Boundaries
- **Controllers**: Catch all errors, format appropriate HTTP responses
- **Managers**: Let domain errors bubble up, wrap technical errors
- **Access/Engines**: Throw specific error types, never swallow errors

#### Response Formatting
```typescript
export function formatErrorResponse(error: Error): APIGatewayProxyResult {
  if (error instanceof ValidationError) {
    return formatApiResponse(400, { error: error.message, type: 'ValidationError' });
  }
  
  if (error instanceof BusinessRuleError) {
    return formatApiResponse(422, { error: error.message, type: 'BusinessRuleError' });
  }
  
  // Log unexpected errors but don't expose internals
  Logger.error('Unexpected error', error);
  return formatApiResponse(500, { error: 'Internal server error' });
}
```

### Dependency Management

#### Dependency Injection Pattern
```typescript
// Simple constructor injection
export class EntityManager {
  constructor(
    private entityAccess: EntityAccess,
    private processingEngine: ProcessingEngine
  ) {}
}

// Container for dependency resolution
export class DIContainer {
  public static createEntityController(): EntityController {
    const entityAccess = new EntityAccess(tableName, region);
    const processingEngine = new ProcessingEngine();
    const entityManager = new EntityManager(entityAccess, processingEngine);
    return new EntityController(entityManager);
  }
}
```

#### Dependency Flow Rules
- Controllers → Managers → Engines/Access
- Never backward dependencies
- Engines can call Access but not other Engines
- Access layers are leaf nodes (no dependencies on other business layers)

### Logging and Observability

#### Structured Logging
```typescript
Logger.info('Operation started', {
  operation: 'createEntity',
  entityId: entity.entityId,
  correlationId: request.correlationId,
  timestamp: new Date().toISOString()
});

Logger.error('Processing failed', {
  operation: 'processEntity',
  entityType: request.entityType,
  processingStep: request.processingStep,
  error: error.message,
  correlationId: request.correlationId
});
```

### Validation Strategy

#### Multi-Layer Validation
1. **Controller Layer**: Structural validation (required fields, data types)
2. **Manager Layer**: Business rule validation (constraints, domain rules)
3. **Access Layer**: Data constraints (unique keys, referential integrity)

---

## Test Standards

### Overview

This project implements a **3-tier testing strategy** that provides comprehensive coverage while maintaining fast feedback loops and high confidence in system behavior.

### Testing Tiers

#### Unit Tests (Fast & Isolated)
**Purpose**: Test individual classes/functions in isolation

**Characteristics**:
- **Speed**: Milliseconds per test
- **Dependencies**: All external dependencies mocked
- **Focus**: Business logic, edge cases, error handling
- **Coverage Goal**: 80%+ on business logic

**Structure**:
```typescript
// Mock all dependencies
jest.mock('@app/access/EntityAccess');
jest.mock('@app/engines/ProcessingEngine');

describe('EntityManager Unit Tests', () => {
  let entityManager: EntityManager;
  let mockEntityAccess: jest.Mocked<EntityAccess>;
  let mockProcessingEngine: jest.Mocked<ProcessingEngine>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockEntityAccess = createMockEntityAccess();
    mockProcessingEngine = createMockProcessingEngine();
    entityManager = new EntityManager(mockEntityAccess, mockProcessingEngine);
  });

  describe('createEntity', () => {
    test('should create entity given valid request', async () => {
      const request = createValidEntityRequest();
      const expectedProcessedData = { value: 'processed', calculation: 42 };
      const expected = createExpectedEntity(request, expectedProcessedData);
      
      mockProcessingEngine.process.mockResolvedValue(expectedProcessedData);
      mockEntityAccess.create.mockResolvedValue(expected);

      const actual = await entityManager.createEntity(request);

      expect(actual).toEqual(expected);
      expect(mockProcessingEngine.process).toHaveBeenCalledWith(request);
      expect(mockEntityAccess.create).toHaveBeenCalledWith(expect.objectContaining({
        entityName: request.entityName,
        processedField: expectedProcessedData.value,
        calculatedField: expectedProcessedData.calculation
      }));
    });

    test('should not create entity given invalid entity name', async () => {
      const invalidRequest = { ...createValidEntityRequest(), entityName: '' };

      await expect(entityManager.createEntity(invalidRequest))
        .rejects.toThrow(BusinessRuleError);
      expect(mockProcessingEngine.process).not.toHaveBeenCalled();
      expect(mockEntityAccess.create).not.toHaveBeenCalled();
    });
  });
});
```

#### Integration Tests (Real Components)
**Purpose**: Test multiple layers working together with real infrastructure

**Characteristics**:
- **Speed**: Seconds per test
- **Real Components**: Database, message queues (via Docker/LocalStack)
- **Mocked Components**: External APIs only
- **Focus**: Data flow, persistence, layer interactions

**Structure**:
```typescript
describe('EntityAccess Integration Tests', () => {
  let entityAccess: EntityAccess;
  let mother: EntityAccessMother;

  beforeAll(async () => {
    mother = new EntityAccessMother();
    entityAccess = mother.createEntityAccess();
  });

  afterAll(async () => {
    await mother.clearTestData();
  });

  beforeEach(async () => {
    await mother.clearTestData();
  });

  describe('create', () => {
    test('should create entity given valid entity data', async () => {
      const expected = mother.createTestEntity();

      const actual = await entityAccess.create(expected);

      expect(actual).toEqual(expected);
      
      // Verify persistence
      const saved = await entityAccess.getByEntityId(expected.entityId);
      expect(saved).toEqual(expected);
    });

    test('should create entity given entity without optional field', async () => {
      const expected = mother.createTestEntity({ optionalField: undefined });

      const actual = await entityAccess.create(expected);

      expect(actual.optionalField).toBeUndefined();
      expect(actual.entityName).toBe(expected.entityName);
      expect(actual.requiredField).toBe(expected.requiredField);
    });
  });

  describe('getByEntityId', () => {
    test('should getByEntityId given existing entity', async () => {
      const expected = await mother.arrangeTestEntity();

      const actual = await entityAccess.getByEntityId(expected.entityId);

      expect(actual).toEqual(expected);
    });

    test('should getByEntityId return null given non-existing entity ID', async () => {
      const nonExistentId = 'non-existent-id';

      const actual = await entityAccess.getByEntityId(nonExistentId);

      expect(actual).toBeNull();
    });
  });
});
```

#### Acceptance Tests (End-to-End Scenarios)
**Purpose**: Test complete user workflows from API to database

**Characteristics**:
- **Speed**: Minutes for full suite
- **Real Components**: Everything possible
- **Mock Components**: Only uncontrollable external services
- **Focus**: Complete business scenarios, user workflows

**Structure**:
```typescript
describe('Entity API Acceptance Tests', () => {
  let sut: FastifyInstance;
  let mother: EntityApiMother;

  beforeAll(async () => {
    sut = await createTestApp();
    mother = new EntityApiMother();
  });

  afterAll(async () => {
    await sut.close();
    await mother.clearTestData();
  });

  beforeEach(async () => {
    await mother.clearTestData();
  });

  describe('POST /entities', () => {
    test('should create entity given valid request data', async () => {
      const expected = {
        entityName: 'Test Entity',
        entityType: 'TypeA',
        category: 'Primary',
        status: 'Active'
      };

      const actual = await sut.inject({
        method: 'POST',
        url: '/entities',
        payload: expected
      });

      expect(actual.statusCode).toBe(201);
      const entity = JSON.parse(actual.body);
      expect(entity.entityId).toBeDefined();
      expect(entity.entityName).toBe(expected.entityName);
      expect(entity.entityType).toBe(expected.entityType);
      expect(entity.category).toBe(expected.category);
      expect(entity.status).toBe(expected.status);
      expect(entity.processedField).toBeDefined();
      expect(entity.calculatedField).toBeDefined();
      expect(entity.createdAt).toBeDefined();
      expect(entity.updatedAt).toBeDefined();
      expect(entity.version).toBe(1);
    });

    test('should not create entity given invalid request data', async () => {
      const invalidRequest = {
        entityName: '', // Invalid: empty name
        entityType: 'TypeA',
        status: 'Active'
      };

      const actual = await sut.inject({
        method: 'POST',
        url: '/entities',
        payload: invalidRequest
      });

      expect(actual.statusCode).toBe(400);
      const error = JSON.parse(actual.body);
      expect(error.type).toBe('ValidationError');
    });

    test('should not create entity given missing required fields', async () => {
      const invalidRequest = {
        entityName: 'Valid Name'
        // Missing entityType and status
      };

      const actual = await sut.inject({
        method: 'POST',
        url: '/entities',
        payload: invalidRequest
      });

      expect(actual.statusCode).toBe(400);
      const error = JSON.parse(actual.body);
      expect(error.type).toBe('ValidationError');
    });
  });

  describe('GET /entities/{id}', () => {
    test('should getByEntityId given existing entity', async () => {
      const expected = await mother.arrangeTestEntity();

      const actual = await sut.inject({
        method: 'GET',
        url: `/entities/${expected.entityId}`
      });

      expect(actual.statusCode).toBe(200);
      const entity = JSON.parse(actual.body);
      expect(entity).toEqual(expected);
    });

    test('should getByEntityId return not found given non-existent entity ID', async () => {
      const nonExistentId = 'non-existent-entity-id';

      const actual = await sut.inject({
        method: 'GET',
        url: `/entities/${nonExistentId}`
      });

      expect(actual.statusCode).toBe(404);
      const error = JSON.parse(actual.body);
      expect(error.error).toContain('Entity not found');
    });

    test('should getByEntityId given multiple entities exist', async () => {
      await mother.arrangeTestEntity({ entityName: 'Entity 1' });
      const expected = await mother.arrangeTestEntity({ entityName: 'Entity 2' });
      await mother.arrangeTestEntity({ entityName: 'Entity 3' });

      const actual = await sut.inject({
        method: 'GET',
        url: `/entities/${expected.entityId}`
      });

      expect(actual.statusCode).toBe(200);
      const entity = JSON.parse(actual.body);
      expect(entity.entityId).toBe(expected.entityId);
      expect(entity.entityName).toBe(expected.entityName);
    });
  });

  describe('PUT /entities/{id}', () => {
    test('should update entity given valid request data', async () => {
      const arrangedEntity = await mother.arrangeTestEntity();
      const expected = {
        entityName: 'Updated Entity Name',
        entityType: 'TypeB',
        category: 'Secondary',
        status: 'Updated'
      };

      const actual = await sut.inject({
        method: 'PUT',
        url: `/entities/${arrangedEntity.entityId}`,
        payload: expected
      });

      expect(actual.statusCode).toBe(200);
      const updatedEntity = JSON.parse(actual.body);
      expect(updatedEntity.entityId).toBe(arrangedEntity.entityId);
      expect(updatedEntity.entityName).toBe(expected.entityName);
      expect(updatedEntity.entityType).toBe(expected.entityType);
      expect(updatedEntity.category).toBe(expected.category);
      expect(updatedEntity.status).toBe(expected.status);
      expect(updatedEntity.processedField).toBeDefined();
      expect(updatedEntity.calculatedField).toBeDefined();
      expect(updatedEntity.version).toBe(arrangedEntity.version + 1);
    });

    test('should not update entity given non-existent entity ID', async () => {
      const nonExistentId = 'non-existent-id';
      const updateRequest = {
        entityName: 'Updated Name',
        entityType: 'TypeB',
        status: 'Updated'
      };

      const actual = await sut.inject({
        method: 'PUT',
        url: `/entities/${nonExistentId}`,
        payload: updateRequest
      });

      expect(actual.statusCode).toBe(404);
      const error = JSON.parse(actual.body);
      expect(error.error).toContain('Entity not found');
    });

    test('should getByEntityId return updated data given entity was updated', async () => {
      const arrangedEntity = await mother.arrangeTestEntity();
      const updateRequest = {
        entityName: 'Updated Name',
        entityType: 'Updated Type',
        status: 'Updated Status'
      };
      
      await mother.updateTestEntity(arrangedEntity.entityId, updateRequest);

      const actual = await sut.inject({
        method: 'GET',
        url: `/entities/${arrangedEntity.entityId}`
      });

      expect(actual.statusCode).toBe(200);
      const entity = JSON.parse(actual.body);
      expect(entity.entityName).toBe(updateRequest.entityName);
      expect(entity.entityType).toBe(updateRequest.entityType);
      expect(entity.status).toBe(updateRequest.status);
      expect(entity.version).toBe(arrangedEntity.version + 1);
    });
  });

  describe('GET /entities', () => {
    test('should get entities given no entities exist', async () => {
      const actual = await sut.inject({
        method: 'GET',
        url: '/entities'
      });

      expect(actual.statusCode).toBe(200);
      const entities = JSON.parse(actual.body);
      expect(entities).toEqual([]);
      expect(entities).toHaveLength(0);
    });

    test('should get entities given single entity exists', async () => {
      const expected = await mother.arrangeTestEntity();

      const actual = await sut.inject({
        method: 'GET',
        url: '/entities'
      });

      expect(actual.statusCode).toBe(200);
      const entities = JSON.parse(actual.body);
      expect(entities).toHaveLength(1);
      expect(entities[0]).toEqual(expected);
    });

    test('should get entities given multiple entities exist', async () => {
      const expectedEntity1 = await mother.arrangeTestEntity({ entityName: 'Entity 1' });
      const expectedEntity2 = await mother.arrangeTestEntity({ entityName: 'Entity 2' });
      const expectedEntity3 = await mother.arrangeTestEntity({ entityName: 'Entity 3' });

      const actual = await sut.inject({
        method: 'GET',
        url: '/entities'
      });

      expect(actual.statusCode).toBe(200);
      const entities = JSON.parse(actual.body);
      expect(entities).toHaveLength(3);
      expect(entities).toContainEqual(expectedEntity1);
      expect(entities).toContainEqual(expectedEntity2);
      expect(entities).toContainEqual(expectedEntity3);
    });
  });
});
```

#### Acceptance Test Strategy

**Endpoint-Focused Testing**: Each test targets a specific endpoint as the SUT (System Under Test), ensuring comprehensive coverage of all possible states that could exist before the endpoint is called.

**Test Organization by HTTP Method**:
- **POST endpoints**: Test creation with various input states (valid data, invalid data, missing fields)
- **GET endpoints**: Test retrieval with various data states (existing data, non-existent data, multiple records)  
- **PUT endpoints**: Test updates with various pre-conditions (existing records, non-existent records, valid/invalid updates)
- **DELETE endpoints**: Test deletion with various states (existing records, non-existent records, dependencies)

**State Management Approach**:
- **SUT Calls**: Each test makes exactly one call to the target endpoint
- **Mother Setup**: Use Mother pattern to arrange required pre-existing data
- **Coverage Goal**: 100% endpoint coverage across all possible input/state combinations
- **Isolation**: Each test represents one scenario that could occur in production

**Key Principles**:
1. **Single Responsibility**: Each test validates one endpoint behavior under specific conditions
2. **State Variety**: Tests cover empty state, single records, multiple records, edge cases
3. **Response Validation**: Comprehensive assertion of response structure, status codes, and data integrity
4. **Error Scenarios**: Explicit testing of error conditions and proper error responses

**Coverage Strategy**: While code coverage tools cannot measure endpoint testing coverage, this approach ensures 100% functional coverage by systematically testing each endpoint against all possible pre-existing states and input variations.

### Test Naming Conventions

#### Success Tests
**Pattern**: `should [SUT method] given [condition]`

**First Test Rule**: The first test in each `describe` block for a method should always be the happy path test named simply `should [SUT method]` (without "given"). This establishes the baseline behavior.

**Examples**:
- `should create` (first test in describe)
- `should create given valid entity data` (subsequent tests)
- `should getByEntityId` (first test in describe)
- `should getByEntityId given existing entity ID` (subsequent tests)
- `should process given valid input parameters`

#### Error Tests  
**Pattern**: `should not [SUT method] given [condition]`

**Examples**:
- `should not create given invalid entity data`
- `should not getByEntityId given null entity ID`
- `should not process given empty input parameters`

### Mother Pattern for Test Data

#### Purpose
Mother classes manage test data creation, persistence, and cleanup to ensure test isolation and maintainability.

#### Structure
```typescript
export class EntityAccessMother {
  private createdRecords: Entity[] = [];
  private entityAccess: EntityAccess;

  constructor() {
    this.entityAccess = new EntityAccess(
      process.env.TEST_TABLE_NAME!,
      'us-east-1',
      localDynamoClient,
      localDocClient
    );
  }

  public createEntityAccess(): EntityAccess {
    return this.entityAccess;
  }

  public createTestEntity(overrides: Partial<Entity> = {}): Entity {
    return new Entity({
      entityId: `test-entity-${Date.now()}-${Math.random()}`,
      entityName: 'Test Entity',
      entityType: 'TestType',
      category: 'TestCategory',
      status: 'Active',
      processedField: 'processed-value',
      calculatedField: 42,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      ...overrides
    });
  }

  public async arrangeTestEntity(overrides: Partial<Entity> = {}): Promise<Entity> {
    const entity = this.createTestEntity(overrides);
    await this.entityAccess.create(entity);
    this.createdRecords.push(entity);
    return entity;
  }

  public async clearTestData(): Promise<void> {
    // Clear test data through proper channels
    for (const record of this.createdRecords) {
      try {
        await this.deleteEntity(record.entityId);
      } catch (error) {
        // Log but don't fail - record might already be deleted
        console.warn(`Failed to delete test record ${record.entityId}:`, error);
      }
    }
    this.createdRecords = [];
  }
}
```

#### Mother Naming Conventions
- `create[Component]()` - Returns SUT instance
- `createTest[Entity]()` - Creates entity without persistence
- `arrangeTest[Entity]()` - Creates and persists entity (tracks for cleanup)
- `deleteEntityAfterTest()` - Manually tracks an entity for cleanup
- `deleteEntitiesAfterTest()` - Removes all tracked test entities

#### Test Data Lifecycle Pattern
Each test is responsible for setting up and tearing down its own data:

1. **Test Setup**: Use Mother methods to create required test data
2. **Test Execution**: Perform the test operation (API call, method call, etc.)
3. **Data Tracking**: All arranged entities (via arrange methods or API calls) are succeeded by a call to `mother.deleteEntityAfterTest` which adds the entity to the list to delete. 
4. **Test Cleanup**: `afterAll` calls `deleteEntitiesAfterTest()` to remove all tracked data in `entitiesToDeleteAfterTest`.

**Example**:
```typescript
describe('Entity Tests', () => {
  let mother: EntityMother;
  
  beforeAll(() => {
    mother = new EntityMother();
  });
  
  afterAll(async () => {
    await mother.deleteEntitiesAfterTest(); // Cleans up ALL tracked data
  });
  
  test('should create entity', async () => {
    const existingEntity = await mother.arrangeTestEntity();
    mother.deleteEntityAfterTest(existingEntity);
    
    const actual = await sut.createEntity(newEntityData);    
    mother.deleteEntityAfterTest(actual);
    
    // Test assertions...
  });
});
```

### Test Structure Rules

#### Test Organization
1. **beforeAll**: Create Mother instance, setup SUT
2. **afterAll**: Cleanup test data via Mother
3. **beforeEach**: Clear test data for isolation (if needed)

#### SUT Usage Rules
1. **Single SUT Call**: Each test calls the SUT method exactly once in the "Act" phase
2. **Setup via Mother**: Additional test data created through Mother methods
3. **Clear SUT Variable**: Tests have explicit `sut` variable of appropriate type

#### Assertion Guidelines
1. **Use `expected` and `actual` Variables**: Always use these variable names for clarity and consistency
   - `expected` - The anticipated result or input data
   - `actual` - The result returned from the SUT method call
2. **Descriptive Variable Names**: Use descriptive variable names instead of direct array indexing
   - `const actualLocationDetails = actual[0]` instead of using `actual[0]` directly
   - Variables extracted from `actual` results should use `actual` prefix (e.g., `actualLat`, `actualLon`)
3. **Comprehensive for General Tests**: Assert all impacted properties when testing general functionality
4. **Focused for Specific Tests**: Assert only relevant properties when testing specific conditions or edge cases
5. **No AAA Comments**: Test structure should be self-evident without Arrange/Act/Assert comments

### Coverage Requirements

#### Coverage Targets
- **Unit Tests**: 80%+ on business logic (Managers, Engines)
- **Integration Tests**: 90%+ on Access layer operations
- **Acceptance Tests**: 100% of critical user workflows

#### Coverage Exclusions
- Infrastructure/configuration code
- Simple data transfer objects
- Trivial getters/setters
- External library wrapper code

### Test Infrastructure

#### Local Development Setup
```yaml
# docker-compose.test.yml
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:latest"
    ports: ["8000:8000"]
    
  dynamodb-admin:
    image: "aaronshaf/dynamodb-admin"
    ports: ["8001:8001"]
    environment:
      DYNAMO_ENDPOINT: "http://dynamodb-local:8000"
```

#### Test Database Management
- **Setup**: `npm run test:setup` creates test tables
- **Execution**: Tests assume tables exist
- **Cleanup**: Mother pattern handles test data cleanup

#### Running Tests
```bash
# Setup test infrastructure
npm run test:setup

# Run specific test tiers
npm test -- --testPathPattern="unit"
npm test -- --testPathPattern="integration" 
npm test -- --testPathPattern="acceptance"

# Run all tests with coverage
npm test -- --coverage
```

---

## Implementation Checklist

### Project Setup
- [x] Create layer directory structure
- [x] Set up custom error types
- [x] Configure structured logging
- [x] Set up testing framework with 3-tier approach
- [x] Create base classes/interfaces for each layer

### Development Guidelines
- [x] Controllers only handle HTTP concerns
- [x] Managers contain all business logic
- [x] Engines handle specialized processing
- [x] Access layer is pure data access
- [x] All external dependencies are injected
- [x] Comprehensive error handling at each layer

### Testing Standards
- [x] Unit tests mock all dependencies
- [x] Integration tests use real infrastructure
- [x] Acceptance tests cover complete workflows
- [x] 80%+ coverage on business logic
- [x] Test error conditions and edge cases
- [x] Follow Arrange-Act-Assert pattern (no comments in tests)
- [x] Name success tests: "should [action] given [condition]"
- [x] Name error tests: "should not [action] given [condition]"

### Production Readiness
- [x] Structured logging throughout
- [x] Custom error types with appropriate HTTP status codes
- [x] Input validation at API boundary
- [x] Business rule validation in managers
- [ ] Monitoring and observability hooks
- [ ] Performance considerations for data access patterns

---

*Last Updated: September 25, 2025*
*Status: