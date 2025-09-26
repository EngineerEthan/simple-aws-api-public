import { LocationController, type LocationParams } from '@app/controller/LocationController';
import type { CreateLocationRequest, UpdateLocationRequest } from '@app/controller/models';
import type { Validator } from '@app/controller/Validator';
import type { LocationManager } from '@app/manager';
import { Location } from '@app/models/Location';
import { GeocodingError, NotFoundError, ValidationError } from '@app/utils/errors';
import type { FastifyReply, FastifyRequest } from 'fastify';

describe('LocationController Unit Tests', () => {
	let mockLocationManager: jest.Mocked<LocationManager>;
	let mockValidator: jest.Mocked<Validator>;
	let sut: LocationController;
	let mockRequest: jest.Mocked<FastifyRequest>;
	let mockParamsRequest: jest.Mocked<FastifyRequest<{ Params: LocationParams }>>;
	let mockReply: jest.Mocked<FastifyReply>;

	const mockLocation = Location.fromAccess({
		locationId: 'test-id',
		locationName: 'Test Location',
		city: 'Test City',
		state: 'Test State',
		country: 'Test Country',
		longitude: -122.4194,
		latitude: 37.7749,
		createdAt: '2024-01-01T00:00:00.000Z',
		updatedAt: '2024-01-01T00:00:00.000Z',
		version: 1,
	});

	const mockValidatedCreateRequest: CreateLocationRequest = {
		locationName: 'Test Location',
		city: 'Test City',
		state: 'Test State',
		country: 'Test Country',
	};

	const mockValidatedUpdateRequest: UpdateLocationRequest = {
		locationName: 'Updated Location',
	};

	beforeEach(() => {
		mockLocationManager = {
			createLocation: jest.fn(),
			getByLocationId: jest.fn(),
			updateLocation: jest.fn(),
			listLocations: jest.fn(),
		} as unknown as jest.Mocked<LocationManager>;

		mockValidator = {
			validateCreateLocationRequest: jest.fn(),
			validateUpdateLocationRequest: jest.fn(),
		} as unknown as jest.Mocked<Validator>;

		sut = new LocationController(mockLocationManager, mockValidator);

		mockRequest = {
			body: {},
			params: {},
		} as unknown as jest.Mocked<FastifyRequest>;

		mockParamsRequest = {
			body: {},
			params: {},
		} as unknown as jest.Mocked<FastifyRequest<{ Params: LocationParams }>>;

		mockReply = {
			code: jest.fn().mockReturnThis(),
			send: jest.fn().mockReturnThis(),
		} as unknown as jest.Mocked<FastifyReply>;
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('createLocation', () => {
		test('should createLocation given valid request', async () => {
			const expected = mockLocation.toDTO();
			mockRequest.body = { locationName: 'Test Location', city: 'Test City' };

			mockValidator.validateCreateLocationRequest.mockReturnValue(mockValidatedCreateRequest);
			mockLocationManager.createLocation.mockResolvedValue(mockLocation);

			await sut.createLocation(mockRequest, mockReply);

			expect(mockValidator.validateCreateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockRequest.body),
			);
			expect(mockLocationManager.createLocation).toHaveBeenCalledWith(mockValidatedCreateRequest);
			expect(mockReply.code).toHaveBeenCalledWith(201);
			expect(mockReply.send).toHaveBeenCalledWith(expected);
		});

		test('should not createLocation given ValidationError from validation', async () => {
			const expectedMessage = 'Invalid request';
			const validationError = new ValidationError(expectedMessage);
			mockRequest.body = { invalidField: 'value' };

			mockValidator.validateCreateLocationRequest.mockImplementation(() => {
				throw validationError;
			});

			await expect(sut.createLocation(mockRequest, mockReply)).rejects.toThrow(validationError);

			expect(mockValidator.validateCreateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockRequest.body),
			);
			expect(mockLocationManager.createLocation).not.toHaveBeenCalled();
		});

		test('should not createLocation given NotFoundError from LocationManager', async () => {
			const expectedMessage = 'Location not found';
			const notFoundError = new NotFoundError(expectedMessage);
			mockRequest.body = { locationName: 'Test Location', city: 'Test City' };

			mockValidator.validateCreateLocationRequest.mockReturnValue(mockValidatedCreateRequest);
			mockLocationManager.createLocation.mockRejectedValue(notFoundError);

			await expect(sut.createLocation(mockRequest, mockReply)).rejects.toThrow(notFoundError);

			expect(mockValidator.validateCreateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockRequest.body),
			);
			expect(mockLocationManager.createLocation).toHaveBeenCalledWith(mockValidatedCreateRequest);
		});

		test('should not createLocation given generic Error from LocationManager', async () => {
			const expectedMessage = 'Generic error';
			const genericError = new Error(expectedMessage);
			mockRequest.body = { locationName: 'Test Location', city: 'Test City' };

			mockValidator.validateCreateLocationRequest.mockReturnValue(mockValidatedCreateRequest);
			mockLocationManager.createLocation.mockRejectedValue(genericError);

			await expect(sut.createLocation(mockRequest, mockReply)).rejects.toThrow(genericError);

			expect(mockValidator.validateCreateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockRequest.body),
			);
			expect(mockLocationManager.createLocation).toHaveBeenCalledWith(mockValidatedCreateRequest);
		});

		test('should not createLocation given GeocodingError from LocationManager', async () => {
			const expectedMessage = 'Geocoding failed';
			const geocodingError = new GeocodingError(expectedMessage);
			mockRequest.body = { locationName: 'Test Location', city: 'Test City' };

			mockValidator.validateCreateLocationRequest.mockReturnValue(mockValidatedCreateRequest);
			mockLocationManager.createLocation.mockRejectedValue(geocodingError);

			await expect(sut.createLocation(mockRequest, mockReply)).rejects.toThrow(geocodingError);

			expect(mockValidator.validateCreateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockRequest.body),
			);
			expect(mockLocationManager.createLocation).toHaveBeenCalledWith(mockValidatedCreateRequest);
		});
	});

	describe('getByLocationId', () => {
		test('should get location by id given valid id', async () => {
			const expected = mockLocation.toDTO();
			mockParamsRequest.params = { id: 'test-id' };

			mockLocationManager.getByLocationId.mockResolvedValue(mockLocation);

			await sut.getByLocationId(mockParamsRequest, mockReply);

			expect(mockLocationManager.getByLocationId).toHaveBeenCalledWith('test-id');
			expect(mockReply.send).toHaveBeenCalledWith(expected);
		});

		test('should not get location by id given empty id', async () => {
			mockParamsRequest.params = { id: '' };

			await expect(sut.getByLocationId(mockParamsRequest, mockReply)).rejects.toThrow(
				new ValidationError('Location ID is required'),
			);

			expect(mockLocationManager.getByLocationId).not.toHaveBeenCalled();
		});

		test('should not get location by id given undefined id', async () => {
			mockParamsRequest.params = {} as LocationParams;

			await expect(sut.getByLocationId(mockParamsRequest, mockReply)).rejects.toThrow(
				new ValidationError('Location ID is required'),
			);

			expect(mockLocationManager.getByLocationId).not.toHaveBeenCalled();
		});

		test('should not get location by id given NotFoundError from LocationManager', async () => {
			const expectedMessage = 'Location not found';
			const notFoundError = new NotFoundError(expectedMessage);
			mockParamsRequest.params = { id: 'non-existent-id' };

			mockLocationManager.getByLocationId.mockRejectedValue(notFoundError);

			await expect(sut.getByLocationId(mockParamsRequest, mockReply)).rejects.toThrow(
				notFoundError,
			);

			expect(mockLocationManager.getByLocationId).toHaveBeenCalledWith('non-existent-id');
		});

		test('should not get location by id given generic Error from LocationManager', async () => {
			const expectedMessage = 'Generic error';
			const genericError = new Error(expectedMessage);
			mockParamsRequest.params = { id: 'test-id' };

			mockLocationManager.getByLocationId.mockRejectedValue(genericError);

			await expect(sut.getByLocationId(mockParamsRequest, mockReply)).rejects.toThrow(genericError);

			expect(mockLocationManager.getByLocationId).toHaveBeenCalledWith('test-id');
		});
	});

	describe('updateLocation', () => {
		test('should update location given valid request', async () => {
			const expected = mockLocation.toDTO();
			mockParamsRequest.params = { id: 'test-id' };
			mockParamsRequest.body = { locationName: 'Updated Location' };

			mockValidator.validateUpdateLocationRequest.mockReturnValue(mockValidatedUpdateRequest);
			mockLocationManager.updateLocation.mockResolvedValue(mockLocation);

			await sut.updateLocation(mockParamsRequest, mockReply);

			expect(mockValidator.validateUpdateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockParamsRequest.body),
			);
			expect(mockLocationManager.updateLocation).toHaveBeenCalledWith(
				'test-id',
				mockValidatedUpdateRequest,
			);
			expect(mockReply.send).toHaveBeenCalledWith(expected);
		});

		test('should not update location given empty id', async () => {
			mockParamsRequest.params = { id: '' };
			mockParamsRequest.body = { locationName: 'Updated Location' };

			await expect(sut.updateLocation(mockParamsRequest, mockReply)).rejects.toThrow(
				new ValidationError('Location ID is required'),
			);

			expect(mockValidator.validateUpdateLocationRequest).not.toHaveBeenCalled();
			expect(mockLocationManager.updateLocation).not.toHaveBeenCalled();
		});

		test('should not update location given undefined id', async () => {
			mockParamsRequest.params = {} as LocationParams;
			mockParamsRequest.body = { locationName: 'Updated Location' };

			await expect(sut.updateLocation(mockParamsRequest, mockReply)).rejects.toThrow(
				new ValidationError('Location ID is required'),
			);

			expect(mockValidator.validateUpdateLocationRequest).not.toHaveBeenCalled();
			expect(mockLocationManager.updateLocation).not.toHaveBeenCalled();
		});

		test('should not update location given ValidationError from validation', async () => {
			const expectedMessage = 'Invalid update request';
			const validationError = new ValidationError(expectedMessage);
			mockParamsRequest.params = { id: 'test-id' };
			mockParamsRequest.body = { invalidField: 'value' };

			mockValidator.validateUpdateLocationRequest.mockImplementation(() => {
				throw validationError;
			});

			await expect(sut.updateLocation(mockParamsRequest, mockReply)).rejects.toThrow(
				validationError,
			);

			expect(mockValidator.validateUpdateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockParamsRequest.body),
			);
			expect(mockLocationManager.updateLocation).not.toHaveBeenCalled();
		});

		test('should not update location given NotFoundError from LocationManager', async () => {
			const expectedMessage = 'Location not found';
			const notFoundError = new NotFoundError(expectedMessage);
			mockParamsRequest.params = { id: 'non-existent-id' };
			mockParamsRequest.body = { locationName: 'Updated Location' };

			mockValidator.validateUpdateLocationRequest.mockReturnValue(mockValidatedUpdateRequest);
			mockLocationManager.updateLocation.mockRejectedValue(notFoundError);

			await expect(sut.updateLocation(mockParamsRequest, mockReply)).rejects.toThrow(notFoundError);

			expect(mockValidator.validateUpdateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockParamsRequest.body),
			);
			expect(mockLocationManager.updateLocation).toHaveBeenCalledWith(
				'non-existent-id',
				mockValidatedUpdateRequest,
			);
		});

		test('should not update location given generic Error from LocationManager', async () => {
			const expectedMessage = 'Generic error';
			const genericError = new Error(expectedMessage);
			mockParamsRequest.params = { id: 'test-id' };
			mockParamsRequest.body = { locationName: 'Updated Location' };

			mockValidator.validateUpdateLocationRequest.mockReturnValue(mockValidatedUpdateRequest);
			mockLocationManager.updateLocation.mockRejectedValue(genericError);

			await expect(sut.updateLocation(mockParamsRequest, mockReply)).rejects.toThrow(genericError);

			expect(mockValidator.validateUpdateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockParamsRequest.body),
			);
			expect(mockLocationManager.updateLocation).toHaveBeenCalledWith(
				'test-id',
				mockValidatedUpdateRequest,
			);
		});

		test('should not update location given GeocodingError from LocationManager', async () => {
			const expectedMessage = 'Geocoding failed';
			const geocodingError = new GeocodingError(expectedMessage);
			mockParamsRequest.params = { id: 'test-id' };
			mockParamsRequest.body = { locationName: 'Updated Location' };

			mockValidator.validateUpdateLocationRequest.mockReturnValue(mockValidatedUpdateRequest);
			mockLocationManager.updateLocation.mockRejectedValue(geocodingError);

			await expect(sut.updateLocation(mockParamsRequest, mockReply)).rejects.toThrow(
				geocodingError,
			);

			expect(mockValidator.validateUpdateLocationRequest).toHaveBeenCalledWith(
				JSON.stringify(mockParamsRequest.body),
			);
			expect(mockLocationManager.updateLocation).toHaveBeenCalledWith(
				'test-id',
				mockValidatedUpdateRequest,
			);
		});
	});

	describe('listLocations', () => {
		test('should list all locations', async () => {
			const mockLocations = [mockLocation];
			const expected = { locations: [mockLocation.toDTO()] };

			mockLocationManager.listLocations.mockResolvedValue(mockLocations);

			await sut.listLocations(mockRequest, mockReply);

			expect(mockLocationManager.listLocations).toHaveBeenCalled();
			expect(mockReply.send).toHaveBeenCalledWith(expected);
		});

		test('should handle empty location list', async () => {
			const expected = { locations: [] };

			mockLocationManager.listLocations.mockResolvedValue([]);

			await sut.listLocations(mockRequest, mockReply);

			expect(mockLocationManager.listLocations).toHaveBeenCalled();
			expect(mockReply.send).toHaveBeenCalledWith(expected);
		});

		test('should not list locations given generic Error from LocationManager', async () => {
			const expectedMessage = 'Generic error';
			const genericError = new Error(expectedMessage);

			mockLocationManager.listLocations.mockRejectedValue(genericError);

			await expect(sut.listLocations(mockRequest, mockReply)).rejects.toThrow(genericError);

			expect(mockLocationManager.listLocations).toHaveBeenCalled();
		});
	});
});
