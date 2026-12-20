// shots-scenes.js — deterministic screenshot scenes (?shot=cover|storm|night|menu&seed=N).
// Each scene pins flight, world and HUD state so renders are reproducible frame-for-frame.

export function shotSceneFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (!shot) return null;
  return { name: shot, seed: Number(params.get("seed") || 20261220) };
}

// Mutate a fresh game state into the named scene. Returns the render scene key.
export function applyShotScene(game, name) {
  const { flight, world } = game;
  game.mode = "flying";
  game.score = 6850;
  flight.z = 3150;
  flight.lane = 0.05;
  flight.heading = 42;

  // Pin the hero composition: one big target ring + sawah runway dead ahead
  // (unoccluded by the nose), Lake Batur glinting left, split gate right.
  const ahead = (arr) => arr.filter((o) => o.z > flight.z).sort((a, b) => a.z - b.z);
  const ringsAhead = ahead(world.rings);
  if (ringsAhead[0]) {
    ringsAhead[0].z = flight.z + 1200;
    ringsAhead[0].lane = flight.lane;
    ringsAhead[0].alt = 488; // ring centre at the nose, label clear below the toast
    ringsAhead[0].passed = null;
  }
  ringsAhead.slice(1).forEach((ring, i) => {
    ring.z = flight.z + 7200 + i * 1500; // one hero ring only in frame
    ring.lane = flight.lane + (i % 2 ? 0.85 : -0.85);
    ring.alt = 560;
  });
  const runwaysAhead = ahead(world.runways);
  if (runwaysAhead[0]) { runwaysAhead[0].z = flight.z + 1500; runwaysAhead[0].lane = flight.lane; }
  const lakesAhead = ahead(world.lakes);
  if (lakesAhead[0]) { lakesAhead[0].z = flight.z + 3000; lakesAhead[0].lane = -1.5; lakesAhead[0].name = "DANAU BATUR"; }
  const gatesAhead = ahead(world.gates);
  if (gatesAhead[0]) { gatesAhead[0].z = flight.z + 1900; gatesAhead[0].lane = 0.92; }

  if (name === "cover") {
    // Hero moment: flooded blue terrace wings, raining on a golden petak, ring ahead.
    flight.alt = 428; flight.speed = 132; flight.water = 66; flight.fuel = 74; flight.hull = 92;
    flight.bank = -0.16; flight.pitch = 0.12; flight.throttle = 0.68; flight.raining = true;
    world.weatherIndex = 1; // MUSON GUST banner
    world.banner = "MUSON GUST — PEGANG SAYAP TERASMU!";
    world.bannerTimer = 9;
    world.verdict = { word: "HUJAN TEPAT!", points: 450 };
    world.verdictTimer = 9;
    world.toast = "Hujan Tepat!";
    world.toastTimer = 9;
    world.greenCount = 14; world.ringsPassed = 6;
    game.missionProgressOverride = 2;
    game.upgrades.bendungan = true; game.upgrades.kincir = true;
    return "cover";
  }
  if (name === "storm") {
    flight.alt = 356; flight.speed = 148; flight.water = 46; flight.fuel = 52; flight.hull = 71;
    flight.bank = 0.42; flight.pitch = -0.2; flight.throttle = 0.86; flight.scooping = true;
    world.weatherIndex = 3; // BADAI PETIR
    world.banner = "BADAI PETIR DI ATAS AGUNG — HINDARI!";
    world.bannerTimer = 9;
    world.greenCount = 9; world.ringsPassed = 4;
    game.missionProgressOverride = 1;
    return "storm";
  }
  if (name === "night") {
    flight.alt = 512; flight.speed = 121; flight.water = 24; flight.fuel = 63; flight.hull = 88;
    flight.bank = 0.14; flight.pitch = 0.3; flight.throttle = 0.58; flight.raining = true;
    world.weatherIndex = 2; // GERIMIS
    world.banner = "GERIMIS — AWAN MENGISI PETAK SAYAP";
    world.bannerTimer = 9;
    world.verdict = { word: "PETAK HIJAU!", points: 280 };
    world.verdictTimer = 9;
    world.greenCount = 21; world.ringsPassed = 11;
    game.missionProgressOverride = 3;
    game.upgrades.layar = true; game.upgrades.pelangi = true;
    return "night";
  }
  if (name === "menu") {
    game.mode = "menu";
    flight.alt = 460; flight.speed = 118; flight.water = 88; flight.bank = -0.08;
    world.bannerTimer = 0;
    return "menu";
  }
  return "cover";
}
