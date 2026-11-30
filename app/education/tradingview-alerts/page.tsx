import type { Metadata } from "next";
import Link from "next/link";
import { GuideSection, LearningGuide } from "../../components/learning-guide";

export const metadata:Metadata={
  title:"How to Set Up TradingView Indicator Alerts",
  description:"Create a Darth Algo indicator alert, check its condition and timeframe, and understand why changing chart settings does not update an existing alert.",
  alternates:{canonical:"/education/tradingview-alerts"},
};
export default function AlertsGuide(){
  return <LearningGuide title="Set an alert you can understand." description="An alert should tell you which condition needs attention. Check the tool, chart and notification settings before relying on it." time="4 min">
    <GuideSection id="prepare" number="01" title="Set the chart up first.">
      <p>Add the correct Darth Algo tool to your intended TradingView chart. Confirm the market, timeframe and indicator inputs. If the indicator is missing, follow the <Link href="/education/tradingview-setup" className="text-white underline underline-offset-4">setup and access guide</Link> first.</p>
      <p>Use the conditions actually offered by the indicator version on your chart. Alert availability and limits depend on your TradingView account and the script.</p>
    </GuideSection>
    <GuideSection id="create" number="02" title="Choose the condition and notification.">
      <ol className="list-decimal space-y-4 pl-5"><li>Open TradingView’s alert dialog using <strong className="text-white">Create alert</strong>, or the indicator’s <strong className="text-white">Add alert</strong> action.</li><li>In <strong className="text-white">Condition</strong>, select the intended indicator and one of its available conditions. Read the full condition instead of choosing by a familiar name alone.</li><li>Review the interval, trigger frequency and expiration where offered. Some script alerts control their trigger frequency inside the script.</li><li>Give the alert a useful name containing the market, tool and condition.</li><li>Select the notification method you will actually use, then save the alert and check its status in the alert manager.</li></ol>
      <p>If you want phone notifications, check that the TradingView app and your phone’s notification permissions are configured. An alert that is expired or stopped is not an active notification channel.</p>
    </GuideSection>
    <GuideSection id="settings-snapshot" number="03" title="Changed your settings? Check the alert too.">
      <div className="rounded-xl border border-rose-400/30 bg-rose-400/[.07] p-6"><h3 className="text-xl font-bold text-white">Existing alerts keep their saved settings.</h3><p className="mt-3">TradingView states that changing an indicator’s parameters on the chart does not update an alert already created from it. Recreate the alert with the intended configuration, and remove the obsolete one if it is no longer wanted.</p></div>
      <p>Keep a short note of the indicator version, symbol, interval, inputs and chosen condition. If a notification looks unexpected, compare it with those saved settings and the alert log.</p>
    </GuideSection>
    <GuideSection id="review" number="04" title="Treat the notification as a prompt to review.">
      <p>An alert reports that its configured condition triggered. Review the chart and your plan before deciding what to do. This setup guide creates a notification; it does not connect a broker or submit a trade.</p>
      <p>For a problem with the Darth Algo tool, <Link href="/support" className="text-white underline underline-offset-4">contact support</Link> with the tool name, timeframe, relevant settings and the alert message. Hide account and payment details in any screenshot.</p>
    </GuideSection>
    <aside className="mt-8 rounded-xl border border-white/10 p-6 text-sm leading-7 text-zinc-400" aria-label="Official sources"><h2 className="font-bold text-white">TradingView references</h2><ul className="mt-3 list-disc space-y-2 pl-5"><li><a href="https://www.tradingview.com/support/solutions/43000595315-how-to-set-up-alerts/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">How to set up alerts</a></li><li><a href="https://www.tradingview.com/support/solutions/43000763315-getting-started-with-technical-alerts/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Getting started with technical alerts</a></li><li><a href="https://www.tradingview.com/support/solutions/43000595311-manage-alerts/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Manage alerts</a></li></ul><p className="mt-3">Reviewed November 30, 2026. Labels and available options may vary by app version and account.</p></aside>
  </LearningGuide>;
}

