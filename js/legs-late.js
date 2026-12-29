/* ==== 脚のパーツごとの大きさと、追従の直し（作者の指示 2026-12-20「脚のすべてのパーツが個別に大きさを変えられるようにする。
   脚の種類や車高を変えたとき追従しないパーツなどをすべて追従するようにする」） ====
   ・大きさ：CFG.legs.pz＝{パーツ:倍率}（全部の脚）と、脚ごとの CFG.legs.P[].pz（その脚だけ。全部の脚の値より優先）。×0.5〜×2。
     つま先の全部の脚の値は今までどおり CFG.legs.ts。見た目だけで、重さ・走りは変わらない
   ・節は太さ、関節・付け根・つま先は全体、装甲は小さくすると短く・大きくすると厚く外へ
   ・大きさ・節の形・つま先を変えてすき間ができた所は、つなぎの棒で自動でつなぐ（lzBars）
   ・足の裏がいつも地面に着く：つま先や履帯の本当の底の深さ（G.sink）だけ車高を上げ、車高が変わったら太ももも使って足を届かせる（lzKnee） */
const LZN={hip:'付け根',thigh:'太もも',knee2:'足した関節',thigh2:'太ももの先',knee:'ひざの関節',shin:'すね',ankle:'足首の関節',end:'足先の節',toe:'つま先',la:'装甲',ram:'油圧の筒',strut:'車体とのつなぎ'};
const LZM={mount:'hip',house:'hip',hip:'hip',neck:'hip',collar:'hip',s0:'thigh',sm:'thigh2',j1:'knee',jk:'knee',s1:'shin',tside:'shin',j2:'ankle',s2:'end',barrel:'ram',rod:'ram',pad:'strut',beam:'strut',stripe:'strut'};
const lzV=v=>clamp(+v||1,.1,10),lzTxt=v=>'×'+v.toFixed(2);
const lzMid=()=>{const T=LEGT[legCfg().t]||{};return!!T.mid;},lzBelt=c=>{const T=LEGT[c.t]||{};return!!T.belt&&c.toe==='std'&&(!Array.isArray(c.S)||c.S[1]==='armor');};
// 今の脚にあるパーツの一覧（one＝選んだ脚だけのとき）
function lzList(one){const c=legCfg(),T=LEGT[c.t]||{},mid=!!T.mid,two=mid||legMJ()!=null,r=['hip','thigh'];if(two)r.push('knee2','thigh2');r.push('knee','shin','ankle','end');if(!(one&&lzBelt(c)))r.push('toe');r.push('la','ram');if(c.ro>.01||Math.abs(c.rh)>.01)r.push('strut');return r;}
const lzName=k=>lzMid()?{knee:'ひざの関節',knee2:'もう1つの関節',thigh2:'中の節'}[k]||LZN[k]:LZN[k];
// 大きさ：q＝描いている脚、n＝パーツ
lzK=function(q,n){const p=q&&q.p&&q.p.pz,g=(CFG.legs||{}).pz;return p&&p[n]!=null?lzV(p[n]):n==='toe'?toeSc():g&&g[n]!=null?lzV(g[n]):1;};
lzTs=(G,q)=>q.p&&q.p.pz&&q.p.pz.toe!=null&&!lzBelt(G.c)?lzV(q.p.pz.toe):G.toeS||1;
// その脚だけつま先の大きさが違うときの、足首の高さの差
lzDts=(G,q)=>{const s=G.toeS||1;return(lzTs(G,q)-s)*(G.fh+(G.sink||0))/s;};
{const _lc=legCfg;legCfg=function(){const r=_lc(),g=CFG.legs||{};if(g.pz&&typeof g.pz==='object')r.pz=g.pz;return r;};}

/* ---- 足の裏を地面に合わせる ---- */
// つま先・履帯の底が、足の高さ（fh）より下へ出ている深さ。形ごとに1回だけ調べる
const LZSINK=new Map();
function lzSink(G){const c=G.c,T=G.T,f=G.f,ts=G.toeS||1;if(c.toe==='std'){if(T.foot==='track'&&T.bip)return.22*f*ts;if(lzBelt(c))return(c.t==='ua_wide'?.37+Math.max(0,lzK(null,'shin')-1)*.14:.27)*f;return T.bip&&!legNew()?({k:.11,d:.1}[T.bip]||0)*f*ts:0;}
  const key=c.toe+c.t+c.sz+(c.nk||0);let v=LZSINK.get(key);if(v==null){v=0;try{const P=[],fh=LTOE[c.toe].fh*f;lgToe(P,c.toe,G.w[2],fh,T.col,c.sz);let m=0;for(const p of P)for(const fc of p.faces||[])for(const a of fc.v)if(a[1]<m)m=a[1];v=Math.max(0,-m-fh);}catch(e){console.warn(e);}LZSINK.set(key,v);}
  return v*ts;}
{const _g=legGeom;legGeom=function(){const G=_g.apply(this,arguments);G.sink=lzSink(G);G.hip+=G.sink;return G;};}
// 車台がこれより下げられないときなど、自動の高さとの差。足をそのぶん下へ届かせる
lzLift=(G,q,y)=>y-G.hip-lzDts(G,q);
// 太ももの角度 n0 のままで届かないときは、太ももも傾けて、足先を地面に届かせる
lzKnee=function(G,n0,a2,off,neg){const [a,b,c]=G.len,R=G.footY-off-c*Math.sin(a2),lim=b*.998;let s=R-a*Math.sin(n0);
  if(Math.abs(s)>lim){const m=Math.asin(clamp((R-Math.sign(s)*lim)/a,-1,1));n0=Math.cos(n0)<0?Math.PI-m:m;s=R-a*Math.sin(n0);}
  const k=Math.asin(clamp(s/b,-1,1));return[n0,neg?Math.PI-k:k];};
// 前後に曲がる脚（二足など）：いちばん深くたたんでも足が地面にめりこまない高さまで
{const _o=legOffUpdate;legOffUpdate=function(){const r=_o.apply(this,arguments),G=legGeom(),[l0,l1,l2]=G.len;
  // 横へ張り出す脚：太ももとすねを真下へ伸ばしても届かない高さへは上げない
  if(!bipT()){const D=Math.PI/180,A=G.T.ang,mx=G.footY-l2*Math.sin((A[0]+A[1]+A[2])*D)+(l0+l1*.998)*.97-(legClear()-(G.under?G.drop:-.5*G.f)-G.hip);if(r>mx&&mx>0){LEGST.off=Math.min(LEGST.off||0,mx);return mx;}return r;}
  const lm=G.lm||0,n=G.bang;let dm;
  if(lm){const [b,h]=G.bend,k=2.6/Math.max(Math.abs(b),h),p=bipChain(l0,lm,l1,b*k,h*k)[2];dm=Math.hypot(p[0],p[1]);}else dm=Math.abs(l0-l1)*1.02+.01;
  const X=l0*Math.cos(n[0])+(lm?lm*Math.cos(n[3]):0)+l1*Math.cos(n[1]),V=l2*Math.sin(n[2])-G.footY,y=legClear()-(G.under?G.drop:-.5*G.f),mn=Math.sqrt(Math.max(0,dm*dm*1.02-X*X-G.spr*G.spr))-V-(y-G.hip);
  if(r<mn){LEGST.off=Math.max(LEGST.off||0,mn);return mn;}return r;};}

/* ---- 描くときに大きさを掛ける ---- */
const LZP=new WeakMap();let LZKEEP=0,LZREC=null,LZB=null;
{const _f=fillMesh;fillMesh=function(m,parts){const r=_f.apply(this,arguments);if(LZKEEP&&r)LZP.set(r,parts);return r;};}
const lzTag=M=>{if(M&&!M.lzT){M.lzT=1;for(const k in M)if(M[k]&&M[k].tri!=null)M[k].lz=k;}return M;};
{const _b=buildLegMeshes;buildLegMeshes=function(){LZKEEP++;try{return lzTag(_b.apply(this,arguments));}finally{LZKEEP--;}};}
{const _b=bipMeshes;bipMeshes=function(){LZKEEP++;try{return lzTag(_b.apply(this,arguments));}finally{LZKEEP--;}};}
{const _l=laFit;laFit=function(seg,k,i,len){LZKEEP++;try{const m=_l.apply(this,arguments);if(m&&!m.lz){m.lz='la'+i;m.lzL=len;}return m;}finally{LZKEEP--;}};}
const lzD=(a,b,c)=>{const S=M4.id();S[0]=a;S[5]=b;S[10]=c;return S;};
const lzClone=(P,fn)=>P.map(p=>{const q=Object.assign({},p),c=fn([p.cx,p.cy,p.cz]);q.cx=c[0];q.cy=c[1];q.cz=c[2];q.faces=(p.faces||[]).map(f=>Object.assign({},f,{v:f.v.map(fn)},f.fc?{fc:fn(f.fc)}:{}));if(p.lines)q.lines=p.lines.map(l=>Object.assign({},l,{segs:l.segs.map(s=>s.map(fn))},l.c?{c:fn(l.c)}:{}));return q;});
// 装甲：小さくすると短く、大きくすると厚く外へ
function lzArmor(m,k){const C=m.lzK||(m.lzK={}),n=k.toFixed(2);if(C[n])return C[n];const P=LZP.get(m);if(!P)return m;const c=m.lzL/2,l=Math.min(1,k),r=Math.max(1,k);LZKEEP++;try{const x=fillMesh(mkMesh(),lzClone(P,v=>[c+(v[0]-c)*l,v[1]*r,v[2]*r]),{});x.lz=m.lz;x.lzL=m.lzL;return C[n]=x;}finally{LZKEEP--;}}
// 部品の形 m（n＝部品の名前）に掛ける大きさの行列
function lzS(n,q){const G=LZG,la=/^la(\d)/.exec(n);
  if(la){const i=+la[1],k=lzK(q,i===3||LQ2?'thigh2':['thigh','shin','end'][i]);return k===1?null:lzD(1,k,k);}
  let p=LZM[n];if(!p)return null;if(LQ2)p={thigh:'thigh2',knee:'knee2'}[p]||p;if(n==='j1'&&G&&G.lm)p='knee2';const k=lzK(q,p);if(k===1)return null;
  if(n==='mount'||n==='house'){if(G.under)return lzD(k,1,k);const o=G.out;return M4.mul(M4.tr(0,0,-o),M4.mul(lzD(k,k,k),M4.tr(0,0,o)));}
  if(p==='knee'||p==='knee2'||p==='ankle'||n==='hip')return lzD(k,k,k);if(n==='pad')return lzD(k,k,1);return lzD(1,k,k);}
let LZG=null,lzMove=(n,X)=>X,LZRN=-1;// lzMove＝部分を動かす・回す（js/leg-part.js）
{const _d=drawMesh;drawMesh=function(m,X,o){if(!LQ||!m||!X||!m.lz&&!LZREC)return _d.apply(this,arguments);const n=m.lz||'';X=lzMove(n,X,m);if(n==='mount')LZRN=-1;else if(n==='barrel')LZRN++;
  if(n[0]==='l'&&n[1]==='a'){const k=lzK(LQ,'la');if(k!==1)m=lzArmor(m,k);}
  const S=lzS(n,LQ),Y=S?M4.mul(X,S):X,id=n+(LQ2?'+':'')+(n==='barrel'||n==='rod'?LZRN:'');if(LZREC){LZREC.push({m,X,Y,id});return;}
  const r=_d.call(this,m,Y,o),b=LZB&&LZB.get(id);if(typeof LEGP!=='undefined'&&CBREC&&CBREC.length)CBREC[CBREC.length-1].pt=LEGP.k;if(b)_d.call(this,b,X,o);return r;};}

/* ---- すき間をつなぐ ---- */
// 大きさ・節の形・つま先を変えた脚を、止まった姿で1回だけ調べ、離れた塊を近い所へ棒でつなぐ。棒はその部品と一緒に動く
const LZBC=new Map();
const lzInv=M=>{const a=M[0],b=M[4],c=M[8],d=M[1],e=M[5],f=M[9],g=M[2],h=M[6],i=M[10],A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=a*A+b*B+c*C||1e-9;return v=>{const x=v[0]-M[12],y=v[1]-M[13],z=v[2]-M[14];return[(A*x+(c*h-b*i)*y+(b*f-c*e)*z)/D,(B*x+(a*i-c*g)*y+(c*d-a*f)*z)/D,(C*x+(b*g-a*h)*y+(a*e-b*d)*z)/D];};};
function lzNeed(c,q){const p=q.p||{},on=z=>z&&Object.keys(z).some(k=>lzV(z[k])!==1);return !!p.t||typeof lpHas==='function'&&lpHas(p)||lzBelt(c)&&c.wh<0||on(c.pz)||on(p.pz)||toeSc()!==1&&lzBelt(c)||Array.isArray(c.S)&&c.S.some(s=>s!=='armor');}
function lzBars(G,q,run){const c=G.c,p=q.p||{};if(!lzNeed(c,q))return null;
  const key=JSON.stringify([c.t,c.sz,c.L,c.S,c.toe,c.ts,c.mj,c.kb,c.hb,c.sw,c.nk,c.pz,G.under?G.drop:0,c.rl,p.pz,p.pm,p.pm&&[q.s,q.a],p.ls||p.la,p.t||0,Math.min(0,c.wh||0)]);let B=LZBC.get(key);if(B!==undefined)return B;B=null;
  const st=Object.assign({},LEGST),g0=GGF,bob=VT.bob,rec=LZREC=[];try{Object.assign(LEGST,{amp:0,off:Math.min(0,(c.wh||0)*.12*legClear()),ff:0,gd:{}});GGF=null;VT.bob=LEGST.off;run();}catch(e){console.warn(e);}finally{LZREC=null;Object.assign(LEGST,st);GGF=g0;VT.bob=bob;}
  try{const P=[],O=[];for(const r of rec){const ps=LZP.get(r.m);if(!ps)continue;const Y=r.Y;for(const a of ps){P.push({faces:(a.faces||[]).map(f=>({v:f.v.map(v=>lgPt(Y,v))}))});O.push(r);}}
    const g=(G.T.foot==='track'&&G.T.bip&&c.toe==='std'?.06:.035)*G.f,C=seatScan(P,i=>/^(mount|house|pad)/.test(O[i].id),g),off=C.filter(x=>!x.on&&x.pts.length>3).sort((a,b)=>b.pts.length-a.pts.length).slice(0,80);let on=[];for(const x of C)if(x.on)on=on.concat(x.pts);
    const bars={};if(on.length)for(const x of off){const n=seatNear2(x.pts,on,g);if(!n)continue;on=on.concat(x.pts);const r=O[n.a[3]];if(!r||!r.id)continue;const iv=lzInv(r.X),d=n.d||1,e=.05*G.f/d,ex=(a,b)=>[0,1,2].map(i=>a[i]+(a[i]-b[i])*e),u=iv(ex(n.a,n.b)),v=iv(ex(n.b,n.a));(bars[r.id]||(bars[r.id]=[])).push(beamPart(u,v,.13*G.f,LGC.iron));}
    const ks=Object.keys(bars);if(ks.length){B=new Map();for(const k of ks)B.set(k,fillMesh(mkMesh(),bars[k],{}));}}catch(e){console.warn(e);}
  if(LZBC.size>60){for(const b of LZBC.values())if(b)for(const m of b.values())freeMesh(m);LZBC.clear();}LZBC.set(key,B);return B;}
{const _d=drawLegs;drawLegs=function(VM){const G=LZG=legGeom(),c=G.c;
  if(LZREC||!G.pts.some(q=>lzNeed(c,q)))try{return _d.apply(this,arguments);}finally{LQ=null;LQ2=0;}
  // 脚ごとにつなぎが違うので、1本ずつ調べてから、まとめて描く
  const BS=new Map(),one=q=>{const _g=legGeom;legGeom=function(){const H=_g.apply(this,arguments);H.pts=[q];return H;};try{_d(VM);}finally{legGeom=_g;LQ=null;LQ2=0;}};
  if(typeof LPJB==='undefined'||!LPJB)for(const q of G.pts)BS.set(q.x+','+q.z,lzBars(G,q,()=>one(q)));LZPICK=BS;
  try{return _d.apply(this,arguments);}finally{LQ=null;LQ2=0;LZB=null;LZPICK=null;}};}
let LZPICK=null;
{const _d=drawMesh;drawMesh=function(){if(LZPICK&&LQ)LZB=LZPICK.get(LQ.x+','+LQ.z)||null;return _d.apply(this,arguments);};}

/* ---- 調整の小窓 ---- */
let LZSEL='thigh';
const lzNow=one=>{const L=lzList(one);return L.includes(LZSEL)?LZSEL:L[0];};
const lzHow=k=>({toe:'足首から同じ倍率。足は地面に着いたまま',la:'小さくすると短く、大きくすると厚くなる',hip:'車体に付いたまま',strut:'胴体から離したときの箱桁'}[k]||(/knee|ankle/.test(k)?'関節の真ん中から同じ倍率':'太さ（長さは「長さ」の行で）'));
// 全部の脚の今の値（脚ごとに違えば null）
const lzAll=k=>{const P=legCfg().P||[],g=lzK(null,k);return P.some(p=>p.pz&&p.pz[k]!=null&&Math.abs(lzV(p.pz[k])-g)>.001)?null:g;};
const LZD=[[-.25,'小さく'],[-.05,'少し小さく'],[.05,'少し大きく'],[.25,'大きく']];
function lzRows(){const k=lzNow(),v=lzAll(k);return SEP('パーツごとの大きさ（全部の脚）')+lzList().map(n=>{const a=lzAll(n);return`<button class="it${n===k?' on':''}" data-lzs="${n}">${lzName(n)}<small>${a==null?'脚ごとに違う':lzTxt(a)}</small></button>`;}).join('')
  +SV(lzName(k)+'の大きさ',v==null?'脚ごとに違う':lzTxt(v))+LZD.map(([d,n])=>`<button class="it" data-lzd="${d}">${n}<small>${d>0?'+':'−'}${Math.abs(d)}</small></button>`).join('')+`<button class="it" data-lzd="r">↺ 最初に<small>${lzName(k)}だけ</small></button><button class="it" data-lzd="R">↺ 全部のパーツ<small>最初に</small></button>`
  +`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">${lzName(k)}：${lzHow(k)}。1本ずつ変えるときは「見る」で脚を押します</div>`;}
{const _o=EXTTABS['脚の数・長さ'];EXTTABS['脚の数・長さ']=function(){const h=_o.apply(this,arguments);if(!legMode())return h;const i=h.indexOf(SEP('脚の大きさ'));return i<0?h+lzRows():h.slice(0,i)+lzRows()+h.slice(i);};}
const lzPut=(o,k,v)=>{const z=Object.assign({},o.pz||{});if(v==null)delete z[k];else z[k]=v;if(Object.keys(z).length)o.pz=z;else delete o.pz;};
const lzStep=(v,d)=>Math.round(clamp(v+d,.1,10)*100)/100;
{const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);
  document.querySelectorAll('[data-lzs]').forEach(b=>b.onclick=e=>{e.stopPropagation();LZSEL=b.dataset.lzs;buildPalette();});
  document.querySelectorAll('[data-lzd]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const d=b.dataset.lzd,k=lzNow(),c=legCfg();pushHist();
    const g=CFG.legs=Object.assign({on:true},c);if(c.P)g.P=c.P.map(p=>Object.assign({},p));
    if(d==='R'){delete g.pz;delete g.ts;for(const p of g.P||[])delete p.pz;}
    else{const v=d==='r'?1:lzStep(lzK(null,k),+d);if(k==='toe'){if(v===1)delete g.ts;else g.ts=v;}else lzPut(g,k,v===1?null:v);for(const p of g.P||[])lzPut(p,k,null);}
    changed(true);buildPalette();toast(d==='R'?'脚のパーツを全部、最初の大きさに戻しました':`全部の脚の${lzName(k)}を${lzTxt(lzK(null,k))}にしました`);});return r;};}
// 「見る」で選んだ脚の小窓
{const _h=selgHtml;selgHtml=function(){const h=_h.apply(this,arguments);if(!SELG||SELG.kind!=='leg')return h;const S=selgP();if(!S)return h;const q={p:S.P[S.k]},k=lzNow(1);
  const add=`<div class="ahd">パーツごとの大きさ（${S.m>=0?'左右いっしょ':'この脚だけ'}）</div>`+lzList(1).map(n=>SB('lz:'+n,'',lzName(n),lzTxt(lzK(q,n)),n===k)).join('')+SV(lzName(k),lzTxt(lzK(q,k)))+LZD.map(([d,n])=>SB('ld:'+d,d<0?'−':'＋',n,String(Math.abs(d)))).join('')+SB('ld:r','↺','最初に',lzName(k)+'だけ')+SB('ld:R','↺','全部のパーツ','最初に');
  const i=h.indexOf('<div class="ahd">そのほか</div>');return i<0?h+add:h.slice(0,i)+add+h.slice(i);};}
{const _b=selgBind;selgBind=function(box){const r=_b.apply(this,arguments);if(!SELG||SELG.kind!=='leg')return r;
  box.querySelectorAll('[data-sx^="lz:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();LZSEL=b.dataset.sx.slice(3);showSel();});
  box.querySelectorAll('[data-sx^="ld:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const d=b.dataset.sx.slice(3),k=lzNow(1),S=selgP();if(!S)return;const v=lzStep(lzK({p:S.P[S.k]},k),+d||0);
    // 「最初に」＝全部の脚の大きさに合わせる
    selgSet(p=>{if(d==='R')delete p.pz;else lzPut(p,k,d==='r'||v===lzK(null,k)?null:v);},d==='R'?'この脚のパーツを全部、最初に戻しました':d==='r'?lzName(k)+'を最初に戻しました':`${lzName(k)}を${lzTxt(v)}にしました`);showSel();});return r;};}
{const _v=vehUiReset;vehUiReset=function(){LZSEL='thigh';LEGST.pv=null;return _v.apply(this,arguments);};}
/* 遠くから見る脚は、鋲を省いた軽い形で描く（脚の作り込みで重くなった分をおさえる。近づくと細かい形に替わる）。
   細かい形（LEGM・BIPM）と軽い形（LGFAR）を別々に持ち、描く間だけ入れ替える。選ぶときと記録のときは入れ替えない */
const LGFAR={on:false,L:null,B:null,D:11};
{const _d=drawLegs;drawLegs=function(VM){if(!LEGSTD||LZREC||(typeof CBREC!=='undefined'&&CBREC)&&!GEARHIT.busy||CB.building)return _d.apply(this,arguments);
  const G=legGeom();let m=1e9;for(const q of G.pts){const a=eye[0]-q.x,b=eye[1]-G.hip,c=eye[2]-q.z;m=Math.min(m,a*a+b*b+c*c);}
  const r=LGFAR.D*Math.max(.8,G.w[0]/.95)*(LGFAR.on?.96:1.04);LGFAR.on=m>r*r;if(!LGFAR.on)return _d.apply(this,arguments);
  const L0=LEGM,B0=BIPM;LEGM=LGFAR.L;BIPM=LGFAR.B;ARLITE=true;try{return _d.apply(this,arguments);}finally{ARLITE=false;LGFAR.L=LEGM;LGFAR.B=BIPM;LEGM=L0;BIPM=B0;}};}
/* 腕も同じ（作者の了承 2026-12-26。歩行戦車1が iPad で落ちるため）。軽い形は armMeshes の覚え（ARMMC・LAM・SLVM）に「軽」の印で別に持つ。細かい形は、近づくまで作らない */
const ARFAR={on:false,D:11};
{const _d=drawArms;drawArms=function(VM){if(!ARMSTD||LZREC||(typeof CBREC!=='undefined'&&CBREC)&&!GEARHIT.busy||CB.building)return _d.apply(this,arguments);
  if(!GEARHIT.busy){let m=1e9;const y=effClear()+(FY-effClear())*.78;for(const p of armCfg().P){const q=armPose(p);if(!q)continue;const f=ARMSZF[p.sz]||1,l=f*(2*ARMLM[p.l0==null?2:p.l0]+1.6*ARMLM[p.l1==null?2:p.l1]+2);/* 腕の先まで届く長さの半分を引く */m=Math.min(m,(Math.hypot(eye[0]-q.mx,eye[1]-y,eye[2]-q.mz)-l*.5)/Math.max(.8,f));}
    ARFAR.on=m>ARFAR.D*(ARFAR.on?.96:1.04);}
  if(!ARFAR.on)return _d.apply(this,arguments);ARLITE=true;try{return _d.apply(this,arguments);}finally{ARLITE=false;}};}
