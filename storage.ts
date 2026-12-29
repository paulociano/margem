export type Book={id:number|string,t:string,a:string,s:string,n?:string,source?:string,img?:string,date?:number,cover?:string}
export const states=['Na estante','Quero ler','Lendo','Lido','Abandonei']
export function parseBackup(input:string):Book[]{
 const data=JSON.parse(input)
 if(data?.format!=='margem-v1'||!Array.isArray(data.books))throw Error()
 const ids=new Set()
 for(const b of data.books){
  if(!b||!(typeof b.id==='string'||Number.isSafeInteger(b.id))||ids.has(String(b.id))||
    !['a','t'].every(k=>typeof b[k]==='string')||!b.t.trim()||![...states,'Sugestão'].includes(b.s)||
    !['n','source','img','cover'].every(k=>b[k]===undefined||typeof b[k]==='string')||
    (b.img&&!/^https:\/\//i.test(b.img))||(b.cover&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.cover))) throw Error()
  ids.add(String(b.id))
 }
 return data.books
}
const db=new Promise<IDBDatabase>((ok,fail)=>{
 const open=indexedDB.open('margem-biblioteca',1)
 open.onupgradeneeded=()=>open.result.createObjectStore('books',{keyPath:'id'})
 open.onerror=()=>fail(open.error)
 open.onsuccess=()=>ok(open.result)
})
export async function read(){
 const d=await db
 return new Promise<Book[]>((ok,fail)=>{
 const req=d.transaction('books').objectStore('books').getAll()
 req.onsuccess=()=>ok(req.result.sort((a,b)=>(a.position??Infinity)-(b.position??Infinity)))
 req.onerror=()=>fail(req.error)
 })
}
export async function write(books:Book[],replace=false){
 const d=await db
 return new Promise<void>((ok,fail)=>{
 const tx=d.transaction('books','readwrite'),store=tx.objectStore('books')
 tx.oncomplete=()=>ok()
 tx.onabort=()=>fail(tx.error)
 try{
 if(replace)store.clear()
 books.forEach((b,i)=>b.s==='Removido'?store.delete(b.id):store.put(replace?{...b,position:i}:b))
 }catch(e){tx.abort();fail(e)}
 })
}

export function serialize(books:Book[]){
 return JSON.stringify({format:'margem-v1',books:books.map(({id,t,a,s,n,source,img,date})=>({id,t,a,s,n,source,img:img||'',date}))},null,2)
}
