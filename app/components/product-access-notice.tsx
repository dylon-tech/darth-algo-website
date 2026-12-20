import Link from "next/link";

export default function ProductAccessNotice({ product }: { product: "swing" | "scalper" }) {
  return (
    <aside aria-label="TradingView access availability" className="my-3 w-full rounded-md border border-rose-400/40 bg-rose-950/30 px-4 py-3 text-left text-sm leading-6 text-zinc-200">
      <strong className="text-white">New TradingView activation isn’t confirmed.</strong>{" "}
      Check with support before checkout if you need access now.{" "}
      {product === "swing" && <>Your two-day trial starts at checkout, not when the indicator appears.{" "}</>}
      <Link href="/support#missing-indicator" className="font-semibold text-white underline underline-offset-4">Get access help</Link>.
    </aside>
  );
}
