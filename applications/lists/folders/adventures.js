/**
 * Adventures folder: the bucket list, cities lived and countries explored.
 */
import { listEntry } from './list-entry.js';
import { myGuidesEntries } from './my-guides.js';

/**
 * Adventures: my bucket list (continents → countries → places), the cities i have lived and the countries i have explored.
 */

const BUCKET_LIST = {
    title: 'my bucket list',
    shareId: 'bucket-list',
    regions: [
        {
            id: 'americas',
            label: 'americas',
            emoji: '🌎',
            countries: [
                { name: 'dominican republic', places: [] },
                { name: 'turks & caicos', places: [] },
                { name: 'cuba', places: ['havana'] },
                { name: 'jamaica', places: [] },
                { name: 'costa rica', places: ['nicoya peninsula', 'guanacaste'] },
                { name: 'mexico', places: ['tulum', 'mexico city', 'chichen itza', 'cancun', 'yucatan', 'todos santos', 'oaxaca', 'playa del carmen', 'monarch butterfly reserve'] },
                { name: 'caribbean seas', places: ['st. lucia', 'bahamas', 'barbados', 'costa smeralda', 'anguilla', 'providence', 'belize'] },
                { name: 'peru', places: ['machu picchu'] },
                { name: 'usa', places: ['grand canyon national park', 'hohokam, arizona', 'yellowstone national park', 'alexandria, virginia', 'alaska', 'arches national park', 'moab', 'austin', 'portland', 'zion national park', 'maroon bells', 'cathedral rock', 'astrology library', 'buckland museum', 'voodoo museum', 'witch museum salem'] },
                { name: 'canada', places: ['banff', 'montreal', 'vancouver', 'quebec', 'whistler'] },
                { name: 'easter island', places: [] },
                { name: 'brazil', places: ['fernando de noronha', 'lençóis maranhenses national park'] },
            ],
        },
        {
            id: 'asia',
            label: 'asia',
            emoji: '🌏',
            countries: [
                { name: 'philippines', places: ['manila', 'cebu', 'enchanted river', 'el nido'] },
                { name: 'cambodia', places: ['siem reap'] },
                { name: 'myanmar', places: ['bagan'] },
                { name: 'nepal', places: ['kathmandu'] },
                { name: 'sri lanka', places: ['kandy'] },
                { name: 'uzbekistan', places: ['samarkand, bukhara, and khiva'] },
                { name: 'russia', places: ['moscow'] },
                { name: 'taiwan', places: ['taipei'] },
                { name: 'japan', places: ['fukuoka', 'naoshima', 'mie', 'kinosaki onsen', 'onomichi', 'mount fuji', 'kumano kodo', 'nara', 'kanazawa', 'hakone', 'wakayama', 'shirakawa-go'] },
                { name: 'thailand', places: ['phuket', 'ko samui'] },
                { name: 'indonesia', places: ['bali', 'gunung padang'] },
                { name: 'south korea', places: ['seoul'] },
                { name: 'china', places: ['beijing', 'stone forest', 'great wall', 'terracotta army', 'li river', 'hong kong'] },
                { name: 'vietnam', places: ['hoi an', 'hanoi', 'da nang', 'ha long bay'] },
                { name: 'laos', places: [] },
                { name: 'india', places: ['taj mahal', 'paro valley, bhutan', 'jaipur', 'udaipur', 'new delhi'] },
                { name: 'himalayas', places: [] },
                { name: 'middle east', places: ['jerusalem', 'the dead sea', 'petra', 'hurghada', 'ras al-khaimah'] },
                { name: 'turkey', places: ['istanbul', 'cappadocia', 'göbekli tepe'] },
            ],
        },
        {
            id: 'europe',
            label: 'europe',
            emoji: '🏰',
            countries: [
                { name: 'france', places: ['calanques', 'the jura', 'burgundy', 'alsace', 'mont saint-michel abbey', 'loire valley', 'white lion inn', 'carnac stones', 'dendera zodiac at the louvre', 'musée de l’hermitage', 'chateau de puilaurens', 'la maison de la magie robert-houdin'] },
                { name: 'italy', places: ['sardegna', 'florence', 'rome', 'pompeii', 'abruzzo', 'dolomites', 'siena', 'urbino', 'tuscany', 'turin', 'naples','cinque terre', 'lake garda', 'village of witches', 'alchemical door of rivodutri', 'museo internazionale dei tarocchi', 'castello scaligero di sirmione'] },
                { name: 'portugal', places: ['algarve', 'porto', 'pico', 'madeira', 'the azores', 'sao miguel'] },
                { name: 'hungary', places: ['budapest'] },
                { name: 'spain', places: ['mallorca', 'witchcraft museum in spain', 'marbella', 'granada'] },
                { name: 'denmark', places: ['copenhagen', 'faroe islands'] },
                { name: 'greenland', places: ['disko bay'] },
                { name: 'greece', places: ['thessaloniki', 'zakynthos', 'crete', 'antipaxos', 'meteora', 'pitsa tomb'] },
                { name: 'norway', places: ['tromso', 'svalbard', 'lofoten islands'] },
                { name: 'germany', places: ['castle frankenstein', 'magicum', 'wewelsburg castle'] },
                { name: 'switzerland', places: ['matterhorn', 'st. moritz', 'berner oberland', 'hexenmuseum schweiz', 'gruyeres'] },
                { name: 'sweden', places: ['gothenburg', 'stora hammars stones', 'bla jungfrun', 'church in bro'] },
                { name: 'reykjavík, iceland', places: ['northern lights', 'museum of sorcery'] },
                { name: 'england', places: ['stonehenge', 'london', 'liverpool', 'the magic circle', 'glastonbury tor', 'museum of witchcraft and magic, boscastle', 'museum of witchcraft, cornwall'] },
                { name: 'scotland', places: ['edinburgh'] },
                { name: 'ireland', places: ['kerry'] },
                { name: 'belgium', places: ['bruges'] },
                { name: 'lithuania', places: ['trakai castle'] },
                { name: 'croatia', places: ['split', 'zagreb', 'zadar', 'dubrovnik'] },
                { name: 'slovenia', places: ['ljubljana'] },
                { name: 'cyprus', places: ['nicosia'] },
                { name: 'austria', places: ['pagan\'s gate'] },
                { name: 'czech republic', places: ['houska castle', 'speculum alchemia', 'the museum of alchemists of old prague', 'muzeum alchymie'] },
                { name: 'netherlands', places: ['the hague'] },
            ],
        },
        {
            id: 'oceania',
            label: 'oceania',
            emoji: '🏝️',
            countries: [
                { name: 'new zealand', places: ['south island', 'waikato', 'moeraki boulders', 'milford sound fjord'] },
                { name: 'australia', places: ['sydney', 'great barrier reef', 'victoria', 'great ocean road', 'tasmania', 'red centre', 'queensland'] },
                { name: 'polynesia', places: ['bora bora', 'fiji', 'tahiti', 'temwen island'] },
            ],
        },
        {
            id: 'africa',
            label: 'africa',
            emoji: '🌍',
            countries: [
                { name: 'indian islands', places: ['mauritius'] },
                { name: 'morocco', places: ['marrakesh'] },
                { name: 'namibia', places: ['deadvlei', 'cape cross seal reserve', 'okaukuejo waterhole'] },
                { name: 'mozambique', places: ['ilha caldeira'] },
                { name: 'congo', places: ['virunga national park'] },
                { name: 'seychelles', places: ['la digue'] },
                { name: 'south africa', places: ['cape town', 'hermanus', 'panorama route', 'kruger national park'] },
            ],
        },
    ],
};

window.BUCKET_LIST = BUCKET_LIST;

/**
 * Cities i have lived in, in order – rendered as numbered city cards.
 */
const CITIES_LIVED = {
    title: 'cities i have lived in',
    shareId: 'cities-lived',
    subtitle: '(i consider myself to be living in a city whenever i spend more than a month in my own apartment there)',
    cities: [
        { city: 'curitiba', where: 'brazil' },
        { city: 'sao paulo', where: 'brazil' },
        { city: 'santiago', where: 'chile' },
        { city: 'worcester', where: 'ma' },
        { city: 'washington', where: 'dc' },
        { city: 'port jefferson', where: 'ny' },
        { city: 'stony brook', where: 'ny' },
        { city: 'manhattan', where: 'ny' },
        { city: 'san francisco', where: 'ca', url: '?list=sf-13-things' },
        { city: 'cupertino', where: 'ca' },
        { city: 'honolulu', where: 'hi' },
        { city: 'north shore', where: 'hi' },
        { city: 'maui', where: 'hi' },
        { city: 'kona', where: 'hi' },
        { city: 'encinitas', where: 'ca' },
        { city: 'solana beach', where: 'ca' },
        { city: 'los angeles', where: 'ca' },
        { city: 'malibu', where: 'ca' },
        { city: 'seattle', where: 'wa' },
        { city: 'denver', where: 'co' },
        { city: 'new orleans', where: 'la' },
        { city: 'berlin', where: 'germany' },
        { city: 'hamburg', where: 'germany' },
        { city: 'munich', where: 'germany' },
        { city: 'barcelona', where: 'spain' },
        { city: 'valencia', where: 'spain' },
        { city: 'paris', where: 'france' },
        { city: 'cannes', where: 'france' },
        { city: 'dubai', where: 'uae' },
        { city: 'malta' },
        { city: 'singapore' },
        { city: 'santorini', where: 'greece' },
        { city: 'catania', where: 'italy' },
        { city: 'amsterdam', where: 'the netherlands' },
        { city: 'tokyo', where: 'japan' },
        { city: 'osaka', where: 'japan' },
        { city: 'an island in malaysia' },
    ],
};

window.CITIES_LIVED = CITIES_LIVED;

/**
 * Countries i have explored – flag cards in the order i listed them.
 */
const COUNTRIES_EXPLORED = {
    title: 'countries i have explored',
    shareId: 'countries-explored',
    visited: [
        { name: 'brazil', flag: '🇧🇷' },
        { name: 'argentina', flag: '🇦🇷' },
        { name: 'chile', flag: '🇨🇱' },
        { name: 'colombia', flag: '🇨🇴' },
        { name: 'puerto rico', flag: '🇵🇷' },
        { name: 'mexico', flag: '🇲🇽' },
        { name: 'usa', flag: '🇺🇸' },
        { name: 'canada', flag: '🇨🇦' },
        { name: 'japan', flag: '🇯🇵' },
        { name: 'singapore', flag: '🇸🇬' },
        { name: 'uae', flag: '🇦🇪' },
        { name: 'malta', flag: '🇲🇹' },
        { name: 'france', flag: '🇫🇷' },
        { name: 'italy', flag: '🇮🇹' },
        { name: 'germany', flag: '🇩🇪' },
        { name: 'belgium', flag: '🇧🇪' },
        { name: 'greece', flag: '🇬🇷' },
        { name: 'monaco', flag: '🇲🇨' },
        { name: 'netherlands', flag: '🇳🇱' },
        { name: 'spain', flag: '🇪🇸' },
        { name: 'portugal', flag: '🇵🇹' },
        { name: 'poland', flag: '🇵🇱' },
        { name: 'czech republic', flag: '🇨🇿' },
        { name: 'austria', flag: '🇦🇹' },
        { name: 'england', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
        { name: 'thailand', flag: '🇹🇭' },
        { name: 'egypt', flag: '🇪🇬' },
        { name: 'canary islands', flag: '🇮🇨' },
        { name: 'switzerland', flag: '🇨🇭' },
        { name: 'malaysia', flag: '🇲🇾' },
    ],
};

window.COUNTRIES_EXPLORED = COUNTRIES_EXPLORED;

export function adventuresEntries(t) {
    return [
        { id: 'my-guides', label: t('menu.myGuides', 'my guides'), kind: 'folder', getEntries: myGuidesEntries },
        listEntry('bucket-list', t('menu.bucketList', 'my bucket list'), { icon: 'pin' }),
        listEntry('cities-lived', t('menu.citiesLived', 'cities i have lived in'), { icon: 'home' }),
        listEntry('countries-explored', t('menu.countriesExplored', 'countries i have explored'), { icon: 'globe' }),
    ];
}
