# Nutrition Fellowship

The website of the Nutrition Fellowship, live at https://nutfellowship.com.

The fellowship is a network of nutrition students and professionals in Nepal and South Asia. The site shows the
Student Pulse Survey results, the D4N 2026 Learning Lab, the initiatives, the country chapters, events and documents.

## Stack

- Astro 7, which renders each page on the server
- React 19 for the interactive parts
- EmDash, the CMS, at `/_emdash/admin`
- Tailwind CSS 3
- Lucide icons, and inline SVG for the social marks
- Public Sans and Source Serif 4 through Fontsource
- Cloudflare Workers, D1 and R2 for hosting

## Run it

Use Node 24 or newer.

```
npm ci
npm start
```

The site opens at http://localhost:3000. [The CMS guide](docs/cms.md) tells how to open the CMS on this computer.

## Test and build it

```
npm test
npm run build
npm run preview
```

`npm run preview` serves the production build.

The build variable `REACT_APP_MAINTENANCE=true` turns on the maintenance page.

## More

- [The CMS: edit the content, and go live](docs/cms.md)
- [Architecture](docs/architecture.md)
- [Components](docs/components.md)
- [Data model](docs/data-model.md)
- [Nepali calendar setup and review](docs/calendar.md)
