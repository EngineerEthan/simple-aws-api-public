export interface LocationDTO {
	locationId: string;
	locationName: string;
	address: {
		city: string;
		state: string;
		country: string;
	};
	coordinates: {
		longitude: number;
		latitude: number;
	};
	createdAt: string;
	updatedAt: string;
	version: number;
}
