import * as T from 'three';
import{RoundedBoxGeometry}from'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
export const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const L=(a,b,k)=>a+(b-a)*k;
export const rng=(seed=7)=>()=>(seed=seed*16807%2147483647)/2147483647;
export const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};
export const tex=(w,h,draw,rx=1,ry=1)=>{const t=new T.CanvasTexture(canvas(w,h,draw));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const speckle=(base,dark,n,size=2,seed=3)=>(g,w,h)=>{const r=rng(seed);g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=`rgba(${r()<dark?'0,0,0':'255,255,255'},${r()*.09})`;g.fillRect(r()*w,r()*h,size+r()*size,size+r()*size)}};
export const M=(color,metalness=.1,roughness=.6,o={})=>new T.MeshStandardMaterial({color,metalness,roughness,...o});
const brushed=(g,w,h)=>{const r=rng(11);g.fillStyle='#d6dade';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${r()<.5?'70,75,85':'255,255,255'},.07)`;g.fillRect(r()*w,0,1,h)}};
const tile=o=>M('#ffffff',0,.9,o);
export const MAT={
 steel:M('#c3cad1',.9,.3,{map:tex(256,256,brushed)}),
 chrome:M('#e6ebf0',1,.16),dark:M('#3a3f47',.65,.45),black:M('#17191d',.3,.6),rubber:M('#1c1d20',0,.85),
 conc:tile({color:'#b4b1a8'}),brick:tile({color:'#b96f52'}),grass:tile({color:'#6f8a45'}),soil:tile({color:'#8a5f42'}),asphalt:tile({color:'#3a3d42'}),
 yellow:M('#e8ae1c',.4,.4),red:M('#c4372c',.4,.4),white:M('#eceae4',.1,.55),wood:M('#8a5a36',0,.7),
};
/* [material, texture set, repeat x, repeat y]: applied when the textures load */
export const SURF=[[MAT.conc,'concrete',2,2],[MAT.brick,'brick',6,1],[MAT.grass,'grass',120,120],[MAT.soil,'soil',3,2],[MAT.asphalt,'asphalt',60,2]];
export const add=(parent,obj,x=0,y=0,z=0,shadow=true)=>{obj.position.set(x,y,z);parent.add(obj);if(obj.isMesh){obj.castShadow=shadow;obj.receiveShadow=true}return obj};
export const mesh=(geo,mat,p,x,y,z)=>add(p,new T.Mesh(geo,mat),x,y,z);
export const rbox=(w,h,d,r=.04)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,Math.min(w,h,d)*.3));
export const box=(p,w,h,d,mat,x=0,y=0,z=0)=>mesh(rbox(w,h,d),mat,p,x,y,z);
export const cyl=(p,r,h,mat,x=0,y=0,z=0,axis='y',seg=28)=>{const o=mesh(new T.CylinderGeometry(r,r,h,seg),mat,p,x,y,z);if(axis=='x')o.rotation.z=Math.PI/2;if(axis=='z')o.rotation.x=Math.PI/2;return o};
export const ball=(p,r,mat,x,y,z)=>mesh(new T.SphereGeometry(r,20,14),mat,p,x,y,z);
export const torus=(p,r,t,mat,x,y,z,arc=Math.PI*2)=>mesh(new T.TorusGeometry(r,t,10,48,arc),mat,p,x,y,z);
export const tube=(p,pts,r,mat,seg=40)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),seg,r,8),mat,p,0,0,0);
/* bolt heads: one instanced mesh for a list of [x,y,z] points, heads facing `axis` */
export function bolts(p,pts,r=.025,axis='z',mat=MAT.dark){const g=new T.CylinderGeometry(r,r,r*.9,6);if(axis=='x')g.rotateZ(Math.PI/2);if(axis=='z')g.rotateX(Math.PI/2);
 const m=new T.InstancedMesh(g,mat,pts.length),o=new T.Object3D();pts.forEach((q,i)=>{o.position.set(...q);o.updateMatrix();m.setMatrixAt(i,o.matrix)});p.add(m);return m}
/* many copies of one geometry: items = [{p:[x,y,z], s:[x,y,z]?, ry?, c?}] */
export function instances(p,geo,mat,items,shadow=false){const m=new T.InstancedMesh(geo,mat,items.length),o=new T.Object3D(),c=new T.Color();
 items.forEach((it,i)=>{o.position.set(...it.p);o.scale.set(...(it.s||[1,1,1]));o.rotation.set(0,it.ry||0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(it.c)m.setColorAt(i,c.set(it.c))});
 m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();p.add(m);return m}
export{mergeGeometries};
