"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Clock, Leaf, Search, Star } from "lucide-react";
import { MenuItemRow } from "@/components/MenuItemRow";
import { formatMins, inr } from "@/lib/format";
import { getMenu, getRestaurant } from "@/lib/seed";

export default function RestaurantPage() {
  const params = useParams<{ id: string }>();
  const restaurant = getRestaurant(params.id);
  const menu = getMenu(params.id);
  const [vegOnly, setVegOnly] = useState(false);
  const [q, setQ] = useState("");

  const grouped = useMemo(() => {
    const filtered = menu.filter((item) => {
      if (vegOnly && !item.veg) return false;
      if (q && !item.name.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
    const map = new Map<string, typeof filtered>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return [...map.entries()];
  }, [menu, vegOnly, q]);

  if (!restaurant) {
    return (
      <p>
        Restaurant not found.{" "}
        <Link href="/" className="text-[#FF5200]">
          Go home
        </Link>
      </p>
    );
  }

  return (
    <div>
      <div className="relative h-56 overflow-hidden rounded-3xl">
        <Image
          src={restaurant.coverImage}
          alt=""
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h1 className="text-3xl font-extrabold">{restaurant.name}</h1>
          <p className="text-sm text-white/80">{restaurant.cuisines.join(", ")}</p>
          <p className="mt-1 text-sm text-white/70">
            {restaurant.area}, {restaurant.city} · {restaurant.distanceKm} km
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2 py-1 font-bold text-white">
          {restaurant.rating} <Star className="h-3.5 w-3.5 fill-white" />
          <span className="font-medium text-emerald-100">({restaurant.ratingCount})</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-medium">
          <Clock className="h-4 w-4" />
          {formatMins(restaurant.deliveryMins)}
        </span>
        <span className="rounded-lg bg-white px-2 py-1 font-medium">
          {inr(restaurant.costForTwo)} for two
        </span>
        {restaurant.veg ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 font-medium text-emerald-800">
            <Leaf className="h-4 w-4" /> Pure veg
          </span>
        ) : null}
      </div>
      <p className="mt-3 max-w-2xl text-sm text-stone-600">{restaurant.description}</p>
      {restaurant.offers[0] ? (
        <p className="mt-2 text-sm font-semibold text-blue-800">
          {restaurant.offers[0].tag} · {restaurant.offers[0].description}
        </p>
      ) : null}

      <div className="sticky top-[64px] z-20 mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search in menu"
            className="w-full rounded-xl bg-stone-50 py-2 pl-9 pr-3 text-sm outline-none"
          />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          Veg only
        </label>
      </div>

      {grouped.map(([category, items]) => (
        <section key={category} className="mt-8">
          <h2 className="text-xl font-extrabold">
            {category} ({items.length})
          </h2>
          <div className="mt-2 divide-y rounded-2xl bg-white px-4 shadow-sm">
            {items.map((item) => (
              <MenuItemRow key={item.id} item={item} restaurantId={restaurant.id} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
