// "Before you start" on 3x3 Beginner: tap a letter, the side it means glows, then it turns.
// the words under the cube change with each one.
const letterSides={
 R:{name:'Right',face:'right face',goes:['The front right column moves up.','The front right column moves down.','The front right column ends up at the back.']},
 L:{name:'Left',face:'left face',goes:['The front left column moves down.','The front left column moves up.','The front left column ends up at the back.']},
 U:{name:'Up',face:'top face',goes:['The top row at the front moves to the left.','The top row at the front moves to the right.','The top row at the front ends up at the back.']},
 D:{name:'Down',face:'bottom face',goes:['The bottom row at the front moves to the right.','The bottom row at the front moves to the left.','The bottom row at the front ends up at the back.']},
 F:{name:'Front',face:'front face',goes:['It goes round like a clock.','It goes round like a clock running backwards.','The top of it ends up at the bottom.']},
 B:{name:'Back',face:'back face',goes:['The row at the back of the top moves to the left. It looks backwards from here, so imagine walking round behind it.','The row at the back of the top moves to the right. It looks backwards from here, so imagine walking round behind it.','The row at the back of the top ends up at the bottom.']}
}
const letterStart=["Let's solve this thing","How hard can it possibly be?","I suppose we'd better solve it then"]
let lettersOn=false
const bright=s=>s.map(b=>({...b,match:'plain'})) // nothing dimmed while it's sitting still
function letterWords(m){
 const s=letterSides[m[0]],kind=m.endsWith("'")?1:m.endsWith('2')?2:0
 return {title:s.name+['',' prime',' two'][kind],
  turn:'Turn the '+s.face+[' clockwise.',' counter clockwise.',' twice.'][kind],
  goes:(kind===2?'It doesn\'t matter which way. ':'From where you\'re sitting, ')+(kind===2?s.goes[kind]:s.goes[kind][0].toLowerCase()+s.goes[kind].slice(1))}
}
// the front is whichever side is facing you, so the letters go round with you when you turn it to look
const letterRing='FRBL',letterDir={F:[0,0,1],R:[1,0,0],B:[0,0,-1],L:[-1,0,0]}
const letterFront=()=>[...letterRing].reduce((a,b)=>facing(letterDir[b],[yaw,0])>facing(letterDir[a],[yaw,0])+.001?b:a)
const letterSide=k=>'UD'.includes(k)?k:letterRing[(letterRing.indexOf(k)+letterRing.indexOf(letterFront()))%4]
function letterTags(){
 const on=Object.fromEntries([...'UDFRBL'].map(k=>[letterSide(k),k])),dirs={...letterDir,U:[0,1,0],D:[0,-1,0]}
 frames[0]=frames[0].map(b=>b.t==='center'?{...b,label:on[Object.keys(dirs).find(k=>dot(b.n,dirs[k])>.99)]}:b)
 const el=$('letterFront'),b=frames[0].find(b=>b.t==='center'&&b.label==='F'),say=b&&'The front is whichever side’s facing you. Right now that’s <b>'+colorWord(b.c)+'</b>.'
 if(el&&say&&el.innerHTML!==say)el.innerHTML=say
}
// called every time a page opens. puts the buttons in, or tidies them away
function lettersPage(){
 lettersOn=lesson.shape==='letters'
 $('player').classList.toggle('letters',lettersOn)
 $('letters')?.remove()
 if(!lettersOn)return
 frames=[bright(start(pid,'',lesson.end))];index=0;moves=[];$('counter').textContent=''
 const box=document.createElement('div');box.id='letters'
 box.innerHTML='<div class="letterSay" aria-live="polite"><p>Tap one to see it turn.</p></div><p id="letterFront"></p><div class="letterGrid">'+Object.keys(letterSides).flatMap(k=>[k,k+"'",k+'2']).map(m=>'<button data-letter="'+m+'" aria-label="'+letterWords(m).title+'">'+pretty(m)+'</button>').join('')+'</div><button class="letterBack" data-letter="solved">Put it back how it was</button>'
 $('moves').before(box);paint()
}
async function tapLetter(m){
 pause()
 const id=epoch
 for(const b of document.querySelectorAll('[data-letter]'))b.classList.toggle('on',b.dataset.letter===m)
 if(m==='solved'){frames=[bright(start(pid,'',lesson.end))];$('letters').querySelector('.letterSay').innerHTML='<p>Tap one to see it turn.</p>';paint();return}
 const w=letterWords(m);$('letters').querySelector('.letterSay').innerHTML='<h3><b>'+pretty(m)+'</b> '+w.title+'</h3><p>'+w.turn+' '+w.goes+'</p>'
 // everything on that side glows and the rest goes dim, then it turns
 letterTags()
 const from=frames[0],real=letterSide(m[0])+m.slice(1),after=move(pid,from,real),going=after.map((b,i)=>b.p.some((v,k)=>Math.abs(v-from[i].p[k])>.001)||(b.t==='center'&&b.c===from[i].c&&Math.max(...b.v.flat().map((v,k)=>Math.abs(v-from[i].v.flat()[k])))>.001))
 const lit=from.map((b,i)=>({...b,match:going[i]?'glow':'muted'}))
 const draw=s=>render($('puzzle'),pid,s,yaw,pitch,col(),false,true)
 frames=[bright(after)]
 const t0=performance.now(),glow=420,time=m.endsWith('2')?800:600
 await new Promise(done=>{function tick(t){
  if(id!==epoch||!lettersOn)return done()
  const q=Math.min(1,Math.max(0,(t-t0-glow)/time)),f=q*q*(3-2*q)
  activeTurn=q?move(pid,lit,real,f):lit;draw(activeTurn)
  if(q<1)requestAnimationFrame(tick);else setTimeout(done,260)}
  requestAnimationFrame(tick)})
 if(id!==epoch)return
 activeTurn=null;paint()
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-letter]');if(b&&lettersOn)tapLetter(b.dataset.letter)})
