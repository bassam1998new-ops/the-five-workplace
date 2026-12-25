export function label(count: number): string {
  if (count === 0) {
    const none = "none";
    return none;
  }
  if (count === 1) {
    const one = "one";
    return one;
  }
  const many = "many";
  return many;
}
