const assert=require('node:assert/strict'),fs=require('fs')
const books=require('./estante.json').books
let rows=[]
const sheet={getLastRow:()=>rows.length,getDataRange:()=>({getValues:()=>structuredClone(rows)}),getRange:()=>({setValues:v=>rows=v.map(r=>r.map(x=>typeof x==='string'?x.replace(/^'/,''):x))})}
const SpreadsheetApp={flush(){},openById:()=>({getSheetById:()=>sheet})},Utilities={base64Encode:s=>s,computeDigest:(_,s)=>s,DigestAlgorithm:{}},LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})}
eval(fs.readFileSync('Code.gs','utf8')+`
let a=write_(sheet,books)
assert.deepEqual(JSON.parse(JSON.stringify(a.books)),books.map(x=>Object.fromEntries(Object.entries(x).filter(([k,v])=>v!==''||k==='a'))))
let b=estante(a.sha,JSON.stringify([{id:'xyz',t:'=texto',a:'',s:'Lido'}]))
assert.throws(()=>estante(a.sha,'[]'),/mudou/)
assert.equal(b.books.at(-1).t,'=texto')
assert.deepEqual(estante(b.sha,JSON.stringify([{id:'xyz',s:'Removido'}])),a)
console.log(books.length,'OK')
`)
