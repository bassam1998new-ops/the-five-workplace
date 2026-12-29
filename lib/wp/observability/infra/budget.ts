export function minuteBudget(limit: number): (now: number) => boolean {
  let minute = -1;
  let used = 0;
  return (now) => {
    const next = Math.floor(now / 60_000);
    if (next !== minute) {
      minute = next;
      used = 0;
    }
    if (used >= limit) return false;
    used += 1;
    return true;
  };
}
