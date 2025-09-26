import app from '@app/index';
import awsLambdaFastify from '@fastify/aws-lambda';

export const handler = awsLambdaFastify(app);
