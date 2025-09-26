import { LocationDetailsAccess } from '@app/access/LocationDetailsAccess';
import type { LocationDetailsResponse } from '@app/access/models';

describe('LocationDetailsAccess Integration Tests', () => {
	let sut: LocationDetailsAccess;

	beforeAll(() => {
		sut = new LocationDetailsAccess();
	});

	describe('getCoordinatesForLocation', () => {
		test('should getCoordinatesForLocation given valid city, country and state', async () => {
			const expected: Partial<LocationDetailsResponse> = {
				lat: expect.any(String),
				lon: expect.any(String),
				display_name: expect.any(String),
			};

			const actual = await sut.getCoordinatesForLocation(
				'San Francisco',
				'United States',
				'California',
			);

			expect(actual).toBeDefined();
			expect(Array.isArray(actual)).toBe(true);
			expect(actual.length).toBeGreaterThan(0);
			expect(actual[0]).toMatchObject(expected);

			const actualLocationDetails = actual[0];
			const actualLat = parseFloat(actualLocationDetails.lat);
			const actualLon = parseFloat(actualLocationDetails.lon);
			expect(actualLat).toBeGreaterThan(37.0);
			expect(actualLat).toBeLessThan(38.0);
			expect(actualLon).toBeGreaterThan(-123.0);
			expect(actualLon).toBeLessThan(-122.0);
		});

		test('should getCoordinatesForLocation given valid city, country and state', async () => {
			const expected: Partial<LocationDetailsResponse> = {
				lat: expect.any(String),
				lon: expect.any(String),
				display_name: expect.any(String),
			};

			const actual = await sut.getCoordinatesForLocation('Austin', 'United States', 'Texas');

			expect(actual).toBeDefined();
			expect(Array.isArray(actual)).toBe(true);
			expect(actual.length).toBeGreaterThan(0);
			expect(actual[0]).toMatchObject(expected);

			const actualLocationDetails = actual[0];
			expect(actualLocationDetails.display_name.toLowerCase()).toContain('austin');
			expect(actualLocationDetails.display_name.toLowerCase()).toContain('texas');

			const actualLat = parseFloat(actualLocationDetails.lat);
			const actualLon = parseFloat(actualLocationDetails.lon);
			expect(actualLat).toBeGreaterThan(30.0);
			expect(actualLat).toBeLessThan(31.0);
			expect(actualLon).toBeGreaterThan(-98.0);
			expect(actualLon).toBeLessThan(-97.0);
		});

		test('should getCoordinatesForLocation given international city, country and state', async () => {
			const expected: Partial<LocationDetailsResponse> = {
				lat: expect.any(String),
				lon: expect.any(String),
				display_name: expect.any(String),
			};

			const actual = await sut.getCoordinatesForLocation('Paris', 'France', 'Île-de-France');

			expect(actual).toBeDefined();
			expect(Array.isArray(actual)).toBe(true);
			expect(actual.length).toBeGreaterThan(0);
			expect(actual[0]).toMatchObject(expected);

			const actualLocationDetails = actual[0];
			expect(actualLocationDetails.display_name.toLowerCase()).toContain('paris');
			expect(actualLocationDetails.display_name.toLowerCase()).toContain('france');

			const actualLat = parseFloat(actualLocationDetails.lat);
			const actualLon = parseFloat(actualLocationDetails.lon);
			expect(actualLat).toBeGreaterThan(48.0);
			expect(actualLat).toBeLessThan(49.0);
			expect(actualLon).toBeGreaterThan(2.0);
			expect(actualLon).toBeLessThan(3.0);
		});

		test('should getCoordinatesForLocation given city, country and state with special characters', async () => {
			const expected: Partial<LocationDetailsResponse> = {
				lat: expect.any(String),
				lon: expect.any(String),
				display_name: expect.any(String),
			};

			const actual = await sut.getCoordinatesForLocation('São Paulo', 'Brazil', 'São Paulo');

			expect(actual).toBeDefined();
			expect(Array.isArray(actual)).toBe(true);
			expect(actual.length).toBeGreaterThan(0);
			expect(actual[0]).toMatchObject(expected);

			const actualLocationDetails = actual[0];
			const actualLat = parseFloat(actualLocationDetails.lat);
			const actualLon = parseFloat(actualLocationDetails.lon);
			expect(actualLat).toBeGreaterThan(-24.0);
			expect(actualLat).toBeLessThan(-23.0);
			expect(actualLon).toBeGreaterThan(-47.0);
			expect(actualLon).toBeLessThan(-46.0);
		});

		test('should getCoordinatesForLocation given empty array when location does not exist', async () => {
			const actual = await sut.getCoordinatesForLocation(
				'NonExistentCity12345',
				'NonExistentCountry12345',
				'NonExistentState12345',
			);

			expect(actual).toBeDefined();
			expect(Array.isArray(actual)).toBe(true);
			expect(actual.length).toBe(0);
		});

		test('should getCoordinatesForLocation given multiple results for common city name', async () => {
			const actual = await sut.getCoordinatesForLocation(
				'Springfield',
				'United States',
				'Illinois',
			);

			expect(actual).toBeDefined();
			expect(Array.isArray(actual)).toBe(true);
			expect(actual.length).toBeGreaterThan(0);

			actual.forEach((result) => {
				expect(result).toHaveProperty('lat');
				expect(result).toHaveProperty('lon');
				expect(result).toHaveProperty('display_name');
				expect(typeof result.lat).toBe('string');
				expect(typeof result.lon).toBe('string');
				expect(typeof result.display_name).toBe('string');
			});
		});
	});
});
