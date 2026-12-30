'use strict';
/* ==== 武器ごとの特徴（作者の指示 2026-12-28「複合武器は火器管制の割に複数の武器を使える利点。その分ダメージ割合は減少」「ミサイルは命中すると複数の面にダメージ」「レーザーは電力消費が非常に大きい」「迫撃砲は射程を二倍」） ====
   数字はすべて仮。撃つ所（js/vehicle.js の cbShoot・cbResolve、js/base-wall.js の fwAim）から呼ぶ。武器の表 WSTAT ができたあとに読む */
/* ---- 複合武器 ---- 1門に数えるが、付いている武器を全部撃つ。代わりに、どの武器も威力が下がる（2種類は75%、3種類は65%）
   m＝上に載った機関銃 a＝細い機関砲 r＝ミサイルの筒。形に見えている銃口だけを武器にする */
const WKP={m:{n:'機関銃',r:350,d:4,p:20,f:7,v:750,s:.014,k:'mg',at:[.5,.6,.3]},a:{n:'機関砲',r:520,d:18,p:65,f:1.6,v:800,s:.006,k:'ac',at:[.9,0,.4]},r:{n:'ミサイル',r:700,d:35,p:90,f:.35,v:130,s:0,k:'missile',at:[.3,.4,.6]}};
const WKC={w_t8dual:'a',w_t8fat:'a',w_t8rail:'m',w_t8slim:'r',w_t9tile:'m',w_t9boat:'m',w_t9disc:'r',w_uatwin:'m',w_ualong:'m',w_iarail:'m',w_iawing:'m',w_t9eye:'mr',w_uacigar:'ar',w_iatier:'am'},WKDV=[1,.75,.65];
for(const[k,q]of Object.entries(WKC)){const w=WSTAT[k],x=WKDV[q.length];if(!w||w.sub)continue;w.d0=w.d;w.d*=x;w.sub=[...q].map(c=>Object.assign({},WKP[c],{d:WKP[c].d*x}));}
// 強さの順番（火器管制席が受け持つ順）に使う、1秒の威力
const wkPow=w=>{const a=cbW(w);return a.d*a.f+(w.st.sub||[]).reduce((s,q)=>s+q.d*q.f*w.sk,0);};
// 主砲のほかに付いている武器を撃つ。st＝撃つ間かくの控え、fire(武器,性能)
function wkSub(w,st,dt,dist,yw,fire){const c=st.c||(st.c=w.st.sub.map(q=>Math.random()/q.f));w.st.sub.forEach((q,i)=>{c[i]-=dt;if(c[i]>0)return;const u=Object.assign({},w,{st:q,name:w.name+'の'+q.n}),Q=cbW(u);if(dist>Q.r)return;c[i]=1/Q.f*(.85+.3*Math.random());
  const d=w.nrm?w.fwd.map((v,j)=>v*Math.cos(yw)-w.zax[j]*Math.sin(yw)):rotVec(w.base,yw),n=w.nrm||[0,1,0],z=v3.cross(d,n),s=w.sk,e=q.k==='missile'&&Math.random()<.5?-1:1;u.reach=w.reach*q.at[0];u.pos=w.pos.map((v,j)=>v+n[j]*q.at[1]*s+z[j]*q.at[2]*s*e);fire(u,Q);});}
/* ---- ミサイル ---- 当たった面のほかに、近い2つの面も爆風で傷める。生物の顔は小さいので、爆風では傷まない */
const WKB={k:.4,arm:.3};
function wkBlast(T,TD,z,pl,W_){if(T.K&&T.K.mk||cbWreck(T,TD))return'';const x=pl[0]*T.front,s=cbSide(pl[2],T.front),o=s==='L'?'R':'L',a=Math.abs(pl[2]),up=Math.max(0,pl[1]-T.FY),R={F:T.hl-x,B:T.hl+x,[s]:T.hw-a,[o]:T.hw+a,T:T.H-pl[1],['G'+s]:up+T.hw-a,['G'+o]:up+T.hw+a};if(T.an||T.cr)delete R.F;delete R[z];
  const L=Object.keys(R).filter(k=>T.zones[k]&&cbZf0(T,TD,k)>0).sort((p,q)=>R[p]-R[q]).slice(0,2),N=[];for(const k of L){if(cbWreck(T,TD))break;const d=cbHurt(T,TD,k,W_.d*WKB.k*(W_.p>=cbPlate(T,TD,k).mm?1:WKB.arm));if(d>=1)N.push((T.cr&&T.cr.K.zn[k]||T.an&&T.K.zn&&T.K.zn[k]||ZN[k])+' −'+Math.round(d));}
  if(N.length)CB.txt.push({p:cbToW(T===CB.opp?{x:T.x,y:T.y,z:T.z,h:T.h}:cbMeS(),[pl[0],pl[1]+1,pl[2]]),s:'爆風 '+N.join('・'),c:'#ffc080',life:1.3});return N.length?`、爆風で${N.join('・')}`:'';}
/* 自分の車両が撃つのに使える電気：蓄電池に残りがあれば足りる。なければ、作る電気の余り */
const wkPw=()=>{if(batGet()>.01)return 1e9;const P=powSum();return powGen(P)-P.life-P.mot*motDrv();};
/* ---- レーザー ---- 撃つ間、とても大きな電力を使う（要る電力＝1秒の威力。冷蔵庫の約20台分）。余った電力が足りない分だけ、撃つ間かくがのび、1割もないと撃てない */
const wkNeed=w=>w.st.k==='laser'?Math.round((w.st.d0||w.st.d)*w.st.f*w.sk):0,wkFree=V=>V===CB.me&&!(typeof AR!=='undefined'&&AR.on)?wkPw():V.bat>0?1e9:V.pwr==null?1e9:V.pwr;
const wkRate=(V,L)=>{const n=L.reduce((a,w)=>a+wkNeed(w),0),r=n?clamp(wkFree(V)/n,0,1):1;return[r<.1?0:r,n];};
// 自分の車両は js/fuel.js の powTick が電池を減らす。戦闘試験と相手の車両は、1台ずつの電池（V.bat）をここで減らす
function wkLas(V,C,mine,on,w,dt){const[r,n]=wkRate(V,C.list);if(!on)return r;if(mine&&V===CB.me&&!(typeof AR!=='undefined'&&AR.on)){POW.lt=ANIMT;POW.las=n*r;}else if(V.bat>0&&n)V.bat-=wkNeed(w)*Math.max(0,1-Math.max(0,V.pwr||0)/n)*dt*.1/* 1秒＝0.1時間 */;return r;}
{const _a=cbAnalyze;cbAnalyze=function(){const R=_a.apply(this,arguments);if(R){R.pwr=STATS.sup-STATS.dem;R.bat=batCap();}return R;};}
{const _p=powWarn;powWarn=function(s){const t=_p(s);if(t)return t;const V=!CB.building&&cbMe();if(!V)return'';const L=V.weaps.filter(w=>!wpOff(w)),[r,n]=wkRate(V,L);return n&&r<1?`レーザーを撃つ電力が足りません（要る ${n}・余り ${Math.max(0,Math.floor(wkFree(V)))}）。蓄電池を足すと、ためた分だけ撃てます。${r?`撃つ速さが${Math.round(r*100)}%に落ちます`:'撃てません'}`:'';};}
/* ---- 得意・不得意 ---- （作者の決定 2026-12-30 案B「武器と車両に得意・不得意を付ける」）車両が相手のときだけ。生物には付けない
   ・大砲・レール砲・機関砲は、小さく速い車両に当たりにくい（dg＝いちばん外れやすいときの割合）。弾の大きい物ほど外れる
   ・機関銃は、厚い装甲に効きにくい（mg＝いちばん効かないときに引く割合。装甲がなくなった面には、そのまま効く）
   ・重い車両は、足回りと後ろに当たった傷みが増える（wk）。体が大きいので、席のない武器の遠くの撃ち損じも減る。ねらう側は、おまかせのとき、足回りを多くねらう（am） */
const FIT={dg:{he:.85,rail:.8,ac:.65},len:[5,12],v:[2,9],mg:.7,mm:[15,45],wt:[60,400],wk:2.5,am:.5};
const fitK=(x,q)=>clamp((x-q[0])/(q[1]-q[0]),0,1),fitWt=V=>V===CB.me&&V.wt==null?STATS.weight||0:V.wt||0;
const fitBig=V=>cbLive(V)?0:fitK(fitWt(V),FIT.wt); // 重い車両：0〜1
const fitSmall=V=>cbLive(V)?0:1-fitK((V.hl*2+V.hw*2+V.H)/3,FIT.len); // 小さい車両：0〜1
const fitDodge=(k,V,v)=>(FIT.dg[k]||0)*fitSmall(V)*fitK(Math.abs(v),FIT.v);
fitMul=(V,D,z,k)=>{if(cbLive(V))return 1;const Q=V.zones[z];return(k==='mg'&&cbArL(V,D,z)>0?1-FIT.mg*fitK(Q.mm,FIT.mm):1)*(z==='B'||z[0]==='G'?1+(FIT.wk-1)*fitBig(V):1);};
{const _f=cbFireShot;cbFireShot=function(w,W_,V,S,yw,TV,TS,mine,bonus,dist,off){if(off&&Math.random()<fitBig(TV))off=false;if(!off&&Math.random()<fitDodge(W_.k,TV,mine?CB.opp.v||0:VEH.v))off=true;return _f.call(this,w,W_,V,S,yw,TV,TS,mine,bonus,dist,off);};
 const _a=cbAimPt;cbAimPt=function(TV,TD,md){return _a(TV,TD,md==='auto'&&Math.random()<FIT.am*fitBig(TV)?'gear':md);};}
const fitTxt=k=>({he:'小さく速い車両には当たりにくい',rail:'小さく速い車両には当たりにくい',ac:'小さく速い車両には少し当たりにくい',mg:'厚い装甲には効きにくい'})[k]||'';
/* ---- 工房での案内 ---- */
const wkTxt=(st,z)=>[st.sub?'複合：'+[WKN[st.k]==='砲弾'?'大砲':WKN[st.k]==='レール弾'?'レール砲':WKN[st.k],...st.sub.map(q=>q.n)].join('＋'):'',st.k==='laser'?`撃つ電力 ${wkNeed({st,sk:z||1})}`:'',st.k==='rail'?`電力 ${RAILPW}`:'',st.k==='missile'?'3つの面を傷める':'',st.k==='mortar'?`射程 ${st.r}m`:''].filter(Boolean).join('・');
{const _n=rcNote;rcNote=function(w){const t=[wkTxt(w.st,w.sk),fitTxt(w.st.k)].filter(Boolean).join('<br>');return _n(w)+(t?`<br>${t}`:'');};}
{const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);try{document.querySelectorAll('#items button[data-tool]').forEach(b=>{const st=WSTAT[b.dataset.tool.replace(WPN_PRE,'')];if(!st||b.querySelector('.wkq'))return;const t=wkTxt(st);if(!t)return;const e=document.createElement('small');e.className='wkq';e.textContent=t;b.appendChild(e);});}catch(e){console.warn(e);}return r;};}
