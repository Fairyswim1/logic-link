import test from 'node:test'
import assert from 'node:assert/strict'
import {levels,practice} from '../levels.mjs'
import {tasks} from '../assessment/bank.mjs'
import {mathHtml} from '../math-text-source.mjs'
import {books} from '../high/books.mjs'
import {proofFigure} from '../high/diagrams.mjs'

test('middle school headings contain the claim, formula or construction',()=>{
 for(const item of [...levels,practice,...tasks]){
  assert.match(item.title,/=|다$|작도$/,item.id)
  assert.doesNotMatch(mathHtml(item.title),/katex-error|undefined/)
 }
 assert.match(mathHtml(levels.find(l=>l.id==='book-38').title),/mfrac/)
})
test('all geometry proofs and visual arguments have an illustrated prompt',()=>{
 let count=0
 for(const b of books){
  const svg=proofFigure(b.id)
  if(b.course==='G'||b.unit==='B1'||b.unit==='C2'||b.method==='기하적 증명')assert.ok(svg,b.id)
  if(!svg)continue
  count++
  assert.match(svg,/role="img" aria-label="[^"]+"/,b.id)
  assert.doesNotMatch(svg,/undefined|NaN|Infinity|<script|href=/)
 }
 assert.equal(count,25)
 assert.equal(proofFigure('nonexistent'),'')
})
test('the cube centroid is both the mean of B, D, E and one third along AG',()=>{
 const svg=proofFigure('G3-m124-1m4sszs')
 const marks=[...svg.matchAll(/<circle [^>]*cx="([^"]+)" cy="([^"]+)"[^>]*><text [^>]*>([A-HM])<\/text>/g)]
 const p=Object.fromEntries(marks.map(([,x,y,n])=>[n,[Number(x),Number(y)]]))
 assert.equal(marks.length,9)
 for(const k of [0,1]){
  assert.ok(Math.abs(p.M[k]*3-p.B[k]-p.D[k]-p.E[k])<1e-9)
  assert.ok(Math.abs(p.M[k]*3-2*p.A[k]-p.G[k])<1e-9)
 }
})
