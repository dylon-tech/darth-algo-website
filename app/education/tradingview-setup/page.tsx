import type { Metadata } from "next";
import Link from "next/link";
import { GuideFigure, GuideSection, LearningGuide } from "../../components/learning-guide";

export const metadata:Metadata={
  title:"How to Add Darth Algo to TradingView",
  description:"Find your TradingView username, locate Darth Algo in Invite-only scripts, and get help with missing access. A visual setup guide for Swing, Scalper and Pro.",
  alternates:{canonical:"/education/tradingview-setup"},
  openGraph:{title:"Get Darth Algo onto your TradingView chart",description:"A visual guide to your username, invite-only access and first setup.",url:"/education/tradingview-setup"},
};

export default function SetupGuide(){
  return <LearningGuide title="Get Darth Algo onto your chart." description="Use the right TradingView account, find your invite-only tool, and make your first chart easy to read." time="4 min">
    <nav aria-label="In this guide" className="mb-9 flex flex-wrap gap-2">{[["username","Your username"],["add-to-chart","Add the tool"],["first-view","First view"],["missing-access","Missing access"]].map(([id,label])=><a href={"#"+id} key={id} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-sm font-semibold hover:bg-white/5">{label}</a>)}</nav>
    <GuideSection id="username" number="01" title="Check your TradingView username.">
      <p>Sign in to TradingView and open your account or profile menu. Use the username beside your profile picture in the TradingView username field at checkout. Your checkout email is collected separately.</p>
      <GuideFigure src="/tradingview-username-guide.jpg" alt="TradingView mobile profile with the example username Darth_Algo circled" width={1179} height={1319} focus="username" caption={<>The circled name shows where to look. Enter <strong className="text-white">your own username</strong>, not the Darth_Algo example. The app layout may differ on your device.</>} />
      <p>If you already checked out with a different spelling or account, contact support with your checkout email and the correct TradingView username. Buying another subscription does not correct the first order.</p>
    </GuideSection>
    <GuideSection id="add-to-chart" number="02" title="Open your invite-only scripts.">
      <p>After access is active, open a TradingView chart in the same account. Select <strong className="text-white">Indicators</strong>, then <strong className="text-white">Invite-only scripts</strong> (sometimes labeled Invite-only). Select the Darth Algo tool included in your order.</p>
      <GuideFigure src="/guides/tradingview-invite-only.png" alt="TradingView Indicators dialog with Invite-only selected and Darth Algo Buy/Sell (Swing) Tool visible" width={1363} height={936} focus="invite" caption={<>Recorded Darth Algo interface from November 11, 2026. This example shows Swing in the invite-only list; it does not confirm access on your account.</>} />
      <p><strong className="text-white">Already have Pro access?</strong> Look for <strong className="text-white">Darth Algo Buy/Sell Tool (Pro)</strong> in Invite-only scripts. Add that single indicator to your chart, then open its settings to choose Scalp or Swing mode. Both modes use the same invitation.</p>
    </GuideSection>
    <GuideSection id="first-view" number="03" title="Make one clear first view.">
      <ol className="list-decimal space-y-3 pl-5"><li>Choose the market and timeframe you intend to review.</li><li>Open the indicator settings and read the labels in your version. Change one display option at a time.</li><li>Keep the candles, trend context, signal and marked levels readable together.</li><li>Use a recorded example or paper practice to learn the display before making a trading decision.</li></ol>
      <div className="flex flex-wrap gap-3"><Link href="/education/read-swing-chart" className="product-secondary">Read the Swing chart guide →</Link><Link href="/education/tradingview-alerts" className="product-secondary">Set up alerts →</Link></div>
    </GuideSection>
    <GuideSection id="missing-access" number="04" title="If the tool is missing, ask for help now.">
      <p>Refresh TradingView, confirm you are signed in to the account you supplied at checkout, and check the Invite-only list again. Access is processed from your order and activation may take time. You do not need to wait 24 hours before contacting support.</p>
      <p>Include your <strong className="text-white">checkout email, exact TradingView username, purchased tool, and what you see</strong>. If you attach a screenshot, hide payment information, account balances and unrelated personal details.</p>
      <Link href="/support#missing-indicator" className="product-primary">Get access help →</Link>
      <div className="rounded-xl border border-white/15 bg-white/[.03] p-5"><h3 className="font-bold text-white">Using the Swing trial?</h3><p className="mt-2 text-sm leading-7">The two-day trial starts at checkout, not when you add the indicator. It continues at $14.99/month unless canceled before it ends. Check your confirmation for your exact timing and billing options. Report unresolved access promptly.</p></div>
      <p className="text-sm leading-7 text-zinc-400">TradingView explains that its subscription plans do not themselves grant access to an author’s invite-only indicator. <a href="https://www.tradingview.com/support/solutions/43000653373-why-cannot-i-use-an-invite-only-indicator/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Read TradingView’s access guidance ↗</a>.</p>
    </GuideSection>
  </LearningGuide>;
}

