const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),{PDFDocument}=require('pdf-lib')
;(async()=>{
let remote=process.env.SITE,base=remote||require('url').pathToFileURL(require('path').resolve('docs')+'/').href
let browser=await chromium.launch(process.env.CI?{}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
let p=await browser.newPage({viewport:{width:360,height:800}})
p.on('console',m=>{if(m.type()=='error')console.error(m.text())});p.on('pageerror',e=>console.log(e))
await p.goto(base+'index.html')
let links=await p.locator('header option').evaluateAll(els=>els.map(e=>e.value))
assert.equal(links.length,10)
for(let link of links){
await p.goto(base+link)
assert.equal(await p.locator('.grid a').count(),12)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),link)
}
await p.goto(base+'index.html')
await p.fill('#q','merge');assert.equal(await p.locator('.grid a:visible').count(),1)
await p.setViewportSize({width:1240,height:900});await p.fill('#q','')
if(!remote)await p.screenshot({path:'screen.png'})
let png=await p.screenshot(),pdf=await PDFDocument.create();pdf.addPage().drawText('Test PocketBench');pdf.addPage().drawImage(await pdf.embedPng(png),{width:400,height:300})
const file={name:'x.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())},img={name:'test.png',mimeType:'image/png',buffer:png}
for(let slug of await p.locator('.grid a').evaluateAll(els=>els.map(e=>e.href))){
console.log(slug);await p.goto(slug);let i=await p.evaluate(()=>i)
if(i==9)await p.setInputFiles('#files',file)
if(i==7)await p.setInputFiles('#files',{name:'round.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:global.round})
if(i<=6)await p.setInputFiles('#files',i==5?[file,file]:i==6?file:i==4?[img,img]:img)
if(i==0)await p.fill('#target','50')
if(i==1)await p.fill('#w','300')
if(i==6)await p.fill('#pages','2')
if([8,20].includes(i))await p.fill('#txt','Hello world')
if(i==16)await p.fill('#a','20')
if(i==17){await p.fill('#a','2026-12-01');await p.fill('#b','2026-12-13')}
await p.click('form button')
await p.waitForFunction(()=>!document.querySelector('form').inert)
let result=await p.innerText('#result')
console.log(result)
if([8,16,17].includes(i))assert(result.includes(({8:'Words 2',16:'10.00',17:'12'})[i]))
else{assert.equal(await p.locator('.download').count(),1)
if(i==9||i==7){
let bytes=Buffer.from(await p.evaluate(async()=>Array.from(new Uint8Array(await (await fetch(document.querySelector('.download').href)).arrayBuffer()))))
if(i==9){global.round=bytes;let z=await require('jszip').loadAsync(bytes);assert((await z.file('word/document.xml').async('string')).includes('Test PocketBench'));assert(z.file('word/media/p2.jpg'))}
else{let doc=await PDFDocument.load(bytes);assert(doc.getPageCount()>=2);assert(bytes.length>10000)}
}
if(i==0)assert(parseInt(result.split(' · ').at(-1))<=50)
if([4,5,6].includes(i))assert(result.includes('Pages · '+({4:2,5:4,6:1})[i]))}
}
}finally{await browser.close()}
})()
