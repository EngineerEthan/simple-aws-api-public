import * as dotenv from 'dotenv';

dotenv.config();

export function getEnvVariable(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(`${name} is a required environment variable`);
	}
	return value;
}

export function getOptionalEnvVariable(name: string, defaultValue: string): string {
	return process.env[name] || defaultValue;
}

export function getBooleanEnvVariable(name: string, defaultValue: boolean): boolean {
	const value = process.env[name];
	if (!value) {
		return defaultValue;
	}
	return value.toLowerCase() === 'true';
}

export function getEnvironment(): string {
	return getOptionalEnvVariable('NODE_ENV', 'development');
}

export function isLocalEnvironment(): boolean {
	const env = getEnvironment();
	return env === 'local' || env === 'development' || !process.env.AWS_LAMBDA_FUNCTION_NAME;
}

export function isTestEnvironment(): boolean {
	const env = getEnvironment();
	return (
		env === 'test' ||
		process.env.JEST_WORKER_ID !== undefined ||
		process.env.IS_LOCAL_TESTING === 'true'
	);
}
