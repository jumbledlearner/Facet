// Center coordinates use the outside view of each face. Facelets are carried by the same rotation engine as the player.
const cpuzzle=new Map()
function centerPlan(n,finish=false){
 const id=n+(finish?'last':'first')
 if(cpuzzle.has(id))return cpuzzle.get(id)
 const K=p=>p.map(x=>Math.round(x*100)).join(',')
 const slots=model(n).filter(b=>b.t==='center').map(b=>{
  let right=({U:axes.R,D:axes.R,F:axes.R,B:axes.L,R:axes.B,L:axes.F})[b.c],up=cross(b.n,right)
  let x=Math.round((dot(b.p,right)*n+n-3)/2),y=Math.round((-dot(b.p,up)*n+n-3)/2)
  return {...b,x,y,code:b.c+x+y,kind:n===4?'X':x===1&&y===1?'fixed':x===1||y===1?'T':'X'}
 }).filter(b=>b.kind!='fixed'&&(!finish||'UF'.includes(b.c)))
 const names=finish?["U","F","Rw U2 Rw'","Lw' U2 Lw","Rw U Rw'","Lw' U' Lw","Rw U Rw' U' Rw' F Rw F'","Rw U2 Rw' U2 Rw U2 Rw'","2R U 2L' U' 2R' U 2L U'",...(n===5?["2R U M' U' 2R' U M U'"]:[])]:['Rw','Lw','Fw','Bw','U','F','R','L','B','D','Uw','Dw']
 const ops=names.flatMap(m=>m.includes(' ')?[m,tidy(inverse(m))]:[m,m+"'",m+'2'])
 let keys=slots.map(b=>K(b.p)),maps=ops.map(a=>apply(n,slots,a).map(b=>keys.indexOf(K(b.p))))
 if(maps.some(m=>m.includes(-1)))throw Error('Center moved outside workspace')
 const result={slots,ops,maps}
 if(finish){
  const goal=slots.reduce((s,b,i)=>b.c==='U'?s|(1<<i):s,0)
  const routes=new Map([[goal,[]]]),q=[goal],cost=new Map([[goal,0]])
  for(let i=0;i<q.length;i++){
   let x=q[i]
   for(let j=0;j<maps.length;j++){
    let m=maps[j],y=0
    for(let k=0;k<m.length;k++)if(x&(1<<m[k]))y|=1<<k
    let d=cost.get(x)+split(ops[j]).length
    if(d<(cost.get(y)??Infinity)){cost.set(y,d);routes.set(y,[ops[j],...routes.get(x)]);q.push(y)}
   }
  }
  result.routes=routes;result.solve=set=>routes.get(slots.reduce((r,b,i)=>set.has(b.code)?r|(1<<i):r,0))
 }else{
  result.solve=set=>{
  const orbits=(n===4?['X']:['X','T']).map(kind=>{
   let ids=slots.map((b,i)=>b.kind===kind?i:-1).filter(i=>i>=0),goal=0
   ids.forEach((v,i)=>{if(slots[v].c==='U')goal|=1<<i})
   let tables=maps.map(m=>ids.map(v=>1<<ids.indexOf(m[v])))
   let masks=[goal],rank=new Map([[goal,0]]),dist=[0],to=[]
   for(let j=0;j<masks.length;j++){
    let x=masks[j],bits=[]
    while(x){bits.push(31-Math.clz32(x&-x));x&=x-1}
    for(let t of tables){
     let y=t[bits[0]]|t[bits[1]]|t[bits[2]]|t[bits[3]]
     if(!rank.has(y)){rank.set(y,masks.length);masks.push(y);dist.push(dist[j]+1)}
     to.push(rank.get(y))
    }
   }
   return {to:Uint16Array.from(to),dist,from:set=>rank.get(ids.reduce((s,v,i)=>set.has(slots[v].code)?s|1<<i:s,0))}
  })
  result.orbits=orbits
  result.solve=set=>{
   const [x,t]=orbits,span=ops.length,code=(a,b)=>a*11000+b
   const first=code(x.from(set),t?t.from(set):0)
   if(first===0)return []
   let front=[first],seen=new Map([[first,0]])
   for(let d=0;d<18;d++){
    const bins=Array.from({length:120},()=>[])
    for(let node of front){
     let i=Math.floor(node/11000)*span,j=(node%11000)*span
     for(let k=0;k<span;k++){
      let a=x.to[i+k],b=t?t.to[j+k]:0,next=code(a,b)
      if(seen.has(next))continue
      if(!next){
       let path=[ops[k]]
       while(node!==first){let v=seen.get(node);path.unshift(ops[v%span]);node=Math.floor(v/span)}
       return path
      }
      let h=x.dist[a],g=t?t.dist[b]:0
      bins[Math.max(h,g)*6+h+g].push([next,node*span+k])
     }
    }
    front=[]
    outer:for(let bin of bins)for(let [z,v] of bin){if(seen.has(z))continue;seen.set(z,v);front.push(z);if(front.length>=650)break outer}
   }
  }
  return result.solve(set)
 }
 }
 cpuzzle.set(id,result);return result
}

const mirrorFlip="L' U' L F' L F L'",leftLast="Uw "+mirrorFlip+" Uw'",dwLast="Dw "+flip+" Dw'",spare="Uw' R U' R' Uw"
function edgeDemo(name,setup,alg,body,tip,phases,pattern,alt){
 let end=outer+' R'
 return l(name,alg,body,tip,setup===alg?end:end+' '+inverse(setup)+' '+alg,{track:true,focusOn:true,setupAlg:tidy(end+' '+inverse(setup)),phases,pattern,alt})
}
const edgeScenes=[
 edgeDemo('Mirrored wings',last,last,'Only two edges left? Put them upright at front left and front right. Here the orange–blue wings sit level at the top and the green–white wings sit level below. Slice first.','Compare both stickers on each wing. A matching front sticker alone can be misleading. The flip is inside the two wide turns. Doing it before the slice would make this case harder.',[[0,'Offset the two upper rows'],[1,'Turn the front-right edge end for end'],[8,'Restore the centers and join both pairs']],'level','Right hand'),
 edgeDemo('Left-hand mirror',last,leftLast,'Same starting cube. Slice towards the left and do the mirrored flip at front left. The last wide turn makes both pairs.','If you prefer the right-hand flip, stick with it. The left-handed version is useful when your fingers are already in position.',[[0,'Offset to the left'],[1,'Flip the front-left edge'],[8,'Return both upper rows']],'level','Left hand'),
 edgeDemo('Lower slice',last,dwLast,'Same mirrored pairs. Move the lower band instead, keeping the top layer available for the flip. Check that the centers come back.','Choose the grip that needs the fewest adjustments. All three examples begin with the same stickers. The top pieces can finish in different places.',[[0,'Move the lower band'],[1,'Flip at front right'],[8,'Restore the lower band']],'level','Lower slice'),
 edgeDemo('Diagonal finish',flip+' '+last,flip+' '+last,'The orange–blue wings are top left and bottom right. With only two broken edges there’s nowhere to park a new pair. Flip one working edge first, then use the mirrored finish.','Pause after seven turns. Both orange–blue wings are now on the top row. When pairing earlier, place the last two groups level as you bring them in to save this flip.',[[0,'Flip first to put both matches level'],[7,'Both pairs are level · offset the top'],[8,'Flip the mixed group'],[15,'Restore both pairs']],'diagonal','Right hand'),
 edgeDemo('Left-hand finish',flip+' '+last,mirrorFlip+' '+leftLast,'Start from the same diagonal case. Move the left group end for end. Both orange–blue wings will now be on the lower row.','Either working edge can be flipped. Look at which row matches after the first seven moves.',[[0,'Turn the left group over'],[7,'Line up the upper band'],[8,'Flip at front left'],[15,'Restore the centers']],'diagonal','Left hand'),
 edgeDemo('Level with a spare',flip+' '+spare,last,'Find the yellow–green wings on the upper row. There’s also a broken group on top. Slice, flip and restore to make just the yellow–green pair.','The front-right group is now complete. Leave it alone and bring the two broken groups into your working slots. For a faster solve, predict this position before you bring a wing down.',[[0,'Follow the two yellow stickers'],[1,'Reverse the displaced group'],[8,'Join yellow and green']],'level','One pair'),
 edgeDemo('Diagonal with a spare',spare,spare,'Find yellow–green at top left and bottom right. Join those wings with the first slice. Store them upstairs and replace them with a broken group before you slice back.','The spare in this example is at upper front after the slice. U′ brings it to the right. Check your spare first. Taking a finished edge breaks up work you’ve already done.',[[0,'Join both yellow–green wings'],[1,'Lift the new pair'],[2,'Bring a spare to the right'],[3,'Lower the spare'],[4,'Restore the centers']],'diagonal','Store & replace')
]
route(4,'Edge pairing','Compare working slots and grips',edgeScenes)
// the flip by itself, so you can see the one thing it changes
const levelEnd=outer+' R '+inverse(last)
const flipOnly=l('Flip a working edge',flip,'Seven moves. They turn the edge at the front right end for end and leave the centers alone.','Follow the two colors on the front-right edge. They swap heights.',levelEnd,{track:true,focusOn:true,phases:[[0,'Watch the edge at the front right. Its two pieces swap places, top for bottom.']],pattern:'diagonal'})
// the last two edges: the same seven moves solve both pictures
const lastTwo={...l('Last two edges',last,'Put the two broken edges at front left and front right, and pick the picture that matches.','It’s the wide layer, the flip, and the wide layer back.',outer+' R',{track:true,focusOn:true}),title:'The Last Two Edges',done:'Both edges joined, front left and front right. That’s every edge paired.',ask:'Where are the two that match?',cases:[
 {id:'level',name:'Same height',setup:levelEnd,note:'The matching pieces are level with each other. Slice, flip, slice back.',parts:[["Uw'",'Slice. Turn the top two layers across, so the matching pieces meet.'],[flip,'Flip. The same seven moves, on the edge at the front right.'],['Uw','Slice back. The centers are fixed and both edges are joined.']]},
 {id:'diag',name:'Diagonally opposite',setup:levelEnd+' '+inverse(flip),note:'One matching piece is high and the other is low. Flip first, and it turns into the other picture.',parts:[[flip,'Flip first. Now stop and look: the matching pieces are level. It’s turned into the other picture, and you already know that one.'],["Uw'",'Slice. Turn the top two layers across.'],[flip,'Flip again, the same seven moves.'],['Uw','Slice back. Both edges are joined.']]}]}
const centerEnd=outer+" Dw R Dw' F' R B' L2"
function barCase(name,a,body,tip,phases,finish=false,options={}){
 return l(name,a,body,tip,finish?outer:centerEnd,{white:true,focus:true,focusOn:true,onlyWhite:!finish,phases,finish,...options})
}
const c5=[
 barCase('Two broken bars',"Rw' Fw' Rw Lw'",'Aim for three white strips of three on top. Start with the two short white rows on the front. Each needs one more piece. Bring the two missing corners down together, then lift the white piece from the right to finish the middle strip on top.','The fixed white tile stays in the middle. The four tiles touching it form a plus, and the other four sit diagonally. Train yourself to spot a missing corner and a missing side separately.',[[0,'Drop two white corners into the front'],[1,'Finish the middle strip on top'],[2,'Lift the right bar'],[3,'Lift the left bar']]),
 barCase('Middle bar first',"R Bw Fw' Rw Lw'",'Ignore the two complete rows at the front for a moment. Turn the right face to bring its two white side pieces into a horizontal line, then lift them around the fixed white tile.','The wide turns at the back and front also rotate the two front bars into the position you need. Look at them before you lift either one.',[[0,'Line up the two right-face pieces'],[1,'Lift the rear piece'],[2,'Lift the front piece'],[3,'Insert both outside bars']]),
 barCase('A pair and a loose tile',"Rw Uw F Rw Lw'",'The front has a short pair along the bottom. One white corner is underneath. Lift it into the gap, then bring the completed bar on the right round to the front.','Drag underneath before you play. After Rw, check the middle of the top face, then look for the other bar before turning Uw.',[[0,'Lift the missing corner from below'],[1,'Bring the right bar across'],[2,'Rotate both front bars upright'],[3,'Send the bars upstairs']]),
 barCase('Parallel bars',"F Rw Lw'",'You have three complete bars. The middle one on top runs from front to back. Turn the front rows upright, then lift them with both wide turns.','Keep the middle strip vertical so both wide turns miss it. Look for this easy finish while you build your second bar.',[[0,'Line up the two outer strips'],[1,'Lift right'],[2,'Lift left']]),
 barCase('One bar left',"Rw U2 Rw'",'The gap is on the left of the top face, but the bar is on the right of the front. Lift, park it across the gap, then undo the lift.','On your first center you can also turn the top face halfway first and simply lift. Once the opposite center is solved, use the three-turn version to restore it.',[[0,'Lift the front bar'],[1,'Park it on the left'],[2,'Return the displaced bar']],true),
 barCase('Bar on the left',"Lw' U2 Lw",'Mirror the previous grip. The incoming bar is on the left and the top gap is on the right.','The prime on Lw makes the front-left column go upwards. Keep the whole puzzle still.',[[0,'Lift from the left'],[1,'Park on the right'],[2,'Restore the left side']],true),
 barCase('Two adjacent gaps',"Rw U Rw'",'Two adjacent white tiles are missing at the back of the top. The matching short pair is at front right. A quarter turn parks it.','Use the front of the cube as your reference. If the gaps face you instead, compare the next case.',[[0,'Lift the short pair'],[1,'Park at the back'],[2,'Restore the side']],true),
 barCase('Gaps facing you',"Rw U' Rw'",'This time the missing pair is at the front of the top face. The short white pair is high on the right of the front face. Reverse the top turn.','Learn to predict where the pair lands before you move it. That’s more useful than trying to remember both sequences separately.',[[0,'Lift the pair'],[1,'Park towards you'],[2,'Restore the side']],true),
 barCase('One corner each',"2R U 2L' U' 2R' U 2L U'",'One diagonal position on each center has the wrong color. Line the two squares up as shown. Use inner slices to cycle them with a third center piece.','The wide faces stay still on the numbered turns. Follow the wrong color through the first four moves, then watch the other pieces come back.',[[0,'Set up a corner exchange'],[4,'Restore both inner slices']],true),
 barCase('One side each',"2R U M' U' 2R' U M U'",'The odd tile is beside each fixed center. The middle slice replaces the left inner slice in this exchange.','M turns like the left face. M′ carries the front upward. If the odd pieces sit diagonally from the fixed tiles, use the previous example.',[[0,'Set up the two side tiles'],[2,'Move the middle slice upwards'],[4,'Return the center strips']],true)
]
route(5,'Center building','Bars, gaps and final exchanges',c5)
for(let r of catalog[5].routes.slice(0,3))r.lessons[0]={...c5[0],name:'Build the first center'}
for(let r of catalog[4].routes.slice(0,2)){
 for(let i=0;i<r.lessons.length;i++){
  let b=r.lessons[i],k={'Pair the edges':6}[b.name]
  if(k!==undefined)r.lessons[i]={...edgeScenes[k],name:b.name}
  if(b.name==='Flip a working edge')r.lessons[i]=flipOnly
  if(b.name==='Last two edges')r.lessons[i]=caseOf(lastTwo)
 }
}
books.center=['CubeSkills · 5×5 center bars','https://www.cubeskills.com/uploads/pdf/tutorials/beginners-method-for-solving-the-5x5-cube.pdf']
books.fourSpeed=['J Perm · Faster 4×4','https://jperm.net/4x4/faster']
books.fiveSpeed=['J Perm · Faster 5×5','https://jperm.net/5x5/faster']
catalog[5].source.unshift('center','fiveSpeed')
catalog[4].source.unshift('fourSpeed')
