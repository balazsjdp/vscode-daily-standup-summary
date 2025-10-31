import type { ProviderId, StandupDraft, Ticket } from '../core/models';

export interface FetchTicketsOptions {
	readonly since?: string; // ISO timestamp for yesterday bucket
	readonly limit?: number;
}

export interface TicketProvider {
	readonly id: ProviderId;
	readonly displayName: string;
	fetchRecentActivity(options?: FetchTicketsOptions): Promise<Ticket[]>;
	fetchAssignedTickets(options?: FetchTicketsOptions): Promise<Ticket[]>;
}

export interface StandupPreparationContext {
	readonly now: Date;
	readonly workspaceFolders: string[];
	readonly providerIds: ProviderId[];
}

export interface StandupPreparationResult {
	readonly draft: StandupDraft;
	readonly availableTickets: Ticket[];
}
