// Two isolated phones, v66 and the release candidate, using the actual client.
// Simulate revision checks in memory. No accounts, real profiles or hosted RPCs.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),origin='http://127.0.0.1:42129';
const files=['index.html','assets/household.css','assets/cloud-kitchen.js'];
const old=new Map(files.map(f=>[f,execFileSync('git',['show','stocked-v66:'+f],{cwd:root,maxBuffer:4e6})]));
const sdk=`window.STOCKED_CLOUD_CONFIG={enabled:true,supabaseUrl:'https://test.supabase.co',publishableKey:'sb_publishable_test'};
window.supabase={createClient:()=>({auth:{getUser:async()=>({data:{user:{id:window.testId}}}),onAuthStateChange:()=>{}},rpc:(n,a)=>window.fakeRpc(n,a)})};`;
const data=new Map(),ops=new Map(),errors=[];
function put(store,body,version=1,deleted=false){
  const row={record_id:body.id,store,body,version,deleted};
  data.set(store+'/'+body.id,row);
  return row;
}
function reset(milk=false){
  data.clear();ops.clear();
  const now=Date.now();
  put('meta',{id:'household',locations:[{id:'fridge',name:'Kitchen fridge',kind:'fridge'}],members:[{name:'Alex'}],
    stores:[{id:'club',name:'Costco'}],staples:[],allergies:[],dislikes:[],people:2,aisleOrder:{}});
  const food=milk?{name:'Whole milk',cat:'dairy-milk'}:{name:'Eggs',cat:'eggs'};
  put('items',{id:'initial',...food,...(milk?{mode:'level',qty:null,level:2}:{mode:'count',qty:7}),
    loc:'fridge',added:now,expires:now+864000000,deleted:false,updatedAt:now});
  put('shopping',{id:'request',...food,qty:'1',store:'club',updatedAt:now-10000,done:false,deleted:false,missing:false});
}
function rpc(n,a){
  const records=Array.from(data.values());
  switch(n){
    case 'stocked_account_home':return {data:{id:'home',name:'Synthetic home',role:'owner',members:[{user_id:'A',name:'Alex'},{user_id:'B',name:'Blair'}]}};
    case 'stocked_cloud_status':return {data:{ready:true,syncProtocol:1,inventorySync:true}};
    case 'stocked_kitchen_read':return {data:{protocol:1,records}};
    case 'stocked_home_revision':return {data:records.reduce((s,r)=>s+r.version,0)};
    case 'stocked_kitchen_write':{
      if(ops.has(a.op))return ops.get(a.op);
      const prev=data.get(a.bucket+'/'+a.key);
      if((prev?.version||0)!==a.base_version)return {data:{conflict:true,record:prev}};
      const result={data:{conflict:false,record:put(a.bucket,a.payload,a.base_version+1,a.remove_record)}};
      ops.set(a.op,result);return result;
    }
    default:throw Error(n);
  }
}
let browser;
async function open(user,legacy=false){
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',offline:true});
  await p.addInitScript(u=>window.testId=u,user);
  p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
    const u=new URL(r.request().url()),f=u.pathname.slice(1)||'index.html';
    if(u.origin!==origin||!(old.has(f)||f==='cloud-config.js'))return r.abort();
    return r.fulfill({body:f==='cloud-config.js'?sdk:legacy?old.get(f):fs.readFileSync(path.join(root,f)),
      contentType:f.endsWith('html')?'text/html; charset=utf-8':f.endsWith('css')?'text/css':'text/javascript'});
  });
  await p.exposeFunction('fakeRpc',rpc);
  await p.goto(origin+'/?kitchen=household');await p.waitForSelector('#cloud-kitchen-bar');
  await p.getByRole('button',{name:'Shop',exact:true}).tap();
  return p;
}
const sync=async p=>p.evaluate(()=>CloudKitchen.active.sync());
const review=p=>p.locator('.cart-review').tap();
const total=()=>[...data.values()].filter(r=>r.store==='items').reduce((n,r)=>n+(r.body.qty||1),0);
const request=()=>data.get('shopping/request').body;
async function tick(){
  const p=await open('A');
  await p.getByRole('button',{name:'Add to cart · '+request().name}).tap();
  await p.locator('.cart-review').waitFor();await sync(p);
  assert.equal(request().inCart,true);await p.context().close();
}
async function save(p,interrupt=false){
  if(interrupt)await p.evaluate(()=>{
    const put=DB.put;DB.put=async(...a)=>{if(a[0]==='shopping'){DB.put=put;throw Error('interrupted list')}return put(...a)};
  });
  await p.locator('#dlg [data-a=go]').tap();
  if(interrupt)await p.waitForFunction(()=>document.querySelector('#receipt-status').textContent.length>0);
  else await p.waitForSelector('#dlg',{state:'hidden'});
  await sync(p);
}
(async()=>{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    for(const milk of [false,true]){
      reset(milk);await tick();
      assert.equal(request().reviewKey,'cart-request-'+request().doneAt);
      const prior=await open('B',true);await review(prior);
      if(!milk)await prior.locator('.rqty').fill('24');
      await save(prior,true);
      await prior.context().close();
      assert.equal(request().inCart,true);assert.equal(total(),milk?2:31);
      const next=await open('A');await review(next);
      assert.match(await next.innerText('.review-save button'),/Finish saving/);
      await save(next);assert.equal(total(),milk?2:31);assert.equal(request().shelved,true);
      assert.equal(request().inCart,false);assert.equal(data.get('items/initial').body.level,milk?2:undefined);
      await next.context().close();console.log('PASS interrupted v66 → current checkout',request().name);
    }
    reset();await tick();
    const a=await open('A'),b=await open('B');
    await review(a);await review(b);
    await b.getByRole('spinbutton',{name:'Cartons'}).fill('2');
    await b.getByRole('button',{name:'Different dates'}).tap();
    await b.locator('input[type=date]').first().fill('2031-01-10');
    await b.locator('input[type=date]').last().fill('2031-01-17');
    await save(a);assert.equal(total(),31);
    await save(b);assert.equal(total(),31);
    const reviewCloud=()=>b.evaluate(async()=>{
      const d=CloudKitchen.active,c=await d.all('conflicts');
      for(const row of c)await d.resolve(row.id,false);
      return c.map(row=>[row.local.store,!!row.extraPackage]);
    });
    assert.ok((await reviewCloud()).some(([s])=>s==='items'));
    assert.equal(total(),31);
    assert.deepEqual(await reviewCloud(),[['items',true]]);
    assert.equal(total(),31);assert.equal(request().qty,'24');
    assert.deepEqual(await b.evaluate(async()=>[...(await CloudKitchen.active.all('outbox')),...(await CloudKitchen.active.all('conflicts'))]),[]);
    assert.equal(JSON.stringify([...data.values()]).includes('checkoutDrafts'),false);
    const fresh=await open('B');
    assert.equal(await fresh.evaluate(()=>productIndex().find({name:'Eggs'}).stock.count),31);
    assert.deepEqual(errors,[]);
    console.log('PASS disputed split package held for review, cloud choice and clean reopen');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
