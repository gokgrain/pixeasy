export const units = {
  length: { mm: .001, cm: .01, m: 1, km: 1000, in: .0254, ft: .3048, yd: .9144, mi: 1609.344 },
  area: { "mm²": 1e-6, "cm²": 1e-4, "m²": 1, "km²": 1e6, ha: 10000, "in²": .00064516, "ft²": .09290304, "yd²": .83612736, acre: 4046.8564224, 평: 400 / 121 },
  mass: { mg: 1e-6, g: .001, kg: 1, t: 1000, oz: .028349523125, lb: .45359237 },
  volume: { mL: .001, L: 1, "cm³": .001, "m³": 1000, "US gal": 3.785411784, "UK gal": 4.54609, "US fl oz": 3.785411784 / 128, "UK fl oz": 4.54609 / 160, "US cup": 3.785411784 / 16, "metric cup": .25 },
  temperature: { "°C": 1, "°F": 1, K: 1 },
  speed: { "m/s": 1, "km/h": 1 / 3.6, mph: .44704, kn: 1852 / 3600 },
  duration: { ms: .001, s: 1, min: 60, h: 3600, d: 86400, wk: 604800 },
  data: { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3, TiB: 1024 ** 4 },
};
export type Category = keyof typeof units;
export const categories = Object.keys(units) as Category[];
export function unitIds(category: Category) { return Object.keys(units[category]); }
export function parseValue(raw: string) {
  const input = raw.normalize("NFKC").trim().replace("−", "-").replace(",", ".");
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(input) ? Number(input) : NaN;
}
const minimum: Record<string, number> = { "°C": -273.15, "°F": -459.67, K: 0 };
export function belowZero(from: string, value: number) { return value < minimum[from]; }
export function convert(category: Category, from: string, to: string, value: number): number | null {
  const factors: Record<string, number> = units[category];
  if (!factors || !Object.hasOwn(factors, from) || !Object.hasOwn(factors, to) || !Number.isFinite(value)) return null;
  if (category !== "temperature") {
    const result = value * (factors[from] / factors[to]);
    return value >= 0 && Number.isFinite(result) && (result !== 0 || value === 0) ? result || 0 : null;
  }
  if (belowZero(from, value)) return null;
  if (from === to) return value || 0;
  const celsius = from === "°F" ? (value - 32) / 9 * 5 : from === "K" ? value - 273.15 : value;
  const result = to === "°F" ? celsius / 5 * 9 + 32 : to === "K" ? Math.max(0, celsius + 273.15) : celsius;
  return Number.isFinite(result) ? result || 0 : null;
}
export type Conversion = { category: Category; from: string; to: string; value: number };
export type HistoryEntry = Conversion & { timestamp: string };
export const historyKey = "pixeasy:unit-converter:history:v1";
export function readHistory(raw: string | null): HistoryEntry[] {
  try {
    const items: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(items)) return [];
    return items.filter(item => item && typeof item.timestamp === "string" && Number.isFinite(Date.parse(item.timestamp)) &&
      categories.includes(item.category) && convert(item.category, item.from, item.to, item.value) !== null).slice(0, 50);
  } catch { return []; }
}
export function saveConversion(history: HistoryEntry[], entry: HistoryEntry) {
  return [entry, ...history.filter(item => !sameConversion(item, entry))].slice(0, 50);
}
export function sameConversion(a: Conversion, b: Conversion) {
  return a.category === b.category && a.from === b.from && a.to === b.to && a.value === b.value;
}
