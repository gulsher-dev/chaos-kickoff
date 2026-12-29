// Kicking: S for red, Down arrow for blue
p1.kickKey = 'KeyS';
p2.kickKey = 'ArrowDown';

function handleKick(p) {
  if (p.kick > 0) p.kick--;
  // one press = one kick
  if (keys[p.kickKey] && !p.held) { p.kick = 14; p.hit = false; }
  p.held = keys[p.kickKey];

  const ahead = (ball.x - p.x) * p.face;
  const below = ball.y - p.y;
  if (p.kick > 4 && !p.hit && ahead > -10 && ahead < 95 && below > -10 && below < 70) {
    ball.vx = p.face * 14;
    ball.vy = -9;
    p.hit = true;
  }
}

const updateBeforeKick = update;
update = () => {
  if (pause === 0) { handleKick(p1); handleKick(p2); }
  updateBeforeKick();
};
