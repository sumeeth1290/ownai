import Image from "next/image";
import Link from "next/link";
import { Clock, Star } from "lucide-react";
import { formatMins, inr } from "@/lib/format";
import type { Restaurant } from "@/lib/types";

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <Link
      href={`/restaurant/${restaurant.id}`}
      className="group overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative h-40 w-full">
        <Image
          src={restaurant.image}
          alt={restaurant.name}
          fill
          className="object-cover transition duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        {restaurant.offers[0] ? (
          <div className="absolute bottom-2 left-2 rounded-md bg-blue-800 px-2 py-1 text-xs font-bold text-white">
            {restaurant.offers[0].tag} {restaurant.offers[0].description}
          </div>
        ) : null}
        {restaurant.promoted ? (
          <div className="absolute right-2 top-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            Ad
          </div>
        ) : null}
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-stone-900">{restaurant.name}</h3>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-700 px-1.5 py-0.5 text-xs font-bold text-white">
            {restaurant.rating.toFixed(1)}
            <Star className="h-3 w-3 fill-white" />
          </span>
        </div>
        <p className="mt-1 truncate text-sm text-stone-500">{restaurant.cuisines.join(", ")}</p>
        <div className="mt-2 flex items-center justify-between text-xs text-stone-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatMins(restaurant.deliveryMins)}
          </span>
          <span>{inr(restaurant.costForTwo)} for two</span>
        </div>
        <p className="mt-1 text-xs text-stone-400">
          {restaurant.area} · {restaurant.distanceKm} km
        </p>
      </div>
    </Link>
  );
}
