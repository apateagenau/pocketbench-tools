'use strict'
async function convertWord(file,toPDF,picture){
if(file.size>40*1024*1024)throw Error('File too large')
if(toPDF){
const frame=document.createElement('iframe')
frame.style.cssText='position:fixed;left:-5000px;top:0;width:1100px;height:1400px;border:0'
frame.setAttribute('sandbox','allow-same-origin')
document.body.append(frame)
try{
const d=frame.contentDocument
d.open();d.write(`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data: blob:; frame-src 'self'"><body></body>`);d.close()
await docx.renderAsync(file,d.body,d.head,{inWrapper:false,renderAltChunks:false,useBase64URL:true,ignoreLastRenderedPageBreak:false,ignoreFonts:true})
await Promise.all([...d.images].map(im=>im.decode().catch(()=>{})))
await d.fonts.ready
let pdf=await PDFLib.PDFDocument.create()
for(let page of d.querySelectorAll('section.docx')){
let h=parseFloat(frame.contentWindow.getComputedStyle(page).minHeight)||1123
let width=page.offsetWidth
if(width>3000||h>4500||!width)throw Error()
for(let y=0;y<page.offsetHeight-1;){
let end=Math.min(y+h,page.offsetHeight)
if(page.offsetHeight-end<3)end=page.offsetHeight
if(end<page.offsetHeight){
for(let p of page.querySelectorAll('p,tr')){
let r=p.getBoundingClientRect(),top=r.top-page.getBoundingClientRect().top
if(top>y+h*.4&&top<end&&top+r.height>end)end=top
}}
let c=await html2canvas(page,{scale:1.5,y,width,height:Math.ceil(end-y),logging:false,backgroundColor:'#fff'})
let jpg=await pdf.embedJpg(c.toDataURL('image/jpeg',.93))
pdf.addPage([width*.75,h*.75]).drawImage(jpg,{x:0,y:(h-end+y)*.75,width:width*.75,height:(end-y)*.75})
c.width=1;y=end
}}
if(!pdf.getPageCount())throw Error()
return {blob:new Blob([await pdf.save()],{type:'application/pdf'}),n:pdf.getPageCount()}
}finally{frame.remove()}
}
const task=PDFReader.getDocument({data:new Uint8Array(await file.arrayBuffer()),useSystemFonts:true,useWasm:false,isEvalSupported:false})
task.onPassword=()=>task.destroy()
try{
const pdf=await task.promise,zip=new JSZip()
const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/',r=ns+'officeDocument/2006/relationships',rels=ns+'package/2006/relationships'
let body='',images=''
for(let k=1;k<=pdf.numPages;k++){
let page=await pdf.getPage(k),text=picture?[]:(await page.getTextContent()).items
let line='',lines=[],last
for(let item of text){
if(!item.str)continue
let y=item.transform[5]
if(last!=null&&Math.abs(y-last)>Math.max(3,item.height*.55)){lines.push(line);line=''}
line+=item.str;last=y
if(item.hasEOL){lines.push(line);line=''}
}
lines.push(line)
if(k>1)body+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
if(lines.join('').trim()){
for(let s of lines.filter(v=>v.trim())){
s=s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
body+='<w:p>'+(/[\u0590-\u08ff]/.test(s)?'<w:pPr><w:bidi/></w:pPr>':'')+'<w:r><w:t xml:space="preserve">'+s+'</w:t></w:r></w:p>'
}
}else{
let v=page.getViewport({scale:1}),viewport=page.getViewport({scale:1700/Math.max(v.width,v.height)}),c=document.createElement('canvas')
c.width=Math.ceil(viewport.width);c.height=Math.ceil(viewport.height)
await page.render({canvasContext:c.getContext('2d'),viewport}).promise
zip.file('word/media/p'+k+'.jpg',c.toDataURL('image/jpeg',.92).split(',')[1],{base64:true})
let scale=Math.min(6300000/v.width,8700000/v.height),x=Math.round(v.width*scale),y=Math.round(v.height*scale)
images+='<Relationship Id="im'+k+'" Type="'+r+'/image" Target="media/p'+k+'.jpg"/>'
body+=`<w:p><w:r><w:drawing><wp:inline><wp:extent cx="${x}" cy="${y}"/><wp:docPr id="${k}" name="Page ${k}"/><a:graphic><a:graphicData uri="${ns}drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${k}" name="Page ${k}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="im${k}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${x}" cy="${y}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
}
page.cleanup()
}
zip.file('[Content_Types].xml',xml+`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`)
zip.file('_rels/.rels',xml+`<Relationships xmlns="${rels}"><Relationship Id="r1" Type="${r}/officeDocument" Target="word/document.xml"/></Relationships>`)
zip.file('word/_rels/document.xml.rels',xml+`<Relationships xmlns="${rels}">${images}</Relationships>`)
zip.file('word/document.xml',xml+`<w:document xmlns:w="${ns}wordprocessingml/2006/main" xmlns:r="${r}" xmlns:wp="${ns}drawingml/2006/wordprocessingDrawing" xmlns:a="${ns}drawingml/2006/main" xmlns:pic="${ns}drawingml/2006/picture"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>`)
return {blob:await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),n:pdf.numPages}
}finally{await task.destroy()}
}