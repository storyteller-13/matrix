/**
 * Today's tarot – draws a card face (and the card back) as an SVG string.
 * Pastel cards in the site's pinks: a soft gradient per suit, a stitched frame, little hearts, a glowing
 * arch, a line-art emblem (some with blushing faces) and the name on a ribbon.
 * Colours are CSS custom properties (see styles/tarot.css), so matrix mode can turn the card green.
 */

const ROMAN = ['0', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv',
    'xvi', 'xvii', 'xviii', 'xix', 'xx', 'xxi'];

/** Roman numeral for a major arcana number (0 → '0'). */
export const toRoman = (n) => ROMAN[n] ?? String(n);

const escapeXml = (text) => String(text).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

/** Lemniscate (infinity) centred at (x, y), `w` wide. */
const infinity = (x, y, w) => {
    const h = w / 4;
    return `<path d="M${x} ${y} C${x - h} ${y - h * 1.4} ${x - w / 2} ${y - h * 1.4} ${x - w / 2} ${y} S${x - h} ${y + h * 1.4} ${x} ${y} S${x + w / 2} ${y + h * 1.4} ${x + w / 2} ${y} S${x + h} ${y - h * 1.4} ${x} ${y} Z" class="tc-line"/>`;
};

/** A small four-point sparkle. */
const sparkle = (x, y, r, cls = 'tc-fill') => (
    `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" class="${cls}"/>`
);

/** An n-point star centred at (x, y). */
const star = (x, y, outer, inner, points = 5, cls = 'tc-fill', rotate = -90) => {
    const pts = [];
    for (let i = 0; i < points * 2; i += 1) {
        const r = i % 2 ? inner : outer;
        const a = ((rotate + (i * 180) / points) * Math.PI) / 180;
        pts.push(`${(x + r * Math.cos(a)).toFixed(2)},${(y + r * Math.sin(a)).toFixed(2)}`);
    }
    return `<polygon points="${pts.join(' ')}" class="${cls}"/>`;
};

const rays = (x, y, r1, r2, count, offset = 0) => {
    let d = '';
    for (let i = 0; i < count; i += 1) {
        const a = ((offset + (i * 360) / count) * Math.PI) / 180;
        d += `M${(x + r1 * Math.cos(a)).toFixed(2)} ${(y + r1 * Math.sin(a)).toFixed(2)} L${(x + r2 * Math.cos(a)).toFixed(2)} ${(y + r2 * Math.sin(a)).toFixed(2)} `;
    }
    return `<path d="${d.trim()}" class="tc-line"/>`;
};

const heart = (x, y, s) => (
    `<path d="M${x} ${y + s * 0.9} C${x - s * 1.4} ${y - s * 0.1} ${x - s * 0.9} ${y - s * 1.1} ${x} ${y - s * 0.45} C${x + s * 0.9} ${y - s * 1.1} ${x + s * 1.4} ${y - s * 0.1} ${x} ${y + s * 0.9} Z" class="tc-line tc-soft"/>`
);

/** Line-art emblems for the 22 major arcana, drawn around (0, 0) in a ~48×56 box. */
const MAJOR_ART = [
    // 0 the fool: a bindle over the shoulder, the cliff edge and a bright sun
    () => `<circle cx="13" cy="-17" r="5" class="tc-line tc-soft"/>${rays(13, -17, 7.5, 10, 8)}
        <path d="M-15 12 L6 -9" class="tc-line"/><circle cx="7" cy="-10" r="4" class="tc-line tc-soft"/>
        <path d="M-24 22 H-2 L5 15 M-2 22 L4 26" class="tc-line"/>${sparkle(-12, -14, 3)}`,
    // 1 the magician: infinity over a wand on the table
    () => `${infinity(0, -20, 20)}<path d="M0 -10 V14 M-20 20 H20 M-16 20 V25 M16 20 V25" class="tc-line"/>
        <circle cx="0" cy="-10" r="2" class="tc-fill"/>${sparkle(-14, -4, 3)}${sparkle(14, 4, 3)}`,
    // 2 the high priestess: two pillars and the moon between them
    () => `<path d="M-20 -24 V24 M-14 -24 V24 M14 -24 V24 M20 -24 V24 M-22 -24 H-12 M12 -24 H22 M-22 24 H-12 M12 24 H22" class="tc-line"/>
        <path d="M6 -4 A10 10 0 1 1 -2 -14 A8 8 0 1 0 6 -4 Z" class="tc-line tc-soft"/>${sparkle(0, 14, 3.5)}`,
    // 3 the empress: venus, crowned with stars
    () => `<circle cx="0" cy="-4" r="10" class="tc-line tc-soft"/><path d="M0 6 V24 M-7 16 H7" class="tc-line"/>
        ${star(-14, -22, 2.4, 1, 5)}${star(-5, -26, 2.4, 1, 5)}${star(5, -26, 2.4, 1, 5)}${star(14, -22, 2.4, 1, 5)}`,
    // 4 the emperor: a crown over an orb
    () => `<path d="M-16 -2 L-16 -18 L-8 -9 L0 -21 L8 -9 L16 -18 L16 -2 Z" class="tc-line tc-soft"/>
        <circle cx="0" cy="13" r="8" class="tc-line"/><path d="M0 5 V0 M-3 2 H3 M-8 13 H8" class="tc-line"/>`,
    // 5 the hierophant: the triple cross and two crossed keys
    () => `<path d="M0 -26 V12 M-9 -18 H9 M-7 -11 H7 M-5 -4 H5" class="tc-line"/>
        <path d="M-15 24 L-3 14 M15 24 L3 14" class="tc-line"/><circle cx="-16" cy="25" r="3" class="tc-line tc-soft"/>
        <circle cx="16" cy="25" r="3" class="tc-line tc-soft"/>`,
    // 6 the lovers: two hearts under a sun
    () => `<circle cx="0" cy="-19" r="5" class="tc-line tc-soft"/>${rays(0, -19, 7.5, 10, 10)}
        ${heart(-7, 10, 9)}${heart(7, 10, 9)}`,
    // 7 the chariot: a canopy of stars over the car and its wheels
    () => `<path d="M-18 -12 Q0 -22 18 -12" class="tc-line"/>${star(0, -15, 3, 1.3)}${star(-10, -12.5, 2, 0.9)}${star(10, -12.5, 2, 0.9)}
        <rect x="-15" y="-6" width="30" height="18" rx="2" class="tc-line tc-soft"/><path d="M-15 0 H15" class="tc-line"/>
        <circle cx="-11" cy="17" r="6" class="tc-line"/><circle cx="11" cy="17" r="6" class="tc-line"/>`,
    // 8 strength: the lion's mane under infinity
    () => `${infinity(0, -21, 18)}<circle cx="0" cy="7" r="10" class="tc-line tc-soft"/>${rays(0, 7, 12, 17, 16)}
        <circle cx="-7" cy="-2" r="2.6" class="tc-line tc-soft"/><circle cx="7" cy="-2" r="2.6" class="tc-line tc-soft"/>${cuteFace(0, 8, 0.9)}`,
    // 9 the hermit: the lantern with a star inside
    () => `<path d="M0 -26 V-16 M-8 -16 H8 L10 -12 V10 L6 16 H-6 L-10 10 V-12 Z" class="tc-line tc-soft"/>
        ${star(0, -1, 7, 3, 6)}<path d="M-6 16 L-8 24 M6 16 L8 24" class="tc-line"/>`,
    // 10 wheel of fortune: an eight-spoked wheel
    () => `<circle cx="0" cy="0" r="20" class="tc-line"/><circle cx="0" cy="0" r="15" class="tc-line tc-faint"/>
        <circle cx="0" cy="0" r="5" class="tc-line tc-soft"/>${rays(0, 0, 5, 20, 8, 22.5)}`,
    // 11 justice: the scales
    () => `<path d="M0 -24 V22 M-10 24 H10 M-18 -14 H18 M-18 -14 L-24 2 M-18 -14 L-12 2 M18 -14 L12 2 M18 -14 L24 2" class="tc-line"/>
        <path d="M-25 2 A7 4 0 0 0 -11 2 Z M11 2 A7 4 0 0 0 25 2 Z" class="tc-line tc-soft"/><circle cx="0" cy="-25" r="2.4" class="tc-fill"/>`,
    // 12 the hanged man: the tau cross and a haloed head below
    () => `<path d="M-18 -24 H18 M0 -24 V-14 M0 -14 V6 M0 -6 L-7 -12 M-7 -12 L-3 -2" class="tc-line"/>
        <circle cx="0" cy="12" r="5" class="tc-line"/><circle cx="0" cy="13" r="10" class="tc-line tc-faint"/>${rays(0, 13, 11, 13.5, 12)}`,
    // 13 death: the white rose and a sun rising
    () => `<path d="M-24 20 H24" class="tc-line"/><path d="M-9 20 A9 9 0 0 1 9 20" class="tc-line tc-soft"/>${rays(0, 20, 11, 15, 7, 194)}
        ${[0, 72, 144, 216, 288].map((a) => {
        const r = (a - 90) * Math.PI / 180;
        return `<circle cx="${(7 * Math.cos(r)).toFixed(2)}" cy="${(-8 + 7 * Math.sin(r)).toFixed(2)}" r="6" class="tc-line tc-soft"/>`;
    }).join('')}<circle cx="0" cy="-8" r="3" class="tc-fill"/>`,
    // 14 temperance: water poured between two cups
    () => `<path d="M-20 -14 H-8 L-10 -4 Q-14 0 -18 -4 Z" class="tc-line tc-soft"/><path d="M8 8 H20 L18 18 Q14 22 10 18 Z" class="tc-line tc-soft"/>
        <path d="M-9 -12 Q8 -14 12 6" class="tc-line"/><path d="M-6 -9 Q7 -9 10 5" class="tc-line tc-faint"/>${sparkle(14, -16, 3)}${sparkle(-12, 14, 3)}`,
    // 15 the devil: horns and a loose chain
    () => `<path d="M-4 -4 C-10 -8 -18 -16 -14 -26 C-12 -18 -8 -14 -2 -12 M4 -4 C10 -8 18 -16 14 -26 C12 -18 8 -14 2 -12" class="tc-line tc-soft"/>
        ${star(0, 4, 7, 3, 5, 'tc-line', 90)}<ellipse cx="-11" cy="20" rx="4" ry="6" class="tc-line"/><ellipse cx="-3" cy="22" rx="6" ry="3.5" class="tc-line"/>
        <ellipse cx="6" cy="20" rx="4" ry="6" class="tc-line"/><ellipse cx="14" cy="22" rx="6" ry="3.5" class="tc-line"/>`,
    // 16 the tower: lightning knocks off the crown
    () => `<path d="M-8 26 V-10 H8 V26 M-12 26 H12 M-4 2 h0.1 M4 12 h0.1" class="tc-line"/><path d="M-10 -14 L-6 -22 L0 -18 L6 -24 L10 -16" class="tc-line tc-soft"/>
        <path d="M18 -28 L8 -14 L14 -13 L4 2" class="tc-line tc-hot"/>${sparkle(-16, 6, 3)}${sparkle(18, 14, 2.5)}`,
    // 17 the star: one great star and seven small ones
    () => `${star(0, -4, 19, 9, 5, 'tc-line tc-soft', -90)}${cuteFace(0, -2, 0.85)}
        ${[[-19, -22], [19, -22], [-23, 4], [23, 4], [-15, 22], [15, 22], [0, 24]].map(([x, y]) => star(x, y, 2.6, 1.1, 8)).join('')}`,
    // 18 the moon: a face in the moon, falling drops and two towers
    () => `<path d="M6 -23 A15 15 0 1 0 6 7 A20 20 0 0 1 6 -23 Z" class="tc-line tc-soft"/>${cuteFace(-4.6, -7, 0.72)}${star(12, -18, 3, 1.3)}
        <path d="M-24 26 V14 H-18 V26 M18 26 V14 H24 V26" class="tc-line"/>${sparkle(-12, 14, 2)}${sparkle(0, 18, 2)}${sparkle(12, 12, 2)}`,
    // 19 the sun: a full sun with long and short rays
    () => `<circle cx="0" cy="0" r="11" class="tc-line tc-soft"/>${rays(0, 0, 14, 22, 8)}${rays(0, 0, 14, 17.5, 8, 22.5)}
        ${cuteFace(0, 1, 1.1)}`,
    // 20 judgement: the trumpet and its banner, rays from above
    () => `${rays(0, -30, 6, 16, 7, 50)}<path d="M-20 16 L10 -8 L16 -16 L18 -6 L12 -4 Z" class="tc-line tc-soft"/>
        <path d="M-6 5 V22 H8 V11" class="tc-line"/><path d="M1 12 V20 M-3 16 H5" class="tc-line"/>`,
    // 21 the world: the laurel wreath with a star at its heart
    () => `<ellipse cx="0" cy="0" rx="15" ry="22" class="tc-line"/><ellipse cx="0" cy="0" rx="12" ry="19" class="tc-line tc-faint"/>
        <path d="M-3 -22 L0 -25 L3 -22 L0 -19 Z M-3 22 L0 25 L3 22 L0 19 Z" class="tc-fill"/>${star(0, 0, 7, 3, 5)}
        ${sparkle(-22, -22, 3)}${sparkle(22, -22, 3)}${sparkle(-22, 22, 3)}${sparkle(22, 22, 3)}`,
];

/** Suit emblems, drawn around (0, 0) in a ~20×24 box. */
const SUIT_ART = {
    wands: `<path d="M-3 11 L3 -11" class="tc-line"/><path d="M1.6 -6 q4 -2 4.5 -5.5 q-4 .6 -4.5 5.5 Z M-1 3 q-4.6 -.8 -6 -4.2 q4.2 .2 6 4.2 Z" class="tc-line tc-soft"/>
        <circle cx="3.4" cy="-12" r="1.4" class="tc-fill tc-hot"/>`,
    cups: `<path d="M-8 -10 H8 Q8 1 0 3 Q-8 1 -8 -10 Z" class="tc-line tc-soft"/><path d="M0 3 V9 M-5 11 H5 M-4.5 9 H4.5" class="tc-line"/>
        <path d="M-5 -7 Q0 -5 5 -7" class="tc-line tc-faint"/>`,
    swords: `<path d="M0 -13 L2 -9 V4 H-2 V-9 Z" class="tc-line tc-soft"/><path d="M-6.5 4 H6.5 M0 4 V10" class="tc-line"/>
        <circle cx="0" cy="11.6" r="1.6" class="tc-fill"/>`,
    pentacles: `<circle cx="0" cy="0" r="10" class="tc-line tc-soft"/>${star(0, 0.6, 7, 2.8, 5, 'tc-line')}`,
};

/** Pip positions for two to ten, inside the arch (x ±20, y ±32). */
const PIPS = {
    2: [[0, -20], [0, 20]],
    3: [[0, -24], [0, 0], [0, 24]],
    4: [[-12, -18], [12, -18], [-12, 18], [12, 18]],
    5: [[-12, -20], [12, -20], [0, 0], [-12, 20], [12, 20]],
    6: [[-12, -24], [12, -24], [-12, 0], [12, 0], [-12, 24], [12, 24]],
    7: [[-12, -24], [12, -24], [0, -12], [-12, 0], [12, 0], [-12, 24], [12, 24]],
    8: [[-12, -26], [12, -26], [0, -13], [-12, 0], [12, 0], [0, 13], [-12, 26], [12, 26]],
    9: [[-12, -27], [12, -27], [-12, -9], [12, -9], [0, 0], [-12, 9], [12, 9], [-12, 27], [12, 27]],
    10: [[-12, -28], [12, -28], [0, -19], [-12, -9], [12, -9], [-12, 9], [12, 9], [0, 19], [-12, 28], [12, 28]],
};

/** What sits above the emblem on a court card. */
const COURT_TOP = {
    page: `${star(0, -22, 5, 2, 5)}`,
    knight: `<path d="M-9 -16 Q-9 -28 0 -28 Q9 -28 9 -16 Z M-9 -20 H9" class="tc-line tc-soft"/><path d="M0 -28 Q4 -34 10 -33" class="tc-line"/>`,
    queen: `<path d="M-10 -15 L-12 -27 L-5 -20 L0 -29 L5 -20 L12 -27 L10 -15 Z" class="tc-line tc-soft"/><circle cx="0" cy="-29" r="1.6" class="tc-fill"/>`,
    king: `<path d="M-11 -15 V-26 L-5.5 -21 L0 -28 L5.5 -21 L11 -26 V-15 Z" class="tc-line tc-soft"/><path d="M0 -28 V-33 M-2.4 -31 H2.4" class="tc-line"/>`,
};

const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;

function minorArt(card) {
    const emblem = SUIT_ART[card.suit];
    if (card.rank === 'ace') {
        const face = card.suit === 'cups' ? cuteFace(0, -6, 0.95) : '';
        return `${at(0, 0, 2.1, emblem)}${face}${rays(0, 0, 30, 34, 12)}`;
    }
    if (PIPS[card.number]) {
        const scale = card.number > 6 ? 0.78 : 0.95;
        return PIPS[card.number].map(([x, y]) => at(x, y, scale, emblem)).join('');
    }
    return `${COURT_TOP[card.rank]}${at(0, 8, 1.55, emblem)}`;
}

/** The card's art: an emblem for a major, pips for two–ten, a large emblem for an ace, a crown for court. */
export function cardArt(card) {
    if (card.arcana === 'major') return (MAJOR_ART[card.number] || MAJOR_ART[0])();
    return minorArt(card);
}

/** Small top label: roman numeral for majors, rank for minors. */
export function cardNumeral(card) {
    if (card.arcana === 'major') return toRoman(card.number);
    if (card.number <= 10) return card.number === 1 ? 'a' : String(card.number);
    return { page: 'p', knight: 'kn', queen: 'q', king: 'k' }[card.rank];
}

/** A little heart, `s` across, centred at (x, y). */
const tinyHeart = (x, y, s, cls = 'tc-heart') => (
    `<path d="M${x} ${y + s * 0.42} C${x - s * 0.75} ${y - s * 0.05} ${x - s * 0.5} ${y - s * 0.6} ${x} ${y - s * 0.22} C${x + s * 0.5} ${y - s * 0.6} ${x + s * 0.75} ${y - s * 0.05} ${x} ${y + s * 0.42} Z" class="${cls}"/>`
);

/** A sleepy, blushing little face centred at (x, y); `s` scales it. */
export const cuteFace = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" class="tc-face">
    <ellipse cx="-4.6" cy="1.6" rx="2" ry="1.2" class="tc-blush"/><ellipse cx="4.6" cy="1.6" rx="2" ry="1.2" class="tc-blush"/>
    <circle cx="-2.6" cy="-0.8" r="0.85" class="tc-eye"/><circle cx="2.6" cy="-0.8" r="0.85" class="tc-eye"/>
    <path d="M-1.3 1 Q0 2.3 1.3 1" class="tc-mouth"/></g>`;

/** The full card face as an SVG string. `locale` picks the name on the ribbon at the bottom. */
export function renderCardFace(card, { locale = 'en' } = {}) {
    const theme = card.arcana === 'major' ? 'major' : card.suit;
    const name = card.name[locale] || card.name.en;
    const size = name.length > 16 ? 6.6 : name.length > 12 ? 7.4 : 8.4;
    // Ids are per card, so two cards on one page never share a gradient.
    // Long names are squeezed to fit the ribbon (monospace in matrix mode runs wider than the pink font).
    const fit = name.length * size * 0.6 > 64 ? ' textLength="64" lengthAdjust="spacingAndGlyphs"' : '';
    const numeral = cardNumeral(card);
    const badge = Math.max(14, 6 + numeral.length * 4.6);
    const bg = `tarot-bg-${card.id}`;
    const halo = `tarot-halo-${card.id}`;
    return `<svg class="tarot-svg tarot-theme-${theme}" viewBox="0 0 100 166" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs>
        <linearGradient id="${bg}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" class="tc-bg-top"/><stop offset="1" class="tc-bg-bottom"/></linearGradient>
        <radialGradient id="${halo}" cx="0.5" cy="0.42" r="0.6"><stop offset="0" class="tc-halo-in"/><stop offset="1" class="tc-halo-out"/></radialGradient>
    </defs>
    <rect x="0.75" y="0.75" width="98.5" height="164.5" rx="10" fill="url(#${bg})" class="tc-card"/>
    <rect x="5" y="5" width="90" height="156" rx="7" class="tc-stitch"/>
    ${tinyHeart(11, 11.5, 5)}${tinyHeart(89, 11.5, 5)}${tinyHeart(11, 154.5, 5)}${tinyHeart(89, 154.5, 5)}
    <rect x="${50 - badge / 2}" y="8" width="${badge}" height="14" rx="7" class="tc-badge"/>
    <text x="50" y="17.6" class="tc-numeral" text-anchor="middle">${escapeXml(numeral)}</text>
    <path d="M15 130 V54 A35 35 0 0 1 85 54 V130 Q85 133 82 133 H18 Q15 133 15 130 Z" fill="url(#${halo})" class="tc-arch"/>
    <g class="tc-dust">${[[23, 44, 3], [77, 40, 2.6], [81, 74, 2.2], [19, 88, 2.4], [26, 120, 2.6], [74, 122, 3]].map(([x, y, r]) => tinyHeart(x, y, r, 'tc-heart tc-faint')).join('')}
        ${[[50, 32], [33, 30], [67, 30], [79, 100], [21, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9"/>`).join('')}</g>
    <g transform="translate(50 87)" class="tc-art">${cardArt(card)}</g>
    <path d="M12 141 L7 146 L12 151 H18 V141 Z M88 141 L93 146 L88 151 H82 V141 Z" class="tc-ribbon-tail"/>
    <rect x="15" y="138" width="70" height="16" rx="8" class="tc-ribbon"/>
    <text x="50" y="149" class="tc-name" text-anchor="middle" font-size="${size}"${fit}>${escapeXml(name)}</text>
</svg>`;
}

/** The back of the card: a sleepy crescent moon among hearts and stars, on pink. */
export function renderCardBack() {
    return `<svg class="tarot-svg tarot-back-svg" viewBox="0 0 100 166" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <rect x="0.75" y="0.75" width="98.5" height="164.5" rx="10" class="tc-back"/>
    <rect x="5" y="5" width="90" height="156" rx="7" class="tc-stitch"/>
    <g transform="translate(50 83)">
        <circle r="31" class="tc-line tc-faint"/><circle r="25" class="tc-line tc-soft"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r = (a * Math.PI) / 180;
        return tinyHeart(Math.round(28 * Math.cos(r) * 100) / 100, Math.round(28 * Math.sin(r) * 100) / 100, 3.4);
    }).join('')}
        <path d="M6 -16 A16 16 0 1 0 6 16 A24 24 0 0 1 6 -16 Z" class="tc-moon"/>
        ${cuteFace(-4.4, 0, 0.75)}
        ${star(11, -8, 3.6, 1.6, 5, 'tc-fill')}${star(13, 9, 2.4, 1.1, 5, 'tc-fill')}
    </g>
    ${tinyHeart(50, 30, 6)}${tinyHeart(50, 138, 6)}
    ${sparkle(18, 20, 2.6)}${sparkle(82, 20, 2.6)}${sparkle(18, 146, 2.6)}${sparkle(82, 146, 2.6)}
    ${[[30, 44], [70, 44], [30, 124], [70, 124], [14, 83], [86, 83]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" class="tc-fill tc-faint"/>`).join('')}
</svg>`;
}
