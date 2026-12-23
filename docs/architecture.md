# Architecture

## Overview

The site is a single-page React app built with Vite. There is no database.
Cloudflare Pages serves the static `build/` folder. The Nepali events calendar uses three more Pages Functions (`/api/calendar`, `/api/organizer`, `/api/admin/calendar`) and a D1 database; see [calendar.md](calendar.md). The Pages Function `functions/api/chat.js` serves `/api/chat` for the chat. Its facts and sources are in `functions/_knowledge.js` and `src/data/ndhs.js`. `knowledgeFor` reads the conversation and sends only the facts of the topics it names (child growth, child anemia, women's anemia, policies, and the Nutrition Dashboard when the question names it, about 270 tokens), plus a short headline list. The Groq key allows 8,000 tokens per minute and the whole fact list is about 3,500, so one prompt stays near 1,500. The reply names the charts to draw with `[chart:ID]` lines, which the function returns as `charts`. The function answers with lines of JSON: `step` lines while it works (finding the facts, writing, checking every number), then one line with `reply`, `charts` and `followups`, or `error`. `followupsFor` in `functions/_knowledge.js` picks up to three next questions in code, with no model call: one on the same topic, one on another topic and one on policy, never one the visitor already asked. Before it sends a reply, it checks that every number in the reply appears in the facts it gave the model, in the visitor's words or in the rules. On a mismatch it asks the model once more, then drops the lines that still hold an unverified number.

```
Browser -> Cloudflare (DNS, CDN) -> Cloudflare Pages (build/ from main)
                                  -> /api/chat (Pages Function) -> Groq API (chat)
                                  -> Web3Forms (contact form POST)
                                  -> tile.openstreetmap.org (map tiles, chapter pages only)
```

## Routing

`src/App.js` defines the routes with React Router `BrowserRouter`.

- `/` renders the home page sections in order: the hero slideshow, About, the survey cards, D4N,
  the initiatives, the document list, Events, the updates block, the Join band and Thoughts. Most of them are in `App.js`.
- `/initiatives/:id` renders `InitiativePage`. `/chapters/:id` renders `ChapterPage`.
- `ChapterPage` loads `ChapterMap` with `React.lazy`. Leaflet and the border data are in that chunk, so the home page does not load them.
- `/d4n-speakers` renders `SpeakersPage`. The D4N section links to it with "Our speakers", beside the Register button.
- `/resources` renders `ResourcesPage`. `/resources/:id` renders `ResourcePage` and `/events/:id` renders `EventPage`. Both are in `ContentPage.js`.
- The files from Google Drive live in `public/resources/`. The two report PDFs live in `public/document_pdfs/`. No link on the site opens a Drive folder as the main action.
- `/nutrition-dashboard/*` renders the Nutrition Dashboard from `src/dashboard/`. `App.js` loads it with `React.lazy`, so recharts, xlsx and jspdf stay out of the main bundle. See "Nutrition Dashboard" below.
- Five old inner pages render `ComingSoon`. Every unknown address renders `NotFound`.

Cloudflare Pages returns `index.html` for unknown paths, so a direct visit to a route works.

`App.js` loads every page except the home page with `React.lazy`. Each page is its own script file, and its data file loads with it when no other page uses that file.
A single `Suspense` wraps `Routes`. Its fallback is one empty `main` that is one screen tall, so the footer does not jump.
`Chatbot` also loads with `React.lazy`, after the page, so its code and the chart data stay out of the main script.

## Scroll and navigation

- `ScrollToHash` lands a hash link such as `/#d4n` on its section after render. It saves the scroll position
  for Back and Forward.
- `Navbar` marks the current section with an `IntersectionObserver`. The Country Chapters item is a dropdown.
- The header links use `Link`, so a page opens without a reload and the chat keeps its messages. On the home page a
  section link is a plain anchor, because the browser then fires `hashchange`.

## Page head

- `index.html` (repo root) holds the title, the description and the canonical link of the home page.
- `useDocumentTitle(page, description)` in `src/components/ui.js` sets the tab title, the description
  and the canonical link of a route. The cleanup puts the home values back.
- The 404 page passes no description, so it keeps the home description and canonical link.
- `npm run build` runs `scripts/gen-redirects.mjs` after Vite. It copies `index.html` to `build/404.html` and adds one `<route> / 200` line (plus the trailing-slash form) to `build/_redirects` for each route in `src/App.js`. Pages then answers 404 for an unknown address. A new route in `App.js` needs no other change. An unknown id under a known route, such as `/resources/xyz`, still answers 200.
- A crawler that does not run JavaScript sees the home head on every route.
- `public/sitemap.xml` is a list kept by hand. Add a line when a page for an event, a resource, an
  initiative or a chapter is new. `public/robots.txt` links to it.
- `public/manifest.json` and `public/apple-touch-icon.png` (180 px, on the paper color) are the app icons.
- While `maintenance` is true, `Maintenance` in `App.js` adds a `robots` `noindex` meta.

## Styles

- Tailwind with a fixed palette and no border radius, set in `tailwind.config.js`.
- Global rules and scroll animations are in `src/index.css`. Fonts load from Fontsource in `src/index.js`. Card and menu animations are in `tailwind.config.js`.
- Sections fade in on scroll with CSS `animation-timeline: view()`. A browser without support shows them
  without the animation.
- `prefers-reduced-motion` turns every animation off.

## Nutrition Dashboard

- The dashboard is a port of the `nutrition-dashboard-vision` app. It lives in `src/dashboard/`, in plain JavaScript, and it has its own routes, data and providers.
- `src/dashboard/index.js` is the lazy entry. Each page is a lazy chunk of its own. xlsx and jspdf load when a visitor clicks a button that needs them. The entry wraps the pages in `DataProvider` and the toaster, and it routes `output`, `impact`, `about`, `profile`, `chat`, `data-import`, `technical-specs` and `n4g-dashboard` under `/nutrition-dashboard`. Every link uses `dashboardPath` from `src/dashboard/lib/paths.js`.
- The site header and footer surround the dashboard. The site header is the main navigation. `components/layout/SubNav.js` is the only local navigation: a sticky bar under the site header (`top` is `--nf-header-h`) with "Nutrition Dashboard" on the left and short page names on the right, with `aria-current="page"` on the current link. On a phone the current page name is a button (`aria-expanded`, `aria-controls`) that opens the page list. Escape and a chosen link close it. The dashboard has no brand or logo of its own.
- `PageWrapper` uses the same width and side padding as the site header, so the dashboard lines up with it.
- The dashboard uses the site look: paper background, `surface` cards with a thin `line` border, serif headings, square corners, no shadow, no text under 15px, and 44px touch targets.
- The Profile page maps are inline SVG, not Leaflet. `components/maps/NepalMap.js` draws the province outlines in `data/nepalProvinces.js` (about 14 KB, in the dashboard chunk only) and places the dots of `data/nepalCities.js`. There are no tiles and no network request, so the maps work offline. The city list under each map is the text twin.
- Imported data lives in `DataProvider` state. It resets when the visitor leaves `/nutrition-dashboard`.
- Styles never cross over:
  - The dashboard has its own Tailwind config, `tailwind.dashboard.config.js`, with the `important: '.nf-dashboard'` selector and no preflight. `src/dashboard/styles/dashboard.css` loads it with `@config`.
  - The entry renders everything inside `<div class="nf-dashboard">`. The base color, the border color and the heading rule are all scoped to that class.
  - The tokens in `tailwind.dashboard.config.js` copy `tailwind.config.js`. Change both files together.
  - `tailwind.config.js` skips `src/dashboard/**`, so the site stylesheet never holds dashboard classes.
  - A Radix portal must render inside the wrapper. `lib/portal.js` gives `SelectContent` the wrapper as its container.
- The only unscoped rule in the dashboard CSS is the block of `--tw-*` defaults. Their values match the site defaults.
- `useDocumentTitle` from `src/components/ui.js` sets the page title through `usePageTitle`, so the title returns to the home value when the visitor leaves.

## Images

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
| Cloudflare Pages | Hosting and previews | Project `nut-fellowship` |
| Web3Forms | Contact form and Join form | `src/components/Thoughts.js` (public client key) |
| Groq API | Chat answers | `functions/api/chat.js`. The secret `GROQ_API_KEY` is set in the Pages project, never in the code. Without it the chat shows "not available" |
| IFPRI | D4N registration | `d4n.registerHref` in `src/data/site.js` |
| OpenStreetMap | Map tiles from `tile.openstreetmap.org`, no key | `src/components/ChapterMap.js` |

The OpenStreetMap tile policy applies: keep the credit on the map, send a `Referer` header and do not download tiles in bulk.
A Content Security Policy must allow `img-src https://tile.openstreetmap.org` for the tiles.
