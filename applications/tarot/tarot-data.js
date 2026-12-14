/**
 * Today's tarot – the full 78-card deck, with names and keywords in english and japanese.
 * Each card: { id, arcana: 'major' | 'minor', number, suit?, rank?, name: { en, ja },
 * upright: { en: [..3], ja: [..3] }, reversed: { en: [..3], ja: [..3] } }.
 * Ids are stable (they may end up in links): `major-<n>` and `<suit>-<rank>`.
 */

/** [en name, ja name, upright en, upright ja, reversed en, reversed ja] – keywords separated by ' / '. */
const MAJOR = [
    ['the fool', '愚者', 'beginnings / freedom / a leap of faith', 'はじまり / 自由 / 信じて跳ぶ', 'recklessness / hesitation / holding back', '無鉄砲 / ためらい / 足ぶみ'],
    ['the magician', '魔術師', 'willpower / skill / making it real', '意志 / 技 / かたちにする', 'scattered focus / untapped talent / tricks', '集中の欠如 / 眠った才能 / ごまかし'],
    ['the high priestess', '女教皇', 'intuition / mystery / inner voice', '直感 / 神秘 / 内なる声', 'secrets / disconnection / noise', '秘密 / すれ違い / 雑音'],
    ['the empress', '女帝', 'abundance / nurturing / creativity', '豊かさ / 育む力 / 創造', 'dependence / creative block / neglect', '依存 / 創造の停滞 / おざなり'],
    ['the emperor', '皇帝', 'structure / stability / leadership', '秩序 / 安定 / 統率', 'rigidity / control / stubbornness', '頑固さ / 支配 / 融通のなさ'],
    ['the hierophant', '教皇', 'tradition / teaching / belonging', '伝統 / 教え / 帰属', 'rebellion / new paths / questioning', '反抗 / 新しい道 / 問い直し'],
    ['the lovers', '恋人', 'love / harmony / choices', '愛 / 調和 / 選択', 'imbalance / misalignment / doubt', '不均衡 / ずれ / 迷い'],
    ['the chariot', '戦車', 'determination / momentum / victory', '決意 / 勢い / 勝利', 'no direction / scattered will / obstacles', '迷走 / 意志のぶれ / 障害'],
    ['strength', '力', 'courage / patience / gentle power', '勇気 / 忍耐 / やさしい強さ', 'self-doubt / impatience / fear', '自信のなさ / 焦り / 恐れ'],
    ['the hermit', '隠者', 'solitude / reflection / inner light', '孤独 / 内省 / 内なる光', 'isolation / loneliness / withdrawal', '孤立 / さびしさ / 引きこもり'],
    ['wheel of fortune', '運命の輪', 'cycles / luck / turning points', '循環 / 幸運 / 転機', 'resistance / bad timing / setbacks', '抵抗 / 間の悪さ / 後退'],
    ['justice', '正義', 'truth / fairness / balance', '真実 / 公正 / 均衡', 'dishonesty / bias / avoidance', '不誠実 / 偏り / 責任逃れ'],
    ['the hanged man', '吊るされた男', 'pause / surrender / new perspective', '一時停止 / 手放す / 新しい視点', 'stalling / resistance / indecision', '停滞 / 抵抗 / 優柔不断'],
    ['death', '死神', 'endings / transformation / letting go', '終わり / 変容 / 手放す', 'clinging / fear of change / stagnation', '執着 / 変化への恐れ / よどみ'],
    ['temperance', '節制', 'balance / moderation / patience', '調和 / 節度 / 辛抱', 'excess / imbalance / haste', '過剰 / 不均衡 / 性急さ'],
    ['the devil', '悪魔', 'attachment / temptation / shadow', '執着 / 誘惑 / 影', 'release / freedom / breaking chains', '解放 / 自由 / 鎖を断つ'],
    ['the tower', '塔', 'upheaval / revelation / sudden change', '激変 / 啓示 / 突然の変化', 'averted disaster / fear of change / delay', '回避 / 変化への恐れ / 先送り'],
    ['the star', '星', 'hope / renewal / serenity', '希望 / 再生 / 静けさ', 'despair / lost faith / disconnection', '失望 / 信じる心の喪失 / 断絶'],
    ['the moon', '月', 'dreams / intuition / the unknown', '夢 / 直感 / 未知', 'confusion / fear / clarity returning', '混乱 / 不安 / 晴れていく霧'],
    ['the sun', '太陽', 'joy / warmth / success', '喜び / ぬくもり / 成功', 'dimmed joy / overconfidence / delay', '曇った喜び / 過信 / 遅れ'],
    ['judgement', '審判', 'awakening / renewal / a calling', '目覚め / 再生 / 天命', 'self-doubt / ignoring the call / regret', '自己不信 / 呼び声を無視 / 後悔'],
    ['the world', '世界', 'completion / wholeness / travel', '完成 / まるごと / 旅', 'unfinished business / shortcuts / delay', 'やり残し / 近道 / 遅延'],
];

export const SUITS = {
    wands: { en: 'wands', ja: 'ワンド', element: { en: 'fire', ja: '火' } },
    cups: { en: 'cups', ja: 'カップ', element: { en: 'water', ja: '水' } },
    swords: { en: 'swords', ja: 'ソード', element: { en: 'air', ja: '風' } },
    pentacles: { en: 'pentacles', ja: 'ペンタクル', element: { en: 'earth', ja: '地' } },
};

export const RANKS = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'page', 'knight', 'queen', 'king'];
const RANK_JA = ['エース', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'ペイジ', 'ナイト', 'クイーン', 'キング'];

/** Per suit, in RANKS order: [upright en, upright ja, reversed en, reversed ja]. */
const MINOR = {
    wands: [
        ['inspiration / a new spark / potential', 'ひらめき / 新しい火花 / 可能性', 'delays / low drive / false start', '遅れ / やる気の欠如 / 空回り'],
        ['planning / future vision / decisions', '計画 / 未来への展望 / 決断', 'fear of the unknown / playing safe / poor planning', '未知への恐れ / 安全策 / 計画不足'],
        ['expansion / foresight / progress', '拡大 / 先見 / 前進', 'obstacles / delays / frustration', '障害 / 遅れ / もどかしさ'],
        ['celebration / home / harmony', '祝福 / ふるさと / 調和', 'instability / transition / unrest', '不安定 / 移り変わり / 落ち着かなさ'],
        ['competition / conflict / friction', '競争 / 衝突 / 摩擦', 'avoiding conflict / truce / inner tension', '争いを避ける / 休戦 / 内なる緊張'],
        ['victory / recognition / confidence', '勝利 / 称賛 / 自信', 'ego / fall from grace / doubt', 'うぬぼれ / 失墜 / 疑い'],
        ['standing your ground / courage / defense', '踏みとどまる / 勇気 / 守り', 'giving up / overwhelm / exhaustion', 'あきらめ / 圧倒 / 疲れ'],
        ['swift action / movement / news', 'すばやい行動 / 動き / 知らせ', 'delays / frustration / waiting', '遅れ / いらだち / 待機'],
        ['resilience / persistence / the last stretch', '粘り強さ / 持久力 / あと一息', 'fatigue / paranoia / stubbornness', '疲労 / 疑心 / 意地'],
        ['burden / responsibility / hard work', '重荷 / 責任 / 努力', 'release / delegation / letting go', '解放 / 人に任せる / 手放す'],
        ['curiosity / enthusiasm / discovery', '好奇心 / 熱意 / 発見', 'distraction / hesitation / impatience', '気が散る / ためらい / せっかち'],
        ['adventure / passion / boldness', '冒険 / 情熱 / 大胆さ', 'impulsiveness / haste / scattered energy', '衝動 / 性急 / エネルギーの空回り'],
        ['confidence / warmth / determination', '自信 / あたたかさ / 決意', 'jealousy / insecurity / burnout', '嫉妬 / 不安 / 燃え尽き'],
        ['vision / leadership / courage', 'ビジョン / 統率力 / 勇気', 'impulsiveness / arrogance / high expectations', '衝動 / 傲慢 / 高すぎる期待'],
    ],
    cups: [
        ['new love / compassion / an overflowing heart', '新しい愛 / 思いやり / あふれる心', 'blocked feelings / emptiness / holding back', '閉ざした感情 / 空虚 / ためらい'],
        ['partnership / connection / mutual love', 'パートナーシップ / つながり / 相思相愛', 'imbalance / a broken bond / distance', '不均衡 / ほころび / 距離'],
        ['friendship / celebration / community', '友情 / お祝い / 仲間', 'overindulgence / gossip / isolation', '羽目を外す / うわさ話 / 孤立'],
        ['contemplation / apathy / reevaluation', '熟考 / 無関心 / 見直し', 'new awareness / acceptance / moving on', '新たな気づき / 受け入れ / 前進'],
        ['loss / grief / regret', '喪失 / 悲しみ / 後悔', 'acceptance / healing / moving on', '受容 / 癒やし / 前へ'],
        ['nostalgia / childhood / innocence', '郷愁 / 子ども時代 / 無邪気さ', 'living in the past / letting go / growing up', '過去への執着 / 手放す / 成長'],
        ['daydreams / choices / illusion', '空想 / 選択肢 / 幻想', 'clarity / alignment / decision', '明晰さ / 軸が定まる / 決断'],
        ['walking away / seeking more / depth', '立ち去る / より深いものを求める / 探求', 'fear of change / drifting / staying', '変化への恐れ / さまよい / とどまる'],
        ['contentment / wishes come true / gratitude', '満足 / 願いが叶う / 感謝', 'dissatisfaction / smugness / materialism', '不満 / うぬぼれ / 物質主義'],
        ['harmony / family / happiness', '調和 / 家族 / しあわせ', 'broken harmony / misalignment / disconnection', '不和 / すれ違い / 断絶'],
        ['a creative spark / sensitivity / a sweet message', '創造のきらめき / 感受性 / やさしい知らせ', 'immaturity / insecurity / moodiness', '未熟さ / 不安 / 気まぐれ'],
        ['romance / charm / following the heart', 'ロマンス / 魅力 / 心に従う', 'moodiness / unrealistic hopes / jealousy', '気分屋 / 非現実的な期待 / 嫉妬'],
        ['compassion / calm / emotional security', '思いやり / 落ち着き / 心の安定', 'codependence / overwhelm / insecurity', '依存 / 感情の洪水 / 不安'],
        ['emotional balance / kindness / diplomacy', '感情のバランス / やさしさ / 外交', 'moodiness / manipulation / coldness', '気分のむら / 操作 / 冷たさ'],
    ],
    swords: [
        ['clarity / truth / breakthrough', '明晰 / 真実 / 突破口', 'confusion / chaos / misjudgment', '混乱 / 混沌 / 判断ミス'],
        ['stalemate / a hard choice / truce', '膠着 / むずかしい選択 / 休戦', 'indecision / overload / lesser of two evils', '優柔不断 / 情報過多 / 苦渋の選択'],
        ['heartbreak / sorrow / painful truth', '失恋 / 悲しみ / 痛い真実', 'recovery / forgiveness / release', '回復 / ゆるし / 解放'],
        ['rest / recovery / contemplation', '休息 / 回復 / 静観', 'restlessness / burnout / reawakening', '落ち着かなさ / 燃え尽き / 再始動'],
        ['conflict / winning at a cost / tension', '対立 / 犠牲の上の勝利 / 緊張', 'reconciliation / making amends / moving on', '和解 / 償い / 前へ'],
        ['transition / moving on / calmer waters', '移行 / 旅立ち / おだやかな水面', 'unfinished business / resistance / stuck', 'やり残し / 抵抗 / 足止め'],
        ['strategy / stealth / going it alone', '策略 / ひそかな行動 / 単独行動', 'confession / conscience / getting caught', '告白 / 良心 / 露見'],
        ['feeling trapped / restriction / self-doubt', '閉塞感 / 制限 / 自己不信', 'release / new perspective / freedom', '解放 / 新しい視点 / 自由'],
        ['anxiety / worry / sleepless nights', '不安 / 心配 / 眠れぬ夜', 'hope / reaching out / relief', '希望 / 助けを求める / 安堵'],
        ['endings / rock bottom / release', '終わり / どん底 / 解放', 'recovery / regeneration / survival', '回復 / 再生 / 生き抜く'],
        ['curiosity / new ideas / vigilance', '好奇心 / 新しいアイデア / 警戒', 'gossip / haste / all talk', 'うわさ話 / 早とちり / 口先だけ'],
        ['ambition / speed / drive', '野心 / スピード / 推進力', 'impulsiveness / recklessness / burnout', '衝動 / 無謀 / 燃え尽き'],
        ['clarity / independence / honesty', '明晰さ / 自立 / 誠実', 'coldness / bitterness / harsh words', '冷たさ / 辛辣 / きつい言葉'],
        ['intellect / truth / authority', '知性 / 真実 / 権威', 'manipulation / cruelty / misuse of power', '操作 / 冷酷 / 権力の乱用'],
    ],
    pentacles: [
        ['opportunity / prosperity / a new venture', '好機 / 繁栄 / 新しい事業', 'a missed chance / poor planning / scarcity', '逃したチャンス / 計画不足 / 欠乏'],
        ['balance / adaptability / juggling', 'バランス / 適応力 / やりくり', 'overwhelm / disorganization / overcommitment', '手一杯 / 混乱 / 抱え込みすぎ'],
        ['teamwork / craft / learning', 'チームワーク / 技術 / 学び', 'disharmony / misalignment / working alone', '不協和 / ちぐはぐ / ひとりで抱える'],
        ['security / saving / control', '安定 / 貯え / 管理', 'overspending / greed / insecurity', '浪費 / 強欲 / 不安'],
        ['hardship / worry / feeling left out', '困窮 / 心配 / 疎外感', 'recovery / help arrives / hope', '回復 / 救いの手 / 希望'],
        ['generosity / giving / sharing', '寛大さ / 与える / 分かち合い', 'strings attached / debt / one-sidedness', '見返り目当て / 借り / 一方通行'],
        ['patience / the long view / investment', '忍耐 / 長期的な視点 / 投資', 'impatience / little reward / rethinking', '焦り / 報われなさ / 見直し'],
        ['craftsmanship / diligence / skill', '職人技 / 勤勉 / 熟練', 'perfectionism / lack of focus / shortcuts', '完璧主義 / 集中力の欠如 / 手抜き'],
        ['abundance / self-reliance / luxury', '豊かさ / 自立 / ぜいたく', 'overwork / hustling / shaky self-worth', '働きすぎ / あくせく / 自己価値の揺らぎ'],
        ['legacy / family / lasting wealth', '遺産 / 家族 / 永続的な富', 'instability / family disputes / loss', '不安定 / 家族のもめごと / 損失'],
        ['ambition / study / manifestation', '志 / 学び / 実現', 'procrastination / no progress / daydreaming', '先延ばし / 停滞 / 空想'],
        ['hard work / routine / reliability', 'こつこつ努力 / 習慣 / 信頼', 'boredom / stagnation / laziness', '退屈 / 停滞 / 怠惰'],
        ['nurturing / practicality / comfort', '育む力 / 実用性 / くつろぎ', 'self-neglect / overwork / imbalance', '自分をおろそか / 働きすぎ / 不均衡'],
        ['abundance / security / discipline', '豊かさ / 安定 / 規律', 'greed / stubbornness / materialism', '強欲 / 頑固 / 物質主義'],
    ],
};

const words = (text) => text.split(' / ');

function buildDeck() {
    const majors = MAJOR.map(([en, ja, upEn, upJa, revEn, revJa], number) => ({
        id: `major-${number}`,
        arcana: 'major',
        number,
        name: { en, ja },
        upright: { en: words(upEn), ja: words(upJa) },
        reversed: { en: words(revEn), ja: words(revJa) },
    }));
    const minors = Object.entries(MINOR).flatMap(([suit, rows]) => rows.map(([upEn, upJa, revEn, revJa], i) => ({
        id: `${suit}-${RANKS[i]}`,
        arcana: 'minor',
        number: i + 1,
        suit,
        rank: RANKS[i],
        name: { en: `${RANKS[i]} of ${suit}`, ja: `${SUITS[suit].ja}の${RANK_JA[i]}` },
        upright: { en: words(upEn), ja: words(upJa) },
        reversed: { en: words(revEn), ja: words(revJa) },
    })));
    return Object.freeze([...majors, ...minors]);
}

export const TAROT_DECK = buildDeck();

window.TAROT_DECK = TAROT_DECK;
