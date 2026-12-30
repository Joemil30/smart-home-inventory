/* Opt-in public-site smoke test. Creates ONLY disposable browser-local records. */
if(process.env.STOCKED_LIVE_SMOKE!=='1') { console.log('Set STOCKED_LIVE_SMOKE=1 to verify the public v69 release.');process.exit(0); }
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const ROOT=path.resolve(__dirname,'..'),base='https://joemil30.github.io/smart-home-inventory/';
const out=process.env.STOCKED_SCREENSHOTS || path.resolve(ROOT,'../../outputs/stocked-v69');
(async()=>{let browser;const checks=[];const pass=s=>{checks.push(s);console.log('PASS '+s);};try{
  for(const file of ['index.html','sw.js','guide.html','assets/household.css','cloud-config.js','assets/accounts.js','assets/cloud-kitchen.js','assets/kitchens.js','account.html']){
    const response=await fetch(base+file+'?release-check='+Date.now());assert.equal(response.status,200,file);
    const remote=(await response.text()).replace(/\r\n/g,'\n');
    assert.equal(remote,fs.readFileSync(path.join(ROOT,file),'utf8').replace(/\r\n/g,'\n'),file+' differs from this release');
  }pass('Public application files match the release exactly');
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,colorScheme:'dark'});
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base);await page.waitForFunction(()=>typeof kitchenCheck==='function'&&typeof DB!=='undefined');
  assert.equal(await page.evaluate(()=>window.STOCKED_CLOUD_CONFIG.enabled),false);
  await page.locator('#welcomeOverlay .family-entry').waitFor();
  await page.locator('#welcomeOverlay .wc-skip').click();
  await page.locator('#app .family-entry').click();
  await page.getByRole('heading',{name:'Open my shared kitchen'}).waitFor();
  assert.equal(await page.locator('#home-create,[data-mode=signup]').count(),0);
  await page.goto(base);await page.waitForFunction(()=>typeof kitchenCheck==='function'&&typeof DB!=='undefined');
  pass('Returning member can sign in from a fresh install without creating a kitchen');
  await page.evaluate(async()=>{
    welcomed=true;document.getElementById('welcomeOverlay')?.remove();
    S.household={id:'household',locations:[{id:'fridge',name:'Fridge',kind:'fridge'},{id:'pantry',name:'Pantry',kind:'pantry'}],members:[{name:'Demo'}],staples:[],allergies:[],dislikes:[],people:2,stores:[]};
    S.who=S.household.members[0];S.cfg={autoPhotos:false,theme:'light',confirmActions:false};await saveHousehold();await saveCfg();
    await addItem({name:'Spinach',cat:'produce-leafy',loc:'fridge',expires:today()+DAY});
    await addItem({name:'Chicken breast',cat:'poultry-raw',loc:'fridge',expires:today()+2*DAY});
    await addItem({name:'Pasta',cat:'dry-pasta-rice',loc:'pantry'});
    S.view='home';render();
  });
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'light');
  fs.mkdirSync(out,{recursive:true});await page.screenshot({path:path.join(out,'live-home-390.png')});
  for(const view of ['pantry','cook','shop']){await page.evaluate(v=>{S.view=v;render();},view);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
  pass('Today, Inventory, Cook and Shop render in light mode at phone width');
  await page.evaluate(()=>showRecipeDetail(localRecipeFeed().find(r=>r.id==='stocked:creamy-tomato-pasta')));
  await page.locator('#dlg [data-a=add]').click();await page.waitForFunction(()=>!document.getElementById('dlg').open);
  assert.ok(await page.evaluate(()=>S.shopping.some(i=>!i.deleted)));pass('Recipe missing ingredients reach Shop');
  await page.evaluate(()=>{S.view='pantry';render();kitchenCheck();});
  await page.locator('#check-search').fill('Spinach');await page.getByRole('button',{name:'Gone',exact:true}).click();
  await page.locator('#dlg [data-a=save]').click();await page.waitForFunction(()=>S.items.find(i=>i.name==='Spinach').deleted);
  await page.getByRole('button',{name:'UNDO',exact:true}).click();await page.waitForFunction(()=>!S.items.find(i=>i.name==='Spinach').deleted);
  pass('Published kitchen check removes and restores the selected food');
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await page.waitForFunction(()=>S.items?.length===3);
  assert.ok(await page.evaluate(async()=>(await caches.keys()).includes('stocked-v69')));pass('Refresh preserves groceries; installed cache is v69');
  await context.setOffline(true);await page.reload();await page.waitForFunction(()=>S.items?.length===3);
  await page.evaluate(()=>{S.view='cat';render();});assert.equal(await page.locator('#catlist .item').count(),3);
  await page.evaluate(async()=>{
    await addToList('Whole milk','1','');
    S.store='';S.shopMode='list';S.view='shop';render();
  });
  await page.locator('[aria-label="Add to cart · Whole milk"]').tap();
  await page.locator('.cart-review').tap();
  assert.equal(await page.locator('meta[name="stocked-sample"]').count(),0);
  await page.locator('.cart-loc').selectOption('fridge');
  await page.locator('.cart-date input').fill('2031-03-18');
  await page.locator('#dlg [data-a=go]').tap();
  await page.waitForSelector('#dlg',{state:'hidden'});await page.reload();
  await page.waitForFunction(()=>S.items?.length===4);
  assert.deepEqual(await page.evaluate(()=>[S.items.filter(i=>i.name==='Whole milk'&&i.loc==='fridge'&&i.dateConfirmed).length,
    S.shopping.filter(s=>s.name==='Whole milk'&&s.shelved&&!s.inCart).length]),[1,1]);
  pass('Offline checkout keeps one dated batch and closes its request across reload');
  await page.goto(base+'guide.html');assert.match(await page.locator('h1').innerText(),/less waste/);
  await page.screenshot({path:path.join(out,'live-guide-390.png')});pass('Inventory, catalog and family guide reopen offline');
  await context.setOffline(false);await page.goto(base+'account.html');assert.match(await page.locator('body').innerText(),/Cloud accounts are not enabled/);
  pass('Default account page stays local');
  await page.goto(base+'account.html?pilot=family');await page.getByRole('tab',{name:'Create account'}).waitFor();
  await page.goto(base+'account.html');await page.getByRole('tab',{name:'Sign in'}).waitFor();
  pass('Family pilot opens and persists in an opted-in browser');
  assert.deepEqual(errors,[]);pass('No uncaught browser errors');
  fs.writeFileSync(path.join(out,'live-verification.json'),JSON.stringify({version:'v69',verifiedAt:new Date().toISOString(),url:base,checks,limits:['Opt-in UI only in this smoke test','No real camera, AI provider, email-delivery or iOS install verification'],syntheticDataOnly:true},null,2));
}finally{await browser?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
