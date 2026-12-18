# Nepali events calendar

The homepage lists up to three upcoming published programs. The calendar at
`/calendar` uses Nepal time and includes selected holidays. Existing recap URLs stay intact.
Organizers sign in at `/calendar/submit`. They can edit their own submissions and see feedback.
Reviewers open `/admin/calendar` directly through Cloudflare Access.

## Deployment

1. Create a Cloudflare D1 database and apply [the initial schema](../migrations/0001_calendar.sql)
   once, for example with `npx wrangler d1 execute NAME --remote --file migrations/0001_calendar.sql`.
   Bind it to Pages Functions as `DB`. Use separate data and credentials for previews.
2. Create a managed Turnstile widget restricted to the site hostname. Set the Pages runtime
   variable `TURNSTILE_SITE_KEY` and encrypted secret `TURNSTILE_SECRET`.
3. Verify a sending domain in Resend. Set `MAIL_FROM` to an address on that domain and
   store a sending-only key as the secret `RESEND_API_KEY`. Generate a separate random
   `OTP_SECRET` with `openssl rand -hex 32` and store it as a secret. Rotating it signs everyone out.
4. Create a Cloudflare Access self-hosted application covering both `/admin/calendar`
   and `/api/admin/calendar` including trailing slashes. Use the same application audience
   for both paths. Allow only designated reviewers. Set `ACCESS_ISSUER` to the team
   origin such as `https://your-team.cloudflareaccess.com` without a trailing slash
   and `ACCESS_AUD` to the application audience tag. Missing or invalid JWTs fail closed.
   See [Cloudflare token validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/).
5. Deploy the Pages build and functions together. Keep the public calendar API accessible
   without login or browser challenges. Do not cache organizer or admin responses.
   Test a real delivery, submit a test program, and check it stays private until approved.
   Check cancellation and signed-out access from a second browser before sharing the feed.

## Review

Email verification proves mailbox control. Confirm the claimed organization, dates, link
destination and public text before approval. Never enter private contact details in public fields.
Reject with feedback to request corrections. A revision leaves the previous approved version
public until approved. Cancellation is final and issues a cancellation for the last published version.
Only the latest reviewer and decision are stored. To remove private data, an operator can delete
the corresponding organizer's sessions and challenges in D1 and redact their email in programs.
Expired sessions and codes are unusable immediately and cleaned up on subsequent code requests.

## Calendar sharing

Copy either address from the website into Google Calendar on desktop via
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
