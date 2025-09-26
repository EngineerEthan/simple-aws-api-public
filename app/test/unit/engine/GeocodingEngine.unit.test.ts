import type { LocationDetailsAccess } from '@app/access';
import type { LocationDetailsResponse } from '@app/access/models';
import { GeocodingEngine } from '@app/engine/GeocodingEngine';
import type { GeocodingCoordinates } from '@app/engine/models';
import { GeocodingError } from '@app/utils/errors';

describe('GeocodingEngine Unit Tests', () => {
	let mockLocationDetailsAccess: jest.Mocked<LocationDetailsAccess>;
	let sut: GeocodingEngine;

	beforeEach(() => {
		mockLocationDetailsAccess = {
			getCoordinatesForLocation: jest.fn(),
		} as unknown as jest.Mocked<LocationDetailsAccess>;
		sut = new GeocodingEngine(mockLocationDetailsAccess);
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('getCoordinates', () => {
		test('should getCoordinates given valid location data', async () => {
			const expected: GeocodingCoordinates = {
				longitude: -74.006,
				latitude: 40.7128,
			};
			const mockResponse: LocationDetailsResponse[] = [
				{
					lat: '40.7128',
					lon: '-74.0060',
					display_name: 'New York, NY, USA',
				},
			];
			mockLocationDetailsAccess.getCoordinatesForLocation.mockResolvedValue(mockResponse);

			const actual = await sut.getCoordinates('New York', 'USA', 'NY');

			expect(actual).toEqual(expected);
			expect(mockLocationDetailsAccess.getCoordinatesForLocation).toHaveBeenCalledWith(
				'New York',
				'USA',
				'NY',
			);
			expect(mockLocationDetailsAccess.getCoordinatesForLocation).toHaveBeenCalledTimes(1);
		});

		test('should getCoordinates given multiple results returns first result', async () => {
			const expected: GeocodingCoordinates = {
				longitude: -122.4194,
				latitude: 37.7749,
			};
			const mockResponse: LocationDetailsResponse[] = [
				{
					lat: '37.7749',
					lon: '-122.4194',
					display_name: 'San Francisco, CA, USA',
				},
				{
					lat: '37.7849',
					lon: '-122.4294',
					display_name: 'San Francisco Bay Area, CA, USA',
				},
			];
			mockLocationDetailsAccess.getCoordinatesForLocation.mockResolvedValue(mockResponse);

			const actual = await sut.getCoordinates('San Francisco', 'USA', 'CA');

			expect(actual).toEqual(expected);
		});

		test('should not getCoordinates given no results found', async () => {
			const expected = 'No coordinates found for InvalidCity, InvalidCountry';
			mockLocationDetailsAccess.getCoordinatesForLocation.mockResolvedValue([]);

			await expect(
				sut.getCoordinates('InvalidCity', 'InvalidCountry', 'InvalidState'),
			).rejects.toThrow(GeocodingError);
			await expect(
				sut.getCoordinates('InvalidCity', 'InvalidCountry', 'InvalidState'),
			).rejects.toThrow(expected);
		});

		test('should not getCoordinates given LocationDetailsAccess throws GeocodingError', async () => {
			const originalError = new GeocodingError('Original geocoding error');
			mockLocationDetailsAccess.getCoordinatesForLocation.mockRejectedValue(originalError);

			await expect(sut.getCoordinates('TestCity', 'TestCountry', 'TestState')).rejects.toBe(
				originalError,
			);
		});

		test('should not getCoordinates given LocationDetailsAccess throws Error', async () => {
			const originalError = new Error('HTTP 500: Internal Server Error');
			const expectedMessage =
				'Failed to get coordinates for TestCity, TestCountry: HTTP 500: Internal Server Error';
			mockLocationDetailsAccess.getCoordinatesForLocation.mockRejectedValue(originalError);

			await expect(sut.getCoordinates('TestCity', 'TestCountry', 'TestState')).rejects.toThrow(
				GeocodingError,
			);
			await expect(sut.getCoordinates('TestCity', 'TestCountry', 'TestState')).rejects.toThrow(
				expectedMessage,
			);
		});

		test('should not getCoordinates given LocationDetailsAccess throws non-Error object', async () => {
			const originalError = 'String error message';
			const expectedMessage =
				'Failed to get coordinates for TestCity, TestCountry: String error message';
			mockLocationDetailsAccess.getCoordinatesForLocation.mockRejectedValue(originalError);

			await expect(sut.getCoordinates('TestCity', 'TestCountry', 'TestState')).rejects.toThrow(
				GeocodingError,
			);
			await expect(sut.getCoordinates('TestCity', 'TestCountry', 'TestState')).rejects.toThrow(
				expectedMessage,
			);
		});
	});
});
