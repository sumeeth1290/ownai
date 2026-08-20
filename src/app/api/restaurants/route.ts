import { NextResponse } from "next/server";
import { RESTAURANTS } from "@/lib/seed";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const area = searchParams.get("area");
  const veg = searchParams.get("veg") === "1";
  const rating = Number(searchParams.get("rating") || 0);
  const fast = searchParams.get("fast") === "1";
  const offers = searchParams.get("offers") === "1";
  const cuisine = searchParams.get("cuisine");
  const sort = searchParams.get("sort") || "relevance";

  let list = [...RESTAURANTS];
  if (area) list = list.filter((r) => r.area === area);
  if (veg) list = list.filter((r) => r.veg);
  if (rating) list = list.filter((r) => r.rating >= rating);
  if (fast) list = list.filter((r) => r.deliveryMins[1] <= 30);
  if (offers) list = list.filter((r) => r.offers.length > 0);
  if (cuisine) {
    const c = cuisine.toLowerCase();
    list = list.filter((r) => r.cuisines.some((x) => x.toLowerCase() === c));
  }
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  if (sort === "delivery") list.sort((a, b) => a.deliveryMins[0] - b.deliveryMins[0]);
  if (sort === "cost") list.sort((a, b) => a.costForTwo - b.costForTwo);

  return NextResponse.json({ restaurants: list });
}
