import { NextResponse } from "next/server";
import { getSessionUser, publicUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { RESTAURANTS } from "@/lib/seed";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const db = await getDb();
  return NextResponse.json({
    users: db.users.map((u) => publicUser(u)),
    orders: db.orders,
    restaurants: RESTAURANTS,
    stats: {
      users: db.users.length,
      orders: db.orders.length,
      restaurants: RESTAURANTS.length,
      gmv: db.orders
        .filter((o) => o.status !== "cancelled")
        .reduce((s, o) => s + o.grandTotal, 0),
    },
  });
}
