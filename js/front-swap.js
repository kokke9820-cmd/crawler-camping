'use strict';
/* ==== 正面の付け替え（作者の指示 2026-12-26「バギーの操縦席でも好きな正面がつけられ、その他の操縦席でもバギーの正面がつけられるようにする。」） ====
   ・ふつうの操縦室 ← バギーの正面20種類：正面操縦席の種類（CABFS）に「bg_fc_…」の名前で足す。形は ENX.C に入れるので、幅・高さ・出っぱり・塗装・絵は、今までの正面操縦席と同じ仕組みで効く。
     下の約半分がバギーの鼻、その上は管の枠と前窓（鼻だけだと、上の壁がむき出しになるため）
   ・バギー ← 正面操縦席32種類：バギーの部品（bg_cf_…）。前輪の間に収まる幅で車台の先に立て、横の板・腰の管・屋根の管で籠につなぐ（つながないと、お面が宙に浮いて見える）。
     バギーの正面の顔と同じ仲間（fc）なので、付けると前の顔と入れ替わる
   cab-art.js のあと、start.js の前に読む。w4_ の4種類の描き方は vehicle-late.js にあり、読み終わってから描き直す */
const FSW4=['w4_visor','w4_lamps','w4_rivet','w4_roll'],FSWN={w4_visor:'四駆・ひさしに埋めた灯り',w4_lamps:'四駆・灯りの列',w4_rivet:'四駆・鋲の枠',w4_roll:'四駆・巻いた布'},FSWG='ほかの操縦席の正面';

/* ---- 1 バギーの正面を、ふつうの操縦室へ ---- */
// 部品の形（0〜1の割合）を、x＝前・y＝上・z＝横（m）に置いて K の置き場へ足す
function fsPut(K,k,w,y0,y1,dep,c){const s='bg_'+k,a=w*2,b=y1-y0,up=BGP[k][3]==='t'/* 絵からの顔は、上向きに置く部品 */,M=bkMesh(up?{s,a:dep,b:a,h:b}:{s,a,b,h:dep}),G=new Map();
  for(const f of M){const id=f.pi+(f.ek?'e':'');if(!G.has(id))G.set(id,{ek:f.ek,sm:0,F:[]});const g=G.get(id),P=u=>K.T(up?[u[0]*dep-.02,y0+u[2]*b,(.5-u[1])*a]:[u[2]*dep-.02,y0+u[1]*b,(.5-u[0])*a]);if(f.sm)g.sm=1;g.F.push(polyFace(f.q.map(P),f.fx?(Array.isArray(f.c)?rgbHex(f.c):f.c):shadeHex(c.M,(f.k||1)*1.1),P(f.r)));}
  for(const g of G.values()){const p=partOf(g.F,g.ek?{em:1}:undefined);if(g.sm)p.sm=1;K.P.push(p);}}
// 鼻の上の前窓：管の枠を後ろへ寝かせ、ガラスを約1mごとに分ける
function fsWin(K,w,y0,c){const P='#34373a',H=2.36,x0=.3,x1=.07,X=y=>lerp(x0,x1,(y-y0)/(H-y0)),z=w-.05,g=.055,n=Math.max(1,Math.round(w*2/1.15)),T=(A,r)=>K.path(A,r,P,9,1);
  K.cbox(-.02,.02,-w+.02,.05,H+.02,w-.02,.015,c.D);K.prof([[-.02,y0-.06],[x0+.1,y0-.06],[x0+.1,y0-.01],[x0+.02,y0+.04],[-.02,y0+.05]],-w+.01,w-.01,c.L,.015,.02);
  for(let i=0;i<=n;i++){const q=lerp(-z,z,i/n);T([[X(y0),y0,q],[X(H),H,q]],i&&i<n?.026:.034);T([[X(y0+.5*(H-y0)),lerp(y0,H,.5),q],[.03,lerp(y0,H,.5),q]],.018);}
  T([[X(H),H,-z],[X(H),H,z]],.034);T([[X(y0+.05),y0+.05,-z],[X(y0+.05),y0+.05,z]],.026);
  for(let i=0;i<n;i++){const a=lerp(-z,z,i/n)+g,b=lerp(-z,z,(i+1)/n)-g,u=y0+.1,v=H-.06;K.plate([[X(u),u,a],[X(u),u,b],[X(v),v,b],[X(v),v,a]],[.012,0,0],'#24414e');K.tube([X(u)+.03,u+.02,(a+b)/2],[X(u+.34)+.035,u+.34,lerp(a,b,.82)],.008,'#1d1e20',6);}
  for(const s of[-1,1])T([[X(H),H,s*z],[.02,H-.02,s*(w-.03)]],.026);}
// 絵からの鼻は、横へ引きのばすとつぶれて見える。幅は1.3倍までにし、余った両わきは、灯りと点検の板の付いた張り出しで埋める
function fsSide(K,a,w,y1,c){if(w-a<.16)return;for(const s of[-1,1]){const z0=s>0?a-.1:-w+.02,z1=s>0?w-.02:-a+.1,m=s*(a+w)/2+s*.02,g=w-a,r=Math.min(.12,g*.3);
    K.prof([[-.02,.1],[.2,.1,.03],[.3,.3,.05],[.3,.72,.06],[.12,y1-.04,.06],[-.02,y1-.02]],z0,z1,c.M,.05,.03);const F=K.sub(p=>[p[0]+.3,p[1],p[2]]);F.lampR(.5,m,r,.05);if(g>.34){F.panel(.32,.36,m-g*.32,m+g*.32,.02,c.D,.008,.01);F.nut(.68,m-g*.3,0,.018,c.D);F.nut(.68,m+g*.3,0,.018,c.D);}
    K.tube([.27,.2,z0+.05],[.27,.2,z1-.05],.022,'#34373a',8);}}
const FSFC=Object.keys(BGP).filter(k=>k.startsWith('fc_'));
for(const k of FSFC){ENX.C['bg_'+k]=(K,w,c)=>{const V=BGP[k],D=V[2],fm=!!BGFM[k],y1=1.22,b=y1-.06,dep=fm?clamp(D[0]*b/D[2],.6,1.3):.95;K.cbox(-.02,.0,-w+.01,.06,y1,w-.01,.02,c.D);const wf=fm?Math.min(w-.02,D[1]*b/D[2]*.5*1.3):w-.02;fsPut(K,k,wf,.06,y1,dep,c);fsSide(K,wf,w,y1,c);fsWin(K,w,y1+.04,c);};CABFS['bg_'+k]='バギー・'+BGP[k][1];CABFIC['bg_'+k]='◗';}

/* ---- 2 ふつうの正面を、バギーへ ---- */
// 正面操縦席の1種類を、幅の半分 w で描いた部品（x＝前・y＝上 0〜2.4・z＝横）
function fsCab(st,w){const P=[];if(ENX.C[st]){ENX.C[st](enKit(P,p=>p),w,enCol());}
  else if(FSW4.includes(st)){let ok=0;try{ok=!!W4F[st];}catch(e){}if(ok)w4Front(P,(u,y,o)=>[o,y,u-w],w*2,st);}
  else if(ENDSC.C[st])endsDraw(endsOps('C',st),P,(a,y,b)=>[-(b-.1)-.1,y,endsA(a,w*2)-w],Math.min(1,w/2)*.4+.6);
  return P;}
// 車体の色で変わる面を見つける：色を2通りで描いて比べ、変わった面だけ「塗れる面」にする
function fsCabK(st,w){const A=withCol('#808080',()=>fsCab(st,w)),B=withCol('#a08060',()=>fsCab(st,w)),lm=c=>c[0]*.3+c[1]*.59+c[2]*.11;
  A.forEach((p,i)=>{const q=B[i];if(p.em)return;p.faces.forEach((f,j)=>{const g=q&&q.faces&&q.faces[j];if(g&&Array.isArray(f.c)&&Array.isArray(g.c)&&Math.abs(f.c[0]-g.c[0])+Math.abs(f.c[1]-g.c[1])+Math.abs(f.c[2]-g.c[2])>6)f.c=[1,1,clamp(lm(f.c)/128,.2,1.6)*100];});});return A;}
// 貼る面の真ん中が原点。q＝籠につなぐ点（バギーに付けたときだけ）：[付け根x, 付け根の下y, 腰y, 半幅, 籠の屋根x, 屋根y, 屋根の半幅, 先の下y, 先の腰y, 先の半幅, 1＝籠に屋根がある]
const fsDraw=st=>({B,K,a,b,h,q,P})=>{const s=b/2.4,A=fsCabK(st,a/2/s);let d=.01;for(const p of A)for(const f of p.faces)for(const v of f.v)d=Math.max(d,v[0]);const kx=(h-.02)/d;
  for(const p of A)P.push(Object.assign({},p,{faces:p.faces.map(f=>{const m=v=>[v[0]*kx,v[1]*s-b/2,v[2]*s];return Object.assign({},f,{v:f.v.map(m),fc:m(f.fc),n:norm([f.n[0]/kx,f.n[1]/s,f.n[2]/s])});})}));
  const w=a/2;K.cbox(-.03,-b/2+.02,-w+.02,.0,-b/2+.42*b,w-.02,.01,bgc_(.8));B.t([[-.02,-b/2+.02,-w+.03],[-.02,b/2-.02,-w+.03],[-.02,b/2-.02,w-.03],[-.02,-b/2+.02,w-.03]],.024,null,.04);
  if(q.length<10)return;const [xA,lA,yA,wA,xF,yF,wF,lN,yN,wN,rf]=q;
  for(const e of[1,-1]){const o=e*.012,O=[[xA,lA,e*wA+o],[-.01,-b/2+.03,e*(w-.02)+o],[-.01,yA,e*(w-.02)+o],[xA,yA,e*wA+o]];B.pl(e>0?O:O.slice().reverse(),[0,0,e*.014],bgc_(.96),.16);
    B.t([[xA-.02,yA+.01,e*wA],[-.02,yA+.01,e*(w-.02)]],.024);B.t([[xA-.02,lA,e*wA],[-.02,-b/2+.03,e*(w-.02)]],.02);
    B.t([[xF,yF,e*wF],[-.02,b/2-.02,e*(w-.03)]],.026);B.t([[xF+(xA-xF)*.5,(yF+yA)/2,e*(wF+wA)/2],[-.02,yA+(b/2-yA)*.5,e*(w-.03)]],.018);
    B.t([[-.02,yN,e*wN],[-.02,yN,e*(w-.03)]],.018);B.t([[-.02,lN,e*wN],[-.02,-b/2+.04,e*(w-.05)]],.018);}
  // 屋根：籠の前の管から正面の上のふちまで
  if(rf)K.plate([[xF,yF+.03,-wF],[-.0,b/2+.01,-w+.03],[-.0,b/2+.01,w-.03],[xF,yF+.03,wF]],[0,.012,0],bgc_(1.02));};
const FSCF=[...new Set([...Object.keys(CABFS).filter(k=>k!=='none'&&!k.startsWith('bg_')),...FSW4])];
BKGROUPS.push(FSWG);
for(const st of FSCF){const k='cf_'+st,n=FSWN[st]||CABFS[st],V=[6,n,[1.3,1.3,.5],'f',fsDraw(st),{fc:2}];BGP[k]=V;BGKG[k]=48;BKT['bg_'+k]={g:FSWG,n,def:V[2],dr:0,bg:'f',fc:2,M:D=>bgBlkM(D,V)};BKNOK.add('bg_'+k);}
const fsIs=k=>/^cf_/.test(k||'');
// バギーの車台に合わせた置き方：下は先の底、上は籠の屋根。横は前輪に当たらない幅
function fsFaceB(k){const d=bgDim(),S=bgShape(d),{xA,xn}=d,x=xn-.02,W_=(tireMode()?tirePts():[]).filter(q=>!q.under&&!q.mnt&&q.x*FRONT>(d.xc0+d.xc1)/2),wi=W_.reduce((m,q)=>Math.min(m,q.zc*q.s*(q.s<0?-1:1)>0?Math.abs(q.zc)-q.w/2-.04:m),9),w=clamp(Math.min(d.hb+.02,wi),.36,9),y0=bgLy(d,xn)-.02,y1=S.roofOn?d.top+.02:d.fy+d.T.wA+.5,b=y1-y0,c=(y0+y1)/2,X=v=>v-x,Y=v=>v-c;
  const xr=S.roofOn?S.xF:xA-.3,yr=S.roofOn?d.top:bgWy(d,xA),wr=S.roofOn?S.hr:d.hb;
  return{s:'bg_'+k,o:[x*FRONT+L/2,c-FY,W/2].map(r3),n:[FRONT,0,0],t:[0,0,-1],a:r3(w*2),b:r3(b),h:r3(clamp(b*.42,.3,.8)),f:FRONT<0,q:[X(xA),Y(bgLy(d,xA)),Y(bgWy(d,xA)),bgHf(d,xA),X(xr),Y(yr),wr,Y(bgLy(d,xn)),Y(bgWy(d,xn)),bgHf(d,xn),S.roofOn?1:0].map(r3)};}
{const _f=bgFaceB;bgFaceB=function(k){return fsIs(k)?fsFaceB(k):_f.apply(this,arguments);};}
// 付けたとき、同じ所にある前の守り・牽引機・底の板を外す（中に突き抜けるため。「戻す」で戻る）
{const _s=bgFaceSwap;bgFaceSwap=function(B){let n=_s.apply(this,arguments);if(bgOn()&&B&&fsIs((B.s||'').slice(3))&&bgFcOn(B)){const xn=bgDim().xn,out=CFG.bk.filter(O=>O!==B&&/^bg_(bar|hoop|bull|winch|skid)/.test(O.s)&&(O.o[0]-L/2)*FRONT>xn-.3),ids=new Set(out.map(O=>O.id));if(out.length){CFG.bk=CFG.bk.filter(O=>!out.includes(O));if(Array.isArray(CFG.bs))CFG.bs=CFG.bs.filter(s=>s.id==null||!ids.has(s.id));n+=out.length;}}return n;};}
// 「前後」の一覧で選ぶと、操縦室の無いバギーでは、押すだけで鼻に付く
function fsBuggy(st){if(!bgOn()||items.some(o=>ITEMS[o.t]&&ITEMS[o.t].cockpit))return false;if(!editable()){toast('改造は都市の中でだけできます');return true;}pushHist();if(!Array.isArray(CFG.bk))CFG.bk=[];
  if(st==='none'){const out=CFG.bk.filter(B=>bgFcOf(B)&&bgFcOn(B)),ids=new Set(out.map(B=>B.id));CFG.bk=CFG.bk.filter(B=>!out.includes(B));if(Array.isArray(CFG.bs))CFG.bs=CFG.bs.filter(s=>s.id==null||!ids.has(s.id));}
  else{const B=bgFaceB(st.startsWith('bg_')?st.slice(3):'cf_'+st);CFG.bk.push(B);bkIds();bgFaceSwap(B);}
  changed(true);buildPalette();toast(st==='none'?'バギーの正面を外しました':`バギーの正面を「${CABFS[st]}」にしました`);return true;}
const fsCur=()=>{const B=(CFG.bk||[]).find(B=>bgFcOf(B)&&bgFcOn(B));return B?(fsIs(B.s.slice(3))?B.s.slice(6):B.s):'none';};
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);if(!bgOn()||items.some(o=>ITEMS[o.t]&&ITEMS[o.t].cockpit))return;const cur=fsCur();
  document.querySelectorAll('#pal [data-cabf]').forEach(b=>{b.classList.toggle('on',b.dataset.cabf===cur);b.dataset.keep='1';b.onclick=()=>fsBuggy(b.dataset.cabf);});};}
afterLoad(()=>setTimeout(()=>{if((CFG.bk||[]).some(B=>/^bg_cf_w4/.test(B.s))){BKMC.clear();changed(true);}},0));
