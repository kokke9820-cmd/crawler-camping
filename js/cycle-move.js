'use strict';
/* ==== 二輪の部品を1つずつ、縦・横・どの角度にも動かす（作者の指示 2026-12-22「バイクの各パーツを縦横どの角度にも動かせるようにする。」） ====
   16の区切り（js/cycle-body.js の CYSL）ごとに、ほかの「自由に動かす」物と同じ fx を CFG.endT['y'+区切り] に持つ。選ぶ・つかむ・小窓・最初に戻す・中央・垂直と平行は js/vehicle.js の fp の仕組みがそのまま動く。
   ・軸は、動かす前の形の真ん中（cyRest が、動かす前の全部の部品を1度だけ組み立てて測る。車輪は1本ずつ自分の真ん中）
   ・前まわりはハンドルと、後ろの腕は車輪と一緒に動いたまま、その中で動く
   ・動かして 40cm までのすき間は、つなぎの棒でつなぐ。それより遠いと棒は出ない。引いている間は棒を作り直さない（重いので、離してから）
   起動の組み立てで使うので start.js より前に読む */
const CYM={rest:null,chk:true,plain:0,cur:'',drag:false,J:null,hit:new Map(),tm:0};
for(const a in CYSL)FPN['y'+a]='二輪の'+CYSL[a];
// 小物（CFG.cyac）も1つずつ動かす：区切りの名前は 'a_'+小物。付いている相手（CYHO）を動かすと一緒に動き、その上で自分だけも動く
const CYMS={...CYSL},CYHO={a_gaiter:'fork',a_fog:'fork',a_troll:'fork',a_hguard:'bar',a_lguard:'face',a_tbag:'tank'};for(const k in CYAC){CYMS['a_'+k]=CYAC[k];FPN['ya_'+k]=CYAC[k];}
const cyFxOn=()=>!CYM.plain&&!!CFG.endT&&Object.keys(CFG.endT).some(k=>k[0]==='y');
const cyFxT=a=>!CYM.plain&&CFG.endT&&CFG.endT['y'+a]||null;
const cyFxKey=()=>cyFxOn()?JSON.stringify(Object.entries(CFG.endT).filter(e=>e[0][0]==='y'))+(CYM.drag?'d':''):'';
const cySlotOn=()=>!!CYM.plain||cyFxOn();
function cyFxClear(){if(CFG.endT)for(const k of Object.keys(CFG.endT))if(k[0]==='y')delete CFG.endT[k];}
const cyWs=q=>q.x*FRONT>0?'whf':'whr';
const cyCopy=(P,M)=>{const Q=P.map(p=>Object.assign({},p,{faces:p.faces.map(f=>Object.assign({},f)),lines:null}));if(M)xfParts(Q,M);return Q;};
// 動かす前の、区切りごとの部品（車両の座標）と箱
function cyRest(){if(!CYM.chk&&CYM.rest)return CYM.rest;const key=JSON.stringify([cyBase(),CFG.cypt,CFG.cytk,CFG.cyst,CFG.cyex,CFG.cyfr,CFG.cyac,CFG.cywh,FY,L,W,FRONT,CFG.tires,CFG.engines,items.filter(o=>!(o.lv||0)).map(o=>[o.id,o.t,o.i,o.j,o.r])]);CYM.chk=false;if(CYM.rest&&CYM.rest.key===key)return CYM.rest;
  const S={},add=(a,p)=>{if(CYMS[a])(S[a]=S[a]||[]).push(p);},by=P=>{for(const p of P)if(!p.jn){add(p.sl,p);if(p.ac)(S._ac=S._ac||[]).push(p);}},d0=drawMesh;CYM.plain++;
  try{const it=items.find(cyFrontSad);let P=[];if(it)cyRideParts(it,P);for(const o of items)if(ITEMS[o.t]&&ITEMS[o.t].pil&&!(o.lv||0))cyRideParts(o,P);cyFrameParts(P,effClear());for(const e of engList())if(ENGINES[e.t].kind==='cy')cyEngine(e,P);by(P);
    const unit=[boxPart(0,-.5,-.5,1,.5,.5,'#888888')];drawMesh=(m,M)=>{for(const p of cyCopy(m.P||unit,M))add(p.sl||CYM.cur,p);};
    const U=tireUnit(),I=M4.id();for(const q of tirePts()){CYM.cur='';if(q.mnt)cyMount(I,I,U,q,q.R);add(cyWs(q),Object.assign(cyTube([q.x,q.R,q.zc-q.w/2],[q.x,q.R,q.zc+q.w/2],q.R,'#888888',24),{wq:[q.x,q.R,q.zc]}));}cyStand(I,U);
  }finally{drawMesh=d0;CYM.plain--;CYM.cur='';}
  const B={};for(const a in S)B[a]=fpBox(S[a]);CYM.hit.clear();return CYM.rest={key,S,B};}
// 区切り a を動かす行列（車両の座標。動かしていなければ null）
function cyFxM(a){const T=cyFxT(a);if(!T||!cyCan())return null;const b=cyRest().B[a];return b?fpM(T,fpMid(b)):null;}
// 付いている相手の動きも合わせた行列
function cyFxA(a){const M=cyFxM(a),H=CYHO[a]?cyFxM(CYHO[a]):null;return H?M?M4.mul(H,M):H:M;}
// その区切りを描く行列（cyMount から）。測っている間は、区切りの名前を覚える
function cySk(S,a){CYM.cur=a;const M=cyFxM(a);return M?M4.mul(S,M):S;}
function cyWM(S,q){const T=cyFxT(cyWs(q));if(!T||!cyCan())return S;const M=fpM(T,[q.x,q.R,q.zc]);return M?M4.mul(S,M):S;}
// 部品の並びのうち、動かす区切りの物を動かす。A・Ai＝その部品の座標 → 車両の座標と、その逆
function cyFxParts(P,A,Ai){if(!cyFxOn())return;for(const a in CYMS){const M=cyFxA(a);if(!M)continue;const Q=P.filter(p=>p.sl===a);if(Q.length)xfParts(Q,A?M4.mul(Ai,M4.mul(M,A)):M);}}
function cyFxLocal(P,m,q){if(!cyFxOn())return;if(m==='arm'){cyFxParts(P,M4.tr(0,0,q.zc),M4.tr(0,0,-q.zc));return;}
  const [hx,hy]=cyHead(q),r=q.D<0?Math.PI:0;cyFxParts(P,M4.mul(M4.tr(hx,hy,q.zc),M4.ry(r)),M4.mul(M4.ry(-r),M4.tr(-hx,-hy,-q.zc)));}
// いまの場所の部品（選ぶ・枠・中央にそろえるときに使う）
function cySlotParts(a){const R=cyRest(),P=R.S[a];if(!P)return null;const T=cyFxT(a),H=CYHO[a]&&cyFxT(CYHO[a]),k=T||H?JSON.stringify([T,H]):'';let h=CYM.hit.get(a);if(h&&h.k===k)return h;
  let Q=P;if(T||H)Q=P[0].wq?P.map(p=>cyCopy([p],fpM(T,p.wq))[0]):cyCopy(P,cyFxA(a));h={k,P:Q,b:fpBox(Q)};CYM.hit.set(a,h);return h;}
const cyRayBox=(b,O,D)=>{let t0=0,t1=1e9;for(let i=0;i<3;i++){if(Math.abs(D[i])<1e-9){if(O[i]<b[i]||O[i]>b[i+3])return false;continue;}let u=(b[i]-O[i])/D[i],v=(b[i+3]-O[i])/D[i];if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);}return t0<=t1;};
const cyAlive=K=>cyCan()&&!!CYMS[K.slice(1)]&&!!cyRest().S[K.slice(1)];
// 区切りを選んで、動かす小窓を出す
function cyPick(a){if(editMode!=='ext'||mode!=='out'||DRIVE.on||!cyAlive('y'+a))return;if(tool!=='select')pickTool('select');rmClear();SELD=null;SELE={K:'y'+a};showSel();}
{const _b=buildVehicle0;buildVehicle0=function(){CYM.chk=true;return _b.apply(this,arguments);};}
afterLoad(()=>{
  // エンジン・排気管は足回りの形に入っているので、動かしたら作り直す
  {const _b=buildVehicle0;let k0='';buildVehicle0=function(){CYM.chk=true;if(sgrab&&sgrab.kind==='end'&&sgrab.K[0]==='y')CYM.drag=true;const k=cyFxKey();if(k!==k0){k0=k;GLtrackKey='';}return _b.apply(this,arguments);};}
  {const _a=fpAlive;fpAlive=K=>K[0]==='y'?cyAlive(K):_a(K);}
  {const _c=catFxT;catFxT=K=>{if(K[0]==='y')return{ext:K[1]==='a'&&K[2]==='_'?['二輪の小物','二輪の部品']:['二輪の部品']};const r=_c(K);return K[0]==='e'&&cyEngOn()?{ext:[...r.ext,'二輪の土台']}:r;};}
  {const _c=cenBox;cenBox=K=>{if(K[0]!=='y')return _c(K);const h=cyAlive(K)&&cySlotParts(K.slice(1));return h?h.b:null;};}
  // 選ぶ：いちばん手前の区切り。つかめるのは、選んである物だけ（カメラを回すつもりで動かさないように）
  {const _e=endHit;endHit=function(x,y){let best=_e.apply(this,arguments);if(!VS||gearView()||DRIVE.on||!cyCan()||!catFx('ytank'))return best;const [O,D]=bkRay(x,y);
    for(const a in CYMS){const K='y'+a;if(FPX.grab&&!(SELE&&SELE.K===K)||!cyAlive(K))continue;const s=cySlotParts(a);if(!cyRayBox(s.b,O,D))continue;const h=rayHit(s.P,O,D);if(h&&(!best||h.t<best.t)){best=h;best.K=K;ENDN[K]=fpName(K);}}return best;};}
  {const _f=floorMarkParts;floorMarkParts=function(){const out=_f.apply(this,arguments),b=SELE&&SELE.K[0]==='y'&&FRM.on()&&cenBox(SELE.K);if(!b)return out;const w=.01,g=.02,c='#ffd84a',[x0,y0,z0,x1,y1,z1]=b.map((v,i)=>i<3?v-g:v+g),B=(...a)=>out.push(boxPart(...a,c,{em:1}));
    for(const y of[y0,y1]){for(const z of[z0,z1])B(x0,y-w,z-w,x1,y+w,z+w);for(const x of[x0,x1])B(x-w,y-w,z0,x+w,y+w,z1);}for(const x of[x0,x1])for(const z of[z0,z1])B(x-w,y0,z-w,x+w,y1,z+w);return out;};}
  // つなぎの棒は、引き終わってから・押し終わってから作り直す
  {const _e=sgrabEnd;sgrabEnd=function(){const d=CYM.drag;clearTimeout(CYM.tm);const r=_e.apply(this,arguments);CYM.drag=false;if(d){changed(true);selWinRender();}return r;};}
  {const _f=fpEdit;fpEdit=function(v){if(!SELE||SELE.K[0]!=='y')return _f.apply(this,arguments);CYM.drag=true;clearTimeout(CYM.tm);CYM.tm=setTimeout(()=>{if(sgrab)return;CYM.drag=false;changed(true);},450);return _f.apply(this,arguments);};}
  {const _h=selWinHtml;selWinHtml=function(){const h=_h.apply(this,arguments);if(!SELE||SELE.K[0]!=='y')return h;const a=SELE.K.slice(1);
    return h+'<div class="ahd">二輪の部品</div>'+(CYSL[a]?SB('yo:swap','⇄','別の形に替える',cyNow(a)):'')+SB('yo:seat','🏍','席ごと選ぶ','二輪の上まわり全部')+SB('yo:all','↺','全部の部品を','最初の場所に');};}
  {const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-sx^="yo:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx.slice(3);
    if(v==='swap'){CYSEL=SELE.K.slice(1);buildPalette();cySee('[data-cyup]');}
    else if(v==='seat'){const o=items.find(cyFrontSad);if(!o)return;rmClear();selSet.add(o.id);showSel();}
    else{if(!editable()){toast('改造は都市の中でだけできます');return;}if(!cyFxOn()){toast('動かした部品はありません');return;}pushHist();cyFxClear();changed(true);selWinRender();toast('二輪の全部の部品を、最初の場所に戻しました');}});return r;};}
  // 撤去：なくても走れる部品だけ
  {const _r=rmInfo;rmInfo=function(){const K=SELE&&SELE.K;if(!K||K[0]!=='y')return _r.apply(this,arguments);const a=K.slice(1);if(!CYSL[a]){const k=a.slice(2);return{n:fpName(K),both:null,one:()=>{CFG.cyac=(CFG.cyac||[]).filter(v=>v!==k);if(!CFG.cyac.length)delete CFG.cyac;fpSet(K,{});}};}return CYNONE.includes(a)?{n:fpName(K),both:null,one:()=>{cyPut(a,'none');fpSet(K,{});}}:null;};}
});
