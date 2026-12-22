import*as T from'three';
import{EXRLoader}from'three/examples/jsm/loaders/EXRLoader.js';
import{GLTFLoader}from'three/examples/jsm/loaders/GLTFLoader.js';
import A from'./_assets.js';
import timing from'../Assests/timing.json';
import{W,H,TAIL}from'./config.js';
import{SURF,add}from'./util.js';
import{buildWorld}from'./world.js';
import{buildHouse}from'./house.js';
import{timeline,camera,state}from'./film.js';
import{chunks,drawCaption}from'./captions.js';
import{drawHost,headX}from'./host.js';

const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search),render=Q.has('render');
const image=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const tl=timeline(timing,TAIL),list=chunks(timing),words=timing.flatMap(s=>s.words);

async function start(){
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.95;
 const scene=new T.Scene();scene.fog=new T.Fog('#cfd8dc',80,520);
 const cam=new T.PerspectiveCamera(45,W/H,.1,1500);
 /* key light: warm sun; fill: the HDRI sky */
 const sun=new T.DirectionalLight('#ffe2b8',2.6);sun.position.set(22,34,28);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:28,bottom:-14,near:1,far:110});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
 scene.add(sun,new T.HemisphereLight('#bcd8ff','#7a6450',.55));
 const env=await new EXRLoader().loadAsync(A.sky);env.mapping=T.EquirectangularReflectionMapping;
 scene.environment=new T.PMREMGenerator(gl).fromEquirectangular(env).texture;scene.environmentIntensity=.6;
 const texture=new T.TextureLoader();
 await Promise.all(SURF.flatMap(([mat,set,rx,ry])=>[['map','color'],['normalMap','normal'],['roughnessMap','rough']].map(async([slot,f])=>{
  const src=A[`tex/${set}_${f}`];if(!src)return;const x=await texture.loadAsync(src);x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(rx,ry);x.anisotropy=8;
  if(slot=='map')x.colorSpace=T.SRGBColorSpace;mat[slot]=x;mat.needsUpdate=true})));
 const world=buildWorld(scene),house=buildHouse(scene);
 /* real models: scaled to a target height in metres, standing on their base */
 const loader=new GLTFLoader(),model=async(name,h,places)=>{const src=A['glb/'+name];if(!src)return;
  const{scene:m}=await loader.loadAsync(src),b=new T.Box3().setFromObject(m),s=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3());
  m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
  for(const[x,y,z,ry=0]of places){const g=add(scene,new T.Group(),x,y,z),copy=m.clone();g.rotation.y=ry;g.scale.setScalar(s);copy.position.set(-c.x,-b.min.y,-c.z);g.add(copy)}};
 await Promise.all([
  model('water_pump',.6,[[-4.9,.3,-.7]]),
  model('three-storey-house',10,[[-17,0,-9],[19,0,-14,-.3],[-30,0,34,Math.PI]]),
  model('modern-two-story-house',7,[[16,0,1,-.2],[-18,0,4,.25],[26,0,34,Math.PI]]),
  model('old_office_building',18,[[-34,0,-18,.3],[36,0,-24,-.4]]),
 ]);
 const font=new FontFace('TE',`url(${A.font})`);await font.load();document.fonts.add(font);
 const images={},heads={};
 for(const k in A)if(k.startsWith('host/')){const n=k.slice(5);images[n]=await image(A[k]);heads[n]=headX(images[n])}

 const out=document.createElement('canvas'),g=out.getContext('2d');document.body.prepend(out);
 const opt={cap:Q.get('captions')!='0',host:Q.get('host')!='0',emo:Q.get('emojis')!='0'};
 const size=h=>{const w=h==720?720:1080;out.width=w;out.height=w*16/9;gl.setSize(out.width,out.height,false)};
 size(+Q.get('h')||1080);
 function frame(t){
  camera(cam,tl,t);
  /* lift the subject to about 40% of the frame, clear of captions and host */
  cam.setViewOffset(W,H,0,H*.08,W,H);cam.updateProjectionMatrix();
  world.update(t);house.update(state(tl,t));gl.render(scene,cam);
  g.setTransform(1,0,0,1,0,0);g.drawImage(gl.domElement,0,0,out.width,out.height);
  g.setTransform(out.width/W,0,0,out.width/W,0,0);
  if(opt.host)drawHost(g,images,heads,tl,words,t,opt.emo);
  if(opt.cap)drawCaption(g,list,t);
 }
 if(render){window.frame=(t)=>{frame(t);return out.toDataURL('image/jpeg',.94)};window.duration=tl.end;return}

 const voice=new Audio(A.voice),seek=$('seek');seek.max=tl.end;let playing=false,clock=0,last=0,rec=null,audio;
 const stop=()=>{playing=false;voice.pause();$('play').textContent='Play';if(rec){rec.stop();rec=null}};
 const play=()=>{if(clock>=tl.end)clock=0;playing=true;last=performance.now();if(clock<voice.duration){voice.currentTime=clock;voice.play()}$('play').textContent='Pause'};
 $('play').onclick=()=>playing?stop():play();
 seek.oninput=()=>{stop();clock=+seek.value;frame(clock)};
 for(const k of['cap','host','emo'])$(k).onchange=e=>{opt[k]=e.target.checked;frame(clock)};
 $('size').onchange=e=>{size(+e.target.value);frame(clock)};
 $('rec').onclick=()=>{stop();clock=0;
  if(!audio){const ctx=new AudioContext(),src=ctx.createMediaElementSource(voice),dest=ctx.createMediaStreamDestination();src.connect(dest);src.connect(ctx.destination);audio={ctx,dest}}
  audio.ctx.resume();const stream=new MediaStream([...out.captureStream(30).getVideoTracks(),...audio.dest.stream.getAudioTracks()]);
  const type=['video/mp4;codecs=avc1,mp4a','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)),parts=[];
  rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:12e6});rec.ondataavailable=e=>parts.push(e.data);
  rec.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type}));a.download='water.'+(type.includes('mp4')?'mp4':'webm');a.click()};
  rec.start();play();$('msg').textContent='Recording: keep this tab visible'};
 const tick=now=>{if(playing){clock=!voice.paused&&!voice.ended?voice.currentTime:clock+(now-last)/1000;last=now;if(clock>=tl.end){clock=tl.end;stop()}seek.value=clock;frame(clock)}requestAnimationFrame(tick)};
 frame(0);$('msg').textContent='';requestAnimationFrame(tick);
}
start().catch(e=>{console.error(e);window.failed=String(e);const m=$('msg');if(m)m.textContent='Error: '+e.message});
