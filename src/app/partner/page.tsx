"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { inr, relativeTime } from "@/lib/format";
import { getRestaurant } from "@/lib/seed";
import type { Order, OrderStatus } from "@/lib/types";

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: "accepted",
  accepted: "preparing",
  preparing: "ready",
};

export default function PartnerPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/orders");
    if (res.ok) {
      const data = (await res.json()) as { orders: Order[] };
      setOrders(data.orders);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "restaurant" || user?.role === "admin") void load();
    const t = setInterval(() => void load(), 4000);
    return () => clearInterval(t);
  }, [user, load]);

  async function setStatus(id: string, status: OrderStatus) {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) setError(data.error || "Update failed");
    else {
      setError("");
      await load();
    }
  }

  if (loading) return <p>Loading…</p>;
  if (!user || (user.role !== "restaurant" && user.role !== "admin")) {
    return (
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold">Restaurant partner</h1>
        <p className="mt-2 text-stone-600">
          Log in as <strong>restaurant@bitego.com</strong> / demo123 to manage Hyderabad House
          orders, or <strong>pizza@bitego.com</strong> for Pizza Piazza.
        </p>
        <a href="/login" className="mt-4 inline-block font-bold text-[#FF5200]">
          Go to login
        </a>
      </div>
    );
  }

  const restaurant = user.restaurantId ? getRestaurant(user.restaurantId) : null;
  const live = orders.filter((o) => !["delivered", "cancelled"].includes(o.status));

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Kitchen dashboard</h1>
      <p className="text-stone-500">{restaurant?.name ?? "All restaurants"} · live incoming orders</p>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
      <div className="mt-6 grid gap-4">
        {live.map((order) => {
          const next = NEXT[order.status];
          return (
            <article key={order.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{order.id}</p>
                  <p className="text-sm text-stone-500">{relativeTime(order.createdAt)}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase">
                  {order.status.replaceAll("_", " ")}
                </span>
              </div>
              <ul className="mt-3 text-sm">
                {order.items.map((i) => (
                  <li key={i.menuItemId}>
                    {i.qty}× {i.name}
                  </li>
                ))}
              </ul>
              {order.notes ? <p className="mt-2 text-sm italic text-stone-500">Note: {order.notes}</p> : null}
              <p className="mt-2 font-semibold">{inr(order.grandTotal)}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {next ? (
                  <button
                    onClick={() => void setStatus(order.id, next)}
                    className="rounded-lg bg-[#FF5200] px-4 py-2 text-sm font-bold text-white"
                  >
                    Mark {next.replaceAll("_", " ")}
                  </button>
                ) : (
                  <p className="text-sm text-emerald-700">Waiting for a rider to pick up.</p>
                )}
                {["placed", "accepted"].includes(order.status) ? (
                  <button
                    onClick={() => void setStatus(order.id, "cancelled")}
                    className="rounded-lg border px-4 py-2 text-sm font-semibold text-red-600"
                  >
                    Reject
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
        {!live.length ? <p className="text-stone-500">No live orders. Place one from the customer app.</p> : null}
      </div>
      <h2 className="mt-10 font-extrabold">History</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {orders
          .filter((o) => ["delivered", "cancelled"].includes(o.status))
          .map((o) => (
            <li key={o.id} className="rounded-xl bg-white p-3">
              {o.id} · {o.status} · {inr(o.grandTotal)}
            </li>
          ))}
      </ul>
    </div>
  );
}
