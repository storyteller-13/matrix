/**
 * Flower of the Day source – stable daily pick, photo sizes, wikipedia helpers.
 */
import { describe, it, expect } from 'vitest';
import {
    dayOfYearFromDate,
    hashDate,
    speciesCountsUrl,
    photoUrls,
    wikipediaTitleFromUrl,
    pickFlower,
    wikipediaSummaryUrl,
    withWikipediaSummary,
} from '../applications/flower/flower-source.js';

const taxon = (id, name, photo = { medium_url: `https://static.inaturalist.org/photos/${id}/medium.jpg` }) => ({
    taxon: { id, name, preferred_common_name: `${name} common`, default_photo: photo },
});

describe('flower-source', () => {
    it('counts the day of the year and hashes dates stably', () => {
        expect(dayOfYearFromDate('2026-01-01')).toBe(1);
        expect(dayOfYearFromDate('2026-12-31')).toBe(365);
        expect(hashDate('2026-09-12')).toBe(hashDate('2026-09-12'));
        expect(hashDate('2026-09-12')).not.toBe(hashDate('2026-09-13'));
    });

    it('asks for flowering angiosperm species, one page per day, cycling through 40 pages', () => {
        const url = new URL(speciesCountsUrl('2026-01-01'));
        expect(url.origin + url.pathname).toBe('https://api.inaturalist.org/v1/observations/species_counts');
        expect(Object.fromEntries(url.searchParams)).toEqual({
            taxon_id: '47125', term_id: '12', term_value_id: '13', rank: 'species', per_page: '30', page: '2',
        });
        expect(new URL(speciesCountsUrl('2026-02-09')).searchParams.get('page')).toBe('1');
    });

    it('derives medium and large photo urls', () => {
        expect(photoUrls(null)).toBeNull();
        expect(photoUrls({})).toBeNull();
        expect(photoUrls({ url: 'https://static.inaturalist.org/photos/1/square.jpeg' }))
            .toEqual({ url: 'https://static.inaturalist.org/photos/1/medium.jpeg', hdurl: 'https://static.inaturalist.org/photos/1/large.jpeg' });
        expect(photoUrls({ medium_url: 'https://static.inaturalist.org/photos/2/medium.JPG', large_url: 'https://static.inaturalist.org/L.jpg' }))
            .toEqual({ url: 'https://static.inaturalist.org/photos/2/medium.JPG', hdurl: 'https://static.inaturalist.org/L.jpg' });
        expect(photoUrls({ url: 'https://static.inaturalist.org/flower.webp' }))
            .toEqual({ url: 'https://static.inaturalist.org/flower.webp', hdurl: 'https://static.inaturalist.org/flower.webp' });
    });

    it('reads wikipedia titles from urls and tolerates bad ones', () => {
        expect(wikipediaTitleFromUrl('http://en.wikipedia.org/wiki/Rosa_rugosa')).toBe('Rosa rugosa');
        expect(wikipediaTitleFromUrl('https://en.wikipedia.org/wiki/Queen_Anne%27s_lace')).toBe("Queen Anne's lace");
        expect(wikipediaTitleFromUrl('http://en.wikipedia.org/')).toBeNull();
        expect(wikipediaTitleFromUrl('not a url')).toBeNull();
        expect(wikipediaTitleFromUrl(null)).toBeNull();
    });

    it('picks the same flower for the same date and skips species without a photo', () => {
        const results = [taxon(1, 'A'), taxon(2, 'B', null), taxon(3, 'C'), taxon(4, 'D', {})];
        const first = pickFlower({ results }, '2026-05-01');
        expect(pickFlower({ results }, '2026-05-01')).toEqual(first);
        expect(['A', 'C']).toContain(first.scientific_name);

        const onlyLast = pickFlower({ results: [taxon(1, 'A', null), null, taxon(9, 'Z')] }, '2026-05-01');
        expect(onlyLast).toMatchObject({
            title: 'Z common',
            scientific_name: 'Z',
            inaturalist_url: 'https://www.inaturalist.org/taxa/9',
            photo_attribution: null,
            wikipedia_url: null,
            explanation: '',
            date: '2026-05-01',
        });
    });

    it('falls back to the scientific name and tolerates sparse taxa', () => {
        const flower = pickFlower({ results: [{ taxon: { default_photo: { url: 'https://static.inaturalist.org/a.jpg' } } }] }, '2026-05-01');
        expect(flower.title).toBeUndefined();
        expect(flower.scientific_name).toBeNull();
        expect(flower.inaturalist_url).toBeNull();
        const named = pickFlower({ results: [{ taxon: { name: 'Bellis perennis', default_photo: { url: 'https://static.inaturalist.org/b.jpg' } } }] }, '2026-05-01');
        expect(named.title).toBe('Bellis perennis');
    });

    it('throws when there is nothing to pick', () => {
        expect(() => pickFlower({ results: [] }, '2026-05-01')).toThrow(/no flowers/);
        expect(() => pickFlower({ results: { nope: true } }, '2026-05-01')).toThrow(/no flowers/);
        expect(() => pickFlower(null, '2026-05-01')).toThrow(/no flowers/);
        expect(() => pickFlower({ results: [taxon(1, 'A', {})] }, '2026-05-01')).toThrow(/no flower with photo/);
    });

    it('builds the wikipedia summary url and applies the summary', () => {
        expect(wikipediaSummaryUrl({ wikipedia_url: 'http://en.wikipedia.org/wiki/Bellis_perennis' }))
            .toBe('https://en.wikipedia.org/api/rest_v1/page/summary/Bellis%20perennis');
        expect(wikipediaSummaryUrl({ title: 'daisy' })).toBe('https://en.wikipedia.org/api/rest_v1/page/summary/daisy');
        expect(wikipediaSummaryUrl({})).toBeNull();

        const base = { title: 'daisy', wikipedia_url: 'http://en.wikipedia.org/wiki/Old', explanation: '' };
        expect(withWikipediaSummary(base, { extract: 'a daisy', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Bellis_perennis' } } }))
            .toEqual({ title: 'daisy', wikipedia_url: 'https://en.wikipedia.org/wiki/Bellis_perennis', explanation: 'a daisy' });
        expect(withWikipediaSummary(base, null)).toEqual(base);
    });
});
