import { EmDashWorker } from '@emdash-cms/cloudflare/worker';
import { cmsClosed } from './server/cmsClosed.js';

export { EmDashRoom, EmDashRoomSite, PluginBridge } from '@emdash-cms/cloudflare/worker';

export default class extends EmDashWorker {
    async fetch(request: Request) {
        return cmsClosed(request.url) ? new Response('Not found', { status: 404 }) : super.fetch(request);
    }
}
