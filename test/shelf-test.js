// Real barcode decoder and on-device OCR, driven by an isolated synthetic video.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('path'),fs=require('fs'),http=require('http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
  const f=req.url.split('?')[0].slice(1)||'index.html';
  if(!/^(index\.html|assets\/household\.css|tess\/[\w.\-]+|zxing\.min\.js)$/.test(f)||!fs.existsSync(path.join(root,f))){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',wasm:'application/wasm'})[f.split('.').pop()]||'application/octet-stream');
  fs.createReadStream(path.join(root,f)).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--proxy-server=http://127.0.0.1:1','--proxy-bypass-list=127.0.0.1']});
  const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
  const ev=(fn,v)=>p.evaluate(fn,v),tap=s=>p.locator(s).first().tap(),run=a=>tap('[data-run="'+a+'"]');
  const shot=async label=>{if(process.env.STOCKED_SCREENSHOTS)await p.screenshot({path:path.join(process.env.STOCKED_SCREENSHOTS,'shelf-'+label+'.png')})};
  await p.goto(origin);await p.waitForSelector('#welcomeOverlay');
  await ev(()=>{welcomed=true;document.getElementById('welcomeOverlay')?.remove()});
  await ev(require('./everyday-fixture.cjs'));
  await ev(async()=>{
    const code='5901234123457';
    await saveCatalog({kind:'product',id:code,name:'Pinto beans',cat:'canned',brand:'Test',count:0});
    S.view='pantry';S.loc='dry';render();
    delete window.BarcodeDetector;
    const cv=document.createElement('canvas');cv.width=960;cv.height=540;
    const g=cv.getContext('2d');
    window.videoMode='code';window.calls=0;
    const bits='10100010110100111011001100100110111101001110101010110011011011001000010101110010011101000100101';
    const paint=()=>{
      g.fillStyle='white';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='black';
      if(window.videoMode==='code')for(let i=0;i<bits.length;i++){if(bits[i]==='1')g.fillRect(195+6*i,80,6,370)}
      if(window.videoMode==='date'){g.font='bold 62px Arial';g.fillText('EXP 03/21/2028',210,290)}
    };
    paint();window.feed=setInterval(paint,100);
    navigator.mediaDevices.getUserMedia=async()=>{window.calls++;return window.media=cv.captureStream(10)};
  });
  const before=await ev(()=>[S.items.length,JSON.stringify(S.shopping)]);
  await tap('.shelf-actions [data-a=scan-shelf]');
  assert.equal(await p.inputValue('.shelf-place select'),'dry');
  await run('barcode');
  await p.waitForFunction(()=>document.querySelector('[data-run=name]')?.value==='Pinto beans');
  await shot('package');
  await ev(()=>window.videoMode='date');
  await run('date');
  await p.waitForFunction(()=>document.querySelector('[data-run=expires]')?.value==='2028-03-21',null,{timeout:16000});
  assert.equal(await ev(()=>window.calls),1);
  assert.equal(await ev(()=>S.items.length),before[0]);
  await shot('proposal');
  await run('save');await p.waitForSelector('.run-log p');
  assert.deepEqual(await ev(()=>{const x=S.items.find(i=>i.name==='Pinto beans');return [x.loc,x.dateConfirmed,dayKey(new Date(x.expires)),x.trip||null]}),['dry',true,'2028-03-21',null]);
  console.log('PASS real EAN and OCR from a single video, explicit confirmation, correct pantry, no trip');
  await run('stop');assert.equal(await ev(()=>media.getTracks()[0].readyState),'ended');
  await p.selectOption('.shelf-place select','fridge');
  await p.fill('.run-pick input','New custard');await run('typed');
  await p.fill('[data-run=expires]','2028-01-07');
  await ev(()=>{const b=document.querySelector('[data-run=save]');b.click();b.click()});
  await p.waitForSelector('.run-pick:visible');await run('done');
  await p.waitForSelector('#dlg',{state:'hidden'});
  assert.equal(await ev(()=>S.items.length),before[0]+2);
  await tap('.shelf-actions [data-a=scan-dates]');
  await p.selectOption('.shelf-place select','fridge');
  await p.fill('.run-pick input','custard');await tap('.run-choice');
  await p.fill('[data-run=expires]','2028-01-09');await run('save');
  await p.waitForSelector('.run-log p');await run('done');
  await p.waitForSelector('#dlg',{state:'hidden'});
  await tap('.shelf-actions [data-a=scan-dates]');
  await p.selectOption('.shelf-place select','fridge');
  const choose=name=>p.locator('.run-choice').filter({hasText:name}).first().tap();
  const proposed=()=>p.waitForFunction(()=>document.querySelector('[data-run=expires]')?.value==='2028-03-21');
  await choose('Whole milk');await run('date');await proposed();await run('save');
  await p.waitForSelector('.run-pick:visible');await choose('Shredded mozzarella');await proposed();
  assert.equal(await ev(()=>window.calls),2);
  assert.equal(await p.locator('[data-run=off]').isVisible(),true);
  await ev(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;
  });
  assert.equal(await ev(()=>media.active),false);
  assert.equal(await p.inputValue('[data-run=expires]'),'2028-03-21');
  assert.equal(await p.getByRole('button',{name:'Back',exact:true}).count(),1);
  await tap('#dlgBack');await run('done');
  assert.equal(await ev(()=>S.items.find(i=>i.name==='Whole milk').level),2);
  assert.equal(await ev(()=>dayKey(new Date(S.items.find(i=>i.name==='Whole milk').expires))),'2028-03-21');
  assert.notEqual(await ev(()=>dayKey(new Date(S.items.find(i=>i.name==='Shredded mozzarella').expires))),'2028-03-21');
  console.log('PASS consecutive date scans reuse the camera, background stops it, Back leaves the second package unchanged');
  assert.equal(await ev(()=>JSON.stringify(S.shopping)),before[1]);
  await p.reload();await p.waitForSelector('#nav button');
  assert.deepEqual(await ev(()=>S.items.filter(i=>i.name==='New custard').map(i=>[i.loc,dayKey(new Date(i.expires))])),[['fridge','2028-01-09']]);
  console.log('PASS date-only correction, double-tap, second shelf, unchanged shopping, reload');
  await ev(()=>{S.view='pantry';render()});
  await p.selectOption('#food-place','dry');await tap('#quickAddBtn');await tap('[data-a=type]');
  await p.fill('#nm','Eggs');
  assert.equal(await p.inputValue('#loc'),'dry');assert.equal(await p.getByLabel('Individual eggs').count(),1);
  await p.selectOption('#loc','down');await p.fill('#nm','Vanilla cake');
  assert.equal(await p.inputValue('#loc'),'down');
  await tap('#dlg [data-a=c]');
  await ev(async()=>{
    await saveCatalog({kind:'checked-list',id:'trial',store:'club',lines:['002876 Coffee beans','Coffee Beans 909187','Coffee beans (only 2)','2% Milk','Eggs 24 oz']});
    await saveCatalog({kind:'product',id:'sample-size',name:'172650 Sesame oil 12 oz',cat:'oil-vinegar'});
    S.view='shop';S.shopMode='catalog';render();
  });
  const find=async q=>{await p.fill('[aria-label="Search catalog"]',q);return p.locator('.product-copy strong').allTextContents()};
  assert.deepEqual(await find('172650'),['Sesame oil']);
  assert.equal(await p.locator('.shop-product .request-product').getAttribute('aria-label'),'Add Sesame oil to Costco');
  assert.equal(await p.locator('.shop-product .product-photo').textContent(),'S');
  assert.deepEqual(await find('002876'),['Coffee beans']);
  assert.deepEqual(await find('beans cofee'),['Coffee beans']);
  assert.deepEqual(await find('2% milk'),['2% Milk']);
  assert.deepEqual(await ev(()=>{
    const rows=[{name:'100123 Maple syrup 24 oz'},{name:'192753 Pasta 12 oz'},{name:'178203 Pasta 24 oz'},{name:'2% Milk'}];
    const repeated=repeatedTitles(rows);return rows.map(p=>displayTitle(p,repeated))
  }),['Maple syrup','Pasta 12 oz','Pasta 24 oz','2% Milk']);
  assert.deepEqual(await ev(()=>searchEverything("what's expiring in my basement fridge this week").items.map(x=>x.i.name).sort()),['Greek yogurt','Oat milk']);
  assert.equal(await ev(()=>searchEverything('milk in the basement fridge').items.some(x=>x.i.name==='Oat milk')),true);
  assert.equal((await find('What do I have in the basement pantry')).includes('Pinto beans'),true);
  assert.equal((await ev(()=>searchEverything('coffee beans').past.length)),1);
  assert.equal(await ev(()=>checkedLines('club').has('002876 coffee beans')),true);
  await find('Coffee beans');await tap('.request-product');await p.waitForFunction(()=>!!listedFor('Coffee beans','club'));
  await tap('[data-mode=list]');await p.fill('#sadd','Coffee Beans 909187');await p.press('#sadd','Enter');
  assert.equal(await ev(()=>S.shopping.filter(i=>/coffee beans/i.test(i.name)).length),1);
  console.log('PASS individual eggs, explicit shelf, numeric code, aliases, typo and location search, source preservation and deduplication');
  await p.fill('#sadd','Greek yog');
  await p.locator('.quick-matches .run-choice').filter({hasText:'Greek yogurt'}).tap();
  await tap('.batch-list .request-product');
  await p.waitForFunction(()=>!!listedFor('Greek yogurt','club'));
  await p.locator('#dlg button').filter({hasText:/^Done$/}).tap();
  await p.locator('#shoplist .srow').filter({hasText:'Greek yogurt'}).waitFor();
  await p.fill('#sadd','002876');await p.press('#sadd','Enter');
  await p.locator('.batch-list .request-product').waitFor();
  assert.equal(await ev(()=>S.shopping.some(i=>i.name==='002876')),false);
  await p.locator('#dlg button').filter({hasText:/^Done$/}).tap();
  await ev(async()=>{
    await saveCatalog({id:'4006381333931',kind:'product',name:'Eggs',barcode:'4006381333931',packSize:12});
    S.view='pantry';render();
  });
  await tap('[data-a=scan-shelf]');
  await p.selectOption('.shelf-place select','fridge');
  const eggs=async()=>{await p.fill('.run-pick input','Eggs');await p.locator('.run-choice').filter({hasText:'Eggs'}).first().tap()};
  await eggs();
  await p.fill('[data-run=qty]','12');
  await ev(()=>{const put=DB.put;DB.put=async function(key,...args){
    if(key==='catalog'){DB.put=put;throw Error('interrupted catalog save')}
    return put.call(this,key,...args)
  }});
  await run('save');await p.waitForSelector('[data-run=qty]:disabled');
  await p.getByText(/Finish saving/).first().waitFor();
  assert.equal(await p.locator('[data-run=qty]').isDisabled(),true);
  await run('save');await p.waitForSelector('.run-pick:visible');
  assert.deepEqual(await ev(()=>S.items.filter(i=>i.name==='Eggs'&&i.id.startsWith('shelf-')).map(i=>[i.qty,i.mode])),[[12,'count']]);
  await eggs();await p.fill('[data-run=name]','Pears');
  await run('save');await p.waitForSelector('.run-pick:visible');
  assert.deepEqual(await ev(()=>S.items.filter(i=>i.name==='Pears'&&i.id.startsWith('shelf-')).map(i=>[i.packSize,i.barcode])),[[null,null]]);
  console.log('PASS instant list refresh, duplicate code guard, egg units, interrupted save and changed identity');
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
