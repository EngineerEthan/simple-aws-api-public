import { LocationAccess } from '@app/access/LocationAccess';
import { Location } from '@app/models/Location';
import { Address, Coordinates } from '@app/models/valueObjects';
import { getDynamoDBConfig } from '@app/utils/config';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

export class LocationAccessMother {
	private locationsToDeleteAfterTest: Location[] = [];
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
	}

	public deleteLocationAfterTest(location: Location): void {
		this.locationsToDeleteAfterTest.push(location);
	}

	public createLocationAccess(): LocationAccess {
		process.env.LOCATION_TABLE_NAME = this.tableName;
		return this.locationAccess;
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
			console.log('Error clearing table data:', error);
		}
	}

	public async arrangeTestLocation(
		overrides: Partial<{
			locationName: string;
			city: string;
			state: string;
			country: string;
			longitude: number;
			latitude: number;
		}> = {},
	): Promise<Location> {
		const defaults = {
			locationName: 'Test Location',
			city: 'Test City',
			state: 'Test State',
			country: 'Test Country',
			longitude: -122.4194,
			latitude: 37.7749,
		};

		const mergedData = { ...defaults, ...overrides };

		const address = new Address(mergedData.city, mergedData.state, mergedData.country);
		const coordinates = new Coordinates(mergedData.longitude, mergedData.latitude);

		const location = Location.createNew({
			locationName: mergedData.locationName,
			address,
			coordinates,
		});

		return await this.locationAccess.create(location);
	}

	public createTestLocationData(
		overrides: Partial<{
			locationId: string;
			locationName: string;
			city: string;
			state: string;
			country: string;
			longitude: number;
			latitude: number;
			createdAt: string;
			updatedAt: string;
			version: number;
		}> = {},
	): Location {
		const defaults = {
			locationId: ``,
			locationName: 'Test Location',
			city: 'Test City',
			state: 'Test State',
			country: 'Test Country',
			longitude: -122.4194,
			latitude: 37.7749,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
			version: 1,
		};

		return Location.fromAccess({ ...defaults, ...overrides });
	}

	public async getByLocationId(locationId: string): Promise<Location | null> {
		return await this.locationAccess.getByLocationId(locationId);
	}

	public async get(): Promise<Location[]> {
		return await this.locationAccess.get();
	}
}
