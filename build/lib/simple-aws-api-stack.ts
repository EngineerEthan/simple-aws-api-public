import type { TargetEnv } from '@build/config';
import { DynamoDbConstruct } from '@build/database/ddb';
import { ApiGatewayConstruct } from '@build/networking-and-security/apigw';
import { LambdaConstruct } from '@build/server/lambda';
import * as cdk from 'aws-cdk-lib';
import { capitalCase } from 'change-case';
import type { Construct } from 'constructs';

export interface SimpleAwsApiStackProps extends cdk.StackProps {
	readonly stage: TargetEnv;
	readonly appName: string;
	readonly limitAccess: boolean;
}

export class SimpleAwsApiStack extends cdk.Stack {
	constructor(scope: Construct, id: string, props: SimpleAwsApiStackProps) {
		super(scope, id, props);

		const ddb = new DynamoDbConstruct(this, 'DynamoDbConstruct', props);

		const lambda = new LambdaConstruct(this, 'LambdaConstruct', {
			...props,
			ddbTable: ddb.ddbTable,
		});

		const _apigw = new ApiGatewayConstruct(this, 'ApiGatewayConstruct', {
			...props,
			apiHostLambda: lambda.apiHostLambda,
		});

		cdk.Tags.of(this).add('App', capitalCase(props.appName));
		cdk.Tags.of(this).add('Author', 'Ethan Benson');
		cdk.Tags.of(this).add('Environment', props.stage);
	}
}
