import {buildSync} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const id=process.argv[2]
if(!id||!/^[-_a-zA-Z0-9]{20,}$/.test(id))throw Error('Informe o ID da planilha')
const read=f=>readFileSync(f,'utf8')
const compress=s=>gzipSync(s).toString('base64')
const js=buildSync({entryPoints:['google.tsx'],bundle:true,minify:true,jsx:'automatic',legalComments:'inline',write:false}).outputFiles[0].text
const html='<!doctype html><html lang="pt-BR"><head><base target="_top"><style>'+read('style.css')+'</style></head><body><div id="root"></div><script>'+js.replaceAll('SHEET_ID_HERE',id).replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
let code=read('Code.gs').replaceAll('SHEET_ID_HERE',id)+"\nconst HTML_='"+compress(html)+"'\n"
if(process.argv[3]){
const books=JSON.parse(read(process.argv[3])).books
code+=`function importar_(){
 const sheet=SpreadsheetApp.openById(FILE).getSheetById(0)
 if(sheet.getLastRow())throw Error('Planilha já preenchida')
 const books=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode('${compress(JSON.stringify(books))}'),'application/x-gzip')).getDataAsString())
 const saved=write_(sheet,books)
 if(saved.books.length!==books.length||books.some((b,i)=>keys.some(k=>(saved.books[i][k]??'')!==(b[k]??''))))throw Error('Confira a importação')
 sheet.setFrozenRows(1)
 sheet.getRange(1,1,1,8).setBackground('#154f40').setFontColor('#ffffff').setFontWeight('bold')
 ;[300,200,125,380,250,230,140,150].forEach((w,i)=>sheet.setColumnWidth(i+1,w))
 sheet.getRange(2,1,books.length,8).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP)
 console.log(saved.books.length+' registros conferidos')
}`
}
writeFileSync('Margem.gs',code)
