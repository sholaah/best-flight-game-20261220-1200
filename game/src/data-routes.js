// data-routes.js — the twelve subak irrigation routes of Bali and every petak plot on them.
// A petak is one flooded rice plot. 12 routes x 18 petak = 216 petak, counted from this table.

export const SUBAK_ROUTES = [
  { id: "tegalalang", name: "Tegalalang", village: "Tegallalang, Gianyar", crop: "padi merah", hue: 96 },
  { id: "jatiluwih", name: "Jatiluwih", village: "Penebel, Tabanan", crop: "padi hitam", hue: 110 },
  { id: "sidemen", name: "Sidemen", village: "Sidemen, Karangasem", crop: "padi putih", hue: 88 },
  { id: "munduk", name: "Munduk", village: "Banjar, Buleleng", crop: "kopi & padi", hue: 130 },
  { id: "pupuan", name: "Pupuan", village: "Pupuan, Tabanan", crop: "padi gogo", hue: 100 },
  { id: "rendang", name: "Rendang", village: "Rendang, Karangasem", crop: "padi merah", hue: 92 },
  { id: "ubud-campuhan", name: "Campuhan", village: "Ubud, Gianyar", crop: "padi putih", hue: 104 },
  { id: "kintamani", name: "Kintamani", village: "Batur, Bangli", crop: "bawang & padi", hue: 118 },
  { id: "selat", name: "Selat", village: "Selat, Karangasem", crop: "salak & padi", hue: 84 },
  { id: "payangan", name: "Payangan", village: "Payangan, Gianyar", crop: "padi hitam", hue: 108 },
  { id: "bayan", name: "Bayan", village: "Bayan, Lombok Utara", crop: "padi ladang", hue: 94 },
  { id: "sembalun", name: "Sembalun", village: "Sembalun, Lombok Timur", crop: "padi & bawang", hue: 122 },
];

export const PETAK_PER_ROUTE = 18;

// Deterministic seeded RNG (mulberry32) so every run and screenshot is reproducible.
export function seededRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Build all 216 petak: each has a route, a distance along the flight path, a lateral
// offset from the centreline, and a thirst state (dry golden petak beg for rain).
export function buildAllPetak(seed = 20261220) {
  const rng = seededRng(seed);
  const petak = [];
  SUBAK_ROUTES.forEach((route, routeIndex) => {
    for (let i = 0; i < PETAK_PER_ROUTE; i++) {
      const thirst = rng();
      petak.push({
        id: `${route.id}-${i + 1}`,
        route: route.name,
        routeIndex,
        index: i,
        z: 900 + routeIndex * 5200 + i * 285 + Math.floor(rng() * 90),
        lane: Math.round((rng() * 2 - 1) * 3) / 3, // -1..1 in thirds
        thirst: thirst < 0.45 ? "kering" : thirst < 0.8 ? "haus" : "basah",
        rained: false,
        hue: route.hue + Math.floor(rng() * 14 - 7),
      });
    }
  });
  return petak;
}

export const WEATHER_PATTERNS = [
  { id: "cerah", name: "CERAH", gust: 0, cloud: 0.15, banner: "LANGIT CERAH — SUBAK MENUNGGU HUJAN" },
  { id: "muson", name: "MUSON GUST", gust: 1, cloud: 0.55, banner: "MUSON GUST — PEGANG SAYAP TERASMU!" },
  { id: "gerimis", name: "GERIMIS", gust: 0.25, cloud: 0.8, banner: "GERIMIS — AWAN MENGISI PETAK SAYAP" },
  { id: "badai", name: "BADAI PETIR", gust: 1.6, cloud: 1, banner: "BADAI PETIR DI ATAS AGUNG — HINDARI!" },
  { id: "panen", name: "PANEN RAYA", gust: 0, cloud: 0.1, banner: "PANEN RAYA — ANTAR GABAH KE PESTA DESA" },
  { id: "fajar", name: "FAJAR EMAS", gust: 0.1, cloud: 0.3, banner: "FAJAR EMAS — AIR DANAU BATUR BERKILAU" },
];

// Six hotbar upgrades bought with score (keys 1-6).
export const HOTBAR_UPGRADES = [
  { key: "1", id: "bendungan", name: "BENDUNGAN", cost: 300, desc: "+40% tangki air sayap" },
  { key: "2", id: "kincir", name: "KINCIR", cost: 350, desc: "isi air dari awan 2x" },
  { key: "3", id: "layar", name: "LAYAR MUSON", cost: 400, desc: "gust jadi dorongan naik" },
  { key: "4", id: "bambu", name: "RANGKA BAMBU", cost: 450, desc: "+35 lambung pesawat" },
  { key: "5", id: "pelangi", name: "HUJAN PELANGI", cost: 600, desc: "hujan 2x lebar, 2x skor" },
  { key: "6", id: "dewi", name: "BERKAT DEWI SRI", cost: 800, desc: "bahan bakar hemat 50%" },
];

export const CONTENT_COUNTS = {
  petak: SUBAK_ROUTES.length * PETAK_PER_ROUTE,
  routes: SUBAK_ROUTES.length,
  weather: WEATHER_PATTERNS.length,
  upgrades: HOTBAR_UPGRADES.length,
};
