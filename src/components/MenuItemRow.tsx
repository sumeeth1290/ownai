"use client";

import Image from "next/image";
import { useState } from "react";
import { VegDot } from "@/components/VegDot";
import { useCart } from "@/context/CartContext";
import { inr } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export function MenuItemRow({
  item,
  restaurantId,
}: {
  item: MenuItem;
  restaurantId: string;
}) {
  const { addItem, items, setQty } = useCart();
  const [error, setError] = useState("");
  const line = items.find((l) => l.menuItemId === item.id);

  function add() {
    const result = addItem(item, restaurantId);
    setError(result.error ?? "");
  }

  return (
    <div className="flex gap-4 border-b border-stone-100 py-5">
      <div className="min-w-0 flex-1">
        <VegDot veg={item.veg} />
        <h4 className="mt-1 font-semibold text-stone-900">{item.name}</h4>
        <p className="mt-1 text-sm font-medium text-stone-800">{inr(item.price)}</p>
        {item.bestseller ? (
          <p className="mt-1 text-xs font-semibold text-amber-700">Bestseller</p>
        ) : null}
        <p className="mt-2 line-clamp-2 text-sm text-stone-500">{item.description}</p>
        {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
      </div>
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl">
        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="112px" />
        <div className="absolute inset-x-2 bottom-2">
          {line ? (
            <div className="flex items-center justify-between rounded-lg bg-white shadow">
              <button
                className="px-3 py-1.5 text-sm font-bold text-[#FF5200]"
                onClick={() => setQty(item.id, line.qty - 1)}
              >
                −
              </button>
              <span className="text-sm font-bold">{line.qty}</span>
              <button
                className="px-3 py-1.5 text-sm font-bold text-[#FF5200]"
                onClick={() => setQty(item.id, line.qty + 1)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={add}
              className="w-full rounded-lg bg-white py-1.5 text-sm font-bold text-[#FF5200] shadow"
            >
              ADD
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
