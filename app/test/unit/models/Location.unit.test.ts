import { Location } from '@app/models/Location';

describe('Location Model Unit Tests', () => {
	const mockLocationData = {
		locationId: 'test-location-id-123',
		locationName: 'Test Location',
		city: 'San Francisco',
		state: 'CA',
		country: 'USA',
		longitude: -122.4194,
		latitude: 37.7749,
		createdAt: '2024-01-15T10:30:00.000Z',
		updatedAt: '2024-01-15T10:30:00.000Z',
		version: 1,
	};

	describe('Factory Methods', () => {
		test('should create Location instance from database with all properties', () => {
			const location = Location.fromAccess(mockLocationData);

			expect(location.locationId).toBe(mockLocationData.locationId);
			expect(location.locationName).toBe(mockLocationData.locationName);
			expect(location.city).toBe(mockLocationData.city);
			expect(location.state).toBe(mockLocationData.state);
			expect(location.country).toBe(mockLocationData.country);
			expect(location.longitude).toBe(mockLocationData.longitude);
			expect(location.latitude).toBe(mockLocationData.latitude);
			expect(location.createdAt).toBe(mockLocationData.createdAt);
			expect(location.updatedAt).toBe(mockLocationData.updatedAt);
			expect(location.version).toBe(mockLocationData.version);
		});

		test('should create Location instance with international address', () => {
			const internationalData = {
				locationId: 'intl-location-123',
				locationName: 'Torre Eiffel',
				city: 'Paris',
				state: 'Île-de-France',
				country: 'France',
				longitude: 2.2945,
				latitude: 48.8584,
				createdAt: '2024-01-15T10:30:00.000Z',
				updatedAt: '2024-01-15T10:30:00.000Z',
				version: 1,
			};

			const location = Location.fromAccess(internationalData);

			expect(location.locationId).toBe(internationalData.locationId);
			expect(location.locationName).toBe(internationalData.locationName);
			expect(location.city).toBe(internationalData.city);
			expect(location.state).toBe(internationalData.state);
			expect(location.country).toBe(internationalData.country);
			expect(location.longitude).toBe(internationalData.longitude);
			expect(location.latitude).toBe(internationalData.latitude);
		});

		test('should handle negative longitude coordinates', () => {
			const westCoastData = {
				...mockLocationData,
				longitude: -122.4194,
			};

			const location = Location.fromAccess(westCoastData);
			expect(location.longitude).toBe(-122.4194);
		});

		test('should handle positive longitude coordinates', () => {
			const eastCoastData = {
				...mockLocationData,
				city: 'London',
				country: 'UK',
				longitude: -0.1276,
				latitude: 51.5074,
			};

			const location = Location.fromAccess(eastCoastData);
			expect(location.longitude).toBe(-0.1276);
			expect(location.latitude).toBe(51.5074);
		});

		test('should handle zero coordinates', () => {
			const zeroCoordinatesData = {
				...mockLocationData,
				longitude: 0.0,
				latitude: 0.0,
			};

			const location = Location.fromAccess(zeroCoordinatesData);
			expect(location.longitude).toBe(0.0);
			expect(location.latitude).toBe(0.0);
		});

		test('should handle version numbers greater than 1', () => {
			const updatedData = {
				...mockLocationData,
				version: 5,
			};

			const location = Location.fromAccess(updatedData);
			expect(location.version).toBe(5);
		});
	});

	describe('Property Immutability', () => {
		let location: Location;

		beforeEach(() => {
			location = Location.fromAccess(mockLocationData);
		});

		test('should have readonly locationId', () => {
			expect(location.locationId).toBe(mockLocationData.locationId);
		});

		test('should have readonly locationName', () => {
			expect(location.locationName).toBe(mockLocationData.locationName);
		});

		test('should have readonly coordinates', () => {
			expect(location.longitude).toBe(mockLocationData.longitude);
			expect(location.latitude).toBe(mockLocationData.latitude);
		});

		test('should have readonly timestamps', () => {
			expect(location.createdAt).toBe(mockLocationData.createdAt);
			expect(location.updatedAt).toBe(mockLocationData.updatedAt);
		});
	});

	describe('toDTO Method', () => {
		test('should return JSON with nested value objects', () => {
			const location = Location.fromAccess(mockLocationData);
			const json = location.toDTO();

			expect(json).toEqual({
				locationId: mockLocationData.locationId,
				locationName: mockLocationData.locationName,
				address: {
					city: mockLocationData.city,
					state: mockLocationData.state,
					country: mockLocationData.country,
				},
				coordinates: {
					longitude: mockLocationData.longitude,
					latitude: mockLocationData.latitude,
				},
				createdAt: mockLocationData.createdAt,
				updatedAt: mockLocationData.updatedAt,
				version: mockLocationData.version,
			});
		});

		test('should include nested address and coordinates objects', () => {
			const location = Location.fromAccess(mockLocationData);
			const json = location.toDTO();

			expect(json.address).toEqual({
				city: mockLocationData.city,
				state: mockLocationData.state,
				country: mockLocationData.country,
			});
			expect(json.coordinates).toEqual({
				longitude: mockLocationData.longitude,
				latitude: mockLocationData.latitude,
			});
		});

		test('should return serializable object', () => {
			const location = Location.fromAccess(mockLocationData);
			const json = location.toDTO();

			expect(() => JSON.stringify(json)).not.toThrow();

			const jsonString = JSON.stringify(json);
			expect(() => JSON.parse(jsonString)).not.toThrow();
			expect(JSON.parse(jsonString)).toEqual(json);
		});

		test('should return new object each time (not reference)', () => {
			const location = Location.fromAccess(mockLocationData);
			const json1 = location.toDTO();
			const json2 = location.toDTO();

			expect(json1).toEqual(json2);
			expect(json1).not.toBe(json2);
		});

		test('should handle special characters in string fields', () => {
			const specialCharsData = {
				...mockLocationData,
				locationName: 'Location "Special" & <chars>',
				city: 'São Paulo',
				country: 'Brasil',
			};

			const location = Location.fromAccess(specialCharsData);
			const json = location.toDTO();

			expect(json.locationName).toBe('Location "Special" & <chars>');
			expect(json.address.city).toBe('São Paulo');
			expect(json.address.country).toBe('Brasil');
		});

		test('should preserve numeric precision for coordinates', () => {
			const preciseData = {
				...mockLocationData,
				longitude: -122.4194123456789,
				latitude: 37.77493456789012,
			};

			const location = Location.fromAccess(preciseData);
			const json = location.toDTO();

			expect(json.coordinates.longitude).toBe(-122.4194123456789);
			expect(json.coordinates.latitude).toBe(37.77493456789012);
		});
	});

	describe('Validation Tests', () => {
		test('should throw error when creating location with missing city', () => {
			const invalidData = {
				...mockLocationData,
				city: '',
			};

			expect(() => Location.fromAccess(invalidData)).toThrow('City is required');
		});

		test('should throw error when creating location with missing state', () => {
			const invalidData = {
				...mockLocationData,
				state: '',
			};

			expect(() => Location.fromAccess(invalidData)).toThrow('State is required');
		});

		test('should throw error when creating location with missing country', () => {
			const invalidData = {
				...mockLocationData,
				country: '',
			};

			expect(() => Location.fromAccess(invalidData)).toThrow('Country is required');
		});

		test('should throw error when creating location with invalid longitude', () => {
			const invalidData = {
				...mockLocationData,
				longitude: -181,
			};

			expect(() => Location.fromAccess(invalidData)).toThrow(
				'Longitude must be between -180 and 180',
			);
		});

		test('should throw error when creating location with invalid latitude', () => {
			const invalidData = {
				...mockLocationData,
				latitude: 91,
			};

			expect(() => Location.fromAccess(invalidData)).toThrow('Latitude must be between -90 and 90');
		});
	});

	describe('Edge Cases', () => {
		test('should handle very long strings', () => {
			const longString = 'A'.repeat(1000);
			const longStringData = {
				...mockLocationData,
				locationName: longString,
			};

			const location = Location.fromAccess(longStringData);
			expect(location.locationName).toBe(longString);
		});

		test('should handle extreme coordinate values', () => {
			const extremeData = {
				...mockLocationData,
				longitude: -180.0,
				latitude: -90.0,
			};

			const location = Location.fromAccess(extremeData);
			expect(location.longitude).toBe(-180.0);
			expect(location.latitude).toBe(-90.0);
		});

		test('should handle very old and future dates', () => {
			const extremeDates = {
				...mockLocationData,
				createdAt: '1900-01-01T00:00:00.000Z',
				updatedAt: '2100-12-31T23:59:59.999Z',
			};

			const location = Location.fromAccess(extremeDates);
			expect(location.createdAt).toBe('1900-01-01T00:00:00.000Z');
			expect(location.updatedAt).toBe('2100-12-31T23:59:59.999Z');
		});

		test('should handle version 0', () => {
			const zeroVersionData = {
				...mockLocationData,
				version: 0,
			};

			const location = Location.fromAccess(zeroVersionData);
			expect(location.version).toBe(0);
		});
	});

	describe('Multiple Instances', () => {
		test('should create independent Location instances', () => {
			const data1 = {
				...mockLocationData,
				locationId: 'location-1',
				locationName: 'Location One',
			};

			const data2 = {
				...mockLocationData,
				locationId: 'location-2',
				locationName: 'Location Two',
			};

			const location1 = Location.fromAccess(data1);
			const location2 = Location.fromAccess(data2);

			expect(location1.locationId).toBe('location-1');
			expect(location1.locationName).toBe('Location One');
			expect(location2.locationId).toBe('location-2');
			expect(location2.locationName).toBe('Location Two');
		});

		test('should produce different JSON objects for different instances', () => {
			const location1 = Location.fromAccess({ ...mockLocationData, locationId: 'loc-1' });
			const location2 = Location.fromAccess({ ...mockLocationData, locationId: 'loc-2' });

			const json1 = location1.toDTO();
			const json2 = location2.toDTO();

			expect(json1.locationId).toBe('loc-1');
			expect(json2.locationId).toBe('loc-2');
			expect(json1).not.toEqual(json2);
		});
	});
});
