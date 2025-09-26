import type { Validator } from '@app/controller/Validator';
import type { LocationManager } from '@app/manager';
import { ValidationError } from '@app/utils/errors';
import type { FastifyReply, FastifyRequest } from 'fastify';

export interface LocationParams {
	id: string;
}

export class LocationController {
	private locationManager: LocationManager;
	private validator: Validator;

	constructor(locationManager: LocationManager, validator: Validator) {
		this.locationManager = locationManager;
		this.validator = validator;
	}

	public async createLocation(request: FastifyRequest, reply: FastifyReply) {
		console.log('Creating location', { body: request.body });

		const locationRequest = this.validator.validateCreateLocationRequest(
			JSON.stringify(request.body),
		);
		const location = await this.locationManager.createLocation(locationRequest);

		return reply.code(201).send(location.toDTO());
	}

	public async getByLocationId(
		request: FastifyRequest<{ Params: LocationParams }>,
		reply: FastifyReply,
	) {
		const locationId = request.params.id;
		if (!locationId) {
			throw new ValidationError('Location ID is required');
		}

		const location = await this.locationManager.getByLocationId(locationId);
		return reply.send(location.toDTO());
	}

	public async updateLocation(
		request: FastifyRequest<{ Params: LocationParams }>,
		reply: FastifyReply,
	) {
		const locationId = request.params.id;
		if (!locationId) {
			throw new ValidationError('Location ID is required');
		}

		const locationRequest = this.validator.validateUpdateLocationRequest(
			JSON.stringify(request.body),
		);
		const location = await this.locationManager.updateLocation(locationId, locationRequest);

		return reply.send(location.toDTO());
	}

	public async listLocations(_request: FastifyRequest, reply: FastifyReply) {
		const locations = await this.locationManager.listLocations();
		return reply.send({ locations: locations.map((loc) => loc.toDTO()) });
	}
}
