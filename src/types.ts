export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: Date;
  end: Date;
  allDay?: boolean;
}

export interface SyncResult {
  providerName: string;
  added: number;
  updated: number;
  failed: number;
  errors: Error[];
}

export interface CalendarProvider {
  name: string;
  syncEvents(events: CalendarEvent[]): Promise<SyncResult>;
}
