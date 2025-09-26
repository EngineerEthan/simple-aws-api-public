import { Container } from '@app/di/container';

describe('Container Error Handling Unit Tests', () => {
	let sut: Container;

	beforeEach(() => {
		sut = new Container();
	});

	describe('Error conditions', () => {
		test('should not getSingleton given non-existent service', () => {
			expect(() => sut.getSingleton('non-existent-service')).toThrow(
				"Service 'non-existent-service' not found in container",
			);
		});

		test('should not createTransient given non-existent factory', () => {
			expect(() => sut.createTransient('non-existent-factory')).toThrow(
				"Factory for 'non-existent-factory' not found in container",
			);
		});

		test('should createTransient given factory returning undefined', () => {
			sut.registerTransientFactory('undefined-factory', () => undefined);

			const actual = sut.createTransient('undefined-factory');
			expect(actual).toBeUndefined();
		});

		test('should getSingleton given factory returning undefined', () => {
			sut.registerTransientFactory('undefined-singleton-factory', () => undefined);

			const actual = sut.getSingleton('undefined-singleton-factory');
			expect(actual).toBeUndefined();
		});

		test('should getSingleton given registered singleton service', () => {
			const expected = { name: 'test' };
			sut.registerSingleton('test-service', expected);

			const actual = sut.getSingleton('test-service');
			expect(actual).toBe(expected);
		});

		test('should createTransient given registered transient class', () => {
			class TestClass {
				constructor(public value: string) {}
			}

			sut.registerTransientClass('test-class', TestClass, 'test-value');

			const actual = sut.createTransient<TestClass>('test-class');
			expect(actual).toBeInstanceOf(TestClass);
			expect(actual.value).toBe('test-value');
		});
	});
});
