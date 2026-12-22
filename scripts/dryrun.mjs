/* Plays the whole timeline with no renderer: catches errors and non-finite numbers. It does NOT show how anything looks. */
import{readFileSync}from'node:fs';
import*as T from'three';
const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k=='measureText'?()=>({width:100}):k.startsWith('create')?()=>({addColorStop(){}}):k=='getImageData'?()=>({data:new Uint8Array(4)}):()=>{},set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const{buildWorld}=await import('../src/world.js'),{buildHouse}=await import('../src/house.js'),F=await import('../src/film.js'),
 {chunks,drawCaption}=await import('../src/captions.js'),{drawHost}=await import('../src/host.js');
const timing=JSON.parse(readFileSync('Assests/timing.json')),tl=F.timeline(timing,2),list=chunks(timing),words=timing.flatMap(s=>s.words);
const S=new T.Scene(),w=buildWorld(S),h=buildHouse(S),cam=new T.PerspectiveCamera(45,9/16,.1,1500);
const img={width:200,height:250},poses=new Proxy({},{get:()=>img}),heads=new Proxy({},{get:()=>.5});
let n=0;for(let t=0;t<tl.end;t+=1/30,n++){F.camera(cam,tl,t);w.update(t);const s=F.state(tl,t);h.update(s);drawHost(ctx,poses,heads,tl,words,t,true);drawCaption(ctx,list,t);
 const bad=Object.entries(s).flat(2).filter(v=>typeof v=='number'&&!Number.isFinite(v));
 if(bad.length||!cam.position.toArray().every(Number.isFinite))throw Error('bad number at '+t.toFixed(2))}
S.updateMatrixWorld();S.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('bad transform '+o.type)});
console.log('dry run OK:',n,'frames,',tl.rows.length,'shots,',tl.end.toFixed(1),'s');
