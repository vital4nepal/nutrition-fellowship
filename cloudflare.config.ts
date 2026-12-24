import { bindings, defineConfig, exports, triggers } from 'cf/config';

const name = 'nutrition-fellowship';

export default defineConfig({
    worker: {
        name,
        compatibilityDate: '2026-02-24',
        compatibilityFlags: ['nodejs_compat'],
        entrypoint: './src/worker.ts',
        // EmDash publishes scheduled entries and does its own upkeep here.
        triggers: [triggers.scheduled({ schedule: '* * * * *' })],
        env: {
            // The calendar submissions, in the database that exists since the Pages site. Without its id a
            // deploy makes a new empty database, so `npm run deploy` stops when CALENDAR_DB_ID is not set.
            DB: bindings.d1({ id: process.env.CALENDAR_DB_ID, name: 'nutrition-fellowship-calendar' }),
            // The EmDash content and photos.
            CMS_DB: bindings.d1({ name: 'nutrition-fellowship-cms' }),
            MEDIA: bindings.r2({ name: 'nutrition-fellowship-media' }),
            EMDASH_ROOMS: bindings.durableObject({ worker: name, exportName: 'EmDashRoom' }),
        },
        exports: {
            EmDashRoom: exports.durableObject({ storage: 'sqlite' }),
        },
    },
});
