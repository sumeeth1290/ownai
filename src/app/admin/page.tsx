"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { inr } from "@/lib/format";
import type { Order, PublicUser, Restaurant } from "@/lib/types";

type Overview = {
  users: PublicUser[];
  orders: Order[];
  restaurants: Restaurant[];
  stats: { users: number; orders: number; restaurants: number; gmv: number };
};

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [data, setData] = useState<Overview | null>(null);

  useEffect(() => {
    if (user?.role !== "admin") return;
    void fetch("/api/admin/overview")
      .then((r) => r.json())
      .then(setData);
  }, [user]);

  if (loading) return <p>Loading…</p>;
  if (user?.role !== "admin") {
    return (
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold">Admin</h1>
        <p className="mt-2">
          Sign in as <strong>admin@bitego.com</strong> / demo123.
        </p>
        <a href="/login" className="mt-4 inline-block font-bold text-[#FF5200]">
          Go to login
        </a>
      </div>
    );
  }

  if (!data) return <p>Loading overview…</p>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold">BiteGo control centre</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <Stat label="Users" value={String(data.stats.users)} />
        <Stat label="Orders" value={String(data.stats.orders)} />
        <Stat label="Restaurants" value={String(data.stats.restaurants)} />
        <Stat label="GMV" value={inr(data.stats.gmv)} />
      </div>
      <h2 className="mt-8 font-extrabold">Users</h2>
      <div className="mt-2 overflow-x-auto rounded-2xl bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-stone-500">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u.id} className="border-b border-stone-100">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3 capitalize">{u.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-8 font-extrabold">Recent orders</h2>
      <ul className="mt-2 space-y-2">
        {data.orders.slice(0, 20).map((o) => (
          <li key={o.id} className="rounded-xl bg-white p-3 text-sm">
            {o.id} · {o.restaurantName} · {o.status} · {inr(o.grandTotal)}
          </li>
        ))}
        {!data.orders.length ? <li className="text-stone-500">No orders yet.</li> : null}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase text-stone-400">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
    </div>
  );
}
