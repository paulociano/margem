import {parseBackup,serialize,type Book} from './storage'
import {decode,encode,base64} from './codec'

const endpoint='https://api.github.com/repos/paulociano/margem/contents/estante.json'
const branch='acervo'
export type Snapshot={books:Book[],sha:string}
function failure(status:number){
 return new Error(status===401?'Token inválido ou expirado. Reconecte o GitHub.':
 status===403||status===429?'GitHub sem permissão ou limite de acesso atingido. Confira o token ou aguarde.':
 status===409||status===422?'O acervo mudou em outro dispositivo. Atualize a estante antes de tentar novamente.':
 status===404?'Estante indisponível. Verifique o acesso ao repositório.':'O GitHub não confirmou a operação. Atualize antes de tentar novamente.')
}
async function request(token:string,body?:object){
 const headers:Record<string,string>={Accept:'application/vnd.github+json'}
 if(token)headers.Authorization='Bearer '+token
 if(body)headers['Content-Type']='application/json'
 let response:Response
 try{
 response=await fetch(endpoint+(body?'':'?ref='+branch),{headers,cache:'no-store',redirect:'error',credentials:'omit',method:body?'PUT':'GET',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(25000)})
 }catch{throw Error('Sem resposta do GitHub. Confira a conexão e atualize a estante.')}
 if(!response.ok)throw failure(response.status)
 return response.json()
}
export async function pull(token:string):Promise<Snapshot>{
 let data
 try{data=await request(token)}
 catch(e){
  if(token)throw e
  const raw=await fetch('https://raw.githubusercontent.com/paulociano/margem/acervo/estante.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(18000)}).catch(()=>null)
  if(!raw?.ok)throw e
  return {books:parseBackup(await raw.text()),sha:'cached'}
 }
 if(!data.sha||!data.content||data.encoding!=='base64')throw Error('Não foi possível carregar a estante completa.')
 return {sha:data.sha,books:parseBackup(decode(data.content))}
}
export async function publish(snapshot:Snapshot,books:Book[],token:string):Promise<Snapshot>{
 if(token&&token.length>10&&serialize(books).includes(token))throw Error('O token não pode ser publicado.')
 if(!token)throw Error('Autorize a edição no GitHub para salvar.')
 if(!snapshot.sha||snapshot.sha==='cached')throw Error('Atualize a estante antes de salvar.')
 if(books.some(b=>b.cover&&!b.img))throw Error('Há capas incorporadas sem link. Importe o JSON com links de imagens.')
 const content=base64(encode(serialize(books)))
 if(content.length>1330000)throw Error('A estante ultrapassou o limite desta versão. Use apenas links de capas.')
 const result=await request(token,{branch,sha:snapshot.sha,message:'Atualiza biblioteca do Margem',content})
 if(!result.content?.sha)throw Error('Atualize para conferir a alteração no GitHub.')
 return {books,sha:result.content.sha}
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
