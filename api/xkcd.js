/**
 * Vercel Serverless Function - Today's Humor (the latest xkcd comic)
 * xkcd's JSON has no CORS headers, so the panel reads it through this proxy.
 * Returns the newest comic as plain, validated fields: { num, title, safe_title, alt, img, date, url }.
 */

import { createHandler, fetchJson } from './_lib/http.js';

const LATEST_URL = 'https://xkcd.com/info.0.json';
export const comicPageUrl = (num) => `https://xkcd.com/${num}/`;

const MAX_TITLE_LENGTH = 200;
const MAX_ALT_LENGTH = 2000;

/** xkcd's older JSON has UTF-8 read as Latin-1 ("donâ€™t"); undo that when the bytes decode cleanly. */
export function fixMojibake(text) {
    if (!/[Â-ô][\u0080-¿]/.test(text)) return text;
    if (/[^\u0080-ÿ -~\s]/.test(text)) return text;
    try {
        const bytes = Uint8Array.from(text, (char) => char.charCodeAt(0));
        return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (_) {
        return text;
    }
}

/** A trimmed, single-spaced plain string without control characters, at most `max` long. */
export function cleanText(value, max) {
    if (typeof value !== 'string') return '';
    // eslint-disable-next-line no-control-regex
    const text = fixMojibake(value).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** The comic image as an https URL on imgs.xkcd.com, or null for anything else. */
export function comicImageUrl(value) {
    if (typeof value !== 'string' || !value) return null;
    let url;
    try {
        url = new URL(value.trim());
    } catch (_) {
        return null;
    }
    if (url.hostname !== 'imgs.xkcd.com' || url.username || url.password || url.port) return null;
    if (url.protocol === 'http:') url.protocol = 'https:';
    if (url.protocol !== 'https:' || !/\.(png|jpe?g|gif|webp)$/i.test(url.pathname)) return null;
    return url.href;
}

/** "2012", "4", "25" -> "2012-04-25", or null when that is not a real date. */
export function comicDate(year, month, day) {
    const [y, m, d] = [year, month, day].map((part) => Number.parseInt(part, 10));
    if (![y, m, d].every(Number.isInteger)) return null;
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
    return date.toISOString().slice(0, 10);
}

/** Upstream comic JSON -> the public shape, or null when it is not a usable comic. */
export function normalizeComic(raw, expectedNum) {
    if (!raw || typeof raw !== 'object' || raw.num !== expectedNum) return null;
    const img = comicImageUrl(raw.img);
    const safeTitle = cleanText(raw.safe_title, MAX_TITLE_LENGTH) || cleanText(raw.title, MAX_TITLE_LENGTH);
    if (!img || !safeTitle) return null;
    return {
        num: raw.num,
        title: cleanText(raw.title, MAX_TITLE_LENGTH) || safeTitle,
        safe_title: safeTitle,
        alt: cleanText(raw.alt, MAX_ALT_LENGTH),
        img,
        date: comicDate(raw.year, raw.month, raw.day),
        url: comicPageUrl(raw.num),
    };
}

async function loadComic() {
  const latest = await fetchJson(LATEST_URL);
  const comic = normalizeComic(latest, Number(latest?.num));
  if (!comic) throw new Error('xkcd latest comic is not usable');
  return comic;
}

export default createHandler({ name: 'xkcd', load: loadComic });
