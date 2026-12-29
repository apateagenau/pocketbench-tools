const fs=require('fs'),dir='docs/',read=x=>fs.readFileSync(x,'utf8'),write=(f,s)=>fs.writeFileSync(dir+f,s)
const {names,signs,examples,group}=require('./defs.cjs')
const rows=(...files)=>files.flatMap(f=>read(f+'.txt').trim().split(/\r?\n/).map(r=>r.split('|')))
const bookmarks=new Map(rows('save').map(([lang,...labels])=>[lang,labels]))
const extra=rows('additional','more')
const practical=rows('practical'),fresh=[37,39,40,41,47]
const ids=[0,41,40,9,7,47,39,5,20,8,1,4,37,16,6,2,17,...names.map((_,k)=>k+24).filter(i=>!fresh.includes(i))], langs=rows('languages').concat(rows('new','markets').map(a=>{let t=a.slice(0,12);[0,1,2,4,5,6,8,16,17,20].forEach((v,j)=>t[12+v]=a[12+j]);return t.concat(Array(36-t.length).fill(''),a.slice(22))})),base=process.env.SITE_BASE||'https://apateagenau.github.io/pocketbench-tools/'
const icons='image-down scaling images rotate-cw file-image files scissors file-output whole-word file-input arrow-down-a-z case-upper case-lower space percent trending-up receipt-text calendar-days ruler weight qr-code braces link unlink'.split(' ')
const slug='compress-image resize-image convert-image rotate-image images-to-pdf merge-pdf extract-pdf-pages word-to-pdf word-counter pdf-to-word sort-lines uppercase lowercase clean-spaces percentage percentage-change split-bill days-between-dates length-converter weight-converter qr-code format-json encode-url decode-url'.split(' ')
icons.push(...signs);slug.push(...names)
const cache=new Map(),icon=x=>{if(!cache.has(x))cache.set(x,iconRaw(x));return cache.get(x)},iconRaw=x=>read('node_modules/lucide-static/icons/'+x+'.svg').split('-->').pop().replace(/\s+/g,' '),cat=i=>i>=24?group(i):i==9?8:i<4?7:i<8?8:i<14?9:i<20?10:11
const path=(l,i)=>(l=='en'?'':l+'-')+(slug[i]||'index')+'.html'
const guides=read('guide.txt').split(/\r?\n/).map(x=>x.split('|'))
const words=rows('word','extra-word');let urls=[]
for(let t of langs)for(let i of [-1,...ids]){
if(t.length<60)throw Error(t[0]);if(t[0]=='en')t[56]='Check the file order below.';let word=words.find(w=>w[0]==t[0]);t[19]=word[1];t[21]=word[2];t[60]=word[5];let a=extra.find(r=>r[0]===t[0]);a.slice(1,39).forEach((v,k)=>t[36+60+k]=v);
const copy=practical.find(row=>row[0]===t[0])
if(copy?.length!==14)throw Error(t[0])
t[7]=copy[13]
const label=k=>fresh.includes(k)?copy[1+fresh.indexOf(k)]:k>=24?t[96+k-24]:t[k+12]
let l=t[0],url=j=>path(l,j),home=i<0,title=home?t[2]+' '+t[3]:label(i),cards=(home?ids:ids.filter(k=>k!=i).sort((a,b)=>(cat(b)==cat(i))-(cat(a)==cat(i))).slice(0,4)).map(k=>`<a class="c${cat(k)}" href="${url(k)}"><b>${icon(icons[k])}</b><span>${label(k)}<small>${t[cat(k)]}</small></span>${icon('arrow-up-right')}</a>`).join('')
let hint=home?'50 · '+t[6]:fresh.includes(i)?copy[7+fresh.indexOf(i)]+({39:' JPG',40:' MP4 / WebM',41:' ≤ 150 '+t[44]+' · 100 MB',47:' ≤ 150 '+t[44]+' · 100 MB'}[i]||''):i>=24?a[42]+' · '+examples[i-24]:i==7?word[3]:i==9?word[4]:guides.find(g=>g[0]==l)?.[[0,1,2,4,5,6,8,16,17,20].indexOf(i)+1]||({0:'JPEG · 50 KB / 100 KB / 200 KB',1:t[55],2:'JPEG ↔ PNG ↔ WebP',4:'JPEG + PNG + WebP → PDF',5:'PDF + PDF → PDF · '+t[56],6:t[44]+' · 1-3, 5',8:[t[45],t[46],t[47]].join(' · '),16:'100 ÷ 4 = 25',17:'01/01 → 03/01 = 2',20:'https://… → QR → PNG'})[i]
if(i>=24)t[95]=label(i)
urls.push(base+url(i))
write(url(i),`<!doctype html><html dir="${['ar','ur'].includes(l)?'rtl':'ltr'}" lang="${l}"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title} · PocketBench</title><meta name=description content="${title} — ${hint.replaceAll('"','&quot;')} — ${t[4]}"><link rel=icon href=mark.svg><link rel=stylesheet href=style.css><link rel=alternate hreflang="x-default" href="${base+path('en',i)}"><link rel=canonical href="${base+url(i)}">${langs.map(a=>'<link rel=alternate hreflang="'+a[0]+'" href="'+base+path(a[0],i)+'">').join('')}
<header><a href="${url(-1)}"><img width=36 height=36 src=mark.svg alt="">PocketBench</a><small id="save-hint" data-labels="${bookmarks.get(l).slice(1).join('|')}"><span>${bookmarks.get(l)[0]}</span><bdi></bdi><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 15Q13 15 16 4M8 7l8-3 1 8"/></svg></small><label>${icon('globe')}<select aria-label="Language">${langs.map(a=>'<option value="'+path(a[0],i)+'" '+(l==a[0]?'selected':'')+'>'+a[1]+'</option>').join('')}</select></label></header>
<main>${home?`<section><h1>${t[2]}<br><em>${t[3]}</em></h1><p>${t[4]}</p><label>${icon('search')}<input type=search aria-label="${t[5]}" placeholder="${t[5]}…" id=q><kbd>/</kbd></label></section><nav>${t.slice(6,12).map((x,k)=>'<button class="'+(!k?'active':'')+'">'+x+'</button>').join('')}</nav><p hidden id=empty>${t[52]}</p>`:`<article><a href="${url(-1)}">← ${t[6]}</a><h1>${title}</h1><p>${hint}</p><form></form><div id=result aria-live=polite></div></article><h2>${t[53]}</h2>`}
<div class=grid>${cards}</div></main><footer><div class="languages">${langs.map(a=>'<a lang="'+a[0]+'" href="'+path(a[0],i)+'">'+a[1]+'</a>').join('')}</div><div class=languages>${['about','privacy','contact'].map((p,k)=>'<a href="'+(l==='en'?p+'.html':l+'-info.html#'+p)+'">'+a[39+k]+'</a>').join('')}</div>${t[57]} · <a href=licenses.txt>© Licenses</a></footer>
<script>const t=${JSON.stringify(t.slice(0,61).concat([i>=24?label(i):title],fresh.includes(i)?[copy]:[]))},i=${i}</script>${fresh.includes(i)?'<script src=practical.js></script>':i>=24?'<script src=extra.js></script>':''}<script src=app.js></script></html>`)
}
require('./info.cjs')({write,base,urls})
require('./local-info.cjs')({write,base,urls,langs,extra,notices:rows('notices')})
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml')
write('pdf.js',read('node_modules/pdf-lib/dist/pdf-lib.min.js').split('//# sourceMappingURL')[0])
write('qr.js',read('node_modules/qrcode-generator/dist/qrcode.js')+'\n'+read('node_modules/qrcode-generator/dist/qrcode_UTF8.js'))
write('licenses.txt',read('node_modules/lucide-static/LICENSE')+'\nPDF-LIB\n'+read('node_modules/pdf-lib/LICENSE.md')+'\nQR Code Generator © 2009 Kazuhiko Arase (same MIT terms above)\n')



require('./vendor.cjs')


// Bookmarks for retired utilities lead back to the same language's directory.
const retired=['shuffle-lines','reverse-lines','url-slug','word-frequency','escape-html']
write('_redirects',langs.flatMap(([l])=>{
 const prefix=l==='en'?'':l+'-',home=l==='en'?'/':'/'+l+'-index'
 return retired.flatMap(name=>['','.html'].map(ext=>'/'+prefix+name+ext+' '+home+' 301'))
}).join('\n')+'\n')
