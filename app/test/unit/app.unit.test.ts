import app from '@app/index';

describe('App Configuration Unit Tests', () => {
	test('should return 500 error given generic server error', async () => {
		app.get('/test-error', () => {
			throw new Error('Test error');
		});

		const actual = await app.inject({
			method: 'GET',
			url: '/test-error',
		});

		expect(actual.statusCode).toBe(500);
		const actualBody = JSON.parse(actual.body);
		expect(actualBody.error).toBe('Internal Server Error');
		expect(actualBody.message).toBe('An unexpected error occurred');
	});

	test('should return 400 error given malformed JSON in POST /locations', async () => {
		const actual = await app.inject({
			method: 'POST',
			url: '/locations',
			payload: 'invalid json',
			headers: {
				'content-type': 'application/json',
			},
		});

		expect(actual.statusCode).toBe(400);
		const actualBody = JSON.parse(actual.body);
		expect(actualBody.error).toBe('Validation Error');
		expect(actualBody.message).toBe('Invalid JSON in request body');
	});

	test('should return 415 error given unsupported media type in POST /locations', async () => {
		const actual = await app.inject({
			method: 'POST',
			url: '/locations',
			payload: JSON.stringify({ test: 'data' }),
			headers: {
				'content-type': 'application/xml',
			},
		});

		expect(actual.statusCode).toBe(415);
		const actualBody = JSON.parse(actual.body);
		expect(actualBody.error).toBe('Unsupported Media Type');
		expect(actualBody.message).toBe('Content-Type must be application/json');
	});
});
