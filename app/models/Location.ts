import type { LocationDTO } from '@app/controller/models/LocationResponse';
import { Address, Coordinates } from './valueObjects';

export class Location {
	public readonly locationId: string;
	public readonly locationName: string;
	public readonly address: Address;
	public readonly coordinates: Coordinates;
	public readonly createdAt: string;
	public readonly updatedAt: string;
	public readonly version: number;

	public get city(): string {
		return this.address.city;
	}
	public get state(): string {
		return this.address.state;
	}
	public get country(): string {
		return this.address.country;
	}
	public get longitude(): number {
		return this.coordinates.longitude;
	}
	public get latitude(): number {
		return this.coordinates.latitude;
	}

	private constructor(data: {
		locationId: string;
		locationName: string;
		address: Address;
		coordinates: Coordinates;
		createdAt: string;
		updatedAt: string;
		version: number;
	}) {
		this.locationId = data.locationId;
		this.locationName = data.locationName;
		this.address = data.address;
		this.coordinates = data.coordinates;
		this.createdAt = data.createdAt;
		this.updatedAt = data.updatedAt;
		this.version = data.version;
	}

	public static createNew(data: {
		locationName: string;
		address: Address;
		coordinates: Coordinates;
	}): Location {
		const now = new Date().toISOString();
		return new Location({
			locationId: '',
			locationName: data.locationName,
			address: data.address,
			coordinates: data.coordinates,
			createdAt: now,
			updatedAt: now,
			version: 1,
		});
	}

	public static fromAccess(data: {
		locationId: string;
		locationName: string;
		city: string;
		state: string;
		country: string;
		longitude: number;
		latitude: number;
		createdAt: string;
		updatedAt: string;
		version: number;
	}): Location {
		const address = new Address(data.city, data.state, data.country);
		const coordinates = new Coordinates(data.longitude, data.latitude);

		return new Location({
			locationId: data.locationId,
			locationName: data.locationName,
			address,
			coordinates,
			createdAt: data.createdAt,
			updatedAt: data.updatedAt,
			version: data.version,
		});
	}

	public withLocationId(locationId: string): Location {
		return new Location({
			locationId,
			locationName: this.locationName,
			address: this.address,
			coordinates: this.coordinates,
			createdAt: this.createdAt,
			updatedAt: this.updatedAt,
			version: this.version,
		});
	}

	public withTimestamps(createdAt: string, updatedAt: string): Location {
		return new Location({
			locationId: this.locationId,
			locationName: this.locationName,
			address: this.address,
			coordinates: this.coordinates,
			createdAt,
			updatedAt,
			version: this.version,
		});
	}

	public withRefreshedUpdatedAtTimestamp(): Location {
		return new Location({
			locationId: this.locationId,
			locationName: this.locationName,
			address: this.address,
			coordinates: this.coordinates,
			createdAt: this.createdAt,
			updatedAt: new Date().toISOString(),
			version: this.version,
		});
	}

	public withVersionIncremented(): Location {
		return new Location({
			locationId: this.locationId,
			locationName: this.locationName,
			address: this.address,
			coordinates: this.coordinates,
			createdAt: this.createdAt,
			updatedAt: this.updatedAt,
			version: this.version + 1,
		});
	}

	public static fromDTO(locationDTO: LocationDTO): Location {
		const { address, coordinates } = locationDTO;

		return new Location({
			locationId: locationDTO.locationId,
			locationName: locationDTO.locationName,
			address: new Address(address.city, address.state, address.country),
			coordinates: new Coordinates(coordinates.longitude, coordinates.latitude),
			createdAt: locationDTO.createdAt,
			updatedAt: locationDTO.updatedAt,
			version: locationDTO.version,
		});
	}

	public static fromJSON(json: string): Location {
		const locationDTO: LocationDTO = JSON.parse(json);
		return Location.fromDTO(locationDTO);
	}

	public toDTO(): LocationDTO {
		return {
			locationId: this.locationId,
			locationName: this.locationName,
			address: this.address.toDTO(),
			coordinates: this.coordinates.toDTO(),
			createdAt: this.createdAt,
			updatedAt: this.updatedAt,
			version: this.version,
		};
	}
}
