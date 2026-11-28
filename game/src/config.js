// Gobble Dash — tuning, zones and constants. One place for every number the
// rest of the game balances against, so difficulty and feel can be tuned here.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const STEP = 1 / 60;

export const TURKEY = {
  x: 170,
  width: 54,
  height: 52,
  gravity: 2200,
  jumpSpeed: 850,
  doubleJumpSpeed: 780,
  slideTime: 0.55,
  dashTime: 0.22,
  dashSpeed: 980,
  dashCooldown: 2.4,
  hideTime: 1.6,
};

export const RUN = {
  baseSpeed: 300,
  maxSpeed: 480,
  speedPerMetre: 0.09,
  pieSpeedBonus: 60,
  stumbleFarmerGain: 52,
  dashFarmerGain: 46,
  escapeDistance: 2000,
  startLives: 3,
  maxLives: 3,
  comboWindow: 3,
  comboMax: 5,
};

// The escape route: three stages that grow harder from farmyard to kitchen.
export const ZONES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    from: 0,
    skyTop: '#ffd98a',
    skyBottom: '#ffeec2',
    hill: '#c98f3d',
    hillFar: '#e0aa58',
    ground: '#a9712f',
    grass: '#7fae4a',
    spawnGap: [360, 500],
    knifeChance: 0.08,
    dogEvery: 34,
  },
  {
    id: 'barn',
    name: 'THE BARN & ORCHARD',
    from: 600,
    skyTop: '#f7b267',
    skyBottom: '#fde0a6',
    hill: '#a8642f',
    hillFar: '#c98a45',
    ground: '#8a5a26',
    grass: '#6d9a3e',
    spawnGap: [350, 480],
    knifeChance: 0.16,
    dogEvery: 24,
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    from: 1400,
    skyTop: '#e8956b',
    skyBottom: '#f9c784',
    hill: '#7a4a30',
    hillFar: '#96603c',
    ground: '#6e3f22',
    grass: '#8a6a3b',
    spawnGap: [340, 460],
    knifeChance: 0.3,
    dogEvery: 18,
  },
];

export const SCORES = {
  corn: 50,
  feather: 120,
  pie: 150,
  acorn: 200,
  nearMiss: 25,
  dodge: 10,
  metre: 1,
};

export const OBSTACLES = {
  fence: { width: 40, height: 44, jump: true },
  bale: { width: 50, height: 58, jump: true },
  pumpkin: { width: 44, height: 34, jump: true },
  pot: { width: 48, height: 40, jump: true },
  rollingPin: { width: 60, height: 26, jump: true },
  oven: { width: 84, height: 108, jump: true },
  knife: { width: 26, height: 78, jump: false },
};

export const PICKUPS = {
  corn: { width: 30, height: 34 },
  feather: { width: 34, height: 30 },
  pie: { width: 36, height: 26 },
  acorn: { width: 26, height: 28 },
};

export const FARMER = {
  width: 58,
  height: 92,
  startGap: 150,
  catchGap: 34,
  recoverPerSecond: 14,
  chasePerSecond: 6,
  dogLeapSpeed: 420,
};

export const SCREENS = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSED: 'paused',
  OVER: 'over',
  ESCAPED: 'escaped',
};
