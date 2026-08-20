"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { inr } from "@/lib/format";
import { getRestaurant } from "@/lib/seed";

export function CartBar() {
  const { itemCount, itemTotal, restaurantId } = useCart();
  if (!itemCount || !restaurantId) return null;
  const restaurant = getRestaurant(restaurantId);
  return (
    <div className="fixed inset-x-0 bottom-4 z-30 mx-auto w-[min(640px,calc(100%-2rem))]">
      <Link
        href="/cart"
        className="flex items-center justify-between rounded-2xl bg-[#1B6B3A] px-4 py-3 text-white shadow-xl"
      >
        <div>
          <p className="text-sm font-bold">
            {itemCount} item{itemCount > 1 ? "s" : ""} · {inr(itemTotal)}
          </p>
          <p className="text-xs text-emerald-100">{restaurant?.name ?? "Your cart"}</p>
        </div>
        <span className="text-sm font-extrabold uppercase tracking-wide">View cart →</span>
      </Link>
    </div>
  );
}
