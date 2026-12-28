const fs=require('fs'),dir='docs/',read=x=>fs.readFileSync(x,'utf8'),write=(f,s)=>fs.writeFileSync(dir+f,s)
const ids=[0,9,7,5,20,8,1,4,16,6,2,17], langs=read('languages.txt').trim().split(/\r?\n/).map(x=>x.split('|')).filter(t=>['en','hi','fr','id','zh'].includes(t[0])).concat(read('new.txt').trim().split(/\r?\n/).map(r=>{let a=r.split('|'),t=a.slice(0,12);[0,1,2,4,5,6,8,16,17,20].forEach((v,j)=>t[12+v]=a[12+j]);return t.concat(Array(36-t.length).fill(''),a.slice(22))})),base='https://apateagenau.github.io/pocketbench-tools/'
const icons='image-down scaling images rotate-cw file-image files scissors file-output whole-word file-input arrow-down-a-z case-upper case-lower space percent trending-up receipt-text calendar-days ruler weight qr-code braces link unlink'.split(' ')
const slug='compress-image resize-image convert-image rotate-image images-to-pdf merge-pdf extract-pdf-pages word-to-pdf word-counter pdf-to-word sort-lines uppercase lowercase clean-spaces percentage percentage-change split-bill days-between-dates length-converter weight-converter qr-code format-json encode-url decode-url'.split(' ')
const icon=x=>read('node_modules/lucide-static/icons/'+x+'.svg').split('-->').pop().replace(/\s+/g,' '),cat=i=>i==9?8:i<4?7:i<8?8:i<14?9:i<20?10:11
const path=(l,i)=>(l=='en'?'':l+'-')+(slug[i]||'index')+'.html'
const guides=read('guide.txt').split(/\r?\n/).map(x=>x.split('|'))
const words=read('word.txt').trim().split(/\r?\n/).map(r=>r.split('|'));let urls=[]
for(let t of langs)for(let i of [-1,...ids]){
if(t.length<60)throw Error(t[0]);if(t[0]=='en')t[56]='Check the file order below.';let word=words.find(w=>w[0]==t[0]);t[19]=word[1];t[21]=word[2];t[60]=word[5];let l=t[0],url=j=>path(l,j),home=i<0,title=home?t[2]+' '+t[3]:t[i+12],cards=(home?ids:ids.filter(k=>k!=i).slice(0,4)).map(k=>`<a class="c${cat(k)}" href="${url(k)}"><b>${icon(icons[k])}</b><span>${t[12+k]}<small>${t[cat(k)]}</small></span>${icon('arrow-up-right')}</a>`).join('')
let hint=home?t[4]:i==7?word[3]:i==9?word[4]:guides.find(g=>g[0]==l)[[0,1,2,4,5,6,8,16,17,20].indexOf(i)+1]
urls.push(base+url(i))
write(url(i),`<!doctype html><html dir="${['ar','ur'].includes(l)?'rtl':'ltr'}" lang="${l}"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title} · PocketBench</title><meta name=description content="${title} — ${hint}"><link rel=icon href=mark.svg><link rel=stylesheet href=style.css><link rel=canonical href="${base+url(i)}">${langs.map(a=>'<link rel=alternate hreflang="'+a[0]+'" href="'+base+path(a[0],i)+'">').join('')}
<header><a href="${url(-1)}"><img width=36 height=36 src=mark.svg alt="">PocketBench</a><label>${icon('globe')}<select aria-label="Language" onchange="location.href=this.value">${langs.map(a=>'<option value="'+path(a[0],i)+'" '+(l==a[0]?'selected':'')+'>'+a[1]+'</option>').join('')}</select></label></header>
<main>${home?`<section><h1>${t[2]}<br><em>${t[3]}</em></h1><p>${t[4]}</p><label>${icon('search')}<input type=search aria-label="${t[5]}" placeholder="${t[5]}…" id=q><kbd>/</kbd></label></section><nav>${t.slice(6,12).map((x,k)=>'<button class="'+(!k?'active':'')+'">'+x+'</button>').join('')}</nav><p hidden id=empty>${t[52]}</p>`:`<article><a href="${url(-1)}">← ${t[6]}</a><h1>${title}</h1><p>${hint}</p><form></form><div id=result aria-live=polite></div></article><h2>${t[53]}</h2>`}
<div class=grid>${cards}</div></main><footer><div class="languages">${langs.map(a=>'<a lang="'+a[0]+'" href="'+path(a[0],i)+'">'+a[1]+'</a>').join('')}</div>${t[57]} · <a href=licenses.txt>© Licenses</a></footer>
<script>const t=${JSON.stringify(t)},i=${i}</script><script src=app.js></script></html>`)
}
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml')
write('pdf.js',read('node_modules/pdf-lib/dist/pdf-lib.min.js').split('//# sourceMappingURL')[0])
write('qr.js',read('node_modules/qrcode-generator/dist/qrcode.js')+'\n'+read('node_modules/qrcode-generator/dist/qrcode_UTF8.js'))
write('licenses.txt',read('node_modules/lucide-static/LICENSE')+'\nPDF-LIB\n'+read('node_modules/pdf-lib/LICENSE.md')+'\nQR Code Generator © 2009 Kazuhiko Arase (same MIT terms above)\n')



require('./vendor.cjs')

