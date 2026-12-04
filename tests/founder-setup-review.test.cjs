const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
(async()=>{
 const {PGlite}=await import(process.env.OS_TEST_PGLITE_MODULE||'@electric-sql/pglite');
 const database=new PGlite(),queries=[],cache=new Map();
 const makeSql=executor=>{
  const sql=async(parts,...values)=>{const query=parts.reduce((all,part,index)=>all+(index?'$'+index:'')+part,'');queries.push(query);if(query.includes('pg_advisory_xact_lock'))return[];return(await executor.query(query,values)).rows;};
  sql.unsafe=query=>executor.exec(query);sql.json=JSON.stringify;sql.begin=callback=>database.transaction(tx=>callback(makeSql(tx)));return sql;
 };
 const sql=makeSql(database);
 function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;mod.require=id=>id.endsWith('/affiliate-db')?{db:()=>sql}:id.endsWith('/stripe')?(()=>{throw Error('Provider import forbidden in Inbox reads');})():id.startsWith('.')?load(path.resolve(path.dirname(file),id)+'.ts'):require(id);cache.set(file,mod.exports);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,file);return mod.exports;}
 const api=load('app/lib/business-os/founder-inbox.ts'),labels=load('app/lib/business-os/founder-inbox-summary.ts');
 const setup=feed=>feed.items.filter(item=>item.kind==='setup_review');
 try{
  await database.exec(fs.readFileSync('app/lib/business-os/schema.ts','utf8').match(/export const schema = `([\s\S]*?)`;/)[1]);
  let feed=await api.founderInbox();assert.equal(feed.status,'partial');assert.equal(feed.unreadCount,null);assert.equal(feed.sources.find(x=>x.id==='activations').status,'unavailable');
  await database.exec(`create table os_subscription_activation (
   checkout_session_id text primary key,customer_id text,plan_name text,tradingview_username text,status text,created_at timestamptz,last_checked_at timestamptz);
   insert into os_subscription_activation values ('cs_live_legacy','cus_fixture','Pro','fixture_user','access_unverified',now(),null),('cs_live_verified','cus_fixture','Swing','fixture_user','access_verified',now(),null);`);
  queries.length=0;feed=await api.founderInbox();assert.equal(feed.status,'ready');assert.equal(setup(feed).length,1);
  let item=setup(feed)[0],id=item.id;assert.equal(id,'activation:cs_live_legacy');assert.match(item.body,/paid checkout recorded/);assert.doesNotMatch(item.body,/zero-total trial/);assert.equal(item.sourceHref,'/owner?tab=customers');
  let detail=await api.founderInboxDetail(id);assert.equal(detail.item.body,item.body);assert.equal(detail.canSend,false);
  assert(queries.every(query=>query.trim().startsWith('select ')),'Old-schema list/detail must not initialize tables or write records');
  assert.equal(api.validInboxId(id),true);assert.equal(labels.validInboxId(id),true);assert.equal(labels.validInboxId('access:00000000-0000-0000-0000-000000000001'),true);
  for(const invalid of ['activation:cs_','activation:cs_live_bad\n','activation:cs_live_bad/route',"activation:cs_x' OR true",'activation:cs_'+'a'.repeat(201)])assert.equal(labels.validInboxId(invalid),false);
  assert.throws(()=>api.validateInboxUpdate({operation:'update',id,expectedVersion:0,patch:{draft:'No send'}}),/INVALID_DRAFT/);
  await api.updateFounderInbox({operation:'update',id,expectedVersion:0,patch:{read:true,resolved:true}});
  assert.ok((await api.founderInboxDetail(id)).item.state.resolvedAt);assert.equal((await sql`select status from os_subscription_activation where checkout_session_id='cs_live_legacy'`)[0].status,'access_unverified');

  // Optional future columns are fixture data only. This stage introduces no
  // migration or trial collector; it must read later truthful evidence safely.
  await database.exec(`alter table os_subscription_activation add column evidence_kind text not null default 'paid_checkout';
   alter table os_subscription_activation add column trial_ends_at timestamptz;
   insert into os_subscription_activation values ('cs_live_trial','cus_fixture','Swing','fixture_user','access_unverified',now(),null,'trial_checkout',now()+interval '2 days'),
    ('cs_live_expired','cus_fixture','Swing',null,'username_review',now()-interval '3 hours',null,'trial_checkout',now()-interval '1 hour');`);
  feed=await api.founderInbox();item=setup(feed).find(x=>x.id==='activation:cs_live_trial');assert.match(item.body,/zero-total trial checkout, not a paid sale/);assert.equal(item.sourceStatus,'access_unverified');
  const expiredId='activation:cs_live_expired';item=setup(feed).find(x=>x.id===expiredId);assert.equal(item.sourceStatus,'trial_ended_review');assert.match(item.summary.result,/current billing and access need review/);const expiryAt=item.at;
  await api.updateFounderInbox({operation:'update',id:expiredId,expectedVersion:0,patch:{read:true,resolved:true}});
  await sql`update os_founder_inbox_state set read_at=now()-interval '2 hours',resolved_at=now()-interval '2 hours' where item_id=${expiredId}`;
  item=setup(await api.founderInbox()).find(x=>x.id===expiredId);assert.equal(item.state.resolvedAt,null);assert.equal(item.unread,true);assert.equal(item.at,expiryAt);
  await api.updateFounderInbox({operation:'update',id:expiredId,expectedVersion:1,patch:{read:true}});
  item=setup(await api.founderInbox()).find(x=>x.id===expiredId);assert.equal(item.unread,false);assert.equal(item.at,expiryAt,'Refresh must not invent a new expiry event');
  await sql`update os_subscription_activation set status='canceled',last_checked_at=now() where checkout_session_id='cs_live_trial'`;
  assert.equal(setup(await api.founderInbox()).some(x=>x.id==='activation:cs_live_trial'),false);assert.equal((await api.founderInboxDetail('activation:cs_live_trial')).item.sourceStatus,'canceled');
  queries.length=0;await api.founderInbox();await api.founderInboxDetail(expiredId);assert(queries.every(query=>query.trim().startsWith('select ')));
  await database.exec('drop table os_subscription_activation');feed=await api.founderInbox();assert.equal(feed.status,'partial');assert.equal(feed.unreadCount,null);assert.equal(feed.sources.find(x=>x.id==='activations').status,'unavailable');
  console.log('PASS setup-review projection: legacy reads, missing-source coverage, future trial evidence, stable IDs/expiry, terminal filtering, presentation-only controls and no provider/migration calls.');
 }finally{await database.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
