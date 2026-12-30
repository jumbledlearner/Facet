// a puzzle you can toy with. tap a move and it turns, and it stays turned.
// the notation sheet uses it, so you can try any move in the middle of a lesson without losing your place.
// to give another puzzle one, add it to playSets. everything else here works for any puzzle the engine knows.
const playSets={
 fto:{
  colors:()=>({...palette,...ftoHolds.yellow}),
  view:[-.23,.5],
  hold:'Hold it with one corner pointing at you. The letters are for <b>where a side is</b>, so they stay put when the puzzle turns.',
  // [heading, moves, open to start with]
  groups:[
   ['The four you can see',['U','F','R','L'],true],
   ['Round the back',['BL','BR','D','B']],
   ['Wide and slice',['Rw','Rs'],false,'<b>w</b> is wide: the side and the slice next to it, together. <b>s</b> is the slice on its own. These two are the only ones our guide uses.'],
   ['The whole puzzle',['y','z'],false,'These don’t turn a side. You’re only changing how you hold it. On a real one, that’s your hands moving.'],
  ],
  scramble:['U','F','R','L','BL','BR','D','B'],
  // which letter goes on which side. the engine calls the back BB
  sides:{U:'U',F:'F',R:'R',L:'L',BL:'BL',BR:'BR',D:'D',BB:'B'},
  whole:m=>/^[yz]/.test(m),
 },
}
let toy=null

// puts a letter on every side you can see. it goes by where the side is, never by which stickers are on it
function playLetters(s){
 const P=playSets[toy.id],A=geos[toy.id].a,used={}
 return s.map(b=>{
  if(b.t!=='CENTERS')return b
  const side=Object.keys(P.sides).find(f=>!used[f]&&dot(b.n,A[f])>.99)
  if(!side)return b
  used[side]=true
  return {...b,label:P.sides[side]}
 })
}
const playPlain=s=>s.map(b=>({...b,match:'plain',label:undefined}))
function playPaint(frame){
 const el=$('playCv');if(!el||!toy)return
 let s=frame||playPlain(toy.s)
 if(toy.letters&&!frame)s=playLetters(s)
 render(el,toy.id,s,toy.yaw,toy.pitch,playSets[toy.id].colors(),false,true)
}
const playSolved=s=>{const A=geos[toy.id].a;return Object.keys(playSets[toy.id].sides).every(f=>new Set(s.filter(b=>dot(b.n,A[f])>.99).map(b=>b.c)).size===1)}
function playKeep(){data.play={...data.play,[toy.id]:{base:toy.base,hist:toy.hist}};save()}

function playOpen(){
 const P=playSets[pid],kept=data.play?.[pid]||{}
 toy={id:pid,base:kept.base||'',hist:kept.hist||[],redo:[],yaw:P.view[0],pitch:P.view[1],letters:true,busy:false}
 toy.s=apply(pid,model(pid),(toy.base+' '+toy.hist.join(' ')).trim())
 const group=([name,ms,open,why])=>'<details class="more playGroup"'+(open?' open':'')+'><summary>'+name+'</summary>'+(why?'<p>'+why+'</p>':'')+'<div class="padRow">'+[...ms,...ms.map(m=>m+"'")].map(m=>'<button class="move" data-play="'+m+'" aria-label="'+words(m)+'">'+pretty(m)+'</button>').join('')+'</div></details>'
 modal('Try the moves','<div class="playTop"><canvas id="playCv" width="720" height="560" aria-label="A puzzle you can turn"></canvas><p id="playSay" aria-live="polite"></p><div id="playHist"></div>'
  +'<div class="playBar">'+btn('play:undo','Undo2','','','Undo')+btn('play:redo','Redo2','','','Redo')+btn('play:mix','Shuffle','Scramble')+btn('play:new','RotateCcw','Start again')+btn('play:view','Rotate3d','','','Look from the front again')+btn('play:letters','Type','','on','Letters on the sides')+btn('play:speed','',data.speed+'×','','How fast it turns')+'</div></div>'
  +P.groups.map(group).join('')+'<p class="pnote">'+P.hold+'</p>'
  +'<details class="more"><summary>How do I read a move?</summary><p>A letter means turn that side <b>clockwise</b>, as if you were looking straight at it. A ′ means the other way. Drag the puzzle to look round it. That’s only you looking, nothing turns.</p></details>')
 const el=$('playCv');let drag=null
 el.onpointerdown=e=>{drag=[e.clientX,e.clientY,toy.yaw,toy.pitch];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!drag)return;toy.yaw=drag[2]+(e.clientX-drag[0])*.013;toy.pitch=Math.min(1.56,Math.max(-1.56,drag[3]+(e.clientY-drag[1])*.013));if(!toy.busy)playPaint()}
 el.onpointerup=el.onpointercancel=()=>drag=null
 playSay();playPaint()
}
function playSay(text){
 const n=toy.hist.length
 $('playSay').innerHTML=text||(playSolved(toy.s)?(toy.base||n?'Solved. Back where it started.':'Tap a move and watch. You can’t break anything.'):'Carry on, or tap Undo to go back a step.')
 $('playHist').innerHTML=(toy.base?'<span class="was">Scrambled</span>':'')+toy.hist.slice(-14).map(m=>'<span>'+pretty(m)+'</span>').join('')
 const bar=document.querySelector('.playBar');if(!bar)return
 bar.querySelector('[data-act="play:undo"]').disabled=!n
 bar.querySelector('[data-act="play:redo"]').disabled=!toy.redo.length
}
// lights up what's about to move, then turns it
async function playTurn(m,how){
 if(!toy||toy.busy)return
 toy.busy=true
 const P=playSets[toy.id],from=playPlain(toy.s),whole=P.whole(m),moved=move(toy.id,from,m,.01)
 const lit=whole?from:from.map((b,i)=>({...b,match:moved[i]===from[i]?'muted':'glow'}))
 $('playSay').innerHTML='<b>'+pretty(m)+'</b> · '+words(m)+(whole?'. No side turns, you’re only holding it differently.':'')
 const quick=matchMedia('(prefers-reduced-motion:reduce)').matches,ms=600/data.speed
 playPaint(toy.letters?playLetters(lit):lit)
 if(!quick)await new Promise(r=>setTimeout(r,whole?120:380/data.speed))
 const t0=performance.now()
 if(!quick)await new Promise(done=>requestAnimationFrame(function tick(t){
  if(!$('playCv'))return done()
  const q=Math.min(1,(t-t0)/ms);playPaint(move(toy.id,lit,m,q*q*(3-2*q)))
  q<1?requestAnimationFrame(tick):done()
 }))
 toy.s=move(toy.id,toy.s,m)
 if(how==='undo')toy.redo.push(toy.hist.pop())
 else{toy.hist.push(m);if(how!=='redo')toy.redo=[]}
 toy.busy=false;playKeep()
 if($('playCv')){playPaint();playSay(playSolved(toy.s)?'':'<b>'+pretty(m)+'</b> · '+words(m)+(how==='undo'?' (that undid your last move)':''))}
}
function playDo(what){
 if(!toy||toy.busy)return
 const P=playSets[toy.id]
 if(what==='undo'&&toy.hist.length)return playTurn(inverse(toy.hist.at(-1)),'undo')
 if(what==='redo'&&toy.redo.length)return playTurn(toy.redo.pop(),'redo')
 if(what==='mix'){
  const ms=[];while(ms.length<24){const m=P.scramble[Math.random()*P.scramble.length|0];if(ms.at(-1)?.replace("'",'')!==m)ms.push(m+(Math.random()<.5?"'":''))}
  toy.base=ms.join(' ');toy.hist=[];toy.redo=[];toy.s=apply(toy.id,model(toy.id),toy.base);playKeep();playPaint();playSay('Scrambled. Have a toy.')
 }
 if(what==='new'){toy.base='';toy.hist=[];toy.redo=[];toy.s=model(toy.id);playKeep();playPaint();playSay()}
 if(what==='view'){[toy.yaw,toy.pitch]=P.view;playPaint()}
 if(what==='letters'){toy.letters=!toy.letters;document.querySelector('[data-act="play:letters"]').classList.toggle('on',toy.letters);playPaint()}
 if(what==='speed'){const all=[.5,1,1.5,2];data.speed=all[(all.indexOf(+data.speed)+1)%all.length];save();document.querySelector('[data-act="play:speed"]').textContent=data.speed+'×'}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(b)playTurn(b.dataset.play)})
