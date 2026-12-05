const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const source=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const elements=new Map(),windowEvents={},documentEvents={};function el(){const classes=new Set();return {classList:{toggle(name,on){if(on)classes.add(name);else classes.delete(name)},add(name){classes.add(name)},contains(name){return classes.has(name)}},style:{setProperty(){}},dataset:{},children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},setAttribute(){},focus(){},events:{},addEventListener(type,handler){this.events[type]=handler},showModal(){this.open=true},close(){this.open=false},getBoundingClientRect(){return {left:0,top:0,width:1000,height:562.5}}};}
const context={localStorage:{getItem(key){return key==='little-cat-kitchen-progress-v1'?JSON.stringify({xp:55,claimed:[20],featured:null}):null},setItem(){}},console,Math,Image:class{style={};dataset={};remove(){}},requestAnimationFrame(){},confirm:()=>true,document:{querySelectorAll(){return []},querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},createElement:el,body:el(),addEventListener(type,handler){documentEvents[type]=handler},hidden:false},window:{addEventListener(type,handler){windowEvents[type]=handler}}};vm.createContext(context);vm.runInContext(source('art-assets.js'),context);vm.runInContext(source('progression.js'),context);vm.runInContext(source('game.js'),context);
async function run(){
const sounds=[];
for(const name of ['button-click','grab-food','place-food','stir-food','mixing-complete','pass-food','satisfied-meow','disappointed-meow','special-box','unbox','cat-walking','car-honking','cicada','paw-plop-first','paw-plop-second','cat-ordering','lick-something','victory','birds2']){
 const audio=context.document.querySelector('#sound-'+name);
 audio.play=()=>{sounds.push(name);return Promise.resolve()};
 audio.pause=()=>sounds.push('stop-'+name);
}
const music=context.document.querySelector('#backgroundMusic');
let musicPlays=0;
Object.assign(music,{
 paused:true,
 currentTime:0,
 play(){
  musicPlays++;
  if(musicPlays===1)return Promise.reject(new Error('Autoplay blocked'));
  this.paused=false;
  return Promise.resolve();
 }
});
documentEvents.DOMContentLoaded();
assert.equal(music.volume,.4);
assert.equal(musicPlays,1);
documentEvents.click({isTrusted:true,target:{closest:()=>null}});
assert.equal(music.paused,false);
music.currentTime=15;
documentEvents.click({isTrusted:true,target:{closest:()=>null}});
assert.equal(musicPlays,2);
assert.equal(music.currentTime,15);
context.sounds=sounds;
context.windowEvents=windowEvents;
context.documentEvents=documentEvents;
context.performance={now:()=>1000};
let finishDawn;
context.setTimeout=(callback,duration)=>{
 if(duration===4800)finishDawn=callback;
 return setTimeout(callback,duration);
};
context.finishDawn=()=>finishDawn();
context.clearTimeout=clearTimeout;
for(const selector of ['#dawnLighting','#dawnTransition','#roundEndCard']){
 context.document.querySelector(selector).hidden=true;
}

await vm.runInContext(`(async ()=>{
if(savedProgress.xp!==55||!savedProgress.claimed.includes(20))throw Error('saved progress unexpectedly reset');
$('#main-menu').hidden=false;
startGuest();
if(sounds.length)throw Error('delivery must wait until the kitchen is visible');
$('#main-menu').hidden=true;
flushDeliverySound();
if(stage!=='ingredients'||current().name!=='Mochi')throw Error('initial customer');
renderProgress();
if($('#delivery').hidden||sounds.join(',')!=='special-box')throw Error('delivery sound should play once when the box appears');
$('#delivery').onclick();
$('#delivery').onclick();
if(!$('#delivery').hidden||sounds.join(',')!=='special-box,unbox')throw Error('unbox should play only after a successful claim');
sounds.length=0;
action();if(stage!=='ingredients')throw Error('empty order guard');
const clickButton=(excluded=false)=>documentEvents.click({target:{closest:()=>({matches:()=>excluded})}});
clickButton();
clickButton(true);
documentEvents.click({target:{closest:()=>null}});
if(sounds.join(',')!=='button-click')throw Error('click sound should only play once on eligible buttons');
const restartDialog=$('#restartOrderDialog');
$('#restart').onclick();
if(!paused||!restartDialog.open)throw Error('restart confirmation should pause the game');
added.push(recipe[0]);
clickButton();
restartDialog.returnValue='cancel';
restartDialog.close();
restartDialog.events.close();
if(paused||added.length!==1)throw Error('cancel should preserve the current bowl');
$('#restart').onclick();
clickButton();
restartDialog.returnValue='restart';
restartDialog.close();
restartDialog.events.close();
if(paused||added.length!==0||sounds.join(',')!=='button-click,button-click,button-click')throw Error('restart confirmation should click and clear the bowl');
sounds.length=0;
const food={dataset:{name:recipe[0]}};
const pointer={target:{closest:()=>food},clientX:470,clientY:410,preventDefault(){}};
$('#kitchen').events.pointerdown(pointer);
windowEvents.pointerup({...pointer,clientX:0,clientY:0});
if(added.length||sounds.join(',')!=='grab-food')throw Error('invalid drop played a placement sound');
$('#kitchen').events.pointerdown(pointer);
windowEvents.pointerup(pointer);
if(added.length!==1||sounds.join(',')!=='grab-food,grab-food,place-food')throw Error('valid drag sound sequence');
if($('#sound-place-food').currentTime!==0)throw Error('placement impact should play from the beginning of the trimmed asset');

let closing;
for(let i=0;i<5;i++){
 added=recipe.slice();action();if(stage!=='stir')throw Error('mix stage');
 if(i===0){
  $('#action').events.pointerdown(pointer);
  if(sounds.at(-1)!=='stir-food')throw Error('stir sound did not start');
  windowEvents.pointerup(pointer);
  if(sounds.at(-1)!=='stop-stir-food')throw Error('stir sound did not stop');
 }
 completeMixing();
 if(stage!=='ready'||!$('#message').textContent.startsWith('All mixed!')||sounds.at(-1)!=='mixing-complete')throw Error('mixing completion cue');
 action();if(stage!=='approach'||sounds.at(-1)!=='pass-food')throw Error('serve sound');
 setStage('eat');if(i===1||i===3)added.push(recipe[0]);
 finishMeal();if(receipts.length!==i+1||receipts[i].correct!==(i!==1&&i!==3))throw Error('score');
 if(sounds.filter(name=>name.endsWith('-meow')).at(-1)!==(receipts[i].correct?'satisfied-meow':'disappointed-meow'))throw Error('cat response sound');
 closing=action();
}
if(stage!=='closed'||receipts.length!==5||sounds.at(-1)!=='victory')throw Error('day end sound');
if($('#recipe').children.length)throw Error('the recipe board should be empty after closing the kitchen');
if(!paused||$('#roundEndCard').hidden||$('#summary').open)throw Error('round end card should block gameplay and summary');
if(!$('#dawnTransition').hidden||!$('#dawnLighting').hidden)throw Error('dawn must wait until the next day is requested');
const fish=$('#roundEndFish').children;
if(fish.length!==5||Array.from(fish,icon=>Number(icon.className==='satisfied')).join('')!=='10101')throw Error('fish should match the five order ratings in order');
$('#roundEndNext').onclick();
await closing;
if(paused||!$('#roundEndCard').hidden||!$('#summary').open)throw Error('Next should open the summary');
const next=$('#again').onclick();
if(!paused||$('#dawnTransition').hidden||$('#summary').open||day!==1)throw Error('next day started before transition ended');
if($('#dawnLighting').hidden||sounds.at(-1)!=='birds2')throw Error('dawn should light the live kitchen and play birds');
finishDawn();
await next;
if(paused||!$('#dawnTransition').hidden||!$('#dawnLighting').hidden||day!==2||guestIndex!==0||receipts.length||stage!=='ingredients')throw Error('new day after dawn completes');
added=['Kibble','Kibble'];setStage('ready');action();setStage('eat');finishMeal();if(receipts[0].correct||receipts[0].missing.length===0)throw Error('wrong order feedback');
if(judge(['Turkey','Turkey'],['Turkey']).correct)throw Error('quantities');
if(judge(['Turkey'],['Turkey','Peas']).correct)throw Error('extras');
})()`,context);console.log('PASS: empty input, five customers, exact portions, wrong meal, closing and next day.');
context.navigator={};context.performance={now:()=>1000};context.cancelAnimationFrame=()=>{};context.setTimeout=setTimeout;context.clearTimeout=clearTimeout;
for(const selector of ['#cameraOverlay']){context.document.querySelector(selector).getContext=()=>({clearRect(){}});}
vm.runInContext(source('hand.js'),context);
vm.runInContext(`
let p=Array.from({length:21},()=>({x:.5,y:.5}));p[0]={x:.5,y:.9};p[9]={x:.5,y:.6};p[4]={x:.5,y:.4};p[8]={x:.52,y:.4};
if(!classify(p).pinched)throw Error('pinch detection');
p[4]={x:.1,y:.4};if(classify(p).pinched)throw Error('release detection');
armed=true;heldPinch=true;loseHand();if(armed||heldPinch||filtered!==null)throw Error('loss reset');
`,context);console.log('PASS: pinch, release and tracking-loss cancellation.');

vm.runInContext(`
let emitted=0,gesture={pinched:true,stir:true};
classify=()=>gesture;handEvent=()=>{emitted++;return {}};
hc.beginPath=hc.arc=hc.fill=()=>{};
video.readyState=2;video.videoWidth=640;video.videoHeight=480;video.currentTime=1;
handModel={detectForVideo:()=>({landmarks:[p]})};handActive=true;paused=false;stage='stir';loseHand();
loopHand();if(emitted!==0||armed)throw Error('stir before opening hand');
gesture={pinched:false,stir:false};video.currentTime++;loopHand();if(!armed)throw Error('open hand did not arm');
gesture={pinched:true,stir:true};video.currentTime++;loopHand();if(emitted!==1)throw Error('armed stirring blocked');
loseHand();video.currentTime++;loopHand();if(emitted!==1)throw Error('tracking loss did not require rearming');
`,context);
console.log('PASS: saved progress persists; stirring requires an open hand after tracking loss.');

vm.runInContext(`
let entryStarts=0,entryEnds=0;
window.CatEntrance={start(){entryStarts++},finish(){entryEnds++},render(){return true}};
window.entranceAvailable=true;
const beforeEntryXP=savedProgress.xp;
startGuest();
if(stage!=='arriving'||entryStarts!==1||!$('#action').disabled)throw Error('arrival did not lock cooking');
action();if(stage!=='arriving')throw Error('action bypassed arrival');
animateBowl=()=>{};renderServiceBowl=()=>{};updateCatArt=()=>{};alignTastingMouth=()=>{};
paused=true;animate(1000);if(stage!=='arriving')throw Error('arrival ignored pause');
paused=false;finishEntrance();
if(stage!=='ingredients'||entryEnds!==1||$('#kitchen').className==='customer-arriving')throw Error('skip did not restore cooking');
if(savedProgress.xp!==beforeEntryXP)throw Error('entry changed rewards');
startGuest();animateBowl=()=>{};renderServiceBowl=()=>{};updateCatArt=()=>{};alignTastingMouth=()=>{};
animate(1000);
if(stage!=='ingredients'||entryEnds!==2)throw Error('arrival did not complete on game clock');
sounds.length=0;
let arrivalFrame=0;
window.CatEntrance.isWalking=()=>arrivalFrame===1;
window.CatEntrance.orderReady=()=>arrivalFrame>=3;
window.CatEntrance.render=(seconds,onPawContact)=>{
 arrivalFrame++;
 if(arrivalFrame===2||arrivalFrame===3)onPawContact(arrivalFrame-2);
 return arrivalFrame===5;
};
startGuest();
for(let frame=1;frame<=5;frame++)animate(1000+frame*16);
if(sounds.join(',')!=='cat-walking,paw-plop-first,stop-cat-walking,paw-plop-second,cat-ordering')throw Error('arrival sound sequence');
if($('#sound-paw-plop-first').currentTime!==.76||$('#sound-paw-plop-second').currentTime!==.76)throw Error('both paw impacts should play without their lead-in');
if(stage!=='ingredients')throw Error('arrival did not settle after sound cues');
sounds.length=0;
setStage('eat');
lastTime=0;
animate(1200);
if(sounds.length)throw Error('lick sound started before the lick');
stageTime=LICK_START;
animate(1200);
if(sounds.join(',')!=='lick-something')throw Error('lick sound did not start');
stageTime=LICK_END;
animate(1200);
if(sounds.join(',')!=='lick-something,stop-lick-something')throw Error('lick sound did not stop');
sounds.length=0;
day=1;
for(let i=0;i<6;i++){
 day=1+Math.floor(i/5);
 guestIndex=i%5;
 syncDoorAmbience(1);
 syncDoorAmbience(.225);
 const ambience=$('#sound-'+(i%2?'cicada':'car-honking'));
 if(ambience.volume!==.5)throw Error('door ambience should fade out before stopping');
 syncDoorAmbience();
}
if(sounds.join(',')!==Array.from({length:6},(_,i)=>{
 const name=i%2?'cicada':'car-honking';
 return name+',stop-'+name;
}).join(','))throw Error('door ambience must play once per entrance and alternate across days');


`,context);
console.log('PASS: arrivals lock actions, respect pause and complete without changing XP. Arrival and licking sound cues match the animation phases.');

}
run().catch(error=>{console.error(error);process.exitCode=1;});
