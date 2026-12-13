/**
 * Flower of the Day: where the daily flower comes from, shared by the panel and api/flower.js.
 *
 * Species are ranked by how many iNaturalist observations are annotated "flowering" (Plant Phenology
 * = Flowering) within the flowering plants (Angiospermae). The pick is a well-observed species whose
 * photo usually shows it in bloom, rather than a grass or a bare tree. A date always gives the same
 * flower: the day of the year picks a page of the ranking and a hash of the date picks the species.
 */

import { safeImageUrl, safeLinkUrl } from '../../core/safe-url.js';

const SPECIES_COUNTS_URL = 'https://api.inaturalist.org/v1/observations/species_counts';
const WIKI_SUMMARY_URL = 'https://en.wikipedia.org/api/rest_v1/page/summary/';

/** iNaturalist ids: Angiospermae, and the Plant Phenology annotation with its Flowering value. */
const ANGIOSPERMAE = 47125;
const PHENOLOGY_TERM = 12;
const FLOWERING_VALUE = 13;

/** The top PAGES × PER_PAGE flowering species take turns, one page per day of the year. */
const PAGES = 40;
const PER_PAGE = 30;

export function dayOfYearFromDate(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const start = Date.UTC(y, 0, 0);
    const target = Date.UTC(y, m - 1, d);
    return Math.floor((target - start) / 86400000);
}

export function hashDate(dateStr) {
    let h = 0;
    for (let i = 0; i < dateStr.length; i++) {
        h = ((h << 5) - h + dateStr.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

/** The iNaturalist page of flowering species that holds the given day's flower. */
export function speciesCountsUrl(dateStr) {
    const page = (dayOfYearFromDate(dateStr) % PAGES) + 1;
    return `${SPECIES_COUNTS_URL}?taxon_id=${ANGIOSPERMAE}&term_id=${PHENOLOGY_TERM}` +
        `&term_value_id=${FLOWERING_VALUE}&rank=species&per_page=${PER_PAGE}&page=${page}`;
}

/**
 * Panel-sized (medium) and full-sized (large) urls of an iNaturalist photo, or null without one.
 * species_counts lists only the square and medium sizes; the others follow /photos/<id>/<size>.<ext>.
 */
export function photoUrls(photo) {
    const url = photo?.medium_url || photo?.url || photo?.large_url;
    if (!url) return null;
    const sized = (size) => url.replace(/\/(square|small|medium|large)\.(jpe?g|png)$/i, `/${size}.$2`);
    return { url: sized('medium'), hdurl: photo.large_url || sized('large') };
}

/** Article title from a Wikipedia url ("…/wiki/Rosa_rugosa" → "Rosa rugosa"), or null. */
export function wikipediaTitleFromUrl(url) {
    if (!url) return null;
    try {
        const path = new URL(url).pathname;
        const raw = path.split('/').filter(Boolean).pop();
        return raw ? decodeURIComponent(raw.replace(/_/g, ' ')) : null;
    } catch (_) {
        return null;
    }
}

/**
 * The day's flower from a species_counts response: the hashed species, or the next one with a photo.
 * Throws when the page is empty or no species has a photo.
 */
export function pickFlower(data, dateStr) {
    const results = Array.isArray(data?.results) ? data.results : [];
    if (!results.length) throw new Error('no flowers returned');

    const hash = hashDate(dateStr);
    for (let i = 0; i < results.length; i++) {
        const taxon = results[(hash + i) % results.length]?.taxon;
        const photo = photoUrls(taxon?.default_photo);
        const url = safeImageUrl(photo?.url);
        if (!url) continue;
        return {
            title: taxon.preferred_common_name || taxon.name,
            scientific_name: taxon.name || null,
            url,
            hdurl: safeImageUrl(photo.hdurl) || url,
            photo_attribution: taxon.default_photo.attribution || null,
            date: dateStr,
            wikipedia_url: safeLinkUrl(taxon.wikipedia_url),
            inaturalist_url: taxon.id ? `https://www.inaturalist.org/taxa/${taxon.id}` : null,
            explanation: '',
        };
    }
    throw new Error('no flower with photo');
}

/** Wikipedia summary endpoint for a picked flower, or null when it has no usable title. */
export function wikipediaSummaryUrl(flower) {
    const title = wikipediaTitleFromUrl(flower.wikipedia_url) || flower.title;
    return title ? `${WIKI_SUMMARY_URL}${encodeURIComponent(title)}` : null;
}

/** The flower with the Wikipedia summary's text and canonical page link. */
export function withWikipediaSummary(flower, summary) {
    return {
        ...flower,
        explanation: summary?.extract || '',
        wikipedia_url: safeLinkUrl(summary?.content_urls?.desktop?.page) || flower.wikipedia_url,
    };
}
