'use strict';
/* ==== 大型ブロックの新しい分類「車の外装」（作者の指示 2026-12-20「専用の胴体パーツは作らず、新規の個別ブロックで作り上げるように」。手本は作者が選んだページのマイクロバスの写真） ====
   1つずつ貼る部品。大きさを変えても、角の丸み・灯り・ボルトの大きさは変わらないよう、ブロックの大きさ（m）から形を作る。
   BKT の M(D)＝形（D＝{a 横,b 縦,h 厚み,dr 上の縁を奥へ下げる量}）、def＝選んだときの大きさ、dr＝初めの下げる量。
   面の fx＝色の決まった所（ガラス・灯り・黒い枠。塗らない）、ek＝1 光る・2 窓ガラス。車両の組み立てで使うので vehicle.js のすぐ後（start.js より前）に読む */
// 形を描く道具。x＝横、y＝縦、z＝面の外（どれもm。x・y は真ん中が0、z は付け根が0）
function vxKit(D){const F=[],{a,b,h}=D,U=p=>[p[0]/a+0.5,p[1]/b+0.5,(p[2]+0.02)/h],hw=a/2,hb=b/2,dr=D.dr||0;
  const K={F,hw,hb,h,a,b,
    poly(q,ref,c,ek){if(q.length<3)return;const f={q:q.map(U),r:U(ref)};if(c){f.c=c;f.fx=1;}if(ek)f.ek=ek;F.push(f);},
    box(x0,x1,y0,y1,z0,z1,c,ek){const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],r=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];for(const q of[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])K.poly(q.map(i=>v[i]),r,c,ek);},
    // 平らな多角形の板：P＝[x,y]の列、z0〜z1
    slab(P,z0,z1,c,ek,o){const n=P.length,m=P.reduce((s,p)=>[s[0]+p[0]/n,s[1]+p[1]/n],[0,0]),r=[m[0],m[1],(z0+z1)/2];if(!(o&&o.ring))K.poly(P.map(p=>[p[0],p[1],z1]),r,c,ek);for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];const e=[(p[0]+q[0])/2,(p[1]+q[1])/2],N=[q[1]-p[1],p[0]-q[0]],l=Math.hypot(...N)||1,ar=P.reduce((s,u,k)=>{const v=P[(k+1)%n];return s+u[0]*v[1]-v[0]*u[1];},0)>0?1:-1;K.poly([[p[0],p[1],z0],[q[0],q[1],z0],[q[0],q[1],z1],[p[0],p[1],z1]],[e[0]-N[0]/l*0.02*ar,e[1]-N[1]/l*0.02*ar,(z0+z1)/2],c,ek);}},
    rr(x0,x1,y0,y1,r){const P=[];for(const [cx,cy,s] of[[x1-r,y0+r,-1],[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2]])for(let k=0;k<=4;k++){const t=(s+k/4)*Math.PI/2;P.push([cx+r*Math.cos(t),cy+r*Math.sin(t)]);}return P;},
    tube(p,q,r,n,c){const d=norm(v3.sub(q,p)),u=norm(Math.abs(d[1])<0.9?v3.cross(d,[0,1,0]):[1,0,0]),w=v3.cross(d,u),R=o=>[...Array(n).keys()].map(i=>{const t=i/n*Math.PI*2;return v3.add(o,v3.add(v3.mul(u,r*Math.cos(t)),v3.mul(w,r*Math.sin(t))));}),A=R(p),B=R(q),m=v3.mul(v3.add(p,q),0.5);for(let i=0;i<n;i++)K.poly([A[i],A[(i+1)%n],B[(i+1)%n],B[i]],m,c);K.poly(A,m,c);K.poly(B,m,c);},
    // 角の丸い前の面：t は横の位置（−1〜1 平らな所、1〜2 丸い角、2〜3 横の面）。one＝右の角だけ丸い
    face(o){o=o||{};const bk=o.bk==null?0.12:o.bk,R0=o.R==null?0.45:o.R,one=o.one,dep=o.dep||(y=>h-dr*(y/b+0.5));
      const P=(t,y,e)=>{e=e||0;const d=dep(y),r=Math.max(0.01,Math.min(R0,d+bk-0.01,hw*0.95)),s=Math.sign(t)||1,u=Math.abs(t),f=hw-r;if(one&&t<=1)return[-hw+(t+1)/2*(f+hw),y,d+e];
        if(u<=1)return[t*f,y,d+e];if(u<=2){const g=(u-1)*Math.PI/2;return[s*(f+(r+e)*Math.sin(g)),y,d-r+(r+e)*Math.cos(g)];}return[s*(hw+e),y,(d-r)*(3-u)-bk*(u-2)];};
      const N=(t,y)=>{const p=P(t,y,0),q=P(t,y,0.1);return norm(v3.sub(q,p));};
      const ts=(t0,t1,n)=>{const S=[t0,t1];for(const k of[-3,-2,-1,1,2,3])if(k>t0&&k<t1)S.push(k);for(const s of one?[1]:[-1,1])for(let k=1;k<9;k++){const v=s*(1+k/9);if(v>t0&&v<t1)S.push(v);}const a0=Math.max(t0,-1),a1=Math.min(t1,1);if(n&&a1>a0)for(let k=1;k<n;k++)S.push(a0+(a1-a0)*k/n);return S.sort((x,y)=>x-y).filter((v,i,A)=>!i||v-A[i-1]>1e-5);};
      const L0=one?-1:-3,W={P,N,ts,L0,dep,
        // 面に沿った板：y0・y1 は数か t の式。e0〜e1＝面からの浮き。e0 を省くと厚みなし
        sheet(t0,t1,y0,y1,e1,c,ek,q){q=q||{};const f0=typeof y0==='function'?y0:()=>y0,f1=typeof y1==='function'?y1:()=>y1,T=ts(t0,t1,q.n||0),m=q.m||1,ref=(t,y)=>P(t,y,-0.3);
          for(let i=0;i<T.length-1;i++){const u=T[i],v=T[i+1];for(let j=0;j<m;j++){const Y=(t,k)=>f0(t)+(f1(t)-f0(t))*k/m,mm=(u+v)/2;K.poly([P(u,Y(u,j),e1),P(v,Y(v,j),e1),P(v,Y(v,j+1),e1),P(u,Y(u,j+1),e1)],ref(mm,Y(mm,j+0.5)),c,ek);}
            if(q.e0!=null){const mm=(u+v)/2;K.poly([P(u,f0(u),q.e0),P(v,f0(v),q.e0),P(v,f0(v),e1),P(u,f0(u),e1)],P(mm,f0(mm)+0.1,0),c);K.poly([P(u,f1(u),q.e0),P(v,f1(v),q.e0),P(v,f1(v),e1),P(u,f1(u),e1)],P(mm,f1(mm)-0.1,0),c);}}
          if(q.e0!=null)for(const [t,w] of[[t0,t1],[t1,t0]]){const z=t+(w-t)*0.2;K.poly([P(t,f0(t),q.e0),P(t,f1(t),q.e0),P(t,f1(t),e1),P(t,f0(t),e1)],P(z,(f0(z)+f1(z))/2,0),c);}},
        // 面に付いた丸い物：r＝半径、e0〜e1
        disc(t,y,r,e0,e1,c,ek,n){const o=P(t,y,0),d=N(t,y),u=norm(v3.cross([0,1,0],d)),w=v3.cross(d,u);n=n||18;const R=(e,s)=>[...Array(n).keys()].map(i=>{const g=i/n*Math.PI*2;return v3.add(o,v3.add(v3.mul(d,e),v3.add(v3.mul(u,r*s*Math.cos(g)),v3.mul(w,r*s*Math.sin(g)))));}),A=R(e0,1),B=R(e1,1),m=v3.add(o,v3.mul(d,(e0+e1)/2));for(let i=0;i<n;i++)K.poly([A[i],A[(i+1)%n],B[(i+1)%n],B[i]],m,c);K.poly(B,m,c,ek);},
        // 塗れる本体
        skin(m){W.sheet(L0,3,-hb,hb,0,null,0,{m:m||1});for(const y of[-hb,hb]){const T=ts(L0,3,0),Q=T.map(t=>P(t,y,0));K.poly(Q.concat(one?[[-hw,y,-bk]]:[]),[0,y>0?y-0.2:y+0.2,0]);}if(one)K.poly([P(-1,-hb,0),P(-1,hb,0),[-hw,hb,-bk],[-hw,-hb,-bk]],[0,0,0]);const s0=one?-hw:-hw;K.poly([[s0,-hb,-bk],[hw,-hb,-bk],[hw,hb,-bk],[s0,hb,-bk]],[0,0,0]);},
        // 幅w（m）ぶんの t の長さ
        dt(y,w,t){const r=Math.max(0.01,Math.min(R0,dep(y)+bk-0.01,hw*0.95));return Math.abs(t||0)>1?w/(r*Math.PI/2):one?w/((2*hw-r)/2):w/(hw-r);}};return W;}};
  return K;}
const VXC={BK:'#16181a',GL:'#22343d',GS:'#3a535c',CH:'#b4babd',LN:'#dfe6e8',DK:'#2c3033'};
const VXG='車の外装';BKGROUPS.push(VXG);
// 形は js/bus-std.js（2026-12-26 に作り直し）が入れる
Object.assign(BKT,{
  v_glass:{g:VXG,n:'前の大きな丸窓（ワイパー付き）',def:[3.4,1.5,0.62],dr:0.36},
  v_glassb:{g:VXG,n:'後ろの大きな丸窓',def:[3.4,1.35,0.3],dr:0.12},
  v_brow:{g:VXG,n:'通気口付きの黒いひさし',def:[3.4,0.34,0.28],dr:0.2},
  v_panel:{g:VXG,n:'角の丸い腰板',def:[3.4,0.7,0.66],dr:0.04},
  v_grille:{g:VXG,n:'横格子の口',def:[1.9,0.38,0.68],dr:0.02},
  v_head:{g:VXG,n:'角の前照灯',def:[0.75,0.38,0.68],dr:0.02},
  v_bump:{g:VXG,n:'丸いバンパー（補助灯付き）',def:[3.44,0.5,0.76],dr:0},
  v_bumpr:{g:VXG,n:'丸いバンパー',def:[3.44,0.5,0.42],dr:0},
  v_tail:{g:VXG,n:'角の尾灯',def:[0.55,0.5,0.34],dr:0},
  v_gate:{g:VXG,n:'取っ手付きの扉板',def:[2.3,0.5,0.34],dr:0},
  v_skirt:{g:VXG,n:'帯付きの裾板',def:[2,1,0.28],dr:0},
  v_arch:{g:VXG,n:'タイヤの所を丸く抜いた裾板',def:[1.8,1,0.28],dr:0},
  v_roof:{g:VXG,n:'肩の丸い屋根',def:[4,3.44,0.3],dr:0},
  v_roofe:{g:VXG,n:'肩の丸い屋根の端',def:[2,3.44,0.3],dr:0},
  v_tri:{g:VXG,n:'斜めの下窓',def:[1,0.8,0.05],dr:0},
  v_mir:{g:VXG,n:'張り出した大きな鏡',def:[0.3,0.62,0.5],dr:0},
  v_sig:{g:VXG,n:'四角い方向指示灯',def:[0.26,0.16,0.05],dr:0}
});
const BKMC=new Map();let BKMN=0;// BKMN＝覚えている面の数。部品の絵を続けて描くとたまり、iPad で記憶が足りなくなるので、面の数でも区切る
function bkMesh(B){const T=BKT[B.s],k=[B.s,B.a,B.b,B.h,B.dr==null?T.dr||0:B.dr,B.q||''].join();let q=BKMC.get(k);if(!q){if(!BKMC.size)BKMN=0;if(BKMC.size>200||BKMN>60000){BKMC.clear();BKMN=0;}BKMC.set(k,q=T.M({a:B.a,b:B.b,h:B.h,dr:B.dr==null?T.dr||0:B.dr,q:B.q}));BKMN+=q&&q.length||0;}return q;}
// 形を選んだとき、初めの大きさにする（ほかの分類へ戻ったら、前の大きさに戻す）
function bkPickShape(s){const T=BKT[s],P=BKT[BKS.s],sm=BKS.s===s;if(T&&T.def){if(!(P&&P.def))BKS._z=[BKS.a,BKS.b,BKS.h];if(!sm)[BKS.a,BKS.b,BKS.h]=T.def;}else if(P&&P.def&&BKS._z)[BKS.a,BKS.b,BKS.h]=BKS._z;BKS.s=s;}
// 色の決まった面（灯り・ガラス・黒い枠）は、模様・材質・汚れを付ける前に分けておき、最後に足す
let BKFIX=0;
{const _f=bkFaces;bkFaces=function(){const F=_f.apply(this,arguments);return BKFIX===1?F.filter(f=>!f.fx):BKFIX===2?F.filter(f=>f.fx):F;};}
const BKNOK=new Set(['v_glass','v_glassb','v_brow','v_tri','v_sig','v_mir','v_head','v_tail']); // 窓・灯り・鏡は、色と模様だけ塗れて、装甲などの厚い材質は付かない
// ブロックの外の向きへまっすぐ出す。丸い角の横を向いた灯りは横へ出す
function bkOut(G,B,d){const n=norm(B.n),t=norm(B.t),o=[B.o[0]-L/2,B.o[1]+FY,B.o[2]-W/2];for(const f of G){let c=0;for(const v of f.v)c+=(v[0]-o[0])*t[0]+(v[1]-o[1])*t[1]+(v[2]-o[2])*t[2];c/=f.v.length;const s=Math.abs(c)>B.a*0.46?Math.sign(c)*d:0;f.v=f.v.map(v=>[v[0]+n[0]*d+t[0]*s,v[1]+n[1]*d+t[1]*s,v[2]+n[2]*d+t[2]*s]);}}
function bkFixWrap(){const _p=bkPart;bkPart=function(B,k){if(!(BKT[B.s]||{}).M||BKFIX)return _p.apply(this,arguments);if(B.k&&BKNOK.has(B.s))B=Object.assign({},B,{k:'plain'});let p,G;try{BKFIX=1;p=_p.call(this,B,k);BKFIX=2;G=bkFaces(B,'#888888');}finally{BKFIX=0;}if(B.k&&B.k!=='plain')bkOut(G,B,0.07);/* 装甲などの厚い材質を貼っても、窓や灯りが埋もれないように前へ出す */p.faces=p.faces.concat(G);return p;};}
bkFixWrap();
{const _i=bkIcon;bkIcon=function(k){const T=BKT[k];if(!T||!T.M)return _i(k);if(BKICON[k]!==undefined)return BKICON[k];const rf=/^(v_roof|hs_(tarp|load|fin)|vl_(deck|gun|stack|tow)|ck_(hull|dome|roof|light|spire|load|gun))/.test(k),[a,b,h]=T.def,B={s:k,o:[L/2,-FY,W/2],n:rf?[0,1,0]:[0,0,1],t:[1,0,0],a,b,h,f:false};let u=null;try{const Q=[partOf(bkFaces(B,'#b8b4a4'))];Q.z=1;/* 点ごとに奥行きを比べて描く（大きな面に小さな面が重なるため） */u=thumbFromParts(Q,0,0,0);}catch(e){console.warn(e);}return BKICON[k]=u;};}
