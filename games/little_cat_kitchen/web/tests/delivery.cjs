const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const els=new Map(),foods=[];
function element(){return {hidden:false,style:{setProperty(){}},dataset:{},children:[],classList:{toggle(){}},append(x){this.children.push(x)},replaceChildren(){this.children=[]},setAttribute(){},addEventListener(){},getBoundingClientRect(){return {left:20,top:30,width:100,height:90}}};}
const context={console,Math,localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame(){},Image:class{constructor(){Object.assign(this,element())}},document:{hidden:false,addEventListener(){},body:element(),createElement:element,querySelectorAll:()=>foods,querySelector(s){if(!els.has(s))els.set(s,element());return els.get(s)}},window:{addEventListener(){}}};
vm.createContext(context);for(const f of ['art-assets.js','progression.js','game.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),context);
context.foods=foods;context.assert=assert;
vm.runInContext(`names.forEach(name=>{const b=document.createElement('button');b.dataset.name=name;foods.push(b)});
savedProgress=cleanProgress({xp:100});stage='ingredients';renderProgress();assert.equal(foods.filter(b=>!b.disabled).length,6);
for(const count of [8,10,12]){
 document.querySelector('#delivery').onclick();
 const claims=savedProgress.claimed.length;document.querySelector('#delivery').onclick();assert.equal(savedProgress.claimed.length,claims);
 assert.equal(document.querySelector('#delivery').hidden,true);assert.equal(document.querySelector('#unlockNotice').hidden,false);
 animateDelivery(.31);animateDelivery(.7);
 assert.equal(foods.filter(b=>!b.disabled).length,count);assert.equal(document.querySelector('#unlockNotice').hidden,true);assert.equal(deliveryMotion,null);
}
assert.equal(savedProgress.xp,100);assert.equal(availableBox(savedProgress),null);`,context);
console.log('PASS: delivery blocks duplicate opening, clears after landing, unlocks exactly 6 → 8 → 10 → 12 foods without changing XP.');
