#!/usr/bin/env node
/**
 * Anita: finalized coordinate-drawn female character in the approved A treatment.
 * The user photo is a visual brief only: honey-blonde long hair, soft fringe,
 * dark round glasses, a dark high-neck top. It is not embedded or auto-traced.
 * No image model, downloaded character art, randomness, or runtime network use.
 *
 * Run: npm ci && npm run draw
 * SVG without installing a rasterizer: node draw-anita.mjs --svg-only
 * Edit COLOR, hairBack(), face(), and POSES to change the actual vector drawing.
 * Canonical drawing rules: QUY-TAC-VE-ANITA.md. Keep approved geometry unchanged.
 * resvg-js only converts the authored SVG geometry to PNG.
 * Named SVG groups are editable parts, not a completed animation rig.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const args = process.argv.slice(2);
if (args.some(arg => arg !== '--svg-only')) {
  console.error('Usage: node draw-anita.mjs [--svg-only]');
  process.exit(1);
}
const svgOnly = args.includes('--svg-only');
const Resvg = svgOnly ? null : (await import('@resvg/resvg-js')).Resvg;
const OUT = process.env.YT_OUTPUT_DIR || fileURLToPath(new URL('../output/anita-a/', import.meta.url));
const STROKE = 3.8;
const COLOR = {
  ink: '#292A2C',
  hair: '#DDB46D',
  hairLight: '#E9C783',
  hairLine: '#AF8247',
  skin: '#F4DACE',
  blush: '#E9B7AF',
  lip: '#A86B73',
  top: '#34343B',
  skirt: '#777080',
  boot: '#45434A',
  paper: '#FFFFFF',
  muted: '#747277',
  divider: '#E4E0DB',
};
const EXPRESSIONS = [
  { id: 'neutral', label: 'Bình thường' },
  { id: 'happy', label: 'Vui' },
  { id: 'surprised', label: 'Ngạc nhiên' },
  { id: 'sad', label: 'Buồn' },
  { id: 'angry', label: 'Giận' },
  { id: 'speaking', label: 'Đang kể chuyện' },
];
const POSES = [
  {
    id: 'neutral', label: 'Dáng chuẩn', emotion: 'neutral',
    leftArm: 'M 110 217 L 99 286', rightArm: 'M 180 217 L 191 286',
    leftHand: [99, 286, 0], rightHand: [191, 286, 0],
    leftLeg: 'M 130 291 L 124 390', rightLeg: 'M 160 291 L 166 390',
  },
  {
    id: 'explaining', label: 'Kể chuyện', emotion: 'speaking',
    leftArm: 'M 110 217 L 99 286', rightArm: 'M 180 217 L 210 234 L 235 208',
    leftHand: [99, 286, 0], rightHand: [235, 208, -120],
    leftLeg: 'M 130 291 L 124 390', rightLeg: 'M 160 291 L 166 390',
  },
  {
    id: 'waving', label: 'Chào khán giả', emotion: 'happy',
    leftArm: 'M 110 217 L 99 286', rightArm: 'M 180 217 L 216 196 L 226 155',
    leftHand: [99, 286, 0], rightHand: [226, 155, 180],
    leftLeg: 'M 130 291 L 124 390', rightLeg: 'M 160 291 L 166 390',
  },
];
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const path = (d, attrs = '') => `<path d="${d}" ${attrs}/>`;
const group = (id, content, attrs = '') => `<g id="${id}" ${attrs}>${content}</g>`;
const outline = content => `<g stroke="${COLOR.ink}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round" fill="none">${content}</g>`;

function hairBack(prefix) {
  const shape = path('M -65 -13 C -71 -52 -43 -76 -3 -75 C 39 -79 71 -52 69 -10 C 70 19 62 40 68 67 Q 77 99 61 121 L 47 110 L 29 119 Q 34 82 35 40 H -35 Q -35 84 -29 119 Q -52 121 -68 107 Q -60 96 -68 73 C -77 42 -72 16 -65 -13 Z');
  const strands = path('M -55 -24 C -65 24 -49 60 -52 95 M 55 -20 C 64 20 51 64 58 100', `stroke="${COLOR.hairLine}" stroke-width="1.6" fill="none"`);
  return group(`${prefix}-hair-back`, shape + strands, `fill="${COLOR.hair}"`);
}

function glasses(prefix) {
  const frames = '<circle cx="-26" cy="4" r="22"/><circle cx="26" cy="4" r="22"/>'
    + path('M -4 1 Q 0 -3 4 1 M -48 -5 L -57 -10 M 48 -5 L 57 -10');
  return group(`${prefix}-glasses`, frames, 'stroke-width="2.4" fill="none"');
}

function face(emotion, prefix) {
  const skin = path('M -53 -15 C -52 -47 -31 -61 0 -60 C 31 -61 52 -47 53 -15 L 51 16 Q 45 51 0 59 Q -45 51 -51 16 Z');
  const fringe = path('M -65 -13 C -71 -52 -43 -76 -3 -75 C 39 -79 71 -52 69 -10 L 57 -15 Q 49 -22 39 -18 Q 29 -17 22 -22 Q 11 -18 3 -22 Q -8 -18 -17 -22 Q -29 -19 -37 -23 Q -47 -17 -58 -12 Z');
  const sideHair = path('M -57 -23 Q -62 10 -54 37 Q -49 61 -53 86 Q -55 102 -45 110 Q -64 106 -66 88 Q -70 58 -66 30 L -66 -18 Z')
    + path('M 56 -25 Q 61 4 54 31 Q 48 58 53 84 Q 59 105 47 114 Q 67 108 67 87 Q 69 57 66 29 L 65 -19 Z');
  let eyes;
  let brows = '';
  let mouth;
  if (emotion === 'happy') {
    eyes = path('M -32 6 Q -26 -2 -20 6 M 20 6 Q 26 -2 32 6', 'stroke-width="2.6"');
    mouth = path('M -12 34 Q 0 38 12 34 Q 9 48 0 49 Q -9 48 -12 34 Z', `fill="${COLOR.ink}" stroke="${COLOR.lip}" stroke-width="1.6"`);
  } else {
    eyes = `<ellipse cx="-26" cy="5" rx="2.8" ry="4.1" fill="${COLOR.ink}" stroke="none"/><ellipse cx="26" cy="5" rx="2.8" ry="4.1" fill="${COLOR.ink}" stroke="none"/>`;
    if (emotion === 'surprised') {
      brows = path('M -34 -8 Q -26 -14 -18 -8 M 18 -8 Q 26 -14 34 -8');
      mouth = `<ellipse cx="0" cy="39" rx="5.5" ry="8" fill="${COLOR.ink}" stroke="${COLOR.lip}" stroke-width="1.5"/>`;
    } else if (emotion === 'sad') {
      brows = path('M -35 -6 L -18 -12 M 18 -12 L 35 -6');
      mouth = path('M -10 42 Q 0 33 10 42', `stroke="${COLOR.lip}" stroke-width="3"`);
    } else if (emotion === 'angry') {
      brows = path('M -35 -11 L -18 -5 M 18 -5 L 35 -11');
      mouth = path('M -10 41 L 10 39', `stroke="${COLOR.lip}" stroke-width="3"`);
    } else if (emotion === 'speaking') {
      mouth = path('M -8 34 Q 0 31 8 34 Q 10 46 0 48 Q -10 46 -8 34 Z', `fill="${COLOR.ink}" stroke="${COLOR.lip}" stroke-width="1.5"`);
    } else {
      mouth = path('M -10 36 Q 0 45 11 35', `stroke="${COLOR.lip}" stroke-width="3.1"`);
    }
  }
  const cheeks = `<ellipse cx="-35" cy="27" rx="6.3" ry="2.8"/><ellipse cx="35" cy="27" rx="6.3" ry="2.8"/>`;
  return group(`${prefix}-face-front`,
    group(`${prefix}-skin`, skin, `fill="${COLOR.skin}"`)
    + group(`${prefix}-cheeks`, cheeks, `fill="${COLOR.blush}" stroke="none"`)
    + group(`${prefix}-eyes`, eyes)
    + group(`${prefix}-brows`, brows, 'stroke-width="2.1"')
    + group(`${prefix}-mouth`, mouth)
    + group(`${prefix}-hair-fringe`, fringe, `fill="${COLOR.hairLight}"`)
    + group(`${prefix}-hair-sides`, sideHair, `fill="${COLOR.hair}"`)
    + glasses(prefix));
}

function portrait(emotion, prefix) {
  return group(`${prefix}-portrait`, outline(hairBack(prefix) + face(emotion, prefix)));
}

function hand(spec, prefix) {
  const [x, y, rotation] = spec;
  const fingers = path('M 0 0 L -7 8 M 0 0 V 11 M 0 0 L 7 8', 'stroke-width="2.8"');
  return group(prefix, fingers, `transform="translate(${x} ${y}) rotate(${rotation})"`);
}

function boot(x, prefix, mirror = false) {
  const shape = path('M -5 -5 H 6 L 8 9 Q 19 10 21 19 Q 22 23 15 23 H -7 Q -10 23 -9 17 Z');
  return group(prefix, shape, `transform="translate(${x} 388)${mirror ? ' scale(-1 1)' : ''}" fill="${COLOR.boot}"`);
}

function character(pose, prefix) {
  const shirt = path('M 132 173 H 158 V 187 L 172 191 L 186 218 L 174 224 V 263 H 116 V 224 L 104 218 L 118 191 L 132 187 Z');
  const skirt = path('M 116 260 H 174 L 183 299 H 107 Z');
  const parts = `<g transform="translate(145 105)">${hairBack(prefix)}</g>`
    + group(`${prefix}-left-leg`, path(pose.leftLeg))
    + group(`${prefix}-right-leg`, path(pose.rightLeg))
    + boot(124, `${prefix}-left-boot`, true)
    + boot(166, `${prefix}-right-boot`)
    + group(`${prefix}-left-arm`, path(pose.leftArm))
    + group(`${prefix}-right-arm`, path(pose.rightArm))
    + hand(pose.leftHand, `${prefix}-left-hand`)
    + hand(pose.rightHand, `${prefix}-right-hand`)
    + group(`${prefix}-skirt`, skirt, `fill="${COLOR.skirt}"`)
    + group(`${prefix}-neck`, path('M 137 159 H 153 V 180 H 137 Z'), `fill="${COLOR.skin}"`)
    + group(`${prefix}-turtleneck`, shirt, `fill="${COLOR.top}"`)
    + path('M 133 188 H 157', `stroke="${COLOR.muted}" stroke-width="1.5"`)
    + `<g transform="translate(145 105)">${face(pose.emotion, prefix)}</g>`;
  return group(`${prefix}-character`, outline(parts), `data-character="Anita" data-style="A" data-pose="${pose.id}"`);
}

const STICKER = '#FFFDF7';
const SHADOW = '#14161B';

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

function wrapAntiSink(core, prefix, stickerWidth = 15, shadowWidth = 20, shadowOffset = [4, 6]) {
  const [dx, dy] = shadowOffset;
  const shadowSil = toSolidSilhouette(core, SHADOW, shadowWidth);
  const stickerSil = toSolidSilhouette(core, STICKER, stickerWidth);
  const dropShadow = `<g id="${prefix}-drop-shadow" transform="translate(${dx} ${dy})" opacity="0.32" stroke="${SHADOW}" stroke-width="${shadowWidth}" stroke-linecap="round" stroke-linejoin="round">${shadowSil}</g>`;
  const stickerRim = `<g id="${prefix}-sticker-rim" stroke="${STICKER}" stroke-width="${stickerWidth}" stroke-linecap="round" stroke-linejoin="round">${stickerSil}</g>`;
  return group(`${prefix}-sticker-root`, dropShadow + stickerRim + core);
}

function avatarBust(prefix) {
  const headTransform = 'transform="translate(128 91) scale(1.03)"';
  return `<g ${headTransform}>${hairBack(prefix)}</g>`
    + path('M 120 148 H 136 V 174 H 120 Z', `fill="${COLOR.skin}"`)
    + path('M 114 164 H 142 V 179 L 169 189 Q 187 201 193 236 H 63 Q 69 201 87 189 L 114 179 Z', `fill="${COLOR.top}"`)
    + path('M 115 180 H 141', `stroke="${COLOR.muted}" stroke-width="1.3"`)
    + `<g ${headTransform}>${face('neutral', prefix)}</g>`;
}

function avatar() {
  return svg(1024, 1024, '0 0 256 256', outline(avatarBust('avatar')), 'Anita — chân dung đại diện kênh');
}

function avatarSticker() {
  return svg(1024, 1024, '0 0 256 256', wrapAntiSink(outline(avatarBust('avatar-sticker')), 'avatar-sticker', 14, 18, [3, 4]), 'Anita — chân dung đại diện kênh (chống chìm)');
}

function svg(width, height, viewBox, content, title) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" role="img" aria-label="${xml(title)}">\n<title>${xml(title)}</title>\n<metadata>Anita: original coordinate-authored vector character based on the user's visual brief. No image generation, auto-tracing, photo embedding or external art. Named editable groups, not an animation rig.</metadata>\n${content}\n</svg>\n`;
}

function text(x, y, value, size = 16, attrs = '') {
  return `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" fill="${COLOR.ink}" ${attrs}>${xml(value)}</text>`;
}

function modelSheet() {
  let content = `<rect width="1536" height="1200" fill="${COLOR.paper}"/>`;
  content += text(64, 50, 'KÊNH ANITA / NHÂN VẬT MẪU A', 13, 'font-weight="700" letter-spacing="2"');
  content += text(64, 112, 'Anita', 52, 'font-weight="700"');
  content += text(64, 151, 'Tóc vàng mật ong · mái mềm · kính tròn · áo cổ cao', 17, `style="fill:${COLOR.muted}"`);
  content += `<path d="M 64 179 H 1472 M 535 205 V 1111 M 590 696 H 1472" fill="none" stroke="${COLOR.divider}" stroke-width="1"/>`;
  content += text(64, 222, 'TẠO HÌNH CHÍNH', 12, `font-weight="700" letter-spacing="1.4" style="fill:${COLOR.muted}"`);
  content += `<g transform="translate(66 239) scale(1.4)">${character(POSES[0], 'sheet-main')}</g>`;
  content += text(64, 882, 'Nữ kể chuyện · tóc vàng, kính gọng tối', 19, 'font-weight="700"');
  content += text(64, 915, 'Lấy tóc, kính và áo từ ảnh tham chiếu.', 14, `style="fill:${COLOR.muted}"`);
  content += text(64, 941, 'Giữ tỷ lệ đầu lớn, tay chân nét đơn của mẫu A.', 14, `style="fill:${COLOR.muted}"`);
  const palette = [COLOR.ink, COLOR.hair, COLOR.skin, COLOR.top, COLOR.skirt];
  for (const [index, color] of palette.entries()) {
    content += `<circle cx="${76 + index * 40}" cy="985" r="11" fill="${color}" stroke="${COLOR.divider}" stroke-width="1"/>`;
  }
  content += text(590, 222, 'BIỂU CẢM', 12, `font-weight="700" letter-spacing="1.4" style="fill:${COLOR.muted}"`);
  for (const [index, emotion] of EXPRESSIONS.entries()) {
    const x = 714 + (index % 3) * 283;
    const y = index < 3 ? 306 : 546;
    content += `<g transform="translate(${x} ${y}) scale(0.79)">${portrait(emotion.id, `sheet-head-${emotion.id}`)}</g>`;
    content += text(x, y + 119, emotion.label, 15, `text-anchor="middle" style="fill:${COLOR.muted}"`);
  }
  content += text(590, 733, 'DÁNG KỂ CHUYỆN', 12, `font-weight="700" letter-spacing="1.4" style="fill:${COLOR.muted}"`);
  content += `<g transform="translate(597 770) scale(0.7)">${character(POSES[1], 'sheet-explaining')}</g>`;
  content += `<g transform="translate(883 770) scale(0.7)">${character(POSES[2], 'sheet-waving')}</g>`;
  content += text(699, 1090, POSES[1].label, 15, `text-anchor="middle" style="fill:${COLOR.muted}"`);
  content += text(985, 1090, POSES[2].label, 15, `text-anchor="middle" style="fill:${COLOR.muted}"`);
  content += text(1298, 733, 'CHÂN DUNG KÊNH', 12, `text-anchor="middle" font-weight="700" letter-spacing="1.4" style="fill:${COLOR.muted}"`);
  // A local, non-referenced bust drawing; no nested image or linked bitmap.
  const avatarHeadTransform = 'transform="translate(1298 867) scale(1.06)"';
  const avatarBust = `<g ${avatarHeadTransform}>${hairBack('sheet-avatar')}</g>`
    + path('M 1290 925 H 1306 V 951 H 1290 Z', `fill="${COLOR.skin}"`)
    + path('M 1284 941 H 1312 V 956 L 1339 966 Q 1357 978 1363 1013 H 1233 Q 1239 978 1257 966 L 1284 956 Z', `fill="${COLOR.top}"`)
    + `<g ${avatarHeadTransform}>${face('neutral', 'sheet-avatar')}</g>`;
  content += outline(avatarBust);
  content += text(1298, 1090, 'Khung vuông · nền trong', 14, `text-anchor="middle" style="fill:${COLOR.muted}"`);
  content += text(64, 1160, 'Đường nét SVG tự dựng · không dùng mô hình tạo ảnh · tóc, kính, mặt và trang phục có nhóm riêng', 13, `style="fill:${COLOR.muted}"`);
  return svg(1536, 1200, '0 0 1536 1200', content, 'Anita — tạo hình nữ theo mẫu A');
}

function stickerSheet() {
  const darkBg = '#181A24';
  const cardBg = '#232634';
  let content = `<rect width="1536" height="1200" fill="${darkBg}"/>`;
  content += text(64, 50, 'KÊNH ANITA / BẢN NÂNG CẤP CHỐNG CHÌM (MẪU A)', 13, 'font-weight="700" letter-spacing="2" style="fill:#9DA3B8"');
  content += text(64, 112, 'Anita — Anti-Sinking Sticker', 46, 'font-weight="700" style="fill:#FFFFFF"');
  content += text(64, 151, 'Viền sticker trắng kem (#FFFDF7) + bóng đổ (#14161B) · đặt trực tiếp lên nền tối hoặc footage rối', 17, 'style="fill:#B7BCD0"');
  content += `<path d="M 64 179 H 1472" fill="none" stroke="#34384B" stroke-width="1"/>`;

  // 3 poses on dark cards
  for (const [index, pose] of POSES.entries()) {
    const cx = 64 + index * 292;
    content += `<rect x="${cx}" y="210" width="268" height="430" rx="18" fill="${cardBg}" stroke="#34384B" stroke-width="1"/>`;
    content += `<g transform="translate(${cx + 12} 225) scale(0.76)">${wrapAntiSink(character(pose, `sheet-stk-${pose.id}`), `sheet-stk-${pose.id}`)}</g>`;
    content += text(cx + 134, 616, pose.label, 15, 'text-anchor="middle" style="fill:#E2E5F0"');
  }

  // Avatar on dark card
  content += `<rect x="960" y="210" width="512" height="430" rx="18" fill="${cardBg}" stroke="#34384B" stroke-width="1"/>`;
  content += `<g transform="translate(1062 248) scale(1.2)">${wrapAntiSink(outline(avatarBust('sheet-stk-avatar')), 'sheet-stk-avatar', 14, 18, [3, 4])}</g>`;
  content += text(1216, 616, 'Chân dung chống chìm', 15, 'text-anchor="middle" style="fill:#E2E5F0"');

  // 6 expressions on dark strip
  content += text(64, 692, '6 BIỂU CẢM CHỐNG CHÌM', 12, 'font-weight="700" letter-spacing="1.4" style="fill:#9DA3B8"');
  for (const [index, emotion] of EXPRESSIONS.entries()) {
    const cx = 64 + index * 238;
    content += `<rect x="${cx}" y="716" width="218" height="310" rx="16" fill="${cardBg}" stroke="#34384B" stroke-width="1"/>`;
    content += `<g transform="translate(${cx + 109} 838) scale(0.78)">${wrapAntiSink(portrait(emotion.id, `sheet-stk-head-${emotion.id}`), `sheet-stk-head-${emotion.id}`)}</g>`;
    content += text(cx + 109, 998, emotion.label, 15, 'text-anchor="middle" style="fill:#E2E5F0"');
  }

  content += text(64, 1102, 'Thư mục xuất: output/anita-a/sticker/{poses,expressions,avatar}/ · giữ nguyên 11 file gốc trong output/anita-a/', 14, 'style="fill:#9DA3B8"');
  content += text(64, 1134, '100% SVG tự dựng bằng toạ độ · không dùng AI tạo ảnh · tương thích mọi nền video tối/sáng', 13, 'style="fill:#7A8099"');
  return svg(1536, 1200, '0 0 1536 1200', content, 'Anita — bản nâng cấp chống chìm mẫu A');
}

await mkdir(join(OUT, 'poses'), { recursive: true });
await mkdir(join(OUT, 'expressions'), { recursive: true });
await mkdir(join(OUT, 'avatar'), { recursive: true });
await mkdir(join(OUT, 'sticker/poses'), { recursive: true });
await mkdir(join(OUT, 'sticker/expressions'), { recursive: true });
await mkdir(join(OUT, 'sticker/avatar'), { recursive: true });
let svgCount = 0, pngCount = 0;
async function save(relative, content, hasText = false) {
  await writeFile(join(OUT, `${relative}.svg`), content, 'utf8');
  svgCount++;
  if (Resvg) {
    const rendered = new Resvg(content, { font: { loadSystemFonts: hasText, defaultFontFamily: 'Arial' } }).render();
    await writeFile(join(OUT, `${relative}.png`), rendered.asPng());
    pngCount++;
  }
}
for (const pose of POSES) {
  await save(`poses/anita-${pose.id}`, svg(960, 1320, '0 0 320 440', character(pose, `asset-${pose.id}`), `Anita — ${pose.label}`));
  await save(`sticker/poses/anita-${pose.id}`, svg(960, 1320, '0 0 320 440', wrapAntiSink(character(pose, `sticker-${pose.id}`), `sticker-${pose.id}`), `Anita — ${pose.label} (chống chìm)`));
}
for (const emotion of EXPRESSIONS) {
  await save(`expressions/anita-${emotion.id}`, svg(660, 780, '-110 -95 220 260', portrait(emotion.id, `asset-head-${emotion.id}`), `Anita — ${emotion.label}`));
  await save(`sticker/expressions/anita-${emotion.id}`, svg(660, 780, '-110 -95 220 260', wrapAntiSink(portrait(emotion.id, `sticker-head-${emotion.id}`), `sticker-head-${emotion.id}`), `Anita — ${emotion.label} (chống chìm)`));
}
await save('avatar/anita-avatar', avatar());
await save('sticker/avatar/anita-avatar', avatarSticker());
await save('anita-model-sheet', modelSheet(), true);
await save('sticker/anita-sticker-sheet', stickerSheet(), true);
console.log(`Drew Anita: ${POSES.length} poses (+sticker), ${EXPRESSIONS.length} expressions (+sticker), 1 avatar (+sticker); ${svgCount} SVG${svgOnly ? '' : ` + ${pngCount} PNG`}.`);
console.log(`Output: ${OUT}`);
