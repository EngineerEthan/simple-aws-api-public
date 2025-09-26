import app from '@app/index';
import type { FastifyInstance } from 'fastify';

export interface TestLocationPayload {
	locationName: string;
	city: string;
	state?: string;
	country: string;
}

export class AppIntegrationMother {
	private sut: FastifyInstance;

	constructor() {
		this.sut = app;
	}

	public createSut(): FastifyInstance {
		return this.sut;
	}

	public createTestLocationPayload(
		overrides: Partial<TestLocationPayload> = {},
	): TestLocationPayload {
		return {
			locationName: 'New York Test Location',
			city: 'New York',
			state: 'NY',
			country: 'USA',
			...overrides,
		};
	}

	public async createTestLocationAndGetId(
		locationData?: Partial<TestLocationPayload>,
	): Promise<string> {
		const payload = this.createTestLocationPayload(locationData);

		const createResponse = await this.sut.inject({
			method: 'POST',
			url: '/locations',
			payload,
		});

		if (createResponse.statusCode !== 201) {
			throw new Error(
				`Failed to create test location: ${createResponse.statusCode} - ${createResponse.body}`,
			);
		}

		const createdLocation = JSON.parse(createResponse.body);

		if (!createdLocation.locationId) {
			throw new Error('Created location does not have locationId');
		}

		return createdLocation.locationId;
	}

	public async teardown(): Promise<void> {
		await this.sut.close();
	}
}
