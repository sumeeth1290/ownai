import type { Coupon } from "./types";

export const COUPONS: Coupon[] = [
  {
    code: "WELCOME50",
    description: "₹50 off on your first order",
    minOrder: 199,
    type: "flat",
    value: 50,
  },
  {
    code: "BITEGO100",
    description: "₹100 off above ₹499",
    minOrder: 499,
    type: "flat",
    value: 100,
  },
  {
    code: "FEAST30",
    description: "30% off up to ₹120",
    minOrder: 299,
    type: "percent",
    value: 30,
    maxDiscount: 120,
  },
];

export function applyCoupon(
  code: string,
  itemTotal: number,
): { error: string } | { coupon: Coupon; discount: number } {
  const coupon = COUPONS.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
  if (!coupon) return { error: "Invalid coupon code" };
  if (itemTotal < coupon.minOrder) {
    return { error: `Add ₹${coupon.minOrder - itemTotal} more to use ${coupon.code}` };
  }
  const discount =
    coupon.type === "flat"
      ? coupon.value
      : Math.min(
          Math.round((itemTotal * coupon.value) / 100),
          coupon.maxDiscount ?? Number.POSITIVE_INFINITY,
        );
  return { coupon, discount };
}
