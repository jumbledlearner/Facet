// Try it: did you get there? it only looks at the result, never at which moves you used.
// most demos join pieces up, so the goal is "these are touching now, and whatever was finished still is".
// a few are about where something ends up, or have a goal of their own. those are listed in tryKind
const tryKind={
 // nothing to try, they're only for looking at
 'w-trick':'no','w-joined':'no','p-count':'no','s-tip':'no','l-tipright':'no','l-slice':'no',
 // it has to end up in one particular place
 't-topfront':'there','t-topback':'there','t-gap':'there','m3-park':'there','t-park':'here',
 // joined, and then tucked away or lined up again
 't-first-b':'tuck','t-first-f':'tuck','t-first-bl':'tuck','t-first-hop':'tuck','s-inright':'in','s-inleft':'in',
 // learning an algorithm, so the whole puzzle should look like the demo's
 'w-trick2':'same','m-swap1':'same','m-swap2':'same','s-learn':'same','y-learn':'same',
 // get something out from where it's stuck
 'w-smallhid':'out','m-hid':'out','s-gap':'up','s-tri':'up',
 'm4-line':'edges','y-sledge':'yellow','y-hedge':'yellow','y-both':'yellow','l-cw':'solved','l-ccw':'solved','l-two':'solved',
}
const canTry=()=>!!playSets[pid]&&!!method&&!!moves?.length&&parting()&&!introPage(keyNow)&&(pid!=='fto'||!!(lesson.cases||lesson.yellowGuide))&&tryKind[lesson.shape]!=='no'&&(pid!==3||+routeNo>0||!!window.howSolve)

// ---------------------------------------------------------------- what's touching what (FTO)
const ftoTri=b=>b.t==='CENTERS',sameSpot=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-3)
function touching(s){
 const out=s.map(()=>[])
 for(let i=0;i<s.length;i++)for(let j=i+1;j<s.length;j++)if(dot(s[i].n,s[j].n)>.99&&s[i].v.filter(p=>s[j].v.some(q=>sameSpot(p,q))).length===2){out[i].push(j);out[j].push(i)}
 return out
}
// every triangle in the group, what it has to be touching, and which side of it that's on (or a center built in the wrong order would pass).
// triangles of one color are all the same, so it doesn't matter which one you used
const handOf=(s,t,j)=>{const x=dot(cross(s[j].p,s[t].p),s[t].n);return x>1e-3?1:x<-1e-3?-1:0}
const joins=(s,T,set)=>[...set].filter(i=>ftoTri(s[i])).map(i=>({c:s[i].c,to:T[i].filter(j=>set.has(j)).map(j=>[j,handOf(s,i,j)])})).filter(x=>x.to.length)
function joined(s,T,need){
 const used=new Set(),go=k=>{if(k===need.length)return true;for(let i=0;i<s.length;i++)if(!used.has(i)&&ftoTri(s[i])&&s[i].c===need[k].c&&need[k].to.every(([j,h])=>T[i].includes(j)&&handOf(s,i,j)===h)){used.add(i);if(go(k+1))return true;used.delete(i)}return false}
 return go(0)
}
// centers that are finished, and the triples that are home beside them
function built(s,T){
 const set=new Set(),sides=[...new Set(s.map(sideOf))]
 for(const f of sides){
  const on=s.map((b,i)=>i).filter(i=>sideOf(s[i])===f&&(ftoTri(s[i])||s[i].t==='EDGES')),c=s[on[0]].c;if(on.some(i=>s[i].c!==c))continue
  on.forEach(i=>set.add(i))
  // white's corners count as finished too, once there's a matching triangle either side. other sides' corners are only there by luck
  if(col()[c]!==palette.D)continue
  for(const i of s.map((b,i)=>i).filter(i=>s[i].c===c&&sideOf(s[i])===f&&!on.includes(i))){
   const rest=s.map((b,j)=>j).filter(j=>j!==i&&s[j].t===s[i].t&&s[j].k===s[i].k),good=rest.map(j=>[j,T[j].find(t=>ftoTri(s[t])&&s[t].c===s[j].c)]).filter(x=>x[1]!==undefined)
   if(good.length>1){set.add(i);good.flat().forEach(j=>set.add(j))}
  }
 }
 return set
}

// ---------------------------------------------------------------- the same thing, held another way round
let tryTurns={}
function allHolds(id){
 if(tryTurns[id])return tryTurns[id]
 const ways={fto:['y',"y'",'z',"z'"],skewb:["F B'","U D'"],pmx:['y'],pyraminx:[],sq:[]}[id]||['x','y','z'],home=model(id),key=s=>s.filter((_,i)=>i%5===0).map(b=>b.p.map(x=>Math.round(x*100+.123)).join()).join('|'),seen=new Map([[key(home),'']]),q=[['',home]]
 while(q.length){const [w,s]=q.shift();for(const m of ways){const n=apply(id,s,m),k=key(n);if(!seen.has(k)){const nw=(w+' '+m).trim();seen.set(k,nw);q.push([nw,n])}}}
 return tryTurns[id]=[...seen.values()]
}
const spotKey=b=>[...b.p,...b.n].map(x=>Math.round(x*100+.123)+0).join()
// are these pieces where they are in the demo? "same" checks every color, whichever way round you're holding it
function matches(s,end,set){
 const same=i=>{const b=end[i];return b.t==='CENTERS'||b.t==='center'}
 return (set.here?['']:allHolds(pid)).some(w=>{
  const at=new Map((w?apply(pid,s,w):s).map((b,i)=>[spotKey(b),[b,i]]))
  return [...set].every(i=>{const [b,j]=at.get(spotKey(end[i]))||[];return b&&b.c===end[i].c&&(!set.exact||same(i)||i===j)})
 })
}
const everySide=(s,what)=>{const by={};for(const b of s)if(what(b))(by[pid==='fto'?sideOf(b):spotKey({p:[0,0,0],n:b.n})]??=new Set()).add(b.c);return Object.values(by).every(x=>x.size===1)}
// corner and triangle, neither of them yellow, touching. this is what the pairs page counts
function pairCount(s,T){
 const group=['U','F','BL','BR'],yellow=sideOf(s.find(b=>b.c==='U'&&b.t==='EDGES'));let n=0,up=0
 s.forEach((b,i)=>{
  if(ftoTri(b)||b.t==='EDGES'||b.c==='U'||!group.includes(b.c)||!s.some(q=>q.t===b.t&&q.k===b.k&&q.c==='U'))return
  if(T[i].some(t=>ftoTri(s[t])&&group.includes(s[t].c)&&s[t].c!=='U')){n++;if(sideOf(b)===yellow)up++}
 })
 return n===3?(up===2?3:2.5):n
}

// ---------------------------------------------------------------- 3x3: the smart cube's brain already knows when a stage is done, so ask it
function cubeState(s){
 const H=howSolve,find=b=>H.S.findIndex(q=>q.n.every((v,a)=>v===Math.round(b.n[a]))&&q.p.every((v,a)=>v===Math.sign(Math.round(b.p[a]*2)))),home=model(3).map(find)
 for(const w of allHolds(3)){
  const t=w?apply(3,s,w):s,mid=t.find(b=>b.t==='center'&&b.c==='U');if(mid.n[1]<.9)continue
  const st=[];t.forEach((b,i)=>st[find(b)]=home[i]);return st
 }
}
const cubeFull=[0,4,4,8,12,4,4,4,1],cubeGoal=[[],['four white petals round the yellow center','petal','petals'],['a white cross that matches the centers','white edge home','white edges home'],['every white corner home','white corner home','white corners home'],['the whole middle layer done','middle edge home','middle edges home'],['a yellow cross on top','yellow edge facing up','yellow edges facing up'],['a yellow cross that matches the centers','yellow edge matching its center','yellow edges matching their centers'],['every yellow corner in its own spot, whichever way up','yellow corner in its spot','yellow corners in their spots'],['a solved cube','','']]
// how much of this stage is done. -1 if something from an earlier one's been broken
function cubeCount(s){
 const H=howSolve,st=cubeState(s),n=step
 if(n>1&&n!==2&&!H.ready[n-1](st))return -1
 return [0,H.petals,x=>H.cross(x),x=>H.cross(x)+H.low(x),x=>H.cross(x)+H.low(x)+H.mid(x),x=>H.yel(x).length,x=>H.sideOk(x).length,x=>H.CORN.filter(k=>H.placed(x,k)).length,x=>H.solved(x)?1:0][n](st)
}

// ---------------------------------------------------------------- putting it together
// works out the goal once, when you open it
function tryGoal(){
 const a=playPlain(frames[0]),end=frames.at(-1),kind=tryKind[lesson.shape]||(pid===3?'cube':/^p-/.test(lesson.shape)?'pairs':'join')
 const lit=new Set(end.map((b,i)=>i).filter(i=>end[i].match==='glow'||end[i].match==='anchor'))
 if(pid===3){
  const from=cubeCount(a),to=cubeCount(end)
  const [all,one,many]=cubeGoal[step]
  if(to>from){const n=to-Math.max(0,from);return {ok:s=>cubeCount(s)>=to,lit,say:to>=cubeFull[step]?all:n===1?'one more '+one:n+' more '+many}}
  const set=new Set(end.map((b,i)=>i).filter(i=>end[i].match==='glow'));set.exact=true
  return {ok:s=>matches(s,end,set.size?set:new Set(end.keys())),lit}
 }
 const Ta=touching(a),Te=touching(end),was=built(a,Ta),is=built(end,Te),keep=new Set([...was].filter(i=>is.has(i))),hold=joins(end,Te,keep),safe=(s,T)=>joined(s,T,hold)
 const all=set=>{const n=new Set(set);n.exact=true;return n}
 const G=(ok,set=lit)=>({ok:s=>{const T=touching(s);return ok(s,T)?(safe(s,T)?true:'broken'):false},lit:set})
 if(kind==='join'){const need=joins(end,Te,lit);return G((s,T)=>joined(s,T,need))}
 if(kind==='there'){const set=all([...lit,...keep]);return G(s=>matches(s,end,set))}
 if(kind==='here'){const set=all([...lit,...keep]);set.here=true;return G(s=>matches(s,end,set))}
 // white's in, and each of its edges matches the side it's touching
 if(kind==='in'){const need=joins(end,Te,lit);return G((s,T)=>joined(s,T,need)&&['F','BL','BR'].every(c=>{const f=s.find(b=>b.t==='EDGES'&&b.c===c&&s.some(q=>q.t==='EDGES'&&q.k===b.k&&q.c==='D'));return s.every(b=>b.t!=='EDGES'||sideOf(b)!==sideOf(f)||b.c===c)}))}
 if(kind==='tuck'){
  // the corner and its triangle, on the yellow side, and off the top so turning it can't reach them
  const need=joins(end,Te,new Set([...lit].filter(i=>end[i].match==='glow'))),bit=end.findIndex(b=>b.match==='glow'&&!ftoTri(b)&&b.c==='BL')
  return G((s,T)=>joined(s,T,need)&&!s.some(b=>b.t===s[bit].t&&b.k===s[bit].k&&sideOf(b)==='U'))
 }
 if(kind==='same')return {ok:s=>matches(s,end,new Set(end.keys())),lit}
 if(kind==='edges')return G(s=>everySide(s,b=>b.t==='EDGES'))
 if(kind==='solved')return {ok:s=>everySide(s,()=>true),lit}
 if(kind==='pairs'){const want=Math.floor(pairCount(end,Te));return G((s,T)=>pairCount(s,T)>=want)}
 // yellow top: everything's home apart from the wee triangles round the sides
 if(kind==='yellow')return G(s=>everySide(s,b=>!(ftoTri(b)&&['F','BL','BR'].includes(b.c)))&&s.filter(b=>b.c==='U').every(b=>sideOf(b)===sideOf(s.find(q=>q.c==='U'))))
 const glow=end.map((b,i)=>i).filter(i=>end[i].match==='glow')
 if(kind==='out'){const big=joins(end,Te,new Set(end.map((b,i)=>i).filter(i=>end[i].match==='anchor'))),half=end.findIndex((b,i)=>b.match==='anchor'&&b.t==='EDGES'&&b.c===end[glow.find(g=>end[g].c===b.c)]?.c),bit=glow.find(i=>end[i].c===end[half].c);return G((s,T)=>joined(s,T,big)&&sideOf(s[bit])!==sideOf(s[half]))}
 // up: none of these pieces are down in white's gap any more
 const low=(s,T,i)=>{const white=sideOf(s.find(b=>b.c==='D'&&b.t==='EDGES')),onWhite=j=>s.some(b=>b.t===s[j].t&&b.k===s[j].k&&sideOf(b)===white);return ftoTri(s[i])?T[i].some(j=>s[j].t!=='EDGES'&&onWhite(j)):onWhite(i)}
 return G((s,T)=>glow.every(i=>!low(s,T,i)))
}
const tryName=()=>{const S=partList?.at(-1)?.show?.at(-1);return S?.t&&!/what you.re looking for/.test(S.t)?S.t:lesson.done||'Finish it the way the demo does.'}
const tryAsk=()=>toy.won?'<b>Done.</b> Have another go, or close this and carry on.':'<b>Your goal:</b> '+((toy.goal??=tryGoal()).say||(pid===3?'finish it like the demo. Tap Show the goal to see it':tryName().replace(/\.$/,'')))+'.'
const looks=s=>s.map((b,i)=>[spotKey(b),b.c].join('=')).sort().join(';')
function tryCheck(){
 if(toy.won)return false
 toy.goal??=tryGoal();const r=toy.goal.ok(toy.s)
 if(r==='broken'){if(!toy.told){toy.told=true;playSay('That bit’s right, but <b>something you’d already finished has come apart</b>. Undo a few and look for a way that keeps it.');return true}return false}
 if(!r)return false
 toy.won=true;const n=toy.hist.length,mine=toy.hist.join(' ')!==moves.join(' ')
 toy.glow=toy.goal.lit.size?toy.goal.lit:null;playPaint()
 playSay('<b>That’s it, you did it.</b> '+(!mine?'Same way as the demo.':n<moves.length?'And in fewer moves than the demo. Show off.':'Your own way, too. It all counts.'))
 return true
}
function tryDo(what){
 toy.goal??=tryGoal()
 if(what==='again'){toy.s=toy.start;toy.hist=[];toy.redo=[];toy.won=toy.told=false;toy.glow=null;playPaint();playSay()}
 if(what==='goal'){toy.showing=true;playPaint(lightGoalFrame());playSay('<b>This is where you’re heading.</b> Your next turn takes you back to yours.')}
 if(what==='hint'){const at=tryAt(),P=partList.filter(p=>p.m),n=at<0?0:at;let a=0;const now=P.find(p=>{a+=split(p.m).length;return a>n})||P[0];playSay('<b>'+now.n+'.</b> '+now.t)}
 if(what==='light'){toy.glow=toy.glow?null:toy.goal.lit.size?toy.goal.lit:null;document.querySelector('[data-act="play:light"]').classList.toggle('on',!!toy.glow);playPaint();playSay(toy.glow?'These are the pieces it’s about.':'')}
 if(what==='next'){const at=tryAt();if(at>=0&&at<moves.length)return playTurn(moves[at]);playSay(at<0?'You’ve gone your own way, which is fine. If you want mine, tap Undo until I catch up, or Start again.':'')}
 if(what==='watch'){$('modal').close();goPart(partList.findIndex(p=>p.m));stopScenes();scene=(part().show?.length||1)-1;play()}
}
const lightGoalFrame=()=>frames.at(-1).map(b=>({...b,label:undefined}))
// how far along the demo's own moves are you? -1 if you've gone your own way
function tryAt(){const now=looks(toy.s);let s=toy.start;if(looks(s)===now)return 0;for(let i=0;i<moves.length;i++){s=move(pid,s,moves[i]);if(looks(s)===now)return i+1}return -1}

// ---------------------------------------------------------------- the buttons on the lesson page
function playLinks(){
 let el=$('tryTabs');if(!el){$('view').insertAdjacentHTML('beforeend','<div id="tryTabs"></div>');el=$('tryTabs')}
 const T=canTry(),V=virtual()&&!liveOn()&&!lettersOn
 el.innerHTML=(T?'<span class="tryPair"><b>Watch</b>'+btn('try','','Try it')+'</span>':'')+(V?btn('mine','Box',yourName()):'')
 if(!playSets[pid]||!parting())return
 const card=$('instruct').querySelector('.pcard');if(!card||card.querySelector('.handsAsk'))return
 if(introPage(keyNow)&&!partNo)card.insertAdjacentHTML('beforeend','<div class="handsAsk"><span>'+(virtual()?'You’re using the one in here.':'Haven’t got '+(pid==='fto'?'an':'a')+' '+playSets[pid].name+'?')+'</span>'+(virtual()?btn('hands:real','','I’ve got my own'):btn('hands:virtual','Box','Use one in here'))+'</div>')
 else if(virtual()&&method&&partNo===partList.length-1)card.insertAdjacentHTML('beforeend','<div class="handsAsk"><span>Your turn, on the real thing.</span>'+btn('mine','Box','Open '+yourName().toLowerCase().replace('fto','FTO'))+'</div>')
}
