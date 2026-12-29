// Start menu and computer opponent
let onePlayer = false, inMenu = true, think = 0, targetX = 740;

const menu = document.createElement('div');
menu.style.cssText = 'position:fixed; inset:0; z-index:3; display:flex; flex-direction:column;' +
  'align-items:center; justify-content:center; gap:16px; background:rgba(10,20,40,0.75);';
menu.innerHTML = '<div style="font:bold 42px Arial; color:#fff">CHAOS KICKOFF</div>';
document.body.appendChild(menu);

function menuButton(label, color, solo) {
  const b = document.createElement('button');
  b.textContent = label;
  b.style.cssText = 'font:bold 22px Arial; width:240px; padding:14px; border:3px solid #fff;' +
    'border-radius:40px; color:#fff; cursor:pointer; background:' + color;
  b.addEventListener('click', () => {
    onePlayer = solo;
    inMenu = false;
    menu.style.display = 'none';
    // hide the blue phone buttons when playing alone
    for (const pad of document.querySelectorAll('.pad')) {
      if (pad.style.right) pad.style.display = solo ? 'none' : 'flex';
    }
    for (const key of [p2.left, p2.right, p2.up, p2.kickKey]) keys[key] = false;
    b.blur();
    newMatch();
  });
  menu.appendChild(b);
}
menuButton('1 Player', '#e63946', true);
menuButton('2 Players', '#1d70d6', false);

const menuLink = document.createElement('button');
menuLink.textContent = 'Menu';
menuLink.style.cssText = 'position:fixed; left:50%; top:72%; transform:translate(-50%,-50%); z-index:4;' +
  'font:bold 18px Arial; padding:8px 28px; border:2px solid #fff; border-radius:30px;' +
  'background:#14213d; color:#fff; cursor:pointer; display:none;';
document.body.appendChild(menuLink);
menuLink.addEventListener('click', () => { inMenu = true; menu.style.display = 'flex'; });

function computerPlays() {
  // the computer only re-thinks a few times a second, so it can be beaten
  if (think-- <= 0) {
    think = 12;
    targetX = ball.x + 55 + (Math.random() * 60 - 30);
    if (ball.x < 300) targetX = 560; // wait in the middle when the ball is far away
  }
  keys[p2.left] = p2.x > targetX + 10;
  keys[p2.right] = p2.x < targetX - 10;

  const gap = p2.x - ball.x;
  keys[p2.up] = Math.abs(gap) < 90 && ball.y < p2.y - 40 && ball.y > 220;
  keys[p2.kickKey] = gap > 0 && gap < 90 && ball.y > p2.y - 10 && !keys[p2.kickKey];
}

const updateBeforeCpu = update;
update = () => {
  menuLink.style.display = !inMenu && timeLeft === 0 ? 'block' : 'none';
  if (inMenu) return;
  if (onePlayer && pause === 0 && timeLeft > 0) computerPlays();
  updateBeforeCpu();
};
