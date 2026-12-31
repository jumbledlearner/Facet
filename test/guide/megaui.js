// everything on the Megaminx pages that isn't a lesson: picking a route, the speed path, the map of all twelve sides, and spot it
{
const M='megaminx',home=model(M),here=()=>pid===M,near=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))<.02,isHome=(b,i)=>near(b.p,home[i].p)&&near(b.n,home[i].n)
const shows=f=>mOld[Object.keys(megaKey).find(k=>megaKey[k]===f)]||Object.keys(megaKey).find(k=>megaKey[k]===f)||f

// ---------------------------------------------------------------- Try it: is it where the demo ends up?
const oldGoal=tryGoal
tryGoal=function(){
 if(!here())return oldGoal()
 const end=frames.at(-1),from=frames[0],lit=new Set(end.map((b,i)=>i).filter(i=>end[i].match==='glow')),ups=s=>megaTop(2).filter(i=>s[i].c==='U').every(i=>s[i].n[1]>.9)
 if(/^m-(eo-(apart|next)|e4-.*)$/.test(lesson.shape))return {lit,ok:s=>ups(s)&&(home.every((h,i)=>megaBits.find(b=>b.ix.includes(i)).on.includes('U')||isHome(s[i],i))||'broken')}
 if(/^m-c4-/.test(lesson.shape))return {lit,ok:s=>[...megaTop(2),...megaTop(3)].filter(i=>s[i].c==='U').every(i=>s[i].n[1]>.9)&&(home.every((h,i)=>megaBits.find(b=>b.ix.includes(i)).on.includes('U')||isHome(s[i],i))||'broken')}
 if(tryKind[lesson.shape]==='same')return {lit,ok:s=>s.every((b,i)=>near(b.p,end[i].p)&&near(b.n,end[i].n))}
 const keep=home.map((_,i)=>i).filter(i=>isHome(end[i],i)&&isHome(from[i],i)),place=/^m-cp/.test(lesson.shape),want=/^([wb]2?|[gs])-/.test(lesson.shape)?home.map((_,i)=>i).filter(i=>frames.some(f=>f[i].match==='glow')&&isHome(end[i],i)):[...lit]
 const spot=(s,i)=>{const bit=megaBits.find(b=>b.ix.includes(i));return bit.ix.every(j=>bit.ix.some(k=>near(s[j].p,home[k].p)))}
 return {lit,ok:s=>want.every(i=>place?spot(s,i):isHome(s[i],i))?(keep.every(i=>isHome(s[i],i))||'broken'):false}
}

// ---------------------------------------------------------------- the map: the puzzle opened out flat, two flowers of six sides
const sides=mSides.map(s=>({s,k:mKey(s),n:geos.megaminx.a[mKey(s)]})),tile3=home.map((b,i)=>({...b,i}))
const flowers=root=>{
 const c=sides.find(x=>x.k===root),up=unit(c.n),ring=sides.filter(x=>x!==c&&dot(unit(x.n),up)>.2),rest=tile3.filter(b=>b.c===root)
 const e1=unit(cross(up,Math.abs(up[1])>.9?[0,0,1]:[0,1,0])),e2=cross(up,e1),put=p=>[dot(p,e1),dot(p,e2)]
 const flat=[...rest.map(b=>({i:b.i,k:root,v:b.v.map(put)}))]
 for(const r of ring){
  const n=unit(r.n),ax=unit(cross(n,up)),t=Math.acos(dot(n,up)),mine=tile3.filter(b=>b.c===r.k)
  // the hinge: the edge the two sides share
  const edge=megaBits.find(b=>b.on.length===2&&b.on.includes(root)&&b.on.includes(r.k)),pts=home[edge.ix.find(i=>home[i].c===r.k)].v,hinge=pts.slice().sort((a,b)=>dot(b,up)-dot(a,up)).slice(0,2),q=avg(hinge)
  for(const b of mine)flat.push({i:b.i,k:r.k,v:b.v.map(p=>put(add(rot(add(p,mul(q,-1)),ax,t),q)))})
 }
 return flat
}
let nets
function netSvg(state,opts,dot){
 const wh=whiteSide();nets??={};const roots=[wh,opposite(wh)]
 return roots.map((r,k)=>{
  const f=nets[r]??=flowers(r),xs=f.flatMap(t=>t.v.map(p=>p[0])),ys=f.flatMap(t=>t.v.map(p=>p[1])),x0=Math.min(...xs)-.1,y0=Math.min(...ys)-.1,w=Math.max(...xs)-x0+.1,h=Math.max(...ys)-y0+.1
  const names={},body=f.map(t=>{const bit=home[t.i],center=megaBits.find(b=>b.ix.includes(t.i)).ix.length===1;if(center){const c=avg(t.v.map(p=>[...p,0]));names[t.k]=c}
   return '<polygon data-face="'+t.k+'" class="'+state(t.i,center)+'" style="--c:'+col()[t.k]+'" points="'+t.v.map(p=>p.map(x=>x.toFixed(2)).join()).join(' ')+'"/>'+(dot?.(t.i)?'<circle cx="'+(t.v.reduce((n,p)=>n+p[0],0)/t.v.length).toFixed(2)+'" cy="'+(t.v.reduce((n,p)=>n+p[1],0)/t.v.length).toFixed(2)+'" r=".07"/>':'')}).join('')
  const label=Object.entries(names).map(([k2,c])=>'<text x="'+c[0].toFixed(2)+'" y="'+(c[1]+.1).toFixed(2)+'">'+letterOf(k2)+'</text>').join('')
  return '<figure><svg viewBox="'+[x0,y0,w,h].map(x=>x.toFixed(2)).join(' ')+'" role="img" aria-label="'+(k?'The last side and the five round it':'The first side and the five round it')+'">'+body+label+'</svg><figcaption>'+(k?'The last side, and the five round it':'The first side, and the five round it')+'</figcaption></figure>'}).join('')
}
const letterOf=k=>Object.keys(megaKey).find(x=>megaKey[x]===k)||k,opposite=k=>sides.find(x=>dot(unit(x.n),unit(sides.find(y=>y.k===k).n))<-.9).k
// whichever way it's being held, find the side you started from
const whiteSide=()=>Object.keys(col()).find(k=>k.length<3&&col()[k]===palette.D&&sides.some(s=>s.k===k))||'D'
// the lesson is redrawn a lot, so these go back on the end each time
const moreBox=Object.assign(document.createElement('div'),{id:'megaMore'}),more=()=>{if(moreBox.parentNode!==$('instruct')||moreBox.nextSibling)$('instruct').append(moreBox);return moreBox}
let mapOn=false,mapLast=''
const frameNow=()=>sceneFrame&&index===partSpan[0]?sceneFrame:frames[index]
function drawMap(){
 let box=$('megaMap')
 if(!here()||!method||introPage(keyNow)||liveOn()||lettersOn){box?.remove();mapLast='';return}
 if(!box){more().insertAdjacentHTML('beforeend','<details id="megaMap" class="more"'+(mapOn?' open':'')+'><summary>Where am I on the puzzle?</summary><div id="megaNet"></div></details>');box=$('megaMap');box.ontoggle=()=>{mapOn=box.open;mapLast='';drawMap()}
  box.onclick=e=>{const p=e.target.closest('[data-face]');if(p)lookAt(p.dataset.face)}}
 if(!box.open)return
 const f=frameNow(),key=keyNow+lesson.shape+index+partNo+scene;if(key===mapLast)return;mapLast=key
 const lit=new Set(frames[index].map((b,i)=>i).filter(i=>frames[index][i].match==='glow')),n=megaBits.filter(b=>b.ix.length>1&&b.ix.every(i=>isHome(f[i],i))).length
 $('megaNet').innerHTML='<div class="nets">'+netSvg((i,c)=>c?'mid':(isHome(f[i],i)?'in':'')+(lit.has(i)?' now':''))+'</div><p class="netKey"><span><i class="k in"></i>In place</span><span><i class="k"></i>Not yet</span><span><i class="k now"></i>What this page is doing</span></p><p class="pnote">'+n+' of the 50 edges and corners are in place right now. The letters are how you’re holding it. Tap a side to look at it.</p>'
}
function lookAt(k){
 const a=unit(sides.find(s=>s.k===k).n);let best=[-9]
 for(let y=-3.1;y<=3.1;y+=.12)for(let p=-1.3;p<=1.3;p+=.13){const v=facing(a,[y,p])*3-Math.hypot(y-homeView[0],p-homeView[1])*.35;if(v>best[0])best=[v,[y,p]]}
 stopScenes();camTo(best[1]);note('That’s '+(axisNames[letterOf(k)]?'the '+axisNames[letterOf(k)]+' side':'it')+'. Reset the view to go back.')
}

// ---------------------------------------------------------------- picking a route
const routes=[
 ['Beginner: layer by layer','Your first solve, start to finish. You don’t need to have solved anything before.','One new move at a time, and one way of holding it.','You can finish without looking at the page.','Usually until about 2:30'],
 ['Intuitive F2L','Put a corner and its edge in together. If you already do CFOP on a 3x3, <b>start here</b>.','You already understand it, so there’s nothing to memorize.','You can see why each pair works, and pick the shorter way.','Often around 1:30 to 2:30'],
 ['Westlund','Do the big middle bit one side at a time, in the same order every solve.','What you’ve finished stays together, so there’s less to look round.','You know which color is next before you’ve finished this one.','Often under about 2:00, and right to the top'],
 ['Bálint','Another way of doing the middle: five blocks, then five pairs.','More freedom to do whatever you see first. The beginner V’s are the same shape, so it might feel familiar.','You can find the next block while your hands finish this one.','The same speeds as Westlund. It’s a different choice, not a step up'],
 ['Four-step last side','A quicker finish. It goes on the end of any of the others.','You get a much shorter last side, and you can learn it one step at a time.','You know which picture you’ve got before the middle’s finished.','Often worth starting around 1:30'],
 ['Speed skills','Three things that make you faster without learning more moves.','Planning your star, finding the next pair early, and not turning the puzzle round so much.','You’re not. Nobody ever finishes this one.','Useful at any speed'],
]
const oldMethods=methods
methods=function(){
 if(!here())return oldMethods()
 modal('Pick your route','<p>They all finish the same puzzle. Start wherever you like, nothing’s locked.</p>'+routes.map(([n,what,good,ready,time],i)=>'<section class="routeCard'+(i==routeNo?' on':'')+'"><h3>'+n+'</h3><p>'+what+'</p><details class="more"><summary>Is it for me?</summary><p><b>Good for:</b> '+good+'</p><p><b>Ready for something else when:</b> '+ready+'</p><p class="soft">'+time+'. That’s a rough idea, not a rule.</p></details>'+btn('go:megaminx:'+i+':0','',i==routeNo?'You’re here':'Open',i==routeNo?'':'primary')+'</section>').join('')
 +'<section class="routeCard"><h3>The same puzzle, two ways</h3><p>Westlund and Bálint, both starting from exactly the same mix. Watch one, then the other.</p><div class="row">'+btn('megago:2:w-0','','Westlund')+btn('megago:3:b-0','','Bálint')+'</div></section>'
 +opt('path','Speed path','What to work on next, from your own average',false,ic('Gauge')))
}

// ---------------------------------------------------------------- the speed path. our own suggestions, for the pace of a typical solve
const tiers=[
 ['Your first solve','No clock',1e9,0,'Get to the end, however long it takes. An hour is fine. So is three evenings.','The four turns called a righty, and how to put a piece back when it pops out.','Everything else.','Timing it, and learning a second method.','Solve it once without the page. That’s it, that’s the test.'],
 ['Beginner','2:30 and up',1e9,0,'Make every step boring, so you never have to stop and think about which move is next.','Doing the forwards or backwards righty, whichever is shorter, instead of always going forwards.','The beginner route. It’s still doing its job.','Turning faster. The time’s going on looking, for nearly everybody.','Five solves where you never open a page. Then try Intuitive F2L.'],
 ['Intermediate','1:30 to 2:30',150,1,'Put corners and edges in together, and pick one order to go round the middle.','Pairs first. Then Westlund or Bálint, whichever you like.','Your beginner last side. It’s fine for now.','Learning lots of last side algorithms yet. The middle is the biggest part of the solve.','Do the middle ten times, untimed, without putting a corner in on its own.'],
 ['Advanced','1:00 to 1:30',90,2,'Stop pausing. Go slowly enough that you’ve seen the next pair before you finish this one.','The four-step last side: edges up, corners up, corners home, edges home. In our tests it took about half the turns of the beginner one.','Your method for the middle. Changing it now costs weeks.','Counting turns. A smooth long way beats a clever one you have to stop for.','Time the middle and the last side separately, five times each. Work on whichever surprises you.'],
 ['Expert','50 to 60 seconds',60,2,'Fewer turns of the whole puzzle in your hands, and finish the four step last side.','Putting pairs in at the back, so you don’t have to turn it round.','One color to start from. Knowing what’s next to what is worth a lot with twelve sides.','Starting on a new color every solve.','Film one solve. Count how often you stop, and where.'],
 ['Competitive','40 to 50 seconds',50,3,'Short pair solutions, and seeing two pairs ahead.','Building little blocks when they’re nearly there, instead of splitting them up.','What already works. Change one thing at a time.','Learning every algorithm there is. Pick the ones that keep coming up.','An average of twelve, with the inspection you’d get at a competition.'],
 ['Elite','Under 40 seconds',40,3,'Tiny things, done every time. By now you know your own solves better than we do.','Whatever your own videos show you. Anything we wrote here would be a guess.','Rest days.','Copying somebody’s fingers because they’re fast.','Competition solves. On 30 December 2026, fewer than 30 people had an official average under 30 seconds.'],
]
const oldPath=path
path=function(){
 if(!here())return oldPath()
 const a=data.times[pid],at=a?a>=150?1:a>=90?2:a>=60?3:a>=50?4:a>=40?5:6:-1
 modal('Megaminx speed path','<p>What’s a normal solve for you? Not your best one ever. An average of five is good, and twelve is better.</p><form class="row" id="avg"><input aria-label="Your average" required placeholder="e.g. 2:15 or 135" value="'+(a?clock(a):'')+'"><button class="primary">Show me</button></form><small id="avgError"></small>'
 +tiers.map(([n,range,,,aim,learn,keep,skip,test],i)=>'<details class="more tier'+(i===at?' on':'')+'"'+(i===at?' open':'')+'><summary><b>'+n+'</b><span>'+range+'</span></summary><p>'+aim+'</p><dl><dt>Learn next</dt><dd>'+learn+'</dd><dt>Keep</dt><dd>'+keep+'</dd><dt>Leave for now</dt><dd>'+skip+'</dd><dt>Test yourself</dt><dd>'+test+'</dd></dl>'+btn('go:megaminx:'+[0,0,1,4,5,5,5][i]+':0','','Open the lessons')+'</details>').join('')
 +'<p><small>These groups are our own, to help you pick what’s next. They aren’t official, and there’s nothing to pass. A time can’t tell us <b>where</b> yours is going, so split it up and check before you change anything.</small></p>'+opt('refs','Sources & further study','Where all this comes from'))
 $('avg').onsubmit=e=>{e.preventDefault();const s=e.target.querySelector('input').value.trim().replace(',','.'),p=s.split(':').map(Number),t=p.length===2?p[0]*60+p[1]:p[0];if(!/^(\d+:[0-5]\d|\d+)(\.\d+)?$/.test(s)||!(t>0)){$('avgError').textContent='Try it like 2:15, or just the seconds.';return}data.times[pid]=t;save();path();$('modal').querySelector('.tier.on')?.scrollIntoView({block:'center'})}
}

// ---------------------------------------------------------------- spot it: here's a puzzle, which one is it?
let quiz=null
const quizOn=()=>here()&&method&&lesson.cases?.length>1&&!introPage(keyNow)&&!/^([wbg]2?|[sk])-/.test(lesson.shape)&&+routeNo<5
function ask(){
 const L=all[keyNow],list=L.cases.filter(c=>!/^m-(cp-pair2|ep-next2|v-other)$/.test(c.id)),c=list[Math.random()*list.length|0],D=megaDemos[c.demo],setup=D.setups[Math.random()*D.setups.length|0],first=/^U['2]*$/.test(D.parts[0])&&!/^v-/.test(c.demo)
 // the piece is shown lined up, because that's when you decide
 quiz={L,c,list,hint:0,yaw:homeView[0],pitch:homeView[1],colors:colorsOf(c),s:apply(M,home,setup+(first?' '+D.parts[0]:'')),lit:new Set(c.parts[0][2].glow),score:quiz?.L===L?quiz.score:[0,0]}
 modal('Spot it','<canvas id="megaCv" width="720" height="560" aria-label="A puzzle to look at"></canvas><p id="megaSay" aria-live="polite"><b>Which one is this?</b></p><div class="quizPick">'+list.map(x=>'<button data-mega="pick:'+x.id+'">'+x.name+'</button>').join('')+'</div><div class="playBar"><button data-mega="hint">'+ic('Lightbulb')+'Hint</button><button data-mega="again">'+ic('Shuffle')+'Another one</button></div><p class="pnote">Drag to look round it. No clock, and nobody’s counting but you.</p>')
 paintQuiz();const el=$('megaCv');let from=null
 el.onpointerdown=e=>{from=[e.clientX,e.clientY,quiz.yaw,quiz.pitch];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!from)return;quiz.yaw=from[2]+(e.clientX-from[0])*.013;quiz.pitch=Math.min(1.5,Math.max(-1.5,from[3]+(e.clientY-from[1])*.013));paintQuiz()}
 el.onpointerup=el.onpointercancel=()=>from=null
}
function paintQuiz(){const el=$('megaCv');if(el)render(el,M,quiz.s.map((b,i)=>({...b,label:undefined,match:quiz.hint?quiz.lit.has(i)?'glow':'muted':'plain'})),quiz.yaw,quiz.pitch,quiz.colors,false,true)}
function quizDo(a){
 const [what,...r]=a.split(':'),v=r.join(':'),say=t=>$('megaSay').innerHTML=t
 if(what==='arrows'){data.arrows=data.arrows===false;save();arrowKey='';cvs.arrows=null;$('instruct').querySelector('.arrowBar')?.remove();$('instruct').querySelector('.moved')?.remove();arrowNote();arrows();paint();return}
 if(what==='spot'||what==='again')return ask()
 if(what==='hint'){quiz.hint++;paintQuiz();return say(quiz.hint===1?'<b>Look at the lit ones.</b> '+quiz.L.look:quiz.hint===2?quiz.c.note:'It’s <b>'+quiz.c.name+'</b>. <button class="link" data-mega="show">Show me how it goes</button>')}
 if(what==='pick'){
  if(v===quiz.c.id){if(!quiz.done){quiz.done=true;quiz.score[1]++;if(!quiz.wrong)quiz.score[0]++}document.querySelector('[data-mega="pick:'+v+'"]').classList.add('on');quiz.hint=1;paintQuiz();return say('<b>That’s it.</b> '+quiz.c.note+' <button class="link" data-mega="show">Show me how it goes</button>')}
  quiz.wrong=true;const x=quiz.list.find(c=>c.id===v);document.querySelector('[data-mega="pick:'+v+'"]').disabled=true
  return say('Not this time. '+x.name+' looks like this: '+x.note+' Have another look.')}
 if(what==='show'){$('modal').close();choose(keyNow,false,quiz.c.id)}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mega]');if(b)quizDo(b.dataset.mega);const g=e.target.closest('[data-act^="megago:"]');if(g){const [,r,c]=g.dataset.act.split(':');choose('megaminx:'+r+':0',true,c)}})

// ---------------------------------------------------------------- arrows: where each piece is about to go. it's all worked out from the real turns, so it can't say something the puzzle doesn't do
const spotName={2:{F:'front',R:'right',BR:'back right',BL:'back left',L:'left'},3:{'F R':'front right','BR R':'back right','BL BR':'very back','BL L':'back left','F L':'front left'}},bitOf=i=>megaBits.find(b=>b.ix.includes(i))
const mid=(f,ix)=>avg(ix.map(i=>f[i].p)),placeOf=(f,bit)=>megaBits.find(b=>b.ix.length===bit.ix.length&&near(mid(home,b.ix),mid(f,bit.ix)))
const nameOf=b=>spotName[b.ix.length]?.[b.on.filter(x=>x!=='U').sort().join(' ')]
function pathOf(a,b,ix){ // one kind of turn: go the way it really goes. more than one: straight round the outside
 const f=frames[a],out=p=>mul(unit(p),Math.max(Math.hypot(...p),1.32)*1.1),N=26
 if(b-a===1)return Array.from({length:N+1},(_,i)=>out(mid(move(pid,f,moves[a],i/N),ix)))
 const p=mid(f,ix),q=mid(frames[b],ix),u=unit(p),v=unit(q),t=Math.acos(Math.max(-1,Math.min(1,dot(u,v))))||1e-3,r0=Math.hypot(...p),r1=Math.hypot(...q)
 return Array.from({length:N+1},(_,i)=>{const k=i/N;return mul(add(mul(u,Math.sin((1-k)*t)/Math.sin(t)),mul(v,Math.sin(k*t)/Math.sin(t))),Math.max(1.32,r0+(r1-r0)*k)*(1.1+.09*Math.sin(Math.PI*k)))})
}
function arrowsFor(a,b){
 const f=frames[a],g=frames[b],go=[],stay=[],kind=lesson.kind,lit=lesson.partLit?.filter(p=>p[0]<=a).at(-1)?.[1].glow||[]
 const bits=kind?megaBits.filter(x=>x.ix.length===kind&&x.on.includes('U')):[...new Set(lit.map(bitOf))].filter(x=>x.ix.length>1)
 for(const x of bits){const p=mid(f,x.ix),q=mid(g,x.ix)
  if(near(p,q)){const twist=x.ix.some(i=>!near(f[i].n,g[i].n));stay.push({p:mul(unit(p),Math.max(Math.hypot(...p),1.32)*1.06),twist,x})}
  else go.push({pts:pathOf(a,b,x.ix),x})}
 // turning the front to fetch a gap, or to put it back: the gap gets an arrow of its own
 if(!kind&&!go.length&&b-a===1&&/^F/.test(moves[a])&&lesson.spots?.length===1&&/^m-v-/.test(lesson.shape)){const h=megaBits.find(z=>z.ix===lesson.spots[0]||z.ix.join()===lesson.spots[0].join()),at=mid(home,h.ix),who=megaBits.find(z=>z.ix.length===h.ix.length&&near(mid(f,z.ix),at));if(who&&!bits.includes(who))go.push({pts:pathOf(a,b,who.ix),gap:true,x:who})}
 return {go,stay,t:0}
}
// (turning all the corners up doesn't get any: it's which way they face that matters there, not where they go)
// the same thing in words
function moveWords(a,b){
 const k=lesson.kind;if(!k||moves.slice(a,b).every(m=>/^U/.test(m)))return ''
 const f=frames[a],g=frames[b],top=megaBits.filter(x=>x.ix.length===k&&x.on.includes('U')),to=new Map(top.map(x=>[nameOf(placeOf(f,x)),nameOf(placeOf(g,x))]))
 if([...to].some(([x,y])=>!x||!y))return ''
 const keep=[],turned=[],loops=[],seen=new Set();for(const [x,y] of to)if(x===y){const b0=top.find(z=>nameOf(placeOf(f,z))===x);(b0.ix.some(i=>!near(f[i].n,g[i].n))?turned:keep).push(x)}
 for(const [x] of to){if(seen.has(x)||to.get(x)===x)continue;const l=[x];seen.add(x);let y=to.get(x);while(y!==x){l.push(y);seen.add(y);y=to.get(y)}loops.push([...l,x].join(' → '))}
 const list=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]
 return '<p class="moved"><b>What moves:</b> '+(loops.length?loops.join(', and ')+'. ':'')+(turned.length?(loops.length?'Twists':'twists')+' on the spot: '+list(turned)+'. ':'')+(keep.length?'Stay put: '+list(keep)+'.':(loops.length?'None of them stay put.':''))+'</p>'
}
const cvs=$('puzzle');let arrowKey='',arrowRun=0
const arrowsOn=()=>here()&&data.arrows!==false&&!!method&&parting()&&!lettersOn&&!introPage(keyNow)&&!playing&&!busy&&!!part().m&&!/^m-c4-/.test(lesson.shape)&&index===partSpan[0]&&partSpan[1]>partSpan[0]
function arrows(){
 const on=arrowsOn(),key=on?keyNow+lesson.shape+partNo:''
 if(key!==arrowKey){arrowKey=key;cvs.arrows=on?arrowsFor(...partSpan):null;if(on&&calm())cvs.arrows.t=null}
 if(on&&!calm()&&!arrowRun){let last=0;const t0=performance.now();arrowRun=requestAnimationFrame(function go(t){
  if(!cvs.arrows||!arrowsOn()){arrowRun=0;if(cvs.arrows){cvs.arrows=null;arrowKey='';paint()}return}
  if(t-last>38){last=t;cvs.arrows.t=((t-t0)%2100)/1650;if(cvs.arrows.t>1)cvs.arrows.t=1;paint()}
  arrowRun=requestAnimationFrame(go)})}
}
const arrowNote=()=>{ // under the words: what moves, and what the marks mean
 const card=$('instruct').querySelector('.pcard');if(!card||card.querySelector('.arrowBar')||!here()||!parting()||introPage(keyNow))return
 const P=part();if(P.m&&!/^m-c4-/.test(lesson.shape)){const w=moveWords(...partSpan);card.insertAdjacentHTML('beforeend',w+'<div class="arrowBar"><button data-mega="arrows" aria-pressed="'+(data.arrows!==false)+'">'+(data.arrows!==false?'Hide arrows':'Show arrows')+'</button>'+(data.arrows===false?'':'<small>'+(lesson.kind?'An arrow goes, a ring stays'+(/twist/i.test(w)?', a dashed ring twists':'')+'.':(q=>q.go.some(x=>x.gap)?(q.stay.length?'The ring is your piece, staying where it is. The arrow is the gap, coming round to you.':'The white arrow is the gap, coming round to you.'):q.go.length?'The arrow shows where your piece goes.':q.stay.some(x=>x.twist)?'A dashed ring means it turns over where it is.':'The ring is your piece, staying where it is.')(arrowsFor(...partSpan)))+'</small>')+'</div>')}
 if(P.mapHere){const low=['A','C','E','I','BF'],up=['F','R','BR','BL','L'],on=b=>P.mapHere==='v'?b.on.some(x=>up.includes(x))&&b.on.filter(x=>up.includes(x)).length===1&&b.on.some(x=>low.includes(x))&&b.on.every(x=>up.includes(x)||low.includes(x)):b.on.filter(x=>up.includes(x)).length===2&&b.on.every(x=>up.includes(x)||low.includes(x)),first=b=>P.mapHere==='v'?b.on.includes('F'):b.on.includes('F')&&b.on.includes('R'),want=new Set(megaBits.filter(b=>b.ix.length>1&&on(b)).flatMap(b=>b.ix)),one=new Set(megaBits.filter(b=>b.ix.length>1&&on(b)&&first(b)).flatMap(b=>b.ix)),f=frames[0]
  card.querySelector('h2').nextElementSibling.insertAdjacentHTML('afterend','<div class="mapHere"><div class="nets">'+netSvg((i,c)=>c?'mid':one.has(i)?'now want':want.has(i)?'want':isHome(f[i],i)?'in':'',null,i=>want.has(i))+'</div></div>')
  card.querySelector('.mapHere').onclick=e=>{const p=e.target.closest('[data-face]');if(p)lookAt(p.dataset.face)}}
}

// ---------------------------------------------------------------- put them on the page
const oldUpdate=update;update=function(){oldUpdate();if(here()){more();drawMap();arrows()}else{moreBox.remove();cvs.arrows=null;arrowKey=''}}
const oldPage=partPage;partPage=function(keep){oldPage(keep);arrowNote();arrows()}
const oldChoose=choose;choose=function(...a){oldChoose(...a);extras()}
function extras(){
 $('spotIt')?.remove();if(!here())return moreBox.remove();more();drawMap()
$('restOf')?.remove()
 if(+routeNo&&+routeNo<5&&!lettersOn&&!liveOn())more().insertAdjacentHTML('beforeend','<div id="restOf"><p class="pnote">'+(+routeNo===4?'This is only the last side. Do the rest any way you like.':'This route is only the middle of the solve. The start is the same as before, and you’ve a choice of finishes.')+'</p><div class="row">'+(+routeNo===4?btn('go:megaminx:0:4','','Before this: the V’s')+btn('go:megaminx:0:6','','The beginner last side'):btn('go:megaminx:0:1','','Before this: the star')+btn('go:megaminx:0:6','','After this: the last star')+btn('go:megaminx:4:0','','Or the four-step finish'))+'</div></div>')
 if(quizOn()&&!lettersOn&&!liveOn())more().insertAdjacentHTML('afterbegin','<button id="spotIt" data-mega="spot">'+ic('Eye')+'<span><b>Spot it</b><small>Can you tell which one you’ve got?</small></span></button>')
}
extras()
// some pages draw the words again a moment later
new MutationObserver(()=>{if(here()&&moreBox.parentNode!==$('instruct')&&moreBox.children.length)more()}).observe($('instruct'),{childList:true})
}
