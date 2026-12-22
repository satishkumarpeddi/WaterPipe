/* The hero: a three-floor cutaway house, its roof tank, pump, sump, pipes, taps and the water in them. */
import*as T from'three';
import{MAT,M,add,mesh,box,cyl,ball,torus,tube,rng,instances,rbox,sm,L}from'./util.js';
import{FH,ROOF,STAND,TANK,TAP_Y,COL}from'./config.js';

const Y=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3();
/* a cylinder that can be re-stretched between two points every frame */
export function seg(p,r,mat){const m=mesh(new T.CylinderGeometry(r,r,1,18,1,mat.transparent),mat,p,0,0,0);m.castShadow=!mat.transparent;
 m.set=(a,b)=>{A.set(...a);B.set(...b).sub(A);const n=B.length();m.visible=n>.001;m.position.copy(A).addScaledVector(B,.5);m.scale.set(1,n||1,1);m.quaternion.setFromUnitVectors(Y,B.normalize())};return m}
/* points and length helpers for moving water */
function along(pts,u){let total=0;const l=pts.slice(1).map((p,i)=>{const d=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1],p[2]-pts[i][2]);total+=d;return d});let s=u*total,i=0;while(i<l.length-1&&s>l[i])s-=l[i++];const k=l[i]?s/l[i]:0;return[0,1,2].map(j=>L(pts[i][j],pts[i+1][j],k))}
const DUMMY=new T.Object3D();
function beads(p,n,r,mat){const m=new T.InstancedMesh(new T.SphereGeometry(r,10,8),mat,n);m.frustumCulled=false;p.add(m);
 m.set=(fn,k=1)=>{for(let i=0;i<n;i++){const q=fn(i,n);DUMMY.position.set(...q);DUMMY.scale.setScalar(k);DUMMY.updateMatrix();m.setMatrixAt(i,DUMMY.matrix)}m.instanceMatrix.needsUpdate=true};return m}

export function buildHouse(S){
 const H=add(S,new T.Group());
 const wall=M('#ead3b0',0,.85),inner=M('#f3e7cf',0,.9),terra=M('#bb6347',0,.8),
  front=M('#e7c393',0,.85,{transparent:true}),frame=M('#6b4632',0,.6,{transparent:true}),glass=M('#6ea3bd',.6,.1,{transparent:true});
 /* shell: slabs, side and back walls */
 for(let f=0;f<=3;f++)box(H,8.4,.22,6.2,MAT.conc,0,f*FH-.02,-3);
 box(H,8,ROOF,.2,inner,0,ROOF/2,-6);box(H,.22,ROOF,6,wall,-4.1,ROOF/2,-3);box(H,.22,ROOF,6,terra,4.1,ROOF/2,-3);
 /* parapet around the terrace */
 for(const[w,d,x,z]of[[8.4,.2,0,-6],[.2,6.2,-4.1,-3],[.2,6.2,4.1,-3],[2.6,.2,2.9,0],[2.6,.2,-2.9,0]]){box(H,w,.8,d,wall,x,ROOF+.5,z);box(H,w+.1,.1,d+.1,terra,x,ROOF+.95,z)}
 /* front wall with windows: fades away for cutaway shots */
 const faces=add(H,new T.Group());
 for(let f=0;f<3;f++){const y=f*FH;
  box(faces,8,.9,.12,front,0,y+.56,0);box(faces,8,.55,.12,front,0,y+2.82,0);
  for(const[x,w]of[[-3.6,.8],[0,1.6],[3.6,.8]])box(faces,w,1.55,.12,front,x,y+1.78,0);
  for(const x of[-2,2]){box(faces,2.4,1.55,.05,glass,x,y+1.78,0);for(const d of[-1.2,0,1.2])box(faces,.09,1.6,.14,frame,x+d,y+1.78,0);box(faces,2.6,.09,.3,frame,x,y+1,0.06)}}
 /* rooms on every floor: trough sink, tap, shelf, lamp */
 const water=M(COL.water,.1,.08,{transparent:true,opacity:.82,emissive:'#075e86',emissiveIntensity:.55});
 const taps=TAP_Y.map((ty,f)=>{const y=f*FH,g=add(H,new T.Group());
  box(g,3.2,.3,1,MAT.wood,2,y+.24,-1.4);box(g,3.3,.06,1.1,MAT.steel,2,y+.42,-1.4);
  for(const dz of[-.53,.53])box(g,3.3,.14,.05,MAT.chrome,2,y+.5,-1.4+dz);for(const x of[.36,2,3.64])box(g,.05,.14,1.1,MAT.chrome,x,y+.5,-1.4);
  box(g,.16,ty-y+.2,.4,MAT.white,-.12,y+(ty-y+.2)/2,-1.75);
  tube(g,[[0,ty,-1.4],[.3,ty,-1.4],[.46,ty+.06,-1.4],[.58,ty,-1.4],[.6,ty-.08,-1.4]],.055,MAT.chrome,20);
  cyl(g,.085,.16,MAT.chrome,.3,ty+.04,-1.4);const handle=add(g,new T.Group(),.3,ty+.15,-1.4);box(handle,.34,.05,.09,MAT.chrome,.12,0,0);
  box(g,2.4,.08,.4,MAT.wood,-2.3,y+2.1,-5.7);for(let i=0;i<5;i++)cyl(g,.14,.34,M(['#c4783a','#d9d9d9','#7aa06a'][i%3],.6,.35),-3.2+i*.45,y+2.31,-5.7);
  ball(g,.13,M('#fff1c9',0,.4,{emissive:'#ffd27d',emissiveIntensity:1}),1.2,y+2.85,-3);
  box(g,2.6,.85,.8,M('#4f7d78',0,.6),-2.4,y+.54,-5.4);box(g,2.7,.08,.9,MAT.conc,-2.4,y+1,-5.4);
  const stream=beads(g,110,.05,water),splash=beads(g,26,.035,water);
  return{y,ty,handle,stream,splash}});

 /* roof stand and tank */
 const stand=[[-.85,-.85],[.85,-.85],[-.85,.85],[.85,.85]].map(([dx,dz])=>({m:seg(H,.09,MAT.dark),x:TANK.x+dx,z:TANK.z+dz}));
 const tank=add(H,new T.Group(),TANK.x,ROOF+STAND,TANK.z);
 box(tank,2.5,.16,2.5,MAT.conc,0,-.08,0);
 const r=TANK.r,h=TANK.h,prof=[[0,0],[r*.96,0],[r,.1]];for(let i=1;i<=6;i++){const y=h*i/7;prof.push([r,y-.09],[r*1.055,y-.05],[r*1.055,y+.01],[r,y+.05])}prof.push([r,h],[r*.8,h+.22],[r*.34,h+.3],[r*.34,h+.42],[0,h+.42]);
 const skin=M('#1d2126',.25,.38,{transparent:true,side:T.DoubleSide});
 mesh(new T.LatheGeometry(prof.map(p=>new T.Vector2(...p)),48),skin,tank,0,0,0);
 for(let i=0;i<=6;i++)torus(tank,r*1.02,.012,MAT.black,0,Math.max(.1,h*i/7),0).rotation.x=Math.PI/2;
 const body=mesh(new T.CylinderGeometry(r*.95,r*.95,1,48),M(COL.water,0,.1,{transparent:true,opacity:.62,emissive:'#06597f',emissiveIntensity:.6}),tank,0,0,0,);
 const surf=mesh(new T.CircleGeometry(r*.95,48),M('#9be6ff',.2,.1,{emissive:'#2aa6cf',emissiveIntensity:.5,side:T.DoubleSide}),tank,0,0,0);surf.rotation.x=-Math.PI/2;
 const float=ball(tank,.17,MAT.red,.5,0,.3),rod=seg(tank,.02,MAT.chrome);
 /* air vent on the lid and the overflow pipe */
 tube(tank,[[.2,h+.4,0],[.2,h+.72,0],[.34,h+.84,0],[.5,h+.76,0],[.5,h+.62,0]],.055,MAT.white,24);
 tube(tank,[[-r*.9,h*.93,.2],[-r-.3,h*.93,.25],[-r-.34,h*.6,.25],[-r-.34,.2,.25]],.06,MAT.white,24);
 const drip=beads(tank,14,.045,water);
 const bubbles=beads(tank,16,.035,M('#dff8ff',0,.2,{transparent:true,opacity:.6}));

 /* delivery pipe: clear shell with water and moving beads, so the flow can be followed */
 const clear=M('#cfeaf5',.2,.1,{transparent:true,opacity:.3,depthWrite:false}),core=M(COL.water,0,.2,{emissive:'#0a7fae',emissiveIntensity:.8});
 const pipe=[0,1,2].map(()=>({shell:seg(H,.11,clear),core:seg(H,.055,core)}));
 for(const ty of TAP_Y){const b=seg(H,.085,core);b.set([0,ty,-1.4],[.28,ty,-1.4]);ball(H,.15,MAT.white,0,ty,-1.4)}
 ball(H,.15,MAT.white,0,ROOF+.4,-1.4);ball(H,.15,MAT.white,TANK.x,ROOF+.4,TANK.z);
 for(let y=.6;y<ROOF;y+=1.6)torus(H,.14,.025,MAT.dark,0,y,-1.4).rotation.x=Math.PI/2;
 const flow=beads(H,60,.075,M('#d9f7ff',0,.2,{emissive:'#7fdcff',emissiveIntensity:.9}));

 /* underground sump (left of the house), pump on its pad, and the rising pipe to the tank */
 for(const[w,d,x,z]of[[3,.15,-7.1,-2.4],[.15,3,-8.6,-.9],[.15,3,-5.6,-.9]])box(H,w,2.4,d,MAT.soil,x,-1.45,z);
 box(H,3,.2,3,MAT.conc,-7.1,-2.6,-.9);
 const sump=box(H,2.8,1.5,2.8,M(COL.water,0,.1,{transparent:true,opacity:.6,emissive:'#06597f',emissiveIntensity:.5}),-7.1,-1.7,-.9);
 box(H,1.7,.3,1.3,MAT.conc,-4.9,.15,-.7);
 const up=[0,1,2,3,4].map(()=>seg(H,.085,M('#d9d4c8',.1,.5)));
 const suction=[[-6.8,-2,-.7],[-6.8,.7,-.7],[-5.4,.7,-.7],[-5.2,.55,-.7]];
 for(let i=0;i<3;i++)seg(H,.085,M('#d9d4c8',.1,.5)).set(suction[i],suction[i+1]);
 const rise=beads(H,70,.11,M('#2fd4ff',0,.2,{emissive:'#1fb6e8',emissiveIntensity:1}));
 /* fan with marks so running and stopping are easy to see */
 const fan=add(H,new T.Group(),-4.9,.72,.05);torus(fan,.3,.03,MAT.dark,0,0,0);
 for(let i=0;i<5;i++){const b=add(fan,new T.Group());b.rotation.z=i*Math.PI*2/5;box(b,.08,.25,.02,i?MAT.chrome:MAT.yellow,0,.14,0)}
 ball(fan,.06,MAT.dark,0,0,0);
 const lamp=M('#fff',0,.4,{emissive:'#ff4d4d',emissiveIntensity:1.2});box(H,.5,.7,.18,MAT.dark,-4,1.5,.05);ball(H,.09,lamp,-4,1.65,.17);

 /* wordless force arrows: gravity on the water, pressure in the pipe, air into the vent */
 const arrow=(mat,n,len=.55)=>{const g=add(H,new T.Group());const list=[...Array(n)].map(()=>{const a=add(g,new T.Group());cyl(a,.05*len/.55,len,mat,0,len/2,0);mesh(new T.ConeGeometry(.15*len/.55,.3*len/.55,16),mat,a,0,-.12,0).rotation.x=Math.PI;return a});return{g,list}};
 const gold=M('#ffc02e',.2,.4,{emissive:'#ff9d00',emissiveIntensity:.8}),
  grav=arrow(gold,7,.9),push=arrow(M('#ff7a3d',.2,.4,{emissive:'#ff5a14',emissiveIntensity:.8}),6,.45),air=arrow(M('#ffffff',0,.5,{emissive:'#bfe8ff',emissiveIntensity:.6}),3,.3);

 return{materials:{front},update(s){
  const{t,wallA,tankA,level,pump,lift,open}=s,base=ROOF+STAND+lift;
  front.opacity=frame.opacity=wallA;glass.opacity=wallA*.8;faces.visible=wallA>.02;front.depthWrite=wallA>.5;
  skin.opacity=tankA;skin.depthWrite=tankA>.9;
  tank.position.y=base;for(const q of stand)q.m.set([q.x,ROOF,q.z],[q.x,base-.1,q.z]);
  const wh=Math.max(.02,level*h*.96);body.scale.y=wh;body.position.y=wh/2+.04;surf.position.y=wh+.045+Math.sin(t*3)*.008*(pump+open);
  float.position.y=wh+.1;rod.set([.5,wh+.1,.3],[r*.95,h*.9,.3]);
  drip.visible=s.over>0;drip.set((i,n)=>{const u=(t*1.6+i/n)%1;return[-r-.34,.2-u*u*(STAND-.1),.25]},s.over);
  bubbles.visible=pump>0;bubbles.set((i,n)=>{const u=(t*1.3+i/n)%1;return[.55*Math.cos(i*2.4)*(.3+u*.5),wh*(1-u)+.05,.55*Math.sin(i*2.4)*(.3+u*.5)]});
  /* delivery pipe follows the tank height */
  const path=[[TANK.x,base,TANK.z],[TANK.x,ROOF+.4,TANK.z],[0,ROOF+.4,-1.4],[0,TAP_Y[0],-1.4]];
  pipe.forEach((p,i)=>{p.shell.set(path[i],path[i+1]);p.core.set(path[i],path[i+1])});
  flow.visible=open>0;flow.set((i,n)=>along(path,(t*.22*(1+open)+i/n)%1));
  /* rising pipe from the pump into the top of the tank */
  const rp=[[-4.6,.5,-.7],[-4.35,.5,-.7],[-4.35,base+h+.75,-.7],[TANK.x-.45,base+h+.75,-.7],[TANK.x-.45,base+h+.75,TANK.z],[TANK.x-.45,base+h+.3,TANK.z]];
  up.forEach((m,i)=>m.set(rp[i],rp[i+1]));
  rise.visible=pump>0;rise.set((i,n)=>along(rp,(t*.3+i/n)%1),pump);
  sump.scale.y=1-s.drawn*.45;sump.position.y=-2.45+.75*sump.scale.y;
  fan.rotation.z=-s.spin;lamp.emissive.set(pump>.5?COL.green:COL.red);
  /* taps and jets: the lower the tap, the longer the jet */
  taps.forEach((q,f)=>{const on=s.jet[f],reach=[2.3,1.7,1.1][f]*(1+lift*.14)*on,drop=q.ty-q.y-.47;
   q.handle.rotation.z=on*.55;q.stream.visible=q.splash.visible=on>.02;
   q.stream.set((i,n)=>{const u=(i/n+t*.9%(1/n)*1)%1;return[.6+reach*u+Math.sin(i*7+t*20)*.008*u,q.ty-.1-(drop-.1)*u*u,-1.4+Math.cos(i*5+t*17)*.02*u]},.75+.45*on);
   q.splash.set((i,n)=>{const u=(t*2.2+i/n)%1,a=i*2.4;return[.6+reach+Math.cos(a)*u*.28,q.y+.5+Math.sin(u*Math.PI)*.2,-1.4+Math.sin(a)*u*.28]})});
  grav.g.visible=s.gravity>0;grav.list.forEach((a,i)=>{const u=(t*.7+i/7)%1,q=i*2.4;a.position.set(TANK.x+(i?Math.cos(q)*.62:0),base+2.1-u*1.6,TANK.z+(i?Math.sin(q)*.62:.2));a.scale.setScalar(s.gravity*Math.sin(u*Math.PI))});
  push.g.visible=s.push>0;push.list.forEach((a,i)=>{const u=(t*.5+i/6)%1;a.position.set(-.45,L(ROOF,.9,u),-1.3);a.scale.setScalar(s.push*(.55+u*.8))});
  air.g.visible=s.vent>0;air.list.forEach((a,i)=>{const u=(t*.9+i/3)%1;a.position.set(TANK.x+.5,base+h+1.35-u*.6,TANK.z);a.scale.setScalar(s.vent*Math.sin(u*Math.PI))});
 }};
}
