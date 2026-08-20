import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { hashPassword } from "./crypto";
import { getDb } from "./db";
import type { PublicUser, User } from "./types";

const COOKIE = "bitego_session";

export { hashPassword, newId } from "./crypto";

export function publicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    restaurantId: user.restaurantId,
    phone: user.phone,
    addresses: user.addresses,
  };
}

export async function getSessionUser(): Promise<PublicUser | null> {
  const jar = await cookies();
  const userId = jar.get(COOKIE)?.value;
  if (!userId) return null;
  const db = await getDb();
  const user = db.users.find((u) => u.id === userId);
  return user ? publicUser(user) : null;
}

export async function setSession(userId: string) {
  const jar = await cookies();
  jar.set(COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export function passwordsMatch(stored: string, incoming: string) {
  const hashed = hashPassword(incoming);
  const a = Buffer.from(stored);
  const b = Buffer.from(hashed);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
