function workBar(){
 if(lesson.yellowGuide){$('coachBar').innerHTML=yellowPanel(lesson);return}
 if(lesson.cases){if(lesson.cases.length>1)casePanel();else $('coachBar').innerHTML='';;return}
 const i=edgeScenes.findIndex(s=>s.alg===lesson.alg&&s.pattern===lesson.pattern&&s.alt===lesson.alt)
 let alts=i<0||i>4?[]:i<3?[0,1,2]:[3,4]
 $('coachBar').innerHTML=[4,5].includes(pid)?'<div class="wrow">'+btn('clinic','LayoutGrid',pid===4?'Compare edges':'Center cases','on')+btn('match:'+(lesson.finish?'last':'first'),'Focus','Match my center')+'</div>'+(alts.length?'<div class="wrow variants">'+alts.map(j=>btn('go:4:3:'+j,'',edgeScenes[j].alt,j===i?'on':'')).join('')+'</div>':''):''
}
function clinic(){
 if(pid===4){
 const cards=(a,b)=>'<div class="wcards">'+[a,b].map(i=>{
 let l=edgeScenes[i],s=start(4,l.alg,l.end)
 let bars=[-1,1].map(x=>'<span class="wings">'+[1,-1].map(y=>s.filter(b=>b.t==='edge'&&b.p[0]*x>.5&&b.p[2]>.5&&b.p[1]*y>0).sort((a,b)=>x*(b.p[2]-a.p[2])).map(b=>'<i style="background:'+palette[b.c]+'"></i>').join('')).join('')+'</span>').join('')
 return '<button data-act="go:4:3:'+i+'"><span class="wdraw">'+bars+'</span><b>'+(i===a?'Level · mirrored':'Diagonal')+'</b><small>'+({0:'Slice → flip → restore',3:'Flip first → level finish',5:'Make one pair',6:'Join → store → restore'})[i]+'</small></button>'
 }).join('')+'</div>'
 modal('Match your wings','<p>Hold both broken edges upright, either side of the front face. The narrow stickers wrap round the sides. Find the same two colors on both sides, even if they’re reversed.</p><h3>Only two broken edges</h3>'+cards(0,3)+'<h3>Another broken edge on top</h3>'+cards(5,6)+'<p>For speed, watch how the next wing will land before bringing it down. Aim for diagonal when storing a pair, level for the last two. A different insertion can save an entire flip.</p>'+opt('go:4:2:7','Yau · 3–2–3','Follow all eight remaining edges in one solve.'))
 }else{
 let cards=(a,b)=>'<div class="wcards">'+c5.slice(a,b).map((l,i)=>'<button data-act="go:5:3:'+(i+a)+'"><canvas id="mini'+(i+a)+'" width="220" height="180"></canvas>'+l.name+'</button>').join('')+'</div>'
 modal('Build a center',opt('match:first','Match my center','Enter the actual tiles on your puzzle.')+'<h3>First center</h3><p>Make a strip through the fixed tile. Build the two outer strips alongside it. If two pieces are already joined, use them first. Look for your next strip while lifting the current one.</p>'+cards(0,4)+'<h3>Last two centers</h3><p>White on top, green in front. Try to make a whole bar before resorting to a single-piece exchange.</p>'+cards(4,10)+opt('match:last','Match the last two','Keep your other four centers intact.'))
 c5.forEach((l,i)=>{let s=start(5,l.alg,l.end);if(!l.finish)for(let b of s)b.track=b.t==='center'&&b.c==='U';render($('mini'+i),5,s,-.55,.72,pale,true,true)})
 }
}
let entry
function editor(finish){
 const plan=centerPlan(pid,finish),size=pid-2
 entry={plan,finish,set:new Set()}
 let grid=c=>'<div><small>'+({U:'Top',F:'Front',B:'Back',R:'Right',L:'Left',D:'Bottom'})[c]+' · '+c+'</small><div class="squares" style="--n:'+size+'">'+Array.from({length:size*size},(_,i)=>{
 let x=i%size,y=Math.floor(i/size),code=c+x+y
 return size===3&&i===4?'<b style="background:'+(c==='U'?pale.U:finish?pale.F:'#414c59')+'">•</b>':'<button aria-label="'+c+' row '+(y+1)+' column '+(x+1)+'" id="slot'+code+'" data-act="tile:'+code+'"></button>'
 }).join('')+'</div></div>'
 modal('Match my center','<div class="wrow">'+btn('match:first','','First center',finish?'':'on')+btn('match:last','','Last two',finish?'on':'')+'</div><p>'+(finish?'Put the last two centers on top and in front. Mark the top color on both. Green represents the other color.':'Pick a color and mark every center piece of that color. The animation uses white.' )+(size===3?' Keep its fixed center on top.':'')+'</p><div class="wedit '+(finish?'last':'')+'">'+[...(finish?'UF':'UFRLBD')].map(grid).join('')+'</div><p id="wcount" role="status"></p><div class="wrow">'+btn('blank','','Clear')+btn('sample','','Example')+btn('generate','Play','Animate','primary')+'</div><small>Face each grid straight on. The bottom of U and top of D touch the front. Keep U above the four side faces. Read the back from behind. Only mark the inner squares. A new solution replaces your previous custom center for this puzzle.</small>')
 editTile('blank')
}
function editTile(a,v){
 let {plan,finish,set}=entry,{slots}=plan,msg=$('wcount'),count=k=>slots.filter(b=>b.kind===k&&set.has(b.code)).length
 if(a==='blank')set.clear()
 if(a==='tile'){
 let kind=slots.find(b=>b.code===v).kind
 if(set.has(v))set.delete(v)
 else if(count(kind)<4)set.add(v)
 else {msg.textContent='Already four '+(kind==='T'?'side':'corner')+' tiles. Tap one to remove it.';return}
 }
 if(a==='sample'){
 set.clear()
 let sample=finish?plan.ops[5]:pid===5?c5[0].alg:"Fw Rw U Lw'"
 let white=start(pid,sample).filter(b=>b.c==='U'&&b.t==='center')
 for(let b of slots)if(white.some(t=>t.p.every((d,i)=>Math.abs(d-b.p[i])<.01)))set.add(b.code)
 }
 for(let b of slots)$('slot'+b.code).setAttribute('aria-pressed',set.has(b.code))
 msg.textContent=pid===4?set.size+' / 4 marked':count('X')+' / 4 corners  ·  '+count('T')+' / 4 sides'
 if(a!=='generate')return
 if(set.size!==(pid===4?4:8)){msg.textContent+='  ·  Mark the remaining tiles first.';return}
 let parts=plan.solve(set)
 if(!parts?.length){msg.textContent=parts?'Already solved. Try a different pattern.':'No route found. Check the sides and try a different grip.';return}
 data.mine??={}
 let k=pid+':4:0'
 installPlan(pid,data.mine[pid]={parts,finish})
 delete data.done[k];delete data.pb[k];delete data.times[k];choose(k)
}
function installPlan(n,{parts,finish}){
 let pos=0,phases=parts.map(a=>{
 let start=pos;pos+=split(a).length
 return [start,finish?(a.includes(' ')?(a.includes('2R')?'Exchange individual tiles':'Insert and restore'):'Align the working faces')+' · '+prettyWorkshop(a):'Build the top center · '+pos+' / '+parts.length]
 })
 let item=barCase(finish?'Your last two centers':'Your first center',parts.join(' '),'Keep the grip you entered. Follow the moves directly on your cube. '+(finish?'White and green stand for your top and front colors.':'Only the white center pieces match your pattern. Other pieces are illustrative.')+' This is one computed solution.','Pause before each wide turn and predict which pieces will join. Try to find a bar you can finish with fewer regrips.',phases,finish)
 catalog[n].routes[4]={name:'My center',desc:'Latest custom pattern',lessons:[item]}
 all[n+':4:0']={...item,pid:n,tag:'My center'}
}
function prettyWorkshop(a){return a.replaceAll("'","′")}

// The question above the cube, with a wee picture of each case
function casePanel(){
 const B=bitNow(),cs=B?lesson.cases.filter(c=>c.bit===B.id):lesson.cases
 if(B&&cs.length<2){$('coachBar').innerHTML=bitTabs();return}
 $('coachBar').innerHTML=bitTabs()+'<section class="yellowChoice"><strong>'+(B?B.ask:lesson.ask)+'</strong><div class="yoptions cube3">'+cs.map(c=>'<button data-act="case:'+c.id+'" aria-pressed="'+(c.id===lesson.shape)+'"><canvas id="case'+c.id+'" width="'+(B?330:150)+'" height="'+(B?330:150)+'"></canvas><span>'+c.name+'</span></button>').join('')+'</div>'+(lesson.note?'<p class="caseNote">'+lesson.note+'</p>':'')+(pid==='sq'&&lesson.name==='Cube Shape'?'<div class="wrow">'+btn('fs','Search','None of these? Find my shape','on')+'</div>':'')+'</section>'
 for(const c of cs){
  const x=caseOf(all[keyNow],c.id),f=[start(pid,x.alg,x.end)];f.push(start(pid,'',x.end));guideFocus(pid,x,f)
  const pic=c.lined?apply(pid,f[0],c.parts[0][0]):f[0] // show it lined up if that's what the name is about
  render($('case'+c.id),pid,pic,...(lesson.under?[-.5,.6]:x.view||viewDefault(pid)),colorsOf(x),true,true)
 }
}

// A top view, front edge at the bottom. The letters describe positions, not moves.
function yellowDiagram(pattern){
 return '<span class="ygrid" aria-hidden="true">'+[...'_B_LCR_F_'].map(k=>'<i class="'+(k==='C'||pattern.includes(k)?'lit':k==='_'?'skip':'')+'"></i>').join('')+'</span>'
}
function yellowCase(base,shape='line',angle=0){
 const ell=shape==='el',dotCase=shape==='dot'
 const prep=ell?['','y','y2',"y'"][angle]:shape==='line'&&angle?'y':''
 const pattern=ell?['BL','FL','FR','BR'][angle]:dotCase?'':angle?'BF':'LR'
 let seq=[],stops=[],phases=[]
 function chunk(a,text){
  if(seq.length)stops.push(seq.length)
  phases.push([seq.length,text]);seq.push(...split(a))
 }
 if(prep)chunk(prep,ell?'Turn the whole cube until the two yellow edges are at 9 and 12':'Turn the whole cube until the line runs from left to right')
 if(dotCase){
  chunk(line,'Dot → L · Start with any side facing you')
  chunk('y2','Turn the whole cube until the two yellow edges are at 9 and 12')
 }
 if(ell||dotCase)chunk(line,'L with the yellow edges at 9 and 12 o’clock → line')
 chunk(line,'Line held horizontally → yellow cross')
 let body=dotCase?'Only the center is yellow once you ignore the corners. Start on any side. After the first six moves you’ll see an L. Turn the whole cube round until it’s at the back and left.':ell?'Two yellow squares sit next to the center on adjacent sides. '+(prep?'Turn the whole cube to put them':'Hold them')+' at the back and left. One round makes a line. Repeat the same six moves to make the cross.':(prep?'Your line runs towards you. Turn the whole cube a quarter turn so it runs left to right.':'Two yellow edges are opposite each other. Hold the cube so they run left to right.')+' Do the six moves once to make the cross.'
 return {...base,shape,angle,pattern,stops,phases,body:base.stuck?base.body:body,alg:seq.join(' '),end:sune}
}
function yellowPanel(l){
 let cards=[['dot','Dot',''],['el','L shape','BL'],['line','Line','LR'],['cross','Cross','BFLR']]
 let active=l.shape
 return '<section class="yellowChoice"><strong>What do you see on top?</strong><p>Look straight down at the yellow side and ignore the corners, even the yellow ones. Tap the one that looks like yours.</p><div class="yoptions">'+cards.map(([k,title,pattern])=>'<button data-act="yellow:'+k+'" aria-pressed="'+(k===active)+'">'+yellowDiagram(k===active?l.pattern:pattern)+'<span>'+title+'</span></button>').join('')+'</div><div class="ytools"><span>Bottom of diagram = front</span>'+(active==='dot'?'':btn('yrotate','RotateCcw','Rotate diagram'))+'</div></section>'
}
function yellowDone(){
 modal('Already have a cross?','<div class="ydone">'+yellowDiagram('BFLR')+'</div><p>If all four squares touching the yellow center are yellow on top, you’re done here. The corners can be any color. The side stickers don’t have to match their centers yet.</p>'+opt('next','Continue to '+method.lessons[step+1].name,'Skip the yellow cross moves')+btn('close','','Check again'))
}
