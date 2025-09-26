import type { LocationAccess } from '@app/access/LocationAccess';
import { Location } from '@app/models/Location';
import { DatabaseError } from '@app/utils/errors';
import { LocationAccessMother } from './LocationAccess.integration.mother';

const TEN_SECONDS = 10000;

describe('LocationAccess Integration Tests', () => {
	let sut: LocationAccess;
	let mother: LocationAccessMother;

	beforeAll(async () => {
		mother = new LocationAccessMother();
		sut = mother.createLocationAccess();
	});

	afterAll(async () => {
		await mother.deleteLocationsAfterTest();
	});

	describe('create', () => {
		test('should create', async () => {
			const expectedVersion = 1;
			const expected = mother.createTestLocationData();
			const beforeCreate = new Date();

			const actual = await sut.create(expected);
			mother.deleteLocationAfterTest(actual);

			const afterCreate = new Date();
			const createdAtTime = new Date(actual.createdAt);
			const updatedAtTime = new Date(actual.updatedAt);

			expect(actual).not.toBeNull();
			expect(actual.locationId).toBeTruthy();
			expect(actual.locationName).toBe(expected.locationName);
			expect(actual.city).toBe(expected.city);
			expect(actual.state).toBe(expected.state);
			expect(actual.country).toBe(expected.country);
			expect(actual.longitude).toBe(expected.longitude);
			expect(actual.latitude).toBe(expected.latitude);
			expect(createdAtTime.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime() - TEN_SECONDS);
			expect(createdAtTime.getTime()).toBeLessThanOrEqual(afterCreate.getTime() + TEN_SECONDS);
			expect(updatedAtTime.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime() - TEN_SECONDS);
			expect(updatedAtTime.getTime()).toBeLessThanOrEqual(afterCreate.getTime() + TEN_SECONDS);
			expect(actual.createdAt).toBe(actual.updatedAt);
			expect(actual.version).toBe(expectedVersion);
		});

		test('should create given locationIds increment', async () => {
			const arrangedLocation = await mother.arrangeTestLocation();
			mother.deleteLocationAfterTest(arrangedLocation);
			const arrangedLocationId = parseInt(arrangedLocation.locationId, 10);
			const expectedLocationId = arrangedLocationId + 1;
			const expectedLocationData = mother.createTestLocationData();

			await new Promise((resolve) => setTimeout(resolve, 10));

			const actual = await sut.create(expectedLocationData);
			mother.deleteLocationAfterTest(actual);

			const actualId = parseInt(actual.locationId, 10);
			expect(actualId).toBe(expectedLocationId);
			expect(arrangedLocationId).toBeGreaterThan(0);
			expect(actualId).toBeGreaterThan(1);
		});

		test('should not create given location with pre-specified ID', async () => {
			const locationWithId = mother.createTestLocationData({
				locationId: 'custom-id-123',
			});

			await expect(sut.create(locationWithId)).rejects.toThrow(
				new DatabaseError('Location ID cannot be specified - it will be auto-generated'),
			);
		});
	});

	describe('getByLocationId', () => {
		test('should getByLocationId', async () => {
			const expected = await mother.arrangeTestLocation();
			mother.deleteLocationAfterTest(expected);

			const actual = await sut.getByLocationId(expected.locationId);

			expect(actual).not.toBeNull();
			expect(actual).toBeInstanceOf(Location);
			expect(actual?.locationId).toBe(expected.locationId);
			expect(actual?.locationName).toBe(expected.locationName);
			expect(actual?.city).toBe(expected.city);
			expect(actual?.state).toBe(expected.state);
			expect(actual?.country).toBe(expected.country);
			expect(actual?.longitude).toBe(expected.longitude);
			expect(actual?.latitude).toBe(expected.latitude);
			expect(actual?.createdAt).toBe(expected.createdAt);
			expect(actual?.updatedAt).toBe(expected.updatedAt);
			expect(actual?.version).toBe(expected.version);
		});

		test('should getByLocationId given multiple locations exist', async () => {
			const arrangedLocation = await mother.arrangeTestLocation({
				locationName: 'Location 1',
			});
			mother.deleteLocationAfterTest(arrangedLocation);

			const expected = await mother.arrangeTestLocation({ locationName: 'Location 2' });
			mother.deleteLocationAfterTest(expected);

			const actual = await sut.getByLocationId(expected.locationId);

			expect(actual).not.toBeNull();
			expect(actual?.locationId).toBe(expected.locationId);
			expect(actual?.locationName).toBe(expected.locationName);
		});

		test('should getByLocationId given nonexistent location ID', async () => {
			const locationId = 'nonexistent-location-id';

			const actual = await sut.getByLocationId(locationId);

			expect(actual).toBeNull();
		});
	});

	describe('get', () => {
		test('should get', async () => {
			const expected = await mother.arrangeTestLocation();
			mother.deleteLocationAfterTest(expected);

			const actual = await sut.get();

			const actualLocation = actual.find((loc) => loc.locationId === expected.locationId);
			expect(actualLocation).not.toBeUndefined();
			expect(actualLocation).toBeInstanceOf(Location);

			const location = actualLocation as Location;
			expect(location.locationId).toBe(expected.locationId);
			expect(location.locationName).toBe(expected.locationName);
			expect(location.city).toBe(expected.city);
			expect(location.state).toBe(expected.state);
			expect(location.country).toBe(expected.country);
			expect(location.longitude).toBe(expected.longitude);
			expect(location.latitude).toBe(expected.latitude);
			expect(location.createdAt).toBe(expected.createdAt);
			expect(location.updatedAt).toBe(expected.updatedAt);
			expect(location.version).toBe(expected.version);
		});

		test('should get given multiple locations', async () => {
			const expectedLocation1 = await mother.arrangeTestLocation({
				locationName: 'Location 1',
				city: 'City 1',
			});
			mother.deleteLocationAfterTest(expectedLocation1);
			const expectedLocation2 = await mother.arrangeTestLocation({
				locationName: 'Location 2',
				city: 'City 2',
			});
			mother.deleteLocationAfterTest(expectedLocation2);
			const expectedLocation3 = await mother.arrangeTestLocation({
				locationName: 'Location 3',
				city: 'City 3',
			});
			mother.deleteLocationAfterTest(expectedLocation3);

			const actual = await sut.get();

			expect(actual.every((loc: Location) => loc instanceof Location)).toBe(true);

			const actualLocation1 = actual.find((loc) => loc.locationId === expectedLocation1.locationId);
			expect(actualLocation1).not.toBeUndefined();
			expect((actualLocation1 as Location).locationId).toBe(expectedLocation1.locationId);

			const actualLocation2 = actual.find((loc) => loc.locationId === expectedLocation2.locationId);
			expect(actualLocation2).not.toBeUndefined();
			expect((actualLocation2 as Location).locationId).toBe(expectedLocation2.locationId);

			const actualLocation3 = actual.find((loc) => loc.locationId === expectedLocation3.locationId);
			expect(actualLocation3).not.toBeUndefined();
			expect((actualLocation3 as Location).locationId).toBe(expectedLocation3.locationId);
		});
	});

	describe('update', () => {
		test('should update', async () => {
			const expected = await mother.arrangeTestLocation();
			mother.deleteLocationAfterTest(expected);

			const updatedLocation = mother.createTestLocationData({
				locationId: expected.locationId,
				locationName: 'Updated Location Name',
				city: 'Updated City',
				state: 'Updated State',
				country: 'Updated Country',
				longitude: -100.0,
				latitude: 40.0,
				createdAt: expected.createdAt,
				updatedAt: expected.updatedAt,
				version: expected.version,
			});

			const beforeUpdate = new Date();
			const actual = await sut.update(updatedLocation);
			const afterUpdate = new Date();

			const updatedAtTime = new Date(actual.updatedAt);

			expect(actual).toBeInstanceOf(Location);
			expect(actual.locationId).toBe(expected.locationId);
			expect(actual.locationName).toBe('Updated Location Name');
			expect(actual.city).toBe('Updated City');
			expect(actual.state).toBe('Updated State');
			expect(actual.country).toBe('Updated Country');
			expect(actual.longitude).toBe(-100.0);
			expect(actual.latitude).toBe(40.0);
			expect(actual.createdAt).toBe(expected.createdAt);
			expect(updatedAtTime.getTime()).toBeGreaterThanOrEqual(beforeUpdate.getTime() - TEN_SECONDS);
			expect(updatedAtTime.getTime()).toBeLessThanOrEqual(afterUpdate.getTime() + TEN_SECONDS);
			expect(actual.version).toBe(expected.version + 1);
		});

		test('should update given partial data changes', async () => {
			const expected = await mother.arrangeTestLocation({
				locationName: 'Original Name',
				city: 'Original City',
			});
			mother.deleteLocationAfterTest(expected);

			const updatedLocation = mother.createTestLocationData({
				locationId: expected.locationId,
				locationName: 'Only Name Changed',
				city: expected.city,
				state: expected.state,
				country: expected.country,
				longitude: expected.longitude,
				latitude: expected.latitude,
				createdAt: expected.createdAt,
				updatedAt: expected.updatedAt,
				version: expected.version,
			});

			const beforeUpdate = new Date();
			const actual = await sut.update(updatedLocation);
			const afterUpdate = new Date();

			const updatedAtTime = new Date(actual.updatedAt);

			expect(actual.locationName).toBe('Only Name Changed');
			expect(actual.city).toBe(expected.city);
			expect(actual.state).toBe(expected.state);
			expect(actual.country).toBe(expected.country);
			expect(actual.longitude).toBe(expected.longitude);
			expect(actual.latitude).toBe(expected.latitude);
			expect(actual.createdAt).toBe(expected.createdAt);
			expect(updatedAtTime.getTime()).toBeGreaterThanOrEqual(beforeUpdate.getTime() - TEN_SECONDS);
			expect(updatedAtTime.getTime()).toBeLessThanOrEqual(afterUpdate.getTime() + TEN_SECONDS);
			expect(actual.version).toBe(expected.version + 1);
		});

		test('should not update given nonexistent location ID', async () => {
			const locationWithNonexistentId = mother.createTestLocationData({
				locationId: 'nonexistent-id-12345',
				locationName: 'This should not be created',
			});

			await expect(sut.update(locationWithNonexistentId)).rejects.toThrow(
				new DatabaseError('Location with ID nonexistent-id-12345 does not exist'),
			);
		});

		test('should not update given empty location ID', async () => {
			const locationWithEmptyId = mother.createTestLocationData({
				locationId: '',
			});

			await expect(sut.update(locationWithEmptyId)).rejects.toThrow(
				new DatabaseError('Location ID is required for update'),
			);
		});

		test('should not update given whitespace-only location ID', async () => {
			const locationWithWhitespaceId = mother.createTestLocationData({
				locationId: '   ',
			});

			await expect(sut.update(locationWithWhitespaceId)).rejects.toThrow(
				new DatabaseError('Location ID is required for update'),
			);
		});
	});
});
