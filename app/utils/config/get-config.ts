import { getEnvVariable } from '@shared/config/environment';
import type { Environment } from './environment';

export function getConfig(): Environment {
	const tableName = getEnvVariable('TABLE_NAME');

	return {
		tableName,
	};
}
