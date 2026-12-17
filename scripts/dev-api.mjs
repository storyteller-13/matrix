/**
 * Runs one of the Vercel functions in api/ for the local dev server (scripts/dev-server.py),
 * so panels that only work through /api (like today's humor: xkcd sends no CORS headers)
 * also work on localhost. Local development only; Vercel runs api/ itself in production.
 *
 * Usage: node scripts/dev-api.mjs <name> [query string]
 * Prints one JSON line: { status, headers, body }.
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const API_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'api');

/**
 * Query string to req.query the way Vercel builds it: a repeated parameter becomes an array,
 * so createHandler answers 400 for `?date=a&date=b` locally just as it does in production.
 */
export function parseQuery(queryString = '') {
    // No prototype: a `__proto__` parameter stays a plain (unsupported) key instead of vanishing.
    const query = Object.create(null);
    for (const [key, value] of new URLSearchParams(queryString)) {
        if (!Object.hasOwn(query, key)) query[key] = value;
        else if (Array.isArray(query[key])) query[key].push(value);
        else query[key] = [query[key], value];
    }
    return query;
}

export async function runApi(name, queryString = '') {
    if (!/^[a-z][a-z0-9-]*$/.test(name || '')) {
        return { status: 404, headers: {}, body: JSON.stringify({ error: 'not found' }) };
    }
    const file = join(API_DIR, `${name}.js`);
    if (!existsSync(file)) {
        return { status: 404, headers: {}, body: JSON.stringify({ error: 'not found' }) };
    }

    const { default: handler } = await import(pathToFileURL(file).href);
    const query = parseQuery(queryString);
    const result = { status: 200, headers: {}, body: '' };
    const res = {
        setHeader(key, value) { result.headers[key] = String(value); return res; },
        status(code) { result.status = code; return res; },
        json(data) {
            result.headers['Content-Type'] = 'application/json; charset=utf-8';
            result.body = JSON.stringify(data);
            return res;
        },
        send(data) { result.body = String(data ?? ''); return res; },
        end(data) { if (data !== undefined) result.body = String(data); return res; },
    };
    await handler({ method: 'GET', query, headers: {}, url: `/api/${name}` }, res);
    return result;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const [name, queryString] = process.argv.slice(2);
    runApi(name, queryString)
        .then((result) => process.stdout.write(JSON.stringify(result)))
        .catch((error) => {
            console.error(error);
            process.stdout.write(JSON.stringify({ status: 500, headers: {}, body: JSON.stringify({ error: 'dev api failed' }) }));
        });
}
