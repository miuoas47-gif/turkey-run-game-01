// The simulation: Tilly the turkey's escape run. Fixed-step, fully seeded, so
// the same seed and the same inputs always play the same run. Holds the
// turkey, the chasing farmer, Biscuit the farm dog, the obstacles, pickups,
// haystack hide-spots and the three zones from farmyard to kitchen.
import {
  FARMER, GROUND_Y, OBSTACLES, PICKUPS, RUN, SCORES, STEP, TURKEY, VIEW, ZONES,
} from './config.js';
import { chance, makeRandom, pick, range } from './random.js';

export const EVENT_OVER = 1;
export const EVENT_ESCAPED = 2;
export const EVENT_HIT = 4;
export const EVENT_PICKUP = 8;
export const EVENT_ZONE = 16;
export const EVENT_SPOTTED = 32;
export const EVENT_DOG = 64;
export const EVENT_HIDE = 128;
export const EVENT_DASH = 256;
export const EVENT_JUMP = 512;
export const EVENT_NEAR_MISS = 1024;

const GROUND_PICKUPS = ['corn', 'corn', 'corn', 'feather', 'pie'];

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(seed) {
  const random = makeRandom(seed || 20261129);
  const state = {};
  let dogTimer = 14;
  let hayTimer = 9;
  let chefTimer = 7;
  let spawnGap = 380;
  let sinceSpawn = 0;
  let time = 0;

  function zoneFor(distance) {
    let zone = ZONES[0];
    for (const candidate of ZONES) {
      if (distance >= candidate.from) zone = candidate;
    }
    return zone;
  }

  function playerBox() {
    // A slightly forgiving hitbox: the turkey's drawn feathers are wider
    // than its body, so a grazing corner should not end the run.
    const height = state.sliding > 0 ? TURKEY.height * 0.55 : TURKEY.height;
    return {
      x: TURKEY.x + 7,
      y: state.playerY + (TURKEY.height - height) + 4,
      width: TURKEY.width - 14,
      height: height - 6,
    };
  }

  function spawnObstacle() {
    const zone = zoneFor(state.distance);
    const roll = random();
    let kind;
    if (zone.id === 'kitchen') {
      kind = roll < 0.24 ? 'oven' : roll < 0.44 ? 'pot' : roll < 0.62 ? 'rollingPin' : roll < 0.8 ? 'fence' : 'bale';
    } else if (zone.id === 'barn') {
      kind = roll < 0.3 ? 'fence' : roll < 0.55 ? 'bale' : roll < 0.75 ? 'pumpkin' : 'pot';
    } else {
      kind = roll < 0.36 ? 'fence' : roll < 0.66 ? 'bale' : 'pumpkin';
    }
    const def = OBSTACLES[kind];
    state.obstacles.push({
      kind, x: VIEW.width + 60, y: GROUND_Y - def.height, width: def.width, height: def.height, passed: false,
    });
    if (chance(random, zone.knifeChance)) {
      state.knives.push({
        kind: 'knife', x: VIEW.width + 140 + random() * 120, y: -90, width: 26, height: 78, vy: 60, passed: false, stuck: false, stickTimer: 0,
      });
    }
  }

  function spawnPickups() {
    const kind = pick(random, GROUND_PICKUPS);
    const high = chance(random, 0.4);
    const baseY = high ? GROUND_Y - 132 : GROUND_Y - 44;
    if (kind === 'corn') {
      for (let i = 0; i < 3; i += 1) {
        state.pickups.push({
          kind, x: VIEW.width + 60 + i * 44, y: baseY, width: PICKUPS.corn.width, height: PICKUPS.corn.height,
        });
      }
    } else {
      state.pickups.push({
        kind, x: VIEW.width + 60, y: baseY - 10, width: PICKUPS[kind].width, height: PICKUPS[kind].height,
      });
    }
    if (chance(random, 0.05)) {
      state.pickups.push({
        kind: 'acorn', x: VIEW.width + 260, y: GROUND_Y - 132, width: PICKUPS.acorn.width, height: PICKUPS.acorn.height,
      });
    }
  }

  function reset() {
    state.distance = 0;
    state.score = 0;
    state.lives = RUN.startLives;
    state.combo = 0;
    state.comboTimer = 0;
    state.bestCombo = 0;
    state.farmerGap = FARMER.startGap;
    state.spotted = false;
    state.zone = ZONES[0];
    state.zoneBanner = 0;
    state.playerY = GROUND_Y - TURKEY.height;
    state.playerVy = 0;
    state.grounded = true;
    state.jumpsUsed = 0;
    state.sliding = 0;
    state.dashing = 0;
    state.dashCooldown = 0;
    state.hidden = 0;
    state.shield = false;
    state.pieTimer = 0;
    state.invulnerable = 0;
    state.speed = RUN.baseSpeed;
    state.over = false;
    state.escaped = false;
    state.corn = 0;
    state.dodges = 0;
    state.nearMisses = 0;
    state.dog = { active: false, x: -200, y: GROUND_Y - 46, vy: 0, leaping: false };
    state.obstacles = [];
    state.knives = [];
    state.pickups = [];
    state.haystacks = [];
    state.flash = 0;
    state.shake = 0;
    dogTimer = 13;
    hayTimer = 8;
    chefTimer = 6;
    spawnGap = 380;
    sinceSpawn = 0;
    time = 0;
    spawnPickups();
  }

  function hitTurkey(events) {
    if (state.invulnerable > 0 || state.hidden > 0) return events;
    if (state.shield) {
      state.shield = false;
      state.invulnerable = 1.4;
      state.flash = 0.25;
      return events | EVENT_HIT;
    }
    state.lives -= 1;
    state.farmerGap -= RUN.stumbleFarmerGain;
    state.combo = 0;
    state.invulnerable = 1.4;
    state.flash = 0.35;
    state.shake = 0.4;
    state.speed = Math.max(RUN.baseSpeed, state.speed - 60);
    if (state.lives <= 0 || state.farmerGap <= FARMER.catchGap) {
      state.over = true;
      return events | EVENT_HIT | EVENT_OVER;
    }
    return events | EVENT_HIT;
  }

  function step(dt, action) {
    if (state.over || state.escaped) return 0;
    let events = 0;
    time += dt;
    const zone = zoneFor(state.distance);
    if (zone.id !== state.zone.id) {
      state.zone = zone;
      state.zoneBanner = 2.4;
      events |= EVENT_ZONE;
    }
    if (state.zoneBanner > 0) state.zoneBanner -= dt;
    if (state.flash > 0) state.flash -= dt;
    if (state.shake > 0) state.shake -= dt;
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.dashCooldown > 0) state.dashCooldown -= dt;
    if (state.pieTimer > 0) state.pieTimer -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }

    const targetSpeed = Math.min(
      RUN.maxSpeed,
      RUN.baseSpeed + state.distance * RUN.speedPerMetre + (state.pieTimer > 0 ? RUN.pieSpeedBonus : 0),
    );
    state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.8);

    // --- player actions ---
    if (action.hide && state.grounded && state.hidden <= 0) {
      const hay = state.haystacks.find((h) => TURKEY.x + TURKEY.width > h.x && TURKEY.x < h.x + h.width);
      if (hay) {
        state.hidden = TURKEY.hideTime;
        events |= EVENT_HIDE;
      }
    }
    if (state.hidden > 0) {
      state.hidden -= dt;
      state.farmerGap = Math.min(FARMER.startGap + 20, state.farmerGap + 42 * dt);
      if (action.jump) state.hidden = 0;
    } else if (action.jump && state.grounded) {
      state.playerVy = -TURKEY.jumpSpeed;
      state.grounded = false;
      state.jumpsUsed = 1;
      events |= EVENT_JUMP;
    } else if (action.jump && !state.grounded && state.jumpsUsed < 2) {
      state.playerVy = -TURKEY.doubleJumpSpeed;
      state.jumpsUsed = 2;
      events |= EVENT_JUMP;
    }
    if (action.slide && state.grounded && state.sliding <= 0) state.sliding = TURKEY.slideTime;
    if (state.sliding > 0) state.sliding -= dt;
    if (action.dash && state.dashCooldown <= 0 && state.dashing <= 0) {
      state.dashing = TURKEY.dashTime;
      state.dashCooldown = TURKEY.dashCooldown;
      state.farmerGap = Math.min(FARMER.startGap + 20, state.farmerGap + RUN.dashFarmerGain);
      events |= EVENT_DASH;
    }
    if (state.dashing > 0) state.dashing -= dt;

    // --- physics ---
    state.playerVy += TURKEY.gravity * dt;
    state.playerY += state.playerVy * dt;
    if (state.playerY >= GROUND_Y - TURKEY.height) {
      state.playerY = GROUND_Y - TURKEY.height;
      state.playerVy = 0;
      state.grounded = true;
      state.jumpsUsed = 0;
    }
    const scroll = (state.dashing > 0 ? TURKEY.dashSpeed : state.speed) * dt;
    state.distance += scroll / 50;
    state.score += scroll / 50 * SCORES.metre;
    sinceSpawn += scroll;

    // --- farmer: gains on every stumble, recovers while the turkey runs clean ---
    const wasSpotted = state.spotted;
    state.farmerGap += FARMER.recoverPerSecond * dt;
    state.farmerGap = Math.min(FARMER.startGap + 20, state.farmerGap);
    state.spotted = state.farmerGap < 110;
    if (state.spotted && !wasSpotted) events |= EVENT_SPOTTED;
    if (state.farmerGap <= FARMER.catchGap) {
      state.over = true;
      return events | EVENT_OVER;
    }
    if (state.distance >= RUN.escapeDistance) {
      state.escaped = true;
      return events | EVENT_ESCAPED;
    }

    // --- spawning ---
    if (sinceSpawn >= spawnGap) {
      sinceSpawn = 0;
      spawnGap = range(random, zone.spawnGap[0], zone.spawnGap[1]);
      spawnObstacle();
      if (chance(random, 0.55)) spawnPickups();
    }
    hayTimer -= dt;
    if (hayTimer <= 0) {
      hayTimer = 11 + random() * 7;
      state.haystacks.push({ x: VIEW.width + 60, width: 84, height: 62 });
    }
    dogTimer -= dt;
    if (dogTimer <= 0 && !state.dog.active) {
      dogTimer = zone.dogEvery + random() * 8;
      // Biscuit only runs in when the road ahead is clear: a dog and a bale
      // at once would be an unfair pair, and the turkey deserves a choice.
      const blocked = state.obstacles.some((ob) => ob.x > TURKEY.x && ob.x < TURKEY.x + 450);
      if (!blocked) {
        state.dog = { active: true, x: -90, y: GROUND_Y - 46, vy: 0, leaping: false };
        events |= EVENT_DOG;
      } else {
        dogTimer = 2;
      }
    }
    if (zone.id === 'kitchen') {
      chefTimer -= dt;
      if (chefTimer <= 0) {
        chefTimer = 7 + random() * 4;
        state.obstacles.push({
          kind: 'rollingPin', x: VIEW.width + 40, y: GROUND_Y - 96, width: 70, height: 26, passed: false, thrown: true,
        });
      }
    }

    // --- move the world left ---
    const move = (list) => {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        list[i].x -= scroll;
        if (list[i].x + list[i].width < -80) list.splice(i, 1);
      }
    };
    move(state.obstacles);
    move(state.pickups);
    move(state.haystacks);
    for (let i = state.knives.length - 1; i >= 0; i -= 1) {
      const knife = state.knives[i];
      if (knife.stuck) {
        knife.x -= scroll;
        knife.stickTimer -= dt;
        if (knife.stickTimer <= 0 || knife.x + knife.width < -40) state.knives.splice(i, 1);
        continue;
      }
      knife.x -= scroll * 0.6;
      knife.vy += 1500 * dt;
      knife.y += knife.vy * dt;
      if (knife.y >= GROUND_Y - knife.height) {
        // The knife sticks in the ground: a fair, jumpable hazard, then it fades.
        knife.y = GROUND_Y - knife.height;
        knife.stuck = true;
        knife.stickTimer = 1.2;
      }
      if (knife.y > GROUND_Y + 40) state.knives.splice(i, 1);
    }

    // --- Biscuit runs in from behind on the ground: jump over him, hide in
    // a haystack, or dash away. An airborne turkey is safe — he runs under. ---
    const dog = state.dog;
    if (dog.active) {
      dog.x += (state.speed + FARMER.dogLeapSpeed * 0.55) * dt;
      if (dog.x > VIEW.width + 120) dog.active = false;
    }

    // --- collisions ---
    const box = playerBox();
    const hidden = state.hidden > 0;
    for (let i = state.obstacles.length - 1; i >= 0; i -= 1) {
      const ob = state.obstacles[i];
      if (!ob.passed && ob.x + ob.width < TURKEY.x) {
        ob.passed = true;
        state.dodges += 1;
        state.score += SCORES.dodge;
        if (!state.grounded) {
          state.nearMisses += 1;
          state.score += SCORES.nearMiss;
          events |= EVENT_NEAR_MISS;
        }
      }
      if (!hidden && overlaps(box, ob)) {
        if (ob.kind === 'knife') continue;
        state.obstacles.splice(i, 1);
        events = hitTurkey(events);
        if (state.over) return events;
      }
    }
    for (let i = state.knives.length - 1; i >= 0; i -= 1) {
      const knife = state.knives[i];
      if (!hidden && overlaps(box, knife)) {
        state.knives.splice(i, 1);
        events = hitTurkey(events);
        if (state.over) return events;
      }
    }
    if (dog.active && !hidden) {
      const dogBox = { x: dog.x, y: dog.y, width: 64, height: 46 };
      if (overlaps(box, dogBox)) {
        dog.active = false;
        events = hitTurkey(events);
        if (state.over) return events;
      }
    }
    for (let i = state.pickups.length - 1; i >= 0; i -= 1) {
      const item = state.pickups[i];
      if (overlaps(box, item)) {
        state.pickups.splice(i, 1);
        state.combo = Math.min(RUN.comboMax, state.combo + 1);
        state.comboTimer = RUN.comboWindow;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        const mult = state.combo;
        if (item.kind === 'corn') {
          state.corn += 1;
          state.score += SCORES.corn * mult;
        } else if (item.kind === 'feather') {
          state.shield = true;
          state.score += SCORES.feather * mult;
        } else if (item.kind === 'pie') {
          state.pieTimer = 8;
          state.score += SCORES.pie * mult;
        } else if (item.kind === 'acorn') {
          state.lives = Math.min(RUN.maxLives, state.lives + 1);
          state.score += SCORES.acorn * mult;
        }
        events |= EVENT_PICKUP;
      }
    }
    return events;
  }

  reset();
  return {
    state,
    reset,
    step,
    playerBox,
    zoneFor,
    get time() {
      return time;
    },
  };
}
