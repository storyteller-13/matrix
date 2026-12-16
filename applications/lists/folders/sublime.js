/**
 * Sublime folder: 13 things that make me smile (thanksgiving 2026).
 */
import { listEntry } from './list-entry.js';

/**
 * 13 things that make me smile (thanksgiving 2026) – ranked, first item first.
 */
const SMILE_TOP_10_2026 = {
    title: '13 things that make me smile (thanksgiving 2026)',
    shareId: 'smile-top-10-2026',
    categories: [
        {
            label: '13 things that make me smile (thanksgiving 2026)',
            ranked: true,
            hideHeading: true,
            books: [
                { title: 'wake up with the sun coming in through the window and birds singing, after a very good night of sleep, in a comfortable bed with comfortable pillows and blankets, and having had a very good dream' },
                { title: 'that first delicious, fresh, hot latte in the morning, right before i sit down at my desk to work' },
                { title: 'being able to work, learn something new every day, and have my fleet of agents working on multiple parallel problems without being sloppy' },
                { title: 'an unexpected moment of love or a fun interaction with friends, either irl or online (and being shielded from anyone who does not respect my humanity at this point in my life and career)' },
                { title: 'being in love with someone with a kind heart, who truly sees me and loves me for the rest of our lives' },
                { title: 'good music for every mood in life: rock, pop, electronic, jazz, classical, everything (just need to feel great)' },
                { title: 'watch a very good movie for the first time, and think about it for days afterward' },
                { title: 'read a very good book for the first time, and think about it for days afterward' },
                { title: 'look in the mirror and see how beautiful i am' },
                { title: 'go to a new art museum and find pieces that evoke some kind of emotion in my brain' },
                { title: 'spend a little time cleaning, organizing, and making my home feel beautiful, with candles, a good soundtrack, and good snacks' },
                { title: 'know that i am safe, that justice always prevails, and that the future is going to be amazing' },
                { title: 'delicious, fresh sushi' },
            ],
        },
    ],
};

window.SMILE_TOP_10_2026 = SMILE_TOP_10_2026;

/**
 * 13 things i love about san francisco (holidays 2026) – ranked, first item first. Items still to be added.
 */
const SF_13_THINGS = {
    title: '13 things i love about san francisco (holidays 2026)',
    shareId: 'sf-13-things',
    categories: [
        {
            label: '13 things i love about san francisco (holidays 2026)',
            ranked: true,
            hideHeading: true,
            books: [
                    { title: 'the place where i have been the happiest in my life; where, a decade ago, i said this was where i would die'},
                    { title: 'the local music scene; the skateboarding culture; the colorful murals and street art; all that energy' },
                    { title: 'the fact that the weather is so similar to my hometown; perfect for focus mode (plus the microclimates)' },
                    { title: 'karl the fog and the golden gate from every side' },
                    { title: 'sunset + picnic at the dolores park, golden gate park, all the parks and secret spots' },
                    { title: 'a hike to twin peaks and the view of the city from there' },
                    { title: 'haight-ashbury’s stores and counterculture history (and the anarchist bookstore)' },
                    { title: 'discovering a perfect new café and getting that delicious, fresh latte' },
                    { title: 'the beautiful colorful weirdness of everything and everyone... it feels like home' },
                    { title: 'that frigid ocean beach and pacifica beach water, plus the long walks along the waterfront (plus santa cruz and big sur right around the corner)' },
                    { title: 'the startup culture; the dream that we can build the future and change the world' },
                    { title: 'the feeling that you can always start something new, meet a new fascinating friend, and become someone you could not have imagined being before' },
                    { title: 'the energy is just different from anywhere else in the world (perhaps the closest i have found is tokyo); every moment feels like i am exactly where i should be' },
            ],
        },
    ],
};

window.SF_13_THINGS = SF_13_THINGS;

export function sublimeEntries(t) {
    return [
        listEntry('smile-top-10-2026', t('menu.smileTop102026', '13 things that make me smile (thanksgiving 2026)'), { icon: 'smile' }),
        listEntry('sf-13-things', t('menu.sf13Things', '13 things i love about san francisco (holidays 2026)'), { icon: 'bridge' }),
    ];
}
