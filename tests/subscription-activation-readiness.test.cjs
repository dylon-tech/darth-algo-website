const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');

(async()=>{
  const cache=new Map(),queries=[],env={...process.env};let fail=false,missing=false,dbCalls=0,transactionModes=[];
  const fixture=()=>({
    runtime_role:'fixture_runtime',schema:'public',resolved_table:missing?null:'os_subscription_activation',public_table:missing?null:'os_subscription_activation',can_create_in_public:false,
    relation:missing?null:'os_subscription_activation',owner_role:missing?null:'fixture_owner',owner_privileges_available:missing?null:false,estimated_rows:missing?null:'-1',total_bytes:missing?null:'32768',
    columns:missing?[]:[{name:'amount_paid_cents',type:'integer',notNull:true,defaultExpression:null,secret:'must-not-leak'}],
    constraints:missing?[]:[{name:'os_subscription_activation_amount_paid_cents_check',type:'c',definition:'CHECK ((amount_paid_cents > 0))'}],
    locks:missing?[]:[{mode:'AccessShareLock',granted:true,count:1}],connection_string:'postgres://must-not-leak',
  });
  const sql=async(parts,...values)=>{
    const query=parts.join('?');queries.push(query);assert.equal(values.length,0,'Catalog target is fixed, not request-controlled');
    if(query.trim().startsWith('set local')){assert.match(query,/statement_timeout\s*=\s*'5s'/);return[];}
    assert.match(query.trim(),/^select current_user/);assert.match(query,/from pg_attribute/);assert.match(query,/from pg_constraint/);assert.match(query,/from pg_locks/);
    assert.doesNotMatch(query,/from\s+(?:public\.)?os_subscription_activation\b/i,'Never read customer records');
    if(fail)throw new Error('permission denied postgres://must-not-leak SQL-private-query');
    return[fixture()];
  };
  sql.begin=async(mode,callback)=>{transactionModes.push(mode);assert.equal(mode,'read only');return callback(sql);};
  function load(filename){
    filename=path.resolve(__dirname,'..',filename);if(cache.has(filename))return cache.get(filename);
    const mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;
    mod.require=id=>id.endsWith('/affiliate-db')?{db:()=>{dbCalls++;return sql;}}:id.startsWith('.')?load(path.relative(path.resolve(__dirname,'..'),path.resolve(path.dirname(filename),id)+'.ts')):require(id);
    cache.set(filename,mod.exports);mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);return mod.exports;
  }
  try{
    const readiness=load('app/lib/subscription-activation-readiness.ts');
    let result=await readiness.subscriptionActivationReadiness();assert.equal(result.status,'observed');assert.equal(result.runtime.canCreateInPublic,false);assert.equal(result.relation.ownerPrivilegesAvailable,false);
    assert.equal(result.relation.estimatedRows,'-1','Unknown catalog row estimate is preserved, not converted to zero');assert.equal(result.relation.totalBytes,'32768');assert.equal(result.columns[0].defaultExpression,null);
    assert.equal(queries.length,2,'One timeout setting and one bounded catalog statement');assert.equal(transactionModes.length,1);
    assert.doesNotMatch(JSON.stringify(result),/must-not-leak|ready"|connection_string/);
    assert.equal(result.constraints[0].definition,'CHECK ((amount_paid_cents > 0))');assert.equal(result.locks[0].count,'1');

    missing=true;result=await readiness.subscriptionActivationReadiness();assert.equal(result.status,'not_initialized');assert.equal(result.relation,null);assert.equal(result.columns.length,0);assert.equal(result.runtime.publicTable,null);
    fail=true;result=await readiness.subscriptionActivationReadiness();assert.equal(result.status,'unavailable');assert.equal(result.relation,undefined);assert.doesNotMatch(JSON.stringify(result),/must-not-leak|SQL-private-query|permission denied/);
    fail=false;missing=false;

    process.env.AI_OS_ENABLED='true';process.env.AI_OS_OWNER_KEY='catalog-test-only-owner-key-'.repeat(3);
    const session=load('app/lib/business-os/owner-session.ts'),route=load('app/api/owner/subscription-activation-readiness/route.ts');
    const url='https://www.darthalgo.com/api/owner/subscription-activation-readiness',cookie=session.ownerCookie+'='+session.createOwnerSession(process.env.AI_OS_OWNER_KEY);
    const before=dbCalls;let response=await route.GET(new Request(url));assert.equal(response.status,401);assert.equal(dbCalls,before,'Unauthenticated request does not open a database connection');
    response=await route.GET(new Request(url,{headers:{cookie:'darth_os_owner=invalid'}}));assert.equal(response.status,401);assert.equal(dbCalls,before);
    response=await route.GET(new Request(url+'?table=other&action=migrate',{headers:{cookie}}));assert.equal(response.status,200);assert.equal((await response.json()).status,'observed');
    assert.match(response.headers.get('cache-control'),/no-store/);assert.equal(response.headers.get('vary'),'Cookie');assert.match(response.headers.get('x-robots-tag'),/noindex/);
    missing=true;response=await route.GET(new Request(url,{headers:{cookie}}));assert.equal(response.status,200);assert.equal((await response.json()).status,'not_initialized');
    fail=true;response=await route.GET(new Request(url,{headers:{cookie}}));assert.equal(response.status,503);assert.equal((await response.json()).status,'unavailable');
    process.env.AI_OS_ENABLED='false';const stopped=dbCalls;response=await route.GET(new Request(url,{headers:{cookie}}));assert.equal(response.status,401);assert.equal(dbCalls,stopped);
    assert.equal(route.POST,undefined,'No mutation handler is exposed');
    assert(queries.every(query=>/^\s*(?:select|set local statement_timeout)\b/i.test(query)));
    console.log('PASS catalog readiness: authenticated GET, explicit read-only transaction, 5-second single metadata query, no row/provider reads, missing/permission/error truthfulness, sanitized output and private caching.');
  }finally{process.env=env;}
})().catch(error=>{console.error(error);process.exitCode=1;});
