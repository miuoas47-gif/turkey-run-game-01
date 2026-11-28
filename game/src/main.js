// Gobble Dash — wiring: the frame loop, screen flow, input mapping and
// sounds. Run with no arguments: open game/index.html in a desktop browser.
// ?shot=start|play|kitchen|end renders one deterministic screenshot scene.
import { GROUND_Y, SCREENS, STEP, TURKEY, VIEW } from './config.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import { createParticles } from './particles.js';
import { getButtons, render } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, EVENT_DASH, EVENT_DOG, EVENT_ESCAPED, EVENT_HIDE, EVENT_HIT, EVENT_JUMP, EVENT_OVER, EVENT_PICKUP, EVENT_SPOTTED, EVENT_ZONE } from './world.js';
import { makeRandom } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 20261129);
const world = createWorld(seed);
const particles = createParticles(makeRandom(seed + 7));
const sounds = createSoundBank();
const input = createInput(canvas);

let screen = SCREENS.TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem('gobble-dash-best') || 0);
} catch {
  best = 0;
}
let runPhase = 0;
let lastTime = performance.now();
let accumulator = 0;

function saveBest() {
  const score = Math.floor(world.state.score);
  if (score > best) {
    best = score;
    try {
      window.localStorage.setItem('gobble-dash-best', String(best));
    } catch {
      // Best score is a nicety; the game plays on without it.
    }
  }
}

function announce(text) {
  if (status) status.textContent = text;
}

function startRun() {
  world.reset();
  particles.clear();
  screen = SCREENS.PLAY;
  sounds.unlock();
  sounds.startMusic();
  sounds.gobble();
  announce('Running! Jump the fences, grab the corn, outrun Farmer Bram.');
}

function endRun(escaped) {
  saveBest();
  sounds.stopMusic();
  screen = escaped ? SCREENS.ESCAPED : SCREENS.OVER;
  if (escaped) {
    sounds.fanfare();
    announce(`Escaped! Score ${Math.floor(world.state.score)}.`);
  } else {
    sounds.caught();
    announce(`Caught by Farmer Bram. Score ${Math.floor(world.state.score)}. Press R to run again.`);
  }
}

function playEvents(events) {
  if (events & EVENT_JUMP) sounds.jump();
  if (events & EVENT_DASH) sounds.dash();
  if (events & EVENT_PICKUP) sounds.pickup(world.state.combo);
  if (events & EVENT_DOG) sounds.bark();
  if (events & EVENT_SPOTTED) sounds.spotted();
  if (events & EVENT_ZONE) sounds.gobble();
  if (events & EVENT_HIDE) sounds.gobble();
  if (events & EVENT_HIT) {
    sounds.thud();
    particles.burst('feather', TURKEY.x + 20, world.state.playerY + 20, 12);
  }
  if (events & EVENT_ESCAPED) endRun(true);
  else if (events & EVENT_OVER) endRun(false);
}

function tapButton(tap) {
  if (!tap) return null;
  for (const button of getButtons()) {
    const dx = tap.x - button.x;
    const dy = tap.y - button.y;
    if (dx * dx + dy * dy <= button.r * button.r) return button.id;
  }
  return null;
}

function tick(now) {
  const frame = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  accumulator += frame;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    stepGame();
  }
  runPhase += frame;
  particles.update(frame);
  particles.leaves(frame, VIEW.width);
  render(ctx, world, particles, screen, best, runPhase, now / 1000);
  if (screen === SCREENS.PLAY || screen === SCREENS.PAUSED) {
    window.requestAnimationFrame(tick);
  }
}

function stepGame() {
  const tap = input.pointerTap();
  const button = tapButton(tap);
  if (input.wasPressed('KeyM')) {
    const on = sounds.toggle();
    announce(on ? 'Sound on.' : 'Sound off.');
  }
  if (screen === SCREENS.TITLE) {
    if (input.wasPressed('Space', 'Enter', 'ArrowUp', 'Pointer') || tap) startRun();
    input.drain();
    return;
  }
  if (screen === SCREENS.OVER || screen === SCREENS.ESCAPED) {
    if (input.wasPressed('KeyR', 'Space', 'Enter', 'Pointer') || tap) startRun();
    input.drain();
    return;
  }
  if (input.wasPressed('KeyP')) {
    screen = screen === SCREENS.PAUSED ? SCREENS.PLAY : SCREENS.PAUSED;
    announce(screen === SCREENS.PAUSED ? 'Paused.' : 'Running!');
    input.drain();
    return;
  }
  if (screen === SCREENS.PAUSED) {
    input.drain();
    return;
  }
  const action = {
    jump: input.wasPressed('Space', 'ArrowUp', 'KeyW') || button === 'jump' || (tap && !button),
    dash: input.wasPressed('ShiftLeft', 'ShiftRight', 'KeyX') || button === 'dash',
    hide: input.wasPressed('ArrowDown', 'KeyS') || button === 'hide',
    slide: input.isDown('ArrowDown', 'KeyS'),
  };
  const events = world.step(STEP, action);
  playEvents(events);
  input.drain();
}

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function main() {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  window.addEventListener('resize', resize);
  resize();
  const shot = params.get('shot');
  if (shot) {
    // One deterministic frame for screenshots: no loop, no sound.
    const staged = stageShot(shot, world);
    screen = staged.screen;
    best = staged.best;
    particles.update(0.4);
    render(ctx, world, particles, screen, best, 1.2, 12);
    document.title = `Gobble Dash — ${shot}`;
    return;
  }
  announce('Gobble Dash. Press space to run from Farmer Bram.');
  render(ctx, world, particles, screen, best, 0, 0);
  window.requestAnimationFrame(tick);
}

main();
