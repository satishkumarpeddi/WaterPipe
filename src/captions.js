/* The only text over the picture: the voice-over, 2-4 words at a time, spoken word in orange. */
import{CAPTION,HANDLE}from'./config.js';
export function chunks(timing){const out=[];for(const s of timing){const W=s.words;let i=0;while(i<W.length){const n=W.length-i==2||W.length-i==4?2:3;const c=W.slice(i,i+n);i+=n;out.push({t0:c[0][0],t1:c[c.length-1][1],words:c,end:s.t1})}}
 out.forEach((c,i)=>{const next=out[i+1];c.until=next&&next.t0<c.end+.2?next.t0:c.end+.15});return out}
export function drawCaption(g,list,t){const c=list.find(c=>t>=c.t0&&t<c.until);if(!c)return;
 const k=c.words.findLastIndex(w=>t>=w[0]),text=c.words.map(w=>w[2]);
 g.font=`700 ${CAPTION.px}px 'TE',sans-serif`;g.textAlign='left';g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#05070a';
 const sp=12,wd=text.map(w=>g.measureText(w).width),total=wd.reduce((a,b)=>a+b,0)+sp*(text.length-1),f=Math.min(1,CAPTION.max/total);
 g.save();g.translate(360-total*f/2,CAPTION.y);g.scale(f,f);let x=0;text.forEach((w,j)=>{g.strokeText(w,x,0);g.fillStyle=j==k?CAPTION.hi:'#fff';g.fillText(w,x,0);x+=wd[j]+sp});g.restore()}
/* Channel watermark, top-left. Dark outline keeps it readable on bright and dark shots. */
export function drawHandle(g){g.save();g.globalAlpha=.65;g.font='700 26px sans-serif';g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#05070a';g.fillStyle='#fff';g.strokeText(HANDLE,28,64);g.fillText(HANDLE,28,64);g.restore()}
