const assert=require('node:assert/strict'),{PDFDocument}=require('pdf-lib')
async function validate(p,i){
const data=await p.evaluate(async i=>{
let text=document.querySelector('#result').innerText
let result={text,locale:t[0],value:document.querySelector('#result textarea')?.value}
if([0,1,2,20,50,51,52,53].includes(i)){
const image=document.querySelector('#result img')
await image.decode()
const blob=await (await fetch(image.src)).blob()
result.image=[image.naturalWidth,image.naturalHeight,blob.type,blob.size]
if(i===53){
let c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight
let g=c.getContext('2d');g.drawImage(image,0,0);let d=g.getImageData(0,0,c.width,c.height).data
result.gray=true
for(let k=0;k<d.length;k+=4)if(d[k]!==d[k+1]||d[k]!==d[k+2]){result.gray=false;break}
}
}
return result
},i)
const {text,locale,value,image}=data
const fmt=x=>Number(x.toPrecision(12)).toLocaleString(locale,{maximumSignificantDigits:12})
const conversions=[[1000,'m'],[1000,'g'],[10000,'m²'],[1000,'mL'],[33.8,'°F'],[3.6,'km/h'],[60,'min'],[1000,'kB'],[100,'kPa'],[3600,'kJ']]
if(i>=24&&i<34){
let [n,unit]=conversions[i-24]
assert(text.endsWith(fmt(n)+' '+unit),text)}
if(i===16)assert(text.endsWith((10).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})+' / 1'),text)
if(i===17)assert(text.endsWith(' · 12'),text)
if(i===8)assert(text.endsWith(' 1')&&text.includes(' 11 · ')&&text.includes(' 2 · '),text)
const expected={36:'b\na\nb',37:'b-a-b',39:'b × 2\na × 1',41:'b\na\nb',43:'A − B\na\n\nB − A\n\n\nA ∩ B\nb',46:'"x"\n"1"',48:'b%0Aa%0Ab'}
if(expected[i])assert.equal(value,expected[i])
if(i===40)assert.deepEqual(value.split('\n').sort(),['a','b','b'])
if(i===44)assert.deepEqual(JSON.parse(value),{a:2})
if(i===45)assert.deepEqual(JSON.parse(value),[{name:'M,M',qty:'2'}])
if(i>=56){
let expected=[fmt(16),fmt(-75)+'%',fmt(64),'1 h 30 min',fmt(3)+' · '+fmt(2),'4 : 1'][i-56]
assert(text.endsWith(expected),text)}
if(image){
let [w,h,type,size]=image
assert(size>0);assert.equal(type,i===0?'image/jpeg':'image/png')
if(i===0)assert(size<=50000)
else if(i===20)assert(w===h&&h>=200)
else if(i===1)assert.deepEqual([w,h],[300,218])
else if(i===50)assert.deepEqual([w,h],[900,1240])
else assert.deepEqual([w,h],[1240,900])
if(i===53)assert(data.gray)}
if([4,5,6,54,55].includes(i)){
let bytes=await p.evaluate(async()=>Array.from(new Uint8Array(await (await fetch(document.querySelector('.download').href)).arrayBuffer())))
let pdf=await PDFDocument.load(Uint8Array.from(bytes))
assert.equal(pdf.getPageCount(),({4:2,5:4,6:1,54:1,55:2})[i])
if(i===55)assert.deepEqual(pdf.getPages().map(v=>v.getRotation().angle),[90,0])}
}
module.exports=validate