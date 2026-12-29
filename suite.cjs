const validate=require('./assert-results.cjs')
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),{PDFDocument}=require('pdf-lib')
;(async()=>{
let remote=process.env.LOCAL_RELEASE?"https://pocketbench-tools.pages.dev/":process.env.SITE,base=remote||require('url').pathToFileURL(require('path').resolve('docs')+'/').href
let browser=await chromium.launch(process.env.CI?{}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
try{
let p=await browser.newPage({viewport:{width:360,height:800}})
if(process.env.LOCAL_RELEASE)await require('./release-fixture.cjs')(p)
else if(remote)await p.route(/^https?:\/\//,route=>{
const u=new URL(route.request().url())
if(['blob:','data:','about:'].includes(u.protocol)||u.origin===new URL(base).origin)return route.continue()
return route.abort()
})
p.on('console',m=>{if(m.type()=='error')console.error(m.text())});p.on('pageerror',e=>console.log(e))
await p.goto(base+'index.html')
let links=await p.locator('header option').evaluateAll(els=>els.map(e=>e.value))
assert.equal(links.length,20)
for(let link of links){
await p.goto(new URL(link,base).href)
assert.equal(await p.locator('.grid a').count(),50)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),link)
}
for (let language of links.filter((x,j)=>j%Number(process.env.PARTS||1)==Number(process.env.PART||0))){await p.goto(new URL(language,base).href)
if(['index.html','/'].includes(language)) {await p.fill('#q','merge');assert.equal(await p.locator('.grid a:visible').count(),1)
}await p.setViewportSize({width:1240,height:900});await p.fill('#q','')

let png=await p.screenshot(),pdf=await PDFDocument.create();pdf.addPage().drawText('Test PocketBench');pdf.addPage().drawImage(await pdf.embedPng(png),{width:400,height:300})
const file={name:'x.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())},img={name:'test.png',mimeType:'image/png',buffer:png}
for(let slug of await p.locator('.grid a').evaluateAll(els=>els.map(e=>e.href))){
await p.goto(slug);let i=await p.evaluate(()=>i);assert.equal(await p.locator('form button').count(),1,slug)
if([37,39,40,41,47].includes(i)){
 await require('./test-practical.cjs')(p,i,img,file)
 console.log(slug);continue
}
if(i>=24){
await p.evaluate(i=>{
let set=(id,v)=>{document.getElementById(id).value=v}
if(i>=34&&i<=49)set("txt",({42:'name@example.org',44:'{"a":2}',45:'name,qty\n"M,M",2',46:'[{"x":1}]',49:'abc'})[i]||'b\na\nb')
if(i==38){set('find','a');set('replace','X')}
if(i==43)set('other','b')
if(i>=54&&i<=55)set('pages','1')
if(i>=56&&i!=60){set('a',i==59?'23:30':'80');set('b',i==59?'01:00':'20')}
if(i==60)set('txt','1,2,6')
},i)
if(i>=50&&i<=55){await p.setInputFiles('#files',i>=54?file:img);if(i===52)await p.waitForFunction(()=>document.querySelector('#w').value>0)}
await p.evaluate(()=>document.querySelector('form').requestSubmit())
await p.waitForFunction(()=>!document.querySelector('form').inert)
const answer=await p.evaluate(()=>[document.querySelector('#result').innerText,document.querySelector('#result textarea')?.value,t[40],!!document.querySelector('.download')])
assert(answer[0]&&!answer[0].includes(answer[2]),slug)
if(i>=34&&i<=55)assert(answer[3])
if(i>=34&&i<50){assert(answer[1]);let expected=({34:'a\nb\nb',35:'b\na',38:'b\nX\nb',42:'name@example.org',47:'&lt;&amp;',49:'YWJj'})[i];if(expected)assert.equal(answer[1],expected)}
if(language=='index.html'){let expected=({24:'1,000 m',28:'33.8 °F',56:'16',57:'-75%',58:'64',59:'1 h 30 min',60:'3 · 2',61:'4 : 1'})[i];if(expected)assert(answer[0].endsWith(expected),answer[0])}
await validate(p,i);console.log(slug);continue}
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
await validate(p,i);console.log(result)
if([8,16,17].includes(i))assert(result&&!result.includes(await p.evaluate(()=>t[40])))
else{assert.equal(await p.locator('.download').count(),1)
if(i==9||i==7){
let bytes=Buffer.from(await p.evaluate(async()=>Array.from(new Uint8Array(await (await fetch(document.querySelector('.download').href)).arrayBuffer()))))
if(i==9){global.round=bytes;let z=await require('jszip').loadAsync(bytes);assert((await z.file('word/document.xml').async('string')).includes('Test PocketBench'));assert(z.file('word/media/p2.jpg'))}
else{let doc=await PDFDocument.load(bytes);assert(doc.getPageCount()>=2);assert(bytes.length>10000)}
}
if(i==0)assert(parseInt(result.split(' · ').at(-1))<=50)
if(language=='index.html'&&[4,5,6].includes(i))assert(result.includes('Pages · '+({4:2,5:4,6:1})[i]))}
console.log(slug)
}
}}finally{await browser.close()}
})()
