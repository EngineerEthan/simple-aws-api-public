import { Location } from '@app/models/Location';
import { getConfig } from '@app/utils/config';
import { DatabaseError } from '@app/utils/errors';
import type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

export class LocationAccess {
	private readonly TABLE_NAME: string;

	constructor(private readonly docClient: DynamoDBDocumentClient) {
		const { tableName } = getConfig();
		this.TABLE_NAME = tableName;
	}

	public async create(location: Location): Promise<Location> {
		if (location.locationId && location.locationId.trim() !== '') {
			throw new DatabaseError('Location ID cannot be specified - it will be auto-generated');
		}

		const locationId = await this.generateNextLocationId();

		console.log('LocationAccess: Creating location', {
			locationId,
		});

		const now = new Date().toISOString();
		const locationToCreate = location.withLocationId(locationId).withTimestamps(now, now);
		const item = {
			PK: `LOCATION#${locationToCreate.locationId}`,
			SK: `METADATA#CREATED#${locationToCreate.createdAt}`,
			GSI1PK: 'LOCATION',
			GSI1SK: `CREATED#${locationToCreate.createdAt}#${locationToCreate.locationId}`,

			locationId: locationToCreate.locationId,
			locationName: locationToCreate.locationName,
			city: locationToCreate.address.city,
			state: locationToCreate.address.state,
			country: locationToCreate.address.country,
			longitude: locationToCreate.coordinates.longitude,
			latitude: locationToCreate.coordinates.latitude,
			createdAt: locationToCreate.createdAt,
			updatedAt: locationToCreate.updatedAt,
			version: locationToCreate.version,
		};

		try {
			await this.docClient.send(
				new PutCommand({
					TableName: this.TABLE_NAME,
					Item: item,
				}),
			);

			console.log('LocationAccess: Location created successfully', {
				locationId: locationToCreate.locationId,
			});

			return locationToCreate;
		} catch (error) {
			console.error('LocationAccess: Error creating location', error);
			const errorMessage = error instanceof Error ? error.message : String(error);
			throw new DatabaseError(`Failed to create location: ${errorMessage}`);
		}
	}

	public async getByLocationId(locationId: string): Promise<Location | null> {
		console.log('LocationAccess: Getting location by ID', { locationId });

		try {
			const result = await this.docClient.send(
				new QueryCommand({
					TableName: this.TABLE_NAME,
					KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
					ExpressionAttributeValues: {
						':pk': `LOCATION#${locationId}`,
						':sk': 'METADATA#CREATED',
					},
					Limit: 1,
				}),
			);

			if (!result.Items || result.Items.length === 0) {
				return null;
			}

			return LocationAccess.mapItemToLocation(result.Items[0]);
		} catch (error) {
			console.error('LocationAccess: Error getting location by ID', error);
			const errorMessage = error instanceof Error ? error.message : String(error);
			throw new DatabaseError(`Failed to get location by ID: ${errorMessage}`);
		}
	}

	public async get(): Promise<Location[]> {
		console.log('LocationAccess: Getting all locations');

		try {
			const result = await this.docClient.send(
				new QueryCommand({
					TableName: this.TABLE_NAME,
					IndexName: 'GSI1',
					KeyConditionExpression: 'GSI1PK = :pk',
					ExpressionAttributeValues: {
						':pk': 'LOCATION',
					},
				}),
			);

			const locations = result.Items?.map((item) => LocationAccess.mapItemToLocation(item)) || [];

			console.log('LocationAccess: Retrieved locations', {
				count: locations.length,
			});
			return locations;
		} catch (error) {
			console.error('LocationAccess: Error getting locations', error);
			const errorMessage = error instanceof Error ? error.message : String(error);
			throw new DatabaseError(`Failed to get locations: ${errorMessage}`);
		}
	}

	public async update(location: Location): Promise<Location> {
		if (!location.locationId || location.locationId.trim() === '') {
			throw new DatabaseError('Location ID is required for update');
		}

		console.log('LocationAccess: Updating location', {
			locationId: location.locationId,
		});

		try {
			const existingResult = await this.docClient.send(
				new QueryCommand({
					TableName: this.TABLE_NAME,
					KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
					ExpressionAttributeValues: {
						':pk': `LOCATION#${location.locationId}`,
						':sk': 'METADATA#CREATED',
					},
					Limit: 1,
				}),
			);

			if (!existingResult.Items || existingResult.Items.length === 0) {
				throw new DatabaseError(`Location with ID ${location.locationId} does not exist`);
			}

			const originalSK = existingResult.Items[0].SK as string;

			const locationToUpdate = location.withRefreshedUpdatedAtTimestamp().withVersionIncremented();

			const item = {
				PK: `LOCATION#${locationToUpdate.locationId}`,
				SK: originalSK,
				GSI1PK: 'LOCATION',
				GSI1SK: `CREATED#${locationToUpdate.createdAt}#${locationToUpdate.locationId}`,

				locationId: locationToUpdate.locationId,
				locationName: locationToUpdate.locationName,
				city: locationToUpdate.address.city,
				state: locationToUpdate.address.state,
				country: locationToUpdate.address.country,
				longitude: locationToUpdate.coordinates.longitude,
				latitude: locationToUpdate.coordinates.latitude,
				createdAt: locationToUpdate.createdAt,
				updatedAt: locationToUpdate.updatedAt,
				version: locationToUpdate.version,
			};

			await this.docClient.send(
				new PutCommand({
					TableName: this.TABLE_NAME,
					Item: item,
				}),
			);

			console.log('LocationAccess: Location updated successfully', {
				locationId: locationToUpdate.locationId,
			});

			return locationToUpdate;
		} catch (error) {
			console.error('LocationAccess: Error updating location', error);

			if (error instanceof DatabaseError) {
				throw error;
			}

			const errorMessage = error instanceof Error ? error.message : String(error);
			throw new DatabaseError(`Failed to update location: ${errorMessage}`);
		}
	}

	private async generateNextLocationId(): Promise<string> {
		console.log('LocationAccess: Generating next location ID');

		try {
			const result = await this.docClient.send(
				new UpdateCommand({
					TableName: this.TABLE_NAME,
					Key: {
						PK: 'METADATA#NEXT_LOCATION_ID',
						SK: 'COUNTER',
					},
					UpdateExpression: 'SET #nextId = if_not_exists(#nextId, :start) + :increment',
					ExpressionAttributeNames: {
						'#nextId': 'nextId',
					},
					ExpressionAttributeValues: {
						':start': 0,
						':increment': 1,
					},
					ReturnValues: 'UPDATED_NEW',
				}),
			);

			const nextId = result.Attributes?.nextId as number;
			const locationId = nextId.toString();

			console.log('LocationAccess: Generated location ID', { locationId });
			return locationId;
		} catch (error) {
			console.error('LocationAccess: Error generating location ID', error);
			const errorMessage = error instanceof Error ? error.message : String(error);
			throw new DatabaseError(`Failed to generate location ID: ${errorMessage}`);
		}
	}

	private static mapItemToLocation(item: Record<string, unknown>): Location {
		return Location.fromAccess({
			locationId: item.locationId as string,
			locationName: item.locationName as string,
			city: item.city as string,
			state: (item.state as string) || '',
			country: item.country as string,
			longitude: item.longitude as number,
			latitude: item.latitude as number,
			createdAt: item.createdAt as string,
			updatedAt: item.updatedAt as string,
			version: item.version as number,
		});
	}
}
