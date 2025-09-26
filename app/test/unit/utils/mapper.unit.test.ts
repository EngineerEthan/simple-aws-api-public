import { DatabaseError, GeocodingError, NotFoundError, ValidationError } from '@app/utils/errors';
import {
	type ApiResponse,
	type ErrorMessage,
	formatApiResponse,
	formatErrorResponse,
} from '@app/utils/mapper';

describe('Mapper Unit Tests', () => {
	describe('formatApiResponse', () => {
		test('should formatApiResponse given successful response data', () => {
			const expectedStatusCode = 200;
			const expectedData: ErrorMessage = {
				error: '',
				message: 'Success',
			};

			const actual = formatApiResponse(expectedStatusCode, expectedData);

			expect(actual).toEqual({
				statusCode: 200,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
					'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
					'Access-Control-Allow-Headers': 'Content-Type, Authorization',
				},
				body: JSON.stringify(expectedData),
			});
		});

		test('should formatApiResponse given error response data', () => {
			const expectedStatusCode = 400;
			const expectedData: ErrorMessage = {
				error: 'Validation Error',
				message: 'Invalid input provided',
			};

			const actual = formatApiResponse(expectedStatusCode, expectedData);

			expect(actual.statusCode).toBe(400);
			expect(actual.headers['Content-Type']).toBe('application/json');
			expect(actual.headers['Access-Control-Allow-Origin']).toBe('*');
			expect(JSON.parse(actual.body)).toEqual(expectedData);
		});

		test('should include CORS headers given any response', () => {
			const actual = formatApiResponse(201, { error: '', message: 'Created' });

			expect(actual.headers).toHaveProperty('Access-Control-Allow-Origin', '*');
			expect(actual.headers).toHaveProperty(
				'Access-Control-Allow-Methods',
				'GET, POST, PUT, DELETE, OPTIONS',
			);
			expect(actual.headers).toHaveProperty(
				'Access-Control-Allow-Headers',
				'Content-Type, Authorization',
			);
		});

		test('should serialize body as JSON string given response data', () => {
			const expectedData = { error: 'Test Error', message: 'Test message' };

			const actual = formatApiResponse(500, expectedData);

			expect(typeof actual.body).toBe('string');
			expect(JSON.parse(actual.body)).toEqual(expectedData);
		});
	});

	describe('formatErrorResponse', () => {
		beforeEach(() => {
			jest.spyOn(console, 'error').mockImplementation(() => {});
		});

		afterEach(() => {
			jest.restoreAllMocks();
		});

		test('should formatErrorResponse given ValidationError', () => {
			const expectedError = new ValidationError('Invalid request data');

			const actual = formatErrorResponse(expectedError);

			expect(actual.statusCode).toBe(400);
			const actualBody = JSON.parse(actual.body);
			expect(actualBody.error).toBe('Validation Error');
			expect(actualBody.message).toBe('Invalid request data');
		});

		test('should formatErrorResponse given NotFoundError', () => {
			const expectedError = new NotFoundError('Location not found');

			const actual = formatErrorResponse(expectedError);

			expect(actual.statusCode).toBe(404);
			const actualBody = JSON.parse(actual.body);
			expect(actualBody.error).toBe('Not Found');
			expect(actualBody.message).toBe('Location not found');
		});

		test('should formatErrorResponse given GeocodingError', () => {
			const expectedError = new GeocodingError('Unable to geocode address');

			const actual = formatErrorResponse(expectedError);

			expect(actual.statusCode).toBe(422);
			const actualBody = JSON.parse(actual.body);
			expect(actualBody.error).toBe('Geocoding Error');
			expect(actualBody.message).toBe('Unable to geocode address');
		});

		test('should formatErrorResponse given DatabaseError', () => {
			const expectedError = new DatabaseError('Connection timeout');

			const actual = formatErrorResponse(expectedError);

			expect(actual.statusCode).toBe(500);
			const actualBody = JSON.parse(actual.body);
			expect(actualBody.error).toBe('Database Error');
			expect(actualBody.message).toBe('An internal error occurred');
		});

		test('should formatErrorResponse given unknown error', () => {
			const expectedError = new Error('Unknown error') as
				| ValidationError
				| NotFoundError
				| GeocodingError
				| DatabaseError;

			const actual = formatErrorResponse(expectedError);

			expect(actual.statusCode).toBe(500);
			const actualBody = JSON.parse(actual.body);
			expect(actualBody.error).toBe('Internal Server Error');
			expect(actualBody.message).toBe('An unexpected error occurred');
		});

		test('should log error to console given any error', () => {
			const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
			const expectedError = new ValidationError('Test error');

			formatErrorResponse(expectedError);

			expect(consoleSpy).toHaveBeenCalledWith('Error occurred:', expectedError);
		});

		test('should include CORS headers given error response', () => {
			const expectedError = new ValidationError('Test error');

			const actual = formatErrorResponse(expectedError);

			expect(actual.headers).toHaveProperty('Access-Control-Allow-Origin', '*');
			expect(actual.headers).toHaveProperty(
				'Access-Control-Allow-Methods',
				'GET, POST, PUT, DELETE, OPTIONS',
			);
			expect(actual.headers).toHaveProperty(
				'Access-Control-Allow-Headers',
				'Content-Type, Authorization',
			);
		});

		test('should formatErrorResponse given empty error message', () => {
			const expectedError = new ValidationError('');

			const actual = formatErrorResponse(expectedError);

			expect(actual.statusCode).toBe(400);
			const actualBody = JSON.parse(actual.body);
			expect(actualBody.message).toBe('');
		});

		test('should formatErrorResponse given special characters in message', () => {
			const expectedMessage = 'Error with "quotes" and \\backslashes\\ and \nnewlines';
			const expectedError = new NotFoundError(expectedMessage);

			const actual = formatErrorResponse(expectedError);

			const actualBody = JSON.parse(actual.body);
			expect(actualBody.message).toBe(expectedMessage);
		});

		test('should return proper ApiResponse structure given all error types', () => {
			const expectedErrors = [
				new ValidationError('Validation failed'),
				new NotFoundError('Not found'),
				new GeocodingError('Geocoding failed'),
				new DatabaseError('Database failed'),
			];

			expectedErrors.forEach((expectedError) => {
				const actual = formatErrorResponse(expectedError);

				expect(actual).toHaveProperty('statusCode');
				expect(actual).toHaveProperty('headers');
				expect(actual).toHaveProperty('body');
				expect(typeof actual.statusCode).toBe('number');
				expect(typeof actual.headers).toBe('object');
				expect(typeof actual.body).toBe('string');

				expect(() => JSON.parse(actual.body)).not.toThrow();
			});
		});
	});

	describe('Type Definitions', () => {
		test('should have correct ApiResponse structure given type definition', () => {
			const expected: ApiResponse = {
				statusCode: 200,
				headers: { 'Content-Type': 'application/json' },
				body: '{"test": true}',
			};

			expect(expected.statusCode).toBe(200);
			expect(expected.headers).toEqual({ 'Content-Type': 'application/json' });
			expect(expected.body).toBe('{"test": true}');
		});

		test('should have correct ErrorMessage structure given type definition', () => {
			const expected: ErrorMessage = {
				error: 'Test Error',
				message: 'This is a test error message',
			};

			expect(expected.error).toBe('Test Error');
			expect(expected.message).toBe('This is a test error message');
		});
	});
});
