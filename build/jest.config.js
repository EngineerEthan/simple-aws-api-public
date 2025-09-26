export default {
	displayName: 'build',
	testEnvironment: 'node',
	roots: ['<rootDir>/test'],
	testMatch: ['<rootDir>/test/**/*.test.ts'],
	preset: 'ts-jest/presets/default-esm',
	extensionsToTreatAsEsm: ['.ts'],
	transform: {
		'^.+\\.(t|j)sx?$': [
			'ts-jest',
			{
				useESM: true,
				tsconfig: '<rootDir>/tsconfig.json',
			},
		],
	},
	moduleNameMapper: {
		'^@build/(.*)$': '<rootDir>/lib/$1',
		'^@app/(.*)$': '<rootDir>/../app/$1',
		'^@scripts/(.*)$': '<rootDir>/../scripts/$1',
		'^@shared/(.*)$': '<rootDir>/../shared/$1',
		'^@/(.*)$': '<rootDir>/../$1',
	},
	moduleFileExtensions: ['ts', 'js'],
	collectCoverageFrom: ['lib/**/*.ts', '!lib/**/*.d.ts'],
	transformIgnorePatterns: [],
};
