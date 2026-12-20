// flight-model.js — how a terrace-winged plane flies: flooded wings are heavy and dive,
// rained-dry wings are light and climb. Throttle, bank, fuel, hull and water live here.

export function createFlightState() {
  return {
    alt: 420,          // metres above the terraces
    speed: 118,        // knots
    heading: 42,       // degrees, toward Mt Agung
    bank: 0,           // -1..1 roll
    pitch: 0,          // -1..1 climb input smoothed
    throttle: 0.62,    // 0..1
    water: 78,         // % of the terrace wings flooded
    fuel: 86,          // %
    hull: 92,          // %
    lane: 0,           // lateral position -1..1 across the valley
    z: 0,              // metres flown along the subak routes
    raining: false,
    scooping: false,
    gustTime: 0,
    dryClimb: 0,
    distanceSinceFuel: 0,
  };
}

// Wing weight factor: 0 = bone-dry light wings, 1 = fully flooded heavy wings.
export function wingWeight(flight) {
  return flight.water / 100;
}

// One simulation step. input: {bank, pitch, throttleDelta, rain, scoop}; weather gust 0..1.6.
export function stepFlight(flight, input, dt, weather, upgrades) {
  const heavy = wingWeight(flight);

  flight.bank += (input.bank - flight.bank) * Math.min(1, dt * 5);
  flight.pitch += (input.pitch - flight.pitch) * Math.min(1, dt * 4);
  flight.throttle = clamp(flight.throttle + input.throttleDelta * dt * 0.7, 0.08, 1);

  // Flooded terrace wings pull the nose down and bleed climb; dry wings float up.
  const climbAuthority = 26 * (1 - heavy * 0.62);
  const sinkFromWeight = heavy * heavy * 17;
  const gustLift = weather.gust * (upgrades.layar ? 9 : -4) * Math.sin(flight.z * 0.004);
  const vertical = flight.pitch * climbAuthority - sinkFromWeight + (1 - heavy) * 6 + gustLift;
  flight.alt = clamp(flight.alt + vertical * dt, 18, 980);

  const targetSpeed = 62 + flight.throttle * 128 - heavy * 22 + Math.max(0, -vertical) * 1.4;
  flight.speed += (targetSpeed - flight.speed) * Math.min(1, dt * 1.6);
  flight.heading = (flight.heading + flight.bank * 26 * dt + 360) % 360;
  flight.lane = clamp(flight.lane + flight.bank * dt * 0.55, -1, 1);
  flight.z += flight.speed * 0.514 * dt * 3.2; // knots -> m/s, scaled for game pace
  flight.distanceSinceFuel += flight.speed * 0.514 * dt * 3.2;

  // Fuel burn: heavy flooded wings and full throttle cost more; dry wings sip.
  const burn = (0.55 + flight.throttle * 1.15 + heavy * 0.7) * (upgrades.dewi ? 0.5 : 1);
  flight.fuel = clamp(flight.fuel - burn * dt, 0, 100);

  // Rain: open the subak gates, water falls, wings lighten and the plane climbs.
  flight.raining = Boolean(input.rain && flight.water > 0.5);
  if (flight.raining) {
    flight.water = clamp(flight.water - dt * 26, 0, 100);
    flight.alt = clamp(flight.alt + dt * 7, 18, 980); // lightening lift
  }

  // Scoop/flood: skim Lake Batur or a cloud bank and the petak wings refill.
  flight.scooping = Boolean(input.scoop);
  if (flight.scooping) {
    const rate = (flight.alt < 190 ? 34 : 15) * (upgrades.kincir ? 2 : 1);
    flight.water = clamp(flight.water + rate * dt, 0, upgrades.bendungan ? 140 : 100);
    if (flight.alt < 60) flight.hull = clamp(flight.hull - dt * 3.5, 0, 100); // dragging the terraces
  }

  if (weather.gust > 0.4) {
    flight.gustTime += dt;
    if (weather.gust > 1.2) flight.hull = clamp(flight.hull - dt * 1.6, 0, 100);
  }
  if (flight.water < 8 && vertical > 4) flight.dryClimb += vertical * dt;
  if (flight.alt <= 20 && flight.speed > 150) flight.hull = clamp(flight.hull - dt * 9, 0, 100);
  return flight;
}

export function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value));
}

// Verdict word for the rain moment, shown huge on the HUD.
export function rainVerdict(distanceToCentre) {
  if (distanceToCentre < 0.16) return { word: "HUJAN TEPAT!", points: 450 };
  if (distanceToCentre < 0.42) return { word: "PETAK HIJAU!", points: 280 };
  if (distanceToCentre < 0.75) return { word: "GERIMIS TIPIS", points: 120 };
  return { word: "HUJAN MELESET", points: 0 };
}
