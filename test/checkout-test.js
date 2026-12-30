// Everyday audit. Use the real app or its one-file build in a fresh browser
// context per task. No camera, provider, account or external network.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const kitchen=require('./everyday-fixture.cjs');
const file=process.argv[2];
const url=file?pathToFileURL(path.resolve(file)).href:'http://127.0.0.1:42710/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 const errors=[];
 async function run(label,test){
  if(process.env.STOCKED_CASE&&!new RegExp(process.env.STOCKED_CASE).test(label))return;
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',offline:!!file});
  try{
   p.setDefaultTimeout(4200);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   if(!file)await p.route('**/*',r=>{
     const u=new URL(r.request().url()),f=u.pathname.slice(1)||'index.html';
     if(u.origin!==new URL(url).origin||! /^(index\.html|assets\/household\.css|assets\/recipes\/[\w-]+\.webp)$/.test(f))return r.abort();
     return r.fulfill({path:path.resolve(__dirname,'..',f)});
   });
   else p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request')});
   await p.goto(url);
   if(!file){
     await p.waitForSelector('#welcomeOverlay');
     await p.evaluate(()=>{welcomed=true;document.querySelector('#welcomeOverlay')?.remove()});
     await p.evaluate(kitchen);
     await p.evaluate(()=>{S.view='shop';render()});
   }
   const $=s=>p.locator(s).first(),tap=s=>$(s).click(),tab=n=>p.locator('#nav button').nth(n).click();
   const act=a=>tap('#dlg [data-a='+a+']'),mode=m=>tap('[data-mode='+m+']');
   const ev=(f,v)=>p.evaluate(f,v),close=()=>p.waitForFunction(()=>!document.querySelector('#dlg').open);
   const reload=async()=>{await p.reload();await p.waitForSelector('#nav button');await tab(3);await p.waitForSelector('#sadd')};
   const card=n=>p.locator('.shop-product').filter({has:p.getByText(n,{exact:true})});
   const check=async n=>{await tap('[aria-label="Add to cart · '+n+'"]');await p.waitForFunction(n=>S.shopping.some(s=>s.inCart&&s.name===n),n)};
   const add=async n=>{await mode('catalog');await card(n).first().locator('.request-product').click();await p.waitForFunction(n=>!!listedFor(n,'club'),n);await mode('list')};
   const confirm=ok=>tap('#cdlg [data-a='+(ok?'y':'n')+']');
   const review=()=>tap('.cart-review'),go=async()=>{await act('go');await close()};
   if(file){await p.waitForSelector('.shelf-actions');await tab(3)}
   await p.waitForSelector('#sadd');
   await test({p,$,tap,tab,act,mode,ev,reload,close,card,check,add,confirm,review,go});
   assert.deepEqual(errors,[]);console.log('PASS '+label);
  }catch(e){console.error('FAIL '+label);throw e}
  finally{await p.context().close()}
 }
 try{
 if(file)await run('offline practice barcode and date reach the selected pantry once',async({p,tap,tab,ev,reload})=>{
   await tab(1);await tap('[data-a=scan-shelf]');
   await p.selectOption('.shelf-place select','dry');
   await p.getByRole('button',{name:'Try sample barcode'}).tap();
   await p.getByRole('button',{name:'Try sample date'}).tap();
   const date=await p.inputValue('[data-run=expires]');assert.ok(date);
   await tap('[data-run=save]');await p.waitForSelector('.run-log p');await tap('[data-run=done]');
   await reload();
   assert.deepEqual(await ev(()=>S.items.filter(i=>i.name==='Black beans').map(i=>[i.loc,dayKey(new Date(i.expires)),!!i.trip])),[['dry',date,false]]);
 });
 await run('past lists in Catalog and safe batch list photos',async({p,tap,mode,act,ev,reload,close})=>{
   const jpg=await ev(()=>{const c=document.createElement('canvas');c.width=c.height=150;return c.toDataURL('image/jpeg')});
   const open=async()=>{
     await tap('.list-options summary');await tap('[data-a=list-photos]');
   };
   const bytes=Buffer.from(jpg.split(',')[1],'base64');
   const annotated='data:image/jpeg;base64,'+Buffer.concat([bytes.subarray(0,2),Buffer.from([255,254,0,9]),Buffer.from('private'),bytes.subarray(2)]).toString('base64');
   const upload=store=>p.locator('.photo-editor input[type=file]').setInputFiles({name:'pack.json',mimeType:'application/json',
     buffer:Buffer.from(JSON.stringify({format:'stocked-list-photos/1',store,photos:[
       {name:'Coffee beans',photo:annotated},{name:'Coffee beans',photo:jpg},{name:'Pears',photo:jpg},{name:'Never listed',photo:jpg},
       {name:'Lemons',photo:'https://example.invalid/photo.jpg'},{name:'Granola',photo:jpg}
     ]}))});
   const before=await ev(()=>[S.items.length,S.shopping.length,S.catalog.length]);
   await open();await upload('Elsewhere');
   await p.getByText('Choose a photo file for Costco.').waitFor();
   await upload('Costco');await p.getByText('Save 3 list photos').waitFor();
   await p.locator('.photo-matches label').last().click();
   await p.getByText('Save 2 list photos').click();await p.getByText(/Saved 2 list photos/).waitFor();
   await act('cancel');await close();await reload();
   assert.deepEqual(await ev(()=>[S.items.length,S.shopping.length,S.catalog.length-2]),before);
   assert.deepEqual(await ev(()=>[!!listPhoto({name:'Pears'},'club'),!!listPhoto({name:'Pears'},'market'),!!exactProduct('Coffee beans'),productIndex(true).find({name:'Coffee beans'}).score]),[true,false,false,0]);
   const stored=await ev(()=>listPhoto({name:'Coffee beans'},'club'));
   assert.equal(Buffer.from(stored.split(',')[1],'base64').includes('private'),false);
   await open();await upload('Costco');await p.getByText('Save 1 list photo').waitFor();await act('cancel');
   await mode('catalog');await p.fill('[aria-label="Search catalog"]','Coffee beans');
   const coffee=p.locator('.shop-product').filter({hasText:'Coffee beans'});
   assert.equal(await coffee.count(),1);assert.match(await coffee.innerText(),/From past lists/);
   await coffee.locator('img').waitFor();
   await p.selectOption('[aria-label="Sort catalog"]','store');
   await coffee.locator('.product-info').click();
   await p.getByText(/Similar photo · Brand/).waitFor();await tap('.batch-list .request-product');
   await p.waitForFunction(()=>!!listedFor('Coffee beans','club'));
   assert.equal(await ev(()=>S.items.length),before[0]);
   await ev(()=>{document.querySelector('#dlg').close();S.view='cat';render()});
   await p.fill('#cq','Coffee beans');
   const profile=p.locator('#catlist .item').filter({hasText:'Coffee beans'});
   await profile.locator('img').first().waitFor();
   assert.equal(await profile.count(),1);
   await profile.locator('[data-a=add]').click();
   await p.getByText(/Similar photo · Brand/).waitFor();
   assert.equal(await ev(()=>S.shopping.filter(s=>s.name==='Coffee beans').length),1);
 });
 await run('list photos keep requests, checkout and checked history separate',async({p,tap,act,ev,reload,close,check,review})=>{
   const snapshot=()=>ev(()=>JSON.stringify([S.shopping,S.items,S.catalog.filter(c=>c.kind!=='list-photo')].map(t=>[...t].sort((a,b)=>a.id.localeCompare(b.id)))));
   const input=p.locator('.photo-editor input');
   const pick=async()=>{
     await input.setInputFiles(path.resolve(__dirname,'../apple-touch-icon.png'));
     await p.waitForSelector('[data-a=save-photo]:visible');
   };
   const milk='[aria-label="List photo for Whole milk"]';
   await check('Whole milk');await tap('.purchased-fold summary');
   const before=await snapshot();
   await tap(milk);await pick();await act('cancel');await close();
   assert.equal(await ev(()=>S.catalog.some(c=>c.kind==='list-photo')),false);
   await tap(milk);
   await input.setInputFiles({name:'bad.jpg',mimeType:'image/jpeg',buffer:Buffer.from('bad')});
   await p.getByText(/read that photo/).waitFor();
   await pick();await act('save-photo');await close();
   assert.equal(await snapshot(),before);
   assert.deepEqual(await ev(()=>{
     const row=S.shopping.find(s=>s.name==='Whole milk');
     return [!!listPhoto(row),!!listPhoto(row,'market'),!!listPhoto({...row,barcode:'1234578'}),!!listPhoto({...row,brand:'Other'})];
   }),[true,false,false,false]);
   await review();
   assert.ok(await ev(()=>document.querySelector('.purchase-row .thumb img')?.src===listPhoto(S.shopping.find(s=>s.name==='Whole milk'))));
   await reload();
   assert.equal(await snapshot(),before);
   await tap('.checked-list summary');
   const coffee='[aria-label="List photo for Coffee beans"]';
   await tap(coffee);await pick();await act('save-photo');await close();
   assert.equal(await snapshot(),before);
   assert.equal(await ev(()=>!!listedFor('Coffee beans','club')),false);
   await reload();await tap('.checked-list summary');
   await p.waitForSelector(coffee+' img');
   await tap('[aria-label="Add back · Coffee beans"]');
   await p.waitForSelector('.srow '+coffee+' img');
   assert.equal(await ev(()=>S.shopping.filter(s=>s.name==='Coffee beans').length),1);
 });
 for(const route of ['single','cart','individual','dozen']){
   await run('egg conversion via '+route,async({add,tap,check,review,$,ev,reload,close})=>{
     await add('Eggs');
     if(route==='single')await tap('[aria-label="Purchase options for Eggs"]');else{await check('Eggs');await review()}
     assert.equal(await $('.purchase-unit').inputValue(),'24');
     assert.match(await $('.unit-result').innerText(),/1 carton × 24 eggs · 7 at home → 31/);
     if(route==='individual')await $('.purchase-unit').selectOption('1');
     if(route==='dozen'){await $('.purchase-unit').selectOption('pack');await $('.cart-pack').fill('12')}
     await $('#dlg [data-a=go]').evaluate(b=>{b.click();b.click()});await close();await reload();
     assert.equal(await ev(()=>productIndex().find({name:'Eggs'}).stock.count),route==='individual'?8:route==='dozen'?19:31);
     assert.equal(await ev(()=>S.items.filter(i=>i.name==='Eggs').length),2);
   });
 }
 await run('stable product after rename and reload, usable listed shortcut and consistent catalogs',async({p,mode,card,ev,act,tap,tab,close,reload})=>{
   await mode('catalog');assert.ok((await p.locator('.shop-product').first().boundingBox()).y<270);
   const prior=await ev(()=>{const c=exactProduct('Whole milk');return [c.id,c.purchases,c.stores]});
   await card('Whole milk').locator('.product-info').click();await p.getByText('Edit product & history',{exact:true}).click();
   await p.fill('#hn','Whole milk organic');await act('save');await close();await reload();await mode('catalog');
   await p.fill('.browse-search input','Whole milk');assert.equal(await p.locator('.shop-product').count(),1);
   assert.match(await card('Whole milk organic').innerText(),/Half left.*Kitchen fridge[\s\S]*On Costco list/);
   assert.deepEqual(await ev(()=>{const c=exactProduct('Whole milk organic');return [c.id,c.purchases,c.stores]}),prior);
   assert.equal(await ev(()=>!!exactProduct('Oat milk')&&!!exactProduct('Lactose-free milk')),true);
   await mode('list');await p.fill('#sadd','Whole milk');await p.press('#sadd','Enter');await tap('#cdlg [data-a=y]');
   await p.waitForFunction(()=>document.querySelector('.toast')?.textContent.includes('already on the list'));
   assert.equal(await ev(()=>S.shopping.filter(s=>!s.done&&!s.deleted&&s.name.startsWith('Whole milk')).length),1);
   await tab(1);await p.fill('#q','Whole milk');await tap('.inspect');
   assert.equal(await p.innerText('#dlg [data-a=tolist]'),'On Costco list');
   await act('tolist');assert.match(await p.innerText('.checkout-food'),/Whole milk organic/);await tap('#dlgBack');
   await tap('[data-a=tools]');await act('catalog');
   await p.locator('#catlist .item').filter({hasText:'Whole milk organic'}).locator('[data-a=add]').click();
   assert.match(await p.innerText('#dlg'),/On Costco list[\s\S]*Add to inventory/);
   await act('add-stock');assert.equal(await p.innerText('#dlg [data-a=stock]'),'Add to inventory');
   await tap('#dlgBack');await tab(3);await checkAndSave();
   async function checkAndSave(){
     await tap('[aria-label="Add to cart · Whole milk organic"]');await tap('.cart-review');await act('go');await close();await reload();
     assert.deepEqual(await ev(()=>{const p=productIndex().find({name:'Whole milk organic'});return [p.records.length,p.live.length,p.lines.length,p.records[0].purchases.length]}),[1,2,0,prior[1].length+1]);
   }
 });
 await run('compound foods, missing ingredient and cooking deduction',async({tab,p,ev,tap,act})=>{
   await tab(2);await p.getByRole('button',{name:'Open Spinach & Pepper Omelet'}).first().click();
   assert.ok(await ev(()=>localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet').availability.missing.some(i=>i.name==='butter')));
   assert.deepEqual(await ev(()=>[['butter','Organic peanut butter'],['milk','Oat milk'],['cheese','Cream cheese'],['rice','Rice vinegar'],['egg','Egg noodles'],['chicken','Chicken broth'],['milk','Whole milk']].map(a=>ingredientMatch(...a))),[false,false,false,false,false,false,true]);
   assert.doesNotMatch(await p.innerText('#dlg'),/butter\s*Name match/i);
   await tap('#dlg .recipe-extras summary');await act('cook');assert.doesNotMatch(await p.innerText('#dlg'),/peanut butter/i);
   await p.getByText('Used a substitute?').click();await p.fill('#sub-search','peanut');
   await tap('#sub-results button');assert.ok(await p.isChecked('#sub-picked input'));
   await p.uncheck('#sub-picked input');assert.equal(await p.locator('#dlg input:checked').count(),0);
 });
 await run('local counts, move, shared request, date and total',async({p,mode,card,ev,act,tap,close})=>{
   const n='Frozen blueberries';await mode('home');
   assert.equal(await card(n).count(),2);
   assert.match(await card(n).nth(0).innerText(),/1 here · 3 total/);
   assert.match(await card(n).nth(1).innerText(),/2 here · 3 total/);
   await card(n).first().locator('.request-product').click();
   await p.waitForFunction(()=>[...document.querySelectorAll('.shop-product')].filter(c=>c.textContent.includes('Frozen blueberries')&&c.querySelector('.listed')).length===2);
   await p.selectOption('.browse-sort select','deep');assert.match(await card(n).innerText(),/2 here · 3 total/);
   await mode('catalog');assert.match(await card(n).innerText(),/3 left · 2 locations/);
   const date=await ev(()=>S.items.find(i=>i.name==='Frozen blueberries'&&i.loc==='cold').expires);
   await card(n).locator('.product-info').click();await p.locator('#dlg .batch-list button').filter({hasText:/^Freezer/}).click();await act('move');
   await tap('#dlg [data-l=deep]');await close();
   assert.match(await card(n).innerText(),/3 left · Basement freezer/);
   assert.ok(await ev(date=>S.items.some(i=>i.name==='Frozen blueberries'&&i.loc==='deep'&&i.expires===date),date));
   await mode('home');assert.equal(await card(n).count(),1);
 });
 await run('receipt from inventory matches active cart once, separate purchase remains optional',async({check,ev,go,reload,p})=>{
   await check('Whole milk');
   await ev(()=>reviewReceipt([{name:'Whole milk',count:1,cat:'dairy-milk'}]));
   assert.equal(await p.locator('.purchase-row').count(),1);
   assert.ok(await p.isChecked('.checkout-food input'));
   assert.match(await p.innerText('#dlg'),/Separate purchase/);
   await go();await reload();
   assert.deepEqual(await ev(()=>[cartLines().length,S.items.filter(i=>i.name==='Whole milk').map(i=>i.level).sort()]),[0,[2,4]]);
   await ev(()=>reviewReceipt([{name:'Whole milk',count:1,cat:'dairy-milk'}]));
   assert.ok(!await p.isChecked('.checkout-food input'));
 });
 await run('draft through interruption, permissions, split dates, partial failure and retry',async({check,review,p,act,ev,$,tap,reload,confirm,close})=>{
   await check('Whole milk');await review();
   await p.fill('.rqty','2');await p.selectOption('.cart-loc','down');await p.fill('.cart-date input','2031-04-11');
   await act('receipt');assert.match(await p.innerText('#scan-note'),/offline|recognition/i);
   if(!file)await ev(()=>Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{throw new DOMException('denied')}}}));
   await tap('[data-scan]');if(file)await confirm(false);await p.waitForSelector('.purchase-editor');
   await tap('#dlgBack');await review();assert.equal(await p.inputValue('.rqty'),'2');await reload();await review();
   assert.deepEqual(await Promise.all(['.rqty','.cart-loc','.cart-date input'].map(s=>p.inputValue(s))),['2','down','2031-04-11']);
   assert.equal(await ev(async()=>JSON.stringify(await backupData()).includes('checkoutDrafts')),false);
   await act('go');await confirm(false);await act('split');
   await p.locator('.cart-date input').nth(1).fill('2031-04-16');
   await ev(()=>{const put=DB.put;DB.put=async(t,row)=>{if(t==='items'&&row.id.endsWith('-part-1')){DB.put=put;throw Error('interrupted')}return put(t,row)}});
   await act('go');await p.waitForFunction(()=>document.querySelector('#receipt-status').textContent.includes('Retry'));
   await reload();await review();await $('#dlg [data-a=go]').evaluate(b=>{b.click();b.click()});await close();await reload();
   assert.deepEqual(await ev(()=>S.items.filter(i=>i.name==='Whole milk'&&i.loc==='down').map(i=>dayKey(new Date(i.expires))).sort()),['2031-04-11','2031-04-16']);
   assert.equal(await ev(()=>exactProduct('Whole milk').purchases.length),8);
 });
 await run('three lines, two selected, one left, restock history and Undo',async({p,check,go,review,ev,tab,tap,reload})=>{
   for(const n of ['Whole milk','Strawberries','Frozen mango'])await check(n);
   assert.doesNotMatch(await p.innerText('#shoplist'),/All done/);
   await review();await p.locator('.purchase-row').filter({hasText:'Frozen mango'}).locator('.checkout-food input').uncheck();
   await go();assert.match(await p.innerText('.toast'),/2 put away.*1 in cart/);await reload();
   assert.deepEqual(await ev(()=>cartLines().map(s=>s.name)),['Frozen mango']);
   await tab(0);assert.equal(await p.locator('.recent-finish:visible').count(),0);
   await tap('.resolved-history summary');assert.match(await p.innerText('.recent-finish'),/Strawberries.*\s+Undo/);
 });
 await run('milk multipack and explicit same date',async({check,review,p,act,confirm,ev,reload,close})=>{
   await check('Whole milk');await review();await p.selectOption('.purchase-unit','pack');await p.fill('.cart-pack','3');
   await p.fill('.rqty','2');await p.fill('.cart-date input','2032-10-10');
   await act('go');await confirm(true);await close();
   assert.match(await p.innerText('.toast'),/6 units in/);await reload();
   assert.deepEqual(await ev(()=>S.items.filter(i=>i.name==='Whole milk').map(i=>i.qty).sort()),[6,null]);
 });
 await run('missed store and substitute keep original history',async({tap,act,close,p,ev})=>{
   await tap('[aria-label="Purchase options for Whole milk"]');await act('miss');await close();await tap('[data-a=alternative]');
   await p.selectOption('#alt-store','market');await p.fill('#alt-name','Oat milk');await act('request');await close();
   assert.equal(await ev(()=>S.shopping.some(s=>s.name==='Whole milk'&&s.missing)&&!!listedFor('Oat milk','market')),true);
 });


 await run('yogurt task, add upstairs, inspect both fridges, finish one and Undo',async({add,check,review,p,go,mode,card,tab,act,confirm,ev,reload,close})=>{
   const name='Greek yogurt';
   await add(name);await check(name);await review();await p.selectOption('.cart-loc','fridge');await p.fill('.cart-date input','2031-07-03');
   await go();await reload();await mode('home');await p.fill('.browse-search input',name);
   assert.equal(await card(name).count(),2);
   for(const store of ['fridge','down']){
     await p.selectOption('.browse-sort select',store);assert.match(await card(name).innerText(),/1 here · 2 total/);
   }
   await tab(1);await p.fill('#q',name);await p.locator('.food-line').filter({hasText:'Kitchen fridge'}).locator('.inspect').click();
   await act('gone');assert.match(await p.innerText('#cdlg'),/Finish 1 tub in Kitchen fridge\?[\s\S]*1 will remain in Basement fridge/);
   await confirm(true);await close();await p.waitForFunction(()=>productIndex().find({name:'Greek yogurt'}).live.length===1);
   assert.deepEqual(await ev(()=>productIndex().find({name:'Greek yogurt'}).live.map(x=>x.loc)),['down']);
   await p.click('.toast button');await p.waitForFunction(()=>productIndex().find({name:'Greek yogurt'}).live.length===2);
 });
 await run('replace without consuming request, forgotten item and discard',async({p,tap,act,check,review,confirm,go,close,ev,reload})=>{
   await check('Whole milk');await review();await p.fill('.rqty','4');await act('discard');await confirm(true);await close();await review();
   assert.equal(await p.inputValue('.rqty'),'1');await tap('.purchase-detail summary');await p.fill('.rnm','Oat milk');
   await act('forgot');await p.locator('.rnm').last().fill('Celery');await go();await reload();
   assert.deepEqual(await ev(()=>[S.items.filter(i=>i.name==='Oat milk').length,S.items.some(i=>i.name==='Celery'),!!listedFor('Whole milk','club'),cartLines().length]),[2,true,true,0]);
 });
 await run('photo and receipt agree on one trip, rejected upload, failed scan and corrected count',async({p,tap,check,review,ev,act,confirm,go,reload})=>{
   await check('Whole milk');await review();
   if(file){
     await act('groceries');await act('example');await act('receipt');await act('example');
   }else{
     await ev(()=>{
       G.key=()=> 'fixture';G.model=()=> 'fixture';G.provider=()=> 'gemini';window.reads=0;
       visionReceipt=async()=>{window.reads++;return [{name:'Whole milk',count:1},{name:'Lemons',count:3}]};
       visionMatch=async()=>{window.reads++;if(window.reads===1)throw Error('simulated');return [{name:'Whole milk',count:2},{name:'Lemons',count:3}]};
     });
     const scan=async(action,ok)=>{
       const picker=p.waitForEvent('filechooser',{timeout:3000});await act(action);
       await (await picker).setFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aGx0AAAAASUVORK5CYII=','base64')});await confirm(ok);
     };
     await scan('groceries',false);assert.equal(await ev(()=>window.reads),0);
     await scan('groceries',true);await p.waitForFunction(()=>document.querySelector('#scan-note').textContent.includes('Could not'));
     await scan('groceries',true);await p.waitForSelector('.proposal');await scan('receipt',true);
     await p.waitForFunction(()=>document.querySelector('.scan-hit')?.textContent.includes('Receipt'));
   }
   assert.equal(await p.locator('.purchase-row').count(),2);
   assert.match(await p.locator('.scan-hit').first().innerText(),/Photo · 2.*Receipt · 1/);
   assert.match(await p.innerText('.review-save button'),/Resolve count · Whole milk/);
   await act('go');assert.match(await p.innerText('#receipt-status'),/Confirm the count/);
   await tap('[data-count=use]');
   assert.match(await p.innerText('.review-save button'),/Add to inventory/);
   assert.equal(await p.innerText('#receipt-status'),'');
   await p.locator('.checkout-food input').last().check();await go();await reload();
   assert.deepEqual(await ev(()=>[cartLines().length,S.items.filter(i=>i.name==='Whole milk').length,S.items.find(i=>i.name==='Lemons').qty]),[0,2,3]);
 });
 if(file)await run('receipt first, conflicting photo, interruption, keep the receipt count',async({p,tap,check,review,act,go,reload,ev})=>{
   await check('Whole milk');await review();
   await act('receipt');await act('example');await act('groceries');await act('example');
   await tap('#dlgBack');await reload();await review();
   assert.match(await p.locator('.scan-hit').first().innerText(),/Receipt · 1.*Photo · 2/);
   assert.match(await p.innerText('.review-save button'),/Resolve count/);
   await tap('[data-count=keep]');await go();await reload();
   assert.deepEqual(await ev(()=>[cartLines().length,S.items.filter(i=>i.name==='Whole milk').map(i=>i.level).sort(),
     exactProduct('Whole milk').purchases.length,S.items.some(i=>i.name==='Lemons')]),[0,[2,4],8,false]);
 });
 if(file)await run('multipack scan choices and date confirmation spell out total contents',async({p,tap,check,review,act,ev,confirm,reload,close})=>{
   await p.setViewportSize({width:320,height:740});
   await check('Whole milk');await review();
   await p.selectOption('.purchase-unit','pack');await p.selectOption('.cart-loc','down');
   await p.fill('.cart-date input','2031-03-18');
   await act('receipt');await act('example');await act('groceries');await act('example');
   const use=await p.innerText('[data-count=use]'),keep=await p.innerText('[data-count=keep]');
   assert.ok(await p.evaluate(()=>document.querySelector('#dlg').scrollWidth<=document.querySelector('#dlg').clientWidth+1));
   await tap('[data-count=use]');await act('go');
   const dates=await p.innerText('#cdlg .cb');
   await confirm(true);await close();await reload();
   const saved=await ev(()=>S.items.find(i=>i.name==='Whole milk'&&i.loc==='down')?.qty);
   assert.deepEqual([use,keep,dates.split('\n')[0],saved],['Use 2 packs (4 units)','Keep 1 pack (2 units)','Whole milk · 2 packs (4 units) · 2031-03-18',4]);
 });
 await run('shelf confirmation, unrelated receipt and explicit cart substitution',async({ev,p,tap,act,check,confirm,go,review,reload,close})=>{
   await check('Whole milk');
   const before=await ev(()=>S.items.length);
   await ev(()=>{void reviewGroceryPhoto([{name:'Whole milk',count:1}])});
   await confirm(true);
   await p.getByRole('button',{name:'Still here',exact:true}).click();await act('save');await close();
   assert.equal(await ev(()=>S.items.length),before);
   await ev(()=>reviewReceipt([{name:'Limes',count:1,cat:'produce-citrus'}]));
   await act('unrelated');await go();await reload();
   assert.deepEqual(await ev(()=>[cartLines().length,S.items.filter(i=>i.name==='Limes').length]),[1,1]);
   await ev(()=>reviewReceipt([{name:'Oat milk',count:1,cat:'dairy-milk'}]));
   await p.selectOption('.sub-for','0');await go();await reload();
   assert.deepEqual(await ev(()=>[cartLines().length,S.items.filter(i=>i.name==='Whole milk').length,S.items.filter(i=>i.name==='Oat milk').length]),[0,1,2]);
 });
 await run('reader cancellation and proposed expiration without a stock write',async({check,review,ev,p,tap,act,confirm})=>{
   await check('Whole milk');await review();await p.fill('.cart-date input','2030-04-13');
   if(file){
     await tap('[data-scan]');await confirm(true);
     assert.equal(await p.inputValue('.cart-date input'),await ev(()=>dayKey(new Date(today()+7*DAY))));
   }else{
     await ev(()=>Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>new Promise(()=>{})}}));
     await tap('[data-scan]');await act('cancel');assert.equal(await p.inputValue('.cart-date input'),'2030-04-13');
     await ev(()=>{liveDateScan=(it,back)=>back(new Date('2030-04-20T00:00').getTime())});
     await tap('[data-scan]');assert.equal(await p.inputValue('.cart-date input'),'2030-04-20');
   }
   assert.equal(await ev(()=>S.items.filter(i=>i.name==='Whole milk').length),1);
 });

 // Review Workflow v2. Test a route change after the edit, including a
 // failure between inventory and list updates.
 for(const failure of [false,true]){
   await run('two cartons retain their dates across routes'+(failure?' and an interrupted write':''),async({p,add,tap,act,check,review,reload,ev,go})=>{
     await add('Eggs');await tap('[aria-label="Purchase options for Eggs"]');
     await p.getByRole('spinbutton',{name:'Cartons',exact:true}).fill('2');
     await act('split');
     const dates=p.locator('.cart-date input'),expected=['2031-01-10','2031-01-17'];
     for(const [k,date] of expected.entries())await dates.nth(k).fill(date);
     const trips=await ev(()=>exactProduct('Eggs').purchases.length);
     if(failure){
       await ev(()=>{const put=DB.put;DB.put=async(t,r)=>{if(t==='shopping'){DB.put=put;throw Error('fixture')}return put(t,r)}});
       await act('go');await p.waitForFunction(()=>document.querySelector('#receipt-status').textContent.includes('Retry'));
       assert.match(await p.innerText('.receipt-stock'),/55 eggs/);
     }else await tap('#dlgBack');
     await reload();await check('Eggs');await review();
     assert.equal(await p.inputValue('.rqty'),'2');
     assert.deepEqual(await dates.evaluateAll(a=>a.map(i=>i.value)),expected);
     await go();await reload();
     assert.deepEqual(await ev(()=>[productIndex().find({name:'Eggs'}).stock.count,exactProduct('Eggs').purchases.length,
       S.items.filter(i=>i.name==='Eggs'&&i.trip).map(i=>dayKey(new Date(i.expires))).sort(),cartLines().length]),[55,trips+1,expected,0]);
   });
 }
 await run('restore a partially saved split purchase without exporting private draft values',async({p,add,check,review,act,ev})=>{
   await add('Eggs');await check('Eggs');await review();
   await p.fill('.rqty','2');await act('split');
   const fields=p.locator('.cart-date input');
   await fields.first().fill('2031-01-10');await fields.last().fill('2031-01-17');
   await ev(()=>{const put=DB.put;DB.put=async(t,row)=>{if(t==='items'&&row.id.endsWith('-part-1')){DB.put=put;throw Error('second package')}return put(t,row)}});
   await act('go');await p.waitForFunction(()=>document.querySelector('#receipt-status').textContent.includes('Retry'));
   assert.match(await p.innerText('.unit-result'),/1 of 2 cartons saved.*1 more carton/);
   assert.equal(await p.innerText('.review-save button'),'Finish saving');
   const data=await ev(async()=>JSON.parse(JSON.stringify(await backupData())));
   assert.ok(!JSON.stringify(data).includes('checkoutDrafts'));
   assert.equal(await ev(()=>productIndex().find({name:'Eggs'}).stock.count),31);
   const next=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
   next.setDefaultTimeout(4500);
   try{
     const home='http://127.0.0.1:42711/';
     const html=fs.readFileSync(file||path.resolve(__dirname,'../index.html'),'utf8')
       .replace(/^  await everydayKitchen\(.*$/m,'');
     await next.route('**/*',r=>r.request().url()===home?r.fulfill({body:html,contentType:'text/html; charset=utf-8'}):r.abort());
     await next.goto(home);await next.waitForFunction(()=>typeof applyBackup==='function'&&document.getElementById('welcomeOverlay'));
     await next.evaluate(async data=>{await applyBackup(data)},data);
     await next.reload();await next.waitForSelector('#nav button');await next.locator('#nav button').nth(3).click();
     assert.deepEqual(await next.evaluate(async()=>JSON.parse(JSON.stringify((await backupData()).items))),data.items);
     await next.click('.cart-review');
     const dates=next.locator('.cart-date input');
     assert.equal(await dates.first().inputValue(),'2031-01-10');assert.ok(await dates.first().isDisabled());
     assert.equal(await dates.last().inputValue(),'');assert.ok(await dates.last().isEnabled());
     await dates.last().fill('2031-01-17');await next.click('#dlg [data-a=go]');
     await next.click('#cdlg [data-a=y]');await next.waitForSelector('#dlg',{state:'hidden'});
     await next.reload();await next.waitForSelector('#nav button');
     assert.deepEqual(await next.evaluate(()=>[productIndex().find({name:'Eggs'}).stock.count,cartLines().length,
       S.items.filter(i=>i.name==='Eggs'&&i.trip).map(i=>dayKey(new Date(i.expires))).sort(),
       new Set(S.items.filter(i=>i.name==='Eggs'&&i.trip).map(i=>i.trip.id)).size]),[55,0,['2031-01-10','2031-01-17'],1]);
   }finally{await next.context().close()}
 });
 for(const route of ['manual','catalog','extra','separate']){
   await run('milk via '+route+' resolves only the chosen request',async({p,mode,tab,act,tap,card,add,check,go,close,reload,ev})=>{
     if(route==='extra'){
       await check('Whole milk');await add('Eggs');await tap('[aria-label="Purchase options for Eggs"]');
       await act('forgot');await p.locator('.rnm').last().fill('Whole milk');
       await act('go');assert.ok(await p.locator('.link-request').isVisible());
       await p.selectOption('.link-request',{label:'Match Costco cart'});
       await p.locator('.cart-loc').last().selectOption('down');
       await p.locator('.cart-date input').last().fill('2031-03-18');
     }else{
       if(route==='catalog'){
         await mode('catalog');await card('Whole milk').locator('.product-info').click();await act('add-stock');
         assert.equal(await p.locator('#dlg').getByRole('button',{name:'On Costco list'}).count(),0);
         await p.selectOption('#rloc2','down');
       }else{
         await tab(1);await tap('#quickAddBtn');await act('type');await p.fill('#nm','Whole milk');await p.selectOption('#loc','down');
       }
       await p.fill('.stock-date','2031-03-18');
       assert.equal(await p.inputValue('.link-request'),'');
       await p.selectOption('.link-request',route==='separate'?'separate':{label:'Review Costco list'});
       await act(route==='catalog'?'stock':'add');
     }
     if(route==='separate')await close();else await go();
     await reload();
     assert.deepEqual(await ev(()=>[!!listedFor('Whole milk','club'),S.items.filter(i=>i.name==='Whole milk').map(i=>[i.loc,i.level]).sort(),
       exactProduct('Whole milk').purchases.length,S.items.some(i=>i.name==='Whole milk'&&i.loc==='down'&&i.dateConfirmed&&dayKey(new Date(i.expires))==='2031-03-18')]),
       [route==='separate',[['down',4],['fridge',2]],route==='separate'?7:8,true]);
   });
 }
 await run('large pack check, carton and single via product name',async({p,add,tap,act,ev,go,reload})=>{
   await add('Eggs');await tap('[aria-label="Purchase options for Eggs"]');
   const count=p.getByRole('spinbutton',{name:'Cartons',exact:true});
   await count.fill('24');await act('go');assert.match(await p.innerText('#cdlg'),/576 eggs/);
   assert.equal(await ev(()=>productIndex().find({name:'Eggs'}).stock.count),7);
   assert.equal(await p.innerText('#cdlg .cold'),'Edit quantity');
   assert.equal(await p.innerText('#cdlg [data-a=y]'),'Add 576 eggs');
   await p.getByRole('button',{name:'Edit quantity',exact:true}).click();
   await p.selectOption('.purchase-unit',{label:'Individual eggs'});
   await p.getByRole('spinbutton',{name:'Eggs',exact:true}).fill('1');
   await go();await reload();assert.equal(await ev(()=>productIndex().find({name:'Eggs'}).stock.count),8);
 });
 await run('cancel, move, visible scan controls and level adjustment',async({p,check,review,tap,reload,ev,tab,mode,card,act,close})=>{
   await check('Whole milk');await review();
   for(const name of ['Photo of groceries','Scan receipt','Scan date'])assert.ok(await p.getByRole('button',{name,exact:true}).isVisible(),name);
   await tap('#dlgBack');await reload();
   assert.deepEqual(await ev(()=>[cartLines().length,S.items.find(i=>i.name==='Whole milk').level]),[1,2]);
   await tab(1);await p.fill('#q','Whole milk');const plus=p.locator('.food-line [data-a=plus]').first();
   assert.match(await plus.getAttribute('aria-label'),/Mostly full/i);await plus.click();
   await p.waitForFunction(()=>S.items.find(i=>i.name==='Whole milk').level===3);
   assert.match(await p.innerText('.toast'),/Mostly full/i);
   await p.fill('#q','Avocados');await tap('.inspect');await act('move');await tap('#dlg [data-l=fridge]');await close();
   await tab(3);await mode('home');assert.match(await card('Avocados').innerText(),/2 left · Kitchen fridge/);
 });
 await run('an ambiguous household name never silently chooses a barcode',async({p,ev,tap,go,reload})=>{
   await ev(async()=>{
     for(const [brand,barcode] of [['Grove','801000000'],['Dairy','801000001']])
       await addItem({name:'Vanilla yogurt',brand,barcode,cat:'dairy-yogurt',loc:'fridge',qty:1});
     render();
   });
   await p.fill('#sadd','Vanilla yogurt');await p.press('#sadd','Enter');await tap('[aria-label="Purchase options for Vanilla yogurt"]');
   await go();await reload();
   assert.equal(await ev(()=>S.items.filter(i=>i.name==='Vanilla yogurt'&&!!i.barcode).length),2);
   assert.ok(await ev(()=>S.items.some(i=>i.name==='Vanilla yogurt'&&!i.brand&&!i.barcode&&i.trip)));
 });


 await run('page and checkout widths, offline, Back and no blocking provider',async({p,mode,act,check,review,tap})=>{
   await check('Whole milk');
   for(const width of [320,390,430,1280]){
     await p.setViewportSize({width,height:844});
     for(const m of ['catalog','home','list']){
       await mode(m);
       assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),m+' width '+width);
     }
     await review();await tap('.purchase-detail summary');await act('groceries');
     assert.ok(await p.evaluate(()=>document.querySelector('#dlg').scrollWidth<=document.querySelector('#dlg').clientWidth+1),'review width '+width);
     await tap('#dlgBack');
   }
 });
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
