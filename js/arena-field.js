'use strict';
/* ==== 戦う場所の切り替えと、開始位置（作者の指示 2026-12-31「試験の戦闘場所に、縦長長方形の1000mのフィールドを足します。また、アイコンを動かして配置を変えられるようにします」。画面は配置案1） ====
   ・場所は2つ：八角形（差し渡し400m）と、縦長（長さ1000m・幅300m。ARF）。壁までの近さは、どちらも arOct（js/arena.js）で見る。真ん中の世界の場所は、切り替えても変わらない
   ・縦長では、試験場の範囲を1200m四方に広げる（TC.LEN・WID・loc と ARE.c を一緒に変える）。出るときに必ず元の800mへ戻す
   ・開始位置：図の印（■▲●）の場所。1つも動かしていない勢力は、大きさに合わせて並べる前からの決まり（arPlace）のまま。1つでも動かした勢力は、全部を図のとおりの場所から始める
   ・図の場所は m。u＝横、v＝縦（下が＋）。勢力1は八角形では左、縦長では下 */
const arFk=()=>ARF.k||(ARF.tall?'t':'o');/* 場所の名：o 八角形・t 縦長・4つの戦場（js/arena-land.js の LNDD） */
function arBounds(){const w=ARF.tall?1200:800;if(TC.loc&&TC.LEN!==w){const d=(w-TC.LEN)/2;TC.loc.x0-=d;TC.loc.z0-=d;TC.LEN=TC.WID=w;ARE.c=w/2;}
  TC.far=ARF.tall?1150:0;TC.out=ARF.tall?(u,v)=>Math.abs(u-ARE.c)>ARF.W+75||Math.abs(v-ARE.c)>ARF.H+75:null;/* 壁と観客席の外の地面は描かない */}
// 場所を替える
function arField(k){k=k===true?'t':k||'o';const tall=k!=='o',ld=LNDD[k]?k:'';if(arFk()===k&&LND.k===(AR.on?ld:'')&&(!TC.loc||TC.LEN===(tall?1200:800)))return;ARF.tall=tall;ARF.k=ld;try{localStorage.setItem('crawlerArenaF',k);}catch(e){}if(!AR.on)return;if(ld){arBounds();lndUse(ld);}else lndDrop();arBounds();if(AR.mesh){freeMesh(AR.mesh);AR.mesh=null;}TER.dirty=true;LAND.dirty=1;}
{const _e=arEnter;arEnter=function(){if(AR.on)return;_e.apply(this,arguments);if(AR.on){arBounds();if(ARF.k){lndUse(ARF.k);arBounds();}}};
 const _l=arLeave;arLeave=function(){if(!AR.on)return;const c=TC.loc&&[TC.loc.x0+ARE.c,TC.loc.z0+ARE.c];ARF.tall=false;ARF.k='';lndDrop();arBounds();return _l.apply(this,arguments);};
 const _k=tcKey;tcKey=()=>_k()+(TC.kind==='arena'&&ARF.tall?'t':'');
 // 縦長では、両端に分かれて並ぶ。八角形の並べ方を、そのまま90度回して使う
 const _p=arPlace;arPlace=function(L,side){if(LND.on)lndPlace(L,side);/* js/arena-path.js */else if(!ARF.tall||!side){_p(L,side);}else{const X=TC.loc.x0+ARE.c,Z=TC.loc.z0+ARE.c;_p(L,side);let m=1e9,M=0;for(const O of L){const a=Math.abs(O.x-X);m=Math.min(m,a);M=Math.max(M,a+O.hl);}const add=Math.min(400-m/* 図の印と同じ所 */,ARF.H-24-M);for(const O of L){const a=O.x-X,b=O.z-Z;O.x=X+b;O.z=Z-a-Math.sign(a)*add;O.h=cbWrap(O.h-Math.PI/2);}}
   for(const O of L)if(O.pp){O.x=TC.loc.x0+ARE.c+O.pp[0];O.z=TC.loc.z0+ARE.c+O.pp[1];}};
 // 図で動かした物：重なっていたら少しずつ離し、いちばん近い敵の方を向かせる
 const _d=arLoad;arLoad=async function(){const r=await _d.apply(this,arguments);if(r)arApart();return r;};}
function arApart(){const A=arAll().filter(O=>!(O.K&&O.K.mk));if(!A.some(O=>O.pp))return;
  for(let k=0;k<40;k++){let hit=0;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(!a.pp&&!b.pp)continue;const r=Math.max(a.hl,a.hw)+Math.max(b.hl,b.hw)+1.5;let x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);if(d>=r)continue;if(d<.1){const t=i*2.4+j;x=Math.cos(t);z=Math.sin(t);d=1;}const e=(r-Math.hypot(b.x-a.x,b.z-a.z))/2+.05;a.x-=x/d*e;a.z-=z/d*e;b.x+=x/d*e;b.z+=z/d*e;hit=1;}for(const O of A)arKeep(O,O.hl+2);if(!hit)break;}
  if(AMAP.C.length)amOut();if(LND.on)lndOut(A);
  for(const O of A){if(O.pp&&O.side){let b=null,m=1e9;for(const q of A)if(q.side===3-O.side&&arD(q,O)<m){m=arD(q,O);b=q;}if(b)O.h=cbWrap(Math.atan2(b.z-O.z,b.x-O.x)+(O.front<0?Math.PI:0));}O.y=groundH(O.x,O.z);}}
/* ---------- 図 ---------- */
// 動かす前の印の場所。f＝勢力、i＝何番目、n＝数
function arSlot(f,i,n){if(LND.on)return lndSlot(f,i,n);if(!f){const a=i*2.4,d=Math.sqrt(i)*15;return[Math.cos(a)*d,Math.sin(a)*d*1.5];}const r=i/7|0,m=Math.min(7,n-r*7),b=((i%7)-(m-1)/2)*32,s=f===1?-1:1;return ARF.tall?[b,-s*(400+r*28)]:[s*(82+r*28),b];}
// 壁から離れた中に収める
function arFit(p,m){let[u,v]=p;for(let i=0;i<3;i++){const[d,n]=arOct(u,v);if(d>ARE.R-m){const e=d-ARE.R+m;u-=n[0]*e;v-=n[1]*e;}}return[u,v];}
const arVw=()=>ARF.tall?[-(ARF.W+16),-(ARF.H+16),2*ARF.W+32,2*ARF.H+32]:[-216,-216,432,432];
function arGround(){if(LND.on)return lndPic();if(ARF.tall){const r=e=>`x="${-ARF.W-e}" y="${-ARF.H-e}" width="${2*(ARF.W+e)}" height="${2*(ARF.H+e)}"`;return`<rect ${r(14)} fill="#6d5640"/><rect ${r(0)} fill="#c79f6c" stroke="#3a2a1c" stroke-width="6"/><path d="M${-ARF.W+3} 0H${ARF.W-3}" stroke="#7c5c3a" stroke-width="3" stroke-dasharray="14 14"/>`;}
  const o=r=>[0,1,2,3,4,5,6,7].map(i=>{const a=(i+.5)*Math.PI/4,q=r/Math.cos(Math.PI/8);return`${(Math.cos(a)*q).toFixed(1)},${(Math.sin(a)*q).toFixed(1)}`;}).join(' ');return`<polygon points="${o(214)}" fill="#6d5640"/><polygon points="${o(200)}" fill="#c79f6c" stroke="#3a2a1c" stroke-width="5"/><path d="M0-198V198" stroke="#7c5c3a" stroke-width="2.5" stroke-dasharray="12 12"/>`;}
// 印の絵。k＝大きさの倍率
const arMark=(m,k)=>{const s=(m.car?13:9)*k,x=+m.u.toFixed(1),y=+m.v.toFixed(1),w=(2*k).toFixed(1);return m.f===1?`<rect x="${x-s}" y="${y-s*.8}" width="${s*2}" height="${s*1.6}" fill="#b8481e" stroke="#fff1d6" stroke-width="${w}"/>`:m.f===2?`<path d="M${x} ${y-s}l${s*1.05} ${s*1.9}h${-s*2.1}z" fill="#2f5f7a" stroke="#fff1d6" stroke-width="${w}"/>`:`<circle cx="${x}" cy="${y}" r="${s*.85}" fill="#f4e2b8" stroke="#3a2a1c" stroke-width="${w}"/>`;};
// 画面（js/arena-ui.js）が arOpen を作ったあとで包む
if(BUILDMODE)afterLoad(()=>{const _o=arOpen;arOpen=function(){if(!AR.on)try{const k=localStorage.getItem('crawlerArenaF')||'o';ARF.k=LNDD[k]?k:'';ARF.tall=k!=='o';}catch(e){}return _o.apply(this,arguments);};});
