const fs=require('fs'),vm=require('vm'),assert=require('assert');
const context=vm.createContext({console,localStorage:{getItem(){return null},setItem(){}}});
vm.runInContext(fs.readFileSync(__dirname+'/../progression.js','utf8'),context);
vm.runInContext(`
for(const c of CAT_PROFILES){
 const seen=new Set();
 for(let day=1;day<=14;day++){
  const p={day},line=(()=>{const lines=CAT_LINES[c.name].greeting;return lines[(day-1)%lines.length]})();
  if(seen.has(line))throw Error(c.name+' repeats a greeting within fourteen days');seen.add(line);
 }
 for(const kind of ['stir','ready','eat','happy'])if(new Set(CAT_LINES[c.name][kind]).size<5)throw Error(c.name+' needs more '+kind+' lines');
}
// Simulate the same cat moving to a different queue position on the next day.
profileForOrder=()=>CAT_PROFILES[0];
for(let day=1;day<60;day++)for(const kind of ['greeting','stir','ready','eat','happy']){
 if(catLine({day},4,kind)===catLine({day:day+1},3,kind))throw Error('adjacent day repeats '+kind);
 if(catLine({day},0,kind)!==catLine({day},4,kind))throw Error('queue position changes daily line');
}
`,context);
console.log('PASS: all eight cats have fourteen distinct greetings, five stage lines, and stable daily dialogue independent of queue position.');
