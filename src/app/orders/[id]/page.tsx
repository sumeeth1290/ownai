"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { OrderTimeline } from "@/components/OrderTimeline";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { inr, relativeTime } from "@/lib/format";
import { MENU } from "@/lib/seed";
import type { Order } from "@/lib/types";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const { addItem, clear } = useCart();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/orders/${params.id}`);
    const data = (await res.json()) as { order?: Order; error?: string };
    if (res.ok && data.order) setOrder(data.order);
    else setError(data.error || "Not found");
  }, [params.id]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  useEffect(() => {
    if (!order || ["delivered", "cancelled"].includes(order.status)) return;
    const t = setInterval(() => void load(), 4000);
    return () => clearInterval(t);
  }, [order, load]);

  async function cancel() {
    const res = await fetch(`/api/orders/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    });
    const data = (await res.json()) as { order?: Order; error?: string };
    if (res.ok && data.order) setOrder(data.order);
    else setError(data.error || "Could not cancel");
  }

  function reorder() {
    if (!order) return;
    clear();
    for (const line of order.items) {
      const menuItem = MENU.find((m) => m.id === line.menuItemId);
      if (menuItem) {
        for (let i = 0; i < line.qty; i++) addItem(menuItem, order.restaurantId);
      }
    }
    router.push("/cart");
  }

  if (error) return <p className="text-red-600">{error}</p>;
  if (!order) return <p>Loading order…</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
          {order.id} · {relativeTime(order.createdAt)}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">{order.restaurantName}</h1>
        <p className="text-sm text-stone-500">
          {order.address.line1}, {order.address.area}
        </p>
        {order.riderName ? (
          <p className="mt-2 text-sm">
            Rider: <strong>{order.riderName}</strong>
          </p>
        ) : null}
        <div className="mt-6">
          <OrderTimeline status={order.status} />
        </div>
        <div className="mt-6 space-y-2 text-sm">
          {order.items.map((i) => (
            <div key={i.menuItemId} className="flex justify-between">
              <span>
                {i.name} × {i.qty}
              </span>
              <span>{inr(i.price * i.qty)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {["placed", "accepted"].includes(order.status) ? (
            <button onClick={() => void cancel()} className="rounded-lg border px-4 py-2 text-sm font-semibold text-red-600">
              Cancel order
            </button>
          ) : null}
          <button onClick={reorder} className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white">
            Reorder
          </button>
          <Link href={`/restaurant/${order.restaurantId}`} className="rounded-lg border px-4 py-2 text-sm font-semibold">
            View restaurant
          </Link>
        </div>
      </div>
      <aside className="h-fit rounded-3xl bg-white p-5 text-sm shadow-sm">
        <h2 className="font-extrabold">Bill</h2>
        <div className="mt-3 space-y-1">
          <Row k="Items" v={inr(order.itemTotal)} />
          <Row k="Delivery" v={order.deliveryFee ? inr(order.deliveryFee) : "Free"} />
          <Row k="GST" v={inr(order.tax)} />
          {order.discount ? <Row k={`Coupon ${order.coupon}`} v={`-${inr(order.discount)}`} /> : null}
          <Row k="Total" v={inr(order.grandTotal)} />
          <Row k="Payment" v={`${order.paymentMethod.toUpperCase()} · ${order.paymentStatus}`} />
        </div>
        <p className="mt-4 text-stone-500">
          Kitchen and rider dashboards update this timeline. Open /partner or /rider in another tab
          to move the order forward.
        </p>
      </aside>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-stone-500">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}
