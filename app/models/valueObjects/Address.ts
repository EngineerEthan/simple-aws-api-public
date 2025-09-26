export class Address {
	public readonly city: string;
	public readonly state: string;
	public readonly country: string;

	constructor(city: string, state: string, country: string) {
		this.validateAddress(city, state, country);
		this.city = city.trim();
		this.state = state?.trim() || '';
		this.country = country.trim();
	}

	private validateAddress(city: string, state: string, country: string): void {
		if (!city?.trim()) {
			throw new Error('City is required');
		}
		if (!state?.trim()) {
			throw new Error('State is required');
		}
		if (!country?.trim()) {
			throw new Error('Country is required');
		}
	}

	public equals(other: Address): boolean {
		return this.city === other.city && this.state === other.state && this.country === other.country;
	}

	public toDTO() {
		return {
			city: this.city,
			state: this.state,
			country: this.country,
		};
	}
}
