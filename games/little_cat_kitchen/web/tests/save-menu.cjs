const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const progression=require('../progression.js');
function setup(data){
 const stored=new Map([['little-cat-kitchen-progress-v1',JSON.stringify(data)],['unrelated-key','keep']]),els=new Map(),events=new Map(),timeouts=[];
 function element(){return {disabled:false,hidden:false,open:false,textContent:'',classList:{toggle(){},add(){}},listeners:new Map(),addEventListener(type,fn){this.listeners.set(type,fn)},showModal(){this.open=true},close(){this.open=false}};}
 for(const id of ['main-menu','menu-continue','menu-play','menu-save-preview','new-game-dialog','new-game-save-details','new-game-cancel','new-game-confirm','intro','begin','summary','cameraButton'])els.set(id,element());
 const state={resumes:0,reloads:0};const context={console:{log(){},warn(){},error(){}},Object,JSON,cleanProgress:progression.cleanProgress,savedProgress:data,paused:true,stage:'ingredients',localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},setTimeout(fn){timeouts.push(fn)},document:{getElementById:id=>els.get(id),querySelector:()=>({value:'mouse'}),addEventListener:(type,fn)=>events.set(type,fn)},window:{kitchenReady:true,matchMedia:()=>({matches:true}),startKitchenSession(){state.resumes++},location:{reload(){state.reloads++}},addEventListener(){}}};
 vm.createContext(context);let source=fs.readFileSync(path.join(__dirname,'..','ui.js'),'utf8');source=source.slice(source.indexOf('// SAVE & RESUME CONTROLLER'),source.indexOf('// ADAPTIVE MAIN MENU CONTROLLER'));vm.runInContext(source,context);
 const click=id=>els.get(id).listeners.get('click')?.({preventDefault(){},stopImmediatePropagation(){}});
 return {stored,els,state,context,click,finish:()=>{while(timeouts.length)timeouts.shift()()}};
}
let save=progression.cleanProgress({day:8,xp:390,bonds:{Mochi:100},receipts:[{name:'Mochi',correct:true}]});let s=setup(save);assert(!s.els.get('menu-continue').disabled);assert.match(s.els.get('menu-save-preview').textContent,/Day 8.*1 \/ 5/);
s.click('menu-play');assert(s.els.get('new-game-dialog').open);s.click('new-game-cancel');assert.equal(JSON.parse(s.stored.get('little-cat-kitchen-progress-v1')).xp,390);assert.equal(s.state.reloads,0);
s.click('menu-continue');s.finish();assert(s.els.get('main-menu').hidden);assert.equal(s.state.resumes,1);assert.equal(s.context.paused,false);assert.equal(JSON.parse(s.stored.get('little-cat-kitchen-progress-v1')).xp,390);
s=setup(save);s.click('menu-play');s.click('new-game-confirm');assert.equal(s.state.reloads,1);assert.equal(JSON.parse(s.stored.get('little-cat-kitchen-progress-v1')).xp,0);assert.equal(s.stored.get('unrelated-key'),'keep');
s=setup(progression.cleanProgress(null));assert(s.els.get('menu-continue').disabled);s.click('menu-play');assert(s.els.get('intro').open);assert(!s.els.get('new-game-dialog').open);s.click('begin');s.els.get('intro').listeners.get('close')();s.finish();assert.equal(s.state.resumes,1);
console.log('PASS: Shu Chang save menu resumes current progress, cancels reset safely, confirms new game, preserves unrelated storage and starts fresh tutorial once.');
