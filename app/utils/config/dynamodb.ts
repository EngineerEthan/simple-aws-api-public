import type { DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import { isTestEnvironment } from '@shared/config/environment';
import { getConfig } from './get-config';

export interface DynamoDBConfig {
	clientConfig: DynamoDBClientConfig;
	tableName: string;
}

export function getDynamoDBConfig(): DynamoDBConfig {
	if (isTestEnvironment()) {
		return {
			clientConfig: {
				endpoint: 'http://localhost:8000',
				region: 'us-east-1',
				credentials: {
					accessKeyId: 'test',
					secretAccessKey: 'test',
				},
			},
			tableName: process.env.TABLE_NAME || 'test-locations-table',
		};
	}

	const config = getConfig();
	const defaultClientConfig = {};

	return {
		clientConfig: defaultClientConfig,
		tableName: config.tableName,
	};
}
