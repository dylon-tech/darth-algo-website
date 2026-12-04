import { ArrowRight, BadgeCheck, CircleHelp, CreditCard, KeyRound, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ExploreTools } from "../components/product-spotlight";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = { title: "Support | Darth Algo", description: "Help with Darth Algo purchases, TradingView invite-only access, billing, and indicator setup.", alternates: { canonical: "/support" } };

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "darthalgo67@gmail.com";
const accessHelpSubject = "Missing Darth Algo indicator on TradingView";
const accessHelpBody = [
  "Checkout email: ",
  "TradingView username: ",
  "Plan or tool purchased: ",
  "Which indicator is missing or what do you see? ",
].join("\r\n");
const accessHelpUrl = `mailto:${supportEmail}?subject=${encodeURIComponent(accessHelpSubject)}&body=${encodeURIComponent(accessHelpBody)}`;

const helpTopics = [
  [UserRound, "TradingView username", "Confirm the username submitted in the custom field during Stripe checkout."],
  [KeyRound, "Invite-only access", "After checkout, open TradingView Indicators, then Invite-only scripts."],
  [CreditCard, "Billing and plans", "Use your Stripe receipt or billing portal link for subscription details and cancellation."],
  [CircleHelp, "Indicator setup", "Add the script to a chart, review its settings, then configure alerts for your workflow."],
];

export default function SupportPage() {
  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-white">
      <SiteHeader />
      <section className="relative overflow-hidden border-b border-white/10 py-16 sm:py-24">
        <div aria-hidden="true" className="absolute inset-0 bg-grid bg-[size:48px_48px] opacity-[0.12]" />
        <div className="section-shell relative"><p className="font-mono text-[10px] font-bold uppercase text-emerald-400">Customer support</p><h1 className="mt-5 max-w-4xl text-balance font-display text-5xl font-black leading-[0.98] sm:text-7xl">Get from checkout to chart.</h1><p className="mt-6 max-w-2xl text-base leading-8 text-zinc-400">Fast answers for access, TradingView setup, billing, and plan questions.</p></div>
      </section>
      <section className="py-16 sm:py-24">
        <div className="section-shell">
          <div className="mb-8 grid gap-5 rounded-xl border border-rose-400/30 bg-rose-400/[.05] p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="product-eyebrow">Start here</p><h2 className="mt-3 text-3xl font-black">Get your tool onto the chart.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-300">Follow the visual guide to your username and invite-only list, then check your first chart. If access is missing, contact us now.</p></div><Link href="/education/tradingview-setup" className="product-primary">Open the visual setup guide →</Link></div>
          <div className="grid gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 md:grid-cols-2">
            {helpTopics.map(([Icon, title, copy]) => { const TopicIcon = Icon as typeof CircleHelp; return <article key={String(title)} className="bg-card p-7 sm:p-9"><TopicIcon className="h-5 w-5 text-ember" /><h2 className="mt-5 font-display text-2xl font-black">{String(title)}</h2><p className="mt-3 text-sm leading-7 text-zinc-500">{String(copy)}</p></article>; })}
          </div>
          <section id="missing-indicator" tabIndex={-1} aria-labelledby="missing-indicator-title" className="mt-10 grid scroll-mt-24 gap-6 rounded-md border border-emerald-500/25 bg-emerald-500/[0.055] p-7 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-3">
                <BadgeCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-400" />
                <h2 id="missing-indicator-title" className="font-display text-2xl font-black">Missing an indicator after checkout?</h2>
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-300">Sign in with the TradingView username you entered at checkout. Refresh your chart and open Indicators → Invite-only scripts. If a tool is missing or you entered the wrong username, contact us now.</p>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-400">Include your checkout email, correct TradingView username, plan, and which indicator is missing. You can also email <span className="break-all text-white">{supportEmail}</span> directly.</p>
            </div>
            <a href={accessHelpUrl} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-white px-6 text-sm font-extrabold text-black">
              Email access support <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </section>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row"><Link href="/#faq" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/10 bg-card px-6 text-sm font-bold">Read common questions</Link><Link href="/refund-policy" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/10 bg-card px-6 text-sm font-bold">Refund and cancellation policy</Link></div>
          <section className="mt-10 grid gap-5 md:grid-cols-2" aria-label="Common next steps"><div className="rounded-xl border border-white/10 p-6"><h2 className="text-xl font-bold">Already subscribed and changing plans?</h2><p className="mt-3 text-sm leading-7 text-zinc-400">Contact support before starting another subscription. Include your checkout email and the plan you want to discuss so we can review the existing purchase and avoid overlapping billing.</p><a href={`mailto:${supportEmail}?subject=${encodeURIComponent("Help with an existing Darth Algo plan")}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-white underline underline-offset-4">Get plan help →</a></div><div className="rounded-xl border border-white/10 p-6"><h2 className="text-xl font-bold">The indicator is on your chart. What next?</h2><p className="mt-3 text-sm leading-7 text-zinc-400">Learn what the dashboard and marked levels mean, or check how to configure an alert for your tool.</p><div className="mt-3 flex flex-wrap gap-x-5"><Link href="/education/read-swing-chart" className="inline-flex min-h-11 items-center text-sm font-bold text-white underline underline-offset-4">Read Swing →</Link><Link href="/education/tradingview-alerts" className="inline-flex min-h-11 items-center text-sm font-bold text-white underline underline-offset-4">Set up alerts →</Link></div></div></section>
        </div>
      </section>
      <ExploreTools title="Still choosing your indicator?" />
      <SiteFooter />
    </main>
  );
}
