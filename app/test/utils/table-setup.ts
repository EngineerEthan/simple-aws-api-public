import { getDynamoDBConfig } from '@app/utils/config';
import { CreateTableCommand, DescribeTableCommand, DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';

export class TableSetupUtil {
	private dynamoClient: DynamoDBClient;
	private docClient: DynamoDBDocumentClient;
	private tableName: string;

	constructor(tableName?: string) {
		const dbConfig = getDynamoDBConfig();
		this.tableName = tableName || dbConfig.tableName;

		this.dynamoClient = new DynamoDBClient(dbConfig.clientConfig);
		this.docClient = DynamoDBDocumentClient.from(this.dynamoClient);
	}

	public async createTestTable(): Promise<void> {
		try {
			const tableStatus = await this.getTableStatus();
			if (tableStatus === 'ACTIVE') {
				console.log(`Table ${this.tableName} already exists`);
				return;
			}

			await this.dynamoClient.send(
				new CreateTableCommand({
					TableName: this.tableName,
					KeySchema: [
						{ AttributeName: 'PK', KeyType: 'HASH' },
						{ AttributeName: 'SK', KeyType: 'RANGE' },
					],
					AttributeDefinitions: [
						{ AttributeName: 'PK', AttributeType: 'S' },
						{ AttributeName: 'SK', AttributeType: 'S' },
						{ AttributeName: 'GSI1PK', AttributeType: 'S' },
						{ AttributeName: 'GSI1SK', AttributeType: 'S' },
					],
					GlobalSecondaryIndexes: [
						{
							IndexName: 'GSI1',
							KeySchema: [
								{ AttributeName: 'GSI1PK', KeyType: 'HASH' },
								{ AttributeName: 'GSI1SK', KeyType: 'RANGE' },
							],
							Projection: { ProjectionType: 'ALL' },
							ProvisionedThroughput: {
								ReadCapacityUnits: 5,
								WriteCapacityUnits: 5,
							},
						},
					],
					BillingMode: 'PROVISIONED',
					ProvisionedThroughput: {
						ReadCapacityUnits: 5,
						WriteCapacityUnits: 5,
					},
				}),
			);

			console.log(`Creating table ${this.tableName}...`);

			if (!(await this.waitForTableExists())) {
				throw new Error(`Table ${this.tableName} failed to become active within 10 seconds`);
			}

			console.log(`Table ${this.tableName} created successfully`);
		} catch (error) {
			console.error('Error creating table:', error);
			throw error;
		}
	}

	private async getTableStatus(): Promise<string | null> {
		try {
			const result = await this.dynamoClient.send(
				new DescribeTableCommand({
					TableName: this.tableName,
				}),
			);
			return result.Table?.TableStatus || null;
		} catch (error: unknown) {
			const tableDoesNotExist =
				error instanceof Error && error.name === 'ResourceNotFoundException';
			if (tableDoesNotExist) {
				return null;
			}

			throw error;
		}
	}

	private async waitForTableExists(maxAttempts = 10): Promise<boolean> {
		for (let attempt = 1; attempt <= maxAttempts; attempt++) {
			try {
				const tableStatus = await this.getTableStatus();

				if (tableStatus === 'ACTIVE') {
					return true;
				}

				if (tableStatus === null) {
					console.log(`Attempt ${attempt}: Table does not exist yet, waiting...`);
				} else {
					console.log(`Attempt ${attempt}: Table status is ${tableStatus}, waiting...`);
				}
			} catch (error: unknown) {
				console.error(`Error checking table status on attempt ${attempt}:`, error);
			}

			if (attempt < maxAttempts) {
				await new Promise((resolve) => setTimeout(resolve, 1000));
			}
		}

		return false;
	}

	public async clearTableData(): Promise<void> {
		try {
			const scanResults = await this.docClient.send(new ScanCommand({ TableName: this.tableName }));
			const deletePromises = (scanResults.Items ?? []).map((item) =>
				this.docClient.send(
					new DeleteCommand({
						TableName: this.tableName,
						Key: {
							PK: item.PK,
							SK: item.SK,
						},
					}),
				),
			);
			await Promise.all(deletePromises);
		} catch (error) {
			console.log('Error clearing table data:', error);
		}
	}

	public destroy(): void {
		this.dynamoClient.destroy();
	}
}
