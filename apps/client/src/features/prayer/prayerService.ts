import { INDONESIA_CITIES, calculatePrayerTimes } from "@khatmine/domain";

export interface PrayerTime {
  name: string;
  at: string;
  active?: boolean;
}

export function getActualPrayerTimes(cityName: string = "Jakarta"): { city: string; times: PrayerTime[]; nextPrayer: { name: string; time: string } } {
  const city = INDONESIA_CITIES.find(c => c.name.toLowerCase() === cityName.toLowerCase()) || INDONESIA_CITIES[0];
  const res = calculatePrayerTimes(city);

  const timesList: PrayerTime[] = [
    { name: "Subuh", at: res.times.fajr, active: res.nextPrayer.name === "Subuh" },
    { name: "Terbit", at: res.times.sunrise, active: res.nextPrayer.name === "Terbit" },
    { name: "Dzuhur", at: res.times.dhuhr, active: res.nextPrayer.name === "Dzuhur" },
    { name: "Ashar", at: res.times.asr, active: res.nextPrayer.name === "Ashar" },
    { name: "Maghrib", at: res.times.maghrib, active: res.nextPrayer.name === "Maghrib" },
    { name: "Isya", at: res.times.isha, active: res.nextPrayer.name === "Isya" },
  ];

  return {
    city: city.name,
    times: timesList,
    nextPrayer: res.nextPrayer,
  };
}

// Backward compatibility export
export const getDemoPrayerTimes = () => getActualPrayerTimes().times;
