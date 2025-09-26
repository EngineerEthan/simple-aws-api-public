import { Address } from '@app/models/valueObjects/Address';

describe('Address Value Object Unit Tests', () => {
	describe('constructor with falsy state values', () => {
		test('should handle undefined state', () => {
			expect(() => new Address('San Francisco', undefined as unknown as string, 'USA')).toThrow(
				'State is required',
			);
		});

		test('should handle null state', () => {
			expect(() => new Address('San Francisco', null as unknown as string, 'USA')).toThrow(
				'State is required',
			);
		});

		test('should handle empty string state', () => {
			expect(() => new Address('San Francisco', '', 'USA')).toThrow('State is required');
		});

		test('should handle whitespace-only state', () => {
			expect(() => new Address('San Francisco', '   ', 'USA')).toThrow('State is required');
		});
	});

	describe('equals method', () => {
		test('should equals given identical addresses', () => {
			const address1 = new Address('San Francisco', 'CA', 'USA');
			const address2 = new Address('San Francisco', 'CA', 'USA');

			const actual = address1.equals(address2);
			expect(actual).toBe(true);
		});

		test('should not equals given different city', () => {
			const address1 = new Address('San Francisco', 'CA', 'USA');
			const address2 = new Address('Los Angeles', 'CA', 'USA');

			const actual = address1.equals(address2);
			expect(actual).toBe(false);
		});

		test('should not equals given different state', () => {
			const address1 = new Address('San Francisco', 'CA', 'USA');
			const address2 = new Address('San Francisco', 'NY', 'USA');

			const actual = address1.equals(address2);
			expect(actual).toBe(false);
		});

		test('should not equals given different country', () => {
			const address1 = new Address('San Francisco', 'CA', 'USA');
			const address2 = new Address('San Francisco', 'CA', 'Canada');

			const actual = address1.equals(address2);
			expect(actual).toBe(false);
		});

		test('should not equals given all different fields', () => {
			const address1 = new Address('San Francisco', 'CA', 'USA');
			const address2 = new Address('Toronto', 'ON', 'Canada');

			const actual = address1.equals(address2);
			expect(actual).toBe(false);
		});
	});

	describe('trimming behavior', () => {
		test('should create Address given fields with whitespace', () => {
			const actual = new Address('  San Francisco  ', '  CA  ', '  USA  ');

			expect(actual.city).toBe('San Francisco');
			expect(actual.state).toBe('CA');
			expect(actual.country).toBe('USA');
		});
	});
});
