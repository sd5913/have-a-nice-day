
'use strict';

const guests=CAT_PROFILES.map(p=>({...p,type:p.personality,likes:p.greeting}));
const names=['Fish','Chicken','Kibble','Pumpkin','Carrot','Peas','Turkey','Salmon','Egg','Broccoli','Shrimp','Mushroom'];
const positions=[[7,65],[18,65],[7,85],[18,85],[65,65],[89,65],[77,85],[89,85],[29,65],[29,85],[65,85],[77,65]];

const $=s=>document.querySelector(s),cat=$('#cat');

let guestIndex=0,day=1,stage='ingredients',added=[],recipe=[],receipts=[],progress=0,lastAngle=null,direction=0,travel=0,drag=null,clock=0,stageTime=0,lastTime=0,paused=false;

const sprites={};
const portionSprites={};

let stirTarget=0,stirPhase=0,buttonMixing=false;
let stirSoundActive=false,stirSoundUntil=0;

const SAVE_KEY='little-cat-kitchen-progress-v1';

// Explicit fresh-start link resets only this game's progress.
if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('newGame')==='1'){
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem('little-cat-kitchen-started-v1');
    const cleanURL=new URL(location.href);cleanURL.searchParams.delete('newGame');
    history.replaceState(null,'',cleanURL.href);
}


let savedProgress,storageOK=true;

try {
    savedProgress=cleanProgress(JSON.parse(localStorage.getItem(SAVE_KEY)||'null'));
} catch(e) {
    savedProgress=cleanProgress(null);
    storageOK=false;
}

day=savedProgress.day;
receipts=savedProgress.receipts;
guestIndex=Math.min(receipts.length,dayOrderCount(savedProgress)-1);

function saveProgress(){
    try{
        localStorage.setItem(SAVE_KEY,JSON.stringify(savedProgress));
        storageOK=true;
    }catch(e){
        storageOK=false;
    }

    $('#saveStatus').textContent=storageOK
        ?'Progress saved on this browser'
        :'Saving unavailable — keep this page open';
}

let deliveryMotion=null;
let visibleDelivery=null,pendingDeliverySound=null,deliverySoundBlocked=false;

function flushDeliverySound(fromGesture=false){
    if(!pendingDeliverySound||paused||document.hidden||stage==='closed')return;
    const menu=$('#main-menu');
    if((menu&&!menu.hidden)||(deliverySoundBlocked&&!fromGesture))return;

    const delivery=pendingDeliverySound;
    pendingDeliverySound=null;
    deliverySoundBlocked=false;
    playKitchenSound('special-box',0,error=>{
        if(error.name==='NotAllowedError'&&visibleDelivery===delivery){
            pendingDeliverySound=delivery;
            deliverySoundBlocked=true;
        }
    });
}



function renderProgress(){
    const delivery=availableBox(savedProgress);
    const next=nextMilestone(savedProgress);

    $('#xpLabel').textContent='XP '+savedProgress.xp;
    $('#xpBar').max=next?next.xp:90;
    $('#xpBar').value=savedProgress.xp;

    $('#nextUnlock').textContent=next
        ?(availableBox(savedProgress)
            ?'Delivery ready!'
            :next.foods.join(' + ')+' at '+next.xp+' XP')
        :'All ingredients unlocked!';

    $('#delivery').hidden=Boolean(deliveryMotion)||!availableBox(savedProgress);

    if(delivery!==visibleDelivery){
        visibleDelivery=delivery;
        pendingDeliverySound=delivery;
        deliverySoundBlocked=false;
    }
    flushDeliverySound();

    const allowed=unlockedFoods(savedProgress);

    document.querySelectorAll('.food').forEach(b=>{
        const locked=!allowed.includes(b.dataset.name);

        b.hidden=locked||Boolean(deliveryMotion?.foods.includes(b.dataset.name));
        b.disabled=locked;
        b.classList.toggle('locked',locked);
        b.setAttribute('aria-label',(locked?'Locked ingredient: ':'Drag ')+b.dataset.name);
        b.title=locked?'Unlock through experience':b.dataset.name;
    });

    $('#saveStatus').textContent=storageOK
        ?'Saved on this browser'
        :'Saving unavailable — progress lasts this session';
}

$('#delivery').onclick=()=>{
    if(deliveryMotion)return;
    if(!['ingredients','result','closed'].includes(stage)){
        setMessage('Finish this meal, then open your delivery.');
        return;
    }

    const box=claimBox(savedProgress);

    if(!box)return;
    playKitchenSound('unbox');

    saveProgress();
    deliveryMotion={foods:box.foods.slice(),elapsed:0,flights:null};
    renderProgress();

    const notice=$('#unlockNotice');

    notice.style.background='';
    notice.replaceChildren();

    for(const n of box.foods){
        const img=new Image();

        img.src=sprites[n];
        img.alt=n;

        notice.append(img);
    }

    notice.hidden=false;

    setMessage('Unlocked '+box.foods.join(' and ')+'! A matching customer will try the new ingredients.');
};

function animateDelivery(dt){
    if(!deliveryMotion)return;
    const motion=deliveryMotion,notice=$('#unlockNotice');
    motion.elapsed+=dt;
    if(motion.elapsed<.3)return;
    if(!motion.flights){
        motion.flights=Array.from(notice.children).map((img,i)=>{
            const from=img.getBoundingClientRect();
            const target=Array.from(document.querySelectorAll('.food')).find(b=>b.dataset.name===motion.foods[i]);
            // Hidden slots still need their layout measured for the landing destination.
            target.hidden=false;target.style.visibility='hidden';
            const to=target.getBoundingClientRect();
            Object.assign(img.style,{position:'fixed',margin:'0',maxWidth:'none',zIndex:'11'});
            return {img,from,to,target};
        });
        notice.style.background='transparent';
    }
    const u=Math.min(1,(motion.elapsed-.3)/.65),e=u*u*(3-2*u);
    for(const {img,from,to} of motion.flights){
        img.style.left=(from.left+(to.left-from.left)*e)+'px';
        img.style.top=(from.top+(to.top-from.top)*e-Math.sin(u*Math.PI)*35)+'px';
        img.style.width=(from.width+(to.width-from.width)*e)+'px';
        img.style.height=(from.height+(to.height-from.height)*e)+'px';
    }
    if(u===1){
        for(const {target} of motion.flights)target.style.visibility='';
        notice.hidden=true;notice.replaceChildren();notice.style.background='';
        deliveryMotion=null;renderProgress();
    }
}

function count(a){
    return a.reduce((r,n)=>(r[n]=(r[n]||0)+1,r),{});
}

function judge(wanted,actual){
    const w=count(wanted),a=count(actual);

    return {
        correct:names.every(n=>(w[n]||0)===(a[n]||0)),
        missing:names.filter(n=>(a[n]||0)<(w[n]||0)),
        extra:names.filter(n=>(a[n]||0)>(w[n]||0))
    };
}

function current(){
    const p=profileForOrder(savedProgress,guestIndex);return {...p,type:p.personality,likes:p.greeting};
}

let catDialogueTime=0;
function sayCat(text,duration=6,rating=null){
    $('#speech').textContent=text;
    $('#dialogueName').textContent=current().name;
    $('#dialogueText').textContent=text;
    const stars=$('#dialogueStars');stars.hidden=rating===null;
    if(rating!==null){stars.textContent='★'.repeat(rating)+'☆'.repeat(5-rating);stars.setAttribute('aria-label',rating+' out of 5');}
    const center=savedProgress.party?.intro&&guestIndex>=3?(guestIndex===3?43.75:62.5):48;
    $('#catDialogue').style.left=(center-21.75)+'%';
    $('#catDialogue').hidden=['arriving','closed'].includes(stage)||!text;
    catDialogueTime=duration;
}
$('#catDialogue').onclick=()=>{$('#catDialogue').hidden=true;catDialogueTime=0;};

function setMessage(s){
    $('#message').textContent=s;
}

function playKitchenSound(name,startAt=0,onError=()=>{}){
    const sound=$('#sound-'+name);
    if(!sound||typeof sound.play!=='function')return null;
    sound.currentTime=startAt;
    sound.play().catch(onError);
    return sound;
}

function startBackgroundMusic(){
    const music=$('#backgroundMusic');
    if(music.paused)music.play().catch(()=>{});
}

document.addEventListener('DOMContentLoaded',()=>{
    $('#backgroundMusic').volume=.4;
    startBackgroundMusic();
},{once:true});

document.addEventListener('pointerdown',event=>{
    if(event.isTrusted){
        startBackgroundMusic();
        if(deliverySoundBlocked)flushDeliverySound(true);
    }
},true);

document.addEventListener('click',event=>{
    if(event.isTrusted){
        startBackgroundMusic();
        if(deliverySoundBlocked)flushDeliverySound(true);
    }
    const button=event.target.closest?.('button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]');
    if(!button||button.matches(':disabled, [aria-disabled="true"], [data-no-click-sound]'))return;
    playKitchenSound('button-click');
},true);

let catMotionSound=null,doorAmbience=null;

function syncCatMotionSound(name=null){
    if(name===catMotionSound)return;
    if(catMotionSound)$('#sound-'+catMotionSound).pause?.();
    catMotionSound=name;
    if(name)playKitchenSound(name);
}

function syncDoorAmbience(remaining=0){
    const orderNumber=(day-1)*5+guestIndex;
    const name=remaining>0?(orderNumber%2===0?'car-honking':'cicada'):null;
    if(doorAmbience&&doorAmbience!==name)$('#sound-'+doorAmbience).pause();
    if(name){
        $('#sound-'+name).volume=Math.min(1,remaining/.45);
        if(doorAmbience!==name)playKitchenSound(name);
    }
    doorAmbience=name;
}

function playPawContact(index){
    playKitchenSound(index===0?'paw-plop-first':'paw-plop-second',.76);
}

function playStirSound(){
    stirSoundUntil=performance.now()+260;
    if(stirSoundActive)return;
    stirSoundActive=true;
    playKitchenSound('stir-food');
}

function stopStirSound(){
    if(!stirSoundActive)return;
    stirSoundActive=false;
    stirSoundUntil=0;
    $('#sound-stir-food').pause?.();
}

function setStage(s){
    if(s!=='stir')stopStirSound();
    if(s!==stage&&(stage==='arriving'||stage==='eat'))syncCatMotionSound();
    if(s!=='arriving')syncDoorAmbience();
    stage=s;
    if(['arriving','closed'].includes(s)){$('#catDialogue').hidden=true;catDialogueTime=0;}
    if(s==='closed')window.FriendsParty?.clearScene?.();
    stageTime=0;
    lastAngle=null;
    direction=0;
    travel=0;

    cat.className='';

    $('#bowl svg:not(.bowlDrawing)').style.display=s==='stir'?'block':'none';

    $('#catReview').hidden=s!=='result';

    $('#kitchen').classList.toggle(
        'serving',
        ['approach','eat','result'].includes(s)
    );

    $('#undo').disabled=s!=='ingredients'||!added.length;
    $('#restart').disabled=['arriving','result','closed'].includes(s);
    $('#kitchen').classList.toggle('customer-arriving',s==='arriving');
    $('#kitchen').classList.toggle('customer-seated',false);

    const labels={
        arriving:'Guest arriving…',
        ingredients:'Mix ingredients',
        stir:'Hold to mix',
        ready:'Serving shortly…',
        approach:'Sliding the bowl…',
        eat:'Taste testing…',
        result:guestIndex===dayOrderCount(savedProgress)-1?'Close kitchen':'Next guest',
        closed:'Kitchen closed'
    };

    $('#action').textContent=labels[s];

    $('#action').disabled=[
        'arriving','ready','approach','eat','closed'
    ].includes(s);

    $('#step').textContent={
        arriving:'WELCOME YOUR GUEST',
        ingredients:'1 · PREPARE THE ORDER',
        stir:'2 · MIX WITH CARE',
        ready:'3 · DINNER IS READY',
        approach:'3 · SERVING',
        eat:'3 · A LITTLE TASTE',
        result:'4 · CUSTOMER REVIEW',
        closed:'SEE YOU NEXT TIME'
    }[s];
}

function renderOrder(){
    const actual=count(added);

    $('#recipe').replaceChildren();

    for(const n of recipe){
        const slot=document.createElement('div');

        slot.className='order-icon';

        const img=new Image();

        img.src=portionSprites[n]||sprites[n];
        img.alt=n;

        slot.append(img);

        if(actual[n]>0){
            slot.classList.add('complete');

            actual[n]--;

            const tick=document.createElement('span');

            tick.textContent='✓';

            slot.append(tick);
        }

        $('#recipe').append(slot);
    }

    $('#contents').replaceChildren();

    added.forEach(n=>{
        const i=new Image();

        i.src=portionSprites[n]||sprites[n];
        i.alt=n;
        i.className='bowl-piece';
        i.dataset.index=String($('#contents').children.length);

        $('#contents').append(i);
    });

    $('#undo').disabled=stage!=='ingredients'||!added.length;
}

function renderGuestProfile(){
    const g=current();

    $('#profileName').textContent=g.name+' · '+g.personality;
    $('#bondLabel').textContent='♥ '+savedProgress.bonds[g.name]+' · '+bondLabel(savedProgress.bonds[g.name]);

    $('#favoriteFoods').replaceChildren();

    for(const n of g.favorites){
        const img=new Image();

        img.src=portionSprites[n]||sprites[n];
        img.alt=n;

        img.title=n+(unlockedFoods(savedProgress).includes(n)?'':' — unlock later');

        img.className=unlockedFoods(savedProgress).includes(n)
            ?''
            :'future-favorite';

        $('#favoriteFoods').append(img);
    }
}

function startGuest(){
    clock=0;

    ensurePartyPlan(savedProgress,guestIndex);
    const g=current();

    recipe=savedProgress.activeRecipe||chooseRecipe(savedProgress,guestIndex,day);
    savedProgress.activeRecipe=recipe.slice();

    saveProgress();

    $('#score').textContent=`Satisfied guests: ${receipts.filter(r=>r.correct).length} / ${receipts.length}`;
    if(!deliveryMotion)$('#unlockNotice').hidden=true;

    added=[];
    progress=0;
    stirTarget=0;
    stirPhase=0;

    $('#contents').style.transform='';
    $('#mixLabel').textContent='';
    $('#guest').textContent=g.name;
    $('#catName').textContent=g.type;
    $('#preference').textContent=g.likes;

    sayCat(catGreeting(savedProgress,guestIndex));

    $('#day').textContent=`DAY ${day} · GUEST ${guestIndex+1} / ${dayOrderCount(savedProgress)}`;

    if(window.CatEntrance&&window.entranceAvailable){
        window.CatEntrance.start(CAT_PROFILES.indexOf(profileForOrder(savedProgress,guestIndex))%4);setStage('arriving');
    }else {setStage('ingredients');recordVisit(savedProgress,guestIndex);saveProgress();}

    renderOrder();
    renderProgress();
    renderGuestProfile();

    setMessage('Match the ingredients and quantities on the order.');
}

function finishEntrance(){
    if(stage!=='arriving')return;
    window.CatEntrance.finish();clock=0;setStage('ingredients');
    recordVisit(savedProgress,guestIndex);saveProgress();
    sayCat(window.FriendsParty?.seatedDialogue()||catGreeting(savedProgress,guestIndex),8);
    setMessage('Match the ingredients and quantities on the order.');
}

function action(){
    if(paused)return;
    if(stage==='ingredients'){

        if(added.length<2){
            setMessage('Add at least two portions first. Check the order above.');
            return;
        }

        setStage('stir');

        setMessage('Circle the bowl, or hold the button below it to mix.');

        sayCat(catLine(savedProgress,guestIndex,'stir'));
        $('#mixLabel').textContent='Mixing 0%';

    }else if(stage==='ready'){

        setStage('approach');
        playKitchenSound('pass-food');

        sayCat(catLine(savedProgress,guestIndex,'ready'));

        setMessage('Sliding your bowl to the guest.');

    }else if(stage==='result'){

        if(guestIndex===dayOrderCount(savedProgress)-1){
            return closeDay(true);
        }else{
            guestIndex++;
            startGuest();
        }
    }
}

function finishMeal(){
    if(stage!=='eat')return;

    let r=judge(recipe,added);

    const receipt=recordMeal(savedProgress,guestIndex,r);
    if(!receipt)return;
    const earned=receipt.earned;
    saveProgress();

    setStage('result');
    playKitchenSound(receipt.correct?'satisfied-meow':'disappointed-meow');

    cat.className=r.correct?'happy':'';

    sayCat(r.correct
        ?'Purrr! Just how I like it!'
        :r.missing.length
            ?'A little more '+r.missing.join(' and ')+' next time?'
            :'A little too much, but thank you!');

    setMessage(
        r.correct
            ?'Order complete.'
            :r.missing.length
                ?'Missing or too few: '+r.missing.join(', ')+'. No points lost.'
                :'Extra portions: '+r.extra.join(', ')+'. No points lost.'
    );

    $('#score').textContent=`Satisfied guests: ${receipts.filter(r=>r.correct).length} / ${receipts.length}`;

    setMessage(
        $('#message').textContent+' +'+earned+' XP · '+(receipt.bondGain?'♥ +'+receipt.bondGain:'Friendship stays the same')+
        (availableBox(savedProgress)
            ?' · A new ingredient delivery is ready!'
            :'')
    );

    renderProgress();
    renderGuestProfile();
    renderCatReview(r,earned);
}

function serviceBowlLayout(mode,t){
    const v=mode==='approach'
        ?Math.max(0,Math.min(1,t/1.4))
        :['eat','result','closed'].includes(mode)?1:0;

    const ease=v*v*(3-2*v);

    return {
        x:47+((savedProgress.party?.intro&&guestIndex>=3?(guestIndex===3?43.75:62.5):48)-47)*ease,
        y:73-19*ease,
        width:27-9*ease,
        height:32-10*ease
    };
}

function renderServiceBowl(){
    const p=serviceBowlLayout(stage,stageTime);
    const bowl=$('#bowl');

    bowl.style.left=p.x+'%';
    bowl.style.top=p.y+'%';
    bowl.style.width=p.width+'%';
    bowl.style.height=p.height+'%';

    const front=$('#bowlFront');

    front.style.left=p.x+'%';
    front.style.top=p.y+'%';
    front.style.width=p.width+'%';
    front.style.height=p.height+'%';

    if(['approach','eat','result'].includes(stage)){
        $('#mixLabel').textContent='';
    }
}

function catReviewText(customer,r){
 if(CAT_PROFILES.indexOf(profileForOrder(savedProgress,guestIndex))>=4)return catLine(savedProgress,guestIndex,r.correct?'happy':'unsure');
    const happy=[
        'Purrr... bowl empty, tummy happy! One more? Pretty please?',
        'Mrrp. Exactly my order. You may pet me now.',
        'Me-wow! Did you make this just for little old me?',
        'A tiny purr for you... okay, a very big purr.'
    ];

    if(r.correct)return catLine(savedProgress,guestIndex,'happy');

    const start=[
        'Mrrp? My whiskers say something is different!',
        'Sniff, sniff... I had a different bowl in mind.',
        'Ooh, a surprise bowl! Let me consult my whiskers...',
        'Um... a tiny request from a tiny cat?'
    ];

    const notes=[];

    if(r.missing.length){
        notes.push('a little more '+r.missing.join(' and '));
    }

    if(r.extra.length){
        notes.push('a little less '+r.extra.join(' and '));
    }

    return catLine(savedProgress,guestIndex,'unsure')+' Next time, '+notes.join(', and ')+', please. '+[
        'Still saving you a purr!',
        'I will be back. Quietly.',
        'Your taste tester will return!',
        'Thank you for cooking for me.'
    ][customer];
}

function renderCatReview(r,earned){
    $('#reviewName').textContent=current().name;

    const rating=r.correct?5:r.missing.length+r.extra.length<=1?3:2;

    $('#reviewStars').textContent='★'.repeat(rating)+'☆'.repeat(5-rating);

    $('#reviewStars').setAttribute('aria-label',rating+' out of 5');

    $('#reviewText').textContent=catReviewText(CAT_PROFILES.indexOf(profileForOrder(savedProgress,guestIndex))%4,r);

    $('#catReview').hidden=true;
    sayCat($('#reviewText').textContent,Infinity,rating);
}

async function duringTransition(run){
    const wasPaused=paused;
    const playingAudio=[...document.querySelectorAll('audio:not(#backgroundMusic, #sound-button-click)')].filter(audio=>!audio.paused);
    paused=true;
    cancelDrag();
    for(const audio of playingAudio)audio.pause();

    try{
        await run();
    }finally{
        lastTime=0;
        paused=wasPaused;
        for(const audio of playingAudio)audio.play().catch(()=>{});
    }
}

async function showRoundEndCard(){
    const card=$('#roundEndCard');
    const next=$('#roundEndNext');
    const fish=$('#roundEndFish');
    fish.replaceChildren();
    receipts.forEach((receipt,index)=>{
        const icon=document.createElement('span');
        icon.textContent='🐟';
        icon.className=receipt.correct?'satisfied':'';
        icon.setAttribute('role','img');
        icon.setAttribute('aria-label',`Order ${index+1}, ${receipt.name}: ${receipt.correct?'satisfied':'not satisfied'}`);
        icon.style.setProperty('--hop-delay',`${1.25+index*.25}s`);
        fish.append(icon);
    });

    const confetti=$('#roundEndConfetti');
    const colors=['#f9a9bc','#ffe092','#a9dfc0','#a8d9f4','#d6bbf3'];
    for(let i=0;i<24;i++){
        const piece=document.createElement('span');
        piece.style.setProperty('--color',colors[i%colors.length]);
        piece.style.setProperty('--start-x',(i*37%100)+'%');
        piece.style.setProperty('--start-y',i%3===0?'19%':'-3%');
        piece.style.setProperty('--drift',(i*19%70-35)+'vw');
        piece.style.setProperty('--delay',(1.16+i%7*.14)+'s');
        piece.style.setProperty('--duration',(2.8+i%5*.55)+'s');
        confetti.append(piece);
    }
    try{
        await showTimedTransition(card,next,10000,'victory');
    }finally{
        confetti.replaceChildren();
    }
}

async function showTimedTransition(overlay,button,duration,soundName){
    let timeout,sound;
    try{
        await new Promise(resolve=>{
            if(button){
                button.onclick=resolve;
                overlay.onkeydown=event=>{
                    if(event.key==='Escape'){
                        event.preventDefault();
                        resolve();
                    }
                };
            }
            overlay.hidden=false;
            button?.focus();
            sound=playKitchenSound(soundName);
            timeout=setTimeout(resolve,duration);
        });
    }finally{
        clearTimeout(timeout);
        sound?.pause();
        if(button)button.onclick=null;
        overlay.onkeydown=null;
        overlay.hidden=true;
    }
}

async function showDawnTransition(){
    const lighting=$('#dawnLighting');
    lighting.hidden=false;
    try{
        await showTimedTransition($('#dawnTransition'),null,4800,'birds2');
    }finally{
        lighting.hidden=true;
    }
}

async function closeDay(withTransition=false){
    setStage('closed');
    $('#recipe').replaceChildren();
    const correct=receipts.filter(r=>r.correct).length;
    const xp=receipts.reduce((n,r)=>n+r.earned,0);
    const friendship=receipts.reduce((n,r)=>n+r.bondGain,0);
    $('#summaryTitle').textContent='Day '+day+' · A cozy day together';
    $('#totals').textContent=`${dayOrderCount(savedProgress)} meals served · ${correct} perfect orders · +${xp} XP · ♥ +${friendship}`;
    $('#receipts').replaceChildren();
    for(const profile of CAT_PROFILES){
        const orders=receipts.filter(r=>r.name===profile.name);
        const row=document.createElement('div');row.className='summary-cat';
        const title=document.createElement('strong');title.textContent=profile.name;
        const detail=document.createElement('span');
        detail.textContent=`${orders.length} meal${orders.length===1?'':'s'} · ♥ +${orders.reduce((n,r)=>n+r.bondGain,0)} · ${bondLabel(savedProgress.bonds[profile.name])}`;
        row.append(title,detail);$('#receipts').append(row);
    }
    const unlocked=MILESTONES.filter(m=>savedProgress.claimed.includes(m.xp)&&!savedProgress.dayStartClaimed.includes(m.xp)).flatMap(m=>m.foods);
    const ready=availableBox(savedProgress);
    $('#dailyUnlocks').textContent=unlocked.length?'New ingredients today: '+unlocked.join(', '):ready?'An ingredient delivery is waiting. Open it tomorrow!':'Your ingredients and friendships are saved.';
    $('#tomorrow').textContent='Tomorrow: familiar faces, fresh orders'+(ready?' and a new delivery.':'. Your regulars will remember you.');
    $('#again').textContent='Open day '+(day+1);
    saveProgress();
    if(withTransition)await duringTransition(showRoundEndCard);
    if(!paused&&!$('#summary').open)$('#summary').showModal();
}

function restart(next=false){
    cancelDrag();
    if(next){
        if(!advanceDay(savedProgress))return;
        day=savedProgress.day;receipts=savedProgress.receipts;guestIndex=0;
    }else{
        if(stage==='closed'){closeDay();return;}
        if(stage==='result')return;
        // Retry only the unfinished order; completed rewards remain recorded.
    }
    startGuest();
}

$('#action').onclick=action;

$('#undo').onclick=()=>{
    if(stage==='ingredients'){
        added.pop();
        renderOrder();
        setMessage('Last portion removed.');
    }
};

const restartOrderDialog=$('#restartOrderDialog');
$('#restart').onclick=()=>{
    if(paused||restartOrderDialog.open)return;
    cancelDrag();
    restartOrderDialog.returnValue='';
    restartOrderDialog.showModal();
    paused=true;
};

restartOrderDialog.addEventListener('close',()=>{
    paused=false;
    if(restartOrderDialog.returnValue==='restart')restart();
});

$('#again').onclick=async ()=>{
    if(!$('#summary').open||!$('#dawnTransition').hidden)return;
    $('#summary').close();
    await duringTransition(showDawnTransition);
    restart(true);
};

$('#help').onclick=()=>{
    if(!$('#roundEndCard').hidden||!$('#dawnTransition').hidden)return;
    paused=true;
    $('#intro').showModal();
};

$('#begin').onclick=()=>{
    $('#intro').close();
};

$('#intro').addEventListener('close',()=>{
    paused=false;
});

$('#action').addEventListener('pointerdown',e=>{
    if(stage==='stir'&&!paused){
        buttonMixing=true;
        playStirSound();
        e.preventDefault();
    }
});

function cancelDrag(){
    buttonMixing=false;
    stopStirSound();

    if(drag){
        drag.el.remove();
        drag=null;
    }

    lastAngle=null;
}

function point(e){
    const r=$('#kitchen').getBoundingClientRect();

    return {
        x:(e.clientX-r.left)/r.width*100,
        y:(e.clientY-r.top)/r.height*100
    };
}

$('#kitchen').addEventListener('pointerdown',e=>{
    if(paused)return;

    const f=e.target.closest('.food');

    if(
        stage==='ingredients' &&
        f &&
        unlockedFoods(savedProgress).includes(f.dataset.name)
    ){
        e.preventDefault();

        let el=new Image();

        el.src=portionSprites[f.dataset.name]||sprites[f.dataset.name];
        el.className='drag';

        el.style.left=e.clientX+'px';
        el.style.top=e.clientY+'px';

        document.body.append(el);
        playKitchenSound('grab-food');

        drag={
            name:f.dataset.name,
            el
        };

    }else if(stage==='stir'){
        e.preventDefault();
        lastAngle=null;
    }
});

window.addEventListener('pointermove',e=>{
    if(paused)return;

    if(drag){
        drag.el.style.left=e.clientX+'px';
        drag.el.style.top=e.clientY+'px';
    }

    if(stage==='stir'&&e.buttons){

        const p=point(e);
        const x=p.x-47;
        const y=(p.y-73)*.5625;
        const r=Math.hypot(x,y);

        if(r<2||r>17){
            lastAngle=null;
            return;
        }

        const angle=Math.atan2(y,x);

        if(lastAngle!==null){

            let delta=Math.atan2(
                Math.sin(angle-lastAngle),
                Math.cos(angle-lastAngle)
            );

            if(Math.abs(delta)<.8&&Math.abs(delta)>.002){

                const sign=Math.sign(delta);

                if(direction&&sign!==direction){
                    travel=0;
                }

                direction=sign;
                travel+=Math.abs(delta);

                if(travel>.12){

                    progress=Math.min(
                        1,
                        progress+Math.abs(delta)/(Math.PI*4)
                    );

                    stirTarget+=delta;
                    playStirSound();

                    $('#mixLabel').textContent=`Mixing ${Math.round(progress*100)}%`;

                    if(progress>=1){

                        setStage('ready');

                        $('#mixLabel').textContent='';

                        setMessage('All mixed! Your bowl is on its way.');

                        sayCat(catLine(savedProgress,guestIndex,'ready'));
                    }
                }
            }
        }

        lastAngle=angle;
    }
});

window.addEventListener('pointerup',e=>{
    if(drag){

        const p=point(e);

        if(
            stage==='ingredients' &&
            Math.hypot((p.x-47)/1.4,p.y-73)<11
        ){

            if(added.length>=12){

                setMessage('The bowl is full. Undo a portion to adjust it.');

            }else{

                added.push(drag.name);
                playKitchenSound('place-food');

                renderOrder();

                setMessage(drag.name+' added. Check the quantities on the order.');

                sayCat(catLine(savedProgress,guestIndex,recipe.includes(drag.name)?'favorite':'surprise'));
            }

        }else{
            setMessage('Drop the food inside the mixing bowl.');
        }
    }

    cancelDrag();
});

window.addEventListener('pointercancel',cancelDrag);
window.addEventListener('blur',cancelDrag);

document.addEventListener('visibilitychange',()=>{
    cancelDrag();
    if(document.hidden){syncCatMotionSound();syncDoorAmbience();}
    lastTime=0;
});

function animate(t){

    if($('#main-menu')?.hidden===false)paused=true;
    let dt=lastTime?Math.min((t-lastTime)/1000,.05):0;

    lastTime=t;
    if(paused||document.hidden||(!buttonMixing&&t>=stirSoundUntil))stopStirSound();
    if(paused||document.hidden){syncCatMotionSound();syncDoorAmbience();requestAnimationFrame(animate);return;}

    if(!paused&&!document.hidden){

        if(stage==='closed'&&!$('#summary').open)$('#summary').showModal();
        flushDeliverySound();
        animateDelivery(dt);
        if(catDialogueTime>0){catDialogueTime-=dt;if(catDialogueTime<=0)$('#catDialogue').hidden=true;}
        clock+=dt;
        stageTime+=dt;
        if(stage==='arriving'){
            const done=window.CatEntrance.render(stageTime,playPawContact);
            const seated=Boolean(window.CatEntrance.orderReady?.(stageTime));
            if(seated&&!$('#kitchen').classList.contains?.('customer-seated'))playKitchenSound('cat-ordering');
            $('#kitchen').classList.toggle('customer-seated',seated);
            if(done)finishEntrance();
        }

        if(stage==='result'&&stageTime>=4.5){action();}

        if(stage==='stir'&&buttonMixing){

            progress=Math.min(1,progress+dt*.22);

            stirTarget+=dt*2.8;

            $('#mixLabel').textContent='Mixing '+Math.round(progress*100)+'%';

            if(progress>=1){

                buttonMixing=false;

                setStage('ready');

                $('#mixLabel').textContent='';

                setMessage('All mixed! Your bowl is on its way.');
            }
        }

        if(stage==='ready'&&stageTime>=.55){
            action();
        }

        if(['ingredients','stir','ready'].includes(stage)){

            cat.style.left='48%';
            cat.style.top='auto';
            cat.style.bottom='49%';

        }else if(stage==='approach'){

            cat.style.left='48%';
            cat.style.top='auto';
            cat.style.bottom='49%';

            if(stageTime>1.5){

                setStage('eat');

                cat.className='eating';

                sayCat(catLine(savedProgress,guestIndex,'eat'));
            }

        }else if(stage==='eat'&&stageTime>3.4){

            finishMeal();

        }
    }

    if(!paused&&!document.hidden){

        stirPhase+=(stirTarget-stirPhase)*Math.min(1,dt*10);
    }

    syncDoorAmbience(stage==='arriving'?window.CatEntrance?.doorTimeRemaining?.(stageTime):0);
    if(stage==='arriving'&&window.CatEntrance.isWalking?.(stageTime))syncCatMotionSound('cat-walking');
    else if(stage==='eat'&&stageTime>=.65&&stageTime<2.77)syncCatMotionSound('lick-something');
    else syncCatMotionSound();

    renderServiceBowl();

    animateBowl();

    updateCatArt();

    alignTastingMouth();

    requestAnimationFrame(animate);
}


// Mouth positions measured in the registered
// 320x315 taste-pose canvases.

const tasteMouths=[
    [182,258],
    [166,250],
    [164,255],
    [163,258]
];

const LICK_START=.65,LICK_PERIOD=.8,LICK_END=LICK_START+LICK_PERIOD*(2+.65);
function lickAmount(time){
    const elapsed=time-.65,period=.8;
    if(elapsed<0||elapsed>=period*3)return 0;
    const phase=(elapsed%period)/period;
    return phase<.65?Math.sin(phase/.65*Math.PI):0;
}
function alignTastingMouth(){
    cat.style.transform='translateX(-50%)';cat.style.zIndex='2';
    let layer=document.getElementById('cat-lick');
    if(!layer){
        layer=document.createElement('canvas');layer.id='cat-lick';layer.setAttribute('aria-hidden','true');
        Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'5'});
        $('#kitchen').append(layer);

    }
    layer.style.zIndex='5';
    if(!alignTastingMouth.art&&!alignTastingMouth.loading){alignTastingMouth.loading=true;
        loadImage('assets/tongue.png').then(image=>{
            const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
            const c=canvas.getContext('2d');c.drawImage(image,0,0);
            const pixels=c.getImageData(0,0,canvas.width,canvas.height);
            let left=image.width,top=image.height,right=0,bottom=0;
            for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++){
                if(pixels.data[(y*image.width+x)*4+3]>200){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
            }
            const sprite=new Image();sprite.src=cropArt(image,[left,top,right-left+1,bottom-top+1]);
            alignTastingMouth.art=sprite;
        }).catch(()=>{});
    }
    const room=$('#kitchen').getBoundingClientRect();
    if(layer.width!==Math.round(room.width)||layer.height!==Math.round(room.height)){layer.width=Math.round(room.width);layer.height=Math.round(room.height);}
    const ctx=layer.getContext('2d');ctx.clearRect(0,0,layer.width,layer.height);
    $('#catSprite').style.clipPath=stage==='eat'?'inset(68% 0 0 0)':'';
    if(stage!=='eat')return;
    const rect=cat.getBoundingClientRect(),bowl=$('#bowl').getBoundingClientRect();
    if(!rect.width||!bowl.width)return;
    const scale=Math.min(rect.width/320,rect.height/315),mouth=tasteMouths[CAT_PROFILES.indexOf(profileForOrder(savedProgress,guestIndex))%4];
    const mx=rect.left+(rect.width-320*scale)/2+mouth[0]*scale,my=rect.bottom-315*scale+mouth[1]*scale;
    const lean=Math.min(1,stageTime/.65),ease=lean*lean*(3-2*lean);
    const dx=(bowl.left+bowl.width*.5-mx)*ease,dy=(bowl.top+bowl.height*.11-my)*ease;
    cat.style.transform=`translateX(-50%) translate(${dx}px,${dy}px)`;
    const headForward=bowl.height*.09*ease;
    // Restore the connected face over the back lip, stopping at the tongue root.
    // The torso remains behind the opaque bowl; only the registered head is redrawn.
    const face=$('#catSprite');
    if(face.complete&&face.naturalWidth){
        ctx.save();
        ctx.translate(rect.left-room.left+(rect.width-320*scale)/2+dx,rect.bottom-room.top-315*scale+dy+headForward);
        ctx.scale(scale,scale);ctx.beginPath();
        ctx.moveTo(0,0);ctx.lineTo(320,0);ctx.lineTo(320,170);ctx.lineTo(280,205);
        ctx.quadraticCurveTo(240,230,mouth[0]+15,mouth[1]-6);
        ctx.lineTo(mouth[0]-15,mouth[1]-6);
        ctx.quadraticCurveTo(70,230,40,205);ctx.lineTo(0,170);ctx.closePath();ctx.clip();
        ctx.drawImage(face,0,0,320,315);ctx.restore();
    }
    const reach=lickAmount(stageTime),sprite=alignTastingMouth.art;
    if(reach<=0||!sprite?.complete||!sprite.naturalWidth)return;
    const width=30*scale,height=width*sprite.naturalHeight/sprite.naturalWidth;
    const x=mx+dx-room.left,y=my+dy+headForward-room.top-6*scale;
    ctx.save();ctx.beginPath();ctx.rect(x-width/2,y,width,height);ctx.clip();
    ctx.drawImage(sprite,x-width/2,y-height*(1-reach),width,height);ctx.restore();
}

const pureeColors={
    Fish:[164,160,139],
    Chicken:[220,164,139],
    Kibble:[154,111,68],
    Pumpkin:[224,163,68],
    Carrot:[231,147,67],
    Peas:[141,162,73],
    Turkey:[199,161,123],
    Salmon:[225,155,122],
    Egg:[231,198,105],
    Broccoli:[135,156,71],
    Shrimp:[230,167,139],
    Mushroom:[171,139,98]
};

const erosionMasks=new Map();

function pureeState(p){

    const x=Math.max(0,Math.min(1,p));

    return {
        erode:Math.max(0,(x-.3)/.7),
        foodOpacity:Math.max(0,Math.min(1,(1-x)/.18)),
        mashOpacity:Math.max(0,Math.min(1,(x-.15)/.65)),
        chunks:1-x
    };
}

function erosionMask(index,amount){

    const bucket=Math.round(amount*32);
    const key=index+':'+bucket;

    if(erosionMasks.has(key)){
        return erosionMasks.get(key);
    }

    const c=document.createElement('canvas');

    c.width=c.height=96;

    const ctx=c.getContext('2d');

    ctx.fillStyle='white';

    ctx.fillRect(0,0,96,96);

    ctx.globalCompositeOperation='destination-out';

    let seed=(index+1)*1337;

    const rand=()=>(
        seed=(seed*1664525+1013904223)>>>0
    )/4294967296;

    for(let j=0;j<65;j++){

        const x=rand()*96;
        const y=rand()*96;
        const delay=rand()*.5;

        const radius=Math.max(0,bucket/32-delay)*30;

        ctx.beginPath();

        ctx.arc(x,y,radius,0,Math.PI*2);

        ctx.fill();
    }

    if(bucket===32){
        ctx.clearRect(0,0,96,96);
    }

    const url='url("'+c.toDataURL()+'")';

    erosionMasks.set(key,url);

    return url;
}

function bowlPosition(i,mix,phase){

    const angle=i*2.3999632297+phase*.9;

    const radius=(12+(i%2)*2)*(1-mix*.45);

    return {
        x:50+Math.cos(angle)*radius,
        y:40+Math.sin(angle)*radius*.45,
        rotation:angle*180/Math.PI,
        scale:1-mix*.35
    };
}

function drawPuree(state){

    const canvas=$('#mixture');
    const ctx=canvas.getContext('2d');

    ctx.clearRect(0,0,480,240);

    if(!added.length||progress===0)return;

    const avg=[0,1,2].map(k=>
        Math.round(
            added.reduce(
                (v,n)=>v+(pureeColors[n]||[195,164,108])[k],
                0
            )/added.length
        )
    );

    ctx.save();

    ctx.beginPath();

    ctx.moveTo(240,9);
    ctx.lineTo(361,24);
    ctx.lineTo(444,66);
    ctx.lineTo(473,128);
    ctx.lineTo(428,196);
    ctx.lineTo(335,228);
    ctx.lineTo(142,228);
    ctx.lineTo(48,196);
    ctx.lineTo(7,128);
    ctx.lineTo(38,66);
    ctx.lineTo(119,24);

    ctx.closePath();

    ctx.clip();

    const depth=ctx.createLinearGradient(0,0,0,240);

    depth.addColorStop(
        0,
        `rgb(${avg.map(v=>Math.round(v*.81)).join(',')})`
    );

    depth.addColorStop(
        .4,
        `rgb(${avg.join(',')})`
    );

    depth.addColorStop(
        1,
        `rgb(${avg.map(v=>Math.round(v*.88)).join(',')})`
    );

    ctx.fillStyle=depth;

    ctx.fillRect(0,0,480,240);

    let seed=593;

    const rand=()=>(
        seed=(seed*1664525+1013904223)>>>0
    )/4294967296;

    for(let j=0;j<95;j++){

        const x=rand()*480;
        const y=rand()*240;
        const r=4+rand()*17;

        const shade=Math.round(
            (rand()-.5)*(24+state.chunks*45)
        );

        ctx.fillStyle=`rgb(${avg.map(v=>Math.max(0,Math.min(255,v+shade))).join(',')})`;

        ctx.beginPath();

        for(let k=0;k<6;k++){

            const angle=k*Math.PI/3;
            const px=x+Math.cos(angle)*r;
            const py=y+Math.sin(angle)*r*.55;

            k?ctx.lineTo(px,py):ctx.moveTo(px,py);
        }

        ctx.closePath();

        ctx.fill();
    }

    ctx.globalAlpha=.12;
    ctx.strokeStyle='#fff1cd';
    ctx.lineWidth=4;

    for(let j=0;j<3;j++){

        ctx.beginPath();

        ctx.ellipse(
            240,
            120,
            50+j*45,
            18+j*16,
            Math.sin(stirPhase)*.06,
            stirPhase+j,
            stirPhase+j+Math.PI*1.3
        );

        ctx.stroke();
    }

    ctx.restore();
}

function animateBowl(){

    const box=$('#contents');
    const state=pureeState(progress);

    for(let i=0;i<box.children.length;i++){

        const img=box.children[i];
        const p=bowlPosition(i,progress,stirPhase);

        img.style.left=p.x+'%';
        img.style.top=p.y+'%';

        img.style.transform=`translate(-50%,-50%) rotate(${p.rotation}deg) scale(${p.scale})`;

        img.style.zIndex=String(10+Math.round(p.y));
        img.style.opacity=String(state.foodOpacity);

        const mask=progress>0
            ?erosionMask(i,state.erode)
            :'none';

        img.style.maskImage=mask;
        img.style.webkitMaskImage=mask;
    }

    $('#mixture').style.opacity=String(state.mashOpacity);

    drawPuree(state);
}


// ========================================
// GAME INITIALIZATION
// Opening UI Integration - Chang Shu
// Version 0.3 - Readiness Bug Fix
// ========================================

// Persistent readiness state.
// Prevents UI from missing the loading event.

window.kitchenReady = false;

function initArtFoods(){

    // Initialize existing ingredient assets

    names.forEach((n,i)=>{

        const b=document.createElement('button');

        b.className='food';
        b.setAttribute('data-no-click-sound','');
        b.dataset.name=n;

        b.setAttribute('aria-label','Drag '+n+' to the bowl');

        b.style.left=positions[i][0]+'%';
        b.style.top=positions[i][1]+'%';

        const img=new Image();

        img.src=sprites[n];

        b.append(img);

        $('#foods').append(b);
    });


    // Initialize existing gameplay

    renderProgress();

    startGuest();
    if(receipts.length===dayOrderCount(savedProgress)){paused=true;closeDay();}


    // Pause gameplay while the opening UI is visible

    paused=true;

    const mainMenu=$('#main-menu');

    if(!mainMenu){

        $('#intro').showModal();

    }


    // Save persistent readiness state
    // This fixes the initialization race condition

    window.kitchenReady=true;

    console.log('[Game] Kitchen assets loaded.');

    console.log('[Game] Kitchen ready state:',window.kitchenReady);


    // Notify the independent UI module

    document.dispatchEvent(
        new Event('kitchen-ready')
    );


    // Preserve the existing animation loop

    requestAnimationFrame(animate);

    console.log('[Game] Opening UI integration ready.');
}


// Load all existing restaurant artwork

Promise.all([loadRestaurantArt(),window.friendsInstalled||Promise.resolve(),(window.CatEntrance?window.CatEntrance.ready.then(()=>{window.entranceAvailable=true;}).catch(()=>{window.entranceAvailable=false;}):Promise.resolve())])
    .then(()=>window.FriendActor?.ready)
    .then(initArtFoods)
    .catch(e=>{

        window.kitchenReady=false;

        setMessage(
            'Artwork could not load: '+e.message
        );

        console.error(
            '[Game] Artwork loading failed:',
            e
        );

    });

window.startKitchenSession=()=>{
 if(stage!=='closed'&&receipts.length<dayOrderCount(savedProgress)){
  clock=0;stageTime=0;window.CatEntrance.start(CAT_PROFILES.indexOf(profileForOrder(savedProgress,guestIndex))%4);setStage('arriving');
 }
};
