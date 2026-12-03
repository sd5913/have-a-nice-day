const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const source=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const elements=new Map();function el(){return {classList:{toggle(){}},style:{setProperty(){}},dataset:{},children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},setAttribute(){},focus(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},getBoundingClientRect(){return {left:0,top:0,width:1000,height:562.5}}};}
const context={localStorage:{getItem(key){return key==='little-cat-kitchen-progress-v1'?JSON.stringify({xp:55,claimed:[20],featured:null}):null},setItem(){}},console,Math,Image:class{},requestAnimationFrame(){},confirm:()=>true,document:{querySelectorAll(){return []},querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},createElement:el,body:el(),addEventListener(){},hidden:false},window:{addEventListener(){}}};vm.createContext(context);vm.runInContext(source('art-assets.js'),context);vm.runInContext(source('progression.js'),context);vm.runInContext(source('game.js'),context);
async function run(){
var finishDawn;context.setTimeout=(callback,duration)=>{if(duration===4800)finishDawn=callback;return setTimeout(callback,duration);};context.finishDawn=()=>finishDawn();
context.clearTimeout=clearTimeout;
for(const selector of ['#dawnLighting','#dawnTransition','#roundEndCard']){
 context.document.querySelector(selector).hidden=true;
}

await vm.runInContext(`(async ()=>{
if(savedProgress.xp!==55||!savedProgress.claimed.includes(20))throw Error('saved progress unexpectedly reset');
startGuest();
if(stage!=='ingredients'||current().name!=='Mochi')throw Error('initial customer');
action();if(stage!=='ingredients')throw Error('empty order guard');
let closing;
for(let i=0;i<5;i++){
 added=recipe.slice();action();if(stage!=='stir')throw Error('mix stage');
 setStage('ready');action();if(stage!=='approach')throw Error('serve');
 setStage('eat');if(i===1||i===3)added.push(recipe[0]);
 finishMeal();if(receipts.length!==i+1||receipts[i].correct!==(i!==1&&i!==3))throw Error('score');
 closing=action();
}
if(stage!=='closed'||receipts.length!==5)throw Error('day end');
if(!paused||$('#roundEndCard').hidden||$('#summary').open)throw Error('round end card should block gameplay and summary');
if(!$('#dawnTransition').hidden||!$('#dawnLighting').hidden)throw Error('dawn must wait until the next day is requested');
const fish=$('#roundEndFish').children;
if(fish.length!==5||Array.from(fish,icon=>Number(icon.className==='satisfied')).join('')!=='10101')throw Error('fish should match the five order ratings in order');
$('#roundEndNext').onclick();
await closing;
if(paused||!$('#roundEndCard').hidden||!$('#summary').open)throw Error('Next should open the summary');
const next=$('#again').onclick();
if(!paused||$('#dawnTransition').hidden||$('#summary').open||day!==1)throw Error('next day started before transition ended');
if($('#dawnLighting').hidden)throw Error('dawn should light the live kitchen');
finishDawn();
await next;
if(paused||!$('#dawnTransition').hidden||!$('#dawnLighting').hidden||day!==2||guestIndex!==0||receipts.length||stage!=='ingredients')throw Error('new day after skipping');
added=['Kibble','Kibble'];setStage('ready');action();setStage('eat');finishMeal();if(receipts[0].correct||receipts[0].missing.length===0)throw Error('wrong order feedback');
if(judge(['Turkey','Turkey'],['Turkey']).correct)throw Error('quantities');
if(judge(['Turkey'],['Turkey','Peas']).correct)throw Error('extras');
})()`,context);console.log('PASS: empty input, five customers, exact portions, wrong meal, closing and next day.');
context.navigator={};context.performance={now:()=>1000};context.cancelAnimationFrame=()=>{};var finishDawn;context.setTimeout=(callback,duration)=>{if(duration===4800)finishDawn=callback;return setTimeout(callback,duration);};context.finishDawn=()=>finishDawn();context.clearTimeout=clearTimeout;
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
`,context);
console.log('PASS: arrivals lock actions, respect pause and complete without changing XP.');

}
run().catch(error=>{console.error(error);process.exitCode=1;});
