import test from 'node:test'
import assert from 'node:assert/strict'
import {books,subjects,units} from '../high/books.mjs'
import {start,inspect,moveCard,check,solution,nextHint,stars} from '../engine.mjs'
import {mathHtml} from '../math-text-source.mjs'

test('every book has a distinct address, lesson and printable math',()=>{
 assert.equal(books.length,53)
 assert.equal(new Set(books.map(b=>b.id)).size,books.length)
 assert.equal(new Set(books.map(b=>b.course)).size,7)
 assert.deepEqual(new Set(books.map(b=>b.unit)),new Set(Object.keys(units)))
 assert.ok(!books.some(b=>b.id==='B1-b19-ox2tr2'))
 for(const b of books){
  assert.ok(subjects[b.course]&&units[b.unit]&&b.method)
  assert.ok(b.cards.every(c=>c.valid))
  assert.ok(b.cards.length>=3)
  for(const text of [b.goal,b.problem,...b.cards.flatMap(c=>[c.text,c.reason].filter(Boolean)),nextHint(b,[])]){
   assert.ok(text&&!mathHtml(text).includes('katex-error'))
   assert.doesNotMatch(text,/미래엔|비상교육|[0-9]+쪽|\//)
   assert.equal(text.split('@').length%2,1)
  }
 }
})
test('high school notation in prompts, steps and hints',()=>{
 for(const b of books){
  const texts=[b.goal,b.problem,...b.cards.flatMap(c=>[c.text,c.reason])]
  const order=[]
  for(const id of solution(b)){
   texts.push(nextHint(b,order))
   order.push(id)
  }
  const content=texts.join(' ')
  assert.doesNotMatch(content,/\\(?:binom|nmid|mathbb|exists|subseteq|notin)\b|f'_[+-]|\\vec\{[A-Z]{2}\}/,b.id)
  if(b.unit!=='F2')assert.doesNotMatch(content,/\\mid\b/,b.id)
  if(b.course!=='G')assert.doesNotMatch(content,/벡터|내적/,b.id)
 }
 assert.ok(books.some(b=>b.goal.includes('P(A\\mid B)')))
 assert.ok(books.some(b=>b.goal.includes('{}_n\\mathrm{C}_r')))
})
test('independent path enumeration for every high school proof',()=>{
 for(const book of books){
  const valid=book.cards.filter(c=>c.valid)
  const paths=[]
  function walk(left,order){
   if(!left.length){
    if(order.every((id,i)=>valid.find(c=>c.id===id).requires.every(dep=>order.slice(0,i).includes(dep))))paths.push(order)
    return
   }
   for(const c of left)walk(left.filter(x=>x!==c),order.concat(c.id))
  }
  walk(valid,[])
  assert.ok(paths.length,book.id)
  for(const order of paths)assert.ok(inspect(book,order).ok)
  assert.ok(paths.some(p=>p.join()===solution(book).join()))
  assert.equal(inspect(book,[valid.at(-1).id]).kind,'dependency')
  for(const id of paths[0])assert.equal(inspect(book,paths[0].filter(x=>x!==id)).ok,false)
  const saved=JSON.parse(JSON.stringify(start(book)))
  let state=saved
  for(let i=0;i<3;i++)state=check(book,state)
  assert.ok(state.locked)
  state=start(book)
  assert.ok(nextHint(book,[]))
  for(const id of paths[0])state=moveCard(state,id,'order')
  assert.equal(stars(check(book,state)),3)
 }
})
test('independent checks for induction, binomial identities and derivative bounds',()=>{
 let sq=0,cube=0,t=0
 for(let n=1;n<50;n++){
  sq+=n*n;cube+=n**3;t+=1/(n*(n+1))
  assert.equal(sq,n*(n+1)*(2*n+1)/6)
  assert.equal(cube,(n*(n+1)/2)**2)
  assert.ok(Math.abs(t-n/(n+1))<1e-12)
  for(const x of [-2n,-1n,1n,2n]){
   let v=0n,c=1n
   for(let k=0n;k<=BigInt(n);k++){v+=c*x**k;c=c*(BigInt(n)-k)/(k+1n)}
   assert.equal(v,(1n+x)**BigInt(n))
  }
 }
 for(let j=-100;j<=100;j++){
  const x=j/10
  assert.ok(Math.exp(x)>=1+x)
 }
})