// Find my shape, for the Square-1's Cube Shape page.
// you say what your top and bottom look like, and it shows the shortest way back to a cube, one slice at a time. it's never more than 7.
// a layer is 12 slots. E = thin piece, cC = the two halves of a wide one. slots 0 to 5 are the half that flips when you slice,
// and they go round the same way as the guide's own puzzle (engine.js), so the numbers here are the same as the moves everywhere else
const SQ=(()=>{
 const build=p=>[...p].map(x=>x==='E'?'E':'cC').join('')
 const spin=(s,n)=>{n=((n%12)+12)%12;return s.slice(n)+s.slice(0,n)}
 const turns=s=>Array.from({length:12},(_,i)=>spin(s,i))
 const canon=s=>turns(s).filter(r=>r[0]!=='C').sort()[0]
 const open=s=>s[0]!=='C'&&s[6]!=='C'
 const over=h=>[...h].reverse().map(x=>x==='c'?'C':x==='C'?'c':x).join('')
 const turn=([t,b],x,y)=>[spin(t,x),spin(b,-y)]
 const slice=([t,b])=>open(t)&&open(b)?[over(b.slice(0,6))+t.slice(6),over(t.slice(0,6))+b.slice(6)]:null
 const key=([t,b])=>canon(t)+'/'+canon(b)
 const CUBE=build('EWEWEWEW')
 // how many slices every pair of shapes is from a cube
 const far={[key([CUBE,CUBE])]:0},list=[[CUBE,CUBE]]
 for(let i=0;i<list.length;i++){const s=list[i]
  for(let x=0;x<12;x++)for(let y=0;y<12;y++){const n=slice(turn(s,x,y));if(!n)continue;const k=key(n);if(!(k in far)){far[k]=far[key(s)]+1;list.push(n)}}}
 // the names everybody uses (Lars Vandenbergh's). they're written going clockwise as you look straight at the layer
 const NAMES={EWEWEWEW:'Square',EEWEWWEW:'Kite',EEWWEEWW:'Barrel',EEWEEWWW:'Shield',EEWWEWEW:'Left fist',EEWEWEWW:'Right fist',EEEWEWWW:'Left paw',EEEWWWEW:'Right paw',EEEWWEWW:'Mushroom',EEEEWWWW:'Scallop',
  WWWWWW:'Star',EEWWWWW:'Paired edges',EWEWWWW:'Perpendicular edges',EWWEWWW:'Parallel edges',
  EEEEEEEEWW:'8',EEEEEEEWEW:'7-1',EEEEEEWEEW:'6-2',EEEEEWEEEW:'5-3',EEEEWEEEEW:'4-4',
  EEEEEEWWW:'6',EEEEEWEWW:'Left 5-1',EEEEEWWEW:'Right 5-1',EEEEWEEWW:'Left 4-2',EEEEWWEEW:'Right 4-2',EEEEWEWEW:'4-1-1',EEEWEEEWW:'3-3',EEEWEEWEW:'3-2-1',EEEWEWEEW:'3-1-2',EEWEEWEEW:'2-2-2'}
 const least=p=>Array.from({length:p.length},(_,i)=>p.slice(i)+p.slice(0,i)).sort()[0]
 const NAME={};for(const [p,n] of Object.entries(NAMES))NAME[least(p)]=n
 // a layer's pieces going clockwise as you look at it. the top's slots go the other way round, so it gets reversed
 const pieces=(s,top)=>{const p=canon(s).replace(/cC/g,'W');return top?[...p].reverse().join(''):p}
 const name=(s,top)=>NAME[least(pieces(s,top))]
 // the layer you'd need for a name, either looking down at the top or up at the bottom
 const make=(p,top)=>build(top?[...p].reverse().join(''):p)
 const thin=s=>[...s].filter(x=>x==='E').length
 const groups=s=>{const c=canon(s);if(!c.includes('c'))return 1;return [...c].filter((x,i)=>x==='E'&&c[(i+11)%12]!=='E').length}
 const dist=s=>far[key(s)]
 // the famous ones, and the path everybody learns: 8 and a star, two scallops, two barrels, two kites
 const known=s=>{const a=name(s[0],true),b=name(s[1],false),two=n=>a===n&&b===n;return two('Square')?5:two('Kite')?4:two('Barrel')?3:two('Scallop')?2:[a,b].sort().join()==='8,Star'?1:0}
 const short=n=>n>6?n-12:n
 // the best slice from here: one closer to a cube, through a famous shape if there's a choice, then tidier groups, then the least turning
 function next(s){
  const d=dist(s);if(!d)return null
  let best
  for(let x=0;x<12;x++)for(let y=0;y<12;y++){
   const lined=turn(s,x,y),n=slice(lined);if(!n||dist(n)!==d-1)continue
   const score=[-known(n),groups(n[0])+groups(n[1]),Math.abs(short(x))+Math.abs(short(y)),x,y]
   if(!best||score.some((v,i)=>v!==best.score[i]&&score.slice(0,i).every((w,j)=>w===best.score[j])&&v<best.score[i]))best={x:short(x),y:short(y),lined,after:n,score}
  }
  return best
 }
 const mirror=s=>over(s)
 return {build,spin,canon,open,turn,slice,key,far,CUBE,NAMES,name,make,thin,groups,dist,known,next,mirror,pieces,short}
})()

icons.RotateCw='<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>'
// ---------------------------------------------------------------- the pictures
// looking down at the top the front of the puzzle is at the bottom of the picture. looking at the underside it's at the top
function shapeSVG(s,top,o={}){
 const size=o.size||150,c=size/2,R=size/3.25,rho=R/Math.cos(PI/12),tip=R*Math.SQRT2
 const at=(deg,r)=>{const t=deg*PI/180;return [(c+r*Math.sin(t)).toFixed(1),(c+(top?1:-1)*r*Math.cos(t)).toFixed(1)]}
 let out=''
 for(let j=0;j<12;j++){
  if(s[j]==='C')continue
  const wide=s[j]==='c',a=(2*j-1)*15,pts=wide?[[c,c],at(a,rho),at(a+30,tip),at(a+60,rho)]:[[c,c],at(a,rho),at(a+30,rho)]
  out+='<polygon class="'+(wide?'sw':'st')+(o.half&&j<6?' flips':'')+'" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'
 }
 if(o.cut){const p=at(-15,tip*1.08),q=at(165,tip*1.08),f=at(0,tip*1.12);out+='<line class="scut" x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'"/><text class="sfront" x="'+f[0]+'" y="'+(+f[1]+(top?9:-2))+'" text-anchor="middle">front</text>'}
 let lean=0
 if(o.tidy){let x=0,y=0;[...s].forEach((p,j)=>{if(p==='E'){x+=Math.sin(j*PI/6);y+=Math.cos(j*PI/6)}});if(Math.hypot(x,y)>.3)lean=(top?1:-1)*Math.atan2(x,y)*180/PI+(top?180:0)}
 return '<svg class="shape" viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" role="img" aria-label="'+(o.label||SQ.name(s,top))+'"><g transform="rotate('+lean.toFixed(1)+' '+c+' '+c+')">'+out+'</g></svg>'
}

// ---------------------------------------------------------------- the pop up
let fs=null
const fsPair=s=>'<b>'+SQ.name(s[0],true)+'</b> on top and <b>'+SQ.name(s[1],false)+'</b> underneath'
const fsAway=n=>!n?'It’s a cube.':n===1?'One slice from a cube.':n+' slices from a cube.'
const fsSteps=(n,what)=>!n?'Leave the '+what+' where it is':'Turn the '+what+' '+Math.abs(n)+(Math.abs(n)===1?' step ':' steps ')+(n>0?'clockwise':'counter clockwise')
// a wee block tipping away from you and back, next to the way not to do it
function fsTilt(){
 const box=(cl,word,ok)=>'<figure class="stilt '+cl+'"><div class="sbox"><i class="f1">top</i><i class="f2">front</i><i class="f3">bottom</i><i class="f4"></i><i class="f5"></i><i class="f6"></i></div><figcaption>'+ic(ok?'Check':'X',15)+' '+word+'</figcaption></figure>'
 return '<div class="stilts">'+box('good','Tip it away from you',true)+box('bad','Not over sideways',false)+'</div>'
}
function fsGallery(n,top){
 const list=Object.entries(SQ.NAMES).filter(([p])=>[...p].filter(x=>x==='E').length===n)
 return '<div class="sgrid">'+list.map(([p,nm])=>'<button data-act="fs:'+(top?'top':'bot')+':'+p+'">'+shapeSVG(SQ.canon(SQ.make(p,top)),top,{size:96,tidy:true})+'<span>'+nm+'</span></button>').join('')+'</div>'
}
function fsWhy(b){
 // what's this slice for?
 const s=b.after,d=SQ.dist(s),k=SQ.known(s),g0=SQ.groups(b.lined[0])+SQ.groups(b.lined[1]),g1=SQ.groups(s[0])+SQ.groups(s[1])
 if(k===5)return 'This is the last one. Two kites lined up the same way always make a cube.'
 if(k===4)return 'We’re after <b>two kites</b>, because two kites are one slice from a cube.'
 if(k===3)return 'We’re after <b>two barrels</b>. Barrels go to kites, and kites go to a cube.'
 if(k===2)return 'We’re after <b>two scallops</b>, so every thin piece is beside another one. From there it’s scallops, barrels, kites, cube.'
 if(k===1)return 'This puts <b>all eight thin pieces together</b> on one layer. That’s the start of the path you already know.'
 const even=SQ.thin(s[0])===4&&SQ.thin(b.lined[0])!==4
 return (even?'This evens them out, so there are four thin pieces on each layer. ':g1<g0?'This joins thin pieces up, so they’re in fewer, bigger groups. '+(fs.done?'':'That’s the thing to aim for when you’re doing it on your own. '):'This one doesn’t look like much, but it sets up the next slice. ')+'It leaves you '+(d===1?'one slice':d+' slices')+' from a cube.'
}
function fsBench(){
 const f=fs,s=f.s,d=SQ.dist(s),can=SQ.open(s[0])&&SQ.open(s[1]),b=f.show,old=(data.sqFound||0)>=3,solo=!!data.sqSolo
 const pic=(top)=>'<div class="sside"><small>'+(top?'Looking down at the top':'Looking at the underside')+'</small>'+shapeSVG(s[top?0:1],top,{cut:true,half:true})+'<b>'+SQ.name(s[top?0:1],top)+'</b>'+(b?'':'<div class="wrow">'+btn('fs:spin:'+(top?'t':'b')+':-1','RotateCcw','','flat','Turn the picture counter clockwise')+btn('fs:spin:'+(top?'t':'b')+':1','RotateCw','','flat','Turn the picture clockwise')+'</div>')+'</div>'
 let say,buttons
 if(!d){
  say='<p><b>It’s a cube.</b> The middle might be squint, and that’s fine. It gets fixed on the last page.</p>'+(f.trail.length>1?'<p class="strail">You went '+f.trail.join(' → ')+'.</p>':'')+'<p>'+(solo?'You did that with less help. If it felt like guessing, switch the help back on. Nobody’s keeping score.':old?'You’ve done a few of these now. If you fancy it, try the next one with less help. The answer stays one tap away.':'Next time, see if you can name both shapes before you tap them.')+'</p>'
  buttons=btn('close','Check','Back to the lesson','primary')+btn('fs:start','','Do another')+(solo?btn('fs:solo:0','','Give me the full help again'):old?btn('fs:solo:1','','Try one with less help'):'')
 }else if(b){
  say='<p class="snum">Slice '+(f.done+1)+' of '+(f.done+d)+'</p><p>'+fsWhy(b)+'</p><ol class="sdo"><li>'+fsSteps(b.x,'top')+'.</li><li>'+fsSteps(b.y,'bottom')+'.</li><li>Check yours sits like the pictures, then <b>slice</b>.</li></ol><p class="smove">'+(b.x||b.y?'('+b.x+','+b.y+') ':'')+'/</p>'
  buttons=btn('fs:slice','Check','I’ve sliced','primary')+btn('fs:back','','Go back')
 }else{
  say='<p>'+(f.checked?'You should have '+fsPair(s)+' now. Have a look at yours before you carry on. ':f.done||f.tried?'You’ve got '+fsPair(s)+'. ':'')+'<b>'+fsAway(d)+'</b>'+(f.say?' '+f.say:'')+'</p>'+(f.done||f.tried?'':'<p>Find the cut that goes right through the middle layer, and hold the puzzle so the small bit of the middle is on your <b>left</b>. The dashed line is that cut. Turn each picture until it sits the same way as yours.</p>')+(can?'':'<p class="pnote">A wide piece is lying across the cut, so it won’t slice from here. That’s normal. Never force it.</p>')
  buttons=solo?btn('fs:try','','Slice here',can?'primary':'')+btn('fs:show','','Show me the best slice'):btn('fs:show','','Show me the best slice','primary')+btn('fs:try','','Slice here myself')
  if(f.tried||f.done)buttons+=btn('fs:undo','','Undo')
 }
 modal('Find my shape','<div class="sbench">'+pic(true)+pic(false)+'</div>'+say+'<div class="wrow">'+buttons+'</div>'+(d&&!b?'<p class="shelp">'+btn('fs:lost','','Mine doesn’t look like this','flat')+(solo?btn('fs:solo:0','','Give me the full help again','flat'):'')+'</p>':''))
}
function findShape(v=''){
 const [a,b,c]=v.split(':')
 if(!a||a==='start'){
  fs={};modal('Find my shape','<p>Whatever shape yours is in, there’s a way back to a cube in <b>7 slices or fewer</b>. Tell me what you’ve got and we’ll find it.</p><p>Look down at the <b>top</b>. Ignore the colors. Count the <b>thin</b> pieces. How many are there?</p><div class="wrow scount">'+[0,2,4,6,8].map(n=>btn('fs:count:'+n,'',String(n))).join('')+'</div><p class="pnote">Thin pieces are the narrow triangles. Wide ones are twice the size and come to a point. If you count an odd number, count again: it’s always even.</p>')
  return
 }
 if(a==='count'){
  fs={n:+b}
  if(+b===0)return findShape('top:WWWWWW')
  modal('Find my shape','<p>'+b+' thin pieces on top. Which of these is it? Yours can be turned round any way, so look at how the thin ones are <b>grouped</b>.</p>'+fsGallery(+b,true)+'<div class="wrow">'+btn('fs:none:top','CircleHelp','Mine doesn’t look like any of these','on')+btn('fs:start','','Count again')+'</div>')
  return
 }
 if(a==='none'){
  const top=b==='top'
  modal('Find my shape','<p>That’s fine, it happens a lot. Every shape the puzzle can make is in here somewhere, so it’s one of these.</p><ul><li><b>Count again, slowly.</b> A wide piece is exactly as wide as two thin ones, and two thin ones side by side are easy to read as one wide one. Touch each piece as you count it.</li><li><b>Yours is probably turned round.</b> The pictures all sit one way up. Don’t look for the outline. Look for how the thin ones are bunched: all together, in twos, or on their own.</li><li><b>Left and right versions.</b> A few shapes come as a pair that are mirror images. If one’s nearly right, try its twin.</li>'+(top?'':'<li><b>The top might be the one that’s off.</b> The two counts always add up to 8. If the bottom has a different number from what I said, go back and count the top.</li>')+'</ul><div class="wrow">'+btn('fs:all:'+b,'LayoutGrid','Show me every shape','primary')+btn(top?'fs:start':'fs:count:'+fs.n,'','Count again')+'</div>')
  return
 }
 if(a==='all'){
  const top=b==='top'
  modal('Find my shape','<p>All 29, grouped by how many thin pieces they have. Tap yours.</p>'+[8,6,4,2,0].map(n=>'<h3>'+n+' thin</h3>'+fsGallery(n,top)).join('')+'<div class="wrow">'+btn('fs:start','','Start again')+'</div>')
  return
 }
 if(a==='top'){
  fs.n=[...b].filter(x=>x==='E').length
  fs.top=SQ.make(b,true)
  const m=8-fs.n
  if(!m)return findShape('bot:WWWWWW')
  modal('Find my shape','<p><b>'+SQ.NAMES[b]+'</b> on top. Now the bottom. Tip the top <b>away from you</b> until you’re looking at the underside, then tip it straight back.</p>'+fsTilt()+'<p>Don’t roll it over sideways. It feels the same, but the bottom comes up <b>half a turn round</b>: what should be nearest you is furthest away, and left and right have swapped. Keep your hands where they are and only bend your wrists.</p><p>There should be '+m+' thin pieces under there. Which one is it?</p>'+fsGallery(m,false)+'<div class="wrow">'+btn('fs:none:bot','CircleHelp','Mine doesn’t look like any of these','on')+btn('fs:count:'+fs.n,'','Back')+'</div>')
  return
 }
 if(a==='bot'){
  const m=[...b].filter(x=>x==='E').length
  if(m!==8-fs.n){modal('Find my shape','<p>Those two can’t go together. That bottom has '+m+' thin '+(m===1?'piece':'pieces')+', and your top has '+fs.n+'. They always add up to 8, so one of the counts is off.</p><div class="wrow">'+btn('fs:start','','Count the top again','primary')+btn('fs:all:bot','','Pick the bottom again')+'</div>');return}
  fs={...fs,s:[fs.top,SQ.make(b,false)],done:0,tried:0,trail:[],past:[]}
  fs.trail.push(SQ.name(fs.s[0],true)+' and '+SQ.name(fs.s[1],false))
  return fsBench()
 }
 if(a==='solo'){data.sqSolo=+b;save();if(+b)return findShape('start')}
 const f=fs;if(!f?.s)return findShape()
 if(a==='spin'){f.checked=false;f.s=b==='t'?[SQ.spin(f.s[0],+c),f.s[1]]:[f.s[0],SQ.spin(f.s[1],-c)];f.say=''}
 if(a==='show'){f.show=SQ.next(f.s);f.before=f.s;f.s=f.show.lined}
 if(a==='back'){f.s=f.before;f.show=null}
 if(a==='slice'||a==='try'){
  const n=SQ.slice(f.s);if(!n){note('A wide piece is across the cut. Turn a picture one step and look again.');return}
  const was=SQ.dist(f.s),now=SQ.dist(n)
  f.past.push({s:f.show?f.before:f.s,done:f.done,tried:f.tried,trail:[...f.trail]})
  f.say=a==='try'?(now<was?'Closer. That was a good slice.':now>was?'That’s further away than you were. Have a look at what changed, then undo it or carry on.':'No closer, no further.'):''
  if(a==='try')f.tried++;else f.done++
  f.checked=a==='slice'
  f.s=n;f.show=null;f.trail.push(SQ.name(n[0],true)+' and '+SQ.name(n[1],false))
  if(!now){data.sqFound=(data.sqFound||0)+1;save()}
 }
 if(a==='undo'&&f.past.length){Object.assign(f,f.past.pop(),{show:null,say:''})}
 if(a==='lost'){
  modal('Find my shape','<p>No bother. It’s nearly always one of these.</p><ul><li><b>The bottom’s half a turn out.</b> Tip the top away from you to look underneath. If you rolled it over sideways instead, everything under there is half a turn round from the picture.</li><li><b>It’s held a different way round.</b> The small bit of the middle goes on your left, and the cut runs from just left of the front to just right of the back.</li><li><b>A slice went in from a different spot.</b> Slice straight back, turn the layers to match the pictures, and go again.</li></ul><div class="wrow">'+btn('fs:half','','Turn the bottom picture halfway','primary')+btn('fs:flip','','Flip it left to right')+btn('fs:again','','It looked right')+btn('fs:start','','Pick my shapes again')+'</div><p class="pnote">Flip it left to right if you worked the bottom out by looking down through the top, without tipping it at all.</p>')
  return
 }
 if(a==='half'){f.s=[f.s[0],SQ.spin(f.s[1],6)];f.show=null;f.checked=false;f.say='I’ve turned the bottom picture halfway round.'}
 if(a==='flip'){f.s=[f.s[0],SQ.mirror(f.s[1])];f.show=null;f.say='I’ve flipped the bottom picture. Turn it to match yours.'}
 fsBench()
}
