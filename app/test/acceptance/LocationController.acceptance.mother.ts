import { LocationAccess } from '@app/access/LocationAccess';
import app from '@app/index';
import { Location } from '@app/models/Location';
import { Address, Coordinates } from '@app/models/valueObjects';
import { getDynamoDBConfig } from '@app/utils/config';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type { FastifyInstance } from 'fastify';

export interface TestLocationData {
	locationName: string;
	city: string;
	state: string;
	country: string;
}

export class LocationControllerAcceptanceMother {
	private locationsToDeleteAfterTest: Location[] = [];
	private sut: FastifyInstance;
	private dynamoClient: DynamoDBClient;
	private docClient: DynamoDBDocumentClient;
	private tableName: string;
	private locationAccess: LocationAccess;

	constructor() {
		const dbConfig = getDynamoDBConfig();

		this.tableName = dbConfig.tableName;
		this.dynamoClient = new DynamoDBClient(dbConfig.clientConfig);
		this.docClient = DynamoDBDocumentClient.from(this.dynamoClient);
		this.locationAccess = new LocationAccess(this.docClient);
		this.sut = app;
	}

	public createSut(): FastifyInstance {
		return this.sut;
	}

	public deleteLocationAfterTest(location: Location): void {
		this.locationsToDeleteAfterTest.push(location);
	}

	public async setupEnvironment(): Promise<void> {
		process.env.NODE_ENV = 'test';
		process.env.LOCATION_TABLE_NAME = this.tableName;

		await this.sut.ready();
	}

	public async teardownEnvironment(): Promise<void> {
		await this.deleteLocationsAfterTest();
		this.dynamoClient.destroy();
		await this.sut.close();
	}

	public async deleteLocationsAfterTest(): Promise<void> {
		try {
			const deletePromises = this.locationsToDeleteAfterTest.map((location) =>
				this.docClient.send(
					new DeleteCommand({
						TableName: this.tableName,
						Key: {
							PK: `LOCATION#${location.locationId}`,
							SK: 'METADATA',
						},
					}),
				),
			);

			await Promise.all(deletePromises);
			this.locationsToDeleteAfterTest = [];
		} catch (error) {
			console.log('Error clearing test data:', error);
		}
	}

	public createTestLocationData(overrides: Partial<TestLocationData> = {}): TestLocationData {
		return {
			locationName: 'Test Location',
			city: 'San Francisco',
			state: 'CA',
			country: 'USA',
			...overrides,
		};
	}

	public createTestLocation(overrides: Partial<TestLocationData> = {}): Location {
		const data = this.createTestLocationData(overrides);
		const address = new Address(data.city, data.state, data.country);
		const coordinates = new Coordinates(-122.4194, 37.7749);

		return Location.createNew({
			locationName: data.locationName,
			address,
			coordinates,
		});
	}

	public createInvalidLocationData(): Partial<TestLocationData> {
		return {
			locationName: 'Invalid Location',
			state: 'CA',
			country: 'USA',
		};
	}

	public createNonGeocodableLocationData(): TestLocationData {
		return {
			locationName: 'Invalid Location',
			city: 'NonExistentCity12345',
			state: 'NonExistentState12345',
			country: 'NonExistentCountry12345',
		};
	}

	public createInvalidUpdateData(): object {
		return {
			city: 'NonExistentCity12345',
		};
	}

	public createEmptyUpdateData(): object {
		return {};
	}

	public createUpdateDataWithAllFields(): Partial<TestLocationData> {
		return {
			locationName: 'Updated Location',
			city: 'Chicago',
			state: 'IL',
			country: 'USA',
		};
	}

	public createMultipleTestLocationsData(): TestLocationData[] {
		return [
			{
				locationName: 'Denver Location',
				city: 'Denver',
				state: 'CO',
				country: 'USA',
			},
			{
				locationName: 'Austin Location',
				city: 'Austin',
				state: 'TX',
				country: 'USA',
			},
			{
				locationName: 'Portland Location',
				city: 'Portland',
				state: 'OR',
				country: 'USA',
			},
		];
	}

	public createMultipleTestLocations(): Location[] {
		const locationsData = this.createMultipleTestLocationsData();
		return locationsData.map((data) => {
			const address = new Address(data.city, data.state, data.country);
			let coordinates: Coordinates;
			if (data.city === 'Denver') {
				coordinates = new Coordinates(-104.9903, 39.7392);
			} else if (data.city === 'Austin') {
				coordinates = new Coordinates(-97.7431, 30.2672);
			} else {
				coordinates = new Coordinates(-122.6784, 45.5152);
			}

			return Location.createNew({
				locationName: data.locationName,
				address,
				coordinates,
			});
		});
	}

	public async arrangeTestLocation(locationData?: Partial<TestLocationData>): Promise<Location> {
		const testLocation = this.createTestLocation(locationData);
		const createdLocation = await this.locationAccess.create(testLocation);

		return createdLocation;
	}

	public async arrangeMultipleTestLocations(count = 3): Promise<Location[]> {
		const testLocations = this.createMultipleTestLocations().slice(0, count);
		const createdLocations: Location[] = [];

		for (const testLocation of testLocations) {
			const createdLocation = await this.locationAccess.create(testLocation);
			createdLocations.push(createdLocation);
			await new Promise((resolve) => setTimeout(resolve, 100));
		}

		return createdLocations;
	}

	public async arrangeSequentialTestLocations(): Promise<Location[]> {
		const firstLocationData = {
			locationName: 'First Location',
			city: 'Miami',
			state: 'FL',
			country: 'USA',
		};
		const firstAddress = new Address(
			firstLocationData.city,
			firstLocationData.state,
			firstLocationData.country,
		);
		const firstCoordinates = new Coordinates(-80.1918, 25.7617);
		const firstLocation = Location.createNew({
			locationName: firstLocationData.locationName,
			address: firstAddress,
			coordinates: firstCoordinates,
		});
		const createdFirst = await this.locationAccess.create(firstLocation);

		await new Promise((resolve) => setTimeout(resolve, 100));

		const secondLocationData = {
			locationName: 'Second Location',
			city: 'Phoenix',
			state: 'AZ',
			country: 'USA',
		};
		const secondAddress = new Address(
			secondLocationData.city,
			secondLocationData.state,
			secondLocationData.country,
		);
		const secondCoordinates = new Coordinates(-112.074, 33.4484);
		const secondLocation = Location.createNew({
			locationName: secondLocationData.locationName,
			address: secondAddress,
			coordinates: secondCoordinates,
		});
		const createdSecond = await this.locationAccess.create(secondLocation);

		return [createdFirst, createdSecond];
	}
}
