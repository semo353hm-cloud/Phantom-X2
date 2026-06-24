import { GAME_CONFIG, CAR_TYPES, WEAPONS, PARTICLE_CONFIG } from './config.js';

// ===== CANVAS SETUP =====
export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

export const minimapCanvas = document.getElementById('minimap');
export const minimapCtx = minimapCanvas? minimapCanvas.getContext('2d') : null;

// ===== GAME STATE =====
export let localPlayer = {
  id: null, x: 500, y: 500, rot: 0, vx: 0, vy: 0,
  car: 'phantom', team: 0, isHost: false, cloaked: false,
  health: 100, maxHealth: 100, armor: 0.8,
  weapon: 'primary', ammo: 30, maxAmmo: 30,
  kills: 0, deaths: 0, ping: 0,
  lastShot: 0, reloadStart: 0, isReloading: false
};

export let players = {};
export let bullets = [];
export let particles = [];
export let keys = {};
export let mouse = { x: 0, y: 0, down: false };
export let camera = { x: 0, y: 0, shake: 0, zoom: 1 };
export let lastEvent = null;

// ===== PHYSICS =====
export function updatePlayer() {
  const carData = CAR_TYPES[localPlayer.car];
  const speed = localPlayer.cloaked? GAME_CONFIG.CLOAK_SPEED : carData.speed;
  const accel = carData.accel;
  const turnSpeed = carData.turn;

  // Movement
  if(keys[defaultSettings.controls.forward]) {
    localPlayer.vx += Math.cos(localPlayer.rot) * accel;
    localPlayer.vy += Math.sin(localPlayer.rot) * accel;
  }
  if(keys[defaultSettings.controls.back]) {
    localPlayer.vx -= Math.cos(localPlayer.rot) * accel * 0.5;
    localPlayer.vy -= Math.sin(localPlayer.rot) * accel * 0.5;
  }
  if(keys[defaultSettings.controls.left]) localPlayer.rot -= turnSpeed;
  if(keys[defaultSettings.controls.right]) localPlayer.rot += turnSpeed;

  // Apply velocity
  localPlayer.x += localPlayer.vx;
  localPlayer.y += localPlayer.vy;

  // Friction
  localPlayer.vx *= 0.92;
  localPlayer.vy *= 0.92;

  // Speed limit
  const currentSpeed = Math.sqrt(localPlayer.vx**2 + localPlayer.vy**2);
  if(currentSpeed > speed) {
    localPlayer.vx = (localPlayer.vx / currentSpeed) * speed;
    localPlayer.vy = (localPlayer.vy / currentSpeed) * speed;
  }

  // Map boundaries
  localPlayer.x = Math.max(30, Math.min(GAME_CONFIG.MAP_WIDTH - 30, localPlayer.x));
  localPlayer.y = Math.max(30, Math.min(GAME_CONFIG.MAP_HEIGHT - 30, localPlayer.y));

  // Camera follow
  camera.x += (localPlayer.x - canvas.width/2 - camera.x) * GAME_CONFIG.CAMERA_SMOOTH;
  camera.y += (localPlayer.y - canvas.height/2 - camera.y) * GAME_CONFIG.CAMERA_SMOOTH;

  // Camera shake
  if(camera.shake > 0) {
    camera.shake *= 0.9;
    camera.x += (Math.random() - 0.5) * camera.shake;
    camera.y += (Math.random() - 0.5) * camera.shake;
  }

  // Reload
  if(localPlayer.isReloading && Date.now() - localPlayer.reloadStart > WEAPONS[localPlayer.weapon].reload) {
    localPlayer.ammo = localPlayer.maxAmmo;
    localPlayer.isReloading = false;
  }
}

// ===== SHOOTING =====
export function shoot() {
  const weapon = WEAPONS[localPlayer.weapon];
  const now = Date.now();

  if(localPlayer.isReloading || localPlayer.ammo <= 0) return;
  if(now - localPlayer.lastShot < weapon.fireRate) return;

  localPlayer.lastShot = now;
  localPlayer.ammo--;

  if(weapon.pellets) {
    for(let i = 0; i < weapon.pellets; i++) {
      createBullet(localPlayer.rot + (Math.random() - 0.5) * 0.3);
    }
  } else {
    createBullet(localPlayer.rot);
  }

  addCameraShake(3);
  createParticles(localPlayer.x + Math.cos(localPlayer.rot) * 20, localPlayer.y + Math.sin(localPlayer.rot) * 20, 'spark');

  if(localPlayer.ammo <= 0) startReload();
}

function createBullet(angle) {
  bullets.push({
    x: localPlayer.x + Math.cos(angle) * 25,
    y: localPlayer.y + Math.sin(angle) * 25,
    vx: Math.cos(angle) * GAME_CONFIG.BULLET_SPEED,
    vy: Math.sin(angle) * GAME_CONFIG.BULLET_SPEED,
    damage: WEAPONS[localPlayer.weapon].damage,
    owner: localPlayer.id,
    life: 100
  });
}

export function startReload() {
  if(localPlayer.isReloading || localPlayer.ammo === localPlayer.maxAmmo) return;
  localPlayer.isReloading = true;
  localPlayer.reloadStart = Date.now();
}

// ===== BULLETS UPDATE =====
export function updateBullets() {
  bullets = bullets.filter(b => {
    b.x += b.vx;
    b.y += b.vy;
    b.life--;

    // Check collision with players
    Object.values(players).forEach(p => {
      if(p.id === b.owner) return;
      const dist = Math.sqrt((p.x - b.x)**2 + (p.y - b.y)**2);
      if(dist < 20) {
        damagePlayer(p.id, b.damage);
        createParticles(b.x, b.y, 'explosion');
        b.life = 0;
      }
    });

    return b.life > 0 && b.x > 0 && b.x < GAME_CONFIG.MAP_WIDTH && b.y > 0 && b.y < GAME_CONFIG.MAP_HEIGHT;
  });
}

// ===== PARTICLES =====
export function createParticles(x, y, type) {
  const config = PARTICLE_CONFIG[type];
  for(let i = 0; i < config.count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * config.speed;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: config.life,
      maxLife: config.life,
      size: config.size + Math.random() * 2,
      color: config.color,
      gravity: config.gravity
    });
  }
}

export function updateParticles() {
  particles = particles.filter(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.life -= 0.016;
    p.size *= 0.98;
    return p.life > 0;
  });
}

// ===== DAMAGE SYSTEM =====
export function damagePlayer(playerId, damage) {
  const p = getPlayerById(playerId);
  if(!p) return;

  const isHeadshot = Math.random() < 0.1;
  const isCrit = Math.random() < GAME_CONFIG.CRIT_CHANCE;

  let finalDamage = damage * (1 - p.armor);
  if(isHeadshot) finalDamage *= GAME_CONFIG.HEADSHOT_MULTIPLIER;
  if(isCrit) finalDamage *= 1.5;

  p.health -= finalDamage;
  addCameraShake(5);

  if(p.health <= 0) {
    p.deaths++;
    localPlayer.kills++;
    respawnPlayer(p);
  }
}

function respawnPlayer(p) {
  const spawn = MAPS.arena.spawnPoints[Math.floor(Math.random() * MAPS.arena.spawnPoints.length)];
  p.x = spawn[0];
  p.y = spawn[1];
  p.health = p.maxHealth;
  p.vx = 0;
  p.vy = 0;
}

// ===== RENDER =====
export function renderGame() {
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // Background
  ctx.fillStyle = '#000814';
  ctx.fillRect(camera.x, camera.y, canvas.width, canvas.height);

  // Grid
  ctx.strokeStyle = '#001122';
  ctx.lineWidth = 1;
  for(let i = 0; i < GAME_CONFIG.MAP_WIDTH; i += 100) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, GAME_CONFIG.MAP_HEIGHT);
    ctx.stroke();
  }
  for(let i = 0; i < GAME_CONFIG.MAP_HEIGHT; i += 100) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(GAME_CONFIG.MAP_WIDTH, i);
    ctx.stroke();
  }

  // Particles
  particles.forEach(p => {
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Bullets
  ctx.fillStyle = '#ff0';
  bullets.forEach(b => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Players
  Object.values(players).forEach(p => {
    if(p.id === localPlayer.id) return;
    drawCar(p, false);
  });

  // Local player
  drawCar(localPlayer, true);

  ctx.restore();
}

function drawCar(p, isLocal) {
  const carData = CAR_TYPES[p.car];

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.globalAlpha = p.cloaked? GAME_CONFIG.CLOAK_ALPHA : 1.0;

  // Shadow
  if(!p.cloaked) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(-18, -13, 36, 26);
  }

  // Body
  ctx.fillStyle = carData.color;
  if(isLocal) {
    ctx.shadowBlur = 25;
    ctx.shadowColor = carData.color;
  }
  ctx.fillRect(-20, -12, 40, 24);

  // Cockpit
  ctx.fillStyle = '#000';
  ctx.fillRect(-8, -8, 16, 16);

  // Health bar
  if(p.health < p.maxHealth) {
    ctx.fillStyle = '#f00';
    ctx.fillRect(-20, -20, 40, 3);
    ctx.fillStyle = '#0f0';
    ctx.fillRect(-20, -20, 40 * (p.health / p.maxHealth), 3);
  }

  // Cloak effect
  if(p.cloaked) {
    ctx.strokeStyle = carData.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(-22, -14, 44, 28);
    ctx.setLineDash([]);
  }

  ctx.restore();

  // Name tag
  if(!p.cloaked || isLocal) {
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(p.id? p.id.slice(0, 6) : 'Player', p.x, p.y - 30);
  }
}

// ===== MINIMAP =====
export function renderMinimap() {
  if(!minimapCtx) return;

  const size = 180;
  minimapCtx.fillStyle = '#000';
  minimapCtx.fillRect(0, 0, size, size);

  const scale = size / GAME_CONFIG.MAP_WIDTH;

  // Players dots
  Object.values(players).forEach(p => {
    minimapCtx.fillStyle = p.id === localPlayer.id? '#0ff' : (p.team === localPlayer.team? '#0f0' : '#f00');
    minimapCtx.beginPath();
    minimapCtx.arc(p.x * scale, p.y * scale, 3, 0, Math.PI * 2);
    minimapCtx.fill();
  });

  // Border
  minimapCtx.strokeStyle = '#0ff';
  minimapCtx.lineWidth = 2;
  minimapCtx.strokeRect(0, 0, size, size);
}

// ===== UTILS =====
export function addCameraShake(intensity) {
  if(defaultSettings.camera.shake) camera.shake = intensity;
}

export function getPlayerById(id) {
  return players[id] || (id === localPlayer.id? localPlayer : null);
}

export function setPlayers(newPlayers) {
  players = newPlayers;
}

export function setLastEvent(event) {
  lastEvent = event;
}

export function handleResize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

// ===== INPUT =====
export function setupInput(handlers) {
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    keys[key] = true;
    if(handlers.onKeyDown) handlers.onKeyDown(key, e);
  });

  window.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    keys[key] = false;
    if(handlers.onKeyUp) handlers.onKeyUp(key, e);
  });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mousedown', (e) => {
    mouse.down = true;
    if(handlers.onMouseDown) handlers.onMouseDown(e);
  });

  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  window.addEventListener('resize', handleResize);
}