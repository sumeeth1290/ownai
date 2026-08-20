import { NextResponse } from "next/server";
import { COUPONS } from "@/lib/coupons";

export async function GET() {
  return NextResponse.json({ coupons: COUPONS });
}
