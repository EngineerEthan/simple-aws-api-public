import { SimpleAwsApiStack } from '@build/simple-aws-api-stack';
import * as cdk from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';

describe('SimpleAwsApiStack', () => {
	let app: cdk.App;
	let sut: SimpleAwsApiStack;
	let template: Template;

	beforeAll(() => {
		app = new cdk.App();
		sut = new SimpleAwsApiStack(app, 'TestStack', {
			appName: 'test-app',
			stage: 'dev',
			limitAccess: false,
		});
		template = Template.fromStack(sut);
	});

	test('should create Lambda function', () => {
		const expected = {
			FunctionName: 'test-app-dev',
			Runtime: 'nodejs22.x',
			Handler: 'index.handler',
			Timeout: 5,
			MemorySize: 128,
			Environment: {
				Variables: {
					NODE_ENV: 'dev',
				},
			},
		};

		expect(() => template.hasResourceProperties('AWS::Lambda::Function', expected)).not.toThrow();
	});

	test('should create API Gateway HTTP API', () => {
		const expected = {
			Name: 'dev-test-app',
			ProtocolType: 'HTTP',
		};

		expect(() => template.hasResourceProperties('AWS::ApiGatewayV2::Api', expected)).not.toThrow();
	});

	test('should create API Gateway stage given default stage configuration', () => {
		const expected = {
			StageName: '$default',
			AutoDeploy: true,
		};

		expect(() =>
			template.hasResourceProperties('AWS::ApiGatewayV2::Stage', expected),
		).not.toThrow();
	});

	test('should create Lambda integration given API Gateway configuration', () => {
		const expected = {
			IntegrationType: 'AWS_PROXY',
			PayloadFormatVersion: '2.0',
		};

		expect(() =>
			template.hasResourceProperties('AWS::ApiGatewayV2::Integration', expected),
		).not.toThrow();
	});

	test('should create CloudWatch log group given Lambda function configuration', () => {
		const expected = {
			LogGroupName: '/aws/lambda/dev-test-app',
			RetentionInDays: 30,
		};

		expect(() => template.hasResourceProperties('AWS::Logs::LogGroup', expected)).not.toThrow();
	});

	test('should create catch-all route given API Gateway integration', () => {
		const expected = {
			RouteKey: 'ANY /{proxy+}',
		};

		expect(() =>
			template.hasResourceProperties('AWS::ApiGatewayV2::Route', expected),
		).not.toThrow();
	});

	test('should create DynamoDB table', () => {
		const expected = {
			BillingMode: 'PAY_PER_REQUEST',
		};

		expect(() => template.hasResourceProperties('AWS::DynamoDB::Table', expected)).not.toThrow();
	});

	test('should have expected number of resources given valid stack', () => {
		const expectedLambdaCount = 1;
		const expectedApiCount = 1;

		const actualLambdaResources = template.findResources('AWS::Lambda::Function');
		const actualApiResources = template.findResources('AWS::ApiGatewayV2::Api');
		const actualLambdaCount = Object.keys(actualLambdaResources).length;
		const actualApiCount = Object.keys(actualApiResources).length;

		expect(actualLambdaCount).toBe(expectedLambdaCount);
		expect(actualApiCount).toBe(expectedApiCount);
	});
});
