const plain=s=>String(s).replace(/<[^>]*>/g,'').trim() // button labels can't have icons in them
// some lessons hold the puzzle another way round, so their moves go by different letters
let toyRaw=false // your own puzzle always uses the real letters
const aliased=s=>lesson?.alias&&!toyRaw?s.split(' ').map(m=>{let p=m.endsWith("'")?"'":'',k=p?m.slice(0,-1):m;return (lesson.alias[k]||k)+p}).join(' '):s
const $=id=>document.getElementById(id),ic=(n,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[n]||icons.Box)+'</svg>',btn=(a,ico,txt='',cl='',label=txt,size=18)=>'<button data-act="'+a+'" class="'+cl+(txt?'':' ico')+'" title="'+plain(label)+'" aria-label="'+plain(label)+'">'+(ico?ic(ico,size):'')+txt+'</button>',chev=ic('ChevronRight',16)
const opt=(a,t,d,on=false,extra='')=>'<button class="option '+(on?'on':'')+'" data-act="'+a+'">'+extra+'<span>'+t+'<small>'+d+'</small></span><i class="push">'+(on?ic('Check'):chev)+'</i></button>'
let data={last:['megaminx',0,0],done:{},saved:[],times:{},pb:{},speed:1,voice:false,talk:'words'}
try{Object.assign(data,JSON.parse(localStorage.getItem('facet-lessons-2'))||{})}catch{}
// the megaminx lessons got rewritten, so ticks, times and saved ones from before move to where that lesson is now
// anything without a match is kept in data.oldMega, so nobody loses a time
function moveMega(){
 if(data.megaMoved)return
 data.megaMoved=1
 // already used the new lessons, so there's nothing to move
 if(data.last?.[0]==='megaminx'&&data.last[1]>1||['done','pb'].some(n=>Object.keys(data[n]||{}).some(k=>/^megaminx:[2-9]/.test(k))))return save()
 const to={'0:0':'0:0','0:1':'0:1','0:2':'0:2','0:3':'0:3','0:6':'0:6','0:7':'0:7','0:8':'0:8','0:9':'0:9','1:0':'0:1','1:1':'1:0','1:5':'0:6','1:6':'0:7','1:7':'0:8','1:8':'0:9'},old=/^megaminx:([01]:\d+)$/,where=k=>to[k.match(old)?.[1]]
 for(const n of ['done','pb']){
  const was=data[n]||{},now={}
  for(const k in was){
   if(!old.test(k)){now[k]=was[k];continue}
   const t=where(k)&&'megaminx:'+where(k)
   if(!t)((data.oldMega||={})[n]||={})[k]=was[k]
   else now[t]=n==='pb'?[...(now[t]||[]),...was[k]]:now[t]||was[k]
  }
  data[n]=now
 }
 data.saved=[...new Set((data.saved||[]).flatMap(k=>!old.test(k)?[k]:where(k)?['megaminx:'+where(k)]:[]))]
 if(data.last?.[0]==='megaminx'){const t=where(data.last.join(':'))||'0:4';data.last=['megaminx',...t.split(':').map(Number)]}
 for(const k in data.bits||{})if(old.test(k))delete data.bits[k]
 save()
}
function save(){try{localStorage.setItem('facet-lessons-2',JSON.stringify(data))}catch{}}
moveMega()
const order=[2,3,4,5,6,7,'megaminx','pyraminx','pmx','skewb','sq','fto'],names={f2l:'F2L',xf2l:'Advanced F2L',cll:'CLL',cmll:'CMLL',oll:'OLL',pll:'PLL',py:'L4E',sk:'Post-face'},banks={2:['cll'],3:['f2l','xf2l','oll','pll','cmll'],pyraminx:['py'],skewb:['sk']}
const all={}
 for(let n of [4,5])if(data.mine?.[n])installPlan(n,data.mine[n])
for(let p of Object.values(catalog)){
 p.routes.forEach((r,j)=>r.lessons.forEach((item,k)=>all[[p.id,j,k].join(':')]={...item,key:item.name,name:item.title||item.name,pid:p.id,tag:r.name}))
 for(let name of banks[p.id]||[])sets[name].forEach((a,k)=>{
 let desc={cmll:'Ignore the middle edges. Read the four upper corners using their top stickers and side bars. Preserve both lower blocks.',f2l:'Find the corner and edge that belong together at front right. Notice whether the two pieces are joined or separated.',cll:'Read the top color and then the matching pairs around the sides. Look for a distinguishing pair before you turn.',oll:'Read the top pattern first. Then check which upper stickers point sideways. Only the orientation matters.',pll:'Trace the pieces that need to move. Look for matching corners and solid bars along each side.',py:'The two rear edges form the V. Read the open front edge and the three edges above it.',sk:'The top is solved. Look underneath to compare the opposite face and the four side diamonds.'}[name]
 const G=caseGroups[name]?.find(g=>g[1].includes(k+1)),X=name==='xf2l'&&stuckF2l[k]
 all[[p.id,name,k].join(':')]={...l(name==='pll'?Object.keys(pllNamed)[k]+' perm':names[name]+' · '+String(k+1).padStart(2,'0'),a,X?stuckSay(X):G?'<b>'+G[0]+'.</b> '+G[2]:desc,X?'Turn the top until it looks like this first. It opens the '+slotSay[X[1]]+' slot, so only use it while that one’s still empty.':G?'Turn the top until it looks like this first. The numbers are just the order they’re in here.':name==='pll'?'Compare the bars, headlights and opposite colors to the setup. Adjust the top before and after the permutation as needed.':'Local case numbers follow this library’s order. The generated moves demonstrate a solution, sometimes using several triggers. Compare your preferred execution in practice.',X?slotOut[X[1]]:''),pid:p.id,tag:names[name]}
 })
}
let pid,routeNo,step,puzzle,method,lesson,keyNow,moves,frames,index=0,playing=false,epoch=0,busy=false,loop=false,yaw,pitch,mask=false,pointer,activeTurn=null,toastTime,tab,timer=0,t0=0,drillset=[],hidden=false,observer
const current=()=>data.last.join(':'),pretty=s=>aliased(s).replaceAll("'","′"),total=r=>r.lessons.reduce((n,_,i)=>n+!!data.done[pid+':'+puzzle.routes.indexOf(r)+':'+i],0)
function note(t){let el=$('toast');el.textContent=t;el.className='show';clearTimeout(toastTime);toastTime=setTimeout(()=>el.className='',2400)}
function modal(t,html){pause();clearInterval(timer);t0=0;let el=$('modal');el.innerHTML='<div class="dhead"><h2>'+t+'</h2>'+btn('close','X','','','Close')+'</div><div class="content">'+html+'</div>';if(!el.open)el.showModal();el.scrollTop=0}
const viewDefault=viewFor
const colorsOf=l=>l.colors?{...palette,...l.colors}:l.white?pale:l.green?greenFront:l.side?{...palette,L:palette.D,R:palette.U,U:palette.L,D:palette.R}:palette,col=()=>colorsOf(lesson)
function paint(){if(lettersOn&&!activeTurn)letterTags();render($('puzzle'),pid,activeTurn||(sceneFrame&&index===partSpan[0]&&sceneFrame)||frames[index],yaw,pitch,col(),false,mask)}
function sizeCanvas(){
 let c=$('puzzle'),r=c.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2.8)
 if(!r.width||!frames)return;c.width=Math.round(r.width*ratio);c.height=Math.round(r.height*ratio);paint()
}
function choose(k,reset=true,shape='line',angle=0){
 if(!all[k])k='3:0:0';pageReady=false;partList=null;sceneFrame=null;camId++;pause();$('modal').close();shape=partCase(k,savedBit(k,shape))
 keyNow=k;try{history.replaceState(null,'','#'+k)}catch{};[pid,routeNo,step]=k.split(':');pid=catalog[pid].id;step=+step;puzzle=catalog[pid];method=puzzle.routes[routeNo];lesson=all[k];if(lesson.yellowGuide)lesson=yellowCase(lesson,shape,reset&&shape==='line'?1:angle);else if(lesson.cases)lesson=caseOf(lesson,shape);tab=method?'guide':'cases'
 if(method){data.last=[pid,+routeNo,step];save()}
 index=0;mask=data.light!==false;hidden=false;[yaw,pitch]=viewDefault(pid)
 if(lesson.yellowGuide){pitch=.98;yaw=-.18}if(lesson.under){pitch=-.45;yaw=-.5}if(lesson.view)[yaw,pitch]=lesson.view;if(lesson.onlyWhite||lesson.finish)pitch=.72; if(lesson.track)yaw=-.24,pitch=.31; if(lesson.linked&&step===0)yaw=.56
 homeView=[yaw,pitch]
 moves=split(lesson.alg);frames=[start(pid,lesson.alg,lesson.end)];moves.forEach(m=>frames.push(move(pid,frames.at(-1),m)));guideFocus(pid,lesson,frames)
 $('rail').innerHTML=order.map(x=>'<button data-act="p:'+x+'" class="'+(x===pid?'chosen':'')+'"><canvas width="104" height="104" id="icon'+x+'"></canvas>'+catalog[x].name+'</button>').join('')
 for(let x of order)render($('icon'+x),x,model(x),...viewDefault(x),{...pale,U:'#ffda57',F:'#42d7ab',R:'#f57858'},true)
 let rail=$('rail'),item=$('icon'+pid).parentNode;rail.scrollLeft=item.offsetLeft-rail.offsetLeft-rail.clientWidth/2+item.offsetWidth/2
 $('nav').innerHTML=btn('guide','BookOpen','Lessons',method?'on':'')+btn('cases','LayoutGrid','Cases',method?'':'on')+btn('drill','Timer','Practice')
 $('tools').innerHTML=btn('saved','Bookmark','','','Saved lessons')+btn('options','Settings2','','','Settings')
 $('title').innerHTML='<button class="method" data-act="methods">'+puzzle.name+' · '+lesson.tag+ic('ChevronDown',19)+'</button><span class="divider"></span><span class="grade">'+ic('Layers',15)+(method?(+routeNo>=3?(pid==='megaminx'?'Advanced':'Workshop'):routeNo==0?'Beginner':lesson.linked?'Worked solve':routeNo==1?'Intermediate':'Advanced'):'Recognition')+'</span>'+btn('steps','ListOrdered','Steps','mobile steps')+'<button class="path push" data-act="path">'+ic('Gauge')+'<span>Speed path</span>'+chev+'</button>'+btn('notation','BookText','Notation','outline desk')
 sidebar();info();workBar();keepBit();playMark()
 $('moves').className=moves.length>12?'long':'';$('moves').innerHTML=moves.map((m,i)=>btn('at:'+i,'',pretty(m),'move','Play move '+(i+1)+' · '+pretty(m))).join('')
 $('seek').max=moves.length;controls();update();lettersPage();livePage();pageReady=true;partPage();sizeCanvas()
 if(reset)window.scrollTo({top:$('rail').offsetTop-$('banner').offsetTop>40?$('rail').offsetTop:0,behavior:'instant'}) // past the banner, you only need to see that when you open Guides
}
function stepList(){
 if(!method){let n=sets[routeNo].length;return Array.from({length:Math.min(10,n)},(_,j)=>Math.max(0,Math.min(n-10,step-4))+j).map(i=>row(routeNo,i)).join('')}
 return method.lessons.map((_,i)=>row(routeNo,i)).join('')
}
function row(j,i){let k=[pid,j,i].join(':'),on=k===keyNow;return '<button data-act="go:'+k+'" class="step '+(on?'current':'')+'"><span class="num '+(data.done[k]?'checked':'')+'">'+(data.done[k]?ic('Check',15):i+1)+'</span>'+all[k].name+(on?chev:'')+'</button>'}
function sidebar(){
 let done=method?total(method):step,len=method?method.lessons.length:sets[routeNo].length
 $('lessons').innerHTML='<div class="sidehead"><h3>'+(method?'Solve steps':names[routeNo]+' cases')+'</h3><small>'+done+' / '+len+'</small></div><div class="meter"><i style="width:'+100*done/len+'%"></i></div>'+stepList()+'<div class="asideFoot">'+(method&&pid===4&&routeNo!=2?btn('go:4:2:0','Play','Full walkthrough'+chev):method?btn('methods','Layers3','Change method'+chev):btn('cases','LayoutGrid','All cases'+chev))+'</div>'
}
// body can be one bit of text or a list of paragraphs, with {alg} for an algorithm
// the Show me button on every alg. watching is the one that's playing, and watchCam is where you were looking from before it moved
let watching=null,watchCam=null
const showBtn=alg=>'<button class="watchAlg" data-watch="'+alg+'" aria-pressed="'+(watching===alg)+'">'+ic(watching===alg?'Pause':'Play',15)+'Show me</button>'
const showBtns=()=>document.querySelectorAll('[data-watch]').forEach(b=>{b.outerHTML=showBtn(b.dataset.watch)})
document.addEventListener('click',e=>{const b=e.target.closest('[data-watch]');if(b)watchAlg(b.dataset.watch)})
const bodyText=b=>[].concat(b).map(p=>p.alg?'<div class="algLine">'+(p.for?'<span>'+p.for+'</span>':'')+'<b>'+pretty(p.alg)+'</b>'+showBtn(p.alg)+triggersIn(p.alg)+'</div>':'<p>'+p+'</p>').join('')
function info(){
 let isSaved=data.saved.includes(keyNow),done=data.done[keyNow],len=method?method.lessons.length:sets[routeNo].length
 $('instruct').innerHTML='<div class="line"><div><div class="eyebrow">'+(method?'Step ':'Case ')+String(step+1).padStart(2,'0')+' / '+String(len).padStart(2,'0')+'</div><h1>'+lesson.name+'</h1></div><div class="end">'+btn('star','Bookmark','',isSaved?'on':'',isSaved?'Unsave':'Save')+btn('setup','Copy','','','Setup and solution')+'</div></div>'+bodyText(lesson.body)+'<div class="actions">'+(step>0?btn('prev','ChevronLeft','','flat','Previous step'):'')+btn('tip','Lightbulb','Hint','flat')+btn('setup','Rotate3d','Setup')+btn('notation','BookText','Moves','mobile')+'<div class="end">'+btn('mark',done?'CheckCircle2':'Check',done?'Done':'Mark done',(done?'on ':'')+'desk')+btn('next','',step+1===len?'Finish '+ic('Check',15):(lesson.shape==='letters'?letterStart[Math.floor(Math.random()*letterStart.length)]:'Next')+' '+ic('ChevronRight',16),'primary',step+1===len?'Finish':'Next')+'</div></div><div id="tip" hidden>'+lesson.tip+(lesson.jump?btn('p:3','ChevronRight','3×3 guide','on'):'')+'</div>'+questions()
 if(pageReady)partPage(true)
}
function controls(){
 $('viewTools').innerHTML=btn('mask','Focus','',mask?'on':'',mask?'Show all colors':'Highlight key pieces')+btn('resetView','Rotate3d','','','Reset viewing angle')+btn('full',$('player').classList.contains('full')?'Minimize':'Maximize','','','Expand or restore')
 $('drag').innerHTML=ic('Orbit',16)+'Drag to rotate'
 $('controlsL').innerHTML=btn('speed','',data.speed+'× '+ic('ChevronDown',13),'','Playback speed')+btn('loop','Repeat','',loop?'on':'','Loop sequence')
 $('controlsR').innerHTML=btn('reset','RotateCcw','','','Back to start')+btn('voice',data.voice?'Volume2':'VolumeX','',data.voice?'on':'',data.voice?'Mute narration':'Speak each move')
 transport()
}
function transport(){
 const going=playing||sceneOn||watching;$('transport').innerHTML=btn('back','StepBack','','','Previous move')+btn('play',going?'Pause':'Play','','primary',going?'Pause':'Play',22)+btn('forward','StepForward','','','Next move')
}
const axisNames={U:'top',D:'bottom',F:'front',B:'back',R:'right',L:'left',BR:'back right',BL:'back left',DR:'lower right',DL:'lower left',DBR:'lower back right',DBL:'lower back left',Rs:'middle slice like R',M:'middle slice like L',E:'middle slice like D',S:'middle slice like F',x:'whole puzzle like R',y:'whole puzzle like U',z:'whole puzzle like F'}
function words(m,brief=false){
 m=aliased(m)
 if(pid==='fto'&&m[0]==='y')return 'Turn the whole puzzle to the '+(m==='y'?'left':'right')
 if(pid==='fto'&&m[0]==='z')return 'Tip the whole puzzle over to the '+(m==='z'?'right':'left')
 if(pid==='fto'&&/^[A-Z]+s/.test(m))return 'Only the slice next to the '+axisNames[m.replace(/s'?$/,'')]+' side'+(m.endsWith("'")?', counter clockwise':', clockwise')
 if(pid==='fto'&&/^[A-Z]+w/.test(m))return axisNames[m.replace(/w'?$/,'')][0].toUpperCase()+axisNames[m.replace(/w'?$/,'')].slice(1)+' and the slice next to it'+(m.endsWith("'")?' counter clockwise':' clockwise')
 if(m==='/')return 'Slice the right half'
 if((+pid||pid==='pmx')&&/^[yz]/.test(m))return {z2:'Turn the whole cube upside down',y:'Turn the whole cube to the left',"y'":'Turn the whole cube to the right',y2:'Turn the whole cube halfway round'}[m]||'Turn the whole cube'
 if(m[0]==='('){let [x,y]=nums(m);return brief?[x,y].join(', '):[x,y].map((a,i)=>a?(i?'Bottom ':'Top ')+Math.abs(a)+(a<0?' counter clockwise':' clockwise'):'').filter(Boolean).join(' · ')}
 let [,d,f,h,r]=m.match(/^(\d?)([a-zA-Z]+)(2?)('?)$/)
 if(brief)return (d?d+' ':'')+f.replace('w',' wide')+(h?' two':'')+(r?' prime':'')
 let name=axisNames[f]||f
 if(f.endsWith('w'))name=axisNames[f[0]]+' '+(d||2)+' layers'
 else if(d)name=({2:'second',3:'third'}[d]||d+'th')+' layer in from the '+name
 if(pid==='pyraminx')name=axisNames[f.toUpperCase()]+(f===f.toLowerCase()?' tip':' two layers')
 if(pid==='skewb')name=({R:'lower back right',B:'lower back left',L:'lower front left',D:'lower front right',U:'upper back left',F:'upper front right'})[f]+' corner'
 return name[0].toUpperCase()+name.slice(1)+(h&&pid!=='megaminx'?' half turn':(h?' twice':'')+(r?' counter clockwise':' clockwise'))
}
function update(){
 let cur=Math.min(index,moves.length-1),el=$('moves'),b=el.children[cur]
 for(let i=0;i<el.children.length;i++)el.children[i].className='move '+(lesson.stops?.includes(i)?'roundStart ':'')+(i<index?'done':i===cur?'active':'')
 if(b&&b.offsetTop-el.firstChild.offsetTop+40>el.scrollTop+el.clientHeight||b.offsetTop-el.firstChild.offsetTop<el.scrollTop)el.scrollTop=Math.max(0,b.offsetTop-el.firstChild.offsetTop-10)
 $('counter').textContent=index===moves.length?'Complete':'Move '+(cur+1)+' / '+moves.length
 $('caption').innerHTML=index===moves.length?ic('Check',15)+' Sequence complete':'<b>'+pretty(moves[cur])+'</b> · '+words(moves[cur])
 $("phase").textContent=index<moves.length?(lesson.phases?.filter(p=>p[0]<=index).at(-1)?.[1]||''):''
 if(lesson.yellowGuide){
  let done=index===moves.length,stop=lesson.stops?.includes(index)&&!playing&&!busy
  if(done)$('phase').textContent=lesson.done||'Cross complete. The corners can stay as they are.'
 if(stop)$('caption').innerHTML=ic('Play',14)+' Press Play to continue'
 }
 if(lesson.done&&!lesson.yellowGuide){
  if(index===moves.length)$('phase').textContent=lesson.done
  else if(index&&lesson.stops?.includes(index)&&!playing&&!busy)$('caption').innerHTML=ic('Play',14)+' Press Play to continue'
 }
 $('seek').value=index;$('seek').style.setProperty('--pct',100*index/moves.length+'%')
 if(pageReady)partWords()
}
function pause(){
 ++epoch;playing=false;busy=false;activeTurn=null;stopScenes();window.speechSynthesis?.cancel()
 if(watching){watching=null;if(watchCam){camId++;[yaw,pitch]=watchCam;watchCam=null}showBtns()}
 if(frames){paint();transport()}
}
function say(m){
 return new Promise(resolve=>{if(!data.voice||!window.speechSynthesis)return resolve()
 let u=new SpeechSynthesisUtterance(words(m,data.talk==='short'));u.lang='en-GB';u.rate=Math.min(1.65,.95+data.speed*.17);u.onend=u.onerror=resolve;speechSynthesis.speak(u);setTimeout(resolve,4200)})
}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function turn(back=false){
 if(busy||lettersOn||liveOn())return
 if(!playing&&parting()&&partStep(back))return
 let id=epoch
 if(back&&index===0)return
 if(index===moves.length&&!back)index=0
 busy=true;update()
 let m=back?invert(moves[index-1]):moves[index],t0=performance.now(),delay=(m.includes('2')?720:575)/data.speed
 if(back)$('caption').textContent='Undo · '+words(m)
 let audio=say(m)
 await new Promise(resolve=>{function tick(t){
 if(id!==epoch)return resolve()
 let q=Math.min(1,Math.max(0,(t-t0)/delay)),f=q*q*(3-2*q)
 activeTurn=move(pid,frames[index],m,f);paint()
 if(q>=1)resolve();else requestAnimationFrame(tick)}
 requestAnimationFrame(tick)})
 if(id!==epoch)return
 activeTurn=null;index+=back?-1:1;paint();$('seek').value=index;$('seek').style.setProperty('--pct',100*index/moves.length+'%')
 await audio;if(id!==epoch)return
 if(playing)await wait(170/data.speed)
 if(id!==epoch)return
 busy=false;update()
 const end=parting()?partSpan[1]:moves.length
 if(index===end&&playing){
 if(!loop){playing=false;transport();update();return}
 await wait(700);if(epoch!==id)return
 if(parting())index=partSpan[0]
 }
 if(playing&&!loop&&lesson.stops?.includes(index)){playing=false;transport();update();return}
 if(playing)turn()
}
function play(){if(lettersOn||liveOn())return;if(watching)return stopWatch();if(playing)return pause();if(parting()&&partPlay())return;pause();playing=true;transport();turn()}
function seek(n){if(lettersOn||liveOn())return;pause();index=+n;update();paint()}
$('seek').oninput=e=>seek(e.target.value)
let canvas=$('puzzle')
canvas.onpointerdown=e=>{tapAt=[e.clientX,e.clientY];pointer=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!pointer)return;yaw=pointer[2]+(e.clientX-pointer[0])*.013;pitch=Math.min(1.56,Math.max(-1.56,pointer[3]+(e.clientY-pointer[1])*.013));paint()}
canvas.onpointerup=e=>{pointer=null;if(tapAt&&Math.hypot(e.clientX-tapAt[0],e.clientY-tapAt[1])<7)quizTap(pickAt(canvas,e.clientX,e.clientY));tapAt=null}
canvas.onpointercancel=canvas.onlostpointercapture=()=>pointer=null
let tapAt=null
function methods(){modal(puzzle.name+' methods',puzzle.routes.map((r,i)=>opt('go:'+pid+':'+i+':0',r.name,r.desc+' · '+total(r)+' of '+r.lessons.length+' done',i==routeNo)).join('')+opt('path','Speed path','Find a method for your current average',false,ic('Gauge')))}
const clock=t=>t>=60?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):t+'s'
function path(){
 let a=data.times[pid],idx=a?puzzle.times.filter(t=>a<t).length:0
 let targets=puzzle.path.map(([n,t],i)=>{let range=i===0?clock(puzzle.times[i])+'+':i===5?'Sub '+clock(puzzle.times[4]):clock(puzzle.times[i])+' – '+clock(puzzle.times[i-1]);let j=pid===2?[0,1,1,2,2,2][i]:pid===3?+(i>0):+pid>=4&&+pid<=7?(i<2?0:pid===4?1:i===2?2:1):+(i>=2)
 return opt('go:'+pid+':'+Math.min(j,puzzle.routes.length-1)+':0',speed[i]+' · '+n,t,i===idx&&!!a,'<span class="timeLevel">'+range+'</span>')}).join('')
 modal(puzzle.name+' speed path','<p>Enter a recent average in seconds or m:ss. Use a typical set of solves, rather than your best single.</p><form class="row" id="avg"><input aria-label="Your average" required placeholder="e.g. 1:25 or 85" value="'+(a||'')+'"><button class="primary">Find my level</button></form><small id="avgError"></small>'+targets+'<p><small>These are suggested practice bands, not WCA ranks or professional qualifications. The lower boundary belongs to the slower band. Start a new method earlier if you can solve reliably. Tap a level for the closest available route. Expert milestones can require further study.</small></p>'+opt('refs','Sources & further study','Coaching references and method guides'))
 $('avg').onsubmit=e=>{e.preventDefault();let s=e.target.querySelector('input').value.trim().replace(',','.'),parts=s.split(':').map(Number),t=parts.length===2?60*parts[0]+parts[1]:parts[0];if(!/^(?:\d+:[0-5])?\d+(?:\.\d+)?$/.test(s)||!isFinite(t)||t<=0||parts.length===2&&parts[1]>=60){$('avgError').textContent='Use seconds or minutes and two digits for seconds.';return}data.times[pid]=t;save();path();$('modal').querySelector('.option.on')?.scrollIntoView({block:'center'})}
}
function notation(){
 if(playSets[pid])return playOpen()
 let map=({pmx:{R:'The right part, a quarter turn',L:'The left part, a quarter turn',B:'The back part, a quarter turn',R2:'A half turn. It always stays a pyramid'},sq:{'(a,b)':'Top then bottom, measured in 30° clicks. Count positive clockwise as you look directly at each surface. A minus means counter clockwise.','/':'Turn the right half 180°. Never force a blocked slice.'},skewb:{R:'Lower back right corner',B:'Lower back left corner',L:'Lower front left corner',D:'Lower front right corner',Turn:'Pivot the whole half 120° around the indicated corner.'},pyraminx:{'U R L B':'Top, right, left and rear points. Turn the two layers together by 120°.','u r l b':'Move the small tip alone.'},fto:{'U D F B':'Top, bottom, front and back triangular faces. Each turn is 120°.','L R':'Left and right faces beside the front triangle.','BL BR':'Back left and back right.','Rw':'R and the slice next to it, both together. The w means wide.','Rs':'Only the slice next to R. It goes the same way R does.','y':'Turn the whole puzzle to the left. No sides move.','z':'Tip the whole puzzle over to the right, round the corner pointing at you.'},megaminx:{'U F R L':'Top, front, right and left pentagons. Each click is 72°.','BL BR':'Back left and back right around U.',DR:'The lower side touching F and R. Some guides write D for it.','U2′':'Two clicks counter clockwise. This differs from U2.'}})[pid]||{'U D':'Top and bottom faces','R L':'Right and left faces','F B':'Front and back faces','R2':'Half turn. Either direction works.','Rw':'Right two layers together. The w means wide.','3Rw':'Three layers starting on the right.','2R':'Second slice from the right on its own.','M':'Middle slice in the direction of L.',x:'Rotate the whole cube like R. A prime reverses the rotation.'}
 modal('Reading the moves','<p>Look straight at the face or point you’re turning. A plain letter goes clockwise. A prime mark (′) reverses it.</p><div class="pairs">'+Object.entries(map).map(([m,t])=>'<b>'+m+'</b><span>'+t+'</span>').join('')+'</div><p>Drag to look around. The letters always refer to the starting grip. Reset the view before following along.</p>'+opt('setup','Set up this example','Create the pictured start from a solved puzzle.')+opt('options','Narration & controls','Spoken directions or short notation.'))
}
function grip(){
 if(lesson.grip)return lesson.grip
 if(pid==='pyraminx')return 'The front is blue and the base is white.'
 if(pid==='fto')return 'Yellow on top, red at the front, green on the right.'
 if(pid==='megaminx')return 'Start with the yellow pentagon up and blue towards you. Map these to your own two reference colors.'
 return lesson.green?'Yellow up, green in front, orange on the right.':lesson.white?'White up, green in front, red on the right.':lesson.side?'Orange up, blue in front, yellow on the right.':'Yellow up, blue in front, red on the right.'
}
function setup(){modal('Practice this example','<p>Start solved, with the same color scheme as the end of the demo. '+grip()+' '+(lesson.linked?'For this connected solve, only apply setup if you are starting here. Otherwise continue from the previous step.':'Each lesson is an independent example.')+'</p><h3>Setup from solved</h3><div class="seq">'+pretty(setupText())+'</div>'+btn('copySetup','Copy','Copy setup')+'<h3 style="margin-top:17px">Solution moves</h3><div class="seq">'+pretty(lesson.alg)+'</div>'+btn('copy','Copy','Copy moves')+btn('drill','Timer','Practice','primary'))}
const setupText=()=>lesson.setupAlg||[lesson.end,inverse(lesson.alg)].filter(Boolean).join(' ').replace(pid==='megaminx'?/ZZZ/g:/2'/g,'2')
function library(bank,filter=''){
 let tabs=['steps',...(banks[pid]||[])]
 bank=bank||(!method?routeNo:tabs[1]||'steps')
 let keys=Object.keys(all).filter(k=>all[k].pid===pid&&(bank==='steps'?Number.isInteger(+k.split(':')[1]):k.split(':')[1]===bank))
 if(bank==='steps')keys=keys.filter((k,i)=>keys.findIndex(x=>all[x].name===all[k].name)===i)
 modal(puzzle.name+' cases','<div class="tags">'+tabs.map(t=>btn('bank:'+t,'',t==='steps'?'Lessons':names[t]+' · '+sets[t].length,t===bank?'on':'')).join('')+'</div><small>'+(bank==='steps'?'Pick an example to open its animated lesson.':'Solutions · '+(bank==='pll'?'standard PLL names':'local numbering')+' · '+(bank==='sk'||bank==='py'?'fixed grips, including equivalent angles':'grouped by pattern'))+'</small><div class="row"><input id="filter" placeholder="Find a name, number or sequence" aria-label="Filter cases">'+btn('random','Shuffle','Shuffle','outline')+'</div><div class="cases" id="tiles"></div><div id="more"></div>')
 let found,last;const groups=caseGroups[bank]
 function draw(n=0){
 let q=$('filter').value.trim().toLowerCase().replaceAll('′',"'")
 found=keys.filter(k=>(all[k].name+' '+all[k].alg).toLowerCase().includes(q))
 if(!n)$('tiles').innerHTML=found.length?'':'No matches'
 if(groups&&!n){last=null;found=groups.flatMap(g=>g[1].map(i=>[pid,bank,i-1].join(':'))).filter(k=>found.includes(k))}
 let batch=found.slice(n,n+(groups?60:24))
 batch.forEach(k=>{const G=groups&&groups.find(g=>g[1].includes(+k.split(':')[2]+1));if(G&&G!==last){last=G;$('tiles').insertAdjacentHTML('beforeend','<div class="caseGroup"><h3>'+G[0]+' <span>'+G[1].length+'</span></h3><p>'+G[2]+'</p></div>')}
 let l=all[k],b=document.createElement('button'),c=document.createElement('canvas');b.dataset.act='go:'+k;c.width=c.height=170;b.append(c,(data.done[k]?'✓ ':'')+l.name);$('tiles').append(b);let cam=viewDefault(pid);if(['oll','cll','pll','cmll'].includes(bank))cam=[-.44,.92];render(c,pid,start(pid,l.alg,l.end),...cam,colorsOf(l),true)})
 $('more').innerHTML=found.length>n+(groups?60:24)?'<button id="load">Show more · '+(found.length-n-24)+' remaining</button>':''
 if($('load'))$('load').onclick=()=>draw(n+24)
 }
 $('filter').oninput=()=>draw();$('modal').querySelector('[data-act=random]').onclick=()=>{if(found.length)choose(found[Math.floor(Math.random()*found.length)])};draw()
}
function drill(){
 modal('Practice · '+lesson.name,'<p>Make the starting position on your puzzle. Press Start when ready, then tap anywhere on the timer to stop. Space works too.</p><small>Setup from solved</small><div class="seq">'+pretty(setupText())+'</div><div class="clock" id="clock">0.00</div><button id="pad" class="primary timerpad" data-act="time">Start</button><div id="stats"></div>'+btn('setup','Eye','Reveal moves')+btn('again','Shuffle','Another case'))
 stats()
}
function stats(){let times=data.pb[keyNow]||[];$('stats').innerHTML='<p style="text-align:center;margin:14px">'+(times.length?times.length+' attempts · Best '+Math.min(...times).toFixed(2)+'s · Last '+times.at(-1).toFixed(2)+'s '+btn('undo','Undo2','','','Undo last time'):'No attempts yet')+'</p>'}
function timeTap(){
 if(t0){let sec=(performance.now()-t0)/1000;clearInterval(timer);t0=0;$('clock').textContent=sec.toFixed(2);$('pad').textContent='Start again';if(sec>.15){(data.pb[keyNow]??=[]).push(sec);save();stats()}}
 else{t0=performance.now();$('pad').textContent='Stop';timer=setInterval(()=>{$('clock').textContent=((performance.now()-t0)/1000).toFixed(2)},25)}
}
function options(){modal('Guide settings',opt('voice','Speak the moves',data.voice?'On · waits for the voice before moving on':'Off · uses your device voice',data.voice)+opt('talk','Short notation',data.talk==='short'?'R prime':'Right counter clockwise',data.talk==='short')+opt('speed','Playback speed',data.speed+'×')+opt('notation','Notation','Symbols for the current puzzle')+'<p><small>Space plays or pauses. Arrow keys step through moves. Esc closes the expanded player. Bookmarks, progress and practice times stay on this device.</small></p>'+opt('refs','Guide notes & sources','Scope, credits and additional reading'))}
function refs(){modal('Guide notes','<p>Each step starts from a worked example. Use Setup to copy it on a real puzzle. Match the pattern and grip before applying a sequence on a different scramble.</p><p>Time bands are FaceT coaching suggestions. Technique and consistency matter more than a single time. Advanced drills are starting points for further study. Generated cases prioritise coverage over finger-trick efficiency.</p><h3>Further study</h3>'+[...new Set([...puzzle.source,...Object.keys(books)])].map(k=>'<div><a style="white-space:normal" target="_blank" rel="noopener" href="'+books[k][1]+'">'+books[k][0]+ic('BookOpen',15)+'</a></div>').join('')+'<small>Puzzle geometry from cubing.js 0.66.1 (MPL 2.0). Icons by Lucide. Inter and Space Grotesk under the SIL Open Font License.</small>')}
function fullscreen(){let f=$('player').classList.toggle('full');document.body.style.overflow=f?'hidden':'';controls();sizeCanvas()}
function mark(v){data.done[keyNow]=v;save();sidebar();info();workBar()}
function next(){mark(true);let k=[pid,routeNo,step+1].join(':');if(all[k])return choose(k)
 modal('End of '+lesson.tag,'<p>'+(method?total(method)+' of '+method.lessons.length+' steps marked done. Revisit any you skipped, or try the next technique.':'You’ve reached the end of this set.')+'</p>'+opt('steps','Review steps','Return to an example')+opt('path','Speed path','Choose a new goal')+opt('drill','Practice','Time the last case'))}
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-act]');if(!b)return;let [a,...rest]=b.dataset.act.split(':'),v=rest.join(':')
 // phones: the banner gets out of the way once you start, and comes back when you're looking through puzzles or methods
 if(['next','prev','part','case','bit','play','forward','at','go','yellow','tip'].includes(a))document.body.classList.add('busy')
 if(['p','methods','cases','home','path'].includes(a))document.body.classList.remove('busy')
 switch(a){
 case 'yellow':if(v==='cross'){if(parting())goPart(partList.length-1);else yellowDone()}else{keepPart=parting();choose(keyNow,false,v,v==='dot'?0:1);keepPart=false};break
 case 'yrotate':keepPart=parting();choose(keyNow,false,lesson.shape,(lesson.angle+1)%(lesson.shape==='el'?4:2));keepPart=false;break
 case 'case':keepPart=parting()&&!introPage(keyNow);choose(keyNow,false,v);keepPart=false;break
 case 'fs':findShape(v);break
 case 'bit':goBit(v);break
 case 'pad':padTurn(v);break
 case 'play':v?playDo(v):play();break // play:something is a button on the notation sheet
 case 'quiz':quizHelp(v);break
 case 'try':tryOpen();break
 case 'playground':playOpen();break
 case 'mine':playOpen();break
 case 'hands':setHands(v);if($('modal').open)playOpen();break
 case 'clinic':clinic();break
 case 'match':editor(v==='last');break
 case 'tile':case 'blank':case 'generate':case 'sample':editTile(a,v);break
 case 'home':choose('3:0:0');break
 case 'go':choose(v);break
 case 'guide':choose(method?current():pid+':0:0');break
 case 'p':choose(v+':0:0');break
 case 'methods':methods();break
 case 'steps':modal(lesson.tag,stepList()+opt('methods','Methods','Change your route'));break
 case 'options':options();break
 case 'refs':refs();break
 case 'close':$('modal').close();break
 case 'cases':library();break
 case 'bank':library(v);break
 case 'saved':modal('Saved lessons',data.saved.filter(k=>all[k]).map(k=>opt('go:'+k,all[k].name,catalog[all[k].pid].name+' · '+all[k].tag)).join('')||'<p>Tap the bookmark next to a lesson title to keep it here.</p>');break
 case 'star':data.saved=data.saved.includes(keyNow)?data.saved.filter(x=>x!==keyNow):[keyNow,...data.saved];info();save();note(data.saved.includes(keyNow)?'Saved':'Removed');break
 case 'path':path();break
 case 'notation':notation();break
 case 'mask':data.light=mask=!mask;save();paint();controls();break
 case 'resetView':if(parting()&&!lettersOn){camTo(part().cam||viewNow());break}
 [yaw,pitch]=lesson.view?[...lesson.view]:lesson.yellowGuide?[-.18,.98]:lesson.under?[-.5,-.45]:lesson.track?[-.24,.31]:lesson.onlyWhite||lesson.finish?[-.6,.72]:viewDefault(pid);paint();break
 case 'full':fullscreen();break
 case 'at':seek(v);turn();break
 case 'speed':modal('Playback speed',[.25,.5,.75,1,1.25,1.5,2,3].map(n=>opt('rate:'+n,n+'×',n===1?'Normal':n<1?'Break down a trigger':'Flow practice',n===data.speed)).join(''));break
 case 'rate':data.speed=+v;save();$('modal').close();controls();break
 case 'talk':data.talk=data.talk==='short'?'words':'short';save();options();break
 case 'loop':loop=!loop;controls();break
 case 'voice':if(!window.speechSynthesis){modal('Voice unavailable','This browser does not provide speech. The move captions still work.');break}
 data.voice=!data.voice;if(!data.voice)speechSynthesis.cancel();else if(!playing)say(moves[index]||moves[0]);save();controls();if($('modal').open)options();break
 case 'reset':if(parting()&&!lettersOn){pause();partReset()}else seek(0);break
 case 'part':goPart(+v);break
 case 'onebit':data.whole=!data.whole;save();choose(keyNow,false,lesson.shape||'line',lesson.angle||0);break
 case 'back':pause();turn(true);break
 case 'forward':pause();turn();break
 case 'tip':$('tip').hidden=!$('tip').hidden;if(!$('tip').hidden)$('tip').scrollIntoView({block:'nearest'});break
 case 'setup':setup();break
 case 'copy':case 'copySetup':try{await navigator.clipboard.writeText(a==='copy'?lesson.alg:setupText());b.textContent='Copied'}catch{b.textContent='Select the text above'}break
 case 'mark':mark(!data.done[keyNow]);break
 case 'next':next();break
 case 'prev':choose([pid,routeNo,step-1].join(':'));break
 case 'drill':drill();break
 case 'time':timeTap();break
 case 'undo':data.pb[keyNow]?.pop();save();stats();break
 case 'again':{let n=method?method.lessons.length:sets[routeNo].length;choose([pid,routeNo,(step+1+Math.floor(Math.random()*(n-1)))%n].join(':'));drill();break}
 }
})
$('modal').onclose=()=>{clearInterval(timer);t0=0;if(!$('modal').open)toy=null}
document.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT'&&e.target.type!=='range')return
 if($('modal').open){if($('pad')&&e.code==='Space'){e.preventDefault();timeTap()}return}
 if(e.key==='Escape'&&$('player').classList.contains('full'))fullscreen()
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();pause();turn(e.code==='ArrowLeft')}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(playing||watching))pause()})
const fromLink=location.hash.slice(1);choose(all[fromLink]?fromLink:current(),false)
new ResizeObserver(sizeCanvas).observe($('view'))
