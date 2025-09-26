import { getDynamoDBConfig } from '@app/utils/config/dynamodb';
import { isTestEnvironment } from '@shared/config/environment';

jest.mock('@app/utils/config/get-config', () => ({
	getConfig: jest.fn(() => ({
		tableName: 'production-table',
	})),
}));

jest.mock('@shared/config/environment', () => ({
	isTestEnvironment: jest.fn(),
}));

const mockIsTestEnvironment = isTestEnvironment as jest.MockedFunction<typeof isTestEnvironment>;

describe('DynamoDB Config Unit Tests', () => {
	afterEach(() => {
		mockIsTestEnvironment.mockReset();
		jest.resetModules();
	});

	test('should getDynamoDBConfig given test environment', () => {
		mockIsTestEnvironment.mockReturnValue(true);

		const actual = getDynamoDBConfig();

		expect(actual.clientConfig.endpoint).toBe('http://localhost:8000');
		expect(actual.clientConfig.region).toBe('us-east-1');
		expect(actual.clientConfig.credentials).toEqual({
			accessKeyId: 'test',
			secretAccessKey: 'test',
		});
		expect(actual.tableName).toBe('test-locations-table');
	});

	test('should getDynamoDBConfig given test environment (local)', () => {
		mockIsTestEnvironment.mockReturnValue(true);

		const actual = getDynamoDBConfig();

		expect(actual.clientConfig.endpoint).toBe('http://localhost:8000');
		expect(actual.tableName).toBe('test-locations-table');
	});

	test('should getDynamoDBConfig given test environment (JEST_WORKER_ID)', () => {
		mockIsTestEnvironment.mockReturnValue(true);

		const actual = getDynamoDBConfig();

		expect(actual.clientConfig.endpoint).toBe('http://localhost:8000');
		expect(actual.tableName).toBe('test-locations-table');
	});

	test('should getDynamoDBConfig given test environment (IS_LOCAL_TESTING)', () => {
		mockIsTestEnvironment.mockReturnValue(true);

		const actual = getDynamoDBConfig();

		expect(actual.clientConfig.endpoint).toBe('http://localhost:8000');
		expect(actual.tableName).toBe('test-locations-table');
	});

	test('should getDynamoDBConfig given custom table name environment variable', () => {
		const originalTableName = process.env.TABLE_NAME;
		process.env.TABLE_NAME = 'custom-test-table';
		mockIsTestEnvironment.mockReturnValue(true);

		const actual = getDynamoDBConfig();

		expect(actual.tableName).toBe('custom-test-table');

		if (originalTableName) {
			process.env.TABLE_NAME = originalTableName;
		} else {
			delete process.env.TABLE_NAME;
		}
	});

	test('should getDynamoDBConfig given production environment', () => {
		mockIsTestEnvironment.mockReturnValue(false);

		const actual = getDynamoDBConfig();

		expect(actual.clientConfig).toEqual({});
		expect(actual.tableName).toBe('production-table');
	});
});
