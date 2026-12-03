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
// More campus stories and stage-specific lines; authored per personality.
const EXTRA_CAT_LINES={
 "Mochi": {
  "greeting": [
   "The dorm printer made a terrible noise. I bravely hid behind a biscuit tin!",
   "Someone was practicing a presentation. I applauded with my tail! Lunch break?",
   "I joined a study group! My contribution was keeping everyone's laps warm.",
   "The campus market had a fish-shaped cushion! Imagine my disappointment!",
   "I followed the lunch queue. Wrong building! My paws know this kitchen better.",
   "I cheered for the runners this morning! Spectating made me VERY hungry!",
   "A student drew my portrait. They forgot my heroic appetite!",
   "I tried counting pigeons. Got to three, thought about chicken, lost count!",
   "I delivered a cheerful meow to every dorm window! Now for my reward!"
  ],
  "stir": [
   "Listen! My tummy is keeping time with your spoon!",
   "That smell just made my ears stand up!",
   "I promise to wait patiently! Is patiently over yet?"
  ],
  "ready": [
   "Best part of my very busy day!",
   "Chef, your number-one fan is ready!",
   "My whiskers have been expecting this delivery!"
  ],
  "eat": [
   "Little bite, big purr!",
   "I am giving this bowl my full attention!",
   "Mmm! Saving this flavor in my tummy diary!"
  ],
  "happy": [
   "You turned my whole afternoon into a purr!",
   "I shall tell the study group their lunch cannot compete!",
   "My paws brought me to exactly the right place!"
  ]
 },
 "Pepper": {
  "greeting": [
   "The lecture hall was empty. Excellent acoustics for silence.",
   "I sat beside a deadline. It seemed to make the student nervous.",
   "Someone offered me a ribbon. I left it. Then retrieved it. Privately.",
   "The courtyard was crowded. I have met my social quota.",
   "A pianist missed the same note twice. I relocated.",
   "I found your door without checking. A useful route. That is all.",
   "A student saved me a seat. I did not refuse.",
   "I watched a chess game. Their opening needed work.",
   "The wind disturbed my fur. Lunch should restore some order."
  ],
  "stir": [
   "Consistent rhythm. I appreciate that.",
   "I can wait. Within reason.",
   "Your technique has improved. Possibly."
  ],
  "ready": [
   "Precisely where I expected it.",
   "I noticed you took care with it.",
   "Thank you. Quietly."
  ],
  "eat": [
   "A moment of silence, please.",
   "Hmm. Noted.",
   "I am busy. Contentedly busy."
  ],
  "happy": [
   "I left nothing. That should tell you enough.",
   "You may expect me again. If convenient.",
   "A good lunch. I meant to say that out loud."
  ]
 },
 "Maple": {
  "greeting": [
   "The science club had a spinning model! I investigated until I got dizzy!",
   "I followed a trail of chalk arrows. The treasure was a lecture room!",
   "I found a beetle with shiny wings! It declined my lunch invitation.",
   "The greenhouse has a new seedling! I will check its progress after lunch.",
   "I explored the music room! Have you heard how loud one piano can be?",
   "There is a bridge I have never crossed! That is tomorrow's expedition.",
   "I found pawprints in the wet soil. Mine! I solved the mystery!",
   "A student showed me a map. So many corners still to sniff!",
   "The garden smells different after watering. I made a mental note!"
  ],
  "stir": [
   "A clockwise current! Shall I document it?",
   "Every ingredient has a story. This one smells promising!",
   "New hypothesis: your spoon makes everything better!"
  ],
  "ready": [
   "Research sample received!",
   "An excellent addition to my field notes!",
   "My next discovery is inside that bowl!"
  ],
  "eat": [
   "Testing the hypothesis... mmm!",
   "Flavor observation number one: delightful!",
   "A tiny expedition for my taste buds!"
  ],
  "happy": [
   "This recipe belongs on my treasure map!",
   "Field report: I would happily investigate again!",
   "A discovery worth sharing with Sesame!"
  ]
 },
 "Cloud": {
  "greeting": [
   "A leaf landed on my nose. I considered moving. Eventually...",
   "The laundry room was warm. Leaving took considerable courage.",
   "I dreamed I missed lunch. Had to come check...",
   "Someone turned a page for me. I was sleeping on their book.",
   "The afternoon bell rang. I decided it meant snack time.",
   "I found a cushion shaped like a moon. Quite convincing...",
   "I watched a cloud cross the sky. It seemed to have nowhere urgent to be.",
   "My sunny spot was taken by a plant. I let it win.",
   "I took a nap before coming here. Travel preparations..."
  ],
  "stir": [
   "Such a gentle sound...",
   "I will just rest my eyes while you stir.",
   "Warm food smells like a soft blanket."
  ],
  "ready": [
   "Already...? Time flies when you doze.",
   "I made it to lunch. A productive day.",
   "One little bowl, then one little nap."
  ],
  "eat": [
   "Mmm... worth staying awake for.",
   "Slow bites... no hurry.",
   "A very comfortable flavor..."
  ],
  "happy": [
   "That was the nicest part of being awake.",
   "I think my next dream will smell like this.",
   "A soft thank-you... before I curl up."
  ]
 },
 "Cocoa": {
  "greeting": [
   "A student held the gate for me. I managed a little thank-you meow.",
   "I sat nearer the study group today. Just one chair nearer...",
   "I heard someone humming in the garden. I stayed to listen.",
   "I found a little flower. I thought you might like to hear about it.",
   "Mochi introduced me to a new bench. It is quieter than it sounds.",
   "I let someone stroke my head today. Only for a moment...",
   "I practiced a louder hello. This is still the quiet version.",
   "I waited under the awning until the footsteps passed. Then I came here.",
   "The courtyard felt very big today. Your kitchen feels just right."
  ],
  "stir": [
   "The spoon sounds familiar now...",
   "I like watching you make things.",
   "Please take your time. I am comfortable here."
  ],
  "ready": [
   "You made it so carefully...",
   "My own little bowl. That is lovely.",
   "I am getting better at saying thank you..."
  ],
  "eat": [
   "A little bite... and a little purr.",
   "Mrrp... this is comforting.",
   "I can relax my whiskers here."
  ],
  "happy": [
   "I feel a little braver after that.",
   "May I tell Mochi how kind you were?",
   "I will look forward to my next visit... quietly."
  ]
 },
 "Domino": {
  "greeting": [
   "The drama club needed a villain! I knocked over ONE pencil and got the part!",
   "I challenged my reflection to a staring contest. Suspiciously good opponent!",
   "I found bubble wrap! Best afternoon. Worst news for the library!",
   "A sock escaped the laundry basket. I heroically captured it!",
   "I joined a dance rehearsal! Apparently chasing shoelaces is not choreography!",
   "Someone put a box inside another box. Chef, the plot thickens!",
   "I slid down the hallway. Totally intentional. A new sport!",
   "A student said 'don't touch.' So naturally I investigated the other thing!",
   "I brought my best manners! They are in my pocket. I may have no pockets!"
  ],
  "stir": [
   "Can you stir a tiny tornado? Asking for me!",
   "That spoon has excellent dramatic timing!",
   "No paws in the bowl! See? Model citizen!"
  ],
  "ready": [
   "Lunch has entered the chat!",
   "Ta-da! My favorite magic trick!",
   "Finally, a delivery I am allowed to unpack!"
  ],
  "eat": [
   "Nom! This scene deserves a close-up!",
   "Do not interrupt the snack expert!",
   "Mmm! Mischief is temporarily on hold!"
  ],
  "happy": [
   "Chef wins! My stomach demands an encore!",
   "I would steal this recipe. But asking nicely might work!",
   "Pepper must hear about this! I will be extremely subtle. Probably!"
  ]
 },
 "Sesame": {
  "greeting": [
   "The gardeners watered my usual seat. Poor planning.",
   "I watched the sports practice. Their enthusiasm exceeded their coordination.",
   "A student offered me a blanket. I accepted for practical reasons.",
   "I inspected the courtyard after the rain. Everything was still there.",
   "Maple brought me a leaf. I kept it out of courtesy.",
   "The bench was occupied. I allowed the student to finish their chapter.",
   "I arrived early. Efficient scheduling, nothing sentimental.",
   "Someone remembered my name. A surprisingly pleasant development.",
   "I heard the lunch bell. It made a reasonable suggestion."
  ],
  "stir": [
   "No unnecessary flourishes. Good.",
   "I shall wait here.",
   "That seems properly mixed."
  ],
  "ready": [
   "Good timing.",
   "Careful work. I noticed.",
   "Lunch is worth a proper pause."
  ],
  "eat": [
   "A considered bite.",
   "Mm. Continue your work.",
   "A quiet moment. Pleasant."
  ],
  "happy": [
   "Your standards remain sound.",
   "I shall recommend this. Selectively.",
   "You made a rather long day better. There, I said it."
  ]
 },
 "Latte": {
  "greeting": [
   "The student radio played a new song! I hummed along. Cloud called it meowing!",
   "I saw two people share an umbrella! Do you think they share lunch too?",
   "The club fair had ribbons everywhere! I collected three stories and zero ribbons!",
   "I visited the pottery room! So many future bowls! I have suggestions!",
   "A student was filming a video! I walked through it seven times. Natural talent!",
   "I overheard a group project meeting. Everyone agreed lunch was important!",
   "I found a notice about a picnic! Is that an outdoor lunch club? Can I join?",
   "Cloud told me a dream! It was short. Cloud fell asleep before the ending!",
   "The cafe changed its music! I counted four songs before remembering I was hungry!"
  ],
  "stir": [
   "That reminds me of a story! Actually, everything does!",
   "How many turns does it take? I lost count while talking!",
   "Cloud would love that sound. I must remember to tell them!"
  ],
  "ready": [
   "Wait, let me finish my story! Actually, lunch first!",
   "This is going straight into today's highlights!",
   "Oh! That looks like a very good reason to stop talking!"
  ],
  "eat": [
   "Mmm! One bite, then one more anecdote!",
   "I have a compliment ready. Mouth busy!",
   "Tasting notes incoming... after another lick!"
  ],
  "happy": [
   "I came with nine stories. Now I have ten!",
   "You must hear about my afternoon next time! I will start with this bowl!",
   "If Cloud asks, tell them I only talked a little! A generous little!"
  ]
 }
};
for(const [name,kinds] of Object.entries(EXTRA_CAT_LINES))for(const [kind,lines] of Object.entries(kinds))CAT_LINES[name][kind].push(...lines);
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
 // A cat keeps the same daily line even when its position in the guest queue changes.
 const offset=['greeting','stir','ready','eat','happy','unsure','favorite','surprise'].indexOf(kind);
 return lines[(Math.max(1,p.day)-1+Math.max(0,offset))%lines.length];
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
