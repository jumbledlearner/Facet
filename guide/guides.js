// turns the written lessons (beginner3.js, fto.js and so on) into pages.
// n = title, body = the text ({alg,for} shows an algorithm), ask = the question above the puzzle, tip = the Hint button,
// stuck = the questions at the bottom, end = what it says when the demo finishes.
// a case can have its own body too, and then it's used instead of the page's.
// each case has a setup (from solved) and parts. a part is [moves, what's happening, what lights up].
// what lights up = {glow, anchor, labels}: numbers for the stickers, and words to put on them.
function addGuide(id,route,list,extra={}){
 const r=catalog[id].routes[route];r.lessons=[]
 for(const s of list){
  const base={...l(s.n,'U',s.body,s.tip),...extra,...s,pageBody:s.body,name:s.n,done:s.end,end:''}
  r.lessons.push(s.yellow?{...base,alg:"F R U R' U' F'",end:sune,yellowGuide:true}:caseOf(base))
 }
}
// one lesson, showing the case that's been picked
function caseOf(lesson,id){
 const c=lesson.cases.find(c=>c.id===id)||lesson.cases[0],stops=[],phases=[],partLit=[]
 let n=0
 for(const [moves,text,lit] of c.parts){if(n)stops.push(n);phases.push([n,text]);if(lit)partLit.push([n,lit]);n+=split(moves).length}
 const alg=c.parts.map(p=>p[0]).join(' '),own={}
 for(const k of ['colors','view','grip','alias','setupText','titles','kind','spots','overFirst'])if(c[k]!==undefined)own[k]=c[k]
 if(lesson.bits)own.parts=c.parts
 own.body=c.body||lesson.pageBody||lesson.body
 return {...lesson,...own,shape:c.id,alg,end:(c.setup+' '+alg).trim(),setupAlg:c.setup||'Already solved. Just hold it like the picture.',stops,phases,partLit:partLit.length?partLit:null,note:c.note||'',lit:c.lit||lesson.lit}
}
// the usual camera angle for each puzzle, and how much a side faces it
function viewFor(id){return id==='pyraminx'?[-.33,.12]:id==='fto'?[-.23,.56]:id==='megaminx'?[-.45,.79]:id==='pmx'?[.16,.25]:[-.6,.49]}
function facing(n,[yaw,pitch]){let l=-Math.sin(yaw)*n[0]+Math.cos(yaw)*n[2];return n[1]*Math.sin(pitch)+l*Math.cos(pitch)}
