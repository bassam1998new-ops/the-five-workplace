/** The frozen home illustration keeps each speech bubble 12px inside the visible hero. */
export function fitHomeBubble(bubble: HTMLElement, home: HTMLElement, viewportWidth: number): void {
  bubble.style.marginLeft = "";
  const halfWidth = bubble.offsetWidth / 2;
  if (halfWidth === 0) return;

  const box = home.getBoundingClientRect();
  const rect = bubble.getBoundingClientRect();
  const middle = rect.left + rect.width / 2;
  const left = Math.max(box.left, 0);
  const right = Math.min(box.right, viewportWidth);
  const over = Math.max(0, middle + halfWidth - right + 12) - Math.max(0, left + 12 - middle + halfWidth);
  if (over !== 0) bubble.style.marginLeft = `${String(-over)}px`;
}
