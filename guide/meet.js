// a first page for every puzzle that doesn't have its own, showing what each kind of piece is.
// it finds the pieces itself, so all that's here is the words
{
 const big="Big cubes look scary but they're not. You make each center one color, pair up the edges, then solve it like a 3x3."
 const wide="<b>Rw</b> means turn two layers together. <b>3Rw</b> means three. <b>2R</b> means only the second layer in, on its own."
 const bigKinds=n=>[['corner','Corners','corner',"R U","Eight of them, three colors each. They're exactly the same as on a 3x3, so ignore them until the end."],['edge','Edge pieces','edge piece',"R U",'Each edge is split into '+(n-2)+". You have to put the matching ones back together, and then they act like one normal edge."],['center','Center pieces','center piece',"Rw U",'Each side has '+(n-2)*(n-2)+' of them.'+(n%2?' The one right in the middle never moves, so it tells you what color that side is.':" None of them are fixed, so you decide where each color goes.")]]
 const pages={
 2:{n:'Meet the 2x2',body:["The smallest one. It's only got corners, so there's a lot less to look at.","<b>R</b>, <b>U</b> and <b>F</b> mean turn the right, the top or the front clockwise, as if you're looking straight at it. An apostrophe means counter clockwise, and 2 means turn it twice."],tip:"You never really need to turn the left, back or bottom on a 2x2, because turning the other side does the same thing.",kinds:[['corner','Corners','corner',"R U R' U'",'Eight corners, three colors each. That\'s the whole puzzle.']]},
 4:{n:'Meet the 4x4',body:[big,wide,"There are two things that can go wrong here that can't happen on a 3x3, called parity. It's not your fault, and there's a page for each of them."],tip:"If you can solve a 3x3 you're already most of the way there.",kinds:bigKinds(4)},
 5:{n:'Meet the 5x5',body:[big,wide,"In some ways it's easier than a 4x4, because the middle piece of every center is fixed and so is the middle of every edge."],tip:"Match everything to the middle pieces and you can't go wrong.",kinds:bigKinds(5)},
 6:{n:'Meet the 6x6',body:[big,wide,"It's a 4x4 with an extra layer in. Everything's the same, there's just more of it."],tip:"Get comfortable with a 4x4 first and this will make a lot more sense.",kinds:bigKinds(6)},
 7:{n:'Meet the 7x7',body:[big,wide,"It takes a while, so put something on in the background. There's nothing here you haven't seen on a 5x5."],tip:"Don't rush. Looking for pieces takes a lot longer than turning.",kinds:bigKinds(7)},
 megaminx:{n:'Meet the Megaminx',body:["Twelve sides instead of six, but it's really just a big 3x3. The pieces work exactly the same way.","Each turn is a fifth of the way round, not a quarter. So turning twice clockwise isn't the same as twice counter clockwise. <b>U2</b> and <b>U2'</b> are different.","You solve it from the bottom up: star, corners, edges, then work your way up to the last side."],tip:"Some of the colors look nearly the same, like the two greens or cream and yellow. Good light helps.",kinds:[['corner','Corners','corner',"R U R' U'",'Twenty of them, with three colors each.'],['edge','Edges','edge',"R U R' U'",'Thirty of them, with two colors each.'],['center','Centers','center',"R U",'One in the middle of each side. They never move, so they tell you what color each side is.']]},
 pyraminx:{n:'Meet the Pyraminx',body:["One of the easiest puzzles to learn, and really quick once you've got it.","There are only six pieces you actually have to think about. The rest just spin on the spot.","Big letters like <b>R</b> turn two layers. Small ones like <b>r</b> turn only the tip."],tip:"Every turn is a third of the way round, so doing it three times gets you back to where you were.",kinds:[['tip','Tips','tip',"u r'","The four points. They spin on the spot and do nothing else."],['center','Centers','center',"R L'","The ones next to the tips, with three colors. They only spin as well."],['edge','Edges','edge',"R L' U","The six in between, with two colors. These are the only ones that move around, so this is the real puzzle."]]},
 skewb:{n:'Meet the Skewb',body:["It's a cube but it turns round its corners, so half of it moves every time. It feels wrong at first and then it's great fun.","There are hardly any moves to learn. One four move algorithm does almost the whole thing.",{alg:"R' B R B'"}],tip:"Watch the demo slowly the first time. The letters don't mean the same as on a normal cube.",kinds:[['corner','Corners','corner',"R B'","Eight of them. They twist and move, and they get solved first."],['center','Centers','center',"R B'","The big squares. They do move on this one, and you do them last."]]},
 }
 const kindOf=(id,b,size)=>+id?(size===1?'center':size===2?'edge':'corner'):id==='pyraminx'?(b.t==='CORNERS2'?'tip':b.t==='CORNERS'?'center':'edge'):size===1?'center':size===2?'edge':'corner'
 for(const id in pages){
  const p=pages[id],pid=catalog[id].id,m=model(pid),groups=new Map()
  m.forEach((b,i)=>{const k=+id?b.p.map(x=>Math.round(Math.max(1-id,Math.min(id-1,x*id)))).join():b.t+b.k;groups.has(k)?groups.get(k).push(i):groups.set(k,[i])})
  const cam=viewFor(pid)
  const cases=p.kinds.map(([kind,name,word,alg,note])=>{
   const ps=[...groups.values()].filter(g=>kindOf(id,m[g[0]],g.length)===kind),glow=ps.flat()
   // put the word on whichever one is most in the open
   const best=glow.reduce((a,i)=>facing(m[i].n,cam)>facing(m[a].n,cam)+.001?i:a,glow[0])
   return {id:kind,name,setup:'',parts:[[alg,'Watch where the lit up ones go.',{glow,anchor:[],labels:{[best]:word}}]],note}
  })
  const r=catalog[id].routes[0],rest=r.lessons
  addGuide(pid,0,[{n:p.n,ask:'What do you want to look at?',body:p.body,tip:p.tip,stuck:null,end:'',cases}],+id===2?{green:true}:{white:+id>3})
  r.lessons=[...r.lessons,...rest]
 }
}
