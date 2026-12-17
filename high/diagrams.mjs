// Small, scalable constructions. All labels and points use the same 340 × 204 coordinates.
const diagrams=new Map()
const add=(id,caption,body)=>diagrams.set(id,{caption,body})
const path=(d,cls='')=>'<path class="'+cls+'" d="'+d+'"/>'
const line=(a,b,cls)=>path('M'+a+' L'+b,cls)
const polygon=(points,cls='wash')=>path('M'+points.join(' L')+' Z',cls)
const circle=([x,y],r,cls='')=>'<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const label=([x,y],name,cls='')=>'<text x="'+x+'" y="'+(y+5)+'" class="'+cls+'">'+name+'</text>'
const point=([x,y],name,dx=0,dy=-14,cls='')=>circle([x,y],3.2,'dot '+cls)+label([x+dx,y+dy],name,cls)
const mid=(a,b)=>a.map((x,i)=>(x+b[i])/2)
const along=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const polar=([x,y],r,deg)=>[x+r*Math.cos(deg*Math.PI/180),y-r*Math.sin(deg*Math.PI/180)]
function arrow(a,b,cls='key'){
 const deg=Math.atan2(a[1]-b[1],b[0]-a[0])*180/Math.PI
 return line(a,b,cls)+path('M'+polar(b,10,deg+153)+' L'+b+' L'+polar(b,10,deg-153),cls)
}
function right(o,a,b,size=10){
 const near=p=>along(o,p,size/Math.hypot(p[0]-o[0],p[1]-o[1]))
 const u=near(a),v=near(b)
 return path('M'+u+' L'+[u[0]+v[0]-o[0],u[1]+v[1]-o[1]]+' L'+v,'mark')
}
function arc(o,r,a,b,cls='key'){
 return path('M'+polar(o,r,a)+' A'+r+','+r+' 0 0 0 '+polar(o,r,b),cls)
}
const axes=(x,y,left=25,top=16,right=310,bottom=185)=>
 arrow([left,y],[right,y],'axis')+arrow([x,bottom],[x,top],'axis')+
 label([right+10,y+4],'x')+label([x-14,top+1],'y')+label([x-12,y+13],'O')

{
 const O=[60,166],A=[268,114],B=[148,32]
 const H=along(O,A,((B[0]-O[0])*208-(B[1]-O[1])*52)/(208**2+52**2))
 add('B1-m25-ijyqy9','밑변 OA와 점 B에서 직선 OA에 내린 수선 BH',
  axes(...O)+polygon([O,A,B])+line(O,A,'key')+line(B,H,'guide')+right(H,B,A)+
  point(A,'A(u, v)',11,-15)+point(B,'B(x, y)',0,-15)+point(H,'H',4,15))
}
const box=path('M37 18H303V186H37Z','frame')+label([54,35],'U')
add('B2-b72-1grzbct','B의 바깥쪽은 모두 A의 바깥쪽에도 속한다.',
 path('M37 18H303V186H37Z','wash')+circle([175,102],73,'paper')+circle([151,110],37,'sand')+
 label([54,35],'U')+label([151,110],'A')+label([203,67],'B')+point([272,82],'x',0,-14,'hot'))
// The circles meet at x=170. Split the lens from the two crescents.
const offset=Math.sqrt(68**2-44**2),T=[170,102-offset],D=[170,102+offset]
const lens='M'+T+' A68 68 0 0 1 '+D+' A68 68 0 0 1 '+T+' Z'
const left=[126,102],rightCenter=[214,102]
const setLabels=label([107,100],'A')+label([233,100],'B')
add('B2-m75-1p9d6g8','칠한 두 영역은 A와 B 중 한 집합에만 속하는 부분이다.',
 box+circle(left,68,'wash')+circle(rightCenter,68,'wash')+path(lens,'paper')+setLabels)
add('F2-m62-gt3zdo','사건 B를 A와 겹치는 부분과 겹치지 않는 부분으로 나눈 그림',
 box+circle(rightCenter,68,'wash')+path(lens,'sand')+circle(left,68)+setLabels+label([170,101],'A∩B','tiny'))
// Remove just the part of A ∩ B that lies in C.
add('B2-b75-1tmna50','집합 C에서 A와 B에 동시에 속하는 부분만 제외한 영역',
 '<defs><clipPath id="set-c"><circle cx="170" cy="132" r="60"/></clipPath></defs>'+
 circle([170,132],60,'wash')+'<g clip-path="url(#set-c)"><g transform="translate(0 -30)">'+path(lens,'paper')+'</g></g>'+
 circle([126,72],68)+circle([214,72],68)+circle([170,132],60)+
 label([99,54],'A')+label([241,54],'B')+label([170,162],'C'))
{
 const A=[54,30],B=[286,30],C=[286,174],D=[54,174],P=[145,84]
 add('B2-b87-1u30irt','점 P에서 네 변까지의 거리와 네 꼭짓점까지의 거리',
  polygon([A,B,C,D])+path('M54 84H286 M145 30V174','guide')+line(A,P,'key')+line(C,P,'key')+
  line(D,P)+line(B,P)+point(A,'A',-13,-9)+point(B,'B',13,-9)+point(C,'C',13,10)+point(D,'D',-13,10)+
  point(P,'P',13,-16)+label([97,97],'x')+label([218,97],'y')+label([133,55],'u')+label([133,134],'v'))
}
add('B2-b90-1wlso0y','네 직사각형 사이에 남은 정사각형의 한 변은 |a−b|이다.',
 path('M90 22H250V182H90Z','wash')+path('M90 22H192V80H90Z M148 124H250V182H148Z','sand')+
 path('M148 80H192V124H148Z','paper')+label([140,11],'a')+label([221,11],'b')+
 label([264,51],'b')+label([264,130],'a')+label([170,102],'|a−b|','tiny'))
{
 const O=[170,102],A=polar(O,85,109),B=polar(O,85,221),C=polar(O,85,319),M=mid(B,C)
 add('C2-m103-ozw3e8','외심 O와 현 BC의 중점 M을 이으면 중심각이 이등분된다.',
  circle(O,85)+polygon([A,B,C])+line(O,B)+line(O,C)+line(O,M,'guide')+right(M,O,C,8)+
  arc(O,24,270,319)+point(A,'A',-12,-5)+point(B,'B',-12,8)+point(C,'C',12,8)+
  point(O,'O',7,-12)+point(M,'M',0,14)+label([187,131],'t','hot')+label([128,119],'R')+label([131,171],'a'))
}
const triangle=polygon([[63,166],[281,166],[146,33]])+point([63,166],'A',-12,9)+point([281,166],'B',12,9)+point([146,33],'C',0,-15)
add('C2-m112-z0ejpo','각 C를 끼고 있는 두 변 a, b와 그 맞은편의 변 c',
 triangle+label([229,95],'a')+label([91,94],'b')+label([172,181],'c')+arc([146,33],23,238,315))
add('E2-m67-1zn0xd','예각삼각형의 세 내각 A, B, C',
 triangle+arc([63,166],29,0,58)+arc([281,166],29,135.4,180)+arc([146,33],26,238,315))

// Two parabolas with equal derivatives of the secant and the midpoint tangent.
for(const rolle of [true,false]){
 const a=[86,143],b=[284,rolle?143:85],c=[185,(a[1]+b[1])/2-77]
 const tangent=(x)=>[x,c[1]+(x-c[0])*(b[1]-a[1])/(b[0]-a[0])]
 const projections=[a,b,c].map(p=>line(p,[p[0],168],'guide')).join('')
 add(rolle?'D2-m82-ztollv':'D2-m83-jfvvzw',rolle?'양 끝의 함숫값이 같을 때 접선이 수평인 점의 예':'두 끝점을 잇는 직선과 평행한 접선의 예',
  axes(46,168)+projections+line(a,b,'helper')+
  path('M'+a+' Q185 '+((a[1]+b[1])/2-154)+' '+b)+line(tangent(121),tangent(249),'key')+
  circle(a,3,'dot')+circle(b,3,'dot')+circle(c,4,'dot hot')+
  label([86,183],'a')+label([185,183],'c','hot')+label([284,183],'b'))
}
add('D3-m133-15qwda0','원점에 대하여 대칭인 두 영역은 넓이가 같고 정적분의 부호가 반대이다.',
 path('M55 164Q122 203 170 101H55Z','sand')+path('M285 38Q218 -1 170 101H285Z','wash')+
 axes(170,101)+path('M55 164Q122 203 170 101Q218 -1 285 38')+
 label([55,86],'−a')+label([285,116],'a')+label([104,137],'−','hot')+label([236,65],'+'))
{
 const O=[170,103],P=polar(O,84,110),Q=polar(O,84,26)
 add('E2-m68-uxsgiv','단위원에서 각 x와 y에 대응하는 두 점 P, Q와 현 PQ',
  circle(O,84)+arrow([58,103],[280,103],'axis')+arrow([170,193],[170,10],'axis')+
  polygon([O,P,Q])+line(P,Q,'key')+arc(O,39,0,110,'helper')+arc(O,23,0,26)+
  point(P,'P',-13,-4)+point(Q,'Q',13,-5)+label([158,117],'O')+label([196,61],'x')+label([219,93],'y','hot'))
}
{
 const curve=Array.from({length:81},(_,i)=>{const x=-2+i*3.45/80;return [174+66*x,167-35*Math.exp(x)]})
 add('E2-m114-o6jm67','지수함수의 그래프와 x가 0인 점에서의 접선',
  axes(174,167)+path('M'+curve.join(' L'))+line([96,167+35*(78/66-1)],[292,132-35*118/66],'key')+
  point([174,132],'1',-12,-14,'hot')+label([300,27],'y = eˣ')+label([275,103],'y = 1+x','hot'))
}

// Oblique views of planes and polyhedra. Dotted edges are hidden or auxiliary.
const plane=(x,y,w=210,h=60,shift=68,cls='wash')=>polygon([[x,y],[x+w,y],[x+w+shift,y-h],[x+shift,y-h]],cls)
add('G2-m61-16h86yg','평면 β에서 만나는 두 직선은 모두 평면 α와 평행하다.',
 plane(33,179)+plane(33,87,210,60,68,'sand')+path('M80 78L260 36 M110 37L230 77')+
 circle([170,57],3,'dot')+label([266,135],'α')+label([272,44],'β'))
{
 const O=[166,128],m=[273,128],n=[220,93],top=[166,24]
 add('G2-m63-1qma7xq','점 O에서 만나는 두 직선 m, n과 이들에 모두 수직인 직선 l',
  plane(20,177,195,98,104)+line([53,128],m)+line([112,163],n)+line(top,O,'key')+line(O,[166,192],'guide')+
  right(O,m,top,13)+right(O,n,top,9)+point(O,'O',-3,18)+label([182,24],'l','hot')+
  label([286,128],'m')+label([234,90],'n')+label([282,96],'α'))
}
function tetra(names,marked,caption,id){
 const [a,b,c,d]=names
 const A=[143,24],B=[228,177],C=[46,143],D=[285,109],M=mid(C,D)
 const body=polygon([A,B,C])+polygon([A,D,B],'sand')+line(C,D,'guide')+
  (marked?polygon([A,M,B],'slice')+line(A,M,'helper')+line(B,M,'helper')+point(M,'M',-12,14):'')+
  line(A,B,'key')+line(C,D,'key behind')+
  point(A,a,-9,-11)+point(B,b,4,14)+point(C,c,-13,4)+point(D,d,13,-3)
 add(id,caption,body)
}
tetra('ABCD',true,'CD의 중점 M과 두 꼭짓점 A, B를 이은 단면 ABM','G2-m64-5yzper')
tetra('OCAB',false,'사면체 OABC에서 서로 마주 보는 두 모서리 OC와 AB','G3-m142-fboytf')
tetra('OABC',false,'정사면체 OABC에서 한 꼭짓점을 공유하지 않는 모서리 OA와 BC','G3-m142-vq11zg')
for(const reverse of [false,true]){
 const P=[208,23],O=[208,113],H=[128,161],L=[275,161]
 add(reverse?'G2-m67-oxgbcz':'G2-m66-m2bb25',reverse?'점 O를 지나고 l에 평행한 보조선 m':'평면 위의 직선 l에 내린 수선 OH와 선분 PH',
  plane(17,187,186,98,120)+polygon([P,O,H],'slice')+
  line([67,161],L)+line(H,O)+line(P,O,reverse?'key':'')+line(P,H,reverse?'':'key')+
  right(O,P,H,13)+right(H,O,L,13)+(reverse?line([136,113],[286,113],'guide')+label([295,113],'m')+right(H,P,L,9):'')+
  point(P,'P',14,-3)+point(O,'O',12,11)+point(H,'H',-4,15)+label([283,161],'l')+label([99,139],'α'))
}
{
 const A=[155,26],O=[155,132],m=[275,132],n=[98,179]
 add('G2-m70-1h1zlzg','두 평면의 교선 m과 점 O에서 m에 수직인 두 직선 AO, n',
  plane(19,184,181,104,121)+polygon([[72,132],[266,132],[266,25],[72,25]],'sand')+
  line([48,132],m)+line(O,n,'helper')+line(O,A,'key')+right(O,A,m,14)+right(O,m,n,14)+
  point(A,'A',-13,13)+point(O,'O',14,14)+label([285,132],'m')+label([86,176],'n')+
  label([287,94],'α')+label([92,45],'β'))
}
{
 const A=[132,22],B=[47,146],C=[291,175],M=mid(B,C),G=along(A,M,2/3)
 add('G3-m124-rpb5kf','변 BC의 중점 M과 세 중선의 교점 G',
  polygon([A,B,C])+line(B,mid(A,C),'guide')+line(C,mid(A,B),'guide')+line(A,M,'key')+
  point(A,'A',-13,-4)+point(B,'B',-12,6)+point(C,'C',14,5)+point(M,'M',0,16)+point(G,'G',15,-13,'hot'))
}
{
 const A=[68,127],B=[234,127],D=[116,182],E=[68,20]
 const plus=(p,q)=>p.map((v,i)=>v+q[i]-A[i])
 const F=plus(B,E),H=plus(D,E),C=plus(B,D),G=plus(C,E),M=along(A,G,1/3)
 add('G3-m124-1m4sszs','A와 이웃한 B, D, E가 만드는 삼각형의 무게중심 M과 대각선 AG',
  polygon([D,C,G,H],'light')+polygon([E,F,G,H],'wash')+polygon([B,C,G,F],'wash')+
  line(E,A,'guide')+line(A,D,'guide')+line(A,B,'guide')+
  polygon([B,D,E],'slice')+line(E,mid(B,D),'guide')+line(B,mid(E,D),'guide')+
  line(A,G,'key behind')+arrow(A,M)+
  point(A,'A',-14,2)+point(B,'B',12,4)+point(C,'C',12,3)+point(D,'D',-10,11)+
  point(E,'E',-13,-1)+point(F,'F',10,-7)+point(G,'G',13,-3)+point(H,'H',-3,-14)+
  point(M,'M',3,-15,'hot'))
}
export function proofFigure(id){
 const item=diagrams.get(id)
 if(!item)return ''
 return '<svg class="proof-sketch" viewBox="0 0 340 204" role="img" aria-label="'+item.caption+'">'+item.body+'</svg>'
}

export function mountProofFigure(){
 const preview=document.querySelector('#diagram')
 const dialog=document.querySelector('#diagram-dialog')
 const content=dialog.querySelector('figure')
 preview.onclick=()=>{
  const svg=preview.querySelector('svg').cloneNode(true)
  const clip=svg.querySelector('clipPath')
  if(clip){
   clip.id='zoom-set-c'
   svg.querySelector('[clip-path]').setAttribute('clip-path','url(#zoom-set-c)')
  }
  const caption=document.createElement('figcaption')
  caption.textContent=svg.getAttribute('aria-label')
  content.replaceChildren(svg,caption)
  dialog.showModal()
 }
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 return book=>{
  if(dialog.open)dialog.close()
  const svg=book?proofFigure(book.id):''
  preview.hidden=!svg
  preview.nextElementSibling.hidden=!!svg
  preview.innerHTML=svg?svg+'<span aria-hidden="true">확대 ↗</span>':''
 }
}
