// v2: lightweight particles — landing dust, jump puffs, corn sparkles, hit
// bursts and dash trails. Purely visual: they never touch the simulation,
// so a screenshot run and a live run render the same game state.
export function makeParticles() {
  const list = [];

  function add(x, y, vx, vy, life, size, color, gravity) {
    if (list.length > 220) list.shift();
    list.push({ x, y, vx, vy, life, maxLife: life, size, color, gravity: gravity || 0 });
  }

  return {
    get count() {
      return list.length;
    },
    // Dust kicked up when the turkey lands or pushes off the ground.
    dust(x, y, n) {
      for (let i = 0; i < n; i++) {
        add(x + (Math.random() - 0.5) * 30, y - 2, (Math.random() - 0.5) * 120, -20 - Math.random() * 60, 0.45, 3 + Math.random() * 3, '#c9a06a', 260);
      }
    },
    // A small feather puff for the double jump.
    puff(x, y) {
      for (let i = 0; i < 8; i++) {
        add(x + (Math.random() - 0.5) * 36, y + (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 60, 10 + Math.random() * 40, 0.5, 2 + Math.random() * 3, '#fff3d6', 60);
      }
    },
    // Golden sparkles for corn, brighter for golden corn.
    sparkle(x, y, gold) {
      const n = gold ? 14 : 7;
      for (let i = 0; i < n; i++) {
        add(
          x + (Math.random() - 0.5) * 26,
          y + (Math.random() - 0.5) * 26,
          (Math.random() - 0.5) * 90,
          -30 - Math.random() * 70,
          0.55,
          2 + Math.random() * 3,
          gold ? '#ffd43b' : '#ffe066',
          140,
        );
      }
    },
    // A red burst when the turkey takes a hit, a white one when the
    // feather shield absorbs it instead.
    burst(x, y, shield) {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const sp = 90 + Math.random() * 110;
        add(x, y, Math.cos(ang) * sp, Math.sin(ang) * sp - 40, 0.5, 3 + Math.random() * 3, shield ? '#e7f5ff' : '#fa5252', 320);
      }
    },
    // A streak left behind while dashing.
    trail(x, y) {
      add(x - 20 + (Math.random() - 0.5) * 10, y + (Math.random() - 0.5) * 34, -160, 0, 0.3, 4 + Math.random() * 3, '#ffa94d', 0);
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    },
    draw(ctx) {
      for (const p of list) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    },
    clear() {
      list.length = 0;
    },
  };
}
