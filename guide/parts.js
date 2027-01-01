// One bit at a time: shows a lesson as small parts instead of one long page (the words are in steps3.js).
// a part can have things to look at first (show), then moves, and it always stops at the end so you can catch up.
// "Read it all at once" goes back to the full page, and it remembers which one you like (data.whole)
let partNo=0,scene=0,sceneFrame=null,sceneT=0,camId=0,partList=null,partSpan=[0,0],keepPart=false,pageReady=false,sceneOn=false
// every page goes: where we're heading, what you've got now, the moves, did it work. the words are in stages.js, and 3x3 Beginner has its own middle bit in steps3.js
let homeView=[-.6,.49]
const introPage=k=>{const l=all[k];return !!l?.cases&&/^(Meet|Before you start)/.test(l.key)}
const introList=k=>k==='3:0:0'?steps3[0]():all[k].pages||meetParts(all[k])
const paras=(...a)=>a.filter(Boolean).join('</p><p>')
const ifNot=(S,L,title)=>{const t=S[6]?'<p>'+S[6]+'</p>':(L.stuck||[]).map(([q,a])=>'<p><b>'+q+'</b> '+a+'</p>').join('');return t&&'<div class="pno"><h3>'+title+'</h3>'+t+'</div>'}
const camFrom={under:[-.5,-.75],back:[2.55,.49],left:[.6,.49]}
const finished=(S,cap)=>{
 const [c,lit='home',more=[]]=[].concat(S[2]||'')
 return [[cap||c],...more].map(([t,from])=>({t,at:-1,cam:from?camFrom[from]:homeView,...(lit==='keep'?{keep:true}:lit==='none'?{plain:true}:{lit2:lit})}))
}
function goalPart(S,scenes){
 return {tag2:'Where we’re heading',n:lesson.name,t:paras(S[0],S[1]),show:scenes||finished(S)}
}
const checkPart=(S,scenes)=>({tag2:'Check it',n:S.heads?.check||'Did it work?',t:S[5],more:ifNot(S,lesson,'What if it didn’t?'),show:scenes||finished(S,lesson.done||'This is what you’re looking for.')})
// "Meet the" pages: one part for each kind of piece
function meetParts(L){
 const S=stages.big[L.key]||Object.values(stages).map(x=>x[L.key]).find(Boolean),cs=L.cases,moves=c=>c.parts.map(p=>p[0]).join(' '),slice=cs.find(c=>c.id==='slice'),turny=slice||cs.at(-1)
 return [
  {case:cs[0].id,tag2:'Where we’re heading',n:L.name,t:paras(S[0],S[1]),show:[{t:S[2],plain:true}]},
  ...cs.filter(c=>c!==slice).map(c=>({case:c.id,n:c.name,t:c.note||'',m:moves(c),keep:true,ok:'Did you see where they went?',show:[{t:'It’s the lit up ones.',keep:true}]})),
  {case:turny.id,n:'How it turns',t:paras(S[3],slice?.note),m:moves(turny),keep:true,note:'Press Play and watch. You don’t have to remember any of it, the moves are always under the puzzle.',ok:'That’s all there is to it.'},
  {case:cs[0].id,tag2:'Check it',n:'Ready?',t:S[5],more:ifNot(S,L,'What if you’re not?'),show:[{t:'Take your time. It’s not going anywhere.',plain:true}]}]
}
// big cubes, pairing edges: light up one matching pair at a time and look at it from both sides, so you can see both of its colors
const hexWord={'#ffdc45':'yellow','#faf8ef':'white','#ff534d':'red','#ff9633':'orange','#24d89d':'green','#379bff':'blue'},colorWord=c=>hexWord[col()[c]]||''
function pairScenes(){
 const f=frames[0],n=pid,at=b=>b.p.map(x=>Math.round(Math.max(1-n,Math.min(n-1,x*n)))).join(),cubes=new Map()
 f.forEach(b=>{if(b.c==='_')return;const k=at(b);cubes.has(k)?cubes.get(k).push(b):cubes.set(k,[b])})
 // the pieces in the two front columns that aren't corners or centers
 const wings=[...cubes.values()].filter(c=>c.length===2&&c.some(b=>b.n[2]>.9)&&c.some(b=>Math.abs(b.n[0])>.9)),pairs=[...new Set(wings.map(c=>c.map(b=>b.c).sort().join('')))]
 if(pairs.length<1||pairs.length>2||[...pairs.join('')].some(c=>!colorWord(c)))return null
 const out=[]
 pairs.forEach((p,i)=>{
  const [a,b]=[...p].map(colorWord),lit2='edge +'+p[0]+' +'+p[1],both=wings.filter(c=>c.map(b=>b.c).sort().join('')===p).length>1
  out.push({t:(i?'And the other pair: ':'Before any moves, find the pieces that belong together. ')+'These two are both <b>'+a+' and '+b+'</b>.',lit2,cam:[-.6,.49]})
  out.push({t:'Round the other side. Still '+a+' and '+b+', so they’re a pair'+(both?'':' (the other one’s round the corner)')+'.',lit2,cam:[.6,.49]})
 })
 out.push({t:'So that’s '+(pairs.length>1?'two pairs':'one pair')+', each split across the front left and front right.',keep:true,cam:[-.25,.4]})
 return out
}
// ---------------------------------------------------------------- a page with a few jobs in it (lesson.bits, see fto.js)
// each job is its own set of parts, and the last part takes you on to the next job
const bitNow=(L=lesson)=>L.bits?.find(b=>b.id===L.cases.find(c=>c.id===L.shape)?.bit)
const more=list=>(list||[]).map(([q,a])=>'<details class="more"><summary>'+q+'</summary><p>'+a+'</p></details>').join('')
// a picture from any demo, after the first few parts of it (all of them if at isn't there, 0 is the start), in the colors this page is using. tags = words to put on stickers
function demoFrame(id,at,lit,tags){
 const D=ftoDemos[id],parts=D.parts.slice(0,at??D.parts.length),light=(parts.at(-1)||D.parts[0])[1],from=ftoHolds[D.hold],to=Object.fromEntries(Object.entries(col()).map(([side,hex])=>[hex,side]))
 const glow=lit||light.glow
 return apply(pid,model(pid),(D.setup+' '+parts.map(p=>p[0]).join(' ')).trim()).map((b,i)=>({...b,c:to[from[b.c]],label:tags?.[i],match:!glow.length?'plain':glow.includes(i)?'glow':light.anchor?.includes(i)?'anchor':'muted'}))
}
function bitParts(L){
 const B=bitNow(L),mine=L.cases.filter(c=>c.bit===B.id),c=L.cases.find(c=>c.id===L.shape),D=ftoDemos[B.from]
 const next=L.bits[L.bits.indexOf(B)+1],tour=c.tour||B.tour,under=tour?[...tour.map(([t,cam])=>({t,keep:true,cam})),{t:'Back to where we were.',keep:true,cam:L.view}]:B.under?[{t:'And from underneath, so you can see the other color you need.',keep:true,cam:[L.view[0],-.6]},{t:'Back to where we were.',keep:true,cam:L.view}]:[]
 const goal=B.scenes||[{t:B.done,from:B.from,at:B.at,lit:B.plain?[]:B.goalLit,cam:B.goalCam||D.view}]
 const steps=L.parts.map(([m,text,lit],i)=>({n:c.titles[i]||lesson.name,t:text,m,keep:true,cam:lit.cam||L.parts.slice(0,i).map(p=>p[2].cam).filter(Boolean).at(-1)||L.view,...(i===L.parts.length-1&&c.endCam?{after:c.endCam}:{}),ok:i<L.parts.length-1?'That’s this bit done.':c.ok||B.done}))
 // Group turns only in the lesson player. Replay and practice still use the original frames.
 if(pid==='fto'){
  const group=(start,count,n,t)=>{
   const run=steps.slice(start,start+count),last=run.at(-1)
   if(run.length!==count||run.some(p=>!p.m))return
   steps.splice(start,count,{...run[0],n,t:t||run.map(p=>p.t).join(' '),m:run.map(p=>p.m).join(' '),ok:last.ok,after:last.after})
  }
  switch(c.id){
   case 'w-joined':group(0,2,'Check your pair','Turn the top and turn it back. See how the two white pieces travel together? Leave them joined.');break
   case 'w-smallone':case 'w-apart':case 'w-bigright':case 'w-bigleft':case 'w-jointop':case 'w-joinfront':
    group(0,2,'Line up both sides');break
   case 'w-smallnone':group(3,3,'Add the second triangle');group(0,3,'Join the first triangle');break
   case 't-first-b':case 't-first-f':case 't-first-bl':
    group(steps.length-2,2,'Tuck the pair away');group(steps.length-3,2,'Bring the corner to its triangle');break
   case 't-second-f':case 't-second-b':group(0,2,'Join the second triangle');break
   case 'm-pair':case 'm-big':case 'm-small1':case 'm-small2':case 'm-join':
    group(0,3,'Line up the two sides');break
   case 'm-swap1':case 'm-swap2':group(0,3,'Lift, slide and drop');break
   case 's-learn':group(0,4,'Try the sledgehammer','Right down, left up, right up, left down. Watch the stack that starts at the back left. Where did it end up?');break
   case 's-inright':case 's-inleft':group(0,2,'Bring the gap under the triple');break
   case 'p-count':group(0,3,'Watch the side pair','Follow the corner as the top turns. Its side triangle stays behind. The pair on top travels together. After three turns you’re back where you started.');break
   case 'y-learn':group(0,4,'Try the hedgeslammer','Right up, back to the right, right down, back to the left. Watch the strip where the top meets the back. It slides to your right on B′ and back on B.');break
   case 'l-slice':group(0,2,'Try the slice and undo it','Turn the slice with Rs and bring it back with Rs′. Watch the outside face. It stays put.');break
  }
  if(/^m3-\d+$/.test(c.id)){
   for(let i=steps.length-2;i>=0;i--)if(/^U'?$/.test(steps[i].m))group(i,2,'Line up and swap')
  }
 }
 const cards=[
  {tag2:'Where we’re heading',n:B.head,t:paras(B.aim,B.why),show:goal},
  {tag2:'What you’ve got now',n:B.ask,t:B.look,note:'<b>Hold it:</b> '+(c.gripOwn||B.grip),pick:true,show:[{t:mine.length>1?'We’ll do this one: <b>'+c.name+'</b>. '+c.note:c.note||'We’re starting with this.',keep:true,cam:L.view},...under]},
  ...steps,
  {tag2:'Check it',n:'Did it work?',t:B.check,nextBit:next,cam:B.endCam||c.endCam,
   more:(B.again?'<button class="primary againBit" data-act="bit:'+B.again[0]+'">'+B.again[1]+'</button>':'')+(B.no?.length?'<div class="pno"><h3>What if it didn’t?</h3>'+more(B.no)+'</div>':'')+more(B.more),
   show:[{t:c.ok||B.done,at:-1,...(B.plain?{plain:true}:{keep:true}),cam:B.endCam||c.endCam}]}]
 if(pid==='fto'&&(c.id==='s-tip'||c.id==='l-tipright')){
  return [{...steps[0],t:paras(B.look,steps[0].t),note:B.grip},cards.at(-1)]
 }
 return cards
}
// the buttons above the puzzle, one for each job
const bitTabs=()=>lesson.bits?.length>1?'<div class="bitTabs" role="group" aria-label="Where are you up to?">'+lesson.bits.map((b,i)=>'<button data-act="bit:'+b.id+'" class="'+(b===bitNow()?'on':'')+'"'+(b===bitNow()?' aria-current="step"':'')+'><i>'+(i+1)+'</i>'+b.name+'</button>').join('')+'</div>':''
function goBit(id){const c=lesson.cases.find(c=>c.bit===id);if(!c)return;choose(keyNow,false,c.id);if(innerWidth<=800)$('coachBar').scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'})}
// remembers which job you were on, so a locked phone or a cup of tea doesn't send you back to the start
function keepBit(){const B=bitNow();if(!B||!method)return;data.bits={...data.bits,[keyNow]:B.id};save()}
const savedBit=(k,shape)=>{const L=all[k];if(!L?.bits||L.cases.some(c=>c.id===shape))return shape;return L.cases.find(c=>c.bit===data.bits?.[k])?.id||L.cases[0].id}
const padButtons=sides=>'<div class="padRow">'+[...sides,...sides.map(s=>s+"'")].map(m=>btn('pad:'+m,'',pretty(m),'move','Try '+pretty(m))).join('')+btn('pad:reset','RotateCcw','','','Put it back')+'</div>'
// try the moves: turns the puzzle for you and leaves it there
let padBusy=false
// Show me: plays an alg on the big puzzle, over and over, until you stop it. your place in the lesson doesn't change
// a righty or a lefty just keeps going, because that's how you'd practice it. anything longer starts just before it finishes the step,
// so every time round you see what it's for
const watchFrom=alg=>{
 const plain=s=>s.map(b=>({...b,match:'plain',label:undefined}))
 return Object.values(TRIGGERS).some(T=>T.alg===alg)?plain(sceneFrame||frames[index]):plain(apply(pid,frames.at(-1),inverse(alg)))
}
const LEFTY=[.6,.49]
async function watchAlg(alg){
 if(liveOn()||lettersOn)return
 if(watching===alg)return stopWatch()
 pause()
 const id=epoch,ms=split(alg),ok=()=>id===epoch,rounds=Object.values(TRIGGERS).some(T=>T.alg===alg),first=watchFrom(alg)
 watching=alg;showBtns();transport();$('phase').textContent=''
 if(innerWidth<=800)$('player').scrollIntoView({block:'center',behavior:calm()?'instant':'smooth'})
 let s=first
 activeTurn=s
 if(ms[0][0]==='L'&&pid===3){watchCam=[yaw,pitch];camTo(LEFTY)}else paint()
 await wait(calm()?250:800)
 while(ok()){
  for(let i=0;i<ms.length;i++){
   if(!ok())return
   $('caption').innerHTML='<span>'+(ms.length>9?'<b>'+pretty(ms[i])+'</b>':ms.map((m,j)=>j===i?'<b>'+pretty(m)+'</b>':pretty(m)).join(' '))+' · '+words(ms[i])+'</span>'
   const t0=performance.now(),len=620/data.speed
   await new Promise(done=>requestAnimationFrame(function go(t){
    if(!ok())return done()
    const q=Math.min(1,Math.max(0,(t-t0)/len));activeTurn=move(pid,s,ms[i],q*q*(3-2*q));paint()
    q<1?requestAnimationFrame(go):done()
   }))
   if(!ok())return
   s=move(pid,s,ms[i]);activeTurn=s;paint();await wait(220/data.speed)
  }
  await wait((rounds?450:1300)/data.speed);if(!ok())return
  if(!rounds){s=first;activeTurn=s;paint();await wait(700/data.speed)}
 }
}
function stopWatch(){pause();update();if(sceneFrame)paint()}
async function padTurn(m){
 if(padBusy||!part()?.pad)return
 stopScenes();transport()
 if(m==='reset'){sceneFrame=null;scene=0;drawScene();return}
 padBusy=true
 const id=epoch,from=(sceneFrame||frames[index]).map(b=>({...b,match:'plain',label:undefined})),ms=575/data.speed,t0=performance.now()
 const side=m.replace("'",''),was=move(pid,from,m,.01),seen={BL:[1.15,.05],BR:[-1.5,.05],D:[-.23,-.8],B:[2.9,.3]}[side]||[-.23,.5]
 const lit=from.map((b,i)=>({...b,match:was[i]===from[i]?'muted':'glow'}))
 camTo(seen);sceneFrame=lit;paint();$('caption').innerHTML='<span><b>'+pretty(m)+'</b> · '+words(m)+'</span>'
 await wait(calm()?200:Math.hypot(seen[0]-yaw,seen[1]-pitch)>.05?1150:260)
 if(id!==epoch){padBusy=false;return}
 const go=performance.now()
 await new Promise(done=>requestAnimationFrame(function tick(t){
  if(id!==epoch)return done()
  const q=Math.min(1,Math.max(0,(t-go)/ms));activeTurn=move(pid,lit,m,q*q*(3-2*q));paint()
  q<1?requestAnimationFrame(tick):done()
 }))
 activeTurn=null;padBusy=false
 if(id!==epoch)return
 sceneFrame=move(pid,from,m);paint()
}
// turns the lesson's own moves into parts, for everything that isn't 3x3 Beginner
function stageParts(S){
 const L=lesson,PH=L._ph===undefined?L.phases:L._ph,all=split(L.alg),cut=S[7]?S[7].map(a=>split(a).length):PH?.length?PH.map((p,i)=>(PH[i+1]?.[0]??all.length)-p[0]):[all.length]
 const how=[].concat(S[4]||PH?.map(p=>p[1])||L.tip),c=L.cases?.find(c=>c.id===L.shape),ask=L.cases?.length>1
 const names=L.titles||titlesNow(L,cut.length),H=S.heads||{}
 let a=0
 const steps=cut.map((n,i)=>{const m=all.slice(a,a+n).join(' ');a+=n;return {n:names?.[i]||(cut.length>1?lesson.name+', part '+(i+1):lesson.name),t:how[i]||how.at(-1),m,keep:true,ok:i<cut.length-1?'That’s this bit done.':L.done||'That’s it done.'}})
 return [goalPart(S),...(S.net?[{n:S.net.n,t:S.net.t,mapHere:S.net.which,note:S.net.after,show:[{t:'The side facing you is the one we’re starting with.',keep:true}]}]:[]),{tag2:'What you’ve got now',n:H.pick||(ask?'Which one’s yours?':'What does yours look like?'),t:S[3],pick:true,note:c?.note||'',show:(L.track&&+pid>3&&pairScenes())||(L.overFirst&&[{t:'Turn the top until it’s over the gap, and it looks like this: <b>'+c.name+'</b>.',at:cut[0],keep:true}])||[{t:ask?'We’ll do this one: <b>'+c.name+'</b>.':'We’re starting with this.',keep:true}]},...steps,checkPart(S)]
}
function partsNow(){
 if(!method)return null
 const k=[pid,routeNo,step].join(':')
 if(introPage(k))return introList(k)
 if(lesson.bits)return bitParts(lesson)
 const S=stageFor();if(!S)return null
 if(lesson.yellowGuide)return yellowParts(S)
 if(pid!==3||+routeNo)return stageParts(S)
 const f=steps3[step],mid=typeof f==='function'?f():f[lesson.shape](),c=lesson.cases.find(c=>c.id===lesson.shape)
 return [goalPart(S,goals3[step]),...(first3[step]?[first3[step]]:[]),{tag2:'What you’ve got now',n:'Which one’s yours?',t:S[3],pick:true,show:[{t:'We’ll do this one: <b>'+c.name+'</b>.',keep:true,cam:pickCam[step+c.id]}]},...mid,checkPart(S,checks3[step])]
}
const parting=()=>!!partList&&!data.whole&&!liveOn()
const part=()=>partList[partNo]
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
// "Before you start" has a different example for each part, the rest have a set of parts for each example
function partCase(k,shape){
 if(!keepPart)partNo=0
 if(data.whole||!introPage(k))return shape
 const list=introList(k)
 // tapped one of the pictures? go to its part
 if(!keepPart&&shape!=='line')partNo=Math.max(0,list.findIndex(q=>q.case===shape&&q.m))
 return list[Math.min(partNo,list.length-1)].case
}
function loadParts(){
 partList=partsNow()
 if(partList){partNo=Math.min(partNo,partList.length-1);for(const q of partList)if(!q.show?.length)delete q.show}
}
// which stickers does this mean? the ways to write it are at the top of steps3.js
function pick(s,sel){
 if(!sel)return []
 const pieces=new Map(),R=x=>x>.4?1:x<-.4?-1:0
 s.forEach((b,i)=>{const k=b.p.map(R).join();pieces.has(k)?pieces.get(k).push(i):pieces.set(k,[i])})
 const out=new Set(),dir={U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],R:[1,0,0],L:[-1,0,0]}
 for(const one of sel.split('|')){
  const [what,only]=one.split('/')
  for(const [k,ix] of pieces){
   const at=k.split(',').map(Number),cs=ix.map(i=>s[i].c)
   let ok
   if(what[0]==='=')ok=cs.length===what.length-1&&cs.every(c=>what.includes(c))
   else if(what[0]==='@'){const to=[...what.slice(1)].reduce((a,c)=>a.map((v,i)=>v+dir[c][i]),[0,0,0]);ok=at.every((v,i)=>v===to[i])}
   else{
    const [kind,...mods]=what.split(' ')
    ok=cs.length==={center:1,edge:2,corner:3}[kind]&&mods.every(m=>m==='top'?at[1]>0:m==='bot'?at[1]<0:m==='mid'?!at[1]:m[0]==='!'?!cs.includes(m[1]):cs.includes(m[1]))
   }
   if(!ok)continue
   for(const i of ix){
    const b=s[i]
    if(!only||(only==='front'?b.n[2]>.9:only==='up'?b.n[1]>.9:only==='up:U'?b.n[1]>.9&&b.c==='U':only==='!up:U'?b.n[1]<.9&&b.c==='U':b.c===only))out.add(i)
   }
  }
 }
 return [...out]
}
// the same idea for any puzzle, for the finished pictures. 'home' = it's solved, 'edge +U' = edges with that color, 'up:U' = that color facing up
function pickAny(f,sel){
 const cube=Number.isInteger(pid),groups=new Map(),ax=geos[pid]?.a||axes,out=new Set()
 f.forEach((b,i)=>{if(b.c==='_')return;const k=cube?b.p.map(x=>Math.round(Math.max(1-pid,Math.min(pid-1,x*pid)))).join():b.t+':'+b.k;groups.has(k)?groups.get(k).push(i):groups.set(k,[i])})
 for(const one of sel.split('|')){
  if(one==='up:U'){f.forEach((b,i)=>{if(b.c==='U'&&b.n[1]>.9)out.add(i)});continue}
  const w=one.split(' '),kind=w.find(x=>['center','edge','corner'].includes(x)),need=w.filter(x=>x[0]==='+').map(x=>x.slice(1)),home=w.includes('home')
  for(const ix of groups.values()){
   if(one==='tip'){if(/^CORNERS/.test(f[ix[0]].t))ix.forEach(i=>out.add(i));continue}
   if(kind&&kind!==['','center','edge'][ix.length]&&!(kind==='corner'&&ix.length>2))continue
   if(!need.every(c=>ix.some(i=>f[i].c===c)))continue
   if(home&&!ix.every(i=>ax[f[i].c]&&dot(f[i].n,ax[f[i].c])>.99))continue
   ix.forEach(i=>out.add(i))
  }
 }
 return out
}
function lightGoal(f,sel){
 const on=pickAny(f,sel),all=!on.size||f.every((b,i)=>b.c==='_'||on.has(i))
 return f.map((b,i)=>({...b,match:all?'plain':on.has(i)?'glow':'muted',label:undefined}))
}
// light those up in every frame from a to b. it goes by where things are at the start of the part
function lightPart(list,from,o){
 const glow=new Set(pick(from,o.lit)),soft=new Set(pick(from,o.soft)),tags={}
 for(const [sel,words] of o.tag||[]){const i=pick(from,sel);if(i.length)tags[i.reduce((a,x)=>facing(from[x].n,o.cam||[yaw,pitch])>facing(from[a].n,o.cam||[yaw,pitch])+.01?x:a)]=words}
 const any=glow.size||soft.size
 return list.map(f=>f.map((b,i)=>({...b,match:!any?'plain':glow.has(i)?'glow':soft.has(i)?'anchor':'muted',label:tags[i]})))
}
const viewNow=()=>homeView
function camTo(to,quick){
 const id=++camId
 if(quick||calm()){[yaw,pitch]=to;paint();return}
 const from=[yaw,pitch],t0=performance.now(),far=Math.hypot(to[0]-from[0],to[1]-from[1]);if(far<.01)return paint()
 const ms=Math.min(1100,420+far*330)
 requestAnimationFrame(function go(t){
  if(id!==camId||pointer)return
  const q=Math.min(1,(t-t0)/ms),f=q*q*(3-2*q);yaw=from[0]+(to[0]-from[0])*f;pitch=from[1]+(to[1]-from[1])*f;paint()
  if(q<1)requestAnimationFrame(go)
 })
}
function stopScenes(){clearTimeout(sceneT);if(buildOn){buildOn=0;activeTurn=null}sceneOn=false}
// a picture that builds itself: does a demo's moves, one lot at a time, with the words under it keeping up
let buildOn=0,buildNo=0
const TRICK=['Line it up','line it up','bring it over']
async function playBuild(S){
 const id=buildOn=++buildNo,ok=()=>buildOn===id,rest=ms=>wait(ms/data.speed),say=t=>$('caption').innerHTML='<span>'+t+'</span>',P=ftoDemos[S.from].parts
 await rest(1600)
 for(let g=0;g<P.length;g++){
  if(!ok())return
  camTo(S.build[g].slice(1));await rest(700)
  const ms=P[g][0].split(' ')
  for(let i=0;i<ms.length;i++){
   if(!ok())return
   say(TRICK.map((w,k)=>k===i?'<b>'+w+'</b>':w).join(', ')+'.')
   const from=sceneFrame,t0=performance.now(),len=620/data.speed
   await new Promise(done=>requestAnimationFrame(function go(t){
    if(!ok())return done()
    const q=Math.min(1,Math.max(0,(t-t0)/len));activeTurn=move(pid,from,ms[i],q*q*(3-2*q));paint()
    q<1?requestAnimationFrame(go):done()
   }))
   if(!ok())return
   activeTurn=null;sceneFrame=move(pid,from,ms[i]);paint();await rest(260)
  }
  if(!ok())return
  say(S.build[g][0]);await rest(1300)
 }
 if(ok()){buildOn=0;sceneOn=false;transport()}
}
function drawScene(quick){
 const P=part(),S=P.show?.[scene];if(!S){sceneFrame=null;return}
 // no camera of its own? it stays where the last one was
 const cam=P.show.slice(0,scene+1).filter(x=>x.cam).at(-1)?.cam||P.cam||viewNow(),st=S.solved?model(pid):S.from?demoFrame(S.from,S.at,S.lit,S.tags):S.state!==undefined?start(3,'',S.state):S.at?frames.at(S.at):frames[partSpan[0]]
 sceneFrame=P.quiz?quizFrame(st):S.on?st.map((b,i)=>({...b,match:S.on.glow?.includes(i)||S.on.lit?.includes(sideOf(b))?'glow':S.on.faces?.includes(sideOf(b))?'anchor':'muted',label:undefined})):S.keep||S.from?st:S.plain?st.map(b=>({...b,match:'plain',label:undefined})):S.lit2?lightGoal(st,S.lit2):lightPart([st],st,{...S,cam})[0];camTo(cam,quick);partWords()
}
// looks at each thing in turn, and gives you time to read it
function playScenes(from=0){
 scene=from;sceneOn=true;drawScene();transport()
 const say=part().show[scene].t
 if(data.voice&&window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(say.replace(/<[^>]*>/g,''));u.lang='en-GB';speechSynthesis.speak(u)}
 clearTimeout(sceneT);if(part().show[scene].build)return playBuild(part().show[scene])
 sceneT=setTimeout(()=>{if(!sceneOn)return;if(scene<part().show.length-1)playScenes(scene+1);else{sceneOn=false;transport();partWords()}},(1500+say.length*48)/Math.max(.5,Math.min(1.5,data.speed)))
}
// called every time a page opens, and when the words get drawn again
function partPage(keep){partDraw(keep);playLinks();tapWords($("instruct"));pieceWords($("instruct"))}
function partDraw(keep){
 loadParts()
 const on=parting(),el=$('instruct');stopScenes()
 document.body.classList.toggle('hasBits',!!lesson.bits);document.body.classList.toggle('parts',on);document.body.classList.toggle('picking',on&&!!part().pick);document.body.classList.toggle('part1',on&&!partNo)
 el.querySelectorAll('.partBox,.oneBit').forEach(e=>e.remove())
 if(!on){
  if(lesson._ph!==undefined){lesson.phases=lesson._ph;lesson.stops=lesson._st}
  if(pid==='fto'&&lesson.bits&&partList){
   let end=0
   lesson.stops=partList.filter(q=>q.m).map(q=>end+=split(q.m).length).slice(0,-1)
  }
  sceneFrame=null
  if(partList&&!liveOn())el.querySelector('.line').insertAdjacentHTML('afterend','<button class="oneBit" data-act="onebit">'+ic('ListOrdered',16)+'Show me one bit at a time</button>')
  return
 }
 const P=part(),len=q=>split(q.m||'').length,same=introPage(keyNow)?[]:partList.slice(0,partNo)
 const a=same.reduce((n,q)=>n+len(q),0),b=a+len(P);partSpan=[a,b]
 if(lesson._ph===undefined){lesson._ph=lesson.phases||null;lesson._st=lesson.stops||null}
 lesson.stops=P.round?Array.from({length:(b-a)/4},(_,i)=>a+4*i).filter(i=>i>a):[];lesson.phases=null
 $('moves').querySelectorAll('.roundStart').forEach(e=>e.classList.remove('roundStart'))
 const trig=P.m&&triggersIn(P.m)
 el.querySelector('.line').insertAdjacentHTML('afterend','<div class="partBox"><div class="pbar" aria-hidden="true">'+partList.map((_,k)=>'<i class="'+(k<=partNo?'on':'')+'"></i>').join('')+'</div><div class="pcard" aria-live="polite"><small>Part '+(partNo+1)+' of '+partList.length+(P.tag2?' · '+P.tag2:'')+'</small><h2>'+P.n+'</h2><p>'+P.t+'</p>'+(P.note?'<p class="pnote">'+P.note+'</p>':'')+(trig||'')+(P.pad?padButtons(P.pad):'')+(P.more||'')+'</div><ol class="plist">'+partList.map((q,k)=>'<li><button data-act="part:'+k+'" class="'+(k===partNo?'on':k<partNo?'was':'')+'"'+(k===partNo?' aria-current="step"':'')+'><b>'+(k<partNo?ic('Check',13):k+1)+'</b>'+q.n+'</button></li>').join('')+'</ol><button class="oneBit" data-act="onebit">Read it all at once</button></div>')
 const go=el.querySelector('.actions .primary'),prev=el.querySelector('.actions .goBack,.actions [data-act=prev]'),row=el.querySelector('.actions')
 if(partNo<partList.length-1){go.dataset.act='part:'+(partNo+1);go.innerHTML='Next part '+ic('ChevronRight',16);go.title='Next part';go.setAttribute('aria-label','Next part')}
 else if(P.nextBit){go.dataset.act='bit:'+P.nextBit.id;go.innerHTML='Next: '+P.nextBit.name+' '+ic('ChevronRight',16);go.title='Next: '+P.nextBit.name;go.setAttribute('aria-label','Next: '+P.nextBit.name)}
 if(partNo){if(prev){prev.dataset.act='part:'+(partNo-1);prev.classList.add('goBack')}else row.insertAdjacentHTML('afterbegin',btn('part:'+(partNo-1),'ChevronLeft','','flat goBack','Previous part'))}
 if(lettersOn){sceneFrame=null;return}
 if(P.m&&!P.keep)lightPart(frames.slice(a,b+1),frames[a],P).forEach((f,i)=>frames[a+i]=f)
 mask=data.light!==false
 if(keep){partWords();paint();return}
 index=a;scene=0;sceneFrame=null
 const home=P.cam||viewNow()
 if(P.show){drawScene(true);if(!calm())playScenes(0)}else camTo(home,!partNo)
 update();paint()
}
function goPart(k){
 const P=partList[k];if(P.quiz)quizStart();pause();partNo=k;scene=0;sceneFrame=null
 if(P.case&&P.case!==lesson.shape){keepPart=true;choose(keyNow,false,P.case);keepPart=false}else info()
 partPage()
 // on a phone the words are above the cube, so make sure you can see the start of them
 const top=$('instruct').querySelector('.partBox').getBoundingClientRect().top
 if(innerWidth<=800&&(top<0||top>innerHeight*.5))$('instruct').querySelector('.pbar').scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'})
}
// the words under the cube, and only the moves you need for this part
function partWords(){
 if(!parting()||lettersOn)return
 const P=part(),[a,b]=partSpan,S=P.show,looking=S&&index===a&&!playing&&!busy,n=b-a,at=index-a
 // the same four moves over and over: only show the go you're on
 let g=P.round?Math.floor(at/4):0;if(P.round&&at&&at%4===0&&!playing&&!busy)g--
 const from=P.round?a+4*g:a,to=P.round?from+4:b
 ;[...$('moves').children].forEach((e,i)=>{e.hidden=i<from||i>=to;e.classList.remove('roundStart')});$('moves').className='';$('moves').hidden=!n
 $('counter').textContent=P.round&&n>4?'Go '+(g+1)+' of '+n/4:'Part '+(partNo+1)+' / '+partList.length
 $('phase').textContent=''
 const cap=$('caption')
 if(looking)cap.innerHTML='<span>'+S[scene].t+(calm()&&!scene&&S.some(x=>x.build)?' <b>Press Play to watch it.</b>':'')+(S.length>1?'<i class="dots">'+S.map((_,i)=>'<u class="'+(i===scene?'on':'')+'"></u>').join('')+'</i>':'')+'</span>'
 else if(n&&index===b&&!playing&&!busy){if(P.after)camTo(P.after);cap.innerHTML=ic('Check',16)+'<span>'+(P.ok||"That's this bit done.")+'</span>'}
 else if(P.round&&at&&at%4===0&&!playing&&!busy)cap.innerHTML=ic('Play',14)+'<span>'+P.again+'</span>'
}
// Play: look first, then the moves. returns true if it's dealt with it
function partPlay(){
 const [a,b]=partSpan,S=part().show
 if(sceneOn){stopScenes();transport();partWords();return true}
 if(a===b){if(S)playScenes(scene<S.length-1?scene+1:0);return true}
 if(index===a&&S&&scene<S.length-1){playScenes(scene+1);return true}
 if(index>=b||index<a){index=a;scene=S?S.length-1:0}
 partCam();return false
}
function partCam(){sceneFrame=null;const P=part();camTo(P.cam||P.show?.filter(x=>x.cam).at(-1)?.cam||viewNow())}
// the step buttons either side of Play
function partStep(back){
 const [a,b]=partSpan,S=part().show
 stopScenes()
 if(back){
  if(index>a){if(index===a+1&&S)scene=S.length-1;return false}
  if(S&&scene>0){scene--;drawScene();transport()}
  return true
 }
 if(S&&index===a&&scene<S.length-1){scene++;drawScene();transport();return true}
 if(index>=b){note(partNo<partList.length-1?'That’s this part. Tap Next part when you’re ready.':'That’s the end of this step.');return true}
 if(index===a)partCam()
 return false
}
function partReset(){stopScenes();index=partSpan[0];scene=0;update();if(part().show)drawScene();else{sceneFrame=null;paint()}transport()}

// ---------------------------------------------------------------- your turn: tap the puzzle to answer (FTO, two groups)
// which side of the puzzle a sticker is on right now
const sideOf=b=>Object.keys(geos[pid].a).find(f=>f.length<3&&dot(b.n,geos[pid].a[f])>.99)
const quizGroup={U:1,F:1,BL:1,BR:1,L:2,R:2,D:2,BB:2},quizAcross={U:'D',D:'U',F:'BB',BB:'F',L:'BR',BR:'L',R:'BL',BL:'R'}
let quiz=null
function quizStart(){quiz={step:0,first:-1,side:'',found:[],note:'',hint:false}}
const quizWhite=b=>b.c==='D'&&b.t==='CENTERS'
function quizSay(){
 if(!quiz)quizStart()
 const ask=['Find a white center triangle and <b>tap it</b>.','Now tap <b>another side</b> where a white center triangle could be hiding.','Now find all three white center triangles. <b>'+quiz.found.length+' of 3</b>.','That’s all three, and you only had four sides to search.'][quiz.step]
 return (quiz.note?quiz.note+' ':'')+ask
}
function quizFrame(st){
 if(!quiz)quizStart()
 const mine=quizGroup[quiz.side]
 return st.map((b,i)=>({...b,label:undefined,match:quiz.found.includes(i)||i===quiz.first?'glow':quiz.hint&&quizGroup[sideOf(b)]!==(mine||2)?'muted':quiz.step===1&&sideOf(b)===quiz.side?'anchor':quiz.step===1?'muted':'plain'}))
}
function quizDraw(){sceneFrame=quizFrame(frames[partSpan[0]]);paint();partWords()}
function quizTap(i){
 if(!parting()||!part().quiz||i<0||index!==partSpan[0]||playing||busy)return
 stopScenes()
 const b=frames[partSpan[0]][i],side=sideOf(b)
 if(quiz.step===0){
  if(quizWhite(b)){quiz.first=i;quiz.side=side;quiz.step=1;quiz.hint=false;quiz.note='That’s one. The side it’s on is in the group.'}
  else quiz.note=b.c!=='D'?'That one isn’t white. Have another look.':b.t==='EDGES'?'That’s white, but it’s an edge. It has a second color round the fold. We want a white piece with only one color.':'That’s white, but it’s a corner. We want a wee triangle with only one color.'
 }else if(quiz.step===1){
  if(side===quiz.side)quiz.note='That’s the same side. Pick a different one.'
  else if(quizGroup[side]===quizGroup[quiz.side]){quiz.step=2;quiz.found=[quiz.first];quiz.hint=false;quiz.note='Exactly. Those two sides belong to the same group.'}
  else quiz.note=side===quizAcross[quiz.side]?'That one’s straight across from it, so they don’t touch at all. We’re looking for one that touches it at a corner.':'Have another look. Those two sides share an edge. We’re looking for one that only touches it at a corner.'
 }else if(quiz.step===2){
  if(quizWhite(b)){if(!quiz.found.includes(i))quiz.found.push(i);quiz.note=quiz.found.length===3?'':'Got it.';if(quiz.found.length===3){quiz.step=3;quiz.hint=true}}
  else quiz.note=b.c==='D'?'That’s white, but it has more than one color. We want the triangles.':'Not that one.'
 }
 quizDraw()
}
function quizHelp(what){
 if(!part()?.quiz)return
 stopScenes()
 const st=frames[partSpan[0]]
 if(what==='again')quizStart()
 if(what==='hint'){quiz.hint=true;quiz.note=['It’s on one of the four sides that are still lit.','Look at the three corners of the lit side. Straight across each corner there’s another side.','They can only be on the four sides that are still lit. Drag to look round the back.',''][quiz.step]}
 if(what==='show'){const all=st.map((b,i)=>quizWhite(b)?i:-1).filter(i=>i>=0);quiz.first=all[0];quiz.side=sideOf(st[all[0]]);quiz.found=all;quiz.step=3;quiz.hint=true;quiz.note='Here they are.'}
 quizDraw()
}
