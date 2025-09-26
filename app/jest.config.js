export default {
	displayName: 'app',
	testEnvironment: 'node',
	roots: ['<rootDir>'],
	testMatch: ['<rootDir>/**/*.test.ts'],
	preset: 'ts-jest/presets/default-esm',
	extensionsToTreatAsEsm: ['.ts'],
	silent: true,
	collectCoverage: true,
	coverageReporters: ['text', 'text-summary'],
	coverageThreshold: {
		global: {
			branches: 90,
			functions: 90,
			lines: 90,
			statements: 90,
		},
	},
	noStackTrace: true,
	transform: {
		'^.+\\.(t|j)sx?$': [
			'ts-jest',
			{
				useESM: true,
				tsconfig: '<rootDir>/../tsconfig.base.json',
			},
		],
	},
	moduleNameMapper: {
		'^@build/(.*)$': '<rootDir>/../build/lib/$1',
		'^@app/(.*)$': '<rootDir>/$1',
		'^@scripts/(.*)$': '<rootDir>/../scripts/$1',
		'^@shared/(.*)$': '<rootDir>/../shared/$1',
		'^@/(.*)$': '<rootDir>/../$1',
	},
	moduleFileExtensions: ['ts', 'js'],
	collectCoverageFrom: ['**/*.ts', '!**/*.d.ts', '!**/test/**', '!**/index.ts'],
	transformIgnorePatterns: [],
};
