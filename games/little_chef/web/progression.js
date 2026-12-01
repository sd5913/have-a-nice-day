'use strict';
const STARTER=['Chicken','Turkey','Carrot','Fish','Pumpkin','Peas'];
const MILESTONES=[{xp:20,foods:['Egg','Broccoli']},{xp:50,foods:['Salmon','Kibble']},{xp:90,foods:['Shrimp','Mushroom']}];
const BOND_GAIN=5;
function cleanProgress(raw){
 raw=raw&&typeof raw==='object'?raw:{};
 const safe=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
 const bonds=Object.fromEntries(CAT_PROFILES.map(c=>[c.name,safe(raw.bonds?.[c.name],100)]));
 const receipts=[];
 for(const r of Array.isArray(raw.receipts)?raw.receipts.slice(0,5):[]){
  const expected=CAT_PROFILES[receipts.length%4].name;
  if(!r||r.name!==expected||typeof r.correct!=='boolean')break;
  receipts.push({name:expected,correct:r.correct,earned:r.correct?10:5,bondGain:safe(r.bondGain,BOND_GAIN),
   missing:Array.isArray(r.missing)?r.missing.filter(n=>typeof n==='string'):[],
   extra:Array.isArray(r.extra)?r.extra.filter(n=>typeof n==='string'):[]});
 }
 const claimed=Array.isArray(raw.claimed)?[...new Set(raw.claimed.filter(n=>MILESTONES.some(m=>m.xp===n)))]:[];
 return {xp:safe(raw.xp),claimed,
  featured:typeof raw.featured==='string'&&MILESTONES.some(m=>m.foods.includes(raw.featured))?raw.featured:null,
  day:Math.max(1,safe(raw.day)),bonds,receipts,
  dayStartClaimed:Array.isArray(raw.dayStartClaimed)?raw.dayStartClaimed.filter(n=>claimed.includes(n)):claimed.slice(),
  activeRecipe:Array.isArray(raw.activeRecipe)&&raw.activeRecipe.length>=2&&raw.activeRecipe.length<=12&&raw.activeRecipe.every(n=>unlockedFoods({claimed}).includes(n))?raw.activeRecipe.slice():null};
}
function bondLabel(value){return value>=60?'Best friends':value>=30?'Little friend':value>=15?'Regular guest':value>=5?'Getting to know you':'First hellos';}
function recordMeal(p,index,result){
 if(index!==p.receipts.length||index>=5)return null;
 const name=CAT_PROFILES[index%4].name,earned=result.correct?10:5;
 const bondGain=result.correct?Math.min(BOND_GAIN,100-p.bonds[name]):0;
 p.xp+=earned;p.bonds[name]+=bondGain;
 const receipt={name,earned,bondGain,...result};p.receipts.push(receipt);p.activeRecipe=null;
 return receipt;
}
function advanceDay(p){
 if(p.receipts.length!==5)return false;
 p.day++;p.receipts=[];p.activeRecipe=null;p.dayStartClaimed=p.claimed.slice();return true;
}
function catGreeting(p,index){
 const c=CAT_PROFILES[index%4],b=p.bonds[c.name];
 if(p.day===1&&index<4)return c.greeting;
 const greetings=[
  b>=15?'Purrr! My favorite chef! Is my usual bowl ready?':'Me again! My tummy remembered the way here.',
  b>=15?'I saved this seat. You know my order, right?':'Mrrp. I came back. The fish helped.',
  b>=15?'Your official taste tester is back! What are we making?':'Me-wow! Any new flavors to investigate today?',
  b>=15?'I dreamed about your cooking... just five more minutes.':'A little bowl, and then a little nap?'
 ];
 return greetings[index%4];
}

function unlockedFoods(p){return [...STARTER,...MILESTONES.filter(m=>p.claimed.includes(m.xp)).flatMap(m=>m.foods)];}
function availableBox(p){return MILESTONES.find(m=>p.xp>=m.xp&&!p.claimed.includes(m.xp))||null;}
function nextMilestone(p){return MILESTONES.find(m=>!p.claimed.includes(m.xp))||null;}
function claimBox(p){const box=availableBox(p);if(!box)return null;p.claimed.push(box.xp);p.featured=box.foods[0];return box;}
const CAT_PROFILES=[
 {name:'Mochi',personality:'Friendly foodie',favorites:['Chicken','Salmon'],accepts:['Chicken','Turkey','Carrot','Fish','Pumpkin','Peas','Egg','Salmon','Kibble','Shrimp'],greeting:'Mochi loves hearty meals and often asks for seconds.',recipes:[['Chicken','Chicken','Turkey'],['Chicken','Fish','Turkey'],['Chicken','Egg','Turkey'],['Salmon','Chicken','Pumpkin']],reaction:'Mochi lifts a paw: another serving, please!'},
 {name:'Pepper',personality:'Quiet and particular',favorites:['Fish','Salmon'],accepts:['Fish','Salmon','Turkey','Shrimp'],greeting:'Pepper quietly watches. Simple fish dishes are the favorite.',recipes:[['Fish','Fish','Turkey'],['Fish','Turkey'],['Salmon','Turkey'],['Shrimp','Fish','Turkey']],reaction:'Pepper gives you a slow, approving blink.'},
 {name:'Maple',personality:'Curious explorer',favorites:['Pumpkin','Peas','Broccoli','Mushroom'],accepts:['Pumpkin','Peas','Carrot','Broccoli','Mushroom','Turkey','Chicken','Fish','Egg','Salmon','Shrimp','Kibble'],greeting:'Maple is curious about colorful vegetables and new ingredients.',recipes:[['Pumpkin','Carrot','Peas'],['Pumpkin','Peas','Turkey'],['Broccoli','Carrot','Turkey'],['Mushroom','Pumpkin','Peas']],reaction:'Maple tilts their head, delighted by the new flavors.'},
 {name:'Cloud',personality:'Sleepy and gentle',favorites:['Turkey','Egg'],accepts:['Turkey','Egg','Chicken','Pumpkin'],greeting:'Cloud is a little sleepy and likes small, simple turkey-and-egg meals.',recipes:[['Chicken','Turkey'],['Turkey','Turkey','Pumpkin'],['Egg','Turkey'],['Egg','Turkey','Turkey']],reaction:'Cloud closes their eyes and settles into a contented nap.'}
];
function chooseRecipe(p,guest,day){const allowed=unlockedFoods(p),profile=CAT_PROFILES[guest%4];const pools=profile.recipes.filter(r=>r.every(n=>allowed.includes(n)));let recipe=pools[(day-1+Math.floor(guest/4))%pools.length].slice();if(p.featured&&allowed.includes(p.featured)&&profile.accepts.includes(p.featured)){const favorite=profile.favorites.find(n=>allowed.includes(n)&&n!==p.featured)||'Turkey';recipe=[p.featured,favorite];if(guest%4===0)recipe.push(favorite);p.featured=null;}return recipe;}
if(typeof module!=='undefined')module.exports={cleanProgress,unlockedFoods,availableBox,nextMilestone,claimBox,chooseRecipe,CAT_PROFILES,bondLabel,recordMeal,advanceDay,catGreeting};
