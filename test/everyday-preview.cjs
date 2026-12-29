// Generate one offline review document. Product artwork stays outside Git.
// Never read a backup, a browser profile or a personal demo.
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const kitchen=require('./everyday-fixture.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'local-review/everyday');
const pictures=path.join(root,'local-review/costco-demo/pictures');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
const photos=Array.from({length:16},(_,i)=>{
  const file=path.join(pictures,i+'.jpg');
  if(!fs.existsSync(file))return null;
  const bytes=fs.readFileSync(file);
  const type={255:'jpeg',137:'png',82:'webp',0:'avif'}[bytes[0]];
  if(!type)throw Error('Unknown picture type');
  return 'data:image/'+type+';base64,'+bytes.toString('base64');
});
execFileSync(process.execPath,[path.join(__dirname,'preview.cjs')],{cwd:root});
let html=read('local-review/v64/Stocked-personal.html');
const change=(from,to)=>{
  if(!html.includes(from))throw Error('Review template changed at '+from);
  html=html.replace(from,()=>to);
};
change('<head>','<head><meta name="stocked-sample" content="everyday-3">');
change('stocked-local-v64-personal','stocked-everyday-review-3');
change('Stocked · My kitchen · v64','Stocked · Everyday 3 demo');
html=html.replace(/<div style="[^"]+">My kitchen · Local preview v64<\/div>/,'');
change('</head>','<style>header #title:after{content:"Offline demo";display:block;color:var(--cold);font:600 11px system-ui;letter-spacing:.02em}header #title .shop-destination{min-height:36px}</style></head>');
change('connect-src data: blob:; img-src data: blob:',"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' blob:; img-src data: blob:; media-src blob:; connect-src data: blob:; form-action 'none'; base-uri 'none'; frame-src 'self' about:");
const art=JSON.parse(html.match(/<script id="stocked-recipe-art" type="application\/json">([^<]+)<\/script>/)[1]);
const guide=read('guide.html').replace(/<a .*?<\/a>/g,'')
  .replace('./assets/recipes/chicken-spinach-pasta.webp',()=>art['assets/recipes/chicken-spinach-pasta.webp']);
html=html.replaceAll(/href="(?:\.\/)?guide\.html"/g,'href="#family-guide"');
change('(async function boot() {',`${kitchen.toString()}
document.addEventListener('click',e=>{
  if(!e.target.closest('a[href="#family-guide"]'))return;
  e.preventDefault();
  const dlg=document.getElementById('dlg');
  dlg.innerHTML='<iframe style="width:100%;height:70vh;border:none" title="Family guide"></iframe><button class="btn ghost">Close guide</button>';
  dlg.querySelector('iframe').srcdoc=${JSON.stringify(guide).replace(/</g,'\\u003c')};
  dlg.querySelector('button').onclick=()=>dlg.close();
  dlg.showModal();
});
(async function boot() {`);
change('  // Ask the browser NOT',`  await everydayKitchen(${JSON.stringify(photos)});
  S.view='shop';
  // Ask the browser NOT`);
html=html.replace(/  \/\* After the first render, so the app is already usable[\s\S]*?\n\}\)\(\);/,'})();');
if(!html.includes("indexedDB.open('stocked-everyday-review-3'")||
   /data-cloud-script><\/script>|SYNC\.start\(\)|indexedDB\.open\('coldroom'|<script src=/.test(html))throw Error('Unexpected database or network bootstrap');
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'Stocked-Everyday.html'),html);
console.log('Built offline Everyday demo with '+photos.filter(Boolean).length+' local product photos.');
