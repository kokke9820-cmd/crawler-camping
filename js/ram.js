'use strict';
/* ==== 前方の体当たり武器「ラム」（作者の指示 2026-12-24） ====
   「車両の前方に追加して敵にぶつかって攻撃する。自分からぶつかることで衝突ダメージを与え、自分はダメージが減少する装甲＆攻撃手段。腕がない車両でも近接戦ができるように」
   ・形は js/ram-art.js（RMART）。CFG.bs の表面の部品（e＝'tAtt_rm_<種類>'）なので、選ぶ・動かす・回す・倍率・鏡写し・撤去・塗装・透けた姿は前からの仕組みのまま
   ・いつも車両の前を向く。前を向いた面だけに付く。動く所（ドリル・あご・槌・ローラー）は VS.rot の1つとして描く（e.rm）
   ・ぶつかる働き：相手の車両との当たり判定を、丸から箱に変えた（rmTouch）。威力は、ラムの強さ×重さ×速さの2乗（rmPow）。ラムがないとお互いに傷む
   ・働くのは、前を向いていて、先が車体より前に出ているラムだけ（rmOn）。小さくしたラムは、守りも小ささに合わせて減る（rmG）
   ・数字（d 威力・p 貫く力 mm・g 自分の傷みを減らす割合・kb はね飛ばす強さ・hp 耐久・wt 重さ t・arm 前の装甲に足す厚さ mm・tk 当て続けたときの威力）は全部仮。重さ36t・35km/h でぶつかったときを1倍とする */
const RMK={
 tusk:{n:'機械の象の牙',sm:'つり合い型',d:44,p:140,g:.65,kb:1.15,hp:110,wt:1.3,arm:18},
 horn:{n:'三本角の飾り盾',sm:'守りが固い',d:36,p:120,g:.8,kb:1,hp:150,wt:1.8,arm:40},
 fang:{n:'大きな牙のあご',sm:'かみ砕く',d:54,p:130,g:.55,kb:.7,hp:100,wt:1.6,arm:14},
 batter:{n:'破城槌',sm:'はね飛ばす',d:40,p:95,g:.7,kb:2.1,hp:140,wt:2.4,arm:20},
 drill:{n:'大きなドリル',sm:'当て続けて貫く',d:20,p:180,g:.6,kb:.35,hp:120,wt:2.1,arm:18,tk:5,tp:240},
 beak:{n:'くさびの衝角',sm:'一番守りが固い',d:30,p:90,g:.88,kb:1.3,hp:190,wt:2.2,arm:60},
 lance:{n:'一角の槍',sm:'一番深く貫く',d:58,p:290,g:.4,kb:.6,hp:75,wt:.9,arm:8},
 roll:{n:'とげのローラー',sm:'当て続けて削る',d:18,p:75,g:.7,kb:.5,hp:130,wt:1.7,arm:24,tk:6,tp:80},
 // 軽い車両のための近接装備（作者の指示 2026-12-28「基本のバギーに近接装備を追加」）。ほかのラムは1t前後あって、2tほどのバギーには重すぎる
 thorn:{n:'とげの前枠',sm:'軽い車両向き',d:34,p:120,g:.4,kb:.6,hp:50,wt:.16,arm:6},
 // 死海漠族の特徴の武器（作者の指示 2026-12-29「死海の鋭く長い棘のバンパー」）。前へ遠くまで届き、深く刺さる。細いので守りは弱い
 spine:{n:'長い棘のバンパー',sm:'軽くて遠くへ届く',d:42,p:220,g:.3,kb:.45,hp:45,wt:.24,arm:5}};
const rmK=s=>{const m=/^tAtt_rm_(\w+)$/.exec(s&&s.e||'');return m&&RMK[m[1]]?m[1]:null;},rmTool=()=>rmK({e:tool});
for(const k in RMK){const hid=(o,n,v)=>Object.defineProperty(o,n,{value:v,enumerable:false,writable:true,configurable:true});hid(ATTS,'rm_'+k,{name:RMK[k].n,band:'mid',wt:0});hid(EDGET,'tAtt_rm_'+k,{name:RMK[k].n,layer:'att',st:'rm_'+k,tabs:[],ext:1});}
// 傷みを減らす割合：小さくすると減る。大きくしても元の割合まで
const rmG=(K,z)=>K.g*Math.min(1,z);
/* ---- 組み立て ---- */
let RMSINK=null,RMGAP=null;
/* ---- 左右の幅（作者の指示 2026-12-25「全てのラムで左右の幅を選べるように。中央に寄せた状態と、左右対称に離した状態」） ----
   CFG.bs の部品の wd（m、0＝中央に寄せた姿、.25 きざみ、0〜RMGX）。無ければ種類ごとの初めの値。形は js/ram-art.js が描き分ける。
   広げた分だけ重さと値段が増え、前の装甲がおおう広さも増える。威力は変えない（離すほど得にならないように） */
const RMGX=3,RMG0={tusk:.25},RMGT={tusk:1,batter:1,drill:1,lance:1},rmG0=k=>RMG0[k]||0,rmGap=s=>{const k=rmK(s);return clamp(typeof s.wd==='number'&&isFinite(s.wd)?s.wd:rmG0(k),0,RMGX);},rmWf=s=>1+.18*Math.max(0,rmGap(s)-rmG0(rmK(s)));
{const _a=attBuild;attBuild=function(out,ty,S,H,lc){const k=/^rm_/.test(ty)&&ty.slice(3);if(!k||!RMART[k])return _a.apply(this,arguments);
  const body=shadeHex(CAB,.95),C={c:body,hi:shadeHex(body,1.13),lo:shadeHex(body,.84),dk:shadeHex(body,.66)},own=new Set(Object.values(C).map(h=>hx(h).join()));
  const mk=to=>{const E=ckOn(p=>{if(!p.em){p.dirt=p.dirt||1;if(p.faces.length&&!own.has(p.faces[0].c.join()))p.nd=1;}to.push(p);},p=>S.p(p[2],p[1],p[0]),1);wmLite(E);const deco=E=>{E.C=C;const sb=E.sub;E.sub=q=>deco(sb(q));return E;};return deco(E);};
  const mv=(kind,ax,f)=>{const to=[];f(mk(to));if(RMSINK)RMSINK.push({kind,ax,parts:to});else out.push(...to);};
  const I=RMART[k](mk(out),mv,RMGAP==null?rmG0(k):RMGAP);if(RMSINK)RMSINK.I={k,x:I[0],w:I[1],y0:I[2],y1:I[3]};};}
const rmFrame=(P,N)=>{const {U,V}=bsFrame(N,null);return new Float32Array([...U,0,...V,0,...N,0,P[0]+N[0]*.005,P[1]+N[1]*.005,P[2]+N[2]*.005,1]);};
afterLoad(()=>{const _b=bsBuild;bsBuild=function(s,P,N,B){const k=rmK(s);if(!k)return _b.apply(this,arguments);const o0=RMSINK,g0=RMGAP,L_=RMSINK=[];RMGAP=rmGap(s);let o;try{o=_b.apply(this,arguments);}finally{RMSINK=o0;RMGAP=g0;}
  N=norm(N);let q=s,mir=!!s.mx,P1=P,N1=N;if(mir){q=Object.assign({},s);bsMir(s,q);P1=[P[0],P[1],-P[2]];N1=[N[0],N[1],-N[2]];}
  let M=rmFrame(P1,N1);const X=bsFineM(q,P1,N1);if(X)M=M4.mul(X,M);if(mir){const R=M4.id();R[0]=-1;M=M4.mul(M4.mz(),M4.mul(M,R));}
  const st={a:0,j:0,r:0,sp:0,hit:0,brk:false},I=Object.assign({s},L_.I),id='rm'+Math.random().toString(36).slice(2);
  const ent=(kind,ax,parts,info)=>{if(s.pc)paintApply(parts,s.pc);const e={id,pivot:[0,0,0],yaw:0,cur:0,ph:0,anim:'spin',grp:'',lv:0,parts,xf:M,rm:{kind,ax,st,I:info?I:null}};e.mf=()=>rmMat(e.rm);WPNROT.push(e);};
  ent('',[0,0,0],[],1);for(const m of L_)ent(m.kind,m.ax,m.parts,0);return o;};});// 鏡写しの包み（vehicle.js の後の組）より外側に置くため、読み終わってから包む
// 動きの行列（部品の中の座標：横・上・前）
function rmMat(r){const s=r.st,[ax,ay]=r.ax,at=R=>M4.mul(M4.tr(0,ay,ax),M4.mul(R,M4.tr(0,-ay,-ax)));if(r.kind==='spin'||r.kind==='spinL'){const z=r.ax[2]||0,R=M4.rz(r.kind==='spin'?-s.a:s.a)/* 刃が、削りくずを後ろへ送る向き */;return z?M4.mul(M4.tr(z,0,0),M4.mul(R,M4.tr(-z,0,0))):R;}if(r.kind==='rollS')return at(M4.rx(s.a));if(r.kind==='jawU')return at(M4.rx(-s.j));if(r.kind==='jawL')return at(M4.rx(s.j));if(r.kind==='ram')return M4.tr(0,0,s.r);return M4.id();}
// 動きを進める。go＝0〜1（体当たりの間合い）。攻撃の時だけ動く（作者の指示 2026-12-27）。相手がいないとき・離れているときは止まったまま
function rmAnim(L_,dt,go){const seen=new Set();for(const e of L_||[]){if(!e.rm||seen.has(e.rm.st))continue;seen.add(e.rm.st);const s=e.rm.st,q=1-Math.exp(-dt*6);s.hit=Math.max(0,s.hit-dt);const g=s.brk?0:go;
  s.sp+=((s.brk?0:g*15)-s.sp)*(1-Math.exp(-dt*(g?4:1.6)));s.a=(s.a+s.sp*dt)%TAU;
  if(s.hit>.32)s.j+=(-.19-s.j)*(1-Math.exp(-dt*40));else s.j+=((s.brk?-.2:g*.14)-s.j)*q;
  if(s.hit>.32)s.r+=(.4-s.r)*(1-Math.exp(-dt*45));else s.r+=(-g*.34-s.r)*(1-Math.exp(-dt*4));}}
let RMT0=0;
{const _u=updRot;updRot=function(t){_u.apply(this,arguments);const dt=clamp(t-RMT0,0,.1);RMT0=t;const O=CB.opp,on=DRIVE.on;let near=0;if(on&&O&&!cbWreck(O,O.dmg)){const d=Math.hypot(O.x-VEH.x,O.z-VEH.z)-L/2-(O.hl||2);near=clamp((22-d)/8,0,1);/* 車体どうしのすき間。体当たりの直前から回す */}
  rmAnim(VS.rot,dt,on?near:0);if(O&&O.VS)rmAnim(O.VS.rot,dt,on?near:0);};}
/* ---- 付ける：前を向いた面だけ。向きはいつも車両の前 ---- */
const rmFwd=n=>norm(n)[0]*FRONT>.25;
function rmPut(P,e,keep){const s=Object.assign({wl:1,P:P.map(r3),N:[FRONT,0,0],e},keep||{});s.e=e;return s;}
// 新しく付ける：そこが大型ブロックなら、ブロックに付ける（ブロックと一緒に動く・消える）
let rmEnt0=null;
function rmNew(P,e){if(rmEnt0)for(const p of VS_BK){if(p.bk==null||!CFG.bk||!CFG.bk[p.bk])continue;const h=rayHit([p],[P[0]+FRONT*.06,P[1],P[2]],[-FRONT,0,0]);if(h&&h.t<.12){const s=rmEnt0('bk',{k:p.bk,P,n:[FRONT,0,0]},{e});if(s)return s;}}return rmPut(P,e);}
function rmPlace(P){CFG.bs=Array.isArray(CFG.bs)?CFG.bs:[];if(CFG.bs.length>=4000){toast('表面の部品は4000までです');return false;}
  const snap=snapshot(),k=rmTool();if(Math.abs(P[2])<.18)P=[P[0],P[1],0];CFG.bs.push(rmNew(P,tool));const two=symOn()&&P[2]!==0;if(two)CFG.bs.push(Object.assign(rmNew([P[0],P[1],-P[2]],tool),{mx:1}));
  history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);const q=CFG.bs.length-(two?2:1);pickTool('select');SELS={q};showSel();buildPalette();toast(rmOn(CFG.bs[q])===false?`「${RMK[k].n}」を付けましたが、先が車体より前に出ていないので働きません。もっと前へ動かしてください`:`「${RMK[k].n}」を${two?'左右に':''}付けました。運転して相手にぶつかると攻撃します`);return true;}
// 車両のいちばん前の、真ん中の面
function rmFront(){const ps=bodyParts().concat(VS_BK.filter(p=>p.bk!=null));let best=null;for(let y=Math.max(.45,FY-.55);y<=FY+.75;y+=.1)for(const z of[0,.3,-.3]){const h=rayHit(ps,[FRONT*(L/2+12),y,z],[-FRONT,0,0]);if(!h)continue;const x=h.P[0]*FRONT,c=x-Math.abs(y-FY-.05)*.25;if(!best||c>best.c+.01)best={c,P:[h.P[0],y,0]};}return best&&best.P;}
{const _t=bsTap;bsTap=function(sx,sy){if(!rmTool())return _t.apply(this,arguments);let h=null;for(const c of[bodyHit(sx,sy),bkPick(sx,sy),afPick(sx,sy)])if(c&&(!h||c.t<h.t))h=c;if(!h)return null;
  if(!rmFwd(h.n)){toast('ラムは、車両の前を向いた面に付けます。「前の真ん中に付ける」でも付けられます');return true;}rmPlace(h.P);return true;};}
{const _e=bsEntry;rmEnt0=_e;bsEntry=function(typ,h,keep){const k=rmK(keep);if(!k)return _e.apply(this,arguments);if(!rmFwd(h.n))return null;const s=rmPut(h.P,keep.e,keep);delete s.mx;return s;};}
{const _n=wlNew;wlNew=function(h,E,keep){if(!rmK(keep))return _n.apply(this,arguments);return rmPut(h.P,keep.e,keep);};}
// 動く所を押しても選べる
{const _s=sgRay;sgRay=function(x,y){let b=_s.apply(this,arguments);if(!Array.isArray(CFG.bs))return b;for(const e of VS.rot||[]){if(!e.rm||!e.parts.length)continue;const s=e.rm.st,I=(VS.rot.find(o=>o.rm&&o.rm.st===s&&o.rm.I)||{}).rm,q=I?CFG.bs.indexOf(I.I.s):-1;if(q<0||CATG.on&&!catBs(CFG.bs[q]))continue;const [O,D]=bkRay(x,y),[O2,D2]=rayInv(rotMat(e),O,D),h=rayHit(e.parts,O2,D2);if(h&&(!b||h.t<b.t)){const M=rotMat(e);b={t:h.t,P:m4pt(M,h.P),n:norm(m4dir(M,h.n)),q};}}return b;};}
/* ---- 一覧：「武装」の中 ---- */
const RMNOTE='前の面に付けて、運転でぶつかって使います。車両が重いほど、速いほど強くなります。野生の生物にも効きます。ぶつかった自分の傷みを減らし、前の装甲にもなります。腕や火器がなくても戦えます。';
const rmMyT=()=>Math.max(.1,(STATS.weight||20)+invWeight()),rmN=v=>v<10?r1m(v):Math.round(v);
const RMWHY='<br><b>⚠ 今の向きと場所では働きません（前を向き、先が車体より前に出ている必要があります）</b>',RMTRIP='<br>街の中では効きません';
{const _w=EXTTABS['武装'];EXTTABS['武装']=function(){const h=_w.apply(this,arguments),rm=!!rmTool(),t=SEP('ラム')+(rm?`<button class="it" data-rmc="1"><div style="font-size:15px;line-height:18px;margin-bottom:1px">⇥</div>前の真ん中<small>に付ける</small></button>`:'')+Object.keys(RMK).map(k=>edgeBtn('tAtt_rm_'+k).replace(/<small>[^<]*<\/small>/,`<small>${RMK[k].sm}</small>`)).join(''),i=h.indexOf(SEP('大きさ'));return i<0?h+t:h.slice(0,i)+t+(rm||rmK(selsS())?'':h.slice(i));/* 小・中・大はラムには使わない（倍率で変える） */};}
afterLoad(()=>{
  {const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);document.querySelectorAll('#pal [data-rmc]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const k=rmTool();if(!k){toast('先に、下の一覧からラムの種類を選んでください');return;}const P=rmFront();if(!P){toast('前の面が見つかりません。前の面を直接押してください');return;}rmPlace(P);});return r;};}
  {const _p=pickTool;pickTool=function(k){const was=!!document.querySelector('[data-rmc]'),r=_p.apply(this,arguments);if(was!==!!rmTool()&&editMode==='ext'&&palTab.ext==='武装')buildPalette();if(rmTool()&&editMode==='ext')toast(`${RMK[rmTool()].n}：車両の前の面を押すか、「前の真ん中に付ける」を押してください`);return r;};}
  {const _h=selWinHtml;selWinHtml=function(){const r=_h.apply(this,arguments),s=selsS(),k=rmK(s);if(!k)return r;const K=RMK[k],z=s.sc||1;return`<div style="flex-basis:100%;font-size:13px;line-height:1.5;margin:0 2px 4px">${RMNOTE}<br>${K.sm}。この車両でぶつかる威力：時速35kmで ${rmN(K.d*rmZ(z)*rmPow(rmMyT(),35))}・70kmで ${rmN(K.d*rmZ(z)*rmPow(rmMyT(),70))}${K.tk?'・当て続けると削る':''}<br>自分の傷みを ${Math.round(rmG(K,z)*100)}% 減らす・重さ ${r1m(K.wt*z**2*rmWf(s))}t${rmOn(s)===false?RMWHY:''}${BUILDMODE?'':RMTRIP}</div>`+rmWdHtml(s,k)+r;};}
  // 起動の組み立ては、この読み込みより前に終わっている。ラムがあれば、動く所も入れて組み直す
  if(Array.isArray(CFG.bs)&&CFG.bs.some(rmK))buildVehicle();
});
// 小窓の「左右の幅」：中央に寄せる・狭く・広く・車体の幅に合わせる
const rmFit=s=>{const z=s.sc||1,I=((VS.rot||[]).find(o=>o.rm&&o.rm.I&&o.rm.I.s===s)||{rm:{}}).rm.I;return I?clamp(Math.floor((W/2/z-(I.w-rmGap(s)))/.25+1e-6)*.25,0,RMGX):0;};
function rmWdHtml(s,k){const g=rmGap(s),b=(v,t,q)=>`<button class="it" data-sx="rw:${v}" style="flex:1 1 40%;min-height:40px"${q?' disabled':''}>${t}</button>`;return`<div class="ahd" style="flex-basis:100%">左右の幅</div><div style="flex-basis:100%;font-size:13px;line-height:1.5;margin:0 2px 4px">今：<b>${g?`中央から左右へ ${Math.round(g*(s.sc||1)*100)}cm`:'中央に寄せた姿'}</b>。${RMGT[k]?(k==='tusk'?'離すと、左右の2本の間が広がります':'離すと、左右の2本に分かれます'):'離すと、左右へ伸びて、板や歯の数が増えます'}。威力は同じで、広いほど重く、値段も上がります</div>`+b('0','中央に寄せる',!g)+b('fit','車幅に合わせる')+b('-','− 狭く',!g)+b('+','＋ 広く',g>=RMGX);}
{const _m=bsMir;bsMir=function(s,t){const r=_m.apply(this,arguments);if(rmK(s)){if(s.wd!=null)t.wd=s.wd;else delete t.wd;}return r;};}
afterLoad(()=>{const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-sx^="rw:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const s=selsS();if(!rmK(s))return;const v=b.dataset.sx.slice(3),g=rmGap(s),n=clamp(v==='0'?0:v==='fit'?rmFit(s):g+(v==='+'?.25:-.25),0,RMGX);if(n===g){if(v==='fit')toast('もう車体の幅に合っています');return;}
  const m=typeof bsMate==='function'?bsMate(SELS.q):null;pushHist();s.wd=n;if(m!=null&&rmK(CFG.bs[m])===rmK(s))CFG.bs[m].wd=n;changed(true);showSel();});return r;};});
const rmZ=z=>.4+.6*z,r1m=v=>Math.round(v*10)/10;
/* ---- 重さ ---- */
{const _c=calcStats;calcStats=function(){const r=_c.apply(this,arguments);if(STATS&&Array.isArray(CFG.bs))for(const s of CFG.bs){const k=rmK(s);if(k)STATS.weight+=RMK[k].wt*(s.sc||1)**2*rmWf(s);}return r;};}
/* ---- 戦い：壊れる部品・前の装甲として数える ---- */
const rmPt=(M,x,y,z)=>m4pt(M,[z,y,x]);
// 今の向きで、先が車体より前に出て働くか。null＝まだ組み立てていない
function rmWork(e,hl){const I=e.rm.I,M=e.xf;if(M[8]*FRONT<.7*Math.hypot(M[8],M[9],M[10]))return false;let t=-1e9;for(const w of[-I.w,I.w])for(const y of[I.y0,I.y1])t=Math.max(t,rmPt(M,I.x,y,w)[0]*FRONT);return t>hl+.05;}
function rmOn(s){const e=(VS.rot||[]).find(o=>o.rm&&o.rm.I&&o.rm.I.s===s);return e?rmWork(e,L/2+.5):null;}
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);V.rams=[];if(!CB.building)V.wt=null;for(const e of VS.rot||[]){const I=e.rm&&e.rm.I;if(!I||!Array.isArray(CFG.bs))continue;const q=CFG.bs.indexOf(I.s),K=RMK[I.k];if(q<0||!K)continue;const z=I.s.sc||1,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];
  for(const x of[0,I.x])for(const y of[I.y0,I.y1])for(const w of[-I.w,I.w]){const p=rmPt(e.xf,x,y,w);for(let i=0;i<3;i++){b[i]=Math.min(b[i],p[i]);b[i+3]=Math.max(b[i+3],p[i]);}}
  const fr=V.front,to=e.xf[8]*fr/Math.hypot(e.xf[8],e.xf[9],e.xf[10]),on=rmWork(e,V.hl);
  const c={key:'r'+q,name:K.n,kind:'ram',pos:rmPt(e.xf,I.x*.45,0,0),hp:Math.max(1,Math.round(K.hp*z*z)),zone:to<-.7?'B':'F'};V.comps.push(c);if(!on)continue;
  const F=V.zones.F;V.rams.push({k:I.k,K,z,b,c,st:e.rm.st,g:rmG(K,z),a:clamp((I.w*2*z)*(I.y1-I.y0)*z/F.area,0,.8),mm:K.arm*z*Math.min(1,z)*.6});F.mass+=K.wt*z*z*rmWf(I.s);{const h=Math.round(25*K.wt*z*z);F.hp+=h;F.ar=(F.ar||0)+h;}}
  if(V.rams.length)V.rmF={cov:V.zones.F.cov,mm:V.zones.F.mm};rmArm(V,V===CB.opp?null:cbD(CFG.dmg||{}));return V;};}
// 前の装甲に足す分：壊れたラムは数えない。いくつ付けても、足す厚さは一番厚い1つの1.5倍まで
function rmArm(V,D){if(!V||!V.rmF)return;const F=V.zones.F,A=V.rams.filter(r=>!D||!cbBroken(D,r.c)),mx=Math.max(0,...A.map(r=>r.mm*r.a));/* ラムの厚さも、前の面の全体に均して足す */F.cov=A.length?1:V.rmF.cov;F.mm=V.rmF.mm+Math.min(mx*1.5,A.reduce((a,r)=>a+r.mm*r.a,0));}
const rmLive=(V,D)=>(V&&V.rams||[]).filter(r=>!cbBroken(D,r.c));
/* ---- 箱どうしの当たり（上から見た形） ---- */
const rmQuad=(S,b)=>[[b[0],b[2]],[b[3],b[2]],[b[3],b[5]],[b[0],b[5]]].map(([x,z])=>{const w=cbToW(S,[x,0,z]);return[w[0],w[2]];});
// 重なりの深さ（マイナスは離れている距離）と、a から b への向き
function rmSat(A,B){let bd=1e9,bn=null;const ca=[0,1].map(i=>(A[0][i]+A[2][i])/2),cb=[0,1].map(i=>(B[0][i]+B[2][i])/2);for(const Q of[A,B])for(const k of[0,1]){let n=[-(Q[k+1][1]-Q[k][1]),Q[k+1][0]-Q[k][0]];const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l];if(n[0]*(cb[0]-ca[0])+n[1]*(cb[1]-ca[1])<0)n=[-n[0],-n[1]];const d=Math.max(...A.map(p=>p[0]*n[0]+p[1]*n[1]))-Math.min(...B.map(p=>p[0]*n[0]+p[1]*n[1]));if(d<bd){bd=d;bn=n;}}return{d:bd,n:bn};}
// 地図の向き [x,z] を、車両 S の中の向きに
const rmDir=(S,n)=>cbToL(S,[S.x+n[0],S.y,S.z+n[1]]);
// 当たった点を、相手（TS・箱 T）の面の上へ。from＝相手から見て、当たってきた方の向き
function rmHit(TS,T,P,from){const l=cbToL(TS,P),H=T.H||4,pl=[clamp(l[0],-T.hl,T.hl),clamp(l[1],.3,H),clamp(l[2],-T.hw,T.hw)],s=rmDir(TS,from),ax=Math.abs(s[0])>=Math.abs(s[2])?0:2,g=Math.sign(s[ax])||1,dl=[0,0,0];pl[ax]=g*(ax?T.hw:T.hl);dl[ax]=-g;return{pl,ax,dl,p:cbToW(TS,pl),TS};}
const rmSide=(V,l)=>Math.abs(l[0])>=Math.abs(l[2])?(l[0]*V.front>0?'F':'B'):cbSide(l[2],V.front);
// 自分に傷みを足す（場所 z）。戻り値＝実際の量
function rmHurt(V,D,z,a){const Q=V.zones[z];if(!Q||a<=0)return 0;const w=cbWreck(V,D);cbHurt(V,D,z,a);if(!w&&cbWreck(V,D)&&V!==CB.opp){cbLog('自分の車両が大破しました（動けず、撃てません）');toast('自分の車両が大破しました。「全部直す」で直せます');}return a;}
function rmWear(V,D,r,a,TS){if(!r.c)return;const was=cbBroken(D,r.c);D.c[r.c.key]=Math.min(r.c.hp,(D.c[r.c.key]||0)+a);if(!was&&cbBroken(D,r.c)){cbLog(`${V===CB.opp?'相手':'自分'}の${r.c.name}が壊れた`);dmgBurst(cbToW(TS,r.c.pos),1);}}
function rmSpark(P,n,s){if(GF.on())return;/* js/melee-fx.js が出す */for(let i=0;i<n;i++)CB.fx.push({x:P[0]+cbRnd(-.6,.6)*s,y:P[1]+cbRnd(-.4,.6)*s,z:P[2]+cbRnd(-.6,.6)*s,r:.1*s,gr:.35,col:[1,.78,.38],a:1,life:.35,max:.35,vy:cbRnd(-1,4),add:1});}
/* 威力の倍率（作者の指示 2026-12-27「威力の計算は速度と重量で計算して差を出す」）：ぶつかる勢い＝重さ×速さの2乗。重さ36t（ミニRV）・時速35kmで1倍。
   速さが2倍なら4倍、重さが2倍なら2倍。貫く力は、勢いの4乗根で増える */
const RMP={t:36,v:35},rmPow=(t,k)=>Math.max(0,t)/RMP.t*Math.pow(Math.max(0,k)/RMP.v,2),rmPen=e=>clamp(Math.pow(e,.25),.4,2.4);
// 自分に返る傷みは、軽い方の重さと速さで決まる（相手が軽ければ小さく、自分が軽ければ自分の勢いの分だけ）。1回で終わってしまわないように6倍まで
const rmBack=(t,k)=>Math.min(6,rmPow(t,k));
// 突撃の返り：相手に与えた傷みのうち、自分の前に返る割合（作者の決定 2026-12-31。平均で約1割5分）。守りの固いくさびの衝角は約6%、槍やとげは2割あまり。前からの「ぶつかった重さと速さで決まる傷み」と、多い方を使う
const rmRet=r=>.02+.3*(1-r.g);
// ラムのない車両が、車体の前で生き物にぶつかる（作者の決定 2026-12-31。相手より自分の方が多く傷む）。RMB.v＝時速これより速いときだけ
const RMB={v:15,K:{n:'体当たり',d:13,p:50,g:0,kb:.8}};
const rmBare=me=>{const x=me.hl+(me.vh?Math.max(0,me.vh[0]-me.hl)*.5:0),f=me.front>0,h=(me.FY||1)+.6;return[{K:RMB.K,z:1,g:0,st:{},bare:1,b:[f?x-1:-x-1,h-.5,-me.hw,f?x+1:-x+1,h+.5,me.hw]}];};
// arm＝離れてから当たったか（くっついたまま何度も当たらないように）、kv＝相手がはね飛ばされている速さ
const RMC0={opp:null,arm:true,tk:0,kx:0,kz:0,gap:99};
// 野生の生物の重さ（t）：体の箱の大きさから決める（脚が多く、すき間が多いので箱の8%）
const rmWtW=K=>K.wtT||(K.wtT=Math.max(.02,4*K.hl*K.hw*K.H*.08));
const rmWt=(V)=>V&&V.an?rmWtW(V.K):V===CB.opp?Math.max(1,V.wt||20):Math.max(1,(STATS.weight||20)+invWeight());
// 当て続けて削る力：重い車両ほど強く押しつけられる
const rmPress=t=>clamp(Math.sqrt(t/RMP.t),.3,3);
/* 相手に傷みを与える。大きな生き物では、先が当たる高さは脚なので、勢いの6割を体（顔・横・尻）へ、4割を脚へ分ける（脚だけでは倒せないため。2026-12-27） */
function rmBlow(O,me,nm,d,p,H){const go=(d,H)=>cbResolve({w:{name:nm},W:{k:'claw',d,p},mine:true,from:me,to:O},H);
  if(!(O.cr||O.an)||H.pl[1]>=O.FY-.1){go(d,H);return;}
  const n=CB.txt.length,sum=()=>Object.values(O.dmg.z).reduce((a,v)=>a+v,0),b=sum(),pl=H.pl.slice();pl[1]=Math.min(O.H*.85,O.FY+.5);go(d*.6,Object.assign({},H,{pl,p:cbToW(H.TS,pl)}));go(d*.4,H);
  // 文字は1つにまとめる
  if(CB.txt.length>n){const a=sum()-b,t=CB.txt[n];CB.txt.length=n+1;t.s=a>=1?`命中 −${Math.round(a)}`:'装甲で止まった';}}
/* 相手との当たり。離れていれば何もしない。重なったら押し離し、ぶつかった瞬間に両方の傷みを決める。cbStep から毎コマ呼ぶ */
function rmTouch(O,dt){const me=cbMe();if(!me||!O||dt<=0)return;const T=RMC0;T.cd=Math.max(0,(T.cd||0)-dt);T.tk=Math.max(0,T.tk-dt);if(T.opp!==O)Object.assign(T,{opp:O,arm:true,tk:0,kx:0,kz:0,gap:99});
  const MD=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),OD=O.dmg,m1=rmWt(me),m2=rmWt(O),mr=m1/(m1+m2);
  if(T.kx||T.kz){O.x+=T.kx*dt;O.z+=T.kz*dt;const k=Math.exp(-dt*3.2);T.kx*=k;T.kz*=k;if(Math.hypot(T.kx,T.kz)<.3)T.kx=T.kz=0;}
  if(Math.hypot(O.x-VEH.x,O.z-VEH.z)>me.hl+me.hw+O.hl+O.hw+14){T.gap=99;if(T.cd<=0)T.arm=true;return;}
  const MS=cbMeS(),R=rmLive(me,MD).filter(r=>r.b[1]<(O.H||4)),fr=me.front;
  // ラムの箱は、先が少しめり込んで見えるように2割短くする
  const boxes=[{b:[-me.hl,0,-me.hw,me.hl,0,me.hw]}].concat(R.map(r=>{const b=r.b.slice(),d=(b[3]-b[0])*.2;if(fr>0)b[3]=Math.max(b[3]-d,me.hl+.05);else b[0]=Math.min(b[0]+d,-me.hl-.05);return{b,r};}));
  let hit=null,gap=1e9;const obox=()=>rmQuad({x:O.x,y:O.y,z:O.z,h:O.h},[-O.hl,0,-O.hw,O.hl,0,O.hw]);
  for(let i=0;i<4;i++){const Q=obox();let w=null;for(const c of boxes){const s=rmSat(rmQuad(MS,c.b),Q);if(!i)gap=Math.min(gap,-s.d);if(s.d>0&&(!w||s.d>w.d||c.r&&!w.r))w={d:s.d,n:s.n,r:c.r};}if(!w)break;if(!hit||w.r&&!hit.r)hit=w;
    // 押し離し：軽い方が多く下がる
    const a=w.d*Math.max(.25,mr),b=w.d-a;O.x+=w.n[0]*a;O.z+=w.n[1]*a;VEH.x-=w.n[0]*b;VEH.z-=w.n[1]*b;MS.x=VEH.x;MS.z=VEH.z;}
  if(TC.loc){const L0=TC.loc,x=clamp(O.x,L0.x0+6,L0.x0+TC.LEN-6),z=clamp(O.z,L0.z0+6,L0.z0+TC.WID-6);if(hit&&(x!==O.x||z!==O.z)){VEH.x+=x-O.x;VEH.z+=z-O.z;VEH.v*=.3;}O.x=x;O.z=z;}
  T.gap=hit?0:gap;if(!hit){if(gap>2.5&&T.cd<=0)T.arm=true;return;}
  const n=hit.n,f=fwdW(),dead=cbWreck(O,OD),ov=O.cr?O.cr.vf:(O.v||0)*O.front,os=O.cr?O.cr.vs:0,vc=(f[0]*VEH.v-Math.cos(O.h)*ov+Math.sin(O.h)*os-T.kx)*n[0]+(f[1]*VEH.v-Math.sin(O.h)*ov-Math.cos(O.h)*os-T.kz)*n[1],kmh=vc/MVW,r=hit.r,OS={x:O.x,y:O.y,z:O.z,h:O.h};
  const tip=r?cbToW(MS,[fr>0?r.b[3]:r.b[0],(r.b[1]+r.b[4])/2,(r.b[2]+r.b[5])/2]):[(VEH.x+O.x)/2,O.y+Math.min(1.4,(O.H||4)*.5),(VEH.z+O.z)/2],bn=[-n[0],-n[1]],H=rmHit(OS,O,tip,bn);
  if(T.arm&&kmh>7){T.arm=false;T.cd=.9;const e=rmPow(m1,kmh),K=r&&r.K,ol=rmSide(O,rmDir(OS,bn)),ml=r?'F':rmSide(me,rmDir(MS,n)),or=ol==='F'?rmLive(O,OD)[0]:null;
    // 相手へ
    const d=(K?K.d*rmZ(r.z):13)*e*(or?1-or.g*.6:1),p=(K?K.p*(.7+.3*r.z):50)*rmPen(e),b0=dmSum(OD);rmBlow(O,me,K?K.n:'体当たり',d,p,H);const dealt=dmSum(OD)-b0;
    // 自分へ：重い相手ほど、速いほど大きい。ラムが受け止めた分は減り、一部はラムが傷む
    const raw=(or?or.K.d*rmZ(or.z):16)*rmBack(Math.min(m1,m2),kmh),mine=ANIMT<(T.sk||0)?0:K?Math.max(raw*(1-r.g),dealt*rmRet(r)):raw;/* 突進を受けた直後は、突進の分だけを数える */rmHurt(me,MD,ml,mine);if(r){rmWear(me,MD,r,raw*.22,MS);r.st.hit=.5;}if(or){rmWear(O,OD,or,d*.2,OS);or.st.hit=.5;}
    if(mine>0)CB.txt.push({p:[tip[0],tip[1]+1.2,tip[2]],s:K?`自分 −${Math.round(mine)}${raw-mine>=1?`（${Math.round(raw-mine)} 受け止めた）`:''}`:`自分 −${Math.round(mine)}`,c:K?'#a8d8ff':'#ffb080',life:1.6});if(mine>0)cbLog(K?`${K.n}で時速${Math.round(kmh)}kmの体当たり。自分の傷み −${Math.round(mine)}${raw-mine>=1?`（${Math.round(raw-mine)} を受け止めた）`:''}`:`ラムなしで時速${Math.round(kmh)}kmの体当たり。自分も −${Math.round(mine)}`);
    // 勢い：相手ははね飛び、自分は遅くなる
    const kv=Math.min(34,vc*mr*1.05*(K?K.kb:.8));T.kx+=n[0]*kv;T.kz+=n[1]*kv;O.v*=.25;if(O.cr){O.cr.vf*=.25;O.cr.vs*=.25;}VEH.v*=clamp(mr*(K?1-.25*K.kb/2:.45),.08,.7);
    const s=clamp(e,.5,1.8);rmSpark(H.p,Math.round(8+14*s),.8+.5*s);for(let i=0;i<5;i++)CB.fx.push({x:H.p[0]+cbRnd(-1,1),y:O.y+.3,z:H.p[2]+cbRnd(-1,1),r:.7,gr:2.2,col:[.68,.58,.44],a:.5,life:1.1,max:1.1,vy:.7});
    T.tk=.25;/* 音は js/melee-fx.js */return;}
  // ドリル・ローラー：当てたまま前へ押している間、削り続ける
  if(r&&r.K.tk&&!dead&&VEH.v>.2&&(f[0]*n[0]+f[1]*n[1])>.5){r.st.sp=Math.max(r.st.sp,17);if(T.tk<=0){T.tk=.35;const tx=CB.txt.slice(),lg=CB.log.slice(),b0=dmSum(OD);rmBlow(O,me,r.K.n,r.K.tk*rmZ(r.z)*rmPress(m1),r.K.tp*(.7+.3*r.z),H);rmHurt(me,MD,'F',(dmSum(OD)-b0)*rmRet(r));
      // 削っている間の文字と記録は、重ならないように最後の1つだけ残す
      {const nt=CB.txt.filter(x=>!tx.includes(x)),nl=CB.log.filter(x=>!lg.includes(x));CB.txt=tx.filter(x=>!(T.tt||[]).includes(x)).concat(nt);T.tt=nt;if(T.tl)CB.log=CB.log.filter(x=>nl.includes(x)||!T.tl.includes(x));T.tl=nl.slice(0,1);if(CB.log[0]===CB.log[1])CB.log.splice(1,1);}rmWear(me,MD,r,.5,MS);rmSpark(H.p,6,.8);}}
  // 押している間は、重い相手ほど進めない
  const lim=6*MVW*(.3+mr);if(VEH.v*(f[0]*n[0]+f[1]*n[1])>lim)VEH.v+=(Math.sign(VEH.v)*lim-VEH.v)*(1-Math.exp(-dt*8));}
/* ---- 野生の生物に当たる（作者の指示 2026-12-27「効くようにして」） ----
   ラムの箱が生き物に届き、自分が前へ進んでいるときだけ。止まっているときや、ラムのない車両では、前と同じ（カニの方から走ってきても、体当たりには数えない）。
   傷みと、はね飛ぶ速さは、自分の速さと、おたがいの重さで決まる。ソコヌシ・ヤマセオイは、地面に着いている足にだけ当たり、動かない */
function rmWild(O,dt,me,MS,MD,R){const bare=R[0].bare;if(bare&&(O.K.gi||O.K.mk||VEH.v/MVW<RMB.v))return;const T=O.rmT||(O.rmT={arm:true,cd:0,tk:0,kx:0,kz:0,gap:99}),gi=!!O.K.gi;T.cd=Math.max(0,T.cd-dt);T.tk=Math.max(0,T.tk-dt);
  if(T.kx||T.kz){rmShift(O,T.kx*dt,T.kz*dt);const k=Math.exp(-dt*3.2);T.kx*=k;T.kz*=k;if(Math.hypot(T.kx,T.kz)<.3)T.kx=T.kz=0;}
  T.gap=99;if(Math.hypot(O.x-VEH.x,O.z-VEH.z)>me.hl+me.hw+(gi?70*(O.K.sc||1):O.hl+O.hw)+12){if(T.cd<=0)T.arm=true;return;}
  const sc=O.K.sc||1,Q=gi?(O.ft||[]).filter(f=>f.u>=1).map(f=>({x:f.p[0],z:f.p[2],y:f.p[1],h:0,hl:1.1*sc,hw:1.1*sc})):[O],fr=me.front;let w=null,gap=1e9;
  for(const o of Q)for(const r of R){if(r.b[1]+VEH.y>o.y+O.H)continue;const b=r.b.slice(),d=(b[3]-b[0])*.2;if(bare);else if(fr>0)b[3]=Math.max(b[3]-d,me.hl+.05);else b[0]=Math.min(b[0]+d,-me.hl-.05);
    const s=rmSat(rmQuad(MS,b),rmQuad(o,[-o.hl,0,-o.hw,o.hl,0,o.hw]));gap=Math.min(gap,-s.d);if(s.d>0&&(!w||s.d>w.d))w={d:s.d,n:s.n,r,o};}
  T.gap=w?0:gap;if(!w){if(gap>2.5&&T.cd<=0)T.arm=true;return;}
  const n=w.n,r=w.r,K=r.K,f=fwdW(),al=f[0]*n[0]+f[1]*n[1],v=VEH.v*al;if(v<.2)return;
  const m1=rmWt(me),m2=rmWt(O),mr=m1/(m1+m2),kmh=(v+Math.max(0,-(Math.cos(O.h)*n[0]+Math.sin(O.h)*n[1])*O.v))/MVW;// 向かってくる相手なら、近づき合う速さ
  // 押し離し：軽い方が多く下がる。自分が下がるのは、進んだ分まで（カニに押されて車両が飛ばないように）
  {const b=Math.min(gi?w.d:w.d*(1-mr),v*dt);if(!gi)rmShift(O,n[0]*(w.d-b),n[1]*(w.d-b));VEH.x-=n[0]*b;VEH.z-=n[1]*b;MS.x=VEH.x;MS.z=VEH.z;}
  const tip=cbToW(MS,[fr>0?r.b[3]:r.b[0],(r.b[1]+r.b[4])/2,(r.b[2]+r.b[5])/2]),bn=[-n[0],-n[1]],H=rmHit({x:O.x,y:O.y,z:O.z,h:O.h},O,tip,bn);
  if(gi){H.p=[w.o.x,Math.max(w.o.y+.5,tip[1]),w.o.z];H.pl[1]=Math.min(H.pl[1],O.FY*.5);}
  const sum=()=>Object.values(O.dmg.z).reduce((a,q)=>a+q,0),hit=(d,p)=>{const o=CB.opp,b=sum();CB.opp=O;try{if(gi)cbResolve({w:{name:K.n},W:{k:'claw',d,p},mine:true,from:me,to:O},H);else rmBlow(O,me,K.n,d,p,H);}finally{CB.opp=o;}return sum()-b;};
  if(T.arm&&v/MVW>7){T.arm=false;T.cd=.9;const e=rmPow(m1,kmh),a=hit(K.d*rmZ(r.z)*e,K.p*(.7+.3*r.z)*rmPen(e)),raw=16*rmBack(Math.min(m1,m2),kmh),mine=bare?raw:Math.max(raw*(1-r.g),a*rmRet(r));rmHurt(me,MD,'F',mine);rmWear(me,MD,r,raw*.22,MS);r.st.hit=.5;
    cbLog(`${K.n}で時速${Math.round(kmh)}kmの体当たり→${O.name} −${Math.round(a)}${mine>=1?`。自分も −${Math.round(mine)}`:''}`);
    // はね飛ばす。飛ばされた生き物は、攻撃が途切れる
    if(!gi){const kv=Math.min(26,v*mr*1.05*K.kb);T.kx+=n[0]*kv;T.kz+=n[1]*kv;O.v*=.25;if(kv>3){O.at=0;O.rs=0;O.rk=false;O.cd=Math.max(O.cd||0,.7);}}
    VEH.v*=clamp(1-(1-mr)*.95,.08,1);const s=clamp(Math.sqrt(e),.5,1.8);rmSpark(H.p,Math.round(6+10*s),.7+.4*s);for(let i=0;i<5;i++)CB.fx.push({x:H.p[0]+cbRnd(-1,1),y:O.y+.3,z:H.p[2]+cbRnd(-1,1),r:.7,gr:2.2,col:[.68,.58,.44],a:.5,life:1.1,max:1.1,vy:.7});
    T.tk=.25;return;}
  if(K.tk&&al>.5){r.st.sp=Math.max(r.st.sp,17);if(T.tk<=0){T.tk=.35;const n0=CB.txt.length;rmHurt(me,MD,'F',hit(K.tk*rmZ(r.z)*rmPress(m1),K.tp*(.7+.3*r.z))*rmRet(r));CB.txt=CB.txt.filter((x,i)=>i>=n0||x!==T.tt);T.tt=CB.txt.length>n0-1?CB.txt[CB.txt.length-1]:null;rmWear(me,MD,r,.5,MS);rmSpark(H.p,6,.8);}}
  // 重い相手は、押しても少しずつしか進まない
  const lim=6*MVW*(.3+mr)/Math.max(.05,1-mr*.9);if(v>lim)VEH.v+=(Math.sign(VEH.v)*lim-VEH.v)*(1-Math.exp(-dt*8*(1-mr)));}
// 生き物を動かす。水の中や急な段へは押し込まない。大きい物は、足もいっしょに動かす
function rmShift(O,x,z){const X=O.x+x,Z=O.z+z,l=Math.hypot(x,z);if(l<1e-6)return;if(!TC.on){const q=groundH(X+x/l*1.5,Z+z/l*1.5)-groundH(O.x,O.z);if(Math.abs(q)>(l+1.5)*1.2||!O.K.salt&&chkWater(X,Z)&&!chkWater(O.x,O.z)){if(O.rmT)O.rmT.kx=O.rmT.kz=0;return;}}
  O.x=X;O.z=Z;if(O.ft)for(const f of O.ft){f.p[0]+=x;f.p[2]+=z;f.p[1]=groundH(f.p[0],f.p[2]);if(f.o){f.o[0]+=x;f.o[2]+=z;}}}
{const _s=cbStep;cbStep=function(dt){_s.apply(this,arguments);if(dt<=0||!DRIVE.on||!HU.L.length||AR.on)return;const me=cbMe();if(!me||!TC.on&&!CB.on&&typeof cityIn==='function'&&cityIn(VEH.x,VEH.z)/* 街の中では使えない */)return;
  const MD=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),R=rmLive(me,MD);for(const r of me.rams||[])r.st.brk=cbBroken(MD,r.c);if(!R.length){if(VEH.v/MVW<RMB.v)return;R.push(...rmBare(me));}if(cbWreck(me,MD))return;const MS=cbMeS();
  for(const O of HU.L.slice())if(O.K.wl&&!O.dead&&!O.gone&&O.md!=='dig'&&!(O.dg>.3))rmWild(O,dt,me,MS,MD,R);};}
// 壊れたラムは、回らず、あごも閉じたまま
{const _s=cbStep;cbStep=function(dt){_s.apply(this,arguments);if(!CB.opp||!DRIVE.on)return;const me=cbMe(),D=cbD(CFG.dmg||{});for(const r of me&&me.rams||[])r.st.brk=cbBroken(D,r.c);for(const r of CB.opp.rams||[])r.st.brk=cbBroken(CB.opp.dmg,r.c);if(CB.opp.cr)rmTouch(CB.opp,dt);};}
// 前から突進・ハサミの攻撃を受けたとき、段差に前からぶつかったときも、ラムが受け止める
{const _r=cbResolve;cbResolve=function(s,hit){const T_=s&&s.to;if(T_&&T_.rmF)rmArm(T_,T_===CB.opp?T_.dmg:cbD(CFG.dmg||{}));if(s&&!s.mine&&s.w&&s.w.name==='突進')RMC0.sk=ANIMT+.6;if(s&&!s.mine&&s.W&&s.W.k==='claw'&&hit.ax===0){/* 突進も、ハサミで殴る・挟むのも、前から来た分は受け止める */const me=cbMe(),D=cbD(CFG.dmg||{}),r=rmLive(me,D).sort((a,b)=>b.g-a.g)[0];if(r&&Math.sign(hit.pl[0])===me.front){rmWear(me,D,r,s.W.d*.25,hit.TS);s=Object.assign({},s,{W:Object.assign({},s.W,{d:s.W.d*(1-r.g)})});}}return _r.call(this,s,hit);};}
// 前からぶつかった傷み a を、いちばん強いラムが受ける（js/crash.js）。残る割合を返す
const rmSave=(V,D,a)=>{const r=rmLive(V,D).sort((p,q)=>q.g-p.g)[0];if(!r)return 1;rmWear(V,D,r,a*.22,cbMeS());return 1-r.g;};
{const _m=mobStuck,_h=mobHurt;let g=null;mobStuck=function(){g=rmLive(cbMe(),cbD(CFG.dmg||{})).sort((a,b)=>b.g-a.g)[0]||null;try{return _m.apply(this,arguments);}finally{g=null;}};mobHurt=function(z,a){if(!g||z!=='F'||a<=0)return _h.call(this,z,a);const r=g;g=null;rmWear(cbMe(),cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),r,a*.22,cbMeS());return _h.call(this,z,a*(1-r.g));};}
// 「自動で動く」：撃てる火器がないラムの車両は、下がって間を取り、向きを合わせて突っ込む
const RMA={back:0,dir:0,b:0,t:0,rate:0};
{const _i=cbDodgeInput;cbDodgeInput=function(){const r=_i.apply(this,arguments);if(!r||!CB.opp)return r;const me=cbMe(),D=cbD(CFG.dmg||{});if(!me||cbSpeedMul(me,D)<=0||cbCtrl(me,D).list.length)return r;const A=rmLive(me,D);if(!A.length||cbWreck(CB.opp,CB.opp.dmg))return r;
  const O=CB.opp,[fx,fz]=fwdW(),lt=Math.min(1.6,Math.hypot(O.x-VEH.x,O.z-VEH.z)/Math.max(14,Math.abs(VEH.v)*1.1)),ov=O.cr?0:O.an?O.v:(O.v||0)*O.front,dx=O.x+Math.cos(O.h)*ov*lt-VEH.x,dz=O.z+Math.sin(O.h)*ov*lt-VEH.z,/* 相手の行く先を狙う */er=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz),C=O.an?O.rmT||{arm:true,gap:99}:RMC0,gap=O.an||RMC0.opp===O?C.gap:99,cont=A.some(q=>q.K.tk);
  if(RMA.back>0){RMA.back=gap>15||ANIMT>RMA.end?0:1;}else if(!C.arm&&!cont||gap<9&&Math.abs(er)>.6){RMA.back=1;RMA.end=ANIMT+5;}
  // 相手がまわりを回っていて追いつけないときは、反対回りで迎えにいく
  const br=Math.atan2(dz,dx),dt=ANIMT-RMA.t;if(dt>.2){if(dt<1)RMA.rate+=(cbWrap(br-RMA.b)/dt-RMA.rate)*.3;RMA.b=br;RMA.t=ANIMT;const w=Math.max(.05,mvDrive(1,0,0,surfAt(VEH.x,VEH.z)).turn),s=Math.sign(er)||1,q=RMA.rate*s;
    if(Math.abs(er)<.4)RMA.dir=0;else if(!RMA.dir&&Math.abs(er)>.7&&w+q>.02&&Math.abs(er)/Math.max(.01,w-q)>(TAU-Math.abs(er))/(w+q)+2)RMA.dir=-s;}
  const st=RMA.dir&&!(RMA.back>0)?RMA.dir:clamp(er*CB_STEER*1.6,-1,1);// 試し場の端で外を向いているときも、下がって向きを変える
  const L0=TC.loc,out=L0&&(()=>{const x=(VEH.x-L0.x0)/TC.LEN*2-1,z=(VEH.z-L0.z0)/TC.WID*2-1;return Math.abs(x)>.86&&fx*x>.3||Math.abs(z)>.86&&fz*z>.3;})();if(out&&Math.abs(er)>.5&&!(RMA.back>0)){RMA.back=1;RMA.end=ANIMT+2.2;}
  if(RMA.back>0)return[-1,-st];const V=Math.abs(VEH.v)/MVW,a=Math.abs(er);return[a>.45&&V>(a>1?11:20)?0:1,st];};}
