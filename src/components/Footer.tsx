import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#FF5200] font-black">
              B
            </span>
            <span className="text-lg font-extrabold">BiteGo</span>
          </div>
          <p className="mt-3 text-sm text-stone-400">
            Food delivery for Bengaluru — restaurants, kitchens and riders on one platform.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-white">Company</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-white">
                About
              </Link>
            </li>
            <li>
              <Link href="/partner" className="hover:text-white">
                Partner with us
              </Link>
            </li>
            <li>
              <Link href="/rider" className="hover:text-white">
                Ride with us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white">Demo logins</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-400">
            <li>customer@bitego.com</li>
            <li>restaurant@bitego.com</li>
            <li>rider@bitego.com</li>
            <li>admin@bitego.com</li>
            <li>password: demo123</li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white">Cities</h3>
          <p className="mt-3 text-sm text-stone-400">Bengaluru (demo). More cities coming soon.</p>
        </div>
      </div>
      <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} BiteGo. Demo app for learning — not affiliated with Swiggy or
        Zomato.
      </div>
    </footer>
  );
}
