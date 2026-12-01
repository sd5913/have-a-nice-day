const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const source=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const elements=new Map();function el(){return {classList:{toggle(){}},style:{setProperty(){}},dataset:{},children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},getBoundingClientRect(){return {left:0,top:0,width:1000,height:562.5}}};}
const context={localStorage:{getItem(key){return key==='little-cat-kitchen-progress-v1'?JSON.stringify({xp:55,claimed:[20],featured:null}):null},setItem(){}},console,Math,Image:class{},requestAnimationFrame(){},confirm:()=>true,document:{querySelectorAll(){return []},querySelector(s){if(!elements.has(s))elements.set(s,el());return elements.get(s)},createElement:el,body:el(),addEventListener(){},hidden:false},window:{addEventListener(){}}};vm.createContext(context);vm.runInContext(source('art-assets.js'),context);vm.runInContext(source('progression.js'),context);vm.runInContext(source('game.js'),context);
async function run(){
const overlay=context.document.querySelector('#roundTransition');
const video={style:{},play:()=>Promise.resolve(),pause(){},removeAttribute(name){delete this[name]},load(){}};
const skip={};
overlay.querySelector=selector=>selector==='video'?video:skip;
context.transitionVideo=video;
context.transitionSkip=skip;

await vm.runInContext(`(async ()=>{
if(savedProgress.xp!==55||!savedProgress.claimed.includes(20))throw Error('saved progress unexpectedly reset');
startGuest();
if(stage!=='ingredients'||current().name!=='Mochi')throw Error('initial customer');
action();if(stage!=='ingredients')throw Error('empty order guard');
let closing;
for(let i=0;i<5;i++){
 added=recipe.slice();action();if(stage!=='stir')throw Error('mix stage');
 setStage('ready');action();if(stage!=='approach')throw Error('serve');
 setStage('eat');finishMeal();if(receipts.length!==i+1||!receipts[i].correct)throw Error('score');
 closing=action();
}
if(stage!=='closed'||receipts.length!==5)throw Error('day end');
if(!paused||!$('#roundTransition').open||$('#summary').open)throw Error('summary transition must block gameplay and summary');
if(!transitionVideo.src.endsWith('/round_end_summary.mp4'))throw Error('round end video source');
if(!transitionSkip.hidden)throw Error('round end should hide Skip');
if(transitionVideo.style.objectFit!=='cover')throw Error('round end video should fill the overlay');

transitionVideo.currentTime=1.25;
transitionVideo.ontimeupdate();
if($('#transitionNext').hidden)throw Error('Next should be available when the video button is in place');
$('#transitionNext').onclick();
await closing;
if(!$('#transitionNext').hidden||paused||$('#roundTransition').open||!$('#summary').open)throw Error('summary should open after playback');
const next=$('#again').onclick();
if(!paused||!$('#roundTransition').open||$('#summary').open||day!==1)throw Error('next day started before transition ended');
if(!transitionVideo.src.endsWith('/next_round_transition.mp4'))throw Error('next day video source');
if(transitionSkip.hidden)throw Error('next day should show Skip');
if(transitionVideo.style.objectFit!=='contain')throw Error('next day video should retain its original fit');
transitionSkip.onclick();
await next;
if(paused||$('#roundTransition').open||day!==2||guestIndex!==0||receipts.length||stage!=='ingredients')throw Error('new day after skipping');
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

}
run().catch(error=>{console.error(error);process.exitCode=1;});
