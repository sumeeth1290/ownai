import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import type { OrderStatus, PublicUser } from "@/lib/types";

const FLOW: OrderStatus[] = [
  "placed",
  "accepted",
  "preparing",
  "ready",
  "picked_up",
  "on_the_way",
  "delivered",
];

function canTransition(user: PublicUser, from: OrderStatus, to: OrderStatus, orderRiderId?: string) {
  if (to === "cancelled") {
    return (
      (user.role === "customer" || user.role === "restaurant" || user.role === "admin") &&
      ["placed", "accepted"].includes(from)
    );
  }
  if (user.role === "admin") return true;
  const fromIdx = FLOW.indexOf(from);
  const toIdx = FLOW.indexOf(to);
  if (toIdx !== fromIdx + 1) return false;

  if (user.role === "restaurant" && ["accepted", "preparing", "ready"].includes(to)) return true;
  if (user.role === "rider") {
    if (to === "picked_up" && from === "ready") return true;
    if (to === "on_the_way" && from === "picked_up" && orderRiderId === user.id) return true;
    if (to === "delivered" && from === "on_the_way" && orderRiderId === user.id) return true;
  }
  return false;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const { id } = await context.params;
  const db = await getDb();
  const order = db.orders.find((o) => o.id === id);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (user.role === "customer" && order.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (user.role === "restaurant" && order.restaurantId !== user.restaurantId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json()) as { status?: OrderStatus };

  try {
    const order = await mutateDb((db) => {
      const current = db.orders.find((o) => o.id === id);
      if (!current) throw new Error("Order not found");
      if (!body.status) throw new Error("Status is required");

      if (user.role === "restaurant" && current.restaurantId !== user.restaurantId) {
        throw new Error("Not allowed");
      }

      if (!canTransition(user, current.status, body.status, current.riderId)) {
        throw new Error(`Cannot move order from ${current.status} to ${body.status}`);
      }

      current.status = body.status;
      current.updatedAt = new Date().toISOString();
      if (body.status === "picked_up") {
        current.riderId = user.id;
        current.riderName = user.name;
      }
      if (body.status === "delivered" && current.paymentMethod === "cod") {
        current.paymentStatus = "paid";
      }
      return current;
    });
    return NextResponse.json({ order });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    const status = message === "Order not found" ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
