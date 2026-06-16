import { Client } from '@microsoft/microsoft-graph-client';
import 'isomorphic-fetch';
import { CalendarEvent, CalendarProvider, SyncResult } from '../types';

export class OutlookCalendarProvider implements CalendarProvider {
  name = 'Microsoft Outlook';
  private client: Client;

  constructor(authProvider: any) {
    this.client = Client.init({
      authProvider: (done) => {
        done(null, authProvider); // Assuming authProvider is the token
      },
    });
  }

  async syncEvents(events: CalendarEvent[]): Promise<SyncResult> {
    const result: SyncResult = { providerName: this.name, added: 0, updated: 0, failed: 0, errors: [] };

    for (const event of events) {
      try {
        // Search for existing event by a custom property or UID in subject (simpler for this demo)
        // Ideally use singleValueExtendedProperties to store UID
        const existingEvents = await this.client.api('/me/events')
          .filter(`singleValueExtendedProperties/Any(ep: ep/id eq 'String {00062008-0000-0000-C000-000000000046} Id 0x850E' and ep/value eq '${event.id}')`)
          .get();

        const outlookEvent = {
          subject: event.summary,
          body: {
            contentType: 'HTML',
            content: event.description || '',
          },
          start: {
            dateTime: event.start.toISOString(),
            timeZone: 'UTC',
          },
          end: {
            dateTime: event.end.toISOString(),
            timeZone: 'UTC',
          },
          location: {
            displayName: event.location || '',
          },
          singleValueExtendedProperties: [
            {
              id: 'String {00062008-0000-0000-C000-000000000046} Id 0x850E',
              value: event.id
            }
          ]
        };

        if (existingEvents.value && existingEvents.value.length > 0) {
          await this.client.api(`/me/events/${existingEvents.value[0].id}`).patch(outlookEvent);
          result.updated++;
        } else {
          await this.client.api('/me/events').post(outlookEvent);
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
