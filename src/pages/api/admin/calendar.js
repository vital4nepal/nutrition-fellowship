import { env } from 'cloudflare:workers';
import { onRequest } from '../../../server/adminCalendar.js';

export const ALL = ({ request }) => onRequest({ request, env });
