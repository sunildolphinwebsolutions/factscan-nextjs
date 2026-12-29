function singular(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) {
    return word.slice(0, -1);
  }
  return word;
}

/**
 * Key for comparing allergy names. Ignores case, spaces, punctuation and
 * simple plurals, so "tree-nut" equals "Tree Nuts". Never shown or saved.
 */
function allergyNameKey(name: string): string {
  const lower = name.toLowerCase();
  const words = lower.match(/[\p{L}\p{M}\p{N}]+/gu);
  return words ? words.map(singular).join("") : lower.trim();
}

/** The entry of `names` that is the same allergy as `name`, if any. */
export function findSameAllergy(
  name: string,
  names: readonly string[]
): string | undefined {
  const key = allergyNameKey(name);
  return names.find((item) => allergyNameKey(item) === key);
}
