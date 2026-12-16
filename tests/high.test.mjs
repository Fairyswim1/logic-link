import test from 'node:test'
import assert from 'node:assert/strict'
import {books,subjects,units} from '../high/books.mjs'
import {start,inspect,moveCard,check,solution,nextHint,stars} from '../engine.mjs'
import {mathHtml} from '../math-text-source.mjs'

test('every book has a distinct address, lesson and printable math',()=>{
 assert.equal(books.length,176)
 assert.equal(new Set(books.map(b=>b.id)).size,books.length)
 assert.equal(new Set(books.map(b=>b.course)).size,7)
 for(const b of books){
  assert.ok(subjects[b.course]&&units[b.unit]&&b.sources.every(x=>x.page>0))
  assert.equal(b.cards.filter(c=>!c.valid).length,2)
  assert.ok(b.cards.length>=5)
  for(const text of [b.problem,...b.cards.map(c=>c.text)]){
   assert.ok(text&&!mathHtml(text).includes('katex-error'))
   assert.equal(text.split('@').length%2,1)
  }
 }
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
  for(const card of book.cards.filter(c=>!c.valid))assert.equal(inspect(book,[card.id]).kind,'invalid')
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
 let fac=1,sum=0,sq=0,cube=0,h=0,s=0,t=0
 for(let n=1;n<50;n++){
  fac*=n;sum+=n*(n+1);sq+=n*n;cube+=n**3;h+=1/n;s+=1/n**2;t+=1/(n*(n+1))
  assert.equal(fac>2**n,n>=4)
  assert.equal(sum,n*(n+1)*(n+2)/3)
  assert.equal(sq,n*(n+1)*(2*n+1)/6)
  assert.equal(cube,(n*(n+1)/2)**2)
  assert.ok(Math.abs(t-n/(n+1))<1e-12)
  if(n>=2)assert.ok(s<2-1/n&&h>2*n/(n+1))
  assert.equal((3n**BigInt(2*n)-1n)%8n,0n)
  assert.equal((4n**BigInt(n)-1n)%3n,0n)
  for(const x of [-2n,-1n,1n,2n]){
   let v=0n,c=1n
   for(let k=0n;k<=BigInt(n);k++){v+=c*x**k;c=c*(BigInt(n)-k)/(k+1n)}
   assert.equal(v,(1n+x)**BigInt(n))
  }
 }
 for(let j=-100;j<=100;j++){
  const x=j/10
  assert.ok(3*x**4-4*x**3+1>=0&&x*x>=Math.log(1+x*x)&&Math.exp(x)>=1+x)
  if(x>=1)assert.ok(x**3+8*x>=7*x*x-16)
  if(x>0)assert.ok(x>1-Math.cos(x)&&x>=Math.sin(x))
 }
})