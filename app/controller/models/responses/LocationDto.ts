export interface AddressDto {
	city: string;
	state: string;
	country: string;
}

export interface CoordinatesDto {
	longitude: number;
	latitude: number;
}

export interface LocationDto {
	locationId: string;
	locationName: string;
	address: AddressDto;
	coordinates: CoordinatesDto;
	createdAt: string;
	updatedAt: string;
	version: number;
}
