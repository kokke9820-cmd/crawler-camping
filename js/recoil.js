/* ==== 砲の反動（作者の指示 2026-12-25「大きいほど威力があるが、撃ったとき反動でバランスを崩すように。大きさを変えるとその倍率は威力と反動にかかるように」） ====
   ・反動の強さ＝威力×弾の種類（RCK）。威力も反動も大きさの倍率がそのままかかり、重い砲はさらに増える（js/vehicle-late.js の cbW・hvyK）
   ・撃つと、砲と反対の向きへ車体が押され、ばねの上で傾いて揺れ戻る。軽い・細い・砲が高い車両ほど大きい。揺れている間は狙いもぶれる
   ・倒れる角度（mobLimits）をこえると横倒しになる。相手の車両も同じ計算で揺れる（倒れはしない）
   ・車両の重さは、その砲の分を引いて数える。引かないと、大きい砲は自分の重さで反動を打ち消してしまい「大きいほど崩れる」にならない
   数字はすべて仮。kv＝横へ押す割合（迫撃砲は上へ撃つので少ない） */
const RCK={mg:.012,ac:.012,he:.05,rail:.05,mortar:.05,missile:.008,laser:0},RCV={mortar:.35},RCO=8.2,RCZ=.2,RCG=2; // RCO＝揺れの速さ RCZ＝おさまりやすさ RCG＝見て分かるように強める分
// 重い車両ほど揺れにくいが、差をゆるめる（そのままだと30tのRVでも大砲で1°も揺れない）
const rcM=m=>m<=2?Math.max(.6,m):2*Math.pow(m/2,.45);
const rcNew=()=>({p:0,r:0,vp:0,vr:0,s:0});let RC=rcNew();
const rcJ=w=>cbW(w).d/tuK(w)/* 砲塔の上乗せ分では、反動は増やさない（代わりに回る速さが遅い） */*(RCK[w.st.k]||0); // 反動の強さ（t・m/s）
const rcWt=(w)=>{const o=w.key[0]==='i'&&items.find(q=>'i'+q.id===w.key);return o?ITEMS[o.t].wt*w.sk*w.sk:0;};
// 撃ったときに、向き u（車両の中の向き）へ受ける反動：{dv 前後の速さ, wp・wr 傾きの速さ}
function rcKick(V,w,u,mass){const J=rcJ(w)*(RCV[w.st.k]||1),l=Math.hypot(u[0],u[2])||1,x=u[0]/l,z=u[2]/l,m=rcM(mass),h=Math.max(.6,w.pos[1]),hc=V.H*.45;
  const I=s=>m*(hc*hc+s*s),q=J*h*RCG;return{dv:-J/m*x,wp:q*x/I(V.hl),wr:-q*z/I(V.hw)};}
const rcPeak=v=>Math.abs(v)/RCO*Math.exp(-RCZ*1.37); // その勢いで傾くいちばん大きい角度
const rcMass=w=>Math.max(.6,(STATS.weight||1)-rcWt(w));
const rcGrip=()=>legMode()?.7:1; // 脚は踏んばる
// 押されて下がる動き（s＝速さ。約0.35秒で止まる）。走る速さ VEH.v に足すと、ブレーキがすぐ打ち消すので別に動かす
function rcSlide(R,dt,o){if(!R||Math.abs(R.s)<.02)return;const d=R.s*dt,c=Math.cos(o.h),z=Math.sin(o.h),nx=o.x+c*d,nz=o.z+z*d;R.s*=Math.exp(-dt/.35);
  if(o===VEH&&(VEH.tip||hitRock(nx,nz,VEH.h)||mobBlock(nx,nz,Math.sign(d)*FRONT))){R.s=0;return;}o.x=nx;o.z=nz;}
function rcStep(R,dt){if(!R)return;for(let t=dt;t>1e-6;t-=.01){const s=Math.min(t,.01);for(const [a,v] of[['p','vp'],['r','vr']]){R[v]+=(-RCO*RCO*R[a]-2*RCZ*RCO*R[v])*s;R[a]+=R[v]*s;}}}
const rcShow=R=>[clamp(R.p,-.21,.21),clamp(R.r,-.21,.21)];
rcTilt=()=>DRIVE.on&&!CBREC&&!VEH.tip?rcShow(RC):[0,0];
{const _f=cbFireShot;cbFireShot=function(w,W_,V,S,yw,TV,TS,mine){const A=arguments,R=mine?w.fw?null/* 基地の武器の台 */:RC:CB.opp&&(CB.opp.rc=CB.opp.rc||rcNew());
  if(!R||!RCK[W_.k])return _f.apply(this,A);
  const rk=Math.min(.35,Math.hypot(R.p,R.r));if(rk>.01&&W_.s>0)A[1]=Object.assign({},W_,{s:W_.s+rk*.12}); // 揺れている間は狙いがぶれる
  const r=_f.apply(this,A);
  try{const u=cbDirL(S,[TS.x-S.x,0,TS.z-S.z]),k=rcKick(V,w,u,mine?rcMass(w):Math.max(.6,V.wt||10)),g=mine?rcGrip():1;
    R.vp+=k.wp*g;R.vr+=k.wr*g;R.s=clamp(R.s+k.dv*g,-4,4);
    if(mine)rcTip(R);}catch(e){if(!rcTip.er){rcTip.er=1;console.warn('反動',e);}}return r;};}
// 横倒し：揺れと今の傾きを足して、倒れる角度をこえるか
function rcLim(){return cyKind()==='two'?22:mobLimits().tip;}
function rcTip(R){if(VEH.tip||!DRIVE.on||performance.now()<(MOBT.grace||0))return;const pk=rcPeak(Math.hypot(R.vr,R.r*RCO))*Math.sign(R.vr||1),r=((cyKind()==='two'?0:VEH.roll+(STATS.roll||0))+pk)*180/Math.PI;
  if(Math.abs(r)>rcLim()&&Math.abs(pk)>.05){const s=Math.sign(r)||1;RC=rcNew();if(cyKind()==='two'){cyFall(s,'砲の反動が強すぎました');return;}
    VEH.tip={s,ax:'r'};VEH.v=0;mobHurt(s>0?'L':'R',30);mobHurt('T',15);toast('砲の反動で車両が転倒しました！「起こす」で起こせます');}}
{const _d=driveStep;driveStep=function(dt){rcStep(RC,dt);rcSlide(RC,dt,VEH);return _d.apply(this,arguments);};}
{const _s=startDrive;startDrive=function(){RC=rcNew();return _s.apply(this,arguments);};}
{const _v=vehUiReset;vehUiReset=function(){RC=rcNew();return _v.apply(this,arguments);};}
// 工房での案内：選んだ武装の威力と、横へ撃ったときの傾き
function rcNote(w){const V=cbMe();if(!V)return'';const W_=cbW(w),deg=Math.round(rcPeak(rcKick(V,w,[0,0,1],rcMass(w)).wr*rcGrip())*180/Math.PI*10)/10,L_=rcLim(),big=deg+Math.abs(STATS.roll||0)*57.3>L_;
  return`${hvyT(w.st,w.sk)?wtTxt(hvyT(w.st,w.sk))+'<br>':''}威力 ${Math.round(W_.d)}・反動 ${rcJ(w)?Math.max(.1,rcJ(w)).toFixed(1):'なし'}`+(rcJ(w)?`<br>横へ撃つと、車体が${deg<.5?'ほとんど傾きません':big?`<b style="color:#ff9070">倒れます</b>`:`約${deg<1?'1':Math.round(deg)}°傾きます`}`:'');}
const rcSelNote=o=>{const V=o&&cbMe(),w=V&&V.weaps.find(q=>q.key==='i'+o.id);return w?`<div style="flex-basis:100%;font-size:13px;line-height:1.5;margin:2px 2px 4px">${rcNote(w)}</div>`:'';};
// 選んだ武器の、倍率を入れた威力と重さ（o＝置いた武器か、面の武器）
const szTxt=o=>{const t=o&&(o.t||o.e&&EDGET[o.e]&&EDGET[o.e].w),st=t&&WSTAT[t];if(!st)return'';const sk=o.t?wefI(o):wefS(o),w=hvyT(st,sk);return`威力 ${Math.round(cbW({st,sk}).d)}${w?'・'+wtTxt(w):''}`;};
{const _h=selWinHtml;selWinHtml=function(){const h=_h.apply(this,arguments),s=selwS();if(!s)return h;const k='<div class="ahd">大きさ</div>',i=h.indexOf(k);return i<0?h:h.slice(0,i+k.length)+`<div class="mlN" style="flex-basis:100%;font-size:14px;line-height:1.5;margin:2px 2px 4px">${szTxt(s)}${[whoTxt('w'+SELW.q),lbTxt('w'+SELW.q),shrTxt()].filter(Boolean).map(t=>'<br>'+t).join('')}</div>`+h.slice(i+k.length);};}
const rcWorst=()=>{const V=cbMe();if(!V||!V.weaps.length)return null;return V.weaps.slice().sort((a,b)=>rcPeak(rcKick(V,b,[0,0,1],rcMass(b)).wr)-rcPeak(rcKick(V,a,[0,0,1],rcMass(a)).wr))[0];};
Object.assign(RCX,{opp:O=>O.rc?rcShow(O.rc):[0,0],step(O,dt){rcStep(O.rc,dt);rcSlide(O.rc,dt,O);},sel:o=>WSTAT[o.t]?rcSelNote(o):'',
  side:s=>{const w=s.fire.weapons&&rcWorst();return w?`<div style="font-size:13px;line-height:1.5;margin:2px 0 4px">反動がいちばん効く武器：${w.name}<br>${rcNote(w)}</div>`:'';}});
// 武器ごとの射撃の許可。撃たない武器の名前を CFG.wpnOff に入れる（車両の設定なので、保存され、別の車両に替えると消える）
const wpOff=w=>Array.isArray(CFG.wpnOff)&&CFG.wpnOff.includes(w.key);
function wpSet(w,on){const A=(CFG.wpnOff||[]).filter(k=>k!==w.key);if(!on)A.push(w.key);if(A.length)CFG.wpnOff=A;else delete CFG.wpnOff;try{save();}catch(e){}}
{const _c=cbCtrl;cbCtrl=function(V){const C=_c.apply(this,arguments);if(V===CB.me&&CFG.wpnOff){C.list=C.list.filter(w=>!wpOff(w));const n=C.seats*2;C.man=C.list.slice(0,n);}return C;};}
