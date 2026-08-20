import { NextResponse } from "next/server";
import { searchCatalog } from "@/lib/seed";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  return NextResponse.json(searchCatalog(q));
}
