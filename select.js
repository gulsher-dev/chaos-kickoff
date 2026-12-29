// Main menu, character select and player strengths
const CHARACTERS = [
  // speed, jump and power go from 1 to 5
  { name:'BLAZE',  style:'spiky',  skin:'#f1c293', shade:'#d99e6c', hair:'#f2b632', speed:4, jump:3, power:2 },
  { name:'ROCKY',  style:'bald',   skin:'#c98a5b', shade:'#a86a3f', hair:'#3b2416', speed:2, jump:2, power:5 },
  { name:'ZARA',   style:'long',   skin:'#e8b088', shade:'#cc8c62', hair:'#7b2d8e', speed:5, jump:2, power:2 },
  { name:'KANGA',  style:'mohawk', skin:'#8d5a36', shade:'#70421f', hair:'#19c37d', speed:2, jump:5, power:2 },
  { name:'ZOG',    style:'alien',  skin:'#8fd15a', shade:'#6aaa3a', hair:'#3f7a22', speed:3, jump:4, power:2 },
  { name:'CAPTAIN',style:'curly',  skin:'#b9774a', shade:'#96592f', hair:'#241a14', speed:3, jump:3, power:3 }
];
let chosen1 = CHARACTERS[0], chosen2 = CHARACTERS[5];

// draws one head around the point 0,0, looking to the right
function drawHead(c, k) {
  oval(c, 0, 0, 42, 42, '#222');
  oval(c, 0, 0, 40, 40, k.skin);
  if (k.style === 'curly' || k.style === 'bald') { // beard
    c.fillStyle = k.hair; c.beginPath(); c.arc(2, 2, 38, 0.15, Math.PI - 0.45);
    c.quadraticCurveTo(8, 12, 40, 8); c.fill();
  }
  if (k.style === 'alien') {
    line(c, [-12, -36, -22, -54], k.hair, 5); oval(c, -22, -54, 7, 7, '#ffe14d');
    line(c, [12, -36, 22, -54], k.hair, 5); oval(c, 22, -54, 7, 7, '#ffe14d');
  }
  oval(c, -28, 4, 9, 12, k.shade); oval(c, -26, 4, 4, 7, k.skin); // ear

  if (k.style === 'spiky') {
    shape(c, [-40, 0, -46, -22, -32, -24, -34, -44, -16, -36, -8, -56, 4, -40, 20, -52, 22, -36,
              40, -36, 33, -18, 16, -26, -6, -22, -24, -12, -30, 2], k.hair);
  } else if (k.style === 'curly') {
    for (let a = 3.0; a <= 5.9; a += 0.26) oval(c, Math.cos(a) * 34, Math.sin(a) * 34, 11, 11, k.hair);
    oval(c, -2, -30, 24, 13, k.hair);
  } else if (k.style === 'long') {
    shape(c, [-30, -30, 0, -46, 30, -34, 40, -14, 14, -26, -14, -20, -22, 0, -24, 34, -48, 38, -46, -8], k.hair);
    oval(c, -26, 18, 5, 5, '#ffd23f'); // earring
  } else if (k.style === 'mohawk') {
    shape(c, [-30, -26, -28, -52, -16, -40, -8, -60, 2, -42, 14, -58, 18, -40, 32, -48, 28, -28, 0, -36], k.hair);
  } else if (k.style === 'bald') {
    oval(c, -8, -28, 10, 5, 'rgba(255,255,255,0.45)');
  }
  for (const ex of [6, 28]) { // eyes and eyebrows
    const big = k.style === 'alien' ? 1.3 : 1;
    oval(c, ex, -3, 8 * big, 7 * big, '#fff');
    oval(c, ex + 3, -2, 3.5 * big, 4 * big, '#1b1b1b');
    line(c, [ex - 8, -16, ex + 8, k.style === 'bald' ? -10 : -13], k.hair, 4);
  }
  oval(c, 22, 10, 9, 7, k.shade); // nose
  oval(c, 17, 25, 12, 5, '#5a1f1f'); // mouth
  box(c, 8, 21, 18, 3, '#fff');
}

drawPlayer = p => {
  oval(ctx, p.x, GROUND, 40 * Math.max(0.4, 1 - (GROUND - 52 - p.y) / 200), 6, 'rgba(0,0,0,0.25)');
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.face, 1);
  drawHead(ctx, p === p1 ? chosen1 : chosen2);

  ctx.translate(2, 46); // boot
  if (p.vx !== 0 && p.y >= GROUND - 52) ctx.translate(Math.sin(p.x / 14) * 6, -Math.abs(Math.cos(p.x / 14)) * 6);
  if (p.kick > 0) {
    const s = Math.sin(p.kick / 14 * Math.PI);
    ctx.translate(s * 26, -s * 16);
    ctx.rotate(-s * 0.9);
  }
  shape(ctx, [-28, -10, -8, -12, 4, -4, 24, -2, 34, 6, 32, 10, -28, 10], '#222');
  shape(ctx, [-25, -7, -10, -9, 2, -1, 22, 1, 30, 6, -25, 6], p.color);
  line(ctx, [-8, -5, -2, 2], '#fff', 2);
  line(ctx, [-2, -5, 4, 2], '#fff', 2);
  for (const sx of [-20, -6, 10, 24]) box(ctx, sx, 10, 5, 5, '#ddd');
  ctx.restore();
};

// strengths: speed, jump height and kick power now depend on the character
movePlayer = p => {
  const k = p === p1 ? chosen1 : chosen2;
  const speed = 3.5 + k.speed * 0.5;
  p.vx = (keys[p.right] ? speed : 0) - (keys[p.left] ? speed : 0);
  if (keys[p.up] && p.y >= GROUND - 52) p.vy = -(9.5 + k.jump * 0.5);
  p.vy += GRAVITY;
  p.x = Math.max(p.r, Math.min(W - p.r, p.x + p.vx));
  p.y += p.vy;
  if (p.y > GROUND - 52) { p.y = GROUND - 52; p.vy = 0; }
};

handleKick = p => {
  const k = p === p1 ? chosen1 : chosen2;
  if (p.kick > 0) p.kick--;
  if (keys[p.kickKey] && !p.held) { p.kick = 14; p.hit = false; }
  p.held = keys[p.kickKey];
  const ahead = (ball.x - p.x) * p.face, below = ball.y - p.y;
  if (p.kick > 4 && !p.hit && ahead > -10 && ahead < 95 && below > -10 && below < 70) {
    ball.vx = p.face * (11 + k.power);
    ball.vy = -9;
    p.hit = true;
  }
};

// ---------- menu screens ----------
document.head.insertAdjacentHTML('beforeend', `<style>
  .title { font:900 italic 9vmin Arial; color:#ffd23f; text-shadow:0 0.6vmin 0 #b3541e; text-align:center; }
  .sub { font:bold 4.5vmin Arial; color:#fff; text-align:center; }
  .row { display:flex; gap:1.5vmin; justify-content:center; align-items:center; }
  .big { font:bold 4.5vmin Arial; color:#fff; border:0.6vmin solid #fff; border-radius:8vmin;
         padding:2.5vmin 8vmin; cursor:pointer; min-width:50vmin; }
  .card { background:#14213d; border:0.7vmin solid #ffd23f; border-radius:2.5vmin; padding:1vmin;
          width:14.5vw; max-width:150px; color:#fff; font:bold 2.8vmin Arial; cursor:pointer; }
  .card:hover { transform:scale(1.07); }
  .card canvas { width:100% !important; height:auto !important; display:block; }
  .stat { display:flex; justify-content:space-between; gap:0.5vmin; font:bold 2.3vmin Arial; }
  .stat i { font-style:normal; color:#ffd23f; }
</style>`);
menu.style.background = 'radial-gradient(circle, #2378c9, #0b1f45)'; // hides the pitch
menu.style.gap = '3vmin';

function el(tag, className, text, parent = menu) {
  const e = document.createElement(tag);
  e.className = className;
  e.textContent = text;
  parent.appendChild(e);
  return e;
}
function bigButton(text, color, action, parent) {
  const b = el('button', 'big', text, parent);
  b.style.background = color;
  b.addEventListener('click', () => { b.blur(); action(); });
}
function portrait(k, parent) {
  const pic = el('canvas', '', '', parent);
  pic.width = 110; pic.height = 115;
  const c = pic.getContext('2d');
  c.translate(52, 66);
  drawHead(c, k);
  return pic;
}

function showMain() {
  inMenu = true;
  menu.style.display = 'flex';
  again.style.display = 'none';
  menu.innerHTML = '';
  el('div', 'title', 'CHAOS KICKOFF');
  bigButton('1 PLAYER', '#e63946', () => showSelect(true, 1));
  bigButton('2 PLAYERS', '#1d70d6', () => showSelect(false, 1));
}

function showSelect(solo, turn) {
  menu.innerHTML = '';
  const who = solo ? 'CHOOSE YOUR PLAYER' : (turn === 1 ? 'RED: CHOOSE YOUR PLAYER' : 'BLUE: CHOOSE YOUR PLAYER');
  el('div', 'title', who).style.color = turn === 1 ? '#ff6b6b' : '#6bb8ff';
  const row = el('div', 'row', '');
  for (const k of CHARACTERS) {
    const card = el('button', 'card', '', row);
    portrait(k, card);
    el('div', '', k.name, card);
    for (const [label, value] of [['SPD', k.speed], ['JMP', k.jump], ['PWR', k.power]]) {
      const stat = el('div', 'stat', '', card);
      el('span', '', label, stat);
      el('i', '', '■'.repeat(value) + '□'.repeat(5 - value), stat);
    }
    card.addEventListener('click', () => {
      if (turn === 1) chosen1 = k; else chosen2 = k;
      if (!solo && turn === 1) return showSelect(solo, 2);
      if (solo) {
        const others = CHARACTERS.filter(other => other !== chosen1);
        chosen2 = others[Math.floor(Math.random() * others.length)];
      }
      showVersus(solo);
    });
  }
  bigButton('BACK', '#555', () => (turn === 2 ? showSelect(solo, 1) : showMain()));
}

function showVersus(solo) {
  menu.innerHTML = '';
  el('div', 'title', 'GET READY!');
  const row = el('div', 'row', '');
  for (const [k, label] of [[chosen1, 'RED'], [null, 'VS'], [chosen2, solo ? 'COMPUTER' : 'BLUE']]) {
    if (!k) { el('div', 'title', 'VS', row); continue; }
    const side = el('div', 'sub', '', row);
    const pic = portrait(k, side);
    pic.style.cssText = 'width:30vmin !important; height:auto !important;';
    if (label !== 'RED') pic.style.transform = 'scaleX(-1)';
    el('div', '', label + ': ' + k.name, side);
  }
  bigButton('PLAY', '#2fa84f', () => startMatch(solo));
  bigButton('BACK', '#555', () => showSelect(solo, 1));
}

function startMatch(solo) {
  onePlayer = solo;
  inMenu = false;
  menu.style.display = 'none';
  for (const pad of document.querySelectorAll('.pad')) {
    if (pad.style.right) pad.style.display = solo ? 'none' : 'flex';
  }
  for (const key of [p1.left, p1.right, p1.up, p1.kickKey, p2.left, p2.right, p2.up, p2.kickKey]) keys[key] = false;
  newMatch();
}

menuLink.addEventListener('click', showMain);
showMain();
