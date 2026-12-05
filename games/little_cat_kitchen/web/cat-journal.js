'use strict';
(() => {
 const dialog=$('#catJournal'),button=$('#catJournalButton');
 let selected=0,wasPaused=false;
 function el(tag,text,className){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;}
 function portrait(index,className){const img=el('img',undefined,className);img.src=index>=4?FriendActor.portraits()[index-4]:(catPoseFrames[index]?.[0]||catFrames[index]);img.alt=CAT_PROFILES[index].name;return img;}
 function render(){
  const nav=$('#journalCats');nav.replaceChildren();
  const visible=CAT_PROFILES.map((c,i)=>i).filter(i=>journalUnlocked(savedProgress,i));
  if(!visible.includes(selected))selected=visible[0];
  visible.forEach(i=>{const c=CAT_PROFILES[i];const b=el('button',undefined,'journal-cat');b.type='button';b.setAttribute('aria-pressed',String(i===selected));b.append(portrait(i));const label=el('span');label.append(el('strong',c.name),el('small',(savedProgress.visits[c.name]||savedProgress.bonds[c.name])?'A familiar face':'Not met yet'));b.append(label);b.addEventListener('click',()=>{selected=i;render();$('#journalCats').querySelector('[aria-pressed="true"]')?.focus();});nav.append(b);});
  const c=CAT_PROFILES[selected],bond=savedProgress.bonds[c.name],detail=$('#journalDetail');detail.replaceChildren();
  detail.append(portrait(selected,'journal-portrait'),el('h3',c.name,'journal-name'),el('p',c.personality,'journal-personality'),el('p',c.greeting,'journal-intro'));
  const stats=el('div',undefined,'journal-stats');for(const [value,label]of [[`${bond} / 100`,'Friendship'],[savedProgress.visits[c.name],'Recorded visits']]){const item=el('div');item.append(el('strong',String(value)),el('span',label));stats.append(item);}detail.append(stats);
  const bar=el('progress',undefined,'journal-bond');bar.max=100;bar.value=bond;bar.setAttribute('aria-label',`${c.name} friendship: ${bond} out of 100`);detail.append(bar,el('p',bondLabel(bond),'journal-personality'),el('h4','Favorite foods','journal-detail-label'));
  const foods=el('div',undefined,'journal-favorites'),available=unlockedFoods(savedProgress);c.favorites.forEach(name=>{const card=el('div',undefined,'journal-food'),img=el('img');img.src=portionSprites[name]||sprites[name];img.alt='';card.append(img,el('span',name));if(!available.includes(name))card.append(el('small','Not unlocked yet'));foods.append(card);});detail.append(foods);
 }
 button.addEventListener('click',()=>{if(!window.kitchenReady||dialog.open||!$('#roundEndCard').hidden||!$('#dawnTransition').hidden)return;wasPaused=paused;cancelDrag();paused=true;selected=CAT_PROFILES.indexOf(profileForOrder(savedProgress,guestIndex));render();dialog.showModal();});
 $('#closeCatJournal').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{paused=wasPaused;button.focus();});
 button.disabled=!window.kitchenReady;document.addEventListener('kitchen-ready',()=>{button.disabled=false;});
})();
