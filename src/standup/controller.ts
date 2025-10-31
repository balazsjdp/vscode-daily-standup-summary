import type { ProviderRegistry } from '../providers/registry';
import type { StandupPreparationContext, StandupPreparationResult } from '../providers/provider';
import { buildStandupDraft } from '../services/summaryBuilder';

export class StandupController {
	constructor(private readonly registry: ProviderRegistry) {}

	async prepare(context: StandupPreparationContext): Promise<StandupPreparationResult> {
		const providers = this.resolveProviders(context.providerIds);
		const activityTickets = await this.collectActivity(providers, context);
		const assignedTickets = await this.collectAssigned(providers, context);

		const draft = buildStandupDraft({
			now: context.now,
			activityTickets,
			assignedTickets,
		});

		return {
			draft,
			availableTickets: Array.from(new Map([...activityTickets, ...assignedTickets].map((ticket) => [ticket.id, ticket]))).map(([, ticket]) => ticket),
		};
	}

	private resolveProviders(providerIds: StandupPreparationContext['providerIds']) {
		if (providerIds.length === 0) {
			return this.registry.all();
		}
		return providerIds
			.map((id) => this.registry.get(id))
			.filter((provider): provider is NonNullable<typeof provider> => Boolean(provider));
	}

	private async collectActivity(providers: ReturnType<StandupController['resolveProviders']>, context: StandupPreparationContext) {
		const results = await Promise.all(
			providers.map((provider) => provider.fetchRecentActivity({ since: this.yesterdayIso(context.now) }))
		);
		return results.flat();
	}

	private async collectAssigned(providers: ReturnType<StandupController['resolveProviders']>, context: StandupPreparationContext) {
		const results = await Promise.all(providers.map((provider) => provider.fetchAssignedTickets({}))); // allow provider default lookahead
		return results.flat();
	}

	private yesterdayIso(now: Date) {
		const yesterday = new Date(now);
		yesterday.setDate(now.getDate() - 1);
		yesterday.setHours(0, 0, 0, 0);
		return yesterday.toISOString();
	}
}
