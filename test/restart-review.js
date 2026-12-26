// Exploratory audit. All browser traffic is intercepted. Never opens a live site or profile.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const dir = process.env.STOCKED_SCREENSHOTS;
assert(dir, 'Choose a disposable output folder using STOCKED_SCREENSHOTS');
fs.mkdirSync(dir, {recursive:true});
const report = {screens:{}, trials:{}, errors:[]};
const save = () => fs.writeFileSync(path.join(dir,'observations.json'),JSON.stringify(report,null,2));
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  try {
    const ctx = await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},
      isMobile:true,hasTouch:true,locale:'en-US',colorScheme:'light'});
    const p = await ctx.newPage();
    p.setDefaultTimeout(4500);
    const base = 'http://127.0.0.1:4713/';
    await ctx.route('**/*', r=>{
      const url = new URL(r.request().url());
      const name = url.pathname.slice(1) || 'index.html';
      if(url.origin+'/'!==base || !/^(index\.html|guide\.html|account\.html|kitchens\.html|cloud-config\.js|[a-z]+\.min\.js|assets\/[\w/-]+\.(js|css|webp))$/.test(name))return r.abort();
      return r.fulfill({path:path.join(root,name)});
    });
    p.on('pageerror',e=>report.errors.push(e.message));
    const click = s=>p.locator(s).first().click();
    const view = v=>p.evaluate(v=>{S.view=v;render();scrollTo(0,0)},v);
    const tab = n=>p.locator('#nav button').nth(n).click();
    const close = ()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
    const snap = async(name,axe=false)=>{
      await p.waitForTimeout(180);
      const m=report.screens[name]=await p.evaluate(()=>{
        const scope=document.querySelector('#cdlg[open],#dlg[open],#welcomeOverlay')||document.body;
        const controls=[...scope.querySelectorAll('button,input,select,textarea,a,summary')].filter(e=>e.getClientRects().length);
        return {viewport:screen.width,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
          controls:controls.length,small:controls.filter(e=>Math.min(e.offsetWidth,e.offsetHeight)<44).map(e=>[e.getAttribute('aria-label')||e.textContent.trim().slice(0,22)||e.id,e.offsetWidth,e.offsetHeight]),
          text:scope.innerText.slice(0,1600)};
      });
      await p.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'});
      if(axe&&process.env.AXE_PATH){
        if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:process.env.AXE_PATH});
        m.axe=await p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,count:v.nodes.length,examples:v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])})));
      }
      console.log(name,m.controls,m.small.length,m.axe?.map(v=>v.id+'='+v.count).join(' ')||'');
      save();
    };
    await p.goto(base);
    await p.waitForSelector('#wcNext');
    await snap('welcome');
    for(let n=0;n<4;n++)await click('#wcNext');
    await snap('setup',true);
    await click('#app details summary');await p.fill('#mem','Alex, Sam, Kai, Morgan');
    await click('#app [data-a=go]');
    await p.waitForSelector('#quickAddBtn');
    await snap('empty',true);
    await click('#quickAddBtn');await snap('capture');
    await click('#dlg [data-a=type]');await p.fill('#nm','Milk');await p.fill('#qty','2');
    await snap('manual');await click('#dlg [data-a=add]');
    await p.waitForFunction(()=>S.items.length===1);
    report.trials.manual=await p.evaluate(()=>S.items[0]);
    await p.reload();await p.waitForFunction(()=>typeof S!=='undefined'&&S.items?.length===1);
    report.trials.countAfterReload=await p.evaluate(()=>S.items.length);
    await p.evaluate(async()=>{
      S.cfg.autoPhotos=false;await saveCfg();
      S.household.locations.push({id:'down',kind:'freezer',name:'Downstairs freezer'},
        {id:'drawer',parent:'down',name:'Bottom drawer',kind:'freezer'},{id:'garage',name:'Garage fridge',kind:'fridge'});
      S.household.stores=[{id:'s1',name:'ShopRite'},{id:'s2',name:'Costco'}];await saveHousehold();
      const rows=[
        ['Spinach','produce-leafy','fridge',1],['Spinach','produce-leafy','garage',4],
        ['Eggs','eggs','fridge',12],['Bell pepper','produce-hardy','fridge',5],
        ['Cheddar cheese','dairy-cheese-hard','fridge',15],['Chicken breast','poultry-raw','fridge',2,2],
        ['Ground beef','meat-raw','drawer',56,2],['Greek yogurt','dairy-yogurt','fridge',-1,2],
        ['Parmesan','dairy-cheese-hard','fridge',26],['Pasta','dry-pasta-rice','pantry',90,3],
        ['Bananas','produce-banana','pantry',2,4],['Broccoli','produce-hardy','fridge',4],
        ['Black beans','canned','pantry',250,4],['Frozen peas','frozen-veg','freezer',90],
        ['Strawberries','produce-berry','garage',1],['Olive oil','oil-vinegar','pantry',110],
        ['Tortillas','tortilla','pantry',15],['Soy sauce','condiment','fridge',60],
        ['Oats','cereal','pantry',90],['Bread','bread','freezer',30],['Tuna','canned','pantry',300,4],
        ['Avocado','produce-avocado','pantry',3],['Lime','produce-citrus','fridge',7],
        ['Sweet potatoes','produce-root','pantry',14,3],['Marinara sauce','jarred-sauce','fridge',5],
        ['Salmon','fish-raw','down',44],['Carrots','produce-root','garage',7],
        ['Coffee','coffee-tea','pantry',80],['Raspberries','produce-berry','fridge',2],
        ['Plain yogurt','dairy-yogurt','garage',10],['Cream','dairy-milk','fridge',4]
      ];
      for(const [name,cat,loc,d,qty=1] of rows)await addItem({name,cat,loc,expires:today()+d*DAY,qty,low:name==='Eggs'?1:null});
      for(const name of ['Milk','Ground beef','Apples','Oats','Coffee','Carrots','Tomatoes'])await addToList(name,'','s1');
      await addToList('Paper towels','','s2');await addToList('Dish soap');
      await planMeal(dayKey(new Date(today())),{name:'Spinach & Pepper Omelet'});
      await saveRec({...localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet'),id:'saved-omelet'});
      S.view='home';render();
    });
    report.trials.kitchen=await p.evaluate(()=>{
      const r=localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet');
      const initial=S.household.allergies;
      S.household.allergies=['milk'];const milkFilter=localRecipeFeed().some(o=>o.id===r.id);S.household.allergies=initial;
      return {items:S.items.length,egg:S.items.find(i=>i.name==='Eggs'),beef:S.items.find(i=>i.name==='Ground beef'),stock:stockState('Ground beef'),recipe:r.availability,milkFilterStillShowsOmelet:milkFilter};
    });
    await snap('today',true);await tab(1);await snap('inventory',true);
    await click('[data-a=check]');await snap('check',true);
    await p.selectOption('#check-loc','down');await snap('filtered');
    await close();await click('.inventory-heading button');await snap('map');
    await tab(1);await click('[data-a=catalog]');await snap('catalog');
    await click('#searchBtn');await p.fill('#gq','ground beef');await snap('search',true);
    await click('#gres [data-a=more]');await snap('item');
    await click('#dlg [data-a=move]');await snap('move');await click('#dlg [data-l=freezer]');
    await p.waitForFunction(()=>S.items.find(i=>i.name==='Ground beef').loc==='freezer');
    await p.getByRole('button',{name:'UNDO',exact:true}).click();
    await p.waitForFunction(()=>S.items.find(i=>i.name==='Ground beef').loc==='drawer');
    report.trials.move='Moved and undid';
    await p.fill('#gq','Eggs');await click('#gres [data-a=minus]');await snap('confirm');await click('#cdlg [data-a=n]');
    await tab(2);await snap('cook',true);
    await click('[data-t=saved]');await snap('saved');await click('[data-t=suggested]');
    await p.evaluate(()=>showRecipeDetail(localRecipeFeed().find(r=>r.id==='stocked:veggie-omelet')));
    await snap('omelet',true);await click('#dlg [data-a=start]');await snap('steps');
    for(let n=0;n<3;n++)await click('#dlg [data-a=next]');
    await snap('deduct');
    report.trials.deduct=await p.locator('#dlg input:checked').count();
    await p.locator('#dlg input[type=checkbox]').first().check();
    await click('#dlg [data-a=go]');await p.waitForFunction(()=>!document.querySelector('#dlg').open);
    report.trials.afterCooking=await p.evaluate(()=>S.items.filter(i=>i.deleted).map(i=>[i.name,i.loc]));
    report.trials.spinachLevels=await p.evaluate(()=>S.items.filter(i=>i.name==='Spinach').map(i=>i.level));
    await p.getByRole('button',{name:'UNDO',exact:true}).click();await p.waitForFunction(()=>S.items.every(i=>!i.deleted));
    await tab(3);await snap('shop',true);
    await click('.seg button:last-child');await snap('aisles');await click('.seg button:first-child');
    await click('.srow .cbx');await click('[data-a=review-cart]');await snap('purchase');await click('#dlg [data-a=c]');
    await click('#profileBtn');await snap('profile');
    await click('[data-a=settings]');await snap('settings',true);
    for(const v of ['inv','soon','calendar','plan','insights','scan']){await view(v);await snap(v)}
    await view('calendar');
    report.trials.calendar=await p.evaluate(()=>({screen:screen.width,width:innerWidth,grid:document.querySelector('.cal').clientWidth,
      right:document.querySelector('.cal .cd:nth-child(7)').getBoundingClientRect().right,
      offscreen:[...document.querySelectorAll('.cc .dn')].filter(el=>el.getBoundingClientRect().right>screen.width).map(el=>el.textContent)}));
    await p.evaluate(()=>{S.mapLoc='down';S.mapZone='drawer'});await view('map');await snap('drawer');
    await view('home');
    await p.evaluate(()=>reviewReceipt([{name:'Milk',count:2,cat:'dairy-milk'},{name:'Apples',count:4,cat:'produce-hardy'}]));await snap('receipt');await close();
    await p.evaluate(()=>importRecipeSheet());await snap('import');await close();
    await p.evaluate(()=>manualRecipeSheet());await snap('newrecipe');await close();
    // Simulate one recognition result. Only test the intent handed to the review, never an AI service.
    await click('#quickAddBtn');await click('#dlg [data-a=used]');await tab(0);
    await p.evaluate(()=>{window.originalVision=visionMatch;visionMatch=async(_,__,mode)=>{
      window.seenMode=mode;return [{name:'Eggs',cat:'eggs',count:1,id:S.items.find(x=>x.name==='Eggs').id}]}});
    await click('#quickAddBtn');
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),click('#dlg [data-a=photo]')]);
    await picker.setFiles(path.join(root,'apple-touch-icon.png'));
    await p.waitForSelector('#dlg .revrow');await snap('photo-intent');
    report.trials.photoAfterUsed=await p.evaluate(()=>{visionMatch=window.originalVision;return window.seenMode});
    await close();
    await view('shop');await p.evaluate(()=>{window.scrollTo(0,415)});await snap('shop-list');
    for(const width of [320,430]){
      await p.setViewportSize({width,height:width===320?640:932});
      for(const v of ['home','pantry','cook','shop']){await view(v);await snap(v+width)}
    }
    await p.setViewportSize({width:390,height:844});
    await p.evaluate(()=>{S.cfg.theme='dark';applyTheme()});await view('pantry');await snap('dark');
    // Date grid must fit even when there are blank days at the start of a month.
    report.trials.months=await p.evaluate(()=>Array.from({length:12},(_,month)=>{
      S.calMonth=new Date(2026,month,1).getTime();S.view='calendar';render();
      const grid=document.querySelector('.cal');
      return [month+1,grid.clientWidth,grid.scrollWidth];
    }));
    for(const v of ['guide','account','kitchens']){await p.goto(base+v+'.html');await snap(v)}
    if(report.errors.length)throw new Error('Uncaught page errors. Inspect observations.json.');
  }finally{save();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
