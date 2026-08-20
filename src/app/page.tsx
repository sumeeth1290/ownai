"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { RestaurantCard } from "@/components/RestaurantCard";
import { CATEGORIES, CUISINE_FILTERS, RESTAURANTS } from "@/lib/seed";
import type { Restaurant } from "@/lib/types";

type Filter = {
  veg: boolean;
  rating4: boolean;
  fast: boolean;
  offers: boolean;
  cuisine: string;
  sort: "relevance" | "rating" | "delivery" | "cost";
};

export default function HomePage() {
  const [filter, setFilter] = useState<Filter>({
    veg: false,
    rating4: false,
    fast: false,
    offers: false,
    cuisine: "",
    sort: "relevance",
  });

  const restaurants = useMemo(() => {
    let list: Restaurant[] = [...RESTAURANTS];
    if (filter.veg) list = list.filter((r) => r.veg);
    if (filter.rating4) list = list.filter((r) => r.rating >= 4);
    if (filter.fast) list = list.filter((r) => r.deliveryMins[1] <= 30);
    if (filter.offers) list = list.filter((r) => r.offers.length > 0);
    if (filter.cuisine) {
      list = list.filter((r) => r.cuisines.includes(filter.cuisine));
    }
    if (filter.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    if (filter.sort === "delivery") list.sort((a, b) => a.deliveryMins[0] - b.deliveryMins[0]);
    if (filter.sort === "cost") list.sort((a, b) => a.costForTwo - b.costForTwo);
    return list;
  }, [filter]);

  return (
    <div>
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#FF5200] to-[#ff8a3d] p-6 text-white sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-100">
          Bengaluru · live demo
        </p>
        <h1 className="mt-2 max-w-xl text-3xl font-extrabold leading-tight sm:text-5xl">
          Hungry? Get restaurant food at your door.
        </h1>
        <p className="mt-3 max-w-lg text-orange-50">
          Browse 12 kitchens, apply coupons, track orders, and run the partner & rider dashboards.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/search"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#FF5200]"
          >
            Explore dishes
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-bold"
          >
            Try demo logins
          </Link>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-extrabold">What&apos;s on your mind?</h2>
        <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() =>
                setFilter((f) => ({
                  ...f,
                  cuisine:
                    cat.name === "Biryani"
                      ? "Biryani"
                      : cat.name === "Pizza"
                        ? "Pizza"
                        : cat.name === "Burgers"
                          ? "Burgers"
                          : cat.name === "Chinese"
                            ? "Chinese"
                            : cat.name === "South Indian"
                              ? "South Indian"
                              : cat.name === "North Indian"
                                ? "North Indian"
                                : cat.name === "Desserts"
                                  ? "Desserts"
                                  : "Healthy",
                }))
              }
              className="w-24 shrink-0 text-center"
            >
              <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-white shadow">
                <Image src={cat.image} alt={cat.name} fill className="object-cover" sizes="80px" />
              </div>
              <p className="mt-2 text-xs font-semibold">{cat.name}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">{restaurants.length} restaurants around you</h2>
          <select
            value={filter.sort}
            onChange={(e) =>
              setFilter((f) => ({ ...f, sort: e.target.value as Filter["sort"] }))
            }
            className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm"
          >
            <option value="relevance">Relevance</option>
            <option value="rating">Rating</option>
            <option value="delivery">Delivery time</option>
            <option value="cost">Cost for two</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Chip
            active={filter.veg}
            onClick={() => setFilter((f) => ({ ...f, veg: !f.veg }))}
            label="Pure veg"
          />
          <Chip
            active={filter.rating4}
            onClick={() => setFilter((f) => ({ ...f, rating4: !f.rating4 }))}
            label="Rating 4.0+"
          />
          <Chip
            active={filter.fast}
            onClick={() => setFilter((f) => ({ ...f, fast: !f.fast }))}
            label="Fast delivery"
          />
          <Chip
            active={filter.offers}
            onClick={() => setFilter((f) => ({ ...f, offers: !f.offers }))}
            label="Offers"
          />
          {CUISINE_FILTERS.map((c) => (
            <Chip
              key={c}
              active={filter.cuisine === c}
              onClick={() => setFilter((f) => ({ ...f, cuisine: f.cuisine === c ? "" : c }))}
              label={c}
            />
          ))}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
        active
          ? "border-[#FF5200] bg-orange-50 text-[#FF5200]"
          : "border-stone-200 bg-white text-stone-700"
      }`}
    >
      {label}
    </button>
  );
}
