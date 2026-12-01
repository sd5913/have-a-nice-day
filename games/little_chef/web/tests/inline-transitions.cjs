const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'game.js'),'utf8');
const body=source.slice(source.indexOf('async function playRoundTransition('),source.indexOf('\nasync function closeDay('));
async function check(filename,fail=false){
 const video={style:{},play(){queueMicrotask(()=>fail?this.onerror():this.onended());return Promise.resolve()},pause(){},load(){},removeAttribute(){}};
 const buttons={skip:{},play:{},next:{}};
 const overlay={hidden:true,querySelector(s){return s==='video'?video:buttons.skip}};
 const audio={paused:false,pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
 const context={paused:false,lastTime:1,cancelDrag(){},document:{querySelectorAll(){return[audio]}},$:(s)=>({'#roundTransition':overlay,'#transitionPlay':buttons.play,'#transitionNext':buttons.next}[s])};
 vm.createContext(context);vm.runInContext(body,context);
 const pending=vm.runInContext(`playRoundTransition('${filename}')`,context);
 assert.strictEqual(overlay.hidden,false);assert.strictEqual(context.paused,true);
 await pending;
 assert.strictEqual(overlay.hidden,true);assert.strictEqual(context.paused,false);assert.strictEqual(audio.paused,false);assert.strictEqual(video.onended,null);
}
(async()=>{await check('round_end_summary.mp4');await check('next_round_transition.mp4');await check('next_round_transition.mp4',true);
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert(!html.includes('id="skipEntrance"'));
 assert(!html.includes('<dialog id="roundTransition"'));
 assert(html.indexOf('id="roundTransition"')>html.indexOf('id="kitchen"'));
 console.log('PASS: inline transitions finish or fail safely; no entrance skip button or transition dialog.');})().catch(e=>{console.error(e);process.exitCode=1});
