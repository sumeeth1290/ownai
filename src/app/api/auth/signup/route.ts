import { NextResponse } from "next/server";
import { hashPassword, publicUser, setSession } from "@/lib/auth";
import { newId } from "@/lib/crypto";
import { mutateDb } from "@/lib/db";
import type { Role } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
    role?: Role;
  };
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password ?? "";
  const phone = body.phone?.trim() || "9999999999";
  const role: Role = body.role === "restaurant" || body.role === "rider" ? body.role : "customer";

  if (!name || !email || password.length < 6) {
    return NextResponse.json(
      { error: "Name, email and a password of at least 6 characters are required" },
      { status: 400 },
    );
  }

  try {
    const user = await mutateDb((db) => {
      if (db.users.some((u) => u.email === email)) {
        throw new Error("Email already registered");
      }
      const created = {
        id: newId("u"),
        name,
        email,
        password: hashPassword(password),
        role,
        phone,
        addresses:
          role === "customer"
            ? [
                {
                  id: newId("a"),
                  label: "Home",
                  line1: "Add your full address at checkout",
                  area: "Koramangala",
                  city: "Bengaluru",
                  pincode: "560034",
                },
              ]
            : [],
      };
      db.users.push(created);
      return created;
    });
    await setSession(user.id);
    return NextResponse.json({ user: publicUser(user) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not sign up";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
