# The CMS

The site content is in [EmDash](https://docs.emdashcms.com), a CMS that runs in the same Worker as the site.
An editor opens `/_emdash/admin`, changes an entry and presses Publish. The site shows the change on the next page load. No deploy is necessary.

## What an editor can change

| Name in the admin | Where it shows |
| --- | --- |
| Homepage slides | The slideshow at the top of the home page |
| Key highlights | "Key Highlights/Alerts" on the home page |
| Announcements | The announcements list on the home page |
| Past events | The events row on the home page, and `/events/<slug>` |
| Resources | `/resources` and `/resources/<slug>`. The reports also show on the home page |
| Speakers and team | `/d4n-speakers` |
| Calendar | `/calendar`, the home page list and the calendar feeds |

The other texts of the site stay in the code: `src/i18n/`, `src/data/` and the components.

## Rules for an editor

- An entry has one version for each language. An empty Nepali field shows the English text.
- Add, change or remove a photo, a file or a link in the English version. The Nepali page follows it. To translate the words of a new one, add the same photo, file or link to the Nepali version.
- An event, an announcement and a calendar entry need real dates, or the site leaves them out. In the calendar, the end date is not before the start date. Give both times or no time.
- The Slug is the address of the page. Use letters, numbers and hyphens only. Do not change the slug of a published entry, because old links stop.
- Upload one large photo. The site makes the small sizes.
- Media takes photos (JPEG, PNG, WebP), PDF files and videos (MP4, WebM). It refuses Word, PowerPoint, Excel, CSV, ZIP, SVG and HEIC files. Export a document to PDF first.
- To see a Nepali draft with Preview, publish the English version first.
- Keep these slugs: `reports` (the home page report list), `data-camp` (the Gen-N page) and `d4n-2026-learning-lab` (the event page with the extra blocks).
- A calendar entry with "Dates not final" shows on the site, but it stays out of the calendar feeds.

## If the CMS fails

The site shows the content of `seed/seed.json` when the CMS database is empty or does not answer. `src/server/content.js` does this. The page of an event or resource that is not in the seed shows "This page did not load" until the database answers.
A list that an editor empties on purpose stays empty.

## Work on this computer

```
npm start
```

Open `http://localhost:3000/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` once. It fills a local database with the seed and signs in a test admin. Open it again if the first try says "Dev bypass failed". This address works only in `astro dev`.
The local databases are in `.cloudflare/state/`. Delete that folder to start again.

`seed/seed.json` holds the collections, their fields and the first content. Check it after a change:

```
npx emdash seed seed/seed.json --validate
```

A change to the seed does not change a CMS that is already set up. Change the fields of a live CMS in the admin, then in the seed.

## Go live

The Pages project serves the old site until the last step. Every step before that is safe to repeat.

1. Sign in to the Cloudflare account that holds nutfellowship.com: `npx cf auth login`.
2. Find the id of the D1 database that the Pages project binds as `DB`. It holds the calendar submissions. Without the id, a deploy makes a new empty database.
3. Deploy the Worker. This makes the CMS database and the photo bucket:

   ```
   CALENDAR_DB_ID=<id> npm run deploy
   ```

4. Set the secrets of the Worker. The first five have the same values as in the Pages project.

   | Name | Use |
   | --- | --- |
   | `GROQ_API_KEY` | The chat |
   | `CLERK_PUBLISHABLE_KEY` | Organizer sign-in |
   | `CLERK_SECRET_KEY` | Organizer sign-in |
   | `ADMIN_EMAILS` | The calendar reviewers |
   | `CLERK_ISSUER`, if the Pages project has it | Organizer sign-in |
   | `EMDASH_SITE_URL` | `https://nutfellowship.com`. Set it before the setup, because the sign-in keys of the editors belong to this address |
   | `EMDASH_ENCRYPTION_KEY` | Make it with `npx emdash secrets generate`. Keep a copy outside Cloudflare |

5. Check every page on the `workers.dev` address. The site shows the seed content at this point. The CMS does not open on this address (`src/worker.ts`), so nobody else can start the setup.
6. Remove nutfellowship.com from the Pages project, and add it to the Worker as a custom domain.
7. Open `https://nutfellowship.com/_emdash/admin` at once and complete the setup. **The first person who opens it becomes the admin.** Choose to include the sample content: it is the real site content.
8. Make `www.nutfellowship.com` go to `https://nutfellowship.com` with a Redirect Rule (code 301, keep the path and the query). Remove `www` from the Pages project after that, or it still shows the old site. The `www` DNS record must stay, with the proxy on.
9. Invite the other editors in the admin.

To go back, give both domains to the Pages project again and turn the Redirect Rule off. The Pages project keeps its last build.

## Cost

- EmDash renders pages in the Worker. The Workers Free plan allows 10 ms of CPU time for each request, which can be too short. The Workers Paid plan removes this limit.
- The first request to a new CMS database makes the tables with almost 1,000 database calls. The Free plan stops a request at 1,000.
- D1, R2 and the image sizes have a free allowance that is larger than the use of this site.
