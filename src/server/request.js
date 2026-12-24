import { AsyncLocalStorage } from 'node:async_hooks';

// One Worker renders many requests at once, so the language and the path belong to the request, not to a module.
// The browser code cannot import this file. src/i18n/index.js and src/components/page.jsx read it through globalThis.
const storage = new AsyncLocalStorage();
globalThis.nfRequest = () => storage.getStore();

/** @param {{ language: 'ad' | 'bs', pathname: string }} request */
export const withRequest = (request, run) => storage.run(request, run);
