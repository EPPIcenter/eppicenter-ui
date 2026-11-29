/**
 * The colour roles a component can take. Statuses mean something: success, danger, warning, info.
 * neutral is for plain labels. The categories sort things without judging them (entity types, groups);
 * use them in order so that six labels never share a hue.
 */
export const TONES = [
  "success",
  "danger",
  "warning",
  "info",
  "neutral",
  "category-1",
  "category-2",
  "category-3",
  "category-4",
  "category-5",
  "category-6",
] as const;

export type Tone = (typeof TONES)[number];

/** The class that gives an element a tone's --app-tone-* variables (see components/tone.css). */
export function toneClassName(tone: Tone): string {
  return `app-tone-${tone}`;
}
