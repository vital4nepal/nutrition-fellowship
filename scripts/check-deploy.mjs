// Usage: node scripts/check-deploy.mjs (the first step of `npm run deploy`).
// Stops a deploy that would give the calendar a new empty database. See docs/cms.md.
if (!process.env.CALENDAR_DB_ID) {
    console.error('Set CALENDAR_DB_ID to the id of the D1 database that holds the calendar submissions, then deploy again.');
    process.exit(1);
}
