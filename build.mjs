/* Builds explainer.html: one file with code, font, voice, textures, sky and models inside. */
import*as esbuild from'esbuild';
import{existsSync,readdirSync,writeFileSync}from'node:fs';
const has=p=>existsSync(p),pick=(a,b)=>has(a)?a:b,out=[],lines=[];
const use=(name,path)=>{if(!has(path))return console.log('MISSING',path);lines.push(`import a${lines.length} from'../${path}';`);out.push([name,`a${out.length}`])};
use('voice','Assests/voice.mp3');use('sky',pick('assets/real/sky.exr','Assests/sky.exr'));
for(const s of['concrete','brick','grass','soil','asphalt'])for(const m of['color','normal','rough'])
 use(`tex/${s}_${m}`,pick(`assets/real/tex/${s}_${m}.jpg`,`Assests/tex/${s}_${m}.jpg`));
for(const f of readdirSync('Assests/host'))if(f.startsWith('host_'))use('host/'+f.slice(5,-4),'Assests/host/'+f);
for(const m of['water_pump','three-storey-house','modern-two-story-house','old_office_building'])use('glb/'+m,`Assests/${m}.glb`);
use('font','node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-700-normal.woff2');
writeFileSync('src/_assets.js',lines.join('\n')+`\nexport default{${out.map(([n,v])=>`'${n}':${v}`).join(',')}};\n`);
const uri={'.jpg':'dataurl','.png':'dataurl','.mp3':'dataurl','.woff2':'dataurl','.glb':'dataurl','.exr':'dataurl'};
const r=await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',minify:true,loader:uri});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
writeFileSync('explainer.html',`<!doctype html><html lang="te"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Water without a motor</title>
<style>body{margin:0;background:#101820;color:#fff;font:14px sans-serif;display:flex;flex-direction:column;align-items:center;gap:8px}canvas{height:calc(100vh - 80px);aspect-ratio:9/16;max-width:100vw;object-fit:contain}#bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center}input[type=range]{width:240px}</style>
<div id="bar"><button id="play">Play</button><input id="seek" type="range" min="0" step="0.01" value="0"><label><input id="cap" type="checkbox" checked>Captions</label><label><input id="host" type="checkbox" checked>Host</label><label><input id="emo" type="checkbox" checked>Emojis</label><select id="size"><option value="1080">1080p</option><option value="720">720p</option></select><button id="rec">Record video</button><span id="msg">Loading…</span></div>
<script>${js}</script></html>`);
console.log('explainer.html built');
