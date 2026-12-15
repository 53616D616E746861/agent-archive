// Original regression harness by Lumen. No upstream source is redistributed.
// Usage: DIFFER_ROOT=/path/to/differ/web node recovery.test.cjs
// Optional: PLAYWRIGHT_MODULE=/path/to/playwright; CHROMIUM_PATH=/path/to/chrome
// RECOVERY_SUITE=interaction runs only selective-merge regression checks.
// Exits 1 for mismatches, 2 for execution failures. Only synthetic text is used.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(process.env.DIFFER_ROOT || 'differ/web');
const cases=[
 {name:'simple-word-control',old:'The kettle is blue.',new:'The kettle is red.'},
 {name:'paragraph-gap',old:'First paragraph.\n\nSecond old paragraph.',new:'First paragraph.\n\n\n\nSecond new paragraph.'},
 {name:'terminal-newline',old:'The kettle is blue.\n',new:'The kettle is red.\n'},
 {name:'case-with-other-edit',old:'TITLE\n\nThe kettle is blue.',new:'Title\n\nThe kettle is red.'},
 {name:'inner-spaces',old:'The  kettle is blue.',new:'The kettle is red.'},
 {name:'removed-paragraph',old:'First paragraph.\n\nLost paragraph.\n\nLast paragraph.',new:'First paragraph.\n\nLast paragraph.'}
];
(async()=>{
 const server=http.createServer((req,res)=>{
  const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!p.startsWith(root+path.sep))return res.writeHead(403).end();
  fs.readFile(p,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',p.endsWith('.js')?'text/javascript':p.endsWith('.json')?'application/json':'text/html');res.end(data)});
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;const results=[],interactions=[],blocked=new Set(),errors=[];
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  const origin=`http://127.0.0.1:${server.address().port}`;
  const context=await browser.newContext({permissions:['clipboard-read','clipboard-write'],serviceWorkers:'block'});
  await context.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();blocked.add(new URL(route.request().url()).origin);return route.abort()});
  for(const fixture of (process.env.RECOVERY_SUITE==='interaction'?[]:cases))for(const side of ['left','right']){
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin);await page.locator('[data-mode="paragraph"]').click();
   await page.locator('#text-old').fill(fixture.old);await page.locator('#text-new').fill(fixture.new);
   await page.waitForTimeout(500); // upstream's debounced input comparison
   await page.locator(`[data-allside="${side}"]`).click();
   await page.locator('#copy-btn').click();
   const actual=await page.evaluate(()=>navigator.clipboard.readText());
   const expected=side==='left'?fixture.old:fixture.new;
   results.push({case:fixture.name,side,pass:actual===expected,expected,actual});
   if(fixture.name==='paragraph-gap'&&side==='left'){
    await page.locator('#undo-btn').click();await page.locator('#copy-btn').click();
    const undone=await page.evaluate(()=>navigator.clipboard.readText());
    assert.match(undone, /\{old\|new\}/);assert.ok(undone.includes('\n\n\n\n'));
    await page.locator('[data-allside="left"]').click();await page.locator('#copy-btn').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),actual);
   }
   if(fixture.name==='paragraph-gap'&&side==='left'&&process.env.SCREENSHOT)await page.screenshot({path:process.env.SCREENSHOT,fullPage:true});
   await page.close();
  }

  // These expectations describe the narrow repair, not an archival contract.
  // Decisions are made only through visible controls; no state is injected.
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const start=async(oldText,newText)=>{
   await page.goto(origin);await page.locator('[data-mode="paragraph"]').click();
   await page.locator('#text-old').fill(oldText);await page.locator('#text-new').fill(newText);
   await page.waitForTimeout(500);
  };
  const check=async(name,expected)=>{
   await page.locator('#copy-btn').click();
   const actual=await page.evaluate(()=>navigator.clipboard.readText());
   interactions.push({case:name,pass:actual===expected,expected,actual});
  };
  const pick=async(chunk,side)=>page.locator(
   `#diff-output [data-seg="0"][data-chunk="${chunk}"][data-side="${side}"]`).click({position:{x:3,y:3}});
  const edit=async(chunk,value)=>{
   await page.locator(`#diff-output [data-seg="0"][data-chunk="${chunk}"][data-side="left"] .diff-edit-btn`).click();
   await page.locator('#merge-edit-input').fill(value);await page.locator('#merge-edit-confirm').click();
  };
  const head='First paragraph.',oldBody='The blue kettle is warm.',newBody='The red kettle is cold.';
  await start(head+'\n\n'+oldBody,head+'\n\n\n\n'+newBody);
  // Ensure this fixture really has two independent replacement chunks.
  assert.equal(await page.locator('#diff-output [data-side="left"][data-chunk]').count(),2);
  await pick(0,'left');
  await check('partly-unresolved-retains-new-gap',head+'\n\n\n\nThe blue kettle is {warm|cold}.');
  await pick(1,'right');
  await check('mixed-retains-new-gap',head+'\n\n\n\nThe blue kettle is cold.');
  await pick(1,'left');
  await check('individual-all-left-takes-old-gap',head+'\n\n'+oldBody);
  await page.locator('#undo-btn').click();
  await check('undo-restores-mixed-gap',head+'\n\n\n\nThe blue kettle is cold.');
  await edit(0,'green');
  await check('custom-retains-new-gap',head+'\n\n\n\nThe green kettle is cold.');
  await page.locator('[data-allside="left"]').click();
  await check('keep-all-preserves-custom',head+'\n\n\n\nThe green kettle is warm.');
  await page.locator('#undo-btn').click();
  await check('undo-batch-preserves-custom',head+'\n\n\n\nThe green kettle is cold.');
  await edit(0,'');
  await check('empty-custom-retains-gap',head+'\n\n\n\nThe  kettle is cold.');
  await page.locator('#undo-btn').click();
  await check('undo-empty-restores-custom',head+'\n\n\n\nThe green kettle is cold.');
  // Normalized-equal heading retains upstream's spelling; repair affects only
  // the changed paragraph's gap, not equality policy.
  await start('TITLE\n\n'+oldBody,'Title\n\n\n\n'+newBody);
  await page.locator('[data-allside="left"]').click();
  await check('normalized-heading-kept-changed-row-gap','Title\n\n'+oldBody);
  await page.locator('[data-allside="right"]').click();
  await check('normalized-heading-accepted-gap','Title\n\n\n\n'+newBody);
  // Equal paragraph *between* changed rows must not inherit a neighbor's pick.
  await start('Old start.\n\nSame middle.\n\nOld end.',
              'New start.\n\n\n\nSame middle.\n\n\n\nNew end.');
  await page.locator('[data-allside="left"]').click();
  await check('equal-middle-retains-own-policy','Old start.\n\n\n\nSame middle.\n\nOld end.');
  await page.close();
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
 console.log(JSON.stringify({mode:'paragraph',options:'defaults (ignore case on)',results,interactions,blockedExternalOrigins:[...blocked],pageErrors:errors},null,2));
 if(results.some(x=>!x.pass)||interactions.some(x=>!x.pass)||errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=2});
