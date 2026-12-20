// world-terraces.js — the Bali valley below: 216 petak, target rings, Lake Batur,
// the sawah runway, festival gates and rotating weather. Pure world logic, no drawing.

import { buildAllPetak, WEATHER_PATTERNS, seededRng } from "./data-routes.js";
import { MISSION_KINDS } from "./data-pilots-missions.js";

export function createWorld(seed = 20261220) {
  const rng = seededRng(seed ^ 0x5eed);
  const rings = [];
  for (let i = 0; i < 64; i++) {
    rings.push({ z: 700 + i * 640 + Math.floor(rng() * 160), lane: Math.round((rng() * 2 - 1) * 2) / 2, alt: 260 + Math.floor(rng() * 420), passed: null });
  }
  const lakes = [];
  for (let i = 0; i < 9; i++) lakes.push({ z: 2400 + i * 6800, lane: i % 2 ? 0.55 : -0.55, name: i === 0 ? "DANAU BATUR" : "DANAU SUBAK" });
  const runways = [];
  for (let i = 0; i < 8; i++) runways.push({ z: 4200 + i * 7600, lane: 0 });
  const gates = [];
  for (let i = 0; i < 10; i++) gates.push({ z: 3400 + i * 6100, lane: Math.round((rng() * 2 - 1) * 2) / 2 });
  return {
    petak: buildAllPetak(seed),
    rings, lakes, runways, gates,
    weatherIndex: 1, // start on MUSON GUST so the banner teaches weather early
    weatherTimer: 26,
    missionIndex: 0,
    missionProgress: 0,
    greenCount: 0,
    ringsPassed: 0,
    banner: WEATHER_PATTERNS[1].banner,
    bannerTimer: 6,
    verdict: null,
    verdictTimer: 0,
    toast: null,
    toastTimer: 0,
  };
}

export function currentWeather(world) {
  return WEATHER_PATTERNS[world.weatherIndex % WEATHER_PATTERNS.length];
}
export function currentMission(world) {
  return MISSION_KINDS[world.missionIndex % MISSION_KINDS.length];
}
export function nextMission(world) {
  return MISSION_KINDS[(world.missionIndex + 1) % MISSION_KINDS.length];
}

// Advance timers; returns events the main loop turns into score, feats and sound.
export function advanceWorld(world, flight, dt) {
  const events = [];
  world.weatherTimer -= dt;
  if (world.weatherTimer <= 0) {
    world.weatherIndex = (world.weatherIndex + 1) % WEATHER_PATTERNS.length;
    world.weatherTimer = 30;
    world.banner = currentWeather(world).banner;
    world.bannerTimer = 6;
    events.push({ type: "weather", weather: currentWeather(world) });
  }
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.verdictTimer > 0) world.verdictTimer -= dt;
  if (world.toastTimer > 0) world.toastTimer -= dt;

  for (const ring of world.rings) {
    if (ring.passed === null && flight.z >= ring.z) {
      const laneGap = Math.abs(flight.lane - ring.lane);
      const altGap = Math.abs(flight.alt - ring.alt) / 420;
      ring.passed = laneGap < 0.42 && altGap < 0.42;
      if (ring.passed) { world.ringsPassed++; events.push({ type: "ring", clean: laneGap + altGap < 0.3 }); }
      else events.push({ type: "ring-miss" });
    }
  }
  return events;
}

// Rain falling from the terrace wings: find the petak under the plane and green it.
export function rainOnPetakBelow(world, flight, wideRain) {
  let best = null, bestDist = Infinity;
  for (const p of world.petak) {
    const dz = p.z - flight.z;
    if (dz < -260 || dz > 520) continue;
    const dist = Math.abs(p.lane - flight.lane) + Math.abs(dz) / 900;
    if (dist < bestDist) { bestDist = dist; best = p; }
  }
  if (!best) return null;
  const reach = wideRain ? 0.95 : 0.72;
  if (bestDist > reach) return { petak: best, distance: bestDist, greened: false };
  const wasDry = best.thirst !== "basah" && !best.rained;
  if (!best.rained) {
    best.rained = true;
    best.thirst = "basah";
    world.greenCount++;
  }
  return { petak: best, distance: bestDist, greened: true, wasDry };
}

export function nearLake(world, flight) {
  return world.lakes.some((l) => Math.abs(l.z - flight.z) < 620 && Math.abs(l.lane - flight.lane) < 0.75);
}
export function nearRunway(world, flight) {
  return world.runways.some((r) => Math.abs(r.z - flight.z) < 480 && Math.abs(r.lane - flight.lane) < 0.4);
}
export function nearGate(world, flight) {
  return world.gates.some((g) => Math.abs(g.z - flight.z) < 300 && Math.abs(g.lane - flight.lane) < 0.6);
}

// Mission progress hook: main reports deeds, world decides completion and rotation.
export function reportDeed(world, deed, amount = 1) {
  const mission = currentMission(world);
  const matches = {
    hujan3: deed === "green", dewi: deed === "green", panen: deed === "green",
    sendok: deed === "scoop", cincin: deed === "ring", mendarat: deed === "land",
    muson: deed === "gust-second", awan: deed === "cloud-water", hemat: deed === "distance",
  }[mission.id];
  if (!matches) return null;
  world.missionProgress += amount;
  if (world.missionProgress >= mission.goal) {
    const done = { mission, reward: mission.reward };
    world.missionIndex++;
    world.missionProgress = 0;
    world.banner = `MISI TUNTAS: ${mission.name} +${mission.reward}`;
    world.bannerTimer = 5;
    return done;
  }
  return null;
}
