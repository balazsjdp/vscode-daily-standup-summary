export type ProviderId = 'mock' | 'jira' | 'redmine' | 'servicenow';

export type TicketStatus = 'todo' | 'in_progress' | 'blocked' | 'done';

export interface Ticket {
	readonly id: string;
	readonly key: string;
	readonly title: string;
	readonly status: TicketStatus;
	readonly url?: string;
	readonly updatedAt: string; // ISO timestamp
	readonly assignee?: string;
	readonly source: ProviderId;
}

export interface WorkItemSelection {
	readonly bucket: 'yesterday' | 'today';
	readonly ticket: Ticket;
	readonly suggested: boolean;
}

export interface StandupDraft {
	readonly generatedAt: string;
	readonly items: WorkItemSelection[];
	readonly blockers: string[];
}

export interface ProviderMetadata {
	readonly id: ProviderId;
	readonly displayName: string;
	readonly supportsYesterday: boolean;
	readonly supportsToday: boolean;
}
