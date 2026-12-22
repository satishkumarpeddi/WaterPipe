/* Surroundings in three layers: the street around the house (near), the neighbourhood (middle), hazed town and hills (far). */
import*as T from'three';
import{MAT,M,add,mesh,box,cyl,ball,tex,rng,instances,rbox,tube}from'./util.js';

export function buildWorld(S){
 const R=rng(41),W=new T.Group();S.add(W);
 const sky=new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{sun:{value:new T.Vector3(.35,.5,.45).normalize()}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 sun;varying vec3 v;void main(){float h=max(v.y,0.);vec3 c=mix(vec3(.90,.84,.74),vec3(.38,.62,.85),smoothstep(0.,.22,h));
   c=mix(c,vec3(.10,.30,.63),smoothstep(.22,.9,h));float s=max(dot(v,sun),0.);c+=vec3(1.,.80,.50)*(pow(s,600.)*.6+pow(s,8.)*.14);gl_FragColor=vec4(c,1.);}`}));
 W.add(sky);
 const puff=tex(256,128,g=>{const r=rng(5);for(let i=0;i<60;i++){const x=40+r()*176,y=50+r()*35,q=12+r()*30,a=g.createRadialGradient(x,y,0,x,y,q);a.addColorStop(0,'rgba(255,255,255,.35)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(x-q,y-q,2*q,2*q)}});
 const clouds=[...Array(16)].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false,fog:false,opacity:.75}));s.position.set(-420+R()*840,90+R()*140,-320-R()*220);s.scale.set(110+R()*110,42+R()*32,1);W.add(s);s.userData.x=s.position.x;return s});

 /* ground, built around the open sump pit (x -8.6..-5.6, z -2.4..0.6) */
 const G=(x0,x1,z0,z1)=>box(W,x1-x0,.4,z1-z0,MAT.grass,(x0+x1)/2,-.22,(z0+z1)/2);
 G(-350,350,-350,-2.4);G(-350,350,.6,350);G(-350,-8.6,-2.4,.6);G(-5.6,350,-2.4,.6);
 box(W,12,.05,7,MAT.conc,0,0,3.4);
 /* road, markings, kerbs */
 box(W,600,.06,7,MAT.asphalt,0,.02,13);box(W,600,.18,.5,MAT.conc,0,.08,9.2);box(W,600,.18,.5,MAT.conc,0,.08,16.8);
 instances(W,rbox(1.8,.02,.14),M('#f0ead2',0,.8),[...Array(100)].map((_,i)=>({p:[-200+i*4,.06,13]})));
 /* compound wall with a gate gap */
 for(const[x,w]of[[-6.6,7],[7,6.6]]){box(W,w,1,.22,MAT.brick,x,.5,7.4);box(W,w,.1,.32,MAT.conc,x,1.05,7.4)}
 for(const x of[-10,-3.1,3.7,10.3])box(W,.36,1.35,.36,MAT.conc,x,.67,7.4);
 /* poles and sagging wires */
 for(let x=-60;x<=60;x+=15){cyl(W,.09,8,MAT.dark,x,4,18);box(W,.1,.1,1.4,MAT.dark,x,7.7,18);
  if(x<60)for(const z of[17.5,18.5])tube(W,[[x,7.75,z],[x+7.5,7.25,z],[x+15,7.75,z]],.012,MAT.black,12)}

 /* MIDDLE and FAR town: coloured blocks with window rows and roof tanks, hundreds of instances */
 const facade=(base,cols,rows,seed)=>{const r=rng(seed);return M('#fff',.05,.8,{map:tex(256,256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);const w=256/cols,h=256/rows;
  for(let c=0;c<cols;c++)for(let j=0;j<rows;j++){const x=c*w+w*.2,y=j*h+h*.22;g.fillStyle='#efe9dc';g.fillRect(x-3,y-3,w*.6+6,h*.55+6);g.fillStyle=r()<.2?'#d9a85c':'#35566e';g.fillRect(x,y,w*.6,h*.55);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-4,y+h*.55+3,w*.6+8,5)}
  g.fillStyle='rgba(0,0,0,.18)';for(let j=1;j<rows;j++)g.fillRect(0,j*h-2,256,3)})})};
 const skins=['#e2c9a0','#c97f62','#8fb0b8','#e6d58f','#d9a0a0','#e9e4d8','#9db58a'].map((c,i)=>facade(c,3+i%3,3,i+9));
 const blocks=[];
 for(let row=0;row<11;row++)for(let i=0;i<34;i++){const x=-264+i*16+R()*7,z=-34-row*19-R()*8;if(x<-18&&x>-56&&z>-44)continue;
  blocks.push({x,z,w:5+R()*5,h:3.4+R()*(row>4?13:7),d:5+R()*4,i:(row*3+i)%7})}
 for(let i=0;i<40;i++){const x=-240+i*12+R()*5;blocks.push({x,z:36+R()*20,w:6+R()*4,h:3.4+R()*6,d:6,i:i%7})}
 skins.forEach((m,i)=>instances(W,new T.BoxGeometry(1,1,1),m,blocks.filter(b=>b.i==i).map(b=>({p:[b.x,b.h/2,b.z],s:[b.w,b.h,b.d]}))));
 instances(W,new T.BoxGeometry(1,1,1),MAT.conc,blocks.map(b=>({p:[b.x,b.h+.15,b.z],s:[b.w+.4,.3,b.d+.4]})));
 instances(W,new T.CylinderGeometry(.8,.85,1.5,12),M('#22262b',.2,.5),blocks.map(b=>({p:[b.x+b.w*.22,b.h+1.05,b.z]})));
 /* trees */
 const trees=[...Array(520)].map(()=>{let x=-220+R()*440,z=-200+R()*260;if(Math.abs(x)<20&&z>-14&&z<40)x+=x<0?-22:22;if(z>8&&z<20)z=24;return{x,z,s:.7+R()*.9}});
 instances(W,new T.CylinderGeometry(.12,.2,2,6),MAT.wood,trees.map(t=>({p:[t.x,t.s,t.z],s:[t.s,t.s,t.s]})));
 for(const[c,dy,k]of[['#3f6d2c',2.6,1.3],['#5c8a36',3.3,.95]])instances(W,new T.IcosahedronGeometry(1,1),M(c,0,.95),trees.map(t=>({p:[t.x,dy*t.s,t.z],s:[k*t.s,k*t.s*.85,k*t.s]})));
 /* palms beside the house */
 const palms=[[-12,3],[11,-2],[13,5],[-14,-8]].map(([x,z],n)=>{const g=add(W,new T.Group(),x,0,z),h=6+n%3;
  tube(g,[[0,0,0],[.15,h*.4,0],[.45,h*.75,0],[.6,h,0]],.16,MAT.wood,16);const crown=add(g,new T.Group(),.6,h,0);
  const leaf=M('#3e7d33',0,.8,{side:T.DoubleSide});
  for(let i=0;i<9;i++){const f=new T.PlaneGeometry(2.8,.55,10,1),p=f.attributes.position;for(let v=0;v<p.count;v++){const u=(p.getX(v)+1.4)/2.8;p.setY(v,p.getY(v)*(1-u*.85));p.setZ(v,p.getZ(v));p.setX(v,u*2.8);}
   f.rotateX(-Math.PI/2);for(let v=0;v<p.count;v++){const u=p.getX(v)/2.8;p.setY(v,u*1.1-u*u*1.9)}f.computeVertexNormals();const m=mesh(f,leaf,crown,0,0,0);m.rotation.y=i*.7}
  return crown});
 /* birds and passing vehicles */
 const wing=new T.BufferGeometry().setFromPoints([[0,0,0],[-.6,.18,.15],[-.1,0,.25],[0,0,0],[.1,0,.25],[.6,.18,.15]].map(a=>new T.Vector3(...a)));wing.computeVertexNormals();
 const birds=[...Array(11)].map((_,i)=>mesh(wing,new T.MeshBasicMaterial({color:'#2b2f36',side:T.DoubleSide}),W,0,0,0));
 const car=(c)=>{const g=add(W,new T.Group());box(g,3.4,.7,1.6,M(c,.5,.35),0,.65,0);box(g,1.9,.65,1.5,M(c,.5,.35),-.2,1.25,0);box(g,1.7,.45,1.55,M('#24384a',.8,.15),-.2,1.27,0);
  for(const x of[-1.1,1.1])for(const z of[-.8,.8])cyl(g,.34,.25,MAT.rubber,x,.34,z,'z',16);return g};
 const cars=['#d8b13a','#c4372c','#2f6fa8','#e9e7e1','#2f8f57'].map(car);

 return{update(t){clouds.forEach((c,i)=>c.position.x=c.userData.x+t*(.6+i%3*.2));
  birds.forEach((b,i)=>{const a=t*.22+i*.19;b.position.set(Math.cos(a)*(26+i),21+i%4+Math.sin(t+i)*.5,-20+Math.sin(a)*15);b.rotation.y=-a;b.scale.y=Math.sin(t*9+i)});
  palms.forEach((p,i)=>p.rotation.z=Math.sin(t*1.3+i)*.04);
  cars.forEach((c,i)=>{const d=i%2?-1:1;c.position.set(d*(((i*27+t*(5+i*.7))%130)-65),0,d>0?11.4:14.6);c.rotation.y=d>0?0:Math.PI})}};
}
