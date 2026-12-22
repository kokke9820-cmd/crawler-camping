'use strict';
const CKUI={};   // 選んだ操縦室の小窓（中身は後から読む js/cab-ui.js が入れる）
/* ==== 操縦室の大きさと席の数を自由に選ぶ（作者の指示 2026-12-22「席数を最大でマスのサイズまでにして数は選べるようにして」） ====
   種類の名前に、大きさと席の数を入れる：bridge_ex_5x2s7＝建設機械・横5×奥2マス・7席。
   前からある大きさ（1人用〜4人用・ゆったり2座席）と同じ組み合わせは、前の名前のまま（保存した車両も形も変わらない）。
   それ以外は、名前が初めて使われたときに作る（ITEMS の後ろに控えの表を置く）。だから、保存・型・載せた車両のどこから呼ばれても開ける。
   形は、前からある操縦室の形の一覧（op）から作る：
     ・横に足りない分は、副操縦席の列（CKCUT の間）をくり返し、またがる物は長さを伸ばす
     ・席の列の数と奥行きが同じときは浅い卓（1・2人用の形）、奥に余りがあるときは深い卓（3・4人用の形）
     ・席は、操縦者の席 → その両どなり → 前の列がいっぱいになったら後ろの列（両端から。真ん中は通り道）
     ・海図台・工具箱・消火器は、後ろの壁ぎわの席の無い所にだけ置く
   start.js の組み立てで使うので、start.js より前に読む。 */
const CKRX=/^(bridge(?:_(?:ex|dump|tank|ship|bus))?)_(\d)x(\d)s(\d+)$/;
const CKMAX={w:6,d:3},ckMinOf=st=>st==='bridge_bus'?[2,2]:[1,1];
const CKDRV={bridge:[0,0,0,1,1],bridge_ship:[0,0,0,1,1]};                  // 操縦者の列（元の形の何人用か → 列）
const CKREAR={bridge:1.585,bridge_ex:1.755,bridge_dump:1.85,bridge_tank:1.545,bridge_ship:1.735,bridge_bus:9};
const ckBaseKey=(st,n)=>st==='bridge_bus'?'bridge_bus2':CKKEY(st,n);
// 大きさと席の数 → 種類の名前
function ckKey(st,w,d,s){const m=ckMinOf(st);w=clamp(w,m[0],CKMAX.w);d=clamp(d,m[1],CKMAX.d);s=clamp(s,1,w*d);
  for(const n of st==='bridge_bus'?[2]:[1,2,3,4]){const k=ckBaseKey(st,n),c=CKDEF[k];if(c.w===w&&c.d===d&&c.n===s)return k;}return st+'_'+w+'x'+d+'s'+s;}
// 種類の名前 → {st,w,d,s}。操縦室でなければ null
function ckInfo(t){const m=CKRX.exec(t);if(m)return{st:m[1],w:+m[2],d:+m[3],s:+m[4]};const c=Object.prototype.hasOwnProperty.call(CKDEF,t)&&CKDEF[t];return c?{st:c.st,w:c.w,d:c.d,s:c.n}:null;}
const CKREC={};
function ckRec(k){if(CKREC[k])return CKREC[k];const K=new FdKit([],k,1,ITEMS[k]);CKDEF[k].build(...['B','P','C','M','Q'].map(m=>(...a)=>{K[m](...a);}));return CKREC[k]=K.o;}
// op をずらす・伸ばす（横 da・縦 dy・奥 db）。xa・xb は1つの座標の写し方
function ckMap(p,fa,fb,dy){const q=Object.assign({},p);dy=dy||0;const a=p.a;
  if(p.k==='B')q.bb=[fa(p.bb[0]),p.bb[1]+dy,fb(p.bb[2]),fa(p.bb[3]),p.bb[4]+dy,fb(p.bb[5])];
  else if(p.k==='P')q.a=[fa(a[0]),fb(a[1]),a[2],a[3]+dy,a[4]+dy,a[5]];
  else if(p.k==='C')q.a=[fa(a[0]),fb(a[1]),fa(a[2]),fb(a[3]),a[4]+dy,a[5],a[6]];
  else if(p.k==='M')q.a=[fa(a[0]),a[1]+dy,fb(a[2]),fa(a[3]),a[4]+dy,fb(a[5]),a[6]];
  else if(p.k==='Q'){q.pr=p.pr.map(([b,y])=>[fb(b),y+dy]);q.a=[fa(a[0]),fa(a[1])];}
  const K=new FdKit([],'',1,{});ckEmit([q],K);return K.o[0];}
function ckEmit(O,K){for(const p of O){const a=p.a;if(p.k==='B')K.B(...p.bb,p.c,p.o);else if(p.k==='P')K.P(...a,p.c,p.o);else if(p.k==='C')K.C(...a,p.c);else if(p.k==='M')K.M(...a,p.c);else if(p.k==='Q')K.Q(p.pr,a[0],a[1],p.c,p.o);}}
const ckSh=(p,da,db,dy)=>ckMap(p,x=>x+(da||0),x=>x+(db||0),dy);
const ckMid=p=>(p.bb[0]+p.bb[3])/2;
// 横に並んだ画面を、幅に合う数で並べ直す（高さ y0〜y1・壁から b1 まで。x0〜x1 に敷く）
function ckRow(ops,y0,y1,b1,x0,x1){const inn=p=>p.bb[1]>=y0&&p.bb[4]<=y1&&p.bb[5]<=b1&&p.bb[3]-p.bb[0]<1.02,A=ops.filter(inn),fr=A.filter(p=>p.k==='B'&&p.bb[3]-p.bb[0]>.5&&!A.some(q=>q!==p&&q.bb[0]<p.bb[0]&&q.bb[3]>p.bb[3])).sort((a,b)=>a.bb[0]-b.bb[0]);if(fr.length<2)return null;
  const T=fr.map(f=>A.filter(p=>p.bb[0]>=f.bb[0]-.001&&p.bb[3]<=f.bb[3]+.001)),fw=fr[0].bb[3]-fr[0].bb[0],k=Math.floor((x1-x0+.02)/(fw+.015)),pt=(x1-x0-fw)/(k-1),put=[];for(let j=0;j<k;j++){const i=j%fr.length;for(const p of T[i])put.push(ckSh(p,x0+pt*j-fr[i].bb[0]));}return{rest:ops.filter(p=>!inn(p)),put};}
/* 組み立て：{ops,slots}。席の場所は slots の順（はじめが操縦者） */
function ckBuild(st,w,d,s){const bus=st==='bridge_bus',R=Math.ceil(s/w),roomy=!bus&&w>2&&R<d,n0=bus?2:roomy?Math.min(w,4):Math.min(w,2),key=ckBaseKey(st,n0),D0=CKDEF[key],W0=D0.w,dd=D0.d,n=w-W0,ext=d-dd;
  let ops=ckRec(key).slice();const S0=D0.slots,lo=st==='bridge_ship'?.29:bus?.36:.14,hi=bus?.45:.5,ha=bus?.41:st==='bridge_dump'?.36:.47;
  // 1 席を取り分ける
  const seat=S0.map(([a,b,y])=>{const A=[];ops=ops.filter(p=>{const q=p.bb,ok=q[0]>=a-ha&&q[3]<=a+ha&&q[2]>=b-lo-.004&&q[5]<=b+hi&&q[4]<=1.7&&(q[4]>.05||q[3]-q[0]>.3&&q[5]-q[2]>.3);if(ok)A.push(p);return!ok;});return A;});
  // 2 後ろの壁ぎわの物を取り分ける
  const cutR=CKREAR[st],isR=p=>p.bb[2]>=cutR&&p.bb[3]-p.bb[0]<1.05&&p.bb[1]<1.5;let rear=[];
  if(roomy)ops=ops.filter(p=>{if(!isR(p))return true;rear.push(p);return false;});
  const rn=roomy?n0:w>3?4:3,rW=bus?0:CKDEF[ckBaseKey(st,rn)].w;if(!roomy&&!bus&&d>1)rear=ckRec(ckBaseKey(st,rn)).filter(isR);
  // 3 横に伸ばす
  const dump=st==='bridge_dump',[c0,c1]=bus?[-1,.715]:roomy?(dump?[2.075,2.97]:[W0-2.04,W0-1.04]):dump?[1.1,1.9]:[W0-1.06,W0-.1];
  if(n>0){const o=[];let re=null;if(st==='bridge'&&roomy)re=ckRow(ops,.95,1.32,.17,.16,w-.16);else if(st==='bridge_ship')re=ckRow(ops,2.01,2.25,.23,dd===2?.86:.44,w-(dd===2?.86:.44));if(re)ops=re.rest;for(const p of ops){const q=p.bb,m=ckMid(p);if(q[3]-q[0]>1.02||q[0]<c0&&q[3]>c1){o.push(ckMap(p,x=>x>=(bus?c1:c1-.4)?x+n:x,x=>x));continue;}if(m<c0)o.push(p);else if(m<c1)for(let j=0;j<=n;j++)o.push(ckSh(p,j));else o.push(ckSh(p,n));}ops=re?o.concat(re.put):o;}
  const F=[];S0.forEach(([a,b,y],i)=>{const add=da=>F.push({a:a+da,b,y,A:seat[i],a0:a,b0:b});if(n<=0||a<c0)add(0);else if(a<c1)for(let j=0;j<=n;j++)add(j);else add(n);});F.sort((p,q)=>p.a-q.a);
  // 4 奥へ伸ばす：床・手すりは長く、後ろの柱は後ろへ、溝や屋根の桟は続ける
  if(ext>0){const cut=dd===1?.86:bus?1.95:1.6,len=dd===1?.6:.9,o=[],rib={};for(const p of ops){const q=p.bb;
      if(dump&&q[3]<.26){o.push(p);continue;}
      if(q[2]>=cut){o.push(ckSh(p,0,ext));if(q[3]-q[0]>.6*w&&q[5]-q[2]<.07&&q[4]-q[1]<.05&&q[1]<.4&&!dump)o.push(p);}
      else if(q[5]>cut&&q[5]-q[2]>len&&!(q[3]-q[0]>.15&&q[3]-q[0]<.5&&q[4]-q[1]>.05&&q[1]<1.2))o.push(ckMap(p,x=>x,x=>x>=cut-.02?x+ext:x));else o.push(p);
      if(q[3]-q[0]>.6*w&&q[5]-q[2]<=.07&&q[4]-q[1]<=.08)(rib[q[1].toFixed(2)+p.c]=rib[q[1].toFixed(2)+p.c]||[]).push(p);}
    for(const k in rib){const L=rib[k].sort((a,b)=>a.bb[2]-b.bb[2]);if(L.length<2)continue;const z=L[L.length-1],pt=z.bb[2]-L[L.length-2].bb[2];if(pt<.05||pt>.6)continue;const end=d-(dd-z.bb[5]);for(let j=1;z.bb[5]+pt*j<end+.02;j++)if(!o.some(p=>p.k===z.k&&p.c===z.c&&Math.abs(p.bb[2]-z.bb[2]-pt*j)<.03&&Math.abs(p.bb[1]-z.bb[1])<.01&&p.bb[3]-p.bb[0]>.6*w))o.push(ckSh(z,0,pt*j));}
    ops=o;}
  // 5 席を置く
  let dc=(CKDRV[st]||[])[n0]||0;if(bus)dc=w-1;const front=[...Array(w).keys()].sort((p,q)=>Math.abs(p-dc)-Math.abs(q-dc)||q-p),slots=[],T=bus?F[0]:F[w-1],back=Math.max(...T.A.map(p=>p.bb[5]))-T.b0;
  const f0=bus&&R>=d?-.37:0,sb0=T.b+f0,pt=R>1?Math.min(1.05,(d+(bus?.08:.04)-back-sb0)/(R-1)):0,occ=[];
  for(const c of front.slice(0,Math.min(s,w))){const f=F[c];for(const p of f.A)ops.push(ckSh(p,f.a-f.a0,f0));slots.push([f.a,f.b+f0,f.y,'sit']);if(f.b+back>d-.5)occ.push([f.a,f.b-.45]);}
  const edge=[];for(let i=0;i<w;i++)edge.push(i%2?w-1-(i>>1):i>>1);
  for(let r=1;r<R;r++)for(const c of edge.slice(0,Math.min(w,s-w*r))){const a=F[c].a,b=sb0+pt*r;for(const p of T.A)ops.push(ckSh(p,a-T.a0,b-T.b0));slots.push([a,b,T.y,'sit']);occ.push([a,b-.5]);}
  // 6 後ろの壁ぎわの物：つながった物ごとにまとめて、席と重ならない所だけ
  if(rear.length){const G=[];for(const p of rear.sort((a,b)=>a.bb[0]-b.bb[0])){const g=G[G.length-1];if(g&&p.bb[0]<g.x1+.06){g.P.push(p);g.x1=Math.max(g.x1,p.bb[3]);}else G.push({P:[p],x0:p.bb[0],x1:p.bb[3]});}
    G.sort((a,b)=>(b.x1-b.x0)-(a.x1-a.x0));const put=[],fl=dump?(roomy?.3:.16):.012;
    for(const g of G){const y0=Math.min(...g.P.map(p=>p.bb[1])),b0=Math.min(...g.P.map(p=>p.bb[2]))+d-2,da=(g.x0+g.x1)/2<rW/2?0:w-rW,x0=g.x0+da,x1=g.x1+da;
      if(x0<-.01||x1>w+.01||put.some(q=>x0<q[1]+.03&&x1>q[0]-.03)||occ.some(([a])=>x0<a+.4&&x1>a-.4&&occ.some(([a2,b2])=>a2===a&&b2+.95>b0)))continue;
      const dy=y0>.05?fl-y0+(y0<.5?.0:0):fl>.05?fl-y0:0;put.push([x0,x1]);for(const p of g.P)ops.push(ckSh(p,da,d-2,g.P.length<9||fl>.05?dy:0));}}
  return{ops,slots};}
// 名前から種類を作る
function ckMake(t){const c=ckInfo(t);if(!c)return;const m=ckMinOf(c.st);if(c.w<m[0]||c.d<m[1]||c.w>CKMAX.w||c.d>CKMAX.d||c.s<1||c.s>c.w*c.d)return;
  let G;const g=()=>G||(G=ckBuild(c.st,c.w,c.d,c.s)),nm=c.st==='bridge_bus'?'ゆったり':CKSTY[c.st],area=c.w*c.d,b=CKDEF[ckBaseKey(c.st,2)];
  const d={name:'操縦室・'+nm+' '+c.w+'×'+c.d+'・'+c.s+'席',cat:'操縦室',w:c.w,d:c.d,col:CKCOL[c.st]||ITEMS.bridge_bus2.col,wt:+(.45*area-.03*(area-c.s)+.4).toFixed(2),pw:c.s>2?2:1,cf:ITEMS[ckBaseKey(c.st,2)].cf,station:'運転',cockpit:{st:c.st,n:c.s,free:1},
    use:{on:true,get slots(){return g().slots;}},build(B,P,C,M,Q){ckEmit(g().ops,{B,P,C,M,Q});}};
  Object.defineProperty(ITEMS,t,{value:d,enumerable:false,configurable:true,writable:true});
  if(FDX[ckBaseKey(c.st,2)])FDX[t]=FDX[ckBaseKey(c.st,2)];if(c.st==='bridge_bus')FDNP.add(t);
  if(typeof JOBS!=='undefined'&&JOBS.driver&&!JOBS.driver.furn.includes(t))JOBS.driver.furn.push(t);
  return d;}
Object.setPrototypeOf(ITEMS,new Proxy(Object.create(Object.prototype),{get(o,k,r){return typeof k==='string'&&k.startsWith('bridge')&&CKRX.test(k)?ckMake(k):Reflect.get(o,k);},has(o,k){return typeof k==='string'&&k.startsWith('bridge')&&CKRX.test(k)&&!!ckMake(k)||Reflect.has(o,k);}}));
/* 浮き止め：自由な大きさの操縦室は表（FST）を持たないので、作ったときに調べる。床・壁・天井とつながっていない塊を、
   近い部品（12cm まで）へ寄せ、遠いときは細い支えでつなぐ */
function ckHold(g){const e=.004,bx=g.map(p=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const f of p.f)for(const v of f.v)for(let q=0;q<3;q++){if(v[q]<b[q])b[q]=v[q];if(v[q]>b[q+3])b[q+3]=v[q];}return b;});
  const n=g.length,ok=new Uint8Array(n),hit=(a,b)=>b[0]<=a[3]+e&&b[3]>=a[0]-e&&b[1]<=a[4]+e&&b[4]>=a[1]-e&&b[2]<=a[5]+e&&b[5]>=a[2]-e,flood=(S,mk)=>{const o=S.slice();for(const i of S)mk[i]=1;while(S.length){const a=bx[S.pop()];for(let i=0;i<n;i++)if(!mk[i]&&!ok[i]&&hit(a,bx[i])){mk[i]=1;S.push(i);o.push(i);}}return o;};
  const st=[];for(let i=0;i<n;i++)if(bx[i][1]<.03||bx[i][2]<.02||bx[i][4]>2.3)st.push(i);{const Q=st;for(const i of Q)ok[i]=1;while(Q.length){const a=bx[Q.pop()];for(let i=0;i<n;i++)if(!ok[i]&&hit(a,bx[i])){ok[i]=1;Q.push(i);}}}
  for(let t=0;t<60;t++){const i0=ok.indexOf(0);if(i0<0)break;const C=flood([i0],new Uint8Array(n));let m=null;
    for(const i of C)for(let j=0;j<n;j++)if(ok[j]){const a=bx[i],b=bx[j],d=[0,1,2].map(q=>b[q]>a[q+3]?b[q]-a[q+3]:a[q]>b[q+3]?b[q+3]-a[q]:0),l=Math.hypot(...d);if(!m||l<m.l)m={l,d,i,j};}
    if(!m){for(const i of C)ok[i]=1;continue;}
    if(m.l<.12){const d=m.d.map(v=>v+Math.sign(v)*.004);for(const i of C){for(const f of g[i].f){f.v=f.v.map(v=>[v[0]+d[0],v[1]+d[1],v[2]+d[2]]);if(f.fc)f.fc=f.fc.map((x,q)=>x+d[q]);}for(let q=0;q<3;q++){bx[i][q]+=d[q];bx[i][q+3]+=d[q];}}}
    else{const a=bx[m.i],b=bx[m.j],p=[0,1,2].map(q=>(Math.max(a[q],Math.min(b[q],a[q+3]))+Math.min(a[q+3],Math.max(b[q+3],a[q])))/2),r=p.map((v,q)=>v+m.d[q]+Math.sign(m.d[q])*.01);g.push({f:fdTube([p,r],.012,8,'#3a3e42'),sm:1});}
    for(const i of C)ok[i]=1;}}
{const _h=fdHold;fdHold=function(g,t,k){if(CKRX.test(t)){try{ckHold(g);}catch(e){console.warn('操縦室の浮き止めに失敗：'+t,e);}return;}return _h.apply(this,arguments);};}
