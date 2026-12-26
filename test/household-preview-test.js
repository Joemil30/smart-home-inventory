// Disposable Chromium profile. No retailer, user account or network required.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
require('./preview.cjs');
const out=path.resolve(__dirname,'../local-review/v64');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
 const ctx=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3200);
 const go=async id=>{await p.goto(pathToFileURL(path.join(out,'Stocked-'+id+'.html')).href);await p.waitForSelector(id==='sample'?'#nav button':'#welcomeOverlay')};
 const click=sel=>p.locator(sel).first().click(), tab=i=>p.locator('#nav button').nth(i).click();
 const snap=async name=>p.screenshot({path:path.join(out,'preview-'+name+'.png'),animations:'disabled'});
 await ctx.setOffline(true);
 await go('sample');await p.waitForSelector('.home-decision-media.photo');await snap('home');
 assert.equal(await p.evaluate(()=>S.items.length),18);
 assert.doesNotMatch(await p.innerText('.attention-list'),/yogurt/i);
 const meal=await p.evaluate(()=>localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet').availability.missing);
 assert.equal(meal.find(i=>i.name==='eggs').short,2);
 await p.evaluate(()=>showRecipeDetail(localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet')));
 await click('#dlg [data-a=more]');assert.match(await p.innerText('#dlg'),/Need 5 more/);
 await click('#dlgBack');await tab(3);await snap('shop');
 assert.equal(await p.evaluate(()=>stockMatches('Bread').length),0);
 assert.equal(await p.evaluate(()=>S.shopping.find(s=>s.name==='Bread').cat),'bread');
 assert.match(await p.innerText('#shoplist'),/2 recorded/);
 await click('[data-a=trip-check]');
 const names=await p.innerText('#check-list');assert.match(names,/Basement freezer › Bottom drawer/);assert.doesNotMatch(names,/Spinach/);
 await click('#dlgBack');
 const apples=()=>p.locator('.srow').filter({hasText:'Apples'}).first().locator('.cbx');
 await apples().click();await p.waitForSelector('[data-a=review-cart]');
 assert.equal(await p.locator('dialog[open]').count(),0);
 await click('.toast button'); await p.waitForSelector('[data-a=review-cart]',{state:'detached'});
 await apples().click();await p.waitForSelector('[data-a=review-cart]');
 await p.reload();await tab(3);await click('[data-a=review-cart]');
 assert.equal(await p.evaluate(()=>S.items.length),18);
 await snap('cart');await click('#dlg [data-a=go]');
 await p.waitForFunction(()=>S.items.length===19 && !document.querySelector('#dlg').open);
 assert.equal(await p.evaluate(()=>S.shopping.some(s=>s.inCart)),false);
 console.log('PASS offline sample, scaled shortage, trip filter, Undo, cart reload and put-away');
 await click('[data-a=sample-receipt]');
 await p.locator('#rlist input[data-i="1"][type=checkbox]').uncheck();assert.equal(await p.locator('.receipt-match input').isChecked(),false);
 await click('.receipt-match input');await snap('receipt');await click('#dlg [data-a=go]');
 await p.waitForFunction(()=>S.shopping.find(s=>s.name==='Bread').done);
 await p.evaluate(()=>reviewReceipt([{name:'Lemons',count:1,cat:'produce-citrus'}]));
 await click('#dlg [data-a=go]');await p.waitForFunction(()=>!document.querySelector('#dlg').open);
 assert.equal(await p.evaluate(()=>S.shopping.find(s=>s.name==='Lemons').done),false);
 await p.evaluate(async()=>{await addToList('Oranges','3','shop');reviewReceipt([{name:'Oranges',count:1,cat:'produce-citrus'}])});
 assert.equal(await p.locator('.receipt-match input').count(),0);
 await click('#dlgBack');
 await p.evaluate(()=>render());
 await p.locator('.srow').filter({hasText:'Oranges'}).first().locator('.cbx').click();
 await click('[data-a=review-cart]');
 await p.locator('.rqty').fill('1');
 await click('#dlg [data-a=go]');
 await p.waitForFunction(()=>S.shopping.find(s=>s.name==='Oranges').qty==='2');
 assert.equal(await p.evaluate(()=>S.shopping.find(s=>s.name==='Oranges').done),false);
 console.log('PASS partial cart retains the remainder');
 const result=await p.evaluate(async()=>{
   const before=await backupData();
   const item=S.items[0];await markOpened(item);
   const date=item.expires;
   let rejected=false;try{await applyBackup(before)}catch(e){rejected=e.message.includes('already contains')}
   return {rejected,kept:(await DB.get('items',item.id)).opened, date:date===before.items.find(x=>x.id===item.id).expires};
 });
 assert.deepEqual(result,{rejected:true,kept:true,date:true});
 console.log('PASS optional and partial receipt matches, confirmed date retention and occupied restore refusal');
 const backup=await p.evaluate(()=>{S.cfg.householdCode='dummy';return backupData()});
 assert.equal(backup.cfg.householdCode,undefined);
 await go('personal');await click('.wc-skip');
 assert.equal(await p.evaluate(()=>S.items.length),0);
 const outcome=await p.evaluate(async data=>{
   const bad={...data,shopping:{}};
   try{await applyBackup(bad)}catch(e){}
   const empty=!(await DB.all('items')).length;
   await applyBackup(data);
   return [empty,S.items.length];
 },backup);
 assert.deepEqual(outcome,[true,backup.items.length]);
 const setup=await b.newPage({viewport:{width:320,height:640}});
 await setup.goto(pathToFileURL(path.join(out,'Stocked-personal.html')).href);
 await setup.click('.wc-skip',{timeout:2500});await setup.selectOption('#layout','two');await setup.click('#app [data-a=go]');
 await setup.waitForFunction(()=>S.household?.locations.length===6);
 assert.equal(await setup.evaluate(()=>S.items.length),0);
 await setup.close();
 assert.deepEqual(errors,[]);console.log('PASS isolated empty preview, invalid restore rejected, valid restore and new six-place setup');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
