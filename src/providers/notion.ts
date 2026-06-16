import { Client } from '@notionhq/client';
import { CalendarEvent, CalendarProvider, SyncResult } from '../types';

export class NotionCalendarProvider implements CalendarProvider {
  name = 'Notion';
  private notion: any;
  private databaseId: string;

  constructor(apiKey: string, databaseId: string) {
    this.notion = new Client({ auth: apiKey });
    this.databaseId = databaseId;
  }

  async syncEvents(events: CalendarEvent[]): Promise<SyncResult> {
    const result: SyncResult = { providerName: this.name, added: 0, updated: 0, failed: 0, errors: [] };

    for (const event of events) {
      try {
        // Search for existing page with this UID
        const existingPages = await this.notion.databases.query({
          database_id: this.databaseId,
          filter: {
            property: 'UID',
            rich_text: {
              equals: event.id,
            },
          },
        });

        const properties: any = {
          Title: {
            title: [{ text: { content: event.summary } }],
          },
          Date: {
            date: {
              start: event.start.toISOString(),
              end: event.end.toISOString(),
            },
          },
          Description: {
            rich_text: [{ text: { content: event.description || '' } }],
          },
          Location: {
            rich_text: [{ text: { content: event.location || '' } }],
          },
          UID: {
            rich_text: [{ text: { content: event.id } }],
          },
        };

        if (existingPages.results.length > 0) {
          await this.notion.pages.update({
            page_id: existingPages.results[0].id,
            properties,
          });
          result.updated++;
        } else {
          await this.notion.pages.create({
            parent: { database_id: this.databaseId },
            properties,
          });
          result.added++;
        }
      } catch (error: any) {
        result.failed++;
        result.errors.push(error);
      }
    }

    return result;
  }
}
