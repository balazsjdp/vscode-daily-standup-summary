import { ProviderRegistry } from './registry';
import type { TicketProvider, FetchTicketsOptions } from './provider';
import type { Ticket } from '../core/models';

const MOCK_TICKETS: Ticket[] = [
	{
		id: 'mock-1',
		key: 'DEMO-101',
		title: 'Implement standup summary skeleton',
		status: 'done',
		assignee: 'You',
		updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
		source: 'mock',
	},
	{
		id: 'mock-2',
		key: 'DEMO-102',
		title: 'Draft ticket provider contracts',
		status: 'in_progress',
		assignee: 'You',
		updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
		source: 'mock',
	},
	{
		id: 'mock-3',
		key: 'DEMO-103',
		title: 'Plan integration tests harness',
		status: 'todo',
		assignee: 'You',
		updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
		source: 'mock',
	},
];

class MockTicketProvider implements TicketProvider {
	readonly id = 'mock';
	readonly displayName = 'Mock Data';

	async fetchRecentActivity(_options?: FetchTicketsOptions): Promise<Ticket[]> {
		return MOCK_TICKETS.filter((ticket) => ticket.status === 'done');
	}

	async fetchAssignedTickets(_options?: FetchTicketsOptions): Promise<Ticket[]> {
		return MOCK_TICKETS.filter((ticket) => ticket.status !== 'done');
	}
}

export function registerMockProvider(registry: ProviderRegistry) {
	registry.register(new MockTicketProvider());
}
