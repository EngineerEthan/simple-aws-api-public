/** biome-ignore-all lint/suspicious/noShadowRestrictedNames: It's homemade Dependency Injection, it's not going to be perfect. */
/** biome-ignore-all lint/suspicious/noExplicitAny: It's homemade Dependency Injection, it's not going to be perfect. */
/** biome-ignore-all lint/complexity/noBannedTypes: It's homemade Dependency Injection, it's not going to be perfect. */
type Constructor<T = {}> = new (...args: any[]) => T;
type Factory<T> = () => T;

export class Container {
	private services = new Map<string, any>();
	private factories = new Map<string, Factory<any>>();

	registerSingleton<T>(key: string, instance: T): void {
		this.services.set(key, instance);
	}

	registerTransientFactory<T>(key: string, factory: Factory<T>): void {
		this.factories.set(key, factory);
	}

	registerTransientClass<T>(key: string, constructor: Constructor<T>, ...args: any[]): void {
		this.factories.set(key, () => new constructor(...args));
	}

	getSingleton<T>(key: string): T {
		if (this.services.has(key)) {
			return this.services.get(key);
		}

		if (this.factories.has(key)) {
			const instance = this.factories.get(key)?.();
			this.services.set(key, instance);
			return instance;
		}

		throw new Error(`Service '${key}' not found in container`);
	}

	createTransient<T>(key: string): T {
		if (this.factories.has(key)) {
			return this.factories.get(key)?.();
		}
		throw new Error(`Factory for '${key}' not found in container`);
	}
}

export const container = new Container();
