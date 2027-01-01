/* ================= 塗装：カテゴリごとの色・どの部品も同じように塗る（作者の指示 2026-12-20） =================
   1. どの部品も同じように色が着く：広い面は、最初の色（灰色・白・明るい色）でも塗る。部品ごとに明るさをそろえるので、同じ色を選べば同じ色に見える。
      黒い穴・ゴム・細いボルトや線・ガラス・灯りは塗らない。
   2. カテゴリごとに色（3色・模様・材質・汚れ）を覚える。CFG.pcat に入れるので、車両と一緒に保存され、別の車両には引き継がない。
   3. カテゴリごとに全部・家具だけ・家具以外すべて。家具は内部の「🎨 塗装」でも塗れる。
   新しい種類の物を足したら PCAT に足す（設置物は pcatItem が分ける）。 */
const PTN={mid:0.035,dark:0.12,black:0.35,big:0.1,pow:0.4,lo:0.72,hi:1.22};
// 面積から、塗る色を決める。G＝[{a:面積,big:いちばん大きい面,n:面の数,l:明るさ,s:色味あり}]。gum＝ゴムや鉄の部品（色味のある所だけ）
const ptFam=e=>e.s?'c':e.l<0.14?'k':e.l<0.24?'d':'m';
function ptJudge(G){let T=0;const F={};for(const e of G){T+=e.a;const f=ptFam(e),o=F[f]||(F[f]={a:0,n:0});o.a+=e.a;o.n+=e.n;}
  const ok=(e)=>{const f=ptFam(e),o=F[f],sh=o.a/(T||1);if(f==='c')return true;if(f==='m')return sh>=PTN.mid||e.big>=PTN.big;if(f==='d')return sh>=PTN.dark&&o.a/o.n>=0.012||e.big>=PTN.big&&sh>=0.02||e.big>=0.5;return sh>=PTN.black&&o.a/o.n>=0.05;};
  let p=0;for(const e of G){e.ok=ok(e);if(e.ok)p+=e.a;}if(p<T*0.6)for(const e of G)if(ptFam(e)==='d')e.ok=true; // ほとんど黒い小物は、黒い胴も塗る
  let A=0,S=0;for(const e of G){if(e.ok){A+=e.a;S+=e.a*Math.log(Math.max(0.05,e.l));}}return A?Math.exp(S/A):0;}
const ptK=(l,ref)=>clamp(Math.pow(Math.max(0.02,l)/ref,PTN.pow),PTN.lo,PTN.hi);
const ptSat=c=>{const mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]);return mx>0.16&&(mx-mn)/mx>0.17;};
ptTint=function(P,pc){const p0=hx(pc),C=new Map(),G=[];for(const p of P){if(!p||p.em||p.win||p.glass||p.sun||p.nt||!p.faces)continue;for(const f of p.faces){if(!Array.isArray(f.c)||!f.v)continue;const key=f.c[0]*65536+f.c[1]*256+f.c[2];let e=C.get(key);
    if(!e){const c=f.c.map(v=>v/255);C.set(key,e={a:0,n:0,big:0,l:c[0]*0.3+c[1]*0.59+c[2]*0.11,s:ptSat(c)});G.push(e);}const a=ptArea(f.v);e.a+=a;e.n+=f.nw||1/* 角を減らした面は、減らす前の枚数で数える（rSt） */;if(a>e.big)e.big=a;}}
  const ref=ptJudge(G);if(!ref)return;
  for(const p of P){if(!p||p.em||p.win||p.glass||p.sun||p.nt||!p.faces)continue;for(const f of p.faces){if(!Array.isArray(f.c)||!f.v)continue;const e=C.get(f.c[0]*65536+f.c[1]*256+f.c[2]);if(!e||!e.ok)continue;const k=ptK(e.l,ref);f.pk=k;f.c=p0.map(x=>clamp(x*k,0,255));}}};
// 描くときに色を付ける物（脚・腕・履帯・タイヤとその装甲）：初めて塗るときに、描く点の列を1回だけ調べて、塗る面の印と明るさの基準を入れる
function ptGpu(m){m.pr=0;if(m.tri.ib)return;/* 詰めた形は、詰める前に済ませてある（arPack） */try{const n=m.tri.count;if(!n)return;const A=new Float32Array(n*STRIDE);gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.getBufferSubData(gl.ARRAY_BUFFER,0,A);
  const C=new Map(),G=[],K=new Array(n/3);for(let t=0;t<n/3;t++){const o=t*3*STRIDE,kd=A[o+9];if(!(kd>=0&&kd<0.5)||A[o+11]<-0.5)continue;if(m.nc&&m.nc.some(q=>Math.abs(A[o+6]*255-q[0])<1.5&&Math.abs(A[o+7]*255-q[1])<1.5&&Math.abs(A[o+8]*255-q[2])<1.5))continue;const key=(A[o+6]*255|0)*65536+(A[o+7]*255|0)*256+(A[o+8]*255|0);let e=C.get(key);
    if(!e){const c=[A[o+6],A[o+7],A[o+8]];C.set(key,e={a:0,n:0,big:0,l:c[0]*0.3+c[1]*0.59+c[2]*0.11,s:ptSat(c)});G.push(e);}
    const a=ptArea([[A[o],A[o+1],A[o+2]],[A[o+STRIDE],A[o+STRIDE+1],A[o+STRIDE+2]],[A[o+2*STRIDE],A[o+2*STRIDE+1],A[o+2*STRIDE+2]]]);e.a+=a;e.n++;if(a*2>e.big)e.big=a*2;K[t]=e;}
  // 送らなかった面（隠れた面・減らした角）も、前と同じに数える。数えないと、塗る色と明るさの基準が変わる（2026-12-27、大型トラックの車輪で見つけた）
  for(const [key,q] of m.gs||[]){if(m.nc&&m.nc.some(c=>Math.abs((key>>16)-c[0])<2.5&&Math.abs((key>>8&255)-c[1])<2.5&&Math.abs((key&255)-c[2])<2.5))continue;let e=C.get(key);if(!e){const c=[(key>>16)/255,(key>>8&255)/255,(key&255)/255];C.set(key,e={a:0,n:0,big:0,l:c[0]*0.3+c[1]*0.59+c[2]*0.11,s:ptSat(c)});G.push(e);}e.a+=q.a;e.n+=q.n;e.big=Math.max(e.big,q.b);}
  const ref=ptJudge(G);if(!ref)return;let ch=false;for(let t=0;t<K.length;t++){const e=K[t];if(!e)continue;for(let q=0;q<3;q++){const i=(t*3+q)*STRIDE+9,kd=A[i];if(e.ok&&kd<0.1){A[i]=kd>0.05?0.4:0.25;ch=true;}}}
  if(ch)gl.bufferSubData(gl.ARRAY_BUFFER,0,A);m.pr=ref;}catch(e){console.warn(e);m.pr=0;}}

/* ---- カテゴリ ---- */
const PCAT={wall:['外壁・車台','部屋の壁と車台'],bk:['ブロック','貼った大型ブロック'],af:['装甲床・幌','屋根の荷台・荷物も'],ap:['装甲・灯り・装置','壁やブロックに付けた物'],at:['取り付け','パーツ・ハッチ・棚・付属品'],
  gear:['足回り','履帯・脚・タイヤ'],gac:['足回りの装甲','脚・腕の装甲も'],arm:['腕','先端も'],ends:['前後','バンパー・操縦席・後部'],etc:['柵・外の扉','甲板の柵と出入り口'],
  wpn:['武装','砲塔・装備・面の武装'],crane:['クレーン・採掘','掘る腕も'],cargo:['積荷','コンテナなど'],out:['外の設備・階段','屋上の物・見張り台・昇降機'],furn:['家具','車内の家具・設備']};
for(const k in PTGT)if(k!=='face')delete PTGT[k];{const f=PTGT.face;delete PTGT.face;Object.assign(PTGT,PCAT,{face:f});}
const PCATD={wall:['#6a6c48','#4a5a3a','#c08a20'],bk:['#8a7a50','#6a6c48','#c08a20'],af:['#8a7a50','#5a6470','#d8b030'],ap:['#4a5a3a','#6a6c48','#c08a20'],at:['#5a6470','#3a3c3e','#d8b030'],gear:['#3a3c3e','#5a6470','#d8b030'],gac:['#4a5a3a','#6a6c48','#c08a20'],arm:['#c08a20','#3a3c3e','#e0ddd0'],
  ends:['#7a4a2a','#3a3c3e','#d8b030'],etc:['#d8b030','#3a3c3e','#e0ddd0'],wpn:['#4a5a3a','#3a3c3e','#a03020'],crane:['#d8b030','#3a3c3e','#e0ddd0'],cargo:['#2a5a8a','#e0ddd0','#a03020'],out:['#4a7a6a','#5a6470','#d8b030'],furn:['#7a4a2a','#c8b48a','#a03020'],face:['#a03020','#e0ddd0','#d8b030']};
// 設置物をカテゴリに分ける
function pcatItem(it){const d=ITEMS[it.t];if(!d)return null;if(d.tab==='武装'||d.tab==='装備')return'wpn';if(d.tab==='クレーン'||d.tab==='採掘')return'crane';if(d.tab==='積荷')return'cargo';if(d.cockpit)return'furn';if(it.t==='lookout'||d.cat==='屋外'||d.cat==='装備'||d.cat==='支え'||d.cat==='構造')return'out';
  const [w,h]=fp(it);return isRoom(it.lv||0,it.i+(w>>1),it.j+(h>>1))?'furn':'out';}
const pcatBs=s=>isWpnAny(s)?'wpn':catBsT(s).ext[0]==='壁の装甲'?'ap':'at';
// 壁の区切りに、そのカテゴリの物が付いているか
function pcatEdge(k,key,t){const am=t==='ap',A=ARM[k]&&ARM[k].get(key),v=ATT[k]&&ATT[k].get(key),w=SKIN[k]&&(SKIN[k].get(key)||{}).wa;if(am&&A&&A.st!=='sponson')return true;
  if(v&&['top','mid','low'].some(b=>v[b]&&attIsArm(v[b].t)===am))return true;return!!(w&&w.some(b=>b&&b.some(id=>WARM[id]&&warmIsArm(id)===am)));}
function pcatEdgeSet(k,key,t,v){const q=k+'|'+key;if(t==='at'){const o=wpcFor(k,key,false);CFG.wpt=Object.assign({},CFG.wpt||{});CFG.wpt[q]=v?ptKeep(v,o):null;return;}
  if(pcatEdge(k,key,'at')&&!(CFG.wpt&&q in CFG.wpt)){CFG.wpt=Object.assign({},CFG.wpt||{});CFG.wpt[q]=(CFG.wpc||{})[q]||null;}
  CFG.wpc=Object.assign({},CFG.wpc||{});if(v)CFG.wpc[q]=ptKeep(v,CFG.wpc[q]);else delete CFG.wpc[q];}
const pcSet=(o,k,v)=>{if(v)o[k]=ptKeep(v,o[k]);else delete o[k];};
function pcatEdges(t){const R=[];for(let k=0;k<NLV;k++)for(const key of new Set([...(ARM[k]||new Map()).keys(),...(ATT[k]||new Map()).keys(),...(SKIN[k]||new Map()).keys()]))if(pcatEdge(k,key,t))R.push([k,key]);return R;}
function pcatGear(fn){let n=0;const go=P=>P.forEach(p=>{fn(p);n++;});if(gearKind()==='track'){tracksToCustom();if(Array.isArray(CFG.tracks))go(CFG.tracks);}
  if(tireMode()){const c=tireCfg(),P=c.P?c.P.slice():tireStdCells();go(P);CFG.tires={on:true,t:c.t,P,lift:c.lift,hb:c.hb};}
  if(legMode()){const c=legCfg(),P=c.P?c.P.slice():legStdCells();go(P);CFG.legs=Object.assign({on:true},c,{P});}return n;}
function pcatWall(v){let n=0;const pat=paintPat||'solid';for(let k=0;k<NLV;k++){
    if(v)for(let j=-1;j<=W;j++)for(let i=-1;i<=L;i++)for(const d of[0,1]){if(skinWhy(k,i,j,d))continue;const key=i+','+j+','+d,c=Object.assign({},SKIN[k].get(key)||{},{col:v0(v),cols:paintCols.slice(),pat});ptWallSet(c);SKIN[k].set(key,c);n++;}
    else for(const [key,c0] of [...SKIN[k]]){const c=Object.assign({},c0);for(const q of['col','cols','pat','m','d','body','fb'])delete c[q];if(Object.keys(c).length)SKIN[k].set(key,c);else SKIN[k].delete(key);n++;}}
  CFG.lvPaint={};if(v){CFG.col=paintCols[0];CFG.paint={col:paintCols[0],cols:paintCols.slice(),pat,dk:1};}else{CFG.paint=null;CFG.col=CFG_BASE.col;}syncCfgUI();return n;}
const v0=v=>typeof v==='string'?v:v.c[0];
// 1つのカテゴリを全部塗る（v が無ければ元の色）。塗った数を返す
function pcatAll(t,v){let n=0;const its=g=>{for(const it of items)if(pcatItem(it)===g){pcSet(it,'pc',v);n++;}};
  if(t==='wall')return pcatWall(v);
  if(t==='bk'){for(const o of CFG.bk||[]){bkSetPaint(o,v);n++;}return n;}
  if(t==='af'){for(let k=0;k<NLV;k++){const gs=new Set();AFG[k].forEach((g,q)=>{if(AFD[k][q])gs.add(g);});gs.forEach(g=>{const q=k+':'+g;if(v)AFP.set(q,Object.assign({col:paintCols[0],cols:paintCols.slice(),pat:paintPat||'solid'},ptExtra(AFP.get(q))));else AFP.delete(q);n++;});}
    for(const r of CFG.horo||[]){n++;if(!v){delete r.c;delete r.dd;delete r.pp;continue;}r.c=v0(v);if(PB.d>0)r.dd=PB.d;else if(!PB.d)delete r.dd;if(typeof v==='object'&&v.p&&v.p!=='solid')r.pp={c:v.c.slice(),p:v.p};else delete r.pp;}return n;}
  if(t==='ap'||t==='at'){for(const [k,key] of pcatEdges(t)){pcatEdgeSet(k,key,t,v);n++;}for(const s of CFG.bs||[])if(pcatBs(s)===t){pcSet(s,'pc',v);n++;}return n;}
  if(t==='gear')return pcatGear(p=>pcSet(p,'pc',v));
  if(t==='gac'){n=pcatGear(p=>pcSet(p,'ac',v));if(CFG.arms&&Array.isArray(CFG.arms.P))for(const p of CFG.arms.P){pcSet(p,'ac',v);n++;}return n;}
  if(t==='arm'){if(CFG.arms&&Array.isArray(CFG.arms.P))for(const p of CFG.arms.P){pcSet(p,'pc',v);n++;}return n;}
  if(t==='ends'||t==='etc'){const e=CFG.endc=Object.assign({},CFG.endc||{});for(const K of t==='ends'?['N','C','R','B']:['F','D']){e[K]=v?ptKeep(v,e[K]):null;n++;}
    if(t==='ends')for(const it of items)if(it.cpc){const k=v&&isKeep(v)?ptKeep(v,it.cpc):null;if(k)it.cpc=k;else delete it.cpc;}return n;}
  if(t==='wpn'){for(const s of CFG.bs||[])if(isWpnAny(s)){pcSet(s,'pc',v);n++;}ARM.forEach((m,k)=>m.forEach((x,key)=>{if(x.st!=='sponson')return;CFG.wpc=Object.assign({},CFG.wpc||{});pcSet(CFG.wpc,k+'|'+key,v);n++;}));}
  its(t);return n;}
// そのカテゴリの物がいくつあるか（-1＝いつもある）
function pcatCount(t){if(t==='wall'||t==='ends'||t==='etc'||t==='face')return-1;if(t==='bk')return(CFG.bk||[]).length;if(t==='af'){let n=(CFG.horo||[]).length;for(let k=0;k<NLV;k++){const g=new Set();AFG[k].forEach((x,q)=>{if(AFD[k][q])g.add(x);});n+=g.size;}return n;}
  if(t==='ap'||t==='at')return pcatEdges(t).length+(CFG.bs||[]).filter(s=>pcatBs(s)===t).length;if(t==='gear'||t==='gac')return-1;if(t==='arm')return armCfg().P.length;
  return items.filter(o=>pcatItem(o)===t).length+(t==='wpn'?(CFG.bs||[]).filter(isWpnAny).length:0);}
// 今そのカテゴリに付いている塗り（まだ色を選んでいないカテゴリの初めの色にする）
function pcatNow(t){const f=A=>{const o=(A||[]).find(x=>x&&x.pc);return o&&o.pc;};let v=null;try{
  if(t==='wall')v=CFG.paint&&CFG.paint.cols?{c:CFG.paint.cols,p:CFG.paint.pat}:CFG.col;else if(t==='bk'){const o=(CFG.bk||[]).find(x=>x&&x.c);v=o&&(o.pp||o.c);}else if(t==='ends'){const e=CFG.endc||{};v=e.N||e.C||e.R||e.B;}else if(t==='etc'){const e=CFG.endc||{};v=e.F||e.D;}
  else if(t==='gear')v=f(gearKind()==='track'?CFG.tracks:gearKind()==='tire'?(CFG.tires||{}).P:(CFG.legs||{}).P);else if(t==='arm')v=f((CFG.arms||{}).P);else if(t==='ap'||t==='at')v=f((CFG.bs||[]).filter(s=>pcatBs(s)===t));
  else if(t==='af'){const r=(CFG.horo||[]).find(x=>x.c);v=r&&r.c;}else if(PCAT[t])v=f(items.filter(o=>pcatItem(o)===t));}catch(e){}
  if(!v)return null;const c=typeof v==='string'?[v]:v.c;if(!c||!c[0])return null;return{c:[c[0],c[1]||PCATD[t][1],c[2]||PCATD[t][2]],p:v.p||'solid',m:'keep',d:-1};}
const pcatOf=t=>{if(!PB.C)PB.C=JSON.parse(JSON.stringify(CFG.pcat||{}));const s=PB.C[t];if(s&&Array.isArray(s.c))return s;return PB.C[t]=pcatNow(t)||{c:PCATD[t].slice(),p:'solid',m:'keep',d:-1};};
function pcatLoad(){const s=pcatOf(PB.tgt);paintCols=s.c.slice();paintPat=s.p||'solid';PB.m=s.m||'keep';PB.d=s.d==null?-1:s.d;PB.now=PB.tgt;}
/* いくつも選ぶ（作者の指示 2026-12-26「塗装する場所を複数選択できるように」）：PB.ms に選んだカテゴリの名前が入る（null＝1つだけ選ぶ、いつもの形）。
   2つ以上選ぶと、色・模様・材質・汚れは選んだ全部に覚え、「全部塗る」で一度に塗る。1つずつ塗る道具は、カテゴリごとに触り方が違うので、1つだけ選んだときに使う */
const pcatMs=()=>PB.ms&&PB.ms.length>1&&editMode!=='int'?PB.ms:null;
function pcatPick(k){if(!PB.ms||k==='face'){if(PB.ms)PB.ms=null;PB.tgt=k;return;}const i=PB.ms.indexOf(k);if(i<0){PB.ms.push(k);}else if(PB.ms.length>1){PB.ms.splice(i,1);if(PB.tgt===k){PB.tgt=PB.ms[0];pcatSaveOne(PB.tgt);}}}
const pcatSaveOne=k=>{pcatOf(k);PB.C[k]=pcatBrushNow();};
const pcatBrushNow=()=>({c:paintCols.slice(),p:paintPat||'solid',m:PB.m,d:PB.d});
function pcatSave(){for(const k of pcatMs()||[PB.tgt])pcatSaveOne(k);}
// あるカテゴリの色に持ち替えて fn を動かす
function pcatWith(t,fn){const b=pcatBrushNow(),g=PB.tgt;PB.tgt=t;const s=pcatOf(t);paintCols=s.c.slice();paintPat=s.p;PB.m=s.m;PB.d=s.d;try{return fn(ptBrush());}finally{PB.tgt=g;paintCols=b.c;paintPat=b.p;PB.m=b.m;PB.d=b.d;}}
{const _v=vehUiReset;vehUiReset=function(){PB.ms=null;PB.C=null;PB.now=null;PB.erase=false;return _v.apply(this,arguments);};}
// まとめて塗る。how：'one'＝いまのカテゴリ、'own'＝全部のカテゴリをそれぞれの色で、'nofurn'＝家具以外すべて、'furn'＝家具だけ（今の色で）
function pcatDo(how){if(!editable()){toast('改造は都市の中でだけできます');return;}const all=Object.keys(PCAT),er=PB.erase,v=ptBrush(),b=pcatBrushNow();pushHist();let n=0;
  if(how==='own'){for(const t of all)if(pcatCount(t))n+=pcatWith(t,x=>pcatAll(t,x));}
  else for(const t of how==='one'?pcatMs()||[PB.tgt]:how==='furn'?['furn']:all.filter(t=>t!=='furn')){n+=t==='cab'?pcatCab(v):pcatAll(t,v);if(!er){pcatOf(t);PB.C[t]=JSON.parse(JSON.stringify(b));}}
  if(!n){history.pop();toast(how==='furn'?'家具がありません':pcatMs()?'選んだ場所に、塗る物がありません':`「${PCAT[PB.tgt][0]}」の物がありません`);return;}
  CFG.pcat=JSON.parse(JSON.stringify(PB.C||{}));changed(true);buildPalette();
  const w=how==='own'?'全部のカテゴリ':how==='nofurn'?'家具以外すべて':how==='furn'?'家具':pcatMs()?`選んだ${pcatMs().length}か所`:`「${PCAT[PB.tgt][0]}」の全部`;toast(`${w}を${how==='own'?'それぞれの色で塗りました':er?'元の色に戻しました':'塗りました'}`);}
ptWhole=()=>pcatDo('nofurn');
let pcatCab=()=>0;  // 操縦席を塗る（中身は cab-ui.js）

/* ---- 柵・外の扉：組み立てのあとに塗る ---- */
{const _b=buildVehicle0;buildVehicle0=function(){const r=_b.apply(this,arguments);const e=CFG.endc||{};if(VS&&(e.F||e.D))try{
    const own=P=>{for(const p of P)if(p&&p.faces)p.faces=p.faces.map(f=>Object.assign({},f));return P;};
    if(e.F){const go=x=>{if(!Array.isArray(x))return;const P=x.filter(p=>p&&p.rail&&p.faces);if(P.length)paintApply(own(P),e.F);};go(VS.base);for(const l of VS.lv||[])for(const k in l)go(l[k]);}
    if(e.D)for(const P of VS.dpan||[]){const m=/(\d+)[|:](-?\d+,-?\d+,[01])/.exec(P.key),k=lvOfKey(P.key),key=m?m[2]:(String(P.key).match(/-?\d+,-?\d+,[01](?=$|\D)/)||[])[0];if(key==null||!isRoomEdgeKey(k,key))continue;paintApply(own(P.parts||[]),e.D);}
  }catch(x){console.warn(x);}return r;};}

/* ---- 1つずつ塗る道具：いまのカテゴリの物だけに効く ---- */
{const _p=PTAB;PTAB=function(){return editMode==='int'?palTab.int==='塗装':_p();};}
{const _t=ptTool;ptTool=function(){const t=PB.tgt;return pcatMs()?'select':editMode==='int'?'itemPaint':t==='at'?'apPaint':t==='gac'?'gearPaint':t==='etc'?'select':['wpn','crane','cargo','out','furn'].includes(t)?'itemPaint':_t();};}
{const _s=ptSync;ptSync=function(){if(PTAB()){/* 室内で塗ったあと外へ戻ったら、外で最後に選んでいた所にする */if(editMode==='ext'){if(PB.em==='int'){PB.tgt=PB.ex||'wall';queueMicrotask(()=>{if(PTAB()&&/Paint$/.test(tool)&&tool!==ptTool())pickTool(ptTool());});}PB.ex=PB.tgt;}PB.em=editMode;}if(editMode==='int'&&PTAB())PB.tgt='furn';else if(PB.ms&&!PB.ms.includes(PB.tgt))PB.tgt=PB.ms[0];if(!PTGT[PB.tgt])PB.tgt='wall';if(PB.now!==PB.tgt||!PB.C)pcatLoad();if(pcatMs()){if(PB.trk){PB.trk=false;leaveTrackView();}EPC=ptBrush();return;}if(PB.tgt==='gear')GPT='pc';if(PB.tgt==='gac')GPT='ac';
  if(editMode==='int'){EPC=ptBrush();return;}const g=PB.tgt;if(g==='gac')PB.tgt='gear';try{return _s.apply(this,arguments);}finally{PB.tgt=g;}};}
let PCTAP=null;   // タップで塗っている間、ほかのカテゴリの物を素通りする
{const _p=pickItemRay;pickItemRay=function(){if(!PCTAP)return _p.apply(this,arguments);const all=items;items=all.filter(o=>pcatItem(o)===PCTAP);try{return _p.apply(this,arguments);}finally{items=all;}};}
{const _w=wpnPaintHit;wpnPaintHit=function(){return PCTAP&&PCTAP!=='wpn'?null:_w.apply(this,arguments);};}
{const _t=tap;tap=function(x,y,ty){if(tool!=='itemPaint'||!PTAB())return _t.apply(this,arguments);PCTAP=editMode==='int'?'furn':PB.tgt;try{ptSync();
    if(editMode!=='int')return _t.apply(this,arguments);
    if(!editable()){toast('改造は都市の中でだけできます');return;}const o=pickItemRay(x,y);if(!o){toast('塗りたい家具をタップしてください');return;}pushHist();pcSet(o,'pc',EPC);const m=SNP.mirI?itMate(o):null;if(m)pcSet(m,'pc',EPC);CFG.pcat=JSON.parse(JSON.stringify(PB.C||{}));changed(true);toast(`「${ITEMS[o.t].name}」${m?'（左右とも）':''}を${EPC?'塗りました':'元の色に戻しました'}`);
  }finally{PCTAP=null;}};}
{const _t=edgeTargets;edgeTargets=function(e){const E=EDGET[tool];if(!(E&&E.layer==='apaint'&&PTAB()))return _t.apply(this,arguments);const k=e.k!=null?e.k:curLv,ok=pcatEdge(k,e.i+','+e.j+','+e.d,PB.tgt);return{ok,why:ok?'':`そこには「${PCAT[PB.tgt]?PCAT[PB.tgt][0]:''}」の物がありません`,segs:[[e.i,e.j,e.d]]};};}
{const _a=edgeApply;edgeApply=function(e){const E=EDGET[tool];if(!(E&&E.layer==='apaint'&&PTAB()&&(PB.tgt==='ap'||PB.tgt==='at')))return _a.apply(this,arguments);if(!e||!epaint)return;const key=e.i+','+e.j+','+e.d,k=e.k!=null?e.k:curLv,dk=k+'|'+key;if(epaint.done.has(dk))return;epaint.done.add(dk);if(!pcatEdge(k,key,PB.tgt))return;pcatEdgeSet(k,key,PB.tgt,APC);epaint.changed=true;};}
{const _b=bsTap;bsTap=function(){const E=EDGET[tool];if(!(E&&E.layer==='apaint'&&PTAB()))return _b.apply(this,arguments);const all=BSW;BSW=all.filter(w=>CFG.bs[w.q]&&pcatBs(CFG.bs[w.q])===PB.tgt);const B=BSW;try{return _b.apply(this,arguments);}finally{if(BSW===B)BSW=all;}};}

/* ---- 塗装の画面 ---- */
{const st=document.createElement('style');st.textContent='.it[data-ptgt]{position:relative;min-width:82px!important}.ptck{position:absolute;top:2px;right:4px;font-style:normal;font-size:14px;font-weight:700;line-height:1}';document.head.appendChild(st);}
const pcSw=c=>`<div class="sw" style="width:40px;background:linear-gradient(90deg,${c[0]} 0 50%,${c[1]} 50% 80%,${c[2]} 80%)"></div>`;
EXTTABS['塗装']=()=>{ptSync();const t=PB.tgt,I=editMode==='int',B=(attr,v,on,n,sm,ic,st)=>`<button class="it${on?' on':''}" data-${attr}="${v}"${st?` style="${st}"`:''}>${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,em=x=>`<div style="font-size:15px;line-height:18px;margin-bottom:2px">${x}</div>`;
  const M=pcatMs(),cur=pcSw(paintCols),nm=(PTGT[t]||[''])[0];let h='';
  if(!I)h+=SEP('① 何を塗る')+B('ptms',1,!!PB.ms,'いくつも選ぶ',PB.ms?PB.ms.length+'か所を選択中':'まとめて同じ色に','<svg viewBox="0 0 36 24" style="width:36px;height:24px;display:block;margin:0 auto 2px" aria-hidden="true"><path d="M2 3h20v13H2z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9h22v13H12z" fill="currentColor"/></svg>')+Object.entries(PTGT).map(([k,[n,sm]])=>{const c=pcatCount(k);const on=PB.ms?PB.ms.includes(k):t===k;return B('ptgt',k,on,n,c===0?'まだない':c>0?c+'個':sm,(PB.ms&&on?'<i class="ptck" aria-hidden="true">✓</i>':'')+pcSw(k===t?paintCols:pcatOf(k).c),c===0?'opacity:.55':'');}).join('');
  h+=SEP((I?'① ':'② ')+'色')+['主色','副色','差し色'].map((n,q)=>B('pslot',q,paintSlot===q,n,paintSlot===q?'選択中':'タップ',`<div class="sw" style="background:${paintCols[q]};width:26px"></div>`,'min-width:46px')).join('');
  h+=`<div class="it" style="display:grid;grid-template-columns:repeat(15,20px);grid-auto-rows:20px;gap:2px;padding:4px;cursor:default;width:auto;max-width:none;min-width:0">`+PCOLS.map(([c,n])=>`<button data-pcol="${c}" title="${n}" style="width:20px;height:20px;min-width:0;min-height:0;padding:0;border-radius:4px;background:${c};border:${paintCols[paintSlot]===c?'2px solid #ffd36a':'1px solid rgba(0,0,0,.45)'}"></button>`).join('')+`</div>`;
  h+=`<label class="it" style="min-width:46px"><input type="color" id="pColIn" value="${paintCols[paintSlot]}" style="width:30px;height:20px;border:0;padding:0;background:none">ほか</label>`;h+=pcuShelf();
  const T=(n,sm)=>`<button class="it${tool===ptTool()&&tool!=='select'?' on':''}" data-ptdo="1">${em('🖌')}${n}<small>${sm}</small></button>`,ER=B('perase',1,PB.erase,'元の色',PB.erase?'戻す道具を使用中':'塗りを消す','<div class="sw" style="background:linear-gradient(135deg,#6a6c48 50%,#c89a2a 50%)"></div>');
  h+=SEP((I?'② ':'③ ')+'塗る');const vb=PB.erase?'元に戻す':'塗る';
  if(M)h+=B('pcdo','one',false,`選んだ${M.length}か所を${vb}`,M.map(k=>PTGT[k][0].split('・')[0]).join('・'),PB.erase?em('↺'):cur,'min-width:132px;max-width:190px');
  else if(t!=='face')h+=B('pcdo','one',false,`${nm}を全部${vb}`,I?'全部の階':'このカテゴリの全部',PB.erase?em('↺'):cur);
  if(M);else if(t==='wall')h+=boxBtn()+T(PB.erase?'なぞって戻す':'なぞって塗る','外壁・車台の側面')+`<button class="it" id="bPaintLv">${cur}${LVNAME(curLv)}だけ<small>この階・装甲床も</small></button>`;
  else if(t==='face')h+=T(PB.erase?'面を元に戻す':'面を塗る','ブロックの面・外壁の段をタップ');
  else if(t==='ap'||t==='at')h+=boxBtn()+T('1つずつ'+vb,'壁はなぞる・ほかはタップ');
  else if(t==='gear'||t==='gac')h+=T('1つずつ'+vb,'タップ・囲む');
  else if(t==='arm')h+=T('1つずつ'+vb,'タップ・囲む')+B('agpt','pc',AGPT==='pc','本体を塗る','1つずつのとき')+B('agpt','ac',AGPT==='ac','装甲を塗る','1つずつのとき');
  else if(t==='ends')h+=B('epaint','N',false,'バンパー','前')+B('epaint','C',false,'前面','全部の操縦室')+B('epaint','R',false,'後部','後ろ')+T('操縦席を1つ','タップした操縦室');
  else if(t==='af')h+=T(PB.erase?'装甲床を元に':'装甲床を塗る','ドラッグで囲む')+`<button class="it${tool==='horoPaint'||tool==='horoReset'?' on':''}" data-phoro="1">${em('⛺')}${PB.erase?'幌・荷台を元に':'幌・荷台を塗る'}<small>ドラッグで囲む</small></button>`;
  else if(t!=='etc')h+=T('1つずつ'+vb,I?'家具をタップ':'タップした物');
  h+=ER;
  h+=SEP('まとめて塗る')+(I?'':B('pcdo','own',false,'カテゴリごとの色で全部','①に出ている色で一度に',em('🎨')))+(I?'':B('pcdo','nofurn',false,`家具以外すべて${PB.erase?'元に戻す':''}`,PB.erase?'元の色に':'いまの色1つで',PB.erase?em('🚚'):cur)+B('pcdo','furn',false,`家具だけ全部${PB.erase?'元に戻す':''}`,PB.erase?'元の色に':'いまの色で',PB.erase?em('🛏'):cur));
  h+=SEP('配色')+SCHEMES.map(([n,a,b,c],q)=>B('psch',q,false,n,'',pcSw([a,b,c]),'min-width:58px')).join('');
  if(M||t!=='furn'){h+=SEP('模様')+Object.entries(PATTERNS).map(([p,n])=>B('ppat',p,(paintPat||'solid')===p,n,'',`<div class="sw" style="width:38px;${patCss(p)}"></div>`,'min-width:62px')).join('');
    h+=SEP('材質')+B('pmat','keep',PB.m==='keep','今のまま','質感を変えない','<div style="font-size:18px;line-height:24px">🔒</div>')+Object.entries(MATS).map(([m,n])=>{const ic=ptIcon(m);return B('pmat',m,PB.m===m,n,MATNEW.has(m)?'新しい':'',ic?`<img src="${ic}">`:'');}).join('');}
  h+=SEP('汚れ')+B('pdirt',-1,PB.d<0,'今のまま','','<div style="font-size:16px;line-height:20px">🔒</div>','min-width:54px')+DIRTN.map((n,q)=>B('pdirt',q,PB.d===q,n,'',`<div class="sw" style="width:34px;${DIRTCSS[q]}"></div>`,'min-width:54px')).join('');
  const note=M?'1つずつ塗るときは、「いくつも選ぶ」をもう一度押して、場所を1つにします。家具は主色と汚れだけ塗れます。':t==='furn'?'家具は主色と汚れだけ塗れます。':t==='gear'||t==='gac'||t==='arm'?'材質は、腕の武装の先だけに付きます。':t==='af'?'幌には材質は付きません。':t==='etc'?'柵と外の扉は、全部まとめて塗ります。':'';
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:300px">${I?'':'色はカテゴリごとに覚え、車両と一緒に保存されます。'}${note}黒い穴・ゴム・履板・ガラス・灯りは塗りません。</div>`;};
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);if(!PTAB())return;const pal=document.getElementById('pal');if(!pal)return;
  pal.querySelectorAll('[data-ptgt]').forEach(b=>b.onclick=()=>{pcatPick(b.dataset.ptgt);ptSync();pickTool(ptTool());buildPalette();});
  pal.querySelectorAll('[data-ptms]').forEach(b=>b.onclick=()=>{PB.ms=PB.ms?null:[PB.tgt==='face'?'wall':PB.tgt];if(PB.ms)PB.tgt=PB.ms[0];ptSync();pickTool(ptTool());buildPalette();});
  pal.querySelectorAll('[data-pcdo]').forEach(b=>b.onclick=()=>pcatDo(b.dataset.pcdo));
  // 色・模様・材質・汚れを変えたら、いまのカテゴリの色として覚える
  for(const q of['pcol','psch','ppat','pmat','pdirt'])pal.querySelectorAll(`[data-${q}]`).forEach(b=>{const f=b.onclick;if(f)b.onclick=e=>{f.call(b,e);pcatSave();buildPalette();};});
  {const ci=document.getElementById('pColIn');if(ci&&ci.onchange){const f=ci.onchange;ci.onchange=e=>{f.call(ci,e);pcatSave();buildPalette();};}}};}
// 内部の工房にも「🎨 塗装」（家具だけ）
if(!TABS.int.includes('塗装'))TABS.int.splice(TABS.int.indexOf('型'),0,'塗装');
{const G=PGROUPS.int;if(!G.some(g=>g[0]==='🎨 塗装'))G.splice(G.findIndex(g=>g[1].includes('型')),0,['🎨 塗装',['塗装']]);}
{const _s=switchTab;switchTab=function(n){const r=_s.apply(this,arguments);if(n==='塗装'&&editMode==='ext'&&pcatMs()&&tool!=='select'){pickTool('select');buildPalette();}if(n==='塗装'&&editMode==='int'){ptSync();if(tool!=='itemPaint')pickTool('itemPaint');buildPalette();}else if(editMode==='int'&&tool==='itemPaint'){pickTool('select');buildPalette();}return r;};}

/* ---- 簡単な形のバンパー・後部も塗れるようにする（前は車体の色のままだった） ---- */
for(const [g,X] of [['N',NOSEX],['R',REARX]])for(const k in X){const f=X[k];if(/endsPost/.test(String(f)))continue;X[k]=function(c){const n0=c.base.length,r=f.apply(this,arguments);endsPost(g,c.base,n0);return r;};}

/* ---- カスタムの色（作者の指示 2026-12-29「カスタムで作った色は全て保存されるようにする。新規に描いたパーツの色は全て、その車両を選んだ時にカスタムの色に保存されているようにする」） ----
   1. 自分で作った色：「ほか」や操縦室の色の四角で作った色を、全部この端末に覚える（crawlerMyColors。新しい順）。車両を替えても、新しい旅を始めても残る。
   2. その車両の部品の色：車両を開いたときに、付いている部品の色を集めて CFG.pcu に入れる。塗り替えても元の色が残り、車両と一緒に保存される。別の車両には引き継がない（cfgClear で消える）。 */
const PCU={K:'crawlerMyColors',L:[],el:null,t:0,rx:/^#[0-9a-f]{6}$/i};
try{const a=JSON.parse(localStorage.getItem(PCU.K)||'[]');if(Array.isArray(a))PCU.L=[...new Set(a.filter(c=>typeof c==='string'&&PCU.rx.test(c)).map(c=>c.toLowerCase()))];}catch(e){}
function pcuMake(c,el){if(!PCU.rx.test(c||''))return;c=c.toLowerCase();const now=Date.now();
  if(el&&PCU.el===el&&now-PCU.t<1500&&PCU.nw)PCU.L=PCU.L.filter(x=>x!==PCU.nw);/* 色の窓をなぞっている途中の色は残さない */
  PCU.nw=PCU.L.includes(c)?null:c;PCU.el=el||null;PCU.t=now;PCU.L=[c,...PCU.L.filter(x=>x!==c)];
  try{localStorage.setItem(PCU.K,JSON.stringify(PCU.L));}catch(e){toast('色を保存できませんでした（端末の保存場所がいっぱいです）');}}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.matches&&t.matches('#pColIn,#afcIn,[data-czin]'))pcuMake(t.value,t);},true);
// 車両のデータに書いてある色（多い順）。カテゴリごとの覚え（pcat）は、塗っていない色も入っているので数えない
function pcuData(){const n=new Map(),w=x=>{if(typeof x==='string'){if(PCU.rx.test(x)){x=x.toLowerCase();n.set(x,(n.get(x)||0)+1);}}else if(x&&typeof x==='object')for(const k in x)if(k!=='pcat'&&k!=='pcu')w(x[k]);};w(items);w(CFG);return[...n].sort((a,b)=>b[1]-a[1]).map(q=>q[0]);}
// 組み立てた部品の面の色（広い順）。同じ色の濃い薄いは1つにまとめる
function pcuFaces(A){const C=new Map();let T=0;const go=(x,d)=>{if(!x||d>7||typeof x!=='object'||ArrayBuffer.isView(x))return;if(Array.isArray(x)){for(const q of x)go(q,d+1);return;}
    if(x.faces){if((x.item==null&&x.bk==null&&x.bsq==null)||x.em||x.glow||x.win||x.glass)return;for(const f of x.faces){if(!Array.isArray(f.c)||!f.v)continue;const k=(Math.round(f.c[0])<<16)|(Math.round(f.c[1])<<8)|Math.round(f.c[2]),a=ptArea(f.v);T+=a;C.set(k,(C.get(k)||0)+a);}return;}
    for(const k in x)go(x[k],d+1);};if(VS)for(const k of['base','lv','rot','bk'])go(VS[k],0);
  const rgb=h=>[h>>16&255,h>>8&255,h&255],out=A.map(c=>rgb(parseInt(c.slice(1),16))),R=[];
  for(const[k,a]of[...C].sort((p,q)=>q[1]-p[1])){if(a<T*.003||R.length>=12)break;const c=rgb(k),l=Math.max(...c)||1;
    if(out.some(o=>{const m=Math.max(...o)||1,r=l/m;return Math.hypot(c[0]-o[0],c[1]-o[1],c[2]-o[2])<40||r>.55&&r<1.5&&Math.hypot(c[0]/l-o[0]/m,c[1]/l-o[1]/m,c[2]/l-o[2]/m)<.07;}))continue;out.push(c);R.push('#'+(k|1<<24).toString(16).slice(1));}
  return R;}
function pcuTake(){try{if(!Array.isArray(CFG.pcu)){const D=pcuData();CFG.pcu=[...new Set(D.concat(pcuFaces(D)))];}
    else{const S=new Set(CFG.pcu),P=new Set(PCOLS.map(q=>q[0].toLowerCase()));for(const c of pcuData())if(!S.has(c)&&!P.has(c)){S.add(c);CFG.pcu.push(c);}}/* あとから付けた部品の色を足す */}catch(e){console.warn(e);}}
{let w=0;const _b=buildVehicle0;buildVehicle0=function(){const r=_b.apply(this,arguments);if(!CFG.pcu&&!w)w=setTimeout(()=>{w=0;if(!CFG.pcu&&VS)pcuTake();},0);return r;};}
{const st=document.createElement('style');st.textContent='.pcu{display:grid;grid-template-columns:repeat(auto-fill,44px);gap:4px;flex:1 0 100%;width:100%;box-sizing:border-box;padding:2px 0}.pcu button{width:44px;height:44px;min-width:0;min-height:0;padding:0;border-radius:6px;border:1px solid rgba(0,0,0,.45)}.pcu button.on{border:3px solid #ffd36a}.pcu i{grid-column:1/-1;font-style:normal;font-size:12px;color:var(--dim);line-height:1.3}';document.head.appendChild(st);}
function pcuShelf(){pcuTake();const M=PCU.L,V=(CFG.pcu||[]).filter(c=>PCU.rx.test(c)&&!M.includes(c.toLowerCase())),cur=String(paintCols[paintSlot]).toLowerCase(),B=c=>`<button data-pcol="${c}" class="${cur===c?'on':''}" aria-label="色 ${c}" style="background:${c}"></button>`;
  return SEP('カスタムの色')+`<div class="pcu"><i>${M.length?'自分で作った色':'「ほか」で作った色は、ここに全部残ります'}</i>${M.map(B).join('')}${V.length?'<i>この車両の部品の色</i>'+V.map(B).join(''):''}</div>`;}
