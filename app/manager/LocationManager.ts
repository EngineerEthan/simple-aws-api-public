import type { LocationAccess } from '@app/access';
import type { GeocodingEngine } from '@app/engine';
import type { CreateLocationRequest, UpdateLocationRequest } from '@app/manager/models';
import { Location } from '@app/models/Location';
import { Address, Coordinates } from '@app/models/valueObjects';
import { NotFoundError } from '@app/utils/errors';

export class LocationManager {
	private locationAccess: LocationAccess;
	private geocodingEngine: GeocodingEngine;

	constructor(locationAccess: LocationAccess, geocodingEngine: GeocodingEngine) {
		this.locationAccess = locationAccess;
		this.geocodingEngine = geocodingEngine;
	}

	public async createLocation(request: CreateLocationRequest): Promise<Location> {
		console.log('LocationManager: Creating location', { request });

		const coordinatesData = await this.geocodingEngine.getCoordinates(
			request.city,
			request.country,
			request.state,
		);

		const address = new Address(request.city, request.state, request.country);
		const coordinates = new Coordinates(coordinatesData.longitude, coordinatesData.latitude);

		const location = Location.createNew({
			locationName: request.locationName,
			address,
			coordinates,
		});

		const createdLocation = await this.locationAccess.create(location);

		console.log('LocationManager: Location created successfully', {
			locationId: createdLocation.locationId,
		});
		return createdLocation;
	}

	public async getByLocationId(locationId: string): Promise<Location> {
		console.log('LocationManager: Getting location', { locationId });

		const location = await this.locationAccess.getByLocationId(locationId);
		if (!location) {
			throw new NotFoundError(`Location with ID ${locationId} not found`);
		}

		return location;
	}

	public async updateLocation(
		locationId: string,
		request: UpdateLocationRequest,
	): Promise<Location> {
		console.log('LocationManager: Updating location', { locationId, request });

		const existingLocation = await this.getByLocationId(locationId);

		let coordinates = existingLocation.coordinates;

		const newCity = request.city || existingLocation.city;
		const newCountry = request.country || existingLocation.country;
		const newState = request.state || existingLocation.state;

		const newAddress = new Address(newCity, newState, newCountry);
		if (!newAddress.equals(existingLocation.address)) {
			const coordinatesData = await this.geocodingEngine.getCoordinates(
				newCity,
				newCountry,
				newState,
			);
			coordinates = new Coordinates(coordinatesData.longitude, coordinatesData.latitude);
		}

		const updatedLocation = Location.fromAccess({
			locationId: existingLocation.locationId,
			locationName:
				request.locationName !== undefined ? request.locationName : existingLocation.locationName,
			city: newAddress.city,
			state: newAddress.state,
			country: newAddress.country,
			longitude: coordinates.longitude,
			latitude: coordinates.latitude,
			createdAt: existingLocation.createdAt,
			updatedAt: new Date().toISOString(),
			version: existingLocation.version + 1,
		});

		await this.locationAccess.update(updatedLocation);

		console.log('LocationManager: Location updated successfully', {
			locationId,
		});
		return updatedLocation;
	}

	public async listLocations(): Promise<Location[]> {
		console.log('LocationManager: Listing all locations');

		const locations = await this.locationAccess.get();

		console.log('LocationManager: Retrieved locations', {
			count: locations.length,
		});
		return locations;
	}
}
