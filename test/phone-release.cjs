// Phone release rehearsal. Only synthetic data and an allowlisted loopback site.
// Start on the actual v66 shell, switch versions, then finish a Costco trip.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const seed=require('./everyday-fixture.cjs');
const root=path.resolve(__dirname,'..'),engine=process.argv[2]||'chromium';
const mime={'.js':'text/javascript','.html':'text/html','.webmanifest':'application/manifest+json',
  '.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const out=process.env.STOCKED_SCREENSHOTS;
const old=new Map();
const prefix='/smart-home-inventory/';
const worker=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const version=worker.match(/const CACHE = '([^']+)'/)[1];
let upgrade=false, offline=false;
const server=http.createServer((req,res)=>{
  if(offline||!req.url.startsWith('/'))return req.socket.destroy();
  const pathname=new URL(req.url,'http://localhost').pathname;
  const f=pathname.slice(prefix.length)||'index.html';
  if(!pathname.startsWith(prefix)||! /^(?:index\.html|guide\.html|manifest\.webmanifest|icon\.svg|apple-touch-icon\.png|cloud-config\.js|sw\.js|zxing\.min\.js|assets\/(?:household\.css|cloud-kitchen\.js|recipes\/[\w-]+\.webp))$/.test(f)){
    res.writeHead(404);return res.end();
  }
  if(!upgrade&&!old.has(f))old.set(f,execFileSync('git',['show','stocked-v66:'+f],{cwd:root,maxBuffer:4e6}));
  res.writeHead(200,{'Content-Type':mime[path.extname(f)],'Cache-Control':'no-store'});
  res.end(upgrade?fs.readFileSync(path.join(root,f)):old.get(f));
});
(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    browser=await pw[engine].launch({proxy:{server:origin,bypass:'127.0.0.1,localhost'},
      ...(engine==='chromium'?{executablePath:process.env.CHROME_PATH}:{})});
    const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
    // A route intercept can bypass the controlling service worker. Reject
    // external requests at the loopback proxy instead.
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(12000);
    const tap=s=>p.locator(s).first().tap(),tab=i=>p.locator('#nav button').nth(i).tap();
    const shell=v=>p.waitForFunction(async v=>(await caches.keys()).includes(v)&&!!navigator.serviceWorker.controller,v);
    const snap=async label=>{
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const width=await p.evaluate(()=>{const el=document.querySelector('dialog[open]')||document.documentElement;return el.scrollWidth-el.clientWidth});
      if(out)await p.screenshot({path:path.join(out,engine+'-'+label+'.png'),scale:'css'});
      assert.ok(width<=1,label+' overflow '+width);
    };
    const records=()=>p.evaluate(async()=>Object.fromEntries(await Promise.all(['shopping','catalog','items','plan','log','saved','meta'].map(async k=>[k,await DB.all(k)]))));
    await p.goto(origin+prefix);await p.waitForSelector('#welcomeOverlay');
    await shell('stocked-v66');
    await p.evaluate(()=>{welcomed=true;document.querySelector('#welcomeOverlay')?.remove()});
    await p.evaluate(seed);
    await p.reload();await p.waitForSelector('#nav button');await shell('stocked-v66');
    const before=await records();
    assert.ok(before.items.length>5&&before.shopping.length>=5);
    await p.waitForLoadState('networkidle');
    upgrade=true;
    await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()});
    const refresh=p.getByRole('button',{name:'REFRESH',exact:true});
    try{await refresh.waitFor()}catch(e){
      console.error(await p.evaluate(async()=>({toast:document.querySelector('.toast')?.outerHTML, cache:await caches.keys(),hasWorker:!!navigator.serviceWorker.controller,previous:swHadController})),errors);throw e
    }
    await snap('update');await refresh.tap();
    await p.waitForFunction(()=>typeof purchaseEditor==='function'&&document.querySelector('#nav button')!==null);
    await shell(version);assert.deepEqual(await records(),before);
    assert.equal(await p.evaluate(()=>document.querySelector('meta[name="stocked-sample"]')===null),true);
    console.log('PASS',engine,'v66 update prompt, same household and seven stored sections',version);
    for(const [i,key] of ['today','inventory','cook','shop'].entries()){await tab(i);await snap(key)}
    await tap('[aria-label="Add to cart · Whole milk"]');await tap('.cart-review');
    await p.selectOption('.cart-loc','down');await p.fill('.cart-date input','2031-03-18');
    for(const [width,height] of [[320,640],[375,667],[430,932],[390,844]]){
      await p.setViewportSize({width,height});await snap('checkout-'+width);
    }
    await tap('#dlgBack');
    await p.waitForFunction(async()=>!!(await DB.get('meta','cfg'))?.checkoutDrafts?.rows?.length);
    offline=true;await p.reload();await p.waitForSelector('#nav button');
    await tab(3);await tap('.cart-review');
    assert.equal(await p.inputValue('.cart-date input'),'2031-03-18');
    assert.equal(await p.inputValue('.cart-loc'),'down');
    await tap('#dlg [data-a=go]');await p.waitForSelector('#dlg',{state:'hidden'});
    await p.reload();await p.waitForSelector('#nav button');await tab(3);
    assert.deepEqual(await p.evaluate(()=>[S.items.filter(i=>i.name==='Whole milk').map(i=>[i.loc,i.level]).sort(),
      S.items.some(i=>i.loc==='down'&&i.name==='Whole milk'&&dayKey(new Date(i.expires))==='2031-03-18'),
      !!listedFor('Whole milk','club'),!!listedFor('Strawberries','club')]),[[['down',4],['fridge',2]],true,false,true]);
    await tap('[data-mode=catalog]');await snap('catalog');await tap('[data-mode=home]');await snap('at-home');
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'phone layout, touch, offline reload, draft, saved location and date, other requests intact');
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
