const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'..','Play.html'),'utf8');
const script=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const image='data:image/png;base64,aGVsbG8=';
const fixture=`<style>.fresh{background-image:url("${image}")}.resume{background-image:url('${image}')}</style><p>Menu</p>`;
(async()=>{
 let signal;const started=new Promise(r=>signal=r),resolvers=[],events=[],status={textContent:''};let blobs=0,written;
 const c={Uint8Array,Map,Promise,Blob,Response,DecompressionStream,atob,globalThis:null,kitchenPlayParts:[zlib.gzipSync(fixture).toString('base64')],URL:{createObjectURL(){return 'blob:menu-'+(++blobs)}},Image:class{decode(){signal();return new Promise(r=>resolvers.push(r))}},document:{open(){events.push('open')},write(text){written=text},close(){events.push('close')},getElementById(){return status}}};c.globalThis=c;vm.createContext(c);const pending=vm.runInContext(script,c);
 await started;assert.equal(written,undefined);assert.equal(blobs,1);assert.equal(resolvers.length,1);resolvers.forEach(r=>r());await pending;
 assert.deepEqual(events,['open','close']);assert(!written.includes('data:image'));assert.equal((written.match(/blob:menu-1/g)||[]).length,2);
 assert(!status.textContent);console.log('PASS: startup waits for menu artwork decoding and deduplicates repeated background images before displaying the menu.');
})().catch(e=>{console.error(e);process.exitCode=1});
