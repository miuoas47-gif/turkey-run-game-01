// Screenshot scenes: each one plays the real rules forward from a fresh
// world for a fixed number of steps, steered by a small autopilot that looks
// ahead for the nearest danger and jumps it. The same seed always gives the
// same frame, so the screenshots are true renders of the game itself.
import { GROUND_Y, SCREENS, STEP, TURKEY, VIEW } from './config.js';
import { EVENT_OVER, EVENT_ESCAPED } from './world.js';

const SAMPLE = 1 / 30;

/** The nearest ground obstacle or stuck knife ahead of the turkey, or null. */
function dangerAhead(state) {
  let nearest = null;
  for (const ob of state.obstacles) {
    if (ob.x + ob.width < TURKEY.x) continue;
    if (!nearest || ob.x < nearest.x) nearest = ob;
  }
  for (const knife of state.knives) {
    if (knife.x < TURKEY.x) continue;
    if (!knife.stuck && knife.y < 60) continue;
    if (!nearest || knife.x < nearest.x) nearest = { x: knife.x, y: knife.y, width: knife.width, kind: 'knife' };
  }
  return nearest;
}

/** Jump a fixed time before impact, so the timing holds at every speed (the
 *  pie rush included); spend the double jump only as a last resort on the
 *  way down; hop Biscuit when the dog closes in from behind. */
function autopilot(state) {
  const action = { jump: false, dash: false, hide: false, slide: false };
  const dog = state.dog;
  // Biscuit the dog: hop him late, so the jump is short. One floaty jump
  // clears him and any fence just ahead of him alike.
  if (dog.active && state.grounded && dog.x > TURKEY.x - 130 && dog.x < TURKEY.x + 30) {
    action.jump = true;
    return action;
  }
  const danger = dangerAhead(state);
  if (!danger) {
    if (state.farmerGap < 70) action.dash = true;
    return action;
  }
  const gap = danger.x - (TURKEY.x + TURKEY.width);
  if (state.grounded && gap < state.speed * 0.25) {
    action.jump = true;
    return action;
  }
  // The tall oven needs the double jump: spend it while still high over it.
  if (!state.grounded && danger.kind === 'oven' && gap < 120) action.jump = true;
  if (state.farmerGap < 70) action.dash = true;
  return action;
}

/** A careless pilot that never jumps: it is caught quickly, for the end shot. */
function carelessPilot() {
  return { jump: false, dash: false, hide: false, slide: false };
}

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'start') {
    for (let i = 0; i < 4 / STEP; i += 1) world.step(STEP, { jump: false, dash: false, hide: false, slide: false });
    return { screen: SCREENS.TITLE, best: 0 };
  }
  if (name === 'kitchen') {
    let guard = 0;
    let events = 0;
    while (state.distance < 1460 && guard < 60000 && !(events & (EVENT_OVER | EVENT_ESCAPED))) {
      events = world.step(STEP, autopilot(state));
      guard += 1;
    }
    for (let i = 0; i < 90 && !(events & (EVENT_OVER | EVENT_ESCAPED)); i += 1) {
      events = world.step(STEP, autopilot(state));
    }
    return { screen: state.over ? SCREENS.OVER : SCREENS.PLAY, best: Math.floor(state.score) };
  }
  if (name === 'end') {
    let events = 0;
    for (let i = 0; i < 600 / STEP && !(events & (EVENT_OVER | EVENT_ESCAPED)); i += 1) {
      events = world.step(STEP, carelessPilot());
    }
    return { screen: state.escaped ? SCREENS.ESCAPED : SCREENS.OVER, best: Math.floor(state.score) };
  }
  // 'play': a solid farmyard run.
  for (let i = 0; i < 17 / STEP; i += 1) {
    if (world.step(STEP, autopilot(state)) & EVENT_OVER) break;
  }
  return { screen: state.over ? SCREENS.OVER : SCREENS.PLAY, best: Math.floor(state.score) };
}

export function shotNames() {
  return ['start', 'play', 'kitchen', 'end'];
}
