// Click sounds, animated menu background and 3-2-1 countdown

// ---------- click sound for every button ----------
document.addEventListener('click', e => {
  if (!e.target.closest('button')) return;
  startAudio();
  tone(900, 450, 0.08, 0.2, 'square');
}, true);

// ---------- better buttons and title ----------
document.head.insertAdjacentHTML('beforeend', `<style>
  .big { box-shadow:0 1vmin 0 rgba(0,0,0,0.4); transition:transform 0.1s; }
  .big:hover { transform:scale(1.06); }
  .big:active { transform:translateY(0.8vmin); box-shadow:none; }
  .card { box-shadow:0 1vmin 2vmin rgba(0,0,0,0.5); }
  .title { -webkit-text-stroke:0.25vmin #14213d; animation:beat 1.4s ease-in-out infinite; }
  @keyframes beat { 50% { transform:scale(1.04); } }
</style>`);

// ---------- moving background behind the menu ----------
menu.style.background = 'transparent';
const back = document.createElement('canvas');
back.style.cssText = 'position:fixed; inset:0; width:100vw !important; height:100% !important;' +
  'max-width:none !important; max-height:none; z-index:2;';
document.body.appendChild(back);
const bg = back.getContext('2d');

const balls = Array.from({ length: 12 }, (_, i) => ({
  x: (i + 0.5) / 12, y: Math.random() * 0.6, vy: 0, size: 0.6 + Math.random() * 1.1,
  spin: Math.random() * 6, drift: (Math.random() - 0.5) * 0.0015
}));

function football(x, y, r, angle) {
  bg.save();
  bg.translate(x, y);
  bg.rotate(angle);
  oval(bg, 0, 0, r, r, '#14213d');
  oval(bg, 0, 0, r * 0.92, r * 0.92, '#fff');
  const patch = (px, py, size) => {
    const points = [];
    for (let i = 0; i < 5; i++) points.push(px + Math.cos(i * 1.2566) * size, py + Math.sin(i * 1.2566) * size);
    shape(bg, points, '#14213d');
  };
  patch(0, 0, r * 0.38);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 + 0.628;
    patch(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.18);
  }
  bg.restore();
}

function drawBackground(time) {
  requestAnimationFrame(drawBackground);
  back.style.display = inMenu ? 'block' : 'none';
  if (!inMenu) return;
  const w = innerWidth, h = innerHeight;
  if (back.width !== w || back.height !== h) { back.width = w; back.height = h; }

  const sky = bg.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
  sky.addColorStop(0, '#2b8ae0');
  sky.addColorStop(1, '#0a1a3d');
  box(bg, 0, 0, w, h, sky);

  // turning light rays
  bg.save();
  bg.translate(w / 2, h / 2);
  bg.rotate(time / 9000);
  for (let i = 0; i < 12; i++) {
    bg.rotate(Math.PI / 6);
    shape(bg, [0, 0, w, -w * 0.09, w, w * 0.09], 'rgba(255,255,255,0.05)');
  }
  bg.restore();

  // grass with stripes
  for (let i = 0; i < 10; i++) box(bg, i * w / 10, h * 0.86, w / 10 + 1, h * 0.14, i % 2 ? '#3f9138' : '#52a846');
  box(bg, 0, h * 0.86, w, 3, '#fff');

  // bouncing footballs
  const unit = Math.min(w, h) * 0.045;
  for (const b of balls) {
    const r = unit * b.size;
    b.vy += 0.00035;
    b.y += b.vy;
    b.x = (b.x + b.drift + 1) % 1;
    b.spin += b.drift * 40;
    const floor = 0.92 - r / h;
    if (b.y > floor) { b.y = floor; b.vy = -(0.012 + Math.random() * 0.012); }
    oval(bg, b.x * w, h * 0.92, r, r * 0.2, 'rgba(0,0,0,0.25)');
    football(b.x * w, b.y * h, r, b.spin);
  }

  // floodlights in the top corners
  for (const x of [w * 0.08, w * 0.92]) {
    const glow = bg.createRadialGradient(x, h * 0.08, 0, x, h * 0.08, h * 0.3);
    glow.addColorStop(0, 'rgba(255,255,220,0.7)');
    glow.addColorStop(1, 'rgba(255,255,220,0)');
    box(bg, x - h * 0.3, 0, h * 0.6, h * 0.4, glow);
    for (let i = -2; i <= 2; i++) oval(bg, x + i * h * 0.022, h * 0.08, h * 0.009, h * 0.009, '#fff');
  }
}
requestAnimationFrame(drawBackground);

// ---------- 3, 2, 1, GO! before every match ----------
let count = 0, goTime = 0;

const updateBeforeCount = update;
update = () => {
  if (inMenu) { count = 0; goTime = 0; updateBeforeCount(); return; }
  if (timeLeft === MATCH_FRAMES && count < 180) {
    if (matchMedia('(pointer: coarse) and (orientation: portrait)').matches) return;
    if (count % 60 === 0) tone(520, 520, 0.2, 0.25, 'square'); // beep
    count++;
    if (count === 180) goTime = 45;
    return; // nothing moves during the countdown
  }
  if (timeLeft < MATCH_FRAMES) count = 0;
  if (goTime > 0) goTime--;
  updateBeforeCount();
};

const drawBeforeCount = draw;
draw = () => {
  drawBeforeCount();
  const counting = timeLeft === MATCH_FRAMES && count > 0 && count < 180;
  if (!counting && goTime === 0) return;
  const text = counting ? String(3 - Math.floor(count / 60)) : 'GO!';
  const grow = counting ? 1.6 - (count % 60) / 100 : 1.2; // number shrinks each second
  ctx.save();
  ctx.translate(W / 2, 220);
  ctx.scale(grow, grow);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 110px Arial';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#14213d';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = counting ? '#ffd23f' : '#4dff6a';
  ctx.fillText(text, 0, 0);
  ctx.restore();
};
