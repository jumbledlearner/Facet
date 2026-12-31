// a puzzle you can turn yourself. one engine, three jobs:
//   mine = your own puzzle. there's one for each kind, it's saved, and nothing else ever touches it (data.play)
//   try  = the demo's starting position, for you to have a go at. it's judged on the result, so any way that works counts (see goals.js)
//   peek = tap a move in the words and see what it does
// to give another puzzle one, add it to playSets. everything else here works for any puzzle the engine knows.
const playSets={
 megaminx:{
  name:'Megaminx',
  colors:()=>palette,
  view:[-.45,.62],
  hold:'The letters are for <b>where a side is</b>, so they stay put when the puzzle turns. DR touches the front and the right. Most Megaminx guides use these same letters.',
  groups:[
   ['The ones you use most',['U','R','F','L'],true],
   ['The rest of the top half',['BR','BL']],
   ['Down below',['DR','DL','DBR','DBL','B','D'],false,'<b>DR</b> is the lower one between the front and the right. Some guides just write D for it. If a move looks impossible, that’s usually why.'],
   ['Two clicks',['U2','R2','F2','L2',"U2'","R2'","F2'","L2'"],false,'A click is a fifth of the way round. <b>U2</b> is two clicks clockwise and <b>U2′</b> is two clicks back, and they end up in different places.'],
  ],
  key:{DR:'C',DL:'A',DBR:'E',DBL:'I',B:'BF'},
  scramble:['U','R','F','L','BR','BL','DR','DL','DBR','DBL','B','D'],
  drag:['U','R','F','L','BR','BL','DR','DL','DBR','DBL','B','D'],
  sides:{U:'U',F:'F',R:'R',L:'L',BR:'BR',BL:'BL',C:'DR',A:'DL',E:'DBR',I:'DBL',BF:'B',D:'D'},
  whole:()=>false,
  zoom:1.12,
  full:2,
 },
 fto:{
  name:'FTO',
  colors:()=>({...palette,...ftoHolds.yellow}),
  view:[-.23,.5],
  hold:'Hold it with one corner pointing at you. The letters are for <b>where a side is</b>, so they stay put when the puzzle turns.',
  // [heading, moves, open to start with, a line about them]
  groups:[
   ['The four you can see',['U','F','R','L'],true],
   ['Round the back',['BL','BR','D','B']],
   ['Wide and slice',['Rw','Rs'],false,'<b>w</b> is wide: the side and the slice next to it, together. <b>s</b> is the slice on its own. These two are the only ones our guide uses.'],
   ['The whole puzzle',['y','z'],false,'These don’t turn a side. You’re only changing how you hold it. On a real one, that’s your hands moving.'],
  ],
  scramble:['U','F','R','L','BL','BR','D','B'],
  drag:['U','F','R','L','BL','BR','D','B'],
  // which letter goes on which side. the engine calls the back BB
  sides:{U:'U',F:'F',R:'R',L:'L',BL:'BL',BR:'BR',D:'D',BB:'B'},
  whole:m=>/^[yz]/.test(m),
  zoom:1.18,
  full:1, // how many turns make sense in one drag
 },
 3:{
  name:'3x3',
  colors:()=>greenFront,
  view:[-.6,.49],
  hold:'Yellow on top, green facing you. The letters are for <b>where a side is</b>, so they stay put when the cube turns.',
  groups:[
   ['The six sides',['U','R','F','L','D','B'],true],
   ['Half turns',['U2','R2','F2','L2','D2','B2'],false,'A <b>2</b> means turn it twice. Either direction ends up in the same place.'],
   ['Middle and wide',['M','E','S','Rw','Lw','Uw','Fw'],false,'<b>M</b> is the middle layer, and it goes the same way as L. <b>w</b> is wide: the side and the layer next to it, together.'],
   ['The whole cube',['x','y','z'],false,'These don’t turn a side. You’re only changing how you hold it.'],
  ],
  scramble:['U','R','F','L','D','B'],
  drag:['U','R','F','L','D','B','M','E','S'],
  sides:{U:'U',F:'F',R:'R',L:'L',B:'B',D:'D'},
  whole:m=>/^[xyz]/.test(m),
  zoom:1.1,
  full:2,
 },
}
// the other cubes are all the same idea, with more layers to pick from
const cubeAll=k=>['U','R','F','L','D','B'].map(f=>k?k+f:f)
for(const n of [2,4,5,6,7]){
 const more=n>5?[2,3]:n>3?[2]:[],odd=n%2&&n>3
 playSets[n]={
  name:n+'x'+n,
  colors:()=>greenFront,
  view:[-.6,.49],
  hold:'Yellow on top, green facing you. The letters are for <b>where a side is</b>, so they stay put when the cube turns.',
  groups:[
   ['The six sides',cubeAll(),true],
   ['Half turns',cubeAll().map(m=>m+'2'),false,'A <b>2</b> means turn it twice. Either direction ends up in the same place.'],
   ...(n>3?[['Wide',cubeAll().map(m=>m+'w'),false,'<b>w</b> is wide: the side and the layer next to it, together. You’ll use these the most on a big cube.']]:[]),
   ...(n>5?[['Three layers wide',cubeAll(3).map(m=>m+'w'),false,'The same again with one more layer. <b>3Rw</b> is the right side and the two next to it.']]:[]),
   ...more.map(k=>[k===2?'Just the second layer':'Just the third layer',cubeAll(k),false,'<b>'+k+'R</b> is the '+(k===2?'second':'third')+' layer in from the right, on its own. The outside stays where it is.']),
   ...(odd?[['The middle',['M','E','S'],false,'<b>M</b> is the very middle layer, and it goes the same way as L.']]:[]),
   ['The whole cube',['x','y','z'],false,'These don’t turn a side. You’re only changing how you hold it.'],
  ],
  mix:()=>playMix(n>3?[...cubeAll(),...cubeAll().map(m=>m+'w'),...(n>5?cubeAll(3).map(m=>m+'w'):[])]:cubeAll(),{2:11,4:40,5:60,6:80,7:100}[n],['',"'",'2']),
  drag:[...cubeAll(),...more.flatMap(cubeAll),...(odd?['M','E','S']:[])],
  marks:()=>Object.entries(axes).map(([f,a])=>[a,f,a]),
  whole:m=>/^[xyz]/.test(m),
  zoom:1.1,
  full:2,
 }
}
// these ones turn round a corner, so the letters go on corners instead of sides
Object.assign(playSets,{
 pyraminx:{
  name:'Pyraminx',
  colors:()=>palette,
  view:[-.33,.12],
  hold:'Hold it with a flat side facing you and one point at the top. The letters are for <b>the point you’re turning</b>.',
  groups:[
   ['The four points',['U','R','L','B'],true,'A big letter turns the point and the layer under it, together. <b>B</b> is the one round the back.'],
   ['Just the tips',['u','r','l','b'],false,'A small letter is only the wee tip on the end.'],
  ],
  mix:()=>[...playMix(['U','R','L','B'],10,['',"'"]),...['u','r','l','b'].map(t=>[t,t+"'",''][Math.random()*3|0]).filter(Boolean)],
  drag:['U','R','L','B','u','r','l','b'],
  at:()=>{const a=geos.pyraminx.a;return {U:a.FRL,R:a.DRF,L:a.DFL,B:a.DLR}},
  // pulling on a tip only turns the tip
  fits:(b,m)=>/^[a-z]/.test(m)===(b.t==='CORNERS2'),
  whole:()=>false,
  zoom:1.12,
  full:1,
 },
 skewb:{
  name:'Skewb',
  colors:()=>palette,
  view:[-.6,.49],
  hold:'Yellow on top, blue facing you. The letters are for <b>corners</b>, and half the puzzle turns round each one.',
  groups:[
   ['The ones our guide uses',['R','L','B','D'],true,'<b>R</b> is the bottom corner at the back right. <b>L</b> is the bottom one at the front left, <b>D</b> is the bottom one at the front right, and <b>B</b> is the bottom one at the back left.'],
   ['Two from the top',['U','F'],false,'<b>U</b> is the top corner at the back left, and <b>F</b> is the top one at the front right.'],
  ],
  mix:()=>playMix(['R','L','B','U'],11,['',"'"]),
  drag:['R','L','B','D','U','F'],
  at:()=>{const a=geos.skewb.a;return {R:a.DBR,L:a.DFL,B:a.DLB,D:a.DRF,U:a.UBL,F:a.UFR}},
  whole:()=>false,
  zoom:1.12,
  full:1,
 },
 pmx:{
  name:'Pyramorphix',
  colors:()=>({...palette,...catalog.pmx.routes[0].lessons.find(l=>l.colors).colors}),
  view:[0,.2],
  hold:'Hold it with a corner pointing at you, tucked into your left hand, and a tip at the top. That corner stays still and the others turn round it. It’s a 2x2 in disguise, so don’t panic when it changes shape. It’s meant to.',
  groups:[
   ['A quarter turn',['R','L','B'],true,'<b>R</b> is the half on the right, <b>L</b> is the half on the left and <b>B</b> is the half at the back. These change its shape.'],
   ['Half turns',['R2','L2','B2'],false,'These swap things round and it stays a pyramid.'],
   ['The whole puzzle',['y'],false,'This doesn’t turn a part. You’re only changing how you hold it.'],
  ],
  mix:()=>playMix(['R','L','B'],14,['',"'",'2']),
  drag:['R','L','B'],
  at:()=>pmxAxes,
  stuck:'That bit stays where it is and the others turn round it. Try dragging one of them.',
  whole:m=>m[0]==='y',
  zoom:1.04,
  full:2,
 },
 sq:{
  name:'Square-1',
  colors:()=>palette,
  view:[-.45,.62],
  hold:'Yellow on top, with the small bit of the middle on the left. The slice always turns the <b>right half</b>.',
  groups:[
   ['Slice',['/'],true,'This flips the right half over. If a piece is across the cut it won’t go, and it’ll tell you.'],
   ['The top layer',['(1,0)','(2,0)','(3,0)'],true],
   ['The bottom layer',['(0,1)','(0,2)','(0,3)'],true],
  ],
  read:'There aren’t any letters on this one. <b>(3,0)</b> means turn the top by 3 and leave the bottom alone. <b>(0,3)</b> is the other way round. An edge is 1 wide and a corner is 2, so 3 is a quarter of the way round. A minus means counter clockwise, as if you were looking straight at that layer. <b>/</b> means slice.',
  mix:squareMix,
  drag:['/','(1,0)','(0,1)'],
  marks:()=>[[axes.U,'Top',axes.U],[axes.D,'Bottom',axes.D]],
  fits:(b,m)=>m==='/'||Math.abs(b.mid[1])>.33,
  // it counts in clicks, so three clicks is (3,0)
  made:(m,k,t)=>m==='/'?'/':'('+nums(m).map(x=>x*k*Math.sign(t)+0).join(',')+')',
  most:m=>m==='/'?1:6,
  whole:()=>false,
  zoom:1.12,
  full:6,
 },
})
// a random scramble that never turns the same thing twice in a row
function playMix(from,n,ends){const ms=[],side=m=>m.replace(/[^A-Za-z]|w/g,'');while(ms.length<n){const m=from[Math.random()*from.length|0];if(!ms.length||side(ms.at(-1))!==side(m))ms.push(m+ends[Math.random()*ends.length|0])}return ms}
// this one can only slice when nothing's in the way, so it keeps turning until it can
function squareMix(){
 const ms=[],n=()=>Math.floor(Math.random()*12)-5;let s=model('sq')
 while(ms.filter(m=>m==='/').length<12){const m='('+n()+','+n()+')';if(m==='(0,0)')continue;const q=move('sq',s,m);if(blocked('sq',q,'/'))continue;ms.push(m,'/');s=move('sq',q,'/')}
 return ms
}
// can't slice a Square-1 through the middle of a piece
const blocked=(id,s,m)=>{if(id!=='sq'||m!=='/')return false;try{move(id,s,m);return false}catch{return true}}
const blockedSay='There’s a piece across the cut, so it <b>won’t slice from here</b>. Turn the top or bottom until there’s a straight line down the middle.'
let toy=null
const playAxes=id=>geos[id]?.a||axes,playSet=()=>playSets[toy.id]
const yourName=()=>'Your '+playSets[pid].name
// some lessons call a side by another letter. your own puzzle never does
const playName=m=>{const was=toyRaw;toyRaw=toy?.mode==='mine';const s=pretty(m);toyRaw=was;return s}
const playWords=m=>{const was=toyRaw;toyRaw=toy?.mode==='mine';const s=words(m);toyRaw=was;return s}

// ---------------------------------------------------------------- drawing it
const playPlain=s=>s.map(b=>({...b,match:'plain',label:undefined}))
// puts a letter on every side you can see. it goes by where the side is, never by which stickers are on it
function playLetters(s){
 const P=playSet();if(!P.sides)return s
 const A=playAxes(toy.id),used={},alias=toy.mode!=='mine'&&toy.alias
 return s.map(b=>{
  if(!/^center/i.test(b.t))return b
  const side=Object.keys(P.sides).find(f=>!used[f]&&dot(b.n,A[f])>.99)
  if(!side||alias&&side!=='U'&&!alias[side])return b
  used[side]=true
  return {...b,label:alias?.[side]||P.sides[side]}
 })
}
// the ones without a side to put a letter on. it goes on whichever sticker at that corner you can see best
function playMarks(){
 const P=playSet();if(!toy.letters||P.sides)return null
 if(P.marks)return P.marks().map(([p,t,n])=>({p,t,n}))
 const seen=toy.s.filter(b=>b.c!=='_').map(b=>({b,f:facing(b.n,[toy.yaw,toy.pitch])})).filter(x=>x.f>.12)
 return Object.entries(P.at()).flatMap(([t,a])=>{const top=Math.max(...toy.s.map(b=>dot(b.p,a))),near=seen.filter(x=>dot(x.b.p,a)>top-.05).sort((x,y)=>y.f-x.f)[0];return near?[{p:near.b.p,n:near.b.n,t}]:[]})
}
const playLook=s=>{let f=toy.glow?s.map((b,i)=>({...b,label:undefined,match:toy.glow.has(i)?'glow':toy.soft?.has(i)?'anchor':'muted'})):playPlain(s);return toy.letters?playLetters(f):f}
function playPaint(frame,arrow){
 const el=$('playCv');if(!el||!toy)return
 el.zoom=playSet().zoom;el.marks=playMarks()
 render(el,toy.id,frame||playLook(toy.s),toy.yaw,toy.pitch,toy.colors,false,true)
 if(arrow)playArrow(el,arrow)
}
// where a point in the puzzle lands on the canvas. it has to match render()
function playSpot(el,p){
 const cy=Math.cos(toy.yaw),sy=Math.sin(toy.yaw),cp=Math.cos(toy.pitch),sp=Math.sin(toy.pitch),size=Math.min(el.width,el.height)*drawSize(toy.id)*(el.zoom||1)
 const l=-sy*p[0]+cy*p[2];return [el.width/2+(p[0]*cy+p[2]*sy)*size,el.height/2+(drawTilt(toy.id)-p[1]*cp+l*sp)*size,p[1]*sp+l*cp]
}
// a thin arrow over the part that's about to turn, pointing the way it'll go
function playArrow(el,m){
 let best=null
 for(const b of toy.s){
  if(b.c==='_')continue
  const path=[.12,.3,.5,.7].map(t=>move(toy.id,[b],m,t)[0]);if(path[0]===b)continue
  const out=path.map(q=>playSpot(el,mul(add(q.p,mul(q.n,.06)),1.02))),face=Math.min(...path.map(q=>playSpot(el,q.n)[2])),far=Math.hypot(out[3][0]-out[0][0],out[3][1]-out[0][1])
  const score=face*2+far/el.width;if(face>.25&&(!best||score>best.score))best={score,out}
 }
 if(!best)return
 const c=el.getContext('2d'),o=best.out,w=Math.min(el.width,el.height)*.011,[a,b]=[o[2],o[3]],r=Math.atan2(b[1]-a[1],b[0]-a[0])
 c.save();c.lineCap=c.lineJoin='round'
 for(const [col,k] of [['#0b1018',2.2],['#ffffffee',1]]){
  c.strokeStyle=c.fillStyle=col;c.lineWidth=w*k;c.beginPath();c.moveTo(o[0][0],o[0][1]);c.quadraticCurveTo(o[1][0],o[1][1],o[2][0],o[2][1]);c.lineTo(b[0],b[1]);c.stroke()
  c.beginPath();for(const d of [2.5,-2.5]){c.moveTo(b[0],b[1]);c.lineTo(b[0]+Math.cos(r+d)*w*4,b[1]+Math.sin(r+d)*w*4)}c.stroke()
 }
 c.restore()
}
// every flat side is one color, and there's the right number of them (a Pyramorphix or Square-1 that's lost its shape has more)
const sideList=s=>{const out=[];for(const b of s){if(b.c==='_')continue;const x=out.find(x=>dot(x.n,b.n)>.99);x?x.c.add(b.c):out.push({n:b.n,c:new Set([b.c])})}return out}
const solvedNow=(id,s)=>{const now=sideList(s);return now.length===sideList(model(id)).length&&now.every(x=>x.c.size===1)}
const playSolved=s=>solvedNow(toy.id,s)

// ---------------------------------------------------------------- your own puzzle, and where it's kept
const playMine=id=>data.play?.[id]||{}
function playKeep(){
 if(toy.mode!=='mine')return
 // don't let the list of moves grow forever. the old ones get folded into the starting position
 if(toy.hist.length>400)toy.base=(toy.base+' '+toy.hist.splice(0,200).join(' ')).trim()
 data.play={...data.play,[toy.id]:{...playMine(toy.id),base:toy.base,hist:toy.hist,redo:toy.redo}};save()
}
// are you following with the one in here, or one in your hands?
const virtual=()=>!!playSets[pid]&&data.hands?.[pid]==='virtual'
function setHands(v){data.hands={...data.hands,[pid]:v};playMark(true);save();info()}
// remembers how your puzzle was when you got to this lesson, so you can go back to that
function playMark(again){
 if(!virtual()||!method)return
 const M=playMine(pid);if(!again&&M.mark?.key===keyNow)return
 data.play={...data.play,[pid]:{...M,mark:{key:keyNow,base:M.base||'',hist:[...(M.hist||[])]}}};save()
}

// ---------------------------------------------------------------- opening it
const playGroups=(P,alias)=>(alias?[['The moves',['U',...Object.keys(alias)],true]]:P.groups).map(([name,ms,open,why])=>'<details class="more playGroup"'+(open?' open':'')+'><summary>'+name+'</summary>'+(why?'<p>'+why+'</p>':'')+'<div class="padRow" style="--n:'+Math.max(4,ms.length)+'">'+[...ms,...(ms[0].endsWith('2')||ms[0]==='/'?[]:ms.map(invert))].map(m=>'<button class="move" data-play="'+m+'" aria-label="'+playWords(m)+'">'+playName(m)+'</button>').join('')+'</div></details>').join('')
const playCanvas=label=>'<div class="playTop"><canvas id="playCv" width="720" height="560" aria-label="'+label+'"></canvas><p id="playSay" aria-live="polite"></p><div id="playHist"></div>'
const playTools=()=>btn('play:view','Rotate3d','','','Look from the front again. Nothing turns')+btn('play:letters','Type','',toy.letters?'on':'','Letters on the sides')+btn('play:drag',toy.look?'Orbit':'Hand','',toy.look?'on':'',toy.look?'Dragging looks round. Tap to turn sides instead':'Dragging turns sides. Tap to look round instead')+btn('play:speed','',data.speed+'×','','How fast it turns')

function playOpen(){
 const P=playSets[pid],kept=playMine(pid)
 toy={id:pid,mode:'mine',base:kept.base||'',hist:[...(kept.hist||[])],redo:[...(kept.redo||[])],yaw:P.view[0],pitch:P.view[1],home:P.view,colors:P.colors(),letters:true,busy:false}
 toy.s=apply(pid,model(pid),(toy.base+' '+toy.hist.join(' ')).trim())
 modal('Playground: '+yourName(),playCanvas('Your own puzzle. You can turn it')
  +'<div class="playBar">'+btn('play:undo','Undo2','','','Undo')+btn('play:redo','Redo2','','','Redo')+btn('play:mix','Shuffle','Scramble')+btn('play:new','RotateCcw','Reset')+playTools()+'</div><div id="playAsk" hidden></div></div>'
  +playGroups(P)
  +'<div class="playHands" role="group" aria-label="What are you following with?"><span>I’m following along with</span>'+btn('hands:real','','my own '+P.name,virtual()?'':'on')+btn('hands:virtual','','this one',virtual()?'on':'')+'</div>'
  +'<p class="pnote">'+P.hold+'</p>'
  +'<details class="more"><summary>How do I read a move?</summary><p>'+(P.read||'A letter means turn that side <b>clockwise</b>, as if you were looking straight at it. A ′ means the other way.')+'</p></details>'
  +'<details class="more"><summary>How do I turn it with my finger?</summary><p>Drag <b>across a sticker</b> and that part turns. Let go early and it springs back. Drag <b>outside the puzzle</b>, or use two fingers, to look round it. That’s only you looking, nothing turns.</p></details>')
 playHands();playSay();playPaint()
}
// a go at the demo's own starting position
function tryOpen(){
 if(!canTry())return
 toy={id:pid,mode:'try',base:'',hist:[],redo:[],start:playPlain(frames[0]),yaw:homeView[0],pitch:homeView[1],home:[...homeView],colors:col(),alias:lesson.alias,letters:true,busy:false,won:false}
 toy.s=toy.start;stopScenes()
 modal('Try it',playCanvas('A puzzle you can turn, set up like the demo')
  +'<div class="playBar">'+btn('play:undo','Undo2','','','Undo')+btn('play:redo','Redo2','','','Redo')+btn('play:again','RotateCcw','Start again')+playTools()+'</div></div>'
  +'<div class="playHelp" role="group" aria-label="Need a hand?"><span>Need a hand?</span>'+btn('play:goal','Target','Show the goal')+btn('play:hint','Lightbulb','Hint')+btn('play:light','Focus','Light them up')+btn('play:next','StepForward','Next move')+btn('play:watch','Play','Walk me through it')+'</div>'
  +playGroups(playSet(),toy.alias)+'<p class="pnote">Any way that works counts. This is a spare one, so yours is safe.</p>')
 playHands();playSay();playPaint()
}
// tapped a move in the words: do it on a copy of the picture you're looking at
function peekOpen(ms){
 const i=Math.min(index,frames.length-1);let from=playPlain(frames[i])
 try{apply(pid,from,ms)}catch{from=model(pid)} // a Square-1 that can't slice from here. use a solved one
 toy={id:pid,mode:'peek',base:'',hist:[],redo:[],start:from,yaw:homeView[0],pitch:homeView[1],home:[...homeView],colors:col(),alias:lesson.alias,letters:true,busy:false,seq:split(ms)}
 toy.s=toy.start;stopScenes()
 modal(toy.seq.map(playName).join(' '),playCanvas('What this move does')+'<div class="playBar">'+btn('play:peek','RotateCcw','Show me again')+btn('play:view','Rotate3d','','','Look from the front again. Nothing turns')+btn('play:speed','',data.speed+'×','','How fast it turns')+btn('notation','BookText','All the moves')+'</div></div>')
 playHands();playPaint();peekRun()
}
async function peekRun(){
 const mine=toy;toy.s=toy.start;toy.hist=[];const n=toy.run=(toy.run||0)+1
 for(const m of toy.seq){if(toy!==mine||mine.run!==n||!$('playCv'))return;peekCam(m);await playTurn(m);await new Promise(r=>setTimeout(r,180/data.speed))}
 if(toy===mine&&$('playSay'))$('playSay').innerHTML=toy.seq.length>1?'<b>'+toy.seq.map(playName).join(' ')+'</b>':'<b>'+playName(toy.seq[0])+'</b> · '+playWords(toy.seq[0])
}
// the sides round the back need a look from over there
function peekCam(m){
 const side=m.replace(/^\d/,'').replace(/[sw]?2?'?$/,''),P=playSet(),a=toy.id==='sq'?m[0]==='('&&(nums(m)[0]?axes.U:axes.D):P.at?P.at()[side.toUpperCase()]:playAxes(toy.id)[playSet().key?.[side]||side.replace(/^B$/,toy.id==='fto'?'BB':'B')];if(!a||playSet().whole(m))return
 if(facing(a,[toy.yaw,toy.pitch])>.1)return
 let best=[-9];for(let y=-1.9;y<=1.9;y+=.19)for(let p=-.9;p<=.9;p+=.15){const v=[toy.home[0]+y,p],f=facing(a,v);if(f>.35){const near=-Math.hypot(y,p-toy.home[1]);if(near>best[0])best=[near,v]}}
 if(best[1])[toy.yaw,toy.pitch]=best[1]
}

function playSay(text){
 const n=toy.hist.length
 $('playSay').innerHTML=text||(toy.mode==='try'?tryAsk():playSolved(toy.s)?(toy.base||n?'<b>Solved.</b> Every side’s one color.':'Drag a sticker or tap a move. You can’t break anything.'):'Carry on, or tap Undo to go back a step.')
 $('playHist').innerHTML=(toy.base?'<span class="was">Scrambled</span>':'')+toy.hist.slice(-14).map(m=>'<span>'+playName(m)+'</span>').join('')
 const set=(a,off)=>{const b=document.querySelector('[data-act="play:'+a+'"]');if(b)b.disabled=off}
 set('undo',!n);set('redo',!toy.redo.length)
}

// ---------------------------------------------------------------- turning it
const playCalm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
function playAnim(from,m,a,b,ms){
 return new Promise(done=>{
  if(playCalm()||!$('playCv'))return done()
  const t0=performance.now();requestAnimationFrame(function tick(t){
   if(!$('playCv'))return done()
   const q=Math.min(1,Math.max(0,(t-t0)/ms)),k=a+(b-a)*q*q*(3-2*q);playPaint(move(toy.id,from,m,k))
   q<1?requestAnimationFrame(tick):done()
  })})
}
const playLit=(m,from=playPlain(toy.s))=>{if(playSet().whole(m))return from;const moved=move(toy.id,from,m,.01);return from.map((b,i)=>({...b,match:moved[i]===from[i]?'muted':'glow'}))}
// lights up what's about to move, then turns it
async function playTurn(m,how){
 if(!toy||toy.busy)return
 if(blocked(toy.id,toy.s,m)){playSay(blockedSay);return}
 toy.busy=true
 const mine=toy,whole=playSet().whole(m),lit=playLit(m)
 $('playSay').innerHTML='<b>'+playName(m)+'</b> · '+playWords(m)+(whole?'. No side turns, you’re only holding it differently.':'')
 playPaint(toy.letters?playLetters(lit):lit,whole?null:m)
 if(!playCalm())await new Promise(r=>setTimeout(r,(whole?120:420)/data.speed))
 if(toy!==mine)return
 await playAnim(lit,m,0,1,(/2'?$/.test(m)?760:/[46]/.test(m)&&m[0]==='('?900:600)/data.speed)
 if(toy===mine)playDone(m,how)
}
function playDone(m,how){
 toy.s=move(toy.id,toy.s,m)
 if(how==='undo')toy.redo.push(toy.hist.pop())
 else{toy.hist.push(m);if(how!=='redo')toy.redo=[]}
 toy.busy=false;playKeep()
 if(!$('playCv'))return
 playPaint()
 if(toy.mode==='try'&&how!=='undo'&&tryCheck())return
 playSay(toy.mode==='mine'&&playSolved(toy.s)?'':'<b>'+playName(m)+'</b> · '+playWords(m)+(how==='undo'?' (that undid your last move)':''))
}

// ---------------------------------------------------------------- dragging. across a sticker turns that part, anywhere else looks round
// every turn this sticker could be part of, and which way it'd slide across the screen
function playWays(el,b){
 const P=playSet(),A=playAxes(toy.id),px=el.getBoundingClientRect().width/el.width,from=playSpot(el,b.p),list=toy.mode==='try'&&toy.alias?['U',...Object.keys(toy.alias).filter(k=>!/[sw]$/.test(k))]:P.drag
 return list.flatMap(m=>{
  if(P.fits&&!P.fits(b,m))return []
  const own=!P.at&&A[playSet().key?.[m]||(m==='B'&&toy.id==='fto'?'BB':m)];if(own&&dot(b.n,own)>.99)return [] // a side can't be turned by dragging on itself, it'd be a guess which way you meant
  let q;try{q=move(toy.id,[b],m,.02)[0]}catch{return []}if(q===b)return []
  const to=playSpot(el,q.p),v=[(to[0]-from[0])*px/.02,(to[1]-from[1])*px/.02],len=Math.hypot(...v)
  return len>20?[{m,v,len}]:[]
 })
}
function playHands(){
 const el=$('playCv'),on=new Map();let grab=null,look=null
 const off=()=>{grab=null;look=null}
 el.onpointerdown=e=>{
  on.set(e.pointerId,[e.clientX,e.clientY]);try{el.setPointerCapture(e.pointerId)}catch{}
  if(on.size>1){if(grab?.way)playLetGo(grab,true);grab=null;look=[e.clientX,e.clientY,toy.yaw,toy.pitch,e.pointerId];return}
  const i=toy.look||toy.busy||toy.mode==='peek'?-1:pickAt(el,e.clientX,e.clientY)
  if(i>=0)grab={x:e.clientX,y:e.clientY,b:toy.s[i],t:0,at:performance.now()}
  else look=[e.clientX,e.clientY,toy.yaw,toy.pitch,e.pointerId]
 }
 el.onpointermove=e=>{
  if(look&&look[4]===e.pointerId){toy.yaw=look[2]+(e.clientX-look[0])*.013;toy.pitch=Math.min(1.56,Math.max(-1.56,look[3]+(e.clientY-look[1])*.013));if(!toy.busy)playPaint();return}
  if(!grab)return
  const d=[e.clientX-grab.x,e.clientY-grab.y],far=Math.hypot(...d)
  if(!grab.way){
   if(far<9)return
   // whichever turn goes the way your finger's going. if nothing really does, it waits
   const best=playWays(el,grab.b).map(w=>({...w,fit:Math.abs(w.v[0]*d[0]+w.v[1]*d[1])/w.len/far})).sort((a,b)=>b.fit-a.fit)
   if(!best.length&&far>30&&playSet().stuck)playSay(playSet().stuck)
   if(!best.length||best[0].fit<.6||best[1]&&best[0].fit-best[1].fit<.06&&far<26)return
   if(blocked(toy.id,toy.s,best[0].m)){grab=null;playSay(blockedSay);return}
   grab.way=best[0];grab.lit=playLit(best[0].m);toy.busy=true
  }
  const w=grab.way,max=playMost(w.m);grab.t=Math.max(-max,Math.min(max,(w.v[0]*d[0]+w.v[1]*d[1])/w.len/w.len))
  const k=playCount(grab.t,max),name=k?playMade(w.m,k,grab.t):''
  playPaint(move(toy.id,grab.lit,w.m,grab.t))
  $('playSay').innerHTML=name?'<b>'+playName(name)+'</b> · '+playWords(name)+'. Let go to turn it.':'Keep going, or let go and it springs back.'
 }
 el.onpointerup=e=>{on.delete(e.pointerId);const g=grab;off();if(g?.way)playLetGo(g)}
 el.onpointercancel=e=>{on.delete(e.pointerId);const g=grab;off();if(g?.way)playLetGo(g,true)}
}
// on a Megaminx two clicks back isn't two clicks forward
const playEnd=(k,t)=>(k===2?'2':'')+(t<0&&(k!==2||toy.id==='megaminx')?"'":'')
const playMade=(m,k,t)=>playSet().made?.(m,k,t)||m+playEnd(k,t),playMost=m=>playSet().most?.(m)||playSet().full
const playCount=(t,max)=>{const a=Math.abs(t);return a<.33?0:Math.min(max,Math.max(1,Math.round(a)))}
async function playLetGo(g,cancel){
 const mine=toy,max=playMost(g.way.m),quick=performance.now()-g.at<260&&Math.abs(g.t)>.14,k=cancel?0:playCount(g.t,max)||(quick?1:0),s=Math.sign(g.t)
 toy.busy=true
 await playAnim(g.lit,g.way.m,g.t,s*k,(120+260*Math.abs(Math.abs(g.t)-k))/data.speed)
 if(toy!==mine)return
 if(!k){toy.busy=false;if($('playCv')){playPaint();playSay('Not turned. Drag a bit further next time, or tap the move instead.')}return}
 playDone(playMade(g.way.m,k,s))
}

// ---------------------------------------------------------------- the buttons
function playSwap(base,hist,say){toy.was={base:toy.base,hist:toy.hist,redo:toy.redo};toy.base=base;toy.hist=[...hist];toy.redo=[];toy.s=apply(toy.id,model(toy.id),(base+' '+hist.join(' ')).trim());$('playAsk').hidden=true;playKeep();playPaint();playSay(say)}
function playDo(what){
 if(!toy||toy.busy&&what!=='peek')return
 const P=playSet()
 if(what==='undo'&&toy.hist.length)return playTurn(inverse(toy.hist.at(-1)),'undo')
 if(what==='redo'&&toy.redo.length)return playTurn(toy.redo.pop(),'redo')
 if(what==='mix'){
  const ms=P.mix?P.mix():[],n=P.mix?0:toy.id==='megaminx'?60:toy.id==='fto'?24:22;while(ms.length<n){const m=P.scramble[Math.random()*P.scramble.length|0];if(ms.at(-1)?.replace(/[2']/g,'')!==m)ms.push(m+(toy.id==='megaminx'?['',"'",'2',"2'"][Math.random()*4|0]:toy.id===3?['',"'",'2'][Math.random()*3|0]:Math.random()<.5?"'":''))}
  playSwap(ms.join(' '),[],'Scrambled. Changed your mind? <button class="link" data-act="play:back">Put it back</button>')
 }
 // resetting wipes your work, so it asks first
 if(what==='new'){
  const M=playMine(toy.id).mark,here=virtual()&&M?.key===keyNow&&(M.base||M.hist.length)
  $('playAsk').innerHTML='<p>Where to?</p>'+(here?btn('play:mark','','How it was when I got to this lesson'):'')+btn('play:solved','','Solved')+btn('play:never','','Never mind')
  $('playAsk').hidden=!$('playAsk').hidden
 }
 if(what==='never')$('playAsk').hidden=true
 if(what==='solved')playSwap('',[],'Good as new. <button class="link" data-act="play:back">Put it back how it was</button>')
 if(what==='mark'){const M=playMine(toy.id).mark;playSwap(M.base,M.hist,'Back to the start of this lesson. <button class="link" data-act="play:back">Put it back how it was</button>')}
 if(what==='back'&&toy.was)playSwap(toy.was.base,toy.was.hist,'There you go, nothing lost.')
 if(what==='view'){[toy.yaw,toy.pitch]=toy.home;playPaint()}
 if(what==='letters'){toy.letters=!toy.letters;document.querySelector('[data-act="play:letters"]').classList.toggle('on',toy.letters);playPaint()}
 if(what==='drag'){toy.look=!toy.look;const b=document.querySelector('[data-act="play:drag"]');b.outerHTML=btn('play:drag',toy.look?'Orbit':'Hand','',toy.look?'on':'',toy.look?'Dragging looks round. Tap to turn sides instead':'Dragging turns sides. Tap to look round instead');playSay(toy.look?'Dragging looks round it now. Nothing will turn.':'Dragging a sticker turns that part now.')}
 if(what==='speed'){const all=[.5,1,1.5,2];data.speed=all[(all.indexOf(+data.speed)+1)%all.length];save();document.querySelector('[data-act="play:speed"]').textContent=data.speed+'×'}
 if(what==='peek')peekRun()
 if(toy.mode==='try')tryDo(what)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-play]');if(b)return playTurn(b.dataset.play)
 const t=e.target.closest('[data-peek]');if(t)peekOpen(t.dataset.peek)
})

// ---------------------------------------------------------------- moves in the words. tap one and see it
const tapMove={megaminx:/^(?:DBR|DBL|BR|BL|DR|DL|[UDFBRL])2?[′']?$/,fto:/^(?:BL|BR|[UDFBRL])[ws]?[′']?$|^[yz][′']?$/,3:/^[UDFBRLMES]w?2?[′']?$|^[xyz]2?[′']?$/,pyraminx:/^[URLBurlb][′']?$/,skewb:/^[RLBDUF][′']?$/,pmx:/^[RLB]2?[′']?$|^y[′']?$/,sq:/^\([-−]?\d,[-−]?\d\)$|^\/$/}
for(const n of [2,4,5,6,7])tapMove[n]=/^[23]?[UDFBRL]w?2?[′']?$|^[MESxyz]2?[′']?$/
function tapWords(root){
 const re=tapMove[pid];if(!re||!root)return
 // a lesson that calls BR "R" has to turn BR
 const real=m=>{m=m.replaceAll('′',"'").replaceAll('−','-');if(!lesson.alias)return m;const p=m.endsWith("'")?"'":'',k=p?m.slice(0,-1):m;return (Object.keys(lesson.alias).find(a=>lesson.alias[a]===k)||k)+p}
 for(const p of root.querySelectorAll('p')){
  const walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[];while(walk.nextNode())if(!walk.currentNode.parentNode.closest('button,.move'))nodes.push(walk.currentNode)
  for(const n of nodes){
   // words and gaps, turn about. moves next to each other go together, so R U R′ is one thing to tap
   const bits=n.textContent.split(/(\s+)/),out=[];let run=[],hit=false
   const bold=n.parentNode.tagName==='B'
   const flush=()=>{
    if(!run.length)return
    const ms=run.filter((_,i)=>!(i%2)),sure=ms.length>1||pid==='fto'||/[2′'(]/.test(ms[0])||bold&&bits.join('').trim()===ms[0]
    if(sure){hit=true;const b=document.createElement('button');b.type='button';b.className='tapMove';b.dataset.peek=ms.map(real).join(' ');b.setAttribute('aria-label','Show me '+ms.join(' '));b.textContent=run.join('');out.push(b)}else out.push(run.join(''))
    run=[]
   }
   bits.forEach((w,i)=>{
    if(i%2){if(run.length&&re.test((bits[i+1]||'').replace(/[.,:;)!?]+$/,'')))run.push(w);else{flush();out.push(w)}return}
    const [,a,m,z]=w.match(pid==='sq'?/^(“?)(\([^)]*\)|\/|.*?)([.,:;!?”]*)$/s:/^([(“]*)(.*?)([.,:;)!?”]*)$/s)
    if(re.test(m)&&!(a&&run.length)){if(a)out.push(a);run.push(m);if(z){flush();out.push(z)}}else{flush();out.push(w)}
   })
   flush();if(hit)n.replaceWith(...out)
  }
 }
}
