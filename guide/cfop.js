// CFOP from wherever your cube is: the cross, then four pairs, then OLL, then PLL. uses the same 54 sticker cube as ../howto.js.
// guide/live.js follows you along with it. nothing in here draws anything
window.cfop=(()=>{
 const H=window.howSolve;if(!H)return null
 const {S,FL,HOME,SIDES,CORN,spot,c,cen,val,name}=H
 // ---------- turns that aren't just one side ----------
 // a cube only ever feels its six sides turning. so Rw is really the left side turning plus the whole cube going round, and M is both sides
 const WIDE={Rw:['L','x'],Lw:['R',"x'"],Uw:['D','y'],Dw:['U',"y'"],Fw:['B','z'],Bw:['F',"z'"]},
  MID={M:['R',"L'","x'"],S:["F'",'B','z'],E:['U',"D'","y'"]}
 const base=m=>m.replace(/[2']/g,''),amount=m=>m.endsWith("'")?3:m.endsWith('2')?2:1,
  times=(m,k)=>name(m[0],amount(m)*k%4)
 const real=m=>{const b=base(m),k=amount(m);return (WIDE[b]||MID[b]||[b]).map(x=>times(x,k))},
  turn=(st,m)=>real(m).reduce(H.turn,st),run=(st,ms)=>ms.reduce(turn,st),alg=a=>a.split(' ').filter(Boolean)
 // ---------- what's done ----------
 const side=k=>[...k],fits=(st,pos)=>side(pos).every(f=>c(st,pos,f)===cen(st,f)),
  pair=(st,k)=>fits(st,'D'+k)&&fits(st,k),pairs=st=>CORN.filter(k=>pair(st,k)),
  crossOk=st=>H.cross(st)===4&&cen(st,'D')==='D',
  f2l=st=>crossOk(st)&&pairs(st).length===4,
  TOP=[...SIDES.map(f=>'U'+f),...CORN.map(k=>'U'+k)],
  yellow=st=>TOP.filter(p=>c(st,p,'U')==='U'),
  oll=st=>f2l(st)&&yellow(st).length===8,
  ready=[null,crossOk,f2l,oll,H.solved]
 // ---------- any color: call it white, work it out, then give it its own name back when it's drawn ----------
 const as={}
 for(const [k,m] of [['D',''],['U','x2'],['F',"x'"],['B','x'],['R','z'],['L',"z'"]]){
  const back=m?H.turn(HOME,m):HOME,to=[];back.forEach((h,i)=>to[h]=i);as[k]={to,back}
 }
 const rename=(st,k)=>st.map(h=>as[k].to[h]),unname=(st,k)=>st.map(h=>as[k].back[h])
 // ---------- cross: every way the four edges can sit, so it's always the shortest there is ----------
 const ES=S.map((_,i)=>i).filter(i=>S[i].p.filter(Boolean).length===2),eb={};ES.forEach((i,b)=>eb[i]=b)
 const SIX=['U','R','F','L','B','D'],ALL=SIX.flatMap(f=>[f,f+"'",f+'2']),
  goes=ALL.map(m=>{const t=H.turn(HOME,m),o=[];ES.forEach((i,b)=>o[eb[t[i]]]=b);return o}),
  CR=SIDES.map(f=>eb[spot('D'+f,'D')]),code=e=>((e[0]*24+e[1])*24+e[2])*24+e[3]
 let far=null
 function table(){
  far=new Uint8Array(24**4).fill(99);far[code(CR)]=0
  for(let q=[CR],d=1;q.length;d++){const n=[];for(const e of q)for(const g of goes){const t=[g[e[0]],g[e[1]],g[e[2]],g[e[3]]],k=code(t);if(far[k]===99){far[k]=d;n.push(t)}}q=n}
 }
 // where the four cross edges are, going by the centers, so it doesn't matter how you're holding it
 const crossAt=st=>SIDES.map(f=>{const want=HOME[spot('D'+cen(st,f),'D')];return eb[st.indexOf(want)]})
 function crossMoves(st){
  if(!far)table()
  const out=[];let e=crossAt(st)
  while(far[code(e)]){
   const d=far[code(e)];let best=null
   // more than one shortest way? the ones with R, U and D and no B are nicer on the hands
   ALL.forEach((m,i)=>{const t=[0,1,2,3].map(j=>goes[i][e[j]]);if(far[code(t)]===d-1){const w={R:0,D:.2,L:.3,F:.4,U:.5,B:1.4}[m[0]];if(!best||w<best.w)best={m,t,w}}})
   out.push(best.m);e=best.t
  }
  return out
 }
 const DOWN={D:'',U:'z2',F:"x'",B:'x',R:'z',L:"z'"}
 // turn the whole cube so your color's on the bottom
 const down=st=>{const f=Object.keys(DOWN).find(f=>cen(st,f)==='D');return DOWN[f]?[DOWN[f]]:[]}
 function easiest(st){ // st with its real names
  if(!far)table()
  let best=null
  for(const k of ['D','U','F','B','R','L']){const t=rename(st,k),n=far[code(crossAt(run(t,down(t))))];if(!best||n<best.n)best={k,n}}
  return best.k
 }
 // ---------- pairs ----------
 const US=[[],['U'],["U'"],['U2']],YS=[[],['y'],["y'"],['y2']]
 const SPIN={y:{F:'L',L:'B',B:'R',R:'F',U:'U',D:'D'}} // y takes the front round to the left
 const spun=(m,k)=>{let b=m[0];while(k--)b=SPIN.y[b];return b+m.slice(1)},
  mirror=m=>({R:'L',L:'R'}[m[0]]||m[0])+(m[1]==='w'?'w':'')+['',"'",'2',''][amount(m)] // the same thing with your other hand
 const NAMES={FR:'front right',RB:'back right',BL:'back left',LF:'front left'}
 let F2L=null
 const list=()=>F2L||=sets.f2l.map(alg).flatMap((a,i)=>[{a,i,k:'FR'},{a:a.map(mirror),i,k:'LF',left:1}])
 const HAND={R:1,U:.8,L:1.05,F:1.3,D:1.1,B:2.6}
 const cost=ms=>ms.reduce((s,m)=>s+HAND[m[0]]*(amount(m)===2?1.35:1),0)
 // all of them worked out once: which spot it goes to (by turning the alg round and not the cube), and where every sticker ends up
 let EVERY=null
 const every=()=>EVERY||=list().flatMap(w=>[0,1,2,3].flatMap(r=>{
  const slot=CORN.find(k=>[...w.k].every(f=>k.includes(spun(f,r)))),a=w.a.map(m=>spun(m,r)),
   need=['D'+slot,slot].flatMap(p=>side(p).map(f=>[spot(p,f),f]))
  return US.map(u=>({slot,u,a,i:w.i,left:w.left,need,c:cost(u)+cost(a),p:run(HOME,[...u,...a])}))
 }))
 // every way of putting one pair in from here: any spot, either hand, and turning the cube only if it's really worth it
 function ways(st){
  const had=pairs(st),todo=CORN.filter(k=>!had.includes(k)),out=[]
  for(const w of every()){
   if(!todo.includes(w.slot)||!w.need.every(([i,f])=>FL[st[w.p[i]]]===cen(st,f)))continue // quick look first: does this pair end up right?
   const t=w.p.map(i=>st[i]);if(H.cross(t)<4||!had.every(k=>pair(t,k)))continue
   out.push({slot:w.slot,u:w.u,a:w.a,i:w.i,left:w.left,c:w.c})
  }
  return out
 }
 // the same pair with the whole cube turned first, if the moves come out a lot easier that way
 function withTurn(w){
  let best={y:[],a:w.a,c:w.c,slot:w.slot}
  YS.forEach((y,j)=>{if(!j)return
   const k={1:1,2:3,3:2}[j],a=w.a.map(m=>spun(m,k)),n=cost(w.u)+cost(a)+(k===2?3.4:2.6)
   if(n<best.c)best={y,a,c:n,slot:CORN.find(s=>[...w.slot].every(f=>s.includes(SPINK(f,k))))}})
  return {...w,...best,was:w.slot}
 }
 const SPINK=(f,k)=>{while(k--)f=SPIN.y[f];return f}
 function pickPair(st){
  const all=ways(st).map(withTurn);all.sort((a,b)=>a.c-b.c);return all[0]
 }
 // none of the pairs can go in as they are, so something's stuck in the wrong spot. bring it out
 function unstick(st){
  const had=pairs(st),todo=CORN.filter(k=>!had.includes(k));let best=null
  for(const k of todo)for(const t of [["R","U","R'"],["R","U'","R'"],["F'","U'","F"],["F'","U","F"]])for(const u of US){
   const r=[0,1,2,3].find(r=>[...'FR'].every(f=>k.includes(SPINK(f,r)))),a=t.map(m=>spun(m,r)),s=run(st,[...u,...a]),n=ways(s).length
   const v=n*10-cost(a)-u.length;if(!best||v>best.v)best={v,u,a,k}
  }
  return best
 }
 // the corner and edge that belong together at a spot, wherever they are now
 function pieces(st,k){
  const f=[...k].map(x=>cen(st,x))
  const out=[]
  S.forEach((s,i)=>{const h=st[i],p=S[h].p,ls=Object.keys(H.N).filter(q=>H.N[q].some((v,a)=>v&&v===p[a]));
   if(ls.length>1&&f.every(x=>ls.includes(x))&&(ls.length===2||ls.includes('D')))out.push(i)})
  return new Set(out)
 }
 // ---------- OLL and PLL ----------
 // the seven shapes, same algs as the guide's pages. three of them are different from the 2x2 ones, because those mess up the cross
 const SEVEN=oll7.map(([n,a],i)=>[n,{2:"F R' F' Rw U R U' Rw'",3:"Rw U R' U' Rw' F R F'",6:"R U2 R' U' R U R' U' R U' R'"}[i]||a])
 const EDGE=[['line',"F R U R' U' F'"],['L',"F U R U' R' F'"],['dot',"F R U R' U' F' U2 F U R U' R' F'"]]
 const auf=u=>u.length?(u[0]==='U2'?1.4:1):0
 function find(st,cases,ok){
  let best=null
  cases.forEach(([n,a],i)=>US.forEach(u=>{const ms=alg(a),t=run(st,[...u,...ms]);if(ok(t)){const v=auf(u)+ms.length*.05;if(!best||v<best.v)best={n,i,u,a:ms,v,t}}}))
  return best
 }
 const edgesUp=st=>f2l(st)&&SIDES.every(f=>c(st,'U'+f,'U')==='U')
 // ---------- the moves for a stage. page = which guide page goes with it ----------
 function plan(st,stage,opt={}){
  const out=[];let page=null,info={}
  const go=(ms,h,g)=>{for(const m of ms)out.push({m,h,g})}
  if(H.solved(st))return {moves:out,page,info}
  if(stage===1){
   const d=down(st);go(d,'Turn the whole cube so {white} is on the bottom.',1)
   const m=crossMoves(run(st,d));info.n=m.length
   go(m,m.length>1?'You can do this one in '+m.length+'. Have a look at all of them first, then try it without looking.':'Just one more!',2)
   return {moves:out,page:'3:1:0',info}
  }
  if(stage===2){
   const w=pickPair(st)
   if(!w){const e=unstick(st);go([...e.u,...e.a],'There’s a piece hiding in the wrong spot. Bring it out to the top first.',1);return {moves:out,page:'3:1:1',info:{slot:e.k,stuck:1}}}
   go(w.y,'Turn the whole cube round. This pair’s a lot easier from there.',1)
   go(w.u,'Turn the top to line them up. This pair lives at the '+NAMES[w.slot]+'.',2)
   go(w.a,(w.a.length<4?'They’re ready! Put them in at the ':'Join them up, then put them in at the ')+NAMES[w.slot]+'.',2)
   return {moves:out,page:w.left||w.slot==='LF'||w.slot==='BL'?'3:1:2':'3:1:1',info:{slot:w.y.length?w.was:w.slot,name:NAMES[w.slot],i:w.i}}
  }
  if(stage===3){
   const one=opt.oneLook&&find(st,sets.oll.map((a,i)=>['OLL '+(i+1),a]),oll)
   if(one){go(one.u,'This is '+one.n+'. Turn the top until it looks like the picture.',1);go(one.a,'Now do '+one.n+'.',2);return {moves:out,page:'3:oll:'+one.i,info:{name:one.n}}}
   if(!edgesUp(st)){
    const e=find(st,EDGE,edgesUp)
    go(e.u,'You’ve got '+({line:'a line',L:'an L',dot:'just the dot'})[e.n]+'. Turn the top to line it up.',1)
    go(e.a,'Now make the {yellow} cross.',2);return {moves:out,page:'3:1:3',info:{name:'the {yellow} cross'}}
   }
   const s=find(st,SEVEN,oll)
   const n=(/shape|tie|Pi/.test(s.n)?'the ':'a ')+s.n
   go(s.u,'This one’s '+n+'. Turn the top until it looks like the picture.',3);go(s.a,'Now do the '+s.n+' alg.',4)
   return {moves:out,page:'3:1:'+(4+s.i),info:{name:n}}
  }
  const lined=US.find(u=>H.solved(run(st,u)))
  if(lined){go(lined,'Turn the top to line it up.',3);return {moves:out,page:null,info:{name:'the last turn'}}}
  const N=Object.keys(pllNamed)
  let best=null
  N.forEach((n,i)=>US.forEach(u=>{const ms=alg(pllNamed[n]),t=run(st,[...u,...ms]);if(!oll(t))return;const e=US.find(e=>H.solved(run(t,e)));if(!e)return;const v=auf(u)*1.2+auf(e);if(!best||v<best.v)best={n,i,u,ms,e,v}}))
  go(best.u,'It’s '+(/^[AEFHNR]/.test(best.n)?'an ':'a ')+best.n+' perm. Turn the top until it looks like the picture.',1)
  go(best.ms,'Now do the '+best.n+' perm.',2);go(best.e,'Turn the top to line it up, and that’s you!',3)
  return {moves:out,page:'3:pll:'+best.i,info:{name:best.n+' perm'}}
 }
 // which top pieces are already in the right place next to each other, once the top's lined up as well as it can be
 function placedTop(st){
  let best=[]
  for(const u of US){const t=run(st,u),ok=TOP.filter(p=>side(p.slice(1)).every(f=>c(t,p,f)===cen(t,f)));if(ok.length>best.length||!best.u)best=Object.assign(ok,{u})}
  // back to where they're sitting right now
  const back=best.u.length?(4-amount(best.u[0]))%4:0
  return new Set(best.map(p=>{let f=[...p.slice(1)];for(let k=0;k<back;k++)f=f.map(x=>SPINK(x,1));return 'U'+(f.length===1?f[0]:CORN.find(q=>f.every(x=>q.includes(x))))}))
 }
 return {...H,turn,run,alg,real,base,amount,WIDE,MID,ready,finished:(st,s)=>ready[s](st),plan,rename,unname,as,easiest,crossMoves,pair,pairs,pieces,yellow,edgesUp,f2l,oll,placedTop,down,TOP,crossOk,NAMES,ways}
})()
