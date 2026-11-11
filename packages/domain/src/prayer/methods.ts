import { CalculationMethod, CalculationParameters, Madhab } from "adhan";
import type { PrayerMadhab } from "./types.ts";

export interface CalculationMethodDef {
  id: string;
  name: string;
  description: string;
  createParams: () => CalculationParameters;
}

export const PRAYER_CALCULATION_METHODS: Record<string, CalculationMethodDef> = {
  kemenag: {
    id: "kemenag",
    name: "Kementerian Agama RI (Kemenag)",
    description: "Fajr 20°, Isha 18°, +2m ikhtiyat",
    createParams: () => {
      const p = CalculationMethod.Singapore();
      p.fajrAngle = 20;
      p.ishaAngle = 18;
      p.adjustments.fajr = 2;
      p.adjustments.sunrise = -2;
      p.adjustments.dhuhr = 2;
      p.adjustments.asr = 2;
      p.adjustments.maghrib = 2;
      p.adjustments.isha = 2;
      return p;
    },
  },
  singapore: {
    id: "singapore",
    name: "MUIS Singapura",
    description: "Majlis Ugama Islam Singapura (Fajr 20°, Isha 18°)",
    createParams: () => CalculationMethod.Singapore(),
  },
  jakim: {
    id: "jakim",
    name: "JAKIM Malaysia",
    description: "Jabatan Kemajuan Islam Malaysia (Fajr 20°, Isha 18°)",
    createParams: () => {
      const p = CalculationMethod.Singapore();
      p.fajrAngle = 20;
      p.ishaAngle = 18;
      return p;
    },
  },
  mwl: {
    id: "mwl",
    name: "Muslim World League (MWL)",
    description: "Fajr 18°, Isha 17°",
    createParams: () => CalculationMethod.MuslimWorldLeague(),
  },
  egyptian: {
    id: "egyptian",
    name: "Egyptian General Authority of Survey",
    description: "Fajr 19.5°, Isha 17.5°",
    createParams: () => CalculationMethod.Egyptian(),
  },
  karachi: {
    id: "karachi",
    name: "University of Islamic Sciences, Karachi",
    description: "Fajr 18°, Isha 18°",
    createParams: () => CalculationMethod.Karachi(),
  },
  umm_al_qura: {
    id: "umm_al_qura",
    name: "Umm Al-Qura University, Makkah",
    description: "Fajr 18.5°, Isha +90m",
    createParams: () => CalculationMethod.UmmAlQura(),
  },
  dubai: {
    id: "dubai",
    name: "Dubai (UAE)",
    description: "Fajr 18.2°, Isha 18.2°",
    createParams: () => CalculationMethod.Dubai(),
  },
  qatar: {
    id: "qatar",
    name: "Qatar",
    description: "Fajr 18°, Isha +90m",
    createParams: () => CalculationMethod.Qatar(),
  },
  kuwait: {
    id: "kuwait",
    name: "Kuwait",
    description: "Fajr 18°, Isha 17.5°",
    createParams: () => CalculationMethod.Kuwait(),
  },
  moonsighting: {
    id: "moonsighting",
    name: "Moonsighting Committee Worldwide",
    description: "Fajr 18°, Isha 18°",
    createParams: () => CalculationMethod.MoonsightingCommittee(),
  },
  isna: {
    id: "isna",
    name: "ISNA (Islamic Society of North America)",
    description: "Fajr 15°, Isha 15°",
    createParams: () => CalculationMethod.NorthAmerica(),
  },
  tehran: {
    id: "tehran",
    name: "Institute of Geophysics, University of Tehran",
    description: "Fajr 17.7°, Isha 14°",
    createParams: () => CalculationMethod.Tehran(),
  },
  turkey: {
    id: "turkey",
    name: "Diyanet İşleri Başkanlığı (Turkey)",
    description: "Fajr 18°, Isha 17°",
    createParams: () => CalculationMethod.Turkey(),
  },
  uoif: {
    id: "uoif",
    name: "UOIF (Union des Organisations Islamiques de France)",
    description: "Fajr 12°, Isha 12°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 12;
      p.ishaAngle = 12;
      return p;
    },
  },
  london_unified: {
    id: "london_unified",
    name: "London Unified Prayer Timetable",
    description: "Fajr 12°, Isha 12° with seasonal adjustments",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 12;
      p.ishaAngle = 12;
      return p;
    },
  },
  jordan: {
    id: "jordan",
    name: "Ministry of Awqaf (Jordan)",
    description: "Fajr 18°, Isha 18°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 18;
      p.ishaAngle = 18;
      return p;
    },
  },
  morocco: {
    id: "morocco",
    name: "Ministry of Habous (Morocco)",
    description: "Fajr 19°, Isha 17°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 19;
      p.ishaAngle = 17;
      return p;
    },
  },
  tunisia: {
    id: "tunisia",
    name: "Ministry of Religious Affairs (Tunisia)",
    description: "Fajr 18°, Isha 18°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 18;
      p.ishaAngle = 18;
      return p;
    },
  },
  algeria: {
    id: "algeria",
    name: "Ministry of Religious Affairs (Algeria)",
    description: "Fajr 18°, Isha 17°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 18;
      p.ishaAngle = 17;
      return p;
    },
  },
  russia: {
    id: "russia",
    name: "Spiritual Administration of Muslims of Russia",
    description: "Fajr 16°, Isha 15°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 16;
      p.ishaAngle = 15;
      return p;
    },
  },
  custom_18_17: {
    id: "custom_18_17",
    name: "Standard Gulf / Middle East (18° / 17°)",
    description: "Fajr 18°, Isha 17°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 18;
      p.ishaAngle = 17;
      return p;
    },
  },
  custom_18_16_5: {
    id: "custom_18_16_5",
    name: "Custom Angles 18° - 16.5°",
    description: "Fajr 18°, Isha 16.5°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 18;
      p.ishaAngle = 16.5;
      return p;
    },
  },
  custom_19_18: {
    id: "custom_19_18",
    name: "Custom Angles 19° - 18°",
    description: "Fajr 19°, Isha 18°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 19;
      p.ishaAngle = 18;
      return p;
    },
  },
  custom_19_19: {
    id: "custom_19_19",
    name: "Custom Angles 19° - 19°",
    description: "Fajr 19°, Isha 19°",
    createParams: () => {
      const p = CalculationMethod.Other();
      p.fajrAngle = 19;
      p.ishaAngle = 19;
      return p;
    },
  },
};

export function getCalculationParameters(methodKey?: string, madhabKey?: PrayerMadhab): CalculationParameters {
  const normalizedMethod = (methodKey || "kemenag").toLowerCase();
  const methodDef = PRAYER_CALCULATION_METHODS[normalizedMethod] || PRAYER_CALCULATION_METHODS.kemenag;
  const params = methodDef.createParams();

  if (madhabKey === "hanafi") {
    params.madhab = Madhab.Hanafi;
  } else {
    params.madhab = Madhab.Shafi;
  }

  return params;
}
