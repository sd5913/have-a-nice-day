'use strict';
const STARTER=['Chicken','Turkey','Carrot','Fish','Pumpkin','Peas'];
const MILESTONES=[{xp:20,foods:['Egg','Broccoli']},{xp:50,foods:['Salmon','Kibble']},{xp:90,foods:['Shrimp','Mushroom']}];
const BOND_GAIN=20;
function cleanProgress(raw){
 raw=raw&&typeof raw==='object'?raw:{};
 const safe=(n,max=1000000)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
 const bonds=Object.fromEntries(CAT_PROFILES.map(c=>[c.name,safe(raw.bonds?.[c.name],100)]));
 const legacyIntro=raw.party?.intro===true&&raw.party.version!==2;
 const party=!legacyIntro&&raw.party&&Number.isInteger(raw.party.friend)&&raw.party.friend>=0&&raw.party.friend<4?{friend:raw.party.friend,intro:raw.party.intro===true,version:2}:null;
 const receipts=[];
 for(const r of Array.isArray(raw.receipts)?raw.receipts.slice(0,5):[]){
  let expected=profileForOrder({day:Math.max(1,safe(raw.day)),bonds,party},receipts.length).name;
  // Preserve a completed fifth Mochi order from saves made before friend introductions.
  if(!party&&receipts.length===4&&CAT_PROFILES.slice(0,4).some(c=>c.name===r?.name))expected=r.name;
  if(!r||r.name!==expected||typeof r.correct!=='boolean')break;
  receipts.push({name:expected,correct:r.correct,earned:r.correct?10:5,bondGain:safe(r.bondGain,BOND_GAIN),
   missing:Array.isArray(r.missing)?r.missing.filter(n=>typeof n==='string'):[],
   extra:Array.isArray(r.extra)?r.extra.filter(n=>typeof n==='string'):[]});
 }
 const visits=Object.fromEntries(CAT_PROFILES.map(c=>[c.name,safe(raw.visits?.[c.name])]));
 const hasVisits=raw.visits&&typeof raw.visits==='object';
 if(!hasVisits)receipts.forEach(r=>visits[r.name]++);
 const visitedOrders=Array.isArray(raw.visitedOrders)?[...new Set(raw.visitedOrders.filter(i=>Number.isInteger(i)&&i>=0&&i<5))]:receipts.map((_,i)=>i);
 const claimed=Array.isArray(raw.claimed)?[...new Set(raw.claimed.filter(n=>MILESTONES.some(m=>m.xp===n)))]:[];
 return {xp:safe(raw.xp),claimed,
  featured:typeof raw.featured==='string'&&MILESTONES.some(m=>m.foods.includes(raw.featured))?raw.featured:null,
  day:Math.max(1,safe(raw.day)),bonds,receipts,visits,visitedOrders,party,
  introducedFriends:Object.fromEntries(CAT_PROFILES.slice(4).map(c=>[c.name,raw.introducedFriends?.[c.name]===true])),
  dayStartClaimed:Array.isArray(raw.dayStartClaimed)?raw.dayStartClaimed.filter(n=>claimed.includes(n)):claimed.slice(),
  activeRecipe:!legacyIntro&&Array.isArray(raw.activeRecipe)&&raw.activeRecipe.length>=2&&raw.activeRecipe.length<=12&&raw.activeRecipe.every(n=>unlockedFoods({claimed}).includes(n))?raw.activeRecipe.slice():null};
}
function recordVisit(p,index){
 if(!Number.isInteger(index)||index<0||index>=dayOrderCount(p)||p.visitedOrders.includes(index))return false;
 p.visitedOrders.push(index);p.visits[profileForOrder(p,index).name]++;return true;
}
function bondLabel(value){return value>=60?'Best friends':value>=30?'Little friend':value>=15?'Regular guest':value>=5?'Getting to know you':'First hellos';}
function recordMeal(p,index,result){
 if(index!==p.receipts.length||index>=dayOrderCount(p))return null;
 const name=profileForOrder(p,index).name,earned=result.correct?10:5;
 const bondGain=result.correct?Math.min(BOND_GAIN,100-p.bonds[name]):0;
 p.xp+=earned;p.bonds[name]+=bondGain;
 if(CAT_PROFILES.slice(4).some(c=>c.name===name)){p.introducedFriends??={};p.introducedFriends[name]=true;}
 const receipt={name,earned,bondGain,...result};p.receipts.push(receipt);p.activeRecipe=null;
 return receipt;
}
function advanceDay(p){
 if(p.receipts.length!==dayOrderCount(p))return false;
 p.day++;p.party=null;p.visitedOrders=[];p.receipts=[];p.activeRecipe=null;p.dayStartClaimed=p.claimed.slice();return true;
}
// Each cat keeps a distinct voice; the day chooses a stable new little story.
const CAT_LINES={
 Mochi:{
 greeting:["I patrolled the bakery today. Very important sniffing work! Now, where is lunch?", "I chased a leaf for three whole streets! It won. I need a consolation bowl.", "A student shared their sunny bench with me. I thanked them with my entire fluffy self!", "I tried helping with homework. Apparently sitting on the keyboard is not helping?", "I brought you a present! ...I ate it on the way. May I have lunch instead?"],
 stir:["Chef, chef! That smells like my new favorite thing!", "I can help! My specialty is enthusiastic sniffing."],
 ready:["Here comes lunch! Everybody act calm. I cannot act calm!", "A bowl for me? Best delivery of the day!"],
 eat:["Nom nom... excuse my very serious food research!", "Purrr! Busy tummy, happy kitty!"],
 happy:["Bowl empty! Tummy full! Room for one tiny second helping?", "Five happy paw taps for the chef! Did you count them?", "This is why I always find my way back. Purrrrr!"],
 unsure:["Oops, my whiskers expected a different bowl! Still sending you a purr.", "A surprise recipe! Shall we try my usual next time?"]},
 Pepper:{
 greeting:["The library was quiet. Then someone sneezed. I came here.", "I watched the rain. It was adequate. A warm bowl would improve it.", "Someone called me adorable today. We will not discuss it.", "I guarded a student's bag. They thought I was napping. Convenient.", "I took the long way here. ...I was not looking forward to lunch."],
 stir:["That aroma is acceptable. Continue.", "I am only watching the technique. Obviously."],
 ready:["You remembered. Good.", "No rush. ...A little rush is fine."],
 eat:["Mrr. Concentrating.", "...Purrr. You heard nothing."],
 happy:["Exactly right. I suppose I will come back.", "Acceptable. ...Very acceptable.", "Do not let the purring affect your judgment. Keep the recipe."],
 unsure:["A small deviation. My usual next time, please.", "We can consider this practice. I will return."]},
 Maple:{
 greeting:["I investigated the art studio! So many colors. Do you have any I can eat?", "Today's discovery: butterflies refuse interviews. What shall we explore for lunch?", "I found a secret path behind the campus garden! It led to... another garden!", "I watched someone paint a pumpkin. Naturally, I thought of lunch.", "I counted seven new smells on the way here. Yours is number eight!"],
 stir:["What happens if you stir the other way? Ooh, tiny whirlpools!", "A color experiment AND lunch? Excellent!"],
 ready:["New discovery approaching! My whiskers are ready!", "Let the official taste investigation begin!"],
 eat:["Tiny taste... big discovery!", "Mmm! Recording this in my imaginary notebook."],
 happy:["Me-wow! A delicious discovery. Can we explore this again?", "My investigation concludes: the chef deserves a happy head tilt!", "Eight interesting smells today. Yours wins!"],
 unsure:["An unexpected experiment! Shall we revisit the original recipe?", "My whiskers have a tiny revision for our next adventure."]},
 Cloud:{
 greeting:["I found a sunbeam on the dorm steps. It moved. Very inconsiderate...", "I dreamed I was a little cloud. Then my tummy woke me up.", "A student read beside me today. I think we both fell asleep...", "I walked all the way here without a nap. Well... almost.", "Today's achievement: I changed sleeping spots. May I have a little bowl?"],
 stir:["That smells cozy... wake me when it is ready?", "The stirring sound is a very nice lullaby."],
 ready:["Oh... lunch found me. Lovely.", "A warm bowl before my next little nap?"],
 eat:["Mmm... tiny bites...", "Purrr... still awake. Mostly."],
 happy:["A warm tummy and a sleepy purr. Perfect.", "I will dream about this bowl... in about three seconds.", "Thank you... I saved my softest purr for you."],
 unsure:["A little different... my usual would be cozy next time.", "Mrrp... shall we try again after a little nap?"]},
 Cocoa:{
 greeting:["I watched the students from the garden today. One waved... I waved a tiny paw back.", "Mochi said I could come by myself. I practiced saying hello all the way here... hi.", "I found a quiet corner near the cafe. It reminded me of your kitchen.", "Someone left a soft scarf on a bench. I kept it warm for them...", "I nearly turned back at the door. Then I smelled your cooking."],
 stir:["Mrrp... it already smells lovely.", "May I watch from here? I promise to be very small."],
 ready:["For me...? Thank you.", "I think my tail is saying thank you before I can."],
 eat:["Mrrp... little happy bites.", "Purrr... I feel safe here."],
 happy:["A little bowl of happiness... and a very big thank you.", "I saved my happiest purr for you. Here it is... purrr.", "Could I sit here a tiny bit longer? It feels like home."],
 unsure:["Mrrp... perhaps my usual next time? Thank you for trying.", "A tiny mix-up is okay. I will still come back."]},
 Domino:{
 greeting:["I stole a pencil today! Borrowed. Strategically relocated. Anyway, lunch?", "Pepper told me to behave. So I behaved... for almost a minute!", "I raced a skateboard! It had wheels. I demand a rematch after lunch!", "A cardboard box arrived at the dorm. I inspected it from the inside. All day!", "I helped someone fold laundry! They called it unfolding. Such harsh critics!"],
 stir:["Whirlpool! Can it do tricks? Can I do tricks? Watch this paw!", "Chef! Chef! My tummy just gave that smell a standing ovation!"],
 ready:["Incoming snack spaceship! Permission to land: granted!", "Quick! Before my stomach starts narrating its tragic backstory!"],
 eat:["Nom! No talking with my mouth full... oops!", "Me-wow! This is serious munching business!"],
 happy:["Five stars, ten toe beans, one extremely happy troublemaker!", "Me-wow! Tell Pepper I was very polite. Mostly!", "That deserves a victory lap! ...After one more bite."],
 unsure:["Plot twist! My lunch went on a tiny adventure. Usual recipe next time?", "A cheeky little mix-up! Even my whiskers are confused!"]},
 Sesame:{
 greeting:["I supervised the garden today. The plants needed discipline.", "A student asked if I was grumpy. I was thinking. There is a difference.", "I waited out the wind under a bench. This room is better.", "Maple took me exploring. I tolerated three entire discoveries.", "I passed your door twice. ...The third time seemed appropriate."],
 stir:["Steady hands. Good.", "I recognize that smell. No objections."],
 ready:["You may proceed.", "A sensible portion. Thank you."],
 eat:["Mrr. Evaluating.", "...A small purr. Nothing more."],
 happy:["A most satisfactory bowl. I may return.", "Keep making it like this. That is a compliment.", "I finished everything. Draw your own conclusions."],
 unsure:["The recipe needs a small correction. Nothing dramatic.", "My usual next time. I trust you can manage it."]},
 Latte:{
 greeting:["Cloud showed me a window seat! Did you know the pigeons hold meetings there?", "I visited the cafe today! So many cups. None of them suitable for a cat's head!", "I met a student carrying three books and one sandwich. Guess which interested me?", "There is a new poster on campus! I cannot read it, but the corners taste interesting.", "I have news! A leaf got indoors. I investigated. Cloud slept through everything!"],
 stir:["What is that? And that? And does the stirring make it extra delicious?", "I could watch you cook all day! Well, until lunchtime. Is it lunchtime?"],
 ready:["Oh! Here it comes! I must tell Cloud about this later!", "Delivery for the very curious cat! That is me!"],
 eat:["Mrrrow... I have so many compliments... after this bite!", "Mmm! Wait, I forgot my story. Oh! Another bite!"],
 happy:["Purrr! A delicious bowl AND something new to tell Cloud!", "I was going to say something clever, but my tummy is doing all the talking!", "Same time tomorrow? I will bring a whole new story!"],
 unsure:["A tiny recipe mystery! Shall we solve it together next time?", "Well, that was a plot twist for my food diary!"]}
};
const FOOD_COMMENTS={
 Mochi:["Ooh, yes! My tummy knows that one!", "A surprise ingredient? My tummy is very brave!"],
 Pepper:["A sound choice.", "I am reserving judgment."],
 Maple:["Yes! A delicious clue for my investigation!", "Ooh! Tell me everything about that one!"],
 Cloud:["Mmm... a cozy little favorite.", "Is that new...? I may be dreaming."],
 Cocoa:["Mrrp... you remembered what I like.", "Oh... I will give it a tiny try."],
 Domino:["Yes! Put me down for a very enthusiastic sniff!", "A plot twist in the bowl! I love a little drama!"],
 Sesame:["That will do nicely.", "An unusual decision. We shall see."],
 Latte:["I know that one! Shall I tell you where I first tried it?", "What is that? Does it crunch? Does Cloud know about it?"]
};
for(const [name,comments] of Object.entries(FOOD_COMMENTS)){CAT_LINES[name].favorite=[comments[0]];CAT_LINES[name].surprise=[comments[1]];}
function catLine(p,index,kind='greeting'){
 const c=profileForOrder(p,index),lines=CAT_LINES[c.name][kind]||CAT_LINES[c.name].greeting;
 return lines[(Math.max(1,p.day)-1+(kind==='greeting'?0:index))%lines.length];
}
function catGreeting(p,index){return catLine(p,index,'greeting');}

function unlockedFoods(p){return [...STARTER,...MILESTONES.filter(m=>p.claimed.includes(m.xp)).flatMap(m=>m.foods)];}
function availableBox(p){return MILESTONES.find(m=>p.xp>=m.xp&&!p.claimed.includes(m.xp))||null;}
function nextMilestone(p){return MILESTONES.find(m=>!p.claimed.includes(m.xp))||null;}
function claimBox(p){const box=availableBox(p);if(!box)return null;p.claimed.push(box.xp);p.featured=box.foods[0];return box;}
const CAT_PROFILES=[
 {name:'Mochi',personality:'Friendly foodie',favorites:['Chicken','Salmon'],accepts:['Chicken','Turkey','Carrot','Fish','Pumpkin','Peas','Egg','Salmon','Kibble','Shrimp'],greeting:'Mochi loves hearty meals and often asks for seconds.',recipes:[['Chicken','Chicken','Turkey'],['Chicken','Fish','Turkey'],['Chicken','Egg','Turkey'],['Salmon','Chicken','Pumpkin']],reaction:'Mochi lifts a paw: another serving, please!'},
 {name:'Pepper',personality:'Quiet and particular',favorites:['Fish','Salmon'],accepts:['Fish','Salmon','Turkey','Shrimp'],greeting:'Pepper quietly watches. Simple fish dishes are the favorite.',recipes:[['Fish','Fish','Turkey'],['Fish','Turkey'],['Salmon','Turkey'],['Shrimp','Fish','Turkey']],reaction:'Pepper gives you a slow, approving blink.'},
 {name:'Maple',personality:'Curious explorer',favorites:['Pumpkin','Peas','Broccoli','Mushroom'],accepts:['Pumpkin','Peas','Carrot','Broccoli','Mushroom','Turkey','Chicken','Fish','Egg','Salmon','Shrimp','Kibble'],greeting:'Maple is curious about colorful vegetables and new ingredients.',recipes:[['Pumpkin','Carrot','Peas'],['Pumpkin','Peas','Turkey'],['Broccoli','Carrot','Turkey'],['Mushroom','Pumpkin','Peas']],reaction:'Maple tilts their head, delighted by the new flavors.'},
 {name:'Cloud',personality:'Sleepy and gentle',favorites:['Turkey','Egg'],accepts:['Turkey','Egg','Chicken','Pumpkin'],greeting:'Cloud is a little sleepy and likes small, simple turkey-and-egg meals.',recipes:[['Chicken','Turkey'],['Turkey','Turkey','Pumpkin'],['Egg','Turkey'],['Egg','Turkey','Turkey']],reaction:'Cloud closes their eyes and settles into a contented nap.'}
];
const FRIEND_PROFILES=[
 {name:'Cocoa',reaction:'Mrrp… a little bowl of happiness. Thank you!',personality:'Shy and affectionate',favorites:['Turkey','Chicken'],accepts:STARTER,recipes:[['Turkey','Chicken']],greeting:'Mrrp… Mochi said you make lovely little meals.'},
 {name:'Domino',reaction:'Me-wow! That deserves a happy tail wiggle!',personality:'Playful little mischief',favorites:['Fish','Pumpkin'],accepts:STARTER,recipes:[['Fish','Pumpkin']],greeting:'Me-wow! Pepper told me about this place!'},
 {name:'Sesame',reaction:'Mrr. A most satisfactory bowl. I may return.',personality:'Reserved but warm-hearted',favorites:['Turkey','Fish'],accepts:STARTER,recipes:[['Turkey','Fish']],greeting:'Maple recommended your kitchen. I shall investigate.'},
 {name:'Latte',reaction:'Purrr! I have so much to tell Cloud about this!',personality:'Curious and chatty',favorites:['Chicken','Carrot'],accepts:STARTER,recipes:[['Chicken','Carrot']],greeting:'Mrrrow! Cloud brought me here. What are we cooking?'}
];
CAT_PROFILES.push(...FRIEND_PROFILES);
function ensurePartyPlan(p,index){
 if(index!==0||p.party)return;
 const unlocked=CAT_PROFILES.slice(0,4).flatMap((c,i)=>(p.bonds[c.name]||0)>=100?[i]:[]);
 if(unlocked.length){const friend=unlocked[(p.day-1)%unlocked.length];p.party={friend,intro:!p.introducedFriends?.[CAT_PROFILES[friend+4].name],version:2};}
}
function dayOrderCount(p){return 5;}
function profileForOrder(p,index){
 if(p.party?.intro){
  if(index===3)return CAT_PROFILES[p.party.friend];
  if(index===4)return CAT_PROFILES[p.party.friend+4];
  return CAT_PROFILES.slice(0,4).filter((_,i)=>i!==p.party.friend)[index];
 }
 if(p.party&&index===4)return CAT_PROFILES[p.party.friend+4];
 return CAT_PROFILES[index%4];
}
function journalUnlocked(p,index){const c=CAT_PROFILES[index];return index===0||Boolean(p.party?.intro&&index===p.party.friend+4&&p.visitedOrders?.includes(3))||(p.visits?.[c.name]||0)>0||(index<4&&(p.bonds?.[c.name]||0)>0)||Boolean(p.introducedFriends?.[c.name]);}
function chooseRecipe(p,guest,day){const allowed=unlockedFoods(p),profile=profileForOrder(p,guest);const pools=profile.recipes.filter(r=>r.every(n=>allowed.includes(n)));let recipe=pools[(day-1+Math.floor(guest/4))%pools.length].slice();if(p.featured&&allowed.includes(p.featured)&&profile.accepts.includes(p.featured)){const favorite=profile.favorites.find(n=>allowed.includes(n)&&n!==p.featured)||'Turkey';recipe=[p.featured,favorite];if(guest%4===0)recipe.push(favorite);p.featured=null;}return recipe;}
if(typeof module!=='undefined')module.exports={catLine,journalUnlocked,ensurePartyPlan,dayOrderCount,profileForOrder,recordVisit,cleanProgress,unlockedFoods,availableBox,nextMilestone,claimBox,chooseRecipe,CAT_PROFILES,bondLabel,recordMeal,advanceDay,catGreeting};
