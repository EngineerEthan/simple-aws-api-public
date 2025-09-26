import { LocationAccess, LocationDetailsAccess } from '@app/access';
import { LocationController } from '@app/controller';
import { container, SERVICE_KEYS, setupContainer } from '@app/di';
import { GeocodingEngine } from '@app/engine';
import { LocationManager } from '@app/manager';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

describe('DI Container Tests', () => {
	beforeEach(() => {
		// biome-ignore lint/complexity/useLiteralKeys: Keep it private for prod use, need to be able to clear it in tests
		container['services'].clear();
		// biome-ignore lint/complexity/useLiteralKeys: Keep it private for prod use, need to be able to clear it in tests
		container['factories'].clear();
		setupContainer();
	});

	test('should create DynamoDBDocumentClient', () => {
		const docClient = container.getSingleton<DynamoDBDocumentClient>(
			SERVICE_KEYS.DYNAMODB_DOC_CLIENT,
		);
		expect(docClient).toBeInstanceOf(DynamoDBDocumentClient);
	});

	test('should create LocationAccess with DynamoDB client', () => {
		const locationAccess = container.getSingleton<LocationAccess>(SERVICE_KEYS.LOCATION_ACCESS);
		expect(locationAccess).toBeInstanceOf(LocationAccess);
	});

	test('should create LocationDetailsAccess', () => {
		const locationDetailsAccess = container.getSingleton<LocationDetailsAccess>(
			SERVICE_KEYS.LOCATION_DETAILS_ACCESS,
		);
		expect(locationDetailsAccess).toBeInstanceOf(LocationDetailsAccess);
	});

	test('should create GeocodingEngine', () => {
		const geocodingEngine = container.getSingleton<GeocodingEngine>(SERVICE_KEYS.GEOCODING_ENGINE);
		expect(geocodingEngine).toBeInstanceOf(GeocodingEngine);
	});

	test('should create LocationManager with dependencies', () => {
		const locationManager = container.getSingleton<LocationManager>(SERVICE_KEYS.LOCATION_MANAGER);
		expect(locationManager).toBeInstanceOf(LocationManager);
	});

	test('should create LocationController with dependencies', () => {
		const locationController = container.getSingleton<LocationController>(
			SERVICE_KEYS.LOCATION_CONTROLLER,
		);
		expect(locationController).toBeInstanceOf(LocationController);
	});

	test('should create singleton instances', () => {
		const locationAccess1 = container.getSingleton<LocationAccess>(SERVICE_KEYS.LOCATION_ACCESS);
		const locationAccess2 = container.getSingleton<LocationAccess>(SERVICE_KEYS.LOCATION_ACCESS);
		expect(locationAccess1).toBe(locationAccess2);
	});

	test('should throw error for non-existent service', () => {
		expect(() => container.getSingleton('NonExistentService')).toThrow(
			"Service 'NonExistentService' not found in container",
		);
	});
});
