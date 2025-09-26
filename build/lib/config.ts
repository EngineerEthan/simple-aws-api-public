import { getBooleanEnvVariable, getEnvVariable } from '@shared/config/environment';
import type { SimpleAwsApiStackProps } from './simple-aws-api-stack';

export type TargetEnv = 'dev' | 'qa' | 'prod';

export function getConfig(targetEnv: TargetEnv): SimpleAwsApiStackProps {
	const account = getEnvVariable('CDK_DEFAULT_ACCOUNT');
	const appName = getEnvVariable('APP_NAME');
	const limitAccess = getBooleanEnvVariable('LIMIT_ACCESS', true);
	const region = getEnvVariable('CDK_DEFAULT_REGION');

	return {
		stage: targetEnv,
		appName,
		limitAccess,
		env: {
			account,
			region,
		},
	};
}
