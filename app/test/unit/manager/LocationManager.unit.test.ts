import type { LocationAccess } from '@app/access';
import type { GeocodingEngine } from '@app/engine';
import type { GeocodingCoordinates } from '@app/engine/models';
import { LocationManager } from '@app/manager/LocationManager';
import type { CreateLocationRequest, UpdateLocationRequest } from '@app/manager/models';
import { Location } from '@app/models/Location';
import { NotFoundError } from '@app/utils/errors';

describe('LocationManager Unit Tests', () => {
	let mockLocationAccess: jest.Mocked<LocationAccess>;
	let mockGeocodingEngine: jest.Mocked<GeocodingEngine>;
	let sut: LocationManager;

	beforeEach(() => {
		mockLocationAccess = {
			create: jest.fn(),
			update: jest.fn(),
			getByLocationId: jest.fn(),
			get: jest.fn(),
		} as unknown as jest.Mocked<LocationAccess>;

		mockGeocodingEngine = {
			getCoordinates: jest.fn(),
		} as unknown as jest.Mocked<GeocodingEngine>;

		sut = new LocationManager(mockLocationAccess, mockGeocodingEngine);
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('createLocation', () => {
		test('should createLocation given valid request', async () => {
			const expected: CreateLocationRequest = {
				locationName: 'Test Location',
				city: 'San Francisco',
				state: 'CA',
				country: 'USA',
			};
			const expectedCoordinates: GeocodingCoordinates = {
				longitude: -122.4194,
				latitude: 37.7749,
			};
			const expectedLocation = Location.fromAccess({
				locationId: 'test-id',
				locationName: expected.locationName,
				city: expected.city,
				state: expected.state,
				country: expected.country,
				longitude: expectedCoordinates.longitude,
				latitude: expectedCoordinates.latitude,
				createdAt: '2024-01-01T00:00:00.000Z',
				updatedAt: '2024-01-01T00:00:00.000Z',
				version: 1,
			});
			mockGeocodingEngine.getCoordinates.mockResolvedValue(expectedCoordinates);
			mockLocationAccess.create.mockResolvedValue(expectedLocation);

			const actual = await sut.createLocation(expected);

			expect(actual).toBeInstanceOf(Location);
			expect(actual.locationName).toBe(expected.locationName);
			expect(actual.city).toBe(expected.city);
			expect(actual.state).toBe(expected.state);
			expect(actual.country).toBe(expected.country);
			expect(actual.longitude).toBe(expectedCoordinates.longitude);
			expect(actual.latitude).toBe(expectedCoordinates.latitude);
			expect(actual.version).toBe(1);
			expect(actual.locationId).toBeDefined();
			expect(actual.createdAt).toBeDefined();
			expect(actual.updatedAt).toBeDefined();

			expect(mockGeocodingEngine.getCoordinates).toHaveBeenCalledWith(
				expected.city,
				expected.country,
				expected.state,
			);
			expect(mockLocationAccess.create).toHaveBeenCalledTimes(1);
		});

		test('should not createLocation given empty city', async () => {
			const expected = 'City is required';
			const invalidRequest: CreateLocationRequest = {
				locationName: 'Test Location',
				city: '',
				state: 'CA',
				country: 'USA',
			};

			await expect(sut.createLocation(invalidRequest)).rejects.toThrow(Error);
			await expect(sut.createLocation(invalidRequest)).rejects.toThrow(expected);

			expect(mockLocationAccess.create).not.toHaveBeenCalled();
		});

		test('should not createLocation given empty country', async () => {
			const expected = 'Country is required';
			const invalidRequest: CreateLocationRequest = {
				locationName: 'Test Location',
				city: 'San Francisco',
				state: 'CA',
				country: '',
			};

			await expect(sut.createLocation(invalidRequest)).rejects.toThrow(Error);
			await expect(sut.createLocation(invalidRequest)).rejects.toThrow(expected);

			expect(mockLocationAccess.create).not.toHaveBeenCalled();
		});

		test('should not createLocation given GeocodingEngine throws error', async () => {
			const originalError = new Error('Geocoding failed');
			const validRequest: CreateLocationRequest = {
				locationName: 'Test Location',
				city: 'San Francisco',
				state: 'CA',
				country: 'USA',
			};
			mockGeocodingEngine.getCoordinates.mockRejectedValue(originalError);

			await expect(sut.createLocation(validRequest)).rejects.toBe(originalError);

			expect(mockLocationAccess.create).not.toHaveBeenCalled();
		});

		test('should not createLocation given LocationAccess throws error', async () => {
			const originalError = new Error('Database error');
			const validRequest: CreateLocationRequest = {
				locationName: 'Test Location',
				city: 'San Francisco',
				state: 'CA',
				country: 'USA',
			};
			const expectedCoordinates: GeocodingCoordinates = {
				longitude: -122.4194,
				latitude: 37.7749,
			};
			mockGeocodingEngine.getCoordinates.mockResolvedValue(expectedCoordinates);
			mockLocationAccess.create.mockRejectedValue(originalError);

			await expect(sut.createLocation(validRequest)).rejects.toBe(originalError);
		});
	});

	describe('getByLocationId', () => {
		test('should getByLocationId given existing location', async () => {
			const expected = Location.fromAccess({
				locationId: 'test-location-id',
				locationName: 'Test Location',
				city: 'Test City',
				state: 'Test State',
				country: 'Test Country',
				longitude: -122.4194,
				latitude: 37.7749,
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
				version: 1,
			});
			mockLocationAccess.getByLocationId.mockResolvedValue(expected);

			const actual = await sut.getByLocationId(expected.locationId);

			expect(actual).toBe(expected);
			expect(mockLocationAccess.getByLocationId).toHaveBeenCalledWith(expected.locationId);
			expect(mockLocationAccess.getByLocationId).toHaveBeenCalledTimes(1);
		});

		test('should not getByLocationId given non-existent location', async () => {
			const locationId = 'non-existent-id';
			const expectedMessage = `Location with ID ${locationId} not found`;
			mockLocationAccess.getByLocationId.mockResolvedValue(null);

			await expect(sut.getByLocationId(locationId)).rejects.toThrow(NotFoundError);
			await expect(sut.getByLocationId(locationId)).rejects.toThrow(expectedMessage);
		});

		test('should not getByLocationId given LocationAccess throws error', async () => {
			const locationId = 'test-id';
			const originalError = new Error('Database error');
			mockLocationAccess.getByLocationId.mockRejectedValue(originalError);

			await expect(sut.getByLocationId(locationId)).rejects.toBe(originalError);
		});
	});

	describe('updateLocation', () => {
		const existingLocation = Location.fromAccess({
			locationId: 'existing-id',
			locationName: 'Old Location Name',
			city: 'Old City',
			state: 'Old State',
			country: 'Old Country',
			longitude: -122.0,
			latitude: 37.0,
			createdAt: '2024-01-01T00:00:00.000Z',
			updatedAt: '2024-01-01T00:00:00.000Z',
			version: 1,
		});

		beforeEach(() => {
			mockLocationAccess.getByLocationId.mockResolvedValue(existingLocation);
		});

		test('should updateLocation given locationName only', async () => {
			const expectedLocationName = 'New Location Name';
			const expected: UpdateLocationRequest = {
				locationName: expectedLocationName,
			};
			const expectedLocation = Location.fromAccess({
				locationId: existingLocation.locationId,
				locationName: expectedLocationName,
				city: existingLocation.city,
				state: existingLocation.state,
				country: existingLocation.country,
				longitude: existingLocation.longitude,
				latitude: existingLocation.latitude,
				createdAt: existingLocation.createdAt,
				updatedAt: '2024-01-01T00:01:00.000Z',
				version: existingLocation.version + 1,
			});
			mockLocationAccess.update.mockResolvedValue(expectedLocation);

			const actual = await sut.updateLocation(existingLocation.locationId, expected);

			expect(actual.locationName).toBe(expectedLocationName);
			expect(actual.city).toBe(existingLocation.city);
			expect(actual.state).toBe(existingLocation.state);
			expect(actual.country).toBe(existingLocation.country);
			expect(actual.longitude).toBe(existingLocation.longitude);
			expect(actual.latitude).toBe(existingLocation.latitude);
			expect(actual.version).toBe(existingLocation.version + 1);
			expect(actual.updatedAt).not.toBe(existingLocation.updatedAt);

			expect(mockGeocodingEngine.getCoordinates).not.toHaveBeenCalled();
			expect(mockLocationAccess.update).toHaveBeenCalledTimes(1);
		});

		test('should updateLocation given city and get new coordinates', async () => {
			const expectedCity = 'New City';
			const expected: UpdateLocationRequest = {
				city: expectedCity,
			};
			const expectedCoordinates: GeocodingCoordinates = {
				longitude: -100.0,
				latitude: 40.0,
			};
			const expectedLocation = Location.fromAccess({
				locationId: existingLocation.locationId,
				locationName: existingLocation.locationName,
				city: expectedCity,
				state: existingLocation.state,
				country: existingLocation.country,
				longitude: expectedCoordinates.longitude,
				latitude: expectedCoordinates.latitude,
				createdAt: existingLocation.createdAt,
				updatedAt: '2024-01-01T00:01:00.000Z',
				version: existingLocation.version + 1,
			});
			mockGeocodingEngine.getCoordinates.mockResolvedValue(expectedCoordinates);
			mockLocationAccess.update.mockResolvedValue(expectedLocation);

			const actual = await sut.updateLocation(existingLocation.locationId, expected);

			expect(actual.city).toBe(expectedCity);
			expect(actual.longitude).toBe(expectedCoordinates.longitude);
			expect(actual.latitude).toBe(expectedCoordinates.latitude);
			expect(actual.version).toBe(existingLocation.version + 1);

			expect(mockGeocodingEngine.getCoordinates).toHaveBeenCalledWith(
				expectedCity,
				existingLocation.country,
				existingLocation.state,
			);
		});

		test('should updateLocation given country and get new coordinates', async () => {
			const expectedCountry = 'New Country';
			const expected: UpdateLocationRequest = {
				country: expectedCountry,
			};
			const expectedCoordinates: GeocodingCoordinates = {
				longitude: -100.0,
				latitude: 40.0,
			};
			const expectedLocation = Location.fromAccess({
				locationId: existingLocation.locationId,
				locationName: existingLocation.locationName,
				city: existingLocation.city,
				state: existingLocation.state,
				country: expectedCountry,
				longitude: expectedCoordinates.longitude,
				latitude: expectedCoordinates.latitude,
				createdAt: existingLocation.createdAt,
				updatedAt: '2024-01-01T00:01:00.000Z',
				version: existingLocation.version + 1,
			});
			mockGeocodingEngine.getCoordinates.mockResolvedValue(expectedCoordinates);
			mockLocationAccess.update.mockResolvedValue(expectedLocation);

			const actual = await sut.updateLocation(existingLocation.locationId, expected);

			expect(actual.country).toBe(expectedCountry);
			expect(actual.longitude).toBe(expectedCoordinates.longitude);
			expect(actual.latitude).toBe(expectedCoordinates.latitude);

			expect(mockGeocodingEngine.getCoordinates).toHaveBeenCalledWith(
				existingLocation.city,
				expectedCountry,
				existingLocation.state,
			);
		});

		test('should updateLocation given state and get new coordinates', async () => {
			const expectedState = 'New State';
			const expected: UpdateLocationRequest = {
				state: expectedState,
			};
			const expectedCoordinates: GeocodingCoordinates = {
				longitude: -100.0,
				latitude: 40.0,
			};
			const expectedLocation = Location.fromAccess({
				locationId: existingLocation.locationId,
				locationName: existingLocation.locationName,
				city: existingLocation.city,
				state: expectedState,
				country: existingLocation.country,
				longitude: expectedCoordinates.longitude,
				latitude: expectedCoordinates.latitude,
				createdAt: existingLocation.createdAt,
				updatedAt: '2024-01-01T00:01:00.000Z',
				version: existingLocation.version + 1,
			});
			mockGeocodingEngine.getCoordinates.mockResolvedValue(expectedCoordinates);
			mockLocationAccess.update.mockResolvedValue(expectedLocation);

			const actual = await sut.updateLocation(existingLocation.locationId, expected);

			expect(actual.state).toBe(expectedState);
			expect(actual.longitude).toBe(expectedCoordinates.longitude);
			expect(actual.latitude).toBe(expectedCoordinates.latitude);

			expect(mockGeocodingEngine.getCoordinates).toHaveBeenCalledWith(
				existingLocation.city,
				existingLocation.country,
				expectedState,
			);
		});

		test('should updateLocation given multiple fields and get new coordinates', async () => {
			const expectedLocationName = 'New Name';
			const expectedCity = 'New City';
			const expectedCountry = 'New Country';
			const expected: UpdateLocationRequest = {
				locationName: expectedLocationName,
				city: expectedCity,
				country: expectedCountry,
			};
			const expectedCoordinates: GeocodingCoordinates = {
				longitude: -100.0,
				latitude: 40.0,
			};
			const expectedLocation = Location.fromAccess({
				locationId: existingLocation.locationId,
				locationName: expectedLocationName,
				city: expectedCity,
				state: existingLocation.state,
				country: expectedCountry,
				longitude: expectedCoordinates.longitude,
				latitude: expectedCoordinates.latitude,
				createdAt: existingLocation.createdAt,
				updatedAt: '2024-01-01T00:01:00.000Z',
				version: existingLocation.version + 1,
			});
			mockGeocodingEngine.getCoordinates.mockResolvedValue(expectedCoordinates);
			mockLocationAccess.update.mockResolvedValue(expectedLocation);

			const actual = await sut.updateLocation(existingLocation.locationId, expected);

			expect(actual.locationName).toBe(expectedLocationName);
			expect(actual.city).toBe(expectedCity);
			expect(actual.country).toBe(expectedCountry);
			expect(actual.longitude).toBe(expectedCoordinates.longitude);
			expect(actual.latitude).toBe(expectedCoordinates.latitude);

			expect(mockGeocodingEngine.getCoordinates).toHaveBeenCalledWith(
				expectedCity,
				expectedCountry,
				existingLocation.state,
			);
		});

		test('should not updateLocation given non-existent location', async () => {
			const locationId = 'non-existent-id';
			const expectedMessage = `Location with ID ${locationId} not found`;
			const updateRequest: UpdateLocationRequest = {
				locationName: 'New Name',
			};
			mockLocationAccess.getByLocationId.mockResolvedValue(null);

			await expect(sut.updateLocation(locationId, updateRequest)).rejects.toThrow(NotFoundError);
			await expect(sut.updateLocation(locationId, updateRequest)).rejects.toThrow(expectedMessage);
		});

		test('should not updateLocation given GeocodingEngine throws error', async () => {
			const originalError = new Error('Geocoding failed');
			const updateRequest: UpdateLocationRequest = {
				city: 'New City',
			};
			mockGeocodingEngine.getCoordinates.mockRejectedValue(originalError);

			await expect(sut.updateLocation(existingLocation.locationId, updateRequest)).rejects.toBe(
				originalError,
			);
		});

		test('should not updateLocation given LocationAccess throws error', async () => {
			const originalError = new Error('Database error');
			const updateRequest: UpdateLocationRequest = {
				locationName: 'New Name',
			};
			mockLocationAccess.update.mockRejectedValue(originalError);

			await expect(sut.updateLocation(existingLocation.locationId, updateRequest)).rejects.toBe(
				originalError,
			);
		});
	});

	describe('listLocations', () => {
		test('should listLocations given multiple locations exist', async () => {
			const expected = [
				Location.fromAccess({
					locationId: 'id1',
					locationName: 'Location 1',
					city: 'City 1',
					state: 'State 1',
					country: 'Country 1',
					longitude: -122.0,
					latitude: 37.0,
					createdAt: new Date().toISOString(),
					updatedAt: new Date().toISOString(),
					version: 1,
				}),
				Location.fromAccess({
					locationId: 'id2',
					locationName: 'Location 2',
					city: 'City 2',
					state: 'State 2',
					country: 'Country 2',
					longitude: -100.0,
					latitude: 40.0,
					createdAt: new Date().toISOString(),
					updatedAt: new Date().toISOString(),
					version: 1,
				}),
			];
			mockLocationAccess.get.mockResolvedValue(expected);

			const actual = await sut.listLocations();

			expect(actual).toBe(expected);
			expect(actual).toHaveLength(2);
			expect(mockLocationAccess.get).toHaveBeenCalledWith();
			expect(mockLocationAccess.get).toHaveBeenCalledTimes(1);
		});

		test('should listLocations given no locations exist', async () => {
			const expected: Location[] = [];
			mockLocationAccess.get.mockResolvedValue(expected);

			const actual = await sut.listLocations();

			expect(actual).toEqual(expected);
			expect(mockLocationAccess.get).toHaveBeenCalledWith();
			expect(mockLocationAccess.get).toHaveBeenCalledTimes(1);
		});

		test('should not listLocations given LocationAccess throws error', async () => {
			const originalError = new Error('Database error');
			mockLocationAccess.get.mockRejectedValue(originalError);

			await expect(sut.listLocations()).rejects.toBe(originalError);
		});
	});
});
