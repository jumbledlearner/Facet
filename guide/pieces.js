// What does that word mean? every piece that gets a mention in a lesson is a link. tap it and a wee box tells you what it is,
// with a picture of the puzzle and that piece lit up.
// each word has: w = how it's written (a bit of regex), n = the title, t = what it is, lit = which stickers light up.
// lit gets the solved puzzle as a list of pieces {ix (sticker numbers), cs (their colors), kind} and gives back the ones to light.
// from = use a picture out of an FTO demo instead, [demo, stickers, where to look from]
{
const kind=k=>P=>P.filter(p=>p.kind===k)
const has=(p,...c)=>c.every(x=>p.cs.includes(x))
// "pair" and "block" are only things when there's a "the" or something in front. "pair them up" isn't one
const thing=w=>'(?<=\\b(?:the|a|an|your|this|that|each|every|both|one|two|three|four|first|second|third|last|next|other|top|side|whole|joined|finished|solved|matching|white|edge|corner|F2L|left|right)\\s)'+w+'(?!\\s+(?:up|them|it|the)\\b)'

const corners8={w:'corner pieces?|corners?',n:'Corner',t:'A piece on the point of the cube, where three sides meet. There are eight, with three colors each.',lit:kind('corner')}
const cross={w:'cross',n:'Cross',t:'The four edges round one center, so it looks like a plus sign. The corners don’t matter yet.',lit:P=>P.filter(p=>p.kind==='edge'&&has(p,'U')||p.kind==='center'&&has(p,'U')),view:[-.45,.85]}
const big=n=>{
 const fixed=n%2,each=n-2
 return [
 corners8,
 {w:'wings?',n:'Wing',t:fixed?'An edge piece that isn’t the middle one. Each edge has '+(each-1)+' of them, and they have to match the middle.':'One of the small pieces that make up an edge. Each edge has '+each+' of them.',lit:P=>P.filter(p=>p.kind==='edge'&&!p.mid)},
 {w:thing('pairs?'),n:'Pair',t:'Edge pieces with the same two colors, side by side. Once they’re joined they move like one edge.',lit:P=>P.filter(p=>p.kind==='edge'&&has(p,'F','R'))},
 {w:'edge pieces?|edges?',n:'Edge',t:'The pieces between two corners, with two colors each. On this one every edge is split into '+each+', and you put the matching ones back together.',lit:kind('edge')},
 {w:'center pieces?|centers?',n:'Center',t:'The '+each*each+' pieces in the middle of a side. They have one color each.'+(fixed?' The one right in the middle never moves, so it tells you what color the side is.':' None of them are fixed, so you decide which color goes where.'),lit:kind('center')},
 cross]
}
const tri='One of the wee ones with only one color. There are 24, three of every color.'
const WORDS={
2:[corners8,
 {w:thing('pairs?'),n:'Pair',t:'Two corners next to each other whose sides match.',lit:P=>P.filter(p=>has(p,'U','F'))}],
3:[corners8,
 {w:thing('pairs?'),n:'Pair',t:'A corner and the edge that goes with it. They share two colors, and they go in together.',lit:P=>P.filter(p=>p.kind!=='center'&&has(p,'F','R')&&!has(p,'U'))},
 {w:thing('blocks?'),n:'Block',t:'Solved pieces sitting next to each other, so they move as one lump.',lit:P=>P.filter(p=>has(p,'R')&&!has(p,'U'))},
 {w:'edge pieces?|edges?',n:'Edge',t:'A piece between two corners. There are twelve, with two colors each.',lit:kind('edge')},
 {w:'center pieces?|centers?',n:'Center',t:'The piece in the middle of a side. There are six, and they never move, so they tell you what color each side is.',lit:kind('center')},
 cross],
4:big(4),5:big(5),6:big(6),7:big(7),
megaminx:[
 {w:'corner pieces?|corners?',n:'Corner',t:'A piece on a point, where three sides meet. There are twenty, with three colors each.',lit:kind('corner')},
 {w:thing('pairs?'),n:'Pair',t:'A corner and the edge that goes with it. They share two colors, and they go in together.',lit:P=>P.filter(p=>p.kind!=='center'&&has(p,'F','R')&&!has(p,'U'))},
 {w:'stars?',n:'Star',t:'The five edges round one center. It’s the same idea as the cross on a 3x3.',lit:P=>P.filter(p=>p.kind!=='corner'&&has(p,'U'))},
 {w:'edge pieces?|edges?',n:'Edge',t:'A piece between two corners. There are thirty, with two colors each.',lit:kind('edge')},
 {w:'center pieces?|centers?',n:'Center',t:'The piece in the middle of a side. There are twelve, and they never move, so they tell you what color each side is.',lit:kind('center')}],
pyraminx:[
 {w:'tips?',n:'Tip',t:'The very ends, one on each point. They spin on the spot and do nothing else.',lit:kind('tip')},
 {w:'center pieces?|centers?|corners?',n:'Center',t:'The piece right next to each tip, with three colors. There are four, and they only spin on the spot as well.',lit:kind('center')},
 {w:'edge pieces?|edges?',n:'Edge',t:'The six pieces between the points, with two colors each. They’re the only ones that move around.',lit:kind('edge')}],
pmx:[
 {w:'corner pieces?|corners?|tips?',n:'Corner',t:'One of the four points. Each one has three colors.',lit:kind('corner')},
 {w:'center pieces?|centers?|triangles?',n:'Center',t:'The triangle in the middle of a side. There are four, with one color each.',lit:kind('center')}],
skewb:[
 {w:'corner pieces?|corners?',n:'Corner',t:'A piece on the point of the cube. There are eight, with three colors each.',lit:kind('corner')},
 {w:'center pieces?|centers?|diamonds?',n:'Center',t:'The big diamond in the middle of a side. There are six. They do move on this one.',lit:kind('center')}],
sq:[
 {w:'corner pieces?|corners?',n:'Corner',t:'The wide, kite shaped ones. There are eight, and each takes up as much room as two edges.',lit:kind('corner')},
 {w:'edge pieces?|edges?',n:'Edge',t:'The thin ones. There are eight, and each is half as wide as a corner.',lit:kind('edge')},
 {w:'belt|equator',n:'Belt',t:'The middle layer. It’s only two pieces, and it’s the last thing to put right.',lit:kind('belt')}],
fto:[
 {w:'center triangles?|triangles?',n:'Triangle',t:tri+' An edge looks a lot like one, but an edge has a second color round the fold.',lit:kind('triangle')},
 {w:'triples?',n:'Triple',t:'One corner and two triangles, one on each side of it. Each triangle is the same color as the bit of the corner it’s touching.',from:['meet-triple',null,[-2.05,.55]]},
 {w:'big halves|big half',n:'Big half',t:'Two edges with a triangle between them. Edge, triangle, edge, all one color.',from:['meet-center',[30,67,29,31,15],[1.7,.08]]},
 {w:'small halves|small half',n:'Small half',t:'One edge with a triangle on either side. Triangle, edge, triangle, all one color.',from:['meet-center',[34,33,21,32],[1.7,.08]]},
 {w:thing('pairs?'),n:'Pair',get t(){return /Pair|Yellow/.test(lesson.key)?'A corner sticker touching a triangle on the same side, and neither of them is yellow. They don’t have to match each other.':'Two pieces that are touching and belong together, so they move as one.'},get from(){return /Pair|Yellow/.test(lesson.key)?['p-count',null,null]:['w-joined',null,null]}},
 {w:'corner pieces?|corners?',n:'Corner',t:'The pointy bits. There are six, with four colors each, and those four always travel together.',lit:kind('corner')},
 {w:'edge pieces?|edges?',n:'Edge',t:'A piece between two corners. There are twelve, with two colors each, one on each side of the fold.',lit:kind('edge')},
 {w:'centers?',n:'Center',t:'Three edges and three triangles of one color, all on one side. The corners of that side don’t count.',from:['meet-center',null,[1.7,.08]]}],
}
// "touches it at a corner" and "share an edge" are about the shape, not a piece
const shape=/(?:\b(?:only|them|it|other|another|touch\w*|meet\w*)\b[^.]{0,20}\bat (?:a|one|the|their)|\bat|\bshar\w* an)\s+$/i
const books={}
function bookFor(id){
 if(id in books)return books[id]
 const list=WORDS[id];if(!list)return books[id]=null
 return books[id]={list,re:new RegExp('\\b(?:'+list.map(x=>'('+x.w+')').join('|')+')\\b','gi')}
}
// makes the links: the first time each word turns up in a paragraph, so a page isn't all underlines
window.pieceWords=root=>{
 const B=bookFor(pid);if(!B||!root)return
 for(const p of root.querySelectorAll('p')){
  if(p.dataset.words)continue
  p.dataset.words=1
  const seen=new Set(),walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[]
  while(walk.nextNode())if(!walk.currentNode.parentNode.closest('button,a,summary,.move'))nodes.push(walk.currentNode)
  for(const n of nodes){
   const text=n.textContent,out=[];let at=0
   for(const m of text.matchAll(B.re)){
    const i=m.slice(1).findIndex(Boolean)
    if(seen.has(i)||/^(corner|edge)s?$/i.test(m[0])&&shape.test(text.slice(0,m.index)))continue
    seen.add(i)
    const b=document.createElement('button');b.type='button';b.className='pieceWord';b.dataset.piece=i;b.textContent=m[0]
    b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',m[0]+', what’s that?')
    out.push(text.slice(at,m.index),b);at=m.index+m[0].length
   }
   if(out.length)n.replaceWith(...out,text.slice(at))
  }
 }
}
// the solved puzzle in pieces, so the words above can say which ones they mean
function piecesOf(s){
 const cube=Number.isInteger(pid),groups=new Map()
 s.forEach((b,i)=>{
  if(b.c==='_')return
  const k=cube?b.p.map(x=>Math.round(Math.max(1-pid,Math.min(pid-1,x*pid)))).join():b.t+':'+b.k
  groups.has(k)?groups.get(k).push(i):groups.set(k,[i])
 })
 return [...groups.entries()].map(([k,ix])=>{
  const a=s[ix[0]],n=ix.length
  const kind=pid==='pyraminx'?{CORNERS2:'tip',CORNERS:'center',EDGES:'edge'}[a.t]:pid==='sq'?(a.k===50||a.k===51?'belt':n>2?'corner':'edge'):pid==='fto'?{C4RNER:'corner',EDGES:'edge',CENTERS:'triangle'}[a.t]:n===1?'center':n===2?'edge':'corner'
  return {ix,kind,cs:ix.map(i=>s[i].c),mid:cube&&k.split(',').includes('0')}
 })
}
function pieceShot(W){
 const from=W.from
 if(from){
  const s=demoFrame(from[0],0,from[1]||undefined).map(b=>({...b,label:undefined,match:b.match==='glow'||b.match==='anchor'?b.match:'muted'}))
  return [s,from[2]||ftoDemos[from[0]].view||viewFor(pid)]
 }
 const s=model(pid),on=new Set(W.lit(piecesOf(s)).flatMap(p=>p.ix))
 return [s.map((b,i)=>({...b,match:on.has(i)?'glow':'muted'})),W.view||(pid==='pmx'?[0,.2]:viewFor(pid))]
}
let opener=null
const shut=back=>{const p=$('pieceBox');if(!p)return;p.remove();opener?.setAttribute('aria-expanded','false');if(back)opener?.focus({preventScroll:true});opener=null}
function openPiece(b){
 const again=opener===b;shut();if(again)return
 const W=bookFor(pid).list[b.dataset.piece],p=document.createElement('div')
 p.id='pieceBox';p.setAttribute('role','dialog');p.setAttribute('aria-label',W.n)
 p.innerHTML='<canvas width="300" height="300" role="img" aria-label="'+W.n+', lit up on the puzzle"></canvas><div><b>'+W.n+'</b><span>'+W.t+'</span></div><button type="button" class="ico" data-pieceshut aria-label="Close">'+ic('X',16)+'</button>'
 document.body.append(p)
 const [s,cam]=pieceShot(W);render(p.querySelector('canvas'),pid,s,...cam,col(),false,true)
 // under the word if there's room, over it if there isn't. it scrolls with the page
 const r=(b.getClientRects()[0]||b.getBoundingClientRect()),w=p.offsetWidth,h=p.offsetHeight,wide=document.documentElement.clientWidth
 const base=document.body.getBoundingClientRect(),up=r.bottom+10+h>innerHeight&&r.top-10-h>0
 p.style.left=Math.max(10,Math.min(wide-w-10,r.left+r.width/2-w/2))-base.left+'px'
 p.style.top=(up?r.top-10-h:r.bottom+10)-base.top+'px'
 opener=b;b.setAttribute('aria-expanded','true')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.pieceWord')
 if(b)return openPiece(b)
 if(e.target.closest('[data-pieceshut]'))return shut(true)
 if(!e.target.closest('#pieceBox'))shut()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('pieceBox')){e.stopImmediatePropagation();shut(true)}},true)
addEventListener('resize',()=>shut())
window.pieceTest=()=>Object.keys(WORDS) // for checking them all
}
