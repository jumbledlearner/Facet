// F2L in groups, and the advanced ones where a piece is stuck in another slot.
// every alg here has been checked: they're all different cases, and none of them touch the cross or the slots you've finished
const caseGroups={f2l:[
 ['Basic inserts',[1,2,3,4],'Three or four moves and it’s in. Every other case ends up as one of these.'],
 ['Both on top, apart',[7,10,12,16,17,18,24,29,34,35],'The corner and edge are on top, but not touching. Bring them together the right way round, then put them in.'],
 ['Both on top, touching',[19,20,21,23,25,26,30,31,32,33],'They’re next to each other, but they don’t match yet. Split them up first.'],
 ['Corner in, edge on top',[5,8,9,11,14,28],'The corner’s in its slot already. Look at where its white is, then find the edge.'],
 ['Edge in, corner on top',[6,13,15,22,27,36],'The edge is in its slot already. Check whether it’s the right way round.'],
 ['Both in, wrong way round',[37,38,39,40,41],'Both of them are in the slot, but at least one’s the wrong way round.'],
]}
// [which piece is stuck, the slot it's in, the alg, which way its sticker's facing: white for a corner, the front color for an edge]
const stuckF2l=[
 ["corner","FL","F U F' U2 F' U' F","down"],
 ["corner","FL","L' U L R U' R'","down"],
 ["corner","FL","F U2 F2 U F","front"],
 ["corner","FL","L' U L U' R U R'","front"],
 ["corner","FL","L' U' L F' U' F","left"],
 ["corner","FL","F U' F' R U' R'","left"],
 ["corner","BR","F R F' R' F R' F'","down"],
 ["corner","BR","R' U R U' R U2 R'","down"],
 ["corner","BR","R' U2 R U' F' U' F","right"],
 ["corner","BR","R' U2 R2 U' R'","right"],
 ["corner","BR","R' U R F' U F","back"],
 ["corner","BR","R' U R U R U R'","back"],
 ["corner","BL","L U2 L' F' U' F","down"],
 ["corner","BL","R D' R' U R D U R'","down"],
 ["corner","BL","L U L' F' U F","left"],
 ["corner","BL","L U2 L' R U R'","left"],
 ["corner","BL","L U' L' U2 F' U' F","back"],
 ["corner","BL","L U' L' R U2 R'","back"],
 ["edge","FL","F U' F2 U F","up"],
 ["edge","FL","F U F2 U' F","front"],
 ["edge","FL","L' U L R U R'","back"],
 ["edge","FL","R U R2 D' F' D R","up"],
 ["edge","FL","L' F' U' F L","front"],
 ["edge","FL","F U2 F' R U R'","right"],
 ["edge","BR","R' U R2 U R' F' U' F","up"],
 ["edge","BR","R' U2 R F' U' F","front"],
 ["edge","BR","F' U R' U R F","back"],
 ["edge","BR","R' U R2 U' R'","up"],
 ["edge","BR","R2 U R U' R' U R'","back"],
 ["edge","BR","R' U' R2 U R'","right"],
 ["edge","BL","F' L U' L' F","up"],
 ["edge","BL","L F' U' F L'","front"],
 ["edge","BL","F' U L U' L' F","right"],
 ["edge","BL","R' U L U' L' R2 U' R'","up"],
 ["edge","BL","L U' L' R U' R'","left"],
 ["edge","BL","L U L' R U R'","back"]
]
const slotSay={FL:'front left',BR:'back right',BL:'back left'},slotOut={FL:"L' U' L",BR:"R' U' R",BL:"L U' L'"}
sets.xf2l=stuckF2l.map(x=>x[2])
caseGroups.xf2l=['corner','edge'].flatMap(w=>['FL','BR','BL'].map(k=>[(w==='corner'?'Corner':'Edge')+' stuck '+slotSay[k],stuckF2l.flatMap((x,i)=>x[0]===w&&x[1]===k?[i+1]:[]),'Only for when the '+slotSay[k]+' slot’s still empty. It gets opened up on the way.']))
const stuckSay=([w,k,,f])=>w==='corner'?'The corner you need is stuck in the <b>'+slotSay[k]+'</b> slot, with its white facing '+(f==='down'?'down':f==='front'?'the front':'the '+f)+'. Its edge is on top.':'The edge you need is stuck in the <b>'+slotSay[k]+'</b> slot, and its corner is on top.'
// the page that explains it. it's at the end of CFOP, so nobody's ticks move
{
 const spot=b=>b.p.map(x=>Math.round(x*1.4)).join(),h=model(3),by={}
 h.forEach((b,i)=>(by[spot(b)]??=[]).push(i))
 const piece=n=>Object.values(by).find(ix=>ix.map(i=>h[i].c).sort().join('')===[...n].sort().join('')),glow=[...piece('DFR'),...piece('FR')],anchor=h.map((b,i)=>i).filter(i=>h[i].t==='center'&&'FR'.includes(h[i].c))
 const top="R U R' U R U2 R'",one=(id,name,k,note,...parts)=>({id,name,note,setup:slotOut[k]+' '+top+' '+inverse(parts.map(p=>p[0]).join(' ')),parts:parts.map(([m,t])=>[m,t,{glow,anchor}])})
 const L=l('Pieces in the wrong slot','',[
  "Sometimes the corner or the edge you need is stuck in a slot you haven't done yet.","You could bring it out, find it again and start over. But if you <b>open that slot the right way</b>, the piece comes out just where you want it, and you save three or four moves.","It only works while the other slot's still empty, so look for it on your first and second pairs.","All 36 of them are in Cases. Don't learn them as a list. Learn these four, and you'll see the same idea in the rest."],
  "Look at where the piece lands when you open the slot. If it lands next to its partner, you've picked the right way.",'',{title:'Advanced F2L: Pieces in the Wrong Slot',done:'The pair’s in.',grip:'Yellow up, blue in front, red on the right.',ask:'Which piece is stuck, and where?',stuck:[["Can I do this if the other slot's finished?","No, it would take that pair apart. Use a normal case instead."]],
  cases:[
   one('cornerLeft','Corner, front left','FL','The corner’s in the slot beside the one you’re filling.',["L' U L",'Open the front left with your left hand, and the corner comes up on top.'],["U' R U R'",'Now it’s one of the easy ones. Turn the top and put them in together.']),
   one('cornerBack','Corner, back right','BR','The corner’s in the slot behind the one you’re filling.',["R' U R",'Open the back right. The corner comes up on top.'],["F' U F",'And it’s one of the easy ones again. In they go.']),
   one('edgeLeft','Edge, front left','FL','The edge is in the slot beside the one you’re filling.',["L' U L",'Same opening as before. This time it’s the edge that comes out.'],["R U R'",'They’re already lined up, so put them straight in.']),
   one('edgeBack','Edge, back left','BL','The edge is in the slot across from the one you’re filling.',["L U' L'",'Open the back left with your left hand.'],["R U' R'",'Straight in. That’s six moves for the whole pair.']),
  ]})
 L.n=L.name;catalog[3].routes[1].lessons.push(L)
 stages[3]['Pieces in the wrong slot']=["Next we're putting a pair in when one of its pieces is <b>stuck in another slot</b>.","You could take it out and look for it again, but opening that slot the right way saves three or four moves.",["The pair's in at the front right. The other slot's still empty.",'corner +D +F +R|edge +F +R'],"Find the corner and the edge. One's on top, and the other's stuck in a slot you haven't done yet. Which one's stuck?",0,"Do the corner and the edge both match the sides they're on?","If the pair didn't line up, turn the top until your cube looks like the picture before you start."]
}
