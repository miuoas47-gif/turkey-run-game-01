// Lightweight particles: autumn leaves drifting, feather bursts, dust puffs
// on landing, and sparkle stars on pickups. Pure data, drawn by render.js.
export function createParticles(random) {
  const items = [];

  function spawn(kind, x, y, count, spread) {
    for (let i = 0; i < count; i += 1) {
      items.push({
        kind,
        x: x + (random() - 0.5) * (spread || 20),
        y: y + (random() - 0.5) * (spread || 10),
        vx: (random() - 0.5) * 160,
        vy: -40 - random() * 140,
        life: 0.5 + random() * 0.6,
        age: 0,
        size: 3 + random() * 5,
        spin: (random() - 0.5) * 9,
        angle: random() * Math.PI * 2,
        colour: kind === 'leaf'
          ? ['#d97b29', '#e8a13a', '#b8452a', '#e8c33a'][Math.floor(random() * 4)]
          : kind === 'feather' ? '#8a5a2b' : '#ffd94d',
      });
    }
  }

  return {
    burst(kind, x, y, count) {
      spawn(kind, x, y, count || 10, 24);
    },
    dust(x, y) {
      spawn('dust', x, y, 6, 30);
      for (let i = items.length - 6; i < items.length; i += 1) {
        items[i].vy = -10 - random() * 30;
        items[i].colour = '#cbb28a';
      }
    },
    leaves(dt, width) {
      if (random() < dt * 6) {
        items.push({
          kind: 'leaf',
          x: width + 10,
          y: 30 + random() * 160,
          vx: -40 - random() * 50,
          vy: 24 + random() * 30,
          life: 6,
          age: 0,
          size: 4 + random() * 5,
          spin: (random() - 0.5) * 4,
          angle: random() * Math.PI * 2,
          colour: ['#d97b29', '#e8a13a', '#b8452a'][Math.floor(random() * 3)],
        });
      }
    },
    update(dt) {
      for (let i = items.length - 1; i >= 0; i -= 1) {
        const p = items[i];
        p.age += dt;
        if (p.age >= p.life) {
          items.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.kind === 'leaf' ? 12 * dt : 260 * dt;
        p.angle += p.spin * dt;
      }
    },
    get items() {
      return items;
    },
    clear() {
      items.length = 0;
    },
  };
}
