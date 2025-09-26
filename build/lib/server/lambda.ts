import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cdk from 'aws-cdk-lib';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as lambdaNodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import type { SimpleAwsApiStackProps } from '../simple-aws-api-stack';

export interface LambdaConstructProps extends SimpleAwsApiStackProps {
	readonly ddbTable: dynamodb.ITable;
}

export class LambdaConstruct extends Construct {
	public readonly apiHostLambda: lambdaNodejs.NodejsFunction;

	constructor(scope: Construct, id: string, props: LambdaConstructProps) {
		super(scope, id);

		const { appName, stage, ddbTable } = props;

		const apiHostLambdaLogGroup = new logs.LogGroup(this, 'ApiHostLambdaLogGroup', {
			logGroupName: `/aws/lambda/${stage}-${appName}`,
			retention: logs.RetentionDays.ONE_MONTH,
			removalPolicy: cdk.RemovalPolicy.DESTROY,
		});

		const apiHostLambda = new lambdaNodejs.NodejsFunction(this, 'ApiHostLambda', {
			functionName: `${appName}-${stage}`,
			runtime: lambda.Runtime.NODEJS_22_X,
			handler: 'handler',
			entry: path.join(path.dirname(fileURLToPath(import.meta.url)), 'lambda-handlers', 'index.ts'),
			timeout: cdk.Duration.seconds(5),
			memorySize: 128,
			environment: {
				NODE_ENV: props.stage,
				TABLE_NAME: ddbTable.tableName,
			},
			logGroup: apiHostLambdaLogGroup,
		});

		ddbTable.grantReadWriteData(apiHostLambda);

		new cdk.CfnOutput(this, 'ApiHostLambdaArn', {
			value: apiHostLambda.functionArn,
			description: 'API Host Lambda Function ARN',
		});

		this.apiHostLambda = apiHostLambda;
	}
}
