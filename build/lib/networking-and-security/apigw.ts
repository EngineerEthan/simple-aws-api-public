import * as cdk from 'aws-cdk-lib';
import * as apiGateway from 'aws-cdk-lib/aws-apigatewayv2';
import * as apiGatewayIntegrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import type { SimpleAwsApiStackProps } from '../simple-aws-api-stack';

export interface ApiGatewayConstructProps extends SimpleAwsApiStackProps {
	readonly apiHostLambda: lambda.IFunction;
}

export class ApiGatewayConstruct extends Construct {
	public readonly apiGw: apiGateway.HttpApi;

	constructor(scope: Construct, id: string, props: ApiGatewayConstructProps) {
		super(scope, id);

		const { appName, stage } = props;

		const apiGw = new apiGateway.HttpApi(this, 'ApiGateway', {
			apiName: `${stage}-${appName}`,
			description: 'Proxy API Gateway for Lambda API Host',
			createDefaultStage: false,
		});

		apiGw.addStage(`${stage}-${appName}`, {
			stageName: '$default',
			autoDeploy: true,
		});

		const lambdaIntegration = new apiGatewayIntegrations.HttpLambdaIntegration(
			'LambdaIntegration',
			props.apiHostLambda,
		);

		apiGw.addRoutes({
			path: '/{proxy+}',
			methods: [cdk.aws_apigatewayv2.HttpMethod.ANY],
			integration: lambdaIntegration,
		});

		new cdk.CfnOutput(this, 'HttpApiUrl', {
			value: apiGw.apiEndpoint,
			description: 'The URL of the HTTP API Gateway',
		});

		this.apiGw = apiGw;
	}
}
