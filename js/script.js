// script.js - updated with descriptive logs and dialogues

let player = {};
let log = [];
let area = "indoors";
let subarea = "";
let sleepPromptShown = false;

const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const startForm = document.getElementById("start-form");
const playerStr = document.getElementById("player-str");
const gfStr = document.getElementById("gf-str");
const playerStrDisplay = document.getElementById("player-str-display");
const gfStrDisplay = document.getElementById("gf-str-display");
const statsDiv = document.getElementById("stats");
const daytime = document.getElementById("daytime");
const logContent = document.getElementById("log-content");
const actionButtons = document.getElementById("action-buttons");
const subareaButtons = document.getElementById("subarea-buttons");
const indoorsBtn = document.getElementById("indoors-btn");
const outdoorsBtn = document.getElementById("outdoors-btn");
const restartBtn = document.getElementById("restart-btn");

playerStr.oninput = () => (playerStrDisplay.textContent = playerStr.value);
gfStr.oninput = () => (gfStrDisplay.textContent = gfStr.value);

startForm.onsubmit = (e) => {
  e.preventDefault();
  player = {
    name: document.getElementById("player-name").value || "Player",
    girlfriend: document.getElementById("gf-name").value || "Girlfriend",
    strength: parseInt(playerStr.value),
    girlfriendStrength: parseInt(gfStr.value),
    money: 500,
    mood: 50,
    inventory: [],
    day: 1,
    time: 8,
  };
  log = [];
  sleepPromptShown = false;
  showGame();
};

function showGame() {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  renderStats();
  renderAreas();
  renderActions();
  renderLog();
}

function renderStats() {
  const hh = String(player.time).padStart(2, "0");
  statsDiv.innerHTML = `
    <p><b>${player.name}</b>: ${player.strength} STR</p>
    <p><b>${player.girlfriend}</b>: ${player.girlfriendStrength} STR</p>
    <p>Money: $${player.money}</p>
    <p>Mood: ${player.mood}</p>
    <p>Day ${player.day} — ${hh}:00</p>
  `;
  daytime.textContent = `Day ${player.day} • ${hh}:00`;
}

function renderLog() {
  logContent.innerHTML = log.map(l => `<div>${l}</div>`).join("");
  logContent.scrollTop = 0;
}

function addLog(text) {
  log.unshift(`Day ${player.day}, ${String(player.time).padStart(2,"0")}:00 — ${text}`);
  renderLog();
}

function advanceTime(hours, opts = { skipSleepCheck: false }) {
  player.time += hours;
  if (player.time >= 24) {
    player.day += Math.floor(player.time / 24);
    player.time = player.time % 24;
  }
  renderStats();
  // prompt sleep when entering night window (00:00 - 07:59)
  if (!opts.skipSleepCheck && player.time >= 0 && player.time < 8) {
    askSleep();
  }
}

function askSleep() {
  // avoid spamming prompt repeatedly — show only once per arrival into night
  // but allow it again if time moves to daytime and back later.
  const choose = confirm("It's late (00:00–08:00). Do you want to sleep for 8 hours? (Cancel: stay up for 4h but lose 1 STR)");
  if (choose) {
    sleep();
  } else {
    // refuse sleep: lose 1 STR, pass 4 hours, but skip further sleep checks for this advance
    player.strength = Math.max(1, player.strength - 1);
    addLog(`${player.name} chose to stay up; lost 1 STR from exhaustion.`);
    advanceTime(4, { skipSleepCheck: true });
  }
}

// ------------------- DIALOGUE POOLS -------------------
// Each entry is structured to include both description and opponent dialogue where applicable.

// Bedroom - sleep descriptions
const sleepDescriptions = [
  "You collapse onto the mattress, the world blurring as sleep takes you swiftly.",
  "You curl up and let the silence of the room swallow your thoughts; dreams come easy.",
  "You and your girlfriend drift off together; her soft breathing lulls you deeper.",
  "Your body finally gives in. Hours slip away as muscles ease and energy returns.",
  "You fall into a deep, repairing sleep, waking with a clearer head and lighter limbs.",
  "You doze off soundly, the day’s noise replaced by calm night-time stillness.",
  "You sleep heavily; the fatigue of the day leaves you and your strength feels steadier.",
];

// Living room - armwrestle girlfriend (10 win / 10 lose)
const gfArmWins = [
  { desc: "You apply a steady pressure and slowly pin her hand. She laughs, conceding defeat.", dial: `"Fine, you win this one," she grins, nudging your shoulder.` },
  { desc: "You manage a sudden surge and slam her wrist down. She giggles at your strength.", dial: `"Wow—since when are you this strong?" she teases.` },
  { desc: "After a tense struggle, your hand wins by an inch. She smirks and applauds your effort.", dial: `"Okay, that was close. Good match," she says warmly.` },
  { desc: "You outlast her with calm determination and win. She pretends to be shocked.", dial: `"Hey! No fair! You're cheating somehow," she jokes.` },
  { desc: "A final push gives you the win; she playfully nudges you in mock annoyance.", dial: `"You always find a way," she says, smiling.` },
  { desc: "You catch her off guard with a clever twist and pin her hand. She bursts into laughter.", dial: `"Alright, Mr. Strong," she teases, brushing her hair back.` },
  { desc: "You win after a long grind. She pats your arm and praises your effort.", dial: `"I should've trained more," she says, still smiling.` },
  { desc: "Your wrist prevails as she relaxes for a second — you take the win with a cheeky grin.", dial: `"Stop showing off," she giggles.` },
  { desc: "You pull a quick burst of strength and take victory. She mock-sulks theatrically.", dial: `"Ugh, again? Not fair!" she teases.` },
  { desc: "You steadily dominate the match and she happily admits defeat.", dial: `"Okay okay, you win today," she says with a playful roll of her eyes.` }
];

const gfArmLoses = [
  { desc: "She summons a hidden reserve and pins you quickly. You're left stunned.", dial: `"Told you I'd win," she smirks, triumphant.` },
  { desc: "She grins and executes a surprising move that leaves you flat.", dial: `"Too slow!" she teases with a wink.` },
  { desc: "Your arm trembles as she takes the advantage and wins with ease.", dial: `"Nice try, love," she says affectionately.` },
  { desc: "She gently overpowers you, then laughs at your dramatic reaction.", dial: `"You make the cutest faces when you lose," she chuckles.` },
  { desc: "She forces your hand down with a confident push. You laugh it off.", dial: `"Practice doesn't always help," she says teasingly.` },
  { desc: "She surprises you with a quick reversal and pins you confidently.", dial: `"Not today, champ," she says, mock proud.` },
  { desc: "You almost had her, but she sneaks the win and teases you about it.", dial: `"Better luck next time," she grins.` },
  { desc: "She wins decisively, then pats your back in a friendly gesture.", dial: `"I like beating you," she admits, warmly.` },
  { desc: "She flashes a competitive smile and takes the match from you.", dial: `"You're getting slow," she teases, playful.` },
  { desc: "Her strength shows through as she pins you; she can't help but smile.", dial: `"See? Told you," she says, proud and playful.` }
];

// Office (work) descriptions
const workDescriptions = [
  "You sit through a long shift, cranking out tasks until your paycheck is well deserved.",
  "A day of focused effort: you finish assignments and collect your reward.",
  "You hustle through the office, staying late to complete a crucial task — the pay reflects it.",
  "A steady day of work leaves you tired but $500 richer.",
  "You close a small project and your boss hands you the reward — you earned it.",
];

// Gym workouts - player
const workoutPlayerDescriptions = [
  "You grind through reps, sweat beading as you force a final set — +1 STR.",
  "After an intense session your muscles hum — you gained +1 STR.",
  "You push one more rep and feel the improvement. Strength +1.",
  "You finish a focused routine; your body thanks you with +1 STR.",
  "You complete a challenging cycle, feeling stronger than before (+1 STR).",
];

// Gym workouts - girlfriend
const workoutGFDescriptions = [
  `${"${player?.girlfriend || 'She'}"} pushes through her set, eyes bright — +1 STR.`,
  "She grins after a tough session, wiping sweat and flexing — +1 STR.",
  "She completes her workout with steady form and looks proud — +1 STR.",
  "She finishes the set, breathing hard and smiling — strength increased by 1.",
  "She powers through another rep, showing clear progress (+1 STR).",
].map(t => t.replace("${player?.girlfriend || 'She'}", "She"));

// ---------- Park opponents: beginner (1-25) ----------
const beginnerWins = [
  { desc: "You overwhelm him with practiced technique and pin his hand decisively.", dial: `"I... I thought I had this," he admits, disappointed.` },
  { desc: "Your grip is superior and the beginner's arm falters under pressure.", dial: `"Wow, you're strong... I need to train more," he says.` },
  { desc: "You win quickly; the beginner looks down at his palm in surprise.", dial: `"Okay, okay — I lost. Respect," he mutters.` },
  { desc: "He gasps as you take the advantage, then concedes with humility.", dial: `"I'll be back," he says, disappointed but determined.` },
  { desc: "You close the match with a confident push; he rubs his wrist in defeat.", dial: `"That stings, haha... good match," he admits.` },
  { desc: "You outclass him with smooth control and walk away with the win.", dial: `"Not my day, I guess," he sighs.` },
  { desc: "A steady surge from you pins him; he looks genuinely surprised.", dial: `"I underestimated you," he confesses.` },
  { desc: "You use technique and timing to take him down; he frowns.", dial: `"Darn, I trained but not enough," he says sadly.` },
  { desc: "You outclass him with smooth control and walk away with the win.", dial: `"Not my day, I guess," he sighs.` },
  { desc: "He struggles under your pressure and taps out; you offer a friendly smile.", dial: `"I'll train harder next time," he promises, disappointed.` }
];

const beginnerLoses = [
  { desc: "He unexpectedly locks his wrist and pins you; he jumps up triumphant.", dial: `"Haha! Did you see that? I actually won!"` },
  { desc: "He grins widely as he shoves your hand down, chest puffed.", dial: `"I told you I could do it! I'm unstoppable!"` },
  { desc: "He takes advantage of a moment and celebrates loudly after winning.", dial: `"World, watch out — I could take on anything!"` },
  { desc: "He barely contains his excitement, boasting after the surprise win.", dial: `"That was epic! I'm on top of the world!"` },
  { desc: "He pumps his fists and flashes a cocky smile after pinning you.", dial: `"You didn't see that coming, huh?!"` },
  { desc: "He jumps and cheers, feeling invincible from the victory.", dial: `"I'm invincible! Bring me more challengers!"` },
  { desc: "He preens proudly, talking up his sudden triumph.", dial: `"Seriously, I can take on anyone now!"` },
  { desc: "He beams, acting like he conquered the world with that win.", dial: `"Yeah, I owned that match!"` },
  { desc: "He struts a bit after slamming your hand down, full of bravado.", dial: `"Yeah, I owned that match!"` },
  { desc: "He laughs triumphantly, still buzzing from victory.", dial: `"That was amazing — I knew I had it in me!"` }
];

// ---------- Park opponents: pro (26-50) ----------
const proWins = [
  { desc: "You find an opening and exploit it; the pro nods respectfully as you win.", dial: `"Great match — you've earned that win," he says with a smile.` },
  { desc: "You grind and then slip past his defense; he claps your shoulder after.", dial: `"Excellent strength — well deserved," he remarks.` },
  { desc: "You pull a strong, measured push and win; he congratulates you sincerely.", dial: `"Keep training — that was impressive," he says kindly.` },
  { desc: "You upset the odds and come out on top; the pro offers a respectful handshake.", dial: `"Well fought. You've clearly put in work."` },
  { desc: "A strategic move gives you victory; he commends your effort.", dial: `"You showed heart — respect."` },
  { desc: "You take the advantage at the right moment and win; he smiles calmly.", dial: `"You're improving — keep at it."` },
  { desc: "You outmaneuver him and earn a hard-fought victory; he nods appreciatively.", dial: `"Strong performance."` },
  { desc: "You press steadily and surprise him with the win; he gives you a thumbs-up.", dial: `"That was a solid match — good work."` },
  { desc: "You dig deep and finish the match on top; he pats your back.", dial: `"Well done. We'll meet again on the table."` },
  { desc: "You manage the match with poise and secure the win; he's genuinely pleased.", dial: `"You've got potential — keep pushing."` },
];

const proLoses = [
  { desc: "The pro demonstrates textbook form and wins with smooth efficiency.", dial: `"Good fight — keep training," he says kindly.` },
  { desc: "He finds your weakness and takes the match; he helps you up afterwards.", dial: `"Well fought — you'll get there."` },
  { desc: "He controls the match and wins with a calm smile, offering advice.", dial: `"Nice attempt — stay consistent."` },
  { desc: "He takes the advantage and wins, then gives you supportive pointers.", dial: `"You're close — refine your timing."` },
  { desc: "He shows superior technique and wins while keeping things friendly.", dial: `"Solid match. Keep up the practice."` },
  { desc: "He corners you with veteran movement and wins respectfully.", dial: `"You showed grit — respect."` },
  { desc: "He edges you out after a tense exchange and pats you on the shoulder.", dial: `"Well fought — don't be discouraged."` },
  { desc: "He demonstrates patience and wins the match, offering a nod of respect.", dial: `"Keep your form, and you'll improve."` },
  { desc: "He wins with controlled power and congratulates your effort.", dial: `"You gave a great fight."` },
  { desc: "He finishes the match with gentle sportmanship and good humor.", dial: `"Nice work. See you around the tables."` },
];

// ---------- Mystery Twink (body reveals, wins, loses) ----------
const twinkBodyReveals = [
  "He shyly pulls at the hem of his sweater, revealing slim, unassuming forearms.",
  "He rolls up his sleeves to show wiry, quick-looking muscle under the fabric.",
  "He peels back the sleeve to reveal surprising definition across his forearms.",
  "He pulls at his sweater and reveals lean but sinewy arms that look capable.",
  "He lifts the sweater a touch, showing a hint of toned abs and confident posture.",
  "He smugly rolls his sleeve, exposing rounded muscles that look stronger than they first appeared.",
  "He tosses the sweater aside to reveal defined arms and a cocky smile.",
  "He lifts the sweater with a wink, showing clear muscular lines and confidence.",
  "He drops the sweater and flexes playfully, the crowd taking notice.",
  "He strips the sweater with a grin — strong, polished physique gleams under light."
];

const twinkWins = [
  { desc: "He teases as he outmaneuvers you and pins your hand with a playful flourish.", dial: `"Told you I had surprises — that was fun," he coos.` },
  { desc: "He smirks mid-match and slips into position, taking the win easily.", dial: `"You looked adorable struggling," he teases.` },
  { desc: "He uses quick technique and a grin to secure victory, then winks.", dial: `"See? Never judge a sweater," he laughs.` },
  { desc: "He leans in, teases you verbally, and finishes the match with a flourish.", dial: `"That was hot — good match," he whispers.` },
  { desc: "With a smug grin he pins you and offers a playful taunt.", dial: `"I like seeing you try," he says, amused.` },
  { desc: "He dances through the match and celebrates with a coy smile after winning.", dial: `"Better luck next time, babe," he purrs.` },
  { desc: "He toyed with you mid-match and finished in style, then teased you.", dial: `"Oh, that was tasty," he says with a sly grin.` },
  { desc: "He leaned back and laughed as he sealed the win, playful afterwards.", dial: `"You're cute when you lose," he teases.` },
  { desc: "He flashed a cocky smile and toppled your wrist with mock gentleness.", dial: `"All mine," he murmurs.` },
  { desc: "He finished with theatrical flair, pinning you and grinning widely.", dial: `"I told you I'd surprise you," he says, delighted.` }
];

const twinkLoses = [
  { desc: "He pouts dramatically as you push through and pin him down.", dial: `"No fair! I was holding back," he teases.` },
  { desc: "He gasps as your strength wins out, then recovers with playful laughter.", dial: `"Ugh, you beat me — how dare you," he coos mockingly.` },
  { desc: "He feigns disappointment but can't hide a smile after losing.", dial: `"You win this time. But I'll be back," he says coyly.` },
  { desc: "He wraps his fingers around yours and surrenders with a flirtatious smirk.", dial: `"Fine. You got me," he whispers.` },
  { desc: "He taps quickly after a close contest and then teases you with a wink.", dial: `"Don't get too full of yourself," he says playfully.` },
  { desc: "He throws his head back and laughs after losing, still cheeky.", dial: `"That was fun — congrats, I guess," he giggles.` },
  { desc: "He smiles ruefully as you take the match and then blows a kiss.", dial: `"Alright, winner," he says, flirtatious.` },
  { desc: "He feigns a dramatic faint, then applauds you for your strength.", dial: `"Oh no, not again... you're impossible," he teases.` },
  { desc: "He acts shocked as you edge him out, then grins and claps.", dial: `"You surprised me — fair play."` },
  { desc: "He laughs at his loss and then pats your arm in playful respect.", dial: `"Next time I'll win, mark my words," he says smiling.` }
];

// ------------------- Helper utilities -------------------
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function setSubarea(name) {
  subarea = name;
  renderActions();
}

window.setSubarea = setSubarea; // expose for inline onclick in rendered HTML

function renderAreas() {
  if (area === "indoors") {
    subareaButtons.innerHTML = `
      <button class="btn btn-orange" onclick="setSubarea('bedroom')">Bedroom</button>
      <button class="btn btn-purple" onclick="setSubarea('livingroom')">Living Room</button>
    `;
  } else {
    subareaButtons.innerHTML = `
      <button class="btn btn-orange" onclick="setSubarea('office')">Office</button>
      <button class="btn btn-purple" onclick="setSubarea('gym')">Gym</button>
      <button class="btn btn-orange" onclick="setSubarea('park')">Park</button>
    `;
  }
  renderActions();
}

indoorsBtn.onclick = () => { area = "indoors"; subarea = ""; renderAreas(); };
outdoorsBtn.onclick = () => { area = "outdoors"; subarea = ""; renderAreas(); };

function renderActions() {
  let html = "";
  if (area === "indoors") {
    if (subarea === "bedroom") {
      html = `<button class="btn btn-orange" onclick="sleepAction()">Sleep</button>`;
    } else if (subarea === "livingroom") {
      html = `<button class="btn btn-purple" onclick="armwrestleGF()">Armwrestle ${player.girlfriend}</button>`;
    } else {
      html = `<div style="opacity:.85">Choose an indoor area above.</div>`;
    }
  } else if (area === "outdoors") {
    if (subarea === "office") {
      html = `<button class="btn btn-orange" onclick="work()">Work (+$500)</button>`;
    } else if (subarea === "gym") {
      html = `
        <button class="btn btn-orange" onclick="workoutPlayer()">Workout ${player.name}</button>
        <button class="btn btn-purple" onclick="workoutGF()">Workout ${player.girlfriend}</button>
      `;
    } else if (subarea === "park") {
      html = `
        <button class="btn btn-orange" onclick="armwrestleOpponent('beginner')">Armwrestle Beginner ($100)</button>
        <button class="btn btn-purple" onclick="armwrestleOpponent('pro')">Armwrestle Pro ($200)</button>
        <button class="btn btn-orange" onclick="armwrestleOpponent('twink')">Armwrestle Mystery Twink ($150)</button>
      `;
    } else {
      html = `<div style="opacity:.85">Choose an outdoor area above.</div>`;
    }
  }
  actionButtons.innerHTML = html;
}

// ------------------- Actions -------------------

function sleepAction() {
  // direct action when user clicks Sleep button (bedroom)
  sleep();
}

function sleep() {
  const text = pick(sleepDescriptions);
  addLog(`${text} You slept and feel restored.`);
  player.mood = Math.min(100, player.mood + 10);
  advanceTime(8);
}

function armwrestleGF() {
  // outcome influenced by random small variance
  const winChance = player.strength + Math.random() * 3;
  const oppChance = player.girlfriendStrength + Math.random() * 3;
  const win = winChance > oppChance;

  const entry = win ? pick(gfArmWins) : pick(gfArmLoses);
  addLog(entry.desc + (entry.dial ? ` ${player.girlfriend}: ${entry.dial}` : ""));
  if (win) {
    player.strength = Math.min(999, player.strength + 1);
  } else {
    player.girlfriendStrength = Math.min(999, player.girlfriendStrength + 1);
  }
  advanceTime(2);
}

function work() {
  const entry = pick(workDescriptions);
  addLog(entry + ` You earned $500.`);
  player.money += 500;
  advanceTime(4);
}

function workoutPlayer() {
  const entry = pick(workoutPlayerDescriptions);
  addLog(entry.replace("+1 STR", "") + " You gained +1 STR.");
  player.strength = Math.min(999, player.strength + 1);
  advanceTime(4);
}

function workoutGF() {
  const entry = pick(workoutGFDescriptions);
  addLog(entry.replace("+1 STR", "") + ` ${player.girlfriend} gained +1 STR.`);
  player.girlfriendStrength = Math.min(999, player.girlfriendStrength + 1);
  advanceTime(4);
}

function armwrestleOpponent(type) {
  let cost = 0, reward = 0, min = 0, max = 0;
  if (type === "beginner") { cost = 100; reward = 200; min = 1; max = 25; }
  else if (type === "pro") { cost = 200; reward = 400; min = 26; max = 50; }
  else if (type === "twink") { cost = 150; reward = 200; min = 1; max = 50; }

  if (player.money < cost) { addLog("You don't have enough money to start the match."); return; }
  player.money -= cost;

  const oppStr = Math.floor(Math.random() * (max - min + 1)) + min;
  // twink needs a reveal before match
  if (type === "twink") {
    const revealIndex = Math.min(Math.floor((oppStr - 1) / 5), twinkBodyReveals.length - 1);
    const reveal = twinkBodyReveals[revealIndex] || pick(twinkBodyReveals);
    addLog(`Before the match: ${reveal}`);
  }

  const myRoll = player.strength + Math.random() * 5;
  const oppRoll = oppStr + Math.random() * 5;
  const win = myRoll > oppRoll;

  if (type === "beginner") {
    const entry = win ? pick(beginnerWins) : pick(beginnerLoses);
    addLog(entry.desc + (entry.dial ? ` Opponent: ${entry.dial}` : ""));
    if (win) { player.money += reward; addLog(`You won the match and gained $${reward}.`); }
  } else if (type === "pro") {
    const entry = win ? pick(proWins) : pick(proLoses);
    addLog(entry.desc + (entry.dial ? ` Opponent: ${entry.dial}` : ""));
    if (win) { player.money += reward; addLog(`You beat the pro and earned $${reward}.`); }
  } else if (type === "twink") {
    // FIX: Ensure twink uses the correct mapping: win -> twinkWins, lose -> twinkLoses
    const entry = win ? pick(twinkWins) : pick(twinkLoses);
    addLog(entry.desc + (entry.dial ? ` Opponent: ${entry.dial}` : ""));
    if (win) { player.money += reward; addLog(`You won the match and gained $${reward}.`); }
  }

  advanceTime(2);
}

// Expose some functions globally for inline onclick to work:
window.armwrestleGF = armwrestleGF;
window.work = work;
window.workoutPlayer = workoutPlayer;
window.workoutGF = workoutGF;
window.armwrestleOpponent = armwrestleOpponent;
window.sleepAction = sleepAction;

restartBtn.onclick = () => location.reload();
