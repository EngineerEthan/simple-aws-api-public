import type { CreateLocationRequest, UpdateLocationRequest } from '@app/controller/models';
import { ValidationError } from '@app/utils/errors';

export class Validator {
	public validateCreateLocationRequest(body: string | null): CreateLocationRequest {
		if (!body) {
			throw new ValidationError('Request body is required');
		}

		let parsedBody: unknown;
		try {
			parsedBody = JSON.parse(body);
		} catch (_error) {
			throw new ValidationError('Invalid JSON in request body');
		}

		if (typeof parsedBody !== 'object' || parsedBody === null) {
			throw new ValidationError('Request body must be an object');
		}

		const { locationName, city, state, country } = parsedBody as Record<string, unknown>;

		if (!locationName || typeof locationName !== 'string') {
			throw new ValidationError('locationName is required and must be a string');
		}

		if (!city || typeof city !== 'string') {
			throw new ValidationError('city is required and must be a string');
		}

		if (!state || typeof state !== 'string') {
			throw new ValidationError('state is required and must be a string');
		}

		if (!country || typeof country !== 'string') {
			throw new ValidationError('country is required and must be a string');
		}

		return { locationName, city, state, country };
	}

	public validateUpdateLocationRequest(body: string | null): UpdateLocationRequest {
		if (!body) {
			throw new ValidationError('Request body is required');
		}

		let parsedBody: unknown;
		try {
			parsedBody = JSON.parse(body);
		} catch (_error) {
			throw new ValidationError('Invalid JSON in request body');
		}

		if (typeof parsedBody !== 'object' || parsedBody === null) {
			throw new ValidationError('Request body must be an object');
		}

		const { locationName, city, state, country } = parsedBody as Record<string, unknown>;
		const request: UpdateLocationRequest = {};

		if (locationName !== undefined) {
			if (typeof locationName !== 'string') {
				throw new ValidationError('locationName must be a string if provided');
			}
			request.locationName = locationName;
		}

		if (city !== undefined) {
			if (typeof city !== 'string') {
				throw new ValidationError('city must be a string if provided');
			}
			request.city = city;
		}

		if (state !== undefined) {
			if (typeof state !== 'string') {
				throw new ValidationError('state must be a string if provided');
			}
			request.state = state;
		}

		if (country !== undefined) {
			if (typeof country !== 'string') {
				throw new ValidationError('country must be a string if provided');
			}
			request.country = country;
		}

		if (Object.keys(request).length === 0) {
			throw new ValidationError('At least one field must be provided for update');
		}

		return request;
	}
}
