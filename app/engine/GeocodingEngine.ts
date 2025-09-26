import type { LocationDetailsAccess } from '@app/access';
import type { GeocodingCoordinates } from '@app/engine/models';
import { GeocodingError } from '@app/utils/errors';

export class GeocodingEngine {
	constructor(private readonly locationDetailsAccess: LocationDetailsAccess) {}

	public async getCoordinates(
		city: string,
		country: string,
		state: string,
	): Promise<GeocodingCoordinates> {
		console.log('GeocodingEngine: Getting coordinates', {
			city,
			country,
			state,
		});

		try {
			const data = await this.locationDetailsAccess.getCoordinatesForLocation(city, country, state);

			if (!data || data.length === 0) {
				throw new GeocodingError(`No coordinates found for ${city}, ${country}`);
			}

			const result = data[0];
			const coordinates = {
				longitude: parseFloat(result.lon),
				latitude: parseFloat(result.lat),
			};

			console.log('GeocodingEngine: Coordinates retrieved', {
				city,
				country,
				coordinates,
				displayName: result.display_name,
			});

			return coordinates;
		} catch (error) {
			if (error instanceof GeocodingError) {
				throw error;
			}

			console.error('GeocodingEngine: Error getting coordinates', error);
			const errorMessage = error instanceof Error ? error.message : String(error);
			throw new GeocodingError(
				`Failed to get coordinates for ${city}, ${country}: ${errorMessage}`,
			);
		}
	}
}
