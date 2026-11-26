'use strict';
const handButton=$('#cameraButton'),video=$('#cameraVideo'),panel=$('#cameraPanel'),cursor=$('#handCursor'),handStatus=$('#handStatus');
let handModel=null,stream=null,handActive=false,starting=false,session=0,frameId=0,lastVideo=-1,armed=false,heldPinch=false,rawPinch=false,wasStir=false,filtered=null,lastSeen=0;
const handCanvas=$('#cameraOverlay'),hc=handCanvas.getContext('2d');
function distance(p,a,b,aspect=1){return Math.hypot((p[a].x-p[b].x)*aspect,p[a].y-p[b].y);}
function classify(p,aspect=1){const scale=Math.max(distance(p,0,9,aspect),.001),ratio=distance(p,4,8,aspect)/scale;
rawPinch=ratio<(rawPinch?.45:.32);
const gaps=[[8,12],[12,16],[16,20]].map(([a,b])=>distance(p,a,b,aspect)/scale);
const extended=[[8,6],[12,10],[16,14],[20,18]].filter(([a,b])=>distance(p,0,a,aspect)>distance(p,0,b,aspect)*1.12).length>=3;
const tips=[4,8,12,16,20],cx=tips.reduce((s,i)=>s+p[i].x,0)/5,cy=tips.reduce((s,i)=>s+p[i].y,0)/5;
const bundled=Math.max(...tips.map(i=>Math.hypot((p[i].x-cx)*aspect,p[i].y-cy)))/scale<.85;
return {pinched:rawPinch,stir:rawPinch||bundled||(extended&&Math.max(...gaps)<.65&&distance(p,8,20,aspect)/scale<1.35)};}
function handEvent(type,x,y,down){const r=$('main').getBoundingClientRect(),clientX=r.left+x*r.width,clientY=r.top+y*r.height;const target=document.elementFromPoint(clientX,clientY)||$('#kitchen');target.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX,clientY,buttons:down?1:0,button:0,pointerId:77,pointerType:'pen'}));return target;}
function loseHand(){cancelDrag();armed=false;heldPinch=false;rawPinch=false;wasStir=false;filtered=null;cursor.hidden=true;lastAngle=null;}
function stopHand(){session++;handActive=false;starting=false;cancelAnimationFrame(frameId);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;loseHand();panel.hidden=true;handButton.disabled=false;handButton.textContent='Enable hand control';}
function timeout(p,ms,label){let t;return Promise.race([p,new Promise((_,reject)=>{t=setTimeout(()=>reject(new Error(label)),ms);})]).finally(()=>clearTimeout(t));}
handButton.onclick=async()=>{if(handActive||starting){stopHand();return;}const token=++session;starting=true;handButton.textContent='Starting camera…';panel.hidden=false;handStatus.textContent='Loading hand recognition…';
try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera not supported here. Open this file in Chrome or Safari.');
// Request camera directly from the user's click, before loading the model.
const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480},audio:false});if(token!==session){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;video.srcObject=stream;await video.play();
if(!handModel){const {HandLandmarker,FilesetResolver}=await timeout(import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs'),30000,'Could not load MediaPipe. Check your internet and retry.');
const files=await timeout(FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm'),30000,'Could not load recognition files. Check your internet.');
handModel=await timeout(HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.45,minHandPresenceConfidence:.45,minTrackingConfidence:.45}),45000,'Hand model did not load. Check your internet and retry.');}
if(token!==session)return;starting=false;handActive=true;lastVideo=-1;handButton.textContent='Switch to mouse';handStatus.textContent='Show an open hand once, then pinch to grab.';loopHand();
}catch(e){if(token!==session)return;stopHand();panel.hidden=false;handStatus.textContent=e.name==='NotAllowedError'?'Camera permission denied. Allow camera in your browser, then retry.':e.name==='NotFoundError'?'No camera found. Connect a camera and retry.':e.message;setMessage('Hand control could not start. See the camera message; mouse controls still work.');}};
function loopHand(){if(!handActive)return;try{if(video.readyState>=2&&video.currentTime!==lastVideo){lastVideo=video.currentTime;const result=handModel.detectForVideo(video,performance.now());hc.clearRect(0,0,320,240);const p=result.landmarks[0];
if(!p){if(performance.now()-lastSeen>200)loseHand();handStatus.textContent='Hand not visible — interaction paused. Show an open hand to resume.';}
else{lastSeen=performance.now();const state=classify(p,video.videoWidth/video.videoHeight);p.forEach(v=>{hc.beginPath();hc.arc((1-v.x)*320,v.y*240,3,0,Math.PI*2);hc.fillStyle='#8bce77';hc.fill();});
const ids=stage==='stir'?[0,5,9,17]:[4,8],x=1-ids.reduce((s,i)=>s+p[i].x,0)/ids.length,y=ids.reduce((s,i)=>s+p[i].y,0)/ids.length;
if(!filtered)filtered={x,y};else{filtered.x+=(x-filtered.x)*.4;filtered.y+=(y-filtered.y)*.4;}
cursor.hidden=paused;const screen=$('main').getBoundingClientRect();cursor.style.left=(screen.left+filtered.x*screen.width)+'px';cursor.style.top=(screen.top+filtered.y*screen.height)+'px';cursor.classList.toggle('grabbing',state.pinched);
if(paused){loseHand();handStatus.textContent='Close the instructions to play.';}else{
if(!state.pinched)armed=true;
if(stage==='stir'){if(!armed){lastAngle=null;wasStir=false;handStatus.textContent='Open your hand once to resume stirring.';}else if(state.stir){if(!wasStir)lastAngle=null;handEvent('pointermove',filtered.x,filtered.y,true);}else lastAngle=null;wasStir=armed&&state.stir;heldPinch=false;if(armed)handStatus.textContent=state.stir?'Stir gesture OK — circle the bowl.':'Bring fingers together, or pinch, then circle the bowl.';}
else{wasStir=false;const down=state.pinched&&armed;
if(down&&!heldPinch){const target=handEvent('pointerdown',filtered.x,filtered.y,true);const b=target.closest('button');if(b&&b.id!=='cameraButton'&&!b.classList.contains('food')&&!b.disabled)b.click();}
if(down)handEvent('pointermove',filtered.x,filtered.y,true);
if(!down&&heldPinch)handEvent('pointerup',filtered.x,filtered.y,false);
heldPinch=down;handStatus.textContent=!armed?'Open your hand once to begin.':down?'Holding — move to bowl, then release.':'Hand detected — pinch over food to grab.';}
}}}
}catch(e){stopHand();panel.hidden=false;handStatus.textContent='Recognition stopped: '+e.message+'. Retry or use the mouse.';}if(handActive)frameId=requestAnimationFrame(loopHand);}
window.addEventListener('pagehide',stopHand);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseHand();});
