import { getConfig, type TargetEnv } from '../lib/config';

describe('Config', () => {
	const originalEnv = process.env;

	beforeEach(() => {
		jest.resetModules();
		process.env = {};
	});

	afterAll(() => {
		process.env = originalEnv;
	});

	const validEnvVars = {
		CDK_DEFAULT_ACCOUNT: '123456789012',
		APP_NAME: 'test-app',
		CDK_DEFAULT_REGION: 'us-east-1',
		LIMIT_ACCESS: 'true',
	};

	describe('getConfig', () => {
		test('should getConfig', () => {
			Object.assign(process.env, validEnvVars);
			const expected = {
				stage: 'dev',
				appName: 'test-app',
				limitAccess: true,
				env: {
					account: '123456789012',
					region: 'us-east-1',
				},
			};

			const actual = getConfig('dev');

			expect(actual).toEqual(expected);
		});

		test('should getConfig given LIMIT_ACCESS is "false"', () => {
			Object.assign(process.env, {
				...validEnvVars,
				LIMIT_ACCESS: 'false',
			});
			const expected = false;

			const actual = getConfig('dev');
			const actualLimitAccess = actual.limitAccess;

			expect(actualLimitAccess).toBe(expected);
		});

		test('should getConfig given LIMIT_ACCESS is undefined', () => {
			const { LIMIT_ACCESS: _LIMIT_ACCESS, ...envWithoutLimitAccess } = validEnvVars;
			Object.assign(process.env, envWithoutLimitAccess);
			const expected = true;

			const actual = getConfig('dev');
			const actualLimitAccess = actual.limitAccess;

			expect(actualLimitAccess).toBe(expected);
		});
		test('should not getConfig given missing CDK_DEFAULT_ACCOUNT', () => {
			const { CDK_DEFAULT_ACCOUNT: _CDK_DEFAULT_ACCOUNT, ...incompleteEnv } = validEnvVars;
			Object.assign(process.env, incompleteEnv);
			const expected = 'CDK_DEFAULT_ACCOUNT is a required environment variable';

			const actual = () => getConfig('dev');

			expect(actual).toThrow(expected);
		});

		test('should not getConfig given missing APP_NAME', () => {
			const { APP_NAME: _APP_NAME, ...incompleteEnv } = validEnvVars;
			Object.assign(process.env, incompleteEnv);
			const expected = 'APP_NAME is a required environment variable';

			const actual = () => getConfig('dev');

			expect(actual).toThrow(expected);
		});

		test('should not getConfig given missing CDK_DEFAULT_REGION', () => {
			const { CDK_DEFAULT_REGION: _CDK_DEFAULT_REGION, ...incompleteEnv } = validEnvVars;
			Object.assign(process.env, incompleteEnv);
			const expected = 'CDK_DEFAULT_REGION is a required environment variable';

			const actual = () => getConfig('dev');

			expect(actual).toThrow(expected);
		});

		test('should getConfig given different target environments', () => {
			Object.assign(process.env, validEnvVars);
			const expectedEnvironments: TargetEnv[] = ['dev', 'qa', 'prod'];

			expectedEnvironments.forEach((expectedStage) => {
				const actual = getConfig(expectedStage);
				const actualStage = actual.stage;
				expect(actualStage).toBe(expectedStage);
			});
		});
	});
});
