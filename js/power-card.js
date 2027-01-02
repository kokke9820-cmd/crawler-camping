'use strict';
/* ==== 戦闘能力の札（作者の指示 2027-01-03「案１で、追加の３つも入れて進めて。制作画面と戦闘試験、旅で出るようにして」） ====
   ・攻撃・防御・速度・重量・手段に、射程・貫く力・耐久を足した8つを、棒と数字で出す。見出しを押すと、たたむ
   ・制作画面：部品一覧の右（ふさがっているときは棚のとなり、それも無理なら札だけ）。部品を付け外しすると、前の位置に縦線、数字の右に増減が出る
   ・戦闘試験：選ぶ画面は、車両の行の「能力」。戦いの間は「見る相手」で選んだ車両の今の値（縦線＝傷む前）
   ・旅：「車体」のアイコンの一覧のいちばん上（縦線＝傷む前）
   ・数え方は vpCalc だけ。画面ごとに別の計算を作らない
     攻撃＝1秒に与える威力。いちばん多くの武器を向けられる向きで、武器が多いほど撃つ間隔がのびる分（wkShr）も入れる。電池が空でも続けられる分で数える。近接の腕は、打つ・引くの1回りにかかる時間で割って足す
     防御＝全部の面の装甲の合計。耐久＝装甲の下の車体の合計（足回りも）。速度＝平らで固い道での最高の速さ
     射程・貫く力＝いちばん大きい武器の値。手段＝武器の働き7種類と、近接の腕、体当たりの武器のうち、いくつ持っているか */
const VPC={K:[['mg','機銃'],['ac','機関砲'],['he','大砲'],['mortar','迫撃'],['missile','ミサイル'],['rail','レール'],['laser','レーザー'],['claw','腕'],['ram','体当']],
  // [名前, 単位, 棒の左はし, 右はし（対数の目盛り。0なら、まっすぐな目盛り）]
  R:{at:['攻撃','/秒',10,600],ar:['防御','',20,5000],hp:['耐久','',500,11000],sp:['速度','km/h',0,180],wt:['重量','t',1,1100],rg:['射程','m',0,1550],pn:['貫く力','mm',10,650]},
  f:(k,v)=>{const[,,a,b]=VPC.R[k];return v>0?clamp(a?Math.log(v/a)/Math.log(b/a):v/b,.02,1):0;},
  n:(k,v)=>k==='wt'&&v<10?v.toFixed(1):Math.round(v).toLocaleString(),
  open:{},M:new Map(),vs:null,ver:-1,cur:null,base:null,prev:null,down:false,
  reset(){VPC.cur=VPC.base=VPC.prev=null;VPC.ver=-1;}};
try{VPC.open=JSON.parse(localStorage.getItem('crawlerPower')||'{}')||{};}catch(e){}
/* V＝調べた車両（cbAnalyze の結果）、D＝傷み（なければ傷む前）、sp＝最高の速さ、wt＝重さ、mel＝近接の腕 [{c:部品, d:威力, t:間隔}] */
function vpCalc(V,D,sp,wt,mel,off){D=D||{z:{},c:{}};const G=V.weaps.filter(w=>!cbBroken(D,w)&&!(off&&off(w))),sh=wkShr(G),kd=new Set();let rg=0,pn=0,best=0;
  for(const w of G){const q=cbW(w);rg=Math.max(rg,q.r);pn=Math.max(pn,q.p);kd.add(w.st.k);for(const s of w.st.sub||[])kd.add(s.k);}
  const e=G.some(w=>wkNeed(w)>0)?wkRate(Object.assign({},V,{car:1,bat:0}),G,1)[0]:1,P=G.map(w=>wkPow(w)*(wkNeed(w)>0?e:1));
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2,dl=[Math.cos(a),0,Math.sin(a)],g=cbAng(dl);let s=0;
    G.forEach((w,n)=>{if(w.nrm&&Math.abs(w.nrm[1])<.97&&v3.dot(dl,w.nrm)<-.05)return;const al=w.nrm?Math.atan2(-v3.dot(dl,w.zax),v3.dot(dl,w.fwd)):cbWrap(g-cbAng(w.base));if(w.arc<Math.PI&&Math.abs(al)>w.arc||w.blk&&w.blk[cbBin(g)])return;s+=P[n];});best=Math.max(best,s/sh);}
  let arm=0;for(const m of mel)if(!cbBroken(D,m.c)){arm+=m.d/(m.t*1.05+.7);kd.add('claw');}if((V.rams||[]).some(r=>!r.c||!cbBroken(D,r.c)))kd.add('ram');
  let ar=0,hp=0;for(const z of ZK){const Q=V.zones[z],l=Math.max(0,Q.hp-(D.z[z]||0)),a=cbArL(V,D,z);ar+=Math.min(a,l);hp+=Math.max(0,l-a);}
  return{at:best+arm,gun:best,arm,ar,hp,sp:sp*cbSpeedMul(V,D),wt,rg,pn,kd:[...kd].sort()};}
const vpMel=V=>armCfg().P.map((p,n)=>{if(!MLK[p.k]||!armPose(p))return null;const c=V.comps.find(q=>q.kind==='claw'&&q.arm===n);return{c:c||{key:'-',hp:1},d:mlHit(p).d,t:MLK[p.k].cd};}).filter(Boolean);
// 自分の車両（wpnOff＝「撃たない」にした武器は、運転中だけ数えない）
function vpMe(D,off){const V=cbMe();return V&&vpCalc(V,D,mvState().v(0),STATS.weight,vpMel(V),off);}
// 闘技場の車両は、組み立てるときに最高の速さを取っておく（arUnit が写す）
{const _b=arBuilt;arBuilt=function(R){try{R.vsp=mvState(0).v(0);}catch(e){R.vsp=0;}return _b.apply(this,arguments);};}
const vpUnit=(U,D)=>vpCalc(U,D,U.vsp||0,U.wt,(U.mel||[]).filter(m=>m.c&&m.d));
/* まだ組み立てていない車両（戦闘試験の選ぶ画面）：数字だけを調べて、自分の車両に戻す。描く形は作らない */
function vpSrc(src){const k=arWk(src);if(VPC.M.has(k))return VPC.M.get(k);const snap=snapshot(),keep=Object.assign({},GM),p=[VS,LEGM,BIPM,mode,editMode,curLv,vehUiReset,STATS,FRONT];let r=null;for(const q of Object.keys(GM))delete GM[q];LEGM=null;BIPM=null;CB.building=true;
  try{vehUiReset=()=>{};if(src.sample)SAMPLEV[src.sample].f();else restore(JSON.parse(src.data));rebuildOcc();try{migrateDoors();sanitizeEdges();rebuildOcc();sanitizeItems();rebuildOcc();}catch(e){}buildVehicle();calcStats();MVC=null;const V=cbAnalyze();r=vpCalc(V,null,mvState(0).v(0),STATS.weight,vpMel(V));}catch(e){console.warn('戦闘能力',src.name,e);}
  finally{for(const q of Object.keys(GM))delete GM[q];Object.assign(GM,keep);[VS,LEGM,BIPM]=p;vehUiReset=p[6];restore(JSON.parse(snap));rebuildOcc();buildTrack();fyFit();STATS=p[7];MVC=null;GLdirty=true;GLtrackKey='';mode=p[3];editMode=p[4];curLv=p[5];CB.building=false;CB.ver++;try{renderSide();}catch(e){}}
  if(r)VPC.M.set(k,r);return r;}
/* ---- 札の中身。c＝今、b＝比べる元（縦線）、o.sm＝スマホの2列、o.df＝増減の数字を出す ---- */
function vpHtml(c,b,o){o=o||{};if(!c)return'<p class="vpN">調べています…</p>';const g=k=>{const[n,u]=VPC.R[k],v=c[k],f=VPC.f(k,v),s=VPC.n(k,v),p=b?VPC.n(k,b[k]):s,ch=p!==s,d=ch?k==='wt'?v-b[k]:Math.round(v)-Math.round(b[k])||v-b[k]:0,w=k==='at'&&v>0?c.arm/v:0;
    return`<div class="vpR" data-v="${k}"><span>${n}</span><b>${s}</b><small>${ch&&o.df?`<em>${d>0?'＋':'−'}${VPC.n(k,Math.abs(d))}</em>`:u}</small><i class="${k==='wt'?'wt':''}"><u style="width:${(f*100).toFixed(1)}%">${w>.01?`<s style="width:${(w*100).toFixed(1)}%"></s>`:''}</u>${ch?`<q style="left:${(VPC.f(k,b[k])*100).toFixed(1)}%"></q>`:''}</i></div>`;};
  const S=c.at>0?`<div class="vpS"><span>1tあたり ${(c.at/Math.max(.1,c.wt)).toFixed(2)}</span>${c.arm>0?`<span><s></s>うち腕 ${Math.round(c.arm)}</span>`:''}</div>`:'',K=VPC.K.filter(q=>!o.sm||c.kd.includes(q[0]));
  const kn=b?c.kd.length-b.kd.length:0;
  return`<div class="vpG${o.sm?' sm':''}">${g('at')}${o.sm?'':S}${['ar','hp','sp','wt','rg','pn'].map(g).join('')}${o.sm?`<div class="vpR"><span>手段</span><b>${c.kd.length}</b><small>種類</small></div>`+S.replace('vpS"','vpS c"'):''}</div><div class="vpK">${o.sm?'':`<span>手段</span><b>${c.kd.length}</b>`}${kn&&o.df?`<em>${kn>0?'＋':'−'}${Math.abs(kn)}</em>`:''}${K.map(([k,n])=>`<i class="${c.kd.includes(k)?'on':''}">${n}</i>`).join('')}</div>`;}
const vpPut=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h;}};
{const st=document.createElement('style');st.textContent=`
.vpG{display:grid;gap:5px}.vpG.sm{grid-template-columns:1fr 1fr;gap:3px 12px}
.vpR{display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;gap:0 5px;font-size:14px;line-height:18px;font-variant-numeric:tabular-nums}.vpR>span{white-space:nowrap}.vpR b{text-align:right;font-size:15px}.vpR small{font-size:12px;min-width:30px;color:#d9ccb6;white-space:nowrap}.vpG.sm .vpR small{min-width:0}.vpG.sm{gap:1px 12px}.vpG.sm .vpR{line-height:16px;gap:0 3px}.vpG.sm .vpR b{font-size:14px}.vpG.sm .vpR>i{height:5px}#vpW:has(.sm) #vpB{padding-top:5px}#vpW:has(.sm):not(.fold) #vpH{min-height:40px}.vpR em,.vpK em{font-style:normal;font-weight:700;color:#fff1d6}
.vpR>i{grid-column:1/-1;position:relative;display:block;height:6px;border-radius:2px;background:#3b342c}.vpR>i u{display:block;height:100%;border-radius:2px;background:#f0a24a;overflow:hidden;text-decoration:none;transition:width .25s}.vpR>i.wt u{background:#a89c8a}
.vpR>i s{display:block;height:100%;margin-left:auto}.vpR>i s,.vpS s{background:repeating-linear-gradient(135deg,#fff1d6 0 2px,#b36a22 2px 5px)}.vpS s{display:inline-block;width:14px;height:8px;margin-right:4px;border-radius:2px}
.vpR>i q{position:absolute;top:-3px;width:2px;height:12px;margin-left:-1px;background:#fff;box-shadow:0 0 0 1px #1b1410;quotes:none}.vpR>i q::before,.vpR>i q::after{content:none}
.vpS{display:flex;justify-content:space-between;gap:8px;margin-top:-3px;font-size:12px;line-height:16px;color:#d9ccb6;white-space:nowrap}.vpS.c{grid-column:1/-1;margin:0}
.vpK{display:flex;flex-wrap:wrap;align-items:center;gap:3px;margin-top:6px;font-size:14px;line-height:18px}.vpK b{margin:0 4px;font-size:15px}.vpK i{font-style:normal;font-size:12px;line-height:16px;padding:0 4px;border:1px solid #5b5145;border-radius:3px;color:#a89c8a}.vpK i.on{background:#f0a24a;border-color:#f0a24a;color:#2a1a08;font-weight:700}
.vpN{margin:8px 0;font-size:14px}
#vpW{position:fixed;z-index:4;display:none;flex-direction:column;width:200px;left:264px;top:64px;box-sizing:border-box;background:#1b1917;border:1px solid #5b5145;border-radius:8px;overflow:hidden;color:var(--tx,#f6e8cf)}#vpW.on{display:flex}
#vpH{display:flex;align-items:center;gap:6px;width:100%;min-height:44px;flex:none;padding:4px 10px;border:0;border-bottom:1px solid #5b5145;border-radius:0;background:#24211e;color:inherit;font-size:14px;font-weight:700;line-height:1.25;text-align:left;white-space:nowrap;touch-action:manipulation}#vpH i{margin-left:auto;font-style:normal;font-weight:400;font-size:13px;color:#d9ccb6}
#vpB{padding:8px 10px 9px;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#6b6052 transparent}
#vpW.fold{width:auto!important;border:2px solid #12211d;background:#8fc4b6}#vpW.fold #vpB{display:none}#vpW.fold #vpH{background:none;color:#12211d;border:0;width:auto}#vpW.fold #vpH i{display:none}
body.dmed #vpW{display:none!important}body.arf #vpW{z-index:6}body.vpsm.bp:not(.vpf) #plW{display:none!important}
#vpQ{position:fixed;z-index:3;display:none;width:236px;box-sizing:border-box;max-height:calc(100vh - 24px);overflow:auto;padding:10px 12px;border:2px solid #fff1d6;border-radius:12px;background:#241b14;box-shadow:0 8px 26px rgba(0,0,0,.6)}#vpQ.on{display:block}#vpQ h3{margin:0 0 8px;font-size:16px;line-height:1.3}
#diTree .vpd{position:relative;margin-bottom:5px;padding:0 10px;border:1px solid rgba(255,220,170,.3);border-radius:8px;background:rgba(24,20,17,.94)}#diTree .vpd>button{display:flex;align-items:center;width:100%;min-height:44px;padding:0;border:0;background:none;color:inherit;font:inherit;font-weight:700;text-align:left;cursor:pointer}#diTree .vpd>button::before{content:'';flex:none;margin-right:8px;border:5px solid transparent;border-left:7px solid #ffc46a;border-right:0}#diTree .vpd.op>button::before{transform:rotate(90deg)}#diTree .vpd>div{padding-bottom:10px}#diTree .vpd:not(.op)>div{display:none}`;document.head.append(st);}
/* ---- 制作画面と、戦闘試験の戦いの間に出る札 ---- */
afterLoad(()=>{const $=i=>document.getElementById(i),W_=document.createElement('div');W_.id='vpW';W_.innerHTML='<button type="button" id="vpH"><span>戦闘能力</span><i>たたむ</i></button><div id="vpB"></div>';document.body.append(W_);const H=W_.firstChild,B=W_.lastChild;
  const scr=()=>document.body.classList.contains('arf')?'ar':BPAD.on&&document.body.classList.contains('bp')&&!document.body.classList.contains('bphide')&&!DRIVE.on?'bld':'',big=()=>innerWidth>=700&&innerHeight>=560,isO=s=>VPC.open[s]==null?big():!!VPC.open[s];
  const save=()=>{try{localStorage.setItem('crawlerPower',JSON.stringify(VPC.open));}catch(e){}},R=i=>{const e=typeof i==='string'?$(i):i;if(!e)return null;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2?r:null;};
  const hit=(x,y,w,h,L)=>L.some(r=>r.left<x+w+3&&r.right>x-3&&r.top<y+h+3&&r.bottom>y-3);
  H.onclick=()=>{const s=scr();if(!s)return;const o=!W_.classList.contains('fold');VPC.open[s]=o?0:1;if(!o&&s==='bld'&&!big()&&PLIST.open){/* スマホは、部品一覧と入れ替わりに出す */PLIST.open=false;PLIST.draw();}if(!o&&s==='ar'&&R('tsPan')&&innerWidth<1000)$('tsHp').click();save();tick(1);};
  // 置き場所。開いた札が入る所がなければ、たたんだ札にする（覚えは変えない）
  function fit(s,op){const S=W_.style,K=winK('vpW'),lay=LAY.has('vpW'),C=document.body.classList,sm=!big();const fold=v=>{W_.classList.toggle('fold',v);C.toggle('vpf',v);H.setAttribute('aria-expanded',!v);};C.toggle('vpsm',sm&&s==='bld');
    const at=(x,y,h)=>{S.left=Math.round(x)+'px';S.top=Math.round(y)+'px';S.maxHeight=h?Math.round(h/K)+'px':'';};S.width=sm?'232px':'';S.zIndex='';S.right='';
    if(lay){fold(!op);S.left=S.top=S.maxHeight='';return;}
    const w=(sm?232:200)*K,ht=()=>{S.maxHeight='none';return W_.offsetHeight*K;};
    if(s==='ar'){/* 「耐久」のボタンの下。耐久の小窓と重なる画面では、後から開いた方だけを出す */const h=R('tsHp')||R('arEnd'),y=(h?h.bottom:64)+8,T=R('tsPan'),q=R('layT')||R('layB'),x=q&&q.left<20&&q.bottom>y-4&&q.top<y+360?q.right+8:12/* 左はしの「配置」をよける */,b=Math.min(innerHeight,...['dpad','tsHeal'].map(R).filter(r=>r&&r.left<w+x&&r.top>y+60).map(r=>r.top))-8;
      for(const o of op?[true,false]:[false]){fold(!o);if(T&&hit(x,y,o?w:W_.offsetWidth*K,o?Math.min(ht(),b-y):44*K,[T]))continue;at(x,y,o?b-y:0);return;}W_.classList.remove('on');return;}
    const L=['lvbar','viewbar','side','bpFw','bpAw','adjWin','confirm','selp'].map(R).filter(Boolean),pl=R('plW'),p=R('pal'),hh=R('bpH'),hl=R('bpL'),land=C.contains('land'),b0=Math.min(hh?hh.top:innerHeight,hl&&!sm?hl.top:innerHeight)-8;
    if(UIL.short){if(op&&p){fold(false);S.zIndex=7;S.width=p.width/K+'px';at(p.left,p.top,innerHeight-p.top-8);return;}/* 上の帯の、「外側・室内」と「試験場」の間 */fold(true);const m=R('modeSeg'),n=R('bCourse')||R('bDrive'),cw=W_.offsetWidth*K;if(m&&n&&n.left-m.right>=cw+8)at((m.right+n.left-cw)/2,6);else W_.classList.remove('on');return;}
    if(sm){const r=R('bpR'),v=R('vehName'),y=Math.max(64,v?v.bottom+6:0);if(op){fold(false);const h=Math.min(ht(),b0-y);if(h>=130&&!hit(80,y,w,h,L)){at(80,y,b0-y);return;}}fold(true);const cw=W_.offsetWidth*K;at((r?r.right:innerWidth-8)-cw,(r?r.top:innerHeight-60)-52);return;}
    const v=R('vehName'),x0=pl?pl.right+8:80,y=Math.max(64,v&&v.right>x0&&v.left<x0+w?v.bottom+6:0),X=[x0,(land&&p?p.left:innerWidth)-8-w].filter(x=>x+w<innerWidth);
    for(const o of op?[true,false]:[false]){fold(!o);const cw=W_.offsetWidth*K,h=o?Math.min(ht(),b0-y):44*K;for(const x of o?X:[X[0],X[1]+w-cw]){if(hit(x,y,cw,h,L))continue;at(x,y,o?b0-y:0);return;}}
    W_.classList.remove('on');}
  // お知らせが札に重なるときは、札の下に出す
  {const _t=toastTop;toastTop=function(){const q=_t.apply(this,arguments);if(innerWidth<700||scr()!=='bld')return q;const c=R(W_),t=$('toast'),b=t.getBoundingClientRect();if(c&&b.width&&b.left<c.right&&b.right>c.left&&b.top<c.bottom&&b.bottom>c.top)t.style.top=Math.round(c.bottom+8)+'px';return q;};}
  VPC.fit=()=>{const s=scr();if(s)fit(s,isO(s));};
  function tick(now){const s=scr(),ar=s==='ar',U=ar&&AR.see&&AR.see.car&&!AR.see.cr?AR.see:null,on=ar?!!U&&AR.st==='fight':!!s;if(W_.classList.contains('on')!==on)W_.classList.toggle('on',on);if(!on){document.body.classList.remove('vpsm','vpf');return;}
    const op=isO(s);if(op){if(ar){if(U.vp0==null)U.vp0=vpUnit(U,null);vpPut(B,vpHtml(vpUnit(U,U.dmg),U.vp0,{sm:!big()}));}
      else if(!VPC.down||!VPC.cur){/* 部品を引いている間は数えない */if(VPC.ver!==CB.ver){VPC.ver=CB.ver;VPC.base=VPC.cur;VPC.sk='';}const M=mvState(),k=[CB.ver,M.key,STATS.weight].join();if(k!==VPC.sk){VPC.sk=k;const c=vpMe(null);if(c){VPC.cur=c;if(VPC.base&&vpDiff(VPC.base,c))VPC.prev=VPC.base;}}vpPut(B,vpHtml(VPC.cur,VPC.prev,{df:1,sm:!big()}));}}
    fit(s,op);}
  addEventListener('pointerdown',e=>{if(e.target===cv)VPC.down=true;},true);for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{VPC.down=false;},true);
  {const _v=vehUiReset;vehUiReset=function(){if(!CB.building)VPC.reset();return _v.apply(this,arguments);};}
  setInterval(()=>{if(!document.hidden)try{tick();}catch(e){if(!VPC.er){VPC.er=1;console.warn('戦闘能力の札',e);}}},350);addEventListener('resize',()=>setTimeout(tick,60));VPC.tick=tick;
  LAYU.bld.push(['vpW','#vpW','戦闘能力','']);LAYU.tst.push(['vpW','#vpW','戦闘能力','']);WKBLD.add('vpW');WORG.vpW='0 0';if(!WINS.includes('vpW'))WINS.push('vpW');WNAME.vpW='戦闘能力';WFKEEP.add('vpW');
  /* 戦闘試験の選ぶ画面：行の「能力」を押すと、その横に開く（js/arena-ui.js が行にボタンを出す） */
  if(!$('arW'))return;const Q=document.createElement('div');Q.id='vpQ';Q.setAttribute('role','dialog');$('arW').append(Q);let qb=null;
  VPC.shut=()=>{if(!qb)return false;qb=null;Q.classList.remove('on');for(const b of $('arW').querySelectorAll('[data-vp][aria-expanded=true]'))b.setAttribute('aria-expanded','false');return true;};
  VPC.show=(b,q)=>{const k=arWk(q.src),same=qb===b.dataset.vp;VPC.shut();if(same)return;qb=b.dataset.vp;b.setAttribute('aria-expanded','true');Q.setAttribute('aria-label',q.name+'の戦闘能力');const put=()=>{Q.innerHTML='<h3></h3>'+vpHtml(VPC.M.get(k)||null,null);Q.firstChild.textContent=q.name;Q.classList.add('on');const r=b.getBoundingClientRect(),F=b.closest('.arF').getBoundingClientRect(),w=Q.offsetWidth,h=Q.offsetHeight,x=F.left<innerWidth/3?F.right+8:F.left-w-8,ok=x>=8&&x+w<=innerWidth-8;/* 横に入らない画面では、押した行の下か上 */
      Q.style.left=(ok?x:clamp(r.left,12,innerWidth-w-12))+'px';Q.style.top=clamp(ok?r.top-40:r.bottom+8+h<innerHeight?r.bottom+8:r.top-h-8,12,Math.max(12,innerHeight-h-12))+'px';};
    put();if(!VPC.M.has(k))setTimeout(()=>{vpSrc(q.src);if(qb===b.dataset.vp&&b.isConnected)put();},40);};
  $('arW').addEventListener('pointerdown',e=>{if(qb&&!e.target.closest('#vpQ,[data-vp]'))VPC.shut();},true);$('arW').addEventListener('keydown',e=>{if(e.key==='Escape'&&VPC.shut())e.stopPropagation();},true);$('arW').addEventListener('scroll',()=>VPC.shut(),true);
});
const vpDiff=(a,b)=>Object.keys(VPC.R).some(k=>VPC.n(k,a[k])!==VPC.n(k,b[k]))||a.kd.join()!==b.kd.join();
/* ---- 旅と試しに走る画面：「車体」の一覧のいちばん上 ---- */
{let t0=0,c=null,b=null,vs=null,pl=null;const _s=dmShow;dmShow=function(){DMENU.mn=DMENU.open==='diCar'&&VPC.open.drv!==0&&innerHeight>=500?150:130;const r=_s.apply(this,arguments),T=document.getElementById('diTree'),I=DMENU.open==='diCar'&&!T.hidden&&T.firstChild;if(!I)return r;
   let e=I.querySelector('.vpd'),mk=!e;if(mk){e=document.createElement('div');e.className='vpd';e.innerHTML='<button type="button"><span>戦闘能力</span></button><div></div>';I.prepend(e);e.firstChild.onclick=x=>{x.stopPropagation();VPC.open.drv=VPC.open.drv===0?1:0;try{localStorage.setItem('crawlerPower',JSON.stringify(VPC.open));}catch(q){}t0=0;dmShow();dmFit();};}
   const op=VPC.open.drv!==0,n=performance.now();if(e.classList.contains('op')!==op){e.classList.toggle('op',op);mk=true;}e.firstChild.setAttribute('aria-expanded',op);
   if(op){if(n-t0>1500||vs!==VS){t0=n;vs=VS;try{const D=CFG.dmg&&cbHasDmg(CFG.dmg)?cbD(CFG.dmg):null;c=vpMe(D,wpOff);b=D?vpMe(null,wpOff):null;}catch(q){c=null;if(!VPC.er){VPC.er=1;console.warn('戦闘能力の札',q);}}}vpPut(e.lastChild,vpHtml(c,b,{sm:1}));/* ほかの行も並ぶので、2列の低い形 */}
   /* 一覧を開いたときは、札の分の高さも入れて場所を決め直す */if(DMENU.pl!==pl){DMENU.pl=null;mk=true;}if(mk)dmFit();pl=DMENU.pl;return r;};}
