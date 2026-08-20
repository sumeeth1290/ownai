import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { applyCoupon } from "@/lib/coupons";
import { newId } from "@/lib/crypto";
import { getDb, mutateDb } from "@/lib/db";
import { getRestaurant } from "@/lib/seed";
import type { Address, CartLine, Order, PaymentMethod } from "@/lib/types";

function deliveryFeeFor(distanceKm: number, itemTotal: number) {
  if (itemTotal >= 499) return 0;
  return Math.max(19, Math.round(25 + distanceKm * 8));
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const db = await getDb();
  let orders = db.orders;
  if (user.role === "customer") orders = orders.filter((o) => o.userId === user.id);
  else if (user.role === "restaurant") {
    orders = orders.filter((o) => o.restaurantId === user.restaurantId);
  } else if (user.role === "rider") {
    orders = orders.filter(
      (o) =>
        o.riderId === user.id ||
        (!o.riderId && ["ready", "picked_up", "on_the_way"].includes(o.status)),
    );
  }
  orders = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in to place an order" }, { status: 401 });
  if (user.role !== "customer") {
    return NextResponse.json({ error: "Only customers can place orders" }, { status: 403 });
  }

  const body = (await request.json()) as {
    restaurantId?: string;
    items?: CartLine[];
    address?: Address;
    paymentMethod?: PaymentMethod;
    coupon?: string;
    notes?: string;
  };

  if (!body.restaurantId || !body.items?.length || !body.address) {
    return NextResponse.json({ error: "Restaurant, items and address are required" }, { status: 400 });
  }

  const restaurant = getRestaurant(body.restaurantId);
  if (!restaurant) return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
  if (!restaurant.open) return NextResponse.json({ error: "Restaurant is closed" }, { status: 400 });

  const itemTotal = body.items.reduce((sum, line) => sum + line.price * line.qty, 0);
  let discount = 0;
  let couponCode: string | undefined;
  if (body.coupon) {
    const applied = applyCoupon(body.coupon, itemTotal);
    if ("error" in applied) {
      return NextResponse.json({ error: applied.error }, { status: 400 });
    }
    discount = applied.discount;
    couponCode = applied.coupon.code;
  }

  const deliveryFee = deliveryFeeFor(restaurant.distanceKm, itemTotal);
  const tax = Math.round((itemTotal - discount) * 0.05);
  const grandTotal = Math.max(0, itemTotal + deliveryFee + tax - discount);
  const paymentMethod: PaymentMethod = body.paymentMethod ?? "cod";

  const order = await mutateDb((db) => {
    const created: Order = {
      id: newId("ord"),
      userId: user.id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantImage: restaurant.image,
      items: body.items!,
      status: "placed",
      address: body.address!,
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
      coupon: couponCode,
      itemTotal,
      deliveryFee,
      tax,
      discount,
      grandTotal,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      etaMins: restaurant.deliveryMins[1],
      notes: body.notes,
    };
    db.orders.unshift(created);
    return created;
  });

  return NextResponse.json({ order });
}
