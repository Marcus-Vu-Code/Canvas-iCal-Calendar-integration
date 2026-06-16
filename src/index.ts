import { syncICalToProviders } from './sync';
import { GoogleCalendarProvider } from './providers/google';
import { NotionCalendarProvider } from './providers/notion';
import { OutlookCalendarProvider } from './providers/outlook';
import { AppleCalendarProvider } from './providers/apple';

async function main() {
  const icalUrl = process.env.ICAL_URL;
  if (!icalUrl) {
    console.error('Please provide ICAL_URL environment variable.');
    return;
  }

  const providers = [];

  if (process.env.GOOGLE_AUTH_JSON) {
    const auth = JSON.parse(process.env.GOOGLE_AUTH_JSON);
    providers.push(new GoogleCalendarProvider(auth));
  }

  if (process.env.NOTION_API_KEY && process.env.NOTION_DATABASE_ID) {
    providers.push(new NotionCalendarProvider(process.env.NOTION_API_KEY, process.env.NOTION_DATABASE_ID));
  }

  if (process.env.OUTLOOK_TOKEN) {
    providers.push(new OutlookCalendarProvider(process.env.OUTLOOK_TOKEN));
  }

  if (process.env.APPLE_CALDAV_URL && process.env.APPLE_USERNAME && process.env.APPLE_PASSWORD) {
    providers.push(new AppleCalendarProvider(
      process.env.APPLE_CALDAV_URL,
      process.env.APPLE_USERNAME,
      process.env.APPLE_PASSWORD
    ));
  }

  if (providers.length === 0) {
    console.warn('No providers configured. Set appropriate environment variables.');
  }

  await syncICalToProviders(icalUrl, providers);
}

if (require.main === module) {
  main().catch(console.error);
}
