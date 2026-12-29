'use client'
import {useEffect,useState,useRef} from 'react'
import {Plus,Search,LayoutGrid,List,SlidersHorizontal,X,Check,BookOpen,Bookmark,ChevronDown,Trash2,Pencil,LibraryBig,Compass,Ellipsis,BookCheck} from 'lucide-react'
import {createRoot} from 'react-dom/client'
import {Download,Upload} from 'lucide-react'
import {type Book,states,read,write,parseBackup,serialize} from './storage'
const nav=['Estante','Curadoria'],head=['Minha estante','Curadoria']
const tabs=['Todos','Quero ler','Lendo','Lidos','Abandonei']
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const src=(b:Book)=>b.img||b.cover||''
function Cover({b,show}:{b:Book,show:boolean}){
 const [bad,fail]=useState('')
 return <div className="cover" style={{background:['#375454','#873f33','#57435c','#225840','#ad603d'][String(b.id).charCodeAt(0)%5]}}>{(show||!b.img)&&src(b)&&bad!==src(b)?<img loading="lazy" referrerPolicy="no-referrer" data-edition={typeof b.id==="number"?b.id:""} src={src(b)} alt={'Capa de '+b.t} onError={()=>fail(src(b))}/>:<div className="plain"><BookOpen/><strong>{b.t}</strong><small>{b.a}</small></div>}</div>
}
export default function App(){
 const [all,set]=useState<Book[]>([]),[section,go]=useState(0),[tab,filter]=useState(0),[query,q]=useState(''),[list,view]=useState(false),[order,sort]=useState('Recentes'),[menu,toggle]=useState(false),[chosen,choose]=useState<Book|null>(null),[edit,form]=useState(false),[busy,wait]=useState(false),[msg,say]=useState(''),[error,err]=useState(''),[ready,init]=useState(false),[limit,more]=useState(30)
 const [show,showCovers]=useState(()=>localStorage.getItem('margem-capas')==='sim')
 function toggleCovers(){
 if(!show&&!confirm('Carregar capas externas? Os servidores das imagens recebem os pedidos das capas visíveis. Você pode desativar esta opção a qualquer momento.'))return
 localStorage.setItem('margem-capas',show?'não':'sim');showCovers(!show)
 }
 const dialog=useRef<HTMLDialogElement>(null)
 const pick=useRef<HTMLInputElement>(null)
 useEffect(()=>{read().then(data=>{set(data);init(true)}).catch(()=>say('Armazenamento indisponível. Permita dados locais e recarregue.'))},[])
 async function restore(file:File){
  if(!ready||busy)return
  wait(true)
  try{
   const data=parseBackup(await file.text())
   if(all.length&&!confirm('Substituir os '+all.length+' registros deste navegador pelos '+data.length+' do arquivo? Exporte antes se quiser guardar a versão atual.'))return
   await write(data,true);set(data);change(0);say('Importação concluída · '+data.length+' registros')
  }catch{say('Não foi possível importar. Confira o arquivo do Margem e o espaço disponível.')}finally{wait(false)}
 }
 async function backup(){
  try{
   const books=await read()
   if(books.some(b=>b.cover&&!b.img)&&!confirm('O JSON usa apenas links. As capas incorporadas sem endereço não serão exportadas. Continuar?'))return
   const url=URL.createObjectURL(new Blob([serialize(books)],{type:'application/json'}))
   const link=document.createElement('a');link.href=url;link.download='Margem-'+new Date().toISOString().slice(0,10)+'.json';link.click()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
  }catch{say('Erro ao exportar a estante.')}
 }
 useEffect(()=>{if(msg&&ready){const t=setTimeout(()=>say(''),3200);return()=>clearTimeout(t)}},[msg,ready])
 function open(b:Book,editing=false){err('');choose(b);form(editing);dialog.current?.showModal()}
 function change(i:number){go(i);filter(0);q('');more(30);toggle(false)}
 async function save(b:Book,s=b.s){
 if(!ready||busy)return
 const item={...b,s,date:Date.now(),t:b.t.trim(),a:b.a.trim()}
 if(!item.t)return err('Informe o título.')
 if(item.img&&!/^https:\/\//i.test(item.img))return err('Use um link de imagem com https.')
 if(all.some(x=>x.id!==item.id&&x.s!=='Removido'&&norm(x.t)===norm(item.t)&&norm(x.a)===norm(item.a))&&!all.some(x=>x.id===item.id&&x.t===item.t))return err('Este título já está na biblioteca.')
 wait(true);err('')
 try{
 await write([item])
 set(x=>[...(s==='Removido'?[]:[item]),...x.filter(v=>v.id!==item.id)]);dialog.current?.close();say(s==='Removido'?'Livro removido':item.t+' · '+s)
 if(edit&&s!=='Removido')change(s==='Sugestão'?1:0)
 }catch{err('Não foi possível salvar. Tente novamente.')}finally{wait(false)}
 }
 const visible=all.filter(b=>b.s!=='Removido'&&(section===1?b.s==='Sugestão':b.s!=='Sugestão'))
 const matches=visible.filter(b=>(!tab||b.s===(tab===3?'Lido':tabs[tab]))&&norm(b.t+' '+b.a).includes(norm(query.trim()))).sort((a,b)=>order==='Recentes'?(b.date||0)-(a.date||0):order==='Título'?a.t.localeCompare(b.t,'pt'):a.a.localeCompare(b.a,'pt'))
 const b=chosen
 const add=()=>open({id:crypto.randomUUID(),t:'',a:'',s:section===1?'Sugestão':tab===3?'Lido':tabs[tab]&&tab?tabs[tab]:'Quero ler'},true)
 return <>
 <header><div className="wrap bar"><button className="logo" onClick={()=>change(0)}><img src="./favicon.svg" width="39" height="39" alt=""/>Margem</button>
 <nav>{nav.map((name,i)=>{const Icon=[LibraryBig,Compass][i];return <button key={i} className={section===i?'current':''} onClick={()=>change(i)}><Icon/>{name}</button>})}</nav>
 <div className="backups"><button className="capas" aria-pressed={show} onClick={toggleCovers}>{show?'Ocultar capas':'Exibir capas'}</button><input type="file" hidden ref={pick} accept=".json,application/json" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)restore(file)}}/>
 <button disabled={!ready||busy} onClick={()=>pick.current?.click()} aria-label="Importar estante" title="Importar estante"><Upload/><span>Importar</span></button>
 <button disabled={!ready||busy||!all.length} onClick={backup} aria-label="Exportar estante" title="Exportar estante"><Download/><span>Exportar</span></button></div></div></header>
 <main className="wrap" onClick={()=>menu&&toggle(false)}>
 <div className="heading"><h1>{head[section]}</h1><button className="primary add" onClick={add}><Plus/>Adicionar<span> livro</span></button></div>
 {section===1&&<p className="intro">Edições de livraria escolhidas a partir das suas leituras.</p>}
 <div className="tools">{section===0?<div className="tabs">{tabs.map((t,i)=><button className={tab===i?'on':''} key={i} onClick={()=>{filter(i);more(30)}}>{t}{tab===i&&<span>{matches.length}</span>}</button>)}</div>:<span>{matches.length} {matches.length===1?'livro':'livros'}</span>}
 <div className="actions"><label className="search"><Search/><input placeholder="Buscar título ou autor" value={query} onChange={e=>{q(e.target.value);more(30)}}/>{query&&<button aria-label="Limpar" onClick={()=>q('')}><X/></button>}</label>
 <div className="sort"><button className="icon" aria-label="Ordenar" onClick={e=>{e.stopPropagation();toggle(!menu)}}><SlidersHorizontal/></button>{menu&&<div className="menu">{['Recentes','Título','Autor'].map(s=><button key={s} onClick={()=>sort(s)}>{s}{order===s&&<Check/>}</button>)}</div>}</div>
 <div className="switch"><button className={!list?'sel':''} onClick={()=>view(false)} aria-label="Grade"><LayoutGrid/></button><button className={list?'sel':''} onClick={()=>view(true)} aria-label="Lista"><List/></button></div></div></div>
 <div className={section===1&&!list?'suggestions':list?'rows':'grid'}>
 {matches.slice(0,limit).map(book=><button key={book.id} className="book" onClick={()=>open(book)}>
 <Cover show={show} b={book}/><div className="info">{section===1&&<small>{book.source||'Curadoria'}</small>}<div className="title"><strong>{book.t}</strong><Ellipsis/></div><div className="author">{book.a||'Autoria não informada'}</div>
 {section===1?<><p>{book.n}</p><b>Ver opções</b></>:<div className={'status '+(book.s==='Lido'?'read':'')}>{book.s==='Lido'?<BookCheck/>:book.s==='Lendo'?<BookOpen/>:<Bookmark/>}{book.s}</div>}</div>
 </button>)}</div>
 {!all.length&&ready?<div className="welcome"><BookOpen/><h2>Traga sua biblioteca</h2><p>Importe o arquivo JSON do Margem ou adicione seu primeiro livro. Os dados ficam neste navegador. Ative “Exibir capas” para carregar as imagens dos links.</p><button disabled={busy} className="primary" onClick={()=>pick.current?.click()}><Upload/>Importar estante</button></div>:ready&&!matches.length&&<div className="empty"><BookOpen/><h2>{query?'Nenhum resultado':section===1?'Sugestões em dia':'Nenhum livro aqui ainda'}</h2>{query?<button onClick={()=>q('')}>Limpar busca</button>:<button onClick={add}>{'Adicionar livro'}</button>}</div>}
 {matches.length>limit&&<button className="more" onClick={()=>more(limit+30)}>Mostrar mais <ChevronDown/></button>}
 <footer>Os dados ficam neste navegador. Exporte uma cópia antes de trocar de dispositivo ou limpar os dados do site.</footer></main>
 <dialog ref={dialog} onClick={e=>{if(e.target===dialog.currentTarget)dialog.current?.close()}}><div className="pad">
 <button className="close icon" aria-label="Fechar" onClick={()=>dialog.current?.close()}><X/></button>
 {b&&(edit?<form onSubmit={e=>{e.preventDefault();save(b)}}><h2>{all.some(v=>v.id===b.id)?'Editar livro':'Adicionar livro'}</h2>
 {([['t','Título'],['a','Autor ou autora'],['img','Link da capa (https://…)']] as const).map(([k,l])=><label key={k}>{l}<input required={k==='t'} maxLength={k==='img'?2000:180} type={k==='img'?'url':'text'} value={b[k]||''} onChange={e=>choose({...b,[k]:e.target.value})}/></label>)}
 <label>Destino<select value={b.s} onChange={e=>choose({...b,s:e.target.value})}>{[...states,'Sugestão'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Observação<textarea maxLength={1200} value={b.n||''} onChange={e=>choose({...b,n:e.target.value})}/></label>
 <button className="primary" disabled={!ready||busy}>Salvar livro</button>
 {all.some(v=>v.id===b.id)&&<button className="remove" type="button" onClick={()=>{if(confirm('Remover este livro da biblioteca?'))save(b,'Removido')}}><Trash2/>Remover livro</button>}</form>:<>
 <div className="summary"><Cover show={show} b={b}/><div><small>{b.source||b.s}</small><h2>{b.t}</h2>{b.a}</div></div>
 {b.n&&<p>{b.n}</p>}
 <h3>{b.s==='Sugestão'?'Adicionar à minha biblioteca':'Organizar livro'}</h3>
 <div className="options">{(b.s==='Sugestão'?['Quero ler','Lendo','Lido']:states).map(v=><button disabled={busy||!ready} key={v} className={v===b.s?'primary':''} onClick={()=>save(b,v)}>{b.s===v&&<Check/>}{v==='Lido'&&b.s==='Sugestão'?'Já li':v==='Lido'&&b.s!=='Lido'?'Concluir leitura':v}</button>)}</div>
 <button className="edit" onClick={()=>form(true)}><Pencil/>Editar livro</button></>)}
 {error&&<p role="alert">{error}</p>}</div></dialog>
 {msg&&<div role="status" className="toast">{msg}</div>}
 </>
}

createRoot(document.getElementById('root')!).render(<App/>)
