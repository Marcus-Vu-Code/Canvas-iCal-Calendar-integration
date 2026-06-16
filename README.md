# iCal Sync Pro

An application to automatically sync iCal feeds to Google Calendar, Outlook, Notion, and Apple Calendar.

## Features
- Parse iCal feeds from URLs.
- Sync events to Google Calendar.
- Sync events to Microsoft Outlook.
- Sync events to Notion databases.
- Sync events to Apple Calendar via CalDAV.
- Robust de-duplication and updates using event UIDs.

## Installation

```bash
npm install
```

## Configuration

Set the following environment variables (e.g., in a `.env` file):

- `ICAL_URL`: The URL of your iCal feed.

### Google Calendar
- `GOOGLE_AUTH_JSON`: The JSON content of your Google Service Account or OAuth credentials.

### Notion
- `NOTION_API_KEY`: Your Notion Integration token.
- `NOTION_DATABASE_ID`: The ID of the Notion database. The database must have 'Title' (title), 'Date' (date), 'Description' (rich_text), 'Location' (rich_text), and 'UID' (rich_text) properties.

### Microsoft Outlook
- `OUTLOOK_TOKEN`: A valid Microsoft Graph API access token.

### Apple Calendar
- `APPLE_CALDAV_URL`: Your iCloud/Apple CalDAV server URL (e.g., `https://caldav.icloud.com/<DSID>/calendars/home/`).
- `APPLE_USERNAME`: Your Apple ID.
- `APPLE_PASSWORD`: An app-specific password.

## Running the Sync

To run the synchronization:

```bash
export ICAL_URL="https://example.com/calendar.ics"
# Set other variables...
npx ts-node --compiler-options '{"module": "commonjs"}' src/index.ts
```

## Testing

To run the mock sync test:

```bash
npx ts-node --compiler-options '{"module": "commonjs"}' src/test_sync.ts
```
