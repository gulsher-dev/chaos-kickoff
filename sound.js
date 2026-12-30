// Sound effects made with code, so no sound files are needed
let audio = null, muted = false;

// browsers only allow sound after the player clicks, taps or presses a key
function startAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!audio) audio = new Audio();
  if (audio.state !== 'running') audio.resume();
}
for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, startAudio, true);

// plays a source and lets it die away; output is what gets connected to the speakers
function fade(source, volume, length, output = source) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
  output.connect(gain);
  gain.connect(audio.destination);
  source.start();
  source.stop(audio.currentTime + length);
}

function tone(from, to, length, volume, type) {
  if (!audio || muted) return;
  const o = audio.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, audio.currentTime);
  o.frequency.exponentialRampToValueAtTime(to, audio.currentTime + length);
  fade(o, volume, length);
}

function cheer() {
  if (!audio || muted) return;
  const buffer = audio.createBuffer(1, audio.sampleRate * 1.4, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = audio.createBufferSource();
  noise.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.frequency.value = 1200;
  noise.connect(filter);
    fade(noise, 0.3, 1.4, filter);
}

const whistle = () => tone(2300, 2100, 0.45, 0.15, 'square');

const updateBeforeSound = update;
update = () => {
  const before = { pause, timeLeft, vy: ball.vy, hit1: p1.hit, hit2: p2.hit };
  updateBeforeSound();
  if ((p1.hit && !before.hit1) || (p2.hit && !before.hit2)) tone(220, 60, 0.15, 0.5, 'triangle'); // kick
  else if (before.vy > 4 && ball.vy < 0) tone(160, 90, 0.08, 0.25, 'sine'); // bounce
  if (pause > 0 && before.pause === 0) cheer(); // goal
  if (timeLeft === MATCH_FRAMES - 1 && before.timeLeft === MATCH_FRAMES) whistle(); // start
  if (timeLeft === 0 && before.timeLeft > 0) { whistle(); setTimeout(whistle, 550); } // end
};

const soundButton = document.createElement('button');
soundButton.textContent = '🔊';
soundButton.style.cssText = 'position:fixed; top:8px; right:8px; z-index:4; font-size:22px;' +
  'width:44px; height:44px; border:2px solid #fff; border-radius:50%; background:#14213d; cursor:pointer;';
soundButton.addEventListener('click', () => {
  muted = !muted;
  soundButton.textContent = muted ? '🔇' : '🔊';
  if (audio) muted ? audio.suspend() : audio.resume();
  soundButton.blur();
});
document.body.appendChild(soundButton);
