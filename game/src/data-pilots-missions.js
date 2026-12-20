// data-pilots-missions.js — six named subak pilots, nine mission kinds, eighteen feats.
// Counts in the title and footer are read from these tables, never typed by hand twice.

export const SUBAK_PILOTS = [
  { name: "Made Wirawan", home: "Tegallalang", trait: "tangan tenang di gust muson", color: "#ffb347" },
  { name: "Nyoman Sari", home: "Jatiluwih", trait: "hujan paling tepat sasaran", color: "#7ee08a" },
  { name: "Ketut Ardana", home: "Kintamani", trait: "berani menyendok Danau Batur", color: "#6fd3e7" },
  { name: "Wayan Lestari", home: "Sidemen", trait: "hemat bahan bakar", color: "#f2e38a" },
  { name: "Putu Mahendra", home: "Munduk", trait: "ahli cincin target sempit", color: "#e78ac3" },
  { name: "Kadek Pramana", home: "Sembalun", trait: "pendarat landasan sawah", color: "#a8b8ff" },
];

// Nine mission kinds rotate; each names a different goal so no two legs fly the same.
export const MISSION_KINDS = [
  { id: "hujan3", name: "HUJANI 3 PETAK KERING", goal: 3, unit: "petak", reward: 450, hint: "Space di atas petak emas" },
  { id: "sendok", name: "SENDOK DANAU BATUR", goal: 1, unit: "sendokan", reward: 300, hint: "F rendah di atas danau biru" },
  { id: "cincin", name: "TEMBUS 4 CINCIN TARGET", goal: 4, unit: "cincin", reward: 500, hint: "lewati cincin emas di depan" },
  { id: "mendarat", name: "MENDARAT DI LANDASAN SAWAH", goal: 1, unit: "pendaratan", reward: 600, hint: "pelan + rendah di strip putih" },
  { id: "panen", name: "ANTAR GABAH KE PANEN RAYA", goal: 2, unit: "petak hijau", reward: 550, hint: "hujani lalu terbang ke gapura" },
  { id: "muson", name: "TUNGGANGI GUST MUSON", goal: 5, unit: "detik gust", reward: 400, hint: "bertahan saat banner muson" },
  { id: "awan", name: "PANEN AIR DARI AWAN", goal: 60, unit: "% air awan", reward: 350, hint: "terbang menembus awan gerimis" },
  { id: "hemat", name: "TERBANG HEMAT 800 M", goal: 800, unit: "meter", reward: 380, hint: "sayap kering = ringan = hemat" },
  { id: "dewi", name: "BERKAT DEWI SRI: 5 PETAK", goal: 5, unit: "petak", reward: 900, hint: "rangkaian hujan tanpa meleset" },
];

// Eighteen feats, unlocked once each, toasted on screen.
export const FEATS = [
  { id: "hujan-pertama", name: "Hujan Pertama", desc: "hujani petak kering pertamamu" },
  { id: "tepat", name: "Hujan Tepat!", desc: "hujan persis di tengah cincin" },
  { id: "sendok-batur", name: "Sendok Batur", desc: "isi sayap dari Danau Batur" },
  { id: "awan-pertama", name: "Panen Awan", desc: "isi air menembus awan" },
  { id: "cincin-5", name: "Penembus Cincin", desc: "5 cincin target tertembus" },
  { id: "cincin-15", name: "Jarum Subak", desc: "15 cincin target tertembus" },
  { id: "mendarat", name: "Mendarat di Sawah", desc: "pendaratan mulus di landasan" },
  { id: "panen-raya", name: "Panen Raya", desc: "selesaikan misi antar gabah" },
  { id: "muson", name: "Penunggang Muson", desc: "selamat dari gust muson" },
  { id: "badai", name: "Lolos Badai Agung", desc: "bertahan di badai petir" },
  { id: "petak-10", name: "Sepuluh Petak Hijau", desc: "10 petak berubah hijau" },
  { id: "petak-25", name: "Dua Puluh Lima Petak", desc: "25 petak berubah hijau" },
  { id: "ringan", name: "Sayap Kering Ringan", desc: "menanjak 300 m dengan sayap kering" },
  { id: "berat", name: "Sayap Penuh Menukik", desc: "menukik cepat sayap penuh air" },
  { id: "hemat", name: "Terbang Hemat", desc: "800 m tanpa mengisi bahan bakar" },
  { id: "upgrade-3", name: "Tukang Bendungan", desc: "beli 3 upgrade hotbar" },
  { id: "skor-5000", name: "Lima Ribu Gabah", desc: "skor mencapai 5.000" },
  { id: "rute-selesai", name: "Satu Rute Subak Tuntas", desc: "semua petak satu rute hijau" },
];

export const MISSION_COUNTS = {
  pilots: SUBAK_PILOTS.length,
  missions: MISSION_KINDS.length,
  feats: FEATS.length,
};
