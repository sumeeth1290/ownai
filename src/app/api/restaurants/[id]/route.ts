import { NextResponse } from "next/server";
import { getMenu, getRestaurant } from "@/lib/seed";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const restaurant = getRestaurant(id);
  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
  }
  return NextResponse.json({ restaurant, menu: getMenu(id) });
}
