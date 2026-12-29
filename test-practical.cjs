const assert=require('node:assert/strict'),{PDFDocument}=require('pdf-lib'),JSZip=require('jszip')
let sample
module.exports=async(p,i,img,file)=>{
 if(i===37){
  await p.fill('#birth','2000-02-29');await p.fill('#asof','2026-02-28')
 }else if(i===40){
  if(!sample)sample=Buffer.from(await p.evaluate(async()=>{
   const c=document.createElement('canvas');c.width=640;c.height=480
   const g=c.getContext('2d'),stream=c.captureStream(24),parts=[]
   const r=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'})
   r.ondataavailable=e=>parts.push(e.data)
   const end=new Promise(resolve=>r.onstop=resolve)
   r.start()
   for(let n=0;n<16;n++){g.fillStyle=n%2?'teal':'orange';g.fillRect(n*20,0,400,480);await new Promise(res=>setTimeout(res,50))}
   r.stop();await end;stream.getTracks().forEach(t=>t.stop())
   return Array.from(new Uint8Array(await new Blob(parts).arrayBuffer()))
  }))
  await p.setInputFiles('#files',{name:'clip.webm',mimeType:'video/webm',buffer:sample})
  await p.selectOption('#size',{index:2})
 }else await p.setInputFiles('#files',i===39?img:file)
 await p.click('form button')
 await p.waitForFunction(()=>!document.querySelector('form').inert)
 const msg=await p.innerText('#result')
 assert(msg&&!msg.includes(await p.evaluate(()=>t[40])),p.url()+' '+msg)
 if(i===37){
  assert(msg.endsWith(await p.evaluate(()=>(25).toLocaleString(t[0]))))
  await p.fill('#asof','2026-03-01');await p.click('form button')
  assert((await p.innerText('#result')).endsWith(await p.evaluate(()=>(26).toLocaleString(t[0]))))
  return
 }
 const data=await p.evaluate(async i=>{
  const url=document.querySelector('.download').href
  if(i===40){
   const v=document.createElement('video')
   await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no;v.src=url;setTimeout(()=>no(Error('video timeout')),5000)})
   return [v.videoWidth,v.videoHeight]
  }
  if(i===39){let im=document.querySelector('#result img');await im.decode();return [im.naturalWidth,im.naturalHeight,(await(await fetch(url)).blob()).size]}
  return Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer()))
 },i)
 if(i===40)assert.deepEqual(data,[480,360])
 if(i===39){assert.deepEqual(data.slice(0,2),[350,100]);assert(data[2]<=30000)}
 if(i===41){const pdf=await PDFDocument.load(Uint8Array.from(data));assert.equal(pdf.getPageCount(),2);assert(data.length>5000)}
 if(i===47){const zip=await JSZip.loadAsync(Uint8Array.from(data));assert.equal(Object.keys(zip.files).length,2);for(let name in zip.files)assert.equal((await zip.file(name).async('nodebuffer')).readUInt16BE(),65496)}
}