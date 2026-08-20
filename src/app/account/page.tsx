"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/account");
  }, [loading, user, router]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-extrabold">Account</h1>
      <dl className="mt-4 space-y-3 text-sm">
        <Row k="Name" v={user.name} />
        <Row k="Email" v={user.email} />
        <Row k="Phone" v={user.phone} />
        <Row k="Role" v={user.role} />
      </dl>
      {user.addresses.length ? (
        <div className="mt-6">
          <h2 className="font-bold">Saved addresses</h2>
          <ul className="mt-2 space-y-2 text-sm text-stone-600">
            {user.addresses.map((a) => (
              <li key={a.id} className="rounded-xl bg-stone-50 p-3">
                <strong>{a.label}</strong> — {a.line1}, {a.area}, {a.city} {a.pincode}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-stone-100 py-2">
      <dt className="text-stone-500">{k}</dt>
      <dd className="font-medium capitalize">{v}</dd>
    </div>
  );
}
