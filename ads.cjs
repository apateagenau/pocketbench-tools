const fs=require('node:fs'),assert=require('node:assert/strict')
const supported=new Set('en fr es pt id zh hi ar bn ur pl ro uk tr vi th ta ru'.split(' '))
const read=file=>fs.readFileSync(file,'utf8').trim().split(/\r?\n/).map(row=>row.split('|'))
const notices=new Map(read('ad-notices.txt'))
const previous=new Map(read('notices.txt').map(([lang,,notice])=>[lang,notice]))
const partners='<a href="https://policies.google.com/technologies/partner-sites">Google</a> · <a href="https://support.google.com/admanager/answer/9012903">Google Ad Partners</a> · <a href="https://optout.aboutads.info/">AdChoices</a>'
const choices='<a href="https://myadcenter.google.com/">My Ad Center</a>'
module.exports=(file,s,publisher)=>{
 if(file==='privacy.html'){
  s=s.replace(/<h2>Consent choices<\/h2>.*?<h2>Questions/, '<h2>Advertising and choices</h2><p>We use aggregate Cloudflare request reports. On eligible tool pages Google AdSense and other advertising partners may receive the page address, IP address and device information. They may use cookies and similar identifiers to measure ads and personalise them based on visits to this and other websites.</p><p>Where a consent message appears, use it to manage your choices. You can revisit your choices through the privacy settings link where available. To turn off personalised Google ads, visit '+choices+'. See participating providers and other opt-out options below.</p><p>'+partners+'</p><h2>Questions')
  assert(s.includes(choices));return s
 }
 const lang=s.match(/<html[^>]* lang="?([a-z]+)/)[1]
 if(file.endsWith('-info.html')){
  const old=previous.get(lang),copy=notices.get(lang)
  assert(old&&copy&&s.includes(old),file)
  const prefix=lang==='th'?old.split(' รุ่นนี้')[0]:old.match(/^.*?[.।۔。].*?[.।۔。]/u)[0]
  assert(prefix.length<old.length)
  return s.replace(old,prefix+' '+copy.replace('My Ad Center',choices)+'</p><p>'+partners)
 }
 if(!supported.has(lang)||/^(?:[a-z]{2}-)?(?:index|about|contact)\.html$/.test(file))return s
 assert(/^ca-pub-\d{16}$/.test(publisher)&&s.includes('<form'),file)
 const script='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+publisher+'" crossorigin="anonymous"></script>'
 s=s.replace('<meta charset=utf-8>','<head><meta charset=utf-8>').replace('<header>',script+'</head><body><header>').replace('</html>','</body></html>')
 assert(s.includes('<head>')&&s.includes(script+'</head>')&&s.includes('</body>'),file)
 return s
}
