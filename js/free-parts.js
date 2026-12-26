'use strict';
/* ==== 二輪の部品を、どの車両のどこにでも貼れる部品にする（作者の指示 2026-12-26「二輪車やバギーの部品を特別扱いせず、すべての車両と場所に自由に移動させられるようにして。カテゴリが違うだけで全ては自由に設置できます。」） ====
   前は、骨組みの車台・前フォーク・またがる席がそろった二輪でしか、二輪の部品と小物を使えなかった。
   ここでは、二輪の部品と小物の1つずつを、バスやバギーの部品と同じ「貼る部品」（BKT。CFG.bk に入る）としても使えるようにする。貼ったあとの選ぶ・動かす・回す・大きさ・左右対称・複製・塗る・撤去は、貼る部品の仕組みがそのまま効く。
   ・名前は cw_場所_形。形は、見本の二輪に付けたときの部品そのもの（cyRest）を1度だけ取り出すので、二輪の方の形を直すと、こちらも変わる。CYBD・CYNP・CYOPT・CYAC に足した部品は、自動でここにも並ぶ
   ・二輪に組んである部品（CFG.cypt）は今までどおり、押すとその場所の部品が替わる。二輪でも好きな場所に増やしたいときは、付いている部品を選んで「複製」を押すと、貼る部品としてもう1つ増える（cwDup）
   ・見出しや分類は増やさない（作者の指示「作るときは必ず聞いてからにして」）。分類は、前からある「二輪の部品」「二輪の小物」のまま
   ・貼る向き：CWDR。t＝下の面を付ける、f＝後ろの面を付ける、s＝横の面を付ける
   cycle-tab.js と buggy-parts.js の後、start.js の前に読む（保存した車両の、起動の組み立てで使うため） */
const CWDR={face:'f',fork:'f',exh:'s',whf:'s',a_lguard:'f',a_hguard:'f',a_gaiter:'f',a_fog:'f',a_cases:'t',a_bags:'t'},CWN={...CYSL,whf:'車輪'},CWK={},CWPM=new Map(),CWG=['二輪の部品','二輪の小物'];
let CWSEL='tank';
// 見本の二輪に、場所 a の形 v を付けて取り出す（車両の座標。col＝車体の色）
function cwRaw(a,v,col){const [s,op]=v.split('.'),mod={};if(a==='whf'){const R=YBR,w=.2;let P=null;withCol(col,()=>{P=s==='std'?op?cyWheelP(op,'military',R,w):[...cyHubS(cySymm(tireParts('military',R,w)),w/2),...(cyDiscs([],R,w/2)||[])]:ybWheelP((CYBD[s]||CYNP[s]).wh,R,w);});return P;}
  if(a.startsWith('a_'))mod.cyac=[a.slice(2)];else if(a==='frame'){if(s!=='std')mod.cybd=s;}else{if(s!=='std')mod.cypt={[a]:s};if(op){const o={tank:'cytk',seat:'cyst',exh:'cyex',face:'cyfr'}[a];if(o)mod[o]=op;if(a==='eng')mod.engines=[{t:op,i:1,j:0,r:0}];}}
  return withCol(col,()=>cyStdParts(mod))[a]||[];}
// 0〜1の割合の面にする。車体の色で塗られる所は、2色で描いて比べて見つける
function cwMesh(k){let m=CWPM.get(k);if(m)return m;const {a,v,o}=CWK[k],A=cwRaw(a,v,'#808080'),B=cwRaw(a,v,'#a08060'),Q=o==='t'?p=>[p[0],-p[2],p[1]]:o==='f'?p=>[-p[2],p[1],p[0]]:p=>[p[0],p[1],p[2]],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const p of A)for(const f of p.faces)for(const w of f.v){const q=Q(w);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]);hi[i]=Math.max(hi[i],q[i]);}}
  if(!A.length||!isFinite(lo[0]))return{F:[],d:[.3,.3,.3]};const d=lo.map((l,i)=>Math.max(.02,hi[i]-l)),U=p=>Q(p).map((c,i)=>(c-lo[i])/d[i]),F=[];
  A.forEach((p,pi)=>{const pb=B[pi];p.faces.forEach((f,j)=>{const e=pb&&pb.faces[j],g={q:f.v.map(U),r:U(f.fc.map((c,i)=>c-f.n[i]*.02)),pi};if(!p.em&&!f.em&&e&&Array.isArray(f.c)&&Math.abs(f.c[0]-e.c[0])+Math.abs(f.c[1]-e.c[1])+Math.abs(f.c[2]-e.c[2])>5)g.k=clamp((f.c[0]*.3+f.c[1]*.59+f.c[2]*.11)/124,.15,1.7);else{g.c=f.c;g.fx=1;if(p.em||f.em)g.ek=1;}if(p.sm)g.sm=1;F.push(g);});});
  // 車体の色の面がない部品（車輪・鉄の管・革のかばん など）は、いちばん広い色の面を塗れるようにする
  m={F,d:d.map(r3),dom:null};if(!F.some(f=>f.k)){const S=new Map(),rb=new Set(cyRub().map(c=>c.join()));for(const p of A)if(!p.em)for(const f of p.faces){if(f.em||!Array.isArray(f.c))continue;const c=f.c.join();if(rb.has(c))continue;let s=[0,0,0];for(let i=1;i+1<f.v.length;i++)s=v3.add(s,v3.cross(v3.sub(f.v[i],f.v[0]),v3.sub(f.v[i+1],f.v[0])));S.set(c,(S.get(c)||0)+Math.hypot(...s));}let b=0;for(const [c,w] of S)if(w>b){b=w;m.dom=c;}if(m.dom)for(const g of F)if(Array.isArray(g.c)&&g.c.join()===m.dom){delete g.c;delete g.fx;g.k=1/.97;}}
  CWPM.set(k,m);return m;}
function cwAdd(a,v,n,ic){const k='cw_'+a+'_'+v.replace('.','-'),g=CWG[a.startsWith('a_')?1:0],o=CWDR[a]||'t';CWK[k]={a,v,o,ic};BKT[k]={g,n,dr:0,bg:o,cw:1,M:()=>cwMesh(k).F,get dc(){const d=cwMesh(k).dom;return d?rgbHex(d.split(',').map(Number)):null;},get def(){return cwMesh(k).d;}};BKNOK.add(k);if(!BKGROUPS.includes(g))BKGROUPS.push(g);}
for(const a in CWN){if(a==='whr')continue;const nb=CYLESS[a]||[],o={tank:'cytk',seat:'cyst',exh:'cyex',whf:'cywh'}[a];
  if(o)for(const [v,t] of Object.entries(CYOPT[o].o))cwAdd(a,v?'std.'+v:'std',t,()=>`<img src="${cyIcon(o,v)}">`);
  else if(a==='face')for(const v of['',...Object.keys(CYFR)])cwAdd(a,v?'std.'+v:'std',v?CYFR[v]:'丸い前照灯',()=>ybImg('face','std.'+v));
  else if(a==='eng')for(const v of cyEngK())cwAdd(a,'std.'+v,ENGINES[v].name+'（飾り）',()=>ybImg('eng','std.'+v));
  else if(a!=='box')cwAdd(a,'std',a==='frame'?'今までの骨格':'今までの形',()=>ybImg(a==='frame'?'g_frame':a,'std'));
  for(const v in CYBD)if(!nb.includes(v))cwAdd(a,v,YBSH[v]+'の'+CWN[a],()=>ybImg(a,v));
  for(const v in CYNP)if(CYNP[v].a.includes(a)||a==='whf'&&CYNP[v].a.includes('whr'))cwAdd(a,v,CYNP[v].n,()=>ybImg(a,v));}
for(const k in CYAC)cwAdd('a_'+k,'x',CYAC[k],()=>/^(gaiter|hguard|lguard|skid|fog|troll)$/.test(k)?ybImg('ac',k):`<img src="${cyIcon('ac',k)}">`);
// 屋根や床に貼るときは、車両の前へ向ける
{const _m=bkMake;bkMake=function(){const B=_m.apply(this,arguments);if(CWK[B.s]&&FRONT<0&&B.n[1]>.7)B.t=B.t.map(v=>-v+0);return B;};}

/* ---- 棚 ---- */
const cwBtns=a=>Object.keys(CWK).filter(k=>a?CWK[k].a===a:CWK[k].a.startsWith('a_')).map(k=>`<button class="it${tool==='blkAdd'&&BKS.s===k?' on':''}" data-keep="1" data-bks="${k}">${CWK[k].ic()}${BKT[k].n}</button>`).join('');
{const _p=EXTTABS['二輪の部品'],_a=EXTTABS['二輪の小物'],N='<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">部品を選んで、車両の壁・屋根・部品の面を押すと、そこに付きます。付けたあとは「選択」で、どこへでも動かせます</div>';
  EXTTABS['二輪の部品']=function(){return cyCan()?_p.apply(this,arguments):N+Object.keys(CWN).filter(a=>a!=='whr').map(a=>cyBtn(`data-cwsel="${a}"`,CWSEL===a,ybMapIc(a),CWN[a],Object.values(CWK).filter(q=>q.a===a).length+'種類')).join('')+SEP(CWN[CWSEL]+'を選ぶ')+cwBtns(CWSEL);};
  EXTTABS['二輪の小物']=function(){return cyCan()?_a.apply(this,arguments):N+cwBtns('');};}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);
  document.querySelectorAll('[data-cwsel]').forEach(b=>b.onclick=()=>{CWSEL=b.dataset.cwsel;buildPalette();cySee('[data-bks^="cw_"]');});if(document.querySelector('img[data-ybi]'))ybFill();};}
/* ---- 複製 ---- 二輪に組んである部品を、貼る部品としてもう1つ増やす。元の部品の横に、同じ向きで置く（js/dup.js から呼ぶ） */
function cwDup(K){const a=K.slice(1),h=cySlotParts(a);if(!h)return'この部品は複製できません';let v='x';
  if(!a.startsWith('a_')){v=cySrc(a);const o={tank:'cytk',seat:'cyst',exh:'cyex'}[a];if(v==='std'){const q=o?cyOpt(o):a==='face'?CFG.cyfr:a==='eng'?(cyEngOn()||{}).t:'';if(q)v+='.'+q;}}
  const s='cw_'+a+'_'+v.replace('.','-');if(!CWK[s])return'この部品は複製できません';
  const b=h.b,o=CWDR[a]||'t',F=FRONT,c=[0,1,2].map(i=>(b[i]+b[i+3])/2),e=[0,1,2].map(i=>Math.max(.03,b[i+3]-b[i])),d=o==='t'?[e[0],e[2],e[1]]:o==='f'?[e[2],e[1],e[0]]:e,z=c[2]+(b[5]-b[2])+.05,P=o==='t'?[c[0],b[1],z]:o==='f'?[F>0?b[0]:b[3],c[1],z]:[c[0],c[1],F>0?b[2]+(b[5]-b[2])+.05:b[5]+(b[5]-b[2])+.05];
  const B={s,a:r3(d[0]),b:r3(d[1]),h:r3(d[2]),o:[P[0]+L/2,P[1]-FY,P[2]+W/2].map(r3),n:o==='t'?[0,1,0]:o==='f'?[F,0,0]:[0,0,F],t:o==='f'?[0,0,-F]:[F,0,0]};
  if(!Array.isArray(CFG.bk))CFG.bk=[];CFG.bk.push(B);const k=CFG.bk.length-1;return Object.assign(()=>{SELB={k,m:null};},{say:'十字で、どこへでも動かせます'});}
// 車輪のタイヤの形は後のファイルにあるので、起動のときに描いた物は、読み終わってから描き直す
afterLoad(()=>setTimeout(()=>{CWPM.clear();if((CFG.bk||[]).some(B=>B&&CWK[B.s])){BKMC.clear();changed(true);}},0));
/* ---- 部屋の中にも置ける ---- 貼る部品は、部屋に入り込んだ所を切り取って描く（箱の部品が壁を抜けて見えないように）。部品まるごとを部屋の中へ動かしたときは、切り取ると消えてしまうので、そのまま描く */
{const _c=bkClipPart;bkClipPart=function(p){const B=p.bk!=null&&CFG.bk[p.bk],T=B&&BKT[B.s];if(T&&T.M&&ROOMBOX.length){const b=fpBox([p]);if(b&&ROOMBOX.some(X=>[0,1,2].every(i=>b[i]>X[i]-.15&&b[i+3]<X[i+3]+.15)))return;}return _c.apply(this,arguments);};}
/* ---- 貼る相手を増やす ---- 二輪の車体（席・タンク・車輪など）と、外に置いてある物の上にも貼れるようにする。前は、車台と壁と屋根の面にしか付かず、二輪にはほとんど付ける所がなかった */
const CWBX=new WeakMap(),cwOver=(x,y,h)=>{const [O,D]=bkRay(x,y);let b=h;const go=P=>{if(!P||!P.length)return;let q=CWBX.get(P);if(!q)CWBX.set(P,q=fpBox(P)||[0,0,0,0,0,0]);if(!rayBox(q,O,D))return;const r=rayHit(P,O,D);if(r&&(!b||r.t<b.t))b=r;};
  for(const o of items)if(surf(o.lv||0,o.i,o.j)!==1)go((ITG.get(o.id)||{}).a);
  if(cyCan())for(const a in CYMS){const q=cySlotParts(a);if(q)go(q.P);}return b;};
// 細い車体や物の上では、0.25mごとの目盛りに寄せると宙に浮くので、押した所にそのまま付ける（真ん中の近くだけ、真ん中にそろえる）
let CWON=false;
afterLoad(()=>{{const _h=bkHit;bkHit=function(x,y){const h=_h.apply(this,arguments),r=cwOver(x,y,h);CWON=!!r&&(r!==h||cyFrame());return r;};}
  {const _m=bkMake;bkMake=function(P,n){const B=_m.apply(this,arguments);if(!CWON||bgOn()&&Math.hypot(B.o[0]-L/2-P[0],B.o[1]+FY-P[1],B.o[2]-W/2-P[2])>.6)return B;const z=Math.abs(P[2])<.06?0:P[2];B.o=[P[0]+L/2,P[1]-FY,z+W/2].map(r3);if(B._0)B._0.o=B.o.slice();return B;};}
  {const _s=bkSurfHit;bkSurfHit=function(x,y){return cwOver(x,y,_s.apply(this,arguments));};}});
