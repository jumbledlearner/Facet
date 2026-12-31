const PI=Math.PI,axes={R:[1,0,0],U:[0,1,0],F:[0,0,1],L:[-1,0,0],D:[0,-1,0],B:[0,0,-1]};
const mul=(p,a)=>p.map(x=>x*a),add=(a,b)=>a.map((x,i)=>x+b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=([a,b,c],[i,j,k])=>[b*k-c*j,c*i-a*k,a*j-b*i],avg=p=>mul(p.reduce(add),1/p.length),unit=a=>mul(a,1/Math.hypot(...a));
function rot(p,a,t){let c=Math.cos(t);return add(add(mul(p,c),mul(cross(a,p),Math.sin(t))),mul(a,dot(a,p)*(1-c)))}
const split=s=>s.trim().split(/\s+/).filter(Boolean),nums=m=>m.slice(1,-1).split(',').map(Number),invert=m=>m=='/'?m:m[0]=='('? '('+nums(m).map(x=>-x).join(',')+')':m.endsWith("'")?m.slice(0,-1):m+"'",inverse=s=>split(s).reverse().map(invert).join(' ');
function tile(v,n,c,t='',k){return {v,n,c,t,k,p:avg(v)}}
function model(id){
 if(id==='sq')return square()
 if(id==='pmx')return pyramorphix()
 let geo=geos[id],out=[]
 if(geo)return geo.s.map(([v,f,t,k])=>{let pts=[];for(let i=0;i<v.length;i+=3)pts.push(v.slice(i,i+3))
 return tile(pts,geo.a[f],f,t,k)})
 for(let [f,n] of Object.entries(axes)){
 let a=n[0]?axes.B:axes.R,b=cross(n,a)
 for(let i=0;i<id;i++)for(let j=0;j<id;j++){
 let h=1/id,p=add(n,add(mul(a,(2*i+1)*h-1),mul(b,(2*j+1)*h-1)))
 out.push(tile([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>add(p,add(mul(a,x*h),mul(b,y*h)))),n,f,['center','edge','corner'][+(i===0||i==id-1) + +(j===0||j==id-1)]))
 }}
 return out
}
const sliceAxis=[Math.cos(PI/12),0,Math.sin(PI/12)]
function square(){
 const o=[];
 function point(i,y){let t=(2*i-1)*PI/12,x=Math.sin(t),z=Math.cos(t),m=Math.max(Math.abs(x),Math.abs(z));return [x/m,y,z/m]}
 function block(indices,lo,hi,h,k){
 let line=y=>indices.map(i=>point(i,y)),p=line(lo),q=line(hi)
 let mid=avg([...p,...q])
 function face(v,n,c){let a=tile(v,n,c,'sq',k);a.mid=mid;o.push(a)}
 let bottom=h===-1?'D':'_',top=h===1?'U':'_'
 face(h?[[0,lo,0],...p]:p,axes.D,bottom);face(h?[[0,hi,0],...q]:q,axes.U,top)
 if(h){p.unshift([0,lo,0]);q.unshift([0,hi,0])}
 for(let i=0;i<p.length;i++){let j=(i+1)%p.length,v=[p[i],p[j],q[j],q[i]],n=unit(cross(add(p[j],mul(p[i],-1)),axes.U));if(dot(n,add(avg(v),mul(mid,-1)))<0)n=mul(n,-1)
 face(v,n,Math.abs(dot(n,p[i])-1)<.001?Object.keys(axes).find(f=>dot(n,axes[f])>.99):'_')}
 }
 for(let h of [-1,1])for(let i=0;i<12;i+=3)for(let a of [[i,i+1],[i+1,i+1.5,i+2]]) {
 if(a.length===3)a[2]=i+3,a[1]=i+2
 block(a,h===1?.32:-1,h===1?1:-.32,h,h*100+a[0])}
 block([0,2,5,6],-.32,.32,0,50);block([6,8,11,12],-.32,.32,0,51);return o
}
function move(id,s,m,t=1){
 let fn
 if(id==='pmx'){
 let p=m.match(/^([RLBy])(2?)('?)$/),a=p&&pmxAxes[p[1]];if(!p)throw Error(m)
 fn=b=>p[1]==='y'?[axes.U,(p[3]?1:-1)*2*PI/3]:[a,dot(b.mid,a)>0?(p[3]?1:-1)*(p[2]?2:1)*PI/2:0]
 }else if(id==='sq'){
 if(m==='/'){
 if(s.some(b=>b.v.some(p=>dot(p,sliceAxis)<-.001)&&b.v.some(p=>dot(p,sliceAxis)>.001)))throw Error('Blocked slice')
 fn=b=>[sliceAxis,dot(b.mid,sliceAxis)>0?PI:0]
 }else{let [x,y]=nums(m);if(!Number.isInteger(x)||!Number.isInteger(y))throw Error(m)
 fn=b=>[axes.U,(b.mid[1]>.33?-x:b.mid[1]<-.33?y:0)*PI/6]}
 }else{
 let parts=m.match(/^(\d?)([a-zA-Z]+)(2?)('?)$/);if(!parts)throw Error(m)
 let [,d,f,h,r]=parts,ang=(r?1:-1)*(h?2:1)*2*PI
 if(geos[id]){
 let key=({skewb:{R:'DBR',L:'DFL',B:'DLB',U:'UBL',F:'UFR',D:'DRF'},pyraminx:{R:'DRF',L:'DFL',U:'FRL',B:'DLR'},megaminx:{DR:'C',DL:'A',DBR:'E',DBL:'I',B:'BF'},fto:{B:'BB'}})[id][id==='pyraminx'?f.toUpperCase():f]||f
 // on the FTO, s = just the slice next to a face, w = the face and that slice together, y = the whole puzzle,
 // z = tip the whole puzzle over to the right, turning round the corner that points at you
 if(id==='fto'&&f==='z')return s.map(b=>{let go=p=>rot(p,geos.fto.a.ULFR,-t*(r?-1:1)*PI/2);return {...b,v:b.v.map(go),p:go(b.p),n:go(b.n)}})
 let extra=id==='fto'&&(f==='y'?'y':(f.match(/^(?:U|D|F|B|L|R|BL|BR)([sw])$/)||[])[1])
 if(extra)key=f==='y'?'U':f.slice(0,-1)==='B'?'BB':f.slice(0,-1)
 let a=geos[id].a[key];if(!a)throw Error(m)
 let threshold={skewb:0,fto:.4,megaminx:1.1,pyraminx:f===f.toLowerCase()?1:0}[id]
 fn=b=>[a,(extra==='y'?true:extra==='s'?Math.abs(dot(b.p,a))<.4:extra==='w'?dot(b.p,a)>-.4:dot(b.p,a)>threshold)?ang/(id==='megaminx'?5:3):0]
 }else{
 let a=axes[{M:'L',x:'R',y:'U',z:'F',E:'D',S:'F'}[f]||f[0]];if(!a)throw Error(m)
 fn=b=>{let p=dot(b.p,a),layer=Math.max(1,Math.ceil((1-p)*id/2-.0001))
 return [a,(/[xyz]/.test(f)||(/[MES]/.test(f)?Math.abs(p)<.001:f.endsWith('w')?layer<=+(d||2):layer===+(d||1)))?ang/4:0]}
 }}
 return s.map(b=>{let [a,u]=fn(b);if(!u)return b;let go=p=>rot(p,a,t*u);return {...b,v:b.v.map(go),p:go(b.p),n:go(b.n),mid:b.mid&&go(b.mid)}})
}
function apply(id,s,alg){for(let m of split(alg))s=move(id,s,m);return s}
function start(id,alg,end=''){return apply(id,apply(id,model(id),end),inverse(alg))}


// Pyramorphix: a 2x2 in the shape of a pyramid. 4 corner pieces and 4 center pieces, one in each eighth of the puzzle.
// turned so one tip points up. pmxTilt lines the 2x2's own axes up with that
const pmxTips=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]
const pmxTilt=(()=>{ // takes the (1,1,1) tip to the top, with a flat side facing you
 let up=unit([1,1,1]),f=unit([-1,-1,2]),r=cross(up,f);return p=>[dot(p,r),dot(p,up),dot(p,f)]
})()
const pmxAxes={R:pmxTilt([1,0,0]),L:pmxTilt([0,1,0]),B:pmxTilt([0,0,-1])}
function pyramorphix(){
 const o=[],size=.92,names=['D','L','R','B'] // the side across from each tip
 for(let sx of [1,-1])for(let sy of [1,-1])for(let sz of [1,-1]){
  let s=[sx,sy,sz],k=[sx,sy,sz].join(''),tip=pmxTips.findIndex(t=>t.every((v,i)=>v===s[i])),ax=[[sx,0,0],[0,sy,0],[0,0,sz]]
  let face=(v,n,c,t)=>o.push({...tile(v.map(p=>pmxTilt(mul(p,size))),unit(pmxTilt(n)),c,t,k),mid:pmxTilt(mul(s,.4))})
  for(let i=0;i<3;i++)face([[0,0,0],ax[i],ax[(i+1)%3]],ax[(i+2)%3].map(x=>-x),'_','in')
  if(tip>=0)for(let j=0;j<4;j++)if(j!==tip){let n=mul(pmxTips[j],-1),v=ax.filter(a=>Math.abs(dot(a,n)-1)<.01);face([s,...v],n,names[j],'corner')}
  if(tip<0){let j=pmxTips.findIndex(t=>t.every((v,i)=>v===-s[i]));face(ax,mul(pmxTips[j],-1),names[j],'center')}
 }
 return o
}
