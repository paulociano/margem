import {card} from './rounds'
import type {Book} from './storage'
const real=(n:number)=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export function Feature({book}:{book:Book}){
 const c=card(book)
 const q=encodeURIComponent(c?.isbn||book.t+' '+book.a)
 const offers=c?.prices.slice().sort((a,b)=>Number(a.type==='E-book')-Number(b.type==='E-book')||a.cents-b.cents)||[]
 return <div className="feature">
 {c&&<><h3>Sinopse</h3><p>{c.synopsis}</p><h3>Por que você pode gostar</h3><p>{c.why}</p><aside>{c.pace}</aside></>}
 {book.n&&(!c||!['214','212','215','216'].includes(String(book.id)))&&<p>{book.n}</p>}
 <h3>Onde comprar mais barato</h3>
 {c&&offers.length>0&&<><p className="fine">{offers.length>1?'Menor preço impresso encontrado primeiro':'Preço encontrado'} · {c.checked.split('-').reverse().join('/')} · sem frete</p>
 {offers.map((p,i)=><a key={i} href={p.url} target="_blank" rel="noopener noreferrer"><span>{new URL(p.url).hostname.replace(/^www\./,'')}<small>{p.type} · a partir de</small></span><strong>{real(p.cents)} ↗</strong></a>)}</>}
 <p className="fine">Preços e estoque podem mudar. Confira a edição, o estado e o frete para o seu CEP.</p>
 <a href={'https://www.google.com/search?tbm=shop&gl=br&hl=pt-BR&q='+q} target="_blank" rel="noopener noreferrer">Comparar preços de hoje ↗</a>
 </div>
}
