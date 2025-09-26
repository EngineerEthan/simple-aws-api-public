import { Location } from '@app/models/Location';
import { jest } from '@jest/globals';
import type { FastifyInstance } from 'fastify';
import { LocationControllerAcceptanceMother } from './LocationController.acceptance.mother';

describe('LocationController Acceptance Tests', () => {
	let sut: FastifyInstance;
	let mother: LocationControllerAcceptanceMother;

	beforeAll(async () => {
		mother = new LocationControllerAcceptanceMother();
		sut = mother.createSut();
		await mother.setupEnvironment();
	});

	afterAll(async () => {
		await mother.teardownEnvironment();
	});

	beforeEach(() => {
		jest.spyOn(console, 'log').mockImplementation(() => {});
		jest.spyOn(console, 'error').mockImplementation(() => {});
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	describe('POST /locations', () => {
		test('should create location', async () => {
			const expected = mother.createTestLocationData();

			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: expected,
			});

			expect(actual.statusCode).toBe(201);

			const actualLocation = Location.fromJSON(actual.body);
			mother.deleteLocationAfterTest(actualLocation);
			expect(actualLocation).toHaveProperty('locationId');
			expect(actualLocation.locationName).toBe(expected.locationName);
			expect(actualLocation.address.city).toBe(expected.city);
			expect(actualLocation.address.state).toBe(expected.state);
			expect(actualLocation.address.country).toBe(expected.country);
			expect(actualLocation.coordinates).toHaveProperty('longitude');
			expect(actualLocation.coordinates).toHaveProperty('latitude');
			expect(actualLocation).toHaveProperty('createdAt');
			expect(actualLocation).toHaveProperty('updatedAt');
			expect(actualLocation.version).toBe(1);

			const actualLongitude = actualLocation.coordinates.longitude;
			const actualLatitude = actualLocation.coordinates.latitude;
			expect(actualLongitude).toBeCloseTo(-122.4194, 0);
			expect(actualLatitude).toBeCloseTo(37.7749, 0);
		}, 15000);

		test('should not create location given missing required field', async () => {
			const expected = mother.createInvalidLocationData();

			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: expected,
			});

			expect(actual.statusCode).toBe(400);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Validation Error');
			expect(actualError.message).toContain('city');
		});

		test('should not create location given invalid JSON payload', async () => {
			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: 'invalid json',
				headers: {
					'content-type': 'application/json',
				},
			});

			expect(actual.statusCode).toBe(400);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Validation Error');
		});

		test('should not create location given non-geocodable address', async () => {
			const expected = mother.createNonGeocodableLocationData();

			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: expected,
			});

			expect(actual.statusCode).toBe(422);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Geocoding Error');
		}, 15000);

		test('should not create location given empty location name', async () => {
			const expected = mother.createTestLocationData({ locationName: '' });

			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: expected,
			});

			expect(actual.statusCode).toBe(400);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Validation Error');
		});

		test('should not create location given empty country', async () => {
			const expected = mother.createTestLocationData({ country: '' });

			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: expected,
			});

			expect(actual.statusCode).toBe(400);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Validation Error');
		});

		test('should not create location given null values', async () => {
			const expected = {
				locationName: null,
				city: null,
				country: null,
			};

			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: expected,
			});

			expect(actual.statusCode).toBe(400);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Validation Error');
		});
	});

	describe('GET /locations/:id', () => {
		test('should get location given existing location ID', async () => {
			const expected = await mother.arrangeTestLocation({
				locationName: 'Test Retrieval Location',
				city: 'Los Angeles',
				state: 'CA',
				country: 'USA',
			});

			const actual = await sut.inject({
				method: 'GET',
				url: `/locations/${expected.locationId}`,
			});

			expect(actual.statusCode).toBe(200);

			const actualLocation = JSON.parse(actual.body);
			expect(actualLocation.locationId).toBe(expected.locationId);
			expect(actualLocation.locationName).toBe(expected.locationName);
			expect(actualLocation.address.city).toBe(expected.city);
			expect(actualLocation.address.state).toBe(expected.state);
			expect(actualLocation.address.country).toBe(expected.country);
		}, 15000);

		test('should not get location given non-existent location ID', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/locations/non-existent-id',
			});

			expect(actual.statusCode).toBe(404);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Not Found');
		});

		test('should not get location given missing location ID path', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/locations/',
			});

			expect(actual.statusCode).toBe(400);
		});

		test('should not get location given empty location ID', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/locations/ ',
			});

			expect(actual.statusCode).toBe(400);
		});

		test('should not get location given malformed UUID', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/locations/invalid-uuid-format',
			});

			expect(actual.statusCode).toBe(404);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Not Found');
		});
	});

	describe('PUT /locations/:id', () => {
		test('should update location given existing location and valid partial data', async () => {
			const expected = await mother.arrangeTestLocation({
				locationName: 'Original Location',
				city: 'Seattle',
				state: 'WA',
				country: 'USA',
			});

			const updateData = {
				locationName: 'Updated Location Name',
			};

			const actual = await sut.inject({
				method: 'PUT',
				url: `/locations/${expected.locationId}`,
				payload: updateData,
			});

			expect(actual.statusCode).toBe(200);

			const actualLocation = JSON.parse(actual.body);
			expect(actualLocation.locationId).toBe(expected.locationId);
			expect(actualLocation.locationName).toBe(updateData.locationName);
			expect(actualLocation.address.city).toBe(expected.city);
			expect(actualLocation.version).toBe(expected.version + 1);
			expect(actualLocation.updatedAt).not.toBe(expected.updatedAt);
		}, 15000);

		test('should update location coordinates given city change', async () => {
			const expected = await mother.arrangeTestLocation({
				locationName: 'Original Location',
				city: 'New York',
				state: 'NY',
				country: 'USA',
			});

			const updateData = {
				city: 'Boston',
			};

			const actual = await sut.inject({
				method: 'PUT',
				url: `/locations/${expected.locationId}`,
				payload: updateData,
			});

			expect(actual.statusCode).toBe(200);

			const actualLocation = JSON.parse(actual.body);
			expect(actualLocation.address.city).toBe(updateData.city);

			const actualLongitude = actualLocation.coordinates.longitude;
			const actualLatitude = actualLocation.coordinates.latitude;
			expect(actualLongitude).not.toBeCloseTo(expected.longitude, 1);
			expect(actualLatitude).not.toBeCloseTo(expected.latitude, 1);
		}, 15000);

		test('should not update location given non-existent location ID', async () => {
			const updateData = {
				locationName: 'Updated Name',
			};

			const actual = await sut.inject({
				method: 'PUT',
				url: '/locations/non-existent-id',
				payload: updateData,
			});

			expect(actual.statusCode).toBe(404);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Not Found');
		});

		test('should not update location given non-geocodable city', async () => {
			const expected = await mother.arrangeTestLocation({
				locationName: 'Original Location',
				city: 'Seattle',
				state: 'WA',
				country: 'USA',
			});

			const invalidUpdateData = {
				city: 'NonExistentCity12345',
			};

			const actual = await sut.inject({
				method: 'PUT',
				url: `/locations/${expected.locationId}`,
				payload: invalidUpdateData,
			});

			expect(actual.statusCode).toBe(422);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Geocoding Error');
		}, 15000);

		test('should not update location given empty update data', async () => {
			const expected = await mother.arrangeTestLocation();
			const emptyUpdateData = mother.createEmptyUpdateData();

			const actual = await sut.inject({
				method: 'PUT',
				url: `/locations/${expected.locationId}`,
				payload: emptyUpdateData,
			});

			expect(actual.statusCode).toBe(400);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Validation Error');
		});

		test('should update location with all fields given complete update data', async () => {
			const expected = await mother.arrangeTestLocation();
			const updateData = mother.createUpdateDataWithAllFields();

			const actual = await sut.inject({
				method: 'PUT',
				url: `/locations/${expected.locationId}`,
				payload: updateData,
			});

			expect(actual.statusCode).toBe(200);

			const actualLocation = JSON.parse(actual.body);
			expect(actualLocation.locationName).toBe(updateData.locationName);
			expect(actualLocation.address.city).toBe(updateData.city);
			expect(actualLocation.address.state).toBe(updateData.state);
			expect(actualLocation.address.country).toBe(updateData.country);
			expect(actualLocation.version).toBe(expected.version + 1);
		}, 15000);
	});

	describe('GET /locations', () => {
		test('should get all locations given multiple existing locations', async () => {
			await mother.arrangeMultipleTestLocations(3);

			const actual = await sut.inject({
				method: 'GET',
				url: '/locations',
			});

			expect(actual.statusCode).toBe(200);

			const actualLocations = JSON.parse(actual.body);

			const actualLocationNames = actualLocations.locations.map(
				(loc: { locationName: string }) => loc.locationName,
			);
			expect(actualLocationNames).toContain('Denver Location');
			expect(actualLocationNames).toContain('Austin Location');
			expect(actualLocationNames).toContain('Portland Location');

			const firstActualLocation = actualLocations.locations[0];
			expect(firstActualLocation).toHaveProperty('locationId');
			expect(firstActualLocation).toHaveProperty('locationName');
			expect(firstActualLocation.address).toHaveProperty('city');
			expect(firstActualLocation.address).toHaveProperty('country');
			expect(firstActualLocation.coordinates).toHaveProperty('longitude');
			expect(firstActualLocation.coordinates).toHaveProperty('latitude');
			expect(firstActualLocation).toHaveProperty('createdAt');
			expect(firstActualLocation).toHaveProperty('updatedAt');
			expect(firstActualLocation).toHaveProperty('version');
		}, 30000);

		test('should get locations sorted by creation time given sequential creation', async () => {
			await mother.arrangeSequentialTestLocations();

			const actual = await sut.inject({
				method: 'GET',
				url: '/locations',
			});

			expect(actual.statusCode).toBe(200);

			const actualLocations = JSON.parse(actual.body);

			const locationNames = actualLocations.locations.map(
				(loc: { locationName: string }) => loc.locationName,
			);
			expect(locationNames).toContain('First Location');
			expect(locationNames).toContain('Second Location');

			const firstIndex = locationNames.findIndex((name: string) => name === 'First Location');
			const secondIndex = locationNames.findIndex((name: string) => name === 'Second Location');
			expect(firstIndex).toBeLessThan(secondIndex);
		}, 20000);

		test('should get single location given only one existing location', async () => {
			const expected = await mother.arrangeTestLocation({
				locationName: 'Single Location',
				city: 'Nashville',
				state: 'TN',
				country: 'USA',
			});

			const actual = await sut.inject({
				method: 'GET',
				url: '/locations',
			});

			expect(actual.statusCode).toBe(200);

			const actualLocations = JSON.parse(actual.body);

			const actualLocation = actualLocations.locations.find(
				(loc: { locationId: string }) => loc.locationId === expected.locationId,
			);
			expect(actualLocation).not.toBeUndefined();
			expect(actualLocation.locationId).toBe(expected.locationId);
			expect(actualLocation.locationName).toBe(expected.locationName);
		}, 15000);
	});

	describe('Health endpoint', () => {
		test('should get health status given health check request', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/health',
			});

			expect(actual.statusCode).toBe(200);

			const actualHealth = JSON.parse(actual.body);
			expect(actualHealth.status).toBe('ok');
			expect(actualHealth).toHaveProperty('timestamp');
		});
	});

	describe('Error Scenarios', () => {
		test('should not process request given unsupported HTTP method', async () => {
			const actual = await sut.inject({
				method: 'PATCH',
				url: '/locations/some-id',
			});

			expect(actual.statusCode).toBe(404);
		});

		test('should not process request given invalid endpoint', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/invalid-endpoint',
			});

			expect(actual.statusCode).toBe(404);
		});

		test('should not process request given unsupported content-type', async () => {
			const expected = mother.createTestLocationData();

			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: JSON.stringify(expected),
				headers: {
					'content-type': 'application/xml',
				},
			});

			expect(actual.statusCode).toBe(415);

			const actualError = JSON.parse(actual.body);
			expect(actualError.error).toBe('Unsupported Media Type');
			expect(actualError.message).toBe('Content-Type must be application/json');
		});
	});
});
