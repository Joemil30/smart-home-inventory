// Offline test entry point. Run from any directory. Requires Node, Chrome,
// Playwright and (for the upgrade drill) the existing stocked-v66 Git tag.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const cwd=path.resolve(__dirname,'..');
const env={...process.env};
delete env.STOCKED_CASE; // The review command always tests the complete fixture.
const read=f=>fs.readFileSync(path.resolve(cwd,f),'utf8');
const run=(entry,...args)=>execFileSync(process.execPath,[path.join('test',entry),...args],{cwd,env,stdio:'inherit'});
const preview='local-review/everyday/Stocked-Everyday.html';
const hash=()=>createHash('sha256').update(read(preview)).digest('hex');
const rules=read('AGENTS.md');
assert.equal(rules.split('<!-- stocked-review:begin -->').length,2,'Missing or repeated review instructions');
assert.equal(rules.split('<!-- stocked-review:end -->').length,2);
const role=read('.codex/agents/stocked_reviewer.toml');
assert.match(role,/^name = "stocked_reviewer"/m);
assert.ok(!/^(model|model_reasoning_effort)\s*=/m.test(role),'Inherit project settings');
assert.ok(read('docs/stocked/product.md').includes('Inventory comes first'));
run('syntax-check.js');
run('everyday-preview.cjs');
const before=hash();
console.log('Review only the synthetic build',path.resolve(cwd,preview),'\nSHA256',before);
if(process.argv.includes('--preview'))process.exit(0);
const moduleName=env.PLAYWRIGHT_MODULE||'playwright';
try{env.PLAYWRIGHT_MODULE=require.resolve(moduleName)}
catch{
  const modules=path.join(os.homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules');
  env.PLAYWRIGHT_MODULE=require.resolve(moduleName,{paths:[modules]});
}
if(!env.CHROME_PATH&&process.platform==='win32'){
  const chrome=path.join(env.ProgramFiles||'C:/Program Files','Google','Chrome','Application','chrome.exe');
  if(fs.existsSync(chrome))env.CHROME_PATH=chrome;
}
run('review3-test.js');
run('everyday-test.js');
run('shelf-test.js');
run('checkout-test.js');
run('checkout-test.js',preview);
assert.equal(hash(),before,'Preview changed during tests. Run again with a stable build.');
console.log('Automated review passed. Independently exercise the same build and record the reviewer path and remaining risks.');
