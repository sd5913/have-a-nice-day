'use strict';
window.FriendActor=(()=>{
 let mealTime=0,pawContacts=0;
 const canvas=document.createElement('canvas');canvas.id='friendEntrance';canvas.width=1600;canvas.height=900;canvas.hidden=true;Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'2',pointerEvents:'none'});document.querySelector('#kitchen').append(canvas);
 const {cats,clamp,ease,entrance}=FriendMotion,ctx=canvas.getContext('2d');
 let catPoseFrames=[],catTasteFrames=[[],[]];
 const bg=new Image();bg.src=friendAssets.restaurant;let sheets=[],poseImages=[],shoulders=[],index=0,mode='entrance',time=0,playing=true,last=0;
 const edge=435;
 const counterPaws={left:85,right:171,top:269,width:56,height:42};
 async function load(src){const img=new Image();img.src=friendAssets[src.replace('.png','')];await img.decode();return img;}
 function split(img){const rows=[];for(let row=0;row<4;row++){const frames=[];for(let col=0;col<4;col++){
  const c=document.createElement('canvas');c.width=Math.floor(img.width/4);c.height=Math.floor(img.height/4);const p=c.getContext('2d');p.drawImage(img,col*img.width/4,row*img.height/4,img.width/4,img.height/4,0,0,c.width,c.height);
  const d=p.getImageData(0,0,c.width,c.height),W=c.width,H=c.height,labels=new Uint32Array(W*H),queue=new Uint32Array(W*H);let id=0,biggest=0,biggestSize=0;
  for(let k=3;k<d.data.length;k+=4)d.data[k]=Math.max(0,Math.min(255,(d.data[k]-200)*255/55));
  for(let start=0;start<W*H;start++){if(labels[start]||d.data[start*4+3]<24)continue;id++;let head=0,tail=1;queue[0]=start;labels[start]=id;while(head<tail){const at=queue[head++],x=at%W;for(const next of [x?at-1:-1,x<W-1?at+1:-1,at-W,at+W])if(next>=0&&next<W*H&&!labels[next]&&d.data[next*4+3]>=24){labels[next]=id;queue[tail++]=next;}}if(tail>biggestSize){biggestSize=tail;biggest=id;}}
  let l=W,r=0,t=H,b=0;for(let at=0;at<W*H;at++){if(labels[at]!==biggest){d.data[at*4+3]=0;continue;}if(d.data[at*4+3]>100){const x=at%W,y=Math.floor(at/W);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}}p.putImageData(d,0,0);frames.push({img:c,l,r,t,b});
 }const width=Math.max(...frames.map(f=>f.r-f.l+1)),height=Math.max(...frames.map(f=>f.b-f.t+1));rows.push(frames.map(f=>{const n=document.createElement('canvas');n.width=width+4;n.height=height+4;const w=f.r-f.l+1,h=f.b-f.t+1;n.getContext('2d').drawImage(f.img,f.l,f.t,w,h,(n.width-w)/2,n.height-h-2,w,h);return {img:n,l:0,t:0,w:n.width,h:n.height};}));}return rows;}


 async function loadRoundParts(){
  const image=new Image();image.src=window.roundPawSource;await image.decode();const rows=[];
  for(let row=0;row<4;row++){const cells=[];for(let col=0;col<3;col++){
   const c=document.createElement('canvas');c.width=Math.floor(image.width/3);c.height=Math.floor(image.height/4);const p=c.getContext('2d');
   p.drawImage(image,col*image.width/3,row*image.height/4,image.width/3,image.height/4,0,0,c.width,c.height);
   // Keep the largest opaque island; alpha fringe and detached specks are not sprite content.
   const d=p.getImageData(0,0,c.width,c.height),W=c.width,H=c.height,seen=new Uint8Array(W*H);let best=[];
   for(let start=0;start<W*H;start++){
    if(seen[start]||d.data[start*4+3]<230)continue;
    const q=[start];seen[start]=1;
    for(let i=0;i<q.length;i++){const at=q[i],x=at%W;for(const n of [x?at-1:-1,x<W-1?at+1:-1,at-W,at+W])if(n>=0&&n<W*H&&!seen[n]&&d.data[n*4+3]>=230){seen[n]=1;q.push(n);}}
    if(q.length>best.length)best=q;
   }
   const keep=new Uint8Array(W*H);let l=W,t=H,r=0,b=0;
   for(const at of best){keep[at]=1;const x=at%W,y=Math.floor(at/W);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
   for(let at=0;at<W*H;at++)d.data[at*4+3]=keep[at]?255:0;p.putImageData(d,0,0);
   const out=document.createElement('canvas');out.width=r-l+3;out.height=b-t+3;out.getContext('2d').drawImage(c,l,t,r-l+1,b-t+1,1,1,r-l+1,b-t+1);cells.push(out);
  }rows.push(cells);}return rows;
 }
 async function loadApprovedLatte(source=window.latteApprovedSource){
  const image=new Image();image.src=source;await image.decode();
  const result=[];
  for(let col=0;col<3;col++){
   const c=document.createElement('canvas');c.width=320;c.height=315;const p=c.getContext('2d');
   const cell=image.width/3,scale=.5;
   p.drawImage(image,col*cell,0,cell,image.height,160-cell*scale/2,-2.5,cell*scale,image.height*scale);
   // Preserve the whole toe silhouette instead of cutting narrow vertical strips.
   p.clearRect(0,291,320,24);
   for(const [sourceX,dx] of [[180,80],[370,166]]){
    p.save();p.beginPath();p.ellipse(dx+33,287,32,24,0,0,Math.PI*2);p.clip();
    p.drawImage(image,col*cell+sourceX,532,180,150,dx,259,66,55);p.restore();
   }
   const d=p.getImageData(0,0,320,315);
   for(let k=3;k<d.data.length;k+=4)d.data[k]=Math.max(0,Math.min(255,(d.data[k]-220)*255/35));
   p.putImageData(d,0,0);result.push(c.toDataURL());
  }return result;
 }
 function contactShadow(x,y,rx,ry,opacity=.22){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,.05,0,0,1);g.addColorStop(0,`rgba(72,49,31,${opacity})`);g.addColorStop(.45,`rgba(72,49,31,${opacity*.65})`);g.addColorStop(1,'rgba(72,49,31,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();}
 function drawFrame(row,col,x,bottom,height,angle=0){if(window.pairedEntranceActive&&row===1)x+=270*Math.min(1,Math.max(0,(bottom-294)/140));const f=sheets[index][row][col],w=height*f.w/f.h;if(row===0||row===1)contactShadow(x,bottom-1,w*.42,Math.max(3,height*.026),.23);ctx.save();ctx.translate(x,bottom);ctx.rotate(angle);ctx.drawImage(f.img,f.l,f.t,f.w,f.h,-w/2,-height,w,height);ctx.restore();return {x:x-w/2,y:bottom-height,w,h:height,f};}
 function foreground(){ctx.clearRect(0,edge,1600,900-edge);}

 const sourceMouths={idle:[.46,.49,.44,.46],taste:[.66,.71,.64,.64]};
 function faceCenter(f){const d=f.img.getContext('2d').getImageData(0,0,f.w,f.h).data;let l=f.w,r=0;for(let y=0;y<f.h*.57;y++)for(let x=0;x<f.w;x++)if(d[(y*f.w+x)*4+3]>200){l=Math.min(l,x);r=Math.max(r,x);}return (l+r)/2;}
 function registered(f,sourceMouth,pose=false){
  const out=document.createElement('canvas');out.width=320;out.height=315;const p=out.getContext('2d'),scale=300/f.w,left=160-faceCenter(f)*scale,top=258-sourceMouth*f.h*scale;
  p.save();if(pose){p.beginPath();p.rect(0,0,320,291);p.clip();}p.drawImage(f.img,left,top,f.w*scale,f.h*scale);p.restore();
  if(pose){const base=sheets[index][2][0];for(const [sourceX,x]of [[.42,92],[.65,228]]){p.save();p.beginPath();p.roundRect(x-24,281,48,29,[9,9,15,15]);p.clip();p.drawImage(base.img,(sourceX-.085)*base.w,base.h*.83,base.w*.17,base.h*.165,x-24,278,48,33);p.restore();}}
  return out.toDataURL();
 }
 function shoulderArt(f){
  const c=document.createElement('canvas');c.width=330;c.height=210;const p=c.getContext('2d');
  p.beginPath();p.moveTo(125,0);p.lineTo(205,0);p.quadraticCurveTo(290,22,322,92);p.lineTo(330,210);p.lineTo(0,210);p.lineTo(8,92);p.quadraticCurveTo(40,22,125,0);p.closePath();p.clip();
  p.drawImage(f.img,f.w*.26,f.h*.65,f.w*.50,f.h*.35,0,0,330,210);
  return c.toDataURL();
 }
 function clearLick(){const lick=document.querySelector('#cat-lick');if(lick)lick.getContext('2d').clearRect(0,0,lick.width,lick.height);}
 function revealAtCounter(s){
  // The counter occludes the head throughout the entire reveal; paws are a separate contact layer.
  canvas.hidden=false;cat.hidden=true;clearLick();
  
  ctx.clearRect(0,0,1600,900);
  const sprite=poseImages[index][0],scale=306/315,w=320*scale,x=(window.pairedEntranceActive?1000:768)-w/2,top=153+(1-s.rise)*300;
  ctx.save();ctx.beginPath();ctx.rect(0,0,1600,edge);ctx.clip();ctx.drawImage(sprite,0,0,320,291,x,top,w,291*scale);ctx.restore();
  const pawY=window.approvedCatFrames?counterPaws.top:278,pawH=window.approvedCatFrames?counterPaws.height:33,pawW=window.approvedCatFrames?counterPaws.width:48;
  for(const [srcX,reach]of (window.approvedCatFrames?[[counterPaws.left,s.paws],[counterPaws.right,s.secondPaw]]:[[68,s.paws],[204,s.secondPaw]])){
   if(reach<=0)continue;const px=x+srcX*scale,py=153+pawY*scale-14*(1-reach);
   contactShadow(px+24*scale,edge+20,24,4,.18*reach);
   ctx.save();ctx.globalAlpha=clamp(reach*3);
   if(window.approvedCatFrames){ctx.beginPath();ctx.ellipse(px+pawW/2*scale,py+pawH/2*scale,pawW/2*scale,pawH/2*scale,0,0,Math.PI*2);ctx.clip();}
   ctx.drawImage(sprite,srcX,pawY,pawW,pawH,px,py,pawW*scale,pawH*scale);ctx.restore();
  }
 }
 function originalPose(next,t){
  canvas.hidden=true;cat.hidden=false;cat.style.visibility='visible';
  cat.style.top='auto';cat.style.bottom='49%';cat.style.transform='translateX(-50%)';cat.style.zIndex='2';
  const img=$('#catSprite');img.style.clipPath='';img.style.transform='';
  const src=next==='eat'?catTasteFrames[0][index]:catPoseFrames[index][0];
  const key='friend:'+index+':'+next;if(img.dataset.frame!==key){img.src=src;img.dataset.frame=key;}img.alt=cats[index].name;
 }
 function enter(t){const s=entrance(t,cats[index]);
  if(s.phase==='side'||s.phase==='approach'){
   canvas.hidden=false;cat.hidden=true;clearLick();
   ctx.clearRect(0,0,1600,900);
   ctx.save();if(s.phase==='side'||s.y<326){ctx.beginPath();ctx.rect(640,0,186,s.phase==='side'?326:900);ctx.clip();}
   drawFrame(s.phase==='side'?0:1,Math.floor(s.step)%4,s.x,s.y,s.height);ctx.restore();foreground();return s.phase==='side'?'从门框后侧身走近门口':'交替迈步，走到桌后';
  }
  if(s.phase==='hidden'){canvas.hidden=true;cat.hidden=true;clearLick();return '走到桌沿后面';}
  if(s.rise<1||window.pairedEntranceActive)revealAtCounter(s);else originalPose('ingredients',s.settled);
  return s.rise<1?'搭住桌沿，慢慢探出脑袋':cats[index].gesture;
 }

function drawApprovedLatteMeal(ctx,room){
 $('#catSprite').style.clipPath='inset(100%)';
 const bowl=$('#bowl').getBoundingClientRect(),scale=room.width/1600;
 const cache=drawApprovedLatteMeal.cache||(drawApprovedLatteMeal.cache=[]);
 const entry=cache[index]||(cache[index]={images:window.approvedCatFrames[index].map(src=>{const i=new Image();i.src=src;return i;})});
 const images=entry.images;
 if(index===2&&!entry.originalTongue){entry.originalTongue=new Image();entry.originalTongue.src=window.originalTongueFrames[2];}
 const lean=Math.min(1,mealTime/.65),e=lean*lean*(3-2*lean),reach=lickAmount(mealTime);
 const frame=lean<.5?images[0]:images[1];if(!frame.complete)return;
 // Upright approach is behind the entire bowl. Keep every bowed/licking frame unchanged.
 ctx.canvas.style.zIndex=lean<.5?'2':'5';
 const w=320*scale,h=315*scale,x=bowl.left-room.left+bowl.width/2-w/2;
 const geometry=[{mouth:238,chin:248,radius:125,root:236},{mouth:242,chin:251,radius:118,root:241},{mouth:266,chin:272,radius:126,root:265},{mouth:232,chin:242,radius:112,root:232}][index];
 const y=bowl.top-room.top+28*scale-(index===2&&lean<.5?223:geometry.mouth)*scale+Math.sin(e*Math.PI)*-3*scale;
 // Put the complete connected sprite in the original body layer, behind the bowl.
 const rect=cat.getBoundingClientRect(),localScale=Math.min(rect.width/320,rect.height/315);
 const baseX=rect.left-room.left+(rect.width-320*localScale)/2,baseY=rect.bottom-room.top-315*localScale;
 cat.style.transform=`translateX(-50%) translate(${x-baseX}px,${y-baseY}px)`;
 // Only the intact head is allowed over the back lip.
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.beginPath();
 const upright=lean<.5;
 const chin=upright?[231,241,244,237][index]:[242,246,272,238][index];
 // The upright jaw sits above the bowed jaw. A shared mask included neck/ruff pixels.
 ctx.rect(0,0,320,157);ctx.ellipse(160,157,geometry.radius,chin-157,0,0,Math.PI*2);ctx.clip();
 ctx.drawImage(frame,0,0,320,315);ctx.restore();
 if(reach>0&&images[2].complete){
  // Extract only pink tongue pixels: the rectangular source also contains cream chest fur.
  let tongue=entry.tongue;
  if(!tongue){
   tongue=document.createElement('canvas');tongue.width=320;tongue.height=315;
   const p=tongue.getContext('2d');
   if(index===2&&!entry.originalTongue.complete)return;
   p.drawImage(index===2?entry.originalTongue:images[2],0,0,320,315);
   const d=p.getImageData(0,0,320,315);
   for(let py=0;py<315;py++)for(let px=0;px<320;px++){
    const k=(py*320+px)*4,r=d.data[k],g=d.data[k+1],b=d.data[k+2];
    if(px<143||px>179||py<(index===2?222:geometry.root)||py>(index===2?256:geometry.root+34)||r<g*1.32||r<b*1.25)d.data[k+3]=0;
   }p.putImageData(d,0,0);
   // Register the isolated tongue root to this cat's mouth, not the source cell's center.
   let left=320,right=-1,top=315,bottom=-1;
   for(let py=0;py<315;py++)for(let px=0;px<320;px++)if(d.data[(py*320+px)*4+3]>160){left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);}
   entry.tongueBounds={left,top,width:right-left+1,height:bottom-top+1};entry.tongue=tongue;
  }
  const b=entry.tongueBounds;if(b.width<=0||b.height<=0)return;
  const tx=x+(160-b.width/2)*scale,ty=y+geometry.root*scale;
  ctx.save();ctx.beginPath();ctx.rect(tx,ty,b.width*scale,b.height*scale*reach);ctx.clip();
  ctx.drawImage(tongue,b.left,b.top,b.width,b.height,tx,ty,b.width*scale,b.height*scale);ctx.restore();
 }
}


 const ready=(async()=>{
  await bg.decode();sheets=(await Promise.all(cats.map(c=>load(c.id+'-motions.png')))).map(split);
  for(index=0;index<4;index++){
   shoulders[index]=shoulderArt(sheets[index][2][0]);
   catPoseFrames[index]=sheets[index][2].map(f=>registered(f,sourceMouths.idle[index],true));
   // Domino's waiting blink has an open mouth and a painted tongue.
   // Its dedicated closed-mouth taste pose must be used under the animated tongue.
   catTasteFrames[0][index]=index===1
    ?registered(sheets[index][3][0],sourceMouths.taste[index])
    :registered(sheets[index][2][1],sourceMouths.idle[index]);
   catTasteFrames[1][index]=registered(sheets[index][3][2],sourceMouths.idle[index],true);
  }
  // Register the approved three-pose art as one connected character, without stretching its head.
  const roundParts=await loadRoundParts();
  window.approvedCatFrames=[];window.originalTongueFrames=[];
  for(let customer=0;customer<4;customer++){
   const approved=await loadApprovedLatte(customer===3?window.latteApprovedSource:window.friendApprovedSources[customer]);
   window.originalTongueFrames[customer]=approved[2];
   if(customer===2){const deep=await loadApprovedLatte(window.sesameDeepSource);approved[1]=deep[1];approved[2]=deep[2];}
   window.approvedCatFrames[customer]=approved;
   if(customer===3)window.latteApprovedFrames=approved;
   const row=[1,2,3,0][customer],body=roundParts[row][0],paws=roundParts[row].slice(1);
   const c=document.createElement('canvas');c.width=320;c.height=315;const p=c.getContext('2d');
   const fit=Math.min(270/body.width,307/body.height),bw=body.width*fit,bh=body.height*fit;
   p.save();p.beginPath();p.rect(0,0,320,291);p.clip();p.drawImage(body,160-bw/2,350-bh,bw,bh);p.restore();
   for(let side=0;side<2;side++)p.drawImage(paws[side],side?counterPaws.right:counterPaws.left,counterPaws.top,counterPaws.width,counterPaws.height);
   const perched=c.toDataURL();
   catPoseFrames[customer]=[perched,perched,perched,perched];
   catTasteFrames[0][customer]=approved[1];catTasteFrames[1][customer]=approved[0];
  }
  index=0;
  poseImages=await Promise.all(catPoseFrames.map(row=>Promise.all(row.map(src=>{const img=new Image();img.src=src;return img.decode().then(()=>img);} ))));
  await Promise.all([...catPoseFrames.flat(),...catTasteFrames.flat()].map(src=>{const i=new Image();i.src=src;return i.decode();}));

 })();
 return {ready,
  portraits(){return catPoseFrames.map(row=>row[0]);},
  start(i){index=i;pawContacts=0;canvas.hidden=false;},
  doorTimeRemaining(t){return 2.7*cats[index].walk+.35-t;},
  isWalking(t){const s=entrance(t,cats[index]);return s.phase==='side'||s.phase==='approach';},
  render(t,onPawContact){enter(t);const s=entrance(t,cats[index]);if(s.paws===1&&pawContacts===0){pawContacts++;onPawContact?.(0);}if(s.secondPaw===1&&pawContacts===1){pawContacts++;onPawContact?.(1);}return t>=entrance(0,cats[index]).end+3;},
  orderReady(t){return t>=entrance(0,cats[index]).end;},
  finish(){canvas.hidden=true;cat.hidden=false;},
  pose(i,next,t){index=i;originalPose(next,t);},
  meal(i,t){index=i;mealTime=t;let layer=document.getElementById('cat-lick');
   if(!layer){layer=document.createElement('canvas');layer.id='cat-lick';Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'5'});$('#kitchen').append(layer);}
   const room=$('#kitchen').getBoundingClientRect();if(layer.width!==Math.round(room.width)||layer.height!==Math.round(room.height)){layer.width=Math.round(room.width);layer.height=Math.round(room.height);}
   drawApprovedLatteMeal(layer.getContext('2d'),room);
  }
 };
})();
// Approved paired entrance: stagger the doorway, then keep separate left/right lanes.
(()=>{
 const entrance=window.CatEntrance,oldArt=updateCatArt,oldMouth=alignTastingMouth;
 const friend=()=>Math.max(-1,CAT_PROFILES.findIndex(p=>p.name===current().name)-4);
 const paired=()=>savedProgress.party?.intro&&guestIndex>=3;
 const companion=document.createElement('img');companion.id='friendCompanion';companion.alt='Waiting guest';companion.hidden=true;
 Object.assign(companion.style,{position:'absolute',left:'27%',bottom:'49%',width:'17%',height:'28%',objectFit:'contain',objectPosition:'center bottom',zIndex:'2',pointerEvents:'none'});$('#kitchen').append(companion);
 let pairSeated=false,reuseSeat=false,parent=0,parentDone=false,activePair=false;
 const friendPortrait=()=>FriendActor.portraits()[savedProgress.party.friend];
 function waitingGuest(){
  if(!paired()){companion.hidden=true;return;}
  companion.hidden=false;
  if(guestIndex===3){if(companion.dataset.actor!=='friend:'+savedProgress.party.friend){companion.src=friendPortrait();companion.dataset.actor='friend:'+savedProgress.party.friend;}companion.style.left='51.5%';companion.style.width='22%';companion.style.height='34%';companion.alt=CAT_PROFILES[savedProgress.party.friend+4].name+' is waiting';}
  else{if(companion.dataset.actor!=='regular:'+parent){companion.src=catPoseFrames[parent]?.[0]||catFrames[parent];companion.dataset.actor='regular:'+parent;}companion.style.left='32.75%';companion.style.width='22%';companion.style.height='34%';companion.alt=CAT_PROFILES[parent].name+' is accompanying their friend';}
 }
 window.CatEntrance={ready:Promise.all([entrance.ready,FriendActor.ready]),
  start(i){
   entrance.finish();FriendActor.finish();cat.hidden=true;
   for(const id of ['customerEntrance','friendEntrance','cat-lick']){const c=document.getElementById(id);if(c){c.getContext('2d').clearRect(0,0,c.width,c.height);c.hidden=id!=='cat-lick';}}
   const sprite=$('#catSprite');sprite.dataset.frame='';sprite.style.clipPath='';sprite.style.transform='';
   companion.hidden=true;reuseSeat=false;parentDone=false;
   window.pairedEntranceActive=!!paired();
   if(paired()){
    parent=savedProgress.party.friend;activePair=true;
    if(pairSeated&&guestIndex===4){reuseSeat=true;waitingGuest();return;}
    pairSeated=false;entrance.start(parent);FriendActor.start(parent);return;
   }
   activePair=false;pairSeated=false;const f=friend();if(f<0)entrance.start(i);else FriendActor.start(f);
  },
  doorTimeRemaining(t){return reuseSeat?0:activePair||friend()<0?entrance.doorTimeRemaining(t):FriendActor.doorTimeRemaining(t);},
  isWalking(t){return !reuseSeat&&(activePair?(entrance.isWalking(t)||(t>=3&&FriendActor.isWalking((t-3)*1.1))):friend()<0?entrance.isWalking(t):FriendActor.isWalking(t));},
  render(t,onPawContact){
   if(reuseSeat)return true;
   if(activePair){
    parentDone=entrance.render(t,onPawContact);
    let done=false;if(t>=3)done=FriendActor.render((t-3)*1.1,onPawContact);else document.getElementById('friendEntrance').hidden=true;
    if(done&&parentDone){pairSeated=true;waitingGuest();return true;}return false;
   }
   return friend()<0?entrance.render(t,onPawContact):FriendActor.render(t,onPawContact);
  },
  orderReady(t){return activePair?pairSeated:friend()<0?entrance.orderReady(t):FriendActor.orderReady(t);},
  finish(){entrance.finish();FriendActor.finish();waitingGuest();}
 };
 updateCatArt=function(){
  if(stage==='closed'||$('#main-menu')?.hidden===false){cat.hidden=true;companion.hidden=true;entrance.finish();document.getElementById('friendEntrance').hidden=true;return;}
  if(stage==='arriving'){cat.hidden=true;return;}
  cat.hidden=false;
  const f=friend();if(f<0){oldArt();if(paired()){cat.style.left='43.75%';waitingGuest();}else companion.hidden=true;}
  else{FriendActor.pose(f,stage,stageTime);if(paired())cat.style.left='62.5%';waitingGuest();}
 };
 alignTastingMouth=function(){
  if(stage==='arriving'){const layer=document.getElementById('cat-lick');if(layer)layer.getContext('2d').clearRect(0,0,layer.width,layer.height);return;}
  const f=friend();if(f<0)return oldMouth();const layer=document.getElementById('cat-lick');if(layer)layer.getContext('2d').clearRect(0,0,layer.width,layer.height);if(stage==='eat')FriendActor.meal(f,stageTime);
 };
 window.FriendsParty={clearScene(){entrance.finish();FriendActor.finish();cat.hidden=true;companion.hidden=true;for(const id of ['customerEntrance','friendEntrance','cat-lick']){const c=document.getElementById(id);if(c){c.getContext('2d').clearRect(0,0,c.width,c.height);c.hidden=id!=='cat-lick';}}},seatedDialogue(){if(!paired())return null;const regular=CAT_PROFILES[savedProgress.party.friend].name,newcomer=CAT_PROFILES[savedProgress.party.friend+4].name;const intros=['Hi! Meet '+newcomer+'! I promised them the best lunch on campus! ♡','This is '+newcomer+'. A friend. ...Try not to encourage the mischief.','Hi! Meet my friend '+newcomer+'. I told them about your cooking! ♡','Mrrp... this is '+newcomer+'. They have stories. I need a little nap.'];return guestIndex===3?intros[savedProgress.party.friend]:catLine(savedProgress,guestIndex,'ready');}};
})();
FriendActor.ready.then(()=>window.finishFriendsInstall?.());
