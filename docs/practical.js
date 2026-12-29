'use strict'
function runExtra({i,t,form,add,field,out,clear,download,load,canvas,encode,$}){
const msg=t[62],val=id=>$('#'+id).valueAsNumber
const check=x=>{if(!x)throw Error()}
const number=(id,label,n,max)=>field(id,label,'type=number required min=1 max='+max+' value='+n)
const choice=(id,label,values)=>add('<label>'+label+'<select id="'+id+'">'+values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>')
if(i===37){
 field('birth',msg[6],'type=date required min="0001-01-01"')
 const now=new Date()
 field('asof',t[51],'type=date required min="0001-01-01" value="'+new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)+'"')
}else{
 field('files',t[54],'type=file required accept="'+(i===39?'image/jpeg,image/png,image/webp':i===40?'video/*':'application/pdf')+'"')
 if(i===39){
  number('w',t[41]+' px',350,4000);number('h',t[42]+' px',100,4000)
  field('target',t[58]+' KB','type=number min=1 max=10000 value=30')
 }else if(i===40){
  choice('size',t[43],['720p · 1200 kbps','480p · 650 kbps','360p · 350 kbps'])
  const types=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm','video/mp4']
  const available=types.filter(m=>window.MediaRecorder?.isTypeSupported(m))
  choice('format','Format',[...new Set(available.map(x=>x.split(/[\/;]/)[1].toUpperCase()))])
  $('#format').types=available
 }else{
  choice('dpi','DPI',i===41?[96,72,120,150]:[150,96,200])
  number('quality',t[43]+' %',i===41?62:90,100)
  if(i===47)field('pages',t[44],'dir=ltr placeholder="1-3, 5"')
 }
}
add('<button>'+t[36]+'</button>')
form.oninput=clear
const kb=n=>(n/1000).toLocaleString(t[0],{maximumFractionDigits:1})+' KB'
function save(f,b,ext){
 check(b.size>0)
 const change=Math.round((b.size/f.size-1)*100)
 out.textContent=kb(f.size)+' → '+kb(b.size)+(i===47?'':' ('+(change>0?'+':'')+change+'%)')
 if(i!==47&&b.size>=f.size)out.prepend('⚠ ')
 download(b,ext)
}
async function signature(f){
 const w=val('w'),h=val('h'),c=canvas(w,h),g=c.getContext('2d'),img=await createImageBitmap(f)
 const k=Math.min(w/img.width,h/img.height)
 g.fillStyle='#fff';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high'
 g.drawImage(img,(w-img.width*k)/2,(h-img.height*k)/2,img.width*k,img.height*k);img.close()
 const max=val('target')*1000
 let b=await encode(c,'jpeg',.96)
 if(max&&b.size>max){
  let lo=.02,hi=.96;b=await encode(c,'jpeg',lo)
  for(let j=0;j<8;j++){const mid=(hi+lo)/2,a=await encode(c,'jpeg',mid);if(a.size<=max){lo=mid;b=a}else hi=mid}
 }
 out.textContent=w+' × '+h+' px · '+kb(b.size)+(max&&b.size>max?' ⚠ > '+kb(max):'')
 download(b,'jpeg')
}
async function pages(f){
 check(f.size<=100*1024*1024)
 await load('worker.js','pdfjsWorker');await load('reader.js','PDFReader')
 await (i===41?load('pdf.js','PDFLib'):load('zip.js','JSZip'))
 const task=PDFReader.getDocument({data:new Uint8Array(await f.arrayBuffer()),useSystemFonts:true,useWasm:false,isEvalSupported:false})
 task.onPassword=()=>task.destroy()
 try{
  const src=await task.promise,sel=$('#pages')?.value.trim()
  const indexes=sel?pageNumbers(sel,src.numPages,150):Array.from({length:src.numPages},(_,j)=>j)
  check(indexes.length<=150)
  const pdf=i===41?await PDFLib.PDFDocument.create():null,zip=pdf?null:new JSZip()
  let total=0
  for(const [j,n] of indexes.entries()){
   out.textContent=t[44]+' '+(j+1)+' / '+indexes.length
   const p=await src.getPage(n+1),size=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(+$('#dpi').value/72,3600/Math.max(size.width,size.height))})
   const c=canvas(Math.ceil(viewport.width),Math.ceil(viewport.height))
   await p.render({canvasContext:c.getContext('2d'),viewport}).promise
   const jpg=await encode(c,'jpeg',val('quality')/100)
   c.width=c.height=1;p.cleanup()
   total+=jpg.size;check(total<120*1024*1024)
   if(pdf){
    const image=await pdf.embedJpg(await jpg.arrayBuffer())
    const {width,height}=size
    pdf.addPage([width,height]).drawImage(image,{width,height})
   }else if(indexes.length===1)return save(f,jpg,'jpeg')
   else zip.file(String(j+1).padStart(3,'0')+'-p'+(n+1)+'.jpg',await jpg.arrayBuffer())
  }
  if(pdf)save(f,new Blob([await pdf.save()],{type:'application/pdf'}),'pdf')
  else save(f,await zip.generateAsync({type:'blob'}),'zip')
 }finally{await task.destroy()}
}
async function video(f){
 const ext=$('#format').value.toLowerCase(),mimeType=$('#format').types.find(m=>m.startsWith('video/'+ext))
 check(mimeType&&ext)
 const v=document.createElement('video'),src=URL.createObjectURL(f),audio=new AudioContext()
 let stream,rec,frame,timer,abort=false
 const stop=document.createElement('button'),progress=document.createElement('progress')
 stop.textContent=msg[12];stop.type='button';progress.max=1
 out.replaceChildren(progress,stop)
 try{
  v.playsInline=true;v.preload='auto'
  const sound=audio.createMediaStreamDestination()
  audio.createMediaElementSource(v).connect(sound)
  await audio.resume()
  await new Promise((resolve,reject)=>{
   v.onloadeddata=resolve;v.onerror=reject;v.src=src
   stop.onclick=()=>{abort=true;reject(Error())}
   timer=setTimeout(()=>reject(Error()),20000)
  })
  clearTimeout(timer)
  const level=$('#size').selectedIndex
  const scale=Math.min(1,[720,480,360][level]/Math.min(v.videoWidth,v.videoHeight),1280/Math.max(v.videoWidth,v.videoHeight))
  const dim=x=>Math.max(2,Math.floor(x*scale/2)*2)
  const c=canvas(dim(v.videoWidth),dim(v.videoHeight)),g=c.getContext('2d')
  stream=c.captureStream(30)
  stream.addTrack(sound.stream.getAudioTracks()[0])
  rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:[1200000,650000,350000][level],audioBitsPerSecond:96000})
  const chunks=[]
  await new Promise((resolve,reject)=>{
   let bytes=0
   const finish=()=>{if(rec.state!=='inactive')rec.stop()}
   rec.ondataavailable=e=>{if(e.data.size){chunks.push(e.data);bytes+=e.data.size;if(bytes>300000000)reject(Error())}}
   rec.onstop=resolve;rec.onerror=reject;v.onerror=reject;v.onended=finish
   stop.onclick=()=>{abort=true;finish()}
   const paint=()=>{g.drawImage(v,0,0,c.width,c.height);if(Number.isFinite(v.duration))progress.value=v.currentTime/v.duration;frame=requestAnimationFrame(paint)}
   paint();rec.start(1000);v.play().catch(reject)
  })
  if(abort)return clear()
  save(f,new Blob(chunks,{type:'video/'+ext}),ext)
 }catch(e){if(abort)return clear();throw e}
 finally{
  clearTimeout(timer);cancelAnimationFrame(frame)
  if(rec&&rec.state!=='inactive')rec.stop()
  stream?.getTracks().forEach(x=>x.stop());v.pause();v.removeAttribute('src');v.load()
  URL.revokeObjectURL(src);await audio.close()
 }
}
form.onsubmit=async e=>{
 e.preventDefault();clear();form.inert=true;out.textContent='…'
 try{
  const f=$('#files')?.files[0]
  if(i===37){
   const a=$('#birth').valueAsDate,b=$('#asof').valueAsDate
   check(a&&b&&b>=a)
   const anniversary=d=>100*d.getUTCMonth()+d.getUTCDate()
   const years=b.getUTCFullYear()-a.getUTCFullYear()-Number(anniversary(b)<anniversary(a))
   out.textContent=msg[7]+' · '+years.toLocaleString(t[0])
  }else if(i===39)await signature(f)
  else if(i===40)await video(f)
  else await pages(f)
 }catch{out.textContent=t[40]}finally{form.inert=false}
}
}