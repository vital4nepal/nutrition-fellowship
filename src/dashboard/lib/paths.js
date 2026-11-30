// Every dashboard page lives under this prefix. App.js mounts the whole dashboard here.
export const BASE = '/nutrition-dashboard';

export const dashboardPath = (page = '') => (page ? `${BASE}/${page}` : BASE);
