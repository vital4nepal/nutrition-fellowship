# Components

All components are in `src/components/`. Each page file in `src/pages/` puts one of them in `src/layouts/Layout.astro`.

- The server renders a component first, then the browser makes it interactive. The first render must give the same result in both places, so do not read `window`, `localStorage` or the screen size in it. Read them in an effect.
- An image can load before the browser script starts. A component that waits for `onLoad` must also check `image.complete` when it mounts.
- A component calls `useLanguage()` and reads a CMS entry through `localize(entry)`, so the language switch changes it at once.

## Layout

| File | What it does |
| --- | --- |
| `layouts/Layout.astro` | The head tags, the header, the footer, the chat and the cookie banner of every page |
| `Header.jsx`, `Footer.jsx` | The sticky header, and the footer with the social links |
| `Maintenance.jsx` | The whole site while `maintenance` in `data/site.js` is true |
| `page.jsx` | `Link` and `usePathname` |
| `Navbar.jsx` | Desktop nav with the Country Chapters dropdown, and the mobile menu |
| `ui.jsx` | Shared parts: `Section`, `SectionTitle`, `SubTitle`, `SiteLink`, `BackLink` (the outlined back button above the title of an inner page), `container`, link classes, `primaryButton` (the one green button fill), `SITE_TITLE`, `useDocumentTitle` (title, description and canonical link of a route) and `prefersReducedMotion` |
| `Chatbot.jsx` | The floating chat button and chat panel on every page. It keeps the messages in `sessionStorage`, so they stay when the visitor opens another page. It posts to `/api/chat`, shows three starter questions, shows the steps that the function reports while it works (`Steps`), types a new answer out and then shows its charts (`Answer`), turns source URLs into links and draws the charts that the function names (`ChatChart`). Under the last answer it shows the next questions the function sends (`Followups`): two on a phone, three from `sm` |
| `data/ndhs.js` | The child growth numbers (stunting, wasting, underweight: NDHS 2022, Table 12 and Figure 6) the child anemia numbers (Table 14) and the women's anemia numbers (Table 15), as one `charts` object. The chat charts and the function prompt both read it. `chartFacts` names the highest and lowest row of each chart for the prompt, plus the gap, the ratio and the mean (or, for a trend, the change from first to last), worked out in code so the model does no arithmetic. Add a number only after you read it in the source |

## Home page sections

`HomePage.jsx` holds the hero slideshow (with `Collage` and `Clip`), the D4N 2026 Learning Lab, the initiatives, the document list and the updates block. The sections with their own state have their own file.

| File | Section |
| --- | --- |
| `About.jsx` | Tabs for Our Vision and Value Proposition, then Our Reach with its four figures |
| `Events.jsx` | Recent events row. It scrolls sideways and each card links to `/events/:id` |
| `EntryList.jsx` | The upcoming events and announcements lists |
| `Thoughts.jsx` | Contact form, sent to Web3Forms. Exports `MessageForm`, the form that `Join.jsx` also uses (fields, id prefix and mail subject are props; a textarea field can have `maxLength` and `placeholder`) |
| `Join.jsx` | `JoinBand`, the "Join Us" band on the home page between Projects and Resources, with a button to `/join`. `JoinForm` is the form: name, email, country, "I am a" and a reason of up to 500 characters with a count, sent to Web3Forms with its own mail subject |
| `SurveyCards.jsx` | The four cards of the Student Pulse Survey. The D4N event page shows them too |
| `Ticker.js` | `useTicker`: the count-up of the figures |

## Pages

| File | Page |
| --- | --- |
| `InitiativePage.jsx` | `/initiatives/:id` |
| `ChapterPage.jsx` | `/chapters/:id`: the chapter name, "Coming soon." and the map. The map frame keeps its height while the map loads |
| `ChapterMap.jsx` | A Leaflet street map of one country: OpenStreetMap tiles, the borders from `chapterBorders.json` and a pin on the capital. The mouse wheel zooms, and a drag on a phone moves the map, only after a click or a tap on the map |
| `ChapterMap.css` | Leaflet controls in the site tokens, and the gray tone of the tiles |
| `SpeakersPage.jsx` | `/d4n-speakers`, "Learning Lab Guest Speakers and Teams": a round photo, name and role for each speaker in the CMS, in two groups (the speakers of Learning Session 1C four to a row, then the team). "Read bio" on a card opens `BioDialog`, a browser `dialog` window with the photo and the full bio. The D4N section of the home page links to it with "Our speakers" |
| `JoinPage.jsx` | `/join`: the join form on its own page. The nav has a "Join Us" link to it |
| `ResourcesPage.jsx` | `/resources`: one card for each entry in `resources` |
| `ContentPage.jsx` | The shared page: carousel, summary, key points, document cards and links. Exports `ResourcePage` (`/resources/:id`) and `EventPage` (`/events/:id`) |
| `D4nDetails.jsx` | The parts of `/events/d4n-2026-learning-lab`: two cards beside the photos, the survey cards, what we did, the goals, the speakers and the partners |
| `D4nParts.jsx` | The blocks of the D4N section on the home page. The event page shows some of them too. The text is in `data/d4n.js` |
| `Slideshow.jsx` | The home page slideshow and `PhotoSlideshow`. Exports `arrowKeys` and `useSwipe`, which `PhotoCarousel.jsx` uses too |
| `PhotoCarousel.jsx` | One large image and a row of buttons under it: Previous, Play or Pause with the count, Next. Arrow keys, buttons and swipe change the image. Tab passes the carousel in 3 stops |
| `ComingSoon.jsx` | Placeholder for a page with no content yet |
| `NotFound.jsx` | The 404 page, with links to the most visited sections |
| `ServerError.jsx` | The page for a failure on the server (`src/pages/500.astro`) |
| `ErrorBoundary.jsx` | Shows "This page did not load" with a reload button when a dashboard page or the chapter map fails, and keeps the header and footer. The usual cause is a page script that a new deploy removed |

## Nutrition Dashboard (`src/dashboard/`)

The code is plain JavaScript. Imports are relative, with no alias.

| Folder or file | What it holds |
| --- | --- |
| `index.jsx` | The lazy entry: providers, the `.nf-dashboard` wrapper, the sub-navigation and the routes |
| `pages/` | One file for each route: `Index`, `Output`, `Impact`, `About`, `Profile`, `Chat`, `DataImport`, `TechnicalSpecs`, `N4GDashboard`, `NotFound` |
| `components/layout/` | `SubNav` (the one local navigation) and `PageWrapper` (title and page width) |
| `components/charts/` | Charts and cards: `IndicatorChart`, `OutputChart`, `ProgressBar`, `MetricCard` |
| `components/maps/` | `NepalMap` and `MapLegend`: an inline SVG map of Nepal or one province, drawn from `data/nepalProvinces.js`, with the cities of `data/nepalCities.js` as dots and a text list |
| `components/ui/` | The primitives the pages use: `alert`, `button`, `card`, `select`, `table`, `tabs`, `toast`, `toaster`, `info-tip` (the info icon with its tooltip) |
| `context/DataContext.jsx` | `DataProvider` and `useData`: the chart data and the spreadsheet import |
| `data/` | Sample indicator data. `monthlyIndicators.js` reads `sample_nutrition_data.csv` in the same folder |
| `hooks/` | `usePageTitle`, `use-mobile`, `use-toast` |
| `lib/` | `paths.js` (the `/nutrition-dashboard` prefix), `portal.js`, `utils.js` (`cn`), `chartColors.js`, `excelProcessor` (xlsx import and template), `importData` (the row checks, and which indicator goes to which chart), `reportGenerator` (PDF report), `testDataGenerator` |
| `styles/` | `dashboard.css`: the scoped base rules |

The colors, fonts and type sizes of the dashboard come from `tailwind.dashboard.config.js`. It copies the site tokens. `lib/chartColors.js` holds the same colors as strings for Recharts.

## Slideshow rules

- Below lg the caption and the buttons sit in a bar under the photos. From lg they sit over the photo.
- The first slide loads first. After it shows, only the slide on screen and the next one load.
- Below lg the caption bar keeps the height of the tallest caption, so the page does not move between slides.
- Autoplay starts after the first slide loads. It stops on Pause and on a Previous or Next click. It waits while the link of a slide has the focus, and while the slideshow is off the screen.
- A slide can have `action` (`label` and `href`): the caption bar shows it as a button that opens another page of the site, and the photo gets a deeper shade. `duration` sets its own time in ms. The first home slide uses both for the D4N 2026 "See highlights" link.
- In the collage the big tile loads first and shows at once. The small tiles load after it and fade in.
- `src/layouts/Layout.astro` preloads the two Latin text fonts.
- A clip slide is a muted video with a poster. It plays from the start each time its slide shows. Pause stops the clip too. A visitor who asks for reduced motion sees the poster until they press Play.
- A visitor who asks for reduced motion starts with the slideshow stopped.
