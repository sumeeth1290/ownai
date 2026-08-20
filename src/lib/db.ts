import { promises as fs } from "fs";
import path from "path";
import { hashPassword } from "./crypto";
import type { Database, User } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

let queue: Promise<unknown> = Promise.resolve();

function seedUsers(): User[] {
  const password = hashPassword("demo123");
  return [
    {
      id: "u_customer",
      name: "Aarav Mehta",
      email: "customer@bitego.com",
      password,
      role: "customer",
      phone: "9876543210",
      addresses: [
        {
          id: "a1",
          label: "Home",
          line1: "42, 5th Cross, 4th Block",
          area: "Koramangala",
          city: "Bengaluru",
          pincode: "560034",
        },
        {
          id: "a2",
          label: "Work",
          line1: "WeWork Prestige Cube",
          area: "Kadubeesanahalli",
          city: "Bengaluru",
          pincode: "560103",
        },
      ],
    },
    {
      id: "u_restaurant",
      name: "Hyderabad House Kitchen",
      email: "restaurant@bitego.com",
      password,
      role: "restaurant",
      restaurantId: "r1",
      phone: "9800011122",
      addresses: [],
    },
    {
      id: "u_pizza",
      name: "Pizza Piazza Kitchen",
      email: "pizza@bitego.com",
      password,
      role: "restaurant",
      restaurantId: "r2",
      phone: "9800011133",
      addresses: [],
    },
    {
      id: "u_rider",
      name: "Rahul Singh",
      email: "rider@bitego.com",
      password,
      role: "rider",
      phone: "9811122233",
      addresses: [],
    },
    {
      id: "u_admin",
      name: "BiteGo Admin",
      email: "admin@bitego.com",
      password,
      role: "admin",
      phone: "9900000000",
      addresses: [],
    },
  ];
}

async function ensureDb(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Database;
    if (!parsed.users?.length) throw new Error("empty");
    return parsed;
  } catch {
    const initial: Database = { users: seedUsers(), orders: [] };
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
}

export function getDb(): Promise<Database> {
  const run = queue.then(() => ensureDb());
  queue = run.catch(() => undefined);
  return run;
}

export function mutateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await ensureDb();
    const result = await fn(db);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}
