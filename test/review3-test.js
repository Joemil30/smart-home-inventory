// Test the real application before and after upgrade. All storage is disposable.
// Intercept every request including loopback, and never enable hosted accounts.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'), dir=path.join(root,'local-review/review3');
fs.mkdirSync(dir,{recursive:true});
const url='http://127.0.0.1:42219/';
const v66=name=>execFileSync('git',['show','stocked-v66:'+name],{cwd:root,maxBuffer:4e6});
const version={'index.html':v66('index.html'),'assets/household.css':v66('assets/household.css')};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 const errors=[];
 let old=true;
 async function open(){
   const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
     serviceWorkers:'block',reducedMotion:'reduce'});
   p.setDefaultTimeout(4000);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await p.route('**/*',r=>{
     const link=new URL(r.request().url());
     if(link.origin!==new URL(url).origin)return r.abort();
     const f=link.pathname.slice(1)||'index.html';
     if(old&&version[f])return r.fulfill({body:version[f],contentType:f.endsWith('css')?'text/css':'text/html; charset=utf-8'});
     if(!/^(index\.html|assets\/[a-z0-9\/.-]+|[a-z0-9-]+\.js)$/.test(f)||f.includes('..')||!fs.existsSync(path.join(root,f)))return r.abort();
     return r.fulfill({path:path.join(root,f)});
   });
   await p.goto(url);await p.waitForFunction(()=>typeof S!=='undefined'&&typeof backupData==='function');
   return p;
 }
 try{
 const p=await open();
 await p.waitForSelector('#welcomeOverlay');
 await p.evaluate(async()=>{
   welcomed=true;document.getElementById('welcomeOverlay')?.remove();
   const locations=['Fridge','Pantry','Basement fridge','Freezer'].map((name,k)=>({id:['f','p','b','z'][k],name,kind:name.toLowerCase().split(' ').pop()}));
   S.household={id:'household',people:1,members:[{name:'Alex'}],locations,
     stores:[{id:'custom1',name:'Costco'},{id:'custom2',name:'Market'}],staples:[],allergies:[],dislikes:[],aisleOrder:{}};
   S.who=S.household.members[0]; S.cfg={autoPhotos:false,theme:'light',pantryView:'list'};
   await saveHousehold(); await saveCfg();
   for(const [name,loc,days] of [['Milk','b',1],['Eggs','f',8],['Bell pepper','f',4],['Spinach','f',2],['Cheddar cheese','f',8],['Butter','f',7],['Milk','f',3],['Rice','p',100],['Strawberries','f',2]]) {
     await addItem({name,cat:guessCat(name),qty:1,loc,expires:today()+days*DAY});
   }
   await addToList('Avocados','1','custom1');await addToList('Milk','','custom1');
   await addToList('Bread','','custom1');await addToList('Coffee','','custom2');
   S.view='home';render();
 });
 const $=s=>p.locator(s).first(),tap=s=>$(s).tap(),tab=i=>p.locator('#nav button').nth(i).tap();
 const action=a=>tap('#dlg [data-a="'+a+'"]'),close=()=>p.waitForSelector('#dlg',{state:'hidden'});
 const reload=async()=>{await p.reload();await p.waitForSelector('#nav button')};
 async function snap(name,check=true){
   await p.evaluate(async()=>{await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))});
   await p.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'});
   if(check)assert.ok(await p.evaluate(()=>{const el=document.querySelector('dialog[open]')||document.documentElement;return el.scrollWidth<=el.clientWidth+1}),name+' overflow');
 }
 const compare=async tag=>{
   for (const [i,n] of ['Today','Inventory','Cook','Shop'].entries()) {await tab(i);await snap(tag+'-'+n,tag!=='before')}
 };
 const read=page=>page.evaluate(async()=>{
   const all=await DB.all('items');
   return {inventory:all.sort((a,b)=>a.id.localeCompare(b.id)),locations:S.household.locations,shopping:(await DB.all('shopping')).sort((a,b)=>a.id.localeCompare(b.id))};
 });
 const backup=await p.evaluate(()=>backupData()), before=await read(p);
 await compare('before');
 old=false;await reload();assert.equal(await p.evaluate(()=>S.view),'home');
 assert.deepEqual(await read(p),before);
 const restored=await open();await restored.waitForSelector('#welcomeOverlay');
 await restored.evaluate(data=>applyBackup(data),backup);
 await restored.reload();await restored.waitForSelector('#nav button');assert.deepEqual(await read(restored),before);
 await restored.close();
 console.log('PASS v66 upgrade and independent JSON restore with complete records');
 await compare('after');
 const dateLabels=await p.evaluate(()=>{
   const milk=S.items.find(i=>i.name==='Milk'&&i.loc==='b');
   return [dateText(milk),dateText({...milk,expires:today(),opened:true}),
     dateText({...milk,dateConfirmed:false}),dateText({...milk,expires:today()+3*DAY},true)];
 });
 assert.deepEqual(dateLabels,['Expires tomorrow','Expires today · Opened','Expires tomorrow · estimated','Expires in 3 days']);
 await tab(0);await tap('.quick-find');await p.fill('#gq','Milk');
 assert.match(await p.innerText('#gres'),/Basement fridge/);
 await tab(0);await tap('.kitchen-actions [data-a=use]');await p.fill('#dlg input[type=search]','Milk');
 assert.equal(await p.locator('#pick-food button').count(),2);assert.match(await p.innerText('#pick-food'),/Basement fridge/);await tap('#dlgBack');
 await tap('.kitchen-actions [data-a=add]');await action('type');await p.fill('#nm','Roma tomatoes');await p.selectOption('#loc','b');
 await $('#dlg [data-a=add]').evaluate(b=>{b.click();b.click()});await close();await reload();
 await tab(1);await p.fill('#q','Roma tomatoes');assert.equal(await p.locator('#results .food-line').count(),1);assert.match(await p.innerText('#results'),/Basement fridge/);
 await tab(3);await tap('[aria-label="Add to cart · Avocados"]');await tap('.cart-review');
 await p.selectOption('.cart-loc','p');
 await p.evaluate(()=>{const original=DB.put;DB.put=async function(...args){if(args[0]==='shopping'){window.interrupted=true;await new Promise(()=>{})}return original.apply(this,args)}});
 await $('#dlg [data-a=go]').evaluate(b=>{b.click();b.click()});
 await p.waitForFunction(()=>window.interrupted);await reload();await tab(3);await tap('.cart-review');await action('go');await close();await reload();
 const count=()=>p.evaluate(()=>S.items.filter(x=>x.name==='Avocados'&&!x.deleted).map(x=>x.loc));
 assert.deepEqual(await count(),['p']);
 async function finish(){
   await tap('.kitchen-actions [data-a=use]');await p.fill('#dlg input[type=search]','Avocado');await tap('#pick-food button');
   await action('gone');await tap('#cdlg [data-a=y]');await close();await reload();assert.deepEqual(await count(),[]);
 }
 await finish();await snap('finish');await tap('[data-a=undo-finish]');await p.waitForFunction(()=>!recentFinished().length);
 assert.deepEqual(await count(),['p']);await finish();
 assert.match(await p.innerText('[data-a=restock]'),/Costco/);
 await p.selectOption('.recent-finish select','custom2');assert.match(await p.innerText('[data-a=restock]'),/Market/);
 await p.selectOption('.recent-finish select','custom1');
 await $('[data-a=restock]').evaluate(b=>{b.click();b.click()});await p.waitForFunction(()=>!!listedFor('Avocados'));
 await reload();assert.ok(await $('[data-a=restock]').isDisabled());
 assert.equal(await p.evaluate(()=>S.shopping.filter(s=>s.name==='Avocados'&&activeLine(s)).length),1);
 console.log('PASS find milk, locations, manual double tap, checkout interruption and retry, finish, Undo, restock once');
 const omelet=()=>p.getByRole('button',{name:'Open Spinach & Pepper Omelet'}).first().tap();
 const eggs=()=>p.evaluate(()=>['Eggs','Bell pepper'].map(name=>S.shopping.filter(s=>activeLine(s)&&s.store===activeStore()&&sameFood(s,name)).map(s=>+s.qty)));
 const portions=async n=>assert.equal(await $('#dlg .serving-stepper strong').innerText(),String(n));
 const commit=async()=>{await action('add');await close()};
 await tab(2);await omelet();await action('more');await portions(2);await commit();
 assert.deepEqual(await eggs(),[[5],[]]);
 await omelet();await portions(2);await action('more');await portions(3);await commit();
 assert.deepEqual(await eggs(),[[8],[1]]);
 await reload();await tab(2);
 assert.match(await p.locator('article').filter({hasText:'Spinach & Pepper Omelet'}).first().innerText(),/Serves 3/);
 await omelet();await portions(3);assert.ok(await $('#dlg [data-a=add]').isDisabled());await snap('three');
 await tap('#dlg .recipe-extras summary');await action('plan');await tap('#dlg [data-d]');await close();
 assert.equal(await p.evaluate(()=>S.plan.at(-1).recipe.plannedPortions),3);
 await omelet();await action('less');await action('less');await commit();assert.deepEqual(await eggs(),[[2],[]]);
 await tab(3);await tap('[data-s=custom2]');await p.fill('#sadd','Bell pepper');await p.press('#sadd','Enter');
 await p.waitForFunction(()=>!!listedFor('Bell pepper'));await tab(2);await omelet();await portions(1);await action('more');await action('more');await commit();
 assert.deepEqual(await eggs(),[[8],[2]]);
 await reload();await tab(2);await omelet();await portions(3);await tap('#dlgBack');await tab(3);
 await tap('[aria-label="Add to cart · Eggs"]');await p.waitForFunction(()=>listedFor('Eggs').inCart);
 await tab(2);await omelet();await portions(3);await action('less');assert.ok(await $('#dlg [data-a=add]').isDisabled());
 assert.match(await p.innerText('#dlg'),/Return the ingredient/);await tap('#dlgBack');assert.deepEqual(await eggs(),[[8],[2]]);
 await tab(3);await tap('.purchased-fold summary');await tap('[aria-label="Return to list · Eggs"]');await p.waitForFunction(()=>!listedFor('Eggs').inCart);
 await tab(2);await omelet();await action('less');await action('less');await commit();
 assert.deepEqual(await eggs(),[[2],[1]]);
 await tab(3);await tap('[data-s=custom1]');assert.deepEqual(await eggs(),[[2],[]]);
 await tab(2);await omelet();await portions(1);await action('more');await action('more');await commit();
 await tab(3);await tap('[aria-label="Add to cart · Eggs"]');await tap('.cart-review');
 assert.equal(await $('.rqty').inputValue(),'1');assert.equal(await $('.purchase-unit').inputValue(),'24');await action('go');await close();
 await tab(2);await omelet();await portions(3);
 await tap('#dlg .recipe-extras summary');await action('cook');
 const units=await p.locator('#dlg [data-used]').evaluateAll(l=>l.filter(i=>i.getAttribute('aria-label').includes('Eggs')).map(i=>+i.value));
 assert.equal(units.reduce((a,b)=>a+b,0),9);
 assert.equal(await p.locator('#dlg input:checked').count(),0);
 for(const label of await p.locator('#dlg label').filter({hasText:'Eggs'}).all()) await label.locator('[type=checkbox]').check();
 await action('go');await close();assert.equal(await p.evaluate(()=>S.items.filter(i=>!i.deleted&&isEgg(i)).reduce((n,i)=>n+i.qty,0)),16);
 console.log('PASS 5 → 8 → 2, extra pepper, manual units, stores, cart, reload, plan, 24-pack, 9-egg deductions');
 const legacy=await open();
 await legacy.waitForSelector('#welcomeOverlay');
 await legacy.evaluate(data=>applyBackup(data),backup);
 await legacy.reload();await legacy.waitForSelector('#nav button');
 await legacy.evaluate(async()=>{
   const line=await addToList('Eggs','2','custom1',{sourceType:'recipe',sourceId:'stocked:veggie-omelet',sourceName:'Spinach & Pepper Omelet',recipeLine:'3 eggs'});
   const old=JSON.stringify(line);
   const recipe=localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet');
   showRecipeDetail(recipe);
   if (JSON.stringify(line)!==old || recipeUpdates(recipe).length) throw Error('Unsolicited legacy update');
   document.getElementById('dlg').close();
   await addRecipeMissing({id:'second',name:'Another recipe',servings:2,availability:{missing:[{name:'Eggs',short:3,raw:'4 eggs'}]}});
   S.view='shop';render();
 });
 await legacy.locator('[aria-label="Purchase options for Eggs"]').tap();
 await legacy.fill('#additional','4');await legacy.locator('#dlg [data-a=extra]').tap();
 await legacy.waitForFunction(()=>listedFor('Eggs').qty==='9');
 await legacy.evaluate(async()=>{
   const r=localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet');
   r.plannedPortions=3;
   r.availability=recipeAvailability(r,3);
   await addRecipeMissing(r);await addRecipeMissing(r);
 });
 assert.deepEqual(await legacy.evaluate(()=>[listedFor('Eggs').qty,listedFor('Eggs').manualUnits,listedFor('Eggs').needs.length]),['15',4,2]);
 await legacy.evaluate(async()=>{
   await addItem({name:'Eggs',cat:'eggs',qty:5,loc:'f'});
   S.recipeFilter='ready';
 });
 assert.equal(await legacy.evaluate(()=>filteredRecipeFeed().some(r=>r.id==='stocked:veggie-omelet')),false);
 await legacy.evaluate(()=>{S.store='custom2'});
 assert.equal(await legacy.evaluate(()=>filteredRecipeFeed().some(r=>r.id==='stocked:veggie-omelet')),true);
 await legacy.close();
 console.log('PASS legacy list opens unchanged, unrelated recipe and manual extras retained, serving-aware store filters');
 const home=async()=>{await tab(0);await tap('.kitchen-actions [data-a=add]')};
 const initial=await p.evaluate(()=>S.items.length);
 await home();await action('photo');assert.match(await p.innerText('#dlg'),/isn’t available/);await action('manual');await p.waitForSelector('#nm');await tap('#dlgBack');
 await p.evaluate(()=>{G.key=()=> 'mock';G.model=()=> 'mock';window.reads=0;window.visionFail=false;
   visionMatch=async()=>{window.reads++;if(window.visionFail)throw Error('mock failure');return [{name:'Pumpkin',cat:'produce-hardy',count:1}]};
 });
 await p.context().setOffline(true);await home();await action('receipt');assert.match(await p.innerText('#dlg'),/offline/);await action('cancel');
 await p.context().setOffline(false);await home();await p.evaluate(()=>{document.querySelector('#afp').click=()=>{throw new DOMException('denied','NotAllowedError')}});
 await action('photo');assert.match(await p.innerText('#dlg'),/open the camera/);await action('retry');
 const send=async()=>{
   const file=p.waitForEvent('filechooser');await action('photo');
   await (await file).setFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aGx0AAAAASUVORK5CYII=','base64')});
   await p.waitForSelector('#cdlg[open]');
 };
 await send();await tap('#cdlg [data-a=n]');assert.equal(await p.evaluate(()=>window.reads),0);
 await p.evaluate(()=>window.visionFail=true);await send();await tap('#cdlg [data-a=y]');await p.waitForSelector('#dlg [role=alert]');
 await action('retry');await p.evaluate(()=>window.visionFail=false);await send();await tap('#cdlg [data-a=y]');
 await p.waitForSelector('.purchase-row');assert.equal(await p.evaluate(()=>S.items.length),initial);
 await action('go');await p.waitForFunction(()=>S.items.some(i=>i.name==='Pumpkin'));
 if(await $('#dlg').isVisible())await tap('#dlgBack');
 console.log('PASS unavailable, offline, denied picker, declined upload, provider failure, retry and review');
 for (const width of [320,390,430]) {
   await p.setViewportSize({width,height:844});
   await compare('mobile-'+width);
   await tab(2);await omelet();await snap('detail-'+width);await tap('#dlgBack');
 }
 await p.setViewportSize({width:320,height:720});
 await p.addStyleTag({content:'body,button,select,input,p,small,summary,.nm,.food-place,.date-evidence{font-size:20px!important}'});
 await compare('large-text');await tab(0);await $('.quick-find').focus();await p.keyboard.press('Enter');
 await p.waitForSelector('#gq');await p.keyboard.type('Milk');assert.match(await p.innerText('#gres'),/Basement fridge/);
 console.log('PASS mobile widths, enlarged type, keyboard');


 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
