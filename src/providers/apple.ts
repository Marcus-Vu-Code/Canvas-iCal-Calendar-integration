import { CalendarEvent, CalendarProvider, SyncResult } from '../types';
import axios from 'axios';

export class AppleCalendarProvider implements CalendarProvider {
  name = 'Apple Calendar';
  private caldavUrl: string;
  private auth: string;

  constructor(caldavUrl: string, username: string, appSpecificPassword: string) {
    this.caldavUrl = caldavUrl;
    this.auth = Buffer.from(`${username}:${appSpecificPassword}`).toString('base64');
  }

  private escapeICS(str: string): string {
    return str.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
  }

  async syncEvents(events: CalendarEvent[]): Promise<SyncResult> {
    const result: SyncResult = { providerName: this.name, added: 0, updated: 0, failed: 0, errors: [] };

    for (const event of events) {
      try {
        const ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//iCal Sync Pro//EN',
          'BEGIN:VEVENT',
          `UID:${event.id}`,
          `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
          `DTSTART:${event.start.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
          `DTEND:${event.end.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
          `SUMMARY:${this.escapeICS(event.summary)}`,
          `DESCRIPTION:${this.escapeICS(event.description || '')}`,
          `LOCATION:${this.escapeICS(event.location || '')}`,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        const url = `${this.caldavUrl}/${event.id}.ics`;

        // CalDAV PUT will create or overwrite (update)
        const response = await axios.put(url, ics, {
          headers: {
            'Authorization': `Basic ${this.auth}`,
            'Content-Type': 'text/calendar; charset=utf-8',
          },
          validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
        });

        if (response.status === 201) {
            result.added++;
        } else {
            result.updated++; // 204 No Content usually means update
        }
      } catch (error: any) {
        result.failed++;
        result.errors.push(error);
      }
    }

    return result;
  }
}
