import { ArrowRight, BellRing, Check, ShieldCheck, Target } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProAccessNotice from "../../components/pro-access-notice";
import ProductAccessNotice from "../../components/product-access-notice";
import ProductSpotlight from "../../components/product-spotlight";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import TradingViewUsernameHelp from "../../components/tradingview-username-help";
import { getCheckoutLink, productList, products, type ProductSlug } from "../../lib/products";

const colorStyles = {
  scalp: { text: "text-scalp", border: "border-scalp/45", bg: "bg-scalp/10", button: "bg-scalp hover:bg-orange-400", glow: "shadow-[0_0_70px_rgba(235,145,20,0.16)]" },
  swing: { text: "text-swing", border: "border-swing/45", bg: "bg-swing/10", button: "bg-swing hover:bg-blue-500", glow: "shadow-[0_0_70px_rgba(30,125,220,0.16)]" },
  pro: { text: "text-pro", border: "border-pro/45", bg: "bg-pro/10", button: "bg-pro hover:bg-violet-500", glow: "shadow-[0_0_70px_rgba(139,92,246,0.16)]" },
};

export function generateStaticParams() {
  return productList.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products[slug as ProductSlug];
  if (!product) return {};
  return {
    title: `${product.shortName} Indicator | Darth Algo`,
    description: product.description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} | Darth Algo`,
      description: product.description,
      images: [{ url: product.overview, alt: product.overviewAlt }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products[slug as ProductSlug];
  if (!product) notFound();

  const styles = colorStyles[product.color];
  const checkout = getCheckoutLink(product.slug);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    applicationCategory: "FinanceApplication",
    operatingSystem: "TradingView",
    description: product.description,
    offers: { "@type": "Offer", price: product.price.replace("$", ""), priceCurrency: "USD", availability: "https://schema.org/InStock" },
  };

  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <SiteHeader />

      <ProductSpotlight product={product.slug} actionsFirst={product.slug === "swing"} eyebrow={product.name}
        title={{ scalper: "Keep pace. Keep your plan.", swing: "See beyond the next candle.", pro: "Two trading styles. One Pro." }[product.slug]}
        description={{ scalper: "Short-term signals, trend context and planned levels for your active sessions.", swing: "Broader trend context, selective signals and a visible plan for the bigger move.", pro: "Scalper for the session. Swing for the broader move. Get both in one subscription." }[product.slug]}>
        {product.slug === "pro" && <ProAccessNotice />}
        {checkout && (product.slug === "swing" || product.slug === "scalper") && <ProductAccessNotice product={product.slug} />}
        {checkout && <a href={checkout} className="product-primary">{product.slug === "swing" ? "Start 2-Day Free Trial" : `Get ${product.shortName} Access`} <ArrowRight size={17} /></a>}
        <Link href={product.slug === "swing" ? "/start" : "/compare"} className="product-secondary">{product.slug === "swing" ? "See the chart walkthrough" : "Compare the tools"}</Link>
        <p className="product-terms">{product.price} {product.cadence}. {product.slug === "swing" && "Trial starts at checkout; continues monthly unless canceled. "}Access is processed using your exact TradingView username. <Link href="/education/tradingview-setup" className="underline underline-offset-4">See the setup guide</Link>.</p>
        {checkout && <TradingViewUsernameHelp />}
      </ProductSpotlight>

      {product.slug === "swing" && <section className="border-b border-white/10 bg-[#0c0d12] py-9" aria-labelledby="swing-first-session">
        <div className="section-shell grid gap-7 lg:grid-cols-[.85fr_1.15fr]">
          <div><p className="product-eyebrow">Your first session</p><h2 id="swing-first-session" className="mt-3 text-2xl font-black sm:text-3xl">Get set up. Read one chart.</h2><p className="mt-3 text-sm leading-7 text-zinc-400">Use the trial to check how Swing fits your own process. Start with a recorded example before making a trading decision.</p></div>
          <ol className="grid gap-3 sm:grid-cols-3">
            {[["01", "Use your username", "Enter the exact TradingView account where you want access.", "/education/tradingview-setup#username"], ["02", "Add Swing", "Open Indicators → Invite-only scripts once access is active.", "/education/tradingview-setup#add-to-chart"], ["03", "Read the layers", "Review context, the signal, and its entry, stop and targets.", "/education/read-swing-chart"]].map(([number,title,copy,href]) => <li key={number}><Link href={href} className="block h-full rounded-lg border border-white/10 bg-white/[.025] p-5 transition hover:border-rose-400/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-300"><span className="text-xs font-bold text-rose-300">{number}</span><h3 className="mt-3 text-base font-bold">{title} →</h3><p className="mt-2 text-sm leading-6 text-zinc-400">{copy}</p></Link></li>)}
          </ol>
        </div>
      </section>}

      <section className="py-20 sm:py-28">
        <div className="section-shell grid gap-12 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <p className={`font-mono text-[10px] font-bold uppercase ${styles.text}`}>What it gives you</p>
            <h2 className="mt-4 font-display text-4xl font-black sm:text-5xl">Structure without the clutter.</h2>
            <p className="mt-5 text-base leading-8 text-zinc-500">Signals, context and risk levels—each with a clear job. No guaranteed outcomes.</p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 sm:grid-cols-2">
            {product.features.map((feature, index) => (
              <div key={feature} className="flex min-h-28 items-start gap-4 bg-card p-6">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${styles.bg} ${styles.text}`}><Check className="h-4 w-4" /></span>
                <div><p className="font-display text-lg font-bold text-white">{feature}</p><p className="mt-2 text-xs leading-5 text-zinc-500">Module {String(index + 1).padStart(2, "0")}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-secondary py-20 sm:py-28">
        <div className="section-shell">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div><p className={`font-mono text-[10px] font-bold uppercase ${styles.text}`}>Feature inspection</p><h2 className="mt-4 font-display text-4xl font-black sm:text-5xl">See each decision layer.</h2></div>
            <p className="max-w-xl text-sm leading-7 text-zinc-500">Real product views. Open a chart to inspect the details.</p>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {product.gallery.map((item) => (
              <figure key={item.src} className="overflow-hidden rounded-md border border-white/10 bg-card">
                <a href={item.src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.label} chart`} className="relative block aspect-[16/9]"><Image src={item.src} alt={item.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-contain" /></a>
                <figcaption className="border-t border-white/10 px-5 py-4 font-display text-lg font-bold">{item.label}</figcaption>
              </figure>
            ))}
          </div>
          {product.slug === "scalper" && (
            <aside className="mt-8 rounded-md border border-white/10 bg-card p-6 sm:p-7" aria-label="Scalper chart guide">
              <a href="/guides/darth-algo-scalper-chart-walkthrough.pdf" target="_blank" rel="noopener noreferrer" aria-describedby="scalper-guide-context" className="inline-flex min-h-12 items-center gap-3 text-base font-bold text-white underline decoration-scalp/60 underline-offset-4 transition hover:text-orange-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-scalp">
                Read the Scalper chart walkthrough (PDF)
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="sr-only"> - opens in a new tab</span>
              </a>
              <p id="scalper-guide-context" className="mt-2 max-w-2xl text-sm leading-7 text-zinc-400">A free three-page guide to entry, stop and target planning on a recorded Micro Silver chart, with the wider chart context. Planning references are not verified trade results.</p>
            </aside>
          )}
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="section-shell grid gap-10 lg:grid-cols-2">
          <div className="rounded-md border border-white/10 bg-card p-7 sm:p-9">
            <p className={`font-mono text-[10px] font-bold uppercase ${styles.text}`}>Best fit</p>
            <h2 className="mt-4 font-display text-3xl font-black">Built for a specific rhythm.</h2>
            <ul className="mt-7 space-y-4">{product.idealFor.map((item) => <li key={item} className="flex items-start gap-3 text-sm leading-6 text-zinc-400"><ShieldCheck className={`mt-0.5 h-4 w-4 shrink-0 ${styles.text}`} />{item}</li>)}</ul>
          </div>
          <div className="rounded-md border border-white/10 bg-card p-7 sm:p-9">
            <p className={`font-mono text-[10px] font-bold uppercase ${styles.text}`}>Trading workflow</p>
            <ol className="mt-5 divide-y divide-white/10">{product.workflow.map((step, index) => <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5"><span className={`font-mono text-xs font-bold ${styles.text}`}>0{index + 1}</span><div><h3 className="font-display text-xl font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-zinc-500">{step.copy}</p></div></li>)}</ol>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#090c11] py-16">
        <div className="section-shell grid gap-6 sm:grid-cols-3">
          {[[BellRing, "Real-time alerts", "Stay connected away from the chart"], [Target, "Defined risk", "Entry, stop, and target planning"], [ShieldCheck, "TradingView access", "Use your exact TradingView username at checkout"]].map(([Icon, title, copy]) => {
            const ModuleIcon = Icon as typeof BellRing;
            return <div key={String(title)} className="flex gap-4"><ModuleIcon className={`mt-1 h-5 w-5 shrink-0 ${styles.text}`} /><div><p className="font-display text-lg font-bold">{String(title)}</p><p className="mt-1 text-xs leading-5 text-zinc-500">{String(copy)}</p></div></div>;
          })}
        </div>
      </section>

      <section className="py-20 text-center sm:py-28">
        <div className="section-shell max-w-3xl">
          <p className={`font-mono text-[10px] font-bold uppercase ${styles.text}`}>Choose your access</p>
          <h2 className="mt-4 text-balance font-display text-4xl font-black sm:text-6xl">Trade with structure, not emotion.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-zinc-400">{product.shortName}: {product.price} {product.cadence}. Access is processed using your exact TradingView username. <Link href="/support" className="underline underline-offset-4">See setup steps and get access help</Link>.</p>
          {product.slug === "pro" && <ProAccessNotice />}
          {checkout && (product.slug === "swing" || product.slug === "scalper") && <ProductAccessNotice product={product.slug} />}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {checkout && <a href={checkout} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-7 text-sm font-extrabold text-white transition ${styles.button} ${styles.glow}`}>{product.slug === "swing" ? "Start 2-Day Free Trial" : `Get ${product.shortName} Access`}<ArrowRight className="h-4 w-4" /></a>}
            <Link href="/compare" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/15 px-6 text-sm font-bold text-white">Compare the tools</Link>
          </div>
          <p className="mt-4 text-xs leading-6 text-zinc-400">Already subscribed? <Link href="/support" className="underline underline-offset-4">Ask about changing plans</Link> before starting another subscription.</p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
