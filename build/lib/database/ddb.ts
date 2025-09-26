import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import type { SimpleAwsApiStackProps } from '../simple-aws-api-stack';

export interface DynamoDbConstructProps extends SimpleAwsApiStackProps {}

export class DynamoDbConstruct extends Construct {
	public readonly ddbTable: dynamodb.Table;

	constructor(scope: Construct, id: string, props: DynamoDbConstructProps) {
		super(scope, id);

		const { appName, stage } = props;

		const ddbTable = new dynamodb.Table(this, 'DynamoDBTable', {
			tableName: `${stage}-${appName.toLowerCase()}`,
			partitionKey: {
				name: 'PK',
				type: dynamodb.AttributeType.STRING,
			},
			sortKey: {
				name: 'SK',
				type: dynamodb.AttributeType.STRING,
			},
			billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
			removalPolicy: cdk.RemovalPolicy.DESTROY,
		});

		ddbTable.addGlobalSecondaryIndex({
			indexName: 'GSI1',
			partitionKey: {
				name: 'GSI1PK',
				type: dynamodb.AttributeType.STRING,
			},
			sortKey: {
				name: 'GSI1SK',
				type: dynamodb.AttributeType.STRING,
			},
		});

		new cdk.CfnOutput(this, 'DynamoDBTableName', {
			value: ddbTable.tableArn,
			description: 'DynamoDB Table ARN',
		});

		this.ddbTable = ddbTable;
	}
}
