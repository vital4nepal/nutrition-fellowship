import { env } from 'cloudflare:workers';
import { getContent } from '../../server/content.js';
import { publicCalendar } from '../../server/publicCalendar.js';

export const GET = ({ request, url }) => publicCalendar(() => getContent('calendar', url))({ request, env });
