const FILE='SHEET_ID_HERE'
const keys=['t','a','s','n','source','img','id','date']
const header=['Título','Autor','Situação','Observações','Edição / origem','Capa (URL)','ID','Atualização (ms)']
function access_(){
 const user=Session.getActiveUser().getEmail().toLowerCase()
 if(!(PropertiesService.getScriptProperties().getProperty('MARGEM_EMAILS')||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean).includes(user)||Session.getEffectiveUser().getEmail().toLowerCase()!==user)throw Error('Use uma das contas autorizadas da estante.')
}
function doGet(){
 access_()
 return HtmlService.createHtmlOutput(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(HTML_),'application/x-gzip')).getDataAsString()).setTitle('Margem · Biblioteca pessoal').addMetaTag('viewport','width=device-width, initial-scale=1')
}
function snapshot_(sheet){
 const rows=sheet.getDataRange().getValues()
 if(JSON.stringify(rows.shift().slice(0,8))!==JSON.stringify(header))throw Error('Confira o cabeçalho da planilha.')
 const books=rows.filter(r=>r.some(v=>v!=='')).map(r=>Object.fromEntries(keys.flatMap((k,i)=>r[i]===''&&i>2?[]:[[k,i<6?String(r[i]):r[i]]])))
 check_(books)
 return {books,sha:Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(books)))}
}
function check_(books){
 const seen=new Set()
 for(const b of books){
 if(b.id==null||b.id===''||seen.has(String(b.id))||!b.t.trim()||!['Quero ler','Na estante','Lido','Lendo','Abandonei','Sugestão','Reserva','Dispensado'].includes(b.s)||(b.img&&!/^https:\/\//i.test(b.img)))throw Error('Confira os dados e IDs dos livros.')
 seen.add(String(b.id))
 }
}
function write_(sheet,books){
 check_(books)
 const rows=[header,...books.map(b=>keys.map(k=>typeof b[k]==='string'&&b[k]!==''?"'"+b[k]:b[k]??''))]
 while(rows.length<sheet.getLastRow())rows.push(keys.map(()=>''))
 sheet.getRange(1,1,rows.length,8).setValues(rows)
 SpreadsheetApp.flush()
 return snapshot_(sheet)
}
function estante(version,patch){
 access_()
 const lock=LockService.getScriptLock()
 lock.waitLock(15000)
 try{
 const sheet=SpreadsheetApp.openById(FILE).getSheetById(0)
 const data=snapshot_(sheet)
 if(!patch)return data
 if(data.sha!==version)throw Error('A estante mudou em outro dispositivo. Atualize antes de editar novamente.')
 const books=new Map(data.books.map(b=>[String(b.id),b]))
 for(const b of JSON.parse(patch))b.s==='Removido'?books.delete(String(b.id)):books.set(String(b.id),b)
 return write_(sheet,Array.from(books.values()))
 }finally{lock.releaseLock()}
}
