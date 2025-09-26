import type { CreateLocationRequest, UpdateLocationRequest } from '@app/controller/models';
import { Validator } from '@app/controller/Validator';
import { ValidationError } from '@app/utils/errors';

describe('Validator Unit Tests', () => {
	let validator: Validator;

	beforeEach(() => {
		validator = new Validator();
	});

	describe('validateCreateLocationRequest', () => {
		test('should validateCreateLocationRequest', () => {
			const expected: CreateLocationRequest = {
				locationName: 'Golden Gate Bridge',
				city: 'San Francisco',
				state: 'CA',
				country: 'USA',
			};
			const body = JSON.stringify(expected);

			const actual = validator.validateCreateLocationRequest(body);

			expect(actual).toEqual(expected);
		});

		describe('Error Cases', () => {
			test('should not validateCreateLocationRequest given null body', () => {
				const expected = new ValidationError('Request body is required');

				expect(() => validator.validateCreateLocationRequest(null)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given undefined body', () => {
				const expected = new ValidationError('Request body is required');

				expect(() =>
					validator.validateCreateLocationRequest(undefined as unknown as string),
				).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given empty string body', () => {
				const expected = new ValidationError('Request body is required');

				expect(() => validator.validateCreateLocationRequest('')).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given invalid JSON', () => {
				const invalidJson = '{ "locationName": "Test", invalid }';
				const expected = new ValidationError('Invalid JSON in request body');

				expect(() => validator.validateCreateLocationRequest(invalidJson)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given non-object body', () => {
				const expected = new ValidationError('Request body must be an object');

				expect(() => validator.validateCreateLocationRequest('"string"')).toThrow(expected);
				expect(() => validator.validateCreateLocationRequest('123')).toThrow(expected);
				expect(() => validator.validateCreateLocationRequest('true')).toThrow(expected);
				expect(() => validator.validateCreateLocationRequest('null')).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given missing locationName', () => {
				const body = JSON.stringify({
					city: 'San Francisco',
					country: 'USA',
				});
				const expected = new ValidationError('locationName is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given empty locationName', () => {
				const body = JSON.stringify({
					locationName: '',
					city: 'San Francisco',
					country: 'USA',
				});
				const expected = new ValidationError('locationName is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given non-string locationName', () => {
				const body = JSON.stringify({
					locationName: 123,
					city: 'San Francisco',
					country: 'USA',
				});
				const expected = new ValidationError('locationName is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given missing city', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					country: 'USA',
				});
				const expected = new ValidationError('city is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given empty city', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: '',
					country: 'USA',
				});
				const expected = new ValidationError('city is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given non-string city', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: 123,
					country: 'USA',
				});
				const expected = new ValidationError('city is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given missing country', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					state: 'CA',
					city: 'San Francisco',
				});
				const expected = new ValidationError('country is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given empty country', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: 'San Francisco',
					state: 'CA',
					country: '',
				});
				const expected = new ValidationError('country is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given non-string country', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: 'San Francisco',
					state: 'CA',
					country: 123,
				});
				const expected = new ValidationError('country is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given missing state', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: 'San Francisco',
					country: 'USA',
				});
				const expected = new ValidationError('state is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given empty state', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: 'San Francisco',
					state: '',
					country: 'USA',
				});
				const expected = new ValidationError('state is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateCreateLocationRequest given non-string state', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: 'San Francisco',
					state: 123,
					country: 'USA',
				});
				const expected = new ValidationError('state is required and must be a string');

				expect(() => validator.validateCreateLocationRequest(body)).toThrow(expected);
			});
		});

		describe('Edge Cases', () => {
			test('should validateCreateLocationRequest given extra properties in body', () => {
				const body = JSON.stringify({
					locationName: 'Test Location',
					city: 'San Francisco',
					state: 'CA',
					country: 'USA',
					extraProperty: 'should be ignored',
					anotherExtra: 123,
				});
				const expected: CreateLocationRequest = {
					locationName: 'Test Location',
					city: 'San Francisco',
					state: 'CA',
					country: 'USA',
				};

				const actual = validator.validateCreateLocationRequest(body);

				expect(actual).toEqual(expected);
			});

			test('should validateCreateLocationRequest given special characters in string fields', () => {
				const body = JSON.stringify({
					locationName: 'Location "Special" & <chars>',
					city: 'São Paulo',
					state: 'São Paulo',
					country: 'Brasil',
				});

				const actual = validator.validateCreateLocationRequest(body);

				expect(actual.locationName).toBe('Location "Special" & <chars>');
				expect(actual.city).toBe('São Paulo');
				expect(actual.state).toBe('São Paulo');
				expect(actual.country).toBe('Brasil');
			});

			test('should validateCreateLocationRequest given very long strings', () => {
				const longString = 'A'.repeat(1000);
				const body = JSON.stringify({
					locationName: longString,
					city: 'Test City',
					state: 'Test State',
					country: 'Test Country',
				});

				const actual = validator.validateCreateLocationRequest(body);

				expect(actual.locationName).toBe(longString);
			});
		});
	});

	describe('validateUpdateLocationRequest', () => {
		test('should validateUpdateLocationRequest', () => {
			const expected: UpdateLocationRequest = {
				locationName: 'Updated Name',
				city: 'Updated City',
				state: 'Updated State',
				country: 'Updated Country',
			};
			const body = JSON.stringify(expected);

			const actual = validator.validateUpdateLocationRequest(body);

			expect(actual).toEqual(expected);
		});

		test('should validateUpdateLocationRequest given partial update with only locationName', () => {
			const expected: UpdateLocationRequest = {
				locationName: 'New Name Only',
			};
			const body = JSON.stringify(expected);

			const actual = validator.validateUpdateLocationRequest(body);

			expect(actual).toEqual(expected);
		});

		test('should validateUpdateLocationRequest given partial update with only city', () => {
			const expected: UpdateLocationRequest = {
				city: 'New City Only',
			};
			const body = JSON.stringify(expected);

			const actual = validator.validateUpdateLocationRequest(body);

			expect(actual).toEqual(expected);
		});

		test('should validateUpdateLocationRequest given partial update with only state', () => {
			const expected: UpdateLocationRequest = {
				state: 'New State Only',
			};
			const body = JSON.stringify(expected);

			const actual = validator.validateUpdateLocationRequest(body);

			expect(actual).toEqual(expected);
		});

		test('should validateUpdateLocationRequest given partial update with only country', () => {
			const expected: UpdateLocationRequest = {
				country: 'New Country Only',
			};
			const body = JSON.stringify(expected);

			const actual = validator.validateUpdateLocationRequest(body);

			expect(actual).toEqual(expected);
		});

		test('should not validateUpdateLocationRequest given empty update object', () => {
			const body = JSON.stringify({});
			const expected = new ValidationError('At least one field must be provided for update');

			expect(() => validator.validateUpdateLocationRequest(body)).toThrow(expected);
		});

		test('should validateUpdateLocationRequest given combination of updates', () => {
			const expected: UpdateLocationRequest = {
				locationName: 'New Name',
				country: 'New Country',
			};
			const body = JSON.stringify(expected);

			const actual = validator.validateUpdateLocationRequest(body);

			expect(actual).toEqual(expected);
		});

		describe('Error Cases', () => {
			test('should not validateUpdateLocationRequest given null body', () => {
				const expected = new ValidationError('Request body is required');

				expect(() => validator.validateUpdateLocationRequest(null)).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given undefined body', () => {
				const expected = new ValidationError('Request body is required');

				expect(() =>
					validator.validateUpdateLocationRequest(undefined as unknown as string),
				).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given empty string body', () => {
				const expected = new ValidationError('Request body is required');

				expect(() => validator.validateUpdateLocationRequest('')).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given invalid JSON', () => {
				const invalidJson = '{ "locationName": "Test", invalid }';
				const expected = new ValidationError('Invalid JSON in request body');

				expect(() => validator.validateUpdateLocationRequest(invalidJson)).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given non-object body', () => {
				const expected = new ValidationError('Request body must be an object');

				expect(() => validator.validateUpdateLocationRequest('"string"')).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given non-string locationName', () => {
				const body = JSON.stringify({
					locationName: 123,
				});
				const expected = new ValidationError('locationName must be a string if provided');

				expect(() => validator.validateUpdateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given non-string city', () => {
				const body = JSON.stringify({
					city: 123,
				});
				const expected = new ValidationError('city must be a string if provided');

				expect(() => validator.validateUpdateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given non-string state', () => {
				const body = JSON.stringify({
					state: 123,
				});
				const expected = new ValidationError('state must be a string if provided');

				expect(() => validator.validateUpdateLocationRequest(body)).toThrow(expected);
			});

			test('should not validateUpdateLocationRequest given non-string country', () => {
				const body = JSON.stringify({
					country: 123,
				});
				const expected = new ValidationError('country must be a string if provided');

				expect(() => validator.validateUpdateLocationRequest(body)).toThrow(expected);
			});
		});

		describe('Edge Cases', () => {
			test('should validateUpdateLocationRequest given extra properties in update body', () => {
				const body = JSON.stringify({
					locationName: 'Updated Name',
					extraProperty: 'should be ignored',
					anotherExtra: 123,
				});
				const expected: UpdateLocationRequest = {
					locationName: 'Updated Name',
				};

				const actual = validator.validateUpdateLocationRequest(body);

				expect(actual).toEqual(expected);
			});

			test('should validateUpdateLocationRequest given special characters in update fields', () => {
				const body = JSON.stringify({
					locationName: 'Updated "Special" & <chars>',
					city: 'São Paulo',
				});

				const actual = validator.validateUpdateLocationRequest(body);

				expect(actual.locationName).toBe('Updated "Special" & <chars>');
				expect(actual.city).toBe('São Paulo');
			});

			test('should validateUpdateLocationRequest given empty strings in update', () => {
				const body = JSON.stringify({
					locationName: '',
					city: '',
				});
				const expected: UpdateLocationRequest = {
					locationName: '',
					city: '',
				};

				const actual = validator.validateUpdateLocationRequest(body);

				expect(actual).toEqual(expected);
			});

			test('should validateUpdateLocationRequest given undefined values in update body', () => {
				const body = JSON.stringify({
					locationName: 'Valid Name',
					city: undefined,
					state: undefined,
				});
				const expected: UpdateLocationRequest = {
					locationName: 'Valid Name',
				};

				const actual = validator.validateUpdateLocationRequest(body);

				expect(actual).toEqual(expected);
			});
		});
	});
});
