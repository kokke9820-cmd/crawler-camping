'use strict';
/* ==== 自分の車両の近接攻撃（作者の指示 2026-12-23「近づくと自動で出すようにしてください」） ====
   ハサミ・剣・チェーンソー・手・拳・ドリルの腕は、相手が届く所に来ると自動で「引く → 打つ → 戻す」。火器の「撃つ」とは別で、いつも働く。
   ・腕の付き方と向きは車両ごとに違うので、打つ姿勢は決めておかず、先が相手に届く角度（a・t・b・e）をその場で探す（mlSolve）
   ・当たるのは、腕の先が本当に相手へ届いたときだけ。傷みは弾と同じ決まり（vehicle.js の cbResolve）
   ・腕は1本ずつ壊れ、壊れた腕は垂れて動かない。相手がいないときは、前と同じ動き
   数字（d 威力・p 貫く力 mm・cd 次までの秒）は全部仮。腕の大きさで変わる。威力 d は 2026-12-31 に全部2倍にした（作者の指示「近接の基礎の威力を上げてください」） */
const MLK={claw:{d:32,p:90,cd:.7},hookarm:{d:28,p:80,cd:.6},hand5:{d:24,p:55,cd:.5},fist:{d:44,p:60,cd:.8},sword:{d:40,p:70,cd:.6},saw:{d:36,p:75,cd:.7},drill:{d:28,p:130,cd:.9},talon:{d:56,p:125,cd:.8},pile:{d:68,p:230,cd:2.2},pilel:{d:80,p:270,cd:2.8}};
const MLQ=['a','t','b','e'],ML={ver:-1,opp:null,A:[]};
// 大きさは、小〜超特大×腕の倍率×ハサミの倍率（js/vehicle.js の limbEf）。「中」より大きい腕は、大きさに比例して威力が上がる（作者の決定 2026-12-31。前は半分しか上がらず、腕に重さもなかった）
const mlSc=p=>Math.min(WEF.arm,limbEf(p)*armTs(p)),mlHit=p=>{const K=MLK[p.k],s=mlSc(p);return{d:K.d*Math.max(.5+.5*s,s*(.5+.5*ARMSZF[2])/ARMSZF[2]),p:K.p*(.7+.2*s)};};
const mlTxt=p=>{if(!p)return'';const t='腕の'+wtTxt(armWt(p));if(!MLK[p.k])return t;const H=mlHit(p);return`1回の威力 ${Math.round(H.d)}・貫く力 ${Math.round(H.p)}mm・${t}`;};
const mlY=()=>effClear()+(FY-effClear())*.78;
// 近接の腕も、壊れる部品として数える
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V&&V.comps)armCfg().P.forEach((p,n)=>{if(!MLK[p.k])return;const q=armPose(p);if(!q)return;
  V.comps.push({key:'m'+n,name:ARMK[p.k].n+'の腕',kind:'claw',arm:n,pos:[q.mx,mlY()+(p.mh||0),q.mz],hp:Math.round(45*Math.max(.6,mlSc(p))),zone:q.d[0]!==0?(q.d[0]*FRONT>0?'F':'B'):cbSide(q.mz,FRONT)});});return V;};}
// 腕の先の位置（車両の中の座標）。描かずに求める
// 腕を動かした分・回した分・倍率（fx）を足した土台。描く所と当てる所で同じ物を使う（前は、打つ間だけ fx が外れ、倍率を変えた腕は見た目の先と当たる所がずれていた）
const armFxM=(p,q,VM)=>{const M=fpM(p.fx,[q.mx,mlY()+(p.mh||0),q.mz]);return M?VM?M4.mul(VM,M):M:VM||M4.id();};
function mlTip(o,P){const r=CBREC;CBREC=[];try{return armDraw(armFxM(o.p,o.q),Object.assign({},o.p,P),o.q,o.nr?Object.assign({},o.M,{tip:o.M.tip-o.nr}):o.M,mlY(),null,0);}finally{CBREC=r;}}
// 先が点 g に届く角度を探す。今の構えから離れすぎない物を選ぶ
function mlSolve(o,g){const b=o.p,P={a:b.a,t:b.t,b:b.b,e:b.e},cost=()=>{const t=mlTip(o,P);let c=(t[0]-g[0])**2+(t[1]-g[1])**2+(t[2]-g[2])**2;o.gap=Math.sqrt(c);for(const k of MLQ)c+=((P[k]-b[k])/90)**2*.12;return c;};
  let c=cost(),gap=o.gap;for(const s of[40,20,10,5])for(let r=0;r<3;r++){let mv=false;for(const k of MLQ)for(const e of[s,-s]){const v=P[k];if(Math.abs(v+e-b[k])>130)continue;P[k]=v+e;const n=cost();if(n<c){c=n;gap=o.gap;mv=true;break;}P[k]=v;}if(!mv)break;}
  return{P,gap};}
// 長い杭と大きな爪：先が届きすぎる近い相手には、杭や刃の途中で当てる（深く刺さる）。o.nr＝先端から戻る長さ。先端で届くときは 0 のまま
const mlLong={pilel:2.64,talon:1.8};
function mlSolveN(o,g){const n=mlLong[o.p.k];o.nr=0;let S=mlSolve(o,g),r=0;if(!n)return S;for(const t of[.34,.67,1]){if(S.gap<.6)break;o.nr=n*o.M.f*t;const Q=mlSolve(o,g);if(Q.gap<S.gap){S=Q;r=o.nr;}}o.nr=r;return S;}
// 狙う点（相手の中の座標 → 自分の車両の中の座標）
function mlAim(o,O,OS,MS){const b=cbToL(OS,cbToW(MS,[o.q.mx,mlY()+(o.p.mh||0),o.q.mz])),H=O.H||4;let y=clamp(b[1],Math.min(O.FY+.5,H*.8),H*.85),l=null; // ふだんは足回りより上をねらう
  if(CB.aim==='gear')y=Math.max(.4,O.FY*.5);else if(CB.aim==='weap'){const c=(O.cr?O.comps:O.weaps).filter(w=>!cbBroken(O.dmg,w)).sort((p,q)=>Math.hypot(p.pos[0]-b[0],p.pos[2]-b[2])-Math.hypot(q.pos[0]-b[0],q.pos[2]-b[2]))[0];if(c)l=c.pos;}
  if(!l)l=[clamp(b[0],-O.hl,O.hl),y,clamp(b[2],-O.hw,O.hw)];return{g:cbToL(MS,cbToW(OS,l)),d:Math.hypot(clamp(b[0],-O.hl,O.hl)-b[0],clamp(b[2],-O.hw,O.hw)-b[2])};}
function mlStrike(o,O,OS,MS){const t=mlTip(o,o.X),l=cbToL(OS,cbToW(MS,t)),m=.5+.35*mlSc(o.p),H=O.H||4;if(Math.abs(l[0])>O.hl+m||Math.abs(l[2])>O.hw+m||l[1]>H+m||l[1]<-1)return false;
  const pl=[clamp(l[0],-O.hl,O.hl),clamp(l[1],.3,H),clamp(l[2],-O.hw,O.hw)],s=cbToL(OS,[MS.x,MS.y,MS.z]),ax=l[1]>H*.92?1:Math.abs(s[0])/O.hl>Math.abs(s[2])/O.hw?0:2,dl=[0,0,0];
  if(ax===1)dl[1]=-1;else{const g=Math.sign(s[ax])||1;pl[ax]=g*(ax?O.hw:O.hl);dl[ax]=-g;}
  const P=cbToW(OS,pl),W_=mlHit(o.p);cbResolve({w:{name:ARMK[o.p.k].n},W:{k:'claw',d:W_.d,p:W_.p},mine:true,from:cbMe(),to:O},{pl,ax,dl,p:P,TS:OS});
  /* 音と押され方は js/melee-fx.js（cbResolve から） */if(!GF.on())for(let i=0;i<6;i++)CB.fx.push({x:P[0]+cbRnd(-.5,.5),y:P[1]+cbRnd(-.4,.5),z:P[2]+cbRnd(-.5,.5),r:.1,gr:.3,col:[1,.8,.4],a:1,life:.3,max:.3,vy:cbRnd(-1,3),add:1});return true;}
function mlSync(){const O=CB.opp;if(ML.opp===O&&ML.ver===CB.ver)return;ML.opp=O;ML.ver=CB.ver;ML.A=[];ARMRN={};if(!O)return;
  armCfg().P.forEach((p,n)=>{if(!MLK[p.k])return;const q=armPose(p);if(!q)return;const M=armMeshes(p);
    ML.A.push({n,p,q,M,st:'idle',t:0,cd:.3+Math.random()*.5,X:null,G:null,sp:6,reach:(p.o+.42*M.f+M.nl+M.len[0]+M.len[1]+(M.tip||M.f*2)*armTs(p))*armFs(p)+Math.hypot(...(p.fx&&p.fx.o||[0]))});});}
const mlRest=p=>({a:p.a,t:p.t,b:p.b,e:p.e,w:p.w,jw:15});
function mlStep(dt){mlSync();const O=CB.opp;if(!O||!ML.A.length||dt<=0)return;const me=cbMe();if(!me)return;const MD=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),OS={x:O.x,y:O.y,z:O.z,h:O.h},MS=cbMeS();
  const live=!cbWreck(me,MD)&&!cbWreck(O,O.dmg)&&!VEH.tip;let solved=false;
  for(const o of ML.A){o.t-=dt;o.cd-=dt;if(o.X&&o.st!=='idle'&&o.st!=='broken')ARMRN[o.n]=(ARMRN[o.n]||0)+dt*3;/* ドリルなどが回るのは、打つ間だけ */const c=me.comps.find(c=>c.arm===o.n),R=mlRest(o.p);
    if(c&&cbBroken(MD,c)||cbWreck(me,MD)){o.st='broken';o.X=o.X||R;o.G=Object.assign({},R,{t:-52+(o.p.t<0?0:-10),e:0,w:4,jw:30});o.sp=4;}
    else if(o.st==='broken'){o.st='idle';o.G=R;o.sp=4;}
    if(o.st==='idle'&&live&&o.cd<=0&&!solved){const T=mlAim(o,O,OS,MS);if(T.d<o.reach+.6){solved=true;const S=mlSolveN(o,T.g);
        if(S.gap<1+.3*mlSc(o.p)){o.X=o.X||R;o.G={jw:34,w:R.w};for(const k of MLQ)o.G[k]=R[k]+clamp((R[k]-S.P[k])*.45,-35,35);o.G.t+=12;o.sp=11;o.st='wind';o.t=.34;}else o.cd=.25;}else o.cd=.12;}
    else if(o.st==='wind'&&o.t<=0){const S=mlSolveN(o,mlAim(o,O,OS,MS).g);o.G=Object.assign({jw:/^pile/.test(o.p.k)?0:22,w:R.w},S.P);o.sp=26;o.st='hit';o.t=.26;o.hit=false;}
    else if(o.st==='hit'){if(!o.hit&&live&&o.t<.17&&mlStrike(o,O,OS,MS)){o.hit=true;o.G.jw=0;o.t=Math.max(o.t,.12);}if(o.t<=0){o.st='rec';o.t=.45;o.G=R;o.sp=7;}}
    else if(o.st==='rec'&&o.t<=0){o.st='idle';o.cd=MLK[o.p.k].cd*(.8+Math.random()*.5);}
    if(o.X){const e=1-Math.exp(-dt*o.sp),G=o.G||R;for(const k in o.X)if(G[k]!=null)o.X[k]+=(G[k]-o.X[k])*e;if(o.st==='idle'&&o.cd<-1.5)o.X=null;}}}
{const _s=cbStep;cbStep=function(dt){_s(dt);if(CB.opp&&DRIVE.on){mlStep(dt);/* 腕の機関砲は、撃っている間だけ回す */if(CB.fire&&dt>0)armCfg().P.forEach((p,n)=>{if(p.k==='gatling'&&CB.yaw['a'+n]!=null)ARMRN[n]=(ARMRN[n]||0)+dt*20;});}};}
{const _d=drawArms;drawArms=function(VM){const A=CB.opp&&DRIVE.on&&!CB.building&&!CBREC&&ML.opp===CB.opp&&ML.ver===CB.ver?ML.A.filter(o=>o.X):[];if(!A.length)return _d(VM);
  const c=armCfg(),y=mlY();c.P.forEach((p,n)=>{const q=armPose(p);if(!q)return;const o=A.find(o=>o.n===n);armDraw(armFxM(p,q,VM),o?Object.assign({},p,{a:o.X.a,t:o.X.t,b:o.X.b,e:o.X.e,w:o.X.w}):p,q,armMeshes(p),y,null,o?o.X.jw:undefined,ARMRN[n]);});};}
// 「自動で動く」：撃てる火器がなく、近接の腕だけのときは、離れて回らず、腕が届く所まで近づく
{const _i=cbDodgeInput;cbDodgeInput=function(){const r=_i();if(!r||!CB.opp)return r;const me=cbMe(),D=cbD(CFG.dmg||{});if(!me||me.weaps.some(w=>!cbBroken(D,w)))return r;const A=ML.A.filter(o=>o.st!=='broken');if(!A.length||cbSpeedMul(me,D)<=0)return r;
  const O=CB.opp,l=cbToL(cbMeS(),[O.x,O.y,O.z]),gap=Math.hypot(Math.max(0,Math.abs(l[0])-me.hl),Math.max(0,Math.abs(l[2])-me.hw))-Math.min(O.hl,O.hw),[fx,fz]=fwdW(),dx=O.x-VEH.x,dz=O.z-VEH.z,er=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz),R=Math.max(...A.map(o=>o.reach));
  return[Math.abs(er)>1.1||gap<R*.5?0:gap<R?.4:1,clamp(er*CB_STEER*1.6,-1,1)];};}
// 選んだ腕の小窓に、威力と重さを出す
{const _h=selgHtml;selgHtml=function(){const h=_h.apply(this,arguments),i=SELG&&SELG.kind==='arm'?h.indexOf('<div class="ahd">1マスずつ動かす'):-1;return i<0?h:h.slice(0,i)+`<div class="mlN" style="flex-basis:100%;font-size:14px;line-height:1.5;margin:2px 2px 4px">${mlTxt(armCfg().P.find(p=>p.i===SELG.i&&p.j===SELG.j))}</div>`+h.slice(i);};}
