'use strict';
/* ==== 武器の角度と、撃てる範囲（作者の決定 2026-12-28「全ておすすめにします」） ====
   1. 左右の範囲に加えて、上下の角度と回る速さが武器の種類で決まる。迫撃砲は近すぎる相手を撃てない
   2. 角度は、武器の種類と付けた場所で自動で決まる（自分では決めない）
   3. 丘や崖に隠れた相手には、まっすぐ飛ぶ武器は撃たない。迫撃砲とミサイルは越えて撃てる
   4. 越えて撃つには、見張り台・マスト・レーダーのどれかで相手の位置を知る
   角度は車体の床が基準。坂で車体が傾けば、撃てる範囲も一緒に傾く。数字はすべて仮。
   撃つ所（js/vehicle.js の cbShoot・cbFireShot、js/base-wall.js の fwAim）から呼ぶ */
const WAK={mg:[10,60,90],ac:[10,60,90],he:[8,20,30],rail:[8,20,30],laser:[10,45,60],missile:[90,90,60],mortar:[90,90,30]}, // [下 度, 上 度, 1秒に回る 度]
  WAX={near:60,wall:15,arm:[45,60],post:50,cell:.4}; // 迫撃砲の近すぎる距離m・壁に付けた武器が余分に下を向ける 度・腕の武器の下と上・基地の台の下・見通しを調べ直す秒
const WAI={tk:1},waR=Math.PI/180;
const waSpd=w=>{const v=(WAK[w.st.k]||WAK.he)[2],k=w.st.k;return v*(k==='he'||k==='rail'||k==='mortar'?1/(1+.5*Math.max(0,(w.sk||1)-1)):1)*(tuOn(w)?TUR.v:1);}; // 重い砲は、大きいほどゆっくり（大で半分）
const waSpec=(w,k)=>{const q=WAK[k||w.st.k]||WAK.he;let lo=-q[0],hi=q[1];if(w.fw)return[-WAX.post,hi];if(w.key[0]==='a')return q[0]>=90?[-90,90]:[-WAX.arm[0],WAX.arm[1]];
  if(w.nrm&&w.nrm[1]<-.5)return[-hi,-lo];if(w.key.startsWith('sp')||w.nrm&&Math.abs(w.nrm[1])<=.5)lo=Math.max(-90,lo-WAX.wall);return[lo,hi];};
// 車体の上の向き（車両の中の座標）
const waUp=V=>{const p=V===CB.me?VEH.pitch||0:V.pt||0,r=V===CB.me?VEH.roll||0:V.rl||0;return[-Math.sin(p)*Math.cos(r),Math.cos(p)*Math.cos(r),Math.sin(r)];};
/* ---- 回る ---- 車体が曲がった分は砲塔が打ち消すので、残りの角度だけを、決まった速さで回る */
const waSg=cbAng(rotVec([1,0,0],.1))>0?1:-1,WAH=new WeakMap();
function waHull(yaw,S){const o=WAH.get(yaw),t=ANIMT;WAH.set(yaw,{h:S.h,t});return o&&t-o.t<.3?cbWrap(S.h-o.h)*waSg:0;}
function waTurn(y,al,w,dh,dt){if(w.side){const v=waSpd(w)*waR*dt,a=cbWrap(y+w.r0),b=cbWrap(al+w.r0);return a+clamp(b-a,-v,v)-w.r0;}/* 横付け：壁の中を通らず、いつも外側を回る */if(!w.nrm||Math.abs(w.nrm[1])>.5){const e=y+dh*(w.nrm&&w.nrm[1]<0?-1:1);if(!tuOn(w)||Math.abs(cbWrap(al-e))<Math.abs(cbWrap(al-y)))y=e;/* 回るのが遅い砲塔は、車体が相手の方へ曲がる分も使う */}const v=waSpd(w)*waR*dt;return cbWrap(y+clamp(cbWrap(al-y),-v,v));}
/* ---- 見通し ---- 撃つ所から相手の真ん中と上へ線を引き、地面にさえぎられるかを見る。0.4秒ごと
   vis 2＝真ん中が見える 1＝上だけ見える 0＝見えない。need＝迫撃砲が越えるのに要る高さ。top＝いちばんじゃまな所（ミサイルが越える） */
const WAL=new WeakMap();
function waLos(own,m,TV,TS,hl){let M=WAL.get(own);if(!M)WAL.set(own,M=new Map());const k=Math.round((m[1]-(own.y||0))/2);let o=M.get(k);if(o&&o.T===TV&&Math.abs(ANIMT-o.t)<WAX.cell)return o;if(M.size>24)M.clear();
  o={T:TV,t:ANIMT+Math.random()*.1,vis:2,need:0,top:null};M.set(k,o);if(typeof DPZ!=='undefined'&&DPZ.on)return o;/* 大空洞は js/deep-play.js が岩で見る */
  const c=TS.y+(TV.H+TV.cl)/2,t=TS.y+TV.H*.95,dx=TS.x-m[0],dz=TS.z-m[2],d=Math.hypot(dx,dz)||1,a=(hl||2)+3,b=d-(TV.hl||2)-3,n=clamp(Math.ceil(d/7),6,110);let w=-1e9;
  for(let i=1;i<n;i++){const s=d*i/n;if(s<a||s>b)continue;const u=s/d,x=m[0]+dx*u,z=m[2]+dz*u,g=groundH(x,z),e=g-(m[1]+(c-m[1])*u);if(e>.2)o.vis=Math.min(o.vis,g>m[1]+(t-m[1])*u+.2?0:1);
    if(u>.03&&u<.97)o.need=Math.max(o.need,(e+4)/(u*(1-u)));const q=(g-m[1])/s;if(q>w){w=q;o.top=[x,g,z];}}return o;}
const waTf=d=>(1.4+d/70)*WAI.tk;/* 迫撃砲の弾が飛ぶ秒数。高い丘を越えるときは、高く撃ち上げる */
/* ---- 位置を知る ---- 見張り台・マスト・レーダー（卓・回る物） */
const WASC=/見張り台|マスト|レーダー/,waName=(a,b)=>{const n=a&&(a.name||a.n);return!!n&&WASC.test(n);};
function waScout(){for(const o of items)if(waName(ITEMS[o.t]))return true;for(const s of CFG.bs||[])if(waName(EDGET[s.e]))return true;for(const b of CFG.bk||[]){const d=BKT[b.s];if(waName(d))return true;}return false;}
{const _a=cbAnalyze;cbAnalyze=function(){const R=_a.apply(this,arguments);if(R)try{R.scout=waScout();}catch(e){console.warn(e);}return R;};}
/* ---- 下へ撃つとき、自分の車体に当たらないか ---- 撃つときにだけ調べて覚える（10°×3°ごと） */
const WAP=new WeakMap();/* 車体の部品を1列に並べた物。車両を組み直すまで使い回す */
function waParts(X){let o=WAP.get(X);if(!o||o.bk!==X.bk||o.base!==X.base){const P=(X.base||[]).concat(X.hpx||[],X.bk||[]);for(const g of X.lv||[])P.push(...g.nw,...g.wf,...g.pf);WAP.set(X,o={P,bk:X.bk,base:X.base});}return o.P;}
function waDown(V,w,a,e){if(w.fw||w.key[0]==='a'||w.key.startsWith('sp')||w.key.startsWith('bg'))return false;const b=cbBin(a),q=Math.round(e/3),k=b+':'+q,M=w._dn||(w._dn=new Map());if(M.has(k))return M.get(k);const X=V===CB.me?VS:V.VS;let r=false;
  if(X){const A=(b+.5)/WBIN*Math.PI*2,E=q*3*waR,c=Math.cos(E),O=[w.pos[0],w.my!=null?w.my:w.pos[1]+.05,w.pos[2]],D=[Math.cos(A)*c,Math.sin(E),-Math.sin(A)*c],P=waParts(X);
    for(const p of P){if(p.rail||w.pid!=null&&p.item===w.pid||w.bq!=null&&p.bsq===w.bq)continue;const B=wpnBB(p);let t0=0,t1=30;for(let i=0;i<3&&t0<=t1;i++){if(Math.abs(D[i])<1e-9){if(O[i]<B[i]||O[i]>B[i+3])t1=-1;continue;}let u=(B[i]-O[i])/D[i],v=(B[i+3]-O[i])/D[i];if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);}
      if(t0>t1)continue;const h=rayHit([p],O,D);if(h&&h.t>.35&&h.t<30){r=true;break;}}}
  M.set(k,r);return r;}
/* ---- 撃てない理由 ---- ''＝撃てる up・down＝上・下に向けられない body＝自分の車体がじゃま near＝近すぎる hill＝地形に隠れている lost＝隠れた相手の位置が分からない */
function waWhy(V,S,w,k,m,TV,TS,dist,own){WAI.tk=1;WAI.los=null;const arc=k==='mortar'||k==='missile';if(k==='mortar'&&dist<WAX.near)return'near';
  if(!arc){const u=w.fw?[0,1,0]:waUp(V),el=y=>{const d=cbNorm(cbDirL(S,[TS.x-m[0],y-m[1],TS.z-m[2]]));return Math.asin(clamp(v3.dot(d,u),-1,1))/waR;},[lo,hi]=waSpec(w,k),e1=el(TS.y+TV.H*.95),e0=el(TS.y+Math.max(.2,TV.cl*.6));
    if(e0>hi)return'up';if(e1<lo)return'down';const c=clamp((e0+e1)/2,Math.max(lo,e0),Math.min(hi,e1));if(c<-3){const a=cbAng(cbDirL(S,[TS.x-m[0],0,TS.z-m[2]]));if(waDown(V,w,a,c)&&(e1<-3?waDown(V,w,a,e1):false))return'body';}}
  const L=waLos(own||V,m,TV,TS,V.hl);WAI.los=L;if(L.vis)return'';if(!arc)return'hill';return w.fw||V.scout?'':'lost';}
/* 1発撃つ間だけ、地形に合わせて撃ち方を変える：上だけ見える相手は上をねらう・迫撃砲は丘を越える高さへ・ミサイルは丘の上を通る */
function waFire(k,dist,fire){const L=WAI.los;WAI.hi=!!L&&L.vis===1&&k!=='mortar'&&k!=='missile';WAI.tk=1;if(L&&k==='mortar'&&L.need>0)WAI.tk=clamp(Math.sqrt(2*L.need/9.8)/(1.4+dist/70),1,3);const n=CB.shots.length;
  try{fire();}finally{WAI.hi=false;WAI.tk=1;}if(L&&k==='missile'&&L.vis<2&&L.top)for(let i=n;i<CB.shots.length;i++){const s=CB.shots[i];s.via={t:s.tgt};s.tgt=[L.top[0],L.top[1]+14,L.top[2]];}}
{const _p=cbAimPt;cbAimPt=function(TV){const r=_p.apply(this,arguments);if(WAI.hi&&r)r[1]=Math.max(r[1],TV.H*(.8+Math.random()*.14));return r;};
 const _s=cbShotStep;cbShotStep=function(s,dt){if(s.via){const t=s.tgt;if((t[0]-s.x)*s.vx+(t[2]-s.z)*s.vz<=0||Math.hypot(t[0]-s.x,t[2]-s.z)<12){s.tgt=s.via.t;s.via=null;}else{const g=groundH(s.x+s.vx*.5,s.z+s.vz*.5)+6;if(s.y<g)s.vy+=60*dt;}}return _s.apply(this,arguments);};}
// 今ねらっている相手が地形に隠れていて、どの武器も撃てないとき（ほかの相手へ替える。js/hunt.js）
const waStuck=()=>{const V=cbMe(),D=CFG.dmg||{};if(!V)return false;const A=V.weaps.filter(w=>!cbBroken(D,w)&&!wpOff(w)&&ANIMT-(w._wt||-9)<1);return A.length>0&&A.every(w=>w._why)&&A.some(w=>w._why==='hill'||w._why==='lost');};
/* 自動で動く車両が保つ距離：いちばん強い武器が、相手を下向きの角度の中に入れられる遠さ（高い所の砲ほど遠く。120mまで） */
function waKeep(V,T){let b=null,m=0;for(const w of V.weaps){if(cbBroken(V===CB.me?CFG.dmg||{}:V.dmg||{},w)||V===CB.me&&wpOff(w))continue;const p=wkPow(w);if(p>m){m=p;b=w;}}if(!b||b.st.k==='missile')return 0;if(b.st.k==='mortar')return WAX.near+12;const lo=-waSpec(b)[0];if(lo<=0||lo>=80)return 0;
  return Math.min(120,Math.max(0,b.pos[1]-(T.H||2)*.6)/Math.tan(lo*waR)*1.1+Math.abs(b.pos[0])+(T.hl||0));}
/* ---- 文字での案内 ---- 扇の図は js/weapon-fan.js、運転中の印は js/weapon-menu.js */
const WAT={side:'向けられない側にいる',body:'自分の車体がじゃま',up:'相手が高すぎる',down:'相手が低すぎる',near:'近すぎる',far:'遠すぎる',hill:'地形に隠れている',lost:'隠れた相手の位置が分からない'};
const waNote=w=>{const k=w.st.k,s=waSpec(w),v=Math.round(waSpd(w));return'<br>'+(k==='mortar'?`${WAX.near}mより近い相手は撃てません。丘を越えて撃てます（見張り台・センサーマスト・レーダー卓のどれかが要ります）`:k==='missile'?'上下はどこへでも撃てます。丘を越えて撃てます（見張り台・センサーマスト・レーダー卓のどれかが要ります）':`上下の角度：下へ${Math.round(-s[0])}°・上へ${Math.round(s[1])}°`)+`<br>回る速さ：1秒に${v}°`;};
{const _n=rcNote;rcNote=function(w){return _n(w)+waNote(w);};}
