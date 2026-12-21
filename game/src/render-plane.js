// render-plane.js — SAYAP SUBAK aircraft in true chase view (behind + above):
// narrow nose far toward the horizon, canopy mid-frame, wing roots mid-fuselage,
// big split-gate tail fin near the viewer at bottom-centre. The wings are stepped
// GREEN rice terraces descending outward: crop rows + seedling tufts dominate,
// water mirror only on the two inner steps, thick dark stone retaining walls
// between steps, huts and farmers living on the steps.

export function drawTerraceWingPlane(ctx, W, H, flight, scene, time, pilotColor) {
  const cx = W / 2 + flight.bank * 40;
  const cy = H * 0.565 - flight.pitch * 22 + Math.sin(time * 2.1) * 3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(flight.bank * 0.26);
  ctx.scale(1.30, 1.30); // hero sprite: terrace wings span nearly the full frame

  // Soft shadow on the golden field below.
  ctx.fillStyle = "rgba(0,24,10,0.42)";
  ctx.beginPath(); ctx.ellipse(18, 168, W * 0.32, 32, 0, 0, Math.PI * 2); ctx.fill();

  drawTerraceWing(ctx, -1, flight, scene, time);
  drawTerraceWing(ctx, 1, flight, scene, time);
  if (flight.raining) drawTrailingRain(ctx, time);
  drawEngines(ctx, flight, scene, time);
  drawFuselage(ctx, flight, scene, time, pilotColor);
  drawTail(ctx, scene);
  if (scene !== "menu") drawMechanicArrows(ctx, scene);
  ctx.restore();
}

// Step colours: green crop dominates every step; only steps 0-1 carry water.
// Wing greens are deliberately BRIGHTER and more yellow than the terrain
// patchwork below, so the stepped wings pop off the valley in one second.
const STEP_GREENS = {
  cover: ["#4ecb4e", "#63dd3d", "#8ded34", "#3fbc4c", "#c4f24d"],
  storm: ["#43a354", "#55b84a", "#74cc42", "#3a9e4a", "#9ede52"],
  night: ["#2a7a3c", "#359248", "#46a83e", "#2a7a3c", "#67b83e"],
  menu: ["#4ecb4e", "#63dd3d", "#8ded34", "#3fbc4c", "#c4f24d"],
};

function drawTerraceWing(ctx, side, flight, scene, time) {
  const steps = 5;
  const rootX = side * 34, tipX = side * 462;
  const greens = STEP_GREENS[scene] || STEP_GREENS.cover;
  // Dark structural spar under all five steps: one wing, not five floating panels.
  ctx.fillStyle = scene === "night" ? "#12241a" : "#1d3a24";
  ctx.beginPath();
  ctx.moveTo(rootX, -58);
  ctx.lineTo(tipX, 48);
  ctx.lineTo(tipX, 118);
  ctx.lineTo(rootX, 74);
  ctx.closePath(); ctx.fill();
  // Tip first so each higher inner step overlaps the riser below it.
  for (let i = steps - 1; i >= 0; i--) {
    const x0 = rootX + (tipX - rootX) * (i / steps);
    const x1 = rootX + (tipX - rootX) * ((i + 1) / steps);
    const frontY = -84 + i * 34;            // terraces step DOWN hard toward the tip
    const chord = 132 - i * 13;             // deep chord: wings dominate frame
    const backY = frontY + chord;
    const slope = 15;                       // sweep-back across one step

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
    // Warm rim-light halo separates wing from terrain; dark outline on top.
    ctx.strokeStyle = "rgba(255,238,170,0.5)";
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = "rgba(10,38,16,0.98)";
    ctx.lineWidth = 7;
    ctx.stroke();

    // Water mirrors on the three inner (upper) steps, never wall-to-wall:
    // green bunds frame them, seedlings poke through, reads as flooded sawah.
    if (i <= 2) {
      const inset = i === 0 ? 0.14 : i === 1 ? 0.24 : 0.38;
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
      // Star sparkles on the mirror: unmistakable water glint at thumbnail size.
      ctx.strokeStyle = "rgba(255,255,240,0.98)";
      ctx.lineWidth = 3.4; ctx.lineCap = "round";
      ctx.beginPath();
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        const px = wx0 + (wx1 - wx0) * (0.28 + sIdx * 0.24);
        const py = frontY + 34 + sIdx * 22 + slope * (0.28 + sIdx * 0.24);
        const r = 9 - sIdx * 1.6;
        ctx.moveTo(px - r, py); ctx.lineTo(px + r, py);
        ctx.moveTo(px, py - r); ctx.lineTo(px, py + r);
      }
      ctx.stroke(); ctx.lineCap = "butt";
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

    // One tiny farmer per wing for scale; huts/palms removed in v3 — they made
    // the steps read as billboards instead of one stepped terrace wing.
    if (i === 3) drawWingFarmer(ctx, (x0 + x1) / 2, frontY + chord * 0.55, 0.62, time);
  }

  // Irrigation channel stepping down the front bunds, root to tip.
  ctx.strokeStyle = "rgba(140,230,255,0.95)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i < steps; i++) {
    const x0 = rootX + (tipX - rootX) * (i / steps);
    const x1 = rootX + (tipX - rootX) * ((i + 1) / steps);
    const y = -84 + i * 34 + 8;
    if (i === 0) ctx.moveTo(x0, y); else ctx.lineTo(x0, y);
    ctx.lineTo(x1, y + 15);
  }
  ctx.stroke();
  ctx.lineCap = "butt";

  // Navigation light at the tip.
  ctx.save();
  ctx.shadowColor = side < 0 ? "#ff4444" : "#44ff88";
  ctx.shadowBlur = 22;
  ctx.fillStyle = side < 0 ? "#ff6666" : "#66ff99";
  ctx.beginPath(); ctx.arc(tipX, 96, 10, 0, Math.PI * 2); ctx.fill();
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

// Twin turbofan nacelles under the terrace wing roots, seen from behind-above:
// silver intake lip, dark fan disc with blades, pylon, hot exhaust glow.
function drawEngines(ctx, flight, scene, time) {
  for (const side of [-1, 1]) {
    const ex = side * 152, ey = 82;
    // Pylon up into the wing root.
    ctx.fillStyle = scene === "night" ? "#5a6a76" : "#c8d4dc";
    ctx.beginPath();
    ctx.moveTo(ex - 13, ey - 26); ctx.lineTo(ex + 13, ey - 26);
    ctx.lineTo(ex + side * 22, ey - 66); ctx.lineTo(ex - side * 4, ey - 66);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(20,40,52,0.8)"; ctx.lineWidth = 3; ctx.stroke();
    // Nacelle body, long axis pointing away (toward horizon).
    const nac = ctx.createLinearGradient(ex - 34, 0, ex + 34, 0);
    nac.addColorStop(0, scene === "night" ? "#46545e" : "#8fa4b2");
    nac.addColorStop(0.5, scene === "night" ? "#93a8b6" : "#f4f9fc");
    nac.addColorStop(1, scene === "night" ? "#384650" : "#748a99");
    ctx.fillStyle = nac;
    ctx.beginPath(); ctx.ellipse(ex, ey, 41, 60, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(16,36,48,0.92)"; ctx.lineWidth = 4.5; ctx.stroke();
    // Teal livery band around the nacelle.
    ctx.fillStyle = "#0e7a8a";
    ctx.beginPath(); ctx.ellipse(ex, ey + 20, 40, 17, 0, 0, Math.PI); ctx.fill();
    // Intake: dark fan disc + spinning blades + hub, at the far end.
    ctx.fillStyle = "#101c26";
    ctx.beginPath(); ctx.ellipse(ex, ey - 44, 30, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e8f2f8"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(ex, ey - 44, 30, 18, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(190,220,238,0.9)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath();
    for (let b = 0; b < 6; b++) {
      const a = time * (10 + flight.throttle * 26) + b * Math.PI / 3;
      ctx.moveTo(ex, ey - 44);
      ctx.lineTo(ex + Math.cos(a) * 25, ey - 44 + Math.sin(a) * 14);
    }
    ctx.stroke(); ctx.lineCap = "butt";
    ctx.fillStyle = "#ffd23e";
    ctx.beginPath(); ctx.arc(ex, ey - 44, 6.5, 0, Math.PI * 2); ctx.fill();
    // Exhaust glow at the near end.
    ctx.save();
    ctx.shadowColor = "#ff8a30"; ctx.shadowBlur = 22;
    ctx.fillStyle = `rgba(255,${140 + Math.round(flight.throttle * 60)},50,0.95)`;
    ctx.beginPath(); ctx.ellipse(ex, ey + 52, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// Fuselage from behind-above: a proper white airliner — narrow nose far away,
// widening toward the viewer, teal/red livery, lit cabin windows both sides.
function drawFuselage(ctx, flight, scene, time, pilotColor) {
  const body = ctx.createLinearGradient(-56, 0, 56, 0);
  if (scene === "night") {
    body.addColorStop(0, "#54626e"); body.addColorStop(0.5, "#b9c9d4"); body.addColorStop(1, "#46545e");
  } else {
    body.addColorStop(0, "#9db2c0"); body.addColorStop(0.38, "#ffffff");
    body.addColorStop(0.62, "#eef6fa"); body.addColorStop(1, "#7e96a6");
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-19, -126);                        // nose, far and narrow
  ctx.quadraticCurveTo(-44, -84, -53, -36);
  ctx.quadraticCurveTo(-69, 4, -64, 52);        // wing-root shoulders, wide body
  ctx.quadraticCurveTo(-59, 96, -42, 120);      // tail cone, near viewer
  ctx.lineTo(42, 120);
  ctx.quadraticCurveTo(59, 96, 64, 52);
  ctx.quadraticCurveTo(69, 4, 53, -36);
  ctx.quadraticCurveTo(44, -84, 19, -126);
  ctx.quadraticCurveTo(0, -138, -19, -126);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(14,36,50,0.94)"; ctx.lineWidth = 4.5; ctx.stroke();

  // Wing-root fairings where terrace wings bolt on mid-fuselage.
  for (const side of [-1, 1]) {
    ctx.fillStyle = scene === "night" ? "#7e96a6" : "#dce9f0";
    ctx.beginPath();
    ctx.ellipse(side * 51, 14, 21, 42, side * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(14,36,50,0.65)"; ctx.lineWidth = 3; ctx.stroke();
  }

  // Livery cheatlines sweeping nose-to-tail along both flanks.
  for (const side of [-1, 1]) {
    ctx.strokeStyle = "#0e7a8a"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(side * 23, -112);
    ctx.quadraticCurveTo(side * 52, -36, side * 60, 40);
    ctx.quadraticCurveTo(side * 57, 92, side * 39, 116);
    ctx.stroke();
    ctx.strokeStyle = "#d92b3a"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(side * 26, -106);
    ctx.quadraticCurveTo(side * 55, -36, side * 63, 40);
    ctx.quadraticCurveTo(side * 60, 90, side * 42, 114);
    ctx.stroke(); ctx.lineCap = "butt";
  }

  // Lit cabin windows in two rows following the fuselage taper.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const y = -70 + i * 21;
      const half = 44 + Math.sin((i / 8) * Math.PI) * 16;
      const wx = side * (half - 8);
      ctx.fillStyle = scene === "night" ? "#ffd98a" : "#17384c";
      ctx.beginPath(); ctx.roundRect(wx - 4.5, y - 6, 9, 12, 4); ctx.fill();
      ctx.fillStyle = "rgba(255,220,150,0.95)";
      ctx.beginPath(); ctx.roundRect(wx - 2.6, y - 4, 5.2, 8, 2.6); ctx.fill();
    }
    // Cabin door outline fore and aft.
    ctx.strokeStyle = "rgba(30,60,80,0.75)"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(side * 36 - 7, -90, 14, 30, 6); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(side * 46 - 7, 76, 14, 32, 6); ctx.stroke();
  }

  // Panel bands + rivets near the tail cone.
  ctx.strokeStyle = "rgba(40,70,92,0.55)"; ctx.lineWidth = 3;
  for (const [y, half] of [[-18, 47], [44, 50], [92, 42]]) {
    ctx.beginPath();
    ctx.moveTo(-half, y);
    ctx.quadraticCurveTo(0, y + 13, half, y);
    ctx.stroke();
  }
  // Spine stripe in livery red with gold songket diamonds.
  ctx.fillStyle = "#d92b3a";
  ctx.beginPath();
  ctx.moveTo(-4, -132); ctx.lineTo(4, -132); ctx.lineTo(10, 118); ctx.lineTo(-10, 118);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd23e";
  for (let y = -104; y < 112; y += 26) {
    const s = 3 + (y + 104) * 0.016;
    ctx.save(); ctx.translate(0, y); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-s, -s, s * 2, s * 2); ctx.restore();
  }

  // Flight-deck glass: dark wraparound cockpit band near the nose, segmented
  // panes, pilot silhouettes, instrument glow, hard sun glint.
  const glass = ctx.createLinearGradient(-30, -118, 30, -78);
  glass.addColorStop(0, "#bfeaff");
  glass.addColorStop(0.45, "#2a7aa8");
  glass.addColorStop(1, "#0c2c44");
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(-36, -76);
  ctx.quadraticCurveTo(-38, -106, -16, -118);
  ctx.quadraticCurveTo(0, -123, 16, -118);
  ctx.quadraticCurveTo(38, -106, 36, -76);
  ctx.quadraticCurveTo(0, -65, -36, -76);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(8,30,46,0.95)"; ctx.lineWidth = 4; ctx.stroke();
  // Pane mullions.
  ctx.strokeStyle = "rgba(10,34,52,0.9)"; ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (const mx of [-18, 0, 18]) {
    ctx.moveTo(mx, -117 + Math.abs(mx) * 0.28);
    ctx.lineTo(mx * 1.12, -74);
  }
  ctx.stroke();
  // Two pilot helmets behind the glass.
  for (const side of [-1, 1]) {
    ctx.fillStyle = pilotColor || "#ffb347";
    ctx.beginPath(); ctx.arc(side * 14, -88, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0e1c28";
    ctx.beginPath(); ctx.ellipse(side * 14, -90, 6.2, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(190,240,255,0.9)";
    ctx.beginPath(); ctx.ellipse(side * 12, -92, 2.4, 1.6, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,196,84,0.98)";
  for (const dx of [-21, -7, 7, 21]) {
    ctx.beginPath(); ctx.arc(dx, -76, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-28, -104); ctx.quadraticCurveTo(-16, -114, -3, -116); ctx.stroke();
  ctx.lineCap = "butt";
  // Nose radome tip + landing-light glints.
  ctx.fillStyle = "#d92b3a";
  ctx.beginPath(); ctx.ellipse(0, -129, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(90,10,20,0.8)"; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.save();
  ctx.shadowColor = "#fff2c0"; ctx.shadowBlur = 16;
  ctx.fillStyle = "#fff8dc";
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.arc(side * 31, -108, 3.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Airline titles running nose-to-tail on both flanks.
  ctx.fillStyle = "#0a5a6e";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 30, 18);
    ctx.rotate(side * Math.PI / 2);
    ctx.fillText("SUBAK AIR", 0, 6);
    ctx.restore();
  }
  // Dorsal antenna: modern airliner furniture.
  ctx.fillStyle = scene === "night" ? "#8fa4b2" : "#e6f0f5";
  ctx.beginPath(); ctx.ellipse(0, -44, 7, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(30,60,80,0.6)"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#d92b3a";
  ctx.beginPath();
  ctx.moveTo(-3, 30); ctx.lineTo(0, 8); ctx.lineTo(3, 30); ctx.closePath(); ctx.fill();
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
    grad.addColorStop(0, scene === "night" ? "#14505e" : "#1299ad");
    grad.addColorStop(1, scene === "night" ? "#0a2e3a" : "#0a5a6e");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(side * 5, 128);
    ctx.lineTo(side * 40, 128);
    ctx.lineTo(side * 30, 92);
    ctx.lineTo(side * 19, 70);
    ctx.lineTo(side * 9, 64);
    ctx.lineTo(side * 5, 82);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 3; ctx.stroke();
    // Tiered brick notches.
    ctx.strokeStyle = "rgba(255,214,120,0.65)"; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const y = 114 - i * 18;
      ctx.beginPath();
      ctx.moveTo(side * 7, y);
      ctx.lineTo(side * (33 - i * 5), y - 4);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.arc(0, 66, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 2.5; ctx.stroke();
}

// The one-sentence twist, drawn on the wings themselves: flood the terraces
// and the heavy water drags you down; rain it off and you climb. Two fat
// arrows + labels, readable at thumbnail size, clear of every HUD panel.
function drawMechanicArrows(ctx, scene) {
  const tag = (x, y, dir, text, accent) => {
    ctx.save();
    ctx.translate(x, y);
    // Fat arrow shaft + head pointing dir (+1 down / -1 up).
    ctx.fillStyle = accent;
    ctx.strokeStyle = "rgba(6,24,16,0.95)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-11, -dir * 34);
    ctx.lineTo(11, -dir * 34);
    ctx.lineTo(11, dir * 6);
    ctx.lineTo(30, dir * 6);
    ctx.lineTo(0, dir * 44);
    ctx.lineTo(-30, dir * 6);
    ctx.lineTo(-11, dir * 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Label pill stacked on the tail side of the arrow, clear of HUD panels.
    ctx.font = "900 20px system-ui, sans-serif";
    const w = ctx.measureText(text).width + 28;
    const py = -dir * 62;
    ctx.fillStyle = "rgba(6,20,24,0.92)";
    ctx.strokeStyle = accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-w / 2, py - 18, w, 36, 12); ctx.fill(); ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, 0, py + 7);
    ctx.restore();
  };
  tag(-212, -104, 1, "FLOOD = DIVE ▼", "#54d8ff");
  tag(178, -104, -1, "RAIN = CLIMB ▲", "#8dff57");
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}
