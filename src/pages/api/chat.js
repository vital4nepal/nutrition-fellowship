import { env } from 'cloudflare:workers';
import { onRequestPost } from '../../server/chat.js';

export const POST = ({ request }) => onRequestPost({ request, env });
