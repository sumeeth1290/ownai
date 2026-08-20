"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { COUPONS, applyCoupon } from "@/lib/coupons";
import { inr } from "@/lib/format";
import { getRestaurant } from "@/lib/seed";
import type { Address, PaymentMethod } from "@/lib/types";

export default function CheckoutPage() {
  const { user, loading, refresh } = useAuth();
  const { items, itemTotal, restaurantId, clear } = useCart();
  const router = useRouter();
  const restaurant = restaurantId ? getRestaurant(restaurantId) : null;
  const [addressId, setAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [coupon, setCoupon] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    line1: "",
    area: "Koramangala",
    city: "Bengaluru",
    pincode: "560034",
  });

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/checkout");
  }, [loading, user, router]);

  useEffect(() => {
    if (user?.addresses[0] && !addressId) setAddressId(user.addresses[0].id);
  }, [user, addressId]);

  const discountPreview = useMemo(() => {
    if (!coupon.trim()) return 0;
    const applied = applyCoupon(coupon, itemTotal);
    if ("error" in applied) return 0;
    return applied.discount;
  }, [coupon, itemTotal]);

  const deliveryFee = useMemo(() => {
    if (!restaurant) return 0;
    if (itemTotal >= 499) return 0;
    return Math.max(19, Math.round(25 + restaurant.distanceKm * 8));
  }, [restaurant, itemTotal]);

  const tax = Math.round((itemTotal - discountPreview) * 0.05);
  const grandTotal = Math.max(0, itemTotal + deliveryFee + tax - discountPreview);

  async function addAddress(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddress),
    });
    const data = (await res.json()) as { address?: Address; error?: string };
    if (!res.ok) {
      setError(data.error || "Could not save address");
      return;
    }
    await refresh();
    if (data.address) setAddressId(data.address.id);
  }

  async function placeOrder() {
    setError("");
    const address = user?.addresses.find((a) => a.id === addressId);
    if (!address || !restaurantId) {
      setError("Pick a delivery address");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        restaurantId,
        items,
        address,
        paymentMethod,
        coupon: coupon.trim() || undefined,
        notes: notes.trim() || undefined,
      }),
    });
    const data = (await res.json()) as { order?: { id: string }; error?: string };
    setBusy(false);
    if (!res.ok || !data.order) {
      setError(data.error || "Could not place order");
      return;
    }
    clear();
    router.push(`/orders/${data.order.id}`);
  }

  if (!items.length) {
    return <p>Your cart is empty.</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-extrabold">Deliver to</h2>
          <div className="mt-3 space-y-2">
            {user?.addresses.map((a) => (
              <label
                key={a.id}
                className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${
                  addressId === a.id ? "border-[#FF5200] bg-orange-50" : "border-stone-200"
                }`}
              >
                <input
                  type="radio"
                  name="address"
                  checked={addressId === a.id}
                  onChange={() => setAddressId(a.id)}
                />
                <div>
                  <p className="font-semibold">{a.label}</p>
                  <p className="text-sm text-stone-500">
                    {a.line1}, {a.area}, {a.city} {a.pincode}
                  </p>
                </div>
              </label>
            ))}
          </div>
          <form onSubmit={addAddress} className="mt-4 grid gap-2 sm:grid-cols-2">
            <input
              className="rounded-lg border px-3 py-2 text-sm"
              placeholder="Label"
              value={newAddress.label}
              onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
            />
            <input
              className="rounded-lg border px-3 py-2 text-sm sm:col-span-2"
              placeholder="Address line"
              value={newAddress.line1}
              onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
              required
            />
            <input
              className="rounded-lg border px-3 py-2 text-sm"
              placeholder="Area"
              value={newAddress.area}
              onChange={(e) => setNewAddress({ ...newAddress, area: e.target.value })}
            />
            <input
              className="rounded-lg border px-3 py-2 text-sm"
              placeholder="Pincode"
              value={newAddress.pincode}
              onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
            />
            <button className="rounded-lg border border-stone-300 py-2 text-sm font-semibold sm:col-span-2">
              Save address
            </button>
          </form>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-extrabold">Payment</h2>
          <div className="mt-3 grid gap-2">
            {(
              [
                ["upi", "UPI (simulated)"],
                ["card", "Credit / debit card (simulated)"],
                ["cod", "Cash on delivery"],
              ] as const
            ).map(([id, label]) => (
              <label key={id} className="flex items-center gap-2 rounded-xl border p-3">
                <input
                  type="radio"
                  name="pay"
                  checked={paymentMethod === id}
                  onChange={() => setPaymentMethod(id)}
                />
                {label}
              </label>
            ))}
          </div>
          <textarea
            className="mt-3 w-full rounded-xl border p-3 text-sm"
            placeholder="Notes for the restaurant (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </section>
      </div>

      <aside className="h-fit rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="font-extrabold">{restaurant?.name}</h2>
        <p className="text-sm text-stone-500">{items.length} items</p>
        <div className="mt-4">
          <p className="text-sm font-semibold">Coupon</p>
          <input
            value={coupon}
            onChange={(e) => setCoupon(e.target.value.toUpperCase())}
            placeholder="WELCOME50"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-1">
            {COUPONS.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => setCoupon(c.code)}
                className="rounded-full bg-stone-100 px-2 py-1 text-[11px] font-semibold"
              >
                {c.code}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Item total</span>
            <span>{inr(itemTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{deliveryFee ? inr(deliveryFee) : "Free"}</span>
          </div>
          <div className="flex justify-between">
            <span>GST (5%)</span>
            <span>{inr(tax)}</span>
          </div>
          {discountPreview ? (
            <div className="flex justify-between text-emerald-700">
              <span>Coupon</span>
              <span>-{inr(discountPreview)}</span>
            </div>
          ) : null}
          <div className="flex justify-between border-t pt-2 text-base font-extrabold">
            <span>To pay</span>
            <span>{inr(grandTotal)}</span>
          </div>
        </div>
        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        <button
          disabled={busy}
          onClick={() => void placeOrder()}
          className="mt-4 w-full rounded-xl bg-[#FF5200] py-3 font-bold text-white disabled:opacity-60"
        >
          {busy ? "Placing order…" : `Place order · ${inr(grandTotal)}`}
        </button>
      </aside>
    </div>
  );
}
