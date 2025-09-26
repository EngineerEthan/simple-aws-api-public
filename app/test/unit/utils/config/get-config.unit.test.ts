import { getConfig } from '@app/utils/config/get-config';

describe('Get Config Unit Tests', () => {
	const originalEnv = process.env;

	afterEach(() => {
		process.env = { ...originalEnv };
	});

	test('should getConfig given TABLE_NAME is set', () => {
		process.env.TABLE_NAME = 'test-table-name';

		const actual = getConfig();

		expect(actual.tableName).toBe('test-table-name');
	});

	test('should not getConfig given TABLE_NAME is not set', () => {
		delete process.env.TABLE_NAME;

		expect(() => getConfig()).toThrow('TABLE_NAME is a required environment variable');
	});

	test('should not getConfig given TABLE_NAME is empty string', () => {
		process.env.TABLE_NAME = '';

		const expectedErrorMessage = 'TABLE_NAME is a required environment variable';
		expect(() => getConfig()).toThrow(expectedErrorMessage);
	});
});
