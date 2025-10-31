import type { StandupDraft, Ticket } from '../core/models';

export interface BuildStandupInput {
	readonly now: Date;
	readonly activityTickets: Ticket[];
	readonly assignedTickets: Ticket[];
}

export function buildStandupDraft({ now, activityTickets, assignedTickets }: BuildStandupInput): StandupDraft {
	const generatedAt = now.toISOString();
	const yesterdayItems = activityTickets.map((ticket) => ({
		bucket: 'yesterday' as const,
		ticket,
		suggested: true,
	}));
	const todayItems = assignedTickets.map((ticket) => ({
		bucket: 'today' as const,
		ticket,
		suggested: true,
	}));

	return {
		generatedAt,
		items: [...yesterdayItems, ...todayItems],
		blockers: [],
	};
}
