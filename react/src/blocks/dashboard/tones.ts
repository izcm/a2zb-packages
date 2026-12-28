// how much attention a value requires, from 0 (none) to 3 (highest)
export const TONES = [
  "neutral", // no level: can't be tied to any of the other tones
  "safe", // 0: clear to proceed
  "advisory", // 1: worth noticing
  "caution", // 2: should be reviewed
  "critical", // 3: must be reviewed
  "empty", // no level: should not take any attention
] as const;

// "neutral" | "safe" | "advisory" | "caution" | "critical" | "empty"
export type Tone = (typeof TONES)[number];

// returns empty when the count is 0 or undefined, otherwise the given tone
export function zeroSafeTone(count: number | undefined, tone: Tone): Tone {
  return (count ?? 0) === 0 ? "empty" : tone;
}
