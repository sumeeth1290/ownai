"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Bike, ChevronDown, MapPin, Search, ShoppingBag, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const AREAS = ["Koramangala", "Indiranagar", "HSR Layout", "Whitefield", "Jayanagar"];

export function Header() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [area, setArea] = useState("Koramangala");
  const [menuOpen, setMenuOpen] = useState(false);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  }

  const dashHref =
    user?.role === "restaurant"
      ? "/partner"
      : user?.role === "rider"
        ? "/rider"
        : user?.role === "admin"
          ? "/admin"
          : "/orders";

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FF5200] text-lg font-black text-white">
            B
          </span>
          <span className="hidden text-xl font-extrabold tracking-tight text-stone-900 sm:block">
            BiteGo
          </span>
        </Link>

        <button className="hidden min-w-0 items-center gap-1 rounded-full bg-stone-100 px-3 py-2 text-sm font-medium text-stone-800 md:flex">
          <MapPin className="h-4 w-4 text-[#FF5200]" />
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="max-w-[140px] bg-transparent outline-none"
          >
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <ChevronDown className="h-4 w-4 text-stone-400" />
        </button>

        <form onSubmit={onSearch} className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search for restaurants and dishes"
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-10 pr-3 text-sm outline-none ring-[#FF5200]/30 placeholder:text-stone-400 focus:bg-white focus:ring-2"
          />
        </form>

        <nav className="flex items-center gap-1 sm:gap-2">
          {user?.role === "rider" ? (
            <Link
              href="/rider"
              className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 sm:flex"
            >
              <Bike className="h-4 w-4" />
              Deliver
            </Link>
          ) : null}

          <Link
            href="/cart"
            className="relative rounded-lg p-2 text-stone-700 hover:bg-stone-100"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#FF5200] px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            ) : null}
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-stone-100"
              >
                <UserRound className="h-5 w-5 text-stone-700" />
                <span className="hidden max-w-[90px] truncate text-sm font-semibold sm:block">
                  {user.name.split(" ")[0]}
                </span>
              </button>
              {menuOpen ? (
                <div className="absolute right-0 mt-1 w-48 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg">
                  <Link
                    href="/account"
                    className="block px-4 py-2 text-sm hover:bg-stone-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    href={dashHref}
                    className="block px-4 py-2 text-sm hover:bg-stone-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    {user.role === "customer" ? "My orders" : "Dashboard"}
                  </Link>
                  <button
                    className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-stone-50"
                    onClick={async () => {
                      setMenuOpen(false);
                      await logout();
                      router.push("/");
                    }}
                  >
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-stone-900 px-3 py-2 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
