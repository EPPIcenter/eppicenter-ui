/** Joins class names, skipping empty ones. */
export function join(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
