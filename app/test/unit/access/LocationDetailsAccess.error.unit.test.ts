import { LocationDetailsAccess } from '@app/access/LocationDetailsAccess';

const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('LocationDetailsAccess Error Handling Unit Tests', () => {
	let sut: LocationDetailsAccess;

	beforeEach(() => {
		sut = new LocationDetailsAccess();
		jest.clearAllMocks();
	});

	describe('Error handling', () => {
		test('should not getCoordinatesForLocation given HTTP 404 response', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 404,
				statusText: 'Not Found',
			});

			await expect(
				sut.getCoordinatesForLocation('InvalidCity', 'InvalidCountry', 'InvalidState'),
			).rejects.toThrow('HTTP 404: Not Found');
		});

		test('should not getCoordinatesForLocation given HTTP 500 response', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: false,
				status: 500,
				statusText: 'Internal Server Error',
			});

			await expect(
				sut.getCoordinatesForLocation('TestCity', 'TestCountry', 'TestState'),
			).rejects.toThrow('HTTP 500: Internal Server Error');
		});

		test('should getCoordinatesForLocation given null response data', async () => {
			mockFetch.mockResolvedValueOnce({
				ok: true,
				json: jest.fn().mockResolvedValue(null),
			});

			const actual = await sut.getCoordinatesForLocation('TestCity', 'TestCountry', 'TestState');
			expect(actual).toEqual([]);
		});
	});
});
