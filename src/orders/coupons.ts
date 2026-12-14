export interface Coupon {
  code: string;
  type: 'percent' | 'flat';
  value: number;
}

const COUPONS: Coupon[] = [
  { code: 'SAVE10', type: 'percent', value: 10 },
  { code: 'FLAT20', type: 'flat', value: 20 },
];

export function findCoupon(code: string): Coupon | undefined {
  return COUPONS.find((c) => c.code === code.toUpperCase());
}

/** The discount a coupon gives on an amount. Never more than the amount. */
export function discountFor(coupon: Coupon, amount: number): number {
  const discount =
    coupon.type === 'percent' ? (amount * coupon.value) / 100 : coupon.value;
  return Math.min(discount, amount);
}
