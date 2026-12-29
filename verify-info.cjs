const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
const base=process.env.SITE||require('node:url').pathToFileURL(path.resolve('docs')+'/').href
const browser=await chromium.launch(process.env.CI?{}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
let p=await browser.newPage({viewport:{width:360,height:780}})
if(process.env.SITE)await p.route(/^https?:\/\//,route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort())
await p.goto(base+"index.html")
let links=await p.locator('header option').evaluateAll(els=>els.map(e=>e.value))
assert.equal(links.length,20)
for(let link of links){
await p.goto(new URL(link,base).href)
let lang=await p.locator('html').getAttribute('lang')
let entries=await p.locator('footer .languages').nth(1).locator('a').evaluateAll(els=>els.map(e=>e.href))
assert.equal(entries.length,3)
for(let url of entries){
await p.goto(url)
assert.equal(await p.locator('html').getAttribute('lang'),lang)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),link)
if(url.includes('#'))assert.equal(await p.locator(url.slice(url.indexOf('#'))).count(),1)
}
console.log(lang,entries.length)
}
}finally{await browser.close()}
})()