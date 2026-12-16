/** Sky chart geometry and safe SVG construction. */
export const SAN_FRANCISCO = { lat: 37.7749, lon: -122.4194 };
export const SIGN_ORDER = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
export const SIGN_GLYPHS = Object.fromEntries(SIGN_ORDER.map((sign, i) => [sign, String.fromCodePoint(0x2648 + i)]));
export const PLANET_GLYPHS = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', north_node: '☊', southnode: '☋', south_node: '☋', chiron: '⚷' };
const ELEMENTS = { aries: 'fire', leo: 'fire', sagittarius: 'fire', taurus: 'earth', virgo: 'earth', capricorn: 'earth', gemini: 'air', libra: 'air', aquarius: 'air', cancer: 'water', scorpio: 'water', pisces: 'water' };
const TEXT_STYLE = '\uFE0E';
const normalize = (n) => ((n % 360) + 360) % 360;
/** Convert a date to a Julian day. */
export function julianDay(date) { return date.getTime() / 86400000 + 2440587.5; }
/** Greenwich sidereal rotation plus longitude. */
export function localSiderealDegrees(date, lon) { return normalize(280.46061837 + 360.98564736629 * (julianDay(date) - 2451545) + lon); }
/** Approximate date dependent obliquity, in degrees. */
export function obliquity(date) { return 23.4392911 - 0.0000004 * (julianDay(date) - 2451545); }
/** Ecliptic longitude of the eastern horizon for a place and date. */
export function ascendant(date, { lat, lon } = SAN_FRANCISCO) {
    const theta = localSiderealDegrees(date, lon) * Math.PI / 180;
    const epsilon = obliquity(date) * Math.PI / 180;
    const phi = lat * Math.PI / 180;
    return normalize(Math.atan2(Math.cos(theta), -(Math.sin(theta) * Math.cos(epsilon) + Math.tan(phi) * Math.sin(epsilon))) * 180 / Math.PI);
}
/** Convert a validated sign and within-sign degree to ecliptic longitude. */
export function longitudeOf(entry) {
    const sign = String(entry?.sign || '').toLowerCase();
    const degree = entry?.degree;
    const index = SIGN_ORDER.indexOf(sign);
    return index >= 0 && typeof degree === 'number' && Number.isFinite(degree) && degree >= 0 && degree < 30 ? index * 30 + degree : null;
}
/** Return the twelve whole-sign houses beginning at the ascendant sign. */
export function wholeSignHouses(ascLon) {
    const first = Math.floor(normalize(ascLon) / 30);
    return Array.from({ length: 12 }, (_, i) => ({ house: i + 1, sign: SIGN_ORDER[(first + i) % 12], startLon: ((first + i) % 12) * 30 }));
}
/** Find the whole-sign house containing a longitude. */
export function houseOf(lon, ascLon) { return ((Math.floor(normalize(lon) / 30) - Math.floor(normalize(ascLon) / 30) + 12) % 12) + 1; }
/** Project an ecliptic longitude onto the chart face. */
export function toPoint(lon, ascLon, r, c) {
    const a = (180 + lon - ascLon) * Math.PI / 180;
    return { x: Number((c + r * Math.cos(a)).toFixed(2)), y: Number((c - r * Math.sin(a)).toFixed(2)) };
}
/** Chart face layout: the wheel's centre, ring radii and planet pill size, in SVG units. */
const C = 150;
const R = { outer: 146, sign: 134, houseRing: 122, house: 111, inner: 100 };
const LEVEL_RADII = [79, 56, 33];
const BUBBLE = 10.5;
const ASC_PILL = { r: 52, size: 13 };
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const NUDGES = [0, 4, -4, 8, -8, 12, -12, 16, -16, 20, -20];
/**
 * Place planet pills so they don't touch each other or an obstacle (the asc label). Each planet
 * takes the cheapest free spot: its true angle on the outermost level first, then an inner level
 * or a small sideways nudge (one level costs about five degrees). If nothing is free, the spot
 * with the most room wins. `at` is the shown longitude; a leader joins it to the true one.
 */
export function spreadPlanets(items, { ascLon = 0, avoid = [] } = {}) {
    const placed = [];
    return [...items].sort((a, b) => a.lon - b.lon).map((item) => {
        const options = LEVEL_RADII.flatMap((r, level) => NUDGES.map((nudge) => {
            const point = toPoint(item.lon + nudge, ascLon, r, C);
            const room = Math.min(Infinity, ...placed.map((other) => distance(point, other) - 2 * BUBBLE), ...avoid.map((o) => distance(point, o) - BUBBLE - o.r));
            return { level, r, nudge, point, room, cost: level + Math.abs(nudge) / 5 };
        })).sort((a, b) => a.cost - b.cost || a.level - b.level);
        const choice = options.find((o) => o.room >= 0) || options.reduce((best, o) => (o.room > best.room ? o : best));
        placed.push(choice.point);
        return { ...item, level: choice.level, r: choice.r, at: item.lon + choice.nudge };
    });
}
const svg = (name, attrs = {}) => { const node = document.createElementNS('http://www.w3.org/2000/svg', name); Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value))); return node; };
const label = (attrs, text) => { const node = svg('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', ...attrs }); node.textContent = text; return node; };
const radial = (lon, ascLon, from, to, cls) => { const a = toPoint(lon, ascLon, from, C); const b = toPoint(lon, ascLon, to, C); return svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: cls }); };
/** A dotted leader from a planet's tick to the edge of its pill, which may sit nudged aside. */
const leader = (planet, ascLon) => {
    const from = toPoint(planet.lon, ascLon, R.inner - 5, C); const to = toPoint(planet.at, ascLon, planet.r, C);
    const k = BUBBLE / Math.max(distance(from, to), BUBBLE);
    return svg('line', { x1: from.x, y1: from.y, x2: Number((to.x + (from.x - to.x) * k).toFixed(2)), y2: Number((to.y + (from.y - to.y) * k).toFixed(2)), class: 'sky-chart-planet-leader' });
};
/** Build the accessible whole-sign SVG chart without interpolating markup. */
export function buildChart({ planets, ascLon, label: chartLabel, ascLabel = 'asc' }) {
    const root = svg('svg', { viewBox: '0 0 300 300', role: 'img', 'aria-label': chartLabel, class: 'sky-chart' });
    root.append(
        svg('circle', { cx: C, cy: C, r: R.outer, class: 'sky-chart-outer' }),
        svg('circle', { cx: C, cy: C, r: R.houseRing, class: 'sky-chart-ring sky-chart-ring--house' }),
        svg('circle', { cx: C, cy: C, r: R.inner, class: 'sky-chart-ring sky-chart-ring--inner' }),
    );
    wholeSignHouses(ascLon).forEach(({ house, sign, startLon }) => {
        root.append(radial(startLon, ascLon, R.inner, R.outer, 'sky-chart-cusp'), radial(startLon, ascLon, R.inner - 7, R.inner, 'sky-chart-cusp-tick'));
        const signPoint = toPoint(startLon + 15, ascLon, R.sign, C);
        root.append(label({ x: signPoint.x, y: signPoint.y, class: `sky-chart-sign sky-element--${ELEMENTS[sign]}` }, SIGN_GLYPHS[sign] + TEXT_STYLE));
        const housePoint = toPoint(startLon + 15, ascLon, R.house, C);
        root.append(label({ x: housePoint.x, y: housePoint.y, class: 'sky-chart-house' }, String(house)));
    });
    const center = svg('g', { transform: `translate(${C} ${C})`, class: 'sky-chart-center' });
    center.append(svg('circle', { cx: 0, cy: 0, r: 8, class: 'sky-chart-core' }), svg('path', { d: 'M0 3.4C-5.4-.4-4-5.6 0-3 4-5.6 5.4-.4 0 3.4Z', class: 'sky-chart-heart' }));
    root.append(center, radial(ascLon, ascLon, 12, R.outer, 'sky-chart-asc-line'));
    const pillPoint = toPoint(ascLon, ascLon, ASC_PILL.r, C);
    const spread = spreadPlanets(planets.filter((p) => Number.isFinite(p.lon)), { ascLon, avoid: [{ ...pillPoint, r: ASC_PILL.size }] });
    const leaders = svg('g', { class: 'sky-chart-leaders' });
    spread.forEach((planet) => leaders.append(radial(planet.lon, ascLon, R.inner, R.inner - 5, 'sky-chart-planet-tick'), leader(planet, ascLon)));
    const pill = svg('g', { transform: `translate(${pillPoint.x} ${pillPoint.y})`, class: 'sky-chart-asc-pill' });
    pill.append(svg('rect', { x: -13, y: -6.5, width: 26, height: 13, rx: 6.5, class: 'sky-chart-asc-pill-bg' }), label({ x: 0, y: 0.5, class: 'sky-chart-asc-label' }, ascLabel));
    root.append(leaders, pill);
    spread.forEach((planet) => {
        const key = String(planet.key || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
        const group = svg('g', { class: `sky-chart-planet sky-chart-planet--${key}` });
        const p = toPoint(planet.at, ascLon, planet.r, C);
        const title = svg('title'); title.textContent = `${planet.name} ${planet.sign} ${planet.degree}`;
        group.append(svg('circle', { cx: p.x, cy: p.y, r: BUBBLE, class: 'sky-chart-planet-bubble' }), label({ x: p.x, y: p.y, class: 'sky-chart-planet-glyph' }, (planet.glyph || '✦') + TEXT_STYLE), title);
        root.append(group);
    });
    return root;
}
