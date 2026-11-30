import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";

export function LearningGuide({ title, description, time, children }: { title: string; description: string; time: string; children: ReactNode }) {
  return <div className="min-h-screen bg-obsidian text-white">
    <SiteHeader />
    <main id="main-content">
      <header className="border-b border-white/10 bg-[radial-gradient(ellipse_at_90%_0%,#441622_0%,#090a0e_65%)]">
        <div className="section-shell py-10 sm:py-16">
          <Link href="/education" className="inline-flex min-h-11 items-center text-sm font-semibold text-zinc-300 hover:text-white">← All guides</Link>
          <p className="product-eyebrow mt-5">Darth Algo field guide · {time}</p>
          <h1 className="mt-4 max-w-4xl text-balance font-display text-4xl font-black leading-tight sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-300 sm:text-lg">{description}</p>
        </div>
      </header>
      <div className="section-shell max-w-5xl py-10 sm:py-14">{children}</div>
      <section className="border-t border-white/10 bg-[#0c0d12] py-10" aria-labelledby="guide-next-step">
        <div className="section-shell flex max-w-5xl flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl"><p className="product-eyebrow">Put it into practice</p><h2 id="guide-next-step" className="mt-3 text-2xl font-black">Read one chart, step by step.</h2><p className="mt-3 text-sm leading-7 text-zinc-400">Use the free walkthrough to review context, invalidation and targets on a recorded Darth Algo example.</p></div>
          <Link href="/start" className="product-primary">Open the walkthrough →</Link>
          <p className="w-full text-sm leading-7 text-zinc-400">Still choosing? <Link href="/compare" className="text-white underline underline-offset-4">Compare the tools</Link>. Swing has a 2-day free trial, then $14.99/month unless canceled. Its trial starts at checkout. <Link href="/products/swing" className="text-white underline underline-offset-4">Review the Swing trial</Link>.</p>
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>;
}

export function GuideSection({ id, number, title, children }: { id: string; number: string; title: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-24 border-b border-white/10 py-8 first:pt-0 last:border-0" aria-labelledby={id+"-title"}>
    <div className="flex items-start gap-4"><span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-rose-400/30 bg-rose-400/10 text-xs font-extrabold text-rose-300">{number}</span><h2 id={id+"-title"} className="text-2xl font-black leading-tight sm:text-3xl">{title}</h2></div>
    <div className="mt-5 space-y-5 text-base leading-8 text-zinc-300">{children}</div>
  </section>;
}

export function GuideFigure({ src, alt, width, height, caption, focus }: { src:string; alt:string; width:number; height:number; caption:ReactNode; focus?:"invite"|"username" }) {
  return <figure className="overflow-hidden rounded-xl border border-white/15 bg-[#111722]">
    <a href={src} target="_blank" rel="noopener noreferrer" aria-label={"Open full image: "+alt} className={focus === "invite" ? "relative block overflow-hidden" : focus === "username" ? "block max-h-[350px] overflow-hidden" : "block p-3 sm:p-5"} style={focus === "invite" ? {aspectRatio:"835 / 320"} : undefined}>
      <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 768px) 90vw, 860px" className={focus === "invite" ? "h-auto max-w-none" : "mx-auto h-auto w-full"} style={focus === "invite" ? {width:"163.234%",marginLeft:"-31.617%",marginTop:"-18.084%"} : focus === "username" ? {maxWidth:520} : {maxWidth:width}} />
    </a>
    <figcaption className="border-t border-white/10 px-5 py-4 text-sm leading-6 text-zinc-400">{caption} <a href={src} target="_blank" rel="noopener noreferrer" className="text-zinc-200 underline underline-offset-4">Open full image ↗</a></figcaption>
  </figure>;
}

export const guideCards = [
  {href:"/education/tradingview-setup",tag:"Start here",title:"Get Darth Algo onto your chart",copy:"Your username, invite-only access and the first setup check.",time:"4 min"},
  {href:"/education/read-swing-chart",tag:"Read the chart",title:"Understand the Swing dashboard and levels",copy:"What the context, signal, stop and target labels actually show.",time:"5 min"},
  {href:"/education/tradingview-alerts",tag:"Stay informed",title:"Set up TradingView indicator alerts",copy:"Choose a condition and know when your saved alert needs updating.",time:"4 min"},
] as const;

export function GuideCards() {
  return <div className="grid gap-4 md:grid-cols-3">{guideCards.map(guide=><Link key={guide.href} href={guide.href} className="group flex h-full flex-col rounded-xl border border-white/15 bg-[#11121a] p-6 transition hover:border-rose-400/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-300"><span className="text-xs font-bold uppercase tracking-wider text-rose-300">{guide.tag} · {guide.time}</span><h3 className="mt-4 text-2xl font-black leading-tight">{guide.title}</h3><p className="mt-4 text-sm leading-7 text-zinc-400">{guide.copy}</p><span className="mt-auto pt-5 text-sm font-bold text-white">Read the guide <span aria-hidden="true">→</span></span></Link>)}</div>;
}

