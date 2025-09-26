import { LocationAccess, LocationDetailsAccess } from '@app/access';
import { LocationController } from '@app/controller';
import { Validator } from '@app/controller/Validator';
import { GeocodingEngine } from '@app/engine';
import { LocationManager } from '@app/manager';
import { getDynamoDBConfig } from '@app/utils/config';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { container } from './container';
import { SERVICE_KEYS } from './ServiceKeys';

export function setupContainer(): void {
	container.registerTransientFactory(SERVICE_KEYS.DYNAMODB_DOC_CLIENT, () => {
		const dbConfig = getDynamoDBConfig();
		const dynamoClient = new DynamoDBClient(dbConfig.clientConfig);
		return DynamoDBDocumentClient.from(dynamoClient);
	});

	container.registerTransientFactory(SERVICE_KEYS.LOCATION_ACCESS, () => {
		const docClient = container.getSingleton<DynamoDBDocumentClient>(
			SERVICE_KEYS.DYNAMODB_DOC_CLIENT,
		);
		return new LocationAccess(docClient);
	});

	container.registerTransientFactory(
		SERVICE_KEYS.LOCATION_DETAILS_ACCESS,
		() => new LocationDetailsAccess(),
	);

	container.registerTransientFactory(SERVICE_KEYS.GEOCODING_ENGINE, () => {
		const locationDetailsAccess = container.getSingleton<LocationDetailsAccess>(
			SERVICE_KEYS.LOCATION_DETAILS_ACCESS,
		);
		return new GeocodingEngine(locationDetailsAccess);
	});

	container.registerTransientFactory(SERVICE_KEYS.VALIDATOR, () => new Validator());

	container.registerTransientFactory(SERVICE_KEYS.LOCATION_MANAGER, () => {
		const locationAccess = container.getSingleton<LocationAccess>(SERVICE_KEYS.LOCATION_ACCESS);
		const geocodingEngine = container.getSingleton<GeocodingEngine>(SERVICE_KEYS.GEOCODING_ENGINE);
		return new LocationManager(locationAccess, geocodingEngine);
	});

	container.registerTransientFactory(SERVICE_KEYS.LOCATION_CONTROLLER, () => {
		const locationManager = container.getSingleton<LocationManager>(SERVICE_KEYS.LOCATION_MANAGER);
		const validator = container.getSingleton<Validator>(SERVICE_KEYS.VALIDATOR);
		return new LocationController(locationManager, validator);
	});
}
