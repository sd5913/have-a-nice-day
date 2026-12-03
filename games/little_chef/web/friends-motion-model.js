/* Shared timing model: sample by seconds so pause, seek and low frame rates remain deterministic. */
(function(root){
'use strict';
const cats=[
 {id:'cocoa',name:'Cocoa',personality:'害羞黏人',walk:1.18,rise:1.2,gesture:'慢眨眼，轻轻歪头',review:'Mrrp… I saved my happiest purr for you.'},
 {id:'domino',name:'Domino',personality:'活泼爱闹',walk:.94,rise:.7,gesture:'轻快探头，抬爪打招呼',review:'Me-wow! One more bowl for this tiny tummy?'},
 {id:'sesame',name:'Sesame',personality:'外冷内热',walk:1.28,rise:1.05,gesture:'稳稳搭爪，慢眨眼认可',review:'Hm. Acceptable. …Purrrrr. You heard nothing.'},
 {id:'latte',name:'Latte',personality:'好奇话多',walk:1.06,rise:.9,gesture:'左右张望，歪头凑近',review:'Mrrrow! What’s in this? Can I watch you make it?'}
];
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v);};
function entrance(t,cat){
 const sideEnd=2.7*cat.walk,approachEnd=sideEnd+5*cat.walk,popStart=approachEnd+.25,end=popStart+.45+cat.rise;
 if(t<sideEnd){const u=clamp(t/sideEnd);return {phase:'side',x:570+160*u,y:274,height:91,step:u*24,turn:clamp((u-.83)/.17),end};}
 if(t<approachEnd){const u=clamp((t-sideEnd)/(5*cat.walk));return {phase:'approach',x:730,y:274+450*u,height:91+195*u,step:u*32,end};}
 if(t<popStart)return {phase:'hidden',end};
 return {phase:'pop',rise:ease((t-popStart-.4)/cat.rise),paws:ease((t-popStart)/.32),secondPaw:ease((t-popStart-.15)/.32),settled:Math.max(0,t-end),end};
}
const api={cats,clamp,ease,entrance};root.FriendMotion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
