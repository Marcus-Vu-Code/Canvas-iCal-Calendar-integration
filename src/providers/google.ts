import { google } from 'googleapis';
import { CalendarEvent, CalendarProvider, SyncResult } from '../types';

export class GoogleCalendarProvider implements CalendarProvider {
  name = 'Google Calendar';
  private calendar;

  constructor(auth: any) {
    const authClient = google.auth.fromJSON(auth);
    if ('scopes' in authClient) {
       (authClient as any).scopes = ['https://www.googleapis.com/auth/calendar'];
    }
    this.calendar = google.calendar({ version: 'v3', auth: authClient as any });
  }

  async syncEvents(events: CalendarEvent[]): Promise<SyncResult> {
    const result: SyncResult = { providerName: this.name, added: 0, updated: 0, failed: 0, errors: [] };

    for (const event of events) {
      const gcalId = event.id.replace(/[^a-v0-9]/g, '').toLowerCase(); // Google ID restrictions
      const body = {
        summary: event.summary,
        description: event.description,
        location: event.location,
        start: {
          dateTime: event.allDay ? undefined : event.start.toISOString(),
          date: event.allDay ? event.start.toISOString().split('T')[0] : undefined,
        },
        end: {
          dateTime: event.allDay ? undefined : event.end.toISOString(),
          date: event.allDay ? event.end.toISOString().split('T')[0] : undefined,
        },
      };

      try {
        // Try to update first
        await this.calendar.events.update({
          calendarId: 'primary',
          eventId: gcalId,
          requestBody: body,
        });
        result.updated++;
      } catch (error: any) {
        if (error.code === 404) {
          try {
            await this.calendar.events.insert({
              calendarId: 'primary',
              requestBody: { ...body, id: gcalId },
            });
            result.added++;
          } catch (insertError: any) {
            result.failed++;
            result.errors.push(insertError);
          }
        } else {
          result.failed++;
          result.errors.push(error);
        }
      }
    }

    return result;
  }
}
