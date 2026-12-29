// All the graphics. This replaces the simple drawing in index.html.
function box(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(x, y, w, h); }
function oval(c, x, y, rx, ry, color) {
  c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function line(c, points, color, width) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}
function shape(c, points, color) {
  c.fillStyle = color; c.beginPath(); c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath(); c.fill();
}

// the stadium is drawn once and reused, so the game stays fast
const stadium = document.createElement('canvas');
stadium.width = W; stadium.height = H;
(function () {
  const c = stadium.getContext('2d');
  box(c, 0, 0, W, H, '#b9d7ea');
  box(c, 0, 80, W, 14, '#6d7b88');
  const shirts = ['#e76f51', '#2a9d8f', '#e9c46a', '#457b9d', '#f4f1de', '#8d5a97'];
  const skins = ['#ffdbac', '#e0ac69', '#c68642', '#8d5524'];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  for (const [top, rows] of [[94, 4], [220, 4]]) {
    box(c, 0, top, W, rows * 26 + 8, '#9aa5ad');
    for (let r = 0; r < rows; r++) {
      for (let x = 8 + (r % 2) * 9; x < W; x += 19) {
        const y = top + 16 + r * 26;
        oval(c, x, y + 9, 8, 9, pick(shirts));
        oval(c, x, y - 3, 5.5, 6, pick(skins));
      }
      box(c, 0, top + 30 + r * 26, W, 4, '#c5ccd1');
    }
    for (let x = 160; x < W; x += 320) box(c, x, top, 22, rows * 26 + 8, '#d5dade');
  }
  box(c, 0, 206, W, 14, '#eef1f3');
  // advert boards
  for (let i = 0; i < 6; i++) {
    box(c, i * 160, 332, 160, 40, i % 2 ? '#14213d' : '#e63946');
    c.fillStyle = '#fff'; c.font = 'bold 18px Arial'; c.textAlign = 'center';
    c.fillText('CHAOS KICKOFF', i * 160 + 80, 358);
  }
  // pitch
  for (let i = 0; i < 6; i++) box(c, 0, 372 + i * 28, W, 28, i % 2 ? '#4f9d45' : '#5cad50');
  const white = 'rgba(255,255,255,0.8)';
  line(c, [0, 396, W, 396], white, 3);
  line(c, [W / 2, 396, W / 2, H], white, 3);
  c.strokeStyle = white; c.beginPath(); c.ellipse(W / 2, 450, 110, 42, 0, 0, Math.PI * 2); c.stroke();
  line(c, [0, 420, 150, 420, 120, 505, 0, 505], white, 3);
  line(c, [W, 420, W - 150, 420, W - 120, 505, W, 505], white, 3);
})();

function drawGoal(x) {
  const left = x === 0;
  const front = left ? GOAL_W : W - GOAL_W, back = left ? 0 : W;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(x, GOAL_TOP, GOAL_W, GROUND - GOAL_TOP);
  for (let i = 0; i <= GOAL_W; i += 12) line(ctx, [x + i, GOAL_TOP, x + i, GROUND], 'rgba(255,255,255,0.7)', 1);
  for (let j = GOAL_TOP; j <= GROUND; j += 12) line(ctx, [x, j, x + GOAL_W, j], 'rgba(255,255,255,0.7)', 1);
  line(ctx, [back, GOAL_TOP, front, GOAL_TOP, front, GROUND], '#666', 11);
  line(ctx, [back, GOAL_TOP, front, GOAL_TOP, front, GROUND], '#fff', 7);
}

// Red player: spiky blond hair. Blue player: dark curly hair and beard.
const looks = new Map([
  [p1, { skin: '#f1c293', shade: '#d99e6c', hair: '#e8b23a', beard: false }],
  [p2, { skin: '#b9774a', shade: '#96592f', hair: '#241a14', beard: true }]
]);

function drawPlayer(p) {
  const k = looks.get(p);
  oval(ctx, p.x, GROUND, 40 * Math.max(0.4, 1 - (GROUND - 52 - p.y) / 200), 6, 'rgba(0,0,0,0.25)');
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.face, 1); // drawn facing right, flipped for the other player

  oval(ctx, 0, 0, 42, 42, '#222');
  oval(ctx, 0, 0, 40, 40, k.skin);
  if (k.beard) {
    ctx.fillStyle = k.hair; ctx.beginPath(); ctx.arc(2, 2, 38, 0.15, Math.PI - 0.45);
    ctx.quadraticCurveTo(8, 12, 40, 8); ctx.fill();
  }
  // ear
  oval(ctx, -28, 4, 9, 12, k.shade); oval(ctx, -26, 4, 4, 7, k.skin);
  // hair
  if (k.beard) {
    for (let a = 3.0; a <= 5.9; a += 0.26) oval(ctx, Math.cos(a) * 34, Math.sin(a) * 34, 11, 11, k.hair);
    oval(ctx, -2, -30, 24, 13, k.hair);
  } else {
    shape(ctx, [-40, 0, -46, -22, -32, -24, -34, -44, -16, -36, -8, -56, 4, -40, 20, -52, 22, -36,
                40, -36, 33, -18, 16, -26, -6, -22, -24, -12, -30, 2], k.hair);
  }
  // eyes and eyebrows
  for (const ex of [6, 28]) {
    oval(ctx, ex, -3, 8, 7, '#fff');
    oval(ctx, ex + 3, -2, 3.5, 4, '#1b1b1b');
    line(ctx, [ex - 8, -15, ex + 8, -12], k.beard ? k.hair : '#9c6b1e', 4);
  }
  // nose and mouth
  oval(ctx, 22, 10, 9, 7, k.shade);
  oval(ctx, 17, 25, 12, 5, '#5a1f1f');
  box(ctx, 8, 21, 18, 3, '#fff');

  // boot
  ctx.translate(2, 46);
    if (p.kick > 0) { // swing the boot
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
}

function drawBall() {
  oval(ctx, ball.x, GROUND, 17, 4, 'rgba(0,0,0,0.25)');
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.x / ball.r);
  oval(ctx, 0, 0, 18, 18, '#222');
  oval(ctx, 0, 0, 16.5, 16.5, '#fff');
  const pent = (x, y, r) => {
    const pts = [];
    for (let i = 0; i < 5; i++) pts.push(x + Math.cos(i * 1.2566) * r, y + Math.sin(i * 1.2566) * r);
    shape(ctx, pts, '#222');
  };
  pent(0, 0, 7);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 + 0.628;
    pent(Math.cos(a) * 13, Math.sin(a) * 13, 3.5);
  }
  ctx.restore();
}

function draw() {
  ctx.drawImage(stadium, 0, 0);
  drawGoal(0);
  drawGoal(W - GOAL_W);
  drawPlayer(p1);
  drawPlayer(p2);
  drawBall();

  ctx.textAlign = 'center';
  box(ctx, W / 2 - 110, 14, 220, 60, '#14213d');
  box(ctx, W / 2 - 110, 14, 10, 60, p1.color);
  box(ctx, W / 2 + 100, 14, 10, 60, p2.color);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px Arial';
  ctx.fillText(p1.score + '  -  ' + p2.score, W / 2, 58);
  ctx.font = 'bold 16px Arial';
  ctx.fillText('Red: A D W, S = kick        Blue: Arrows, Down = kick', W / 2, 528);
  if (message) {
    ctx.font = 'bold 64px Arial';
    ctx.lineWidth = 8; ctx.strokeStyle = '#14213d';
    ctx.strokeText(message, W / 2, 200);
    ctx.fillText(message, W / 2, 200);
  }
}
