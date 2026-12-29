// Build a separate Pages distribution. No API tokens or login data enter the bundle.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(__dirname)
const root=process.env.POCKETBENCH_URL
if(!/^https:\/\/[a-z0-9-]+\.pages\.dev\/$/.test(root||''))throw Error('Set POCKETBENCH_URL to the production https://…pages.dev/ address including the final slash.')
const output='cloud-dist'
fs.mkdirSync(output,{recursive:true})
const original='https://apateagenau.github.io/pocketbench-tools/'
const route=f=>f==='index.html'?'/':'/'+f.replace(/\.html$/,'')
const {protect,headers}=require('./security.cjs')
const ads=require('./ads.cjs')
const verification=require('./verification.json')
const {googleFile}=verification
delete verification.googleFile
if(googleFile){
 assert(/^google[a-f0-9]{16}\.html$/.test(googleFile))
 fs.writeFileSync(output+'/'+googleFile,'google-site-verification: '+googleFile)
}
if(verification['msvalidate.01']){
 assert(/^[0-9A-F]{32}$/.test(verification['msvalidate.01']))
 fs.writeFileSync(output+'/BingSiteAuth.xml','<?xml version="1.0"?>\n<users>\n\t<user>'+verification['msvalidate.01']+'</user>\n</users>')
}
const formats={'google-site-verification':/^[a-zA-Z0-9_-]{12,128}$/,'msvalidate.01':/^[A-F0-9]{32}$/i,'google-adsense-account':/^ca-pub-[0-9]{16}$/}
const tags=Object.entries(verification).map(([key,value])=>{
 assert(Object.hasOwn(formats,key)&&formats[key].test(value),'Invalid public site verification metadata')
 return '<meta name="'+key+'" content="'+value+'">'
}).join('')
if(verification['google-adsense-account']){
 fs.writeFileSync(output+'/ads.txt','google.com, '+verification['google-adsense-account'].slice(3)+', DIRECT, f08c47fec0942fa0\n')
}
let pages=0
for(const entry of fs.readdirSync('docs',{withFileTypes:true})){
assert(entry.isFile())
assert(/^(?:[a-z0-9-]+[.]html|[0-9a-f]{32}[.]txt|_redirects|(?:app|capture|extra|pdf|practical|preview|qr|reader|word|worker|zip)[.]js|(?:mark|bench)[.]svg|licenses[.]txt|robots[.]txt|sitemap[.]xml|style[.]css)$/.test(entry.name),'Unapproved public asset: '+entry.name)
let file=entry.name,dest=path.join(output,file)
if(file.endsWith('.html')){
let s=fs.readFileSync('docs/'+file,'utf8').replaceAll(original,root)
s=s.replace(/((?:href|value)=["'])([-a-z0-9]+\.html)(?=[#'"])/g,(_,prefix,f)=>prefix+route(f))
s=s.replace(/(https:\/\/[-a-z0-9]+\.pages\.dev)\/([-a-z0-9]+\.html)/g,(_,host,f)=>host+route(f))
assert(s.includes('rel=canonical href="'+root.slice(0,-1)+route(file)+'"'),file)
assert(!s.includes(original))
if(file==='index.html'){
 // Search Console requires explicit head boundaries for ownership tags.
 s=s.replace('<meta charset=utf-8>','<head><meta charset=utf-8>'+tags)
    .replace('<header>','</head><body><header>').replace('</html>','</body></html>')
 assert(s.includes('<head><meta charset=utf-8>'+tags) && s.includes('</head><body><header>') && s.endsWith('</body></html>'))
}
if(root==='https://pocketbench-tools.pages.dev/')s=ads(file,s,verification['google-adsense-account'])
fs.writeFileSync(dest,protect(s));pages++
}else if(file==='sitemap.xml'){
const xml=fs.readFileSync('docs/'+file,'utf8').replaceAll(original,root).replace(/(https:\/\/[-a-z0-9]+\.pages\.dev)\/([-a-z0-9]+\.html)/g,(_,host,f)=>host+route(f))
assert(!xml.includes('.html<'));fs.writeFileSync(dest,xml)
}else if(file==='robots.txt')fs.writeFileSync(dest,'User-agent: *\nAllow: /\nSitemap: '+root+'sitemap.xml\n')
else fs.copyFileSync('docs/'+file,dest)
}
assert.equal(pages,1042)
const listed=[...fs.readFileSync(output+'/sitemap.xml','utf8').matchAll(/<loc>(.+?)<\/loc>/g)].map(m=>m[1])
assert.equal(new Set(listed).size,pages)
for(const u of listed){assert(u.startsWith(root));assert(fs.existsSync(output+'/'+(u.slice(root.length)||'index')+'.html'))}
fs.writeFileSync(output+'/404.html','<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 · PocketBench</title><link rel=stylesheet href="/style.css"><article><h1>404</h1><a href="/">← PocketBench</a></article>')
fs.writeFileSync(output+'/_headers',headers)
console.log('Verified '+pages+' Cloudflare routes.')