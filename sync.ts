import {parseBackup,serialize,type Book} from './storage'
import {decode} from './codec'

const endpoint='https://api.github.com/repos/paulociano/margem/contents/estante.json'
const branch='acervo'
export type Snapshot={books:Book[],sha:string}
export async function pull():Promise<Snapshot>{
 try{
 const response=await fetch(endpoint+'?ref='+branch,{cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)})
 if(!response.ok)throw Error()
 const data=await response.json()
 if(data.sha&&data.content&&data.encoding==='base64')return {sha:data.sha,books:parseBackup(decode(data.content))}
 }catch{}
 const raw=await fetch('https://raw.githubusercontent.com/paulociano/margem/acervo/estante.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(18000)}).catch(()=>null)
 if(!raw?.ok)throw Error('Sem resposta do GitHub. Confira a conexão e atualize a estante.')
 return {books:parseBackup(await raw.text()),sha:'cached'}
}
export type Proposal={href:string,body:string,copy:boolean,changes:Book[],sha:string}
export function proposal(snapshot:Snapshot,changes:Book[]):Proposal{
 if(!snapshot.sha||snapshot.sha==='cached')throw Error('Essa cópia pode estar desatualizada. Clique em Atualizar antes de editar.')
 if(changes.some(b=>b.cover&&!b.img))throw Error('Use links de capas no lugar das imagens incorporadas.')
 if(!changes.length||changes.length>500)throw Error('Escolha de 1 a 500 alterações por vez.')
 const clean=JSON.parse(serialize(changes)).books
 const data=JSON.stringify({format:'margem-patch-v1',sha:snapshot.sha,changes:clean},null,2)
 if(data.length>64000)throw Error('Divida esta importação em arquivos menores.')
 const body='~~~json\n'+data+'\n~~~'
 const title=changes.length===1?'[Margem] '+(changes[0].s==='Removido'?'Remover livro':'Salvar livro'):'[Margem] Importar '+changes.length+' livros'
 const url=new URL('https://github.com/paulociano/margem/issues/new')
 url.searchParams.set('title',title)
 url.searchParams.set('body',body)
 const copy=url.href.length>5500
 if(copy)url.searchParams.delete('body')
 return {href:url.href,body,copy,changes:clean,sha:snapshot.sha}
}
export function applied(books:Book[],patch:Proposal){
 return patch.changes.every(b=>{
 const saved=books.find(v=>String(v.id)===String(b.id))
 return b.s==='Removido'?!saved:!!saved&&saved.t===b.t&&saved.s===b.s&&saved.a===b.a&&(saved.img||'')===(b.img||'')&&(saved.n||'')===(b.n||'')&&(!b.date||b.date===saved.date)
 })
}
export function mergeLocal(current:Book[],local:Book[]){
 const byId=new Map(current.map(b=>[String(b.id),b]))
 const normalize=(s:string)=>s.trim().toLocaleLowerCase('pt-BR')
 const names=new Set(current.map(b=>normalize(b.t)+'|'+normalize(b.a)))
 let changed=0
 for(const b of local){
 const id=String(b.id),old=byId.get(id),name=normalize(b.t)+'|'+normalize(b.a)
 if(!old&&names.has(name))continue
 if(!old||(b.date||0)>(old.date||0)){
 byId.set(id,{...old,...b,img:b.img||old?.img||''})
 names.add(name);changed++
 }
 }
 return {books:[...byId.values()],changed}
}
