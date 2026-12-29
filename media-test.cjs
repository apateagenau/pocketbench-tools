const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=require('node:url').pathToFileURL(require('node:path').resolve('docs')+'/').href
;(async()=>{
 const browser=await chromium.launch(process.env.CI?{}:{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
 try{
 const p=await browser.newPage({viewport:{width:360,height:800}})
 await p.route(/^https?:/,route=>route.abort())
 await p.goto(base+'compress-video.html')
 const report=await p.evaluate(async()=>{
  const ac=new AudioContext(),dest=ac.createMediaStreamDestination()
  const noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  const channel=noise.getChannelData(0)
  for(let j=0;j<channel.length;j++)channel[j]=.2*(Math.random()-.5)
  const src=ac.createBufferSource();src.buffer=noise;src.connect(dest);src.start()
  const c=document.createElement('canvas');c.width=1024;c.height=576
  const g=c.getContext('2d'),s=c.captureStream(25),chunks=[]
  s.addTrack(dest.stream.getAudioTracks()[0])
  const rec=new MediaRecorder(s,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:4800000})
  rec.ondataavailable=e=>chunks.push(e.data)
  const done=new Promise(ok=>rec.onstop=ok);rec.start()
  for(let n=0;n<40;n++){for(let j=0;j<500;j++){
   g.fillStyle='hsl('+Math.random()*360+' 100% 50%)';g.fillRect(Math.random()*c.width,Math.random()*c.height,60,60)
  } await new Promise(r=>setTimeout(r,45))}
  rec.stop();await done;await ac.close();s.getTracks().forEach(x=>x.stop())
  const file=new File(chunks,'clip.webm',{type:'video/webm'})
  const dt=new DataTransfer();dt.items.add(file);document.querySelector('#files').files=dt.files
  document.querySelector('#size').selectedIndex=2
  return file.size
 })
 for(const format of await p.locator('#format option').allTextContents()){
  await p.selectOption('#format',format)
  await p.click('form button')
  await p.waitForFunction(()=>!document.querySelector('form').inert)
  const result=await p.evaluate(async()=>{
   const b=await (await fetch(document.querySelector('.download').href)).blob()
   const ac=new AudioContext()
   const audio=await ac.decodeAudioData(await b.arrayBuffer())
   const audible=audio.getChannelData(0).some(n=>Math.abs(n)>.005)
   await ac.close()
   return [b.size,audio.duration,audible]
  })
  console.log(format,report,result)
  assert(result[0]<report&&result[1]>1&&result[2])
 }
 await p.goto(base+'compress-pdf.html')
 const sizes=await p.evaluate(async()=>{
  await new Promise(r=>{let s=document.createElement('script');s.src='pdf.js';s.onload=r;document.head.append(s)})
  const pdf=await PDFLib.PDFDocument.create(),c=document.createElement('canvas')
  c.width=1600;c.height=2000;const g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
  for(let j=0;j<7000;j++){g.fillStyle='rgb('+j%255+',60,105)';g.fillRect(Math.random()*1600,Math.random()*2000,30,30)}
  pdf.addPage([576,720]).drawImage(await pdf.embedJpg(c.toDataURL('image/jpeg',.99)),{width:576,height:720})
  const f=new File([await pdf.save()],'scan.pdf',{type:'application/pdf'})
  const dt=new DataTransfer();dt.items.add(f);document.querySelector('#files').files=dt.files
  document.querySelector('form').requestSubmit()
  return f.size
 })
 await p.waitForFunction(()=>!document.querySelector('form').inert)
 const size=await p.evaluate(async()=>(await(await fetch(document.querySelector('.download').href)).blob()).size)
 console.log('PDF',sizes,size);assert(size<sizes)
 }finally{await browser.close()}
})()