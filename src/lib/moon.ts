const SYNODIC_MONTH = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);

export type MoonData = {
  phaseName: string;
  illumination: number;
  age: number;
};

export function getMoonData(date = new Date()): MoonData {
  const days = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000;
  const age = ((days % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const fraction = age / SYNODIC_MONTH;
  const illumination = Math.round((1 - Math.cos(2 * Math.PI * fraction)) * 50);

  const names = [
    "New moon",
    "Waxing crescent",
    "First quarter",
    "Waxing gibbous",
    "Full moon",
    "Waning gibbous",
    "Last quarter",
    "Waning crescent",
  ];
  const index = Math.floor((fraction * 8 + 0.5)) % 8;

  return { phaseName: names[index], illumination, age };
}
