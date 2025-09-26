import { Coordinates } from '@app/models/valueObjects/Coordinates';

describe('Coordinates Value Object Unit Tests', () => {
	describe('equals method', () => {
		test('should equals given identical coordinates', () => {
			const coords1 = new Coordinates(-122.4194, 37.7749);
			const coords2 = new Coordinates(-122.4194, 37.7749);

			const actual = coords1.equals(coords2);
			expect(actual).toBe(true);
		});

		test('should not equals given different longitude', () => {
			const coords1 = new Coordinates(-122.4194, 37.7749);
			const coords2 = new Coordinates(-122.4195, 37.7749);

			const actual = coords1.equals(coords2);
			expect(actual).toBe(false);
		});

		test('should not equals given different latitude', () => {
			const coords1 = new Coordinates(-122.4194, 37.7749);
			const coords2 = new Coordinates(-122.4194, 37.775);

			const actual = coords1.equals(coords2);
			expect(actual).toBe(false);
		});

		test('should not equals given different coordinates', () => {
			const coords1 = new Coordinates(-122.4194, 37.7749);
			const coords2 = new Coordinates(-122.0, 38.0);

			const actual = coords1.equals(coords2);
			expect(actual).toBe(false);
		});
	});

	describe('validation edge cases', () => {
		test('should create Coordinates given exact boundary values', () => {
			expect(() => new Coordinates(180, 90)).not.toThrow();
			expect(() => new Coordinates(-180, -90)).not.toThrow();
		});
	});
});
