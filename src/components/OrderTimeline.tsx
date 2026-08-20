import { Check } from "lucide-react";
import type { OrderStatus } from "@/lib/types";

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "placed", label: "Placed" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "picked_up", label: "Picked up" },
  { key: "on_the_way", label: "On the way" },
  { key: "delivered", label: "Delivered" },
];

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
        This order was cancelled.
      </p>
    );
  }
  const idx = STEPS.findIndex((s) => s.key === status);
  return (
    <ol className="space-y-3">
      {STEPS.map((step, i) => {
        const done = i <= idx;
        return (
          <li key={step.key} className="flex items-center gap-3">
            <span
              className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                done ? "bg-emerald-600 text-white" : "bg-stone-200 text-stone-500"
              }`}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={done ? "font-semibold text-stone-900" : "text-stone-400"}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
