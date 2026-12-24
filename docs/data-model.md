# Data model

The content that editors change is in the CMS. The fixed data is in `src/data/`.

## CMS collections

`seed/seed.json` defines the collections, their fields and the first content. Each field has a help text there.
`src/server/shape.js` turns a row into the form the components read.

| Collection | Fields to know |
| --- | --- |
| `slides` | `position` sets the order. `kind` is one photo, a whole photo, four photos or a video |
| `events` | `event_date` is `YYYY-MM-DD`. Without `photos` the page shows the card photo, and without `summary` it says more is coming soon |
| `resources` | `documents` holds a title, a file address, a kind and a size. `drive_url` adds a Google Drive link |
| `speakers` | `group` is the speakers or the team |
| `calendar` | `dates_not_final` keeps an entry out of the feeds. `date_text` shows in place of the dates |
| `highlights`, `announcements` | The small lists on the home page |

The site takes only the texts from the Nepali version of an entry. The dates, photos, files and links come from the English one (`translate` in `src/server/shape.js`).
A row of a list finds its Nepali words by its photo or its address. A row with no match shows the English words.
Spreadsheets with participant names or costs, videos and large decks stay in Google Drive only.

## `site.js`

| Export | Shape | Use |
| --- | --- | --- |
| `email`, `emailHref` | string | Contact address and its `mailto:` link |
| `socials` | `{ name, href, viewBox, path }[]` | Footer social links. `viewBox` and `path` draw the mark |
| `d4n` | `{ registerHref, theme, conferenceDates, labDate, labTime, venue }` | D4N card and section |
| `chapters` | `{ id, label, href }[]` | Chapter dropdown and `/chapters/:id` |
| `navLinks` | `{ href, label, children? }[]` | Nav. A link with `children` opens a menu |

## `pulseSurvey.js`

The counts come from the Student Pulse Survey analysis sheets. Only totals are stored, never single answers.

| Export | Shape |
| --- | --- |
| `countries` | `{ id, label, respondents }[]` in the order Nepal, Bangladesh, Sri Lanka, Pakistan |
| `skills` | `{ id, label, counts[4] }[]`. Students picked more than one, so the counts do not add up |
| `themes` | The four dashboard cards in order. Only `skills` is computed from the counts. The others are findings typed from the owner's website updates document |

Each `counts` array follows the order of `countries`. Percentages are computed, never stored.

## `chapterPages.js`

`chapterPages` is an object by chapter id (`nepal`, `bangladesh`, `sri-lanka`, `pakistan`). Each entry is `{ capital, at }`: the name of the capital and its `[latitude, longitude]`. The map puts the pin there.

## `chapterBorders.json`

One entry for each chapter id. Every point is `[latitude, longitude]` with three decimals.

| Key | Content |
| --- | --- |
| `bounds` | The box of the country. The first view fits it |
| `limit` | The box a visitor can pan in. The neighbour lines end at this box |
| `land` | The country outline, one ring for the mainland and one for each island |
| `inner` | The internal borders, as lines |
| `neighbours` | The borders and coasts of the neighbour countries, as lines |

The lines come from Natural Earth 10m admin-1 states and provinces (public domain), simplified. A shared border is in the file once.
Sri Lanka shows the nine provinces, joined from the districts of the source. Pakistan shows F.A.T.A. as part of Khyber Pakhtunkhwa.
The source is old for two countries: Nepal shows the 14 zones from before 2015, and Bangladesh has no Mymensingh division.

## `initiatives.js`

`initiatives` is a list of `{ id, title, img, width, height, page? }`.

- An initiative without `page` shows "Coming soon" at `/initiatives/<id>`.
- `page` holds `{ intro, photos[], goals[], steps[], link }`. The Gen-N page uses it.

## Add or change content in the code

- A new survey count: edit the `counts` array. Keep the country order.
- A new initiative page: add a `page` object to its entry, and a line to `pageMeta.js`.
- A new chapter page: add an entry to `chapters` with `href: '/chapters/<id>'`, and a line to `pageMeta.js`.
