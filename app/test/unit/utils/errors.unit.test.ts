import { DatabaseError, GeocodingError, NotFoundError, ValidationError } from '@app/utils/errors';

describe('Error Classes Unit Tests', () => {
	describe('ValidationError', () => {
		test('should create ValidationError given valid message', () => {
			const expected = 'Invalid input provided';

			const actual = new ValidationError(expected);

			expect(actual).toBeInstanceOf(Error);
			expect(actual).toBeInstanceOf(ValidationError);
			expect(actual.message).toBe(expected);
			expect(actual.name).toBe('ValidationError');
		});

		test('should maintain stack trace given error creation', () => {
			const actual = new ValidationError('Test error');

			expect(actual.stack).toBeDefined();
		});
	});

	describe('NotFoundError', () => {
		test('should create NotFoundError given valid message', () => {
			const expected = 'Resource not found';

			const actual = new NotFoundError(expected);

			expect(actual).toBeInstanceOf(Error);
			expect(actual).toBeInstanceOf(NotFoundError);
			expect(actual.message).toBe(expected);
			expect(actual.name).toBe('NotFoundError');
		});

		test('should maintain stack trace given error creation', () => {
			const actual = new NotFoundError('Test error');

			expect(actual.stack).toBeDefined();
		});
	});

	describe('GeocodingError', () => {
		test('should create GeocodingError given valid message', () => {
			const expected = 'Geocoding service unavailable';

			const actual = new GeocodingError(expected);

			expect(actual).toBeInstanceOf(Error);
			expect(actual).toBeInstanceOf(GeocodingError);
			expect(actual.message).toBe(expected);
			expect(actual.name).toBe('GeocodingError');
		});

		test('should maintain stack trace given error creation', () => {
			const actual = new GeocodingError('Test error');

			expect(actual.stack).toBeDefined();
		});
	});

	describe('DatabaseError', () => {
		test('should create DatabaseError given valid message', () => {
			const expected = 'Database connection failed';

			const actual = new DatabaseError(expected);

			expect(actual).toBeInstanceOf(Error);
			expect(actual).toBeInstanceOf(DatabaseError);
			expect(actual.message).toBe(expected);
			expect(actual.name).toBe('DatabaseError');
		});

		test('should maintain stack trace given error creation', () => {
			const actual = new DatabaseError('Test error');

			expect(actual.stack).toBeDefined();
		});
	});

	describe('Error inheritance and instanceof checks', () => {
		test('should handle instanceof checks given error hierarchy', () => {
			const validationError = new ValidationError('Validation failed');
			const notFoundError = new NotFoundError('Not found');
			const geocodingError = new GeocodingError('Geocoding failed');
			const databaseError = new DatabaseError('Database failed');

			expect(validationError instanceof Error).toBe(true);
			expect(notFoundError instanceof Error).toBe(true);
			expect(geocodingError instanceof Error).toBe(true);
			expect(databaseError instanceof Error).toBe(true);

			expect(validationError instanceof NotFoundError).toBe(false);
			expect(notFoundError instanceof ValidationError).toBe(false);
			expect(geocodingError instanceof DatabaseError).toBe(false);
			expect(databaseError instanceof GeocodingError).toBe(false);
		});

		test('should have unique constructor names given different error types', () => {
			const validationError = new ValidationError('Test');
			const notFoundError = new NotFoundError('Test');
			const geocodingError = new GeocodingError('Test');
			const databaseError = new DatabaseError('Test');

			expect(validationError.constructor.name).toBe('ValidationError');
			expect(notFoundError.constructor.name).toBe('NotFoundError');
			expect(geocodingError.constructor.name).toBe('GeocodingError');
			expect(databaseError.constructor.name).toBe('DatabaseError');
		});
	});
});
