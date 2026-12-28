'use strict'
function runExtra({i,t,form,add,field,out,clear,download,load,canvas,encode,draw,$}){
const units=[
{km:1000,m:1,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},
{kg:1,g:.001,mg:.000001,t:1000,lb:.45359237,oz:.028349523125,st:6.35029318},
{ha:10000,'m²':1,'km²':1e6,'cm²':.0001,ac:4046.8564224,'ft²':.09290304},
{L:1,mL:.001,'m³':1000,'cm³':.001,'gal US':3.785411784,'gal UK':4.54609,'fl oz US':.0295735295625},
{'°C':1,'°F':1,K:1},{'m/s':1,'km/h':1/3.6,mph:.44704,kn:1852/3600},
{h:3600,min:60,s:1,ms:.001,d:86400,wk:604800},
{MB:1e6,kB:1e3,bit:.125,B:1,GB:1e9,TB:1e12,KiB:1024,MiB:2**20,GiB:2**30,TiB:2**40},
{bar:1e5,kPa:1000,Pa:1,psi:6894.757293,atm:101325,mmHg:133.322387415},
{kWh:36e5,kJ:1000,J:1,Wh:3600,kcal:4184,cal:4.184}][i-24]
const num=(id,label,attr='')=>field(id,label,'type=number required step=any '+attr)
const sel=(id,values,n=0)=>add('<label>'+({from:t[50],to:t[51]}[id]||t[61])+'<select id="'+id+'" dir=ltr>'+values.map((v,k)=>'<option '+(k==n?'selected':'')+'>'+v+'</option>').join('')+'</select></label>')
const area=(id,label,example='')=>add('<label>'+label+'<textarea id="'+id+'" required dir=auto placeholder="'+example.replaceAll('"','&quot;')+'"></textarea></label>')
const angle=()=>sel('rotation',['90°','180°','270°'])
if(units){num('a',t[48],'value=1');sel('from',Object.keys(units));sel('to',Object.keys(units),1)}
else if(i<50){
if(i===48||i===49)sel('mode',i===48?['A B → A%20B','A%20B → A B']:['abc → YWJj','YWJj → abc'])
area('txt',i===43?'A':t[9],({44:'{"n":1}',45:'name,qty\nM,2',46:'[{"id":1}]'})[i]||'')
if(i===38){field('find','A','required');field('replace','A → B','')}
if(i===43)area('other','B')
}else if(i<56){
field('files',t[54],'type=file required accept="'+(i>=54?'application/pdf':'image/png,image/jpeg,image/webp')+'"')
if(i===50||i===55)angle()
if(i===51)sel('axis',['↔','↕'])
if(i===52){for(let axis of ['x','y'])field(axis,axis+' px','type=number required min=0 value=0')
for(let axis of ['w','h'])field(axis,t[axis=='w'?41:42]+' px','type=number required min=1')
$('#files').onchange=async()=>{if(!$('#files').files.length)return
try{let im=await createImageBitmap($('#files').files[0]);$('#w').value=im.width;$('#h').value=im.height;im.close()}catch{out.textContent=t[40]}}}
if(i>=54)field('pages',t[44],'dir=ltr required placeholder="1-3, 5"')
}else if(i===59){field('a',t[50],'type=time required');field('b',t[51],'type=time required')}
else if(i===60)area('txt','1, 2, 6','1, 2, 6')
else{num('a',i===57?t[50]:i===61?'A':t[48]);num('b',i===57?t[51]:i===61?'B':'%',i===58?'min=0 max=100':'')}
add('<button>'+t[36]+'</button>')
form.oninput=clear
function check(x){if(!x)throw Error()}
function parseCSV(text){
let rows=[],row=[],value='',quoted=false,closed=false
text=text.replace(/^﻿/,'').replace(/\r\n?/g,'\n').replace(/\n$/,'')
for(let j=0;j<=text.length;j++){let c=text[j]??'\n'
if(quoted){if(c!='"')value+=c;else if(text[j+1]=='"'){value+='"';j++}else{quoted=false;closed=true}}
else if(c===','||c==='\n'){row.push(value);value='';closed=false;if(c==='\n'){rows.push(row);row=[]}}
else if(c==='"'){check(!closed&&!value);quoted=true}
else{check(!closed);value+=c}}
let keys=rows.shift();check(!quoted&&keys?.length&&new Set(keys).size===keys.length&&keys.every(x=>x.trim()))
return rows.map(r=>{check(r.length===keys.length);return Object.fromEntries(keys.map((k,j)=>[k,r[j]]))})
}
function processText(s){
const lines=s.split('\n'),reverse=$('#mode')?.selectedIndex
switch(i){
case 34:return lines.sort(new Intl.Collator(t[0],{numeric:true}).compare).join('\n')
case 35:return [...new Set(lines)].join('\n')
case 36:return lines.map(v=>v.trim().replace(/\s+/gu,' ')).join('\n').trim()
case 37:return s.normalize('NFC').toLocaleLowerCase(t[0]).trim().replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-|-$/g,'')
case 38:return s.replaceAll($('#find').value,()=>$('#replace').value)
case 39:{let counts=new Map()
for(let v of new Intl.Segmenter(t[0],{granularity:'word'}).segment(s.toLocaleLowerCase(t[0])))if(v.isWordLike)counts.set(v.segment,(counts.get(v.segment)||0)+1)
return [...counts].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' × '+n).join('\n')}
case 40:for(let k=lines.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[lines[k],lines[j]]=[lines[j],lines[k]]}return lines.join('\n')
case 41:return lines.reverse().join('\n')
case 42:return [...new Set(s.match(/[\w.+%-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,63}\b/gi)||[])].join('\n')
case 43:{let a=new Set(lines),b=new Set($('#other').value.split('\n'))
return [[a,b,'A − B'],[b,a,'B − A'],[a,b,'A ∩ B']].map(([left,right,label],k)=>label+'\n'+[...left].filter(x=>right.has(x)===(k===2)).join('\n')).join('\n\n')}
case 44:return JSON.stringify(JSON.parse(s),null,2)
case 45:return JSON.stringify(parseCSV(s),null,2)
case 46:{let arr=JSON.parse(s);check(Array.isArray(arr)&&arr.length&&arr.every(x=>x&&typeof x==='object'&&!Array.isArray(x)))
let keys=[...new Set(arr.flatMap(x=>Object.keys(x)))];check(keys.length&&keys.length*arr.length<2000000)
return [keys,...arr.map(r=>keys.map(k=>Object.hasOwn(r,k)?r[k]:''))].map(row=>row.map(x=>{let v=x==null?'':typeof x==='object'?JSON.stringify(x):String(x);if(typeof x==='string'&&/^\s*[=+@-]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"'}).join(',')).join('\r\n')}
case 47:return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
case 48:return reverse?decodeURIComponent(s):encodeURIComponent(s)
case 49:return reverse?new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),v=>v.charCodeAt(0))):btoa(Array.from(new TextEncoder().encode(s),v=>String.fromCharCode(v)).join(''))
}}
function outputText(value){
out.textContent=t[59]+' · '+value.length
let area=document.createElement('textarea');area.value=value;area.readOnly=true;area.dir='auto';area.setAttribute('aria-label',t[59])
let btn=document.createElement('button');btn.textContent=t[38];btn.onclick=async()=>{try{await navigator.clipboard.writeText(value);btn.textContent=t[39]}catch{area.select()}}
out.append(area,btn);download(new Blob([value],{type:'text/plain;charset=utf-8'}),[44,45].includes(i)?'json':i==46?'csv':'txt')}
form.onsubmit=async e=>{
e.preventDefault();clear();form.inert=true;out.textContent='…'
const a=$('#a')?.valueAsNumber,b=$('#b')?.valueAsNumber,s=$('#txt')?.value,f=$('#files')?.files[0]
const fmt=x=>{check(Number.isFinite(x));return Number(x.toPrecision(12)).toLocaleString(t[0],{maximumSignificantDigits:12})}
try{
let result
if(units){const x=$('#from').value,y=$('#to').value
let n=a*units[x]/units[y]
if(i===28){let c=x==='°F'?(a-32)*5/9:x==='K'?a-273.15:a;check(c>=-273.150000001);n=y==='°F'?c*9/5+32:y==='K'?c+273.15:c}
result=fmt(n)+' '+y}
else if(i<50){outputText(processText(s));return}
else if(i<54){
let img=await draw(f,0,0,false),w=img.width,h=img.height,r=parseInt($('#rotation')?.value)||0
let x=+($('#x')?.value||0),y=+($('#y')?.value||0)
if(i===52){w=+$('#w').value;h=+$('#h').value;check(x+w<=img.width&&y+h<=img.height)}
let c=canvas(r%180?h:w,r%180?w:h),g=c.getContext('2d')
g.translate(c.width/2,c.height/2);g.rotate(r*Math.PI/180)
if(i===51)$('#axis').selectedIndex?g.scale(1,-1):g.scale(-1,1)
g.drawImage(img,x,y,w,h,-w/2,-h/2,w,h)
if(i===53){let p=g.getImageData(0,0,w,h),d=p.data;for(let j=0;j<d.length;j+=4)d[j]=d[j+1]=d[j+2]=.2126*d[j]+.7152*d[j+1]+.0722*d[j+2];g.putImageData(p,0,0)}
out.textContent=c.width+' × '+c.height+' px';download(await encode(c,'png'),'png');return
}else if(i<56){
await load('pdf.js','PDFLib')
const doc=await PDFLib.PDFDocument.load(await f.arrayBuffer()),pages=new Set()
for(let v of $('#pages').value.split(/[,،，]/)){
let m=v.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);check(m)
let l=+m[1],h=+(m[2]||l);check(l>0&&l<=h&&h<=doc.getPageCount());for(let k=l;k<=h;k++)pages.add(k-1)}
let dest=doc
if(i===54){check(pages.size<doc.getPageCount());dest=await PDFLib.PDFDocument.create();for(let p of await dest.copyPages(doc,doc.getPageIndices().filter(k=>!pages.has(k))))dest.addPage(p)}
else for(let k of pages){let p=doc.getPage(k);p.setRotation(PDFLib.degrees((p.getRotation().angle+parseInt($('#rotation').value))%360))}
out.textContent=t[44]+' · '+dest.getPageCount();download(new Blob([await dest.save()],{type:'application/pdf'}),'pdf');return
}else if(i===56)result=fmt(a*b/100)
else if(i===57){check(a!==0);result=fmt((b-a)/a*100)+'%'}
else if(i===58)result=fmt(a*(1-b/100))
else if(i===59){let m=((b-a)/60000+1440)%1440;result=Math.floor(m/60)+' h '+m%60+' min'}
else if(i===60){let vals=s.trim().split(/[,،，;\s]+/).map(Number).sort((a,b)=>a-b);check(vals.length&&vals.every(Number.isFinite));let k=vals.length>>1;result=fmt(vals.reduce((a,b)=>a+b,0)/vals.length)+' · '+fmt(vals.length%2?vals[k]:(vals[k-1]+vals[k])/2)}
else{check([a,b].every(Number.isSafeInteger)&&a>=0&&b>0);let x=a,y=b;while(y)[x,y]=[y,x%y];result=a/x+' : '+b/x}
out.textContent=t[59]+' · '+result
}catch{out.textContent=t[40]}finally{form.inert=false}
}
}