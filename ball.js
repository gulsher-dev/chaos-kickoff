// A shiny 3D football with spin, shadow and a fire trail on hard shots
let trail = [], spin = 0;

drawBall = () => {
  const r = ball.r, x = ball.x, y = ball.y;
  const speed = Math.hypot(ball.vx, ball.vy);
  const moving = pause === 0 && timeLeft > 0 && timeLeft < MATCH_FRAMES;
  if (moving) spin += ball.vx / r * 0.8;

  // shadow gets smaller and lighter when the ball is high
  const near = Math.max(0.35, 1 - (GROUND - y) / 500);
  oval(ctx, x, GROUND, r * near * 1.1, 5 * near, 'rgba(0,0,0,' + 0.4 * near + ')');

  // fire trail when the ball flies fast
  if (moving && speed > 11) trail.push({ x, y }); else trail.shift();
  if (trail.length > 10) trail.shift();
  if (timeLeft === MATCH_FRAMES) trail = [];
  trail.forEach((t, i) => {
    const size = (i + 1) / trail.length;
    oval(ctx, t.x, t.y, r * size, r * size, 'rgba(255,' + Math.round(90 + 130 * size) + ',0,' + 0.55 * size + ')');
  });

  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.clip(); // keep the patches inside the ball

  ctx.rotate(spin);
  const patch = (px, py, size, turn) => {
    const points = [];
    for (let i = 0; i < 5; i++) {
      const a = turn + i * 1.2566;
      points.push(px + Math.cos(a) * size, py + Math.sin(a) * size);
    }
    shape(ctx, points, '#1b2340');
    return points;
  };
  const middle = patch(0, 0, r * 0.4, -1.5708);
  for (let i = 0; i < 5; i++) {
    const a = -1.5708 + i * 1.2566;
    line(ctx, [middle[i * 2], middle[i * 2 + 1], Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8], '#8a93a8', 1.5);
    patch(Math.cos(a) * r, Math.sin(a) * r, r * 0.34, a + Math.PI);
  }
  ctx.rotate(-spin); // the light stays still while the ball turns

  const light = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  light.addColorStop(0, 'rgba(255,255,255,0.55)');
  light.addColorStop(0.55, 'rgba(255,255,255,0)');
  light.addColorStop(1, 'rgba(0,0,40,0.45)');
  box(ctx, -r, -r, r * 2, r * 2, light);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0d1430';
  ctx.stroke();
  oval(ctx, x - r * 0.38, y - r * 0.45, r * 0.2, r * 0.13, 'rgba(255,255,255,0.9)'); // shine
};
