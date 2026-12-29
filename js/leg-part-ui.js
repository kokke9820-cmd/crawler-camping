'use strict';
/* ==== 脚の部分を選ぶ（作者の指示 2026-12-26「脚パーツのすべての部分を回転移動できるようにする」）。動かし方は leg-part.js ====
   ・脚を押す＝脚全体。選んだ脚をもう一度押す＝押した所の部分。同じ部分をもう一度押す＝脚全体に戻る。「細かく」の「脚の部分」の一覧からも選べる
   ・選んだ部分は SELG.pt。selgP が、その部分の動きを「車両から見た向き」に直して p.fx として渡し、selgSave が元の形（p.pm・p.pz）へ戻す。
     だから、十字・回転・大きさ・数字で・最初に戻す・左右対称・戻すは、脚全体と同じ処理がそのまま効く
   gear-pick.js のあとに読む ==== */
const LPN={strut:'車体とのつなぎ',hip:'付け根',la0:'太ももの装甲',la1:'すねの装甲',la2:'足先の節の装甲'};
const lpName=k=>LPN[k]||(k==='la3'?lzName('thigh2')+'の装甲':k.startsWith('ram')?'油圧の筒'+(+k.slice(3)+1):lzName(k));
const lpPz=k=>k.startsWith('la')?'la':k.startsWith('ram')?'ram':k;
// 選んでいる部分（なければ ''）
const lpPt=()=>SELG&&SELG.kind==='leg'&&SELG.pt||'';
const lpR3=v=>Math.round(v*1e5)/1e5;
// 向きの行列から角度3つへ（fpM の逆）
function lpDeg(M){const D=Math.PI/180,d=v=>{v=Math.round(v/D*1e3)/1e3;if(v<=-180)v+=360;return Math.abs(v)<.002?0:v;},x=m4dir(M,[1,0,0]),y=m4dir(M,[0,1,0]),z=m4dir(M,[0,0,1]);if(Math.abs(y[0])>.99999)return[d(Math.atan2(-x[2],z[2])),d(FRONT*(y[0]>0?1:-1)*Math.PI/2),0];
  return[d(Math.atan2(z[0],x[0])),d(FRONT*Math.asin(clamp(y[0],-1,1))),d(FRONT*Math.atan2(y[2],y[1]))];}
// マスの脚 p を調べた結果
function lpInfo(p){const G=legGeom(),q=G.pts.find(q=>q.p?q.p.i===p.i&&q.p.j===p.j:clamp(Math.floor(q.x+L/2),0,L-1)===p.i&&q.s===(p.j+.5<W/2?-1:1));if(!q)return null;LZG=G;const h=effClear();return lpRest(lpC0(G.c),q.p?Object.assign({},q,{p:lpRaw(p)}):q);}
const lpRaw=p=>{if(!p._pt)return p;const o=Object.assign({},p);o.fx=p._fx;return o;};
// 選んだ脚の部分の一覧
function lpList(){const S=selgP();if(!S)return[];const R=lpInfo(S.P[S.k]);if(!R)return[];return R.ks.slice().sort((a,b)=>{const n=k=>k.startsWith('ram')?50+ +k.slice(3):LPORD.indexOf(k);return n(a)-n(b);});}
function lpWorld(p,k){const w=p._fx,R=lpHas(p)?lpInfo(p):null,Q=R&&R.Q[k]||M4.id();return{Q:w&&w.r?M4.mul(lpAng(w.r),Q):Q,s:w&&w.s||1};}
const lpSame=Q=>[0,5,10].every(i=>Math.abs(Q[i]-1)<1e-6);
function lpView(p,k){const T=p.pm&&p.pm[k]||{},{Q,s}=lpWorld(p,k),one=lpSame(Q),r={},z=lzK({p},lpPz(k));if(T.o)r.o=one&&s===1?T.o.slice():m4dir(Q,T.o).map(v=>Math.round(v*s*1e4)/1e4);if(T.r)r.r=one?T.r.slice():lpDeg(M4.mul(Q,M4.mul(lpAng(T.r),lpInv(Q,1))));if(T.u)r.u=1;if(z!==1)r.s=z;return Object.keys(r).length?r:undefined;}
function lpStore(p,k,v){v=v||{};const {Q,s}=lpWorld(p,k),one=lpSame(Q),Qi=lpInv(Q,1),T={},old=p._v?JSON.parse(p._v):{},was=p.pm&&p.pm[k]||{},same=f=>JSON.stringify(v[f])===JSON.stringify(old[f]);
  // 触っていない方は、直して戻すと少しずつずれるので、元の値のまま残す
  const o=same('o')?was.o:v.o&&(one&&s===1?v.o:m4dir(Qi,v.o).map(x=>lpR3(x/s))),r=same('r')?was.r:v.r&&(one?v.r:lpDeg(M4.mul(Qi,M4.mul(lpAng(v.r),Q))));if(o&&o.some(x=>x))T.o=o;if(r&&r.some(x=>x))T.r=r;if(v.u)T.u=1;
  const pm=Object.assign({},p.pm);if(Object.keys(T).length)pm[k]=T;else delete pm[k];if(Object.keys(pm).length)p.pm=pm;else delete p.pm;
  const n=lpPz(k);if((v.s||1)!==(old.s||1)){const z=v.s==null?null:lzV(v.s);/* 最初に戻す＝全部の脚の大きさに合わせる */lzPut(p,n,z===lzK(null,n)?null:z);}}
{const _p=selgP;selgP=function(){const S=_p.apply(this,arguments),k=lpPt();if(!S||!k)return S;for(const n of[S.k,S.m])if(n>=0){const p=S.P[n];if(p._pt)continue;p._fx=p.fx;p._pt=k;const v=lpView(p,k);if(v)p.fx=v;else delete p.fx;p._v=v?JSON.stringify(v):'';}return S;};}
{const _s=selgSave;selgSave=function(kind,P){for(const p of P)if(p._pt){const v=p.fx,k=p._pt;if((v?JSON.stringify(v):'')!==p._v)lpStore(p,k,v);if(p._fx)p.fx=p._fx;else delete p.fx;delete p._fx;delete p._pt;delete p._v;}return _s.apply(this,arguments);};}
// 1マスの幅で動かすとき・中央へのそろえ
{const _m=selgMove;selgMove=function(di,dj){if(!lpPt())return _m.apply(this,arguments);selgSet((p,mir)=>{const T=JSON.parse(JSON.stringify(p.fx||{})),o=(T.o||[0,0,0]).slice();o[0]=r3(clamp(o[0]+di,-200,200));o[2]=r3(clamp(o[2]+(mir?-dj:dj),-200,200));T.o=o;const c=fpClean(T);if(c)p.fx=c;else delete p.fx;},'');};}
{const _c=cenGear;cenGear=function(){if(lpPt()){toast('脚の部分は、車体の中央にはそろえられません。脚全体を選ぶと、そろえられます');return;}return _c.apply(this,arguments);};}
// 撤去：装甲はその節だけ外す。ほかの部分は、ないと歩けないので外さない
{const _r=rmInfo;rmInfo=function(){const k=lpPt();if(!k||!selgOn())return _r.apply(this,arguments);const n='脚の'+lpName(k);if(!k.startsWith('la'))return{n,one:()=>{},both:null};const S=selgP();if(!S)return null;const f=A=>()=>{const T=selgP();for(const q of A)if(q>=0)laPut(T.P[q],+k[2],'none');selgSave('leg',T.P);};return{n,one:f([S.k]),both:S.m>=0?f([S.k,S.m]):null};};}
{const _r=rmDo;rmDo=function(){const k=lpPt();if(k&&selgOn()&&!k.startsWith('la')){toast(`脚の${lpName(k)}だけを撤去することはできません。脚ごと撤去するときは、もう一度押して脚全体を選びます`);return true;}return _r.apply(this,arguments);};}
/* 足首を垂直に戻す（二脚。作者の指示 2026-12-28「姿勢変更で直らなくなった足首を垂直に戻せるようにして」）：脚全体・付け根・ひざなどを傾けると、足首と足の裏も一緒に傾く。
   足首を回しても、つま先の向きは作者が決めたとおりのままなので、足の裏は傾いたまま残っていた。ここで足首・足先の節・つま先の傾きだけを消し（水平の向きは残す）、足の裏を、傾ける前の地面の高さに置き直す */
const lpUpR=Q=>{const f=m4dir(Q,[1,0,0]),s=m4dir(Q,[0,0,1]),a=Math.hypot(f[0],f[2])>.3?Math.atan2(-f[2],f[0]):Math.atan2(s[0],s[2]);return M4.ry(a);};
function lpLow(p){let y=1e9;for(const o of GEARHIT.rec('leg',p))if(o.pt==='toe'){const V=GEARHIT.T(o.m).V,M=o.M||M4.id();for(let i=0;i<V.length;i+=3){const v=M[1]*V[i]+M[5]*V[i+1]+M[9]*V[i+2]+M[13];if(v<y)y=v;}}return y;}
function lpUp(){const pt=SELG.pt;delete SELG.pt;
  selgSet(p=>{const put=(k,f)=>{const T=Object.assign({},p.pm&&p.pm[k]);f(T);const pm=Object.assign({},p.pm);if(Object.keys(T).length)pm[k]=T;else delete pm[k];if(Object.keys(pm).length)p.pm=pm;else delete p.pm;},
      save=()=>{const g=legCfg();CFG.legs=Object.assign({on:true},g,{P:(g.P||[]).map(q=>q.i===p.i&&q.j===p.j?p:q)});};
    const wd=(p,k)=>lpWorld(Object.assign({},p,{_fx:p.fx||{},_pt:0}),k);/* 脚全体の傾きも入れて見る */
    if(!legCfg().P)selgSave('leg',selgP().P);
    // 傾きのない姿の足の裏の高さ
    const old=[p.fx,p.pm];delete p.fx;delete p.pm;save();const y0=lpLow(p);if(old[0])p.fx=old[0];if(old[1])p.pm=old[1];
    for(const k of['ankle','end','toe']){const Q=wd(p,k).Q,W=M4.mul(Q,lpAng(p.pm&&p.pm[k]&&p.pm[k].r||[0,0,0])),r=lpDeg(M4.mul(lpInv(Q,1),lpUpR(W))).map(lpR3);put(k,T=>{if(r.some(v=>Math.abs(v)>.01))T.r=r;else delete T.r;if(k==='toe'&&T.o)delete T.o;});}
    for(let i=0;i<3;i++){save();const e=y0-lpLow(p);if(!(Math.abs(e)>.004&&Math.abs(e)<9))break;const{Q,s}=wd(p,'toe'),d=m4dir(lpInv(Q,1),[0,e/s,0]);put('toe',T=>{T.o=(T.o||[0,0,0]).map((v,j)=>lpR3(v+d[j]));});}},'足首を垂直に戻しました');
  if(pt){SELG.pt=pt;selWinRender();}}
/* 節の角度（作者の指示 2026-12-29「細かく、で戦車の各脚の節の角度を変えられるようにする」）：脚を選んだまま、太もも・すね・足先などの角度を1つの画面で変える。
   ・b＝曲げる：いま描いている節の本当の角度（0＝水平、−90＝真下。つま先は0＝平ら）。y＝水平回転（0＝もとの向き。＋が前、二脚は外）。左右の組は鏡の向きに動く
   ・足の裏は地面に着いたままなので、節が2つの脚は、太ももを変えるとすねが、すねを変えると太ももが付いて動く。足が届かない角度にはしない
   ・値の置き場所は「脚の部分」の回転と同じ pm の r */
let LPJB=0;/* 角度を探している間は、すき間の棒を作らない（重い） */
const LPJ=['thigh','thigh2','shin','end','toe'];
function lpjFrame(p){const s=p.j+.5<W/2?-1:1,a=(p.a||0)*Math.PI/180,b=bipT(),d=b?[FRONT*Math.cos(a),0,s*Math.sin(a)]:[FRONT*Math.sin(a),0,s*Math.cos(a)],f=!b&&Math.abs(d[0])<.8,to=f?[FRONT,0,0]:[0,0,s];
  const t=Math.atan2(d[2],d[0])-(FRONT>0?0:Math.PI);let C=M4.ry(t);if(m4dir(C,d)[0]*FRONT<.99)C=M4.ry(-t);const Ci=lpInv(C,1),dr=r=>v3.dot(m4dir(M4.mul(Ci,M4.mul(lpAng(r),C)),d),r[1]?[0,1,0]:to);
  return{C,Ci,d,f,b,sy:dr([5,0,0])<0?-1:1,sb:dr([0,5,0])<0?-1:1};}
const lpjR=(p,k,F)=>lpDeg(M4.mul(F.C,M4.mul(lpAng(p.pm&&p.pm[k]&&p.pm[k].r||[0,0,0]),F.Ci)));
// いま描いている節の角度（部分:度）
function lpjNow(p,F){const o={};for(const q of GEARHIT.rec('leg',p))if(/^(s0|sm|s1|s2)$/.test(q.m.lz)&&o[q.pt]==null){const M=q.M||M4.id(),h=Math.hypot(M[0],M[2]);o[q.pt]=Math.atan2(M[1],M[0]*F.d[0]+M[2]*F.d[2]<0?-h:h)*180/Math.PI;}o.toe=lpjR(p,'toe',F)[1]*F.sb||0;return o;}
function lpjRows(){const S=selgP();if(!S)return null;const p=S.P[S.k],F=lpjFrame(p),N=lpjNow(p,F),A=lpList().filter(k=>LPJ.includes(k)&&N[k]!=null).sort((a,b)=>LPJ.indexOf(a)-LPJ.indexOf(b));if(!A.length)return null;
  return{A:A.map(k=>({k,n:lpName(k),b:N[k],y:lpjR(p,k,F)[0]*F.sy||0,bl:F.b&&k!=='toe'?['後ろへ','前へ']:/^(shin|end)$/.test(k)?['内へ','外へ']:['下へ','上へ'],yl:F.f?['後ろへ','前へ']:['内へ','外へ']}))};}
// w＝'b'（曲げる）か 'y'（水平回転）。v＝新しい角度。k がなければ、この脚の節の角度を全部、最初に戻す
function lpjSet(k,w,v){const pt=SELG.pt,n0=history.length;delete SELG.pt;let ng=0;const D=Math.PI/180,near=(a,b)=>((a-b+540)%360+360)%360-180;
  selgSet(p=>{const put=(k,T)=>{const pm=Object.assign({},p.pm);if(Object.keys(T).length)pm[k]=T;else delete pm[k];if(Object.keys(pm).length)p.pm=pm;else delete p.pm;};
    if(!k){for(const n of LPJ)if(p.pm&&p.pm[n]){const T=Object.assign({},p.pm[n]);delete T.r;put(n,T);}return;}
    const F=lpjFrame(p),bend=(k,i,q)=>{const r=lpjR(p,k,F);r[i]=clamp(q,i?-85:-170,i?85:170)*(i?F.sb:F.sy);if(Math.abs(q)>(i?85:170))ng=1;const T=Object.assign({},p.pm&&p.pm[k]),o=lpDeg(M4.mul(F.Ci,M4.mul(lpAng(r),F.C))).map(lpR3);if(o.some(x=>Math.abs(x)>.005))T.r=o;else delete T.r;put(k,T);};
    if(w==='y'){bend(k,0,v);return;}if(k==='toe'){bend(k,1,v);return;}
    if(!legCfg().P)selgSave('leg',selgP().P);
    const save=()=>{const g=legCfg();CFG.legs=Object.assign({on:true},g,{P:(g.P||[]).map(q=>q.i===p.i&&q.j===p.j?p:q)});},old=p.pm,N=lpjNow(p,F);
    // 節が2つの脚は、足首の高さが変わらないように動く。すねの角度は、太ももを動かして作る（J＝すね1°に要る太ももの角度）
    const q=k==='shin'&&!F.b&&N.thigh2==null?'thigh':k,[a,b]=legGeom().len,J=N=>q===k?1:clamp(-b*Math.cos(N.shin*D)/(a*(Math.cos(N.thigh*D)||1e-3)),-4,4),to=clamp(v,-178,178),sg=Math.sign(near(to,N[k]));
    // 近づいた形だけを受け入れ、離れたら（足が届かないと、逆へ動く）1つ前の形へ戻って、歩みを半分にする。頼まれた角度は通り越さない
    let best=1e9,keep=old,st=0;LPJB=1;try{for(let i=0;i<9;i++){save();const M=lpjNow(p,F),e=near(to,M[k]);if(Math.abs(e)<best&&(!sg||e*sg>-1)){best=Math.abs(e);keep=p.pm;st=clamp(e*J(M),-40,40);}else{st/=2;if(keep)p.pm=keep;else delete p.pm;}if(best<.1||Math.abs(st)<.4)break;bend(q,1,lpjR(p,q,F)[1]*F.sb+st);}}finally{LPJB=0;}
    ng=0;if(keep)p.pm=keep;else delete p.pm;if(best>1)ng=1;save();
    // 足先の短い節は、もとの角度のままにする（一緒に傾くと、足首が折れて見える）
    if(q!=='end'&&N.end!=null){bend('end',1,lpjR(p,'end',F)[1]*F.sb+near(N.end,lpjNow(p,F).end));save();}},k?'':'この脚の節の角度を、最初に戻しました');
  if(history.length>n0&&history[history.length-1]===snapshot())history.pop();if(ng)toast('足が地面に届かなくなるので、ここまでしか変えられません');if(pt&&SELG)SELG.pt=pt;selWinRender();if(k)lpFlash(k);}
// 部分を選ぶ。'' で脚全体
function lpPick(k){if(!SELG||SELG.kind!=='leg')return;if(k)SELG.pt=k;else delete SELG.pt;showSel();selWinRender();lpFlash();}
// 選んだ部分を、少しの間、線で囲む
function lpFlash(k0){const k=k0||lpPt();if(!k||typeof PLIST==='undefined'||!PLIST.flashPts)return;const S=selgP();if(!S)return;const V=[];for(const n of[S.k,S.m])if(n===S.k)for(const o of GEARHIT.rec('leg',S.P[n]))if(o.pt===k){const b=GEARHIT.T(o.m).b;for(let i=0;i<8;i++)V.push(lgPt(o.M||M4.id(),[b[i&1?3:0],b[i&2?4:1],b[i&4?5:2]]));}if(V.length)PLIST.flashPts(V);}
let lpTold=0;
afterLoad(()=>{
  const flat=(x,y,h)=>{const [O,D]=bkRay(x,y);if(Math.abs(D[1])<.02)return null;const t=(h-O[1])/D[1];return t>0&&t<300?[O[0]+D[0]*t,O[2]+D[2]*t]:null;};
  {const _s=gearGrabStart;gearGrabStart=function(x,y){const g0=SELG&&SELG.kind==='leg'?Object.assign({},SELG):null;GEARHIT.last=null;const r=_s.apply(this,arguments),h=GEARHIT.last;if(!r||!ggrab||!h||h.kind!=='leg'||!g0||h.p.i!==g0.i||h.p.j!==g0.j)return r;const pt=h.op&&h.op.pt||'';ggrab.lp={pt,was:g0.pt||''};
      // 選んである部分をつかんで引くと、その部分だけが水平に動く
      if(g0.pt&&g0.pt===pt&&editable()){const S=selgP(),o=n=>n>=0?((S.P[n].fx||{}).o||[0,0,0]).slice():null;ggrab.lpd={h:h.P[1],s:flat(x,y,h.P[1]),a:o(S.k),b:o(S.m)};}return r;};}
  {const _m=gearGrabMove;gearGrabMove=function(x,y){const g=ggrab,d=g&&g.lpd;if(!d)return _m.apply(this,arguments);const q=d.s&&flat(x,y,d.h);if(!q)return;const st=SNSTEP(),G=v=>Math.round(v/st)*st,X=G(q[0]-d.s[0]),Z=G(q[1]-d.s[1]);if(d.X===X&&d.Z===Z||d.X==null&&!X&&!Z)return;d.X=X;d.Z=Z;g.moved=true;const S=selgP();if(!S)return;
      const put=(p,o,m)=>{const T=JSON.parse(JSON.stringify(p.fx||{}));T.o=[r3(clamp(o[0]+X,-200,200)),o[1],r3(clamp(o[2]+(m?-Z:Z),-200,200))];const c=fpClean(T);if(c)p.fx=c;else delete p.fx;};put(S.P[S.k],d.a,0);if(S.m>=0)put(S.P[S.m],d.b,1);selgSave('leg',S.P);};}
  {const _e=gearGrabEnd;gearGrabEnd=function(){const g=ggrab,c=g&&g.lp;if(g&&g.lpd&&g.moved){ggrab=null;history.push(g.snap);if(history.length>60)history.shift();redoStack=[];changed(true);selWinRender();return true;}
      const r=_e.apply(this,arguments);if(c&&!r&&SELG&&SELG.kind==='leg')lpPick(c.pt===c.was?'':c.pt);else if(g&&g.kind==='leg'&&!r&&!lpTold){lpTold=1;toast('同じ脚をもう一度押すと、押した所の部分だけを選べます');}return r;};}
  // 小窓：「脚の部分」の一覧と、部分を選んでいるときの行
  {const _h=selgHtml;selgHtml=function(){const k=lpPt();if(!SELG||SELG.kind!=='leg')return _h.apply(this,arguments);const S=selgP();if(!S)return _h.apply(this,arguments);const A=lpList();if(k&&!A.includes(k)){delete SELG.pt;return selgHtml();}const p=S.P[S.k],ch=n=>{const T=p.pm&&p.pm[n];return T&&(T.o||T.r)?'動かした':null;};
      let h='<div class="ahd">脚の部分</div>'+SB('lp:','','脚全体',null,!k)+A.map(n=>SB('lp:'+n,'',lpName(n),ch(n),n===k)).join('');
      if(k){const T=p.fx||{};if(bipT()&&/^(ankle|end|toe)$/.test(k))h+=SB('lpv','⊥','足首を垂直に戻す');if(!/^(la|ram|toe|strut)/.test(k))h+='<div class="ahd">脚の部分：先の部分</div>'+SB('lu:0','','いっしょに動かす',null,!T.u)+SB('lu:1','','動かさない',null,!!T.u);
        return h+'<div class="ahd" style="color:var(--ac)">自由に動かす・回す（見た目だけ）</div>'+fpRows(T,true);}
      return h+(bipT()?SB('lpv','⊥','足首を垂直に戻す'):'')+(S.P.some(q=>q.pm||q.pz)?SB('lp0','↺','この脚の部分を全部、最初に'):'')+_h.apply(this,arguments);};}
  {const _b=selgBind;selgBind=function(box){const r=_b.apply(this,arguments);if(!SELG||SELG.kind!=='leg')return r;const on=(s,f)=>box.querySelectorAll(s).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b.dataset.sx.slice(3));});
      on('[data-sx^="lp:"]',lpPick);on('[data-sx^="lu:"]',v=>selgSet(p=>{const T=Object.assign({},p.fx);if(+v)T.u=1;else delete T.u;if(Object.keys(T).length)p.fx=T;else delete p.fx;},+v?'この部分だけが動きます':'先の部分もいっしょに動きます'));
      on('[data-sx="lpv"]',lpUp);
      on('[data-sx="lp0"]',()=>selgSet(p=>{delete p.pm;delete p.pz;},'この脚の部分を全部、最初に戻しました'));return r;};}
});
