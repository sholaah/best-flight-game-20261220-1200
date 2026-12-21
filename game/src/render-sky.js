// render-sky.js — dusk sky over Bali: teal-to-amber gradient, low sun, Mt Agung and
// Mt Batur silhouettes, layered haze ridges, drifting cloud banks, storm/night variants.

export function drawSky(ctx, W, H, scene, time, bank) {
  const palettes = {
    cover: ["#07202f", "#0f4a5e", "#d96a24", "#ffb84d"],
    storm: ["#0c141c", "#1c2a36", "#54463a", "#9a743e"],
    night: ["#040818", "#0a1734", "#1a2f56", "#42649a"],
    menu: ["#07202f", "#12536a", "#e07c2c", "#ffc96e"],
  };
  const pal = palettes[scene] || palettes.cover;
  const grad = ctx.createLinearGradient(0, 0, 0, H * 0.46);
  grad.addColorStop(0, pal[0]);
  grad.addColorStop(0.45, pal[1]);
  grad.addColorStop(0.78, pal[2]);
  grad.addColorStop(1, pal[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Low sun with a fat glow, offset by bank so the world tilts around the plane.
  const sunX = W * 0.705 + bank * -60, sunY = H * 0.30;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
  glow.addColorStop(0, scene === "night" ? "rgba(220,232,255,0.85)" : "rgba(255,214,140,0.95)");
  glow.addColorStop(0.25, "rgba(255,166,77,0.45)");
  glow.addColorStop(1, "rgba(255,140,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H * 0.55);
  ctx.fillStyle = scene === "night" ? "#e8efff" : "#ffe3a8";
  ctx.beginPath(); ctx.arc(sunX, sunY, scene === "night" ? 32 : 42, 0, Math.PI * 2); ctx.fill();
  // Painterly god-rays fanning from the low sun across the valley.
  if (scene !== "night") {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) {
      const a0 = 0.35 + i * 0.34, spread = 0.10;
      const ray = ctx.createLinearGradient(sunX, sunY, sunX + Math.cos(a0) * 760, sunY + Math.sin(a0) * 760);
      ray.addColorStop(0, "rgba(255,196,110,0.20)");
      ray.addColorStop(1, "rgba(255,170,80,0)");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(a0 - spread) * 780, sunY + Math.sin(a0 - spread) * 780);
      ctx.lineTo(sunX + Math.cos(a0 + spread) * 780, sunY + Math.sin(a0 + spread) * 780);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  if (scene === "night") drawStars(ctx, W, H, time);

  // Mt Agung: the great cone, snowless, smoking a thin plume. Recognisable Bali
  // anchor, peak clear of the title pill and verdict, base on the new horizon.
  drawVolcano(ctx, W * 0.295 + bank * -30, H * 0.405, W * 0.27, H * 0.265, scene, time);
  ctx.font = "900 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 5; ctx.strokeStyle = "rgba(10,20,24,0.85)";
  ctx.strokeText("▲ MT AGUNG · BALI", W * 0.295 - 24 + bank * -30, H * 0.405 - H * 0.265 + 36);
  ctx.fillStyle = "#ffe9c4";
  ctx.fillText("▲ MT AGUNG · BALI", W * 0.295 - 24 + bank * -30, H * 0.405 - H * 0.265 + 36);
  // Mt Batur, smaller, right side above its lake.
  drawVolcano(ctx, W * 0.68 + bank * -44, H * 0.405, W * 0.17, H * 0.165, scene, time + 9);

  // Layered haze ridges rolling toward the horizon.
  const ridgeCols = scene === "night"
    ? ["rgba(24,44,74,0.75)", "rgba(18,52,58,0.85)", "rgba(10,44,40,0.95)"]
    : ["rgba(38,92,96,0.55)", "rgba(26,84,70,0.75)", "rgba(14,66,52,0.95)"];
  ridgeCols.forEach((col, layer) => {
    const baseY = H * (0.345 + layer * 0.028);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.42);
    for (let x = 0; x <= W; x += 32) {
      const y = baseY + Math.sin(x * 0.004 + layer * 2.1 + time * 0.01) * 13 + Math.sin(x * 0.011 + layer) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H * 0.42);
    ctx.closePath(); ctx.fill();
  });

  drawCloudBanks(ctx, W, H, scene, time, bank);
  if (scene === "storm") drawRainStreaks(ctx, W, H, time);
  // Atmospheric haze band on the horizon + corner vignette: depth behind the
  // hero plane, edges fall away so the terrace wings own the centre.
  const haze = ctx.createLinearGradient(0, H * 0.34, 0, H * 0.47);
  haze.addColorStop(0, "rgba(255,190,120,0)");
  haze.addColorStop(0.6, scene === "night" ? "rgba(120,160,220,0.20)" : "rgba(255,196,130,0.34)");
  haze.addColorStop(1, "rgba(255,190,120,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, H * 0.34, W, H * 0.13);
}

function drawVolcano(ctx, cx, baseY, width, height, scene, time) {
  const peakY = baseY - height;
  const grad = ctx.createLinearGradient(cx - width / 2, peakY, cx + width / 2, baseY);
  if (scene === "night") { grad.addColorStop(0, "#24365c"); grad.addColorStop(1, "#0c1c30"); }
  else { grad.addColorStop(0, "#5a4a52"); grad.addColorStop(0.5, "#3d4a4a"); grad.addColorStop(1, "#173d34"); }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - width / 2, baseY);
  ctx.quadraticCurveTo(cx - width * 0.16, peakY + height * 0.28, cx - width * 0.045, peakY);
  ctx.lineTo(cx + width * 0.045, peakY);
  ctx.quadraticCurveTo(cx + width * 0.16, peakY + height * 0.28, cx + width / 2, baseY);
  ctx.closePath(); ctx.fill();
  // Warm rim light on the sun side.
  ctx.strokeStyle = scene === "night" ? "rgba(160,190,255,0.5)" : "rgba(255,180,90,0.75)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + width * 0.045, peakY);
  ctx.quadraticCurveTo(cx + width * 0.16, peakY + height * 0.28, cx + width / 2, baseY);
  ctx.stroke();
  // Smoke plume drifting from the crater.
  ctx.fillStyle = "rgba(230,225,215,0.35)";
  for (let i = 0; i < 5; i++) {
    const px = cx + 14 + i * 26 + Math.sin(time * 0.4 + i) * 6;
    const py = peakY - 12 - i * 15;
    ctx.beginPath(); ctx.ellipse(px, py, 20 + i * 9, 9 + i * 3.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Terrace contour lines carved into the cone's skirts.
  ctx.strokeStyle = "rgba(120,220,150,0.28)";
  ctx.lineWidth = 3;
  for (let i = 1; i <= 4; i++) {
    const y = baseY - height * 0.12 * i;
    const half = width * (0.5 - i * 0.085);
    ctx.beginPath();
    ctx.moveTo(cx - half, y);
    ctx.quadraticCurveTo(cx, y + 14, cx + half, y);
    ctx.stroke();
  }
}

function drawCloudBanks(ctx, W, H, scene, time, bank) {
  const dark = scene === "storm" || scene === "night";
  const banks = [
    { x: 0.30, y: 0.13, s: 1.0 }, { x: 0.66, y: 0.09, s: 0.8 },
    { x: 0.90, y: 0.30, s: 0.9 }, { x: 0.12, y: 0.34, s: 0.65 },
  ];
  for (const b of banks) {
    const cx = W * b.x + Math.sin(time * 0.05 + b.x * 9) * 18 + bank * -70 * b.s;
    const cy = H * b.y;
    // Flat painterly cloud shelf: wide soft ellipses, dark teal tops, amber bellies.
    for (let i = 0; i < 5; i++) {
      const ox = (i - 2) * 74 * b.s;
      const oy = Math.sin(i * 1.7) * 7 * b.s;
      const rw = (96 - Math.abs(i - 2) * 16) * b.s;
      const rh = rw * 0.30;
      const g = ctx.createLinearGradient(0, cy + oy - rh, 0, cy + oy + rh);
      g.addColorStop(0, dark ? "rgba(52,66,88,0.88)" : "rgba(38,92,104,0.82)");
      g.addColorStop(0.72, dark ? "rgba(66,74,92,0.8)" : "rgba(196,120,80,0.72)");
      g.addColorStop(1, "rgba(244,164,110,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawRainStreaks(ctx, W, H, time) {
  ctx.strokeStyle = "rgba(180,220,255,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const x = ((i * 173 + time * 620) % (W + 120)) - 60;
    const y = ((i * 291 + time * 900) % H);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 30);
  }
  ctx.stroke();
  // Lightning fork over Agung.
  if (Math.sin(time * 2.3) > 0.93) {
    ctx.strokeStyle = "rgba(255,250,200,0.95)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    let x = W * 0.30, y = H * 0.10;
    ctx.moveTo(x, y);
    for (let i = 0; i < 6; i++) { x += (i % 2 ? -26 : 34); y += H * 0.055; ctx.lineTo(x, y); }
    ctx.stroke();
  }
}

function drawStars(ctx, W, H, time) {
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 140; i++) {
    const x = (i * 389) % W, y = (i * 211) % (H * 0.42);
    const tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
    ctx.globalAlpha = 0.35 + tw * 0.6;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
}
