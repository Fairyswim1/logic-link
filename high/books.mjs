import {misconception} from './errors.mjs'
import A from './A.mjs'
import B from './B.mjs'
import C from './C.mjs'
import D from './D.mjs'
import E from './E.mjs'
import F from './F.mjs'
import G from './G.mjs'

export const subjects={A:'공통수학1',B:'공통수학2',C:'대수',D:'미적분Ⅰ',E:'미적분Ⅱ',F:'확률과 통계',G:'기하'}
export const units={
 A1:'다항식',A2:'방정식과 부등식',A3:'경우의 수',
 B1:'도형의 방정식',B2:'집합과 명제',B3:'함수와 그래프',
 C1:'지수함수와 로그함수',C2:'삼각함수',C3:'수열',
 D1:'함수의 극한과 연속',D2:'미분',D3:'적분',
 E1:'수열의 극한',E2:'미분법',E3:'적분법',F1:'경우의 수',F2:'확률',G2:'공간도형과 공간좌표',G3:'벡터'
}
const traps={
 A1:['한 값에서 결과가 같으면 두 다항식은 언제나 같다.','한 점에서 일치하는 두 다항식도 다른 곳에서 달라질 수 있어요.'],
 A2:['실수 계수 방정식의 모든 근은 실수이다.','실수 계수라도 음수의 제곱근처럼 실수가 아닌 근이 가능해요.'],
 A3:['같은 대상을 순서만 바꿔 뽑아도 항상 다른 조합이다.','순열은 순서를 구별하지만 조합에서는 같은 선택이에요.'],
 B1:['좌표가 다르면 두 점 사이의 거리는 각 좌표 차의 합이다.','유클리드 거리는 좌표 차의 제곱합에 제곱근을 씌워요.'],
 B2:['명제의 역이 참이면 원래 명제도 항상 참이다.','원래 명제와 동치인 것은 대우예요. 역은 따로 확인해야 해요.'],
 B3:['식의 모양이 다르면 정의역과 관계없이 다른 함수다.','정의역과 공역이 같고 모든 입력에서 출력이 일치하는지 확인하세요.'],
 C1:['음의 지수는 거듭제곱의 값이 음수라는 뜻이다.','밑이 0이 아닐 때 음의 지수는 역수를 뜻해요.'],
 C2:['두 삼각형은 한 각이 같으면 언제나 닮음이다.','한 각만으로는 다른 두 각을 정할 수 없어요.'],
 C3:['첫 단계와 그다음 두 단계가 맞으면 귀납 단계가 증명된다.','임의의 단계에서 다음 단계로 넘어가는 논증이 필요해요.'],
 D1:['구간에서 연속인 함수는 같은 값을 두 번 가질 수 없다.','연속성이 일대일 대응을 보장하지는 않아요.'],
 D2:['함수가 한 점에서 연속이면 그 점에서 반드시 미분가능하다.','절댓값 함수의 원점을 생각해 보세요.'],
 D3:['정적분은 항상 양수이므로 부호를 무시할 수 있다.','축 아래에 있는 부분은 정적분에 음수로 반영돼요.'],
 E1:['일반항이 0으로 수렴하기만 하면 급수도 반드시 수렴한다.','조화급수처럼 항이 0으로 가도 발산할 수 있어요.'],
 E2:['각의 합에 대한 사인값은 두 사인값의 합이다.','덧셈정리에는 코사인 인수도 들어가요.'],
 E3:['치환할 때에는 적분 변수의 이름만 변경하면 된다.','미분 인자와 정적분의 구간도 변환해야 해요.'],
 F1:['이항전개에서 서로 다른 항의 계수는 언제나 다르다.','양 끝 항의 이항계수는 모두 1이에요.'],
 F2:['사건의 순서를 바꿔도 조건부확률은 항상 같다.','조건이 된 사건의 확률이 분모에 들어가므로 달라질 수 있어요.'],
 G2:['공간에서 두 직선이 만나지 않으면 두 직선은 평행하다.','평면이 다르면 꼬인 위치일 수도 있어요.'],
 G3:['두 벡터의 크기가 같으면 두 벡터가 같다.','크기뿐 아니라 방향도 확인하세요.']
}
const alternate=[
 ['특수한 예 하나에서 성립하므로 모든 경우에 성립한다.','예 하나만으로 일반 명제를 입증할 수 없어요.'],
 ['결론을 가정해 조건을 얻었으니 원래 명제가 참이다.','역방향만으로 부족해요. 각 변형이 동치인지 확인하세요.'],
 ['반례를 아직 찾지 못했으므로 주장이 참이다.','반례를 찾지 못했다는 사실만으로는 증명이 되지 않아요.']
]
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
  const [intro,problem,...steps]=line.split(';')
  const [src,...words]=intro.split(' ')
  const title=words.join(' ')
  const sources=src.split(',').map(x=>({publisher:x[0]==='m'?'미래엔':'비상교육',page:Number(x.slice(1))}))
  const course=unit[0]
  const id=unit+'-'+src.split(',')[0]+'-'+Array.from(title).reduce((s,c)=>(s*31+c.codePointAt(0))>>>0,0).toString(36)
  let group=[],prev=[]
  const cards=steps.map((step,i)=>{
   const parallel=step.startsWith('+')
   if(!parallel){prev=group;group=[]}
   const id='c'+i
   group.push(id)
   return {id,text:format(parallel?step.slice(1):step),valid:true,requires:[...prev]}
  })
  const [text,reason]=traps[unit]
  cards.push({id:'x',valid:false,requires:[],text,reason})
  const extra=misconception(title,problem)||alternate[books.length%alternate.length]
  cards.push({id:'y',valid:false,requires:[],text:extra[0],reason:extra[1]})
  books.push({id,course,subject:subjects[course],unit,chapter:units[unit],sources,title,problem:format(problem),cards})
 }
 return books.sort((a,b)=>a.unit.localeCompare(b.unit)||a.sources[0].page-b.sources[0].page)
}
export const books=compile([A,B,C,D,E,F,G].join('\n'))
export const sourceText=b=>b.sources.map(x=>x.publisher+' '+x.page+'쪽').join(' · ')
