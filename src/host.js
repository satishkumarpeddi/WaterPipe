/* The host: flat poses from the character sheet, bottom strip, walks between sides, emoji beside his head. */
import{HOST_SCALE,HOST_FULL,HOST_BUST,HOST_SIT,HOST_X}from'./config.js';
import{sm,L}from'./util.js';
const FLOOR=1274,height=p=>HOST_SCALE*(p=='front'||p=='side'?HOST_FULL:p=='sit'?HOST_SIT:HOST_BUST);
/* where the head is in each sprite: average x of the opaque pixels in its top 18% */
export function headX(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height*.18|0;const g=c.getContext('2d');g.drawImage(img,0,0);
 const d=g.getImageData(0,0,c.width,c.height).data;let s=0,n=0;for(let i=3;i<d.length;i+=4)if(d[i]>128){s+=(i>>2)%c.width;n++}return n?s/n/c.width:.5}
export function drawHost(g,images,heads,tl,words,t,emojiOn){
 const i=tl.index(t),r=tl.rows[i];
 /* the side he stands on alternates, but stays put while hidden */
 const side=n=>HOST_X[n%2],x1=side(i),x0=i?side(i-1):x1;
 if(r.hide)return;
 const walk=x0!=x1&&!tl.rows[i-1]?.hide?sm(0,.8,t-r.t0):1,moving=walk<1;
 const pose=moving?'side':r.pose,img=images[pose],x=L(x0,x1,walk);
 const talking=words.some(w=>t>=w[0]&&t<w[1]);
 const h=height(pose)*(1+(talking?.012*Math.abs(Math.sin(t*11)):0)),w=h*img.width/img.height;
 const bob=moving?Math.abs(Math.sin(t*12))*7:0,breathe=1+Math.sin(t*2.1)*.008;
 g.save();g.translate(x,FLOOR-bob);g.scale(moving&&x1<x0?-1:1,breathe);g.drawImage(img,-w/2,-h,w,h);g.restore();
 const age=t-r.t0-.25;
 if(!emojiOn||moving||age<0||age>3)return;
 const hx=x+(heads[pose]-.5)*w,dir=hx<360?1:-1,pop=sm(0,.25,age)*(1-sm(2.75,3,age));
 g.save();g.globalAlpha=pop;g.font=`${60*(.6+.4*pop)}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
 g.textAlign='center';g.textBaseline='middle';g.fillText(r.emoji,hx+dir*74,FLOOR-h+34+Math.sin(t*4)*4);g.restore();
}
