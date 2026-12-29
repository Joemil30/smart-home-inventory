// Real interface, disposable storage. No production URLs or external assets.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const kitchen=require('./everyday-fixture.cjs');
const base='http://127.0.0.1:42427/',root=path.resolve(__dirname,'..');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    p.setDefaultTimeout(4200);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await p.route('**/*',r=>{
      const u=new URL(r.request().url()),file=u.pathname.slice(1)||'index.html';
      if(u.origin!==new URL(base).origin||! /^(index\.html|assets\/household\.css|assets\/recipes\/[\w-]+\.webp)$/.test(file))return r.abort();
      return r.fulfill({path:path.join(root,file)});
    });
    const tap=s=>p.locator(s).first().click(),mode=m=>tap('[data-mode="'+m+'"]');
    const tab=n=>p.locator('#nav button').nth(n).click();
    const cards=name=>p.locator('.shop-product').filter({has:p.getByText(name,{exact:true})});
    const add=name=>cards(name).first().locator('.request-product');
    const check=async name=>tap('[aria-label="Add to cart · '+name+'"]');
    const close=()=>p.waitForFunction(()=>!document.querySelector('#dlg').open);
    const reload=async()=>{await p.reload();await p.waitForSelector('#nav button');await tab(3)};
    const stock=()=>p.evaluate(()=>{
      const product=productIndex().find({name:'Greek yogurt'});
      return [product.live.map(i=>i.loc).sort(),product.lines.length,product.records.flatMap(c=>c.purchases||[]).length];
    });
    const name='Greek yogurt';
    await p.goto(base);await p.waitForSelector('#welcomeOverlay');
    await p.evaluate(()=>{welcomed=true;document.getElementById('welcomeOverlay')?.remove()});
    await p.evaluate(kitchen);
    await p.evaluate(()=>{S.view='shop';render()});
    await mode('home');assert.match(await cards(name).innerText(),/1 tub · Basement fridge/);
    await p.selectOption('.browse-sort select','down');assert.equal(await cards('Eggs').count(),0);
    await p.fill('.browse-search input','yogurt');assert.equal(await cards(name).count(),1);
    await mode('catalog');assert.match(await cards(name).innerText(),/1 tub · Basement fridge/);
    assert.equal(await p.locator('.products strong').first().textContent(),name);
    assert.equal(await cards('Return library books').count(),0);
    assert.match(await cards('Paper towels').innerText(),/Check stock/);
    assert.match(await cards('Strawberries').innerText(),/Out/);
    await tap('.low-filter');assert.equal(await cards('Strawberries').count(),1);assert.equal(await cards('Eggs').count(),0);await tap('.low-filter');
    await p.fill('.browse-search input','yogurt');
    assert.equal(await add(name).getAttribute('aria-label'),'Add Greek yogurt to Costco');
    await add(name).evaluate(b=>{b.click();b.click()});
    await p.waitForFunction(()=>document.querySelector('#shop-count').textContent==='4');
    assert.equal(await p.inputValue('.browse-search input'),'yogurt');
    assert.deepEqual(await stock(),[['down'],1,8]);
    await mode('home');assert.equal((await add(name).innerText()).trim(),'Listed');
    await mode('list');await check(name);await p.waitForSelector('.cart-review');
    await mode('catalog');assert.equal(await add(name).innerText(),'In cart');await mode('list');
    await tap('.cart-review');await tap('#dlg [data-a=c]');assert.deepEqual(await stock(),[['down'],1,8]);
    await tap('.cart-review');await p.selectOption('.cart-loc','fridge');await p.fill('.cart-date input','2032-01-18');
    await p.evaluate(()=>{
      const put=DB.put;DB.put=async(store,row)=>{
        if(store==='shopping'){DB.put=put;throw Error('simulated interruption')}
        return put(store,row);
      };
    });
    await tap('#dlg [data-a=go]');await p.waitForFunction(()=>document.querySelector('#receipt-status').textContent.includes('Retry'));
    await reload();await tap('.cart-review');await tap('#dlg [data-a=go]');await close();await reload();
    assert.deepEqual(await stock(),[['down','fridge'],0,9]);
    assert.ok(await p.evaluate(()=>S.items.some(i=>i.name==='Greek yogurt'&&i.loc==='fridge'&&i.dateConfirmed&&i.expires===new Date('2032-01-18T00:00').getTime())));
    await mode('catalog');assert.match(await cards(name).innerText(),/2 tubs · 2 locations/);
    console.log('PASS Shop → Catalog + At home → double add → cart → cancel → failed checkout → reload + retry, one trip');
    async function finish(){
      await cards(name).locator('.product-info').click();
      await tap('#dlg .batch-list button');await tap('#dlg [data-a=gone]');await tap('#cdlg [data-a=y]');await close();
    }
    await finish();await p.waitForFunction(()=>productIndex().find({name:'Greek yogurt'}).live.length===1);
    assert.match(await cards(name).innerText(),/1 tub/);
    await finish();await p.waitForFunction(()=>!productIndex().find({name:'Greek yogurt'}).live.length);
    assert.match(await cards(name).innerText(),/Out/);
    await tab(1);await tap('[data-a=undo-finish]');await p.waitForFunction(()=>productIndex().find({name:'Greek yogurt'}).live.length===1);
    // Change destinations while the first request is still being saved.
    // The new store owns every subsequent request. Prevent a duplicate
    // for this product until it can warn about the first store.
    await p.evaluate(()=>{
      const put=DB.put;DB.put=async(store,row)=>{
        if(store==='shopping'){DB.put=put;await new Promise(resolve=>{window.completeYogurt=resolve})}
        return put(store,row);
      };
    });
    await tab(3);await mode('catalog');await add(name).click();
    await p.selectOption('.shop-destination','market');
    await cards(name).locator('.request-product[data-destination="market"]').waitFor();
    assert.ok(await add(name).isDisabled());
    assert.equal(await add('Eggs').getAttribute('aria-label'),'Add Eggs to ShopRite');
    await add('Eggs').click();
    await p.waitForFunction(()=>!!listedFor('Eggs','market'));
    assert.equal(await p.evaluate(()=>!!listedFor('Eggs','club')),false);
    await tap('.toast button');await p.waitForFunction(()=>!listedFor('Eggs','market'));
    await p.evaluate(()=>window.completeYogurt());
    await cards(name).getByText(/On Costco/).first().waitFor();
    assert.match(await cards(name).innerText(),/On Costco/);
    assert.deepEqual(await p.evaluate(()=>[!!listedFor('Greek yogurt','club'),!!listedFor('Greek yogurt','market')]),[true,false]);
    await add(name).click();await tap('#cdlg [data-a=n]');assert.equal((await stock())[1],1);
    await add(name).click();await tap('#cdlg [data-a=y]');await p.waitForFunction(()=>!!listedFor('Greek yogurt','market'));
    await mode('list');await check(name);await tap('.cart-review');await tap('#dlg [data-a=go]');await close();await reload();
    assert.equal((await stock())[0].length,2);assert.deepEqual((await stock()).slice(1),[1,10]);
    await mode('catalog');await p.selectOption('.browse-sort select','store');
    assert.equal(await cards(name).count(),3);
    await tap('.product-group summary');assert.equal(await p.locator('.product-group').first().evaluate(d=>d.open),false);
    await p.selectOption('.browse-sort select','az');
    await tap('.layout-switch');await mode('home');await tap('.layout-switch');
    await reload();await mode('catalog');await p.waitForSelector('.compact');
    await mode('home');await p.waitForSelector('.photo-grid');
    await p.selectOption('.shop-destination','');await mode('catalog');assert.equal(await add('Oat milk').getAttribute('aria-label'),'Add Oat milk to General');
    await p.evaluate(()=>{const put=DB.put;DB.put=async(s,r)=>{if(s==='shopping'){DB.put=put;throw Error('fixture')}return put(s,r)}});
    await add('Oat milk').click();await p.waitForFunction(()=>document.querySelector('.toast')?.textContent.includes('retry'));
    assert.equal(await add('Oat milk').isEnabled(),true);
    await add('Oat milk').click();await p.waitForFunction(()=>!!listedFor('Oat milk',''));
    assert.ok(await add('Lactose-free milk').isEnabled());assert.ok(await add('Whole milk').isEnabled());
    await tap('.toast button');await p.waitForFunction(()=>!listedFor('Oat milk',''));
    console.log('PASS finish, Out, Undo, explicit two-store purchase and store groups, layouts survive reload, General, failed add and Undo');
    await p.selectOption('.shop-destination','club');await mode('list');await tap('.list-options summary');await tap('.list-options [data-a=map]');await p.waitForSelector('.amap');
    await mode('catalog');await tap('.checked-list summary');await p.fill('.checked-list input','Pears');await tap('.checked-entry');
    await p.waitForFunction(()=>!!listedFor('Pears','club'));
    assert.equal(await p.evaluate(()=>!!exactProduct('Pears')),false);
    await p.selectOption('.shop-destination','todo');assert.equal(await p.locator('.shop-modes').count(),0);await tap('.srow .cbx');
    await p.waitForFunction(()=>S.shopping.find(x=>x.store==='todo').done);
    assert.ok(await p.evaluate(()=>!S.shopping.find(x=>x.store==='todo').inCart));
    await tap('[data-s=club]');
    await p.evaluate(async()=>{
      const now=Date.now();
      await addReceiptItems([{name:'Salsa',count:4,store:'club'},{name:'Salsa',count:8,store:'club'}],'pantry');
      await addItem({name:'Milk',cat:'dairy-milk',loc:'fridge'});
      await addItem({name:'Beans',cat:'other',qty:2,packSize:6,loc:'pantry'});
      for(const [name,days] of [['Old',[730,560,410]],['Recent',[10]]])for(const age of days)await recordCatalog({name},{at:now-age*DAY,store:'market'});
      for(let i=0;i<221;i++)S.catalog.push({id:'test'+i,kind:'product',name:'Shelf '+i,first:now-i*DAY,count:100});
      S.catalog.push({id:'long',kind:'product',name:'ExtremelyLongProductNameWithNoBreaks'.repeat(3)});
      for(const c of ['10101010','20202020'])await addItem({name:'Juice',barcode:c,cat:'other',loc:'fridge'});
    });
    const info=await p.evaluate(()=>{
      const {products,find}=productIndex(), get=name=>find({name});
      return [get('Salsa').records[0].purchases.length,get('Salsa').stock.count,get('Old').score<get('Recent').score,
        get('Milk').score,get('Milk').stock.text,get('Oat milk').stock.text,get('Lactose-free milk').stock.state,
        get('Beans').stock.text,[...products.values()].filter(x=>x.name==='Juice').length];
    });
    assert.deepEqual(info,[1,12,true,0,'Full · Kitchen fridge','Full · Basement fridge','unknown','2 packs · 6/6 left · Pantry',2]);
    await mode('catalog');await p.selectOption('.browse-sort select','popular');
    await add('Beans').click();await mode('list');await check('Beans');await tap('.cart-review');
    assert.equal(await p.inputValue('.cart-pack'),'6');
    assert.equal(await p.locator('.receipt-location').isVisible(),false);
    await p.fill('.cart-pack','8');await tap('#dlg [data-a=go]');await close();
    assert.deepEqual(await p.evaluate(()=>S.items.filter(i=>i.name==='Beans').map(i=>i.packSize)),[6,8]);
    await mode('catalog');
    assert.ok(await p.locator('.shop-product').count()>220);
    await add('Shelf 219').scrollIntoViewIfNeeded();
    const y=await p.evaluate(()=>scrollY);assert.ok(y>1000);
    await add('Shelf 219').click();await p.waitForFunction(()=>!!listedFor('Shelf 219','club'));
    assert.ok(Math.abs(await p.evaluate(()=>scrollY)-y)<3);
    await p.fill('.browse-search input','Shelf 220');assert.equal(await cards('Shelf 220').count(),1);
    await p.fill('.browse-search input','ExtremelyLong');await tap('.layout-switch');
    for(const width of [320,390,430]){
      await p.setViewportSize({width,height:844});
      for(const size of [16,32]){
        await p.evaluate(n=>document.documentElement.style.fontSize=n+'px',size);
        for(const view of ['list','home','catalog']){
          await mode(view);
          assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),view+' overflow at '+width+' / '+size);
          assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.request-product,.shop-modes button')].every(el=>el.offsetHeight>=44)),view+' targets');
        }
      }
    }
    await p.evaluate(()=>{S.items=[];S.catalog=[];S.shopping=[];S.browse={};render()});
    assert.match(await p.innerText('#app'),/Add food to Inventory/);
    await mode('home');assert.match(await p.innerText('#app'),/Nothing recorded/);
    assert.deepEqual(errors,[]);
    console.log('PASS checked history, errands, map, receipt trip ranking, levels, packs, identities, 220+ products, scroll, empty, mobile and enlarged text');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
