// 60 second match, winner screen and Play again button
const MATCH_FRAMES = 60 * 60; // 60 frames make one second
let timeLeft = MATCH_FRAMES;

const again = document.createElement('button');
again.textContent = 'Play again';
again.style.cssText = 'position:fixed; left:50%; top:58%; transform:translate(-50%,-50%); z-index:4;' +
  'font:bold 24px Arial; padding:14px 34px; border:3px solid #fff; border-radius:40px;' +
  'background:#e63946; color:#fff; cursor:pointer; display:none;';
document.body.appendChild(again);

function newMatch() {
  p1.score = 0;
  p2.score = 0;
  p1.kick = 0;
  p2.kick = 0;
  timeLeft = MATCH_FRAMES;
  pause = 0;
  message = '';
  resetPositions();
  again.style.display = 'none';
  again.blur();
}
again.addEventListener('click', newMatch);
addEventListener('keydown', e => { if (e.code === 'Enter' && timeLeft === 0) newMatch(); });

const updateBeforeMatch = update;
update = () => {
  if (timeLeft === 0) return;
  // no counting while a phone is held upright
  if (matchMedia('(pointer: coarse) and (orientation: portrait)').matches) return;
  if (pause === 0) {
    timeLeft--;
    if (timeLeft === 0) { again.style.display = 'block'; return; }
  }
  updateBeforeMatch();
};

const drawBeforeMatch = draw;
draw = () => {
  drawBeforeMatch();
  ctx.textAlign = 'center';
  box(ctx, W / 2 - 40, 78, 80, 34, '#14213d');
  ctx.fillStyle = timeLeft <= 600 ? '#ff6b6b' : '#fff';
  ctx.font = 'bold 24px Arial';
  ctx.fillText(Math.ceil(timeLeft / 60), W / 2, 103);

  if (timeLeft === 0) {
    box(ctx, 0, 0, W, H, 'rgba(0,0,0,0.65)');
    let result = 'DRAW!';
    if (p1.score > p2.score) result = 'RED WINS!';
    if (p2.score > p1.score) result = 'BLUE WINS!';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 72px Arial';
    ctx.fillText(result, W / 2, 200);
    ctx.font = 'bold 40px Arial';
    ctx.fillText(p1.score + '  -  ' + p2.score, W / 2, 260);
  }
};
