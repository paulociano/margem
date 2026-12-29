import initial from './curadoria.json'
import {type Book} from './storage'
type Card=typeof initial[number]&{img?:string}
let catalog:Card[]=initial
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s*\(.*$/,'').replace(/[^a-z0-9]/g,'')
const key=(b:{t:string,a:string})=>norm(b.t)+'|'+norm(b.a)
export const card=(b:Book)=>catalog.find(c=>key(c)===key(b))
export async function updateCatalog(){
 try{
 const r=await fetch('https://raw.githubusercontent.com/paulociano/margem/google-sheets/curadoria.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5500)})
 if(!r.ok)return false
 const list=await r.json()
 if(!Array.isArray(list)||list.length<initial.length||!list.every(c=>c&&['t','a','hook','synopsis','why','pace','isbn','checked'].every(k=>typeof c[k]==='string'&&c[k])&&/^\d{13}$/.test(c.isbn)&&(!c.img||/^https:\/\//.test(c.img))&&Array.isArray(c.prices)&&c.prices.every((p:any)=>Number.isInteger(p.cents)&&p.cents>0&&typeof p.type==='string'&&new URL(p.url).protocol==='https:')))return false
 catalog=list;return true
 }catch{return false}
}
export function round(rows:Book[]){
 const data=rows.slice()
 let active=0
 for(let i=0;i<data.length;i++)if(data[i].s==='Sugestão'&&++active>3)data[i]={...data[i],s:'Reserva'}
 if(active)return data
 const seen=new Set(data.map(key)),ids=new Set(data.map(b=>String(b.id)))
 const queue=data.filter(b=>b.s==='Reserva')
 for(const c of catalog){
 const id='livro-'+c.isbn
 if(!seen.has(key(c))&&!ids.has(id)){
 queue.push({t:c.t,a:c.a,id,s:'Reserva',source:'ISBN '+c.isbn,img:c.img||'https://covers.openlibrary.org/b/isbn/'+c.isbn+'-L.jpg?default=false'})
 seen.add(key(c));ids.add(id)
 }
 if(queue.length>=3)break
 }
 if(queue.length<3)return data
 for(const b of queue.slice(0,3)){
 const i=data.indexOf(b)
 data[i<0?data.length:i]={...b,s:'Sugestão'}
 }
 return data
}
export function patch(rows:Book[],changes:Book[]){
 const base=round(rows),map=new Map(base.map(b=>[String(b.id),b]))
 const del:Book[]=[]
 for(const b of changes){
 const id=String(b.id)
 if(b.s==='Removido'){
 if(map.get(id)?.s==='Sugestão')map.set(id,{...b,s:'Dispensado'})
 else {map.delete(id);del.push(b)}
 }else map.set(id,b)
 }
 return [...del,...round([...map.values()]).filter(b=>!rows.includes(b))]
}
