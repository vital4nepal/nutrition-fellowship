import { createContext } from 'react';

// The dashboard Tailwind rules apply only under .nf-dashboard, so a Radix portal must render inside it.
export const PortalContainer = createContext(null);
