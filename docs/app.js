'use strict'
function digits(value){
return value.replace(/[٠-٩۰-۹०-९০-৯๐-๙௦-௯０-９]/gu,c=>{
const point=c.codePointAt(0)
return String(point-[0x660,0x6f0,0x966,0x9e6,0xe50,0xbe6,0xff10].find(start=>point>=start&&point<start+10))
}).replaceAll('٫','.').replace(/[–—−]/g,'-')
}
function pageNumbers(input,max,limit=5000){
const out=[]
for(const part of digits(input).split(/[,،，]/)){
const match=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
if(!match)throw Error()
const first=Number(match[1]),last=Number(match[2]||first)
if(first<1||last<first||last>max||last-first+out.length>=limit)throw Error()
for(let v=first;v<=last;v++)out.push(v-1)
}
return out
}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const languageMenu=$('header select')
if(languageMenu)languageMenu.addEventListener('change',()=>{
 const next=new URL(languageMenu.value,location.href)
 if(next.origin===location.origin&&next.protocol===location.protocol)location.assign(next.href)
})
function saveHint(ua,platform,touch,labels,compact=false,mobile=false){
 const [share,bookmark,menu,favorites]=labels
 const apple=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(platform)&&touch>1)
 const android=/Android/.test(ua)
 const generic=menu+' → '+bookmark
 if(apple||android||mobile||/Mobi|Tablet/.test(ua)){
  if(/EdgA|EdgiOS/.test(ua))return menu+' → '+favorites
  if(/Firefox|FxiOS/.test(ua))return generic
  if(/CriOS/.test(ua))return '⋯ → '+bookmark
  if(/SamsungBrowser/.test(ua))return '☆ '+bookmark
  if(apple&&/Safari/.test(ua)&&!/OPiOS|DuckDuckGo/.test(ua))return share+' → '+bookmark
  if(android&&/Chrome/.test(ua)&&!/OPR|; wv|DuckDuckGo/.test(ua))return '⋮ → ☆ '+bookmark
  return generic
 }
 // Responsive previews can keep the desktop user agent and keyboard settings.
 if(compact)return generic
 if(/Mac/.test(platform||ua))return '⌘ D'
 return /Win|Linux|CrOS/.test(platform+' '+ua)?'Ctrl + D':generic
}
const hint=$('#save-hint')
if(hint){
 const compact=matchMedia('(max-width: 760px), (pointer: coarse), (hover: none)')
 const updateHint=()=>{
  const target=hint.querySelector('bdi')
  target.textContent=saveHint(navigator.userAgent,navigator.platform,navigator.maxTouchPoints,hint.dataset.labels.split('|'),compact.matches,navigator.userAgentData?.mobile)
  target.dir='ltr'
 }
 updateHint()
 if(compact.addEventListener)compact.addEventListener('change',updateHint)
 else compact.addListener(updateHint)
}
if(i<0){
const filter=()=>{let n=0,cat=all('nav button').indexOf($('.active'))
for(const a of all('.grid a')){
a.hidden=!!((cat&&!a.classList.contains('c'+(6+cat)))||!a.textContent.toLowerCase().includes($('#q').value.trim().toLowerCase()))
if(!a.hidden)n++
}
$('#empty').hidden=!!n}
all('nav button').forEach(b=>b.onclick=()=>{$('.active').classList.remove('active');b.classList.add('active');filter()})
$('#q').oninput=filter
onkeydown=e=>{if(e.key=='/'&&document.activeElement!=$('#q')){e.preventDefault();$('#q').focus()}}
}else{
const form=$('form'),out=$('#result'),add=x=>form.insertAdjacentHTML('beforeend',x)
const field=(id,label,attr)=>add('<label>'+label+'<input id="'+id+'" '+attr+'></label>')
if(i==7||i==9){
field('files',t[54],'type=file required accept="'+(i==7?'.docx':'.pdf')+'"')
if(i==9)add('<label><input style="width:auto" id=picture type=checkbox>'+t[60]+'</label>')
}
if(i<=6){
field('files',t[54],'type=file required accept="'+(i>=5?'application/pdf':'image/jpeg,image/png,image/webp')+'" '+([4,5].includes(i)?'multiple':''))
add('<div id=list></div>')
if([4,5].includes(i))add('<small>'+t[56]+'</small>')
$('#files').onchange=()=>{$('#list').replaceChildren(...[...$('#files').files].map(f=>{let el=document.createElement('small');el.textContent=f.name+' · '+Math.ceil(f.size/1000)+' KB';return el}))}
}
if(i==0){
field('target',t[58]+' · KB','type=number min=1 placeholder=50')
field('quality',t[43]+' · JPEG (%)','type=number min=1 max=100 value=85 required')
}
if(i==1){field('w',t[41]+' (px)','type=number min=1 max=12000');field('h',t[42]+' (px)','type=number min=1 max=12000');add('<small>'+t[55]+'</small>')}
if(i==2)add('<select aria-label="Format" id=fmt><option>PNG</option><option>JPEG</option><option>WebP</option></select>')
if(i==6)field('pages',t[44],'dir=ltr required placeholder="1-3, 5"')
if([8,20].includes(i))add('<textarea id=txt required dir=auto aria-label="'+t[12+i]+'" placeholder="'+(i==20?'https://…':t[9]+'…')+'"></textarea>')
if(i==16){field('a',t[48],'type=number min=0 step=0.01 required');field('b',t[49],'type=number min=1 value=2 required')}
if(i==17){field('a',t[50],'type=date required');field('b',t[51],'type=date required')}
if(i<24)add('<button>'+t[36]+'</button>')
const load=(src,key)=>window[key]?Promise.resolve():new Promise((yes,no)=>{let s=document.createElement('script');s.onload=yes;s.onerror=no;s.src=src;document.head.append(s)})
let url
function clear(){if(url)URL.revokeObjectURL(url);out.replaceChildren()}
form.oninput=clear
function download(blob,ext){
url=URL.createObjectURL(blob)
if(['jpeg','png','webp'].includes(ext)){let im=new Image();im.src=url;im.alt=t[59];out.append(im)}
let a=document.createElement('a');a.href=url;a.download='pocketbench-'+i+'.'+ext;a.className='download'
a.textContent=t[37]+' · '+ext.toUpperCase()+' · '+Math.ceil(blob.size/1000)+' KB';out.append(a)
}
function canvas(w,h){if(w*h>32000000||!w||!h)throw Error();let c=document.createElement('canvas');c.width=w;c.height=h;return c}
async function draw(f,w,h,white){
let img=await createImageBitmap(f)
try{let c=canvas(w||Math.max(1,Math.round(img.width*(h||img.height)/img.height)),h||Math.max(1,Math.round(img.height*(w||img.width)/img.width)))
let g=c.getContext('2d');if(white){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}g.drawImage(img,0,0,c.width,c.height);return c}finally{img.close()}
}
const encode=(c,type='jpeg',q=.92)=>new Promise((yes,no)=>c.toBlob(b=>b&&b.type=='image/'+type?yes(b):no(), 'image/'+type,q))
if(i>=24)runExtra({i,t,form,add,field,out,clear,download,load,canvas,encode,draw,$})
else form.onsubmit=async e=>{
e.preventDefault();clear();let files=[...($('#files')?.files||[])],text=$('#txt')?.value
const number=id=>$('#'+id).valueAsNumber
form.inert=true;out.textContent='…'
try{
if(i==7||i==9){
await load('zip.js','JSZip')
await load('word.js','convertWord')
if(i==7){await load('pdf.js','PDFLib');await load('preview.js','docx');await load('capture.js','html2canvas')}
else{await load('worker.js','pdfjsWorker');await load('reader.js','PDFReader')}
const {blob,n}=await convertWord(files[0],i==7,$('#picture')?.checked)
out.textContent=t[44]+' · '+n;download(blob,i==7?'pdf':'docx')
}else if(i<=2){
let fmt=i==2?$('#fmt').value.toLowerCase():i==1?'png':'jpeg'
if(i==1&&!number('w')&&!number('h'))throw Error()
let c=await draw(files[0],i==1&&number('w'),i==1&&number('h'),fmt=='jpeg')
let q=i==0?number('quality')/100:.92,blob=await encode(c,fmt,q),limit=i==0?number('target')*1000:0
if(limit)while(blob.size>limit){
if(q>.35)q-=.1
else{if(c.width<2||c.height<2)throw Error()
let next=canvas(Math.floor(c.width*.8),Math.floor(c.height*.8));next.getContext('2d').drawImage(c,0,0,next.width,next.height);c=next;q=number('quality')/100}
blob=await encode(c,fmt,q)
}
out.textContent=c.width+' × '+c.height+' px';download(blob,fmt)
}else if(i<=6){
if(i==5&&files.length<2)throw Error()
await load('pdf.js','PDFLib')
let doc=await PDFLib.PDFDocument.create()
for(let f of files){
if(i==4){let c=await draw(f,0,0,true),jpg=await doc.embedJpg(await (await encode(c)).arrayBuffer())
let scale=Math.min(595/c.width,842/c.height);doc.addPage([c.width*scale,c.height*scale]).drawImage(jpg,{width:c.width*scale,height:c.height*scale})}
else{let src=await PDFLib.PDFDocument.load(await f.arrayBuffer()),pages=src.getPageIndices()
if(i==6)pages=pageNumbers($('#pages').value,src.getPageCount())
for(let p of await doc.copyPages(src,pages))doc.addPage(p)
}}
out.textContent=t[44]+' · '+doc.getPageCount();download(new Blob([await doc.save()],{type:'application/pdf'}),'pdf')
}else if(i==8){
let count=(s,g)=>Array.from(new Intl.Segmenter(t[0],{granularity:g}).segment(s)).filter(x=>g!='word'||x.isWordLike).length
out.textContent=[count(text,'word'),count(text,'grapheme'),text.split('\n').length].map((x,k)=>t[45+k]+' '+x).join(' · ')
}else if(i==16){
const cents=Math.round(number('a')*100),people=number('b')
if(!Number.isSafeInteger(cents)||!Number.isSafeInteger(people)||people<1)throw Error()
const part=Math.floor(cents/people),extra=cents%people
const cash=amount=>(amount/100).toLocaleString(t[0],{minimumFractionDigits:2,maximumFractionDigits:2})
out.textContent=t[59]+' · '+(extra?extra+' × '+cash(part+1)+' + '+(people-extra)+' × '+cash(part):cash(part)+' / 1')
}
else if(i==17)out.textContent=t[29]+' · '+Math.abs(number('b')-number('a'))/86400000
else{
await load('qr.js','qrcode')
let qr=qrcode(0,'M');qr.addData(text);qr.make()
let n=qr.getModuleCount(),s=Math.max(4,Math.floor(800/(n+8))),c=canvas((n+8)*s,(n+8)*s),g=c.getContext('2d')
g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black'
for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(qr.isDark(a,b))g.fillRect((b+4)*s,(a+4)*s,s,s)
out.textContent='';download(await encode(c,'png'),'png')
}
}catch(err){console.error(err);out.textContent=t[40]}finally{form.inert=false}
}
}