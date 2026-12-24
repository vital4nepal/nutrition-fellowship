# Architecture

## Overview

The site is an Astro app on a Cloudflare Worker. The Worker renders each page, and React runs the interactive parts in the browser.
The slides, events, resources, speakers, highlights, announcements and calendar entries come from EmDash, the CMS in the same Worker; see [cms.md](cms.md).

- `src/pages/` holds one file for each address. `src/pages/api/` holds the API addresses, and `src/server/` holds their code.
- `src/server/content.js` reads the CMS. `src/server/shape.js` turns a CMS row into the form the components read.
- `src/middleware.js` reads the language cookie and sets the security headers.
- `src/worker.ts` is the entry of the Worker.
- `astro.config.mjs` holds the build settings. `cloudflare.config.ts` holds the databases, the photo bucket and the schedule.

The Nepali events calendar uses `/api/calendar`, `/api/organizer`, `/api/admin/calendar` and its own D1 database; see [calendar.md](calendar.md). `src/server/chat.js` serves `/api/chat` for the chat. Its facts and sources are in `src/server/knowledge.js` and `src/data/ndhs.js`. `knowledgeFor` reads the conversation and sends only the facts of the topics it names (child growth, child anemia, women's anemia, policies, and the Nutrition Dashboard when the question names it, about 270 tokens), plus a short headline list. The Groq key allows 8,000 tokens per minute and the whole fact list is about 3,500, so one prompt stays near 1,500. The reply names the charts to draw with `[chart:ID]` lines, which the function returns as `charts`. The function answers with lines of JSON: `step` lines while it works (finding the facts, writing, checking every number), then one line with `reply`, `charts` and `followups`, or `error`. `followupsFor` in `src/server/knowledge.js` picks up to three next questions in code, with no model call: one on the same topic, one on another topic and one on policy, never one the visitor already asked. Before it sends a reply, it checks that every number in the reply appears in the facts it gave the model, in the visitor's words or in the rules. On a mismatch it asks the model once more, then drops the lines that still hold an unverified number.

```
Browser -> Cloudflare Worker -> static files (public/ and the built scripts)
                             -> pages, /sitemap.xml -> CMS_DB (EmDash content)
                             -> /_emdash/admin (the CMS) -> CMS_DB, MEDIA (R2 photos)
                             -> /api/calendar, /api/organizer, /api/admin/calendar -> DB (submissions), Clerk
                             -> /api/chat -> Groq API
        -> Web3Forms (contact form POST)
        -> tile.openstreetmap.org (map tiles, chapter pages only)
```

## Routing

Each file in `src/pages/` is one address, and it loads only its own scripts.

- `/` renders `HomePage`: the hero slideshow, About, the survey cards, D4N,
  the initiatives, the Join band, the document list, Events, the updates block and Thoughts.
- `/initiatives/:id` renders `InitiativePage`. `/chapters/:id` renders `ChapterPage`.
- `ChapterPage` loads `ChapterMap` with `React.lazy`. Leaflet and the border data are in that chunk, so the page text shows before the map.
- `/d4n-speakers` renders `SpeakersPage`. The D4N section links to it with "Our speakers", beside the Register button.
- `/resources` renders `ResourcesPage`. `/resources/:id` renders `ResourcePage` and `/events/:id` renders `EventPage`. Both are in `ContentPage.jsx`.
- The files from Google Drive live in `public/resources/`. The two report PDFs live in `public/document_pdfs/`. No link on the site opens a Drive folder as the main action.
- `/nutrition-dashboard/*` renders the Nutrition Dashboard from `src/dashboard/`. It has its own React Router and it runs only in the browser. See "Nutrition Dashboard" below.
- `src/pages/[soon].astro` renders `ComingSoon` for five old inner pages. Every unknown address answers 404 with `NotFound`.
- An event or resource that is not in the seed answers 500 with `ServerError` while the CMS database does not answer, so search engines keep the page.

## Language

- The cookie `calendar-mode` holds the choice: `ad` is English and `bs` is Nepali. The server sends the page in that language.
- The switch in the header sets the cookie and changes the page at once, without a reload.
- `src/server/request.js` keeps the language of each request apart, because one Worker renders many requests at the same time.
- The fixed texts are in `src/i18n/`. A CMS entry has a Nepali version, and `localize(entry)` picks the text.
- The CMS links a Nepali version as `/ne/events/<slug>` or `/ne/resources/<slug>`. `src/middleware.js` sets the language to Nepali and sends the visitor to the page without `/ne`. A preview link stays on `/ne`; `astro.config.mjs` adds those two addresses.

## Scroll and navigation

- Each page is its own document, so the browser handles hash links, Back and Forward.
- The dashboard changes page without a page load. `usePageStart` in `src/dashboard/index.jsx` moves the scroll and the focus there.
- `Navbar` marks the current section with an `IntersectionObserver`. The Country Chapters item is a dropdown.

## Page head

- `src/layouts/Layout.astro` writes the title, the description, the canonical link and the share tags. A crawler that does not run JavaScript sees them.
- `src/data/pageMeta.js` holds the title and description of each fixed page. An event or a resource uses its CMS entry.
- `useDocumentTitle(page, description)` in `src/components/ui.jsx` changes them when the visitor switches the language, and inside the dashboard.
- `src/pages/sitemap.xml.js` lists the pages of `pageMeta.js` and every published event and resource. `public/robots.txt` links to it.
- `public/manifest.json` and `public/apple-touch-icon.png` (180 px, on the paper color) are the app icons.
- While `maintenance` is true, the layout adds a `robots` `noindex` meta.

## Styles

- Tailwind with a fixed palette and no border radius, set in `tailwind.config.js`.
- Global rules and scroll animations are in `src/index.css`. Fonts load from Fontsource in `src/layouts/Layout.astro`. `postcss.config.js` runs Tailwind on the site styles only, because the EmDash admin brings its own finished styles. Card and menu animations are in `tailwind.config.js`.
- Sections fade in on scroll with CSS `animation-timeline: view()`. A browser without support shows them
  without the animation.
- `prefers-reduced-motion` turns every animation off.

## Nutrition Dashboard

- The dashboard is a port of the `nutrition-dashboard-vision` app. It lives in `src/dashboard/`, in plain JavaScript, and it has its own routes, data and providers.
- `src/dashboard/index.jsx` is the entry. A new route also needs a line in `src/data/pageMeta.js`, or its address answers 404. Each page is a lazy chunk of its own. xlsx and jspdf load when a visitor clicks a button that needs them. The entry wraps the pages in `DataProvider` and the toaster, and it routes `output`, `impact`, `about`, `profile`, `chat`, `data-import`, `technical-specs` and `n4g-dashboard` under `/nutrition-dashboard`. Every link uses `dashboardPath` from `src/dashboard/lib/paths.js`.
- The site header and footer surround the dashboard. The site header is the main navigation. `components/layout/SubNav.jsx` is the only local navigation: a sticky bar under the site header (`top` is `--nf-header-h`) with "Nutrition Dashboard" on the left and short page names on the right, with `aria-current="page"` on the current link. On a phone the current page name is a button (`aria-expanded`, `aria-controls`) that opens the page list. Escape and a chosen link close it. The dashboard has no brand or logo of its own.
- `PageWrapper` uses the same width and side padding as the site header, so the dashboard lines up with it.
- The dashboard uses the site look: paper background, `surface` cards with a thin `line` border, serif headings, square corners, no shadow, no text under 15px, and 44px touch targets.
- The Profile page maps are inline SVG, not Leaflet. `components/maps/NepalMap.jsx` draws the province outlines in `data/nepalProvinces.js` (about 14 KB, in the dashboard chunk only) and places the dots of `data/nepalCities.js`. There are no tiles and no network request, so the maps work offline. The city list under each map is the text twin.
- Imported data lives in `DataProvider` state. It resets when the visitor leaves `/nutrition-dashboard`.
- Styles never cross over:
  - The dashboard has its own Tailwind config, `tailwind.dashboard.config.js`, with the `important: '.nf-dashboard'` selector and no preflight. `src/dashboard/styles/dashboard.css` loads it with `@config`.
  - The entry renders everything inside `<div class="nf-dashboard">`. The base color, the border color and the heading rule are all scoped to that class.
  - The tokens in `tailwind.dashboard.config.js` copy `tailwind.config.js`. Change both files together.
  - `tailwind.config.js` skips `src/dashboard/**`, so the site stylesheet never holds dashboard classes.
  - A Radix portal must render inside the wrapper. `lib/portal.js` gives `SelectContent` the wrapper as its container.
- The only unscoped rule in the dashboard CSS is the block of `--tw-*` defaults. Their values match the site defaults.
- `useDocumentTitle` from `src/components/ui.jsx` sets the page title through `usePageTitle`.

## Images

- A photo that an editor uploads goes to R2. Its small sizes come from Cloudflare Images on the first visit (`resizer` in `src/server/content.js`). The rules below are for the photos in `public/`.
- Site photos (`hero/`, `resources/`, `speakers/`, `Recentevents/thumbs/`, the D4N flyer) are WebP files, at quality 80. Logos, partner logos, initiative images and the `og-image.jpg` stay as PNG or JPG.
- Hero photos have a 1600px file and an `-800` file. Collage tiles have a 1000px file and a `-500` file.
  `srcSet` and `sizes` pick the smaller file on phones.
- A resource photo has a 1400px file, an `-800` file, and in `thumbs/` a 480px file.
  An event card photo in `Recentevents/thumbs/` has a 960px file and a `-640` file. The Dr. RP Bichha
  highlight and the Technology in Nutrition initiative have a `-128` square crop.
- A `sizes` value must match the real slot width. Measure the slot at 390, 768, 1024 and 1280px before you change it.
- The page logo is `public/nf-logo-128.png`. `public/nf-logo.png` stays for the touch icon and outside links.
  The favicon is `public/nf-favicon.png`.
- The social marks are inline SVG in `src/data/site.js`. The site loads no icon font and no icon library besides Lucide.
- The first photo of a folder page and the first card of `/resources` load at high priority.

## External services

| Service | Use | Where |
| --- | --- | --- |
| Cloudflare Workers, D1, R2, Images | Hosting, databases and photos | `cloudflare.config.ts`. The old site is the Pages project `nut-fellowship` |
| Clerk | Sign-in of calendar organizers and reviewers | `src/server/clerk.js`, `src/calendar/Organizer.jsx` |
| Web3Forms | Contact form and Join form | `src/components/Thoughts.jsx` (public client key) |
| Groq API | Chat answers | `src/server/chat.js`. The secret `GROQ_API_KEY` is set in the Worker, never in the code. Without it the chat shows "not available" |
| IFPRI | D4N registration | `d4n.registerHref` in `src/data/site.js` |
| OpenStreetMap | Map tiles from `tile.openstreetmap.org`, no key | `src/components/ChapterMap.jsx` |

The OpenStreetMap tile policy applies: keep the credit on the map, send a `Referer` header and do not download tiles in bulk.
A Content Security Policy must allow `img-src https://tile.openstreetmap.org` for the tiles.
