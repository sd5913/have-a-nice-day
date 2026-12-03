// Low-poly artwork with explicit sprite bounds and transparent padding.
let catFrames=[];let catTasteFrames=[];
let catPoseFrames=[],catSeenCount=0,catLookUntil=0,catLastCustomer=-1;
function loadImage(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error(src));i.src=src;});}
const artBounds=[[58,31,217,267],[366,14,220,285],[684,27,215,271],[994,93,222,205],[22,376,278,187],[337,376,275,187],[649,376,276,187],[964,376,278,187],[23,647,275,213],[337,667,276,192],[652,668,277,192],[966,667,278,193],[18,953,290,235],[345,965,259,218],[664,931,247,268],[984,950,240,242]];
function cropArt(sheet,b,anchor=false,customer=0,pose=0){const c=document.createElement('canvas');c.width=b[2];c.height=b[3];const ctx=c.getContext('2d');ctx.drawImage(sheet,...b,0,0,b[2],b[3]);const p=ctx.getImageData(0,0,c.width,c.height);for(let i=3;i<p.data.length;i+=4){p.data[i]=Math.max(0,Math.min(255,(p.data[i]-180)*255/75));}ctx.putImageData(p,0,0);if(anchor==='service'){const out=document.createElement('canvas');out.width=320;out.height=315;const scale=Math.min(250/c.width,270/c.height);out.getContext('2d').drawImage(c,(320-c.width*scale)/2,307-c.height*scale,c.width*scale,c.height*scale);return out.toDataURL();}if(anchor){let bottom=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p.data[(y*c.width+x)*4+3]>200)bottom=y;const out=document.createElement('canvas');out.width=c.width;out.height=c.height;const paint=out.getContext('2d');paint.drawImage(c,0,c.height-8-bottom);
// The torso stops at the rear table edge. Paw silhouettes extend over it.
const paws=[[[.28,.50],[.66,.86]],[[.31,.50],[.60,.79]],[[.18,.38],[.51,.71]],[[.16,.37],[.51,.74]]][customer];
paint.globalCompositeOperation='destination-in';paint.beginPath();
paint.rect(0,0,out.width,out.height-24);
for(let i=0;i<paws.length;i++){
 if(pose===3&&i===0)continue;
 const [left,right]=paws[i];
 paint.moveTo((left+right)/2*out.width+(right-left)*out.width/2,out.height-23);
 paint.ellipse((left+right)/2*out.width,out.height-23,(right-left)*out.width/2,17,0,0,Math.PI*2);
}
paint.fill();return out.toDataURL();}return c.toDataURL();}
const customerBounds=[[38,72,367,403],[516,38,301,434],[950,69,305,403],[1354,67,386,406]];
const extraFoodBounds=[[24,565,396,289],[468,565,395,290],[911,565,395,289],[1355,565,395,289]];
async function loadRestaurantArt(){const [sheet,extra,portions,idles,turkey,tasting]=await Promise.all([loadImage('assets/atlas.png'),loadImage('assets/customers-foods.png'),loadImage('assets/portions.png'),loadImage('assets/cat-idles.png'),loadImage('assets/turkey.png'),loadImage('assets/cat-tasting.png')]);const cuts=artBounds.map(b=>cropArt(sheet,b));catFrames=customerBounds.map(b=>cropArt(extra,b));const cw=Math.floor(idles.width/4),ch=Math.floor(idles.height/4);catPoseFrames=Array.from({length:4},(_,customer)=>Array.from({length:4},(_,pose)=>cropArt(idles,[customer*cw,pose*ch,cw,ch],true,customer,pose)));names.slice(0,8).forEach((n,i)=>{sprites[n]=cuts[4+i];});names.slice(8).forEach((n,i)=>{sprites[n]=cropArt(extra,extraFoodBounds[i]);});const portionBounds=[[61,120,274,175],[425,124,239,176],[772,104,241,197],[1124,105,251,206],[103,409,197,265],[437,452,202,185],[765,449,252,195],[1117,460,286,178],[66,791,244,232],[415,771,255,255],[777,781,245,241],[1129,785,251,239]];names.forEach((n,i)=>{portionSprites[n]=cropArt(portions,portionBounds[i]);});sprites.Turkey=cropArt(turkey,[44,202,794,538]);portionSprites.Turkey=cropArt(turkey,[1051,270,562,404]);const tasteBounds=[[[48,107,353,346],[518,103,309,350],[950,107,309,346],[1370,106,354,347]],[[64,487,337,382],[528,487,298,382],[937,487,317,382],[1384,488,339,381]]];catTasteFrames=tasteBounds.map(row=>row.map(b=>cropArt(tasting,b,'service')));$('#catSprite').src=catFrames[0];$('.bowlArt').src=cuts[12];$('#bowlFront').src=cuts[12];$('#crateSprite').src=cuts[13];}
// Short gestures return through neutral so consecutive expressions do not snap.
function catIdlePose(t,customer,mode,reactUntil=0){
 if(mode==='eat')return 0;
 const tick=t+[.3,1.7,2.6,4.1][customer];
 const blink=tick%[5.7,7.8,4.9,6.8][customer];
 if(blink<.16||(customer===3&&blink>4.5&&blink<5.4))return 1;
 if(mode==='result')return [3,1,2,1][customer];
 if(t<reactUntil){const remaining=reactUntil-t;return remaining>.3?[3,2,2,1][customer]:0;}
 if(typeof drag!=='undefined'&&drag)return customer===3?0:2;
 if(mode==='stir'&&tick%4.6>1.7&&tick%4.6<2.7)return [2,0,2,1][customer];
 if(mode==='ready'||mode==='approach')return customer===1?0:2;
 if(customer===0&&tick%9>6.8&&tick%9<7.6)return 3;
 if(customer===2&&tick%7>3.8&&tick%7<4.8)return 2;
 return 0;
}
let catMotion={x:0,y:0,angle:0,scale:1,time:0};
function updateCatArt(){
 if(!catPoseFrames.length)return;
 const customer=CAT_PROFILES.indexOf(profileForOrder(savedProgress,guestIndex))%4,img=$('#catSprite');
 if(customer!==catLastCustomer||clock<catMotion.time){catLastCustomer=customer;catSeenCount=0;catLookUntil=0;catMotion={x:0,y:0,angle:0,scale:1,time:clock};}
 if(added.length>catSeenCount)catLookUntil=clock+[1.4,.9,1.6,1.1][customer];catSeenCount=added.length;
 const correct=stage==='result'&&receipts.at(-1)?.correct;
 const mode=stage==='result'&&!correct?'ingredients':stage;
 const pose=catIdlePose(clock,customer,mode,catLookUntil);
 const variant=stage==='eat'?'taste':correct?'happy':'idle',key=customer+':'+pose+':'+variant;
 if(img.dataset.frame!==key){
  // No overlapping pose copies: crossfading two faces produced doubled eyes/ears.
  img.src=variant==='taste'?catTasteFrames[0][customer]:variant==='happy'?catTasteFrames[1][customer]:catPoseFrames[customer][pose];img.dataset.frame=key;
 }
 const amplitude=[1.1,.4,.85,.55][customer],speed=[1.9,1.2,2.2,.95][customer];
 let x=Math.sin(clock*.65+customer)*amplitude*.4,y=Math.sin(clock*speed)*amplitude,angle=Math.sin(clock*.7)*amplitude*.25,scale=1;
 if(typeof drag!=='undefined'&&drag&&stage==='ingredients'){
  const px=parseFloat(drag.el.style.left)||0,room=$('#kitchen').getBoundingClientRect();
  const look=Math.max(-1,Math.min(1,(px-room.left-room.width*.48)/(room.width*.3)));
  x+=look*3;angle+=look*[1.6,.7,2,1][customer];
 }
 if(clock<catLookUntil){const elapsed=[1.4,.9,1.6,1.1][customer]-(catLookUntil-clock);y-=Math.sin(Math.min(1,elapsed/.8)*Math.PI)*[2.8,1,2,1][customer];}
 if(stage==='stir'){angle+=Math.sin(clock*2)*[.6,.2,.9,.15][customer];}
 if(stage==='result'){
  const envelope=Math.max(0,1-stageTime/2.2);
  if(correct){y-=Math.abs(Math.sin(stageTime*4))*[3,1,2,1][customer]*envelope;angle+=Math.sin(stageTime*3)*envelope;}
  else angle+=Math.sin(stageTime*2)*1.5*envelope;
 }
 // Eating geometry is registered to the bowl; keep it free of independent motion.
 if(stage==='eat'){x=0;y=0;angle=0;}
 const dt=Math.max(0,Math.min(.05,clock-catMotion.time)),follow=1-Math.exp(-dt*9);catMotion.time=clock;
 for(const [key,target] of Object.entries({x,y,angle,scale}))catMotion[key]+=(target-catMotion[key])*follow;
 if(stage==='eat'){catMotion.x=catMotion.y=catMotion.angle=0;}
 img.style.transform=`translate(${catMotion.x.toFixed(2)}px,${catMotion.y.toFixed(2)}px) rotate(${catMotion.angle.toFixed(2)}deg)`;
 img.alt=['Orange tabby','Black cat','Calico','White cat'][customer]+' — '+(stage==='eat'?'tasting':correct?'happy and satisfied':['waiting','slow blink','curious head tilt','raising a paw'][pose]);
}
