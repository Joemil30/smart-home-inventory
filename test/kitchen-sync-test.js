/* Real app + IndexedDB + PostgreSQL RPCs. Only Supabase Auth transport is a
   synthetic fixture. These tests do NOT prove hosted email/token delivery. */
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {PGlite}=require(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const ROOT=path.resolve(__dirname,'..'),OUT=path.resolve(ROOT,'../../outputs/kitchen-sync');
const id=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const db=new PGlite();let chain=Promise.resolve(),loseNextWrite=false,checks=0;
const eq=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;console.log('PASS '+label);};
const rpcNames=new Set(['stocked_cloud_status','stocked_account_home','stocked_create_home','stocked_create_invite','stocked_join_home','stocked_remove_member','stocked_kitchen_read','stocked_kitchen_write','stocked_home_revision','stocked_list_backups']);
const sdk=`window.supabase={createClient:()=>({auth:{
  getSession:async()=>({data:{session:null}}),
  signInWithPassword:async()=>({data:{session:{user:{id:window.__testUser,email:'person@example.test'}}}}),
  mfa:{getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:'aal1',nextLevel:'aal1'}})},
  getUser:async()=>({data:{user:{id:window.__testUser,email:'person@example.test',user_metadata:{display_name:'Alex'}}}}),onAuthStateChange:cb=>{window.__authEvent=cb;return {data:{subscription:{unsubscribe(){}}}}}},rpc:async(name,args)=>{try{const r=await fetch('/test-rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,args,user:window.__testUser})});return await r.json();}catch(e){return {error:{message:e.message}};}}})};`;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://local');
  if(url.pathname==='/test-rpc'){
    let raw='';for await(const chunk of req)raw+=chunk;
    const body=JSON.parse(raw);chain=chain.then(async()=>{
      try{
        if(!rpcNames.has(body.name)||!/^00000000-0000-4000-8000-\d{12}$/.test(body.user))throw new Error('Invalid fixture call');
        await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[body.user]);await db.exec('set role authenticated');
        const entries=Object.entries(body.args||{});
        if(entries.some(([k])=>!/^[a-z_]+$/.test(k)))throw new Error('Invalid arg');
        const out=await db.query(`select public.${body.name}(${entries.map(([k],i)=>`"${k}"=>$${i+1}`).join(',')}) as result`,entries.map(([,v])=>v!==null&&typeof v==='object'?JSON.stringify(v):v));
        if(loseNextWrite&&body.name==='stocked_kitchen_write'){loseNextWrite=false;res.end(JSON.stringify({error:{message:'Simulated lost response after commit'}}));return;}
        res.end(JSON.stringify({data:out.rows[0].result}));
      }catch(e){res.end(JSON.stringify({error:{message:e.message,code:e.code}}));}
    });return;
  }
  if(url.pathname==='/cloud-config.js'){res.setHeader('Content-Type','text/javascript');return res.end(`window.STOCKED_CLOUD_CONFIG={enabled:true,supabaseUrl:'https://test.supabase.co',publishableKey:'sb_publishable_test'};`);}
  if(url.pathname==='/supabase.min.js'){res.setHeader('Content-Type','text/javascript');return res.end(sdk);}
  const file=path.resolve(ROOT,'.'+(url.pathname==='/'?'/index.html':url.pathname));
  if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end();}
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
  let browser;
  try{
    await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;`);
    for(let n=1;n<=5;n++)await db.query('insert into auth.users values($1,now())',[id(n)]);
    for(const name of ['accounts-foundation','kitchen-sync','household-lists','household-lists'])await db.exec(fs.readFileSync(path.join(ROOT,'supabase',name+'.sql'),'utf8'));
    await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}`;
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
    const errors=[];
    const make=async n=>{const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await context.addInitScript(user=>window.__testUser=user,id(n));const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());return {context,page};};
    const a=await make(1),b=await make(1),member=await make(2);
    await a.page.goto(base+'/?kitchen=local');await a.page.waitForFunction(()=>typeof DB!=='undefined'&&document.querySelector('#cloud-kitchen-bar'));
    await a.page.evaluate(async()=>{
      const layout={id:'household',locations:[{id:'fridge',name:'Kitchen fridge',kind:'fridge'}],members:[{name:'Alex'}],stores:[],staples:[],allergies:[],dislikes:[],people:2,aisleOrder:{}};
      await DB.put('meta',layout);await DB.put('items',{id:'device-only',name:'Device-only banana',qty:3,loc:'fridge',cat:'produce-banana'});
      await DB.put('saved',{id:'device-recipe',name:'My secret recipe',ingredients:[{name:'Banana',qty:1}],steps:['Mash banana']});
    });
    const original=await a.page.evaluate(async()=>{const out={};for(const s of CloudKitchen.stores)out[s]=await DB.all(s);return out;});
    await a.page.goto(base+'/?kitchen=personal');await a.page.waitForFunction(()=>window.CloudKitchen?.active);
    eq(await a.page.evaluate(()=>S.items.length),0,'signing into cloud never auto-uploads device inventory');
    await a.page.evaluate(async()=>{
      const layout={id:'household',locations:[{id:'fridge',name:'Fridge',kind:'fridge'}],members:[{name:'Alex'}],stores:[],staples:[],allergies:[],dislikes:[],people:2,aisleOrder:{}};
      await DB.put('meta',layout);S.household=layout;S.who=layout.members[0];welcomed=true;document.getElementById('welcomeOverlay')?.remove();
      await saveItem({id:'milk',name:'Milk',qty:2,mode:'count',loc:'fridge',cat:'dairy-milk',expires:Date.now()+86400000});await CloudKitchen.active.sync();render();
    });
    eq(await a.page.evaluate(()=>CloudKitchen.active.status().message),'Up to date','main app writes reach PostgreSQL');
    await a.page.evaluate(async()=>{const item=S.items.find(x=>x.id==='milk');item.qty=3;await saveItem(item);await CloudKitchen.active.sync();});
    eq(await a.page.evaluate(()=>CloudKitchen.active.all('outbox').then(x=>x.length)),0,'same in-memory item can save again after acknowledgement');
    await b.page.goto(base+'/?kitchen=personal');await b.page.waitForFunction(()=>window.CloudKitchen?.active);
    eq(await b.page.evaluate(()=>S.items.find(x=>x.id==='milk').qty),3,'second device loads account inventory');
    const sibling=await a.context.newPage();await sibling.goto(base+'/?kitchen=personal');await sibling.waitForFunction(()=>window.CloudKitchen?.active);
    await a.context.setOffline(true);
    await a.page.evaluate(async()=>{const i=S.items.find(x=>x.id==='milk');i.qty=4;await saveItem(i);await CloudKitchen.active.sync();});
    eq(await a.page.evaluate(()=>CloudKitchen.active.all('outbox').then(x=>x.length)),1,'offline edit has durable outbox');
    eq(await sibling.evaluate(async()=>{try{const i=S.items.find(x=>x.id==='milk');i.qty=99;await saveItem(i);return false;}catch(e){return /newer edit/.test(e.message);}}),true,'stale tab cannot replace a newer offline edit');
    eq(await a.page.evaluate(()=>DB.get('items','milk').then(x=>x.qty)),4,'newer pending quantity survives stale tab');await sibling.close();
    await b.page.evaluate(async()=>{const i=S.items.find(x=>x.id==='milk');i.qty=5;await saveItem(i);await CloudKitchen.active.sync();});
    await a.context.setOffline(false);await a.page.evaluate(()=>CloudKitchen.active.sync());
    await a.page.waitForFunction(async()=> (await CloudKitchen.active.all('conflicts')).length===1);
    eq(await a.page.evaluate(()=>DB.get('items','milk').then(x=>x.qty)),4,'conflict preserves local value');
    eq(await a.page.evaluate(()=>CloudKitchen.active.all('conflicts').then(x=>x[0].remote.body.qty)),5,'conflict preserves cloud value');
    await a.page.evaluate(async()=>{const c=(await CloudKitchen.active.all('conflicts'))[0];await CloudKitchen.active.resolve(c.id,false);});
    eq(await a.page.evaluate(()=>DB.get('items','milk').then(x=>x.qty)),5,'explicit resolution loads chosen version');
    eq(await a.page.evaluate(()=>CloudKitchen.active.all('checkpoints').then(x=>x.length)),2,'conflict and stale draft history retained');
    loseNextWrite=true;
    await a.page.evaluate(async()=>{const i=await DB.get('items','milk');i.qty=6;await DB.put('items',i);await CloudKitchen.active.sync();});
    eq(await a.page.evaluate(()=>CloudKitchen.active.all('outbox').then(x=>x.length)),1,'lost acknowledgement keeps operation queued');
    await a.page.reload();await a.page.waitForFunction(()=>window.CloudKitchen?.active);
    eq(await a.page.evaluate(()=>S.items.find(x=>x.id==='milk').qty),6,'restart replays safely after committed response was lost');
    eq(await a.page.evaluate(()=>CloudKitchen.active.all('outbox').then(x=>x.length)),0,'replay acknowledged without duplicate');
    // Switch users in the same browser storage: no prior user's records appear.
    await a.context.addInitScript(user=>window.__testUser=user,id(3));await a.page.reload();await a.page.waitForFunction(()=>window.CloudKitchen?.active);
    eq(await a.page.evaluate(()=>S.items.length),0,'account switch uses separate local database');
    await a.context.addInitScript(user=>window.__testUser=user,id(1));
    await a.page.goto(base+'/kitchens.html');await a.page.getByRole('button',{name:'Preview food & recipes'}).waitFor();
    await a.page.getByRole('button',{name:'Preview food & recipes'}).click();await a.page.getByRole('button',{name:'Copy selected items'}).waitFor();
    eq(await a.page.locator('.pick-list input:checked').count(),0,'transfer requires explicit selection');
    await a.page.locator('.pick-list input').first().check();a.page.once('dialog',d=>d.accept());await a.page.getByRole('button',{name:'Copy selected items'}).click();
    await a.page.waitForFunction(()=>document.querySelector('#sync-message')?.textContent.includes('1 copy saved'));
    await a.page.goto(base+'/?kitchen=personal');await a.page.waitForFunction(()=>window.CloudKitchen?.active);
    eq(await a.page.evaluate(()=>S.items.some(x=>x.name==='Device-only banana')),true,'selected device food copied into account');
    eq(await a.page.evaluate(()=>S.saved.length),0,'unselected private recipe not copied');
    await a.page.goto(base+'/?kitchen=local');await a.page.waitForFunction(()=>typeof S!=='undefined'&&S.items?.some(x=>x.id==='device-only'));
    eq(await a.page.evaluate(async()=>{const out={};for(const s of CloudKitchen.stores)out[s]=await DB.all(s);return out;}),original,'all original device stores preserved exactly');
    // Create two related test identities using real membership RPCs.
    const call=(page,name,args={})=>page.evaluate(async({name,args})=>(await(await fetch('/test-rpc',{method:'POST',body:JSON.stringify({name,args,user:window.__testUser})})).json()).data,{name,args});
    const home=await call(a.page,'stocked_create_home',{home_name:'Our family',member_name:'Alex'}),invite=await call(a.page,'stocked_create_invite');
    await member.page.goto(base+'/');await call(member.page,'stocked_join_home',{invite_token:invite.token,member_name:'Sam'});
    await a.page.goto(base+'/kitchens.html');await a.page.getByRole('button',{name:'Preview food & recipes'}).waitFor();
    await a.page.locator('#destination').selectOption('household');await a.page.locator('#preview').click();await a.page.locator('.pick-list input').first().check();
    a.page.once('dialog',d=>d.accept());await a.page.locator('#copy-selected').click();await a.page.waitForFunction(()=>document.querySelector('#sync-message')?.textContent.includes('1 copy saved'));
    await member.page.goto(base+'/?kitchen=household');await member.page.waitForFunction(()=>window.CloudKitchen?.active);
    eq(await member.page.evaluate(()=>S.items.map(i=>i.name)),['Device-only banana'],'family member sees only deliberately shared inventory');
    eq(await member.page.evaluate(()=>S.saved.length),0,'unshared recipes remain hidden');
    await a.page.locator('#preview').click();await a.page.locator('.pick-list input').nth(1).waitFor();
    eq(await a.page.locator('.pick-list input').first().isDisabled(),true,'copied food cannot be duplicated by transfer retry');
    await a.page.locator('.pick-list input').nth(1).check();a.page.once('dialog',d=>d.accept());await a.page.locator('#copy-selected').click();await a.page.waitForFunction(()=>document.querySelector('#sync-message')?.textContent.includes('1 copy saved'));
    await member.page.reload();await member.page.waitForFunction(()=>window.CloudKitchen?.active);
    eq(await member.page.evaluate(()=>S.saved.map(r=>r.name)),['My secret recipe'],'explicitly shared recipe reaches household member');
    await member.page.evaluate(async()=>{await DB.put('meta',{id:'cfg',supaKey:'synthetic-secret',gemini:'synthetic'});});
    eq(await member.page.evaluate(()=>CloudKitchen.active.export().then(x=>x.data.meta.some(r=>r.id==='cfg'))),false,'recovery exports omit device credential configuration');
    const fresh=await make(3);await fresh.page.goto(base+'/kitchens.html');await fresh.page.locator('#preview').click();await fresh.page.waitForFunction(()=>document.querySelector('#transfer-preview')?.textContent.includes('0 foods'));
    eq(await fresh.page.evaluate(async()=>(await indexedDB.databases()).some(d=>d.name==='coldroom')),false,'empty preview does not create a broken device database');
    await fresh.page.goto(base+'/?kitchen=local');await fresh.page.waitForFunction(()=>typeof DB!=='undefined');
    eq(await fresh.page.evaluate(async()=>{await DB.all('items');return (await indexedDB.databases()).some(d=>d.name==='coldroom');}),true,'local kitchen still initializes after empty preview');await fresh.context.close();
    // Four independent people, each in a separate mobile-sized browser.
    const family=[await make(1),member,await make(4),await make(5)];
    const [owner,second,third,fourth]=family.map(f=>f.page);
    for(const [page,name] of [[third,'Lee'],[fourth,'Drew']]){
      await page.goto(base+'/');
      const invitation=await call(a.page,'stocked_create_invite');
      const joined=await call(page,'stocked_join_home',{invite_token:invitation.token,member_name:name});
      eq(joined.id,home.id,name+' accepts a separate single-use invitation');
    }
    const openShop=async page=>{
      await page.goto(base+'/?kitchen=household');
      await page.waitForSelector('#cloud-kitchen-bar');
      await page.evaluate(()=>{S.view='shop';render();});
    };
    await Promise.all(family.map(f=>openShop(f.page)));
    eq(await owner.evaluate(()=>CloudKitchen.active.home.members.length),4,'four distinct household members');
    await owner.locator('#profileBtn').click();
    eq(await owner.getByRole('link',{name:'Invite & manage family'}).getAttribute('href'),'account.html','owner can find invitation controls from Profile');
    await owner.getByRole('button',{name:'Shop',exact:true}).click();
    await owner.click('.list-options summary');
    await owner.click('[data-a=paste-list]');await owner.fill('#paste-store','Costco');
    await owner.fill('#paste-lines','Costco\n☐ Eggs\n☐ Apples\n☑ Bread\n☐ Eggs');
    await owner.check('#keep-checked');
    await owner.click('[data-a=review-paste]');await owner.click('[data-a=save-paste]');
    const waitAll=fn=>Promise.all(family.map(f=>f.page.waitForFunction(fn,null,{timeout:20000})));
    await waitAll(()=>S.shopping.length===2&&storeList().some(s=>s.name==='Costco'));
    await waitAll(()=>checkedLines(storeList().find(s=>s.name==='Costco')?.id).has('bread'));
    eq(await second.evaluate(()=>[S.shopping.length,!!exactProduct('Bread'),S.items.length]),[2,false,1],'checked history reaches all four shoppers without creating groceries or purchases');
    const shopId=await owner.evaluate(()=>storeList().find(s=>s.name==='Costco').id);
    for(const f of family){
      await f.page.locator('[data-s="'+shopId+'"]').click();
      eq(await f.page.evaluate(()=>S.shopping.every(s=>s.store===S.store)&&document.querySelectorAll('#shoplist .srow').length===2),true,'same Costco store and two visible groceries without reload');
    }
    await owner.click('.list-options summary');
    await owner.click('[data-a=list-photos]');
    const photo=await owner.evaluate(()=>document.createElement('canvas').toDataURL('image/jpeg'));
    await owner.locator('.photo-editor input[type=file]').setInputFiles({name:'photos.json',mimeType:'application/json',
      buffer:Buffer.from(JSON.stringify({format:'stocked-list-photos/1',store:'Costco',photos:[{name:'Bread',photo},{name:'Apples',photo}]}))});
    await owner.getByText('Save 2 list photos').click();
    await owner.getByText(/Saved 2 list photos/).waitFor();
    await owner.click('.photo-editor [data-a=cancel]');
    await waitAll(()=>!!listPhoto({name:'Bread'},S.store)&&!!listPhoto({name:'Apples'},S.store));
    eq(await second.evaluate(()=>[S.shopping.length,S.items.length,!!exactProduct('Bread'),!!productIndex(true).find({name:'Bread'}),productIndex(true).find({name:'Bread'}).score]),[2,1,false,true,0],'list photos reach all shoppers and checked names are browsable without purchase or stock writes');
    await fourth.fill('#sadd','Unfinished draft');
    await second.locator('[aria-label="Add to cart · Eggs"]').click();
    await waitAll(()=>S.shopping.find(s=>s.name==='Eggs')?.inCart);
    eq(await fourth.inputValue('#sadd'),'Unfinished draft','cart propagates while preserving draft text');
    await fourth.fill('#sadd','');await fourth.locator('#sadd').blur();
    const add=async(page,name)=>{await page.fill('#sadd',name);await page.press('#sadd','Enter');await page.waitForFunction(name=>S.shopping.some(s=>s.name===name),name);};
    await Promise.all([add(owner,'Pears'),add(third,'Cheese')]);
    await waitAll(()=>S.shopping.length===4);
    eq(await second.evaluate(()=>S.shopping.find(s=>s.name==='Cheese').by),'Lee','concurrent additions survive with the actual shopper name');
    await family[3].context.setOffline(true);await add(fourth,'Tomatoes');
    await fourth.waitForFunction(async()=> (await CloudKitchen.active.all('outbox')).length===1);
    eq(await owner.evaluate(()=>S.shopping.length),4,'offline edit stays on that phone until acknowledged');
    await family[3].context.setOffline(false);
    await waitAll(()=>S.shopping.length===5);
    eq(await fourth.evaluate(()=>CloudKitchen.active.all('outbox').then(q=>q.length)),0,'reconnect automatically drains queue');
    const cold=await family[3].context.newPage();await cold.goto(base+'/');await cold.waitForSelector('#cloud-kitchen-bar');
    eq(await cold.evaluate(()=>[CloudKitchen.active?.mode,S.shopping.length]),['household',5],'new tab remembers shared kitchen and rechecks access');await cold.close();
    // A new Home Screen app starts with no Safari storage or pilot flag.
    const replacement=await make(2),phone=replacement.page;
    await phone.route('**/cloud-config.js',route=>route.fulfill({contentType:'text/javascript',
      body:fs.readFileSync(path.join(ROOT,'cloud-config.js'),'utf8').replace(/https:\/\/[a-z0-9]+\.supabase\.co/g,'https://test.supabase.co')}));
    await phone.goto(base+'/');
    const start=phone.locator('#welcomeOverlay .family-entry');
    await start.waitFor();
    eq(await phone.evaluate(()=>[STOCKED_CLOUD_CONFIG.enabled,!!localStorage.getItem('stocked-open-household')]),[false,false],'fresh install starts without a Safari login or kitchen preference');
    if(process.env.STOCKED_SCREENSHOTS)await phone.screenshot({path:path.join(process.env.STOCKED_SCREENSHOTS,'welcome-shared.jpg')});
    await start.click();
    await phone.getByLabel('Email address').fill('person@example.test');
    await phone.getByLabel('Password',{exact:true}).fill('synthetic-test-only');
    await phone.getByRole('button',{name:'Sign in',exact:true}).click();
    await phone.getByRole('heading',{name:'Our family'}).waitFor();
    eq(await phone.locator('#home-create').count(),0,'returning member is offered their existing home without setup');
    await phone.getByRole('link',{name:/Open shared kitchen/}).click();
    await phone.waitForSelector('#cloud-kitchen-bar');
    await phone.getByRole('button',{name:'Shop',exact:true}).click();
    eq(await phone.evaluate(()=>[CloudKitchen.active.mode,storeName(S.store),document.querySelectorAll('#shoplist .srow').length]),['household','Costco',5],'fresh installation opens the current shared Costco list');
    eq(await phone.locator('.checked-list summary').innerText(),'Checked off · 1','checked lines survive fresh sign-in');
    await phone.close();
    const relaunched=await replacement.context.newPage();
    await relaunched.route('**/cloud-config.js',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(ROOT,'cloud-config.js'),'utf8').replace(/https:\/\/[a-z0-9]+\.supabase\.co/g,'https://test.supabase.co')}));
    await relaunched.goto(base+'/');await relaunched.waitForSelector('#cloud-kitchen-bar');
    eq(await relaunched.evaluate(()=>[CloudKitchen.active?.mode,S.shopping.length,!!document.getElementById('welcomeOverlay')]),['household',5,false],'closing and reopening restores the household without another setup');
    eq(await relaunched.evaluate(()=>S.shopping.map(s=>s.name).sort()),['Apples','Cheese','Eggs','Pears','Tomatoes'],'empty device restores the exact shared list from PostgreSQL');
    eq(await relaunched.evaluate(()=>S.catalog.filter(c=>c.kind==='list-photo'&&c.photo).length),2,'checked and active list photos survive fresh installation and reopen');
    await replacement.context.close();
    const versions=await call(owner,'stocked_list_backups',{target:home.id});
    eq(versions[0].count,5,'owner can see automatic shopping recovery points');
    eq(await call(second,'stocked_list_backups',{target:home.id}),undefined,'member cannot read owner history');
    eq(await call(owner,'stocked_list_backups',{target:home.id,selected:versions[0].id}).then(rows=>rows.find(r=>r.name==='Eggs').cart),true,'cart status retained for recovery');
    await owner.evaluate(async()=>{const row=S.shopping.find(s=>s.name==='Apples');await saveShopping({...row,deleted:true});render();});
    await owner.waitForFunction(async()=>!(await CloudKitchen.active.all('outbox')).length);
    await owner.click('[data-a=earlier-lists]');
    await owner.waitForSelector('#list-version:enabled',{timeout:5000});
    await owner.selectOption('#list-version',versions[0].id);
    await owner.getByLabel('Apples',{exact:true}).check();
    eq(await owner.locator('#version-items input').count(),1,'owner review excludes items already active and in cart');
    await owner.click('#version-add');
    await waitAll(()=>S.shopping.length===6&&S.shopping.filter(s=>!s.deleted&&s.name==='Apples').length===1);
    eq(await fourth.evaluate(()=>S.shopping.filter(s=>!s.deleted).length),5,'one removed item restored to all four without replacing newer edits');
    // An inventory-only product must be orderable before any trips are recorded.
    await owner.click('[data-mode=home]');
    const first=owner.locator('.shop-product').first();
    const productName=await first.locator('strong').textContent();
    await second.click('[data-mode=catalog]');
    await first.locator('.request-product').click();
    await waitAll(()=>!!listedFor(S.items[0].name,S.store));
    eq(await second.locator('.shop-product').filter({has:second.getByText(productName,{exact:true})}).locator('.request-product').first().innerText(),'On Costco list','catalog reflects a shared request from At home');
    await third.click('[aria-label="Add to cart · '+productName+'"]');
    await waitAll(()=>listedFor(S.items[0].name,S.store)?.inCart);
    eq(await owner.locator('.shop-product .request-product').first().innerText(),'In cart','the other shopper sees the cart without losing their view');
    await third.click('[data-a=review-cart]');
    await third.getByLabel('Include Eggs',{exact:true}).uncheck();
    await third.click('#dlg [data-a=go]');
    await waitAll(()=>S.items.length===2 && S.catalog.some(c=>c.purchases?.length===1) && !listedFor(S.items[0].name,S.store));
    eq(await fourth.evaluate(()=>[S.items.length,S.catalog.flatMap(c=>c.purchases||[]).length,listedFor('Eggs')?.inCart]),[2,1,true],'one added batch and one trip reach the family, leaving unselected eggs in cart');
    await Promise.all([family[0],family[2],family[3]].map(f=>f.context.close()));
    fs.mkdirSync(OUT,{recursive:true});
    for(const width of [320,390,768,1280]){await a.page.setViewportSize({width,height:900});eq(await a.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'kitchens layout fits '+width);if(width===390||width===1280)await a.page.screenshot({path:path.join(OUT,`kitchens-${width}.png`),fullPage:true});}
    await call(a.page,'stocked_remove_member',{member_id:id(2)});await member.page.evaluate(()=>CloudKitchen.active.sync());await member.page.locator('#cloud-blocked').waitFor();
    eq(await member.page.locator('#cloud-blocked').isVisible(),true,'revoked household access locks active UI');
    await b.page.evaluate(()=>window.__authEvent('SIGNED_OUT',null));eq(await b.page.locator('#cloud-blocked').isVisible(),true,'signout hides existing cloud view');
    eq(errors,[],'no uncaught browser errors');console.log(`ALL ${checks} END-TO-END SYNC CHECKS PASS`);
  }finally{await browser?.close();await new Promise(r=>server.close(r));await chain;await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
