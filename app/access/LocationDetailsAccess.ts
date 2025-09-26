import type { LocationDetailsResponse } from '@app/access/models';

export class LocationDetailsAccess {
	private readonly nominatimBaseUrl = 'https://nominatim.openstreetmap.org/search';

	public async getCoordinatesForLocation(
		city: string,
		country: string,
		state: string,
	): Promise<LocationDetailsResponse[]> {
		const url = this.buildNominatimUrl(city, country, state);
		return this.fetchGeocodingData(url);
	}

	private async fetchGeocodingData(url: string): Promise<LocationDetailsResponse[]> {
		const response = await fetch(url, {
			headers: {
				'User-Agent': 'LocationService/1.0',
			},
		});

		if (!response.ok) {
			throw new Error(`HTTP ${response.status}: ${response.statusText}`);
		}

		const data = (await response.json()) as LocationDetailsResponse[];
		return data || [];
	}

	private buildNominatimUrl(city: string, country: string, state: string): string {
		const params = new URLSearchParams({
			city: city,
			country: country,
			state: state,
			format: 'json',
		});

		return `${this.nominatimBaseUrl}?${params.toString()}`;
	}
}
