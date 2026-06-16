import { fetchAndParseICal } from './parser';
import { CalendarProvider, SyncResult } from './types';

export async function syncICalToProviders(
  icalUrl: string,
  providers: CalendarProvider[]
): Promise<SyncResult[]> {
  console.log(`Fetching events from: ${icalUrl}`);
  const events = await fetchAndParseICal(icalUrl);
  console.log(`Found ${events.length} events.`);

  const results: SyncResult[] = [];

  for (const provider of providers) {
    console.log(`Syncing to ${provider.name}...`);
    try {
      const result = await provider.syncEvents(events);
      results.push(result);
      console.log(`Finished syncing to ${provider.name}: Added ${result.added}, Updated ${result.updated}, Failed ${result.failed}`);
    } catch (error: any) {
      console.error(`Fatal error syncing to ${provider.name}:`, error.message);
      results.push({
        providerName: provider.name,
        added: 0,
        updated: 0,
        failed: events.length,
        errors: [error]
      });
    }
  }

  return results;
}
