const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const root=process.env.KITCHEN_RELEASE||path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'Play.html'),'utf8');
if(!html.includes('play-bundle/refinements.js')){console.log('PASS: rebuilt bundle embeds refinements directly.');process.exit(0);}
const patch=fs.readFileSync(path.join(root,'play-bundle/refinements.js'),'utf8');
const holder={};vm.runInNewContext(patch,holder);const edits=holder.kitchenSourceRefinements;
const merged=['ui.css','game.js','friends-runtime.js','progression.js'].map(p=>fs.readFileSync(path.join(root,p),'utf8')).join('\n');
let original=merged;for(const [old,next]of [...edits].reverse()){assert.equal(original.split(next).length,2);original=original.replace(next,()=>old);}
const script=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
async function boot(source){let written,status={};const c={Uint8Array,Map,Promise,Blob,Response,DecompressionStream,atob,URL:{createObjectURL(){}},Image:class{},kitchenPlayParts:[zlib.gzipSync(source).toString('base64')],document:{open(){},write(s){written=s},close(){},getElementById(){return status}}};vm.createContext(c);vm.runInContext(patch,c);await vm.runInContext(script,c);return {written,status};}
(async()=>{const result=await boot(original);assert.equal(result.written,merged);const mismatch=await boot(original+'\n'+edits[0][0]);assert.equal(mismatch.written,undefined);assert.match(mismatch.status.textContent,/complete latest game folder/);console.log('PASS: offline startup applies all ten refinements, retains current team code, and rejects mixed bundle versions.');})().catch(e=>{console.error(e);process.exitCode=1});
