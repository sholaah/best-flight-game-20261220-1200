// main.js — SAYAP SUBAK game loop: wires flight model, terrace world, rendering,
// input and synth audio together; owns score, feats, upgrades and game modes.

import { HOTBAR_UPGRADES, CONTENT_COUNTS } from "./data-routes.js";
import { SUBAK_PILOTS, FEATS, MISSION_COUNTS } from "./data-pilots-missions.js";
import { createFlightState, stepFlight, rainVerdict } from "./flight-model.js";
import {
  createWorld, advanceWorld, rainOnPetakBelow, nearLake, nearRunway,
  currentWeather, currentMission, nextMission, reportDeed,
} from "./world-terraces.js";
import { drawSky } from "./render-sky.js";
import { drawTerrain, drawWorldLabels } from "./render-terrain.js";
import { drawTerraceWingPlane } from "./render-plane.js";
import { drawHud, drawStartScreen, drawGameOver } from "./render-hud.js";
import { createInput } from "./input-controls.js";
import { createAudioSynth } from "./audio-synth.js";
import { shotSceneFromUrl, applyShotScene } from "./shots-scenes.js";

const W = 1280, H = 720;
const canvas = document.getElementById("game");
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext("2d");
const input = createInput(canvas);
const audio = createAudioSynth();

function freshGame(seed) {
  return {
    mode: "menu",
    seed,
    flight: createFlightState(),
    world: createWorld(seed),
    score: 0,
    pilot: SUBAK_PILOTS[seed % SUBAK_PILOTS.length],
    upgrades: {},
    featsEarned: new Set(),
    rainTimer: 0,
    scoopSession: false,
    landCooldown: 0,
    gustSecondTimer: 0,
    distanceTimer: 0,
    endReason: "",
    missionProgressOverride: null,
    scene: "cover",
    paused: false,
  };
}

const shot = shotSceneFromUrl();
let game = freshGame(shot ? shot.seed : 20261220);
if (shot) game.scene = applyShotScene(game, shot.name);

function earnFeat(id) {
  if (game.featsEarned.has(id)) return;
  const feat = FEATS.find((f) => f.id === id);
  if (!feat) return;
  game.featsEarned.add(id);
  game.world.toast = feat.name;
  game.world.toastTimer = 4;
  game.score += 150;
  audio.feat();
}

function completeMissionCheck(done) {
  if (!done) return;
  game.score += done.reward;
  audio.missionDone();
  if (done.mission.id === "panen") earnFeat("panen-raya");
}

function handleRain(dt) {
  if (!game.flight.raining) { game.rainTimer = 0; return; }
  game.rainTimer -= dt;
  if (game.rainTimer > 0) return;
  game.rainTimer = 0.55;
  const hit = rainOnPetakBelow(game.world, game.flight, game.upgrades.pelangi);
  if (!hit) return;
  const verdict = rainVerdict(hit.distance);
  const points = hit.greened ? verdict.points * (game.upgrades.pelangi ? 2 : 1) : 0;
  game.world.verdict = { word: hit.greened ? verdict.word : "HUJAN MELESET", points };
  game.world.verdictTimer = 2.6;
  game.score += points;
  audio.rainVerdict(points > 0);
  if (hit.greened && hit.wasDry) {
    earnFeat("hujan-pertama");
    if (verdict.word === "HUJAN TEPAT!") earnFeat("tepat");
    if (game.world.greenCount >= 10) earnFeat("petak-10");
    if (game.world.greenCount >= 25) earnFeat("petak-25");
    completeMissionCheck(reportDeed(game.world, "green"));
    const routeGreen = game.world.petak.filter((p) => p.route === hit.petak.route && p.rained).length;
    if (routeGreen >= 18) earnFeat("rute-selesai");
  }
}

function handleScoopAndLanding(dt) {
  const { flight, world } = game;
  if (flight.scooping && nearLake(world, flight) && flight.alt < 240) {
    if (!game.scoopSession) {
      game.scoopSession = true;
      earnFeat("sendok-batur");
      completeMissionCheck(reportDeed(world, "scoop"));
      audio.scoop();
      world.verdict = { word: "SENDOK BATUR!", points: 200 };
      world.verdictTimer = 2.4;
      game.score += 200;
    }
  } else if (flight.scooping && flight.alt >= 240) {
    earnFeat("awan-pertama");
    completeMissionCheck(reportDeed(world, "cloud-water", dt * 14));
  } else {
    game.scoopSession = false;
  }

  game.landCooldown -= dt;
  if (game.landCooldown <= 0 && nearRunway(world, flight) && flight.alt < 76 && flight.speed < 112) {
    game.landCooldown = 14;
    flight.fuel = 100;
    flight.hull = Math.min(100, flight.hull + 30);
    flight.alt = 150;
    flight.distanceSinceFuel = 0;
    game.score += 400;
    world.verdict = { word: "MENDARAT MULUS! +BBM", points: 400 };
    world.verdictTimer = 3;
    earnFeat("mendarat");
    completeMissionCheck(reportDeed(world, "land"));
    audio.missionDone();
  }
}

function handleEvents(events) {
  for (const event of events) {
    if (event.type === "ring") {
      game.score += event.clean ? 320 : 220;
      game.world.verdict = { word: event.clean ? "CINCIN BERSIH!" : "CINCIN TEMBUS!", points: event.clean ? 320 : 220 };
      game.world.verdictTimer = 2.4;
      audio.ring(event.clean);
      if (game.world.ringsPassed >= 5) earnFeat("cincin-5");
      if (game.world.ringsPassed >= 15) earnFeat("cincin-15");
      completeMissionCheck(reportDeed(game.world, "ring"));
    } else if (event.type === "ring-miss") {
      game.flight.hull = Math.max(0, game.flight.hull - 3);
      audio.hurt();
    } else if (event.type === "weather" && event.weather.id === "badai") {
      earnFeat("badai");
    }
  }
}

function buyUpgrade(key) {
  const up = HOTBAR_UPGRADES.find((u) => u.key === key);
  if (!up || game.upgrades[up.id] || game.score < up.cost) return;
  game.score -= up.cost;
  game.upgrades[up.id] = true;
  if (up.id === "bambu") game.flight.hull = Math.min(140, game.flight.hull + 35);
  game.world.toast = `${up.name} TERPASANG`;
  game.world.toastTimer = 3.5;
  audio.buy();
  if (Object.keys(game.upgrades).length >= 3) earnFeat("upgrade-3");
}

function stepGame(dt) {
  const polled = input.poll();
  for (const key of polled.pressed) {
    if (game.mode === "menu" && (key === "enter" || key === "click" || key === " ")) {
      game.mode = "flying"; audio.unlock();
    } else if (game.mode === "over" && key === "r") {
      game = freshGame(game.seed + 1); game.mode = "flying";
    } else if (key === "p") game.paused = !game.paused;
    else if (key === "m") audio.toggleMute();
    else if (key === "r" && game.mode === "flying") { game = freshGame(game.seed + 1); game.mode = "flying"; }
    else if (/^[1-6]$/.test(key)) buyUpgrade(key);
  }
  if (game.mode !== "flying" || game.paused) { audio.setEngine(0, false); return; }

  const weather = currentWeather(game.world);
  stepFlight(game.flight, polled, dt, weather, game.upgrades);
  handleEvents(advanceWorld(game.world, game.flight, dt));
  handleRain(dt);
  handleScoopAndLanding(dt);
  audio.setEngine(game.flight.throttle, true);

  if (weather.gust > 0.4) {
    game.gustSecondTimer += dt;
    if (game.gustSecondTimer >= 1) {
      game.gustSecondTimer = 0;
      earnFeat("muson");
      completeMissionCheck(reportDeed(game.world, "gust-second"));
    }
  }
  game.distanceTimer += dt;
  if (game.distanceTimer >= 1) {
    game.distanceTimer = 0;
    completeMissionCheck(reportDeed(game.world, "distance", game.flight.speed * 1.65));
  }
  if (game.flight.dryClimb > 300) earnFeat("ringan");
  if (game.flight.water > 85 && game.flight.pitch < -0.5) earnFeat("berat");
  if (game.flight.distanceSinceFuel > 800) earnFeat("hemat");
  if (game.score >= 5000) earnFeat("skor-5000");

  if (game.flight.fuel <= 0) endGame("KEHABISAN BAHAN BAKAR");
  else if (game.flight.hull <= 0) endGame("LAMBUNG REMUK DI TERAS");
}

function endGame(reason) {
  game.mode = "over";
  game.endReason = reason;
  audio.setEngine(0, false);
}

function render(time) {
  const scene = game.mode === "menu" ? "menu" : game.scene;
  drawSky(ctx, W, H, scene, time, game.flight.bank);
  drawTerrain(ctx, W, H, game.world, game.flight, scene, time);
  drawTerraceWingPlane(ctx, W, H, game.flight, scene, time, game.pilot.color);
  if (game.mode !== "menu") drawWorldLabels(ctx, W, H, game.world, game.flight);
  const hudState = {
    flight: game.flight, world: game.world, score: game.score, pilot: game.pilot,
    upgrades: game.upgrades, mission: currentMission(game.world),
    nextMission: nextMission(game.world), weather: currentWeather(game.world),
    missionProgress: game.missionProgressOverride ?? game.world.missionProgress,
    shot: Boolean(shot), featsEarned: game.featsEarned.size, endReason: game.endReason,
  };
  if (game.mode === "menu") drawStartScreen(ctx, W, H, hudState);
  else {
    drawHud(ctx, W, H, hudState);
    if (game.mode === "over") drawGameOver(ctx, W, H, hudState);
    if (game.paused) {
      ctx.font = "900 54px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("⏸ JEDA — P untuk lanjut", W / 2, H / 2 - 120);
    }
  }
  // Vignette for painterly depth.
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(2,10,12,0.5)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

if (shot) {
  render(12.5); // one deterministic frame for screenshots
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepGame(dt);
    render(now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Exposed for verification: counts come from the data tables, not from copy.
window.__SAYAP_SUBAK__ = { counts: { ...CONTENT_COUNTS, ...MISSION_COUNTS }, version: "v2" };
