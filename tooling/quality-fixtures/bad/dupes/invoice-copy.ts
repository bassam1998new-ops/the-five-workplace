export function invoiceTotalCopy(lines: readonly { price: number; quantity: number; taxRate: number }[]): number {
  let subtotal = 0;
  let tax = 0;
  for (const line of lines) {
    const amount = line.price * line.quantity;
    subtotal += amount;
    tax += amount * line.taxRate;
  }
  const rounded = Math.round((subtotal + tax) * 100) / 100;
  return rounded;
}
