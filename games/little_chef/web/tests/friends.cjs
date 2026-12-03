const assert=require('node:assert/strict'),p=require('../progression.js');
for(let friend=0;friend<4;friend++){
 let s=p.cleanProgress(null);assert.equal(p.journalUnlocked(s,friend+4),false);
 s.bonds[p.CAT_PROFILES[friend].name]=100;p.ensurePartyPlan(s,0);
 assert.equal(p.dayOrderCount(s),5);assert.equal(p.profileForOrder(s,3).name,p.CAT_PROFILES[friend].name);assert.equal(p.profileForOrder(s,4).name,p.CAT_PROFILES[friend+4].name);
 assert.equal(new Set(Array.from({length:5},(_,i)=>p.profileForOrder(s,i).name)).size,5);
 for(let i=0;i<4;i++){p.recordVisit(s,i);p.recordMeal(s,i,{correct:true});}
 assert.equal(s.introducedFriends[p.CAT_PROFILES[friend+4].name],false);assert(p.journalUnlocked(s,friend+4));
 s=p.cleanProgress(JSON.parse(JSON.stringify(s)));assert.equal(s.receipts.length,4);assert.equal(p.dayOrderCount(s),5);
 p.recordVisit(s,4);p.recordMeal(s,4,{correct:true});assert.equal(p.recordMeal(s,5,{correct:true}),null);assert.equal(p.recordVisit(s,5),false);
 s=p.cleanProgress(JSON.parse(JSON.stringify(s)));assert.equal(s.receipts.length,5);assert(s.introducedFriends[p.CAT_PROFILES[friend+4].name]);assert(p.advanceDay(s));p.ensurePartyPlan(s,0);
 assert.equal(p.dayOrderCount(s),5);assert.equal(p.profileForOrder(s,4).name,p.CAT_PROFILES[friend+4].name);assert.equal(s.party.intro,false);
}
// Legacy six-order days keep existing earned progress, cap receipts at five and defer introductions.
for(const completed of [3,4,5,6]){
 const raw={day:3,xp:200,bonds:{Mochi:100},visits:{Cocoa:1},introducedFriends:{Cocoa:completed===6},party:{friend:0,intro:true},activeRecipe:['Turkey','Chicken'],receipts:['Mochi','Pepper','Maple','Cloud','Mochi','Cocoa'].slice(0,completed).map(name=>({name,correct:true,bondGain:20}))};
 let s=p.cleanProgress(raw);assert.equal(s.xp,200);assert.equal(s.bonds.Mochi,100);assert.equal(s.receipts.length,Math.min(completed,5));assert.equal(s.party,null);assert.equal(s.activeRecipe,null);s=p.cleanProgress(JSON.parse(JSON.stringify(s)));assert.equal(s.receipts.length,Math.min(completed,5));assert.equal(p.dayOrderCount(s),5);
}
console.log('PASS: all four introductions have five distinct guests, no sixth order, interrupted pair resumes, independent return and legacy six-order save migration.');
