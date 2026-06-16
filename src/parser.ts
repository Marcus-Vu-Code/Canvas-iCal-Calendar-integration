import ICAL from 'ical.js';
import axios from 'axios';
import { CalendarEvent } from './types';

export async function fetchAndParseICal(url: string): Promise<CalendarEvent[]> {
  const response = await axios.get(url);
  const text = response.data;
  const jcalData = ICAL.parse(text);
  const vcalendar = new ICAL.Component(jcalData);
  const vevents = vcalendar.getAllSubcomponents('vevent');

  return vevents.map((vevent) => {
    const event = new ICAL.Event(vevent);
    return {
      id: event.uid,
      summary: event.summary,
      description: event.description,
      location: event.location,
      start: event.startDate.toJSDate(),
      end: event.endDate.toJSDate(),
      allDay: event.startDate.isDate,
    };
  });
}
