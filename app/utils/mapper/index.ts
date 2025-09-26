import { DatabaseError, GeocodingError, NotFoundError, ValidationError } from '@app/utils/errors';

export interface ApiResponse {
	statusCode: number;
	headers: Record<string, string>;
	body: string;
}

export interface ErrorMessage {
	error: string;
	message: string;
}

export function formatApiResponse(statusCode: number, data: ErrorMessage): ApiResponse {
	return {
		statusCode,
		headers: {
			'Content-Type': 'application/json',
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type, Authorization',
		},
		body: JSON.stringify(data),
	};
}

export interface ErrorInfo {
	statusCode: number;
	error: string;
	message: string;
}

export function mapErrorToInfo(error: unknown): ErrorInfo {
	if (error instanceof ValidationError) {
		return {
			statusCode: 400,
			error: 'Validation Error',
			message: error.message,
		};
	}

	if (error instanceof NotFoundError) {
		return {
			statusCode: 404,
			error: 'Not Found',
			message: error.message,
		};
	}

	if (error instanceof GeocodingError) {
		return {
			statusCode: 422,
			error: 'Geocoding Error',
			message: error.message,
		};
	}

	if (error instanceof DatabaseError) {
		return {
			statusCode: 500,
			error: 'Database Error',
			message: 'An internal error occurred',
		};
	}

	return {
		statusCode: 500,
		error: 'Internal Server Error',
		message: 'An unexpected error occurred',
	};
}

export function formatErrorResponse(
	error: ValidationError | GeocodingError | DatabaseError | NotFoundError,
): ApiResponse {
	console.error('Error occurred:', error);

	const errorInfo = mapErrorToInfo(error);
	return formatApiResponse(errorInfo.statusCode, {
		error: errorInfo.error,
		message: errorInfo.message,
	});
}
