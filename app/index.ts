import type { LocationController } from '@app/controller';
import { container, SERVICE_KEYS, setupContainer } from '@app/di';
import { mapErrorToInfo } from '@app/utils/mapper';
import cors from '@fastify/cors';
import { isLocalEnvironment, isTestEnvironment } from '@shared/config/environment';
import fastify, { type FastifyInstance } from 'fastify';

setupContainer();

const app: FastifyInstance = fastify();
const PORT = 3000;

app.register(cors, {
	origin: true,
	credentials: true,
	methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
	allowedHeaders: ['Content-Type', 'Authorization'],
});

app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
	try {
		const json = JSON.parse(body as string);
		done(null, json);
	} catch {
		const malformedError = new Error('Invalid JSON in request body') as Error & { code: string };
		malformedError.code = 'FST_ERR_CTP_MALFORMED_JSON';
		done(malformedError);
	}
});

app.setErrorHandler((error, _request, reply) => {
	console.error('Request error:', error);
	if (error.code === 'FST_ERR_CTP_INVALID_MEDIA_TYPE') {
		return reply.code(415).send({
			error: 'Unsupported Media Type',
			message: 'Content-Type must be application/json',
		});
	}

	if (error.code === 'FST_ERR_CTP_MALFORMED_JSON') {
		return reply.code(400).send({
			error: 'Validation Error',
			message: 'Invalid JSON in request body',
		});
	}
	const errorInfo = mapErrorToInfo(error);
	return reply.code(errorInfo.statusCode).send({
		error: errorInfo.error,
		message: errorInfo.message,
	});
});

app.get('/health', async () => {
	return { status: 'ok', timestamp: new Date().toISOString() };
});

const locationController = container.getSingleton<LocationController>(
	SERVICE_KEYS.LOCATION_CONTROLLER,
);

app.post('/locations', locationController.createLocation.bind(locationController));
app.get('/locations/:id', locationController.getByLocationId.bind(locationController));
app.put('/locations/:id', locationController.updateLocation.bind(locationController));
app.get('/locations', locationController.listLocations.bind(locationController));

const isLocal = isLocalEnvironment();
const isTest = isTestEnvironment();

if (isLocal && !isTest) {
	app.listen({ host: '0.0.0.0', port: PORT }, (err, address) => {
		if (err) {
			console.error(err);
			process.exit(1);
		}
		console.log(`Server listening on ${address}`);
	});
}

export default app;
