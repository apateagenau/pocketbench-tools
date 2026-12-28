module.exports=({write,base,urls,langs,extra,notices})=>{
const topics=['about','privacy','contact']
const path=(lang,k)=>lang==='en'?topics[k]+'.html':lang+'-info.html#'+topics[k]
for(let [lang,...copy] of notices){
let a=extra.find(r=>r[0]===lang),t=langs.find(r=>r[0]===lang)
if(copy.length!==3||!a||!t)throw Error(lang)
let name=lang+'-info.html',home=lang+'-index.html'
let nav=topics.map((topic,k)=>'<a href="#'+topic+'">'+a[k+39]+'</a>').join(' · ')
let body=topics.map((topic,k)=>'<h2 id="'+topic+'">'+a[k+39]+'</h2><p>'+copy[k]+'</p>'+(k===1?'<p><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a> · <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a></p>':'')).join('')
urls.push(base+name)
write(name,`<!doctype html><html lang="${lang}" dir="${['ar','ur'].includes(lang)?'rtl':'ltr'}"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${a.slice(39,42).join(' · ')} · PocketBench</title><meta name=description content="${copy[0]}"><link rel=icon href=mark.svg><link rel=stylesheet href=style.css><link rel=canonical href="${base+name}">${notices.map(([l])=>'<link rel=alternate hreflang="'+l+'" href="'+base+l+'-info.html">').join('')}<header><a href="${home}"><img src=mark.svg width=36 alt="">PocketBench</a></header><article style="max-width:800px;margin:auto"><a href="${home}">← ${t[6]}</a><h1>PocketBench</h1><p>${nav}</p>${body}<a href="https://github.com/apateagenau/pocketbench-tools/issues/new">GitHub · ${a[41]} ↗</a><footer class=languages>${langs.map(([l,label])=>'<a lang="'+l+'" href="'+path(l,0)+'">'+label+'</a>').join('')}</footer></article></html>`)
}
}