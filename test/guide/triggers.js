// The triggers: short bits of alg you do so often that your hands learn them. tap Practice it under an alg to learn one.
// with a smart cube connected it counts them for you, and you can hold the cube any way you like
const TRIGGERS={
 righty:{name:'the sexy move',also:'righty',alg:"R U R' U'",how:'Right side up, flick the top away with your finger, right side down, flick the top back. Your left hand only holds on.',why:'It’s most of what you need for your first solve, and you’ll still be using it when you’re fast.'},
 lefty:{name:'the lefty',also:'the sexy move with your left hand',alg:"L' U' L U",how:'The same thing in the mirror. Left side up, flick the top away, left side down, flick it back.',why:'It’ll feel wrong for a day or two. If you learn it now you won’t have to turn the cube round so much later.'},
 sledge:{name:'the sledgehammer',also:'sledge',alg:"R' F R F'",how:'Right side down, push the front with your thumb, right side up, pull the front back.',why:'It turns up in loads of OLLs, and it’s nearly the whole of a Skewb.'},
}
// which ones are inside this alg?
const triggersIn=a=>{
 const flat=' '+a+' ',on=pid===3||pid===2?Object.keys(TRIGGERS).filter(k=>flat.includes(' '+TRIGGERS[k].alg+' ')):[]
 return on.length?'<div class="trigs">'+on.map(k=>'<button data-trig="'+k+'">'+ic('Repeat',15)+(data.trig?.[k]?'':'Learn ')+TRIGGERS[k].name+'</button>').join('')+'</div>':''
}
let tr=null // the one you're on: k, moves, i = which move you're up to, n = how many you've done, hide = letters covered up
function openTrigger(k){
 const T=TRIGGERS[k];tr={k,moves:T.alg.split(' '),i:0,n:0,hide:false,t0:0,sides:[]}
 modal(T.name[0].toUpperCase()+T.name.slice(1),'<p>'+T.how+'</p><div id="trPad"></div><p class="trWhy">'+(k==='lefty'?'':'Also called '+T.also+'. ')+T.why+'</p>')
 $('modal').addEventListener('close',shutTrigger,{once:true});drawTrigger()
}
function shutTrigger(){if(!tr)return;tr=null;window.cubeBack?.()}
function drawTrigger(say){
 const live=window.cubeOn?.(),full=tr.n>=6
 $('trPad').innerHTML='<div class="trMoves">'+tr.moves.map((m,i)=>'<button data-trmove="'+i+'" class="move '+(i<tr.i?'done':i===tr.i&&!full?'active':'')+'">'+(tr.hide&&i>=tr.i?'?':pretty(m))+'</button>').join('')+'</div><div class="trDots" aria-label="'+tr.n+' of 6 done">'+[0,1,2,3,4,5].map(i=>'<i class="'+(i<tr.n?'lit':'')+(i===tr.n-1&&tr.i===0?' pop':'')+'"></i>').join('')+'</div><p class="trSay" aria-live="polite">'+(say||(full?'That’s six, and your cube’s back where it started. '+(tr.hide?'You know it.':'Now cover it up and do six more.'):tr.n===0&&!tr.i?(live?'Do it on your cube. Six in a row takes you back to where you started.':'Do it on your cube and tap each move as you go. Six in a row takes you back to where you started.'):tr.n>2&&!tr.hide?'Your hands are getting it. Try covering it up.':'Keep going. '+(6-tr.n)+' to go.'))+'</p><div class="row"><button data-trhide="1" class="outline">'+(tr.hide?'Show the moves':'Cover it up')+'</button><button data-tragain="1" class="'+(full?'primary':'outline')+'">Start again</button></div>'
}
function hitTrigger(){
 tr.i++
 if(tr.i<tr.moves.length)return drawTrigger()
 tr.i=0;tr.n++;tr.sides=[]
 if(tr.n===6&&tr.hide){(data.trig||={})[tr.k]=true;save();info()}
 drawTrigger()
}
// a turn from the real cube. it goes by the pattern: which side first, which second, and which way each one goes
window.triggerTurn=(face,prime)=>{
 if(!tr)return false
 const OP={U:'D',D:'U',R:'L',L:'R',F:'B',B:'F'},fits=i=>{
  const m=tr.moves[i],slot=tr.moves[0][0]===m[0]?0:1,s=tr.sides[slot]
  return m.endsWith("'")===!!prime&&(s?s===face:face!==tr.sides[1-slot]&&face!==OP[tr.sides[1-slot]])&&(tr.sides[slot]=face,true)
 }
 if(tr.n>=6){tr.n=0;tr.i=0;tr.sides=[]}
 if(fits(tr.i))hitTrigger()
 else{const was=tr.i;tr.i=0;tr.sides=[];if(was&&fits(0))tr.i=1;drawTrigger(was?'Not quite. Go again from the start.':'Start with '+pretty(tr.moves[0])+'.')}
 return true
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-trig],[data-trmove],[data-trhide],[data-tragain]');if(!b)return
 if(b.dataset.trig)return openTrigger(b.dataset.trig)
 if(!tr)return
 if(b.dataset.trhide){tr.hide=!tr.hide;if(tr.hide){tr.n=0;tr.i=0;tr.sides=[]}return drawTrigger()}
 if(b.dataset.tragain){tr.n=0;tr.i=0;tr.sides=[];return drawTrigger()}
 if(tr.n>=6){tr.n=0;tr.i=0}
 if(+b.dataset.trmove===tr.i)hitTrigger();else drawTrigger('It’s '+pretty(tr.moves[tr.i])+' next.')
})
