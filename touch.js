// Touch buttons for phones and tablets. Laptops keep using the keyboard.
if (matchMedia('(pointer: coarse)').matches) {
  document.head.insertAdjacentHTML('beforeend', `<style>
    body { height:100vh; height:100dvh; overflow:hidden; touch-action:none;
           user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    .pad { position:fixed; bottom:1vh; width:13vh; height:13vh; max-width:11vw; max-height:11vw;
           border-radius:50%; border:2px solid #fff; color:#fff; font:bold 6vh Arial;
           display:flex; align-items:center; justify-content:center; opacity:0.6; touch-action:none; }
    #turn { position:fixed; inset:0; background:#14213d; color:#fff; font:bold 24px Arial;
            display:none; align-items:center; justify-content:center; text-align:center; z-index:5; }
    @media (orientation: portrait) { #turn { display:flex; } }
  </style>`);

  function addButton(label, key, color, side, place) {
    const b = document.createElement('div');
    b.className = 'pad';
    b.textContent = label;
    b.style.background = color;
    b.style[side] = 'calc(' + place + ' * min(14.5vh, 12vw) + 2vw)';
    const press = down => e => { e.preventDefault(); keys[key] = down; };
    b.addEventListener('pointerdown', press(true));
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, press(false));
    b.addEventListener('contextmenu', e => e.preventDefault());
    document.body.appendChild(b);
  }
  addButton('◀', p1.left, p1.color, 'left', 0);
  addButton('▶', p1.right, p1.color, 'left', 1);
  addButton('▲', p1.up, p1.color, 'left', 2);
  addButton('▲', p2.up, p2.color, 'right', 2);
  addButton('◀', p2.left, p2.color, 'right', 1);
  addButton('▶', p2.right, p2.color, 'right', 0);
    addButton('⚽', 'KeyG', p1.color, 'left', 3);
  addButton('⚽', 'KeyL', p2.color, 'right', 3);

  document.body.insertAdjacentHTML('beforeend', '<div id="turn">Turn your phone sideways ↻</div>');

  // go full screen on the first touch (not supported on every phone)
  addEventListener('pointerup', () => {
    const page = document.documentElement;
    if (!document.fullscreenElement && page.requestFullscreen) page.requestFullscreen().catch(() => {});
  });

  // pause while the phone is upright
  const oldUpdate = update;
  update = () => { if (!matchMedia('(orientation: portrait)').matches) oldUpdate(); };

  // hide the keyboard help on phones
  const write = ctx.fillText.bind(ctx);
    ctx.fillText = (text, x, y) => { if (!String(text).startsWith('Red:')) write(text, x, y); };
}
