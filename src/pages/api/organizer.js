import { env } from 'cloudflare:workers';
import { onRequest } from '../../server/organizer.js';

export const ALL = ({ request }) => onRequest({ request, env });
