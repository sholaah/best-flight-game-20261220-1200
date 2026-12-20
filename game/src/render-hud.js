// render-hud.js — dense flight instruments: huge ALT/SPD/HDG, terrace-water gauge,
// NEXT/THEN mission cards, event banner, minimap with legend, six-slot hotbar,
// verdict pill, feat toast, and the footer strip quantifying all content.

import { CONTENT_COUNTS, HOTBAR_UPGRADES } from "./data-routes.js";
import { MISSION_COUNTS } from "./data-pilots-missions.js";

const FONT = "system-ui, sans-serif";

export function contentFooterText() {
  return `${CONTENT_COUNTS.petak} PETAK · ${CONTENT_COUNTS.routes} SUBAK ROUTES · ${MISSION_COUNTS.missions} MISSIONS · ${MISSION_COUNTS.pilots} PILOTS · ${MISSION_COUNTS.feats} FEATS · ${CONTENT_COUNTS.upgrades} UPGRADES`;
}

function panel(ctx, x, y, w, h, radius = 14) {
  ctx.fillStyle = "rgba(8,22,26,0.82)";
  ctx.strokeStyle = "rgba(255,196,90,0.65)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill(); ctx.stroke();
}

function label(ctx, text, x, y, size, color, align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawHud(ctx, W, H, s) {
  const { flight, world, score, pilot, upgrades, mission, nextMission, weather } = s;

  // Title pill, top-left: the twist in words, readable at thumbnail.
  panel(ctx, 14, 12, 452, 74);
  label(ctx, "SAYAP SUBAK", 30, 50, 40, "#ffd23e", "left", 900);
  label(ctx, "wings are rice terraces — flood ▼ dive · rain ▲ climb", 30, 76, 16.5, "#c8f4ff");

  // Event banner, top-centre.
  if (world.bannerTimer > 0 || s.shot) {
    const bw = 560;
    ctx.fillStyle = "rgba(120,30,20,0.88)";
    ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2 + 60, 12, bw, 46, 12); ctx.fill(); ctx.stroke();
    label(ctx, `⚠ ${world.banner}`, W / 2 + 60, 43, 21, "#fff3c4", "center", 900);
  }

  // Score + pilot, top-right.
  panel(ctx, W - 300, 12, 286, 74);
  label(ctx, "SKOR GABAH", W - 282, 38, 15, "#9adbb0");
  label(ctx, score.toLocaleString("id-ID"), W - 282, 76, 38, "#ffffff", "left", 900);
  label(ctx, pilot.name, W - 30, 38, 16, pilot.color, "right", 900);
  label(ctx, `${world.greenCount} petak hijau`, W - 30, 62, 15, "#c8f4ff", "right");

  // Left instrument stack: ALT / SPD / HDG huge.
  panel(ctx, 14, 100, 196, 292);
  const rows = [
    ["ALT m", Math.round(flight.alt), "#7fe3ff"],
    ["SPD kt", Math.round(flight.speed), "#ffd23e"],
    ["HDG °", String(Math.round(flight.heading)).padStart(3, "0"), "#7ee08a"],
  ];
  rows.forEach(([name, value, color], i) => {
    const y = 138 + i * 92;
    label(ctx, name, 30, y, 17, "#9adbb0", "left", 900);
    label(ctx, String(value), 30, y + 52, 56, color, "left", 900);
  });
  // Attitude mini-horizon under HDG.
  ctx.save();
  ctx.beginPath(); ctx.arc(112, 356, 0, 0, 0); ctx.restore();

  // Right column: NEXT / THEN mission cards.
  panel(ctx, W - 300, 100, 286, 158);
  label(ctx, "▶ NEXT MISSION", W - 282, 128, 16, "#ffd23e", "left", 900);
  label(ctx, mission.name, W - 282, 156, 19, "#ffffff", "left", 900);
  label(ctx, `${Math.min(Math.floor(s.missionProgress), mission.goal)}/${mission.goal} ${mission.unit} · +${mission.reward}`, W - 282, 182, 17, "#7fe3ff");
  label(ctx, mission.hint, W - 282, 206, 15, "#c8f4ff");
  ctx.strokeStyle = "rgba(255,196,90,0.4)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W - 282, 218); ctx.lineTo(W - 32, 218); ctx.stroke();
  label(ctx, `THEN: ${nextMission.name}`, W - 282, 244, 15.5, "#9adbb0", "left", 800);

  drawMinimap(ctx, W - 300, 270, 286, 150, s);

  // Bottom instrument panel: terrace-water gauge huge, fuel, hull, throttle.
  panel(ctx, 14, H - 148, 470, 104);
  label(ctx, "AIR PETAK SAYAP", 30, H - 118, 16, "#7fe3ff", "left", 900);
  label(ctx, `${Math.round(flight.water)}%`, 30, H - 62, 54, flight.water > 55 ? "#7fe3ff" : "#ffd23e", "left", 900);
  label(ctx, flight.water > 55 ? "BERAT ▼ MENUKIK" : flight.water > 18 ? "SEIMBANG" : "KERING ▲ MENANJAK", 168, H - 94, 17, "#ffffff", "left", 900);
  bar(ctx, 168, H - 86, 290, 14, flight.water / 100, "#2ea8d8");
  label(ctx, "BBM", 168, H - 52, 14, "#9adbb0", "left", 900);
  bar(ctx, 212, H - 64, 92, 12, flight.fuel / 100, flight.fuel < 22 ? "#ff5544" : "#f2a93c");
  label(ctx, "LAMBUNG", 316, H - 52, 14, "#9adbb0", "left", 900);
  bar(ctx, 392, H - 64, 68, 12, flight.hull / 100, flight.hull < 30 ? "#ff5544" : "#7ee08a");

  // Controls hint, above the hotbar, outlined so rain streaks cannot eat it.
  ctx.font = `800 15.5px ${FONT}`;
  ctx.textAlign = "right";
  ctx.lineWidth = 5; ctx.strokeStyle = "rgba(4,16,18,0.9)";
  const hint = "←→ bank · ↑↓ climb · Shift throttle · SPACE hujan · F sendok · 1-6 upgrade";
  ctx.strokeText(hint, W - 14, H - 156);
  label(ctx, hint, W - 14, H - 156, 15.5, "rgba(255,255,255,0.97)", "right", 800);

  drawHotbar(ctx, W, H, s);

  // Verdict pill: the rain moment, huge — parked high so the target ring,
  // runway and nose below it stay completely unoccluded.
  if (world.verdict && world.verdictTimer > 0) {
    const text = `${world.verdict.word} +${world.verdict.points}`;
    ctx.font = `900 33px ${FONT}`;
    const tw = ctx.measureText(text).width + 54;
    ctx.fillStyle = "rgba(16,80,40,0.92)";
    ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(W / 2 + 34 - tw / 2, 66, tw, 52, 26); ctx.fill(); ctx.stroke();
    label(ctx, text, W / 2 + 34, 103, 33, "#ffffff", "center", 900);
  }
  // Feat toast, directly under the verdict, still clear of the ring label.
  if (world.toast && world.toastTimer > 0) {
    panel(ctx, W / 2 + 34 - 215, 124, 430, 42, 21);
    label(ctx, `★ FEAT: ${world.toast}`, W / 2 + 34, 153, 20, "#ffd23e", "center", 900);
  }

  // Footer strip quantifying content — counts computed from the data tables.
  ctx.fillStyle = "rgba(6,16,18,0.94)";
  ctx.fillRect(0, H - 36, W, 36);
  ctx.fillStyle = "#ffd23e";
  ctx.fillRect(0, H - 36, W, 3);
  label(ctx, contentFooterText(), W / 2, H - 11, 21, "#ffffff", "center", 900);
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) { ctx.beginPath(); ctx.roundRect(x, y, fw, h, h / 2); ctx.fill(); }
}

function drawHotbar(ctx, W, H, s) {
  const bw = 118, bh = 78, gap = 8;
  const totalW = HOTBAR_UPGRADES.length * bw + (HOTBAR_UPGRADES.length - 1) * gap;
  const x0 = W - totalW - 14, y0 = H - 148;
  HOTBAR_UPGRADES.forEach((up, i) => {
    const x = x0 + i * (bw + gap);
    const owned = s.upgrades[up.id];
    const afford = s.score >= up.cost;
    ctx.fillStyle = owned ? "rgba(24,90,44,0.92)" : afford ? "rgba(10,34,40,0.9)" : "rgba(10,22,26,0.78)";
    ctx.strokeStyle = owned ? "#7ee08a" : afford ? "#ffd23e" : "rgba(160,180,180,0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(x, y0, bw, bh, 12); ctx.fill(); ctx.stroke();
    label(ctx, up.key, x + 10, y0 + 26, 22, "#ffd23e", "left", 900);
    label(ctx, owned ? "✓ MILIK" : `${up.cost}`, x + bw - 10, y0 + 24, 15, owned ? "#7ee08a" : "#ffffff", "right", 900);
    wrapLabel(ctx, up.name, x + bw / 2, y0 + 48, 14.5, "#ffffff");
  });
}

function wrapLabel(ctx, text, cx, y, size, color) {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  const words = text.split(" ");
  if (words.length > 1 && ctx.measureText(text).width > 108) {
    ctx.fillText(words.slice(0, -1).join(" "), cx, y - 8);
    ctx.fillText(words[words.length - 1], cx, y + 10);
  } else {
    ctx.fillText(text, cx, y);
  }
}

function drawMinimap(ctx, x, y, w, h, s) {
  panel(ctx, x, y, w, h);
  label(ctx, "PETA SUBAK", x + 16, y + 26, 15, "#9adbb0", "left", 900);
  label(ctx, s.weather.name, x + w - 16, y + 26, 15, "#ffd23e", "right", 900);
  const mx = x + 16, my = y + 36, mw = w - 32, mh = h - 72;
  ctx.fillStyle = "rgba(14,60,40,0.9)";
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.fill();
  // Terrace contour squiggles.
  ctx.strokeStyle = "rgba(140,240,170,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(mx + 6, my + 12 + i * (mh / 4));
    ctx.quadraticCurveTo(mx + mw / 2, my + 2 + i * (mh / 4), mx + mw - 6, my + 12 + i * (mh / 4));
    ctx.stroke();
  }
  const plot = (lane, z, color, r) => {
    const dz = z - s.flight.z;
    if (dz < -400 || dz > 7000) return;
    const px = mx + mw / 2 + lane * mw * 0.42;
    const py = my + mh - ((dz + 400) / 7400) * mh;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  };
  for (const p of s.world.petak) {
    if (p.thirst === "kering" && !p.rained) plot(p.lane, p.z, "#ffd23e", 3.4);
    else if (p.rained) plot(p.lane, p.z, "#7ee08a", 3);
  }
  for (const lake of s.world.lakes) plot(lake.lane, lake.z, "#4fc8ff", 7);
  for (const rw of s.world.runways) plot(rw.lane, rw.z, "#ffffff", 4.5);
  // Storm swirl.
  if (s.weather.gust > 0.4) {
    ctx.strokeStyle = "#c8b8ff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(mx + mw * 0.78, my + mh * 0.3, 12, 0.4, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(mx + mw * 0.78, my + mh * 0.3, 6, Math.PI, Math.PI * 2.4); ctx.stroke();
  }
  // Plane marker.
  const px = mx + mw / 2 + s.flight.lane * mw * 0.42, py = my + mh - 8;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#b81f3c"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px, py - 11); ctx.lineTo(px - 8, py + 7); ctx.lineTo(px + 8, py + 7);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  label(ctx, "● danau ● kering ● hijau ● landasan ◌ badai", x + w / 2, y + h - 10, 12.5, "#c8f4ff", "center", 700);
}

export function drawStartScreen(ctx, W, H, s) {
  ctx.fillStyle = "rgba(4,14,18,0.55)";
  ctx.fillRect(0, 0, W, H);
  label(ctx, "SAYAP SUBAK", W / 2, 168, 92, "#ffd23e", "center", 900);
  label(ctx, "your wings are Bali rice terraces", W / 2, 214, 34, "#ffffff", "center", 900);
  label(ctx, "flood the terrace wings to dive · rain them dry to climb and harvest", W / 2, 254, 24, "#c8f4ff", "center", 800);
  panel(ctx, W / 2 - 330, 286, 660, 196, 18);
  const lines = [
    "←→ / A D  bank      ↑↓ / W S  climb & dive",
    "Shift / Ctrl  throttle      SPACE  rain (lighten + climb)",
    "F  flood / scoop Lake Batur (heavy + dive)",
    "1-6  buy upgrades      P pause · R restart · M mute",
    "Rain golden dry petak green. Mind fuel, hull, muson gusts.",
  ];
  lines.forEach((line, i) => label(ctx, line, W / 2, 330 + i * 34, 21, i === 4 ? "#ffd23e" : "#ffffff", "center", 800));
  label(ctx, "▶  CLICK OR PRESS ENTER TO FLY", W / 2, 548, 30, "#7ee08a", "center", 900);
  label(ctx, contentFooterText(), W / 2, H - 24, 20, "#ffffff", "center", 900);
}

export function drawGameOver(ctx, W, H, s) {
  ctx.fillStyle = "rgba(10,6,10,0.62)";
  ctx.fillRect(0, 0, W, H);
  label(ctx, s.endReason, W / 2, 210, 64, "#ff8a6a", "center", 900);
  label(ctx, `SKOR GABAH ${s.score.toLocaleString("id-ID")}`, W / 2, 286, 44, "#ffffff", "center", 900);
  label(ctx, `${s.world.greenCount} petak hijau · ${s.world.ringsPassed} cincin · ${s.featsEarned} feats`, W / 2, 340, 26, "#c8f4ff", "center", 800);
  label(ctx, "Dewi Sri tersenyum. Sawah mengingat hujanmu.", W / 2, 392, 24, "#ffd23e", "center", 800);
  label(ctx, "▶  PRESS R TO FLY AGAIN", W / 2, 470, 30, "#7ee08a", "center", 900);
}
