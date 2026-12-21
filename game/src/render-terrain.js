// render-terrain.js — terraced valley in chase view: horizon high enough that the
// patchwork of subak fields, golden target field, sawah runway and glowing target
// ring ahead are all visible around (not behind) the aircraft. Lake glint, meru
// towers, split gates, palms, and thick rain columns splashing on the gold field.

const HORIZON = 0.40;

export function projectToScreen(W, H, flight, lane, z) {
  const dz = z - flight.z;
  const t = 950 / (Math.max(dz, -420) + 950); // 1 near, 0 far
  const y = H * HORIZON + (H - H * HORIZON) * Math.pow(t, 1.55);
  const x = W / 2 + (lane - flight.lane) * W * 0.62 * t + flight.bank * -40 * t;
  return { x, y, t, dz };
}

export function drawTerrain(ctx, W, H, world, flight, scene, time) {
  const horizonY = H * HORIZON;
  const ground = ctx.createLinearGradient(0, horizonY, 0, H);
  if (scene === "night") { ground.addColorStop(0, "#123a34"); ground.addColorStop(1, "#061a16"); }
  else if (scene === "storm") { ground.addColorStop(0, "#2c5240"); ground.addColorStop(1, "#0d2a20"); }
  else { ground.addColorStop(0, "#3d8a52"); ground.addColorStop(0.5, "#256b3e"); ground.addColorStop(1, "#0e4028"); }
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  drawPatchwork(ctx, W, H, flight, scene);
  drawTerraceBands(ctx, W, H, flight, scene);
  drawGoldenTargetField(ctx, W, H, scene);
  drawPetakFields(ctx, W, H, world, flight, scene, time);
  drawVillagesAndPalms(ctx, W, H, flight, scene, time);
  drawLakesAndRunways(ctx, W, H, world, flight, scene, time);
  drawTargetRings(ctx, W, H, world, flight, time, scene);
  if (flight.raining) drawRainColumns(ctx, W, H, flight, time);
  if (flight.scooping) drawScoopSpray(ctx, W, H, flight, time);
}

// Perspective patchwork of terrace plots: greens, gold dry plots, blue mirrors,
// dark bunds between every cell. Fills the whole valley floor recognisably.
function drawPatchwork(ctx, W, H, flight, scene) {
  const horizonY = H * HORIZON;
  const rows = 7, cols = 9;
  const rowY = (r) => horizonY + (H - horizonY + 60) * Math.pow(r / rows, 1.65);
  const colX = (c, r) => {
    const u = (c / cols) * 2 - 1;
    const spread = 210 + (W * 0.78 - 210) * Math.pow(r / rows, 1.5);
    return W / 2 + u * spread + flight.bank * -70 * (r / rows);
  };
  const palette = scene === "night"
    ? ["#1c5c34", "#256b3a", "#6a5a1e", "#14456e", "#2f7a3a", "#1a4a2e"]
    : scene === "storm"
      ? ["#2f7a44", "#3d8a4a", "#a8842a", "#2a7a9e", "#57a04a", "#256b3a"]
      : ["#2e7a3e", "#3d8a42", "#c98f16", "#2a8ab0", "#4c9a3e", "#226b34", "#6aa83e", "#a89830"];
  const seg = Math.floor(flight.z / 900);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash = Math.abs(Math.sin((r + seg) * 127.1 + c * 311.7) * 43758.5) % 1;
      ctx.fillStyle = palette[Math.floor(hash * palette.length)];
      ctx.beginPath();
      ctx.moveTo(colX(c, r), rowY(r));
      ctx.lineTo(colX(c + 1, r), rowY(r));
      ctx.lineTo(colX(c + 1, r + 1), rowY(r + 1));
      ctx.lineTo(colX(c, r + 1), rowY(r + 1));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(12,40,20,0.85)";
      ctx.lineWidth = 2 + r * 0.9;
      ctx.stroke();
      // Seedling / crop strokes in near cells.
      if (r >= 3 && hash > 0.3) {
        ctx.strokeStyle = "rgba(228,255,176,0.5)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let k = 1; k <= 3; k++) {
          const fx = colX(c, r + 1) + (colX(c + 1, r + 1) - colX(c, r + 1)) * (k / 4);
          ctx.moveTo(fx, rowY(r + 1) - 6);
          ctx.lineTo(fx + 4, rowY(r) + (rowY(r + 1) - rowY(r)) * 0.45);
        }
        ctx.stroke();
      }
    }
  }
}

// Curved contour bunds sweeping across the patchwork.
function drawTerraceBands(ctx, W, H, flight, scene) {
  const horizonY = H * HORIZON;
  for (let i = 0; i < 18; i++) {
    const phase = ((flight.z * 0.011 + i / 18) % 1);
    const y = horizonY + Math.pow(phase, 1.7) * (H - horizonY + 40);
    ctx.strokeStyle = scene === "night" ? "rgba(90,220,180,0.22)" : "rgba(190,255,190,0.30)";
    ctx.lineWidth = 2 + phase * 9;
    ctx.beginPath();
    ctx.moveTo(-40, y);
    ctx.quadraticCurveTo(W / 2 + flight.bank * -90, y + 30 * phase + 4, W + 40, y - 6);
    ctx.stroke();
  }
}

// The big golden dry field dead ahead, under the runway and the rain.
function drawGoldenTargetField(ctx, W, H, scene) {
  const horizonY = H * HORIZON;
  const grad = ctx.createLinearGradient(0, horizonY, 0, H);
  if (scene === "night") { grad.addColorStop(0, "#7a5c1c"); grad.addColorStop(1, "#4a380e"); }
  else { grad.addColorStop(0, "#f2b83c"); grad.addColorStop(0.55, "#e8a91c"); grad.addColorStop(1, "#b87a10"); }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 128, horizonY + 4);
  ctx.lineTo(W / 2 + 128, horizonY + 4);
  ctx.lineTo(W / 2 + 330, H + 10);
  ctx.lineTo(W / 2 - 330, H + 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,52,4,0.9)";
  ctx.lineWidth = 5;
  ctx.stroke();
  // Dry crop rows converging to the horizon.
  ctx.strokeStyle = "rgba(140,84,8,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = -4; i <= 4; i++) {
    ctx.moveTo(W / 2 + i * 30, horizonY + 8);
    ctx.lineTo(W / 2 + i * 76, H);
  }
  ctx.stroke();
  // Cracked-earth strokes.
  ctx.strokeStyle = "rgba(110,62,6,0.6)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const x = W / 2 - 190 + i * 54, y = H * 0.72 + (i % 3) * 34;
    ctx.moveTo(x, y); ctx.lineTo(x + 26, y + 12); ctx.lineTo(x + 52, y + 2);
  }
  ctx.stroke();
}

function drawPetakFields(ctx, W, H, world, flight, scene, time) {
  const visible = world.petak
    .filter((p) => p.z - flight.z > -500 && p.z - flight.z < 6200)
    .sort((a, b) => b.z - a.z);
  let nearestDry = null;
  for (const p of visible) {
    const { x, y, t } = projectToScreen(W, H, flight, p.lane, p.z);
    if (Math.abs(p.lane - flight.lane) < 0.34 && p.z > flight.z) continue; // keep runway corridor clear
    const w = 66 + t * 330, h = 9 + t * 60;
    const dry = p.thirst === "kering" && !p.rained;
    const haus = p.thirst === "haus" && !p.rained;
    if (dry && (!nearestDry || p.z < nearestDry.p.z) && p.z > flight.z && t > 0.16 && t < 0.62) {
      nearestDry = { p, x, y, t };
    }
    ctx.fillStyle = "rgba(38,30,22,0.9)";
    quad(ctx, x, y, w + 9 * t, h + 6 * t);
    let fill;
    if (p.rained) fill = `hsl(${p.hue},74%,${scene === "night" ? 28 : 42}%)`;
    else if (dry) fill = scene === "night" ? "#9a7424" : "#f2b83c";
    else if (haus) fill = scene === "night" ? "#6a7a2a" : "#c9b83a";
    else fill = `hsl(${p.hue},62%,${scene === "night" ? 24 : 36}%)`;
    ctx.fillStyle = fill;
    quad(ctx, x, y, w, h);
    if (!dry && t > 0.24) {
      ctx.fillStyle = scene === "night" ? "rgba(170,220,255,0.30)" : "rgba(200,245,255,0.45)";
      quad(ctx, x - w * 0.14, y - h * 0.12, w * 0.55, h * 0.42);
    }
  }
  // Bouncing marker over the next dry petak, kept clear of the ring/runway centre.
  if (nearestDry && Math.abs(nearestDry.x - W / 2) > 210) {
    const { x, y, t } = nearestDry;
    const bob = Math.sin(time * 5) * 6;
    const my = y - 54 * t - 24 + bob;
    ctx.fillStyle = "#ffd23e";
    ctx.strokeStyle = "#5a3800"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, my + 24); ctx.lineTo(x - 16, my); ctx.lineTo(x + 16, my);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(20,12,0,0.85)";
    ctx.strokeText("PETAK KERING — HUJANI!", x, my - 9);
    ctx.fillStyle = "#ffe98a";
    ctx.fillText("PETAK KERING — HUJANI!", x, my - 9);
  }
}

function quad(ctx, cx, cy, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy + h * 0.32);
  ctx.lineTo(cx - w * 0.38, cy - h / 2);
  ctx.lineTo(cx + w * 0.38, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy + h * 0.32);
  ctx.quadraticCurveTo(cx, cy + h * 0.62, cx - w / 2, cy + h * 0.32);
  ctx.closePath(); ctx.fill();
}

function drawLakesAndRunways(ctx, W, H, world, flight, scene, time) {
  const horizonY = H * HORIZON;
  for (const lake of world.lakes) {
    const { x, y, t, dz } = projectToScreen(W, H, flight, lake.lane, lake.z);
    if (dz < -700 || dz > 7000) continue;
    const w = 130 + t * 640, h = 18 + t * 116;
    const g = ctx.createRadialGradient(x, y, 6, x, y, w / 2);
    g.addColorStop(0, scene === "night" ? "#3a8ac4" : "#aef0ff");
    g.addColorStop(0.55, scene === "night" ? "#1a5a8e" : "#2ea8d8");
    g.addColorStop(1, "rgba(20,110,160,0.12)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(230,252,255,0.75)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
  }
  for (const runway of world.runways) {
    const { x, y, t, dz } = projectToScreen(W, H, flight, runway.lane, runway.z);
    if (dz < -500 || dz > 7000) continue;
    const w = 48 + t * 345, len = 70 + t * 380;
    const topY = Math.max(horizonY + 6, y - len * 0.58);
    const botY = y + len * 0.42;
    // Pale sawah apron so the strip pops off the gold field.
    ctx.fillStyle = "rgba(255,240,200,0.85)";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.30, topY);
    ctx.lineTo(x + w * 0.30, topY);
    ctx.lineTo(x + w * 0.62, botY);
    ctx.lineTo(x - w * 0.62, botY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#26262c";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.20, topY);
    ctx.lineTo(x + w * 0.20, topY);
    ctx.lineTo(x + w / 2, botY);
    ctx.lineTo(x - w / 2, botY);
    ctx.closePath(); ctx.fill();
    // Threshold bars + centreline dashes + edge lights.
    ctx.fillStyle = "#ffffff";
    for (let i = -2; i <= 2; i++) {
      ctx.fillRect(x + i * w * 0.075 - w * 0.022, topY + 8, w * 0.045, 16 + t * 22);
    }
    ctx.strokeStyle = "#ffe98a"; ctx.lineWidth = Math.max(2.5, t * 8);
    ctx.setLineDash([18 * t + 5, 15 * t + 5]);
    ctx.beginPath(); ctx.moveTo(x, topY + 34); ctx.lineTo(x, botY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.shadowColor = "#ffd23e"; ctx.shadowBlur = 14;
    ctx.fillStyle = "#ffe98a";
    for (let i = 0; i <= 5; i++) {
      const f = i / 5, ly = topY + (botY - topY) * f, lx = w * (0.22 + 0.30 * f);
      ctx.beginPath(); ctx.arc(x - lx, ly, 3 + t * 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + lx, ly, 3 + t * 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  for (const gate of world.gates) {
    const { x, y, t, dz } = projectToScreen(W, H, flight, gate.lane, gate.z);
    if (dz < -300 || dz > 6500 || t < 0.1) continue;
    drawSplitGate(ctx, x, y, 44 + t * 210, scene);
  }
}

// World labels drawn AFTER the aircraft (called from main.js) so no sprite can
// ever occlude them; each pill sits clear of HUD panels with a leader line to
// the thing it names.
export function drawWorldLabels(ctx, W, H, world, flight) {
  const pill = (cx, cy, text, accent) => {
    ctx.font = "900 16px system-ui, sans-serif";
    const w = ctx.measureText(text).width + 28;
    ctx.fillStyle = "rgba(6,20,24,0.82)";
    ctx.strokeStyle = accent; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - 17, w, 34, 10); ctx.fill(); ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, cx, cy + 6);
    return w;
  };
  const leader = (x0, y0, x1, y1, accent) => {
    ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(x1, y1, 5, 0, Math.PI * 2); ctx.fill();
  };
  for (const lake of world.lakes) {
    const { x, y, t, dz } = projectToScreen(W, H, flight, lake.lane, lake.z);
    if (dz < -700 || dz > 7000 || t <= 0.15) continue;
    const lx = Math.max(300, Math.min(W - 320, x));
    const ly = Math.max(150, y - (18 + t * 116) * 0.66 - 34);
    leader(lx, ly + 20, x, y - 10, "#7ce8ff");
    pill(lx, ly, `${lake.name} — F SENDOK`, "#7ce8ff");
  }
  for (const runway of world.runways) {
    const { x, y, t, dz } = projectToScreen(W, H, flight, runway.lane, runway.z);
    if (dz < -500 || dz > 7000 || t <= 0.18) continue;
    // Pill parked left of the nose, above the left terrace wing.
    const lx = Math.max(310, Math.min(W / 2 - 330, x - 330));
    const ly = Math.max(352, Math.min(H - 250, y - 35));
    leader(lx + 96, ly + 8, x - 30, y - 40, "#ffd23e");
    pill(lx, ly, "LANDASAN SAWAH ▸", "#ffd23e");
  }
  for (const gate of world.gates) {
    const { x, y, t, dz } = projectToScreen(W, H, flight, gate.lane, gate.z);
    if (dz < -300 || dz > 6500 || t <= 0.24) continue;
    const size = 44 + t * 210;
    const lx = Math.max(300, Math.min(W - 330, x));
    const ly = Math.max(150, y - size - 30);
    leader(lx, ly + 20, x, y - size * 0.72, "#ffb060");
    pill(lx, ly, "CANDI BENTAR", "#ffb060");
  }
}

// Candi bentar split gate — Bali's signature split temple gate.
export function drawSplitGate(ctx, cx, baseY, size, scene) {
  const w = size * 0.36, h = size;
  for (const side of [-1, 1]) {
    const x0 = cx + side * size * 0.10;
    const grad = ctx.createLinearGradient(x0, baseY - h, x0 + side * w, baseY);
    grad.addColorStop(0, scene === "night" ? "#4a3040" : "#9a4a30");
    grad.addColorStop(1, scene === "night" ? "#241a20" : "#5e2a1c");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0, baseY);
    ctx.lineTo(x0 + side * w, baseY);
    ctx.lineTo(x0 + side * w * 0.55, baseY - h * 0.72);
    ctx.lineTo(x0 + side * w * 0.18, baseY - h);
    ctx.lineTo(x0, baseY - h * 0.9);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,100,0.7)"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "rgba(255,214,120,0.92)";
    for (let i = 0; i < 4; i++) ctx.fillRect(x0 + side * w * (0.2 + i * 0.14) - 2, baseY - h * (0.24 + i * 0.17), 4.5, 4.5);
  }
}

function drawVillagesAndPalms(ctx, W, H, flight, scene, time) {
  for (let i = 0; i < 22; i++) {
    const z = Math.floor(flight.z / 520) * 520 + i * 520 + (i % 5) * 97;
    const lane = (i % 2 ? 1 : -1) * (1.05 + (i % 3) * 0.24);
    const { x, y, t, dz } = projectToScreen(W, H, flight, lane, z);
    if (dz < -200 || t < 0.06) continue;
    if (i % 4 === 0) drawMeruTower(ctx, x, y, 30 + t * 170, scene);
    else drawPalm(ctx, x, y, 24 + t * 135, time + i, scene);
  }
}

// Meru: tiered thatched temple tower.
function drawMeruTower(ctx, cx, baseY, size, scene) {
  ctx.fillStyle = scene === "night" ? "#241a20" : "#4a2c22";
  ctx.fillRect(cx - size * 0.11, baseY - size * 0.34, size * 0.22, size * 0.34);
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const tw = size * (0.66 - i * 0.072);
    const ty = baseY - size * 0.34 - i * size * 0.095;
    ctx.fillStyle = i % 2 ? "#2e1d16" : "#453022";
    ctx.beginPath();
    ctx.moveTo(cx - tw / 2, ty);
    ctx.lineTo(cx, ty - size * 0.115);
    ctx.lineTo(cx + tw / 2, ty);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,100,0.5)"; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.arc(cx, baseY - size * 1.07, Math.max(2.5, size * 0.038), 0, Math.PI * 2); ctx.fill();
}

function drawPalm(ctx, cx, baseY, size, sway, scene) {
  ctx.strokeStyle = scene === "night" ? "#14301e" : "#3d2c16";
  ctx.lineWidth = Math.max(2.5, size * 0.06);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + size * 0.16, baseY - size * 0.55, cx + size * 0.30, baseY - size * 0.92);
  ctx.stroke();
  const tx = cx + size * 0.30, ty = baseY - size * 0.92;
  ctx.strokeStyle = scene === "night" ? "#1d5c34" : "#2f9e4f";
  ctx.lineWidth = Math.max(2.5, size * 0.05);
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI * 0.95 + i * (Math.PI * 0.95 / 6) + Math.sin(sway * 1.4 + i) * 0.05;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(ang) * size * 0.4, ty + Math.sin(ang) * size * 0.4 - size * 0.12,
      tx + Math.cos(ang) * size * 0.62, ty + Math.sin(ang) * size * 0.5 + size * 0.16);
    ctx.stroke();
  }
  ctx.lineCap = "butt";
}

function drawTargetRings(ctx, W, H, world, flight, time, scene) {
  const ahead = world.rings.filter((r) => r.z - flight.z > -120 && r.z - flight.z < 5200)
    .sort((a, b) => b.z - a.z);
  ahead.forEach((ring, idx) => {
    const { x, t } = projectToScreen(W, H, flight, ring.lane, ring.z);
    const y = H * 0.415 - (ring.alt - flight.alt) * 0.30 * (0.35 + t);
    const r = 34 + t * 118;
    const isNext = idx === ahead.length - 1;
    ctx.save();
    ctx.shadowColor = "#ffb020";
    ctx.shadowBlur = isNext ? 38 : 16;
    ctx.strokeStyle = ring.passed === false ? "rgba(255,90,80,0.7)" : isNext ? "#ffd23e" : "rgba(255,190,70,0.8)";
    ctx.lineWidth = 6 + t * 13;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.88, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,235,0.95)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.88, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#fff3c4";
    for (let i = 0; i < 8; i++) {
      const a = time * 1.6 + i * Math.PI / 4;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r, 3.5 + t * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (isNext && t > 0.14 && scene !== "menu") {
      ctx.font = `900 ${Math.round(17 + t * 16)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 6; ctx.strokeStyle = "rgba(40,20,0,0.9)";
      ctx.strokeText("◎ CINCIN TARGET", x, y - r - 16);
      ctx.fillStyle = "#ffe98a";
      ctx.fillText("◎ CINCIN TARGET", x, y - r - 16);
    }
  });
}

// Thick translucent rain sheets from under both wings onto the golden field,
// with splash rings where they land.
function drawRainColumns(ctx, W, H, flight, time) {
  const cx = W / 2 + flight.bank * 40;
  for (const side of [-1, 1]) {
    const topY = H * 0.69, botY = H * 0.90;
    const grad = ctx.createLinearGradient(0, topY, 0, botY);
    grad.addColorStop(0, "rgba(170,238,255,0.66)");
    grad.addColorStop(1, "rgba(90,190,255,0.20)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx + side * 76, topY);
    ctx.lineTo(cx + side * 446, topY + 34);
    ctx.lineTo(cx + side * 392, botY);
    ctx.lineTo(cx + side * 96, botY);
    ctx.closePath(); ctx.fill();
    // Fat falling streaks, not scratches.
    ctx.strokeStyle = "rgba(235,252,255,0.92)";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const x = cx + side * (104 + i * 21);
      const y = topY + 12 + ((i * 149 + time * 980) % (botY - topY - 30));
      ctx.moveTo(x, y);
      ctx.lineTo(x - side * 6, y + 44);
    }
    ctx.stroke();
    ctx.lineCap = "butt";
    // Splash rings on the field below.
    ctx.strokeStyle = "rgba(235,252,255,0.98)";
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 7; i++) {
      const x = cx + side * (120 + i * 46);
      const y = H * 0.762 + (i % 3) * 13 + Math.sin(time * 6 + i * 2.1) * 3;
      const rr = 17 + ((time * 46 + i * 13) % 20);
      ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawScoopSpray(ctx, W, H, flight, time) {
  ctx.fillStyle = "rgba(190,240,255,0.85)";
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1;
    const x = W / 2 + side * (W * 0.16 + ((i * 131 + time * 500) % (W * 0.3)));
    const y = H * 0.62 + Math.sin(time * 9 + i * 2.4) * 16 + (i % 5) * 9;
    ctx.beginPath(); ctx.arc(x, y, 3 + (i % 4) * 2, 0, Math.PI * 2); ctx.fill();
  }
}
