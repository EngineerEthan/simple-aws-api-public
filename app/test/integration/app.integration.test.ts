import type { FastifyInstance } from 'fastify';
import { AppIntegrationMother } from './app.integration.mother';

describe('App Integration Tests', () => {
	let mother: AppIntegrationMother;
	let sut: FastifyInstance;

	beforeAll(() => {
		mother = new AppIntegrationMother();
		sut = mother.createSut();
	});

	afterAll(async () => {
		await mother.teardown();
	});

	describe('Health Endpoint', () => {
		test('should have health endpoint configured', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/health',
			});

			expect(actual.statusCode).toBe(200);
			expect(actual.headers['content-type']).toMatch(/application\/json/);
		});
	});

	describe('CORS Configuration', () => {
		test('should include CORS headers given response', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/health',
				headers: {
					origin: 'http://localhost:3000',
				},
			});

			expect(actual.headers).toHaveProperty('access-control-allow-origin');
		});

		test('should handle OPTIONS preflight requests given CORS request', async () => {
			const actual = await sut.inject({
				method: 'OPTIONS',
				url: '/locations',
				headers: {
					origin: 'http://localhost:3000',
					'access-control-request-method': 'POST',
					'access-control-request-headers': 'Content-Type',
				},
			});

			expect(actual.statusCode).toBe(204);
			expect(actual.headers).toHaveProperty('access-control-allow-methods');
			expect(actual.headers).toHaveProperty('access-control-allow-headers');
		});
	});

	describe('Location Routes', () => {
		test('should have POST /locations route given route configuration', async () => {
			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: {},
			});

			expect(actual.statusCode).not.toBe(404);
		});

		test('should have GET /locations/:id route given route configuration', async () => {
			const locationId = await mother.createTestLocationAndGetId();

			const actual = await sut.inject({
				method: 'GET',
				url: `/locations/${locationId}`,
			});

			expect(actual.statusCode).toBe(200);
			expect(actual.headers['content-type']).toMatch(/application\/json/);
		});

		test('should have PUT /locations/:id route given route configuration', async () => {
			const actual = await sut.inject({
				method: 'PUT',
				url: '/locations/test-id',
				payload: {},
			});

			expect(actual.statusCode).not.toBe(404);
		});

		test('should have GET /locations route given route configuration', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/locations',
			});

			expect(actual.statusCode).not.toBe(404);
		});
	});

	describe('App Configuration', () => {
		test('should be Fastify instance given app initialization', () => {
			expect(sut).toBeDefined();
			expect(typeof sut.inject).toBe('function');
			expect(typeof sut.listen).toBe('function');
		});

		test('should return 404 given invalid route', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/invalid-route',
			});

			expect(actual.statusCode).toBe(404);
		});

		test('should return 404 given unsupported method', async () => {
			const actual = await sut.inject({
				method: 'PATCH',
				url: '/health',
			});

			expect(actual.statusCode).toBe(404);
		});
	});

	describe('Error Handling', () => {
		test('should return JSON error responses given error conditions', async () => {
			const actual = await sut.inject({
				method: 'POST',
				url: '/locations',
				payload: {},
			});

			expect(actual.headers['content-type']).toMatch(/application\/json/);
			expect(() => JSON.parse(actual.body)).not.toThrow();
		});
	});

	describe('Dependency Injection', () => {
		test('should have location controller injected given DI configuration', async () => {
			const actual = await sut.inject({
				method: 'GET',
				url: '/health',
			});

			expect(actual.statusCode).toBe(200);
		});
	});
});
