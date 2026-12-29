import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const bundle=await build({entryPoints:['sync.ts'],bundle:true,write:false,format:'esm'})
const {proposal,applied}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const workflow=readFileSync('.github/workflows/acervo.yml','utf8')
assert.match(workflow,/issue.user.id == 45455561 && github.event.sender.id == 45455561/)
const src=workflow.split("<<'JS'\n")[1].split('\n          JS')[0].replace(/^.*import .*$/m,'').replace(/^.*const \{issue\} = JSON.*$/m,'')
const run=new (async()=>{}).constructor('fetch','issue','process',src)
let snapshot={sha:'original',books:[]},closed=[],warnings=[]
async function mock(url,opts){
 const body=opts.body&&JSON.parse(opts.body)
 if(opts.method==='PATCH'){closed.push(body.state);return Response.json({})}
 if(opts.method==='POST'){warnings.push(body.body);return Response.json({})}
 if(opts.method==='GET')return Response.json({sha:snapshot.sha,content:Buffer.from(JSON.stringify({format:'margem-v1',books:snapshot.books})).toString('base64')})
 assert.equal(opts.method,'PUT')
 assert.equal(body.branch,'acervo')
 assert.equal(body.sha,snapshot.sha)
 assert.ok(url.endsWith('/repos/paulociano/margem/contents/estante.json'))
 snapshot={sha:snapshot.sha+'x',books:JSON.parse(Buffer.from(body.content,'base64')).books}
 return Response.json({})
}
const send=p=>run(mock,{number:1,body:new URL(p.href).searchParams.get('body')||p.body},{env:{}})
const item={t:'Livro de teste · ação & memória',a:'Autoria',id:'test',s:'Quero ler',date:1,n:'Exemplo com linhas\n& aspas " e +',img:'https://example.org/capa.jpg?a=1&b=2'}
const first=proposal(snapshot,[item])
assert(!first.copy)
await send(first)
assert(applied(snapshot.books,first))
assert.equal(snapshot.books[0].n,item.n)
await assert.rejects(send(first))
assert.equal(warnings.length,1)
const change=proposal(snapshot,[{...item,s:'Lido',date:2}])
await send(change)
assert(applied(snapshot.books,change))
const remove=proposal(snapshot,[{...item,s:'Removido'}])
await send(remove)
assert.equal(snapshot.books.length,0)
const batch=proposal(snapshot,Array.from({length:20},(_,id)=>({...item,id})))
assert(batch.copy)
await send(batch)
assert.equal(snapshot.books.length,20)
assert.equal(closed.length,4)
console.log('OK: inclusão, conflito, edição, remoção, importação')
