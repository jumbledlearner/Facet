// 3x3 Beginner, one bit at a time. beginner3.js has the full page and the examples, this is the same thing split into small parts.
// every part: n = title, t = the words, m = the moves (none if you're only looking), ok = what it says when you've done it, note = the green bit
// round = the same four moves again and again, so it stops after each go. again = what it asks between goes
// show = things to look at before any moves. each one: t = the words under the cube, lit = what lights up, soft = what lights up a bit, tag = [what, words] stuck on the cube,
//        cam = where you're looking from, state = a different cube (from solved) to show what you're aiming for
// never show a solved cube, except at the very end of the last step. nobody has got one yet
// how to point at a piece: '=FR' the edge with those colors · '@FR' whatever's in that spot · 'edge top !U' every edge in the top layer with no yellow · '/F' on the end = only that color of it, '/up' = only the bit facing up
// colors go by letters: U yellow, D white, F green, B blue, R orange, L red
const steps3={},first3={},goals3={},checks3={},pickCam={}
let yellowParts
{
const righty="R U R' U'",lefty="L' U' L U",FRUF="F R U R' U' F'",EDGE="R U R' U R U2 R' U",TWIST="U R U' L' U R' U' L"
const front=[-.6,.49],under=[-.6,-.62],back=[-2.15,.49],left=[.6,.49],down=[-.3,1.1]
// what each step looks like when it's done
const GOAL={
 daisy:"L' F D' R2 B' F U R U2 F",
 cross:"R U R' F' U2 F L U L' B' U' B R U2 R'",
 corners:"U R U' R' U' F' U F U' L' U L U F U' F' U R U R' U R U2 R'",
 middle:"R U R' U R U2 R' F R U R' U' F' U",
 yellow:"R U R' U R U2 R'",
 sides:TWIST,
 home:"R' D' R D R' D' R D U R' D' R D R' D' R D R' D' R D R' D' R D U'",
}

// the first pictures on each page, the last ones, and where to look from when you're choosing
const around=[-.6,.1],behind=[2.55,.1],row='corner bot|edge bot',two='edge mid|edge bot|corner bot|=F|=R|=B|=L'
goals3[1]=[{t:"This is what we're making. Don't worry about the rest of the cube, it can do whatever it wants.",state:GOAL.daisy,lit:'edge +D/D|=U',cam:[-.4,.8]}]
goals3[2]=[{t:"A white cross. It's on the bottom, so you have to look underneath.",state:GOAL.cross,lit:'edge +D|=D',cam:under},{t:'And from the side, every one of them matches its center.',state:GOAL.cross,lit:'edge +D|=F|=R',cam:around}]
goals3[3]=[{t:'The whole white side is done. This is it from underneath.',state:GOAL.corners,lit:row+'|=D',cam:under},{t:'And the bottom row matches the centers all the way round.',state:GOAL.corners,lit:row+'|=F|=R',cam:around}]
goals3[4]=[{t:"Two whole layers done. After this there's only the top left.",state:GOAL.middle,lit:two,cam:front}]
goals3[6]=[{t:'Every yellow edge matches the center under it.',state:GOAL.sides,lit:'edge +U|=F|=R',cam:front},{t:'The corners still look a mess. They can wait.',state:GOAL.sides,lit:'edge +U|=U',cam:[-.4,.8]}]
goals3[7]=[{t:"It looks wrong, but every corner's in the right place.",state:GOAL.home,lit:'corner top',cam:front}]
goals3[8]=[{t:'A finished cube. Yours is about to look like this.',at:-1,plain:true,cam:front}]
checks3[1]=[{t:'Four white petals round the yellow. That’s a daisy.',at:-1,lit:'edge +D/D|=U',cam:[-.4,.8]}]
checks3[2]=[{t:'White cross on the bottom.',at:-1,lit:'edge +D|=D',cam:under},{t:'Green matches green, orange matches orange.',at:-1,lit:'=DF|=DR|=F|=R',cam:around},{t:'And the other two, round the back.',at:-1,lit:'=DB|=DL|=B|=L',cam:behind}]
checks3[3]=[{t:'All white underneath.',state:GOAL.corners,lit:row+'|=D',cam:under},{t:'And the bottom row matches the centers.',state:GOAL.corners,lit:row+'|=F|=R',cam:around}]
checks3[4]=[{t:'When all four are in, it looks like this.',state:GOAL.middle,lit:two,cam:front},{t:'Check round the back as well.',state:GOAL.middle,lit:two,cam:[2.55,.4]}]
checks3[6]=[{t:'These two match.',at:-1,lit:'=UF|=UR|=UB|=UL|center',cam:front},{t:'And these two, round the back.',at:-1,lit:'=UF|=UR|=UB|=UL|center',cam:[2.55,.49]}]
checks3[7]=[{t:'Check all three colors on each one.',at:-1,lit:'corner top|center',cam:front},{t:'And round the back.',at:-1,lit:'corner top|center',cam:[2.55,.49]}]
checks3[8]=[{t:'You did that.',at:-1,plain:true,cam:front}]
Object.assign(pickCam,{'1under':under,'3right':[-2.15,.55],'3front':[.6,.55],'3top':[2.55,.6]})

// ---------- 1: before you start ----------
steps3[0]=()=>[
 {case:'centers',n:'Hold it like this',t:"Never touched one of these before? Perfect, neither had anybody else at one point. Find the yellow square that's right in the middle of a side and put it on top. Now turn the whole cube until the green middle one is facing you.",
  note:"Yours is probably a complete mess. So's mine, so you're in good company.",
  show:[{t:"It might be hiding. Turn the whole cube about until you find yellow.",lit:'=U',cam:[-2.6,-.35]},{t:'Yellow goes on top.',lit:'=U',tag:[['=U','yellow on top']],cam:front},{t:'And green faces you. This is how you hold it nearly the whole way through.',lit:'=U|=F',tag:[['=U','yellow on top'],['=F','green facing you']]}]},
 {case:'centers',n:'Centers',t:"The one in the middle of each side. Turn whatever you like, they never go anywhere. So the center tells you what color that side's going to be.",
  note:"Yellow's always across from white, green from blue, and red from orange.",m:"R U F R' D L2",lit:'center',tag:[['=F','center']],ok:"See? They spin on the spot, and that's all they do.",
  show:[{t:'There are six of these, one on every side.',lit:'center',tag:[['=F','center']]}]},
 {case:'edges',n:'Edges',t:"An edge sits in between two corners. It's one piece with two colors on it, and there are twelve of them.",m:"R U R' U' F2",lit:'edge',ok:'An edge only ever goes where another edge was.',
  show:[{t:"This is one piece. It's got two colors because it goes round the edge of the cube.",lit:'@FR',tag:[['@FR/front','one edge']]},{t:"And here's all of them.",lit:'edge'}]},
 {case:'corners',n:'Corners',t:"Corners are the pointy bits. One piece, three colors, and there are eight of them.",m:"R U R' U' F2",lit:'corner',ok:'Corners only ever swap with other corners.',
  show:[{t:'One piece again, but this one has three colors.',lit:'@UFR',tag:[['@UFR/up','one corner']]},{t:"Two colors, it's an edge. Three colors, it's a corner. That's all you need to remember.",lit:'corner'}]},
 {case:'letters',n:'Cube Notation: What the letters mean',t:"Throughout this guide we are going to be twisting a lot of pieces, and using something we call algs or algorithms. To preform and memorize these we use notation so that we know what turns to make by using single letters to name each face of the cube For example  U (Up), D (Down), R (Right), L (Left), F (Front), and B (Back)</p><p>We turn them clockwise by default so R means turn the right side clockwise.</p><p>An apostrophe (') means we turn it ANTI clockwise. Try it out on the diagram <span class='whereWide'>to the left</span><span class='whereMid'>above</span><span class='wherePhone'>below</span>, or go to the <button class='inLink' data-act='playground'>Playground</button></p><p>A <b>2</b> means do it twice.",
  note:"Tap them and watch. Don't worry about memorizing them, that's what I'm here for."},
]

// ---------- 2: the daisy ----------
{
const find=()=>({n:'Find a white edge',t:"You're looking for a piece with white and <b>one</b> other color. If it's got three colors it's a corner, so leave it alone.",
 show:[{t:'The yellow center is the middle of the daisy.',lit:'=U',tag:[['=U','middle of the daisy']]},{t:'The petals go in these four spots.',lit:'edge top',soft:'=U'},{t:"These three are petals already. White on top, right next to the yellow.",lit:'edge top +D/up',soft:'=U'},{t:"This one isn't, so this is the one we want.",lit:'@T',cam:'T'}]})
const at=(p,s,cam=front)=>{p.show=p.show.map(x=>x.lit==='@T'?{...x,lit:s,cam}:x);return p}
steps3[1]={
 side:()=>[at(find(),'@FR'),
  {n:"Which way's the white facing?",t:"This one's in the middle layer and the white's looking right at you. That's the easy one.",show:[{t:'Here it is.',lit:'@FR',tag:[['@FR/D','white, facing you']]},{t:"It's going up here, next to the yellow center.",lit:'@FR',soft:'@UR|=U',tag:[['@UR/up','going here']]}]},
  {n:'Bring it up',t:"It's touching the right side, so turn the right side up.",m:'R',lit:'@FR',soft:'=U',ok:"That's all four petals. What a beautiful daisy! Do any others you've got left the same way."}],
 under:()=>[at(find(),'@DF',under),
  {n:"Which way's the white facing?",t:"You can't see this one from the top, because the white's facing the floor. Tilt your cube back and have a look.",show:[{t:'There it is, hiding.',lit:'@DF',tag:[['@DF/D','white, facing the floor']],cam:under},{t:"It needs to come all the way up here.",lit:'@DF',soft:'@UF|=U',tag:[['@UF/up','going here']],cam:front}]},
  {n:'Turn it twice',t:"One turn only gets it halfway. So turn that side twice and it's right at the top.",m:'F2',lit:'@DF',soft:'=U',ok:"That's all four petals. What a beautiful daisy! Do any others you've got left the same way."}],
 way:()=>[at(find(),'@FR'),
  {n:"What's above it?",t:"Before you turn anything, look at the spot it's going to. If there's already a petal there you'll knock it out, and then you'll be annoyed.",show:[{t:'We want to bring this one up.',lit:'@FR',tag:[['@FR/D','new petal']]},{t:"But there's already one in the way.",lit:'@FR|@UR',tag:[['@UR/up','already a petal']]}]},
  {n:'Make some room',t:"Turn just the top until there's an empty spot there instead.",m:"U'",lit:'@UR',soft:'@FR',ok:"Now there's a gap."},
  {n:'Bring it up',t:"The coast's clear, so up it goes.",m:'R',lit:'@FR',soft:'=U',ok:"That's all four petals, and nobody got hurt."}],
 flip:()=>[at(find(),'@UF'),
  {n:"Which way's the white facing?",t:"This one's a wee bit sneaky. It's in the top layer, but the white's facing out to the side instead of up. So it's in the right place and it still isn't a petal.",show:[{t:"It's in a petal spot...",lit:'@UF'},{t:"...but white's facing you. We need it facing the ceiling.",lit:'@UF',tag:[['@UF/D','white, facing out']]}]},
  {n:'Move it to the middle',t:"Turn the side it's on once. Now it's in the middle layer, and that's the easy one.",m:'F',lit:'@UF',ok:"Now it's just like the easy one."},
  {n:'Make some room',t:"Check the spot above it. There's a petal there, so turn the top until there isn't.",m:"U'",lit:'@FR',soft:'@UR',ok:"Now there's a gap."},
  {n:'Bring it up',t:'And up it goes, the right way round this time.',m:'R',lit:'@FR',soft:'=U',ok:"That's your daisy. The sneaky ones just take a bit longer."}],
}
}

// ---------- 3: the white cross ----------
steps3[2]={
 all:()=>[
  {n:'Look at the side of a petal',t:"You've got four white petals round the yellow. Each one has another color on its side, and that tells you where it lives.",
   show:[{t:"Here are your petals.",lit:'edge +D',cam:front},{t:"This petal's other color is green.",lit:'=DF',tag:[['=DF/F','green']]}]},
  {n:'Does it match?',t:"Look straight down from that color to the center underneath. Green and green. It matches, so turn that side <b>twice</b> and the white goes all the way to the bottom.",m:'F2',lit:'=DF',soft:'=F',ok:"One down. White's underneath now, and green still matches.",show:[{t:"Same color, one above the other. That means it's ready.",lit:'=DF/F|=F',tag:[['=DF/F','petal'],['=F','center']]}]},
  {n:'Line up the next one',t:"The orange petal isn't above the orange center yet. Turn just the top until it is.",m:'U',lit:'=DR',soft:'=R',ok:'Orange on orange. Perfect.',note:'Yours might need a different turn, or none at all.',show:[{t:'The orange petal needs to go...',lit:'=DR',tag:[['=DR/D','this one']]},{t:'...above the orange center.',lit:'=DR|=R',tag:[['=R','orange center']]}]},
  {n:'Send it down',t:'They match, so turn that side twice.',m:'R2',lit:'=DR',soft:'=R',ok:'Two down, two to go.'},
  {n:'Look round the back',t:"The blue one's round the back. Have a look, it already matches. So turn the back twice.",m:'B2',lit:'=DB',soft:'=B',cam:back,ok:'Three down.',show:[{t:"We're looking from behind here. Blue petal, blue center.",lit:'=DB|=B',tag:[['=DB/B','petal'],['=B','center']],cam:back}]},
  {n:'The last petal',t:"Red's the only one left. Turn the top until it's above the red center.",m:'U',lit:'=DL',soft:'=L',cam:left,ok:'Red on red.'},
  {n:'Send it down',t:'Turn that side twice, and have a look at what you did.',m:'L2',lit:'=DL',soft:'=L',cam:left,ok:'All four are down.'}],
 wrong:()=>[
  {n:'Check the sides',t:"You've got a white cross, and that's great. But the colors on the sides have to match their centers too. If they don't, nothing after this will work, and you'll wonder what you did to deserve it.",show:[{t:'It looks right from underneath.',lit:'edge +D|=D',cam:under},{t:"But look at the sides. Orange on green, and green on orange.",lit:'=DR|=DF|=F|=R',tag:[['=DR/R','wrong side'],['=DF/F','wrong side']],cam:[-.6,.1]}]},
  {n:'Bring them back up',t:"No bother. Turn both of those sides twice, and they're petals again.",m:'F2 R2',lit:'=DR|=DF',ok:'Back to being petals.'},
  {n:'Line one up',t:"Now do it properly. Turn the top until orange is above the orange center.",m:"U'",lit:'=DR',soft:'=R',ok:'Orange on orange.'},
  {n:'Send it down',t:'Turn that side twice.',m:'R2',lit:'=DR',soft:'=R',ok:'One fixed.'},
  {n:'Line up the other one',t:'Turn the top until green is above the green center.',m:'U2',lit:'=DF',soft:'=F',ok:'Green on green.'},
  {n:'Send it down',t:'And turn that side twice.',m:'F2',lit:'=DF',soft:'=F',ok:'Now all four sides match. Sorted.'}],
 flipped:()=>[
  {n:'Spot the odd one',t:"Three of your edges are perfect, and one's in the right place but the wrong way round. The white's facing out instead of down.",show:[{t:'Underneath, one bit of the cross is missing.',lit:'=DF|=D',tag:[['=DF/F','should be white']],cam:under},{t:"The white's here instead.",lit:'=DF',tag:[['=DF/D','white, facing out']],cam:[-.6,.1]}]},
  {n:'Move it to the middle',t:'Turn the front once, backwards, to get it out of there.',m:"F'",lit:'=DF',ok:"Now it's in the middle layer."},
  {n:'Turn it into a petal',t:"Bring it up, turn the top to move it along, then put the right side back how it was. That last bit's important, because the orange edge lives there.",m:"R U R'",lit:'=DF',soft:'=DR',ok:"It's a petal again, and the orange one's back home."},
  {n:'Send it down',t:'It matches the green center already, so turn the front twice.',m:'F2',lit:'=DF',soft:'=F',ok:'Right place, right way round.'}],
}

// ---------- 4: white corners ----------
{
const find=cam=>({n:'Find a white corner',t:"Remember, corners are the pointy bits with three colors. Look in the <b>top layer</b> for one that has white on it.",
 show:[{t:'These are the four corners in the top layer.',lit:'corner top',cam:front},{t:"This one's got white on it, so we'll use this. Let's go round and see it properly.",lit:'=DFR',tag:[['=DFR/D','white']],cam}]})
const lives=cam=>({n:'Work out where it lives',t:"Ignore the white for a second and look at the other two colors. This one's green and orange. So it lives at the bottom, right between the green center and the orange center.",
 show:[{t:'Green and orange.',lit:'=DFR',tag:[['=DFR/F','green'],['=DFR/R','orange']],cam},{t:'So it belongs between these two centers.',lit:'=F|=R',tag:[['=F','green center'],['=R','orange center']],cam:front},{t:"Right here. There's something else in there just now, and that's fine.",lit:'@DFR',soft:'=F|=R',tag:[['@DFR/front','we want it here']]}]})
const park=m=>({n:'Park it above its spot',t:"Turn <b>just the top</b> until the corner's right above where it lives. Then hold the cube so it's at the top right of the side facing you.",m,lit:'=DFR',soft:'=F|=R',note:'Yours might need a different turn, or none at all.',ok:'Right above its spot. Now for the fun bit.'})
const go=(n,which,extra)=>({n:'Do a righty',t:"It's the <b>righty</b> you've just learned. Right side up, top to the left, right side down, top back."+extra,m:Array(n).fill(righty).join(' '),round:true,lit:'=DFR',soft:'=F|=R',again:"Look at the corner. It's not the right way round yet, so press Play and do it again.",ok:"It's in! White on the bottom and both sides match.",
 show:[{t:'White is '+which+'.',lit:'=DFR',tag:[['=DFR/D','white, '+which]]}]})
// the alg's the most important bit of this page, so it gets a part of its own before anything else
first3[3]={n:'Your first algorithm',t:"This is where we're going to introduce our first algorithm, which is really just a fancy word for a sequence of moves.</p><div class='algLine'><b>R U R′ U′</b><button class='watchAlg' data-act='watch:righty'>Show me the righty</button></div><p>This particular algorithm is called the Righty alg, or the one the community has affectionately come to know as the \"sexy move\"  It's recommended to repeat this series of moves until it becomes muscle memory, as you will be using it a lot.  I'd also recommend you do the same for it's mirror counterpart the lefty alg  (L' U' L U)  as you will be using these two algs a lot.</p><div class='algLine'><b>L′ U′ L U</b><button class='watchAlg' data-act='watch:lefty'>Show me the lefty</button></div><p>",
 show:[{t:'Press one of the buttons and watch it on the cube.',plain:true}]}
steps3[3]={
 right:()=>[find([-2.15,.55]),lives([-2.15,.55]),park('U'),go(1,'on the right',' White on the right only takes one go.')],
 front:()=>[find([.6,.55]),lives([.6,.55]),park("U'"),go(5,'facing you'," White facing you is the slow one, and it takes five. Look at the corner after each go. You're not doing it wrong, I promise.")],
 top:()=>[find([2.55,.6]),lives([2.55,.6]),park('U2'),go(3,'on top',' With white facing the ceiling it takes three.')],
 stuck:()=>[
  {n:"It's stuck downstairs",t:"This white corner's already in the bottom layer, but it's the wrong way round. You can't fix it from down there, so we need to get it out first.",show:[{t:"This is the culprit. The white should be facing the floor.",lit:'@DFR',tag:[['@DFR/D','white, wrong way']]},{t:"Hold it at the bottom right of the side facing you.",lit:'@DFR',soft:'=F|=R',tag:[['@DFR/front','bottom right']]}]},
  {n:'Kick it out',t:'Do one righty: right side up, top to the left, right side down, top back. That brings it up to the top.',m:righty,lit:'@DFR',ok:"It's out. Now it's just a normal corner above its spot."},
  {n:'Put it back in properly',t:'More righties, until it goes in the right way round. This one takes three.',m:Array(3).fill(righty).join(' '),round:true,lit:'=DFR',soft:'=F|=R',again:"Not yet. Press Play and do it again.",ok:"It's in, and it's the right way round this time."}],
}
}

// ---------- 5: the middle layer ----------
{
const side=(r)=>{
 const E=r?'=FR':'=FL',C=r?'=R':'=L',c=r?'R':'L',col=r?'orange':'red',hand=r?'right':'left',other=r?'left':'right',cam=r?front:left
 return [
 {n:'Find an edge with no yellow',t:"Look at the edges in the top layer, not the corners. Most of them have yellow on them somewhere. You want one that <b>doesn't</b>.",
  show:[{t:'These are the edges in the top layer. Check both colors on each one.',lit:'edge top',cam:front},{t:"This one's green and "+col+". No yellow, so it belongs in the middle.",lit:E,cam:r?[-2.15,.55]:front}]},
 {n:'Line it up',t:"Turn just the top until the color on the side matches the center below it. You'll see an upside down T.",m:r?'U2':'U',lit:E,soft:'=F',cam:front,note:'Yours might need a different turn, or none at all.',ok:'There it is, the upside down T.',
  show:[{t:"The green on its side needs to be above the green center.",lit:E+'|=F',tag:[['=F','green center']],cam:front}]},
 {n:'Which way does it go?',t:"Now look at the color on <b>top</b> of that edge. It's "+col+", and the "+col+" center's on your "+hand+". So that's where it lives.",cam,
  show:[{t:'The color on top is '+col+'.',lit:E,tag:[[E+'/'+c,col]],cam},{t:"And there's the "+col+" center, on your "+hand+'.',lit:E+'|'+C,tag:[[C,col+' center']]},{t:"So this is where we want it, in between green and "+col+'.',lit:E+'|@F'+c,soft:'=F|'+C,tag:[['@F'+c+'/front','we want it here']]}]},
 {n:'Turn it away',t:"We want the edge to go in that gap on your "+hand+". But for now, turn the top so it moves in the <b>opposite direction</b>, away from where it belongs. It feels backwards, but trust me.",m:r?'U':"U'",lit:E+'|@F'+c,soft:'=F|'+C,tag:[['@F'+c+'/front','we want it here']],cam,ok:"I know, it's going the wrong way. It's meant to. You'll see why in a minute."},
 {n:'Do a '+(r?'righty':'lefty'),t:r?"You know this one. Right side up, top to the left, right side down, top back. A white corner's going to pop out. Let it.":"A lefty's just a righty in the mirror. Left side up, top to the right, left side down, top back. A white corner's going to pop out. Let it.",m:r?righty:lefty,lit:E,soft:'=DF'+c,cam,ok:"The corner's out. In a minute it's going back in, and it's taking the edge with it."},
 {n:'Turn the whole cube',t:"Not a side this time, the <b>whole thing</b>, in your hands. Turn it until "+col+" is facing you. Yellow stays on top.",m:r?'y':"y'",lit:C,soft:'=U',cam,note:'On the buttons this one is called y.',ok:col[0].toUpperCase()+col.slice(1)+" is facing you now, and yellow's still on top."},
 {n:'Do a '+(r?'lefty':'righty'),t:(r?"A lefty's just a righty in the mirror. Left side up, top to the right, left side down, top back.":"Right side up, top to the left, right side down, top back.")+" The corner and the edge go in as a pair.",m:r?lefty:righty,lit:E,soft:'=DF'+c,cam:r?left:front,ok:"They're both in, and your white side's back together. Do the rest of yours the same way."}]}
steps3[4]={
 right:()=>side(true),left:()=>side(false),
 stuck:()=>[
  {n:'Every edge has yellow on it',t:"Nothing on top to put in, and the middle isn't finished. That only means one thing: the edge you need is already in the middle, in the wrong spot or the wrong way round.",show:[{t:'All four of these have yellow on them, so none of them go in the middle.',lit:'edge top'},{t:"So the problem's down here. This one doesn't match its centers.",lit:'@FR',soft:'=F|=R',tag:[['@FR/front','wrong way round']]}]},
  {n:'Kick it out',t:"Hold it at the front right, then do what you'd do to put an edge in on the right. That puts a yellow one in there and yours comes out on top. Turn the top away, righty, turn the whole cube, lefty.",m:"U "+righty+" y "+lefty,lit:'@FR',ok:"It's on top now, where you can do something about it."},
  {n:'Turn the whole cube back',t:"This one's green and orange, with orange on top. So turn the whole cube until green's facing you again.",m:"y'",lit:'=FR',soft:'=F',ok:'Green is facing you again.'},
  {n:'Line it up',t:"Now it's just like any other edge. Turn the top until you see the upside down T.",m:'U',lit:'=FR',soft:'=F|=R',ok:"There's your T."},
  {n:'Put it in properly',t:'It belongs on the right again, so do the same thing. Turn the top away, righty, turn the whole cube, lefty.',m:"U "+righty+" y "+lefty,lit:'=FR',soft:'=F|=R',ok:'Right spot, right way round.'}],
}
}

// ---------- 6: the yellow cross. it depends on which way round you're holding it, so it's worked out from the lesson ----------
// these words were written by hand. both yellow cross pages (Beginner and CFOP) use them
yellowParts=S=>{
 const s=lesson.shape,all=split(lesson.alg),six='</p><p class="six"><b>'+FRUF.replaceAll("'","′")+'</b>',edges={lit:'edge top/up:U|=U',cam:down},moves={m:FRUF,lit:'edge top',soft:'=U',cam:[-.45,.8]}
 const turnL=m=>({n:'Hold the L like this',t:"Keeping yellow on top, turn the <b>entire cube</b> until the two yellow edges are at the 9 o'clock and 12 o'clock positions.",m,...edges,ok:"9 o'clock and 12 o'clock. Lovely."})
 const turnLine=m=>({n:'Hold the line like this',t:'Keeping yellow on top, turn the <b>entire cube</b> until the line runs from left to right, like a minus sign.',m,...edges,ok:'Left to right. Perfect.'})
 const first=/^y/.test(all[0])?all[0]:'',clock=[{t:"9 o'clock and 12 o'clock.",...edges,tag:[['@UL/up','9'],['@UB/up','12']]}]
 const L={...moves,n:"If you've got an L shape",t:'Now perform the following six moves.'+six,ok:"You should now have a yellow line. We're getting somewhere.",show:clock}
 const LINE={...moves,n:"If you've got a line",t:(s==='line'?'Now perform the following six moves.':"It's running from left to right already, so stay as you are. The same six moves, one last time.")+six,ok:'You should now have a yellow cross!',show:[{t:'Left to right, like a minus sign.',...edges}]}
 const how=s==='dot'?[{...moves,n:"If you've got a dot",t:"No yellow edges at all? That's fine. It doesn't matter which side is facing you. Perform the following six moves."+six,ok:"You should now have an L shape. That's progress."},turnL(all[6]),L,LINE]
  :s==='el'?[...(first?[turnL(first)]:[]),L,LINE]:[...(first?[turnLine(first)]:[]),LINE]
 return [
  {tag2:'Where we’re heading',n:'The yellow cross',t:paras(S[0],'Our goal is to get all four yellow <b>edge</b> pieces facing upwards, forming a cross around the yellow center.',S[1]),
   show:[{t:'This is what we’re aiming for.',state:GOAL.yellow,lit:'edge top/up|=U',cam:down},{t:"Don't worry about the corners or whether the colors on the sides match just yet. We'll deal with those later.",state:GOAL.yellow,lit:'edge top/up|=U',cam:[-.45,.7]}]},
  {tag2:'What you’ve got now',n:'Which one’s yours?',t:S[3],pick:true,show:[{t:s==='dot'?'This one’s a dot. No yellow edges facing up.':s==='el'?'This one’s an L. Two yellow edges, next to each other.':'This one’s a line. Two yellow edges, across from each other.',...edges}]},
  ...how,checkPart(S,[{t:'All four edges are yellow on top. There’s your cross.',at:-1,...edges}])]
}

// ---------- 7: matching the yellow cross ----------
{
const look={n:'Look at the sides again',t:"Look at the color on the side of each yellow edge, then at the center right below it. Are they the same?",
 show:[{t:'These are the bits to look at on yours.',lit:'edge +U',soft:'=F|=R'}]}
const alg="Right up, top left, right down, top left, right up, top <b>twice</b>, right down, top left. It's a mouthful, so go one move at a time."
steps3[6]={
 two:()=>[look,
  {n:'Find two that match',t:"Turn the top slowly and watch the sides. There's always a spot where at least two of them match.",m:"U'",lit:'edge +U',soft:'=F|=R',ok:'Two of them match now. Can you see which?'},
  {n:'Hold them in the right spot',t:"Here the two that match are next to each other. Hold the cube so one's at the <b>back</b> and one's on the <b>right</b>. They're there already in this one.",show:[{t:'This one matches, on the right.',lit:'=UR|=R',tag:[['=UR/R','matches']],cam:front},{t:"And this one matches, round the back.",lit:'=UR|=R|=UB|=B',tag:[['=UB/B','matches']],cam:back},{t:"The other two are the ones we're going to swap.",lit:'=UF|=UL',cam:[0,.75]}]},
  {n:'Swap the other two',t:alg,m:EDGE,lit:'=UF|=UL',soft:'=UR|=UB',cam:[-.3,.7],ok:'All four match. Every edge on your cube is done!'}],
 opposite:()=>[look,
  {n:'Two that are across from each other',t:"Turn the top and see which two match. Here it's the front one and the back one. Keep them there.",show:[{t:'This one matches, at the front.',lit:'=UF|=F',tag:[['=UF/F','matches']],cam:front},{t:'And this one, right across from it.',lit:'=UF|=UB|=B',tag:[['=UB/B','matches']],cam:back}]},
  {n:'Do it once',t:"This won't fix it. It turns it into the kind we <b>can</b> fix. "+alg,m:EDGE,lit:'edge +U',cam:[-.3,.7],ok:"Not there yet, but that's what we wanted."},
  {n:'Find two that match again',t:"Turn the top until two match. This time they'll be next to each other.",m:"U'",lit:'edge +U',cam:[-.3,.7],ok:'Two next to each other.'},
  {n:'Turn the whole cube',t:"Hold it so the two that match are at the back and on the right. That means turning the <b>whole cube</b>, not just the top.",m:"y'",lit:'edge +U',cam:[-.3,.7],ok:'Back and right, just where we want them.'},
  {n:'Do it one more time',t:'Same eight moves. '+alg,m:EDGE,lit:'edge +U',cam:[-.3,.7],ok:'All four match. Every edge on your cube is done!'}],
}
}

// ---------- 8: positioning the yellow corners ----------
{
const alg="Top left, right up, top right, left up, top left, right down, top right, left down. Your hands take turns.",three='corner top',cam=[-.45,.7]
const look={n:"What does home look like?",t:"Before you check yours, here's one that's right. It's home if its three colors are the same as the three centers around it, even if it's twisted.",
 show:[{t:"Look at this one. Green, orange and yellow, sat between green, orange and yellow. It's twisted, but it's home.",state:GOAL.home,lit:'=UFR|=U|=F|=R'}]}
const home=()=>({n:'Find one that\'s home',t:"Check your four corners. One of them's already home. Hold the cube so that one's at the <b>top right</b> of the side facing you.",show:[{t:'Check all three colors, not just two.',lit:'corner top'},{t:"This one's home.",lit:'=UFR|=U|=F|=R',tag:[['@UFR/front','home']]}]})
const go=(n,t,ok)=>({n,t:t+' '+alg,m:TWIST,lit:three,soft:'=F|=R',cam,ok})
steps3[7]={
 once:()=>[look,home(),go('Move the other three','That corner stays put and the other three go round.','All four are home. They can be as twisted as they like.')],
 twice:()=>[look,home(),go('Move the other three','That corner stays put and the other three go round.','Check them again. Still only one? They went the long way round.'),go('And again',"Same corner, same grip. Don't turn the cube.",'There we go. All four are home.')],
 none:()=>[look,
  {n:'None of them are home',t:"It happens. You've not done anything wrong. We'll do the moves once from anywhere, and that'll give us one.",show:[{t:'None of these are between their own three centers.',lit:'corner top'}]},
  go('Do it once from anywhere',"It doesn't matter which side's facing you.","Now one of them's home. Told you."),
  {n:'Hold it at the top right',t:"Find the one that's home, and turn the <b>whole cube</b> until it's at the top right of the side facing you.",m:'y',lit:'@UFL|@UFR|@UBR|@UBL',cam,ok:"That's the one, at the top right."},
  go('Move the other three','That corner stays put and the other three go round.','All four are home. They can be as twisted as they like.')],
}
}

// ---------- 9: orienting the yellow corners ----------
{
const cam=[-.5,-.45],times={1:'one',2:'two',3:'three',4:'four'}
steps3[8]=()=>{
 const P=lesson.cases.find(c=>c.id===lesson.shape).parts.map(p=>p[0]),out=[]
 out.push({n:'Before you do anything',t:"Your cube's about to look like you've completely ruined it. <b>You haven't.</b> I'm telling you now so you don't throw it at a wall. Finish every set of moves and it all comes back at the end.",
  show:[{t:'These are the corners that still need turned. Their yellow is facing out, not up.',lit:'corner top/!up:U',cam:[-.2,.62]}]})
 out.push({n:'Flip the whole cube',t:'Turn the whole thing upside down in your hands. White on top, yellow on the bottom. From now on <b>keep the same side facing you</b>, right to the end.',m:P[0],lit:'=U|=D',cam:front,note:'On the buttons this one is called z2.',ok:'White on top, yellow underneath.'})
 let first=true
 P.slice(1).forEach((m,i,all)=>{
  const n=split(m).length/4
  if(n>=1){
   out.push({n:first?'Start with one corner':'Same again',t:(first?"Look at the corner at the <b>bottom right</b>. Its yellow should be facing the floor and it isn't. Do a righty, all four moves, then look underneath.":"Same corner spot, same righty. Look underneath after each one.")+' This one needs '+times[n]+'.',m,round:true,lit:'@DFR',cam,
    again:"Is yellow facing the floor? Not yet. So press Play and do another one.",ok:"Yellow's facing the floor. That corner's done.",note:first?"Don't turn the cube round. You're so close.":'',
    show:first?[{t:"This corner here, at the bottom right.",lit:'@DFR',tag:[['@DFR/U','yellow, not facing down']],cam}]:[]})
   first=false
  }else if(i<all.length-1)out.push({n:'Bring the next one over',t:"Turn <b>only the bottom</b> until the next one that's wrong is at the bottom right. The rest of the cube looks like a disaster. Leave it alone.",m,lit:'@DFR|@DFL|@DBR|@DBL',cam,ok:'Next one, same spot. Same side still facing you.'})
  else out.push({n:'Line up the bottom',t:"All the yellows are facing down. One last turn of the bottom, and look what happens.",m,lit:'',cam:front,ok:"You've just solved a Rubik's Cube. Go and show somebody."})
 })
 return out
}
}
}
