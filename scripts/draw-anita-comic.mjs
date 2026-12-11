#!/usr/bin/env node
/**
 * Anita Marvel/DC Comic Superhero Narration Asset Pack (Style B / C / D):
 *
 * Designed specifically for superhero comic video essays ("Giải Mã Cùng Anita",
 * e.g. Doctor Doom, Marvel/DC lore) where real comic book panels are on screen.
 *
 * Key architecture:
 * 1. 100% coordinate-authored SVG geometry rendered via @resvg/resvg-js.
 *    ZERO generative AI models, zero auto-tracing, zero external bitmaps.
 * 2. Preserves Anita's signature identity (female narrator, honey-blonde long hair
 *    with soft wavy fringe, oversized dark round glasses with comic lens glare)
 *    while upgrading her body to full volumetric comic-book anatomy:
 *    - Sculpted upper arms, forearms, gauntlets, and hands (NO thin stick lines).
 *    - Automatic mathematical verification of 1:1 upper-arm to forearm proportions.
 *    - Bold comic book inking, cel-shaded highlight/shadow planes, and dramatic capes.
 * 3. Three Superhero Suits:
 *    - "doom-monarch": Latverian Emerald Hooded Cloak, Twin Gold Clasps & Chain,
 *      Titanium-Steel Armor & Gauntlets (tailored for Doctor Doom / Marvel villains).
 *    - "cosmic-hero": Royal Comic Blue Suit, Crimson Cape, Gold Shoulder Pauldrons,
 *      Utility Belt, and Golden "A" Star-Shield Chest Emblem.
 *    - "arcane-supreme": Sorcerer Supreme Midnight Tunic, High-Collar Crimson Cloak
 *      with Gold Trim, and Glowing Arcane Eye Amulet (tailored for Blood Hunt / Strange).
 * 4. Anti-Sinking Video Overlay Protection:
 *    - Bold Die-Cut Cream-White Sticker Contour (#FFFDF7) + outer keyline & drop shadow
 *      around every transparent PNG so it never sinks into dark or busy comic pages.
 *    - Dedicated Comic Panel Badge variants (badges/) with an angled Marvel/DC-style
 *      halftone corner shield so editors can drop her directly into 16:9 corners.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const args = process.argv.slice(2);
const onlyArg = args.find(arg => arg.startsWith('--only='));
const onlySuits = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',').filter(Boolean)) : null;
if (args.some(arg => arg !== '--svg-only' && !arg.startsWith('--only='))) {
  console.error('Usage: node draw-anita-comic.mjs [--svg-only] [--only=suit1,suit2]');
  process.exit(1);
}
const svgOnly = args.includes('--svg-only');
const Resvg = svgOnly ? null : (await import('@resvg/resvg-js')).Resvg;
const OUT = process.env.YT_OUTPUT_DIR || fileURLToPath(
  new URL('../output/anita-comic-superhero/', import.meta.url),
);

const INK = '#14161B';
const STICKER = '#FFFDF7';

// Base Anita identity palette + comic cel-shading planes
const BASE = {
  hair: '#DDB46D',
  hairLight: '#F3D79B',
  hairShadow: '#B68942',
  skin: '#F6DDD0',
  skinShadow: '#E2BEA9',
  blush: '#ECA8A0',
  lip: '#9E4754',
  glasses: '#1C1E24',
  lensGlare: '#FFFFFF',
};

// Three Marvel/DC Comic Superhero Suits
const SUITS = {
  'doom-monarch': {
    id: 'doom-monarch',
    name: 'Giáp Latveria (Doom Monarch)',
    tag: 'Lấy cảm hứng từ Doctor Doom · Áo choàng xanh lục bảo & giáp thép Latveria',
    capeBack: '#14492C',
    capeMid: '#1F6B41',
    capeLight: '#2E8E58',
    suitBase: '#6C7684',
    suitLight: '#A9B5C4',
    suitShadow: '#444C57',
    chestPanel: '#235E3B',
    accentGold: '#F4C542',
    accentGoldShadow: '#B88919',
    belt: '#3D332A',
    tunic: '#1B5735',
    tunicShadow: '#113A23',
    bootBase: '#586270',
    bootLight: '#8E9AA9',
    energyMain: '#47F08C',
    energyCore: '#D9FFEA',
    badgeBg1: '#122E1E',
    badgeBg2: '#235E3B',
    badgeRim: '#F4C542',
    bookLight: '#B82934',
    bookMid: '#8C1B24',
    bookDark: '#590F15',
    hasHoodCollar: true,
    hasDoomChain: true,
    emblem: 'doom-clasp',
  },
  'cosmic-hero': {
    id: 'cosmic-hero',
    name: 'Siêu Anh Hùng Vũ Trụ (Cosmic Hero)',
    tag: 'Phong cách Marvel/DC kinh điển · Giáp xanh hoàng gia, áo choàng đỏ & biểu tượng chữ A',
    capeBack: '#7A151B',
    capeMid: '#B82028',
    capeLight: '#E03B44',
    suitBase: '#1E4E96',
    suitLight: '#3C76CC',
    suitShadow: '#123163',
    chestPanel: '#163B73',
    accentGold: '#F7C945',
    accentGoldShadow: '#C29116',
    belt: '#F7C945',
    tunic: '#163B73',
    tunicShadow: '#0D254C',
    bootBase: '#B82028',
    bootLight: '#E03B44',
    energyMain: '#38D4FF',
    energyCore: '#E5F9FF',
    badgeBg1: '#102447',
    badgeBg2: '#1E4E96',
    badgeRim: '#F7C945',
    bookLight: '#9C4D2B',
    bookMid: '#75361B',
    bookDark: '#4A200E',
    hasShoulderPads: true,
    emblem: 'hero-a',
  },
  'arcane-supreme': {
    id: 'arcane-supreme',
    name: 'Pháp Sư Tối Thượng (Sorcerer Supreme)',
    tag: 'Hợp với Blood Hunt / Doctor Strange · Áo choàng cổ cao viền vàng & ấn chú ma thuật',
    capeBack: '#6E131C',
    capeMid: '#A61C28',
    capeLight: '#D43542',
    suitBase: '#23294A',
    suitLight: '#3B4578',
    suitShadow: '#15182E',
    chestPanel: '#1B203B',
    accentGold: '#F5C648',
    accentGoldShadow: '#B58416',
    belt: '#8C232C',
    tunic: '#1F2544',
    tunicShadow: '#12162B',
    bootBase: '#2A233D',
    bootLight: '#493E66',
    energyMain: '#FF9E3B',
    energyCore: '#FFF1D6',
    badgeBg1: '#1A132B',
    badgeBg2: '#3B234A',
    badgeRim: '#F5C648',
    bookLight: '#287A4B',
    bookMid: '#1B5735',
    bookDark: '#103821',
    hasHighArcaneCollar: true,
    emblem: 'arcane-eye',
  },
  'god-emperor-doom': {
    id: 'god-emperor-doom',
    name: 'God Emperor Doom (Secret Wars)',
    tag: 'Phần 2 Battleworld · Áo choàng trắng tinh khôi, giáp bạc-vàng & năng lượng vũ trụ',
    capeBack: '#BCC7D4',
    capeMid: '#E8EEF5',
    capeLight: '#FFFFFF',
    suitBase: '#D6DFEA',
    suitLight: '#FFFFFF',
    suitShadow: '#9AA8BA',
    chestPanel: '#EDF2F7',
    accentGold: '#F5C542',
    accentGoldShadow: '#B88919',
    belt: '#8E6D20',
    tunic: '#E5ECF4',
    tunicShadow: '#BCC7D4',
    bootBase: '#C7D2DF',
    bootLight: '#F4F7FB',
    energyMain: '#5BF7D4',
    energyCore: '#ECFFFB',
    badgeBg1: '#1A2433',
    badgeBg2: '#2D3E55',
    badgeRim: '#F5C542',
    bookLight: '#287A4B',
    bookMid: '#1B5735',
    bookDark: '#103821',
    hasHoodCollar: true,
    hasDoomChain: true,
    emblem: 'doom-clasp',
  },
  'fantastic-four': {
    id: 'fantastic-four',
    name: 'Fantastic Four (Bộ Tứ Siêu Đẳng)',
    tag: 'Phần 1, 4, 5 · Đồng phục xanh lam Fantastic Four & biểu tượng số 4 trắng',
    capeBack: '#134A96',
    capeMid: '#1F6FD8',
    capeLight: '#4A96F5',
    suitBase: '#1F6FD8',
    suitLight: '#4A96F5',
    suitShadow: '#134A96',
    chestPanel: '#1A5BB8',
    accentGold: '#F4F7FC',
    accentGoldShadow: '#C2CDD9',
    belt: '#1C2230',
    tunic: '#1A5BB8',
    tunicShadow: '#113E82',
    bootBase: '#1C2230',
    bootLight: '#364159',
    energyMain: '#56D6FF',
    energyCore: '#E8F9FF',
    badgeBg1: '#0D2347',
    badgeBg2: '#1A4A8F',
    badgeRim: '#56D6FF',
    bookLight: '#B82934',
    bookMid: '#8C1B24',
    bookDark: '#590F15',
    noCape: true,
    emblem: 'ff-four',
  },
  'infamous-iron': {
    id: 'infamous-iron',
    name: 'Infamous Iron Man (Doom Giáp Sắt)',
    tag: 'Phần 6 Infamous Iron Man · Giáp titan bạc, lò phản ứng Arc xanh lam & áo choàng Latveria',
    capeBack: '#14492C',
    capeMid: '#1F6B41',
    capeLight: '#2E8E58',
    suitBase: '#8894A4',
    suitLight: '#C8D3E0',
    suitShadow: '#525C6B',
    chestPanel: '#6B7787',
    accentGold: '#38E4FF',
    accentGoldShadow: '#1298B8',
    belt: '#38414E',
    tunic: '#1B5735',
    tunicShadow: '#113A23',
    bootBase: '#6D7888',
    bootLight: '#A9B6C6',
    energyMain: '#38E4FF',
    energyCore: '#E8FCFF',
    badgeBg1: '#10242A',
    badgeBg2: '#1D424D',
    badgeRim: '#38E4FF',
    bookLight: '#B82934',
    bookMid: '#8C1B24',
    bookDark: '#590F15',
    hasHoodCollar: true,
    emblem: 'arc-reactor',
  },
  'xmen-gold': {
    id: 'xmen-gold',
    name: 'X-Men (Đội Dị Nhân)',
    tag: 'Phần 5 FF vs. X-Men · Đồng phục xanh đêm - vàng kim & huy hiệu chữ X đỏ',
    capeBack: '#112145',
    capeMid: '#1C366B',
    capeLight: '#34579E',
    suitBase: '#1C366B',
    suitLight: '#34579E',
    suitShadow: '#112145',
    chestPanel: '#F5C43D',
    accentGold: '#F5C43D',
    accentGoldShadow: '#C29116',
    belt: '#B8232C',
    tunic: '#1C366B',
    tunicShadow: '#112145',
    bootBase: '#F5C43D',
    bootLight: '#FFE078',
    energyMain: '#FFCE45',
    energyCore: '#FFF8DC',
    badgeBg1: '#121E3B',
    badgeBg2: '#233B70',
    badgeRim: '#F5C43D',
    bookLight: '#B82934',
    bookMid: '#8C1B24',
    bookDark: '#590F15',
    noCape: true,
    emblem: 'xmen-x',
  },
  'cyclops-classic': {
    id: 'cyclops-classic',
    name: 'Cyclops Giáp Xanh-Vàng (Classic 90s / Doomsday)',
    tag: 'Hook & Kết bài Cyclops · Giáp xanh lam đậm, dây đai vàng chéo ngực, huy hiệu X đỏ & kính visor ruby',
    capeBack: '#0D2554',
    capeMid: '#163E88',
    capeLight: '#2D66CC',
    suitBase: '#163E88',
    suitLight: '#2D66CC',
    suitShadow: '#0D2554',
    chestPanel: '#12326E',
    accentGold: '#F5C43D',
    accentGoldShadow: '#C29116',
    belt: '#F5C43D',
    tunic: '#12326E',
    tunicShadow: '#0A1E45',
    bootBase: '#F5C43D',
    bootLight: '#FFE078',
    energyMain: '#FF2A3C',
    energyCore: '#FFD6DA',
    badgeBg1: '#0C1E42',
    badgeBg2: '#1A3F85',
    badgeRim: '#F5C43D',
    bookLight: '#B82934',
    bookMid: '#8C1B24',
    bookDark: '#590F15',
    noCape: true,
    hasCyclopsVisor: 'gold',
    emblem: 'cyclops-harness',
  },
  'cyclops-revolutionary': {
    id: 'cyclops-revolutionary',
    name: 'Cyclops Cách Mạng Đỏ-Đen (Uncanny X-Men 2013)',
    tag: 'Giai đoạn hậu AvX / Death of X · Suit đen tuyền dải chữ X đỏ rực & kính visor ruby đen-đỏ',
    capeBack: '#10131A',
    capeMid: '#1C2029',
    capeLight: '#323846',
    suitBase: '#1C2029',
    suitLight: '#323846',
    suitShadow: '#10131A',
    chestPanel: '#161A22',
    accentGold: '#D9232E',
    accentGoldShadow: '#96151D',
    belt: '#D9232E',
    tunic: '#161A22',
    tunicShadow: '#0C0E14',
    bootBase: '#1C2029',
    bootLight: '#D9232E',
    energyMain: '#FF2438',
    energyCore: '#FFD4D9',
    badgeBg1: '#140B0E',
    badgeBg2: '#3B1118',
    badgeRim: '#FF2438',
    bookLight: '#E0A82E',
    bookMid: '#B5821A',
    bookDark: '#73500D',
    noCape: true,
    hasCyclopsVisor: 'red',
    emblem: 'cyclops-rev-x',
  },
  'xforce-blackops': {
    id: 'xforce-blackops',
    name: 'X-Force Đặc Nhiệm Ngầm (2008 / Wolverine)',
    tag: 'Phần 1 X-Force & Schism · Suit xám chì - đen tàng hình & huy hiệu X bạc-đỏ',
    capeBack: '#15181E',
    capeMid: '#262B33',
    capeLight: '#495260',
    suitBase: '#2A303A',
    suitLight: '#4D5666',
    suitShadow: '#171A21',
    chestPanel: '#1D2129',
    accentGold: '#C8D0DC',
    accentGoldShadow: '#7E8896',
    belt: '#171A21',
    tunic: '#1D2129',
    tunicShadow: '#101318',
    bootBase: '#1C2026',
    bootLight: '#495260',
    energyMain: '#E6323E',
    energyCore: '#FFD8DC',
    badgeBg1: '#12151A',
    badgeBg2: '#2B313C',
    badgeRim: '#E6323E',
    bookLight: '#B82934',
    bookMid: '#8C1B24',
    bookDark: '#590F15',
    noCape: true,
    emblem: 'xforce-x',
  },
  'magneto-utopia': {
    id: 'magneto-utopia',
    name: 'Magneto (Giai đoạn Đảo Utopia)',
    tag: 'Phần 2 Utopia (UXM #516) · Áo choàng tím cổ dựng, giáp đỏ thẫm & năng lượng từ trường',
    capeBack: '#421654',
    capeMid: '#6E258A',
    capeLight: '#973EB8',
    suitBase: '#9E1B28',
    suitLight: '#CC2D3D',
    suitShadow: '#691019',
    chestPanel: '#821520',
    accentGold: '#8F38B0',
    accentGoldShadow: '#591D70',
    belt: '#6E258A',
    tunic: '#821520',
    tunicShadow: '#540C13',
    bootBase: '#6E258A',
    bootLight: '#973EB8',
    energyMain: '#D85BFF',
    energyCore: '#F7DCFF',
    badgeBg1: '#210B2B',
    badgeBg2: '#4A185E',
    badgeRim: '#D85BFF',
    bookLight: '#287A4B',
    bookMid: '#1B5735',
    bookDark: '#103821',
    hasHighArcaneCollar: true,
    emblem: 'magneto-crest',
  },
  'phoenix-five': {
    id: 'phoenix-five',
    name: 'Phoenix Five / Dark Phoenix (AvX)',
    tag: 'Phần 4 Avengers vs. X-Men #11 · Giáp đỏ-đen & biểu tượng cánh Phượng Hoàng vàng lửa',
    capeBack: '#4A0B12',
    capeMid: '#8C1622',
    capeLight: '#C92836',
    suitBase: '#8C1622',
    suitLight: '#C92836',
    suitShadow: '#4A0B12',
    chestPanel: '#1C1418',
    accentGold: '#FFB72B',
    accentGoldShadow: '#C77E0E',
    belt: '#FFB72B',
    tunic: '#6E111B',
    tunicShadow: '#3D080E',
    bootBase: '#FFB72B',
    bootLight: '#FFE08A',
    energyMain: '#FF8C24',
    energyCore: '#FFF2C2',
    badgeBg1: '#26090D',
    badgeBg2: '#5E131B',
    badgeRim: '#FFB72B',
    bookLight: '#1E4E96',
    bookMid: '#143569',
    bookDark: '#0B1F40',
    noCape: true,
    emblem: 'phoenix-crest',
  },
  'captain-avengers': {
    id: 'captain-avengers',
    name: 'Captain America / Avengers (AvX #1)',
    tag: 'Phần 4 Bãi biển Utopia · Giáp xanh Avengers, ngôi sao trắng ngực & sọc đỏ-trắng',
    capeBack: '#102D63',
    capeMid: '#1A4896',
    capeLight: '#326ED1',
    suitBase: '#1A4896',
    suitLight: '#326ED1',
    suitShadow: '#102D63',
    chestPanel: '#163D80',
    accentGold: '#F4F7FC',
    accentGoldShadow: '#B8C4D4',
    belt: '#5E3820',
    tunic: '#163D80',
    tunicShadow: '#0E2857',
    bootBase: '#B82028',
    bootLight: '#E03B44',
    energyMain: '#52C7FF',
    energyCore: '#E8F8FF',
    badgeBg1: '#0D2147',
    badgeBg2: '#1A428A',
    badgeRim: '#E03B44',
    bookLight: '#9C4D2B',
    bookMid: '#75361B',
    bookDark: '#4A200E',
    noCape: true,
    emblem: 'avengers-star',
  },
  'wolverine-classic': {
    id: 'wolverine-classic',
    name: 'Wolverine Kinh Điển (Tiger Stripe / Schism)',
    tag: 'Phần 3 Schism (Westchester) · Giáp vàng-xanh sọc hổ đen, tai mặt nạ Wolverine & khóa thắt lưng X đỏ',
    capeBack: '#123166',
    capeMid: '#1C4E9C',
    capeLight: '#3672CC',
    suitBase: '#F2C029',
    suitLight: '#FFE066',
    suitShadow: '#C28D10',
    chestPanel: '#E6B21E',
    accentGold: '#1C4E9C',
    accentGoldShadow: '#123166',
    belt: '#C9262E',
    tunic: '#1C4E9C',
    tunicShadow: '#112E5E',
    bootBase: '#1C4E9C',
    bootLight: '#3672CC',
    energyMain: '#E8EFF7',
    energyCore: '#FFFFFF',
    badgeBg1: '#182438',
    badgeBg2: '#1C4E9C',
    badgeRim: '#F2C029',
    bookLight: '#B82934',
    bookMid: '#8C1B24',
    bookDark: '#590F15',
    noCape: true,
    hasWolverineEars: true,
    hasWolverineMask: true,
    hasWolverineClaws: true,
    emblem: 'wolverine-stripes',
  },
};

// Canonical comic body coordinates in 420 x 560 viewBox:
// Head origin: (210, 130), chin at (210, 191), right glasses rim at (258.5, 134)
// Left shoulder pivot: (162, 224), Right shoulder pivot: (258, 224)
// Required arm math: upperArm length ∈ [45, 51], forearm length ∈ [45, 51] (1:1 ratio)
const POSES = [
  {
    id: 'reading-comic',
    label: 'Cầm sách đọc',
    sub: 'Mặt trang hướng vào người đọc · Thấy bìa sau & gáy',
    emotion: 'reading-down',
    leftArm: { s: [162, 224], e: [122, 254], w: [156, 284] },   // upper=50.0, fore=45.3
    rightArm: { s: [258, 224], e: [298, 254], w: [264, 284] },  // upper=50.0, fore=45.3
    leftHandMode: 'grip-cover-left',
    rightHandMode: 'grip-cover-right',
    armsFront: [true, true],
    prop: 'reading-v-book',
    propLayer: 'between-arms',
  },
  {
    id: 'citing-comic',
    label: 'Đỡ sách & chỉ trang',
    sub: 'Tay trái đỡ gáy từ dưới · Tay phải chỉ vào trang',
    emotion: 'speaking-confident',
    leftArm: { s: [162, 224], e: [128, 258], w: [164, 292] },   // upper=48.1, fore=49.5
    rightArm: { s: [258, 224], e: [274, 269], w: [226, 266] },  // upper=47.8, fore=48.1
    leftHandMode: 'cradle-under',
    rightHandMode: 'point-left',
    armsFront: [false, true],
    leftHandOverProp: true,
    prop: 'open-3q-book-left',
  },
  {
    id: 'holding-tome',
    label: 'Kẹp sách dọc ở sườn',
    sub: 'Sách đóng dựng dọc sườn · Tay kẹp & đỡ đáy',
    emotion: 'warm-smile',
    leftArm: { s: [162, 224], e: [132, 262], w: [158, 304] },   // upper=48.4, fore=49.4
    rightArm: { s: [258, 224], e: [298, 252], w: [336, 224] },  // upper=48.8, fore=47.2
    leftHandMode: 'support-bottom',
    rightHandMode: 'open-out',
    armsFront: [true, false],
    prop: 'tucked-vertical-book',
  },
  {
    id: 'thinking-chin',
    label: 'Chống cằm suy ngẫm',
    sub: 'Tay trái đỡ khuỷu · Tay phải chống đúng cằm',
    emotion: 'thinking',
    leftArm: { s: [162, 224], e: [154, 270], w: [202, 264] },   // upper=46.7, fore=48.4
    rightArm: { s: [258, 224], e: [230, 260], w: [218, 213] },  // upper=45.6, fore=48.5
    leftHandMode: 'support-elbow',
    rightHandMode: 'chin-cup',
    armsFront: [true, true],
    prop: null,
  },
  {
    id: 'adjusting-glasses',
    label: 'Đẩy gọng kính',
    sub: 'Ngón trỏ chạm đúng vành kính tròn · Lật lập luận',
    emotion: 'skeptical-smirk',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [296, 195], w: [272, 152] },  // upper=47.8, fore=49.2
    leftHandMode: 'hip',
    rightHandMode: 'glasses-touch',
    armsFront: [false, true],
    prop: 'lens-flash',
  },
  {
    id: 'arcane-power',
    label: 'Chưởng lực / Minh hoạ',
    sub: 'Mô tả phép thuật & quyền năng vũ trụ',
    emotion: 'focused-analytic',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [300, 248], w: [338, 218] },  // upper=48.4, fore=48.4
    leftHandMode: 'hip',
    rightHandMode: 'palm-orb',
    armsFront: [false, false],
    prop: 'energy-orb-right',
  },
  {
    id: 'open-question',
    label: 'Mở tay hỏi khán giả',
    sub: 'Đối lập hai góc nhìn anh hùng - phản diện',
    emotion: 'questioning',
    leftArm: { s: [162, 224], e: [120, 248], w: [82, 218] },    // upper=48.4, fore=48.4
    rightArm: { s: [258, 224], e: [300, 248], w: [338, 218] },  // upper=48.4, fore=48.4
    leftHandMode: 'open-out-left',
    rightHandMode: 'open-out',
    armsFront: [false, false],
    prop: null,
  },
  {
    id: 'heroic-stance',
    label: 'Dáng siêu anh hùng',
    sub: 'Mở đầu video / Chốt kết luận đanh thép',
    emotion: 'speaking-confident',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [294, 254], w: [260, 284] },  // upper=46.9, fore=45.3
    leftHandMode: 'hip',
    rightHandMode: 'hip',
    armsFront: [false, false],
    prop: null,
  },
  {
    id: 'finger-wag',
    label: 'Lắc ngón trỏ đính chính',
    sub: 'Cảnh báo hiểu nhầm · "Đừng vội tưởng thế là đúng nhé"',
    emotion: 'skeptical-smirk',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [298, 200], w: [296, 152] },  // upper=46.6, fore=48.0
    leftHandMode: 'hip',
    rightHandMode: 'point-up',
    armsFront: [false, true],
    prop: null,
  },
  {
    id: 'weighing-scales',
    label: 'Đặt hai vế lên bàn cân',
    sub: 'Cứu người ↔ Kiểm soát · Tin Reed ↔ Giao cho Doom',
    emotion: 'thinking',
    leftArm: { s: [162, 224], e: [122, 252], w: [86, 220] },    // upper=48.8, fore=48.2
    rightArm: { s: [258, 224], e: [300, 244], w: [338, 214] },  // upper=46.5, fore=48.4
    leftHandMode: 'open-out-left',
    rightHandMode: 'open-out',
    armsFront: [false, false],
    prop: null,
  },
  {
    id: 'wave-outro',
    label: 'Vẫy tay chào mở / kết',
    sub: 'Mình là Anita · Hẹn gặp lại trên Giải Mã Cùng Anita',
    emotion: 'warm-smile',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [302, 204], w: [316, 158] },  // upper=48.3, fore=48.1
    leftHandMode: 'hip',
    rightHandMode: 'open-out',
    armsFront: [false, true],
    prop: null,
  },
  // === ICONIC CHARACTER POSES (full-body with dynamic leg stances) ===
  {
    id: 'doom-command',
    label: 'Đế vương ra lệnh (Doom)',
    sub: 'Dáng đứng uy nghiêm · Giơ tay quyền năng ra lệnh',
    emotion: 'focused-analytic',
    stance: 'wide-heroic',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [298, 198], w: [332, 164] },  // upper=47.7, fore=48.1
    leftHandMode: 'hip',
    rightHandMode: 'palm-orb',
    armsFront: [false, true],
    prop: 'command-energy',
  },
  {
    id: 'strange-meditate',
    label: 'Ấn chú đôi (Doctor Strange)',
    sub: 'Lơ lửng · Hai tay xoay vòng phép Eldritch đôi',
    emotion: 'focused-analytic',
    stance: 'levitate',
    leftArm: { s: [162, 224], e: [122, 250], w: [96, 210] },    // upper=47.7, fore=47.7
    rightArm: { s: [258, 224], e: [298, 250], w: [324, 210] },  // upper=47.7, fore=47.7
    leftHandMode: 'open-out-left',
    rightHandMode: 'open-out',
    armsFront: [true, true],
    prop: 'dual-mandala',
  },
  {
    id: 'iron-repulsor',
    label: 'Bắn Repulsor (Iron Man)',
    sub: 'Tấn vững · Vươn tay phát tia năng lượng Arc/Repulsor',
    emotion: 'speaking-confident',
    stance: 'wide-heroic',
    leftArm: { s: [162, 224], e: [126, 256], w: [104, 298] },   // upper=48.2, fore=47.4
    rightArm: { s: [258, 224], e: [302, 214], w: [344, 200] },  // upper=45.1, fore=44.3
    leftHandMode: 'hip',
    rightHandMode: 'open-out',
    armsFront: [false, true],
    prop: 'repulsor-blast',
  },
  {
    id: 'f4-forcefield',
    label: 'Dựng trường lực (F4)',
    sub: 'Tấn vững · Hai tay dựng khiên năng lượng bảo vệ',
    emotion: 'focused-analytic',
    stance: 'wide-heroic',
    leftArm: { s: [162, 224], e: [126, 256], w: [164, 284] },   // upper=48.2, fore=47.2
    rightArm: { s: [258, 224], e: [294, 256], w: [256, 284] },  // upper=48.2, fore=47.2
    leftHandMode: 'open-out-left',
    rightHandMode: 'open-out',
    armsFront: [true, true],
    prop: 'force-shield',
  },
  // === SCRIPT-DESCRIBED ACTION POSES ===
  {
    id: 'arms-crossed',
    label: 'Khoanh tay phán xét',
    sub: 'Đứng nhìn bình thản · Lật kèo / Không giả vờ đổi phe',
    emotion: 'skeptical-smirk',
    stance: 'wide-heroic',
    leftArm: { s: [162, 224], e: [152, 270], w: [200, 266] },   // upper=47.1, fore=48.2
    rightArm: { s: [258, 224], e: [268, 270], w: [220, 260] },  // upper=47.1, fore=49.0
    leftHandMode: 'support-elbow',
    rightHandMode: 'hip',
    armsFront: [true, true],
    prop: null,
  },
  {
    id: 'turn-back-help',
    label: 'Dừng bước quay lại giúp',
    sub: 'Dáng bước chân quay lại · Chìa tay cứu người',
    emotion: 'warm-smile',
    stance: 'step',
    leftArm: { s: [162, 224], e: [130, 260], w: [154, 302] },   // upper=48.2, fore=48.4
    rightArm: { s: [258, 224], e: [298, 250], w: [338, 224] },  // upper=47.7, fore=47.7
    leftHandMode: 'hip',
    rightHandMode: 'open-out',
    armsFront: [false, true],
    prop: null,
  },
  {
    id: 'surprised-shock',
    label: 'Kinh ngạc / Biến cố lớn',
    sub: 'Hai tay nâng sát mặt · Ca sinh nguy kịch / Đa vũ trụ sụp đổ',
    emotion: 'surprised',
    leftArm: { s: [162, 224], e: [122, 196], w: [148, 156] },   // upper=48.8, fore=47.7
    rightArm: { s: [258, 224], e: [298, 196], w: [272, 156] },  // upper=48.8, fore=47.7
    leftHandMode: 'open-out-left',
    rightHandMode: 'open-out',
    armsFront: [true, true],
    prop: null,
  },
  // === CORE REUSABLE BASIC POSES ===
  {
    id: 'point-right-explain',
    label: 'Đứng chỉ sang phải',
    sub: 'Dẫn mắt khán giả vào panel truyện bên phải',
    emotion: 'speaking-confident',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [305, 226], w: [352, 222] },  // upper=47.0, fore=47.2
    leftHandMode: 'hip',
    rightHandMode: 'point-up',
    armsFront: [false, true],
    prop: null,
  },
  {
    id: 'point-left-explain',
    label: 'Đứng chỉ sang trái',
    sub: 'Dẫn mắt khán giả vào panel truyện bên trái',
    emotion: 'speaking-confident',
    leftArm: { s: [162, 224], e: [115, 226], w: [68, 222] },    // upper=47.0, fore=47.2
    rightArm: { s: [258, 224], e: [294, 254], w: [260, 284] },  // upper=46.9, fore=45.3
    leftHandMode: 'point-up',
    rightHandMode: 'hip',
    armsFront: [true, false],
    prop: null,
  },
  {
    id: 'thumbs-up',
    label: 'Giơ ngón cái đồng tình',
    sub: 'Chốt ý xác nhận · "Đúng là cứu người thật"',
    emotion: 'warm-smile',
    leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
    rightArm: { s: [258, 224], e: [298, 248], w: [314, 202] },  // upper=46.6, fore=48.7
    leftHandMode: 'hip',
    rightHandMode: 'thumbs-up',
    armsFront: [false, true],
    prop: null,
  },
  {
    id: 'shrug-unsure',
    label: 'Nhún vai phân vân',
    sub: 'Không chắc động cơ thật · "Chẳng thể biết chắc..."',
    emotion: 'thinking',
    leftArm: { s: [162, 224], e: [130, 260], w: [90, 236] },    // upper=48.2, fore=46.6
    rightArm: { s: [258, 224], e: [290, 260], w: [330, 236] },  // upper=48.2, fore=46.6
    leftHandMode: 'open-out-left',
    rightHandMode: 'open-out',
    armsFront: [false, false],
    prop: null,
  },
];

// Dedicated left-edge peeking pose ("ngó từ mép ngoài vào", no background)
const PEEK_POSE = {
  id: 'peek-left',
  label: 'Ngó từ mép trái vào',
  sub: 'Nghiêng 17° từ mép trái · Chống cằm tò mò nhìn vào khung truyện',
  emotion: 'peeking-curious',
  leftArm: { s: [162, 224], e: [124, 254], w: [160, 284] },   // upper=48.4, fore=46.9
  rightArm: { s: [258, 224], e: [230, 260], w: [218, 213] },  // upper=45.6, fore=48.5
  leftHandMode: 'hip',
  rightHandMode: 'chin-cup',
  armsFront: [false, true],
  prop: null,
};

// Left video edge is a physical vertical wall/doorframe at worldX = 0 (x < 0 lies behind the wall).
// Keep torso/belt tucked cleanly behind x = 0 while head cranes into frame between high & low edge grips.
const WALL_PEEK_ANGLE = 28 * Math.PI / 180;
const WALL_COS = Math.cos(WALL_PEEK_ANGLE);
const WALL_SIN = Math.sin(WALL_PEEK_ANGLE);
const WALL_TX = -92.0;
const WALL_TY = -58.0;

function worldToBodyLocal(wx, wy) {
  const dx = wx - WALL_TX;
  const dy = wy - WALL_TY;
  return [WALL_COS * dx + WALL_SIN * dy, -WALL_SIN * dx + WALL_COS * dy];
}

const WALL_UPPER_GRIP_Y = 138;
const WALL_LOWER_GRIP_Y = 348;
const WALL_TOP_WRIST = worldToBodyLocal(0, WALL_UPPER_GRIP_Y);
const WALL_LOWER_WRIST = worldToBodyLocal(0, WALL_LOWER_GRIP_Y);

function equalArmIK(shoulder, wrist, bend) {
  const dx = wrist[0] - shoulder[0], dy = wrist[1] - shoulder[1];
  const distance = Math.hypot(dx, dy);
  if (distance <= 0 || distance >= 96) throw new Error('Unreachable wall-peek wrist');
  const h = Math.sqrt(48 * 48 - distance * distance / 4);
  return {
    s: shoulder, e: [(shoulder[0] + wrist[0]) / 2 - bend * dy / distance * h,
    (shoulder[1] + wrist[1]) / 2 + bend * dx / distance * h], w: wrist
  };
}

const WALL_POINT_WRIST = worldToBodyLocal(108, 290);
const WALL_ARCANE_WRIST = worldToBodyLocal(98, 304);
const WALL_WAVE_WRIST = worldToBodyLocal(114, 282);
const WALL_CHIN_WRIST = [286, 226];

const WALL_PEEK_POSES = [
  { state: 'inviting', label: 'Mời người xem cùng suy nghĩ', emotion: 'wall-peek-inviting', action: 'grip' },
  { state: 'considering', label: 'Ngẫm về cái giá phải trả', emotion: 'wall-peek-considering', action: 'grip' },
  { state: 'wry', label: 'Hơi mỉm cười ở vế lãng mạn', emotion: 'wall-peek-wry', action: 'grip' },
  { state: 'point-in', label: 'Bám mép chỉ vào khung truyện', emotion: 'wall-peek-inviting', action: 'point-in' },
  { state: 'arcane', label: 'Bám mép xoay ấn chú / năng lượng', emotion: 'wall-peek-considering', action: 'arcane' },
  { state: 'face-panel', label: 'Bám mép · Mặt quay hẳn ra khung truyện', emotion: 'wall-peek-face-panel', action: 'grip' },
  { state: 'wave', label: 'Bám mép · Giơ tay chào / thu hút chú ý', emotion: 'wall-peek-inviting', action: 'wave' },
  { state: 'chin-think', label: 'Bám mép · Đưa tay xoa cằm suy ngẫm', emotion: 'wall-peek-considering', action: 'chin-think' },
].map(cfg => ({
  id: `wall-peek-${cfg.state}`,
  state: cfg.state,
  label: cfg.label,
  emotion: cfg.emotion,
  action: cfg.action,
  leftArm: equalArmIK([162, 224], WALL_TOP_WRIST, 1),
  rightArm: cfg.action === 'point-in'
    ? equalArmIK([258, 224], WALL_POINT_WRIST, 1)
    : cfg.action === 'arcane'
      ? equalArmIK([258, 224], WALL_ARCANE_WRIST, 1)
      : cfg.action === 'wave'
        ? equalArmIK([258, 224], WALL_WAVE_WRIST, 1)
        : cfg.action === 'chin-think'
          ? equalArmIK([258, 224], WALL_CHIN_WRIST, 1)
          : equalArmIK([258, 224], WALL_LOWER_WRIST, -1),
}));

for (const wrist of [WALL_TOP_WRIST, WALL_LOWER_WRIST]) {
  const worldX = WALL_COS * wrist[0] - WALL_SIN * wrist[1] + WALL_TX;
  if (Math.abs(worldX) > 1e-6) throw new Error('Wall-peek hand drifted off the frame edge');
}

// Mathematical arm proportion check
for (const pose of [...POSES, PEEK_POSE, ...WALL_PEEK_POSES]) {
  for (const [side, arm] of [['left', pose.leftArm], ['right', pose.rightArm]]) {
    const u = Math.hypot(arm.e[0] - arm.s[0], arm.e[1] - arm.s[1]);
    const f = Math.hypot(arm.w[0] - arm.e[0], arm.w[1] - arm.e[1]);
    const ratio = u / f;
    if (u < 44 || u > 52 || f < 44 || f > 52 || ratio < 0.88 || ratio > 1.14) {
      throw new Error(`Comic arm proportion mismatch in ${pose.id} (${side}): upper=${u.toFixed(1)}, forearm=${f.toFixed(1)}, ratio=${ratio.toFixed(2)}`);
    }
  }
}

const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const path = (d, attrs = '') => `<path d="${d}" ${attrs}/>`;
const group = (id, content, attrs = '') => `<g id="${id}" ${attrs}>${content}</g>`;

/**
 * Builds a volumetric tapered segment polygon from point A to point B
 * with start radius rA and end radius rB, plus a cel-shaded highlight strip.
 */
function taperedSegmentPaths(ax, ay, bx, by, rA, rB) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const p1x = (ax + nx * rA).toFixed(1);
  const p1y = (ay + ny * rA).toFixed(1);
  const p2x = (bx + nx * rB).toFixed(1);
  const p2y = (by + ny * rB).toFixed(1);
  const p3x = (bx - nx * rB).toFixed(1);
  const p3y = (by - ny * rB).toFixed(1);
  const p4x = (ax - nx * rA).toFixed(1);
  const p4y = (ay - ny * rA).toFixed(1);

  // Highlight strip along top/outer edge
  const h1x = (ax + nx * (rA * 0.35)).toFixed(1);
  const h1y = (ay + ny * (rA * 0.35)).toFixed(1);
  const h2x = (bx + nx * (rB * 0.35)).toFixed(1);
  const h2y = (by + ny * (rB * 0.35)).toFixed(1);

  return {
    main: `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${p3x} ${p3y} L ${p4x} ${p4y} Z`,
    highlight: `M ${p1x} ${p1y} L ${p2x} ${p2y} L ${h2x} ${h2y} L ${h1x} ${h1y} Z`,
  };
}

function drawHandOnly(wx, wy, angleDeg, handMode, suit) {
  if (handMode === 'grip-cover-left') {
    // 4 fingers wrapping horizontally inward onto the left outer edge of the V-open book (thumbs hidden inside on pages)
    return `<g transform="translate(${wx} ${wy})">`
      + path('M -6 -12 L 10 -8 Q 14 -7 13 -3 L -4 -6 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + path('M -7 -5 L 12 -1 Q 15 0 14 4 L -5 1 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + path('M -6 2 L 11 5 Q 14 6 13 10 L -5 8 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + path('M -4 8 L 9 11 Q 11 12 10 15 L -3 13 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + '</g>';
  }
  if (handMode === 'grip-cover-right') {
    // Symmetric 4 fingers wrapping inward onto the right outer edge of the V-open book
    return `<g transform="translate(${wx} ${wy}) scale(-1 1)">`
      + path('M -6 -12 L 10 -8 Q 14 -7 13 -3 L -4 -6 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + path('M -7 -5 L 12 -1 Q 15 0 14 4 L -5 1 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + path('M -6 2 L 11 5 Q 14 6 13 10 L -5 8 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + path('M -4 8 L 9 11 Q 11 12 10 15 L -3 13 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + '</g>';
  }
  if (handMode === 'cradle-under') {
    // Upturned palm & fingers cradling the bottom spine & lower cover of an open book from underneath
    return `<g transform="translate(${wx} ${wy})">`
      + path('M -18 -4 Q 0 6 20 -3 L 22 4 Q 0 14 -20 4 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + path('M -14 -4 L -10 -9 M -4 -2 L -2 -8 M 6 -2 L 8 -8 M 15 -3 L 17 -8', `stroke="${INK}" stroke-width="2.6"`)
      + '</g>';
  }
  if (handMode === 'support-bottom') {
    // Cupping the bottom corner/spine of the vertically tucked book so gravity cannot pull it down
    return `<g transform="translate(${wx} ${wy})">`
      + path('M -10 -4 L 22 -2 Q 26 -1 25 5 L 18 9 L -8 7 Q -12 4 -10 -4 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + path('M 6 -2 V 8 M 14 -2 V 8', `stroke="${INK}" stroke-width="2.2"`)
      + '</g>';
  }
  if (handMode === 'point-left') {
    // Right hand pointing left-upward directly onto the open comic page
    return `<g transform="translate(${wx} ${wy}) rotate(${angleDeg})">`
      + path('M -4 -7 H 9 L 25 -4 Q 28 -3 27 1 Q 26 4 22 3 L 10 2 L 9 9 Q 5 11 -4 7 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + '</g>';
  }
  if (handMode === 'chin-cup') {
    // Curved L-shaped thumb & fingers resting directly beneath the chin (210, 191)
    return `<g transform="translate(${wx} ${wy})">`
      + path('M -14 -20 Q -6 -24 6 -20 L 10 -6 Q 10 4 0 5 L -8 3 Q -12 -4 -14 -20 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + path('M -14 -20 Q -22 -18 -20 -11 L -11 -9', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
      + '</g>';
  }
  if (handMode === 'support-elbow') {
    // Horizontal hand cradling underneath the opposite elbow
    return `<g transform="translate(${wx} ${wy})">`
      + path('M -4 -6 L 22 -5 Q 26 -4 25 2 L 18 6 L -4 6 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + '</g>';
  }
  if (handMode === 'glasses-touch') {
    // Index finger extended up-left (-125 deg) so fingertip lands precisely on glasses rim (258.5, 134)
    return `<g transform="translate(${wx} ${wy})">`
      + path('M -6 4 L -15 -16 Q -17 -20 -13 -21 Q -9 -21 -7 -17 L 2 -3 L 9 0 Q 11 5 5 9 L -4 8 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + '</g>';
  }
  // Helper: 3 gleaming metallic silver Adamantium claws emerging from Wolverine's knuckles
  const wolClaws = (cx, cy, dirDeg = 0) => suit.hasWolverineClaws
    ? `<g transform="translate(${cx} ${cy}) rotate(${dirDeg})">`
      + path('M 0 -7 L 36 -11 L 42 -9 L 36 -7 L 0 -4 Z', `fill="#E8EFF7" stroke="${INK}" stroke-width="2.0"`)
      + path('M 2 -1 L 40 -1 L 46 1 L 40 3 L 2 2 Z', `fill="#FFFFFF" stroke="${INK}" stroke-width="2.0"`)
      + path('M 0 5 L 36 9 L 42 7 L 36 5 L 0 2 Z', `fill="#CBD6E4" stroke="${INK}" stroke-width="2.0"`)
      + '</g>'
    : '';

  if (handMode === 'point-up') {
    return `<g transform="translate(${wx} ${wy}) rotate(${angleDeg})">`
      + path('M -4 -7 H 9 L 22 -5 Q 25 -5 25 -2 Q 25 1 21 1 L 11 1 L 10 8 Q 9 10 4 9 L -4 7 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + wolClaws(14, 0, 0)
      + '</g>';
  }
  if (handMode === 'open-out' || handMode === 'palm-orb') {
    return `<g transform="translate(${wx} ${wy}) rotate(${angleDeg})">`
      + path('M -3 -7 L 10 -12 Q 14 -12 13 -8 L 8 -4 L 18 -3 Q 21 -2 20 2 L 16 6 Q 13 9 5 8 L -4 6 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + wolClaws(14, 0, -10)
      + '</g>';
  }
  if (handMode === 'thumbs-up') {
    return `<g transform="translate(${wx} ${wy})">`
      + path('M -6 2 L -4 -14 Q -3 -19 2 -18 Q 6 -17 5 -11 L 4 -3 H 13 Q 16 -2 15 3 L 14 10 Q 13 13 6 13 H -5 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + path('M 5 1 H 14 M 5 6 H 13', `stroke="${INK}" stroke-width="2.0"`)
      + '</g>';
  }
  if (handMode === 'open-out-left') {
    return `<g transform="translate(${wx} ${wy}) rotate(${angleDeg}) scale(1 -1)">`
      + path('M -3 -7 L 10 -12 Q 14 -12 13 -8 L 8 -4 L 18 -3 Q 21 -2 20 2 L 16 6 Q 13 9 5 8 L -4 6 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + '</g>';
  }
  return `<g transform="translate(${wx} ${wy}) rotate(${angleDeg})">`
    + `<rect x="-4" y="-8" width="16" height="16" rx="6" fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"/>`
    + path('M 4 -8 V 8 M 9 -7 V 7', `stroke="${INK}" stroke-width="2"`)
    + '</g>';
}

/**
 * Draws a full volumetric comic superhero arm (upper arm + elbow joint + flared gauntlet + optional hand).
 */
function drawComicArm(arm, handMode, suit, prefix, includeHand = true) {
  const [sx, sy] = arm.s;
  const [ex, ey] = arm.e;
  const [wx, wy] = arm.w;

  const upper = taperedSegmentPaths(sx, sy, ex, ey, 11.5, 9.5);
  const forearm = taperedSegmentPaths(ex, ey, wx, wy, 10.5, 8.2);

  // Gauntlet cuff band near elbow
  const mx = (ex * 0.72 + wx * 0.28).toFixed(1);
  const my = (ey * 0.72 + wy * 0.28).toFixed(1);
  const cuff = taperedSegmentPaths(ex, ey, Number(mx), Number(my), 12.2, 11.0);

  const angleDeg = (Math.atan2(wy - ey, wx - ex) * 180 / Math.PI).toFixed(1);
  const handGeo = includeHand ? drawHandOnly(wx, wy, angleDeg, handMode, suit) : '';

  return group(prefix,
    path(upper.main, `fill="${suit.suitBase}" stroke="none"`)
    + path(upper.highlight, `fill="${suit.suitLight}" stroke="none"`)
    + path(upper.main, `fill="none" stroke="${INK}" stroke-width="3.8"`)
    + `<circle cx="${ex}" cy="${ey}" r="9.5" fill="${suit.suitShadow}" stroke="${INK}" stroke-width="3.4"/>`
    + path(forearm.main, `fill="${suit.bootBase}" stroke="none"`)
    + path(forearm.highlight, `fill="${suit.bootLight}" stroke="none"`)
    + path(forearm.main, `fill="none" stroke="${INK}" stroke-width="3.8"`)
    + path(cuff.main, `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
    + handGeo
  );
}

function drawCapeBack(suit, prefix, halfBody = false) {
  if (suit.noCape) return '';
  const bottomY = halfBody ? 364 : 458;
  // Dramatic superhero cape with inner shadow folds and rim highlights
  const outer = path(
    `M 152 204 C 112 248 96 330 88 ${bottomY} Q 148 ${bottomY + 18} 210 ${bottomY + 10} Q 272 ${bottomY + 18} 332 ${bottomY} C 324 330 308 248 268 204 Z`,
    `fill="${suit.capeMid}" stroke="${INK}" stroke-width="4.2"`,
  );
  const innerShadow = path(
    `M 164 214 C 138 268 128 338 124 ${bottomY - 2} Q 168 ${bottomY + 8} 210 ${bottomY + 4} Q 252 ${bottomY + 8} 296 ${bottomY - 2} C 292 338 282 268 256 214 Z`,
    `fill="${suit.capeBack}" stroke="none"`,
  );
  const foldLines = path(
    `M 158 232 L 132 ${bottomY - 6} M 262 232 L 288 ${bottomY - 6} M 210 245 V ${bottomY}`,
    `stroke="${INK}" stroke-width="2.6" opacity="0.65"`,
  );

  let collar = '';
  if (suit.hasHighArcaneCollar) {
    // High dramatic Sorcerer Supreme levitation collar with gold trim
    collar = path(
      'M 146 216 L 122 146 Q 165 162 210 162 Q 255 162 298 146 L 274 216 Z',
      `fill="${suit.capeLight}" stroke="${INK}" stroke-width="4.0"`,
    ) + path(
      'M 127 151 L 149 212 M 293 151 L 271 212',
      `stroke="${suit.accentGold}" stroke-width="4.0"`,
    );
  } else if (suit.hasHoodCollar) {
    // Latverian Doom hooded cowl resting around shoulders
    collar = path(
      'M 140 218 C 126 184 146 158 210 158 C 274 158 294 184 280 218 Z',
      `fill="${suit.capeLight}" stroke="${INK}" stroke-width="4.0"`,
    );
  }
  return group(`${prefix}-cape`, collar + outer + innerShadow + foldLines);
}

function drawHairBack(prefix) {
  // Anita's signature long honey-blonde hair with solid back volume (no gap behind neck)
  const base = path(
    'M -68 -14 C -74 -55 -45 -80 -3 -79 C 41 -83 74 -55 72 -11 C 74 20 65 44 72 72 Q 81 105 64 128 L 49 116 L 30 126 H -30 Q -55 128 -72 113 Q -63 101 -72 77 C -81 45 -75 17 -68 -14 Z',
    `fill="${BASE.hair}" stroke="${INK}" stroke-width="4.2"`,
  );
  const shadow = path(
    'M -56 18 C -64 52 -54 88 -56 116 L -30 122 H 30 L 56 116 C 54 88 64 52 56 18 Z',
    `fill="${BASE.hairShadow}" stroke="none"`,
  );
  const strands = path(
    'M -57 -24 C -68 25 -51 64 -55 101 M 57 -20 C 67 22 53 67 61 106',
    `stroke="${INK}" stroke-width="2.2" fill="none" opacity="0.65"`,
  );
  return group(`${prefix}-hair-back`, base + shadow + strands);
}

function drawTorsoAndLegs(suit, prefix, halfBody = false, stance = 'neutral') {
  let legs = '';
  if (!halfBody) {
    if (stance === 'wide-heroic') {
      const leftThigh = taperedSegmentPaths(184, 345, 162, 434, 13.5, 10.5);
      const rightThigh = taperedSegmentPaths(236, 345, 258, 434, 13.5, 10.5);
      legs = group(`${prefix}-legs`,
        path(leftThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(leftThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        + path(rightThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(rightThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        + path('M 148 422 L 175 426 L 170 492 L 175 508 Q 175 516 163 516 H 131 Q 123 516 126 504 L 142 490 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 148 422 L 162 412 L 175 426 L 162 434 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
        + path('M 245 426 L 272 422 L 278 490 L 294 504 Q 297 516 289 516 H 257 Q 245 516 245 508 L 250 492 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 245 426 L 258 412 L 272 422 L 258 434 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`),
      );
    } else if (stance === 'levitate') {
      const leftThigh = taperedSegmentPaths(186, 345, 174, 424, 13.5, 10.2);
      const rightThigh = taperedSegmentPaths(234, 345, 250, 418, 13.5, 10.2);
      legs = group(`${prefix}-legs`,
        `<ellipse cx="210" cy="518" rx="68" ry="12" fill="${suit.energyMain}" fill-opacity="0.25" stroke="${suit.energyMain}" stroke-width="2.6" stroke-dasharray="9 6"/>`
        + path(leftThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(leftThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        + path(rightThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(rightThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        + path('M 160 412 L 186 416 L 180 482 L 164 498 Q 154 502 152 490 L 158 474 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 160 412 L 173 402 L 186 416 L 173 424 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
        + path('M 238 408 L 264 404 L 260 470 L 246 486 Q 236 490 234 478 L 238 462 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 238 408 L 251 398 L 264 404 L 251 416 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`),
      );
    } else if (stance === 'step') {
      const leftThigh = taperedSegmentPaths(184, 345, 166, 434, 13.5, 10.5);
      const rightThigh = taperedSegmentPaths(234, 345, 248, 430, 13.5, 10.5);
      legs = group(`${prefix}-legs`,
        path(leftThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(leftThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        + path(rightThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(rightThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        + path('M 152 422 L 179 426 L 176 492 L 182 508 Q 182 516 170 516 H 138 Q 130 516 132 504 L 148 490 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 152 422 L 166 412 L 179 426 L 166 434 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
        + path('M 236 420 L 262 418 L 270 482 L 288 494 Q 292 505 282 506 H 252 Q 242 506 242 498 L 244 482 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 236 420 L 249 410 L 262 418 L 249 428 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`),
      );
    } else {
      // Volumetric comic legs + armored superhero boots with knee guards
      const leftThigh = taperedSegmentPaths(186, 345, 178, 435, 13.5, 10.5);
      const rightThigh = taperedSegmentPaths(234, 345, 242, 435, 13.5, 10.5);
      legs = group(`${prefix}-legs`,
        // Left leg
        path(leftThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(leftThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        // Right leg
        + path(rightThigh.main, `fill="${suit.suitShadow}" stroke="${INK}" stroke-width="4.0"`)
        + path(rightThigh.highlight, `fill="${suit.suitBase}" stroke="none"`)
        // Left Armored Hero Boot
        + path('M 164 422 L 191 426 L 190 492 L 196 508 Q 196 516 184 516 H 152 Q 144 516 146 504 L 162 490 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 164 422 L 178 412 L 191 426 L 178 434 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
        // Right Armored Hero Boot
        + path('M 229 426 L 256 422 L 258 490 L 274 504 Q 276 516 268 516 H 236 Q 224 516 224 508 L 230 492 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="4.0"`)
        + path('M 229 426 L 242 412 L 256 422 L 242 434 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`),
      );
    }
  }

  // Heroic Tunic / Skirt with dynamic comic pleats & cel-shading
  const tunic = group(`${prefix}-tunic`,
    path('M 168 302 H 252 L 268 358 H 152 Z', `fill="${suit.tunic}" stroke="${INK}" stroke-width="4.0"`)
    + path('M 210 302 H 252 L 268 358 H 218 Z', `fill="${suit.tunicShadow}" stroke="none"`)
    + path('M 168 302 H 252 L 268 358 H 152 Z', `fill="none" stroke="${INK}" stroke-width="4.0"`)
    + path('M 190 306 L 184 356 M 230 306 L 236 356', `stroke="${INK}" stroke-width="2.6"`)
    + path('M 155 348 H 265', `stroke="${suit.accentGold}" stroke-width="3.4"`)
  );

  // Neck
  const neck = path('M 198 184 H 222 V 212 H 198 Z', `fill="${BASE.skinShadow}" stroke="${INK}" stroke-width="3.8"`);

  // Heroic Chest / Armor Torso
  const torso = group(`${prefix}-torso`,
    path('M 192 198 H 228 V 208 L 262 215 L 248 302 H 172 L 158 215 L 192 208 Z', `fill="${suit.suitBase}" stroke="${INK}" stroke-width="4.0"`)
    // Left cel-highlight plane
    + path('M 162 218 L 194 210 V 300 H 174 Z', `fill="${suit.suitLight}" stroke="none"`)
    // Right shadow plane
    + path('M 226 210 L 258 218 L 246 300 H 226 Z', `fill="${suit.suitShadow}" stroke="none"`)
    // Center heroic chest panel
    + path('M 184 214 L 210 222 L 236 214 L 228 298 H 192 Z', `fill="${suit.chestPanel}" stroke="${INK}" stroke-width="3.2"`)
    + path('M 192 198 H 228 V 208 L 262 215 L 248 302 H 172 L 158 215 L 192 208 Z', `fill="none" stroke="${INK}" stroke-width="4.0"`)
  );

  // Shoulder Pauldrons / Cape Clasps / Chest Emblem
  let chestDetails = '';
  if (suit.emblem === 'doom-clasp') {
    // Doctor Doom-inspired twin gold medallions & chain across chest + armored shoulder ridges
    chestDetails = path('M 146 218 Q 162 202 182 214 L 174 232 Q 156 226 146 218 Z M 274 218 Q 258 202 238 214 L 246 232 Q 264 226 274 218 Z', `fill="${suit.suitLight}" stroke="${INK}" stroke-width="3.6"`)
      + path('M 180 232 Q 210 246 240 232', `stroke="${INK}" stroke-width="6.5" fill="none"`)
      + path('M 180 232 Q 210 246 240 232', `stroke="${suit.accentGold}" stroke-width="3.6" fill="none"`)
      + `<circle cx="178" cy="230" r="11" fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"/>`
      + `<circle cx="178" cy="230" r="5" fill="${suit.accentGoldShadow}" stroke="none"/>`
      + `<circle cx="242" cy="230" r="11" fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"/>`
      + `<circle cx="242" cy="230" r="5" fill="${suit.accentGoldShadow}" stroke="none"/>`;
  } else if (suit.emblem === 'hero-a') {
    // Gold shoulder pauldrons + Heroic "A" Star-Shield emblem on chest
    chestDetails = path('M 142 220 Q 160 198 184 212 L 176 230 Q 156 224 142 220 Z M 278 220 Q 260 198 236 212 L 244 230 Q 264 224 278 220 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.6"`)
      // Diamond/shield backing
      + path('M 210 228 L 230 246 L 210 274 L 190 246 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      // Bold "A" inside shield
      + path('M 203 260 L 210 238 L 217 260 M 205 254 H 215', `stroke="${INK}" stroke-width="3.4" fill="none"`);
  } else if (suit.emblem === 'arcane-eye') {
    // Arcane gold shoulder trim + Eye of Agamotto / Star Amulet
    chestDetails = path('M 148 216 L 188 212 L 182 226 L 146 226 Z M 272 216 L 232 212 L 238 226 L 274 226 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + path('M 182 226 L 210 244 L 238 226', `stroke="${suit.accentGold}" stroke-width="3.4" fill="none"`)
      + `<ellipse cx="210" cy="246" rx="16" ry="11" fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"/>`
      + `<circle cx="210" cy="246" r="5.5" fill="${suit.energyMain}" stroke="${INK}" stroke-width="2.4"/>`;
  } else if (suit.emblem === 'ff-four') {
    // Classic Fantastic Four dark collar trim + crisp white circle with bold blue "4"
    chestDetails = path('M 186 208 Q 210 218 234 208 L 238 219 Q 210 230 182 219 Z', `fill="${suit.bootBase}" stroke="${INK}" stroke-width="3.2"`)
      + `<circle cx="210" cy="250" r="18" fill="#FFFFFF" stroke="${INK}" stroke-width="3.4"/>`
      + path('M 213 261 V 239 L 201 253 H 219', `stroke="${suit.suitBase}" stroke-width="4.2" fill="none"`);
  } else if (suit.emblem === 'arc-reactor') {
    // Infamous Iron Man titanium shoulder plates + glowing cyan circular Arc Reactor
    chestDetails = path('M 146 218 Q 162 202 184 214 L 176 232 Q 156 226 146 218 Z M 274 218 Q 258 202 236 214 L 244 232 Q 264 226 274 218 Z', `fill="${suit.suitLight}" stroke="${INK}" stroke-width="3.6"`)
      + `<circle cx="210" cy="248" r="17" fill="${suit.suitShadow}" stroke="${INK}" stroke-width="3.4"/>`
      + `<circle cx="210" cy="248" r="12" fill="${suit.energyMain}" stroke="${INK}" stroke-width="2.2"/>`
      + `<circle cx="210" cy="248" r="6" fill="${suit.energyCore}" stroke="none"/>`
      + path('M 210 236 V 241 M 210 255 V 260 M 198 248 H 203 M 217 248 H 222', `stroke="${INK}" stroke-width="2.0"`);
  } else if (suit.emblem === 'xmen-x') {
    // Classic X-Men gold shoulder stripe + bold red/gold "X" chest emblem
    chestDetails = path('M 150 216 L 188 212 L 182 226 L 148 226 Z M 270 216 L 232 212 L 238 226 L 272 226 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + `<circle cx="210" cy="249" r="17" fill="#C9262E" stroke="${INK}" stroke-width="3.4"/>`
      + path('M 200 239 L 220 259 M 220 239 L 200 259', `stroke="${INK}" stroke-width="6.5"`)
      + path('M 200 239 L 220 259 M 220 239 L 200 259', `stroke="${suit.accentGold}" stroke-width="3.4"`);
  } else if (suit.emblem === 'cyclops-harness') {
    // 90s Jim Lee / Doomsday Cyclops diagonal yellow utility harness + circular X clasp
    chestDetails = path('M 164 212 L 182 212 L 246 294 L 228 294 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + path('M 244 212 L 258 216 L 210 258 L 198 248 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + `<rect x="172" y="238" width="16" height="12" rx="2" fill="${suit.accentGoldShadow}" stroke="${INK}" stroke-width="2.6"/>`
      + `<circle cx="210" cy="252" r="17" fill="#C9262E" stroke="${INK}" stroke-width="3.6"/>`
      + path('M 200 242 L 220 262 M 220 242 L 200 262', `stroke="${INK}" stroke-width="6.6"`)
      + path('M 200 242 L 220 262 M 220 242 L 200 262', `stroke="${suit.accentGold}" stroke-width="3.4"`);
  } else if (suit.emblem === 'cyclops-rev-x') {
    // Revolutionary Uncanny X-Men 2013 bold crimson X-bands across sleek black chest
    chestDetails = path('M 162 214 L 180 214 L 248 296 L 230 296 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + path('M 258 214 L 240 214 L 172 296 L 190 296 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`)
      + `<circle cx="210" cy="254" r="11" fill="#1C2029" stroke="${suit.accentGold}" stroke-width="3.4"/>`;
  } else if (suit.emblem === 'xforce-x') {
    // Stealth X-Force tactical shoulder guards + silver/red X emblem
    chestDetails = path('M 148 216 L 186 212 L 180 227 L 146 227 Z M 272 216 L 234 212 L 240 227 L 274 227 Z', `fill="#171A21" stroke="${INK}" stroke-width="3.4"`)
      + `<circle cx="210" cy="249" r="17" fill="#171A21" stroke="${suit.accentGold}" stroke-width="3.4"/>`
      + path('M 199 238 L 221 260 M 221 238 L 199 260', `stroke="${suit.energyMain}" stroke-width="5.2"`);
  } else if (suit.emblem === 'magneto-crest') {
    // Magneto purple-trimmed chest bands & metallic collar plates
    chestDetails = path('M 150 216 L 188 212 L 182 228 L 148 228 Z M 270 216 L 232 212 L 238 228 L 272 228 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + path('M 182 228 L 210 250 L 238 228 L 232 242 L 210 264 L 188 242 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.2"`);
  } else if (suit.emblem === 'phoenix-crest') {
    // Flaming golden Phoenix bird-wing crest across dark-crimson chest
    chestDetails = path('M 164 222 Q 192 232 210 246 Q 228 232 256 222 L 244 246 Q 224 252 210 278 Q 196 252 176 246 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.4"`)
      + path('M 210 232 L 218 246 L 210 262 L 202 246 Z', `fill="${suit.energyCore}" stroke="${INK}" stroke-width="2.4"`);
  } else if (suit.emblem === 'avengers-star') {
    // Captain America / Avengers red-white abdominal stripes + 5-point white star on chest
    chestDetails = path('M 184 274 H 236 V 294 H 184 Z', `fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"`)
      + path('M 194 274 H 204 V 294 H 194 Z M 216 274 H 226 V 294 H 216 Z', `fill="#C9262E" stroke="none"`)
      + path('M 210 227 L 215 241 L 230 241 L 218 250 L 222 264 L 210 255 L 198 264 L 202 250 L 190 241 L 205 241 Z', `fill="#FFFFFF" stroke="${INK}" stroke-width="3.0"`);
  } else if (suit.emblem === 'wolverine-stripes') {
    // Classic Wolverine blue shoulder pads + iconic black tiger stripes along both sides + red-black X buckle accent
    chestDetails = path('M 142 218 Q 160 200 184 214 L 176 232 Q 156 226 142 218 Z M 278 218 Q 260 200 236 214 L 244 232 Q 264 226 278 218 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.6"`)
      + path('M 164 238 L 192 244 L 168 250 Z M 168 256 L 196 262 L 172 268 Z M 172 274 L 194 279 L 175 284 Z', `fill="${INK}" stroke="none"`)
      + path('M 256 238 L 228 244 L 252 250 Z M 252 256 L 224 262 L 248 268 Z M 248 274 L 226 279 L 245 284 Z', `fill="${INK}" stroke="none"`);
  }

  // Superhero Utility Belt
  const belt = group(`${prefix}-belt`,
    `<rect x="168" y="292" width="84" height="16" rx="4" fill="${suit.belt}" stroke="${INK}" stroke-width="3.6"/>`
    + `<rect x="197" y="289" width="26" height="22" rx="4" fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.6"/>`
    + `<circle cx="210" cy="300" r="4.5" fill="${suit.energyMain}" stroke="${INK}" stroke-width="2.2"/>`
  );

  return legs + tunic + neck + torso + chestDetails + belt;
}

function drawComicFace(emotion, suit, prefix, lensFlash = false) {
  // Anita's signature face with comic cel-shaded jaw shadow & bold glasses with lens shine
  const skin = path(
    'M -54 -15 C -53 -48 -32 -63 0 -62 C 32 -63 53 -48 54 -15 L 52 17 Q 46 53 0 61 Q -46 53 -52 17 Z',
    `fill="${BASE.skin}" stroke="${INK}" stroke-width="4.2"`,
  );
  // Subtle comic cel-shadow along right jaw/chin
  const jawShadow = path(
    'M 48 10 Q 42 46 0 56 Q 32 48 44 14 Z',
    `fill="${BASE.skinShadow}" stroke="none"`,
  );
  const fringe = path(
    'M -67 -13 C -73 -54 -44 -78 -3 -77 C 40 -81 73 -54 71 -10 L 58 -15 Q 50 -23 40 -18 Q 30 -17 22 -23 Q 11 -18 3 -23 Q -8 -18 -17 -23 Q -30 -19 -38 -24 Q -48 -17 -60 -12 Z',
    `fill="${BASE.hairLight}" stroke="${INK}" stroke-width="4.2"`,
  );
  const sideHair = path(
    'M -58 -23 Q -64 10 -56 38 Q -50 63 -55 88 Q -57 105 -46 113 Q -66 109 -68 90 Q -72 59 -68 31 L -68 -18 Z',
    `fill="${BASE.hair}" stroke="${INK}" stroke-width="4.0"`,
  ) + path(
    'M 57 -25 Q 63 4 56 32 Q 49 59 55 86 Q 61 108 48 117 Q 69 111 69 89 Q 71 58 68 30 L 67 -19 Z',
    `fill="${BASE.hair}" stroke="${INK}" stroke-width="4.0"`,
  );

  // Expressive comic eyes — shift gaze downward while reading, or rightward into the comic frame when peeking!
  const wallPeek = emotion.startsWith('wall-peek-');
  const facePanel = emotion === 'wall-peek-face-panel';
  const featureShiftX = facePanel ? 11 : 0;
  const eyeY = wallPeek ? 5 : emotion === 'reading-down' ? 10 : 5;
  const catchY = wallPeek ? 3 : emotion === 'reading-down' ? 8 : 3;
  const eyeShiftX = facePanel ? 12.5 : wallPeek ? 8.5 : emotion === 'peeking-curious' ? 4.5 : 0;
  const eyes = group(`${prefix}-eyes`,
    `<ellipse cx="${-26 + eyeShiftX}" cy="${eyeY}" rx="4.2" ry="5.5" fill="${INK}"/>`
    + `<circle cx="${-27.5 + eyeShiftX}" cy="${catchY}" r="1.7" fill="#FFFFFF"/>`
    + `<ellipse cx="${26 + eyeShiftX}" cy="${eyeY}" rx="4.2" ry="5.5" fill="${INK}"/>`
    + `<circle cx="${24.5 + eyeShiftX}" cy="${catchY}" r="1.7" fill="#FFFFFF"/>`
  );

  let brows = '';
  let mouth = '';
  if (emotion === 'reading-down') {
    brows = path('M -35 -8 Q -26 -12 -17 -8 M 17 -8 Q 26 -12 35 -8', `stroke="${INK}" stroke-width="3.0"`);
    mouth = path('M -9 37 Q 0 42 9 37', `stroke="${BASE.lip}" stroke-width="3.4" fill="none"`);
  } else if (emotion === 'wall-peek-face-panel') {
    brows = path('M -34 -11 Q -24 -17 -15 -11 M 17 -13 Q 27 -19 36 -11', `stroke="${INK}" stroke-width="3.2" fill="none"`);
    mouth = path('M -6 36 Q 4 42 14 34', `stroke="${BASE.lip}" stroke-width="3.5" fill="none"`);
  } else if (emotion === 'wall-peek-inviting') {
    brows = path('M -35 -10 Q -26 -16 -17 -10 M 16 -14 Q 26 -20 36 -12', `stroke="${INK}" stroke-width="3.2" fill="none"`);
    mouth = path('M -9 34 Q 1 32 10 35 Q 8 45 0 46 Q -8 45 -9 34 Z', `fill="${INK}" stroke="${BASE.lip}" stroke-width="2.2"`);
  } else if (emotion === 'wall-peek-considering') {
    brows = path('M -35 -9 Q -26 -12 -17 -9 M 16 -14 Q 26 -19 36 -12', `stroke="${INK}" stroke-width="3.2" fill="none"`);
    mouth = path('M -8 38 Q 0 40 9 36', `stroke="${BASE.lip}" stroke-width="3.5" fill="none"`);
  } else if (emotion === 'wall-peek-wry') {
    brows = path('M -35 -7 Q -25 -8 -17 -6 M 16 -15 Q 26 -20 36 -13', `stroke="${INK}" stroke-width="3.2" fill="none"`);
    mouth = path('M -10 38 Q 2 43 13 32', `stroke="${BASE.lip}" stroke-width="3.6" fill="none"`);
  } else if (emotion === 'peeking-curious') {
    brows = path('M -35 -10 Q -26 -14 -17 -9 M 16 -14 Q 26 -20 36 -12', `stroke="${INK}" stroke-width="3.2"`);
    mouth = path('M -10 36 Q 1 45 12 35', `stroke="${BASE.lip}" stroke-width="3.5" fill="none"`);
  } else if (emotion === 'speaking-confident') {
    brows = path('M -36 -11 Q -26 -15 -16 -10 M 16 -10 Q 26 -15 36 -11', `stroke="${INK}" stroke-width="3.2"`);
    mouth = path('M -11 34 Q 0 37 11 34 Q 9 47 0 48 Q -9 47 -11 34 Z', `fill="${INK}" stroke="${BASE.lip}" stroke-width="2.2"`);
  } else if (emotion === 'focused-analytic') {
    brows = path('M -36 -12 L -16 -7 M 16 -7 L 36 -12', `stroke="${INK}" stroke-width="3.4"`);
    mouth = path('M -9 35 Q 0 32 9 35 Q 11 46 0 48 Q -11 46 -9 35 Z', `fill="${INK}" stroke="${BASE.lip}" stroke-width="2.2"`);
  } else if (emotion === 'warm-smile') {
    brows = path('M -35 -10 Q -26 -15 -17 -10 M 17 -10 Q 26 -15 35 -10', `stroke="${INK}" stroke-width="3.0"`);
    mouth = path('M -11 36 Q 0 45 11 36', `stroke="${BASE.lip}" stroke-width="3.6" fill="none"`);
  } else if (emotion === 'thinking') {
    brows = path('M -36 -9 Q -26 -11 -16 -9 M 16 -13 Q 26 -18 36 -12', `stroke="${INK}" stroke-width="3.2"`);
    mouth = path('M -9 39 Q 1 38 10 36', `stroke="${BASE.lip}" stroke-width="3.5" fill="none"`);
  } else if (emotion === 'skeptical-smirk') {
    brows = path('M -36 -7 L -16 -7 M 16 -13 Q 26 -19 36 -12', `stroke="${INK}" stroke-width="3.4"`);
    mouth = path('M -10 40 Q 2 41 12 34', `stroke="${BASE.lip}" stroke-width="3.6" fill="none"`);
  } else if (emotion === 'surprised') {
    brows = path('M -36 -15 Q -26 -22 -16 -15 M 16 -15 Q 26 -22 36 -15', `stroke="${INK}" stroke-width="3.2" fill="none"`);
    mouth = `<ellipse cx="0" cy="40" rx="7.5" ry="9.5" fill="${INK}" stroke="${BASE.lip}" stroke-width="2.4"/>`;
  } else if (emotion === 'questioning') {
    brows = path('M -35 -9 Q -26 -12 -17 -9 M 16 -12 Q 26 -18 36 -11', `stroke="${INK}" stroke-width="3.2"`);
    mouth = path('M -8 35 Q 0 33 8 35 Q 9 45 0 46 Q -9 45 -8 35 Z', `fill="${INK}" stroke="${BASE.lip}" stroke-width="2.0"`);
  }

  const cheeks = `<ellipse cx="-36" cy="27" rx="7" ry="3.2" fill="${BASE.blush}"/><ellipse cx="36" cy="27" rx="7" ry="3.2" fill="${BASE.blush}"/>`;

  // Signature round glasses OR full Cyclops ruby-quartz visor (for cyclops-classic / cyclops-revolutionary)
  const glareOpacity = lensFlash ? '0.78' : '0.45';
  let glasses = '';
  if (suit.hasCyclopsVisor === 'gold') {
    glasses = group(`${prefix}-cyclops-visor-gold`,
      // Side temple control housings
      `<rect x="-56" y="-5" width="9" height="17" rx="3" fill="${suit.accentGoldShadow}" stroke="${INK}" stroke-width="3.0"/>`
      + `<rect x="47" y="-5" width="9" height="17" rx="3" fill="${suit.accentGoldShadow}" stroke="${INK}" stroke-width="3.0"/>`
      + `<circle cx="51.5" cy="3.5" r="2.6" fill="#FF2438" stroke="none"/>`
      // Main curved metallic gold visor body with nose bridge arch
      + path('M -52 -6 Q 0 -17 52 -6 L 48 16 Q 24 20 8 15 Q 0 11 -8 15 Q -24 20 -48 16 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="3.6"`)
      // Lower cel-shaded bevel
      + path('M -47 10 Q -24 14 -8 10 Q 0 7 8 10 Q 24 14 47 10 L 46 15 Q 24 19 8 14 Q 0 10 -8 14 Q -24 19 -46 15 Z', `fill="${suit.accentGoldShadow}" stroke="none"`)
      // Recessed ruby-quartz visor slot
      + path('M -44 -1 Q 0 -9 44 -1 L 42 8 Q 0 1 -42 8 Z', `fill="#8C0B18" stroke="${INK}" stroke-width="2.6"`)
      // Glowing ruby-red core beam band
      + path('M -41 1 Q 0 -6 41 1 L 40 6 Q 0 0 -40 6 Z', `fill="#FF2438" stroke="none"`)
      // Specular comic lens glare slashes
      + path('M -34 1 L -18 -2 M 8 -2 L 26 0', `stroke="#FFD6DA" stroke-width="2.8" stroke-linecap="round" opacity="${lensFlash ? '0.95' : '0.82'}"`)
      + (lensFlash
        ? path('M 50 -10 L 66 -18 M 54 2 L 70 0 M 50 14 L 66 20', `stroke="#FF2438" stroke-width="3.2" stroke-linecap="round"`)
        : '')
    );
  } else if (suit.hasCyclopsVisor === 'red') {
    glasses = group(`${prefix}-cyclops-visor-red`,
      // Crimson side temple housings
      `<rect x="-56" y="-5" width="8" height="17" rx="3" fill="#D9232E" stroke="${INK}" stroke-width="2.8"/>`
      + `<rect x="48" y="-5" width="8" height="17" rx="3" fill="#D9232E" stroke="${INK}" stroke-width="2.8"/>`
      // Sleek matte-black wrap-around visor housing
      + path('M -52 -7 Q 0 -18 52 -7 L 48 16 Q 22 20 8 15 Q 0 11 -8 15 Q -22 20 -48 16 Z', `fill="#1C2029" stroke="${INK}" stroke-width="3.6"`)
      // Top metallic slate highlight
      + path('M -48 -5 Q 0 -15 48 -5 L 46 -1 Q 0 -10 -46 -1 Z', `fill="#3A4254" stroke="none"`)
      // Recessed ruby slit + iconic Revolutionary red X-visor glow
      + path('M -44 0 Q 0 -7 44 0 L 42 7 Q 0 1 -42 7 Z', `fill="#B81422" stroke="${INK}" stroke-width="2.2"`)
      + path('M -19 -9 L 19 12 M 19 -9 L -19 12', `stroke="#FF2438" stroke-width="5.6" stroke-linecap="round"`)
      + path('M -15 -7 L 15 10 M 15 -7 L -15 10', `stroke="#FFD4D9" stroke-width="2.0" stroke-linecap="round"`)
      + (lensFlash
        ? path('M 50 -10 L 66 -18 M 54 2 L 70 0 M 50 14 L 66 20', `stroke="#FF2438" stroke-width="3.2" stroke-linecap="round"`)
        : '')
    );
  } else if (suit.hasWolverineMask) {
    // Iconic Classic Wolverine Yellow-and-Black Cowl Mask with bold swept-up black wing-fins & white comic eye slits!
    glasses = group(`${prefix}-wolverine-mask`,
      // Yellow upper mask cowl wrapping over forehead & nose bridge (leaving lower face/mouth visible)
      path('M -55 -22 C -52 -56 -28 -68 0 -67 C 28 -68 52 -56 55 -22 L 53 16 Q 36 22 20 14 L 0 22 L -20 14 Q -36 22 -53 16 Z', `fill="#F2C029" stroke="${INK}" stroke-width="3.8"`)
      // Left & right iconic swept-up black Wolverine mask wing-fins
      + path('M -52 14 L -48 -14 L -82 -76 Q -56 -56 -24 -26 L -12 4 Q -30 16 -52 14 Z', `fill="#171A21" stroke="${INK}" stroke-width="3.8"`)
      + path('M 52 14 L 48 -14 L 82 -76 Q 56 -56 24 -26 L 12 4 Q 30 16 52 14 Z', `fill="#171A21" stroke="${INK}" stroke-width="3.8"`)
      // Subtle slate-blue comic highlight lines along the black wing-fins
      + path('M -46 -20 L -70 -62 M 46 -20 L 70 -62', `stroke="#3D4A60" stroke-width="2.8" stroke-linecap="round"`)
      // Sharp glowing white comic superhero eye slits inside the black wing patches
      + path('M -42 -2 L -18 5 L -22 12 L -44 6 Z', `fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"`)
      + path('M 42 -2 L 18 5 L 22 12 L 44 6 Z', `fill="#FFFFFF" stroke="${INK}" stroke-width="2.2"`)
    );
  } else {
    glasses = group(`${prefix}-glasses`,
      // Subtle lens tint + comic diagonal shine
      `<circle cx="-26" cy="4" r="22.5" fill="#EAF4FF" fill-opacity="0.16" stroke="${BASE.glasses}" stroke-width="3.4"/>`
      + `<circle cx="26" cy="4" r="22.5" fill="#EAF4FF" fill-opacity="0.16" stroke="${BASE.glasses}" stroke-width="3.4"/>`
      + path('M -38 -8 L -28 -14 M 14 -8 L 24 -14', `stroke="${BASE.lensGlare}" stroke-width="3.2" opacity="${glareOpacity}"`)
      + path('M -3.5 1 Q 0 -3 3.5 1 M -48 -5 L -58 -10 M 48 -5 L 58 -10', `stroke="${BASE.glasses}" stroke-width="3.4" fill="none"`)
      + (lensFlash
        ? path('M 48 -14 L 62 -22 M 52 -4 L 66 -6', `stroke="${suit.accentGold}" stroke-width="3.0"`)
        : '')
    );
  }

  // Superhero tiara / headband accent on fringe (Cosmic Hero only; Wolverine mask renders full cowl + fins above!)
  const tiara = suit.id === 'cosmic-hero'
    ? path('M -24 -42 L 0 -54 L 24 -42 L 16 -34 L 0 -41 L -16 -34 Z', `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.8"`)
    : '';

  const faceFeatures = featureShiftX
    ? `<g transform="translate(${featureShiftX} 0)">${cheeks + eyes + brows + mouth + glasses}</g>`
    : (cheeks + eyes + brows + mouth + glasses);

  return group(`${prefix}-face`,
    skin + jawShadow + (featureShiftX ? '' : cheeks + eyes + brows + mouth) + fringe + tiara + sideHair + (featureShiftX ? faceFeatures : glasses)
  );
}

function drawProp(prop, suit, prefix) {
  if (!prop || prop === 'lens-flash') return '';

  if (prop === 'reading-v-book') {
    // PHYSICALLY ACCURATE READING PERSPECTIVE:
    // Book is open in a ~115° V-angle facing TOWARD ANITA (away from camera), tilted ~35° upward.
    // Camera sees:
    // 1. Thick white fanned page-block peeking out along the TOP V-opening
    // 2. Left & right outer/back covers angled toward center
    // 3. Vertical center SPINE with gold bands facing the viewer
    const cx = 210;
    const cy = 278;
    return group(`${prefix}-prop-reading-book`,
      // Top white page block wedge (visible above covers because book is tilted toward reader's face)
      path(
        `M ${cx - 52} ${cy - 24} Q ${cx - 26} ${cy - 22} ${cx} ${cy - 10} Q ${cx + 26} ${cy - 22} ${cx + 52} ${cy - 24} L ${cx + 55} ${cy - 16} L ${cx} ${cy - 2} L ${cx - 55} ${cy - 16} Z`,
        `fill="#FFFDF6" stroke="${INK}" stroke-width="3.4"`,
      )
      // Subtle page-layer lines in the top white page fan
      + path(
        `M ${cx - 46} ${cy - 19} Q ${cx - 23} ${cy - 17} ${cx - 2} ${cy - 6} M ${cx + 46} ${cy - 19} Q ${cx + 23} ${cy - 17} ${cx + 2} ${cy - 6}`,
        `stroke="${INK}" stroke-width="1.8" fill="none" opacity="0.55"`,
      )
      // Left outer hardcover board (angled into center spine)
      + path(
        `M ${cx - 55} ${cy - 16} L ${cx - 6} ${cy - 2} V ${cy + 38} L ${cx - 51} ${cy + 24} Z`,
        `fill="${suit.bookLight}" stroke="${INK}" stroke-width="3.8"`,
      )
      // Embossed decorative frame on front/left outer cover
      + path(
        `M ${cx - 45} ${cy - 7} L ${cx - 14} ${cy + 2} V ${cy + 28} L ${cx - 43} ${cy + 19} Z`,
        `fill="none" stroke="${suit.accentGold}" stroke-width="2.4"`,
      )
      // Right outer hardcover board (slightly darker cel-shaded plane)
      + path(
        `M ${cx + 6} ${cy - 2} L ${cx + 55} ${cy - 16} L ${cx + 51} ${cy + 24} L ${cx + 6} ${cy + 38} Z`,
        `fill="${suit.bookMid}" stroke="${INK}" stroke-width="3.8"`,
      )
      // Back-cover comic issue box detail on right outer board
      + path(
        `M ${cx + 16} ${cy + 6} L ${cx + 42} ${cy - 1} L ${cx + 40} ${cy + 18} L ${cx + 16} ${cy + 25} Z`,
        `fill="#FFFDF6" stroke="${INK}" stroke-width="2.2"`,
      )
      // Center vertical SPINE facing viewer directly
      + `<rect x="${cx - 6}" y="${cy - 3}" width="12" height="42" rx="2" fill="${suit.bookDark}" stroke="${INK}" stroke-width="3.6"/>`
      + path(`M ${cx - 6} ${cy + 6} H ${cx + 6} M ${cx - 6} ${cy + 28} H ${cx + 6}`, `stroke="${suit.accentGold}" stroke-width="3.0"`)
      // Bookmark ribbon hanging below spine
      + path(`M ${cx} ${cy + 39} L ${cx - 6} ${cy + 54} L ${cx} ${cy + 50} L ${cx + 6} ${cy + 54} Z`, `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.6"`)
    );
  }

  if (prop === 'open-3q-book-left') {
    // PHYSICALLY ACCURATE CITING/SHOWING PERSPECTIVE:
    // Anita turns the open book in 3/4 view toward the viewer to point at a comic panel,
    // while her upturned left palm cradles the bottom spine from underneath!
    // Left page is foreshortened narrower (34px), right page is wider (48px), tilted -6°.
    return group(`${prefix}-prop-3q-comic`,
      `<g transform="translate(166 264) rotate(-6)">`
      // Rigid hardcover backing board + bottom thickness
      + path('M -38 -22 L 0 -17 L 50 -24 L 48 26 L 0 31 L -40 24 Z', `fill="${suit.bookMid}" stroke="${INK}" stroke-width="3.8"`)
      // Open white pages (left foreshortened page + right wide page)
      + path('M -34 -26 Q -17 -29 0 -21 Q 24 -31 46 -28 L 44 19 Q 22 16 0 25 Q -17 17 -36 18 Z', `fill="#FFFDF6" stroke="${INK}" stroke-width="3.4"`)
      // Bottom page-stack thickness resting on upturned palm
      + path('M -36 18 Q -17 17 0 25 Q 22 16 44 19 L 44 24 Q 22 21 0 29 Q -17 22 -36 23 Z', `fill="#E5DEC9" stroke="${INK}" stroke-width="2.4"`)
      // Center crease
      + path('M 0 -21 V 25', `stroke="${INK}" stroke-width="2.6"`)
      // Real comic panel grid boxes on left & right pages!
      + path('M -28 -16 L -6 -14 L -6 -2 L -29 -3 Z M -29 2 L -6 3 L -6 13 L -30 12 Z', `fill="#DCE6F2" stroke="${INK}" stroke-width="1.8"`)
      + path('M 7 -17 L 37 -20 L 37 -5 L 7 -3 Z', `fill="${suit.accentGold}" fill-opacity="0.45" stroke="${INK}" stroke-width="2.0"`)
      + path('M 7 2 L 21 1 L 21 14 L 7 15 Z M 25 1 L 36 0 L 36 13 L 25 14 Z', `fill="#DCE6F2" stroke="${INK}" stroke-width="1.8"`)
      + '</g>'
    );
  }

  if (prop === 'tucked-vertical-book') {
    // PHYSICALLY ACCURATE SIDE-TUCKED BOOK ("kẹp sách ở sườn"):
    // Book is CLOSED and VERTICAL (standing upright ~82px tall along her left ribcage/hip),
    // with its flat covers pressed parallel to her sagittal/side plane!
    // Therefore the viewer sees:
    // 1. Narrow vertical SPINE facing forward (13px wide x 80px tall)
    // 2. Foreshortened outer cover receding slightly left-back (18px wide)
    // 3. White page-block strip at the top between the front & back covers
    return group(`${prefix}-prop-tucked-book`,
      `<g transform="translate(166 268) rotate(-5)">`
      // Foreshortened outer cover plane (pressed between ribcage and inner arm)
      + path('M -6 -38 L -24 -44 L -24 34 L -6 40 Z', `fill="${suit.bookLight}" stroke="${INK}" stroke-width="3.6"`)
      // Top white page-block thickness between front and back boards
      + path('M -24 -44 L -12 -47 L 7 -41 L -6 -38 Z', `fill="#FFFDF6" stroke="${INK}" stroke-width="3.0"`)
      // Back cover inner edge sliver
      + path('M -12 -47 L 7 -41 V 38 L 4 39', `fill="none" stroke="${INK}" stroke-width="3.0"`)
      // Vertical SPINE facing straight forward toward viewer
      + `<rect x="-6" y="-38" width="13" height="78" rx="2" fill="${suit.bookDark}" stroke="${INK}" stroke-width="3.6"/>`
      // Gold spine ribs on vertical spine
      + path('M -6 -24 H 7 M -6 -10 H 7 M -6 18 H 7 M -6 28 H 7', `stroke="${suit.accentGold}" stroke-width="3.0"`)
      + '</g>'
    );
  }

  if (prop === 'energy-orb-right') {
    const ox = 344;
    const oy = 172;
    return group(`${prefix}-prop-orb`,
      `<circle cx="${ox}" cy="${oy}" r="28" fill="${suit.energyMain}" fill-opacity="0.32" stroke="${suit.energyMain}" stroke-width="3.0" stroke-dasharray="8 6"/>`
      + `<circle cx="${ox}" cy="${oy}" r="19" fill="${suit.energyMain}" stroke="${INK}" stroke-width="3.6"/>`
      + `<circle cx="${ox - 4}" cy="${oy - 4}" r="9" fill="${suit.energyCore}" stroke="none"/>`
      + `<circle cx="${ox - 28}" cy="${oy - 16}" r="4.5" fill="${INK}"/>`
      + `<circle cx="${ox + 26}" cy="${oy - 20}" r="5.5" fill="${INK}"/>`
      + `<circle cx="${ox + 31}" cy="${oy + 10}" r="4" fill="${INK}"/>`
      + `<circle cx="${ox - 24}" cy="${oy + 18}" r="3.8" fill="${INK}"/>`
    );
  }

  if (prop === 'command-energy') {
    const ox = 352;
    const oy = 148;
    return group(`${prefix}-prop-command`,
      `<circle cx="${ox}" cy="${oy}" r="30" fill="${suit.energyMain}" fill-opacity="0.28" stroke="${suit.energyMain}" stroke-width="3.4"/>`
      + path(`M ${ox} ${oy - 24} L ${ox + 18} ${oy} L ${ox} ${oy + 24} L ${ox - 18} ${oy} Z`, `fill="${suit.energyCore}" fill-opacity="0.72" stroke="${INK}" stroke-width="2.4"`)
      + `<circle cx="${ox}" cy="${oy}" r="7" fill="#FFFFFF" stroke="none"/>`,
    );
  }

  if (prop === 'dual-mandala') {
    const mandala = (cx, cy) =>
      `<circle cx="${cx}" cy="${cy}" r="30" fill="${suit.energyMain}" fill-opacity="0.24" stroke="${suit.energyMain}" stroke-width="3.4"/>`
      + `<circle cx="${cx}" cy="${cy}" r="20" fill="none" stroke="${suit.energyCore}" stroke-width="2.2" stroke-dasharray="6 4"/>`
      + path(`M ${cx} ${cy - 24} L ${cx + 22} ${cy} L ${cx} ${cy + 24} L ${cx - 22} ${cy} Z`, `fill="none" stroke="${suit.energyMain}" stroke-width="2.4"`)
      + `<circle cx="${cx}" cy="${cy}" r="6" fill="${suit.energyCore}" stroke="none"/>`;
    return group(`${prefix}-prop-dual-mandala`, mandala(74, 200) + mandala(346, 200));
  }

  if (prop === 'repulsor-blast') {
    const ox = 362;
    const oy = 194;
    return group(`${prefix}-prop-repulsor`,
      `<circle cx="${ox}" cy="${oy}" r="22" fill="${suit.energyMain}" fill-opacity="0.35" stroke="${suit.energyMain}" stroke-width="3.4"/>`
      + `<circle cx="${ox}" cy="${oy}" r="12" fill="${suit.energyCore}" stroke="${INK}" stroke-width="2.2"/>`
      + path(`M ${ox + 15} ${oy - 13} L ${ox + 32} ${oy - 22} M ${ox + 17} ${oy} H ${ox + 35} M ${ox + 15} ${oy + 13} L ${ox + 32} ${oy + 22}`, `stroke="${suit.energyMain}" stroke-width="4.0"`),
    );
  }

  if (prop === 'force-shield') {
    return group(`${prefix}-prop-shield`,
      path('M 134 228 Q 210 198 286 228 Q 302 278 278 326 Q 210 348 142 326 Q 118 278 134 228 Z',
        `fill="${suit.energyMain}" fill-opacity="0.22" stroke="${suit.energyMain}" stroke-width="4.2"`)
      + path('M 150 242 Q 210 218 270 242', `fill="none" stroke="${suit.energyCore}" stroke-width="3.0" opacity="0.85"`),
    );
  }

  return '';
}

function assembleCharacterCore(pose, suit, prefix, halfBody = false) {
  const [leftFront, rightFront] = pose.armsFront;

  // Special physical layering:
  // 1. For reading-comic ('between-arms'): arms come down outside, book sits at chest, AND gripping fingers wrap OVER the book covers!
  // 2. For citing-comic ('leftHandOverProp'): left arm is behind the tilted book, while upturned left palm/fingers cradle the bottom cover OVER the bottom edge!
  // 3. For holding-tome ('tucked-vertical-book'): Torso -> Vertical Book against side -> Left Arm OUTSIDE clamping book + hand cupping bottom!
  const splitGripHands = pose.propLayer === 'between-arms';
  const splitCradleHand = Boolean(pose.leftHandOverProp);

  const leftArmBody = drawComicArm(pose.leftArm, pose.leftHandMode, suit, `${prefix}-left-arm`, !(splitGripHands || splitCradleHand));
  const rightArmBody = drawComicArm(pose.rightArm, pose.rightHandMode, suit, `${prefix}-right-arm`, !splitGripHands);

  const lAngle = (Math.atan2(pose.leftArm.w[1] - pose.leftArm.e[1], pose.leftArm.w[0] - pose.leftArm.e[0]) * 180 / Math.PI).toFixed(1);
  const rAngle = (Math.atan2(pose.rightArm.w[1] - pose.rightArm.e[1], pose.rightArm.w[0] - pose.rightArm.e[0]) * 180 / Math.PI).toFixed(1);

  const overPropHands = (splitGripHands || splitCradleHand
    ? drawHandOnly(pose.leftArm.w[0], pose.leftArm.w[1], lAngle, pose.leftHandMode, suit)
    : '')
    + (splitGripHands
      ? drawHandOnly(pose.rightArm.w[0], pose.rightArm.w[1], rAngle, pose.rightHandMode, suit)
      : '');

  const backArms = (leftFront ? '' : leftArmBody) + (rightFront ? '' : rightArmBody);
  const propSvg = drawProp(pose.prop, suit, prefix);

  // If arms are 'between-arms' (reading V-book), draw arm sleeves BEFORE book, then book, then fingers clasping outer covers!
  // Otherwise (like tucked-vertical-book), draw book against ribcage FIRST, then front arm clamping OUTSIDE the book!
  const frontLayer = splitGripHands
    ? (leftArmBody + rightArmBody + propSvg + overPropHands)
    : (propSvg + overPropHands + (leftFront ? leftArmBody : '') + (rightFront ? rightArmBody : ''));

  return drawCapeBack(suit, prefix, halfBody)
    + `<g transform="translate(210 130)">${drawHairBack(prefix)}</g>`
    + backArms
    + drawTorsoAndLegs(suit, prefix, halfBody, pose.stance || 'neutral')
    + `<g transform="translate(210 130)">${drawComicFace(pose.emotion, suit, prefix, pose.prop === 'lens-flash')}</g>`
    + frontLayer;
}

function toSolidSilhouette(markup, color, strokeWidth) {
  return markup
    .replace(/\s+id="[^"]*"/g, '')
    .replace(/\s+opacity="[^"]*"/g, '')
    .replace(/\s+fill-opacity="[^"]*"/g, '')
    .replace(/\s+stroke-dasharray="[^"]*"/g, '')
    .replace(/fill="none"/g, '__OPEN_FILL__')
    .replace(/fill="[^"]*"/g, `fill="${color}"`)
    .replace(/__OPEN_FILL__/g, 'fill="none"')
    .replace(/stroke="[^"]*"/g, `stroke="${color}"`)
    .replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
}

/**
 * Wraps the character in a high-contrast Die-Cut Comic Sticker Border
 * (drop shadow + bold #FFFDF7 cream-white contour) so she pops off ANY comic footage.
 */
function renderComicCharacter(pose, suit, prefix, halfBody = false, withBadge = false) {
  const core = assembleCharacterCore(pose, suit, prefix, halfBody);
  const shadowSil = toSolidSilhouette(core, INK, 22);
  const stickerSil = toSolidSilhouette(core, STICKER, 16);

  let badgeBackdrop = '';
  if (withBadge) {
    // Dynamic angled Marvel/DC comic corner panel with gold rim & halftone accents
    badgeBackdrop = group(`${prefix}-comic-badge`,
      path('M 54 64 L 366 44 L 382 358 L 38 358 Z', `fill="${INK}" transform="translate(8 10)" opacity="0.38"`)
      + path('M 54 64 L 366 44 L 382 358 L 38 358 Z', `fill="${suit.badgeBg1}" stroke="${STICKER}" stroke-width="12"`)
      + path('M 64 74 L 356 56 L 370 348 L 50 348 Z', `fill="${suit.badgeBg2}" stroke="${suit.badgeRim}" stroke-width="5"`)
      // Halftone / comic speed-line bursts in upper corners
      + path('M 68 110 L 148 64 M 66 135 L 184 62 M 354 115 L 270 58', `stroke="${suit.badgeRim}" stroke-width="2.5" opacity="0.35"`)
      + `<circle cx="92" cy="96" r="5" fill="${suit.badgeRim}" opacity="0.45"/>`
      + `<circle cx="112" cy="88" r="3.5" fill="${suit.badgeRim}" opacity="0.45"/>`
      + `<circle cx="332" cy="84" r="5" fill="${suit.badgeRim}" opacity="0.45"/>`
      + `<circle cx="312" cy="78" r="3.5" fill="${suit.badgeRim}" opacity="0.45"/>`
    );
  }

  // Solid drop shadow + 16px cream-white die-cut sticker border
  const dropShadow = `<g id="${prefix}-drop-shadow" transform="translate(6 8)" opacity="0.34" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">${shadowSil}</g>`;
  const stickerRim = `<g id="${prefix}-sticker-rim" stroke="${STICKER}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">${stickerSil}</g>`;

  return group(
    `${prefix}-root`,
    badgeBackdrop + dropShadow + stickerRim + `<g id="${prefix}-art" stroke-linecap="round" stroke-linejoin="round">${core}</g>`,
    `data-character="Anita" data-style="comic-${suit.id}" data-pose="${pose.id}"`,
  );
}

/**
 * Renders Anita leaning diagonally inward from the left screen edge (x = 0)
 * with transparent background (NO BG card) and crisp die-cut sticker rim.
 */
function renderPeekingCharacter(pose, suit, prefix) {
  const core = assembleCharacterCore(pose, suit, prefix, true);
  const shadowSil = toSolidSilhouette(core, INK, 22);
  const stickerSil = toSolidSilhouette(core, STICKER, 16);

  const dropShadow = `<g id="${prefix}-drop-shadow" transform="translate(6 8)" opacity="0.34" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">${shadowSil}</g>`;
  const stickerRim = `<g id="${prefix}-sticker-rim" stroke="${STICKER}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">${stickerSil}</g>`;
  const tilted = `<g transform="translate(-112 18) rotate(17 180 350)">${dropShadow + stickerRim}<g id="${prefix}-art" stroke-linecap="round" stroke-linejoin="round">${core}</g></g>`;

  return group(
    `${prefix}-root`,
    tilted,
    `data-character="Anita" data-style="comic-${suit.id}" data-pose="${pose.id}"`,
  );
}

function drawEdgeGrip(y, suit, prefix, thumbUp = false) {
  // Compact comic gloved fingertips wrapping cleanly around the vertical edge x = 0:
  // palm stays behind the edge (x <= 0), four rounded fingertips hug x = 0..+15,
  // with thumb tucked behind x = 0 (or subtle upper brace on lower right hand).
  let fingers = '';
  for (const [index, reach] of [13.0, 15.5, 14.5, 11.5].entries()) {
    const fy = y - 12.0 + index * 5.6;
    fingers += path(
      `M -2 ${fy} C 4 ${fy - 1.3} ${reach - 2.5} ${fy - 1.1} ${reach} ${fy + 1.1} `
      + `Q ${reach + 2.0} ${fy + 2.8} ${reach - 0.6} ${fy + 4.5} `
      + `L 1 ${fy + 4.9} Q -3 ${fy + 4.7} -2 ${fy} Z`,
      `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.2"`,
    )
      + path(`M 3.0 ${fy + 1.1} H ${reach - 3.0}`, `fill="none" stroke="#FFF3B1" stroke-width="1.3"`);
  }
  const thumbBrace = thumbUp
    ? path(`M -6 ${y - 13} Q 3 ${y - 18} 8 ${y - 12} Q 9 ${y - 8} 3 ${y - 8} L -4 ${y - 8} Z`,
      `fill="${suit.accentGold}" stroke="${INK}" stroke-width="2.2"`)
    : '';
  return group(prefix,
    // Palm heel pressed flat behind edge plane (x <= 0)
    path(`M -16 ${y - 13} Q -5 ${y - 17} 1 ${y - 10} L 1 ${y + 10} Q -6 ${y + 16} -16 ${y + 9} Z`,
      `fill="${suit.accentGoldShadow}" stroke="${INK}" stroke-width="3.0"`)
    + thumbBrace
    + fingers,
  );
}

function drawWallPeekCape(suit, prefix) {
  if (suit.noCape) return '';
  // Fitted back cloak tucked neatly behind x = 0 so no loose cape corner dangles into mid-frame.
  return group(`${prefix}-wall-cape`,
    path(
      'M 152 204 C 122 252 114 316 112 366 Q 162 376 226 364 C 234 318 248 258 262 214 Z',
      `fill="${suit.capeMid}" stroke="${INK}" stroke-width="4.0"`,
    )
    + (suit.hasHoodCollar
      ? path('M 146 218 C 134 186 154 164 210 164 C 266 164 278 186 266 216 Z', `fill="${suit.capeLight}" stroke="${INK}" stroke-width="3.8"`)
      : suit.hasHighArcaneCollar
        ? path('M 150 216 L 130 156 Q 170 168 210 168 Q 250 168 274 156 L 266 214 Z', `fill="${suit.capeLight}" stroke="${INK}" stroke-width="3.8"`)
        : ''),
  );
}

function renderWallPeekingCharacter(pose, suit, prefix) {
  // Body leans 28° with torso/belt tucked behind x = 0; neck & head crane cleanly
  // into frame between upper (y=138) and lower (y=348) grips with proper Z-order:
  // cape -> back hair -> back arm -> torso -> extended neck -> face -> front arm -> edge grips.
  const headXform = pose.state === 'face-panel'
    ? 'translate(272 154) rotate(-22)'
    : 'translate(268 156) rotate(-16)';
  const neckBridge = path('M 199 196 C 210 174 230 158 254 156 L 272 174 C 250 184 234 196 224 212 Z',
    `fill="${BASE.skinShadow}" stroke="${INK}" stroke-width="3.8"`);

  const rightHandMode = pose.action === 'point-in'
    ? 'point-up'
    : pose.action === 'arcane'
      ? 'palm-orb'
      : pose.action === 'wave'
        ? 'open-out'
        : pose.action === 'chin-think'
          ? 'chin-cup'
          : '';
  const body = drawWallPeekCape(suit, prefix)
    + `<g transform="${headXform}">${drawHairBack(`${prefix}-head`)}</g>`
    + drawComicArm(pose.leftArm, '', suit, `${prefix}-left-arm`, false)
    + drawTorsoAndLegs(suit, prefix, true)
    + neckBridge
    + `<g transform="${headXform}">${drawComicFace(pose.emotion, suit, prefix)}</g>`
    + drawComicArm(pose.rightArm, rightHandMode, suit, `${prefix}-right-arm`, pose.action !== 'grip');

  const waveLines = pose.action === 'wave'
    ? group(`${prefix}-wall-wave-arcs`,
      path('M 140 258 Q 152 272 146 288', `fill="none" stroke="${suit.accentGold}" stroke-width="3.4"`)
      + path('M 150 252 Q 164 270 156 292', `fill="none" stroke="${suit.accentGold}" stroke-width="2.6" opacity="0.85"`),
    )
    : '';

  const arcaneRing = pose.action === 'arcane'
    ? group(`${prefix}-wall-arcane`,
      `<circle cx="136" cy="306" r="24" fill="${suit.energyMain}" fill-opacity="0.28" stroke="${suit.energyMain}" stroke-width="3.6"/>`
      + `<circle cx="136" cy="306" r="15" fill="${suit.energyCore}" fill-opacity="0.72" stroke="${INK}" stroke-width="2.2"/>`
      + path('M 136 286 L 152 306 L 136 326 L 120 306 Z', `fill="none" stroke="${suit.energyMain}" stroke-width="2.4"`)
      + `<circle cx="136" cy="306" r="5" fill="#FFFFFF" stroke="none"/>`,
    )
    : '';

  const core = `<g id="${prefix}-leaning-body" transform="translate(${WALL_TX} ${WALL_TY}) rotate(28)">${body}</g>`
    + drawEdgeGrip(WALL_UPPER_GRIP_Y, suit, `${prefix}-upper-grip`, false)
    + (pose.action === 'grip' ? drawEdgeGrip(WALL_LOWER_GRIP_Y, suit, `${prefix}-lower-grip`, true) : arcaneRing + waveLines);

  const shadowSil = toSolidSilhouette(core, INK, 22);
  const stickerSil = toSolidSilhouette(core, STICKER, 16);
  return group(`${prefix}-root`,
    `<g id="${prefix}-drop-shadow" transform="translate(6 8)" opacity="0.34" stroke-linejoin="round">${shadowSil}</g>`
    + `<g id="${prefix}-sticker-rim" stroke-linejoin="round">${stickerSil}</g>`
    + `<g id="${prefix}-art" stroke-linecap="round" stroke-linejoin="round">${core}</g>`,
    `data-character="Anita" data-style="comic-${suit.id}" data-pose="${pose.id}" data-frame-edge-x="0" data-gaze="inward-right"`,
  );
}

function svg(width, height, viewBox, content, title) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" role="img" aria-label="${xml(title)}">\n<title>${xml(title)}</title>\n<metadata>Anita Marvel/DC Comic Superhero Narration Asset: 100% coordinate-authored vector SVG. Volumetric 1:1 arms, comic cel-shading, die-cut sticker outline. No generative AI models.</metadata>\n${content}\n</svg>\n`;
}

function text(x, y, value, size = 16, attrs = '') {
  return `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" fill="${INK}" ${attrs}>${xml(value)}</text>`;
}

function buildShowcaseSheet() {
  const W = 2400;
  const H = 1720;
  let content = `<rect width="${W}" height="${H}" fill="#F6F4EF"/>`;

  // Header banner
  content += `<rect x="48" y="36" width="${W - 96}" height="128" rx="16" fill="#141722"/>`;
  content += text(84, 78, 'GIẢI MÃ CÙNG ANITA · BỘ ASSET TỰ SỰ PHONG CÁCH MARVEL / DC COMICS (SIÊU ANH HÙNG)', 14, 'font-weight="700" letter-spacing="2" style="fill:#F4C542"');
  content += text(84, 122, 'Anita — Tạo hình Comic Volumetric · Giáp Siêu Anh Hùng · Viền Sticker & Khung Huy Hiệu Chống Chìm', 36, 'font-weight="700" style="fill:#FFFFFF"');
  content += text(84, 149, 'Dựng 100% bằng mã SVG toạ độ (không Gen AI) · Tỷ lệ bắp tay : cẳng tay = 1:1 (48px : 48px) · Nổi bật trên cả trang truyện tối và sáng', 15, 'style="fill:#B8C4D4"');

  // Row 1: Suit 1 (Doom Monarch — Latverian Armor & Emerald Cloak) across all 8 poses on dark comic backdrop
  const doomSuit = SUITS['doom-monarch'];
  content += text(64, 204, `BỘ 1 — ${doomSuit.name.toUpperCase()} · 8 DÁNG TỰ SỰ & ĐẠO CỤ (ĐẶT TRÊN NỀN TỐI MÔ PHỎNG VIDEO COMIC)`, 14, 'font-weight="700" letter-spacing="1.4"');
  for (const [index, pose] of POSES.slice(0, 8).entries()) {
    const cx = 188 + index * 288;
    // Simulated dark comic panel background card
    content += `<rect x="${cx - 130}" y="220" width="260" height="350" rx="14" fill="#161D1A" stroke="#2E8E58" stroke-width="2"/>`;
    content += `<path d="M ${cx - 120} 280 L ${cx + 120} 235 M ${cx - 120} 490 L ${cx + 120} 535" stroke="#235E3B" stroke-width="2" opacity="0.45"/>`;
    content += `<g transform="translate(${cx - 122} 226) scale(0.58)">${renderComicCharacter(pose, doomSuit, `sheet-doom-${pose.id}`, false, false)}</g>`;
    content += text(cx, 594, pose.label, 16, 'text-anchor="middle" font-weight="700"');
    content += text(cx, 615, pose.sub, 12, 'text-anchor="middle" style="fill:#5A606B"');
  }

  // Row 2: Suit 2 (Cosmic Hero — Blue/Red/Gold with "A" Emblem) Half-Body Comic Badges for PiP 16:9 Corner Overlays
  const heroSuit = SUITS['cosmic-hero'];
  content += text(64, 666, `BỘ 2 — ${heroSuit.name.toUpperCase()} · BÁN THÂN KÈM KHUNG HUY HIỆU COMIC (ĐẶT GÓC VIDEO 16:9 KHÔNG BAO GIỜ CHÌM)`, 14, 'font-weight="700" letter-spacing="1.4"');
  for (const [index, pose] of POSES.slice(0, 8).entries()) {
    const cx = 188 + index * 288;
    content += `<g transform="translate(${cx - 126} 682) scale(0.60)">${renderComicCharacter(pose, heroSuit, `sheet-hero-${pose.id}`, true, true)}</g>`;
    content += text(cx, 945, `badge-${pose.id}`, 15, 'text-anchor="middle" font-weight="700"');
    content += text(cx, 965, pose.label, 12, 'text-anchor="middle" style="fill:#5A606B"');
  }

  // Row 3: Suit 3 (Arcane Supreme — Sorcerer Supreme High Collar & Eye Amulet) + Full-Body Cosmic Hero comparison
  const arcaneSuit = SUITS['arcane-supreme'];
  content += text(64, 1018, `BỘ 3 — ${arcaneSuit.name.toUpperCase()} (HỢP BLOOD HUNT / DOCTOR STRANGE) & SO SÁNH 3 TRANG PHỤC SIÊU ANH HÙNG`, 14, 'font-weight="700" letter-spacing="1.4"');
  for (const [index, pose] of POSES.slice(0, 8).entries()) {
    const cx = 188 + index * 288;
    const useSuit = index < 5 ? arcaneSuit : heroSuit;
    const bgFill = index < 5 ? '#1D1528' : '#12203A';
    const bgStroke = index < 5 ? '#F5C648' : '#38D4FF';
    content += `<rect x="${cx - 130}" y="1036" width="260" height="350" rx="14" fill="${bgFill}" stroke="${bgStroke}" stroke-width="2"/>`;
    content += `<g transform="translate(${cx - 122} 1042) scale(0.58)">${renderComicCharacter(pose, useSuit, `sheet-row3-${pose.id}`, false, false)}</g>`;
    content += text(cx, 1410, `${pose.label} (${index < 5 ? 'Arcane' : 'Cosmic'})`, 15, 'text-anchor="middle" font-weight="700"');
    content += text(cx, 1431, useSuit.name, 12, 'text-anchor="middle" style="fill:#5A606B"');
  }

  // Footer summary box
  content += `<rect x="48" y="1470" width="${W - 96}" height="210" rx="14" fill="#FFFFFF" stroke="#D8D4CA" stroke-width="2"/>`;
  content += text(84, 1512, 'CẤU TRÚC THƯ MỤC & CÁCH DÙNG TRONG DỰNG VIDEO (1920×1080 / 30fps):', 16, 'font-weight="700"');
  content += text(84, 1546, '1. poses/<suit>-<pose>.{svg,png} (1260×1680, nền trong + viền sticker trắng 16px): Dùng khi đặt toàn thân Anita đứng cạnh panel truyện lớn.', 15);
  content += text(84, 1578, '2. busts/<suit>-bust-<pose>.{svg,png} (1140×1140, nền trong + viền sticker trắng): Dùng khi đặt bán thân Anita sát mép dưới khung hình 16:9.', 15);
  content += text(84, 1610, '3. badges/<suit>-badge-<pose>.{svg,png} (1140×1140, khung huy hiệu comic): Đặt góc trái/phải màn hình khi nền truyện phía sau quá nhiều chi tiết.', 15);
  content += text(84, 1646, '4. Kiểm toán tỷ lệ giải phẫu tự động: Bắp tay = 47–49 đơn vị · Cẳng tay = 45–49 đơn vị (tỷ lệ 1:1 chuẩn comic, không còn lỗi tay dài/ngắn).', 15, 'font-weight="700" style="fill:#1F6B41"');

  return svg(W, H, `0 0 ${W} ${H}`, content, 'Anita — Bảng tổng hợp Asset Siêu Anh Hùng Marvel/DC Comics');
}

await mkdir(join(OUT, 'poses'), { recursive: true });
await mkdir(join(OUT, 'busts'), { recursive: true });
await mkdir(join(OUT, 'badges'), { recursive: true });
await mkdir(join(OUT, 'peeks'), { recursive: true });

let svgCount = 0;
let pngCount = 0;

async function save(relative, content, hasText = false) {
  await writeFile(join(OUT, `${relative}.svg`), content, 'utf8');
  svgCount++;
  if (Resvg) {
    const rendered = new Resvg(content, { font: { loadSystemFonts: hasText, defaultFontFamily: 'Arial' } }).render();
    await writeFile(join(OUT, `${relative}.png`), rendered.asPng());
    pngCount++;
  }
}

for (const suit of Object.values(SUITS)) {
  if (onlySuits && !onlySuits.has(suit.id)) continue;
  for (const pose of POSES) {
    // 1. Full-body with die-cut sticker border
    await save(
      `poses/${suit.id}-${pose.id}`,
      svg(1260, 1680, '0 0 420 560', renderComicCharacter(pose, suit, `pose-${suit.id}-${pose.id}`, false, false), `Anita (${suit.name}) — ${pose.label}`),
    );
    // 2. Half-body transparent with die-cut sticker border
    await save(
      `busts/${suit.id}-bust-${pose.id}`,
      svg(1140, 1140, '20 10 380 380', renderComicCharacter(pose, suit, `bust-${suit.id}-${pose.id}`, true, false), `Anita bán thân (${suit.name}) — ${pose.label}`),
    );
    // 3. Half-body with Marvel/DC Comic Corner Shield Badge (maximum pop over busy comic footage)
    await save(
      `badges/${suit.id}-badge-${pose.id}`,
      svg(1140, 1140, '20 10 380 380', renderComicCharacter(pose, suit, `badge-${suit.id}-${pose.id}`, true, true), `Anita huy hiệu comic (${suit.name}) — ${pose.label}`),
    );
  }
  // 4. Side-edge peeking sticker with transparent background (no BG card)
  await save(
    `peeks/${suit.id}-peek-left`,
    svg(1080, 1260, '0 0 360 420', renderPeekingCharacter(PEEK_POSE, suit, `peek-${suit.id}`), `Anita ngó từ mép trái (${suit.name})`),
  );
  for (const pose of WALL_PEEK_POSES) {
    await save(
      `peeks/${suit.id}-${pose.id}`,
      svg(1380, 1380, '-220 0 460 460', renderWallPeekingCharacter(pose, suit, `wall-${suit.id}-${pose.state}`),
        `Anita bám mép trái, nhìn vào video (${suit.name}) — ${pose.label}`),
    );
  }
}

await save('anita-comic-superhero-sheet', buildShowcaseSheet(), true);

// Auto-generate ASSET-CATALOG.md for instant lookup of every suit, standing pose (with legs), and wall-peek path.
function buildAssetCatalogMarkdown() {
  const outPosix = OUT.replace(/\\/g, '/');
  const suitList = Object.values(SUITS);
  const lines = [
    '# Danh mục Asset Anita Comic Superhero',
    '',
    `- **Thư mục gốc:** \`${outPosix}\``,
    `- **Tổng số file:** \`${suitList.length}\` trang phục × (\`${POSES.length}\` pose đứng toàn thân × 3 định dạng + \`1\` peek nghiêng + \`${WALL_PEEK_POSES.length}\` pose bám tường ngó vào) = **${svgCount} SVG + ${pngCount} PNG**`,
    '- **Quy ước tên file:**',
    '  - Đứng toàn thân **có chân** (`1260×1680`, nền trong suốt, viền die-cut): `poses/<suit>-<pose>.png`',
    '  - Bám mép tường ngó vào (`1380×1380`, nền trong suốt, mép tường tại `x = 0`): `peeks/<suit>-wall-peek-<state>.png`',
    '  - Bán thân (`1140×1140`): `busts/<suit>-bust-<pose>.png`',
    '  - Huy hiệu góc (`1140×1140`): `badges/<suit>-badge-<pose>.png`',
    '',
    '---',
    '',
    `## 1. Danh sách ${suitList.length} trang phục (\`<suit>\`)`,
    '',
    '| Suit ID | Tên trang phục | Áo choàng |',
    '| :--- | :--- | :---: |',
    ...suitList.map(s => `| \`${s.id}\` | ${s.name} | ${s.noCape ? 'Không' : 'Có'} |`),
    '',
    '---',
    '',
    `## 2. Bộ pose bám tường ngó vào (${WALL_PEEK_POSES.length} pose + 1 peek nghiêng)`,
    '',
    '| Pose ID | Mô tả hành động | Đường dẫn mẫu (`doom-monarch`) |',
    '| :--- | :--- | :--- |',
    ...WALL_PEEK_POSES.map(p => `| \`${p.id}\` | ${p.label} | [peeks/doom-monarch-${p.id}.png](file:///${outPosix}/peeks/doom-monarch-${p.id}.png) |`),
    `| \`peek-left\` | ${PEEK_POSE.label} | [peeks/doom-monarch-peek-left.png](file:///${outPosix}/peeks/doom-monarch-peek-left.png) |`,
    '',
    '---',
    '',
    `## 3. Bộ pose đứng toàn thân có chân (${POSES.length} pose)`,
    '',
    '| Pose ID | Dáng chân | Mô tả | Đường dẫn mẫu (`doom-monarch`) |',
    '| :--- | :--- | :--- | :--- |',
    ...POSES.map(p => `| \`${p.id}\` | \`${p.stance || 'neutral'}\` | **${p.label}** — ${p.sub} | [poses/doom-monarch-${p.id}.png](file:///${outPosix}/poses/doom-monarch-${p.id}.png) |`),
    '',
    '---',
    '',
    '## 4. Tra cứu nhanh đường dẫn đầy đủ theo từng trang phục (PNG)',
    '',
  ];

  for (const s of suitList) {
    lines.push(`### ${s.name} (\`${s.id}\`)`);
    lines.push('');
    lines.push('**Ngó từ mép tường (`peeks/`):**');
    for (const wp of WALL_PEEK_POSES) {
      lines.push(`- \`${wp.id}\` (${wp.label}): [peeks/${s.id}-${wp.id}.png](file:///${outPosix}/peeks/${s.id}-${wp.id}.png)`);
    }
    lines.push(`- \`peek-left\` (${PEEK_POSE.label}): [peeks/${s.id}-peek-left.png](file:///${outPosix}/peeks/${s.id}-peek-left.png)`);
    lines.push('');
    lines.push('**Đứng toàn thân có chân (`poses/`):**');
    for (const p of POSES) {
      lines.push(`- \`${p.id}\` (${p.label}): [poses/${s.id}-${p.id}.png](file:///${outPosix}/poses/${s.id}-${p.id}.png)`);
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

await writeFile(join(OUT, 'ASSET-CATALOG.md'), buildAssetCatalogMarkdown(), 'utf8');

console.log(`Drew Anita Comic Superhero Pack: ${Object.keys(SUITS).length} suits x (${POSES.length} poses x 3 + 1 peek + ${WALL_PEEK_POSES.length} wall peeks) + 1 sheet = ${svgCount} SVG${svgOnly ? '' : ` + ${pngCount} PNG`}.`);
console.log(`Catalog: ${join(OUT, 'ASSET-CATALOG.md')}`);
console.log(`Output: ${OUT}`);
