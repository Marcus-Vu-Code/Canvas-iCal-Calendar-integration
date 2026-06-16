import { CalendarEvent, CalendarProvider, SyncResult } from './types';

// Mock Provider with state to test de-duplication
class MockProvider implements CalendarProvider {
  name: string;
  eventsStore: Map<string, CalendarEvent> = new Map();

  constructor(name: string) {
    this.name = name;
  }
  async syncEvents(events: CalendarEvent[]): Promise<SyncResult> {
    console.log(`[Mock ${this.name}] Syncing ${events.length} events...`);
    let added = 0;
    let updated = 0;

    for (const event of events) {
      if (this.eventsStore.has(event.id)) {
        updated++;
      } else {
        added++;
      }
      this.eventsStore.set(event.id, event);
    }

    return {
      providerName: this.name,
      added,
      updated,
      failed: 0,
      errors: []
    };
  }
}

async function runTest() {
  const mockEvents: CalendarEvent[] = [
    {
      id: 'event-1',
      summary: 'Test Event 1',
      description: 'Description 1',
      start: new Date(),
      end: new Date(Date.now() + 3600000),
    }
  ];

  const provider = new MockProvider('Sync Test Provider');

  console.log('--- Phase 1: First Sync (Add) ---');
  let result = await provider.syncEvents(mockEvents);
  console.log(`Result: Added ${result.added}, Updated ${result.updated}`);
  if (result.added !== 1 || result.updated !== 0) throw new Error('First sync failed');

  console.log('--- Phase 2: Second Sync (Update/Skip) ---');
  // Change summary
  mockEvents[0].summary = 'Updated Event 1';
  result = await provider.syncEvents(mockEvents);
  console.log(`Result: Added ${result.added}, Updated ${result.updated}`);
  if (result.added !== 0 || result.updated !== 1) throw new Error('Second sync failed to update');

  console.log('--- Phase 3: Mixed Sync ---');
  mockEvents.push({
      id: 'event-2',
      summary: 'Test Event 2',
      start: new Date(),
      end: new Date(),
  });
  result = await provider.syncEvents(mockEvents);
  console.log(`Result: Added ${result.added}, Updated ${result.updated}`);
  if (result.added !== 1 || result.updated !== 1) throw new Error('Mixed sync failed');

  console.log('Mock sync test passed!');
}

runTest().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
