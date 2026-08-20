"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { RestaurantCard } from "@/components/RestaurantCard";
import { inr } from "@/lib/format";
import { MENU, searchCatalog } from "@/lib/seed";
import { getRestaurant } from "@/lib/seed";

function SearchResults() {
  const params = useSearchParams();
  const q = params.get("q") || "";
  const { restaurants, dishes } = useMemo(() => searchCatalog(q), [q]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">{q ? `Results for “${q}”` : "Search BiteGo"}</h1>
      <p className="mt-1 text-sm text-stone-500">
        {restaurants.length} restaurants · {dishes.length} dishes
      </p>

      {q && dishes.length ? (
        <section className="mt-8">
          <h2 className="font-extrabold">Dishes</h2>
          <div className="mt-3 grid gap-3">
            {dishes.slice(0, 12).map((dish) => {
              const restaurant = getRestaurant(dish.restaurantId);
              return (
                <Link
                  key={dish.id}
                  href={`/restaurant/${dish.restaurantId}`}
                  className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm"
                >
                  <div className="relative h-20 w-20 overflow-hidden rounded-xl">
                    <Image src={dish.image} alt="" fill className="object-cover" sizes="80px" />
                  </div>
                  <div>
                    <p className="font-bold">{dish.name}</p>
                    <p className="text-sm text-stone-500">{restaurant?.name}</p>
                    <p className="mt-1 text-sm font-semibold">{inr(dish.price)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="font-extrabold">Restaurants</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      </section>

      {!q ? (
        <p className="mt-6 text-sm text-stone-500">
          Try “biryani”, “dosa”, “pizza” or a restaurant name. {MENU.length} dishes indexed.
        </p>
      ) : null}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchResults />
    </Suspense>
  );
}
