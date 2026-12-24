// Every dashboard page lives under this prefix. ../index.jsx mounts the whole dashboard here.
export const BASE = '/nutrition-dashboard';

export const dashboardPath = (page = '') => (page ? `${BASE}/${page}` : BASE);
