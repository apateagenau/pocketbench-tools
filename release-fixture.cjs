const fs=require('node:fs')
const headers=Object.fromEntries(require('./security.cjs').headers.split('\n').filter(h=>h.includes(': ')).map(h=>h.trim().split(': ')))
module.exports=async p=>{
 await p.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.origin==='https://pagead2.googlesyndication.com')return route.fulfill({body:'',contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}})
  if(url.origin!=='https://pocketbench-tools.pages.dev')return route.abort()
  let name=url.pathname==='/'?'index.html':url.pathname.slice(1)
  if(!/^[a-z0-9.-]+$/i.test(name))return route.abort()
  if(!name.includes('.'))name+='.html'
  return route.fulfill({path:'cloud-dist/'+name,headers})
 })
}