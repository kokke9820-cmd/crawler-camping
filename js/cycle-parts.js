'use strict';
/* ==== 二輪の造形と細部（作者の指示 2026-12-22「より造形を増やしてください。ディティールも豊富にして。」） ====
   cycle.js のすぐ前に読む（起動の組み立てで使うため）。中の関数は呼ばれたときに cycle.js の物を使う。見た目だけ。
   ・選ぶ形：燃料タンク CFG.cytk／席 CFG.cyst／排気管 CFG.cyex／車輪 CFG.cywh（CYOPT）。無ければ「標準」
   ・いつも付く細部：ブレーキの円盤と挟む金具・線・操作のレバー・方向指示器・鎖の歯車・エンジンのボルトと配管 など */
const CYOPT={cytk:{n:'燃料タンク',o:{'':'標準の丸いタンク',tear:'涙形',can:'四角い缶',adv:'大きな冒険用',slim:'細い競技用'}},
  cyst:{n:'席の形',o:{'':'段のある革の席',flat:'平らな縫い目の席',solo:'ばねの付いた一人席',cafe:'こぶの付いた席'}},
  cyex:{n:'排気管',o:{'':'下を通る管',up:'上へ上がる管',twin:'左右2本',mega:'ラッパ形',duo:'横に重ねた2本'}},
  cywh:{n:'車輪',o:{'':'軍用（タイヤの種類のまま）',wire:'細い線のスポーク',cast:'7本の腕',solid:'平たい円盤'}}};
const cyOpt=k=>{const v=CFG[k];return v&&CYOPT[k].o[v]?v:'';};
// 形を作る道具。T＝部品の中の場所 → 車両の中の場所
function cyKit(P,T){T=T||(p=>p);const mid=A=>{const m=[0,0,0];for(const p of A)for(let i=0;i<3;i++)m[i]+=p[i]/A.length;return m;};
  const K={P,T,
    tube(p,q,r,c,n){P.push(cyTube(T(p),T(q),r,c,n||8));},
    // なめらかに曲がる管
    path(A,r,c,n,sub){sub=sub||4;const g=i=>A[Math.max(0,Math.min(A.length-1,i))],pt=[];for(let i=0;i<A.length-1;i++)for(let s=0;s<sub;s++){const t=s/sub,a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);pt.push([0,1,2].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t)));}pt.push(A[A.length-1]);
      K.loftW(pt.map(T),r,c,n||6);return pt;},
    // 折れ目のない管（輪をつなぐ）
    loftW(A,r,c,n){n=rSeg(typeof r==='function'?Math.max(...A.map((_,i)=>r(i/(A.length-1||1)))):r,n);const R=[];let u=null;for(let i=0;i<A.length;i++){const a=A[Math.max(0,i-1)],b=A[Math.min(A.length-1,i+1)],d=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);if(!u)u=Math.abs(d[1])<.9?[0,1,0]:[1,0,0];const k=u[0]*d[0]+u[1]*d[1]+u[2]*d[2];u=norm([u[0]-d[0]*k,u[1]-d[1]*k,u[2]-d[2]*k]);const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],rr=typeof r==='function'?r(i/(A.length-1)):r;
        R.push([...Array(n).keys()].map(j=>{const t=j/n*6.2832;return[0,1,2].map(q=>A[i][q]+(u[q]*Math.cos(t)+w[q]*Math.sin(t))*rr);}));}
      K.rings(R,c,true);},
    // 輪の列を面でつなぐ（raw＝もう車両の中の場所）
    rings(R,c,raw){if(!raw)R=R.map(r=>r.map(T));const f=[],C=R.map(mid),n=R[0].length;for(let i=0;i<R.length-1;i++){const m=mid([C[i],C[i+1]]);for(let k=0;k<n;k++)f.push(polyFace([R[i][k],R[i][(k+1)%n],R[i+1][(k+1)%n],R[i+1][k]],c,m));}
      const e=R.length-1,o=(a,b)=>[a[0]*2-b[0],a[1]*2-b[1],a[2]*2-b[2]];f.push(polyFace(R[0],c,C[1]),polyFace(R[e],c,C[e-1]));const p=partOf(f);P.push(p);return p;},
    // 断面 [x,下,上,半幅] の殻。S.e＝角の丸み、zc＝横のずれ
    pt(s,a,e,zc,off){const pw=v=>Math.sign(v)*Math.pow(Math.abs(v),e),yc=(s[1]+s[2])/2,ry=(s[2]-s[1])/2+(off||0);return[s[0],yc+ry*pw(Math.sin(a)),(zc||0)+(s[3]+(off||0))*pw(Math.cos(a))];},
    hull(S,c,n,e,zc){n=n||20;e=e||.7;return K.rings(S.map(s=>[...Array(n).keys()].map(k=>K.pt(s,k/n*6.2832,e,zc))),c);},
    // 殻の面に沿う薄い板：x0〜x1、角度 a0〜a1（0＝右の横、90°＝上）
    skin(S,x0,x1,a0,a1,c,e,zc,off){e=e||.7;off=off||.007;const at=x=>{let i=0;while(i<S.length-2&&(S[i+1][0]-x)*(S[0][0]<S[S.length-1][0]?1:-1)<0)i++;const a=S[i],b=S[i+1],t=(x-a[0])/((b[0]-a[0])||1);return a.map((v,k)=>k?v+(b[k]-v)*t:x);},nx=5,na=Math.max(2,Math.ceil(Math.abs(a1-a0)/.3)),f=[];
      for(let i=0;i<nx;i++)for(let j=0;j<na;j++){const X=[x0+(x1-x0)*i/nx,x0+(x1-x0)*(i+1)/nx].map(at),A=[a0+(a1-a0)*j/na,a0+(a1-a0)*(j+1)/na],q=[K.pt(X[0],A[0],e,zc,off),K.pt(X[1],A[0],e,zc,off),K.pt(X[1],A[1],e,zc,off),K.pt(X[0],A[1],e,zc,off)];f.push(polyFace(q.map(T),c,T([(x0+x1)/2,(X[0][1]+X[0][2])/2,zc||0])));}
      const p=partOf(f);P.push(p);return p;},
    top(S,x){let i=0;while(i<S.length-2&&S[i+1][0]<x)i++;const a=S[i],b=S[i+1],t=(x-a[0])/((b[0]-a[0])||1);return a[2]+(b[2]-a[2])*t;},
    box(x0,y0,z0,x1,y1,z1,c){const q=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],r=q.map(p=>[p[0],p[1],z1]);return K.rings([q,r],c);},
    // 面取りした箱
    cbox(x0,y0,z0,x1,y1,z1,b,c){const r=(z,k)=>[[x0+b*k,y0],[x1-b*k,y0],[x1,y0+b*k],[x1,y1-b*k],[x1-b*k,y1],[x0+b*k,y1],[x0,y1-b*k],[x0,y0+b*k]].map(p=>[p[0],p[1],z]),s=(z,i)=>[[x0+i+b,y0+i],[x1-i-b,y0+i],[x1-i,y0+i+b],[x1-i,y1-i-b],[x1-i-b,y1-i],[x0+i+b,y1-i],[x0+i,y1-i-b],[x0+i,y0+i+b]].map(p=>[p[0],p[1],z]),g=Math.sign(z1-z0)*b*.7;return K.rings([s(z0,b*.7),s(z0+g,0),s(z1-g,0),s(z1,b*.7)],c);},
    // 輪郭 O を d だけ押し出した板
    plate(O,d,c){return K.rings([O,O.map(p=>[p[0]+d[0],p[1]+d[1],p[2]+d[2]])],c);},
    bolt(p,d,r,c){K.tube(p,[p[0]+d[0],p[1]+d[1],p[2]+d[2]],r||.011,c||'#c4c8ca',6);},
    glow(p,q,r,c,n){P.push(cyGlow(cyTube(T(p),T(q),r,c,n||16)));},
    // 縁付きの丸い灯り（x の向き）
    lamp(x,y,z,r,d,c){K.tube([x-d,y,z],[x-d*.35,y,z],r*.78,'#1e1f21',16);K.tube([x-d*.4,y,z],[x,y,z],r,'#1e1f21',20);K.tube([x-.004,y,z],[x+.012,y,z],r*1.06,c||'#b8bcbe',20);K.glow([x+.008,y,z],[x+.016,y,z],r*.88,'#fff2c4',20);K.tube([x+.015,y-r*.85,z],[x+.018,y+r*.85,z],.004,'#c8c0a0',4);K.tube([x+.014,y,z],[x+.02,y,z],r*.2,'#e8dcb0',10);}};
  return K;}

/* ---- 車輪 ---- 軸は z。左右とも同じ形 */
const CYWM=new Map();
function cyWheel(t,R,w,k){if(k==null)k=cyOpt('cywh');if(!k||t==='tritrk')return null;const key=[k,t,R.toFixed(2),w.toFixed(2),HULL].join();let m=CYWM.get(key);if(m)return m;const P=cyWheelP(k,t,R,w);if(CYWM.size>30)CYWM.clear();m={wheel:fillMesh(mkMesh(),P,{}),fender:tireMesh(t,R,w).fender};m.wheel.nc=cyRub();CYWM.set(key,m);return m;}
// ゴムの色（塗らない）
const cyRub=()=>[TRUB,TRUB2].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
// 今までのハンドルを、軸が前にある骨格に付けるとき：握りは乗る人の手の所のまま、柱だけ伸ばす
const cyBarDx=q=>q.D===FRONT&&cyBd()?.06-cyHb():0,cyBarT=(v,dx)=>dx?[v[0]-dx*clamp(-v[0]/.13,0,1),v[1],v[2]]:v;
/* ---- 前の形を3つ足す（丸目以外） ---- */
const CYFR3={rally:'砂漠競走の高い塔',twin:'横に並ぶ二つ目',slit:'細い光の帯'};

/* ---- 選ぶボタン（部品の形をそのまま小さく描いた絵） ---- */
const CYAC2={crash:'エンジンを守る管',fog:'補助灯（左右）',troll:'フォークの工具袋',tbag:'タンクの上のかばん',bags:'革の横かばん',cases:'金属の横箱',rack:'後ろの荷台',roll:'巻いた寝袋（荷台付き）',flag:'長い旗'};
function cyIcon(kind,k){const key='cy_'+kind+'_'+k;if(THUMB[key])return THUMB[key];const P=[],K=cyKit(P,v=>[v[2],v[1],v[0]]),ac=CFG.cyac;try{withCol('#a8452c',()=>{
    if(kind==='cytk')cyTank(K,k);else if(kind==='cyst')cySeat(K,k,false);
    else if(kind==='cyex')cyExhaust(cyKit(P,v=>[-v[0],v[1]*.6,v[2]]),[[.2,.75,.09],[-.12,.75,.09]],k);
    else if(kind==='cywh'){const T=v=>[v[2],v[1],-v[0]];for(const p of k?cyWheelP(k,'military',.45,.2):cyDiscs(cyHubS(cySymm(tireParts('military',.45,.2)),.1),.45,.1)){P.push(partOf(p.faces.map(f=>polyFace(f.v.map(T),f.c,null)).map((f,i)=>{const n=T(p.faces[i].n);f.n=n;f.s=shadeOf(n);return f;})));}}
    else{CFG.cyac=[k];if(k==='crash')cyCrash(cyKit(P,v=>[v[2],v[1]*.6,v[0]]));else if(k==='tbag')cyTankBag(K,'');else cyLuggage(K,true);}});
    for(const p of P)if(p.sm)for(const f of p.faces)f.ns=1;return THUMB[key]=thumbFromParts(P,0,0,0);}catch(e){console.error(e);return'';}finally{if(ac)CFG.cyac=ac;else delete CFG.cyac;}}
