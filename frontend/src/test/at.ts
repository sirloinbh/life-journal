/** The item at `index`, or a failed test when there is none (the strictest preset types an index as possibly undefined). */
export function at<T>(list: readonly T[], index: number): T {
  const found = list[index];
  if (found === undefined) throw new Error(`No item at index ${String(index)}`);
  return found;
}
