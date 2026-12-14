/** Rounds an amount to 2 decimal places (cents / paise). */
export function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}
