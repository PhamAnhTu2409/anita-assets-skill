#!/usr/bin/env node
/**
 * Avatar v2 — Pangolin childlike lettering; v1 is never written or regenerated.
 * The original self-authored scene is frozen in v2/composition.svg. The copied
 * outlined v1-reference.svg is only for a stable comparison, not a bitmap.
 * No image model, tracing, stock imagery, runtime network access or agency mark.
 * Font binary is unmodified; apparent marker weight and small, fixed letter
 * offsets/rotations are SVG layout choices, not modifications to font software.
 * Run: npm run draw:avatar:v2
 */
import {readFile,mkdir,writeFile,access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {Resvg} from '@resvg/resvg-js';

const OUT=process.env.YT_OUTPUT_DIR || fileURLToPath(new URL('../output/youtube-avatar-v2/',import.meta.url));
const RES_DIR=fileURLToPath(new URL('../resources/avatar-v2/',import.meta.url));
const NAME='Ngắm sao cùng Anita';
const FONT_FILE=join(RES_DIR,'fonts/Pangolin-Regular.ttf');
await access(FONT_FILE);
const FONT={loadSystemFonts:false,fontFiles:[FONT_FILE],defaultFontFamily:'Pangolin'};
const WHITE='#FFFFFF',YELLOW='#F4CC67';
const composition=await readFile(join(RES_DIR,'composition.svg'),'utf8');
const v1Reference=await readFile(join(RES_DIR,'v1-reference.svg'),'utf8');

function innerSVG(svg){
  const opening=/<svg\b[^>]*>/.exec(svg),closing=svg.lastIndexOf('</svg>');
  if(!opening||closing<=opening.index+opening[0].length)throw new Error('Invalid versioned SVG source');
  return svg.slice(opening.index+opening[0].length,closing).replace(/<title>[\s\S]*?<\/title>/g,'').replace(/<metadata>[\s\S]*?<\/metadata>/g,'');
}
const sceneBody=innerSVG(composition);
if(/<(?:text|image|script|foreignObject)\b/i.test(sceneBody))throw new Error('Composition must be original vector illustration without lettering or bitmap');
function escape(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');}
function letterAttributes(text,row,playful){
  if(!playful)return '';
  const rotations=[[-2,2,-3,1,0,-2,3,-1],[2,-3,1,-2],[-3,2,-2,3,-1]][row];
  const offsets=[[0,3,-3,2,0,-3,3,0],[0,-2,3,0],[0,-4,3,-2,1]][row];
  const letters=Array.from(text.normalize('NFC'));let last=0;
  const dy=letters.map((_,i)=>{const current=offsets[i%offsets.length],delta=current-last;last=current;return delta;});
  return ` rotate="${letters.map((_,i)=>rotations[i%rotations.length]).join(' ')}" dy="${dy.join(' ')}"`;
}
function wordmark(playful=true){
  const rows=[['ngam-sao',302,108,'Ngắm sao',WHITE],['cung',414,82,'cùng',WHITE],['anita',570,178,'Anita',YELLOW]];
  return `<g id="v2-childlike-wordmark" font-family="Pangolin" font-weight="400" text-anchor="end" stroke-linejoin="round">${rows.map(([id,y,size,text,color],i)=>`<text id="v2-${id}" x="848" y="${y}" font-size="${size}" fill="${color}" stroke="${color}" stroke-width="2.4" paint-order="stroke fill"${letterAttributes(text,i,playful)}>${text}</text>`).join('')}</g>`;
}
function document(body,title=NAME,circular=false){
  const mask=circular?'<defs><clipPath id="v2-circle"><circle cx="512" cy="512" r="512"/></clipPath></defs>':'';
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" role="img" aria-label="${escape(title)}"><title>${escape(title)}</title><metadata>Separate v2: our versioned original SVG illustration and licensed Pangolin handwriting. Fixed per-letter baseline and angle variation, no generative imagery; v1 retained unchanged.</metadata>${mask}<g${circular?' clip-path="url(#v2-circle)"':''}>${body}</g></svg>\n`;
}
function prefixed(body,prefix){
  return body.replace(/\bid="([^"]+)"/g,(_,id)=>`id="${prefix}-${id}"`).replace(/url\(#([^)]+)\)/g,(_,id)=>`url(#${prefix}-${id})`).replace(/((?:xlink:)?href)="#([^"]+)"/g,(_,attribute,id)=>`${attribute}="#${prefix}-${id}"`);
}
function comparison(v2Outline){
  let body='<rect width="1120" height="760" fill="#F5F5F0"/>';
  body+='<text x="48" y="46" font-family="Pangolin" font-size="28" fill="#203449">Giữ nguyên v1 · thêm một v2 nghịch nét hơn</text>';
  const versions=[{key:'old',x:60,body:innerSVG(v1Reference),label:'V1 · Mali Bold — giữ nguyên'},{key:'new',x:624,body:innerSVG(v2Outline),label:'V2 · Pangolin — chữ trẻ con'}];
  for(const item of versions){
    const large=`panel-${item.key}`,small=`small-${item.key}`;
    body+=`<defs><clipPath id="${large}-mask"><circle cx="512" cy="512" r="512"/></clipPath></defs><g transform="translate(${item.x} 90) scale(${436/1024})" clip-path="url(#${large}-mask)">${prefixed(item.body,large)}</g>`;
    body+=`<text x="${item.x+218}" y="568" font-family="Pangolin" font-size="28" text-anchor="middle" fill="#203449">${item.label}</text>`;
    body+=`<defs><clipPath id="${small}-mask"><circle cx="512" cy="512" r="512"/></clipPath></defs><g transform="translate(${item.x+169} 610) scale(${98/1024})" clip-path="url(#${small}-mask)">${prefixed(item.body,small)}</g>`;
    body+=`<text x="${item.x+218}" y="738" font-family="Pangolin" font-size="17" text-anchor="middle" fill="#577082">Xem thử 98px</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="760" viewBox="0 0 1120 760" role="img" aria-label="So sánh avatar v1 được giữ nguyên và avatar v2 chữ trẻ con"><title>V1 và V2 — Ngắm sao cùng Anita</title>${body}</svg>`;
}

await mkdir(OUT,{recursive:true});
const wordmarkDoc=document(wordmark());
const markRenderer=new Resvg(wordmarkDoc,{font:FONT});
const box=markRenderer.getBBox();
if(!box||![box.x,box.y,box.width,box.height].every(Number.isFinite))throw new Error('Invalid v2 wordmark geometry');
const corners=[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]];
if(corners.some(([x,y])=>Math.hypot(x-512,y-512)>465))throw new Error('V2 lettering exceeds circular safe area');
const cleanRenderer=new Resvg(document(wordmark(false)),{font:FONT});
if(markRenderer.render().asPng().equals(cleanRenderer.render().asPng()))throw new Error('Renderer did not apply the childlike letter layout');
const editable=document(sceneBody+wordmark(),`${NAME} — v2 Pangolin`);
const circle=document(sceneBody+wordmark(),`${NAME} — v2 Pangolin`,true);
const squareOutline=new Resvg(editable,{font:FONT}).toString(),circleOutline=new Resvg(circle,{font:FONT}).toString();
if(/<(?:text|image|script|foreignObject)\b/i.test(squareOutline+circleOutline))throw new Error('V2 output is not font-free original vector artwork');
await writeFile(join(OUT,'avatar-editable-text.svg'),editable,'utf8');
await writeFile(join(OUT,'avatar-youtube.svg'),squareOutline,'utf8');
await writeFile(join(OUT,'avatar-circle.svg'),circleOutline,'utf8');
for(const[name,size,svg]of[
  ['avatar-youtube-800.png',800,squareOutline],['avatar-youtube-1024.png',1024,squareOutline],['avatar-circle-800.png',800,circleOutline],['preview-circle-98.png',98,circleOutline],['preview-circle-48.png',48,circleOutline],
]){
  const rendered=new Resvg(svg,{font:{loadSystemFonts:false},fitTo:{mode:'width',value:size}}).render();
  const png=rendered.asPng();if(rendered.width!==size||rendered.height!==size||png.length>=15_000_000)throw new Error('Invalid v2 PNG export');
  await writeFile(join(OUT,name),png);
}
const board=new Resvg(comparison(squareOutline),{font:FONT});
await writeFile(join(OUT,'compare-v1-v2.svg'),board.toString(),'utf8');
await writeFile(join(OUT,'compare-v1-v2.png'),board.render().asPng());
console.log(JSON.stringify({version:'v2',font:'Pangolin Regular with uniform marker stroke',lettering:'small fixed per-letter baseline shifts and rotations',output:OUT,textBBox:{x:box.x,y:box.y,width:box.width,height:box.height},writesV1:false,imageGenerationUsed:false},null,2));
