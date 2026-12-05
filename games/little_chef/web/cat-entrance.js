(()=>{
'use strict';

const bg=new Image(),sheet=new Image(),idle=new Image(),side=new Image(),cast=new Image(),front=new Image(),side8=new Image();bg.src=globalThis.entranceAssets.BG;sheet.src=globalThis.entranceAssets.SHEET;idle.src=globalThis.entranceAssets.IDLE;side.src=globalThis.entranceAssets.SIDE;cast.src=globalThis.entranceAssets.CAST;front.src=globalThis.entranceAssets.FRONT;side8.src=globalThis.entranceAssets.SIDE8;
const canvas=document.querySelector('#customerEntrance'),ctx=canvas.getContext('2d'),status={textContent:''};let catIndex=0,castFrames=[],frontFrames=[],sideWalkFrames=[],idleFrames=[],blinkFrames=[];const traits=[{walk:1,pawGap:.12,rise:1.05,pause:0,ear:4},{walk:1.17,pawGap:.25,rise:1.35,pause:.65,ear:1.3},{walk:1.08,pawGap:.18,rise:1.08,pause:.8,ear:5},{walk:1.42,pawGap:.32,rise:1.7,pause:.7,ear:1}];let frames=[],sideFrames=[],idleFrame=null,start=null,hold=null,ready=false;
function smooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const loaded=Promise.all([bg.decode(),sheet.decode(),idle.decode(),side.decode(),cast.decode(),front.decode(),side8.decode()]).then(()=>{
const cw=sheet.width/4,ch=sheet.height/2;
for(let i=0;i<8;i++){
const cut=document.createElement('canvas');cut.width=cw;cut.height=ch;const c=cut.getContext('2d');c.drawImage(sheet,(i%4)*cw,Math.floor(i/4)*ch,cw,ch,0,0,cw,ch);
const d=c.getImageData(0,0,cut.width,cut.height);let l=cw,r=0,t=ch,b=0;
for(let y=0;y<cut.height;y++)for(let x=0;x<cut.width;x++){let k=(y*cut.width+x)*4+3;d.data[k]=Math.max(0,Math.min(255,(d.data[k]-180)*255/75));if(d.data[k]>220){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}}c.putImageData(d,0,0);
frames.push({image:cut,l,t,w:r-l+1,h:b-t+1});}
for(let i=0;i<8;i++){
 const c=document.createElement('canvas');c.width=Math.floor(side.width/4);c.height=Math.floor(side.height/2);const p=c.getContext('2d');p.drawImage(side,(i%4)*side.width/4,Math.floor(i/4)*side.height/2,side.width/4,side.height/2,0,0,c.width,c.height);
 const d=p.getImageData(0,0,c.width,c.height);let l=c.width,t=c.height,r=0,b=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4+3;d.data[k]=Math.max(0,Math.min(255,(d.data[k]-180)*255/75));if(d.data[k]>220){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}}p.putImageData(d,0,0);sideFrames.push({image:c,l,t,w:r-l+1,h:b-t+1});
}
const c=document.createElement('canvas');c.width=Math.floor(idle.width/4);c.height=Math.floor(idle.height/4);const paint=c.getContext('2d');paint.drawImage(idle,0,0,c.width,c.height,0,0,c.width,c.height);const pixels=paint.getImageData(0,0,c.width,c.height);let bottom=0;
for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4+3;pixels.data[k]=Math.max(0,Math.min(255,(pixels.data[k]-180)*255/75));if(pixels.data[k]>200)bottom=y;}paint.putImageData(pixels,0,0);idleFrame=document.createElement('canvas');idleFrame.width=c.width;idleFrame.height=c.height;idleFrame.getContext('2d').drawImage(c,0,c.height-8-bottom);
for(let n=0;n<3;n++){
 const set=[];
 for(let i=0;i<8;i++){
  const cut=document.createElement('canvas');cut.width=Math.floor(cast.width/4);cut.height=Math.floor(cast.height/6);
  const p=cut.getContext('2d');p.drawImage(cast,(i%4)*cast.width/4,(n*2+Math.floor(i/4))*cast.height/6,cast.width/4,cast.height/6,0,0,cut.width,cut.height);
  const d=p.getImageData(0,0,cut.width,cut.height);let l=cut.width,t=cut.height,r=0,b=0;
  for(let y=0;y<cut.height;y++)for(let x=0;x<cut.width;x++){const k=(y*cut.width+x)*4+3;d.data[k]=Math.max(0,Math.min(255,(d.data[k]-180)*255/75));if(d.data[k]>220){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}}p.putImageData(d,0,0);set.push({image:cut,l,t,w:r-l+1,h:b-t+1});
 }castFrames.push(set);
}
for(let n=0;n<3;n++){
 const set=[];
 for(let i=0;i<4;i++){
  const cut=document.createElement('canvas');cut.width=Math.floor(front.width/4);cut.height=Math.floor(front.height/3);const p=cut.getContext('2d');
  p.drawImage(front,i*front.width/4,n*front.height/3,front.width/4,front.height/3,0,0,cut.width,cut.height);
  const d=p.getImageData(0,0,cut.width,cut.height);let l=cut.width,t=cut.height,r=0,b=0;
  for(let y=0;y<cut.height;y++)for(let x=0;x<cut.width;x++){const k=(y*cut.width+x)*4+3;d.data[k]=Math.max(0,Math.min(255,(d.data[k]-180)*255/75));if(d.data[k]>220){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}}p.putImageData(d,0,0);set.push({image:cut,l,t,w:r-l+1,h:b-t+1});
 }frontFrames.push(set);
}
for(let n=0;n<4;n++)for(let pose=0;pose<2;pose++){
 const c=document.createElement('canvas');c.width=Math.floor(idle.width/4);c.height=Math.floor(idle.height/4);const p=c.getContext('2d');p.drawImage(idle,n*c.width,pose*c.height,c.width,c.height,0,0,c.width,c.height);const d=p.getImageData(0,0,c.width,c.height);let bottom=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4+3;d.data[k]=Math.max(0,Math.min(255,(d.data[k]-180)*255/75));if(d.data[k]>200)bottom=y;}p.putImageData(d,0,0);const frame=document.createElement('canvas');frame.width=c.width;frame.height=c.height;frame.getContext('2d').drawImage(c,0,c.height-8-bottom);(pose?blinkFrames:idleFrames).push(frame);
}
// Shared crop for all eight poses preserves the ground baseline and body size.
for(let cat=0;cat<4;cat++){
 const clips=[],cw=Math.floor(side8.width/8),ch=Math.floor(side8.height/4);let l=cw,t=ch,r=0,b=0;
 for(let col=0;col<8;col++){
  const c=document.createElement('canvas');c.width=cw;c.height=ch;const p=c.getContext('2d');p.drawImage(side8,col*side8.width/8,cat*side8.height/4,side8.width/8,side8.height/4,0,0,cw,ch);const d=p.getImageData(0,0,cw,ch);
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=(y*cw+x)*4+3;d.data[k]=Math.max(0,Math.min(255,(d.data[k]-180)*255/75));if(d.data[k]>220){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}}p.putImageData(d,0,0);clips.push(c);
 }
 sideWalkFrames.push(clips.map(image=>({image,l,t,w:r-l+1,h:b-t+1})));
}
for(const sequence of frontFrames){
 const l=Math.min(...sequence.map(f=>f.l)),t=Math.min(...sequence.map(f=>f.t));
 const r=Math.max(...sequence.map(f=>f.l+f.w)),b=Math.max(...sequence.map(f=>f.t+f.h));
 sequence.forEach(f=>Object.assign(f,{l,t,w:r-l,h:b-t}));
}
for(const source of [sheet,idle,side,cast,front,side8])source.removeAttribute('src');
ready=true;
}).catch(error=>{status.textContent='素材加载失败，请刷新后重试';throw error;});
const slowAmounts=[0,.28,.38,.42];
const doorEntryTime=3.2;
let pawContacts=0;

function entranceTime(seconds){
 return seconds*1.2/traits[catIndex].walk-slowAmounts[catIndex];
}

function draw(now,onPawContact){const elapsed=hold??Math.max(0,(now-start)/1000),trait=traits[catIndex];let raw=elapsed/trait.walk;const stop=catIndex===1?1.35:catIndex===2?3.8:catIndex===3?4.2:99;const lookPhase=catIndex===2?Math.max(0,Math.min(1,(raw-stop)/1.4)):0;const slowPhase=Math.max(0,Math.min(1,(raw-stop)/1.4));const slowAmount=slowAmounts[catIndex];raw-=slowAmount*(slowPhase-Math.sin(slowPhase*Math.PI*2)/(Math.PI*2));const time=Math.max(0,raw-doorEntryTime);idleFrame=(catIndex===3?blinkFrames:idleFrames)[catIndex];ctx.clearRect(0,0,1600,900);ctx.drawImage(bg,0,0,1600,900);
const edge=435;
function shadow(x,y,w){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.19);
 const g=ctx.createRadialGradient(0,0,0,0,0,w*.45);g.addColorStop(0,'rgba(71,49,29,.18)');g.addColorStop(1,'rgba(71,49,29,0)');
 ctx.fillStyle=g;ctx.fillRect(-w*.5,-w*.5,w,w);ctx.restore();
}
function walkPose(sequence,phase,x,y,h){
 const f=sequence[Math.floor(phase)%sequence.length];
 const w=h*f.w/f.h;
 ctx.drawImage(f.image,f.l,f.t,f.w,f.h,x-w/2,y-h,w,h);
}

if(raw<doorEntryTime){
 const turn=raw>=2.7,turnProgress=Math.max(0,Math.min(1,(raw-2.7)/.5));
 const sideProgress=Math.max(0,Math.min(1,raw/2.7)),sideDistance=2.2*sideProgress*sideProgress-1.2*sideProgress*sideProgress*sideProgress;
 const x=turn?714+16*(2*turnProgress-turnProgress*turnProgress):580+134*sideDistance;
 const y=turn?274+20*turnProgress*turnProgress:274,h=turn?92+8*turnProgress*turnProgress:92;
 const set=catIndex?castFrames[catIndex-1]:sideFrames;
 ctx.save();ctx.beginPath();ctx.rect(640,0,186,321);ctx.clip();
 shadow(x,y,h*1.3);
 if(turn){
  const phase=Math.min(2.999,(raw-2.7)/.5*3),i=Math.floor(phase),mix=smooth(phase-i),a=set[4+i],b=set[Math.min(7,5+i)];
  const f=mix<.5?a:b,w=h*f.w/f.h;
  ctx.drawImage(f.image,f.l,f.t,f.w,f.h,x-w/2,y-h,w,h);
 }else walkPose(sideWalkFrames[catIndex],24*sideDistance,x,y,h);
 ctx.restore();
 status.textContent=turn?'边迈步边转向，继续往屋里走':'侧身从门框后面走过来';
}else if(time<5){
 const u=Math.max(0,Math.min(1,time/5)),x=730+(window.pairedEntranceActive?-30*Math.min(1,u*4):0),y=294+471*u,h=100+205*u;
 const sequence=catIndex?frontFrames[catIndex-1]:[frames[1],frames[0],frames[2],frames[3]];
 ctx.save();if(y<326){ctx.beginPath();ctx.rect(640,0,186,900);ctx.clip();}
 shadow(x,y,h*.8);
 const glance=catIndex===2&&lookPhase>0&&lookPhase<1?Math.sin(lookPhase*Math.PI*2)*3.8:0;
 walkPose(sequence,32*u,x,y,h,glance);ctx.restore();
 status.textContent='踩着地面，从门外直走到桌子后面';
}else if(time<5.5){status.textContent='躲在桌子下面…';}
// The opaque foreground always covers the approaching cat, including its body.
ctx.drawImage(bg,0,bg.height*edge/900,bg.width,bg.height*(900-edge)/900,0,edge,1600,900-edge);
if(raw>=doorEntryTime&&time>=5.5){
 const pop=time-5.5; if(catIndex===1&&pop>2&&pop<2.65)idleFrame=blinkFrames[1];const w=302,h=306,x=window.pairedEntranceActive?700:768,restY=459;
 // Paws find the counter first. The body stays completely behind the foreground.
 const headProgress=smooth((pop-.48)/trait.rise);
 const hop=Math.max(0,Math.min(1,(pop-.28)/.42));
 const jumpEase=1-Math.pow(1-hop,3);
 const y=catIndex===2?restY+306*(1-jumpEase)-6*Math.sin(hop*Math.PI):restY+306*(1-headProgress);
 const twitchTime=pop-(.48+trait.rise+.08);
 const twitch=twitchTime>0&&twitchTime<.65?Math.sin(twitchTime/.65*Math.PI*4)*Math.sin(twitchTime/.65*Math.PI)*trait.ear:0;
 function drawCat(){
  const settled=Math.max(0,pop-(.48+trait.rise));
  ctx.save();
  const tilt=catIndex===2?Math.sin(Math.min(1,settled/1.2)*Math.PI*2)*.045:0;
  ctx.translate(x,edge);ctx.transform(1,0,tilt,1,0,0);ctx.translate(-x,-edge);
  const top=y-h,left=x-w/2,split=.30;
  ctx.drawImage(idleFrame,0,idleFrame.height*split,idleFrame.width,idleFrame.height*(1-split),left,top+h*split,w,h*(1-split));
  // Bend just the ear tips, keeping their bases attached to the head.
  const sh=idleFrame.height*split;
  if(!twitch)ctx.drawImage(idleFrame,0,0,idleFrame.width,sh,left,top,w,h*split);
  else for(let sy=0;sy<sh;sy++){
   const weight=Math.pow(1-sy/sh,2);
   for(let side=0;side<2;side++){
    const dx=twitch*weight*(side===0?1:-1);
    ctx.drawImage(idleFrame,side*idleFrame.width/2,sy,idleFrame.width/2,1.3,left+side*w/2+dx,top+sy*h/idleFrame.height,w/2,1.3*h/idleFrame.height);
   }
  }
  ctx.restore();
 }
 ctx.save();
 ctx.beginPath();ctx.rect(0,0,1600,edge+1);ctx.clip();
 drawCat();ctx.restore();
 for(const [index,[l,r,delay]] of (catIndex===1?[[.27,.49,0],[.61,.84,trait.pawGap]]:catIndex===2?[[.15,.38,0],[.47,.70,trait.pawGap]]:catIndex===3?[[.13,.36,0],[.49,.72,trait.pawGap]]:[[.28,.50,0],[.66,.86,trait.pawGap]]).entries()){
  const reach=catIndex===2?smooth((pop-.55-delay)/.15):smooth((pop-delay)/.30);
  if(reach===1&&pawContacts===index){
   pawContacts++;
   onPawContact?.(index);
  }
  if(reach<=0)continue;
  const pw=(r-l)*w,px=x-w/2+l*w,centerY=restY-32;
  // Move the whole paw onto the edge; never reveal it through an expanding hole.
  const lift=14*(1-reach),angle=(l<.5?-1:1)*(1-reach)*.18;
  ctx.save();ctx.globalAlpha=Math.min(1,reach*3);
  ctx.fillStyle=`rgba(82,52,25,${.14*reach})`;ctx.beginPath();ctx.ellipse(px+pw/2,centerY+24,pw*.46,4,0,0,Math.PI*2);ctx.fill();
  ctx.translate(px+pw/2,centerY-lift);ctx.rotate(angle);
  ctx.beginPath();ctx.ellipse(0,0,pw/2,27,0,0,Math.PI*2);ctx.clip();
  ctx.drawImage(idleFrame,x-w/2-(px+pw/2),restY-h-centerY,w,h);ctx.restore();

 }
 status.textContent=catIndex===2?(pop<.28?'Maple：在桌下蹲一下，准备起跳':hop<1?'Maple：起跳，前爪抓住桌沿':pop<1.3?'Maple：两只前爪搭稳桌沿':'Maple：趴在桌沿，看看今天有什么好吃的'):pop<.48?'两只前爪先搭住桌沿':pop<.48+trait.rise?'抓稳桌沿，脑袋再冒出来':catIndex===1?'Pepper：静静观察你，慢慢眨眼':catIndex===2?'Maple：好奇地看看桌上的食材':catIndex===3?'Cloud：慢悠悠地搭好爪子，眯眼歇一会儿':'Mochi：已经在期待今天的饭啦';
}

if(catIndex!==2&&catIndex&&slowPhase>0&&slowPhase<1)status.textContent=catIndex===1?'Pepper：小步慢走，安静地观察周围':'Cloud：慢悠悠地走过来';
if(catIndex===2&&lookPhase>0&&lookPhase<1)status.textContent='Maple：放慢脚步，边走边好奇地张望';
}

window.CatEntrance={
 ready:loaded,
 doorTimeRemaining(seconds){
  // Pepper's slowdown falls before the doorway; the others slow down later.
  const delay=catIndex===1?slowAmounts[catIndex]:0;
  return ((doorEntryTime+.35+delay)*traits[catIndex].walk)/1.2-seconds;
 },
 isWalking(seconds){return entranceTime(seconds)<8.2;},
 orderReady(seconds){
  const trait=traits[catIndex],pop=entranceTime(seconds)-8.7;
  return pawContacts===2&&pop>=(catIndex===2?.70+trait.pawGap:.48+trait.rise);
 },
 start(customer){catIndex=customer%4;pawContacts=0;hold=0;canvas.hidden=false;},
 render(seconds,onPawContact){
  hold=seconds*1.2;
  draw(0,onPawContact);
  return entranceTime(seconds)>=8.7+.48+traits[catIndex].rise+1.6;
 },
 finish(){canvas.hidden=true;}
};

})();
