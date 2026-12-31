// Try it, for every puzzle that isn't the FTO, the Megaminx or the 3x3 Beginner pages (those are in goals.js and megaui.js).
// it's the same idea: it never looks at your moves, only at what's finished when you're done.
// each puzzle can list what's finished right now. the goal is whatever the demo finishes, and nothing that was already finished can get lost.
{
const same3=(a,b)=>dot(a,b)>.99,side=b=>b.n.map(x=>Math.round(x)).join(),cube=()=>Number.isInteger(pid)
const cubies=(s,n)=>{const m=new Map();s.forEach((b,i)=>{const k=b.p.map(x=>Math.round(Math.max(1-n,Math.min(n-1,x*n)))).join();m.has(k)?m.get(k).push(i):m.set(k,[i])});return [...m.values()]}
const most=a=>{const n={};let best;for(const c of a){n[c]=(n[c]||0)+1;if(!best||n[c]>n[best])best=c}return [best,n[best]||0]}

// ---------------------------------------------------------------- cubes
// everything there is to know about a cube: how done each center is, which edges are joined up, and which pieces are home
function look(s,n){
 const by={};s.forEach(b=>{if(b.t==='center')(by[side(b)]??=[]).push(b)})
 const mid={},centers={},normal={}
 for(const [k,list] of Object.entries(by)){
  const [c,many]=most(list.map(b=>b.c)),own=n%2?list.find(b=>Math.hypot(...cross(b.p,b.n))<.01).c:null
  for(const col of new Set(list.map(b=>b.c))){const x=list.filter(b=>b.c===col).length;if(x>(centers[col]||0)&&(!own||own===col))centers[col]=x}
  // the side counts as this color once its center's finished. on a 5x5 or 7x7 the middle one always tells you
  mid[k]=own||(many===list.length?c:null);if(mid[k])normal[mid[k]]=list[0].n
 }
 const full=Object.values(by)[0]?.length||0,edges={},homes=new Set(),spots=cubies(s,n)
 const slots={}
 for(const ix of spots){
  if(ix.length===1)continue
  const cs=ix.map(i=>s[i].c).sort().join(''),home=ix.every(i=>mid[side(s[i])]===s[i].c)
  if(ix.length===3){if(home)homes.add(cs);continue}
  const sl=ix.map(i=>side(s[i])).sort().join('|');(slots[sl]??=[]).push({cs,home,first:ix.map(i=>side(s[i])+s[i].c).sort().join()})
 }
 for(const list of Object.values(slots)){if(new Set(list.map(x=>x.first)).size>1)continue;edges[list[0].cs]=1;if(list[0].home)homes.add(list[0].cs)}
 return {centers,full,edges:new Set(Object.keys(edges)),homes,normal,mid}
}
// are the finished centers the right way round from each other?
const around=(v,cols)=>{const o=[];for(let i=0;i<cols.length;i++)for(let j=i+1;j<cols.length;j++){o.push(Math.round(dot(v.normal[cols[i]]||[9,9,9],v.normal[cols[j]]||[9,9,9])));for(let k=j+1;k<cols.length;k++)o.push(Math.round(dot(cross(v.normal[cols[i]]||[9,9,9],v.normal[cols[j]]||[9,9,9]),v.normal[cols[k]]||[9,9,9])))}return o.join()}
const word=c=>colorWord(c)||'',say2=a=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' and '+a.at(-1)
const pair=cs=>{const e=cs.find(c=>c.length===2),c=cs.find(c=>c.length===3);return cs.length===2&&e&&c&&[...e].every(x=>c.includes(x))?e:null}
const pieceName=cs=>say2([...cs].map(word))+(cs.length===3?' corner':' edge')
const listed=(cs,what)=>pair(cs)?'the '+say2([...pair(cs)].map(word))+' pair in its slot':cs.length<3?say2(cs.map(c=>'the '+pieceName(c)))+' '+what:cs.length+' '+(cs.every(c=>c.length===3)?'corners':cs.every(c=>c.length===2)?'edges':'pieces')+' '+what
const topOn=(s,v,what)=>{const to=Object.keys(v.mid).find(k=>v.mid[k]==='U');return s.every(b=>b.c!=='U'||!what.includes(b.t)||side(b)===to)}

function cubeGoal2(a,end,lit,key){
 const n=pid,A=look(a,n),E=look(end,n),rest=[]
 if(solvedNow(n,end))return {ok:s=>solvedNow(n,s),say:'a solved '+playSet().name}
 const routeName=method.name,oll=/^(Sune|Anti-Sune|Bow tie|T shape|U shape|Pi|H shape|Orient the corners|Read the top)$/.test(key)
 const lastCross=/^(Yellow cross|Orient the edges|OLL parity)$/.test(key),done=o=>[...o].filter(c=>c[0]!=='U'&&!c.includes('U'))
 // ---- 2x2. no centers, so go by which corners agree with each other
 if(n===2){
  const face=(s,c)=>{const l=s.filter(b=>b.c===c);return l.every(b=>same3(b.n,l[0].n))}
  if(routeName==='Ortega'&&key==='Make one face')return {ok:s=>face(s,'D'),say:'one side all '+word('D')+'. The colors round it don’t matter yet'}
  if(oll)return {ok:s=>face(s,'U')?face(s,'D')||'broken':false,say:'all yellow on top'}
  const at=(s,list)=>matches(s,end,new Set(list)),bits=cubies(end,2),of=f=>bits.filter(f).flat()
  if(/^Placing/.test(key)){
   // every corner in its own spot, whichever way it's twisted
   const spots=s=>allHolds(2).some(w=>{const t=w?apply(2,s,w):s,by=new Map(cubies(t,2).map(ix=>[ix.map(i=>side(t[i])).sort().join('|'),ix.map(i=>t[i].c).sort().join('')]));return bits.every(ix=>by.get(ix.map(i=>side(end[i])).sort().join('|'))===ix.map(i=>end[i].c).sort().join(''))})
   return {ok:s=>spots(s)?at(s,of(ix=>ix.some(i=>end[i].c==='D')))||'broken':false,say:'all four yellow corners in the right spots. They can be twisted'}
  }
  // the first layer: the lit corner has to be in, and the white ones that were already in have to still be there
  const white=bits.filter(ix=>ix.some(i=>end[i].c==='D')),was=white.filter(ix=>at2(a,end,ix,white)),now=white.filter(ix=>at2(end,end,ix,white))
  const need=key==='Your first pair'?bits.filter(ix=>ix.some(i=>lit.has(i))):now
  return {ok:s=>at(s,need.flat()),say:key==='Your first pair'?'the lit corners side by side, with their colors matching':'the '+word('D')+' corner in, so the whole '+word('D')+' side’s done and the colors round it match'}
 }
 // ---- the last bits of Roux, where the middle can be anywhere
 if(routeName==='Roux'){
  const bits=cubies(end,3),home=ix=>ix.every(i=>axes[end[i].c]&&same3(end[i].n,axes[end[i].c])),set=f=>new Set(bits.filter(f).flat())
  const block=c=>ix=>ix.length>1&&ix.some(i=>end[i].c===c)&&!ix.some(i=>end[i].c==='U')
  if(key==='First block'){const g=set(ix=>block('L')(ix)||ix.length===1&&end[ix[0]].c==='L');return {ok:s=>matches(s,end,g),say:'the whole block on the left'}}
  const both=set(ix=>block('L')(ix)||block('R')(ix)||ix.length===1&&'LR'.includes(end[ix[0]].c)),g=new Set(both)
  if(key==='Second block')return {ok:s=>matches(s,end,g),say:'a block on the right to match the one on the left'}
  const corners=set(ix=>ix.length===3);corners.forEach(i=>g.add(i))
  if(/^CMLL/.test(key))return {ok:s=>matches(s,end,corners)?matches(s,end,both)||'broken':false,say:'the four top corners solved, and both blocks still there'}
  if(key==='Orient six edges'){
   // yellow or white facing up or down on all six, with a yellow or white center on top
   const good=s=>{const v=look(s,3),ends=Object.keys(v.mid).filter(k=>'UD'.includes(v.mid[k]));return cubies(s,3).filter(ix=>ix.length===2&&ix.some(i=>'UD'.includes(s[i].c))).every(ix=>ix.some(i=>'UD'.includes(s[i].c)&&ends.includes(side(s[i]))))}
   return {ok:s=>good(s)?matches(s,end,g)||'broken':false,say:'yellow or white on the top or bottom of all six edges'}
  }
  const lr=set(ix=>ix.some(i=>'LR'.includes(end[i].c)));return {ok:s=>matches(s,end,lr),say:'the left and right sides all one color'}
 }
 // ---- turning one edge over: the two bits have swapped heights and everything else is how it was
 if(key==='Flip a working edge'){
  const keep=Object.keys(E.centers).filter(c=>E.centers[c]===E.full&&A.centers[c]===A.full)
  return {ok:s=>matches(s,end,lit)?keep.every(c=>look(s,n).centers[c]===E.full)||'broken':false,say:'the lit edge upside down, so its two colors have swapped sides'}
 }
 const fullC=o=>Object.keys(o.centers).filter(c=>o.centers[c]===o.full),litC=[...new Set([...lit].filter(i=>end[i].t==='center').map(i=>end[i].c))]
 // which kinds of thing is this page about?
 const about={centers:n>3,edges:n>3&&!/center|bar|Bar|Gaps|gaps|loose tile|One corner each|One side each|Work from the middle/.test(key),homes:null}
 if(/cross/i.test(key)&&!lastCross)about.homes=c=>c.length===2&&c.includes('D')
 else if(n===3||oll||lastCross||/F2L|parity/i.test(key))about.homes=c=>!c.includes('U')
 const cGain=n>3?(about.edges?fullC(E).filter(c=>A.centers[c]!==A.full):litC.filter(c=>E.centers[c]>(A.centers[c]||0))):[],cKeep=n>3?fullC(E).filter(c=>A.centers[c]===A.full):[]
 // only the edges the page is about. if it happened to join up another one, that doesn't count
 const litE=new Set(cubies(end,n).filter(ix=>ix.length===2&&ix.some(i=>lit.has(i))).map(ix=>ix.map(i=>end[i].c).sort().join(''))),gained=[...E.edges].filter(c=>!A.edges.has(c)),lits=gained.filter(c=>litE.has(c)),eGain=about.edges?lits.length?lits:gained:[],eKeep=about.edges?[...E.edges].filter(c=>A.edges.has(c)):[]
 const hAll=about.homes?[...E.homes].filter(about.homes):[],hGain=hAll.filter(c=>!A.homes.has(c)),hKeep=hAll.filter(c=>A.homes.has(c))
 const wantFull=cGain.filter(c=>E.centers[c]===E.full),order=[...cKeep,...wantFull],turn=n%2?'':around(E,order)
 const up=oll?['center','edge','corner']:lastCross?['center','edge']:null
 const names=[]
 if(up)names.push(oll?'all '+word('U')+' on top':'a '+word('U')+' cross on top')
 if(wantFull.length)names.push('the '+say2(wantFull.map(word))+' center'+(wantFull.length>1?'s':'')+' finished')
 const part=cGain.filter(c=>!wantFull.includes(c));if(part.length)names.push('the '+say2(part.map(c=>word(c)+' center up to '+E.centers[c]+' out of '+E.full)))
 if(!up&&hGain.length)names.push(/cross/i.test(key)?(hGain.length===1?'the last '+word('D')+' edge in, with its other color matching':hGain.length+' '+word('D')+' edges in, with the sides matching'):listed(hGain,'in the right place'))
 else if(!up&&eGain.length)names.push(listed(eGain,'joined up'))
 if(!names.length)return null
 return {
  ok:s=>{
   const v=look(s,n)
   if(!cGain.every(c=>(v.centers[c]||0)>=E.centers[c])||!eGain.every(c=>v.edges.has(c))||!(up||hGain.every(c=>v.homes.has(c)))||up&&!topOn(s,v,up))return false
   return cKeep.every(c=>v.centers[c]===v.full)&&eKeep.every(c=>v.edges.has(c))&&hKeep.every(c=>v.homes.has(c))&&(!turn||around(v,order)===turn)||'broken'
  },
  say:names.join(', and '),
 }
}
// is this corner sitting right next to the other white ones?
const at2=(s,end,ix,white)=>matches(s,end,new Set([...ix,...white[0]]))

// ---------------------------------------------------------------- the ones that aren't cubes
const bits=s=>{const m=new Map();s.forEach((b,i)=>{const k=b.t+':'+b.k;m.has(k)?m.get(k).push(i):m.set(k,[i])});return [...m.values()]}
const exact=(s,end,list)=>{const set=new Set(list);return matches(s,end,set)}
function pyraGoal(a,end,lit,key){
 // the points never go anywhere, they only spin. so each sticker is either right or it isn't
 const sideOn=s=>{const by={};s.forEach((b,i)=>{(by[side3(b)]??=[]).push(i)});return by},tips=s=>s.filter(b=>b.t==='CORNERS2').every(b=>s.some(q=>q.t==='CORNERS'&&q.k===b.k&&same3(q.n,b.n)&&q.c===b.c))
 if(/tips/.test(key))return {ok:tips,say:'every tip matching the piece it’s sitting on'}
 const base=s=>Object.values(sideOn(s)).some(ix=>{const c=ix.filter(i=>s[i].t==='CORNERS').map(i=>s[i].c);return new Set(c).size===1&&c[0]==='D'})
 if(/centers/.test(key))return {ok:s=>base(s)?tips(s)||!tips(a)||'broken':false,say:'the same color facing down on all three lower corners'}
 const right=(s,ix)=>ix.every(i=>s.some(b=>Math.hypot(...add(b.p,mul(end[i].p,-1)))<.02&&same3(b.n,end[i].n)&&b.c===end[i].c))
 if(solvedNow('pyraminx',end))return {ok:s=>solvedNow('pyraminx',s),say:'a solved Pyraminx'}
 const home=ix=>ix.every(i=>same3(end[i].n,geos.pyraminx.a[end[i].c]))
 const good=bits(end).filter(home),was=good.filter(ix=>right(a,ix)),got=good.filter(ix=>!right(a,ix))
 return {ok:s=>got.every(ix=>right(s,ix))?was.every(ix=>right(s,ix))||'broken':false,say:key==='Close the base'?'the last bottom edge in, so the whole bottom’s done':listed(got.filter(ix=>end[ix[0]].t==='EDGES').map(ix=>ix.map(i=>end[i].c).sort().join('')),'in the right place')}
}
const side3=b=>b.n.map(x=>Math.round(x*10)).join()
function skewbGoal(a,end,lit,key){
 const set=f=>end.map((b,i)=>i).filter(i=>f(end[i],i)),top=bits(end).filter(ix=>end[ix[0]].t==='CORNERS'&&ix.some(i=>end[i].c==='U')).flat(),mid=set(b=>b.t==='CENTERS'&&b.c==='U')
 const all=set(b=>b.t==='CORNERS')
 if(key==='First face')return {ok:s=>exact(s,end,[...top,...mid]),say:'one side all yellow, with the colors round it matching'}
 if(key==='Opposite corners')return {ok:s=>exact(s,end,all)?exact(s,end,[...top,...mid])||'broken':false,say:'every corner solved'}
 if(solvedNow('skewb',end))return {ok:s=>exact(s,end,[...end.keys()]),say:'a solved Skewb'}
 if(key==='Sledge & hedge')return null // it's only for learning the four turns
 // the centers. some of them are meant to be wrong still
 const ax=geos.skewb.a,home=set(b=>b.t==='CENTERS'&&same3(b.n,ax[b.c]))
 if(home.length)return {ok:s=>exact(s,end,home)?exact(s,end,all)||'broken':false,say:home.length+' centers in the right place'}
 return {ok:s=>exact(s,end,[...end.keys()]),say:'the same as the end of the demo'}
}
function sqGoal(a,end,lit,key,shape){
 // each layer going round, as a list of pieces: how wide, what color on top or bottom, and the colors on its sides
 const belt=k=>k===50||k===51
 const layer=(s,up)=>{
  const g=bits(s).map(ix=>ix.map(i=>s[i])).filter(l=>!belt(l[0].k)&&(l[0].mid[1]>0)===up)
  return g.map(l=>{const m=l[0].mid;return {turn:(Math.atan2(m[0],m[2])*180/PI+360)%360,big:Math.max(...l.filter(b=>b.c==='U'||b.c==='D').map(b=>b.v.length))>3,face:l.find(b=>b.c==='U'||b.c==='D').c,l}}).sort((x,y)=>x.turn-y.turn)
 }
 const square=L=>L.length===8&&L.every((p,i)=>p.big!==L[(i+1)%8].big),isCube=s=>square(layer(s,true))&&square(layer(s,false))
 const sorted=(s,big)=>{const f=up=>new Set(layer(s,up).filter(p=>p.big===big).map(p=>p.face));const t=f(true),b=f(false);return t.size===1&&b.size===1}
 // do these pieces agree with the ones next to them? going clockwise, a corner's second color is the next corner's first
 const colorsOfBit=p=>{const seen=p.l.filter(b=>'FBLR'.includes(b.c)).map(b=>({c:b.c,t:(Math.atan2(b.p[0],b.p[2])*180/PI-p.turn+540)%360-180})).sort((x,y)=>x.t-y.t);return seen.map(x=>x.c)}
 const cornersOk=s=>[true,false].every(up=>{const L=layer(s,up).filter(p=>p.big).map(colorsOfBit);return L.length===4&&L.every((c,i)=>c[1]===L[(i+1)%4][0])})
 const edgesOk=s=>cornersOk(s)&&[true,false].every(up=>{const L=layer(s,up);return L.every((p,i)=>p.big||colorsOfBit(p)[0]===colorsOfBit(L[(i+1)%8])[0])})
 if(key==='Cube Shape')return {ok:isCube,say:'both layers back to a square. The colors can be a mess'}
 if(key==='Corners to Their Layer')return {ok:s=>isCube(s)&&sorted(s,true),say:'every yellow corner in one layer and every white corner in the other'}
 if(key==='Edges to Their Layer')return {ok:s=>isCube(s)&&sorted(s,false)?sorted(s,true)||'broken':false,say:'all yellow in one layer and all white in the other'}
 if(key==='Solve the Corners')return {ok:s=>isCube(s)&&cornersOk(s)?sorted(s,true)&&sorted(s,false)||'broken':false,say:'every corner matching the ones beside it, on the top and the bottom'}
 if(key==='Solve the Edges')return {ok:s=>isCube(s)&&edgesOk(s)?sorted(s,true)&&sorted(s,false)||'broken':false,say:'the whole top and bottom solved. The middle can wait'}
 return {ok:s=>solvedNow('sq',s),say:'a solved Square-1'}
}
function pmxGoal(a,end,lit,key){
 const shape=s=>sideList(s).length===4
 if(key==='Make It a Pyramid')return {ok:shape,say:'a pyramid again. The colors can be a mess'}
 if(solvedNow('pmx',end))return {ok:s=>solvedNow('pmx',s),say:'a solved Pyramorphix'}
 // when they're in the right places, each corner has all three of its colors on the right side or none of them. exactly one means they're swapped
 const cornersOk=s=>{if(!shape(s))return false;const n={};for(const x of sidesOf(s))for(const b of x.on)n[b.k]=(n[b.k]||0)+(b.c===x.shared);return Object.values(n).every(v=>v===0||v===3)},all=s=>shape(s)&&sidesOf(s).every(x=>x.mid===x.shared)
 if(key==='Place the Corners')return {ok:cornersOk,say:'all four corners in the right spots. They can be twisted'}
 return {ok:s=>all(s)?cornersOk(s)||'broken':false,say:'every center on the side its corners are waiting for'}
}
// for each flat side: the one color all three of its corners have on them somewhere, and the color in the middle
const sidesOf=s=>{
 const P=new Map();s.forEach(b=>{if(b.t==='corner')(P.get(b.k)||P.set(b.k,new Set()).get(b.k)).add(b.c)})
 return sideList(s).map(x=>{const on=s.filter(b=>b.c!=='_'&&same3(b.n,x.n)),sets=on.filter(b=>b.t==='corner').map(b=>P.get(b.k)),hit=[...(sets[0]||[])].filter(c=>sets.every(q=>q.has(c)));return {on:on.filter(b=>b.t==='corner'),shared:sets.length===3&&hit.length===1?hit[0]:null,mid:on.find(b=>b.t==='center')?.c}})
}

const before=tryGoal
tryGoal=function(){
 if(pid==='fto'||pid==='megaminx'||pid===3&&!+routeNo)return before()
 const a=playPlain(frames[0]),end=frames.at(-1),key=lesson.key||lesson.name
 let lit=new Set(end.map((b,i)=>i).filter(i=>end[i].match==='glow'))
 const g=(cube()?cubeGoal2:{pyraminx:pyraGoal,skewb:skewbGoal,sq:sqGoal,pmx:pmxGoal}[pid])(a,end,lit,key,lesson.shape)||{ok:s=>matches(s,end,new Set(end.keys())),say:'the same as the end of the demo'}
 return {...g,lit}
}
}
