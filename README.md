# Nutrition Fellowship

The website of the Nutrition Fellowship, live at https://nutfellowship.com.

The fellowship is a network of nutrition students and professionals in Nepal and South Asia. The site shows the
Student Pulse Survey results, the D4N 2026 Learning Lab, the initiatives, the country chapters, events and documents.

## Stack

- React 18, built with Vite 6
- React Router 7
- Tailwind CSS 3
- Lucide icons, and inline SVG for the social marks
- Public Sans and Source Serif 4 through Fontsource
- Cloudflare Pages for hosting

## Run it

Use Node 20 or newer.

```
npm ci
npm start
```

The site opens at http://localhost:3000.

## Build it

```
npm run build
npm run preview
```

The build writes the site to `build/`. `npm run preview` serves it at http://localhost:4173.

The build variable `REACT_APP_MAINTENANCE=true` turns on the maintenance page. Vite reads it because `vite.config.js` accepts the `REACT_APP_` prefix.

## More

- [Architecture](docs/architecture.md)
- [Components](docs/components.md)
- [Data model](docs/data-model.md)
- [Nepali calendar setup and review](docs/calendar.md)
