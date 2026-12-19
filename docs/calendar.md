# Nepali events calendar

The homepage lists up to three upcoming published programs. The calendar at
`/calendar` uses Nepal time and includes selected holidays. Existing recap URLs stay intact.
Organizers sign in at `/calendar/submit` via Clerk to submit programs and track their review.
Reviewers sign in at `/admin/calendar` with an allowlisted Clerk account.

## Deployment

1. Create a Cloudflare D1 database and apply [the initial schema](../migrations/0001_calendar.sql)
   once, for example with `npx wrangler d1 execute NAME --remote --file migrations/0001_calendar.sql`.
   Bind it to Pages Functions as `DB`.
2. Create a Clerk application (enable Email verification code, and optionally Google sign-in).
   Set these Pages environment variables:
   - `CLERK_PUBLISHABLE_KEY` (plain text)
   - `CLERK_SECRET_KEY` (encrypted secret)
   - `ADMIN_EMAILS` (comma-separated reviewer email addresses, e.g. `you@example.org,sir@example.org`)
   Alternatively, set `{"role": "admin"}` in a user's Clerk `public_metadata`.
3. Deploy the Pages build and functions together. Keep the public calendar API accessible
   without login or browser challenges. Do not cache organizer or admin responses.
   Submit a test program, verify it stays private until approved at `/admin/calendar`, and check
   cancellation before sharing the site.

## Review

Email verification proves mailbox control. Confirm the claimed organization, dates, link
destination and public text before approval. Never enter private contact details in public fields.
Reject with feedback to request corrections. A revision leaves the previous approved version
public until approved. Cancellation is final and issues a cancellation for the last published version.
Only the latest reviewer and decision are stored. To remove private data, an operator can delete
the corresponding organizer's sessions and challenges in D1 and redact their email in programs.
Expired sessions and codes are unusable immediately and cleaned up on subsequent code requests.

## Calendar sharing

Open **Add to calendar** on a public program or holiday to launch a Google Calendar
draft or download one iCalendar file. Confirm the save in your calendar app. A saved copy
does not follow later changes. Planning windows are labeled and exported as tentative,
free time in iCalendar.

To follow schedule changes, expand **Subscribe to the calendar** on `/calendar`.
Choose one feed and open it in Google Calendar or a calendar app. For manual setup,
copy the address into Google Calendar on desktop via
[Other calendars → From URL](https://support.google.com/calendar/answer/37100?hl=en).

- `/api/calendar?feed=events` includes published programs and cancellation records.
- `/api/calendar?feed=all` adds major Nepali holidays.

Google controls refresh timing. The website shows current decisions on reload. All-day entries
use civil dates, while timed entries convert Nepal time to UTC for subscriber-local display.

## Annual maintenance

The BS picker covers 2082 to 2089. Future dates are provisional. Update
[holidays.js](../src/calendar/holidays.js) annually and adjust the year notices in Calendar.js
and Organizer.js. Check month boundaries when updating the pinned converter.
The selected 2083 dates use the [Ministry of Home Affairs Gazette](https://fwrao.moha.gov.np/assets/2/२०८३_सालको_सार्वजनिक_विदा_%2867_11_18%29.pdf/file)
and [Nepal Rastra Bank's 2083 holiday list](https://www.nrb.org.np/contents/uploads/2026/03/Holiday-List-2083-English.pdf).
Holidays dependent on later announcements require a confirmed date before inclusion.

## Local checks

Use Node 24+ for `node --test tests/calendar.mjs`. The tests use in-memory SQLite,
signed test tokens and mocked external providers. Run `npm run build` and
`npx wrangler pages functions build --outdir /tmp/nfn-functions` to verify both bundles.
For integration testing, apply the schema with `npx wrangler d1 execute DB --local --file migrations/0001_calendar.sql`
and use `npx wrangler pages dev build --d1 DB` with development values in ignored
`.dev.vars`. Plain Vite serves the frontend only. Admin actions always require a valid Access JWT.
