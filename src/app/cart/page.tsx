"use client";

import Image from "next/image";
import Link from "next/link";
import { VegDot } from "@/components/VegDot";
import { useCart } from "@/context/CartContext";
import { inr } from "@/lib/format";
import { getRestaurant } from "@/lib/seed";

export default function CartPage() {
  const { items, setQty, clear, itemTotal, restaurantId } = useCart();
  const restaurant = restaurantId ? getRestaurant(restaurantId) : null;

  if (!items.length) {
    return (
      <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
        <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-stone-500">Add dishes from a restaurant to get started.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-[#FF5200] px-5 py-2.5 font-bold text-white"
        >
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">Cart</h1>
            <Link href={`/restaurant/${restaurantId}`} className="text-sm text-[#FF5200]">
              {restaurant?.name}
            </Link>
          </div>
          <button onClick={clear} className="text-sm font-semibold text-red-600">
            Clear
          </button>
        </div>
        <ul className="mt-4 divide-y">
          {items.map((line) => (
            <li key={line.menuItemId} className="flex items-center gap-3 py-4">
              <div className="relative h-16 w-16 overflow-hidden rounded-lg">
                <Image src={line.image} alt="" fill className="object-cover" sizes="64px" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <VegDot veg={line.veg} />
                  <p className="truncate font-semibold">{line.name}</p>
                </div>
                <p className="text-sm text-stone-500">{inr(line.price)}</p>
              </div>
              <div className="flex items-center rounded-lg border">
                <button className="px-3 py-1" onClick={() => setQty(line.menuItemId, line.qty - 1)}>
                  −
                </button>
                <span className="w-6 text-center text-sm font-bold">{line.qty}</span>
                <button className="px-3 py-1" onClick={() => setQty(line.menuItemId, line.qty + 1)}>
                  +
                </button>
              </div>
              <p className="w-16 text-right font-semibold">{inr(line.price * line.qty)}</p>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="font-extrabold">Bill details</h2>
        <div className="mt-3 space-y-2 text-sm">
          <Row label="Item total" value={inr(itemTotal)} />
          <Row label="Delivery fee" value="Calculated at checkout" muted />
          <Row label="GST" value="5%" muted />
        </div>
        <Link
          href="/checkout"
          className="mt-6 block rounded-xl bg-[#FF5200] py-3 text-center font-bold text-white"
        >
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className={muted ? "text-stone-500" : ""}>{label}</span>
      <span className={muted ? "text-stone-500" : "font-medium"}>{value}</span>
    </div>
  );
}
