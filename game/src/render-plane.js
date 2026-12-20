// render-plane.js — SAYAP SUBAK aircraft in true chase view (behind + above):
// narrow nose far toward the horizon, canopy mid-frame, wing roots mid-fuselage,
// big split-gate tail fin near the viewer at bottom-centre. The wings are stepped
// GREEN rice terraces descending outward: crop rows + seedling tufts dominate,
// water mirror only on the two inner steps, thick dark stone retaining walls
// between steps, huts and farmers living on the steps.

export function drawTerraceWingPlane(ctx, W, H, flight, scene, time, pilotColor) {
  const cx = W / 2 + flight.bank * 40;
  const cy = H * 0.594 - flight.pitch * 22 + Math.sin(time * 2.1) * 3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(flight.bank * 0.26);

  // Soft shadow on the golden field below.
  ctx.fillStyle = "rgba(0,24,10,0.38)";
  ctx.beginPath(); ctx.ellipse(18, 158, W * 0.30, 30, 0, 0, Math.PI * 2); ctx.fill();

  drawTerraceWing(ctx, -1, flight, scene, time);
  drawTerraceWing(ctx, 1, flight, scene, time);
  if (flight.raining) drawTrailingRain(ctx, time);
  drawFuselage(ctx, flight, scene, time, pilotColor);
  drawTail(ctx, scene);
  ctx.restore();
}

// Step colours: green crop dominates every step; only steps 0-1 carry water.
const STEP_GREENS = {
  cover: ["#4da653", "#5cb84a", "#79c93f", "#3e9e46", "#a4d84e"],
  storm: ["#3d7a4a", "#478a44", "#5da03e", "#357a3e", "#84b84a"],
  night: ["#1e5230", "#256636", "#2f7a34", "#1c5c30", "#4a7a2e"],
  menu: ["#4da653", "#5cb84a", "#79c93f", "#3e9e46", "#a4d84e"],
};

function drawTerraceWing(ctx, side, flight, scene, time) {
  const steps = 5;
  const rootX = side * 36, tipX = side * 454;
  const greens = STEP_GREENS[scene] || STEP_GREENS.cover;
  // Tip first so each higher inner step overlaps the riser below it.
  for (let i = steps - 1; i >= 0; i--) {
    const x0 = rootX + (tipX - rootX) * (i / steps);
    const x1 = rootX + (tipX - rootX) * ((i + 1) / steps);
    const frontY = -52 + i * 23;            // terraces step DOWN toward the tip
    const chord = 96 - i * 9;               // wing narrows toward the tip
    const backY = frontY + chord;
    const slope = 13;                       // sweep-back across one step

    // Thick dark stone retaining wall under the back (trailing) edge.
    ctx.fillStyle = scene === "night" ? "#1c130c" : "#2e2015";
    ctx.beginPath();
    ctx.moveTo(x0, backY - 2);
    ctx.lineTo(x1, backY + slope - 2);
    ctx.lineTo(x1, backY + slope + 21);
    ctx.lineTo(x0, backY + 21);
    ctx.closePath(); ctx.fill();
    // Stone blocks in the wall face.
    ctx.fillStyle = "rgba(214,178,128,0.5)";
    for (let sIdx = 0; sIdx < 5; sIdx++) {
      const sx = x0 + (x1 - x0) * (0.12 + sIdx * 0.19);
      ctx.fillRect(sx - 7, backY + 4 + sIdx * 2.6, 14, 6);
    }
    // Riser face at the outer edge: the visible "step down" to the next terrace.
    ctx.fillStyle = scene === "night" ? "#241a10" : "#3d2a18";
    ctx.beginPath();
    ctx.moveTo(x1, frontY + slope);
    ctx.lineTo(x1 + side * 11, frontY + slope + 9);
    ctx.lineTo(x1 + side * 11, backY + slope + 9);
    ctx.lineTo(x1, backY + slope);
    ctx.closePath(); ctx.fill();

    // Terrace surface: saturated green crop, lighter toward the front bund.
    const grad = ctx.createLinearGradient(x0, frontY, x0, backY);
    grad.addColorStop(0, greens[i]);
    grad.addColorStop(1, shade(greens[i], -34));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0 - side * 8, frontY);
    ctx.lineTo(x1 + side * 14, frontY + slope);
    ctx.lineTo(x1, backY + slope);
    ctx.lineTo(x0, backY);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(14,44,18,0.95)";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Water mirror ONLY on the two inner (upper) steps, and never wall-to-wall:
    // green bunds frame it, seedlings poke through, so it reads as flooded sawah.
    if (i === 0 || i === 1) {
      const inset = i === 0 ? 0.16 : 0.30;
      const wx0 = x0 + (x1 - x0) * inset, wx1 = x1 - (x1 - x0) * 0.10;
      const wGrad = ctx.createLinearGradient(wx0, frontY, wx0, backY);
      wGrad.addColorStop(0, scene === "night" ? "#2a7ab8" : "#9feaff");
      wGrad.addColorStop(0.6, scene === "night" ? "#175a8e" : "#35b6dd");
      wGrad.addColorStop(1, scene === "night" ? "#0e4066" : "#1a86b8");
      ctx.fillStyle = wGrad;
      ctx.beginPath();
      ctx.moveTo(wx0, frontY + 20);
      ctx.lineTo(wx1, frontY + slope + 20);
      ctx.lineTo(wx1, backY + slope - 16);
      ctx.lineTo(wx0, backY - 16);
      ctx.closePath(); ctx.fill();
      // Sun glint streak on the mirror.
      ctx.fillStyle = "rgba(255,246,210,0.55)";
      ctx.beginPath();
      const gx = wx0 + (wx1 - wx0) * 0.5;
      ctx.moveTo(gx, frontY + 24);
      ctx.lineTo(gx + side * 20, frontY + slope + 26);
      ctx.lineTo(gx + side * 6, backY - 20);
      ctx.lineTo(gx - side * 12, backY - 24);
      ctx.closePath(); ctx.fill();
    }

    // Bright green front bund (the grassy lip of each terrace).
    ctx.fillStyle = scene === "night" ? "#2c7a3a" : "#8fe06a";
    ctx.beginPath();
    ctx.moveTo(x0 - side * 8, frontY);
    ctx.lineTo(x1 + side * 14, frontY + slope);
    ctx.lineTo(x1 + side * 10, frontY + slope + 15);
    ctx.lineTo(x0 - side * 4, frontY + 15);
    ctx.closePath(); ctx.fill();

    // Contour crop rows + seedling tufts across the whole step.
    drawSeedlings(ctx, x0, x1, frontY, backY, slope, side, scene, i);

    if (i === 2) drawWingFarmer(ctx, (x0 + x1) / 2, frontY + chord * 0.55, 1.25, time);
    if (i === 4) drawWingFarmer(ctx, (x0 + x1) / 2, frontY + chord * 0.5, 0.85, time + 2);
    if (i === 3) drawWingHut(ctx, (x0 + x1) / 2, frontY + 30, side);
    if (i === 1) drawWingPalm(ctx, x0 + (x1 - x0) * 0.22, frontY + 26, side, time);
  }

  // Irrigation channel stepping down the front bunds, root to tip.
  ctx.strokeStyle = "rgba(140,230,255,0.95)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < steps; i++) {
    const x0 = rootX + (tipX - rootX) * (i / steps);
    const x1 = rootX + (tipX - rootX) * ((i + 1) / steps);
    const y = -52 + i * 23 + 7;
    if (i === 0) ctx.moveTo(x0, y); else ctx.lineTo(x0, y);
    ctx.lineTo(x1, y + 13);
  }
  ctx.stroke();
  ctx.lineCap = "butt";

  // Navigation light at the tip.
  ctx.save();
  ctx.shadowColor = side < 0 ? "#ff4444" : "#44ff88";
  ctx.shadowBlur = 22;
  ctx.fillStyle = side < 0 ? "#ff6666" : "#66ff99";
  ctx.beginPath(); ctx.arc(tipX, 66, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Rows of rice seedlings: light-green tuft strokes on darker contour lines.
function drawSeedlings(ctx, x0, x1, frontY, backY, slope, side, scene, stepIdx) {
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const fy = frontY + 24 + (backY - frontY - 36) * (r / (rows - 1));
    ctx.strokeStyle = "rgba(16,70,26,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0 + side * 5, fy);
    ctx.quadraticCurveTo((x0 + x1) / 2, fy + slope * 0.5 + 5, x1 - side * 5, fy + slope);
    ctx.stroke();
    ctx.strokeStyle = scene === "night" ? "#7ee08a" : "#e4ffb0";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let k = 0; k < 7; k++) {
      const t = 0.09 + k * 0.135 + ((stepIdx + r) % 2) * 0.04;
      const sx = x0 + (x1 - x0) * t;
      const sy = fy + slope * t;
      const hgt = 11 + ((k + r * 3) % 3) * 3;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 5, sy - hgt);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy - hgt - 3);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 5, sy - hgt);
    }
    ctx.stroke();
    ctx.lineCap = "butt";
  }
}

// Thick translucent rain streams pouring off both trailing edges.
function drawTrailingRain(ctx, time) {
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(0, 60, 0, 175);
    grad.addColorStop(0, "rgba(190,240,255,0.62)");
    grad.addColorStop(1, "rgba(110,200,255,0.16)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(side * 70, 66);
    ctx.lineTo(side * 440, 128);
    ctx.lineTo(side * 414, 182);
    ctx.lineTo(side * 84, 128);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(230,252,255,0.9)";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let d = 0; d < 13; d++) {
      const x = side * (92 + d * 27);
      const topY = 70 + d * 4.6;
      const len = 44 + ((time * 520 + d * 61) % 46);
      ctx.moveTo(x, topY);
      ctx.lineTo(x - side * 5, topY + len);
    }
    ctx.stroke();
    ctx.lineCap = "butt";
  }
}

function drawWingFarmer(ctx, x, y, scale, time) {
  const bob = Math.sin(time * 3 + x * 0.05) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#5a3418"; // legs in the mud
  ctx.fillRect(-7, 4, 6, 15); ctx.fillRect(2, 4, 6, 15);
  ctx.fillStyle = "#c93b2e"; // shirt
  ctx.beginPath();
  ctx.moveTo(-10, 6); ctx.lineTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(10, 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#8a4a2a"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(18, 4); ctx.stroke(); // arm + hoe
  ctx.strokeStyle = "#6e4a26"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(18, 4); ctx.lineTo(24, 16); ctx.stroke();
  ctx.lineCap = "butt";
  ctx.fillStyle = "#f2d38a"; // conical caping hat, big enough to read
  ctx.beginPath();
  ctx.moveTo(-19, -14); ctx.lineTo(0, -32); ctx.lineTo(19, -14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,36,10,0.85)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
}

function drawWingHut(ctx, x, y, side) {
  ctx.fillStyle = "#7a5228";
  ctx.fillRect(x - 27, y, 54, 34);
  ctx.strokeStyle = "rgba(40,22,8,0.8)"; ctx.lineWidth = 3;
  ctx.strokeRect(x - 27, y, 54, 34);
  ctx.fillStyle = "#3d2718"; // thatched roof
  ctx.beginPath();
  ctx.moveTo(x - 38, y + 3);
  ctx.lineTo(x, y - 32);
  ctx.lineTo(x + 38, y + 3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,190,100,0.75)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(255,220,160,0.4)"; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 13, y - 26 + Math.abs(i) * 8); ctx.lineTo(x + i * 16, y + 1); ctx.stroke();
  }
  ctx.fillStyle = "#ffd23e"; // lamplit doorway
  ctx.fillRect(x - 7, y + 12, 14, 22);
}

function drawWingPalm(ctx, x, y, side, time) {
  ctx.strokeStyle = "#4a3418";
  ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y + 26);
  ctx.quadraticCurveTo(x + side * 8, y - 8, x + side * 20, y - 34);
  ctx.stroke();
  ctx.strokeStyle = "#2f9e4f"; ctx.lineWidth = 5;
  const tx = x + side * 20, ty = y - 34;
  for (let i = 0; i < 6; i++) {
    const ang = -Math.PI * 0.92 + i * (Math.PI * 0.9 / 5) + Math.sin(time * 1.6 + i) * 0.05;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(ang) * 26, ty + Math.sin(ang) * 26 - 9,
      tx + Math.cos(ang) * 42, ty + Math.sin(ang) * 34 + 12);
    ctx.stroke();
  }
  ctx.lineCap = "butt";
}

// Fuselage from behind-above: small nose far away, widening toward the viewer.
function drawFuselage(ctx, flight, scene, time, pilotColor) {
  const body = ctx.createLinearGradient(-54, 0, 54, 0);
  body.addColorStop(0, scene === "night" ? "#4a3428" : "#7a3e20");
  body.addColorStop(0.5, scene === "night" ? "#9a683c" : "#f09a44");
  body.addColorStop(1, scene === "night" ? "#3c2a20" : "#5e3016");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-15, -132);                        // nose, far and narrow
  ctx.quadraticCurveTo(-34, -88, -40, -38);
  ctx.quadraticCurveTo(-54, 6, -50, 52);        // wing-root shoulders
  ctx.quadraticCurveTo(-46, 96, -34, 118);      // tail cone, near viewer
  ctx.lineTo(34, 118);
  ctx.quadraticCurveTo(46, 96, 50, 52);
  ctx.quadraticCurveTo(54, 6, 40, -38);
  ctx.quadraticCurveTo(34, -88, 15, -132);
  ctx.quadraticCurveTo(0, -142, -15, -132);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(40,18,6,0.92)"; ctx.lineWidth = 4; ctx.stroke();

  // Wing-root fairings where terrace wings bolt on mid-fuselage.
  for (const side of [-1, 1]) {
    ctx.fillStyle = scene === "night" ? "#5a3c26" : "#a85e28";
    ctx.beginPath();
    ctx.ellipse(side * 50, 16, 22, 40, side * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(40,18,6,0.7)"; ctx.lineWidth = 3; ctx.stroke();
  }

  // Bamboo panel bands + rivets: built, not spawned.
  ctx.strokeStyle = "rgba(70,36,14,0.65)"; ctx.lineWidth = 3;
  for (const [y, half] of [[-96, 27], [-18, 47], [44, 50], [92, 42]]) {
    ctx.beginPath();
    ctx.moveTo(-half, y);
    ctx.quadraticCurveTo(0, y + 13, half, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,220,160,0.9)";
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.arc(-36 + i * 9, 104, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // Songket spine stripe, tapering with perspective.
  ctx.fillStyle = "#b81f3c";
  ctx.beginPath();
  ctx.moveTo(-5, -128); ctx.lineTo(5, -128); ctx.lineTo(12, 116); ctx.lineTo(-12, 116);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd23e";
  for (let y = -112; y < 112; y += 24) {
    const s = 3.4 + (y + 112) * 0.018;
    ctx.save(); ctx.translate(0, y); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-s, -s, s * 2, s * 2); ctx.restore();
  }

  // Canopy dome, pilot helmet, instrument glow, glass glint.
  const canopy = ctx.createRadialGradient(-10, -72, 5, 0, -56, 56);
  canopy.addColorStop(0, "rgba(220,252,255,0.97)");
  canopy.addColorStop(0.55, "rgba(90,190,220,0.78)");
  canopy.addColorStop(1, "rgba(18,64,94,0.92)");
  ctx.fillStyle = canopy;
  ctx.beginPath(); ctx.ellipse(0, -60, 27, 43, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(10,40,60,0.92)"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = pilotColor || "#ffb347";
  ctx.beginPath(); ctx.arc(0, -52, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#20303c";
  ctx.beginPath(); ctx.ellipse(0, -56, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,190,80,0.95)";
  for (const [dx, dy] of [[-15, -28], [0, -24], [15, -28]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 4.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(-7, -70, 23, Math.PI * 1.02, Math.PI * 1.42); ctx.stroke();
  ctx.lineCap = "butt";

  // Engine glow at the far nose + propeller blur disc.
  ctx.save();
  ctx.shadowColor = "#ff8a30"; ctx.shadowBlur = 24;
  ctx.fillStyle = "rgba(255,150,50,0.92)";
  ctx.beginPath(); ctx.ellipse(-27, -104, 7, 13, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(27, -104, 7, 13, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const propR = 62 + flight.throttle * 26;
  ctx.save();
  ctx.globalAlpha = 0.30 + flight.throttle * 0.3;
  ctx.fillStyle = "#e8f4fa";
  ctx.beginPath(); ctx.ellipse(0, -138, propR, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.88;
  ctx.strokeStyle = "#2c2018"; ctx.lineWidth = 7; ctx.lineCap = "round";
  const a = time * (14 + flight.throttle * 30);
  ctx.beginPath();
  ctx.moveTo(Math.cos(a) * -propR, -138 + Math.sin(a) * 11);
  ctx.lineTo(Math.cos(a) * propR, -138 - Math.sin(a) * 11);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.arc(0, -138, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 3; ctx.stroke();
}

// Tail near the viewer: green terrace stabiliser + big split candi-bentar fin.
function drawTail(ctx, scene) {
  for (const side of [-1, 1]) {
    const cols = scene === "night" ? ["#256636", "#2f7a34", "#4a7a2e"] : ["#5cb84a", "#79c93f", "#a4d84e"];
    for (let i = 0; i < 3; i++) {
      const x0 = side * (24 + i * 48), x1 = side * (72 + i * 48);
      const y = 100 + i * 10;
      ctx.fillStyle = "#2e2015"; // stone wall under stabiliser step
      ctx.beginPath();
      ctx.moveTo(x0, y + 16); ctx.lineTo(x1, y + 22); ctx.lineTo(x1, y + 34); ctx.lineTo(x0, y + 28);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(x0, y - 18); ctx.lineTo(x1, y - 11); ctx.lineTo(x1, y + 22); ctx.lineTo(x0, y + 16);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(14,44,18,0.92)"; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.strokeStyle = "#e4ffb0"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const sx = x0 + (x1 - x0) * (0.2 + k * 0.2);
        ctx.moveTo(sx, y + 8 + k * 1.6); ctx.lineTo(sx, y - 4 + k * 1.6);
      }
      ctx.stroke(); ctx.lineCap = "butt";
    }
  }
  // Split-gate fin: two brick towers with a gap, rising toward the canopy.
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(side * 6, 0, side * 42, 0);
    grad.addColorStop(0, scene === "night" ? "#4a3040" : "#9a4a30");
    grad.addColorStop(1, scene === "night" ? "#2c1e28" : "#5e2a1c");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(side * 5, 128);
    ctx.lineTo(side * 46, 128);
    ctx.lineTo(side * 34, 84);
    ctx.lineTo(side * 22, 56);
    ctx.lineTo(side * 10, 48);
    ctx.lineTo(side * 5, 68);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 3; ctx.stroke();
    // Tiered brick notches.
    ctx.strokeStyle = "rgba(255,214,120,0.65)"; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const y = 112 - i * 20;
      ctx.beginPath();
      ctx.moveTo(side * 7, y);
      ctx.lineTo(side * (38 - i * 5), y - 4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.arc(0, 50, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 2.5; ctx.stroke();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}
