/* The storyboard. One row per narration sentence; times come from Assests/timing.json.
   cam: [position, target, fov] from -> to. pose/emoji drive the host; hide = close-up without him. */
import{sm,L}from'./util.js';
export const ROWS=[
 /* 01 you open a tap */      {a:[[5,3,7],[.5,1.4,-1.4],45],b:[[2.4,1.8,2.6],[.8,1,-1.4],38],pose:'explain',emoji:'🚰'},
 /* 02 no motor running */    {a:[[-2,2.4,6],[-4.6,1,0],42],b:[[-3.8,1.4,3],[-4.9,.8,0],32],pose:'shock',emoji:'❗'},
 /* 03 who pushes? */         {a:[[5,2.5,11],[0,2.5,-1.4],50],b:[[5,11,13],[-.4,9,-1.5],50],pose:'think',emoji:'🤔'},
 /* 04 look overhead */       {a:[[4,9.9,9],[-1.6,11.6,-1.6],52],b:[[2,10,5],[-1.6,12,-1.6],46],pose:'point',emoji:'👆'},
 /* 05 motor fills tank */    {a:[[-15,6,22],[-3.5,5,-1],50],b:[[-11,11,18],[-3,7,-1],46],pose:'explain',emoji:'⚙️'},
 /* 06 full, motor stops */   {a:[[3,13.5,6],[-1.6,11.9,-1.6],40],b:[[1.6,13,4.4],[-1.6,12,-1.6],36],pose:'thumbs',emoji:'🛑'},
 /* 07 now gravity */         {a:[[-9,11,8],[-1.6,11.6,-1.6],40],b:[[-6,12.5,6.5],[-1.6,11.8,-1.6],36],pose:'front',emoji:'🌍'},
 /* 08 earth pulls; vent */   {a:[[-1.6,15.5,7],[-1.6,12,-1.6],36],b:[[0,14,4.6],[-1.6,11.8,-1.6],34],pose:'explain',emoji:'⬇️',hide:1},
 /* 09 weight pushes pipe */  {a:[[-4,10.5,7],[-.3,9.2,-1.4],42],b:[[-4,3.5,7],[-.2,2.8,-1.4],42],pose:'point',emoji:'💪'},
 /* 10 water jumps out */     {a:[[3.8,1.9,2.4],[1,.9,-1.4],34],b:[[1.7,1.3,1.9],[1.4,.7,-1.4],30],pose:'laugh',emoji:'💦',hide:1},
 /* 11 higher = more */       {a:[[9,7,24],[0,7,-2],50],b:[[6,11,27],[-.5,9,-2],50],pose:'explain',emoji:'📈'},
 /* 12 lower floors fast */   {a:[[6,4.5,13],[1,3,-1.4],45],b:[[3,2.6,9],[1.2,2.4,-1.4],42],pose:'thumbs',emoji:'⚡'},
 /* 13 top floor weak */      {a:[[6,8.6,9],[.6,8.3,-1.4],42],b:[[4,10,7],[.2,9.2,-1.5],40],pose:'shrug',emoji:'💧'},
 /* 14 on your own roof */    {a:[[11,13,21],[-1,9,-2],50],b:[[34,34,60],[-5,5,-20],55],pose:'cheer',emoji:'🏠'},
 /* 15 subscribe */           {a:[[-18,17,32],[-1,8,-3],48],b:[[-7,13,26],[-1,8,-2],46],pose:'front',emoji:'🔔'},
];
export function timeline(timing,tail){
 const end=timing.at(-1).t1+tail;
 const rows=ROWS.map((r,i)=>({...r,t0:i?timing[i].t0-.2:0,t1:i<ROWS.length-1?timing[i+1].t0-.2:end}));
 return{rows,end,index:t=>{let i=0;while(i<rows.length-1&&t>=rows[i].t1)i++;return i}};
}
export function camera(cam,tl,t){
 const i=tl.index(t),r=tl.rows[i],k=sm(0,1,(t-r.t0)/(r.t1-r.t0));
 cam.position.set(...[0,1,2].map(j=>L(r.a[0][j],r.b[0][j],k)));
 cam.fov=L(r.a[2],r.b[2],k);
 cam.lookAt(...[0,1,2].map(j=>L(r.a[1][j],r.b[1][j],k)));
}
/* What the water, tank, pump and walls are doing at time t (pure function of t). */
export function state(tl,t){
 const R=tl.rows,T0=i=>R[i-1].t0,T1=i=>R[i-1].t1,at=(i,d=0,len=.5)=>sm(T0(i)+d,T0(i)+d+len,t),
  within=(i,j=i)=>sm(T0(i),T0(i)+.4,t)*(1-sm(T1(j)-.4,T1(j),t));
 const pumpOn=T0(5),pumpOff=T0(6)+.8,pump=at(5,0,.4)*(1-at(6,.8,.4));
 const level=t<pumpOn?.55-.4*sm(T0(4),pumpOn,t):L(.15,.92,sm(pumpOn,pumpOff,t));
 const lift=2.5*at(11,.3,1.6)*(1-at(12,0,.8));
 const tap=Math.max(within(1),within(3),within(9)*at(9,1.5));
 const all=sm(T0(11),T0(11)+.5,t)*(1-sm(T1(13)-.3,T1(13),t));
 const jet=[Math.max(at(1,1)*within(1),within(10),all),all,all];
 return{t,level,pump,lift,jet,
  wallA:1-Math.max(1-sm(T1(3)-.4,T1(3),t),within(9,13)),tankA:1-.65*within(5,9),
  open:Math.max(tap,...jet),drawn:pump*sm(pumpOn,pumpOff,t),
  spin:14*Math.max(0,Math.min(t,pumpOff)-pumpOn),over:0,
  gravity:within(7,8),push:within(9),vent:within(8)};
}
