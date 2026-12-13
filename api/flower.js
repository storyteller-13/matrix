/**
 * Vercel Serverless Function - Flower of the Day
 * Picks a stable daily flowering plant from iNaturalist and enriches it with Wikipedia.
 * The choice itself lives in applications/flower/flower-source.js, shared with the panel.
 */

import { createHandler, fetchJson, dateParam } from './_lib/http.js';
import { easternDateString } from '../core/date.js';
import {
  pickFlower,
  speciesCountsUrl,
  wikipediaSummaryUrl,
  withWikipediaSummary,
} from '../applications/flower/flower-source.js';

async function enrichWithWikipedia(flower) {
  const summaryUrl = wikipediaSummaryUrl(flower);
  if (!summaryUrl) return flower;
  try {
    return withWikipediaSummary(flower, await fetchJson(summaryUrl));
  } catch (_) {
    return flower;
  }
}

async function loadFlower(req) {
  const dateStr = dateParam(req, 'date', { min: '2010-01-01' }) ?? easternDateString();
  const flower = pickFlower(await fetchJson(speciesCountsUrl(dateStr)), dateStr);
  return enrichWithWikipedia(flower);
}

export default createHandler({ name: 'flower', load: loadFlower, params: ['date'] });
