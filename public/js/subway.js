
// ─── Canvas Setup ────────────────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const sfxCvs = document.getElementById('speedFlash');
const sfxCtx = sfxCvs.getContext('2d');

// ─── Game State ───────────────────────────────────────────────────────────────
let selectedChar = null; // 'male' | 'female'
let gameOver = false;
let isCrashing = false;
let gameStarted = false;
let rafId = null;
let frames = 0;
let score = 0;
let gameSpeed = 0.009;
let screenShake = 0;
let cloudOffset = 0;
let bgOffset = 0;
let laneTarget = 0;
let laneActual = 0.0;  // smooth float
let speedLevel = 1;

// ─── Player ───────────────────────────────────────────────────────────────────
const player = {
  lane: 0, z: 0.9,
  jumpY: 0, dy: 0, isJumping: false,
  w: 54, h: 110,
  dashX: 0   // horizontal lerp visual offset
};

// ─── Perspective helpers ──────────────────────────────────────────────────────
const HORIZON_Y = 160;
const BASE_Y = 520;
const CW = canvas.width;   // 860
const CH = canvas.height;  // 520
const LANE_HOR = [-28, 0, 28];
const LANE_BASE = [-220, 0, 220];
const GRAVITY = 0.09;

function screenPos(lane, z, heightOff = 0) {
  const cx = CW / 2;
  const lx_hor = lane * 28;
  const lx_base = lane * 220;
  const lx = lx_hor + (lx_base - lx_hor) * z;
  const py = HORIZON_Y + (BASE_Y - HORIZON_Y) * Math.pow(z, 1.8);
  const sc = 0.3 + z * 0.7;
  return { x: cx + lx, y: py - heightOff * sc, scale: sc };
}

// ─── Pools ────────────────────────────────────────────────────────────────────
const obstacles = [], coins = [], particles = [], speedLines = [], signs = [];

// ─── Character Drawing ────────────────────────────────────────────────────────

function drawGoku(cx, cy, sc, fr, jumping) {
  const bob = jumping ? 0 : Math.sin(fr * 0.32) * 5 * sc;
  const tilt = jumping ? -0.18 : Math.sin(fr * 0.16) * 0.08;
  const legA = jumping ? 0.6 : Math.sin(fr * 0.32);   // leg swing angle

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);

  const w = 26 * sc, h = 80 * sc;

  // Shadow
  ctx.save();
  ctx.translate(0, h * 0.12 + bob);
  ctx.scale(1, 0.25);
  ctx.beginPath(); ctx.arc(0, 0, w * 1.1, 0, Math.PI * 2);
  const shG = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 1.1);
  shG.addColorStop(0, 'rgba(0,0,0,0.4)'); shG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shG; ctx.fill();
  ctx.restore();

  // === Legs (animated) ===
  const lW = w * 0.38, lH = h * 0.42;
  const lOff1 = Math.sin(fr * 0.32) * lH * 0.5;
  const lOff2 = -lOff1;
  // Left leg (orange)
  ctx.save();
  ctx.translate(-w * 0.22, -h * 0.05 + bob);
  ctx.rotate(legA * 0.4);
  ctx.fillStyle = '#e05000';
  roundRect(ctx, -lW / 2, 0, lW, lH, 5 * sc);
  ctx.fillStyle = '#111'; // shoe
  roundRect(ctx, -lW / 2, lH - 8 * sc, lW + 4 * sc, 8 * sc, 3 * sc);
  ctx.restore();
  // Right leg
  ctx.save();
  ctx.translate(w * 0.22, -h * 0.05 + bob);
  ctx.rotate(-legA * 0.4);
  ctx.fillStyle = '#e05000';
  roundRect(ctx, -lW / 2, 0, lW, lH, 5 * sc);
  ctx.fillStyle = '#111';
  roundRect(ctx, -lW / 2, lH - 8 * sc, lW + 4 * sc, 8 * sc, 3 * sc);
  ctx.restore();

  // === Torso – orange Gi ===
  const torsoH = h * 0.42;
  ctx.fillStyle = '#ff6000';
  roundRect(ctx, -w / 2, -h * 0.47 + bob, w, torsoH, 6 * sc);
  // Belt
  ctx.fillStyle = '#222';
  ctx.fillRect(-w / 2, -h * 0.08 + bob, w, 5 * sc);
  // Blue wristbands
  ctx.fillStyle = '#2266cc';
  ctx.fillRect(-w / 2 - 5 * sc, -h * 0.32 + bob, 8 * sc, 10 * sc);
  ctx.fillRect(w / 2 - 3 * sc, -h * 0.32 + bob, 8 * sc, 10 * sc);

  // === Arms (swing) ===
  const armSwing = jumping ? 0.5 : Math.sin(fr * 0.32 + Math.PI) * 0.5;
  // Left arm
  ctx.save();
  ctx.translate(-w / 2 - 4 * sc, -h * 0.42 + bob);
  ctx.rotate(-armSwing);
  ctx.fillStyle = '#ff6000';
  roundRect(ctx, -6 * sc, 0, 12 * sc, 30 * sc, 5 * sc);
  ctx.restore();
  // Right arm
  ctx.save();
  ctx.translate(w / 2 + 4 * sc, -h * 0.42 + bob);
  ctx.rotate(armSwing);
  ctx.fillStyle = '#ff6000';
  roundRect(ctx, -6 * sc, 0, 12 * sc, 30 * sc, 5 * sc);
  ctx.restore();

  // === Head ===
  const hR = w * 0.55;
  const headY = -h * 0.47 - hR * 1.6 + bob;
  ctx.fillStyle = '#ffe0b2';
  ctx.beginPath(); ctx.arc(0, headY, hR, 0, Math.PI * 2); ctx.fill();
  // Hair spikes (Goku)
  ctx.fillStyle = '#1a1a1a';
  const spikes = [[-hR * 0.5, -hR * 1.0, hR * 0.35, hR * 1.1, -0.5],
  [hR * 0.1, -hR * 1.2, hR * 0.3, hR * 1.3, 0.1],
  [hR * 0.55, -hR * 0.9, hR * 0.28, hR * 1.05, 0.55]];
  for (const [sx, sy, rr, rr2, rot] of spikes) {
    ctx.save(); ctx.translate(sx, headY + sy); ctx.rotate(rot);
    ctx.beginPath(); ctx.ellipse(0, 0, rr * sc, rr2 * sc, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Eyes
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-hR * 0.37, headY - hR * 0.05, hR * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hR * 0.37, headY - hR * 0.05, hR * 0.16, 0, Math.PI * 2); ctx.fill();
  // Determined brow
  ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5 * sc;
  ctx.beginPath(); ctx.moveTo(-hR * 0.55, headY - hR * 0.28); ctx.lineTo(-hR * 0.18, headY - hR * 0.18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hR * 0.55, headY - hR * 0.28); ctx.lineTo(hR * 0.18, headY - hR * 0.18); ctx.stroke();
  // Ki aura glow when jumping
  if (jumping) {
    const auraG = ctx.createRadialGradient(0, headY, 0, 0, headY, hR * 2.5);
    auraG.addColorStop(0, 'rgba(255,220,100,0.35)');
    auraG.addColorStop(1, 'rgba(255,220,100,0)');
    ctx.fillStyle = auraG;
    ctx.beginPath(); ctx.arc(0, headY, hR * 2.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

function drawBarbie(cx, cy, sc, fr, jumping) {
  const bob = jumping ? 0 : Math.sin(fr * 0.28) * 5 * sc;
  const tilt = jumping ? -0.12 : Math.sin(fr * 0.14) * 0.06;
  const legA = jumping ? 0.7 : Math.sin(fr * 0.28);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);

  const w = 22 * sc, h = 82 * sc;

  // Shadow
  ctx.save(); ctx.translate(0, h * 0.12 + bob); ctx.scale(1, 0.25);
  ctx.beginPath(); ctx.arc(0, 0, w * 1.2, 0, Math.PI * 2);
  const shG = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 1.2);
  shG.addColorStop(0, 'rgba(255,100,180,0.35)'); shG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shG; ctx.fill(); ctx.restore();

  // === Dress / Skirt ===
  ctx.fillStyle = '#ff4da6';
  // Skirt flare
  ctx.beginPath();
  ctx.moveTo(-w * 0.8, -h * 0.04 + bob);
  ctx.quadraticCurveTo(-w * 1.3, h * 0.16 + bob, -w * 0.2, h * 0.22 + bob);
  ctx.lineTo(w * 0.2, h * 0.22 + bob);
  ctx.quadraticCurveTo(w * 1.3, h * 0.16 + bob, w * 0.8, -h * 0.04 + bob);
  ctx.closePath(); ctx.fill();
  // Glitter shimmer
  if (frames % 4 === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let g = 0; g < 3; g++) {
      const gx = (Math.random() - 0.5) * w * 1.2, gy = -h * 0.04 + Math.random() * h * 0.26 + bob;
      ctx.beginPath(); ctx.arc(gx, gy, 1.5 * sc, 0, Math.PI * 2); ctx.fill();
    }
  }

  // === Legs ===
  const lW = w * 0.32, lH = h * 0.3;
  ctx.save(); ctx.translate(-w * 0.18, h * 0.14 + bob); ctx.rotate(legA * 0.3);
  ctx.fillStyle = '#ffe0b2'; roundRect(ctx, -lW / 2, 0, lW, lH, 4 * sc);
  ctx.fillStyle = '#cc2277'; roundRect(ctx, -lW / 2, lH - 8 * sc, lW + 3 * sc, 8 * sc, 3 * sc);
  ctx.restore();
  ctx.save(); ctx.translate(w * 0.18, h * 0.14 + bob); ctx.rotate(-legA * 0.3);
  ctx.fillStyle = '#ffe0b2'; roundRect(ctx, -lW / 2, 0, lW, lH, 4 * sc);
  ctx.fillStyle = '#cc2277'; roundRect(ctx, -lW / 2, lH - 8 * sc, lW + 3 * sc, 8 * sc, 3 * sc);
  ctx.restore();

  // === Torso ===
  ctx.fillStyle = '#ff69b4';
  roundRect(ctx, -w / 2, -h * 0.5 + bob, w, h * 0.46, 6 * sc);
  // Star decoration
  ctx.fillStyle = 'rgba(255,255,200,0.7)';
  ctx.font = `${10 * sc}px serif`; ctx.textAlign = 'center';
  ctx.fillText('★', 0, -h * 0.3 + bob);

  // === Arms ===
  const armSw = jumping ? -0.6 : Math.sin(fr * 0.28 + Math.PI) * 0.45;
  ctx.save(); ctx.translate(-w / 2 - 3 * sc, -h * 0.46 + bob); ctx.rotate(-armSw);
  ctx.fillStyle = '#ffe0b2'; roundRect(ctx, -5 * sc, 0, 10 * sc, 26 * sc, 4 * sc);
  // Handbag
  ctx.fillStyle = '#cc2277'; roundRect(ctx, -8 * sc, 18 * sc, 16 * sc, 12 * sc, 4 * sc);
  ctx.restore();
  ctx.save(); ctx.translate(w / 2 + 3 * sc, -h * 0.46 + bob); ctx.rotate(armSw);
  ctx.fillStyle = '#ffe0b2'; roundRect(ctx, -5 * sc, 0, 10 * sc, 26 * sc, 4 * sc);
  ctx.restore();

  // === Head ===
  const hR = w * 0.58;
  const headY = -h * 0.5 - hR * 1.5 + bob;
  ctx.fillStyle = '#ffe0b2';
  ctx.beginPath(); ctx.arc(0, headY, hR, 0, Math.PI * 2); ctx.fill();
  // Blonde hair  
  ctx.fillStyle = '#ffd700';
  ctx.beginPath(); ctx.arc(0, headY, hR * 1.05, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
  ctx.beginPath(); ctx.arc(0, headY - hR * 0.3, hR * 1.1, Math.PI, Math.PI * 2); ctx.fill();
  // Flowing hair sides
  ctx.fillStyle = '#ffcc00';
  ctx.beginPath(); ctx.moveTo(-hR, headY); ctx.quadraticCurveTo(-hR * 1.6, headY + hR * 1.2, -hR * 0.3, headY + hR * 1.8); ctx.lineTo(-hR * 0.1, headY + hR * 1.8); ctx.quadraticCurveTo(-hR * 0.8, headY + hR * 1.0, -hR * 0.6, headY); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hR, headY); ctx.quadraticCurveTo(hR * 1.6, headY + hR * 1.2, hR * 0.3, headY + hR * 1.8); ctx.lineTo(hR * 0.1, headY + hR * 1.8); ctx.quadraticCurveTo(hR * 0.8, headY + hR * 1.0, hR * 0.6, headY); ctx.closePath(); ctx.fill();
  // Pink headband
  ctx.fillStyle = '#ff1493';
  ctx.fillRect(-hR, headY - hR * 0.55, hR * 2, 5 * sc);
  // Eyes
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-hR * 0.32, headY - hR * 0.1, hR * 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hR * 0.32, headY - hR * 0.1, hR * 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-hR * 0.28, headY - hR * 0.14, hR * 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hR * 0.28, headY - hR * 0.14, hR * 0.05, 0, Math.PI * 2); ctx.fill();
  // Smile
  ctx.strokeStyle = '#aa2255'; ctx.lineWidth = 2 * sc;
  ctx.beginPath(); ctx.arc(0, headY + hR * 0.1, hR * 0.25, 0.2, Math.PI - 0.2); ctx.stroke();
  // Blush
  ctx.fillStyle = 'rgba(255,100,150,0.3)';
  ctx.beginPath(); ctx.ellipse(-hR * 0.5, headY + hR * 0.05, hR * 0.25, hR * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hR * 0.5, headY + hR * 0.05, hR * 0.25, hR * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  // Sparkle aura when jumping
  if (jumping) {
    const auraG = ctx.createRadialGradient(0, headY, 0, 0, headY, hR * 2.8);
    auraG.addColorStop(0, 'rgba(255,100,200,0.3)');
    auraG.addColorStop(1, 'rgba(255,100,200,0)');
    ctx.fillStyle = auraG;
    ctx.beginPath(); ctx.arc(0, headY, hR * 2.8, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
  c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
  c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r);
  c.closePath(); c.fill();
}

// ─── Preview Canvases ─────────────────────────────────────────────────────────
function drawPreviews() {
  const gCvs = document.getElementById('gokuPreview');
  const bCvs = document.getElementById('barbiePreview');
  if (!gCvs || !bCvs) return;

  const gCtx = gCvs.getContext('2d');
  const bCtx = bCvs.getContext('2d');

  // Goku preview
  const origCtx = ctx;
  // Temporarily redirect drawing to preview canvas
  drawOnCtx(gCtx, gCvs.width, gCvs.height, 'male');
  drawOnCtx(bCtx, bCvs.width, bCvs.height, 'female');
}

function drawOnCtx(c, cw, ch, type) {
  // Dark bg
  c.fillStyle = type === 'male' ? '#0d0527' : '#270520';
  c.fillRect(0, 0, cw, ch);
  // Subtle glow bg
  const bg = c.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, cw / 2);
  bg.addColorStop(0, type === 'male' ? 'rgba(255,140,0,0.15)' : 'rgba(255,100,180,0.15)');
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = bg; c.fillRect(0, 0, cw, ch);

  // Save global ctx and swap
  const _canvas = canvas, real = ctx;
  // We need to draw on c, so we do it directly
  const sc = 1.1;
  const cx = cw / 2, cy = ch * 0.72;

  if (type === 'male') {
    // Draw goku manually using c
    drawCharOnCtx(c, cx, cy, sc, 40, false, 'goku');
  } else {
    drawCharOnCtx(c, cx, cy, sc, 40, false, 'barbie');
  }
}

function drawCharOnCtx(c, cx, cy, sc, fr, jumping, who) {
  // We'll use the main draw functions but swap ctx temporarily
  const saved = ctx;
  // Since drawGoku/drawBarbie use the global ctx we patch it
  Object.defineProperty(window, '__previewCtx', { value: c, configurable: true, writable: true });

  // Actually let's just inline a simplified version for previews
  c.save();
  c.translate(cx, cy);

  if (who === 'goku') {
    const w = 24 * sc, h = 78 * sc;
    // legs
    c.fillStyle = '#e05000'; roundRectC(c, -w * 0.22, -h * 0.05, w * 0.35, h * 0.42, 4 * sc);
    c.fillStyle = '#111'; roundRectC(c, -w * 0.22, h * 0.36, w * 0.38, 8 * sc, 3 * sc);
    c.fillStyle = '#e05000'; roundRectC(c, w * 0.22 - w * 0.35 + w * 0.12, -h * 0.05, w * 0.35, h * 0.42, 4 * sc);
    c.fillStyle = '#111'; roundRectC(c, w * 0.22 - w * 0.35 + w * 0.12, h * 0.36, w * 0.38, 8 * sc, 3 * sc);
    // torso
    c.fillStyle = '#ff6000'; roundRectC(c, -w / 2, -h * 0.47, w, h * 0.42, 6 * sc);
    c.fillStyle = '#222'; c.fillRect(-w / 2, -h * 0.08, w, 4 * sc);
    // arms
    c.fillStyle = '#ff6000'; roundRectC(c, -w / 2 - 10 * sc, -h * 0.43, 10 * sc, 26 * sc, 4 * sc);
    c.fillStyle = '#ff6000'; roundRectC(c, w / 2, -h * 0.43, 10 * sc, 26 * sc, 4 * sc);
    // head
    const hR = w * 0.55, hy = -h * 0.47 - hR * 1.5;
    c.fillStyle = '#ffe0b2'; c.beginPath(); c.arc(0, hy, hR, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(0, hy - hR * 0.5, hR * 1.0, Math.PI, Math.PI * 2); c.fill();
    c.fillStyle = '#1a1a1a';
    for (let si = 0; si < 3; si++) {
      c.beginPath(); c.ellipse(-hR * 0.4 + si * hR * 0.4, hy - hR * 0.9, hR * 0.28 * sc, hR * 1.1 * sc, (-0.3 + si * 0.3), 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#222'; c.beginPath(); c.arc(-hR * 0.35, hy - hR * 0.05, hR * 0.15, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(hR * 0.35, hy - hR * 0.05, hR * 0.15, 0, Math.PI * 2); c.fill();
  } else {
    const w = 20 * sc, h = 80 * sc;
    // skirt
    c.fillStyle = '#ff4da6';
    c.beginPath(); c.moveTo(-w * 0.9, -h * 0.04); c.quadraticCurveTo(-w * 1.4, h * 0.14, -w * 0.2, h * 0.22); c.lineTo(w * 0.2, h * 0.22); c.quadraticCurveTo(w * 1.4, h * 0.14, w * 0.9, -h * 0.04); c.closePath(); c.fill();
    // legs
    c.fillStyle = '#ffe0b2'; roundRectC(c, -w * 0.22, h * 0.14, w * 0.3, h * 0.3, 3 * sc);
    c.fillStyle = '#cc2277'; roundRectC(c, -w * 0.22, h * 0.4, w * 0.33, 7 * sc, 3 * sc);
    c.fillStyle = '#ffe0b2'; roundRectC(c, w * 0.22 - w * 0.3, h * 0.14, w * 0.3, h * 0.3, 3 * sc);
    c.fillStyle = '#cc2277'; roundRectC(c, w * 0.22 - w * 0.3, h * 0.4, w * 0.33, 7 * sc, 3 * sc);
    // torso
    c.fillStyle = '#ff69b4'; roundRectC(c, -w / 2, -h * 0.5, w, h * 0.46, 6 * sc);
    // arms
    c.fillStyle = '#ffe0b2'; roundRectC(c, -w / 2 - 9 * sc, -h * 0.46, 9 * sc, 24 * sc, 4 * sc);
    c.fillStyle = '#ffe0b2'; roundRectC(c, w / 2, -h * 0.46, 9 * sc, 24 * sc, 4 * sc);
    // head
    const hR = w * 0.6, hy = -h * 0.5 - hR * 1.5;
    c.fillStyle = '#ffe0b2'; c.beginPath(); c.arc(0, hy, hR, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffd700'; c.beginPath(); c.arc(0, hy, hR * 1.05, Math.PI * 1.1, Math.PI * 1.9); c.fill();
    c.beginPath(); c.arc(0, hy - hR * 0.3, hR * 1.1, Math.PI, Math.PI * 2); c.fill();
    c.fillStyle = '#ff1493'; c.fillRect(-hR, hy - hR * 0.55, hR * 2, 4 * sc);
    c.fillStyle = '#222'; c.beginPath(); c.arc(-hR * 0.32, hy - hR * 0.1, hR * 0.14, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(hR * 0.32, hy - hR * 0.1, hR * 0.14, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#aa2255'; c.lineWidth = 2 * sc;
    c.beginPath(); c.arc(0, hy + hR * 0.12, hR * 0.24, 0.2, Math.PI - 0.2); c.stroke();
  }
  c.restore();
}

function roundRectC(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
  c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
  c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r);
  c.closePath(); c.fill();
}

// ─── Environment ─────────────────────────────────────────────────────────────
function drawEnvironment() {
  // === Sky gradient ===
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  sky.addColorStop(0, '#0a0020');
  sky.addColorStop(0.5, '#150040');
  sky.addColorStop(1, '#2a0060');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CW, HORIZON_Y);

  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let s = 0; s < 40; s++) {
    const sx = ((s * 173 + bgOffset * 0.3) % CW);
    const sy = (s * 47) % (HORIZON_Y - 10);
    const ss = (Math.sin(frames * 0.05 + s) * 0.5 + 1) * 1.5;
    ctx.beginPath(); ctx.arc(sx, sy, ss, 0, Math.PI * 2); ctx.fill();
  }

  // Moving sun/moon glow
  ctx.fillStyle = 'rgba(255,200,80,0.12)';
  ctx.beginPath(); ctx.arc(CW * 0.8, 40, 60, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,100,0.25)';
  ctx.beginPath(); ctx.arc(CW * 0.8, 40, 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath(); ctx.arc(CW * 0.8, 40, 18, 0, Math.PI * 2); ctx.fill();

  // Background buildings silhouette
  drawBuildings();

  // Clouds
  drawClouds();

  // Ground gradient
  const gnd = ctx.createLinearGradient(0, HORIZON_Y, 0, CH);
  gnd.addColorStop(0, '#1a1a3a');
  gnd.addColorStop(0.3, '#0f0f25');
  gnd.addColorStop(1, '#070718');
  ctx.fillStyle = gnd;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.lineTo(CW, HORIZON_Y);
  ctx.lineTo(CW, CH);
  ctx.lineTo(0, CH);
  ctx.fill();

  // === Main Track ===
  const cx2 = CW / 2;
  // Track base
  const trackGrad = ctx.createLinearGradient(cx2 - 220, 0, cx2 + 220, 0);
  trackGrad.addColorStop(0, '#1a1a40');
  trackGrad.addColorStop(0.3, '#2a2a60');
  trackGrad.addColorStop(0.5, '#3a3a80');
  trackGrad.addColorStop(0.7, '#2a2a60');
  trackGrad.addColorStop(1, '#1a1a40');
  ctx.fillStyle = trackGrad;
  ctx.beginPath();
  ctx.moveTo(cx2 - 28, HORIZON_Y);
  ctx.lineTo(cx2 + 28, HORIZON_Y);
  ctx.lineTo(cx2 + 300, CH);
  ctx.lineTo(cx2 - 300, CH);
  ctx.fill();

  // Track edge highlights
  ctx.strokeStyle = 'rgba(100,80,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx2 - 28, HORIZON_Y); ctx.lineTo(cx2 - 300, CH); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx2 + 28, HORIZON_Y); ctx.lineTo(cx2 + 300, CH); ctx.stroke();

  // Lane dividers (animated dashes)
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
  ctx.setLineDash([22, 14]);
  ctx.lineDashOffset = -(frames * 5) % 36;
  for (const l of [-0.5, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(cx2 + l * 38, HORIZON_Y);
    ctx.lineTo(cx2 + l * 280, CH);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Rail sleepers (horizontal planks)
  const numSleepers = 12;
  for (let i = 0; i < numSleepers; i++) {
    const t = ((i / numSleepers) + (frames * gameSpeed * 0.04)) % 1;
    const zt = Math.pow(t, 1.8);
    const sy2 = HORIZON_Y + (CH - HORIZON_Y) * zt;
    const sw = 60 + 460 * zt;
    const sh = 4 + 6 * zt;
    const alpha = 0.1 + 0.25 * t;
    ctx.fillStyle = `rgba(80,70,200,${alpha})`;
    ctx.fillRect(cx2 - sw / 2, sy2 - sh / 2, sw, sh);
  }

  // Neon side-glow on ground
  const glowL = ctx.createLinearGradient(cx2 - 300, CH, cx2 - 28, HORIZON_Y);
  glowL.addColorStop(0, 'rgba(100,80,255,0.15)'); glowL.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowL;
  ctx.beginPath(); ctx.moveTo(cx2 - 28, HORIZON_Y); ctx.lineTo(cx2 - 300, CH); ctx.lineTo(0, CH); ctx.lineTo(0, HORIZON_Y); ctx.fill();

  const glowR = ctx.createLinearGradient(cx2 + 300, CH, cx2 + 28, HORIZON_Y);
  glowR.addColorStop(0, 'rgba(100,80,255,0.15)'); glowR.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowR;
  ctx.beginPath(); ctx.moveTo(cx2 + 28, HORIZON_Y); ctx.lineTo(cx2 + 300, CH); ctx.lineTo(CW, CH); ctx.lineTo(CW, HORIZON_Y); ctx.fill();
}

function drawBuildings() {
  const buildingData = [
    { x: -320, w: 70, h: 110, c: '#120830' }, { x: -240, w: 50, h: 85, c: '#0d0522' },
    { x: -180, w: 90, h: 130, c: '#110730' }, { x: -80, w: 55, h: 95, c: '#0e0628' },
    { x: 270, w: 70, h: 110, c: '#120830' }, { x: 340, w: 50, h: 75, c: '#0d0522' },
    { x: 400, w: 90, h: 140, c: '#110730' }, { x: 500, w: 60, h: 100, c: '#0e0628' },
  ];
  for (const b of buildingData) {
    const bx = CW / 2 + b.x + (bgOffset * 0.15) % (CW + 200) - CW / 2;
    ctx.fillStyle = b.c;
    ctx.fillRect(bx, HORIZON_Y - b.h, b.w, b.h);
    // Windows
    ctx.fillStyle = 'rgba(255,220,100,0.4)';
    for (let wr = 0; wr < 3; wr++) for (let wc = 0; wc < 3; wc++) {
      if (Math.random() > 0.3) {
        ctx.fillRect(bx + 8 + wc * 18, HORIZON_Y - b.h + 12 + wr * 22, 10, 10);
      }
    }
    // Neon accent on roof
    ctx.strokeStyle = 'rgba(180,80,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, HORIZON_Y - b.h); ctx.lineTo(bx + b.w, HORIZON_Y - b.h); ctx.stroke();
  }
}

function drawClouds() {
  cloudOffset += 0.4 + gameSpeed * 10;
  if (cloudOffset > CW + 200) cloudOffset = 0;
  ctx.fillStyle = 'rgba(80,60,140,0.5)';
  const clouds = [
    { x: cloudOffset - 120, y: 30, r: [25, 35, 25] },
    { x: ((cloudOffset + CW * 0.55) % (CW + 200)) - 100, y: 55, r: [18, 26, 18] },
    { x: ((cloudOffset + CW * 0.3) % (CW + 200)) - 80, y: 20, r: [20, 30, 20] },
  ];
  for (const cl of clouds) {
    ctx.beginPath();
    ctx.arc(cl.x, cl.y, cl.r[0], 0, Math.PI * 2);
    ctx.arc(cl.x + 40, cl.y - 10, cl.r[1], 0, Math.PI * 2);
    ctx.arc(cl.x + 80, cl.y, cl.r[2], 0, Math.PI * 2);
    ctx.fill();
  }
}

// ─── Obstacles ────────────────────────────────────────────────────────────────
function drawObstacle(obs) {
  const pos = screenPos(obs.lane, obs.z);
  const w = pos.scale, s = pos.scale;

  if (obs.type === 'barrier') {
    // Red-yellow warning barrier
    const bw = 110 * s, bh = 55 * s;
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(pos.x - bw / 2, pos.y - bh, bw, bh);
    // Stripes
    ctx.fillStyle = '#ffcc00';
    for (let st = 0; st < 4; st++) {
      ctx.fillRect(pos.x - bw / 2 + st * (bw / 4), pos.y - bh, bw / 8, bh);
    }
    // Warning text
    ctx.fillStyle = '#fff'; ctx.font = `bold ${12 * s}px Outfit`;
    ctx.textAlign = 'center';
    ctx.fillText('⚠ STOP', pos.x, pos.y - bh * 0.4);
    // Glow
    ctx.shadowColor = '#ff3300'; ctx.shadowBlur = 20 * s;
    ctx.strokeStyle = '#ff6600'; ctx.lineWidth = 3 * s;
    ctx.strokeRect(pos.x - bw / 2, pos.y - bh, bw, bh);
    ctx.shadowBlur = 0;
  } else {
    // Train
    const tw = 130 * s, th = 170 * s;
    // Body
    const tg = ctx.createLinearGradient(pos.x - tw / 2, 0, pos.x + tw / 2, 0);
    tg.addColorStop(0, '#1a3a7a'); tg.addColorStop(0.5, '#2255bb'); tg.addColorStop(1, '#1a3a7a');
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.roundRect(pos.x - tw / 2, pos.y - th, tw, th, 10 * s); ctx.fill();
    // Windows
    ctx.fillStyle = 'rgba(200,240,255,0.7)';
    for (let wr = 0; wr < 3; wr++) {
      ctx.fillRect(pos.x - tw / 2 + 10 * s, pos.y - th + 15 * s + wr * 35 * s, tw - 20 * s, 22 * s);
    }
    // Headlight
    const hl = ctx.createRadialGradient(pos.x, pos.y - th + 8 * s, 0, pos.x, pos.y - th + 8 * s, 18 * s);
    hl.addColorStop(0, '#ffffaa'); hl.addColorStop(1, 'rgba(255,220,0,0)');
    ctx.fillStyle = hl;
    ctx.beginPath(); ctx.arc(pos.x, pos.y - th + 8 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
    // Wheels
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(pos.x - tw * 0.3, pos.y, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(pos.x + tw * 0.3, pos.y, 12 * s, 0, Math.PI * 2); ctx.fill();
    // Neon accent
    ctx.shadowColor = '#00aaff'; ctx.shadowBlur = 15 * s;
    ctx.strokeStyle = 'rgba(0,170,255,0.6)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.roundRect(pos.x - tw / 2, pos.y - th, tw, th, 10 * s); ctx.stroke();
    ctx.shadowBlur = 0;
  }
}

// ─── Coins ────────────────────────────────────────────────────────────────────
function drawCoin(c) {
  const pos = screenPos(c.lane, c.z, 25);
  const r = 18 * pos.scale;
  const pulse = 1 + Math.sin(frames * 0.2 + c.lane) * 0.12;

  ctx.save();
  // Outer glow
  ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 20 * pos.scale;
  // Coin body
  const cg = ctx.createRadialGradient(pos.x - r * 0.3, pos.y - r * 0.3, 0, pos.x, pos.y, r * pulse);
  cg.addColorStop(0, '#fff8a0'); cg.addColorStop(0.5, '#ffd700'); cg.addColorStop(1, '#b8860b');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(pos.x, pos.y, r * pulse, 0, Math.PI * 2); ctx.fill();
  // '$' symbol
  ctx.fillStyle = '#b8860b'; ctx.font = `bold ${r * 1.1}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('₿', pos.x, pos.y);
  ctx.shadowBlur = 0;
  ctx.restore();
}

// ─── Particles ────────────────────────────────────────────────────────────────
function spawnParticles(x, y, color, n = 18) {
  for (let i = 0; i < n; i++) {
    const angle = (Math.PI * 2 / n) * i + Math.random() * 0.5;
    const spd = 2 + Math.random() * 6;
    particles.push({
      x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd - 3,
      life: 1, color, size: 2 + Math.random() * 5, rot: Math.random() * Math.PI * 2
    });
  }
}

// ─── Speed Lines ─────────────────────────────────────────────────────────────
function spawnSpeedLine() {
  const side = Math.random() > 0.5 ? 1 : -1;
  speedLines.push({
    x: CW / 2 + side * (200 + Math.random() * 200),
    y: HORIZON_Y + Math.random() * (CH - HORIZON_Y) * 0.6,
    len: 40 + Math.random() * 120,
    alpha: 0.6 + Math.random() * 0.4,
    life: 1
  });
}

function drawSpeedLines() {
  if (frames % 2 === 0) spawnSpeedLine();
  for (let i = speedLines.length - 1; i >= 0; i--) {
    const sl = speedLines[i];
    sl.x += (sl.x > CW / 2 ? 1 : -1) * (8 + gameSpeed * 200);
    sl.y += gameSpeed * 50;
    sl.life -= 0.08;
    if (sl.life <= 0 || sl.x < 0 || sl.x > CW || sl.y > CH) { speedLines.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = sl.life * sl.alpha * 0.4;
    ctx.strokeStyle = selectedChar === 'male' ? 'rgba(255,180,50,0.8)' : 'rgba(255,100,200,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sl.x - (sl.x > CW / 2 ? 1 : -1) * sl.len, sl.y);
    ctx.lineTo(sl.x, sl.y);
    ctx.stroke();
    ctx.restore();
  }
}

// ─── Player Draw ─────────────────────────────────────────────────────────────
function drawPlayer() {
  // Smooth lane
  laneActual += (laneTarget - laneActual) * 0.18;
  const pos = screenPos(laneActual, player.z, player.jumpY);
  if (selectedChar === 'male') {
    drawGoku(pos.x, pos.y, pos.scale, frames, player.isJumping);
  } else {
    drawBarbie(pos.x, pos.y, pos.scale, frames, player.isJumping);
  }
}

// ─── Game Init ────────────────────────────────────────────────────────────────
function init() {
  obstacles.length = 0; coins.length = 0; particles.length = 0; speedLines.length = 0;
  score = 0; gameOver = false; isCrashing = false;
  frames = 0; gameSpeed = 0.009; screenShake = 0; bgOffset = 0;
  cloudOffset = 0; laneTarget = 0; laneActual = 0; speedLevel = 1;
  player.lane = 0; player.jumpY = 0; player.dy = 0; player.isJumping = false;
  document.getElementById('scoreDisplay').innerText = 0;
  document.getElementById('speedDisplay').innerText = '1x';
  document.getElementById('gameOverScreen').classList.add('hidden');
  const badge = document.getElementById('charBadge');
  badge.style.display = 'flex';
  badge.innerHTML = selectedChar === 'male' ? '⚡ Goku' : '💖 Barbie';
}

// ─── Main Loop ────────────────────────────────────────────────────────────────
function update() {
  if (gameOver) return;
  frames++;
  bgOffset += gameSpeed * 100;

  ctx.save();
  if (screenShake > 0) {
    ctx.translate((Math.random() - 0.5) * screenShake * 2, (Math.random() - 0.5) * screenShake * 2);
    screenShake--;
    if (screenShake <= 0 && isCrashing) { triggerGameOver(); ctx.restore(); return; }
  }

  ctx.clearRect(-50, -50, CW + 100, CH + 100);
  drawEnvironment();
  drawSpeedLines();

  // Jump physics
  if (player.isJumping) {
    player.dy -= GRAVITY;
    player.jumpY += player.dy;
    if (player.jumpY <= 0) {
      player.jumpY = 0; player.isJumping = false; player.dy = 0;
      spawnParticles(screenPos(player.lane, player.z).x, BASE_Y - 40,
        selectedChar === 'male' ? 'rgba(255,180,50,0.8)' : 'rgba(255,100,200,0.8)', 12);
    }
  }

  // Spawn objects
  if (!isCrashing && frames % 48 === 0) {
    const lane = Math.floor(Math.random() * 3) - 1;
    if (Math.random() > 0.38) {
      obstacles.push({ lane, z: 0.05, type: Math.random() > 0.5 ? 'barrier' : 'train' });
    } else {
      coins.push({ lane, z: 0.05 });
    }
  }

  // Signs on sides (ambient)
  if (frames % 120 === 0) {
    signs.push({ side: Math.random() > 0.5 ? 1 : -1, z: 0.05, text: ['🎂', '🎈', '⭐', '🎆'][Math.floor(Math.random() * 4)] });
  }

  // Coins
  if (!isCrashing) {
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i]; c.z += gameSpeed;
      if (c.z > 1.2) { coins.splice(i, 1); continue; }
      drawCoin(c);
      if (Math.abs(c.z - player.z) < 0.06 && c.lane === Math.round(laneActual) && player.jumpY < 60) {
        score += 10; document.getElementById('scoreDisplay').innerText = score;
        const pos2 = screenPos(c.lane, c.z, 25);
        spawnParticles(pos2.x, pos2.y, 'gold', 14);
        coins.splice(i, 1);
        SFX.collect();
        if (score % 100 === 0) { 
            gameSpeed += 0.001; 
            speedLevel++; 
            document.getElementById('speedDisplay').innerText = speedLevel + 'x';
            SFX.levelUp();
        }
      }
    }
  }

  // Obstacles
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    if (!isCrashing) obs.z += gameSpeed;
    if (obs.z > 1.2) { obstacles.splice(i, 1); continue; }
    drawObstacle(obs);
    if (!isCrashing && Math.abs(obs.z - player.z) < 0.05 && obs.lane === Math.round(laneActual) && player.jumpY < 55) {
      const p2 = screenPos(obs.lane, obs.z);
      crash(p2.x, p2.y - 50);
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.4; p.life -= 0.025;
    ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (!isCrashing) drawPlayer();
  ctx.restore();

  if (!gameOver) rafId = requestAnimationFrame(update);
}

function crash(hx, hy) {
  isCrashing = true; screenShake = 35;
  SFX.wrong();
  spawnParticles(hx, hy, '#ff4500', 25);
  spawnParticles(hx, hy, '#ffaa00', 20);
}

function triggerGameOver() {
  gameOver = true;
  SFX.gameOver();
  document.getElementById('gameOverScreen').classList.remove('hidden');
  document.getElementById('finalScore').innerText = score;
  document.getElementById('gameOverTitle').innerText =
    selectedChar === 'male' ? '💥 Goku Crashed!' : '💔 Barbie Crashed!';
}

// ─── Public API ───────────────────────────────────────────────────────────────
window.pickCharacter = function (gender) {
  selectedChar = gender;
  document.getElementById('charSelect').classList.add('hidden');
  gameStarted = true;
  SFX.ambient();
  init();
  rafId = requestAnimationFrame(update);
};

window.restartGame = function () {
  if (rafId) cancelAnimationFrame(rafId);
  init();
  rafId = requestAnimationFrame(update);
};

window.showCharSelect = function () {
  if (rafId) cancelAnimationFrame(rafId);
  gameOver = false; gameStarted = false;
  document.getElementById('gameOverScreen').classList.add('hidden');
  document.getElementById('charSelect').classList.remove('hidden');
  document.getElementById('charBadge').style.display = 'none';
  ctx.clearRect(0, 0, CW, CH);
};

// ─── Controls ─────────────────────────────────────────────────────────────────
window.addEventListener('keydown', e => {
  if (!gameStarted || gameOver || isCrashing) return;
  if (e.code === 'ArrowLeft' && laneTarget > -1) { laneTarget--; player.lane = laneTarget; }
  else if (e.code === 'ArrowRight' && laneTarget < 1) { laneTarget++; player.lane = laneTarget; }
  else if ((e.code === 'ArrowUp' || e.code === 'Space' || e.code === 'KeyW') && !player.isJumping) {
    player.isJumping = true; player.dy = 2.0;
    SFX.bounce();
  }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
});

let tSX = 0, tSY = 0;
canvas.addEventListener('touchstart', e => { tSX = e.changedTouches[0].screenX; tSY = e.changedTouches[0].screenY; }, { passive: true });
canvas.addEventListener('touchend', e => {
  if (!gameStarted || gameOver || isCrashing) return;
  const dx = e.changedTouches[0].screenX - tSX, dy = e.changedTouches[0].screenY - tSY;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 30 && laneTarget < 1) { laneTarget++; player.lane = laneTarget; }
    else if (dx < -30 && laneTarget > -1) { laneTarget--; player.lane = laneTarget; }
  } else if (dy < -30 && !player.isJumping) { player.isJumping = true; player.dy = 2.0; SFX.bounce(); }
}, { passive: true });

// ─── Draw previews once DOM is ready ─────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(drawPreviews, 50);
});
// Also call right away if DOM already loaded
if (document.readyState !== 'loading') setTimeout(drawPreviews, 50);
