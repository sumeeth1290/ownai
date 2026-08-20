"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { inr, relativeTime } from "@/lib/format";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/orders");
    if (res.ok) {
      const data = (await res.json()) as { orders: Order[] };
      setOrders(data.orders);
    }
  }, []);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/orders");
  }, [loading, user, router]);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Past orders</h1>
      <div className="mt-4 space-y-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm"
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-xl">
              <Image src={order.restaurantImage} alt="" fill className="object-cover" sizes="64px" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <p className="font-bold">{order.restaurantName}</p>
                <p className="text-sm font-semibold">{inr(order.grandTotal)}</p>
              </div>
              <p className="truncate text-sm text-stone-500">
                {order.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
              </p>
              <p className="mt-1 text-xs capitalize text-stone-400">
                {order.status.replaceAll("_", " ")} · {relativeTime(order.createdAt)}
              </p>
            </div>
          </Link>
        ))}
        {!orders.length ? <p className="text-stone-500">No orders yet.</p> : null}
      </div>
    </div>
  );
}
