'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),{createHash}=require('node:crypto')
const hash=data=>'sha256-'+createHash('sha256').update(data).digest('base64')
const hashes=new Map()
const digest=f=>{
 if(!hashes.has(f))hashes.set(f,hash(fs.readFileSync('docs/'+f)))
 return hashes.get(f)
}
// No inline event handlers. Authorize only known script blocks in each static document.
function protect(html){
 const trusted=[]
 const ad=html.includes('adsbygoogle.js?client=')
 const inline=body=>{
  trusted.push("'"+hash(body)+"'")
  return '<script>'+body+'</script>'
 }
 html=html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/g,(tag,attrs,body)=>{
  if(!attrs){
   assert(body.startsWith('const t=[')&&!body.includes('\r'))
   return inline(body)
  }
  const local=attrs.match(/^ src=(app|extra|practical)\.js$/)
  if(local){
   const name=local[1]+'.js'
   return inline("(()=>{const s=document.createElement('script');s.async=false;s.integrity='"+digest(name)+"';s.src='"+name+"';document.head.append(s)})()")
  }
  const google=attrs.match(/^ async src="(https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-\d{16})" crossorigin="anonymous"$/)
  assert(google,'Unexpected script in build')
  return inline('(()=>{const s=document.createElement("script");s.async=true;s.crossOrigin="anonymous";s.src="'+google[1]+'";document.head.append(s)})()')
 })
 assert(!/\son\w+\s*=/i.test(html),'Inline event handler')
 const script=trusted.length?trusted.join(' ')+" 'strict-dynamic' 'self'"+(ad?' https://pagead2.googlesyndication.com':''):"'none'"
 const network=ad?' https:':''
 const csp=[
  "default-src 'none'","script-src "+script,"script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'"+network,
  "img-src 'self' data: blob:"+network,"media-src 'self' blob: data:"+network,
  "font-src 'self' data: blob:"+network,"worker-src 'self' blob:",
  "frame-src 'self'"+network,"connect-src 'self' blob:"+network,
  "base-uri 'none'","object-src 'none'","form-action 'none'"
 ].join('; ')
 return html.replace('<meta charset=utf-8>','<meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="'+csp+'">')
}
const headers=[
 '/*',
 '  ! Access-Control-Allow-Origin',
 '  Strict-Transport-Security: max-age=31536000',
 "  Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; script-src-attr 'none'; upgrade-insecure-requests",
 '  X-Frame-Options: DENY',
 '  X-Content-Type-Options: nosniff',
 '  Referrer-Policy: strict-origin-when-cross-origin',
 '  Permissions-Policy: camera=(), microphone=(), geolocation=(), display-capture=(), usb=(), payment=(), serial=(), hid=(), midi=()',
 '  Cross-Origin-Opener-Policy: same-origin-allow-popups',
 '  Cross-Origin-Resource-Policy: same-origin',
 '  X-Permitted-Cross-Domain-Policies: none',
 '  X-DNS-Prefetch-Control: off',
 ''
].join('\n')
module.exports={protect,headers}