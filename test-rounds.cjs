const {buildSync}=require('esbuild'),assert=require('node:assert/strict')
const mod={}
new Function('module',buildSync({entryPoints:['rounds.ts'],bundle:true,format:'cjs',write:false}).outputFiles[0].text)(mod)
const {round,patch,card}=mod.exports
let data=require('./estante.json').books
const seen=new Set()
for(let i=0;i<12;i++){
 const active=round(data).filter(b=>b.s==='Sugestão')
 assert.equal(active.length,3-i%3)
 const b=active.at(-1)
 assert.ok(card(b)&&!seen.has(b.t))
 seen.add(b.t)
 const changes=patch(data,[{...b,s:i%2?'Removido':'Lido'}])
 const map=new Map(data.map(v=>[v.id,v]))
 for(const item of changes)map.set(item.id,item)
 data=JSON.parse(JSON.stringify([...map.values()]))
}
assert.equal(round(data).filter(b=>b.s==='Sugestão').length,0)
assert.equal(data.filter(b=>b.s==='Dispensado').length,6)
console.log('12 escolhas, sem repetição')
