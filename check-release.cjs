const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const origin='https://pocketbench-tools.pages.dev'
;(async()=>{
const files=fs.readdirSync('cloud-dist').filter(f=>f.endsWith('.html'))
const links=new Set(files.map(f=>f==='index.html'?'/':'/'+f.slice(0,-5)))
for(const f of files){
 const s=fs.readFileSync('cloud-dist/'+f,'utf8')
 for(const [,href] of s.matchAll(/(?:href|value)="(\/[^"#?]*)/g))assert(links.has(href)||fs.existsSync('cloud-dist'+href),f+' '+href)
 assert(!/shuffle-lines|reverse-lines|word-frequency|escape-html|url-slug/.test(s))
}
const tools=files.filter(f=>/(^|-)(age-calculator|resize-signature|compress-video|compress-pdf|pdf-to-jpg)\.html$/.test(f))
assert.equal(tools.length,100)
const browser=await chromium.launch(process.env.CI?{}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
 const p=await browser.newPage({viewport:{width:360,height:760},serviceWorkers:'block'})
 await p.route('**/*',route=>{
  const u=new URL(route.request().url())
  if(u.origin!==origin)return route.abort()
  const f='cloud-dist'+u.pathname
  return route.fulfill({path:fs.existsSync(f)?f:f+'.html'})
 })
 for(const f of tools){
  await p.goto(origin+'/'+f.slice(0,-5))
  assert.equal(await p.locator('form button').count(),1,f)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),f)
 }
 console.log('Internal routes checked. 100 localized mobile tool layouts passed.')
}finally{await browser.close()}
})()