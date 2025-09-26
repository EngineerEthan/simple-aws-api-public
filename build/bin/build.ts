import * as cdk from 'aws-cdk-lib';
import { getConfig } from '../lib/config';
import { SimpleAwsApiStack } from '../lib/simple-aws-api-stack';

const app = new cdk.App();
const targetEnv = app.node.tryGetContext('env');

const config = getConfig(targetEnv);

if (targetEnv === 'dev') {
	new SimpleAwsApiStack(app, 'DevSimpleAwsApiStack', config);
} else if (targetEnv === 'qa') {
	new SimpleAwsApiStack(app, 'QaSimpleAwsApiStack', config);
} else if (targetEnv === 'prod') {
	new SimpleAwsApiStack(app, 'ProdSimpleAwsApiStack', config);
} else {
	console.error('env not supported, please use dev, qa, or prod');
}
