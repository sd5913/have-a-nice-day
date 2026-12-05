const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../game.js','utf8');
const judge=source.slice(source.indexOf('function count('),source.indexOf('\n}',source.indexOf('function judge('))+2);
const review=source.slice(source.indexOf('function catReviewText('),source.indexOf('\nfunction renderCatReview'));
const c=vm.createContext({Map,names:['Turkey','Chicken','Fish'],savedProgress:{},guestIndex:0,catLine:()=>c.voice});vm.runInContext(judge+'\n'+review,c);
for(const name of ['Mochi','Pepper','Maple','Cloud','Cocoa','Domino','Sesame','Latte']){
 c.voice=name+' personality line.';
 const result=c.catReviewText(0,c.judge(['Turkey','Turkey','Chicken'],['Fish','Fish','Turkey']));
 assert.equal(result,c.voice+'\nMissing: Turkey ×1, Chicken ×1.\nExtra: Fish ×2.');
 assert.equal(c.catReviewText(0,c.judge(['Turkey'],[])),c.voice+'\nMissing: Turkey ×1.');
 assert.equal(c.catReviewText(0,c.judge(['Turkey'],['Turkey','Chicken'])),c.voice+'\nExtra: Chicken ×1.');
 assert.equal(c.catReviewText(0,c.judge(['Turkey'],['Turkey'])),c.voice);
}
console.log('PASS: all eight cats retain their voice and report missing/extra ingredients with exact quantities, without error hints for correct orders.');
