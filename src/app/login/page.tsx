"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const { refresh } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("customer@bitego.com");
  const [password, setPassword] = useState("demo123");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const url = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name }),
    });
    const data = (await res.json()) as { error?: string; user?: { role: string } };
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong");
      return;
    }
    await refresh();
    const role = data.user?.role;
    if (role === "restaurant") router.push("/partner");
    else if (role === "rider") router.push("/rider");
    else if (role === "admin") router.push("/admin");
    else router.push(next);
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-extrabold">{mode === "login" ? "Welcome back" : "Create account"}</h1>
      <p className="mt-1 text-sm text-stone-500">
        Demo password for all seeded accounts is <strong>demo123</strong>.
      </p>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        {mode === "signup" ? (
          <input
            className="w-full rounded-xl border px-3 py-2.5"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        ) : null}
        <input
          className="w-full rounded-xl border px-3 py-2.5"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full rounded-xl border px-3 py-2.5"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          disabled={busy}
          className="w-full rounded-xl bg-[#FF5200] py-3 font-bold text-white disabled:opacity-60"
        >
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}
        </button>
      </form>
      <button
        className="mt-4 text-sm font-semibold text-[#FF5200]"
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
      >
        {mode === "login" ? "New to BiteGo? Create an account" : "Already have an account? Log in"}
      </button>
      <div className="mt-6 grid gap-2 text-xs text-stone-500">
        <p className="font-semibold text-stone-800">Quick fill</p>
        {[
          ["Customer", "customer@bitego.com"],
          ["Kitchen", "restaurant@bitego.com"],
          ["Rider", "rider@bitego.com"],
          ["Admin", "admin@bitego.com"],
        ].map(([label, value]) => (
          <button
            key={value}
            type="button"
            className="rounded-lg bg-stone-50 px-3 py-2 text-left"
            onClick={() => {
              setEmail(value);
              setPassword("demo123");
              setMode("login");
            }}
          >
            {label}: {value}
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-sm">
        <Link href="/" className="text-stone-500">
          Back to home
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
