# Khatmine Core Data & Datasets

Direktori dataset resmi Al-Qur'an, Tafsir, Terjemahan, dan Dzikir/Doa untuk proyek Khatmine.
Dicadangkan secara otomatis oleh Duplicacy di bawah /home/user_06/projects/.

## Struktur Direktori

khatmine-data/
├── mushaf/
│   ├── mushaf_makkah_5.db      # Master SQLite (604 hal, 6.236 ayat, 13.252 bounding box hotspots)
│   ├── pages_svg/              # 604 file Vector SVG murni (1352x2170 px)
│   ├── pages_png/              # 604 file Scan PNG High-Res
│   └── pages_json/             # 604 file JSON metadata per halaman
├── azkar/
│   ├── muyassar.db             # SQLite Tafsir Al-Muyassar 30 juz (6.236 ayat)
│   ├── quran.realm             # Database objek biner Al-Qur'an (teks uthmani, page, chapter, verse)
│   ├── fonts/                  # Font resmi (QuranFont.otf, quran_titles.ttf, quran_numbers.ttf)
│   ├── json/                   # 17 file JSON dzikir & doa harian (Hisnul Muslim, Pagi, Petang, Sholat)
│   └── translations/           # 15 file CSV terjemahan 30 juz lengkap (termasuk 3 versi Indonesia)
└── docs/                       # 22 file dokumentasi hasil deep REA & arsitektur teknis Khatmine

## Panduan Integrasi Cepat

1. Mobile Reader (Reflowable): Gunakan teks ayat dari azkar/muyassar.db atau azkar/quran.realm + font azkar/fonts/QuranFont.otf. Pasangkan dengan terjemahan azkar/translations/id_mjmaa.csv (Kemenag).
2. Mushaf Page View (Tablet/Desktop): Gunakan vector SVG dari mushaf/pages_svg/ atau PNG mushaf/pages_png/ yang dipetakan dengan koordinat CSS inset persentase di mushaf/mushaf_makkah_5.db.
3. Modul Dzikir: Load langsung file JSON di azkar/json/ (asoon.json, amoon.json, afterprayer.json, alladya.json).
