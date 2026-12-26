// Build isolated portable review copies without a server, account or real records.
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const out=path.join(root,'local-review','v64');
fs.mkdirSync(out,{recursive:true});
async function sampleKitchen() {
  if (await DB.get('meta','household') || (await DB.all('items')).length) return;
  const locations = ['Fridge','Freezer','Pantry','Basement fridge','Basement freezer','Basement pantry']
    .map((name,k)=>({id:['fridge','freezer','pantry','down','cold','dry'][k],name,kind:name.split(' ').pop().toLowerCase()}));
  locations.push({id:'drawer',kind:'freezer',name:'Bottom drawer',parent:'cold'});
  S.household={id:'household',locations,people:4,members:[{name:'Alex',emoji:'A'}],
    stores:[{id:'shop',name:'ShopRite'},{id:'club',name:'Costco'},{id:'bjs',name:'BJ’s'}],
    allergies:[],dislikes:[],staples:[],aisleOrder:{}};
  S.cfg = {autoPhotos:false,theme:'light',pantryView:'list',shopView:'list'};
  S.who=S.household.members[0];
  await saveHousehold(); await saveCfg();
  for(const [name,cat,loc,days,qty=1] of [
    ['Milk','dairy-milk','down',4],['Spinach','produce-leafy','fridge',1],
    ['Chicken breast','poultry-raw','fridge',2,2],['Strawberries','produce-berry','down',1],
    ['Ground beef','meat-raw','drawer',45,2],['Parmesan','dairy-cheese-hard','fridge',15],
    ['Eggs','eggs','fridge',8],['Cheddar cheese','dairy-cheese-hard','fridge',12],
    ['Bell pepper','produce-hardy','fridge',5],['Butter','dairy-butter','fridge',14],
    ['Greek yogurt','dairy-yogurt','down',-1],['Pasta','dry-pasta-rice','pantry',90,3],
    ['Garlic','produce-root','pantry',14],['Cream','dairy-milk','fridge',5],
    ['Blueberries','frozen-veg','freezer',60],['Marinara sauce','jarred-sauce','dry',180,2],
    ['Olive oil','oil-vinegar','pantry',70],['Rice','dry-pasta-rice','dry',90,2]
  ]) await addItem({name,cat,loc,qty,expires:today()+days*DAY});
  for (const name of ['Milk','Ground beef','Apples','Marinara sauce','Lemons','Eggs','Bread']) await addToList(name,'','shop');
  await addToList('Paper towels','','club'); await addToList('Coffee','','bjs');
}



const art={};
for(const f of fs.readdirSync(path.join(root,'assets/recipes')).filter(f=>f.endsWith('.webp'))){
  const id='assets/recipes/'+f;
  art[id]='data:image/webp;base64,'+fs.readFileSync(path.join(root,id)).toString('base64');
}
for(const demo of [true,false]){
  const title=demo?'Sample kitchen':'My kitchen';
  const id=demo?'sample':'personal';
  const content=read('index.html')
    .replace('<title>Stocked</title>','<title>Stocked · '+title+' · v64</title>')
    .replace(/<link rel="(manifest|apple-touch-icon)"[^>]+>/g,'')
    .replace(/<script src="[^"]+" data-cloud-script><\/script>/g,'')
    .replace('<link rel="stylesheet" href="assets/household.css">',()=>'<style>'+read('assets/household.css')+'</style>')
    .replace("indexedDB.open('coldroom'", "indexedDB.open('stocked-local-v64-"+id+"'")
    .replace('  registerSW();','')
    .replace('bar.appendChild(sh);',()=> (demo ? `bar.appendChild(sh);
    const sample=el('<button class="btn ghost sm" data-a="sample-receipt">Try a sample receipt</button>');
    sample.onclick=()=>reviewReceipt([{name:'Bread',count:1,cat:'bread'},{name:'Apples',count:4,cat:'produce-hardy'}]);
    bar.appendChild(sample);` : 'bar.appendChild(sh);'))
    .replace('<body>',()=>'<body><script id="stocked-recipe-art" type="application/json">'+JSON.stringify(art)+'</script><div style="font:600 12px system-ui;text-align:center;padding:7px;background:#355e46;color:white">'+title+' · Local preview v64</div>')
    .replace('(async function boot() {',()=> (demo ? sampleKitchen.toString()+'\n':'')+'(async function boot() {')
    .replace('// Ask the browser NOT', (demo?'await sampleKitchen();\n':'')+'// Ask the browser NOT')
    .replace("const shell = await fetch('index.html',", "if(location.protocol === 'file:') throw Error('Choose JSON export for a local preview.');\n  const shell = await fetch('index.html',")
    .replace('app.appendChild(snap);','')
    .replace('One self-contained <b class="code">.html</b> file:', 'For this preview use JSON. In the hosted app, the complete backup is a self-contained <b class="code">.html</b> file.')
    .replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="connect-src data: blob:; img-src data: blob:">');
  fs.writeFileSync(path.join(out,'Stocked-'+id+'.html'),content);
}
fs.copyFileSync(path.join(root,'guide.html'),path.join(out,'guide.html'));
console.log('Built two review copies in local-review/v64.');
