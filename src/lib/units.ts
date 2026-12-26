/**
 * How a package is measured. Staff type its weight and size in any of these units, the
 * database has kilograms and centimetres, and customers read the units of their own region.
 */
export const weightUnits = {
  kg: { name: "Kilograms", size: 1, other: "lb" },
  g: { name: "Grams", size: 0.001, other: "oz" },
  t: { name: "Tonnes", size: 1000, other: "lb" },
  lb: { name: "Pounds", size: 0.45359237, other: "kg" },
  oz: { name: "Ounces", size: 0.028349523125, other: "g" },
} as const;
export type WeightUnit = keyof typeof weightUnits;
export const weightUnitKeys = Object.keys(weightUnits) as [WeightUnit, ...WeightUnit[]];

export const sizeUnits = {
  cm: { name: "Centimetres", size: 1, other: "in" },
  m: { name: "Metres", size: 100, other: "ft" },
  in: { name: "Inches", size: 2.54, other: "cm" },
  ft: { name: "Feet", size: 30.48, other: "m" },
} as const;
export type SizeUnit = keyof typeof sizeUnits;
export const sizeUnitKeys = Object.keys(sizeUnits) as [SizeUnit, ...SizeUnit[]];
export type Size = { length: number; width: number; height: number };

const units = { ...weightUnits, ...sizeUnits };
type Unit = keyof typeof units;

/** What somebody typed, in kilograms or centimetres. */
export const toStored = (value: number, unit: Unit) =>
  Number((value * units[unit].size).toPrecision(15));
/** And back, without the crumbs that computers leave behind when they divide. */
export const toTyped = (stored: number, unit: Unit) =>
  Number((stored / units[unit].size).toPrecision(12));

/** Converted numbers are only as exact as people need them: 0.353, 2.76, 27.6 or 2,756. */
function rounded(value: number) {
  const digits = value < 10 ? 2 : value < 1000 ? 1 : 0;
  return value.toLocaleString(
    "en-GB",
    value < 1 ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: digits },
  );
}

/** The same weight or size as somebody typed it, and in both kinds of units. */
function textsOf(stored: number[], unit: Unit) {
  const { other } = units[unit];
  const write = (to: Unit, text: (value: number) => string) =>
    `${stored.map((one) => text(toTyped(one, to))).join(" × ")} ${to}`;
  const typed = write(unit, (value) => value.toLocaleString("en-GB", { maximumFractionDigits: 9 }));
  const converted = write(other, rounded);
  const isAmerican = ["lb", "oz", "in", "ft"].includes(unit);
  return {
    typed,
    metric: isAmerican ? converted : typed,
    american: isAmerican ? typed : converted,
  };
}

/** "12.5 kg" and "27.6 lb". Without a unit, it was typed in kilograms. */
export const weightTexts = (details: { weightKg: number; weightUnit?: WeightUnit }) =>
  textsOf([details.weightKg], details.weightUnit ?? "kg");

/** "50 × 40 × 30 cm" and "19.7 × 15.7 × 11.8 in". Without a unit, it was typed in centimetres. */
export const sizeTexts = ({ length, width, height }: Size, unit: SizeUnit = "cm") =>
  textsOf([length, width, height], unit);

/** "USD 1,250" or "USD 99.50" */
export const valueText = ({ amount, currency }: { amount: number; currency: string }) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);

/**
 * The time zones of the places that weigh in pounds: the United States with its islands,
 * Liberia and Myanmar. The language says less, because browsers all over the world are set to
 * American English.
 */
export const poundZones =
  /^(?:US\/|(?:EST5E|CST6C|MST7M|PST8P)DT$|Navajo$|America\/(?:Adak|Anchorage|Atka|Boise|Chicago|Denver|Detroit|Fort_Wayne|Indiana|Juneau|Kentucky|Knox_IN|Los_Angeles|Louisville|Menominee|Metlakatla|New_York|Nome|North_Dakota|Phoenix|Puerto_Rico|Shiprock|Sitka|St_Thomas|Virgin|Yakutat)|Pacific\/(?:Guam|Honolulu|Johnston|Midway|Pago_Pago|Saipan|Samoa)$|Africa\/Monrovia$|Liberia$|Asia\/(?:Rangoon|Yangon)$)/;
