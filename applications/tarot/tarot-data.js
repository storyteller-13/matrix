/**
 * Today's tarot – the full 78-card deck, with names, pros and cons in english and japanese.
 * Cards are always read upright, so each one carries its strengths and its risks instead of a
 * reversed meaning.
 * Each card: { id, arcana: 'major' | 'minor', number, suit?, rank?, sign?, name: { en, ja },
 * pros: { en: [..2], ja: [..2] }, cons: { en: [..2], ja: [..2] } }.
 * Ids are stable (they may end up in links): `major-<n>` and `<suit>-<rank>`.
 */

/** [en name, ja name, pros en, pros ja, cons en, cons ja] – items separated by ' / '. */
const MAJOR = [
    ['the fool', '愚者', 'clean slate / high optionality', 'まっさらな状態 / 選択肢が多い', 'no threat model / untested path', '脅威の想定なし / 未検証の道'],
    ['the magician', '魔術師', 'every tool in hand / ideas ship', '道具がそろう / 構想が形になる', 'overpromising / spread too thin', '約束しすぎ / 手を広げすぎ'],
    ['the high priestess', '女教皇', 'pattern recognition / quiet signal', 'パターン認識 / 静かなシグナル', 'opaque reasoning / hard to verify', '根拠が見えない / 検証しにくい'],
    ['the empress', '女帝', 'compounding growth / generative energy', '複利的な成長 / 生み出す力', 'scope creep / hard to prune', 'スコープの肥大 / 削りにくい'],
    ['the emperor', '皇帝', 'clear architecture / stable base', '明確な設計 / 安定した基盤', 'rigid hierarchy / central bottleneck', '硬直した階層 / 中央のボトルネック'],
    ['the hierophant', '教皇', 'proven standards / shared protocol', '実績ある標準 / 共通のプロトコル', 'dogma / slow to change', '教条主義 / 変化に遅い'],
    ['the lovers', '恋人', 'strong alignment / mutual trust', '強い一致 / 相互の信頼', 'hard tradeoff / split priorities', '難しいトレードオフ / 優先順位の分裂'],
    ['the chariot', '戦車', 'high velocity / focused execution', '高い推進力 / 集中した実行', 'burnout risk / steamrolls dissent', '燃え尽きの危険 / 異論を押し切る'],
    ['strength', '力', 'calm under load / soft power', '負荷に動じない / やわらかな影響力', 'absorbs too much / slow to push back', '抱え込みすぎ / 反論が遅い'],
    ['the hermit', '隠者', 'deep focus / first principles', '深い集中 / 第一原理', 'isolation / knowledge silos', '孤立 / 知識のサイロ化'],
    ['wheel of fortune', '運命の輪', 'favorable timing / regime change', '追い風のタイミング / 局面の転換', 'out of your control / high variance', '制御できない / ばらつきが大きい'],
    ['justice', '正義', 'accountability / clean audit trail', '説明責任 / 明快な監査証跡', 'no margin for error / the cost of truth', '誤差の余地なし / 真実の代償'],
    ['the hanged man', '吊るされた男', 'reframes the problem / strategic pause', '問題の捉え直し / 戦略的な一時停止', 'stalled pipeline / sunk time', '止まったパイプライン / 費やした時間'],
    ['death', '死神', 'deprecates the old / clean teardown', '古いものを廃止 / きれいな撤収', 'migration pain / loss of the familiar', '移行の痛み / 慣れたものの喪失'],
    ['temperance', '節制', 'right-sized / steady integration', 'ちょうどよい規模 / 着実な統合', 'slow iteration / overcautious', '遅い反復 / 慎重すぎ'],
    ['the devil', '悪魔', 'raw drive / names the shadow', '強い原動力 / 影を自覚', 'lock-in / hidden dependencies', 'ロックイン / 隠れた依存'],
    ['the tower', '塔', 'forced refactor / truth surfaces', '強制リファクタ / 真実が露呈', 'outage / costly rebuild', '障害発生 / 高くつく再構築'],
    ['the star', '星', 'long-term vision / restored trust', '長期的なビジョン / 信頼の回復', 'slow payoff / idealistic', '成果が遅い / 理想主義'],
    ['the moon', '月', 'creative intuition / reads subtext', '創造的な直感 / 行間を読む', 'low visibility / false positives', '視界が悪い / 誤検知'],
    ['the sun', '太陽', 'clear success / high visibility', '明快な成功 / 注目度が高い', 'overconfidence / blind spots', '過信 / 死角'],
    ['judgement', '審判', 'honest retrospective / a clear calling', '誠実な振り返り / 明確な天命', 'hard reckoning / no rollback', '厳しい清算 / ロールバック不可'],
    ['the world', '世界', 'feature complete / full integration', '機能が完成 / 全体の統合', 'plateau risk / the cycle restarts', '停滞の危険 / また一から'],
];

export const SUITS = {
    wands: { en: 'wands', ja: 'ワンド', element: { en: 'fire', ja: '火' } },
    cups: { en: 'cups', ja: 'カップ', element: { en: 'water', ja: '水' } },
    swords: { en: 'swords', ja: 'ソード', element: { en: 'air', ja: '風' } },
    pentacles: { en: 'pentacles', ja: 'ペンタクル', element: { en: 'earth', ja: '地' } },
};

/**
 * Zodiac signs of the major arcana (golden dawn attribution), by card number. The other majors stand
 * for a planet or an element, not a sign. The glyph ends in U+FE0E so it renders as text, not emoji.
 */
export const MAJOR_SIGNS = {
    4: { glyph: '\u2648\uFE0E', en: 'aries', ja: '牡羊座' },
    5: { glyph: '\u2649\uFE0E', en: 'taurus', ja: '牡牛座' },
    6: { glyph: '\u264A\uFE0E', en: 'gemini', ja: '双子座' },
    7: { glyph: '\u264B\uFE0E', en: 'cancer', ja: '蟹座' },
    8: { glyph: '\u264C\uFE0E', en: 'leo', ja: '獅子座' },
    9: { glyph: '\u264D\uFE0E', en: 'virgo', ja: '乙女座' },
    11: { glyph: '\u264E\uFE0E', en: 'libra', ja: '天秤座' },
    13: { glyph: '\u264F\uFE0E', en: 'scorpio', ja: '蠍座' },
    14: { glyph: '\u2650\uFE0E', en: 'sagittarius', ja: '射手座' },
    15: { glyph: '\u2651\uFE0E', en: 'capricorn', ja: '山羊座' },
    17: { glyph: '\u2652\uFE0E', en: 'aquarius', ja: '水瓶座' },
    18: { glyph: '\u2653\uFE0E', en: 'pisces', ja: '魚座' },
};

export const RANKS = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'page', 'knight', 'queen', 'king'];
const RANK_JA = ['エース', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'ペイジ', 'ナイト', 'クイーン', 'キング'];

/** Per suit, in RANKS order: [pros en, pros ja, cons en, cons ja]. */
const MINOR = {
    wands: [
        ['new spark / high potential', '新しい火花 / 高い潜在力', 'unproven / fizzles easily', '未検証 / 立ち消えやすい'],
        ['clear roadmap / strategic options', '明確なロードマップ / 戦略の選択肢', 'analysis paralysis / plan vs reality', '分析まひ / 計画と現実の差'],
        ['scaling out / long horizon', 'スケールアウト / 長い視野', 'waiting on others / overextension', '他者待ち / 拡張しすぎ'],
        ['stable release / shared milestone', '安定リリース / 共有の節目', 'complacency / premature party', '慢心 / 早すぎる祝杯'],
        ['stress-tested ideas / healthy rivalry', '揉まれたアイデア / 健全な競争', 'churn / ego conflicts', '空回り / エゴの衝突'],
        ['visible win / earned trust', '目に見える勝利 / 得られた信頼', 'vanity metrics / pride', '見せかけの指標 / 驕り'],
        ['holds the line / resilient', '立場を守る / 打たれ強い', 'always on defense / outnumbered', '守り一辺倒 / 多勢に無勢'],
        ['fast throughput / momentum', '速いスループット / 勢い', 'no time to review / rushed deploys', '検証の時間がない / 拙速なデプロイ'],
        ['battle-tested / persistence', '実戦で鍛えられた / 粘り強さ', 'fatigue / defensive paranoia', '疲労 / 過剰な警戒'],
        ['full ownership / gets it done', '完全な当事者意識 / やり遂げる', 'overloaded / bus factor of one', '過負荷 / 属人化'],
        ['curious explorer / fast learner', '好奇心旺盛 / 学びが速い', 'shallow focus / unfinished prototypes', '集中が浅い / 未完の試作'],
        ['bold initiative / ships fast', '大胆な主導 / 速く出荷', 'impulsive / skips the tests', '衝動的 / テストを飛ばす'],
        ['magnetic drive / self-assured', '人を惹きつける熱 / 揺るがぬ自信', 'spread thin / guards turf', '手が回らない / 縄張り意識'],
        ['visionary lead / sets direction', '先見的な統率 / 方向を示す', 'impatient / sky-high bar', 'せっかち / 高すぎる基準'],
    ],
    cups: [
        ['open channel / genuine care', '開かれた回路 / 本物の思いやり', 'overflow / unguarded', 'あふれすぎ / 無防備'],
        ['clean handshake / real rapport', '確かなハンドシェイク / 本当の信頼関係', 'codependency / single-partner risk', '共依存 / 相手一人への依存'],
        ['team morale / strong network', 'チームの士気 / 強いネットワーク', 'groupthink / overindulgence', '集団浅慮 / 羽目を外す'],
        ['selective focus / reassessment', '選択的な集中 / 再評価', 'missed offers / apathy', '見逃す好機 / 無関心'],
        ['lessons learned / honest postmortem', '得られた教訓 / 誠実なポストモーテム', 'dwelling on losses / tunnel vision', '損失への執着 / 視野狭窄'],
        ['known-good state / kind intent', '既知の安定状態 / やさしい意図', 'legacy attachment / stale assumptions', 'レガシーへの執着 / 古い前提'],
        ['wide option space / imagination', '広い選択肢 / 想像力', 'vaporware / choice overload', 'ベイパーウェア / 選択過多'],
        ['knows when to quit / seeks depth', '引き際を知る / 深さを求める', 'abandons work / restless', '途中で放り出す / 落ち着かない'],
        ['goals met / satisfied users', '目標達成 / 満足したユーザー', 'complacent / local maximum', '現状に安住 / 局所最適'],
        ['healthy culture / long-term harmony', '健全な文化 / 長期の調和', 'conflict avoidance / idealized picture', '対立回避 / 理想化された像'],
        ['fresh ideas / emotional insight', '新鮮な発想 / 感情への洞察', 'naive / thin-skinned', '世間知らず / 傷つきやすい'],
        ['persuasive pitch / follows passion', '説得力ある提案 / 情熱に従う', 'oversells / moody follow-through', '大風呂敷 / 気分次第の実行'],
        ['high empathy / safe space', '高い共感力 / 安心できる場', 'absorbs stress / weak boundaries', 'ストレスを吸い込む / 境界が弱い'],
        ['steady judgment / good diplomacy', '落ち着いた判断 / 巧みな外交', 'suppressed feelings / hard to read', '感情の抑圧 / 本心が読めない'],
    ],
    swords: [
        ['clear spec / root cause found', '明確な仕様 / 根本原因の特定', 'cuts both ways / harsh truth', '諸刃の剣 / 厳しい真実'],
        ['stays neutral / buys time', '中立を保つ / 時間を稼ぐ', 'deadlock / blind decision', 'デッドロック / 目隠しの決断'],
        ['truth is out / clean break', '真実が明らかに / きっぱり断つ', 'real damage / slow recovery', '実害 / 回復に時間'],
        ['planned downtime / recovery', '計画的な休止 / 回復', 'lost momentum / idle too long', '勢いを失う / 休みすぎ'],
        ['wins the argument / sharp tactics', '議論に勝つ / 鋭い戦術', 'pyrrhic victory / burned bridges', '割に合わない勝利 / 断たれた関係'],
        ['clean migration / calmer waters', 'きれいな移行 / おだやかな水面', 'baggage carried over / slow transit', '持ち越した荷物 / 遅い移動'],
        ['clever workaround / stealth mode', '巧みな回避策 / ステルスモード', 'security by obscurity / trust erosion', '隠すことに頼る安全 / 信頼の目減り'],
        ['constraint-aware / an exit exists', '制約を把握 / 出口はある', 'self-imposed limits / thought loops', '自分で課した制限 / 思考のループ'],
        ['early warning / threat awareness', '早期警告 / 脅威への意識', 'alert fatigue / catastrophizing', 'アラート疲れ / 最悪の想定ばかり'],
        ['hits bottom / full reset', '底を打つ / 完全リセット', 'total failure / painful cleanup', '全面的な失敗 / つらい後片付け'],
        ['sharp curiosity / threat hunting', '鋭い好奇心 / 脅威ハンティング', 'all talk / premature conclusions', '口先だけ / 早まった結論'],
        ['rapid response / decisive', '迅速な対応 / 決断力', 'reckless / collateral damage', '無謀 / 巻き添え被害'],
        ['precise feedback / independent', '的確なフィードバック / 自立', 'cold delivery / low tolerance', '冷たい伝え方 / 許容度が低い'],
        ['rigorous logic / sound authority', '厳密な論理 / 確かな権威', 'cold rationality / misuse of power', '冷たい合理性 / 権力の乱用'],
    ],
    pentacles: [
        ['solid opportunity / seed funding', '確かな好機 / シード資金', 'slow to mature / easy to miss', '育つのが遅い / 見逃しやすい'],
        ['load balancing / adaptable', '負荷分散 / 適応力', 'context switching / thin margins', 'コンテキストスイッチ / 薄い余裕'],
        ['good collaboration / quality craft', '良い協働 / 質の高い技術', 'design by committee / coordination cost', '合議制の設計 / 調整コスト'],
        ['strong reserves / risk control', '厚い蓄え / リスク管理', 'hoarding / no reinvestment', '抱え込み / 再投資しない'],
        ['exposes weak spots / help is near', '弱点が見える / 助けは近い', 'resource scarcity / left out', '資源不足 / 取り残される'],
        ['fair allocation / mentorship', '公平な配分 / メンタリング', 'power imbalance / strings attached', '力の不均衡 / 見返りつき'],
        ['long-term roi / patient investment', '長期的な投資効果 / 忍耐強い投資', 'slow returns / sunk-cost bias', '遅いリターン / サンクコストの罠'],
        ['deliberate practice / high quality', '意図的な練習 / 高い品質', 'perfectionism / narrow scope', '完璧主義 / 視野が狭い'],
        ['self-sufficient / earned comfort', '自給自足 / 勝ち得たゆとり', 'golden cage / worth tied to output', '金色の檻 / 成果＝自分の価値'],
        ['durable legacy / generational value', '長続きする遺産 / 世代を超える価値', 'legacy lock-in / inheritance disputes', 'レガシーの固定化 / 継承をめぐる争い'],
        ['eager learner / concrete goals', '熱心な学び手 / 具体的な目標', 'slow start / all plan, no ship', '立ち上がりが遅い / 計画ばかりで出さない'],
        ['reliable delivery / steady routine', '確実な納品 / 安定した習慣', 'slow pace / resists change', 'ペースが遅い / 変化を嫌う'],
        ['practical care / resource-smart', '実際的な気配り / 資源を賢く使う', 'self-neglect / overprotective', '自分をおろそか / 過保護'],
        ['financial discipline / proven track record', '財務の規律 / 確かな実績', 'status-quo bias / materialism', '現状維持バイアス / 物質主義'],
    ],
};

const words = (text) => text.split(' / ');

function buildDeck() {
    const majors = MAJOR.map(([en, ja, prosEn, prosJa, consEn, consJa], number) => ({
        id: `major-${number}`,
        arcana: 'major',
        number,
        name: { en, ja },
        ...(MAJOR_SIGNS[number] && { sign: MAJOR_SIGNS[number] }),
        pros: { en: words(prosEn), ja: words(prosJa) },
        cons: { en: words(consEn), ja: words(consJa) },
    }));
    const minors = Object.entries(MINOR).flatMap(([suit, rows]) => rows.map(([prosEn, prosJa, consEn, consJa], i) => ({
        id: `${suit}-${RANKS[i]}`,
        arcana: 'minor',
        number: i + 1,
        suit,
        rank: RANKS[i],
        name: { en: `${RANKS[i]} of ${suit}`, ja: `${SUITS[suit].ja}の${RANK_JA[i]}` },
        pros: { en: words(prosEn), ja: words(prosJa) },
        cons: { en: words(consEn), ja: words(consJa) },
    })));
    return Object.freeze([...majors, ...minors]);
}

export const TAROT_DECK = buildDeck();

window.TAROT_DECK = TAROT_DECK;
