#!/usr/bin/env node
/**
 * Ngắm sao cùng Anita — original SVG stargazing avatar and handwriting studies.
 * Anita's new upward-gaze composition adapts our approved coordinate-drawn
 * character; the original character renderer/assets and episode files stay intact.
 * No image model, auto-tracing, bitmap, stock illustration, random star field,
 * runtime network access or official agency mark.
 *
 * Run: npm run draw:avatar
 * Mali Bold is the provisional main export; Itim and Patrick Hand are alternatives.
 * Local original font binaries and their SIL OFL notices are bundled in fonts/.
 * Text is white; Anita is yellow. Illustration geometry is manually specified;
 * lettering uses the credited, unmodified handwriting font binaries.
 */
import {access, mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {Resvg} from '@resvg/resvg-js';

const OUT = process.env.YT_OUTPUT_DIR || fileURLToPath(new URL('../output/youtube-avatar/',import.meta.url));
const NAME = 'Ngắm sao cùng Anita';
const FONT_DIR = fileURLToPath(new URL('../resources/avatar-v1/fonts/',import.meta.url));
const FONTS = [
  {key:'mali',number:'01',family:'Mali',label:'Mali Bold',weight:700,file:'Mali-Bold.ttf',embolden:0,relative:'',note:'Nét tròn, đậm'},
  {key:'itim',number:'02',family:'Itim',label:'Itim',weight:400,file:'Itim-Regular.ttf',embolden:1.6,relative:'font-options/02-itim',note:'Mềm và tự nhiên'},
  {key:'patrick-hand',number:'03',family:'Patrick Hand',label:'Patrick Hand',weight:400,file:'PatrickHand-Regular.ttf',embolden:2,relative:'font-options/03-patrick-hand',note:'Nét phác tay gọn'},
];
const FONT_FILES = FONTS.map(f=>join(FONT_DIR,f.file));
for (const file of FONT_FILES) await access(file);
const fontOptions = f=>({loadSystemFonts:false,fontFiles:[join(FONT_DIR,f.file)],defaultFontFamily:f.family});
const ALL_FONTS = {loadSystemFonts:false,fontFiles:FONT_FILES,defaultFontFamily:'Mali'};
const COLOR = {
  sky:'#152A43',skyBand:'#203E59',ground:'#42647A',groundLine:'#7D9AAC',
  white:'#FFFFFF',yellow:'#F4CC67',quiet:'#9FB8CB',constellation:'#55738D',
  ink:'#292A2C',rim:'#91AAB9',hair:'#DDB46D',hairLight:'#E9C783',hairLine:'#AF8247',
  skin:'#F4DACE',blush:'#E9B7AF',lip:'#A86B73',top:'#34343B',skirt:'#777080',boot:'#45434A',
};
const path=(d,attrs='')=>`<path d="${d}" ${attrs}/>`;
const group=(id,body,attrs='')=>`<g id="${id}" ${attrs}>${body}</g>`;
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

function spark(x,y,r,id,color=COLOR.white){
  return path(`M ${x-r} ${y} Q ${x} ${y-2} ${x+r} ${y} M ${x} ${y-r} Q ${x+2} ${y} ${x} ${y+r} M ${x-r*.48} ${y-r*.48} L ${x+r*.48} ${y+r*.48} M ${x-r*.48} ${y+r*.48} L ${x+r*.48} ${y-r*.48}`,`id="${id}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"`);
}

function hairBack(prefix){
  return group(`${prefix}-hair-back`,
    path('M -65 -13 C -71 -52 -43 -76 -3 -75 C 39 -79 71 -52 69 -10 C 70 19 62 40 68 67 Q 77 99 61 121 L 47 110 L 29 119 Q 34 82 35 40 H -35 Q -35 84 -29 119 Q -52 121 -68 107 Q -60 96 -68 73 C -77 42 -72 16 -65 -13 Z',`fill="${COLOR.hair}"`)
    +path('M -55 -24 C -65 24 -49 60 -52 95 M 55 -20 C 64 20 51 64 58 100',`fill="none" stroke="${COLOR.hairLine}" stroke-width="1.6"`));
}

function lookingUpFace(prefix){
  const skin=path('M -53 -15 C -52 -47 -31 -61 0 -60 C 31 -61 52 -47 53 -15 L 51 16 Q 45 51 0 59 Q -45 51 -51 16 Z',`fill="${COLOR.skin}"`);
  const fringe=path('M -65 -13 C -71 -52 -43 -76 -3 -75 C 39 -79 71 -52 69 -10 L 57 -15 Q 49 -22 39 -18 Q 29 -17 22 -22 Q 11 -18 3 -22 Q -8 -18 -17 -22 Q -29 -19 -37 -23 Q -47 -17 -58 -12 Z',`fill="${COLOR.hairLight}"`);
  const sides=path('M -57 -23 Q -62 10 -54 37 Q -49 61 -53 86 Q -55 102 -45 110 Q -64 106 -66 88 Q -70 58 -66 30 L -66 -18 Z',`fill="${COLOR.hair}"`)
    +path('M 56 -25 Q 61 4 54 31 Q 48 58 53 84 Q 59 105 47 114 Q 67 108 67 87 Q 69 57 66 29 L 65 -19 Z',`fill="${COLOR.hair}"`);
  // Same dot-eye language, shifted up/right inside the unchanged round lenses.
  const eyes=`<ellipse cx="-18" cy="-4" rx="2.8" ry="4.1" fill="${COLOR.ink}" stroke="none"/><ellipse cx="34" cy="-4" rx="2.8" ry="4.1" fill="${COLOR.ink}" stroke="none"/>`;
  const cheeks=`<ellipse cx="-35" cy="27" rx="6.3" ry="2.8"/><ellipse cx="35" cy="27" rx="6.3" ry="2.8"/>`;
  const glasses='<circle cx="-26" cy="4" r="22"/><circle cx="26" cy="4" r="22"/>'+path('M -4 1 Q 0 -3 4 1 M -48 -5 L -57 -10 M 48 -5 L 57 -10');
  return group(`${prefix}-face`,skin
    +group(`${prefix}-cheeks`,cheeks,`fill="${COLOR.blush}" stroke="none"`)
    +group(`${prefix}-eyes-looking-up`,eyes)
    +path('M -10 36 Q 0 45 11 35',`stroke="${COLOR.lip}" stroke-width="3.1"`)
    +group(`${prefix}-fringe`,fringe)+group(`${prefix}-side-hair`,sides)
    +group(`${prefix}-glasses`,glasses,'stroke-width="2.4"'));
}

function hand(x,y){return path(`M ${x} ${y} l -7 8 M ${x} ${y} v 11 M ${x} ${y} l 7 8`);}
function boot(x,mirror=false){return `<g transform="translate(${x} 388)${mirror?' scale(-1 1)':''}">${path('M -5 -5 H 6 L 8 9 Q 19 10 21 19 Q 22 23 15 23 H -7 Q -10 23 -9 17 Z',`fill="${COLOR.boot}"`)}</g>`;}
function bodyGeometry(prefix){
  return group(`${prefix}-legs`,path('M 130 291 L 124 390 M 160 291 L 166 390'))
    +group(`${prefix}-boots`,boot(124,true)+boot(166))
    +group(`${prefix}-arms`,path('M 110 217 L 99 286 M 180 217 L 191 286')+hand(99,286)+hand(191,286))
    +group(`${prefix}-skirt`,path('M 116 260 H 174 L 183 299 H 107 Z',`fill="${COLOR.skirt}"`))
    +group(`${prefix}-neck`,path('M 142 154 L 161 155 L 154 181 H 137 Z',`fill="${COLOR.skin}"`))
    +group(`${prefix}-turtleneck`,path('M 132 173 H 158 V 187 L 172 191 L 186 218 L 174 224 V 263 H 116 V 224 L 104 218 L 118 191 L 132 187 Z',`fill="${COLOR.top}"`));
}
function anitaLookingUp(prefix){
  const headTransform='transform="translate(145 105) rotate(-18)"';
  const body=group(`${prefix}-light-keyline`,bodyGeometry(`${prefix}-rim`),`stroke="${COLOR.rim}" stroke-width="8" fill="none"`)
    +bodyGeometry(prefix)+path('M 133 188 H 157',`stroke="${COLOR.rim}" stroke-width="1.3"`);
  return group(`${prefix}-anita-standing-looking-up`,
    `<g stroke="${COLOR.ink}" stroke-width="3.8" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <g ${headTransform}>${hairBack(prefix)}</g>${body}<g ${headTransform}>${lookingUpFace(prefix)}</g>
    </g>`,'transform="translate(116 456) scale(0.97)"');
}

function wordmark(font,prefix){
  const line=(id,y,size,text,color)=>`<text id="${prefix}-${id}" x="848" y="${y}" font-size="${size}" fill="${color}" stroke="${color}" stroke-width="${font.embolden}" paint-order="stroke fill">${text}</text>`;
  return group(`${prefix}-channel-name`,
    line('ngam-sao',302,104,'Ngắm sao',COLOR.white)
    +line('cung',414,78,'cùng',COLOR.white)
    +line('anita',570,166,'Anita',COLOR.yellow),
    `font-family="${font.family}" font-weight="${font.weight}" text-anchor="end" stroke-linejoin="round"`);
}
function scene(font,prefix){
  const dots=[[131,343,4],[272,116,5],[348,196,4],[604,116,4],[786,179,4],[906,421,4],[894,617,5],[742,693,4],[574,694,3],[182,437,3],[374,387,3]]
    .map(([x,y,r],i)=>`<circle id="${prefix}-dot-${i}" cx="${x}" cy="${y}" r="${r}" fill="${COLOR.quiet}"/>`).join('');
  return group(`${prefix}-artwork`,
    `<rect width="1024" height="1024" fill="${COLOR.sky}"/>`
    +path('M -80 1014 Q 512 544 1104 1014 V 1100 H -80 Z',`fill="${COLOR.skyBand}"`)
    +path('M 190 158 L 272 116 L 348 196 L 445 162',`fill="none" stroke="${COLOR.constellation}" stroke-width="3" stroke-linecap="round"`)
    +group(`${prefix}-star-field`,dots+spark(445,162,26,`${prefix}-gaze-star`,COLOR.yellow)+spark(190,158,12,`${prefix}-west-star`)+spark(806,655,11,`${prefix}-lower-star`)+spark(158,285,10,`${prefix}-side-star`))
    +path('M -80 1030 Q 60 904 198 856 Q 258 852 316 856 Q 670 688 1104 1024 V 1100 H -80 Z',`fill="${COLOR.ground}" stroke="${COLOR.groundLine}" stroke-width="4"`)
    +anitaLookingUp(prefix)+wordmark(font,prefix));
}
function document(content,title=NAME,circular=false,prefix='main'){
  const mask=circular?`<defs><clipPath id="${prefix}-circle"><circle cx="512" cy="512" r="512"/></clipPath></defs>`:'';
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" role="img" aria-label="${escape(title)}">\n<title>${escape(title)}</title>\n<metadata>Original coordinate-drawn Anita stargazing avatar. Handwriting font with Vietnamese glyphs; no image model, bitmap or agency mark. Sky is decorative, not an astronomical observation.</metadata>\n${mask}<g${circular?` clip-path="url(#${prefix}-circle)"`:''}>${content}</g>\n</svg>\n`;
}
function bboxData(box){return box&&{x:box.x,y:box.y,width:box.width,height:box.height};}
function assertTextFits(font){
  const box=new Resvg(document(wordmark(font,'text-check')),{font:fontOptions(font)}).getBBox();
  if(!box||![box.x,box.y,box.width,box.height].every(Number.isFinite))throw new Error('Invalid wordmark geometry '+font.family);
  const corners=[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]];
  if(corners.some(([x,y])=>Math.hypot(x-512,y-512)>465))throw new Error('Text exceeds circular safe area '+font.family);
  return bboxData(box);
}
function assertCharacterFits(){
  const image=new Resvg(document(anitaLookingUp('actor-check')),{font:{loadSystemFonts:false}}).render();
  const pixels=image.pixels;let max=0;
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++)if(pixels[(y*1024+x)*4+3]>0)max=Math.max(max,Math.hypot(x-512,y-512));
  if(max>500)throw new Error('Anita is cropped by the circle');
  return Math.round(max*100)/100;
}
async function exportFont(font){
  const dir=join(OUT,font.relative);await mkdir(dir,{recursive:true});
  const prefix=font.key,content=scene(font,prefix),editable=document(content,`${NAME} — ${font.label}`),circle=document(content,`${NAME} — ${font.label}`,true,prefix);
  const squareOutline=new Resvg(editable,{font:fontOptions(font)}).toString(),circleOutline=new Resvg(circle,{font:fontOptions(font)}).toString();
  if(/<text\b/i.test(squareOutline+circleOutline))throw new Error('Font outlines not produced '+font.family);
  await writeFile(join(dir,'avatar-editable-text.svg'),editable,'utf8');
  await writeFile(join(dir,'avatar-youtube.svg'),squareOutline,'utf8');
  await writeFile(join(dir,'avatar-circle.svg'),circleOutline,'utf8');
  for(const[name,size,svg]of[
    ['avatar-youtube-800.png',800,squareOutline],['avatar-youtube-1024.png',1024,squareOutline],
    ['avatar-circle-800.png',800,circleOutline],['preview-circle-98.png',98,circleOutline],['preview-circle-48.png',48,circleOutline],
  ]){
    const rendered=new Resvg(svg,{font:{loadSystemFonts:false},fitTo:{mode:'width',value:size}}).render();
    if(rendered.width!==size||rendered.height!==size)throw new Error('Export size mismatch');
    const png=rendered.asPng();if(png.length>=15_000_000)throw new Error('PNG exceeds avatar guidance');
    await writeFile(join(dir,name),png);
  }
  return{number:font.number,font:font.label,directory:dir,textBBox:assertTextFits(font)};
}
function comparisonSheet(){
  let body='<rect width="1200" height="720" fill="#F5F5F0"/>';
  body+='<text x="40" y="42" font-family="Mali" font-weight="700" font-size="26" fill="#203449">Chữ viết tay · cùng một bố cục</text>';
  for(const[i,font]of FONTS.entries()){
    const x=34+i*400,prefix=`compare-${font.key}`;
    body+=`<defs><clipPath id="${prefix}-clip"><circle cx="512" cy="512" r="512"/></clipPath></defs>`;
    body+=`<g transform="translate(${x} 76) scale(0.344)" clip-path="url(#${prefix}-clip)">${scene(font,prefix)}</g>`;
    body+=`<text x="${x+176}" y="474" text-anchor="middle" font-family="Mali" font-weight="700" font-size="25" fill="#203449">${font.number} · ${font.label}</text>`;
    body+=`<text x="${x+176}" y="507" text-anchor="middle" font-family="Mali" font-weight="700" font-size="19" fill="#577082">${font.note}</text>`;
    const small=`small-${font.key}`;
    body+=`<defs><clipPath id="${small}-clip"><circle cx="512" cy="512" r="512"/></clipPath></defs><g transform="translate(${x+127} 544) scale(${98/1024})" clip-path="url(#${small}-clip)">${scene(font,small)}</g>`;
    body+=`<text x="${x+176}" y="674" text-anchor="middle" font-family="Mali" font-weight="700" font-size="16" fill="#577082">Xem thử 98px</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720" role="img" aria-label="Ba font viết tay cho avatar Ngắm sao cùng Anita"><title>So sánh Mali Bold, Itim và Patrick Hand</title>${body}</svg>`;
}

await mkdir(OUT,{recursive:true});
const characterSafeRadius=assertCharacterFits();
const results=[];
for(const font of FONTS)results.push(await exportFont(font));
const sheet=new Resvg(comparisonSheet(),{font:ALL_FONTS});
const sheetOutline=sheet.toString();
await writeFile(join(OUT,'handwriting-font-options.svg'),sheetOutline,'utf8');
await writeFile(join(OUT,'handwriting-font-options.png'),sheet.render().asPng());
console.log(JSON.stringify({channel:NAME,mainFont:'Mali Bold (provisional)',character:'lower-left, standing, head tilted and pupils looking up-right',characterSafeRadius,variants:results,output:OUT,imageGenerationUsed:false},null,2));
