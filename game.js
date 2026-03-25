// ============================================================
// SECTION 1: CONSTANTS & CONFIG
// ============================================================
const W = 800, H = 600;
const PIXEL_SCALE = 3;
const GRID_SIZE = 32;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;
ctx.imageSmoothingEnabled = false;

// ============================================================
// SECTION 2: SPRITE DEFINITIONS
// ============================================================
// null = transparent, numbers index into palette
const SPRITES = {
  player: {
    palette: [null, '#00FF41', '#007A1F', '#FFFFFF', '#AAAAAA', '#FFD700'],
    frames: [
      // Frame 0: standing
      [
        [0,0,0,2,2,0,0,0],
        [0,0,2,3,3,2,0,0],
        [0,0,2,3,3,2,0,0],
        [0,2,1,1,1,1,2,0],
        [0,2,1,1,1,1,2,0],
        [0,2,1,4,4,1,2,0],
        [0,0,2,1,1,2,0,0],
        [0,2,0,1,1,0,2,0],
      ],
      // Frame 1: walking
      [
        [0,0,0,2,2,0,0,0],
        [0,0,2,3,3,2,0,0],
        [0,0,2,3,3,2,0,0],
        [0,2,1,1,1,1,2,0],
        [0,2,1,1,1,1,2,0],
        [2,1,4,4,1,0,2,0],
        [0,2,1,1,2,0,0,0],
        [0,0,2,0,0,2,0,0],
      ]
    ]
  },
  gun: {
    palette: [null, '#888888', '#555555', '#FFD700'],
    frames: [[
      [0,1,1,2],
      [0,1,1,2],
    ]]
  },
  basic_enemy: {
    palette: [null, '#FF4444', '#991111', '#FF8888', '#FFFFFF'],
    frames: [
      [
        [0,1,1,1,1,0],
        [1,1,2,2,1,1],
        [1,2,4,4,2,1],
        [1,1,1,1,1,1],
        [0,1,3,3,1,0],
        [0,1,0,0,1,0],
      ],
      [
        [0,1,1,1,1,0],
        [1,1,2,2,1,1],
        [1,2,4,4,2,1],
        [1,1,1,1,1,1],
        [1,0,3,3,0,1],
        [0,0,1,1,0,0],
      ]
    ]
  },
  fast_enemy: {
    palette: [null, '#FF8800', '#994400', '#FFCC00', '#FFFFFF'],
    frames: [
      [
        [0,0,1,1,0,0],
        [0,1,3,3,1,0],
        [1,2,4,4,2,1],
        [1,1,1,1,1,1],
        [0,1,0,0,1,0],
        [0,1,0,0,1,0],
      ],
      [
        [0,0,1,1,0,0],
        [0,1,3,3,1,0],
        [1,2,4,4,2,1],
        [1,1,1,1,1,1],
        [0,0,1,1,0,0],
        [0,1,0,0,1,0],
      ]
    ]
  },
  tank_enemy: {
    palette: [null, '#8800FF', '#440088', '#CC66FF', '#FFFFFF', '#FF00FF'],
    frames: [
      [
        [0,2,2,2,2,2,2,0],
        [2,1,1,1,1,1,1,2],
        [2,1,3,4,4,3,1,2],
        [2,1,4,5,5,4,1,2],
        [2,1,4,5,5,4,1,2],
        [2,1,3,4,4,3,1,2],
        [2,1,1,1,1,1,1,2],
        [0,2,2,2,2,2,2,0],
      ],
      [
        [0,2,2,2,2,2,2,0],
        [2,1,1,1,1,1,1,2],
        [2,1,3,4,4,3,1,2],
        [2,1,5,4,4,5,1,2],
        [2,1,5,4,4,5,1,2],
        [2,1,3,4,4,3,1,2],
        [2,1,1,1,1,1,1,2],
        [0,2,2,2,2,2,2,0],
      ]
    ]
  },
  muzzle_flash: {
    palette: [null, '#FFFF00', '#FF8800', '#FFFFFF'],
    frames: [[
      [0,3,3,0],
      [3,1,2,3],
      [3,2,1,3],
      [0,3,3,0],
    ]]
  }
};

function drawSprite(ctx, sprite, frameIdx, x, y, angle) {
  const frame = sprite.frames[frameIdx % sprite.frames.length];
  const rows = frame.length;
  const cols = frame[0].length;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.translate(-cols * PIXEL_SCALE / 2, -rows * PIXEL_SCALE / 2);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = frame[r][c];
      if (idx === null || idx === 0) continue;
      ctx.fillStyle = sprite.palette[idx];
      ctx.fillRect(c * PIXEL_SCALE, r * PIXEL_SCALE, PIXEL_SCALE, PIXEL_SCALE);
    }
  }
  ctx.restore();
}

// ============================================================
// SECTION 3: INPUT SYSTEM
// ============================================================
const Input = {
  keys: {},
  mouse: { x: W/2, y: H/2, down: false, clicked: false },

  init() {
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = W / rect.width;
      const scaleY = H / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;
    });
    canvas.addEventListener('mousedown', e => {
      this.mouse.down = true;
      this.mouse.clicked = true;
    });
    canvas.addEventListener('mouseup', () => { this.mouse.down = false; });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  },

  clearFrame() {
    this.mouse.clicked = false;
  }
};

// ============================================================
// SECTION 4: ENTITY BASE CLASS
// ============================================================
class Entity {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.angle = 0;
    this.radius = 10;
    this.alive = true;
  }
  update(dt) {}
  render(ctx) {}
}

function circlesOverlap(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  const r = a.radius + b.radius;
  return dx * dx + dy * dy < r * r;
}

// ============================================================
// SECTION 5: PLAYER
// ============================================================
class Player extends Entity {
  constructor(x, y) {
    super(x, y);
    this.radius = 10;
    this.speed = 180;
    this.health = 100;
    this.maxHealth = 100;
    this.fireRate = 180; // ms between shots
    this.lastFired = 0;
    this.muzzleFlash = false;
    this.muzzleFlashTime = 0;
    this.animFrame = 0;
    this.animTimer = 0;
    this.animSpeed = 150; // ms
    this.moving = false;
    this.damageFlashTime = 0;
    this.invincibleTime = 0;
    this.dead = false;
  }

  update(dt) {
    let vx = 0, vy = 0;
    if (Input.keys['ArrowUp']    || Input.keys['KeyW']) vy -= 1;
    if (Input.keys['ArrowDown']  || Input.keys['KeyS']) vy += 1;
    if (Input.keys['ArrowLeft']  || Input.keys['KeyA']) vx -= 1;
    if (Input.keys['ArrowRight'] || Input.keys['KeyD']) vx += 1;

    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }

    this.x = Math.max(16, Math.min(W - 16, this.x + vx * this.speed * dt));
    this.y = Math.max(16, Math.min(H - 16, this.y + vy * this.speed * dt));
    this.moving = vx !== 0 || vy !== 0;

    this.angle = Math.atan2(Input.mouse.y - this.y, Input.mouse.x - this.x);

    // Animation
    this.animTimer += dt * 1000;
    if (this.moving && this.animTimer > this.animSpeed) {
      this.animFrame = (this.animFrame + 1) % 2;
      this.animTimer = 0;
    } else if (!this.moving) {
      this.animFrame = 0;
    }

    // Shooting
    const now = Date.now();
    if (Input.mouse.down && now - this.lastFired > this.fireRate) {
      this.shoot();
      this.lastFired = now;
    }

    if (now - this.muzzleFlashTime > 80) this.muzzleFlash = false;
    if (this.invincibleTime > 0) this.invincibleTime -= dt * 1000;
  }

  shoot() {
    const bx = this.x + Math.cos(this.angle) * 14;
    const by = this.y + Math.sin(this.angle) * 14;
    Game.bullets.push(new Bullet(bx, by, this.angle, 'player', 25));
    this.muzzleFlash = true;
    this.muzzleFlashTime = Date.now();
  }

  takeDamage(amount) {
    if (this.invincibleTime > 0) return;
    this.health -= amount;
    this.damageFlashTime = Date.now();
    this.invincibleTime = 400;
    if (this.health <= 0) {
      this.health = 0;
      this.dead = true;
      this.alive = false;
    }
  }

  render(ctx) {
    // Draw gun barrel
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = '#888888';
    ctx.fillRect(6, -2, 12, 4);
    ctx.fillStyle = '#555555';
    ctx.fillRect(14, -1, 6, 2);
    ctx.restore();

    // Draw player sprite
    drawSprite(ctx, SPRITES.player, this.animFrame, this.x, this.y, this.angle);

    // Muzzle flash
    if (this.muzzleFlash) {
      const fx = this.x + Math.cos(this.angle) * 20;
      const fy = this.y + Math.sin(this.angle) * 20;
      drawSprite(ctx, SPRITES.muzzle_flash, 0, fx, fy, this.angle);
    }
  }
}

// ============================================================
// SECTION 6: ENEMY TYPES
// ============================================================
class Enemy extends Entity {
  constructor(x, y, type) {
    super(x, y);
    this.type = type;
    this.animFrame = 0;
    this.animTimer = 0;
    this.dying = false;
    this.dyingTimer = 0;
    this.damageFlashTime = 0;
  }

  updateAnimation(dt, speed) {
    this.animTimer += dt * 1000;
    if (this.animTimer > speed) {
      this.animFrame = (this.animFrame + 1) % 2;
      this.animTimer = 0;
    }
  }

  die() {
    this.dying = true;
    this.dyingTimer = 400;
    Game.score += this.scoreValue;
    // Spawn blood particles
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 80;
      Game.particles.push(new Particle(this.x, this.y, Math.cos(a)*spd, Math.sin(a)*spd, '#FF2200', 'blood', 600 + Math.random()*400));
    }
  }

  takeDamage(amount) {
    if (this.dying) return;
    this.health -= amount;
    this.damageFlashTime = Date.now();
    if (this.health <= 0) {
      this.health = 0;
      this.die();
    }
  }
}

class BasicEnemy extends Enemy {
  constructor(x, y, level) {
    super(x, y, 'basic');
    const hpScale = 1 + (level - 1) * 0.15;
    const spdScale = 1 + (level - 1) * 0.08;
    this.health = Math.round(30 * hpScale);
    this.maxHealth = this.health;
    this.speed = 80 * spdScale;
    this.radius = 9;
    this.damage = 12;
    this.scoreValue = 100;
  }

  update(dt) {
    if (this.dying) {
      this.dyingTimer -= dt * 1000;
      if (this.dyingTimer <= 0) this.alive = false;
      return;
    }
    const p = Game.player;
    if (!p || !p.alive) return;
    const dx = p.x - this.x, dy = p.y - this.y;
    const dist = Math.sqrt(dx*dx + dy*dy) || 1;
    this.x += (dx/dist) * this.speed * dt;
    this.y += (dy/dist) * this.speed * dt;
    this.angle = Math.atan2(dy, dx);
    this.updateAnimation(dt, 200);
  }

  render(ctx) {
    const flash = Date.now() - this.damageFlashTime < 100;
    const alpha = this.dying ? Math.max(0, this.dyingTimer / 400) : 1;
    ctx.globalAlpha = alpha;
    if (flash) {
      ctx.globalCompositeOperation = 'lighter';
    }
    drawSprite(ctx, SPRITES.basic_enemy, this.animFrame, this.x, this.y, this.angle);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (!this.dying) this.renderHealthBar(ctx);
  }

  renderHealthBar(ctx) {
    if (this.health >= this.maxHealth) return;
    const bw = 24, bh = 3;
    const bx = this.x - bw/2, by = this.y - 18;
    ctx.fillStyle = '#330000';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#FF4444';
    ctx.fillRect(bx, by, bw * (this.health / this.maxHealth), bh);
  }
}

class FastEnemy extends Enemy {
  constructor(x, y, level) {
    super(x, y, 'fast');
    const hpScale = 1 + (level - 1) * 0.15;
    const spdScale = 1 + (level - 1) * 0.08;
    this.health = Math.round(15 * hpScale);
    this.maxHealth = this.health;
    this.speed = 150 * spdScale;
    this.radius = 7;
    this.damage = 8;
    this.scoreValue = 150;
    this.zigzagTimer = 0;
    this.zigzagDir = 1;
  }

  update(dt) {
    if (this.dying) {
      this.dyingTimer -= dt * 1000;
      if (this.dyingTimer <= 0) this.alive = false;
      return;
    }
    const p = Game.player;
    if (!p || !p.alive) return;
    const dx = p.x - this.x, dy = p.y - this.y;
    const dist = Math.sqrt(dx*dx + dy*dy) || 1;
    // Zigzag perpendicular component
    this.zigzagTimer += dt;
    const perpX = -dy/dist, perpY = dx/dist;
    const zigOffset = Math.sin(this.zigzagTimer * 4) * 0.5;
    this.x += ((dx/dist) + perpX * zigOffset) * this.speed * dt;
    this.y += ((dy/dist) + perpY * zigOffset) * this.speed * dt;
    this.angle = Math.atan2(dy, dx);
    this.updateAnimation(dt, 100);
  }

  render(ctx) {
    const flash = Date.now() - this.damageFlashTime < 100;
    const alpha = this.dying ? Math.max(0, this.dyingTimer / 400) : 1;
    ctx.globalAlpha = alpha;
    if (flash) ctx.globalCompositeOperation = 'lighter';
    drawSprite(ctx, SPRITES.fast_enemy, this.animFrame, this.x, this.y, this.angle);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (!this.dying) this.renderHealthBar(ctx);
  }

  renderHealthBar(ctx) {
    if (this.health >= this.maxHealth) return;
    const bw = 20, bh = 3;
    const bx = this.x - bw/2, by = this.y - 16;
    ctx.fillStyle = '#332200';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#FF8800';
    ctx.fillRect(bx, by, bw * (this.health / this.maxHealth), bh);
  }
}

class TankEnemy extends Enemy {
  constructor(x, y, level) {
    super(x, y, 'tank');
    const hpScale = 1 + (level - 1) * 0.15;
    const spdScale = 1 + (level - 1) * 0.08;
    this.health = Math.round(120 * hpScale);
    this.maxHealth = this.health;
    this.speed = 45 * spdScale;
    this.radius = 14;
    this.damage = 20;
    this.scoreValue = 300;
    this.chargeTimer = 0;
    this.charging = false;
    this.chargeDuration = 0;
  }

  update(dt) {
    if (this.dying) {
      this.dyingTimer -= dt * 1000;
      if (this.dyingTimer <= 0) this.alive = false;
      return;
    }
    const p = Game.player;
    if (!p || !p.alive) return;
    const dx = p.x - this.x, dy = p.y - this.y;
    const dist = Math.sqrt(dx*dx + dy*dy) || 1;
    this.angle = Math.atan2(dy, dx);

    if (this.charging) {
      this.chargeDuration -= dt * 1000;
      if (this.chargeDuration <= 0) {
        this.charging = false;
        this.chargeTimer = 0;
      }
    } else {
      this.chargeTimer += dt * 1000;
      if (this.chargeTimer > 2000) {
        this.charging = true;
        this.chargeDuration = 600;
      }
      this.x += (dx/dist) * this.speed * dt;
      this.y += (dy/dist) * this.speed * dt;
    }
    this.updateAnimation(dt, 300);
  }

  render(ctx) {
    const flash = Date.now() - this.damageFlashTime < 100;
    const alpha = this.dying ? Math.max(0, this.dyingTimer / 400) : 1;
    ctx.globalAlpha = alpha;
    if (flash) ctx.globalCompositeOperation = 'lighter';
    // Charge glow
    if (this.charging) {
      ctx.shadowColor = '#FF00FF';
      ctx.shadowBlur = 12;
    }
    drawSprite(ctx, SPRITES.tank_enemy, this.animFrame, this.x, this.y, this.angle);
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (!this.dying) this.renderHealthBar(ctx);
  }

  renderHealthBar(ctx) {
    if (this.health >= this.maxHealth) return;
    const bw = 30, bh = 4;
    const bx = this.x - bw/2, by = this.y - 22;
    ctx.fillStyle = '#110022';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#8800FF';
    ctx.fillRect(bx, by, bw * (this.health / this.maxHealth), bh);
  }
}

function spawnEnemy(type, level) {
  const edge = Math.floor(Math.random() * 4);
  let x, y;
  const margin = 20;
  if (edge === 0) { x = Math.random() * (W - 60) + 30; y = -margin; }
  else if (edge === 1) { x = W + margin; y = Math.random() * (H - 60) + 30; }
  else if (edge === 2) { x = Math.random() * (W - 60) + 30; y = H + margin; }
  else { x = -margin; y = Math.random() * (H - 60) + 30; }

  if (type === 'basic') return new BasicEnemy(x, y, level);
  if (type === 'fast')  return new FastEnemy(x, y, level);
  if (type === 'tank')  return new TankEnemy(x, y, level);
}

// ============================================================
// SECTION 7: BULLET & PARTICLE
// ============================================================
class Bullet extends Entity {
  constructor(x, y, angle, owner, damage) {
    super(x, y);
    this.vx = Math.cos(angle) * 520;
    this.vy = Math.sin(angle) * 520;
    this.owner = owner;
    this.damage = damage;
    this.radius = 4;
    this.trail = [];
  }

  update(dt) {
    this.trail.push({x: this.x, y: this.y});
    if (this.trail.length > 4) this.trail.shift();
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.alive = false;
  }

  render(ctx) {
    // Trail
    for (let i = 0; i < this.trail.length; i++) {
      const a = (i + 1) / (this.trail.length + 1) * 0.5;
      ctx.globalAlpha = a;
      ctx.fillStyle = this.owner === 'player' ? '#FFFF44' : '#FF4444';
      ctx.fillRect(this.trail[i].x - 1, this.trail[i].y - 1, 3, 3);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.owner === 'player' ? '#FFFF00' : '#FF2200';
    ctx.fillRect(this.x - 2, this.y - 2, 5, 5);
    // Glow dot
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(this.x - 1, this.y - 1, 2, 2);
  }
}

class Particle extends Entity {
  constructor(x, y, vx, vy, color, type, life) {
    super(x, y);
    this.vx = vx; this.vy = vy;
    this.color = color;
    this.type = type; // 'blood', 'spark', 'smoke'
    this.life = life;
    this.maxLife = life;
    this.size = type === 'spark' ? 2 : (type === 'blood' ? 3 : 4);
    this.radius = 0; // no collision
  }

  update(dt) {
    this.life -= dt * 1000;
    if (this.life <= 0) { this.alive = false; return; }
    this.vx *= 0.92;
    this.vy *= 0.92;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  render(ctx) {
    const alpha = this.life / this.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    const s = this.size * alpha;
    ctx.fillRect(this.x - s/2, this.y - s/2, s, s);
    ctx.globalAlpha = 1;
  }
}

function spawnSparks(x, y, angle) {
  for (let i = 0; i < 5; i++) {
    const a = angle + (Math.random() - 0.5) * 1.5;
    const spd = 60 + Math.random() * 120;
    Game.particles.push(new Particle(x, y, Math.cos(a)*spd, Math.sin(a)*spd, '#FFFF00', 'spark', 200 + Math.random()*200));
  }
}

// ============================================================
// SECTION 8: LEVEL / WAVE SYSTEM
// ============================================================
const LEVEL_DATA = [
  { // Level 1
    waves: [
      [{type:'basic', count:5, interval:1400}],
      [{type:'basic', count:8, interval:1200}],
    ]
  },
  { // Level 2
    waves: [
      [{type:'basic', count:5, interval:1200}, {type:'fast', count:3, interval:2000}],
      [{type:'basic', count:6, interval:1000}, {type:'fast', count:4, interval:1500}],
    ]
  },
  { // Level 3
    waves: [
      [{type:'basic', count:6, interval:1100}, {type:'fast', count:3, interval:1800}, {type:'tank', count:1, interval:5000}],
      [{type:'fast', count:5, interval:1200}, {type:'tank', count:2, interval:4000}],
      [{type:'basic', count:8, interval:900}, {type:'fast', count:4, interval:1400}, {type:'tank', count:1, interval:5000}],
    ]
  },
  { // Level 4
    waves: [
      [{type:'basic', count:8, interval:1000}, {type:'fast', count:5, interval:1400}, {type:'tank', count:2, interval:3500}],
      [{type:'fast', count:8, interval:1000}, {type:'tank', count:3, interval:3000}],
    ]
  },
  { // Level 5
    waves: [
      [{type:'basic', count:10, interval:900}, {type:'fast', count:6, interval:1200}, {type:'tank', count:2, interval:3000}],
      [{type:'fast', count:8, interval:900}, {type:'tank', count:3, interval:2500}],
      [{type:'basic', count:12, interval:800}, {type:'fast', count:6, interval:1000}, {type:'tank', count:3, interval:2500}],
    ]
  }
];

function getProceduralLevel(level) {
  const waveCount = 2 + Math.floor(level / 2);
  const waves = [];
  for (let w = 0; w < waveCount; w++) {
    const baseCount = 4 + level * 3;
    const tankCount = Math.floor(baseCount * Math.min(0.2, level * 0.03));
    const fastCount = Math.floor(baseCount * Math.min(0.35, level * 0.05));
    const basicCount = baseCount - tankCount - fastCount;
    const interval = Math.max(400, 1200 - level * 50);
    const streams = [];
    if (basicCount > 0) streams.push({type:'basic', count:basicCount, interval});
    if (fastCount > 0)  streams.push({type:'fast',  count:fastCount,  interval: Math.max(300, interval - 200)});
    if (tankCount > 0)  streams.push({type:'tank',  count:tankCount,  interval: interval * 2.5});
    waves.push(streams);
  }
  return { waves };
}

const WaveManager = {
  currentWave: 0,
  spawnStreams: [],  // [{type, remaining, interval, timer}]
  waveComplete: false,
  levelComplete: false,

  startLevel(level) {
    const levelDef = level <= LEVEL_DATA.length
      ? LEVEL_DATA[level - 1]
      : getProceduralLevel(level);
    this.allWaves = levelDef.waves;
    this.currentWave = 0;
    this.waveComplete = false;
    this.levelComplete = false;
    this.loadWave(0);
  },

  loadWave(waveIdx) {
    this.currentWave = waveIdx;
    this.waveComplete = false;
    this.spawnStreams = this.allWaves[waveIdx].map(s => ({
      type: s.type,
      remaining: s.count,
      interval: s.interval,
      timer: 0
    }));
  },

  update(dt) {
    if (this.waveComplete || this.levelComplete) return;

    let allStreamsEmpty = true;
    for (const stream of this.spawnStreams) {
      if (stream.remaining > 0) {
        allStreamsEmpty = false;
        stream.timer -= dt * 1000;
        if (stream.timer <= 0) {
          Game.enemies.push(spawnEnemy(stream.type, Game.level));
          stream.remaining--;
          stream.timer = stream.interval;
        }
      }
    }

    const enemiesAlive = Game.enemies.some(e => e.alive);
    if (allStreamsEmpty && !enemiesAlive) {
      // Wave done
      if (this.currentWave + 1 < this.allWaves.length) {
        this.loadWave(this.currentWave + 1);
      } else {
        this.levelComplete = true;
      }
    }
  },

  getWaveDisplay() {
    return `${this.currentWave + 1}/${this.allWaves ? this.allWaves.length : '?'}`;
  }
};

// ============================================================
// SECTION 9: GAME STATE MACHINE
// ============================================================
const Game = {
  state: 'MENU',
  level: 1,
  score: 0,
  highScore: parseInt(localStorage.getItem('deadzone_hs') || '0'),
  player: null,
  enemies: [],
  bullets: [],
  particles: [],
  levelCompleteTimer: 0,
  menuAnimTime: 0,

  transition(newState) {
    this.state = newState;
    if (newState === 'PLAYING') {
      this.enemies = [];
      this.bullets = [];
      this.particles = [];
      this.player = new Player(W/2, H/2);
      WaveManager.startLevel(this.level);
    }
    if (newState === 'LEVEL_COMPLETE') {
      this.levelCompleteTimer = 3000;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('deadzone_hs', this.highScore);
      }
    }
    if (newState === 'GAME_OVER') {
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('deadzone_hs', this.highScore);
      }
    }
    if (newState === 'MENU') {
      this.level = 1;
      this.score = 0;
      this.enemies = [];
      this.bullets = [];
      this.particles = [];
      this.player = null;
      this.menuAnimTime = 0;
    }
  },

  update(dt) {
    this.menuAnimTime += dt;

    if (this.state === 'MENU') {
      if (Input.mouse.clicked) {
        const btn = {x: W/2 - 80, y: H/2 + 40, w: 160, h: 44};
        if (Input.mouse.x >= btn.x && Input.mouse.x <= btn.x + btn.w &&
            Input.mouse.y >= btn.y && Input.mouse.y <= btn.y + btn.h) {
          this.transition('PLAYING');
        }
      }
      return;
    }

    if (this.state === 'LEVEL_COMPLETE') {
      this.levelCompleteTimer -= dt * 1000;
      if (this.levelCompleteTimer <= 0) {
        this.level++;
        this.transition('PLAYING');
      }
      if (Input.mouse.clicked) {
        const btn = {x: W/2 - 90, y: H/2 + 60, w: 180, h: 44};
        if (Input.mouse.x >= btn.x && Input.mouse.x <= btn.x + btn.w &&
            Input.mouse.y >= btn.y && Input.mouse.y <= btn.y + btn.h) {
          this.level++;
          this.transition('PLAYING');
        }
      }
      return;
    }

    if (this.state === 'GAME_OVER') {
      if (Input.mouse.clicked) {
        const retry = {x: W/2 - 90, y: H/2 + 40, w: 170, h: 44};
        const menu  = {x: W/2 - 90, y: H/2 + 100, w: 170, h: 44};
        if (Input.mouse.x >= retry.x && Input.mouse.x <= retry.x + retry.w &&
            Input.mouse.y >= retry.y && Input.mouse.y <= retry.y + retry.h) {
          this.score = 0;
          this.level = 1;
          this.transition('PLAYING');
        }
        if (Input.mouse.x >= menu.x && Input.mouse.x <= menu.x + menu.w &&
            Input.mouse.y >= menu.y && Input.mouse.y <= menu.y + menu.h) {
          this.transition('MENU');
        }
      }
      return;
    }

    // PLAYING
    WaveManager.update(dt);
    if (WaveManager.levelComplete) {
      this.transition('LEVEL_COMPLETE');
      return;
    }

    // Update player
    if (this.player && this.player.alive) {
      this.player.update(dt);
    } else if (this.player && !this.player.alive) {
      this.transition('GAME_OVER');
      return;
    }

    // Update enemies
    for (const e of this.enemies) e.update(dt);
    this.enemies = this.enemies.filter(e => e.alive);

    // Update bullets
    for (const b of this.bullets) b.update(dt);
    this.bullets = this.bullets.filter(b => b.alive);

    // Update particles
    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter(p => p.alive);

    // Collisions: player bullets vs enemies
    for (const b of this.bullets) {
      if (!b.alive || b.owner !== 'player') continue;
      for (const e of this.enemies) {
        if (!e.alive || e.dying) continue;
        if (circlesOverlap(b, e)) {
          b.alive = false;
          spawnSparks(b.x, b.y, Math.atan2(b.vy, b.vx));
          e.takeDamage(b.damage);
          break;
        }
      }
    }

    // Collisions: enemies vs player
    if (this.player && this.player.alive) {
      for (const e of this.enemies) {
        if (!e.alive || e.dying) continue;
        if (circlesOverlap(e, this.player)) {
          this.player.takeDamage(e.damage * dt);
        }
      }
    }
  },

  render() {
    // 1. Background + grid
    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#0D0D14';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += GRID_SIZE) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // 2. Arena border
    ctx.strokeStyle = '#00FF41';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    if (this.state === 'MENU') {
      this.renderMenu();
      return;
    }
    if (this.state === 'GAME_OVER') {
      this.renderGameOver();
      return;
    }

    // 3. Behind particles (blood)
    for (const p of this.particles) {
      if (p.type === 'blood') p.render(ctx);
    }

    // 4. Enemies
    for (const e of this.enemies) e.render(ctx);

    // 5. Player
    if (this.player && this.player.alive) this.player.render(ctx);

    // 6. Bullets
    for (const b of this.bullets) b.render(ctx);

    // 7. Above particles (sparks)
    for (const p of this.particles) {
      if (p.type !== 'blood') p.render(ctx);
    }

    // 8. HUD
    this.renderHUD();

    // 9. Damage flash
    if (this.player && Date.now() - this.player.damageFlashTime < 200) {
      const a = (200 - (Date.now() - this.player.damageFlashTime)) / 200 * 0.25;
      ctx.fillStyle = `rgba(255,0,0,${a})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 10. Level complete overlay
    if (this.state === 'LEVEL_COMPLETE') {
      this.renderLevelComplete();
    }

    // 11. Scanlines
    this.renderScanlines();
  },

  renderHUD() {
    const p = this.player;
    if (!p) return;

    // Health bar
    const bx = 16, by = H - 30, bw = 150, bh = 14;
    ctx.fillStyle = '#111';
    ctx.fillRect(bx, by, bw, bh);
    const hPct = p.health / p.maxHealth;
    const hColor = hPct > 0.5 ? '#00FF41' : (hPct > 0.25 ? '#FFAA00' : '#FF2200');
    ctx.fillStyle = hColor;
    ctx.fillRect(bx, by, bw * hPct, bh);
    ctx.strokeStyle = '#00FF41';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#00FF41';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`HP: ${p.health}/${p.maxHealth}`, bx + 4, by + 11);

    // Score
    ctx.fillStyle = '#00FF41';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`SCORE: ${this.score}`, W - 12, 22);
    ctx.textAlign = 'left';

    // Level + wave
    ctx.fillStyle = '#00FF41';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`LVL ${this.level}`, 12, 20);
    ctx.font = '11px monospace';
    ctx.fillText(`WAVE ${WaveManager.getWaveDisplay()}`, 12, 36);
  },

  renderMenu() {
    const t = this.menuAnimTime;

    // Title glow pulse
    const pulse = 0.7 + 0.3 * Math.sin(t * 2);
    ctx.shadowColor = '#00FF41';
    ctx.shadowBlur = 20 * pulse;
    ctx.fillStyle = '#00FF41';
    ctx.font = 'bold 72px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DEADZONE', W/2, H/2 - 80);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#888888';
    ctx.font = '16px monospace';
    ctx.fillText('A TOP-DOWN SURVIVAL SHOOTER', W/2, H/2 - 38);

    // Play button
    const btn = {x: W/2 - 80, y: H/2 + 40, w: 160, h: 44};
    const hover = Input.mouse.x >= btn.x && Input.mouse.x <= btn.x + btn.w &&
                  Input.mouse.y >= btn.y && Input.mouse.y <= btn.y + btn.h;
    ctx.fillStyle = hover ? '#00FF41' : '#003311';
    ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
    ctx.strokeStyle = '#00FF41';
    ctx.lineWidth = 2;
    ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
    ctx.fillStyle = hover ? '#000' : '#00FF41';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('PLAY', W/2, btn.y + 30);

    // Controls hint
    ctx.fillStyle = '#446644';
    ctx.font = '12px monospace';
    ctx.fillText('MOVE: ARROW KEYS / WASD    AIM & SHOOT: MOUSE', W/2, H - 30);

    // High score
    if (this.highScore > 0) {
      ctx.fillStyle = '#FFDD00';
      ctx.font = '14px monospace';
      ctx.fillText(`BEST: ${this.highScore}`, W/2, H/2 + 10);
    }

    ctx.textAlign = 'left';
    this.renderScanlines();
  },

  renderLevelComplete() {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#00FF41';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#00FF41';
    ctx.shadowBlur = 15;
    ctx.fillText('LEVEL CLEAR!', W/2, H/2 - 50);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FFDD00';
    ctx.font = '22px monospace';
    ctx.fillText(`SCORE: ${this.score}`, W/2, H/2 + 10);

    const secs = Math.ceil(this.levelCompleteTimer / 1000);
    ctx.fillStyle = '#888888';
    ctx.font = '14px monospace';
    ctx.fillText(`NEXT LEVEL IN ${secs}...`, W/2, H/2 + 40);

    const btn = {x: W/2 - 90, y: H/2 + 60, w: 180, h: 44};
    const hover = Input.mouse.x >= btn.x && Input.mouse.x <= btn.x + btn.w &&
                  Input.mouse.y >= btn.y && Input.mouse.y <= btn.y + btn.h;
    ctx.fillStyle = hover ? '#00FF41' : '#003311';
    ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
    ctx.strokeStyle = '#00FF41';
    ctx.lineWidth = 2;
    ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
    ctx.fillStyle = hover ? '#000' : '#00FF41';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('NEXT LEVEL', W/2, btn.y + 30);

    ctx.textAlign = 'left';
    this.renderScanlines();
  },

  renderGameOver() {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FF2200';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#FF2200';
    ctx.shadowBlur = 20;
    ctx.fillText('GAME OVER', W/2, H/2 - 70);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FFDD00';
    ctx.font = '22px monospace';
    ctx.fillText(`SCORE: ${this.score}`, W/2, H/2);

    ctx.fillStyle = '#888';
    ctx.font = '16px monospace';
    ctx.fillText(`BEST: ${this.highScore}`, W/2, H/2 + 28);

    // Retry button
    const retry = {x: W/2 - 90, y: H/2 + 50, w: 170, h: 44};
    const hoverR = Input.mouse.x >= retry.x && Input.mouse.x <= retry.x + retry.w &&
                   Input.mouse.y >= retry.y && Input.mouse.y <= retry.y + retry.h;
    ctx.fillStyle = hoverR ? '#FF2200' : '#330000';
    ctx.fillRect(retry.x, retry.y, retry.w, retry.h);
    ctx.strokeStyle = '#FF2200';
    ctx.lineWidth = 2;
    ctx.strokeRect(retry.x, retry.y, retry.w, retry.h);
    ctx.fillStyle = hoverR ? '#fff' : '#FF2200';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('RETRY', W/2, retry.y + 30);

    // Menu button
    const menu = {x: W/2 - 90, y: H/2 + 110, w: 170, h: 44};
    const hoverM = Input.mouse.x >= menu.x && Input.mouse.x <= menu.x + menu.w &&
                   Input.mouse.y >= menu.y && Input.mouse.y <= menu.y + menu.h;
    ctx.fillStyle = hoverM ? '#00FF41' : '#003311';
    ctx.fillRect(menu.x, menu.y, menu.w, menu.h);
    ctx.strokeStyle = '#00FF41';
    ctx.lineWidth = 2;
    ctx.strokeRect(menu.x, menu.y, menu.w, menu.h);
    ctx.fillStyle = hoverM ? '#000' : '#00FF41';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('MAIN MENU', W/2, menu.y + 30);

    ctx.textAlign = 'left';
    this.renderScanlines();
  },

  renderScanlines() {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 0; y < H; y += 2) {
      ctx.fillRect(0, y, W, 1);
    }
  }
};

// ============================================================
// SECTION 11: GAME LOOP
// ============================================================
Input.init();
Game.transition('MENU');

let lastTime = 0;
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;
  Game.update(dt);
  Game.render();
  Input.clearFrame();
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(t => { lastTime = t; requestAnimationFrame(gameLoop); });
