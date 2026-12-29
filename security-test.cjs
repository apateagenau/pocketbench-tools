const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const origin='https://pocketbench-tools.pages.dev'
const headers=fs.readFileSync('cloud-dist/_headers','utf8')
for(const rule of ['Strict-Transport-Security: max-age=31536000',"frame-ancestors 'none'","base-uri 'none'","form-action 'none'",'X-Frame-Options: DENY','X-Content-Type-Options: nosniff','! Access-Control-Allow-Origin'])assert(headers.includes(rule),rule)
assert(headers.split('\n').every(line=>line.length<=2000))
const files=fs.readdirSync('cloud-dist').filter(f=>f.endsWith('.html')&&f!=='404.html'&&!f.startsWith('google'))
assert.equal(files.length,1042)
let count=0
for(const f of files){
 const s=fs.readFileSync('cloud-dist/'+f,'utf8')
 const policy=s.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1]
 assert(policy?.includes("default-src 'none'"),f)
 assert(!policy.includes('unsafe-eval'))
 assert(!policy.match(/script-src [^;]*unsafe-inline/))
 assert(!/\son\w+\s*=/i.test(s),f)
 for(const m of s.matchAll(/<script>(.*?)<\/script>/gs)){
  const digest=require('crypto').createHash('sha256').update(m[1]).digest('base64')
  assert(policy.includes("'sha256-"+digest+"'"),f)
 }
 if(s.includes('id="save-hint"'))count++
}
assert.equal(count,1020)
;(async()=>{
 const browser=await chromium.launch(process.env.CI?{}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
 try{
  const p=await browser.newPage({viewport:{width:360,height:780},serviceWorkers:'block'})
  await require('./release-fixture.cjs')(p)
  const violations=[]
  p.on('console',m=>{if(/violates|blocked by Content Security Policy/i.test(m.text()))violations.push(m.text())})
  await p.goto(origin+'/')
  const expected=await p.evaluate(()=>{
   const labels=document.querySelector('#save-hint').dataset.labels.split('|')
   return [['Chrome','Win32',0],['Safari','MacIntel',0],['iPhone Safari','iPhone',5],['Safari','MacIntel',5],['Android Chrome','Linux',3],['Android EdgA','Linux',4],['Android Firefox','Linux',3],['iPhone CriOS','iPhone',5]].map(args=>saveHint(...args,labels))
  })
  assert.deepEqual(expected,['Ctrl + D','⌘ D','Share → Add Bookmark','Share → Add Bookmark','⋮ → ☆ Add Bookmark','Menu → Favorites','Menu → Add Bookmark','⋯ → Add Bookmark'])
  const readHint=()=>p.locator('#save-hint bdi').innerText()
  assert.equal(await readHint(),'Menu → Add Bookmark')
  await p.setViewportSize({width:1080,height:720})
  await p.waitForFunction(()=>document.querySelector('#save-hint bdi').textContent==='Ctrl + D')
  await p.setViewportSize({width:375,height:820})
  await p.waitForFunction(()=>document.querySelector('#save-hint bdi').textContent==='Menu → Add Bookmark')
  for(const [ua,expectedHint,width] of [
   ['Mozilla/5.0 (iPhone) Version/18.0 Mobile Safari/604.1','Share → Add Bookmark',390],
   ['Mozilla/5.0 (Linux; Android 14) Chrome/136 Mobile Safari/537.36','⋮ → ☆ Add Bookmark',840],
   ['Mozilla/5.0 (Windows NT 10.0) Chrome/136 Safari/537.36','Menu → Add Bookmark',900]
  ]){
   const device=await browser.newPage({userAgent:ua,hasTouch:true,isMobile:true,viewport:{width,height:800},serviceWorkers:'block'})
   await require('./release-fixture.cjs')(device)
   await device.goto(origin+'/compress-image')
   assert.equal(await device.locator('#save-hint bdi').innerText(),expectedHint)
   if(process.env.VISUAL_CHECK&&width===390)await device.screenshot({path:'../phone-hint.png',clip:{x:0,y:0,width:390,height:150}})
   await device.close()
  }
  await p.selectOption('header select','/ar-index')
  await p.waitForURL(origin+'/ar-index')
  const links=await p.locator('header option').evaluateAll(es=>es.map(e=>e.value))
  assert.equal(links.length,20)
  for(const link of links){
   await p.goto(origin+link)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#save-hint bdi').textContent.length>0&&!/Ctrl|⌘/.test(document.querySelector('#save-hint bdi').textContent)),link)
  }
  await p.setViewportSize({width:1100,height:720})
  await p.goto(origin+'/word-to-pdf')
  assert.equal(await p.locator('script[src*="adsbygoogle.js"]').count(),1)
  if(process.env.VISUAL_CHECK)await p.screenshot({path:'../hint-check.png',clip:{x:0,y:0,width:1100,height:190}})
  assert.deepEqual(violations,[])
  console.log('1042 page policies, 1020 hints, 8 platform combinations, 20 mobile layouts, language switch and ad bootstrap passed.')
 }finally{await browser.close()}
})()