import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { mutateDb } from "@/lib/db";
import { newId } from "@/lib/crypto";
import type { Address } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  const body = (await request.json()) as Partial<Address> & { label?: string };
  if (!body.line1 || !body.area || !body.city || !body.pincode) {
    return NextResponse.json({ error: "Complete address is required" }, { status: 400 });
  }
  const address: Address = {
    id: newId("a"),
    label: body.label || "Other",
    line1: body.line1,
    area: body.area,
    city: body.city,
    pincode: body.pincode,
  };
  await mutateDb((db) => {
    const record = db.users.find((u) => u.id === user.id);
    if (!record) throw new Error("User not found");
    record.addresses.push(address);
  });
  return NextResponse.json({ address });
}
