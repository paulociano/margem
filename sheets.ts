import {type Snapshot} from './sync'
import {parseBackup,serialize,type Book} from './storage'
export function sync(version='',changes?:Book[]):Promise<Snapshot>{
 return new Promise((resolve,reject)=>{
 (window as any).google.script.run.withFailureHandler((e:any)=>reject(new Error(e.message))).withSuccessHandler((v:Snapshot)=>{
 try{resolve({...v,books:parseBackup(serialize(v.books))})}catch{reject(new Error('Dados inválidos na planilha.'))}
 }).estante(version,changes?JSON.stringify(JSON.parse(serialize(changes)).books):'')
 })
}
