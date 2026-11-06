import type { CityPreset } from "./types.ts";

export const INDONESIA_CITIES: CityPreset[] = [
  // Jawa
  { id: "jkt", name: "Jakarta", province: "DKI Jakarta", latitude: -6.2088, longitude: 106.8456, timezone: "Asia/Jakarta" },
  { id: "sby", name: "Surabaya", province: "Jawa Timur", latitude: -7.2575, longitude: 112.7521, timezone: "Asia/Jakarta" },
  { id: "bdg", name: "Bandung", province: "Jawa Barat", latitude: -6.9175, longitude: 107.6191, timezone: "Asia/Jakarta" },
  { id: "smg", name: "Semarang", province: "Jawa Tengah", latitude: -6.9667, longitude: 110.4167, timezone: "Asia/Jakarta" },
  { id: "jog", name: "Yogyakarta", province: "DI Yogyakarta", latitude: -7.7956, longitude: 110.3695, timezone: "Asia/Jakarta" },
  { id: "mlg", name: "Malang", province: "Jawa Timur", latitude: -7.9666, longitude: 112.6326, timezone: "Asia/Jakarta" },
  { id: "bgr", name: "Bogor", province: "Jawa Barat", latitude: -6.5971, longitude: 106.8060, timezone: "Asia/Jakarta" },
  { id: "tgr", name: "Tangerang", province: "Banten", latitude: -6.1783, longitude: 106.6319, timezone: "Asia/Jakarta" },
  { id: "bks", name: "Bekasi", province: "Jawa Barat", latitude: -6.2383, longitude: 106.9756, timezone: "Asia/Jakarta" },
  { id: "slo", name: "Surakarta (Solo)", province: "Jawa Tengah", latitude: -7.5755, longitude: 110.8243, timezone: "Asia/Jakarta" },

  // Sumatera
  { id: "mdn", name: "Medan", province: "Sumatera Utara", latitude: 3.5952, longitude: 98.6722, timezone: "Asia/Jakarta" },
  { id: "plb", name: "Palembang", province: "Sumatera Selatan", latitude: -2.9761, longitude: 104.7754, timezone: "Asia/Jakarta" },
  { id: "pdg", name: "Padang", province: "Sumatera Barat", latitude: -0.9471, longitude: 100.4172, timezone: "Asia/Jakarta" },
  { id: "pku", name: "Pekanbaru", province: "Riau", latitude: 0.5071, longitude: 101.4478, timezone: "Asia/Jakarta" },
  { id: "btm", name: "Batam", province: "Kepulauan Riau", latitude: 1.1293, longitude: 104.0529, timezone: "Asia/Jakarta" },
  { id: "bna", name: "Banda Aceh", province: "Aceh", latitude: 5.5483, longitude: 95.3238, timezone: "Asia/Jakarta" },
  { id: "lpg", name: "Bandar Lampung", province: "Lampung", latitude: -5.4500, longitude: 105.2667, timezone: "Asia/Jakarta" },

  // Sulawesi, Bali, Nusa Tenggara
  { id: "mks", name: "Makassar", province: "Sulawesi Selatan", latitude: -5.1477, longitude: 119.4327, timezone: "Asia/Makassar" },
  { id: "mnd", name: "Manado", province: "Sulawesi Utara", latitude: 1.4748, longitude: 124.8428, timezone: "Asia/Makassar" },
  { id: "dps", name: "Denpasar", province: "Bali", latitude: -8.6705, longitude: 115.2126, timezone: "Asia/Makassar" },
  { id: "mtm", name: "Mataram", province: "Nusa Tenggara Barat", latitude: -8.5833, longitude: 116.1167, timezone: "Asia/Makassar" },
  { id: "kpg", name: "Kupang", province: "Nusa Tenggara Timur", latitude: -10.1772, longitude: 123.6070, timezone: "Asia/Makassar" },

  // Kalimantan & Timur
  { id: "ptk", name: "Pontianak", province: "Kalimantan Barat", latitude: -0.0263, longitude: 109.3425, timezone: "Asia/Jakarta" },
  { id: "bjm", name: "Banjarmasin", province: "Kalimantan Selatan", latitude: -3.3194, longitude: 114.5908, timezone: "Asia/Makassar" },
  { id: "bpn", name: "Balikpapan", province: "Kalimantan Timur", latitude: -1.2654, longitude: 116.8312, timezone: "Asia/Makassar" },
  { id: "smd", name: "Samarinda", province: "Kalimantan Timur", latitude: -0.5021, longitude: 117.1537, timezone: "Asia/Makassar" },
  { id: "amb", name: "Ambon", province: "Maluku", latitude: -3.6547, longitude: 128.1906, timezone: "Asia/Jayapura" },
  { id: "jyp", name: "Jayapura", province: "Papua", latitude: -2.5337, longitude: 140.7181, timezone: "Asia/Jayapura" },

  // Internasional
  { id: "makkah", name: "Makkah", province: "Saudi Arabia", latitude: 21.4225, longitude: 39.8262, timezone: "Asia/Riyadh" },
  { id: "madinah", name: "Madinah", province: "Saudi Arabia", latitude: 24.5247, longitude: 39.5692, timezone: "Asia/Riyadh" },
  { id: "kl", name: "Kuala Lumpur", province: "Malaysia", latitude: 3.1390, longitude: 101.6869, timezone: "Asia/Kuala_Lumpur" },
  { id: "sg", name: "Singapore", province: "Singapore", latitude: 1.3521, longitude: 103.8198, timezone: "Asia/Singapore" },
  { id: "ldn", name: "London", province: "United Kingdom", latitude: 51.5074, longitude: -0.1278, timezone: "Europe/London" },
  { id: "tky", name: "Tokyo", province: "Japan", latitude: 35.6762, longitude: 139.6503, timezone: "Asia/Tokyo" },
];

export const ALL_CITIES = INDONESIA_CITIES;
