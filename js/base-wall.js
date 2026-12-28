'use strict';
/* ==== 荒野の基地の壁・門・武器の台（作者の決定 2026-12-27「すべておすすめで」） ====
   ・壁は、引いた線を 4〜8m の1枚ずつに分けて建てる。1枚は建物の場所 s（js/base.js の house）と同じ形で、名札 s.b だけが違う。建材を運ぶ・建つ・もどす・消すは、建物の仕組みがそのまま働く
     形は js/base-wall-form.js。名札：d_s:長さ 廃材の板・d_k:長さ 鋼板・d_c:長さ コンクリート・d_g:長さ 門・g_武器の名前 武器の台。s.n＝同じ線の番号・s.sl＝1 なら上辺がなめらか、無ければ段でそろえる
     l_s・l_k・l_c はしご（壁の線の上に置き、いちばん近い壁の内側に掛かる）
   ・数字は js/price.js の PX.wallB（t 1mの建材・hp 1枚の丈夫さ・mm 厚さ・y 高さ）と PX.base の gate・stand・brk
   ・傷むと、建材 m とできた割合 p が一緒に減り、上から欠けていく。.35 より減ると破れて通れる。基地に建材を置いてあれば、近くに止まっている間に自動で直る
   ・普通の生き物は壁で止まり、すき間を探して壁沿いに回る。噛む力が PX.base.brk 以上の大きい物は、壁をたたいて壊す。ヤマセオイとソコヌシは踏みつぶして通る
   ・門は、車両と人が近づくと開き、離れると閉じる
   ・武器の台は、残した人が1人ずつ登って撃つ。強さと撃つ間は、車両の武器と同じ（WSTAT）。台の上の人は襲われない
   ・はしごの付いた壁は、残した人が登って歩廊を歩ける。スーツと銃のある人は、上から撃つ。上の人は襲われない。何もないときは、手の空いた1人が見張りに立つ
   襲われるのは、車両が基地のそばにいる間だけ（前からの決まり） */
const FWK={s:'廃材の板',k:'鋼板の壁',c:'コンクリートの壁',g:'門'},fwIs=s=>!!s.b&&s.b[0]==='d'&&s.b[1]==='_',fwGun=s=>!!s.b&&s.b[0]==='g'&&s.b[1]==='_',fwGate=s=>!!s.b&&s.b.startsWith('d_g'),fwLad=s=>!!s.b&&s.b[0]==='l'&&s.b[1]==='_',fwLen=id=>+id.slice(4),fwT=id=>id[2];
const fwGuns=()=>Object.keys(WSTAT).filter(k=>ITEMS[k]&&k!=='sponson'&&!k.startsWith('arm_')&&ITEMS[k].tab==='武装'&&ITEMS[k].turn);
const FWBRK=.35,fwUp=s=>(s.p||0)>=FWBRK; // 立っている（通れない）か
// 武器の台：鋼の足場。後ろ（-x）にはしご、上の面に武器と人
const FWS={y:2.7},fwBox=t=>{const d=ITEMS[t];return{l:Math.max(3.2,d.w+2.2),w:Math.max(2.6,d.d+1)};};
function fwStand(t){const{l,w}=fwBox(t),P=[],B=(x0,y0,z0,x1,y1,z1,c)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c)),R=(a,b,q,c)=>P.push(beamPart(a,b,q,c)),X=l/2,Z=w/2,Y=FWS.y,d='#59636a',c='#8a7f6a';
 for(const x of[-X+.15,X-.15])for(const z of[-Z+.15,Z-.15]){B(x-.3,-3,z-.3,x+.3,.15,z+.3,'#8a8376');B(x-.11,.15,z-.11,x+.11,Y-.14,z+.11,d);}
 for(const z of[-Z+.15,Z-.15]){R([-X+.2,.3,z],[X-.2,Y-.3,z],.08,d);R([X-.2,.3,z],[-X+.2,Y-.3,z],.08,d);}for(const x of[X-.15])R([x,.3,-Z+.2],[x,Y-.3,Z-.2],.08,d);
 B(-X,Y-.16,-Z,X,Y-.04,Z,d);for(let i=0,n=Math.round(l/.4);i<n;i++)B(-X+l*i/n+.01,Y-.04,-Z,-X+l*(i+1)/n-.01,Y,Z,i%2?c:shadeHex(c,.9));
 // 手すりは低く、前は防弾の板。後ろの真ん中ははしごの口
 for(const z of[-Z+.04,Z-.04]){for(const x of[-X+.05,-X+l*.4])B(x-.03,Y,z-.03,x+.03,Y+.95,z+.03,d);B(-X,Y+.9,z-.03,-X+l*.42,Y+.97,z+.03,d);B(-X,Y+.45,z-.02,-X+l*.42,Y+.5,z+.02,d);}
 B(X-.06,Y-.5,-Z,X+.02,Y+.38,Z,'#7f8a8c');for(const z of[-Z,-.05,Z-.1])B(X+.02,Y-.5,z,X+.07,Y+.38,z+.1,d);
 for(const z of[-.28,.28])B(-X-.1,0,z-.03,-X-.04,Y+.9,z+.03,d);for(let y=.3;y<Y;y+=.32)B(-X-.09,y,-.28,-X-.05,y+.04,.28,shadeHex(d,1.2));
 B(-X+.12,Y,Z-.75,-X+.62,Y+.42,Z-.2,'#5f6a48');B(-X+.12,Y+.42,Z-.75,-X+.62,Y+.47,Z-.2,'#4a5438');return P;}
// 武器：動かない所と回る所に分ける。台の上の面のまん中（前寄り）が原点
const FWG=new Map();
function fwGunB(t){let G=FWG.get(t);if(G)return G;const d=ITEMS[t],out=[],RS=[],o0=ROTSINK,sc=CRANES.slice();ROTSINK=RS;try{buildItemParts({id:-77,t,i:0,j:0,lv:0,r:0},out);}finally{ROTSINK=o0;CRANES.length=0;CRANES.push(...sc);}
 const b=fwBox(t),x0=b.l/2-d.w/2-.25,M=M4.tr(x0-(d.w/2-L/2),FWS.y-lvY(0),-(d.d/2-W/2));for(const p of out)xfPartM(p,M);let ht=.5;const R=RS.map(e=>{let y=-1e9;for(const p of e.parts||[])for(const f of p.faces||[])for(const v of f.v||[])y=Math.max(y,v[1]);ht=Math.max(ht,y-lvY(0));return{parts:e.parts,pv:e.pivot,xf:e.xf?M4.mul(M,e.xf):M,mesh:null};});
 G={t,out,R,x:x0,y:FWS.y+ht*.8,reach:d.w*.7};FWG.set(t,G);return G;}
{const o0=bahOf;bahOf=function(id){if(typeof id!=='string'||id[1]!=='_'||!'dgl'.includes(id[0]))return o0(id);let B=BAB.S.get(id);if(B)return B;let P,l,w,h,name;
  if(id[0]==='d'){const t=fwT(id);l=fwLen(id);if(!FWK[t]||id[3]!==':'||!(l>=1&&l<=30))return null;P=fwParts(t,l);w=t==='c'?1.4:t==='g'?1.2:.5;h=PX.wallB[t].y;name=FWK[t];}
  else if(id[0]==='l'){const t=id[2];if(!'skc'.includes(t)||id.length!==3)return null;P=fwLadder(t,fwWalk(t));l=.7;w=.6;h=fwWalk(t);name='はしご';}
  else{const t=id.slice(2);if(!fwGuns().includes(t))return null;const b=fwBox(t);P=fwStand(t).concat(fwGunB(t).out);l=b.l;w=b.w;h=FWS.y+1;name=ITEMS[t].name;}
  const T=geomFromParts(P,{}).T.slice();B={r:{id,name,g:[T,T,T],box:[-l/2,0,-w/2,l/2,h,w/2],L:l,W:w},m:[]};BAB.S.set(id,B);return B;};
 const n0=bahNeed;bahNeed=function(id){if(typeof id==='string'&&id[1]==='_'){if(id[0]==='d')return Math.max(.1,Math.round(PX.wallB[fwT(id)].t*fwLen(id)*100)/100);if(id[0]==='g')return PX.base.stand;if(id[0]==='l')return PX.base.lad;}return n0(id);};
 const c0=bahCost;bahCost=function(id){return typeof id==='string'&&id[0]==='g'&&id[1]==='_'?ecItem(id.slice(2)):c0(id);};}
/* ---- 線を壁に、壁の途中を門に ---- */
// P：角の点。返すのは1枚ずつの場所。外側（+z）は、基地の中心と反対へ向ける
function fwLine(b,P,t,sl){const o=[],n=Date.now()%1e9;let sg=0;for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i];sg+=(a[0]-b.x)*(c[1]-b.z)-(c[0]-b.x)*(a[1]-b.z);}const fl=sg>0;
 for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i],D=Math.hypot(c[0]-a[0],c[1]-a[1]);if(D<1.5)continue;const k=Math.max(1,Math.round(D/6)),l=clamp(Math.ceil(D/k*2)/2,1,30),h=Math.atan2(c[1]-a[1],c[0]-a[0])+(fl?Math.PI:0);for(let j=0;j<k;j++){const u=(j+.5)/k,id=`d_${t}:${l}`;o.push({k:'house',b:id,x:a[0]+(c[0]-a[0])*u,z:a[1]+(c[1]-a[1])*u,a:h,l,w:bahOf(id).r.W,n,...(sl?{sl:1}:{})});}}return o;}
const fwEnds=s=>{const c=Math.cos(s.a)*s.l/2,n=Math.sin(s.a)*s.l/2;return[[s.x-c,s.z-n],[s.x+c,s.z+n]];};
// 壁の (x,z) に、幅 w の門を開ける。返すのは [消す壁, 足す物]。できなければ理由
function fwCut(A,x,z,w){const S=A.filter(s=>fwIs(s)&&!fwGate(s));let t=null,m=12;for(const s of S){const[p,q]=fwEnds(s),d=fwSeg(x,z,p,q);if(d<m){m=d;t=s;}}if(!t)return'壁の上を押します';
 const c=Math.cos(t.a),n=Math.sin(t.a),U=s=>(s.x-t.x)*c+(s.z-t.z)*n,V=s=>Math.abs(-(s.x-t.x)*n+(s.z-t.z)*c),L=S.filter(s=>V(s)<.6&&Math.abs(Math.sin(s.a-t.a))<.03).sort((p,q)=>U(p)-U(q));let i=L.indexOf(t),j=i;while(i>0&&U(L[i])-U(L[i-1])<(L[i].l+L[i-1].l)/2+.6)i--;while(j<L.length-1&&U(L[j+1])-U(L[j])<(L[j].l+L[j+1].l)/2+.6)j++;
 const R=L.slice(i,j+1),u0=U(R[0])-R[0].l/2,u1=U(R[R.length-1])+R[R.length-1].l/2;if(u1-u0<w)return`壁が${Math.ceil(w)}mより短いです`;const g=clamp((x-t.x)*c+(z-t.z)*n,u0+w/2,u1-w/2),at=u=>[t.x+c*u,t.z+n*u],del=[],add=[];
 for(const s of R){const a=U(s)-s.l/2,e=U(s)+s.l/2;if(e<=g-w/2+.05||a>=g+w/2-.05)continue;del.push(s);for(const[p,q]of[[a,g-w/2],[g+w/2,e]]){if(q-p<.6)continue;const l=clamp(Math.ceil((q-p)*2)/2,1,30),id=`d_${fwT(s.b)}:${l}`,k=s.m?Math.min(1,s.m/bahNeed(s.b)):0,[X,Z]=at((p+q)/2);add.push({k:'house',b:id,x:X,z:Z,a:s.a,l,w:s.w,n:s.n,...(s.sl?{sl:1}:{}),m:k*bahNeed(id),p:Math.min(s.p||0,k)});}}
 const[X,Z]=at(g);add.push({k:'house',b:`d_g:${w}`,x:X,z:Z,a:t.a,l:w,w:1.2,n:t.n});return[del,add];}
const fwGateW=()=>clamp(Math.ceil(vehHalf()[1]*2+3),6,30); // いま乗っている車両が通れる幅
/* ---- 高さ ---- 壁はいつも垂直で、上辺だけが変わる
   なめらか：1枚の両はしを地面の高さに合わせ、間をまっすぐ結ぶ（となりとつながる）。段：地面の高い方に合わせて水平にし、地面の差が PX.base.lev を超えた所で1段変える */
const FWSC=new WeakMap(),fwG=(x,z)=>{const t=TERDRAW,f=typeof BU!=='undefined'&&BU.on&&BU.b?BU.planH:groundH;TERDRAW=true;const y=f(x,z);TERDRAW=t;return y;};
const fwNx=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1])<1.3;
// はしどうしがつながる順に並べる。返す＝[{s,f 向き}] の列の並び（loop＝輪）
function fwChains(S){const L=S.map(s=>({s,E:fwEnds(s)})),used=new Set(),out=[],nb=(o,e)=>L.find(q=>q!==o&&!used.has(q)&&(fwNx(q.E[0],e)||fwNx(q.E[1],e)));for(let pass=0;pass<2;pass++)for(const o of L){if(used.has(o))continue;const has=e=>L.some(q=>q!==o&&(fwNx(q.E[0],e)||fwNx(q.E[1],e)));const h0=has(o.E[0]),h1=has(o.E[1]);if(!pass&&h0&&h1)continue;const C=[];let q=o,f=h0&&!h1?-1:1;while(q){used.add(q);C.push({s:q.s,f});const e=q.E[f>0?1:0],n=nb(q,e);if(!n)break;f=fwNx(n.E[0],e)?1:-1;q=n;}const a=C[0],z=C[C.length-1];C.loop=C.length>2&&fwNx(fwEnds(a.s)[a.f>0?0:1],fwEnds(z.s)[z.f>0?1:0]);out.push(C);}return out;}
function fwSeat(s){const t=performance.now(),k=s.x+','+s.z+','+s.a+','+s.l+(s.sl?'m':'');let o=FWSC.get(s);if(o&&o.k===k&&t-o.t<300)return o;const put=(q,y,g)=>FWSC.set(q,{k:q.x+','+q.z+','+q.a+','+q.l+(q.sl?'m':''),t,y,g});
 if(fwGate(s))put(s,baSeat(s)[0],0);else if(s.sl){const[p,q]=fwEnds(s),a=fwG(p[0],p[1]),b=fwG(q[0],q[1]);put(s,(a+b)/2,(b-a)/s.l);}
 else{const A=(typeof BU!=='undefined'&&BU.on&&BU.D.includes(s)?BU.D:(BA.L.find(b=>b.A.includes(s))||{A:[s]}).A).filter(q=>fwIs(q)&&!fwGate(q)&&!q.sl&&q.n===s.n);for(const C of fwChains(A)){let i=0;while(i<C.length){let hi=-1e9,lo=1e9,j=i;for(;j<C.length;j++){const y=baSeat(C[j].s)[0];if(j>i&&Math.max(hi,y)-Math.min(lo,y)>PX.base.lev)break;hi=Math.max(hi,y);lo=Math.min(lo,y);}for(;i<j;i++)put(C[i].s,hi,0);}}if(!FWSC.has(s))put(s,baSeat(s)[0],0);}
 return FWSC.get(s);}
// はしごの掛かる壁と、足もと・歩廊の高さ
const fwHost=(s,A)=>{let r=null,m=.5;for(const o of A)if(fwIs(o)&&!fwGate(o)){const d=fwSeg(s.x,s.z,...fwEnds(o));if(d<m){m=d;r=o;}}return r;};
const FWLC=new WeakMap();
function fwLadAt(s,A){const t=performance.now();let o=FWLC.get(s);if(o&&t-o.t<300&&A.includes(o.h))return o;const h=fwHost(s,A);if(!h)return null;const q=fwSeat(h),y=q.y+q.g*((s.x-h.x)*Math.cos(h.a)+(s.z-h.z)*Math.sin(h.a))+fwWalk(fwT(h.b));let Y=fwWalk(fwT(h.b)),g=0;for(let i=0;i<2;i++){const f=bsAt(s,0,fwLadZ(0,Y));g=fwG(f[0],f[1]);Y=clamp(y-g,.6,9);}FWLC.set(s,o={t,h,g,Y});return o;}
baMat=(f=>s=>{if(fwIs(s)){const q=fwSeat(s),M=M4.id();M[1]=q.g;return M4.mul(M4.mul(M4.tr(s.x,q.y,s.z),M4.ry(-s.a)),M);}return f(s);})(baMat);
/* ---- 立っている壁の表 ---- 形か傷みが変わったときだけ作り直す */
const fwSeg=(x,z,a,b)=>{const ex=b[0]-a[0],ez=b[1]-a[1],t=clamp(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1),0,1);return Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z);};
const FWL=new WeakMap();
function fwL(b){const o=FWL.get(b),t=performance.now();if(o&&o.A===b.A&&o.n===b.A.length&&t-o.t<400&&!o.d)return o.L;const L=[];for(const s of b.A)if(fwIs(s)&&fwUp(s)){const[p,q]=fwEnds(s);L.push({s,p,q,r:s.w/2,g:fwGate(s)});}FWL.set(b,{A:b.A,n:b.A.length,t,L});return L;}
const fwDirty=b=>{const o=FWL.get(b);if(o)o.d=1;};
const fwOpen=s=>fwGate(s)&&(s.p||0)>=1&&(FWO.get(s)||0)>.8;
// a→b の線が、立っている壁を横切るか。pp＝人（門は通れる）
function fwX(L,ax,az,bx,bz,pp){for(const w of L){if(w.g&&(pp||fwOpen(w.s)))continue;const[p,q]=[w.p,w.q],d=(bx-ax)*(q[1]-p[1])-(bz-az)*(q[0]-p[0]);if(Math.abs(d)<1e-9)continue;const t=((p[0]-ax)*(q[1]-p[1])-(p[1]-az)*(q[0]-p[0]))/d,u=((p[0]-ax)*(bz-az)-(p[1]-az)*(bx-ax))/d;if(t>0&&t<1&&u>-.02&&u<1.02)return w;}return null;}
const fwB=(x,z,r)=>BA.L.find(b=>Math.hypot(b.x-x,b.z-z)<(r||420)&&b.A.some(s=>fwIs(s)&&fwUp(s)));
// 2つの点の間に壁があるか（撃つ・かむ・追うの前に見る）
oaBar=(ax,az,bx,bz)=>{if(!BA.L.length)return false;const b=fwB(ax,az)||fwB(bx,bz);return!!b&&!!fwX(fwL(b),ax,az,bx,bz);};
/* ---- 通れる所 ---- */
baPass=(f=>s=>f(s)||fwLad(s)||(fwIs(s)&&(!fwUp(s)||fwOpen(s))))(baPass);
{const h0=huOk;huOk=(x,z)=>h0(x,z)&&!(BA.L.length&&(b=>b&&fwL(b).some(w=>fwSeg(x,z,w.p,w.q)<w.r+1.5))(fwB(x,z)));}
// 壁に囲まれた中か：8方向のほとんどが壁に当たる
const fwIn=(b,x,z)=>{const L=fwL(b);let n=0;for(let i=0;i<8;i++){const a=i*Math.PI/4+.1;let w=false;for(const o of L){const c=[x+Math.cos(a)*500,z+Math.sin(a)*500];if(fwX([Object.assign({},o,{g:false})],x,z,c[0],c[1])){w=true;break;}}if(w)n++;}return n>=7;};
{const s0=wldSpawn;wldSpawn=function(k,q,x,z){const b=BA.L.length&&fwB(x,z,200);if(b&&fwIn(b,x,z))return false;return s0.apply(this,arguments);};}
/* ---- 傷みと直し ---- */
const FWM={t:0,sv:0,toast:0};
function fwHurt(b,s,d,mm){const K=PX.wallB[fwGun(s)?'k':fwT(s.b)],up=fwUp(s),n=bahNeed(s.b);if(!(s.m>0))return;const k=d*(mm==null||mm>=K.mm?1:.3)/K.hp;s.m=Math.max(0,s.m-n*k);s.p=Math.min(s.p,s.m/n);FWM.sv=1;fwDirty(b);
 if(up&&!fwUp(s)){for(const q of BSP.P)if(q.wt&&q.up&&q.wt.on===s)fwDown(q);s.p=Math.min(s.p,.12);s.m=Math.min(s.m,n*.3);const[p,q]=fwEnds(s);for(let i=0;i<14;i++){const u=Math.random(),x=p[0]+(q[0]-p[0])*u,z=p[1]+(q[1]-p[1])*u;CB.fx.push({x,y:groundH(x,z)+Math.random()*2.4,z,r:.5,gr:2.2,col:[.68,.6,.5],a:.6,life:1.4,max:1.4,vy:.5});}bjSound(1);if(performance.now()-FWM.toast>5000){FWM.toast=performance.now();toast(fwGun(s)?'武器の台が壊れました':`${FWK[fwT(s.b)]}が破られました`);}}}
// 基地に置いた建材で、傷んだ壁を直す分を入れる（建つ進みは baBuild）
function fwMend(b){for(const s of b.A)if((fwIs(s)||fwGun(s))&&s.hu&&(b.st||0)>1e-6){const w=bahNeed(s.b)-(s.m||0);if(w<=1e-6){if(s.p>=1)delete s.hu;continue;}const t=Math.min(w,b.st);b.st-=t;s.m+=t;}}
{const _b=baBuild;baBuild=function(h){if(DRIVE.on&&Math.abs(VEH.v||0)<=.5&&!HU.L.some(O=>!O.dead&&O.md==='hunt'))for(const b of BA.L)if(Math.hypot(b.x-VEH.x,b.z-VEH.z)<=BA.reach)fwMend(b);const n=BA.L.map(b=>b.A.reduce((a,s)=>a+(fwIs(s)&&fwUp(s)?1:0),0));_b(h);BA.L.forEach((b,i)=>{if(b.A.reduce((a,s)=>a+(fwIs(s)&&fwUp(s)?1:0),0)!==n[i])fwDirty(b);});};}
/* ---- 生き物と壁 ---- */
const fwBig=O=>!!O.K.atk&&O.K.atk.d>=PX.base.brk;
function fwGuard(O,dt,go){const b=!TC.on&&!O.dead&&!O.gone&&BA.L.length?fwB(O.x,O.z,560):null;if(!b)return go();const L=fwL(b);
 if(O.K.gi){go();/* 巨大な物：足の下の壁と台を踏みつぶす */const F=O.ft?O.ft.map(f=>[f.p[0],f.p[2]]):[[O.x,O.z]],r=O.K.A*.3*(O.K.sc||1)+1;for(const s of b.A)if((fwIs(s)||fwGun(s))&&fwUp(s)){const[p,q]=fwEnds(s);if(F.some(f=>fwSeg(f[0],f[1],p,q)<r)){s.hu=1;fwHurt(b,s,PX.wallB[fwGun(s)?'k':fwT(s.b)].hp*1.6*dt);}}return;}
 const hunt=O.md==='hunt',P=hunt?oaNear(O):null,T=P?P.p:VEH,bar=hunt?fwX(L,O.x,O.z,T.x,T.z):null,x0=O.x,z0=O.z,r=Math.max(O.hl,O.hw)*.9;
 if(bar||O.fw&&O.fw.t>0){O.at=0;O.cd=Math.max(O.cd||0,.3);O.rc=Math.max(O.rc||0,.6);O.rs=0;}else if(O.fw&&!O.fwS){O.at=0;O.fw=null;}
 go();if(O.gone)return;
 // 中心が壁を越えたら戻し、体の幅だけ外へ押し出す
 if(fwX(L,x0,z0,O.x,O.z)){O.x=x0;O.z=z0;O.v*=.3;}let hit=null;for(const w of L){if(w.g&&fwOpen(w.s))continue;const ex=w.q[0]-w.p[0],ez=w.q[1]-w.p[1],t=clamp(((O.x-w.p[0])*ex+(O.z-w.p[1])*ez)/(ex*ex+ez*ez||1),0,1),dx=O.x-w.p[0]-ex*t,dz=O.z-w.p[1]-ez*t,d=Math.hypot(dx,dz)||.01,m=r+w.r;if(d<m){O.x+=dx/d*(m-d);O.z+=dz/d*(m-d);if(!hit||d<hit.d)hit={w,d,nx:dx/d,nz:dz/d};}}
 if(!hit){O.fwS=0;if(!bar)O.fwT=0;return;}if(!hunt){O.th=Math.atan2(hit.nz,hit.nx)+O.side*.6;return;}
 // 大きい物は、穴が体より狭ければ、となりも壊す
 if(!bar){const A=O.fwA;if(!A||Math.hypot(O.x-A[0],O.z-A[1])>1){O.fwA=[O.x,O.z];O.fwS=0;}else O.fwS=(O.fwS||0)+dt;if(!fwBig(O)||O.fwS<.6||Math.hypot(O.x-T.x,O.z-T.z)<O.hl+4)return;}
 if(fwBig(O)){/* 向き直って、たたく */const A=O.K.atk,w=hit.w.s,a=Math.atan2(-hit.nz,-hit.nx);O.v=0;O.h=cbWrap(O.h+clamp(cbWrap(a-O.h),-2.2*dt,2.2*dt));if(!O.fw)O.fw={t:0,c:.4};const f=O.fw;if(f.t>0){const q=f.t;f.t-=dt;if(q>A.t*.42&&f.t<=A.t*.42){w.hu=1;fwHurt(b,w,A.d,A.p);const x=O.x-hit.nx*r,z=O.z-hit.nz*r,y=groundH(x,z)+O.H*.45;CB.fx.push({x,y,z,r:.5,gr:1.8,col:[1,.8,.45],a:1,life:.22,max:.22,add:1});for(let i=0;i<4;i++)CB.fx.push({x:x+cbRnd(-1,1),y:y+cbRnd(-.8,.8),z:z+cbRnd(-1,1),r:.3,gr:1.6,col:[.7,.62,.5],a:.6,life:.8,max:.8,vy:.3});bjSound(.8);}if(f.t<=0){f.t=0;f.c=.6+Math.random()*.6;}}else if((f.c-=dt)<=0&&Math.abs(cbWrap(a-O.h))<.6)f.t=A.t;O.at=Math.max(0,f.t);}
 else{/* すき間を探して、壁沿いに回る。角で進めなくなったら逆へ */const sd=O.fs||(O.fs=O.side),tx=-hit.nz*sd,tz=hit.nx*sd,v=O.K.run*.45*dt,X=O.x+tx*v,Z=O.z+tz*v;if(!fwX(L,O.x,O.z,X,Z)){O.x=X;O.z=Z;}O.h=cbWrap(O.h+clamp(cbWrap(Math.atan2(tz,tx)-O.h),-6*dt,6*dt));O.ph=(O.ph+Math.min(O.K.run*.45/O.K.cyc,O.K.rate||9)*dt)%1;if(Math.hypot(O.x-x0,O.z-z0)<v*.25){if((O.fwT=(O.fwT||0)+dt)>.7){O.fs=-sd;O.fwT=0;}}else O.fwT=0;}}
{const h=huStep;huStep=function(O,dt){return fwGuard(O,dt,()=>h(O,dt));};}
/* ---- 人の通り道 ---- 壁があれば、門か壁の切れ目を通る */
// 通る点：門のまん中と前後、曲がり角の内と外、切れ目の先。点どうしが見通せるかを調べておき、いちばん近い道順の次の点へ向かう
const FWN=new WeakMap();
function fwNet(b,L){const k=L.map(w=>w.s.x.toFixed(1)+','+w.s.z.toFixed(1)).join('|');let o=FWN.get(b);if(o&&o.k===k)return o;const N=[],near=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1])<1.8;
 for(const w of L){const c=Math.cos(w.s.a),n=Math.sin(w.s.a);if(w.g)N.push([w.s.x,w.s.z],[w.s.x-n*4,w.s.z+c*4],[w.s.x+n*4,w.s.z-c*4]);
  for(const[e,f]of[[w.p,w.q],[w.q,w.p]]){const v=L.find(v=>v!==w&&(near(v.p,e)||near(v.q,e))),d=w.s.l||1,ux=(e[0]-f[0])/d,uz=(e[1]-f[1])/d;if(!v)N.push([e[0]+ux*1.8,e[1]+uz*1.8]);else{const o=near(v.p,e)?v.q:v.p,h=Math.hypot(o[0]-e[0],o[1]-e[1])||1,vx=(o[0]-e[0])/h-ux,vz=(o[1]-e[1])/h-uz,m=Math.hypot(vx,vz);if(m<1.9&&m>.01)for(const r of[2.6,-2.6]){const q=[e[0]+vx/m*r,e[1]+vz/m*r];if(!N.some(z=>near(z,q)))N.push(q);}}}}
 const E=N.map((p,i)=>N.map((q,j)=>i===j||fwX(L,p[0],p[1],q[0],q[1],1)?0:Math.hypot(p[0]-q[0],p[1]-q[1])));FWN.set(b,o={k,N,E});return o;}
bsVia=(b,p,g)=>{const L=fwL(b);if(!L.length||!fwX(L,p.x,p.z,g.x,g.z,1)){p.vi=null;return g;}const t=performance.now();if(p.vi&&t-p.vi.t<500&&Math.hypot(p.vi.x-p.x,p.vi.z-p.z)>.6)return p.vi;
 // 行き先の側から、点ごとの残りの道のりを広げる
 const{N,E}=fwNet(b,L),n=N.length,D=N.map(c=>fwX(L,c[0],c[1],g.x,g.z,1)?1e9:Math.hypot(c[0]-g.x,c[1]-g.z)),K=new Uint8Array(n);for(let q=0;q<n;q++){let i=-1;for(let j=0;j<n;j++)if(!K[j]&&(i<0||D[j]<D[i]))i=j;if(D[i]>=1e9)break;K[i]=1;for(let j=0;j<n;j++)if(E[i][j]&&D[i]+E[i][j]<D[j])D[j]=D[i]+E[i][j];}
 let r=null,m=1e9;N.forEach((c,i)=>{const d=Math.hypot(c[0]-p.x,c[1]-p.z);if(d<.7||D[i]+d>=m||fwX(L,p.x,p.z,c[0],c[1],1))return;m=D[i]+d;r=c;});p.vi=r&&{x:r[0],z:r[1],t};return p.vi||g;};
/* ---- 門 ---- 開き具合 0〜1 */
const FWO=new WeakMap();
function fwGates(dt){for(const b of BA.L){if(Math.hypot(b.x-VEH.x,b.z-VEH.z)>700)continue;for(const s of b.A)if(fwGate(s)){const[p,q]=fwEnds(s),R=vehHalf()[0],w=(s.p||0)>=1&&(fwSeg(VEH.x,VEH.z,p,q)<R+16||BSP.b===b&&BSP.P.some(o=>!o.in&&fwSeg(o.x,o.z,p,q)<4)||!!SUJ&&SUJ.P.some(o=>fwSeg(o.x,o.z,p,q)<4))?1:0,v=FWO.get(s)||0;if(v!==w){if(!v||v===1)bjSound(.25);FWO.set(s,clamp(v+(w?1:-1)*dt/1.3,0,1));}}}}
/* ---- 武器の台 ---- */
const FWGN={th:0,t:0,S:[]};// S＝飛んでいる弾
const fwYaw=new WeakMap();
const fwPos=s=>{const G=fwGunB(s.b.slice(2));return bsAt(s,Math.max(-s.l/2+.55,G.x-ITEMS[G.t].w/2-.45),0);};
const fwHot=O=>!O.dead&&!O.gone&&!(O.dg>.3)&&(O.md==='hunt'||O.K.gi&&O.rg>0),fwFoe=s=>{const r=Math.min(PX.base.gunR,WSTAT[s.b.slice(2)].r);let b=null,m=r;for(const O of HU.L){if(O.dead||O.gone||O.dg>.3||!(O.md==='hunt'||O.K.gi&&O.rg>0))continue;const d=Math.max(0,Math.hypot(O.x-s.x,O.z-s.z)-O.hl);if(d<m){m=d;b=O;}}return b;};
// 0.5秒ごと：敵がいれば、手の空いた人を台へ割り当てる。武器を持たない人が先、近い人が先
function fwMan(b){const S=b.A.filter(s=>fwGun(s)&&s.p>=1),L=S.map(s=>[s,fwFoe(s)]).filter(a=>a[1]);if(L.length)FWGN.th=performance.now();for(const p of BSP.P)if(p.gs&&(!S.includes(p.gs)||bsOff(p.c)||p.in||performance.now()-FWGN.th>6000))fwOff(p);
 for(const[s]of L.sort((x,y)=>Math.hypot(x[0].x-x[1].x,x[0].z-x[1].z)-Math.hypot(y[0].x-y[1].x,y[0].z-y[1].z))){if(BSP.P.some(p=>p.gs===s))continue;const F=BSP.P.filter(p=>!p.gs&&!p.go&&!p.car&&!bsOff(p.c)).sort((x,y)=>(oaCan(x.c)?1:0)-(oaCan(y.c)?1:0)||Math.hypot(x.x-s.x,x.z-s.z)-Math.hypot(y.x-s.x,y.z-s.z))[0];if(!F)break;F.gs=s;F.in=false;}}
/* ---- 壁の上 ---- つながった壁の歩廊を1本の道 r にする。P＝点 [x,y,z,壁]、D＝始まりからの長さ、L＝掛かっているはしご */
const FWR=new WeakMap();
function fwRuns(b){const t=performance.now();let o=FWR.get(b);if(o&&t-o.t<500&&o.A===b.A)return o.R;const R=[],H=b.A.filter(s=>fwLad(s)&&s.p>=1);if(H.length)for(const C of fwChains(b.A.filter(s=>fwIs(s)&&!fwGate(s)&&s.p>=.98))){let r=null;
  // 壁どうしは少し重なっているので、となりとの継ぎ目を1点にそろえる（そろえないと、道が折り返して人が進めなくなる）。角は、歩廊のまん中の線が交わる所
  const join=(A,B)=>{const e=A.e,a=B.a,ux=Math.cos(A.s.a),uz=Math.sin(A.s.a),vx=Math.cos(B.s.a),vz=Math.sin(B.s.a),k=ux*vz-uz*vx;let x=(e[0]+a[0])/2,z=(e[2]+a[2])/2;if(Math.abs(k)>.1){const u=((a[0]-e[0])*vz-(a[2]-e[2])*vx)/k;if(Math.abs(u)<2.5){x=e[0]+ux*u;z=e[2]+uz*u;}}e[0]=a[0]=x;e[2]=a[2]=z;};
  const end=()=>{if(r&&r.L.length){const S=r.S;for(let i=1;i<S.length;i++)join(S[i-1],S[i]);if(r.loop)join(S[S.length-1],S[0]);for(const o of S)for(const p of[o.a,o.e]){const l=r.P[r.P.length-1];r.D.push(l?r.D[r.D.length-1]+Math.hypot(p[0]-l[0],p[2]-l[2]):0);r.P.push(p);}for(const l of r.L)l.d=fwBy(r,l.s.x,l.s.z)[0];R.push(r);}r=null;};
  for(const{s,f}of C){const q=fwSeat(s),w=fwWalk(fwT(s.b)),zc=(FWW.z0+FWW.z1)/2,pt=u=>{const[x,z]=bsAt(s,u,zc);return[x,q.y+q.g*u+w,z,s];},a=pt(-f*s.l/2),e=pt(f*s.l/2);if(r&&Math.abs(r.S[r.S.length-1].e[1]-a[1])>1.2)end();if(!r)r={P:[],D:[],L:[],S:[],loop:false};r.S.push({s,a,e});
   for(const h of H){const g=fwLadAt(h,b.A);if(g&&g.h===s)r.L.push({s:h,Y:g.Y,g:g.g,d:0});}}
  if(r&&C.loop&&r.S.length===C.length)r.loop=true;end();}
 FWR.set(b,{t,A:b.A,R});return R;}
const fwOn=(r,d)=>{const n=r.D.length;let i=1;while(i<n-1&&r.D[i]<d)i++;const a=r.P[i-1],c=r.P[i],l=r.D[i]-r.D[i-1],u=l?clamp((d-r.D[i-1])/l,0,1):1;return[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,a[2]+(c[2]-a[2])*u,c[3]];};
// (x,z) にいちばん近い所 → [道のり, 離れ]
const fwBy=(r,x,z)=>{let b=0,m=1e9;for(let i=1;i<r.P.length;i++){const a=r.P[i-1],c=r.P[i],ex=c[0]-a[0],ez=c[2]-a[2],u=clamp(((x-a[0])*ex+(z-a[2])*ez)/(ex*ex+ez*ez||1),0,1),d=Math.hypot(a[0]+ex*u-x,a[2]+ez*u-z);if(d<m){m=d;b=r.D[i-1]+(r.D[i]-r.D[i-1])*u;}}return[b,m];};
const fwFoot=l=>bsAt(l.s,0,fwLadZ(0,l.Y)-.3);
function fwDown(p){const w=p.wt;p.wt=null;if(!p.up)return;p.up=0;if(w&&w.f){p.x=w.f[0];p.z=w.f[1];}}
// 登る人を決める。敵がいれば、スーツと銃のある人を敵にいちばん近い所へ。いなければ、手の空いた1人が見張り
function fwWatch(b){const R=fwRuns(b),t=performance.now();if(!R.length)return;const F=HU.L.filter(O=>fwHot(O)&&!O.K.gi),free=p=>!p.gs&&!p.go&&!p.car&&!p.in&&!bsOff(p.c);let n=0;if(F.length)FWGN.wh=t;
 for(const p of BSP.P){if(!free(p))continue;const a=oaCan(p.c);if(F.length&&a&&a.t>1){let B=null,m=90;for(const r of R)for(const O of F){const[d,q]=fwBy(r,O.x,O.z);if(q<m){m=q;B=[r,d];}}if(B){const[r,d]=B,k=(n%2?-1:1)*Math.ceil(n/2)*2.4;n++;const D=clamp(d+k,.4,r.D[r.D.length-1]-.4);if(p.wt&&p.up&&!r.L.some(l=>l.s===p.wt.L))p.wt.end=1;else{if(!p.wt)p.wt={L:r.L.slice().sort((x,y)=>Math.hypot(x.s.x-p.x,x.s.z-p.z)-Math.hypot(y.s.x-p.x,y.s.z-p.z))[0].s,st:'go'};p.wt.d=D;p.wt.idle=0;p.wt.end=0;}continue;}}
  if(p.wt&&!p.wt.idle&&t-(FWGN.wh||0)>6000)p.wt.end=1;if(p.wt&&p.wt.idle&&(F.length||t>p.wt.till||p.g.kd!=='stand'))p.wt.end=1;}
 if(!F.length&&t>(FWGN.wi||0)&&!BSP.P.some(p=>p.wt)){FWGN.wi=t+15000;const C=BSP.P.filter(p=>free(p)&&!p.g.hide&&p.g.kd==='stand');if(C.length){const p=C[Math.floor(Math.random()*C.length)],r=R[Math.floor(Math.random()*R.length)],l=r.L[Math.floor(Math.random()*r.L.length)];p.wt={L:l.s,st:'go',d:clamp(l.d+(Math.random()<.5?-1:1)*(4+Math.random()*22),.5,r.D[r.D.length-1]-.5),idle:1,till:t+60000};}}}
// 壁の上へ行く・いる人の1コマ。場所＝そこへ歩く、true＝上にいる
function fwTop(b,p,dt){const w=p.wt,r=fwRuns(b).find(r=>r.L.some(l=>l.s===w.L));if(!r){fwDown(p);return null;}const l=r.L.find(l=>l.s===w.L),f=w.f=fwFoot(l),a=w.L.a;p.t=0;
 if(w.st==='go'){if(w.end){p.wt=null;return null;}if(Math.hypot(f[0]-p.x,f[1]-p.z)>.5)return{x:f[0],z:f[1],run:w.idle?1:1.7};w.st='up';w.cl=0;}
 if(w.st==='up'||w.st==='dn'){const q=w.st==='up'?1:-1;w.cl+=q*dt*1.25;const u=clamp(w.cl/l.Y,0,1),T=bsAt(w.L,0,FWW.z0-.36),B=bsAt(w.L,0,fwLadZ(0,l.Y)-.3);p.up=l.g+clamp(w.cl,.02,l.Y);p.x=B[0]+(T[0]-B[0])*u;p.z=B[1]+(T[1]-B[1])*u;p.h=a+Math.PI/2;p.kd='climb';p.ph+=dt*5.5*q;w.on=null;if(u>=1&&q>0)w.st='top';else if(w.cl<=0&&q<0){p.up=0;p.wt=null;return null;}return true;}
 if(p.s&&!w.end&&oaAct(p,dt,null))return true;
 // 歩廊を歩く
 const[d]=fwBy(r,p.x,p.z),D=r.D[r.D.length-1],to=w.end?l.d:w.d;let e=to-d;if(r.loop&&Math.abs(e)>D/2)e-=Math.sign(e)*D;const v=(w.idle?1.5:2.6)*dt,g=clamp(e,-v,v);if(Math.abs(e)>.06){const n=(d+g+(r.loop?D:0))%(r.loop?D:1e9),q=fwOn(r,clamp(n,0,D)),h=Math.atan2(q[2]-p.z,q[0]-p.x);if(Math.hypot(q[0]-p.x,q[2]-p.z)>.002)p.h+=clamp(cbWrap(h-p.h),-7*dt,7*dt);p.x=q[0];p.z=q[2];p.up+=clamp(q[1]-p.up,-3*dt,3*dt);w.on=q[3];p.kd='walk';p.ph+=v*1.75;}
 else if(w.end){w.st='dn';w.cl=l.Y;}else{const q=fwOn(r,d);p.up+=clamp(q[1]-p.up,-3*dt,3*dt);w.on=q[3];const h=q[3].a+Math.PI/2+Math.sin(ANIMT*.23+p.i)*.7;p.h+=clamp(cbWrap(h-p.h),-2*dt,2*dt);p.kd='stand';p.ph+=dt*2;}
 return true;}
function fwOff(p){const s=p.gs;p.gs=null;if(p.up){p.up=0;[p.x,p.z]=bsAt(s,-s.l/2-.7,0);}}
bsGun=(b,p,dt)=>{const s=p.gs;if(!s)return p.wt?fwTop(b,p,dt):null;if(p.wt)fwDown(p);if(!p.up){const g=bsAt(s,-s.l/2-.7,0);if(Math.hypot(g[0]-p.x,g[1]-p.z)>.7)return{x:g[0],z:g[1]};p.up=FWS.y+baSeat(s)[0];}
 const t=fwPos(s);p.x=t[0];p.z=t[1];p.kd='work';p.ph+=dt*2;p.t=0;const O=fwFoe(s),y=fwAim(s,O,p,dt);p.h=s.a-y;return true;};
// 向きを合わせ、撃つ。考え方は車両の cbShoot と同じ
function fwAim(s,O,p,dt){const k=s.b.slice(2),G=fwGunB(k),S={x:s.x,y:baSeat(s)[0],z:s.z,h:s.a};let y=fwYaw.get(s)||0;if(!O)return y;const w=G.w||(G.w={key:'fw',name:ITEMS[k].name,st:WSTAT[k],sk:1,base:[1,0,0],rotId:null,reach:G.reach,arc:Math.PI,pos:[G.x,G.y,0],fw:1}),W_=cbW(w),mw=cbToW(S,w.pos),TS={x:O.x,y:O.y,z:O.z,h:O.h},tc=cbToW(TS,[0,(O.H+O.cl)/2,0]),d=[tc[0]-mw[0],tc[1]-mw[1],tc[2]-mw[2]],dist=Math.hypot(d[0],d[2]),al=cbAng(cbDirL(S,d));
 const why=dist>W_.r?'far':waWhy(FWV,S,w,W_.k,mw,O,TS,dist,s),los=WAI.los;y=waTurn(y,al,w,0,dt);fwYaw.set(s,y);p.gc=(p.gc==null?Math.random()/W_.f*.5:p.gc)-dt;if(w.st.sub&&Math.abs(cbWrap(al-y))<=.12)wkSub(w,p.gx=p.gx||{},dt,dist,y,(q,Q)=>waWhy(FWV,S,q,Q.k,mw,O,TS,dist,s)||fwWith(O,()=>{const o=CB.shots;CB.shots=[];try{waFire(Q.k,dist,()=>cbFireShot(q,Q,FWV,S,y,O,TS,true,0,dist,false));FWGN.S.push(...CB.shots);}finally{CB.shots=o;}}));if(p.gc>0||Math.abs(cbWrap(al-y))>.12||why)return y;p.gc=1/W_.f*(.85+.3*Math.random());
 fwWith(O,()=>{const q=CB.shots;CB.shots=[];try{WAI.los=los;waFire(W_.k,dist,()=>cbFireShot(w,W_,FWV,S,y,O,TS,true,0,dist,false));FWGN.S.push(...CB.shots);}finally{CB.shots=q;}});if(FWGN.S.length>200)FWGN.S.splice(0,FWGN.S.length-200);return y;}
const FWV={weaps:[],comps:[],front:1,hl:1,hw:1,wt:10,zones:{}};
// 弾の仕組みは相手を CB.opp で見分けるので、その間だけ差し替える
function fwWith(O,f){const o=CB.opp;CB.opp=O;try{f();}finally{CB.opp=o;}}
function fwShots(dt){if(!FWGN.S.length)return;FWGN.S=FWGN.S.filter(s=>{let r=false;if(HU.L.includes(s.to)&&!s.to.dead)fwWith(s.to,()=>{r=cbShotStep(s,dt);});return r;});}
{const _s=bsStep;bsStep=function(h,dt){const t=BSP.t-dt;for(const p of BSP.P)if(p.wt&&p.up&&(!BSP.on||p.go||p.car||p.c.rs))fwDown(p);_s(h,dt);fwGates(dt);fwShots(dt);const b=BSP.b;if(b&&BSP.on){if(t<=0){fwMan(b);fwWatch(b);}}else for(const p of BSP.P)if(p.gs)fwOff(p);if(FWM.sv&&(FWM.t-=dt)<=0){FWM.t=2;FWM.sv=0;baSave();}};}
/* ---- 描く ---- 壁と台は、基地ごとに1つの形にまとめる（枚数が多くても、描く回数は1回） */
const FWD=new Map();
// 1枚ずつ組み合わせを変える（場所で決まるので、開き直しても同じ）
const fwVar=s=>Math.floor(fwH(Math.round(s.x*2),Math.round(s.z*2))*4),FWGE=new Map();
function fwGeo(k,f){let B=FWGE.get(k);if(!B){const srt=baSort(geomFromParts(f(),{hid:1}).T.slice());let i=0;while(i<srt.length&&srt[i+1]<.02&&srt[i+1+STRIDE]<.02&&srt[i+1+STRIDE*2]<.02)i+=STRIDE*3;FWGE.set(k,B={srt,sl:i/STRIDE/3});}return B;}
function fwMerge(b){let o=FWD.get(b.id);const tm=performance.now();if(o&&tm-o.t<250)return o;const S=b.A.filter(s=>(fwIs(s)||fwLad(s))&&s.p>0),op=new Set();for(const s of S)if(fwLad(s)){const g=fwLadAt(s,b.A);if(g)op.add(g.h);}
 const Q=S.map(s=>{if(fwLad(s)){const g=fwLadAt(s,b.A);if(!g)return null;const Y=Math.round(g.Y*10)/10;return[s,'l'+fwT(g.h.b)+Y,()=>fwLadder(fwT(g.h.b),Y),g.g,0];}const q=fwSeat(s),t=fwT(s.b),v=t==='g'?0:fwVar(s),w=op.has(s)?1:0;return[s,[t,s.l,v,w].join(),()=>fwParts(t,s.l,v,w),q.y,q.g];}).filter(Boolean);
 // 4枚ずつの組に分け、変わった組だけ作り直す
 if(!Q.length){if(o){for(const g of o.G)freeMesh(g.m);FWD.delete(b.id);}return null;}if(!o)FWD.set(b.id,o={G:[]});o.t=tm;o.n=0;const n=Math.ceil(Q.length/4);while(o.G.length>n)freeMesh(o.G.pop().m);for(let i=0;i<n;i++){const R=Q.slice(i*4,i*4+4),key=b.x+','+b.z+'|'+R.map(([s,k,,y,g])=>[k,s.x.toFixed(1),s.z.toFixed(1),s.a.toFixed(3),Math.ceil(s.p*16),y.toFixed(2),g.toFixed(3)].join()).join('|'),G=o.G[i]||(o.G[i]={m:mkMesh()});if(G.key!==key){G.key=key;fwGroup(b,G,R);LAND.dirty=1;}o.n+=G.m.tri.count/3;}return o;}
// 大きい面を前、ボルトのような小さい面を後ろに並べる。影と遠くは前（big まで）だけを描く
function fwGroup(b,o,Q){const A=[];let n=0;for(const[s,k,f,y,g]of Q){const B=fwGeo(k,f),N=B.srt.length/STRIDE/3,c=s.p>=1?N:Math.floor(B.sl+(N-B.sl)*Math.ceil(s.p*16)/16);A.push([s,B.srt,c*3,y,g]);n+=c*3;}
 const T=new Float32Array(n*STRIDE),K=STRIDE*3;let w=0,h=T.length;for(const[s,G,c,y,g]of A){const C=Math.cos(s.a),N=Math.sin(s.a),X=s.x-b.x,Z=s.z-b.z;for(let q=0;q<c*STRIDE;q+=K){const e=q+STRIDE,f=e+STRIDE,ux=G[e]-G[q],uy=G[e+1]-G[q+1],uz=G[e+2]-G[q+2],vx=G[f]-G[q],vy=G[f+1]-G[q+1],vz=G[f+2]-G[q+2];let t;if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)<.05)t=h-=K;else{t=w;w+=K;}
   for(let i=q;i<q+K;i+=STRIDE,t+=STRIDE){for(let k=6;k<STRIDE;k++)T[t+k]=G[i+k];T[t]=X+C*G[i]-N*G[i+2];T[t+1]=y+g*G[i]+G[i+1];T[t+2]=Z+N*G[i]+C*G[i+2];T[t+3]=C*G[i+3]-N*G[i+5];T[t+4]=G[i+4];T[t+5]=N*G[i+3]+C*G[i+5];}}}
 o.big=w/STRIDE;o.x=Q.reduce((a,q)=>a+q[0].x,0)/Q.length;o.z=Q.reduce((a,q)=>a+q[0].z,0)/Q.length;o.y=Q[0][3]+2;o.r=Math.max(...Q.map(([s])=>Math.hypot(s.x-o.x,s.z-o.z)+s.l/2))+4;gl.bindBuffer(gl.ARRAY_BUFFER,o.m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);o.m.tri.count=T.length/STRIDE;}
// 画面に入るか（丸で見る）
const fwSee=(M,x,y,z,r)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];if(w<-r)return false;const k=Math.hypot(M[0],M[4],M[8]),X=M[0]*x+M[4]*y+M[8]*z+M[12];return Math.abs(X)<=Math.max(0,w)+r*(k+1);};
const FWLM=new Map(),fwLeafM=(w,k)=>{const q=w*k;let m=FWLM.get(q);if(!m)FWLM.set(q,m=fillMesh(mkMesh(),fwLeaf(w,k),{}));return m;};
{const d0=baDraw;baDraw=function(WM){d0(WM);if(!BA.L.length||landTC())return;const e=eyeWorld();for(const b of BA.L){const D=Math.hypot(b.x-e[0],b.z-e[1]);if(D>2600)continue;const o=fwMerge(b);if(o){gl.useProgram(PM.p);const M=M4.mul(WM,M4.tr(b.x,0,b.z)),V=M4.mul(VPm,M);for(const g of o.G){if(!fwSee(V,g.x-b.x,g.y,g.z-b.z,g.r))continue;const n=g.m.tri.count;if(Math.hypot(g.x-e[0],g.z-e[1])-g.r>45)g.m.tri.count=g.big;drawMesh(g.m,M);g.m.tri.count=n;}}if(D>700)continue;
  for(const s of b.A){if(!fwGate(s)&&!fwGun(s)||!(s.p>=(fwGate(s)?FWBRK:1)))continue;const M=M4.mul(WM,baMat(s));if(fwGate(s)){const w=s.l/2-FWGT+.3,v=smooth(FWO.get(s)||0);for(const k of[-1,1])drawMesh(fwLeafM(w,k),M4.mul(M,M4.tr(k*(w/2+v*(w-.3)),0,FWGZ)));}
   else if(fwGun(s)){const y=fwYaw.get(s)||0;for(const r of fwGunB(s.b.slice(2)).R){if(!r.mesh)r.mesh=fillMesh(mkMesh(),r.parts,{});const[px,py,pz]=r.pv;drawMesh(r.mesh,M4.mul(M,M4.mul(r.xf,M4.mul(M4.tr(px,py,pz),M4.mul(M4.ry(y),M4.tr(-px,-py,-pz))))));}}}}};
 const _s=hsShadow;hsShadow=function(v,cas,R){_s(v,cas,R);if(!BA.L.length||landTC())return;const P=LAND.PD;gl.useProgram(P.p);for(const b of BA.L){const o=FWD.get(b.id);if(!o||Math.hypot(b.x-VEH.x,b.z-VEH.z)>R+200)continue;gl.uniformMatrix4fv(P.u.uModel,false,M4.tr(b.x,0,b.z));for(const g of o.G){gl.bindVertexArray(g.m.tri.vao);gl.drawArrays(gl.TRIANGLES,0,g.big);}}};
 const _c=cbSprites;cbSprites=function(WM,SH,FX){if(!SH&&FWGN.S.length&&DRIVE.on)return _c.call(this,WM,CB.shots.concat(FWGN.S),FX);return _c.apply(this,arguments);};}
/* ---- 選ぶときの絵 ---- 武器は台を省いて、武器だけを大きく描く */
function fwPic(id,cv){if(id[0]!=='g')return bahPic(id,cv);const k='q'+id;if(!BAB.S.has(k)){const G=fwGunB(id.slice(2)),P=G.out.slice();for(const r of G.R)for(const p of r.parts){const q=Object.assign({},p,{faces:p.faces.map(f=>Object.assign({},f,{v:f.v.map(v=>m4pt(r.xf,v)),n:f.n&&norm(m4dir(r.xf,f.n))}))});P.push(q);}const T=geomFromParts(P,{}).T.slice();for(let i=1;i<T.length;i+=STRIDE)T[i]-=FWS.y;BAB.S.set(k,{r:{g:[T,T,T]},m:[]});}bahPic(k,cv);}
