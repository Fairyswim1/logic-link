import A from './A.mjs'
import B from './B.mjs'
import C from './C.mjs'
import D from './D.mjs'
import E from './E.mjs'
import F from './F.mjs'
import G from './G.mjs'

export const subjects={A:'공통수학1',B:'공통수학2',C:'대수',D:'미적분Ⅰ',E:'미적분Ⅱ',F:'확률과 통계',G:'기하'}
export const units={
 A1:'다항식',A3:'경우의 수',
 B1:'도형의 방정식',B2:'집합과 명제',
 C1:'지수함수와 로그함수',C2:'삼각함수',C3:'수열',
 D2:'미분',D3:'적분',
 E1:'수열의 극한',E2:'미분법',F1:'경우의 수',F2:'확률',G2:'공간도형과 공간좌표',G3:'벡터'
}
function format(text){
 const t=text.trim()
 return /[가-힣@]/.test(t)?t:'@'+t+'@'
}
// Each line is an original proof. A leading + puts a step beside its predecessor.
// The next step requires the entire group, allowing either order in a branch.
export function compile(raw){
 const books=[]
 let unit
 for(const line of raw.trim().split(/\r?\n/)){
  if(!line.trim())continue
  if(line.startsWith('#')){unit=line.slice(1).trim();continue}
  const [intro,method,goal,problem,...steps]=line.split(';')
  const [id,...words]=intro.split(' ')
  const title=words.join(' ')
  const course=unit[0]
  let group=[],prev=[]
  const cards=steps.map((step,i)=>{
   const parallel=step.startsWith('+')
   if(!parallel){prev=group;group=[]}
   const id='c'+i
   group.push(id)
   return {id,text:format(parallel?step.slice(1):step),valid:true,requires:[...prev]}
  })
  books.push({id,course,subject:subjects[course],unit,chapter:units[unit],title,method,goal:format(goal),problem:format(problem),cards})
 }
 return books
}
export const books=compile([A,B,C,D,E,F,G].join('\n'))
