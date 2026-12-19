import { createRemoteJWKSet, jwtVerify } from 'jose';
import { check } from './_calendar.js';

const jwksCache = new Map();

export function clerkIssuer(env) {
    if (env.CLERK_ISSUER) return env.CLERK_ISSUER.replace(/\/$/, '');
    const key = env.CLERK_PUBLISHABLE_KEY || '';
    const match = key.match(/^pk_(?:test|live)_(.+)$/);
    if (!match) return '';
    try {
        const host = atob(match[1]).replace(/\$$/, '').trim();
        return host ? 'https://' + host : '';
    } catch {
        return '';
    }
}

function getJwks(issuer) {
    let set = jwksCache.get(issuer);
    if (!set) {
        set = createRemoteJWKSet(new URL('/.well-known/jwks.json', issuer));
        jwksCache.set(issuer, set);
    }
    return set;
}

export async function verifyClerkUser(request, env, { requireAdmin = false } = {}) {
    const issuer = clerkIssuer(env);
    check(issuer && env.CLERK_SECRET_KEY, 'Sign-in is not configured.', 503);
    const header = request.headers.get('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const failStatus = requireAdmin ? 403 : 401;
    const failMessage = requireAdmin ? 'Administrator access required.' : 'Sign in to continue.';
    check(token, failMessage, failStatus);

    const verified = await jwtVerify(token, getJwks(issuer), {
        issuer,
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp'],
    }).catch(() => null);
    check(verified?.payload?.sub, failMessage, failStatus);

    const { payload } = verified;
    const origin = new URL(request.url).origin;
    if (payload.azp) {
        check(payload.azp === origin, failMessage, failStatus);
    }

    let email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
    let role = typeof payload.role === 'string' ? payload.role : '';

    if (!email || (requireAdmin && !role)) {
        const res = await fetch(
            'https://api.clerk.com/v1/users/' + encodeURIComponent(payload.sub),
            {
                headers: {
                    Authorization: 'Bearer ' + env.CLERK_SECRET_KEY,
                },
            },
        );
        check(res.ok, 'Could not verify your account. Try again.', 502);
        const user = await res.json();
        const addresses = Array.isArray(user.email_addresses) ? user.email_addresses : [];
        const primary = addresses.find(
            (a) => a.id === user.primary_email_address_id && a.verification?.status === 'verified',
        );
        const anyVerified = addresses.find((a) => a.verification?.status === 'verified');
        const chosen = primary || anyVerified;
        if (chosen?.email_address) email = chosen.email_address.toLowerCase();
        if (typeof user.public_metadata?.role === 'string') role = user.public_metadata.role;
    }

    check(email, 'A verified email address is required.', 403);

    const admins = (env.ADMIN_EMAILS || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    const isAdmin = admins.includes(email) || role === 'admin';
    if (requireAdmin) {
        check(isAdmin, 'Administrator access required.', 403);
    }
    return { sub: payload.sub, email, isAdmin };
}
