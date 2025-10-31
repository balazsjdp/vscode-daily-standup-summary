import type { ProviderId } from '../core/models';
import type { TicketProvider } from './provider';

export class ProviderRegistry {
	private providers = new Map<ProviderId, TicketProvider>();

	register(provider: TicketProvider) {
		this.providers.set(provider.id, provider);
	}

	get(providerId: ProviderId): TicketProvider | undefined {
		return this.providers.get(providerId);
	}

	all(): TicketProvider[] {
		return Array.from(this.providers.values());
	}
}
