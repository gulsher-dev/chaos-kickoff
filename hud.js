// New scoreboard, last seconds ticking and controls help during the countdown

function panel(x, y, w, h, radius, fill, border) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) { ctx.lineWidth = 3; ctx.strokeStyle = border; ctx.stroke(); }
}
function write(text, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = '900 ' + size + 'px Arial';
  ctx.fillText(text, x, y);
}
function shade(x, y, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

function drawScoreboard() {
  const mid = W / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  panel(mid - 230, 8, 460, 112, 26, shade(0, 8, 112, '#2b3a67', '#0d1430'));
  ctx.restore();
  panel(mid - 230, 8, 460, 112, 26, 'transparent', '#ffd23f');

  // team boxes with the player names
  panel(mid - 218, 20, 146, 46, 16, shade(0, 20, 46, '#ff6370', '#b81d2b'));
  panel(mid + 72, 20, 146, 46, 16, shade(0, 20, 46, '#4aa3ff', '#10519e'));
  write(chosen1.name, mid - 145, 51, 22, '#fff');
  write(chosen2.name, mid + 145, 51, 22, '#fff');

  panel(mid - 64, 18, 128, 50, 16, '#fff');
  write(p1.score + ' - ' + p2.score, mid, 57, 38, '#14213d');

  // timer, red and beating in the last 8 seconds
  const hurry = timeLeft > 0 && timeLeft <= 480;
  const beat = hurry ? 1 + (timeLeft % 60) / 300 : 1;
  ctx.save();
  ctx.translate(mid, 93);
  ctx.scale(beat, beat);
  panel(-48, -18, 96, 36, 18, hurry ? '#e63946' : '#ffd23f');
  const seconds = Math.ceil(timeLeft / 60);
  write(Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'), 0, 8, 24, hurry ? '#fff' : '#14213d');
  ctx.restore();
}

function keyCap(label, x, y, w) {
  panel(x, y + 4, w, 40, 9, '#8d99ae');
  panel(x, y, w, 40, 9, '#fff');
  write(label, x + w / 2, y + 28, 22, '#14213d');
}

function controlsCard(x, title, color, moves, kick) {
  panel(x, 150, 320, 232, 24, 'rgba(13,20,48,0.92)', color);
  write(title, x + 160, 188, 26, color);
  if (matchMedia('(pointer: coarse)').matches) {
    write('Use your buttons below', x + 160, 250, 20, '#fff');
    write('◀ ▶ move    ▲ jump', x + 160, 295, 22, '#fff');
    write('⚽ kick', x + 160, 340, 22, '#fff');
    return;
  }
  write('MOVE', x + 62, 241, 18, '#fff');
  keyCap(moves[0], x + 130, 214, 46);
  keyCap(moves[1], x + 188, 214, 46);
  write('JUMP', x + 62, 295, 18, '#fff');
  keyCap(moves[2], x + 159, 268, 46);
  write('KICK', x + 62, 349, 18, '#fff');
  keyCap(kick, x + 159, 322, 46);
}

const drawBeforeHud = draw;
draw = () => {
  drawBeforeHud();
  ctx.textAlign = 'center';
  drawScoreboard();
  if (timeLeft === MATCH_FRAMES && count > 0 && count < 180) {
    controlsCard(110, 'RED PLAYER', '#ff6b6b', ['A', 'D', 'W'], 'G');
    if (!onePlayer) controlsCard(W - 430, 'BLUE PLAYER', '#6bb8ff', ['←', '→', '↑'], 'L');
  }
};

// tick, tick, tick in the last 8 seconds
const updateBeforeTick = update;
update = () => {
  const before = timeLeft;
  updateBeforeTick();
  if (timeLeft !== before && timeLeft > 0 && timeLeft <= 480 && timeLeft % 60 === 0) {
    tone(1400, 900, 0.07, 0.18, 'square');
  }
};
