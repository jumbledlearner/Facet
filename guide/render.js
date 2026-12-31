const palette={U:'#ffdc45',D:'#faf8ef',R:'#ff534d',L:'#ff9633',B:'#24d89d',F:'#379bff',BL:'#c661ee',BR:'#6ee1f0',A:'#90d866',C:'#fd84be',E:'#ffa74e',I:'#a28cfa',BF:'#777f97',BB:'#c965ef',_:'#141823'}
// yellow on top, green in front
const greenFront={...palette,F:palette.B,B:palette.F,R:palette.L,L:palette.R}
const pale={...palette,U:palette.D,D:palette.U,F:palette.B,B:palette.F}
function tint(hex,k){let v=parseInt(hex.slice(1),16);return 'rgb('+[v>>16,v>>8&255,v&255].map(x=>Math.round(Math.min(255,x*k)))+')'}
function roundPath(c,v,r){
 c.beginPath()
 let last=v.at(-1),a=v[0];c.moveTo((last[0]+a[0])/2,(last[1]+a[1])/2)
 v.forEach((p,i)=>{let q=v[(i+1)%v.length],b=v[(i+v.length-1)%v.length];c.lineTo(p[0]*(1-r)+b[0]*r,p[1]*(1-r)+b[1]*r);c.quadraticCurveTo(p[0],p[1],p[0]*(1-r)+q[0]*r,p[1]*(1-r)+q[1]*r)});c.closePath()
}
function highlightCorner(stickers){
 const target=stickers.filter(b=>b.p.every(x=>x>.5))
 const sides=target.filter(b=>b.c!=='D').map(b=>b.c)
 for(let b of stickers){
  b.match=target.includes(b)?(b.c==='D'?'white':'glow'):b.t==='center'&&sides.includes(b.c)?'anchor':'muted'
 }
}
function mutedColor(hex){
 const v=parseInt(hex.slice(1),16)
 return '#'+[v>>16,(v>>8)&255,v&255].map((k,i)=>Math.round(k*.34+[15,19,24][i]).toString(16).padStart(2,'0')).join('')
}
// how big each puzzle's drawn, and the pyraminx sits a bit lower. play.js needs to know as well
const drawSize=id=>({megaminx:.241,fto:.234,skewb:.247,pyraminx:.246,sq:.24,pmx:.3}[id]||.274),drawTilt=id=>id==='pyraminx'?.39:0
function render(el,id,s,yaw=-.60,pitch=.49,col=palette,mini=false,mark=false){
 let c=el.getContext('2d'),w=el.width,h=el.height,dim=Math.min(w,h),size=dim*drawSize(id)
 if(mini)size*=1.056
 if(el.zoom)size*=el.zoom // the ones you turn yourself are drawn bigger, so they're easier to drag
 let tilt=drawTilt(id)
 let cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
 function tr([x,y,z]){let l=-sy*x+cy*z;return [x*cy+z*sy,y*cp-l*sp,y*sp+l*cp]}
 function proj(p){let [x,y,z]=tr(p);return [w/2+x*size,h/2+(tilt-y)*size,z]}
 c.clearRect(0,0,w,h)
 let polys=s.filter(b=>tr(b.n)[2]>.00005).map(b=>({v:b.v.map(proj),p:proj(b.p),n:tr(b.n),b})).sort((a,b)=>a.p[2]-(a.b.c==='_')*.35-b.p[2]+(b.b.c==='_')*.35)
 if(!mini)el.drawn={polys,s}
 if(!mini){
 let pts=polys.flatMap(z=>z.v).sort(([a],[b])=>a-b)
 let side=ps=>{let a=[];for(let p of ps){while(a.length>1){let t=a.at(-1),u=a.at(-2);if((t[0]-u[0])*(p[1]-u[1])>(t[1]-u[1])*(p[0]-u[0]))break;a.pop()}a.push(p)}return a}
 let hull=side(pts).slice(0,-1).concat(side(pts.reverse()).slice(0,-1));roundPath(c,hull,.03);c.fillStyle='#0b1017';c.fill()
 }
 for(let {v,p,n,b} of polys){
 let shrink=(r)=>v.map(q=>q.map((k,i)=>k*r+p[i]*(1-r)))
 roundPath(c,v,mini?0:.063);c.fillStyle='#0b1018';c.strokeStyle='#0b1018';c.lineWidth=dim*.002;c.stroke();c.fill()
 if(b.c==='_')continue
 let color=col[b.c],shine=.82+.16*n[1]+.09*n[2]-.05*n[0],r=mini?.88:id==='sq'?.955:isNaN(+id)?.905:.91;
 let mode=mark&&b.match
 let light=mode?(mode==='muted'?mutedColor(color):color):mark&&!(b.track??(b.t==='center'))?mutedColor(color):color
 if(!mini){
 roundPath(c,shrink(r+.032),.18);c.fillStyle=tint(light,shine*.52);c.fill()
 let bounds=v.map(x=>x[1]),g=c.createLinearGradient(p[0],Math.min(...bounds),p[0],Math.max(...bounds));g.addColorStop(0,tint(light,shine*1.17));g.addColorStop(.13,tint(light,shine*1.08));g.addColorStop(1,tint(light,shine*.964));c.fillStyle=g
 }else c.fillStyle=tint(light,shine)
 roundPath(c,shrink(r),mini?.1:id==='sq'?.04:.185)
 if(mode==='glow'||mode==='anchor'){
  let strong=mode==='glow'
  c.save()
  c.shadowColor=color
  c.shadowBlur=dim*(strong?.023:.013)
  c.fill()
  c.strokeStyle=strong?'#ffffffab':'#ffffff69'
  c.lineWidth=dim*(strong?.004:.0028)
  c.stroke()
  c.restore()
 }else c.fill()
 if(!mini){c.strokeStyle='rgba(255,255,255,.27)';c.lineWidth=dim*.0023;c.stroke()}
 }
 if(!mini&&el.arrows)drawArrows(c,el.arrows,proj,tr,dim)
 // words on the pieces. they sit just outside the puzzle with a line to the piece, and move apart if they'd overlap
 if(!mini&&mark){
  let f=Math.max(11*(window.devicePixelRatio||1),dim*.036);c.font='650 '+f+'px Inter,sans-serif';c.textAlign='center';c.textBaseline='middle'
  let tags=[...polys,...(el.marks||[]).map(m=>({p:proj(m.p),n:tr(m.n),b:{label:m.t}}))].filter(z=>z.b.label&&z.n[2]>.1).map(({p,b})=>{
   let dx=p[0]-w/2,dy=p[1]-h/2,tw=c.measureText(b.label).width+f*.9,side=dx<0?-1:1
   return {t:b.label,p,tw,side,x:Math.min(w-tw/2-f*.4,Math.max(tw/2+f*.4,p[0]+side*(size*.42+tw/2))),y:p[1]+(dy<0?-1:1)*size*.12}
  })
  let th=f*1.55
  for(let side of [-1,1]){let g=tags.filter(t=>t.side===side).sort((a,b)=>a.y-b.y);for(let i=1;i<g.length;i++)g[i].y=Math.max(g[i].y,g[i-1].y+th*1.12);let over=g.length?g.at(-1).y+th*.7-h:0;if(over>0)for(let t of g)t.y-=over}
  for(let t of tags){
   c.strokeStyle='#68edc7';c.lineWidth=f*.11;c.beginPath();c.moveTo(t.p[0],t.p[1]);c.lineTo(t.x-t.side*t.tw/2,t.y);c.stroke()
   c.beginPath();c.arc(t.p[0],t.p[1],f*.24,0,7);c.fillStyle='#0b1018';c.fill();c.stroke()
   c.fillStyle='#0b1018f0';c.beginPath();c.roundRect(t.x-t.tw/2,t.y-th/2,t.tw,th,th/2);c.fill();c.stroke()
   c.fillStyle='#e5fff6';c.fillText(t.t,t.x,t.y+f*.04)
  }
 }

}

// where pieces are about to go. a line follows the way there with a dot running along it, and a ring means that one stays put.
// anything round the back is drawn faint and dashed
function drawArrows(c,A,proj,tr,dim){
 const w=dim*.0125,run=(pts,from,to)=>{c.beginPath();for(let i=from;i<=to;i++){const p=proj(pts[i]);i===from?c.moveTo(p[0],p[1]):c.lineTo(p[0],p[1])}}
 const front=p=>tr(p)[2]>0
 c.save();c.lineCap='round';c.lineJoin='round'
 for(const r of A.stay){
  const p=proj(r.p);c.globalAlpha=front(r.p)?1:.3;c.beginPath();c.arc(p[0],p[1],dim*.03,0,7);c.lineWidth=w*1.7;c.strokeStyle='#0b1018';c.stroke();c.lineWidth=w*.8;c.strokeStyle=r.twist?'#ffdc45':'#ffffff';c.setLineDash(r.twist?[w*1.6,w*1.6]:[]);c.stroke();c.setLineDash([])
 }
 for(const a of A.go){
  const n=a.pts.length-1,mid=front(a.pts[n>>1]);c.globalAlpha=mid?1:.35;c.setLineDash(mid?[]:[w*1.5,w*2])
  const color=a.gap?'#ffffff':'#68edc7',e=proj(a.pts[n]),b=proj(a.pts[n-3]),len=Math.hypot(e[0]-b[0],e[1]-b[1])||1,ux=(e[0]-b[0])/len,uy=(e[1]-b[1])/len,h=dim*.042
  const tip=(g)=>{c.beginPath();c.moveTo(e[0]+ux*g,e[1]+uy*g);c.lineTo(e[0]-ux*h-uy*(h*.62+g),e[1]-uy*h+ux*(h*.62+g));c.lineTo(e[0]-ux*h+uy*(h*.62+g),e[1]-uy*h-ux*(h*.62+g));c.closePath();c.fill()}
  run(a.pts,0,n-2);c.lineWidth=w*2;c.strokeStyle='#0b1018';c.stroke();c.fillStyle='#0b1018';c.setLineDash([]);tip(dim*.007);c.setLineDash(mid?[]:[w*1.5,w*2])
  run(a.pts,0,n-2);c.lineWidth=w;c.strokeStyle=color;c.stroke();c.setLineDash([]);c.fillStyle=color;tip(0)
  if(A.t!==null){const q=Math.min(n-2,Math.round(A.t*n)),p=proj(a.pts[q]);c.beginPath();c.arc(p[0],p[1],dim*.015,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=w*.5;c.strokeStyle='#0b1018';c.stroke()}
 }
 c.restore()
}

// Stickers retain their array index through turns. Select physical pieces once,
// then carry the same emphasis through scrubbing and fractional turns.
function guideFocus(id,lesson,frames){
 // written lessons say exactly what lights up in each part
 if(lesson.partLit){
  frames.forEach((f,k)=>{const lit=lesson.partLit.filter(p=>p[0]<=k&&(k<frames.length-1||p[0]<k)).at(-1)?.[1]||lesson.partLit[0][1]
   const all=!lit.glow.length
   frames[k]=f.map((b,i)=>({...b,match:all?'plain':lit.glow.includes(i)?'glow':lit.anchor.includes(i)?'anchor':'muted',label:lit.labels?.[i]}))})
  return
 }
 const s=frames[0],end=frames.at(-1),name=lesson.key||lesson.name,tag=lesson.tag
 if(lesson.cornerMatch){highlightCorner(s);return carry()}
 function carry(){for(let frame of frames.slice(1))frame.forEach((b,i)=>b.match=s[i].match)}
 const groups=new Map(),cube=Number.isInteger(id)
 for(let [i,b] of s.entries()){
  if(b.c==='_')continue
  let key=cube?b.p.map(x=>Math.round(Math.max(1-id,Math.min(id-1,x*id)))).join(','):b.t+':'+b.k
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(i)
 }
 let parts=[...groups.values()].map(ix=>{
  let a=s[ix[0]],cs=ix.map(i=>s[i].c),kind=ix.length===1?'center':ix.length===2?'edge':'corner'
  let moved=ix.some(i=>dot(s[i].n,end[i].n)<.9999||s[i].p.some((v,j)=>Math.abs(v-end[i].p[j])>.001))
  let home=ix.every(i=>dot(end[i].n,(geos[id]?.a||axes)[end[i].c])>.999)
  return {ix,a,cs,kind,moved,home,has:(...cols)=>cols.every(c=>cs.includes(c))}
 })
 let select=fn=>parts.filter(fn),target=[],anchors=[],test=re=>re.test(name)
 let changed=(type)=>select(p=>p.moved&&(!type||p.kind===type))
 let insert=(face,pair=false)=>{
  target=select(p=>p.has('F',face)&&(p.kind==='edge'||pair&&p.has('D')))
  anchors=select(p=>p.kind==='center'&&(p.has('F')||p.has(face)))
 }
 if(lesson.cases&&!lesson.lit&&!lesson.track){for(let b of s)b.match='plain';return carry()} // nothing to pick out, so show it all
 if(lesson.lit){
  target=select(p=>p.kind===lesson.lit.kind&&p.has(...lesson.lit.has))
  anchors=select(p=>p.kind==='center'&&lesson.lit.centers.some(c=>p.has(c)))
 }
 else if(lesson.track)target=select(p=>p.kind==='edge'&&p.a.p[2]>1-2/id&&Math.abs(p.a.p[0])>1-2/id)
 else if(lesson.onlyWhite)target=select(p=>p.kind==='center'&&p.has('U'))
 else if(id==='sq'){
  if(test(/belt/))target=select(p=>[50,51].includes(p.a.k))
  else if(test(/cut|cube/))target=select(p=>p.kind==='edge'&&![50,51].includes(p.a.k))
  else target=select(p=>![50,51].includes(p.a.k)&&p.moved&&p.kind===(test(/corner/i)?'corner':'edge'))
 }else if(id==='pyraminx'){
  if(test(/tips|centers/))target=select(p=>p.a.t===(test(/tips/)?'CORNERS2':'CORNERS')&&p.moved)
  else target=changed('edge')
 }else if(id==='fto'){
  if(test(/First triangle/))target=select(p=>p.kind==='center'&&p.has('F'))
  else if(test(/center/))target=changed('center')
  else if(test(/corner|Reverse/i))target=changed('corner')
  else target=select(p=>p.kind!=='corner'&&p.moved&&p.home)
 }else if(id==='skewb'){
  if(test(/First face/))target=select(p=>p.has('U'))
  else if(test(/center/))target=changed('center')
  else if(test(/corners/))target=changed('corner')
  else target=changed()
 }else if(id==='megaminx'){
  if(test(/star|spokes/i)&&!test(/corners/))target=select(p=>p.kind==='edge'&&p.has('U'))
  else if(test(/Star corners|Join a pair|insert|ring|gaps|layers/)){
   let side=test(/Left|ring/)?'L':'R'
   target=select(p=>p.has('F',side)&&!p.has('U')&&p.moved)
   anchors=select(p=>p.kind==='center'&&(p.has('F')||p.has(side)))
  }else target=changed('corner')
 }else if(id===2){
  if(test(/first pair|one face/))target=select(p=>p.has('D')&&(test(/one face/)||p.has('F')))
  else if(test(/Insert white/))target=select(p=>p.has('D','F','R'))
  else if(test(/bars?|above|below|EG-/i))target=changed()
  else target=select(p=>p.has('U'))
 }else if(lesson.focus||lesson.finish){
  let color=({'First center · orange':'L','Second center · green':'B','Third center · white':'D','Fourth center · red':'R','Build the first center':'U','Opposite center':'U'})[name]
  target=select(p=>p.kind==='center'&&(color?p.has(color):p.moved&&p.home))
 }else if(test(/Middle right|Middle left/))insert(test(/left/)?'L':'R')
 else if(tag==='F2L'||test(/Pair & insert|Left insertion|block|F2L|Solve as/))insert(test(/Left|First block/)?'L':'R',true)
 else if(test(/daisy|[Ww]hite cross|Cross on|cross edges|Finish the cross|Drop the cross/)){
  target=select(p=>p.kind==='edge'&&p.has('D'))
  anchors=select(p=>p.kind==='center'&&(test(/daisy/)?p.has('U'):!p.has('U')))
 }else if(test(/Yellow cross|Match the cross|Orient the edges/)){
  target=select(p=>p.kind==='edge'&&p.has('U'))
  anchors=select(p=>p.kind==='center'&&(test(/Match/)?!p.has('U')&&!p.has('D'):p.has('U')))
 }else if(tag==='OLL')target=select(p=>p.has('U')&&p.kind!=='center')
 else if(test(/corner|Sune|shape|Bow tie|Pi|CMLL/i)||tag==='CMLL')target=select(p=>p.kind==='corner'&&p.has('U'))
 else if(tag==='PLL'||test(/PLL ·|Swap and finish/))target=changed()
 else if(test(/3–2–3|slicing|Inner wings/)){
  // Select the edges that are joined by this stage.
  function paired(p,frame){
   let same=parts.filter(q=>q.kind==='edge'&&q.has(...p.cs))
   return same.every(q=>q.ix.every(i=>dot(frame[i].n,frame[p.ix.find(j=>s[j].c===s[i].c)].n)>.99))
  }
  target=select(p=>p.kind==='edge'&&!paired(p,s)&&paired(p,end))
 }else target=changed('edge')
 if(!target.length)target=changed()
 for(let b of s)b.match='muted'
 for(let p of anchors)for(let i of p.ix)s[i].match='anchor'
 for(let p of target)for(let i of p.ix)s[i].match='glow'
 // matching the cross is all about the sides, so the yellow on top stays dim
 if(lesson.sidesOnly)for(let b of s)if(b.c==='U')b.match='muted'
 carry()
}

// which sticker is under this point of the screen? gives its number, or -1
function pickAt(el,x,y){
 if(!el.drawn)return -1
 const r=el.getBoundingClientRect(),px=(x-r.left)*el.width/r.width,py=(y-r.top)*el.height/r.height
 const inside=v=>{let on=false;for(let i=0,j=v.length-1;i<v.length;j=i++)if((v[i][1]>py)!==(v[j][1]>py)&&px<(v[j][0]-v[i][0])*(py-v[i][1])/(v[j][1]-v[i][1])+v[i][0])on=!on;return on}
 const hit=el.drawn.polys.findLast(z=>inside(z.v))
 return hit?el.drawn.s.indexOf(hit.b):-1
}
