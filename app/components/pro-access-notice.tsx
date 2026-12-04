import Link from "next/link";

export default function ProAccessNotice() {
  return (
    <aside aria-label="Pro access availability" className="my-3 w-full rounded-md border border-rose-400/40 bg-rose-950/30 px-4 py-3 text-left text-sm leading-6 text-zinc-200">
      <strong className="text-white">New TradingView access to the Pro indicator is currently unavailable.</strong>{" "}
      Please wait before buying for Pro access. Already purchased?{" "}
      <Link href="/support#missing-indicator" className="font-semibold text-white underline underline-offset-4">Get access help</Link>.
    </aside>
  );
}
