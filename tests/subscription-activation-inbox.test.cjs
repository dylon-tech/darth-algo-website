const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

(async () => {
  const {PGlite} = await import(process.env.OS_TEST_PGLITE_MODULE || '@electric-sql/pglite');
  const database = new PGlite(), queries = [], cache = new Map();
  const makeSql = executor => {
    const sql = async (parts, ...values) => {
      const query = parts.reduce((all, part, index) => all + (index ? '$' + index : '') + part, '');
      queries.push(query);
      if (query.includes('pg_advisory_xact_lock')) return [];
      return (await executor.query(query, values)).rows;
    };
    sql.unsafe = query => executor.exec(query);
    sql.json = JSON.stringify;
    sql.begin = callback => database.transaction(tx => callback(makeSql(tx)));
    return sql;
  };
  const sql = makeSql(database), now = Math.floor(Date.now()/1000);
  let subscription = {id:'sub_fixturetrial',customer:'cus_fixture',livemode:true,status:'trialing',trial_start:now-60,trial_end:now+172740};
  let stripeReads = 0;
  // The zero-total/paid shape was observed in real Stripe Checkout; identities
  // and times are synthetic. No live Stripe call or message is made by this test.
  const provider = {
    checkout:{sessions:{listLineItems:async () => {stripeReads++;return {has_more:false,data:[{quantity:1,price:{id:'price_1TyfRJLAuZzjYekvDZhVu7GD',product:'prod_UycgwPt0RlecEZ'}}]};}}},
    subscriptions:{retrieve:async () => {stripeReads++;return subscription;}},
  };
  function load(filename) {
    filename=path.resolve(filename);if(cache.has(filename))return cache.get(filename);
    const mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;
    mod.require=id => id.endsWith('/affiliate-db')?{db:()=>sql}:id.endsWith('/stripe')?{stripe:()=>provider}:id.startsWith('.')?load(path.resolve(path.dirname(filename),id)+'.ts'):require(id);
    cache.set(filename,mod.exports);
    mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
    return mod.exports;
  }
  const inbox=load('app/lib/business-os/founder-inbox.ts'),activation=load('app/lib/subscription-activation.ts');
  const labels=load('app/lib/business-os/founder-inbox-summary.ts');
  const session={id:'cs_live_fixturetrial',subscription:subscription.id,customer:subscription.customer,livemode:true,mode:'subscription',status:'complete',payment_status:'paid',amount_total:0,currency:'usd',custom_fields:[{key:'tradingviewusername',type:'text',text:{value:'fixture_user'}}]};
  const event=change=>({id:'evt_fixturetrial',livemode:true,type:'checkout.session.completed',data:{object:{...session,...change}}});
  const setupItems=feed=>feed.items.filter(item=>item.kind==='setup_review');
  try {
    await database.exec(fs.readFileSync('app/lib/business-os/schema.ts','utf8').match(/export const schema = `([\s\S]*?)`;/)[1]);
    let feed=await inbox.founderInbox();
    assert.equal(feed.status,'partial');assert.equal(feed.unreadCount,null);
    assert.equal(feed.sources.find(source=>source.id==='activations').status,'unavailable','Absent activation storage cannot look like a healthy empty queue');

    // Existing production schema, before the PR159 migration. GET must read it
    // without ALTER, initialization, any provider call, or a false trial label.
    await database.exec(`create table os_subscription_activation (
      checkout_session_id text primary key,subscription_id text not null unique,customer_id text,stripe_event_id text not null,
      product_id text not null,price_id text not null,plan_name text not null check(plan_name in ('Swing','Scalper','Pro')),
      tradingview_username text,amount_paid_cents integer not null check(amount_paid_cents>0),currency text not null,
      status text not null default 'access_unverified' check(status in ('access_unverified','username_review','subscription_review','canceled','access_verified')),
      created_at timestamptz not null default now(),last_checked_at timestamptz,access_verified_at timestamptz);
      insert into os_subscription_activation values ('cs_live_legacy','sub_legacy','cus_fixture','evt_legacy','prod_fixture','price_fixture','Pro','fixture_user',2900,'usd','access_unverified',now(),null,null);`);
    queries.length=0;feed=await inbox.founderInbox();
    assert.equal(feed.status,'ready');assert.equal(setupItems(feed).length,1);
    assert.match(setupItems(feed)[0].body,/paid checkout recorded/);assert.doesNotMatch(setupItems(feed)[0].body,/zero-total trial/);
    assert(queries.every(query=>query.trim().startsWith('select ')));assert.equal(stripeReads,0);
    await sql`update os_subscription_activation set status='access_verified',access_verified_at=now() where checkout_session_id='cs_live_legacy'`;

    await activation.captureSubscriptionActivation(event());
    let items=setupItems(await inbox.founderInbox());assert.equal(items.length,1);
    const id=items[0].id,at=items[0].at;
    assert.equal(id,'activation:'+session.id);assert.equal(items[0].sourceStatus,'access_unverified');
    assert.match(items[0].body,/zero-total trial checkout, not a paid sale/);assert.match(items[0].body,/does not grant access or send/);
    assert.equal(labels.inboxRecordStatus(items[0]),'Access unverified');assert.equal(items[0].sourceHref,'/owner?tab=customers');
    assert.equal(inbox.validInboxId(id),true);assert.equal(labels.validInboxId(id),true,'Client and server use the same deep-link validator');
    for(const invalid of ['activation:cs_','activation:cs_live_bad\n','activation:cs_live_bad/route',"activation:cs_x' OR true",'activation:cs_'+'a'.repeat(201)])assert.equal(labels.validInboxId(invalid),false);
    assert.equal(labels.validInboxId('access:00000000-0000-0000-0000-000000000001'),true,'Existing access-request deep links also survive refresh');
    await activation.captureSubscriptionActivation(event());
    items=setupItems(await inbox.founderInbox());assert.equal(items.length,1);assert.equal(items[0].id,id);assert.equal(items[0].at,at);
    let detail=await inbox.founderInboxDetail(id);assert.equal(detail.item.body,items[0].body);assert.equal(detail.canSend,false);
    assert.throws(()=>inbox.validateInboxUpdate({operation:'update',id,expectedVersion:0,patch:{draft:'Should not send'}}),/INVALID_DRAFT/);

    await inbox.updateFounderInbox({operation:'update',id,expectedVersion:0,patch:{read:true,resolved:true}});
    assert.ok(setupItems(await inbox.founderInbox())[0].state.resolvedAt);
    await sql`update os_subscription_activation set created_at=now()-interval '3 hours',trial_ends_at=now()-interval '1 hour' where checkout_session_id=${session.id}`;
    await sql`update os_founder_inbox_state set read_at=now()-interval '2 hours',resolved_at=now()-interval '2 hours' where item_id=${id}`;
    items=setupItems(await inbox.founderInbox());assert.equal(items.length,1);assert.equal(items[0].sourceStatus,'trial_ended_review');
    assert.equal(items[0].state.resolvedAt,null);assert.equal(items[0].unread,true);assert.match(items[0].summary.result,/current billing and access need review/);
    const expiryAt=items[0].at;assert.equal(setupItems(await inbox.founderInbox())[0].at,expiryAt,'Refresh is not a new expiry event');
    await inbox.updateFounderInbox({operation:'update',id,expectedVersion:1,patch:{read:true}});
    assert.equal(setupItems(await inbox.founderInbox())[0].unread,false,'Read expiry stays read on another refresh');

    await activation.captureSubscriptionActivation({id:'evt_canceled',livemode:true,type:'customer.subscription.deleted',data:{object:subscription}});
    await activation.captureSubscriptionActivation(event());assert.equal(setupItems(await inbox.founderInbox()).length,0,'Canceled/verified sources leave the setup review queue; late replays do not restore them');
    detail=await inbox.founderInboxDetail(id);assert.equal(detail.item.sourceStatus,'canceled');assert.equal(labels.inboxRecordStatus(detail.item),'Cancellation recorded');
    subscription={...subscription,id:'sub_fixturepaid',status:'active'};
    await activation.captureSubscriptionActivation(event({id:'cs_live_fixturepaid',subscription:subscription.id,amount_total:1499}));
    items=setupItems(await inbox.founderInbox());assert.equal(items.length,1);assert.match(items[0].body,/paid checkout recorded/);assert.doesNotMatch(items[0].body,/zero-total trial/);
    const [paid]=await sql`select amount_paid_cents,evidence_kind from os_subscription_activation where checkout_session_id='cs_live_fixturepaid'`;
    assert.equal(paid.amount_paid_cents,1499);assert.equal(paid.evidence_kind,'paid_checkout');

    // Checkout obtained a trialing response, then cancellation arrived before
    // its first INSERT. Both handlers must serialize; the canceled row cannot
    // return to the setup queue from the previously obtained response.
    subscription={...subscription,id:'sub_race',status:'trialing'};
    const priorRetrieve=provider.subscriptions.retrieve,snapshot={...subscription};
    let reachedRead,releaseRead;
    const readStarted=new Promise(resolve=>{reachedRead=resolve;});
    provider.subscriptions.retrieve=async()=>{stripeReads++;reachedRead();return new Promise(resolve=>{releaseRead=resolve;});};
    const capture=activation.captureSubscriptionActivation(event({id:'cs_live_race',subscription:subscription.id}));
    await readStarted;
    subscription={...subscription,status:'canceled'};
    const deletion=activation.captureSubscriptionActivation({id:'evt_racecancel',livemode:true,type:'customer.subscription.deleted',data:{object:subscription}});
    await new Promise(resolve=>setTimeout(resolve,25));releaseRead(snapshot);
    await Promise.all([capture,deletion]);provider.subscriptions.retrieve=priorRetrieve;
    assert.equal((await sql`select status from os_subscription_activation where checkout_session_id='cs_live_race'`)[0].status,'canceled','Concurrent deletion cannot update zero rows and be lost');
    assert.equal(setupItems(await inbox.founderInbox()).length,1);
    subscription={...subscription,id:'sub_deletefirst'};
    await activation.captureSubscriptionActivation({id:'evt_deletefirst',livemode:true,type:'customer.subscription.deleted',data:{object:subscription}});
    await activation.captureSubscriptionActivation(event({id:'cs_live_deletefirst',subscription:subscription.id}));
    assert.equal((await sql`select checkout_session_id from os_subscription_activation where checkout_session_id='cs_live_deletefirst'`).length,0,'Delete-first capture rechecks current canceled subscription');

    const beforeReads=stripeReads;queries.length=0;
    feed=await inbox.founderInbox();await inbox.founderInboxDetail(items[0].id);
    assert(queries.every(query=>query.trim().startsWith('select ')));assert.equal(stripeReads,beforeReads,'Inbox reads do not contact Stripe or run a worker');
    await sql`drop table os_subscription_activation`;feed=await inbox.founderInbox();
    assert.equal(feed.status,'partial');assert.equal(feed.unreadCount,null);assert.equal(feed.sources.find(source=>source.id==='activations').status,'unavailable');
    console.log('PASS trial checkout -> one durable setup item, duplicate replay, paid/legacy schema, honest expired/canceled states, shared deep links, read-only coverage and no provider writes.');
  } finally {await database.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
