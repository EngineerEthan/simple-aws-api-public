export class Coordinates {
	public readonly longitude: number;
	public readonly latitude: number;

	constructor(longitude: number, latitude: number) {
		this.validateCoordinates(longitude, latitude);
		this.longitude = longitude;
		this.latitude = latitude;
	}

	private validateCoordinates(longitude: number, latitude: number): void {
		if (longitude < -180 || longitude > 180) {
			throw new Error('Longitude must be between -180 and 180');
		}
		if (latitude < -90 || latitude > 90) {
			throw new Error('Latitude must be between -90 and 90');
		}
	}

	public equals(other: Coordinates): boolean {
		return this.longitude === other.longitude && this.latitude === other.latitude;
	}

	public toDTO() {
		return {
			longitude: this.longitude,
			latitude: this.latitude,
		};
	}
}
