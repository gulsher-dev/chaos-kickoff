// Bigger stadium, live crowd and goal celebrations

// new starting places for the longer pitch
p1.startX = 320;
p2.startX = W - 320;

computerPlays = () => {
  if (think-- <= 0) {
    think = 12;
    targetX = ball.x + 55 + (Math.random() * 60 - 30);
    if (ball.x < W * 0.35) targetX = W * 0.6; // wait when the ball is far away
  }
  keys[p2.left] = p2.x > targetX + 10;
  keys[p2.right] = p2.x < targetX - 10;
  const gap = p2.x - ball.x;
  keys[p2.up] = Math.abs(gap) < 90 && ball.y < p2.y - 40 && ball.y > p2.y - 210;
  keys[p2.kickKey] = gap > 0 && gap < 90 && ball.y > p2.y - 10 && !keys[p2.kickKey];
};

// ---------- the stadium picture ----------
const fans = [];
const any = list => list[Math.floor(Math.random() * list.length)];
for (const [top, rows] of [[118, 5], [276, 5]]) {
  for (let r = 0; r < rows; r++) {
    for (let x = 8 + (r % 2) * 9; x < W; x += 18) {
      fans.push({ x, y: top + 18 + r * 24,
        shirt: any(['#e63946', '#e63946', '#1d70d6', '#1d70d6', '#ffd23f', '#f4f1de', '#2a9d8f']),
        skin: any(['#ffdbac', '#e0ac69', '#c68642', '#8d5524']) });
    }
  }
}

function paintStadium(canvasToPaint, cheering) {
  canvasToPaint.width = W;
  canvasToPaint.height = H;
  const c = canvasToPaint.getContext('2d');
  const sky = c.createLinearGradient(0, 0, 0, 130);
  sky.addColorStop(0, '#060d24');
  sky.addColorStop(1, '#24508f');
  box(c, 0, 0, W, H, sky);
  for (let i = 0; i < 70; i++) oval(c, (i * 137) % W, (i * 53) % 80, 1.2, 1.2, '#fff');

  shape(c, [0, 96, W, 96, W, 118, 0, 118], '#39475c'); // roof
  for (let x = 0; x < W; x += 60) line(c, [x, 96, x + 30, 118, x + 60, 96], '#73849c', 2);

  box(c, 0, 118, W, 280, '#2b3550'); // stands
  for (const f of fans) {
    const jump = cheering ? 5 + (f.x % 3) * 2 : 0;
    oval(c, f.x, f.y + 9 - jump, 7.5, 9, f.shirt);
    if (cheering) line(c, [f.x - 6, f.y + 6 - jump, f.x - 10, f.y - 9 - jump], f.skin, 3);
    if (cheering) line(c, [f.x + 6, f.y + 6 - jump, f.x + 10, f.y - 9 - jump], f.skin, 3);
    oval(c, f.x, f.y - 3 - jump, 5.5, 6, f.skin);
  }
  for (const top of [118, 276]) {
    for (let r = 0; r < 5; r++) box(c, 0, top + 32 + r * 24, W, 4, '#47536f');
  }
  box(c, 0, 250, W, 26, '#dfe5ee'); // balcony
  for (let x = 20; x < W; x += 80) { // flags
    const color = (x / 80) % 2 < 1 ? '#e63946' : '#1d70d6';
    shape(c, [x, 252, x + 40, 252, x + 40, 272, x + 20, 264, x, 272], color);
  }
  for (let x = 200; x < W; x += 400) box(c, x - 12, 118, 24, 280, '#8793ab'); // stairs

  for (const x of [130, W - 130]) { // floodlights
    box(c, x - 4, 40, 8, 70, '#9aa7ba');
    box(c, x - 46, 14, 92, 40, '#c9d3e2');
    for (let i = 0; i < 8; i++) oval(c, x - 33 + (i % 4) * 22, 24 + Math.floor(i / 4) * 18, 8, 7, '#fffbe0');
    const glow = c.createRadialGradient(x, 34, 5, x, 34, 170);
    glow.addColorStop(0, 'rgba(255,250,210,0.55)');
    glow.addColorStop(1, 'rgba(255,250,210,0)');
    box(c, x - 170, 0, 340, 204, glow);
  }

  const boards = ['CHAOS KICKOFF', 'GOAL!', 'PLAY HARD', 'CHAOS KICKOFF', 'SCORE BIG', 'GOAL!'];
  c.textAlign = 'center';
  c.font = 'bold 20px Arial';
  boards.forEach((text, i) => { // advert boards
    box(c, i * 200, 398, 200, 46, i % 2 ? '#ffd23f' : '#14213d');
    c.fillStyle = i % 2 ? '#14213d' : '#fff';
    c.fillText(text, i * 200 + 100, 428);
  });

  for (let i = 0; i < 12; i++) shape(c, [i * 100, 444, i * 100 + 100, 444,
    (i * 100 + 100 - W / 2) * 1.35 + W / 2, H, (i * 100 - W / 2) * 1.35 + W / 2, H], i % 2 ? '#3f9a3c' : '#52ad49');
  const white = 'rgba(255,255,255,0.85)';
  line(c, [0, 480, W, 480], white, 3);
  line(c, [W / 2, 480, W / 2, H], white, 3);
  c.strokeStyle = white;
  c.beginPath(); c.ellipse(W / 2, 560, 140, 55, 0, 0, Math.PI * 2); c.stroke();
  line(c, [0, 520, 210, 520, 170, 650, 0, 650], white, 3);
  line(c, [W, 520, W - 210, 520, W - 170, 650, W, 650], white, 3);
}

const cheeringCrowd = document.createElement('canvas');
paintStadium(stadium, false);
paintStadium(cheeringCrowd, true);

// ---------- celebration ----------
let party = 0, confetti = [];

// the left goal is drawn right after the background, so the moving crowd goes here
const drawGoalOnly = drawGoal;
drawGoal = x => {
  if (x === 0 && party > 0 && Math.floor(party / 8) % 2) ctx.drawImage(cheeringCrowd, 0, 0);
  drawGoalOnly(x);
};

const drawBallOnly = drawBall;
drawBall = () => {
  drawBallOnly();
  if (party === 0) return;
  for (let i = 0; i < 12; i++) { // camera flashes
    const f = any(fans);
    if (Math.random() < 0.5) oval(ctx, f.x, f.y, 4, 4, '#fff');
  }
  for (const bit of confetti) box(ctx, bit.x, bit.y, 7, 11, bit.color);
};

const updateBeforeParty = update;
update = () => {
  const pauseBefore = pause;
  updateBeforeParty();
  if (inMenu) { party = 0; confetti = []; }
  if (pause > 0 && pauseBefore === 0) {
    party = 130;
    confetti = Array.from({ length: 160 }, () => ({ x: Math.random() * W, y: -Math.random() * 300,
      vx: Math.random() * 2 - 1, vy: 3 + Math.random() * 4, color: any(['#e63946', '#1d70d6', '#ffd23f', '#fff', '#4dff6a']) }));
  }
  if (party > 0) party--;
  for (const bit of confetti) { bit.x += bit.vx; bit.y += bit.vy; }
  const shake = party > 100 ? (party - 100) / 3 : 0;
  canvas.style.transform = shake ? `translate(${(Math.random() - 0.5) * shake}px, ${(Math.random() - 0.5) * shake}px)` : '';
  crowdVolume();
};

// ---------- crowd noise ----------
let crowdGain = null;
function crowdVolume() {
  if (!audio) return;
  if (!crowdGain) {
    const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.08 * (Math.random() * 2 - 1)) / 1.02; // soft, deep noise
      data[i] = last * (2.5 + Math.sin(i / audio.sampleRate * Math.PI * 1.5));
    }
    const noise = audio.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    crowdGain = audio.createGain();
    crowdGain.gain.value = 0;
    noise.connect(crowdGain);
    crowdGain.connect(audio.destination);
    noise.start();
  }
  let volume = 0;
    if (!inMenu && !muted) volume = party > 0 ? 0.45 : 0.03;
  crowdGain.gain.setTargetAtTime(volume, audio.currentTime, 0.25);
}

// keep the keyboard help at the bottom of the bigger pitch
const writeText = ctx.fillText.bind(ctx);
ctx.fillText = (text, x, y) => writeText(text, x, String(text).startsWith('Red:') ? H - 14 : y);
