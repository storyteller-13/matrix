/**
 * Vercel Serverless Function - CosmyDay transit proxy
 * Proxies today's sky_summary so the panel can cache it and identify the app.
 *
 * Only what the sky panel reads reaches the client: `{ sky_summary: { <planet>: { sign, degree, retrograde? } } }`.
 * Non-planet entries (stelliums, top_aspects) and every other upstream field are dropped. A malformed planet,
 * or no planet at all, is an upstream failure (500, never cached), not a 200 the panel can't draw.
 */

import { createHandler, fetchJson } from './_lib/http.js';

const API_URL = 'https://api.cosmyday.com/content/transit';

const SIGNS = new Set([
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
]);

/** Planet keys look like `sun` or `north_node`; anything else is not a planet. */
const PLANET_KEY = /^[a-z][a-z_]{0,23}$/;

/** More planets than any chart has (CosmyDay sends 13). */
const MAX_PLANETS = 24;

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** `{ sign, degree, retrograde? }` for a valid planet entry, or null. */
function planetEntry(value) {
  const { sign, degree, retrograde } = value;
  if (typeof sign !== 'string' || !SIGNS.has(sign.toLowerCase())) return null;
  if (typeof degree !== 'number' || !Number.isFinite(degree) || degree < 0 || degree >= 30) return null;
  if (retrograde !== undefined && typeof retrograde !== 'boolean') return null;
  return retrograde ? { sign, degree, retrograde } : { sign, degree };
}

/** The validated, narrowed transit, or null when the upstream data can't be trusted. */
export function narrowTransit(data) {
  if (!isObject(data) || !isObject(data.sky_summary)) return null;
  const summary = {};
  let count = 0;
  for (const [key, value] of Object.entries(data.sky_summary)) {
    // Arrays (stelliums, top_aspects) and other non-object values are not planets: skipped, not fatal.
    if (!isObject(value)) continue;
    if (!PLANET_KEY.test(key)) return null;
    const planet = planetEntry(value);
    if (!planet || ++count > MAX_PLANETS) return null;
    summary[key] = planet;
  }
  return count ? { sky_summary: summary } : null;
}

export default createHandler({
  name: 'sky',
  load: async () => {
    const transit = narrowTransit(await fetchJson(API_URL));
    if (!transit) throw new Error('cosmyday transit has no valid sky_summary');
    return transit;
  },
});
