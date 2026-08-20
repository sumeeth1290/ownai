"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { inr } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  ready: "picked_up",
  picked_up: "on_the_way",
  on_the_way: "delivered",
};

export default function RiderPage() {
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
    if (user?.role === "rider" || user?.role === "admin") void load();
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
  if (!user || (user.role !== "rider" && user.role !== "admin")) {
    return (
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold">Ride with BiteGo</h1>
        <p className="mt-2 text-stone-600">
          Log in as <strong>rider@bitego.com</strong> / demo123 to pick up ready orders and deliver
          them.
        </p>
        <a href="/login" className="mt-4 inline-block font-bold text-[#FF5200]">
          Go to login
        </a>
      </div>
    );
  }

  const available = orders.filter((o) => o.status === "ready" && !o.riderId);
  const mine = orders.filter((o) => o.riderId === user.id && o.status !== "delivered");

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Rider app</h1>
      <p className="text-stone-500">Hello {user.name} · pick up from kitchens that marked ready</p>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}

      <h2 className="mt-6 font-extrabold">Available pickups</h2>
      <div className="mt-3 grid gap-3">
        {available.map((o) => (
          <article key={o.id} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-bold">{o.restaurantName}</p>
            <p className="text-sm text-stone-500">
              Drop: {o.address.line1}, {o.address.area}
            </p>
            <p className="mt-1 text-sm">{inr(o.grandTotal)} · {o.paymentMethod.toUpperCase()}</p>
            <button
              onClick={() => void setStatus(o.id, "picked_up")}
              className="mt-3 rounded-lg bg-[#FF5200] px-4 py-2 text-sm font-bold text-white"
            >
              Accept pickup
            </button>
          </article>
        ))}
        {!available.length ? <p className="text-sm text-stone-500">No bags waiting right now.</p> : null}
      </div>

      <h2 className="mt-8 font-extrabold">My deliveries</h2>
      <div className="mt-3 grid gap-3">
        {mine.map((o) => {
          const next = NEXT[o.status];
          return (
            <article key={o.id} className="rounded-2xl bg-white p-4 shadow-sm">
              <p className="font-bold">{o.restaurantName}</p>
              <p className="text-sm capitalize text-stone-500">{o.status.replaceAll("_", " ")}</p>
              <p className="text-sm">
                {o.address.line1}, {o.address.area}, {o.address.pincode}
              </p>
              {next ? (
                <button
                  onClick={() => void setStatus(o.id, next)}
                  className="mt-3 rounded-lg bg-stone-900 px-4 py-2 text-sm font-bold text-white"
                >
                  Mark {next.replaceAll("_", " ")}
                </button>
              ) : null}
            </article>
          );
        })}
        {!mine.length ? <p className="text-sm text-stone-500">No active deliveries.</p> : null}
      </div>
    </div>
  );
}
