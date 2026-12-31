'use strict';
/* ==== 腕・脚・タイヤ・履帯を、見えている形を押して選ぶ（作者の指示 2026-12-26「足回りを開いて腕を選べない」） ====
   前は、押した所の真下の床のマスで探していた。腕は車体の外へ高く伸びるので、形を押しても当たらず、同じマスに脚があると、いつも脚が選ばれた。
   いまは、描いている形（三角形）に当たった物だけを選ぶ。指の太さの分だけ、まわりも探す。床のマスでは探さない（作者の指示 2026-12-26「実際にどこにあるかではなく、見た目で今ある場所にタップして選択する」）。
   つかんだ物は、つかんだ高さの水平な面で動く。front-part.js のあとに読む */
const GEARHIT={tri:new WeakMap(),
  // 当たった物の分類を開いて、選んだ状態にする
  sel(h,x,y){switchTab(h.kind==='arm'?'腕':'履帯');if(gearGrabStart(x,y))gearGrabEnd();buildPalette();},
  // 描く形の三角形。1度読んだら覚える
  T(m){let A=GEARHIT.tri.get(m);if(A&&A.n===m.tri.count&&A.pr===m.pr)return A;const n=m.tri.count,B=new Float32Array(n*STRIDE);gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.getBufferSubData(gl.ARRAY_BUFFER,0,B);
    const V=new Float32Array(n*3),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){const v=V[i*3+k]=B[i*STRIDE+k];if(v<b[k])b[k]=v;if(v>b[k+3])b[k+3]=v;}A={n,pr:m.pr,V,b};GEARHIT.tri.set(m,A);return A;},
  // 1つだけを、いつもの描き方で描いたことにして、使う形と置き場所を集める
  rec(kind,p){const ops=[],R=CBREC,Z=[tirePts,legGeom,armCfg,effClear],S=Object.assign({},LEGST),same=q=>{q=q.p||q;return q.i===p.i&&q.j===p.j;};CBREC=ops;GEARHIT.busy=true;/* 遠くの軽い形で見えているときは、選ぶときも軽い形を使う */
    try{const cl=effClear();effClear=()=>cl;if(kind==='tire'){const f=tirePts;tirePts=function(){return f.apply(this,arguments).filter(same);};drawTires(M4.id());}
      else if(kind==='leg'){const f=legGeom;legGeom=function(){const G=f.apply(this,arguments);if(G.pts)G.pts=G.pts.filter(q=>q.p?same(q):/* 本数だけ決めた脚は、マスの番号を持たない */clamp(Math.floor(q.x+L/2),0,L-1)===p.i&&q.s===(p.j+.5<W/2?-1:1));return G;};drawLegs(M4.id());}
      else{const f=armCfg;armCfg=function(){const c=f.apply(this,arguments);c.P=c.P.filter(same);return c;};drawArms(M4.id());}}
    finally{CBREC=R;GEARHIT.busy=false;[tirePts,legGeom,armCfg,effClear]=Z;Object.assign(LEGST,S);}return ops.filter(o=>o.m&&o.m.tri&&o.m.tri.count);},
  inBox(b,O,D){let a=0,z=1e9;for(let k=0;k<3;k++){if(Math.abs(D[k])<1e-9){if(O[k]<b[k]||O[k]>b[k+3])return-1;continue;}let p=(b[k]-O[k])/D[k],q=(b[k+3]-O[k])/D[k];if(p>q)[p,q]=[q,p];if(p>a)a=p;if(q<z)z=q;}return a<=z?a:-1;},
  ray(ops,O,D){let best=1e9;GEARHIT.op=null;for(const o of ops){const M=o.M||M4.id(),A=GEARHIT.T(o.m);
      // 形の中の座標へ、線の方を移す（裏返しと倍率も入る）
      const to=dirBack(M);if(!to)continue;
      const o_=to([O[0]-M[12],O[1]-M[13],O[2]-M[14]]),d_=to(D),t0=GEARHIT.inBox(A.b,o_,d_);if(t0<0||t0>=best)continue;const V=A.V;
      for(let q=0;q<V.length;q+=9){const x=V[q],y=V[q+1],z=V[q+2],ux=V[q+3]-x,uy=V[q+4]-y,uz=V[q+5]-z,vx=V[q+6]-x,vy=V[q+7]-y,vz=V[q+8]-z,px=d_[1]*vz-d_[2]*vy,py=d_[2]*vx-d_[0]*vz,pz=d_[0]*vy-d_[1]*vx,w=ux*px+uy*py+uz*pz;if(Math.abs(w)<1e-12)continue;
        const sx=o_[0]-x,sy=o_[1]-y,sz=o_[2]-z,s=(sx*px+sy*py+sz*pz)/w;if(s<0||s>1)continue;const nx=sy*uz-sz*uy,ny=sz*ux-sx*uz,nz=sx*uy-sy*ux,r=(d_[0]*nx+d_[1]*ny+d_[2]*nz)/w;if(r<0||s+r>1)continue;const t=(vx*nx+vy*ny+vz*nz)/w;if(t>.01&&t<best){best=t;GEARHIT.op=o;}}}
    return best;},
  list(){const R=[];try{for(const p of armCfg().P)R.push({kind:'arm',p,ops:GEARHIT.rec('arm',p)});if(tireMode())for(const p of tireCfg().P||tireStdCells())R.push({kind:'tire',p,ops:GEARHIT.rec('tire',p)});else if(legMode())for(const p of legCfg().P||legStdCells())R.push({kind:'leg',p,ops:GEARHIT.rec('leg',p)});
      else for(const r of TK.rows){const U=r.units;if(U.length)R.push({kind:'track',r,M:fpTrackM(r),b:[Math.min(...U.map(u=>u.idl.x-u.idl.r)),0,r.zc-r.tw/2,Math.max(...U.map(u=>u.spr.x+u.spr.rp)),Math.max(...U.map(u=>u.top||1)),r.zc+r.tw/2]});}}catch(e){console.error(e);}return R;},
  // 押した所にある足回りの物。near＝指の太さの分、まわりも探す
  at(x,y,near=true,only){let A=GEARHIT.list();if(only)A=A.filter(q=>only.includes(q.kind));if(!A.length)return null;for(const R of near?[0,7,14]:[0])for(let a=0;a<(R?8:1);a++){const [O,D]=bkRay(x+Math.cos(a*Math.PI/4)*R,y+Math.sin(a*Math.PI/4)*R);let best=null;
      for(const q of A){const t=q.b?GEARHIT.inBox(q.b,...(q.M?rayBack(q.M,O,D):[O,D])):GEARHIT.ray(q.ops,O,D);if(t>=0&&t<1e8&&(!best||t<best.t))best=Object.assign({t,P:v3.add(O,v3.mul(D,t)),op:q.b?null:GEARHIT.op},q);}if(best)return GEARHIT.last=best;}return GEARHIT.last=null;}};
// 傾けた・大きさを変えた脚：止まった姿を描かずに記録して（js/legs-late.js の LZREC）、足の形のいちばん低い点を測る
gndFeet=function(){const S=Object.assign({},LEGST),g0=GGF,b0=VT.bob,r0=LZREC,o=(legCfg().wh||0)*.12*legClear(),A=LZREC=[];let lo=1e9;
  try{Object.assign(LEGST,{amp:0,off:o,ff:0,gd:{}});GGF=null;VT.bob=0;drawLegs(M4.id());}finally{LZREC=r0;for(const k in LEGST)if(!(k in S))delete LEGST[k];Object.assign(LEGST,S);GGF=g0;VT.bob=b0;}
  for(const q of A)if(/^foot/.test(q.id)&&q.m.tri&&q.m.tri.count){const M=q.Y||q.X,V=GEARHIT.T(q.m).V;for(let i=0;i<V.length;i+=3)lo=Math.min(lo,gndY(M,V[i],V[i+1],V[i+2]));}
  return lo>1e8?0:lo+o;};
afterLoad(()=>{
  // つかんだ高さの水平な面での場所
  const flat=(x,y,h)=>{const [O,D]=bkRay(x,y);if(Math.abs(D[1])<.02)return null;const t=(h-O[1])/D[1];return t>0&&t<300?[O[0]+D[0]*t,O[2]+D[2]*t]:null;};
  const by=(f,g)=>{const o=pickTrackTile;pickTrackTile=f;try{return g();}finally{pickTrackTile=o;}};
  {const _s=gearGrabStart;gearGrabStart=function(x,y){if(!gearView())return _s.apply(this,arguments);const h=GEARHIT.at(x,y);if(!h)return false;const p=h.p;let r=false;
      if(h.kind==='arm'){const P=armCfg().P,k=P.findIndex(q=>q.i===p.i&&q.j===p.j),m=ARMSYM?P.findIndex((q,n)=>n!==k&&q.i===p.i&&q.j===W-1-p.j):-1;ggrab={kind:'arm',P,k,m,o:P.map(q=>[q.i,q.j]),t0:[p.i,p.j],snap:snapshot(),moved:false};r=true;}
      else{const T=p?[p.i,p.j]:[Math.floor(clamp(h.M?(h.b[0]+h.b[3])/2:h.P[0],h.b[0]+.1,h.b[3]-.1)+L/2),Math.floor(h.r.zc+W/2)];r=by(()=>T,()=>_s.call(this,x,y));}
      if(r&&ggrab){ggrab.h=h.P[1];ggrab.s=flat(x,y,h.P[1]);}return r;};}
  {const _m=gearGrabMove;gearGrabMove=function(x,y){const g=ggrab;if(!g||g.h==null)return _m.apply(this,arguments);const q=g.s&&flat(x,y,g.h);if(!q)return;const T=[g.t0[0]+Math.round(q[0]-g.s[0]),g.t0[1]+Math.round(q[1]-g.s[1])];if(g.kind==='track')return by(()=>T,()=>_m.call(this,x,y));
      // 腕・脚・タイヤは、置けないマスの上へ引いても止まらず、置けるマスの中で、指に一番近い所へ動く
      const X=q[0]-g.s[0],Y=q[1]-g.s[1],C=[],now=[g.di||0,g.dj||0],far=(a,b)=>Math.hypot(a-X,b-Y),d0=far(...now);for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const di=Math.round(X)+a,dj=Math.round(Y)+b,d=far(di,dj);if(d<d0-.01)C.push([d,di,dj]);}C.sort((a,b)=>a[0]-b[0]);
      for(const [,di,dj] of C){by(()=>[g.t0[0]+di,g.t0[1]+dj],()=>_m.call(this,x,y));if(g.di===di&&g.dj===dj)return;}};}
  // 外から扉を押して開け閉めするのも、見えている扉を押したときだけ。手前に物があるときは、扉は動かさない
  {const _t=tapDoor;tapDoor=function(x,y){if(mode==='in')return _t.apply(this,arguments);const [O,D]=bkRay(x,y),d=doorSee(O,D);if(!d||d.k!==curLv)return false;const o=pickItemRay(x,y);if(o&&PIRT<d.t)return false;const w=[bkPickB(x,y),sgRay(x,y)];if(w.some(h=>h&&h.t<d.t-.02))return false;
    const [i,j,q]=parseKey(d.key),p=pickEdge;pickEdge=()=>({i,j,d:q,dist:0});try{return _t.apply(this,arguments);}finally{pickEdge=p;}};}
  // 「エンジン」を開いているときに、腕や脚を押したら、その分類を開いて選ぶ（同じ「足回り」の中なので）
  {const _t=tap;tap=function(x,y){const r=_t.apply(this,arguments);if(window.TAPSCAN||tool!=='select'||editMode!=='ext'||mode!=='out'||DRIVE.on||pending||palTab.ext!=='エンジン'||cenKind())return r;const h=GEARHIT.at(x,y);if(!h)return r;
      GEARHIT.sel(h,x,y);return r;};}
});
