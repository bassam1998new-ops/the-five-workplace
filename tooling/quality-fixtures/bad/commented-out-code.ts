export function total(values: readonly number[]): number {
  // const doubled = values.map((value) => value * 2);
  // return doubled.reduce((sum, value) => sum + value, 0);
  return values.reduce((sum, value) => sum + value, 0);
}
