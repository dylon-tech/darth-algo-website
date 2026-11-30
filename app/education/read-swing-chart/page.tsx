import type { Metadata } from "next";
import Link from "next/link";
import { GuideFigure, GuideSection, LearningGuide } from "../../components/learning-guide";

export const metadata:Metadata={
  title:"How to Read the Darth Algo Swing Dashboard",
  description:"Learn the Swing dashboard, trend cloud, buy/sell markers, entry, stop and target levels using real recorded Darth Algo chart examples.",
  alternates:{canonical:"/education/read-swing-chart"},
  openGraph:{title:"Read the Darth Algo Swing chart",description:"Understand context, signals and planned levels on a real recorded chart.",url:"/education/read-swing-chart",images:[{url:"/indicators/swing-overview.png",alt:"Recorded Darth Algo Swing chart"}]},
};
export default function ReadSwingGuide(){
  return <LearningGuide title="Read the Swing chart, one layer at a time." description="Start with context, review the signal, and understand the planned levels. These recorded examples explain the display." time="5 min">
    <p className="mb-8 rounded-xl border border-white/15 bg-white/[.025] p-5 text-sm leading-7 text-zinc-400">The screenshots below show a selected historical example, including information visible after the move. They demonstrate features, not a live signal, verified trade or typical result. Charts by TradingView.</p>
    <GuideSection id="dashboard" number="01" title="Start with the dashboard.">
      <div className="grid items-start gap-6 sm:grid-cols-[260px_1fr]">
        <GuideFigure src="/indicators/swing-dashboard.png" alt="Darth Algo Swing dashboard showing Market UPTREND, buy setup guidance, last signal BUY, and TARGET 2 HIT" width={212} height={177} caption="Actual Swing dashboard, shown at its native detail size." />
        <div><p>Read each row for its own job:</p><dl className="mt-4 space-y-3 text-sm leading-7">{[["Market","The market context reported by the tool in this capture."],["Guidance","The direction of setups the display suggests reviewing."],["Last Signal","The most recent signal reported in this view, which may be historical."],["Trade Plan","Status associated with the displayed plan. “TARGET 2 HIT” is a later observation here."],["Current Candle","The tool’s current candle note at the moment of capture."],["Risk / Reward","A displayed plan comparison, not an account return or guarantee."]].map(([term,copy])=><div key={term}><dt className="font-bold text-white">{term}</dt><dd className="text-zinc-400">{copy}</dd></div>)}</dl></div>
      </div>
      <p>A screenshot captured after a target was reached cannot show that you knew the outcome before entering. Match the dashboard to the chart and the moment you are reviewing.</p>
    </GuideSection>
    <GuideSection id="cloud-and-signal" number="02" title="Put the signal back into context.">
      <GuideFigure src="/indicators/swing-trend-cloud.png" alt="Recorded Swing trend cloud across bullish and bearish portions of a chart" width={1183} height={471} caption="The genuine trend-cloud view retains the surrounding candles. Charts by TradingView." />
      <p>The cloud makes changes in directional context visible. A BUY or SELL label identifies a condition reported by the indicator; it does not guarantee the next candle or the next trend.</p>
      <p>Look around the marker: what market and timeframe are you viewing, how has price behaved, and do you understand the conditions you intend to trade? If the display is ambiguous, you can wait. A completed historical chart does not prove when every label first appeared in real time.</p>
    </GuideSection>
    <GuideSection id="levels" number="03" title="Read entry, stop and targets together.">
      <GuideFigure src="/indicators/swing-risk-plan.png" alt="Recorded Swing long example with ENTRY and STOP lines plus TARGET 1 and TARGET 2" width={514} height={325} caption="Selected long-plan example after a favorable move. The earlier SELL label and surrounding candles are retained. Charts by TradingView." />
      <div className="grid gap-3 sm:grid-cols-2">{[["Entry","The reference level for the displayed plan."],["Stop","The plan’s downside reference in this long example."],["Target 1","A possible first exit area to evaluate."],["Target 2","A farther planned level, with no promise it will be reached."]].map(([title,copy])=><div key={title} className="rounded-lg border border-white/10 bg-white/[.025] p-5"><h3 className="font-bold text-white">{title}</h3><p className="mt-2 text-sm leading-7 text-zinc-400">{copy}</p></div>)}</div>
      <p>The distance between entry and stop is only part of a risk decision. Position size, contract value, execution costs and actual fill prices also matter. A drawn line does not place an order, guarantee a fill or protect the account by itself.</p>
    </GuideSection>
    <GuideSection id="review" number="04" title="Use a short review before acting.">
      <ol className="list-decimal space-y-3 pl-5"><li>Confirm the correct indicator, market and timeframe.</li><li>Read trend context before focusing on a signal.</li><li>Identify invalidation before considering a target.</li><li>Check whether the setup fits your own tested process.</li><li>Skip situations you cannot explain clearly.</li></ol>
      <p>To assess performance, review a defined sample across favorable and unfavorable conditions with documented rules and realistic costs. A few selected screenshots cannot establish a win rate.</p>
      <Link href="/start" className="product-primary">Practice with the interactive chart →</Link>
    </GuideSection>
  </LearningGuide>;
}

