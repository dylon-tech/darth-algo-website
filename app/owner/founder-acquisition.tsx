'use client';

import {Empty,SectionHeading,SourceNote,money} from './founder-shared';
import s from './founder.module.css';

type VisitGroup={path:string;source:string;campaign:string;content:string;page_tab_visits:number;checkout_clicks:number};
type CheckoutGroup={source:string;campaign:string;currency:string;paidCheckouts:number;trialStarts:number;initialAmountTotal:number};
type SubscriptionGroup={source:string;campaign:string;content:string;currency:string;firstPaidSubscriptions:number;trialToPaidSubscriptions:number;firstPaidInvoiceAmount:number};
export type AcquisitionSnapshot={
 checkedAt:string;
 visits:{status:string;data:{groups:VisitGroup[];trackingStartedAt:string;definitions:string;limitations:string;groupsTruncated?:boolean;capacityReachedDays?:unknown[]}|null};
 conversions:{status:string;data:{
  groups:CheckoutGroup[];untaggedSessions:number;scannedSessions?:number;taggedSessions?:number;periodStart?:string;periodEnd?:string;attribution:string;limitations:string;
  subscriptionPayments?:{status:string;groups:SubscriptionGroup[]|null;taggedSubscriptions?:number;ambiguousSubscriptions?:number;renewalInvoicesExcluded?:number;limitations?:string;limitation?:string};
 }|null};
};

export default function FounderAcquisition({data:a}:{data:AcquisitionSnapshot|null}){
 const visits=a?.visits.status==='available'?a.visits.data:null;
 const checkout=a?.conversions.status==='available'?a.conversions.data:null;
 const payments=checkout?.subscriptionPayments;
 const paymentGroups=payments?.status==='available'?payments.groups:null;
 const observations=visits?.groups.reduce((n,g)=>n+g.page_tab_visits,0)??null;
 const clicks=visits?.groups.reduce((n,g)=>n+g.checkout_clicks,0)??null;
 const trials=checkout?.groups.reduce((n,g)=>n+g.trialStarts,0)??null;
 const firstPaid=paymentGroups?.reduce((n,g)=>n+g.firstPaidSubscriptions,0)??null;
 const trialPaid=paymentGroups?.reduce((n,g)=>n+g.trialToPaidSubscriptions,0)??null;
 const sourceTotals=new Map<string,number>();
 for(const row of visits?.groups||[])sourceTotals.set(row.source,(sourceTotals.get(row.source)||0)+row.page_tab_visits);
 const sources=[...sourceTotals].sort((a,b)=>b[1]-a[1]);
 return <>
  <div className={s.metrics}>
   <div className={s.metric}><span>Observed page visits</span><strong>{observations??'—'}</strong><small>Last 30 days · browser-tab/page observations</small></div>
   <div className={s.metric}><span>Checkout link clicks</span><strong>{clicks??'—'}</strong><small>Clicks, before payment</small></div>
   <div className={s.metric}><span>Tagged trial starts</span><strong>{trials??'—'}</strong><small>Completed checkouts with a verified trial</small></div>
   <div className={s.metric}><span>Tagged first paid subscriptions</span><strong>{firstPaid??'—'}</strong><small>{trialPaid===null?'Post-trial payment evidence unavailable':trialPaid+' followed a trial'}</small></div>
  </div>
  <div className={s.card} style={{marginTop:16}}><h3>Read the steps separately</h3><p className={s.soft}>Visits are page observations, not unique people. Trial and payment counts cover tagged Stripe sessions only. They are not a matched conversion rate.</p><p className={s.soft}>The first paid subscription count uses its first eligible recurring invoice. It can overlap paid checkout counts below; do not add them together.</p></div>
  <SectionHeading title='Where visitors come from'/>
  {sources.length?<div className={s.card}>{sources.slice(0,12).map(([source,count])=><div className={s.barRow} key={source}><span>{source||'Unknown'}</span><div className={s.barTrack}><span style={{width:`${count/Math.max(...sources.map(x=>x[1]),1)*100}%`}}/></div><strong>{count}</strong></div>)}</div>:<Empty title={visits?'No page observations in this window':'Traffic evidence unavailable'}>{visits?'The collector returned no retained observations for the current window.':'The website collector has not returned a verified snapshot.'}</Empty>}
  {visits?.groupsTruncated&&<p className={s.soft}>Only the first 500 groups were returned; displayed totals are partial.</p>}
  {Boolean(visits?.capacityReachedDays?.length)&&<p className={s.soft}>The collection limit was reached on {visits!.capacityReachedDays!.length} day(s). Traffic coverage is partial.</p>}
  <SectionHeading title='Tagged checkout outcomes'/>
  {checkout?.groups.length?<div className={s.group}>{checkout.groups.map((g,i)=><div className={s.row} key={i}><div><strong>{g.campaign}</strong><small>{g.source} · {g.paidCheckouts} paid checkouts · {g.trialStarts} trial starts</small></div><span>{money(g.initialAmountTotal,g.currency)}</span></div>)}</div>:<Empty title={checkout?'No tagged checkout outcomes returned':'Checkout evidence unavailable'}>Unattributed sales remain separate. A click or trial start is not a paid customer.</Empty>}
  <SectionHeading title='First recurring payments'/>
  {paymentGroups?.length?<div className={s.group}>{paymentGroups.map((g,i)=><div className={s.row} key={i}><div><strong>{g.campaign}</strong><small>{g.source} · {g.firstPaidSubscriptions} first paid · {g.trialToPaidSubscriptions} after trial</small></div><span>{money(g.firstPaidInvoiceAmount,g.currency)}</span></div>)}</div>:<Empty title={paymentGroups?'No first recurring payments in this sample':'First-payment evidence unavailable'}>{paymentGroups?'No eligible positive recurring invoice was found for the covered tagged subscriptions. This is not an account-wide sales total.':payments?.limitation||'A complete invoice read is needed to distinguish trial conversion from renewal.'}</Empty>}
  <SourceNote source='Website observation ledger and live Stripe checkout/invoice records' at={a?.checkedAt}>
   <p>{visits?.definitions}</p><p>{visits?.limitations}</p><p>{checkout?.attribution}</p><p>{checkout?.limitations}</p><p>{payments?.limitations||payments?.limitation}</p>
   {checkout&&<p>Untagged checkout sessions: {checkout.untaggedSessions}. Missing attribution is not assigned to a campaign.</p>}
   {payments?.status==='available'&&<p>Tagged subscriptions examined: {payments.taggedSubscriptions??'—'}. Ambiguous subscriptions excluded: {payments.ambiguousSubscriptions??'—'}. Renewal invoices excluded: {payments.renewalInvoicesExcluded??'—'}.</p>}
  </SourceNote>
 </>;
}

