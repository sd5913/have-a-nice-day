const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const nodes=new Map();function node(){return {hidden:false,style:{},dataset:{},width:1600,height:900,clears:0,getContext(){return {clearRect:()=>this.clears++}},append(n){nodes.set('#'+n.id,n)}};}
for(const id of ['cat','catSprite','kitchen','main-menu','customerEntrance','friendEntrance','cat-lick'])nodes.set('#'+id,node());nodes.get('#main-menu').hidden=true;
const $=s=>nodes.get(s);const old={ready:Promise.resolve(),start(){nodes.get('#customerEntrance').hidden=false},finish(){nodes.get('#customerEntrance').hidden=true},render:()=>true,doorTimeRemaining:t=>3-t,orderReady:()=>true};
const actor={ready:Promise.resolve(),start(){nodes.get('#friendEntrance').hidden=false},finish(){nodes.get('#friendEntrance').hidden=true;$('#cat').hidden=false},render:()=>true,doorTimeRemaining:t=>2-t,pose(){},meal(){},portraits:()=>['Cocoa','Domino','Sesame','Latte']};
const profiles=['Mochi','Pepper','Maple','Cloud','Cocoa','Domino','Sesame','Latte'].map(name=>({name}));
const c={console,Promise,$,cat:$('#cat'),stage:'result',stageTime:0,guestIndex:4,savedProgress:{party:null},CAT_PROFILES:profiles,catPoseFrames:profiles.map(p=>[p.name]),catFrames:[],current:()=>profiles[c.profile],profile:4,FriendActor:actor,updateCatArt(){c.oldDraws++},oldDraws:0,alignTastingMouth(){},document:{createElement:node,getElementById:id=>$('#'+id)},window:{CatEntrance:old},catLine:()=>''};vm.createContext(c);
let source=fs.readFileSync(path.join(__dirname,'..','friends-runtime.js'),'utf8');source=source.slice(source.indexOf('// Approved paired entrance:'),source.indexOf('FriendActor.ready.then'));vm.runInContext(source,c);
c.window.CatEntrance.start(0);assert($('#cat').hidden);assert($('#customerEntrance').hidden);assert(!$('#friendEntrance').hidden);for(const id of ['customerEntrance','friendEntrance','cat-lick'])assert($('#'+id).clears>0);
assert.equal(c.window.CatEntrance.doorTimeRemaining(1),1);assert.equal(c.window.CatEntrance.doorTimeRemaining(2.5),-.5);
c.stage='arriving';c.updateCatArt();assert($('#cat').hidden);
c.profile=1;c.window.CatEntrance.start(1);assert($('#friendEntrance').hidden);assert(!$('#customerEntrance').hidden);assert.equal($('#catSprite').dataset.frame,'');
assert.equal(c.window.CatEntrance.doorTimeRemaining(2.5),.5);assert.equal(c.window.CatEntrance.doorTimeRemaining(3),0);
c.stage='ingredients';c.updateCatArt();assert(!$('#cat').hidden);assert.equal(c.oldDraws,1);
c.stage='closed';c.updateCatArt();assert($('#cat').hidden);assert($('#friendEntrance').hidden);assert($('#friendCompanion').hidden);
$('#main-menu').hidden=false;c.stage='ingredients';c.updateCatArt();assert($('#cat').hidden);
const p=require('../progression.js');for(let i=0;i<8;i++){const state=p.cleanProgress(null);if(i>=4){state.party={friend:i-4,intro:false};}const order=i>=4?4:i;const greetings=new Set();for(let day=1;day<=5;day++){state.day=day;greetings.add(p.catGreeting(state,order));for(const kind of ['stir','ready','eat','happy','unsure','favorite','surprise'])assert(p.catLine(state,order,kind));}assert.equal(greetings.size,5);}
console.log('PASS: both entrance layers clear on switch, old poses reset, closed/menu scenes hide cats, all eight cats have five daily stories and personality lines.');

const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
assert.match(css,/#customerEntrance\s*\{[^}]*position\s*:\s*absolute/);
assert.match(css,/#dawnLighting[^{}]*#bowlFront\)\s*\{\s*display:\s*none/);
