const fs=require('fs'),assert=require('assert/strict')
const publisher=require('./verification.json')['google-adsense-account']
let ads=0,privacy=0,pages=0
for(const f of fs.readdirSync('docs').filter(f=>f.endsWith('.html'))){
 const read=base=>fs.readFileSync(base+'/'+f,'utf8')
 const s=read('cloud-dist')
 const eligible=s.includes('<form')&&!/^(ha|sw)-/.test(f)
 assert.equal(s.split('adsbygoogle.js').length-1,Number(eligible),f)
 assert(!read('docs').includes('adsbygoogle.js'))
 if(eligible){
  const head=s.split('</head>')[0]
  assert(head.includes('<head>')&&head.includes('adsbygoogle.js?client='+publisher+'"')&&head.includes('s.crossOrigin="anonymous"')&&head.includes('s.async=true'),f)
  ads++
 }
 if(f==='privacy.html'||f.endsWith('-info.html')){
  assert(s.includes('https://myadcenter.google.com/')&&s.includes('https://optout.aboutads.info/'),f)
  privacy++
 }
 pages++
}
assert.deepEqual([ads,privacy,pages],[900,20,1042])
console.log({ads,privacy,pages})
