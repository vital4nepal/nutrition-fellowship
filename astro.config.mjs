import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';

// The CMS previews a Nepali version at /ne/events/... or /ne/resources/.... The same pages answer there.
const nepaliPreviews = {
    name: 'nepali-previews',
    hooks: {
        'astro:config:setup': ({ injectRoute }) => {
            for (const name of ['events', 'resources']) {
                injectRoute({ pattern: `/ne/${name}/[id]`, entrypoint: `./src/pages/${name}/[id].astro` });
            }
        },
    },
};

export default defineConfig({
    site: 'https://nutfellowship.com',
    output: 'server',
    adapter: cloudflare(),
    // EmDash keeps one entry per language. The site itself has one address per page: src/middleware.js picks the language.
    i18n: { defaultLocale: 'en', locales: ['en', 'ne'] },
    integrations: [
        react(),
        nepaliPreviews,
        emdash({
            // Its own database, apart from the calendar submissions in DB.
            database: d1({ binding: 'CMS_DB', session: 'auto', coalesce: true }),
            storage: r2({ binding: 'MEDIA' }),
            // The log keeps the address, the referrer and the browser of each visitor.
            notFoundLog: false,
        }),
    ],
    redirects: { '/resources/jan-17-documents': '/resources/second-meet' },
    server: { port: 3000 },
    devToolbar: { enabled: false },
    vite: {
        // REACT_APP_ keeps the maintenance switch under its old name.
        envPrefix: ['VITE_', 'PUBLIC_', 'REACT_APP_'],
        // @astrojs/react loads this CommonJS package, and `astro dev` runs in workerd, which has no `require`.
        optimizeDeps: { include: ['@astrojs/internal-helpers > picomatch'] },
        // The site still supports Safari 15.
        environments: { client: { build: { target: 'safari15' } } },
    },
});
