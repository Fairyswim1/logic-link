import {books,subjects,units} from './books.mjs'
import {start,moveCard,check,nextHint,stars,inspect} from '../engine.mjs'
import {mathHtml,escapeHtml} from '../math-text.mjs'
import {createProofBoard} from '../dnd-board.mjs'
import {bindSoundControls} from '../sound.mjs'

import {mountProofFigure} from './diagrams.mjs'
const drawFigure=mountProofFigure()
const $=selector=>document.querySelector(selector)
// Measure unscaled KaTeX after layout and font load. Scale only expressions wider
// than the entire text column. Ordinary expressions wrap between Korean phrases.
export function fitMath(root=document){
 const spans=[...root.querySelectorAll('.inline-math')].filter(el=>el.offsetWidth)
 for(const el of spans)el.style.removeProperty('--fit')
 const sizes=spans.map(el=>{
  const parent=el.parentElement, style=getComputedStyle(parent)
  const space=parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-3
  const width=el.getBoundingClientRect().width
  return space>0&&width>space?Math.max(.1,space/width*.992):1
 })
 spans.forEach((el,i)=>{if(sizes[i]<1)el.style.setProperty('--fit',sizes[i]+'em')})
}
let scheduled=0
function queueFit(){
 cancelAnimationFrame(scheduled)
 scheduled=requestAnimationFrame(()=>fitMath())
}
window.addEventListener('resize',queueFit)
document.fonts.ready.then(queueFit)
document.fonts.addEventListener('loadingdone',queueFit)
const sound=bindSoundControls('logic-link:high:sound')
const board=createProofBoard($('#proof-board'))
const storage='logic-link:high:1'
let db={records:{},drafts:{}},book,state,historyStack=[],filtered=[]
try{
 const saved=JSON.parse(localStorage.getItem(storage))
 if(saved?.records&&saved?.drafts)db=saved
}catch{$('#storage').hidden=false}
function save(){
 try{localStorage.setItem(storage,JSON.stringify(db))}
 catch{$('#storage').hidden=false}
}
const local=location.protocol==='file:'
const readParams=()=>new URLSearchParams(local?location.hash.slice(1):location.search)
function address(changes){
 const params=readParams()
 for(const [key,v] of Object.entries(changes))v?params.set(key,v):params.delete(key)
 const url=new URL(location.href)
 if(local)url.hash=params.toString()
 else url.search=params.toString()
 return url
}
function navigate(changes,replace=false){
 const url=address(changes)
 if(url.href!==location.href)history[replace?'replaceState':'pushState']({},'',url)
}
const byId=id=>books.find(b=>b.id===id)
const best=b=>db.records[b.id]?.best||0
function open(b){
 if(!b)return
 navigate({book:b.id})
 route()
}
function shelf(){
 navigate({book:null})
 route()
}
$('#library').onclick=$('#back').onclick=shelf
$('#clear').onclick=()=>{navigate({book:null,course:null,unit:null,query:null,method:null,status:null});route()}
for(const method of new Set(books.map(b=>b.method)))$('#method').add(new Option(method,method))
const filters=['unit','method','status','query']
function filterControls(){
 const p=readParams()
 const course=subjects[p.get('course')]?p.get('course'):''
 const ids=Object.keys(units).filter(id=>id.startsWith(course))
 const unit=ids.includes(p.get('unit'))?p.get('unit'):''
 $('#unit').replaceChildren(new Option('모든 단원',''),...ids.map(id=>new Option((course?'':subjects[id[0]]+' · ')+id[1]+'. '+units[id],id)))
 for(const k of filters)$('#'+k).value=k==='unit'?unit:p.get(k)||''
 const menu=$('#subjects')
 menu.replaceChildren()
 for(const [key,name] of Object.entries({'':'전체',...subjects})){
  const group=books.filter(b=>!key||b.course===key)
  const button=document.createElement('button')
  button.innerHTML=name+' <small>'+group.filter(best).length+'/'+group.length+'</small>'
  button.setAttribute('aria-pressed',String(key===course))
  button.dataset.subject=key
  button.onclick=()=>{navigate({course:key,unit:null,query:null,method:null});route()}
  menu.append(button)
 }
}
function list(){
 queueFit()
 const params=readParams()
 const course=params.get('course')
 const unit=$('#unit').value,method=$('#method').value,status=$('#status').value
 const words=$('#query').value.toLowerCase().trim().split(/\s+/)
 filtered=books.filter(b=>{
  if(Object.hasOwn(subjects,course)&&course!==b.course||unit&&b.unit!==unit)return false
  if(method&&method!==b.method)return false
  if(status==='복원 완료'&&!best(b)||status==='미완성'&&best(b)||status==='다시 도전'&&!(db.records[b.id]?.mistakes||db.records[b.id]?.hints))return false
  const text=[b.title,b.subject,b.goal,b.problem,b.chapter,b.method].join(' ').toLowerCase()
  return words.every(word=>text.includes(word))
 })
 const done=books.filter(best).length
 $('#done').textContent=done+' / '+books.length
 $('#progress').max=books.length
 $('#progress').value=done
 $('#stars').textContent='★ '+books.reduce((s,b)=>s+best(b),0)+'개 수집'
 const recent=filtered.find(b=>b.id===db.recent&&!best(b))
 const target=recent||filtered.find(b=>!best(b))||filtered[0]
 $('#continue').hidden=!target
 if(target){
  $('#continue').textContent=(recent?'이어서 풀기':best(target)?'다시 풀기':'첫 증명 시작하기')+'  ›'
  $('#continue').onclick=()=>open(target)
 }
 $('#count').textContent=(units[unit]||subjects[course]||'전체 서고')+' · '+filtered.length+'편'
 $('#books').replaceChildren()
 for(const b of filtered){
  const a=document.createElement('a')
  a.className='volume'+(best(b)?' restored':'')
  a.dataset.book=b.id
  const url=address({book:b.id})
  a.href=url
  const mark=best(b)?'★'.repeat(best(b)):(db.drafts[b.id]?'진행 중':b.cards.length+'단계')
  a.innerHTML='<div><span>'+b.subject+' · '+b.chapter+'</span><b>'+mark+'</b></div><h3><span>'+mathHtml(b.goal)+'</span></h3><small>'+escapeHtml(b.title)+' · '+b.method+'</small><i aria-hidden="true">›</i>'
  a.setAttribute('aria-label',b.title+' · '+b.method)
  a.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   history.replaceState({scroll:scrollY},'',location.href)
   open(b)
  }
  $('#books').append(a)
 }
 if(!filtered.length)$('#books').textContent='조건에 맞는 책이 없어요. 다른 단원이나 검색어를 선택해 보세요.'
}
for(const id of filters){
 const node=$('#'+id)
 node[id==='query'?'oninput':'onchange']=()=>{
  navigate({[id]:node.value},true)
  list()
 }
}
function restoreDraft(d){
 if(!d||!Array.isArray(d.pool)||!Array.isArray(d.order))return start(book)
 // Earlier saves may contain two retired cards, even in a submitted order.
 const keep=id=>id!=='x'&&id!=='y'
 const pool=d.pool.filter(keep),order=d.order.filter(keep)
 const ids=[...pool,...order]
 if(ids.length!==book.cards.length||new Set(ids).size!==ids.length||
    !book.cards.every(c=>ids.includes(c.id))||(d.won&&!inspect(book,order).ok))return start(book)
 let feedback=d.feedback
 if(feedback?.kind==='hint')feedback={kind:'hint',message:nextHint(book,order)}
 else if(feedback?.kind==='invalid')feedback=null
 return {...d,pool,order,feedback}
}
function route(){
 filterControls()
 list()
 book=byId(readParams().get('book'))
 drawFigure(book)
 $('#game').hidden=!book
 $('#shelf').hidden=!!book
 $('#library').hidden=!book
 document.title=(book?book.title:'고등학교 증명 서고')+' · 로직 링크'
 if(!book){scrollTo(0,history.state?.scroll||0);return}
 state=restoreDraft(db.drafts[book.id])
 db.recent=book.id
 historyStack=[]
 $('#tag').textContent=[book.subject,book.chapter,book.title,book.method].join(' · ')
 $('#title').innerHTML=mathHtml(book.goal)
 $('#problem').innerHTML=mathHtml(book.problem)
 $('#note').value=db.records[book.id]?.note||''
 $('#tutorial').hidden=books.some(best)
 paint()
 scrollTo(0,0)
}
function paint(){
 queueFit()
 db.drafts[book.id]=state
 save()
 board({level:book,state,onMove:move})
 const note=document.querySelector('#pool-panel .board-note')
 if(note)note.textContent='카드를 누르거나 끌어서 옮기세요.'
 const count=book.cards.length
 $('#lives').textContent=state.won?'★'.repeat(stars(state)):'남은 기회 '+(3-state.failures)
 $('#attempts').textContent='근거 '+state.order.length+' / '+count+'장　·　힌트 '+state.hints+'회'
 $('#feedback').innerHTML=mathHtml(state.feedback?.message||'모든 카드를 증명 순서대로 놓으세요.')
 $('#feedback').className=state.feedback?.kind||''
 $('#hint').disabled=state.locked
 $('#undo').disabled=!historyStack.length||state.locked
 $('#reset').hidden=state.locked
 $('#check').textContent=state.locked?'다시 도전':'증명 확인'
 $('.dock').hidden=state.won
 $('#reward').hidden=!state.won
 if(state.won){
  $('#result').textContent='복원 성공  '+'★'.repeat(stars(state))
  $('#review').textContent=(state.hints?'힌트와 함께 완성했어요. 다음에는 스스로 이어 보세요.':'스스로 증명을 완성했어요.')+'  최고 기록 '+'★'.repeat(best(book))
  $('#next').textContent=filtered.some(b=>b.id!==book.id&&!best(b))?'다음 증명 ›':'서고로 돌아가기'
 }
}
function move(id,to,index){
 if(state.won||state.locked)return
 historyStack.push({order:state.order,pool:state.pool})
 state=moveCard(state,id,to,index)
 sound.play('select')
 paint()
}
function tap(e){
 const card=e.target.closest('[data-card]')
 if(!card||e.target.closest('button')||e.defaultPrevented||document.body.classList.contains('proof-dragging'))return
 move(card.dataset.card,card.dataset.in==='order'?'pool':'order')
}
$('#proof-board').addEventListener('click',tap)
$('#proof-board').addEventListener('keydown',e=>{if(e.key==='Enter')tap(e)})
$('#undo').onclick=()=>{
 if(!historyStack.length)return
 state={...state,...historyStack.pop(),feedback:null}
 paint()
}
function record(){
 return db.records[book.id]??={best:0,mistakes:0,hints:0,attempts:0}
}
$('#hint').onclick=()=>{
 if(state.locked||state.won)return
 state.hints++
 record().hints++
 state.feedback={message:nextHint(book,state.order),kind:'hint'}
 paint()
}
function reset(){
 const fresh=start(book)
 if(!state.won&&!state.locked){
  fresh.failures=state.failures
  fresh.hints=state.hints
 }
 state=fresh
 historyStack=[]
 paint()
 scrollTo(0,0)
}
$('#reset').onclick=$('#retry').onclick=reset
$('#check').onclick=()=>{
 if(state.locked){reset();return}
 state=check(book,state)
 const r=record()
 r.attempts++
 if(state.won)r.best=Math.max(r.best,stars(state))
 else r.mistakes++
 sound.play(state.won?'win':'error')
 paint()
 if(state.won)$('#reward').scrollIntoView({block:'center'})
}
$('#note').oninput=e=>{record().note=e.target.value;save()}
$('#next').onclick=()=>{
 const i=filtered.indexOf(book)
 const next=[...filtered.slice(i+1),...filtered.slice(0,i)].find(b=>!best(b))
 next?open(next):shelf()
}
window.addEventListener('popstate',route)
route()
