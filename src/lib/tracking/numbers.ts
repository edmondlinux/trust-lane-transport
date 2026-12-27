/** Rules for what people type into the tracking form. */
export const maxNumbers = 10;
const validNumber = /^[A-Z0-9]+(-[A-Z0-9]+)*$/;

function isValid(number: string) {
  return number.length >= 8 && number.length <= 30 && validNumber.test(number);
}

/** Without 0, 1, I and O, which are easy to mix up. */
const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
/** What a number for a new shipment looks like. */
export const newNumber = new RegExp(`^TLT(-[${alphabet}]{4}){3}$`);

/** Makes a number for a new shipment. 12 random characters can't be guessed. */
export function makeTrackingNumber() {
  // There are 32 letters and digits, so every byte is as likely to give each of them.
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const text = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return `TLT-${text.slice(0, 4)}-${text.slice(4, 8)}-${text.slice(8)}`;
}

/**
 * Our own numbers get their dashes back, however they were typed: TLT-7K3M-Q9XP-2HTV.
 * Shipments from before the company had its name start with GNX.
 */
function tidy(number: string) {
  const own = /^(TLT|GNX)([A-Z0-9]{4})([A-Z0-9]{4})([A-Z0-9]{4})$/.exec(
    number.replaceAll("-", ""),
  );
  return own ? own.slice(1).join("-") : number;
}

export type TrackingInput = {
  numbers: string[];
  /** What to tell the person when the input can't be used. */
  problem?: string;
};

/**
 * Reads one or more tracking numbers. Commas, semicolons and new lines separate
 * them. Spaces separate them too, unless they only group one number's digits.
 */
export function readTrackingInput(input: string): TrackingInput {
  const numbers = input
    .toUpperCase()
    .split(/[,;\n]+/)
    .flatMap((chunk) => {
      const words = chunk.trim().split(/\s+/).filter(Boolean);
      return words.length > 1 && words.every(isValid) ? words : [words.join("")];
    })
    .filter(Boolean);
  const unique = [...new Set(numbers.map(tidy))];

  if (unique.length === 0) {
    return { numbers: [], problem: "Enter a tracking number to see where your package is." };
  }
  if (unique.length > maxNumbers) {
    return {
      numbers: [],
      problem: `You entered ${unique.length} numbers. Track up to ${maxNumbers} at a time.`,
    };
  }
  const wrong = unique.find((number) => !isValid(number));
  if (wrong) {
    const shown = wrong.length > 30 ? `${wrong.slice(0, 30)}…` : wrong;
    return {
      numbers: [],
      problem: `Check “${shown}”. Tracking numbers have 8 to 30 letters, digits and dashes.`,
    };
  }
  return { numbers: unique };
}
