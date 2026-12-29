const {chromium}=require('playwright'),assert=require('node:assert/strict'),{PDFDocument}=require('pdf-lib')
;(async()=>{
const base=process.env.SITE||require('node:url').pathToFileURL(require('node:path').resolve('docs')+'/').href
const browser=await chromium.launch(process.env.CI?{}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
const p=await browser.newPage({viewport:{width:360,height:800}})
const submit=async()=>{
await p.locator('form button').click()
await p.waitForFunction(()=>!document.querySelector('form').inert)
return p.locator('#result').innerText()
}
if(process.env.SITE)await p.route(/^https?:\/\//,route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort())
await p.goto(base+'split-bill.html')
for(const [sum,people,expected] of [['10','3','1 × 3.34 + 2 × 3.33'],['0.01','4','1 × 0.01 + 3 × 0.00'],['100','4','25.00 / 1']]){
await p.fill('#a',sum);await p.fill('#b',people);assert((await submit()).endsWith(expected))}
let pdf=await PDFDocument.create()
for(const w of [100,200,300])pdf.addPage([w,400])
const file={name:'input.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())}
for(const [path,pages,widths] of [['ar-extract-pdf-pages','٣،١–٢',[300,100,200]],['hi-delete-pdf-pages','२',[100,300]],['bn-rotate-pdf','১-২',[100,200,300]],['zh-extract-pdf-pages','２，１',[200,100]]]){
await p.goto(base+path+'.html');await p.setInputFiles('#files',file);await p.fill('#pages',pages);await submit()
let bytes=await p.evaluate(async()=>Array.from(new Uint8Array(await (await fetch(document.querySelector('.download').href)).arrayBuffer())))
const doc=await PDFDocument.load(Uint8Array.from(bytes))
assert.deepEqual(doc.getPages().map(page=>page.getWidth()),widths)
if(path.includes('rotate'))assert.deepEqual(doc.getPages().map(page=>page.getRotation().angle),[90,90,0])
await p.fill('#pages','0');await submit();assert.equal(await p.locator('.download').count(),0)
}
await p.goto(base+'mean-median.html')
for(const value of ['١،٢،٦،','১,২,৬','１，２，６','๑ ๒ ๖','१ २ ६','௧ ௨ ௬','۱ ۲ ۶']){
await p.fill('#txt',value);assert((await submit()).endsWith('3 · 2'),value)}
await p.fill('#txt',', , ');assert.equal(await submit(),await p.evaluate(()=>t[40]))
console.log('All 19 remainder, page selection and numeric input cases passed')
}finally{await browser.close()}
})()