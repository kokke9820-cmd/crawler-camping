'use strict';
/* 車両・部品（起動のあとに足した物：置く前の調整・装甲床・基準点・射撃の試験・破損・面の武装・細かく動かす）
   このゲームの JavaScript は js/ の中の7つのファイルに分かれていて、index.html が決まった順に読み込む（順番を変えると動かなくなる）。 */
/* ---- 置く前の調整（作者の希望 2026-12-16）：家具・設備・外の設置物を選んだら、置く前に「⚙ 調整」の小窓で向き・位置・高さ・倍率・大きさ・角度・見た目を決めておける ---- */
const PRE={ox:0,oy:0,oz:0,sc:1,ry:0,el:0,tier:null};
const preOn=()=>!!(ITEMS[tool]&&editable()&&editMode!=='view'&&!(typeof selActive==='function'&&selActive()));
// 小窓に「置く前の調整」を足す
{const _bp=buildPalette;buildPalette=function(){_bp();if(!preOn())return;const pal=document.getElementById('pal'),aw=adjWinEnsure(),ab=document.getElementById('adjBody'),op=document.getElementById('opts');if(!pal||!ab)return;
  const box=document.createElement('div');box.id='adjPre';box.style.cssText='display:flex;flex-wrap:wrap;gap:4px;align-items:flex-start';box.innerHTML=preHtml();ab.appendChild(box);
  box.querySelectorAll('[data-sx]').forEach(b=>b.onclick=e=>{e.stopPropagation();preClick(b.dataset.sx);});
  if(op&&!op.querySelector('.qa')){const t=document.createElement('button');t.className='it qa'+(ADJ.open?' on':'');t.innerHTML=`⚙ 調整<small>${ADJ.open?'小窓を閉じる':'置く前の調整'}</small>`;t.onclick=e=>{e.stopPropagation();ADJ.open=!ADJ.open;adjSave();buildPalette();};op.appendChild(t);}
  aw.style.display=ADJ.open&&!pal.classList.contains('hidden')?'flex':'none';};}

/* ---- 大型ブロック：置いたらすぐ選ぶ・水平と垂直の2軸で回す（作者の希望 2026-12-16） ---- */
BKS.yr=BKS.yr||0;BKS.xr=BKS.xr||0;
{const _m=bkMake;bkMake=function(P,n){const B=_m(P,n);if(BKS.yr)bkRot2(B,'y',BKS.yr);if(BKS.xr)bkRot2(B,'x',BKS.xr);bk0(B);return B;};}
// 置いたら、すぐそのブロックを選ぶ（⚙ 調整の小窓がそのまま使える）
{const _bt=bkTap;bkTap=function(x,y){const add=tool==='blkAdd',n0=Array.isArray(CFG.bk)?CFG.bk.length:0;_bt(x,y);
  if(add&&Array.isArray(CFG.bk)&&CFG.bk.length>n0){selSet.clear();selRect=null;selbPick(n0);ADJ.open=true;try{adjSave();}catch(e){}showSel();buildPalette();}};}
{const _uc=updateConfirm;updateConfirm=function(){_uc();const el=document.getElementById('bkConf');if(el&&selbB())el.style.display='none';};}

/* ---- 塗装：装甲床・幌（作者の希望 2026-12-16）。色を選んでドラッグで囲む ---- */
const AFC={c:null,pat:'solid'};
const afMix=(h,f)=>{const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,m=v=>Math.round(clamp(f<0?v*(1+f):v+(255-v)*f,0,255));return'#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('');};
PAINT.afReset={name:'装甲床を元の色に',col:'#8a8a70',v:1,floor:1,paintAF:1,afReset:1};
{const _pr=paintRect;paintRect=function(){const p=paint;const P=p&&PAINT[p.tool];
  if(P&&P.paintAF){const k=p.lv,i0=Math.min(p.a[0],p.b[0]),i1=Math.max(p.a[0],p.b[0]),j0=Math.min(p.a[1],p.b[1]),j1=Math.max(p.a[1],p.b[1]);const gs=new Set();
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=j*L+i;if(inB(i,j)&&AFD[k][q])gs.add(AFG[k][q]);}
    if(!gs.size){toast('囲んだ所に装甲床がありません');return false;}
    if(P.afReset){gs.forEach(g=>AFP.delete(k+':'+g));toast(`装甲床 ${gs.size}塊を元の色に戻しました`);return true;}
    const c=AFC.c||paintCols[0],cols=AFC.c?[c,afMix(c,-0.35),afMix(c,0.35)]:paintCols.slice();
    gs.forEach(g=>AFP.set(k+':'+g,Object.assign({col:c,cols,pat:AFC.pat},ptExtra(AFP.get(k+':'+g)))));toast(`装甲床 ${gs.size}塊を塗りました（${PATTERNS[AFC.pat]||'単色'}）`);return true;}
  return _pr();};}
EXTTABS['床・幌の色']=()=>{const sw=c=>`<div class="sw" style="background:${c}"></div>`;
  let h=SEP('装甲床の色')+BODYCOLS.map(([c,n])=>`<button class="it${AFC.c===c?' on':''}" data-afc="${c}" style="min-width:40px">${sw(c)}${n}</button>`).join('')
    +`<button class="it${!AFC.c?' on':''}" data-afc="">${sw(paintCols[0])}車体の色<small>主色・副色・差し色</small></button>`
    +`<label class="it" style="min-width:46px"><input type="color" id="afcIn" value="${AFC.c||paintCols[0]}" style="width:30px;height:20px;border:0;padding:0;background:none">ほか</label>`;
  h+=SEP('装甲床の模様')+Object.entries(PATTERNS).map(([p,n])=>`<button class="it${AFC.pat===p?' on':''}" data-afpat="${p}" style="min-width:58px">${n}</button>`).join('');
  h+=SEP('装甲床を塗る')+`<button class="it${tool==='afPaint'?' on':''}" data-tool="afPaint"><div class="sw" style="background:${AFC.c||paintCols[0]}"></div>装甲床を塗る<small>ドラッグで囲む</small></button>`
    +`<button class="it${tool==='afReset'?' on':''}" data-tool="afReset"><div class="sw" style="background:#8a8a70"></div>元の色に<small>ドラッグで囲む</small></button>`;
  h+=SEP('幌の色')+HOROCOLS.map(([c,n])=>`<button class="it${tool==='horoPaint'&&HOROSEL.c===c?' on':''}" data-horoc="${c}" style="min-width:40px">${sw(c)}${n}</button>`).join('')
    +`<button class="it${tool==='horoPaint'&&!HOROSEL.c?' on':''}" data-horoc="">${sw(paintCols[0])}主色で<small>幌を塗る</small></button>`
    +`<button class="it${tool==='horoReset'?' on':''}" data-tool="horoReset"><div class="sw" style="background:#6e6c4a"></div>幌を元の色に<small>ドラッグで囲む</small></button>`;
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">装甲床は、色と模様を選んでから「装甲床を塗る」で囲むと、つながった塊ごと塗れます。幌は、色を押してから幌をドラッグで囲みます。</div>`;};
TABL['床・幌の色']='装甲床・幌';
{const g=PGROUPS.ext.find(x=>x[0]==='🎨 塗装');if(g&&!g[1].includes('床・幌の色'))g[1].push('床・幌の色');if(!TABS.ext.includes('床・幌の色'))TABS.ext.push('床・幌の色');}
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
  pal.querySelectorAll('[data-afc]').forEach(b=>b.onclick=()=>{AFC.c=b.dataset.afc||null;pickTool('afPaint');buildPalette();toast('装甲床をドラッグで囲むと塗ります');});
  pal.querySelectorAll('[data-afpat]').forEach(b=>b.onclick=()=>{AFC.pat=b.dataset.afpat;pickTool('afPaint');buildPalette();});
  const ci=document.getElementById('afcIn');if(ci)ci.onchange=()=>{AFC.c=ci.value;pickTool('afPaint');buildPalette();};};}
const ceilOn=o=>{const d=ITEMS[o.t];return !!d&&!d.ext&&d.cat!=='屋外'&&!d.cockpit&&o.t!=='stairs'&&!riserOK(o);};
{const _ch=changed;changed=function(q){let n=0;for(const o of items)if(fitCeil(o))n++;const r=_ch(q);if(n&&!q)toast(`天井に当たるので、${n}個の高さ・倍率を天井の下に収まるまで下げました`);return r;};}
{const _pa=preApply;preApply=function(it){_pa(it);fitCeil(it);return it;};}

/* ---- 装甲床の面に「装甲・灯り・装置」を付ける（作者の希望 2026-12-16）。CFG.bs に {af:1,k:階,P:[x,y,z],N:[面の向き],e,lc,hl,sz} ---- */
let AFPARTS=[];
{const _m=afloorMasses;afloorMasses=function(k,out){if(k===0)AFPARTS=[];const n0=out.length;_m(k,out);for(let q=n0;q<out.length;q++){out[q].af=k;AFPARTS.push(out[q]);}};}
{const _f=bsFrame;bsFrame=function(N,B){if(B)return _f(N,B);let U=v3.cross([0,1,0],N);U=Math.hypot(...U)<0.2?[1,0,0]:norm(U);return{U,V:norm(v3.cross(N,U))};};}
{const _b=blocksAll;blocksAll=function(base){_b(base);try{if(!Array.isArray(CFG.bk)||!CFG.bk.length)BSW=[];afsAll();}catch(e){console.warn(e);}};}
/* ---- 外壁・屋根・車台の表面にも、押した所にそのまま付ける（作者の指示 2026-12-18「全てを基準に合わせて置かれるように」）
   データは CFG.bs の {wl:1,P,N,e,...}（P・N は車両の中の位置と面の向き）。外壁の区切り（SKIN の wa・ATT・ARM）に入れていた物も、つかんで動かすとこの形に変わる ---- */
/* 基準点（作者の指示 2026-12-18「基準になる点に設置されるように」）：車両のマス目に合わせて0.25mごとに並ぶ点。
   置くときもドラッグのときも、指の下の面の上で一番近い基準点に止まる（表示は出さない）。面に沿った向き（面の向きとほぼ直角の向き）だけをそろえ、そこから面に当て直す */
const SNST=0.25;
const bkFaceParts=k=>VS_BK.filter(p=>p.bk===k);
const afFaceParts=k=>(typeof AFPARTS!=='undefined'?AFPARTS:[]).filter(p=>p.af===k);
{const _b=blocksAll;blocksAll=function(base){_b(base);try{wlsAll();}catch(e){console.warn(e);}};}
// 装甲床をタップ：ブロックより手前なら装甲床に付ける・外す・灯りの色を変える
{const _t=bsTap;bsTap=function(sx,sy){const E=EDGET[tool],kind=bsKind(E),ek=bsEraseKind(E),rc=E&&E.layer==='att'&&E.recolor;if(!kind&&!ek&&!rc)return null;
  const a=afPick(sx,sy);if(!a)return _t(sx,sy);const b=bkPick(sx,sy);if(b&&b.t<a.t)return _t(sx,sy);const xw=wallPick(sx,sy);if(xw&&xw.t<a.t-0.05)return null;
  const snap=snapshot();let ok=false;
  if(kind){ok=afAddAt(a,E);const sym=BKS&&BKS.mir;if(ok&&sym&&Math.abs(a.P[2])>0.2){const m=afMirrorHit(a);if(m)afAddAt(m,E);}if(ok)toast(`装甲床に「${E.name}」を付けました${sym?'（左右対称）':''}`);}
  else{const near=[],pts=[a.P];if(BKS&&BKS.mir)pts.push([a.P[0],a.P[1],-a.P[2]]);
    for(const w of BSW){const s=CFG.bs[w.q];if(!s)continue;const k2=bsKindC(EDGET[s.e]);if(rc?k2!=='att'||!(ATTS[EDGET[s.e].st]||{}).light:k2!==ek)continue;if(pts.some(p=>Math.hypot(p[0]-w.P[0],p[1]-w.P[1],p[2]-w.P[2])<0.75))near.push(w.q);}
    if(!near.length){toast(rc?'その近くに灯りがありません':'その近くに外せる部品がありません');return true;}
    if(rc){for(const q of near)CFG.bs[q].lc=lampCol;toast(`灯り${near.length}つの色を変えました`);}else{const S=new Set(near);CFG.bs=CFG.bs.filter((s,q)=>!S.has(q));toast(`表面の部品を${near.length}つ外しました`);}ok=true;}
  if(ok){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);}return true;};}

{const _t=bsTap;bsTap=function(sx,sy){const E=EDGET[tool],kind=bsKind(E),ek=bsEraseKind(E),rc=E&&E.layer==='att'&&E.recolor;if(!kind&&!ek&&!rc)return null;
  const w=bodyHit(sx,sy);if(!w)return _t(sx,sy);const a=afPick(sx,sy),b=bkPick(sx,sy);if((a&&a.t<w.t-0.02)||(b&&b.t<w.t-0.02))return _t(sx,sy);
  const snap=snapshot();let ok=false;
  if(kind){ok=wlAddAt(w,E);const sym=BKS&&BKS.mir;if(ok&&sym&&Math.abs(w.P[2])>0.2){const m=wlMirrorHit(w);if(m)wlAddAt(m,E);}if(ok)toast(`「${E.name}」を付けました${sym?'（左右対称）':''}`);}
  else{const near=[],pts=[w.P];if(BKS&&BKS.mir)pts.push([w.P[0],w.P[1],-w.P[2]]);
    for(const q2 of BSW){const s=CFG.bs[q2.q];if(!s)continue;const k2=bsKindC(EDGET[s.e]);if(rc?k2!=='att'||!(ATTS[EDGET[s.e].st]||{}).light:k2!==ek)continue;if(pts.some(p=>Math.hypot(p[0]-q2.P[0],p[1]-q2.P[1],p[2]-q2.P[2])<0.75))near.push(q2.q);}
    if(!near.length){const xw=wallPick(sx,sy);if(xw)return null;toast(rc?'その近くに灯りがありません':'その近くに外せる部品がありません');return true;}
    if(rc){for(const q of near)CFG.bs[q].lc=lampCol;toast(`灯り${near.length}つの色を変えました`);}else{const S=new Set(near);CFG.bs=CFG.bs.filter((s,q)=>!S.has(q));toast(`部品を${near.length}つ外しました`);}ok=true;}
  if(ok){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);}return true;};}

/* ---- 装甲・灯り・装置の塗装（作者の希望 2026-12-16）：壁に付けた物は CFG.wpc{'階|i,j,d':色}、ブロック・装甲床に付けた物は CFG.bs の pc ---- */
let APC='#a03020';
const wpcOf=(k,key)=>CFG.wpc&&CFG.wpc[k+'|'+key];
function warmIsArm(id){const w=WARM[id]||{};return(w.cat||(WARM[w.base]||{}).cat||'arm')==='arm';}
function wcIsArm(c){return c.kind==='wa'?warmIsArm(c.id):c.kind==='att'?attIsArm(c.v.t):true;}
const tintNew=(arr,n0,c)=>{if(c&&arr&&arr.length>n0)paintApply(arr.slice(n0),c);};
{const _a=armorAt;armorAt=function(k,key,v,wf,nw,base,cutNear){const c=wpcOf(k,key),n=[wf.length,nw?nw.length:0,base?base.length:0];_a(k,key,v,wf,nw,base,cutNear);if(c){tintNew(wf,n[0],c);tintNew(nw,n[1],c);tintNew(base,n[2],c);}};}
{const _w=wallShapeAt;wallShapeAt=function(out,k,i,j,dx,dz,g,sk){const wk=ekey(i,j,i+dx,j+dz),n0=out.length;_w(out,k,i,j,dx,dz,g,sk);if(sk&&sk.wa)for(const am of[true,false]){const c=wpcFor(k,wk,am);if(c)paintApply(out.slice(n0).filter(p=>p.wid&&warmIsArm(p.wid)===am),c);}};}
{const _b=bsBuild;bsBuild=function(s,P,N,B){const o=_b(s,P,N,B);if(s.pc)paintApply(o,s.pc);return o;};}
EDGET.apPaint={name:'装甲・灯り・装置を塗る',layer:'apaint',tabs:['屋外'],ext:1};
const apHas=(k,key)=>!!((ARM[k]&&ARM[k].has(key))||(ATT[k]&&ATT[k].has(key))||(SKIN[k]&&(SKIN[k].get(key)||{}).wa&&SKIN[k].get(key).wa.some(b=>b&&b.length)));
{const _t=edgeTargets;edgeTargets=function(e){const E=EDGET[tool];if(E&&E.layer==='apaint'){const k=e.k!=null?e.k:curLv;const ok=apHas(k,e.i+','+e.j+','+e.d);return{ok,why:ok?'':'そこには装甲・灯り・装置がありません',segs:[[e.i,e.j,e.d]]};}return _t(e);};}
{const _ap=edgeApply;edgeApply=function(e){const E=EDGET[tool];if(!(E&&E.layer==='apaint'))return _ap(e);if(!e||!epaint)return;const key=e.i+','+e.j+','+e.d,k=e.k!=null?e.k:curLv,dk=k+'|'+key;if(epaint.done.has(dk))return;epaint.done.add(dk);
  if(!apHas(k,key))return;CFG.wpc=Object.assign({},CFG.wpc||{});if(APC){const nv=ptKeep(APC,CFG.wpc[dk]);if(JSON.stringify(CFG.wpc[dk])!==JSON.stringify(nv)){CFG.wpc[dk]=nv;epaint.changed=true;}}else if(dk in CFG.wpc){delete CFG.wpc[dk];epaint.changed=true;}};}
// ブロック・装甲床に付けた物：タップした所の近く（0.75m）を塗る
{const _t=bsTap;bsTap=function(sx,sy){const E=EDGET[tool];if(!(E&&E.layer==='apaint'))return _t(sx,sy);
  const a=afPick(sx,sy),b=bkPick(sx,sy);const h=a&&(!b||a.t<b.t)?a:b;if(!h)return null;const xw=wallPick(sx,sy);if(xw&&xw.t<h.t-0.05)return null;
  const pts=[h.P];if(BKS&&BKS.mir)pts.push([h.P[0],h.P[1],-h.P[2]]);const near=BSW.filter(w=>CFG.bs[w.q]&&pts.some(p=>Math.hypot(p[0]-w.P[0],p[1]-w.P[1],p[2]-w.P[2])<0.75)).map(w=>w.q);
  if(!near.length){toast('その近くに装甲・灯り・装置がありません');return true;}pushHist();for(const q of near){if(APC)CFG.bs[q].pc=ptKeep(APC,CFG.bs[q].pc);else delete CFG.bs[q].pc;}changed(true);toast(`${near.length}つを${APC?'塗りました':'元の色に戻しました'}`);return true;};}
EXTTABS['装甲の色']=()=>{const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,sw=c=>`<div class="sw" style="background:${c||'linear-gradient(135deg,#6a6c48 50%,#8a8e90 50%)'}"></div>`;
  let h=SEP('色を選ぶ')+GEARCOLS.map(([c,n])=>B('apc',c,APC===c,n,'',sw(c))).join('')+B('apc','',!APC,'元の色','塗装を消す',sw(null));
  h+=SEP('1つずつ')+`<button class="it${tool==='apPaint'?' on':''}" data-tool="apPaint"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🖌</div>塗る<small>壁はなぞる・ブロックと装甲床はタップ</small></button>`;
  h+=SEP('まとめて')+B('apall','all',false,'全部','壁・ブロック・装甲床')+B('apall','wall',false,'壁の物','部屋の外壁・車台の縁')+B('apall','bs',false,'ブロック・装甲床の物','面に付けた物');
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">「装甲・灯り・装置」タブで付けた物を塗ります。色の付いた部分だけ塗り替わり、黒・灰色の金属や灯りの光はそのままです。</div>`;};
TABL['装甲の色']='装甲・灯り・装置';
{const g=PGROUPS.ext.find(x=>x[0]==='🎨 塗装');if(g&&!g[1].includes('装甲の色'))g[1].splice(g[1].indexOf('設置物の色')+1,0,'装甲の色');if(!TABS.ext.includes('装甲の色'))TABS.ext.push('装甲の色');}
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
  pal.querySelectorAll('[data-apc]').forEach(b=>b.onclick=()=>{APC=b.dataset.apc||null;pickTool('apPaint');buildPalette();});
  pal.querySelectorAll('[data-apall]').forEach(b=>b.onclick=()=>apAll(b.dataset.apall));};}

// ハサミの大きさのスライダー（作者の希望 2026-12-16）：動かすとすぐ反映。'pre'＝これから付ける腕、'sel'＝選んだ腕
{let cszHist=false;const lab=(w,v)=>document.querySelectorAll('[data-cszv="'+w+'"]').forEach(e=>e.textContent='×'+(+v).toFixed(2)+'（0.5〜2倍）');
 document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('[data-cszr]');if(t){e.stopPropagation();cszHist=false;}},true);
 document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.cszr)return;const v=clamp(+t.value,0.5,2),w=t.dataset.cszr;lab(w,v);
   if(w==='pre'){ARMSEL.csz=v;return;}
   const S=selgP();if(!S)return;if(!cszHist){pushHist();cszHist=true;}for(const n of[S.k,S.m])if(n>=0)S.P[n].csz=v;selgSave(SELG.kind,S.P);});
 document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.cszr){cszHist=false;if(t.dataset.cszr==='sel')changed(true);toast('ハサミの大きさを ×'+(+t.value).toFixed(2)+' にしました');}});}

// ---- 脚・腕の根元が部屋の中に描かれないよう、部屋のマスを小さな画像にして描くときに切り取る（作者の指示 2026-12-16） ----
let ROOMTEX=null;
{const _l=drawLegs;drawLegs=function(VM){limbClip(VM,true);try{return _l(VM);}finally{limbClip(VM,false);}};}
{const _a=drawArms;drawArms=function(VM){limbClip(VM,true);try{return _a(VM);}finally{limbClip(VM,false);}};}

// ---- 袖だけの装甲（作者の希望 2026-12-16）：ハサミの袖（手首からハサミまでの筒）に合わせて形を作る。x＝袖の長さ方向、r＝筒の半径 ----
const SLVC={b:'#5a5c3c',d:'#3e402c',l:'#6c6e4a',bolt:'#8a8c86',y:'#d8a020',k:'#262624',chr:'#b8bab4',cl:'#8a7a58',st:'#4a3a28',br:'#a08040'};
const SLV={
  sv_ring:{n:'節の輪の殻',sm:'カニの脚の節',f(P,L,r,C){const n=Math.max(3,Math.round(L/(r*0.95))),g=L/n;
    for(let i=0;i<n;i++){const x=i*g;P.push(lgCyl('x',0,0,0,r*1.16,x+g*0.04,x+g*0.8,14,i%2?C.b:C.l));P.push(lgCyl('x',0,0,0,r*1.24,x+g*0.8,x+g*0.94,14,C.d));
      for(const a of[-0.35,0.35])P.push(boxPart(x+g*0.4-r*0.05,r*1.13*Math.cos(a)-r*0.05,r*1.13*Math.sin(a)-r*0.05,x+g*0.4+r*0.05,r*1.13*Math.cos(a)+r*0.07,r*1.13*Math.sin(a)+r*0.05,C.bolt));}}},
  sv_scale:{n:'重ねうろこ板',sm:'先へ重なる板',f(P,L,r,C){const n=Math.max(2,Math.round(L/(r*0.8))),g=L/n,m=8;P.push(lgCyl('x',0,0,0,r*1.06,0,L,m*2,C.d));
    for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=(k+(i%2)*0.5)/m*Math.PI*2,hw=r*Math.tan(Math.PI/m)*1.25;slvPlate(P,i*g,Math.min(L,i*g+g*1.25),r*1.06,r*1.14,r*1.2,r*1.3,a,hw*0.9,hw*1.1,(i+k)%3?C.b:C.l);}}},
  sv_fin:{n:'背びれと横板',sm:'背中に並ぶひれ',f(P,L,r,C){P.push(lgCyl('x',0,0,0,r*1.12,0,L,14,C.b));const n=Math.max(2,Math.round(L/(r*0.7))),g=L/n;
    for(let i=0;i<n;i++){const h=r*(1.75-0.35*i/n);slvPlate(P,i*g+g*0.08,i*g+g*0.92,r*1.08,h,r*1.08,h*0.82,0,r*0.15,r*0.1,i%2?C.l:C.d);
      P.push(boxPart(i*g+g*0.3,h*0.9-r*0.05,-r*0.13,i*g+g*0.42,h*0.9+r*0.05,r*0.13,C.y));}
    for(const sg of[-1,1])slvPlate(P,L*0.04,L*0.96,r*1.1,r*1.3,r*1.1,r*1.36,sg*1.9,r*0.6,r*0.66,C.l);}},
  sv_cage:{n:'格子のガード',sm:'棒と輪の囲い',f(P,L,r,C){P.push(lgCyl('x',0,0,0,r*1.03,0,L,12,C.d));const n=Math.max(2,Math.round(L/(r*1.1)));
    for(let k=0;k<8;k++)slvPlate(P,0,L,r*1.3,r*1.42,r*1.3,r*1.42,k/8*Math.PI*2,r*0.06,r*0.06,C.k);
    for(let i=0;i<=n;i++){const x=i/n*L;slvRing(P,Math.max(0,x-r*0.07),Math.min(L,x+r*0.07),r*1.0,r*1.48,16,i%2?C.y:C.b);}}},
  sv_hex:{n:'六角の筒とナット',sm:'締め付けナット',f(P,L,r,C){P.push(lgCyl('x',0,0,0,r*1.2,0,L,6,C.b));
    for(const [a,b] of[[0,r*0.4],[L-r*0.4,L],[L*0.5-r*0.15,L*0.5+r*0.15]])P.push(lgCyl('x',0,0,0,r*1.4,Math.max(0,a),Math.min(L,b),6,C.d));
    for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.PI/6;for(const x of[r*0.2,L-r*0.2])P.push(boxPart(x-r*0.07,Math.cos(a)*r*1.34-r*0.07,Math.sin(a)*r*1.34-r*0.07,x+r*0.07,Math.cos(a)*r*1.34+r*0.07,Math.sin(a)*r*1.34+r*0.07,C.bolt));}}},
  sv_hyd:{n:'半分の覆いと油圧',sm:'上の覆い＋油圧の筒',f(P,L,r,C){for(let k=0;k<6;k++){const a=Math.PI*(-0.38+0.76*k/5);slvPlate(P,0,L,r*1.06,r*1.24,r*1.06,r*1.24,a,r*0.34,r*0.34,k%2?C.b:C.l);}
    for(const sg of[-1,1]){const z=sg*r*1.15,y=-r*0.55;P.push(lgCyl('x',0,y,z,r*0.2,0,L*0.6,10,C.d));P.push(lgCyl('x',0,y,z,r*0.1,L*0.6,L,8,C.chr));
      P.push(boxPart(0,y-r*0.26,z-r*0.08,r*0.25,y+r*0.26,z+r*0.08,C.k));P.push(boxPart(L-r*0.25,y-r*0.22,z-r*0.08,L,y+r*0.22,z+r*0.08,C.k));}
    P.push(lgCyl('x',0,r*0.2,0,r*0.06,0,L,6,'#c03020'));}},
  sv_cuff:{n:'つば広の手甲',sm:'先が広がる籠手',f(P,L,r,C){const m=10;for(let k=0;k<m;k++){const a=k/m*Math.PI*2,hw=r*Math.tan(Math.PI/m)*1.08;slvPlate(P,0,L*0.82,r*1.08,r*1.2,r*1.3,r*1.44,a,hw,hw*1.25,k%2?C.b:C.l);
      slvPlate(P,L*0.82,L,r*1.3,r*1.5,r*1.55,r*1.74,a,hw*1.25,hw*1.5,C.d);}
    slvRing(P,L*0.3,L*0.38,r*1.12,r*1.3,m,C.y);for(let k=0;k<m;k++){const a=k/m*Math.PI*2+Math.PI/m;P.push(boxPart(L*0.9-r*0.05,Math.cos(a)*r*1.66-r*0.05,Math.sin(a)*r*1.66-r*0.05,L*0.9+r*0.05,Math.cos(a)*r*1.66+r*0.05,Math.sin(a)*r*1.66+r*0.05,C.bolt));}}},
  sv_wrap:{n:'布と革帯の巻き',sm:'砂よけの巻き布',f(P,L,r,C){P.push(lgCyl('x',0,0,0,r*1.14,0,L,14,C.cl));const n=Math.max(2,Math.round(L/(r*0.9)));
    for(let i=0;i<n;i++){const x=(i+0.5)/n*L;P.push(lgCyl('x',0,0,0,r*1.2,x-r*0.1,x+r*0.1,14,C.st));P.push(boxPart(x-r*0.14,r*1.14,-r*0.12,x+r*0.14,r*1.3,r*0.12,C.br));}
    for(let i=0;i<n*2;i++){const x=(i+0.25)/(n*2)*L,a=(i*1.7)%6.28;P.push(boxPart(x-r*0.18,Math.cos(a)*r*1.12-r*0.03,Math.sin(a)*r*1.12-r*0.18,x+r*0.18,Math.cos(a)*r*1.12+r*0.06,Math.sin(a)*r*1.12+r*0.18,'#7a6a4a'));}}},
};
const SLVM={};

// ==== 歩行の試験場（作者の希望 2026-12-16）：自由に車両を作る画面で、手で運転せず「前進・後退・左カーブ・右カーブ」を選ぶと自動で動く。
// 試験場は5種類（平地・細かい起伏・上り坂と下り坂・大きな凸凹・脚を取られる泥地）。広さ160m四方で、端まで行くと反対の端へ戻る
const TC={LEN:160,WID:160,M:14,E:12,loc:null,hb:0,low:false,kind:'flat',mv:null,on:false};
const TCK={flat:'平地',fine:'細かい起伏',slope:'上り坂と下り坂',steep:'急な坂',big:'大きな凸凹',rock:'岩場',sand:'砂地',mud:'泥地'};
const TCM={f:['前進',[1,0]],b:['後退',[-1,0]],l:['左カーブ',[1,-1]],r:['右カーブ',[1,1]],pl:['その場で左',[0,-1]],pr:['その場で右',[0,1]]};
{const _g=groundH;groundH=function(x,z){const h=_g(x,z);if(!TC.loc||!BUILDMODE)return h;const L0=TC.loc,u=x-L0.x0,v=z-L0.z0;
  if(u<-TC.M||v<-TC.M||u>TC.LEN+TC.M||v>TC.WID+TC.M)return h;const d=Math.max(-u,-v,u-TC.LEN,v-TC.WID,0),k=smooth01(1-d/TC.M);
  if(TC.low&&d<TC.M-1)return TC.hb-0.6; // 粗い地形は試験場の下へ下げる（細かい地形で覆う）
  const inn=u>=0&&v>=0&&u<=TC.LEN&&v<=TC.WID?tcH(u,v):0;return h+(TC.hb+inn-h)*k;};}
// 泥地：遅くなり、車体が沈んで脚や履帯が泥に埋まる
const MUDI=SURF.push({name:'泥地',spd:0.35,col:[96,72,50]})-1;
{const _s=surfAt;surfAt=function(x,z){if(TC.loc&&BUILDMODE){const u=x-TC.loc.x0,v=z-TC.loc.z0;if(u>-TC.M&&v>-TC.M&&u<TC.LEN+TC.M&&v<TC.WID+TC.M)return !tcIn(x,z)?0:TC.kind==='mud'?MUDI:TC.kind==='sand'?1:TC.kind==='rock'?2:0;}return _s(x,z);};}
{const _r=rocksNear;rocksNear=function(x,z,rad){const o=_r(x,z,rad);if(!TC.loc||!BUILDMODE)return o;const L0=TC.loc,m=TC.M+6;return o.filter(r=>!(r.x>L0.x0-m&&r.z>L0.z0-m&&r.x<L0.x0+TC.LEN+m&&r.z<L0.z0+TC.WID+m));};}
{const _b=buildTerrainArrays;buildTerrainArrays=function(cx,cz){TC.low=!!TC.loc;try{return _b(cx,cz);}finally{TC.low=false;}};}
// 自動の動き：選んだ動きを続ける（十字キーの代わり）
{const _i=driveInput;driveInput=function(){if(TC.on){if(CITYUI.open)return[0,0];const a=typeof cbDodgeInput==='function'?cbDodgeInput():null;if(a)return a;if(!TC.mv)return[0,0];return TCM[TC.mv][1].slice();}return _i();};}
{const _d=driveStep;driveStep=function(dt,last){_d(dt,last);if(!TC.on||!TC.loc)return;const L0=TC.loc,m=TC.E-3,span=TC.LEN-m*2;
  let u=VEH.x-L0.x0,v=VEH.z-L0.z0,w=false;if(u<m){u+=span;w=true;}else if(u>TC.LEN-m){u-=span;w=true;}if(v<m){v+=span;w=true;}else if(v>TC.WID-m){v-=span;w=true;}
  if(w){VEH.x=L0.x0+u;VEH.z=L0.z0+v;}};}
{const _s=stopDrive;stopDrive=function(){const was=TC.on;TC.on=false;TC.mv=null;tcPanel();const d=document.getElementById('dpad');if(d)d.style.display='';_s();if(was)toast('試験を終えました');};}
if(BUILDMODE){const b=document.getElementById('bCourse');if(b){b.style.display='';b.onclick=()=>{if(TC.on)tcEnd();else tcStart();};}
  setTimeout(()=>{try{tcLoc();TER.dirty=true;}catch(e){}},0);}
/* ==== 火器管制とダメージ（製造面の更新リストの5つ目 2026-12-18。作者が 1A・2C・3C・4C・5は全部 を選択） ====
   1A 自動で撃つ：火器管制席に人がいなくても、席が1つで2門まで、射程の中の相手を武装が自分で狙って撃つ。こちらは「撃つ／止める」と「狙う所」を選ぶ。
   2C 傷み方：車両は前・横・後ろ・上・足回りの5か所ごとに耐久を持つ。貫通すると、その場所にある部品（武装・エンジン・操縦室・火器管制席）がときどき巻き込まれて壊れる。
   3C 装甲：当たった場所の装甲で減らす。傾いた装甲ははじきやすい。武装ごとに貫く力があり、機関銃は厚い装甲で止まり、大砲・レールガンは抜ける。
   4C 試験場（自由に車両を作る画面の🏁 歩行試験）に、車庫・受け渡しフォルダ・見本の車両を相手として出せる。撃ち返すかどうかも選べる。
   5  直し方：試験場は「全部直す」。旅では都市の「🛠 修理」でお金を払う。修理台と整備士がいれば、走っている間に予備部品を使って少しずつ直る。
   傷みは CFG.dmg（{z:{F,S,B,T,G:減った耐久},c:{部品の名前:減った耐久}}）に入るので、別の車両に切り替えると引き継がない。次の「破損の表現」はこの値を見た目に出す。 */
const WSTAT={ // r＝射程m d＝威力 p＝貫く力（mm） f＝1秒に撃つ数 v＝弾の速さm/s s＝ばらつき k＝弾の種類（数字はすべて仮）
  rws:{r:300,d:4,p:20,f:8,v:600,s:0.012,k:'mg'},gatling:{r:350,d:6,p:35,f:12,v:700,s:0.015,k:'mg'},w_ciws:{r:250,d:5,p:25,f:15,v:800,s:0.018,k:'mg'},
  w_twin:{r:450,d:12,p:45,f:4,v:650,s:0.008,k:'ac'},deckgun:{r:500,d:30,p:70,f:0.5,v:500,s:0.006,k:'he'},cannon:{r:650,d:60,p:120,f:0.25,v:600,s:0.004,k:'he'},
  turret2:{r:600,d:45,p:100,f:0.45,v:600,s:0.005,k:'he'},mortar:{r:700,d:50,p:40,f:0.2,v:80,s:0.025,k:'mortar'},missile:{r:900,d:80,p:150,f:0.1,v:110,s:0,k:'missile'},
  w_mpod:{r:700,d:35,p:90,f:0.4,v:130,s:0,k:'missile'},railgun:{r:1000,d:70,p:220,f:0.15,v:2500,s:0.002,k:'rail'},w_lcannon:{r:1100,d:90,p:260,f:0.12,v:2800,s:0.002,k:'rail'},
  w_laser:{r:600,d:10,p:60,f:2,v:0,s:0.003,k:'laser'},sponson:{r:450,d:30,p:70,f:0.4,v:550,s:0.007,k:'he'},
  arm_gatling:{r:350,d:6,p:35,f:12,v:700,s:0.016,k:'mg'},arm_cannon:{r:500,d:40,p:90,f:0.35,v:550,s:0.006,k:'he'},arm_missile:{r:700,d:35,p:90,f:0.4,v:130,s:0,k:'missile'}};
const WKN={mg:'機関銃',ac:'機関砲',he:'砲弾',mortar:'迫撃砲弾',missile:'ミサイル',rail:'レール弾',laser:'レーザー'};
const ZN={F:'前',L:'左',R:'右',B:'後ろ',T:'上',GL:'左の足回り',GR:'右の足回り'},ZK=['F','L','R','B','T','GL','GR'];
const cbSide=(z,fr)=>Math.sign(z)*fr>0?'R':'L'; // 前を向いて右が R（横と足回りは左右に分ける。作者の指示 2026-12-18）
const CB={on:false,opp:null,fire:false,back:true,dodge:true,dg:{side:1,t:0},aim:'auto',shots:[],fx:[],txt:[],log:[],me:null,ver:0,meVer:-1,yaw:{},sky:null,saveT:0,uiT:0,warnT:0,bat0:false};
const cbRnd=(a,b)=>a+Math.random()*(b-a),cbG=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
const cbAng=v=>Math.atan2(-v[2],v[0]),cbWrap=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
const cbNorm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];};
// 車両の中の位置（m）⇔ 世界の位置。S＝{x,y,z,h}
const cbToW=(S,p)=>{const r=rotVec(p,-S.h);return[S.x+r[0],S.y+r[1],S.z+r[2]];};
const cbToL=(S,p)=>rotVec([p[0]-S.x,p[1]-S.y,p[2]-S.z],S.h);
const cbDirL=(S,d)=>rotVec(d,S.h),cbDirW=(S,d)=>rotVec(d,-S.h);
let _cbVehSpeed=null;
// 武装の数字を大きさで変える（大きいほど強いが、撃つ間隔は少し長い）
const cbW=w=>{const s=w.sk-1,t=w.st;return{r:t.r*(1+0.2*s),d:t.d*(1+0.8*s),p:t.p*(1+0.4*s),f:t.f*(1-0.1*Math.min(3,s)),v:t.v,s:t.s,k:t.k};};
// 傷みの状態
const cbD=D=>{D.z=D.z||{};D.c=D.c||{};for(const [o,a,b] of[['S','L','R'],['G','GL','GR']])if(D.z[o]){D.z[a]=(D.z[a]||0)+D.z[o]/2;D.z[b]=(D.z[b]||0)+D.z[o]/2;delete D.z[o];}return D;};
const cbZf0=(V,D,z)=>Math.max(0,1-((D.z||{})[z]||0)/V.zones[z].hp);
// 上の耐久は、前・左・右・後ろの傷みの平均と連動して下がる（作者の指示 2026-12-18）。上に直接当たった傷みと、どちらか大きい方
const cbZf=(V,D,z)=>{const f=cbZf0(V,D,z);if(z!=='T')return f;const a=(cbZf0(V,D,'F')+cbZf0(V,D,'L')+cbZf0(V,D,'R')+cbZf0(V,D,'B'))/4;return Math.min(f,a);};
const cbBroken=(D,c)=>((D.c||{})[c.key]||0)>=c.hp;
const cbWreck=(V,D)=>['F','L','R','B','T'].some(z=>cbZf(V,D,z)<=0);
{const _b=buildVehicle;buildVehicle=function(){CB.ver++;return _b.apply(this,arguments);};}
{_cbVehSpeed=vehSpeed;vehSpeed=function(x){const v=_cbVehSpeed(x);if(!CFG.dmg||CB.building)return v;const V=cbMe();if(!V)return v;return v*cbSpeedMul(V,cbD(CFG.dmg));};}

// ---- 相手の車両：車庫などの記録から一時的に組み立て、描き方を記録しておく（自分の車両は元に戻す） ----
let CBREC=null;
{const _dm=drawMesh;drawMesh=function(m,model,opt){if(CBREC){if(m&&!Object.values(GMdyn).includes(m))CBREC.push({m,M:model?new Float32Array(model):null,o:opt?Object.assign({},opt):null});return;}return _dm(m,model,opt);};}
{const _dr=drawRot;drawRot=function(VM,filter){if(CBREC){for(const e of GM.rot||[]){if(!e.mesh||(filter&&!filter(e)))continue;CBREC.push({rot:e,VM:new Float32Array(VM),cur:e.cur});}return;}return _dr(VM,filter);};}
if(gl){const _bd=gl.bufferData.bind(gl),_di2=gl.drawArraysInstanced.bind(gl);let lastI=null;
  gl.bufferData=function(t,d,u){if(CBREC&&d instanceof Float32Array)lastI=d.slice();return _bd(t,d,u);};
  gl.drawArraysInstanced=function(m,f,c,n){if(CBREC){CBREC.push({link:GM.link,inst:lastI,n,c});return;}return _di2(m,f,c,n);};}
let CB_STEER=1;
// ---- 1コマの動き：相手の動き・撃つ・弾 ----
const cbMeS=()=>({x:VEH.x,y:VEH.y,z:VEH.z,h:VEH.h});
let cbSprV=null;
{const _g=glFrame;glFrame=function(sky){CB.sky=sky;return _g(sky);};}
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(main&&DRIVE.on&&CB.opp&&!CBREC)cbDraw(sky);};}
// 自分の武装の砲塔を相手へ向ける
{const _u=updRot;updRot=function(t){_u(t);if(!CB.opp||!DRIVE.on||CB.building)return;const me=cbMe();if(!me)return;for(const e of VS.rot||[]){const w=me.weaps.find(q=>q.rotId===e.id);if(w&&CB.yaw[w.key]!=null)e.cur=CB.yaw[w.key];}};}
// 当たった所の文字（貫通・はじいた など）
{const _o=drawOverlay;drawOverlay=function(){_o();if(!CB.opp||!DRIVE.on||!CB.txt.length)return;const WM=worldMatrix();ctx.font='700 13px -apple-system,"Hiragino Sans",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const t of CB.txt){const p=t.p,q=[WM[0]*p[0]+WM[4]*p[1]+WM[8]*p[2]+WM[12],WM[1]*p[0]+WM[5]*p[1]+WM[9]*p[2]+WM[13]+(1.3-t.life)*1.5,WM[2]*p[0]+WM[6]*p[1]+WM[10]*p[2]+WM[14]];const s=projPt(q);if(!s)continue;
    ctx.globalAlpha=clamp(t.life/0.4,0,1);ctx.lineWidth=3;ctx.strokeStyle='rgba(20,16,12,0.85)';ctx.strokeText(t.s,s[0],s[1]);ctx.fillStyle=t.c;ctx.fillText(t.s,s[0],s[1]);}ctx.globalAlpha=1;};}
// 動き：試験場の端で反対側へ戻る代わりに、相手がいる間は端で止まる
{const _d=driveStep;driveStep=function(dt,last){const ox=VEH.x,oz=VEH.z;_d(dt,last);
  if(CB.opp&&TC.loc&&(Math.abs(VEH.x-ox)>30||Math.abs(VEH.z-oz)>30)){VEH.x=ox;VEH.z=oz;VEH.v=0;}
  try{cbStep(dt);}catch(e){console.error(e);}try{cbRepairStep(dt);}catch(e){console.error(e);}};}

// ---- 直す（5）：走りながら（修理台と整備士と予備部品）・都市でお金・試験場のボタン ----
RES.spare={name:'予備部品',tier:0,unit:'t',parts:1,col:'#c8a060'};PRICE.spare=60;
const CB_FIXT=['repair','mechbench','workshop','garage'];
let cbFixWarn=0;
/* ==== 破損の表現（製造面の更新リストの6つ目 2026-12-18。作者が 1B・2B・3C・4C を選択） ====
   1B 傷んだ場所ほど焦げ・すす・はげた地金・へこみ。弾が当たった所に穴と焦げの跡（貫通は穴と下へたれる黒い筋、傷めた・止まったは黒いへこみ、はじいたは光る削れ）。
      跡は CFG.dmg.h（[x,y,z,dx,dy,dz,種類,大きさ,場所]。車両の中の位置。24個まで）に残る。描き方（シェーダー）だけで出すので三角形は増えない。
   2B 壊れた部品は黒く焦げて煙を出す。回る武装は砲身を下げて斜めに止まる。壊れた操縦室は窓にひび。
   3C 傷みが半分を超えた場所から煙、4分の3で火、大破で火と黒い煙。ときどき火花・小さな爆発、足回りとエンジンからは油がたれる。部品が壊れた瞬間に爆発（粒は400個まで）。
   4C 運転中と外観では見え、工房では左の「傷み：見る／隠す」で切り替える（端末に覚える：crawlerDmgShow）。車庫の絵には出さない。
   汚れ（塗装の きれい・使い込み・さび）とは別で、その上に重ねる。直すと消え、汚れは残る。 */
var DMG={show:(()=>{try{return localStorage.getItem('crawlerDmgShow')!=='0';}catch(e){return true;}})(),fx:[],t:-1,dt:0,
  H:new Float32Array(192),Z:new Float32Array(7)};
const DMGT={'はじいた':0,'傷めた':1,'貫通':2};
// 直したとき：場所の傷みが減った分だけ、古い跡から消す
{const _f=cbFixAmt;cbFixAmt=function(V,D,hp){const b=Object.assign({},D.z);const r=_f(V,D,hp);if(Array.isArray(D.h)&&D.h.length){
  ZK.forEach((z,zi)=>{const b0=b[z]||0;if(b0<=0.01)return;const ratio=(D.z[z]||0)/b0;const idx=D.h.map((q,n)=>q[8]===zi?n:-1).filter(n=>n>=0);const keep=Math.ceil(idx.length*ratio);
    const del=new Set(idx.slice(0,idx.length-keep));if(del.size)D.h=D.h.filter((q,n)=>!del.has(n));});}return r;};}
// 見えるか
const dmgVis=()=>!THUMBING&&!CBREC&&!CB.building&&(DRIVE.on||DMG.show);
const dmgAny=(V,D)=>!!(V&&D&&(cbHasDmg(D)||(D.h&&D.h.length)));
{const _r=drawRot;drawRot=function(VM,filter){if(!DMG.self||CBREC)return _r(VM,filter);const V=DMG.self.V,D=DMG.self.D;
  for(const e of GM.rot||[]){if(!e.mesh||(filter&&!filter(e)))continue;drawMesh(e.mesh,M4.mul(VM,dmgTilt(e,rotMat(e),V,D)));}};}
// ---- 煙・火・火花・油・小さな爆発（3C） ----
const DFXMAX=400;
const dfx=f=>{if(DMG.fx.length<DFXMAX)DMG.fx.push(f);};
const dmgRate=(r,dt)=>{const x=r*dt;return Math.floor(x)+(Math.random()<x%1?1:0);};
// 自分の車両：描く前に傷みを渡し、描いたあとに煙などを出す
{const _v=drawVehBody;drawVehBody=function(sky,t,main){
  if(!main||CBREC){dmgOff();return _v(sky,t,main);}
  const dt=DMG.t<0?0:clamp(t-DMG.t,0,0.1);DMG.t=t;DMG.dt=(DRIVE.on&&typeof timeScale!=='undefined'&&timeScale<=0)?0:dt;
  const V=CFG.dmg?cbMe():null,D=CFG.dmg?cbD(CFG.dmg):null;
  const on=V&&dmgSet(V,D,vehMatrix());DMG.self=on?{V,D}:null;
  try{_v(sky,t,main);}finally{dmgOff();DMG.self=null;}
  try{if(on)dmgEmit(V,D,cbMeS(),DMG.dt);dmgFxStep(DMG.dt);}catch(e){console.error(e);}
  if(DMG.fx.length&&mode!=='in'){try{cbSprites(worldMatrix(),[],DMG.fx);}catch(e){}}};}
// 都市の「🛠 修理」
{const _r=renderCity;renderCity=function(){const c=CITYUI.city;if(CITYUI.page!=='fix'){_r();if(CITYUI.page==='top'){const m=document.querySelector('#cyBody .cmenu');if(m&&!m.querySelector('[data-cbfix]')){const b=document.createElement('button');b.dataset.cbfix=1;
      const V=cbMe(),D=cbD(CFG.dmg||{}),L_=V?cbLost(V,D):{hp:0};b.innerHTML=`🛠 修理<small>${L_.hp>0.5?'傷み '+Math.round(L_.hp)+'・'+L_.cost+'Cr':'傷みはありません'}</small>`;b.onclick=()=>{CITYUI.page='fix';renderCity();};m.appendChild(b);}}return;}
    const body=document.getElementById('cyBody'),foot=document.getElementById('cyFoot');document.getElementById('cyMoney').innerHTML=`所持金 <b>${Math.floor(CR).toLocaleString()}</b> Cr`;
    const V=cbMe(),D=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}));if(!V){body.innerHTML='車両を調べられませんでした';return;}const Ls=cbLost(V,D);
    body.innerHTML=`<div style="font-size:18px;margin-bottom:8px">🛠 修理</div>${cbBarsHTML(V,D,'自分の車両')}<div class="note" style="margin-top:8px">${Ls.hp>0.5?`直す費用：<b>${Ls.cost} Cr</b>（耐久1につき3Cr、壊れた部品1つにつき40Cr）`:'傷みはありません。'}<br>修理台と整備士がいれば、走っている間に予備部品（交易で買えます）を使って少しずつ直ります。</div>`;
    foot.innerHTML=`<button data-p="top">◀ 戻る</button><button class="go" data-cbpay="1" ${Ls.hp>0.5&&CR>=Ls.cost?'':'disabled'}>全部直す（${Ls.cost} Cr）</button><button data-cbpart="1" ${Ls.hp>0.5&&CR>=3&&CR<Ls.cost?'':'disabled'}>所持金の分だけ直す</button>`;
    foot.querySelector('[data-p="top"]').onclick=()=>{CITYUI.page='top';renderCity();};
    foot.querySelector('[data-cbpay]').onclick=()=>{CR-=Ls.cost;saveCr();CFG.dmg={z:{},c:{}};save();toast(`${c.name}の工房で全部直しました（${Ls.cost} Cr）`);renderCity();};
    foot.querySelector('[data-cbpart]').onclick=()=>{const hp=Math.floor(CR/3);const got=cbFixAmt(V,D,hp);CR-=Math.ceil(got*3);saveCr();save();toast(`耐久を${Math.round(got)}直しました`);renderCity();};};}
// 試験場の小窓に「⚔ 射撃の試験」を足す。試験を終えたら相手を下げる
{const _p=tcPanel;tcPanel=function(){_p();const el=document.getElementById('tcPanel');if(!el||!TC.on){if(!TC.on){CB.on=false;if(CB.opp)cbClear();cbPanel();}return;}
  const b=document.createElement('button');b.textContent=CB.on?'⚔ 射撃の試験を閉じる':'⚔ 射撃の試験';b.style.cssText=`margin:2px;padding:7px 10px;border-radius:7px;border:1px solid #7a6a4a;background:${CB.on?'#e8a23a':'#3a3228'};color:${CB.on?'#201810':'#f0e6d2'};font-size:14px;touch-action:manipulation`;
  b.onclick=()=>{CB.on=!CB.on;if(!CB.on)cbClear();cbPanel();tcPanel();if(CB.on&&!CB.opp)cbPick();};el.appendChild(b);};}
// 塗装の大分類は「塗装」1つだけ（あとから足された小分類も外す）
{const g=PGROUPS.ext.find(x=>x[0]==='🎨 塗装');if(g)g[1]=['塗装'];}
/* ==== 武装を側面・ブロック・装甲床にも置く（製造面の更新リストの10個目 2026-12-18。作者が 1A・2A・3B を選択） ====
   1A：武装タブで武装を選び、側面の壁・ブロック・装甲床をタップすると、その面に付く（屋根・甲板のマスは今までどおり）
   作者の訂正（2026-12-18）：武装は付けた面の向き・傾きに沿って付く（傾斜装甲なら傾いたまま、横の面なら横向き、下の面なら逆さ）。回る軸は面の向き
   3B：撃てる向きは面の外側の半分（180°。上向きの面は全周）。さらに自分の車体・ブロックにさえぎられる向きには撃たない（屋根の武装も同じ）
   データ：CFG.bs の表面の部品と同じ入れ物に e='wpn_<武装>'、sz（1〜3）、a（向き 度。外向きが0）、el（砲身の角度 度）、_0（最初の状態） */
const WPN_PRE='wpn_',WPNID0=-100000;
for(const k of Object.keys(ITEMS)){const d=ITEMS[k];if(d.tab==='武装'&&WSTAT[k]&&k!=='sponson')EDGET[WPN_PRE+k]={name:d.name,layer:'wpn',w:k,tabs:[]};}
let WPNROT=[],WPNINFO=[],SELW=null;
const m4pt=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const m4dir=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2],M[1]*p[0]+M[5]*p[1]+M[9]*p[2],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]];
{const _b=bsBuild;bsBuild=function(s,P,N,B){if(isWpnS(s)){const q=s._q!=null?s._q:CFG.bs.indexOf(s);return wpnBuild(s,P,N,q);}return _b(s,P,N,B);};}
{const _b=buildVehicle;buildVehicle=function(){WPNROT=[];WPNINFO=[];const r=_b.apply(this,arguments);if(VS&&VS.rot&&WPNROT.length)VS.rot.push(...WPNROT);return r;};}
// 壊れたとき傾ける軸も、面に付けた所へ
{const _t=dmgTilt;dmgTilt=function(e,R,V,D){if(e.wq==null||!e.xf||!e.pivot)return _t(e,R,V,D);const p0=e.pivot;e.pivot=m4pt(e.xf,p0);try{return _t(e,R,V,D);}finally{e.pivot=p0;}};}

/* ---- 撃てる向き（3B）：武装の高さで水平に10°ごとに線を出し、30m以内で自分の車体・ブロックに当たる向きは撃たない ---- */
const WBIN=36,cbBin=a=>{let b=Math.floor((a<0?a+Math.PI*2:a)/(Math.PI*2)*WBIN);return((b%WBIN)+WBIN)%WBIN;};
// 柵・手すりは低く軽いので、その上から撃てる（さえぎる物に数えない）
{const _r=railing;railing=function(out,g,y0,st){const n=out.length;const r=_r(out,g,y0,st);for(let q=n;q<out.length;q++)if(out[q])out[q].rail=1;return r;};}
const WLOW=0.6;
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a();const fr=V.front;
  const zoneOf=(x,y,z)=>{if(y<FY-0.1)return'G'+cbSide(z,fr);const nx=Math.abs(x)/V.hl,nz=Math.abs(z)/V.hw;if(Math.max(nx,nz)<0.55)return'T';return nx>=nz?(Math.sign(x)*fr>0?'F':'B'):cbSide(z,fr);};
  for(const w of V.weaps)if(w.key[0]==='i')w.pid=+w.key.slice(1);
  for(const I of WPNINFO){const s=CFG.bs&&CFG.bs[I.q];if(!isWpnS(s))continue;const d=ITEMS[I.k];
    const fh=[I.f[0],0,I.f[2]],fl=Math.hypot(fh[0],fh[2]);
    const c={key:'w'+I.q,name:d.name,kind:'weap',pos:I.pos,hp:Math.round(40*I.sz*I.sz),zone:zoneOf(I.pos[0],I.pos[1],I.pos[2]),st:WSTAT[I.k],sk:I.sz,base:fl>0.2?[fh[0]/fl,0,fh[2]/fl]:[I.N[0],0,I.N[2]].every(v=>Math.abs(v)<0.01)?[fr,0,0]:norm([I.N[0],0,I.N[2]]),
      rotId:I.hasRot?I.id:null,reach:I.reach,arc:Math.PI,nrm:I.N,fwd:I.f,zax:I.Z,pid:I.id,bq:I.q,surf:1};
    V.comps.push(c);V.weaps.push(c);V.maxR=Math.max(V.maxR,c.st.r);}
  try{wpnOcclude(V);}catch(e){console.warn(e);}return V;};}
const wpnParts=(typ,h)=>typ==='bk'?bkFaceParts(h.k):typ==='af'?afFaceParts(h.k):bodyParts();
// 塗装（作者の指示 2026-12-18：すべての種類・すべての場所の武装に塗装を反映）
const isWpnAny=s=>!!s&&(isWpnS(s)||s.e==='sponson');
// 見るで、面に付けた武装の砲塔をつかんでもドラッグできる
{const _s=sgrabStart;sgrabStart=function(x,y){if(mode==='out'&&editMode==='ext'&&!gearView()){const h=wpnBoxHit(x,y);if(h){const it=pickItemRay(x,y),itT=it?PIRT:1e9,bk=bkPickB(x,y),sh=sgRay(x,y);
    if(h.t<=itT+0.02&&(!bk||h.t<=bk.t+0.02)&&(!sh||h.t<=sh.t+0.02||isWpnS(CFG.bs[sh.q]))){sgrab={kind:'bs',q:h.q,mq:bsMate(h.q),snap:snapshot(),moved:false};toast(`「${ITEMS[EDGET[CFG.bs[h.q].e].w].name}」をつかみました。動かしたい所までドラッグします`);return true;}}}
  return _s(x,y);};}
{const _t=tap;tap=function(x,y,type){
  if(mode==='out'&&editMode==='ext'&&!DRIVE.on){
    if(ITEMS[tool]&&WSTAT[tool]&&tool!=='sponson'&&!gearView()){if(wpnPlace(x,y))return;}
    if(tool==='erase'||tool==='select'){const h=wpnRay(x,y);if(h){const it=pickItemRay(x,y),bk=bkPickB(x,y);
        if((!it||h.t<=PIRT+0.02)&&(!bk||h.t<=bk.t+0.02)){if(tool==='erase'){if(!editable()){toast('改造は都市の中でだけできます');return;}wpnErase(h.q);return;}
          SELW={q:h.q};selSet.clear();selRect=null;SELB=null;showSel();return;}}}}
  if(SELW){SELW=null;}return _t(x,y,type);};}
{const _pt=pickTool;pickTool=function(k){if(k!=='select'&&SELW)SELW=null;return _pt(k);};}
{const _sw=switchTab;switchTab=function(n){if(SELW)SELW=null;return _sw(n);};}

/* ---- 選んだ武装の小窓：大きさ・向き・砲身の角度・撃てる向き・外す。項目ごとに「↺ 最初に戻す」 ---- */
const selwS=()=>SELW&&Array.isArray(CFG.bs)&&isWpnS(CFG.bs[SELW.q])?CFG.bs[SELW.q]:null;
{const _a=selActive;selActive=function(){if(selwS()&&mode==='out'&&editMode==='ext')return true;return _a();};}
{const _h=selWinHtml;selWinHtml=function(){const s=selwS();if(!s)return _h();const d=ITEMS[EDGET[s.e].w],Z=s._0||{sz:1,a:0,el:0};
  const WB=(id,ic,n,sm)=>`<button class="it" data-wx="${id}">${ic?`<div style="font-size:15px;line-height:18px;margin-bottom:1px">${ic}</div>`:''}${n}${sm!=null?`<small>${sm}</small>`:''}</button>`;
  const V=cbMe(),w=V&&V.weaps.find(x=>x.key==='w'+SELW.q);let h='';
  h+=`<div class="ahd">面に付けた武装（${d.name}）</div>`;
  h+='<div class="ahd">大きさ</div>'+SV('大きさ',['','小','中','大'][s.sz||1])+[1,2,3].map(v=>`<button class="it${(s.sz||1)===v?' on':''}" data-wx="sz${v}">${['','小','中','大'][v]}<small>${v*d.w}×${v*d.d}</small></button>`).join('')+WB('r0sz','↺','最初に',null);
  h+='<div class="ahd">向き（面の上で回す。0°は車両の前寄り）</div>'+SV('向き',(s.a||0)+'°')+WB('a-90','⤺','左へ','90°')+WB('a-15','↶','左へ','15°')+WB('a15','↷','右へ','15°')+WB('a90','⤻','右へ','90°')+WB('r0a','↺','最初に',null);
  h+='<div class="ahd">砲身の角度</div>'+SV('角度',(s.el||0)+'°')+WB('el-5','▼','下げる','5°')+WB('el5','▲','上げる','5°')+WB('r0el','↺','最初に',null);
  h+='<div class="ahd">撃てる向き</div>'+SV('撃てる向き',w?('約'+wpnOpenDeg(w)+'°'):'—')+`<div style="flex-basis:100%;font-size:12px;opacity:.8;margin:2px 0">面の外側の半分（平らな上の面は全周）のうち、自分の車体・ブロックにさえぎられない向きだけ撃ちます。撃つ高さより0.6mまで高い低い壁・柵は越えて撃てます。迫撃砲・ミサイルは山なり・上へ撃つので、さえぎられません。</div>`;
  h+='<div class="ahd">位置</div>'+`<div style="flex-basis:100%;font-size:12px;opacity:.8;margin:2px 0">「見る」でつかんでドラッグすると、面に沿って動きます（左右対称の相手も）。</div>`+WB('del','🗑','外す',BKS&&BKS.mir?'左右とも':null);
  return h;};}
{const _b=selWinBind;selWinBind=function(ab){if(!selwS())return _b(ab);ab.querySelectorAll('[data-wx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.wx;
  if(v==='del'){if(!editable()){toast('改造は都市の中でだけできます');return;}wpnErase(SELW.q);return;}
  if(v.startsWith('sz')){const n=+v.slice(2);selwEdit(s=>wpnSet(s,'sz',n>1?n:0),`大きさを「${['','小','中','大'][n]}」にしました`);return;}
  if(v==='r0sz'){selwEdit(s=>wpnSet(s,'sz',(s._0.sz||1)>1?s._0.sz:0),'大きさを最初に戻しました');return;}
  if(v==='r0a'){selwEdit(s=>wpnSet(s,'a',s._0.a||0),'向きを最初に戻しました');return;}
  if(v==='r0el'){selwEdit(s=>wpnSet(s,'el',s._0.el||0),'砲身の角度を最初に戻しました');return;}
  if(v.startsWith('a')){const da=+v.slice(1);selwEdit((s,sg)=>{let a=((s.a||0)+da*sg)%360;if(a>180)a-=360;if(a<=-180)a+=360;wpnSet(s,'a',a);});return;}
  if(v.startsWith('el')){const de=+v.slice(2);selwEdit(s=>wpnSet(s,'el',clamp((s.el||0)+de,-30,60)));return;}});};}
{const _r=selWinRender;selWinRender=function(){_r();const s=selwS();if(!s)return;const aw=document.getElementById('adjWin');const t=aw&&aw.querySelector('.at');if(t)t.textContent='⚙ 選んだ物：'+ITEMS[EDGET[s.e].w].name+'（面）';};}
// 選んだ武装を黄色く光らせる
{const _f=floorMarkParts;floorMarkParts=function(){const out=_f();const s=selwS();if(!s)return out;const m=BKS&&BKS.mir?wpnMateQ(SELW.q):null;
  for(const q of[SELW.q,m]){if(q==null)continue;const I=WPNINFO.find(x=>x.q===q);if(!I)continue;const r=I.sz*Math.max(ITEMS[I.k].w,ITEMS[I.k].d)/2+0.08,C=v3.add(I.Q,v3.mul(I.N,0.04));
    const pt=(u,v)=>v3.add(C,v3.add(v3.mul(I.f,u),v3.mul(I.Z,v)));for(const [u0,v0,u1,v1] of[[-r,-r,r,-r],[r,-r,r,r],[r,r,-r,r],[-r,r,-r,-r]])out.push(beamPart(pt(u0,v0),pt(u1,v1),0.07,'#ffd25a'));out.forEach(p=>{if(p.beam)p.em=1;});}
  return out;};}
{const _b=bsBuild;bsBuild=function(s,P,N,B){const r0=WPNROT.length,i0=WPNINFO.length;const o=_b(s,P,N,B);const XM=s&&(s.fo||s.rt||s.sc)&&o&&o.length?bsFineM(s,P,N):null;if(!XM)return o;
  for(const p of o)xfPartM(p,XM);for(let q=r0;q<WPNROT.length;q++){const e=WPNROT[q];e.xf=e.xf?M4.mul(XM,e.xf):XM;}
  for(let q=i0;q<WPNINFO.length;q++){const I=WPNINFO[q];I.Q=m4pt(XM,I.Q);I.pos=m4pt(XM,I.pos);for(const k of['N','f','Z'])I[k]=norm(m4dir(XM,I[k]));}
  return o;};}
// ドラッグし直すと、位置のずれは0に戻って基準点ぴったりになる（作者が選択 2026-12-18）。傾き・ひねりは残す
{const _m=sgrabMove;sgrabMove=function(x,y){const g=sgrab;const keep=g&&g.kind==='bs'?[g.q,g.mq].filter(q=>q!=null).map(q=>[q,null,CFG.bs[q]&&CFG.bs[q].rt]):null;const r=_m(x,y);
  if(keep)for(const [q,fo,rt] of keep){const s=CFG.bs[q];if(!s)continue;if(fo&&!s.fo)s.fo=fo;if(rt&&!s.rt)s.rt=rt;}if(keep&&keep.some(k=>k[1]||k[2]))changed(true);return r;};}

// 選ぶ：「見る」で面に付けた物（武装以外）をタップ。外壁の区切りに入っている物は、初めて動かすときに表面の部品に変える
let SELS=null;
// 押した所の外壁の面。見つからないときは、その区切りの壁の面そのもの
function wallFace(x,y,wl){const h=bodyHit(x,y);if(h&&Math.abs(h.t-wl.t)<1.5)return h;const [O,D]=bkRay(x,y),d=parseKey(wl.key)[2],n=d===0?[-Math.sign(D[0])||1,0,0]:[0,0,-Math.sign(D[2])||1];return{P:v3.add(O,v3.mul(D,wl.t)),n,t:wl.t};}
// 区切りに付いている物の、壁の上の真ん中（C）と外向き（n）。表面の部品に変えるとき、見た目の場所をそのまま引き継ぐ
function wallCell(x,y,wl){const [,D]=bkRay(x,y),[i,j,d]=parseKey(wl.key),n=d===0?[-Math.sign(D[0])||1,0,0]:[0,0,-Math.sign(D[2])||1],c=wl.c,h=pickWall(x,y,'rdh');if(!h)return null;
  const b=c.kind==='wa'?c.b:c.kind==='att'?SBANDN.indexOf(c.bd):1,yy=c.kind==='arm'?h.ya+Math.min(h.yb-h.ya,WSBAND*((c.v.h!=null?c.v.h:armHl)+1))/2:h.ya+(h.yb-h.ya)*(c.full?.5:(b+.5)/3),v=SKIN[wl.k]&&SKIN[wl.k].get(wl.key);
  return{C:d===0?[i+1-L/2,yy,j+.5-W/2]:[i+.5-L/2,yy,j+1-W/2],n,flat:c.kind==='wa'&&!(v&&v.ws)};}
const selsS=()=>SELS&&SELS.q!=null&&Array.isArray(CFG.bs)&&CFG.bs[SELS.q]&&!isWpnS(CFG.bs[SELS.q])?CFG.bs[SELS.q]:null;
const selsOn=()=>!!(SELS&&(selsS()||SELS.wall));
{const _a=selActive;selActive=function(){if(selsOn()&&mode==='out'&&editMode==='ext')return true;return _a();};}
{const _t=tap;tap=function(x,y,type){
  if(mode==='out'&&editMode==='ext'&&!DRIVE.on&&tool==='select'&&!gearView()){
    const it=pickItemRay(x,y),itT=it?PIRT:1e9,bk=bkPickB(x,y),wb=wpnBoxHit(x,y),bh=sgRay(x,y);
    let wl=null;{const wh=pickWall(x,y,'rdh');if(wh){const key=wh.i+','+wh.j+','+wh.d,c=sgWallItem(wh.k,key,sgBand(wh));if(c)wl={t:wh.t,c,k:wh.k,key};}}
    const tb=bh&&!isWpnS(CFG.bs[bh.q])?bh.t:1e9,tw=wl?wl.t:1e9,t=Math.min(tb,tw),near=v=>v!=null&&v<t-0.05;
    if(t<1e9&&!near(it?itT:null)&&!near(bk?bk.t:null)&&!near(wb?wb.t:null)){
      SELW=null;SELB=null;selSet.clear();selRect=null;SELS=tb<=tw?{q:bh.q}:{wall:{x,y,name:sgName(wl.c),k:wl.k,key:wl.key,c:wl.c,h:wallFace(x,y,wl),cf:wallCell(x,y,wl)}};showSel();return;}}
  if(SELS)SELS=null;return _t(x,y,type);};}
{const _pt=pickTool;pickTool=function(k){if(k!=='select'&&SELS)SELS=null;return _pt(k);};}
{const _sw=switchTab;switchTab=function(n){if(SELS)SELS=null;return _sw(n);};}
{const w=adjWinEnsure();const ax=w.querySelector('.ax'),f=ax.onclick;ax.onclick=e=>{if(SELS){e.stopPropagation();SELS=null;showSel();return;}f(e);};}
const MIRS={fo:[1,-1,1],rt:[-1,1,-1]};
// 面に付けた物の小窓
{const _h=selWinHtml;selWinHtml=function(){if(!selsOn()||selwS())return _h();const s=selsS(),nm=s?((EDGET[s.e]||{}).name||'部品'):SELS.wall.name;
  let h=`<div class="ahd">面に付けた物（${nm}）</div>`;if(!s)h+=`<div style="flex-basis:100%;font-size:12px;opacity:.8;margin:2px 0">外壁の区切りに付いている物です。初めて動かすと、表面の部品に変わります。</div>`;
  h+=bsFineHtml(s,false)+`<div class="ahd">位置</div><div style="flex-basis:100%;font-size:12px;opacity:.8;margin:2px 0">つかんでドラッグすると、指の下の面の基準点へ動きます。細かいずれは0に戻り、傾き・ひねりはそのままです。</div>`;return h;};}
{const _b=selWinBind;selWinBind=function(ab){if(selsOn()&&!selwS()){bsFineBind(ab,()=>SELS.q);return;}_b(ab);if(selwS())bsFineBind(ab,()=>SELW.q);};}
{const _r=selWinRender;selWinRender=function(){_r();if(!selsOn()||selwS())return;const aw=document.getElementById('adjWin'),t=aw&&aw.querySelector('.at');const s=selsS();if(t)t.textContent='⚙ 選んだ物：'+(s?((EDGET[s.e]||{}).name||'部品'):SELS.wall.name)+'（面）';};}
// 武装の小窓にも、細かい移動と傾きを足す
{const _h=selWinHtml;selWinHtml=function(){const h=_h();const s=selwS();if(!s)return h;const at=h.indexOf('<div class="ahd">撃てる向き');const add=bsFineHtml(s,true);return at>=0?h.slice(0,at)+add+h.slice(at):h+add;};}
// 選んだ物を黄色い枠で囲む
{const _f=floorMarkParts;floorMarkParts=function(){const out=_f();const s=selsS();if(!s)return out;const qs=[SELS.q];const m=bsMate(SELS.q);if(m!=null)qs.push(m);
  for(const q of qs){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];let any=false;for(const p of VS_BK){if(p.bsq!==q)continue;for(const f of p.faces||[])for(const v of f.v||[]){any=true;for(let i=0;i<3;i++){b[i]=Math.min(b[i],v[i]);b[i+3]=Math.max(b[i+3],v[i]);}}}
    if(!any)continue;const e=0.04,[x0,y0,z0,x1,y1,z1]=[b[0]-e,b[1]-e,b[2]-e,b[3]+e,b[4]+e,b[5]+e],C=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];
    for(const [a,c] of[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]){const p=beamPart(C[a],C[c],0.035,'#ffd25a');p.em=1;out.push(p);}}
  return out;};}

/* ---- 大型ブロックも細かく：0.05mずつ動かす・5°ずつ回す ---- */
{const _h=selWinHtml;selWinHtml=function(){let h=_h();if(!selbB()||selwS()||selsOn())return h;
  h=h.replace(/(data-sx="ry-15"[\s\S]*?<\/button>)/,`$1${SB('ry-5','↶','左へ','5°')}${SB('ry-1','↶','左へ','1°')}${SB('ry1','↷','右へ','1°')}${SB('ry5','↷','右へ','5°')}`)
     .replace(/(data-sx="rx-15"[\s\S]*?<\/button>)/,`$1${SB('rx-5','↑','起こす','5°')}${SB('rx-1','↑','起こす','1°')}${SB('rx1','↓','倒す','1°')}${SB('rx5','↓','倒す','5°')}`)
     .replace(/(data-sx="r-15"[\s\S]*?<\/button>)/,`$1${SB('r-5','↶','左へ','5°')}${SB('r-1','↶','左へ','1°')}${SB('r+1','↷','右へ','1°')}${SB('r+5','↷','右へ','5°')}`);
  const at=h.indexOf('<div class="ahd">動かす（面に沿って0.25mずつ');
  if(at>=0){const add='<div class="ahd">細かく動かす（面に沿って0.05mずつ）</div>'+SB('mt-:0.05','←','横へ','−0.05m')+SB('mt+:0.05','→','横へ','+0.05m')+SB('mv+:0.05','↑','上へ','+0.05m')+SB('mv-:0.05','↓','下へ','−0.05m')+SB('mn+:0.05','⇱','浮かす','0.05m')+SB('mn-:0.05','⇲','沈める','0.05m')+SB('b0o','↺','最初の位置',null);
    const end=h.indexOf('<div class="ahd">',at+10);h=end>=0?h.slice(0,end)+add+h.slice(end):h+add;}
  return h;};}
const ITMIR={ox:1,oy:1,oz:-1,ry:-1,tf:1,ts:-1,sc:1,el:1};
{const _b=selWinBind;selWinBind=function(ab){_b(ab);if(selbB()||selwS()||selsOn())return;ab.querySelectorAll('[data-sx]').forEach(b=>{const f=b.onclick;if(!f)return;b.onclick=e=>{
  const its=items.filter(o=>selSet.has(o.id)),pairs=its.map(o=>[o,itMate(o)]).filter(p=>p[1]&&!selSet.has(p[1].id)),pre=pairs.map(([o])=>Object.assign(Object.fromEntries(Object.keys(ITMIR).map(k=>[k,o[k]||0])),{a:o.a||0}));
  f(e);let ch=false;pairs.forEach(([o,m],n)=>{for(const k in ITMIR){const d=(o[k]||0)-pre[n][k];if(!d)continue;let v=(m[k]||(k==='sc'?1:0))+d*ITMIR[k];if(k==='sc')v=o.sc||1;v=r3(v);if(v&&!(k==='sc'&&v===1))m[k]=v;else delete m[k];ch=true;}
    if(ITEMS[o.t].turn){const d=((o.a||0)-(pre[n].a||0)+24)%24;if(d){const v=((m.a||0)-d+48)%24;if(v)m.a=v;else delete m.a;ch=true;}}});
  if(ch){changed(true);selWinRender();}};});};}
/* ==== 履帯カバーと履帯のまとめ方（製造面の更新リストの11個目 2026-12-18。作者の言葉「履帯とカバーを全て一つ、個別に一つ、複数で一つと分けて設定できるようにする。履帯なしも選べるようにする」、外形は2C、古いスカートは3A） ==== */
// カバーの外形5種類（見た目の8種類と組み合わせる）
const CVSH={side:['横の板','今までの形'],box:['箱型','前後もふさぐ'],slant:['前後を斜めに','台形'],arch:['かまぼこ','上を丸く'],short:['短い板','下半分を空ける']};
// 古いサイドスカート3種類を、新しいカバーの見た目に移した物（セーブの見た目を保つ）
const SKLOOK={sk_plate:'平板のスカート',sk_rubber:'ゴムのたれ幕（細）',sk_panels:'分割板のスカート'};Object.assign(GEARL.TC,SKLOOK);
// 付ける前の形と調整（⚙ 調整）。cy＝上の端・cb＝下の端（上げると短く）・cf／cr＝前／後ろへ伸ばす・co＝外への張り出し（m）
const CVS={cs:'side',cy:0,cb:0,cf:0,cr:0,co:0};
const CVLIM={cy:[-0.3,1.5,0.1],cb:[-0.6,1.2,0.1],cf:[-1,3,0.25],cr:[-1,3,0.25],co:[0,1.5,0.1]};
const CVNAME={cy:'上の端',cb:'下の端',cf:'前へ',cr:'後ろへ',co:'張り出し'};
function cvApply(o){if(CVS.cs!=='side')o.cs=CVS.cs;else delete o.cs;for(const k in CVLIM){if(CVS[k])o[k]=CVS[k];else delete o[k];}}
const cvLook=k=>!!k&&(!!GEARC.TC[k]||!!SKLOOK[k]);
// 標準の配置の履帯は R.T を持たない。古いスカートを移したときだけ、いちばん外側の列に CFG.stdTC[向き] を付ける
function stdOuter(){const o={};for(const R of TK.rows){const k=String(R.s);if(!o[k]||Math.abs(R.zc)>Math.abs(o[k].zc))o[k]=R;}return o;}
function skirtMigrate(){const v=CFG.skirt;if(!v||v==='none'||!TK.rows||!TK.rows.length)return;const lk='sk_'+v;if(!SKLOOK[lk]){CFG.skirt='none';return;}
  if(customTracks()&&Array.isArray(CFG.tracks)){const O=stdOuter();for(const R of Object.values(O))if(R.T&&!R.T.cv)R.T.cv=lk;}
  else{CFG.stdTC={};for(const k of Object.keys(stdOuter()))CFG.stdTC[k]={cv:lk};}
  CFG.skirt='none';}
function coverKey(){const f=T=>T?[T.cv||'',T.cs||'',T.cy||0,T.cb||0,T.cf||0,T.cr||0,T.co||0,T.cg||0,T.hid?1:0].join(','):'';
  const ks=TK.rows.map(R=>f(R.T)).join(';');return ks+(/sk_/.test(ks)?'|'+CAB:'')+'|'+FRONT;}
{const _bt=buildTrack;buildTrack=function(){if(Array.isArray(CFG.tracks))for(const T of CFG.tracks)if(T.hid)delete T.hid;_bt();if(!TK.rows)return;skirtMigrate();
  if(!customTracks()&&CFG.stdTC){const O=stdOuter();for(const [k,R] of Object.entries(O))if(CFG.stdTC[k])R.T=CFG.stdTC[k];}
  TK.key+='|CV'+coverKey();};}
{const _tc=tracksToCustom;tracksToCustom=function(){const was=customTracks(),st=CFG.stdTC,O=!was&&st?stdOuter():null;_tc();
  if(O&&Array.isArray(CFG.tracks)){for(const [k,R] of Object.entries(O)){const i=TK.rows.indexOf(R),T=CFG.tracks[i];if(T&&st[k])Object.assign(T,JSON.parse(JSON.stringify(st[k])));}delete CFG.stdTC;}};}
// 面を細かく分けてから点を動かす（斜め・かまぼこ）
function cvWarp(list,fn,seg){for(const p of list){if(!p)continue;
  if(p.faces){const nf=[];for(const f of p.faces){for(const g of (seg?tessFace(f,seg):[f])){const v2=g.v.map(fn);let n=newellN(v2);if(!n)continue;if(f.n&&n[0]*f.n[0]+n[1]*f.n[1]+n[2]*f.n[2]<0)n=[-n[0],-n[1],-n[2]];
      const fc=[0,0,0];for(const q of v2){fc[0]+=q[0]/v2.length;fc[1]+=q[1]/v2.length;fc[2]+=q[2]/v2.length;}nf.push(Object.assign({},f,{v:v2,n,s:shadeOf(n),fc}));}}p.faces=nf;}
  if(p.lines)for(const g of p.lines){g.segs=g.segs.map(([a,b])=>[fn(a),fn(b)]);if(g.c)g.c=fn(g.c);}
  if(isFinite(p.cx)){const c=fn([p.cx,p.cy,p.cz]);p.cx=c[0];p.cy=c[1];p.cz=c[2];}}}
// 古いスカートの見た目（前の skirtParts と同じ形）
function skLook(P,lk,x0,x1,ybot,ytop,zo,s,zin){const col=shadeHex(CAB,0.9),z0=Math.min(zo,zo+s*0.05),z1=Math.max(zo,zo+s*0.05);
  P.push(boxPart(x0,ytop,Math.min(zin,zo),x1,ytop+0.05,Math.max(zin,zo),shadeHex(CAB,0.82),{top:shadeHex(CAB,0.95)}));
  if(lk==='sk_plate'){const p=boxPart(x0,ybot,z0,x1,ytop+0.05,z1,col,{top:shadeHex(CAB,1.0)});const sg=[],pts=[];const zf=s>0?z1+0.003:z0-0.003;
    for(let x=x0+1.2;x<x1;x+=1.2)sg.push([[x,ybot+0.02,zf],[x,ytop+0.03,zf]]);sg.push([[x0,ybot+0.08,zf],[x1,ybot+0.08,zf]]);
    for(let x=x0+0.15;x<x1;x+=0.3)pts.push([[x,ytop-0.04,zf],[x,ytop-0.02,zf]]);addLines(p,null,[0,0,0],sg,'rgba(20,18,12,0.5)',1);addLines(p,null,[0,0,0],pts,'rgba(20,18,12,0.85)',2.2);P.push(p);
    P.push(boxPart(x0-0.02,ybot-0.04,z0-0.01,x1+0.02,ybot+0.03,z1+0.01,'#3a3830'));}
  else if(lk==='sk_rubber'){P.push(boxPart(x0,ytop-0.12,z0,x1,ytop+0.05,z1,'#3a3830',{top:'#4a4840'}));
    for(let x=x0;x<x1-0.05;x+=0.5)P.push(boxPart(x+0.02,ybot+0.15,z0+s*0.01,x+0.48,ytop-0.12,z1+s*0.01,'#24221f'));}
  else{P.push(boxPart(x0,ytop-0.06,z0,x1,ytop+0.05,z1,'#3a3830',{top:'#4a4840'}));
    for(let x=x0;x<x1-0.2;x+=0.9){const c=shadeHex(CAB,0.85+hrand(Math.round(x*10),s,3)*0.2);const p=boxPart(x+0.03,ybot,Math.min(zo,zo+s*0.11),x+0.87,ytop-0.06,Math.max(zo,zo+s*0.11),c,{top:shadeHex(c,1.1)});
      const zf=s>0?Math.max(zo,zo+s*0.11)+0.003:Math.min(zo,zo+s*0.11)-0.003;addLines(p,null,[0,0,0],[[[x+0.12,ytop-0.16,zf],[x+0.12,ytop-0.14,zf]],[[x+0.78,ytop-0.16,zf],[x+0.78,ytop-0.14,zf]],[[x+0.12,ybot+0.1,zf],[x+0.12,ybot+0.12,zf]],[[x+0.78,ybot+0.1,zf],[x+0.78,ybot+0.12,zf]]],'rgba(20,18,12,0.85)',2.2);P.push(p);}}}
// カバー1つ：U＝覆う転輪の組（複数の履帯をまとめるときは全部）、zc・tw＝覆う横の範囲、s＝外側の向き
function coverParts(P,T,U,zc,tw,s){const lk=T.cv,sk=!!SKLOOK[lk],cs=CVSH[T.cs]?T.cs:'side',cy=T.cy||0,cb=T.cb||0,co=T.co||0;let cf=T.cf||0,cr=T.cr||0;if(FRONT<0)[cf,cr]=[cr,cf];
  const ex=sk?0.1:0.08,xR=Math.min(...U.map(u=>u.idl.x-u.idl.r))-ex-cr,xF=Math.max(...U.map(u=>u.spr.x+u.spr.rp))+ex+cf;if(xF-xR<0.8)return;
  const w0=U[0].wheels[0],ytop=Math.max(...U.map(u=>u.top))+0.06+cy;let ybot=Math.max(0.12,w0.y+w0.r*(sk?0.1:0.15))+cb;if(cs==='short')ybot+=(ytop-ybot)*0.45;ybot=clamp(ybot,0.04,ytop-0.15);
  const tw2=tw+co,zo=zc+s*(tw/2+(sk?0.06:0.05)+co),zin=zo-s*(tw2+0.05),H=ytop-ybot,Q=[];
  if(sk)skLook(Q,lk,xR,xF,ybot,ytop,zo,s,zin);
  else{const za=a=>a<0?zo+s*a*(tw2+0.05):zo+s*a,yy=y=>y<=1?ybot+y*H:ytop+(y-1);
    const len=xF-xR,e=Math.min(0.9,len*0.2),M=len-2*e,n=Math.max(1,Math.round(M/1.2)),m=M/n;
    for(let q=0;q<n;q++){const x0=xR+e+q*m;endsDraw(gearOps('TC',lk,0),Q,(a,y,b)=>[x0+b*m,yy(y),za(a)],1);}
    endsDraw(gearOps('TC',lk,1),Q,(a,y,b)=>[xF-e+b*e,yy(y),za(a)],1);endsDraw(gearOps('TC',lk,1),Q,(a,y,b)=>[xR+e-b*e,yy(y),za(a)],1);}
  const main=sk?shadeHex(CAB,0.86):gearOps('TC',lk,0).pal[0],dark='#2e2c26',xc=(xR+xF)/2,half=(xF-xR)/2;
  if(cs==='box'){// 前後の端を、上から下の3割まで板でふさぐ（ちょうつがいと取っ手つき）
    for(const [x,d] of[[xR,1],[xF,-1]]){const yb=ybot+H*0.3,p=boxPart(x,yb,Math.min(zin,zo),x+d*0.06,ytop+0.05,Math.max(zin,zo),main,{top:shadeHex(main,1.08)});
      const xf=d>0?x-0.003:x+0.003,sg=[];for(let z=Math.min(zin,zo)+0.12;z<Math.max(zin,zo)-0.05;z+=0.3)sg.push([[xf,ytop-0.06,z],[xf,ytop-0.04,z]]);addLines(p,null,[0,0,0],sg,'rgba(20,18,12,0.85)',2.2);Q.push(p);
      for(const t of[0.25,0.75]){const z=zo-s*(tw2+0.05)*t;Q.push(boxPart(x-d*0.03,ytop-0.02,z-0.08,x+d*0.01,ytop+0.06,z+0.08,dark));}
      Q.push(boxPart(x-d*0.05,yb+0.1,zo-s*0.25-0.12,x-d*0.01,yb+0.16,zo-s*0.25+0.12,dark));}}
  if(cs==='slant'){const sl=Math.min(half*0.6,H*1.1);cvWarp(Q,v=>{const t=clamp((v[1]-ybot)/H,0,1),ins=(1-t)*sl;return[xc+(v[0]-xc)*(half-ins)/half,v[1],v[2]];});}
  if(cs==='arch'){const hA=Math.min(0.7,(tw2+0.05)*0.35);cvWarp(Q,v=>{if(v[1]<ytop-0.02)return v;const u=clamp(s*(zo-v[2])/(tw2+0.05),0,1);return[v[0],v[1]+hA*Math.sin(Math.PI*u),v[2]];},0.18);
    // 前後の端にかまぼこの妻板
    for(const x of[xR,xF]){const pts=[];for(let q=0;q<=8;q++){const u=q/8;pts.push([x,ytop+0.05+hA*Math.sin(Math.PI*u),zo-s*(tw2+0.05)*u]);}const ref=[x,ytop,zo-s*(tw2+0.05)/2];
      const fs=[];for(let q=0;q<8;q++)fs.push(polyFace([[x,ytop,pts[q][2]],[x,ytop,pts[q+1][2]],pts[q+1],pts[q]],shadeHex(main,0.85),ref));Q.push(partOf(fs));}}
  for(const p of Q)P.push(p);}
// 覆い方：cg が同じ履帯は、向き（左右）ごとに1つのカバーにまとめる
function coverJobs(){const jobs=[],grp=new Map();
  TK.rows.forEach((R,k)=>{const T=R.T;if(!T)return;const tw=R.tw||CFG.tw;
    if(T.cg){const key=T.cg+'|'+R.s;if(!grp.has(key))grp.set(key,[]);grp.get(key).push({R,k,T,tw});return;}
    if(cvLook(T.cv))jobs.push({k,T,U:R.units,zc:R.zc,tw,s:R.s});});
  for(const M of grp.values()){const lead=M.find(m=>cvLook(m.T.cv));if(!lead)continue;const s=lead.R.s;
    let a=1e9,b=-1e9;for(const m of M){a=Math.min(a,s*m.R.zc-m.tw/2);b=Math.max(b,s*m.R.zc+m.tw/2);}
    jobs.push({k:lead.k,T:lead.T,U:M.flatMap(m=>m.R.units),zc:s*(a+b)/2,tw:b-a,s});}
  return jobs;}
innerRowMeshes=function(){GM.innerR=GM.innerR||[];GM.coverR=GM.coverR||[];const C=TK.rows.map(()=>[]);
  for(const j of coverJobs())coverParts(C[j.k],j.T,j.U,j.zc,j.tw,j.s);
  TK.rows.forEach((R,k)=>{GM.innerR[k]=fillMesh(GM.innerR[k]||mkMesh(),[partOf(TK.inner.rows[k]||[])],{ink:0.3});GM.coverR[k]=fillMesh(GM.coverR[k]||mkMesh(),C[k],{});});};
// 左右の相手の履帯（同じ前後・反対の横・同じ幅）
function trkMate(T){if(!Array.isArray(CFG.tracks))return null;const c=T.x0+T.x1,z=T.z0+T.z1,w=T.z1-T.z0;if(Math.abs(z)<0.1)return null;
  return CFG.tracks.find(U=>U!==T&&Math.abs(U.x0+U.x1-c)<0.1&&Math.abs(U.z0+U.z1+z)<0.1&&Math.abs(U.z1-U.z0-w)<0.1)||null;}
const trkHit=(A,B)=>Math.min(A.x0,A.x1)<Math.max(B.x0,B.x1)&&Math.max(A.x0,A.x1)>Math.min(B.x0,B.x1)&&A.z0<B.z1&&A.z1>B.z0;
// 履帯をまとめる：囲んだ履帯を、全部を覆う1本の履帯にする（mg に元の履帯を残す）
function trkMerge(hs){if(hs.length<2){toast('2本以上の履帯を囲んでください');return false;}
  const N={x0:Math.min(...hs.map(T=>Math.min(T.x0,T.x1))),x1:Math.max(...hs.map(T=>Math.max(T.x0,T.x1))),z0:Math.min(...hs.map(T=>T.z0)),z1:Math.max(...hs.map(T=>T.z1)),u:1};
  if(N.z1-N.z0>16){toast('まとめると幅が16mを超えます');return false;}
  if(CFG.tracks.some(U=>!hs.includes(U)&&trkHit(U,N))){toast('まとめた範囲にほかの履帯が入ります。その履帯も一緒に囲んでください');return false;}
  const keep=['cv','cs','cy','cb','cf','cr','co','cg','pc','ac','r'];for(const k of keep){const T=hs.find(t=>t[k]!=null);if(T)N[k]=T[k];}
  N.mg=hs.flatMap(T=>T.mg?T.mg:[Object.fromEntries(Object.entries(T).filter(([k])=>k!=='mg'&&k!=='_0'))]);
  CFG.tracks=CFG.tracks.filter(T=>!hs.includes(T));CFG.tracks.push(N);return N;}
function trkUnmerge(T){const back=T.mg.map(o=>JSON.parse(JSON.stringify(o)));const rest=CFG.tracks.filter(U=>U!==T);
  if(back.some(B=>rest.some(U=>trkHit(U,B)))){toast('元の場所にほかの履帯があるので分けられません');return false;}CFG.tracks=rest.concat(back);return true;}
let CVG=0;const cvNewG=()=>Math.max(0,...(CFG.tracks||[]).map(T=>T.cg||0))+1;
{const _te=trackEdit;trackEdit=function(kind,i0,i1,j0,j1){
  if(!/^(merge|unmerge|cgroup|ceach|cnone)$/.test(kind))return _te(kind,i0,i1,j0,j1);
  setTimeout(()=>{if(isTrackTab(palTab.ext))buildPalette();},0);
  const X0=i0-L/2,X1=i1+1-L/2,Z0=j0-W/2,Z1=j1+1-W/2,box={x0:X0,x1:X1,z0:Z0,z1:Z1};tracksToCustom();
  let hs=CFG.tracks.filter(T=>trkHit(T,box));if(!hs.length){toast('囲んだ所（タップした所）に履帯がありません');return false;}
  // 左右対称：片側だけを選んだときは、反対側の相手にも同じことをする
  const withMates=a=>{const o=a.slice();for(const T of a){const m=trkMate(T);if(m&&!o.includes(m))o.push(m);}return o;};
  if(kind==='merge'){const one=hs.every(T=>(T.z0+T.z1)>0)||hs.every(T=>(T.z0+T.z1)<0);const ms=one?hs.map(trkMate):[];
    const N=trkMerge(hs);if(!N)return false;let two=false;if(one&&ms.every(Boolean)&&ms.every(m=>CFG.tracks.includes(m))){const save=CFG.tracks.slice();if(trkMerge(ms))two=true;else CFG.tracks=save;}
    toast(`${hs.length}本の履帯を1本にまとめました${two?'（左右とも）':''}。「分ける」で元に戻せます`);return true;}
  if(kind==='unmerge'){hs=withMates(hs).filter(T=>T.mg);if(!hs.length){toast('まとめた履帯をタップしてください');return false;}let n=0;for(const T of hs)if(trkUnmerge(T))n++;if(!n)return false;toast(`まとめた履帯を${n>1?'左右とも':''}元の本数に分けました`);return true;}
  if(kind==='cgroup'&&hs.length<2){toast('一つのカバーにする履帯を2本以上囲んでください（左右は別々のカバーになります）');return false;}
  hs=withMates(hs);
  if(kind==='cgroup'){const g=cvNewG();const lk=(hs.find(T=>cvLook(T.cv))||{}).cv||GSEL.TC;
    for(const T of hs){T.cg=g;if(!cvLook(T.cv)){T.cv=lk;cvApply(T);}}toast(`${hs.length}本の履帯を一つのカバーで覆いました（左右は別々）`);return true;}
  if(kind==='cnone'){let n=0;for(const T of hs)if(T.cv||T.cg){for(const k of['cv','cg','cs','cy','cb','cf','cr','co'])delete T[k];n++;}if(!n){toast('そこの履帯にはカバーがありません');return false;}toast(`履帯${n}本をカバーなしにしました`);return true;}
  if(kind==='ceach'){let n=0;for(const T of hs)if(T.cg){delete T.cg;n++;}if(!n){toast('そこはもう履帯ごとのカバーです');return false;}toast(`${n}本を履帯ごとのカバーに戻しました`);return true;}};}
Object.assign(PAINT,{trackMerge:{name:'履帯をまとめる',col:'#4a4640',v:1,floor:1,track:'merge',hint:'まとめたい履帯を囲むと、全部を覆う1本の履帯になります（左右対称の相手も一緒）'},
  trackUnmerge:{name:'まとめた履帯を分ける',col:'#6a6050',v:1,floor:1,track:'unmerge',hint:'まとめた履帯をタップすると、元の本数に戻ります'},
  coverGroup:{name:'一つのカバーで覆う',col:'#6a6c48',v:1,floor:1,track:'cgroup',hint:'一つのカバーで覆いたい履帯を囲みます（左右は別々のカバー）'},
  coverNone:{name:'カバーなし',col:'#c44',v:0,floor:1,track:'cnone',hint:'履帯をタップするか囲むと、カバーを外してカバーなしにします（左右の相手も一緒）'},
  coverEach:{name:'履帯ごとのカバー',col:'#6a6c48',v:1,floor:1,track:'ceach',hint:'履帯をタップすると、その履帯だけのカバーに戻ります'}});
// 「置く・動かす」に履帯のまとめ方、「装甲」にカバーの覆い方と外形
{const TB=(t,ic,n,sm)=>`<button class="it" data-tool="${t}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`,
   BB=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,
   HP=t=>`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">${t}</div>`;
 const _pl=EXTTABS['置き場所'];EXTTABS['置き場所']=()=>{let h=_pl();if(tireMode()||legMode())return h;
   const n=TK.rows.length;
   h+=SEP('履帯のまとめ方')+TB('trackMerge','⊞','まとめる','囲んだ履帯を1本に')+BB('trkall','merge',false,'全部を一つに','全部の履帯を1本に')+TB('trackUnmerge','⊟','分ける','まとめた履帯をタップ')
;
   return h+HP('「まとめる」で2本以上の履帯を囲むと、全部を覆う1本の履帯になります（左右対称の相手も一緒にまとめます）。今は '+n+'本');};
 const _ga=EXTTABS['足装甲'];EXTTABS['足装甲']=()=>{let h=_ga();if(gearKind()!=='track')return h;
   const ic=k=>{const u=cvIcon(k);return u?`<img src="${u}" style="width:44px;height:30px;object-fit:contain;display:block;margin:0 auto 2px">`:'';};
   h+=SEP('戦車の絵の覆い')+Object.keys(SKLOOK).filter(k=>/^sk_t_/.test(k)).map(k=>BB('garm',k,tool==='gearArm'&&GSEL.TC===k,SKLOOK[k],'',ic(k))).join('');
   h+=SEP('古いスカート')+Object.keys(SKLOOK).filter(k=>!/^sk_t_/.test(k)).map(k=>BB('garm',k,tool==='gearArm'&&GSEL.TC===k,SKLOOK[k],'',ic(k))).join('');
   h+=SEP('カバーの覆い方')+TB('coverNone','∅','カバーなし','タップ・囲む')+TB('coverEach','▭','履帯ごと','タップ・囲む')+TB('coverGroup','▬','複数で一つ','囲んだ履帯を')+BB('cvall','group',false,'全部を一つに','左右ごとに1つ')+BB('cvall','each',false,'全部を履帯ごとに','')+BB('cvall','none',false,'全部をカバーなしに','');
   h+=SEP('外形（付ける前）')+Object.entries(CVSH).map(([k,d])=>BB('cvs',k,CVS.cs===k,d[0],d[1])).join('');
   for(const k in CVLIM){const [a,b,st]=CVLIM[k];h+=SV(CVNAME[k],(CVS[k]>0?'＋':'')+(+CVS[k].toFixed(2))+'m')+BB('cvadj',k+':-1',false,'−',st+'m')+BB('cvadj',k+':1',false,'＋',st+'m')+BB('cvadj',k+':0',false,'↺ 最初に','');}
   h+=BB('cvfit',1,false,'形を合わせる','全部のカバーを今の外形・調整に');
   return h+HP('外形と調整は「⚙ 調整」で選んでから装甲を付けます。付けたカバーは「見る」で履帯をタップすると1本ずつ変えられます。「複数で一つ」で囲んだ履帯は、左右それぞれ1つの大きなカバーで覆います');};
 const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
   const go=fn=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();tracksToCustom();if(fn()!==false)changed(true);else history.pop();buildPalette();};
   pal.querySelectorAll('[data-trkall]').forEach(b=>b.onclick=()=>go(()=>{const v=b.dataset.trkall,A=CFG.tracks;if(!A.length){toast('履帯がありません');return false;}
     if(v==='merge'){if(A.length<2){toast('履帯が1本だけです');return false;}if(!trkMerge(A.slice()))return false;toast('全部の履帯を1本にまとめました。「分ける」で元に戻せます');return;}}));
   pal.querySelectorAll('[data-cvall]').forEach(b=>b.onclick=()=>go(()=>{const A=CFG.tracks;if(!A.length){toast('履帯がありません');return false;}
     if(b.dataset.cvall==='group'){const g=cvNewG(),lk=(A.find(T=>cvLook(T.cv))||{}).cv||GSEL.TC;for(const T of A){T.cg=g;if(!cvLook(T.cv)){T.cv=lk;cvApply(T);}}toast('全部の履帯を一つのカバーで覆いました（左右は別々）');}
     else if(b.dataset.cvall==='none'){if(!A.some(T=>T.cv||T.cg)){toast('カバーの付いた履帯がありません');return false;}for(const T of A)for(const k of['cv','cg','cs','cy','cb','cf','cr','co'])delete T[k];toast('全部の履帯をカバーなしにしました');}
     else{for(const T of A)delete T.cg;toast('全部を履帯ごとのカバーにしました');}}));
   pal.querySelectorAll('[data-cvs]').forEach(b=>b.onclick=()=>{CVS.cs=b.dataset.cvs;pickTool('gearArm');buildPalette();});
   pal.querySelectorAll('[data-cvadj]').forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.cvadj.split(':'),[a,c,st]=CVLIM[k];CVS[k]=+d?r3(clamp(CVS[k]+(+d)*st,a,c)):0;buildPalette();});
   pal.querySelectorAll('[data-cvfit]').forEach(b=>b.onclick=()=>go(()=>{let n=0;for(const T of CFG.tracks)if(cvLook(T.cv)){cvApply(T);n++;}if(!n){toast('カバーの付いた履帯がありません');return false;}toast(`${n}本のカバーを今の外形・調整に合わせました`);}));};}
// 装甲の絵（古いスカートと外形）
function cvIcon(k){if(!SKLOOK[k])return null;const P=[];const sv=CAB;try{skLook(P,k,0,1.6,0.05,0.9,0,1,-0.6);return thumbFromParts(P,0.8,0.5,0);}catch(e){return null;}}
// 見るで選んだ履帯の小窓：カバーと履帯なし・まとめた履帯
{const _h=selgHtml;selgHtml=function(){let h=_h();if(!SELG||SELG.kind!=='track')return h;const T=selgT();if(!T)return h;
   let x=(T.mg?'<div class="ahd">履帯</div>'+SB('cvunm','⊟','まとめた履帯を分ける',T.mg.length+'本に'):'');
   if(cvLook(T.cv)){x+='<div class="ahd">カバー（'+(GEARL.TC[T.cv]||'')+'）</div>'+SV('覆い方',T.cg?'ほかの履帯と一つ':'この履帯だけ')+(T.cg?SB('cveach','▭','この履帯だけにする',null):'')+SB('cvnone','∅','カバーなし','外す')
     +SV('外形',CVSH[T.cs||'side'][0])+Object.entries(CVSH).map(([k,d])=>SB('cvsh:'+k,'',d[0],null,(T.cs||'side')===k)).join('')+SB('cvsh:side','↺','最初に',null);
     for(const k in CVLIM){const st=CVLIM[k][2];x+=SV(CVNAME[k],((T[k]||0)>0?'＋':'')+(+(T[k]||0).toFixed(2))+'m')+SB('cva:'+k+':-1','','−',st+'m')+SB('cva:'+k+':1','','＋',st+'m')+SB('cva:'+k+':0','↺','最初に',null);}}
   else x+='<div class="ahd">カバー</div>'+SV('覆い方','カバーなし');
   const i=h.lastIndexOf('<div class="ahd">そのほか</div>');return i>=0?h.slice(0,i)+x+h.slice(i):h+x;};}
{const _b=selgBind;selgBind=function(box){_b(box);box.querySelectorAll('[data-sx]').forEach(b=>{const v=b.dataset.sx;if(!/^cv/.test(v))return;b.onclick=e=>{e.stopPropagation();const T=selgT();if(!T)return;
   const both=fn=>{const m=trkMate(T);selgEdit(()=>{for(const o of[T,m])if(o)fn(o);});};
   if(v==='cvunm'){selgEdit(()=>{const m=trkMate(T);const ok=trkUnmerge(T);if(!ok)return false;if(m&&m.mg)trkUnmerge(m);SELG=null;},'まとめた履帯を分けました');return;}
   if(v==='cveach'){both(o=>{delete o.cg;});return;}
   if(v==='cvnone'){both(o=>{for(const k of['cv','cg','cs','cy','cb','cf','cr','co'])delete o[k];});toast('カバーなしにしました');return;}
   if(v.startsWith('cvsh:')){const k=v.slice(5);both(o=>{if(k!=='side')o.cs=k;else delete o.cs;});return;}
   if(v.startsWith('cva:')){const [,k,d]=v.split(':'),[a,c,st]=CVLIM[k];both(o=>{const n=+d?r3(clamp((o[k]||0)+(+d)*st,a,c)):0;if(n)o[k]=n;else delete o[k];});}};});};}
/* ==== 基準点と面・辺にそろえるのオン・オフ（製造面の更新リストの12個目 2026-12-18。作者が1C・2B・3Bを選択）
   基準点：オン＝0.25mごと、オフ＝0.05mごとの細かい点。面・辺：ほかのブロックと車体の端・面・真ん中、ほかの表面の部品の位置に、近ければぴったりそろえる。
   どちらも表面に付ける物すべて（大型ブロック・装甲・パーツ・灯り・装置・面の武装など）に効く。表示は出さない。設定は端末に覚える（crawlerSnapC） ==== */
const SNP=(()=>{try{return Object.assign({grid:true,edge:true},JSON.parse(localStorage.getItem('crawlerSnapC')||'{}'));}catch(e){return{grid:true,edge:true};}})();
function SNSTEP(){return !SNP.edge?0.001:SNP.grid?0.25:0.05;} // 「面・辺にそろえる」がオフのときは、押した所にそのまま付ける（作者の指示 2026-12-19）
const SNEDGE=()=>SNP.grid?0.15:0.08;
function snpSave(){try{localStorage.setItem('crawlerSnapC',JSON.stringify(SNP));}catch(e){}}
// 車体の端と真ん中（B.o と同じ座標：前後0〜L・左右0〜W）
const hullSpan=()=>[[0,L/2,L],null,[0,W/2,W]];
// ブロック：面に沿った2つの向きで、ほかのブロック・車体の端・面・真ん中にそろえる
function bkEdgeO(B,o,skip){if(!SNP.edge||!BKT[B.s])return o;const n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t));let Q=o.slice();const thr=SNEDGE();
  for(const A of[t,v]){let c=0;for(let q=1;q<3;q++)if(Math.abs(A[q])>Math.abs(A[c]))c=q;if(Math.abs(A[c])<0.7)continue;
    const me=bkSpan(B,Q)[c];let best=null;const tryY=y=>{for(const m of me){const d=y-m;if(Math.abs(d)<thr&&(!best||Math.abs(d)<Math.abs(best)))best=d;}};
    (CFG.bk||[]).forEach((O,k)=>{if(!O||O===B||skip&&skip.has(k)||!BKT[O.s])return;for(const y of bkSpan(O,O.o)[c])tryY(y);});
    const hs=hullSpan()[c];if(hs)hs.forEach(tryY);
    if(best!=null)Q=v3.add(Q,v3.mul(A,best/A[c]));}
  return Q.map(r3);}
{const _m=bkMake;bkMake=function(P,n){const B=_m(P,n);if(SNP.edge){B.o=bkEdgeO(B,B.o,null);if(B._0){delete B._0;bk0(B);}}return B;};}
// 表面の部品：面に沿った世界の向きで、ブロックの端・真ん中・車体の端・ほかの部品の位置にそろえる（そろえた後に面へ当て直す）
{const _s=snapHit;snapHit=function(h,parts){const r=_s(h,parts);if(!r||!SNP.edge)return r;const N=norm(r.n),P0=r.P.slice();let P=r.P.slice();const thr=SNEDGE();
  const cand=[[],[],[]];for(const O of CFG.bk||[]){if(!O||!BKT[O.s])continue;const sp=bkSpan(O,O.o);for(let c=0;c<3;c++)for(const y of sp[c])cand[c].push(c===0?y-L/2:c===1?y+FY:y-W/2);}
  cand[0].push(-L/2,0,L/2);cand[2].push(-W/2,0,W/2);for(const w of (typeof BSW!=='undefined'?BSW:[]))if(w&&w.P)for(let c=0;c<3;c++)cand[c].push(w.P[c]);
  for(let c=0;c<3;c++){if(Math.abs(N[c])>0.3)continue;let best=null;for(const y of cand[c]){const d=y-P[c];if(Math.abs(d)>1e-4&&Math.abs(d)<thr&&(best==null||Math.abs(d)<Math.abs(best)))best=d;}if(best!=null)P[c]+=best;}
  const dn=v3.dot(v3.sub(P,P0),N);P=v3.sub(P,v3.mul(N,dn));return Object.assign({},r,{P});};}
// 切り替えのボタン：外観の工房の右の細い帯（⚙ 調整の横）
{const _bp=buildPalette;buildPalette=function(){_bp();if(editMode!=='ext')return;const op=document.getElementById('opts');if(!op)return;
  const mk=(k,on,n,sm)=>{const b=document.createElement('button');b.className='it snp'+(on?' on':'');b.dataset.snp=k;b.innerHTML=`${n}<small>${sm}</small>`;
    b.onclick=e=>{e.stopPropagation();SNP[k]=!SNP[k];snpSave();toast(k==='grid'?(SNP.grid?'基準点：0.25mごと（オン）':'基準点：0.05mごとの細かい点（オフ）'):(SNP.edge?'面・辺にそろえる：オン':'面・辺にそろえる：オフ。外壁や床の、押した所にそのまま付きます'));buildPalette();};return b;};
  const q=op.querySelector('.qa');const a=mk('grid',SNP.grid&&SNP.edge,'基準点 '+(SNP.grid?'0.25m':'0.05m'),!SNP.edge?'使わない':SNP.grid?'オン':'オフ（細かく）'),b=mk('edge',SNP.edge,'面・辺にそろえる',SNP.edge?'オン':'オフ（直接付く）');
  if(q){op.insertBefore(a,q);op.insertBefore(b,q);}else{op.appendChild(a);op.appendChild(b);}};}
/* ==== 面ごとのテクスチャ（製造面の更新リストの13個目 2026-12-18。作者が1B・2B・3Aを選択）
   塗装の「何に塗る：面ごと」で、ブロックは面ごと（ひと続きの曲面は1つの面）、部屋の外壁はマスの段（下・中・上）ごとに、塗り（色・模様・材質・汚れ）を塗る。
   データ：ブロックは CFG.bk の fp＝[{d:ブロックの中での面の向き,v:塗り}]、外壁は SKIN の値の fb＝[下,中,上の塗り]。
   ブロック全体・外壁1枚全体を塗ると、その面ごとの塗りは消える ==== */
PTGT.face=['面ごと','ブロックの面・外壁の段'];
{const _t=ptTool;ptTool=function(){return PB.tgt==='face'?'facePaint':_t();};}
// 世界の向き → ブロックの中の向き（裏返し・左右対称の相手でも同じ値になる）
function bkLocalDir(B,w){const A=bkAxes(B);return[v3.dot(w,A.t),v3.dot(w,A.v)*(B.f?-1:1),v3.dot(w,A.n)].map(r3);}
function bkFaceSet(B){const col=shadeHex(B.c||CAB,0.97),F=bkFaces(B,col);let G=[];try{G=bkGroups(F,B);}catch(e){}return{col,F,G};}
// 向き d に一番近い面を含むまとまり（面）の番号
function bkFpGroup(B,S,d){const A=bkAxes(B),w=norm(v3.add(v3.add(v3.mul(A.t,d[0]),v3.mul(A.v,d[1]*(B.f?-1:1))),v3.mul(A.n,d[2])));let best=-1,bd=-2;
  S.G.forEach((g,gi)=>{for(const o of g.faces){const c=v3.dot(o.f.n,w);if(c>bd){bd=c;best=gi;}}});return bd>0.5?best:-1;}
{const _b=bkPart;bkPart=function(B,k){if(!Array.isArray(B.fp)||!B.fp.length)return _b(B,k);
  const S=bkFaceSet(B),{col,F,G}=S,ov=new Map();for(const e of B.fp){const gi=bkFpGroup(B,S,e.d);if(gi>=0&&e.v)ov.set(gi,e.v);}
  if(!ov.size)return _b(B,k);
  const inOv=new Set();const subs=[];
  ov.forEach((v,gi)=>{const g=G[gi],h=ptHex(v)||CAB,c2=shadeHex(h,0.97),fs=g.faces.map(o=>o.f);for(const f of fs){f.c=hx(c2);inOv.add(f);}
    const m=typeof v==='object'&&v.m&&v.m!=='plain'?v.m:null;const lk=m?bkLook(F,Object.assign({},B,{k:m}),c2,[g]):[];
    const sp={faces:fs.concat(lk)};if(typeof v==='object'&&v.p&&v.p!=='solid'){relMark(sp.faces,c2);patOver([sp],{c:v.c,p:v.p});}
    sp.dt=typeof v==='object'&&v.d?v.d:0;subs.push(sp);});
  const Gb=G.filter((g,gi)=>!ov.has(gi));const base={faces:F.filter(f=>!inOv.has(f)).concat(B.k&&B.k!=='plain'?bkLook(F,B,col,Gb):[])};
  if(B.pp&&B.pp.p&&B.pp.p!=='solid'&&B.pp.c){relMark(base.faces,col);patOver([base],B.pp);}base.dt=B.dd||0;
  const det=(B.d&&B.d.length)?bkDet(F,B,col,G):[];
  for(const sp of[base].concat(subs))for(const f of sp.faces)f.dt=sp.dt;for(const f of det)f.dt=B.dd||0;
  const p=partOf(base.faces.concat(...subs.map(s=>s.faces),det));p.bk=k;return p;};}
// ブロック全体を塗ると、面ごとの塗りは消える
const isKeep=v=>!!v&&typeof v==='object'&&(v.m==='keep'||v.d<0);   // 「今のまま」の塗りか（面ごとの塗りも、材質と汚れを残して色だけ変える）
{const _s=bkSetPaint;bkSetPaint=function(B,v){_s(B,v);if(!B)return;if(isKeep(v)&&Array.isArray(B.fp))B.fp=B.fp.map(e=>({d:e.d,v:ptKeep(v,e.v)}));else delete B.fp;};}
// 外壁1枚を塗る・元に戻すと、段ごとの塗りは消える
{const _w=ptWallSet;ptWallSet=function(c){const r=_w(c),v=PTAB()?ptBrush():null;if(c&&Array.isArray(c.fb)&&isKeep(v))c.fb=c.fb.map(e=>e?ptKeep(v,e):null);else if(c)delete c.fb;return r;};}
// 外壁の段に重ねる板（窓の所はあける）
const FBASE='#82643c';
function wsWinRect(wst){if(!wst||wst==='glacis')return null;const ws=WSHAPE[wst];if(!ws)return{t:[0.1,0.9],y:[0.8,2.0]};if(ws.t&&ws.y)return{t:ws.t,y:ws.y};if(ws.r)return{t:[0.5-ws.r,0.5+ws.r],y:[ws.yc-ws.r,ws.yc+ws.r]};return{t:[0.1,0.9],y:[0.8,2.0]};}
{const _e=extWall;extWall=function(out,i,j,k,g,R,wst,sk){const n0=out.length;const r=_e(out,i,j,k,g,R,wst,sk);
  if(sk&&Array.isArray(sk.fb)&&sk.fb.some(Boolean)){const y0=lvY(k),wr=wsWinRect(wst),mg=0.06;
    for(let b=0;b<3;b++){const v=sk.fb[b];if(!v)continue;const ya=y0+CABH*b/3+(b?0.004:0.01),yb=y0+CABH*(b+1)/3-(b<2?0.004:0.01);const P=[];
      const rect=(t0,t1,a,c)=>{if(t1-t0>0.02&&c-a>0.02)P.push(edgeSub(g,t0,t1,0.141,0.152,a,c,FBASE));};
      if(wr&&yb>y0+wr.y[0]-mg&&ya<y0+wr.y[1]+mg){const wa=y0+wr.y[0]-mg,wb=y0+wr.y[1]+mg,t0=Math.max(0,wr.t[0]-mg),t1=Math.min(1,wr.t[1]+mg);
        rect(0,t0,ya,yb);rect(t1,1,ya,yb);rect(t0,t1,ya,Math.min(yb,wa));rect(t0,t1,Math.max(ya,wb),yb);}
      else rect(0,1,ya,yb);
      if(!P.length)continue;paintApply(P,v);for(const p of P)out.push(p);}}
  return r;};}
// 塗る：ブロックはタップした面、外壁はタップした段。左右対称がオンなら反対側も
function facePaintTap(x,y){if(!editable()){toast('改造は都市の中でだけできます');return;}const v=ptBrush();
  const bh=bkPick(x,y),wh=pickWall(x,y,'r');
  if(bh&&(!wh||bh.t<=wh.t+0.02)){const B=CFG.bk[bh.k];if(!B)return;pushHist();const ks=[bh.k];if(BKS.mir){const mi=CFG.bk.findIndex((o,k)=>k!==bh.k&&o&&bkSame(o,bkMirror(B)));if(mi>=0)ks.push(mi);}
    const d=bkLocalDir(B,norm(bh.n));let n=0;
    for(const kk of ks){const O=CFG.bk[kk],S=bkFaceSet(O),gi=bkFpGroup(O,S,d);if(gi<0)continue;const on=e=>bkFpGroup(O,S,e.d)===gi,A0=Array.isArray(O.fp)?O.fp:[],e0=A0.find(on),fp=A0.filter(e=>!on(e));if(v)fp.push({d,v:ptKeep(v,e0?e0.v:{m:O.k,d:O.dd})});if(fp.length)O.fp=fp;else delete O.fp;n++;}
    changed(true);toast(n?(v?'ブロックの面を塗りました':'ブロックの面を元に戻しました'):'その面は塗れません');return;}
  if(wh){const b=clamp(Math.floor((wh.py-lvY(wh.k))/(CABH/3)),0,2),key=wh.i+','+wh.j+','+wh.d;pushHist();
    const keys=[key];if(BKS.mir){const mk=wh.d===0?wh.i+','+(W-1-wh.j)+',0':wh.i+','+(W-2-wh.j)+',1';if(mk!==key)keys.push(mk);}
    for(const kk of keys){if(!isRoomEdgeKey(wh.k,kk))continue;const c=Object.assign({},SKIN[wh.k].get(kk)||{});const fb=Array.isArray(c.fb)?c.fb.slice():[null,null,null];fb[b]=ptKeep(v,fb[b]||{m:c.m||Object.keys(WALLNAT).find(q=>WALLNAT[q]===(c.body||CFG.body)),d:c.d})||null;if(fb.some(Boolean))c.fb=fb;else delete c.fb;
      if(Object.keys(c).length)SKIN[wh.k].set(kk,c);else SKIN[wh.k].delete(kk);}
    changed(true);toast(`外壁の${['下','中','上'][b]}の段を${v?'塗りました':'元に戻しました'}`);return;}
  toast('大型ブロックの面か、部屋の外壁をタップしてください');}
function isRoomEdgeKey(k,key){const [i,j,d]=parseKey(key);const [[a,b],[c,e]]=edgeCells(i,j,d);const s1=surf(k,a,b),s2=surf(k,c,e);return(s1===1)!==(s2===1);}
{const _t=tap;tap=function(x,y,type){if(editMode==='ext'&&tool==='facePaint'){facePaintTap(x,y);return;}return _t(x,y,type);};}
// ③ 塗る の中身
{const _x=EXTTABS['塗装'];EXTTABS['塗装']=()=>{let h=_x();if(PB.tgt!=='face')return h;
  const T=`<button class="it${tool==='facePaint'?' on':''}" data-ptdo="1"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🖌</div>${PB.erase?'面を元に戻す':'面を塗る'}<small>ブロックの面・外壁の段をタップ</small></button>`
    +`<button class="it${PB.erase?' on':''}" data-perase="1"><div class="sw" style="background:linear-gradient(135deg,#6a6c48 50%,#c89a2a 50%)"></div>元の色<small>塗りを消す</small></button>`;
  const a=h.indexOf(SEP('③ 塗る')),j=h.indexOf(SEP('まとめて'));if(a<0||j<0)return h+T;return h.slice(0,a+SEP('③ 塗る').length)+T+h.slice(j);};}
/* ==== バンパー・後部を自由に動かす（製造面の更新リストの14個目 2026-12-18。作者が1A・2B・3Aを選択）
   「見る」でバンパー（前）・後部（後ろ）をタップすると選べ、つかんでドラッグすると水平に動く（基準点に吸い付く）。
   選んだときの小窓で、前後・左右・高さ（刻みと1m）、水平の向き・前後に傾ける・左右に傾ける、大きさ（×0.5〜×3）。項目ごとに「↺ 最初に」。
   前と後ろに1つずつのまま（3A）。データは CFG.endT＝{N:{o:[x,y,z],r:[向き,前後の傾き,左右の傾き],s},R:{...}}（見た目だけ。別の車両には引き継がない） ==== */
const endT=K=>CFG.endT&&CFG.endT[K]||null;
function endM(K,piv){const T=endT(K);if(!T)return null;const o=T.o||[0,0,0],r=T.r||[0,0,0],s=T.s||1,D=Math.PI/180;
  if(!o.some(v=>v)&&!r.some(v=>v)&&s===1)return null;
  let M=M4.ry(r[0]*D);if(r[1])M=M4.mul(M4.rz(-FRONT*r[1]*D),M);if(r[2])M=M4.mul(M4.rx(FRONT*r[2]*D),M);
  if(s!==1){const S=M4.id();S[0]=S[5]=S[10]=s;M=M4.mul(M,S);}
  return M4.mul(M4.tr(piv[0]+o[0],piv[1]+o[1],piv[2]+o[2]),M4.mul(M,M4.tr(-piv[0],-piv[1],-piv[2])));}
function endWrap(K,fn){return function(base,x,z0,z1,cl){const n0=base.length;const r=fn.apply(this,arguments);const P=base.slice(n0);
  if((endT(K)||{}).off){base.length=n0;return r;}
  for(const p of P)p.endK=K;const M=endM(K,[x,(cl+FY)/2,(z0+z1)/2]);if(M)xfParts(P,M);return r;};}
noseParts=endWrap('N',noseParts);rearParts=endWrap('R',rearParts);
const ENDN={N:'バンパー',R:'後部'};
function endHit(x,y){const [O,D]=bkRay(x,y);const ps=(VS&&VS.base||[]).filter(p=>p.endK);let best=null;for(const p of ps){const h=rayHit([p],O,D);if(h&&(!best||h.t<best.t)){best=h;best.K=p.endK;}}return best;}
let SELE=null;
function endEdit(fn,msg){if(!editable()){toast('改造は都市の中でだけできます');return;}if(!SELE)return;pushHist();CFG.endT=CFG.endT||{};const T=CFG.endT[SELE.K]=CFG.endT[SELE.K]||{};
  fn(T);if(T.o&&!T.o.some(v=>v))delete T.o;if(T.r&&!T.r.some(v=>v))delete T.r;if(T.s===1)delete T.s;if(!Object.keys(T).length)delete CFG.endT[SELE.K];
  changed(true);if(msg)toast(msg);selWinRender();}
{const _a=selActive;selActive=function(){if(SELE&&mode==='out'&&editMode==='ext')return true;return _a();};}
{const _t=tap;tap=function(x,y,type){
  if(mode==='out'&&editMode==='ext'&&!DRIVE.on&&tool==='select'&&!gearView()){const e=endHit(x,y);
    if(e){const it=pickItemRay(x,y),itT=it?PIRT:1e9,bk=bkPickB(x,y),bh=sgRay(x,y),wb=wpnBoxHit(x,y),near=v=>v!=null&&v<e.t-0.05;
      if(!near(it?itT:null)&&!near(bk?bk.t:null)&&!near(bh?bh.t:null)&&!near(wb?wb.t:null)){SELS=null;SELW=null;SELB=null;selSet.clear();selRect=null;SELE={K:e.K};showSel();return;}}}
  if(SELE)SELE=null;return _t(x,y,type);};}
{const _pt=pickTool;pickTool=function(k){if(k!=='select'&&SELE)SELE=null;return _pt(k);};}
{const _sw=switchTab;switchTab=function(n){if(SELE)SELE=null;return _sw(n);};}
{const w=adjWinEnsure();const ax=w.querySelector('.ax'),f=ax.onclick;ax.onclick=e=>{if(SELE){e.stopPropagation();SELE=null;showSel();return;}f(e);};}
{const _h=selWinHtml;selWinHtml=function(){if(!SELE)return _h();const T=endT(SELE.K)||{},o=T.o||[0,0,0],r=T.r||[0,0,0],s=T.s||1,st=SELSTEP,dg=v=>(v>0?'+':'')+v+'°';
  let h=`<div class="ahd">${ENDN[SELE.K]}（見た目だけ）</div>`+STEPROW();
  h+='<div class="ahd">動かす</div>'+SV('前後',fmtm(o[0]*FRONT)||'0m')+SB('ef:0,1','↑','前へ',st+'m')+SB('ef:0,-1','↓','後ろへ',st+'m')+SB('e0:o0','↺','最初に')
    +SV('左右',fmtm(o[2]*FRONT)||'0m')+SB('ef:2,-1','←','左へ',st+'m')+SB('ef:2,1','→','右へ',st+'m')+SB('e0:o2','↺','最初に')
    +SV('高さ',fmtm(o[1])||'0m')+SB('eh:-1','⇊','下げる','1m')+SB('ef:1,-1','↓','下げる',st+'m')+SB('ef:1,1','↑','上げる',st+'m')+SB('eh:1','⇈','上げる','1m')+SB('e0:o1','↺','最初に');
  h+='<div class="ahd">回す・傾ける</div>'+SV('水平の向き',dg(r[0]))+[-45,-15,-5,5,15,45].map(a=>SB('er:0,'+a,a<0?'⟲':'⟳',(a<0?'左へ':'右へ'),Math.abs(a)+'°')).join('')+SB('e0:r0','↺','最初に')
    +SV('前後に傾ける',dg(r[1]))+[-15,-5,5,15].map(a=>SB('er:1,'+a,a<0?'⤵':'⤴',a<0?'下へ':'上へ',Math.abs(a)+'°')).join('')+SB('e0:r1','↺','最初に')
    +SV('左右に傾ける',dg(r[2]))+[-15,-5,5,15].map(a=>SB('er:2,'+a,a<0?'↙':'↘',a<0?'左へ':'右へ',Math.abs(a)+'°')).join('')+SB('e0:r2','↺','最初に');
  h+='<div class="ahd">大きさ</div>'+SV('倍率','×'+s)+SB('es:-1','−','小さく')+SB('es:1','＋','大きく')+SB('e0:s','↺','最初に');
  h+='<div class="ahd">まとめて</div>'+SB('e0:all','↺','全部を最初に')+`<div style="flex-basis:100%;font-size:12px;opacity:.8;margin:2px 0">つかんでドラッグすると水平に動きます（基準点に吸い付きます）。形は「🚚 前後」のタブで選びます。</div>`;
  return h;};}
{const _b=selWinBind;selWinBind=function(ab){if(!SELE)return _b(ab);ab.querySelectorAll('[data-sx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx;
  if(v.startsWith('st:')){SELSTEP=+v.slice(3);selWinRender();return;}
  if(v.startsWith('ef:')){const [a,d]=v.slice(3).split(',').map(Number);endEdit(T=>{const o=(T.o||[0,0,0]).slice();o[a]=r3(clamp(o[a]+d*(a===1?1:FRONT)*SELSTEP,-6,a===1?8:6));T.o=o;});return;}
  if(v.startsWith('eh:')){const d=+v.slice(3);endEdit(T=>{const o=(T.o||[0,0,0]).slice();o[1]=r3(clamp(o[1]+d,-6,8));T.o=o;});return;}
  if(v.startsWith('er:')){const [a,d]=v.slice(3).split(',').map(Number);endEdit(T=>{const r=(T.r||[0,0,0]).slice();r[a]=a===0?((r[a]+d+540)%360)-180:clamp(r[a]+d,-90,90);T.r=r;});return;}
  if(v.startsWith('es:')){const d=+v.slice(3);endEdit(T=>{let i=SELSC.indexOf(T.s||1);if(i<0)i=4;T.s=SELSC[clamp(i+d,0,SELSC.length-1)];});return;}
  if(v.startsWith('e0:')){const w=v.slice(3);endEdit(T=>{if(w==='all'){delete T.o;delete T.r;delete T.s;return;}if(w==='s'){delete T.s;return;}const a=+w[1];const A=(w[0]==='o'?T.o:T.r);if(A){const B=A.slice();B[a]=0;if(w[0]==='o')T.o=B;else T.r=B;}},'最初に戻しました');return;}});};}
{const _r=selWinRender;selWinRender=function(){_r();if(!SELE)return;const aw=document.getElementById('adjWin'),t=aw&&aw.querySelector('.at');if(t)t.textContent='⚙ 選んだ物：'+ENDN[SELE.K];};}
// 選んだ物を黄色い枠で囲む
{const _f=floorMarkParts;floorMarkParts=function(){const out=_f();if(!SELE)return out;const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];let any=false;
  for(const p of (VS&&VS.base||[]))if(p.endK===SELE.K)for(const f of p.faces||[])for(const v of f.v||[]){any=true;for(let i=0;i<3;i++){b[i]=Math.min(b[i],v[i]);b[i+3]=Math.max(b[i+3],v[i]);}}
  if(any){const c='#ffd84a',w=0.04,[x0,y0,z0,x1,y1,z1]=b;for(const [ya] of[[y0],[y1]]){out.push(boxPart(x0,ya-w,z0-w,x1,ya+w,z0+w,c,{em:1}));out.push(boxPart(x0,ya-w,z1-w,x1,ya+w,z1+w,c,{em:1}));out.push(boxPart(x0-w,ya-w,z0,x0+w,ya+w,z1,c,{em:1}));out.push(boxPart(x1-w,ya-w,z0,x1+w,ya+w,z1,c,{em:1}));}
    for(const x of[x0,x1])for(const z of[z0,z1])out.push(boxPart(x-w,y0,z-w,x+w,y1,z+w,c,{em:1}));}
  return out;};}
// つかんでドラッグ：つかんだ高さの水平な面で動かし、基準点に吸い付く
{const _s=sgrabStart;sgrabStart=function(x,y){if(mode!=='out'||editMode!=='ext'||gearView()||!editable())return _s(x,y);const e=endHit(x,y);if(!e)return _s(x,y);
  const it=pickItemRay(x,y),itT=it?PIRT:1e9,bk=bkPickB(x,y),bh=sgRay(x,y);if(itT<e.t-0.05||(bk&&bk.t<e.t-0.05)||(bh&&bh.t<e.t-0.05))return _s(x,y);
  const T=endT(e.K)||{};sgrab={kind:'end',K:e.K,y:e.P[1],P0:e.P.slice(),o0:(T.o||[0,0,0]).slice(),snap:snapshot(),moved:false};SELE={K:e.K};SELS=null;SELW=null;SELB=null;selSet.clear();showSel();
  toast(`「${ENDN[e.K]}」をつかみました。ドラッグで動かします`);return true;};}
{const _m=sgrabMove;sgrabMove=function(x,y){const g=sgrab;if(!g||g.kind!=='end')return _m(x,y);const [O,D]=bkRay(x,y);if(Math.abs(D[1])<1e-4)return;const t=(g.y-O[1])/D[1];if(!(t>0))return;
  const P=v3.add(O,v3.mul(D,t)),st=SNSTEP(),G=v=>Math.round(v/st)*st;const o=[G(g.o0[0]+P[0]-g.P0[0]),g.o0[1],G(g.o0[2]+P[2]-g.P0[2])].map(v=>r3(clamp(v,-6,8)));
  CFG.endT=CFG.endT||{};const T=CFG.endT[g.K]=CFG.endT[g.K]||{};if(T.o&&T.o[0]===o[0]&&T.o[2]===o[2])return;T.o=o;g.moved=true;changed(true);};}
{const _v=vehUiReset;vehUiReset=function(){SELE=null;return _v.apply(this,arguments);};}
/* ==== 降車ハッチ・昇降部を部屋の境やブロックにも（製造面の更新リストの16個目 2026-12-18。作者が1A・2B・3Bを選択）
   1A：降車ハッチは2階より上の部屋の外壁（外がバルコニー・甲板・空中）にも付く。ランプと段は、外の下にある屋根・甲板か地面まで伸びる（DHDROP） ==== */
var DHDROP=null;
function dhWhyUp(k,i,j,d,w){for(const [a,b,dd] of doorMembers(i,j,d,w)){const [[p,q],[r,t]]=edgeCells(a,b,dd);const s1=surf(k,p,q),s2=surf(k,r,t);
    if((s1===1)===(s2===1))return w>1?`幅${w}マスが部屋の外壁に入りきりません`:'降車ハッチは部屋の外壁に置きます';
    const [ri,rj]=s1===1?[p,q]:[r,t];if(AFD[k]&&AFD[k][rj*L+ri])return'装甲床の縁には付けられません';
    const ex=EDG[k]&&EDG[k].get(a+','+b+','+dd);if(ex&&ex.t==='window')return'窓のある所には付けられません';}
  return'';}
function dhDropAt(k,i,j,d){const [[p,q],[r,t]]=edgeCells(i,j,d);const [oi,oj]=surf(k,p,q)===1?[r,t]:[p,q];if(surf(k,oi,oj))return 0;
  for(let kk=k-1;kk>=0;kk--){const s=surf(kk,oi,oj);if(s===1)return lvY(k)-lvY(kk+1);if(s)return lvY(k)-lvY(kk);}return lvY(k);}
{const _d=doorDesign;doorDesign=function(out,g,y0,st,mode,T,pan,key){if(!(typeof st==='string'&&st.startsWith('dh_')&&key))return _d.apply(this,arguments);
  const m=/^(\d+):(-?\d+),(-?\d+),(\d)$/.exec(key);if(!m||+m[1]===0)return _d.apply(this,arguments);
  DHDROP=Math.max(0.05,dhDropAt(+m[1],+m[2],+m[3],+m[4]));try{return _d.apply(this,arguments);}finally{DHDROP=null;}};}
/* 3B：床のハッチ。梯子のふたに「床のハッチ（平ら）」を足し、構造の「床のハッチ」で置くと、そのふたの梯子になる。
   上の階の床（部屋の中でも屋根でも）に、床と平らな閉じたふたを描き、乗組員は梯子で上り下りする（今の梯子と同じ通り道） */
LIDS.push(['flat','床のハッチ（平ら）']);const LIDFLAT=LIDS.length-1;
ITEMS.floorhatch=Object.assign({},ITEMS.ladder,{name:'床のハッチ'});
function fhConv(it){if(it&&it.t==='floorhatch'){it.t='ladder';it.lid=LIDFLAT;}return it;}
{const _p=preApply;preApply=function(it){fhConv(it);return _p(it);};}
{const _r=rebuildOcc;rebuildOcc=function(){for(const o of items)fhConv(o);return _r();};}
{const _l=ladderTop;ladderTop=function(o,out){if((o.lid||0)!==LIDFLAT)return _l(o,out);const k=o.lv+1;if(!surf(k,o.i,o.j))return;const y=lvY(k),P=p=>{p.item=o.id;out.push(p)};
  const W2=(a,b)=>{const g=l2g(o,a,b);return g2w(g[0],g[1])};const B=(a0,y0,b0,a1,y1,b1,col,opt)=>{const w0=W2(a0,b0),w1=W2(a1,b1);P(boxPart(Math.min(w0[0],w1[0]),y+y0,Math.min(w0[1],w1[1]),Math.max(w0[0],w1[0]),y+y1,Math.max(w0[1],w1[1]),col,opt));};
  const col='#6e6a4c',dk='#3a382c';
  for(const [a0,b0,a1,b1] of[[0.08,0.08,0.92,0.13],[0.08,0.87,0.92,0.92],[0.08,0.13,0.13,0.87],[0.87,0.13,0.92,0.87]])B(a0,0,b0,a1,0.03,b1,'#5a5844',{top:'#e0b020'});
  B(0.13,0.005,0.13,0.87,0.035,0.87,col,{top:mixHex(col,'#ffffff',0.06)});
  for(let a=0.2;a<0.82;a+=0.12)B(a,0.035,0.2,a+0.06,0.045,0.8,shadeHex(col,0.85));
  B(0.4,0.035,0.78,0.6,0.06,0.83,dk);for(const a of[0.2,0.72])B(a,0.03,0.13,a+0.08,0.06,0.18,dk);}}
/* 2B：ブロックの面・装甲床の横・外壁の表面に付けた「上り下りできる」昇降部（はしご類5種類）も、乗組員の通り道にする。
   はしごの下の端の高さにある床（部屋・甲板・屋根）と、上の端の高さにある床を、はしごの前（外側0.6m）か後ろの近いマスで探してつなぐ */
let BSLAD=[],BSLADK='';
function bsLadders(){const out=[];if(!Array.isArray(CFG.bs))return out;CFG.bs.forEach((s,q)=>{const E=EDGET[s.e],W0=E&&E.warm!=null&&WARM[E.warm];if(!W0||!W0.climb)return;
  const w=BSW.find(x=>x.q===q);if(!w)return;let y0=1e9,y1=-1e9,c=[0,0,0],n=0;for(const p of VS_BK){if(p.bsq!==q)continue;for(const f of p.faces||[])for(const v of f.v||[]){y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);c[0]+=v[0];c[2]+=v[2];n++;}}
  if(!n)return;let N=s.N?norm(s.N):[c[0]/n-w.P[0],0,c[2]/n-w.P[2]];N=[N[0],0,N[2]];const l=Math.hypot(N[0],N[2]);if(l<1e-3)return;N=[N[0]/l,0,N[2]/l];
  out.push({q,P:w.P.map(r3),N:N.map(r3),y0:r3(y0),y1:r3(y1)});});return out;}
function bsLadderLinks(link){const near=(y,k,tol)=>Math.abs(lvY(k)-y)<tol;const cell=(P,N,o)=>[Math.floor(P[0]+N[0]*o+L/2),Math.floor(P[2]+N[2]*o+W/2)];
  for(const d of BSLAD){let a=null,b=null,ka=-1;
    for(let k=0;k<NLV&&a==null;k++){if(!near(d.y0,k,0.8))continue;for(const o of[0.6,1.1,0.2]){const [i,j]=cell(d.P,d.N,o);if(inB(i,j)&&walkable(k,i,j)){a=NID(k,i,j);ka=k;break;}}}
    if(a==null)continue;
    for(let k=NLV-1;k>ka&&b==null;k--){if(!near(d.y1,k,0.9))continue;for(const o of[0.6,-0.6,1.1,-1.1,0.2]){const [i,j]=cell(d.P,d.N,o);if(inB(i,j)&&walkable(k,i,j)){b=NID(k,i,j);break;}}}
    if(b==null)continue;link(a,b,'climb',[]);link(b,a,'climb',[]);}}
{const _w=wallLadderLinks;wallLadderLinks=function(link){_w(link);try{bsLadderLinks(link);}catch(e){console.warn(e);}};}
{const _b=blocksAll;blocksAll=function(base){_b(base);try{BSLAD=bsLadders();const k=JSON.stringify(BSLAD);if(k!==BSLADK){BSLADK=k;rebuildOcc();}}catch(e){console.warn(e);}};}
{const _m=makeThumb;makeThumb=function(t){if(t!=='floorhatch')return _m(t);const it={id:-9,t:'ladder',i:0,j:0,r:0,lv:0,lid:LIDFLAT};const parts=[];const sc=CRANES.slice();buildItemParts(it,parts);CRANES.length=0;CRANES.push(...sc);
  const s0=surf;surf=()=>3;try{ladderTop(it,parts);}finally{surf=s0;}const o=g2w(0,0);return thumbFromParts(parts,o[0]+0.5,FY,o[1]+0.5);};}
/* ==== 丸い大きなライト（パーツと造形の追加の1つ目 2026-12-18。作者が1A・2A・3A・4Aを選択）
   「装甲・灯り・装置」の灯りに4種類：丸い前照灯・大きな探照灯・丸いフォグランプ・4連の丸いライト。
   大きさは小・中・大（直径およそ0.4・0.8・1.5m）を「⚙ 調整」で選ぶ。中・大は ATTS の見えない名前（_m・_l）で持つ。光って見えるだけ ==== */
const RLT={rhead:'丸い前照灯',rsearch:'大きな探照灯',rfog:'丸いフォグランプ',rquad:'4連の丸いライト'},RLSZN={s:'小',m:'中',l:'大'},RLF={s:1,m:2,l:3.75};
let RLSZ='s';
for(const [k,n] of Object.entries(RLT)){ATTS[k]={name:n,band:'top',light:1,lc:k==='rfog'?'na':'day',wt:0.06};
  for(const z of['m','l'])Object.defineProperty(ATTS,k+'_'+z,{value:{name:n+'（'+RLSZN[z]+'）',band:'top',light:1,lc:ATTS[k].lc,wt:0.06*RLF[z]*RLF[z]},enumerable:false,writable:true,configurable:true});
  EDGET['tAtt_'+k]={name:n,layer:'att',st:k,tabs:['屋外'],ext:1};for(const z of['m','l'])EDGET['tAtt_'+k+'_'+z]={name:n+'（'+RLSZN[z]+'）',layer:'att',st:k+'_'+z,tabs:[],ext:1};}
const rlParse=ty=>{const m=/^(rhead|rsearch|rfog|rquad)(?:_([ml]))?$/.exec(ty||'');return m?{k:m[1],z:m[2]||'s'}:null;};
function rlBuild(out,k,f,S,H,col,dark,mid){const lit=mixHex(col,'#ffffff',0.3),chrome='#b8bcc0',P=p=>{out.push(p);return p;};
  const beam=(p,g)=>{p.beam=H.n;p.gc=hx(col).join(',');p.glow=g;return p;};const hAt=c=>{const q=S.p(0,0,c);return mkFrame(q,H.t,H.u,H.n);};
  const bolt=(fr,a,b,c)=>P(fr.box(a-0.014,a+0.014,b-0.014,b+0.014,c,c+0.012,'#8a8e90'));
  const plate=(w,h)=>{P(S.box(-w,w,-h,h,0,0.03,mid));for(const [a,b] of[[-w+0.035,-h+0.035],[w-0.035,-h+0.035],[-w+0.035,h-0.035],[w-0.035,h-0.035]])bolt(S,a,b,0.03);};
  // 丸い灯具1つ（h の座標で、中心 (x,y)、前は z0〜z1、半径 R）
  const ringB=(h,x,y,R,z,n,col)=>{for(let q=0;q<n;q++){const a=q/n*Math.PI*2,c=Math.cos(a)*R,d=Math.sin(a)*R;P(h.cyl(x+c,y+d,z,x+c,y+d,z+0.016,0.016,6,col||'#8a8e90'));}};
  // 丸い灯具1つ（h の座標で、中心 (x,y)、前は z0〜z1、半径 R）。胴・後ろの段の蓋・補強の輪・縁の金属環とボルト・フレネルの同心の輪・反射板・電球・配線の口
  const lamp=(h,x,y,R,z0,z1,body,o)=>{o=o||{};const n=R>0.3?28:18,rt=0.035*Math.max(1,f*0.6),L=z1-z0,bd=shadeHex(body,0.8);
    P(h.cyl(x,y,z0+L*0.25,x,y,z1,R,n,body));P(h.cyl(x,y,z0+L*0.08,x,y,z0+L*0.25,R*0.9,n,bd));P(h.cyl(x,y,z0,x,y,z0+L*0.08,R*0.7,n,shadeHex(body,0.7)));
    P(h.cyl(x,y,z0-0.02,x,y,z0,R*0.35,n,dark));for(const t of[0.45,0.7])P(h.cyl(x,y,z0+L*t,x,y,z0+L*t+Math.min(0.03,L*0.06),R*1.03,n,bd));
    // 縁：金属環・内側の黒い溝・ボルト
    P(h.cyl(x,y,z1-0.01,x,y,z1+rt,R*1.07,n,chrome));P(h.cyl(x,y,z1+rt,x,y,z1+rt+0.004,R*0.93,n,'#1a1a18'));ringB(h,x,y,R*1.0,z1+rt,R>0.25?16:R>0.14?10:6);
    // レンズ：反射板の明るさの違う同心の輪で、フレネルの模様に
    const zl=z1+rt+0.004;P(beam(h.cyl(x,y,zl,x,y,zl+0.006,R*0.9,n,lit,{em:1}),o.g||1));
    const rings=R>0.25?5:R>0.12?4:3;for(let q=1;q<=rings;q++){const rr=R*0.9*(1-q/(rings+1)),c=q%2?mixHex(lit,'#ffffff',0.1):shadeHex(lit,0.98);P(h.cyl(x,y,zl+0.006+q*0.0015,x,y,zl+0.0075+q*0.0015,rr,n,c,{em:1}));}
    P(h.cyl(x,y,zl+0.014,x,y,zl+0.03,R*0.12,10,'#ffffff',{em:1}));P(h.cyl(x,y,zl+0.03,x,y,zl+0.036,R*0.16,10,chrome));
    // 前面の細い格子（プリズムの筋）
    if(!o.guard&&R>0.12){const k=R>0.3?5:3;for(let q=-k;q<=k;q++){const t=q/(k+1)*R*0.9,hw=Math.sqrt(Math.max(0,(R*0.9)**2-t*t));P(h.box(x-hw,x+hw,y+t-0.0025,y+t+0.0025,zl+0.006,zl+0.009,mixHex(lit,'#000000',0.12),{em:1}));}}
    // 後ろの配線の口とケーブル
    P(h.cyl(x+R*0.5,y-R*0.5,z0+L*0.2,x+R*0.5,y-R*0.5-0.05-R*0.2,z0+L*0.2,0.025,8,dark));
    if(o.hood){const m=17,th=0.025*Math.max(1,f*0.7);for(let q=0;q<m;q++){const a=Math.PI*(0.04+q*0.92/(m-1)),c=Math.cos(a),s=Math.sin(a),w=R*1.14*Math.PI*0.92/(m-1)*1.3,rr=R*1.1;
      const cx=x+c*rr,cy=y+s*rr,T=[-s,c,0];const fr=mkFrame(h.p(cx,cy,0),[h.t[0]*T[0]+h.u[0]*T[1],h.t[1]*T[0]+h.u[1]*T[1],h.t[2]*T[0]+h.u[2]*T[1]],[h.t[0]*c+h.u[0]*s,h.t[1]*c+h.u[1]*s,h.t[2]*c+h.u[2]*s],h.n);
      P(fr.box(-w/2,w/2,0,th,z1,z1+R*0.5*(0.7+0.3*s),dark));if(q%4===2)P(fr.box(-0.012,0.012,th,th+0.012,z1+R*0.2,z1+R*0.2+0.024,'#8a8e90'));}}
    if(o.guard){const zg=zl+0.04;{const m=24;for(let q=0;q<m;q++){const a0=q/m*Math.PI*2,c=Math.cos(a0),sn=Math.sin(a0),w=R*0.96*Math.PI*2/m*0.6;const fr=mkFrame(h.p(x+c*R*0.96,y+sn*R*0.96,0),[h.t[0]*-sn+h.u[0]*c,h.t[1]*-sn+h.u[1]*c,h.t[2]*-sn+h.u[2]*c],[h.t[0]*c+h.u[0]*sn,h.t[1]*c+h.u[1]*sn,h.t[2]*c+h.u[2]*sn],h.n);P(fr.box(-w,w,-0.02,0.02,zg,zg+0.025,dark));}}
      for(const t of[-0.6,-0.3,0,0.3,0.6]){const hw=R*0.92*Math.sqrt(1-t*t);P(h.box(x-hw,x+hw,y+t*R*0.92-0.01,y+t*R*0.92+0.01,zg+0.005,zg+0.025,dark));}
      for(const t of[-0.45,0.45]){const hh=R*0.92*Math.sqrt(1-t*t);P(h.box(x+t*R*0.92-0.01,x+t*R*0.92+0.01,y-hh,y+hh,zg+0.005,zg+0.025,dark));}
      for(const a of[0.25,0.75,1.25,1.75])ringB(h,x+Math.cos(a*Math.PI)*R*0.96-x+x,y,0,zg+0.02,1);}
    if(o.fins){const nf=R>0.25?6:4;for(let q=0;q<nf;q++){const z=z0+L*(0.3+q*0.6/nf);P(h.cyl(x,y,z,x,y,z+0.02,R*1.14,n,dark));}
      for(let q=0;q<8;q++){const a=q/8*Math.PI*2;P(h.box(x+Math.cos(a)*R*0.98-0.015,x+Math.cos(a)*R*0.98+0.015,y+Math.sin(a)*R*0.98-0.015,y+Math.sin(a)*R*0.98+0.015,z0+L*0.3,z1-0.02,bd));}}};
  const knob=(h,x,y,z,ax)=>{P(h.cyl(x,y,z,x+ax*0.05,y,z,0.035,10,'#1a1a18'));for(let q=0;q<6;q++){const a=q/6*Math.PI*2;P(h.box(x+ax*0.05,x+ax*0.065,y+Math.cos(a)*0.035-0.008,y+Math.cos(a)*0.035+0.008,z+Math.sin(a)*0.035-0.008,z+Math.sin(a)*0.035+0.008,'#1a1a18'));}};
  const label=(h,x,y,z,w)=>{P(h.box(x-w,x+w,y-w*0.4,y+w*0.4,z,z+0.004,'#c8c4b0'));P(h.box(x-w*0.8,x+w*0.8,y-w*0.06,y+w*0.06,z+0.004,z+0.006,'#3a3a36'));P(h.box(x-w*0.8,x+w*0.3,y+w*0.15,y+w*0.22,z+0.004,z+0.006,'#c84030'));};
  if(k==='rhead'){const R=0.2*f,yc=R*0.9;plate(R*0.9+0.05,R*0.6+0.05);P(S.box(-R*0.5,R*0.5,-0.06*f,0.04*f,0.03,0.06*f+0.03,mid));const h=hAt(0.06*f+0.03);
    // U字の腕で胴を両側から挟む
    for(const sx of[-1,1]){P(h.box(sx*(R+0.04*f)-0.025*f,sx*(R+0.04*f)+0.025*f,-0.02*f,yc,-0.05*f,0.05*f,dark));knob(h,sx*(R+0.065*f),yc,0,sx);}
    P(h.box(-(R+0.065*f),R+0.065*f,-0.05*f,-0.0,-0.05*f,0.05*f,dark));lamp(h,0,yc,R,-0.08*f,0.16*f,shadeHex(CAB,0.75),{hood:1,g:1.0});
    label(h,0,yc-R*0.55,-0.08*f+0.001-0.0,R*0.25);P(h.box(-0.02,0.02,-0.05*f,yc-R*0.9,-0.12*f,-0.08*f,'#1a1a18'));}
  else if(k==='rsearch'){const R=0.3*f,L0=-0.24*f,L1=0.26*f,yc=R+0.16*f;plate(R*0.75+0.06,R*0.55+0.06);P(S.box(-0.08*f,0.08*f,-0.08*f,0.08*f,0.03,0.08*f+0.03,dark));
    const h=hAt(0.08*f+0.03);P(h.cyl(0,-0.03*f,-0.04*f,0,0.04*f,-0.04*f,R*0.6,24,dark));ringB(h,0,0.04*f,0,0,1);
    for(let q=0;q<10;q++){const a=q/10*Math.PI*2;P(h.cyl(Math.cos(a)*R*0.52,0.04*f,-0.04*f+Math.sin(a)*R*0.52,Math.cos(a)*R*0.52,0.055*f,-0.04*f+Math.sin(a)*R*0.52,0.014,6,'#8a8e90'));}
    P(h.cyl(0,0.04*f,-0.04*f,0,0.08*f,-0.04*f,R*0.5,24,mid));P(h.box(-R*0.3,R*0.3,-0.03*f,0.03*f,-R*0.62,-R*0.45,'#4a4c48'));label(h,0,0,-R*0.62-0.0,R*0.15);
    for(const sx of[-1,1]){const xa=sx*(R+0.05*f);P(h.box(xa-0.035*f,xa+0.035*f,0.08*f,yc+0.05*f,-0.1*f,0.03*f,'#5a5a54'));P(h.box(xa-0.04*f,xa+0.04*f,0.08*f,0.14*f,-0.12*f,0.05*f,dark));
      P(h.cyl(sx*(R+0.01*f),yc,-0.035*f,sx*(R+0.09*f),yc,-0.035*f,0.065*f,14,dark));knob(h,sx*(R+0.09*f),yc,-0.035*f,sx);}
    P(h.box(-(R+0.09*f),R+0.09*f,0.08*f,0.12*f,-0.1*f,0.03*f,'#5a5a54'));
    lamp(h,0,yc,R,L0,L1,'#5a5a54',{fins:1,g:1.2});
    // 後ろの取っ手・横の握り・上の照準
    P(h.box(-0.025*f,0.025*f,yc+R,yc+R+0.09*f,L0+0.04*f,L0+0.07*f,dark));P(h.box(-0.13*f,0.13*f,yc+R+0.09*f,yc+R+0.12*f,L0+0.03*f,L0+0.08*f,dark));
    for(const sx of[-1,1]){P(h.box(sx*R*0.55-0.02,sx*R*0.55+0.02,yc-R-0.08*f,yc-R,L0+0.05*f,L0+0.09*f,dark));}
    P(h.box(-0.03,0.03,yc+R,yc+R+0.05*f,L1-0.12*f,L1-0.02*f,dark));P(h.cyl(0,yc+R+0.07*f,L1-0.14*f,0,yc+R+0.07*f,L1,0.025*f,10,'#2a2a28'));}
  else if(k==='rfog'){const R=0.16*f;plate(R+0.06,R*0.75+0.05);const h=hAt(0.03);P(h.box(-R*0.95,R*0.95,-0.04*f,0.03*f,0,0.07*f,dark));for(const sx of[-1,1])ringB(h,sx*R*0.8,0,0,0.07*f,1);
    P(h.box(-0.03*f,0.03*f,-R*0.75,-0.04*f,0.02*f,0.06*f,'#1a1a18'));lamp(h,0,0,R,0.03*f,0.12*f,'#2e2e2a',{guard:1,g:0.8});}
  else if(k==='rquad'){const R=0.11*f,sp=R*2.5;plate(sp*1.7,0.09*f+0.02);for(const x of[-sp*1.2,sp*1.2]){P(S.box(x-0.03*f,x+0.03*f,-0.05*f,0.05*f,0.03,0.12*f+0.03,dark));P(S.box(x-0.05*f,x+0.05*f,-0.07*f,0.07*f,0.03,0.05,mid));}
    const h=hAt(0.12*f+0.03);P(h.box(-sp*2.1,sp*2.1,-0.045*f,0.03*f,-0.045*f,0.045*f,dark));for(const sx of[-1,1])P(h.box(sx*sp*2.1-0.03*f,sx*sp*2.1+0.03*f,-0.06*f,R*2.3,-0.05*f,0.05*f,dark));
    P(h.box(-sp*2.1,sp*2.1,R*2.2,R*2.2+0.035*f,-0.04*f,0.14*f,dark));P(h.box(-sp*0.5,sp*0.5,-0.11*f,-0.045*f,-0.05*f,0.04*f,'#4a4c48'));label(h,0,-0.078*f,0.04*f,sp*0.3);
    P(h.cyl(-sp*2.0,-0.02*f,-0.05*f,sp*2.0,-0.02*f,-0.05*f,0.02*f,8,'#1a1a18'));
    for(let q=0;q<4;q++){const x=(q-1.5)*sp;P(h.box(x-0.022*f,x+0.022*f,0.03*f,R*0.45,-0.025*f,0.025*f,dark));knob(h,x+R*1.05,R*1.05,0,1);lamp(h,x,R*1.05,R,-0.05*f,0.09*f,'#2e2e2a',{g:0.9});}}}
{const _a=attBuild;attBuild=function(out,ty,S,H,lc){const r=rlParse(ty);if(!r)return _a.apply(this,arguments);
  const col=lcHex(lc||ATTS[ty].lc);rlBuild(out,r.k,RLF[r.z],S,H,col,'#2a2a28','#3a3a36');};}
// 大きさの選び方（「⚙ 調整」に出る）。丸いライトを選んでいるときは、選んだ大きさの道具に切り替える
const rlTool=k=>{const r=rlParse((EDGET[k]||{}).st);return r?'tAtt_'+r.k+(RLSZ==='s'?'':'_'+RLSZ):k;};
const rlRow=()=>SEP('丸いライトの大きさ')+Object.entries(RLSZN).map(([z,n])=>`<button class="it${RLSZ===z?' on':''}" data-rlsz="${z}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${'●'.repeat({s:1,m:2,l:3}[z])}</div>${n}<small>直径${{s:0.4,m:0.8,l:1.5}[z]}m</small></button>`).join('');
{const _w=EXTTABS['壁の装甲'];EXTTABS['壁の装甲']=function(){const h=_w.apply(this,arguments);const i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+rlRow()+h.slice(i):h+rlRow();};}
{const _p=pickTool;pickTool=function(k){const r=_p.apply(this,arguments);const t2=rlTool(k);if(t2!==k){tool=t2;}return r;};}
{const _u=updPal;updPal=function(){_u();const r=rlParse((EDGET[tool]||{}).st);if(r)document.querySelectorAll('#pal [data-tool="tAtt_'+r.k+'"]').forEach(b=>b.classList.add('on'));};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-rlsz]').forEach(b=>b.onclick=e=>{e.stopPropagation();RLSZ=b.dataset.rlsz;
  if(rlParse((EDGET[tool]||{}).st))tool=rlTool(tool);buildPalette();toast('丸いライトの大きさを「'+RLSZN[RLSZ]+'」にしました');});updPal();};}
// 付けた丸いライトを「見る」で選んだときの小窓に、大きさの行（左右対称の相手も一緒）
{const _h=bsFineHtml;bsFineHtml=function(s,isW){let h=_h.apply(this,arguments);const r=s&&rlParse((EDGET[s.e]||{}).st);if(!r)return h;
  return `<div class="ahd">大きさ</div>`+SV('大きさ',RLSZN[r.z])+Object.entries(RLSZN).map(([z,n])=>`<button class="it${r.z===z?' on':''}" data-rlset="${z}">${n}<small>直径${{s:0.4,m:0.8,l:1.5}[z]}m</small></button>`).join('')+`<button class="it" data-rlset="s"><div style="font-size:15px;line-height:18px;margin-bottom:1px">↺</div>最初に</button>`+h;};}
{const _b=bsFineBind;bsFineBind=function(ab,getQ){_b.apply(this,arguments);ab.querySelectorAll('[data-rlset]').forEach(b=>b.onclick=e=>{e.stopPropagation();const z=b.dataset.rlset;const q=getQ();if(q==null)return;
  bsFineEdit(q,s=>{const r=rlParse((EDGET[s.e]||{}).st);if(r)s.e='tAtt_'+r.k+(z==='s'?'':'_'+z);},'大きさを「'+RLSZN[z]+'」にしました');});};}
/* ==== 4×4以上のコンテナ・カーゴ（パーツと造形の追加の2つ目 2026-12-18） ====
   大きさ4つ（4×4・4×8・6×8・8×8）×形10種類。「積荷」タブには形ごとに1つ（4×4）だけ並べ、大きさは「⚙ 調整」の「大型コンテナの大きさ」で選ぶ（ほかの大きさは隠れた名前 bc_形_大きさ）。
   積める量は広さと高さに合わせて増える（今の2×1の箱を1として、横×奥行き÷2×高さ÷0.96）。重ねない（1段） */
const BCSZ=[[4,4,2.4],[4,8,2.6],[6,8,2.9],[8,8,2.9]],BCSZN=['4×4','4×8','6×8','8×8'];let BCZ=0;
const BCK={dry:['大型コンテナ','#c8433a',''],reefer:['大型の冷凍コンテナ','#e2e2dc',''],opentop:['大型の屋根なしコンテナ','#3f68b8',''],vent:['大型の通気孔付きコンテナ','#8a5a3a',''],
  flatrack:['大型のフラットラック','#c9a13a',''],sidedoor:['大型の横開きコンテナ','#2f6e5a',''],module:['貨物モジュール','#d8d4c4',''],canvas:['幌付きの大型荷台','#5a6a48',''],
  tank:['大型の液体タンク','#c8c8c0','liquid'],hopper:['大型のばら積みホッパー','#4a6e8a','bulk']};
for(const [lk,[n,col,kind]] of Object.entries(BCK))BCSZ.forEach(([w,d,h],z)=>{const a=w*d/2*(h/0.96);
  const C={h,max:1,big:1,mul:kind==='liquid'?16*a:kind==='bulk'?8*a:a};if(kind)C.kind=kind;else C.look=lk;if(kind==='bulk')C.look='hatch';
  ITEMS['bc_'+lk+'_'+z]={name:n,cat:'屋外',tab:'積荷',w,d,col,wt:(kind==='liquid'?3.2:2)*a/2.5,pw:0,cf:0,special:'container',cargo:C,hide:z?1:0,bc:lk,bcz:z};});
const bcOf=t=>{const d=ITEMS[t];return d&&d.bc?d:null;};
// 描き方：形ごと。ほかの形は今の箱の描き方を大きさに合わせて使う
{const _s=specialParts;specialParts=function(it,base,out){const d=bcOf(it.t);if(!d)return _s.apply(this,arguments);
  const [fw,fd]=fp(it);const w0=g2w(it.i,it.j),x0=w0[0],z0=w0[1],x1=x0+fw,z1=z0+fd,H=d.cargo.h,a=[x0+0.05,base,z0+0.05,x1-0.05,base+H-0.02,z1-0.05];
  const col=it.cc==null?d.col:cargoCol(it,0);CGFLIP=fw===fd?-(it.r&3)*Math.PI/2:(it.r&3)>=2?Math.PI:0;
  try{if(d.bc==='tank')bcTank(...a,col,out,it.id);else if(d.bc==='hopper')bcHopper(...a,col,out,it.id);else if(d.bc==='module')bcModule(...a,col,out,it.id);
    else if(d.bc==='canvas')bcCanvas(...a,col,out,it.id);else cargoParts(d.bc,...a,col,out,it.id);}finally{CGFLIP=0;}};}
// 骨組みの台（大きい物の下に敷く。角の固定金具・フォークの穴）
function bcSkid(g,col){const {hl,hw}=g,dk=shadeHex(col,0.55);for(const s of[-1,1])g.b(s>0?hw-0.12:-hw,0,-hl,s>0?hw:-hw+0.12,0.16,hl,dk);
  for(const e of[-1,1])g.b(-hw,0,e>0?hl-0.12:-hl,hw,0.16,e>0?hl:-hl+0.12,dk);const n=Math.max(2,Math.round(hl));for(let k=0;k<=n;k++){const b=-hl+0.1+(2*hl-0.2)*k/n;g.b(-hw+0.12,0.02,b-0.05,hw-0.12,0.14,b+0.05,dk);}
  for(const s of[-1,1])for(const e of[-1,1])g.b(s>0?hw-0.16:-hw-0.01,0,e>0?hl-0.16:-hl-0.01,s>0?hw+0.01:-hw+0.16,0.18,e>0?hl+0.01:-hl+0.16,CG_STEEL);
  for(const s of[-1,1])for(const t of[-0.35,0.35])g.b(s*(hw+0.002),0.03,t*hl-0.18,s*(hw+0.006),0.13,t*hl+0.18,'#141412');}
// 大型の液体タンク：骨組みの中に横置きの胴。点検口・はしご・足場・配管とバルブ
function bcTank(x0,y0,z0,x1,y1,z1,col,out,id){cgBuild(x0,y0,z0,x1,y1,z1,out,id,g=>{const {hl,hw,H}=g,fr='#5a5c58',R=Math.min(hw-0.12,(H-0.3)/2),yc=0.22+R;bcSkid(g,fr);
  const n=Math.max(1,Math.round(hw*2/(2*R+0.3)));const step=2*hw/n;
  for(let q=0;q<n;q++){const xc=-hw+step*(q+0.5),r=Math.min(R,step/2-0.08);g.vz(xc,yc,r,-hl+0.18,hl-0.18,24,col);for(const e of[-1,1])g.vz(xc,yc,r*0.96,e>0?hl-0.18:-hl+0.1,e>0?hl-0.1:-hl+0.18,24,shadeHex(col,0.9));
    for(let k=1;k<4;k++){const b=-hl+0.18+(2*hl-0.36)*k/4;g.vz(xc,yc,r+0.025,b-0.04,b+0.04,24,shadeHex(col,0.78));}
    g.vy(xc,-hl*0.3,0.26,yc+r-0.06,yc+r+0.12,14,'#7a7c78');g.vy(xc,-hl*0.3,0.3,yc+r+0.12,yc+r+0.16,14,'#6a6c68');
    g.b(xc-0.06,0.16,hl-0.2,xc+0.06,yc-r*0.6,hl-0.08,'#6a6c68');g.vz(xc,yc-r*0.6,0.08,hl-0.1,hl+0.06,10,'#3a3c3a');g.vz(xc,yc-r*0.6,0.12,hl+0.06,hl+0.1,12,'#c84030');}
  for(const s of[-1,1])for(const e of[-1,1])g.b(s>0?hw-0.1:-hw,0.16,e>0?hl-0.1:-hl,s>0?hw:-hw+0.1,H,e>0?hl:-hl+0.1,fr);
  for(const s of[-1,1])g.b(s>0?hw-0.1:-hw,H-0.1,-hl,s>0?hw:-hw+0.1,H,hl,fr);for(const e of[-1,1])g.b(-hw,H-0.1,e>0?hl-0.1:-hl,hw,H,e>0?hl:-hl+0.1,fr);
  // 上の足場と手すり
  g.b(-0.4,H-0.06,-hl+0.1,0.4,H-0.02,hl-0.1,'#8a8a80');for(const s of[-1,1]){g.b(s*0.4-0.02,H,-hl+0.1,s*0.4+0.02,H+0.9,-hl+0.14,'#e0b020');g.b(s*0.4-0.02,H,hl-0.14,s*0.4+0.02,H+0.9,hl-0.1,'#e0b020');g.b(s*0.4-0.02,H+0.86,-hl+0.1,s*0.4+0.02,H+0.9,hl-0.1,'#e0b020');g.b(s*0.4-0.02,H+0.45,-hl+0.1,s*0.4+0.02,H+0.48,hl-0.1,'#e0b020');}
  for(let y=0.3;y<H;y+=0.3)g.b(-hw-0.06,y,-0.2,-hw-0.02,y+0.04,0.2,'#8a8a80');for(const t of[-0.22,0.22])g.b(-hw-0.08,0.16,t-0.02,-hw-0.02,H+0.9,t+0.02,'#8a8a80');
  g.b(-hw+0.02,H*0.55,hl+0.0,-hw+0.9,H*0.55+0.35,hl+0.004,'#ffffff');g.b(-hw+0.06,H*0.55+0.05,hl+0.004,-hw+0.86,H*0.55+0.3,hl+0.006,'#e04020');});}
// 大型のばら積みホッパー：下すぼまりの箱を骨組みで支え、上に投入口のふた、下に排出口
function bcHopper(x0,y0,z0,x1,y1,z1,col,out,id){cgBuild(x0,y0,z0,x1,y1,z1,out,id,g=>{const {hl,hw,H}=g,fr=shadeHex(col,0.6),yb=H*0.35;bcSkid(g,fr);
  g.b(-hw+0.1,yb,-hl+0.1,hw-0.1,H-0.08,hl-0.1,col);const cd=shadeHex(col,0.82);
  for(let k=1;k<Math.round(hl*2);k++){const b=-hl+k*(2*hl)/Math.round(hl*2);for(const s of[-1,1])g.b(s>0?hw-0.1:-hw+0.06,yb,b-0.04,s>0?hw-0.06:-hw+0.1,H-0.08,b+0.04,cd);}
  g.pf([[[-hw+0.1,yb,-hl+0.1],[hw-0.1,yb,-hl+0.1],[0.35,0.3,-hl*0.5],[-0.35,0.3,-hl*0.5]],[[-hw+0.1,yb,hl-0.1],[-0.35,0.3,hl*0.5],[0.35,0.3,hl*0.5],[hw-0.1,yb,hl-0.1]],
    [[-hw+0.1,yb,-hl+0.1],[-0.35,0.3,-hl*0.5],[-0.35,0.3,hl*0.5],[-hw+0.1,yb,hl-0.1]],[[hw-0.1,yb,-hl+0.1],[hw-0.1,yb,hl-0.1],[0.35,0.3,hl*0.5],[0.35,0.3,-hl*0.5]]],cd,[0,yb,0]);
  g.b(-0.35,0.16,-hl*0.5,0.35,0.3,hl*0.5,shadeHex(col,0.7));for(const t of[-0.3,0.3])g.b(-0.5,0.17,t*hl-0.12,0.5,0.28,t*hl+0.12,'#3a3a36');
  for(const s of[-1,1])for(const e of[-1,1])g.b(s>0?hw-0.14:-hw,0.16,e>0?hl-0.14:-hl,s>0?hw:-hw+0.14,H-0.08,e>0?hl:-hl+0.14,fr);
  for(const s of[-1,1])for(let k=0;k<3;k++){const b=-hl*0.6+hl*0.6*k;g.b(s>0?hw-0.12:-hw+0.02,0.18,b-0.03,s>0?hw-0.02:-hw+0.12,yb,b+0.03,fr);}
  const nl=Math.max(2,Math.round(hl));for(let k=0;k<nl;k++){const b=-hl+0.2+(2*hl-0.4)*(k+0.5)/nl,lw=(2*hl-0.4)/nl/2-0.06;g.b(-hw*0.7,H-0.08,b-lw,hw*0.7,H+0.06,b+lw,'#5a6a74');g.b(-0.05,H+0.06,b-lw*0.4,0.05,H+0.12,b+lw*0.4,'#2a2a28');}
  g.b(-hw+0.1,H-0.1,-hl+0.1,hw-0.1,H-0.06,hl-0.1,fr);});}
// 貨物モジュール：角の丸い白い箱、側面の大きな表示、横の点検扉、上の空調と通信の箱、前の灯り
function bcModule(x0,y0,z0,x1,y1,z1,col,out,id){cgBuild(x0,y0,z0,x1,y1,z1,out,id,g=>{const {hl,hw,H}=g,dk=shadeHex(col,0.7),c=0.18;bcSkid(g,'#4a4c48');
  const y0b=0.18;g.b(-hw+c,y0b,-hl,hw-c,H,hl,col);g.b(-hw,y0b+c,-hl,hw,H-c,hl,col);for(const s of[-1,1])g.vz(s*(hw-c),H-c,c,-hl,hl,8,col);for(const s of[-1,1])g.vz(s*(hw-c),y0b+c,c,-hl,hl,8,shadeHex(col,0.92));
  const n=Math.max(2,Math.round(hl*2/1.2));for(let k=1;k<n;k++){const b=-hl+k*2*hl/n;g.b(-hw-0.01,y0b+0.1,b-0.012,hw+0.01,H-0.05,b+0.012,dk);g.b(-hw+0.1,H-0.004,b-0.012,hw-0.1,H+0.006,b+0.012,dk);}
  for(const s of[-1,1]){g.b(s*(hw+0.004),H*0.62,-hl*0.7,s*(hw+0.008),H*0.68,hl*0.3,'#e05a1a');g.b(s*(hw+0.004),H*0.56,-hl*0.7,s*(hw+0.008),H*0.59,-hl*0.1,'#2a3a5a');
    g.b(s*(hw+0.002),y0b+0.2,hl*0.45,s*(hw+0.012),y0b+0.2+Math.min(1.9,H-0.6),hl*0.45+0.9,shadeHex(col,0.88));g.b(s*(hw+0.012),y0b+1.0,hl*0.45+0.7,s*(hw+0.03),y0b+1.12,hl*0.45+0.76,'#3a3a36');}
  g.b(-hw*0.5,H,-hl*0.6,hw*0.1,H+0.45,-hl*0.6+1.1,'#9a9c98');for(let k=0;k<5;k++)g.b(-hw*0.5+0.06,H+0.08+k*0.07,-hl*0.6-0.004,hw*0.1-0.06,H+0.11+k*0.07,-hl*0.6,'#4a4c48');
  g.b(hw*0.3,H,hl*0.3,hw*0.3+0.6,H+0.3,hl*0.3+0.5,'#7a7c78');g.b(hw*0.3+0.27,H+0.3,hl*0.3+0.22,hw*0.3+0.33,H+1.2,hl*0.3+0.28,'#2a2a28');
  for(const s of[-1,1]){const p=g.b(s*(hw-0.4)-0.12,H-0.35,hl+0.0,s*(hw-0.4)+0.12,H-0.2,hl+0.02,'#fff0c0',{em:1});p.glow=0.6;}});}
// 幌付きの大型荷台：あおりの付いた平台に、弓形の骨と幌
function bcCanvas(x0,y0,z0,x1,y1,z1,col,out,id){cgBuild(x0,y0,z0,x1,y1,z1,out,id,g=>{const {hl,hw,H}=g,fr='#4a4c48';bcSkid(g,fr);
  g.b(-hw,0.16,-hl,hw,0.3,hl,'#6e5232');for(let k=0;k<Math.round(hw*4);k++){const a=-hw+0.05+k*0.25;g.b(a,0.3,-hl+0.05,a+0.2,0.31,hl-0.05,k%2?'#7a5a38':'#6a4e30');}
  const sh=0.9;for(const s of[-1,1])g.b(s>0?hw-0.06:-hw,0.3,-hl,s>0?hw:-hw+0.06,0.3+sh,hl,'#7a7c78');for(const e of[-1,1])g.b(-hw,0.3,e>0?hl-0.06:-hl,hw,0.3+sh,e>0?hl:-hl+0.06,'#7a7c78');
  const nb=Math.max(3,Math.round(hl*2/1.2));for(let k=0;k<=nb;k++){const b=-hl+0.08+(2*hl-0.16)*k/nb;for(const s of[-1,1])g.b(s*(hw-0.04)-0.03,0.3+sh,b-0.03,s*(hw-0.04)+0.03,H-0.3,b+0.03,fr);}
  cgTarp(g,col,0.35,nb);for(const s of[-1,1])g.b(s*(hw+0.005),0.3+sh,-hl,s*(hw+0.012),H-0.04,hl,col);
  for(const e of[-1,1])g.b(-hw,0.3+sh,e>0?hl-0.01:-hl,hw,H-0.04,e>0?hl+0.005:-hl-0.005,shadeHex(col,0.9));
  for(const s of[-1,1])for(let k=0;k<=nb*2;k++){const b=-hl+0.1+(2*hl-0.2)*k/(nb*2);g.b(s*(hw+0.012),0.3+sh-0.05,b-0.01,s*(hw+0.02),0.3+sh+0.05,b+0.01,'#c8b48a');}});}
// 大きさの選び方（「⚙ 調整」）と、置いた物の大きさを変える（場所が足りないときは変わらない）
const bcTool=t=>{const d=bcOf(t);return d?'bc_'+d.bc+'_'+BCZ:t;};
{const _w=EXTTABS['積荷'];EXTTABS['積荷']=function(){const h=_w.apply(this,arguments);const r=SEP('大型コンテナの大きさ')+BCSZ.map(([w,d,hh],z)=>`<button class="it${BCZ===z?' on':''}" data-bcz="${z}"><div style="font-size:14px;line-height:18px;margin-bottom:2px">▭</div>${BCSZN[z]}<small>高さ${hh}m</small></button>`).join('');
  const i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+r+h.slice(i):h+r;};}
{const _p=pickTool;pickTool=function(k){const r=_p.apply(this,arguments);const t2=bcTool(k);if(t2!==k)tool=t2;return r;};}
{const _u=updPal;updPal=function(){_u();const d=bcOf(tool);if(d)document.querySelectorAll('#pal [data-tool="bc_'+d.bc+'_0"]').forEach(b=>b.classList.add('on'));};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-bcz]').forEach(b=>b.onclick=e=>{e.stopPropagation();BCZ=+b.dataset.bcz;
  if(bcOf(tool))tool=bcTool(tool);const one=items.filter(o=>selSet.has(o.id));let ch=0,ng=0;
  if(one.length){const sn=snapshot();for(const o of one){const d=bcOf(o.t);if(!d||d.bcz===BCZ)continue;const t0=o.t;o.t='bc_'+d.bc+'_'+BCZ;const w=fitsWhy(o,o.i,o.j,o.r);if(w.ok)ch++;else{o.t=t0;ng++;}}
    if(ch){history.push(sn);redoStack=[];changed();}}
  buildPalette();toast(ng?'場所が足りないので変えられませんでした':ch?'大きさを「'+BCSZN[BCZ]+'」に変えました':'大型コンテナの大きさを「'+BCSZN[BCZ]+'」にしました');});updPal();};}
// 大型コンテナの上に小さい積荷を置ける（作者が4Aを選択）：積荷（大型コンテナ以外）を、置く所が全部1つの大型コンテナの上なら、その上に載せる（it.on＝コンテナの番号）
function bcUnder(it,i,j,r,lv){const d=ITEMS[it.t];if(!d||!d.cargo||d.bc)return null;const tmp={t:it.t,i,j,r,lv};if(it.sz)tmp.sz=it.sz;const ts=tilesOf(tmp);
  for(const o of items){if(o.id===it.id||(o.lv||0)!==lv||!bcOf(o.t))continue;const S=new Set(tilesOf(o).map(([a,b])=>a+','+b));if(ts.every(([a,b])=>S.has(a+','+b)))return{o,ts};}return null;}
{const _f=fitsWhy;fitsWhy=function(it,i,j,r,ignore,lvArg){const lv=lvArg!=null?lvArg:(it.lv!=null?it.lv:curLv);const u=bcUnder(it,i,j,r,lv);
  if(u){const ign=ignore instanceof Set?ignore:new Set(ignore!=null?[ignore]:[]);const T=new Set(u.ts.map(([a,b])=>a+','+b));
    const hit=items.find(x=>x.id!==it.id&&!ign.has(x.id)&&x.on===u.o.id&&tilesOf(x).some(([a,b])=>T.has(a+','+b)));
    if(hit)return{ok:false,why:'コンテナの上のその場所には、もう荷があります',bad:u.ts};it.on=u.o.id;return{ok:true,why:'',bad:[],on:u.o.id};}
  if(it.on!=null)delete it.on;return _f.apply(this,arguments);};}
{const _s=specialParts;specialParts=function(it,base,out){if(it.on!=null){const o=items.find(x=>x.id===it.on);if(o&&bcOf(o.t))base+=ITEMS[o.t].cargo.h;}return _s.call(this,it,base,out);};}
{const _h=itemHeight;itemHeight=function(o){const h=_h(o);if(o.on!=null){const b=items.find(x=>x.id===o.on);if(b&&bcOf(b.t))return h+ITEMS[b.t].cargo.h;}return h;};}
// 大型コンテナを動かしたら上の荷も一緒に動く。コンテナが無くなったら、上の荷はその場の床に下りる
{const _c=changed;changed=function(q){try{const byId=new Map(items.map(o=>[o.id,o]));
  for(const o of items){if(o.on==null)continue;const b=byId.get(o.on);if(!b||!bcOf(b.t)){delete o.on;continue;}
    if(b._p&&(b._p[0]!==b.i||b._p[1]!==b.j||b._p[3]!==(b.lv||0))&&b._p[2]===b.r){o.i+=b.i-b._p[0];o.j+=b.j-b._p[1];o.lv=b.lv||0;}}
  for(const o of items)if(bcOf(o.t))Object.defineProperty(o,'_p',{value:[o.i,o.j,o.r,o.lv||0],enumerable:false,configurable:true,writable:true});}catch(e){console.warn(e);}
  return _c.apply(this,arguments);};}
// 造形をもっと複雑に（作者の指示 2026-12-18）：大型専用の4種類に細部を足す（はしご・手すり・バルブの輪・表示・ちょうつがい・締め付けの帯など）
function bcRail(g,a0,a1,b0,b1,u,hh,col){col=col||'#e0b020';for(const [a,b] of[[a0,b0],[a1,b0],[a0,b1],[a1,b1]])g.b(a-0.025,u,b-0.025,a+0.025,u+hh,b+0.025,col);
  const n=Math.max(1,Math.round(Math.abs(b1-b0)/0.9));for(let k=1;k<n;k++){const b=b0+(b1-b0)*k/n;for(const a of[a0,a1])g.b(a-0.02,u,b-0.02,a+0.02,u+hh,b+0.02,col);}
  for(const y of[hh*0.5,hh-0.04]){for(const a of[a0,a1])g.b(a-0.022,u+y,b0,a+0.022,u+y+0.04,b1,col);g.b(a0,u+y,b0-0.022,a1,u+y+0.04,b0+0.022,col);}}
function bcLadder(g,a,bc,u0,u1,side,col){col=col||'#8a8a80';for(const d of[-0.22,0.22])g.b(a-0.03,u0,bc+d-0.025,a+0.03,u1,bc+d+0.025,col);for(let y=u0+0.25;y<u1;y+=0.28)g.b(a-0.025,y,bc-0.2,a+0.025,y+0.035,bc+0.2,col);
  for(let y=u0+0.6;y<u1;y+=0.6)g.b(a-side*0.04,y,bc-0.02,a,y+0.04,bc+0.02,col);}
function bcPlacard(g,a,u,b,nx,s,col){const P=[[0,s],[s,0],[0,-s],[-s,0]];g.pf([P.map(([p,q])=>[a+nx*0.004,u+q,b+p])],col||'#e0b020',[a,u,b]);g.pf([P.map(([p,q])=>[a+nx*0.007,u+q*0.75,b+p*0.75])],'#ffffff',[a,u,b]);
  g.b(a+nx*0.008-0.002,u-s*0.1,b-s*0.35,a+nx*0.009+0.002,u+s*0.1,b+s*0.35,'#1a1a18');}
function bcWheel(g,a,u,b,r){g.vz(a,u,0.02,b,b+0.12,6,'#3a3a36');g.vz(a,u,r,b+0.12,b+0.15,14,'#c03020');g.vz(a,u,r*0.75,b+0.115,b+0.155,14,'#2a2a28');for(let q=0;q<3;q++){const t=q/3*Math.PI;g.b(a-Math.cos(t)*r*0.8-0.01,u-Math.sin(t)*r*0.8-0.01,b+0.125,a+Math.cos(t)*r*0.8+0.01,u+Math.sin(t)*r*0.8+0.01,b+0.145,'#c03020');}}
function bcDetail(kind,x0,y0,z0,x1,y1,z1,col,out,id){cgBuild(x0,y0,z0,x1,y1,z1,out,id,g=>{const {hl,hw,H}=g,dk='#2a2a28',st='#8a8a80';
  if(kind==='tank'){const R=Math.min(hw-0.12,(H-0.3)/2),yc=0.22+R;
    for(const t of[-0.7,0,0.7]){g.b(-hw+0.12,0.16,t*hl-0.08,hw-0.12,yc-R*0.75,t*hl+0.08,'#4a4c48');g.b(-hw+0.12,yc-R*0.8,t*hl-0.1,hw-0.12,yc-R*0.7,t*hl+0.1,'#3a3c3a');}
    bcLadder(g,hw+0.04,0.16,0.16,H+0.9,1);for(const e of[-1,1])bcWheel(g,-hw*0.5,0.5,e*(hl-0.02)-(e<0?0.15:0),0.12);
    for(const s of[-1,1])bcPlacard(g,s*(hw+0.0),yc+R*0.3,hl*0.35,s,0.28,'#e0b020');g.b(-hw+0.2,yc+R*0.5,-hl+0.15,-hw+0.25,yc+R*0.55,hl-0.15,'#2a2a28');
    for(let k=0;k<Math.round(hl*2.5);k++){const b=-hl+0.15+k*0.4;g.b(-0.38,H-0.02,b,0.38,H-0.005,b+0.02,'#5a5a54');}
    g.vy(hw-0.4,hl-0.5,0.05,H,H+0.6,8,'#4a4c48');g.vy(hw-0.4,hl-0.5,0.08,H+0.6,H+0.68,8,'#c03020');}
  else if(kind==='hopper'){const yb=H*0.35;bcLadder(g,hw+0.04,-hl+0.6,0.16,H+0.1,1);bcRail(g,-hw+0.2,hw-0.2,-hl+0.2,hl-0.2,H+0.06,1.0);
    for(const s of[-1,1]){for(let k=0;k<Math.round(hl*2);k++){const b=-hl+0.3+k*0.5;g.b(s*(hw-0.08),yb+0.3,b,s*(hw-0.03),yb+0.34,b+0.3,'#e0b020');g.b(s*(hw-0.08),yb+0.34,b+0.3,s*(hw-0.03),yb+0.38,b+0.5,'#1a1a18');}
      bcPlacard(g,s*(hw-0.05),H*0.7,0,s,0.3,'#5ab0e0');}
    for(const t of[-0.3,0.3]){bcWheel(g,0.55,0.24,t*hl-0.07,0.1);}g.b(-0.4,0.05,-hl*0.5,0.4,0.16,hl*0.5,'#3a3a36');
    for(let k=0;k<6;k++){const b=-hl*0.45+k*hl*0.18;g.b(-0.36,0.0,b,0.36,0.05,b+0.04,'#1a1a18');}}
  else if(kind==='module'){const y0b=0.18;for(const s of[-1,1]){for(let k=0;k<3;k++){const b=-hl*0.2+k*0.5;g.b(s*(hw+0.003),y0b+0.4,b,s*(hw+0.03),y0b+0.75,b+0.3,'#6a6c68');for(let q=0;q<5;q++)g.b(s*(hw+0.03),y0b+0.43+q*0.065,b+0.02,s*(hw+0.036),y0b+0.46+q*0.065,b+0.28,'#2a2a28');}
      for(const u of[y0b+0.5,y0b+1.6])g.b(s*(hw+0.012),u,hl*0.45-0.02,s*(hw+0.04),u+0.14,hl*0.45+0.04,'#3a3a36');
      for(let k=0;k<Math.round(hl*2);k++){const b=-hl+0.2+k*0.5;g.b(s*(hw+0.003),y0b+0.06,b,s*(hw+0.012),y0b+0.14,b+0.25,k%2?'#e0b020':'#1a1a18');}
      g.b(s*(hw+0.008),H*0.42,-hl*0.95,s*(hw+0.012),H*0.5,-hl*0.6,'#ffffff');}
    g.vy(-hw*0.6,hl*0.6,0.04,H,H+1.6,8,'#3a3a36');g.vz(-hw*0.6,H+1.4,0.35,hl*0.6,hl*0.6+0.12,16,'#d8d8d0');g.vz(-hw*0.6,H+1.4,0.05,hl*0.6+0.12,hl*0.6+0.35,8,'#3a3a36');
    for(const e of[-1,1]){g.b(-0.5,0.0,e*(hl+0.0)-(e<0?0.3:0),0.5,0.18,e*hl+(e>0?0.3:0),'#4a4c48');for(let q=0;q<3;q++)g.b(-0.45,0.05+q*0.05,e*hl+(e>0?0.05+q*0.08:-0.08-q*0.08),0.45,0.07+q*0.05,e*hl+(e>0?0.1+q*0.08:-0.03-q*0.08),'#8a8a80');}
    {const p=g.b(-0.06,H+0.45,-hl*0.6+0.5,0.06,H+0.55,-hl*0.6+0.62,'#ff6020',{em:1});p.glow=0.6;}}
  else if(kind==='canvas'){const sh=0.9;for(const s of[-1,1]){const nb=Math.max(4,Math.round(hl*2/0.9));for(let k=0;k<=nb;k++){const b=-hl+0.15+(2*hl-0.3)*k/nb;
        g.b(s*(hw+0.014),0.3+sh,b-0.03,s*(hw+0.022),H-0.05,b+0.03,'#d0a020');g.b(s*(hw+0.0),0.3+sh-0.12,b-0.05,s*(hw+0.03),0.3+sh,b+0.05,st);}
      for(let k=0;k<Math.round(hl*2);k++){const b=-hl+0.3+k*0.5;g.b(s*(hw+0.002),0.32,b,s*(hw+0.01),0.4,b+0.12,'#e04020');}
      g.b(s*(hw+0.005),0.3+sh*0.4,-hl*0.6,s*(hw+0.012),0.3+sh*0.7,hl*0.1,'#ffffff');g.b(s*(hw+0.012),0.3+sh*0.47,-hl*0.55,s*(hw+0.016),0.3+sh*0.63,hl*0.05,'#2a3a5a');}
    for(const e of[-1,1])for(const s of[-1,1]){g.b(s*(hw-0.3)-0.08,0.3,e*(hl+0.01)-0.02,s*(hw-0.3)+0.08,0.3+sh*0.9,e*(hl+0.01)+0.02,st);g.b(s*(hw-0.3)-0.06,0.3+sh*0.5,e*(hl+0.03)-0.02,s*(hw-0.3)+0.06,0.3+sh*0.55,e*(hl+0.03)+0.02,dk);}}});}
{const _s=specialParts;specialParts=function(it,base,out){_s.apply(this,arguments);const d=bcOf(it.t);if(!d||!['tank','hopper','module','canvas'].includes(d.bc))return;
  const [fw,fd]=fp(it);const w0=g2w(it.i,it.j),x0=w0[0],z0=w0[1],x1=x0+fw,z1=z0+fd;let b=base;if(it.on!=null){}CGFLIP=fw===fd?-(it.r&3)*Math.PI/2:(it.r&3)>=2?Math.PI:0;
  try{bcDetail(d.bc,x0+0.05,b,z0+0.05,x1-0.05,b+d.cargo.h-0.02,z1-0.05,d.col,out,it.id);}finally{CGFLIP=0;}};}
/* ==== トラックの鼻先＝ボンネット（パーツと造形の追加の3つ目 2026-12-18。作者が1C・2Aを選択、3は「長さと大きさで変える」） ====
   車台の前に突き出すエンジンの箱。バンパーはボンネットの先へ移る。「前後」→「ボンネット」で6種類か「なし」を選び、
   「⚙ 調整」で長さ（短い・ふつう・長い）と大きさ（×0.5〜×2）を選ぶ。データは CFG.bon＝{k,l,s}（見た目だけ。別の車両には引き継がない） */
const BONK={us:['アメリカ型の長いボンネット',2.6,1.2,0.95],eu:['ヨーロッパ型の短い鼻',0.9,0.95,9],mil:['軍用トラック',1.8,0.95,0.9],
  mine:['鉱山ダンプ',1.7,1.5,1.3],fire:['消防車',1.4,1.1,1.0],old:['古いトラックの丸い鼻',2.1,1.05,0.75]};
const BONLN=['短い','ふつう','長い'],BONLM=[0.7,1,1.4];
const bonOf=()=>{const b=CFG.bon;return b&&BONK[b.k]?b:null;};
const bonLen=()=>{const b=bonOf();if(!b)return 0;return BONK[b.k][1]*BONLM[b.l==null?1:b.l]*(b.s||1);};
function bonParts(base,x,z0,z1,cl){const b=bonOf();if(!b)return 0;const k=b.k,s=b.s||1,[,,hb,wb]=BONK[k],L=bonLen(),hh=hb*s,zc=(z0+z1)/2,hw=(z1-z0)/2,bw=Math.min(hw-0.04,wb*s);
  const CH='#c8ccd0',DK='#2a2a28',BK='#141412',AM='#f0a020';const col=k==='fire'?'#b8201c':k==='mil'?mixHex(shadeHex(CAB,0.95),'#5a6040',0.35):shadeHex(CAB,0.95),tc=k==='fire'?'#c8281f':shadeHex(col,1.08);
  const P=p=>{base.push(p);return p;};
  const B=(c0,c1,y0,y1,a0,a1,cc,o)=>P(boxPart(x+Math.min(c0,c1),Math.min(y0,y1),zc+Math.min(a0,a1),x+Math.max(c0,c1),Math.max(y0,y1),zc+Math.max(a0,a1),cc,o));
  const EX=(pr,a0,a1,cc,o)=>P(extrude(pr.map(([c,y])=>[x+c,y]),zc+a0,zc+a1,'z',cc,o));
  const CY=(c0,y0,a0,c1,y1,a1,r,n,cc,o)=>P(wcyl([x+c0,y0,zc+a0],[x+c1,y1,zc+a1],r,n,cc,o));
  const GL=(c0,c1,y0,y1,a0,a1,cc,g)=>{const p=B(c0,c1,y0,y1,a0,a1,cc||'#fff2c0',{em:1});p.glow=g==null?0.5:g;return p;};
  const RL=(c,y,a,r,cc)=>{CY(c-0.08*s,y,a,c,y,a,r*1.15,16,CH);CY(c-0.04,y,a,c+0.012,y,a,r,16,DK);const p=CY(c,y,a,c+0.02,y,a,r*0.85,16,cc||'#fff2c0',{em:1});p.glow=0.6;CY(c+0.02,y,a,c+0.03,y,a,r*0.2,8,'#ffffff',{em:1});};
  const BOLTS=(c,y0,y1,a,n)=>{for(let q=0;q<n;q++){const y=y0+(y1-y0)*(q+0.5)/n;B(c-0.01,c+0.012,y-0.018,y+0.018,a-0.018,a+0.018,'#8a8e90');}};
  const GRILLE=(c,y0,y1,a0,a1,vert,step,frame)=>{B(c-0.02,c+0.05,y0,y1,a0,a1,frame||CH);B(c+0.03,c+0.055,y0+0.05,y1-0.05,a0+0.05,a1-0.05,BK);
    if(vert)for(let a=a0+0.09;a<a1-0.06;a+=step)B(c+0.05,c+0.07,y0+0.05,y1-0.05,a-0.012,a+0.012,frame||CH);
    else for(let y=y0+0.09;y<y1-0.06;y+=step)B(c+0.05,c+0.07,y-0.012,y+0.012,a0+0.05,a1-0.05,frame||CH);};
  // 丸みとふくらみのある箱（前後の位置ごとの断面をつなぐ）：{c,w,yb,yt,r,cr}
  const LOFT=(st,cc,ct)=>{const nA=5,nT=8;const ring=S=>{const w=S.w,yb=S.yb,yt=S.yt,r=Math.max(0.006,Math.min(S.r||0,w*0.98,(yt-yb)*0.95)),cr=S.cr||0,pts=[[-w,yb],[w,yb]];
      for(let q=0;q<=nA;q++){const t=q/nA*Math.PI/2;pts.push([w-r+r*Math.cos(t),yt-r+r*Math.sin(t)]);}
      for(let q=1;q<nT;q++)pts.push([(w-r)*(1-2*q/nT),yt]);
      for(let q=0;q<=nA;q++){const t=Math.PI/2+q/nA*Math.PI/2;pts.push([-(w-r)+r*Math.cos(t),yt-r+r*Math.sin(t)]);}
      return pts.map(([a,y])=>[x+S.c,y+cr*Math.max(0,1-(a/w)*(a/w))*Math.pow((y-yb)/(yt-yb),4),zc+a]);};
    const R=st.map(ring),n=R[0].length,F=[];
    for(let i=0;i<R.length-1;i++){const A=st[i],Bs=st[i+1],ref=[x+(A.c+Bs.c)/2,(A.yb+A.yt+Bs.yb+Bs.yt)/4,zc];
      for(let j=0;j<n;j++){const f=polyFace([R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]],cc,ref);if(ct&&f.n[1]>0.6)f.c=hx(ct),f.s=shadeOf(f.n);F.push(f);}}
    const e0=st[0],e1=st[st.length-1];F.push(polyFace(R[0],cc,[x+e0.c+0.2,(e0.yb+e0.yt)/2,zc]));F.push(polyFace(R[R.length-1],cc,[x+e1.c-0.2,(e1.yb+e1.yt)/2,zc]));
    return P(partOf(F));};
  const ST=(c,w,yt,r,cr,yb)=>({c,w,yt,r,cr:cr||0,yb:yb==null?FY:yb});
  // 共通：下の骨組み（縦の梁・横の梁・油受け・前の車軸の箱）と、両側の足場
  for(const a of[-bw*0.6,bw*0.6]){B(-0.02,L,FY-0.38,FY-0.04,a-0.08,a+0.08,DK);for(let c=0.3;c<L-0.1;c+=0.45)B(c,c+0.03,FY-0.38,FY-0.04,a-0.09,a+0.09,'#3a3a36');}
  B(L-0.16,L,FY-0.44,FY-0.04,-bw*0.75,bw*0.75,DK);B(L*0.2,L*0.75,FY-0.62,FY-0.36,-bw*0.38,bw*0.38,'#22221f');const WON=false;if(!WON)B(L*0.45,L*0.6,Math.max(cl,FY-1.0),FY-0.4,-bw*0.9,bw*0.9,'#3a3a36');
  if(!WON)for(const sg of[-1,1])CY(L*0.52,Math.max(cl,FY-1.0)+0.15,sg*bw*0.9,L*0.52,Math.max(cl,FY-1.0)+0.15,sg*(bw*0.9-0.25),0.12,10,'#4a4a44');
  const SE=L*0.85;
  if(hw-bw>0.15)for(const sg of[-1,1]){const a0=sg*(bw+0.02),a1=sg*hw;B(0,SE,FY-0.08,FY,a0,a1,'#5a5a54');for(let c=0.1;c<SE-0.05;c+=0.12)B(c,c+0.05,FY,FY+0.01,a0,a1,'#6a6a64');
    B(0.05,SE,FY-0.5,FY-0.44,a0,a1,'#5a5a54');for(const c of[0.05,SE-0.05])B(c-0.03,c+0.03,FY-0.5,FY,a1-sg*0.04,a1,DK);}
  if(k==='us'){const a1=bw*0.82;
    LOFT([ST(0,a1+0.05,FY+hh*1.1,0.12,0.03),ST(0.24,a1+0.05,FY+hh*1.1,0.12,0.03),ST(0.24,a1,FY+hh*1.02,0.2,0.06),ST(L*0.55,a1,FY+hh*1.0,0.22,0.06),ST(L-0.14,a1*0.97,FY+hh*0.96,0.2,0.05),ST(L,a1*0.93,FY+hh*0.9,0.16,0.03)],col,tc);
    for(let q=0;q<9;q++)B(0.04+q*0.02,0.05+q*0.02,FY+hh*1.1+0.02,FY+hh*1.1+0.035,-a1*0.6,a1*0.6,BK);
    for(const sg of[-1,1])EX([[0.15,FY],[L+0.02,FY],[L+0.02,FY+hh*0.32],[L*0.82,FY+hh*0.52],[L*0.45,FY+hh*0.5],[0.15,FY+hh*0.42]],sg>0?a1:-bw,sg>0?bw:-a1,shadeHex(col,0.92),{top:tc});
    GRILLE(L,FY+0.06,FY+hh*0.93,-a1*0.85,a1*0.85,true,0.07);B(L+0.05,L+0.09,FY+hh*0.93,FY+hh*0.99,-a1*0.85,a1*0.85,CH);B(L-0.4,L-0.02,FY+hh*1.0,FY+hh*1.02,-0.06,0.06,CH);
    B(L+0.06,L+0.1,FY+hh*0.6,FY+hh*0.72,-0.12,0.12,'#e0b020');CY(L-0.15,FY+hh*1.0,0,L-0.02,FY+hh*1.06,0,0.03,8,CH);
    for(const sg of[-1,1]){for(let q=0;q<7;q++){const c=0.3+q*0.12;B(c,c+0.06,FY+hh*0.55,FY+hh*0.85,sg*a1,sg*(a1+0.012),BK);}
      for(let q=0;q<2;q++)GL(L-0.04,L+0.06,FY+hh*0.18,FY+hh*0.3,sg*(bw*0.62+q*0.17),sg*(bw*0.62+q*0.17+0.14));
      GL(L*0.7,L*0.7+0.06,FY+hh*0.5,FY+hh*0.55,sg*bw*0.95-0.05,sg*bw*0.95+0.05,AM,0.6);
      const ae=sg*(bw+0.17);P(prismY(x+0.35,zc+ae,0.17*s,FY,FY+hh*1.05,16,CH));for(const t of[0.3,0.6,0.9])P(prismY(x+0.35,zc+ae,0.18*s,FY+hh*t,FY+hh*t+0.03,16,'#8a8e90'));
      P(prismY(x+0.35,zc+ae,0.12*s,FY+hh*1.05,FY+hh*1.1,12,DK));const ex=sg*(bw+0.12);P(prismY(x+0.08,zc+ex,0.07*s,FY+hh*0.6,FY+hh+1.5*s,12,CH));
      P(prismY(x+0.08,zc+ex,0.1*s,FY+hh*0.9,FY+hh*1.4,12,'#9a9ea0'));for(let y=FY+hh*0.95;y<FY+hh*1.38;y+=0.06)P(prismY(x+0.08,zc+ex,0.105*s,y,y+0.025,12,BK));
      B(0.04,0.12,FY+hh+1.5*s,FY+hh+1.52*s,ex-0.09,ex+0.09,'#9a9ea0');}
    for(let q=0;q<5;q++){const a=(q-2)*a1*0.3;GL(L-0.12,L-0.06,FY+hh*1.01,FY+hh*1.05,a-0.03,a+0.03,AM,0.7);}}
  else if(k==='eu'){const a1=bw;
    LOFT([ST(0,a1,FY+hh,0.26,0.04),ST(L*0.35,a1,FY+hh,0.26,0.04),ST(L*0.72,a1*0.99,FY+hh*0.74,0.22,0.03),ST(L,a1*0.97,FY+hh*0.58,0.16,0.02)],col,tc);B(L-0.02,L+0.04,FY,FY+hh*0.25,-a1*0.97,a1*0.97,col);
    B(L-0.02,L+0.1,FY,FY+0.18,-a1,a1,DK);for(let q=0;q<Math.round(a1*6);q++){const a=-a1+0.1+q/3;B(L+0.1,L+0.11,FY+0.04,FY+0.14,a,a+0.12,BK);}
    GRILLE(L+0.01,FY+hh*0.26,FY+hh*0.56,-a1*0.62,a1*0.62,false,0.06,DK);B(L+0.07,L+0.09,FY+hh*0.4,FY+hh*0.46,-a1*0.62,a1*0.62,CH);B(L+0.08,L+0.11,FY+hh*0.38,FY+hh*0.48,-0.2,0.2,'#c8ccd0');
    for(const sg of[-1,1]){const ac=sg*(a1-0.32);B(L-0.02,L+0.06,FY+hh*0.22,FY+hh*0.4,ac-0.26,ac+0.26,DK);GL(L+0.05,L+0.07,FY+hh*0.26,FY+hh*0.37,ac-0.22,ac+0.02,'#fff2c0',0.6);
      GL(L+0.05,L+0.07,FY+hh*0.26,FY+hh*0.37,ac+0.04,ac+0.12,'#ffffff',0.5);GL(L+0.05,L+0.07,FY+hh*0.26,FY+hh*0.37,ac+0.14,ac+0.22,AM,0.6);RL(L+0.1,FY+0.09,ac,0.05);
      for(let q=0;q<2;q++){const y=FY-0.3-q*0.3;B(L*0.3,L*0.3+0.35,y,y+0.04,sg*(a1-0.02),sg*(a1+0.18),'#6a6a64');}
      B(L*0.62,L*0.92,FY+hh*0.7,FY+hh*0.73,sg*(a1-0.01),sg*(a1+0.005),'#e0e0d8');}
    B(0,0.18,FY+hh,FY+hh+0.04,-a1,a1,DK);for(const a of[-a1*0.5,0,a1*0.5])GL(0.06,0.12,FY+hh+0.04,FY+hh+0.09,a-0.05,a+0.05,AM,0.7);}
  else if(k==='mil'){const a1=bw;
    LOFT([ST(0,a1*0.78+0.05,FY+hh*1.08,0.04),ST(0.2,a1*0.78+0.05,FY+hh*1.08,0.04),ST(0.2,a1*0.78,FY+hh,0.05,0.015),ST(L-0.18,a1*0.78,FY+hh,0.05,0.015),ST(L,a1*0.78,FY+hh*0.86,0.04)],col,tc);
    for(let q=0;q<5;q++)B(0.03+q*0.03,0.045+q*0.03,FY+hh*1.08,FY+hh*1.08+0.012,-a1*0.5,a1*0.5,BK);B(0,L-0.16,FY+hh,FY+hh+0.012,-0.03,0.03,DK);
    for(let q=0;q<4;q++)B(L*0.15+q*L*0.22,L*0.15+q*L*0.22+0.06,FY+hh-0.03,FY+hh+0.02,-a1*0.78-0.02,-a1*0.78+0.06,DK);
    GRILLE(L,FY+0.08,FY+hh*0.82,-a1*0.6,a1*0.6,true,0.09,DK);
    for(let y=FY+0.15;y<FY+hh*0.8;y+=0.09)B(L+0.07,L+0.075,y-0.006,y+0.006,-a1*0.55,a1*0.55,'#3a3a36');
    const ao=Math.min(hw,a1+0.45);for(const sg of[-1,1]){B(0.05,L+0.08,FY+hh*0.38,FY+hh*0.43,sg*a1*0.78,sg*ao,shadeHex(col,0.9));B(L+0.04,L+0.08,FY+hh*0.1,FY+hh*0.43,sg*a1*0.8,sg*ao,shadeHex(col,0.85));
      P(beamPart([x+L*0.55,FY+0.02,zc+sg*a1*0.8],[x+L*0.85,FY+hh*0.38,zc+sg*(ao-0.05)],0.05,DK));
      RL(L+0.04,FY+hh*0.55,sg*(a1*0.78+0.2),0.1);for(const t of[-1,0,1])B(L+0.08,L+0.1,FY+hh*0.55-0.12,FY+hh*0.55+0.12,sg*(a1*0.78+0.2)+t*0.07-0.008,sg*(a1*0.78+0.2)+t*0.07+0.008,DK);
      GL(L+0.04,L+0.08,FY+hh*0.44,FY+hh*0.48,sg*(ao-0.14),sg*(ao-0.04),'#ff6020',0.4);
      B(L*0.2,L*0.2+0.5,FY+hh*0.43,FY+hh*0.43+0.45,sg*(ao-0.2),sg*(ao-0.02),'#4a5a3a');for(const t of[0.15,0.3])B(L*0.2+0.04,L*0.2+0.46,FY+hh*0.43+t,FY+hh*0.43+t+0.02,sg*(ao-0.2)-0.004,sg*(ao-0.02)+0.004,'#3a4a2a');
      B(L*0.45,L*0.45+0.04,FY+hh*0.6,FY+hh*0.78,sg*a1*0.78,sg*(a1*0.78+0.006),'#e0e0d8');B(L*0.5,L*0.75,FY+hh*0.66,FY+hh*0.72,sg*a1*0.78,sg*(a1*0.78+0.006),'#e0e0d8');
      P(beamPart([x+0.3,FY+hh*0.62,zc+sg*(a1*0.78+0.02)],[x+L*0.85,FY+hh*0.62,zc+sg*(a1*0.78+0.02)],0.03,'#6a4a2a'));B(L*0.8,L*0.86,FY+hh*0.55,FY+hh*0.7,sg*(a1*0.78+0.015),sg*(a1*0.78+0.03),'#8a8e90');}
    const gr=0.04;for(const a of[-a1*0.65,-a1*0.2,a1*0.2,a1*0.65])CY(L+0.3,FY-0.1,a,L+0.3,FY+hh*0.9,a,gr,8,DK);for(const y of[FY+hh*0.3,FY+hh*0.88])CY(L+0.3,y,-a1*0.7,L+0.3,y,a1*0.7,gr,8,DK);
    for(const a of[-a1*0.65,a1*0.65])CY(L+0.05,FY+hh*0.88,a,L+0.3,FY+hh*0.88,a,gr,8,DK);for(const sg of[-1,1])CY(L+0.02,FY-0.2,sg*a1*0.5,L+0.12,FY-0.2,sg*a1*0.5,0.06,8,DK);}
  else if(k==='mine'){const a1=bw,rd=Math.min(0.55*s,L*0.4);
    B(L-rd,L,FY,FY+hh,-a1,a1,col,{top:tc});GRILLE(L,FY+0.1,FY+hh-0.1,-a1+0.1,a1-0.1,false,0.12,DK);
    for(let a=-a1+0.25;a<a1-0.15;a+=0.2)B(L+0.05,L+0.07,FY+0.12,FY+hh-0.12,a-0.012,a+0.012,DK);for(const sg of[-1,1])BOLTS(L+0.02,FY+0.1,FY+hh-0.1,sg*(a1-0.05),6);
    LOFT([ST(0,a1*0.82,FY+hh*0.82,0.09,0.02),ST(L-rd,a1*0.82,FY+hh*0.82,0.09,0.02)],shadeHex(col,0.95),tc);for(const sg of[-1,1])for(let q=0;q<3;q++){const c=0.15+q*(L-rd-0.2)/3;B(c,c+(L-rd-0.2)/3-0.06,FY+hh*0.2,FY+hh*0.7,sg*a1*0.82,sg*(a1*0.82+0.02),shadeHex(col,0.88));
      for(let y=FY+hh*0.3;y<FY+hh*0.62;y+=0.07)B(c+0.05,c+(L-rd-0.2)/3-0.11,y,y+0.03,sg*(a1*0.82+0.02),sg*(a1*0.82+0.025),BK);B(c+0.03,c+0.08,FY+hh*0.45,FY+hh*0.5,sg*(a1*0.82+0.02),sg*(a1*0.82+0.05),'#8a8e90');}
    const yd=FY+hh+0.02,aw=Math.max(a1,Math.min(hw,a1+0.3));B(-0.05,L+0.1,yd,yd+0.05,-aw,aw,'#5a5a54');for(let c=0;c<L+0.1;c+=0.1)B(c,c+0.02,yd+0.05,yd+0.055,-aw,aw,'#3a3a36');
    for(let a=-aw;a<aw;a+=0.1)B(-0.05,L+0.1,yd+0.05,yd+0.055,a,a+0.015,'#3a3a36');B(-0.05,L+0.1,yd-0.12,yd,-aw-0.02,-aw+0.02,'#e0b020');B(-0.05,L+0.1,yd-0.12,yd,aw-0.02,aw+0.02,'#e0b020');
    const RY='#e0b020',rh=1.0;for(const a of[-aw+0.03,aw-0.03]){for(let c=0.2;c<=L+0.08;c+=Math.max(0.5,(L-0.1)/3))B(c-0.025,c+0.025,yd,yd+rh,a-0.025,a+0.025,RY);for(const y of[rh*0.5,rh-0.04])B(0.2,L+0.08,yd+y,yd+y+0.04,a-0.022,a+0.022,RY);}
    for(let a=-aw+0.03;a<=aw;a+=Math.max(0.5,aw*0.66))B(L+0.06,L+0.1,yd,yd+rh,a-0.025,a+0.025,RY);for(const y of[rh*0.5,rh-0.04])B(L+0.06,L+0.1,yd+y,yd+y+0.04,-aw+0.03,aw-0.03,RY);
    for(const sg of[-1,1]){for(let q=0;q<2;q++){const a=sg*(aw*0.35+q*0.3);B(L-0.02,L+0.12,yd+rh+0.05,yd+rh+0.3,a-0.14,a+0.14,DK);GL(L+0.12,L+0.13,yd+rh+0.08,yd+rh+0.27,a-0.11,a+0.11,'#fff8e0',0.8);B(L+0.02,L+0.06,yd+rh,yd+rh+0.05,a-0.03,a+0.03,DK);}
      const ac=sg*aw*0.6;P(prismY(x+L*0.35,zc+ac,0.22*s,yd+0.05,yd+0.75*s,16,'#7a7c78'));P(prismY(x+L*0.35,zc+ac,0.26*s,yd+0.75*s,yd+0.85*s,16,DK));for(let q=0;q<4;q++)P(prismY(x+L*0.35,zc+ac,0.225*s,yd+0.15+q*0.15*s,yd+0.17+q*0.15*s,16,'#5a5c58'));}
    {const aS=-(aw-0.3),aE=aw-0.55,y0=FY+0.06,n=Math.max(4,Math.round((yd-y0)/0.24)),c0=L+0.1,c1=L+0.44;
      for(let q=0;q<n;q++){const t=(q+0.5)/n,a=aS+(aE-aS)*t,y=y0+(yd-y0)*t;B(c0,c1,y-0.035,y,a-0.17,a+0.17,'#6a6a64');for(let r=0;r<4;r++)B(c0+0.03+r*0.08,c0+0.06+r*0.08,y,y+0.006,a-0.16,a+0.16,'#3a3a36');B(c1-0.02,c1,y-0.035,y,a-0.17,a+0.17,RY);}
      for(const c of[c0,c1])P(beamPart([x+c,y0-0.06,zc+aS-0.18],[x+c,yd-0.04,zc+aE+0.18],0.06,'#4a4a44'));
      P(beamPart([x+c1+0.03,y0+0.9,zc+aS-0.1],[x+c1+0.03,yd+0.9,zc+aE+0.1],0.045,RY));P(beamPart([x+c1+0.03,y0+0.5,zc+aS-0.1],[x+c1+0.03,yd+0.5,zc+aE+0.1],0.035,RY));
      for(let q=0;q<=n;q+=2){const t=q/n,a=aS-0.1+(aE-aS+0.2)*t,y=y0+(yd-y0)*t;B(c1,c1+0.05,y-0.04,y+0.92,a-0.022,a+0.022,RY);}
      B(c0,c1,y0-0.1,y0-0.06,aS-0.3,aS+0.05,'#5a5a54');}
    for(let q=0;q<Math.round(a1*5);q++){const a=-a1+q*0.2;B(L+0.07,L+0.08,FY+0.02,FY+0.1,a,a+0.1,q%2?'#e0b020':BK);}}
  else if(k==='fire'){const a1=bw*0.92;
    LOFT([ST(0,a1+0.05,FY+hh*1.06,0.28,0.02),ST(0.36,a1+0.05,FY+hh*1.06,0.28,0.02),ST(0.36,a1,FY+hh,0.3,0.04),ST(L-0.34,a1,FY+hh,0.3,0.04),ST(L-0.12,a1*0.99,FY+hh*0.92,0.28,0.03),ST(L+0.02,a1*0.97,FY+hh*0.68,0.2,0.01)],col,tc);
    GRILLE(L,FY+0.1,FY+hh*0.66,-a1*0.6,a1*0.6,false,0.05);B(L+0.05,L+0.1,FY+hh*0.3,FY+hh*0.4,-0.12,0.12,'#e0b020');
    B(L-0.05,L+0.06,FY+0.02,FY+0.1,-a1,a1,CH);for(const sg of[-1,1]){RL(L+0.02,FY+hh*0.5,sg*(a1*0.78),0.07);RL(L+0.02,FY+hh*0.28,sg*(a1*0.78),0.07);GL(L,L+0.04,FY+hh*0.62,FY+hh*0.66,sg*(a1*0.72)-0.08,sg*(a1*0.72)+0.08,AM,0.6);
      B(0.05,L,FY+hh*0.42,FY+hh*0.5,sg*a1,sg*(a1+0.006),'#f0f0e8');for(let q=0;q<4;q++){const c=0.15+q*0.3;B(c,c+0.12,FY+hh*0.12,FY+hh*0.32,sg*(a1+0.006),sg*(a1+0.01),q%2?'#f0e020':'#c81818');}
      CY(L*0.45,FY+hh*0.2,sg*a1,L*0.45,FY+hh*0.2,sg*(a1+0.12),0.12,14,CH);CY(L*0.45,FY+hh*0.2,sg*(a1+0.12),L*0.45,FY+hh*0.2,sg*(a1+0.14),0.14,14,'#9a9ea0');
      CY(L*0.6,FY+hh+0.06,sg*0.2,L*0.6+0.5*s,FY+hh+0.06,sg*0.2,0.03,8,CH);CY(L*0.6+0.5*s,FY+hh+0.06,sg*0.2,L*0.6+0.56*s,FY+hh+0.06,sg*0.2,0.07,10,CH);B(L*0.6,L*0.6+0.06,FY+hh,FY+hh+0.06,sg*0.2-0.03,sg*0.2+0.03,DK);}
    const yl=FY+hh*1.06+0.01;B(0.02,0.32,yl,yl+0.06,-a1,a1,DK);const nl=Math.max(4,Math.round(a1*4));for(let q=0;q<nl;q++){const a=-a1+0.05+q*(2*a1-0.1)/nl,w=(2*a1-0.1)/nl-0.03;GL(0.04,0.3,yl+0.06,yl+0.2,a,a+w,q%2?'#ffffff':'#ff2020',0.8);}
    B(0.02,0.32,yl+0.2,yl+0.22,-a1,a1,DK);for(const sg of[-1,1])B(0.02,0.32,yl+0.04,yl+0.22,sg*a1-0.04,sg*a1+0.04,CH);
    B(L-0.05,L+0.08,FY+hh*0.72,FY+hh*0.9,-0.18,0.18,DK);for(let q=0;q<4;q++)B(L+0.08,L+0.085,FY+hh*0.74+q*0.04,FY+hh*0.74+q*0.04+0.02,-0.15,0.15,'#5a5a54');}
  else if(k==='old'){const a1=bw,yc=FY+hh-a1*0.75;
    LOFT([ST(0,a1+0.04,FY+hh*1.05,a1*0.78),ST(0.18,a1+0.04,FY+hh*1.05,a1*0.78),ST(0.18,a1,FY+hh,a1*0.75),ST(L*0.6,a1,FY+hh,a1*0.75),ST(L-0.28,a1*0.95,FY+hh*0.97,a1*0.72),ST(L-0.1,a1*0.84,FY+hh*0.9,a1*0.64),ST(L,a1*0.7,FY+hh*0.8,a1*0.55)],col,tc);
    B(0.2,L*0.85,FY+hh-0.03,FY+hh+0.012,-0.03,0.03,CH);
    GRILLE(L-0.03,FY+0.12,FY+hh*0.72,-a1*0.45,a1*0.45,true,0.05);CY(L*0.85,FY+hh*0.93,0,L*0.85,FY+hh*0.93+0.09,0,0.022,8,CH);B(L*0.85-0.08,L*0.85+0.04,FY+hh*0.93+0.07,FY+hh*0.93+0.1,-0.012,0.012,CH);
    for(const sg of[-1,1]){for(let q=0;q<8;q++){const c=L*0.2+q*L*0.07;B(c,c+0.035,yc-0.2,yc+0.12,sg*a1,sg*(a1+0.01),BK);B(c,c+0.035,yc-0.2,yc-0.18,sg*a1,sg*(a1+0.02),CH);}
      const fo=Math.min(hw,a1+0.5),fm=(a1+fo)/2*sg;const pr=[];for(let q=0;q<=10;q++){const t=q/10*Math.PI;pr.push([L*0.15+(L*0.85+0.15)*(1-Math.cos(t))/2,FY+0.02+Math.sin(t)*0.55*s*(0.6+0.4*(1-Math.cos(t))/2)]);}
      pr.push([L*0.15,FY]);EX(pr,Math.min(sg*a1,sg*fo),Math.max(sg*a1,sg*fo),shadeHex(col,0.85),{top:col});
      RL(L+0.05,FY+0.62*s,fm,0.13);CY(L-0.1,FY+0.62*s,fm,L+0.05,FY+0.62*s,fm,0.15,16,CH);CY(L-0.25,FY+0.5*s,fm,L-0.1,FY+0.62*s,fm,0.03,8,CH);
      B(L*0.15-0.6,L*0.15,FY-0.06,FY,sg*a1,sg*fo,'#4a4a44');for(let c=L*0.15-0.55;c<L*0.15;c+=0.1)B(c,c+0.05,FY,FY+0.008,sg*a1,sg*fo,'#2a2a28');}
    CY(L-0.06,FY+0.25,0,L+0.08,FY+0.25,0,0.03,8,DK);}
  return L;}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){let Lb=0;try{Lb=bonParts(base,x,z0,z1,cl)||0;}catch(e){console.warn(e);}return _n.call(this,base,x+Lb,z0,z1,cl);};}
// 工房：「前後」に「ボンネット」の小分類
{const i=TABS.ext.indexOf('バンパー');if(i>=0&&!TABS.ext.includes('ボンネット'))TABS.ext.splice(i,0,'ボンネット');
  const g=PGROUPS.ext.find(x=>x[1].includes('バンパー'));if(g&&!g[1].includes('ボンネット'))g[1].splice(g[1].indexOf('バンパー'),0,'ボンネット');}
const BONSN={us:'アメリカ型<small>長いボンネット</small>',eu:'ヨーロッパ型<small>短い鼻</small>',mil:'軍用トラック<small>角ばった鼻</small>',mine:'鉱山ダンプ<small>足場と階段</small>',fire:'消防車<small>回転灯とサイレン</small>',old:'古いトラック<small>丸い鼻</small>'};
const BONSVG={us:'M2 26h44v-8l-2-3H20l-2-6h-4v6H2z',eu:'M2 26h44v-12l-14-6H2z',mil:'M2 26h44v-10l-4-3H2z',mine:'M2 26h44V8H32v6H2z',fire:'M2 26h44v-9l-3-4l-5-1H2z',old:'M2 26h44c0-8-4-14-12-14H2z'};
EXTTABS['ボンネット']=()=>{const b=bonOf(),cur=b?b.k:'';
  const btn=(k,n,sv)=>`<button class="it" data-keep data-bon="${k}"${cur===k?' style="outline:2px solid var(--ac)"':''}><div style="line-height:0;margin-bottom:2px"><svg width="48" height="30" viewBox="0 0 48 30"><rect x="0" y="0" width="12" height="26" fill="#5a5848" stroke="#222"/>${sv?`<path d="${sv}" transform="translate(10,0) scale(0.78,1)" fill="#a08a50" stroke="#222"/>`:''}</svg></div>${n}</button>`;
  let h=btn('','なし','')+SEP('ボンネットの形')+Object.entries(BONK).map(([k,v])=>btn(k,BONSN[k],BONSVG[k])).join('');
  h+=SEP('ボンネットの長さ')+BONLN.map((n,q)=>`<button class="it${(b?b.l==null?1:b.l:1)===q?' on':''}" data-bonl="${q}">${n}<small>×${BONLM[q]}</small></button>`).join('');
  const sv=b?b.s||1:1;h+=SEP('ボンネットの大きさ')+`<div class="svv" style="display:inline-block;border:1px dashed var(--dim);border-radius:6px;padding:4px 8px;margin:2px 4px;min-width:52px;text-align:center">×${sv.toFixed(2)}</div>`+
    [['-0.25','小さく'],['-0.05','少し小さく'],['0.05','少し大きく'],['0.25','大きく']].map(([d,n])=>`<button class="it" data-bons="${d}">${n}<small>${d>0?'+':''}${d}</small></button>`).join('')+`<button class="it" data-bons="r">↺ 最初に<small>×1</small></button>`;
  return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:280px">ボンネットは車台の前に突き出すエンジンの箱です。付けるとバンパーはボンネットの先へ移ります。長さと大きさは「⚙ 調整」で選びます（見た目だけ）。</div>';};
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);
  const ed=fn=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();fn();changed(true);buildPalette();};
  document.querySelectorAll('[data-bon]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();const k=e.dataset.bon;ed(()=>{if(!k)delete CFG.bon;else CFG.bon=Object.assign({l:1,s:1},CFG.bon||{},{k});});toast(k?'ボンネットを「'+BONK[k][0]+'」にしました':'ボンネットを外しました');});
  document.querySelectorAll('[data-bonl]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();if(!bonOf()){toast('先にボンネットの形を選んでください');return;}ed(()=>CFG.bon.l=+e.dataset.bonl);toast('ボンネットの長さを「'+BONLN[CFG.bon.l]+'」にしました');});
  document.querySelectorAll('[data-bons]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();if(!bonOf()){toast('先にボンネットの形を選んでください');return;}const d=e.dataset.bons;
    ed(()=>{const b=CFG.bon;b.s=d==='r'?1:Math.round(Math.max(0.5,Math.min(2,(b.s||1)+(+d)))*100)/100;});toast('ボンネットの大きさを×'+CFG.bon.s.toFixed(2)+'にしました');});};}
// 造形をさらに複雑に（作者の指示 2026-12-18）：ボンネットに細部を足す（継ぎ目・鋲の列・ちょうつがい・留め金・鏡・けん引のフック・種類ごとの小物）
function bonDetail(base,x,z0,z1,cl){const b=bonOf();if(!b)return;const k=b.k,s=b.s||1,[,,hb,wb]=BONK[k],L=bonLen(),hh=hb*s,zc=(z0+z1)/2,hw=(z1-z0)/2,bw=Math.min(hw-0.04,wb*s);
  const a1=bw*({us:0.82,eu:1,mil:0.78,mine:0.82,fire:0.92,old:1})[k],top=k==='mine'?FY+hh*0.82:k==='old'?FY+hh:FY+hh;
  const CH='#c8ccd0',DK='#2a2a28',BK='#141412',AM='#f0a020',YE='#e0b020';const P=p=>{base.push(p);return p;};
  const B=(c0,c1,y0,y1,a0,a1_,cc,o)=>P(boxPart(x+Math.min(c0,c1),Math.min(y0,y1),zc+Math.min(a0,a1_),x+Math.max(c0,c1),Math.max(y0,y1),zc+Math.max(a0,a1_),cc,o));
  const CY=(c0,y0,a0,c1,y1,a1_,r,n,cc,o)=>P(wcyl([x+c0,y0,zc+a0],[x+c1,y1,zc+a1_],r,n,cc,o));
  const GL=(c0,c1,y0,y1,a0,a1_,cc,g)=>{const p=B(c0,c1,y0,y1,a0,a1_,cc||'#fff2c0',{em:1});p.glow=g==null?0.5:g;};
  const RIV=(c0,c1,y,a,n,sg)=>{for(let q=0;q<n;q++){const c=c0+(c1-c0)*(q+0.5)/n;B(c-0.024,c+0.024,y-0.022,y+0.022,a,a+sg*0.02,'#9a9ea0');}};
  const MIR=(sg)=>{const ao=sg*(Math.min(hw,a1+0.35)+0.15),y0=FY+hh*0.55;P(beamPart([x+0.08,y0,zc+sg*a1],[x+0.08,y0+0.12,zc+ao],0.055,CH));P(beamPart([x+0.08,y0+0.3,zc+sg*a1],[x+0.08,y0+0.2,zc+ao],0.035,CH));CY(0.08,y0+0.05,ao,0.08,top+0.8*s,ao,0.035,8,CH);
    B(0.0,0.14,top+0.08*s,top+0.7*s,ao-sg*0.03,ao+sg*0.16,DK);B(0.14,0.15,top+0.12*s,top+0.66*s,ao,ao+sg*0.13,'#9ab8cc',{em:1});B(0.0,0.14,top-0.18*s,top+0.04*s,ao-sg*0.03,ao+sg*0.13,DK);B(0.14,0.15,top-0.15*s,top+0.01*s,ao,ao+sg*0.1,'#9ab8cc',{em:1});
    for(const y of[top+0.08*s,top+0.7*s,top-0.18*s])B(0.03,0.11,y-0.02,y+0.02,sg*(a1+0.01),ao,CH);};
  // 共通：上の継ぎ目と鋲の列・ちょうつがい・横の留め金・けん引のフック・鏡
  if(k!=='old'){for(const t of[0.33,0.66])B(L*t-0.008,L*t+0.008,top,top+0.006,-a1*0.95,a1*0.95,DK);for(const sg of[-1,1])RIV(0.05,L-0.12,top+0.004,sg*a1*0.93,Math.max(4,Math.round(L*4)),-sg);}
  for(const sg of[-1,1]){for(const c of[0.12,L*0.5])B(c,c+0.1,top-0.04,top+0.015,sg*(a1-0.02),sg*(a1+0.025),DK);
    const ya=FY+hh*0.62;B(L*0.55,L*0.55+0.08,ya-0.05,ya+0.05,sg*a1,sg*(a1+0.03),'#5a5a54');B(L*0.55+0.02,L*0.55+0.06,ya-0.1,ya+0.02,sg*(a1+0.03),sg*(a1+0.05),CH);
    CY(L-0.05,FY-0.3,sg*bw*0.45,L+0.12,FY-0.3,sg*bw*0.45,0.05,8,DK);B(L+0.08,L+0.16,FY-0.38,FY-0.22,sg*bw*0.45-0.03,sg*bw*0.45+0.03,'#c03020');
    if(k!=='mine')MIR(sg);}
  {const HY={us:[0.58,0.9,0.12,0.5],eu:[0.62,0.88,0.06,0.33],mil:[0.47,0.84,0.12,0.5],fire:[0.53,0.72,0.12,0.5]}[k];
    if(HY)for(const sg of[-1,1]){const [ya,yb,ca,cb]=HY,y0=FY+hh*ya,y1=FY+hh*yb,c0=L*ca,c1=L*cb,o=sg*a1,pc=shadeHex(k==='fire'?'#b8201c':CAB,0.9);
      B(c0,c1,y0,y1,o,o+sg*0.014,pc);B(c0,c1,y0-0.012,y0+0.004,o,o+sg*0.024,BK);B(c0,c1,y1-0.004,y1+0.012,o,o+sg*0.024,BK);B(c0-0.012,c0+0.004,y0,y1,o,o+sg*0.024,BK);B(c1-0.004,c1+0.012,y0,y1,o,o+sg*0.024,BK);
      B(c1-0.12,c1-0.05,(y0+y1)/2-0.02,(y0+y1)/2+0.02,o+sg*0.014,o+sg*0.05,CH);for(const y of[y0+0.05,y1-0.09])B(c0+0.02,c0+0.07,y,y+0.04,o,o+sg*0.035,'#5a5a54');
      for(const y of[y0+0.03,y1-0.03])for(const c of[c0+0.03,c1-0.03])B(c-0.018,c+0.018,y-0.018,y+0.018,o+sg*0.014,o+sg*0.03,'#9a9ea0');
      if(k!=='us'){const v0=Math.max(c1+0.06,L*0.6),v1=Math.min(L-0.12,v0+0.5);for(let c=v0;c<v1-0.04;c+=0.07){B(c,c+0.04,y0+0.02,y1-0.02,o,o+sg*0.008,BK);B(c+0.04,c+0.06,y0+0.02,y1-0.02,o,o+sg*0.03,shadeHex(pc,1.1));}}}}
  if(k==='us')for(const sg of[-1,1])for(let q=0;q<2;q++){const a=sg*(bw*0.62+q*0.17+0.07);B(L-0.05,L+0.08,FY+hh*0.15,FY+hh*0.33,a-0.09,a+0.09,CH);B(L+0.08,L+0.09,FY+hh*0.16,FY+hh*0.32,a-0.075,a+0.075,'#fff8d8',{em:1});}
  if(k==='us'){for(const sg of[-1,1]){B(0.1,L*0.95,FY+hh*0.08,FY+hh*0.11,sg*(bw+0.002),sg*(bw+0.012),CH);B(0.0,0.06,FY-0.55,FY+0.1,sg*(bw*0.75),sg*Math.min(hw,bw+0.1),BK);
      B(0.06,0.062,FY-0.4,FY-0.1,sg*(bw*0.8),sg*Math.min(hw,bw+0.05),CH);GL(L*0.85,L*0.85+0.05,FY+hh*0.52,FY+hh*0.56,sg*bw*0.92,sg*bw*0.92+0.04,AM,0.6);}
    B(L-0.1,L+0.02,top+0.01,top+0.13,-a1*0.85,a1*0.85,'#3a3a40',{op:0.7});P(beamPart([x+0.2,top,zc+a1*0.6],[x+0.1,top+1.3*s,zc+a1*0.6],0.012,BK));
    for(const sg of[-1,1])CY(L*0.2,top+0.05,sg*0.25,L*0.2+0.4*s,top+0.05,sg*0.25,0.035,8,CH);}
  else if(k==='eu'){B(L+0.02,L+0.06,FY+hh*0.58,FY+hh*0.62,-a1*0.9,a1*0.9,CH);for(let q=0;q<6;q++)B(L*0.35+q*0.06,L*0.35+q*0.06+0.03,FY+hh*0.9,FY+hh*0.95,-a1*0.3,a1*0.3,BK);
    for(const sg of[-1,1]){for(let q=0;q<2;q++){const y=FY-0.3-q*0.3;for(let r=0;r<4;r++)B(L*0.3+0.04+r*0.08,L*0.3+0.08+r*0.08,y+0.04,y+0.045,sg*(a1-0.02),sg*(a1+0.18),'#3a3a36');}
      B(L*0.1,L*0.9,FY+0.05,FY+0.1,sg*(a1+0.001),sg*(a1+0.012),'#e0e0d8');}
    B(L+0.08,L+0.11,FY+0.05,FY+0.17,-0.25,0.25,'#f0f0e8');B(L+0.11,L+0.115,FY+0.08,FY+0.14,-0.2,0.2,BK);}
  else if(k==='mil'){for(let q=0;q<8;q++){const c=L*0.25+q*0.07;B(c,c+0.035,top,top+0.02,-a1*0.5,a1*0.5,BK);}
    for(const sg of[-1,1]){CY(0.1,top-0.02,sg*(a1+0.06),0.1,top+1.6*s,sg*(a1+0.06),0.012,6,BK);P(prismY(x+0.1,zc+sg*(a1+0.06),0.05,top-0.1,top,8,DK));
      for(const c of[0.3,L-0.3])CY(c,FY+hh*0.4,sg*(a1+0.02),c,FY+hh*0.4,sg*(a1+0.06),0.04,8,'#5a5a54');
      B(L+0.08,L+0.1,FY+hh*0.15,FY+hh*0.3,sg*a1*0.45-0.2,sg*a1*0.45+0.2,'#3a4a2a');B(L+0.1,L+0.105,FY+hh*0.18,FY+hh*0.27,sg*a1*0.45-0.15,sg*a1*0.45+0.15,'#e0e0d8');}
    for(let q=0;q<3;q++)B(L*0.3+q*0.25,L*0.3+q*0.25+0.12,top+0.006,top+0.012,-0.08,0.08,'#e0e0d8');}
  else if(k==='mine'){const ya=FY+hh+0.07;for(const sg of[-1,1]){for(let q=0;q<3;q++)B(0.2+q*(L-0.6)/3,0.2+(q+0.85)*(L-0.6)/3,ya,ya+0.02,sg*0.05,sg*Math.min(hw,a1+0.3)*0.8,'#6a6a64');
      P(prismY(x+L*0.12,zc+sg*bw*0.85,0.08,ya,ya+0.45,10,'#c02020'));P(prismY(x+L*0.12,zc+sg*bw*0.85,0.03,ya+0.45,ya+0.52,8,DK));
      const pa=sg*(Math.min(hw,a1+0.3)-0.03);P(prismY(x+L*0.6,zc+pa,0.06,ya+1.0,ya+1.15,10,AM,{em:1}));P(prismY(x+L*0.6,zc+pa,0.07,ya+1.15,ya+1.18,10,DK));
      for(let q=0;q<3;q++){const c=L*0.2+q*0.35;CY(c,FY+hh*0.3,sg*(a1*0.82+0.03),c,FY+hh*0.6,sg*(a1*0.82+0.03),0.03,8,'#1a1a18');}}
    B(L-0.5,L-0.1,FY+hh+0.0,FY+hh+0.012,-a1*0.3,a1*0.3,'#f0f0e8');}
  else if(k==='fire'){for(const sg of[-1,1]){CY(0.15,FY+hh*0.75,sg*(a1+0.05),L-0.25,FY+hh*0.75,sg*(a1+0.05),0.02,8,CH);for(const c of[0.15,L-0.25])CY(c,FY+hh*0.75,sg*a1,c,FY+hh*0.75,sg*(a1+0.05),0.015,6,CH);
      for(let q=0;q<3;q++)GL(0.3+q*(L-0.6)/2,0.36+q*(L-0.6)/2,FY+hh*0.08,FY+hh*0.12,sg*(a1+0.001),sg*(a1+0.012),'#ff4020',0.4);}
    CY(L-0.3,top,0,L-0.15,top+0.08,0,0.03,8,CH);B(L-0.2,L-0.1,top+0.06,top+0.12,-0.015,0.015,CH);}
  else if(k==='old'){const yc=FY+hh-a1*0.75;for(const sg of[-1,1]){B(0.05,L-0.1,yc+a1*0.3,yc+a1*0.33,sg*a1*0.93,sg*a1*0.96,CH);
      for(const c of[0.15,L-0.3])B(c,c+0.12,yc-0.05,yc+0.05,sg*(a1+0.001),sg*(a1+0.03),CH);}
    const ts=1;const ta=Math.min(hw,a1+0.5)*0.75+a1*0.25;CY(L*0.25,FY+0.45*s,ta,L*0.25,FY+0.45*s,ta+0.2*s,0.35*s,20,BK);CY(L*0.25,FY+0.45*s,ta+0.2*s,L*0.25,FY+0.45*s,ta+0.21*s,0.2*s,14,'#c8b48a');
    for(const sg of[-1,1])CY(L*0.6,yc+a1*0.85,sg*0.15,L*0.6+0.35*s,yc+a1*0.85,sg*0.15,0.04,8,CH);B(L-0.05,L+0.02,FY+0.05,FY+0.2,-0.25,0.25,'#e0d8a0');B(L+0.02,L+0.025,FY+0.08,FY+0.17,-0.2,0.2,BK);}}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const L=_b.apply(this,arguments);if(L)try{bonDetail(base,x,z0,z1,cl);}catch(e){console.warn(e);}return L;};}
// 講評で直した所（2026-12-18）：塗装で塗る（前輪と泥よけは作者の指示で外した）
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const n0=base.length;const L=_b.apply(this,arguments);if(L){
  const v=(CFG.endc||{}).B;if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}}return L;};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);
  const n=document.querySelector('#pal [data-epaint="N"],[data-epaint="N"]');if(n&&!document.querySelector('[data-bpaint]')){const c=n.cloneNode(true);delete c.dataset.epaint;c.dataset.bpaint='1';c.innerHTML=c.innerHTML.replace('バンパー','ボンネット').replace(/<small>[^<]*<\/small>/,'<small>前に突き出す箱</small>');
    n.parentNode.insertBefore(c,n.nextSibling);c.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}if(typeof ptSync==='function')ptSync();pushHist();CFG.endc=Object.assign({},CFG.endc||{});CFG.endc.B=ptKeep(EPC,CFG.endc.B)||null;changed(true);buildPalette();toast(EPC?'ボンネットを塗りました':'ボンネットを元の色に戻しました');};}
  const al=document.querySelector('[data-epaint="all"]');if(al&&!al._bon){al._bon=1;al.addEventListener('click',()=>{CFG.endc=Object.assign({},CFG.endc||{});CFG.endc.B=ptKeep(EPC,CFG.endc.B)||null;changed(true);});}};}
{const _pw=ptWhole;ptWhole=function(){const c0=CFG.endc,b0=(c0||{}).B,r=_pw.apply(this,arguments);if(CFG.endc&&CFG.endc!==c0&&'N'in CFG.endc){CFG.endc.B=ptKeep(ptBrush(),b0)||null;changed(true);}return r;};}
// ボンネットの部品の絵：ゲームの形をそのまま小さく描く（講評で直した 2026-12-18）
function bonThumb(k){const key='bon3_'+k;if(THUMB[key])return THUMB[key];const sv=CFG.bon,se=CFG.endc;try{CFG.bon={k,l:1,s:1};CFG.endc=null;const parts=[boxPart(-0.45,0.35,-1.2,0,FY+1.0,1.2,shadeHex(CAB,0.8))];
  bonParts(parts,0,-1.2,1.2,0.35);return THUMB[key]=thumbFromParts(parts,0.8,FY*0.6,0);}catch(e){console.warn(e);return null;}finally{CFG.bon=sv;CFG.endc=se;}}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);
  document.querySelectorAll('[data-bon]').forEach(b=>{const k=b.dataset.bon;if(!k||b.querySelector('img'))return;const u=bonThumb(k),ic=b.querySelector('div');if(u&&ic)ic.outerHTML=`<img src="${u}">`;});};}
// ==== 歩行戦車の足先を10種類足す（パーツと造形の追加の4つ目 2026-12-18。作者が1A・2A・3Aを選択）====
// つま先（足首が原点、地面が -fh、x が外向き）。op＝指の開き（1＝開く・0＝閉じる。ネコと恐竜だけが動く）
Object.assign(LTOE,{pile:{n:'三本足の杭',sm:'杭と3本の爪',fh:0.68},elephant:{n:'象の足',sm:'丸い足と爪',fh:0.41},cat:{n:'ネコの足',sm:'肉球と出る爪',fh:0.35,anim:1},
  dino:{n:'恐竜の足',sm:'3本指と鉤爪',fh:0.43,anim:1},cloven:{n:'割れたひづめ',sm:'2つに分かれる',fh:0.38},magnet:{n:'磁石の吸着板',sm:'コイルの円盤',fh:0.32},
  anchor:{n:'錨の爪',sm:'2枚の爪',fh:0.54},piston:{n:'油圧の接地板',sm:'3本の緩衝器',fh:0.59},mech:{n:'ロボットの足',sm:'つま先とかかと',fh:0.32},insect:{n:'虫の鉤爪',sm:'2本の鉤と吸盤',fh:0.46}});
function ntoe(P,t,q,fh,col,lv,op){q*=1.55;const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(Math.min(x0,x1),Math.min(y0,y1),Math.min(z0,z1),Math.max(x0,x1),Math.max(y0,y1),Math.max(z0,z1),c,o)),
  CY=(ax,cx,cy,cz,r,h0,h1,n,c)=>P.push(lgCyl(ax,cx,cy,cz,r,h0,h1,n,c)),BM=(a,b,w,c)=>P.push(beamPart(a,b,w,c)),dk=shadeHex(col,.8),ST='#3a3a36',SB='#8a887a',RB='#1e1e1c';
  const ank=(r,y0)=>{CY('y',0,0,0,r,y0,fh*.06,12,shadeHex(col,.85));CY('y',0,0,0,r*1.12,y0,y0+fh*.08,12,ST);for(let k=0;k<6+lv;k++){const a=k/(6+lv)*Math.PI*2;B(Math.cos(a)*r*1.1-q*.025,y0+fh*.08,Math.sin(a)*r*1.1-q*.025,Math.cos(a)*r*1.1+q*.025,y0+fh*.11,Math.sin(a)*r*1.1+q*.025,LGC.bolt);}};
  // 曲がった爪：根元 p から向き (dx,dz) へ、下へ曲がる
  const claw=(p,dx,dz,L,w,c,dr)=>{dr=dr==null?0.75:dr;let a=[...p];for(let k=0;k<4;k++){const t=(k+1)/4,b=[p[0]+dx*L*Math.sin(t*1.3)/Math.sin(1.3),p[1]-L*dr*t*t,p[2]+dz*L*Math.sin(t*1.3)/Math.sin(1.3)];BM(a,b,w*(1-k*.2),c||'#c8ccd0');a=b;}};
  if(t==='pile'){ank(q*.42,-fh*.3);CY('y',0,0,0,q*.3,-fh*.62,-fh*.3,10,ST);for(let i=0;i<4;i++){const y1=-fh*.62-fh*.38*i/4,y0=-fh*.62-fh*.38*(i+1)/4;CY('y',0,y0,0,q*.26*(1-i/4.4)+q*.02,0,y1-y0,10,i>2?SB:'#5a5a52');}
    for(let k=0;k<3;k++){const a=k/3*Math.PI*2+Math.PI/2,dx=Math.cos(a),dz=Math.sin(a),p0=[dx*q*.4,-fh*.3,dz*q*.4],p1=[dx*q*.95,-fh*.62,dz*q*.95],p2=[dx*q*1.15,-fh,dz*q*1.15];
      BM(p0,p1,q*.18,dk);BM(p1,p2,q*.12,SB);CY('y',p1[0],p1[1],p1[2],q*.12,-q*.08,q*.08,8,LGC.iron);BM([dx*q*.3,-fh*.1,dz*q*.3],[p1[0]*.85,p1[1]+q*.12,p1[2]*.85],q*.06,LGC.hyd);}
    if(lv>=2)CY('y',0,0,0,q*.44,-fh*.24,-fh*.2,12,LGC.yel);return;}
  if(t==='elephant'){CY('y',0,-fh,0,q*.82,0,fh*.12,18,RB);CY('y',0,-fh*.88,0,q*.78,0,fh*.5,18,shadeHex(col,.88));CY('y',0,-fh*.38,0,q*.62,0,fh*.44,16,shadeHex(col,.95));
    for(const y of[-fh*.7,-fh*.5,-fh*.3])CY('y',0,y,0,q*(y<-fh*.45?.8:.66),0,fh*.04,18,ST);
    for(let k=0;k<5;k++){const a=(k-2)*0.42,dx=Math.cos(a),dz=Math.sin(a);B(dx*q*.7-q*.1,-fh*.98,dz*q*.7-q*.1,dx*q*.7+q*.12,-fh*.68,dz*q*.7+q*.1,'#d8d0b8');B(dx*q*.82-q*.03,-fh*.94,dz*q*.82-q*.08,dx*q*.82+q*.04,-fh*.72,dz*q*.82+q*.08,'#b8b098');}
    if(lv>=2)for(let k=0;k<10;k++){const a=k/10*Math.PI*2;B(Math.cos(a)*q*.79-q*.03,-fh*.56,Math.sin(a)*q*.79-q*.03,Math.cos(a)*q*.79+q*.03,-fh*.5,Math.sin(a)*q*.79+q*.03,LGC.bolt);}
    if(lv>=3)CY('y',0,-fh*.1,0,q*.64,0,fh*.05,16,LGC.yel);return;}
  if(t==='cat'){ank(q*.34,-fh*.35);const sp=0.2+0.26*op,ex=op;
    // 手のひらの肉球（3つの丸の重なり）
    for(const [x,z,r] of[[q*.18,0,q*.42],[-q*.05,-q*.22,q*.3],[-q*.05,q*.22,q*.3]]){CY('y',x,-fh,z,r,0,fh*.22,14,RB);CY('y',x,-fh*.78,z,r*1.05,0,fh*.28,14,shadeHex(col,.9));}
    B(-q*.25,-fh*.52,-q*.32,q*.35,-fh*.35,q*.32,dk);
    for(let k=0;k<4;k++){const a=(k-1.5)*sp,dx=Math.cos(a),dz=Math.sin(a),rr=q*(k===0||k===3?.66:.76),px=dx*rr,pz=dz*rr;
      CY('y',px,-fh,pz,q*.2,0,fh*.22,12,'#4a3434');CY('y',px,-fh*.8,pz,q*.21,0,fh*.35,12,shadeHex(col,.9));BM([dx*q*.3,-fh*.5,dz*q*.3],[px,-fh*.55,pz],q*.15,dk);CY('y',px,-fh*.45,pz,q*.2,0,fh*.06,12,ST);
      // 出る爪：開くほど前へ出て下がる
      B(px-q*.09+dx*q*.12,-fh*.62,pz-q*.09+dz*q*.12,px+q*.09+dx*q*.12,-fh*.5,pz+q*.09+dz*q*.12,ST);claw([px+dx*q*(0.08+0.12*ex),-fh*.56,pz+dz*q*(0.08+0.12*ex)],dx,dz,q*(0.1+0.22*ex),q*.11,'#d8dcdf',0.9);
      if(lv>=2)BM([dx*q*.2,-fh*.3,dz*q*.2],[px*.95,-fh*.42,pz*.95],q*.04,LGC.hyd);}
    CY('y',-q*.5,-fh*.85,0,q*.14,0,fh*.3,10,RB);return;}
  if(t==='dino'){ank(q*.4,-fh*.25);B(-q*.35,-fh*.55,-q*.38,q*.45,-fh*.22,q*.38,dk);CY('z',q*.05,-fh*.5,0,q*.2,-q*.42,q*.42,12,LGC.iron);
    const sp=0.07+0.5*op;for(let k=0;k<3;k++){const a=(k-1)*sp,dx=Math.cos(a),dz=Math.sin(a),L=q*(k===1?1.35:1.1)*(0.8+0.2*op),j0=[dx*q*.35,-fh*.5,dz*q*.35],j1=[dx*L*.55,-fh*.8+q*.12*(1-op),dz*L*.55],j2=[dx*L*(0.85+0.15*op),-fh*.86+q*.4*(1-op),dz*L*(0.85+0.15*op)];
      BM(j0,j1,q*.26,shadeHex(col,.88));BM(j1,j2,q*.2,shadeHex(col,.82));CY('y',j1[0],j1[1],j1[2],q*.15,-q*.14,q*.14,10,ST);CY('y',j2[0],j2[1],j2[2],q*.12,-q*.1,q*.1,10,ST);
      B(j1[0]-q*.12,-fh,j1[2]-q*.12,j1[0]+q*.12,-fh*.88,j1[2]+q*.12,RB);for(let r=0;r<2;r++){const m=[j0[0]+(j1[0]-j0[0])*(r+.5)/2,j0[1]+(j1[1]-j0[1])*(r+.5)/2+q*.13,j0[2]+(j1[2]-j0[2])*(r+.5)/2];B(m[0]-q*.06,m[1]-q*.03,m[2]-q*.06,m[0]+q*.06,m[1]+q*.03,m[2]+q*.06,shadeHex(col,1.08));}
      claw([j2[0]+dx*q*.06,j2[1],j2[2]+dz*q*.06],dx*(0.4+0.6*op),dz*(0.4+0.6*op),q*.42,q*.11,'#2a2826',0.75+0.9*(1-op));if(lv>=2)BM([j0[0],j0[1]+q*.16,j0[2]],[j1[0],j1[1]+q*.16,j1[2]],q*.06,LGC.hyd);}
    // かかとの爪（後ろ）
    BM([-q*.3,-fh*.45,0],[-q*.6,-fh*.75,0],q*.16,shadeHex(col,.85));claw([-q*.6,-fh*.75,0],-1,0,q*.25,q*.08,'#2a2826');return;}
  if(t==='cloven'){ank(q*.44,-fh*.45);for(const s of[-1,1]){const pts=[];for(let k=0;k<=8;k++){const a=-Math.PI/2+k/8*Math.PI;pts.push([Math.cos(a)*q*.62,-fh,s*q*.05+s*(Math.sin(a)*.5+.5)*q*.5]);}pts.push([-q*.5,-fh,s*q*.05]);
      P.push(lgExt(pts,[0,fh*.5,0],'#2e2e2a'));const sh=pts.map(p=>[p[0]*1.04,-fh-q*.03,p[2]]);P.push(lgExt(sh,[0,q*.05,0],SB));for(let k=1;k<8;k+=2){const p=pts[k];B(p[0]-q*.03,-fh*.85,p[2]-q*.03,p[0]+q*.03,-fh*.75,p[2]+q*.03,'#c8ccd0');}}
    B(-q*.6,-fh,-q*.05,q*.66,-fh*.4,q*.05,RB);CY('y',0,-fh*.52,0,q*.56,0,fh*.1,14,ST);if(lv>=2)for(let k=0;k<12;k++){const a=k/12*Math.PI*2;B(Math.cos(a)*q*.5-q*.015,-fh*.42,Math.sin(a)*q*.5-q*.015,Math.cos(a)*q*.5+q*.015,-fh*.25,Math.sin(a)*q*.5+q*.015,'#6a6458');}return;}
  if(t==='magnet'){ank(q*.36,-fh*.5);CY('y',0,-fh,0,q*.95,0,fh*.3,20,'#3a3c40');CY('y',0,-fh*.7,0,q*.82,0,fh*.12,20,'#b06a28');CY('y',0,-fh*.58,0,q*.7,0,fh*.1,18,'#3a3c40');
    for(let k=0;k<3;k++)CY('y',0,-fh*.98+k*fh*.08,0,q*(0.96+k*0),0,fh*.02,20,k===1?'#c87a30':'#202224');
    const g=boxPart(-q*.3,-fh-q*.012,-q*.3,q*.3,-fh-q*.004,q*.3,'#60c8ff',{em:1});g.glow=.4;P.push(g);
    for(let k=0;k<8;k++){const a=k/8*Math.PI*2;B(Math.cos(a)*q*.92-q*.05,-fh*.72,Math.sin(a)*q*.92-q*.05,Math.cos(a)*q*.92+q*.05,-fh*.5,Math.sin(a)*q*.92+q*.05,k%2?LGC.yel:RB);}
    BM([q*.2,-fh*.48,0],[q*.55,-fh*.1,q*.2],q*.07,RB);if(lv>=2)B(-q*.12,-fh*.5,q*.6,q*.12,-fh*.3,q*.75,LGC.dark);return;}
  if(t==='anchor'){ank(q*.36,-fh*.2);CY('y',0,-fh*.75,0,q*.18,0,fh*.55,10,ST);CY('y',0,-fh*.25,0,q*.3,0,fh*.06,12,LGC.yel);
    B(-q*.12,-fh,-q*.12,q*.12,-fh*.75,q*.12,SB);
    for(const s of[-1,1]){let a=[0,-fh*.85,0];for(let k=0;k<5;k++){const t2=(k+1)/5,b=[s*q*1.05*Math.sin(t2*1.4),-fh*.85+fh*.55*t2*t2,0];BM(a,b,q*.2*(1-k*.1),dk);a=b;}
      P.push(lgExt([[a[0],a[1]-q*.05,-q*.22],[a[0]+s*q*.25,a[1]-q*.2,0],[a[0],a[1]-q*.05,q*.22],[a[0]-s*q*.18,a[1]+q*.02,0]],[0,q*.08,0],SB));}
    CY('z',0,-fh*.88,0,q*.14,-q*.35,q*.35,10,LGC.iron);for(const z of[-q*.35,q*.35])CY('z',0,-fh*.88,z,q*.2,-q*.03,q*.03,10,ST);return;}
  if(t==='piston'){ank(q*.4,-fh*.18);B(-q*.55,-fh*.32,-q*.55,q*.55,-fh*.18,q*.55,dk);
    for(let k=0;k<3;k++){const a=k/3*Math.PI*2,x=Math.cos(a)*q*.38,z=Math.sin(a)*q*.38;CY('y',x,-fh*.62,z,q*.12,0,fh*.3,10,ST);CY('y',x,-fh*.85,z,q*.07,0,fh*.25,8,'#d8dcdf');
      for(let r=0;r<5;r++)CY('y',x,-fh*.6+r*fh*.055,z,q*.15,0,fh*.018,10,LGC.org);}
    const hx6=[];for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.PI/6;hx6.push([Math.cos(a)*q*.8,-fh,Math.sin(a)*q*.8]);}P.push(lgExt(hx6,[0,fh*.12,0],SB));P.push(lgExt(hx6.map(p=>[p[0]*.94,-fh*.88,p[2]*.94]),[0,fh*.04,0],ST));
    for(let k=0;k<6;k++){const p=hx6[k];B(p[0]*.85-q*.03,-fh*.86,p[2]*.85-q*.03,p[0]*.85+q*.03,-fh*.82,p[2]*.85+q*.03,LGC.bolt);}
    for(let k=-2;k<=2;k++)B(-q*.66,-fh-q*.02,k*q*.25-q*.04,q*.66,-fh,k*q*.25+q*.04,RB);if(lv>=2)for(const z of[-1,1])B(-q*.5,-fh*.32,z*q*.55,q*.5,-fh*.26,z*q*.57,LGC.yel);return;}
  if(t==='mech'){ank(q*.36,-fh*.4);// かかと・土踏まず・つま先の3枚の板（つま先は少し上へ反る）
    B(-q*.7,-fh,-q*.5,-q*.15,-fh*.6,q*.5,dk);B(-q*.12,-fh*.98,-q*.52,q*.45,-fh*.55,q*.52,shadeHex(col,.92));P.push(lgExt([[q*.48,-fh*.96,-q*.48],[q*1.05,-fh*.86,-q*.4],[q*1.05,-fh*.86,q*.4],[q*.48,-fh*.96,q*.48]],[0,fh*.36,0],shadeHex(col,.86)));
    for(const x of[-q*.14,q*.46])CY('z',x,-fh*.7,0,q*.1,-q*.5,q*.5,10,LGC.iron);B(-q*.72,-fh-q*.03,-q*.52,q*1.05,-fh,q*.52,RB);for(let k=0;k<7;k++){const x=-q*.65+k*q*.25;B(x,-fh-q*.05,-q*.5,x+q*.1,-fh-q*.03,q*.5,'#141412');}
    B(q*.6,-fh*.62,-q*.36,q*.98,-fh*.55,q*.36,LGC.yel);B(-q*.68,-fh*.62,-q*.2,-q*.4,-fh*.55,q*.2,LGC.yel);BM([-q*.1,-fh*.3,0],[-q*.55,-fh*.6,0],q*.08,LGC.hyd);BM([q*.1,-fh*.3,0],[q*.7,-fh*.55,0],q*.08,LGC.hyd);
    for(const z of[-q*.53,q*.53])for(const x of[-q*.4,q*.15,q*.7])B(x-q*.03,-fh*.85,z-q*.01,x+q*.03,-fh*.79,z+q*.01,LGC.bolt);return;}
  if(t==='insect'){ank(q*.26,-fh*.2);for(let k=0;k<4;k++){const y0=-fh*.2-k*fh*.14;CY('y',k*q*.08,y0-fh*.13,0,q*(0.2-k*.025),0,fh*.13,10,k%2?dk:shadeHex(col,.9));CY('y',k*q*.08,y0-fh*.02,0,q*(0.22-k*.025),0,fh*.025,10,ST);}
    const bt=[q*.32,-fh*.78,0];CY('y',bt[0],bt[1]-fh*.06,0,q*.14,0,fh*.12,10,shadeHex(col,.8));
    for(const s of[-1,1]){let a=[bt[0],bt[1],s*q*.08];for(let k=0;k<5;k++){const t2=(k+1)/5,b=[bt[0]+q*.5*Math.sin(t2*2.2),bt[1]-fh*.22*Math.sin(t2*Math.PI*.9),s*q*(0.08+0.35*t2)];BM(a,b,q*.13*(1-k*.14),'#1e1c1a');a=b;}BM([bt[0],bt[1]+q*.05,0],[bt[0]+q*.25,bt[1]+q*.2,s*q*.15],q*.05,LGC.hyd);}
    CY('y',bt[0]+q*.15,-fh,0,q*.16,0,fh*.12,10,'#8a5a3a');for(let k=0;k<5;k++)B(bt[0]+q*.05+k*q*.04,-fh+fh*.12,-q*.1,bt[0]+q*.07+k*q*.04,-fh+fh*.14,q*.1,'#5a3a2a');return;}}
{const _t=lgToe;lgToe=function(P,t,q,fh,col,lv,op){if(LTOE[t]&&(t in NTOEK))return ntoe(P,t,q,fh,col,lv,op==null?1:op);return _t.apply(this,arguments);};}
const NTOEK={pile:1,elephant:1,cat:1,dino:1,cloven:1,magnet:1,anchor:1,piston:1,mech:1,insect:1};
// 足先だけの大きさ（×0.5〜×2）：足首から同じ倍率で大きくし、車高はそのぶん上がる
const toeSc=()=>{const g=CFG.legs||{};return clamp(+g.ts||1,0.5,2);};
let TOE_RAW=0;
{const _lg=legGeom;legGeom=function(){const G=_lg(),s=TOE_RAW?1:toeSc();if(s!==1){G.hip+=G.fh*(s-1);G.fh*=s;G.toeS=s;}return G;};}
// ネコ・恐竜の指：開いた形（最初の M.foot）のほかに、半分と閉じた形も作っておく
{const _b=buildLegMeshes;buildLegMeshes=function(){let M;TOE_RAW=1;try{M=_b();}finally{TOE_RAW=0;}if(M._ft)return M;M._ft=1;TOE_RAW=1;const G=legGeom();TOE_RAW=0;const c=G.c,s=1;
  if(LTOE[c.toe]&&LTOE[c.toe].anim){for(const [k,o] of[['footH',.5],['footC',0]]){const P=[];lgToe(P,c.toe,G.w[2],G.fh/s,G.T.col,G.c.sz,o);M[k]=fillMesh(mkMesh(),P,{});}}return M;};}
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=()=>{let h=_o();if(!legMode())return h;const s=toeSc();
  return h+SEP('つま先の大きさ')+`<div class="svv" style="display:inline-block;border:1px dashed var(--dim);border-radius:6px;padding:4px 8px;margin:2px 4px;min-width:52px;text-align:center">×${s.toFixed(2)}</div>`+
    [['-0.25','小さく'],['-0.05','少し小さく'],['0.05','少し大きく'],['0.25','大きく']].map(([d,n])=>`<button class="it" data-lts="${d}">${n}<small>${d>0?'+':''}${d}</small></button>`).join('')+`<button class="it" data-lts="r">↺ 最初に<small>×1</small></button>`;};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);
  document.querySelectorAll('[data-lts]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const d=e.dataset.lts;pushHist();CFG.legs=Object.assign({},CFG.legs||{});
    const v=d==='r'?1:Math.round(clamp(toeSc()+(+d),0.5,2)*100)/100;if(v===1)delete CFG.legs.ts;else CFG.legs.ts=v;changed(true);buildPalette();toast('つま先の大きさを×'+v.toFixed(2)+'にしました');});};}
// ==== 脚の関節をもう1つ（パーツと造形の追加の5つ目 2026-12-18。作者がおすすめの1A・2Aで進めてと指示。作者の指示「今までの種類とは別に追加して」で、4節の脚を新しい脚の形として足す）====
// 太ももを2つの節に分けて上へ折り、4節の脚にする。膝の位置は変えないので、足先は今までどおり地面に着く。角度は歩くと少し動く
Object.assign(LEGT,{spider4:Object.assign({},LEGT.spider,{n:'4節のクモ型',sm:'関節が1つ多い',mj:65}),insect4:Object.assign({},LEGT.insect,{n:'4節の虫型',sm:'関節が1つ多い',mj:60}),
  bird4:Object.assign({},LEGT.bird,{n:'4節の鳥型',sm:'逆関節＋1つ',mj:50}),hydro4:Object.assign({},LEGT.hydro,{n:'4節の作業機械型',sm:'油圧の関節＋1つ',mj:60})});
function legMJ(){if(!legMode())return null;const g=CFG.legs||{},T=LEGT[legCfg().t];if(!T||!T.mj)return null;return clamp(g.mj==null?T.mj:+g.mj||0,0,120);}
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=()=>{let h=_o();const m=legMJ();if(m==null)return h;const d0=LEGT[legCfg().t].mj;
  return h+SEP('足した関節の角度')+`<div class="svv" style="display:inline-block;border:1px dashed var(--dim);border-radius:6px;padding:4px 8px;margin:2px 4px;min-width:52px;text-align:center">${m}°</div>`+
    [['-15','大きく伸ばす'],['-5','少し伸ばす'],['5','少し曲げる'],['15','大きく曲げる']].map(([d,n])=>`<button class="it" data-lmja="${d}">${n}<small>${d>0?'+':''}${d}°</small></button>`).join('')+`<button class="it" data-lmja="r">↺ 最初に<small>${d0}°</small></button>`;};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);
  document.querySelectorAll('[data-lmja]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const m=legMJ();if(m==null)return;const d=e.dataset.lmja;pushHist();CFG.legs=Object.assign({},CFG.legs||{});
    if(d==='r')delete CFG.legs.mj;else CFG.legs.mj=clamp(m+(+d),0,120);changed(true);buildPalette();toast('足した関節の角度を'+legMJ()+'°にしました');});};}
// 4節の脚の絵（横から見た形）：太ももを2つに分けて描く
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);
  document.querySelectorAll('[data-legt]').forEach(b=>{const T=LEGT[b.dataset.legt];if(!T||!T.mj&&!T.mid||b.dataset.mj4)return;b.dataset.mj4=1;const D=Math.PI/180,bb=(T.mj||0)*D,l0=T.len[0]/(2*Math.cos(bb/2));
    const seg=T.mid?[[T.ang[0],T.len[0],T.w[0]],[T.ang[1],T.mid.l,T.w[1]*0.7],[T.mid.b,T.len[1],T.w[1]],[T.ang[2],T.len[2],T.w[2]]]:[[T.ang[0]+T.mj/2,l0,T.w[0]],[-T.mj,l0,T.w[0]],[T.ang[1]+T.mj/2,T.len[1],T.w[1]],[T.ang[2],T.len[2],T.w[2]]];let a=0,x=0,y=0;const pts=[[0,0]];seg.forEach(([d,l])=>{a+=d;x+=Math.cos(a*D)*l;y+=Math.sin(a*D)*l;pts.push([x,y]);});
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mnx=Math.min(...xs,-0.6),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys,0.4),k=Math.min(46/(mxx-mnx),30/(mxy-mny));
    const P=p=>[(8+(p[0]-mnx)*k).toFixed(1),(5+(mxy-p[1])*k).toFixed(1)];let sv=`<rect x="${P([-0.6,0.4])[0]-6}" y="${P([0,0.4])[1]-2}" width="${0.9*k+6}" height="${0.8*k}" rx="2" fill="#5a5848" stroke="#222"/>`;
    for(let q=0;q<4;q++){const [x1,y1]=P(pts[q]),[x2,y2]=P(pts[q+1]),w=seg[q][2];sv+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="${(w*7+2).toFixed(1)}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${T.col}" stroke-width="${(w*7).toFixed(1)}" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="${(w*3).toFixed(1)}" fill="${q===1||T.mid&&q===2?'#c2541e':'#3a3a32'}"/>`;}
    const sg=b.querySelector('svg');if(sg)sg.outerHTML=`<svg width="62" height="40" viewBox="0 0 62 40">${sv}</svg>`;});};}
/* ==== 砲塔・武器の形の多様性（パーツと造形の追加の6つ目 2026-12-18。作者が1A・2A・3Aを選択）====
   今の武装（砲塔の形の物）を組み替える：台の形6種類・砲身6種類・付属品9種類（いくつでも）。見た目だけで、強さは今の武装のまま。
   データは家具の mb（台）・mg（砲身）・ma（付属品の一覧）。置く前の調整は PRE.mb・PRE.mg・PRE.ma。 */
const WMB={ring:['丸い旋回輪','◎'],box:['角ばった箱','▣'],flat:['平たい円盤','⊖'],tall:['背の高い柱','▮'],hex:['六角の装甲台','⬡'],frame:['骨組みの台','⩚']};
const WMG={short:['短く太い','▬'],long:['長い砲身','━'],twin:['2本','═'],triple:['3本','☰'],heavy:['太い大口径','■'],gatling:['回転式6連','✲'],
  evac:['排煙器付き（今の戦車）','⊶'],taper:['先細りの長砲身','⟞'],tbrake:['T字の制退器','⊤'],baffle2:['2段のかご形制退器','⧈'],pepper:['穴あきの制退器','⁘'],shroud:['角ばった熱よけカバー','▭'],octa:['八角の砲身','⬠'],howitz:['丸い防盾の太短砲','◖']};
// 砲身の形ごとの防盾：round＝丸い鋳造（なめらかな曲面）、box＝角ばった溶接
const WMGM={evac:'box',taper:'round',tbrake:'round',baffle2:'round',pepper:'box',shroud:'box',octa:'box',howitz:'round'};
const WMA={sight:['照準器','◉'],shield:['防盾','▌'],ammo:['弾薬箱','▤'],smoke:['発煙弾','⁂'],light:['投光器','☀'],mg:['上の機関銃','⌐'],skirt:['横の装甲板','▐'],basket:['後ろのかご','⊞'],antenna:['アンテナ','⟊']};
function wmodOK(it){const d=it&&ITEMS[it.t];return!!(d&&d.tab==='武装'&&d.turn&&!d.turn.fn&&typeof WEAPC!=='undefined'&&WEAPC[it.t]);}
function wmBB(p){const m=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const f of p.faces)for(const v of f.v)for(let q=0;q<3;q++){if(v[q]<m[q])m[q]=v[q];if(v[q]>m[q+3])m[q+3]=v[q];}return m;}
function wmShift(list,dy){for(const p of list){for(const f of p.faces){f.v=f.v.map(v=>[v[0],v[1]+dy,v[2]]);if(f.fc)f.fc=[f.fc[0],f.fc[1]+dy,f.fc[2]];}p.cy+=dy;if(p.lines)for(const g of p.lines){g.segs=g.segs.map(([u,v])=>[[u[0],u[1]+dy,u[2]],[v[0],v[1]+dy,v[2]]]);if(g.c)g.c=[g.c[0],g.c[1]+dy,g.c[2]];}}}
// x の向きの円柱（x0〜x1、高さ y、横 z）
function wmCylX(x0,x1,y,z,r,n,col){const xm=(x0+x1)/2,L=Math.abs(x1-x0),p=prismZ(xm,y,r,z-L/2,z+L/2,n,col);rotParts([p],xm,z,Math.PI/2);return p;}
// 水平の向きの付いた箱（x-z の面で t の向きに t0〜t1、n の向きに n0〜n1、高さ y0〜y1）
function wmOB(px,pz,tx,tz,nx,nz,t0,t1,n0,n1,y0,y1,col){const C=[];for(let i=0;i<8;i++){const a=i&1?t1:t0,b=i&2?n1:n0,y=i&4?y1:y0;C.push([px+tx*a+nx*b,y,pz+tz*a+nz*b]);}
  const ref=[0,1,2].map(k=>C.reduce((s,v)=>s+v[k],0)/8);return partOf([[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].map(q=>polyFace(q.map(k=>C[k]),col,ref)));}
// x の向きの回転体（prof＝[[x,半径],...]。n 角。a0 は角の向き）。曲面は n を多く、角ばった形は n を少なく
function wmLathe(x0,y,z,prof,n,col,a0){a0=a0||0;const R=prof.map(([dx,r])=>{const a=[];for(let i=0;i<n;i++){const t=a0+i/n*6.2832;a.push([x0+dx,y+Math.sin(t)*r,z+Math.cos(t)*r]);}return a;});
  const ref=[x0+(prof[0][0]+prof[prof.length-1][0])/2,y,z],F=[];
  for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,q=[R[k][i],R[k][j],R[k+1][j],R[k+1][i]];if(prof[k][1]<1e-4&&prof[k+1][1]<1e-4)continue;
    const fc=q.reduce((a,v)=>[a[0]+v[0]/4,a[1]+v[1]/4,a[2]+v[2]/4],[0,0,0]);F.push(polyFace(q,col,[fc[0],y,z]));}
  if(prof[0][1]>1e-4)F.push(polyFace(R[0].slice().reverse(),col,ref));if(prof[prof.length-1][1]>1e-4)F.push(polyFace(R[R.length-1],col,ref));return partOf(F);}
function wmodHook(it,d,sk,sp,B,U,cx,cz,base){if(!wmodOK(it))return;const mb=WMB[it.mb]?it.mb:null,mh=WMH[it.mh]?it.mh:null,ma=Array.isArray(it.ma)?it.ma.filter(k=>WMA[k]):[];let mg=WMG[it.mg]?it.mg:null;if(!mb&&!mg&&!mh&&!ma.length||!U.length)return;
  const W=d.w*sk,D=d.d*sk,u=Math.min(W,D),R=u*0.44,x0=cx-W/2,z0=cz-D/2;
  let bc=null;{let bv=-1;for(const p of U){const b=wmBB(p),v=(b[3]-b[0])*(b[4]-b[1])*(b[5]-b[2]);if(v>bv){bv=v;bc=p.faces[0]&&p.faces[0].c;}}}
  const BODY=bc||hx('#6e6a4c'),DK=hx('#2e2e2a'),MT=hx('#4a4c48'),ST=hx('#8a8c86'),YL=hx('#e0b43a'),RB=hx('#1c1c1a'),dk=Array.isArray(BODY)?BODY.map(v=>v*0.72):BODY;
  const bx=(a,b,c,e,f,g,col,o)=>boxPart(a,b,c,e,f,g,col,o);
  // ---- 台 ----
  if(mb){const N=[],y0=base,s=sk;let H=sp;
    if(mb==='ring'){H=Math.max(sp,.16*s);N.push(prismY(cx,cz,R*1.18,y0,y0+H*.25,24,MT),prismY(cx,cz,R*1.05,y0+H*.25,y0+H*.85,24,BODY),prismY(cx,cz,R*1.12,y0+H*.85,y0+H,24,YL));
      for(let q=0;q<12;q++){const a=q/12*6.283,c=Math.cos(a),n=Math.sin(a);N.push(wmOB(cx+c*R*1.06,cz+n*R*1.06,-n,c,c,n,-.11*s,.11*s,0,.03*s,y0+H*.2,y0+H*.8,dk));}
      for(let q=0;q<16;q++){const a=q/16*6.283,rr=R*1.02;N.push(bx(cx+Math.cos(a)*rr-.02*s,y0+H*.5,cz+Math.sin(a)*rr-.02*s,cx+Math.cos(a)*rr+.02*s,y0+H*.62,cz+Math.sin(a)*rr+.02*s,ST));}}
    else if(mb==='box'){H=Math.max(sp*1.5,.25*s);N.push(bx(cx-W*.44,y0,cz-D*.44,cx+W*.44,y0+H*.9,cz+D*.44,BODY),bx(cx-W*.47,y0+H*.9,cz-D*.47,cx+W*.47,y0+H,cz+D*.47,MT),
      bx(cx-W*.2,y0+H*.2,cz-D*.445,cx+W*.1,y0+H*.7,cz-D*.44,dk),bx(cx+W*.15,y0+H*.25,cz-D*.445,cx+W*.35,y0+H*.3,cz-D*.44,RB),bx(cx+W*.15,y0+H*.4,cz-D*.445,cx+W*.35,y0+H*.45,cz-D*.44,RB),bx(cx+W*.15,y0+H*.55,cz-D*.445,cx+W*.35,y0+H*.6,cz-D*.44,RB),
      bx(cx-W*.445,y0,cz-D*.445,cx+W*.445,y0+H*.08,cz+D*.445,YL));}
    else if(mb==='flat'){H=Math.max(sp*.4,.035*s);N.push(prismY(cx,cz,R*1.45,y0,y0+H*.6,32,DK),prismY(cx,cz,R*1.38,y0+H*.6,y0+H,32,MT));for(let q=0;q<16;q+=2){const a=q/16*6.283,a2=(q+1)/16*6.283,r1=R*1.38,r2=R*1.45;N.push(partOf([polyFace([[cx+Math.cos(a)*r1,y0+H*.61,cz+Math.sin(a)*r1],[cx+Math.cos(a2)*r1,y0+H*.61,cz+Math.sin(a2)*r1],[cx+Math.cos(a2)*r2,y0+H*.61,cz+Math.sin(a2)*r2],[cx+Math.cos(a)*r2,y0+H*.61,cz+Math.sin(a)*r2]],YL,[cx,y0,cz])]));}for(let q=0;q<12;q++){const a=q/12*6.283,rr=R*1.04;N.push(bx(cx+Math.cos(a)*rr-.018*s,y0+H,cz+Math.sin(a)*rr-.018*s,cx+Math.cos(a)*rr+.018*s,y0+H+.012*s,cz+Math.sin(a)*rr+.018*s,ST));}}
    else if(mb==='tall'){H=sp+Math.max(.45,u*.45);const cr=R*.55;N.push(bx(cx-W*.4,y0,cz-D*.4,cx+W*.4,y0+.06*s,cz+D*.4,MT),prismY(cx,cz,cr*1.5,y0+.06*s,y0+.14*s,16,MT),prismY(cx,cz,cr,y0+.14*s,y0+H-.1*s,14,BODY),
      prismY(cx,cz,cr*1.25,y0+H*.55,y0+H*.55+.06*s,14,YL),prismY(cx,cz,cr*1.5,y0+H-.1*s,y0+H,16,MT));
      for(let q=0;q<4;q++){const a=q/4*6.283+.785,c=Math.cos(a),n=Math.sin(a);N.push(beamPart([cx+c*cr,y0+.35*s,cz+n*cr],[cx+c*cr*1.5,y0+.08*s,cz+n*cr*1.5],.035*s,MT));}
      for(let q=0;q<6;q++){const y=y0+.22*s+q*(H-.4*s)/6;N.push(bx(cx-cr-.06*s,y,cz-.1*s,cx-cr-.02*s,y+.025*s,cz+.1*s,ST));}
      N.push(bx(cx-cr-.07*s,y0+.15*s,cz-.11*s,cx-cr-.05*s,y0+H-.12*s,cz-.09*s,ST),bx(cx-cr-.07*s,y0+.15*s,cz+.09*s,cx-cr-.05*s,y0+H-.12*s,cz+.11*s,ST));}
    else if(mb==='hex'){H=Math.max(sp*1.7,.28*s);N.push(prismY(cx,cz,R*1.12,y0,y0+H*.45,6,dk),prismY(cx,cz,R*.98,y0+H*.45,y0+H*.92,6,BODY),prismY(cx,cz,R*1.02,y0+H*.92,y0+H,6,MT));
      for(let q=0;q<6;q++){const a=q/6*6.283+Math.PI/6,rr=R*1.0;N.push(bx(cx+Math.cos(a)*rr-.025*s,y0+H*.5,cz+Math.sin(a)*rr-.025*s,cx+Math.cos(a)*rr+.025*s,y0+H*.58,cz+Math.sin(a)*rr+.025*s,ST),
        bx(cx+Math.cos(a)*rr*1.1-.02*s,y0+H*.1,cz+Math.sin(a)*rr*1.1-.02*s,cx+Math.cos(a)*rr*1.1+.02*s,y0+H*.18,cz+Math.sin(a)*rr*1.1+.02*s,ST));}}
    else if(mb==='frame'){H=sp+Math.max(.3,u*.25);const tr=R*.85,yt=y0+H;N.push(prismY(cx,cz,tr,yt-.08*s,yt,16,MT));
      const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[cx+a*W*.44,cz+b*D*.44]);
      for(let q=0;q<4;q++){const [x,z]=cs[q],[x2,z2]=cs[(q+1)%4],a=q/4*6.283+3.927;N.push(bx(x-.05*s,y0,z-.05*s,x+.05*s,y0+.05*s,z+.05*s,MT),beamPart([x,y0+.04*s,z],[cx+(x-cx)*.75,yt-.06*s,cz+(z-cz)*.75],.05*s,BODY),
        beamPart([x,y0+.1*s,z],[x2,y0+.1*s,z2],.035*s,BODY),beamPart([x,y0+.1*s,z],[(x2+cx)/2,yt-.25*s,(z2+cz)/2],.03*s,MT));}}
    if(mb==='ring'||mb==='flat'||mb==='hex'){const a=2.4,rr=R*(mb==='flat'?1.2:1.12),x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr,yy=y0+(mb==='flat'?H:0);// 旋回の機械の箱と線
      N.push(bx(x-.09*s,yy,z-.07*s,x+.09*s,yy+.14*s,z+.07*s,dk),prismY(x,z,.05*s,yy+.14*s,yy+.2*s,8,MT),bx(x-.1*s,yy+.04*s,z-.075*s,x+.1*s,yy+.06*s,z+.075*s,YL),beamPart([x,yy+.04*s,z],[cx+Math.cos(a+.5)*rr,yy+.03*s,cz+Math.sin(a+.5)*rr],.012*s,RB));}
    const dh=H-sp;B.length=0;B.push(...N);if(dh)wmShift(U,dh);}
  // ---- 体の大きさ（いちばん大きい部品）と元の砲身 ----
  const bs=U.map(wmBB),vol=b=>(b[3]-b[0])*(b[4]-b[1])*(b[5]-b[2]);let bi=0;bs.forEach((b,i)=>{if(vol(b)>vol(bs[bi]))bi=i;});let Bd=bs[bi];const mx=Math.max(...bs.map(b=>b[3]));
  let bh=Math.max(.12*sk,Bd[4]-Bd[1]),bl=Math.max(.3*sk,Bd[3]-Bd[0]),bw=Math.max(.2*sk,Bd[5]-Bd[2]);let gy=(Bd[1]+Bd[4])/2,gz=(Bd[2]+Bd[5])/2;let G=[];
  if(mx-Bd[3]>0.25){U.forEach((p,i)=>{const b=bs[i];if((b[0]+b[3])/2>Bd[3]-0.02&&b[3]>Bd[3]+0.12&&Math.max(b[4]-b[1],b[5]-b[2])<bh*.75)G.push(i);});if(G.length){const ys=G.map(i=>(bs[i][1]+bs[i][4])/2).sort((a,b)=>a-b);gy=ys[ys.length>>1];gz=G.reduce((a,i)=>a+(bs[i][2]+bs[i][5])/2,0)/G.length;}}
  // ---- 砲塔の胴体を作り直す（mh）：元の胴体を外し、砲身だけ残して新しい胴体の前へ付け直す ----
  if(mh){if(!mg&&!G.length)mg='long';const keep=mg?[]:G.map(i=>U[i]);const yb=Bd[1],x0=(Bd[0]+Bd[3])/2-bl/2,zc=cz;
    let fL=bl,fW=bw;if(B.length){const bb=B.map(wmBB);const fx=Math.max(...bb.map(b=>b[3]))-Math.min(...bb.map(b=>b[0])),fz=Math.max(...bb.map(b=>b[5]))-Math.min(...bb.map(b=>b[2]));fL=Math.min(bl,fx*.95);fW=Math.min(bw,fz*.9);}const hx0=cx-fL*.55;
    const R=wmHull(mh,hx0,yb,zc,fL,fW,Math.min(bh,Math.max(fL,fW)*.6),BODY,dk,MT,DK,ST,YL,RB,Math.max(.6,Math.min(bh,bw)/.35)*.5);U.length=0;U.push(...R.parts);
    // 砲身の付く高さで、胴体の前の面がどこにあるかを調べる（作者の指示 2026-12-19「全ての種類について、砲身と砲塔を接続する」）
    const fx0=wmFrontAt(R.parts[0],R.gy,zc),fx=fx0===null?R.gx:Math.min(R.gx,fx0);
    if(keep.length){const ky=R.gy-gy;for(const p of keep){wmMove(p,fx-Bd[3]+.02,ky);}U.push(...keep);}
    Bd=[R.bd[0],R.bd[1],R.bd[2],fx,R.bd[4],R.bd[5]];gy=R.gy;gz=zc;bw=Math.min(bw,R.bd[5]-R.bd[2]);bh=Math.min(bh,R.bd[4]-R.bd[1]);
    // 根元の首：前の面が斜め・丸くても、砲身の根元のまわりにすき間ができないよう、面の奥まで太い首を伸ばす
    {const kb=keep.length?keep.map(wmBB):null,r0c=Math.max(.035*sk,Math.min(bh,bw)*.15),my=kb?Math.max(...kb.map(b=>Math.max(gy-b[1],b[4]-gy)))*.9:r0c*2.3,mz=kb?Math.max(...kb.map(b=>Math.max(gz-b[2],b[5]-gz)))*.9:r0c*2.5;
      let back=fx;for(const [dy,dz] of[[-1,-1],[-1,1],[1,-1],[1,1],[0,-1],[0,1],[-1,0],[1,0]]){const f=wmFrontAt(R.parts[0],gy+dy*my*.95,gz+dz*mz*.95);back=Math.min(back,f===null?fx-.3*sk:f);}
      const x1=back-.03*sk;if(fx-x1>.005)U.push(boxPart(x1,gy-my,gz-mz,fx+.01,gy+my,gz+mz,dk),boxPart(x1+(fx-x1)*.5,gy-my*1.06,gz-mz*1.06,x1+(fx-x1)*.5+.025*sk,gy+my*1.06,gz+mz*1.06,MT));}}
  else if(mg&&G.length){const rm=new Set(G);for(let i=U.length-1;i>=0;i--)if(rm.has(i))U.splice(i,1);}
  const N=[],r0g=Math.max(.035*sk,Math.min(bh,bw)*.15);
  // ---- 砲身 ----
  const nU0=U.length;const nB0=N.length;if(mg){const X0=Bd[3]-0.04,r0=Math.max(.035*sk,Math.min(bh,bw)*.15);const brake=(xe,r,len)=>{N.push(wmCylX(xe,xe+len*.3,gy,gz,r*1.35,12,DK),wmCylX(xe+len*.3,xe+len*.7,gy,gz,r*1.05,12,RB),wmCylX(xe+len*.7,xe+len,gy,gz,r*1.35,12,DK));for(const sg of[-1,1])N.push(bx(xe+len*.36,gy-r*.9,gz+sg*r*1.05,xe+len*.64,gy+r*.9,gz+sg*r*1.4,DK));};
    const mm=WMGM[mg];let xs=X0+r0*2.2;
    if(mm==='round'){const rm=r0*(mg==='howitz'?3.4:2.7);N.push(wmLathe(X0-rm*.25,gy,gz,[[0,rm*.98],[rm*.35,rm],[rm*.7,rm*.9],[rm*.95,rm*.68],[rm*1.12,rm*.4],[rm*1.2,r0*1.3]],20,dk));xs=X0-rm*.25+rm*1.2;}
    else if(mm==='box'){const h=r0*3,w=r0*3.4,d=r0*3.2;N.push(wmLathe(X0,gy,gz,[[0,w*1.3],[d*.55,w*1.3],[d,w*.95],[d*1.05,r0*1.4]],4,dk,Math.PI/4));
      for(const sg of[-1,1])N.push(bx(X0+d*.1,gy-h*.7,gz+sg*w*.9-.012,X0+d*.5,gy+h*.7,gz+sg*w*.9+.012,ST));xs=X0+d*1.05;}
    else{N.push(bx(X0,gy-r0*2.4,gz-r0*2.6,X0+r0*2.2,gy+r0*2.4,gz+r0*2.6,dk));}
    {const CV=hx('#7a6a48');N.push(wmLathe(xs-r0*.2,gy,gz,[[0,r0*1.75],[r0*.4,r0*1.55],[r0*.6,r0*1.7],[r0*.9,r0*1.45],[r0*1.1,r0*1.35]],12,CV));// 布の防塵カバー（しわ）
      for(let q=0;q<8;q++){const a=q/8*6.283,rr=r0*1.6;N.push(bx(xs-r0*.3,gy+Math.sin(a)*rr-r0*.12,gz+Math.cos(a)*rr-r0*.12,xs-r0*.18,gy+Math.sin(a)*rr+r0*.12,gz+Math.cos(a)*rr+r0*.12,ST));}
      N.push(bx(xs-r0*.6,gy-r0*.6,gz+r0*2.2,xs-r0*.1,gy+r0*.2,gz+r0*2.9,RB),wmCylX(xs-r0*.1,xs+r0*1.2,gy-r0*.2,gz+r0*2.55,r0*.22,8,DK));}// 同軸機関銃の穴
    if(mg==='short'){const r=r0*1.4,L=bl*.7;N.push(wmCylX(xs,xs+L,gy,gz,r,12,MT),wmCylX(xs,xs+L*.35,gy,gz,r*1.25,12,DK));brake(xs+L,r,r*2.6);}
    else if(mg==='long'){const r=r0*.9,L=bl*2;N.push(wmCylX(xs,xs+L,gy,gz,r,12,MT),wmCylX(xs+L*.38,xs+L*.52,gy,gz,r*1.6,12,DK));for(const f of[.12,.24,.66,.8])N.push(wmCylX(xs+L*f,xs+L*f+r*.8,gy,gz,r*1.18,12,DK));brake(xs+L,r,r*3);}
    else if(mg==='twin'||mg==='triple'){const n=mg==='twin'?2:3,r=r0*(n===2?.8:.7),L=bl*(n===2?1.4:1.2),gp=r*2.6;N.push(bx(xs,gy-r*1.8,gz-gp*(n-1)/2-r*1.8,xs+r*3,gy+r*1.8,gz+gp*(n-1)/2+r*1.8,DK));
      for(let q=0;q<n;q++){const z=gz+(q-(n-1)/2)*gp;N.push(wmCylX(xs,xs+L,gy,z,r,10,MT),wmCylX(xs+L-r*2.2,xs+L,gy,z,r*1.3,10,DK));}N.push(bx(xs+L*.45,gy-r*1.2,gz-gp*(n-1)/2-r*1.2,xs+L*.45+r*1.4,gy+r*1.2,gz+gp*(n-1)/2+r*1.2,DK));}
    else if(mg==='heavy'){const r=r0*1.9,L=bl*1.3;N.push(wmCylX(xs,xs+L*.45,gy,gz,r*1.15,14,MT),wmCylX(xs+L*.45,xs+L,gy,gz,r*.9,14,MT));for(const f of[.1,.3,.6,.8])N.push(wmCylX(xs+L*f,xs+L*f+r*.5,gy,gz,(f<.45?1.15:.9)*r*1.12,14,DK));brake(xs+L,r*.9,r*2.8);}
    else if(mg==='evac'){const r=r0*.95,L=bl*2.1,e=r*1.75;// 熱よけの筒を継ぎ目で分け、真ん中より先にふくらんだ排煙器
      N.push(wmLathe(xs,gy,gz,[[0,r*1.12],[L*.3,r*1.08],[L*.3,r*1.02],[L*.42,r*1.02],[L*.45,e*.8],[L*.49,e],[L*.58,e],[L*.62,e*.8],[L*.65,r*.98],[L,r*.92],[L,r*.7]],16,BODY));
      for(const f of[.12,.24,.36,.72,.86])N.push(wmLathe(xs+L*f,gy,gz,[[0,r*1.16],[r*.35,r*1.16]],16,DK));N.push(bx(xs+L-r*1.6,gy+r*.9,gz-r*.35,xs+L-r*.4,gy+r*1.5,gz+r*.35,DK),bx(xs+L*.53,gy-e,gz-.01,xs+L*.54,gy+e,gz+.01,RB));}
    else if(mg==='__none'){}
    else if(mg==='taper'){const r=r0*1.35,L=bl*2.2;N.push(wmLathe(xs,gy,gz,[[0,r],[L*.15,r*.96],[L*.5,r*.72],[L*.92,r*.56],[L*.92,r*.68],[L,r*.68],[L,r*.45]],18,BODY));
      for(const f of[.06,.5])N.push(wmLathe(xs+L*f,gy,gz,[[0,(f<.2?r:r*.72)*1.12],[r*.5,(f<.2?r:r*.72)*1.12]],18,DK));}
    else if(mg==='tbrake'){const r=r0*.95,L=bl*1.7;N.push(wmLathe(xs,gy,gz,[[0,r*1.15],[L*.2,r*1.05],[L,r*.92]],16,MT));const xe=xs+L,R2=r*1.5;
      N.push(wmLathe(xe,gy,gz,[[0,r*1.3],[R2*1.6,r*1.3]],16,DK));const c=prismZ(xe+R2*.8,gy,R2,gz-R2*2.4,gz+R2*2.4,14,DK);N.push(c,wmLathe(xe+R2*1.6,gy,gz,[[0,r*1.1],[r*.4,r*1.1],[r*.4,r*.75]],16,RB));
      for(const sg of[-1,1])N.push(prismZ(xe+R2*.8,gy,R2*.75,gz+sg*R2*2.4,gz+sg*R2*2.42,14,RB));}
    else if(mg==='baffle2'){const r=r0*.9,L=bl*1.9;N.push(wmLathe(xs,gy,gz,[[0,r*1.2],[L*.25,r],[L,r*.85]],16,MT));const xe=xs+L,R2=r*2.1,l=R2*3.4;
      N.push(wmLathe(xe,gy,gz,[[0,r],[l*.08,R2],[l*.3,R2],[l*.34,r*1.1],[l*.5,r*1.1],[l*.54,R2],[l*.86,R2],[l*.96,R2*.8],[l,r*.75]],18,DK));
      for(const a of[l*.31,l*.51])for(const sg of[-1,1])N.push(bx(xe+a,gy-R2*.85,gz+sg*R2*.2,xe+a+l*.03,gy+R2*.85,gz+sg*R2*.98,RB));}
    else if(mg==='pepper'){const r=r0*.9,L=bl*1.8;N.push(wmLathe(xs,gy,gz,[[0,r*1.1],[L,r*.95]],16,MT));const xe=xs+L,R2=r*1.45,l=R2*4.5;
      N.push(wmLathe(xe,gy,gz,[[0,r*1.05],[l*.04,R2],[l,R2],[l,r*.8]],16,DK));for(let k=0;k<6;k++)for(let q=0;q<8;q++){const a=q/8*6.283+(k&1)*.39,x=xe+l*(.14+k*.14),yy=gy+Math.sin(a)*R2*1.01,zz=gz+Math.cos(a)*R2*1.01;N.push(bx(x-r*.16,yy-r*.16,zz-r*.16,x+r*.16,yy+r*.16,zz+r*.16,RB));}}
    else if(mg==='shroud'){const r=r0*1.15,L=bl*2;// 四角い熱よけの板を継ぎ目と留め金で並べる
      N.push(wmLathe(xs,gy,gz,[[0,r*1.6],[L*.82,r*1.5],[L*.82,r*.95],[L,r*.9],[L,r*.6]],4,BODY,Math.PI/4));for(const f of[.18,.36,.54,.72])N.push(wmLathe(xs+L*f,gy,gz,[[0,r*1.64],[r*.25,r*1.64]],4,DK,Math.PI/4));
      for(const f of[.27,.63])N.push(bx(xs+L*f-r*.2,gy+r*1.1,gz-r*.3,xs+L*f+r*.2,gy+r*1.25,gz+r*.3,ST));N.push(wmLathe(xs+L*.95,gy,gz,[[0,r*1.1],[L*.05,r*1.1]],4,DK,Math.PI/4));}
    else if(mg==='octa'){const r=r0*1.05,L=bl*1.9,e=r*1.7;N.push(wmLathe(xs,gy,gz,[[0,r*1.3],[L*.15,r*1.15],[L*.4,r*1.05],[L*.44,e],[L*.58,e],[L*.62,r],[L*.9,r*.95],[L*.9,r*1.3],[L,r*1.3],[L,r*.7]],8,BODY,Math.PI/8));
      for(const f of[.2,.3,.74])N.push(wmLathe(xs+L*f,gy,gz,[[0,r*1.2],[r*.4,r*1.2]],8,DK,Math.PI/8));}
    else if(mg==='howitz'){const r=r0*1.8,L=bl*.85;N.push(wmLathe(xs,gy,gz,[[0,r*1.25],[L*.3,r*1.12],[L,r]],20,BODY));const xe=xs+L,l=r*3.2;
      N.push(wmLathe(xe,gy,gz,[[0,r*1.05],[l*.1,r*1.45],[l*.9,r*1.45],[l,r*1.25],[l,r*.75]],20,DK));for(const f of[.3,.6])for(const sg of[-1,1])N.push(bx(xe+l*f,gy-r*1.1,gz+sg*r*.6,xe+l*f+l*.14,gy+r*1.1,gz+sg*r*1.46,RB));}
    else if(mg==='gatling'){const r=r0*.42,L=bl*1.1,rr=r0*1.1;N.push(bx(xs,gy-rr*1.6,gz-rr*1.6,xs+rr*2.5,gy+rr*1.6,gz+rr*1.6,DK));for(let q=0;q<6;q++){const a=q/6*6.283;N.push(wmCylX(xs+rr*2.5,xs+rr*2.5+L,gy+Math.sin(a)*rr,gz+Math.cos(a)*rr,r,8,MT));}
      for(const f of[.3,.7,.97])N.push(wmCylX(xs+rr*2.5+L*f-r,xs+rr*2.5+L*f+r,gy,gz,rr+r*1.4,12,DK));}}
  if(mg&&['evac','taper','shroud','octa','long','pepper'].includes(mg)){const X0b=Bd[3]-0.04,r0b=Math.max(.035*sk,Math.min(bh,bw)*.15),xe=Math.max(...N.slice(nB0).map(p=>wmBB(p)[3])),Lb=xe-X0b-r0b*2.6,xm=xe-r0b*(mg==='pepper'?7:mg==='shroud'?1.5:1.2),rb=r0b*(mg==='shroud'?1.5:1.1);
    N.push(bx(xm-r0b*.9,gy+rb,gz-r0b*.35,xm,gy+rb+r0b*.55,gz+r0b*.35,DK),bx(xm-r0b*.05,gy+rb+r0b*.1,gz-r0b*.2,xm,gy+rb+r0b*.45,gz+r0b*.2,hx('#3a6a78'),{win:1}));// 砲口の照合の箱
    N.push(beamPart([xm-r0b*.9,gy+rb+r0b*.2,gz+r0b*.3],[X0b+r0b*3,gy+rb*1.05,gz+r0b*.5],.008*sk,RB));// 線
    for(const f of[.25,.6])N.push(bx(X0b+r0b*2.6+Lb*f-r0b*.15,gy+rb*.95,gz+r0b*.3,X0b+r0b*2.6+Lb*f+r0b*.15,gy+rb*1.15,gz+r0b*.6,ST));}
  // ---- 付属品 ----
  const T=Bd[4],F=Bd[3],Bk=Bd[0],zl=Bd[2],zr=Bd[5],s=Math.max(.6,Math.min(bh,bw)/.35)*.5;
  const SB=wmSeatBody(U,gz,[Bk,F,zl,zr,Bd[1],T],s,dk,MT);
  for(const k of ma){const nA=N.length;
    if(k==='sight'){const x=F-bl*.25,z=zl+bw*.25;N.push(bx(x-.1*s,T,z-.07*s,x+.12*s,T+.16*s,z+.07*s,DK),bx(x+.12*s,T+.04*s,z-.05*s,x+.13*s,T+.12*s,z+.05*s,hx('#5fe0e8'),{em:1,glow:.4}),bx(x-.12*s,T+.16*s,z-.08*s,x+.14*s,T+.18*s,z+.08*s,MT));}
    else if(k==='shield'){const y0s=Bd[1]+bh*.05,y1s=Bd[4]+bh*.12,zg=Math.max(r0g*2.6,.12*s),th=.05*s;
      for(const sg of[-1,1]){const zi=gz+sg*zg,zo=sg<0?zl-.06*s:zr+.06*s,xi=F+.24*s,xo=F+.04*s,dx=xo-xi,dz=zo-zi,L=Math.hypot(dx,dz),tx=dx/L,tz=dz/L;
        N.push(wmOB(xi,zi,tx,tz,-tz*sg,tx*sg,0,L,0,th,y0s,y1s,dk));for(const y of[y0s+.07*s,y1s-.07*s])for(const f of[.3,.75])N.push(bx(xi+dx*f-.025*s,y-.025*s,zi+dz*f-.025*s,xi+dx*f+.025*s,y+.025*s,zi+dz*f+.025*s,ST));}
      N.push(bx(F+.18*s,y1s-.06*s,gz-zg,F+.28*s,y1s,gz+zg,dk),bx(F+.18*s,y0s,gz-zg,F+.28*s,Math.max(y0s+.03*s,gy-r0g*1.9),gz+zg,dk));}
    else if(k==='ammo'){const z=zl-.02*s;N.push(bx(Bk+bl*.3,Bd[1]+bh*.15,z-.26*s,Bk+bl*.75,Bd[1]+bh*.75,z,hx('#5a6438')),bx(Bk+bl*.3,Bd[1]+bh*.75,z-.27*s,Bk+bl*.75,Bd[1]+bh*.8,z+.01*s,DK),bx(Bk+bl*.45,Bd[1]+bh*.4,z-.27*s,Bk+bl*.6,Bd[1]+bh*.5,z-.26*s,YL),beamPart([Bk+bl*.55,Bd[1]+bh*.8,z],[Bk+bl*.6,Bd[1]+bh*.7,zl+.03*s],.04*s,hx('#b08a40')));}
    else if(k==='smoke'){const yb=Bd[1]+bh*.62;for(const sg of[-1,1]){const z=sg<0?zl:zr,zb=z+sg*.08*s;N.push(bx(F-bl*.28-.42*s,yb-.06*s,sg<0?zb-.08*s:z,F-bl*.28+.06*s,yb+.04*s,sg<0?z:zb+.08*s,MT));
        for(let row=0;row<2;row++)for(let q=0;q<4;q++){const x=F-bl*.28-q*.12*s,y=yb+.04*s+row*.11*s,p0=[x,y,zb],p1=[x+.12*s,y+.16*s,zb+sg*.2*s];N.push(beamPart(p0,p1,.085*s,DK),beamPart([p1[0]-.012*s,p1[1]-.018*s,p1[2]-sg*.03*s],p1,.06*s,RB));}}}
    else if(k==='light'){const x=F-bl*.3,z=zr-bw*.2;N.push(bx(x-.03*s,T,z-.03*s,x+.03*s,T+.12*s,z+.03*s,MT),wmCylX(x-.1*s,x+.08*s,T+.2*s,z,.09*s,12,DK),wmCylX(x+.08*s,x+.1*s,T+.2*s,z,.075*s,12,hx('#fff0b0')));N[N.length-1].em=true;N[N.length-1].glow=.6;}
    else if(k==='mg'){const x=Bk+bl*.4,z=(zl+zr)/2;N.push(prismY(x,z,.06*s,T,T+.14*s,8,MT),bx(x-.14*s,T+.14*s,z-.05*s,x+.12*s,T+.24*s,z+.05*s,DK),wmCylX(x+.12*s,x+.62*s,T+.19*s,z,.022*s,8,RB),bx(x-.1*s,T+.08*s,z+.05*s,x+.04*s,T+.2*s,z+.12*s,hx('#5a6438')));}
    else if(k==='skirt'){for(const sg of[-1,1]){const z=sg<0?zl-.1*s:zr+.1*s;N.push(bx(Bk+bl*.05,Bd[1]+bh*.1,z-.025*s,F-bl*.05,Bd[1]+bh*.85,z+.025*s,dk));for(let q=0;q<4;q++)N.push(bx(Bk+bl*(.1+q*.25),Bd[1]+bh*.75,z-.05*s*sg,Bk+bl*(.1+q*.25)+.04*s,Bd[1]+bh*.8,sg<0?zl:zr,MT));}}
    else if(k==='basket'){const xb=Bk-.45*s,y=Bd[1]+bh*.35,ty=Bd[4]-bh*.05;N.push(bx(xb,y,zl+bw*.08,Bk,y+.03*s,zr-bw*.08,MT));for(const z of[zl+bw*.08,zr-bw*.08])N.push(bx(xb,y,z-.015*s,xb+.03*s,ty,z+.015*s,MT),bx(xb,ty-.03*s,z-.015*s,Bk,ty,z+.015*s,MT));
      N.push(bx(xb,ty-.03*s,zl+bw*.08,xb+.03*s,ty,zr-bw*.08,MT));for(let q=1;q<5;q++){const z=zl+bw*(.08+q*.168);N.push(bx(xb,y,z-.01*s,xb+.02*s,ty,z+.01*s,MT));}
      {const yc=y+.03*s,JC=hx('#5a6a3a'),TP=hx('#7a6a48');N.push(bx(xb+.04*s,yc,zl+bw*.12,xb+.2*s,yc+.3*s,zl+bw*.12+.12*s,JC),bx(xb+.08*s,yc+.3*s,zl+bw*.12+.03*s,xb+.16*s,yc+.34*s,zl+bw*.12+.09*s,MT));// 燃料缶
        N.push(wmCylX(xb+.04*s,xb+.4*s,yc+.09*s,zc0(zl,zr)+bw*.05,.09*s,10,TP),wmCylX(xb+.12*s,xb+.15*s,yc+.09*s,zc0(zl,zr)+bw*.05,.095*s,10,hx('#3c3a30')),wmCylX(xb+.3*s,xb+.33*s,yc+.09*s,zc0(zl,zr)+bw*.05,.095*s,10,hx('#3c3a30')));// 巻いた布と帯
        N.push(bx(xb+.04*s,yc,zr-bw*.3,xb+.3*s,yc+.16*s,zr-bw*.12,hx('#4a5236')),bx(xb+.04*s,yc+.16*s,zr-bw*.3,xb+.3*s,yc+.18*s,zr-bw*.12,MT));}// 弾薬の箱
      N.push(bx(xb+.05*s,y+.03*s,zl+bw*.15,Bk-.05*s,y+.25*s,zl+bw*.45,hx('#7a6a48')),bx(xb+.08*s,y+.03*s,zl+bw*.5,Bk-.08*s,y+.2*s,zr-bw*.15,hx('#5a6438')));}
    else if(k==='antenna'){const x=Bk+bl*.12,z=zr-bw*.15;N.push(prismY(x,z,.04*s,T,T+.06*s,8,DK),beamPart([x,T+.06*s,z],[x-.08*s,T+1.3*s,z],.015*s,RB),bx(x-.12*s,T+1.28*s,z-.015*s,x-.04*s,T+1.32*s,z+.015*s,hx('#c8433a'),{em:1,glow:.4}));}
    SB.fit(k,N,nA,{r0g,gy});}
  U.push(...N);wmSettle(it,B,U,nU0,N.length,mg&&!mh?F:null,sk,cx,base,cz,dk,MT);}

/* ---- 砲塔の胴体10種類（作者の指示 2026-12-19「砲塔の胴体も同じく講評しつつ種類を増やして。十種類追加して」。実物の戦車の砲塔を手本に） ---- */
const WMH={box:['角ばった溶接の箱','▰'],dome:['丸い鋳造のおわん','◠'],wedge:['くさび形の前面','◣'],slope:['低く長い斜面','◺'],turtle:['平たい亀の甲','⌓'],bustle:['後ろへ張り出す箱','▬'],hex:['六角の箱','⬢'],drum:['円筒形','◯'],egg:['前が厚い鋳物（今の戦車）','⬬'],open:['上が開いた箱','⊔']};
function wmMove(p,dx,dy){for(const f of p.faces){f.v=f.v.map(v=>[v[0]+dx,v[1]+dy,v[2]]);if(f.fc)f.fc=[f.fc[0]+dx,f.fc[1]+dy,f.fc[2]];}p.cx+=dx;p.cy+=dy;}
// 断面（[y,z] の点の並び。どの断面も同じ点の数）を x の向きに並べてつなぐ
function wmLoft(secs,col){const n=secs[0].p.length,ref=[0,0,0];let k=0;for(const s of secs)for(const q of s.p){ref[0]+=s.x;ref[1]+=q[0];ref[2]+=q[1];k++;}ref[0]/=k;ref[1]/=k;ref[2]/=k;const F=[];
  for(let a=0;a<secs.length-1;a++)for(let i=0;i<n;i++){const j=(i+1)%n,A=secs[a],B=secs[a+1],V=[[A.x,A.p[i][0],A.p[i][1]],[A.x,A.p[j][0],A.p[j][1]],[B.x,B.p[j][0],B.p[j][1]],[B.x,B.p[i][0],B.p[i][1]]];
    if(Math.hypot(V[0][1]-V[1][1],V[0][2]-V[1][2])<1e-5&&Math.hypot(V[2][1]-V[3][1],V[2][2]-V[3][2])<1e-5)continue;F.push(polyFace(V,col,ref));}
  for(const S of[secs[0],secs[secs.length-1]]){const V=S.p.map(q=>[S.x,q[0],q[1]]);let ar=0;for(let i=0;i<n;i++){const a=S.p[i],b=S.p[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1];}if(Math.abs(ar)>1e-5)F.push(polyFace(V,col,ref));}
  return partOf(F);}
// 8点の断面：下の幅 wb・上の幅 wt・高さ h・上の角の面取り c
const wmS8=(x,yb,h,wb,wt,c,zc)=>({x,p:[[yb,zc-wb/2],[yb,zc+wb/2],[yb+h*.5,zc+(wb+wt)/4],[yb+h-c,zc+wt/2],[yb+h,zc+wt/2-c],[yb+h,zc-wt/2+c],[yb+h-c,zc-wt/2],[yb+h*.5,zc-(wb+wt)/4]]});
// 半だ円の断面（下は平ら）
const wmSD=(x,yb,ry,rz,zc,n)=>{const p=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI;p.push([yb+Math.sin(a)*ry,zc+Math.cos(a)*rz]);}return{x,p};};
// だ円の断面（まわり全部）
const wmSE=(x,yc,ry,rz,zc,n)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*6.2832;p.push([yc+Math.sin(a)*ry,zc+Math.cos(a)*rz]);}return{x,p};};
function wmHull(k,x0,yb,zc,L,W,H,BODY,dk,MT,DK,ST,YL,RB,s){const P=[],bx=boxPart;let gx=x0+L,gy=yb+H*.5,top=yb+H;
  const hatch=(x,z,r,y)=>{P.push(prismY(x,z,r*1.15,y,y+r*.25,12,DK),prismY(x,z,r,y+r*.25,y+r*.45,12,BODY));for(let q=0;q<6;q++){const a=q/6*6.283;P.push(bx(x+Math.cos(a)*r*1.05-r*.12,y+r*.05,z+Math.sin(a)*r*1.05-r*.12,x+Math.cos(a)*r*1.05+r*.12,y+r*.2,z+Math.sin(a)*r*1.05+r*.12,hx('#5fa8b0'),{em:1,glow:.15}));}};
  const eyes=(xs,zs,y)=>{for(const x of xs)for(const z of zs)P.push(bx(x-.03*s,y,z-.012*s,x+.03*s,y+.05*s,z+.012*s,ST));};
  const seam=(x,y0,y1,z0,z1)=>P.push(bx(x-.004*s,y1-.004*s,z0,x+.004*s,y1+.006*s,z1,RB));
  if(k==='box'){// 角ばった溶接の箱（前は増加装甲の頬）
    P.push(wmLoft([wmS8(x0,yb,H,W,W*.92,H*.12,zc),wmS8(x0+L*.72,yb,H,W,W*.92,H*.12,zc),wmS8(x0+L,yb,H*.88,W*.9,W*.8,H*.2,zc)],BODY));
    for(const sg of[-1,1])P.push(bx(x0+L*.55,yb+H*.08,zc+sg*W*.5-.03*s,x0+L*1.02,yb+H*.8,zc+sg*W*.5+.03*s,dk));
    for(let i=1;i<4;i++)seam(x0+L*i/4.5,yb+H*.1,yb+H,zc-W*.47,zc+W*.47);hatch(x0+L*.3,zc-W*.22,W*.13,top);hatch(x0+L*.38,zc+W*.22,W*.1,top);eyes([x0+L*.15,x0+L*.8],[zc-W*.42,zc+W*.42],top);
    P.push(bx(x0-.12*s,yb+H*.3,zc-W*.4,x0,yb+H*.85,zc+W*.4,dk));}
  else if(k==='dome'){// 丸い鋳造のおわん（T-55 のような）
    const S=[];for(let i=0;i<=10;i++){const t=-1+i/5,f=Math.max(.18,Math.sqrt(Math.max(0,1-t*t*.92)));S.push(wmSD(x0+L/2+t*L*.55,yb,H*1.15*f,W*.58*f,zc,14));}P.push(wmLoft(S,BODY));top=yb+H*1.15;gy=yb+H*.45;gx=x0+L*.98;
    P.push(prismY(x0+L/2,zc,W*.62,yb-.02,yb+H*.08,24,dk));hatch(x0+L*.4,zc-W*.2,W*.14,yb+H*1.0);hatch(x0+L*.45,zc+W*.22,W*.1,yb+H*.98);eyes([x0+L*.25],[zc-W*.45,zc+W*.45],yb+H*.6);
    P.push(bx(x0+L*.6,yb+H*.95,zc+W*.05,x0+L*.75,yb+H*1.12,zc+W*.15,DK));}
  else if(k==='wedge'){// くさび形の前面（上から見て矢じり）
    P.push(wmLoft([wmS8(x0,yb,H,W,W*.94,H*.1,zc),wmS8(x0+L*.62,yb,H,W,W*.94,H*.1,zc),wmS8(x0+L*1.05,yb+H*.08,H*.72,W*.55,W*.45,H*.12,zc),wmS8(x0+L*1.32,yb+H*.25,H*.38,W*.08,W*.06,H*.08,zc)],BODY));gx=x0+L*.98;gy=yb+H*.5;
    for(const sg of[-1,1])P.push(bx(x0+L*.62,yb+H*.85,zc+sg*W*.47-.02*s,x0+L*.66,yb+H*.98,zc+sg*W*.47+.02*s,RB));hatch(x0+L*.25,zc-W*.24,W*.12,top);hatch(x0+L*.32,zc+W*.24,W*.1,top);eyes([x0+L*.1,x0+L*.55],[zc-W*.44,zc+W*.44],top);
    P.push(bx(x0+L*.48,top,zc-W*.42,x0+L*.62,top+.16*s,zc-W*.3,DK),bx(x0+L*.49,top+.06*s,zc-W*.42-.002,x0+L*.61,top+.13*s,zc-W*.42,hx('#5fe0e8'),{em:1,glow:.3}));}
  else if(k==='slope'){// 低く長い斜面（メルカバのような）
    const h=H*.78;P.push(wmLoft([wmS8(x0-L*.1,yb,h,W*.95,W*.85,h*.15,zc),wmS8(x0+L*.45,yb,h,W,W*.9,h*.15,zc),wmS8(x0+L*1.35,yb,h*.12,W*.62,W*.5,h*.05,zc)],BODY));top=yb+h;gx=x0+L*.8;gy=yb+h*.55;
    for(const sg of[-1,1])for(let i=0;i<6;i++){const x=x0+L*(.5+i*.13),y=yb+h*(1-(.5+i*.13-.45)/.9)+.004*s;P.push(bx(x-.02*s,y-.03*s,zc+sg*W*.36-.02*s,x+.02*s,y+.012*s,zc+sg*W*.36+.02*s,ST));}hatch(x0+L*.15,zc-W*.2,W*.12,top);hatch(x0+L*.2,zc+W*.22,W*.1,top);
    for(let q=0;q<6;q++)P.push(bx(x0-L*.1-.02*s,yb+h*.15,zc-W*.4+q*W*.16,x0-L*.1,yb+h*.95,zc-W*.4+q*W*.16+.03*s,ST));}
  else if(k==='turtle'){// 平たい亀の甲（IS-3 のような）
    const S=[];for(let i=0;i<=10;i++){const t=-1+i/5,f=Math.max(.15,Math.pow(Math.max(0,1-Math.abs(t)**2.4),.5));S.push(wmSD(x0+L/2+t*L*.55,yb,H*.95*f,W*.5*f,zc,16));}P.push(wmLoft(S,BODY));top=yb+H*.95;gy=yb+H*.42;gx=x0+L*1.0;
    P.push(prismY(x0+L/2,zc,W*.53,yb,yb+H*.06,28,dk));for(let q=0;q<14;q++){const a=q/14*6.283;P.push(bx(x0+L/2+Math.cos(a)*W*.5-.02*s,yb+H*.06,zc+Math.sin(a)*W*.5-.02*s,x0+L/2+Math.cos(a)*W*.5+.02*s,yb+H*.1,zc+Math.sin(a)*W*.5+.02*s,ST));}
    hatch(x0+L*.45,zc-W*.14,W*.11,yb+H*.86);P.push(prismY(x0+L*.5,zc+W*.16,W*.07,yb+H*.82,yb+H*1.0,10,DK));}
  else if(k==='bustle'){// 後ろへ張り出す箱（エイブラムスのような）
    P.push(wmLoft([wmS8(x0-L*.45,yb+H*.3,H*.62,W*.86,W*.86,H*.08,zc),wmS8(x0+L*.05,yb+H*.3,H*.62,W*.95,W*.92,H*.08,zc),wmS8(x0+L*.06,yb,H*.92,W,W*.92,H*.08,zc),wmS8(x0+L*.82,yb,H*.92,W,W*.92,H*.1,zc),wmS8(x0+L*1.08,yb+H*.05,H*.6,W*.7,W*.6,H*.1,zc)],BODY));top=yb+H*.92;gx=x0+L*.95;
    for(let q=0;q<3;q++)P.push(bx(x0-L*.45-.01,yb+H*(.4+q*.15),zc-W*.38,x0-L*.45,yb+H*(.47+q*.15),zc+W*.38,RB));for(const sg of[-1,1])P.push(bx(x0-L*.3,yb+H*.35,zc+sg*W*.43-.01*s,x0+L*.75,yb+H*.85,zc+sg*W*.43+.01*s,dk));
    hatch(x0+L*.25,zc-W*.2,W*.12,top);hatch(x0+L*.3,zc+W*.2,W*.1,top);eyes([x0-L*.35,x0+L*.7],[zc-W*.4,zc+W*.4],top);P.push(bx(x0+L*.6,top,zc+W*.25,x0+L*.75,top+.18*s,zc+W*.38,DK));}
  else if(k==='hex'){// 六角の箱（上から見て六角、壁が内へ傾く）
    const sec=(x,w)=>({x,p:[[yb,zc-w/2],[yb,zc+w/2],[yb+H*.55,zc+w*.52],[yb+H,zc+w*.4],[yb+H,zc-w*.4],[yb+H*.55,zc-w*.52]]});
    P.push(wmLoft([sec(x0,W*.55),sec(x0+L*.22,W),sec(x0+L*.78,W),sec(x0+L,W*.55)],BODY));gx=x0+L*.98;
    for(const f of[.22,.78])seam(x0+L*f,yb+H*.2,yb+H,zc-W*.4,zc+W*.4);hatch(x0+L*.4,zc-W*.18,W*.13,top);hatch(x0+L*.45,zc+W*.2,W*.1,top);eyes([x0+L*.25,x0+L*.75],[zc-W*.36,zc+W*.36],top);}
  else if(k==='drum'){// 円筒形（まっすぐな壁と平らな屋根）
    const S=[];for(let i=0;i<=12;i++){const t=-1+i/6,w=W*.98*Math.sqrt(Math.max(.01,1-t*t));S.push(wmS8(x0+L/2+t*Math.min(L,W)*.5,yb,H,w,w,H*.04,zc));}P.push(wmLoft(S,BODY));gx=x0+L/2+Math.min(L,W)*.46;
    for(let q=0;q<3;q++)P.push(prismY(x0+L/2,zc,Math.min(L,W)*.5+.01,yb+H*(.25+q*.3),yb+H*(.25+q*.3)+.03*s,24,dk));
    P.push(prismY(x0+L*.45,zc,W*.22,top,top+H*.18,14,BODY),prismY(x0+L*.45,zc,W*.18,top+H*.18,top+H*.26,14,dk));top+=H*.26;hatch(x0+L*.45,zc,W*.1,top);}
  else if(k==='egg'){// 前が厚く低い鋳物の砲塔（作者の指示 2026-12-19「流線型のもののデザインが非現実的なので実際の戦車砲塔に近づける」。T-72・T-80 のような形）
    const sec=(x,w,h)=>{const p=[];const n=16;for(let i=0;i<=n;i++){const a=i/n*Math.PI,c=Math.cos(a),si=Math.sin(a);p.push([yb+h*Math.pow(si,1/2.4),zc+c*w/2*Math.pow(Math.abs(c),-.4+1/2.4*0+.0)*1]);}
      // 下は平ら、横はゆるく内へ傾き、上の肩は丸い
      return{x,p:p.map(([y,z],i)=>{const c=Math.cos(i/n*Math.PI);return[y,zc+Math.sign(c)*Math.pow(Math.abs(c),.55)*w/2*(1-.12*(y-yb)/h)];})};};
    const S=[];const N=14;for(let i=0;i<=N;i++){const t=i/N,x=x0-L*.12+t*L*1.17;let w=t<.62?W*(.6+.4*Math.sin(t/.62*Math.PI/2)):W*Math.max(.42,Math.sqrt(Math.max(0,1-Math.pow((t-.62)/.42,2))));
      const h=H*(t<.4?.72+.28*Math.sin(t/.4*Math.PI/2):1-.32*Math.pow((t-.4)/.6,1.6));S.push(sec(x,w,Math.max(h*.8,H*.28)));}
    P.push(wmLoft(S,BODY));top=yb+H*.8;gx=x0+L*1.0;gy=yb+H*.4;
    const sh=P[0],ty=(x,z)=>wmTopAt(sh,x,z)??(yb+H);
    {const x=x0+L*.32,z=zc+W*.2;hatch(x,z,W*.13,ty(x,z)-.01);}{const x=x0+L*.38,z=zc-W*.2;hatch(x,z,W*.11,ty(x,z)-.01);}
    {const x=x0+L*.66,z=zc-W*.3,y=ty(x,z);P.push(bx(x-.14*s,y-.02*s,z-.08*s,x+.12*s,y+.16*s,z+.08*s,BODY),bx(x+.12*s,y+.03*s,z-.06*s,x+.125*s,y+.12*s,z+.06*s,hx('#3a6a78'),{win:1}),bx(x+.1*s,y+.16*s,z-.09*s,x+.2*s,y+.175*s,z+.09*s,dk));}// 砲手の照準の箱（左前）
    for(let i=0;i<4;i++){const x=x0+L*(.2+i*.16),z=zc+W*.47*(1-.1*i);P.push(bx(x-.015*s,yb+H*.35,z-.01*s,x+.015*s,yb+H*.55,z+.015*s,dk));}// 鋳物のばり（横の筋）
    P.push(prismY(x0+L*.45,zc,W*.55,yb-.01,yb+H*.07,28,dk));}// 旋回輪の覆い
  else if(k==='open'){// 上が開いた箱（自走砲・駆逐戦車のような）
    const t=.05*s,h=H*1.05;P.push(bx(x0,yb,zc-W/2,x0+L,yb+.06*s,zc+W/2,dk));
    for(const sg of[-1,1])P.push(wmLoft([{x:x0,p:[[yb,zc+sg*W/2],[yb,zc+sg*(W/2-t)],[yb+h,zc+sg*(W/2-t)],[yb+h,zc+sg*W/2]]},{x:x0+L*.8,p:[[yb,zc+sg*W/2],[yb,zc+sg*(W/2-t)],[yb+h,zc+sg*(W/2-t)],[yb+h,zc+sg*W/2]]},{x:x0+L,p:[[yb,zc+sg*W/2],[yb,zc+sg*(W/2-t)],[yb+h*.6,zc+sg*(W/2-t)],[yb+h*.6,zc+sg*W/2]]}],BODY));
    P.push(wmLoft([{x:x0+L*.8,p:[[yb+h,zc-W/2],[yb+h,zc+W/2],[yb+h-t,zc+W/2],[yb+h-t,zc-W/2]]},{x:x0+L,p:[[yb+h*.6,zc-W/2],[yb+h*.6,zc+W/2],[yb+h*.6-t,zc+W/2],[yb+h*.6-t,zc-W/2]]}],BODY));
    P.push(bx(x0,yb,zc-W/2,x0+t,yb+h*.7,zc+W/2,BODY));gx=x0+L*.97;gy=yb+h*.42;top=yb+h;
    for(let q=0;q<3;q++)for(let r=0;r<4;r++)P.push(prismY(x0+L*.12+r*.1*s,zc-W*.36+q*.09*s,.035*s,yb+.06*s,yb+.06*s+.3*s,8,hx('#a08a40')));
    P.push(bx(x0+L*.35,yb+.06*s,zc+W*.15,x0+L*.55,yb+.3*s,zc+W*.35,hx('#4a4a44')),bx(x0+L*.35,yb+.3*s,zc+W*.15,x0+L*.4,yb+.55*s,zc+W*.35,hx('#4a4a44')));
    for(const sg of[-1,1])for(let q=0;q<4;q++)P.push(bx(x0+L*(.1+q*.22),yb+h*.7,zc+sg*(W/2+.01*s),x0+L*(.1+q*.22)+.05*s,yb+h*.76,zc+sg*(W/2+.03*s),ST));}
  if(k!=='open')wmHullDet(k,P,x0,yb,zc,L,W,H,BODY,dk,MT,DK,ST,YL,RB,s);
  else{const h=H*1.05;for(const sg of[-1,1]){const z=zc+sg*(W/2+.03*s);P.push(beamPart([x0+L*.05,yb+h*.85,z],[x0+L*.7,yb+h*.85,z],.012*s,MT));for(const f of[.05,.38,.7])P.push(beamPart([x0+L*f,yb+h*.85,z],[x0+L*f,yb+h*.7,z],.012*s,MT));
    P.push(bx(x0+L*.3,yb+h*.25,z-.004*s,x0+L*.55,yb+h*.6,z+.004*s,hx('#3c3a30')),bx(x0+L*.33,yb+h*.29,zc+sg*(W/2+.008*s),x0+L*.52,yb+h*.56,zc+sg*(W/2+.012*s),hx('#c8c0a0')));}// 手すり・道具の板と白い番号
    P.push(bx(x0+L*.6,yb+.06*s,zc-W*.12,x0+L*.92,yb+h*.42,zc+W*.12,DK),wmCylX(x0+L*.45,x0+L*.62,yb+h*.3,zc,W*.07,10,MT));// 砲尾と駐退器
    P.push(bx(x0+.06*s,yb+.06*s,zc-W*.42,x0+L*.25,yb+.2*s,zc-W*.2,hx('#5a5a3a')),bx(x0+.06*s,yb+.2*s,zc-W*.42,x0+L*.12,yb+.36*s,zc-W*.3,hx('#4a4a3a')));}
  const bd=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const p of P){const b=wmBB(p);for(let q=0;q<3;q++){bd[q]=Math.min(bd[q],b[q]);bd[q+3]=Math.max(bd[q+3],b[q+3]);}}bd[4]=top;
  return{parts:P,gx,gy,bd};}
// 胴体の前の面（y,z の所でいちばん前の x）。見つからなければ null
function wmFrontAt(part,y,z){let best=null;for(const f of part.faces){const v=f.v;for(let i=1;i<v.length-1;i++){const a=v[0],b=v[i],c=v[i+1],d=(b[2]-c[2])*(a[1]-c[1])+(c[1]-b[1])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;
  const l1=((b[2]-c[2])*(y-c[1])+(c[1]-b[1])*(z-c[2]))/d,l2=((c[2]-a[2])*(y-c[1])+(a[1]-c[1])*(z-c[2]))/d,l3=1-l1-l2;if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue;const x=l1*a[0]+l2*b[0]+l3*c[0];if(best===null||x>best)best=x;}}return best;}
// 胴体の表面の高さ（いちばん上の面）。見つからなければ null
function wmTopAt(part,x,z){let best=null;for(const f of part.faces){const v=f.v;for(let i=1;i<v.length-1;i++){const a=v[0],b=v[i],c=v[i+1],d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;
  const l1=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,l2=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,l3=1-l1-l2;if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue;const y=l1*a[1]+l2*b[1]+l3*c[1];if(best===null||y>best)best=y;}}return best;}
// 胴体の細部（作者の指示 2026-12-19「全てについて、リアリティとディティールを足すよう講評して」）：吊り輪・手すり・のぞき窓・照準器の箱・換気のふた・後ろの収納箱・溶接の筋・鋳物の番号札・風の計測棒
const zc0=(a,b)=>(a+b)/2;
function wmHullDet(k,P,x0,yb,zc,L,W,H,BODY,dk,MT,DK,ST,YL,RB,s){const sh=P[0],bx=boxPart,T=(x,z)=>{const y=wmTopAt(sh,x,z);return y===null?null:y;},GL=hx('#3a6a78'),CV=hx('#7a6a48');
  const round=k==='dome'||k==='turtle'||k==='egg'||k==='drum',ang=!round;
  // 吊り輪（4か所の上の角）
  for(const fx of[.18,.72])for(const sg of[-1,1]){const x=x0+L*fx,z=zc+sg*W*.3,y=T(x,z);if(y===null)continue;const r=.035*s;P.push(bx(x-r*1.4,y-.005,z-r*1.4,x+r*1.4,y+.012*s,z+r*1.4,ST),beamPart([x-r,y,z],[x-r,y+r*1.6,z],.012*s,MT),beamPart([x+r,y,z],[x+r,y+r*1.6,z],.012*s,MT),beamPart([x-r,y+r*1.6,z],[x+r,y+r*1.6,z],.012*s,MT));}
  // 横の手すり（3本の脚）
  for(const sg of[-1,1]){const pts=[];for(const fx of[.12,.4,.68]){const x=x0+L*fx,z=zc+sg*W*.4,y=T(x,z);if(y!==null)pts.push([x,y+.07*s,z,y]);}
    if(pts.length>=2){for(const p of pts)P.push(beamPart([p[0],p[3],p[2]],[p[0],p[1],p[2]],.012*s,MT));for(let i=0;i<pts.length-1;i++)P.push(beamPart(pts[i].slice(0,3),pts[i+1].slice(0,3),.014*s,MT));}}
  // のぞき窓（前の上に3つ並ぶ。暗い青のガラスと雨よけ）
  for(let q=-1;q<=1;q++){const x=x0+L*.66,z=zc+q*W*.1+W*.12,y=T(x,z);if(y===null)continue;P.push(bx(x-.045*s,y-.01*s,z-.035*s,x+.03*s,y+.055*s,z+.035*s,DK),bx(x+.03*s,y+.012*s,z-.03*s,x+.034*s,y+.045*s,z+.03*s,GL,{win:1}),bx(x+.025*s,y+.055*s,z-.04*s,x+.06*s,y+.065*s,z+.04*s,MT));}
  // 照準器の箱（右前、前に窓と開いたふた）
  {const x=x0+L*.52,z=zc-W*.26,y=T(x,z);if(y!==null){P.push(bx(x-.1*s,y-.01*s,z-.07*s,x+.08*s,y+.14*s,z+.07*s,BODY),bx(x+.08*s,y+.03*s,z-.05*s,x+.085*s,y+.11*s,z+.05*s,GL,{win:1}),bx(x+.06*s,y+.14*s,z-.075*s,x+.16*s,y+.155*s,z+.075*s,dk),bx(x-.1*s,y+.14*s,z-.02*s,x-.04*s,y+.17*s,z+.02*s,MT));
    for(const zz of[z-.075*s,z+.075*s])P.push(bx(x-.08*s,y+.03*s,zz-.006*s,x+.05*s,y+.11*s,zz+.006*s,ST));}}
  // 換気のふた（後ろの上。きのこ形）
  {const x=x0+L*.12,z=zc+W*.05,y=T(x,z);if(y!==null)P.push(prismY(x,z,.07*s,y-.01,y+.03*s,10,dk),prismY(x,z,.1*s,y+.03*s,y+.05*s,12,MT),prismY(x,z,.08*s,y+.05*s,y+.07*s,12,MT));}
  // 後ろの収納箱（留め金と取っ手）。後ろへ張り出す箱には付けない
  if(k!=='bustle'&&k!=='egg'){const bw2=round?W*.26:W*.38,xb=round?x0+L*(k==='drum'?.5-Math.min(L,W)*.5/L+.02:.06):x0-(k==='slope'?L*.1:0),h=H*(round?.32:.45),y0=yb+H*(round?.12:.25);P.push(bx(xb-.22*s,y0,zc-bw2,xb+(round?L*.12:0),y0+h,zc+bw2,dk),bx(xb-.225*s,y0+h-.02*s,zc-bw2-.005,xb+(round?L*.12:0),y0+h,zc+bw2+.005,MT));
    for(const zz of[-.6,0,.6]){P.push(bx(xb-.23*s,y0+h*.55,zc+zz*bw2-.025*s,xb-.22*s,y0+h*.8,zc+zz*bw2+.025*s,ST));}P.push(beamPart([xb-.24*s,y0+h*.35,zc-W*.1],[xb-.24*s,y0+h*.35,zc+W*.1],.012*s,ST));
    for(const zz of[-.7,.7])P.push(bx(xb-.226*s,y0,zc+zz*bw2-.015*s,xb-.22*s,y0+h,zc+zz*bw2+.015*s,hx('#3c3a30')));}
  // 角ばった形：上のふちの溶接の筋
  if(ang){for(const sg of[-1,1])for(let i=0;i<10;i++){const x=x0+L*(.04+i*.075),z=zc+sg*W*.44,y=T(x,z);if(y!==null)P.push(bx(x-.03*s,y-.006*s,z-.006*s,x+.03*s,y+.006*s,z+.006*s,dk));}}
  // 丸い形：鋳物の番号札と、まわりの鋳物の継ぎ目
  if(round){for(const sg of[-1,1]){const x=x0+L*.45,z=zc+sg*W*.32,y=T(x,z);if(y!==null)P.push(bx(x-.08*s,y-.005,z-.04*s,x+.08*s,y+.012*s,z+.04*s,dk),bx(x-.06*s,y+.012*s,z-.02*s,x-.02*s,y+.016*s,z+.02*s,ST),bx(x+.0*s,y+.012*s,z-.02*s,x+.05*s,y+.016*s,z+.02*s,ST));}}
  // 風の計測棒（後ろ）。今の戦車らしい形だけ
  if(k==='box'||k==='wedge'||k==='slope'||k==='bustle'||k==='hex'){const x=x0+(k==='bustle'?-L*.35:L*.05),z=zc-W*.32,y=T(x,z)??(yb+H);P.push(prismY(x,z,.02*s,y,y+.35*s,6,MT),beamPart([x-.06*s,y+.35*s,z],[x+.06*s,y+.35*s,z],.01*s,MT),beamPart([x,y+.35*s,z-.06*s],[x,y+.35*s,z+.06*s],.01*s,MT),prismY(x,z,.03*s,y+.33*s,y+.37*s,8,YL));}
}
// ---- 置く前の調整に「組み替え」 ----
PRE.mb=PRE.mb||null;PRE.mg=PRE.mg||null;PRE.ma=PRE.ma||[];
function wmRows(cur,pre){const p=pre?'pwm':'wm',mb=cur.mb||'orig',mg=cur.mg||'orig',ma=cur.ma||[];
  return`<div class="ahd" style="color:var(--ac)">組み替え：台の形</div>`+SB(p+'b:orig','↺','元のまま',null,mb==='orig')+Object.entries(WMB).map(([k,[n,i]])=>SB(p+'b:'+k,i,n,null,mb===k)).join('')
   +`<div class="ahd" style="color:var(--ac)">組み替え：砲塔の胴体</div>`+SB(p+'h:orig','↺','元のまま',null,(cur.mh||'orig')==='orig')+Object.entries(WMH).map(([k,[n,i]])=>SB(p+'h:'+k,i,n,null,cur.mh===k)).join('')
   +`<div class="ahd" style="color:var(--ac)">組み替え：砲身</div>`+SB(p+'g:orig','↺','元のまま',null,mg==='orig')+Object.entries(WMG).map(([k,[n,i]])=>SB(p+'g:'+k,i,n,null,mg===k)).join('')
   +`<div class="ahd" style="color:var(--ac)">組み替え：付属品（いくつでも）</div>`+Object.entries(WMA).map(([k,[n,i]])=>SB(p+'a:'+k,i,n,null,ma.includes(k))).join('')+SB(p+'a:none','↺','付属品を全部外す',null)
   +`<div class="ahd">　</div>`+SB(p+'0','↺','組み替えを最初に',null);}
function wmSet(o,v){const [t,k]=[v[0],v.slice(2)];if(v==='0'){delete o.mb;delete o.mg;delete o.ma;delete o.mh;return;}
  if(t==='h'){if(k==='orig')delete o.mh;else o.mh=k;return;}
  if(t==='b'){if(k==='orig')delete o.mb;else o.mb=k;}else if(t==='g'){if(k==='orig')delete o.mg;else o.mg=k;}
  else if(t==='a'){if(k==='none'){delete o.ma;return;}const a=Array.isArray(o.ma)?o.ma.slice():[];const i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.push(k);if(a.length)o.ma=a;else delete o.ma;}}
{const _h=preHtml;preHtml=function(){let h=_h();const k=pending&&pending.kind==='item'?pending.t:tool;if(!wmodOK({t:k}))return h;const at=h.lastIndexOf('<div class="ahd">　</div>');const add=wmRows({mb:PRE.mb,mg:PRE.mg,ma:PRE.ma,mh:PRE.mh},true);return at>=0?h.slice(0,at)+add+h.slice(at):h+add;};}
{const _c=preClick;preClick=function(v){if(v.startsWith('pwm')){const o={mb:PRE.mb,mg:PRE.mg,ma:PRE.ma,mh:PRE.mh};wmSet(o,v.slice(3));PRE.mh=o.mh||null;PRE.mb=o.mb||null;PRE.mg=o.mg||null;PRE.ma=o.ma||[];buildPalette();return;}
  if(v==='p0'){PRE.mh=null;PRE.mb=null;PRE.mg=null;PRE.ma=[];}return _c(v);};}
{const _a=preApply;preApply=function(it){it=_a(it);if(wmodOK(it)){if(PRE.mb)it.mb=PRE.mb;if(PRE.mh)it.mh=PRE.mh;if(PRE.mg)it.mg=PRE.mg;if(PRE.ma&&PRE.ma.length)it.ma=PRE.ma.slice();}return it;};}
// ---- 選んだ武装の小窓に「組み替え」 ----
function wmOne(){if(typeof selbB==='function'&&selbB())return null;if(typeof selwS==='function'&&selwS())return null;if(typeof SELE!=='undefined'&&SELE)return null;if(typeof selsOn==='function'&&selsOn())return null;
  const its=items.filter(o=>selSet.has(o.id));return its.length===1&&wmodOK(its[0])?its[0]:null;}
{const _h=selWinHtml;selWinHtml=function(){const h=_h();const o=wmOne();if(!o)return h;return h+wmRows(o,false);};}
{const _b=selWinBind;selWinBind=function(ab){_b(ab);ab.querySelectorAll('[data-sx^="wm"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const o=wmOne();if(!o)return;if(!editable()){toast('改造は都市の中でだけできます');return;}
  pushHist();const v=b.dataset.sx.slice(2);wmSet(o,v);const mate=typeof itMate==='function'?itMate(o):null;if(mate&&wmodOK(mate)){for(const q of['mb','mg','ma','mh'])if(o[q]!=null)mate[q]=Array.isArray(o[q])?o[q].slice():o[q];else delete mate[q];}
  changed(true);const t=v[0],k=v.slice(2);toast(v==='0'?'組み替えを最初に戻しました':t==='b'?'台の形を「'+(WMB[k]?WMB[k][0]:'元のまま')+'」にしました':t==='g'?'砲身を「'+(WMG[k]?WMG[k][0]:'元のまま')+'」にしました':t==='h'?'砲塔の胴体を「'+(WMH[k]?WMH[k][0]:'元のまま')+'」にしました':k==='none'?'付属品を全部外しました':'付属品「'+WMA[k][0]+'」を'+((o.ma||[]).includes(k)?'付けました':'外しました'));});};}

/* ---- ほかの車両を載せる場所（パーツと造形の追加の7つ目 2026-12-19。作者が1B・2C・3Aを選択） ----
   「積荷・作業」→「積荷」の「ほかの車両を載せる」：床をドラッグで囲んで搭載スペースを作り、見本の車両・車庫・受け渡しフォルダの車両を載せる。
   甲板・屋根・デッキの上なら「搭載スペース」（外から見える）、部屋の中なら「格納庫」（2C）。載せた車両は見た目どおりに描き、重さを車両の重さに数える（1B）。
   載せると輪止め・床のレール・固定の鎖と締め付け金具が自動で付く（3A。作者の選択で、この場合だけ自動）。
   データ：CFG.carry=[{id,k:階,i0,j0,i1,j1,h:格納庫なら1,v:{name,sample|data},d:{x0,x1,z0,z1,top,front,wt},r:90°回すなら1}]。別の車両に切り替えると引き継がない（CFG に入れるので cfgClear で消える）。 */
const CARRYMAX=6,CARRYC=new Map();
const carryList=()=>Array.isArray(CFG.carry)?CFG.carry.filter(c=>c&&isFinite(c.i0)):[];
PAINT.carryAdd={name:'搭載スペース',col:'#e0b030',v:'add',floor:1,cargo:1,carry:1};
PAINT.carryLoad={name:'車両を載せる',col:'#e0b030',v:'load',floor:1,cargo:1,carry:1};
PAINT.carryEmpty={name:'車両を降ろす',col:'#c8a050',v:'empty',floor:1,cargo:1,carry:1};
PAINT.carryDel={name:'搭載スペースの撤去',col:'#c44',v:'del',floor:1,cargo:1,carry:1};
// 載せた車両の本当の大きさ（部品の形から）と重さ：相手の車両を組み立てる仕組み（cbBuildOpp）の中で測る
{const _a=cbAnalyze;cbAnalyze=function(){const R=_a.apply(this,arguments);if(CB.building){R.wt=STATS.weight||0;
    let x0=-R.hl,x1=R.hl,z0=-R.hw,z1=R.hw,top=0;const look=ps=>{for(const p of ps||[])for(const f of p.faces||[])for(const v of f.v){if(v[1]>top)top=v[1];if(v[0]<x0)x0=v[0];if(v[0]>x1)x1=v[0];if(v[2]<z0)z0=v[2];if(v[2]>z1)z1=v[2];}};
    try{look(VS.base);(VS.lv||[]).forEach(q=>{look(q.nw);look(q.wf);look(q.pf);});look(VS.bk);(VS.rot||[]).forEach(e=>look(e.parts));}catch(e){}
    R.ext={x0,x1,z0,z1,top:Math.max(top,R.cl+0.5)};}return R;};}
function carryArea(c){return{cx:(c.i0+c.i1+1)/2-L/2,cz:(c.j0+c.j1+1)/2-W/2,aL:c.i1-c.i0+1,aW:c.j1-c.j0+1,y:lvY(c.k|0)};}
// 囲んだ所が搭載スペースにできるか：全部が部屋の中（格納庫）か、全部が外の床（甲板・屋根・デッキ）。物が置いてある所・ほかの搭載スペースとは重ねない
function carryWhy(k,i0,i1,j0,j1){let ins=0,out=0,none=0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const s=surf(k,i,j);if(s===1)ins++;else if(s===2||s===3)out++;else none++;}
  if(none)return{ok:false,msg:'床のない所があります。床（部屋の中・甲板・屋根・デッキ）の上を囲んでください'};if(ins&&out)return{ok:false,msg:'部屋の中と外にまたがっています。格納庫は部屋の中だけ、搭載スペースは外の床だけを囲んでください'};
  for(const o of items){if((o.lv||0)!==k)continue;if(tilesOf(o).some(([a,b])=>a>=i0&&a<=i1&&b>=j0&&b<=j1))return{ok:false,msg:'囲んだ所に家具・設置物があります（'+((ITEMS[o.t]||{}).name||'')+'）。先に動かしてください'};}
  for(const c of carryList())if((c.k|0)===k&&!(c.i1<i0||c.i0>i1||c.j1<j0||c.j0>j1))return{ok:false,msg:'ほかの搭載スペースと重なっています'};
  if(i1-i0<1&&j1-j0<1)return{ok:false,msg:'2×1マス以上を囲んでください'};
  return{ok:true,h:ins>0};}
function carryHit(k,i0,i1,j0,j1){return carryList().filter(c=>(c.k|0)===k&&!(c.i1<i0||c.i0>i1||c.j1<j0||c.j0>j1));}
function carryEdit(v,k,i0,i1,j0,j1){
  if(v==='add'){if(carryList().length>=CARRYMAX){toast(`搭載スペースは${CARRYMAX}つまでです`);return false;}const w=carryWhy(k,i0,i1,j0,j1);if(!w.ok){toast(w.msg);return false;}
    const c={id:Date.now()%1e9+((Math.random()*1000)|0),k,i0,j0,i1,j1};if(w.h)c.h=1;(CFG.carry=carryList()).push(c);
    toast(`${w.h?'格納庫':'搭載スペース'}を作りました（${i1-i0+1}×${j1-j0+1}マス）。載せる車両を選んでください`);setTimeout(()=>carryPick(c.id),60);return true;}
  const hit=carryHit(k,i0,i1,j0,j1);if(!hit.length){toast('囲んだ所に搭載スペースがありません');return false;}
  if(v==='del'){CFG.carry=carryList().filter(c=>!hit.includes(c));hit.forEach(c=>carryFree(c.id));rebuildOcc();toast(`搭載スペースを${hit.length}つ外しました（載せていた車両も降ろしました）`);return true;}
  if(v==='empty'){let n=0;for(const c of hit)if(c.v){delete c.v;delete c.d;delete c.r;delete c.hn;carryFree(c.id);n++;}rebuildOcc();toast(n?`${n}台を降ろしました`:'囲んだ搭載スペースには車両が載っていません');return n>0;}
  if(v==='load'){setTimeout(()=>carryPick(hit[0].id),30);return false;}
  return false;}
{const _pr=paintRect;paintRect=function(){const p=paint;const P=p&&PAINT[p.tool];if(P&&P.carry){if(!editable()){toast('改造は都市の中でできます');return false;}
    const i0=Math.min(p.a[0],p.b[0]),i1=Math.max(p.a[0],p.b[0]),j0=Math.min(p.a[1],p.b[1]),j1=Math.max(p.a[1],p.b[1]);return carryEdit(P.v,p.lv,i0,i1,j0,j1);}return _pr.apply(this,arguments);};}
{const _rh=resizeHull;resizeHull=function(nL,nW,di,dj,f){if((di||dj)&&Array.isArray(CFG.carry))CFG.carry.forEach(c=>{if(c){c.i0+=di;c.i1+=di;c.j0+=dj;c.j1+=dj;}});return _rh(nL,nW,di,dj,f);};}
// 載せる車両を選ぶ（見本の車両・車庫・受け渡しフォルダ）
async function carryPick(id){const c0=carryList().find(c=>c.id===id);if(!c0)return;let ov=document.getElementById('cbPick');if(ov)ov.remove();ov=document.createElement('div');ov.id='cbPick';
  ov.style.cssText='position:fixed;inset:0;z-index:80;background:rgba(10,8,6,0.6);display:flex;align-items:center;justify-content:center';document.body.appendChild(ov);
  const box=document.createElement('div');box.style.cssText='background:#241e18;border:1px solid #6a5a40;border-radius:12px;padding:10px;color:#f0e6d2;width:min(560px,94vw);max-height:84vh;overflow:auto';ov.appendChild(box);
  const A=carryArea(c0);box.innerHTML=`<div style="display:flex"><b style="flex:1;font-size:15px">🚚 ${c0.h?'格納庫':'搭載スペース'}に載せる車両を選ぶ</b><button data-c="x" style="min-width:40px;min-height:34px">✕</button></div><div class="note" style="opacity:.8;font-size:13px;margin:4px 0">広さ ${A.aL}×${A.aW}マス${c0.h?'・天井 '+carryCeil(c0,0).toFixed(1)+'m（上の階も同じ所が部屋なら、吹き抜けにして最大'+carryCeil(c0,carryStack(c0)).toFixed(1)+'m）':''}。入らない車両は載せられません。載せた車両の重さは、この車両の重さに入ります。</div><div id="cbPickL">読み込み中…</div>`;
  box.querySelector('[data-c="x"]').onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove();};
  const L_=[];for(const [k,v] of Object.entries(SAMPLEV))L_.push({g:'見本の車両',name:v.n,sm:v.sm,src:{sample:k,name:v.n}});
  for(const v of garageList())if(v.data)L_.push({g:'車庫',name:v.name,img:v.img,sm:(()=>{try{return vehSummary(JSON.parse(v.data));}catch(e){return'';}})(),src:{data:v.data,name:v.name}});
  try{const a=await shAll();const fs=a.filter(x=>x.kind==='f');for(const v of a)if(v.kind==='v'&&v.data){const f=fs.find(x=>x.id===v.folder);L_.push({g:'受け渡し'+(f?'「'+f.name+'」':''),name:v.name,img:v.img,sm:SHFROM[v.from]||'',src:{data:v.data,name:v.name}});}}catch(e){}
  const el=box.querySelector('#cbPickL');let h='',g0='';L_.forEach((x,n)=>{if(x.g!==g0){g0=x.g;h+=`<div style="margin:8px 0 3px;font-weight:700">${x.g.replace(/</g,'&lt;')}</div>`;}
    h+=`<button data-n="${n}" style="display:inline-flex;flex-direction:column;align-items:center;width:150px;margin:3px;padding:5px;border-radius:8px;border:1px solid #6a5a40;background:#3a3228;color:#f0e6d2;vertical-align:top">${x.img?`<img src="${x.img}" style="width:136px;height:85px;object-fit:cover;border-radius:5px">`:'<div style="width:136px;height:85px;display:flex;align-items:center;justify-content:center;opacity:.6;font-size:12px">絵なし</div>'}<span style="font-size:13px;margin-top:3px">${x.name.replace(/</g,'&lt;')}</span><small style="opacity:.7;font-size:12px">${(x.sm||'').replace(/</g,'&lt;')}</small></button>`;});
  el.innerHTML=(h||'車両がありません')+'<div style="margin-top:8px"><button data-c="e" style="min-height:34px;padding:0 12px">空のままにする</button></div>';
  el.querySelector('[data-c="e"]').onclick=()=>ov.remove();
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const x=L_[+b.dataset.n];ov.remove();toast('載せる車両を組み立てています…');setTimeout(()=>carryLoad(id,x.src),30);});}
// 格納庫の天井：上の階も同じ所が全部部屋なら、その階の床を抜いて吹き抜けにできる（載せる車両の高さに要る分だけ）
function carryStack(c){let n=0;for(let k=(c.k|0)+1;k<MAXLV;k++){let ok=true;for(let j=c.j0;j<=c.j1&&ok;j++)for(let i=c.i0;i<=c.i1;i++)if(surf(k,i,j)!==1||items.some(o=>(o.lv||0)===k&&tilesOf(o).some(([a,b])=>a===i&&b===j))){ok=false;break;}if(!ok)break;n++;}return n;}
function carryCeil(c,n){const k=(c.k|0)+(n==null?(c.hn||0):n);let h=9;for(let j=c.j0;j<=c.j1;j++)for(let i=c.i0;i<=c.i1;i++)h=Math.min(h,roomH(k,i,j));return lvY(k)-lvY(c.k|0)+h;}
{const _r=rebuildOcc;rebuildOcc=function(){const r=_r.apply(this,arguments);for(const c of carryList()){if(!c.h||!c.hn)continue;for(let k=(c.k|0)+1;k<=(c.k|0)+c.hn&&k<NLV;k++)for(let j=c.j0;j<=c.j1;j++)for(let i=c.i0;i<=c.i1;i++)if(inB(i,j)){HOLES.add(NID(k,i,j));OCC[k][j*L+i]=-3;}}return r;};}
// 載せる：載せる車両の中の「載せた車両」は外して入れる（入れ子にはしない）
function carrySrc(src){if(src.sample)return{sample:src.sample,name:src.name};let d=src.data;try{const o=JSON.parse(d);if(o&&o.CFG&&o.CFG.carry){delete o.CFG.carry;d=JSON.stringify(o);}}catch(e){}return{data:d,name:src.name};}
function carryLoad(id,src0){if(!carryList().some(q=>q.id===id))return;const src=carrySrc(src0);const R=cbBuildOpp(src);if(!R)return;const c=carryList().find(q=>q.id===id);if(!c){cbFreeOpp(R);return;}
  const E=R.ext||{x0:-R.hl,x1:R.hl,z0:-R.hw,z1:R.hw,top:R.H},vl=E.x1-E.x0,vw=E.z1-E.z0,A=carryArea(c);let r=0;
  if(vl<=A.aL+0.01&&vw<=A.aW+0.01)r=0;else if(vl<=A.aW+0.01&&vw<=A.aL+0.01)r=1;
  else{cbFreeOpp(R);toast(`「${src.name}」（長さ${vl.toFixed(1)}m×幅${vw.toFixed(1)}m）は、このスペース（${A.aL}×${A.aW}マス）に入りません`);return;}
  let hn=0;if(c.h){const mx=carryStack(c);while(hn<=mx&&carryCeil(c,hn)<E.top+0.05)hn++;if(hn>mx){cbFreeOpp(R);toast(`「${src.name}」は高さ${E.top.toFixed(1)}mで、格納庫の天井（いちばん高くして${carryCeil(c,mx).toFixed(1)}m）に入りません。上の階も同じ所を部屋にすると吹き抜けで高くできます。甲板・屋根の搭載スペースなら載せられます`);return;}}
  pushHist();carryFree(c.id);c.v=src;c.d={x0:E.x0,x1:E.x1,z0:E.z0,z1:E.z1,top:E.top,front:R.front,wt:Math.round((R.wt||0)*10)/10,hl:R.hl,hw:R.hw,fy:R.FY,cl:R.cl};if(r)c.r=1;else delete c.r;if(hn)c.hn=hn;else delete c.hn;
  R.frames=null;CARRYC.set(c.id,{R,key:carryKey(c)});rebuildOcc();changed(true);toast(`「${src.name}」を載せました（重さ${c.d.wt}t・輪止めと固定の鎖が付きました${hn?'。上の'+hn+'階の床を抜いて吹き抜けにしました':''}）`);}
const carryKey=c=>c.v?(c.v.sample||'')+'|'+(c.v.data?c.v.data.length+':'+c.v.data.slice(0,64)+c.v.data.slice(-64):''):'';
function carryFree(id){const q=CARRYC.get(id);if(q){try{cbFreeOpp(q.R);}catch(e){}CARRYC.delete(id);}}
// 組み立ての控え：読み込んだあと・戻したあとは、描くときに足りない物を1台ずつ組み立てる
let CARRYBUSY=false;
function carryEnsure(){if(CARRYBUSY||CB.building||CBREC)return;const L0=carryList();
  for(const [id] of [...CARRYC])if(!L0.some(c=>c.id===id&&c.v))carryFree(id);
  const c=L0.find(c=>c.v&&(!CARRYC.has(c.id)||CARRYC.get(c.id).key!==carryKey(c)));if(!c)return;
  CARRYBUSY=true;setTimeout(()=>{try{carryFree(c.id);const id=c.id,key=carryKey(c),R=cbBuildOpp(c.v);if(R){R.frames=null;CARRYC.set(id,{R,key});GLdirty=true;}else{CARRYC.set(id,{R:null,key});}}catch(e){console.error(e);}finally{CARRYBUSY=false;}},40);}
// 置き方：スペースの真ん中、車両の前を自分の車両の前にそろえる（入らないときは90°回す）
function carryPlace(c){const A=carryArea(c),d=c.d||{x0:-1,x1:1,z0:-1,z1:1},rev=(d.front||1)!==FRONT;const th=(rev?Math.PI:0)+(c.r?Math.PI/2:0);
  const mx=(d.x0+d.x1)/2,mz=(d.z0+d.z1)/2;return M4.mul(M4.tr(A.cx,A.y,A.cz),M4.mul(M4.ry(th),M4.tr(-mx,0,-mz)));}
// 載せた車両の車体（クレーンなどを除く）の、自分の車両の中での真ん中と半分の長さ・幅
function carryBody(c){const A=carryArea(c),d=c.d||{},M=carryPlace(c),p=m4pt(M,[0,0,0]);const hl=d.hl||((d.x1-d.x0)/2),hw=d.hw||((d.z1-d.z0)/2);return c.r?{x:p[0],z:p[2],hl:hw,hw:hl}:{x:p[0],z:p[2],hl,hw};}
function carryDims(c){const d=c.d||{x0:-1,x1:1,z0:-1,z1:1};const l=d.x1-d.x0,w=d.z1-d.z0;return c.r?{hl:w/2,hw:l/2}:{hl:l/2,hw:w/2};}
function carryOps(ops,M,sky){for(const op of ops){
    if(op.rot){const e=op.rot;if(!e.mesh)continue;const [px,py,pz]=e.pivot;let R=M4.mul(M4.tr(px,py,pz),M4.mul(M4.ry(op.cur||0),M4.tr(-px,-py,-pz)));if(e.mf)R=rotMat(e);else if(e.xf)R=M4.mul(e.xf,R);drawMesh(e.mesh,M4.mul(M,M4.mul(op.VM,R)));continue;}
    if(op.link){if(!op.inst||!op.link.vao)continue;gl.useProgram(PN.p);gl.uniformMatrix4fv(PN.u.uVP,false,M4.mul(VPm,M));gl.uniform3fv(PN.u.uLight,sky.light);gl.uniform3fv(PN.u.uLD,LDC);gl.uniform1f(PN.u.uFogOn,fogAmt(false));if(PN.u.uFogD)gl.uniform2fv(PN.u.uFogD,fogD());gl.uniform1f(PN.u.uAlpha,1);gl.uniform4fv(PN.u.uTint,[0,0,0,0]);
      gl.uniform3fv(PN.u.uRust,C_RUST.map(v=>v/255));gl.uniform1f(PN.u.uNight,NIGHT);gl.uniform3fv(PN.u.uGlass,GLASS.map(v=>v/255));gl.uniform3fv(PN.u.uEye,eye);gl.uniform3fv(PN.u.uFog,HAZE.map(v=>v/255));
      gl.bindBuffer(gl.ARRAY_BUFFER,op.link.ib);gl.bufferData(gl.ARRAY_BUFFER,op.inst,gl.DYNAMIC_DRAW);gl.bindVertexArray(op.link.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,op.c,op.n);useMain(sky.light,false);continue;}
    drawMesh(op.m,M4.mul(M,op.M||MODEL_ID),op.o);}}
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(CBREC||CB.building||!carryList().length)return;carryEnsure();
  const VM=vehMatrix();let on=false;for(const c of carryList()){if(!c.v)continue;const q=CARRYC.get(c.id);if(!q||!q.R||!q.R.ops)continue;if(mode==='in'&&(c.k|0)>curLv)continue;
    if(!on){setMainCommon(sky);useMain(sky.light,false);on=true;}const pg=GHOSTA;GHOSTA=1;try{carryOps(q.R.ops,M4.mul(VM,carryPlace(c)),sky);}finally{GHOSTA=pg;}}
  if(on)useMain(sky.light,false);};}
// 床の印と固定の道具（3A：載せると自動で付く）：黄色と黒の縁、四隅の固定の輪、載せたら床のレール・輪止め・鎖と締め付け金具・荷締めの帯
function carryParts(c,out){const A=carryArea(c),y=A.y,B=(a,b,cc,d,e,f,col)=>out.push(boxPart(a,b,cc,d,e,f,hx(col))),hl=A.aL/2,hw=A.aW/2,x0=A.cx-hl,x1=A.cx+hl,z0=A.cz-hw,z1=A.cz+hw;
  // 縁の縞（黄と黒）
  const st=(ax,az,bx,bz)=>{const len=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.round(len/0.5));for(let q=0;q<n;q++){const u0=q/n,u1=(q+1)/n,xa=ax+(bx-ax)*u0,xb=ax+(bx-ax)*u1,za=az+(bz-az)*u0,zb=az+(bz-az)*u1,w=0.07;
      B(Math.min(xa,xb)-(ax===bx?w:0),y,Math.min(za,zb)-(az===bz?w:0),Math.max(xa,xb)+(ax===bx?w:0),y+0.012,Math.max(za,zb)+(az===bz?w:0),q%2?'#1c1c1a':'#e0b030');}};
  st(x0+0.08,z0+0.08,x1-0.08,z0+0.08);st(x0+0.08,z1-0.08,x1-0.08,z1-0.08);st(x0+0.08,z0+0.08,x0+0.08,z1-0.08);st(x1-0.08,z0+0.08,x1-0.08,z1-0.08);
  // 固定の輪（四隅と長い辺の真ん中）
  const eyes=[[x0+0.3,z0+0.3],[x1-0.3,z0+0.3],[x0+0.3,z1-0.3],[x1-0.3,z1-0.3]];if(A.aL>=5){eyes.push([A.cx,z0+0.3],[A.cx,z1-0.3]);}
  for(const [ex,ez] of eyes){B(ex-0.12,y,ez-0.12,ex+0.12,y+0.03,ez+0.12,'#4a4a44');out.push(beamPart([ex-0.06,y+0.03,ez],[ex-0.06,y+0.11,ez],0.022,hx('#8a8a80')),beamPart([ex+0.06,y+0.03,ez],[ex+0.06,y+0.11,ez],0.022,hx('#8a8a80')),beamPart([ex-0.06,y+0.11,ez],[ex+0.06,y+0.11,ez],0.022,hx('#8a8a80')));}
  if(!c.v||!c.d)return;
  const D=carryBody(c),d=c.d,fy=Math.max(0.5,Math.min(3,(d.fy||1.4)*0.75));
  // 床のレール（長い向きに2本、溝と固定の穴）
  for(const s of[-1,1]){const z=A.cz+s*Math.min(hw-0.35,Math.max(0.6,D.hw*0.72));B(x0+0.35,y,z-0.11,x1-0.35,y+0.06,z+0.11,'#3e3e38');B(x0+0.35,y+0.06,z-0.025,x1-0.35,y+0.062,z+0.025,'#1a1a16');
    for(let x=x0+0.6;x<x1-0.5;x+=0.5)B(x-0.04,y+0.06,z-0.07,x+0.04,y+0.065,z+0.07,'#22221d');}
  // 輪止め（前後の端に左右2つずつ。くさびを段で作り、黄色い縁と取っ手）
  for(const e of[-1,1])for(const s of[-1,1]){const xc=D.x+e*(D.hl+0.05),zc=D.z+s*D.hw*0.62;if(Math.abs(xc-A.cx)>hl-0.05)continue;
    for(let q=0;q<4;q++){const l=0.5-q*0.11,y0=y+q*0.09;B(e>0?xc:xc-l,y0,zc-0.22,e>0?xc+l:xc,y0+0.09,zc+0.22,q===3?'#e0b030':'#b89a28');}
    B(e>0?xc+0.42:xc-0.47,y,zc-0.24,e>0?xc+0.47:xc-0.42,y+0.08,zc+0.24,'#2a2a24');out.push(beamPart([xc+e*0.3,y+0.3,zc-0.12],[xc+e*0.3,y+0.3,zc+0.12],0.03,hx('#1e1e1a')));}
  // 鎖（四隅の輪から車両の下まわりへ。輪の連なりと黄色い締め付け金具）
  const ch=(a,b)=>{const n=Math.max(3,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/0.14));for(let q=0;q<=n;q++){const u=q/n,p=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];if(Math.abs(u-0.5)<0.1)continue;const w=q%2?0.06:0.045;B(p[0]-w,p[1]-0.045,p[2]-w,p[0]+w,p[1]+0.045,p[2]+w,q%2?'#707068':'#5a5a52');}
    const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];B(m[0]-0.12,m[1]-0.08,m[2]-0.08,m[0]+0.12,m[1]+0.08,m[2]+0.08,'#e0b030');out.push(beamPart([m[0],m[1]+0.08,m[2]],[m[0],m[1]+0.3,m[2]],0.035,hx('#c03020')));
    B(b[0]-0.1,b[1]-0.1,b[2]-0.1,b[0]+0.1,b[1]+0.1,b[2]+0.1,'#4a4a44');};
  for(const [ex,ez] of eyes.slice(0,4)){const sx=Math.sign(ex-A.cx),sz=Math.sign(ez-A.cz);ch([ex,y+0.11,ez],[D.x+sx*D.hl*0.8,y+fy,D.z+sz*D.hw*1.0]);}
  // 荷締めの帯（長い辺の真ん中の輪から、車両の横へ）
  if(A.aL>=5)for(const s of[-1,1]){const ez=A.cz+s*(hw-0.3),a=[A.cx,y+0.11,ez],b=[D.x,y+fy*1.15,D.z+s*D.hw*1.0];out.push(beamPart(a,b,0.06,hx('#e07020')));const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];B(m[0]-0.12,m[1]-0.06,m[2]-0.05,m[0]+0.12,m[1]+0.09,m[2]+0.05,'#3a3a36');}}
{const _h=horoParts;horoParts=function(k,out){_h(k,out);for(const c of carryList())if((c.k|0)===k)try{carryParts(c,out);}catch(e){console.error(e);}};}
// 重さ：載せた車両の重さを車両の重さに入れる（1B）
{const _c=calcStats;calcStats=function(){const r=_c.apply(this,arguments);let n=0,wt=0;for(const c of carryList())if(c.v&&c.d){n++;wt+=+c.d.wt||0;}
  if(STATS){STATS.weight=(STATS.weight||0)+wt;if(STATS.cargo)STATS.cargo.carry={n,wt:Math.round(wt*10)/10,sp:carryList().length};}return r;};}
{const _r=renderSide;renderSide=function(){const r=_r.apply(this,arguments);try{if(SIDETAB==='積荷'&&carryList().length){const C=STATS.cargo&&STATS.cargo.carry;const s=document.querySelector('#side .stabs');
    if(s&&C)s.insertAdjacentHTML('afterend',`<div class="row"><span>載せた車両（搭載スペース${C.sp}）</span><b>${C.n}台・${C.wt} t</b></div>`);}}catch(e){}return r;};}
// 「積荷」タブのボタン
{const _w=EXTTABS['積荷'];EXTTABS['積荷']=function(){const h=_w.apply(this,arguments);const I=(ic,t)=>`<div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>`;
  const r=SEP('ほかの車両を載せる')+`<button class="it" data-tool="carryAdd">${I('▦')}載せる場所<small>床を囲む</small></button>`
    +`<button class="it" data-tool="carryLoad">${I('🚚')}車両を載せる<small>場所を囲む</small></button>`
    +`<button class="it" data-tool="carryEmpty">${I('⇲')}車両を降ろす<small>場所を囲む</small></button>`
    +`<button class="it" data-tool="carryDel"><div class="sw" style="background:#c44"></div>載せる場所の撤去<small>範囲</small></button>`;
  const i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+r+h.slice(i):h+r;};}
{const _p=pickTool;pickTool=function(k){const r=_p.apply(this,arguments);const P=PAINT[k];if(P&&P.carry)toast(P.v==='add'?'床をドラッグで囲むと搭載スペースができます（部屋の中を囲むと格納庫）':P.v==='load'?'車両を載せる搭載スペースをドラッグで囲みます':P.v==='empty'?'車両を降ろす搭載スペースをドラッグで囲みます':'外す搭載スペースをドラッグで囲みます');return r;};}
/* ==== 配管パイプの多種（パーツと造形の追加の8つ目 2026-12-19。作者が1B・2A・3Aを選択、「様々な角度と曲がりを用意する」） ====
   面に1つずつ付ける部品（装甲・灯り・装置と同じ仕組み。道具の名前 tAtt_pp_種類_形_太さ_長さ）。見た目だけ（重さは少し）。
   種類6：管・束ねた管・蛇腹のホース・保温材の管・角のダクト・電線の束。形10：直管・30°・45°・60°・90°・120°・U字・S字・T字・壁に入る。
   継ぎ手（つば・ボルト）・バルブ（ハンドル）・支え金具（面に留める）は自動で付く。 */
const PPK={pipe:'管',bundle:'束ねた管',hose:'蛇腹のホース',lag:'保温材の管',duct:'角のダクト',cable:'電線の束'};
const PPS={st:'直管',b30:'30°の曲がり',b45:'45°の曲がり',b60:'60°の曲がり',b90:'90°の曲がり',b120:'120°の曲がり',u:'U字',s:'S字（段違い）',t:'T字の分かれ',in:'壁に入る曲がり'};
const PPZ={s:'細い',m:'ふつう',l:'太い'},PPR={s:0.045,m:0.09,l:0.18},PPL=[0.5,1,2,4];
let PPSEL={sh:'b90',z:'m',l:1};
const ppName=(k,sh,z,l)=>'pp_'+k+'_'+sh+'_'+z+'_'+l;
const ppParse=ty=>{const m=/^pp_(pipe|bundle|hose|lag|duct|cable)(?:_(st|b30|b45|b60|b90|b120|u|s|t|in)_([sml])_([0-3]))?$/.exec(ty||'');return m?{k:m[1],sh:m[2]||'b90',z:m[3]||'m',l:m[4]!=null?+m[4]:1}:null;};
{const hid=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:false,writable:true,configurable:true});
  for(const [k,n] of Object.entries(PPK)){hid(ATTS,'pp_'+k,{name:n,band:'mid',wt:0.05});hid(EDGET,'tAtt_pp_'+k,{name:n,layer:'att',st:'pp_'+k,tabs:[],ext:1});
    for(const sh of Object.keys(PPS))for(const z of Object.keys(PPZ))for(let l=0;l<4;l++){const st=ppName(k,sh,z,l),f=(PPR[z]/0.09)**2*PPL[l]*(k==='bundle'?3:k==='lag'?1.6:1);
      hid(ATTS,st,{name:n+'（'+PPS[sh]+'・'+PPZ[z]+'・'+PPL[l]+'m）',band:'mid',wt:Math.round(0.03*f*100)/100});hid(EDGET,'tAtt_'+st,{name:ATTS[st].name,layer:'att',st,tabs:[],ext:1});}}}
// 中心の線（部品の中の座標：x＝面の横、y＝面の縦、z＝面から外）。返す物：線の一覧（点と向き）
function ppPath(sh,L,Rb,cz){const lines=[];const run=(segs,p0,h0)=>{let p=p0.slice(),h=h0.slice();const P=[p.slice()];
    for(const s of segs){if(s.L){p=[p[0]+h[0]*s.L,p[1]+h[1]*s.L,p[2]+h[2]*s.L];P.push(p.slice());}
      else{const ax=s.ax,n=Math.max(2,Math.ceil(Math.abs(s.a)/10)),da=s.a/n*Math.PI/180,ch=2*s.R*Math.sin(Math.abs(da)/2);
        for(let q=0;q<n;q++){const rot=v=>{const c=Math.cos(da/2),sn=Math.sin(da/2),d=v3.dot(ax,v),cr=v3.cross(ax,v);return[v[0]*c+cr[0]*sn+ax[0]*d*(1-c),v[1]*c+cr[1]*sn+ax[1]*d*(1-c),v[2]*c+cr[2]*sn+ax[2]*d*(1-c)];};
          h=norm(rot(h));p=[p[0]+h[0]*ch,p[1]+h[1]*ch,p[2]+h[2]*ch];h=norm(rot(h));P.push(p.slice());}}}
    lines.push(P);return P;};
  const Z=[0,0,1],X=[1,0,0],Y=[0,1,0],b=a=>[{L:L/2},{a,R:Rb,ax:Z},{L:L/2}];
  if(sh==='st')run([{L}],[0,0,cz],X);
  else if(sh[0]==='b')run(b(+sh.slice(1)),[0,0,cz],X);
  else if(sh==='u')run([{L:L/2},{a:180,R:Math.max(Rb,L*0.12),ax:Z},{L:L/2}],[0,0,cz],X);
  else if(sh==='s')run([{L:L/3},{a:45,R:Rb,ax:Z},{L:Math.max(L/4,Rb)},{a:-45,R:Rb,ax:Z},{L:L/3}],[0,0,cz],X);
  else if(sh==='t'){run([{L}],[0,0,cz],X);run([{L:L/2}],[L/2,0,cz],Y);}
  else if(sh==='in'){run([{L},{a:90,R:cz,ax:[0,-1,0]}],[0,0,cz],X);}
  // 真ん中に寄せる（面の上の広がりの中心を原点に）
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const P of lines)for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
  const cx=(x0+x1)/2,cy=(y0+y1)/2;return lines.map(P=>P.map(p=>[p[0]-cx,p[1]-cy,p[2]]));}
// 線の長さに沿って、まっすぐな所の点を返す（支え金具・バルブの場所）
function ppStraight(P){const R=[];for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],d=v3.sub(b,a),l=Math.hypot(...d);if(l>0.12&&Math.abs(d[2])<l*0.2)R.push({a,b,l,d:v3.mul(d,1/l)});}return R;}
function ppBuild(out,r){const k=r.k,R0=PPR[r.z],L=PPL[r.l],P0=p=>{out.push(p);return p;};
  const Ro=k==='lag'?R0*1.5:k==='bundle'?R0*0.62:k==='duct'?R0*1.25:k==='cable'?R0*0.9:R0,cz=Ro+0.05+R0*0.3,Rb=k==='bundle'?Math.max(Ro*4.6,0.14):Math.max(Ro*2.2,0.14);
  const lines=ppPath(r.sh,L,Rb,cz),F0=mkFrame([0,0,0],[1,0,0],[0,1,0],[0,0,1]);
  const steel='#7a7e80',dark='#2a2a28',bolt='#8a8e90',rust='#8a5a3a';
  const fr=(p,t)=>{const nz=[0,0,1];let u=v3.cross(nz,t);if(Math.hypot(...u)<0.3)u=[0,1,0];u=norm(u);const n=norm(v3.cross(t,u));return mkFrame(p,t,u,n);};
  // 曲がりのつなぎ目がすき間にならないよう、前後の向きの差だけ少し伸ばした筒
  const tube=(P,rad,col,nn,opt)=>{for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],d=norm(v3.sub(b,a));let ea=0,eb=0;
      if(i>0){const d0=norm(v3.sub(a,P[i-1]));ea=rad*Math.tan(Math.acos(Math.max(-1,Math.min(1,v3.dot(d0,d))))/2)+0.002;}
      if(i+2<P.length){const d1=norm(v3.sub(P[i+2],b));eb=rad*Math.tan(Math.acos(Math.max(-1,Math.min(1,v3.dot(d,d1))))/2)+0.002;}
      const A=v3.sub(a,v3.mul(d,ea)),B=v3.add(b,v3.mul(d,eb));P0(F0.cyl(A[0],A[1],A[2],B[0],B[1],B[2],rad,nn||14,col,opt));}};
  // 線に沿って一定の間隔の点と向き
  const along=(P,step,cb,skip)=>{let acc=skip==null?step/2:skip;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],d=v3.sub(b,a),l=Math.hypot(...d);if(l<1e-6)continue;const t=v3.mul(d,1/l);
      let s=0;while(acc<=l-s){s+=acc;cb([a[0]+t[0]*s,a[1]+t[1]*s,a[2]+t[2]*s],t);acc=step;}acc-=l-s;}};
  const flange=(p,t,rad,col)=>{const f=fr(p,t),w=Math.max(0.018,rad*0.25);P0(f.cyl(-w/2,0,0,w/2,0,0,rad*1.55,16,col||steel));const nb=rad>0.12?8:6;
    for(let q=0;q<nb;q++){const a=q/nb*Math.PI*2,y=Math.cos(a)*rad*1.3,z=Math.sin(a)*rad*1.3;P0(f.cyl(-w/2-0.01,y,z,w/2+0.01,y,z,Math.max(0.008,rad*0.09),6,bolt));}};
  // 支え金具：面の板・2本の脚・上の帯（管を抱える）
  const bracket=(p,t,half,top)=>{const fq=fr([p[0],p[1],0],[t[0],t[1],0]),w=Math.max(0.03,half*0.25),hh=half+0.03;if(Math.abs(t[2])>0.3)return;
    P0(fq.box(-w*1.4,w*1.4,-hh-0.04,hh+0.04,0,0.018,'#4a4c48'));for(const s of[-1,1]){P0(fq.box(-w/2,w/2,s*hh-0.012,s*hh+0.012,0.018,top,'#5a5c58'));
      P0(fq.cyl(-w/2-0.005,s*(hh+0.025),0.018,w/2+0.005,s*(hh+0.025),0.018,0.011,6,bolt));}
    P0(fq.box(-w/2,w/2,-hh-0.012,hh+0.012,top,top+0.016,'#5a5c58'));};
  const valve=(p,t,rad)=>{const f=fr(p,t),b=rad*1.18;P0(f.cyl(-b*1.5,0,0,b*1.5,0,0,rad*1.28,14,'#3a4a5a'));for(const s of[-1,1])P0(f.cyl(s*b*1.5-0.012,0,0,s*b*1.5+0.012,0,0,rad*1.5,14,'#2e3a46'));P0(f.box(-b*0.7,b*0.7,-b*0.7,b*0.7,0,b*1.2,'#3a4a5a'));
    const sz=b*1.2+rad*1.1;P0(f.cyl(0,0,b,0,0,sz,Math.max(0.012,rad*0.18),8,steel));P0(f.box(-b*0.6,b*0.6,-b*0.6,b*0.6,b,b+rad*0.4,'#3a4a5a'));
    const wr=Math.max(0.05,rad*1.05),m=14;for(let q=0;q<m;q++){const a0=q/m*Math.PI*2,a1=(q+1)/m*Math.PI*2;P0(f.cyl(Math.cos(a0)*wr,Math.sin(a0)*wr,sz,Math.cos(a1)*wr,Math.sin(a1)*wr,sz,Math.max(0.01,rad*0.16),6,'#b03020'));}
    for(let q=0;q<3;q++){const a=q/3*Math.PI*2;P0(f.cyl(0,0,sz,Math.cos(a)*wr,Math.sin(a)*wr,sz,Math.max(0.008,rad*0.1),6,'#b03020'));}};
  const ends=P=>[[P[0],norm(v3.sub(P[0],P[1]))],[P[P.length-1],norm(v3.sub(P[P.length-1],P[P.length-2]))]];
  const onStraight=(P,step,cb)=>{for(const S of ppStraight(P)){if(S.l<0.3)continue;const n=Math.max(1,Math.round(S.l/step));for(let q=0;q<n;q++){const u=(q+0.5)/n;cb([S.a[0]+(S.b[0]-S.a[0])*u,S.a[1]+(S.b[1]-S.a[1])*u,S.a[2]+(S.b[2]-S.a[2])*u],S.d);}}};
  const brk=(P,half)=>onStraight(P,0.9,(p,t)=>bracket(p,t,half,cz+half));
  const isIn=r.sh==='in';
  // 壁に入る所の飾り板（面に付く丸い座金）
  const wallSeat=(P,rad)=>{if(!isIn)return;const e=P[P.length-1];P0(F0.cyl(e[0],e[1],0,e[0],e[1],0.03,rad*1.9,18,'#5a5c58'));for(let q=0;q<6;q++){const a=q/6*Math.PI*2;P0(F0.cyl(e[0]+Math.cos(a)*rad*1.55,e[1]+Math.sin(a)*rad*1.55,0.03,e[0]+Math.cos(a)*rad*1.55,e[1]+Math.sin(a)*rad*1.55,0.042,0.012,6,bolt));}};
  if(k==='pipe'||k==='lag'){const col=k==='pipe'?'#8a5a3a':'#c8cac4';
    for(const P of lines){tube(P,Ro,col,k==='lag'?16:14);
      if(k==='lag'){along(P,0.4,(p,t)=>{const f=fr(p,t);P0(f.cyl(-0.014,0,0,0.014,0,0,Ro*1.05,16,'#6e7270'));});
        for(const [e,t] of ends(P)){if(isIn&&e===P[P.length-1])continue;const f=fr(e,t);P0(f.cyl(0,0,0,0.06,0,0,R0,12,'#8a5a3a'));flange(f.p(0.07,0,0),t,R0,steel);}}
      else for(const [e,t] of ends(P)){if(isIn&&e===P[P.length-1])continue;flange(e,t,R0);}
      // 曲がりの前後の継ぎ手（向きが変わる所）
      if(k==='pipe')for(let i=1;i+1<P.length;i++){const d0=norm(v3.sub(P[i],P[i-1])),d1=norm(v3.sub(P[i+1],P[i]));const st0=Math.hypot(...v3.sub(P[i],P[i-1]))>0.12,st1=Math.hypot(...v3.sub(P[i+1],P[i]))>0.12;if(st0!==st1&&v3.dot(d0,d1)>0.97)flange(P[i],st0?d0:d1,R0);}
      wallSeat(P,Ro);brk(P,Ro);}
    // バルブ：いちばん長いまっすぐな所の真ん中（管・保温材の管、太さに合わせて）
    const S=ppStraight(lines[0]).sort((a,b)=>b.l-a.l)[0];if(S&&S.l>=0.45){const m=v3.mul(v3.add(S.a,S.b),0.5);valve(m,S.d,R0);}
    if(r.sh==='t'){const p=lines[1][0];const f=fr(p,[1,0,0]);P0(f.box(-Ro*1.3,Ro*1.3,-Ro*1.3,Ro*1.3,-Ro*1.3,Ro*1.3,k==='pipe'?'#7a4a2a':'#b8bab4'));}}
  else if(k==='hose'){for(const P of lines){tube(P,Ro*0.86,'#262624',12);along(P,Math.max(0.035,Ro*0.45),(p,t)=>{const f=fr(p,t);P0(f.cyl(-Ro*0.12,0,0,Ro*0.12,0,0,Ro,12,'#34342f'));},0.02);
      for(const [e,t] of ends(P)){if(isIn&&e===P[P.length-1])continue;const f=fr(e,t);P0(f.cyl(-0.002,0,0,Ro*0.9,0,0,Ro*1.15,6,'#9a8a50'));P0(f.cyl(Ro*0.9,0,0,Ro*1.3,0,0,Ro*1.25,6,'#b8a060'));
        P0(f.cyl(-Ro*0.6,0,0,-0.002,0,0,Ro*1.08,12,steel));}wallSeat(P,Ro);brk(P,Ro);}
    if(r.sh==='t'){const p=lines[1][0];const f=fr(p,[1,0,0]);P0(f.box(-Ro*1.3,Ro*1.3,-Ro*1.2,Ro*1.2,-Ro*1.2,Ro*1.2,'#9a8a50'));}}
  else if(k==='bundle'){const cols=['#b89a30','#2f5f8f','#8a8e90'],off=Ro*2.3;
    for(const P of lines){const prp=[];let last=[0,1,0];for(let i=0;i<P.length;i++){const t=norm(v3.sub(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)]));let u=v3.cross([0,0,1],t);u=Math.hypot(...u)<0.3?last:norm(u);prp.push(u);last=u;}
      for(let q=-1;q<=1;q++){const Q=P.map((p,i)=>v3.add(p,v3.mul(prp[i],q*off)));tube(Q,Ro,cols[q+1],12);for(const [e,t] of ends(Q)){if(isIn&&e===Q[Q.length-1])continue;flange(e,t,Ro,steel);}if(isIn)wallSeat(Q,Ro);}
      onStraight(P,0.9,(p,t)=>{if(Math.abs(t[2])>0.3)return;const fq=fr([p[0],p[1],0],[t[0],t[1],0]),hh=off+Ro+0.03,w=0.04;P0(fq.box(-w*1.4,w*1.4,-hh-0.04,hh+0.04,0,0.018,'#4a4c48'));
        for(const s of[-1,1])P0(fq.box(-w/2,w/2,s*hh-0.012,s*hh+0.012,0.018,cz+Ro,'#5a5c58'));P0(fq.box(-w/2,w/2,-hh,hh,cz+Ro,cz+Ro+0.016,'#5a5c58'));
        for(let q=-1;q<=1;q++)P0(fq.box(-w/2-0.004,w/2+0.004,q*off-0.006,q*off+0.006,cz+Ro-0.004,cz+Ro+0.02,dark));});
      // 色の帯（流れる物の印）
      along(P,0.9,(p,t)=>{for(let q=-1;q<=1;q++){const f=fr(p,t);P0(f.cyl(-0.03,q*off,0,0.03,q*off,0,Ro*1.05,12,['#e0c040','#4a8ac0','#c03020'][q+1]));}},0.45);}}
  else if(k==='duct'){const w=Ro,col='#9aa0a0';
    for(const P of lines){for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],d=v3.sub(b,a),l=Math.hypot(...d);if(l<1e-6)continue;const t=v3.mul(d,1/l),f=fr(v3.mul(v3.add(a,b),0.5),t),ex=Math.min(w*0.35,0.04);
        P0(f.box(-l/2-ex,l/2+ex,-w,w,-w,w,col));}
      along(P,0.6,(p,t)=>{const f=fr(p,t);P0(f.box(-0.015,0.015,-w*1.12,w*1.12,-w*1.12,w*1.12,'#7a8080'));});
      for(const [e,t] of ends(P)){if(isIn&&e===P[P.length-1])continue;const f=fr(e,t);P0(f.box(-0.01,0.03,-w*1.25,w*1.25,-w*1.25,w*1.25,'#6a7070'));
        for(const [y,z] of[[-1,-1],[-1,1],[1,-1],[1,1]])P0(f.box(0.03,0.04,y*w*1.12-0.01,y*w*1.12+0.01,z*w*1.12-0.01,z*w*1.12+0.01,bolt));
        // 口の格子（外へ開いた端）
        for(let q=-2;q<=2;q++)P0(f.box(0.0,0.02,q*w*0.4-0.006,q*w*0.4+0.006,-w,w,'#3a3e3e'));}
      if(isIn){const e=P[P.length-1];P0(F0.box(e[0]-w*1.5,e[0]+w*1.5,e[1]-w*1.5,e[1]+w*1.5,0,0.03,'#5a5c58'));}
      onStraight(P,0.9,(p,t)=>{if(Math.abs(t[2])>0.3)return;const fq=fr([p[0],p[1],0],[t[0],t[1],0]);P0(fq.box(-0.02,0.02,-w-0.02,w+0.02,0,cz-w,'#5a5c58'));P0(fq.box(-0.05,0.05,-w-0.06,w+0.06,0,0.018,'#4a4c48'));});}}
  else if(k==='cable'){const cr=Ro*0.36,cols=['#1e1e1c','#2a2a28','#a02820','#c8a020','#3a3a36'],O=[[0,0],[1,0],[-1,0],[0.5,0.86],[-0.5,0.86]];
    for(const P of lines){const prp=[];let last=[0,1,0];for(let i=0;i<P.length;i++){const t=norm(v3.sub(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)]));let u=v3.cross([0,0,1],t);u=Math.hypot(...u)<0.3?last:norm(u);prp.push(u);last=u;}
      O.forEach(([a,b],q)=>{const Q=P.map((p,i)=>{const t=norm(v3.sub(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)])),n=norm(v3.cross(t,prp[i]));return v3.add(v3.add(p,v3.mul(prp[i],a*cr*2.05)),v3.mul(n,(b-0.4)*cr*2.05));});tube(Q,cr,cols[q],8);});
      along(P,0.3,(p,t)=>{const f=fr(p,t);P0(f.cyl(-0.012,0,0,0.012,0,0,cr*3.2,10,'#141412'));});
      // 両はしの電線箱（面に付く箱とふた・つなぎ口）
      for(const [e,t] of ends(P)){if(isIn&&e===P[P.length-1])continue;const b=Math.max(0.1,cr*5),ex=e[0]+t[0]*b*0.8,ey=e[1]+t[1]*b*0.8;
        P0(F0.box(ex-b,ex+b,ey-b,ey+b*0.9,0,cz+cr*2.5,'#6a6c60'));P0(F0.box(ex-b*0.85,ex+b*0.85,ey-b*0.85,ey+b*0.75,cz+cr*2.5,cz+cr*2.5+0.012,'#7a7c70'));
        P0(F0.box(ex-b*0.3,ex+b*0.3,ey-b*0.2,ey+b*0.2,cz+cr*2.5+0.012,cz+cr*2.5+0.018,'#d8b030'));for(const [x,y] of[[-1,-1],[1,-1],[-1,0.85],[1,0.85]])P0(F0.cyl(ex+x*b*0.85,ey+y*b*0.9,cz+cr*2.5,ex+x*b*0.85,ey+y*b*0.9,cz+cr*2.5+0.02,0.01,6,bolt));}
      if(isIn){const e=P[P.length-1];P0(F0.cyl(e[0],e[1],0,e[0],e[1],0.04,cr*4,14,'#3a3a36'));}
      onStraight(P,0.6,(p,t)=>{if(Math.abs(t[2])>0.3)return;const fq=fr([p[0],p[1],0],[t[0],t[1],0]);P0(fq.box(-0.03,0.03,-cr*3,cr*3,0,0.015,'#4a4c48'));P0(fq.box(-0.012,0.012,-cr*0.6,cr*0.6,0.015,cz-cr*2,'#5a5c58'));});}}
}
{const _a=attBuild;attBuild=function(out,ty,S,H,lc){const r=ppParse(ty);if(!r)return _a.apply(this,arguments);const n0=out.length;ppBuild(out,r);
  // 部品の中の座標 → S の座標（S は面の座標）
  if(S&&(S.o[0]||S.o[1]||S.o[2]||S.t[0]!==1||S.u[1]!==1||S.n[2]!==1)){const tmp=out.splice(n0);for(const p of tmp){xfPart(p,S.o,S.t,S.u,S.n,0);out.push(p);}}};}
// 道具：今の形・太さ・長さの名前に切り替える
const ppTool=k=>{const r=ppParse((EDGET[k]||{}).st);return r?'tAtt_'+ppName(r.k,PPSEL.sh,PPSEL.z,PPSEL.l):k;};
const ppRow=()=>SEP('配管')+Object.keys(PPK).map(k=>edgeBtn('tAtt_pp_'+k).replace(/<small>[^<]*<\/small>/,'<small>面に付ける</small>')).join('');
const ppAdj=()=>SEP('配管の形')+Object.entries(PPS).map(([s,n])=>`<button class="it${PPSEL.sh===s?' on':''}" data-ppsh="${s}">${n}</button>`).join('')
  +SEP('配管の太さ')+Object.entries(PPZ).map(([z,n])=>`<button class="it${PPSEL.z===z?' on':''}" data-ppz="${z}">${n}<small>直径${Math.round(PPR[z]*200)/100}m</small></button>`).join('')
  +SEP('配管の長さ')+PPL.map((l,q)=>`<button class="it${PPSEL.l===q?' on':''}" data-ppl="${q}">${l}m</button>`).join('');
{const _w=EXTTABS['壁の装甲'];EXTTABS['壁の装甲']=function(){const h=_w.apply(this,arguments);const i=h.lastIndexOf('<div style="padding:4px 10px');const add=ppRow()+ppAdj();return i>0?h.slice(0,i)+add+h.slice(i):h+add;};}
{const _p=pickTool;pickTool=function(k){const r=_p.apply(this,arguments);const t2=ppTool(k);if(t2!==k)tool=t2;return r;};}
{const _u=updPal;updPal=function(){_u();const r=ppParse((EDGET[tool]||{}).st);if(r)document.querySelectorAll('#pal [data-tool="tAtt_pp_'+r.k+'"]').forEach(b=>b.classList.add('on'));};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);const set=(f,msg)=>e=>{e.stopPropagation();f(e.currentTarget.dataset);if(ppParse((EDGET[tool]||{}).st))tool=ppTool(tool);buildPalette();toast(msg());};
  document.querySelectorAll('[data-ppsh]').forEach(b=>b.onclick=set(d=>PPSEL.sh=d.ppsh,()=>'配管の形を「'+PPS[PPSEL.sh]+'」にしました'));
  document.querySelectorAll('[data-ppz]').forEach(b=>b.onclick=set(d=>PPSEL.z=d.ppz,()=>'配管の太さを「'+PPZ[PPSEL.z]+'」にしました'));
  document.querySelectorAll('[data-ppl]').forEach(b=>b.onclick=set(d=>PPSEL.l=+d.ppl,()=>'配管の長さを'+PPL[PPSEL.l]+'mにしました'));updPal();};}
// 付けた配管を「見る」で選んだときの小窓：形・太さ・長さ（左右対称の相手も一緒）と「↺ 最初に」
{const _h=bsFineHtml;bsFineHtml=function(s,isW){let h=_h.apply(this,arguments);const r=s&&ppParse((EDGET[s.e]||{}).st);if(!r)return h;
  if(!s.pp0)s.pp0=s.e;const R=a=>`<button class="it" data-ppset="r:${a}"><div style="font-size:15px;line-height:18px;margin-bottom:1px">↺</div>最初に</button>`;
  return `<div class="ahd">配管：${PPK[r.k]}</div>`+SV('形',PPS[r.sh])+Object.entries(PPS).map(([x,n])=>`<button class="it${r.sh===x?' on':''}" data-ppset="sh:${x}">${n}</button>`).join('')+R('sh')
    +SV('太さ',PPZ[r.z])+Object.entries(PPZ).map(([x,n])=>`<button class="it${r.z===x?' on':''}" data-ppset="z:${x}">${n}</button>`).join('')+R('z')
    +SV('長さ',PPL[r.l]+'m')+PPL.map((l,q)=>`<button class="it${r.l===q?' on':''}" data-ppset="l:${q}">${l}m</button>`).join('')+R('l')+h;};}
{const _b=bsFineBind;bsFineBind=function(ab,getQ){_b.apply(this,arguments);ab.querySelectorAll('[data-ppset]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.ppset,q=getQ();if(q==null)return;
  const [a,x]=v.split(':');bsFineEdit(q,s=>{const r=ppParse((EDGET[s.e]||{}).st);if(!r)return;if(a==='r'){const r0=ppParse((EDGET[s.pp0||s.e]||{}).st)||r;r[x]=r0[x];}else r[a]=a==='l'?+x:x;s.e='tAtt_'+ppName(r.k,r.sh,r.z,r.l);},a==='r'?'最初に戻しました':'配管を変えました');});};}
{const _v=vehUiReset;vehUiReset=function(){PPSEL={sh:'b90',z:'m',l:1};return _v.apply(this,arguments);};}
/* ==== 二足のウォーキングマシーン（パーツと造形の追加の9つ目 2026-12-19。作者の絵6枚を元に）====
   脚の形に二足の4種類を足す。脚は前後の面で曲がり（今までの脚は横へ開く）、2本を交互に踏み出して歩く */
Object.assign(LEGT,{
  bip_k:{n:'二足・重装の前ひざ',sm:'箱の太もも・広い爪の足',ang:[-62,-56,28],len:[2.2,2.4,.55],w:[1.3,1.05,.85],col:'#b49a66',foot:'claw',bip:'k',fh:.5},
  bip_d:{n:'二足・逆関節',sm:'丸い太もも・油圧のすね',ang:[-128,76,-40],len:[1.9,2.7,.8],w:[1.3,.95,.75],col:'#b8a06a',foot:'claw',bip:'d',fh:.45},
  bip_l:{n:'二足・長い脚',sm:'すねにミサイルの箱',ang:[-80,-22,12],len:[2.9,3.2,.5],w:[1.15,1.0,.8],col:'#b0a070',foot:'pad',bip:'l',fh:.4},
  bip_t:{n:'二足・履帯の足',sm:'足先が履帯',ang:[-58,-52,20],len:[2.1,1.6,.45],w:[1.7,1.35,1.3],col:'#b39a64',foot:'track',bip:'t',fh:2.0}});
const bipT=()=>{if(!legMode())return null;const T=LEGT[legCfg().t];return T&&T.bip?T:null;};
const bipWalk=()=>{const T=bipT();return!!T&&T.foot!=='track'&&!T.quad;};
// 二足の形を選んで置き場所が標準なら2本。ほかの形でも「2本」を選べる
{const _lc=legCfg;legCfg=function(){const r=_lc(),g=CFG.legs||{},T=LEGT[r.t];if(T&&T.bip)Object.defineProperty(r,'n',{value:2,enumerable:false,writable:true,configurable:true});else if(g.n===2)r.n=2;return r;};}
{const _lg=legGeom;legGeom=function(){const G=_lg(),T=G.T;if(T&&T.bip&&G.c.toe==='std'){const nf=T.fh*G.f*(G.toeS||1);G.hip+=nf-G.fh;G.fh=nf;}if(T&&T.bip)bipPose(G);return G;};}
/* 二足の脚の角度（作者の指示 2026-12-19「全て足して」）：脚の向き（P の a。外へが正）・付け根の傾き（P の t。太ももを前へが正）・
   ひざの曲がり（CFG.legs.kb 度。深く曲げるのが正）・足を開く幅（CFG.legs.sw 脚の長さの%）。車体の高さは足先が地面に着くよう自動で変わる */
const BIPSP={k:.3,d:.16,l:.12,t:0};
const bipKbLim=T=>{const b=Math.abs(T.ang[1]);return[Math.ceil((8-b)/5)*5,Math.floor((115-b)/5)*5];};
const bipKb=()=>{const T=bipT(),[a,b]=bipKbLim(T);return clamp(+(CFG.legs||{}).kb||0,a,b);};
const bipSw=()=>{const T=bipT(),v=(CFG.legs||{}).sw;return v==null?Math.round(BIPSP[T.bip]*100):clamp(+v||0,0,60);};
/* もう1つの関節（作者の指示 2026-12-19「関節を増やす」「二足すべてに関節を増やしてイラストを再現する」）：LEGT の mid＝{l:真ん中の節の長さ,b:2つ目の関節の曲がり}。
   太ももは前へ、真ん中の節は後ろへ、すねは前へ折れる。2つ目の関節の曲がりは CFG.legs.hb（度。深く曲げるのが正） */
const bipHbLim=T=>[Math.ceil((8-T.mid.b)/5)*5,Math.floor((130-T.mid.b)/5)*5];
const bipHb=()=>{const T=bipT();if(!T||!T.mid)return 0;const [a,b]=bipHbLim(T);return clamp(+(CFG.legs||{}).hb||0,a,b);};
// 太ももを x 軸に置いたときの、ひざ・2つ目の関節・足首（b＝ひざの曲がり、h＝2つ目の曲がり。ラジアン）
const bipChain=(l0,lm,l1,b,h)=>{const x=l0+lm*Math.cos(b),y=lm*Math.sin(b);return[[l0,0],[x,y],[x+l1*Math.cos(b+h),y+l1*Math.sin(b+h)]];};
function bipPoseMid(G){const T=G.T,D=Math.PI/180,[l0,l1,l2]=G.len,lm=G.lm=T.mid.l*G.f*LEGLEN[G.c.L[1]],a0=T.ang[0]*D,b0=T.ang[1]*D,h0=T.mid.b*D;
  const kl=bipKbLim(T),hl=bipHbLim(T),b1=b0-clamp(+(CFG.legs||{}).kb||0,kl[0],kl[1])*D,h1=h0+clamp(+(CFG.legs||{}).hb||0,hl[0],hl[1])*D;
  const dir=(b,h)=>{const p=bipChain(l0,lm,l1,b,h)[2];return Math.atan2(p[1],p[0]);},n0=a0+dir(b0,h0)-dir(b1,h1),nm=n0+b1,n1=nm+h1,a2=a0+b0+h0+T.ang[2]*D,aB=a0+b0+T.ang[2]*D;
  const tm=G.pts.length?G.pts.reduce((r,q)=>r+(q.t||0),0)/G.pts.length*D:0;
  G.bang=[n0,n1,a2,nm];G.bend=[b1,h1];const V0=-(l0*Math.sin(a0)+l1*Math.sin(a0+b0)+l2*Math.sin(aB))+l2*Math.sin(a2),X=l0*Math.cos(n0+tm)+lm*Math.cos(nm)+l1*Math.cos(n1);let V=-(l0*Math.sin(n0+tm)+lm*Math.sin(nm)+l1*Math.sin(n1));
  const R=.985*(l0+lm+l1),sp=(G.c.sw==null?BIPSP[T.bip]:clamp(+G.c.sw||0,0,60)/100)*(l0+lm+l1);G.spr=Math.min(sp,Math.sqrt(Math.max(0,R*R-X*X-(.3*R)**2)));
  V=Math.min(V,Math.sqrt(Math.max(0,R*R-X*X-G.spr*G.spr)));G.hip+=V-V0;G.footY-=V-V0;G.offMax=Math.max(0,Math.sqrt(Math.max(0,R*R-X*X-G.spr*G.spr))-V);G.reach=X+l2*Math.cos(a2);}
function bipPose(G){if(G.T.mid)return bipPoseMid(G);G.lm=0;const T=G.T,D=Math.PI/180,[l0,l1,l2]=G.len,a0=T.ang[0]*D,b0=T.ang[1]*D,a2=a0+b0+T.ang[2]*D;
  // ひざ：付け根から足首への向きは変えずに、曲がりだけを変える
  const kl=bipKbLim(T),kb=clamp(+(CFG.legs||{}).kb||0,kl[0],kl[1]),sg=Math.sign(b0),b1=b0+sg*kb*D;
  const dir=b=>Math.atan2(l1*Math.sin(b),l0+l1*Math.cos(b)),n0=a0+dir(b0)-dir(b1),n1=n0+b1;
  const tm=G.pts.length?G.pts.reduce((r,q)=>r+(q.t||0),0)/G.pts.length*D:0;
  G.bang=[n0,n1,a2];const V0=-(l0*Math.sin(a0)+l1*Math.sin(a0+b0)),X=l0*Math.cos(n0+tm)+l1*Math.cos(n1);let V=-(l0*Math.sin(n0+tm)+l1*Math.sin(n1));
  // 足を開いた分だけ腰が下がる（足が届くように）
  const R=.995*(l0+l1),sp=(G.c.sw==null?BIPSP[T.bip]:clamp(+G.c.sw||0,0,60)/100)*(l0+l1);G.spr=Math.min(sp,Math.sqrt(Math.max(0,R*R-X*X-(.3*R)**2)));
  V=Math.min(V,Math.sqrt(Math.max(0,R*R-X*X-G.spr*G.spr)));
  G.hip+=V-V0;G.footY-=V-V0;G.offMax=Math.max(0,Math.sqrt(Math.max(0,(.995*(l0+l1))**2-X*X-G.spr*G.spr))-V);// 脚が届く高さまで
  G.reach=X+l2*Math.cos(a2);}
// 足回りのほかの設定を変えても、つま先の大きさ・足した関節の角度・ひざの曲がり・足を開く幅が消えないようにする
{const _lc=legCfg;legCfg=function(){const r=_lc(),g=CFG.legs||{};for(const k of['ts','mj','kb','sw','hb'])if(g[k]!=null)r[k]=g[k];return r;};}
// 歩くときの上下（両足が着いたときに少し沈む）
{const _o=legOffUpdate;legOffUpdate=function(){let r=_o();if(bipT()){const mx=legGeom().offMax;if(r>mx)r=LEGST.off=mx;}if(!bipWalk()){LEGST.dip=0;return r;}const G=legGeom(),a=LEGST.amp||0;
  LEGST.dip=a*0.035*(G.len[0]+G.len[1]+G.lm)*(0.5-0.5*Math.cos(4*Math.PI*(LEGST.ph||0)));return r-LEGST.dip;};}
// 胴体の左右の揺れ（踏んでいる足の側へ傾く）。地面の真ん中を軸に回す
function bipSway(){if(typeof CBREC!=='undefined'&&CBREC||!bipWalk())return null;const a=LEGST.amp||0;if(a<.02)return null;
  const r=a*2.6*Math.PI/180*Math.sin(2*Math.PI*(LEGST.ph||0)),py=-(VT.bob||0);
  return{S:M4.mul(M4.tr(0,py,0),M4.mul(M4.rx(r),M4.tr(0,-py,0))),Si:M4.mul(M4.tr(0,py,0),M4.mul(M4.rx(-r),M4.tr(0,-py,0)))};}
{const _vm=vehMatrix;vehMatrix=function(){const M=_vm();const w=bipSway();return w?M4.mul(M,w.S):M;};}
// 倒れやすさ：二足は脚より倒れやすく、坂にも少し弱い（数字は仮）
MOB.biped={n:'二足',slope:40,tip:34,flat:0.9,rough:0.2};MOB.bipedT={n:'履帯の足の二足',slope:34,tip:36,flat:1.0,rough:0.3};
{const _k=mobKind;mobKind=function(){const T=bipT();return T?(T.foot==='track'?'bipedT':'biped'):_k();};}
{const _s=mobStepCap;mobStepCap=function(){return bipT()?legReachY()*0.8+0.2:_s();};}
/* ---- 形 ---- */
const BIPC={gray:'#7b8796',steel:'#c3cbd4',dark:'#33353a',red:'#a8382a',blue:'#4a7ab0'};
// 箱にしない装甲の殻（作者の指示 2026-12-19「全ての装甲パーツを単純な箱型にしないようにする」）：
// 面取りの角・外へ折れて張り出す外の面・前後の端は細って斜めに落ちる・真ん中が少しふくらむ
function bipShell(x0,x1,cy,cz,ty,tz,col,o){o=o||{};const c=o.c??.3,out=o.out??.12,e=Math.min((x1-x0)*.22,o.e??Math.max(ty,tz)*.45);
  const sec=(x,k)=>({x,p:[[-ty,-tz*(1-c)],[-ty*(1-c),-tz],[ty*(1-c),-tz],[ty,-tz*(1-c)],[ty,tz*(1-c)*.75],[ty*(1-c)*.8,tz],[ty*.05,tz*(1+out)],[-ty*(1-c)*.8,tz],[-ty,tz*(1-c)*.75]].map(([y,z])=>[cy+y*k,cz+z*k])});
  const ka=o.ka??.74,kb=o.kb??.8;return wmLoft([sec(x0,ka),sec(x0+e,1),sec((x0+x1)/2,1.035),sec(x1-e,1),sec(x1,kb)],col);}
function bipSeg(P,st,len,w,col,lv,i){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o));
  const bolts=(x0,x1,ys,z,n)=>{for(let j=0;j<n;j++){const x=x0+(x1-x0)*j/Math.max(1,n-1);for(const y of ys)B(x-w*.035,y-w*.035,z,x+w*.035,y+w*.035,z+w*.045,LGC.bolt);}};
  const mark=(x,y,z)=>{B(x,y,z,x+w*.06,y+w*.2,z+w*.006,'#2a2824');B(x+w*.1,y+w*.08,z,x+w*.16,y+w*.12,z+w*.006,'#2a2824');B(x+w*.2,y,z,x+w*.26,y+w*.2,z+w*.006,'#2a2824');};
  if(st==='box'||st==='pod'){const k=i===0?1.55:1.3,ty=w*.6*k,tz=w*.6*k,x0=i===0?-w*.85:len*.04,x1=i===0?len*.8:len*.95,n=lv>=3?3:2,L=(x1-x0)/n;
    B(0,-w*.3,-w*.3,len,w*.3,w*.3,BIPC.gray);
    for(let j=0;j<n;j++)P.push(bipShell(x0+L*j+(j?w*.05:0),x0+L*(j+1),0,0,ty,tz,shadeHex(col,.93+.06*(j%2)),{ka:j?.86:.72,kb:j<n-1?.9:.78}));
    // 重ね板：上の前に斜めにかぶさる眉の板と、外の面に浮かせた増加装甲
    P.push(bipShell(x0+w*.05,x0+(x1-x0)*.55,ty*.82,tz*.1,ty*.3,tz*.95,shadeHex(col,1.1),{c:.45,out:.08,ka:.6,kb:.85}));
    P.push(bipShell(x0+(x1-x0)*.18,x1-(x1-x0)*.12,-ty*.15,tz*.92,ty*.55,tz*.22,shadeHex(col,1.04),{c:.4,out:.3,ka:.7,kb:.7}));
    if(i===0)for(const sz of[-1,1])P.push(lgCyl('x',0,ty*.55,sz*tz*1.05,w*.1,x0+w*.3,x0+w*.7,8,BIPC.gray));
    bolts(x0+(x1-x0)*.22,x1-(x1-x0)*.16,[-ty*.62,ty*.32],tz*1.16,3+Math.min(lv,3));bolts(x0+w*.2,x1-w*.2,[-tz*.6,tz*.6].map(v=>v),0,0);
    for(const z of[-tz*.4,tz*.35])for(let j=0;j<3+Math.min(lv,3);j++){const x=x0+(x1-x0)*(.62+.3*j/(2+Math.min(lv,3)));B(x-w*.035,ty-w*.01,z-w*.035,x+w*.035,ty+w*.04,z+w*.035,LGC.bolt);}
    mark(x0+(x1-x0)*.3,-ty*.55,tz*1.13);
    P.push(lgCyl('x',0,-ty*.35,-tz-w*.1,w*.075,x0+w*.25,x1-w*.15,8,BIPC.steel));P.push(lgCyl('x',0,ty*.3,-tz-w*.1,w*.05,x0+w*.25,x1-w*.3,8,'#2a2a28'));
    if(i===0){B(x0+w*.15,ty+w*.07,-w*.2,x0+w*.22,ty+w*.25,-w*.14,BIPC.steel);B(x0+w*.15,ty+w*.07,w*.14,x0+w*.22,ty+w*.25,w*.2,BIPC.steel);B(x0+w*.15,ty+w*.2,-w*.2,x0+w*.22,ty+w*.25,w*.2,BIPC.steel);}// 取っ手
    if(lv>=2)P.push(bipShell(x1-(x1-x0)*.1,x1-(x1-x0)*.05,0,0,ty*1.01,tz*1.01,LGC.yel,{ka:1,kb:1,e:.001}));
    if(lv>=3)B(x0+(x1-x0)*.12,ty*.55,tz*.95,x0+(x1-x0)*.18,ty*.7,tz*1.04,LGC.lamp,{glow:1});
    if(st==='pod'){const px0=len*.28,px1=len*.86,py0=-ty*.72,py1=ty*.6,zz=tz*1.12;// すねの外のミサイルの箱（絵 IMG_1349）
      P.push(bipShell(px0,px1,(py0+py1)/2,zz+w*.1,(py1-py0)/2,w*.12,shadeHex(col,.88),{c:.35,out:.05,ka:.85,kb:.85}));B(px0+w*.04,py0,zz+w*.2,px1-w*.04,py1,zz+w*.22,shadeHex(col,1.05));
      const R=5,C=2,cx=(px1-px0)/R,cy=(py1-py0)/C,r=Math.min(cx,cy)*.34;
      for(let a=0;a<R;a++)for(let b=0;b<C;b++){const x=px0+cx*(a+.5),y=py0+cy*(b+.5);P.push(lgCyl('z',x,y,0,r*1.2,zz+w*.2,zz+w*.27,10,'#2e3032'));P.push(lgCyl('z',x,y,0,r*.8,zz+w*.2,zz+w*.285,10,'#c8862a'));}
      for(const x of[len*.4,len*.7])P.push(lgCyl('y',x,ty+w*.07,0,w*.2,0,w*.06,14,BIPC.gray));}// 前の丸いハッチ
    return;}
  if(st==='round'){const x0=-w*.85,x1=len*.8,r=w*1.0;// 丸い太ももの装甲（絵 IMG_1341・1339）
    B(0,-w*.3,-w*.3,len,w*.3,w*.3,BIPC.gray);
    P.push(lgCyl('x',0,0,0,r,x0,x1,16,col));P.push(lgCyl('x',0,0,0,r*.9,x0-w*.08,x0,16,shadeHex(col,.8)));P.push(lgCyl('x',0,0,0,r*.86,x1,x1+w*.1,16,shadeHex(col,.82)));
    for(const x of[x0+(x1-x0)*.33,x0+(x1-x0)*.66])P.push(lgCyl('x',0,0,0,r*1.04,x-w*.04,x+w*.04,16,shadeHex(col,.78)));
    P.push(bipShell(x0+w*.15,x1-w*.15,0,r*.9,r*.62,r*.12,shadeHex(col,1.08),{c:.4,out:.35,ka:.7,kb:.75}));P.push(bipShell(x0+w*.1,x1-w*.1,r*.95,0,r*.11,r*.36,shadeHex(col,1.12),{c:.45,out:.2,ka:.65,kb:.75}));
    bolts(x0+w*.25,x1-w*.25,[-r*.48,r*.48],r*1.0,3+Math.min(lv,4));mark(x0+(x1-x0)*.4,-r*.2,r*1.0);
    for(const y of[-r*.3,r*.3])P.push(lgCyl('z',x1-w*.3,y,0,w*.09,r*.98,r*1.1,8,'#e8e4d8'));// 前のレンズ・灯り
    P.push(lgCyl('x',0,-r*.4,-r-w*.06,w*.08,x0+w*.2,x1,8,BIPC.steel));
    if(lv>=3)B(x1-w*.06,-r*.7,r*.8,x1+w*.02,r*.7,r*1.02,LGC.yel);return;}
  if(st==='hyd'){// 油圧のすね：灰色の骨組みと銀のピストン、上の前に装甲（絵 IMG_1341）
    B(0,-w*.42,-w*.34,len,-w*.2,w*.34,BIPC.gray);B(len*.06,w*.1,-w*.3,len*.96,w*.24,w*.3,shadeHex(BIPC.gray,.9));
    for(const z of[-w*.2,w*.2]){P.push(lgCyl('x',0,-w*.02,z,w*.13,len*.08,len*.62,10,'#5a5e64'));P.push(lgCyl('x',0,-w*.02,z,w*.08,len*.6,len*.95,10,BIPC.steel));}
    for(let j=0;j<3;j++){const x=len*(.2+.3*j);B(x-w*.06,-w*.44,-w*.38,x+w*.06,w*.26,w*.38,'#4a4e54');}
    P.push(bipShell(len*.02,len*.52,w*.38,0,w*.18,w*.48,col,{c:.4,out:.18}));P.push(bipShell(len*.06,len*.4,w*.56,0,w*.06,w*.34,shadeHex(col,1.1),{c:.5,ka:.6,kb:.7}));P.push(bipShell(len*.04,len*.44,w*.12,w*.46,w*.32,w*.07,shadeHex(col,.95),{c:.4,out:.4}));
    bolts(len*.08,len*.44,[w*.3],w*.5,3+Math.min(lv,3));
    B(len*.55,-w*.1,w*.36,len*.64,w*.1,w*.42,BIPC.red);if(lv>=2)P.push(lgCyl('z',len*.72,0,0,w*.13,w*.34,w*.4,12,'#c89a2a'));
    P.push(beamPart([len*.1,-w*.3,-w*.38],[len*.9,-w*.1,-w*.38],w*.05,'#1c1c1a'));return;}
  // 足首：短い灰色の塊と前の覆い
  B(-w*.1,-w*.6,-w*.6,len,w*.6,w*.6,BIPC.gray);P.push(bipShell(-w*.15,len*.78,w*.55,0,w*.2,w*.72,col,{c:.45,out:.15,ka:.7,kb:.6}));P.push(bipShell(-w*.12,len*.7,-w*.1,w*.66,w*.6,w*.08,shadeHex(col,.95),{c:.4,out:.4}));bolts(len*.1,len*.6,[w*.45],w*.72,3);
  for(const z of[-w*.62,w*.62])P.push(lgCyl('z',len*.5,-w*.2,0,w*.32,z>0?w*.6:-w*.74,z>0?w*.74:-w*.6,12,'#5a6470'));
  P.push(lgCyl('x',0,-w*.45,-w*.66,w*.09,-w*.1,len*.9,8,BIPC.steel));
  P.push(lgCyl('x',0,-w*.3,w*.44,w*.07,len*.05,len*.9,8,BIPC.steel));}
function bipHouse(P,o,w,col,lv){const B=(x0,y0,z0,x1,y1,z1,c,op)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,op)),x0=-o-.15,x1=-w*.35;
  P.push(bipShell(x0,x1,-w*.02,0,w*.8,w*.95,shadeHex(col,.9),{c:.32,out:.1,ka:1,kb:.82}));P.push(bipShell(x0,x1-w*.05,w*.8,0,w*.07,w*.75,shadeHex(col,1.1),{c:.5,ka:1,kb:.8}));B(x0,-w*.9,-w*.8,x1,-w*.8,w*.8,BIPC.gray);
  for(const z of[-w*.95,w*.95]){const zz=z>0?z:z-w*.05;B(x0+.1,-w*.6,zz,x1-.05,w*.6,zz+w*.05,shadeHex(col,z>0?1.04:.86));
    for(let i=0;i<3+Math.min(lv,3);i++){const x=x0+.15+(x1-x0-.3)*i/(2+Math.min(lv,3));for(const y of[-w*.5,w*.5])B(x-w*.035,y-w*.035,z>0?z+w*.05:z-w*.09,x+w*.035,y+w*.035,z>0?z+w*.09:z-w*.05,LGC.bolt);}}
  B(x1-w*.1,-w*.7,-w*.97,x1,w*.7,w*.97,LGC.yel);
  P.push(lgCyl('z',(x0+x1)/2,-w*.95,0,w*.08,-w*.7,w*.7,8,BIPC.steel));}
function bipJoint(P,r,w,lv){P.push(lgCyl('z',0,0,0,r,-w*.5,w*.5,18,BIPC.gray));
  for(const z of[-1,1]){P.push(lgCyl('z',0,0,0,r*1.12,z>0?w*.5:-w*.62,z>0?w*.62:-w*.5,18,'#5a6470'));P.push(lgCyl('z',0,0,0,r*.45,z>0?w*.62:-w*.74,z>0?w*.74:-w*.62,10,BIPC.steel));
    const nb=8+lv;for(let i=0;i<nb;i++){const a=i/nb*Math.PI*2,x=Math.cos(a)*r*.85,y=Math.sin(a)*r*.85,q=r*.07;P.push(boxPart(x-q,y-q,z>0?w*.62:-w*.66,x+q,y+q,z>0?w*.66:-w*.62,LGC.bolt));}}
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;P.push(lgCyl('z',Math.cos(a)*r*.98,Math.sin(a)*r*.98,0,r*.14,-w*.45,w*.45,8,'#4a525c'));}
  P.push(boxPart(-r*.3,r*.85,-w*.3,r*.3,r*1.15,w*.3,'#5a6470'));P.push(boxPart(-r*.12,-r*1.1,w*.2,r*.12,-r*.85,w*.5,LGC.org));}
function bipHip(P,w,col,lv){P.push(lgCyl('z',0,0,0,w*.58,-w*.7,w*.7,18,BIPC.gray));P.push(lgCyl('z',0,0,0,w*.64,w*.7,w*.84,18,shadeHex(col,.9)));P.push(lgCyl('z',0,0,0,w*.3,w*.84,w*.96,12,'#5a5e64'));
  const nb=10+lv*2;for(let i=0;i<nb;i++){const a=i/nb*Math.PI*2,x=Math.cos(a)*w*.5,y=Math.sin(a)*w*.5,q=w*.04;P.push(boxPart(x-q,y-q,w*.84,x+q,y+q,w*.88,LGC.bolt));}
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;P.push(boxPart(Math.cos(a)*w*.6-w*.05,Math.sin(a)*w*.6-w*.05,-w*.6,Math.cos(a)*w*.6+w*.05,Math.sin(a)*w*.6+w*.05,w*.6,'#5a5e64'));}}
// 広い爪の足（絵 IMG_1352・1341・1344）：前に3本、横に2本、後ろに蹴爪
function bipClaw(P,q0,fh,col,lv,b){let q=q0;const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o));
  B(-q*.45,-fh*.6,-q*.48,q*.45,0,q*.48,BIPC.gray);B(-q*.52,-fh*.4,-q*.56,q*.52,-fh*.08,q*.56,col);B(-q*.4,-fh*.08,-q*.44,q*.4,0,q*.44,shadeHex(col,.85));
  B(-q*.85,-fh,-q*.78,q*.75,-fh*.68,q*.78,BIPC.dark);B(-q*.8,-fh*.68,-q*.72,q*.7,-fh*.58,q*.72,shadeHex(BIPC.gray,.85));
  const L=b==='d'?q*1.9:q*1.6;q=q*1.25;
  const toe=(z,ang,Ln)=>{const c=Math.cos(ang),s=Math.sin(ang),p=(x,zz)=>[q*.55+x*c,0,z+x*s+zz];
    const a0=p(0,0),a1=p(Ln*.55,0),a2=p(Ln,0);
    P.push(lgCyl('z',a0[0],-fh*.62,a0[2],q*.17,-q*.15,q*.15,10,BIPC.gray));
    P.push(beamPart([a0[0],-fh*.72,a0[2]],[a1[0],-fh*.72,a1[2]],q*.3,BIPC.gray));
    P.push(beamPart([a0[0]+c*q*.05,-fh*.5,a0[2]+s*q*.05],[a1[0],-fh*.55,a1[2]],q*.24,col));
    P.push(lgCyl('z',a1[0],-fh*.68,a1[2],q*.12,-q*.13,q*.13,8,'#5a5e64'));
    P.push(beamPart([a1[0],-fh*.75,a1[2]],[a2[0],-fh*.92,a2[2]],q*.22,'#2c2e30'));
    P.push(beamPart([a2[0]-c*q*.08,-fh*.9,a2[2]-s*q*.08],[a2[0]+c*q*.14,-fh*1.0,a2[2]+s*q*.14],q*.12,'#1c1d1f'));};
  toe(-q*.5,-.12,L);toe(0,0,L*1.08);toe(q*.5,.12,L);toe(-q*.7,-.95,L*.7);toe(q*.7,.95,L*.7);
  P.push(beamPart([-q*.5,-fh*.7,0],[-q*1.25,-fh*.95,0],q*.26,BIPC.gray));P.push(beamPart([-q*1.2,-fh*.92,0],[-q*1.45,-fh*1.0,0],q*.14,'#1c1d1f'));
  P.push(lgCyl('x',0,-fh*.3,q*.56,q*.06,-q*.4,q*.4,8,BIPC.steel));
  if(lv>=3){B(-q*.5,-fh*.4,q*.56,-q*.4,-fh*.1,q*.6,LGC.yel);B(q*.4,-fh*.4,q*.56,q*.5,-fh*.1,q*.6,LGC.yel);}}
// 丸い接地板（絵 IMG_1349）
function bipPad(P,q,fh,col,lv){P.push(boxPart(-q*.42,-fh*.55,-q*.42,q*.42,0,q*.42,BIPC.gray));
  P.push(lgCyl('y',0,0,0,q*.95,-fh,-fh*.82,20,BIPC.dark));P.push(lgCyl('y',0,0,0,q*.88,-fh*.82,-fh*.62,20,BIPC.gray));P.push(lgCyl('y',0,0,0,q*.62,-fh*.62,-fh*.3,16,col));P.push(lgCyl('y',0,0,0,q*.66,-fh*.36,-fh*.3,16,shadeHex(col,.8)));
  const nb=8+lv;for(let i=0;i<nb;i++){const a=i/nb*Math.PI*2;P.push(boxPart(Math.cos(a)*q*.78-q*.04,-fh*.64,Math.sin(a)*q*.78-q*.04,Math.cos(a)*q*.78+q*.04,-fh*.58,Math.sin(a)*q*.78+q*.04,LGC.bolt));}
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.5;P.push(beamPart([Math.cos(a)*q*.3,-fh*.1,Math.sin(a)*q*.3],[Math.cos(a)*q*.7,-fh*.6,Math.sin(a)*q*.7],q*.09,BIPC.steel));}}
// 履帯の足（絵 IMG_1340）。履板は動かして別に描く
function bipTrkDim(q,fh){const a=q*1.7,rr=fh*.48,cy=-fh*.5;return{a,rr,cy,Pm:4*a+2*Math.PI*rr};}
function bipTrackBody(P,q,fh,col,lv){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o)),{a,rr,cy}=bipTrkDim(q,fh);
  B(-a,cy-rr*.8,-q*.48,a,cy+rr*.8,q*.48,'#26282a');
  for(let i=0;i<4;i++){const x=-a*.7+a*1.4*i/3;P.push(lgCyl('z',x,cy-rr*.42,0,rr*.42,-q*.5,q*.5,12,BIPC.gray));P.push(lgCyl('z',x,cy-rr*.42,0,rr*.16,-q*.56,q*.56,8,'#4a4e54'));}
  for(const x of[-a,a]){P.push(lgCyl('z',x,cy,0,rr*.82,-q*.46,q*.46,14,BIPC.gray));P.push(lgCyl('z',x,cy,0,rr*.3,-q*.56,q*.56,10,LGC.org));}
  for(const s of[1,-1]){const z0=s>0?q*.52:-q*.66,z1=s>0?q*.66:-q*.52;B(-a*1.08,cy-rr*.05,z0,a*1.08,cy+rr*1.08,z1,col);B(-a*1.02,cy+rr*1.08,z0+(s>0?0:q*.02),a*1.02,cy+rr*1.16,z1-(s>0?q*.02:0),shadeHex(col,1.1));
    for(let i=0;i<4+lv;i++){const x=-a*.95+a*1.9*i/(3+lv);B(x-q*.035,cy+rr*.2,s>0?z1:z0-q*.04,x+q*.035,cy+rr*.27,s>0?z1+q*.04:z0,LGC.bolt);}
    if(s>0){B(-a*.3,cy+rr*.45,z1,-a*.1,cy+rr*.75,z1+q*.006,'#2a2824');B(a*.05,cy+rr*.45,z1,a*.2,cy+rr*.75,z1+q*.006,'#2a2824');}}
  // 上と外を覆う大きな装甲（絵 IMG_1340）
  B(-a*1.18,cy+rr*.75,-q*.78,a*1.1,cy+rr*1.45,q*.78,col);B(-a*1.12,cy+rr*1.45,-q*.7,a*1.02,cy+rr*1.55,q*.7,shadeHex(col,1.1));
  B(-a*1.3,cy-rr*.1,-q*.72,-a*1.1,cy+rr*1.25,q*.72,shadeHex(col,.9));B(a*1.02,cy+rr*.1,-q*.72,a*1.18,cy+rr*1.3,q*.72,shadeHex(col,.92));
  B(-a*1.05,cy-rr*.35,q*.68,a*.98,cy+rr*.8,q*.84,shadeHex(col,1.02));
  for(let i=0;i<5+lv;i++){const x=-a+a*1.95*i/(4+lv);for(const y of[cy+rr*.95,cy+rr*1.3])B(x-q*.04,y-q*.04,q*.78,x+q*.04,y+q*.04,q*.83,LGC.bolt);}
  for(let i=0;i<3;i++)B(-a*.8+a*.7*i,cy-rr*.15,q*.84,-a*.55+a*.7*i,cy+rr*.25,q*.86,'#3a3c3e');
  if(lv>=2)B(-a*1.1,cy+rr*1.45,q*.6,a*1.0,cy+rr*1.5,q*.7,LGC.yel);
  B(-q*.42,cy+rr*.9,-q*.42,q*.42,0,q*.42,BIPC.gray);B(-q*.5,cy+rr*1.1,-q*.5,q*.5,-fh*.0+-fh*.05,q*.5,shadeHex(col,.9));
  for(const z of[-q*.3,q*.3])P.push(beamPart([-q*.3,0,z],[-a*.6,cy+rr*1.1,z],q*.1,BIPC.steel));
  if(lv>=3)B(a*1.0,cy+rr*.5,-q*.2,a*1.08,cy+rr*.8,q*.2,LGC.lamp,{glow:1});}
function bipPlate(P,q,fh){const {rr}=bipTrkDim(q,fh),pl=rr*.5,th=rr*.12;P.push(boxPart(-pl/2,0,-q*.56,pl/2,th,q*.56,'#2c2e30'));P.push(boxPart(-pl*.14,th,-q*.56,pl*.14,th*1.9,q*.56,'#3c3e40'));
  for(const z of[-q*.3,q*.3])P.push(boxPart(-pl*.45,-th*.6,z-q*.05,pl*.45,0,z+q*.05,'#4a4c4e'));}
let BIPM=null;
// 履帯の足：足首の箱
function bipTrkAnkle(P,q,col,lv){const B=(x0,y0,z0,x1,y1,z1,c)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c));B(-q*.45,-q*.35,-q*.38,q*.45,q*.1,q*.38,BIPC.gray);B(-q*.5,q*.1,-q*.44,q*.5,q*.3,q*.44,col);
  P.push(lgCyl('z',0,-q*.1,0,q*.28,-q*.5,q*.5,12,'#5a6470'));}
// 転輪（半径1。描くときに大きさを合わせる）
function bipTWheel(P,hw,lv){P.push(lgCyl('z',0,0,0,1,-hw*.85,hw*.85,20,'#3a3e44'));P.push(lgCyl('z',0,0,0,.82,-hw*.9,hw*.9,18,BIPC.gray));P.push(lgCyl('z',0,0,0,.3,-hw*1.0,hw*1.0,10,LGC.org));
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;P.push(boxPart(Math.cos(a)*.55-.06,Math.sin(a)*.55-.06,hw*.9,Math.cos(a)*.55+.06,Math.sin(a)*.55+.06,hw*.95,LGC.bolt));}}
// すねの外の履帯の覆い（すねに沿う）
function bipTSide(P,len,w1,q,col,lv){const B=(x0,y0,z0,x1,y1,z1,c)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c)),z0=q*.66,z1=q*.8;
  P.push(bipShell(len*.05,len*.92,0,(z0+z1)/2,w1*1.05,(z1-z0)/2,col,{c:.35,out:.6,ka:.75,kb:.75}));
  for(let i=0;i<5+lv;i++){const x=len*.1+len*.78*i/(4+lv);for(const y of[-w1*.85,w1*.85])B(x-q*.04,y-q*.04,z1+q*.05,x+q*.04,y+q*.04,z1+q*.09,LGC.bolt);}
  B(len*.3,-w1*.3,z1+q*.05,len*.6,w1*.3,z1+q*.06,'#2a2824');if(lv>=2)B(len*.88,-w1*.95,z1,len*.92,w1*.95,z1+q*.08,LGC.yel);}
// 円をつないだ履帯の通り道（外側の接線と弧）。C=[[x,y,r],...] は通り道の順
function bipLoop(C){const n=C.length,cx=C.reduce((a,c)=>a+c[0],0)/n,cy=C.reduce((a,c)=>a+c[1],0)/n,seg=[];
  const nrm=[];for(let i=0;i<n;i++){const A=C[i],B=C[(i+1)%n],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,ct=clamp((A[2]-B[2])/L,-1,1),st=Math.sqrt(1-ct*ct);
    let best=null;for(const sg of[1,-1]){const nx=ux*ct-uy*st*sg,ny=uy*ct+ux*st*sg,mx=(A[0]+B[0])/2+nx-cx,my=(A[1]+B[1])/2+ny-cy;const v=mx*nx+my*ny;if(!best||v>best.v)best={nx,ny,v};}
    nrm.push(best);}
  for(let i=0;i<n;i++){const A=C[i],B=C[(i+1)%n],N=nrm[i];seg.push({t:'l',p0:[A[0]+N.nx*A[2],A[1]+N.ny*A[2]],p1:[B[0]+N.nx*B[2],B[1]+N.ny*B[2]]});
    const N2=nrm[(i+1)%n],a0=Math.atan2(N.ny,N.nx);let a1=Math.atan2(N2.ny,N2.nx),dir=0;
    // 弧はふくらむ向き（外側）に回る：線の進む向きで決める
    const lx=seg[seg.length-1].p1[0]-seg[seg.length-1].p0[0],ly=seg[seg.length-1].p1[1]-seg[seg.length-1].p0[1];dir=(N.nx*ly-N.ny*lx)>0?1:-1;
    let da=a1-a0;while(dir>0&&da<0)da+=Math.PI*2;while(dir<0&&da>0)da-=Math.PI*2;seg.push({t:'a',c:B,a0,da});}
  let tot=0;for(const g of seg){g.L=g.t==='l'?Math.hypot(g.p1[0]-g.p0[0],g.p1[1]-g.p0[1]):Math.abs(g.da)*g.c[2];g.s0=tot;tot+=g.L;}
  return{seg,tot,at(t){t=((t%tot)+tot)%tot;for(const g of seg){if(t<=g.s0+g.L){const k=(t-g.s0)/(g.L||1);if(g.t==='l'){const x=g.p0[0]+(g.p1[0]-g.p0[0])*k,y=g.p0[1]+(g.p1[1]-g.p0[1])*k,tx=g.p1[0]-g.p0[0],ty=g.p1[1]-g.p0[1];return[x,y,Math.atan2(ty,tx)];}
        const a=g.a0+g.da*k;return[g.c[0]+g.c[2]*Math.cos(a),g.c[1]+g.c[2]*Math.sin(a),a+(g.da>0?Math.PI/2:-Math.PI/2)];}}return[0,0,0];}};}
function bipMeshes(G){const c=G.c,T=G.T,f=G.f,key=JSON.stringify([c.t,c.sz,c.L,f,T.col]);if(BIPM&&BIPM.key===key)return BIPM;
  if(BIPM)for(const k in BIPM)if(BIPM[k]&&BIPM[k].tri)freeMesh(BIPM[k]);
  const M={key},mk=fn=>{const P=[];fn(P);return fillMesh(mkMesh(),P,{});},{len,w}=G,lv=c.sz,col=T.col,b=T.bip,fh=T.fh*f;
  M.hip=mk(P=>bipHip(P,w[0],col,lv));M.house=mk(P=>bipHouse(P,G.out+G.rl,w[0],col,lv));
  M.s0=mk(P=>bipSeg(P,b==='d'?'round':'box',len[0],w[0],col,lv,0));
  M.s1=mk(P=>bipSeg(P,b==='d'?'hyd':b==='l'?'pod':'box',len[1],w[1],shadeHex(col,.97),lv,1));
  M.s2=mk(P=>bipSeg(P,'ankle',len[2],w[2],shadeHex(col,.94),lv,2));
  M.j1=mk(P=>bipJoint(P,w[0]*.55,w[0]*1.25,lv));M.j2=mk(P=>bipJoint(P,w[1]*.5,w[1]*1.2,lv));
  M.foot=mk(P=>T.foot==='track'?bipTrkAnkle(P,w[2],col,lv):T.foot==='pad'?bipPad(P,w[2],fh,col,lv):bipClaw(P,w[2],fh,col,lv,b));
  if(T.foot==='track'){M.plate=mk(P=>bipPlate(P,w[2],fh));M.twh=mk(P=>bipTWheel(P,w[2]*.62,lv));M.tside=mk(P=>bipTSide(P,len[1],w[1],w[2],col,lv));M.ubox=mk(P=>{P.push(bipShell(0,1,0,0,.5,.5,col,{c:.35,out:.15,e:.06,ka:.7,kb:.7}));});M.ubox2=mk(P=>{P.push(bipShell(0,1,0,0,.5,.5,shadeHex(col,.82),{c:.3,out:.1,e:.05,ka:.85,kb:.85}));});M.uyel=mk(P=>{P.push(boxPart(0,-.5,-.5,1,.5,.5,LGC.yel));});M.ubolt=mk(P=>{P.push(boxPart(-.5,-.5,-.5,.5,.5,.5,LGC.bolt));});}
  BIPM=M;return M;}
/* ---- 歩く・描く ---- */
const v3s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v3a=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],v3d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],v3n=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},v3c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// p0 から p1 へ向く節の行列：x＝節の向き、y＝前、z＝外（左は鏡写し）
function bipFrame(p0,x,sF){const F=[FRONT,0,0];let y=v3s(F,x.map(v=>v*v3d(F,x)));if(Math.hypot(...y)<1e-3)y=[0,1,0];y=v3n(y);const z=v3c(x,y).map(v=>v*sF);
  return new Float32Array([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p0[0],p0[1],p0[2],1]);}
function drawBiped(VM){const G=legGeom(),BM=bipMeshes(G),M=buildLegMeshes(),{T,len,w,f}=G,c=G.c,D=Math.PI/180,F=FRONT;
  const sw0=bipSway(),VM0=sw0?M4.mul(VM,sw0.Si):VM;
  const now=ANIMT,dt=Math.min(.1,LEGST.t?now-LEGST.t:0);LEGST.t=now;
  const dTr=LEGST.tr==null?0:travel-LEGST.tr;LEGST.tr=travel;
  const hh=DRIVE.on?VEH.h:0,dH=LEGST.h==null?0:Math.atan2(Math.sin(hh-LEGST.h),Math.cos(hh-LEGST.h));LEGST.h=hh;
  const mv=Math.hypot(Math.abs(dTr)+Math.abs(dH)*W*.4,lwGait(dTr,dH,dt)),kf=LEGST.kf==null?1:LEGST.kf,kl=LEGST.kl||0;if(Math.abs(dTr)>1e-5)LEGST.dir=Math.sign(dTr)*FRONT;
  const trk=T.foot==='track',lm=G.lm||0,S=(lm?0.24:0.3)*(len[0]+len[1]+lm),duty=.6;LEGST.ph+=trk?0:mv/(2*S/duty);LEGST.tsp=(LEGST.tsp||0)+dTr*FRONT;
  LEGST.amp+=((mv/Math.max(dt,1e-3)>.05?1:0)-LEGST.amp)*Math.min(1,dt*5);const amp=trk?0:LEGST.amp;
  const [a0,a1,a2]=G.bang,kd=T.ang[1]<0?1:-1,ts=G.toeS||1,VMS=VM0;
  const ex=len[2]*Math.cos(a2),ey=len[2]*Math.sin(a2);
  const y=G.under?legClear()-G.drop:legClear()+.5*f,ry=lwRange();
  for(const q of G.pts){const s=q.s,pp=q.p||{},po={paint:pv(pp.pc)},ao={paint:pv(pp.ac)},sF=s*F,kz=n=>lzK(q,n),ts=lzTs(G,q),dts=lzDts(G,q);LQ=q;LQ2=0;
    const dm=s<0?(m,X,o)=>drawMesh(m,M4.mul(X,M4.mz()),o):drawMesh;
    const zb=q.z+s*(G.ro+(G.under?0:G.out)),base=M4.mul(VM,M4.mul(M4.tr(q.x,y+G.rh,zb),M4.ry(-s*Math.PI/2)));
    dm(M.mount,base,po);dm(BM.house,base,po);if(G.ro>0.01||Math.abs(G.rh)>0.01)legStrut(VM,G,M,q.x,y,q,s,po);
    if(G.rl>0.01)drawMesh(M.neck,M4.mul(base,lgSx(G.rl)),po);
    const A0x=len[0]*Math.cos(a0+(q.t||0)*D)+len[1]*Math.cos(a1)+(lm?lm*Math.cos(G.bang[3]):0);
    // 脚の向き：付け根の縦の軸で脚全体を回す（つま先が外へ向くのが正）。踏み出しは車両の前後のまま
    const ps=s*F*(q.a||0)*D,cp=Math.cos(ps),sp=Math.sin(ps),Hl=[q.x,y+G.rh,zb+s*G.rl];let H=sw0?lgPt(sw0.S,Hl):Hl;
    const VM0=ps?M4.mul(VMS,M4.mul(M4.tr(Hl[0],0,Hl[2]),M4.mul(M4.ry(-ps),M4.tr(-Hl[0],0,-Hl[2])))):VMS;
    if(ps&&sw0){const hx0=H[0]-Hl[0],hz0=H[2]-Hl[2];H=[Hl[0]+hx0*cp+hz0*sp,H[1],Hl[2]-hx0*sp+hz0*cp];}
    // 交互に踏み出す：踏んでいる間は足が後ろへ、上げている間は前へ戻す
    const u=((LEGST.ph+((q.r+(s>0?0:1))%2)*.5)%1+1)%1;let dx,lift;
    if(u<duty){dx=S*(1-2*u/duty);lift=0;}else{const k=(u-duty)/(1-duty);dx=S*(-1+2*k*k*(3-2*k));lift=Math.sin(Math.PI*k)*(lm?0.16:0.22)*(len[0]+len[1]+lm);}
    const dz=dx*amp*kl*.7;dx*=amp*LEGST.dir*F*kf;lift*=amp; // dz＝横歩きで足を出す量
    const fx=Hl[0]+F*(A0x+ex)+dx*cp+dz*sp,fz=Hl[2]+s*G.spr-dx*sp+dz*cp;
    let gd=0;if(GGF){const lx=fx-Hl[0],lz=fz-Hl[2];gd=clamp(GGF(Hl[0]+lx*cp-lz*sp,Hl[2]+lx*sp+lz*cp),-ry.dnD,ry.upD);LEGST.gd=LEGST.gd||{};const kk='b'+q.x+','+q.z;gd=LEGST.gd[kk]=(LEGST.gd[kk]==null?gd:LEGST.gd[kk]+(gd-LEGST.gd[kk])*(timeScale?Math.min(1,dt*35):0));}
    const fy=gd-(VT.bob||0)+G.fh+(G.sink||0)+dts+lift,Ft=[fx,fy,fz],At=[fx-F*ex,fy-ey,fz];
    // 2つの節で付け根から足首へ届かせる（ひざは前、逆関節は後ろ）
    let d=v3s(At,H),Dd=Math.hypot(...d);const u3=v3n(d),Dm=lm?0:clamp(Dd,Math.abs(len[0]-len[1])*1.02+.01,(len[0]+len[1])*.999);
    const aa=(len[0]*len[0]-len[1]*len[1]+Dm*Dm)/(2*Dm),hk=Math.sqrt(Math.max(0,len[0]*len[0]-aa*aa));
    let pv3=v3s([F*kd,0,0],u3.map(v=>v*u3[0]*F*kd));if(Math.hypot(...pv3)<1e-3)pv3=[F*kd,0,0];pv3=v3n(pv3);
    let K,N,A;
    if(lm){// 関節が2つ：両方の曲がりを同じ割合で変えて、足首までの遠さに合わせる
      const [b,h]=G.bend,far=k=>Math.hypot(...bipChain(len[0],lm,len[1],b*k,h*k)[2]);let lo=0,hi=2.6/Math.max(Math.abs(b),h);for(let i=0;i<18;i++){const m=(lo+hi)/2;if(far(m)>Dd)lo=m;else hi=m;}
      const C=bipChain(len[0],lm,len[1],b*lo,h*lo),e=Math.atan2(C[2][1],C[2][0]),ce=Math.cos(e),se=Math.sin(e),at=p=>v3a(v3a(H,u3,p[0]*ce+p[1]*se),pv3,p[1]*ce-p[0]*se);K=at(C[0]);N=at(C[1]);A=at(C[2]);}
    else{K=v3a(v3a(H,u3,aa),pv3,hk);A=v3a(H,u3,Dm);N=K;}
    const FT=[A[0]+F*ex,A[1]+ey,A[2]];
    const x0=v3n(v3s(K,H)),x1=v3n(v3s(A,N)),x2=v3n(v3s(FT,A)),M0=bipFrame(H,x0,sF),M1=bipFrame(N,x1,sF),M2=bipFrame(A,x2,sF);
    const W0=M4.mul(VM0,M0),W1=M4.mul(VM0,M1),W2=M4.mul(VM0,M2);
    drawMesh(BM.hip,W0,po);drawMesh(c.S[0]!=='armor'?M.s0:BM.s0,W0,po);drawMesh(BM.j1,W1,po);drawMesh(c.S[1]!=='armor'?M.s1:BM.s1,W1,po);drawMesh(BM.j2,W2,po);drawMesh(c.S[2]!=='armor'?M.s2:BM.s2,W2,po);
    const Wm=lm?M4.mul(VM0,bipFrame(K,v3n(v3s(N,K)),sF)):null;if(lm){drawMesh(BM.jk,Wm,po);drawMesh(BM.sm,Wm,po);}
    {const k0=laSeg(pp,0),k1=laSeg(pp,1),k2=laSeg(pp,2),k3=lm?laSeg(pp,3):null;if(k0)drawMesh(laFit(c.S[0]!=='armor'?M.s0:BM.s0,k0,0,len[0],w[0]),W0,ao);if(k3)drawMesh(laFit(BM.sm,k3,3,lm,w[1]),Wm,ao);if(k1)drawMesh(laFit(c.S[1]!=='armor'?M.s1:BM.s1,k1,1,len[1],w[1]),W1,ao);if(k2)drawMesh(laFit(c.S[2]!=='armor'?M.s2:BM.s2,k2,2,len[2],w[2]),W2,ao);}
    // 足：水平に前を向ける
    const MF=new Float32Array([F,0,0,0,0,1,0,0,0,0,s,0,FT[0],FT[1],FT[2],1]);let Wf=M4.mul(VM0,MF);if(ts!==1){const Sc=M4.id();Sc[0]=Sc[5]=Sc[10]=ts;Wf=M4.mul(Wf,Sc);}
    drawMesh(c.toe!=='std'?M.foot:BM.foot,Wf,po);
    if(trk&&c.toe==='std'&&BM.plate){// 履帯はひざ→すね→足首の後ろ→地面の先へ折れて回る（作者の指示 2026-12-19）
      // 足を開いたときは、履帯ごとひざの方へ斜めに倒す
      const VMT=(()=>{const g0=fy-G.fh,k=(K[2]-FT[2])/Math.max(.1,K[1]-g0);if(Math.abs(k)<1e-4)return VM0;const Z=M4.id();Z[6]=k;Z[14]=-k*g0;return M4.mul(VM0,Z);})();const q=w[2]*ts,gy=fy-G.fh*ts/(G.toeS||1),rK=w[1]*.95,r2=q*.62,La=q*1.9,zt=FT[2];
      const Cs=[[K[0],K[1],rK],[A[0]-F*r2*.6,gy+r2,r2],[A[0]+F*La*.45,gy+r2*.8,r2*.8],[A[0]+F*La,gy+r2,r2]];
      // 通り道の順：ひざ→後ろ下→前下（前へ向かう）。F が負のときも同じ順で外側を選ぶ
      const LP=bipLoop([Cs[0],Cs[1],Cs[3]]),N=Math.max(16,Math.round(LP.tot/(q*.34))),off=(-(LEGST.tsp||0)/ts)*(F>0?1:-1);
      for(let i=0;i<N;i++){const [px,py,ta]=LP.at(i*LP.tot/N+off);const Sp=M4.id();Sp[0]=Sp[5]=Sp[10]=ts;drawMesh(BM.plate,M4.mul(VMT,M4.mul(M4.tr(px,py,zt),M4.mul(M4.rz(ta+(F>0?Math.PI:0)),Sp))),po);}
      const spin=(LEGST.tsp||0)/ts;for(const C3 of Cs){const Sw=M4.id();Sw[0]=Sw[5]=C3[2]*.92;drawMesh(BM.twh,M4.mul(VMT,M4.mul(M4.tr(C3[0],C3[1],zt),M4.mul(Sw,M4.rz(-spin/C3[2])))),po);}
      // 履帯を覆う装甲（作者の指示 2026-12-19）：外の横の板・上と前後のどろよけ・縁の黄色い帯・ボルト
      {const cx=(Cs[0][0]+Cs[1][0]+Cs[3][0])/3,cy=(Cs[0][1]+Cs[1][1]+Cs[3][1])/3,zo=zt+s*q*.66,th=q*.12,gap=q*.14,BX=(m,x,y,ang,l,h,z0,z1)=>{const Sc=M4.id();Sc[0]=l;Sc[5]=h;Sc[10]=Math.abs(z1-z0);drawMesh(m,M4.mul(VMT,M4.mul(M4.tr(x,y,(z0+z1)/2),M4.mul(M4.rz(ang),Sc))),po);};
        for(const g of LP.seg){if(g.t!=='l')continue;const [x0,y0]=g.p0,[x1,y1]=g.p1,L=Math.hypot(x1-x0,y1-y0);if(L<q*.3)continue;const ang=Math.atan2(y1-y0,x1-x0);
          let nx=-(y1-y0)/L,ny=(x1-x0)/L;const mx=(x0+x1)/2,my=(y0+y1)/2;if((mx-cx)*nx+(my-cy)*ny<0){nx=-nx;ny=-ny;}
          const ground=Math.abs(ny)>.9&&ny<0;// 地面の下の辺は覆わない
          // 外の横の板：辺から真ん中へ（三角を埋める）
          const dIn=Math.hypot(mx-cx,my-cy)+q*.25,ox=x0-nx*(dIn-gap*.5)+0,oy=y0-ny*(dIn-gap*.5);
          {const Sc=M4.id(),ex=x0+nx*gap,ey=y0+ny*gap;Sc[0]=L;Sc[5]=dIn+gap;Sc[10]=th;drawMesh(BM.ubox2,M4.mul(VMT,M4.mul(M4.tr(ex-nx*(dIn+gap)/2,ey-ny*(dIn+gap)/2,zo),M4.mul(M4.rz(ang),Sc))),po);}
          if(ground)continue;
          // どろよけ：履帯の外の辺の上を覆う板（内から外まで）と外の縁の黄色い帯
          const fx=x0+nx*(gap+th*.5),fy=y0+ny*(gap+th*.5);
          {const Sc=M4.id();Sc[0]=L+q*.4;Sc[5]=th*1.2;Sc[10]=q*1.5;drawMesh(BM.ubox,M4.mul(VMT,M4.mul(M4.tr(fx-Math.cos(ang)*q*.2,fy-Math.sin(ang)*q*.2,zt+s*q*.06),M4.mul(M4.rz(ang),Sc))),po);}
          {const Sc=M4.id();Sc[0]=L+q*.4;Sc[5]=th*1.3;Sc[10]=q*.12;drawMesh(BM.uyel,M4.mul(VMT,M4.mul(M4.tr(fx-Math.cos(ang)*q*.2+nx*th*.1,fy-Math.sin(ang)*q*.2+ny*th*.1,zt+s*q*.78),M4.mul(M4.rz(ang),Sc))),po);}
          const nb=Math.max(2,Math.round(L/(q*.45)));for(let i=0;i<=nb;i++){const t=i/nb,bx=x0+(x1-x0)*t+nx*(gap-q*.12),by=y0+(y1-y0)*t+ny*(gap-q*.12),Sc=M4.id();Sc[0]=Sc[5]=Sc[10]=q*.09;drawMesh(BM.ubolt,M4.mul(VMT,M4.mul(M4.tr(bx,by,zo+s*th*.6),Sc)),po);}}}
      drawMesh(BM.tside,W1,po);}
    // 油圧の筒：付け根の前から、すねの真ん中へ
    if(lm){const a=w[0]*kz('thigh'),b=w[1]*kz('thigh2'),e=w[1]*kz('shin');lgRam(M,lgPt(W0,[len[0]*.42,-a*.62,-a*.3]),lgPt(Wm,[lm*.72,-b*.46,-b*.3]));lgRam(M,lgPt(Wm,[lm*.2,b*.4,-b*.36]),lgPt(W1,[len[1]*.3,e*.5,-e*.56]));}
    else{const a=w[0]*kz('thigh'),e=w[1]*kz('shin');lgRam(M,lgPt(W0,[-w[0]*.2,a*.85,-a*.75]),lgPt(W1,[len[1]*.45,e*.6,-e*.6]));}
  }}
{const _d=drawLegs;drawLegs=function(VM){if(bipT())return drawBiped(VM);return _d(VM);};}
// 脚の形の並びに「二足」の見出し、本数に「2本」
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=()=>{let h=_o();if(legMode())h=h.replace(/<button class="it[^"]*" data-legt="bip_k"/,m=>SEP('二足（作者の絵から）')+m);return h;};}
{const _o=EXTTABS['置き場所'];EXTTABS['置き場所']=()=>{let h=_o();if(legMode()){const g=legCfg();h=h.replace(/<button class="it[^"]*" data-legn="4"/,m=>`<button class="it${!g.P&&g.n===2?' on':''}" data-legn="2">2本<small>二足</small></button>`+m);}return h;};}
// 二足の脚の角度の調整（大きさ・車高の小窓。左右いっしょ。片方ずつは「見る」で選んだ小窓か「置く・動かす」で）
function bipRows(){const c=legCfg(),P=c.P||legStdCells(),T=bipT();const all=(k,nm)=>{const v=[...new Set(P.map(p=>p[k]||0))];return v.length>1?'左右で違う':nm(v[0]||0);};
  const kb=bipKb(),sw=bipSw(),B=(k,d,n,sm)=>`<button class="it" data-bipj="${k}:${d}">${n}<small>${sm}</small></button>`,R=(k,sm)=>B(k,'r','↺ 最初に',sm);
  return SEP('脚の向き（つま先）')+SV('向き',all('a',legAngName))+B('a',-15,'内へ','15°')+B('a',-5,'少し内へ','5°')+B('a',5,'少し外へ','5°')+B('a',15,'外へ','15°')+R('a','まっすぐ前')
    +SEP('付け根の傾き（太もも）')+SV('傾き',all('t',legTiltName))+B('t',-10,'後ろへ','10°')+B('t',-5,'少し後ろへ','5°')+B('t',5,'少し前へ','5°')+B('t',10,'前へ','10°')+R('t','0°')
    +SEP('ひざの曲がり')+SV('曲がり',Math.round(Math.abs(T.ang[1])+kb)+'°')+B('kb',-15,'伸ばす','−15°')+B('kb',-5,'少し伸ばす','−5°')+B('kb',5,'少し曲げる','＋5°')+B('kb',15,'深く曲げる','＋15°')+R('kb',Math.abs(T.ang[1])+'°')
    +(T.mid?SEP('もう1つの関節の曲がり')+SV('曲がり',Math.round(T.mid.b+bipHb())+'°')+B('hb',-15,'伸ばす','−15°')+B('hb',-5,'少し伸ばす','−5°')+B('hb',5,'少し曲げる','＋5°')+B('hb',15,'深く曲げる','＋15°')+R('hb',T.mid.b+'°'):'')
    +SEP('足を開く幅')+SV('幅','脚の長さの'+sw+'%')+B('sw',-10,'閉じる','−10%')+B('sw',-5,'少し閉じる','−5%')+B('sw',5,'少し開く','＋5%')+B('sw',10,'開く','＋10%')+R('sw',Math.round(BIPSP[T.bip]*100)+'%');}
{const _o=EXTTABS['脚の数・長さ'];EXTTABS['脚の数・長さ']=function(){const h=_o.apply(this,arguments);if(!bipT())return h;const i=h.indexOf(SEP('脚の大きさ'));return i<0?h+bipRows():h.slice(0,i)+bipRows()+h.slice(i);};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);
  document.querySelectorAll('[data-bipj]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const T=bipT();if(!T)return;const [k,d]=e.dataset.bipj.split(':'),c=legCfg();let msg;
    if(k==='a'||k==='t'){const m=k==='a'?60:30,P=(c.P||legStdCells()).map(p=>{const q=Object.assign({},p),v=d==='r'?0:clamp((p[k]||0)+(+d),-m,m);if(v)q[k]=v;else delete q[k];return q;});
      pushHist();CFG.legs=Object.assign({on:true},c,{P});msg=k==='a'?'脚の向きを変えました':'付け根の傾きを変えました';}
    else{const L2=k==='kb'?bipKbLim(T):k==='hb'?bipHbLim(T):[0,60],v=d==='r'?null:clamp((k==='kb'?bipKb():k==='hb'?bipHb():bipSw())+(+d),L2[0],L2[1]);pushHist();CFG.legs=Object.assign({on:true},c);if(v==null)delete CFG.legs[k];else CFG.legs[k]=v;msg=k==='kb'?'ひざの曲がりを変えました':k==='hb'?'もう1つの関節の曲がりを変えました':'足を開く幅を変えました';}
    changed(true);buildPalette();toast(msg);});
  // 脚の形を変えたら、形ごとに決まる角度（足した関節・ひざ・足を開く幅）は最初に戻す
  document.querySelectorAll('[data-legt]').forEach(b=>{const f=b.onclick;if(!f||b.dataset.bipw)return;b.dataset.bipw=1;b.onclick=function(ev){const t0=legCfg().t;f.call(this,ev);const g=CFG.legs;if(g&&legCfg().t!==t0&&['mj','kb','sw','hb'].some(k=>g[k]!=null)){for(const k of['mj','kb','sw','hb'])delete g[k];changed(true);buildPalette();}};});};}
/* ==== 画像からパーツ 1〜5（パーツと造形の追加の10個目 2026-12-19。作者の絵8枚 IMG_1291〜1298。作者が1A・2Aを選択、「まずおすすめでお願いします。講評を繰り返して再現する」） ====
   2 四輪駆動車のボンネット4種類（CFG.bon の k＝w4_mesh・w4_ring・w4_slat・w4_twin）／1 運転席の前面4種類（正面操縦席の cf＝w4_visor・w4_lamps・w4_rivet・w4_roll）／
   3 一体フェンダー4種類（タイヤの fa＝fd_one・fd_ang・fd_riv・fd_lip。となりのタイヤとつながる）／4 乗り降りのドア4種類（大きいハッチの仲間 wh_cab・wh_round・wh_twin・wh_bolt）／
   5 屋根の荷台3種類（幌と同じ入れ物 CFG.horo の s＝rk_cage・rk_two・rk_truss） */
const W4={CH:'#b4b8ba',GY:'#70747a',DK:'#2e3032',BK:'#141414',RB:'#1c1c1c',AM:'#f09020',RD:'#d02818',LN:'#fff6dc',OR:'#e8641c',BT:'#8c8a80'};
// 面の上に細部を描く道具：M(u,v,o) は面の横 u・縦 v・外へ o → 車両の中の位置
function pkit(M,out){
  const add=(F,o)=>{const p=partOf(F,o);if(o&&o.glow!=null)p.glow=o.glow;out.push(p);return p;},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const K={M,out,
    rr(u0,u1,v0,v1,r,n){n=n||4;r=Math.min(r,(u1-u0)/2-1e-3,(v1-v0)/2-1e-3);const P=[];[[u1-r,v0+r,-90],[u1-r,v1-r,0],[u0+r,v1-r,90],[u0+r,v0+r,180]].forEach(([a,b,g])=>{for(let q=0;q<=n;q++){const t=(g+90*q/n)*Math.PI/180;P.push([a+Math.cos(t)*r,b+Math.sin(t)*r]);}});return P;},
    ci(u,v,r,n){const P=[];n=n||16;for(let q=0;q<n;q++){const t=q/n*6.28318;P.push([u+Math.cos(t)*r,v+Math.sin(t)*r]);}return P;},
    poly(pts,o0,o1,col,op,k){k=k==null?1:k;let cu=0,cv=0;pts.forEach(p=>{cu+=p[0]/pts.length;cv+=p[1]/pts.length;});const A=pts.map(p=>M(p[0],p[1],o0)),B=pts.map(p=>M(cu+(p[0]-cu)*k,cv+(p[1]-cv)*k,o1)),rf=M(cu,cv,(o0+o1)/2),F=[];
      for(let i=0;i<A.length;i++){const j=(i+1)%A.length;F.push(polyFace([A[i],A[j],B[j],B[i]],col,rf));}F.push(polyFace(B,col,rf));return add(F,op);},
    ring(a,b,o0,o1,col,op){const F=[],n=a.length;for(let i=0;i<n;i++){const j=(i+1)%n,m=[(a[i][0]+a[j][0]+b[i][0]+b[j][0])/4,(a[i][1]+a[j][1]+b[i][1]+b[j][1])/4],rf=M(m[0],m[1],(o0+o1)/2);
        F.push(polyFace([M(...a[i],o0),M(...a[j],o0),M(...a[j],o1),M(...a[i],o1)],col,rf),polyFace([M(...b[i],o0),M(...b[j],o0),M(...b[j],o1),M(...b[i],o1)],col,rf),polyFace([M(...a[i],o1),M(...a[j],o1),M(...b[j],o1),M(...b[i],o1)],col,rf));}return add(F,op);},
    box(u0,u1,v0,v1,o0,o1,col,op){return K.poly([[Math.min(u0,u1),Math.min(v0,v1)],[Math.max(u0,u1),Math.min(v0,v1)],[Math.max(u0,u1),Math.max(v0,v1)],[Math.min(u0,u1),Math.max(v0,v1)]],o0,o1,col,op);},
    pan(u0,u1,v0,v1,r,o0,o1,col,op,k){return K.poly(K.rr(u0,u1,v0,v1,r),o0,o1,col,op,k);},
    frame(u0,u1,v0,v1,r,w,o0,o1,col,op){return K.ring(K.rr(u0,u1,v0,v1,r),K.rr(u0+w,u1-w,v0+w,v1-w,Math.max(0.01,r-w)),o0,o1,col,op);},
    tube(ps,r,n,col,op){for(let i=0;i<ps.length-1;i++)out.push(wcyl(M(...ps[i]),M(...ps[i+1]),r,n||8,col,op));},
    bar(p,q,w,col){out.push(beamPart(M(...p),M(...q),w,col));},
    bolt(u,v,o,s,col){s=s||0.022;K.poly(K.ci(u,v,s,6),o,o+s*0.7,col||W4.BT,null,0.75);},
    bolts(u0,v0,u1,v1,o,n,s,col){for(let q=0;q<n;q++){const t=n>1?q/(n-1):0.5;K.bolt(u0+(u1-u0)*t,v0+(v1-v0)*t,o,s,col);}},
    // 丸い灯り：外の輪・内の輪・くぼんだ反射鏡・レンズの筋と反射
    lamp(u,v,o,r,opt){opt=opt||{};const n=r>0.1?20:12;K.ring(K.ci(u,v,r*1.22,n),K.ci(u,v,r,n),o-0.02,o+r*(opt.dp||0.35),opt.rim||W4.CH);if(opt.dbl)K.ring(K.ci(u,v,r*1.5,n),K.ci(u,v,r*1.2,n),o-0.02,o+r*0.2,opt.dbl);
      K.poly(K.ci(u,v,r*1.01,n),o-0.01,o+0.012,opt.dish||'#5a6066');K.poly(K.ci(u,v,r*0.86,n),o+0.012,o+r*0.16,opt.col||W4.LN,{em:1,glow:opt.g==null?0.55:opt.g},0.8);
      if(r>0.07){K.ring(K.ci(u,v,r*0.52,12),K.ci(u,v,r*0.44,12),o+r*0.16,o+r*0.18,opt.ln||'#b8bcb4');K.poly(K.ci(u,v,r*0.22,10),o+r*0.16,o+r*0.2,'#ffffff',{em:1,glow:0.8});for(const t of[-0.55,0.55])K.box(u+t*r-0.006,u+t*r+0.006,v-r*0.5,v+r*0.5,o+r*0.1,o+r*0.17,opt.ln||'#b8bcb4');}
      if(opt.bolts)for(let q=0;q<opt.bolts;q++){const t=(q+0.5)/opt.bolts*6.283,R=r*(opt.dbl?1.36:1.12);K.bolt(u+Math.cos(t)*R,v+Math.sin(t)*R,o+r*(opt.dbl?0.2:0.35),0.014);}},
    // 菱形の金網
    mesh(u0,u1,v0,v1,o,st,w,col){const H=v1-v0;for(const sg of[1,-1])for(let c=u0-H;c<u1+H;c+=st){let a=[c,sg>0?v0:v1],b=[c+H,sg>0?v1:v0];if(b[0]<=u0||a[0]>=u1)continue;if(a[0]<u0){a=[u0,a[1]+sg*(u0-a[0])];}if(b[0]>u1){b=[u1,b[1]-sg*(b[0]-u1)];}if(b[0]-a[0]<0.02)continue;K.bar([...a,o+(sg>0?0:w*0.5)],[...b,o+(sg>0?0:w*0.5)],w,col);}},
    // 取っ手
    grip(u0,v0,u1,v1,o,h,r,col){K.tube([[u0,v0,o],[u0,v0,o+h],[u1,v1,o+h],[u1,v1,o]],r,7,col||W4.CH);K.bolt(u0,v0,o,r*1.6);K.bolt(u1,v1,o,r*1.6);}};
  return K;}
/* ---- 2 四輪駆動車のボンネット ---- */
Object.assign(BONK,{w4_mesh:['四輪駆動車（金網の顔）',1.25,1.2,1.35],w4_ring:['四輪駆動車（丸目の箱型）',1.9,1.2,1.42],w4_slat:['四輪駆動車（横格子の丸い鼻）',1.8,1.2,1.4],w4_twin:['四輪駆動車（長い鼻・四つ目）',2.4,1.15,1.55]});
Object.assign(BONSN,{w4_mesh:'金網の顔<small>四輪駆動車</small>',w4_ring:'丸目の箱型<small>四輪駆動車</small>',w4_slat:'横格子の丸い鼻<small>四輪駆動車</small>',w4_twin:'長い鼻・四つ目<small>四輪駆動車</small>'});
const isW4B=k=>typeof k==='string'&&k.startsWith('w4_')&&!!BONK[k];
function w4Bonnet(out,x,z0,z1,cl){const b=bonOf(),k=b.k,s=b.s||1,[,,hb,wb]=BONK[k],L=bonLen(),h=hb*s,zc=(z0+z1)/2,hw=(z1-z0)/2,a=Math.min(hw-0.04,wb*s),{CH,GY,DK,BK,AM,RD}=W4;
  const col=shadeHex(CAB,0.98),tc=shadeHex(CAB,1.1),dk=shadeHex(CAB,0.82),Y=t=>FY+h*t;
  const B=(c0,c1,y0,y1,a0,a1,cc,o)=>{const p=boxPart(x+Math.min(c0,c1),Math.min(y0,y1),zc+Math.min(a0,a1),x+Math.max(c0,c1),Math.max(y0,y1),zc+Math.max(a0,a1),cc,o);out.push(p);return p;};
  // 断面をつないだ胴：[前後の位置, 半分の幅, 上の高さ, 角の丸み, 真ん中のふくらみ]
  const nA=6,nT=8,loft=(st,cc,ct)=>{const ring=([c,w,yt,r,cr])=>{const yb=FY,P=[[-w,yb],[w,yb]];r=Math.min(r,w*0.9,(yt-yb)*0.9);for(let q=0;q<=nA;q++){const t=q/nA*Math.PI/2;P.push([w-r+r*Math.cos(t),yt-r+r*Math.sin(t)]);}for(let q=1;q<nT;q++)P.push([(w-r)*(1-2*q/nT),yt]);for(let q=0;q<=nA;q++){const t=Math.PI/2+q/nA*Math.PI/2;P.push([-(w-r)+r*Math.cos(t),yt-r+r*Math.sin(t)]);}
      return P.map(([z,y])=>[x+c,y+cr*(1-(z/w)*(z/w))*Math.pow((y-yb)/(yt-yb),4),zc+z]);};const R=st.map(ring),n=R[0].length,F=[];
    for(let i=0;i<R.length-1;i++){const rf=[x+(st[i][0]+st[i+1][0])/2,FY+(st[i][2]+st[i+1][2]-2*FY)/4,zc];for(let j=0;j<n;j++){const f=polyFace([R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j]],cc,rf);if(f.n[1]>0.55)f.c=hx(ct);F.push(f);}}
    const e=st[st.length-1];F.push(polyFace(R[R.length-1],cc,[x+e[0]-1,(FY+e[2])/2,zc]),polyFace(R[0],cc,[x+st[0][0]+1,(FY+st[0][2])/2,zc]));out.push(partOf(F));};
  let S;const at=(c,q)=>{let i=0;while(i<S.length-2&&c>S[i+1][0])i++;const A=S[i],Z=S[i+1],t=Z[0]>A[0]?clamp((c-A[0])/(Z[0]-A[0]),0,1):1;return A[q]+(Z[q]-A[q])*t;};
  const topY=(c,z)=>{const w=at(c,1),r=at(c,3),yt=at(c,2),e=Math.max(0,Math.abs(z)-(w-r));return yt+at(c,4)*(1-(z/w)*(z/w))-(r-Math.sqrt(Math.max(0,r*r-e*e)));};
  const T=pkit((u,v,o)=>[x+u,topY(u,v)+o,zc+v],out),F=pkit((u,v,o)=>[x+L+o,v,zc+u],out),SD=[-1,1].map(g=>Object.assign(pkit((u,v,o)=>[x+u,v,zc+g*(at(u,1)+o)],out),{g}));
  // 下の骨組み（縦の梁・横の梁・油受け）とけん引の輪、広い車体の足場
  for(const z of[-a*0.6,a*0.6])B(-0.02,L,FY-0.38,FY,z-0.08,z+0.08,DK);B(L-0.16,L,FY-0.42,FY,-a*0.8,a*0.8,DK);B(L*0.2,L*0.75,FY-0.6,FY-0.3,-a*0.36,a*0.36,'#22221f');
  for(let c=0.3;c<L-0.2;c+=0.5)B(c,c+0.07,FY-0.3,FY-0.1,-a*0.6,a*0.6,'#3a3a36');
  for(const g of[-1,1]){F.ring(F.ci(g*a*0.5,FY-0.24,0.11*s,12),F.ci(g*a*0.5,FY-0.24,0.06*s,12),0,0.09,GY);F.box(g*a*0.5-0.05,g*a*0.5+0.05,FY-0.2,FY-0.02,0,0.05,DK);F.tube([[g*a*0.72,FY-0.14,0],[g*a*0.72,FY-0.14,0.16]],0.06*s,10,GY);F.tube([[g*a*0.72,FY-0.14,0.16],[g*a*0.72,FY-0.14,0.2]],0.085*s,10,DK);}
  if(hw-a>0.15)for(const g of[-1,1]){B(0,L*0.85,FY-0.1,FY,g*(a+0.02),g*hw,'#5a5a54');for(let c=0.08;c<L*0.85-0.05;c+=0.12)B(c,c+0.05,FY,FY+0.012,g*(a+0.04),g*(hw-0.03),'#74746c');B(0,L*0.85,FY-0.1,FY+0.03,g*(hw-0.03),g*hw,GY);}
  const bolt4=(K,u0,u1,v0,v1,o,m)=>{for(const u of[u0+m,u1-m])for(const v of[v0+m,v1-m])K.bolt(u,v,o,0.02);};
  const seam=(c,z0_,z1_)=>T.box(c-0.008,c+0.008,z0_,z1_,-0.005,0.004,DK);
  const hook=(c,z)=>{T.grip(c-0.07,z,c+0.07,z,0,0.08,0.016,GY);};
  // 横の共通：開く線・留め金・点検ふた・鋲
  const side=(c0,c1,yl)=>{for(const K of SD){K.box(0.04,L-0.06,yl-0.008,yl+0.008,0,0.006,DK);K.bolts(0.14,yl+0.06,L-0.18,yl+0.06,0,Math.round(L*5),0.018);K.bolts(0.14,FY+0.06,L-0.18,FY+0.06,0,Math.round(L*4),0.02);
      for(const c of[L*0.3,L*0.72]){K.pan(c-0.05,c+0.05,yl-0.1,yl+0.07,0.02,0,0.03,GY);K.box(c-0.02,c+0.02,yl-0.07,yl+0.1,0.03,0.055,CH);}
      if(c0!=null){K.pan(c0,c1,Y(0.14),yl-0.14,0.05,0,0.022,dk);K.frame(c0,c1,Y(0.14),yl-0.14,0.05,0.025,0.02,0.034,shadeHex(CAB,0.7));bolt4(K,c0,c1,Y(0.14),yl-0.14,0.03,0.06);K.grip(c1-0.2,(Y(0.14)+yl-0.14)/2,c1-0.07,(Y(0.14)+yl-0.14)/2,0.022,0.05,0.014);
        for(const v of[Y(0.14)+0.1,yl-0.24])K.box(c0-0.045,c0+0.03,v-0.05,v+0.05,0,0.045,GY);}}};
  if(k==='w4_mesh'){ // 絵 1295：平らな顔。丸い角の枠の中に菱形の金網と丸い灯り、横に赤い丸灯り
    S=[[0,a,Y(1.06),0.22*s,0.05],[L*0.3,a,Y(1.02),0.24*s,0.06],[L*0.75,a*0.985,Y(0.93),0.24*s,0.06],[L-0.07,a*0.97,Y(0.88),0.22*s,0.04],[L,a*0.945,Y(0.85),0.18*s,0.02]];loft(S,col,tc);side(null,0,Y(0.5));
    const u=a*0.86,v0=Y(0.2),v1=Y(0.78),lr=Math.min((v1-v0)*0.36,a*0.17),lu=u-lr*1.35,gu=lu-lr*1.55;F.frame(-u,u,v0,v1,0.16*s,0.06*s,-0.01,0.085,shadeHex(CAB,0.9));F.pan(-u+0.05,u-0.05,v0+0.05,v1-0.05,0.12*s,-0.01,0.01,shadeHex(CAB,0.72));F.bolts(-u*0.9,v1-0.03*s,u*0.9,v1-0.03*s,0.085,9,0.016);F.bolts(-u*0.9,v0+0.03*s,u*0.9,v0+0.03*s,0.085,9,0.016);
    F.frame(-gu,gu,v0+0.08*s,v1-0.08*s,0.09*s,0.045*s,0,0.1,GY);F.pan(-gu+0.03,gu-0.03,v0+0.11*s,v1-0.11*s,0.06,0,0.02,BK);F.mesh(-gu+0.05,gu-0.05,v0+0.13*s,v1-0.13*s,0.05,0.13*s,0.022*s,'#c4beac');
    for(const g of[-1,1]){const ew=lr*0.98,eh=(v1-v0)/2-0.09*s,vc=(v0+v1)/2;F.frame(g*lu-ew*1.15,g*lu+ew*1.15,vc-eh,vc+eh,ew*0.95,0.04*s,0,0.1,DK);F.lamp(g*lu,vc,0.03,lr*0.82,{bolts:6});}
    F.poly(F.ci(0,Y(0.83),0.075*s,14),-0.01,0.04,GY);F.poly(F.ci(0,Y(0.83),0.045*s,10),0.04,0.055,RD);F.pan(-a*0.5,a*0.5,Y(0.03),Y(0.13),0.04,0,0.04,DK);for(let q=0;q<9;q++)F.box(-a*0.44+q*a*0.1,-a*0.44+q*a*0.1+a*0.05,Y(0.055),Y(0.105),0.04,0.05,BK);
    for(const K of SD){const c=L-0.24*s;K.poly(K.ci(c,Y(0.22),0.13*s,16),0,0.04,GY);K.lamp(c,Y(0.22),0.04,0.085*s,{col:'#ff3a20',dp:0.6,ln:'#a01808'});K.lamp(L*0.35,Y(0.66),0.01,0.05*s,{col:'#ff5030'});K.pan(L*0.1,L*0.62,Y(0.1),Y(0.4),0.05,0,0.02,dk);bolt4(K,L*0.1,L*0.62,Y(0.1),Y(0.4),0.02,0.055);K.grip(L*0.28,Y(0.28),L*0.46,Y(0.28),0.02,0.05,0.016);}
    T.frame(0.12,L*0.72,-a*0.62,a*0.62,0.1,0.035,-0.01,0.022,shadeHex(CAB,0.92));for(const g of[-1,1]){T.pan(L*0.2,L*0.62,g>0?a*0.1:-a*0.52,g>0?a*0.52:-a*0.1,0.06,-0.01,0.03,shadeHex(CAB,1.04));T.bolts(L*0.24,g*a*0.31,L*0.58,g*a*0.31,0.03,4,0.02);hook(L*0.82,g*a*0.7);for(const c of[0.2,L*0.5])T.box(c,c+0.12,g*a*0.66-0.03,g*a*0.66+0.03,0,0.04,GY);}}
  else if(k==='w4_ring'){ // 絵 1294：箱型の鼻。黒い格子と、輪で囲んだ大きな丸目、上に通気の切れ目の列
    S=[[0,a,Y(1.02),0.16*s,0.05],[0.16,a,Y(1.02),0.16*s,0.05],[0.2,a*0.97,Y(0.97),0.2*s,0.07],[L*0.6,a*0.955,Y(0.93),0.22*s,0.08],[L-0.12,a*0.94,Y(0.88),0.22*s,0.06],[L,a*0.92,Y(0.84),0.16*s,0.03]];loft(S,col,tc);side(L*0.12,L*0.42,Y(0.62));
    const lr=Math.min(h*0.21,a*0.2),lu=a*0.68,vc=Y(0.53),gu=lu-lr*1.25;F.pan(-gu,gu,vc-lr*1.12,vc+lr*1.12,0.04,-0.01,0.015,BK);F.frame(-gu,gu,vc-lr*1.12,vc+lr*1.12,0.05,0.04*s,0,0.06,DK);
    for(let q=0;q<5;q++){const v=vc-lr*0.86+q*lr*0.43;F.box(-gu+0.03,gu-0.03,v-0.018*s,v+0.018*s,0.03,0.07,'#3c3e40');}for(let u=-gu+0.1;u<gu-0.04;u+=0.13*s)F.box(u-0.012*s,u+0.012*s,vc-lr*1.05,vc+lr*1.05,0.02,0.055,'#4a4c4e');F.box(-0.03,0.03,vc-lr*1.1,vc+lr*1.1,0.03,0.08,GY);
    for(const g of[-1,1]){F.lamp(g*lu,vc,0.05,lr*0.9,{dbl:'#3a3c3e',bolts:10,dp:0.28});F.lamp(g*a*0.8,Y(0.14),0.02,0.075*s,{col:'#ff8030',dp:0.8,rim:col});F.lamp(g*(a*0.8-0.2*s),Y(0.14),0.02,0.06*s,{col:'#ff3a20',dp:0.8,rim:col});}
    F.bolts(-a*0.75,Y(0.79),a*0.75,Y(0.79),0,12,0.02);F.box(-a*0.9,a*0.9,Y(0.245),Y(0.26),0,0.012,DK);F.pan(-a*0.5,a*0.5,Y(0.04),Y(0.2),0.04,0,0.03,dk);bolt4(F,-a*0.5,a*0.5,Y(0.04),Y(0.2),0.03,0.045);F.lamp(0,Y(0.12),0.03,0.055*s,{dish:BK,col:'#707a80',g:0});
    for(const g of[-1,1]){const zc0=g*a*0.34;T.pan(L*0.2,L*0.84,zc0-a*0.17,zc0+a*0.17,0.05,-0.01,0.025,shadeHex(CAB,1.03));const n=Math.max(6,Math.round(L*5.5));for(let q=0;q<n;q++){const c=L*0.24+(L*0.56)*q/n;T.box(c,c+L*0.2/n,zc0-a*0.13,zc0+a*0.13,0.02,0.032,BK);T.box(c+L*0.2/n,c+L*0.36/n,zc0-a*0.14,zc0+a*0.14,0.02,0.075,shadeHex(CAB,1.08));}hook(L*0.9,g*a*0.55);}
    T.box(0.2,L*0.94,-0.02,0.02,-0.01,0.02,dk);for(const K of SD){K.lamp(L-0.26*s,Y(0.72),0.01,0.075*s,{col:'#8ac0e8',rim:DK,g:0.3});for(let q=0;q<3;q++){const v=Y(0.2+q*0.14);K.pan(L*0.5,L*0.5+0.3*s,v,v+h*0.09,0.03,0,0.03,DK);for(const t of[0.3,0.65])K.box(L*0.5+0.02,L*0.5+0.28*s,v+h*0.09*t-0.008,v+h*0.09*t+0.008,0.03,0.045,GY);}for(const c of[L*0.46,L*0.72])K.box(c-0.008,c+0.008,Y(0.04),Y(0.6),0,0.006,DK);}}
  else if(k==='w4_slat'){ // 絵 1293：丸い鼻。上に幅の狭い台形の横格子、肩に丸目、上にすくい上げの通気口
    S=[[0,a,Y(1.05),0.26*s,0.04],[L*0.25,a,Y(1.03),0.3*s,0.06],[L*0.65,a*0.97,Y(0.97),0.34*s,0.08],[L*0.86,a*0.93,Y(0.91),0.36*s,0.08],[L-0.08,a*0.87,Y(0.84),0.34*s,0.06],[L,a*0.8,Y(0.77),0.28*s,0.03]];loft(S,col,tc);side(L*0.1,L*0.5,Y(0.56));
    const g0=a*0.4,g1=a*0.46,v0=Y(0.24),v1=Y(0.72),tr=(e,r)=>[[g0-e,v0+e],[g1-e,v1-e-r],[g1-e-r,v1-e],[-g1+e+r,v1-e],[-g1+e,v1-e-r],[-g0+e,v0+e]];F.ring(tr(-0.06*s,0.08*s),tr(0,0.06*s),-0.01,0.09,shadeHex(CAB,0.92));F.ring(tr(0,0.06*s),tr(0.04*s,0.05*s),-0.01,0.07,W4.RD==='x'?DK:'#8a4a30');F.poly(tr(0.03*s,0.05*s),-0.01,0.012,BK);
    for(let q=0;q<5;q++){const t=(q+0.5)/5,v=v0+(v1-v0)*(0.08+t*0.84),w=g0+(g1-g0)*t-0.05*s;F.poly([[-w,v-0.028*s],[w,v-0.028*s],[w,v+0.028*s],[-w,v+0.028*s]],0.01,0.075,'#5c6064',null,0.97);F.box(-w,w,v+0.01*s,v+0.028*s,0.07,0.085,CH);}for(const g of[-1,1])F.box(g*g0*0.5-0.014,g*g0*0.5+0.014,v0+0.04,v1-0.04,0.01,0.06,DK);
    F.pan(-0.13*s,0.13*s,Y(0.735),Y(0.785),0.02,0,0.02,GY);F.box(-0.09*s,0.09*s,Y(0.75),Y(0.772),0.02,0.03,RD);
    for(const g of[-1,1]){const lu=g*a*0.63,lr=Math.min(h*0.17,a*0.14);F.poly(F.ci(lu,Y(0.55),lr*1.5,20),-0.3*s,0.03,col,null,0.94);F.lamp(lu,Y(0.55),0.03,lr*1.02,{rim:shadeHex(CAB,0.75),dp:0.3,bolts:8});F.lamp(g*a*0.64,Y(0.2),0.0,0.065*s,{col:AM,rim:DK});F.lamp(g*a*0.74,Y(0.1),0.0,0.045*s,{col:'#ff3a20'});}
    F.tube([[-a*0.72,Y(0.13),0.1],[a*0.72,Y(0.13),0.1]],0.055*s,10,W4.CH);for(const u of[-a*0.62,0,a*0.62]){F.pan(u-0.07*s,u+0.07*s,Y(0.06),Y(0.2),0.02,0,0.17,GY,null,0.85);F.bolt(u,Y(0.13),0.17,0.025);}
    for(const g of[-1,1]){const z=g*a*0.5;T.pan(L*0.1,L*0.46,z-a*0.16,z+a*0.16,0.06,-0.01,0.075,shadeHex(CAB,1.05),null,0.9);T.box(L*0.43,L*0.47,z-a*0.13,z+a*0.13,0,0.06,BK);T.bolts(L*0.15,z,L*0.38,z,0.075,3,0.02);T.box(L*0.1,L*0.9,g*a*0.26-0.012,g*a*0.26+0.012,-0.01,0.028,dk);hook(L*0.7,g*a*0.48);}
    seam(L*0.5,-a*0.6,a*0.6);for(const K of SD){K.lamp(L-0.42*s,Y(0.32),0.01,0.07*s,{col:AM,rim:GY});K.lamp(L*0.6,Y(0.68),0.005,0.05*s,{dish:BK,col:'#6a6a60',g:0,rim:dk});}}
  else{ // 絵 1298：長くて先へ下がる鼻。二つの金網と片側2つの丸目、横に楕円の通気口5つ
    S=[[0,a,Y(1.1),0.2*s,0.06],[L*0.12,a,Y(1.08),0.22*s,0.08],[L*0.45,a*0.985,Y(1.0),0.26*s,0.1],[L*0.8,a*0.97,Y(0.9),0.28*s,0.1],[L-0.1,a*0.95,Y(0.82),0.24*s,0.07],[L,a*0.93,Y(0.77),0.18*s,0.03]];loft(S,col,tc);side(L*0.08,L*0.34,Y(0.6));
    const v0=Y(0.14),v1=Y(0.62),vc=(v0+v1)/2,u=a*0.9;F.pan(-u,u,v0-0.04,v1+0.08*s,0.12*s,-0.01,0.015,BK);F.frame(-u,u,v0-0.04,v1+0.02*s,0.14*s,0.05*s,0,0.1,GY);
    for(const g of[-1,1]){const p0=g*a*0.03,p1=g*a*0.4;F.frame(Math.min(p0,p1),Math.max(p0,p1),v0+0.04*s,v1-0.04*s,0.05*s,0.045*s,0.01,0.12,CH);F.pan(Math.min(p0,p1)+0.03,Math.max(p0,p1)-0.03,v0+0.07*s,v1-0.07*s,0.03,0.01,0.03,BK);F.mesh(Math.min(p0,p1)+0.05*s,Math.max(p0,p1)-0.05*s,v0+0.09*s,v1-0.09*s,0.06,0.085*s,0.016*s,'#6a6e70');
      const lr=Math.min((v1-v0)*0.36,a*0.105);F.lamp(g*a*0.55,vc,0.05,lr,{dbl:DK,bolts:6});F.lamp(g*a*0.78,vc+0.02*s,0.05,lr,{dbl:DK,bolts:6});F.pan(g*a*0.665-0.03*s,g*a*0.665+0.03*s,vc-lr,vc+lr*0.9,0.02,0.02,0.11,GY);F.poly(F.ci(g*a*0.44,vc-lr*0.2,0.035*s,10),0.1,0.13,'#ff3a20',{em:1,glow:0.5});
      F.tube([[g*a*0.2,v0-0.02,0.08],[g*a*0.2,v0-0.1*s,0.12],[g*a*0.52,v0-0.1*s,0.12],[g*a*0.6,v0+0.02,0.1]],0.026*s,8,GY);F.tube([[g*a*0.9,Y(0.1),0.02],[g*a*0.97,Y(0.3),0.12],[g*a*0.97,Y(0.6),0.12],[g*a*0.88,Y(0.72),0.0]],0.028*s,8,GY);}
    F.bolts(-a*0.7,Y(0.715),a*0.7,Y(0.715),0,10,0.02);
    T.pan(L*0.1,L*0.95,-a*0.3,a*0.3,0.08,-0.02,0.05,shadeHex(CAB,1.06),null,0.95);T.bolts(L*0.16,-a*0.25,L*0.88,-a*0.25,0.045,7,0.02);T.bolts(L*0.16,a*0.25,L*0.88,a*0.25,0.045,7,0.02);T.box(L*0.14,L*0.92,-0.01,0.01,0.04,0.056,DK);
    for(const g of[-1,1]){T.pan(L*0.82,L*0.9,g*a*0.16-0.06,g*a*0.16+0.06,0.02,0.04,0.075,GY);T.poly(T.ci(L*0.78,g*a*0.18,0.05*s,12),0.04,0.08,GY);T.poly(T.ci(L*0.9,g*a*0.66,0.07*s,12),0,0.05,GY);hook(L*0.9,g*a*0.66);T.tube([[L*0.8,g*a*0.8,0],[L*0.8,g*a*0.8,0.16*s]],0.035*s,10,tc);T.tube([[0.12,g*a*0.66,0],[0.12,g*a*0.66,0.05]],0.05,10,GY);seam(L*0.55,g>0?a*0.32:-a*0.8,g>0?a*0.8:-a*0.32);}
    for(const K of SD){for(let q=0;q<5;q++){const c=L*0.46+q*0.135*s,e=0.045*s,v=Y(0.74)-q*0.012*s,P=(m)=>K.ci(0,0,1,14).map(([p,r])=>[c+p*e*m+r*0.035*s,v+r*h*0.115*m]);K.ring(P(1.35),P(1),0,0.035,shadeHex(CAB,0.88));K.poly(P(1.02),0,0.01,BK);}
      K.lamp(L-0.2*s,Y(0.33),0.01,0.085*s,{col:'#ff3a20',dp:0.5,rim:GY});K.lamp(L-0.22*s,Y(0.6),0.01,0.04*s,{col:AM});}}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isW4B(b.k))return _b.apply(this,arguments);const n0=base.length,L=w4Bonnet(base,x,z0,z1,cl),v=(CFG.endc||{}).B;if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return L;};}
/* ---- 1 運転席の前面（正面操縦席の仲間。操縦室の幅に合わせる） ---- */
const W4F={w4_visor:'四駆・ひさし灯',w4_lamps:'四駆・灯りの列',w4_rivet:'四駆・鋲の枠',w4_roll:'四駆・巻いた布'};
Object.assign(CABFS,W4F);Object.assign(CABFIC,{w4_visor:'▱',w4_lamps:'▱',w4_rivet:'▱',w4_roll:'▱'});
// A(u,y,o)：u＝操縦室の幅の向き（0〜w）、y＝床からの高さ、o＝外壁から外へ
function w4Front(out,A,w,k){const {CH,GY,DK,BK,RB,AM,OR}=W4,col=shadeHex(CAB,1.0),tc=shadeHex(CAB,1.08),dk=shadeHex(CAB,0.8),H=CABH;
  const C={w4_visor:{yb:1.12,yt:2.0,ob:0.62,ot:0.3},w4_lamps:{yb:1.05,yt:2.12,ob:0.78,ot:0.16},w4_rivet:{yb:1.1,yt:2.14,ob:0.66,ot:0.2},w4_roll:{yb:1.08,yt:2.02,ob:0.46,ot:0.26}}[k],{yb,yt,ob,ot}=C;
  // 前後の輪郭 [o,y] を幅の向きに伸ばした塊
  const pr=(prof,u0,u1,cc,op)=>pkit((p,q,r)=>A(r,q,p),out).poly(prof,u0,u1,cc,op);
  const pr2=(prof,u0,u1,cc)=>{let co=0,cy=0;prof.forEach(p=>{co+=p[0]/prof.length;cy+=p[1]/prof.length;});const rf=A((u0+u1)/2,cy,co),F=[],a=prof.map(p=>A(u0,p[1],p[0])),b=prof.map(p=>A(u1,p[1],p[0]));for(let i=0;i<a.length;i++){const j=(i+1)%a.length;F.push(polyFace([a[i],a[j],b[j],b[i]],cc,rf));}F.push(polyFace(a,cc,rf),polyFace(b,cc,rf));const q=partOf(F);F.forEach(f=>{if(f.n[1]>0.7)f.c=hx(tc);});out.push(q);};
  const e=0.03,cb=0.06;pr2([[0,0],[ob-cb,0],[ob,cb],[ob,yb-0.02],[ob-0.02,yb],[0,yb]],e,w-e,col);pr2([[0,yb],[ob-0.02,yb],[ot,yt],[0,yt]],e,w-e,col);pr2([[0,yt],[ot,yt],[ot+0.05,yt+0.04],[ot+0.05,H-0.1],[ot-0.05,H+0.02],[0,H+0.04]],e,w-e,col);
  // 窓の面（斜め）
  const ly=yt-yb,lo=ot-ob+0.02,ln=Math.hypot(ly,lo),N=pkit((u,v,o)=>A(u,yb+v*ly/ln-o*lo/ln,ob-0.02+v*lo/ln+o*ly/ln),out),Fr=pkit((u,v,o)=>A(u,v,ob+o),out),Tp=pkit((u,v,o)=>A(u,v,ot+0.05+o),out);
  const sides=[-1,1].map(g=>({g,K:pkit((u,v,o)=>A(g<0?e-o:w-e+o,v,u),out)}));
  // 窓ガラス：暗い青のガラスに、斜めの光の筋と室内の影
  const glass=(u0,u1,v0,v1,r)=>{N.pan(u0,u1,v0,v1,r,0.004,0.014,'#26343e',{win:true});const W_=u1-u0,H_=v1-v0,sk=H_*0.45;N.poly([[u0+W_*0.04,v0+H_*0.03],[u1-W_*0.04,v0+H_*0.03],[u1-W_*0.1,v0+H_*0.2],[u0+W_*0.12,v0+H_*0.26]],0.014,0.016,'#161c20');
    for(const [t,tw,c] of[[0.16,0.16,'#6f93a8'],[0.4,0.07,'#8fb2c4'],[0.62,0.04,'#557486']]){const p=u0+W_*t,q=W_*tw;if(p+q+sk*0.6<u1-0.03)N.poly([[p,v0+H_*0.3],[p+q,v0+H_*0.3],[Math.min(u1-0.04,p+q+sk*0.6),v1-H_*0.07],[Math.min(u1-0.05-q*0.5,p+sk*0.6),v1-H_*0.07]],0.014,0.017,c);}};
  const wiper=(u,g,len,v)=>{N.poly(N.ci(u,v,0.065,12),0,0.07,GY);const tu=u+g*len*0.55,tv=v+len*0.62;N.tube([[u,v,0.06],[u+g*len*0.2,v+len*0.26,0.085],[tu,tv,0.06]],0.02,6,DK);N.bar([tu-g*len*0.42,tv-len*0.2+0.0,0.045],[tu+g*len*0.4,tv+len*0.2,0.045],0.034,BK);N.bar([tu-g*len*0.3,tv-len*0.14,0.062],[tu+g*len*0.28,tv+len*0.14,0.062],0.014,CH);};
  const m=0.1,v0=0.07,v1=ln-0.07;
  // 横：窓の前の柱の三角窓・継ぎ目・鋲・つかまる棒
  for(const {K} of sides){if(ob-ot>0.25)K.poly([[0.06,yb+0.06],[ob-0.16,yb+0.06],[ot+0.0,yt-0.14],[0.06,yt-0.14]],0,0.012,'#1c262c');K.bolts(0.08,yb-0.06,ob-0.08,yb-0.06,0,4,0.02);K.bolts(0.08,0.1,ob-0.08,0.1,0,4,0.02);K.pan(0.08,ob-0.1,0.2,yb-0.2,0.04,0,0.018,dk);K.grip(0.14,0.4,0.14,0.75,0.018,0.06,0.016);}
  Fr.bolts(0.12,yb-0.08,w-0.12,yb-0.08,0,Math.max(4,Math.round(w*5)),0.018);
  const mirror=(st)=>{for(const {g} of sides){const U=d=>g<0?-d:w+d;const M=pkit((u,v,o)=>A(U(u),v,o),out);
      if(st==='orange'){M.tube([[-0.03,1.05,ob*0.6],[0.26,1.12,ob*0.75],[0.3,1.2,ob*0.75],[0.3,1.95,ob*0.75],[0.24,2.02,ob*0.72],[-0.03,1.98,ob*0.45]],0.024,8,GY);M.pan(0.12,0.42,1.28,1.78,0.06,ob*0.75-0.02,ob*0.75+0.07,OR,null,0.85);M.frame(0.11,0.43,1.27,1.79,0.07,0.03,ob*0.75-0.03,ob*0.75+0.04,DK);M.box(0.16,0.38,1.33,1.73,ob*0.75-0.034,ob*0.75-0.028,'#9ab8cc',{em:1});}
      else if(st==='box'){M.tube([[-0.03,1.2,ob*0.55],[0.2,1.2,ob*0.65]],0.03,8,DK);M.tube([[-0.03,1.45,ob*0.45],[0.2,1.42,ob*0.65]],0.022,8,DK);M.pan(0.12,0.44,1.15,1.52,0.07,ob*0.65-0.06,ob*0.65+0.08,GY,null,0.82);M.box(0.16,0.4,1.2,1.47,ob*0.65-0.066,ob*0.65-0.058,'#9ab8cc',{em:1});M.poly(M.ci(0.16,1.13,0.035,8),ob*0.6,ob*0.66,AM,{em:1,glow:0.5});}
      else if(st==='round'){M.tube([[-0.02,0.8,ob*0.8],[0.16,0.84,ob*0.95],[0.2,1.0,ob*0.95],[0.2,1.62,ob*0.95]],0.02,8,DK);M.poly(M.ci(0.2,1.74,0.17,18),ob*0.95-0.02,ob*0.95+0.05,GY,null,0.7);M.ring(M.ci(0.2,1.74,0.18,18),M.ci(0.2,1.74,0.145,18),ob*0.95-0.035,ob*0.95,CH);M.poly(M.ci(0.2,1.74,0.145,18),ob*0.95-0.022,ob*0.95-0.026,'#9ab8cc',{em:1});}
      else{for(const y of[0.95,2.0])M.tube([[-0.03,y,ob*0.5],[0.32,y,ob*0.8]],0.022,8,DK);M.tube([[0.32,0.9,ob*0.8],[0.32,2.06,ob*0.8]],0.022,8,DK);M.pan(0.2,0.44,1.15,1.95,0.05,ob*0.8-0.02,ob*0.8+0.07,DK,null,0.85);M.box(0.23,0.41,1.19,1.91,ob*0.8-0.03,ob*0.8-0.022,'#9ab8cc',{em:1});}}};
  const two=(fr,fw,fo)=>{const c=w/2;for(const [a,b] of[[m,c-0.025],[c+0.025,w-m]]){N.frame(a,b,v0,v1,0.09,fw,0,fo,fr);N.frame(a+fw*0.8,b-fw*0.8,v0+fw*0.8,v1-fw*0.8,0.06,0.014,0,fo*0.75,GY);glass(a+fw*0.9,b-fw*0.9,v0+fw*0.9,v1-fw*0.9,0.05);}};
  if(k==='w4_visor'){two(RB,0.05,0.045);const wl=Math.min(0.75,w*0.34);wiper(w*0.27,-1,wl,0.0);wiper(w*0.7,-1,wl,0.0);mirror('orange');
    // 前へかぶさるひさしの箱：前の面に灯りを埋める（両わきに1つずつ、真ん中に2つ）
    const oo=ot+0.5;pr2([[0,yt+0.02],[ot+0.2,yt+0.02],[oo-0.04,yt+0.08],[oo,yt+0.13],[oo-0.06,H+0.1],[oo-0.16,H+0.16],[0,H+0.2]],-0.04,w+0.04,col);const V=pkit((u,v,o)=>A(u,v,oo-0.06*(v-yt-0.13)/(H+0.1-yt-0.13)+o),out),vc=(yt+0.13+H+0.1)/2,r=0.11;
    V.pan(w*0.33,w*0.67,yt+0.15,H+0.08,0.04,0,0.05,GY);for(const q of[-1,1]){V.lamp(w/2+q*Math.min(0.13,w*0.09),vc,0.05,r,{rim:DK});V.pan(w/2+q*w*0.4-0.15,w/2+q*w*0.4+0.15,yt+0.15,H+0.08,0.04,0,0.03,dk);V.lamp(w/2+q*w*0.4,vc,0.03,r,{rim:DK});V.bolt(w/2+q*w*0.155,vc+0.07,0.05);V.bolt(w/2+q*w*0.155,vc-0.07,0.05);V.bolts(w/2+q*w*0.21,H+0.06,w/2+q*w*0.28,H+0.06,0,2,0.02);}
    for(const {K} of sides){K.bolts(0.1,yt+0.12,oo-0.12,yt+0.12,0.07,5,0.022);K.box(0.06,oo-0.1,H+0.02,H+0.04,0.07,0.078,DK);}
    const R=pkit((u,v,o)=>A(u,H+0.17+o,v),out);for(const u of[w*0.12,w*0.5,w*0.88])R.box(u-0.035,u+0.035,0.05,oo-0.22,-0.03,0.05,tc);R.tube([[w*0.3,0.14,0],[w*0.3,0.14,0.08]],0.05,10,GY);}
  else if(k==='w4_lamps'){N.frame(m*0.6,w-m*0.6,v0*0.6,v1+0.02,0.16,0.06,0,0.05,RB);N.frame(m*0.3,w-m*0.3,v0*0.2,v1+0.05,0.19,0.05,-0.01,0.03,col);glass(m*0.6+0.05,w-m*0.6-0.05,v0*0.6+0.05,v1-0.03,0.12);Fr.box(0.1,w-0.1,yb-0.05,yb+0.02,-0.06,0.05,BK);
    const wl=Math.min(0.85,w*0.36);wiper(w*0.2,1,wl,0.0);wiper(w*0.82,-1,wl*0.9,0.0);mirror('box');
    // 屋根のふちの下に灯り5つの列、両はしに曲がった太い管
    const y=H+0.16,n=Math.max(3,Math.round(w*1.3));Tp.tube([[0.0,y-0.14,0.1],[w,y-0.14,0.1]],0.03,8,GY);Tp.box(0.05,w-0.05,y-0.2,y+0.12,-0.3,0.0,'#26282a');
    for(let q=0;q<n;q++){const u=0.16+(w-0.32)*q/(n-1),bw=Math.min(0.2,(w-0.32)/(n-1)*0.4);Tp.pan(u-bw,u+bw,y-0.16,y+0.16,0.05,-0.04,0.2,q%(n-1)===0?CH:GY,null,0.9);Tp.lamp(u,y,0.2,Math.min(0.12,bw*0.68),{col:q%2?W4.LN:'#ff9a60',rim:DK});Tp.bolt(u,y-0.15,0.06,0.02);}
    for(const u of[0.02,w-0.02])Tp.tube([[u,y-0.16,0.05],[u,y+0.18,0.05],[u,y+0.26,-0.05],[u,y+0.26,-0.5]],0.045,10,CH);}
  else if(k==='w4_rivet'){two(RB,0.045,0.04);N.frame(m*0.35,w-m*0.35,v0*0.2,v1+0.05,0.14,0.055,-0.005,0.035,shadeHex(CAB,0.92));const nb=Math.max(5,Math.round(w*5));N.bolts(0.14,v1+0.022,w-0.14,v1+0.022,0.035,nb,0.018,W4.DK);N.bolts(0.14,0.042,w-0.14,0.042,0.035,nb,0.018,W4.DK);for(const u of[0.062,w-0.062])N.bolts(u,0.15,u,v1-0.1,0.035,5,0.018,W4.DK);
    const wl=Math.min(0.7,w*0.32);wiper(w*0.3,-1,wl,0.0);wiper(w*0.74,-1,wl,0.0);mirror('round');
    // 雨どいの帯と、屋根のふちの探照灯・つまみの列
    Tp.box(-0.03,w+0.03,yt+0.07,yt+0.12,-0.03,0.07,dk);for(let q=0;q<nb;q++){const u=0.12+(w-0.24)*q/(nb-1);Tp.box(u-0.012,u+0.012,yt+0.14,yt+0.22,0,0.03,DK);}
    const R=pkit((u,v,o)=>A(u,v,o),out),lu=w*0.8,ly2=H+0.3;R.tube([[lu,H-0.02,0.12],[lu,H+0.1,0.12]],0.045,10,DK);R.poly(R.ci(lu,ly2,0.2,20),0.06,0.26,GY,null,1);R.lamp(lu,ly2,0.26,0.17,{bolts:8});R.poly(R.ci(lu,ly2,0.13,14),0.1,-0.04,DK,null,0.6);
    for(const u of[w*0.15,w*0.3]){R.tube([[u,H,0.1],[u,H+0.13,0.1]],0.045,10,'#c8bc94');R.tube([[u,H+0.13,0.1],[u,H+0.17,0.1]],0.06,10,GY);}}
  else{two(DK,0.06,0.05);const wl=Math.min(0.62,w*0.3);wiper(w*0.28,-1,wl,0.0);wiper(w*0.72,1,wl,0.0);mirror('tall');Tp.box(-0.02,w+0.02,yt+0.05,yt+0.1,-0.02,0.1,dk);
    // 屋根のふちに、縫い目のある布の巻き束を帯で留め、真ん中に丸い灯り
    const R=pkit((u,v,o)=>A(u,v,o),out),yr=H+0.2,rr=0.17,oc=ot+0.02,n=Math.max(4,Math.round(w*4)),FC='#8a7a58';for(let q=0;q<n;q++){const u0=0.04+(w-0.08)*q/n,u1=0.04+(w-0.08)*(q+1)/n,um=(u0+u1)/2;R.tube([[u0+0.005,yr,oc],[u0+0.03,yr,oc]],rr*0.9,12,shadeHex(FC,0.8));R.tube([[u0+0.03,yr,oc],[u1-0.005,yr,oc]],rr*(1+(q%2)*0.04),12,shadeHex(FC,0.95+(q%3)*0.05));}
    for(const u of[w*0.1,w*0.34,w*0.66,w*0.9]){R.tube([[u-0.025,yr,oc],[u+0.025,yr,oc]],rr*1.09,12,'#4a3a28');R.pan(u-0.035,u+0.035,yr-0.04,yr+0.04,0.01,oc+rr,oc+rr+0.03,CH);}for(const u of[0.04,w-0.04])R.tube([[u-0.02,yr,oc],[u+0.02,yr,oc]],rr*0.55,10,shadeHex(FC,0.65));
    R.box(w/2-0.05,w/2+0.05,H,yr+0.2,oc+0.1,oc+0.22,DK);R.poly(R.ci(w/2,yr+0.12,0.17,18),oc+0.12,oc+0.3,DK);R.lamp(w/2,yr+0.12,oc+0.3,0.145,{bolts:8});for(const u of[w*0.06,w*0.94]){R.pan(u-0.07,u+0.07,yt+0.12,yt+0.24,0.03,ot+0.05,ot+0.12,DK);R.box(u-0.05,u+0.05,yt+0.145,yt+0.215,ot+0.12,ot+0.13,AM,{em:1,glow:0.5});}}
  return out;}
{const _c=cabfParts;cabfParts=function(it,out,W2,base,d){const st=it.cf!=null?it.cf:CFG.cabf;if(!W4F[st])return _c.apply(this,arguments);
  for(let a=0;a<d.w;a++){const t=l2g(it,a+0.5,0.5),n=l2g(it,a+0.5,-0.5);if(!isRoom(it.lv||0,Math.floor(t[0]),Math.floor(t[1]))||isRoom(it.lv||0,Math.floor(n[0]),Math.floor(n[1])))return;}
  const n0=out.length;w4Front(out,(u,y,o)=>{const w=W2(u,-0.1-o);return[w[0],base+y,w[1]];},d.w,st);endsPost('C',out,n0,it.cpc||undefined);for(let q=n0;q<out.length;q++){out[q].item=it.id;out[q].cabf=1;}};}
{const _t=endsThumb;endsThumb=function(gk,st){if(gk!=='C'||!W4F[st])return _t.apply(this,arguments);const key='w4f_'+st;if(THUMB[key])return THUMB[key];try{const P=[boxPart(-0.6,0,-1.2,0,CABH,1.2,CAB)];w4Front(P,(u,y,o)=>[o,y,1.2-u],2.4,st);return THUMB[key]=thumbFromParts(P,0,0.6,0);}catch(e){console.error(e);return null;}};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-cabf]').forEach(b=>{const st=b.dataset.cabf;if(!W4F[st]||b.querySelector('img'))return;const u=endsThumb('C',st),ic=b.querySelector('div');if(u&&ic)ic.outerHTML=`<img src="${u}">`;});};}
/* ---- 3 タイヤをまたぐ一体フェンダー（タイヤの泥よけの仲間。同じ側で並ぶ同じ種類のタイヤの間を、下の帯でつなぐ） ---- */
const FDK={fd_one:'一体・台形の縁',fd_lip:'一体・丸と太い管',fd_ang:'一体・角ばり',fd_riv:'一体・鋲打ち'},FDM=new Map();
for(const [k,n] of Object.entries(FDK)){GEARC.FA[k]=GEARC.FA.round;GEARL.FA[k]=n;}
// 形は、タイヤの中心が原点・外側が +z・前が +x。gap＝車体までのすき間、f・b＝前・後ろへ帯を伸ばす長さ（0なら帯なし）
function fdParts(P,k,R,w,gap,f,b,fx,up){up=up==null?0.3:up;const {GY,DK,BK,CH,AM}=W4,body=shadeHex(CAB,1.0),col=k==='fd_riv'?'#74725e':body,zi=-w/2-gap,zo=w/2+Math.min(0.22,R*0.12),e=R*0.1;
  // 縁の通り道（外側の線）：角を丸めた多角形
  const V={fd_one:[[1.74,-0.16],[1.42,0.3],[0.88,1.44],[-0.88,1.44],[-1.42,0.3],[-1.74,-0.16]],fd_ang:[[1.54,-0.14],[1.46,0.7],[0.94,1.4],[-0.94,1.4],[-1.46,0.7],[-1.54,-0.14]],fd_riv:[[1.64,-0.06],[1.36,0.82],[0.96,1.42],[-0.96,1.42],[-1.36,0.82],[-1.64,-0.06]]}[k];
  let A=[];if(k==='fd_lip'){for(let q=0;q<=32;q++){const t=(-9+198*q/32)*Math.PI/180;A.push([Math.cos(t)*1.46,Math.sin(t)*1.46]);}}
  else{const rr=k==='fd_one'?0.34:0.12;V.forEach((p,i)=>{if(!i||i===V.length-1){A.push(p);return;}const u=(q)=>{const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d);const r=Math.min(rr,l*0.45);return[p[0]+d[0]/l*r,p[1]+d[1]/l*r];},s=u(V[i-1]),t=u(V[i+1]);for(let q=0;q<=4;q++){const z=q/4;A.push([(1-z)*(1-z)*s[0]+2*z*(1-z)*p[0]+z*z*t[0],(1-z)*(1-z)*s[1]+2*z*(1-z)*p[1]+z*z*t[1]]);}});}
  const th=k==='fd_one'?0.36:k==='fd_lip'?0.34:0.3; // 縁の幅（半径に対する割合）
  const N=A.map((p,i)=>{const a=A[Math.max(0,i-1)],c=A[Math.min(A.length-1,i+1)],d=[c[0]-a[0],c[1]-a[1]],l=Math.hypot(...d);return[-d[1]/l,d[0]/l];}); // 内向き
  let pts=A.map((p,i)=>({o:[p[0]*R,p[1]*R],i:[(p[0]+N[i][0]*th)*R,(p[1]+N[i][1]*th)*R]}));
  const ys=A[0][1]*R,sh=R*(k==='fd_one'?0.3:0.24);
  if(k!=='fd_lip'){const ext=(s,len)=>{const x0=A[0][0]*R*s,x1=s*Math.max(A[0][0]*R+0.02,len);return[{o:[x0+s*0.04*R,ys],i:[x0-s*0.02*R,ys-sh]},{o:[x1,ys],i:[x1,ys-sh]}];};
    if(f>0&&f>A[0][0]*R+0.1)pts=[...ext(1,f).reverse(),...pts];if(b>0&&b>A[0][0]*R+0.1)pts=[...pts,...ext(-1,b)];}
  // 断面：車体側 → 上の面 → 面取り → 外の面 → 折り返し → 内側の暗い面
  const sec=q=>{const L_=(t)=>[q.o[0]+(q.i[0]-q.o[0])*t,q.o[1]+(q.i[1]-q.o[1])*t];const a=L_(0),c=L_(0.28),m=L_(0.9),d=L_(1);return[[...a,zi],[...a,zo-e],[...L_(0.08),zo-e*0.35],[...c,zo],[...m,zo],[...d,zo-e*0.4],[...d,zo-e*1.6],[...L_(0.55),zi]];};
  const S=pts.map(sec),F=[],F2=[],cen=q=>[(pts[q].o[0]+pts[q].i[0])/2,(pts[q].o[1]+pts[q].i[1])/2,(zi+zo)/2];
  for(let i=0;i<S.length-1;i++){const r0=cen(i),r1=cen(i+1),rf=[(r0[0]+r1[0])/2,(r0[1]+r1[1])/2,r0[2]];for(let j=0;j<7;j++){const c=j>=5?BK:(j===4||(k==='fd_lip'&&j===3&&false))?shadeHex(col,0.8):j===0?shadeHex(col,1.04):col;(j>=5?F2:F).push(polyFace([S[i][j],S[i][j+1],S[i+1][j+1],S[i+1][j]],c,rf));}}
  for(const i of[0,S.length-1])F.push(polyFace(S[i],shadeHex(col,0.85),cen(i?i-1:1)));P.push(partOf(F),partOf(F2));
  const K=pkit((u,v,o)=>[u,v,zo+o],P),T=pkit((u,v,o)=>[u,A.reduce((m,p)=>Math.max(m,p[1]),0)*R+o,v],P),bs=clamp(R*0.028,0.016,0.05);
  // 縁に沿って等間隔に打つ
  const along=(t,st,fn)=>{let acc=st*0.5;for(let i=0;i<pts.length-1;i++){const p=[0,1].map(m=>pts[i].o[m]+(pts[i].i[m]-pts[i].o[m])*t),q=[0,1].map(m=>pts[i+1].o[m]+(pts[i+1].i[m]-pts[i+1].o[m])*t),l=Math.hypot(q[0]-p[0],q[1]-p[1]);while(acc<l){const z=acc/l;fn(p[0]+(q[0]-p[0])*z,p[1]+(q[1]-p[1])*z,(q[0]-p[0])/l,(q[1]-p[1])/l);acc+=st;}acc-=l;}};
  along(k==='fd_riv'?0.45:0.42,R*(k==='fd_riv'?0.17:0.3),(x,y)=>K.bolt(x,y,0,bs*(k==='fd_riv'?1.25:1),k==='fd_riv'?'#9a9880':undefined));
  if(k==='fd_riv')along(0.82,R*0.17,(x,y)=>K.bolt(x,y,0,bs,'#5a5848'));
  // 縁の継ぎ目と、上の面の継ぎ目・ボルト
  if(k!=='fd_lip')for(const s of[-1,1]){T.box(s*R*0.42-0.006,s*R*0.42+0.006,zi+0.02,zo-e,-0.004,0.004,DK);for(const z of[0.2,0.5,0.8])T.bolt(s*R*0.52,zi+(zo-e-zi)*z,0,bs);}
  if(k==='fd_lip'){ // 灰色の帯を縁に巻き、足元に留めの台、間を太い管でつなぐ
    for(let i=0;i<A.length-1;i++){const m=(p,n,t)=>[(p[0]+n[0]*t)*R,(p[1]+n[1]*t)*R];const q=[m(A[i],N[i],0.21),m(A[i+1],N[i+1],0.21),m(A[i+1],N[i+1],0.36),m(A[i],N[i],0.36)];K.poly(q,-0.02,R*0.045,'#9aa0a6');if(i%5===2)K.bolt((q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2,R*0.045,bs,'#6a6e72');}
    for(const s of[-1,1]){const len=s>0?f:b,x0=s*A[0][0]*R*0.94;K.pan(x0-R*0.13,x0+R*0.13,ys-R*0.2,ys+R*0.12,R*0.05,-R*0.25,R*0.07,'#8a9096',null,0.88);K.bolt(x0,ys-R*0.04,R*0.07,bs*1.6);
      if(len>0&&Math.abs(len)>A[0][0]*R+0.1){const y=ys-R*0.04,r=R*0.13,z=-R*0.14;K.tube([[x0,y,z],[s*len,y,z]],r,12,'#9aa0a6');for(let x=A[0][0]*R+R*0.3;x<len-0.05;x+=R*0.8){K.tube([[s*(x-R*0.05),y,z],[s*(x+R*0.05),y,z]],r*1.16,12,'#70767c');K.box(s*x-R*0.04,s*x+R*0.04,y+r*0.4,y+r*1.5,z-R*0.2,z,DK);K.bar([s*x,y,z],[s*x,ys+up,zi-zo+0.02],R*0.08,DK);K.box(s*x-R*0.09,s*x+R*0.09,ys+up-R*0.1,ys+up+R*0.06,zi-zo,zi-zo+0.04,GY);}
        K.box(s*(A[0][0]*R+R*0.1),s*len,y+r*0.85,y+r*1.02,z-r*0.5,z+r*0.5,'#5a5e62');for(let x=A[0][0]*R+R*0.16;x<len;x+=R*0.1)K.box(s*x-R*0.018,s*x+R*0.018,y+r*1.02,y+r*1.09,z-r*0.46,z+r*0.46,'#84898e');}}}
  else for(const s of[-1,1]){const len=s>0?f:b,x0=A[0][0]*R;if(!(len>x0+0.1)){if(k==='fd_one'||k==='fd_ang'){K.pan(s*x0*0.97-R*0.1,s*x0*0.97+R*0.1,ys-R*0.05,ys+R*0.09,R*0.03,0,R*0.04,GY);K.bolt(s*x0*0.97,ys+R*0.02,R*0.04,bs);}continue;}
    const U=(u,v)=>[s*u,v],D=(u0,u1,v0,v1,o0,o1,c)=>K.box(s*u0,s*u1,v0,v1,o0,o1,c);
    // 帯の上の踏み板の筋と、下の継ぎ目・小さな札
    for(let x=x0+R*0.1;x<len-0.02;x+=R*0.11)P.push(boxPart(Math.min(s*x,s*(x+R*0.05)),ys,zi+0.05,Math.max(s*x,s*(x+R*0.05)),ys+R*0.014,zo-e*1.2,k==='fd_ang'?'#5c5f62':shadeHex(col,0.88)));
    // 車体の底から帯をつる支え（台座と斜めの梁）
    for(let x=x0+R*0.35;x<len-0.05;x+=Math.max(0.7,R*0.8)){P.push(beamPart([s*x,ys+0.01,zi+(zo-zi)*0.28],[s*x,ys+up*0.8,zi+0.03],R*0.06,hx(DK)),beamPart([s*x,ys-sh*0.5,zi+0.04],[s*x,ys+up,zi+0.04],R*0.09,hx(GY)));}
    D(x0+R*0.08,len,ys-sh*0.66,ys-sh*0.62,0,0.004,DK);D(x0+R*0.35,x0+R*0.5,ys-sh*0.55,ys-sh*0.35,0,0.012,shadeHex(col,0.7));
    if(k==='fd_ang'){K.tube([[...U(x0+R*0.1,ys-sh*0.9),R*0.02],[...U(len,ys-sh*0.9),R*0.02]],R*0.05,8,GY);}}
  if(k==='fd_one'||k==='fd_ang'){ // 前の縁の暗い切れ込みと、後ろ寄りの帯の上の丸い灯り
    const s=fx||1,y=(A[Math.floor(A.length/2)][1]-th*0.46)*R;K.pan(s*R*0.02-R*0.0,s*R*0.02+R*0.56,y-R*0.055,y+R*0.055,R*0.05,0,R*0.03,DK);for(let q=0;q<5;q++)K.box(s*R*0.02+R*(0.06+q*0.095),s*R*0.02+R*(0.11+q*0.095),y-R*0.03,y+R*0.03,R*0.03,R*0.045,GY);
    const back=s>0?b:f;if(back>A[0][0]*R+R*0.4){const x=-s*(A[0][0]*R+R*0.18),yl=ys+R*0.13;K.tube([[x,yl,-R*0.34],[x,yl,-R*0.02]],R*0.12,12,col);K.lamp(x,yl,-R*0.02,R*0.095,{rim:DK});}
    const x1=s*A[0][0]*R*0.9;K.lamp(x1+s*R*0.02,ys+R*0.28,0,R*0.05,{col:AM,rim:GY});}}
const fdOn=k=>!!FDK[k];
function fdDraw(VM,q,TP,paint,dy){const k=q.p.fa,{x,zc,s,R,w}=q,gap=q.under?0.3:Math.max(0.05,Math.abs(zc-s*w/2-q.edge));let f=0,b=0;
  for(const o of TP){if(o===q||o.s!==s||!o.p||o.p.fa!==k||o.under!==q.under||Math.abs(o.zc-zc)>0.8)continue;const d=o.x-x;if(Math.abs(d)<(R+o.R)*1.3||Math.abs(d)>14)continue;if(d>0)f=f?Math.min(f,d):d;else b=b?Math.min(b,-d):-d;}
  const up=clamp(effClear()+0.12-(R+(k==='fd_one'?-0.16:k==='fd_lip'?-0.22:k==='fd_ang'?-0.14:-0.06)*R),0.03,R*2);const rd=v=>Math.round(v*100)/100,key=[k,rd(R),rd(w),rd(gap),rd(f/2),rd(b/2),rd(up),CAB,FRONT].join();let m=FDM.get(key);
  if(!m){if(FDM.size>60)FDM.clear();const P=[];fdParts(P,k,R,w,gap,f/2,b/2,FRONT,up);m=mkMesh();fillMesh(m,P,{});FDM.set(key,m);}
  // フェンダーは車体に留まったまま。タイヤが大きく上がったときだけ当たらないよう一緒に上げる
  drawMesh(m,M4.mul(VM,M4.mul(M4.tr(x,R+Math.max(0,dy-R*0.1),zc),s<0?M4.mz():M4.id())),{paint});}
{const _g=gearIcon;gearIcon=function(g,k){if(g!=='FA'||!fdOn(k))return _g.apply(this,arguments);const key='fd_i_'+k;if(THUMB[key])return THUMB[key];try{const P=[];fdParts(P,k,1,0.7,0.1,0,2.4,1);return THUMB[key]=thumbFromParts(P,-0.5,0.5,0);}catch(e){console.error(e);return null;}};}
/* ---- 4 乗り降りのドア（大きいハッチの仲間＝本物の出入り口。幅1〜3マス） ---- */
const W4D={wh_cab:'三角窓のドア',wh_round:'大窓のドア',wh_twin:'両開きのドア',wh_bolt:'鋲打ちのドア',wh_bus:'バスの乗降ドア'};
{const col=()=>shadeHex(CAB,1.02),{CH,GY,DK,BK,RB,RD}=W4;
  const fr=(d,hd,jw)=>{d.jamb(0,jw,shadeHex(CAB,0.86));d.jamb(d.Lw-jw,d.Lw,shadeHex(CAB,0.86));d.head(hd,shadeHex(CAB,0.86));},kit=(d,pn)=>pkit((u,v,o)=>d.P3(u,d.to+o,v),pn.p);
  const glass=(K,u0,u1,v0,v1,r,o)=>{K.pan(u0,u1,v0,v1,r,o,o+0.008,'#26343e',{win:true});const w=u1-u0,h=v1-v0;K.poly([[u0+w*0.14,v0+h*0.1],[u0+w*0.32,v0+h*0.1],[u0+w*0.62,v1-h*0.1],[u0+w*0.44,v1-h*0.1]],o+0.008,o+0.01,'#6f93a8');K.poly([[u0+w*0.42,v0+h*0.1],[u0+w*0.48,v0+h*0.1],[u0+w*0.78,v1-h*0.1],[u0+w*0.72,v1-h*0.1]],o+0.008,o+0.01,'#8fb2c4');};
  // 窓：車体色の段 → 黒いゴムの縁 → ガラス
  const win=(K,u0,u1,v0,v1,r,o)=>{K.frame(u0-0.05,u1+0.05,v0-0.05,v1+0.05,r+0.04,0.035,o-0.005,o+0.018,shadeHex(CAB,0.9));K.frame(u0-0.015,u1+0.015,v0-0.015,v1+0.015,r+0.01,0.045,o,o+0.035,RB);glass(K,u0+0.02,u1-0.02,v0+0.02,v1-0.02,r*0.8,o);};
  const hinge=(K,u,v,s,o,big,z)=>{const h=big||0.07;z=z||1;K.tube([[u,v-h,o+0.03],[u,v+h,o+0.03]],0.026,8,GY);K.tube([[u,v-h*0.3,o+0.03],[u,v+h*0.3,o+0.03]],0.032,8,DK);K.pan(Math.min(u,u+s*0.17*z),Math.max(u,u+s*0.17*z),v-h*0.7,v+h*0.7,0.02,o,o+0.022,GY);if(z>0.6)K.bolt(u+s*0.07,v,o+0.022,0.016);K.bolt(u+s*0.13*z,v,o+0.022,0.016);};
  const handle=(K,u,v,s,o)=>{K.pan(u-0.1,u+0.1,v-0.045,v+0.045,0.03,o,o+0.014,DK);K.tube([[u-0.075,v,o+0.014],[u-0.075,v,o+0.05],[u+0.075,v,o+0.05],[u+0.075,v,o+0.014]],0.017,8,CH);K.poly(K.ci(u+s*0.085,v-0.085,0.022,10),o,o+0.014,CH);};
  const leaf=(d,u0,u1,hd,sx,fn)=>{const pn={p:[],g:[]},K=kit(d,pn),w=u1-u0;{const O=pkit((u,v,o)=>d.P3(u,d.to+o,v),d.out);O.frame(u0-0.012,u1+0.012,0.03,hd+0.0,0.1,0.03,-0.03,0.012,DK);}d.S(pn.p,u0+0.01,u1-0.01,d.mid-0.04,d.to-0.01,0.05,hd-0.015,shadeHex(CAB,0.75));K.pan(u0+0.012,u1-0.012,0.05,hd-0.02,0.1,-0.015,0.03,col(),null,0.985);fn(K,u0,u1,w,sx>0?u0:u1,sx,0.03);d.emit(pn,'rot',d.swing(sx,1)*1.6,sx>0?u0:u1,d.to+0.03);};
  const riv=(K,u0,u1,v0,v1,o,st)=>{const a=0.05,nu=Math.max(2,Math.round((u1-u0)/st)),nv=Math.round((v1-v0)/st);for(const v of[v0+a,v1-a])K.bolts(u0+a+0.05,v,u1-a-0.05,v,o,nu,0.019);for(const u of[u0+a,u1-a])K.bolts(u,v0+a+0.06,u,v1-a-0.06,o,nv,0.019);};
  const each=(d,jw,hd,fn)=>{if(d.Lw>1.5){const m=d.Lw/2;leaf(d,jw,m-0.005,hd,1,fn);leaf(d,m+0.005,d.Lw-jw,hd,-1,fn);}else leaf(d,jw,d.Lw-jw,hd,1,fn);};
  const step=(d)=>{const K=pkit((u,v,o)=>d.P3(u,d.to+o,v),d.out);K.box(0.04,d.Lw-0.04,0.0,0.045,0,0.07,GY);for(let u=0.08;u<d.Lw-0.08;u+=0.07)K.box(u,u+0.035,0.045,0.053,0.01,0.065,'#8a8e90');return K;};
  Object.assign(DOORX,{
    wh_cab(d){const jw=0.06,hd=2.12;fr(d,hd,jw);const O=step(d);O.box(0,d.Lw,hd+0.02,hd+0.05,0,0.06,shadeHex(CAB,0.8));each(d,jw,hd,(K,u0,u1,w,h,s,o)=>{const a=h+s*0.12,b=h+s*(w-0.1),v0=1.2,v1=hd-0.16,X=t=>a+(b-a)*t;
        // 前上がりの台形の窓。黒い縁と、ちょうつがい側の三角窓
        const q=(e)=>[[X(0)+s*e*1.1,v0+e],[X(1)-s*e,v0+e],[X(1)-s*e,v1-e],[X(0.34)+s*e*0.6,v1-e]];K.ring(q(-0.05),q(-0.01),o-0.005,o+0.016,shadeHex(CAB,0.88));K.ring(q(-0.015),q(0.04),o,o+0.034,RB);K.poly(q(0.035),o,o+0.008,'#26343e',{win:true});
        const p=0.46;K.bar([X(p),v0+0.02,o+0.02],[X(p)+s*0.0,v1-0.02,o+0.02],0.035,RB);K.bar([X(p)-s*0.03,v0+0.05,o+0.026],[X(p)-s*0.03,v1-0.05,o+0.026],0.014,CH);K.poly([[X(0.56),v0+0.07],[X(0.66),v0+0.07],[X(0.86),v1-0.07],[X(0.76),v1-0.07]],o+0.008,o+0.01,'#6f93a8');K.pan(Math.min(X(0.38),X(0.43)),Math.max(X(0.38),X(0.43)),v0+0.12,v0+0.2,0.01,o+0.01,o+0.04,CH);
        K.frame(u0+0.09,u1-0.09,0.2,1.06,0.1,0.022,o-0.004,o+0.014,shadeHex(CAB,0.86));K.box(u0+0.02,u1-0.02,1.12,1.14,o,o+0.012,shadeHex(CAB,0.8));
        const m=(u0+u1)/2-s*w*0.12,y=0.78;K.poly([[m-0.085,y+0.08],[m-0.075,y-0.03],[m,y-0.12],[m+0.075,y-0.03],[m+0.085,y+0.08]],o,o+0.02,RD);K.poly([[m-0.06,y+0.055],[m-0.05,y-0.02],[m,y-0.08],[m+0.05,y-0.02],[m+0.06,y+0.055]],o+0.02,o+0.026,'#3a3030');K.box(m-0.03,m+0.03,y-0.005,y+0.02,o+0.026,o+0.03,'#e0d8c0');
        handle(K,b-s*0.08,0.98,s,o);for(const v of[0.36,0.96])hinge(K,h+s*0.02,v,s,o);riv(K,u0,u1,0.06,1.12,o,0.16);K.pan((u0+u1)/2-w*0.25,(u0+u1)/2+w*0.25,0.28,0.5,0.04,o,o+0.018,shadeHex(CAB,0.94));K.grip((u0+u1)/2-0.06,0.39,(u0+u1)/2+0.06,0.39,o+0.018,0.03,0.012);});},
    wh_bus(d){const jw=0.05,hd=2.22;fr(d,hd,jw);step(d);each(d,jw,hd,(K,u0,u1,w,h,s,o)=>{K.frame(u0+0.02,u1-0.02,0.86,hd-0.06,0.05,0.05,o-0.004,o+0.014,RB);K.pan(u0+0.03,u1-0.03,0.87,hd-0.07,0.04,o-0.004,o+0.006,'#16181a');K.frame(u0+0.1,u1-0.1,1.0,hd-0.2,0.05,0.025,o,o+0.024,DK);glass(K,u0+0.12,u1-0.12,1.02,hd-0.22,0.04,o+0.006);
        K.box(u0+0.02,u1-0.02,0.13,0.2,o,o+0.022,DK);K.box(u0+0.02,u1-0.02,0.157,0.173,o+0.022,o+0.027,'#4a4e50');const b=h+s*(w-0.17);K.pan(b-0.07,b+0.07,0.62,0.74,0.02,o,o+0.012,DK);K.pan(b-0.05,b+0.05,0.645,0.72,0.015,o+0.012,o+0.016,'#0c0d0e');K.box(b-0.045,b+0.045,0.695,0.715,o+0.012,o+0.035,CH);K.poly(K.ci(b+s*0.11,0.68,0.02,10),o,o+0.012,CH);});},
    wh_round(d){const jw=0.07,hd=2.16;fr(d,hd,jw);const O=step(d);O.frame(-0.02,d.Lw+0.02,-0.02,hd+0.08,0.16,0.06,-0.01,0.05,shadeHex(CAB,0.94));O.box(0.1,d.Lw-0.1,hd+0.07,hd+0.1,0,0.09,'#9a5a3c');each(d,jw,hd,(K,u0,u1,w,h,s,o)=>{
        K.frame(u0+0.06,u1-0.06,0.12,hd-0.08,0.14,0.02,o-0.004,o+0.014,shadeHex(CAB,0.86));win(K,u0+0.17,u1-0.17,1.04,hd-0.2,0.12,o);const gw=u1-u0-0.34,gx=(u0+u1)/2+gw*0.12;K.pan(gx-0.04,gx+0.04,1.26,1.52,0.03,o+0.008,o+0.03,DK);K.pan(gx-0.018,gx+0.018,1.31,1.47,0.015,o+0.03,o+0.05,GY);
        for(const [v,hh] of[[0.8,0.1],[0.62,0.1]]){K.pan(u0+0.2,u1-0.2,v,v+hh,0.045,o,o+0.022,shadeHex(CAB,1.06),null,0.94);}K.pan(u0+0.18,u1-0.18,0.2,0.54,0.06,o,o+0.02,shadeHex(CAB,0.95));K.frame(u0+0.18,u1-0.18,0.2,0.54,0.06,0.02,o+0.015,o+0.032,shadeHex(CAB,0.82));
        for(const v of[0.5,0.72,1.5])hinge(K,h+s*0.02,v,s,o,0.085);const e=h+s*(w-0.07);for(const [v,c] of[[1.48,'#9a5a3c'],[0.98,GY]]){K.pan(e-0.05,e+0.05,v-0.13,v+0.13,0.02,o,o+0.04,c,null,0.9);K.bolt(e,v+0.08,o+0.04,0.016);K.bolt(e,v-0.08,o+0.04,0.016);}K.tube([[e,0.98,o+0.04],[e,0.98,o+0.075],[e-s*0.02,0.78,o+0.075]],0.018,8,CH);
        for(const u of[u0+0.1,u1-0.1])for(const v of[0.2,0.95,hd-0.14]){K.poly(K.ci(u,v,0.03,10),o,o+0.01,DK);K.bolt(u,v,o+0.01,0.016);}});},
    wh_twin(d){const jw=0.05,hd=2.1,m=d.Lw/2;fr(d,hd,jw);step(d);const fn=(K,u0,u1,w,h,s,o)=>{const e=Math.min(0.1,w*0.2);win(K,u0+e,u1-e,1.16,hd-0.14,0.06,o);K.frame(u0+0.04,u1-0.04,0.12,1.04,0.05,0.016,o-0.004,o+0.012,shadeHex(CAB,0.86));
        const hx_=h+s*(w-Math.min(0.14,w*0.28));handle(K,hx_,0.92,s,o);for(const v of[0.3,1.02,1.62])hinge(K,h+s*0.015,v,s,o,0.06,v>1.1?Math.min(1,w/1.1):Math.min(1,w/0.7));riv(K,u0,u1,0.06,hd-0.03,o,0.2);
        K.tube([[h+s*0.06,1.1,o+0.045],[h+s*(w-0.03),1.1,o+0.045]],0.02,8,GY);for(const t of[0.2,0.8]){const u=h+s*w*t;K.pan(u-0.035,u+0.035,1.06,1.14,0.015,o,o+0.04,CH);}};
      leaf(d,jw,m-0.005,hd,1,fn);leaf(d,m+0.005,d.Lw-jw,hd,-1,fn);},
    wh_bolt(d){const jw=0.07,hd=2.08;fr(d,hd,jw);const O=step(d);for(const u of[0.03,d.Lw-0.03]){O.grip(u,0.95,u,1.4,0,0.07,0.018,CH);}each(d,jw,hd,(K,u0,u1,w,h,s,o)=>{{const p=h+s*0.34,q=h+s*(w-0.11);win(K,Math.min(p,q),Math.max(p,q),1.3,hd-0.16,0.08,o);}
        K.poly([[u0+0.08,0.1],[u1-0.08,0.1],[u1-0.08,1.14],[u0+0.08,1.14]],o,o+0.014,shadeHex(CAB,0.94));K.box(u0+0.1,u1-0.1,0.62,0.635,o+0.014,o+0.018,DK);riv(K,u0+0.05,u1-0.05,0.08,1.16,o+0.014,0.13);
        for(const v of[0.28,0.62,0.96,1.36,1.78]){hinge(K,h+s*0.01,v,s,o+0.012,0.055);K.bar([h+s*0.1,v,o+0.04],[h+s*0.25,v,o+0.03],0.03,GY);K.bolt(h+s*0.235,v,o+0.045,0.018);}
        const e=h+s*(w-0.13);for(const v of[0.45,1.0]){K.pan(e-0.06,e+0.06,v-0.07,v+0.07,0.03,o+0.012,o+0.035,GY);K.tube([[e,v,o+0.035],[e,v,o+0.07],[e-s*0.16,v-0.02,o+0.07]],0.019,8,CH);}K.pan(e-0.05,e+0.05,0.68,0.84,0.025,o+0.012,o+0.028,DK);K.pan(e-0.025,e+0.025,0.71,0.81,0.015,o+0.028,o+0.05,CH);
        K.box((u0+u1)/2-0.08,(u0+u1)/2+0.1,0.74,0.77,o+0.014,o+0.018,'#5a3a20');K.box((u0+u1)/2-0.08,(u0+u1)/2+0.05,0.69,0.71,o+0.014,o+0.018,'#5a3a20');});}});}
Object.assign(WHDOORS,W4D);Object.assign(DOORSTYLES,W4D);for(const [st,n] of Object.entries(W4D))EDGET['eDoor_'+st]={name:n,t:'door',st,tabs:['屋外'],ext:1,whDoor:1};
/* ---- 5 屋根の荷台（パイプのかご）。「取り付け」→「付属品」。床をドラッグで囲む。幌と同じ入れ物（CFG.horo）に rk_ の名前で入れる ---- */
const RKN={rk_cage:'パイプのかご',rk_two:'曲げた管',rk_truss:'筋かいの骨組み'};const RK0=()=>({hm:0.7});let RKSEL=RK0();
Object.assign(HOROS,RKN);const isRk=r=>!!(r&&RKN[r.s]);
for(const [k,n] of Object.entries(RKN))PAINT['rack_'+k]={name:n,col:'#9aa0a6',v:k,horo:1,floor:1,rack:1};
PAINT.rackFit={name:'荷台の高さを合わせる',col:'#9aa0a6',v:'fit',horo:1,floor:1,rack:1};PAINT.rackDel={name:'荷台の撤去',col:'#c44',v:'del',horo:1,floor:1,rack:1};
function rkBuild(r,out){const {GY,DK,CH}=W4,i0=Math.min(r.i0,r.i1),i1=Math.max(r.i0,r.i1)+1,j0=Math.min(r.j0,r.j1),j1=Math.max(r.j0,r.j1)+1,y0=lvY(r.k|0)+0.02,H=clamp(+r.hm||0.7,0.3,2),A=(i1-i0)-0.16,B=(j1-j0)-0.16,X0=i0-L/2+0.08,Z0=j0-W/2+0.08,c=r.c;
  // 床の上の点（前後 x・左右 z・高さ y）。前は FRONT の側
  const P=(x,z,y)=>[FRONT>0?X0+x:X0+A-x,y0+y,Z0+z],R=Math.min(0.28,A*0.2,B*0.2);
  const tb=(ps,rr,col,n)=>{for(let i=0;i<ps.length-1;i++)out.push(wcyl(P(...ps[i]),P(...ps[i+1]),rr,n||8,col));},bx=(x0,x1,z0_,z1_,y1,y2,col,op)=>{const a=P(x0,z0_,y1),b=P(x1,z1_,y2);out.push(boxPart(Math.min(a[0],b[0]),a[1],a[2],Math.max(a[0],b[0]),b[1],b[2],col,op));};
  // 角の丸い四角の輪を、距離で辿れるようにする
  const loop=[];{const q=(cx,cz,g)=>{for(let k=0;k<=5;k++){const t=(g+90*k/5)*Math.PI/180;loop.push([cx+Math.cos(t)*R,cz+Math.sin(t)*R]);}};q(A-R,R,-90);q(A-R,B-R,0);q(R,B-R,90);q(R,R,180);loop.push(loop[0]);}
  const D=[0];for(let i=1;i<loop.length;i++)D.push(D[i-1]+Math.hypot(loop[i][0]-loop[i-1][0],loop[i][1]-loop[i-1][1]));const T=D[D.length-1],at=s=>{s=((s%T)+T)%T;let i=0;while(i<D.length-2&&D[i+1]<s)i++;const t=(s-D[i])/(D[i+1]-D[i]||1);return[loop[i][0]+(loop[i+1][0]-loop[i][0])*t,loop[i][1]+(loop[i+1][1]-loop[i][1])*t];};
  // 前の高い段と後ろの低い段。間は斜めに下りる
  const xs=A*0.5,hi=H,lo=H*(r.s==='rk_truss'?1:0.55),hy=x=>r.s==='rk_truss'?H:x>xs+0.16?hi:x<xs-0.16?lo:lo+(hi-lo)*(x-xs+0.16)/0.32;
  const rail=(f,rr,col)=>{const n=Math.ceil(T/0.16);let a=at(0),pa=[a[0],a[1],f(a[0])];const bps=[...Array(n)].map((_,q)=>T*(q+1)/n);for(const s of bps){const b=at(s),pb=[b[0],b[1],f(b[0])];tb([pa,pb],rr,col);pa=pb;}};
  const bt=r.s==='rk_cage'?0.16:0.12,mc=c||(r.s==='rk_cage'?'#a2a8ae':r.s==='rk_two'?'#5c636b':'#8a9098'),dk=shadeHex(mc,0.7);
  // 床：縦の受けと横の桟、屋根に留める脚（台座・締め付けのボルト）
  for(const z of[B*0.2,B*0.5,B*0.8])tb([[0.03,z,bt],[A-0.03,z,bt]],0.026,dk);const ns=Math.max(2,Math.round(A/0.28));for(let q=0;q<=ns;q++){const x=0.06+(A-0.12)*q/ns;bx(x-0.035,x+0.035,0.03,B-0.03,bt+0.02,bt+0.04,shadeHex(mc,0.85));}
  const nf=Math.max(2,Math.round(A/1.3)+1);for(let q=0;q<nf;q++)for(const z of[0.0,B]){const x=R+(A-2*R)*q/(nf-1),s=z?1:-1;bx(x-0.08,x+0.08,z-0.06,z+0.06,0,0.03,DK);bx(x-0.04,x+0.04,z-0.035,z+0.035,0.03,bt,GY);bx(x-0.055,x+0.055,z-0.05,z+0.05,bt-0.05,bt+0.05,dk);for(const e of[-0.055,0.055])tb([[x+e,z+s*0.0,0.03],[x+e,z,0.05]],0.016,CH,6);}
  if(r.s==='rk_cage'){ // 絵 1293：上下の太い管の間に、斜めの棒を細かく並べる
    rail(x=>bt,0.045,mc);rail(x=>bt+hy(x)-0.02,0.045,mc);const st=0.21,n=Math.round(T/st);for(let q=0;q<n;q++){const a=at(q*T/n),b=at(q*T/n+0.1);tb([[a[0],a[1],bt],[b[0],b[1],bt+hy(b[0])-0.02]],0.02,shadeHex(mc,0.9),6);}
    for(let q=0;q<n;q+=3){const a=at(q*T/n+0.1);const y=bt+hy(a[0])-0.02;const a2=at(q*T/n+0.15);tb([[a[0],a[1],y],[a2[0],a2[1],bt+hy(a2[0])-0.02]],0.058,dk);}
    for(const z of[0,B]){tb([[xs+0.16,z,bt],[xs+0.16,z,bt+hi]],0.04,mc);tb([[xs-0.16,z,bt],[xs-0.16,z,bt+lo]],0.036,mc);}tb([[xs+0.16,0,bt+hi-0.02],[xs+0.16,B,bt+hi-0.02]],0.04,mc);
    // 高い段の横の真ん中に丸い灯り、前の下へ曲がる留めの管
    for(const s of[-1,1]){const K=pkit((u,v,o)=>P(u,s<0?-o:B+o,v),out),x=(xs+A)/2+0.1,rr=Math.min(0.15,hi*0.24);K.poly(K.ci(x,bt+hi*0.5,rr*1.2,18),0.0,0.08,dk);K.lamp(x,bt+hi*0.5,0.08,rr*0.95,{bolts:8,g:0.2,col:'#d8dcd8'});}
    for(const z of[R*0.9,B-R*0.9])tb([[A-0.02,z,bt],[A+0.12,z,bt-0.0],[A+0.16,z,bt-0.1],[A+0.16,z,-0.02]],0.045,mc);}
  else if(r.s==='rk_two'){ // 絵 1295：曲げた管を大きく間をあけて立てる。前は高い輪、後ろは低い手すり
    rail(x=>bt,0.034,mc);rail(x=>bt+lo*0.5,0.026,shadeHex(mc,0.92));
    const arch=(x0,x1,z,h,lean)=>{const e=Math.min(0.14,(x1-x0)*0.3),o=(z?1:-1)*lean;tb([[x0,z,bt],[x0+0.02,z+o*0.6,bt+h-e],[x0+e*0.5,z+o*0.9,bt+h-e*0.2],[x0+e,z+o,bt+h],[x1-e,z+o,bt+h],[x1-e*0.5,z+o*0.9,bt+h-e*0.2],[x1-0.02,z+o*0.6,bt+h-e],[x1,z,bt]],0.034,mc,9);};
    for(const z of[0,B]){const nh=Math.max(1,Math.round((A-xs-R)/1.2)),nl=Math.max(1,Math.round((xs-R)/1.4));for(let q=0;q<nh;q++){const w=(A-R-xs)/nh;arch(xs+q*w+0.03,xs+(q+1)*w-0.03,z,hi,-0.06);}for(let q=0;q<nl;q++){const w=(xs-R)/nl;arch(R+q*w+0.03,R+(q+1)*w-0.03,z,lo,0);}
      tb([[xs+0.05,z,bt+hi*0.55],[A-R-0.03,z,bt+hi*0.55]],0.024,mc);for(let q=0;q<2;q++){const a=xs+0.1+q*(A-R-xs)*0.5;tb([[a,z,bt],[a+(A-R-xs)*0.4,z,bt+hi*0.55]],0.02,dk,6);}}
    for(const x of[A,0]){const h=x?hi:lo,e=0.16;tb([[x,R,bt],[x,R,bt+h-e],[x,R+e*0.4,bt+h-e*0.2],[x,R+e,bt+h],[x,B-R-e,bt+h],[x,B-R-e*0.4,bt+h-e*0.2],[x,B-R,bt+h-e],[x,B-R,bt]],0.034,mc,9);for(let z=R+0.5;z<B-R-0.3;z+=0.6)tb([[x,z,bt],[x,z,bt+h]],0.024,mc);}
    for(const x of[xs]){tb([[x,0,bt],[x,0,bt+hi*0.8],[x,0.15,bt+hi],[x,B-0.15,bt+hi],[x,B,bt+hi*0.8],[x,B,bt]],0.034,mc,9);}
    for(const z of[0,B])for(const x of[R+0.05,xs,A-R-0.05]){bx(x-0.05,x+0.05,z-0.05,z+0.05,bt-0.045,bt+0.055,dk);const K=pkit((u,v,o)=>P(u,z?B+o:-o,v),out);K.bolt(x,bt,0.05,0.022);}}
  else{ // 絵 1291：上下の桁の間に筋かいを入れた骨組み。角に接ぎ板
    rail(x=>bt,0.04,mc);rail(x=>bt+H,0.04,mc);const pos=[];const bay=(len)=>Math.max(1,Math.round(len/0.62));
    const side=(f,len)=>{const n=bay(len);for(let q=0;q<=n;q++){const a=f(len*q/n);tb([[...a,bt],[...a,bt+H]],0.032,mc);const K0=P(a[0],a[1],bt),K1=P(a[0],a[1],bt+H);for(const k of[K0,K1])out.push(boxPart(k[0]-0.055,k[1]-0.055,k[2]-0.055,k[0]+0.055,k[1]+0.055,k[2]+0.055,dk));if(q<n){const b=f(len*(q+1)/n);tb([[...(q%2?a:b),bt],[...(q%2?b:a),bt+H]],0.022,shadeHex(mc,0.9),6);tb([[...(q%2?b:a),bt],[...(q%2?a:b),bt+H]],0.022,shadeHex(mc,0.82),6);}}};
    side(u=>[R+u,0],A-2*R);side(u=>[R+u,B],A-2*R);side(u=>[0,R+u],B-2*R);side(u=>[A,R+u],B-2*R);
    const n=bay(A-2*R);for(let q=0;q<=n;q++){const x=R+(A-2*R)*q/n;tb([[x,0,bt+H],[x,B,bt+H]],0.028,mc);if(q<n)tb([[x,q%2?0:B,bt+H],[x+(A-2*R)/n,q%2?B:0,bt+H]],0.02,dk,6);}}
}
{const _b=horoBuild;horoBuild=function(r,out){if(!isRk(r))return _b.apply(this,arguments);const n0=out.length;rkBuild(r,out);if(r.pp||r.dd)try{paintApply(out.slice(n0),Object.assign({c:r.pp?r.pp.c:[r.c||'#a2a8ae']},{p:r.pp?r.pp.p:'solid',d:r.dd||0}));}catch(e){}};}
{const _e=horoEdit;horoEdit=function(P,k,i0,i1,j0,j1){const hit=r=>(r.k|0)===k&&!(Math.max(r.i0,r.i1)<i0||Math.min(r.i0,r.i1)>i1||Math.max(r.j0,r.j1)<j0||Math.min(r.j0,r.j1)>j1);
  if(!P.rack){if(P.v!=='del'&&P.v!=='fit')return _e.apply(this,arguments);const rk=horoList().filter(isRk);CFG.horo=horoList().filter(r=>!isRk(r));const ok=_e.apply(this,arguments);CFG.horo=horoList().concat(rk);return ok;}
  const L0=horoList();if(P.v==='del'){const R=L0.filter(r=>!(isRk(r)&&hit(r)));if(R.length===L0.length){toast('囲んだ所に屋根の荷台がありません');return false;}CFG.horo=R;toast(`屋根の荷台を${L0.length-R.length}つ外しました`);return true;}
  if(P.v==='fit'){let n=0;for(const r of L0)if(isRk(r)&&hit(r)){r.hm=RKSEL.hm;n++;}if(!n){toast('囲んだ所に屋根の荷台がありません');return false;}CFG.horo=L0;toast(`屋根の荷台${n}つを高さ${RKSEL.hm}mにしました`);return true;}
  if(L0.length>=40){toast('屋根の荷台と幌は、合わせて40までです');return false;}if(i1-i0<1||j1-j0<1&&W>2){toast('2×2マス以上を囲んでください');return false;}
  L0.push({k,i0,j0,i1,j1,s:P.v,hm:RKSEL.hm,t:1});CFG.horo=L0;toast(`「${RKN[P.v]}」を付けました（${i1-i0+1}×${j1-j0+1}マス・高さ${RKSEL.hm}m）。中に積荷も置けます`);return true;};}
{const th=k=>{const key='rack_'+k;if(THUMB[key])return THUMB[key];try{const P=[];rkBuild({k:0,i0:0,j0:0,i1:2,j1:1,s:k,hm:0.8},P);let a=[0,0,0],n=0;for(const p of P)for(const f of p.faces)for(const v of f.v){a[0]+=v[0];a[1]+=v[1];a[2]+=v[2];n++;}return THUMB[key]=thumbFromParts(P,a[0]/n,a[1]/n,a[2]/n);}catch(e){console.error(e);return'';}};
 const _w=EXTTABS['付属品'];EXTTABS['付属品']=function(){const h=_w.apply(this,arguments),B=(d,ic,n,sm)=>`<button class="it" ${d}>${ic?`<div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>`:''}${n}${sm?`<small>${sm}</small>`:''}</button>`;
  const add=SEP('屋根の荷台')+Object.keys(RKN).map(k=>`<button class="it" data-tool="rack_${k}"><img src="${th(k)}">${RKN[k]}<small>床を囲む</small></button>`).join('')+B('data-tool="rackFit"','⟲','高さを合わせる','荷台を囲む')+`<button class="it" data-tool="rackDel"><div class="sw" style="background:#c44"></div>荷台の撤去<small>範囲</small></button>`
   +SEP('屋根の荷台の高さ')+`<button class="it" data-keep2 style="min-width:58px;pointer-events:none"><b style="font-size:15px">${RKSEL.hm}m</b><small>床から</small></button>`+[-0.5,-0.1,0.1,0.5].map(d=>B(`data-rkhm="${d}"`,d<0?'－':'＋',Math.abs(d)+'m','')).join('')+B('data-rkhm="r"','↺','最初に','0.7m');
  const i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+add+h.slice(i):h+add;};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-rkhm]').forEach(b=>b.onclick=e=>{e.stopPropagation();const d=b.dataset.rkhm;RKSEL.hm=d==='r'?RK0().hm:clamp(Math.round((RKSEL.hm+(+d))*10)/10,0.3,2);buildPalette();toast(`これから付ける屋根の荷台の高さを${RKSEL.hm}mにします。付けた荷台は「高さを合わせる」で囲むと変わります`);});};}
{const _p=pickTool;pickTool=function(k){const r=_p.apply(this,arguments);const P=PAINT[k];if(P&&P.rack)toast(P.v==='del'?'外す荷台をドラッグで囲みます':P.v==='fit'?'高さを変える荷台をドラッグで囲みます':'屋根や甲板をドラッグで囲むと、その範囲に荷台が付きます');return r;};}
{const _v=vehUiReset;vehUiReset=function(){RKSEL=RK0();return _v.apply(this,arguments);};}
/* ==== 画像からパーツ 6〜8（2026-12-19 作者「これでいいです。公開して、続きに取り組んで」）====
   床をドラッグで囲んで付ける物。屋根の荷台と同じ入れ物（CFG.horo）に、群れごとの名前で入れる。
   6 屋根の流線形の収納箱（sb_）／7 布の荷物と寝袋（lg_）／8 荷台のロールバー（rl_）。高さは群れごとに別に覚える */
const FGK={box:{n:'屋根の収納箱',d:0.6,a:0.35,b:1.2,k:{sb_lamp:'灯り付きの流線形',sb_sleek:'なめらかな卵形',sb_twin:'左右2つの箱'}},
  bag:{n:'布の荷物',d:0.9,a:0.4,b:2,k:{lg_long:'帯で締めた長い袋',lg_tall:'背の高い布の鞄',lg_roll:'寝袋と巻いた毛布',lg_mix:'山積みの荷物'}},
  roll:{n:'ロールバー',d:1.6,a:0.7,b:3,k:{rl_bed:'荷台を囲む管',rl_lamp:'灯り付きの二重の輪',rl_cage:'筋かいの鳥かご'}}};
const FGN={},FGOF={};for(const [g,G] of Object.entries(FGK))for(const [k,n] of Object.entries(G.k)){FGN[k]=n;FGOF[k]=g;}
const FG0=()=>({box:0.6,bag:0.9,roll:1.6});let FGSEL=FG0();
Object.assign(HOROS,FGN);const isFg=r=>!!(r&&FGN[r.s]);
for(const [k,n] of Object.entries(FGN))PAINT['fg_'+k]={name:n,col:'#9aa0a6',v:k,horo:1,floor:1,fg:FGOF[k]};
for(const [g,G] of Object.entries(FGK)){PAINT['fgFit_'+g]={name:G.n+'の高さを合わせる',col:'#9aa0a6',v:'fit',horo:1,floor:1,fg:g};PAINT['fgDel_'+g]={name:G.n+'の撤去',col:'#c44',v:'del',horo:1,floor:1,fg:g};}
// 角を丸くつないだ折れ線（r＝曲げの半径）
function filPath(ps,r,n){n=n||5;const O=[ps[0]],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],ad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  for(let i=1;i<ps.length-1;i++){const p=ps[i],a=sb(ps[i-1],p),b=sb(ps[i+1],p),la=Math.hypot(...a),lb=Math.hypot(...b),e=Math.min(r,la*0.48,lb*0.48),A=ad(p,a,e/la),B=ad(p,b,e/lb);
    for(let q=0;q<=n;q++){const t=q/n,u=1-t;O.push([0,1,2].map(m=>u*u*A[m]+2*u*t*p[m]+t*t*B[m]));}}
  O.push(ps[ps.length-1]);return O;}
// 線に沿って輪をつないだ、すき間のない管。M は部品の中の座標 → 車両の座標
function sweepTube(out,M,ps,r,n,col,op){n=n||10;const P=ps.map(p=>M(...p)),R=[],F=[];let s1=null;
  for(let i=0;i<P.length;i++){const d=norm(v3.sub(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)]));if(!s1)s1=norm(v3.cross(d,Math.abs(d[1])>0.9?[1,0,0]:[0,1,0]));else{const k=v3.dot(s1,d);s1=norm(v3.sub(s1,v3.mul(d,k)));}
    const s2=v3.cross(d,s1),rr=typeof r==='function'?r(i/(P.length-1)):r;R.push([...Array(n)].map((_,q)=>{const t=q/n*Math.PI*2,c=Math.cos(t)*rr,s=Math.sin(t)*rr;return[0,1,2].map(m=>P[i][m]+s1[m]*c+s2[m]*s);}));}
  for(let i=0;i+1<R.length;i++){const rf=v3.mul(v3.add(P[i],P[i+1]),0.5);for(let q=0;q<n;q++){const k=(q+1)%n;F.push(polyFace([R[i][q],R[i][k],R[i+1][k],R[i+1][q]],col,rf));}}
  F.push(polyFace(R[0],col,P[1]),polyFace(R[R.length-1],col,P[P.length-2]));const p=partOf(F,op);out.push(p);return p;}
// 断面の輪（同じ点の数）をつないだ殻。cap＝両はしをふさぐ
function skin(out,M,secs,col,cap,op){const R=secs.map(s=>s.map(p=>M(...p))),n=R[0].length,F=[],ce=r=>[0,1,2].map(m=>r.reduce((a,p)=>a+p[m],0)/r.length),C=R.map(ce);
  for(let i=0;i+1<R.length;i++){const rf=v3.mul(v3.add(C[i],C[i+1]),0.5);for(let q=0;q<n;q++){const k=(q+1)%n;F.push(polyFace([R[i][q],R[i][k],R[i+1][k],R[i+1][q]],typeof col==='function'?col(i,q):col,rf));}}
  if(cap!==0){const c=typeof col==='function'?col(0,0):col;F.push(polyFace(R[0],c,C[1]),polyFace(R[R.length-1],c,C[C.length-2]));}const p=partOf(F,op);out.push(p);return p;}
// 角の丸い断面（z0〜z1・y0〜y1、上の角 rt・下の角 rb）
function rsec(x,z0,z1,y0,y1,rt,rb,n){n=n||4;const P=[],q=(cz,cy,r,g)=>{for(let k=0;k<=n;k++){const t=(g+90*k/n)*Math.PI/180;P.push([x,cz+Math.cos(t)*r,cy+Math.sin(t)*r]);}};const m=Math.min((z1-z0)/2,(y1-y0)/2)*0.98;rt=Math.min(rt,m);rb=Math.min(rb,m);
  q(z1-rt,y1-rt,rt,0);q(z0+rt,y1-rt,rt,90);q(z0+rb,y0+rb,rb,180);q(z1-rb,y0+rb,rb,270);return P;}
function fgBuild(r,out){const i0=Math.min(r.i0,r.i1),i1=Math.max(r.i0,r.i1)+1,j0=Math.min(r.j0,r.j1),j1=Math.max(r.j0,r.j1)+1,g=FGOF[r.s],G=FGK[g],y0=lvY(r.k|0)+0.02,H=clamp(+r.hm||G.d,G.a,G.b),A=(i1-i0)-0.12,B=(j1-j0)-0.12,X0=i0-L/2+0.06,Z0=j0-W/2+0.06;
  const P=(x,z,y)=>[FRONT>0?X0+x:X0+A-x,y0+y,Z0+z];(g==='box'?sbBuild:g==='bag'?lgBuild:rlBuild8)(r,out,P,A,B,H);}
const fgBx=(out,P)=>(x0,x1,z0,z1,y1,y2,col,op)=>{const a=P(x0,z0,y1),b=P(x1,z1,y2);out.push(boxPart(a[0],a[1],a[2],b[0],b[1],b[2],col,op));};
/* ---- 6 屋根の流線形の収納箱（絵 1296） ---- */
function sbBuild(r,out,P,A,B,H){const {GY,DK,BK,CH,RD,AM}=W4,body=r.c||shadeHex(CAB,1.08),lo=shadeHex(body,0.86),bx=fgBx(out,P),legs=0.13;
  const pod=(z0,z1,kind)=>{const w=z1-z0,y0=legs,h=H,nose=Math.min(A*0.34,0.95),tail=Math.min(A*0.2,0.5),zc=(z0+z1)/2;
    // 上面の高さと幅の絞り：前へゆるく下がり、後ろは丸く落ちる
    const ease=t=>1-Math.pow(1-clamp(t,0,1),2.2),th=x=>{const f=ease((A-x)/nose),b=ease(x/tail);return h*(kind==='sleek'?0.34:0.8)+h*(kind==='sleek'?0.66:0.2)*f*(0.55+0.45*b)-(1-b)*h*0.12;},
      ws=x=>{const f=ease((A-x)/(nose*(kind==='sleek'?1.1:0.55))),b=ease(x/tail);return (kind==='sleek'?0.62+0.38*f:0.9+0.1*f)*(0.88+0.12*b);};
    const xs=[];for(let q=0;q<=5;q++)xs.push(tail*(1-Math.cos(q/5*Math.PI/2)));const nm=Math.max(1,Math.round((A-nose-tail)/0.7));for(let q=1;q<nm;q++)xs.push(tail+(A-nose-tail)*q/nm);for(let q=0;q<=6;q++)xs.push(A-nose+nose*Math.sin(q/6*Math.PI/2));
    const S=(x,d,a,b)=>{const hw=w/2*ws(x)+d,t=th(x);return rsec(x,zc-hw,zc+hw,y0+(a!=null?a*h:0)-(a!=null?0:d),y0+(b!=null?b*h:t)+(b!=null?0:d),b!=null?0.03:Math.min(0.2,h*0.34),a!=null&&b==null?0.02:Math.min(0.1,h*0.18));};
    // 下の受け皿・黒いすき間・上のふた
    skin(out,P,xs.map(x=>S(x,0.012,0,0.30)),lo);skin(out,P,xs.map(x=>S(x,-0.012,0.28,0.35)),BK);skin(out,P,xs.map(x=>S(x,0,0.335)),body);
    skin(out,P,xs.map(x=>{const s=S(x,0.03,0.335,0.385);return s;}),shadeHex(body,0.94));
    // ふたの継ぎ目と押さえの帯
    const seam=(x,d,wd,col)=>skin(out,P,[x-wd/2,x+wd/2].map(v=>S(v,d,0.38)),col,0);const ns=Math.max(1,Math.round(A/1.25));for(let q=1;q<=ns;q++){const x=tail*0.7+(A-nose*0.75-tail*0.7)*q/(ns+0.001);if(x<A-nose*0.3){seam(x,0.005,0.02,BK);seam(x-0.07,0.012,0.05,shadeHex(body,0.93));}}
    // 横：留め金・ちょうつがい・小さな札・赤い印
    for(const s of[-1,1]){const K=pkit((u,v,o)=>P(u,s>0?zc+w/2*ws(clamp(u,0,A))+o:zc-w/2*ws(clamp(u,0,A))-o,y0+v),out);const nl=Math.max(2,Math.round(A/0.9));
      for(let q=0;q<nl;q++){const u=tail+(A-nose-tail*0.6)*(q+0.3)/nl;K.pan(u-0.06,u+0.06,h*0.17,h*0.47,0.02,0.01,0.045,GY);K.pan(u-0.035,u+0.035,h*0.24,h*0.44,0.015,0.045,0.065,CH);K.bolt(u,h*0.2,0.045,0.014);}
      const pu=A*0.5;K.frame(pu-0.14,pu+0.14,h*0.43,h*0.66,0.03,0.018,-0.02,0.016,BK);K.pan(pu-0.12,pu+0.12,h*0.45,h*0.64,0.02,-0.02,0.012,shadeHex(body,0.95));for(let q=0;q<3;q++)K.box(pu-0.08,pu+0.05-q*0.02,h*(0.59-q*0.05),h*(0.605-q*0.05),0.012,0.016,'#5a3a20');
      if(kind!=='sleek'){const ru=A-nose*0.9;K.pan(ru-0.035,ru+0.035,h*0.46,h*0.58,0.02,-0.02,0.03,RD,{em:1,glow:0.2});}}
    // 前の灯り
    if(kind==='lamp'||kind==='twin'){const K=pkit((u,v,o)=>P(A+o,zc+u,y0+v),out),hw=w/2*ws(A),fh=th(A),n=kind==='twin'?1:clamp(Math.round(w/0.85),2,7),cw=hw*2/n;K.box(-hw+0.06,hw-0.06,h*0.1,h*0.14,0,0.02,BK);
      const a=fh*0.4,b=fh*0.93,lw=Math.min((b-a)*2.3,cw*0.86);for(let q=0;q<n;q++){const u=-hw+cw*(q+0.5);K.frame(u-lw/2,u+lw/2,a,b,0.045,0.028,-0.04,0.05,shadeHex(body,0.9));K.pan(u-lw/2+0.02,u+lw/2-0.02,a+0.02,b-0.02,0.03,-0.04,0.004,BK);const rr=Math.min((b-a)*0.36,lw*0.2);for(const e of[-1,1])K.lamp(u+e*lw*0.225,(a+b)/2,0.004,rr,{col:'#dfeaf4',g:0.4,rim:GY,dp:0.25});for(const [e,f] of[[-1,-1],[1,-1],[-1,1],[1,1]])K.bolt(u+e*(lw/2-0.014),(a+b)/2+f*((b-a)/2-0.014),0.05,0.009);}}
    else{const K=pkit((u,v,o)=>P(A+o,zc+u,y0+v),out),hw=w/2*ws(A),fh=th(A);K.pan(-hw*0.8,hw*0.8,fh*0.45,fh*0.82,0.04,-0.03,0.015,BK);K.pan(-hw*0.74,hw*0.74,fh*0.54,fh*0.73,0.03,0.015,0.02,'#dfeaf4',{em:1,glow:0.4});for(let q=-2;q<=2;q++)K.box(q*hw*0.3-0.006,q*hw*0.3+0.006,fh*0.5,fh*0.78,0.02,0.026,DK);}
    // 上：小さなふくらみのふたと、沿わせた管の手すり
    const top=x=>y0+th(x);if(kind!=='sleek'){const bxx=A*0.6,bl=Math.min(0.5,A*0.16),bw=Math.min(0.42,w*0.3);skin(out,P,[-1,-0.86,0.86,1].map((t,q)=>rsec(bxx+t*bl/2,zc-bw/2*(q%3?1:0.86),zc+bw/2*(q%3?1:0.86),top(bxx)-0.04,top(bxx)+(q%3?0.075:0.045),0.04,0.01)),shadeHex(body,1.04));
      const K=pkit((u,v,o)=>P(bxx+u,zc+v,top(bxx)+0.075+o),out);for(const e of[-1,1])K.bolts(-bl*0.36,e*bw*0.34,bl*0.36,e*bw*0.34,0,3,0.012);
      const x0=tail+0.1,x1=A-nose*0.8;if(x1-x0>0.7)for(const s of kind==='twin'?[0]:[-1,1]){const z=zc+s*w*0.27,hr=0.13,pt=filPath([[x0,z,top(x0)-0.02],[x0+0.06,z,top(x0)+hr],[x1-0.12,z,top((x0+x1)/2)+hr],[x1,z,top(x1)-0.02]],0.12);sweepTube(out,P,pt,0.026,9,'#8a9098');const m=Math.max(1,Math.round((x1-x0)/0.8));for(let q=1;q<=m;q++){const x=x0+(x1-x0)*q/(m+1);sweepTube(out,P,[[x,z,top(x)-0.03],[x,z,top((x0+x1)/2)+hr]],0.018,7,GY);out.push(wcyl(P(x-0.035,z,top((x0+x1)/2)+hr),P(x+0.035,z,top((x0+x1)/2)+hr),0.036,9,DK));}}}
    else{for(const s of[-1,0,1]){const z=zc+s*w*0.2;skin(out,P,[0,1,2,3].map(q=>{const x=tail+0.05+(A-nose*0.7-tail)*q/3;return rsec(x,z-0.03,z+0.03,top(x)-0.04,top(x)+0.018,0.012,0.005,2);}),shadeHex(body,0.93));}}};
  if(r.s==='sb_twin'){const gp=0.1;pod(0,B/2-gp/2,'twin');pod(B/2+gp/2,B,'twin');const n=Math.max(2,Math.round(A/1.4));for(let q=0;q<n;q++){const x=A*0.16+(A*0.62)*q/(n-1);bx(x-0.04,x+0.04,B/2-0.1,B/2+0.1,legs+0.1,legs+0.16,GY);}}else pod(0,B,r.s==='sb_sleek'?'sleek':'lamp');
  // 台：横の受け棒・足・締め付けの板
  const n=Math.max(2,Math.round(A/1.3));for(let q=0;q<n;q++){const x=A*0.12+A*0.74*q/(n-1);sweepTube(out,P,[[x,0.02,legs-0.03],[x,B-0.02,legs-0.03]],0.032,8,GY);for(const z of[0.1,B-0.1]){bx(x-0.1,x+0.1,z-0.075,z+0.075,0,0.025,DK);skin(out,P,[0,1].map(t=>{const w2=t?0.04:0.07;return[[x-w2,z-0.045,0.02+t*0.1],[x+w2,z-0.045,0.02+t*0.1],[x+w2,z+0.045,0.02+t*0.1],[x-w2,z+0.045,0.02+t*0.1]];}),'#565a5e');for(const e of[-0.08,0.08])out.push(wcyl(P(x+e,z,0.025),P(x+e,z,0.042),0.014,6,CH));}}}
/* ---- 7 布の荷物と寝袋（絵 1291） ---- */
function lgBuild(r,out,P,A,B,H){const {GY,DK,CH}=W4,cr=r.c||'#d2c9a0',ol=r.c?shadeHex(r.c,0.78):'#8a8650',bx=fgBx(out,P);let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  // 布の袋：中身で張った丸い形。角はつまれ、真ん中はふくらみ、しわの筋が入る
  const bag=(x0,x1,z0,z1,y0,y1,col,o)=>{o=o||{};const lx=x1-x0,wz=z1-z0,hy=y1-y0,alongX=o.x!=null?o.x:lx>=wz,len=alongX?lx:wz,wd=alongX?wz:lx,n=10,ph=rnd()*6;const at=(a,b,y)=>alongX?[x0+a,z0+b,y]:[x0+b,z0+a,y];
    const st=o.st!=null?o.st:clamp(Math.round(len/0.75),1,5),sp=[];for(let q=0;q<st;q++)sp.push((q+0.5)/st*0.86+0.07);
    // 帯の所はくびれる
    const prof=t=>{const e=Math.min(1,Math.min(t,1-t)/0.1),c=0.62+0.38*Math.sqrt(1-Math.pow(1-e,2));let k=1;for(const s of sp)k-=0.055*Math.exp(-Math.pow((t-s)*len/0.07,2));return c*k*(1+0.018*Math.sin(t*19+ph));};
    const sec=(t,d)=>{const k=prof(t),hw=wd/2*k+d,top=y0+hy*(0.35+0.65*k)+d+0.012*Math.sin(t*13+ph*2),bo=y0+hy*0.06*(1-k)*3-d*0.2,s=rsec(0,-hw,hw,bo,top,Math.min(hy,wd)*0.26,Math.min(hy,wd)*0.16,n>8?4:3);return s.map(([_,b,y],q)=>{const u=(y-bo)/(top-bo),bul=1+0.045*Math.sin(u*Math.PI);return at(t*len,wd/2+b*bul,y);});};
    const ts=new Set([0,0.006,0.02,0.045,0.07,0.1,0.9,0.93,0.955,0.98,0.994,1]);const m=Math.max(6,Math.round(len/0.14));for(let q=1;q<m;q++)ts.add(q/m);for(const s of sp)for(const e of[-0.05,0,0.05])ts.add(clamp(s+e/len,0,1));const T=[...ts].sort((a,b)=>a-b).filter((t,i,v)=>!i||t-v[i-1]>0.004);
    const c2=shadeHex(col,0.975);skin(out,P,T.map(t=>sec(t,0)),(i,q)=>(i*7+q*3)%5===0?c2:col);
    // ふたの縫い目（上から3割の所の縁取り）と、両はしの当て布
    for(const s of[-1,1]){const hh=y0+hy*0.66;const ln=T.filter(t=>t>0.04&&t<0.96).map(t=>at(t*len,wd/2+s*(wd/2*prof(t)*1.04+0.006),hh+0.01*Math.sin(t*20)));sweepTube(out,P,ln,0.011,5,shadeHex(col,0.62));
      if(!o.np&&len>0.8){const K=pkit((u,v,d)=>{const t=clamp(u/len,0,1);return P(...at(u,wd/2+s*(wd/2*prof(t)*1.045+d),y0+v));},out),np=Math.max(1,Math.floor(len/1.3));for(let q=0;q<np;q++){const u=len*(q+0.5)/np+(st%2?len/st/2:0)*(np===1&&st===1?0:0.5),w=Math.min(0.2,len*0.14);K.pan(u-w,u+w,hy*0.16,hy*0.54,0.05,-0.02,0.05,shadeHex(col,0.97),null,0.9);K.pan(u-w*1.06,u+w*1.06,hy*0.42,hy*0.58,0.03,0,0.062,shadeHex(col,0.88),null,0.94);K.pan(u-0.025,u+0.025,hy*0.36,hy*0.46,0.01,0.05,0.075,GY);}}}
    // 締め付けの帯と金具
    const bc=o.bc||'#5a5434';for(const s of sp){const w=0.05/len;skin(out,P,[s-w/2,s+w/2].map(t=>sec(t,0.012)),bc,0);for(const e of[-1,1]){const K=pkit((u,v,d)=>P(...at(u,wd/2+e*(wd/2*prof(s)*1.04+d),y0+v)),out);K.frame(s*len-0.05,s*len+0.05,hy*0.6,hy*0.74,0.015,0.014,0.005,0.035,CH);K.box(s*len-0.022,s*len+0.022,hy*0.34,hy*0.62,0.012,0.026,shadeHex(bc,1.15));}
      if(y0<0.1)for(const e of[-1,1]){const a=at(s*len,wd/2+e*(wd/2+0.02),0);bx(a[0]-0.045,a[0]+0.045,a[1]-0.03,a[1]+0.03,0,0.03,DK);}}
    if(o.h){const K=pkit((u,v,d)=>P(...at(len/2+u,wd/2+v,y0+hy*1.0+d)),out);sweepTube(out,K.M,filPath([[-0.14,0,-0.02],[-0.12,0,0.07],[0.12,0,0.07],[0.14,0,-0.02]],0.06),0.018,7,'#4a4634');for(const e of[-0.14,0.14])K.pan(e-0.03,e+0.03,-0.04,0.04,0.01,-0.02,0.012,GY);}};
  // 巻いた寝袋・毛布：はしに渦、革帯2〜3本。ax＝'x' か 'z'
  const roll=(c,y,len0,len1,R,col,ax)=>{const M=(a,b,d)=>ax==='x'?P(a,c+b,y+d):P(c+b,a,y+d),l=len1-len0,bump=t=>R*(0.93+0.07*Math.min(1,Math.min(t,1-t)/0.05)+0.012*Math.sin(t*31+c*9)),m=Math.max(5,Math.round(l/0.12)),pts=[];for(let q=0;q<=m;q++)pts.push([len0+l*q/m,0,0]);
    const ns=l>1.6?3:2;sweepTube(out,M,pts,t=>{let k=bump(t);for(let q=0;q<ns;q++)k-=R*0.09*Math.exp(-Math.pow((t-(q+0.7)/(ns+0.4))*l/0.06,2));return k;},14,col);
    for(const [e,x] of[[-1,len0],[1,len1]]){const K=pkit((u,v,o)=>M(x+e*o,u,v),out);for(const [f,cc] of[[0.9,shadeHex(col,0.7)],[0.76,shadeHex(col,1.1)],[0.56,shadeHex(col,0.7)],[0.42,shadeHex(col,1.1)],[0.2,shadeHex(col,0.6)]])K.poly(K.ci(0,0,R*f,12),0,0.006+0.012*(1-f),cc);}
    for(let q=0;q<ns;q++){const x=len0+l*(q+0.7)/(ns+0.4);sweepTube(out,M,[[x-0.022,0,0],[x+0.022,0,0]],R*1.015,14,'#4a3a26');const K=pkit((u,v,o)=>M(x+u,v,R*1.0+o),out);K.frame(-0.035,0.035,-0.03,0.03,0.008,0.01,0,0.018,CH);}};
  const base=()=>{const n=Math.max(2,Math.round(A/0.8));for(const z of[0.06,B-0.06])sweepTube(out,P,[[0.04,z,0.03],[A-0.04,z,0.03]],0.028,7,'#7a8088');for(let q=0;q<n;q++){const x=0.08+(A-0.16)*q/(n-1);sweepTube(out,P,[[x,0.04,0.035],[x,B-0.04,0.035]],0.022,7,'#70767c');}};
  const RC=['#8f6a44','#6f7a58','#a08a58','#7c5040','#596a76'];
  if(r.s==='lg_long'){base();const n=Math.max(1,Math.round(B/1.15)),w=B/n;for(let q=0;q<n;q++)bag(0.05,A-0.05,q*w+0.05,(q+1)*w-0.05,0.06,0.06+H*(q%2?0.92:1),q%2?shadeHex(ol,1.08):ol,{x:true});}
  else if(r.s==='lg_tall'){base();const nx=Math.max(1,Math.round(A/1.05)),nz=Math.max(1,Math.round(B/0.95)),wx=A/nx,wz=B/nz;for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const h=H*(0.86+0.14*(((a*3+b*5)%4)/3));bag(a*wx+0.04,(a+1)*wx-0.04,b*wz+0.04,(b+1)*wz-0.04,0.06,0.06+h,[cr,shadeHex(cr,0.92),shadeHex(cr,1.05)][(a+b*2)%3],{x:true,st:2,h:1,bc:'#6e6544'});}}
  else if(r.s==='lg_roll'){base();const ax=A>=B?'x':'z',L0=ax==='x'?A:B,Wd=ax==='x'?B:A;const lv=Math.max(1,Math.floor(H/0.3)),R=Math.min(H/(lv*0.87+1)*0.58+0.02,Wd/2),n0=Math.max(1,Math.floor((Wd-0.04)/(R*2)));const sg=Math.max(1,Math.round(L0/1.7)),sl=L0/sg;let cq=0;for(let l=0;l<lv;l++){const n=n0-l;if(n<1)break;for(let q=0;q<n;q++)for(let s=0;s<sg;s++)roll(Wd/2+(q-(n-1)/2)*R*2,0.06+R+l*R*1.74,s*sl+0.05+0.03*((q+l)%2),(s+1)*sl-0.05-0.03*((q+s)%2),R,r.c?shadeHex(r.c,[1,0.85,1.1][cq++%3]):RC[cq++%5],ax);}}
  else{base(); // 山積み：下に長い袋、上に布の鞄と寝袋、横に水の缶・綱の輪
    const h1=H*0.48,wA=B>1.5?B*0.62:B;bag(0.05,A-0.05,0.04,wA-0.04,0.06,0.06+h1,ol,{x:true});
    if(wA<B){const m=Math.max(1,Math.floor(A/0.42)),nr=Math.max(1,Math.floor((B-wA)/0.46)),rw=(B-wA)/nr;for(let e=0;e<m*nr;e++){const q=e+Math.floor(e/m)*2,x=A*(e%m+0.5)/m,z=wA+rw*(Math.floor(e/m)+0.5)-0.02,w=Math.min(0.17,A/m*0.42),d=Math.min(0.2,rw*0.42),col=q%3===2?'#8c3a26':'#6c704e';if(q%4===3){roll(z,0.06+0.16,x-w,x+w,0.16,RC[q%5],'x');continue;}skin(out,P,[0,0.05,0.9,1].map((t,k)=>{const i=k===0||k===3?0.88:1;return[[x-w*i,z-d*i],[x-w*i*0.7,z-d*i*1.06],[x+w*i*0.7,z-d*i*1.06],[x+w*i,z-d*i],[x+w*i,z+d*i],[x-w*i,z+d*i]].map(p=>[p[0],p[1],0.06+h1*0.92*t]);}),col);
      const K=pkit((u,v,o)=>P(x+u,z+d+o,0.06+v),out);K.bar([-w*0.7,h1*0.2,0.006],[w*0.7,h1*0.75,0.006],0.022,shadeHex(col,0.8));K.bar([w*0.7,h1*0.2,0.006],[-w*0.7,h1*0.75,0.006],0.022,shadeHex(col,0.8));const y=0.06+h1*0.92;sweepTube(out,P,filPath([[x-w*0.6,z,y],[x-w*0.5,z,y+0.07],[x+w*0.3,z,y+0.07],[x+w*0.4,z,y]],0.04),0.014,6,DK);out.push(wcyl(P(x+w*0.65,z,y-0.01),P(x+w*0.65,z,y+0.05),0.035,9,CH));}}
    const y1=0.05+h1,h2=H-h1,nt=Math.max(1,Math.round(A*0.62/0.95)),wt=A*0.62/nt;const nzb=Math.max(1,Math.round(wA/1.1)),wzb=wA/nzb;for(let e=0;e<nt*nzb;e++){const q=e%nt,ez=Math.floor(e/nt);bag(0.06+q*wt,0.06+(q+1)*wt-0.06,ez*wzb+0.05,(ez+1)*wzb-0.03,y1,y1+h2*((q+ez)%2?0.82:1),(q+ez)%2?shadeHex(cr,0.92):cr,{x:true,st:2,h:1,np:wt<0.8,bc:'#6e6544'});}
    const R=Math.min(0.19,h2*0.5),x0=A*0.62+0.1;if(A-x0>R*2){const n=Math.max(1,Math.floor((A-x0)/(R*2)));for(let q=0;q<n;q++)roll(x0+R+q*R*2,y1+R-0.01,0.06,wA-0.04,R,RC[q%5],'z');}
    // 上を渡す綱
    for(const t of[0.22,0.5]){const x=A*t+0.05;sweepTube(out,P,filPath([[x,0.0,0.02],[x,0.02,H*0.8],[x+0.04,wA*0.5,H+0.1],[x,Math.min(B,wA*1.06),H*0.8],[x,Math.min(B,wA*1.06)+0.01,0.06]],0.3),0.013,6,'#b09a68');}}}
/* ---- 8 荷台のロールバー（絵 1291） ---- */
function rlBuild8(r,out,P,A,B,H){const {GY,DK,CH}=W4,mc=r.c||'#a4acb4',dk=shadeHex(mc,0.62),R=0.052,bx=fgBx(out,P);const t=(ps,rr,f,col)=>sweepTube(out,P,f?filPath(ps,f,6):ps,rr||R,12,col||mc);
  // 付け根：丸い座金・ボルト6本・三角の補強
  const foot=(x,z,rr)=>{rr=rr||R;out.push(wcyl(P(x,z,0),P(x,z,0.03),rr*2.3,14,DK),wcyl(P(x,z,0.03),P(x,z,0.12),rr*1.35,12,GY));for(let q=0;q<6;q++){const a=q/6*6.283;out.push(wcyl(P(x+Math.cos(a)*rr*1.85,z+Math.sin(a)*rr*1.85,0.03),P(x+Math.cos(a)*rr*1.85,z+Math.sin(a)*rr*1.85,0.05),0.015,6,CH));}};
  // 継ぎ手：管を抱える筒と締め付けのボルト
  const jo=(a,b,at,rr)=>{const p=[0,1,2].map(m=>a[m]+(b[m]-a[m])*at),l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),d=[0,1,2].map(m=>(b[m]-a[m])/l*0.055);rr=rr||R;out.push(wcyl(P(p[0]-d[0],p[1]-d[1],p[2]-d[2]),P(p[0]+d[0],p[1]+d[1],p[2]+d[2]),rr*1.28,12,dk));for(const e of[-0.5,0.5])out.push(wcyl(P(p[0]+d[0]*e,p[1]+d[1]*e,p[2]+d[2]*e-0.0),P(p[0]+d[0]*e,p[1]+d[1]*e,p[2]+d[2]*e+rr*1.6),0.013,6,CH));};
  const z0=0.08,z1=B-0.08,hoop=(x,h,rr,lean)=>{lean=lean||0;t([[x,z0,0.02],[x-lean*0.1,z0,h*0.6],[x-lean,z0+0.06,h],[x-lean,z1-0.06,h],[x-lean*0.1,z1,h*0.6],[x,z1,0.02]],rr,Math.min(0.28,B*0.16,h*0.2));foot(x,z0,rr);foot(x,z1,rr);};
  if(r.s==='rl_bed'){const x=A-0.14,rh=Math.min(0.34,H*0.24);hoop(x,H,R*1.1,0.1);
    // 中の段・後ろへ下りる支え・荷台の縁を回る低い手すり
    t([[x-0.05,z0,H*0.56],[x-0.05,z1,H*0.56]],R*0.8);for(const z of[z0,z1]){jo([x,z,H*0.4],[x-0.02,z,H*0.7],0.53);const bk=Math.max(0.5,Math.min(A-0.35,H*0.75));t([[x-0.09,z,H*0.86],[x-0.09-0.12,z,H*0.8],[x-bk,z,rh]],R*0.85,0.18);t([[x-0.03,z,H*0.5],[x-bk*0.55,z,rh]],R*0.62);jo([x-bk,z,rh],[x-bk+0.2,z,rh],0.2);
      t([[x,z,rh],[0.12,z,rh]],R*0.85);const n=Math.max(1,Math.round((A-0.4)/0.9));for(let q=0;q<=n;q++){const a=0.14+(x-0.3)*q/n*0.94;if(q||1){t([[a,z,0.02],[a,z,rh]],R*0.6);out.push(wcyl(P(a,z,0),P(a,z,0.03),R*1.5,10,DK));jo([a-0.05,z,rh],[a+0.05,z,rh],0.5,R*0.85);}}}
    t([[0.12,z0,rh],[0.05,z0+0.12,rh],[0.05,z1-0.12,rh],[0.12,z1,rh]],R*0.85,0.12);
    // 横へ突き出た管の口（絵の、輪の途中から出る短い管）と、つり輪
    for(const s of[0,1]){const z=s?z1:z0,e=s?0.0:0.0;t([[x-0.06,z,H*0.72],[x-0.32,z+e,H*0.72]],R*0.95);out.push(wcyl(P(x-0.32,z,H*0.72),P(x-0.36,z,H*0.72),R*1.3,12,CH),wcyl(P(x-0.36,z,H*0.72),P(x-0.365,z,H*0.72),R*0.75,12,'#15181a'));jo([x-0.2,z,H*0.72],[x,z,H*0.72],0.3);}
    for(const q of[0.28,0.72])t(filPath([[x-0.1,z0+(z1-z0)*q-0.07,H],[x-0.1,z0+(z1-z0)*q-0.05,H+0.12],[x-0.1,z0+(z1-z0)*q+0.05,H+0.12],[x-0.1,z0+(z1-z0)*q+0.07,H]],0.05),0.016);}
  else if(r.s==='rl_lamp'){const x=A-0.14,gp=Math.min(0.38,A*0.3);hoop(x,H,R*1.1,0.06);hoop(x-gp,H*0.94,R*0.95,0.06);const nz=Math.max(2,Math.round(B/0.55));for(let q=0;q<=nz;q++){const z=z0+0.16+(z1-z0-0.32)*q/nz;t([[x-0.06,z,H],[x-gp-0.06,z,H*0.94]],R*0.5);}
    for(const z of[z0,z1]){for(const f of[0.28,0.58]){t([[x-0.01,z,H*f],[x-gp-0.01,z,H*f]],R*0.6);jo([x-0.01,z,H*f-0.1],[x-0.01,z,H*f+0.1],0.5);}t([[x-0.01,z,H*0.28],[x-gp-0.01,z,H*0.58]],R*0.5);const bk=Math.min(A-gp-0.3,H*0.7);if(bk>0.25){t([[x-gp-0.05,z,H*0.84],[x-gp-0.16,z,H*0.78],[x-gp-bk,z,0.04]],R*0.85,0.14);foot(x-gp-bk,z,R*0.8);jo([x-gp-0.16,z,H*0.78],[x-gp-bk,z,0.04],0.3,R*0.85);}}
    t([[x,z0,H*0.58],[x,z1,H*0.58]],R*0.75);for(const s of[0,1]){t([[x,s?z1:z0,H*0.58],[x,s?z1-B*0.3:z0+B*0.3,0.06]],R*0.6);foot(x,s?z1-B*0.3:z0+B*0.3,R*0.75);}
    const n=clamp(Math.round(B/0.62),2,7),rr=Math.min(0.17,(B-0.4)/n*0.36);for(let q=0;q<n;q++){const z=z0+0.2+(z1-z0-0.4)*(q+0.5)/n,y=H+R+rr*1.35+0.03;const K=pkit((u,v,o)=>P(x-0.06+o,z+u,y+v),out);K.poly(K.ci(0,0,rr*0.75,14),-0.15,-0.1,DK);skin(out,P,[[-0.1,0.75],[-0.04,1.1],[0.08,1.22]].map(([o,k])=>K.ci(0,0,rr*k,18).map(([u,v])=>[x-0.06+o,z+u,y+v])),DK);K.lamp(0,0,0.085,rr,{bolts:8,g:0.4,rim:CH,col:q%2?'#ffd890':W4.LN});
      t(filPath([[x-0.04,z-rr*1.34,y],[x-0.04,z-rr*1.34,y-rr*1.36],[x-0.04,z+rr*1.34,y-rr*1.36],[x-0.04,z+rr*1.34,y]],0.06),0.016,0,GY);bx(x-0.1,x+0.0,z-0.035,z+0.035,H-0.01,y-rr*1.28,GY);sweepTube(out,P,filPath([[x-0.2,z,y],[x-0.27,z,y-0.03],[x-0.27,z+0.04,H-0.03]],0.06),0.011,5,'#181818');}}
  else{const n=Math.max(2,Math.round(A/1.1)+1),xs=[...Array(n)].map((_,q)=>0.14+(A-0.28)*q/(n-1));for(const x of xs)hoop(x,H,R,0);
    for(let q=0;q+1<n;q++){const a=xs[q],b=xs[q+1];for(const z of[z0,z1]){for(const f of[0.36,0.78])t([[a,z,H*f],[b,z,H*f]],R*0.7);t([[a,z,q%2?H*0.36:H*0.78],[b,z,q%2?H*0.78:H*0.36]],R*0.55);for(const f of[0.36,0.78])for(const x of[a,b])jo([x,z,H*f-0.1],[x,z,H*f+0.1],0.5);}
      for(const z of[B*0.3,B*0.7])t([[a,z,H],[b,z,H]],R*0.7);t([[a,B*0.3,H],[b,B*0.7,H]],R*0.5);t([[a,B*0.7,H],[b,B*0.3,H]],R*0.5);out.push(wcyl(P((a+b)/2,B/2,H-R*0.9),P((a+b)/2,B/2,H+R*0.9),0.09,12,dk));}
    for(const x of[xs[0],xs[n-1]])for(const z of[B*0.3,B*0.7])jo([x,z-0.1,H],[x,z+0.1,H],0.5);
    // 前の輪に、巻いた綱と斜めの筋かい
    const x=xs[n-1];t([[x,z0,H*0.36],[x,z1,H*0.36]],R*0.7);t([[x,z0,H*0.36],[x,B/2,H]],R*0.55);t([[x,z1,H*0.36],[x,B/2,H]],R*0.55);}}
{const _b=horoBuild;horoBuild=function(r,out){if(!isFg(r))return _b.apply(this,arguments);const n0=out.length;fgBuild(r,out);if(r.pp||r.dd)try{paintApply(out.slice(n0),Object.assign({c:r.pp?r.pp.c:[r.c||'#a2a8ae']},{p:r.pp?r.pp.p:'solid',d:r.dd||0}));}catch(e){}};}
{const _e=horoEdit;horoEdit=function(P,k,i0,i1,j0,j1){const hit=r=>(r.k|0)===k&&!(Math.max(r.i0,r.i1)<i0||Math.min(r.i0,r.i1)>i1||Math.max(r.j0,r.j1)<j0||Math.min(r.j0,r.j1)>j1);
  if(!P.fg){if(P.v!=='del'&&P.v!=='fit')return _e.apply(this,arguments);const fg=horoList().filter(isFg);CFG.horo=horoList().filter(r=>!isFg(r));const ok=_e.apply(this,arguments);CFG.horo=horoList().concat(fg);return ok;}
  const L0=horoList(),g=P.fg,G=FGK[g],mine=r=>isFg(r)&&FGOF[r.s]===g&&hit(r),hm=FGSEL[g];
  if(P.v==='del'){const R=L0.filter(r=>!mine(r));if(R.length===L0.length){toast('囲んだ所に'+G.n+'がありません');return false;}CFG.horo=R;toast(`${G.n}を${L0.length-R.length}つ外しました`);return true;}
  if(P.v==='fit'){let n=0;for(const r of L0)if(mine(r)){r.hm=hm;n++;}if(!n){toast('囲んだ所に'+G.n+'がありません');return false;}CFG.horo=L0;toast(`${G.n}${n}つを高さ${hm}mにしました`);return true;}
  if(L0.length>=40){toast('囲んで付ける物（幌・荷台・箱・荷物・ロールバー）は、合わせて40までです');return false;}if(g!=='bag'&&(i1-i0<1||j1-j0<1&&W>2)){toast('2×2マス以上を囲んでください');return false;}
  L0.push({k,i0,j0,i1,j1,s:P.v,hm,t:1});CFG.horo=L0;toast(`「${FGN[P.v]}」を付けました（${i1-i0+1}×${j1-j0+1}マス・高さ${hm}m）`);return true;};}
{const th=k=>{const key='fg_'+k;if(THUMB[key])return THUMB[key];try{const P=[];fgBuild({k:0,i0:0,j0:0,i1:2,j1:1,s:k,hm:FGK[FGOF[k]].d},P);let a=[0,0,0],n=0;for(const p of P)for(const f of p.faces)for(const v of f.v){a[0]+=v[0];a[1]+=v[1];a[2]+=v[2];n++;}return THUMB[key]=thumbFromParts(P,a[0]/n,a[1]/n,a[2]/n);}catch(e){console.error(e);return'';}};
 const _w=EXTTABS['付属品'];EXTTABS['付属品']=function(){const h=_w.apply(this,arguments),B=(d,ic,n,sm)=>`<button class="it" ${d}>${ic?`<div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>`:''}${n}${sm?`<small>${sm}</small>`:''}</button>`;let add='';
  for(const [g,G] of Object.entries(FGK))add+=SEP(G.n)+Object.keys(G.k).map(k=>`<button class="it" data-tool="fg_${k}"><img src="${th(k)}">${G.k[k]}<small>床を囲む</small></button>`).join('')+B(`data-tool="fgFit_${g}"`,'⟲','高さを合わせる',G.n+'を囲む')+`<button class="it" data-tool="fgDel_${g}"><div class="sw" style="background:#c44"></div>${G.n}の撤去<small>範囲</small></button>`
   +SEP(G.n+'の高さ')+`<button class="it" data-keep2 style="min-width:58px;pointer-events:none"><b style="font-size:15px">${FGSEL[g]}m</b><small>床から</small></button>`+[-0.5,-0.1,0.1,0.5].map(d=>B(`data-fghm="${g}:${d}"`,d<0?'－':'＋',Math.abs(d)+'m','')).join('')+B(`data-fghm="${g}:r"`,'↺','最初に',G.d+'m');
  const i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+add+h.slice(i):h+add;};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-fghm]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [g,d]=b.dataset.fghm.split(':'),G=FGK[g];FGSEL[g]=d==='r'?G.d:clamp(Math.round((FGSEL[g]+(+d))*10)/10,G.a,G.b);buildPalette();toast(`これから付ける${G.n}の高さを${FGSEL[g]}mにします。付けた物は「高さを合わせる」で囲むと変わります`);});};}
{const _p=pickTool;pickTool=function(k){const r=_p.apply(this,arguments);const P=PAINT[k];if(P&&P.fg)toast(P.v==='del'?'外す物をドラッグで囲みます':P.v==='fit'?'高さを変える物をドラッグで囲みます':'屋根や甲板をドラッグで囲むと、その範囲に付きます');return r;};}
{const _v=vehUiReset;vehUiReset=function(){FGSEL=FG0();return _v.apply(this,arguments);};}
/* ==== 画像からパーツ 9〜13・15〜17・20（2026-12-19）：面に付ける部品 ====
   配管と同じく、外壁・ブロックの面・装甲床・屋根に1つずつ付く（基準点・左右対称・ドラッグ・細かく動かす・塗装も同じ）。
   大きさは小・中・大。データは CFG.bs の e＝'tAtt_sp_種類_大きさ' と sp0（付けたときの名前） */
const SPG={lk:{tab:'ケースの棚',n:'横の大きな収納庫',z:[[1.1,1.1,0.34],[2.1,1.6,0.42],[3.2,2.1,0.5]],k:{lk_three:'縦扉の収納庫',lk_wide:'通気口の収納庫',lk_drop:'張り出す収納庫'}},
  tb:{tab:'ケースの棚',n:'縦長の機器の箱',z:[[0.4,1.1,0.26],[0.5,1.7,0.32],[0.64,2.25,0.4]],k:{tb_lamp:'灯りの並ぶ青い箱',tb_rivet:'鋲打ちの灰色の箱',tb_duo:'2つ並んだ機器の箱'}},
  mc:{tab:'壁のパーツ',n:'むき出しの機械',z:[[0.9,0.9,0.28],[1.5,1.4,0.36],[2.3,2.0,0.46]],k:{mc_pipe:'曲がった管と機械の箱',mc_rib:'斜めの蛇腹の管',mc_unit:'計器と弁の機械'}},
  ug:{tab:'壁のパーツ',n:'床下の機械',z:[[0.7,0.6,0.3],[1.1,0.9,0.42],[1.7,1.3,0.58]],k:{ug_hub:'丸い減速機',ug_gauge:'青い計器の箱',ug_shaft:'軸と歯車箱'}},
  st:{tab:'昇降部',n:'乗り降りの足場',z:[[1.5,0.16,0.4],[2.6,0.18,0.46],[4.2,0.2,0.52]],k:{st_tube:'太い管の足場',st_tread:'滑り止めの板の足場',st_drop:'下がったあぶみ'}},
  mr:{tab:'付属品',n:'張り出した鏡',z:[[0.2,0.36,0.34],[0.28,0.54,0.46],[0.42,0.82,0.66]],k:{mr_tall:'縦長の鏡',mr_round:'丸い鏡',mr_twin:'2段の鏡と枠'}},
  an:{tab:'付属品',n:'アンテナと屋根の金具',z:[[0.2,2,0.2],[0.26,3.8,0.26],[0.34,6.5,0.34]],k:{an_whip:'長いムチのアンテナ',an_hoop:'つり輪の金具',an_fork:'骨組みの角のアンテナ'}},
  pr:{tab:'付属品',n:'屋根の観測筒',z:[[0.8,0.4,0.3],[1.3,0.62,0.42],[2,0.95,0.6]],k:{pr_tube:'白い横の観測筒',pr_stack:'縦の潜望鏡',pr_twin:'測距儀'}},
  tl:{tab:'付属品',n:'縦に重ねた尾灯',z:[[0.16,0.46,0.1],[0.22,0.76,0.13],[0.32,1.15,0.17]],k:{tl_stack:'角の丸い尾灯',tl_round:'丸い尾灯の列',tl_guard:'格子付きの尾灯'}},
  cl:{tab:'壁の装甲',n:'守った前照灯',z:[[0.36,0.34,0.3],[0.6,0.56,0.46],[1.0,0.94,0.74]],k:{cl_cage:'かごの前照灯',cl_pair:'白い二つの前照灯',cl_slot:'縦棒の奥の灯り'}},
  cb:{tab:'壁の装甲',n:'レンズの箱カメラ',z:[[0.34,0.3,0.36],[0.56,0.5,0.6],[0.95,0.85,0.95]],k:{cb_one:'一つ目のカメラ',cb_two:'二つ目のカメラ',cb_bar:'枠付きのカメラ'}},
  hr:{tab:'付属品',n:'並んだ取っ手と吊り輪',z:[[0.8,0.26,0.13],[1.4,0.32,0.16],[2.4,0.42,0.2]],k:{hr_grip:'太い取っ手の列',hr_eye:'吊り輪の列',hr_fold:'たたむ取っ手'}},
  dt:{tab:'付属品',n:'丸い板の探知機',z:[[0.5,0.7,0.3],[0.9,1.15,0.44],[1.6,2.0,0.7]],k:{dt_disc:'丸い板の探知機',dt_twin:'二枚の探知機'}},
  nt:{tab:'付属品',n:'垂れた金網',z:[[0.6,1.1,0.2],[1.0,1.8,0.26],[1.7,2.6,0.32]],k:{nt_mesh:'垂れた金網',nt_chain:'鎖のすだれ'}},
  gb:{tab:'ケースの棚',n:'緑の機器の箱',z:[[0.5,0.42,0.2],[1.1,0.7,0.34],[2.2,1.1,0.5]],k:{gb_small:'緑の小箱',gb_big:'ひだの大箱'}},
  gv:{tab:'壁のパーツ',n:'格子の通気口',z:[[0.8,0.36,0.1],[1.5,0.62,0.13],[2.6,0.95,0.17]],k:{gv_slant:'斜めの格子',gv_grid:'四角い格子',gv_slot:'穴の列'}}};
const SPN={},SPOF={};for(const [g,G] of Object.entries(SPG))for(const [k,n] of Object.entries(G.k)){SPN[k]=n;SPOF[k]=g;}
const SPZN={s:'小',m:'中',l:'大'},SPI={s:0,m:1,l:2},SP0=()=>{const o={};for(const g in SPG)o[g]='m';return o;};let SPSEL=SP0(),SPFX=1;
const spParse=ty=>{const m=/^sp_([a-z]+_[a-z]+)(?:_([sml]))?$/.exec(ty||'');return m&&SPN[m[1]]?{k:m[1],z:m[2]||'m',g:SPOF[m[1]]}:null;};
{const hid=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:false,writable:true,configurable:true});const WT={lk:0.35,tb:0.2,mc:0.35,ug:0.5,st:0.1,mr:0.02,an:0.02,pr:0.08,tl:0.01,cl:0.02,cb:0.04,hr:0.01,dt:0.06,nt:0.05,gb:0.12,gv:0.04};
  for(const [k,n] of Object.entries(SPN)){const g=SPOF[k];hid(ATTS,'sp_'+k,{name:n,band:'mid',wt:WT[g]});hid(EDGET,'tAtt_sp_'+k,{name:n,layer:'att',st:'sp_'+k,tabs:[],ext:1});
    for(const z in SPZN){hid(ATTS,'sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',band:'mid',wt:Math.round(WT[g]*[0.4,1,2.2][SPI[z]]*100)/100});hid(EDGET,'tAtt_sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',layer:'att',st:'sp_'+k+'_'+z,tabs:[],ext:1});}}}
// 付いた面の前後：x の＋を車両の前にそろえる（左右の側面で鏡写しになる）
{const _b=bsBuild;bsBuild=function(s,P,N,B){const r=spParse((EDGET[s.e]||{}).st);if(!r)return _b.apply(this,arguments);const {U}=bsFrame(N,B),d=U[0]*FRONT;SPFX=d<-0.2?-1:1;try{return _b.apply(this,arguments);}finally{SPFX=1;}};}
// 部品を作るときの共通の道具
function spKit(out,fx,body,lo,hi){const {CH,GY,DK,BK}=W4,M=(u,v,o)=>[u*fx,v,o],K=pkit(M,out);
  const T={M,K,sw:(ps,rr,f,col,n,op)=>sweepTube(out,M,f?filPath(ps,f,6):ps,rr,n||10,col,op),
  // 断面（縦 v・外 o）を横へのばした塊。両はしは少し小さくして角を落とす
  ext(u0,u1,pts,col,bv){bv=bv==null?0.03:bv;let cv=0,co=0;pts.forEach(p=>{cv+=p[0]/pts.length;co+=p[1]/pts.length;});const sc=s=>pts.map(p=>[cv+(p[0]-cv)*s,p[1]<=0?p[1]:co+(p[1]-co)*s]),H=Math.max(...pts.map(p=>Math.abs(p[0]-cv))),s=1-bv/H;
    return skin(out,M,[[u0,sc(s)],[u0+bv,pts],[u1-bv,pts],[u1,sc(s)]].map(([u,P])=>P.map(p=>[u,p[0],p[1]])),col);},
  cyl:(a,b,rr,col,n,op)=>out.push(wcyl(M(...a),M(...b),rr,n||12,col,op)),
  txt(u0,u1,v,o,n,col){for(let q=0;q<n;q++)K.box(u0,u1-(q%2)*(u1-u0)*0.3,v-q*0.035-0.012,v-q*0.035,o,o+0.004,col||'#5a3a20');},
  latch(u,v,o){K.pan(u-0.035,u+0.035,v-0.07,v+0.07,0.015,o-0.005,o+0.02,GY);K.pan(u-0.02,u+0.02,v-0.05,v+0.03,0.01,o+0.02,o+0.04,CH);K.bolt(u,v+0.052,o+0.02,0.011);},
  hinge(u,v,o){K.pan(u-0.05,u+0.05,v-0.045,v+0.045,0.01,o-0.005,o+0.014,GY);T.cyl([u,v-0.06,o+0.018],[u,v+0.06,o+0.018],0.018,CH,8);for(const e of[-0.034,0.034])for(const f of[-0.026,0.026])K.bolt(u+e,v+f,o+0.014,0.008);},
  vent(u0,u1,v0,v1,o,n){K.frame(u0,u1,v0,v1,0.025,0.02,o-0.004,o+0.022,lo);K.pan(u0+0.012,u1-0.012,v0+0.012,v1-0.012,0.018,o-0.004,o+0.004,BK);n=n||Math.max(3,Math.round((v1-v0)/0.055));for(let q=0;q<n;q++){const v=v0+0.03+(v1-v0-0.06)*(q+0.5)/n;skin(out,M,[u0+0.022,u1-0.022].map(u=>[[u,v-0.012,o+0.024],[u,v-0.004,o+0.026],[u,v+0.016,o+0.006],[u,v+0.01,o+0.003]]),body);}},
  rim(u0,u1,v0,v1,o,s){const m=Math.max(2,Math.round((u1-u0)/0.22)),n=Math.max(2,Math.round((v1-v0)/0.22));s=s||0.012;K.bolts(u0,v0,u1,v0,o,m,s);K.bolts(u0,v1,u1,v1,o,m,s);K.bolts(u0,v0+(v1-v0)/n,u0,v1-(v1-v0)/n,o,n-1,s);K.bolts(u1,v0+(v1-v0)/n,u1,v1-(v1-v0)/n,o,n-1,s);},
  // 蛇腹の管：太い輪と細い輪を交互に
  rib(ps,rr,f,col){const P=f?filPath(ps,f,8):ps;let L=0;const D=[0];for(let i=1;i<P.length;i++){L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]);D.push(L);}const at=s=>{let i=0;while(i<D.length-2&&D[i+1]<s)i++;const t=(s-D[i])/(D[i+1]-D[i]||1);return[0,1,2].map(m=>P[i][m]+(P[i+1][m]-P[i][m])*t);};
    const n=Math.min(90,Math.round(L/Math.max(0.022,rr*0.42))),Q=[];for(let q=0;q<=n;q++)Q.push(at(L*q/n));sweepTube(out,M,Q,t=>rr*(Math.round(t*n)%2?0.84:1),10,col);for(const e of[0,1])T.cyl(at(e?L-0.06:0),at(e?L:0.06),rr*1.22,CH,12);},
  // 計器の丸い盤
  gauge(u,v,r,o,c){K.poly(K.ci(u,v,r*1.2,18),o-0.004,o+0.03,DK);K.ring(K.ci(u,v,r*1.2,18),K.ci(u,v,r,18),o+0.03,o+0.05,CH);K.poly(K.ci(u,v,r,18),o+0.03,o+0.034,c||'#e8e4d4');for(let q=0;q<7;q++){const t=(-40+q*43)*Math.PI/180;K.bar([u+Math.cos(t)*r*0.7,v+Math.sin(t)*r*0.7,o+0.036],[u+Math.cos(t)*r*0.9,v+Math.sin(t)*r*0.9,o+0.036],0.008,BK);}K.bar([u,v,o+0.04],[u+r*0.5,v+r*0.45,o+0.04],0.012,'#c02818');}};
  return T;}
function spBuild(out,r,roof){let [w,h,d]=SPG[r.g].z[SPI[r.z]];if(LACUR&&r.g==='st'){w=LACUR.w;d=LACUR.d;if(LACUR.id==='st')h=LACUR.h;}const lv=SPI[r.z],body=shadeHex(CAB,1.03),lo=shadeHex(CAB,0.86),hi=shadeHex(CAB,1.12),T=spKit(out,SPFX,body,lo,hi);
  SPB[r.g]({out,k:r.k,w,h,d,lv,W:w/2,H:h/2,body,lo,hi,T,K:T.K,M:T.M,roof});}
const SPB={};
/* ---- 9 横の大きな収納庫 ---- */
SPB.lk=c=>{const {out,k,w,h,d,lv,W,H,body,lo,hi,T,K,M}=c,{GY,DK,BK,AM,RD}=W4;
  if(k==='lk_three'){ // 絵 1298 の横：縦の扉が並び、上は奥へ傾く。扉に通気口
    const n=[2,3,4][lv],b=0.06,tp=H-h*0.2,o=d*0.9;T.ext(-W,W,[[-H,0],[-H,d*0.8],[-H+0.07,o],[tp,o],[H-0.05,d*0.5],[H,d*0.42],[H,0]],lo);T.ext(-W-0.03,W+0.03,[[tp-0.02,d*0.6],[tp-0.035,d*1.06],[tp+0.005,d*1.06],[tp+0.045,d*0.8]],shadeHex(CAB,0.94),0.01);
    const S2=pkit((u,t,z)=>M(u,tp+0.045+(H-0.095-tp)*t+z*0.7,d*0.87-d*0.37*t+z*0.7),out);
    for(let q=0;q<n;q++){const u0=-W+b+(w-b*2)*q/n+0.02,u1=-W+b+(w-b*2)*(q+1)/n-0.02,v0=-H+0.1,v1=tp-0.07,um=(u0+u1)/2,ww=u1-u0,vh=v1-v0,f=o+0.04;
      K.pan(u0-0.015,u1+0.015,v0-0.015,v1+0.015,0.04,o-0.01,o+0.003,BK);K.pan(u0,u1,v0,v1,0.04,o,f,body,null,0.975);K.frame(u0+0.05,u1-0.05,v0+0.06,v1-0.06,0.04,0.018,f-0.002,f+0.012,hi);
      if(q%3!==1){T.vent(u0+ww*0.22,u1-ww*0.22,v1-vh*0.36,v1-vh*0.14,f);T.txt(u0+ww*0.25,u1-ww*0.25,v0+vh*0.52,f,3);}else{K.frame(um-ww*0.26,um+ww*0.26,v0+vh*0.5,v1-vh*0.14,0.03,0.014,f,f+0.016,hi);K.pan(um-0.07,um+0.07,v0+vh*0.7,v0+vh*0.78,0.01,f,f+0.008,AM);K.box(um-0.05,um+0.05,v0+vh*0.73,v0+vh*0.745,f+0.008,f+0.011,BK);}
      const hs=q%2?-1:1,hu=um+hs*(ww/2-0.085);K.pan(hu-0.045,hu+0.045,v0+vh*0.3,v0+vh*0.46,0.02,f-0.004,f+0.008,BK);K.grip(hu,v0+vh*0.32,hu,v0+vh*0.44,f+0.008,0.035,0.013);for(const t of[0.12,0.5,0.88])T.hinge(um-hs*(ww/2+0.012),v0+vh*t,f-0.012);T.rim(u0+0.03,u1-0.03,v0+0.03,v1-0.03,f,0.01);
      if(q%2===0){S2.frame(u0+ww*0.18,u1-ww*0.18,0.25,0.75,0.03,0.03,-0.004,0.02,DK);S2.pan(u0+ww*0.2,u1-ww*0.2,0.28,0.72,0.02,-0.004,0.008,'#27404e');}else S2.bolts(u0+0.06,0.5,u1-0.06,0.5,0,4,0.013);}
    K.box(-W+0.04,W-0.04,-H-0.05,-H+0.01,0,d*0.7,DK);for(const u of[-W*0.7,W*0.7]){T.sw([[u,-H-0.04,d*0.62],[u,-H-0.2,0.02]],0.028,0,GY);K.pan(u-0.06,u+0.06,-H-0.26,-H-0.12,0.015,0,0.02,DK);}
    T.sw([[-W+0.06,-H+0.05,o+0.075],[W-0.06,-H+0.05,o+0.075]],0.018,0,GY);for(let q=0;q<=n;q++){const u=-W+0.1+(w-0.2)*q/n;T.cyl([u,-H+0.05,d*0.82],[u,-H+0.05,o+0.075],0.013,GY,7);}}
  else if(k==='lk_wide'){ // 絵 1296：上の角が丸く張った横長の箱。2つずつの通気口、左右のはしに黒い溝の枠
    const o=d*0.94,c1=h*0.3,pts=[[-H,0],[-H,d*0.74],[-H+h*0.1,o],[H-c1,o],[H-c1*0.62,d*0.88],[H-c1*0.3,d*0.7],[H-0.02,d*0.44],[H,d*0.34],[H,0]],band=(a,b,s,g,col)=>skin(out,M,[a,b].map(u=>pts.map(p=>[u,p[0]*s,p[1]<=0?0:p[1]+g])),col);
    T.ext(-W+0.05,W-0.05,pts,body);for(const s of[-1,1]){const A=(a,b)=>s>0?[W-b,W-a]:[-W+a,-W+b];band(...A(0,0.07),1.03,0.035,lo);band(...A(0.07,0.14),1.012,0.012,BK);band(...A(0.14,0.21),1.02,0.026,hi);}
    const x0=-W+0.26,x1=W-0.26,vm=H-c1-0.04,np=[1,2,3][lv],S2=pkit((x,y,t)=>M(x,H-c1*0.8+c1*0.5*y+t*0.6,d*0.92-d*0.22*y+t*0.8),out);K.box(x0,x1,vm,vm+0.02,o-0.01,o+0.004,BK);K.box(x0,x1,-H+h*0.13,-H+h*0.145,o-0.01,o+0.004,BK);
    for(let q=0;q<np;q++){const a=x0+(x1-x0)*q/np,b=x0+(x1-x0)*(q+1)/np,m=(a+b)/2,ww=b-a;if(q)K.box(a-0.008,a+0.008,-H+h*0.14,vm,o-0.01,o+0.004,BK);
      for(const e of[-1,1]){const u=m+e*ww*0.2,g=Math.min(0.16,ww*0.15);for(let z=-1;z<=1;z++){const uu=u+z*g*0.68;K.pan(uu-g*0.26,uu+g*0.26,H-c1-h*0.28,H-c1-h*0.1,0.02,o-0.004,o+0.006,BK);K.frame(uu-g*0.32,uu+g*0.32,H-c1-h*0.295,H-c1-h*0.085,0.028,0.014,o-0.004,o+0.02,hi);}}
      K.pan(m-ww*0.36,m+ww*0.36,-H+h*0.17,-H+h*0.36,0.04,o-0.004,o+0.022,hi,null,0.97);T.rim(m-ww*0.34,m+ww*0.34,-H+h*0.19,-H+h*0.34,o+0.022,0.01);T.txt(m-ww*0.12,m+ww*0.1,-H+h*0.3,o+0.022,2);
      const nl=Math.max(2,Math.round(ww/0.5));for(let z=0;z<nl;z++){const u=a+ww*(z+0.5)/nl;T.latch(u,vm-0.02,o);S2.pan(u-0.04,u+0.04,0.1,0.8,0.01,-0.01,0.025,GY);S2.bolt(u,0.3,0.025,0.011);S2.bolt(u,0.62,0.025,0.011);}}
    K.box(-W+0.06,W-0.06,-H-0.035,-H+0.01,0,d*0.72,DK);if(lv)for(const s of[-1,1])K.pan(s*(W-0.35)-0.05,s*(W-0.35)+0.05,-H+h*0.42,-H+h*0.5,0.02,o-0.004,o+0.01,RD,{em:1,glow:0.15});
    for(let q=0;q<=lv+1;q++){const u=-W+0.3+(w-0.6)*q/(lv+1);skin(out,M,[u-0.025,u+0.025].map(x=>[[x,-H,d*0.6],[x,-H-0.02,d*0.6],[x,-H-0.2,0.03],[x,-H-0.2,0]]),GY);}}
  else{ // 絵 1298 の後ろ：上の段が張り出し、下の段は引っこむ。境に黒いすき間と水切り
    const v1=H-h*0.46,o2=d,o1=d*0.62,n=[2,3,4][lv];T.ext(-W+0.04,W-0.04,[[-H,0],[-H,o1*0.8],[-H+0.06,o1],[v1,o1],[v1,0]],lo);T.ext(-W,W,[[v1-h*0.08,0],[v1-h*0.02,o1*0.9],[v1+h*0.07,o2],[H-h*0.07,o2*0.97],[H,o2*0.78],[H,0]],body);
    T.ext(-W-0.025,W+0.025,[[H-h*0.02,o2*0.7],[H-h*0.075,o2*1.05],[H-h*0.045,o2*1.07],[H+0.025,o2*0.74]],hi,0.01);K.box(-W+0.05,W-0.05,v1-h*0.1,v1-h*0.06,0,o1+0.02,BK);
    for(let q=0;q<n;q++){const a=-W+0.05+(w-0.1)*q/n+0.015,b=-W+0.05+(w-0.1)*(q+1)/n-0.015,m=(a+b)/2,ww=b-a,o=o2*0.985,va=v1+h*0.09,vb=H-h*0.09;
      K.frame(a,b,va,vb,0.03,0.012,o-0.02,o+0.01,BK);K.pan(a+0.02,b-0.02,va+0.02,vb-0.02,0.03,o-0.02,o+0.026,body,null,0.98);if(q===n-1){K.frame(m-ww*0.28,m+ww*0.28,(va+vb)/2-0.02,vb-0.06,0.03,0.02,o+0.02,o+0.045,DK);K.pan(m-ww*0.26,m+ww*0.26,(va+vb)/2,vb-0.08,0.02,o+0.02,o+0.03,'#27404e');}else{T.txt(a+ww*0.2,b-ww*0.2,vb-(vb-va)*0.2,o+0.026,3,q?'#7a2c1c':'#5a3a20');K.pan(b-0.11,b-0.05,va+0.05,va+(vb-va)*0.36,0.015,o+0.02,o+0.03,BK);K.grip(b-0.08,va+0.07,b-0.08,va+(vb-va)*0.33,o+0.03,0.03,0.011);}
      T.hinge(a+0.01,va+0.08,o+0.014);T.hinge(a+0.01,vb-0.08,o+0.014);T.rim(a+0.05,b-0.05,va+0.05,vb-0.05,o+0.026,0.01);
      const c0=-H+0.08,c1=v1-h*0.13;if(q%2===0){for(let z=0;z<2;z++){const y0=c0+(c1-c0)*z/2+0.01,y1=c0+(c1-c0)*(z+1)/2-0.01;K.pan(a,b,y0,y1,0.02,o1-0.01,o1+0.004,BK);K.pan(a+0.01,b-0.01,y0+0.01,y1-0.01,0.02,o1,o1+0.028,body,null,0.975);K.grip(m-ww*0.16,(y0+y1)/2,m+ww*0.16,(y0+y1)/2,o1+0.028,0.032,0.011);T.latch(a+0.08,(y0+y1)/2,o1+0.028);}}
      else{K.pan(a,b,c0,c1,0.02,o1-0.02,o1+0.004,'#26282a');for(let z=0;z<3;z++){const u=a+ww*(z+0.8)/3.6,rr=0.03+0.01*(z%2);T.sw([[u,c0-0.03,o1-0.02],[u,c0+0.05,o1+0.05],[u,c1-0.1,o1+0.05],[u+0.05,c1-0.01,o1-0.02]],rr,0.06,[GY,'#8a6a3a',W4.CH][z%3]);T.cyl([u,(c0+c1)/2-0.02,o1+0.05],[u,(c0+c1)/2+0.02,o1+0.05],rr*1.3,DK);}K.box(a,b,(c0+c1)/2-0.012,(c0+c1)/2+0.012,o1,o1+0.045,DK);}}
    for(const u of[-W*0.6,W*0.6])T.ext(u-0.05,u+0.05,[[-H,o1*0.8],[-H-0.03,o1*0.8],[-H-0.18,0.03],[-H-0.18,0]],GY,0.005);}};
/* ---- 11 縦長の機器の箱（絵 1297） ---- */
SPB.tb=c=>{const {out,k,w,h,d,lv,H,T,K,M}=c,{CH,GY,DK,BK,AM,RD,LN,OR}=W4;
  const one=(x,bw,col,lamp)=>{const w2=bw/2,l2=shadeHex(col,0.8),h2=shadeHex(col,1.12),f=d*0.9;skin(out,M,[[-H,0.86],[-H+0.05,1],[H-0.05,1],[H,0.86]].map(([v,s])=>[[-w2*s,0],[-w2*s,d*0.8*s],[-w2*s+0.04,f*s],[w2*s-0.04,f*s],[w2*s,d*0.8*s],[w2*s,0]].map(([u,o])=>[x+u,v,o])),col);
    for(const v of[-H+h*0.2,0.02,H-h*0.2])skin(out,M,[v-0.025,v+0.025].map(y=>[[-w2-0.015,0],[-w2-0.015,d*0.82],[-w2+0.035,d*0.93],[w2-0.035,d*0.93],[w2+0.015,d*0.82],[w2+0.015,0]].map(([u,o])=>[x+u,y,o])),l2);
    T.sw([[x-bw*0.2,H-0.02,f*0.5],[x-bw*0.2,H+0.07,f*0.5],[x+bw*0.2,H+0.07,f*0.5],[x+bw*0.2,H-0.02,f*0.5]],0.014,0.04,CH);
    if(lamp){const nn=[4,6,8][lv];for(let q=0;q<nn;q++){const v=-H+h*0.07+h*0.86*(q+0.5)/nn;K.pan(x-w2+0.025,x-w2+0.145,v-0.05,v+0.05,0.02,f-0.02,f+0.014,DK);K.poly(K.ci(x-w2+0.085,v,0.042,12),f+0.014,f+0.045,q%3===1?OR:RD,{em:1,glow:0.35},0.75);}
      for(const s of[1,-1]){const v=s*h*0.22;K.pan(x-w2+0.17,x+w2-0.05,v-h*0.12,v+h*0.12,0.02,f-0.004,f+0.022,h2,null,0.96);T.gauge(x+0.06,v+h*0.02,bw*0.12,f+0.02);}T.latch(x+w2-0.07,0.07,f+0.02);T.txt(x-w2+0.19,x+w2-0.07,h*0.085,f,1,'#e8e8e0');}
    else{for(const s of[-1,1])K.bolts(x+s*(w2-0.05),-H+0.06,x+s*(w2-0.05),H-0.06,f,Math.round(h/0.11),0.013,h2);T.vent(x-bw*0.26,x+bw*0.26,h*0.14,h*0.32,f);K.pan(x-bw*0.28,x+bw*0.28,-h*0.14,h*0.07,0.02,f-0.004,f+0.016,h2,null,0.97);K.pan(x-bw*0.2,x+bw*0.2,0,h*0.045,0.01,f+0.016,f+0.02,AM);K.box(x-bw*0.15,x+bw*0.1,h*0.018,h*0.026,f+0.02,f+0.023,BK);K.grip(x-bw*0.16,-h*0.08,x+bw*0.16,-h*0.08,f+0.016,0.04,0.013);for(const e of[-1,1])T.latch(x+e*bw*0.2,-h*0.29,f);}
    for(const v of[-H+0.12,H-0.12])for(const s of[-1,1]){K.pan(x+s*(w2+0.035)-0.04,x+s*(w2+0.035)+0.04,v-0.05,v+0.05,0.012,0,0.022,DK);K.bolt(x+s*(w2+0.045),v,0.022,0.015);}
    for(const e of[-0.2,0.05,0.25])T.sw([[x+bw*e,-H+0.02,f*0.5],[x+bw*e,-H-0.07,f*0.5],[x+bw*e*0.7,-H-0.16,0]],0.017,0.06,e===0.05?'#a02820':'#1e1e1c',7);};
  if(k==='tb_lamp')one(0,w,'#4a78a4',1);else if(k==='tb_rivet')one(0,w,'#8a8e8c',0);else{one(-w*0.6,w,'#4a78a4',1);one(w*0.6,w*0.94,'#8a8e8c',0);for(const v of[H*0.55,-H*0.45])T.sw([[-w*0.2,v,d*0.88],[-w*0.2,v,d*1.12],[w*0.3,v-0.06,d*1.12],[w*0.3,v-0.06,d*0.86]],0.02,0.05,'#1e1e1c',8);}};
/* ---- 10 むき出しの機械（絵 1298・1294） ---- */
SPB.mc=c=>{const {out,k,w,h,d,lv,W,H,body,lo,hi,T,K,M}=c,{CH,GY,DK,BK,RD}=W4;
  if(k==='mc_pipe'){ // 角ばった機械の箱の上から、太い灰色の管が曲がって出る
    K.pan(-W,W,-H,H,0.05,0,0.03,'#3a3c3c');T.rim(-W+0.04,W-0.04,-H+0.04,H-0.04,0.03,0.012);const nb=[2,3,4][lv],bh=h*0.56;for(let q=0;q<nb;q++){const a=-W+0.07+(w-0.14)*q/nb+0.012,b=-W+0.07+(w-0.14)*(q+1)/nb-0.012,ww=b-a,m=(a+b)/2,tp=-H+0.06+bh*(q%2?0.86:1),f=d*(q%2?0.62:0.8),e=Math.min(0.05,ww*0.14);
      skin(out,M,[[-H+0.05,0.9],[-H+0.1,1],[tp-0.05,1],[tp,0.88]].map(([v,s])=>[[-ww/2*s,0],[-ww/2*s,f*s-e],[-ww/2*s+e,f*s],[ww/2*s-e,f*s],[ww/2*s,f*s-e],[ww/2*s,0]].map(([u,o])=>[m+u,v,o])),q%2?lo:body);
      if(q%2){K.pan(a+ww*0.14,b-ww*0.14,-H+bh*0.2,tp-bh*0.14,0.025,f-0.004,f+0.02,body,null,0.97);T.rim(a+ww*0.2,b-ww*0.2,-H+bh*0.26,tp-bh*0.2,f+0.02,0.009);K.grip(m,-H+bh*0.4,m,-H+bh*0.62,f+0.02,0.032,0.011);}else{T.vent(a+ww*0.16,b-ww*0.16,-H+bh*0.5,-H+bh*0.82,f);K.pan(a+ww*0.18,b-ww*0.18,-H+bh*0.2,-H+bh*0.42,0.02,f-0.004,f+0.014,hi);T.txt(a+ww*0.24,b-ww*0.24,-H+bh*0.37,f+0.014,2);K.lamp(b-ww*0.2,tp-bh*0.1,f,0.026,{col:RD,g:0.4});}
      // 上へ出て横へ曲がり、壁へ入る管
      const rr=ww*0.17,y=tp-0.03,top=H-0.1-rr-(q%2)*rr*2.4,dir=m>0.01?-1:1,eu=clamp(m+dir*ww*0.95,-W+0.1,W-0.1),px=m-dir*ww*0.12,po=f*0.5;T.sw([[px,y,po],[px,top,po],[eu,top,po],[eu,top,0]],rr,rr*2.2,q%2?'#70767a':'#8c9296',14);T.cyl([px,y,po],[px,y+0.05,po],rr*1.45,DK,14);for(let z=0;z<6;z++){const t=z/6*6.283;T.cyl([px+Math.cos(t)*rr*1.22,y+0.05,po+Math.sin(t)*rr*1.22],[px+Math.cos(t)*rr*1.22,y+0.07,po+Math.sin(t)*rr*1.22],0.011,CH,6);}
      T.cyl([px,(y+top)/2-0.05,po],[px,(y+top)/2,po],rr*1.2,GY,14);T.cyl([eu,top,0],[eu,top,0.06],rr*1.5,DK,14);}
    for(let q=0;q<3;q++)T.sw([[-W+0.1+q*0.06,-H+0.1,d*0.2],[-W+0.1+q*0.06,-H-0.1-q*0.03,d*0.35],[W-0.2-q*0.1,-H-0.1-q*0.03,d*0.35],[W-0.2-q*0.1,-H+0.1,d*0.2]],0.022,0.07,['#8a6a3a',GY,'#a02820'][q],8);}
  else if(k==='mc_rib'){ // 黒いくぼみの中を、蛇腹の管が斜めに走る
    K.pan(-W,W,-H,H,0.06,0,0.03,lo);K.pan(-W+0.07,W-0.07,-H+0.07,H-0.07,0.04,0.02,0.034,'#1c1e20');K.frame(-W,W,-H,H,0.06,0.075,0.02,0.1,body);T.rim(-W+0.037,W-0.037,-H+0.037,H-0.037,0.1,0.012);
    const n=[3,4,6][lv],rr=h*0.5/n*0.46,z=0.06+rr;for(let q=0;q<n;q++){const t=(q+0.5)/n,v0=H-0.12-h*0.46*t,v1=-H+0.14+h*0.42*(1-t),u0=-W+0.05,u1=W-0.14-w*0.3*t;T.rib([[u0,v0,z*0.6],[u0+w*0.14,v0,z+0.02],[u1-w*0.16,v1+rr,z+0.02],[u1,v1-h*0.06,z*0.8],[u1+0.01,-H+0.05,z*0.6]],rr,h*0.1,q%2?'#5c6064':'#8a9094');}
    const zo=z+rr*1.3;for(const t of[0.34,0.62]){const u=-W+w*t;K.bar([u-0.05,-H+0.08,zo],[u+w*0.1,H-0.08,zo],0.045,GY);for(const [a,v] of[[-0.05,-H+0.09],[w*0.1,H-0.09]]){T.cyl([u+a,v,0.03],[u+a,v,zo+0.03],0.022,DK,8);K.bolt(u+a,v,zo+0.02,0.016);}}
    const bw=w*0.24,bc=W-0.12-bw/2;skin(out,M,[[H-h*0.38,0.9],[H-h*0.35,1],[H-0.14,1],[H-0.1,0.9]].map(([v,s])=>[[-bw/2*s,0.03],[-bw/2*s,d*0.7*s],[-bw/2*s+0.03,d*0.8*s],[bw/2*s-0.03,d*0.8*s],[bw/2*s,d*0.7*s],[bw/2*s,0.03]].map(([u,o])=>[bc+u,v,o])),body);K.lamp(bc,H-h*0.18,d*0.8,bw*0.15,{col:RD,g:0.5,rim:DK});T.txt(bc-bw*0.3,bc+bw*0.3,H-h*0.27,d*0.8,2);
    for(let q=0;q<[2,3,4][lv];q++){const u=-W+0.16+q*0.1;T.sw([[u,-H+0.34,0.04],[u,-H+0.28,0.1],[u,-H-0.12,0.11],[u,-H-0.2,0]],0.028,0.05,[CH,'#8a6a3a',GY][q%3]);T.cyl([u,-H+0.12,0.1],[u,-H+0.16,0.1],0.038,DK);}}
  else{ // 縦に積んだ機械。計器・弁の輪・黄色い丸ふた
    T.ext(-W,W,[[-H,0],[-H,d*0.5],[-H+0.06,d*0.6],[H-0.06,d*0.6],[H,d*0.5],[H,0]],'#4a4e50');const f=d*0.6,c2=w*0.1;T.ext(-W+0.06,c2,[[H*0.1,f-0.02],[H*0.1,d*0.92],[H*0.16,d],[H*0.84,d],[H*0.92,d*0.9],[H*0.92,f-0.02]],body);K.pan(-W+0.11,c2-0.05,H*0.24,H*0.78,0.03,d-0.004,d+0.018,hi,null,0.97);T.rim(-W+0.14,c2-0.08,H*0.29,H*0.73,d+0.018,0.01);T.txt(-W+0.2,c2-0.16,H*0.6,d+0.018,2);K.grip(-W+0.2,H*0.38,c2-0.16,H*0.38,d+0.018,0.035,0.012);
    const gr=Math.min(0.15,w*0.085);for(let q=0;q<[2,2,4][lv];q++)T.gauge(c2+(W-c2)*(q%2?0.74:0.28),H*(0.74-Math.floor(q/2)*0.38),gr*(q%2?0.8:1),f);
    const vu=c2+(W-c2)*0.5,vv=lv===2?-H*0.06:H*0.14,vr=Math.min(0.2,w*0.12),ve=d*1.05;T.cyl([vu,vv,f],[vu,vv,ve],vr*0.2,CH,10);const rg=[];for(let q=0;q<=18;q++){const t=q/18*6.2832;rg.push([vu+Math.cos(t)*vr,vv+Math.sin(t)*vr,ve]);}T.sw(rg,vr*0.13,0,'#b03020',8);for(let q=0;q<5;q++){const t=q/5*6.283;K.bar([vu,vv,ve],[vu+Math.cos(t)*vr,vv+Math.sin(t)*vr,ve],vr*0.16,'#b03020');}K.bolt(vu,vv,ve+0.02,vr*0.24);
    const cr=h*0.14,cy=-H*0.52,co=f+cr*0.6;T.cyl([-W+0.08,cy,co],[W*0.5,cy,co],cr,'#7c8286',18);for(const u of[-W+0.12,-W*0.35,W*0.1,W*0.46])T.cyl([u-0.02,cy,co],[u+0.02,cy,co],cr*1.1,DK,18);K.poly(K.ci(W*0.75,cy,cr*0.9,18),f,f+0.06,'#d8a828',null,0.85);K.ring(K.ci(W*0.75,cy,cr*1.12,18),K.ci(W*0.75,cy,cr*0.92,18),f-0.004,f+0.04,DK);K.bar([W*0.75-cr*0.6,cy,f+0.07],[W*0.75+cr*0.6,cy,f+0.07],0.03,'#a87c18');
    T.sw([[-W*0.5,cy+cr*0.8,co],[-W*0.5,H*0.02,co],[-W*0.5,H*0.14,f+0.05]],0.035,0.06,CH);T.sw([[0,cy+cr*0.8,co],[0,-H*0.16,co],[vu,-H*0.16,f+cr*0.5],[vu,vv,f+0.02]],0.028,0.08,'#b87a3a');T.sw([[-W*0.7,-H+0.05,f-0.05],[-W*0.7,-H-0.12,f-0.05],[-W*0.7,-H-0.2,0]],0.04,0.07,GY);T.sw([[W*0.3,-H+0.05,f-0.05],[W*0.3,-H-0.12,f-0.05],[W*0.3,-H-0.2,0]],0.03,0.07,'#1e1e1c');
    T.sw([[-W*0.6,H*0.9,d*0.7],[-W*0.6,H+0.1,d*0.7],[W*0.2,H+0.1,d*0.5],[W*0.2,H*0.96,d*0.4]],0.035,0.08,GY);T.rim(-W+0.035,W-0.035,-H+0.08,H-0.08,f,0.011);}};
/* ---- 12 床下の機械（絵 1297） ---- */
SPB.ug=c=>{const {out,k,w,h,d,lv,W,H,T,K,M}=c,{CH,GY,DK,BK,AM,OR}=W4;
  if(k==='ug_hub'){const R=Math.min(W,H)*0.98;K.pan(-W,W,-H*0.55,H*0.7,0.06,0,d*0.34,'#3c4042',null,0.95);T.rim(-W+0.06,W-0.06,-H*0.46,H*0.6,d*0.34,0.014);skin(out,M,[[0,1.02],[0.3,1.02],[0.38,0.95],[0.56,0.9],[0.66,0.62],[0.86,0.56],[0.92,0.46]].map(([o,s])=>K.ci(0,0,R*s,24).map(([u,v])=>[u,v,o*d])),'#5a6064');
    K.ring(K.ci(0,0,R*1.02,24),K.ci(0,0,R*0.78,24),d*0.4,d*0.56,'#6c7276');for(let q=0;q<16;q++){const t=q/16*6.283;K.bolt(Math.cos(t)*R*0.9,Math.sin(t)*R*0.9,d*0.56,0.02+0.006*lv);}for(let q=0;q<8;q++){const t=(q+0.5)/8*6.283,a=Math.cos(t),s=Math.sin(t);K.bar([a*R*0.4,s*R*0.4,d*0.8],[a*R*0.8,s*R*0.8,d*0.58],0.05,'#4a4f53');}
    K.poly(K.ci(0,0,R*0.4,6),d*0.9,d,'#8a8e90',null,0.9);K.poly(K.ci(0,0,R*0.2,16),d,d*1.06,CH,null,0.8);K.box(-R*0.14,R*0.14,-0.02,0.02,d*1.06,d*1.07,BK);
    for(const s of[-1,1]){T.cyl([s*R*0.9,-H*0.1,d*0.22],[s*(W+0.28),-H*0.1,d*0.22],R*0.15,'#7c8286',14);T.cyl([s*(W+0.02),-H*0.1,d*0.22],[s*(W+0.1),-H*0.1,d*0.22],R*0.24,DK,14);T.cyl([s*(W+0.28),-H*0.1,d*0.22],[s*(W+0.32),-H*0.1,d*0.22],R*0.21,GY,14);}
    K.pan(-W+0.05,-W*0.62,H*0.4,H*0.62,0.02,d*0.33,d*0.36,AM);T.sw([[W*0.8,H*0.6,d*0.3],[W*0.8,H*0.95,d*0.42],[W*0.3,H*1.02,d*0.42],[W*0.25,H*0.75,d*0.5]],0.028,0.08,'#1e1e1c');T.cyl([-W*0.75,-H*0.5,d*0.2],[-W*0.75,-H*0.72,d*0.2],0.04,CH,10);}
  else if(k==='ug_gauge'){T.ext(-W,W,[[-H,0],[-H,d*0.7],[-H+h*0.14,d*0.92],[H-h*0.14,d*0.92],[H,d*0.7],[H,0]],'#34383a',0.05);const f=d*0.92,g=Math.min(w*0.15,h*0.15);K.pan(-W+0.06,W*0.34,-H+h*0.16,H-h*0.16,0.04,f-0.004,f+0.02,'#4a4f52');for(const a of[-1,1])for(const b of[-1,1]){const u=-W*0.3+a*g*1.15,v=b*g*1.15;K.ring(K.ci(u,v,g,18),K.ci(u,v,g*0.78,18),f+0.016,f+0.055,CH);K.poly(K.ci(u,v,g*0.8,18),f+0.016,f+0.026,'#4aa8e0',{em:1,glow:0.45});for(let q=0;q<6;q++){const t=(-30+q*48)*Math.PI/180;K.bar([u+Math.cos(t)*g*0.5,v+Math.sin(t)*g*0.5,f+0.03],[u+Math.cos(t)*g*0.7,v+Math.sin(t)*g*0.7,f+0.03],0.008,'#e8f4ff');}K.bar([u,v,f+0.033],[u+g*0.4*a,v+g*0.4,f+0.033],0.012,'#ffffff');}
    T.vent(W*0.42,W-0.06,0.02,H-h*0.17,f);K.pan(W*0.42,W-0.06,-H+h*0.17,-0.03,0.02,f-0.004,f+0.018,OR);T.txt(W*0.48,W-0.1,-h*0.1,f+0.018,2,BK);T.rim(-W+0.03,W-0.03,-H+h*0.145,H-h*0.145,f,0.011);for(const u of[-W*0.7,-W*0.2,W*0.3,W*0.75]){const q=u>0,e=u+(q?0.14:-0.14);T.sw([[u,-H+0.03,d*0.5],[u,-H-0.1,d*0.5],[e,-H-0.1,d*0.3],[e,-H-0.1,0]],0.026,0.06,q?'#8a6a3a':'#1e1e1c');T.cyl([u,-H-0.01,d*0.5],[u,-H-0.05,d*0.5],0.04,CH,8);}for(const s of[-1,1]){T.ext(s*W*0.8-0.05,s*W*0.8+0.05,[[H-0.02,0],[H-0.02,d*0.6],[H+0.05,d*0.5],[H+0.12,0.02],[H+0.12,0]],GY,0.005);}}
  else{const z=d*0.55,bx=(x,hz,hy,col)=>skin(out,M,x.map(([u,s])=>rsec(0,-hz*s,hz*s,-hy*s,hy*s,0.1,0.1).map(p=>[u,p[2],z+p[1]])),col);bx([[-0.2*w,0.7],[-0.15*w,1],[0.15*w,1],[0.2*w,0.7]],d*0.46,H*0.8,'#4c5154');for(const u of[-0.1,0,0.1])bx([[u*w-0.02,1],[u*w+0.02,1]],d*0.5,H*0.86,'#5e6468');
    for(const s of[-1,1]){T.cyl([s*w*0.17,0,z],[s*w*0.24,0,z],h*0.22,DK,16);for(let q=0;q<8;q++){const t=q/8*6.283;T.cyl([s*w*0.24,Math.cos(t)*h*0.18,z+Math.sin(t)*h*0.18],[s*(w*0.24+0.025),Math.cos(t)*h*0.18,z+Math.sin(t)*h*0.18],0.016,CH,6);}T.cyl([s*w*0.24,0,z],[s*w*0.42,0,z],h*0.1,'#8a9094',14);T.cyl([s*w*0.36,0,z],[s*w*0.39,0,z],h*0.135,GY,14);
      K.bar([s*w*0.41,0,z],[s*w*0.5,0,z],h*0.17,'#5a5f62');T.cyl([s*w*0.455,-h*0.15,z],[s*w*0.455,h*0.15,z],h*0.055,CH,10);T.cyl([s*w*0.5,0,z],[s*w*0.56,0,z],h*0.17,DK,16);T.cyl([s*w*0.56,0,z],[s*w*0.6,0,z],h*0.12,'#8a9094',14);
      T.ext(s*w*0.3-0.06,s*w*0.3+0.06,[[h*0.1,z*0.4],[h*0.14,z+0.08],[-h*0.14,z+0.08],[-h*0.1,z*0.4],[-h*0.3,0],[h*0.3,0]],GY,0.008);}
    const f=z+d*0.5;K.poly(K.ci(0,0,h*0.19,18),f-0.04,f+0.04,'#6c7276',null,0.9);for(let q=0;q<8;q++){const t=q/8*6.283;K.bolt(Math.cos(t)*h*0.145,Math.sin(t)*h*0.145,f+0.04,0.015);}K.poly(K.ci(0,0,h*0.07,6),f+0.04,f+0.07,CH);T.cyl([0,H*0.78,z],[0,H*0.98,z],0.05,'#d8a828',10);T.cyl([w*0.07,-H*0.78,z],[w*0.07,-H*0.94,z],0.04,CH,6);K.pan(-w*0.1,w*0.1,H*0.46,H*0.62,0.015,f-0.02,f+0.012,AM);}};
/* ---- 13 乗り降りの足場（絵 1292・1293） ---- */
SPB.st=c=>{const {out,k,w,h,d,lv,W,T,K,M}=c,{CH,GY,DK,AM}=W4,rr=h*0.5,n=LACUR?Math.max(w<0.9?1:2,Math.ceil(w/1.2)):[2,3,4][lv],n1=Math.max(1,n-1);
  const br=(u,y,o)=>{T.ext(u-0.04,u+0.04,[[y-0.02,0],[y+0.22,0],[y+0.22,0.025],[y+0.05,o],[y-0.03,o]],GY,0.006);K.pan(u-0.08,u+0.08,y+0.02,y+0.26,0.015,0,0.022,DK);for(const e of[-0.058,0.058])K.bolt(u+e,y+0.2,0.022,0.014);};
  if(k==='st_tube'){const C8=Math.cos(Math.PI/8),S8=Math.sin(Math.PI/8),oc=K.ci(0,0,rr,8).map(([a,b])=>[a*C8-b*S8,a*S8+b*C8]),z=d-rr,sec=(u,s)=>oc.map(([a,b])=>[u,a*s,z+b*s]),nj=n+1;skin(out,M,[[-W,0.7],[-W+0.05,1],[W-0.05,1],[W,0.7]].map(([u,s])=>sec(u,s)),'#8e9498');for(let q=0;q<=nj;q++){const u=-W+0.16+(w-0.32)*q/nj;skin(out,M,[[u-0.035,1.06],[u-0.025,1.14],[u+0.025,1.14],[u+0.035,1.06]].map(([x,s])=>sec(x,s)),'#62686c');}
    for(let q=0;q<nj;q++){const a=-W+0.16+(w-0.32)*q/nj+0.1,b=-W+0.16+(w-0.32)*(q+1)/nj-0.1;for(let x=a;x<b;x+=0.07)out.push(beamPart(M(x,rr*0.94,z-rr*0.36),M(x+0.03,rr*0.94,z+rr*0.36),0.016,'#4c5256'));}for(let q=0;q<n;q++)br(n<2?0:-W+0.3+(w-0.6)*q/n1,-rr*0.4,z);for(const s of[-1,1])T.cyl([s*W,0,z],[s*(W+0.02),0,z],rr*0.4,DK,10);}
  else if(k==='st_tread'){T.sw([[-W,0,0.05],[-W,0,d],[W,0,d],[W,0,0.05]],rr*0.42,0.14,'#7c8286',10);K.box(-W+0.04,W-0.04,-0.01,0.025,0.03,d-0.02,'#4e5356');for(let x=-W+0.12,q=0;x<W-0.1;x+=0.085,q++)for(let z=0.1;z<d-0.12;z+=0.085)out.push(beamPart(M(x-0.02,0.032,z+(q%2?0.02:-0.02)),M(x+0.02,0.032,z+(q%2?-0.02:0.02)),0.014,'#a0a6aa'));K.box(-W+0.07,W-0.07,0.024,0.034,d-0.1,d-0.05,'#d8a828');for(let q=0;q<n;q++)br(n<2?0:-W+0.25+(w-0.5)*q/n1,-0.06,d*0.86);for(const s of[-1,1])K.lamp(s*(W-0.2),-0.001,d+rr*0.3,0.03,{col:AM,g:0.4});}
  else{for(let q=0;q<n;q++){const u=n<2?0:-W+0.3+(w-0.6)*q/n1,dr=LACUR?LACUR.h:0.34+0.1*lv,sw2=0.2,sn=LACUR?Math.max(1,Math.round(dr/0.24)):2;for(const s of[-1,1]){T.sw([[u+s*sw2,0.12,0.02],[u+s*sw2,0.04,0.12],[u+s*sw2,-dr*0.5,0.16],[u+s*sw2,-dr,0.2]],0.022,0.1,GY);K.pan(u+s*sw2-0.04,u+s*sw2+0.04,0.07,0.18,0.012,0,0.02,DK);K.bolt(u+s*sw2,0.155,0.02,0.012);}
      for(const [y,o] of LACUR?Array.from({length:sn},(_,q)=>[-dr*(q+1)/sn,0.13+0.07*(q+1)/sn]):[[-dr*0.48,0.16],[-dr,0.2]]){T.ext(u-sw2-0.03,u+sw2+0.03,[[y-0.02,o-0.09],[y+0.015,o-0.1],[y+0.02,o+0.1],[y-0.03,o+0.09]],'#565b5e',0.006);for(let x=-sw2+0.03;x<sw2;x+=0.055)K.box(u+x-0.01,u+x+0.01,y+0.015,y+0.034,o-0.085,o+0.085,'#a0a6aa');}}
    T.sw([[-W+0.05,0.1,0.07],[W-0.05,0.1,0.07]],0.035,0,'#7c8286');for(let q=0;q<=n;q++){const u=-W+0.1+(w-0.2)*q/n;T.cyl([u,0.1,0],[u,0.1,0.07],0.028,DK,8);}}};
/* ---- 15 張り出した鏡（絵 1295・1296）。腕は面から外へ、鏡は後ろを向く ---- */
SPB.mr=c=>{const {out,k,w,d,lv,H,body,T,K,M}=c,{CH,GY,DK,BK,LN,AM}=W4,ro=0.014+0.004*lv;
  const base=y=>{K.pan(-0.05,0.05,y-0.07,y+0.07,0.02,0,0.025,DK);K.bolt(0,y+0.045,0.025,0.013);K.bolt(0,y-0.045,0.025,0.013);};
  const face=(cy,hh,ww,o,rd)=>{const t=ww*0.5,sh=(x,s)=>(rd?K.ci(0,0,ww,20):K.rr(-ww,ww,-hh,hh,Math.min(ww,hh)*0.5,4)).map(([a,b])=>[x,cy+b*s,o+a*s]);skin(out,M,[sh(-t*0.7,1),sh(-t*0.2,1.03),sh(t*0.5,0.9),sh(t*0.95,0.6)],body);skin(out,M,[sh(-t*0.72-0.012,0.97),sh(-t*0.7,1.04)],BK);skin(out,M,[sh(-t*0.72-0.022,0.88),sh(-t*0.72-0.01,0.9)],'#9cc4d8',1,{em:1,glow:0.08});
    const Q=pkit((u,v,z)=>M(t*0.95+z,cy+v,o+u),out);Q.bolt(0,hh*0.2,0,0.014);Q.bolt(0,-hh*0.2,0,0.014);};
  if(k==='mr_tall'){const o=d*0.72+w/2;for(const s of[-1,1]){base(s*H*0.62);T.sw([[0,s*H*0.62,0],[0.03,s*H*0.62,d*0.3],[0.03,s*H*1.14,o-0.06],[0,s*H*1.14,o]],ro,0.06,GY);}T.cyl([0,-H*1.14,o],[0,H*1.14,o],ro,GY,8);face(0,H,w/2,o);for(const s of[-1,1])T.cyl([0,s*H*0.98,o],[0,s*H*1.1,o],ro*1.8,DK,10);
    skin(out,M,[[-0.07,0.2],[-0.05,0.75],[0,1],[0.06,0.9],[0.08,0.5]].map(([x,s])=>K.ci(0,0,w*0.17,12).map(([a,b])=>[x,-H*1.14-w*0.17+b*s,o+a*s])),LN);}
  else if(k==='mr_round'){const o=d*0.8,R=H*0.5;base(-H*0.7);base(-H*0.3);T.sw([[0,-H*0.7,0],[0.02,-H*0.7,o*0.5],[0.02,-H*0.7,o],[0.02,H*0.2,o]],ro*1.1,0.1,CH);T.sw([[0,-H*0.3,0],[0.02,-H*0.45,o*0.55],[0.02,-H*0.66,o*0.8]],ro*0.8,0.04,CH);T.cyl([0.02,-H*0.2,o],[0.02,-H*0.1,o],ro*2,DK,10);face(H*0.45,R,R,o,1);}
  else{const o=d*0.74+w/2,oe=o+w*0.5+0.04;base(H*0.75);base(-H*0.6);T.sw([[0,H*0.75,0],[0,H*0.75,d*0.3],[0,H*1.3,d*0.5],[0,H*1.3,oe],[0,-H*1.1,oe],[0,-H*1.1,d*0.5],[0,-H*0.6,d*0.3],[0,-H*0.6,0]],ro*1.1,0.08,GY);face(H*0.42,H*0.7,w/2,o);face(-H*0.66,H*0.26,w/2,o);for(const y of[H*0.42,-H*0.66])K.bar([0,y,o],[0,y,oe],0.03,DK);}};
/* ---- 16 アンテナと金具・17 屋根の観測筒（絵 1298・1295）。屋根では上へ、壁では腕で外へ出して上へ立つ ---- */
function spStand(c){const {out,d,roof,T,K,M}=c,{GY,DK}=W4,ot=roof?0:Math.max(0.2,d*0.9),G=(a,b,e)=>roof?M(a,-e,b):M(a,b,ot+e);
  return{G,Q:pkit((u,v,o)=>G(u,v,o),out),tb:(ps,rr,f,col,n)=>sweepTube(out,G,f?filPath(ps,f,6):ps,rr,n||10,col),cy:(a,b,rr,col,n,op)=>out.push(wcyl(G(...a),G(...b),rr,n||12,col,op)),
    foot(x,s,sd){sd=sd||s;const F=pkit((u,v,o)=>G(x+u,o,v),out);F.pan(-s,s,-sd,sd,Math.min(s,sd)*0.3,0,0.03,DK);for(const a of[-1,1])for(const b of[-1,1])F.bolt(a*s*0.75,b*sd*0.75,0.03,0.014);if(!roof){K.pan(x-s*0.8,x+s*0.8,-0.22,0.1,0.03,0,0.025,DK);for(const a of[-1,1])for(const b of[0.05,-0.17])K.bolt(x+a*s*0.55,b,0.025,0.014);T.ext(x-s*0.4,x+s*0.4,[[-0.2,0.02],[0.0,0.02],[0.0,ot+sd*0.8],[-0.04,ot+sd*0.8]],GY,0.005);}},
    ball(p,R,col,op){const A=[];for(let q=0;q<=8;q++){const t=-Math.PI/2+Math.PI*q/8;A.push([p[1]+Math.sin(t)*R,Math.max(0.002,Math.cos(t)*R)]);}skin(out,G,A.map(([y,rr])=>K.ci(0,0,rr,16).map(([a,b])=>[p[0]+a,y,p[2]+b])),col,1,op);},
    // レンズ：前（x の＋）を向いた丸窓
    eye(x,y,z,R,o0,o1){const E=pkit((u,v,o)=>G(x+o,y+v,z+u),out);E.ring(E.ci(0,0,R*1.25,16),E.ci(0,0,R*0.92,16),o0,o1,DK);E.poly(E.ci(0,0,R*0.95,16),o0,o1-R*0.18,'#2c5a78',{em:1,glow:0.15});E.poly(E.ci(-R*0.3,R*0.32,R*0.24,8),o1-R*0.18,o1-R*0.15,'#d8f0ff',{em:1,glow:0.5});}};}
SPB.an=c=>{const {out,k,h,lv,K}=c,{CH,GY,DK,RD,LN,OR}=W4,S=spStand(c),{G,tb,cy}=S;
  if(k==='an_whip'){S.foot(0,0.1+0.02*lv);const b=0.18+0.08*lv,r0=0.055+0.016*lv;skin(out,G,[[0.02,1],[0.05,1.05],[b*0.35,0.8],[b*0.4,1],[b*0.48,0.72],[b*0.75,0.5],[b*0.8,0.66],[b*0.88,0.42],[b,0.3]].map(([y,s])=>K.ci(0,0,r0*s,14).map(([a,e])=>[a,y,e])),'#3c4042');const sp=[];for(let q=0;q<=60;q++){const t=q/10*6.283;sp.push([Math.cos(t)*r0*0.42,b+0.2*q/60,Math.sin(t)*r0*0.42]);}tb(sp,0.008,0,CH,5);cy([0,b-0.02,0],[0,b+0.2,0],r0*0.22,DK,8);
    const P=[];for(let q=0;q<=14;q++){const t=q/14;P.push([-h*0.09*t*t,b+0.19+(h-b-0.19)*t,0]);}sweepTube(out,G,P,t=>(0.015+0.003*lv)*(1-t*0.6),7,'#2a2c2e');const e=P[14];S.ball([e[0],e[1],0],0.026,RD);for(const t of[4,8]){const p=P[t];cy([p[0],p[1]-0.03,0],[p[0],p[1]+0.03,0],0.024,CH,8);}tb([[r0*0.8,0.06,0],[r0*2,0.09,0.02],[r0*2.4,0.01,0.08]],0.011,0.04,'#1e1e1c',6);}
  else if(k==='an_hoop'){const hh=0.28+0.16*lv,ww=0.12+0.05*lv,rr=0.022+0.006*lv,R=hh*0.2,g=[];S.foot(0,ww*1.35,ww);for(const z of[-ww*0.4,ww*0.4])tb([[-ww,0.02,z],[-ww*0.8,hh*0.7,z],[-ww*0.5,hh,z*0.6],[ww*0.5,hh,z*0.6],[ww*0.8,hh*0.7,z],[ww,0.02,z]],rr,ww*0.5,z<0?OR:GY);for(const y of[hh*0.35,hh*0.66])for(const s of[-1,1])cy([s*ww*0.88,y,-ww*0.4],[s*ww*0.88,y,ww*0.4],rr*0.7,GY,8);cy([-ww*0.88,hh*0.5,0],[ww*0.88,hh*0.5,0],rr*0.8,CH,8);for(let q=0;q<=16;q++){const t=q/16*6.2832;g.push([Math.cos(t)*R,hh*0.5-R+Math.sin(t)*R+rr,0.01]);}tb(g,rr*0.62,0,CH,8);for(const s of[-1,1])cy([s*ww,0.04,-ww*0.55],[s*ww,0.04,ww*0.55],rr*1.5,DK,10);}
  else{const hh=0.7+0.5*lv,b0=0.15+0.05*lv,F=[[1,1],[1,-1],[-1,-1],[-1,1]],at=(q,t)=>{const s=b0*(1-0.72*t);return[F[q%4][0]*s,0.02+hh*t,F[q%4][1]*s];},n=3+lv,yy=hh*1.3;S.foot(0,b0*1.25);for(let q=0;q<4;q++){cy(at(q,0),at(q,1),0.02+0.004*lv,OR,8);for(let z=0;z<n;z++){cy(at(q+(z%2),z/n),at(q+1-(z%2),(z+1)/n),0.012,GY,6);cy(at(q,(z+1)/n),at(q+1,(z+1)/n),0.013,GY,6);}}
    cy([0,hh*0.9,0],[0,yy,0],0.024,CH,10);cy([0,hh,0],[0,hh*1.06,0],0.06,DK,12);tb([[-b0*0.9,yy+b0,0],[-b0*0.8,yy+b0*0.3,0],[0,yy,0],[b0*0.8,yy+b0*0.3,0],[b0*0.9,yy+b0,0]],0.016,0.1,DK);for(const s of[-1,1])S.ball([s*b0*0.9,yy+b0*1.04,0],0.034,LN);cy([0,yy,0],[0,yy+b0*0.7,0],0.013,DK,7);S.ball([0,hh*1.16,0],0.05,RD,{em:1,glow:0.4});}};
SPB.pr=c=>{const {out,k,w,h,lv,body,hi,K}=c,{CH,GY,DK,BK,RD,LN}=W4,S=spStand(c),{G,tb,cy}=S,wc='#e8e6dc';
  if(k==='pr_tube'){const R=h*0.22,y=h*0.62,tube=(xs,col,n)=>skin(out,G,xs.map(([x,s])=>K.ci(0,0,R*s,18).map(([a,b])=>[x,y+b,a])),col);for(const x of[-w*0.26,w*0.2]){S.foot(x,0.08+0.02*lv);tb([[x,0.02,0],[x,y-R*0.8,0]],0.03+0.01*lv,0,GY);tube([[x-0.035,1.12],[x+0.035,1.12]],DK);}
    tube([[-0.5*w,0.8],[-0.48*w,1],[0.28*w,1],[0.3*w,0.8],[0.34*w,0.8]],wc);for(const u of[-0.46,-0.1,0.02,0.26])tube([[u*w-0.02,1.06],[u*w+0.02,1.06]],shadeHex(wc,0.82));S.ball([w*0.4,y,0],R*1.12,wc);tube([[w*0.39,1.17],[w*0.41,1.17]],GY);S.eye(w*0.4,y,0,R*0.5,R*0.85,R*1.25);
    const B2=pkit((u,v,o)=>G(-w*0.5-o,y+v,u),out);B2.poly(B2.ci(0,0,R*0.5,14),0,0.03,DK);tb([[-w*0.5-0.01,y,0],[-w*0.5-0.1,y,0],[-w*0.5-0.1,0.03,0.02],[-w*0.26,0.03,0.02]],0.016,0.07,'#1e1e1c',7);cy([0,y+R*0.9,0],[0,y+R+0.06,0],R*0.3,DK,12);cy([-w*0.18,y+R*0.95,0],[-w*0.18,y+R+0.1,0],0.012,CH,6);}
  else if(k==='pr_stack'){const n=[2,3,4][lv],R=0.06+0.022*lv;S.foot(0,n*R*1.35+0.04,R*1.9);for(let q=0;q<n;q++){const x=(q-(n-1)/2)*R*2.7,hh=h*(q%2?0.72:1)*(1-0.06*q);cy([x,0.02,0],[x,hh*0.82,0],R*0.8,wc,14);for(const t of[0.06,0.4,0.66])cy([x,hh*t,0],[x,hh*t+0.04,0],R,q%2?GY:shadeHex(wc,0.8),14);if(q%2)S.ball([x,hh*0.86,0],R*1.25,wc);else{cy([x,hh*0.78,0],[x,hh*0.98,0],R*1.12,wc,14);cy([x,hh*0.98,0],[x,hh,0],R*0.8,DK,14);}
      const E=pkit((u,v,o)=>G(x+u,hh*(q%2?0.86:0.88)+v,o),out);for(const s of[-1,1]){const rr=R*0.6,f=z=>s*z;E.ring(E.ci(0,0,rr*1.2,12),E.ci(0,0,rr*0.9,12),f(R*0.8),f(R*1.45),DK);E.poly(E.ci(0,0,rr*0.92,12),f(R*0.8),f(R*1.3),'#2c5a78',{em:1,glow:0.15});}}}
  else{const y=h*0.6,R=h*0.19;S.foot(0,0.12+0.03*lv);cy([0,0.02,0],[0,y-R,0],0.06+0.02*lv,GY,14);cy([0,y*0.35,0],[0,y*0.35+0.05,0],0.1+0.02*lv,DK,16);skin(out,G,[[-0.14,0.85],[-0.12,1],[0.12,1],[0.14,0.85]].map(([e,s])=>K.rr(-R*1.3*s,R*1.3*s,-R*1.3*s,R*1.3*s,R*0.4).map(([a,b])=>[a,y+b,e*w])),body);
    for(const s of[-1,1]){skin(out,G,[[0.1,0.9],[0.3,0.8],[0.46,0.8],[0.5,0.6]].map(([e,f])=>K.ci(0,0,R*f,16).map(([a,b])=>[a,y+b,s*e*w])),shadeHex(CAB,0.94));cy([0,y,s*w*0.34],[0,y,s*w*0.37],R*0.95,DK,16);S.eye(0,y,s*w*0.43,R*0.5,R*0.5,R*1.2);}
    const E=pkit((u,v,o)=>G(-o,y+v,u),out);for(const s of[-1,1])E.poly(E.ci(s*R*0.5,0,R*0.3,10),R*1.2,R*1.7,BK);const F=pkit((u,v,o)=>G(o,y+v,u),out);F.pan(-R*0.9,R*0.9,-R*0.4,R*0.5,0.02,R*1.2,R*1.34,hi);F.lamp(0,0,R*1.34,R*0.24,{col:RD,g:0.4});cy([0,y+R*1.2,0],[0,y+R*1.9,0],0.03,DK,10);S.ball([0,y+R*2,0],0.05,LN);}};
/* ---- 20 縦に重ねた尾灯（絵 1293・1296） ---- */
SPB.tl=c=>{const {k,h,d,lv,W,H,body,T,K}=c,{CH,GY,DK,BK,RD,AM}=W4,n=[2,3,4][lv],st=h/n,gd=k==='tl_guard';K.pan(-W-0.025,W+0.025,-H-0.025,H+0.025,0.05,0,d*0.4,DK);if(!gd)K.frame(-W-0.03,W+0.03,-H-0.03,H+0.03,0.055,0.028,d*0.2,d*0.62,body);
  for(let q=0;q<n;q++){const v=H-st*(q+0.5),last=q===n-1,col=last&&k!=='tl_stack'?'#f4f0e0':q===1&&n>2&&k!=='tl_stack'?AM:RD,op={em:1,glow:0.4},s=st*0.43;
    if(k==='tl_round'){const rr=Math.min(W*0.86,s);K.ring(K.ci(0,v,rr*1.1,18),K.ci(0,v,rr*0.9,18),d*0.4,d*0.95,CH);K.poly(K.ci(0,v,rr*0.92,18),d*0.4,d*0.8,col,op,0.85);K.ring(K.ci(0,v,rr*0.55,14),K.ci(0,v,rr*0.48,14),d*0.8,d*0.84,shadeHex(col,0.7));K.poly(K.ci(0,v,rr*0.2,10),d*0.8,d*0.86,col,{em:1,glow:0.8});}
    else{K.pan(-W+0.008,W-0.008,v-s,v+s,Math.min(W,s)*0.45,d*0.4,d*0.6,BK);K.poly(K.rr(-W+0.02,W-0.02,v-s+0.012,v+s-0.012,Math.min(W,s)*0.42),d*0.5,d*0.95,col,op,0.86);for(let z=-2;z<=2;z++)K.box(-W*0.62,W*0.62,v+z*s*0.3-0.003,v+z*s*0.3+0.003,d*0.94,d*0.97,shadeHex(col,0.72));K.pan(-W*0.3,W*0.1,v+s*0.36,v+s*0.5,0.01,d*0.95,d*0.965,'#ffd8d0',{em:1,glow:0.5});}}
  for(const u of[-1,1])for(const v of[-1,1])K.bolt(u*W*0.96,v*(H+0.008),gd?d*0.4:d*0.62,0.012);
  if(gd){for(const u of[-W*0.5,0,W*0.5])T.sw([[u,-H-0.01,d*0.3],[u,-H-0.01,d*1.45],[u,H+0.01,d*1.45],[u,H+0.01,d*0.3]],0.011,0.05,GY,7);for(let q=0;q<=n;q++){const v=-H+st*q;T.sw([[-W-0.02,v,d*0.3],[-W-0.02,v,d*1.42],[W+0.02,v,d*1.42],[W+0.02,v,d*0.3]],0.012,0.05,GY,7);}}};
{const _a=attBuild;attBuild=function(out,ty,S,H,lc){const r=spParse(ty);if(!r)return _a.apply(this,arguments);const n0=out.length;spBuild(out,r,H===S);
  if(S&&(S.o[0]||S.o[1]||S.o[2]||S.t[0]!==1||S.u[1]!==1||S.n[2]!==1)){const tmp=out.splice(n0);for(const p of tmp){xfPart(p,S.o,S.t,S.u,S.n,0);out.push(p);}}};}
const spTool=k=>{const r=spParse((EDGET[k]||{}).st);return r?'tAtt_sp_'+r.k+'_'+SPSEL[r.g]:k;},spSz=(g,z)=>{const a=SPG[g].z[SPI[z]];return g==='an'?'最長'+a[1]+'m':g==='st'||g==='pr'?'長さ'+a[0]+'m':a[0]+'×'+a[1]+'m';};
// 部品の絵：部品の真ん中に合わせて描く
function spThumb(k){const key='sp_'+k;if(THUMB[key])return THUMB[key];try{const g=SPOF[k],P=[],rf=g==='an'||g==='pr'||g==='dt';spBuild(P,{k,g,z:k==='an_whip'?'s':'m'},rf);if(rf)for(const p of P)xfPart(p,[0,0,0],[1,0,0],[0,0,-1],[0,1,0],0);const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const p of P)for(const f of p.faces||[])for(const v of f.v)for(let m=0;m<3;m++){a[m]=Math.min(a[m],v[m]);b[m]=Math.max(b[m],v[m]);}
  return THUMB[key]=thumbFromParts(P,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);}catch(e){console.error(e);return'';}}
for(const tab of[...new Set(Object.values(SPG).map(G=>G.tab))]){const _w=EXTTABS[tab];EXTTABS[tab]=function(){const h=_w.apply(this,arguments);let add='';
  for(const [g,G] of Object.entries(SPG)){if(G.tab!==tab)continue;add+=SEP(G.n)+Object.entries(G.k).map(([k,n])=>`<button class="it" data-tool="tAtt_sp_${k}"><img src="${spThumb(k)}">${n}<small>面に付ける</small></button>`).join('');
    add+=SEP(G.n+'の大きさ')+Object.entries(SPZN).map(([z,n])=>`<button class="it${SPSEL[g]===z?' on':''}" data-spz="${g}:${z}">${n}<small>${spSz(g,z)}</small></button>`).join('')+`<button class="it" data-spz="${g}:m"><div style="font-size:15px;line-height:18px;margin-bottom:2px">↺</div>最初に<small>中</small></button>`;}
  const i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+add+h.slice(i):h+add;};}
{const _p=pickTool;pickTool=function(k){const r=_p.apply(this,arguments);const t2=spTool(k);if(t2!==k)tool=t2;return r;};}
{const _u=updPal;updPal=function(){_u();const r=spParse((EDGET[tool]||{}).st);if(r)document.querySelectorAll('#pal [data-tool="tAtt_sp_'+r.k+'"]').forEach(b=>b.classList.add('on'));};}
{const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-spz]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [g,z]=b.dataset.spz.split(':');SPSEL[g]=z;if(spParse((EDGET[tool]||{}).st))tool=spTool(tool);buildPalette();toast(`これから付ける「${SPG[g].n}」の大きさを「${SPZN[z]}」（${spSz(g,z)}）にしました`);});updPal();};}
{const _h=bsFineHtml;bsFineHtml=function(s,isW){const h=_h.apply(this,arguments);const r=s&&spParse((EDGET[s.e]||{}).st);if(!r)return h;if(!s.sp0)s.sp0=s.e;const G=SPG[r.g],R=a=>`<button class="it" data-spset="r:${a}"><div style="font-size:15px;line-height:18px;margin-bottom:1px">↺</div>最初に</button>`;
  return `<div class="ahd">${G.n}</div>`+SV('形',SPN[r.k])+Object.entries(G.k).map(([x,n])=>`<button class="it${r.k===x?' on':''}" data-spset="k:${x}">${n}</button>`).join('')+R('k')+SV('大きさ',SPZN[r.z])+Object.entries(SPZN).map(([x,n])=>`<button class="it${r.z===x?' on':''}" data-spset="z:${x}">${n}<small>${spSz(r.g,x)}</small></button>`).join('')+R('z')+h;};}
{const _b=bsFineBind;bsFineBind=function(ab,getQ){_b.apply(this,arguments);ab.querySelectorAll('[data-spset]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [a,x]=b.dataset.spset.split(':'),q=getQ();if(q==null)return;
  bsFineEdit(q,s=>{const r=spParse((EDGET[s.e]||{}).st);if(!r)return;if(a==='r'){const r0=spParse((EDGET[s.sp0||s.e]||{}).st)||r;r[x]=r0[x];}else r[a]=x;s.e='tAtt_sp_'+r.k+'_'+r.z;},a==='r'?'最初に戻しました':'部品を変えました');});};}
{const _v=vehUiReset;vehUiReset=function(){SPSEL=SP0();return _v.apply(this,arguments);};}
/* ==== 画像からパーツ 14・18・19（2026-12-19） ====
   14 バンパー5種類（「前後」→「バンパー」の「四輪駆動車」。CFG.nose の w4n_ の名前）
   18 人が乗る銃塔2種類（「武装」。今の武装と同じく小・中・大があり、面にも付く）
   19 ホイールの形5種類（「足回り」→「種類」。CFG.tires.hb。タイヤの種類はそのまま、真ん中だけ変わる） */
const W4N={w4n_aux:'太い管と補助灯',w4n_guard:'縦の当て棒',w4n_lamp:'埋めた灯り',w4n_steel:'鉄の箱と管',w4n_split:'ウインチの箱'};
function w4Nose(out,k,x,z0,z1,cl){const {CH,GY,DK,BK,AM,RD,LN,OR}=W4,zc=(z0+z1)/2,hw=(z1-z0)/2,s=clamp((FY-cl)/1.05,0.7,1.5)*clamp(0.82+hw*0.16,1,1.35),H=0.4*s,y0=Math.max(cl+0.1*s,FY-H-0.3),M=(u,v,o)=>[x+o,y0+v,zc+u],K=pkit(M,out),sw=(ps,rr,f,col,n)=>sweepTube(out,M,f?filPath(ps,f,6):ps,rr,n||10,col),cyl=(a,b,r,c,n)=>out.push(wcyl(M(...a),M(...b),r,n||12,c)),cream='#d8caa0';
  // 車台の前の面：受けの梁と、横へつなぐ腕
  K.box(-hw+0.05,hw-0.05,-0.06*s,FY-y0-0.05,-0.1,0.03,shadeHex(CAB,0.8));for(const e of[-1,1])for(const t of[0.35,0.72])K.box(e*hw*t-0.07,e*hw*t+0.07,0.02,H*0.8,0,0.3*s,DK);
  // 帯：前へふくらみ、両はしが後ろへ回りこむ。prof＝[高さ, 前後] の断面
  const belt=(prof,col,w2,o0,wrap,n)=>{n=n||24;const S=[];for(let q=0;q<=n;q++){const t=-1+2*q/n,a=Math.abs(t),e=Math.max(0,(a-0.8)/0.2),b=o0-wrap*e*e-0.03*a*a,sc=1-0.22*e*e;S.push(prof.map(([v,o])=>[t*w2,H/2+(v-H/2)*sc,b+o*sc]));}return skin(out,M,S,col);};
  const oct=(r1,r2)=>{const P=[];for(let q=0;q<8;q++){const t=(q+0.5)/8*6.2832;P.push([H/2+Math.sin(t)*r1,Math.cos(t)*r2]);}return P;},at=(u,w2,o0,wrap)=>{const a=Math.abs(u/w2),e=Math.max(0,(a-0.8)/0.2);return o0-wrap*e*e-0.03*a*a;};
  const plate=(u,v,o,w,h,col)=>{K.pan(u-w/2,u+w/2,v-h/2,v+h/2,0.015,o,o+0.02,col||'#e6e2d0');K.frame(u-w/2,u+w/2,v-h/2,v+h/2,0.015,0.012,o+0.018,o+0.026,DK);for(let q=0;q<4;q++)K.box(u-w*0.34+q*w*0.19,u-w*0.22+q*w*0.19,v-h*0.22,v+h*0.2,o+0.02,o+0.025,'#2a2a2a');};
  const sqlamp=(u,v,o,w,h,col)=>{K.frame(u-w/2-0.02,u+w/2+0.02,v-h/2-0.02,v+h/2+0.02,0.025,0.022,o-0.03,o+0.025,BK);K.pan(u-w/2,u+w/2,v-h/2,v+h/2,0.02,o-0.02,o+0.014,col,{em:1,glow:0.35},0.94);for(let q=-1;q<=1;q++)K.box(u-w*0.36,u+w*0.36,v+q*h*0.26-0.004,v+q*h*0.26+0.004,o+0.013,o+0.018,shadeHex(col,0.7));};
  const hook=(u,o)=>{K.pan(u-0.06,u+0.06,-0.04*s,0.1*s,0.02,o-0.08,o+0.02,GY);const P=[];for(let q=0;q<=12;q++){const t=q/12*4.6+0.8;P.push([u,-0.02*s+Math.sin(t)*0.06*s,o+0.07*s+Math.cos(t)*0.06*s]);}sw(P,0.018*s,0,'#b88a30',8);};
  const under=()=>{cyl([-hw*0.45,-0.06*s,0.02],[hw*0.45,-0.06*s,0.02],0.07*s,'#4a4c48',14);for(const u of[-0.4,0,0.4])cyl([u*hw-0.03,-0.06*s,0.02],[u*hw+0.03,-0.06*s,0.02],0.09*s,DK,14);};
  if(k==='w4n_aux'){ // 絵 1293：八角の太い管。両はしと真ん中寄りに縦の当て、上に橙の丸い灯り2つ、番号の札
    const w2=hw+0.1,o0=0.36*s,wr=0.26*s,r=H*0.5,g='#a4a8ac';belt(oct(r,r*0.92),g,w2,o0,wr);for(const u of[-0.62,0.62,-0.2,0.2]){const c=u*w2,o=at(c,w2,o0,wr);skin(out,M,[-0.03,0.03].map(e=>oct(r*1.06,r*0.98).map(([v,b])=>[c+e,v,o+b])),'#7c8084');}
    for(const e of[-1,1]){const c=e*hw*0.48,o=at(c,w2,o0,wr)+r*0.86;skin(out,M,[[-H*0.14,0.8],[0,1],[H*1.02,1],[H*1.2,0.7]].map(([v,q])=>[[-0.06*q,0],[-0.05*q,0.1*q],[0.05*q,0.1*q],[0.06*q,0]].map(([a,b])=>[c+a*s*1.2,v,o-0.02+b*s])),'#8c9094');K.lamp(c,H*0.7,o+0.08*s,0.022,{col:RD,g:0.4});K.bolt(c,H*0.2,o+0.08*s,0.018);
      const u=e*hw*0.3,y=H+0.2*s,rr=Math.min(0.15*s,hw*0.16);K.pan(u-rr*1.45,u+rr*1.45,y-rr*1.45,y+rr*1.45,rr*0.5,0.1*s,0.3*s,BK,null,0.95);K.lamp(u,y,0.3*s,rr,{col:AM,g:0.45,bolts:8,rim:GY});for(const a of[-1,1])sw([[u+a*rr*0.8,H*0.8,o0-0.04],[u+a*rr*0.8,y-rr,0.2*s]],0.02*s,0,GY,8);
      const h=e*(hw+0.02);const P=[[h,H*1.1,o0-wr*0.7],[h,H*1.05,o0-wr*0.7+0.15*s],[h,-H*0.1,o0-wr*0.7+0.15*s],[h,-H*0.2,o0-wr*0.7]];sw(P,0.04*s,0.07*s,'#8c9094');K.lamp(e*hw*0.82,H*0.5,at(e*hw*0.82,w2,o0,wr)+r*0.85,0.035*s,{col:AM,g:0.3});}
    sw([[-hw*0.5,H+0.46*s,0.06],[-hw*0.46,H+0.46*s,0.16*s],[hw*0.46,H+0.46*s,0.16*s],[hw*0.5,H+0.46*s,0.06]],0.06*s,0.1,g,12);plate(0,-H*0.18,o0+r*0.6,0.34*s,0.17*s);sw([[-0.1*s,H*0.2,o0+r*0.5],[-0.1*s,-H*0.1,o0+r*0.62]],0.012,0,GY,6);sw([[0.1*s,H*0.2,o0+r*0.5],[0.1*s,-H*0.1,o0+r*0.62]],0.012,0,GY,6);under();}
  else if(k==='w4n_guard'){ // 絵 1297：丸い細い帯に、顔の前へ立つ縦の当て棒2本。下に機械と橙の金具
    const w2=hw+0.14,o0=0.3*s,wr=0.32*s,r=H*0.36,g='#868e96';belt(oct(r,r*0.8),g,w2,o0,wr);for(const u of[-0.72,-0.16,0.16,0.72]){const c=u*w2;skin(out,M,[-0.022,0.022].map(e=>oct(r*1.08,r*0.88).map(([v,b])=>[c+e,v,at(c,w2,o0,wr)+b])),'#62686e');}
    for(const e of[-1,1]){const c=e*hw*0.36,o=at(c,w2,o0,wr)+r*0.8,tp=H+0.85*s;skin(out,M,[[-H*0.3,0.7],[-H*0.12,1],[tp*0.5,1],[tp-0.06,1],[tp+0.02,0.7]].map(([v,q])=>[[-0.05*q,-0.05],[-0.05*q,0.06*q],[-0.03*q,0.085*q],[0.03*q,0.085*q],[0.05*q,0.06*q],[0.05*q,-0.05]].map(([a,b])=>[c+a*s,v,o+b*s-(v>H?0.04*s:0)])),g);for(const v of[H*0.5,H+0.34*s,tp-0.14*s]){skin(out,M,[v-0.03,v+0.03].map(y=>[[-0.06,-0.06],[-0.06,0.07],[-0.035,0.1],[0.035,0.1],[0.06,0.07],[0.06,-0.06]].map(([a,b])=>[c+a*s,y*1,o+b*s-(v>H?0.04*s:0)])),'#5c6268');K.bolt(c,v,o+0.1*s-(v>H?0.04*s:0),0.018);}
      sw([[c,tp-0.1*s,o-0.06*s],[c,tp-0.1*s,0.02]],0.022*s,0,GY,8);sw([[c,tp*0.55,o-0.06*s],[c,tp*0.55,0.02]],0.022*s,0,GY,8);K.lamp(e*hw*0.62,-H*0.14,0.12*s,0.045*s,{col:OR,g:0.3});K.poly(K.ci(e*hw*0.62,-H*0.14,0.07*s,12),-0.05,0.13*s,DK);hook(e*hw*0.22,o0-0.06);}
    K.pan(-hw*0.16,hw*0.3,-H*0.5,-H*0.02,0.03,0,0.2*s,'#7a7050',null,0.92);T4rim(K,-hw*0.12,hw*0.26,-H*0.44,-H*0.08,0.2*s);under();}
  else if(k==='w4n_lamp'){ // 絵 1296：角の丸い黒っぽい太い帯に、四角い赤と白の灯りを埋め、橙の金具と下がった白い札
    const w2=hw+0.12,o0=0.34*s,wr=0.3*s,r=H*0.52,g='#5c6068';belt([[H*1.04,-0.1*s],[H*1.02,0.04*s],[H*0.86,0.11*s],[H*0.16,0.11*s],[0,0.04*s],[-H*0.04,-0.1*s]],g,w2,o0,wr,28);const f=u=>at(u,w2,o0,wr)+0.11*s;
    for(const e of[-1,1]){sqlamp(e*hw*0.46,H*0.5,f(hw*0.46),0.17*s,0.17*s,RD);sqlamp(e*hw*0.72,H*0.5,f(hw*0.72)-0.005,0.17*s,0.17*s,e>0?LN:'#b8b0ff');for(const u of[0.32,0.59]){const c=e*hw*u;skin(out,M,[-0.02,0.02].map(q=>[[H*1.08,-0.1*s],[H*1.06,0.05*s],[H*0.88,0.135*s],[H*0.14,0.135*s],[-H*0.04,0.05*s],[-H*0.08,-0.1*s]].map(([v,b])=>[c+q,v,at(c,w2,o0,wr)+b])),'#44484e');}K.lamp(e*hw*0.39,H*0.5,f(hw*0.39),0.05*s,{col:'#8a8e94',g:0,rim:GY});hook(e*hw*0.42,o0-0.12);}
    K.pan(-0.17*s,0.17*s,H*0.22,H*0.8,0.03,f(0)-0.02,f(0)+0.03,cream,null,0.95);for(const a of[-1,1])for(const b of[-1,1])K.bolt(a*0.13*s,H*0.51+b*H*0.2,f(0)+0.03,0.014);K.box(-0.12*s,0.12*s,H*1.12,H*1.3,0.05,0.14*s,RD);
    K.pan(-0.24*s,0.24*s,-H*0.95,-H*0.08,0.02,o0-0.06,o0-0.03,cream);K.box(-0.004,0.004,-H*0.9,-H*0.12,o0-0.03,o0-0.026,'#5a3a20');K.bolts(-0.2*s,-H*0.18,0.2*s,-H*0.18,o0-0.03,5,0.011);for(const a of[-1,1])sw([[a*0.16*s,H*0.05,o0-0.045],[a*0.16*s,-H*0.15,o0-0.045]],0.014,0,GY,6);under();}
  else if(k==='w4n_steel'){ // 絵 1292：角ばった黒い鉄の箱に灯りの四角、前に曲げた管。両はしはクリーム色の丸い筒
    const o0=0.36*s,g='#4e545a',wi=hw*0.74;skin(out,M,[[-wi,0.82],[-wi+0.06,1],[wi-0.06,1],[wi,0.82]].map(([u,q])=>[[H*1.1,0],[H*1.1,o0-0.06*s],[H*1.0,o0],[H*0.1,o0],[-H*0.04,o0-0.08*s],[-H*0.04,0]].map(([v,b])=>[u,H/2+(v-H/2)*q,b*q])),g);
    for(const e of[-1,1]){const a=e*wi*0.82;sqlamp(a,H*0.6,o0,0.14*s,0.16*s,LN);sqlamp(e*wi*0.5,H*0.6,o0,0.11*s,0.13*s,e>0?RD:'#c8ccd0');K.pan(e*wi*0.66-0.04*s,e*wi*0.66+0.04*s,-H*0.1,H*1.16,0.02,o0-0.04,o0+0.06*s,'#3a3f44');K.bolt(e*wi*0.66,H*0.9,o0+0.06*s,0.016);K.bolt(e*wi*0.66,H*0.16,o0+0.06*s,0.016);
      // 両はしの筒：先が丸く、横へ回りこむ
      const S=[],n=12;for(let q=0;q<=n;q++){const t=q/n,rr=H*0.5*(t<0.12?0.55+0.45*Math.sqrt(t/0.12):t>0.82?Math.sqrt(Math.max(0.02,1-Math.pow((t-0.82)/0.18,2))):1),u=e*(wi-0.02+(hw+0.12-wi)*Math.min(1,t*1.5)),o=o0*0.62-0.5*s*Math.max(0,t-0.42);const dx=t>0.42?1:0;S.push(K.ci(0,0,rr,14).map(([p,v])=>dx?[u+p*0.9*e,H*0.42+v,o]:[u,H*0.42+v,o+p]));}for(let q=0;q+1<S.length;q++)if(q===5)continue;skin(out,M,S,cream);
      K.lamp(e*(hw*0.92),H*1.12,o0*0.75,0.06*s,{col:RD,g:0.4,rim:GY});K.poly(K.ci(e*hw*0.92,H*1.12,0.075*s,14),o0*0.3,o0*0.75,DK);hook(e*wi*0.3,o0-0.04);}
    sw([[-wi*0.62,H*0.3,o0],[-wi*0.6,H*0.3,o0+0.1*s],[-wi*0.4,-H*0.2,o0+0.15*s],[wi*0.4,-H*0.2,o0+0.15*s],[wi*0.6,H*0.3,o0+0.1*s],[wi*0.62,H*0.3,o0]],0.04*s,0.1,'#7a8288',12);sw([[-wi*0.3,H*0.75,o0],[-wi*0.3,H*0.75,o0+0.09*s],[wi*0.3,H*0.75,o0+0.09*s],[wi*0.3,H*0.75,o0]],0.032*s,0.06,'#7a8288',10);
    K.box(-wi*0.26,wi*0.26,H*0.3,H*0.56,o0-0.02,o0+0.004,BK);cyl([-wi*0.24,H*0.43,o0-0.005],[wi*0.24,H*0.43,o0-0.005],0.03*s,'#9a8a60',12);cyl([-0.03,H*0.43,o0+0.02],[0.03,H*0.43,o0+0.02],0.05*s,DK,12);T4rim(K,-wi+0.1,wi-0.1,H*0.04,H*0.98,o0);under();}
  else{ // 絵 1291：真ん中に大きな灰色のウインチの箱、左右に離れた角の当て。角の上に輪になった管
    const g='#8c949c',o0=0.46*s,wi=hw*0.46;skin(out,M,[[-wi,0.84],[-wi+0.07,1],[wi-0.07,1],[wi,0.84]].map(([u,q])=>[[H*1.35,0],[H*1.35,o0-0.1*s],[H*1.16,o0],[H*0.06,o0],[-H*0.14,o0-0.1*s],[-H*0.14,0]].map(([v,b])=>[u,H*0.6+(v-H*0.6)*q,b*q])),g);const n=3;for(let q=0;q<=n;q++){const u=-wi+0.1+(wi*2-0.2)*q/n;K.box(u-0.02,u+0.02,H*0.04,H*1.18,o0-0.01,o0+0.015,'#6a727a');K.bolt(u,H*1.02,o0+0.015,0.018);K.bolt(u,H*0.2,o0+0.015,0.018);}for(const a of[-1,1])K.frame(a*wi*0.34-0.1*s,a*wi*0.34+0.1*s,H*0.34,H*0.9,0.03,0.014,o0-0.004,o0+0.014,'#a4acb4');
    cyl([-wi-0.06*s,H*0.6,o0*0.55],[-wi+0.02,H*0.6,o0*0.55],H*0.5,DK,16);cyl([wi-0.02,H*0.6,o0*0.55],[wi+0.12*s,H*0.6,o0*0.55],H*0.5,'#747c84',16);cyl([wi+0.12*s,H*0.6,o0*0.55],[wi+0.17*s,H*0.6,o0*0.55],H*0.3,CH,14);for(let q=0;q<6;q++){const t=q/6*6.283;cyl([wi+0.12*s,H*0.6+Math.cos(t)*H*0.38,o0*0.55+Math.sin(t)*H*0.38],[wi+0.15*s,H*0.6+Math.cos(t)*H*0.38,o0*0.55+Math.sin(t)*H*0.38],0.016,CH,6);}
    sw([[-wi*0.1,-H*0.06,o0-0.06],[-wi*0.1,-H*0.34,o0],[0,-H*0.5,o0+0.02]],0.014,0.04,'#b0a890',7);hook(0,o0-0.1);
    for(const e of[-1,1]){const S=[];for(let q=0;q<=12;q++){const t=q/12,u=e*(hw*0.64+(hw+0.14-hw*0.64)*Math.sin(t*1.5)),o=0.3*s-(0.62*s)*Math.max(0,t-0.35)*1.1,r=H*(0.36+0.1*Math.sin(t*3));const a=Math.min(1,t*1.4)*1.3*e,c=Math.cos(a),si=Math.sin(a);S.push(oct(r,r*0.62).map(([v,b])=>[u+b*si,v+0.02,o+b*c]));}skin(out,M,S,'#9aa2aa');K.box(e*hw*0.7-0.05,e*hw*0.7+0.05,H*0.2,H*0.7,0,0.26*s,DK);
      sw([[e*hw*0.8,H*0.8,0.14*s],[e*hw*0.8,H*1.75,0.2*s],[e*(hw+0.03),H*1.85,0.1*s],[e*(hw+0.03),H*0.9,-0.02*s]],0.022*s,0.12,'#6c747c',9);K.lamp(e*hw*0.86,H*0.5,0.36*s,0.03*s,{col:AM,g:0.3});}
    sw([[-hw*0.5,H*0.1,0.05],[-hw*0.5,-H*0.35,0.14*s],[hw*0.5,-H*0.35,0.14*s],[hw*0.5,H*0.1,0.05]],0.035*s,0.12,GY);under();}}
const T4rim=(K,u0,u1,v0,v1,o)=>{const m=Math.max(2,Math.round((u1-u0)/0.22));K.bolts(u0,v0,u1,v0,o,m,0.014);K.bolts(u0,v1,u1,v1,o,m,0.014);};
for(const [k,n] of Object.entries(W4N)){NOSES[k]='四駆・'+n;NOSEX[k]=c=>{const n0=c.base.length;w4Nose(c.base,k,c.x,c.z0,c.z1,c.cl);endsPost('N',c.base,n0);};}
{const _t=endsThumb;endsThumb=function(gk,st){if(gk!=='N'||!W4N[st])return _t.apply(this,arguments);const key='w4n_'+st;if(THUMB[key])return THUMB[key];try{const P=[],Q=[];w4Nose(P,st,0,-1.3,1.3,FY-1.05);const y=FY-0.65;for(const p of P)if((p.faces||[]).length)Q.push(p);for(const p of Q)for(const f of p.faces){f.v=f.v.map(v=>[-v[0],v[1]-y,-v[2]]);f.n=[-f.n[0],f.n[1],-f.n[2]];f.s=shadeOf(f.n);if(f.fc)f.fc=[-f.fc[0],f.fc[1]-y,-f.fc[2]];}for(const p of Q){p.cx=-p.cx;p.cy-=y;p.cz=-p.cz;}return THUMB[key]=thumbFromParts(Q,0,0,0);}catch(e){console.error(e);return'';}};}
{const _w=EXTTABS['バンパー'],_s=EXTTABS['簡単な形'],isN=/<button class="it[^>]*data-nose="w4n_[^]*?<\/button>/g;EXTTABS['簡単な形']=function(){return _s.apply(this,arguments).replace(isN,'');};
 EXTTABS['バンパー']=function(){const h=_w.apply(this,arguments),cur=CFG.nose||'slope';return SEP('四輪駆動車のバンパー')+Object.entries(W4N).map(([k,n])=>`<button class="it${cur===k?' on':''}" data-nose="${k}"><img src="${endsThumb('N',k)}">${n}<small>四輪駆動車</small></button>`).join('')+h;};}
/* ---- 18 人が乗る銃塔（絵 1292・1297） ---- */
Object.assign(ITEMS,{w_gunseat:{tab:'武装',name:'座席付き機銃',cat:'屋外',w:2,d:2,col:'#b89a5a',wt:2.2,pw:1,cf:0,wsz:1,turn:{fn:'w4seat',anim:'turret'}},w_cabgun:{tab:'武装',name:'操縦席付き砲塔',cat:'屋外',w:2,d:2,col:'#b89a5a',wt:4.2,pw:1,cf:0,wsz:1,turn:{fn:'w4cab',anim:'turret'}}});
WSTAT.w_gunseat={r:350,d:6,p:35,f:12,v:700,s:0.014,k:'mg'};WSTAT.w_cabgun={r:600,d:48,p:105,f:0.4,v:600,s:0.005,k:'he'};ELEVOK.add('w4seat');ELEVOK.add('w4cab');
function w4gKit(cx,cz,top,out){const M=(x,y,z)=>[cx+x,top+y,cz+z],{GY,DK,CH}=W4;return{M,out,tb:(ps,r,f,c,n)=>sweepTube(out,M,f?filPath(ps,f,6):ps,r,n||10,c),cy:(a,b,r,c,n,op)=>out.push(wcyl(M(...a),M(...b),r,n||14,c,op)),
  // 角の丸い箱：x0〜x1 へ断面をつなぐ。secs＝[x, 半幅, 下, 上]
  hull:(secs,rt,rb,c)=>skin(out,M,secs.map(([x,w,a,b])=>rsec(x,-w,w,a,b,rt,rb).map(([p,z,y])=>[p,y,z])),c),
  side:(s,z)=>pkit((u,v,o)=>M(u,v,s*(z+o)),out),front:x=>pkit((u,v,o)=>M(x+o,v,u),out),back:x=>pkit((u,v,o)=>M(x-o,v,u),out),top:y=>pkit((u,v,o)=>M(u,y+o,v),out)};}
function w4ring(cx,cz,top,B,S){const G=w4gKit(cx,cz,top,B),{DK,GY,CH}=W4;G.cy([0,0,0],[0,0.06,0],0.86*S,DK,28);G.cy([0,0.06,0],[0,0.12,0],0.74*S,GY,28);for(let q=0;q<20;q++){const t=q/20*6.283;G.cy([Math.cos(t)*0.8*S,0.06,Math.sin(t)*0.8*S],[Math.cos(t)*0.8*S,0.08,Math.sin(t)*0.8*S],0.022,CH,6);}}
function w4under(G,S,bx){const {DK,GY,CH,RD}=W4,v=k=>k*S;for(let q=0;q<9;q++){const a=q/9*6.283+0.2,c=Math.cos(a),s=Math.sin(a),r=v(0.4+0.1*(q%3));if(q%3===0)G.cy([c*r,0.12,s*r],[c*r,v(0.3),s*r],v(0.055),'#3a3a36',10);else if(q%3===1)G.tb([[c*r,0.12,s*r],[c*r*1.35,v(0.16),s*r*1.35],[c*r*1.3,v(0.3),s*r*1.3]],v(0.022),v(0.05),q%2?DK:'#7a5a34',7);else G.hull([[c*r-v(0.08),v(0.07),0.12,v(0.24)],[c*r+v(0.08),v(0.07),0.12,v(0.24)]],0.02,0.01,GY),U1(G,s*r);}
  for(const [x,y,z,h] of bx)for(const s of[-1,1]){const K=G.side(s,v(z));K.pan(v(x-0.07),v(x+0.07),v(y),v(y+h),0.025,-0.02,v(0.05),'#a08a58',null,0.94);K.bolt(v(x),v(y+h)-0.03,v(0.05),0.012);K.pan(v(x-0.03),v(x+0.03),v(y+h*0.35),v(y+h*0.5),0.006,v(0.05),v(0.05)+0.015,CH);G.tb([[v(x),v(y)+0.01,s*v(z+0.02)],[v(x-0.03),v(y-0.1),s*v(z+0.05)],[v(x-0.12),v(y-0.12),s*v(z-0.02)]],v(0.014),v(0.04),'#2a2a26',6);}}
const U1=(G,z)=>{const p=G.out[G.out.length-1];for(const f of p.faces){f.v=f.v.map(a=>[a[0],a[1],a[2]+z]);f.fc=[f.fc[0],f.fc[1],f.fc[2]+z];}p.cz+=z;};
TURNFN.w4seat=function(cx,cz,top,B,U,it){const S=wszOf(it),G=w4gKit(cx,cz,top,U),{CH,GY,DK,BK,RD,AM,LN}=W4,col=shadeHex(CAB,1.04),hi=shadeHex(CAB,1.14),lo=shadeHex(CAB,0.84),Y=0.12,n0=U.length;w4ring(cx,cz,top,B,S);const v=k=>k*S;
  G.cy([0,Y,0],[0,Y+v(0.1),0],v(0.5),DK,22);const pb=Y+v(0.13),pt=Y+v(0.24);G.hull([[v(-0.92),v(0.5),pb,pt],[v(-0.86),v(0.6),pb,pt],[v(0.3),v(0.6),pb,pt],[v(0.82),v(0.36),pb,pt],[v(0.88),v(0.3),pb,pt]],0.04,0.03,lo);
  // 前の灯りの箱。その上に回転機銃の台
  G.hull([[v(0.42),v(0.28),pt-0.02,v(0.72)],[v(0.46),v(0.31),pt-0.02,v(0.78)],[v(0.84),v(0.31),pt-0.02,v(0.78)],[v(0.9),v(0.27),pt,v(0.74)]],v(0.07),0.04,col);{const F=G.front(v(0.9));F.pan(-v(0.2),v(0.2),v(0.3),v(0.68),v(0.06),-0.01,0.03,BK);F.lamp(0,v(0.49),0.03,v(0.13),{col:'#ffd8c0',g:0.4,bolts:8,rim:GY});F.poly(F.ci(0,v(0.49),v(0.04),10),0.03+v(0.02),0.03+v(0.05),RD,{em:1,glow:0.5});
    for(const s of[-1,1]){const K=G.side(s,v(0.31));K.pan(v(0.5),v(0.8),v(0.34),v(0.66),0.03,-0.004,0.02,hi,null,0.96);K.bolts(v(0.54),v(0.62),v(0.76),v(0.62),0.02,4,0.012);K.grip(v(0.56),v(0.45),v(0.74),v(0.45),0.02,0.035,0.012);}}
  // 弾薬の箱の列（縦の帯と留め金）
  const nb=3+(S>1?1:0)+(S>2?1:0);for(let q=0;q<nb;q++){const w=v(0.96)/nb,z=-v(0.48)+w*(q+0.5);G.hull([[v(0.08),w*0.42,pt,v(0.72)],[v(0.12),w*0.46,pt,v(0.76)],[v(0.34),w*0.46,pt,v(0.76)],[v(0.38),w*0.42,pt,v(0.72)]].map(a=>a),0.03,0.02,q%2?hi:col);for(const p of U.slice(-1))for(const f of p.faces){f.v=f.v.map(a=>[a[0],a[1],a[2]+z]);f.fc=[f.fc[0],f.fc[1],f.fc[2]+z];}U[U.length-1].cz+=z;
    G.tb([[v(0.06),pt+v(0.1),z],[v(0.06),v(0.78),z],[v(0.4),v(0.78),z],[v(0.4),pt+v(0.1),z]],0.016,0.03,'#4a3a26',6);const T=G.top(v(0.765));T.pan(v(0.18),v(0.28),z-0.03,z+0.03,0.01,0.015,0.035,CH);}
  // 回転機銃：6本の銃身・つなぎの輪・給弾の箱・持ち手
  const gy=v(0.98),g='#70787e';G.tb([[v(0.62),v(0.74),0],[v(0.62),gy-v(0.1),0]],v(0.09),0,DK,14);for(const s of[-1,1])G.tb([[v(0.5),v(0.76),s*v(0.16)],[v(0.6),gy,s*v(0.14)]],v(0.03),0,GY,8);G.hull([[v(0.3),v(0.1),gy-v(0.1),gy+v(0.1)],[v(0.36),v(0.14),gy-v(0.13),gy+v(0.13)],[v(0.8),v(0.14),gy-v(0.13),gy+v(0.13)],[v(0.88),v(0.1),gy-v(0.09),gy+v(0.09)]],v(0.05),v(0.05),g);
  for(const s of[-1,1]){G.side(s,v(0.14)).bolts(v(0.42),gy,v(0.76),gy,0,4,0.014);G.tb([[v(0.34),gy,s*v(0.06)],[v(0.16),gy+v(0.02),s*v(0.16)],[v(0.14),gy+v(0.2),s*v(0.16)]],v(0.026),0.05,DK,8);}G.hull([[v(0.48),v(0.06),gy+v(0.1),gy+v(0.28)],[v(0.66),v(0.06),gy+v(0.1),gy+v(0.28)]],0.02,0.02,DK);G.cy([v(0.56),gy+v(0.26),0],[v(0.56),gy+v(0.4),0],v(0.03),GY,10);G.hull([[v(0.5),v(0.04),gy+v(0.38),gy+v(0.46)],[v(0.64),v(0.04),gy+v(0.38),gy+v(0.46)]],0.02,0.02,DK);
  const L2=v(1.9),R=v(0.085);G.cy([v(0.86),gy,0],[v(0.96),gy,0],v(0.12),DK,16);for(let q=0;q<6;q++){const t=q/6*6.283;G.cy([v(0.94),gy+Math.cos(t)*R,Math.sin(t)*R],[L2,gy+Math.cos(t)*R,Math.sin(t)*R],v(0.03),'#7c848a',10);G.cy([L2,gy+Math.cos(t)*R,Math.sin(t)*R],[L2+0.004,gy+Math.cos(t)*R,Math.sin(t)*R],v(0.018),BK,8);}for(const x of[1.2,1.5,1.82])G.cy([v(x)-v(0.025),gy,0],[v(x)+v(0.025),gy,0],v(0.135),'#5a6268',18);G.cy([v(0.94),gy,0],[L2-v(0.1),gy,0],v(0.03),DK,8);
  // 給弾の帯：箱から銃へ
  {const P=filPath([[v(0.24),v(0.76),-v(0.3)],[v(0.3),gy+v(0.05),-v(0.34)],[v(0.55),gy,-v(0.2)],[v(0.58),gy,-v(0.12)]],v(0.14),8);for(let q=0;q+1<P.length;q++){G.cy(P[q],P[q+1],v(0.045),q%2?'#c8a040':'#5a4a2a',8);}}
  // 座席の背の塔：前に座席と持ち手の管、横にのぞき穴
  const tx0=v(-0.42),tx1=v(-0.12);G.hull([[tx0,v(0.36),pt,v(1.4)],[tx0+v(0.05),v(0.4),pt,v(1.48)],[tx1-v(0.04),v(0.4),pt,v(1.46)],[tx1,v(0.34),pt,v(1.36)]],v(0.14),0.04,col);G.hull([[tx1-0.01,v(0.22),v(0.6),v(1.22)],[tx1+v(0.07),v(0.2),v(0.62),v(1.2)]],v(0.06),0.04,'#3a3a34');G.hull([[v(-0.14),v(0.24),v(0.46),v(0.58)],[v(0.06),v(0.22),v(0.46),v(0.57)]],0.04,0.04,'#3a3a34');G.hull([[v(-0.12),v(0.16),pt,v(0.47)],[v(0.02),v(0.16),pt,v(0.47)]],0.03,0.02,DK);
  for(const s of[-1,1]){const K=G.side(s,v(0.4));K.lamp((tx0+tx1)/2,v(0.5),0,v(0.06),{col:'#3a4a54',g:0,rim:GY,bolts:6});K.pan(tx0+v(0.06),tx1-v(0.05),v(0.78),v(1.28),0.03,-0.004,0.018,hi,null,0.96);K.bolt(tx0+v(0.1),v(1.22),0.018,0.014);K.bolt(tx1-v(0.1),v(1.22),0.018,0.014);K.pan(tx0+v(0.09),tx1-v(0.08),v(0.9),v(0.98),0.01,0.018,0.05,DK);
    G.tb([[tx1-0.02,v(1.2),s*v(0.3)],[v(0.1),v(1.26),s*v(0.34)],[v(0.12),v(0.9),s*v(0.34)],[v(0.02),pt,s*v(0.34)]],v(0.03),v(0.1),hi,10);}G.tb([[v(0.1),v(1.2),-v(0.34)],[v(0.1),v(1.2),v(0.34)]],v(0.028),0,hi,10);G.cy([(tx0+tx1)/2,v(1.46),0],[(tx0+tx1)/2,v(1.58),0],v(0.05),GY,12);G.cy([(tx0+tx1)/2,v(1.58),0],[(tx0+tx1)/2,v(1.62),0],v(0.08),DK,12);
  // 後ろの荷物の箱：丸い箱が管の脚に乗る
  const by=v(0.46);G.hull([[v(-1.02),v(0.52),by+v(0.04),v(1.06)],[v(-0.96),v(0.6),by,v(1.14)],[v(-0.56),v(0.6),by,v(1.16)],[v(-0.48),v(0.54),by+v(0.04),v(1.08)]],v(0.13),v(0.07),col);for(const z of[-0.3,0,0.3])G.hull([[v(-1.0),0.022,by-0.01,v(1.14)+0.01],[v(-0.52),0.022,by-0.01,v(1.15)+0.012]],0.02,0.01,lo),U[U.length-1].faces.forEach(f=>{f.v=f.v.map(a=>[a[0],a[1],a[2]+v(z)]);f.fc[2]+=v(z);});
  for(const s of[-1,1]){const K=G.side(s,v(0.6));K.pan(v(-0.92),v(-0.6),v(0.6),v(1.0),0.04,-0.004,0.02,hi,null,0.96);K.bolts(v(-0.88),v(0.96),v(-0.64),v(0.96),0.02,3,0.013);K.pan(v(-0.8),v(-0.72),v(0.66),v(0.78),0.01,0.02,0.045,GY);for(const x of[-0.9,-0.6])G.tb([[v(x),by+0.02,s*v(0.42)],[v(x),pt-0.02,s*v(0.46)]],v(0.035),0,GY,9);}{const K=G.back(v(-1.02));K.pan(-v(0.4),v(0.4),v(0.6),v(1.0),0.05,-0.01,0.02,hi,null,0.97);T4rim(K,-v(0.34),v(0.34),v(0.66),v(0.94),0.02);for(const u of[-0.2,0.2])K.pan(v(u)-0.035,v(u)+0.035,v(0.9),v(1.04),0.01,0.02,0.045,CH);}
  // 絵の細部：台と胴の間の黒い機械・配管・たれた線、鋲と小箱
  w4under(G,S,[[-0.27,0.6,0.4,0.13],[0.23,0.42,0.47,0.2]]);
  if(it.el)weapElev(U.slice(n0),clamp(+it.el,-30,60));};
TURNFN.w4cab=function(cx,cz,top,B,U,it){const S=wszOf(it),G=w4gKit(cx,cz,top,U),{CH,GY,DK,BK,RD,AM,LN}=W4,col=shadeHex(CAB,1.04),hi=shadeHex(CAB,1.15),lo=shadeHex(CAB,0.84),g='#80847c',gd='#62665e',n0=U.length,v=k=>k*S;w4ring(cx,cz,top,B,S);
  // 台：太い軸と骨組み、油圧の筒
  G.cy([0,0.12,0],[0,v(0.3),0],v(0.34),DK,20);for(const s of[-1,1]){G.tb([[v(0.5),v(0.2),s*v(0.3)],[v(-0.8),v(0.2),s*v(0.34)]],v(0.06),0,GY,10);G.tb([[v(0.3),0.14,s*v(0.5)],[v(0.5),v(0.4),s*v(0.46)]],v(0.04),0,CH,9);G.tb([[v(-0.3),0.14,s*v(0.55)],[v(-0.5),v(0.36),s*v(0.5)]],v(0.04),0,CH,9);}G.hull([[v(-0.5),v(0.44),v(0.22),v(0.34)],[v(0.44),v(0.4),v(0.22),v(0.34)]],0.04,0.04,lo);
  // 操縦席：前と横に青い窓
  G.hull([[v(-0.24),v(0.42),v(0.3),v(0.84)],[v(-0.18),v(0.46),v(0.28),v(0.88)],[v(0.36),v(0.46),v(0.28),v(0.88)],[v(0.5),v(0.4),v(0.3),v(0.8)]],v(0.1),v(0.06),col);const win=(K,u0,u1,a,b)=>{K.frame(u0,u1,a,b,0.05,0.035,-0.02,0.035,hi);K.pan(u0+0.02,u1-0.02,a+0.02,b-0.02,0.035,-0.03,0.008,'#4a88b8',{em:1,glow:0.06});K.bar([u0+(u1-u0)*0.2,a+(b-a)*0.3,0.012],[u0+(u1-u0)*0.45,b-(b-a)*0.15,0.012],0.014,'#c8e4f4');};
  {const F=G.front(v(0.505));win(F,-v(0.33),-v(0.02),v(0.4),v(0.74));win(F,v(0.02),v(0.33),v(0.4),v(0.74));}for(const s of[-1,1]){const K=G.side(s,v(0.455));win(K,v(0.1),v(0.36),v(0.42),v(0.74));win(K,v(-0.16),v(0.04),v(0.42),v(0.74));K.bolts(v(-0.14),v(0.35),v(0.34),v(0.35),0,5,0.013);}
  // 上の丸い胴：縦の継ぎ目の並ぶ太鼓と、太い砲身
  const dy=v(0.88),dh=v(0.4),D=[[0,0.86],[0.05,1],[0.3,1.03],[0.7,1.02],[0.94,0.95],[1,0.8]];skin(U,G.M,D.map(([t,q])=>{const P=[];for(let a=0;a<28;a++){const w=a/28*6.283;P.push([v(0.06)+Math.cos(w)*v(0.52)*q,dy+dh*t,Math.sin(w)*v(0.44)*q]);}return P;}),hi);for(let a=0;a<14;a++){const w=(a+0.5)/14*6.283,c=Math.cos(w),s2=Math.sin(w);if(c>0.86)continue;G.tb(D.slice(1,5).map(([t,q])=>[v(0.06)+c*v(0.525)*q,dy+dh*t,s2*v(0.445)*q]),0.012,0,lo,6);}
  for(let a=0;a<16;a++){const w=a/16*6.283;G.cy([v(0.06)+Math.cos(w)*v(0.38),dy+dh,Math.sin(w)*v(0.32)],[v(0.06)+Math.cos(w)*v(0.38),dy+dh+0.018,Math.sin(w)*v(0.32)],0.015,CH,6);}G.cy([v(-0.06),dy+dh,v(0.1)],[v(-0.06),dy+dh+v(0.06),v(0.1)],v(0.15),lo,18);G.cy([v(-0.06),dy+dh+v(0.06),v(0.1)],[v(-0.06),dy+dh+v(0.08),v(0.1)],v(0.12),col,18);G.tb([[v(0.22),dy+dh,-v(0.16)],[v(0.22),dy+dh+v(0.14),-v(0.16)]],v(0.05),0,GY,12);G.hull([[v(0.14),v(0.06),dy+dh+v(0.12),dy+dh+v(0.24)],[v(0.32),v(0.06),dy+dh+v(0.12),dy+dh+v(0.24)]],0.02,0.02,g);U[U.length-1].faces.forEach(f=>{f.v=f.v.map(a=>[a[0],a[1],a[2]-v(0.16)]);f.fc[2]-=v(0.16);});G.side(1,0);{const F=G.front(v(0.32));F.poly(F.ci(-v(0.16),dy+dh+v(0.18),v(0.035),12),0,0.015,'#2c5a78',{em:1,glow:0.2});}
  const by=dy+v(0.2),ring=(xs,c)=>skin(U,G.M,xs.map(([x,r])=>{const P=[];for(let a=0;a<18;a++){const w=a/18*6.283;P.push([v(x),by+Math.cos(w)*v(r),Math.sin(w)*v(r)]);}return P;}),c);ring([[0.5,0.17],[0.56,0.2],[0.68,0.2],[0.72,0.16]],lo);ring([[0.7,0.135],[1.14,0.125]],col);for(const x of[0.8,0.96,1.1])ring([[x-0.025,0.152],[x+0.025,0.152]],lo);ring([[1.12,0.13],[1.15,0.185],[1.26,0.2],[1.42,0.2],[1.47,0.17]],hi);ring([[1.46,0.135],[1.475,0.135]],BK);for(const s of[-1,1]){G.side(s,v(0.19)).pan(v(1.2),v(1.4),by-v(0.05),by+v(0.05),0.02,0,0.018,BK);G.tb([[v(0.52),by-v(0.14),s*v(0.16)],[v(0.9),by-v(0.14),s*v(0.12)]],v(0.028),0,CH,9);}
  // 前に突き出した腕の先の、貝のような装甲の覆いと、丸い鏡
  for(const s of[-1,1]){const z=s*v(0.62),x=v(0.74);G.tb([[v(0.36),v(0.36),s*v(0.4)],[v(0.56),v(0.3),s*v(0.62)],[x,v(0.34),z]],v(0.045),v(0.1),GY,10);skin(U,G.M,[[-0.17,0.6],[-0.12,0.95],[0,1.06],[0.1,0.95],[0.16,0.6]].map(([e,q])=>{const P=[];for(let a=0;a<16;a++){const w=a/16*6.283;P.push([x+v(e)*0.8+Math.cos(w)*0,v(0.46)+Math.cos(w)*v(0.24)*q,z+Math.sin(w)*v(0.2)*q]);}return P;}),'#e0d2a4');const K=G.front(x+v(0.1));for(const u of[-0.09,0,0.09])K.box(z+v(u)-0.006,z+v(u)+0.006,v(0.34),v(0.58),0.02,v(0.034),'#8a7a50');K.bolt(z,v(0.64),0.0,0.016);}
  G.tb([[v(0.78),v(0.66),-v(0.7)],[v(0.8),v(0.94),-v(0.74)]],0.018*Math.sqrt(S),0,GY,8);{const c=[v(0.8),v(1.06),-v(0.74)],E=pkit((u,w,o)=>G.M(c[0]+o,c[1]+w,c[2]+u),U),r=v(0.1),el=q=>E.ci(0,0,r,18).map(([a,b])=>[a*q,b*1.35*q]);E.poly(el(1),0,0.03,'#e0d2a4',null,0.85);E.poly(el(0.92),0,-0.015,'#9cc4d8',{em:1,glow:0.08},0.98);}
  // 後ろの大きな灰色の箱：帯・小箱・板・手すり
  const x0=v(-1.02),x1=v(-0.3),zz=v(0.7);G.hull([[x0,zz*0.92,v(0.36),v(1.3)],[x0+v(0.05),zz,v(0.3),v(1.38)],[x1-v(0.05),zz,v(0.3),v(1.38)],[x1,zz*0.92,v(0.36),v(1.3)]],v(0.09),v(0.07),g);for(const x of[-0.84,-0.66,-0.48])G.hull([[v(x)-0.028,zz+0.014,v(0.29),v(1.395)],[v(x)+0.028,zz+0.014,v(0.29),v(1.395)]],v(0.1),v(0.08),'#4a4c40');
  for(const s of[-1,1]){const K=G.side(s,zz);K.pan(v(-0.94),v(-0.4),v(0.42),v(0.78),0.04,-0.004,0.024,gd,null,0.97);T4rim(K,v(-0.9),v(-0.44),v(0.46),v(0.74),0.024);for(const [a,b] of[[-0.82,0.98],[-0.5,1.02]]){K.pan(v(a)-v(0.1),v(a)+v(0.1),v(b)-v(0.12),v(b)+v(0.12),0.03,0,v(0.07),'#8c9086',null,0.94);K.pan(v(a)-v(0.1),v(a)+v(0.1),v(b)+v(0.03),v(b)+v(0.13),0.02,v(0.05),v(0.085),gd,null,0.96);K.pan(v(a)-0.02,v(a)+0.02,v(b)-v(0.02),v(b)+v(0.05),0.006,v(0.07),v(0.1),CH);}for(const x of[-0.84,-0.66,-0.48])K.frame(v(x)-0.045,v(x)+0.045,v(0.8),v(0.88),0.012,0.014,0.01,0.034,CH);K.grip(v(-0.76),v(0.6),v(-0.58),v(0.6),0.024,0.04,0.014);}
  {const K=G.back(x0);K.pan(-zz*0.7,zz*0.7,v(0.48),v(1.16),0.05,-0.01,0.026,gd,null,0.97);T4rim(K,-zz*0.62,zz*0.62,v(0.54),v(1.1),0.026);for(const u of[-1,1]){K.pan(u*zz*0.46-0.04,u*zz*0.46+0.04,v(0.94),v(1.06),0.01,0.026,0.055,CH);}K.grip(-v(0.14),v(0.74),v(0.14),v(0.74),0.026,0.045,0.015);K.pan(-v(0.16),v(0.16),v(0.9),v(1.0),0.01,0.026,0.032,AM);}
  for(const s of[-1,1])G.tb([[x0+v(0.12),v(1.37),s*zz*0.7],[x0+v(0.12),v(1.48),s*zz*0.7],[x1-v(0.12),v(1.48),s*zz*0.7],[x1-v(0.12),v(1.37),s*zz*0.7]],v(0.022),0.05,GY,9);G.hull([[v(-0.8),v(0.2),v(1.37),v(1.5)],[v(-0.52),v(0.2),v(1.37),v(1.5)]],0.03,0.01,'#8c9086');G.cy([v(-0.9),v(1.38),v(0.36)],[v(-0.9),v(1.62),v(0.36)],v(0.035),GY,10);G.tb([[x1-0.02,v(0.5),v(0.4)],[v(-0.2),v(0.5),v(0.5)],[v(-0.1),v(0.4),v(0.46)]],v(0.03),0.06,'#1e1e1c',8);
  // 絵の細部：台と胴の間の黒い機械・配管・たれた線、鋲と小箱
  w4under(G,S,[[0.42,0.5,0.45,0.14]]);
  if(it.el)weapElev(U.slice(n0),clamp(+it.el,-30,60));};
for(const k of['w_gunseat','w_cabgun'])if(!EDGET[WPN_PRE+k])EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'cannon'],{name:ITEMS[k].name,w:k});
/* ---- 19 ホイールの形（絵 1291・1292・1293・1296・1297） ---- */
const HUBN={hole:'丸穴の円盤',dish:'深い縁',tri:'4つ穴のふた',lug:'太いボルト',spoke:'5本の腕',silver:'丸穴の円盤（銀）'};let HUBCUR=null,HUBRR=0;const HUBM={},HUBF={mining:0.55,military:0.58,tractor:0.6,desert:0.5,chain:0.55,paddle:0.52,slick:0.48,dunedual:0.5,mud:0.55,honeycomb:0.4,solid:0.55,armored:0.6,lunar:0.45};
// 真ん中がくぼんだ形を見せるため、ゴムの円盤を穴の空いた輪に変える。前の真ん中の飾り（弁の管など）は外す
{const _y=tCyl;tCyl=function(P,r,z0,z1,col,n){if(HUBCUR&&HUBRR&&r>=HUBRR*0.95)return tRing(P,HUBRR*0.93,r,z0,z1,col,Math.max(24,n||24));return _y.apply(this,arguments);};
 const _d=tSizeDet;tSizeDet=function(P,R,h,lv,col){if(!HUBCUR||!HUBRR)return _d.apply(this,arguments);if(P.hubN)P.length=P.hubN;const n0=P.length;_d(P,HUBRR*1.03/0.5,h,lv,col);if(lv>=2)P.splice(n0,1);};}
{const _h=tHub;tHub=function(P,R,h,rr,col,nb){if(!HUBCUR)return _h.apply(this,arguments);HUBRR=0;try{hubDraw(P,R,h,rr);}finally{HUBRR=rr;P.hubN=P.length;}};
 function hubDraw(P,R,h,rr){const T2=Math.PI*2,k0=HUBCUR,k=k0==='silver'?'hole':k0,C=(x,y,r,a,b,c,n)=>P.push(lgCyl('z',x,y,0,r,a,b,n||12,c)),bs=Math.max(0.014,rr*0.035);
  const gold='#b8924a',cream='#cbb98c',gy='#8a9298',dk='#1c1c1a',c0=k0==='silver'?'#c3c8cc':k==='hole'?gold:k==='dish'?cream:k==='tri'?'#d0ae62':k==='lug'?gy:'#9aa0a4',lo=shadeHex(c0,0.72),hi=shadeHex(c0,1.16);
  // 縁：外へ段になった輪と、くぼんだ奥の円盤
  const dp=k==='dish'?Math.min(h*0.8,rr*0.5):k==='spoke'?Math.min(h*0.5,rr*0.3):rr*0.1,zf=h-dp;tRing(P,rr*0.92,rr*1.02,h-0.1,h+0.035,hi,36);tRing(P,rr*0.84,rr*0.93,zf-0.02,h+0.012,c0,36);tRing(P,rr*0.78,rr*0.85,zf-0.02,h-dp*0.35,lo,36);tCyl(P,rr*0.86,zf-0.06,zf,k==='dish'||k==='spoke'?lo:c0,36);tCyl(P,rr*0.9,-h*0.2,zf-0.05,dk,24);
  const nut=(r,n,z,s,c)=>{for(let q=0;q<n;q++){const [x,y]=tPol(q/n*T2,r);C(x,y,s*1.5,z,z+s*0.5,lo,10);C(x,y,s,z,z+s*1.6,c||'#c8c8c0',6);}};
  if(k==='hole'){tCyl(P,rr*0.78,zf,zf+rr*0.05,c0,32);const n=12,z=zf+rr*0.05;for(let q=0;q<n;q++){const [x,y]=tPol(q/n*T2,rr*0.62);C(x,y,rr*0.105,z,z+0.012,hi,14);C(x,y,rr*0.08,z,z+0.016,dk,14);}tRing(P,rr*0.42,rr*0.47,z,z+rr*0.05,hi,28);tCyl(P,rr*0.4,z,z+rr*0.04,lo,24);nut(rr*0.31,8,z+rr*0.04,bs*1.1);tCyl(P,rr*0.18,z,z+rr*0.2,c0,16);tCyl(P,rr*0.1,z+rr*0.2,z+rr*0.28,k0==='silver'?'#e0e4e6':'#b8863a',12);tBolts(P,h+0.035,rr*0.97,24,bs*0.7,lo);}
  else if(k==='dish'){tCyl(P,rr*0.56,zf,zf+rr*0.1,c0,28);tRing(P,rr*0.5,rr*0.56,zf+rr*0.08,zf+rr*0.14,hi,28);const z=zf+rr*0.1;nut(rr*0.42,10,z,bs*1.2,'#b0a890');tCyl(P,rr*0.3,z,z+rr*0.22,lo,20);tBolts(P,z+rr*0.22,rr*0.24,8,bs,'#d8d0b0');tCyl(P,rr*0.17,z+rr*0.22,z+rr*0.36,'#8a8270',14);tCyl(P,rr*0.09,z+rr*0.36,z+rr*0.42,'#c8c0a0',10);for(let q=0;q<5;q++){const [x,y]=tPol((q+0.5)/5*T2,rr*0.7);C(x,y,rr*0.075,zf,zf+0.02,hi,12);C(x,y,rr*0.055,zf,zf+0.026,dk,12);}const [x,y]=tPol(1.1,rr*0.86);C(x,y,rr*0.03,h-dp*0.3,h+0.05,'#c8a040',8);}
  else if(k==='tri'){const z=zf+rr*0.12;tCyl(P,rr*0.82,zf,zf+rr*0.06,lo,36);tCyl(P,rr*0.77,zf+rr*0.06,z,c0,36);tCyl(P,rr*0.6,z,z+rr*0.05,hi,32);const zz=z+rr*0.05;for(let q=0;q<4;q++){const [x,y]=tPol(q/4*T2+0.5,rr*0.36);C(x,y,rr*0.17,zz,zz+rr*0.025,c0,18);C(x,y,rr*0.13,zz,zz+rr*0.045,lo,18);C(x,y,rr*0.075,zz,zz+rr*0.06,dk,14);}tBolts(P,z,rr*0.69,14,bs*0.9,'#8a6a30');tCyl(P,rr*0.07,zz,zz+rr*0.05,lo,12);tBolts(P,h+0.035,rr*0.97,18,bs*0.7,lo);}
  else if(k==='lug'){const z=zf+rr*0.06;tCyl(P,rr*0.76,zf,z,c0,32);for(let q=0;q<8;q++){const a=q/8*T2,[x,y]=tPol(a,rr*0.6);C(x,y,rr*0.09,z,z+0.014,hi,12);C(x,y,rr*0.065,z,z+0.02,dk,12);}tCyl(P,rr*0.46,z,z+rr*0.16,lo,24);for(let q=0;q<6;q++){const [x,y]=tPol(q/6*T2,rr*0.36);C(x,y,rr*0.085,z+rr*0.14,z+rr*0.24,c0,12);C(x,y,rr*0.055,z+rr*0.24,z+rr*0.32,'#d0d4d4',6);}tCyl(P,rr*0.24,z+rr*0.16,z+rr*0.34,c0,18);tCyl(P,rr*0.15,z+rr*0.34,z+rr*0.42,hi,14);tCyl(P,rr*0.06,z+rr*0.42,z+rr*0.45,dk,8);}
  else{const z0=zf+rr*0.02,z1=h+rr*0.02;for(let q=0;q<5;q++){const a=q/5*T2,ca=Math.cos(a),sa=Math.sin(a),pt=(u,v)=>[sa*v+ca*u,ca*v-sa*u];P.push(tzPrism([pt(-rr*0.14,rr*0.2),pt(rr*0.14,rr*0.2),pt(rr*0.1,rr*0.86),pt(-rr*0.1,rr*0.86)],z0,z1-rr*0.06,c0),tzPrism([pt(-rr*0.07,rr*0.24),pt(rr*0.07,rr*0.24),pt(rr*0.05,rr*0.82),pt(-rr*0.05,rr*0.82)],z1-rr*0.07,z1,hi));const [x,y]=tPol(a,rr*0.74);C(x,y,bs*1.2,z1,z1+bs*1.3,'#3a3a36',6);}tCyl(P,rr*0.32,z0,z1+rr*0.04,lo,20);nut(rr*0.24,5,z1+rr*0.04,bs*1.2);tCyl(P,rr*0.14,z1+rr*0.04,z1+rr*0.16,c0,14);tBolts(P,h+0.035,rr*0.97,20,bs*0.8,'#4a4e50');}};
 const _c=tireCfg;tireCfg=function(){const c=_c.apply(this,arguments),hb=(CFG.tires||{}).hb;if(hb&&HUBN[hb])c.hb=hb;return c;};
 const _m=tireMesh;tireMesh=function(t,R,w){const hb=(CFG.tires||{}).hb;if(!hb||!HUBN[hb]||t==='steel')return _m.apply(this,arguments);const key=t+':'+hb+':'+R.toFixed(2)+':'+w.toFixed(2);if(HUBM[key])return HUBM[key];const b=_m(t,R,w);HUBCUR=hb;HUBRR=R*(HUBF[t]||0.5);try{return HUBM[key]={wheel:fillMesh(mkMesh(),hubTire(t,R,w),{}),fender:b.fender};}finally{HUBCUR=null;HUBRR=0;}};}
function hubTire(t,R,w){if(t!=='armored')return tireParts(t,R,w);const P=[],h=w/2,T2=Math.PI*2;tCarcass(P,R*0.93,h,[[0,0.9],[0.04,0.955],[0.09,0.975]]);for(let k=0;k<28;k++)[[0,0.3],[0.35,0.65],[0.7,1]].forEach(([u0,u1],i)=>tLug(P,k/28*T2+(i%2?T2/56:0),T2/28*0.55,R*0.92,R,-h+w*u0,-h+w*u1,TRUB));tRing(P,HUBRR*0.98,R*0.86,h+0.02,h+0.1,TIRET[t].rim,36);tBolts(P,h+0.1,R*0.78,18,R*0.025);tHub(P,R,h,R*0.6,TIRET[t].rim,8);tSizeDet(P,R,h,tireLv(R*2),TIRET[t].rim);return P;}
{const ic=k=>{const key='hub_'+k;if(THUMB[key])return THUMB[key];HUBCUR=k;HUBRR=0.6*0.48;try{const P=tireParts('slick',0.6,0.4);for(const p of P){for(const f of p.faces){f.v=f.v.map(v=>[v[2],v[1],-v[0]]);f.n=[f.n[2],f.n[1],-f.n[0]];f.s=shadeOf(f.n);if(f.fc)f.fc=[f.fc[2],f.fc[1],-f.fc[0]];}const c=p.cx;p.cx=p.cz;p.cz=-c;}return THUMB[key]=thumbFromParts(P,0,0,0);}catch(e){console.error(e);return'';}finally{HUBCUR=null;HUBRR=0;}};
 const _w=EXTTABS['履帯'];EXTTABS['履帯']=function(){const h=_w.apply(this,arguments);if(!tireMode())return h;const cur=(CFG.tires||{}).hb;return h+SEP('ホイールの形')+`<button class="it${cur?'':' on'}" data-keep data-hub=""><div style="font-size:15px;line-height:18px;margin-bottom:2px">↺</div>元のまま<small>タイヤの種類ごと</small></button>`+Object.entries(HUBN).map(([k,n])=>`<button class="it${cur===k?' on':''}" data-keep data-hub="${k}"><img src="${ic(k)}">${n}</button>`).join('');};
 const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-hub]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const k=b.dataset.hub;CFG.tires=Object.assign({on:true},CFG.tires);if(k)CFG.tires.hb=k;else delete CFG.tires.hb;changed(true);buildPalette();toast(k?`ホイールを「${HUBN[k]}」にしました`:'ホイールを元の形に戻しました');});};}
if(JOBS.gunner)for(const k of['w_gunseat','w_cabgun'])if(!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);
/* ==== 画像からパーツ その2（作者の戦車の絵9枚 IMG_1299〜1307。2026-12-19） ====
   1〜8 砲塔8種類（「武装」の「作者の絵の砲塔」。2×2マスから小・中・大。面にも付く）。
   形は ×1 の寸法で書き、T8K が大きさの倍率と砲身の角度をまとめて掛ける。小物（ボルト・線）は大きくしても細いまま数を増やす */
const T8N={w_t8long:['長砲身の砲塔','t8long',{r:800,d:75,p:160,f:0.18,v:800,s:0.0035,k:'he'},5.5],w_t8dual:['大小二連の砲塔','t8dual',{r:700,d:58,p:125,f:0.4,v:650,s:0.005,k:'he'},5.5],w_t8fat:['極太砲の砲塔','t8fat',{r:650,d:120,p:150,f:0.1,v:450,s:0.006,k:'he'},7],w_t8rail:['箱型レール砲','t8rail',{r:1200,d:110,p:300,f:0.08,v:2800,s:0.002,k:'rail'},8],
  w_t8fork:['箱型の二股砲','t8fork',{r:700,d:14,p:80,f:1.6,v:0,s:0.003,k:'laser'},5],w_t8wide:['ミサイル幅広砲塔','t8wide',{r:800,d:45,p:110,f:0.35,v:130,s:0,k:'missile'},6],w_t8slim:['細砲とミサイル','t8slim',{r:550,d:22,p:75,f:1.2,v:800,s:0.005,k:'ac'},3],w_t8mech:['機械むき出し砲','t8mech',{r:600,d:30,p:95,f:0.9,v:750,s:0.006,k:'ac'},5]};
for(const [k,[n,fn,st,wt]] of Object.entries(T8N)){ITEMS[k]={tab:'武装',name:n,cat:'屋外',w:2,d:2,col:'#b89a5a',wt,pw:1,cf:0,wsz:1,t8:1,turn:{fn,anim:'turret'}};WSTAT[k]=st;ELEVOK.add(fn);EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'cannon'],{name:n,w:k});if(JOBS.gunner&&!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);}
// el＝上げる角度、(px,py)＝回す軸。角度のない部分は el を 0 にした別の道具で描く
function T8K(cx,cz,top,out,S,el,px,py){const a=(el||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),sb=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],b=1/Math.sqrt(S);
  const M=(x,y,z)=>{if(a){const dx=x-px,dy=y-py;x=px+dx*c-dy*s;y=py+dx*s+dy*c;}return[cx+x*S,top+y*S,cz+z*S];};return T8KM(M,out,S);}
function T8KM(M,out,S){const b=1/Math.sqrt(S);
  const G={M,out,S,b,nb:n=>Math.max(2,Math.round(n*(0.6+0.4*S))),
    tb:(ps,r,f,col,n,op)=>sweepTube(out,M,f?filPath(ps,f,5):ps,r*S,n||8,col,op),cy:(p,q,r,col,n,op)=>out.push(wcyl(M(...p),M(...q),r*S,n||14,col,op)),
    // 前後に長い筒：[x, 半径] の並び
    la:(xs,y,z,col,n,ky)=>{n=Math.round((n||18)*1.35);return skin(out,M,xs.map(([x,r])=>[...Array(n)].map((_,q)=>{const t=(q+0.5)/n*6.28318;return[x,y+Math.cos(t)*r*(ky||1),z+Math.sin(t)*r];})),col);},
    // 角の丸い箱：[x, 半幅, 下, 上]
    hu:(secs,rt,rb,col,z)=>skin(out,M,secs.map(([x,w,y0,y1])=>rsec(x,-w,w,y0,y1,rt,rb).map(([p,q,r])=>[p,r,q+(z||0)])),col),
    // 角ばった胴：[x, [[半幅, 高さ]…下から上へ]]。左右対称
    fa:(secs,col,z)=>skin(out,M,secs.map(([x,P])=>[...P.map(([w,y])=>[x,y,(z||0)+w]),...P.slice().reverse().map(([w,y])=>[x,y,(z||0)-w])]),col),
    // 傾いた面の上に描く道具：o＝原点、U＝横、V＝縦の目安、N の向きの目安
    fc:(o,U,V,N)=>{const u=norm(U),w=norm(v3.sub(V,v3.mul(u,v3.dot(u,V))));let n=v3.cross(u,w);if(v3.dot(n,N)<0)n=v3.mul(n,-1);return pkit((p,q,r)=>M(o[0]+u[0]*p+w[0]*q+n[0]*r,o[1]+u[1]*p+w[1]*q+n[1]*r,o[2]+u[2]*p+w[2]*q+n[2]*r),out);},
    sd:(sg,z)=>pkit((u,v,o)=>M(u,v,sg*(z+o)),out),fr:x=>pkit((u,v,o)=>M(x+o,v,u),out),bk:x=>pkit((u,v,o)=>M(x-o,v,u),out),tp:y=>pkit((u,v,o)=>M(u,y+o,v),out),
    // 胴の断面の角に沿う継ぎ目（x を決めて、断面の点を結ぶ）と鋲の列
    seam:(P,col)=>G.tb(P,0.008*b,0,col||'#4e4020',5),
    bl:(p,q,n,N,r)=>{n=G.nb(n);const k=norm(N);for(let i=0;i<n;i++){const t=n>1?i/(n-1):0.5,m=[0,1,2].map(e=>p[e]+(q[e]-p[e])*t);G.cy(m,[0,1,2].map(e=>m[e]+k[e]*0.018),(r||0.019)*b,C0(),6);}},
    // レンズの入った箱：前が開いた囲いの奥に丸いレンズ
    cam:(x,y,z,w,h,l,col,gl,n)=>{const t=Math.min(w,h)*0.16;G.hu([[x-l,w/2*0.9,y+h*0.05,y+h*0.95],[x-l*0.9,w/2,y,y+h],[x,w/2,y,y+h]],t,t*0.6,col,z);const F=G.fr(x);F.frame(z-w/2,z+w/2,y,y+h,t,t,-0.01,0.03,shadeHex(CAB,1.18));F.pan(z-w/2+t*0.8,z+w/2-t*0.8,y+t*0.8,y+h-t*0.8,t*0.5,0,0.008,W4.BK);n=n||1;const r=Math.min((h-t*2)*0.4,(w-t*2)/n*0.4);for(let q=0;q<n;q++){const u=z+((q+0.5)/n-0.5)*(w-t*2);F.poly(F.ci(u,y+h/2,r*1.2,14),0.006,0.018,'#50565c');F.poly(F.ci(u,y+h/2,r,14),0.018,0.026,gl||'#3a78c8',{em:1,glow:0.3},0.9);F.poly(F.ci(u-r*0.3,y+h/2+r*0.3,r*0.28,8),0.026,0.03,'#d8ecff',{em:1,glow:0.5});}},
    // 曲げた管の取っ手
    hoop:(p,q,h,N,r)=>{const k=v3.mul(norm(N),h);G.tb([p,v3.add(p,k),v3.add(q,k),q],(r||0.018)*b,h*0.4,shadeHex(CAB,1.15),8);},
    ant:(x,y,z,h,d)=>{G.cy([x,y,z],[x,y+0.05,z],0.035,W4.DK,10);G.cy([x,y+0.05,z],[x,y+0.16,z],0.022,'#8a9096',8);G.tb([0,0.35,0.7,1].map(t=>[x-(d||0.15)*t*t,y+0.16+h*t,z]),0.006*b,0,'#1c1c1c',5);},
    // 板（厚みのある小さなふた）。K は面の道具
    lid:(K,u,v,w,h,col,g)=>{K.pan(u-w/2,u+w/2,v-h/2,v+h/2,Math.min(w,h)*0.18,-0.004,0.016,col,null,0.96);for(const e of[-1,1])for(const f of[-1,1])K.bolt(u+e*(w/2-0.025),v+f*(h/2-0.025),0.016,0.009*b);if(g)K.box(u-w*0.16,u+w*0.16,v-0.008,v+0.008,0.016,0.034,W4.DK);}};return G;}
const C0=()=>shadeHex(CAB,0.66);
const T8C=()=>({c:shadeHex(CAB,1.04),hi:shadeHex(CAB,1.16),lo:shadeHex(CAB,0.82),dk:shadeHex(CAB,0.62),g:'#70787e',gd:'#4c5258'});
// 回る部分の共通の始まり：台の輪と、台から胴をつなぐ首
function t8Begin(cx,cz,top,B,U,it,px,py,kk){const S0=wszOf(it),S=S0*(kk||1),el=clamp(+(it&&it.el)||0,-30,60);w4ring(cx,cz,top,B,S0);const R=T8K(cx,cz,top,U,S,0,0,0),E=T8K(cx,cz,top,U,S,el,px,py);return{S,R,E,C:T8C()};}
// 断面の並びの、x と段の番号から点を出す（継ぎ目や鋲を胴の面に沿わせる）
const t8At=(secs,x,m)=>{let i=0;while(i<secs.length-2&&(secs[i+1][0]-x)*(secs[0][0]-secs[secs.length-1][0])>0)i++;const a=secs[i],b=secs[i+1],t=clamp((x-a[0])/(b[0]-a[0]||1),0,1);return[a[1][m][0]+(b[1][m][0]-a[1][m][0])*t,a[1][m][1]+(b[1][m][1]-a[1][m][1])*t];};
// 角ばった胴の仕上げ：縦の継ぎ目・左右の面の鋲の列
function t8Skin(G,secs,xs,rows){const n=secs[0][1].length;for(const x of xs)for(const s of[-1,1]){const P=[];for(let m=0;m<n;m++){const [w,y]=t8At(secs,x,m);P.push([x,y,s*w]);}G.seam(P);}
  for(const x of xs){const [w,y]=t8At(secs,x,n-1);G.seam([[x,y+0.002,-w],[x,y+0.002,w]]);}
  for(const s of[-1,1])for(const [x0,x1,m,f,k] of rows){const g=(x)=>{const a=t8At(secs,x,m),b=t8At(secs,x,m+1);return[x,a[1]+(b[1]-a[1])*f,s*(a[0]+(b[0]-a[0])*f)];},a=t8At(secs,(x0+x1)/2,m),b=t8At(secs,(x0+x1)/2,m+1);G.bl(g(x0),g(x1),k,[0,a[0]-b[0],s*(b[1]-a[1])]);}}
const t8Face=(G,secs,s,x0,x1,m)=>{const a=t8At(secs,x0,m),b=t8At(secs,x0,m+1),c=t8At(secs,x1,m);return G.fc([x0,a[1],s*a[0]],[x1-x0,c[1]-a[1],s*(c[0]-a[0])],[0,b[1]-a[1],s*(b[0]-a[0])],[0,0.2,s]);};
// 面に小さな板・ふた・切れ込みをちりばめる（種で決まった並び。大きいほど数が増える）
function t8Grb(G,secs,m,x0,x1,n,seed,cl){let k=seed;const rn=()=>(k=(k*16807)%2147483647)/2147483647;n=G.nb(n);for(const s of[-1,1]){k=seed*97+(s>0?5:11);for(let q=0;q<n;q++){const x=x0+(x1-x0)*(q+0.2+rn()*0.6)/n,a=t8At(secs,x,m),b=t8At(secs,x,m+1),h=Math.hypot(b[0]-a[0],b[1]-a[1]);if(h<0.1)continue;const F=t8Face(G,secs,s,x,x-0.05,m),v=h*(0.24+rn()*0.52),w=0.03+rn()*0.05,e=Math.min(h*0.16,0.02+rn()*0.035),c=[cl.hi,cl.lo,cl.hi,'#6a6a5c',cl.dk][Math.floor(rn()*5)];if(rn()<0.22)F.pan(-w*0.7,w*0.7,v-0.012,v+0.012,0.01,-0.003,0.006,W4.BK);else if(rn()<0.25){F.poly(F.ci(0,v,0.03,12),-0.003,0.02,c);F.poly(F.ci(0,v,0.015,8),0.02,0.026,W4.DK);}else F.pan(-w,w,v-e,v+e,0.012,-0.003,0.012+rn()*0.014,c,null,0.94);}}}
// 細部の追加（作者の指示 2026-12-19「全体にディテールアップ」）：面に沿って、段付きのふた・通気の筋・取っ手・箱と線・丸い栓・鋲の列をちりばめる
function t8Gr2(G,secs,m,x0,x1,n,seed,cl){t8Grb(G,secs,m,x0,x1,n,seed,cl);let k=seed*31+7;const rn=()=>(k=(k*16807)%2147483647)/2147483647;n=G.nb(n);for(const s of[-1,1])for(let q=0;q<n;q++){const x=x0+(x1-x0)*(q+0.1+rn()*0.8)/n,a=t8At(secs,x,m),b=t8At(secs,x,m+1),h=Math.hypot(b[0]-a[0],b[1]-a[1]);if(h<0.12)continue;t8Bit(G,t8Face(G,secs,s,x,x-0.05,m),0,h*(0.2+rn()*0.6),Math.min(1,h*2.6),rn,cl);}}
function t8Bit(G,F,u,v,z,rn,cl){const t=rn(),w=(0.045+rn()*0.035)*z,e=(0.03+rn()*0.02)*z,c=rn()<0.5?cl.hi:cl.lo;
  if(t<0.24){F.pan(u-w,u+w,v-e,v+e,0.012,-0.003,0.014,cl.lo,null,0.96);F.pan(u-w*0.75,u+w*0.75,v-e*0.7,v+e*0.7,0.01,0.014,0.026,cl.hi,null,0.92);for(const a of[-1,1])F.bolt(u+a*w*0.86,v,0.014,0.007);}
  else if(t<0.42){F.frame(u-w,u+w,v-e,v+e,0.01,0.008,-0.002,0.016,c);F.pan(u-w+0.006,u+w-0.006,v-e+0.006,v+e-0.006,0.006,-0.002,0.004,W4.BK);for(let q=0;q<3;q++)F.box(u-w+0.008,u+w-0.008,v-e*0.6+q*e*0.6-0.003,v-e*0.6+q*e*0.6+0.003,0.004,0.012,cl.lo);}
  else if(t<0.56)F.grip(u-w,v,u+w,v,0,0.035*z+0.01,0.008,cl.hi);
  else if(t<0.72){F.pan(u-w*0.6,u+w*0.6,v-e,v+e,0.012,-0.002,0.035*z,cl.hi,null,0.86);F.tube([[u+w*0.5,v,0.016],[u+w*1.1,v-e*0.4,0.016],[u+w*1.25,v-e*1.6,0.004]],0.006,6,W4.DK);F.box(u-w*0.3,u+w*0.3,v-0.004,v+0.004,0.035*z,0.035*z+0.004,W4.BK);}
  else if(t<0.86){F.ring(F.ci(u,v,e*1.1,14),F.ci(u,v,e*0.75,14),-0.002,0.018,cl.hi);F.poly(F.ci(u,v,e*0.76,12),-0.002,0.01,cl.lo);F.box(u-e*0.5,u+e*0.5,v-0.004,v+0.004,0.01,0.016,W4.DK);}
  else F.bolts(u-w*1.2,v,u+w*1.2,v,0,4,0.009);}
// 砲身の細部：ボルト付きの締め輪・上をはう線と留め金・細い溝。r(x) は x での太さ
function t8Brl(G,x0,x1,y,z,r0,r1,cl,n,wire){const r=x=>r0+(r1-r0)*(x-x0)/(x1-x0);n=G.nb(n);for(let q=0;q<n;q++){const x=x0+(x1-x0)*(q+0.5)/n,a=r(x);G.la([[x-0.022,a+0.001],[x-0.016,a+0.011],[x+0.016,a+0.011],[x+0.022,a+0.001]],y,z,q%2?cl.lo:cl.hi,22);for(const s of[-1,1]){G.hu([[x-0.018,0.016,y-0.03,y+0.03],[x+0.018,0.016,y-0.03,y+0.03]],0.006,0.006,cl.lo,z+s*(a+0.014));G.cy([x,y,z+s*(a+0.026)],[x,y,z+s*(a+0.038)],0.009*G.b,W4.GY,6);}G.la([[x+0.07,a+0.0015],[x+0.076,a+0.0015]],y,z,cl.dk,22);}
  if(wire){const t=wire,c=Math.cos(t),d=Math.sin(t),P=[];for(let q=0;q<=6;q++){const x=x0+(x1-x0)*q/6,a=r(x)+0.02;P.push([x,y+c*a,z+d*a]);}G.tb(P,0.011*G.b,0,W4.DK,6);for(let q=1;q<6;q++){const p=P[q];G.hu([[p[0]-0.014,0.02,p[1]-0.018,p[1]+0.014],[p[0]+0.014,0.02,p[1]-0.018,p[1]+0.014]],0.006,0.006,cl.lo,p[2]);}}}
const q0c=(x,C)=>x*10%2<1?C.hi:C.lo;
// 台のまわり：たれた線・小さな箱・つり輪
function t8Foot(G,r,y0,y1,cl){for(let q=0;q<8;q++){const t=q/8*6.283+0.35,c=Math.cos(t),s=Math.sin(t);if(q%2)G.tb([[c*r*0.8,y1,s*r*0.8],[c*r*1.06,(y0+y1)/2,s*r*1.06],[c*r,y0,s*r]],0.015*G.b,0.05,q%4===1?W4.DK:'#8a5a34',6);else{G.cy([c*r,y0,s*r],[c*r,y0+0.05,s*r],0.045,cl.lo,8);G.cy([c*r,y0+0.05,s*r],[c*r,y0+0.065,s*r],0.026,W4.GY,6);}}}
// 1 長砲身の砲塔（絵 1300）
TURNFN.t8long=function(cx,cz,top,B,U,it){const {S,R,E,C}=t8Begin(cx,cz,top,B,U,it,0.3,0.7),{BK,DK,GY,RD}=W4;
  R.cy([0,0.12,0],[0,0.22,0],0.6,C.lo,26);
  const Q=[[0.62,[[0.2,0.24],[0.36,0.36],[0.32,0.62],[0.16,0.74]]],[0.3,[[0.36,0.19],[0.58,0.35],[0.46,0.8],[0.22,0.95]]],[-0.25,[[0.44,0.19],[0.72,0.34],[0.56,0.82],[0.27,1.02]]],[-0.7,[[0.44,0.21],[0.74,0.36],[0.6,0.74],[0.29,0.92]]],[-0.96,[[0.4,0.25],[0.66,0.38],[0.55,0.62],[0.26,0.76]]]];
  R.fa(Q,C.c);t8Skin(R,Q,[0.1,-0.42,-0.8],[[0.24,-0.9,0,0.9,8],[0.2,-0.9,1,0.12,7],[0.2,-0.85,1,0.92,7],[0.15,-0.8,2,0.9,6]]);
  // 前の暗いすき間と、砲を受ける大きな肩
  R.la([[0.5,0.27],[0.64,0.27],[0.67,0.22]],0.44,0,DK,20);R.hu([[0.6,0.13,0.2,0.62],[0.74,0.12,0.22,0.6],[0.78,0.09,0.26,0.56]],0.06,0.06,C.lo);for(const z of[-0.07,0,0.07])R.hu([[0.6,0.018,0.2,0.64],[0.8,0.018,0.24,0.58]],0.02,0.02,C.hi,z);for(const s of[-1,1])R.tb([[0.62,0.56,s*0.18],[0.8,0.5,s*0.2],[0.74,0.3,s*0.18],[0.6,0.26,s*0.14]],0.02,0.06,DK);t8Gr2(R,Q,1,0.1,-0.9,6,3,C);t8Gr2(R,Q,2,0.15,-0.8,5,8,C);
  E.la([[0.1,0.14],[0.2,0.2],[0.62,0.215],[0.86,0.2],[0.9,0.16]],0.8,0,C.c,20);E.la([[0.5,0.222],[0.54,0.228],[0.58,0.222]],0.8,0,C.lo,20);E.la([[0.88,0.17],[1.02,0.165],[1.1,0.125]],0.8,0,C.hi,18);
  E.la([[1.08,0.112],[2.45,0.088]],0.8,0,C.hi,18);for(const x of[2.42,2.5])E.la([[x,0.115],[x+0.03,0.125],[x+0.06,0.115]],0.8,0,C.lo,18);E.la([[2.54,0.11],[2.6,0.14],[2.74,0.15],[2.86,0.135],[2.92,0.11]],0.8,0,C.hi,18);E.la([[2.915,0.1],[2.93,0.1]],0.8,0,BK,16);E.la([[2.92,0.07],[2.94,0.07]],0.8,0,'#b83020',14);E.la([[2.935,0.04],[2.95,0.04]],0.8,0,'#ffe8d8',12);
  {const T=E.fr(0.87);for(let q=0;q<8;q++){const t=q/8*6.283;T.bolt(Math.cos(t)*0.18,0.8+Math.sin(t)*0.18,0,0.016);}}
  t8Brl(E,1.14,2.38,0.8,0,0.111,0.09,C,3,0.7);t8Foot(R,0.66,0.12,0.26,C);for(let q=0;q<8;q++){const t=q/8*6.283+0.2;E.cy([2.7,0.8+Math.cos(t)*0.14,Math.sin(t)*0.14],[2.7,0.8+Math.cos(t)*0.153,Math.sin(t)*0.153],0.02,BK,8);}
  // 左右の頬：照準の筒の集まり
  for(const s of[-1,1]){R.hu([[0.2,0.13,0.3,0.56],[0.28,0.16,0.27,0.6],[0.66,0.15,0.28,0.58],[0.74,0.11,0.32,0.53]],0.07,0.07,C.c,s*0.5);const pod=(x,y,z,r,c)=>{R.la([[x-0.3,r*0.8],[x-0.2,r*1.15],[x-0.05,r*1.2],[x,r]],y,s*z,C.hi,14);R.la([[x-0.01,r*0.98],[x+0.04,r*0.98]],y,s*z,DK,14);R.la([[x+0.03,r*0.6],[x+0.045,r*0.6]],y,s*z,c||'#24303a',12);};pod(0.86,0.36,0.42,0.07);pod(0.86,0.38,0.6,0.065);pod(0.76,0.62,0.48,0.085,'#20262c');
    R.side=0;const K=t8Face(R,Q,s,0.08,-0.36,1);R.lid(K,0.14,0.2,0.16,0.18,C.hi,1);R.lid(K,0.34,0.15,0.1,0.12,C.c);const V=t8Face(R,Q,s,-0.5,-0.9,1);for(const v of[0.06,0.2]){V.frame(0.02,0.3,v-0.015,v+0.115,0.02,0.015,0,0.02,C.hi);V.pan(0.03,0.29,v,v+0.1,0.02,-0.004,0.008,BK);for(let q=0;q<4;q++)V.box(0.055+q*0.06,0.08+q*0.06,v,v+0.1,0.006,0.02,C.lo);}
    // 後ろの枠の腕と低い箱
    R.tb([[-0.9,0.5,s*0.42],[-1.12,0.5,s*0.4],[-1.3,0.62,s*0.34]],0.022,0.06,C.hi);R.tb([[-0.9,0.68,s*0.3],[-1.28,0.74,s*0.3]],0.016,0,C.hi);R.tb([[-0.92,0.34,s*0.4],[-1.28,0.36,s*0.34]],0.03,0,GY);}
  R.la([[0.62,0.03],[1.0,0.03]],0.66,0.3,DK,10);R.la([[0.98,0.045],[1.08,0.045]],0.66,0.3,GY,12);R.la([[0.72,0.05],[0.84,0.05]],0.66,0.3,RD,10);
  // 後ろのおもりの板と緑の筒
  R.fa([[-1.2,[[0.34,0.26],[0.4,0.34],[0.34,0.82],[0.26,0.9]]],[-1.26,[[0.38,0.22],[0.45,0.32],[0.38,0.86],[0.28,0.95]]],[-1.4,[[0.38,0.22],[0.45,0.32],[0.36,0.82],[0.26,0.9]]],[-1.45,[[0.32,0.28],[0.38,0.36],[0.3,0.74],[0.22,0.82]]]],C.c);{const K=R.bk(-1.45);R.lid(K,0,0.55,0.34,0.3,C.hi,1);K.bolts(-0.3,0.36,0.3,0.36,-0.01,5,0.014);}R.hoop([-1.32,0.93,-0.08],[-1.32,0.93,0.08],0.1,[0,1,0]);R.cy([-1.06,0.34,-0.34],[-1.06,0.34,0.34],0.1,'#46604e',16);for(const z of[-0.2,0.2])R.cy([-1.06,0.34,z-0.02],[-1.06,0.34,z+0.02],0.108,DK,16);R.hu([[-1.08,0.07,0.62,0.98],[-0.98,0.07,0.62,0.98]],0.03,0.02,C.hi,-0.14);R.tb([[-1.03,0.64,-0.14],[-1.03,0.44,-0.14]],0.03,0,GY);
  // 上の丸いふたと吊り輪
  R.cy([-0.28,1.0,0.02],[-0.28,1.05,0.02],0.2,C.lo,20);R.cy([-0.28,1.05,0.02],[-0.28,1.085,0.02],0.16,C.hi,20);for(let q=0;q<6;q++){const t=q/6*6.283;R.hu([[-0.28+Math.cos(t)*0.2-0.03,0.03,1.0,1.07],[-0.28+Math.cos(t)*0.2+0.03,0.03,1.0,1.07]],0.012,0.004,C.c,0.02+Math.sin(t)*0.2);}R.hoop([0.12,0.97,0.1],[0.12,0.97,-0.02],0.12,[0,1,0]);};
// 2 大小二連の砲塔（絵 1304）
TURNFN.t8dual=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.45,0.56),{BK,DK,GY}=W4;R.cy([0,0.12,0],[0,0.24,0],0.5,DK,24);R.cy([0,0.14,0],[0,0.2,0],0.62,C.lo,24);
  const Q=[[0.74,[[0.16,0.34],[0.26,0.42],[0.24,0.66],[0.16,0.74]]],[0.5,[[0.3,0.25],[0.44,0.4],[0.34,0.76],[0.24,0.84]]],[0.2,[[0.42,0.22],[0.66,0.42],[0.46,0.86],[0.32,0.94]]],[-0.35,[[0.46,0.22],[0.74,0.42],[0.52,0.99],[0.36,1.06]]],[-0.66,[[0.4,0.28],[0.62,0.44],[0.48,0.9],[0.34,0.97]]],[-0.74,[[0.36,0.32],[0.54,0.46],[0.42,0.8],[0.3,0.86]]]];
  R.fa(Q,C.c);t8Skin(R,Q,[0.34,-0.08,-0.46],[[0.4,-0.6,0,0.88,8],[0.3,-0.6,1,0.1,7],[0.3,-0.6,1,0.9,7],[0.05,-0.6,2,0.5,4]]);t8Gr2(R,Q,1,-0.1,-0.6,4,21,C);t8Gr2(R,Q,0,0.35,-0.6,5,4,C);t8Gr2(R,Q,2,0.3,-0.6,4,15,C);
  // 太い方の砲：段の付いた覆い → なめらかな砲身
  E.la([[0.5,0.17],[0.78,0.17],[0.84,0.13]],0.56,-0.02,C.lo,18);E.la([[0.8,0.12],[1.62,0.1]],0.56,-0.02,C.c,18);for(let q=0;q<7;q++){const x=0.9+q*0.11;E.la([[x-0.028,0.118],[x,0.13],[x+0.028,0.118]],0.56,-0.02,q%2?C.lo:C.hi,18);}E.la([[1.6,0.085],[2.5,0.07]],0.56,-0.02,C.hi,16);E.la([[2.36,0.086],[2.4,0.092],[2.72,0.092],[2.76,0.08]],0.56,-0.02,C.hi,16);E.la([[2.755,0.056],[2.768,0.056]],0.56,-0.02,BK,14);E.hoop([1.14,0.68,-0.02],[1.34,0.67,-0.02],0.1,[0,1,0]);
  t8Brl(E,1.72,2.32,0.56,-0.02,0.084,0.074,C,2,0);t8Foot(R,0.6,0.12,0.26,C);for(const x of[2.48,2.56,2.64])for(const a of[-1,1]){E.sd(a,0.088+(a<0?0.02:-0.02)).pan(x-0.022,x+0.022,0.535,0.585,0.012,-0.004,0.007,BK);}
  // 細い方の砲：横の丸い箱から出る
  for(const s of[1]){E.hu([[0.5,0.09,0.28,0.48],[0.6,0.12,0.25,0.51],[1.1,0.12,0.26,0.5],[1.22,0.08,0.3,0.46]],0.1,0.1,C.c,s*0.3);E.la([[1.18,0.085],[1.6,0.07]],0.38,s*0.3,C.hi,16);for(let q=0;q<5;q++){const x=1.24+q*0.075;E.la([[x-0.02,0.082],[x,0.092],[x+0.02,0.082]],0.38,s*0.3,q%2?C.lo:C.c,16);}E.la([[1.58,0.058],[1.92,0.05]],0.38,s*0.3,C.hi,14);E.la([[1.88,0.062],[2.0,0.066],[2.02,0.055]],0.38,s*0.3,C.hi,14);E.la([[2.015,0.036],[2.026,0.036]],0.38,s*0.3,BK,12);E.side=0;const K=E.sd(s,0.42);K.bolts(0.64,0.46,1.06,0.46,0,5,0.012);K.pan(0.74,0.94,0.32,0.42,0.02,-0.004,0.014,C.lo);E.tb([[0.62,0.5,0.22],[0.78,0.6,0.12]],0.03,0,GY);}
  // 頬の重なった箱と暗い溝
  for(const s of[-1,1]){const K=t8Face(R,Q,s,0.42,-0.12,1);K.pan(-0.06,0.5,0.03,0.34,0.05,-0.03,0.012,DK);for(const [u,v,w,h] of[[0.04,0.1,0.15,0.13],[0.21,0.11,0.16,0.15],[0.39,0.12,0.15,0.16],[0.12,0.26,0.18,0.11],[0.32,0.28,0.16,0.1]]){K.pan(u-w/2,u+w/2,v-h/2,v+h/2,0.03,0,0.07,C.hi,null,0.82);K.poly(K.ci(u,v,0.032,12),0.07,0.085,C.lo);K.poly(K.ci(u,v,0.018,10),0.085,0.09,DK);}
    const V=t8Face(R,Q,s,-0.2,-0.62,1);R.lid(V,0.14,0.3,0.14,0.2,C.hi,1);V.poly(V.ci(0.06,0.16,0.04,14),0,0.03,C.lo);V.poly(V.ci(0.06,0.16,0.02,10),0.03,0.04,DK);R.lid(V,0.3,0.14,0.14,0.1,C.c);}
  // 後ろへ長く伸びる低い張り出し（あばらと手すり）
  R.hu([[-0.62,0.4,0.42,0.74],[-0.86,0.42,0.42,0.72],[-1.36,0.36,0.46,0.68],[-1.42,0.32,0.49,0.65]],0.05,0.06,C.c);for(let q=0;q<5;q++){const x=-0.84-q*0.12,w=0.43-q*0.012;R.hu([[x-0.02,w,0.415+q*0.008,0.735-q*0.01],[x+0.02,w,0.415+q*0.008,0.735-q*0.01]],0.05,0.06,q%2?C.lo:C.hi);}for(const s of[-1,1])R.tb([[-0.78,0.72,s*0.32],[-0.8,0.82,s*0.32],[-1.3,0.78,s*0.28],[-1.3,0.66,s*0.28]],0.014,0.05,C.hi);
  // 上：傾いた照準の箱と、かごに入った灯り
  {const L=T8K(cx,cz,top,U,wszOf(it),8,0.1,0.98);L.cam(0.36,0.96,0.12,0.22,0.19,0.5,C.c,'#4a90e0');L.cam(0.3,0.95,-0.1,0.17,0.12,0.3,C.lo,'#c0506a');L.seam([[0.2,1.152,0.02],[0.2,1.152,0.22]]);}
  {const x=-0.3,y=1.05,z=-0.12;R.cy([x,y,z],[x,y+0.04,z],0.13,C.lo,16);R.la([[x-0.1,0.07],[x+0.02,0.1],[x+0.06,0.1]],y+0.16,z,C.hi,16);{const F=R.fr(x+0.06);F.poly(F.ci(z,y+0.16,0.08,16),0,0.012,'#3a78d8',{em:1,glow:0.3});F.poly(F.ci(z-0.025,y+0.185,0.025,8),0.012,0.016,'#e8f4ff',{em:1,glow:0.6});}for(const e of[-1,1])R.tb([[x+0.14,y+0.02,z+e*0.12],[x+0.14,y+0.28,z+e*0.12],[x-0.12,y+0.28,z+e*0.12],[x-0.12,y+0.02,z+e*0.12]],0.015,0.04,C.hi);for(const u of[0.14,-0.12])R.tb([[x+u,y+0.27,z-0.12],[x+u,y+0.27,z+0.12]],0.013,0,C.hi);R.cy([x,y+0.27,z],[x,y+0.34,z],0.03,C.lo,10);R.cy([x,y+0.33,z],[x,y+0.36,z],0.045,C.hi,10);}};
// 3 極太砲の砲塔（絵 1307）
TURNFN.t8fat=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.3,0.68,1.38),{BK,DK,GY}=W4;R.cy([0,0.08,0],[0,0.3,0],0.5,DK,24);R.cy([0,0.085,0],[0,0.14,0],0.6,C.lo,28);t8Foot(R,0.55,0.09,0.27,C);R.cy([0.36,0.16,0],[0.36,0.34,0],0.3,C.gd,18);
  // 丸い長い胴
  const ws=[[0.42,0.36,0.36,0.82],[0.34,0.5,0.27,0.9],[0.2,0.6,0.22,0.95],[-0.6,0.64,0.21,0.98],[-1.1,0.6,0.24,0.93],[-1.28,0.5,0.32,0.84],[-1.33,0.38,0.4,0.75]];R.hu(ws,0.26,0.17,C.c);for(const x of[-0.12,-0.42,-0.74]){{const g=(x+0.6)/0.8,w=x>-0.6?0.64-0.04*g:0.64-0.04*(-0.6-x)/0.5;R.hu([[x-0.008,w+0.005,0.208+0.01*Math.max(0,g),0.984-0.03*Math.max(0,g)],[x+0.008,w+0.005,0.208+0.01*Math.max(0,g),0.984-0.03*Math.max(0,g)]],0.26,0.17,'#4e4020');}}
  for(const s of[-1,1]){const K=R.sd(s,0.626);{let k=s>0?77:41;const rn=()=>(k=(k*16807)%2147483647)/2147483647;for(let q=0;q<R.nb(11);q++)t8Bit(R,K,0.12-q/R.nb(11)*1.16,q%2?0.4:0.71,0.8,rn,C);R.tb([[0.18,0.76,s*0.6],[-0.5,0.775,s*0.635],[-1.1,0.75,s*0.59]],0.014,0,C.hi,6);R.tb([[0.16,0.33,s*0.595],[-0.5,0.32,s*0.63],[-1.1,0.34,s*0.59]],0.016,0,C.lo,6);}for(let a=0;a<2;a++)for(let q=0;q<4;q++)for(const v of[0.47,0.63]){const u=-0.165-a*0.32-q*0.066;K.pan(u-0.03,u+0.03,v-0.065,v+0.065,0.022,-0.01,0.012,C.dk);K.pan(u-0.024,u+0.012,v-0.056,v+0.056,0.016,0.01,0.034,C.hi);}K.bolts(0.14,0.45,0.14,0.68,-0.01,3,0.016);for(const u of[-0.84,-0.94])K.box(u-0.02,u+0.02,0.52,0.56,-0.01,0.008,DK);K.bolts(-0.05,0.36,-1.0,0.36,-0.02,7,0.013);
    // 横の、溝の入った丸い腕
    R.la([[0.12,0.06],[0.2,0.1],[0.66,0.1],[0.76,0.06]],0.42,s*0.56,C.hi,14);R.hu([[0.26,0.1,0.52,0.62],[0.7,0.1,0.52,0.62]],0.03,0.03,C.c,s*0.5);R.fr(0.7).pan(s*0.5-0.08,s*0.5+0.08,0.535,0.6,0.02,0,0.01,BK);R.la([[0.2,0.1],[0.3,0.13],[0.5,0.13],[0.56,0.09]],0.72,s*0.48,C.c,16);R.la([[0.55,0.06],[0.6,0.06]],0.72,s*0.48,DK,12);}
  // 砲：太い受け → なめらかな極太の砲身
  E.la([[0.3,0.2],[0.4,0.27],[0.56,0.28],[0.6,0.24]],0.68,0,C.lo,22);E.la([[0.58,0.25],[0.66,0.275],[0.86,0.27],[1.0,0.225]],0.68,0,C.c,22);t8Brl(E,1.46,1.98,0.68,0,0.194,0.174,C,2,0.75);{const J=E.fr(0.6);for(let q=0;q<12;q++){const t=q/12*6.283;J.bolt(Math.cos(t)*0.256,0.68+Math.sin(t)*0.256,0,0.015);}}for(let q=0;q<10;q++){const t=q/10*6.283;E.hu([[2.18,0.018,0.68+Math.cos(t)*0.183-0.018,0.68+Math.cos(t)*0.183+0.018],[2.3,0.018,0.68+Math.cos(t)*0.183-0.018,0.68+Math.cos(t)*0.183+0.018]],0.008,0.008,C.dk,Math.sin(t)*0.183);}E.la([[0.98,0.215],[1.34,0.2]],0.68,0,C.hi,22);E.la([[1.3,0.215],[1.36,0.226],[1.42,0.212]],0.68,0,C.lo,22);E.la([[1.4,0.195],[2.04,0.172]],0.68,0,C.hi,22);E.la([[2.02,0.172],[2.06,0.184],[2.4,0.188],[2.48,0.172],[2.52,0.14]],0.68,0,C.hi,22);E.la([[2.05,0.188],[2.065,0.188]],0.68,0,C.dk,22);E.la([[2.515,0.112],[2.53,0.112]],0.68,0,BK,18);{const T=E.fr(2.524);for(let q=0;q<8;q++){const t=q/8*6.283;T.bar([0,0.68,0.004],[Math.cos(t)*0.1,0.68+Math.sin(t)*0.1,0.004],0.01,'#3a3a34');}}
  for(const x of[0.7,0.8])E.la([[x-0.015,0.278],[x+0.015,0.278]],0.68,0,C.lo,22);
  // 下の小さな砲：らっぱの口
  E.la([[0.5,0.08],[0.9,0.085],[0.96,0.1],[1.1,0.115],[1.16,0.1]],0.36,0.2,C.c,16);for(const x of[0.66,0.74,0.82])E.la([[x-0.015,0.096],[x+0.015,0.096]],0.36,0.2,C.lo,16);E.la([[1.155,0.065],[1.17,0.065]],0.36,0.2,BK,14);E.tb([[0.6,0.42,0.16],[0.62,0.56,0.1]],0.05,0,GY);
  // 砲の上の覗き箱の並び
  E.hu([[0.2,0.3,0.88,0.97],[0.28,0.34,0.86,0.99],[0.8,0.3,0.88,0.98],[0.86,0.24,0.9,0.96]],0.04,0.04,C.c);E.cam(0.92,0.96,0.2,0.2,0.2,0.3,C.hi,'#30a080');E.cam(0.72,0.97,-0.02,0.22,0.24,0.42,C.c,'#4a80c0');E.cam(0.96,0.95,-0.24,0.2,0.15,0.24,C.hi,'#283038');E.la([[0.1,0.05],[0.18,0.075],[0.34,0.075],[0.4,0.05]],1.06,-0.24,C.lo,12);
  // 胴の上の後ろ：箱・丸い筒・開いた枠・線2本
  R.hu([[0.0,0.34,0.92,1.02],[-0.1,0.36,0.92,1.04],[-0.8,0.34,0.92,1.02]],0.04,0.02,C.lo);R.cam(0.02,1.01,0.2,0.19,0.16,0.3,C.hi,'#2a9080');R.cam(-0.32,1.01,-0.12,0.3,0.17,0.3,C.c,'#384048',2);R.cy([-0.14,1.02,-0.2],[-0.14,1.16,-0.2],0.07,C.c,14);R.cy([-0.14,1.16,-0.2],[-0.14,1.2,-0.2],0.05,C.hi,14);R.hu([[-0.44,0.06,1.17,1.21],[-0.36,0.06,1.17,1.21]],0.02,0.01,'#e07030',-0.12);R.hu([[-0.8,0.2,1.0,1.13],[-0.62,0.2,1.0,1.13]],0.03,0.02,C.c,0.04);
  for(const s of[-1,1])R.tb([[-0.72,1.1,s*0.14+0.04],[-0.72,1.32,s*0.14+0.04]],0.02,0,C.hi);R.tb([[-0.72,1.31,-0.12],[-0.72,1.31,0.2]],0.02,0,C.hi);R.ant(-0.66,1.12,-0.14,0.8,0.25);R.ant(-0.78,1.12,0.2,0.75,0.25);R.hu([[-1.16,0.3,0.6,0.7],[-1.36,0.28,0.6,0.7]],0.02,0.02,C.lo);for(const s of[-1,1])R.hu([[-1.14,0.02,0.68,0.84],[-1.36,0.02,0.68,0.82]],0.01,0.01,C.hi,s*0.27);R.hu([[-1.34,0.28,0.68,0.82],[-1.37,0.28,0.68,0.82]],0.01,0.01,C.hi);};
// 4 箱型レール砲（絵 1306）
TURNFN.t8rail=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,-0.1,0.4),{BK,DK,GY,RD}=W4;
  // 首：蛇腹の台と、たれた管
  for(const [y,r] of[[0.12,0.66],[0.19,0.6],[0.26,0.54]]){R.cy([0,y,0],[0,y+0.045,0],r,C.gd,26);R.cy([0,y+0.045,0],[0,y+0.07,0],r-0.04,DK,26);}for(let q=0;q<10;q++){const t=q/10*6.283,c=Math.cos(t),s=Math.sin(t);R.tb([[c*0.6,0.14,s*0.6],[c*0.7,0.26,s*0.66],[c*0.5,0.4,s*0.4]],0.02,0.06,q%3?DK:'#8a6a3a',7);}
  // 砲の箱：上下2つ割り、間に開いた窓。前へ3つの節
  E.hu([[-0.2,0.24,0.5,0.82],[2.5,0.24,0.5,0.82]],0.02,0.02,BK);const seg=(x0,x1,w)=>{for(const [a,b] of[[0.38,0.645],[0.665,0.93]]){E.hu([[x0,w-0.03,a+0.02,b-0.02],[x0+0.03,w,a,b],[x1-0.03,w,a,b],[x1,w-0.03,a+0.02,b-0.02]],a>0.5?0.09:0.02,a>0.5?0.02:0.09,C.c);const n=Math.max(1,Math.round((x1-x0)/0.24));for(let q=1;q<n;q++){const x=x0+(x1-x0)*q/n;E.hu([[x-0.006,w+0.003,a-0.003,b+0.003],[x+0.006,w+0.003,a-0.003,b+0.003]],a>0.5?0.09:0.02,a>0.5?0.02:0.09,'#5a4824');}for(const s of[-1,1]){const K=E.sd(s,w);K.bolts(x0+0.07,(a+b)/2+(a>0.5?0.05:-0.05),x1-0.07,(a+b)/2+(a>0.5?0.05:-0.05),0,E.nb(n+2),0.011);}}};
  seg(0.5,1.16,0.36);seg(1.32,1.86,0.34);seg(2.02,2.5,0.33);
  for(const x of[1.24,1.94]){for(const s of[-1,1]){const K=E.sd(s,0.24);K.pan(x-0.06,x+0.06,0.46,0.86,0.02,0.02,0.06,C.gd);E.hu([[x-0.1,0.03,0.4,0.5],[x+0.1,0.03,0.4,0.5]],0.01,0.01,C.lo,s*0.3);E.hu([[x-0.1,0.03,0.82,0.92],[x+0.1,0.03,0.82,0.92]],0.01,0.01,C.lo,s*0.3);E.cy([x,0.52,s*0.29],[x,0.8,s*0.29],0.028,GY,10);E.cy([x-0.045,0.6,s*0.3],[x-0.045,0.74,s*0.3],0.012,'#c04a28',8);}E.hu([[x-0.07,0.2,0.3,0.4],[x+0.07,0.2,0.3,0.4]],0.03,0.03,C.lo);}
  {const F=E.fr(2.5);F.pan(-0.2,0.2,0.46,0.86,0.04,-0.01,0.008,DK);F.pan(-0.1,0.1,0.56,0.76,0.02,0.008,0.016,BK);for(const s of[-1,1])F.box(s*0.15-0.02,s*0.15+0.02,0.5,0.82,0.006,0.03,'#b87a3a');}
  {let k=93;const rn=()=>(k=(k*16807)%2147483647)/2147483647;for(const s of[-1,1])for(const [x0,x1,w] of[[0.56,1.1,0.36],[1.38,1.8,0.34],[2.08,2.44,0.33]]){const K=E.sd(s,w),n=E.nb(5);for(let q=0;q<n;q++)t8Bit(E,K,x0+(x1-x0)*(q+0.5)/n,q%2?0.8:0.5,0.8,rn,C);K.box(x0-0.03,x1+0.03,0.65,0.66,-0.03,0.004,BK);}const T=E.tp(0.93);for(const [x,z] of[[0.7,0.12],[0.95,-0.1],[1.5,0.1],[1.7,-0.08],[2.2,0.08]])E.lid(T,x,z,0.16,0.12,q0c(x,C),1);for(const x of[0.58,1.06,1.4,1.78,2.1,2.4])T.bolts(x,-0.2,x,0.2,0,5,0.011);E.tb([[0.5,0.95,0.24],[1.2,0.95,0.22],[2.44,0.95,0.2]],0.014,0.05,DK,6);for(const x of[0.8,1.5,2.2])E.hu([[x-0.02,0.028,0.92,0.975],[x+0.02,0.028,0.92,0.975]],0.008,0.008,C.lo,0.22);}
  // 中ほどの箱と、後ろへ広がる尾
  E.hu([[0.52,0.38,0.36,0.94],[0.48,0.4,0.34,0.97],[-0.28,0.42,0.32,0.98],[-0.34,0.4,0.34,0.96]],0.1,0.08,C.c);E.fa([[-0.32,[[0.3,0.3],[0.42,0.4],[0.42,0.84],[0.3,0.98]]],[-0.62,[[0.36,0.3],[0.52,0.4],[0.5,0.92],[0.36,1.04]]],[-1.1,[[0.36,0.32],[0.52,0.42],[0.48,0.94],[0.34,1.05]]],[-1.36,[[0.3,0.38],[0.44,0.46],[0.42,0.9],[0.3,1.0]]]],C.hi);
  for(const s of[-1,1]){const K=E.sd(s,0.415);K.frame(0.26,0.4,0.42,0.88,0.03,0.025,-0.01,0.03,C.hi);K.pan(0.285,0.375,0.445,0.855,0.02,-0.01,0.006,BK);E.cy([0.33,0.46,s*0.42],[0.33,0.62,s*0.42],0.026,GY,10);K.poly(K.ci(0.33,0.76,0.04,12),0.006,0.03,C.gd);E.lid(K,0.08,0.52,0.14,0.1,C.hi,1);E.lid(K,-0.1,0.56,0.1,0.12,C.c);for(const [u,v,c] of[[0.18,0.84,RD],[0.02,0.78,'#d8b060'],[-0.08,0.44,'#c8d0d8'],[0.14,0.42,'#e07030']])K.box(u-0.022,u+0.022,v-0.028,v+0.028,0,0.008,c);K.frame(0.2,0.24,0.5,0.58,0.006,0.008,0,0.01,'#e8e4d8');
    // 留め具の機械
    for(const u of[-0.2,-0.3])for(const v of[0.46,0.6,0.74,0.86]){K.pan(u-0.035,u+0.035,v-0.05,v+0.05,0.02,0,0.07,v>0.7?C.hi:C.gd,null,0.9);K.bolt(u,v,0.07,0.014);}E.tb([[-0.25,0.42,s*0.47],[-0.25,0.9,s*0.47]],0.022,0,GY);
    // 尾の塗り分けの印と、ふた
    const V=E.fc([-0.64,0.44,s*0.535],[-1,0,0],[0,1,-s*0.05],[0,0,s]);V.pan(0.02,0.2,0.06,0.22,0.01,0,0.006,'#d8663a');for(const [u,v] of[[0.05,0.28],[0.12,0.33],[0.08,0.4],[0.17,0.26]])V.poly(V.ci(u,v,0.035,6),0,0.006,'#3a7ab8');V.bar([0.06,0.08,0.008],[0.16,0.2,0.008],0.014,'#2a2420');E.lid(V,0.36,0.26,0.18,0.32,C.c,1);V.bolts(0.02,0.46,0.6,0.44,0,6,0.012);
    E.tb([[-0.5,0.32,s*0.3],[-0.9,0.24,s*0.34],[-1.2,0.34,s*0.3]],0.024,0.08,DK);for(const x of[-0.7,-0.86,-1.02,-1.18])E.hu([[x-0.05,0.05,0.24,0.34],[x+0.05,0.05,0.24,0.34]],0.02,0.03,C.lo,s*0.22);E.tb([[0.1,0.33,s*0.2],[0.5,0.3,s*0.22],[1.1,0.34,s*0.2]],0.022,0.1,GY);}
  E.hoop([0.16,0.98,0.2],[-0.2,0.98,0.2],0.07,[0,1,0]);
  // 上の小さな銃塔：覗き箱2つと長い機銃
  E.cy([-0.5,1.02,0],[-0.5,1.09,0],0.24,C.lo,20);E.hu([[-0.2,0.2,1.1,1.28],[-0.28,0.25,1.07,1.33],[-0.72,0.25,1.07,1.34],[-0.8,0.2,1.1,1.28]],0.09,0.06,C.c);for(const x of[-0.4,-0.56])E.hu([[x-0.006,0.254,1.066,1.344],[x+0.006,0.254,1.066,1.344]],0.09,0.06,'#5a4824');E.cam(-0.1,1.06,0.14,0.17,0.18,0.16,C.hi,'#3a80a8');E.cam(-0.06,1.24,-0.06,0.15,0.16,0.18,C.hi,'#c8d0d4');E.cy([-0.54,1.33,0],[-0.54,1.39,0],0.12,C.lo,16);R.side=0;
  {const y=1.2,z=-0.16;E.hu([[-0.16,0.05,y-0.06,y+0.07],[0.22,0.05,y-0.06,y+0.07]],0.02,0.02,'#4a5056',z);E.la([[0.2,0.035],[0.5,0.035]],y,z,'#5a6066',10);for(const x of[0.26,0.33,0.4,0.47])E.la([[x-0.014,0.05],[x+0.014,0.05]],y,z,DK,10);E.la([[0.5,0.02],[0.98,0.017]],y,z,'#5a6066',8);E.la([[0.96,0.03],[1.04,0.03]],y,z,DK,10);E.hu([[-0.04,0.07,y-0.2,y-0.06],[0.12,0.07,y-0.2,y-0.06]],0.02,0.02,C.lo,z);E.tb([[0.04,y+0.07,z],[0.04,y+0.14,z],[0.16,y+0.14,z]],0.018,0.03,DK);}
  for(const s of[-1,1]){const K=E.sd(s,0.36);for(const [x,v,c] of[[0.62,0.86,C.hi],[0.8,0.48,C.lo],[1.02,0.8,'#e07030'],[1.08,0.45,C.hi],[0.9,0.74,'#e8e0d0']])K.pan(x-0.03,x+0.03,v-0.022,v+0.022,0.008,0,0.012,c);const J=E.sd(s,0.34);for(const [x,v,c] of[[1.46,0.8,C.hi],[1.7,0.5,C.lo],[1.64,0.86,'#e8e0d0'],[2.16,0.5,'#e07030'],[2.3,0.84,C.hi]])J.pan(x-0.03,x+0.03,v-0.022,v+0.022,0.008,-0.008,0.012,c);}E.ant(-0.9,1.04,0.2,0.85,0.22);E.ant(-1.16,1.02,-0.2,0.8,0.22);};
// 5 箱型の二股砲（絵 1299）
TURNFN.t8fork=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0,0.42),{BK,DK,GY}=W4;
  // 低い丸い台と、覗き窓
  R.fa([[0.56,[[0.3,0.12],[0.34,0.14],[0.26,0.22]]],[0.4,[[0.48,0.12],[0.52,0.15],[0.36,0.3]]],[-0.4,[[0.48,0.12],[0.52,0.15],[0.36,0.3]]],[-0.56,[[0.3,0.12],[0.34,0.14],[0.26,0.22]]]],C.lo);for(const s of[-1,1]){R.hu([[-0.12,0.05,0.16,0.3],[0.12,0.05,0.16,0.3]],0.04,0.02,C.hi,s*0.48);R.sd(s,0.53).pan(-0.08,0.08,0.19,0.27,0.02,0,0.008,'#8ab8d0',{em:1,glow:0.1});R.hoop([0.2,0.3,s*0.3],[-0.2,0.3,s*0.3],0.06,[0,0.6,s]);for(let q=0;q<4;q++)R.tb([[-0.3-q*0.05,0.26,s*(0.1+q*0.05)],[-0.36-q*0.06,0.2,s*(0.16+q*0.05)],[-0.4-q*0.05,0.48,s*(0.1+q*0.04)]],0.014,0.05,DK,6);}R.cy([0,0.28,0],[0,0.42,0],0.26,C.gd,20);R.cy([0.04,0.36,-0.28],[0.04,0.36,0.28],0.1,DK,16);
  // 大きな箱の胴：後ろは小さな突起の並ぶ面
  const Q=[[0.44,[[0.3,0.4],[0.4,0.5],[0.42,0.9],[0.32,1.04]]],[0.36,[[0.34,0.38],[0.43,0.48],[0.45,0.94],[0.34,1.08]]],[-0.2,[[0.34,0.36],[0.44,0.46],[0.46,0.9],[0.34,1.02]]],[-1.1,[[0.32,0.38],[0.42,0.46],[0.43,0.8],[0.32,0.9]]],[-1.2,[[0.26,0.43],[0.34,0.5],[0.35,0.74],[0.26,0.82]]]];E.fa(Q,C.c);t8Skin(E,Q,[0.1,-0.5,-0.92],[[0.34,-1.05,1,0.08,11],[0.34,-1.05,1,0.94,11],[0.3,-1.0,2,0.6,8]]);t8Gr2(E,Q,1,0.0,-0.95,8,6,C);t8Gr2(E,Q,2,0.3,-1.0,6,12,C);t8Gr2(E,Q,0,0.3,-1.0,5,31,C);
  {let k=29;const rn=()=>(k=(k*16807)%2147483647)/2147483647;for(const s of[-1,1]){const J=E.sd(s,0.39);for(const [u,v] of[[0.7,0.62],[1.06,0.7],[1.18,0.6],[1.2,0.72]])t8Bit(E,J,u,v,0.8,rn,C);E.tb([[0.62,0.95,s*0.3],[0.95,0.97,s*0.3],[1.3,0.92,s*0.32]],0.015,0.04,DK,6);for(const x of[0.52,1.4]){const T=E.sd(s,0.47);T.box(x-0.07,x+0.07,0.76,0.768,0,0.005,'#4e4020');T.bolts(x-0.06,0.47,x+0.06,0.47,0,3,0.011);T.pan(x-0.035,x+0.035,0.82,0.9,0.015,0,0.018,C.c,null,0.9);}}t8Foot(R,0.5,0.13,0.34,C);}
  for(const s of[-1,1]){const K=t8Face(E,Q,s,0.3,-0.4,1);K.poly(K.ci(0.12,0.34,0.07,16),0,0.02,C.hi);K.bolt(0.12,0.34,0.02,0.014);K.pan(0.22,0.3,0.28,0.38,0.02,0,0.016,C.lo);for(const [u,v] of[[0.38,0.18],[0.44,0.18],[0.5,0.18],[0.4,0.1],[0.47,0.1]])K.pan(u-0.022,u+0.022,v-0.028,v+0.028,0.008,0,0.014,C.hi);const V=t8Face(E,Q,s,-0.94,-1.1,1);for(const u of[0.03,0.1])for(const v of[0.05,0.14,0.23,0.32])V.pan(u-0.024,u+0.024,v-0.03,v+0.03,0.012,0,0.03,C.hi);
    // 二股の腕：低い箱が前へ伸び、先と根元に背の高い角が立つ
    E.hu([[0.4,0.12,0.4,0.92],[1.32,0.12,0.42,0.88],[1.36,0.09,0.46,0.84]],0.05,0.1,s>0?C.c:C.lo,s*0.27);E.sd(s,0.39).frame(0.74,0.96,0.54,0.72,0.03,0.02,0,0.03,C.hi);const J=E.sd(s,0.39);J.bolts(0.66,0.8,1.2,0.79,0,6,0.012);J.bolts(0.66,0.49,1.2,0.49,0,6,0.012);J.bar([1.0,0.76,0.006],[1.1,0.5,0.006],0.014,C.dk);
    for(const [x,h] of[[0.52,1.06],[1.4,1.02]]){const z=s*0.34,fr=x>1;E.hu([[x-0.11,0.1,0.43,h-0.02],[x-0.08,0.13,0.39,h+0.04],[x+(fr?-0.03:0.08),0.13,0.39,h+0.04],...(fr?[]:[[x+0.11,0.1,0.43,h-0.02]])],0.06,0.1,C.hi,z);
      if(fr){ // 左右の箱の先に四角い穴（作者の指示 2026-12-19）：前の面をくりぬき、奥まで暗い四角い口にする
        const F=E.fr(x-0.03),y=0.66,g=0.085,u0=z-0.13,u1=z+0.13,v0=0.39,v1=h+0.04,q=F.rr(z-g,z+g,y-g,y+g,0.006),o=F.rr(u0,u1,v0,v1,0.08),o2=F.rr(u0+0.025,u1-0.025,v0+0.025,v1-0.025,0.065);F.ring(o,q,0,0.12,C.hi);F.ring(o2,q,0.12,0.15,C.hi);F.box(z-g,z+g,y-g,y+g,0.002,0.01,BK);F.frame(z-g,z+g,y-g,y+g,0.006,0.009,0.004,0.146,'#2c2a26');F.frame(z-g-0.022,z+g+0.022,y-g-0.022,y+g+0.022,0.012,0.022,0.146,0.166,DK);for(const a of[-1,1])for(const b of[-1,1])F.bolt(z+a*0.085,y+b*0.135,0.15,0.011);F.pan(z-0.06,z+0.06,h-0.16,h-0.06,0.02,0.146,0.162,C.c);F.bolt(z,0.45,0.15,0.014);}
      else{const F=E.fr(x+0.11);F.pan(z-0.06,z+0.06,h-0.2,h-0.08,0.02,-0.004,0.012,C.c);F.bolt(z,0.56,0,0.016);}
      const T=E.sd(s,0.47);T.pan(x-0.05,x+0.05,0.52,0.66,0.03,0,0.012,DK);T.bolts(x-0.05,h-0.07,x+0.05,h-0.07,0,2,0.012);}}
  // 二股の間：暗いレールと、奥の光
  E.hu([[0.4,0.19,0.5,0.74],[1.24,0.19,0.5,0.72]],0.02,0.02,DK);for(let q=0;q<6;q++)E.hu([[0.56+q*0.12,0.2,0.49,0.755],[0.6+q*0.12,0.2,0.49,0.755]],0.02,0.02,C.gd);{const F=E.fr(1.24);F.poly(F.ci(0,0.62,0.09,16),0,0.03,GY);F.poly(F.ci(0,0.62,0.06,16),0.03,0.036,'#70c8f0',{em:1,glow:0.5});}E.la([[0.56,0.05],[0.66,0.09],[0.86,0.09],[0.94,0.05]],0.86,0,C.hi,14);E.hu([[0.6,0.12,0.8,0.9],[0.9,0.12,0.8,0.9]],0.03,0.02,C.c);
  {const K=E.bk(-1.2);for(const u of[-0.2,-0.07,0.07,0.2])for(const v of[0.52,0.62,0.72]){K.pan(u-0.05,u+0.05,v-0.04,v+0.04,0.02,-0.01,0.07,C.hi,null,0.86);}}E.cam(0.3,1.04,0.0,0.2,0.1,0.3,C.hi,'#6090b0');E.hu([[-0.1,0.12,1.0,1.05],[-0.5,0.12,0.97,1.01]],0.02,0.01,C.lo);
  E.cy([-1.0,0.9,-0.14],[-1.03,1.0,-0.14],0.04,DK,12);E.cy([-1.03,1.0,-0.14],[-1.08,1.2,-0.14],0.05,'#9aa4ac',12);E.tb([[-1.08,1.2,-0.14],[-1.3,1.6,-0.14],[-1.6,2.0,-0.14]],0.007,0.1,'#1c1c1c',5);};
// 6 ミサイル幅広砲塔（絵 1303）
TURNFN.t8wide=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,-0.1,0.5),{BK,DK,GY}=W4,bl='#9aa0c0';R.cy([0,0.12,0],[0,0.2,0],0.74,DK,26);
  const Q=[[0.8,[[0.52,0.2],[0.53,0.22],[0.52,0.25],[0.5,0.27]]],[0.46,[[0.54,0.18],[0.64,0.3],[0.56,0.68],[0.5,0.74]]],[-0.4,[[0.56,0.17],[0.86,0.34],[0.74,0.7],[0.56,0.8]]],[-0.95,[[0.54,0.2],[0.84,0.36],[0.76,0.76],[0.58,0.86]]],[-1.16,[[0.46,0.26],[0.72,0.4],[0.66,0.72],[0.5,0.8]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.1,-0.3,-0.72],[[0.36,-1.1,0,0.9,9],[-0.1,-1.1,1,0.92,6],[0.2,-1.0,2,0.7,7]]);
  // 前の斜めの面：継ぎ目・小さな窓・青い帯・とがったこぶ
  {const F=R.fc([0.8,0.265,0],[0,0,1],[-0.34,0.47,0],[1,0.7,0]);for(const u of[-0.2,0.02,0.2])F.box(u-0.005,u+0.005,0,0.57,0,0.006,'#4e4020');F.box(0.23,0.36,0,0.57,0,0.005,bl);F.box(-0.44,0.44,0.27,0.28,0,0.006,'#4e4020');for(const [u,v] of[[-0.3,0.4],[-0.1,0.45],[0.1,0.42],[0.12,0.36],[-0.34,0.18]])F.box(u-0.018,u+0.018,v-0.014,v+0.014,0,0.012,C.hi);for(const [u,v] of[[-0.1,0.3],[-0.02,0.22],[0.08,0.32],[0.12,0.14],[-0.14,0.12]])F.box(u-0.014,u+0.014,v-0.016,v+0.016,0,0.01,C.lo);F.bolts(-0.3,0.03,0.3,0.03,0,8,0.012);F.bolts(-0.42,0.54,0.42,0.54,0,9,0.014);}R.la([[0.5,0.13],[0.74,0.13],[0.88,0.08],[0.96,0.02]],0.37,-0.3,C.hi,14);t8Gr2(R,Q,2,0.2,-1.0,6,9,C);
  t8Gr2(R,Q,1,0.1,-0.45,4,23,C);t8Gr2(R,Q,0,0.2,-1.0,7,37,C);{let k=57;const rn=()=>(k=(k*16807)%2147483647)/2147483647,F=R.fc([0.8,0.265,0],[0,0,1],[-0.34,0.47,0],[1,0.7,0]);for(const [u,v] of[[-0.36,0.07],[-0.28,0.28],[-0.06,0.5],[0.08,0.06],[0.1,0.22],[0.42,0.3],[-0.08,0.1]])t8Bit(R,F,u,v,0.75,rn,C);const K=R.bk(-1.16);for(const u of[-0.4,0,0.4]){R.lid(K,u,0.54,0.3,0.24,C.hi,1);}K.bolts(-0.6,0.42,0.6,0.42,0,11,0.013);}
  // 左右の突き出した頬と、横長の灯り
  for(const s of[-1,1]){R.fa([[1.1,[[0.08,0.3],[0.12,0.34],[0.12,0.42],[0.08,0.46]]],[0.95,[[0.12,0.22],[0.18,0.3],[0.17,0.46],[0.11,0.56]]],[0.55,[[0.16,0.18],[0.24,0.3],[0.2,0.56],[0.13,0.7]]],[0.0,[[0.16,0.18],[0.24,0.32],[0.18,0.6],[0.12,0.7]]],[-0.3,[[0.08,0.24],[0.12,0.34],[0.1,0.5],[0.06,0.58]]]],C.c,s*0.6);const F=R.fr(1.09);F.pan(s*0.6-0.1,s*0.6+0.1,0.345,0.41,0.03,0,0.035,'#c8ccd8',{em:1,glow:0.15});F.bolts(s*0.6-0.07,0.378,s*0.6+0.07,0.378,0.035,2,0.012);R.bl([0.86,0.5,s*0.74],[0.1,0.58,s*0.79],6,[0,0.5,s]);R.seam([[0.5,0.18,s*0.76],[0.5,0.31,s*0.845],[0.5,0.57,s*0.8],[0.5,0.705,s*0.73]]);R.lid(R.sd(s,0.83),0.3,0.4,0.16,0.14,C.hi,1);
    // 横のミサイルの筒：2本ずつ3段
    R.hu([[0.08,0.05,0.36,0.82],[-0.5,0.05,0.38,0.84]],0.02,0.02,DK,s*0.82);for(let a=0;a<3;a++)for(let q=0;q<2;q++){const y=0.42+a*0.15,z=s*(0.9+q*0.13),x=0.24-q*0.1+a*0.02,c=a===1?'#a87a40':GY;E.la([[x-0.72,0.045],[x-0.68,0.058],[x-0.16,0.058]],y,z,c,12);for(const t of[0.28,0.44,0.6])E.la([[x-t-0.02,0.064],[x-t+0.02,0.064]],y,z,a===1?'#5a3a20':DK,12);E.la([[x-0.17,0.066],[x-0.04,0.068],[x,0.05]],y,z,'#98a0a8',12);E.la([[x-0.002,0.03],[x+0.008,0.03]],y,z,BK,10);}
    for(const x of[-0.06,-0.38])R.hu([[x-0.03,0.13,0.34,0.8],[x+0.03,0.13,0.34,0.8]],0.02,0.02,C.lo,s*0.94);
    // 後ろの斜めの板と3つの穴、すその箱
    const V=t8Face(R,Q,s,-0.5,-0.94,1);V.pan(0.04,0.36,0.05,0.32,0.04,0,0.06,C.hi,null,0.92);for(const v of[0.11,0.185,0.26]){V.poly(V.ci(0.12,v,0.03,12),0.06,0.085,C.lo);V.poly(V.ci(0.12,v,0.018,10),0.085,0.09,BK);V.poly(V.ci(0.21,v,0.026,12),0.06,0.08,C.lo);}for(const x of[-0.5,-0.76])R.hu([[x-0.1,0.07,0.16,0.34],[x+0.1,0.07,0.16,0.34]],0.03,0.03,C.hi,s*0.8);}
  // 上：三つ目の覗き箱・丸い板・二つ目の箱・丸い台と線・四角い箱
  R.cam(0.42,0.7,-0.02,0.42,0.17,0.36,C.hi,'#4a88d8',3);R.hu([[0.34,0.12,0.7,0.92],[0.06,0.12,0.74,0.94]],0.03,0.02,C.c,-0.4);R.tb([[0.36,0.92,-0.4],[0.36,0.72,-0.4]],0.008,0,'#4e4020');R.cy([-0.02,0.78,0.12],[-0.02,0.94,0.12],0.05,C.gd,12);{const F=R.fr(-0.02);F.poly(F.ci(0.12,1.1,0.17,24),-0.03,0.03,C.c,null,0.92);for(const [a,b] of[[0.2,1.16],[0.06,1.16],[0.2,1.04],[0.06,1.04]])F.bolt(a,b,0.03,0.012);F.poly(F.ci(0.12,1.1,0.05,12),0.03,0.04,C.hi);}
  R.hu([[-0.16,0.26,0.78,0.86],[-0.6,0.26,0.78,0.86]],0.02,0.02,C.lo,0.1);{const x=-0.16,y=0.86;R.hu([[x-0.4,0.13,y,y+0.28],[x,0.13,y,y+0.28]],0.04,0.03,C.c,0.22);const F=R.fr(x);F.frame(0.09,0.35,y,y+0.28,0.04,0.03,-0.01,0.03,C.hi);F.pan(0.115,0.325,y+0.025,y+0.255,0.02,0,0.008,BK);for(const v of[0.085,0.195]){F.poly(F.ci(0.22,y+v,0.048,14),0.006,0.02,'#50565c');F.poly(F.ci(0.22,y+v,0.038,14),0.02,0.026,'#3a78d8',{em:1,glow:0.35});}R.hu([[x-0.14,0.08,y+0.04,y+0.24],[x-0.36,0.08,y+0.04,y+0.24]],0.03,0.03,C.hi,-0.02);R.sd(1,0.35).pan(x-0.3,x-0.12,y+0.06,y+0.2,0.02,0,0.012,C.hi);}
  R.cy([-0.82,0.82,0.1],[-0.82,0.98,0.1],0.2,C.c,18);R.cy([-0.82,0.98,0.1],[-0.82,1.01,0.1],0.18,C.hi,18);for(let q=0;q<6;q++){const t=q/6*6.283;R.seam([[-0.82+Math.cos(t)*0.202,0.83,0.1+Math.sin(t)*0.202],[-0.82+Math.cos(t)*0.202,0.97,0.1+Math.sin(t)*0.202]]);}R.ant(-0.82,1.0,0.1,0.75,0.1);R.hu([[-0.7,0.14,0.82,0.94],[-1.1,0.14,0.84,0.94]],0.03,0.02,C.lo,-0.38);};
// 7 細砲とミサイル（絵 1301）
TURNFN.t8slim=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.3,0.5),{BK,DK,GY,RD}=W4,gl='#3a70d0';R.cy([0,0.12,0],[0,0.22,0],0.56,C.lo,24);R.cy([0,0.2,0],[0,0.26,0],0.46,DK,24);
  for(const s of[-1,1]){R.cam(0.62,0.1,s*0.46,0.24,0.13,0.2,C.hi,gl);R.hoop([0.3,0.16,s*0.6],[0.02,0.16,s*0.62],0.07,[0,1,0]);}
  const Q=[[0.5,[[0.3,0.28],[0.36,0.34],[0.34,0.54],[0.26,0.62]]],[0.4,[[0.38,0.24],[0.46,0.32],[0.42,0.6],[0.32,0.68]]],[-0.14,[[0.42,0.24],[0.52,0.34],[0.46,0.62],[0.34,0.7]]],[-0.24,[[0.36,0.28],[0.46,0.36],[0.4,0.58],[0.3,0.66]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.2],[[0.4,-0.14,1,0.9,5],[0.4,-0.14,0,0.9,5]]);t8Gr2(R,Q,2,0.35,-0.1,3,5,C);
  for(const s of[-1,1]){const K=t8Face(R,Q,s,0.4,-0.1,1);K.pan(0.02,0.24,0.03,0.25,0.05,0,0.03,'#a89a80',null,0.95);K.bolts(0.05,0.22,0.21,0.22,0.03,3,0.012);K.pan(0.28,0.36,0.06,0.2,0.03,0,0.06,C.hi,null,0.9);K.pan(0.4,0.48,0.02,0.26,0.03,0,0.05,C.hi,null,0.9);
    // 後ろの丸い口の並ぶ箱
    R.sd(s,0.4);}
  R.hu([[-0.22,0.38,0.28,0.62],[-0.28,0.42,0.25,0.66],[-0.94,0.42,0.25,0.66],[-1.02,0.36,0.29,0.61]],0.08,0.07,C.hi);R.hu([[-0.6,0.424,0.247,0.664],[-0.612,0.424,0.247,0.664]],0.08,0.07,'#5a4824');for(const s of[-1,1]){const K=R.sd(s,0.42);for(const [u,v] of[[-0.36,0.55],[-0.5,0.55],[-0.7,0.55],[-0.86,0.55],[-0.36,0.36],[-0.5,0.36],[-0.7,0.36],[-0.86,0.36],[-0.43,0.455],[-0.78,0.455]]){K.ring(K.ci(u,v,0.042,14),K.ci(u,v,0.026,14),-0.01,0.022,C.lo);K.poly(K.ci(u,v,0.027,12),-0.01,0.008,DK);}}
  // 窓の付いた見張りの塔：屋根が張り出す
  R.fa([[0.24,[[0.2,0.66],[0.22,0.7],[0.18,0.88]]],[-0.16,[[0.2,0.66],[0.22,0.7],[0.18,0.88]]]],C.c,0.02);R.fa([[0.3,[[0.18,0.88],[0.24,0.9],[0.15,1.0]]],[-0.2,[[0.18,0.88],[0.24,0.9],[0.15,1.0]]]],C.hi,0.02);{const F=R.fr(0.24);for(const u of[-0.07,0.11]){F.frame(u-0.085,u+0.085,0.7,0.87,0.02,0.018,-0.01,0.02,C.hi);F.pan(u-0.07,u+0.07,0.715,0.855,0.015,-0.004,0.008,gl,{em:1,glow:0.18});F.bar([u-0.04,0.74,0.01],[u+0.02,0.84,0.01],0.012,'#a8d0f8');}for(const s of[-1,1]){const K=R.sd(s,0.21+s*0.02);for(const u of[0.14,-0.06]){K.frame(u-0.085,u+0.085,0.71,0.86,0.02,0.018,-0.02,0.02,C.hi);K.pan(u-0.07,u+0.07,0.725,0.845,0.015,-0.02,0.008,gl,{em:1,glow:0.18});}}}
  R.cy([0.4,0.64,0.26],[0.4,0.72,0.26],0.045,RD,12);R.cy([0.33,0.64,0.3],[0.33,0.7,0.3],0.04,'#e8b020',12);R.cy([0.4,0.72,0.26],[0.4,0.74,0.26],0.05,DK,12);
  // 細い長い砲：あばらの付いた根元 → 灰色の細い砲身
  E.hu([[0.3,0.15,0.36,0.66],[0.56,0.15,0.36,0.66],[0.62,0.12,0.4,0.62]],0.05,0.05,C.c);E.la([[0.6,0.12],[0.7,0.115],[1.36,0.08]],0.52,0,C.c,16);for(let q=0;q<6;q++){const x=0.74+q*0.11,r=0.118-q*0.006;E.la([[x-0.022,r],[x,r+0.008],[x+0.022,r]],0.52,0,q%2?C.hi:C.lo,16);}E.la([[1.34,0.06],[1.4,0.055],[2.6,0.036]],0.52,0,'#70767c',14);E.la([[2.54,0.046],[2.58,0.056],[2.74,0.056],[2.78,0.045]],0.52,0,'#5a6066',14);E.la([[2.62,0.06],[2.64,0.06]],0.52,0,DK,14);E.la([[2.775,0.03],[2.786,0.03]],0.52,0,BK,12);
  t8Brl(E,1.5,2.5,0.52,0,0.053,0.038,{hi:'#868e96',lo:'#5a6066',dk:DK},3,0.6);t8Foot(R,0.52,0.13,0.27,C);t8Gr2(R,Q,1,0.36,-0.1,3,43,C);
  // 砲の下の照準と小さな銃
  E.la([[0.5,0.05],[0.84,0.055]],0.33,0.16,C.gd,12);E.la([[0.82,0.062],[0.9,0.062]],0.33,0.16,DK,12);E.la([[0.9,0.03],[0.91,0.03]],0.33,0.16,'#a05040',10);E.hu([[0.44,0.06,0.2,0.4],[0.66,0.06,0.2,0.36]],0.03,0.03,C.hi,0.28);E.tb([[0.5,0.3,-0.14],[0.7,0.26,-0.18],[0.62,0.38,-0.08]],0.024,0.06,DK);
  // 上のミサイルの筒2本と赤い目
  R.tb([[-0.5,0.6,0.2],[-0.5,0.86,0.3]],0.08,0,C.gd,12);R.cy([-0.5,0.8,0.18],[-0.5,0.8,0.42],0.09,DK,16);R.hu([[-0.74,0.14,0.84,0.92],[-0.26,0.14,0.84,0.92]],0.02,0.02,DK,0.3);{const z=0.3;R.hu([[-1.0,0.16,0.94,1.2],[-0.94,0.2,0.91,1.24],[-0.16,0.2,0.91,1.24],[-0.1,0.17,0.94,1.21]],0.11,0.11,C.c,z);for(const x of[-0.34,-0.62])R.hu([[x-0.006,0.203,0.907,1.243],[x+0.006,0.203,0.907,1.243]],0.11,0.11,'#5a4824',z);
// 口は縦に2つ（作者の指示 2026-12-19）。黒い鉄の角筒に重ねて入れ、上に赤い目を2つ
    R.hu([[-0.14,0.13,0.92,1.23],[0.16,0.13,0.92,1.23],[0.2,0.115,0.94,1.21]],0.05,0.05,'#4a5056',z);for(const s of[-1,1]){const y=1.075+s*0.098;R.la([[-0.1,0.108],[0.04,0.108],[0.07,0.118],[0.24,0.118],[0.28,0.104]],y,z,'#5a6066',10);{const F=R.fr(0.283);F.ring(F.ci(z,y,0.104,18),F.ci(z,y,0.076,18),0,0.014,'#7a828a');F.poly(F.ci(z,y,0.078,16),0,0.006,BK);}R.la([[0.1,0.123],[0.13,0.123]],y,z,DK,10);for(const e of[-1,1]){const K=R.sd(e,0.118+e*z);K.box(0.0,0.2,y-0.012,y+0.012,-0.012,0.012,'#70767c');K.bolt(0.16,y,0.012,0.012);}}
    for(const s of[-1,1]){R.la([[-0.24,0.05],[-0.18,0.062],[0.06,0.062]],1.315,z+s*0.085,'#5a6066',12);R.la([[0.055,0.068],[0.085,0.068]],1.315,z+s*0.085,DK,12);R.hu([[-0.12,0.03,1.2,1.3],[-0.04,0.03,1.2,1.3]],0.01,0.01,DK,z+s*0.085);const F=R.fr(0.086);F.poly(F.ci(z+s*0.085,1.315,0.045,12),0,0.01,'#e02828',{em:1,glow:0.45});F.poly(F.ci(z+s*0.085-0.015,1.33,0.013,8),0.01,0.014,'#ffd0d0',{em:1,glow:0.6});}
    {let k=19;const rn=()=>(k=(k*16807)%2147483647)/2147483647;for(const e of[-1,1]){const J=R.sd(e,0.2+e*z);for(const [u,v] of[[-0.26,1.0],[-0.48,1.12],[-0.74,1.02],[-0.86,1.14]])t8Bit(R,J,u,v,0.75,rn,C);J.bolts(-0.9,0.95,-0.2,0.95,-0.03,6,0.012);}}
    for(let q=0;q<6;q++)R.la([[-1.0-q*0.03,0.13-q*0.008],[-0.985-q*0.03,0.14-q*0.008]],1.07,z,q%2?DK:C.lo,16);const K=R.sd(1,0.5);K.pan(-0.56,-0.42,1.03,1.12,0.02,-0.004,0.014,C.hi);K.bolts(-0.88,1.08,-0.7,1.08,0,2,0.02);R.lid(R.tp(1.24),-0.78,0.3,0.16,0.2,C.hi,1);}
  R.ant(-0.96,0.64,0.26,1.0,0.3);};
// 8 機械むき出し砲（絵 1302）
TURNFN.t8mech=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.1,0.72),{BK,DK,GY,RD,OR}=W4,m1='#6c747c',m2='#50565e',m3='#3c4046';R.cy([0,0.12,0],[0,0.24,0],0.54,m2,24);for(let q=0;q<8;q++){const t=q/8*6.283+0.2,c=Math.cos(t),s=Math.sin(t);R.cy([c*0.56,0.12,s*0.56],[c*0.56,0.23,s*0.56],0.06,q%2?m3:m1,10);}
  // 前へ垂れる角ばった胴（下に縦の筋）
  const Q=[[1.02,[[0.2,0.16],[0.3,0.2],[0.3,0.34],[0.22,0.42]]],[0.86,[[0.34,0.14],[0.44,0.22],[0.42,0.46],[0.3,0.56]]],[0.36,[[0.42,0.18],[0.56,0.32],[0.5,0.6],[0.34,0.7]]],[-0.2,[[0.42,0.2],[0.56,0.34],[0.5,0.6],[0.34,0.7]]],[-0.5,[[0.34,0.24],[0.46,0.36],[0.42,0.56],[0.28,0.64]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.6,0.14,-0.3],[[0.84,-0.4,1,0.1,8],[0.84,-0.4,1,0.92,8]]);t8Gr2(R,Q,2,0.75,-0.4,6,13,C);t8Gr2(R,Q,0,0.8,-0.4,5,17,C);{const F=R.fr(1.02);for(let q=0;q<5;q++)F.box(-0.2+q*0.1-0.008,-0.2+q*0.1+0.008,0.19,0.3,-0.004,0.01,C.dk);}
  for(const s of[-1,1]){const K=t8Face(R,Q,s,0.76,0.2,1);R.lid(K,0.2,0.17,0.2,0.16,C.hi);K.frame(0.34,0.48,0.02,0.14,0.02,0.02,0,0.03,'#7a3020');K.pan(0.355,0.465,0.035,0.125,0.015,0,0.012,'#a03020',{em:1,glow:0.15});K.poly(K.ci(0.41,0.08,0.025,10),0.012,0.02,'#5a6878');for(const u of[0.02,0.5]){K.poly(K.ci(u,0.24,0.035,12),0,0.03,C.lo);K.bolt(u,0.24,0.03,0.014);}R.tb([[0.04,0.33,s*0.565],[0.0,0.5,s*0.535],[0.06,0.66,s*0.42]],0.03,0.06,C.hi);R.seam([[-0.06,0.33,s*0.563],[-0.06,0.6,s*0.505],[-0.06,0.7,s*0.345]],'#e8e4da');}
  t8Gr2(R,Q,1,0.8,-0.4,6,61,C);
  {let k=83;const rn=()=>(k=(k*16807)%2147483647)/2147483647,F=R.tp(0.565);for(const s of[-1,1]){const D=R.fc([0.84,0.575,0],[0,0,1],[-0.48,0.135,0],[0.3,1,0]);R.lid(D,s*0.16,0.12,0.18,0.14,C.hi,1);t8Bit(R,D,s*0.2,0.32,1,rn,C);t8Bit(R,D,s*0.06,0.42,1,rn,C);D.bolts(s*0.02,0.02,s*0.28,0.02,0,5,0.012);const N=R.fc([1.02,0.42,0],[0,0,1],[-0.16,0.14,0],[1,1,0]);N.bolts(s*0.03,0.04,s*0.2,0.04,0,4,0.012);R.lid(N,s*0.12,0.12,0.12,0.09,C.hi,1);t8Bit(R,t8Face(R,Q,s,1.0,0.88,1),0.07,0.12,0.9,rn,C);t8Bit(R,t8Face(R,Q,s,0.86,0.4,2),0.12,0.07,0.9,rn,C);}}
  // 上の四角い塔
  R.fa([[0.18,[[0.2,0.66],[0.24,0.72],[0.17,1.04],[0.12,1.1]]],[0.08,[[0.28,0.66],[0.32,0.74],[0.22,1.16],[0.15,1.22]]],[-0.36,[[0.28,0.66],[0.32,0.74],[0.24,1.2],[0.16,1.26]]],[-0.46,[[0.22,0.66],[0.26,0.76],[0.2,1.12],[0.14,1.18]]]],C.c);for(const s of[-1,1]){const K=R.fc([0.04,0.74,s*0.318],[-1,0,0],[0,0.46,-s*0.09],[0,0.2,s]);K.bolts(0.02,0.04,0.02,0.4,0,4,0.012);K.bolts(0.38,0.04,0.38,0.42,0,4,0.012);R.lid(K,0.2,0.24,0.18,0.16,C.hi,1);K.box(0.28,0.36,0.04,0.06,0,0.01,RD);R.cy([-0.36,1.18,s*0.17],[-0.36,1.24,s*0.2],0.035,C.hi,10);}R.la([[0.14,0.08],[0.24,0.11],[0.34,0.1],[0.38,0.06]],0.98,0.2,C.hi,14);R.la([[0.375,0.04],[0.385,0.04]],0.98,0.2,DK,12);R.cam(0.5,0.68,0.22,0.16,0.14,0.2,C.hi,'#4a88c0');R.cy([0.5,0.69,-0.2],[0.5,0.76,-0.2],0.05,RD,12);R.hoop([0.3,0.7,-0.12],[0.3,0.7,-0.28],0.1,[0.3,1,0]);
  // 砲：上下2枚の長い角ばった覆い、先に細い筒と締め金
  for(const [a,b,x1] of[[0.72,0.86,1.72],[0.54,0.7,1.66]]){E.hu([[0.16,0.13,a,b],[x1-0.1,0.12,a,b],[x1,0.09,a+0.02,b-0.02]],0.03,0.03,m1,0);for(const s of[-1,1]){const K=E.sd(s,0.124);if(a<0.6)for(let q=0;q<9;q++)K.pan(0.5+q*0.12,0.56+q*0.12,a+0.035,b-0.035,0.02,-0.006,0.012,m2);else{K.bolts(0.5,(a+b)/2,1.5,(a+b)/2,-0.004,5,0.016,m2);K.box(0.46,1.58,a+0.014,a+0.022,-0.004,0.004,m3);}}}
  E.hu([[0.3,0.1,0.68,0.74],[1.6,0.1,0.68,0.74]],0.01,0.01,BK);E.la([[1.66,0.06],[2.36,0.054]],0.79,0,m1,14);E.la([[2.34,0.066],[2.5,0.068],[2.54,0.056]],0.79,0,'#8a94a0',14);E.la([[2.535,0.034],[2.548,0.034]],0.79,0,BK,12);for(const s of[-1,1])E.la([[1.6,0.04],[2.2,0.036]],0.63,s*0.05,m1,12);E.hu([[2.02,0.1,0.56,0.88],[2.12,0.1,0.56,0.88]],0.05,0.05,m2);for(const s of[-1,1]){E.cy([2.07,0.88,s*0.05],[2.07,0.94,s*0.05],0.03,m1,10);E.cy([2.07,0.72,s*0.1],[2.07,0.72,s*0.14],0.04,m3,12);}
  // 後ろのむき出しの機械：角の箱・関節の円盤・筒を重ねる（決まった並び）
  R.hu([[-0.42,0.3,0.28,0.7],[-1.1,0.26,0.3,0.74]],0.04,0.04,m3);const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647;})();
  for(const s of[-1,1]){for(let q=0;q<9;q++){const x=-0.48-(q%3)*0.26-rnd()*0.06,y=0.34+Math.floor(q/3)*0.16+rnd()*0.03,z=s*(0.36+rnd()*0.06),r=0.085+rnd()*0.035;if(q%2){R.cy([x,y,z-s*0.06],[x,y,z+s*0.07],r,q%3?m1:m2,14);R.cy([x,y,z+s*0.07],[x,y,z+s*0.1],r*0.6,m3,12);R.cy([x,y,z+s*0.1],[x,y,z+s*0.12],r*0.28,'#a0a8b0',6);}else{R.hu([[x-0.13,0.08,y-0.07,y+0.07],[x-0.1,0.1,y-0.09,y+0.09],[x+0.1,0.1,y-0.09,y+0.09],[x+0.13,0.08,y-0.07,y+0.07]],0.02,0.02,q%4?m2:m1,z);R.sd(s,Math.abs(z)+0.098).bolts(x-0.05,y,x+0.05,y,0,2,0.014,'#a0a8b0');}}
    for(let q=0;q<4;q++){const y=0.4+q*0.1;R.tb([[-0.36,y,s*0.4],[-0.66,y+0.07*(q%2?1:-1),s*0.56],[-1.04,y+0.02,s*0.42]],0.022,0.08,q===1?'#b85a28':m3,7);}
    // 後ろへ下がる腕と、先の箱
    R.hu([[-1.02,0.05,0.5,0.62],[-1.3,0.05,0.34,0.46]],0.02,0.02,m1,s*0.18);R.cy([-1.04,0.56,s*0.1],[-1.04,0.56,s*0.27],0.08,m2,14);R.cy([-1.3,0.4,s*0.1],[-1.3,0.4,s*0.27],0.07,m2,14);}
  R.hu([[-1.26,0.16,0.3,0.44],[-1.46,0.16,0.28,0.42],[-1.5,0.13,0.3,0.4]],0.03,0.03,m1);{const K=R.bk(-1.5);K.poly(K.ci(0,0.35,0.04,12),0,0.02,C.lo);}
  // 上の横長の機械の箱（橙の差し色）と、砂色の箱2つ・線2本
  R.hu([[-0.46,0.24,0.74,0.94],[-0.86,0.24,0.74,0.94]],0.04,0.03,m1);R.hu([[-0.5,0.28,0.96,1.08],[-0.98,0.26,0.96,1.08]],0.03,0.03,m2);for(const s of[-1,1]){const K=R.sd(s,0.24);K.bolts(-0.52,0.9,-0.8,0.9,0,4,0.014,'#a0a8b0');K.pan(-0.78,-0.56,0.78,0.86,0.02,0,0.014,m2);R.la([[-0.92,0.05],[-0.5,0.05]],1.02,s*0.3,m1,12);for(const x of[-0.56,-0.7,-0.84])R.la([[x-0.02,0.058],[x+0.02,0.058]],1.02,s*0.3,m3,12);}R.hu([[-0.88,0.2,0.76,0.92],[-1.0,0.2,0.76,0.92]],0.03,0.03,OR);R.hu([[-0.96,0.14,0.92,1.2],[-1.06,0.15,0.9,1.22]],0.03,0.03,OR);
  R.hu([[-1.0,0.22,0.8,1.2],[-1.04,0.26,0.77,1.24],[-1.14,0.26,0.77,1.24],[-1.18,0.22,0.8,1.2]],0.05,0.05,C.c);R.hu([[-1.2,0.24,0.8,1.22],[-1.24,0.28,0.77,1.27],[-1.42,0.28,0.77,1.27],[-1.46,0.24,0.8,1.22]],0.06,0.06,C.hi);R.lid(R.bk(-1.46),0,1.02,0.3,0.26,C.c,1);R.ant(-0.6,1.08,0.14,1.0,0.02);R.ant(-0.8,1.08,-0.1,1.05,0.02);};
{const _w=EXTTABS['武装'];EXTTABS['武装']=function(){let h=_w.apply(this,arguments),t='';for(const k in T8N){const b=itemBtn(k,ITEMS[k]);if(b&&h.includes(b)){h=h.replace(b,'');t+=b;}}const i=h.indexOf(SEP('大きさ'));return t?(i<0?h+SEP('作者の絵の砲塔')+t:h.slice(0,i)+SEP('作者の絵の砲塔')+t+h.slice(i)):h;};}
/* ---- 9〜11 車体の前の形（「前後」→「ボンネット」の「戦車の絵」。CFG.bon の k＝t9_wedge・t9_glacis・t9_cast。車台の幅いっぱい。付けるとバンパーは描かない） ----
   12 舟の形の多面の車体（同じ所の「車体を包む殻」。CFG.hsh＝{o:横の張り出し, f:前の伸び, r:後ろの伸び}。1階の部屋のまわりを包む） */
Object.assign(BONK,{t9_wedge:['長いくさびの船首（戦車の絵）',3.4,2.45,9],t9_glacis:['低い斜面の前面（戦車の絵）',1.9,1.2,9],t9_cast:['丸い鋳物の前面（戦車の絵）',2.1,1.65,9]});
Object.assign(BONSN,{t9_wedge:'くさびの船首<small>バンパーなし</small>',t9_glacis:'低い斜面<small>バンパーなし</small>',t9_cast:'丸い鋳物<small>バンパーなし</small>'});
const isT9=k=>typeof k==='string'&&k.startsWith('t9_')&&!!BONK[k];
// 前へ開いた張り出し窓：屋根の付いた枠と青いガラス
function t9Hood(G,x,y,z,w,h,l,col,gl){const t=0.035;G.hu([[x-l,w*0.42,y,y+h*0.7],[x-l*0.4,w/2,y,y+h],[x-0.03,w/2,y+h*0.9,y+h],[x+0.05,w/2,y+h-0.03,y+h]].slice(0,2).concat([[x-0.05,w/2,y,y+h]]),0.05,0.02,col,z);const F=G.fr(x-0.05);F.frame(z-w/2,z+w/2,y,y+h,0.04,t,-0.01,0.05,shadeHex(CAB,1.18));F.pan(z-w/2+t,z+w/2-t,y+t,y+h-t,0.02,0,0.01,gl||'#3a70d0',{em:1,glow:0.2});F.bar([z-w*0.2,y+h*0.25,0.012],[z-w*0.02,y+h*0.75,0.012],0.016,'#a8d0f8');for(const s of[-1,1])F.bolt(z+s*(w/2-0.02),y+h-0.02,0.05,0.012);}
// かごで守った丸い灯り（前向き）
function t9Lamp(G,x,y,z,r,col,cage){G.la([[x-r*1.1,r*0.6],[x-r*0.5,r*1.1],[x,r*1.15]],y,z,col,16);const F=G.fr(x);F.ring(F.ci(z,y,r*1.15,18),F.ci(z,y,r*0.9,18),-0.01,0.03,shadeHex(CAB,1.18));F.poly(F.ci(z,y,r*0.9,18),0,0.012,'#d8c8a0',{em:1,glow:0.35});F.poly(F.ci(z-r*0.25,y+r*0.25,r*0.22,8),0.012,0.016,'#ffffff',{em:1,glow:0.7});
  if(cage){const R=r*1.35,c=shadeHex(CAB,1.12);for(const s of[-1,1])G.tb([[x-r*0.9,y-R*0.9,z+s*R*0.75],[x+r*0.55,y-R*0.8,z+s*R*0.75],[x+r*0.55,y+R,z+s*R*0.75],[x-r*0.9,y+R,z+s*R*0.75]],0.018,0.05,c,7);G.tb([[x+r*0.55,y+R*0.98,z-R*0.75],[x+r*0.55,y+R*0.98,z+R*0.75]],0.016,0,c,7);G.tb([[x+r*0.55,y-R*0.1,z-R*0.75],[x+r*0.55,y-R*0.1,z+R*0.75]],0.012,0,c,7);}}
// 面の上の点：断面の並びで、x と半幅 z から上の面の高さ（上の面は左右平ら）
const t9Top=(secs,x)=>t8At(secs,x,secs[0][1].length-1)[1];
// 上の斜めの面に沿って描く道具（原点＝x0 の真ん中、u＝右、v＝後ろ上へ）
const t9Deck=(G,secs,x0,x1)=>{const a=t9Top(secs,x0),b=t9Top(secs,x1);return G.fc([x0,a,0],[0,0,1],[x1-x0,b-a,0],[0.4,1,0]);};
// 広い面に、板・ふた・鋲の列・筋・帯をちりばめる（D＝面の道具、幅 w の中、v0〜v1）
function t9Scat(G,D,w,v0,v1,n,seed,sz,av){const C=T8C();let k=seed;const rn=()=>(k=(k*16807)%2147483647)/2147483647;for(let q=0;q<n;q++){const u=(rn()*2-1)*w,v=v0+(v1-v0)*(q+rn())/n,a=(0.07+rn()*0.13)*sz,b=(0.05+rn()*0.09)*sz,t=rn();if(av&&av.some(z=>u+a*1.3>z[0]&&u-a*1.3<z[1]&&v+b>z[2]&&v-b<z[3]))continue;if(t<0.3){D.pan(u-a,u+a,v-b,v+b,0.03*sz,-0.005,0.03*sz,[C.hi,C.lo][rn()*2|0],null,0.93);for(const e of[-1,1])D.bolt(u+e*a*0.75,v,0.03*sz,0.013*sz);}else if(t<0.5)D.bolts(u-a*1.6,v,u+a*1.6,v,0,4,0.015*sz);else if(t<0.62)D.grip(u-a,v,u+a,v,0,0.07*sz,0.015*sz,C.hi);else if(t<0.74){D.ring(D.ci(u,v,b*1.3,14),D.ci(u,v,b*0.85,14),-0.005,0.035*sz,C.hi);D.poly(D.ci(u,v,b*0.85,12),-0.005,0.015,C.lo);}else if(t<0.86)D.pan(u-a*1.3,u+a*1.3,v-0.016*sz,v+0.016*sz,0.01,-0.005,0.02*sz,C.dk);else if(t<0.94)D.pan(u-a*0.6,u+a*0.6,v-b*0.6,v+b*0.6,0.01,-0.005,0.05*sz,C.lo,null,0.85);else D.pan(u-a*0.4,u+a*0.4,v-b*0.5,v+b*0.5,0.008,-0.003,0.008,W4.BK);}}
function t9Hull(out,x,z0,z1,cl){const b=bonOf(),k=b.k,s=b.s||1,L=bonLen(),W=(z1-z0)/2,zc=(z0+z1)/2,G=T8K(x,zc,0,out,1,0,0,0),C=T8C(),{BK,DK,GY,RD}=W4,yb=Math.max(cl+0.05,FY-0.95),gd=['#50565c','#70787e'],q0=clamp(W/1.9,1,1.7);
  const tow=(c,y,z)=>{G.hu([[c-0.05,0.07,y-0.08,y+0.08],[c+0.03,0.07,y-0.08,y+0.08]],0.02,0.02,C.lo,z);G.tb([[c+0.02,y+0.04,z],[c+0.13,y+0.04,z],[c+0.13,y-0.1,z],[c+0.02,y-0.1,z]],0.022,0.05,GY,8);};
  if(k==='t9_wedge'){ // 絵 1301：屋根から先まで一気に下がる長いくさび。斜面に張り出し窓の列、先の近くにかごの灯り、下にむき出しの機械
    const H=LH*s,S=[[L,[[W*0.5,FY-0.06],[W*0.7,FY+0.02],[W*0.69,FY+0.1],[W*0.6,FY+0.17]]],[L*0.82,[[W*0.52,FY-0.24],[W*0.84,FY-0.02],[W*0.82,FY+H*0.16],[W*0.68,FY+H*0.28]]],[L*0.42,[[W*0.55,FY-0.5],[W*0.99,FY-0.08],[W*0.97,FY+H*0.36],[W*0.78,FY+H*0.64]]],[0.12,[[W*0.6,yb],[W*1.02,FY-0.12],[W*1.02,FY+H*0.52],[W*0.86,FY+H*0.96]]],[-0.02,[[W*0.6,yb],[W*1.02,FY-0.12],[W*1.02,FY+H*0.55],[W*0.88,FY+H]]]];
    G.fa(S,C.c);t8Skin(G,S,[L*0.8,L*0.6,L*0.4,L*0.16],[[L*0.95,0.05,1,0.08,Math.round(L*5)],[L*0.95,0.05,1,0.92,Math.round(L*5)],[L*0.95,0.05,2,0.9,Math.round(L*4)],[L*0.9,0.05,0,0.85,Math.round(L*4)]]);t8Grb(G,S,1,L*0.9,L*0.04,Math.round(L*3.4),7,C);t8Grb(G,S,2,L*0.86,L*0.04,Math.round(L*3),19,C);t8Grb(G,S,0,L*0.8,L*0.1,Math.round(L*2.4),23,C);
    for(const z of[-W*0.36,0,W*0.36])G.seam([L*0.98,L*0.82,L*0.42,0.1].map(c=>[c,t9Top(S,c)+0.003,z]));
    // 張り出し窓：上に3つ並び、横に1つずつ、先の近くに1つ
    const n=Math.max(2,Math.round(W*1.25)),hw=W*1.15/n;for(let q=0;q<n;q++){const c=L*0.28;t9Hood(G,c,t9Top(S,c)-0.06,(q-(n-1)/2)*hw*1.12,hw,0.24+0.1*q0,0.62,C.hi);}
    {const D1=t9Deck(G,S,L*0.82,L*0.42),D2=t9Deck(G,S,L*0.42,0.12),l1=Math.hypot(L*0.4,H*0.36),l2=Math.hypot(L*0.42-0.12,H*0.32);{const bx=(f,u,w)=>{const v=l1*(0.82-f)/0.4;return[u*W-w,u*W+w,v-0.12,v+0.62];},w=0.22*q0;t9Scat(G,D1,W*0.62,0.08,l1*0.97,Math.round(W*l1*5),5,q0,[bx(0.47,0.52,w),bx(0.47,-0.52,w),bx(0.6,0.3,w),bx(0.6,-0.3,w),[-W*0.25,W*0.25,0,l1*0.45],[W*0.28,W*0.52,0,0.3],[-W*0.52,-W*0.28,0,0.3]]);const D0=t9Deck(G,S,L*0.98,L*0.83);t9Scat(G,D0,W*0.56,0.08,Math.hypot(L*0.15,H*0.15),Math.round(W*4),27,q0*0.9);}t9Scat(G,D2,W*0.72,0.06,l2*0.95,Math.round(W*l2*4),13,q0,[[-W*0.74,W*0.74,l2*0.06,l2*0.66]]);// 中段と下はふた（作者の指示 2026-12-19：窓をやめてふたに）：枠・面取りの板・ちょうつがい・取っ手・鋲
      for(const e of[-1,1])for(const [f,u] of[[0.47,0.52],[0.6,0.3]]){const a=0.2*q0,b=0.14*q0,uu=e*W*u,v=l1*(0.82-f)/0.4+0.16;D1.frame(uu-a-0.05,uu+a+0.05,v-b-0.05,v+b+0.05,0.07,0.05,-0.005,0.035,C.lo);D1.pan(uu-a,uu+a,v-b,v+b,0.05,-0.005,0.06,C.hi,null,0.93);D1.pan(uu-a*0.6,uu+a*0.6,v-b*0.5,v+b*0.3,0.03,0.06,0.075,C.c,null,0.94);for(const g of[-1,1]){D1.box(uu+g*a*0.6-0.035,uu+g*a*0.6+0.035,v+b-0.03,v+b+0.07,0.02,0.085,C.dk);for(const m of[-1,1])D1.bolt(uu+g*(a+0.025),v+m*b*0.7,0.035,0.013);}D1.grip(uu-a*0.35,v-b*0.72,uu+a*0.35,v-b*0.72,0.06,0.06,0.015,GY);}
      for(const u of[-W*0.36,W*0.36])D1.bolts(u+0.06,0.1,u+0.06,l1*0.95,0,Math.round(l1*5),0.016);D1.pan(-W*0.22,W*0.22,l1*0.1,l1*0.42,0.08,0,0.05,C.hi,null,0.96);D1.bolts(-W*0.2,l1*0.38,W*0.2,l1*0.38,0.05,7,0.018);D1.bolts(-W*0.2,l1*0.14,W*0.2,l1*0.14,0.05,7,0.018);}
    for(const e of[-1,1]){const c=L*0.8;t9Lamp(G,c,t9Top(S,c)+0.1,e*W*0.4,0.085*q0,C.lo,1);G.hoop([L*0.68,t9Top(S,L*0.68),e*W*0.58],[L*0.58,t9Top(S,L*0.58),e*W*0.6],0.09,[0.3,1,0]);G.hoop([L*0.12,t9Top(S,L*0.12),e*W*0.6],[L*0.02,t9Top(S,L*0.02),e*W*0.6],0.1,[0.3,1,0]);
      // 横：厚い縁の板・窓の付いた箱・取っ手・丸いふた
      const K=t8Face(G,S,e,L*0.4,0.02,1),h=0.9*H*0.4;t9Scat(G,G.fc([L*0.2,FY+0.1,e*W*1.0],[-1,0,0],[0,1,0],[0,0,e]),L*0.17,0.1,H*0.34,Math.round(L*2),17,q0);K.pan(0.05,L*0.14,0.1,h-0.05,0.05,0,0.06,C.hi,null,0.94);K.bolts(0.09,h-0.09,L*0.14-0.04,h-0.09,0.05,3,0.016);K.pan(L*0.18,L*0.18+0.2,h*0.35,h*0.35+0.2,0.04,0,0.06,C.lo);K.pan(L*0.18+0.03,L*0.18+0.17,h*0.35+0.03,h*0.35+0.17,0.02,0.06,0.07,'#8a6ad0',{em:1,glow:0.15});K.grip(L*0.26,h*0.75,L*0.34,h*0.75,0,0.07,0.016,C.hi);K.ring(K.ci(L*0.32,h*0.35,0.09,16),K.ci(L*0.32,h*0.35,0.05,16),-0.01,0.04,C.hi);K.poly(K.ci(L*0.32,h*0.35,0.05,12),0,0.015,DK);
      // 厚い縁の帯（下の縁に沿う）
      G.tb(S.map(([c,P])=>[c,P[1][1]+0.02,e*(P[1][0]+0.005)]),0.045,0,C.hi,8);
      // 下のむき出しの機械
      for(let q=0;q<5;q++){const c=L*(0.1+q*0.13),y=t8At(S,c,0)[1];G.hu([[c-0.13,0.1,y-0.1,y+0.16],[c+0.13,0.1,y-0.1,y+0.16]],0.03,0.03,q%2?DK:gd[0],e*W*(0.5+0.04*(q%2)));G.cy([c,y-0.02,e*W*0.3],[c,y-0.02,e*W*0.46],0.06,gd[q%2],12);}G.tb([[0,yb+0.1,e*W*0.36],[L*0.3,yb+0.2,e*W*0.38],[L*0.7,FY-0.3,e*W*0.3]],0.035,0.2,DK);tow(L*0.98,FY+0.0,e*W*0.44);G.bl([L*0.99,FY+0.06,e*W*0.05],[L*0.99,FY+0.06,e*W*0.64],Math.round(W*4),[1,0.2,0],0.018);}}
  else if(k==='t9_glacis'){ // 絵 1300：低い大きな斜面。縦の樋が2本、左右の縁に重なる板、かごの灯り2つ、下は暗い板に筋と箱
    const H=BONK[k][2]*s,S=[[L,[[W*0.8,FY-0.36],[W*0.93,FY-0.22],[W*0.93,FY-0.02],[W*0.86,FY+H*0.1]]],[L*0.9,[[W*0.82,FY-0.46],[W*0.99,FY-0.26],[W*0.99,FY+0.02],[W*0.9,FY+H*0.24]]],[L*0.28,[[W*0.86,FY-0.5],[W*1.04,FY-0.28],[W*1.04,FY+H*0.56],[W*0.94,FY+H*0.94]]],[L*0.14,[[W*0.86,FY-0.5],[W*1.04,FY-0.28],[W*1.04,FY+H*0.6],[W*0.94,FY+H]]],[-0.02,[[W*0.86,FY-0.5],[W*1.04,FY-0.28],[W*1.04,FY+H*0.6],[W*0.94,FY+H]]]];
    G.fa(S,C.c);t8Skin(G,S,[L*0.6,L*0.2],[[L*0.86,0.05,1,0.12,Math.round(L*6)],[L*0.86,0.05,2,0.85,Math.round(L*5)],[L*0.86,0.05,0,0.5,Math.round(L*4)]]);t8Grb(G,S,1,L*0.85,0.1,Math.round(L*3.4),3,C);
    const D=t9Deck(G,S,L*0.89,L*0.29),sl=Math.hypot(L*0.6,H*0.7);
    for(const u of[-W*0.3,W*0.2]){D.pan(u-0.12*q0,u+0.12*q0,0.02,sl*0.98,0.02,0,0.07,C.hi);D.pan(u-0.06*q0,u+0.06*q0,0.05,sl*0.95,0.02,0.07,0.075,C.dk);for(let q=0;q<6;q++)for(const e of[-1,1])D.bolt(u+e*0.09*q0,0.08+sl*0.88*q/5,0.07,0.018);}
    for(const e of[-1,1]){D.pan(e*W*0.72-W*0.14,e*W*0.72+W*0.14,0.04,sl*0.4,0.06,0,0.05,C.lo);D.bolts(e*W*0.72-W*0.11,sl*0.36,e*W*0.72+W*0.11,sl*0.36,0.05,4,0.017);D.bolts(e*W*0.72-W*0.11,0.09,e*W*0.72+W*0.11,0.09,0.05,4,0.017);G.lid(D,e*W*0.5,sl*0.72,0.3,0.22,C.hi,1);}
    t9Scat(G,D,W*0.84,0.08,sl*0.92,Math.round(W*sl*5),7,q0*0.9,[[-W*0.42,-W*0.18,0,9],[W*0.08,W*0.32,0,9],[W*0.4,W*0.9,0,sl*0.45],[-W*0.9,-W*0.4,0,sl*0.45],[W*0.5,W*0.8,sl*0.7,9],[-W*0.8,-W*0.5,sl*0.7,9]]);D.bolts(-W*0.82,sl*0.97,W*0.82,sl*0.97,0,G.nb(Math.round(W*9)),0.016);D.bolts(-W*0.82,0.03,W*0.82,0.03,0,Math.round(W*8),0.016);for(const [u,v] of[[-0.02,0.3],[0.02,0.62],[-0.06,0.84],[0.46,0.5],[-0.5,0.46],[-0.46,0.2],[0.4,0.22]])D.pan(u*W-0.05,u*W+0.05,v*sl-0.035,v*sl+0.035,0.015,0,0.03,C.hi);
    // 牽引索の留め具の塊（黒っぽい機械）と、かごの灯り、真ん中の覗き窓
    for(const e of[-1,1]){const u=e*W*0.62+(e>0?-0.1:0);D.pan(u-0.13,u+0.13,sl*0.06,sl*0.06+0.28,0.04,0,0.12,GY,null,0.85);for(const t of[0.04,0.2])D.poly(D.ci(u,sl*0.06+t+0.02,0.05,10),0.12,0.18,DK);D.tube([[u-0.06,sl*0.06+0.05,0.09],[u-0.06,sl*0.06+0.05,0.16],[u+0.06,sl*0.06+0.15,0.16],[u+0.06,sl*0.06+0.15,0.09]],0.02,7,DK);const c=L*0.34;t9Lamp(G,c+0.12,t9Top(S,c)+0.1,e*W*0.66,0.13*q0,C.c,1);G.hoop([L*0.16,FY+H,e*W*0.8],[L*0.02,FY+H,e*W*0.8],0.1,[0,1,0]);}
    {const c=L*0.3,y=t9Top(S,c);G.cam(c+0.06,y-0.02,0.06,0.26*q0,0.16*q0,0.3,C.hi,'#f0a0a0',2);}
    // 下の暗い奥の板：筋・箱・ボルト・灯り
    G.fa([[L*0.62,[[W*0.66,yb],[W*0.74,yb+0.12],[W*0.78,FY-0.4]]],[-0.02,[[W*0.7,yb],[W*0.78,yb+0.12],[W*0.8,FY-0.4]]]],C.dk);const F=G.fr(L*0.62),hh=FY-0.42-yb;for(let q=0;q<7;q++){const u=(q/6-0.5)*W*1.2;F.pan(u-0.03,u+0.03,yb+0.04,FY-0.44,0.01,-0.02,0.04,q%2?DK:C.lo);}if(hh>0.2)for(const u of[-W*0.3,W*0.12,W*0.4]){F.pan(u-0.11,u+0.11,yb+hh*0.3,yb+hh*0.3+0.16,0.03,0,0.12,C.lo,null,0.85);F.poly(F.ci(u,yb+hh*0.3+0.08,0.05,12),0.12,0.15,GY);}for(const e of[-1,1]){tow(L*1.0,FY-0.14,e*W*0.6);{const J=G.fr(L);J.bolts(e*W*0.06,FY-0.07,e*W*0.86,FY-0.07,0,Math.round(W*4),0.019);t9Scat(G,G.fc([L*0.14,FY+0.02,e*W*1.04],[-1,0,0],[0,1,0],[0,0,e]),0.2,0.05,H*0.5,4,9,q0);}
      // 履帯の付け根のとがった金具
      G.hu([[L*0.5,0.08,yb,FY-0.36],[L*0.72,0.08,yb+0.05,FY-0.38],[L*0.8,0.06,yb+0.2,FY-0.42]],0.05,0.04,C.hi,e*W*0.82);G.sd(e,W*0.9).bolts(L*0.58,yb+0.12,L*0.58,FY-0.46,0,3,0.02);}}
  else{ // 絵 1307：丸い大きな鋳物。なめらかな丸みに、楕円のふた・取っ手のくぼみ・横の灯り。下は前へ出た平らな厚い板
    const H=BONK[k][2]*s,w=c=>W*(1.02-0.34*Math.pow(clamp(c/L,0,1),2.4)),t=c=>H*(1-0.86*Math.pow(clamp(c/L,0,1),2.1)),pw=0.62,ring=c=>{const a=w(c),h=t(c),P=[[c,FY-0.12,a]];for(let q=0;q<=14;q++){const r=q/14*Math.PI,C1=Math.cos(r),S1=Math.sin(r);P.push([c,FY+0.12+(h-0.12)*Math.pow(Math.max(S1,0),pw),Math.sign(C1)*a*Math.pow(Math.abs(C1),pw)]);}P.push([c,FY-0.12,-a]);return P;},cs=[-0.02,L*0.12,L*0.28,L*0.42,L*0.55,L*0.67,L*0.77,L*0.86,L*0.93,L*0.98];skin(out,G.M,cs.map(ring),C.c);
    const hy=(c,z)=>{const a=w(c),h=t(c),q=Math.pow(Math.min(1,Math.abs(z)/a),1/pw);return FY+0.12+(h-0.12)*Math.pow(Math.sqrt(Math.max(0,1-q*q)),pw);},at=(c,z)=>{const d=0.02,y=hy(c,z),n=norm([-(hy(c+d,z)-hy(c-d,z)),2*d,-(hy(c,z+d)-hy(c,z-d))]);const U=norm([-n[2]*0,0,1].map((v,i)=>v-n[i]*n[2]));return G.fc([c,y,z],U,v3.cross(n,U),n);};
    G.seam([0.02,0.3,0.6,0.9].map(q=>[L*q,hy(L*q,W*0.1)+0.003,W*0.1]));G.seam(ring(L*0.3).slice(1,-1).map(p=>[p[0],p[1]+0.002,p[2]*1.002]),'#6a5a34');
    // 鋳物の肌：小さなこぶと板
    let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let q=0;q<Math.round(W*20*Math.max(1,s));q++){const c=L*(0.06+rn()*0.78),z=w(c)*(rn()*1.6-0.8),K=at(c,z),r=(0.018+rn()*0.024)*q0;if(rn()<0.6)K.poly(K.ci(0,0,r,8),-0.01,0.02,[C.hi,C.lo][rn()*2|0],null,0.8);else K.pan(-r*2,r*2,-r*1.2,r*1.2,0.008,-0.01,0.016,[C.hi,C.lo,C.dk][rn()*3|0]);}
    {const K=at(L*0.5,-W*0.28);const a=q0;K.pan(-0.18*a,0.18*a,-0.44*a,0.44*a,0.17*a,-0.04,0.09,C.hi,null,0.86);K.pan(-0.08*a,0.08*a,-0.28*a,0.28*a,0.07,0.09,0.1,C.lo);K.grip(0,-0.22*a,0,0.22*a,0.1,0.08,0.024,C.hi);}for(const [c,z] of[[0.42,0.5],[0.6,0.36]]){const K=at(L*c,W*z);const a=q0;K.ring(K.ci(0,0,0.18*a,20),K.ci(0,0,0.12*a,20),-0.04,0.08,C.hi);K.poly(K.ci(0,0,0.12*a,16),-0.02,0.05,C.lo,null,0.75);K.box(-0.1*a,0.1*a,-0.02,0.02,0.05,0.07,DK);for(let q=0;q<8;q++)K.bolt(Math.cos(q*0.785)*0.15*a,Math.sin(q*0.785)*0.15*a,0.08,0.014);}
    for(const e of[-1,1]){const c=L*0.22;{const K=at(c,e*W*0.7);K.frame(-0.17,0.17,-0.2,0.2,0.06,0.05,-0.03,0.08,C.hi);K.pan(-0.12,0.12,-0.15,0.15,0.03,-0.03,0.01,DK);K.bar([-0.08,-0.1,0.02],[0.09,0.1,0.02],0.025,GY);}
      // 灯り：横の腕の先、色ガラスの灯り
      const y=FY+0.3;G.tb([[L*0.46,y,e*W*0.84],[L*0.52,y+0.12,e*W*1.0],[L*0.6,y+0.2,e*W*1.0]],0.04,0.05,C.lo);t9Lamp(G,L*0.66,y+0.2,e*W*1.0,0.14*q0,C.hi,1);t9Hood(G,L*0.2,FY+H*0.8,e*W*0.72,0.24,0.2,0.26,C.hi,e>0?'#e0603a':'#3a70d0');
      // 縁の垂直の板（どろよけの根元）
      G.hu([[0,0.07,FY-0.4,FY+0.24],[L*0.5,0.07,FY-0.4,FY+0.2],[L*0.62,0.07,FY-0.34,FY+0.06]],0.04,0.04,C.lo,e*W*0.98);}
    // 下の前へ出た厚い板（上の縁で折れて、下へすぼむ）
    const S=[[L*1.02,[[W*0.5,yb+0.1],[W*0.62,FY-0.3],[W*0.7,FY+0.06],[W*0.66,FY+0.2]]],[L*0.8,[[W*0.56,yb],[W*0.74,FY-0.36],[W*0.8,FY+0.14],[W*0.74,FY+0.34]]],[-0.02,[[W*0.6,yb],[W*0.8,FY-0.4],[W*0.86,FY+0.1],[W*0.8,FY+0.2]]]];G.fa(S,C.c);{const D=G.fc([L*1.02,yb+0.14,0],[0,0,1],[0,1,0],[1,0,0]);t9Scat(G,D,W*0.52,0.05,FY-yb-0.15,Math.round(W*5),21,q0*0.8,[[-W*0.5,W*0.28,0.1,9],[-W*0.45,-W*0.27,0,9],[W*0.27,W*0.45,0,9]]);}t8Skin(G,S,[L*0.5],[[L*0.95,L*0.2,1,0.9,5]]);const F=G.fc([L*1.02,yb+0.1,0],[0,0,1],[0,1,0],[1,0,0]),hh=FY+0.06-yb-0.1;F.bolts(-W*0.6,hh-0.04,W*0.6,hh-0.04,0,Math.round(W*6),0.018);F.pan(-W*0.46,-W*0.14,hh*0.36,hh*0.86,0.04,0,0.05,C.hi);F.bolts(-W*0.42,hh*0.78,-W*0.18,hh*0.78,0.05,3,0.018);F.bolts(-W*0.42,hh*0.44,-W*0.18,hh*0.44,0.05,3,0.018);
    F.tube([[W*0.02,hh*0.5,0],[W*0.02,hh*0.5,0.1],[W*0.22,hh*0.54,0.1],[W*0.22,hh*0.54,0]],0.035,9,GY);F.ring(F.ci(W*0.12,hh*0.52,0.09,14),F.ci(W*0.12,hh*0.52,0.05,14),0.06,0.12,C.lo);F.bolts(-W*0.4,0.05,W*0.4,0.05,0,Math.round(W*5),0.02);for(const e of[-1,1])tow(L*1.04,yb+0.28,e*W*0.36);}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isT9(b.k))return _b.apply(this,arguments);const n0=base.length,r=t9Hull(base,x,z0,z1,cl),v=(CFG.endc||{}).B;if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return r;};}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf();if(b&&isT9(b.k)){try{bonParts(base,x,z0,z1,cl);}catch(e){console.error(e);}return;}return _n.apply(this,arguments);};}
// 12 舟の形の多面の車体（絵 1305）
const HSH0=()=>({o:0.5,f:2,r:0.8});
const hshRect=()=>{let a=1e9,b=-1,c=1e9,d=-1;for(let j=0;j<W;j++)for(let i=0;i<L;i++)if(LV[0]&&LV[0][j*L+i]===1){a=Math.min(a,i);b=Math.max(b,i);c=Math.min(c,j);d=Math.max(d,j);}return b<0?null:[a-L/2,b+1-L/2,c-W/2,d+1-W/2];};
const q8=(v,C)=>v>0.4&&v<0.6?C.lo:C.hi;
function hshBuild(out,Rc,h){const [x0,x1,z0,z1]=Rc,o=h.o,A=(z1-z0)/2,zc=(z0+z1)/2,G=T8K(0,zc,0,out,1,0,0,0),C=T8C(),{BK,DK,GY}=W4,T=FY+LH+0.04,B=FY-0.06,H=T-B,gn='#5c6a58';
  // 断面は下から：底のすぼみ・下の面（ほぼ垂直。作者の指示 2026-12-19「下の面の角度を垂直に近づける」）・いちばん張り出す帯・上の斜面
  const xt=x1+h.f,W0=A*0.82+o*0.45,ld=0.3,yT=0.425,sec=x=>{const t=clamp((xt-x)/(h.f-0.12),0,1),w=W0+(A+o-W0)*t;return[x,[[w-o*0.12-0.2,B+H*(0.05-0.05*t)],[w-o*0.12,B+H*0.1],[w,B+H*(0.41+0.09*t)],[w-o*0.05,B+H*(0.425+0.115*t)],[W0-0.03+(A+0.1-W0+0.03)*t,B+H*(yT+(1-yT)*t)]]];};
  const S=[[xt,[[W0-0.05,B+H*0.395],[W0-0.02,B+H*0.4],[W0,B+H*0.41],[W0-0.01,B+H*0.416],[W0-0.03,B+H*yT]]],sec(xt-ld),sec(x1+0.12),[x0-0.12,sec(x1+0.12)[1]],
    [x0-h.r*0.6,[[A+o*0.7-0.2,B+H*0.02],[A+o*0.72,B+H*0.1],[A+o*0.86,B+H*0.49],[A+o*0.82,B+H*0.53],[A*0.95,B+H*0.9]]],[x0-h.r,[[A*0.9,B+H*0.1],[A*0.96,B+H*0.16],[A+o*0.2,B+H*0.47],[A+o*0.17,B+H*0.51],[A*0.84,B+H*0.72]]]],len=x1-x0,N=Math.max(2,Math.round(len/1.5)),xs=[...Array(N+1)].map((_,q)=>x0+len*q/N);
  G.fa(S,C.c);t8Skin(G,S,[x1+h.f*0.45,...xs,x0-h.r*0.6],[[xt-ld,x0-h.r*0.5,1,0.94,Math.round(len*3)],[xt-ld,x0-h.r*0.5,1,0.06,Math.round(len*3)],[x1+h.f*0.5,x0,3,0.08,Math.round(len*3)],[x1,x0,3,0.93,Math.round(len*2.6)]]);t8Grb(G,S,3,x1+h.f*0.7,x1+0.2,5,5,C);
  for(const e of[-1,1]){const K=t8Face(G,S,e,x1,x0,3),hK=Math.hypot(H*0.46,o),J=t8Face(G,S,e,x1,x0,1),hJ=H*0.4;let n=0;
    // 大きな鋲：帯の上下と、板の継ぎ目の両わき
    for(const x of xs.slice(1,-1))for(const a of[-0.1,0.1]){const g=x1-x+a,w1=Math.min(2.4,len*0.3),w2=Math.min(1.35,len*0.17);if(!(g>len*0.12-0.1&&g<len*0.12+w1+0.1)&&g<len-w2-0.22)for(const v of[0.16,0.5,0.84])J.poly(J.ci(x1-x+a,hJ*v,0.032,8),0,0.028,q8(v,C),null,0.8);for(const v of[0.14,0.86])K.poly(K.ci(x1-x+a,hK*v,0.032,8),0,0.028,C.hi,null,0.8);}
    // 上の斜面：緑のふた付きの箱（上下2段の箱と垂れた線）・ふた・暗い小窓・白い印
    for(let u=0.95;u<len-0.3;u+=0.75,n++){if(n%4===3){G.lid(K,u,hK*0.5,0.42,hK*0.42,C.hi,1);continue;}K.pan(u-0.15,u+0.15,hK*0.26,hK*0.6,0.04,0,0.11,gn,null,0.9);K.pan(u-0.12,u+0.12,hK*0.58,hK*0.78,0.03,0,0.08,gn,null,0.9);K.box(u-0.08,u+0.08,hK*0.66,hK*0.69,0.08,0.095,DK);for(const a of[-0.1,0.1])K.bolt(u+a,hK*0.34,0.11,0.014);K.tube([[u,hK*0.27,0.06],[u+0.03,hK*0.17,0.05],[u-0.02,hK*0.1,0.01]],0.018,6,DK);}
    {const M=t8Face(G,S,e,(x1+x0)/2,x0,3),c=len/2,av=[];for(let u=0.95,q=0;u<len-0.3;u+=0.75,q++)av.push(q%4===3?[u-0.25-c,u+0.25-c,hK*0.26,hK*0.74]:[u-0.19-c,u+0.19-c,0,hK*0.82]);av.push([0.15-c,0.65-c,hK*0.36,hK*0.88]);for(const u of[len*0.36,len*0.74])av.push([u+0.16-c,u+0.46-c,hK*0.76,hK]);t9Scat(G,M,len*0.48,hK*0.08,hK*0.95,Math.round(len*6),15+e,0.7,av);}
    if(len>3){K.box(0.2,0.4,hK*0.6,hK*0.84,0,0.006,'#f0ece0');K.box(0.46,0.6,hK*0.7,hK*0.8,0,0.006,'#f0ece0');K.box(0.24,0.38,hK*0.4,hK*0.54,0,0.006,'#f0ece0');}
    for(const u of[len*0.36,len*0.74]){K.frame(u+0.2,u+0.42,hK*0.8,hK*0.96,0.03,0.03,0,0.05,C.hi);K.pan(u+0.23,u+0.39,hK*0.82,hK*0.94,0.02,0,0.01,BK);}
    // 下の面：斜めの羽板の長い通気口（下に受けの縁）と、後ろの大きな格子、角の丸いふた
    {const a=len*0.12,w=Math.min(2.4,len*0.3),v0=hJ*0.36,v1=hJ*0.86;J.pan(a,a+w,v0,v1,0.1,-0.01,0.012,BK);J.frame(a-0.04,a+w+0.04,v0-0.04,v1+0.04,0.12,0.05,-0.01,0.07,C.hi);const m=Math.round(w/0.09);for(let q=0;q<m;q++){const u=a+0.04+(w-0.2)*q/(m-1);J.bar([u,v0+0.02,0.05],[u+0.12,v1-0.02,0.03],0.02,q%3?'#a89a78':'#8a8068');}J.bar([a+0.03,(v0+v1)/2,0.07],[a+w-0.03,(v0+v1)/2,0.07],0.026,C.hi);J.pan(a+0.05,a+w-0.05,v0-0.12,v0-0.03,0.03,0,0.15,C.lo,null,0.9);for(let q=0;q<4;q++)J.bar([a+w*(0.14+q*0.24),v0-0.05,0.14],[a+w*(0.14+q*0.24),v0+0.12,0.06],0.024,C.hi);}
    {const w=Math.min(1.35,len*0.17),a=len-w-0.16,v0=hJ*0.06,v1=hJ*0.94;J.frame(a,a+w,v0,v1,0.05,0.06,-0.01,0.07,C.hi);J.pan(a+0.04,a+w-0.04,v0+0.04,v1-0.04,0.03,-0.01,0.008,BK);for(let q=1;q<5;q++)J.bar([a+w*q/5,v0+0.04,0.05],[a+w*q/5,v1-0.04,0.05],0.03,'#b0a488');for(let q=1;q<5;q++)J.bar([a+0.04,v0+(v1-v0)*q/5,0.035],[a+w-0.04,v0+(v1-v0)*q/5,0.035],0.024,'#9a8f74');for(const p of[a+0.03,a+w-0.03])for(const v of[v0+0.03,v1-0.03])J.bolt(p,v,0.07,0.018);}
    {const M=t8Face(G,S,e,(x1+x0)/2,x0,1),c=len/2,w1=Math.min(2.4,len*0.3),w2=Math.min(1.35,len*0.17),av=[[len*0.12-0.1-c,len*0.12+w1+0.1-c,hJ*0.1,hJ],[len-w2-0.24-c,len-c,0,hJ]];for(let u=len*0.48;u<len*0.8;u+=0.9)av.push([u-0.26-c,u+0.26-c,hJ*0.24,hJ*0.8]);t9Scat(G,M,len*0.48,hJ*0.1,hJ*0.95,Math.round(len*5),9+e,0.8,av);}
    for(let u=len*0.48,q=0;u<len*0.8;u+=0.9,q++){J.frame(u-0.2,u+0.2,hJ*0.3,hJ*0.74,0.07,0.04,0,0.035,C.lo);J.pan(u-0.16,u+0.16,hJ*0.34,hJ*0.7,0.05,0,0.05,C.hi,null,0.94);J.grip(u-0.07,hJ*0.42,u+0.07,hJ*0.42,0.05,0.05,0.014,C.lo);}
    G.tb(S.map(([x,Q])=>[x,Q[2][1],e*(Q[2][0]+0.004)]),0.026,0,C.hi,7);G.tb(S.slice(1).map(([x,Q])=>[x,Q[1][1],e*(Q[1][0]+0.002)]),0.022,0,C.lo,7);
    // 鼻先の横：覗き窓・ふた・丸い栓
    {const q=h.f-ld-0.14,M=t8Face(G,S,e,xt-ld-q/2,x1+0.14,1);t9Scat(G,M,q*0.45,hJ*0.26,hJ*0.92,Math.round(q*5),27+e,0.7,[[0,q*0.02+0.62,hJ*0.42,hJ*0.8],[-q*0.26-0.22,-q*0.26+0.22,hJ*0.36,hJ*0.78]]);}
    const V=t8Face(G,S,e,xt-ld,x1+0.14,1),q=h.f-ld-0.14;V.frame(q*0.52,q*0.52+0.56,hJ*0.5,hJ*0.5+0.17,0.04,0.035,-0.01,0.05,C.hi);V.pan(q*0.52+0.03,q*0.52+0.53,hJ*0.5+0.03,hJ*0.5+0.14,0.02,-0.01,0.012,BK);G.lid(V,q*0.24,hJ*0.56,0.34,0.3,C.hi,1);for(const u of[0.08,0.36,0.64,0.9]){V.ring(V.ci(q*u,hJ*0.16,0.06,14),V.ci(q*u,hJ*0.16,0.035,14),0,0.045,C.hi);V.poly(V.ci(q*u,hJ*0.16,0.037,12),0,0.015,C.dk);}
    const U=t8Face(G,S,e,x1+h.f*0.5,x1+0.14,3);G.lid(U,h.f*0.2,H*0.14,0.36,0.22,C.hi,1);}
  // 前の上の斜面：縦の継ぎ目・暗い窓の切れ込み・ふた・鋲
  {const tA=0.26,D=G.fc([xt-(h.f-0.12)*tA,B+H*(yT+(1-yT)*tA),0],[0,0,1],[-(h.f-0.12),H*(1-yT),0],[0.5,1,0]),v=Math.hypot(h.f-0.12,H*(1-yT))*(1-tA),m=Math.max(1,Math.round(A*1.2));for(let q=0;q<m;q++){const u=((q+0.5)/m-0.5)*A*1.5;D.frame(u-0.26,u+0.26,v*0.6,v*0.6+0.2,0.04,0.03,0,0.05,C.hi);D.pan(u-0.23,u+0.23,v*0.6+0.03,v*0.6+0.17,0.02,0,0.012,'#28384a',{em:1,glow:0.05});D.pan(u-0.3,u+0.3,v*0.6+0.18,v*0.6+0.26,0.03,0,0.12,C.hi);}
    for(const u of[-0.5,0,0.5])D.box(u*A-0.006,u*A+0.006,-v*0.33,v*0.97,0,0.004,'#4e4020');for(const t of[-0.28,0.14,0.52,0.94])D.bolts(-A*0.8,v*t,A*0.8,v*t,0,Math.round(A*6),0.024);for(const e of[-1,1]){G.lid(D,e*A*0.25,v*0.32,0.4,0.3,C.hi,1);G.lid(D,e*A*0.64,v*0.0,0.34,0.22,C.lo,1);}t9Scat(G,D,A*0.8,-v*0.2,v*0.5,Math.round(A*5),3,1);
    // 前の下の面：上の斜面と1本の稜線で合い、ほぼ垂直に下りる。ふたと鋲、下の縁に灯りと短い筒を並べる
    const lb=Math.hypot(ld,H*0.345),F=G.fc([xt,B+H*0.397,0],[0,0,1],[-ld,-H*0.345,0],[1,-0.3,0]);G.tb([[xt+0.004,B+H*0.412,-W0],[xt+0.004,B+H*0.412,W0]],0.024,0,C.hi,7);F.bolts(-W0*0.94,0.09,W0*0.94,0.09,0,Math.round(A*7),0.022);F.bolts(-W0*0.9,lb*0.95,W0*0.9,lb*0.95,0,Math.round(A*6),0.018);for(const u of[-0.5,0,0.5])F.box(u*A-0.006,u*A+0.006,0.03,lb,0,0.004,'#4e4020');
    for(const e of[-1,1]){G.lid(F,e*A*0.25,lb*0.4,0.42,0.32,C.hi,1);F.frame(e*A*0.7-0.2,e*A*0.7+0.2,lb*0.24,lb*0.56,0.05,0.04,0,0.04,C.lo);F.pan(e*A*0.7-0.14,e*A*0.7+0.14,lb*0.3,lb*0.5,0.03,0,0.02,C.hi);
      for(const [u,k] of[[0.2,0],[0.36,1],[0.56,1],[0.78,0]]){const z=e*A*u,y=B+H*0.1,x=xt-ld+0.06;G.hu([[x-0.12,0.1,y-0.1,y+0.1],[x+0.06,0.1,y-0.1,y+0.1],[x+0.1,0.08,y-0.08,y+0.08]],0.04,0.04,k?C.hi:C.lo,z);if(k)t9Lamp(G,x+0.2,y,z,0.085,C.lo,0);else{G.la([[x+0.08,0.06],[x+0.2,0.066],[x+0.22,0.08],[x+0.28,0.08]],y,z,GY,12);G.la([[x+0.275,0.05],[x+0.29,0.05]],y,z,BK,10);}}}
    const y0=B+H*0.18,hh=H*0.36,R=G.bk(x0-h.r);R.frame(-A*0.5,A*0.5,y0+0.05,y0+hh*0.85,0.06,0.05,0,0.05,C.hi);R.pan(-A*0.5+0.04,A*0.5-0.04,y0+0.09,y0+hh*0.85-0.04,0.04,-0.01,0.01,BK);R.mesh(-A*0.5+0.05,A*0.5-0.05,y0+0.1,y0+hh*0.85-0.05,0.02,0.15,0.016,'#9a9484');for(const e of[-1,1])G.lid(R,e*A*0.68,y0+hh*0.5,0.3,0.4,C.hi,1);}
  // 上の縁：取っ手と小さな突起
  {let n=Math.round(len/1.6);const D=G.tp(T);for(let q=0;q<n;q++){const u=x0+(q+0.5)*len/n;G.lid(D,u,zc*0+(q%2?0.3:-0.3)*A,0.5,0.4,C.hi,1);}}for(const e of[-1,1])for(let q=0;q<N;q++){const x=xs[q]+0.4;G.hoop([x,T,e*(A-0.08)],[x+0.3,T,e*(A-0.08)],0.09,[0,1,0]);}}
{const _h=horoParts;horoParts=function(k,out){_h(k,out);if((k|0)===0&&CFG.hsh)try{const R=hshRect();if(R){const n0=out.length;hshBuild(out,R,Object.assign(HSH0(),CFG.hsh));const v=(CFG.endc||{}).B;if(v)paintApply(out.slice(n0),v);}}catch(e){console.error(e);}};}
{let th='';const thumb=()=>{if(th)return th;const a=FY;try{const P=[];hshBuild(P,[-3,3,-1.5,1.5],HSH0());return th=thumbFromParts(P,0,FY+1.2,0);}catch(e){console.error(e);return'';}};
 const _w=EXTTABS['ボンネット'];EXTTABS['ボンネット']=function(){let h=_w.apply(this,arguments);const H=CFG.hsh&&Object.assign(HSH0(),CFG.hsh),on=!!H,D=HSH0(),row=(k,n)=>SEP(n)+`<button class="it" style="min-width:58px;pointer-events:none"><b style="font-size:15px">${H[k].toFixed(1)}m</b></button>`+[-0.5,-0.1,0.1,0.5].map(d=>`<button class="it" data-hs="${k},${d}">${d<0?'－':'＋'}<small>${Math.abs(d)}m</small></button>`).join('')+`<button class="it" data-hs="${k},r">↺<small>最初に ${D[k]}m</small></button>`;
  h+=SEP('車体を包む殻')+`<button class="it" data-keep data-hs="off"${on?'':' style="outline:2px solid var(--ac)"'}>なし</button><button class="it" data-keep data-hs="on"${on&&!hshRV()?' style="outline:2px solid var(--ac)"':''}><img src="${thumb()}">舟形の車体<small>1階を包む</small></button>`+rvSkBtn(on&&H.t==='rv')+tkSkBtn(on&&H.t==='tk')+slimBtn(on&&H.t==='slim');if(on&&!hshRV())h+=row('o','殻の横の張り出し')+row('f','殻の前の伸び')+row('r','殻の後ろの伸び');return h;};
 const _bp=buildPalette;buildPalette=function(){_bp.apply(this,arguments);document.querySelectorAll('[data-hs]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const v=b.dataset.hs;if((v==='on'||v==='rv'||v==='tk'||v==='slim')&&!hshRect()){toast('1階に部屋がありません。先に部屋を作ってください');return;}pushHist();if(v==='off')delete CFG.hsh;else if(v==='on'){CFG.hsh=Object.assign(HSH0(),CFG.hsh||{});delete CFG.hsh.t;}else if(v==='rv'||v==='tk'||v==='slim')CFG.hsh=Object.assign(HSH0(),CFG.hsh||{},{t:v});else{const [k,d]=v.split(',');const H=Object.assign(HSH0(),CFG.hsh||{});H[k]=d==='r'?HSH0()[k]:clamp(Math.round((H[k]+(+d))*10)/10,k==='o'?0.2:k==='f'?1.4:0.4,k==='o'?1.5:4);CFG.hsh=H;}changed(true);buildPalette();toast(v==='off'?'車体を包む殻を外しました':v==='on'?'1階の部屋を舟の形の殻で包みました（見た目だけ。窓や扉は殻に隠れます）':v==='slim'?'車台だけ細くしました（殻は付きません。横のタイヤを車体の下へ入れられます）':v==='tk'?'前を運転台、後ろを居住の箱の見た目にしました（見た目だけ）':v==='rv'?'車体の下を箱形RVの裾で包みました（横のタイヤの所は丸く抜けます。見た目だけ）':'殻の形を変えました');});};}
/* ---- 13 三角の履帯（タイヤの代わりに1つずつ付ける。大型タイヤの種類 tritrk。絵 1299・1305）---- */
Object.assign(TIRET,{tritrk:{n:'三角の履帯',sm:'タイヤの代わり',rim:'#b89a5a'}});
const TRIF=4,TRIM={};
const triLoop=R=>bipLoop([[0,R*0.5,R*0.34],[-R*1.0,-R*0.6,R*0.3],[R*1.0,-R*0.6,R*0.3]]);
// 履板の輪（f＝コマ）。x＝前、y＝上、外が +z
function triBelt(P,R,w,f){const G=T8K(0,0,0,P,1,0,0,0),LP=triLoop(R),N=Math.round(LP.tot/(R*0.2)),p=LP.tot/N,h=w*0.46,th=R*0.05;
  for(let q=0;q<N;q++){const [x,y,a]=LP.at((q-f/TRIF)*p),c=Math.cos(a),s=Math.sin(a),B=(t0,t1,n0,n1,z0,z1,col)=>{const V=[];for(const n of[n0,n1])for(const [t,z] of[[t0,z0],[t1,z0],[t1,z1],[t0,z1]])V.push([x+t*c+n*s,y+t*s-n*c,z]);const m=[0,1,2].map(i=>(V[0][i]+V[6][i])/2);P.push(partOf([[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].map(F=>polyFace(F.map(i=>V[i]),col,m))));};
    B(-p*0.44,p*0.44,0,th,-h,h,'#34343a');B(-p*0.16,p*0.2,th,th*1.9,-h*0.94,h*0.94,'#4a4a50');for(const e of[-1,1]){B(-p*0.3,p*0.34,th,th*1.5,e*h*0.5-h*0.16,e*h*0.5+h*0.16,'#5c5c64');B(-p*0.36,p*0.36,-th*0.2,th*1.3,e*h-h*0.07,e*h+h*0.07,'#26262a');}B(p*0.38,p*0.58,th*0.1,th*0.8,-h*0.8,h*0.8,'#7a4a38');}}
// 車輪（原点、外が +z）：厚い縁・くぼんだ皿・輻・軸
function triWheel(P,r,w,col,n){const G=T8K(0,0,0,P,1,0,0,0),hi=shadeHex(col,1.12);for(const e of[-1,1]){G.cy([0,0,e*w*0.2],[0,0,e*w*0.46],r,'#4a4644',22);G.cy([0,0,e*w*0.462],[0,0,e*w*0.47],r*0.86,col,22);G.cy([0,0,e*w*0.47],[0,0,e*w*0.474],r*0.7,'#38342c',20);const K=G.sd(e,w*0.474);for(let q=0;q<n;q++){const a=q/n*6.283;K.bar([0,0,0.01],[Math.cos(a)*r*0.78,Math.sin(a)*r*0.78,0.01],r*0.16,hi);K.bolt(Math.cos(a)*r*0.79,Math.sin(a)*r*0.79,0.012,r*0.045);}K.poly(K.ci(0,0,r*0.34,14),0,r*0.16,col,null,0.8);K.poly(K.ci(0,0,r*0.15,10),r*0.16,r*0.26,'#8a9096');}}
function triBody(P,R,w){const G=T8K(0,0,0,P,1,0,0,0),C=T8C(),{DK,GY,BK,RD}=W4,k=R/1.3,h=w*0.5;
  // 内側の骨組み：真ん中の軸から3つの車輪へ伸びる太い腕と緩衝器
  for(const e of[-1,1]){const z=e*w*0.5;for(const s of[-1,1]){G.tb([[0,R*0.42,z],[s*R*0.5,-R*0.1,z],[s*R*1.0,-R*0.6,z]],R*0.085,R*0.2,e>0?C.hi:C.lo,10);G.tb([[s*R*0.12,R*0.2,z*1.06],[s*R*0.62,-R*0.5,z*1.06]],R*0.045,0,GY,9);G.tb([[s*R*0.12,R*0.2,z*1.06],[s*R*0.36,-R*0.13,z*1.06]],R*0.07,0,C.lo,10);G.cy([s*R*1.0,-R*0.6,z*0.9],[s*R*1.0,-R*0.6,z*1.14],R*0.12,C.hi,14);G.cy([s*R*1.0,-R*0.6,z*1.14],[s*R*1.0,-R*0.6,z*1.2],R*0.06,GY,10);
      // 小さい転輪
      G.cy([s*R*0.5,-R*0.72,z*0.35],[s*R*0.5,-R*0.72,z*0.98],R*0.19,'#4a4644',18);G.cy([s*R*0.5,-R*0.72,z*0.98],[s*R*0.5,-R*0.72,z*1.04],R*0.14,C.hi,16);G.cy([s*R*0.5,-R*0.72,z*1.04],[s*R*0.5,-R*0.72,z*1.14],R*0.06,GY,10);G.tb([[s*R*0.5,-R*0.72,z*1.02],[0,-R*0.24,z*1.02]],R*0.06,0,C.c,9);}
    // 真ん中の菱形の受け
    const K=G.sd(e,w*0.5);K.poly([[-R*0.34,-R*0.1],[-R*0.1,R*0.16],[R*0.1,R*0.16],[R*0.34,-R*0.1],[R*0.16,-R*0.34],[-R*0.16,-R*0.34]],0,R*0.12,C.c,null,0.85);for(const u of[-0.2,0,0.2]){K.poly(K.ci(u*R,-R*0.1,R*0.065,12),R*0.12,R*0.17,C.hi);K.bolt(u*R,-R*0.1,R*0.17,R*0.03);}}
  G.cy([0,0,-w*0.62],[0,0,w*0.6],R*0.13,DK,14);
  // 上をすっぽり覆う厚い殻（前後は斜めに落ちる）
  const S=[[R*0.98,[[h*0.7,-R*0.02],[h*0.98,R*0.06],[h*0.98,R*0.2],[h*0.8,R*0.3]]],[R*0.62,[[h*0.8,R*0.04],[h*1.16,R*0.12],[h*1.12,R*0.66],[h*0.84,R*0.8]]],[R*0.3,[[h*0.8,R*0.14],[h*1.2,R*0.2],[h*1.14,R*0.84],[h*0.86,R*0.99]]],[-R*0.4,[[h*0.8,R*0.14],[h*1.2,R*0.2],[h*1.14,R*0.84],[h*0.86,R*0.99]]],[-R*0.72,[[h*0.8,R*0.04],[h*1.14,R*0.12],[h*1.1,R*0.6],[h*0.82,R*0.74]]],[-R*0.94,[[h*0.7,R*0.0],[h*0.96,R*0.08],[h*0.96,R*0.24],[h*0.8,R*0.34]]]];
  G.fa(S,C.c);t8Skin(G,S,[R*0.46,-R*0.05,-R*0.56],[[R*0.6,-R*0.66,1,0.1,7],[R*0.6,-R*0.66,1,0.92,7]]);t8Grb(G,S,1,R*0.6,-R*0.66,6,7,C);t8Grb(G,S,2,R*0.5,-R*0.6,4,9,C);
  for(const e of[-1,1]){const K=t8Face(G,S,e,R*0.24,-R*0.36,1);K.pan(R*0.04,R*0.26,R*0.12,R*0.46,R*0.05,0,R*0.05,C.hi,null,0.93);K.bolts(R*0.08,R*0.42,R*0.22,R*0.42,R*0.05,3,0.016*k);K.frame(R*0.34,R*0.56,R*0.16,R*0.42,R*0.04,R*0.03,0,R*0.04,C.hi);for(let q=0;q<4;q++)K.box(R*0.37,R*0.53,R*(0.2+q*0.055),R*(0.225+q*0.055),0.004,R*0.02,DK);
    // 前の突き出た灯りと牽引の輪
    t9Lamp(G,R*0.98,R*0.2,e*h*0.55,R*0.085,C.lo,0);}
  G.cam(R*0.9,R*0.56,0,w*0.3,R*0.2,R*0.4,C.hi,'#3a78c8');G.hoop([R*0.1,R*0.99,-h*0.3],[R*0.1,R*0.99,h*0.3],R*0.09,[0,1,0],0.022*k);G.hoop([-R*0.5,R*0.93,-h*0.3],[-R*0.5,R*0.93,h*0.3],R*0.09,[0,1,0],0.022*k);}
function triMesh(R,w){const key=R.toFixed(2)+':'+w.toFixed(2)+':'+CAB;if(TRIM[key])return TRIM[key];const mk=fn=>{const P=[];fn(P);return fillMesh(mkMesh(),P,{});};return TRIM[key]={body:mk(P=>triBody(P,R,w)),belt:[...Array(TRIF)].map((_,f)=>mk(P=>triBelt(P,R,w,f))),wh:mk(P=>triWheel(P,R*0.3,w,shadeHex(CAB,1.02),6)),big:mk(P=>triWheel(P,R*0.36,w*0.9,shadeHex(CAB,1.06),8))};}
function triDraw(VM,base,po,sp,R,w,gt){const M=triMesh(R,w),LP=triLoop(R),N=Math.round(LP.tot/(R*0.2)),p=LP.tot/N,f=Math.floor((((sp%p)+p)%p)/p*TRIF)%TRIF,D=(m,X)=>{drawMesh(m,X,po);if(CBREC&&CBREC.length)CBREC[CBREC.length-1].gt=gt;};
  D(M.body,base);D(M.belt[f],base);for(const x of[-R,R])D(M.wh,M4.mul(base,M4.mul(M4.tr(x,-R*0.6,0),M4.rz(-sp/(R*0.3)))));D(M.big,M4.mul(base,M4.mul(M4.tr(0,-R*0.54,0),M4.rz(-sp/(R*0.36)))));}
{const _p=tireParts;tireParts=function(t,R,w){if(t!=='tritrk')return _p.apply(this,arguments);const P=[];triBody(P,R,w);triBelt(P,R,w,0);for(const [x,y,r,k] of[[-R,-R*0.6,R*0.3,1],[R,-R*0.6,R*0.3,1],[0,-R*0.54,R*0.36,0.9]]){const Q=[];triWheel(Q,r,w*k,shadeHex(CAB,1.04),k<1?8:6);for(const q of Q){for(const g of q.faces){g.v=g.v.map(v=>[v[0]+x,v[1]+y,v[2]]);if(g.fc)g.fc=[g.fc[0]+x,g.fc[1]+y,g.fc[2]];}P.push(partOf(q.faces));}}return P;};}
{const _m=tireMesh;tireMesh=function(t,R,w){if(t!=='tritrk')return _m.apply(this,arguments);return{wheel:triMesh(R,w).body,fender:null,tri:1};};}
{const _i=tireIcon;tireIcon=function(k){if(k!=='tritrk')return _i.apply(this,arguments);return '<svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 3 L28 22 a4 4 0 0 1-3 6 H5 a4 4 0 0 1-3-6 Z" fill="none" stroke="#2b2a28" stroke-width="3.4" stroke-dasharray="2.6 0.9"/><path d="M8 13 L11 4 h8 l3 9 z" fill="#b89a5a" stroke="#222" stroke-width=".7"/><circle cx="7" cy="23.4" r="3" fill="#c8aa6a"/><circle cx="23" cy="23.4" r="3" fill="#c8aa6a"/><circle cx="15" cy="23" r="3.4" fill="#c8aa6a"/></svg>';};}
{const _k=mobKind;mobKind=function(){const k=_k();return k==='tire'&&tireCfg().t==='tritrk'?'track':(k==='biped'&&bipT().quad)?'leg':k;};}
/* ---- 14 円盤の関節の脚（絵 1301）・15 厚い殻の脚（絵 1302）：二足と同じ前後に曲がる脚を4本から ---- */
Object.assign(LEGT,{
  qd_disc:{n:'円盤の関節',sm:'平たい足の4脚',ang:[-64,-48,22],len:[1.75,1.75,.45],w:[1.5,1.15,1.0],col:'#b8935a',foot:'pad',bip:'c',quad:1,fh:.55},
  qd_shell:{n:'厚い殻の脚',sm:'爪の塊の足',ang:[-50,-72,32],len:[1.9,1.95,.5],w:[1.5,1.05,.95],col:'#c8ac7c',foot:'claw',bip:'h',quad:1,fh:.6}});
BIPSP.c=0.05;BIPSP.h=0.12;
{const _lc=legCfg;legCfg=function(){const r=_lc(),g=CFG.legs||{},T=LEGT[r.t];if(T&&T.quad)Object.defineProperty(r,'n',{value:[4,6,8].includes(g.n)?g.n:4,enumerable:false,writable:true,configurable:true});return r;};}
// 節の中の向き：x＝節の先、y＝前、z＝外
const qdG=P=>T8K(0,0,0,P,1,0,0,0);
function qdThigh(P,b,l,w,col,lv){const G=qdG(P),hi=shadeHex(col,1.12),lo=shadeHex(col,0.84),{DK,GY,BK,RD,AM}=W4,C={c:col,hi,lo,dk:shadeHex(col,0.62)};
  if(b==='c'){ // 上の大きな箱の殻：窓の枠・丸いふた・橙の管・格子
    G.hu([[-w*0.36,w*0.44,-w*0.5,w*0.44],[-w*0.2,w*0.54,-w*0.6,w*0.56],[l*0.55,w*0.54,-w*0.56,w*0.6],[l*0.78,w*0.42,-w*0.42,w*0.5]],w*0.16,w*0.16,col);for(const x of[w*0.1,l*0.42])G.hu([[x-0.008,w*0.545,-w*0.595,w*0.59],[x+0.008,w*0.545,-w*0.595,w*0.59]],w*0.16,w*0.16,'#4e4020');
    for(const e of[-1,1]){const K=G.sd(e,w*0.54);K.pan(-w*0.12,l*0.2,-w*0.3,w*0.28,w*0.08,0,w*0.07,hi,null,0.9);K.bolts(-w*0.06,w*0.22,l*0.16,w*0.22,w*0.07,3,w*0.018);for(const v of[-0.18,0.12]){K.frame(l*0.28,l*0.46,w*v-w*0.1,w*v+w*0.12,w*0.03,w*0.03,0,w*0.05,hi);K.pan(l*0.3,l*0.44,w*v-w*0.07,w*v+w*0.09,w*0.02,0,w*0.012,DK);}K.bolts(l*0.52,-w*0.36,l*0.52,w*0.4,0,4,w*0.02);G.tb([[-w*0.1,-w*0.56,e*w*0.34],[l*0.3,-w*0.7,e*w*0.34],[l*0.7,-w*0.5,e*w*0.34]],w*0.045,w*0.15,'#c87a30',8);}
    const F=G.tp(w*0.585);F.pan(0,l*0.36,-w*0.3,w*0.3,w*0.06,-0.01,w*0.05,hi,null,0.94);F.bolts(w*0.05,-w*0.24,l*0.34,-w*0.24,w*0.05,4,w*0.018);F.bolts(w*0.05,w*0.24,l*0.34,w*0.24,w*0.05,4,w*0.018);F.grip(l*0.44,-w*0.2,l*0.44,w*0.2,0,w*0.1,w*0.025,hi);}
  else{ // 丸みのある大きな卵形の殻が前へかぶさる。白と赤の印、上に小さな筒2本
    G.hu([[-w*0.46,w*0.34,-w*0.36,w*0.44],[-w*0.28,w*0.56,-w*0.5,w*0.72],[l*0.3,w*0.62,-w*0.5,w*0.86],[l*0.72,w*0.54,-w*0.36,w*0.82],[l*0.98,w*0.34,-w*0.14,w*0.62]],w*0.3,w*0.24,col);for(const x of[w*0.06,l*0.5])G.hu([[x-0.008,w*0.625,-w*0.505,w*0.865],[x+0.008,w*0.625,-w*0.505,w*0.865]].map(([a,b,c,d])=>x>l*0.3?[a,w*0.592,-w*0.44,w*0.848]:[a,w*0.602,-w*0.5,w*0.808]),w*0.29,w*0.23,'#5a4a2c');
    for(const e of[-1,1]){const K=G.sd(e,w*0.6);K.pan(-w*0.1,l*0.26,-w*0.1,w*0.36,w*0.1,-w*0.03,w*0.05,hi,null,0.88);K.bolts(-w*0.02,w*0.28,l*0.2,w*0.28,w*0.05,3,w*0.022);K.bar([l*0.34,w*0.34,0.012],[l*0.44,-w*0.1,0.012],w*0.035,'#c03a28');K.pan(l*0.52,l*0.64,w*0.3,w*0.46,w*0.02,-w*0.08,w*0.0,'#ece8dc');K.poly(K.ci(l*0.42,-w*0.24,w*0.07,12),-w*0.06,w*0.04,lo);G.cy([-w*0.2,w*0.72,e*w*0.14],[w*0.12,w*0.96,e*w*0.14],w*0.085,GY,12);G.cy([-w*0.22,w*0.705,e*w*0.14],[-w*0.14,w*0.765,e*w*0.14],w*0.1,DK,12);}
    {const F=G.tp(w*0.8);F.pan(l*0.06,l*0.3,-w*0.26,w*0.26,w*0.08,-w*0.03,w*0.09,hi,null,0.9);for(const v of[-0.2,0.2])F.bolts(l*0.1,v*w,l*0.26,v*w,w*0.09,3,w*0.026);F.frame(l*0.4,l*0.6,-w*0.2,w*0.2,w*0.04,w*0.05,-w*0.02,w*0.08,lo);F.pan(l*0.43,l*0.57,-w*0.16,w*0.16,w*0.02,-w*0.02,w*0.05,DK);F.bar([l*0.7,-w*0.2,0.03],[l*0.7,w*0.2,0.03],w*0.04,'#c03a28');for(const v of[-0.3,0.3])F.grip(l*0.36,v*w,l*0.56,v*w,0,w*0.1,w*0.022,lo);}
    for(const e of[-1,1]){const K=G.sd(e,w*0.56);K.bolts(-w*0.2,-w*0.24,l*0.6,-w*0.24,w*0.04,6,w*0.024);K.frame(l*0.3,l*0.5,w*0.02,w*0.26,w*0.03,w*0.04,0,w*0.08,hi);for(let q=0;q<3;q++)K.box(l*0.32,l*0.48,w*(0.06+q*0.06),w*(0.09+q*0.06),0,w*0.05,DK);}
    G.hu([[l*0.1,w*0.26,-w*0.8,-w*0.4],[l*0.9,w*0.22,-w*0.6,-w*0.2]],w*0.06,w*0.06,'#50565e');for(const e of[-1,1]){G.cy([l*0.3,-w*0.66,e*w*0.2],[l*0.3,-w*0.66,e*w*0.36],w*0.12,GY,14);G.tb([[0,-w*0.5,e*w*0.3],[l*0.4,-w*0.86,e*w*0.3],[l*0.85,-w*0.44,e*w*0.26]],w*0.035,w*0.2,e>0?'#4a7ab0':DK,7);}}}
// 付け根：太ももと同じ色の殻で包む（円盤の脚＝角の丸い箱と丸いふた、厚い殻の脚＝灰色の機械に殻の肩当て）
function qdHip(P,b,w,col,lv){const G=qdG(P),hi=shadeHex(col,1.12),lo=shadeHex(col,0.82),dk=shadeHex(col,0.6),{DK,GY,RD}=W4;
  if(b==='c'){G.cy([0,0,-w*0.66],[0,0,w*0.6],w*0.5,lo,22);G.hu([[-w*0.56,w*0.62,-w*0.5,w*0.5],[-w*0.4,w*0.7,-w*0.6,w*0.6],[w*0.3,w*0.7,-w*0.6,w*0.6],[w*0.46,w*0.62,-w*0.5,w*0.5]],w*0.2,w*0.18,col);const K=G.sd(1,w*0.7);K.pan(-w*0.4,w*0.3,-w*0.46,w*0.46,w*0.12,0,w*0.07,hi,null,0.92);K.poly(K.ci(-w*0.05,0,w*0.27,20),w*0.07,w*0.13,col,null,0.9);K.ring(K.ci(-w*0.05,0,w*0.2,18),K.ci(-w*0.05,0,w*0.15,18),w*0.13,w*0.17,hi);K.poly(K.ci(-w*0.05,0,w*0.07,10),w*0.13,w*0.19,DK);for(const [x,y] of[[-0.34,-0.38],[0.24,-0.38],[-0.34,0.38],[0.24,0.38],[-0.34,0],[0.24,0]])K.bolt(x*w,y*w,w*0.07,w*0.035);}
  else{G.cy([0,0,-w*0.66],[0,0,w*0.66],w*0.42,'#50565e',20);for(const q of[-0.3,0,0.3])G.cy([0,0,w*(q-0.05)],[0,0,w*(q+0.05)],w*0.47,'#3c4148',20);G.cy([0,0,w*0.6],[0,0,w*0.72],w*0.36,GY,18);G.cy([0,0,w*0.72],[0,0,w*0.8],w*0.18,'#a04a30',12);const K=G.sd(1,w*0.72);for(let q=0;q<8;q++)K.bolt(Math.cos(q*0.785)*w*0.28,Math.sin(q*0.785)*w*0.28,0,w*0.035);G.tb([[-w*0.3,-w*0.3,w*0.5],[-w*0.6,-w*0.1,w*0.5],[-w*0.4,w*0.4,w*0.5]],w*0.05,w*0.15,'#4a7ab0',8);}}
function qdAnkle(P,b,w,col,lv){const G=qdG(P),c=b==='c'?shadeHex(col,0.9):'#50565e',c2=b==='c'?shadeHex(col,1.08):'#757d87',{DK,GY}=W4;G.cy([0,0,-w*0.52],[0,0,w*0.52],w*0.36,c,18);for(const e of[-1,1]){G.cy([0,0,e*w*0.5],[0,0,e*w*0.6],w*0.3,c2,16);G.cy([0,0,e*w*0.6],[0,0,e*w*0.68],w*0.13,b==='c'?DK:'#a04a30',10);const K=G.sd(e,w*0.6);for(let q=0;q<6;q++)K.bolt(Math.cos(q*1.047)*w*0.22,Math.sin(q*1.047)*w*0.22,0,w*0.035);G.cy([0,0,e*w*0.2],[0,0,e*w*0.28],w*0.4,c2,18);}}
function qdKnee(P,b,w,col,lv){const G=qdG(P),hi=shadeHex(col,1.1),lo=shadeHex(col,0.8),dk=shadeHex(col,0.6),{DK,GY}=W4;
  if(b==='c'){ // 大きな円盤：段の付いた縁・放射の溝・真ん中の軸
    const r=w*1.08,t=w*0.42;for(const [a,k] of[[0.62,1],[0.8,0.955],[0.95,0.87]])G.cy([0,0,-t*a],[0,0,t*a],r*k,a<0.7?lo:col,30);for(const e of[-1,1]){const K=G.sd(e,t*0.95);for(let q=0;q<16;q++){const a=(q+0.5)/16*6.283,c=Math.cos(a),s=Math.sin(a);K.bar([c*r*0.6,s*r*0.6,0.004],[c*r*0.82,s*r*0.82,0.004],r*0.05,dk);if(q%2)K.bolt(c*r*0.71,s*r*0.71+r*0.0,0.01,r*0.03);}K.ring(K.ci(0,0,r*0.54,26),K.ci(0,0,r*0.46,26),0,t*0.16,hi);K.poly(K.ci(0,0,r*0.46,24),0,t*0.1,col);for(let q=0;q<8;q++)K.bolt(Math.cos(q*0.785)*r*0.36,Math.sin(q*0.785)*r*0.36,t*0.1,r*0.035);K.poly(K.ci(0,0,r*0.2,16),t*0.1,t*0.24,lo,null,0.85);K.poly(K.ci(0,0,r*0.09,10),t*0.24,t*0.3,'#8a7a5a');}
    for(let q=0;q<20;q++){const a=q/20*6.283,c=Math.cos(a),s=Math.sin(a);G.cy([c*r*0.93,s*r*0.93,-t*0.7],[c*r*0.93,s*r*0.93,t*0.7],r*0.05,q%2?lo:hi,6);}}
  else{G.cy([0,0,-w*0.5],[0,0,w*0.5],w*0.44,'#50565e',20);for(const e of[-1,1]){G.cy([0,0,e*w*0.5],[0,0,e*w*0.6],w*0.36,GY,18);G.cy([0,0,e*w*0.6],[0,0,e*w*0.68],w*0.16,'#a04a30',12);const K=G.sd(e,w*0.6);for(let q=0;q<8;q++)K.bolt(Math.cos(q*0.785)*w*0.28,Math.sin(q*0.785)*w*0.28,0,w*0.035);}}}
function qdShin(P,b,l,w,col,lv){const G=qdG(P),hi=shadeHex(col,1.12),lo=shadeHex(col,0.82),{DK,GY}=W4,m1='#5c636b',m2='#42474e';
  if(b==='c'){G.hu([[l*0.1,w*0.42,-w*0.4,w*0.4],[l*0.6,w*0.44,-w*0.42,w*0.42],[l*1.0,w*0.36,-w*0.34,w*0.34]],w*0.14,w*0.14,lo);G.hu([[l*0.62,w*0.54,-w*0.52,w*0.52],[l*0.82,w*0.54,-w*0.52,w*0.52]],w*0.14,w*0.14,hi);for(const e of[-1,1])G.sd(e,w*0.54).bolts(l*0.72,-w*0.34,l*0.72,w*0.34,0,4,w*0.03);
    // 後ろのむき出しの機械と、垂れた帯のはしご
    for(const e of[-1,1]){G.cy([l*0.0,-w*0.8,e*w*0.22],[l*0.75,-w*0.6,e*w*0.22],w*0.1,m1,12);G.cy([l*0.1,-w*0.78,e*w*0.22],[l*0.45,-w*0.69,e*w*0.22],w*0.14,'#c87a30',12);G.tb([[-l*0.4,-w*1.14,e*w*0.34],[l*0.5,-w*1.02,e*w*0.34]],w*0.05,0,m2,7);}for(let q=0;q<7;q++){const x=-l*0.4+q*l*0.14,y=-w*(1.14-0.018*q);G.hu([[x,w*0.36,y-w*0.05,y+w*0.05],[x+l*0.06,w*0.36,y-w*0.05,y+w*0.05]],w*0.02,w*0.02,q%2?m1:m2);}}
  else{ // 前へ垂れる長い殻と、奥の灰色の機械・赤い連結の棒・青い管
    G.hu([[-w*0.3,w*0.5,w*0.3,w*0.8],[l*0.05,w*0.64,w*0.24,w*1.0],[l*0.42,w*0.56,w*0.3,w*0.96],[l*0.66,w*0.42,w*0.36,w*0.82]],w*0.2,w*0.14,hi);const F=G.tp(w*0.97);F.frame(l*0.3,l*0.46,-w*0.2,w*0.2,w*0.04,w*0.04,-0.02,w*0.03,'#b84030');F.pan(-w*0.02,l*0.14,-w*0.16,w*0.16,w*0.04,0,w*0.05,col);F.bolts(l*0.22,-w*0.34,l*0.22,w*0.34,0,5,w*0.026);for(const v of[-0.34,0.34])F.bolts(l*0.06,v*w,l*0.5,v*w,-w*0.02,4,w*0.03);F.bar([l*0.24,-w*0.42,0],[l*0.24,w*0.42,0],0.014,'#5a4a2c');for(const e of[-1,1]){const K=G.sd(e,w*0.6);K.pan(l*0.04,l*0.36,w*0.46,w*0.78,w*0.06,-w*0.04,w*0.05,col,null,0.9);K.bolts(l*0.08,w*0.54,l*0.32,w*0.54,w*0.05,3,w*0.028);}
    G.hu([[0,w*0.36,-w*0.36,w*0.34],[l*0.5,w*0.34,-w*0.4,w*0.34],[l*0.96,w*0.28,-w*0.3,w*0.28]],w*0.08,w*0.08,m2);for(const e of[-1,1]){G.tb([[l*0.04,0,e*w*0.5],[l*0.52,-w*0.2,e*w*0.5]],w*0.11,0,'#a04a30',10);G.cy([l*0.04,0,e*w*0.36],[l*0.04,0,e*w*0.6],w*0.17,GY,14);G.cy([l*0.52,-w*0.2,e*w*0.36],[l*0.52,-w*0.2,e*w*0.6],w*0.17,GY,14);G.tb([[l*0.5,-w*0.1,e*w*0.46],[l*0.94,w*0.1,e*w*0.44]],w*0.1,0,m1,10);G.cy([l*0.9,w*0.06,e*w*0.3],[l*0.9,w*0.06,e*w*0.54],w*0.15,m1,12);G.tb([[-l*0.05,-w*0.4,e*w*0.2],[l*0.4,-w*0.72,e*w*0.24],[l*0.9,-w*0.34,e*w*0.2]],w*0.06,w*0.2,'#4a7ab0',8);for(let q=0;q<3;q++)G.hu([[l*(0.2+q*0.22),w*0.08,-w*0.1,w*0.1],[l*(0.3+q*0.22),w*0.08,-w*0.1,w*0.1]],w*0.02,w*0.02,q%2?GY:m1,e*w*0.38);}}}
function qdFoot(P,b,q,fh,col,lv){const G=qdG(P),hi=shadeHex(col,1.1),lo=shadeHex(col,0.8),{DK,GY}=W4;
  if(b==='c'){ // 平たい板を重ねた楕円の足：下の広い板に5本の前の指の板
    const ov=(a,c,y0,y1,k,cc)=>{const R=(s,y)=>[...Array(20)].map((_,i)=>{const t=i/20*6.283;return[Math.cos(t)*a*s,y,Math.sin(t)*c*s];});skin(G.out,G.M,[R(1,y0),R(1,y0+(y1-y0)*0.6),R(k,y1)],cc);};
    ov(q*1.5,q*0.95,-fh,-fh*0.72,0.9,lo);ov(q*1.15,q*0.82,-fh*0.72,-fh*0.46,0.88,hi);ov(q*0.86,q*0.7,-fh*0.46,-fh*0.06,0.8,col);G.hu([[-q*0.46,q*0.44,-fh*0.1,fh*0.5],[q*0.46,q*0.44,-fh*0.1,fh*0.5]],q*0.12,q*0.1,hi);for(let i=0;i<16;i++){const a=i/16*6.283;G.cy([Math.cos(a)*q*1.28,-fh*0.74,Math.sin(a)*q*0.8],[Math.cos(a)*q*1.28,-fh*0.64,Math.sin(a)*q*0.8],q*0.05,DK,6);}
    for(let i=-2;i<=2;i++){const a=i*0.36;G.hu([[q*1.05,q*0.13,-fh,-fh*0.6],[q*1.62-Math.abs(i)*q*0.1,q*0.15,-fh,-fh*0.66],[q*1.76-Math.abs(i)*q*0.1,q*0.1,-fh,-fh*0.84]],q*0.05,q*0.03,i%2?hi:col,i*q*0.33);}for(const e of[-1,1]){G.tb([[q*0.2,fh*0.2,e*q*0.5],[q*0.8,-fh*0.4,e*q*0.56]],q*0.07,0,GY,8);G.sd(e,q*0.44).bolts(-q*0.3,fh*0.2,q*0.3,fh*0.2,0,4,q*0.035);}}
  else{ // 青みの灰の、丸い塊がいくつも集まった足。前後と外へ広がる
    const c1='#565c74',c2='#6a7088',c3='#3c4050';G.cy([0,-fh*0.75,0],[0,-fh*0.2,0],q*0.62,c3,14);const lump=(a,d,k,cc)=>{const c=Math.cos(a),s=Math.sin(a),K=T8K(0,0,0,[],1,0,0,0),M=(x,y,z)=>[c*(d+x)-s*z,y,s*(d+x)+c*z],w=q*0.27*k,h=fh*0.86*k;skin(G.out,M,[[-q*0.34,w*0.8,-fh,-fh+h*0.8],[-q*0.2,w,-fh,-fh+h],[q*0.12,w*1.05,-fh,-fh+h*0.95],[q*0.3,w*0.8,-fh,-fh+h*0.6],[q*0.38,w*0.5,-fh,-fh+h*0.3]].map(([x,ww,y0,y1])=>rsec(x,-ww,ww,y0,y1,w*0.5,w*0.12).map(([p,q,r])=>[p,r,q])),cc);const B=pkit((u,v,o)=>M(u,-fh+h+o,v),G.out);B.poly(B.ci(-q*0.06,0,w*0.5,10),-0.02,q*0.06,c3);B.bolt(-q*0.06,0,q*0.06,w*0.24);};
    for(let i=0;i<7;i++)lump(i/7*6.283+0.5,q*0.62,1.12,i%2?c3:c1);const n=11;for(let i=0;i<n;i++){const a=i/n*6.283+0.2,d=q*(1.02+(i%3)*0.08),c=Math.cos(a),s=Math.sin(a);lump(a,d,i%3===0?0.86:0.72,i%2?c1:c2);}
    G.hu([[-q*0.46,q*0.42,-fh*0.4,fh*0.34],[q*0.46,q*0.42,-fh*0.4,fh*0.3]],q*0.12,q*0.1,c3);for(const a of[0.3,1.5,2.6,3.7,4.8,5.8]){const c=Math.cos(a),s=Math.sin(a);G.tb([[c*q*0.3,fh*0.3,s*q*0.3],[c*q*0.84,-fh*0.16,s*q*0.84]],q*0.1,0,a<2?'#a04a30':'#7a828c',9);G.cy([c*q*0.84-s*q*0.12,-fh*0.16,s*q*0.84+c*q*0.12],[c*q*0.84+s*q*0.12,-fh*0.16,s*q*0.84-c*q*0.12],q*0.13,c2,12);}}}
{const _b=bipMeshes;bipMeshes=function(G){const M=_b(G),T=G.T;if(!T.quad||M.q8)return M;M.q8=1;const {len,w}=G,b=T.bip,col=T.col,lv=G.c.sz,set=(k,fn)=>{const P=[];fn(P);if(M[k]&&M[k].tri)freeMesh(M[k]);M[k]=fillMesh(mkMesh(),P,{});};
  set('s0',P=>qdThigh(P,b,len[0],w[0],col,lv));set('j1',P=>qdKnee(P,b,b==='c'?w[0]*0.92:w[1]*1.1,col,lv));set('s1',P=>qdShin(P,b,len[1],w[1],col,lv));set('foot',P=>qdFoot(P,b,w[2],T.fh*G.f,col,lv));
  set('hip',P=>qdHip(P,b,w[0],col,lv));set('j2',P=>qdAnkle(P,b,w[1]*(b==='c'?0.86:1),col,lv));
  set('s2',P=>{const g=qdG(P),q=w[2],l=len[2],c=b==='c'?shadeHex(col,0.94):'#50565e';g.hu([[-q*0.1,q*0.46,-q*0.46,q*0.46],[l*0.6,q*0.5,-q*0.5,q*0.5],[l,q*0.42,-q*0.42,q*0.42]],q*0.14,q*0.14,c);for(const e of[-1,1])g.sd(e,q*0.49).bolts(l*0.5,-q*0.3,l*0.5,q*0.3,0,3,q*0.04);});return M;};}
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=function(){let h=_o.apply(this,arguments);if(legMode())h=h.replace(/<button class="it[^"]*" data-legt="qd_disc"/,m=>SEP('戦車の絵の脚')+m);return h;};}
/* ---- 16 とがった軸の大きな転輪（履帯の種類 cone。絵 1300）：細い鉄の輪と、皿からとがって出る太い軸 ---- */
TRK.cone={n:'とがった軸',sm:'大きな輪の転輪',p:0.2,wf:1.3,wg:0.05,sh:1.5,ih:0.95,rf:1,fr:'#b09a60',st:'#8a784a'};
{const _b=buildRunningGear;buildRunningGear=function(){const r=_b.apply(this,arguments);if(CFG.trk!=='cone'||!TK.units[0])return r;const U=TK.units[0],H=CFG.tw/2,wb=Math.max(0.12,H-0.11),wa=0.07,wh=(rd,s,big)=>{const P=[],G=T8K(0,0,0,P,1,0,0,0),C='#c0ac72',hi='#d8c68c',Z=(z0,z1,r0,col,n)=>G.cy([0,0,s*z0],[0,0,s*z1],r0,col,n||24);
    // 内側の輪／外側：鉄の輪、奥まった皿、とがった軸
    Z(-wb,-wa,rd,'#4c4642');Z(-wb-0.004,-wb,rd*0.8,C);Z(wa,wb*0.5,rd,'#4c4642');Z(wb*0.5,wb*0.52,rd*0.8,'#8a784a');const K=G.sd(s,wb*0.5);K.ring(K.ci(0,0,rd,28),K.ci(0,0,rd*0.82,28),-0.02,wb*0.5,'#6a5a54');K.ring(K.ci(0,0,rd*0.995,28),K.ci(0,0,rd*0.93,28),wb*0.5-0.002,wb*0.5+0.012,'#8a8e96');K.ring(K.ci(0,0,rd*0.82,28),K.ci(0,0,rd*0.74,28),-0.01,wb*0.4,hi);
    const n=big?6:5;for(let q=0;q<n;q++){const a=q/n*6.283,c=Math.cos(a),e=Math.sin(a);K.bar([c*rd*0.2,e*rd*0.2,wb*0.2],[c*rd*0.76,e*rd*0.76,0.03],rd*0.13,C);}
    // とがった軸：段の付いた円すい
    const ci=(r0,o)=>K.ci(0,0,r0,16);K.poly(ci(rd*0.42),0,wb*0.16,C,null,0.9);K.poly(ci(rd*0.34),wb*0.16,wb*0.62,hi,null,0.6);K.poly(ci(rd*0.2),wb*0.62,wb*0.98,C,null,0.5);K.poly(ci(rd*0.09),wb*0.98,wb*1.12,'#8a9096',null,0.7);for(let q=0;q<8;q++){const a=q*0.785;K.bolt(Math.cos(a)*rd*0.37,Math.sin(a)*rd*0.37,wb*0.16,rd*0.045);}return P;};
  for(const s of[-1,1]){GM['wheel'+s]=fillMesh(GM['wheel'+s]||mkMesh(),wh(U.wheels[0].r,s,1),{ink:0.35});GM['idler'+s]=fillMesh(GM['idler'+s]||mkMesh(),wh(U.idl.r,s,0),{ink:0.35});}return r;};}
/* ---- 17〜19 足回りの一体の覆い5種類（履帯のカバーの見た目。絵 1303・1306・1304・1307・1305）---- */
const SKT={sk_t_round:'前が丸い覆い',sk_t_step:'下が段の覆い',sk_t_slat:'縦板の覆い',sk_t_hang:'箱と垂れ板',sk_t_big:'大箱の並び'};Object.assign(SKLOOK,SKT);Object.assign(GEARL.TC,SKT);
// その場の座標：x＝後ろ0→前L、z＝外が＋（真ん中0、半分の幅 hw）、y はそのまま。できた面を左右・前後へ写す
function sktMap(Q,P,x0,x1,zc,s){const fx=FRONT<0?-1:1,ox=fx>0?x0:x1,m=v=>[ox+fx*v[0],v[1],zc+s*v[2]];for(const p of Q){if(!p.faces)continue;P.push(partOf(p.faces.map(f=>{const v=f.v.map(m);if(fx*s<0)v.reverse();const o=Object.assign({},f,{v});if(f.n){o.n=[f.n[0]*fx,f.n[1],f.n[2]*s];o.s=shadeOf(o.n);}if(f.fc)o.fc=m(f.fc);return o;})));}}
function sktDraw(P,lk,x0,x1,yb,yt,zo,s,zin){const Q=[],L=x1-x0,H=yt-yb,hw=Math.abs(zo-zin)/2,G=T8K(0,0,0,Q,1,0,0,0),C=T8C(),{DK,GY,BK,RD}=W4,k=clamp(H/0.95,0.6,2.2),K=G.sd(1,hw),b=0.02*k,ln='#4a3c20',mk='#c04a2c';
  const n=w=>Math.max(1,Math.round(L/(w*k))),pm=(q,a)=>((q*7919+a*104729)%97)/97;
  const gaps=(xa,xb,y0,y1,w)=>{const m=Math.max(1,Math.round((xb-xa)/w)),r=[];for(let q=0;q<m;q++)r.push([xa+(xb-xa)*q/m,xa+(xb-xa)*(q+1)/m]);return r;};
  // 小さい物を散らす：板・ふた・短い継ぎ目・留め金
  const bits=(xa,xb,y0,y1,o,m,sd)=>{for(let q=0;q<m;q++){const u=xa+(xb-xa)*(q+0.2+pm(q,sd)*0.6)/m,v=y0+(y1-y0)*(0.14+pm(q,sd+3)*0.7),a=(0.05+pm(q,sd+5)*0.07)*k,c=(0.035+pm(q,sd+7)*0.05)*k,t=q%4;if(t===0){K.pan(u-a,u+a,v-c,v+c,0.02*k,o,o+0.025*k,C.hi,null,0.92);K.bolt(u-a*0.7,v,o+0.025*k,b*0.6);K.bolt(u+a*0.7,v,o+0.025*k,b*0.6);}else if(t===1)K.bar([u-a,v,o+0.004],[u+a,v+(pm(q,9)-0.5)*c,o+0.004],0.012*k,ln);else if(t===2){K.pan(u-c*0.6,u+c*0.6,v-a,v+a,0.015*k,o,o+0.05*k,C.lo,null,0.85);K.bolt(u,v,o+0.05*k,b*0.7);}else K.bar([u,v-a*0.8,o+0.004],[u,v+a*0.8,o+0.004],0.012*k,ln);}};
  const shade=(q)=>shadeHex(C.c,0.95+pm(q,2)*0.1);
  const arms=m=>{for(let q=0;q<m;q++){const x=L*(q+0.5)/m;G.hu([[x-0.05*k,hw+0.02,yt-0.01,yt+0.05*k],[x+0.05*k,hw+0.02,yt-0.01,yt+0.05*k]],0.015,0.015,C.lo);}};
  if(lk==='sk_t_round'){ // 上をすっぽり包み、前の端が丸く落ちる。横は大きな板、後ろは切り欠きで車輪が見える
    const nl=Math.min(1.5*k,L*0.3),h=0.2*k,S=[];for(let q=0;q<=6;q++){const t=1-q/6,x=L+0.12*k-nl*(1-Math.sqrt(1-t*t*0.999)*1)*0-nl*(1-t)*1,dp=1-Math.sqrt(Math.max(0,1-t*t)),top=yt+h-(h+H*0.3)*dp*0.95,bt=t>0.02?yt-H*0.3*Math.min(1,t*1.6+0.25):yt-H*0.2;S.push([x,[[hw+0.06*k,Math.min(bt,top-0.1*k)],[hw+0.1*k,Math.min(yt-H*0.02,top-0.06*k)],[hw*0.97,top-0.04*k],[hw*0.8,top]]]);}
    S.push([L*0.14,[[hw+0.06*k,yt-H*0.02],[hw+0.1*k,yt],[hw*0.97,yt+h-0.04*k],[hw*0.8,yt+h]]]);S.push([-0.05*k,[[hw+0.02*k,yt],[hw+0.05*k,yt+h*0.2],[hw*0.94,yt+h*0.7],[hw*0.8,yt+h*0.8]]]);G.fa(S,C.c);
    for(let x=0.4*k;x<L-nl;x+=1.1*k){G.hu([[x-0.012*k,hw*0.84,yt+h-0.01,yt+h+0.012*k],[x+0.012*k,hw*0.84,yt+h-0.01,yt+h+0.012*k]],0.004,0.004,ln);for(const z of[-0.5,0.5])G.cy([x+0.5*k,yt+h,z*hw],[x+0.5*k,yt+h+0.03*k,z*hw],0.07*k,q2(x)?C.hi:C.lo,12);}function q2(x){return Math.round(x*3)%2;}
    const o0=-0.02*k,o1=0.12*k,xe=L-nl*0.3;gaps(0.02,xe,0,0,1.5*k).forEach(([a,c],q,A)=>{const y0=q===0?yt-H*0.36:q===A.length-1?yb+H*0.36:yb+H*(0.12+(q%2)*0.07),y1=yt+h*0.35;const last=q===A.length-1;K.poly(last?[[a+0.01,y0],[c-H*0.1,y0],[c,y0+H*0.2],[c,y1-H*0.15],[c-H*0.1,y1],[a+0.01,y1]]:[[a+0.01,y0],[c-0.01,y0],[c-0.01,y1],[a+0.01,y1]],o0,o1,shade(q),null,0.985);
      const m=Math.max(3,Math.round((c-a)/(0.16*k)));K.bolts(a+0.06*k,y0+0.05*k,c-0.08*k,y0+0.05*k,o1,m,b);if(!last)K.bolts(a+0.06*k,y1-0.05*k,c-0.08*k,y1-0.05*k,o1,m,b);K.bolts(a+0.05*k,y0+0.12*k,a+0.05*k,y1-0.12*k,o1,4,b);bits(a+0.12*k,c-0.1*k,y0+0.1*k,y1-0.08*k,o1,Math.round((c-a)*5/k),q+1);
      if(q===1%A.length){K.pan(a+0.2*k,a+0.75*k,y0-0.06*k,y0+H*0.36,0.06*k,o1-0.02,o1+0.12*k,C.hi,null,0.9);K.bolts(a+0.28*k,y0+0.02*k,a+0.67*k,y0+0.02*k,o1+0.12*k,3,b);}
      if(q===Math.min(2,A.length-1)){const v=yt-H*0.16;K.tube?0:0;G.cy([a+0.1*k,v,hw+o1+0.05*k],[Math.min(c,a+1.1*k),v+0.03*k,hw+o1+0.05*k],0.035*k,GY,10);for(const t of[0.2,0.45,0.7,0.95])G.cy([a+t*k,v+0.02*k,hw+o1+0.05*k],[a+(t+0.05)*k,v+0.02*k,hw+o1+0.05*k],0.055*k,DK,10);}
      if(q===0){K.box(a+0.3*k,a+0.5*k,y1-0.17*k,y1-0.09*k,o1-0.01,o1+0.01,BK);K.frame(a+0.27*k,a+0.53*k,y1-0.2*k,y1-0.06*k,0.01,0.03*k,o1,o1+0.03*k,C.hi);}
      K.bar([a+0.35*k,y1-0.02,o1+0.004],[a+0.32*k,y0+(y1-y0)*0.45,o1+0.004],0.03*k,shadeHex(C.c,0.86));});
    // 丸い鼻先：縦の継ぎ目と鋲
    for(const t of[2,4]){const s0=S[t];const R=s0[1];for(const e of[-1,1])for(let m=0;m<3;m++)G.tb([[s0[0],R[m][1],e*R[m][0]],[s0[0],R[m+1][1],e*R[m+1][0]]],0.012*k,0,ln,5);G.tb([[s0[0],R[3][1],-R[3][0]],[s0[0],R[3][1],R[3][0]]],0.012*k,0,ln,5);}
    for(const e of[-1,1])for(let t=0;t<5;t++){const A=S[t][1],B=S[t+1][1],x=(S[t][0]+S[t+1][0])/2,y=(A[2][1]+B[2][1])/2,w=(A[2][0]+B[2][0])/2;G.cy([x,y-0.07*k,e*(w+0.0)],[x,y-0.07*k,e*(w+0.06*k)],b*1.3,GY,6);}
    for(const t of[1,3])for(const z of[-0.45,0.45]){const A=S[t][1][3],B=S[t+1][1][3],x=(S[t][0]+S[t+1][0])/2,y=(A[1]+B[1])/2;G.hu([[S[t+1][0]+0.05*k,hw*0.22,B[1]-0.02*k,B[1]+0.025*k],[S[t][0]-0.05*k,hw*0.22,A[1]-0.02*k,A[1]+0.025*k]],0.02*k,0.015*k,t>1?C.hi:C.lo,z*hw);}
    const F=S[0];for(let q=-2;q<=2;q++)G.cy([F[0]-0.02*k,F[1][1][1]-0.02*k,q*hw*0.4],[F[0]+0.02*k,F[1][1][1]-0.02*k,q*hw*0.4],0.03*k,C.lo,8);}
  else if(lk==='sk_t_step'){ // 前の下が斜めに上がる長い板と、その下の段の垂れ板。真ん中に留め金
    G.hu([[0,hw+0.04*k,yt-0.01,yt+0.1*k],[L*0.9,hw+0.04*k,yt-0.01,yt+0.1*k],[L+0.02,hw*0.96,yt-0.01,yt+0.05*k]],0.04*k,0.03*k,C.lo);const ym=yb+H*0.36,o1=0.12*k,fr=Math.min(H*0.9,L*0.2);
    K.poly([[0.02,ym],[L-fr*1.1,ym],[L-0.02,yt-H*0.2],[L-0.02,yt-0.02],[L-fr*0.4,yt+0.07*k],[0.02,yt+0.07*k]],-0.02,o1,C.c,null,0.985);const A=gaps(0.02,L-fr*1.1,0,0,1.25*k);A.forEach(([a,c],q)=>{if(q)K.bar([a,ym+0.01,o1+0.004],[a,yt+0.05*k,o1+0.004],0.014*k,ln);for(const v of[ym+0.06*k,yt-0.02*k])K.bolts(a+0.08*k,v,c-0.08*k,v,o1,G.nb(5),b);bits(a+0.1*k,c-0.08*k,ym+0.12*k,yt-0.1*k,o1,5,q+11);K.pan(a-0.035*k,a+0.035*k,yt-0.05*k,yt+0.06*k,0.01,o1,o1+0.05*k,C.hi);K.bar([a+0.12*k,yt-0.1*k,o1+0.006],[a+0.12*k,yt-0.2*k,o1+0.006],0.025*k,mk);if(q%2)K.bar([c-0.2*k,ym+0.16*k,o1+0.006],[c-0.06*k,ym+0.16*k,o1+0.006],0.022*k,mk);});
    K.bolts(L-fr*1.0,ym+0.08*k,L-0.08*k,yt-H*0.1,o1,5,b);bits(L-fr*0.9,L-0.1*k,yt-H*0.2,yt-0.02*k,o1,3,31);
    // 留め金：四角い座・丸い取っ手・両わきの縦の棒
    const u=L*0.46,v=(ym+yt)/2+0.02*k,r=Math.min(0.15*k,(yt-ym)*0.36);K.pan(u-r*0.9,u+r*0.9,v-r*0.8,v+r*0.8,0.03*k,o1,o1+0.05*k,C.lo,null,0.9);K.ring(K.ci(u,v,r*0.75,14),K.ci(u,v,r*0.5,14),o1+0.05*k,o1+0.1*k,GY);K.bar([u-r,v,o1+0.1*k],[u+r,v,o1+0.1*k],0.04*k,C.hi);for(const e of[-1,1])K.grip(u+e*r*1.8,v-r,u+e*r*1.8,v+r,o1,0.08*k,0.022*k,C.hi);
    // 下の段：板ごとに台形で高さが違う
    const D=gaps(0.06*k,L-fr*1.25,0,0,0.95*k);D.forEach(([a,c],q)=>{const t=q%3===1?yb+H*0.02:q%3===2?yb+H*0.1:yb+H*0.2,e=(ym-t)*0.45;K.poly([[a+e+0.01,t],[c-e-0.01,t],[c-0.01,ym+0.03*k],[a+0.01,ym+0.03*k]],-0.03,0.06*k,shade(q+3),null,0.97);K.bolts(a+e+0.06*k,t+0.05*k,c-e-0.06*k,t+0.05*k,0.06*k,4,b*0.9);K.bar([a+0.1*k,ym-0.04*k,0.065*k],[c-0.1*k,ym-0.04*k,0.065*k],0.012*k,ln);for(const w of[a+0.14*k,c-0.14*k])K.pan(w-0.04*k,w+0.04*k,ym-0.06*k,ym+0.09*k,0.01,0.05*k,0.16*k,C.lo);});
    K.pan(0.04,0.16*k,yt-0.22*k,yt-0.08*k,0.02,o1,o1+0.08*k,C.hi);}
  else if(lk==='sk_t_slat'){ // 縦板を並べた細い幅の覆い。履帯の上は見え、腕でつるす
    const xa=L*0.1,xb=L*0.9,yu=yt-H*0.06,yl=yb+H*0.06;arms(n(1.6));G.hu([[xa,0.05*k,yt-0.05*k,yt+0.05*k],[xb,0.05*k,yt-0.05*k,yt+0.05*k]],0.02*k,0.02*k,C.lo,hw+0.0);for(const v of[yu-H*0.14,yl+H*0.14])K.box(xa+0.03,xb-0.03,v-0.04*k,v+0.04*k,-0.02,0.05*k,C.dk);
    const A=gaps(xa,xb,0,0,0.3*k);A.forEach(([a,c],q)=>{const o=0.05*k+(q%2?0.0:0.028*k),d=(pm(q,4)-0.5)*0.04*k;K.pan(a+0.006,c-0.006,yl+d,yu+(q%3?0:0.03*k),0.014*k,0.04*k,o+0.06*k,shade(q),null,0.97);const z=o+0.06*k;for(const v of[yu-0.07*k,yl+0.09*k,yu-H*0.3])K.bolts(a+0.06*k,v,c-0.06*k,v,z,2,b*0.85);K.bar([a+0.016*k,yl+0.04*k,z+0.003],[a+0.016*k,yu-0.04*k,z+0.003],0.01*k,ln);if(pm(q,6)>0.5)K.bar([(a+c)/2,yl+H*(0.2+pm(q,8)*0.2),z+0.003],[(a+c)/2+0.01,yl+H*(0.4+pm(q,8)*0.3),z+0.003],0.01*k,ln);if(q%4===1){K.pan(a+0.05*k,c-0.05*k,yl-0.05*k,yl+0.05*k,0.01,z-0.02,z+0.04*k,C.lo);}});
    for(const [x,e] of[[xa,-1],[xb,1]]){K.poly([[x-e*0.02,yl+H*0.06],[x+e*0.16*k,yl+H*0.2],[x+e*0.16*k,yu-H*0.12],[x-e*0.02,yu]],0.0,0.1*k,C.hi,null,0.95);K.bolts(x+e*0.07*k,yl+H*0.24,x+e*0.07*k,yu-H*0.14,0.1*k,4,b);G.tb([[x+e*0.08*k,yu-H*0.05,hw+0.06*k],[x+e*0.2*k,yt+0.02*k,hw+0.02*k],[x+e*0.1*k,yt+0.03*k,hw*0.2]],0.04*k,0.1*k,C.lo,8);G.cam(x+e*0.06*k,yu-0.02*k,hw+0.06*k,0.16*k,0.14*k,0.16*k,C.lo,'#3a3020');}
    for(let q=0;q<3;q++)G.hoop([L*(0.3+q*0.2)-0.09*k,yt+0.05*k,hw],[L*(0.3+q*0.2)+0.09*k,yt+0.05*k,hw],0.07*k,[0,1,0],0.018*k);}
  else if(lk==='sk_t_hang'){ // 上に口の開いた長い箱、その下に鋲打ちの垂れ板
    const h=0.32*k,A=gaps(0,L*0.985,0,0,1.15*k);A.forEach(([a,c],q)=>{G.hu([[a+0.008,hw+0.05*k,yt-0.02,yt+h],[c-0.008,hw+0.05*k,yt-0.02,yt+h]],0.09*k,0.05*k,shade(q));const T=G.tp(yt+h);T.bolts(a+0.06*k,-hw*0.7,a+0.06*k,hw*0.7,0,4,b);T.pan(a+(c-a)*0.3,a+(c-a)*0.7,-hw*0.4,hw*0.4,0.03*k,0,0.03*k,q%2?C.hi:C.lo,null,0.94);K.bolts(a+0.07*k,yt+h*0.7,c-0.07*k,yt+h*0.7,0.05*k,3,b);K.bar([a+0.15*k,yt+h*0.35,0.055*k],[c-0.2*k,yt+h*0.35,0.055*k],0.011*k,ln);});
    // 前の口（暗い穴と太い縁）
    const F=G.fr(L*0.985);F.frame(-hw-0.07*k,hw+0.07*k,yt-0.06*k,yt+h+0.03*k,0.07*k,0.07*k,-0.12*k,0.05*k,C.hi);F.pan(-hw*0.9,hw*0.9,yt+0.02*k,yt+h-0.05*k,0.04*k,-0.01,0.015*k,'#15120c');for(const z of[-0.4,0,0.4])F.bar([z*hw,yt+0.02*k,0.02*k],[z*hw,yt+h-0.05*k,0.02*k],0.025*k,DK);
    const D=gaps(L*0.05,L*0.93,0,0,0.5*k),y1=yt-0.0;D.forEach(([a,c],q)=>{const y0=yb+H*(0.06+(q%3===1?0.05:0)),o=0.07*k+(q%2)*0.02*k;K.pan(a+0.008,c-0.008,y0,y1,0.02*k,-0.02,o,shade(q+5),null,0.97);K.bolts(a+0.06*k,y0+0.06*k,c-0.06*k,y0+0.06*k,o,3,b);K.bolts(a+0.06*k,y1-0.08*k,c-0.06*k,y1-0.08*k,o,3,b);K.box(a-0.018*k,a+0.018*k,y0+0.04*k,y1-0.04*k,o-0.01,o+0.035*k,C.lo);bits(a+0.07*k,c-0.07*k,y0+0.1*k,y1-0.14*k,o,2,q+3);if(q%4===2){K.bar([a+0.12*k,y0+H*0.5,o+0.004],[c-0.14*k,y0+H*0.5,o+0.004],0.03*k,mk);K.bar([a+0.12*k,y0+H*0.4,o+0.004],[c-0.2*k,y0+H*0.4,o+0.004],0.014*k,mk);}if(q%4===0)K.bar([c-0.06*k,y0+0.12*k,o+0.004],[c-0.06*k,y0+H*0.34,o+0.004],0.022*k,'#b87a3a');});
    K.box(L*0.05,L*0.93,y1-0.05*k,y1+0.04*k,0,0.13*k,C.lo);G.tb([[L*0.95,yt-0.02*k,hw+0.04*k],[L*0.965,yt-H*0.4,hw+0.08*k],[L*0.94,yb+H*0.12,hw+0.04*k]],0.04*k,0.15*k,C.hi,9);G.cy([L*0.955,yt-H*0.3,hw+0.07*k],[L*0.96,yt-H*0.55,hw+0.07*k],0.06*k,GY,10);K.pan(L*0.93,L*0.97,yb+H*0.02,yb+H*0.2,0.02*k,-0.02,0.1*k,C.hi);}
  else{ // 大きな箱を並べる：八角の端、上下の留め金、前に低い鋲打ちの箱
    const h=0.3*k,y1=yt+h,y0=yb+H*0.3,dz=0.3*k,fl=Math.min(1.15*k,L*0.22),xm=L*0.97-fl,A=gaps(0,xm,0,0,1.25*k);arms(n(1.2));G.hu([[0.02,hw*0.9,yt-0.01,yt+h*0.5],[xm,hw*0.9,yt-0.01,yt+h*0.5]],0.04*k,0.04*k,C.dk);
    A.forEach(([a,c],q)=>{const c0=0.16*k,f=q===A.length-1,r=q===0,e=0.34*k,zc=hw+dz*0.35,hz=dz*0.75,Z=[];if(r)Z.push([a,hz*0.6,y0+e*0.9,y1-e*0.7],[a+e,hz,y0,y1]);else Z.push([a+0.012,hz*0.94,y0+0.03*k,y1-0.03*k],[a+0.06*k,hz,y0,y1]);if(f)Z.push([c-e,hz,y0,y1],[c,hz*0.6,y0+e*0.9,y1-e*0.7]);else Z.push([c-0.06*k,hz,y0,y1],[c-0.012,hz*0.94,y0+0.03*k,y1-0.03*k]);G.hu(Z,c0,c0*0.6,shade(q),zc);
      const O=G.sd(1,zc+hz),xa=a+(r?e:0.12*k),xb=c-(f?e:0.12*k);O.pan(xa+0.04*k,xb-0.04*k,y0+c0*1.1,y1-c0*1.1,0.05*k,-0.01,0.03*k,C.hi,null,0.96);O.bolts(xa+0.1*k,y0+c0*1.1+0.06*k,xb-0.1*k,y0+c0*1.1+0.06*k,0.03*k,4,b);O.bolts(xa+0.1*k,y1-c0*1.1-0.06*k,xb-0.1*k,y1-c0*1.1-0.06*k,0.03*k,4,b);{const u=(xa+xb)/2,v=(y0+y1)/2;if(q%3===0){O.pan(u-0.14*k,u+0.08*k,v-0.08*k,v+0.1*k,0.02*k,0.03*k,0.055*k,C.lo,null,0.92);O.bolt(u-0.03*k,v+0.01*k,0.055*k,b);}else if(q%3===1){for(const d of[-0.16,0.02])O.frame(u+d*k,u+(d+0.14)*k,v-0.07*k,v+0.07*k,0.02*k,0.02*k,0.03*k,0.055*k,C.lo);}else{O.grip(u-0.1*k,v,u+0.1*k,v,0.03*k,0.06*k,0.02*k,C.lo);O.bar([u-0.18*k,v-0.14*k,0.034*k],[u+0.02*k,v-0.14*k,0.034*k],0.022*k,mk);}O.bar([u+0.14*k,v-0.1*k,0.034*k],[u+0.24*k,v+0.06*k,0.034*k],0.012*k,ln);O.bar([xa+0.12*k,v+0.1*k,0.034*k],[xa+0.22*k,v+0.1*k,0.034*k],0.012*k,ln);}
      // 角の留め金：上と下に2つずつ
      for(const x of[xa+0.1*k,xb-0.1*k])for(const [v,d] of[[y1,1],[y0,-1]]){G.hu([[x-0.055*k,hz*0.5,Math.min(v,v+d*0.06*k),Math.max(v,v+d*0.06*k)],[x+0.055*k,hz*0.5,Math.min(v,v+d*0.06*k),Math.max(v,v+d*0.06*k)]],0.015*k,0.015*k,C.lo,zc);O.pan(x-0.045*k,x+0.045*k,d>0?v-c0*1.15:v+c0*0.35,d>0?v-c0*0.35:v+c0*1.15,0.012*k,-c0*0.4,0.03*k,C.lo,null,0.9);O.bolt(x,d>0?v-c0*0.8:v+c0*0.8,0.03*k,b);}
      if(q){for(const v of[y0+0.15*k,y1-0.15*k])G.cy([a-0.09*k,v,zc+hz*0.7],[a+0.09*k,v,zc+hz*0.7],0.05*k,GY,10);}
      if(q%2===0)G.hoop([(a+c)/2-0.12*k,y1,zc],[(a+c)/2+0.12*k,y1,zc],0.09*k,[0,1,0],0.022*k);});
    const xa=xm+0.02,xb=L*0.97;G.hu([[xa,hw*0.2+0.1*k,y0+0.02,yt+0.02*k],[xb,hw*0.2+0.06*k,y0+H*0.06,yt-0.02*k]],0.05*k,0.04*k,C.c,hw*0.8);const O=G.sd(1,hw+0.09*k);for(let q=0;q<3;q++)for(let m=0;m<3;m++)O.bolt(xa+(xb-xa)*(0.2+q*0.3),y0+(yt-y0)*(0.2+m*0.3),0,b*1.8);O.frame(xa+0.06*k,xb-0.06*k,y0+0.08*k,yt-0.05*k,0.05*k,0.025*k,-0.01,0.02*k,C.hi);O.pan(xa+(xb-xa)*0.3,xa+(xb-xa)*0.42,y0+(yt-y0)*0.28,y0+(yt-y0)*0.5,0.015*k,0,0.035*k,C.lo,null,0.9);O.bar([xa+(xb-xa)*0.6,y0+(yt-y0)*0.35,0.004],[xa+(xb-xa)*0.75,y0+(yt-y0)*0.62,0.004],0.012*k,ln);for(const u of[0.25,0.75]){const x=xa+(xb-xa)*u;G.cy([x,y0-0.12*k,hw],[x,y0+0.06*k,hw],0.06*k,GY,10);G.hu([[x-0.1*k,0.07*k,y0-0.1*k,y0+0.02*k],[x+0.1*k,0.07*k,y0-0.1*k,y0+0.02*k]],0.02*k,0.02*k,C.lo,hw);}for(const e of[0,1])G.cam(xb-0.02-e*0.0,yt+0.02*k,hw*(0.5-e),0.2*k,0.18*k,0.2*k,C.lo,'#3a78c8');G.hu([[xa,hw*0.9,yt-0.01,yt+0.08*k],[xb,hw*0.9,yt-0.01,yt+0.06*k]],0.03*k,0.03*k,C.lo);}
  sktMap(Q,P,x0,x1,(zo+zin)/2,s);}
{const _s=skLook;skLook=function(P,lk,x0,x1,yb,yt,zo,s,zin){return SKT[lk]?sktDraw(P,lk,x0,x1,yb,yt,zo,s,zin):_s.apply(this,arguments);};}
/* ==== 画像からパーツ その2 の20〜26（2026-12-19。絵 1299・1301・1303〜1305）：面に付ける小物。仕組みは9〜20と同じ（SPG・SPB） ==== */
// 前を向く物の座標：壁では外向き、屋根では車両の前向きに立つ（u＝横、v＝上、o＝前）
function spFace(c){const {out,roof,H,W,d,M,T,K}=c,{GY,DK}=W4,up=0.07+0.03*c.lv,F=(u,v,o)=>roof?M(o-d*0.5,-u,v+H+up):M(u,v,o+0.02);
  const X=pkit(F,out),cy=(a,b,r,col,n,op)=>out.push(wcyl(F(...a),F(...b),r,n||12,col,op)),tb=(ps,r,f,col,n)=>sweepTube(out,F,f?filPath(ps,f,6):ps,r,n||9,col),
    hu=(S,c1,c2,col)=>skin(out,F,S.map(([o,w,a,b,x])=>rsec(0,-w,w,a,b,c1,c2).map(p=>[p[1]+(x||0),p[2],o])),col);
  // 台：屋根では下の旋回台、壁では後ろの座
  const base=w=>{if(roof){const r=Math.min(w,d*0.5);cy([0,-H-up,d*0.5],[0,-H-up+0.03,d*0.5],r*1.1,DK,18);cy([0,-H-up+0.03,d*0.5],[0,-H+0.02,d*0.5],r*0.8,GY,16);}else{K.pan(-w,w,-H*0.7,H*0.7,0.03,0,0.03,DK);for(const a of[-1,1])for(const b of[-1,1])K.bolt(a*w*0.8,b*H*0.52,0.03,0.013);}};
  return{F,X,cy,tb,hu,base};}
// 青いレンズ：黒い筒・段の輪・光るガラス・白い光り
function spLens(S,u,v,o,r,col){const X=S.X,op={em:1,glow:0.3};S.cy([u,v,o-r*0.5],[u,v,o],r*1.18,'#2a2c30',18);X.ring(X.ci(u,v,r*1.18,18),X.ci(u,v,r*0.95,18),o,o+r*0.22,'#4a4e54');X.poly(X.ci(u,v,r*0.97,18),o,o+r*0.03,'#14181e');X.poly(X.ci(u,v,r*0.72,16),o+r*0.03,o+r*0.1,col||'#2f74b8',op);X.poly(X.ci(u,v,r*0.36,12),o+r*0.1,o+r*0.13,'#12263a');X.poly(X.ci(u-r*0.3,v+r*0.32,r*0.2,8),o+r*0.13,o+r*0.15,'#d8f2ff',{em:1,glow:0.7});}
/* ---- 20 かごで守った前照灯 ---- */
SPB.cl=c=>{const {k,w,h,d,lv,W,H,body,lo,hi}=c,{CH,GY,DK,BK}=W4,S=spFace(c),{X,cy,tb,hu}=S,q=w/0.6,rr=0.024*Math.max(0.8,q);
  const lamp=(u,v,r,o0,o1,shell)=>{const ci=s=>a=>a;skin(c.out,S.F,[[o0,0.5],[o0+(o1-o0)*0.18,0.8],[o0+(o1-o0)*0.5,1],[o1-0.03*q,1],[o1-0.03*q,1.1],[o1,1.1]].map(([o,s])=>X.ci(u,v,r*s,20).map(([a,b])=>[a,b,o])),shell);X.ring(X.ci(u,v,r*1.1,22),X.ci(u,v,r*0.94,22),o1,o1+0.02*q,CH);X.poly(X.ci(u,v,r*0.95,22),o1-0.01,o1+0.004,'#9fb2c0',{em:1,glow:0.2});X.poly(X.ci(u,v,r*0.8,20),o1+0.004,o1+0.014*q,'#f4f3e6',{em:1,glow:0.55},0.9);for(let m=-3;m<=3;m++){const x=m*r*0.2,e=Math.sqrt(Math.max(0,r*r*0.58-x*x));X.bar([u+x,v-e,o1+0.016*q],[u+x,v+e,o1+0.016*q],0.009*q,'#c9cfd2');}for(let m=0;m<8;m++)X.bolt(u+Math.cos(m*0.785)*r*1.02,v+Math.sin(m*0.785)*r*1.02,o1+0.02*q,0.01*q);};
  if(k==='cl_cage'){S.base(W*0.6);const r=H*0.62;hu([[0,W*0.5,-H*0.5,H*0.4],[d*0.2,W*0.5,-H*0.5,H*0.4]],0.04,0.04,lo);lamp(0,0,r,d*0.14,d*0.68,body);
    // かご：角の丸い枠2つを前と後ろに、上下左右の棒でつなぐ
    const fr=(o,s)=>{const a=W*s,b=H*s,m=0.28*a;tb([[0,b,o],[a-m,b,o],[a,b-m,o],[a,-b+m,o],[a-m,-b,o],[-a+m,-b,o],[-a,-b+m,o],[-a,b-m,o],[-a+m,b,o],[0,b,o]],rr,m*0.5,hi);};fr(d*0.96,0.96);fr(d*0.2,0.96);
    for(const a of[-1,1]){for(const b of[-0.62,0.62]){tb([[a*W*0.96,b*H,d*0.16],[a*W*0.96,b*H,d*0.96]],rr*0.9,0,hi);tb([[b*W,a*H*0.96,d*0.16],[b*W,a*H*0.96,d*0.96]],rr*0.9,0,hi);}tb([[a*W*0.36,H*0.96,d*0.96],[a*W*0.36,-H*0.96,d*0.96]],rr*0.85,0,hi);
      // 横へ出た締め付けの筒と足の金具
      cy([a*W*0.9,0,d*0.46],[a*W*1.22,0,d*0.46],rr*2.1,body,14);cy([a*W*1.22,0,d*0.46],[a*W*1.3,0,d*0.46],rr*1.4,GY,10);for(const o of[0.2,0.94]){cy([a*W*0.86,-H*0.96,d*o],[a*W*1.06,-H*0.96,d*o],rr*1.7,lo,10);}X.pan(a*W*0.8-0.05*q,a*W*0.8+0.05*q,-H*1.06,-H*0.86,0.015,d*0.8,d*0.99,body);X.bolt(a*W*0.8,-H*0.96,d*0.99,0.014*q);}
    tb([[-W*0.96,0,d*0.96],[-W*0.6,0,d*0.96]],rr*0.8,0,hi);tb([[W*0.6,0,d*0.96],[W*0.96,0,d*0.96]],rr*0.8,0,hi);tb([[W*0.1,-H*0.2,0.02],[W*0.35,-H*0.75,0.03],[W*0.2,-H*0.5,d*0.3]],0.012*q,0.05,'#1e1e1c',6);}
  else if(k==='cl_pair'){S.base(W*0.7);const r=H*0.66,x=W*0.52;hu([[0,W*0.9,-H*0.95,-H*0.3],[d*0.4,W*0.86,-H*0.95,-H*0.4],[d*0.55,W*0.8,-H*0.9,-H*0.55]],0.05*q,0.04*q,body);X.bolts(-W*0.74,-H*0.72,W*0.74,-H*0.72,d*0.52,7,0.015*q);for(const a of[-1,1]){lamp(a*x,H*0.1,Math.min(r,W*0.43),d*0.16,d*0.86,shadeHex(CAB,1.05));tb([[a*x-W*0.2,-H*0.4,d*0.35],[a*x-W*0.24,-H*0.1,d*0.45]],rr*0.8,0,GY);tb([[a*x+W*0.2,-H*0.4,d*0.35],[a*x+W*0.24,-H*0.1,d*0.45]],rr*0.8,0,GY);cy([a*x,H*0.7,d*0.5],[a*x,H*0.95,d*0.5],rr*1.3,GY,10);tb([[a*x,-H*0.3,0.03],[a*x*0.6,-H*0.2,d*0.1],[a*x*0.8,0,d*0.25]],0.012*q,0.04,'#1e1e1c',6);}
    hu([[d*0.05,W*0.13,-H*0.35,H*0.55],[d*0.5,W*0.12,-H*0.35,H*0.35]],0.03,0.03,lo);X.frame(-W*0.09,W*0.09,-H*0.1,H*0.25,0.02,0.02*q,d*0.48,d*0.54,hi);for(const a of[-1,0,1])X.box(a*W*0.2-W*0.07,a*W*0.2+W*0.07,-H*0.86,-H*0.8,d*0.54,d*0.56,BK);}
  else{ // 縦の棒の奥に灯り：面取りの殻に四角い口
    S.base(W*0.7);hu([[0,W*0.94,-H*0.96,H*0.9],[d*0.5,W*0.96,-H*0.98,H*0.8],[d*0.84,W*0.86,-H*0.9,H*0.5],[d*0.9,W*0.8,-H*0.84,H*0.42]],0.07*q,0.06*q,body);X.frame(-W*0.72,W*0.72,-H*0.5,H*0.34,0.04*q,0.05*q,d*0.86,d*0.98,hi);X.pan(-W*0.66,W*0.66,-H*0.44,H*0.28,0.03*q,d*0.86,d*0.905,BK);for(const [a,cc] of[[-0.4,'#3fae62'],[0.36,'#3a6ad8']]){X.ring(X.ci(a*W,-H*0.08,H*0.3,16),X.ci(a*W,-H*0.08,H*0.22,16),d*0.9,d*0.95,GY);X.poly(X.ci(a*W,-H*0.08,H*0.23,16),d*0.9,d*0.93,cc,{em:1,glow:0.5},0.85);X.poly(X.ci(a*W-H*0.07,0,H*0.05,8),d*0.93,d*0.936,'#fff',{em:1,glow:0.7});}
    for(const a of[-0.62,-0.16,0.12,0.6])tb([[a*W,H*0.36,d*0.9],[a*W,H*0.32,d*1.08],[a*W*0.96,-H*0.5,d*1.08],[a*W*0.96,-H*0.54,d*0.9]],rr*0.85,0.04,hi);X.bolts(-W*0.7,-H*0.72,W*0.7,-H*0.72,d*0.9,6,0.015*q);const Y=pkit((u,v,o)=>S.F(u,H*0.86-v*0.5,d*0.5*(0)+v*1.0+0.02),c.out);X.bar([-W*0.5,H*0.45,d*0.87],[W*0.5,H*0.45,d*0.87],0.012,'#4a3c20');for(const a of[-1,1])cy([a*W*0.9,0,d*0.3],[a*W*1.05,0,d*0.3],rr*1.6,GY,10);}};
/* ---- 21 レンズの付いた箱カメラ ---- */
SPB.cb=c=>{const {k,w,h,d,lv,W,H,body,lo,hi}=c,{CH,GY,DK,BK,RD}=W4,S=spFace(c),{X,cy,tb,hu}=S,q=h/0.5;S.base(W*0.62);const c1=0.06*q;
  const shell=(w0,y0,y1,o0,o1,x)=>{const m=(y0+y1)/2;hu([[o0,w0*0.9,m+(y0-m)*0.9,m+(y1-m)*0.9,x],[o0+0.04*q,w0,y0,y1,x],[o1-0.03*q,w0,y0,y1,x],[o1,w0*0.96,m+(y0-m)*0.96,m+(y1-m)*0.96,x]],c1,c1*0.8,body);};
  const mouth=(u0,u1,v0,v1,o)=>{X.frame(u0,u1,v0,v1,0.045*q,0.05*q,o-0.01,o+0.09*q,hi);X.pan(u0+0.02*q,u1-0.02*q,v0+0.02*q,v1-0.02*q,0.03*q,o-0.01,o+0.004,'#0e1218');};
  if(k==='cb_one'){shell(W,-H,H*0.84,0,d*0.88);mouth(-W*0.82,W*0.82,-H*0.74,H*0.58,d*0.88);spLens(S,0,-H*0.08,d*0.93,Math.min(W,H)*0.44);skin(c.out,S.F,[[H*0.8,1],[H*0.96,0.9],[H*1.1,0.5]].map(([y,s])=>X.ci(0,0,W*0.3*s,12).map(([a,b])=>[a,y,d*0.5+b])),RD,1,{em:1,glow:0.2});for(const a of[-1,1]){X.bolt(a*W*0.84,H*0.7,d*0.88,0.014*q);X.bolt(a*W*0.84,-H*0.86,d*0.88,0.014*q);cy([a*W*0.96,-H*0.1,d*0.4],[a*W*1.12,-H*0.1,d*0.4],0.07*q,GY,12);cy([a*W*1.12,-H*0.1,d*0.4],[a*W*1.18,-H*0.1,d*0.4],0.04*q,DK,10);}}
  else if(k==='cb_two'){ // 縦に二つ目。横に小さな箱と取っ手
    shell(W*0.62,-H,H,0,d*0.9,-W*0.34);mouth(-W*0.34-W*0.52,-W*0.34+W*0.52,-H*0.86,H*0.86,d*0.9);for(const a of[-1,1])spLens(S,-W*0.34,a*H*0.42,d*0.95,Math.min(W*0.42,H*0.36),a>0?'#2f74b8':'#3a5ad0');X.bar([-W*0.84,0,d*0.94],[W*0.16,0,d*0.94],0.02*q,lo);shell(W*0.32,-H*0.9,H*0.5,d*0.1,d*0.72,W*0.6);X.frame(W*0.4,W*0.8,-H*0.2,H*0.34,0.03*q,0.025*q,d*0.71,d*0.76,hi);X.pan(W*0.43,W*0.77,-H*0.16,H*0.3,0.02*q,d*0.71,d*0.725,'#2a6a9a',{em:1,glow:0.25});X.bolts(W*0.42,-H*0.6,W*0.78,-H*0.6,d*0.72,3,0.014*q);tb([[-W*0.6,H,d*0.25],[-W*0.6,H*1.22,d*0.28],[-W*0.6,H*1.22,d*0.6],[-W*0.6,H,d*0.63]],0.018*q,0.04*q,GY);for(const o of[0.25,0.6])cy([-W*0.98,H*0.6,d*o],[-W*0.94,H*0.6,d*o],0.02*q,GY,8);cy([W*0.6,H*0.46,d*0.4],[W*0.6,H*0.8,d*0.4],0.05*q,DK,12);}
  else{ // 角ばった枠の棒で守ったカメラ。横に丸い樽
    shell(W*0.6,-H*0.9,H*0.7,0,d*0.62,-W*0.3);X.pan(-W*0.84,W*0.24,-H*0.74,H*0.54,0.04*q,d*0.62,d*0.63,'#0e1218');spLens(S,-W*0.5,-H*0.06,d*0.7,Math.min(W*0.3,H*0.36));spLens(S,W*0.02,H*0.1,d*0.68,Math.min(W*0.2,H*0.24),'#5a8ad8');for(const x of[-0.86,-0.18,0.28])tb([[x*W,-H*0.86,d*0.1],[x*W,-H*0.86,d*0.98],[x*W,H*0.7,d*0.98],[x*W,H*0.98,d*0.7],[x*W,H*0.98,d*0.1]],0.026*q,0.05*q,hi);for(const y of[-0.6,0.62])tb([[-W*0.86,y*H,d*0.98],[W*0.28,y*H,d*0.98]],0.022*q,0,hi);skin(c.out,S.F,[[-H*0.8,0.7],[-H*0.66,1],[H*0.7,1],[H*0.86,0.7]].map(([y,s])=>X.rr(-W*0.28*s,W*0.28*s,-d*0.3*s,d*0.3*s,0.06*q).map(([a,b])=>[W*0.66+a,y,d*0.5+b])),shadeHex(CAB,1.14));for(const y of[-0.5,0.5])X.bolt(W*0.66,y*H,d*0.8,0.016*q);X.bar([W*0.5,0,d*0.806],[W*0.82,0,d*0.806],0.014*q,lo);}
  tb([[W*0.3,-H*0.6,0.04],[W*0.5,-H*1.02,0.07],[W*0.1,-H*1.04,d*0.2]],0.014*q,0.05,'#1e1e1c',6);};
/* ---- 22 並んだ取っ手と吊り輪 ---- */
SPB.hr=c=>{const {k,w,h,d,lv,W,H,body,lo,hi,T,K}=c,{CH,GY,DK}=W4,n=[2,3,4][lv],p=w/n,rr=0.02+0.005*lv;K.pan(-W-0.03,W+0.03,-H*0.5,H*0.5,0.03,0,0.02,lo,null,0.98);K.bolts(-W,-H*0.36,W,-H*0.36,0.02,n*3+1,0.012);K.bolts(-W,H*0.36,W,H*0.36,0.02,n*3+1,0.012);
  for(let q=0;q<n;q++){const u=-W+p*(q+0.5),a=p*0.34;
    if(k==='hr_grip'){for(const e of[-1,1]){K.pan(u+e*a-0.05,u+e*a+0.05,-0.06,0.06,0.02,0.015,0.04,body);for(const b of[-0.036,0.036])K.bolt(u+e*a,b,0.04,0.011);T.cyl([u+e*a,0,0.03],[u+e*a,0,0.07],rr*1.6,GY,12);}T.sw([[u-a,0,0.04],[u-a,0,d],[u+a,0,d],[u+a,0,0.04]],rr,0.06,'#8f9aa8',10);for(const e of[-0.5,-0.25,0,0.25,0.5])T.cyl([u+a*e*1.0-0.02,0,d],[u+a*e+0.02,0,d],rr*1.25,DK,10);}
    else if(k==='hr_eye'){const R=Math.min(a*0.7,d*0.55);K.pan(u-R*1.1,u+R*1.1,-H*0.42,H*0.42,0.04,0.015,0.05,body,null,0.94);for(const e of[-1,1])for(const b of[-1,1])K.bolt(u+e*R*0.8,b*H*0.28,0.05,0.016);T.cyl([u-R*0.5,0,0.07],[u+R*0.5,0,0.07],rr*2.2,GY,14);const P=[];for(let i=0;i<=20;i++){const t=i/20*6.2832;P.push([u,-Math.cos(t)*0.0-R*0.9+Math.cos(t)*R,0.09+Math.sin(t)*R*0.16+(1-Math.cos(t))*R*0.14]);}const Q=[];for(let i=0;i<=20;i++){const t=i/20*6.2832;Q.push([u+Math.sin(t)*R*0.85,-R*0.8+Math.cos(t)*R*0.95,0.1+(1-Math.cos(t))*0.03]);}T.sw(Q,rr*1.25,0,q%2?GY:CH,9);}
    else{K.frame(u-a*1.15,u+a*1.15,-H*0.44,H*0.44,0.05,0.035,0.015,0.05,hi);K.pan(u-a*1.08,u+a*1.08,-H*0.4,H*0.4,0.04,0.015,0.024,shadeHex(CAB,0.45));T.sw([[u-a*0.75,H*0.26,0.03],[u-a*0.75,H*0.26,0.06],[u-a*0.75,-H*0.22,0.075],[u+a*0.75,-H*0.22,0.075],[u+a*0.75,H*0.26,0.06],[u+a*0.75,H*0.26,0.03]],rr,0.05,body,9);T.cyl([u-a*0.95,H*0.26,0.04],[u+a*0.95,H*0.26,0.04],rr*1.2,GY,10);for(const e of[-1,1])K.bolt(u+e*a*1.1,H*0.4,0.05,0.01);}}};
/* ---- 23 丸い板の探知機 ---- */
SPB.dt=c=>{const {out,k,w,lv,body,lo,hi,T,K}=c,{CH,GY,DK,BK,RD}=W4,S=spStand(c),{G,tb,cy}=S,R=w/2,q=R/0.45;
  S.foot(0,0.15*q,0.15*q);cy([0,0.03,0],[0,0.1*q,0],0.14*q,body,18);cy([0,0.1*q,0],[0,0.14*q,0],0.17*q,lo,18);for(let m=0;m<8;m++)cy([Math.cos(m*0.785)*0.15*q,0.14*q,Math.sin(m*0.785)*0.15*q],[Math.cos(m*0.785)*0.15*q,0.16*q,Math.sin(m*0.785)*0.15*q],0.014*q,GY,6);
  const disc=(y,r,z,x0)=>{const ci=(s,x)=>K.ci(0,0,r*s,28).map(([a,b])=>[x0+x,y+b,z+a]);skin(out,G,[ci(0.9,-0.075*q),ci(1,-0.045*q),ci(1,0.03*q),ci(0.93,0.06*q)],body);skin(out,G,[ci(1.015,-0.012*q),ci(1.015,0.006*q)],lo);const E=pkit((u,v,o)=>G(x0+0.06*q+o,y+v,z+u),out);E.ring(E.ci(0,0,r*0.8,26),E.ci(0,0,r*0.76,26),0,0.012*q,lo);E.poly(E.ci(0,0,r*0.14,14),0,0.03*q,hi,null,0.85);E.bolt(0,0,0.03*q,0.02*q);for(const [a,b] of[[-0.42,0.36],[0.42,0.3],[-0.36,-0.42],[0.4,-0.4],[0,0.58]]){E.poly(E.ci(a*r,b*r,r*0.07,10),0,0.02*q,lo);E.bolt(a*r,b*r,0.02*q,0.013*q);}E.bar([-r*0.3,r*0.1,0.004],[-r*0.5,r*0.02,0.004],0.012*q,'#4a3c20');E.bar([r*0.14,-r*0.5,0.004],[r*0.3,-r*0.56,0.004],0.012*q,'#4a3c20');
    const B=pkit((u,v,o)=>G(x0-0.075*q-o,y+v,z+u),out);B.pan(-r*0.34,r*0.34,-r*0.5,r*0.2,0.05*q,0,0.12*q,lo,null,0.88);for(let m=0;m<4;m++)B.box(-r*0.26,r*0.26,-r*0.4+m*r*0.13,-r*0.35+m*r*0.13,0.12*q,0.135*q,DK);B.bolt(-r*0.28,r*0.12,0.12*q,0.014*q);B.bolt(r*0.28,r*0.12,0.12*q,0.014*q);};
  if(k==='dt_disc'){const y=0.22*q+R;for(const s of[-1,1])tb([[-0.04*q,0.12*q,s*0.1*q],[-0.1*q,0.3*q,s*0.11*q],[-0.12*q,y-R*0.2,s*0.08*q]],0.028*q,0.05*q,GY);cy([-0.03*q,0.14*q,0],[-0.03*q,y-R*0.8,0],0.07*q,body,14);disc(y,R,0,0);tb([[-0.16*q,y-R*0.3,0.04],[-0.28*q,y-R*0.6,0.05],[-0.2*q,0.08*q,0.1*q]],0.014*q,0.06*q,'#1e1e1c',7);}
  else{const y=0.3*q+R*0.62;cy([-0.05*q,0.14*q,0],[-0.05*q,y,0],0.06*q,GY,14);cy([-0.14*q,y,-R*0.75],[-0.14*q,y,R*0.75],0.05*q,body,12);for(const s of[-1,1]){disc(y,R*0.6,s*R*0.68,0);}cy([-0.05*q,y,0],[-0.05*q,y+R*0.7,0],0.02*q,DK,8);S.ball([-0.05*q,y+R*0.74,0],0.05*q,RD,{em:1,glow:0.3});}};
/* ---- 24 垂れた金網 ---- */
SPB.nt=c=>{const {k,w,h,d,lv,W,H,body,lo,hi,T,K,M,out}=c,{CH,GY,DK,OR}=W4,s1='#6b6f76',s2='#4c5056';let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  // 上の巻き取りの筒と受け
  for(const e of[-1,1]){K.pan(e*W*0.86-0.07,e*W*0.86+0.07,H-0.2,H+0.06,0.03,0,0.03,DK);for(const v of[H-0.15,H+0.01])K.bolt(e*W*0.86,v,0.03,0.014);T.ext(e*W*0.86-0.04,e*W*0.86+0.04,[[H-0.14,0.02],[H+0.02,0.02],[H+0.02,d*0.8],[H-0.1,d*0.8]],body,0.01);}
  T.cyl([-W-0.05,H-0.04,d*0.7],[W+0.05,H-0.04,d*0.7],d*0.22,body,16);for(const e of[-1,1]){T.cyl([e*(W+0.05),H-0.04,d*0.7],[e*(W+0.12),H-0.04,d*0.7],d*0.3,GY,16);T.cyl([e*(W+0.12),H-0.04,d*0.7],[e*(W+0.15),H-0.04,d*0.7],d*0.16,DK,12);}for(let m=0;m<=5;m++)T.cyl([-W+w*m/5-0.02,H-0.04,d*0.7],[-W+w*m/5+0.02,H-0.04,d*0.7],d*0.26,m%2?OR:lo,14);
  const at=(u,t)=>{const a=u/W;return[u*(1-0.14*t)+Math.sin(t*5+a*2)*0.02*w,H-0.1-t*(h-0.14),d*(0.72+0.3*Math.sin(t*3.1)+0.07*Math.sin(a*6+t*8))];};
  if(k==='nt_mesh'){const nx=[5,7,9][lv],ny=Math.round(nx*h/w*0.95),bw=w/nx*0.3;
    const strip=(P,hw,hz,o,col)=>skin(out,M,P.map(([u,v,z])=>hz?[[u-hw,v,z+o],[u-hw,v,z+o+0.014],[u+hw,v,z+o+0.014],[u+hw,v,z+o]]:[[u,v-hw,z+o],[u,v-hw,z+o+0.014],[u,v+hw,z+o+0.014],[u,v+hw,z+o]]),col);
    const E=[];for(let i=0;i<=nx;i++)E.push(i===nx?1:0.72+rn()*0.28);for(let i=0;i<=nx;i++){const u=-W+w*i/nx,e=E[i],P=[];for(let j=0;j<=ny;j++){if(j/ny>e)break;const p=at(u,j/ny);P.push([p[0],p[1],p[2]+(((i+j)%2)?0.012:-0.004)]);}strip(P,bw/2,1,0,i%3?s1:s2);const p=P[P.length-1];K.pan(p[0]-bw*0.8,p[0]+bw*0.8,p[1]-bw*1.2,p[1]+0.01,0.01,p[2]-0.012,p[2]+0.03,i%2?s1:GY);K.bolt(p[0],p[1]-bw*0.5,p[2]+0.03,0.01);}
    for(let j=1;j<ny;j++){const t=j/ny;let P=[];const fl=()=>{if(P.length>1)strip(P,bw/2,0,0,j%3?s2:s1);P=[];};for(let i=0;i<=nx;i++){if(t>E[i]){fl();continue;}const p=at(-W+w*i/nx,t);P.push([p[0],p[1],p[2]+(((i+j)%2)?-0.004:0.012)]);}fl();}
    for(let m=0;m<6+lv*3;m++){const p=at(-W+w*Math.floor(rn()*(nx+1))/nx,Math.floor(rn()*ny*0.7)/ny);K.bolt(p[0],p[1],p[2]+0.026,0.016);}
    // 片側の太い縁の鎖
    for(let j=0;j<ny*1.3;j++){const t=j/(ny*1.3)*0.96,p=at(W*0.98,t);K.pan(p[0]-bw*0.6,p[0]+bw*0.6,p[1]-h/ny*0.3,p[1]+h/ny*0.22,0.012,p[2]-0.01,p[2]+0.045,j%2?CH:GY,null,0.9);}}
  else{const n=[6,9,13][lv],m=Math.round(h/0.09),r=0.032;for(let i=0;i<n;i++){const u=-W+w*(i+0.5)/n,e=0.75+rn()*0.25;for(let j=0;j<m*e;j++){const p=at(u,j/m);if(j%2)K.ring(K.rr(p[0]-r,p[0]+r,p[1]-0.062,p[1]+0.062,r,3),K.rr(p[0]-r*0.5,p[0]+r*0.5,p[1]-0.044,p[1]+0.044,r*0.5,3),p[2]-0.009,p[2]+0.009,i%3?s1:CH);else K.box(p[0]-0.009,p[0]+0.009,p[1]-0.062,p[1]+0.062,p[2]-0.03,p[2]+0.03,s2);}const p=at(u,(Math.ceil(m*e)-1)/m);T.cyl([p[0],p[1]-0.13,p[2]],[p[0],p[1]-0.045,p[2]],0.042,i%2?GY:OR,10);}}};
/* ---- 25 緑の機器の箱 ---- */
SPB.gb=c=>{const {k,w,h,d,lv,W,H,body,lo,hi,T,K}=c,{CH,GY,DK,BK,AM}=W4,g='#74907c',gh='#8aa692',gl='#57705f',q=h/0.6;
  const box=(u0,u1,v0,v1,o0,o1)=>{const m=0.05*q;T.ext(u0,u1,[[v0,o0],[v0,o1-m],[v0+m,o1],[v1-m,o1],[v1,o1-m],[v1,o0]],g,m*0.8);};
  if(k==='gb_small'){const n=[1,2,4][lv],p=w/n,hh=H;for(let m=0;m<n;m++){const u=-W+p*(m+0.5),a=Math.min(p*0.4,h*0.36);K.pan(u-a*1.15,u+a*1.15,-hh,hh*0.96,0.03,0,0.025,lo);for(const e of[-1,1])for(const f of[-0.88,0.86])K.bolt(u+e*a,f*hh,0.025,0.013);box(u-a,u+a,-hh*0.74,hh*0.8,0.02,d*0.8);K.pan(u-a*0.7,u+a*0.7,-hh*0.2,hh*0.6,0.02,d*0.79,d*0.86,gh,null,0.9);K.bolts(u-a*0.5,hh*0.46,u+a*0.5,hh*0.46,d*0.86,2,0.011);K.box(u-a*0.4,u+a*0.4,hh*0.06,hh*0.12,d*0.86,d*0.87,BK);K.poly(K.ci(u,-hh*0.46,a*0.26,12),d*0.79,d*0.92,GY);K.poly(K.ci(u,-hh*0.46,a*0.15,10),d*0.92,d*0.95,DK);T.sw([[u,-hh*0.7,d*0.45],[u,-hh*1.02,d*0.4],[u+a*0.2,-hh*1.1,0.02]],0.018*Math.max(0.8,q),0.04,'#1e1e1c',7);T.cyl([u,-hh*0.86,d*0.43],[u,-hh*0.72,d*0.45],0.03*Math.max(0.8,q),GY,10);for(const e of[-1,1])K.pan(u+e*a*1.02-0.015,u+e*a*1.02+0.015,-hh*0.1,hh*0.3,0.005,d*0.2,d*0.5,gl);}}
  else{ // 大きなひだの箱：縦の溝・角の金具・受けの台
    T.ext(-W*0.6,W*0.6,[[-H-0.08,0],[-H-0.08,d*0.7],[-H+0.02,d*0.8],[-H+0.02,0]],body,0.02);K.bolts(-W*0.5,-H-0.03,W*0.5,-H-0.03,d*0.74,4,0.016);const us=W*0.12;box(-W,us-0.012,-H,H,0,d*0.86);const n=3+lv;for(let m=0;m<n;m++){const a=us+0.012+(W-us)*m/n,b=us+(W-us)*(m+1)/n;box(a,b-0.01,-H,H,0,d);}K.box(us-0.02,W*0.98,-H*0.96,H*0.96,0,d*0.84,gl);
    K.pan(-W*0.86,us-W*0.14,-H*0.7,H*0.72,0.05*q,d*0.85,d*0.92,gh,null,0.94);T.rim(-W*0.8,us-W*0.2,-H*0.62,H*0.64,d*0.92,0.016);K.pan(-W*0.6,-W*0.2,H*0.1,H*0.36,0.02,d*0.92,d*0.94,AM);K.box(-W*0.5,-W*0.3,H*0.2,H*0.25,d*0.94,d*0.945,BK);K.grip(-W*0.6,-H*0.3,-W*0.2,-H*0.3,d*0.92,0.06*q,0.02*q,gl);for(const e of[-1,1])for(const f of[-1,1]){K.pan(e*W*0.92-0.07*q,e*W*0.92+0.07*q,f*H*0.88-0.07*q,f*H*0.88+0.07*q,0.02,d*0.8,(e>0?d:d*0.86)+0.025,gl);K.bolt(e*W*0.92,f*H*0.88,(e>0?d:d*0.86)+0.025,0.02);}
    T.sw([[-W*0.7,-H*0.9,d*0.3],[-W*0.8,-H*1.15,d*0.3],[-W*0.5,-H*1.25,0.02]],0.03*q,0.06,'#1e1e1c',8);T.sw([[-W*0.56,-H*0.9,d*0.4],[-W*0.64,-H*1.2,d*0.36],[-W*0.36,-H*1.3,0.02]],0.022*q,0.06,'#8a4a2a',8);}};
/* ---- 26 格子の通気口 ---- */
SPB.gv=c=>{const {k,w,h,d,lv,W,H,body,lo,hi,T,K,out,M}=c,{CH,GY,DK,BK}=W4,o=d*0.5,t=0.03+0.012*lv;
  if(k==='gv_slant'){const s=h*0.5,P=[[-W,-H],[W-s,-H],[W,H],[-W+s,H]],sc=(m)=>P.map(([u,v])=>[u*(1-m*2/w),v*(1-m*2/h)]);K.ring(P,sc(t*2),0,d,body);K.ring(P.map(([u,v])=>[u*1.02,v*1.05]),P,0,d*0.4,hi);K.poly(sc(t*1.6),0,0.02,BK);const n=Math.round(w/0.13);for(let m=0;m<=n;m++){const u=-W+t*2.5+(w-s-t*5)*m/n;skin(out,M,[[-H+t*2,0],[H-t*2,s*(1-t*4/h)]].map(([v,x])=>[[u+x-0.012,v,d*0.45],[u+x-0.016,v,d*0.72],[u+x+0.01,v,d*0.8],[u+x+0.014,v,d*0.45]]),m%4===3?lo:hi);}for(const v of[-0.28,0.3])K.bar([-W+s*(v+1)/2+t*2,v*H,d*0.78],[W-s*(1-v)/2-t*2,v*H,d*0.78],0.026,hi);K.bolts(-W+t*1.4,-H+t*0.9,W-s-t,-H+t*0.9,d,G8(w),0.013);K.bolts(-W+s+t,H-t*0.9,W-t*1.4,H-t*0.9,d,G8(w),0.013);}
  else if(k==='gv_grid'){K.frame(-W,W,-H,H,0.06,t*2,0,d,body);K.frame(-W-0.03,W+0.03,-H-0.03,H+0.03,0.08,0.05,0,d*0.4,lo);K.pan(-W+t,W-t,-H+t,H-t,0.04,0,0.02,BK);const n=Math.max(3,Math.round(h/0.06));for(let m=0;m<n;m++){const v=-H+t*2+(h-t*4)*(m+0.5)/n;skin(out,M,[-W+t*1.8,W-t*1.8].map(u=>[[u,v-0.014,d*0.36],[u,v-0.006,d*0.4],[u,v+0.018,0.04],[u,v+0.01,0.03]]),'#3a3f44');}for(const a of[-0.34,0,0.34]){T.cyl([a*w*0.9,-H+t,d*0.74],[a*w*0.9,H-t,d*0.74],0.017+0.004*lv,GY,8);}for(const a of[-0.3,0.02,0.32])T.cyl([-W+t,a*h*0.95,d*0.84],[W-t,a*h*0.95,d*0.84],0.017+0.004*lv,CH,8);T.rim(-W+t,W-t,-H+t,H-t,d,0.014);for(const e of[-1,1])T.hinge(-W-0.02,e*H*0.6,d*0.4);T.latch(W+0.0,0,d*0.9);}
  else{const n=[4,7,11][lv],p=(w-0.1)/n;K.pan(-W,W,-H,H,0.04,0,d*0.5,body,null,0.97);for(let m=0;m<n;m++){const u=-W+0.05+p*(m+0.5),a=p*0.3;K.frame(u-a-0.016,u+a+0.016,-H*0.56,H*0.56,0.03,0.022,d*0.49,d*0.74,hi);K.pan(u-a,u+a,-H*0.5,H*0.5,0.025,d*0.49,d*0.52,BK);for(const v of[-0.2,0.2])K.box(u-a,u+a,v*H-0.008,v*H+0.008,d*0.52,d*0.62,lo);}K.bolts(-W+0.05,-H*0.8,W-0.05,-H*0.8,d*0.5,n+1,0.013);K.bolts(-W+0.05,H*0.8,W-0.05,H*0.8,d*0.5,n+1,0.013);}};
function G8(w){return Math.max(4,Math.round(w/0.18));}
/* ==== 画像からパーツ その3（作者の砂漠の車両と歩く戦車の絵16枚 IMG_1330〜1347。2026-12-19） ====
   1〜9 砲塔9種類（仕組みは「その2」の砲塔と同じ） */
const T9N={w_t9tile:['瓦装甲の長砲身','t9tile',{r:850,d:80,p:170,f:0.17,v:820,s:0.0035,k:'he'},6.5],w_t9boat:['長い舟の双連砲','t9boat',{r:600,d:24,p:85,f:1.4,v:800,s:0.005,k:'ac'},5.5],w_t9wrail:['白い長いレール砲','t9wrail',{r:1300,d:115,p:310,f:0.07,v:2900,s:0.002,k:'rail'},8],w_t9arms:['赤い腕の二連筒','t9arms',{r:750,d:48,p:115,f:0.32,v:130,s:0,k:'missile'},6],
  w_t9smoke:['発煙筒の丸砲塔','t9smoke',{r:750,d:65,p:145,f:0.25,v:780,s:0.004,k:'he'},6],w_t9disc:['円盤の首の砲塔','t9disc',{r:600,d:32,p:95,f:0.8,v:800,s:0.005,k:'ac'},5.5],w_t9cloth:['布張りの太砲','t9cloth',{r:650,d:105,p:145,f:0.12,v:480,s:0.006,k:'he'},7],w_t9pods:['両箱の機関砲','t9pods',{r:650,d:26,p:90,f:1.2,v:850,s:0.004,k:'ac'},5],w_t9eye:['双眼の箱の頭','t9eye',{r:550,d:20,p:75,f:1.8,v:800,s:0.006,k:'ac'},6.5]};
for(const [k,[n,fn,st,wt]] of Object.entries(T9N)){T8N[k]=T9N[k];ITEMS[k]={tab:'武装',name:n,cat:'屋外',w:2,d:2,col:'#b89a5a',wt,pw:1,cf:0,wsz:1,t8:1,turn:{fn,anim:'turret'}};WSTAT[k]=st;ELEVOK.add(fn);EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'cannon'],{name:n,w:k});if(JOBS.gunner&&!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);}
const t9Rn=s=>{let k=s;return()=>(k=(k*16807)%2147483647)/2147483647;};
// 平らな面 K の四角の中に細部をちらす。av＝避ける四角 [u0,u1,v0,v1]
function t9Bits(G,K,u0,u1,v0,v1,n,seed,C,z,av){const rn=t9Rn(seed);n=G.nb(n);z=z||0.8;for(let q=0;q<n;q++){const u=u0+(u1-u0)*(q+0.2+rn()*0.6)/n,v=v0+(v1-v0)*(0.1+rn()*0.8);if((av||[]).some(a=>u>a[0]-0.08&&u<a[1]+0.08&&v>a[2]-0.05&&v<a[3]+0.05))continue;t8Bit(G,K,u,v,z,rn,C);}}
// 屋根の機関銃（受けの箱・弾の箱・砲身の冷やす穴・先の膨らみ）
function t9Mg(G,x,y,z,s,C,l){const {DK,GY}=W4,g='#565c62';G.cy([x,y-0.1*s,z],[x,y,z],0.05*s,C.lo,10);G.hu([[x-0.2*s,0.045*s,y,y+0.1*s],[x+0.16*s,0.045*s,y,y+0.1*s]],0.015,0.015,g,z);G.hu([[x-0.1*s,0.05*s,y-0.06*s,y+0.07*s],[x+0.08*s,0.05*s,y-0.06*s,y+0.07*s]],0.012,0.012,C.lo,z-0.1*s);G.la([[x+0.15*s,0.034*s],[x+0.42*s,0.03*s]],y+0.05*s,z,g,10);for(let q=0;q<4;q++)G.la([[x+(0.18+q*0.06)*s,0.042*s],[x+(0.205+q*0.06)*s,0.042*s]],y+0.05*s,z,DK,10);const e=x+(l||0.9)*s;G.la([[x+0.4*s,0.018*s],[e,0.015*s]],y+0.05*s,z,g,8);G.la([[e-0.03*s,0.027*s],[e+0.05*s,0.027*s]],y+0.05*s,z,DK,10);G.tb([[x-0.18*s,y+0.07*s,z],[x-0.27*s,y+0.07*s,z],[x-0.27*s,y-0.02*s,z]],0.013*s,0.02,DK,6);}
// 縦の帯とボルトの付いた角丸の箱
function t9Bx(G,x0,x1,w,y0,y1,z,col,bc,n,r){r=r||0.06;const d=x1>x0?1:-1;G.hu([[x0,w*0.86,y0+r*0.5,y1-r*0.5],[x0+d*0.035,w,y0,y1],[x1-d*0.035,w,y0,y1],[x1,w*0.86,y0+r*0.5,y1-r*0.5]],r,r*0.8,col,z);for(let q=0;q<n;q++){const x=x0+(x1-x0)*(q+0.5)/n;G.hu([[x-0.016,w+0.012,y0-0.012,y1+0.012],[x+0.016,w+0.012,y0-0.012,y1+0.012]],r,r*0.8,bc,z);}}
// 口の並んだ筒：外の輪・奥の黒
function t9Bore(G,x,y,z,r,col,cy,n){G.la([[x-0.02,r*0.95],[x,r*1.06],[x+0.03,r*1.06],[x+0.045,r*0.95]],y,z,cy,n||14);const F=G.fr(x+0.046);F.ring(F.ci(z,y,r*0.93,n||14),F.ci(z,y,r*0.66,n||14),0,0.014,col);F.poly(F.ci(z,y,r*0.68,n||14),0,0.005,W4.BK);}
// 丸い灯り：太い縁・奥のレンズ・光
function t9Eye(G,x,y,z,r,gl,C){const F=G.fr(x);F.ring(F.ci(z,y,r*1.18,18),F.ci(z,y,r*0.84,18),-0.02,0.03,C.lo);F.poly(F.ci(z,y,r*0.86,18),-0.01,0.004,'#2a3036');F.poly(F.ci(z,y,r*0.64,16),0.004,0.01,gl,{em:1,glow:0.3});F.poly(F.ci(z-r*0.2,y+r*0.22,r*0.2,8),0.01,0.013,'#e0f0fc',{em:1,glow:0.5});}
// 1 瓦装甲の長砲身（絵 1338）
TURNFN.t9tile=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.35,0.62),{BK,DK,GY}=W4,hp=shadeHex(CAB,1.28);
  R.cy([0,0.11,0],[0,0.25,0],0.6,C.gd,26);t8Foot(R,0.62,0.12,0.26,C);
  const Q=[[0.84,[[0.3,0.4],[0.42,0.5],[0.4,0.68],[0.26,0.78]]],[0.6,[[0.42,0.28],[0.6,0.46],[0.52,0.84],[0.34,0.95]]],[0.1,[[0.46,0.24],[0.66,0.42],[0.58,0.94],[0.36,1.09]]],[-0.7,[[0.46,0.24],[0.66,0.42],[0.58,0.92],[0.36,1.06]]],[-1.3,[[0.42,0.28],[0.6,0.42],[0.52,0.78],[0.34,0.88]]],[-1.44,[[0.36,0.34],[0.5,0.45],[0.44,0.68],[0.28,0.76]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.36,-0.3,-0.95],[[0.6,-1.2,0,0.85,12],[0.5,-1.2,2,0.12,12],[0.4,-1.2,2,0.85,9]]);t8Gr2(R,Q,2,0.5,-1.2,9,14,C);
  // 前の口：庇のついた暗い穴から砲が出る
  R.la([[0.66,0.3],[0.86,0.3],[0.9,0.27]],0.62,0,C.hi,24);R.la([[0.86,0.25],[0.906,0.25]],0.62,0,BK,22);R.hu([[0.5,0.34,0.84,0.97],[0.86,0.3,0.84,0.95],[0.98,0.2,0.85,0.91]],0.05,0.03,C.hi);{const T=R.tp(0.955);T.bolts(0.6,-0.24,0.6,0.24,0,5,0.016);T.bolts(0.8,-0.2,0.8,0.2,0,4,0.016);}
  for(const s of[-1,1]){R.tb([[0.86,0.46,s*0.24],[1.06,0.52,s*0.17],[1.1,0.6,s*0.12]],0.03,0.05,DK);}
  // 横の瓦の箱：前は斜めの大きな板、あとは2段の箱。間に暗いすき間と管
  for(const s of[-1,1]){R.hu([[0.5,0.04,0.36,0.82],[-1.2,0.04,0.36,0.8]],0.02,0.02,DK,s*0.62);
    R.fa([[0.8,[[0.05,0.46],[0.08,0.5],[0.08,0.66],[0.04,0.72]]],[0.68,[[0.12,0.38],[0.16,0.44],[0.15,0.78],[0.1,0.84]]],[0.36,[[0.12,0.36],[0.17,0.42],[0.16,0.8],[0.1,0.86]]],[0.32,[[0.1,0.4],[0.14,0.45],[0.13,0.76],[0.08,0.82]]]],C.c,s*0.6);{const K=R.sd(s,0.765);for(let q=0;q<4;q++)K.bar([0.42+q*0.055,0.48,0.002],[0.5+q*0.055,0.7,0.002],0.01,C.dk);K.bolts(0.4,0.46,0.64,0.46,0,3,0.016);K.bolts(0.4,0.77,0.62,0.77,-0.01,3,0.016);}
    let x=0.3;for(let q=0;q<5;q++){const w=[0.24,0.34,0.32,0.3,0.28][q],g=[0.06,0.02,0.06,0.02,0][q],zi=x>-0.75?0:(-0.75-x)*0.16;for(const [a,b] of[[0.35,0.585],[0.6,0.83]]){const y=a-(q>3?0.0:0),o=0.7-zi+(q%2?0.012:0);t9Bx(R,x,x-w,0.075,y,b-(q>3?0.05:0),s*o,(q+(a>0.5?1:0))%3?C.c:C.hi,C.lo,0,0.03);const K=R.sd(s,o+0.075);K.bolts(x-0.04,b-0.05-(q>3?0.05:0),x-w+0.04,b-0.05-(q>3?0.05:0),0,2,0.015);K.bolts(x-0.04,a+0.04,x-w+0.04,a+0.04,0,2,0.015);if(q%2===(a>0.5?1:0))R.lid(K,x-w/2,(a+b)/2-0.02,w*0.5,0.1,C.hi,1);else K.box(x-w*0.7,x-w*0.35,(a+b)/2-0.02,(a+b)/2+0.015,0,0.02,C.lo);}x-=w+g;if(g>0.05){R.tb([[x+g/2,0.34,s*0.74],[x+g/2,0.56,s*0.77],[x+g/2,0.8,s*0.7]],0.018,0.04,GY);R.cy([x+g/2,0.5,s*0.7],[x+g/2,0.66,s*0.7],0.03,'#7a828a',8);}}
    R.tb([[0.6,0.33,s*0.58],[0.2,0.3,s*0.68],[-0.6,0.3,s*0.7],[-1.2,0.34,s*0.6]],0.026,0.06,DK);R.tb([[0.2,0.25,s*0.6],[-0.4,0.26,s*0.66],[-1.1,0.28,s*0.56]],0.02,0.06,GY);}
  // 長い砲身：明るい締め輪、先は黒い段
  E.la([[0.7,0.19],[0.98,0.2],[1.1,0.17]],0.62,0,C.lo,22);for(let q=0;q<3;q++)E.la([[1.0+q*0.07,0.195-q*0.012],[1.03+q*0.07,0.205-q*0.012],[1.055+q*0.07,0.19-q*0.012]],0.62,0,q%2?DK:C.gd,22);
  E.la([[1.08,0.142],[2.5,0.108]],0.62,0,C.c,22);for(let q=0;q<5;q++){const x=1.32+q*0.27,r=0.145-q*0.0065;E.la([[x-0.04,r],[x-0.028,r+0.02],[x+0.028,r+0.02],[x+0.04,r]],0.62,0,hp,22);for(const s of[-1,1]){E.hu([[x-0.03,0.02,0.585,0.655],[x+0.03,0.02,0.585,0.655]],0.008,0.008,C.lo,s*(r+0.022));E.cy([x,0.62,s*(r+0.035)],[x,0.62,s*(r+0.052)],0.013,DK,6);}if(q<4)E.la([[x+0.13,r-0.001],[x+0.14,r-0.001]],0.62,0,C.dk,22);}
  E.la([[2.48,0.118],[2.54,0.126],[2.58,0.118]],0.62,0,C.lo,20);for(let q=0;q<4;q++)E.la([[2.56+q*0.1,0.118-q*0.004],[2.64+q*0.1,0.12-q*0.004],[2.662+q*0.1,0.108-q*0.004]],0.62,0,q%2?'#4a4e52':'#383c40',20);t9Bore(E,2.95,0.62,0,0.1,GY,'#4a4e52',18);E.tb([[1.1,0.79,0.04],[1.9,0.762,0.04],[2.5,0.74,0.03]],0.011,0,DK,6);
  // 屋根：機銃と箱・丸い灯り・覗き窓の輪・後ろのかご
  R.cy([-0.06,1.07,-0.06],[-0.06,1.15,-0.06],0.23,C.lo,22);R.hu([[0.24,0.15,1.09,1.14],[0.14,0.2,1.08,1.17],[-0.3,0.2,1.08,1.17]],0.04,0.03,C.c,-0.06);t9Mg(E,0.2,1.28,-0.1,0.9,C,1.0);t9Bx(R,0.06,-0.34,0.11,1.17,1.36,0.05,C.hi,C.lo,2,0.04);R.cam(0.16,1.17,0.1,0.13,0.17,0.14,C.c,'#70b0d8');R.la([[-0.18,0.06],[-0.1,0.09],[0.0,0.09]],1.45,0.05,C.hi,14);t9Eye(R,0.002,1.45,0.05,0.072,'#70b0d8',C);
  R.cy([-0.62,1.05,0.1],[-0.62,1.12,0.1],0.17,C.hi,18);for(let q=0;q<5;q++){const t=q/5*6.283;R.hu([[-0.62+Math.cos(t)*0.2-0.035,0.035,1.04,1.12],[-0.62+Math.cos(t)*0.2+0.035,0.035,1.04,1.12]],0.012,0.005,C.lo,0.1+Math.sin(t)*0.2);}R.la([[-0.72,0.06],[-0.6,0.09],[-0.5,0.09]],1.16,0.38,C.c,14);t9Eye(R,-0.498,1.16,0.38,0.07,'#5a90c0',C);R.cy([-0.6,0.98,0.38],[-0.6,1.1,0.38],0.03,C.lo,8);
  for(let q=0;q<5;q++){const z=-0.36+q*0.18;R.tb([[-0.96,0.86,z],[-0.98,1.2,z],[-1.22,1.16,z],[-1.3,0.8,z]],0.018,0.05,C.hi);}for(const [x,y] of[[-0.98,1.19],[-1.22,1.15],[-0.97,1.02]])R.tb([[x,y,-0.38],[x,y,0.38]],0.016,0,C.hi);R.hu([[-1.0,0.3,0.88,1.06],[-1.22,0.3,0.86,1.04]],0.07,0.04,C.gd);{const K=R.bk(-1.44);R.lid(K,0,0.54,0.36,0.22,C.hi,1);}};
// 2 長い舟の双連砲（絵 1339）
TURNFN.t9boat=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.5,0.62),{BK,DK,GY}=W4,m='#8e98a4';R.cy([0,0.11,0],[0,0.3,0],0.46,DK,24);R.cy([0,0.13,0],[0,0.2,0],0.6,C.lo,24);t8Foot(R,0.56,0.12,0.28,C);
  const Q=[[1.36,[[0.03,0.5],[0.05,0.53],[0.04,0.56],[0.02,0.58]]],[1.0,[[0.17,0.36],[0.26,0.47],[0.2,0.67],[0.1,0.73]]],[0.4,[[0.3,0.27],[0.44,0.44],[0.34,0.79],[0.18,0.88]]],[-0.3,[[0.34,0.26],[0.49,0.44],[0.38,0.82],[0.2,0.92]]],[-1.1,[[0.31,0.28],[0.45,0.45],[0.34,0.76],[0.18,0.85]]],[-1.72,[[0.2,0.36],[0.3,0.48],[0.23,0.66],[0.12,0.73]]],[-2.06,[[0.06,0.48],[0.1,0.53],[0.07,0.6],[0.04,0.63]]]];
  const sh=s=>s.map(([x,P])=>[x,P]);R.fa(Q,C.c,0);for(const x of[0.64,0.12,-0.36,-0.5,-1.1]){const P=[];for(const s of[1])for(let i=0;i<4;i++){const [w,y]=t8At(Q,x,i);P.push([x,y,w]);}R.seam(P);R.seam(P.map(p=>[p[0],p[1],-p[2]]));const [w,y]=t8At(Q,x,3);R.seam([[x,y+0.002,-w],[x,y+0.002,w]]);}
  for(const x of[-0.43]){const a=[];for(let i=0;i<4;i++)a.push(t8At(Q,x,i));R.tb([...a.map(([w,y])=>[x,y+0.008,w+0.008]),...a.slice().reverse().map(([w,y])=>[x,y+0.008,-w-0.008])],0.022,0,C.hi,8);}
  t8Gr2(R,Q,1,0.9,-1.7,16,5,C);t8Gr2(R,Q,2,0.8,-1.4,10,19,C);t8Gr2(R,Q,0,0.7,-1.3,8,41,C);
  for(const s of[-1,1]){for(const [a,b,m1,f] of[[0.9,-1.5,0,0.92],[0.8,-1.45,1,0.95]]){const P=[];for(let q=0;q<=8;q++){const x=a+(b-a)*q/8,p=t8At(Q,x,m1),o=t8At(Q,x,m1+1);P.push([x,p[1]+(o[1]-p[1])*f,s*(p[0]+(o[0]-p[0])*f+0.004)]);}R.tb(P,0.009,0,C.hi,5);}
    const K=t8Face(R,Q,s,0.5,0.1,1);R.lid(K,0.2,0.2,0.2,0.16,C.hi,1);const V=t8Face(R,Q,s,-0.6,-0.9,1);V.poly(V.ci(0,0.2,0.075,18),0,0.03,C.hi);V.ring(V.ci(0,0.2,0.05,14),V.ci(0,0.2,0.036,14),0.03,0.042,C.lo);V.bolt(0,0.2,0.03,0.016);for(let q=0;q<4;q++)V.box(0.36+q*0.045,0.38+q*0.045,0.1,0.22,-0.003,0.014,C.dk);}
  // 上の台と機銃、長い箱2つ
  R.hu([[0.42,0.12,0.84,0.92],[0.3,0.17,0.84,0.97],[-0.28,0.17,0.86,0.99],[-0.4,0.12,0.88,0.95]],0.05,0.02,C.hi);R.sd(1,0.17).poly(R.sd(1,0.17).ci(0.06,0.93,0.045,14),0,0.02,'#5a90c0',{em:1,glow:0.2});R.cy([0,0.98,0],[0,1.06,0],0.1,DK,14);t9Mg(E,0.16,1.14,0.02,0.95,C,0.85);t9Bx(R,0.06,-0.3,0.11,1.05,1.27,0.13,C.c,C.lo,1,0.05);t9Bx(R,-0.31,-0.62,0.1,1.06,1.26,0.13,C.hi,C.lo,2,0.05);for(const x of[0.0,-0.5])R.tb([[x,1.27,0.06],[x,1.31,0.1],[x,1.31,0.16],[x,1.27,0.2]],0.012,0.02,C.lo);R.ant(-0.62,0.9,-0.04,0.95,0.16);R.hu([[-0.7,0.08,0.86,0.95],[-0.98,0.08,0.84,0.92]],0.03,0.02,C.hi,0.06);for(let q=0;q<3;q++)R.sd(1,0.14).poly(R.sd(1,0.14).ci(-0.76-q*0.08,0.895-q*0.006,0.024,10),0,0.016,C.gd);
  // 横に抱えた双連の砲：砂色の箱 → 灰色の段付きの筒2本
  for(const s of[-1,1]){const z=s*0.6;if(s<0){R.hu([[0.2,0.06,0.42,0.56],[-0.2,0.06,0.42,0.56]],0.02,0.02,C.gd,s*0.46);t9Bx(E,0.62,-0.26,0.12,0.5,0.74,z,C.c,C.lo,3,0.05);{const K=E.sd(s,0.725);t9Bits(E,K,-0.2,0.56,0.54,0.7,4,33,C,0.7);}E.hu([[0.6,0.09,0.53,0.71],[0.74,0.09,0.53,0.71],[0.8,0.075,0.55,0.69]],0.03,0.03,m,z);for(const a of[-1,1]){const y=0.62,zz=z+a*0.05;E.la([[0.78,0.045],[0.98,0.042]],y,zz,m,12);for(const x of[0.84,0.9])E.la([[x-0.012,0.052],[x+0.012,0.052]],y,zz,GY,12);E.la([[0.96,0.04],[1.5+(a>0?0.12:0),0.034]],y,zz,m,12);E.la([[1.46+(a>0?0.12:0),0.042],[1.6+(a>0?0.12:0),0.042]],y,zz,GY,12);t9Bore(E,1.6+(a>0?0.12:0),y,zz,0.036,'#a8b0b8',GY,12);}E.tb([[0.5,0.74,z],[0.5,0.8,z],[0.3,0.8,z],[0.3,0.74,z]],0.014,0.02,C.hi);}
    // 前の覗き箱のかたまり
    R.cam(0.98,0.3,s*0.36,0.15,0.17,0.2,s>0?C.hi:C.gd,'#80c8e8');R.cam(0.86,0.46,s*0.34,0.13,0.14,0.2,C.c,'#4a88c0');R.hu([[0.8,0.1,0.26,0.4],[0.4,0.1,0.26,0.44]],0.03,0.03,C.gd,s*0.4);R.tb([[0.9,0.3,s*0.46],[0.7,0.24,s*0.52],[0.4,0.3,s*0.5]],0.02,0.05,DK);R.hoop([1.02,0.31,s*0.45],[1.02,0.46,s*0.45],0.05,[0.4,0,s]);}};
// 3 白い長いレール砲（絵 1342）
TURNFN.t9wrail=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,-0.2,0.66),{BK,DK,GY,RD}=W4,wh='#d6d8d6',w2='#b4b8ba',w3='#8a9096',C2={hi:wh,lo:w2,c:wh,dk:w3};
  R.cy([0,0.11,0],[0,0.2,0],0.64,C.lo,26);R.cy([0,0.2,0],[0,0.3,0],0.46,DK,22);t8Foot(R,0.58,0.12,0.28,C);R.hu([[0.32,0.22,0.24,0.4],[0.2,0.3,0.22,0.5],[-0.5,0.3,0.22,0.5],[-0.62,0.22,0.26,0.42]],0.06,0.05,C.c);for(const s of[-1,1]){const K=R.sd(s,0.3);t9Bits(R,K,-0.5,0.2,0.26,0.46,4,s+9,C);}
  for(const s of[-1,1]){R.fa([[0.1,[[0.05,0.4],[0.07,0.44],[0.07,0.76],[0.04,0.82]]],[-0.02,[[0.07,0.34],[0.09,0.4],[0.09,0.82],[0.06,0.88]]],[-0.36,[[0.07,0.34],[0.09,0.4],[0.09,0.82],[0.06,0.88]]],[-0.46,[[0.05,0.4],[0.07,0.44],[0.07,0.74],[0.04,0.8]]]],wh,s*0.34);R.cy([-0.2,0.66,s*0.42],[-0.2,0.66,s*0.47],0.12,w2,18);R.cy([-0.2,0.66,s*0.47],[-0.2,0.66,s*0.49],0.06,GY,12);const K=R.sd(s,0.43);K.bolts(0.03,0.46,-0.4,0.46,0,3,0.016);}
  // 長い箱の砲：上は白い箱、下は砂色の縁の溝
  E.hu([[-0.2,0.2,0.56,0.86],[0.06,0.21,0.55,0.87],[3.0,0.17,0.6,0.85]],0.05,0.03,wh);E.hu([[0.1,0.15,0.46,0.57],[2.96,0.125,0.52,0.61]],0.01,0.01,DK);for(const s of[-1,1]){E.hu([[0.1,0.022,0.44,0.58],[3.02,0.02,0.5,0.62]],0.008,0.008,C.hi,s*0.165);for(let q=0;q<12;q++){const x=0.2+q*0.235;E.hu([[x,0.028,0.45+q*0.005,0.5+q*0.005],[x+0.03,0.028,0.45+q*0.005,0.5+q*0.005]],0.006,0.006,C.lo,s*0.166);}}
  for(let q=0;q<9;q++){const x=0.3+q*0.3;E.hu([[x-0.022,0.12,0.48,0.56],[x+0.022,0.12,0.48,0.56]],0.01,0.01,q%2?GY:'#7a5a3a');}
  const W=x=>0.21-(x-0.06)*0.0136;for(const x of[0.5,1.24,1.3,2.0,2.62]){const w=W(x)+0.004,a=0.55+(x-0.06)*0.017-0.003,b=0.87-(x-0.06)*0.0068+0.003;E.hu([[x-0.006,w,a,b],[x+0.006,w,a,b]],0.05,0.03,'#5c6064');}
  for(const x of[0.86,1.66]){const w=W(x)+0.014,a=0.55+(x-0.06)*0.017-0.012,b=0.87-(x-0.06)*0.0068+0.014;E.hu([[x-0.05,w,a,b],[x+0.05,w,a,b]],0.05,0.03,w2);}
  for(const s of[-1,1]){const K=E.fc([0.06,0.56,s*0.211],[1,0.005,-s*0.0136],[0,1,0],[0,0,s]);t9Bits(E,K,0.2,2.8,0.08,0.24,13,s>0?7:15,C2,0.7);K.bolts(0.1,0.27,2.8,0.24,0,16,0.011,w3);K.bolts(0.1,0.04,2.8,0.05,0,16,0.011,w3);for(const [u,c] of[[0.34,'#d8b060'],[1.5,RD],[2.3,'#d8b060']])K.box(u-0.025,u+0.025,0.12,0.17,0,0.008,c);}
  {const T=E.fc([0,0.871,0],[1,-0.0068,0],[0,0,1],[0,1,0]);for(const x of[0.3,0.7,1.1,1.5,1.9,2.3,2.7])E.lid(T,x,x*10%4<2?0.04:-0.04,0.18,0.12,x*10%3<1?w2:wh,1);}
  // 先の機械：3つの筒と鉄の枠
  E.hu([[2.96,0.2,0.55,0.9],[3.04,0.21,0.54,0.91],[3.1,0.19,0.56,0.89]],0.05,0.04,w2);E.hu([[3.08,0.13,0.6,0.84],[3.16,0.13,0.6,0.84]],0.03,0.03,GY);for(const [y,z,l,r] of[[0.79,-0.08,3.3,0.045],[0.79,0.08,3.24,0.05],[0.66,0,3.28,0.06]]){E.la([[3.1,r*1.2],[3.2,r*1.2],[3.21,r]],y,z,w3,14);E.la([[3.18,r*0.85],[l,r*0.8]],y,z,w2,12);t9Bore(E,l,y,z,r*0.85,wh,GY,12);}for(const s of[-1,1]){E.hu([[2.9,0.035,0.62,0.7],[3.12,0.035,0.62,0.7]],0.012,0.012,GY,s*0.22);E.cy([3.04,0.8,s*0.2],[3.04,0.8,s*0.25],0.04,w3,10);E.tb([[2.7,0.88,s*0.1],[2.84,0.95,s*0.12],[3.0,0.9,s*0.14]],0.009,0.03,DK);}
  // 下に下がる留め具の板
  {const x=1.46;E.hu([[x-0.12,0.14,0.42,0.52],[x+0.2,0.14,0.42,0.52]],0.02,0.02,w2);for(const [dx,s] of[[0,-1],[0,1]]){const P=[[x-0.16,0.5],[x+0.2,0.5],[x+0.24,0.3],[x+0.14,0.2],[x+0.04,0.22],[x-0.02,0.36]],K=E.sd(s,0.13);K.poly(P.map(p=>p),0,0.03,wh);for(const [u,v] of[[x+0.06,0.28],[x+0.16,0.28],[x+0.12,0.42]])K.bolt(u,v,0.03,0.017);}E.cy([x+0.1,0.32,-0.13],[x+0.1,0.32,0.13],0.04,GY,12);}
  E.tb([[0.2,0.5,0.1],[0.7,0.42,0.14],[1.3,0.46,0.12]],0.024,0.1,DK);E.tb([[0.2,0.5,-0.1],[0.6,0.44,-0.14],[1.3,0.47,-0.12]],0.018,0.1,GY);
  // 後ろの両わきの大きな丸い箱と、間の機械
  E.hu([[-0.2,0.16,0.5,0.9],[-1.1,0.16,0.5,0.84]],0.04,0.04,DK);for(const s of[-1,1]){E.hu([[0.12,0.1,0.6,0.88],[0.06,0.15,0.54,0.94],[-0.72,0.17,0.5,0.96],[-0.75,0.17,0.5,0.96]],0.08,0.08,C.c,s*0.37);E.hu([[-0.79,0.17,0.5,0.96],[-1.14,0.16,0.52,0.92],[-1.2,0.12,0.57,0.86]],0.08,0.08,C.hi,s*0.37);E.hu([[-0.74,0.15,0.52,0.94],[-0.8,0.15,0.52,0.94]],0.06,0.06,DK,s*0.37);const K=E.sd(s,0.535);t9Bits(E,K,-0.66,0.0,0.6,0.86,7,s>0?3:21,C);t9Bits(E,K,-1.12,-0.84,0.6,0.84,3,s>0?13:27,C);for(const [u,v,c] of[[-0.04,0.84,'#e8e4d8'],[-0.3,0.82,RD],[-0.6,0.78,'#e8e4d8'],[-0.9,0.72,'#e8e4d8']])K.pan(u-0.03,u+0.03,v-0.03,v+0.03,0.01,-0.004,0.008,c);for(const x of[-0.2,-0.5,-0.96])E.tb([[x-0.05,0.955,s*0.37],[x-0.05,1.0,s*0.37],[x+0.05,1.0,s*0.37],[x+0.05,0.955,s*0.37]],0.014,0.015,C.lo);E.tb([[0.0,0.5,s*0.3],[-0.5,0.42,s*0.36],[-1.0,0.48,s*0.3]],0.026,0.06,DK);for(let q=0;q<4;q++)E.hu([[-0.3-q*0.2,0.045,0.42,0.52],[-0.4-q*0.2,0.045,0.42,0.52]],0.015,0.015,q%2?GY:w3,s*0.26);}
  // 上の照準の箱・線
  E.hu([[0.02,0.16,0.88,0.98],[-0.36,0.18,0.88,0.99]],0.04,0.02,C.c);E.hu([[-0.06,0.13,0.98,1.08],[-0.34,0.13,0.98,1.08]],0.03,0.03,C.hi,0.02);E.cam(0.0,1.08,0.02,0.2,0.16,0.26,w2,'#88c0e0');E.hoop([-0.06,1.24,0.02],[-0.2,1.24,0.02],0.05,[0,1,0]);E.ant(-0.5,0.96,-0.3,1.0,0.05);E.ant(-0.86,0.94,0.36,1.0,0.12);};
// 4 赤い腕の二連筒（絵 1342）
TURNFN.t9arms=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,-0.1,0.62),{BK,DK,GY}=W4,rd='#b83a30',r2='#8e2c26',wh='#d2d4d2',w2='#a8aeb2';
  R.cy([0,0.11,0],[0,0.24,0],0.56,C.gd,24);R.cy([0,0.12,0],[0,0.18,0],0.64,C.lo,26);t8Foot(R,0.58,0.12,0.28,C);
  // 真ん中の頭：こぶの付いた丸い胴に、二つ目と赤い印
  const Q=[[0.6,[[0.14,0.28],[0.2,0.34],[0.17,0.5],[0.1,0.56]]],[0.44,[[0.24,0.22],[0.32,0.34],[0.27,0.58],[0.16,0.66]]],[0.0,[[0.28,0.2],[0.38,0.36],[0.32,0.66],[0.2,0.76]]],[-0.5,[[0.26,0.22],[0.34,0.36],[0.28,0.62],[0.18,0.7]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.24,-0.16],[[0.4,-0.4,1,0.1,6],[0.4,-0.4,1,0.92,6]]);t8Gr2(R,Q,1,0.4,-0.4,5,8,C);t8Gr2(R,Q,2,0.4,-0.4,4,18,C);for(const z of[-0.1,0.1]){R.la([[0.4,0.07],[0.52,0.095],[0.64,0.09]],0.44,z*1.05,w2,16);const F=R.fr(0.642);F.poly(F.ci(z*1.05,0.44,0.07,14),0,0.008,DK);F.poly(F.ci(z*1.05,0.44,0.045,12),0.008,0.014,'#4a88c0',{em:1,glow:0.25});}{const D=R.fc([0.44,0.665,0],[-0.44,0.1,0],[0,0,1],[0,1,0]);D.box(0.06,0.14,-0.03,0.03,0,0.012,rd);D.box(0.18,0.3,-0.03,0.03,0,0.012,rd);D.bolts(0.04,-0.12,0.36,-0.14,0,4,0.014);D.bolts(0.04,0.12,0.36,0.14,0,4,0.014);}
  t9Bx(R,0.12,-0.28,0.17,0.76,1.0,0,C.hi,C.lo,0,0.06);R.cam(0.16,0.8,0.06,0.15,0.15,0.1,C.c,'#c8d0d4');R.fr(0.12).bolts(-0.12,0.95,-0.04,0.8,0,3,0.016);for(const s of[-1,1])t9Bits(R,R.sd(s,0.17),-0.24,0.06,0.8,0.96,2,s+5,C);R.hu([[0.08,0.14,0.99,1.03],[-0.24,0.14,0.99,1.03]],0.02,0.01,C.lo);R.cy([-0.36,0.7,0],[-0.36,0.98,0],0.07,GY,12);
  for(const s of[-1,1]){const z=s*0.62;
    // 赤い腕：胴から出て、筒の下を前へ受ける
    R.cy([-0.05,0.42,s*0.3],[-0.05,0.42,s*0.5],0.1,DK,16);{const A=(p,q,w,h,c)=>{const K=R.fc(p,v3.sub(q,p),[0,1,0],[0,0,s]),l=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);K.pan(-0.04,l+0.04,-h/2,h/2,h*0.3,-w,w,c,null,0.9);K.pan(0.06,l-0.06,-h*0.22,h*0.22,h*0.16,w-0.004,w+0.01,r2);K.bolt(0,0,w,0.03);K.bolt(l,0,w,0.03);return K;};A([-0.05,0.4,s*0.52],[0.5,0.34,s*0.6],0.05,0.15,rd);A([0.5,0.34,s*0.62],[1.16,0.6,s*0.62],0.06,0.15,rd);for(let q=0;q<4;q++)R.hu([[0.62+q*0.12,0.07,0.36+q*0.047,0.42+q*0.047],[0.66+q*0.12,0.07,0.36+q*0.047,0.42+q*0.047]],0.01,0.01,r2,s*0.62);R.hu([[1.1,0.08,0.54,0.74],[1.24,0.08,0.6,0.78]],0.02,0.02,rd,s*0.62);R.tb([[0.0,0.34,s*0.5],[0.4,0.24,s*0.6],[0.8,0.4,s*0.56]],0.022,0.08,DK);}
    // 筒の箱：左は白い覆い、右は砂色
    const cc=s<0?wh:C.c,cl=s<0?{c:wh,hi:'#e2e4e2',lo:w2,dk:'#7a8086'}:C;E.hu([[1.12,0.17,0.64,0.96],[1.06,0.2,0.6,1.0],[0.2,0.2,0.6,1.0],[0.1,0.17,0.63,0.96]],0.07,0.05,cc,z);for(const x of[0.4,0.78])E.hu([[x-0.02,0.212,0.588,1.012],[x+0.02,0.212,0.588,1.012]],0.07,0.05,cl.lo,z);const K=E.sd(s,0.2+s*z);t9Bits(E,K,0.16,1.02,0.66,0.94,7,s>0?31:63,cl);if(s>0){E.la([[0.3,0.026],[1.0,0.026]],0.76,z+s*0.215,rd,10);for(const x of[0.34,0.66,0.96])E.la([[x-0.02,0.034],[x+0.02,0.034]],0.76,z+s*0.215,C.lo,10);}else{K.frame(0.5,0.72,0.7,0.88,0.02,0.015,0,0.016,w2);}
    for(const x of[0.3,0.9])E.hu([[x-0.07,0.03,0.99,1.05],[x+0.07,0.03,0.99,1.05]],0.012,0.008,GY,z);
    // 前の口：灰色の大きな筒3つ
    E.hu([[1.1,0.17,0.63,0.97],[1.2,0.17,0.63,0.97]],0.05,0.05,DK,z);for(const [a,b,r,l] of[[-0.085,0.87,0.075,1.4],[0.085,0.87,0.075,1.36],[0.0,0.72,0.085,1.44]]){E.la([[1.16,r*1.25],[1.27,r*1.3],[1.3,r*1.1]],b,z+a,w2,16);E.la([[1.28,r],[l,r]],b,z+a,'#8a9298',16);for(const x of[1.32])E.la([[x-0.01,r*1.07],[x+0.01,r*1.07]],b,z+a,GY,16);t9Bore(E,l,b,z+a,r,'#c0c6ca',w2,16);}
    // 後ろへ延びる管と、後ろの長い箱（赤い帯）
    for(const [a,b] of[[-0.07,0.88],[0.07,0.88],[0,0.74]]){E.la([[0.12,0.05],[-0.36,0.05]],b,z+a,'#3c4248',12);for(const x of[0.02,-0.12,-0.26])E.la([[x-0.02,0.06],[x+0.02,0.06]],b,z+a,GY,12);}
    const zz=s*0.56;E.hu([[-0.3,0.19,0.62,0.98],[-0.36,0.23,0.57,1.04],[-1.3,0.23,0.57,1.04],[-1.36,0.19,0.62,0.99]],0.08,0.06,C.c,zz);{const F=E.fr(-0.3);F.pan(zz-0.13,zz+0.13,0.67,0.94,0.06,-0.005,0.008,BK);F.frame(zz-0.16,zz+0.16,0.64,0.97,0.07,0.03,-0.01,0.03,C.hi);}E.la([[-0.3,0.03],[-0.2,0.03]],0.8,zz-s*0.06,rd,10);for(const [x,c] of[[-0.98,rd]])E.hu([[x-0.05,0.244,0.555,1.055],[x+0.05,0.244,0.555,1.055]],0.08,0.06,c,zz);const J=E.sd(s,0.23+0.56);J.pan(-1.08,-0.88,0.74,0.84,0.02,0.01,0.05,DK);J.box(-1.04,-0.92,0.77,0.81,0.05,0.07,GY);t9Bits(E,J,-0.84,-0.42,0.62,0.98,4,s>0?51:77,C);t9Bits(E,J,-1.28,-1.1,0.62,0.98,1,s>0?55:79,C);for(const x of[-0.56,-1.18])E.tb([[x-0.07,1.04,zz],[x-0.07,1.1,zz],[x+0.07,1.1,zz],[x+0.07,1.04,zz]],0.016,0.02,DK);E.hu([[-0.8,0.03,1.03,1.16],[-0.72,0.03,1.03,1.1]],0.01,0.01,rd,zz);
    for(const x of[-0.5,-0.76,-1.1])E.tb([[x,0.58,zz],[x+0.14,0.4,s*0.46],[x+0.28,0.58,zz]],0.022,0,r2,8);E.tb([[-0.3,0.4,s*0.46],[-1.02,0.4,s*0.46]],0.026,0,rd,8);R.hu([[-0.1,0.05,0.34,0.46],[-0.8,0.05,0.34,0.44]],0.02,0.02,DK,s*0.42);}
  E.cy([-0.1,0.62,-0.5],[-0.1,0.62,0.5],0.09,GY,16);R.ant(-0.3,1.0,-0.1,0.9,0.1);};
// 5 発煙筒の丸砲塔（絵 1343）
TURNFN.t9smoke=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.4,0.66),{BK,DK,GY,RD}=W4,bg='#b0a698';
  R.cy([0,0.11,0],[0,0.26,0],0.54,DK,24);R.cy([0,0.13,0],[0,0.19,0],0.62,C.lo,24);t8Foot(R,0.58,0.12,0.27,C);
  const Q=[[0.94,[[0.2,0.26],[0.3,0.32],[0.26,0.44],[0.14,0.5]]],[0.7,[[0.36,0.23],[0.5,0.34],[0.4,0.6],[0.22,0.72]]],[0.3,[[0.44,0.22],[0.64,0.38],[0.48,0.78],[0.28,0.92]]],[-0.3,[[0.46,0.22],[0.68,0.38],[0.54,0.8],[0.34,0.95]]],[-0.8,[[0.42,0.26],[0.6,0.4],[0.5,0.74],[0.32,0.86]]],[-0.98,[[0.34,0.32],[0.48,0.42],[0.4,0.64],[0.26,0.74]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.5,0.02,-0.5],[[0.8,-0.8,0,0.9,11],[0.7,-0.8,1,0.1,10]]);t8Gr2(R,Q,0,0.8,-0.8,10,5,C);t8Gr2(R,Q,2,0.6,-0.8,8,25,C);t8Gr2(R,Q,1,0.9,0.5,4,45,C);
  // 前の下：小さな箱と黒い灯りの列
  for(const s of[-1,1]){for(const [x,z,y] of[[1.0,0.12,0.3],[0.94,0.26,0.3]]){R.hu([[x-0.16,0.055,y,y+0.13],[x,0.055,y,y+0.12]],0.025,0.02,C.hi,s*z);R.fr(x).pan(s*z-0.035,s*z+0.035,y+0.03,y+0.095,0.02,0,0.012,DK);}for(let q=0;q<4;q++){const x=0.78-q*0.15;R.hu([[x-0.055,0.05,0.28,0.4],[x+0.055,0.05,0.28,0.4]],0.02,0.02,q%2?C.hi:C.lo,s*(0.52+q*0.04));R.sd(s,0.57+q*0.04).poly(R.sd(s,0.57+q*0.04).ci(x,0.34,0.028,10),0,0.012,DK);}
    {const D=t8Face(R,Q,s,0.68,0.34,2);R.lid(D,0.14,0.1,0.14,0.12,C.hi,1);D.pan(0.26,0.34,0.05,0.14,0.02,-0.003,0.03,C.gd);}
    // 発煙筒：横に斜めに3本×2段
    const K=t8Face(R,Q,s,0.36,-0.1,1);K.pan(0.02,0.36,0.06,0.36,0.04,-0.01,0.03,C.gd);for(let a=0;a<2;a++)for(let q=0;q<3;q++){const x=0.28-a*0.15+q*0.02,y=0.46+q*0.115,z=s*(0.6-q*0.055),d=[0.2,0.07,s*0.16],p=[x,y,z],e=v3.add(p,d);R.cy(p,e,0.05,'#5a6066',12);R.cy(v3.add(p,v3.mul(d,0.35)),v3.add(p,v3.mul(d,0.5)),0.058,DK,12);R.cy(v3.add(p,v3.mul(d,0.86)),v3.add(p,v3.mul(d,1.03)),0.06,'#8a9096',12);R.cy(v3.add(p,v3.mul(d,1.03)),v3.add(p,v3.mul(d,1.045)),0.042,BK,12);}
    // 横の張り出した細長い箱と窪んだ機械
    t9Bx(R,-0.1,-0.82,0.07,0.36,0.54,s*0.66,C.c,C.lo,3,0.04);{const J=R.sd(s,0.73);J.bolts(-0.16,0.45,-0.76,0.45,0,6,0.018);}const V=t8Face(R,Q,s,-0.14,-0.7,1);V.frame(0.0,0.46,0.21,0.4,0.03,0.02,-0.02,0.03,C.hi);V.pan(0.015,0.445,0.225,0.385,0.02,-0.01,0.006,DK);for(let q=0;q<7;q++)V.box(0.04+q*0.032,0.058+q*0.032,0.29,0.36,0.006,0.02,'#9aa0a6');V.poly(V.ci(0.36,0.3,0.045,12),0.006,0.02,GY);V.poly(V.ci(0.36,0.3,0.032,12),0.02,0.026,s>0?'#c04898':'#3a78d8',{em:1,glow:0.3});V.box(0.05,0.2,0.24,0.27,0.006,0.02,RD);
    R.tb([[-0.1,0.83,s*0.5],[-0.5,0.87,s*0.52],[-0.8,0.8,s*0.46]],0.05,0.05,C.hi,12);for(const x of[-0.26,-0.5,-0.7])R.cy([x-0.02,0.855,s*0.515],[x+0.02,0.855,s*0.515],0.062,C.lo,12);}
  // 砲：丸い受け → 長い灰茶の砲身、先に穴の開いた制退器
  E.la([[0.4,0.22],[0.66,0.22],[0.8,0.17]],0.66,0,C.c,22);for(let q=0;q<3;q++)E.la([[0.76+q*0.06,0.165-q*0.015],[0.79+q*0.06,0.175-q*0.015],[0.81+q*0.06,0.16-q*0.015]],0.66,0,q%2?C.lo:'#5a5650',20);E.la([[0.9,0.1],[1.5,0.092],[2.36,0.07]],0.66,0,bg,20);E.la([[1.02,0.112],[1.1,0.112]],0.66,0,'#8a8074',20);E.la([[2.32,0.085],[2.36,0.1],[2.44,0.1],[2.47,0.085]],0.66,0,bg,18);E.hu([[2.44,0.06,0.6,0.72],[2.6,0.06,0.6,0.72]],0.02,0.02,BK);for(const z of[-1,1])E.hu([[2.44,0.018,0.585,0.735],[2.6,0.018,0.585,0.735]],0.01,0.01,'#8a8074',z*0.066);for(const y of[0.575,0.745])E.hu([[2.44,0.05,y-0.015,y+0.015],[2.6,0.05,y-0.015,y+0.015]],0.008,0.008,bg);E.la([[2.58,0.1],[2.62,0.104],[2.7,0.104],[2.74,0.092]],0.66,0,bg,18);t9Bore(E,2.74,0.66,0,0.088,'#c8beb0','#8a8074',18);
  E.la([[0.72,0.04],[1.02,0.05],[1.06,0.04]],0.92,0.2,bg,12);E.cy([0.74,0.78,0.2],[0.74,0.9,0.2],0.03,C.lo,8);
  // 上：青い照準の箱・小さな覗き窓・吊り輪
  R.cy([0.18,0.88,-0.06],[0.18,0.98,-0.06],0.12,C.lo,16);R.cam(0.36,0.97,-0.06,0.2,0.17,0.36,C.c,'#3a70d8');R.hoop([0.28,1.14,-0.06],[0.12,1.14,-0.06],0.08,[0,1,0]);R.cam(-0.02,0.93,0.24,0.14,0.1,0.14,C.hi,'#4a98b0');R.cam(-0.3,0.94,0.18,0.14,0.1,0.14,C.hi,'#4a98b0');for(const z of[0.1,-0.24])R.cy([-0.22,0.93,z],[-0.22,1.0,z],0.05,C.lo,10);
  // 後ろ上の大きな円盤の箱（縦に立つ丸い板）
  for(const s of[-1,1]){const z=s*0.33;R.hu([[-0.42,0.05,0.82,1.0],[-0.6,0.05,0.8,1.0]],0.02,0.02,DK,z);R.cy([-0.52,1.16,z-0.07],[-0.52,1.16,z+0.07],0.27,C.c,28);R.cy([-0.52,1.16,z+s*0.07],[-0.52,1.16,z+s*0.1],0.23,C.hi,28);R.cy([-0.52,1.16,z+s*0.1],[-0.52,1.16,z+s*0.12],0.08,C.lo,16);const K=R.sd(s,0.43);for(let q=0;q<8;q++){const t=q/8*6.283;K.bolt(-0.52+Math.cos(t)*0.19,1.16+Math.sin(t)*0.19,0,0.017);}for(let q=0;q<5;q++){const t=0.35+q*0.42;R.hu([[-0.52+Math.cos(t)*0.3-0.045,0.05,1.16+Math.sin(t)*0.3-0.04,1.16+Math.sin(t)*0.3+0.04],[-0.52+Math.cos(t)*0.3+0.045,0.05,1.16+Math.sin(t)*0.3-0.04,1.16+Math.sin(t)*0.3+0.04]],0.015,0.015,C.lo,z);}R.la([[-0.36,0.045],[-0.2,0.045]],1.1,z,GY,12);t9Bore(R,-0.2,1.1,z,0.04,'#8a9096',DK,12);}
  R.cy([-0.52,1.16,-0.28],[-0.52,1.16,0.28],0.08,GY,14);R.tb([[-0.3,1.36,-0.3],[-0.3,1.5,-0.24],[-0.3,1.5,0.24],[-0.3,1.36,0.3]],0.024,0.06,C.lo);
  // 後ろの縦筋の大きな箱と上の手すり
  R.hu([[-0.9,0.1,0.5,0.74],[-1.1,0.1,0.56,0.76]],0.02,0.02,DK);t9Bx(R,-1.02,-1.82,0.44,0.6,1.08,0,C.c,C.lo,6,0.05);for(const s of[-1,1]){const K=R.sd(s,0.45);for(const y of[0.76,0.92])K.box(-1.78,-1.06,y-0.008,y+0.008,-0.004,0.01,C.lo);K.bolts(-1.09,0.7,-1.76,0.7,0,6,0.013);K.bolts(-1.09,1.02,-1.76,1.02,0,6,0.013);for(let q=0;q<5;q++)R.cy([-1.06-q*0.17,1.08,s*0.36],[-1.06-q*0.17,1.17,s*0.36],0.014,C.hi,6);R.tb([[-1.04,1.17,s*0.36],[-1.78,1.17,s*0.36]],0.016,0,'#8a9096');R.tb([[-0.86,0.48,s*0.3],[-1.0,0.4,s*0.34],[-1.2,0.5,s*0.34],[-1.2,0.62,s*0.34]],0.032,0.08,DK);}R.cam(-1.0,0.84,0.28,0.16,0.14,0.1,C.hi,'#6a58c8');};
// 6 円盤の首の砲塔（絵 1344）
TURNFN.t9disc=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.5,0.82),{BK,DK,GY,OR}=W4,gr='#9aa0a6',g2='#7c838a',pk='#c86a58';
  R.cy([0,0.11,0],[0,0.2,0],0.56,C.gd,24);for(let q=0;q<3;q++)R.cy([0,0.18+q*0.06,0],[0,0.225+q*0.06,0],0.42-q*0.04,q%2?GY:DK,22);t8Foot(R,0.52,0.12,0.26,C);
  const Q=[[0.98,[[0.2,0.46],[0.27,0.56],[0.25,0.84],[0.15,0.92]]],[0.84,[[0.28,0.4],[0.36,0.54],[0.32,0.94],[0.2,1.06]]],[0.4,[[0.32,0.34],[0.43,0.54],[0.38,1.06],[0.24,1.22]]],[-0.1,[[0.32,0.34],[0.44,0.54],[0.4,1.12],[0.26,1.3]]],[-0.6,[[0.28,0.42],[0.4,0.58],[0.36,1.1],[0.24,1.26]]],[-0.76,[[0.22,0.5],[0.32,0.62],[0.3,1.02],[0.2,1.16]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.72,0.28,-0.3],[[0.9,0.3,1,0.06,6],[0.9,-0.6,1,0.95,10],[0.8,-0.6,2,0.9,8]]);t8Gr2(R,Q,1,0.92,0.36,6,11,C);t8Gr2(R,Q,2,0.8,-0.6,9,29,C);
  {const F=R.fr(0.98);F.box(-0.005,0.005,0.5,0.88,0,0.006,C.dk);F.bolts(-0.18,0.56,-0.18,0.84,0,3,0.015);F.bolts(0.18,0.56,0.18,0.84,0,3,0.015);F.pan(0.09,0.16,0.6,0.66,0.015,0,0.012,C.hi);}
  // 赤い下あご
  for(const s of[-1,1]){R.hu([[0.92,0.06,0.34,0.44],[0.5,0.06,0.32,0.42]],0.03,0.03,C.hi,s*0.24);R.fr(0.92).pan(s*0.24-0.035,s*0.24+0.035,0.36,0.42,0.015,0,0.014,DK);}R.hu([[0.9,0.18,0.35,0.41],[0.56,0.18,0.34,0.41]],0.02,0.02,pk);
  // 横の大きな円盤（段のある丸屋根）と小さな目
  for(const s of[-1,1]){const o=[0.3,0.66],w=0.405;R.cy([o[0],o[1],s*(w-0.06)],[o[0],o[1],s*(w+0.02)],0.31,C.c,36);R.cy([o[0],o[1],s*(w+0.02)],[o[0],o[1],s*(w+0.05)],0.27,C.hi,36);R.cy([o[0],o[1],s*(w+0.05)],[o[0],o[1],s*(w+0.085)],0.21,C.c,32);R.cy([o[0],o[1],s*(w+0.085)],[o[0],o[1],s*(w+0.11)],0.15,C.hi,28);R.cy([o[0],o[1],s*(w+0.11)],[o[0],o[1],s*(w+0.125)],0.07,C.lo,18);const K=R.sd(s,w+0.02);for(let q=0;q<14;q++){const t=q/14*6.283;K.bolt(o[0]+Math.cos(t)*0.29,o[1]+Math.sin(t)*0.29,0,0.013);}const J=R.sd(s,w+0.11);J.grip(o[0]+0.02,o[1]+0.09,o[0]+0.09,o[1]+0.02,0,0.03,0.01,C.lo);for(let q=0;q<5;q++){const t=q/5*6.283+0.5;J.bolt(o[0]+Math.cos(t)*0.12,o[1]+Math.sin(t)*0.12,-0.002,0.012);}
    const V=t8Face(R,Q,s,0.5,0.1,1);V.poly(V.ci(-0.06,0.46,0.07,18),-0.01,0.05,C.hi,null,0.85);V.poly(V.ci(-0.06,0.46,0.036,14),0.05,0.06,DK);V.pan(-0.3,-0.24,0.36,0.42,0.012,-0.004,0.01,'#d88030');V.pan(-0.4,-0.33,0.16,0.21,0.012,-0.004,0.01,'#b83a30');V.pan(0.42,0.5,0.0,0.06,0.012,-0.004,0.012,OR);
    // 後ろの肩：とがった覆い・灰色の太い筒4本・赤い口の箱・ばねの筒
    R.fa([[0.02,[[0.02,0.86],[0.03,0.88],[0.03,0.92],[0.02,0.94]]],[-0.2,[[0.08,0.76],[0.12,0.82],[0.11,1.0],[0.06,1.06]]],[-0.72,[[0.1,0.72],[0.15,0.8],[0.13,1.06],[0.07,1.12]]],[-0.86,[[0.07,0.76],[0.11,0.83],[0.1,1.02],[0.05,1.07]]]],C.hi,s*0.46);{const N=R.sd(s,0.6);t9Bits(R,N,-0.7,-0.24,0.84,1.02,4,s>0?9:47,C,0.7);}
    R.hu([[-0.36,0.13,1.02,1.3],[-0.86,0.13,1.02,1.3]],0.04,0.04,g2,s*0.5);for(const [y,z,l] of[[1.23,0.44,-0.16],[1.25,0.58,-0.22],[1.1,0.45,-0.12],[1.12,0.6,-0.18]]){R.la([[-0.7,0.06],[l-0.08,0.062],[l-0.07,0.07],[l,0.07]],y,s*z,gr,14);t9Bore(R,l,y,s*z,0.062,'#c0c4c8',g2,14);}
    R.hu([[-0.22,0.07,0.6,0.76],[-0.5,0.07,0.6,0.76]],0.03,0.03,C.c,s*0.6);R.fr(-0.22).pan(s*0.6-0.04,s*0.6+0.04,0.63,0.73,0.015,0,0.014,'#c03848');R.la([[-0.5,0.05],[-0.82,0.05]],0.68,s*0.6,g2,12);for(let q=0;q<4;q++)R.la([[-0.53-q*0.07,0.06],[-0.56-q*0.07,0.06]],0.68,s*0.6,gr,12);R.la([[-0.16,0.04],[-0.2,0.075],[-0.5,0.075],[-0.54,0.05]],0.47,s*0.44,gr,14);R.la([[-0.24,0.08],[-0.28,0.08]],0.47,s*0.44,OR,14);R.tb([[-0.52,0.47,s*0.44],[-0.7,0.46,s*0.46],[-0.78,0.56,s*0.46],[-0.78,0.68,s*0.5]],0.035,0.06,'#a04a38',10);
    // 灰色の大きな薄い箱
    t9Bx(R,-0.84,-1.26,0.11,0.74,1.2,s*0.46,'#b4b8ba',g2,0,0.05);const P=R.sd(s,0.57);P.frame(-1.22,-0.88,0.79,1.15,0.03,0.014,-0.003,0.012,'#c8ccce');P.bolts(-1.2,1.17,-0.9,1.17,0,4,0.012);P.bolts(-1.2,0.77,-0.9,0.77,0,4,0.012);P.box(-1.16,-1.06,1.04,1.07,0,0.01,'#d88030');P.bar([-1.02,0.84,0.002],[-0.94,1.0,0.002],0.012,'#a07058');P.grip(-0.95,0.9,-0.95,1.0,0,0.035,0.01,GY);R.hu([[-1.26,0.03,0.82,1.12],[-1.32,0.03,0.82,1.12]],0.01,0.01,C.lo,s*0.46);}
  R.hu([[-0.7,0.3,0.62,1.1],[-1.0,0.28,0.7,1.1]],0.05,0.05,DK);R.hu([[-0.9,0.06,1.2,1.3],[-1.02,0.06,1.2,1.34]],0.02,0.02,gr,0.46);
  // 細い砲と、先の段
  E.hu([[0.86,0.07,0.75,0.89],[1.06,0.07,0.75,0.89],[1.1,0.055,0.77,0.87]],0.025,0.025,C.lo);E.hu([[0.94,0.1,0.72,0.92],[1.0,0.1,0.72,0.92]],0.03,0.03,C.hi);E.la([[1.08,0.05],[1.2,0.048]],0.82,0,GY,12);E.la([[1.18,0.034],[2.1,0.028]],0.82,0,'#b8ae98',12);for(let q=0;q<5;q++)E.la([[2.05+q*0.066,0.038],[2.09+q*0.066,0.038]],0.82,0,q%2?'#c8bea8':GY,12);E.la([[2.02,0.032],[2.4,0.032]],0.82,0,DK,10);t9Bore(E,2.38,0.82,0,0.036,'#c8bea8',GY,12);
  // 上の覗き箱の群れと後ろの丸めた筒
  for(const [x,y,z,w,h] of[[0.74,1.06,0.12,0.12,0.11],[0.46,1.18,-0.1,0.13,0.12],[0.3,1.22,0.08,0.17,0.22],[0.1,1.25,0.22,0.12,0.15],[-0.16,1.28,-0.12,0.14,0.14],[-0.36,1.26,0.1,0.18,0.22]])R.cam(x,y,z,w,h,0.16,C.c,'#38a8c0');for(const z of[-0.14,0.02,0.18]){R.la([[-0.52,0.05],[-0.56,0.065],[-0.98,0.065],[-1.02,0.05]],1.28,z,C.hi,14);for(const x of[-0.66,-0.86])R.la([[x-0.015,0.072],[x+0.015,0.072]],1.28,z,C.lo,14);}R.hu([[-0.5,0.26,1.1,1.24],[-1.0,0.24,1.06,1.22]],0.03,0.03,C.c);R.ant(-0.44,1.28,-0.2,0.9,0.05);};
// 7 布張りの太砲（絵 1346）
TURNFN.t9cloth=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.3,0.56),{BK,DK,GY}=W4,cl='#b09a6c',c2='#85714a';
  R.cy([0,0.11,0],[0,0.24,0],0.6,DK,26);R.cy([0,0.12,0],[0,0.18,0],0.68,C.lo,28);t8Foot(R,0.62,0.12,0.26,C);
  // なめらかに盛り上がる胴：前は低く後ろへふくらむ
  R.hu([[0.56,0.3,0.32,0.62],[0.4,0.46,0.26,0.76],[0.1,0.6,0.22,0.92],[-0.3,0.68,0.2,1.0],[-0.7,0.66,0.22,0.94],[-1.06,0.52,0.28,0.8],[-1.18,0.4,0.36,0.7]],0.3,0.14,C.c);for(const [x,w,a,b] of[[-0.06,0.638,0.209,0.958],[-0.5,0.672,0.208,0.972]])R.hu([[x-0.007,w,a,b+0.004],[x+0.007,w,a,b+0.004]],0.3,0.14,'#5a4824');for(const s of[-1,1]){const K=R.sd(s,0.672);t9Bits(R,K,-0.9,0.0,0.36,0.64,10,s>0?91:37,C);K.bolts(-0.9,0.33,0.0,0.33,-0.02,9,0.016);R.tb([[0.4,0.3,s*0.45],[0.1,0.28,s*0.6],[-0.3,0.27,s*0.685],[-0.7,0.28,s*0.665],[-1.06,0.33,s*0.52]],0.022,0,C.lo,8);R.hu([[-0.16,0.04,0.44,0.56],[-0.42,0.04,0.44,0.56]],0.02,0.02,C.hi,s*0.69);{const D=R.fc([-0.02,0.72,s*0.64],[-1,0,0],[0,0.24,-s*0.24],[0,0.6,s]);for(const u of[0.02,0.24,0.46,0.7])t8Bit(R,D,u,0.1+0.06*(u*50%2),0.9,t9Rn(Math.round(u*100)+s+9),C);D.bolts(-0.02,0.0,0.76,0.0,0,8,0.016);}R.tb([[-0.5,0.86,s*0.5],[-0.5,0.98,s*0.5],[-0.84,0.94,s*0.46],[-0.84,0.82,s*0.46]],0.018,0.04,C.hi);}
  // 布のたるんだ根元：うねる断面をつなぐ
  {const n=30,S=[];for(let i=0;i<=9;i++){const t=i/9,x=0.26+t*0.74,r=0.36-0.14*t+0.02*Math.sin(i*2.1),d=1-t;S.push([...Array(n)].map((_,q)=>{const a=(q+0.5)/n*6.28318,sg=Math.max(0,-Math.cos(a))*0.07*Math.sin(t*3.14),f=1+(0.05*Math.sin(a*7+i*0.9)+0.035*Math.sin(a*11-i*1.6))*Math.sin(t*3.14);return[x+0.02*Math.sin(a*5),0.6-sg+Math.cos(a)*r*f*0.88,Math.sin(a)*r*f];}));}skin(E.out,E.M,S,cl);for(let q=0;q<9;q++){const a=1.2+q*0.48,P=[];for(let i=0;i<=5;i++){const t=0.12+i*0.15,x=0.26+t*0.74,r=(0.36-0.14*t)*0.995+0.016;P.push([x,0.6-Math.max(0,-Math.cos(a+t*0.5))*0.06*Math.sin(t*3.14)+Math.cos(a+t*0.5)*r*0.9,Math.sin(a+t*0.5)*r]);}E.tb(P,0.012,0,q%2?c2:C.lo,5);}for(const s of[-1,1]){E.tb([[0.4,0.36,s*0.2],[0.6,0.28,s*0.16],[0.86,0.38,s*0.12]],0.05,0.1,c2,8);}E.hu([[0.3,0.12,0.2,0.34],[0.8,0.1,0.26,0.38]],0.03,0.03,C.gd);}
  // 角の丸い四角い砲身と太い帯（金具付き）
  E.hu([[0.94,0.2,0.4,0.8],[1.1,0.2,0.41,0.79],[2.05,0.17,0.44,0.76]],0.1,0.1,C.c);for(let q=0;q<5;q++){const x=1.02+q*0.22,w=0.212-q*0.007,a=0.392+q*0.007,b=0.808-q*0.007;E.hu([[x-0.035,w,a,b],[x+0.035,w,a,b]],0.1,0.1,q%2?C.hi:C.lo);for(const s of[-1,1]){const K=E.sd(s,w);K.pan(x-0.03,x+0.03,0.56,0.66,0.012,0,0.026,C.hi);K.box(x-0.018,x+0.018,0.585,0.635,0.026,0.036,DK);E.seam([[x+0.11,b-0.1,s*(w-0.014)],[x+0.11,a+0.1,s*(w-0.014)]],C.dk);}}
  // 先の箱：丸い照準・取っ手の輪・角の口
  E.hu([[1.98,0.19,0.4,0.78],[2.06,0.24,0.36,0.83],[2.42,0.24,0.36,0.82],[2.5,0.2,0.4,0.77]],0.07,0.07,C.hi);{const F=E.fr(2.5);F.pan(-0.15,0.15,0.45,0.72,0.05,-0.01,0.01,C.lo);F.ring(F.ci(0,0.585,0.115,20),F.ci(0,0.585,0.085,20),0,0.04,C.c);F.poly(F.ci(0,0.585,0.088,20),0,0.014,BK);for(const s of[-1,1]){F.bolts(s*0.17,0.46,s*0.17,0.72,0,3,0.016);F.grip(s*0.205,0.44,s*0.205,0.74,-0.03,0.12,0.02,C.c);}}E.la([[2.16,0.06],[2.26,0.1],[2.46,0.1]],0.9,0.04,C.c,18);E.cy([2.3,0.8,0.04],[2.3,0.88,0.04],0.08,C.lo,12);{const F=E.fr(2.462);F.poly(F.ci(0.04,0.9,0.078,16),0,0.01,'#3a4048');F.ring(F.ci(0.04,0.9,0.11,18),F.ci(0.04,0.9,0.08,18),-0.02,0.03,C.hi);F.poly(F.ci(0.04,0.9,0.05,16),0.01,0.016,'#8ab0c4',{em:1,glow:0.25});F.poly(F.ci(0.025,0.918,0.016,10),0.016,0.02,'#f0f8fc',{em:1,glow:0.5});}E.la([[2.3,0.112],[2.33,0.112]],0.9,0.04,C.lo,18);E.la([[2.38,0.11],[2.39,0.11]],0.9,0.04,C.dk,18);E.hu([[2.2,0.03,0.98,1.02],[2.34,0.03,0.99,1.03]],0.01,0.01,C.lo,0.04);for(const s of[-1,1]){const K=E.sd(s,0.24);K.bolts(2.12,0.42,2.38,0.42,0,3,0.018);K.bolts(2.12,0.75,2.38,0.75,0,3,0.018);E.lid(K,2.35,0.6,0.13,0.18,C.c,1);t9Bits(E,K,2.06,2.28,0.64,0.76,2,s+3,C,0.7);E.cy([2.2,0.58,s*0.23],[2.2,0.58,s*0.28],0.055,C.lo,14);E.cy([2.2,0.58,s*0.28],[2.2,0.58,s*0.3],0.03,DK,10);K.grip(2.06,0.5,2.06,0.7,0,0.07,0.018,C.c);}
  E.cam(1.78,0.76,0.0,0.17,0.26,0.1,C.c,'#38a0b8');E.hu([[1.7,0.085,0.76,0.82],[1.4,0.085,0.79,0.84]],0.02,0.01,C.lo);E.tb([[1.68,1.0,0.06],[1.5,0.98,0.06],[1.42,0.9,0.06],[1.42,0.8,0.06]],0.022,0.05,C.c);E.tb([[1.68,1.0,-0.06],[1.5,0.98,-0.06],[1.42,0.9,-0.06],[1.42,0.8,-0.06]],0.022,0.05,C.c);for(const s of[-1,1])E.tb([[1.2,0.79,s*0.13],[1.2,0.92,s*0.13],[0.62,0.98,s*0.17],[0.5,0.9,s*0.2]],0.02,0.05,C.hi);
  // 上の目の塔：四角い枠の窓・丸めた布・後ろの手すり
  R.cy([-0.12,0.96,0],[-0.12,1.04,0],0.34,C.lo,26);R.hu([[0.1,0.2,1.02,1.28],[0.04,0.24,1.0,1.32],[-0.34,0.24,1.0,1.32],[-0.4,0.2,1.03,1.28]],0.05,0.05,C.c);R.cam(0.26,1.02,0.14,0.18,0.24,0.2,C.hi,'#30a0b8');R.cam(0.18,1.16,-0.08,0.2,0.16,0.2,C.c,'#4a6070',2);R.cam(0.3,0.94,-0.22,0.16,0.12,0.2,C.hi,'#38a898');R.la([[0.1,0.05],[0.26,0.055]],1.06,-0.06,DK,12);R.cam(-0.3,1.12,0.34,0.17,0.17,0.12,C.hi,'#80b0d0');for(const s of[-1,1])t9Bits(R,R.sd(s,0.24),-0.34,0.0,1.06,1.28,3,s+3,C,0.8);
  {const P=[];for(let q=0;q<=14;q++){const t=q/14;P.push([0.1+0.03*Math.sin(t*9),1.36+0.02*Math.sin(t*17),-0.28+t*0.5]);}R.tb(P,0.065,0,'#b8ac90',12);for(let q=1;q<14;q+=2)R.cy([P[q][0],P[q][1],P[q][2]-0.012],[P[q][0],P[q][1],P[q][2]+0.012],0.072,q%4===1?'#8e8468':'#c8bca0',12);R.tb([[0.1,1.34,-0.28],[0.14,1.2,-0.32],[0.1,1.04,-0.3]],0.05,0.08,'#a89c80',10);}
  for(const [y,w] of[[1.12,0.2],[1.24,0.22]]){R.tb([[-0.4,y,-w],[-0.82,y+0.02,-w],[-0.9,y+0.02,0],[-0.82,y+0.02,w],[-0.4,y,w]],0.018,0.08,C.hi);}for(const s of[-1,1])for(const x of[-0.58,-0.78])R.tb([[x,0.92,s*0.21],[x,1.26,s*0.21]],0.015,0,C.lo);R.cam(-0.6,0.95,0.32,0.15,0.11,0.14,C.hi,'#4a90a8');R.ant(-0.96,0.82,-0.2,0.7,0.05);t9Bx(R,-0.98,-1.36,0.4,0.36,0.72,0,C.hi,C.lo,3,0.07);};
// 8 両箱の機関砲（絵 1347）
TURNFN.t9pods=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,-0.1,1.12),{BK,DK,GY,OR}=W4,g='#6a7076',or='#c87a3a';
  R.cy([0,0.11,0],[0,0.17,0],0.62,or,26);R.cy([0,0.17,0],[0,0.26,0],0.5,DK,22);t8Foot(R,0.58,0.12,0.26,C);for(let q=0;q<4;q++){const t=(q-1.5)*0.36;R.hu([[Math.cos(t)*0.6-0.04,0.05,0.14,0.23],[Math.cos(t)*0.6+0.05,0.05,0.14,0.23]],0.015,0.015,q%2?C.hi:GY,Math.sin(t)*0.6);R.fr(Math.cos(t)*0.6+0.05).pan(Math.sin(t)*0.6-0.03,Math.sin(t)*0.6+0.03,0.16,0.21,0.01,0,0.01,'#40a8d0',{em:1,glow:0.2});}
  // 真ん中の細い胴と、橙の目
  const Q=[[0.4,[[0.12,0.34],[0.17,0.4],[0.15,0.56],[0.09,0.62]]],[0.26,[[0.18,0.28],[0.24,0.4],[0.2,0.62],[0.12,0.72]]],[-0.4,[[0.2,0.26],[0.26,0.4],[0.22,0.64],[0.14,0.74]]],[-0.5,[[0.14,0.32],[0.2,0.42],[0.17,0.58],[0.1,0.66]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.1],[[0.3,-0.4,1,0.1,6]]);t8Gr2(R,Q,2,0.3,-0.4,4,7,C);for(const s of[-1,1]){R.cy([0.2,0.52,s*0.2],[0.2,0.52,s*0.27],0.07,C.hi,14);R.cy([0.2,0.52,s*0.27],[0.2,0.52,s*0.29],0.035,DK,10);}
  R.hu([[0.34,0.13,0.28,0.5],[0.52,0.13,0.28,0.5],[0.56,0.1,0.31,0.47]],0.05,0.05,or);R.fr(0.56).pan(-0.075,0.075,0.32,0.46,0.03,0,0.02,DK);{const F=R.fr(0.58);F.poly(F.ci(0,0.39,0.045,14),0,0.01,'#40c8e8',{em:1,glow:0.5});}R.hoop([0.5,0.48,-0.08],[0.5,0.48,0.08],0.06,[0.2,1,0]);
  // 黒い首：色のついた丸い目の群れと四角い画面
  R.hu([[0.2,0.14,0.7,1.04],[-0.3,0.16,0.7,1.04]],0.03,0.03,'#3c4248');R.hu([[0.36,0.13,0.74,1.0],[0.16,0.14,0.72,1.02]],0.04,0.04,GY,-0.05);{const F=R.fr(0.36);for(const [u,v,c] of[[-0.11,0.95,'#30b8c0'],[-0.02,0.95,'#d83848'],[-0.11,0.86,'#38a8d0'],[-0.02,0.86,'#d84858'],[-0.11,0.78,'#50a8e0'],[-0.02,0.78,'#b878d8']]){F.ring(F.ci(u-0.0,v,0.044,14),F.ci(u,v,0.032,14),0,0.05,'#2c3034');F.poly(F.ci(u,v,0.034,12),0,0.012,c,{em:1,glow:0.4});}}R.cam(0.38,0.76,0.15,0.2,0.2,0.3,'#50565c','#5878e0');{const K=R.sd(1,0.25);K.pan(0.12,0.3,0.79,0.93,0.02,-0.004,0.012,'#4a70d8',{em:1,glow:0.25});K.frame(0.1,0.32,0.77,0.95,0.03,0.02,-0.004,0.02,C.lo);}
  for(const s of[-1,1]){R.tb([[0.1,0.72,s*0.17],[-0.02,0.62,s*0.26],[-0.2,0.8,s*0.2],[-0.2,1.0,s*0.15]],0.024,0.07,s>0?or:DK);R.tb([[-0.24,0.7,s*0.18],[-0.34,0.5,s*0.28],[-0.4,0.3,s*0.24]],0.02,0.07,DK);}
  // 長い細い砲：太い段の根元 → まっすぐ → 先の鼓形
  E.hu([[0.2,0.1,1.02,1.22],[-0.36,0.1,1.02,1.22]],0.03,0.03,g);E.hu([[0.24,0.13,1.0,1.25],[0.12,0.13,1.0,1.25]],0.04,0.04,or);E.hu([[-0.02,0.12,1.01,1.24],[-0.1,0.12,1.01,1.24]],0.04,0.04,or);const rs=[[0.22,0.085],[0.4,0.085],[0.42,0.074],[0.58,0.072],[0.6,0.06],[0.74,0.058],[0.76,0.048]];for(let q=0;q<rs.length-1;q+=2)E.la([[rs[q][0],rs[q][1]],[rs[q+1][0],rs[q+1][1]]],1.12,0,q%4?'#5c6268':g,16);for(const x of[0.28,0.35,0.48,0.54,0.66])E.la([[x-0.012,x<0.4?0.094:x<0.6?0.082:0.067],[x+0.012,x<0.4?0.094:x<0.6?0.082:0.067]],1.12,0,DK,16);E.la([[0.74,0.047],[0.9,0.044],[2.5,0.033]],1.12,0,g,14);for(const x of[1.0,1.06])E.la([[x-0.01,0.05],[x+0.01,0.05]],1.12,0,DK,14);E.la([[2.46,0.044],[2.5,0.062],[2.58,0.062],[2.62,0.042],[2.66,0.042],[2.7,0.062],[2.78,0.062],[2.8,0.052]],1.12,0,'#5c6268',16);for(const s of[-1,1])for(const x of[2.54,2.74]){const K=E.sd(s,0.06);K.poly(K.ci(x,1.12,0.026,12),-0.006,0.004,BK);}t9Bore(E,2.79,1.12,0,0.05,'#8a9096','#4a5056',14);E.cy([0.5,1.12,0.07],[0.5,1.12,0.1],0.02,C.lo,8);E.la([[0.2,0.03],[0.62,0.026]],1.23,-0.05,DK,10);E.la([[0.24,0.026],[0.5,0.026]],1.0,0.05,GY,10);
  // 砲の上の箱と煙突形の頭
  E.hu([[0.14,0.12,1.24,1.4],[0.08,0.15,1.22,1.44],[-0.3,0.15,1.2,1.44],[-0.36,0.12,1.23,1.4]],0.05,0.05,C.c,0.04);for(const s of[-1,1]){const K=E.sd(s,0.15+s*0.04);K.poly(K.ci(-0.06,1.32,0.06,16),0,0.03,C.hi);K.poly(K.ci(-0.06,1.32,0.034,12),0.03,0.04,C.lo);K.bolts(-0.26,1.25,0.04,1.25,0,3,0.015);t9Bits(E,K,-0.32,-0.16,1.26,1.4,1,s+4,C,0.7);}E.hu([[0.06,0.07,1.43,1.54],[0.02,0.08,1.42,1.6],[-0.14,0.08,1.42,1.6],[-0.18,0.06,1.43,1.55]],0.03,0.02,g,0);E.hu([[0.02,0.085,1.5,1.52],[-0.14,0.085,1.5,1.52]],0.03,0.02,DK,0);E.tb([[0.1,1.24,-0.12],[0.16,1.42,-0.1],[0.04,1.46,-0.06]],0.026,0.05,or);E.la([[0.12,0.04],[0.24,0.045]],1.34,0.12,GY,12);E.fr(0.242).poly(E.fr(0.242).ci(0.12,1.34,0.034,12),0,0.006,'#d05060',{em:1,glow:0.3});
  // 両わきの大きな多面の箱
  for(const s of[-1,1]){const z=s*0.56,x0=0.42,q2=[[x0,[[0.1,0.42],[0.14,0.5],[0.14,0.8],[0.09,0.88]]],[x0-0.08,[[0.17,0.32],[0.22,0.42],[0.21,0.9],[0.14,0.98]]],[-0.9,[[0.17,0.32],[0.22,0.42],[0.21,0.9],[0.14,0.98]]],[-1.0,[[0.11,0.4],[0.16,0.48],[0.15,0.82],[0.1,0.9]]]],so=q2.map(([x,P])=>[x,P]);R.fa(so,C.c,z);
    const H=(x,g2,c,w)=>{const P=[];for(let i=0;i<4;i++){const [ww,y]=t8At(q2,x,i);P.push([x,y,z+ww+g2]);}for(let i=3;i>=0;i--){const [ww,y]=t8At(q2,x,i);P.push([x,y,z-ww-g2]);}R.tb(P,w,0,c,5);};for(const x of[0.3,0.06,-0.4,-0.82])H(x,0.002,'#4e4020',0.008);const K=R.sd(s,0.775);R.sd(s,0.775).pan(-0.32,0.0,0.46,0.86,0.06,-0.01,0.018,C.hi);K.bolts(0.16,0.5,0.16,0.84,0,4,0.016);K.bolts(-0.04,0.5,-0.28,0.5,0.014,3,0.015);K.bolts(-0.04,0.82,-0.28,0.82,0.014,3,0.015);K.pan(-0.22,-0.1,0.72,0.78,0.02,0.018,0.05,DK);for(const u of[-0.19,-0.13])K.poly(K.ci(u,0.75,0.022,10),0.05,0.06,'#a8b0b8');t9Bits(R,K,-0.78,-0.46,0.48,0.86,5,s>0?17:39,C);t9Bits(R,K,0.1,0.3,0.48,0.86,2,s>0?23:59,C);
    const F=R.fr(x0);F.pan(z-0.07,z+0.07,0.56,0.74,0.03,0,0.016,C.hi);F.bolts(z-0.1,0.5,z-0.1,0.8,0,3,0.016);F.bolts(z+0.1,0.5,z+0.1,0.8,0,3,0.016);R.hu([[0.36,0.05,0.48,0.56],[0.43,0.05,0.48,0.56]],0.015,0.015,C.lo,z+s*0.1);for(const x of[0.1,-0.5])R.tb([[x+0.16,0.975,z],[x+0.16,1.04,z],[x-0.2,1.04,z],[x-0.2,0.975,z]],0.02,0.03,C.hi);R.hu([[-0.3,0.1,0.97,1.01],[-0.7,0.1,0.97,1.01]],0.02,0.01,C.lo,z);
    for(const x of[0.14,-0.3])R.cy([x,0.5,s*0.2],[x,0.5,s*0.36],0.08,DK,14);R.hu([[0.2,0.06,0.26,0.36],[-0.8,0.06,0.26,0.36]],0.02,0.02,GY,s*0.48);for(const x of[-0.2,-0.7])R.hu([[x-0.05,0.06,0.27,0.35],[x+0.05,0.06,0.27,0.35]],0.02,0.02,C.hi,s*0.7);}
  R.cam(0.2,0.98,0.5,0.15,0.15,0.16,C.c,'#38a8c8');R.ant(0.0,0.98,0.62,1.0,0.03);R.hu([[-0.5,0.26,0.4,0.8],[-0.8,0.24,0.42,0.78]],0.04,0.04,DK);};
// 9 双眼の箱の頭（絵 1341）
TURNFN.t9eye=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.6,0.62),{BK,DK,GY}=W4,g='#70808e',g2='#50585f';
  R.cy([0,0.11,0],[0,0.2,0],0.56,C.gd,24);R.cy([0,0.18,0],[0,0.32,0],0.4,DK,20);t8Foot(R,0.54,0.12,0.3,C);for(let q=0;q<6;q++)R.tb([[0.5-q*0.2,0.32,0.3],[0.44-q*0.2,0.24,0.1],[0.4-q*0.2,0.24,-0.1],[0.5-q*0.2,0.32,-0.3]],0.022,0.08,q%2?DK:GY);
  // 前へ開いた大きな箱の胴。前の面は六角の枠で、奥に黒い双眼
  const Q=[[0.96,[[0.22,0.4],[0.3,0.52],[0.28,0.86],[0.2,0.95]]],[0.8,[[0.3,0.33],[0.4,0.46],[0.38,0.92],[0.28,1.02]]],[-0.1,[[0.36,0.3],[0.46,0.4],[0.44,0.92],[0.34,1.02]]],[-0.36,[[0.36,0.3],[0.46,0.4],[0.44,0.9],[0.34,1.0]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.5,-0.06],[[0.8,-0.3,1,0.05,8],[0.8,-0.3,1,0.96,8]]);t8Gr2(R,Q,2,0.7,-0.3,5,3,C);t8Gr2(R,Q,1,0.3,-0.3,5,35,C);
  {const F=R.fr(0.96),hx=(a,b)=>[[-a,0.67-b*0.5],[-a*0.7,0.67-b],[a*0.7,0.67-b],[a,0.67-b*0.5],[a,0.67+b*0.5],[a*0.7,0.67+b],[-a*0.7,0.67+b],[-a,0.67+b*0.5]];F.ring(hx(0.29,0.29),hx(0.21,0.21),-0.01,0.12,C.hi);F.ring(hx(0.215,0.215),hx(0.19,0.19),-0.01,0.09,C.dk);F.poly(hx(0.212,0.212),-0.01,0.012,BK);F.pan(-0.17,0.17,0.57,0.79,0.03,0.012,0.04,g2);for(const u of[-0.085,0.085]){F.ring(F.ci(u,0.69,0.086,20),F.ci(u,0.69,0.066,20),0.02,0.1,g);F.poly(F.ci(u,0.69,0.068,20),0.02,0.05,'#1c2228');F.poly(F.ci(u,0.69,0.044,18),0.05,0.054,'#34424e',{em:1,glow:0.12});F.poly(F.ci(u-0.02,0.715,0.012,8),0.054,0.058,'#c8dce8',{em:1,glow:0.4});}F.poly(F.ci(-0.12,0.53,0.036,12),0.012,0.06,GY);F.poly(F.ci(-0.12,0.53,0.02,10),0.06,0.064,'#48a8c8',{em:1,glow:0.3});F.pan(-0.05,0.15,0.5,0.555,0.02,0.012,0.04,GY);F.bolts(-0.02,0.528,0.12,0.528,0.04,3,0.01);F.pan(-0.14,0.14,0.8,0.86,0.02,0.012,0.06,GY);F.box(-0.004,0.004,0.6,0.78,0.04,0.07,DK);for(const [u,v] of[[-0.25,0.56],[-0.25,0.78],[0.25,0.56],[0.25,0.78],[-0.12,0.92],[0.12,0.92],[-0.12,0.42],[0.12,0.42]])F.bolt(u,v,0.12,0.02);for(const u of[-0.08,0.08]){R.la([[0.84,0.05],[1.1,0.05]],1.0,u,GY,12);t9Bore(R,1.1,1.0,u,0.045,'#8a98a4',DK,12);}R.cy([0.96,1.02,-0.3],[0.96,1.02,0.3],0.028,g,10);}
  // 横：上に尖った筒形のふくらみ、下に短い箱の銃、青い窓
  for(const s of[-1,1]){R.la([[-0.06,0.01],[0.1,0.08],[0.5,0.12],[0.9,0.1],[0.94,0.09]],0.88,s*0.42,C.hi,20);R.la([[0.92,0.105],[0.96,0.112],[1.02,0.112],[1.06,0.1]],0.88,s*0.42,C.lo,18);t9Bore(R,1.04,0.88,s*0.42,0.082,C.hi,C.dk,16);for(const x of[0.3,0.62])R.la([[x-0.006,x<0.5?0.103:0.1185],[x+0.006,x<0.5?0.103:0.1185]],0.88,s*0.42,'#5a4824',20);
    R.hu([[0.0,0.05,0.5,0.6],[0.2,0.08,0.46,0.66],[0.8,0.09,0.45,0.68],[0.86,0.08,0.47,0.66]],0.05,0.05,C.c,s*0.45);{const F=R.fr(0.86);F.pan(s*0.45-0.05,s*0.45+0.05,0.5,0.63,0.03,0,0.012,BK);F.frame(s*0.45-0.07,s*0.45+0.07,0.48,0.65,0.04,0.02,0,0.03,C.hi);}R.la([[0.74,0.03],[0.94,0.034]],0.7,s*0.45,g,10);{const K=R.sd(s,0.54);K.ring(K.ci(0.56,0.57,0.06,18),K.ci(0.56,0.57,0.05,18),0,0.004,'#e0dccc');t9Bits(R,K,0.2,0.44,0.5,0.64,2,s+6,C,0.7);}
    const K=R.sd(s,0.458);K.pan(-0.26,-0.02,0.56,0.7,0.03,-0.01,0.02,'#48606e');K.frame(-0.28,0.0,0.54,0.72,0.035,0.022,-0.01,0.035,C.lo);for(const a of[-0.27,-0.01])for(const b of[0.55,0.71])K.bolt(a,b,0.035,0.012);}
  // 後ろの長い箱：太い帯と金具
  R.hu([[-0.36,0.4,0.32,0.96],[-0.42,0.4,0.32,0.96]],0.04,0.04,DK);R.hu([[-0.4,0.44,0.28,1.0],[-0.44,0.47,0.26,1.03],[-1.5,0.45,0.28,0.98],[-1.56,0.41,0.32,0.93]],0.05,0.05,C.c);for(const [x,c,w] of[[-0.5,C.hi,0.05],[-0.66,C.lo,0.025],[-1.14,C.lo,0.02],[-1.44,C.hi,0.05]])R.hu([[x-w,0.488+x*0.012,0.248,1.044+x*0.035],[x+w,0.488+x*0.012,0.248,1.044+x*0.035]],0.05,0.05,c);for(const s of[-1,1]){const K=R.sd(s,0.463);t9Bits(R,K,-1.36,-0.74,0.36,0.9,10,s>0?13:71,C,0.9);for(const x of[-0.5,-1.44]){const J=R.sd(s,0.478);for(const v of[0.36,0.6,0.86]){J.pan(x-0.035,x+0.035,v-0.05,v+0.05,0.015,0,0.04,v>0.5&&v<0.7?GY:C.lo);J.bolt(x,v,0.04,0.014);}}R.cy([-0.36,0.4,s*0.46],[-0.36,0.9,s*0.46],0.03,GY,10);for(const x of[-0.6,-0.9,-1.2])R.cy([x,0.98,s*0.34],[x,1.06,s*0.34],0.035,C.lo,10);}
  // 片側へ張り出した腕：上に二連の短い砲、下に長い機銃
  for(const s of[-1]){const z=s*0.68;R.hu([[0.56,0.12,0.5,0.96],[0.3,0.12,0.5,0.96]],0.04,0.04,C.lo,s*0.52);E.hu([[0.3,0.1,0.84,1.04],[0.5,0.14,0.78,1.1],[1.1,0.14,0.8,1.1],[1.2,0.12,0.83,1.08]],0.06,0.06,C.c,z);for(const x of[0.66,0.92])E.hu([[x-0.018,0.15,0.77,1.112],[x+0.018,0.15,0.77,1.112]],0.06,0.06,C.lo,z);for(const a of[-0.065,0.065]){E.la([[1.18,0.06],[1.3,0.06]],0.96,z+a,C.lo,14);E.la([[1.28,0.048],[1.46,0.046]],0.96,z+a,C.hi,14);t9Bore(E,1.46,0.96,z+a,0.052,C.hi,GY,14);}E.hu([[0.44,0.12,0.46,0.7],[0.94,0.12,0.46,0.7],[1.0,0.1,0.49,0.68]],0.05,0.05,C.hi,z);for(const x of[0.6,0.8])E.hu([[x-0.016,0.13,0.45,0.712],[x+0.016,0.13,0.45,0.712]],0.05,0.05,C.lo,z);E.tb([[0.5,0.78,z-0.08],[0.56,0.74,z-0.08],[0.5,0.7,z-0.08]],0.03,0.03,DK);E.cy([0.5,0.7,z],[0.5,0.8,z],0.06,GY,12);E.la([[0.98,0.06],[1.12,0.055]],0.58,z,g2,12);E.la([[1.1,0.034],[1.9,0.026]],0.58,z,g,10);for(const x of[1.18,1.26,1.34])E.la([[x-0.012,0.044],[x+0.012,0.044]],0.58,z,DK,10);E.la([[1.84,0.038],[1.94,0.038]],0.58,z,g2,10);t9Bits(E,E.sd(s,0.82),0.5,1.1,0.84,1.04,4,11,C,0.7);}
  for(const s of[1]){E.la([[0.96,0.04],[1.1,0.036]],0.34,s*0.16,g2,10);E.la([[1.08,0.026],[1.7,0.02]],0.34,s*0.16,g,10);E.la([[1.64,0.034],[1.74,0.034]],0.34,s*0.16,g2,10);E.hu([[0.4,0.07,0.26,0.4],[1.0,0.07,0.27,0.41]],0.02,0.02,C.lo,s*0.16);}
  // 上の機銃と、丸い輪の見張り台
  R.cy([0.36,1.0,0.02],[0.36,1.1,0.02],0.13,C.lo,16);t9Mg(E,0.36,1.2,0.02,1.0,C,1.05);t9Bx(R,0.26,0.06,0.09,1.06,1.24,0.14,C.c,C.lo,0,0.03);R.fa([[0.04,[[0.14,1.0],[0.15,1.02],[0.06,1.12]]],[-0.1,[[0.16,1.0],[0.17,1.02],[0.1,1.24]]],[-0.32,[[0.16,1.0],[0.17,1.02],[0.1,1.2]]]],C.hi,0.0);R.cam(-0.0,1.16,0.0,0.16,0.14,0.14,C.c,'#4a90c0');for(const s of[-1,1]){R.cy([-0.2,1.16,s*0.12],[-0.2,1.16,s*0.18],0.07,C.lo,14);}R.cy([-0.56,1.02,-0.1],[-0.56,1.09,-0.1],0.16,C.hi,18);R.hoop([-0.7,1.02,0.18],[-0.94,1.02,0.18],0.07,[0,1,0]);};
/* ---- その3 10〜16 車体の前の形（「前後」→「ボンネット」。CFG.bon の k＝ta_*。車台の幅いっぱい。付けるとバンパーは描かない） ---- */
Object.assign(BONK,{ta_prow:['赤い灯りの舳先（砂漠の絵）',2.5,1.35,9],ta_quad:['四つ目の鼻（砂漠の絵）',2.1,1.4,8],ta_flat:['平たい鋲の鼻（砂漠の絵）',2.2,0.95,8],ta_jeep:['縦格子と丸目の鼻（砂漠の絵）',2.0,1.15,8],ta_wave:['うねる鼻（砂漠の絵）',2.4,1.5,9],ta_high:['高い舳先の運転席（砂漠の絵）',2.7,3.2,12],ta_turt:['亀の甲の前面（砂漠の絵）',2.0,2.1,10]});
Object.assign(BONSN,{ta_prow:'赤い灯りの舳先<small>バンパーなし</small>',ta_quad:'四つ目の鼻<small>バンパー付き</small>',ta_flat:'平たい鋲の鼻<small>バンパーなし</small>',ta_jeep:'縦格子と丸目<small>バンパー付き</small>',ta_wave:'うねる鼻<small>バンパー付き</small>',ta_high:'高い舳先の運転席<small>バンパーなし</small>',ta_turt:'亀の甲の前面<small>バンパーなし</small>'});
const isTA=k=>typeof k==='string'&&k.startsWith('ta_')&&!!BONK[k];
// なめらかな殻：x ごとの半幅 w(x)・高さ t(x)・下の高さ b(x)。at(x,z) で面に沿って描く道具を返す
function taShell(G,xs,w,t,b,pw,col,y0){const ring=c=>{const a=w(c),h=t(c),P=[[c,b(c),a*0.97]];for(let q=0;q<=18;q++){const r=q/18*Math.PI,C=Math.cos(r),S=Math.sin(r);P.push([c,y0+h*Math.pow(Math.max(S,0),pw),Math.sign(C)*a*Math.pow(Math.abs(C),pw)]);}P.push([c,b(c),-a*0.97]);return P;};
  skin(G.out,G.M,xs.map(ring),col);const hy=(c,z)=>{const q=Math.pow(Math.min(1,Math.abs(z)/w(c)),1/pw);return y0+t(c)*Math.pow(Math.sqrt(Math.max(0,1-q*q)),pw);};
  const at=(c,z,lift)=>{const d=0.03,y=hy(c,z),n=norm([-(hy(c+d,z)-hy(c-d,z)),2*d,-(hy(c,z+d)-hy(c,z-d))]),U=norm([0,1,2].map(i=>[0,0,1][i]-n[i]*n[2]));return G.fc([c,y+(lift||0),z],U,v3.cross(n,U),n);};return{hy,at,ring};}
// 車の前照灯：金属の縁・反射の鉢・レンズの筋
function taLamp(F,u,v,r,rim,gl){F.ring(F.ci(u,v,r*1.16,22),F.ci(u,v,r*0.92,22),-0.02,0.045,rim||'#a8aeb2');F.poly(F.ci(u,v,r*0.93,22),-0.02,0.006,'#6a7076');F.poly(F.ci(u,v,r*0.86,20),0.006,0.026,gl||'#d8dcd8',{em:1,glow:0.22},0.8);for(const a of[-0.4,0,0.4])F.box(u+a*r-0.006,u+a*r+0.006,v-r*0.55,v+r*0.55,0.026,0.03,'#9aa4a8');F.poly(F.ci(u-r*0.28,v+r*0.3,r*0.16,8),0.03,0.034,'#ffffff',{em:1,glow:0.5});}
// 面のあちこちに付く、こぶ付きの大きな鋲（絵の「ごつごつ」）
function taKnob(K,u,v,s,C,t){if(t<0.4){K.poly(K.ci(u,v,0.05*s,10),0,0.035*s,C.lo,null,0.85);K.poly(K.ci(u,v,0.028*s,8),0.035*s,0.055*s,W4.BT);}else if(t<0.7){K.pan(u-0.07*s,u+0.07*s,v-0.032*s,v+0.032*s,0.02*s,0,0.04*s,C.hi,null,0.85);K.bolt(u-0.04*s,v,0.04*s,0.014*s);K.bolt(u+0.04*s,v,0.04*s,0.014*s);}else K.grip(u-0.06*s,v,u+0.06*s,v,0,0.055*s,0.013*s,C.lo);}
// 断面の面の上の1点に、面の向きで描く道具（f＝その段の下0〜上1）
const taPt=(G,S,e,x,m,f)=>{const p=(c,g)=>{const a=t8At(S,c,m),b=t8At(S,c,m+1);return[c,a[1]+(b[1]-a[1])*g,e*(a[0]+(b[0]-a[0])*g)];},o=p(x,f),a=p(x+0.06,f),b=p(x-0.06,f),c=p(x,Math.min(1,f+0.1)),d=p(x,Math.max(0,f-0.1)),D=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]];const u=D(b,a),v=D(c,d),k=(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);return G.fc(o,u,v.map((q,i)=>q-k*u[i]),[0,m?0.3:-0.3,e]);};
// 丸い殻の上に、板・ふた・丸い栓・鋲・短い刻みをちりばめる
function taBits(sh,w,x0,x1,z0,z1,n,seed,q,C,av){const r=t9Rn(seed);for(let i=0;i<n;i++){const c=x0+(x1-x0)*r(),z=w(c)*(z0+(z1-z0)*r()),t=r(),a=(0.06+r()*0.1)*q;if(av&&av(c,z))continue;const K=sh.at(c,z);if(t<0.26){K.pan(-a,a,-a*0.6,a*0.6,0.03*q,-0.02,0.028*q,[C.hi,C.lo][r()*2|0],null,0.93);for(const e of[-1,1])K.bolt(e*a*0.7,0,0.028*q,0.013*q);}else if(t<0.4)K.bolts(-a*1.5,0,a*1.5,0,0,4,0.016*q);else if(t<0.55){K.ring(K.ci(0,0,a*0.48,14),K.ci(0,0,a*0.3,14),-0.02,0.035*q,C.hi);K.poly(K.ci(0,0,a*0.3,12),-0.02,0.015,C.lo);}else if(t<0.72)K.box(-a*0.5,a*0.5,-0.008*q,0.008*q,-0.01,0.004,C.dk);else if(t<0.84)K.pan(-a*0.3,a*0.3,-a*0.4,a*0.4,0.012,-0.01,0.03*q,C.lo,null,0.85);else taKnob(K,0,0,0.75*q,C,r());}}
// 断面の間を細かく分けて、ねじれた面をなめらかに
const taDense=(S,d)=>{const O=[];for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],n=Math.max(1,Math.round(Math.abs(a[0]-b[0])/d));for(let q=0;q<n;q++){const t=q/n;O.push([a[0]+(b[0]-a[0])*t,a[1].map((p,m)=>[p[0]+(b[1][m][0]-p[0])*t,p[1]+(b[1][m][1]-p[1])*t])]);}}O.push(S[S.length-1]);return O;};
// 殻のわき（ほぼ垂直の面）に、板・ふた・栓・鋲
function taSide(G,w,x0,x1,y0,y1,n,seed,q,C,av){const r=t9Rn(seed);for(const e of[-1,1])for(let i=0;i<n;i++){const c=x0+(x1-x0)*(i+r())/n,y=y0+(y1-y0)*r(),t=r(),a=(0.07+r()*0.09)*q;if(av&&av(c,y))continue;const d=(w(c+0.05)-w(c-0.05))/0.1,K=G.fc([c,y,e*(w(c)-0.004)],[-1,0,-e*d],[0,1,0],[0,0,e]);if(t<0.34){K.pan(-a*1.2,a*1.2,-a*0.8,a*0.8,0.03,-0.03,0.035,[C.hi,C.lo][r()*2|0],null,0.94);for(const u of[-1,1])for(const v of[-1,1])K.bolt(u*a*0.95,v*a*0.55,0.035,0.013);}else if(t<0.5)K.bolts(-a*1.6,0,a*1.6,0,0,4,0.017);else if(t<0.64){K.ring(K.ci(0,0,a*0.55,14),K.ci(0,0,a*0.35,14),-0.02,0.035,C.hi);K.poly(K.ci(0,0,a*0.35,12),-0.02,0.015,C.lo);}else if(t<0.76)K.box(-a*0.7,a*0.7,-0.008,0.008,0,0.005,C.dk);else taKnob(K,0,0,0.85*q,C,r());}}
const taHook=(G,x,y,z)=>{const {GY}=W4,c=T8C();G.hu([[x-0.06,0.06,y-0.09,y+0.09],[x+0.04,0.06,y-0.09,y+0.09]],0.02,0.02,c.lo,z);G.tb([[x+0.02,y+0.05,z-0.04],[x+0.1,y+0.02,z-0.045],[x+0.12,y-0.12,z-0.04],[x+0.12,y-0.12,z+0.04],[x+0.1,y+0.02,z+0.045],[x+0.02,y+0.05,z+0.04]],0.022,0.04,GY,8);};
function taHull(out,x,z0,z1,cl){const bb=bonOf(),k=bb.k,s=bb.s||1,L=bonLen(),W=(z1-z0)/2,zc=(z0+z1)/2,G=T8K(x,zc,0,out,1,0,0,0),C=T8C(),{BK,DK,GY,RD}=W4,yb=Math.max(cl+0.05,FY-0.95),H=BONK[k][2]*s,q0=clamp(W/1.9,0.8,1.6),st='#8a9298',s2='#6a7278';const rn=t9Rn(k.length*131+k.charCodeAt(3));
  if(k==='ta_prow'){ // 絵 1330：前へ突き出した舳先。縁の角に赤い灯りと黄色い輪、下は奥へ逃げる大きな斜めの板
    const red='#c0303a',yl='#b8a030',z5=0.34*s,S=[[L,[[W*0.84,FY+z5+0.12],[W*0.94,FY+z5+0.2],[W*0.92,FY+z5+0.36],[W*0.8,FY+z5+0.44]]],[L*0.84,[[W*0.86,FY+z5*0.7-0.04],[W*1.0,FY+z5+0.08],[W*0.98,FY+z5+0.42],[W*0.82,FY+z5+0.54]]],[L*0.4,[[W*0.84,yb+0.12],[W*1.04,FY+0.02],[W*1.04,FY+H*0.66],[W*0.8,FY+H*0.86]]],[0.1,[[W*0.84,yb],[W*1.06,FY-0.1],[W*1.06,FY+H*0.66],[W*0.84,FY+H]]],[-0.02,[[W*0.84,yb],[W*1.06,FY-0.1],[W*1.06,FY+H*0.66],[W*0.84,FY+H]]]];
    G.fa(taDense(S,0.16),C.c);t8Skin(G,S,[L*0.62,L*0.22],[[L*0.92,0.06,1,0.92,Math.round(L*5)],[L*0.9,0.06,1,0.08,Math.round(L*5)],[L*0.86,0.06,2,0.85,Math.round(L*4)]]);
    const YN=FY+z5*0.75-0.02,FZ=FY+z5;// 下の斜めの板：左右の羽板と、真ん中の一段引っこんだ板
    const D=G.fc([L*0.88,YN,0],[0,0,1],[-L*0.46,yb+0.12-YN,0],[1,-1,0]),l=Math.hypot(L*0.46,YN-yb-0.12);
    for(const e of[-1,1]){D.poly([[e*W*0.46,0.02],[e*W*0.82,0.02],[e*W*0.8,l*1.04],[e*W*0.5,l*1.04]],-0.02,0.09,C.lo,null,0.97);D.bolts(e*W*0.52,0.1,e*W*0.78,0.1,0.09,3,0.02);D.bolts(e*W*0.54,l*0.94,e*W*0.76,l*0.94,0.09,3,0.02);G.lid(D,e*W*0.65,l*0.5,W*0.2,l*0.4,C.c);t9Scat(G,G.fc([L*0.88+0.03,YN-0.05,e*W*0.65],[0,0,1],[-L*0.46,yb+0.12-YN,0],[1,-1,0]),W*0.12,0.1,l*0.9,4,31+e,0.7);}
    D.pan(-W*0.42,W*0.42,-0.04,l*0.66,0.08,0,0.06,C.c,null,0.97);D.frame(-W*0.42,W*0.42,-0.04,l*0.66,0.08,0.05,0.04,0.085,C.hi);for(let q=0;q<6;q++){const u=(rn()*2-1)*W*0.34,v=l*(0.08+rn()*0.46);D.poly(D.ci(u,v,0.045,10),0.06,0.075,DK);}D.box(-0.006,0.006,0,l*0.6,0.06,0.066,C.dk);D.pan(-W*0.3,W*0.3,-0.16,-0.06,0.03,-0.01,0.05,DK);for(let q=0;q<5;q++)D.box(-W*0.26+q*W*0.12,-W*0.2+q*W*0.12,-0.15,-0.07,0.05,0.07,C.lo);
    // 巻き上げの胴と、けん引の金具
    {const c=L*0.56,y=yb+0.3;G.cy([c,y,-W*0.4],[c,y,W*0.4],0.14*q0,C.lo,18);for(const z of[-0.3,-0.12,0.1,0.28])G.cy([c,y,z*W-0.04],[c,y,z*W+0.04],0.165*q0,z>0?C.hi:C.dk,18);for(const e of[-1,1]){G.cy([c,y,e*W*0.4],[c,y,e*W*0.47],0.19*q0,C.c,18);G.cy([c,y,e*W*0.47],[c,y,e*W*0.49],0.08,DK,12);}for(const e of[-1,1]){G.hu([[c-0.1,0.16*q0,yb-0.02,yb+0.16],[c+0.16,0.16*q0,yb-0.02,yb+0.16]],0.04,0.04,C.c,e*W*0.22);G.fr(c+0.16).pan(e*W*0.22-0.11*q0,e*W*0.22+0.11*q0,yb+0.02,yb+0.12,0.03,0,0.02,DK);G.tb([[c+0.14,yb+0.03,e*W*0.22-0.1],[c+0.26,yb+0.0,e*W*0.22-0.08],[c+0.26,yb+0.0,e*W*0.22+0.08],[c+0.14,yb+0.03,e*W*0.22+0.1]],0.024,0.05,GY);}}
    // 縁の角の赤い灯り・黄色い輪・白い小さな灯り
    const F=G.fr(L);F.pan(-W*0.56,W*0.56,FZ+0.16,FZ+0.38,0.05,-0.01,0.05,C.hi);F.bolts(-W*0.52,FZ+0.33,W*0.52,FZ+0.33,0.05,Math.round(W*5),0.018);F.box(-W*0.5,W*0.5,FZ+0.2,FZ+0.215,0.05,0.056,C.dk);
    for(const e of[-1,1]){const z=e*W*0.74,r=0.085*q0;G.hu([[L-0.2,0.2*q0,FZ+0.14,FZ+0.42],[L+0.1,0.2*q0,FZ+0.15,FZ+0.41]],0.06,0.05,C.c,z);const J=G.fr(L+0.1);J.frame(z-0.19*q0,z+0.19*q0,FZ+0.16,FZ+0.4,0.05,0.03,-0.01,0.05,C.hi);J.pan(z-0.165*q0,z+0.165*q0,FZ+0.185,FZ+0.375,0.03,-0.01,0.01,DK);for(let q=0;q<3;q++){const u=z+(q-1)*0.1*q0;G.la([[L+0.06,r*0.7],[L+0.16,r*0.7],[L+0.2,r*0.5]],FZ+0.28,u,red,12);J.poly(J.ci(u-0.015,FZ+0.305,0.016,6),0.1,0.104,'#ffb0b0',{em:1,glow:0.5});}
      G.tb([[L+0.04,FZ+0.06,z-0.13*q0],[L+0.3,FZ+0.1,z-0.13*q0],[L+0.3,FZ+0.46,z-0.13*q0],[L+0.06,FZ+0.48,z-0.13*q0]],0.024,0.08,yl,8);G.tb([[L+0.04,FZ+0.06,z+0.13*q0],[L+0.3,FZ+0.1,z+0.13*q0],[L+0.3,FZ+0.46,z+0.13*q0],[L+0.06,FZ+0.48,z+0.13*q0]],0.024,0.08,yl,8);G.tb([[L+0.3,FZ+0.28,z-0.13*q0],[L+0.3,FZ+0.28,z+0.13*q0]],0.02,0,yl,7);
      G.hu([[L-0.26,0.09*q0,FZ-0.12,FZ+0.12],[L-0.02,0.09*q0,FZ-0.1,FZ+0.12]],0.03,0.03,C.c,e*W*0.6);const N=G.fr(L-0.02);N.frame(e*W*0.6-0.08*q0,e*W*0.6+0.08*q0,FZ-0.08,FZ+0.1,0.03,0.02,-0.01,0.05,C.hi);N.pan(e*W*0.6-0.06*q0,e*W*0.6+0.06*q0,FZ-0.06,FZ+0.08,0.02,0,0.016,'#d8e0e4',{em:1,glow:0.3});
      const K=t8Face(G,S,e,L*0.4,0.05,1),h=H*0.6;G.lid(K,L*0.2,h*0.5,0.4,h*0.5,C.hi,1);for(const [u,v] of[[0.06,0.3],[0.06,0.75],[L*0.32,0.3],[L*0.32,0.8]]){K.ring(K.ci(u,h*v,0.075,14),K.ci(u,h*v,0.04,14),0,0.045,C.hi);K.poly(K.ci(u,h*v,0.04,10),0,0.02,DK);}const V=t8Face(G,S,e,L*0.84,L*0.42,1);t9Scat(G,G.fc([L*0.62,FY+0.1,e*W*1.02],[-1,0,0],[0,1,0],[0,0,e]),L*0.16,0.06,H*0.42,6,12+e,q0*0.8);V.grip(0.1,H*0.3,0.34,H*0.3,0,0.07,0.016,C.hi);
      // 上の角の締め付けの帯
      const c=L*0.26,y=t9Top(S,c);G.tb([[c+0.3,y-0.16,e*W*0.84],[c+0.1,y+0.1,e*W*0.8],[c-0.12,y+0.46,e*W*0.74]],0.03,0.05,s2,8);G.tb([[c+0.22,y-0.14,e*W*0.9],[c+0.02,y+0.1,e*W*0.86],[c-0.18,y+0.44,e*W*0.78]],0.03,0.05,s2,8);for(let q=0;q<3;q++){const t=q/2;G.hu([[c+0.2-t*0.3,0.07,y-0.1+t*0.44,y+0.0+t*0.44],[c+0.3-t*0.3,0.07,y-0.1+t*0.44,y+0.0+t*0.44]],0.02,0.02,q%2?GY:C.lo,e*W*(0.88-t*0.1));}G.fa([[c+0.12,[[0.04,y-0.06],[0.05,y],[0.04,y+0.2]]],[c-0.08,[[0.09,y-0.06],[0.1,y],[0.06,y+0.56]]],[c-0.36,[[0.09,y-0.06],[0.1,y],[0.07,y+0.6]]]],C.hi,e*W*0.62);}
    // 上の面：板・ふた・吊り輪・赤い箱
    const T1=t9Deck(G,S,L*0.83,L*0.41),T2=t9Deck(G,S,L*0.4,0.1),a1=Math.hypot(L*0.42,H*0.3);t9Scat(G,T1,W*0.72,0.06,a1*0.95,Math.round(W*a1*7),9,q0,[[-W*0.5,-W*0.3,0,0.35],[W*0.3,W*0.5,0,0.35]]);t9Scat(G,T2,W*0.66,0.1,L*0.28,Math.round(W*5),29,q0,[[-W*0.8,-W*0.5,0,9],[W*0.5,W*0.8,0,9]]);for(const e of[-1,1]){const c=L*0.78;G.hu([[c-0.1,0.09,t9Top(S,c)-0.04,t9Top(S,c)+0.16],[c+0.1,0.09,t9Top(S,c)-0.04,t9Top(S,c)+0.12]],0.03,0.02,e>0?red:C.hi,e*W*0.4);G.hoop([L*0.58,t9Top(S,L*0.58),e*W*0.2],[L*0.46,t9Top(S,L*0.46),e*W*0.2],0.1,[0.3,1,0]);}}
  else if(k==='ta_quad'){ // 絵 1331：丸くふくらんだ鼻。金属の網の口、左右に四つ目の灯り、下に曲げ管の枠、丸い鏡
    const w=c=>W*(1.0-0.1*Math.pow(clamp(c/L,0,1),2)),t=c=>H*(1.06-0.4*Math.pow(clamp(c/L,0,1),1.7)-0.1*Math.pow(clamp(c/L,0,1),8)),sh=taShell(G,[-0.02,L*0.15,L*0.32,L*0.5,L*0.66,L*0.8,L*0.9,L*0.96,L],w,t,c=>FY-0.3,0.5,C.c,FY-0.1),y0=FY-0.06,yT=FY-0.1+t(L),h=yT-y0;
    for(const z of[0,-W*0.42,W*0.42])G.seam([0.06,0.3,0.55,0.8,0.95].map(q=>[L*q,sh.hy(L*q,z)+0.004,z]));G.seam(sh.ring(L*0.44).slice(1,-1).map(p=>[p[0],p[1]+0.003,p[2]*1.002]));
    const F=G.fr(L),gw=W*0.5;F.pan(-W*0.88,W*0.88,y0-0.02,yT-0.1*h,0.09,-0.02,0.04,C.lo);F.pan(-gw+0.05,gw-0.05,y0+h*0.12,y0+h*0.74,0.07,0.04,0.055,'#98a2a6');{const n=Math.round(gw*26);for(let q=0;q<n;q++){const u=-gw+0.1+(gw*2-0.2)*q/(n-1);F.box(u-0.005,u+0.005,y0+h*0.16,y0+h*0.7,0.055,0.066,q%3?'#7c868a':'#b4bcc0');}for(let q=1;q<6;q++)F.box(-gw+0.08,gw-0.08,y0+h*(0.14+q*0.1)-0.005,y0+h*(0.14+q*0.1)+0.005,0.055,0.07,'#868f93');}
    const tube=(P,r,c)=>G.tb([...P,P[0]].map(([u,v])=>[L+0.1,v,u]),r,0,c||st,9);tube(F.rr(-gw,gw,y0+h*0.06,y0+h*0.8,0.1,4),0.034);tube(F.rr(-W*0.9,W*0.9,y0+h*0.0,y0+h*0.86,0.12,4),0.034);for(const e of[-1,1]){G.tb([[L+0.1,y0+h*0.43,e*gw],[L+0.1,y0+h*0.43,e*(gw+0.06)]],0.03,0,st);for(const u of[0.2,0.55,0.85])G.tb([[L-0.05,y0+h*0.86-0.02,e*W*u],[L+0.1,y0+h*0.86,e*W*u]],0.022,0,st);
      const zc2=e*(gw+(W*0.9-gw)/2+0.01),r=Math.min((W*0.9-gw)*0.205,h*0.19);F.frame(zc2-r*2.5,zc2+r*2.5,y0+h*0.43-r*2.5,y0+h*0.43+r*2.5,0.05,0.04,0.03,0.09,C.hi);F.pan(zc2-r*2.25,zc2+r*2.25,y0+h*0.43-r*2.25,y0+h*0.43+r*2.25,0.04,0.03,0.05,DK);const E=G.fr(L+0.05);for(const a of[-1,1])for(const b of[-1,1])taLamp(E,zc2+a*r*1.12,y0+h*0.43+b*r*1.12,r*0.92,st,b>0?'#d8dcd8':'#c8b898');}
    // 上の留め具・板の段・通気の羽
    for(const z of[-W*0.5,0,W*0.5]){const K=sh.at(L*0.7,z);K.pan(-0.06,0.06,-0.12,0.1,0.03,-0.01,0.06,C.lo);K.pan(-0.1,0.1,-0.02,0.03,0.02,0.06,0.09,GY);K.grip(0,-0.1,0,0.08,0.08,0.06,0.016,C.hi);}for(const [c,z] of[[0.5,-0.2],[0.46,0.24],[0.34,0.5],[0.3,-0.52]]){const K=sh.at(L*c,W*z);K.pan(-0.12,0.12,-0.07,0.07,0.04,-0.01,0.05,C.hi,null,0.9);K.box(-0.08,0.08,-0.01,0.01,0.05,0.06,DK);}{const K=sh.at(L*0.18,0);for(let q=0;q<6;q++)K.pan(-W*0.2,W*0.2,-0.2+q*0.07,-0.155+q*0.07,0.015,-0.01,0.05,q%2?GY:'#3a4046');K.frame(-W*0.23,W*0.23,-0.24,0.24,0.06,0.04,-0.01,0.04,C.lo);}
    taSide(G,w,L*0.08,L*0.92,FY+0.0,FY+H*0.42,Math.round(L*5),141,q0,C);
    taBits(sh,w,L*0.08,L*0.94,-0.97,0.97,Math.round(W*26),71,q0,C,(c,z)=>Math.abs(z)<W*0.28&&c<L*0.34);
    for(let q=0;q<Math.round(W*9);q++){const c=L*(0.08+rn()*0.84),z=w(c)*(rn()*1.7-0.85);if(Math.abs(z)<W*0.28&&c<L*0.34)continue;taKnob(sh.at(c,z),0,0,0.7*q0,C,rn());}
    for(const e of[-1,1]){const K=G.sd(e,W*0.93),y=FY+0.15;
      // 丸い鏡とアンテナ
      const c=L*0.56,yy=sh.hy(c,W*0.66);G.tb([[c,yy-0.05,e*W*0.66],[c,yy+0.36,e*W*0.7],[c+0.02,yy+0.62,e*W*0.76]],0.028,0.05,st,8);G.cy([c,yy-0.04,e*W*0.66],[c,yy+0.08,e*W*0.66],0.06,s2,10);G.la([[c+0.06,0.17],[c+0.02,0.185],[c-0.04,0.15],[c-0.07,0.06]],yy+0.74,e*W*0.78,'#9cb0ac',20);G.cy([c-0.07,yy+0.74,e*W*0.78],[c-0.085,yy+0.74,e*W*0.78],0.05,s2,10);}G.ant(L*0.72,sh.hy(L*0.72,W*0.6),-W*0.6,0.9,0.1);
    // 下：曲げ管の枠と、奥の機械（軸・油圧・二つの灯り）
    {const gy=y0-0.1,P=F.rr(-W*0.5,W*0.5,gy-0.22,gy+0.04,0.08,4);G.tb([...P,P[0]].map(([u,v])=>[L+0.16,v,u]),0.03,0,st,8);for(const u of[-0.3,-0.08,0.14,0.32])G.tb([[L+0.16,gy-0.22,u*W],[L+0.16,gy+0.04,u*W]],0.022,0,st);for(const e of[-1,1])G.tb([[L+0.16,gy-0.08,e*W*0.5],[L-0.1,gy-0.02,e*W*0.6]],0.03,0.05,s2);}
    G.hu([[L*0.86,W*0.56,yb+0.18,FY-0.18],[0,W*0.6,yb+0.06,FY-0.2]],0.06,0.05,DK);for(const e of[-1,1]){G.tb([[L*0.8,yb+0.2,e*W*0.1],[L*0.74,yb+0.16,e*W*0.5],[L*0.7,yb+0.3,e*W*0.88]],0.055,0.1,C.lo,10);G.cy([L*0.6,yb+0.24,e*W*0.3],[L*0.6,FY-0.1,e*W*0.74],0.06,s2,12);for(let q=0;q<5;q++){const t=0.2+q*0.14;G.cy([L*0.6,yb+0.24+(FY-0.34-yb)*t,e*W*(0.3+0.44*t)-0.012],[L*0.6,yb+0.24+(FY-0.34-yb)*t,e*W*(0.3+0.44*t)+0.012],0.09,q%2?DK:st,12);}G.tb([[L*0.86,FY-0.3,e*W*0.3],[L*0.94,FY-0.44,e*W*0.2],[L*0.86,yb+0.3,e*W*0.24]],0.026,0.08,DK);}
    {const y=yb+0.1;G.hu([[L*0.7,0.2*q0,y,y+0.22],[L*0.96,0.22*q0,y-0.02,y+0.24],[L*1.0,0.2*q0,y,y+0.22]],0.05,0.05,C.c);const E=G.fr(L);for(const e of[-1,1])taLamp(E,e*0.09*q0,y+0.11,0.065*q0,s2,'#b0a890');E.bolts(-0.17*q0,y+0.2,0.17*q0,y+0.2,0,3,0.014);G.tb([[L*0.9,y+0.22,0],[L*0.86,FY-0.24,0]],0.05,0,s2,10);}}
  else if(k==='ta_flat'){ // 絵 1332：平らな低い箱。板の継ぎ目に大きな鋲、前の面に引っこんだ灯り、下に巻き上げの胴と筋
    const xb=L-0.5*s,yt=FY+H*0.46,yq=FY-0.42,S=[[L,[[W*0.9,yt],[W*0.96,FY+H*0.52],[W*0.97,FY+H*0.61],[W*0.93,FY+H*0.67]]],[xb,[[W*0.92,yq],[W*1.01,FY-0.2],[W*1.01,FY+H*0.68],[W*0.94,FY+H*0.74]]],[L*0.5,[[W*0.88,yq+0.02],[W*1.03,FY-0.16],[W*1.03,FY+H*0.76],[W*0.95,FY+H*0.87]]],[-0.02,[[W*0.84,FY-0.4],[W*1.05,FY-0.16],[W*1.05,FY+H*0.84],[W*0.95,FY+H]]]];G.fa(taDense(S,0.2),C.c);t8Skin(G,S,[L*0.6,L*0.36,L*0.08],[[L*0.94,0.05,1,0.94,Math.round(L*6)]]);
    const D=t9Deck(G,S,L*0.96,0),l=Math.hypot(L*0.96,H*0.28),nu=Math.max(2,Math.round(W*1.7)),nv=3;for(let a=1;a<nu;a++){const u=(a/nu*2-1)*W*0.94;D.box(u-0.008,u+0.008,0,l,0,0.005,'#4e4020');}for(let b=0;b<=nv;b++)for(let a=0;a<=nu;a++){const u=(a/nu*2-1)*W*0.86,v=0.08+(l-0.2)*b/nv;taKnob(D,u+0.07,v+0.03,0.95*q0,C,((a*7+b*3)%5)/5);if((a+b)%2)taKnob(D,u-0.1,v+0.12,0.7*q0,C,((a+b*2)%4)/4);}for(let b=0;b<nv;b++)for(let a=0;a<nu;a++)if((a+b)%2===0)D.pan((a/nu*2-1)*W*0.94+0.08,((a+1)/nu*2-1)*W*0.94-0.08,0.18+(l-0.2)*b/nv,(l-0.2)*(b+1)/nv,0.05,-0.004,0.022,C.hi,null,0.98);
    // 前の面
    const lF=Math.hypot(L-xb,yt-yq),F=G.fc([xb,yq,0],[0,0,1],[L-xb,yt-yq,0],[1,-0.5,0]),y0=lF*0.05,h=lF*0.92;F.pan(-W*0.9,W*0.9,lF*0.005,lF*0.995,0.05,-0.03,0.012,C.c);for(const e of[-1,1]){for(const [u,r] of[[0.48,0.085],[0.78,0.1]]){const z=e*W*u,y=y0+h*0.66;F.frame(z-r*1.55*q0,z+r*1.55*q0,y-r*1.6*q0,y+r*1.5*q0,0.05,0.035,-0.01,0.05,C.hi);F.pan(z-r*1.35*q0,z+r*1.35*q0,y-r*1.4*q0,y+r*1.3*q0,0.04,-0.01,0.006,BK);taLamp(F,z,y,r*q0*0.9,u<0.6?st:C.lo,u<0.6?'#a8c0d0':'#d8dcd8');}{const z=e*W*0.48,y=y0+h*0.26;F.poly(F.ci(z,y,0.07*q0,14),0,0.05,C.hi);F.poly(F.ci(z,y,0.04*q0,12),0.05,0.07,DK);}F.box(e*W*0.32-0.006,e*W*0.32+0.006,y0,y0+h,0,0.006,'#4e4020');F.box(e*W*0.63-0.006,e*W*0.63+0.006,y0,y0+h,0,0.006,'#4e4020');taHook(G,xb+0.1,yq+0.12,e*W*0.2);for(let q=0;q<5;q++)taKnob(F,e*W*(0.34+q*0.14),y0+h*(q%2?0.08:0.95),0.8*q0,C,q/5);}
    F.pan(-W*0.26,W*0.26,y0+h*0.42,y0+h*0.92,0.05,0,0.03,C.hi,null,0.97);F.frame(-W*0.17,W*0.17,y0+h*0.5,y0+h*0.84,0.04,0.025,0.03,0.05,C.lo);F.pan(-W*0.14,W*0.14,y0+h*0.54,y0+h*0.8,0.02,0.03,0.04,'#8a4438');F.box(-W*0.1,W*0.1,y0+h*0.66,y0+h*0.68,0.04,0.045,'#d0a890');F.bolts(-W*0.22,y0+h*0.88,W*0.22,y0+h*0.88,0.03,5,0.018);
    // 下：横向きの胴・箱・縦の筋
    t9Scat(G,G.fc([xb+(L-xb)*0.05,yq+(yt-yq)*0.05,0],[0,0,1],[L-xb,yt-yq,0],[1,-0.5,0]),W*0.86,0.05,h*0.95,Math.round(W*9),77,q0*0.75,[[-W*0.95,-W*0.36,h*0.36,h*0.9],[W*0.36,W*0.95,h*0.36,h*0.9],[-W*0.3,W*0.3,h*0.38,h]]);t9Scat(G,D,W*0.84,0.1,l*0.95,Math.round(W*l*5),83,q0*0.8);
    G.cy([xb+0.04,FY-0.46,-W*0.56],[xb+0.04,FY-0.46,W*0.56],0.11*q0,C.lo,16);for(const u of[-0.46,-0.2,0.06,0.3,0.5])G.cy([xb+0.04,FY-0.46,u*W-0.035],[xb+0.04,FY-0.46,u*W+0.035],0.135*q0,u*10%2>1?C.hi:C.dk,16);for(let q=0;q<9;q++){const z=(q/8-0.5)*W*1.3;G.hu([[xb-0.5,0.03,yb+0.1,FY-0.34],[xb-0.1,0.03,yb+0.22,FY-0.36]],0.02,0.02,q%2?C.lo:DK,z);}G.hu([[xb-0.16,W*0.7,yb+0.2,FY-0.36],[0,W*0.74,yb,FY-0.36]],0.06,0.05,DK);
    for(const e of[-1,1]){G.hu([[xb-0.42,0.12,FY-0.62,FY-0.24],[xb-0.02,0.12,FY-0.56,FY-0.26],[xb+0.06,0.1,FY-0.5,FY-0.3]],0.05,0.04,C.hi,e*W*0.88);G.sd(e,W*0.88+0.12).bolts(xb-0.32,FY-0.44,xb-0.08,FY-0.42,0,2,0.026);
      const K=t8Face(G,S,e,xb+0.1,0.05,1),hh=H*0.6;K.frame(0.22,0.52,hh*0.46,hh*0.86,0.04,0.03,0,0.04,C.hi);K.pan(0.25,0.49,hh*0.51,hh*0.81,0.03,0,0.02,'#a04830');K.bar([0.28,hh*0.66,0.026],[0.46,hh*0.66,0.026],0.02,'#e0b898');for(const u of[0.66,0.78]){K.frame(u,u+0.08,hh*0.5,hh*0.95,0.03,0.018,-0.005,0.03,C.hi);K.pan(u+0.014,u+0.066,hh*0.53,hh*0.92,0.02,-0.005,0.006,BK);}K.poly(K.ci(0.12,hh*0.9,0.035,10),0,0.035,'#3a8a48',{em:1,glow:0.15});K.ring(K.ci(L*0.5,hh*0.72,0.08,16),K.ci(L*0.5,hh*0.72,0.05,16),0,0.04,C.lo);K.poly(K.ci(L*0.5,hh*0.72,0.05,12),0,0.02,BK);t9Scat(G,G.fc([L*0.34,FY-0.1,e*W*1.05],[-1,0,0],[0,1,0],[0,0,e]),L*0.26,0.04,H*0.7,8,14+e,q0*0.8);for(let q=0;q<6;q++)taKnob(K,0.06+q*L*0.15,hh*(q%2?0.12:0.3),0.8*q0,C,(q*3%5)/5);
      // 手前の曲げ管の取っ手
      G.tb([[L*0.2,t9Top(S,L*0.2),e*W*0.62],[L*0.3,t9Top(S,L*0.2)+0.34,e*W*0.62],[L*0.04,t9Top(S,L*0.04)+0.5,e*W*0.66]],0.03,0.07,C.hi,9);}}
  else if(k==='ta_jeep'){ // 絵 1333：角の丸い箱の鼻。縦格子の口が2組、四角い枠に丸目、太い鉄のバンパー
    const w=c=>W*(1.0-0.05*Math.pow(clamp(c/L,0,1),3)),t=c=>H*(1-0.14*clamp(c/L,0,1)-0.06*Math.pow(clamp(c/L,0,1),10)),sh=taShell(G,[-0.02,L*0.25,L*0.5,L*0.75,L*0.9,L*0.96,L],w,t,c=>FY-0.16,0.26,C.c,FY-0.1),y0=FY-0.04,yT=FY-0.1+t(L)-0.06,h=yT-y0;
    for(const z of[-0.05,0.05])G.tb([0.02,0.3,0.6,0.97].map(q=>[L*q,sh.hy(L*q,z)+0.01,z*W*2]),0.016,0,C.lo,6);for(const q of[0.3,0.62,0.88]){G.seam(sh.ring(L*q).slice(1,-1).map(p=>[p[0],p[1]+0.003,p[2]*1.002]));}
    const F=G.fr(L),gw=W*0.58;F.pan(-gw,gw,y0+h*0.06,y0+h*0.92,0.05,-0.02,0.05,s2);F.pan(-gw+0.03,gw-0.03,y0+h*0.11,y0+h*0.87,0.04,0.05,0.056,BK);const n=Math.max(5,Math.round(gw*6)),E=G.fr(L+0.056);for(const e of[-1,1])for(let q=0;q<=n;q++){const u=e*(0.06+(gw-0.1)*q/n);E.pan(u-0.016,u+0.016,y0+h*0.12,y0+h*0.86,0.012,0,0.07,st,null,0.9);if(q<n){const v=e*(0.06+(gw-0.1)*(q+0.5)/n);for(let a=0;a<6;a++)E.box(v-0.028,v+0.028,y0+h*(0.18+a*0.11),y0+h*(0.2+a*0.11),0,0.03,GY);}}G.hu([[L-0.02,0.07,y0+h*0.06,y0+h*0.92],[L+0.2,0.06,y0+h*0.08,y0+h*0.9]],0.03,0.03,C.c);E.frame(-gw,gw,y0+h*0.05,y0+h*0.93,0.07,0.06,-0.01,0.13,st);E.frame(-gw+0.06,gw-0.06,y0+h*0.11,y0+h*0.87,0.05,0.025,-0.01,0.095,s2);for(const e of[-1,1])E.bolts(e*gw*0.2,y0+h*0.085,e*gw*0.9,y0+h*0.085,0.13,5,0.02);
    // ひさしのように張り出した上の縁（区切りごとに厚みがちがう丸い塊）と、口の下の段
    {const n=Math.max(5,Math.round(W*4)|1);for(let q=0;q<n;q++){const u=(q+0.5)/n*2-1,m=u*gw*1.04,hw2=gw*1.04/n-0.012,o=[0.24,0.17,0.21][(q*2)%3],mid=q===(n-1)/2;G.hu([[L-0.34,hw2,yT-0.1,yT+0.07],[L+o*0.75,hw2,yT-0.1,yT+(mid?0.09:0.045)],[L+o,hw2*0.96,yT-0.075,yT+(mid?0.05:0.0)]],0.05,0.045,q%2?C.hi:C.c,m);G.fr(L+o).bolt(m,yT-0.035,0,0.018);}
      for(let q=0;q<n;q++){const m=((q+0.5)/n*2-1)*W*0.95,hw2=W*0.95/n-0.01,o=[0.2,0.14,0.24][(q+1)%3];G.hu([[L-0.1,hw2,FY-0.25,FY+0.02],[L+o,hw2,FY-0.22,FY-0.01],[L+o+0.045,hw2*0.92,FY-0.18,FY-0.05]],0.05,0.045,q%2?C.c:C.hi,m);if(q%2)G.fr(L+o+0.045).grip(m-hw2*0.4,FY-0.115,m+hw2*0.4,FY-0.115,0,0.04,0.014,C.lo);}}
    // 左右の張り出した箱形の角：灯りはその奥へ引っこむ。上にまぶた、わきに段
    for(const e of[-1,1]){const z=e*(gw+(W*0.98-gw)*0.5),a=(W*0.98-gw)*0.5;for(const [v0,v1,o,k] of[[y0+h*0.84,yT+0.02,0.3,1],[y0-0.02,y0+h*0.2,0.22,1]])G.hu([[L-0.3,a*k,v0,v1],[L+o*0.8,a*k,v0,v1],[L+o,a*0.92,v0+0.03,v1-0.04]],0.06,0.05,C.c,z);for(const f of[-1,1])G.hu([[L-0.2,a*0.17,y0+0.0,yT-0.02],[L+0.2,a*0.17,y0+0.02,yT-0.06],[L+0.25,a*0.12,y0+0.05,yT-0.1]],0.05,0.04,f*e>0?C.hi:C.c,z+f*a*0.84);const J=G.fr(L+0.3);J.box(z-a*0.8,z+a*0.8,y0+h*0.9,y0+h*0.91,0,0.005,C.dk);for(const f of[-1,1])J.bolt(z+f*a*0.7,y0+h*0.95,0,0.018);const J2=G.fr(L+0.22);J2.pan(z-a*0.5,z+a*0.5,y0+h*0.03,y0+h*0.14,0.02,-0.01,0.035,C.lo);J2.bolts(z-a*0.4,y0+h*0.085,z+a*0.4,y0+h*0.085,0.035,3,0.014);}
    for(const u of[-1,1]){G.la([[L+0.02,0.05],[L+0.16,0.055],[L+0.2,0.04]],y0+h*0.5,u*(gw+0.02),s2,14);}
    for(const e of[-1,1]){const z=e*(gw+(W*0.95-gw)*0.5),r=Math.min((W*0.95-gw)*0.33,h*0.22);F.frame(z-r*1.3,z+r*1.3,y0+h*0.54-r*1.35,y0+h*0.54+r*1.35,0.07,0.04,-0.02,0.11,C.hi);F.pan(z-r*1.15,z+r*1.15,y0+h*0.54-r*1.2,y0+h*0.54+r*1.2,0.05,-0.02,0.02,'#5a4630');const J=G.fr(L+0.03);taLamp(J,z,y0+h*0.54,r*0.88,st);for(const a of[-1,1])for(const b of[-1,1])F.bolt(z+a*r*1.2,y0+h*0.54+b*r*1.24,0.11,0.016);}
    // 太い鉄のバンパー：砂色の帯の下に灰色の段付きの梁、端に灯り
    G.hu([[L-0.05,W*0.96,FY-0.22,FY-0.02],[L+0.14,W*0.96,FY-0.2,FY-0.04]],0.05,0.05,C.hi);{const y=FY-0.38,sg=[[-1.02,-0.6,0.1,0.13,0.14],[-0.6,-0.36,0.16,0.11,0.1],[-0.36,0.36,0.2,0.13,0.12],[0.36,0.6,0.16,0.11,0.1],[0.6,1.02,0.1,0.13,0.14]];sg.forEach(([a,b,o,h1,h2],q)=>{const m=(a+b)/2*W,hw2=(b-a)/2*W;G.hu([[L-0.16,hw2,y-h1*q0,y+h2*q0],[L+o,hw2,y-h1*q0,y+h2*q0],[L+o+0.06,hw2-0.03,y-h1*q0*0.7,y+h2*q0*0.7]],0.05*q0,0.05,q%2?st:s2,m);const F2=G.fr(L+o+0.06);if(q!==0&&q!==4){F2.box(m-hw2*0.86,m+hw2*0.86,y-0.01,y+0.01,0,0.012,GY);F2.bolts(m-hw2*0.8,y+h2*q0*0.45,m+hw2*0.8,y+h2*q0*0.45,0,q===2?7:2,0.02);}});for(const u of[-0.6,-0.36,0.36,0.6])G.hu([[L-0.1,0.04,y-0.16*q0,y+0.17*q0],[L+0.24,0.04,y-0.16*q0,y+0.17*q0]],0.03,0.03,Math.abs(u)>0.5?C.lo:GY,u*W);G.tb([[L+0.3,y+0.05,-W*0.3],[L+0.34,y-0.06,-W*0.1],[L+0.34,y-0.06,W*0.1],[L+0.3,y+0.05,W*0.3]],0.04,0.08,GY,10);for(const e of[-1,1]){const r=0.1*q0;G.la([[L+0.0,r*0.9],[L+0.1,r*1.35],[L+0.28,r*1.35],[L+0.32,r*1.15]],y+0.04,e*W*0.82,s2,18);const J=G.fr(L+0.32);J.ring(J.ci(e*W*0.82,y+0.04,r*1.3,18),J.ci(e*W*0.82,y+0.04,r*1.05,18),-0.03,0.02,'#c8662e');taLamp(J,e*W*0.82,y+0.04,r*0.9,st);G.hu([[L-0.3,0.08,y-0.1,y+0.14],[L+0.06,0.08,y-0.1,y+0.14]],0.03,0.03,GY,e*W*0.5);
      // 下にたれた線・金具
      G.tb([[L+0.1,y-0.1,e*W*0.7],[L+0.02,y-0.3,e*W*0.5],[L+0.06,y-0.26,e*W*0.2],[L+0.1,y-0.1,e*W*0.1]],0.018,0.12,DK,7);taHook(G,L+0.18,y-0.16,e*W*0.36);
      // 見えるばね
      for(let q=0;q<7;q++)G.cy([L*0.5,FY-0.12-q*0.07,e*W*0.8],[L*0.5,FY-0.155-q*0.07,e*W*0.8],0.115,'#c8662e',16);G.cy([L*0.5,FY-0.08,e*W*0.8],[L*0.5,FY-0.62,e*W*0.8],0.06,st,12);G.tb([[L*0.5,FY-0.62,e*W*0.8],[L*0.44,FY-0.6,e*W*0.4],[L*0.4,FY-0.4,e*W*0.2]],0.05,0.1,DK,10);}
      for(const u of[-0.2,-0.07,0.07,0.2])G.la([[L+0.1,0.05],[L+0.3,0.06]],FY-0.12,u*W*0.7,Math.abs(u)>0.1?GY:st,12);}
    G.hu([[L*0.94,W*0.6,yb+0.24,FY-0.14],[0,W*0.64,yb+0.06,FY-0.14]],0.06,0.05,DK);
    for(const e of[-1,1]){const K=G.sd(e,W*0.985);for(let q=0;q<5;q++)K.pan(L*0.12+q*0.1,L*0.12+q*0.1+0.06,FY+H*0.36,FY+H*0.46,0.02,0,0.02,DK);K.poly(K.ci(L*0.62,FY+H*0.6,0.06,14),0,0.05,'#c8662e');K.poly(K.ci(L*0.62,FY+H*0.6,0.035,12),0.05,0.06,'#f0b080',{em:1,glow:0.15});{const N=sh.at(L*0.84,e*W*0.62);N.pan(-0.05,0.05,-0.08,0.08,0.03,-0.01,0.08,C.lo);N.poly(N.ci(0,0,0.035,10),0.08,0.16,C.hi);N.poly(N.ci(0,0,0.05,10),0.16,0.18,GY);}}
    taSide(G,w,L*0.06,L*0.92,FY+0.0,FY+H*0.66,Math.round(L*6),143,q0,C,(c,y)=>c>L*0.1&&c<L*0.4&&y>FY+H*0.26&&y<FY+H*0.56||Math.abs(c-L*0.62)<0.1);
    taBits(sh,w,L*0.06,L*0.92,-0.88,0.88,Math.round(W*24),73,q0,C,(c,z)=>Math.abs(z)<0.2);
    for(let q=0;q<Math.round(W*7);q++){const c=L*(0.1+rn()*0.8),z=W*(rn()*1.5-0.75);if(Math.abs(z)<0.14)continue;const K=sh.at(c,z);if(rn()<0.4){K.pan(-0.2,0.2,-0.13,0.13,0.05,-0.01,0.02,q%2?C.hi:C.lo);K.bolts(-0.15,0.09,0.15,0.09,0.02,3,0.013);}else taKnob(K,0,0,0.65*q0,C,rn());}}
  else if(k==='ta_wave'){ // 絵 1334：生き物のようにうねる殻の重なり。真ん中のふくらみの縁が唇のように巻き、両わきに丸い盛り上がり
    const base=taShell(G,[-0.02,L*0.2,L*0.4,L*0.6,L*0.76,L*0.88,L*0.96,L],c=>W*(1.03-0.06*Math.pow(clamp(c/L,0,1),3)),c=>H*(0.62-0.2*Math.pow(clamp(c/L,0,1),2)-0.05*Math.pow(clamp(c/L,0,1),8)),c=>FY-0.2,0.5,C.c,FY-0.12);
    const l2=L*0.86,hw=c=>W*0.6*Math.sqrt(Math.max(0.02,1-Math.pow(clamp(c/l2,0,1),3.4))),ht=c=>H*(1.02-0.34*Math.pow(clamp(c/l2,0,1),1.9)),hd=taShell(G,[-0.02,l2*0.15,l2*0.32,l2*0.5,l2*0.66,l2*0.8,l2*0.9,l2*0.97,l2*1.0],hw,ht,c=>FY,0.62,C.hi,FY-0.1);
    // 巻いた縁：ふくらみの足もとを囲む太い管2重
    const lip=(g,r,dy,col)=>{const P=[];for(let q=0;q<=22;q++){const a=(q/22*2-1)*1.5708,c=Math.cos(a)*(l2+g)-0.0,z=Math.sin(a)*(W*0.6+g);const cc=Math.max(0.04,Math.pow(Math.max(Math.cos(a),0),0.55)*(l2+g));P.push([cc,Math.max(base.hy(Math.min(cc,L),clamp(z,-W*0.98,W*0.98)),FY+0.1)+dy,z]);}G.tb(P,r,0,col,10);};lip(0.02,0.12*q0,0.06,C.c);lip(0.16*q0,0.075*q0,0.0,C.lo);
    for(const z of[-0.22,0.24])G.seam([0.04,0.25,0.5,0.72,0.88].map(q=>[l2*q,hd.hy(l2*q,W*z*0.9)+0.004,W*z*0.9]));G.seam([...Array(13)].map((_,q)=>{const z=(q/12*2-1)*hw(l2*0.5)*0.95;return[l2*0.5,hd.hy(l2*0.5,z)+0.004,z];}));
    {const K=hd.at(l2*0.4,0);K.ring(K.ci(0,0,0.16*q0,20),K.ci(0,0,0.12*q0,20),-0.02,0.03,C.lo);K.pan(-0.22*q0,0.22*q0,0.26,0.4,0.05,-0.02,0.035,C.lo);K.bolts(-0.16*q0,0.33,0.16*q0,0.33,0.035,3,0.018);for(const e of[-1,1]){const N=hd.at(l2*0.6,e*W*0.3);N.pan(-0.09,0.09,-0.09,0.09,0.03,-0.02,0.09,C.c,null,0.85);N.poly(N.ci(0,0,0.04,12),0.09,0.1,DK);const M=hd.at(l2*0.2,e*W*0.36);M.frame(-0.1,0.1,-0.08,0.08,0.03,0.025,-0.02,0.12,C.lo);M.pan(-0.08,0.08,-0.06,0.06,0.02,0,0.03,DK);}}
    // 唇の下の三つ目
    {const c=l2+0.22*q0,y=base.hy(c,0)+0.1;G.hu([[c-0.16,0.26*q0,y-0.07,y+0.1],[c+0.02,0.26*q0,y-0.07,y+0.08]],0.05,0.05,DK);const F=G.fr(c+0.02);for(const u of[-0.155,0,0.155])taLamp(F,u*q0,y+0.005,0.06*q0,st,'#c8d0d4');}
    // 両わきの丸い盛り上がり（泥よけのようなうねり）と、ひだの管
    for(const e of[-1,1]){const n=14,xs=[-0.02,L*0.14,L*0.32,L*0.5,L*0.66,L*0.8,L*0.9],S2=xs.map(c=>{const t=clamp(c/(L*0.9),0,1),r=W*0.3*(1-0.35*t*t),hh=H*(0.78-0.36*t*t);return[...Array(n)].map((_,q)=>{const a=(q+0.5)/n*6.28318;return[c,FY+hh*0.42+Math.cos(a)*hh*0.5,e*W*(0.8-0.02*t)+Math.sin(a)*r];});});skin(out,G.M,S2,C.c);
      const fold=(z1,z2,r,dy,col)=>G.tb([...Array(11)].map((_,q)=>{const t=q/10,c=L*(0.04+0.86*t),z=e*W*(z1+(z2-z1)*t+0.05*Math.sin(t*5));return[c,Math.max(base.hy(c,z),FY+H*(0.78-0.36*t*t)*0.9*(Math.abs(z/W)>0.56?1:0.9))+dy,z];}),r,0,col,9);fold(0.6,0.44,0.06*q0,0.0,C.lo);fold(0.7,0.5,0.045*q0,0.0,C.hi);
      // ひさしの奥の小さな目
      const c=L*0.86,z=e*W*0.66,y=base.hy(c,z)+0.06;G.hu([[c-0.26,0.11*q0,y-0.05,y+0.1],[c-0.08,0.15*q0,y-0.06,y+0.2*q0],[c+0.06,0.14*q0,y-0.06,y+0.17*q0]],0.06,0.04,C.c,z);const F=G.fr(c+0.06);F.frame(z-0.12*q0,z+0.12*q0,y-0.04,y+0.16*q0,0.05,0.03,-0.01,0.06,C.hi);F.pan(z-0.1*q0,z+0.1*q0,y-0.02,y+0.14*q0,0.04,-0.01,0.012,BK);taLamp(F,z,y+0.06*q0,0.06*q0,st,'#b8d0dc');
      // 前の角の箱：灯り2つずつ
      const cz=e*W*0.72,yy=FY-0.2;G.hu([[L-0.4,W*0.28,yy,yy+0.46*q0],[L-0.02,W*0.28,yy,yy+0.47*q0],[L+0.06,W*0.27,yy+0.02,yy+0.45*q0],[L+0.1,W*0.24,yy+0.05,yy+0.42*q0]],0.12,0.08,C.c,cz);const J=G.fr(L+0.1),ly=yy+0.24*q0,lr=Math.min(0.13*q0,W*0.105);J.frame(cz-W*0.23,cz+W*0.23,yy+0.05,yy+0.43*q0,0.06,0.035,-0.01,0.04,C.hi);for(const u of[-0.1,0.12]){J.pan(cz+u*W-lr*1.25,cz+u*W+lr*1.25,ly-lr*1.25,ly+lr*1.25,0.03,-0.01,0.01,DK);taLamp(J,cz+u*W,ly,u*e>0?lr:lr*0.8,C.lo);}{const Q=G.sd(e,Math.abs(cz)+W*0.28);for(let q=0;q<3;q++){Q.pan(L-0.28+q*0.11,L-0.21+q*0.11,yy+0.14,yy+0.34,0.02,0,0.02,DK);}Q.bolts(L-0.28,yy+0.42*q0,L,yy+0.42*q0,0,4,0.016);}
      // 下の太い当て物とたれた板
      G.hu([[L-0.2,W*0.2,yy-0.24,yy-0.02],[L+0.12,W*0.2,yy-0.24,yy-0.02],[L+0.17,W*0.18,yy-0.21,yy-0.05]],0.08,0.08,C.c,e*W*0.74);for(const u of[-0.1,0.1])G.hu([[L-0.2,0.03,yy-0.255,yy-0.005],[L+0.15,0.03,yy-0.255,yy-0.005]],0.02,0.02,C.lo,e*W*0.74+u*W);G.fa([[L-0.1,[[0.06*q0,yb+0.06],[0.16*q0,yy-0.2],[0.17*q0,yy-0.1]]],[L-0.3,[[0.08*q0,yb],[0.18*q0,yy-0.2],[0.18*q0,yy-0.1]]]],C.hi,e*W*0.5);G.fr(L-0.1).bolts(e*W*0.5-0.08,yy-0.22,e*W*0.5+0.08,yy-0.22,0,2,0.024);}
    // 真ん中の梁と、下のむき出しの機械
    {const y=FY-0.2;G.hu([[L-0.2,W*0.46,y+0.06,y+0.36],[L+0.08,W*0.46,y+0.08,y+0.34],[L+0.12,W*0.44,y+0.11,y+0.31]],0.06,0.06,C.hi);const F=G.fr(L+0.12);F.pan(-W*0.24,W*0.24,y+0.15,y+0.28,0.03,-0.005,0.03,C.c);F.bolts(-W*0.2,y+0.215,W*0.2,y+0.215,0.03,4,0.016);for(const e of[-1,1]){F.frame(e*W*0.36-0.09,e*W*0.36+0.09,y+0.13,y+0.3,0.03,0.02,-0.01,0.03,C.lo);F.pan(e*W*0.36-0.07,e*W*0.36+0.07,y+0.15,y+0.28,0.02,-0.01,0.006,BK);}}
    G.hu([[L*0.92,W*0.5,yb+0.16,FY-0.16],[0,W*0.62,yb+0.04,FY-0.2]],0.06,0.05,C.dk);G.la([[L*0.8,0.14*q0],[L*0.94,0.22*q0],[L*1.0,0.16*q0],[L*1.02,0.06*q0]],yb+0.3,0,C.lo,16);for(const e of[-1,1]){G.cy([L*0.94,yb+0.3,e*W*0.12],[L*0.94,yb+0.3,e*W*0.44],0.09,GY,14);for(let q=0;q<3;q++)G.cy([L*0.94,yb+0.3,e*W*(0.18+q*0.09)-0.02],[L*0.94,yb+0.3,e*W*(0.18+q*0.09)+0.02],0.115,q%2?C.lo:DK,14);G.hu([[L*0.84,0.1,yb+0.04,yb+0.2],[L*0.98,0.1,yb+0.06,yb+0.2]],0.03,0.03,C.hi,e*W*0.2);}
    taBits({at:hd.at},hw,L*0.05,l2*0.82,-0.85,0.85,Math.round(W*16),79,q0,C,(c,z)=>Math.hypot(c-l2*0.4,z)<0.3);
    for(const e of[-1,1]){const r=t9Rn(90+e);for(let q=0;q<Math.round(L*16);q++){const c=L*(0.05+0.78*r()),t=clamp(c/(L*0.9),0,1),a=0.15+r()*1.25,hh=H*(0.78-0.36*t*t),R1=W*0.3*(1-0.35*t*t),K=G.fc([c,FY+hh*0.42+Math.cos(a)*hh*0.5,e*(W*(0.8-0.02*t)+Math.sin(a)*R1)],[-1,0.3*t,0],[0,Math.sin(a),-e*Math.cos(a)],[0,Math.cos(a),e*Math.sin(a)]);if(r()<0.45)taKnob(K,0,0,0.75*q0,C,r());else if(r()<0.5){K.pan(-0.1*q0,0.1*q0,-0.06*q0,0.06*q0,0.03,-0.03,0.03,[C.hi,C.lo][q%2],null,0.92);K.bolts(-0.07*q0,0,0.07*q0,0,0.03,2,0.014);}else K.bolts(-0.12,0,0.12,0,0,4,0.016);}}
    for(let q=0;q<Math.round(W*13);q++){const c=L*(0.06+rn()*0.84),z=W*(rn()*1.3-0.65),on=Math.abs(z)<hw(c)*0.85&&c<l2*0.9;if(!on&&c<L*0.3)continue;taKnob((on?hd:base).at(c,z),0,0,0.6*q0,C,rn());}}
  else if(k==='ta_high'){ // 絵 1336：船の舳先のように高く立つ運転席。下はすぼまる船底、上に窓2つと張り出した額、横に細長い通気の窓
    const yf=FY+H*0.31,xk=L*0.56,T=FY+H,S=[[L,[[W*0.78,yf],[W*0.86,FY+H*0.36],[W*0.72,FY+H*0.47],[W*0.5,FY+H*0.51]]],[L*0.86,[[W*0.78,yf+(yb-yf)*0.318],[W*0.96,FY+H*0.35],[W*0.88,FY+H*0.5],[W*0.52,FY+H*0.74]]],[L*0.68,[[W*0.77,yf+(yb-yf)*0.727],[W*1.02,FY+H*0.33],[W*0.95,FY+H*0.52],[W*0.58,FY+H*0.99]]],[xk,[[W*0.76,yb],[W*1.04,FY+H*0.31],[W*0.97,FY+H*0.53],[W*0.62,T]]],[0.12,[[W*0.74,yb],[W*1.06,FY+H*0.28],[W*1.04,FY+H*0.56],[W*0.76,FY+LH+0.12]]],[-0.02,[[W*0.74,yb],[W*1.06,FY+H*0.28],[W*1.04,FY+H*0.56],[W*0.8,FY+LH+0.06]]]];
    G.fa(taDense(S,0.16),C.c);t8Skin(G,S,[L*0.74,L*0.5,L*0.2],[[L*0.92,0.06,0,0.08,Math.round(L*5)],[L*0.92,0.06,0,0.94,Math.round(L*6)],[L*0.8,0.06,1,0.9,Math.round(L*5)]]);
    for(const e of[-1,1])G.tb(S.slice(0,5).map(([c,P])=>[c,P[1][1],e*(P[1][0]+0.004)]),0.03,0,C.hi,8);
    // 前の下の面：車体いっぱいの広い一枚の斜面（上の縁から車体の底まで）
    {const l=Math.hypot(L-xk,yf-yb),F=G.fc([L,yf,0],[0,0,1],[xk-L,yb-yf,0],[1,-0.7,0]),q=q0;F.pan(-W*0.74,W*0.74,l*0.015,l*0.985,0.06,-0.04,0.02,C.c);for(const u of[-0.3,0.3])F.box(u*W-0.007,u*W+0.007,l*0.03,l*0.97,0.02,0.026,'#4e4020');F.box(-W*0.72,W*0.72,l*0.66,l*0.67,0.02,0.026,'#4e4020');
      for(const v of[0.17,0.31])F.pan(-W*0.2-0.1*q,-W*0.2+0.22*q,l*v,l*v+0.17*q,0.04,0.01,0.06,'#a2a8a2',null,0.93);
      for(const e of[-1,1]){const u=e*W*0.5,v=l*0.3,r=0.12*q;F.ring(F.ci(u,v,r*1.25,20),F.ci(u,v,r*0.95,20),0,0.12,C.hi);F.poly(F.ci(u,v,r*0.95,18),0.01,0.05,'#3a4246');F.poly(F.ci(u,v,r*0.7,16),0.05,0.08,'#8fa6b0',{em:1,glow:0.2},0.8);F.bar([u,v+r*1.0,0.06],[u,v+r*2.1,0.16],0.05,st);F.bar([u-r*0.9,v+r*2.0,0.14],[u+r*0.9,v+r*2.0,0.14],0.04,'#b8bcba');F.bolt(u,v+r*2.1,0.16,0.04);for(let a=0;a<6;a++)F.bolt(u+Math.cos(a*1.047)*r*1.1,v+Math.sin(a*1.047)*r*1.1,0.12,0.014);for(const p of[0.06,0.5,0.62,0.74,0.94])taKnob(F,e*W*0.66,l*p,1.1*q,C,(p*13)%1);F.bolts(e*W*0.36,l*0.72,e*W*0.64,l*0.72,0.02,4,0.024);}
      F.pan(W*0.06,W*0.06+0.2*q,l*0.56,l*0.56+0.05*q,0.015,0.01,0.05,'#f0ece0');F.pan(W*0.06+0.1*q,W*0.06+0.2*q,l*0.56,l*0.56+0.05*q,0.015,0.02,0.056,RD);const r=t9Rn(363);for(let i=0;i<Math.round(W*l*13);i++){const u=(r()*2-1)*W*0.68,v=l*(0.05+0.9*r()),t=r();if(Math.abs(Math.abs(u)-W*0.5)<0.22*q&&v<l*0.56||Math.abs(u+W*0.2-0.06)<0.28*q&&v<l*0.5)continue;if(t<0.45)taKnob(F,u,v,0.95*q,C,r());else if(t<0.6)F.bolts(u-0.12,v,u+0.12,v,0.02,3,0.02);else if(t<0.8){const a=(0.08+0.07*r())*q;F.pan(u-a,u+a,v-a*0.7,v+a*0.7,0.03,0,0.05,[C.hi,C.lo][i%2],null,0.92);}else F.box(u-0.08,u+0.08,v,v+0.012,0.02,0.026,DK);}}
    // 前の上の面：奥へ引っこんだ格子の口
    {const N=G.fc([L,FY+H*0.36,0],[0,0,1],[-L*0.02,H*0.13,0],[1,0.1,0]),k=H*0.135;N.pan(-W*0.5,W*0.5,k*0.04,k*0.98,0.06,-0.04,0.05,C.hi,null,0.96);N.frame(-W*0.32,W*0.32,k*0.16,k*0.88,0.05,0.05,0.03,0.12,C.lo);N.pan(-W*0.28,W*0.28,k*0.22,k*0.82,0.03,0.03,0.055,BK);for(let a=0;a<7;a++)N.box(-W*0.25+a*W*0.083-0.008,-W*0.25+a*W*0.083+0.008,k*0.24,k*0.8,0.055,0.08,'#a8a04c');for(let a=0;a<4;a++)N.box(-W*0.27,W*0.27,k*(0.3+a*0.14)-0.007,k*(0.3+a*0.14)+0.007,0.055,0.085,'#a8a04c');for(const e of[-1,1]){N.bolts(e*W*0.42,k*0.2,e*W*0.42,k*0.8,0.05,3,0.022);taHook(G,L+0.04,FY+H*0.335,e*W*0.36);}}
    // 横の下の面：丸い灯り・札・板
    for(const e of[-1,1]){
      for(let q=0;q<Math.round(L*9);q++){const x=L*(0.08+0.8*rn()),f=0.12+rn()*0.8,K=taPt(G,S,e,x,0,f),t=rn();if(t<0.35)taKnob(K,0,0,1.0*q0,C,rn());else if(t<0.6){const a=(0.08+rn()*0.1)*q0;K.pan(-a,a,-a*0.7,a*0.7,0.03,-0.03,0.035,[C.hi,C.lo][q%2],null,0.93);K.bolts(-a*0.7,a*0.4,a*0.7,a*0.4,0.035,2,0.016);}else if(t<0.8)K.bolts(-0.16,0,0.16,0,0,4,0.02);else K.box(-0.1,0.1,-0.008,0.008,0,0.005,DK);}
      // 横の帯の面：箱と取っ手
      for(const [x,f,a,b] of[[0.74,0.5,0.14,0.15],[0.52,0.46,0.17,0.2],[0.3,0.5,0.13,0.2]]){const B=taPt(G,S,e,L*x,1,f);B.pan(-a*q0-0.03,a*q0+0.03,-b*q0-0.03,b*q0+0.03,0.05,-0.04,0.03,C.lo);B.pan(-a*q0,a*q0,-b*q0,b*q0,0.05,0.03,0.07,C.hi,null,0.92);for(const p of[-1,1])for(const v of[-1,1])B.bolt(p*a*q0*0.75,v*b*q0*0.75,0.07,0.018);B.grip(-0.06,0,0.06,0,0.07,0.06,0.018,C.lo);}for(const x of[0.64,0.42,0.2]){const B=taPt(G,S,e,L*x,1,0.6);taKnob(B,0,0,1.2*q0,C,0.5);taKnob(B,0.02,-0.2,1.1*q0,C,0.1);}
      for(let q=0;q<Math.round(L*5);q++){const x=L*(0.1+0.5*rn()),f=[0.08+rn()*0.1,0.84+rn()*0.1][q%2],K=taPt(G,S,e,x,2,f);taKnob(K,0,0,0.95*q0,C,rn());}
      // 上の斜面の細長い通気の窓
      const U=taPt(G,S,e,L*0.36,2,0.0),uw=L*0.34,u0=-L*0.17,uh=H*0.36;U.frame(u0-0.07,u0+uw+0.07,uh*0.3,uh*0.86,0.14,0.07,-0.01,0.08,C.hi);U.pan(u0,u0+uw,uh*0.4,uh*0.76,0.1,-0.01,0.012,DK);const m=Math.round(uw/0.07);for(let q=0;q<m;q++){const u=u0+0.06+(uw-0.12)*q/(m-1);U.bar([u-0.02,uh*0.43,0.03],[u+0.02,uh*0.73,0.03],0.026,'#b8bcb8');}U.bolts(u0-0.02,uh*0.94,u0+uw,uh*0.94,0,5,0.022);G.tb([[L*0.98,FY+H*0.34,e*W*0.6],[L*1.08,FY+H*0.34,e*W*0.74],[L*1.06,FY+H*0.44,e*W*0.74],[L*0.94,FY+H*0.46,e*W*0.62]],0.03,0.06,C.hi,8);}
    // 前の上の斜面：窓2つとその間の柱、張り出した額
    {const ya=FY+H*0.5,xa=L*0.985,xb=L*0.86,F=G.fc([xa,ya,0],[0,0,1],[xb-xa,H*0.24,0],[1,0.3,0]),l=Math.hypot(xa-xb,H*0.24),ww=W*0.27;G.hu([[L*0.6,W*0.5,ya-0.05,FY+H*0.76],[xb-0.1,W*0.52,ya-0.05,FY+H*0.76],[xa-0.1,W*0.5,ya-0.05,ya+0.04]],0.05,0.05,C.c);for(const e of[-1,1]){const u=e*W*0.27;F.frame(u-ww*0.82,u+ww*0.82,l*0.3,l*0.88,0.07,0.05,-0.02,0.1,C.hi);F.pan(u-ww*0.66,u+ww*0.66,l*0.37,l*0.81,0.05,0,0.05,'#4a7aa8',{em:1,glow:0.14});F.poly([[u-ww*0.4,l*0.4],[u-ww*0.2,l*0.4],[u+ww*0.2,l*0.78],[u-ww*0.02,l*0.78]],0.05,0.054,'#a8cce0',{em:1,glow:0.2});F.bolts(u-ww*0.7,l*0.95,u+ww*0.7,l*0.95,0.03,4,0.018);}F.pan(-0.07,0.07,l*0.2,l*0.95,0.03,-0.01,0.08,C.lo);F.bolts(0,l*0.3,0,l*0.86,0.08,3,0.018);F.pan(-W*0.44,W*0.44,l*0.02,l*0.18,0.04,-0.02,0.07,C.lo);for(const e of[-1,1])F.poly(F.ci(e*W*0.36,l*0.1,0.04,10),0.07,0.09,DK);}
    {const y=FY+H*0.76,h=H*0.22,x1=L*0.98;G.hu([[L*0.5,W*0.5,y+h*0.1,y+h*1.06],[L*0.8,W*0.54,y,y+h*1.04],[x1-0.06,W*0.5,y-0.02,y+h*0.86],[x1,W*0.46,y+0.03,y+h*0.74]],0.12,0.07,C.c);const F=G.fr(x1);F.pan(-W*0.2,W*0.2,y+h*0.24,y+h*0.66,0.05,-0.01,0.03,C.hi);F.bolts(-W*0.16,y+h*0.58,W*0.16,y+h*0.58,0.03,4,0.018);F.pan(-W*0.08,W*0.04,y+h*0.3,y+h*0.44,0.02,0.03,0.04,'#88a0a8');for(const e of[-1,1]){const z=e*W*0.36,r=Math.min(0.12*q0,h*0.26);G.la([[x1-0.2,r*1.1],[x1+0.02,r*1.35],[x1+0.08,r*1.3]],y+h*0.44,z,C.hi,18);const J=G.fr(x1+0.08);taLamp(J,z,y+h*0.44,r*1.0,s2,'#58686e');G.tb([[x1-0.1,y-0.12,e*W*0.5],[x1+0.12,y+0.1,e*W*0.52],[x1+0.06,y+h*0.8,e*W*0.5],[L*0.8,y+h*0.98,e*W*0.46]],0.034,0.1,C.hi,9);}for(const e of[-1,1])for(const c of[0.62,0.78])G.hoop([L*c,y+h*1.04,e*W*0.3],[L*c-0.16,y+h*1.05,e*W*0.3],0.1,[0,1,0],0.022);const D=G.tp(y+h*1.045);for(let q=0;q<Math.round(W*4);q++)taKnob(D,L*(0.54+rn()*0.24),W*(rn()*0.9-0.45),0.8,C,rn());}
    {const D=t9Deck(G,S,L*0.44,0.12),l=Math.hypot(L*0.44-0.12,T-FY-LH-0.12);t9Scat(G,D,W*0.56,0.06,l*0.95,Math.round(W*l*6),35,q0);D.bolts(-W*0.6,0.05,W*0.6,0.05,0,Math.round(W*6),0.022);}
    // 下のむき出しの台
    G.hu([[xk-0.5,W*0.3,yb-0.16,yb+0.1],[xk-0.1,W*0.28,yb-0.14,yb+0.1],[xk-0.02,W*0.24,yb-0.08,yb+0.1]],0.04,0.04,C.lo);G.cy([xk-0.3,yb-0.12,-W*0.5],[xk-0.3,yb-0.12,W*0.5],0.08,GY,12);for(const e of[-1,1])G.tb([[xk-0.1,yb+0.04,e*W*0.3],[xk-0.2,yb-0.14,e*W*0.44],[xk-0.7,yb+0.04,e*W*0.5]],0.05,0.1,DK,10);}
  else{ // 絵 1340：なめらかな亀の甲の前面。両わきへ裾が流れ、下は角ばったあごと機械。上にのぞき箱の列
    const w=c=>W*(1.08-0.5*Math.pow(clamp(c/L,0,1),1.5)),t=c=>H*(1-0.5*Math.pow(clamp(c/L,0,1),1.6)-0.4*Math.pow(clamp(c/L,0,1),7)),sh=taShell(G,[-0.02,L*0.12,L*0.26,L*0.4,L*0.54,L*0.68,L*0.8,L*0.9,L*0.96,L],w,t,c=>FY-0.1-0.14*(1-c/L),0.8,C.c,FY+0.02);
    G.tb([0,0.15,0.3,0.45,0.6,0.75,0.88,0.97].map(q=>[L*q,FY+0.0,w(L*q)*1.0]),0.05,0,C.hi,9);G.tb([0,0.15,0.3,0.45,0.6,0.75,0.88,0.97].map(q=>[L*q,FY+0.0,-w(L*q)*1.0]),0.05,0,C.hi,9);
    for(const q of[0.22])G.seam(sh.ring(L*q).slice(1,-1).map(p=>[p[0],p[1]+0.003,p[2]*1.003]),'#5a4824');for(const e of[-1,1])G.seam([0.04,0.2,0.4,0.6,0.8].map(q=>[L*q,sh.hy(L*q,e*w(L*q)*0.62)+0.004,e*w(L*q)*0.62]),'#5a4824');
    // 真ん中の重なった厚い板のかたまり
    {const K=sh.at(L*0.6,-W*0.06),a=q0;K.pan(-0.46*a,0.46*a,-0.1*a,0.3*a,0.08,-0.06,0.07,C.c,null,0.92);K.pan(-0.42*a,-0.02*a,0.02*a,0.26*a,0.06,0.07,0.14,C.hi,null,0.86);K.pan(0.04*a,0.42*a,0.0,0.24*a,0.06,0.07,0.15,C.hi,null,0.84);K.pan(-0.36*a,0.1*a,-0.26*a,-0.12*a,0.05,-0.06,0.09,C.hi,null,0.9);K.pan(0.14*a,0.4*a,-0.28*a,-0.13*a,0.05,-0.06,0.1,C.lo,null,0.88);K.bolts(-0.38*a,0.22*a,-0.06*a,0.22*a,0.14,3,0.02);K.bolts(0.08*a,0.2*a,0.38*a,0.2*a,0.15,3,0.02);}
    // 四角い大きな目と丸い目（左右ふぞろい）
    {const c=L*0.5,z=W*0.34,y=sh.hy(c,z);G.hu([[c-0.3,0.14*q0,y-0.1,y+0.16],[c+0.06,0.19*q0,y-0.16,y+0.24*q0],[c+0.16,0.19*q0,y-0.16,y+0.22*q0]],0.06,0.05,C.hi,z);const F=G.fr(c+0.16);F.frame(z-0.18*q0,z+0.18*q0,y-0.14,y+0.21*q0,0.05,0.035,-0.01,0.06,C.c);F.pan(z-0.145*q0,z+0.145*q0,y-0.105,y+0.175*q0,0.03,0,0.01,BK);F.frame(z-0.11*q0,z+0.11*q0,y-0.075,y+0.145*q0,0.03,0.025,0.01,0.04,st);F.pan(z-0.08*q0,z+0.08*q0,y-0.045,y+0.115*q0,0.02,0.01,0.03,'#5aa0b0',{em:1,glow:0.25});const z2=W*0.1;t9Eye(G,c+0.14,sh.hy(c,z2)+0.06,z2,0.075*q0,'#58a8bc',C);G.la([[c-0.1,0.05],[c+0.13,0.085*q0]],sh.hy(c,z2)+0.06,z2,C.lo,14);const z3=-W*0.36,y3=sh.hy(c,z3);G.cam(c+0.12,y3-0.02,z3,0.24*q0,0.18*q0,0.32,C.c,'#3a4850');t9Eye(G,c+0.04,y3+0.22*q0,z3+0.12,0.05*q0,'#8ac0cc',C);}
    for(const e of[-1,1]){ // 留め金・わき
      const K=sh.at(L*0.78,e*W*0.46);K.pan(-0.09,0.09,-0.16,0.14,0.04,-0.02,0.07,C.lo);for(const u of[-0.045,0.045])K.tube([[u,-0.12,0.07],[u,-0.08,0.15],[u,0.06,0.15],[u,0.1,0.07]],0.02,7,GY);K.box(-0.07,0.07,-0.03,0.02,0.13,0.17,C.hi);const M=sh.at(L*0.2,e*W*0.6);M.tube([[-0.08,-0.06,0],[-0.08,-0.04,0.16],[0.08,0.04,0.16],[0.08,0.06,0]],0.026,8,st);
}
    // 絵 1340 の下まわり：真ん中の一段高い枠、左右の牙のような角ばった塊、放熱の箱と4本の筒、横の管、下の灰緑の大箱、わきの暗い機械
    {const gn='#6f7660',g2='#8a8e7c',ex=(p,hz,bv,c,z)=>dsExt(G,p,hz,bv,c,z),yD=FY-yb,Y=v=>yb+yD*v,XF=L*0.98,a=q0;
    G.hu([[0,W*0.78,Y(0.12),Y(0.94)],[L*0.7,W*0.66,Y(0.2),Y(0.96)]],0.06,0.05,'#23241f');
    // 殻の下の縁：厚い段の付いた額
    G.hu([[L*0.6,W*0.4,Y(0.92),Y(1.24)],[XF+0.02,W*0.36,Y(0.94),Y(1.2)],[XF+0.08,W*0.32,Y(0.98),Y(1.14)]],0.07,0.06,C.c);{const F=G.fr(XF+0.08);F.bolts(-W*0.26,Y(1.06),W*0.26,Y(1.06),0,5,0.022);F.box(-W*0.28,W*0.28,Y(1.0),Y(1.012),0,0.005,C.dk);}
    for(const e of[-1,1]){const z=e*W*0.4;ex([[L*0.5,Y(1.3)],[XF-0.02,Y(1.24)],[XF+0.12,Y(1.06)],[XF+0.12,Y(0.5)],[XF-0.02,Y(0.3)],[L*0.72,Y(0.3)],[L*0.5,Y(0.6)]],0.17*a,0.05,C.c,z);ex([[XF-0.06,Y(1.02)],[XF+0.18,Y(0.96)],[XF+0.18,Y(0.64)],[XF-0.06,Y(0.56)]],0.11*a,0.03,C.hi,z);ex([[L*0.74,Y(0.36)],[XF-0.06,Y(0.34)],[XF-0.1,Y(0.08)],[L*0.78,Y(0.04)]],0.12*a,0.04,C.lo,z);const F=G.fr(XF+0.18);F.bolt(z,Y(0.88),0,0.026);F.box(z-0.05*a,z+0.05*a,Y(0.74),Y(0.76),0,0.006,C.dk);const Q=G.sd(e,W*0.4+0.17*a);Q.ring(Q.ci(L*0.8,Y(0.8),0.08*a,14),Q.ci(L*0.8,Y(0.8),0.045*a,14),-0.01,0.04,C.lo);Q.poly(Q.ci(L*0.8,Y(0.8),0.045*a,12),-0.01,0.015,DK);t9Scat(G,G.fc([L*0.8,Y(0.4),e*(W*0.4+0.17*a)],[1,0,0],[0,1,0],[0,0,e]),L*0.1,0.0,yD*0.6,5,61+e,a*0.6);
      // わき：外へ流れる丸い覆いの板、暗い機械（丸いレンズの灯り・筒・箱・管）
      ex([[L*0.1,Y(1.06)],[L*0.62,Y(1.06)],[L*0.74,Y(0.8)],[L*0.6,Y(0.5)],[L*0.3,Y(0.22)],[L*0.1,Y(0.22)]],0.09*a,0.05,C.c,e*W*0.96);{const K=G.sd(e,W*0.96+0.09*a);K.pan(L*0.2,L*0.46,Y(0.5),Y(0.86),0.05,-0.02,0.04,C.hi,null,0.94);K.bolts(L*0.16,Y(0.96),L*0.56,Y(0.96),0,5,0.02);}
      {const c=L*0.8,y=Y(0.78),u=e*W*0.68;G.la([[c-0.2,0.1*a],[c,0.15*a],[c+0.06,0.15*a]],y,u,'#4c4f48',18);const J=G.fr(c+0.06);J.ring(J.ci(u,y,0.15*a,20),J.ci(u,y,0.11*a,20),-0.01,0.04,g2);J.poly(J.ci(u,y,0.11*a,18),-0.01,0.01,DK);J.poly(J.ci(u,y,0.07*a,16),0.01,0.03,'#8fb0b8',{em:1,glow:0.22},0.8);for(const q of[-1,1]){G.cy([c-0.06,Y(0.12),u+q*0.11*a],[c-0.06,Y(0.58),u+q*0.11*a],0.06*a,q>0?gn:g2,12);G.cy([c-0.06,Y(0.5),u+q*0.11*a],[c-0.06,Y(0.6),u+q*0.11*a],0.08*a,DK,12);}ex([[c-0.3,Y(0.46)],[c+0.02,Y(0.44)],[c+0.05,Y(0.34)],[c+0.05,Y(0.1)],[c-0.3,Y(0.06)]],0.06*a,0.025,C.lo,u-e*0.0);G.tb([[c-0.1,Y(0.95),u-e*0.16*a],[c+0.08,Y(0.6),u-e*0.17*a],[c+0.02,Y(0.2),u-e*0.15*a],[c-0.2,Y(0.05),u-e*0.2*a]],0.03*a,0.12,'#2c2e2c',8);G.tb([[c-0.1,Y(0.9),u+e*0.16*a],[c+0.04,Y(0.6),u+e*0.2*a],[c-0.04,Y(0.15),u+e*0.17*a]],0.022*a,0.1,'#8a5a38',7);}}
    // 真ん中：縦の羽の放熱の箱と、前に4本の筒
    const zw=W*0.4-0.2*a,F=G.fr(XF-0.06);G.hu([[L*0.6,zw,Y(0.5),Y(0.96)],[XF-0.06,zw,Y(0.5),Y(0.96)]],0.03,0.03,gn);F.frame(-zw*0.96,zw*0.96,Y(0.53),Y(0.94),0.03,0.03,-0.01,0.05,g2);F.pan(-zw*0.88,zw*0.88,Y(0.56),Y(0.91),0.02,-0.01,0.01,BK);const nv=Math.max(5,Math.round(zw*16));for(let q=0;q<nv;q++){const u=(q/(nv-1)*2-1)*zw*0.82;F.box(u-0.008,u+0.008,Y(0.57),Y(0.9),0.01,0.03,'#5c6054');}
    for(let q=0;q<4;q++){const u=(q-1.5)*zw*0.44,r=Math.min(0.065*a,zw*0.17);G.cy([XF+0.02,Y(0.6),u],[XF+0.02,Y(0.84),u],r,g2,14);G.cy([XF+0.02,Y(0.84),u],[XF+0.02,Y(0.9),u],r*0.72,'#c8ccc0',12);for(const v of[0.62,0.78])G.cy([XF+0.02,Y(v),u],[XF+0.02,Y(v+0.035),u],r*1.14,DK,14);G.tb([[XF+0.02,Y(0.9),u],[XF+0.06,Y(0.97),u],[XF-0.08,Y(0.99),u]],r*0.3,0.03,'#2c2e2c',6);}
    // 横向きの管2本と締め金具
    for(const [v,r,o,c] of[[0.46,0.07,0.04,'#8a8064'],[0.33,0.05,0.0,gn]]){G.cy([XF+o-0.04,Y(v),-zw*1.2],[XF+o-0.04,Y(v),zw*1.2],r*a,c,14);for(const u of[-0.8,-0.3,0.25,0.75])G.cy([XF+o-0.04,Y(v),u*zw-0.025],[XF+o-0.04,Y(v),u*zw+0.025],r*a*1.28,u>0&&r>0.06?C.hi:DK,14);}
    // 下にさがる灰緑の大きな箱：ふた・取っ手・鎖
    {const bx=XF-0.08,y1=Y(0.3),y2=Y(-0.16);ex([[L*0.5,y1],[bx,y1],[bx+0.04,y1-0.06],[bx-0.02,y2+0.08],[bx-0.1,y2],[L*0.5,y2+0.04]],zw*1.05,0.05,gn);const J=G.fc([bx+0.01,(y1+y2)/2,0],[0,0,1],[0.06,y1-y2,0],[1,0,0]),k=(y1-y2)/2;for(const e of[-1,1]){J.pan(e*zw*0.5-zw*0.4,e*zw*0.5+zw*0.4,-k*0.62,k*0.6,0.04,-0.02,0.04,g2,null,0.94);J.grip(e*zw*0.5-zw*0.16,-k*0.1,e*zw*0.5+zw*0.16,-k*0.1,0.04,0.05,0.016,DK);J.pan(e*zw*0.5-0.04*a,e*zw*0.5+0.04*a,k*0.36,k*0.8,0.01,0.03,0.07,DK);for(const b of[-1,1])J.bolt(e*zw*0.5+b*zw*0.32,-k*0.48,0.04,0.016);}J.bar([0,-k*0.7,0.03],[0,k*0.7,0.03],0.04,DK);for(const e of[-1,1]){G.hu([[L*0.56,0.07*a,Y(-0.06),Y(0.24)],[bx-0.08,0.07*a,Y(-0.04),Y(0.24)]],0.03,0.03,C.lo,e*zw*1.32);G.tb([[bx-0.06,Y(0.3),e*zw*1.5],[bx+0.04,Y(0.02),e*zw*1.56],[bx-0.06,Y(-0.14),e*zw*1.3],[bx-0.2,Y(-0.02),e*zw*1.1]],0.026*a,0.12,'#2c2e2c',8);}}}
    // 上ののぞき箱の列：台の輪の上に並べる
    {const y=sh.hy(L*0.1,0)-0.03;G.hu([[L*0.3,W*0.34,y-0.16,y+0.05],[L*0.18,W*0.46,y-0.16,y+0.1],[0.0,W*0.48,y-0.16,y+0.12]],0.05,0.03,C.lo);for(const [u,a,hh,c] of[[-0.4,0.17,0.16,0.1],[-0.22,0.2,0.2,0.22],[0.0,0.27,0.32,0.3],[0.2,0.18,0.17,0.24],[0.38,0.2,0.2,0.12]])G.cam(L*c+0.06,y+0.07,u*W,a*q0,hh*q0,0.24,u?C.hi:C.c,'#5ab0c0');G.hoop([L*0.16,y+0.1,-W*0.5],[L*0.02,y+0.1,-W*0.5],0.12,[0,1,0]);}
    // 裾の覆い：わきへ流れる板と、その上の小さな箱
    for(const e of[-1,1]){for(const [c,z,a,b] of[[0.3,0.86,0.2,0.13],[0.5,0.9,0.16,0.11],[0.14,0.84,0.12,0.14]]){const K=sh.at(L*c,e*w(L*c)*z);K.pan(-a*q0,a*q0,-b*q0,b*q0,0.05,-0.04,0.06,C.hi,null,0.88);K.bolts(-a*q0*0.7,b*q0*0.5,a*q0*0.7,b*q0*0.5,0.06,3,0.016);}}
    taSide(G,c=>w(c)*0.985,L*0.06,L*0.85,FY+0.14,FY+H*0.2,Math.round(L*6),147,q0,C);
    taBits(sh,w,L*0.1,L*0.95,-0.93,0.93,Math.round(W*30),87,q0,C,(c,z)=>Math.abs(z)<W*0.5&&c>L*0.3&&c<L*0.74||Math.abs(Math.abs(z)/w(c)-0.86)<0.12&&c<L*0.6);
    for(let q=0;q<Math.round(W*12);q++){const c=L*(0.1+rn()*0.76),z=w(c)*(rn()*1.7-0.85);if(Math.abs(z)<W*0.5&&c>L*0.3&&c<L*0.72)continue;taKnob(sh.at(c,z),0,0,0.62*q0,C,rn());}}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isTA(b.k))return _b.apply(this,arguments);const n0=base.length,r=taHull(base,x,z0,z1,cl),v=(CFG.endc||{}).B;if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return r;};}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf();if(b&&isTA(b.k)){try{bonParts(base,x,z0,z1,cl);}catch(e){console.error(e);}return;}return _n.apply(this,arguments);};}
/* ---- その3 17〜20 砂漠の絵の脚4種類（横へ張り出す脚。今までの脚と同じ歩き方・本数・置き方・調整。tl＝専用の形） ----
   節の座標：x＝節の先、y＝外（上）側、z＝車両の前後。足の座標：x＝外、y＝上（地面は −高さ） */
Object.assign(LEGT,{
  ds_box:{n:'箱の太ももの脚',sm:'大きな箱と灰色の足',ang:[8,-76,-8],len:[1.25,2.35,.5],w:[.9,1.25,.8],col:'#c8aa5c',foot:'pad',tl:'box',fh:.85},
  ds_arch:{n:'曲がった殻の脚',sm:'弓なりの厚い殻',ang:[24,-92,-22],len:[1.45,2.75,.4],w:[.85,1.1,.75],col:'#c89a3c',foot:'pad',tl:'arch',fh:.5},
  ds_thin:{n:'細い骨組みの脚',sm:'青緑の骨と細長い板',ang:[24,-82,2],len:[1.9,2.0,1.35],w:[.72,.72,.6],col:'#c8a254',foot:'pad',tl:'thin',fh:.42},
  ds_stone:{n:'石の足の太い脚',sm:'丸い塊の足と盾板',ang:[4,-82,-10],len:[1.05,1.45,1.0],w:[1.0,1.45,.95],col:'#d0b47c',foot:'pad',tl:'stone',fh:.7}});
const DSG={g1:'#8c90a2',g2:'#6c7082',g3:'#43464f',tl:'#4e7c7c',rs:'#a86a38',st:'#8ea596',st2:'#748c7e'};
{const _lg=legGeom;legGeom=function(){const G=_lg(),T=G.T;if(T&&T.tl&&G.c.toe==='std'){const nf=T.fh*G.f*(G.toeS||1);G.hip+=nf-G.fh;G.fh=nf;}return G;};}
// 弓なりの節：中ほどが外へ張り出す。at(x)＝外へのふくらみ
function dsArc(G,l,x0,x1,hz,y0,y1,b,r,r2,col,n,z){const S=[];for(let q=0;q<=n;q++){const t=q/n,x=l*(x0+(x1-x0)*t),o=b*(1-Math.pow((x/l-0.42)/0.62,2)),e=q===0||q===n?0.8:q===1||q===n-1?0.96:1;S.push([x,hz*e,(y0+y1)/2+(y0-y1)/2*e+o,(y0+y1)/2+(y1-y0)/2*e+o]);}G.hu(S,r,r2,col,z);}
const dsO=(l,b,x)=>b*(1-Math.pow((x/l-0.42)/0.62,2));
// 丸い関節のふた（ボルトの輪と真ん中のくぼみ）
function dsCap(G,x,y,e,z,r,c1,c2,h){const K=G.fc([x,y,e*z],[1,0,0],[0,1,0],[0,0,e]);h=h||r*0.3;K.poly(K.ci(0,0,r,18),-0.02,h,c1,null,0.92);K.ring(K.ci(0,0,r*0.72,16),K.ci(0,0,r*0.5,16),h,h+r*0.14,c2);K.poly(K.ci(0,0,r*0.5,14),h-0.005,h+r*0.04,W4.DK);K.poly(K.ci(0,0,r*0.22,10),h+r*0.04,h+r*0.16,c2);for(let q=0;q<6;q++)K.bolt(Math.cos(q*1.047)*r*0.84,Math.sin(q*1.047)*r*0.84,h,r*0.07);}
// 面に散らす白っぽい小片・刻み・ふた
function dsBits(K,u0,u1,v0,v1,n,seed,w,C,wh){const r=t9Rn(seed);for(let i=0;i<n;i++){const u=u0+(u1-u0)*(i+r())/n,v=v0+(v1-v0)*r(),t=r(),a=w*(0.05+r()*0.05);if(t<0.3){K.pan(u-a*0.6,u+a*0.6,v-a*0.6,v+a*0.6,a*0.2,-0.01,w*0.035,wh||'#d8d2bc',null,0.85);}else if(t<0.5){K.box(u-a*1.6,u+a*1.6,v-w*0.008,v+w*0.008,0,0.004,C.dk);K.box(u+a*1.6-w*0.008,u+a*1.6+w*0.008,v-a*1.2,v,0,0.004,C.dk);}else if(t<0.68){K.pan(u-a*1.3,u+a*1.3,v-a,v+a,a*0.4,-0.01,w*0.03,[C.hi,C.lo][i%2],null,0.92);for(const e of[-1,1])K.bolt(u+e*a,v,w*0.03,w*0.015);}else if(t<0.84){K.ring(K.ci(u,v,a*0.9,12),K.ci(u,v,a*0.55,12),-0.01,w*0.04,C.hi);K.poly(K.ci(u,v,a*0.55,10),-0.01,w*0.012,C.dk);}else K.bolts(u-a*1.5,v,u+a*1.5,v,0,3,w*0.02);}}
function dsExt(G,pts,hz,bv,col,z){let cx=0,cy=0;pts.forEach(p=>{cx+=p[0]/pts.length;cy+=p[1]/pts.length;});const R0=Math.min(...pts.map(p=>Math.hypot(p[0]-cx,p[1]-cy))),k=1-bv/R0,sc=s=>pts.map(p=>[cx+(p[0]-cx)*s,cy+(p[1]-cy)*s]);z=z||0;return skin(G.out,G.M,[[-hz,k],[-hz+bv,1],[hz-bv,1],[hz,k]].map(([d,s])=>sc(s).map(([x,y])=>[x,y,z+d])),col);}
const dsC=c=>({c,hi:shadeHex(c,1.1),lo:shadeHex(c,0.84),dk:shadeHex(c,0.58)});
function dsS0(P,b,l,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY,AM}=W4;
  if(b==='box'){ // 太い筒の腕：段の付いた輪と、根元の八角の受け
    G.la([[-w*0.1,w*0.5],[l*0.12,w*0.62],[l*0.26,w*0.62],[l*0.3,w*0.48],[l*0.56,w*0.48],[l*0.6,w*0.56],[l*0.74,w*0.56],[l*0.78,w*0.46],[l,w*0.46]],0,0,C.lo,22);G.la([[l*0.34,w*0.5],[l*0.52,w*0.5]],0,0,C.hi,22);for(let q=0;q<10;q++){const a=q*0.628;G.cy([l*0.26,Math.cos(a)*w*0.54,Math.sin(a)*w*0.54],[l*0.3,Math.cos(a)*w*0.54,Math.sin(a)*w*0.54],w*0.045,GY,6);}
    for(const e of[-1,1]){G.tb([[-w*0.1,-w*0.4,e*w*0.3],[l*0.4,-w*0.86,e*w*0.34],[l*0.9,-w*0.5,e*w*0.3]],w*0.12,w*0.3,'#465060',12);for(let q=0;q<5;q++){const t=q/4;G.cy([l*(0.2+0.4*t)-w*0.03,-w*(0.66+0.14*Math.sin(t*3.14)),e*w*0.33],[l*(0.2+0.4*t)+w*0.03,-w*(0.66+0.14*Math.sin(t*3.14)),e*w*0.33],w*0.145,DK,12);}dsCap(G,l*0.45,0,e,w*0.46,w*0.2,C.c,C.hi);}}
  else if(b==='arch'){ // 灰色の鋳物の腕：根元の丸い塊、くびれ、蛇腹、円い軸
    const g=DSG.g1,d=DSG.g2;G.hu([[-w*0.3,w*0.5,-w*0.5,w*0.46],[l*0.1,w*0.66,-w*0.66,w*0.62],[l*0.34,w*0.6,-w*0.6,w*0.58],[l*0.52,w*0.44,-w*0.44,w*0.42]],w*0.3,w*0.2,g);G.hu([[l*0.46,w*0.4,-w*0.38,w*0.4],[l*0.66,w*0.36,-w*0.32,w*0.36],[l*0.92,w*0.44,-w*0.4,w*0.42]],w*0.16,w*0.1,g);for(let q=0;q<4;q++)G.cy([l*(0.52+q*0.06),0,0],[l*(0.55+q*0.06),0,0],w*0.5,q%2?d:DSG.g3,18);
    for(const e of[-1,1]){const K=G.sd(e,w*0.64);K.poly(K.ci(l*0.16,0,w*0.3,18),-0.04,w*0.08,d,null,0.9);K.poly(K.ci(l*0.16,0,w*0.15,14),w*0.08,w*0.16,g);K.bolts(-w*0.06,-w*0.4,l*0.3,-w*0.4,-0.02,3,w*0.04);G.tb([[l*0.2,-w*0.5,e*w*0.2],[l*0.55,-w*0.7,e*w*0.22],[l*0.95,-w*0.3,e*w*0.2]],w*0.05,w*0.2,DK,7);G.tb([[l*0.3,w*0.56,e*w*0.26],[l*0.64,w*0.56,e*w*0.26],[l*0.9,w*0.3,e*w*0.26]],w*0.045,w*0.2,DSG.g3,7);}}
  else if(b==='thin'){ // 暗い鉄の節と青緑の箱の節をつないだ細い腕
    G.hu([[-w*0.2,w*0.36,-w*0.4,w*0.4],[l*0.36,w*0.36,-w*0.36,w*0.36]],w*0.12,w*0.1,'#4a4842');G.hu([[l*0.36,w*0.48,-w*0.46,w*0.4],[l*0.42,w*0.54,-w*0.54,w*0.48],[l*0.8,w*0.54,-w*0.5,w*0.48],[l*0.88,w*0.44,-w*0.36,w*0.38]],w*0.14,w*0.12,DSG.tl);G.hu([[l*0.84,w*0.32,-w*0.34,w*0.34],[l*1.0,w*0.32,-w*0.34,w*0.34]],w*0.1,w*0.08,'#4a4842');
    for(const e of[-1,1]){const K=G.sd(e,w*0.36);for(let q=0;q<4;q++)K.pan(l*(0.02+q*0.085),l*(0.07+q*0.085),-w*0.26,w*0.26,w*0.04,0,w*0.09,q%2?'#5c5a52':'#3a3934');dsCap(G,l*0.48,0,e,w*0.54,w*0.24,DSG.tl,'#6a9898');dsCap(G,l*0.73,0,e,w*0.53,w*0.22,DSG.tl,'#6a9898');const J=G.sd(e,w*0.54);J.bolts(l*0.44,w*0.36,l*0.78,w*0.36,0,4,w*0.04,AM);J.bolts(l*0.56,-w*0.36,l*0.78,-w*0.36,0,3,w*0.04,AM);J.pan(l*0.56,l*0.65,-w*0.2,w*0.2,w*0.04,0,w*0.05,'#3c6464');}
    G.hu([[l*0.06,w*0.22,w*0.34,w*0.56],[l*0.32,w*0.22,w*0.34,w*0.52]],w*0.05,w*0.05,C.c);}
  else{ // 太くて短い筒：八角の胴と帯
    G.la([[-w*0.2,w*0.44],[0,w*0.56],[l*0.18,w*0.56],[l*0.24,w*0.74],[l*0.74,w*0.74],[l*0.8,w*0.54],[l,w*0.5]],0,0,C.c,8);for(const x of[0.3,0.68])G.la([[l*x-w*0.05,w*0.78],[l*x+w*0.05,w*0.78]],0,0,C.hi,8);G.cy([-w*0.3,0,0],[l*0.2,0,0],w*0.4,DSG.g3,18);for(const e of[-1,1]){const K=G.sd(e,w*0.69);K.pan(l*0.38,l*0.6,-w*0.2,w*0.2,w*0.05,0,w*0.07,C.lo,null,0.9);K.bolts(l*0.4,w*0.12,l*0.58,w*0.12,w*0.07,2,w*0.03);}}}
function dsJ1(P,b,w0,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY}=W4;
  if(b==='box'){G.cy([0,0,-w*0.46],[0,0,w*0.46],w*0.34,DSG.g3,20);for(const e of[-1,1]){const K=G.sd(e,w*0.5);const o=K.ci(0,0,w*0.34,8).map(([u,v])=>[u*Math.cos(0.39)-v*Math.sin(0.39),u*Math.sin(0.39)+v*Math.cos(0.39)]);K.poly(o,-w*0.06,w*0.2,C.hi,null,0.86);for(let q=0;q<4;q++)K.bolt(Math.cos(q*1.57+0.78)*w*0.2,Math.sin(q*1.57+0.78)*w*0.2,w*0.2,w*0.03);}}
  else if(b==='arch'){G.cy([0,0,-w*0.5],[0,0,w*0.5],w*0.4,DSG.g2,22);for(const e of[-1,1])dsCap(G,0,0,e,w*0.5,w*0.34,C.c,C.hi);}
  else if(b==='thin'){G.cy([0,0,-w*0.5],[0,0,w*0.5],w*0.4,'#5c5856',20);for(const e of[-1,1]){const K=G.sd(e,w*0.5);K.poly(K.ci(0,0,w*0.52,24),0,w*0.12,C.c,null,0.95);K.poly(K.ci(0,0,w*0.42,22),w*0.12,w*0.2,'#54524c',null,0.95);K.ring(K.ci(0,0,w*0.3,18),K.ci(0,0,w*0.24,18),w*0.2,w*0.23,'#8a8880');K.poly(K.ci(0,0,w*0.1,10),w*0.2,w*0.26,'#8a8880');for(let q=0;q<8;q++)K.bolt(Math.cos(q*0.785)*w*0.36,Math.sin(q*0.785)*w*0.36,w*0.2,w*0.03);}}
  else{G.cy([0,0,-w*0.44],[0,0,w*0.44],w*0.34,DSG.g3,18);for(const e of[-1,1])dsCap(G,0,0,e,w*0.52,w*0.2,C.lo,C.hi);}}
function dsS1(P,b,l,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY,BK,RD,AM}=W4,n=lv*3;
  if(b==='box'){ // とても大きな面取りの箱。下に灯り付きの受け板、わきに八角の塊3つ、裏に機械
    const y0=-w*0.26,y1=w*0.62;G.hu([[-l*0.2,w*0.52,y0+w*0.12,y1-w*0.12],[-l*0.13,w*0.64,y0,y1],[l*0.62,w*0.64,y0,y1],[l*0.74,w*0.54,y0+w*0.04,y1-w*0.16]],w*0.17,w*0.17,C.c);for(const x of[l*0.1,l*0.42])G.hu([[x-0.008,w*0.645,y0-0.004,y1+0.005],[x+0.008,w*0.645,y0-0.004,y1+0.005]],w*0.17,w*0.17,'#4e4020');
    const F=G.tp(y1);F.box(-l*0.12,l*0.6,-0.007,0.007,0,0.005,'#4e4020');dsBits(F,-l*0.1,l*0.58,-w*0.42,w*0.42,11+n,21,w,C);for(const v of[-0.44,0.44])F.bolts(-l*0.09,v*w,l*0.58,v*w,0,9,w*0.02);F.pan(l*0.2,l*0.36,w*0.06,w*0.34,w*0.04,0,w*0.04,C.hi,null,0.94);
    for(const e of[-1,1]){const K=G.sd(e,w*0.64);dsBits(K,-l*0.08,l*0.58,y0+w*0.16,y1-w*0.18,9+n,31+e,w,C);K.bolts(-l*0.1,y1-w*0.2,l*0.6,y1-w*0.2,0,8,w*0.02);}
    // わきの八角の塊（後ろ側の縁）
    for(const [x,r] of[[l*0.3,0.2],[l*0.5,0.17]])for(const e of[-1,1]){const K=G.fc([x,y0-w*0.02,e*w*0.5],[1,0,0],[0,1,0],[0,0,e]);K.poly(K.ci(0,0,w*r*1.1,8),-w*0.3,w*0.24,C.hi,null,0.84);K.poly(K.ci(0,0,w*r*0.5,8),w*0.24,w*0.28,C.lo);K.bolts(-w*r*0.5,w*r*0.5,w*r*0.5,w*r*0.5,w*0.24,2,w*0.022);}
    // 下の受け板と青い灯り・番号
    G.hu([[l*0.7,w*0.5,y0+w*0.06,y1-w*0.3],[l*0.86,w*0.54,y0+w*0.04,y1-w*0.16],[l*0.94,w*0.44,y0+w*0.1,y1-w*0.26]],w*0.1,w*0.08,C.hi);{const T=G.tp(y1-w*0.2);for(const e of[-1,1]){T.pan(l*0.8,l*0.87,e*w*0.34-w*0.08,e*w*0.34+w*0.08,w*0.03,0,w*0.07,DK);T.pan(l*0.81,l*0.86,e*w*0.34-w*0.06,e*w*0.34+w*0.06,w*0.02,w*0.07,w*0.085,'#5aa0c8',{em:1,glow:0.3});}for(let q=0;q<4;q++)T.box(l*0.8,l*0.85,-w*0.14+q*w*0.08,-w*0.1+q*w*0.08,0,w*0.02,DK);}
    // 裏の機械と足首への柱
    G.hu([[l*0.0,w*0.36,-w*0.46,y0+0.05],[l*0.7,w*0.36,-w*0.42,y0+0.05]],w*0.08,w*0.06,DSG.g3);G.cy([l*0.6,0,0],[l*1.02,0,0],w*0.26,DSG.g3,16);for(let q=0;q<3;q++)G.cy([l*(0.9+q*0.035),0,0],[l*(0.915+q*0.035),0,0],w*0.31,DSG.g2,16);for(const e of[-1,1]){G.cy([l*0.06,-w*0.5,e*w*0.2],[l*0.5,-w*0.46,e*w*0.2],w*0.09,DSG.g2,12);G.cy([l*0.5,-w*0.46,e*w*0.2],[l*0.98,-w*0.22,e*w*0.2],w*0.055,GY,10);G.tb([[l*0.5,-w*0.36,e*w*0.34],[l*0.8,-w*0.5,e*w*0.34],[l*1.0,-w*0.1,e*w*0.3]],w*0.04,w*0.2,DK,7);}}
  else if(b==='arch'){ // 弓なりの厚い殻：3枚に分かれた板と鋲、内側は灰色の骨、わきに丸い軸
    const B=w*0.42,Y0=-w*0.3,Y1=w*0.34;dsArc(G,l,-0.02,1.0,w*0.36,-w*0.62,Y0+w*0.1,B,w*0.14,w*0.1,DSG.g1,10);dsArc(G,l,-0.18,1.03,w*0.56,Y0-w*0.04,Y1,B,w*0.2,w*0.16,C.c,18);for(const x of[0.3,0.64])G.hu([-0.006,0.006].map(d=>{const o=dsO(l,B,l*x);return[l*x+d,w*0.564,Y0-w*0.044+o,Y1+w*0.005+o];}),w*0.2,w*0.16,'#4e3c14');
    for(const [a,c,s] of[[-0.06,0.24,3],[0.31,0.6,5],[0.66,0.96,7]]){const m=(a+c)/2*l,h=(c-a)/2*l,o=x=>dsO(l,B,x),sl=(o(m+0.05)-o(m-0.05))/0.1;const F=G.fc([m,Y1+o(m),0],[1,sl,0],[0,0,1],[-sl,1,0]);dsBits(F,-h*0.85,h*0.85,-w*0.36,w*0.36,6+lv,s+40,w,C);for(const v of[-0.38,0.38])F.bolts(-h*0.8,v*w,h*0.8,v*w,0,4,w*0.026);
      for(const e of[-1,1]){const K=G.fc([m,(Y0+Y1)/2+o(m),e*w*0.56],[1,sl,0],[0,1,0],[0,0,e]);dsBits(K,-h*0.8,h*0.8,-w*0.2,w*0.2,4+lv,s+50+e,w,C);}}
    {const F=G.tp(Y1+dsO(l,B,l*0.04));for(const v of[-0.2,0,0.2]){F.pan(-l*0.04,l*0.08,v*w-w*0.06,v*w+w*0.06,w*0.03,-w*0.04,w*0.05,C.lo);F.pan(-l*0.02,l*0.06,v*w-w*0.03,v*w+w*0.03,w*0.02,w*0.05,w*0.055,DK);}}
    for(const e of[-1,1]){dsCap(G,l*0.2,dsO(l,B,l*0.2)-w*0.14,e,w*0.55,w*0.15,C.c,C.hi);dsCap(G,l*0.9,dsO(l,B,l*0.9)+w*0.02,e,w*0.55,w*0.22,C.c,C.hi);const K=G.sd(e,w*0.35);for(const x of[0.3,0.48,0.66]){const y=dsO(l,B,l*x)-w*0.44;K.pan(l*x-l*0.06,l*x+l*0.06,y-w*0.1,y+w*0.1,w*0.04,0,w*0.06,DSG.g2);K.bolt(l*x,y,w*0.06,w*0.03);}G.tb([[l*0.06,-w*0.4,e*w*0.2],[l*0.4,-w*0.5+B*0.9,e*w*0.24],[l*0.84,-w*0.5+dsO(l,B,l*0.84),e*w*0.2]],w*0.05,w*0.2,DSG.g3,8);}}
  else if(b==='thin'){ // 絵 1345：ひざを包むくさび形の大きな板→一段細い板→足首。裏に大きな円い軸と青緑の棒、暗い骨
    const H1='#d8b866',ST='#77726e',SD='#4c4a4a',E=(p,hz,bv,c,z)=>dsExt(G,p.map(([x,y])=>[l*x,w*y]),w*hz,w*bv,c,z),q8=(K,u,v,r)=>{K.ring(K.ci(u,v,r,14),K.ci(u,v,r*0.62,14),-0.01,w*0.05,C.hi);K.poly(K.ci(u,v,r*0.62,12),-0.01,w*0.02,DK);K.bolt(u,v,w*0.02,r*0.3);};
    E([[-0.02,-0.2],[0.5,-0.34],[1.0,-0.24],[1.02,0.12],[0.5,0.1],[0.0,0.2]],0.27,0.06,SD); // 芯の骨
    E([[-0.2,0.06],[-0.2,0.5],[-0.1,0.78],[0.16,0.86],[0.36,0.74],[0.5,0.4],[0.46,0.22],[0.3,0.02],[0.06,-0.06]],0.54,0.1,H1); // ひざの大きな板
    E([[-0.12,0.74],[-0.02,0.94],[0.14,0.98],[0.24,0.86]],0.34,0.06,C.c);
    E([[0.34,0.3],[0.42,0.6],[0.52,0.72],[0.78,0.56],[0.92,0.3],[0.9,0.12],[0.6,0.06],[0.4,0.1]],0.42,0.08,C.hi); // 一段細い板
    E([[0.5,0.68],[0.56,0.8],[0.72,0.7],[0.76,0.54]],0.24,0.05,H1);E([[0.84,0.24],[0.9,0.42],[1.04,0.34],[1.06,0.0],[0.94,-0.06]],0.36,0.06,C.c);
    // 板の面の細部
    {const F=G.fc([l*0.02,w*0.96,0],[1,0.06*w/l,0],[0,0,1],[0,1,0]);F.bolts(-l*0.0,-w*0.24,-l*0.0,w*0.24,0,3,w*0.03);F.box(l*0.06,l*0.066,-w*0.3,w*0.3,-0.01,0.006,DK);const F2=G.fc([l*0.16,w*0.86,0],[l*0.2,-w*0.12,0],[0,0,1],[0.1,1,0]);dsBits(F2,l*0.02,l*0.18,-w*0.4,w*0.4,6+lv,61,w,C);F2.pan(l*0.07,l*0.17,-w*0.1,w*0.14,w*0.03,-0.01,w*0.05,C.lo,null,0.9);const F3=G.fc([l*0.56,w*0.72,0],[l*0.22,-w*0.14,0],[0,0,1],[0.2,1,0]);F3.frame(l*0.02,l*0.12,-w*0.12,w*0.12,w*0.03,w*0.035,-0.01,w*0.08,C.lo);F3.pan(l*0.032,l*0.108,-w*0.09,w*0.09,w*0.02,-0.01,w*0.05,DK);dsBits(F3,l*0.0,l*0.22,-w*0.34,w*0.34,5+lv,62,w,C);}
    for(const e of[-1,1]){const K=G.sd(e,w*0.54),J=G.sd(e,w*0.42),N=G.sd(e,w*0.27);q8(K,-l*0.1,w*0.4,w*0.15);K.bolts(-l*0.04,w*0.7,l*0.2,w*0.76,-0.01,3,w*0.028);dsBits(K,-l*0.02,l*0.3,w*0.16,w*0.6,7+lv,64+e,w,C);K.box(l*0.12,l*0.126,w*0.02,w*0.8,-0.01,0.005,'#4e4020');
      q8(J,l*0.74,w*0.34,w*0.09);J.bolts(l*0.52,w*0.56,l*0.7,w*0.5,-0.01,3,w*0.026);J.pan(l*0.52,l*0.68,w*0.16,w*0.4,w*0.05,-0.02,w*0.05,H1,null,0.92);J.box(l*0.55,l*0.65,w*0.27,w*0.29,w*0.05,w*0.056,DK);dsBits(J,l*0.46,l*0.86,w*0.14,w*0.5,5+lv,70+e,w,C);
      // 大きな円い軸（中ほど）と、骨の面の穴と刻み
      dsCap(G,l*0.4,-w*0.16,e,w*0.3,w*0.34,ST,'#9a948e',w*0.16);for(const [x,y] of[[0.62,-0.12],[0.78,-0.1]])N.ring(N.ci(l*x,w*y,w*0.1,14),N.ci(l*x,w*y,w*0.055,14),-0.01,w*0.05,ST);N.bolts(l*0.08,0,l*0.26,-w*0.06,0,3,w*0.035,AM);N.pan(l*0.06,l*0.28,-w*0.2,w*0.02,w*0.04,-0.01,w*0.07,ST,null,0.9);}
    // 裏の青緑の棒（くぼみ4つ）と油圧の筒
    E([[0.42,-0.34],[0.46,-0.24],[0.96,-0.2],[1.0,-0.34],[0.94,-0.62],[0.5,-0.7]],0.2,0.04,DSG.tl);for(const e of[-1,1]){const K=G.sd(e,w*0.2);for(let q=0;q<4;q++){const a=l*(0.51+q*0.112);K.frame(a,a+l*0.09,-w*0.58,-w*0.32,w*0.03,w*0.026,0,w*0.035,'#6a9898');K.pan(a+l*0.015,a+l*0.075,-w*0.54,-w*0.36,w*0.02,0,w*0.01,'#274646');}K.bolt(l*0.475,-w*0.47,0,w*0.05,AM);
      G.cy([l*0.04,-w*0.36,e*w*0.2],[l*0.26,-w*0.46,e*w*0.2],w*0.085,ST,12);G.cy([l*0.26,-w*0.46,e*w*0.2],[l*0.46,-w*0.5,e*w*0.14],w*0.045,'#b0b4b6',10);G.tb([[l*0.0,-w*0.2,e*w*0.34],[l*0.16,-w*0.5,e*w*0.34],[l*0.36,-w*0.42,e*w*0.32]],w*0.035,w*0.14,'#2a2a2c',7);}}
  else{ // 大きな多面の塊：前に灰色の盾板がちょうつがいで垂れる。上に筒2本の照準、わきに丸いこぶ
    const E=(p,hz,bv,c,z)=>dsExt(G,p.map(([x,y])=>[l*x,w*y]),w*hz,w*bv,c,z);E([[-0.3,-0.34],[-0.3,0.4],[-0.16,0.6],[0.74,0.6],[0.9,0.44],[1.0,0.0],[1.0,-0.4],[0.82,-0.62],[0.0,-0.62]],0.54,0.1,C.c);
    for(const e of[-1,1])E([[-0.2,-0.28],[-0.2,0.28],[-0.08,0.46],[0.62,0.46],[0.76,0.34],[0.87,0.0],[0.87,-0.32],[0.74,-0.48],[0.06,-0.48]],0.06,0.04,shadeHex(C.c,1.05),e*w*0.55); // わきの厚い多角の板
    E([[0.76,0.6],[0.92,0.46],[1.02,0.06],[0.97,0.0],[0.8,0.4]],0.48,0.05,C.lo); // 下へ回りこむ暗い面
    G.hu([[l*0.1-0.008,w*0.542,w*0.2,w*0.606],[l*0.1+0.008,w*0.542,w*0.2,w*0.606]],w*0.1,w*0.1,'#5a4a2c');
    const F=G.tp(w*0.58);F.pan(-l*0.06,l*0.12,-w*0.34,w*0.34,w*0.06,-0.02,w*0.07,C.hi,null,0.92);F.grip(l*0.0,-w*0.16,l*0.0,w*0.16,w*0.07,w*0.08,w*0.025,C.lo);for(const v of[-0.28,0.28])F.bolts(-l*0.02,v*w,l*0.08,v*w,w*0.07,2,w*0.03);F.bar([l*0.16,-w*0.36,w*0.06],[l*0.16,w*0.36,w*0.06],w*0.1,DSG.rs);
    // 垂れた盾板（外へ少し開く）
    {const K=G.fc([l*0.17,w*0.66,0],[1,0.24,0],[0,0,1],[-0.24,1,0]);K.pan(0,l*0.66,-w*0.34,w*0.34,w*0.1,0,w*0.12,DSG.g1,null,0.9);K.pan(l*0.08,l*0.56,-w*0.24,w*0.24,w*0.06,w*0.12,w*0.15,'#7c8090',null,0.94);for(const u of[0.05,0.6])for(const v of[-0.26,0.26])K.bolt(l*u,v*w,w*0.12,w*0.035);for(const v of[-0.1,0.12])K.bar([l*0.16,v*w,w*0.155],[l*0.44,v*w+w*0.04,w*0.155],w*0.015,DSG.rs);}
    for(const e of[-1,1]){const K=G.sd(e,w*0.608);dsBits(K,-l*0.1,l*0.6,-w*0.34,w*0.34,12+lv,71+e,w,C);K.bolts(-l*0.14,-w*0.2,-l*0.14,w*0.24,0,3,w*0.035);K.bolts(-l*0.02,w*0.38,l*0.46,w*0.38,0,4,w*0.03);K.poly(K.ci(l*0.28,w*0.0,w*0.17,8),0,w*0.14,C.hi,null,0.8);K.poly(K.ci(l*0.28,w*0.0,w*0.07,10),w*0.14,w*0.18,DSG.g2);K.poly(K.ci(l*0.66,-w*0.1,w*0.1,12),-w*0.02,w*0.07,C.lo);K.bolt(l*0.66,-w*0.1,w*0.07,w*0.04);}
    // 肩の上のふくらみと筒2本
    G.hu([[-l*0.42,w*0.2,-w*0.16,w*0.14],[-l*0.24,w*0.3,-w*0.22,w*0.26],[-l*0.06,w*0.3,-w*0.1,w*0.3]],w*0.1,w*0.1,C.hi);for(const e of[-1,1]){G.cy([-l*0.36,w*0.06,e*w*0.12],[-l*0.36,w*0.54,e*w*0.12],w*0.1,GY,14);G.cy([-l*0.36,w*0.5,e*w*0.12],[-l*0.36,w*0.58,e*w*0.12],w*0.12,DK,14);G.cy([-l*0.36,w*0.575,e*w*0.12],[-l*0.36,w*0.59,e*w*0.12],w*0.075,'#8aa0b0',12);}G.hu([[-l*0.46,w*0.24,w*0.1,w*0.3],[-l*0.27,w*0.24,w*0.1,w*0.3]],w*0.05,w*0.05,DSG.g2);
    G.hu([[l*0.16,w*0.3,-w*0.7,-w*0.5],[l*0.6,w*0.3,-w*0.68,-w*0.5]],w*0.07,w*0.06,DSG.g3);}}
function dsJ2(P,b,w,col){const G=qdG(P),C=dsC(col),{DK,GY}=W4;
  if(b==='box'){G.cy([0,0,-w*0.4],[0,0,w*0.4],w*0.24,DSG.g2,18);for(const e of[-1,1])dsCap(G,0,0,e,w*0.4,w*0.2,DSG.g1,DSG.g2);}
  else if(b==='arch'){G.cy([0,0,-w*0.4],[0,0,w*0.4],w*0.24,DSG.g2,18);for(const e of[-1,1])dsCap(G,0,0,e,w*0.4,w*0.2,C.lo,C.hi);}
  else if(b==='thin'){G.cy([0,0,-w*0.42],[0,0,w*0.42],w*0.34,'#4a4842',20);for(const e of[-1,1])dsCap(G,0,0,e,w*0.42,w*0.34,'#54524c','#8a8880',w*0.08);}
  else{G.cy([0,0,-w*0.34],[0,0,w*0.34],w*0.22,DSG.g3,18);for(const e of[-1,1])dsCap(G,0,0,e,w*0.34,w*0.15,C.lo,C.hi);}}
function dsS2(P,b,l,w,col){const G=qdG(P),C=dsC(col),{DK,GY,BK}=W4;
  if(b==='box'){G.hu([[-w*0.1,w*0.36,-w*0.34,w*0.36],[l,w*0.4,-w*0.4,w*0.4]],w*0.1,w*0.08,DSG.g3);for(const e of[-1,1]){G.cy([-l*0.2,w*0.36,e*w*0.26],[l*0.9,w*0.5,e*w*0.26],w*0.11,DSG.g1,12);G.cy([-l*0.2,-w*0.36,e*w*0.26],[l*0.9,-w*0.42,e*w*0.26],w*0.09,DSG.g2,12);G.cy([-l*0.3,w*0.35,e*w*0.26],[-l*0.1,w*0.37,e*w*0.26],w*0.15,DSG.g2,12);}}
  else if(b==='arch'){G.hu([[-w*0.1,w*0.34,-w*0.34,w*0.34],[l,w*0.38,-w*0.36,w*0.36]],w*0.1,w*0.08,DSG.g2);G.hu([[-l*0.1,w*0.2,w*0.3,w*0.46],[l*0.8,w*0.22,w*0.3,w*0.46]],w*0.05,w*0.05,C.c);}
  else if(b==='thin'){const ST='#8a8682',E=(p,hz,bv,c,z)=>dsExt(G,p.map(([x,y])=>[l*x,w*y]),w*hz,w*bv,c,z);E([[0.0,-0.26],[0.5,-0.4],[1.02,-0.3],[1.02,0.3],[0.5,0.34],[0.0,0.26]],0.32,0.07,'#5a5654');
    E([[-0.02,0.1],[0.04,0.5],[0.2,0.62],[0.5,0.56],[0.62,0.36],[0.56,0.0],[0.2,-0.1]],0.46,0.08,C.hi);E([[0.1,0.56],[0.16,0.72],[0.36,0.68],[0.42,0.5]],0.26,0.05,C.c);E([[0.56,0.06],[0.6,0.46],[1.0,0.52],[1.04,0.0],[0.9,-0.1]],0.42,0.08,ST);
    const F=G.tp(w*0.54);F.frame(l*0.68,l*0.94,-w*0.2,w*0.2,w*0.04,w*0.05,-w*0.06,w*0.06,'#a6a29c');F.pan(l*0.71,l*0.91,-w*0.15,w*0.15,w*0.02,-w*0.06,w*0.0,DK);for(const e of[-1,1]){const K=G.sd(e,w*0.46),J=G.sd(e,w*0.42);dsBits(K,l*0.04,l*0.52,w*0.06,w*0.44,6,82+e,w*1.1,C);K.pan(l*0.2,l*0.4,w*0.1,w*0.36,w*0.04,-0.01,w*0.05,C.c,null,0.9);J.bolts(l*0.66,w*0.36,l*0.96,w*0.4,0,3,w*0.035,W4.AM);dsCap(G,l*0.42,-w*0.22,e,w*0.34,w*0.26,'#6c6864','#9a948e',w*0.12);G.cy([l*0.1,-w*0.36,e*w*0.18],[l*0.9,-w*0.44,e*w*0.18],w*0.06,'#b0b4b6',10);}}
  else{const E=(p,hz,bv,c,z)=>dsExt(G,p.map(([x,y])=>[l*x,w*y]),w*hz,w*bv,c,z);G.hu([[-l*0.1,w*0.32,-w*0.3,w*0.34],[l*1.02,w*0.32,-w*0.3,w*0.34]],w*0.08,w*0.06,DSG.g3);E([[-0.14,-0.1],[-0.1,0.3],[0.2,0.2],[0.5,-0.06],[0.96,-0.06],[1.08,-0.34],[0.84,-0.84],[0.46,-0.98],[0.14,-0.62]],0.44,0.09,C.c);
    for(const e of[-1,1]){E([[0.3,-0.34],[0.5,-0.2],[0.82,-0.28],[0.8,-0.66],[0.5,-0.78],[0.32,-0.58]],0.05,0.03,C.hi,e*w*0.45);const K=G.sd(e,w*0.5);K.ring(K.ci(l*0.58,-w*0.48,w*0.1,14),K.ci(l*0.58,-w*0.48,w*0.055,14),-0.01,w*0.05,C.lo);K.poly(K.ci(l*0.58,-w*0.48,w*0.055,12),-0.01,w*0.02,DK);dsBits(K,l*0.36,l*0.78,-w*0.64,-w*0.34,4,91+e,w,C);const J=G.sd(e,w*0.44);J.bolt(l*0.02,w*0.06,0,w*0.05);J.bolt(l*0.94,-w*0.34,0,w*0.05);G.cy([l*0.06,w*0.38,e*w*0.18],[l*0.96,w*0.36,e*w*0.18],w*0.075,GY,12);G.cy([l*0.4,w*0.37,e*w*0.18],[l*0.62,w*0.37,e*w*0.18],w*0.11,DSG.g2,12);}
    G.hu([[l*0.04,w*0.24,w*0.3,w*0.5],[l*0.36,w*0.24,w*0.3,w*0.48]],w*0.05,w*0.05,C.lo);G.tp(w*0.5).bolts(l*0.12,-w*0.14,l*0.12,w*0.14,0,3,w*0.035);}}
// 断面を y に積む（低い塊を作る）：[y, x0, x1, 半幅z]
function dsFoot(P,b,q,fh,col){const G=qdG(P),C=dsC(col),{DK,GY,BK}=W4,L2=(S,r,c,z)=>skin(G.out,G.M,S.map(([y,x0,x1,hz])=>{const m=Math.min(r,(x1-x0)/2-0.001,hz-0.001),O=[];for(const [cx,cz,a0] of[[x1-m,hz-m,0],[x0+m,hz-m,90],[x0+m,-hz+m,180],[x1-m,-hz+m,270]])for(let i=0;i<=3;i++){const a=(a0+i*30)*Math.PI/180;O.push([cx+Math.cos(a)*m,y,(z||0)+cz+Math.sin(a)*m]);}return O;}),c);
  if(b==='box'){ // 縦に長い灰色の板の塊が2つ並び、うしろに赤さびの太い輪
    for(const e of[-1,1]){const z=e*q*0.5;L2([[-fh,q*0.5,q*1.45,q*0.4],[-fh*0.86,q*0.4,q*1.6,q*0.45],[-fh*0.1,q*0.1,q*1.2,q*0.45],[fh*0.06,q*0.16,q*1.02,q*0.38]],q*0.12,DSG.g1,z);const K=G.fc([q*1.56,-fh*0.82,z],[0,0,1],[-q*0.38,fh*0.7,0],[1,0.4,0]),h=Math.hypot(q*0.38,fh*0.7);K.pan(-q*0.3,q*0.3,h*0.08,h*0.94,q*0.08,-0.02,q*0.05,'#9a9eb0',null,0.95);K.frame(-q*0.2,q*0.2,h*0.6,h*0.82,q*0.04,q*0.03,q*0.04,q*0.08,DSG.g2);K.box(-q*0.26,q*0.26,h*0.44,h*0.45,q*0.05,q*0.056,'#33353c');for(const u of[-0.22,0.22])for(const v of[0.16,0.88])K.bolt(u*q,v*h,q*0.05,q*0.035);G.tb([[q*0.6,fh*0.02,z],[q*0.2,fh*0.3,z]],q*0.1,0,DSG.g2,10);const J=G.sd(e,q*0.95);J.pan(q*0.5,q*1.1,-fh*0.7,-fh*0.3,q*0.05,0,q*0.04,DSG.g2);J.bolts(q*0.56,-fh*0.4,q*1.02,-fh*0.4,q*0.04,3,q*0.03);}
    G.cy([-q*0.2,-fh*0.46,-q*0.86],[-q*0.2,-fh*0.46,q*0.86],fh*0.54,DSG.rs,24);for(const z of[-0.6,-0.2,0.2,0.6])G.cy([-q*0.2,-fh*0.46,z*q-q*0.05],[-q*0.2,-fh*0.46,z*q+q*0.05],fh*0.58,shadeHex(DSG.rs,0.72),24);for(const e of[-1,1]){dsCap(G,-q*0.2,-fh*0.46,e,q*0.86,fh*0.36,DSG.g2,DSG.g1);G.tb([[-q*0.2,fh*0.1,e*q*0.5],[-q*0.9,-fh*0.1,e*q*0.5],[-q*0.86,-fh*0.8,e*q*0.5]],q*0.1,q*0.3,DSG.g3,9);}
    L2([[-fh,-q*1.1,-q*0.6,q*0.5],[-fh*0.7,-q*1.14,-q*0.56,q*0.56],[-fh*0.5,-q*1.0,-q*0.6,q*0.44]],q*0.1,DSG.g2);G.hu([[-q*0.42,q*0.46,-fh*0.1,fh*0.3],[q*0.42,q*0.46,-fh*0.1,fh*0.3]],q*0.12,q*0.1,DSG.g3);}
  else if(b==='arch'){ // 低い灰色の足：外と内に張り出した2つの爪先、真ん中に黄色い小箱
    for(const [x0,x1,k] of[[q*0.24,q*1.5,1],[-q*1.2,-q*0.24,0.86]]){const o=x0>0;L2([[-fh,o?x0:x0-q*0.05,x1+(o?q*0.05:0),q*0.62*k],[-fh*0.62,x0,x1,q*0.66*k],[-fh*0.12,o?x0:x0+q*0.36,o?x1-q*0.4:x1,q*0.56*k],[fh*0.06,o?x0:x0+q*0.44,o?x1-q*0.52:x1,q*0.44*k]],q*0.16,DSG.g1);for(const z of[-0.3,0,0.3]){const X=o?x1-q*0.16:x0+q*0.16;G.hu([[X-q*0.2,q*0.1,-fh,-fh*0.42],[X+q*0.2,q*0.1,-fh,-fh*0.42]],q*0.04,q*0.04,DSG.g2,z*q);}const T=G.tp(-fh*0.1);T.pan(o?q*0.5:-q*0.72,o?q*0.96:-q*0.36,-q*0.26,q*0.26,q*0.05,-0.02,q*0.1,DSG.g2,null,0.9);for(const v of[-0.16,0.16])T.bolt(o?q*0.6:-q*0.46,v*q,q*0.1,q*0.04);{const r9=t9Rn(o?5:7),X=G.fc([o?x1:x0,-fh*0.8,0],[0,0,1],[0,1,0],[o?1:-1,0,0]);X.bolts(-q*0.44,fh*0.1,q*0.44,fh*0.1,0,4,q*0.04);for(const e of[-1,1]){const Z=G.sd(e,q*0.66*k);for(let i=0;i<4;i++){const u=x0+(x1-x0)*(0.2+0.6*r9()),v=-fh*(0.86-0.2*r9());Z.box(u-q*0.1,u+q*0.1,v-q*0.012,v+q*0.012,-0.01,0.004,DSG.g3);}Z.pan((x0+x1)/2-q*0.22,(x0+x1)/2+q*0.16,-fh*0.86,-fh*0.56,q*0.05,-0.02,q*0.04,DSG.g2);}}for(const e of[-1,1]){const K=G.sd(e,q*0.64*k);K.bolts(Math.min(x0,x1)+q*0.2,-fh*0.4,Math.max(x0,x1)-q*0.3,-fh*0.4,0,3,q*0.04);}}
    G.cy([0,-fh*0.36,-q*0.58],[0,-fh*0.36,q*0.58],fh*0.42,DSG.g3,18);for(const e of[-1,1])dsCap(G,0,-fh*0.3,e,q*0.58,fh*0.34,C.c,C.hi);G.hu([[-q*0.36,q*0.34,-fh*0.2,fh*0.5],[q*0.36,q*0.34,-fh*0.2,fh*0.5]],q*0.1,q*0.08,C.lo);{const F=G.fr(q*0.36);F.pan(-q*0.22,q*0.22,-fh*0.02,fh*0.4,q*0.05,-0.01,q*0.06,C.hi);F.bolts(-q*0.14,fh*0.3,q*0.14,fh*0.3,q*0.06,2,q*0.04);}}
  else if(b==='thin'){ // H形の灰色の爪と、後ろへ伸びる細長い板
    for(const e of[-1,1]){dsExt(G,[[-q*0.4,-fh],[-q*0.5,-fh*0.4],[-q*0.36,fh*0.4],[q*0.1,fh*0.66],[q*0.44,fh*0.4],[q*0.62,-fh*0.1],[q*1.02,-fh*0.66],[q*1.04,-fh]],q*0.21,q*0.05,'#9c9a96',e*q*0.43);dsExt(G,[[q*0.16,fh*0.3],[q*0.3,fh*0.52],[q*0.56,fh*0.06],[q*0.4,-fh*0.02]],q*0.13,q*0.03,'#b6b4ae',e*q*0.43);for(const z of[-0.1,0.1])G.hu([[q*0.7,q*0.03,-fh*0.98,-fh*0.5],[q*1.07,q*0.03,-fh*0.98,-fh*0.6]],0.01,0.01,'#5a5856',e*q*0.43+z*q);const K=G.sd(e,q*0.66);K.bolts(-q*0.16,fh*0.1,q*0.3,fh*0.1,0,3,q*0.045);K.pan(-q*0.1,q*0.5,-fh*0.8,-fh*0.4,q*0.05,-0.02,q*0.04,'#7c7a74');}
    G.hu([[-q*0.2,q*0.3,-fh*0.5,fh*0.1],[q*0.5,q*0.3,-fh*0.6,-fh*0.1]],q*0.06,q*0.05,'#54524c');G.hu([[q*0.1,q*0.14,-fh*0.2,fh*0.4],[q*0.4,q*0.14,-fh*0.2,fh*0.36]],q*0.04,q*0.04,'#3a3934');G.fr(q*0.5).poly(G.fr(0).ci(0,-fh*0.3,q*0.12,12),0,q*0.06,'#8a8880');
    L2([[-fh,-q*2.3,-q*0.3,q*0.46],[-fh*0.66,-q*2.36,-q*0.3,q*0.5],[-fh*0.5,-q*2.2,-q*0.36,q*0.42]],q*0.16,C.c);{const T=G.tp(-fh*0.5);T.pan(-q*1.9,-q*0.8,-q*0.26,q*0.26,q*0.06,-0.01,q*0.05,C.hi,null,0.94);T.bolts(-q*2.06,-q*0.24,-q*2.06,q*0.24,0,3,q*0.05);T.bolts(-q*1.8,0,-q*0.9,0,q*0.05,4,q*0.04);}G.cy([-q*0.42,-fh*0.3,-q*0.46],[-q*0.42,-fh*0.3,q*0.46],q*0.18,'#54524c',14);for(const e of[-1,1])G.tb([[-q*0.2,fh*0.5,e*q*0.2],[-q*1.1,-fh*0.4,e*q*0.2]],q*0.07,0,GY,8);}
  else{ // 丸い石のような塊が外と内に2つ。さびの染みと丸い軸のふた
    for(const [x,k] of[[q*0.72,1],[-q*0.74,0.84]]){const a=q*0.66*k,c=q*0.76*k;L2([[-fh,x-a*0.9,x+a*0.9,c*0.9],[-fh*0.82,x-a,x+a,c],[-fh*0.12,x-a*0.94,x+a*0.9,c],[fh*0.14,x-a*0.7,x+a*(x>0?0.5:0.7),c*0.84]],q*0.14,k===1?DSG.st:DSG.st2);const r=t9Rn(k===1?17:29);for(const e of[-1,1]){dsCap(G,x,-fh*0.5,e,c*0.99,fh*0.28,DSG.st,DSG.st2,q*0.07);}
      const K=G.fc([x+(x>0?a*0.99:-a*0.99),-fh*0.5,0],[0,0,1],[0,1,0],[x,0,0]);for(let i=0;i<16;i++){const u=(r()*2-1)*c*0.7,v=(r()*2-1)*fh*0.2,s=q*(0.02+r()*0.045);K.poly(K.ci(u,v,s,7).map(([p,z],i2)=>[u+(p-u)*(1.2+(i2%2)*0.7),v+(z-v)*(0.6+(i2%3)*0.3)]),-0.02,q*0.01,i%3?DSG.rs:DSG.st2);}for(const v of[-0.36,0.36])K.box(v*c-q*0.008,v*c+q*0.008,-fh*0.24,fh*0.24,0,0.004,'#46584c');K.bolts(-c*0.6,fh*0.2,c*0.6,fh*0.2,0,4,q*0.045);const T=G.tp(fh*0.14);T.pan(x-a*0.34,x+a*0.3,-c*0.4,c*0.4,q*0.08,-0.02,q*0.05,DSG.st2,null,0.9);for(const v of[-0.5,0.5])T.box(x-a*0.5,x+a*0.46,v*c-q*0.01,v*c+q*0.01,0,0.005,'#46584c');}
    G.hu([[-q*0.36,q*0.4,-fh*0.86,fh*0.4],[q*0.36,q*0.4,-fh*0.86,fh*0.4]],q*0.12,q*0.1,DSG.g3);for(const e of[-1,1]){G.tb([[q*0.2,fh*0.36,e*q*0.3],[q*0.66,-fh*0.06,e*q*0.34]],q*0.09,0,GY,9);G.tb([[-q*0.2,fh*0.36,e*q*0.3],[-q*0.66,-fh*0.06,e*q*0.34]],q*0.09,0,GY,9);}}}
{const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._ds)return M;const c=legCfg(),T=LEGT[c.t];if(!T||!T.tl)return M;M._ds=1;const G=legGeom(),{len,w}=G,b=T.tl,lv=c.sz,st=i=>!Array.isArray(c.S)||c.S[i]==='armor',set=(k,fn)=>{const P=[];fn(P);if(M[k]&&M[k].tri)freeMesh(M[k]);M[k]=fillMesh(mkMesh(),P,{});};
  if(st(0))set('s0',P=>dsS0(P,b,len[0],w[0],T.col,lv));if(st(1))set('s1',P=>dsS1(P,b,len[1],w[1],T.col,lv));if(st(2))set('s2',P=>dsS2(P,b,len[2],w[2],T.col));if(!G.under)set('mount',P=>{const f=G.f,o=-G.out,K=T8K(0,0,0,P,1,0,0,0),C=dsC(T.col),D=K.fc([0,0,o+0.2*f],[1,0,0],[0,1,0],[0,0,1]);D.poly(D.rr(-0.8*f,0.8*f,-0.78*f,0.84*f,0.2*f),-0.26*f,0,C.lo,null,0.97);D.poly(D.rr(-0.66*f,0.66*f,-0.64*f,0.7*f,0.16*f),0,0.09*f,C.c,null,0.94);for(const a of[-0.72,0.72])for(const v of[-0.6,0,0.66])D.bolt(a*f,v*f,0,0.05*f);D.ring(D.ci(0,0.02*f,0.58*f,24),D.ci(0,0.02*f,0.44*f,24),0.08*f,0.2*f,C.hi);D.poly(D.ci(0,0.02*f,0.46*f,22),0.08*f,0.34*f,DSG.g3,null,0.92);for(let q=0;q<10;q++)D.bolt(Math.cos(q*0.628)*0.51*f,0.02*f+Math.sin(q*0.628)*0.51*f,0.2*f,0.035*f);for(const e of[-1,1]){D.pan(e*0.56*f-0.08*f,e*0.56*f+0.08*f,0.42*f,0.62*f,0.03*f,0.09*f,0.16*f,C.lo);D.grip(e*0.6*f,-0.5*f,e*0.36*f,-0.56*f,0.09*f,0.1*f,0.03*f,W4.GY);}K.cy([0,0,-0.4*f],[0,0,0.36*f],0.46*f,DSG.g3,20);});
  set('j1',P=>dsJ1(P,b,w[0],w[1],T.col,lv));set('j2',P=>dsJ2(P,b,w[2]*1.05,T.col));if(c.toe==='std')set('foot',P=>dsFoot(P,b,w[2],G.fh/(G.toeS||1),T.col));return M;};}
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=function(){let h=_o.apply(this,arguments);if(legMode())h=h.replace(/<button class="it[^"]*" data-legt="ds_box"/,m=>SEP('砂漠の絵の脚')+m);return h;};}
/* ---- その3 21〜23 大型コンテナ3種類（「積荷・作業」→「積荷」。大きさは 4×4〜8×8。積載量は今の大型コンテナと同じ） ---- */
Object.assign(BCK,{rib:['緑の骨付きコンテナ','#76845c',''],flute:['縦溝の丸いタンク形コンテナ','#b0a45c',''],band:['灰色の帯コンテナ','#ab9b82','']});
for(const lk of['rib','flute','band']){const [n,col]=BCK[lk];BCSZ.forEach(([w,d,h],z)=>{const a=w*d/2*(h/0.96);ITEMS['bc_'+lk+'_'+z]={name:n,cat:'屋外',tab:'積荷',w,d,col,wt:2*a/2.5,pw:0,cf:0,special:'container',cargo:{h,max:1,big:1,mul:a,look:lk},hide:z?1:0,bc:lk,bcz:z};});}
const BC3={};
{const _s=specialParts;specialParts=function(it,base,out){const d=bcOf(it.t);if(!d||!BC3[d.bc])return _s.apply(this,arguments);if(it.on!=null){const o=items.find(x=>x.id===it.on);if(o&&bcOf(o.t))base+=ITEMS[o.t].cargo.h;}
  const [fw,fd]=fp(it),w0=g2w(it.i,it.j),xc=w0[0]+fw/2,zc=w0[1]+fd/2,ax=fw>=fd,hl=(ax?fw:fd)/2-0.05,hw=(ax?fd:fw)/2-0.05,P=[],G=Object.assign(T8K(xc,zc,base,P,1,0,0,0),{cx0:xc,cz0:zc,top0:base}),col=it.cc==null?d.col:cargoCol(it,0);
  BC3[d.bc](G,hl,hw,d.cargo.h-0.02,dsC(col),d.bcz);const a=(ax?0:Math.PI/2)+(fw===fd?-(it.r&3)*Math.PI/2:(it.r&3)>=2?Math.PI:0);if(a)rotParts(P,xc,zc,a);for(const p of P){p.item=it.id;out.push(p);}};}
// 下の枠：角の固定金具とフォークの穴
function bc3Base(G,hl,hw,c,c2){for(const e of[-1,1]){G.hu([[-hl,0.09,0,0.16],[hl,0.09,0,0.16]],0.03,0.03,c,e*(hw-0.1));for(const x of[-0.35,0.35])G.sd(e,hw-0.01).pan(x*hl-0.2,x*hl+0.2,0.03,0.13,0.03,-0.02,0.006,W4.BK);}for(let q=0;q<=Math.round(hl*1.5);q++){const x=-hl+0.08+(2*hl-0.16)*q/Math.round(hl*1.5);G.hu([[x-0.06,hw-0.1,0.02,0.14],[x+0.06,hw-0.1,0.02,0.14]],0.02,0.02,c2);}for(const a of[-1,1])for(const e of[-1,1])G.hu([[a*hl-0.1,0.1,0,0.2],[a*hl+0.0,0.1,0,0.2],[a*hl+0.03*a,0.09,0.01,0.19]].sort((p,q)=>p[0]-q[0]),0.03,0.02,'#5a5e62',e*(hw-0.08));}
// 21（絵 1330）：太い丸い縁の管、縦の管と締め金具の列、下に垂れた鉤
BC3.rib=(G,hl,hw,H,C,lv)=>{const {GY,DK,BK,CH,AM}=W4,m='#7c8688',r=t9Rn(5+lv),y0=0.18,y1=H-0.14,Z=hw-0.12,X0=hl-0.12,mw=Math.min(0.8,hl*0.3),X=hl-0.12-mw/2,FH=hl,xs=mw/2;bc3Base(G,hl,hw,C.lo,C.dk);const G0=G;G=bc3Off(G0,-xs);hl=hl-mw/2;G.hu([[-X,Z,y0,y1],[X,Z,y0,y1]],0.05,0.04,C.c);
  // 縁の太い管と角の丸い受け
  for(const e of[-1,1]){for(const y of[y0+0.06,y1])G.cy([-hl+0.06,y,e*(Z+0.0)],[hl-0.06,y,e*(Z+0.0)],0.11,C.hi,14);for(const a of[-1,1]){G.cy([a*X,y0,e*Z],[a*X,y1,e*Z],0.1,C.hi,14);for(const y of[y0+0.06,y1]){G.la([[a*X-0.17,0.13],[a*X-0.14,0.165],[a*X+0.1,0.165],[a*X+0.13,0.13]],y,e*Z,C.lo,14);G.cy([a*X+a*0.1,y,e*Z],[a*X+a*0.16,y,e*Z],0.08,m,10);}for(const t of[0.25,0.5,0.75])G.cy([a*X,y0+(y1-y0)*t-0.04,e*Z],[a*X,y0+(y1-y0)*t+0.04,e*Z],0.1,C.lo,12);}}
  for(const a of[-1,1])for(const y of[y0+0.06,y1])G.cy([a*X,y,-Z],[a*X,y,Z],0.085,C.hi,14);
  const n=Math.max(3,Math.round(hl*1.6)),st=2*(X-0.14)/n,h=y1-y0;
  for(const e of[-1,1]){const K=G.sd(e,Z);for(let q=0;q<=n;q++){const x=-X+0.14+st*q;if(q&&q<n){for(const d of q%2?[-0.07,0.07]:[0]){G.cy([x+d,y0,e*(Z+0.06)],[x+d,y1,e*(Z+0.06)],0.036,C.hi,9);for(const t of[0.22,0.5,0.78])K.pan(x+d-0.045,x+d+0.045,y0+h*t-0.03,y0+h*t+0.03,0.01,0,0.085,q%2?C.lo:m,null,0.9);}
        // 上と下の締め金具
        for(const y of[y1-0.1,y0+0.14]){K.pan(x-0.13,x+0.13,y-0.07,y+0.07,0.03,0.04,0.13,m,null,0.88);for(const d of[-0.07,0.07])K.poly(K.ci(x+d,y,0.035,10),0.13,0.16,'#a8b0b2');}K.tube([[x-0.04,y1-0.16,0.12],[x-0.04,y1-0.3,0.14],[x+0.04,y1-0.3,0.14],[x+0.04,y1-0.16,0.12]],0.014,6,m);}
      if(q<n){const a=x+0.14,b=x+st-0.14;G.cy([a-0.08,y0+h*0.86,e*(Z+0.04)],[b+0.08,y0+h*0.86,e*(Z+0.04)],0.026,C.hi,8);if(q%3===0)for(const t of[0.28,0.42,0.56,0.7])G.cy([a-0.08,y0+h*t,e*(Z+0.04)],[b+0.08,y0+h*t,e*(Z+0.04)],0.028,C.hi,8);else{K.frame(a,b,y0+h*0.2,y0+h*0.84,0.04,0.02,-0.01,0.015,C.lo);K.box(a+0.04,b-0.04,y0+h*0.52,y0+h*0.53,0,0.005,C.dk);K.pan(a+0.07,b-0.07,y0+h*(q%2?0.26:0.57),y0+h*(q%2?0.47:0.79),0.05,0,0.03,q%2?C.hi:C.lo,null,0.95);}
        for(let z=0;z<11;z++){const u=a+(b-a)*(0.1+0.8*r()),v=y0+h*(0.2+0.62*r()),t=r();if(t<0.3){K.pan(u-0.035,u+0.035,v-0.04,v+0.04,0.01,0,0.018,['#d8d8c8','#d8b040','#b8402c'][r()*3|0]);}else if(t<0.6){K.poly(K.ci(u,v,0.03,10),0,0.03,m);}else if(t<0.8)K.box(u-0.07,u+0.07,v-0.006,v+0.006,0,0.005,C.dk);else K.bolts(u-0.06,v,u+0.06,v,0,3,0.016);}
        // 下の縁の鉤と鎖
        for(const hx of[a+(b-a)*0.2,a+(b-a)*0.8]){G.tb([[hx,y0+0.12,e*(Z+0.12)],[hx,y0-0.03,e*(Z+0.15)],[hx+0.07,y0-0.14,e*(Z+0.13)],[hx+0.13,y0-0.02,e*(Z+0.12)]],0.026,0.03,m,8);G.cy([hx-0.06,y0+0.08,e*(Z+0.09)],[hx+0.06,y0+0.08,e*(Z+0.09)],0.06,DK,10);}}}
    // 三角の印と刷り文字
    K.poly([[st*0.5-0.12,y0+h*0.34],[st*0.5+0.12,y0+h*0.34],[st*0.5,y0+h*0.34+0.2]],0.012,0.022,'#d8b040');for(let q=0;q<3;q++)K.box(-st*0.5-0.2,-st*0.5+0.16-q*0.05,y0+h*0.64-q*0.07,y0+h*0.64-q*0.07+0.03,0.004,0.01,'#39482e');}
  // 両はしの扉：桟と閂の棒
  for(const a of[-1,1]){const F=G.fc([a*X,0,0],[0,0,1],[0,1,0],[a,0,0]);for(const e of[-1,1]){F.frame(e>0?0.03:-Z+0.1,e>0?Z-0.1:-0.03,y0+0.16,y1-0.14,0.04,0.05,0,0.05,C.hi);for(const t of[0.35,0.65])F.box(e>0?0.06:-Z+0.13,e>0?Z-0.13:-0.06,y0+h*t-0.03,y0+h*t+0.03,0,0.045,C.lo);F.tube([[e*Z*0.3,y0+0.1,0.07],[e*Z*0.3,y1-0.08,0.07]],0.025,8,m);for(const t of[0.14,0.5,0.86])F.pan(e*Z*0.3-0.05,e*Z*0.3+0.05,y0+h*t-0.03,y0+h*t+0.03,0.01,0.03,0.11,DK);F.grip(e*Z*0.3,y0+h*0.4,e*Z*0.14,y0+h*0.4,0.09,0.05,0.018,m);for(const t of[0.25,0.5,0.75])F.pan(e*(Z-0.12)-0.06,e*(Z-0.12)+0.06,y0+h*t-0.04,y0+h*t+0.04,0.01,0.03,0.08,m);}}
  // 屋根：横の桟とつり輪
  const T=G.tp(y1+0.02);for(let q=0;q<=n*2;q++){const x=-X+0.1+(2*X-0.2)*q/(n*2);T.pan(x-0.04,x+0.04,-Z+0.08,Z-0.08,0.02,-0.04,0.03,q%2?C.lo:C.hi);}for(const a of[-1,1])for(const e of[-1,1])G.hoop([a*(X-0.25)-0.08,y1+0.05,e*(Z-0.2)],[a*(X-0.25)+0.08,y1+0.05,e*(Z-0.2)],0.1,[0,1,0],0.02);
  // はしの灰色の機械の箱（絵の左）：角の丸い胴、四角いくぼみの列、下に太い管
  const gx=G0,mc='#8e999f',x0=FH-mw-0.07,x1=FH-0.04;gx.hu([[x0,Z*0.92,y0+0.12,y1-0.12],[x0+0.05,Z+0.02,y0,y1+0.02],[x1-0.16,Z+0.02,y0,y1+0.02],[x1,Z*0.86,y0+0.16,y1-0.18]],0.2,0.16,mc);for(const e of[-1,1]){const K=gx.sd(e,Z+0.02);K.pan(x0+0.12,x1-0.2,y0+0.3,y1-0.22,0.05,-0.01,0.02,shadeHex(mc,1.1),null,0.95);for(let a=0;a<3;a++)for(let b=0;b<4;b++){const u=x0+0.2+(x1-x0-0.48)*a/2,v=y0+0.42+(h-0.8)*b/3;if(b%2)K.poly(K.ci(u,v,0.036,10),0.02,0.026,BK);else K.pan(u-0.035,u+0.035,v-0.05,v+0.05,0.015,0.02,0.04,'#dfe6e8');}gx.cy([x0+0.05,y0+0.12,e*(Z+0.06)],[x1-0.06,y0+0.12,e*(Z+0.06)],0.085,'#b4c0c6',14);for(const u of[x0+0.1,(x0+x1)/2,x1-0.12])gx.cy([u-0.03,y0+0.12,e*(Z+0.06)],[u+0.03,y0+0.12,e*(Z+0.06)],0.11,GY,14);K.bolts(x0+0.1,y1-0.12,x1-0.2,y1-0.12,0,4,0.02);}
  {const F=gx.fc([x1,0,0],[0,0,1],[0,1,0],[1,0,0]);F.frame(-Z*0.6,Z*0.6,y0+h*0.45,y1-h*0.16,0.06,0.05,-0.02,0.05,GY);F.pan(-Z*0.56,Z*0.56,y0+h*0.47,y1-h*0.18,0.03,-0.02,0.01,BK);for(let k=0;k<7;k++){const v=y0+h*0.48+h*0.34*(k+0.5)/7;skin(gx.out,(u,v2,o)=>gx.M(x1+o,v2,u),[-Z*0.54,Z*0.54].map(u=>[[u,v-0.02,0.045],[u,v-0.006,0.05],[u,v+0.03,0.01],[u,v+0.016,0.005]]),mc);}for(const a of[-0.5,0,0.5])F.poly(F.ci(a*Z,y0+h*0.28,0.09,14),-0.02,0.06,a?DK:'#b03020',null,0.85);gx.tb([[x1-0.04,y0+h*0.28,-Z*0.5],[x1+0.03,y0+h*0.2,-Z*0.4],[x1+0.03,y0+h*0.2,Z*0.4],[x1-0.04,y0+h*0.28,Z*0.5]],0.03,0.05,'#2a2c2e',8);}};
// 中心をずらした道具（同じ物を前後にずらして描く）
function bc3Off(G,dx){return T8K(G.cx0+dx,G.cz0,G.top0,G.out,1,0,0,0);}
// 22（絵 1332）：角の大きく丸い胴を、縦の帯が何本も巻く。帯の間は上が山形のくぼみ。上に長い手すりと留め具
BC3.flute=(G,hl,hw,H,C,lv)=>{const {GY,DK,BK}=W4,y0=0.2,y1=H-0.28,R=Math.min(0.42,(y1-y0)*0.24),Z=hw-0.1,X=hl-0.06,h=y1-y0,dk=shadeHex(C.c,0.8);bc3Base(G,hl,hw,'#5a5c50','#3e403a');
  G.hu([[-X,Z-0.2,y0+0.16,y1-0.16],[-X+0.12,Z-0.05,y0+0.03,y1-0.03],[X-0.12,Z-0.05,y0+0.03,y1-0.03],[X,Z-0.2,y0+0.16,y1-0.16]],R,R*0.8,dk);
  const n=Math.max(4,Math.round(hl*2)),st=2*(X-0.2)/n;for(let q=0;q<=n;q++){const x=-X+0.2+st*q,w=q%3===0?0.11:0.075;G.hu([[x-w,Z-0.02,y0+0.0,y1],[x-w*0.7,Z+0.03,y0-0.03,y1+0.04],[x+w*0.7,Z+0.03,y0-0.03,y1+0.04],[x+w,Z-0.02,y0+0.0,y1]],R,R*0.8,q%3===0?C.hi:C.c);if(q%3===0)G.hu([[x-0.02,Z+0.05,y0-0.05,y1+0.06],[x+0.02,Z+0.05,y0-0.05,y1+0.06]],R,R*0.8,C.lo);
    for(const e of[-1,1]){const K=G.sd(e,Z+0.03);for(const t of[0.3,0.5,0.7])K.bolt(x,y0+h*t,0,0.02);K.pan(x-0.06,x+0.06,y0+R*0.9,y0+R*0.9+0.09,0.02,0,0.03,C.lo);
      if(q<n){const a=x+0.13,b=x+st-0.13,va=y0+R*0.95,vb=y1-R*0.95,c=Math.min(0.1,(b-a)*0.3),J=G.sd(e,Z-0.05),O=[[a,va],[b,va],[b,vb-c],[b-c,vb],[a+c,vb],[a,vb-c]],I=O.map(([u,v])=>[(a+b)/2+(u-(a+b)/2)*0.84,(va+vb)/2+(v-(va+vb)/2)*0.95]);J.ring(O,I,-0.01,0.035,C.c);J.poly(I,-0.01,0.004,shadeHex(C.c,0.72));const r=t9Rn(q*7+e+20);for(let z=0;z<3;z++){const u=a+(b-a)*(0.25+r()*0.5),v=va+(vb-va)*(0.15+r()*0.7);J.box(u-0.05,u+0.05,v-0.005,v+0.005,0.004,0.009,DK);}
        if(q===1||q===n-2){J.pan((a+b)/2-0.05,(a+b)/2+0.05,vb-0.42,vb-0.16,0.03,0,0.02,'#e8e2d0');J.box((a+b)/2-0.035,(a+b)/2+0.035,vb-0.3,vb-0.24,0.02,0.025,'#c04830');}}
      // 下の足：斜めの受け
      if(q%2===0)G.tb([[x,y0+0.12,e*(Z-0.02)],[x,0.1,e*(Z-0.12)]],0.045,0,DK,8);}}
  // 上の長い手すり：柱・鎖の輪・つまみ
  for(const e of[-1,1]){const z=e*(Z-R*0.8),y=y1+0.2;G.cy([-X+0.2,y,z],[X-0.2,y,z],0.026,C.hi,9);for(let q=0;q<=n;q++){const x=-X+0.2+st*q;if(q%2===0){G.cy([x,y1+0.02,z],[x,y+0.0,z],0.03,C.c,9);G.hu([[x-0.05,0.04,y-0.05,y+0.05],[x+0.05,0.04,y-0.05,y+0.05]],0.02,0.02,GY,z);G.cy([x,y+0.04,z],[x,y+0.1,z],0.03,C.lo,8);}else G.tb([[x-0.06,y,z],[x-0.04,y-0.12,z+0.02],[x+0.04,y-0.12,z-0.02],[x+0.06,y,z]],0.014,0.03,'#7a8890',6);}}
  // 上の点検口と、両はしの丸いふた・弁
  const T=G.tp(y1+0.05);T.poly(T.ci(-X*0.45,0,Math.min(0.34,Z*0.4),22),-0.06,0.07,C.hi,null,0.94);T.poly(T.ci(-X*0.45,0,Math.min(0.26,Z*0.3),20),0.07,0.11,C.lo,null,0.9);for(let q=0;q<8;q++)T.bolt(-X*0.45+Math.cos(q*0.785)*Math.min(0.3,Z*0.35),Math.sin(q*0.785)*Math.min(0.3,Z*0.35),0.07,0.022);
  for(const a of[-1,1]){const F=G.fc([a*X,0,0],[0,0,1],[0,1,0],[a,0,0]),ym=(y0+y1)/2,q=Math.min(Z*0.45,h*0.26);F.ring(F.ci(0,ym,q,26),F.ci(0,ym,q*0.8,26),-0.02,0.06,C.hi);F.poly(F.ci(0,ym,q*0.8,24),-0.02,0.03,C.lo,null,0.94);for(let i=0;i<10;i++)F.bolt(Math.cos(i*0.628)*q*0.9,ym+Math.sin(i*0.628)*q*0.9,0.06,0.02);F.grip(-q*0.3,ym,q*0.3,ym,0.03,0.07,0.022,GY);for(const e of[-1,1]){F.poly(F.ci(e*Z*0.6,y0+h*0.24,0.08,14),-0.02,0.1,GY,null,0.9);F.ring(F.ci(e*Z*0.6,y0+h*0.24,0.11,14),F.ci(e*Z*0.6,y0+h*0.24,0.08,14),0.1,0.13,'#b03020');}}};
// 23（絵 1333）：明るい灰色の縁の中に、縦長の板が上下2段。帯と留め金が縦に走る。さびのすじ
BC3.band=(G,hl,hw,H,C,lv)=>{const {GY,DK,BK}=W4,fr='#b8bcc0',y0=0.18,y1=H-0.04,Z=hw-0.1,X=hl-0.08,h=y1-y0,ym=y0+h*0.5,rs='#a85c34';bc3Base(G,hl,hw,'#7c8084','#54585c');G.hu([[-X+0.06,Z-0.02,y0,y1-0.04],[X-0.06,Z-0.02,y0,y1-0.04]],0.06,0.05,C.dk);
  for(const a of[-1,1])G.hu([[a*X-0.11,Z+0.04,y0-0.02,y1],[a*X-0.08,Z+0.06,y0-0.04,y1+0.02],[a*X+0.04,Z+0.06,y0-0.04,y1+0.02],[a*X+0.08,Z+0.02,y0,y1-0.02]],0.16,0.12,fr);
  const n=Math.max(4,Math.round(hl*2.6)),st=2*(X-0.12)/n;for(const e of[-1,1]){const K=G.sd(e,Z-0.04);for(let q=0;q<n;q++){const a=-X+0.12+st*q,b=a+st,r=t9Rn(q*11+e*3+40);
      // 上下2段の張り出した板。角の落ちた塊
      for(const [va,vb,o] of[[ym+0.02,y1-0.05,0.13],[y0+0.03,ym-0.02,0.2]]){const sc=k=>K.rr((a+b)/2-(st/2-0.045)*k,(a+b)/2+(st/2-0.045)*k,va+(1-k)*0.16,vb-(1-k)*0.16,0.05),cc=q%3===1?shadeHex(C.c,1.07):C.c;skin(G.out,(x,y,z)=>G.M(x,y,e*(Z-0.04+z)),[[0,1],[o*0.65,0.98],[o,0.78]].map(([d,k])=>sc(k).map(([u,v])=>[u,v,d])),cc);K.box(a+st*0.28,b-st*0.28,va+(vb-va)*0.24,va+(vb-va)*0.24+0.012,o,o+0.004,C.dk);K.box(a+st*0.28,b-st*0.28,vb-(vb-va)*0.16,vb-(vb-va)*0.16+0.01,o,o+0.004,C.dk);if(q%4===2)for(let z=0;z<2;z++)K.box(a+st*0.3,b-st*(0.3+z*0.12),va+(vb-va)*0.34-z*0.05,va+(vb-va)*0.34-z*0.05+0.025,o,o+0.004,'#5a4a3c');for(let z=0;z<4;z++){const u=(a+b)/2+(r()-0.5)*st*0.5,L=(vb-va)*(0.08+0.2*r()),v=va+(vb-va)*(0.36+0.5*r());K.box(u-0.006,u+0.006,v-L,v,o,o+0.005,rs);}}
      // 縦の帯と留め金
      if(q){G.tb([[a,y0+0.02,e*(Z+0.17)],[a,y1-0.06,e*(Z+0.17)],[a,y1+0.05,e*(Z+0.04)],[a,y1+0.04,e*(Z-0.22)]],0.036,0.1,q%3===1?'#c8bfae':C.hi,9);for(const t of[0.12,0.33,0.52,0.74,0.92]){const v=y0+h*t;K.pan(a-0.075,a+0.075,v-0.05,v+0.05,0.015,0.13,0.235,t===0.52?'#8a8e90':C.lo,null,0.88);K.poly(K.ci(a+0.03,v,0.02,8),0.235,0.26,t===0.33?'#c86a30':GY);if(t===0.33||t===0.74)K.tube([[a-0.03,v-0.04,0.2],[a-0.03,v-0.16,0.22],[a+0.03,v-0.16,0.22],[a+0.03,v-0.04,0.2]],0.013,6,GY);}}}
    K.box(-X+0.1,X-0.1,ym-0.025,ym+0.025,0,0.08,DK);
    // 右の縁の小窓と箱
    for(const t of[0.6,0.3])for(const a of[-1,1]){K.frame(a*(X-0.02)-0.05,a*(X-0.02)+0.05,y0+h*t-0.1,y0+h*t+0.1,0.02,0.016,0.07,0.1,GY);K.pan(a*(X-0.02)-0.035,a*(X-0.02)+0.035,y0+h*t-0.085,y0+h*t+0.085,0.01,0.07,0.084,'#39586a');}}
  for(const a of[-1,1]){const F=G.fc([a*(X+0.07),0,0],[0,0,1],[0,1,0],[a,0,0]);for(const e of[-1,1]){F.pan(e*Z*0.46-Z*0.4,e*Z*0.46+Z*0.4,y0+0.14,y1-0.16,0.08,-0.03,0.04,C.c,null,0.96);F.pan(e*Z*0.46-Z*0.28,e*Z*0.46+Z*0.28,ym+0.08,y1-0.3,0.05,0.04,0.06,C.hi);F.tube([[e*Z*0.2,y0+0.08,0.07],[e*Z*0.2,y1-0.1,0.07]],0.022,8,GY);for(const t of[0.14,0.5,0.86])F.pan(e*Z*0.2-0.05,e*Z*0.2+0.05,y0+h*t-0.03,y0+h*t+0.03,0.01,0.03,0.1,'#8a8e90');F.bolts(e*Z*0.46-Z*0.34,y0+0.22,e*Z*0.46+Z*0.34,y0+0.22,0.04,4,0.02);for(const t of[0.25,0.75])F.pan(e*Z*0.86-0.05,e*Z*0.86+0.05,y0+h*t-0.06,y0+h*t+0.06,0.01,0.0,0.08,GY);}}
  const T=G.tp(y1-0.03);for(let q=0;q<n;q++){const a=-X+0.12+st*q;T.pan(a+0.05,a+st-0.05,-Z+0.1,Z-0.1,0.06,-0.02,0.06,q%2?C.c:C.hi,null,0.97);}for(const a of[-1,1])for(const e of[-1,1])G.hoop([a*X-0.07,y1+0.0,e*(Z-0.2)],[a*X+0.07,y1+0.0,e*(Z-0.2)],0.1,[0,1,0],0.022);};
/* ---- 24〜27 面に付ける物4種類（仕組みは SPG・SPB と同じ。大きさは小・中・大） ---- */
Object.assign(SPG,{
  aw:{tab:'付属品',n:'斜めの大ひさし',z:[[1.5,0.42,0.9],[2.7,0.62,1.6],[4.4,0.86,2.5]],k:{aw_lamp:'灯り付きの大ひさし'}},
  rd:{tab:'壁のパーツ',n:'大きな丸ぶた',z:[[0.66,0.7,0.2],[1.2,1.28,0.32],[2.0,2.1,0.48]],k:{rd_dish:'鉄の縁の丸ぶた'}},
  bh:{tab:'壁のパーツ',n:'太い蛇腹の管',z:[[0.8,1.0,0.42],[1.3,1.7,0.66],[2.1,2.6,1.0]],k:{bh_loop:'橙の輪の太い管'}},
  fg:{tab:'付属品',n:'筋かいの格子',z:[[1.1,1.0,0.2],[2.0,1.7,0.28],[3.2,2.4,0.36]],k:{fg_brace:'筋かいの管の格子'}}});
{const hid=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:false,writable:true,configurable:true}),WT={aw:0.4,rd:0.2,bh:0.15,fg:0.12};for(const g in WT){SPSEL[g]='m';for(const [k,n] of Object.entries(SPG[g].k)){SPN[k]=n;SPOF[k]=g;hid(ATTS,'sp_'+k,{name:n,band:'mid',wt:WT[g]});hid(EDGET,'tAtt_sp_'+k,{name:n,layer:'att',st:'sp_'+k,tabs:[],ext:1});for(const z in SPZN){hid(ATTS,'sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',band:'mid',wt:Math.round(WT[g]*[0.4,1,2.2][SPI[z]]*100)/100});hid(EDGET,'tAtt_sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',layer:'att',st:'sp_'+k+'_'+z,tabs:[],ext:1});}}}}
// 24（絵 1333）：壁から斜めに下がる厚い板。先の両角に灯りの箱、わきに探照灯、裏に梁と線
SPB.aw=c=>{const {w,h,d,lv,W,H,body,lo,hi,roof}=c,{CH,GY,DK,BK}=W4,S=spFace(c),{X,cy,tb,hu}=S,q=[0.62,1,1.4][lv],t=0.17*q,yb=H*0.5,yf=-H*0.45,C=dsC(body),at=o=>yb+(yf-yb)*o/d;
  hu([[0,W*0.94,yb-t*4.2,yb+t*0.5],[d*0.12,W,at(d*0.12)-t*3.8,at(d*0.12)+t*0.7],[d*0.5,W,at(d*0.5)-t*2.1,at(d*0.5)+t*0.7],[d*0.86,W,at(d*0.86)-t,at(d*0.86)+t*0.7],[d*0.97,W*0.98,yf-t*0.8,yf+t*0.35],[d,W*0.95,yf-t*0.5,yf+t*0.1]],t*0.6,t*0.5,body);
  // 上の面：継ぎ目・板・鋲（斜面に沿う）
  const L=Math.hypot(d,yf-yb),su=(yf-yb)/L,co=d/L,n=[0,co,-su],T=pkit((u,v,o)=>S.F(u,at(0)+t*0.72+v*su+o*co,v*co-o*su),c.out);for(const u of[-0.5,0,0.5])T.box(u*W-0.006*q,u*W+0.006*q,L*0.14,L*0.9,-0.01,0.006,'#5a4624');for(const v of[0.36,0.64])T.box(-W*0.94,W*0.94,L*v,L*v+0.012*q,-0.01,0.006,'#5a4624');{const r=t9Rn(12+lv);for(let z=0;z<14+lv*8;z++){const u=(r()*1.8-0.9)*W,v=L*(0.16+0.7*r()),a=(0.05+0.06*r())*q,k=r();if(k<0.3)T.pan(u-a*1.4,u+a*1.4,v-a,v+a,a*0.4,-0.01,0.03*q,[hi,lo][z%2],null,0.92);else if(k<0.6)T.box(u-a,u+a,v,v+0.01*q,-0.01,0.008,'#5a4624');else if(k<0.8)T.bolts(u-a*1.4,v,u+a*1.4,v,0,4,0.016*q);else T.grip(u-a,v,u+a,v,0,0.06*q,0.014*q,lo);}}for(const e of[-1,1])T.bolts(e*W*0.93,L*0.16,e*W*0.93,L*0.88,0,8,0.016*q);
  // 前の縁の帯と灯りの箱
  hu([[d*0.9,W*0.6,yf-t*1.25,yf+t*0.05],[d*0.99,W*0.6,yf-t*1.2,yf+t*0.02],[d*1.04,W*0.6,yf-t*0.95,yf-t*0.2]],t*0.3,t*0.25,'#b3a68c');for(let z=0;z<7;z++)X.box(W*(-0.5+z/6)-0.005*q,W*(-0.5+z/6)+0.005*q,yf-t*0.9,yf-t*0.25,d*1.04-0.01,d*1.04+0.006,'#6a5a40');X.bolts(-W*0.45,yf-t*0.58,W*0.45,yf-t*0.58,d*1.04,6,0.018*q);
  for(const e of[-1,1]){const x=e*W*0.78,bw=W*0.2;hu([[d*0.72,bw,yf-t*2.3,yf-t*0.4,x],[d*0.99,bw,yf-t*2.3,yf+t*0.1,x],[d*1.05,bw*0.94,yf-t*2.1,yf-t*0.1,x]],t*0.35,t*0.3,lo);X.pan(x-bw*0.86,x+bw*0.86,yf-t*2.0,yf-t*1.0,0.03*q,d*1.05-0.005,d*1.05+0.01,BK);for(const a of[-0.45,0.45]){X.pan(x+a*bw-bw*0.34,x+a*bw+bw*0.34,yf-t*1.85,yf-t*1.15,0.02*q,d*1.05+0.01,d*1.05+0.04*q,'#e8e2c8',{em:1,glow:0.35},0.9);X.pan(x+a*bw-bw*0.2,x+a*bw+bw*0.2,yf-t*0.72,yf-t*0.35,0.02*q,d*1.05-0.005,d*1.05+0.05*q,hi,null,0.85);}for(const a of[-0.8,0,0.8])X.box(x+a*bw-0.012*q,x+a*bw+0.012*q,yf-t*2.1,yf-t*0.9,d*1.05,d*1.05+0.07*q,GY);
    // わきの縁と探照灯
    const Y=pkit((u,v,o)=>S.F(e*(W+o),at(u)+v,u),c.out);Y.pan(d*0.2,d*0.62,-t*1.5,t*0.4,0.03*q,-0.02,0.04*q,hi,null,0.95);Y.pan(d*0.05,d*0.17,-t*2.6,t*0.1,0.03*q,-0.02,0.05*q,lo,null,0.94);Y.grip(d*0.11,-t*2,d*0.11,-t*0.6,0.05*q,0.05*q,0.014*q,GY);Y.bolts(d*0.24,t*0.2,d*0.58,t*0.2,0.04*q,4,0.015*q);{const u0=d*0.34,v=at(d*0.5)-t*0.1;tb([[e*W,v,u0],[e*(W+0.16*q),v,u0+0.02]],0.04*q,0,GY,9);cy([e*(W+0.17*q),v,u0-0.16*q],[e*(W+0.17*q),v,u0+0.3*q],0.1*q,'#9aa2a8',16);cy([e*(W+0.17*q),v,u0+0.3*q],[e*(W+0.17*q),v,u0+0.36*q],0.125*q,GY,16);cy([e*(W+0.17*q),v,u0+0.36*q],[e*(W+0.17*q),v,u0+0.375*q],0.1*q,'#f0f2ec',16,{em:1,glow:0.5});for(const o of[-0.1,0,0.1])cy([e*(W+0.17*q),v,u0+o*q],[e*(W+0.17*q),v,u0+(o+0.03)*q],0.115*q,DK,14);hu([[u0-0.36*q,0.09*q,v-0.1*q,v+0.11*q,e*(W+0.1*q)],[u0-0.16*q,0.09*q,v-0.1*q,v+0.11*q,e*(W+0.1*q)]],0.04*q,0.03*q,'#b0a890');}
    // 裏の梁と線、上からの支え棒
    tb([[e*W*0.6,-H*1.5,0.03],[e*W*0.6,at(d*0.7)-t*1.2,d*0.7]],0.035*q,0,GY,9);X.pan(e*W*0.6-0.08*q,e*W*0.6+0.08*q,-H*1.62,-H*1.38,0.02,0,0.04*q,DK);hu([[0,0.06*q,at(0)-t*4.9,at(0)-t*3.6,e*W*0.6],[d*0.8,0.06*q,at(d*0.8)-t*1.5,at(d*0.8)-t*0.8,e*W*0.6]],0.02,0.02,DK);tb([[e*W*0.5,yf-t*2,d*0.95],[e*W*0.4,yf-t*3.4,d*0.8],[e*W*0.2,yf-t*1.2,d*0.6]],0.014*q,0.12*q,'#1e1e1c',6);
    if(roof)for(const o of[0.06,0.82])cy([e*W*0.8,-H-0.12,d*o],[e*W*0.8,at(d*o)-t*0.6,d*o],0.04*q,GY,10);}
  for(let z=0;z<3+lv;z++){const u=(z/(2+lv)-0.5)*W;X.pan(u-0.07*q,u+0.07*q,yf-t*1.5,yf-t*0.7,0.02,d*0.8,d*0.9,DK);}};
// 25（絵 1334）：厚い鉄の縁の丸い皿。奥に骨の枠、縁の内に歯、わきに輪の付いた黄色い留め具
SPB.rd=c=>{const {w,h,lv,W,H,body,lo,hi,T,K,out,M}=c,d=c.d*1.15,{CH,GY,DK,BK}=W4,q=[0.6,1,1.6][lv],R=W*0.92,r8=(k,o)=>K.ci(0,0,R*k,36).map(([u,v])=>[u,v*1.04]),cs=['#4c5262','#5c6274','#7c8292'];
  K.pan(-W,W,-H,H,0.12*q,0,d*0.16,body,null,0.98);for(const a of[-1,1])for(const b of[-1,1]){K.bolt(a*W*0.86,b*H*0.88,d*0.16,0.028*q);K.pan(a*W*0.8-0.07*q,a*W*0.8+0.07*q,b*H*0.72-0.05*q,b*H*0.72+0.05*q,0.015,d*0.15,d*0.28,hi);}
  skin(out,M,[[d*0.1,1.05],[d*0.55,1.05],[d*1.05,1],[d*1.12,0.95],[d*1.12,0.9],[d*0.95,0.85],[d*0.15,0.83]].map(([o,k])=>r8(k).map(([u,v])=>[u,v,o])),'#b4bac4');K.ring(r8(1.085),r8(1.03),d*0.12,d*0.3,GY);K.ring(r8(0.945),r8(0.905),d*1.1,d*1.15,'#dfe4ea');
  K.poly(r8(0.865),d*0.12,d*0.2,cs[0]);K.ring(r8(0.865),r8(0.72),d*0.2,d*0.34,cs[1]);const n=[18,26,36][lv];for(let z=0;z<n;z++){const a=z/n*6.283,c1=Math.cos(a),s1=Math.sin(a)*1.04;K.bar([c1*R*0.74,s1*R*0.74,d*0.36],[c1*R*0.85,s1*R*0.85,d*0.42],R*0.045,z%2?cs[2]:DK);}
  // 奥の枠：縦の背骨と、ななめの骨、くぼみ
  K.pan(-R*0.09,R*0.09,-R*0.66,R*0.66,R*0.05,d*0.2,d*0.46,cs[2],null,0.9);for(const e of[-1,1])for(const [v0,v1] of[[0.12,0.52],[-0.1,-0.5],[0.02,0.02]])K.bar([e*R*0.06,v0*R,d*0.32],[e*R*0.6,v1*R,d*0.3],R*0.11,cs[2]);for(const [u,v,k] of[[-0.36,0.06,0.13],[0.34,0.1,0.1],[0.3,-0.14,0.1],[-0.3,-0.2,0.09],[-0.26,0.42,0.08]]){K.ring(K.ci(u*R,v*R,k*R,14),K.ci(u*R,v*R,k*R*0.65,14),d*0.2,d*0.36,cs[2]);K.poly(K.ci(u*R,v*R,k*R*0.65,12),d*0.2,d*0.23,BK);}for(const v of[-0.5,-0.25,0,0.25,0.5])K.bolt(0,v*R,d*0.46,0.024*q);K.box(-R*0.4,-R*0.14,R*0.24,R*0.3,d*0.2,d*0.34,cs[1]);K.box(R*0.14,R*0.46,-R*0.36,-R*0.3,d*0.2,d*0.34,cs[1]);
  for(let z=0;z<12;z++){const a=z/12*6.283+0.2;K.bolt(Math.cos(a)*R*0.975,Math.sin(a)*R*0.975*1.04,d*1.08,0.02*q);}
  // 左のちょうつがい、右下の留め具（輪と丸い口）
  for(const e of[-1,1]){K.pan(-W*1.02,-R*0.86,e*H*0.3-0.08*q,e*H*0.3+0.08*q,0.03,d*0.14,d*0.8,body,null,0.9);T.cyl([-W*1.0,e*H*0.3-0.1*q,d*0.62],[-W*1.0,e*H*0.3+0.1*q,d*0.62],0.05*q,GY,12);}
  {const u=W*0.74,v=-H*0.72;skin(out,M,[[d*0.1,1],[d*0.8,0.95],[d*1.08,0.75]].map(([o,s])=>K.rr(u-0.2*q*s,u+0.2*q*s,v-0.17*q*s,v+0.17*q*s,0.06*q).map(([a,b])=>[a,b,o])),hi);K.ring(K.ci(u,v,0.11*q,16),K.ci(u,v,0.075*q,16),d*1.06,d*1.18,body);K.poly(K.ci(u,v,0.075*q,14),d*1.06,d*1.08,BK);K.bar([u-0.05*q,v-0.03*q,d*1.09],[u+0.05*q,v+0.03*q,d*1.09],0.025*q,GY);T.sw([[u-0.08*q,v+0.12*q,d*0.7],[u-0.1*q,v+0.36*q,d*0.75],[u+0.1*q,v+0.36*q,d*0.75],[u+0.08*q,v+0.12*q,d*0.7]],0.026*q,0.07*q,body,9);T.sw([[u-0.2*q,v,d*0.4],[u-0.42*q,v-0.2*q,d*0.4],[u-0.5*q,v-0.16*q,0.02]],0.03*q,0.08*q,'#2a2a2c',8);}
  T.txt(-W*0.9,-W*0.62,H*0.9,d*0.16,2);};
// 26（絵 1333）：灰色の太い蛇腹の管が、壁から出て上で曲がり、下へ垂れて輪になって戻る。ところどころ橙の輪
SPB.bh=c=>{const {w,h,d,lv,W,H,body,lo,hi,T,K,out,M}=c,{CH,GY,DK,BK}=W4,q=[0.62,1,1.55][lv],R=w*0.155,or='#d8682a',g='#8c969e',
  // ひだの付いた管：ふくらみの並びと、橙の輪
  hose=(ps,f,rr,every,ph)=>{const P=filPath(ps,f,8),D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));const Ln=D[D.length-1],at=s=>{let i=0;while(i<D.length-2&&D[i+1]<s)i++;const t=(s-D[i])/(D[i+1]-D[i]||1);return[0,1,2].map(m=>P[i][m]+(P[i+1][m]-P[i][m])*t);},seg=Math.max(6,Math.round(Ln/(rr*0.8))),Q=[];for(let i=0;i<=seg*4;i++)Q.push(at(Ln*i/(seg*4)));
    sweepTube(out,M,Q,t=>{const x=(t*seg)%1;return rr*(0.84+0.16*Math.sin(Math.PI*x));},14,g);for(let i=1;i<seg;i++){if((i+ph)%every<2)T.cyl(at(Ln*(i-0.13)/seg),at(Ln*(i+0.13)/seg),rr*1.02,or,16);else if((i+ph)%every===4)T.cyl(at(Ln*(i-0.08)/seg),at(Ln*(i+0.08)/seg),rr*0.98,'#59626a',16);}for(const e of[0,1])T.cyl(at(e?Ln-rr*0.7:0),at(e?Ln:rr*0.7),rr*1.16,GY,16);};
  const sock=(u,v,r)=>{K.poly(K.ci(u,v,r*1.7,8),0,0.04*q,DK,null,0.95);K.ring(K.ci(u,v,r*1.5,20),K.ci(u,v,r*1.0,20),0.04*q,0.12*q,hi);for(let z=0;z<6;z++)K.bolt(u+Math.cos(z*1.047)*r*1.28,v+Math.sin(z*1.047)*r*1.28,0.12*q,0.02*q);};
  sock(-W*0.62,H*0.62,R);sock(W*0.6,-H*0.5,R);sock(-W*0.5,-H*0.2,R*0.8);
  hose([[-W*0.62,H*0.62,0.02],[-W*0.62,H*0.62,d*0.62],[-W*0.1,H*0.98,d*0.72],[W*0.4,H*0.62,d*0.76],[W*0.34,-H*0.5,d*0.78],[W*0.16,-H*0.98,d*0.6],[W*0.62,-H*0.9,d*0.4],[W*0.6,-H*0.5,d*0.36],[W*0.6,-H*0.5,0.02]],h*0.18,R,5,0);
  hose([[-W*0.5,-H*0.2,0.02],[-W*0.5,-H*0.2,d*0.42],[-W*0.5,-H*0.86,d*0.46],[-W*0.1,-H*0.94,d*0.42],[-W*0.08,H*0.2,d*0.34],[-W*0.1,H*0.4,0.02]],h*0.14,R*0.8,6,1);sock(-W*0.1,H*0.4,R*0.8);
  // 留め金の板と丸いつまみ、細い線
  K.pan(W*0.62,W*0.98,-H*0.1,H*0.6,0.08*q,0,0.05*q,'#c8802e',null,0.97);K.poly(K.ci(W*0.8,H*0.42,0.07*q,14),0.05*q,0.12*q,GY);K.poly(K.ci(W*0.8,H*0.2,0.085*q,16),0.05*q,0.16*q,'#d8dcdc',null,0.75);K.bolts(W*0.68,-H*0.02,W*0.92,-H*0.02,0.05*q,3,0.02*q);T.sw([[W*0.8,H*0.42,0.1*q],[W*0.6,H*0.56,d*0.4],[W*0.44,H*0.5,d*0.76+R]],0.022*q,0.1*q,or,7);T.sw([[-W*0.3,H*0.9,0.02],[-W*0.3,H*0.98,d*0.3],[W*0.1,H*0.99,d*0.5],[W*0.3,H*0.2,d*0.4],[W*0.24,-H*0.6,0.02]],0.024*q,0.12*q,'#2a2c2e',7);
  for(const [u,v] of[[W*0.37,0],[W*0.35,-H*0.3]]){K.bar([u-R*1.3,v,d*0.2],[u+R*1.3,v,d*0.2],0.03*q,GY);T.cyl([u,v,0.02],[u,v,d*0.7],0.03*q,GY,8);}};
// 27（絵 1332）：角の丸い管の枠が大小2つ。ななめの筋かい3本と山形の骨、奥に茶色の板と小箱
SPB.fg=c=>{const {w,h,d,lv,W,H,body,lo,hi,T,K}=c,{CH,GY,DK,BK}=W4,q=[0.65,1,1.5][lv],rr=0.044*q,o=d*0.86,br='#a87a48',br2='#6c4a2a',xs=-W+w*0.27,
  fr=(u0,u1,v0,v1,oo,r,col)=>{const m=Math.min(0.14*q,(u1-u0)*0.3),um=(u0+u1)/2;T.sw([[um,v1,oo],[u0,v1,oo],[u0,v0,oo],[u1,v0,oo],[u1,v1,oo],[um,v1,oo]],r,m,col,10);};
  K.pan(-W*0.98,W*0.98,-H*0.96,H*0.96,0.04,0,0.025,br2);K.pan(xs+0.08*q,W*0.9,-H*0.2,H*0.86,0.05,0.025,0.05*q,br,null,0.98);K.pan(xs+0.08*q,W*0.5,-H*0.88,-H*0.28,0.05,0.025,0.04*q,'#5c4430');K.pan(xs+w*0.34,W*0.82,-H*0.82,-H*0.3,0.04,0.025,0.06*q,br);for(let z=0;z<4;z++)K.poly(K.ci(xs+w*0.38+(W*0.76-xs-w*0.38)*z/3,-H*0.62,0.035*q,10),0.06*q,0.065*q,BK);K.box(xs+w*0.12,xs+w*0.13,-H*0.18,H*0.84,0.05*q,0.055*q,br2);K.box(xs+w*0.3-0.006,xs+w*0.3+0.006,-H*0.18,H*0.84,0.05*q,0.055*q,BK);
  // 奥の小箱・札・左の線の束
  K.pan(xs+w*0.4,W*0.66,-H*0.16,H*0.06,0.03,0.05*q,d*0.5,body,null,0.92);K.poly(K.ci(xs+w*0.43,-H*0.05,0.035*q,12),d*0.5,d*0.54,DK);K.bolts(xs+w*0.47,-H*0.05,W*0.62,-H*0.05,d*0.5,3,0.018*q);for(const [z,cc] of[[0,'#8a3c22'],[1,'#46506a'],[2,'#2a2a2a']])T.sw([[-W*0.9+z*w*0.05,H*0.8,0.03],[-W*0.9+z*w*0.05,H*0.74,d*0.4],[-W*0.86+z*w*0.05,0,d*0.45],[-W*0.9+z*w*0.05,-H*0.74,d*0.4],[-W*0.9+z*w*0.05,-H*0.84,0.03]],0.022*q,0.05*q,cc,7);for(let z=0;z<3;z++)K.pan(-W*0.94,-W*0.94+0.1*q,-H*0.3-z*0.11*q,-H*0.3-z*0.11*q+0.08*q,0.015,0.025,0.09*q,'#4aa04a',{em:1,glow:0.2},0.85);
  // 大小の枠と上下の桟
  fr(xs+rr,W-rr,-H+rr,H-rr,o,rr*1.25,hi);fr(-W+rr,xs-rr*1.6,-H*0.9,H*0.95,o*0.9,rr*1.1,body);for(const v of[0.84,-0.86])T.sw([[-W*0.96,v*H,o*0.6],[W*0.96,v*H,o*0.6]],rr*0.8,0,lo);
  // 筋かい
  const x0=xs+rr,x1=W-rr,X=t=>x0+(x1-x0)*t;T.sw([[X(0.02),H*0.08,o],[X(0.98),H*0.2,o]],rr*0.85,0,hi);for(const [a,b] of[[0.02,0.6],[0.1,0.72],[0.3,0.95]])T.sw([[X(a),-H*0.92,o*0.97],[X(b),H*0.94,o*0.97]],rr*0.9,0,body);for(const [a,b,v0,v1] of[[0.1,0.24,0.94,0.14],[0.38,0.24,0.94,0.14],[0.4,0.5,0.94,0.5]])T.sw([[X(a),H*v0,o*0.8],[X(b),H*v1,o*0.8]],rr*0.65,0,lo);T.sw([[X(0.9),H*0.2,o],[X(0.9),-H*0.4,o]],rr*0.6,0,lo);for(const v of[0.5,-0.1,-0.56])T.sw([[-W+rr,v*H,o*0.9],[xs-rr*1.6,(v-0.24)*H,o*0.9]],rr*0.75,0,v<0?hi:lo);
  // 継ぎ手の輪・足の金具・ちょうつがい
  for(const [u,v] of[[X(0.02),0.08],[X(0.98),0.2],[X(0.6),0.94],[X(0.72),0.94],[X(0.95),0.94],[X(0.1),-0.92],[X(0.3),-0.92]])K.poly(K.ci(u,v*H,rr*2,12),o-rr,o+rr*1.35,body,null,0.85);for(const u of[-W*0.94,xs,W*0.94])for(const v of[-0.8,0.8]){T.cyl([u,v*H,0.02],[u,v*H,o],rr*0.85,GY,9);K.pan(u-0.07*q,u+0.07*q,v*H-0.07*q,v*H+0.07*q,0.015,0.02,0.05*q,DK);for(const a of[-0.045,0.045])K.bolt(u+a*q,v*H+0.045*q,0.05*q,0.014*q);}for(const v of[-0.5,0.5])T.cyl([xs-rr*0.3,v*H-0.07*q,o],[xs-rr*0.3,v*H+0.07*q,o],rr*1.9,GY,12);};
// 明るい部分も塗装に反応するよう、明るさを抑える
for(const g of['aw','rd','bh','fg']){const f=SPB[g];SPB[g]=c=>f({...c,hi:shadeHex(c.body,1.05)});}

/* ==== 外壁や床に直接付ける・左右対称で置くかを選ぶ（作者の指示 2026-12-19「面・辺にそろえるをオフにすると外壁や床に直接つくようにする。左右対称で設置するか置くときに選ぶ」） ====
   オフのとき：表面に付ける物は、基準点にも寄せず、押した所の面に付ける（SNSTEP が0.001）。ボルトや細い枠を押したときは、まわりの広い面に付ける（dirHit）。
     マスに置く外の設置物（武装・クレーン・積荷など）は、押した所が真ん中になるように、いちばん近いマスに置いてずらす（見た目のずれ ox・oz。AIM）。
   左右対称：右の細い帯のボタン1つ（BKS.mir と同じ。端末に覚える SNP.mir）。表面の物・ブロックに加えて、マスに置く外の設置物も反対側に一緒に置く（symAdd） ==== */
if(SNP.mir!=null)BKS.mir=!!SNP.mir;
const dirParts=ps=>ps.filter(p=>p.item==null&&p.bsq==null);
// 押した所のまわり8か所で面の深さを調べ、半分より多くが奥にあれば、出っぱりではなく奥の面に付ける
function dirHit(h,parts){if(!h||!h.n)return h;const N=norm(h.n),ok=parts.filter(p=>{const b=wpnBB(p);return [0,1,2].every(c=>b[c]<h.P[c]+0.6&&b[c+3]>h.P[c]-0.6);});if(!ok.length)return h;
  const ax=[0,1,2].find(c=>Math.abs(N[c])>0.72),A=ax!=null?[0,1,2].map(c=>c===ax?Math.sign(N[c]):0):N,U=norm(Math.abs(A[1])>0.7?v3.cross(A,[1,0,0]):v3.cross([0,1,0],A)),V=v3.cross(A,U),R=[];
  for(let q=0;q<8;q++){const a=q*Math.PI/4,o=v3.add(v3.add(h.P,v3.mul(A,0.3)),v3.add(v3.mul(U,Math.cos(a)*0.14),v3.mul(V,Math.sin(a)*0.14))),r=rayHit(ok,o,A.map(x=>-x));if(r&&r.t<0.5&&v3.dot(norm(r.n),A)>0.9)R.push({d:r.t-0.3,n:r.n});}
  if(R.length<5)return h;R.sort((a,b)=>a.d-b.d);const m=R[R.length>>1];if(m.d<0.004||m.d>0.18)return h;
  return Object.assign({},h,{P:v3.sub(h.P,v3.mul(A,m.d)),n:m.n});}
{const _s=snapHit;snapHit=function(h,parts){return SNP.edge?_s(h,parts):dirHit(h,dirParts(parts||[]));};}
{const _b=bodyHit;bodyHit=function(x,y){if(SNP.edge)return _b(x,y);const [O,D]=bkRay(x,y);return rayHit(dirParts(bodyParts()),O,D);};}
{const _b=bkHit;bkHit=function(x,y){if(SNP.edge)return _b(x,y);const [O,D]=bkRay(x,y),ps=dirParts(bodyParts().concat(VS_BK));return dirHit(rayHit(ps,O,D),ps);};}
// マスに置く外の設置物
const outItem=k=>{const d=ITEMS[k];return !!d&&editMode==='ext'&&!d.cockpit&&(d.cat==='屋外'||d.cat==='支え'||!!d.ext);};
let AIM=null;
{const _p=pickTile;pickTile=function(x,y){const t=_p(x,y);if(pending&&pending.kind==='item'&&!pending.aim)pending.aim=AIM||{};AIM=null;
  if(!t||SNP.edge||!outItem(tool)||ITEMS[tool].cat==='支え'||itemAt(t[0],t[1]))return t;
  const g=pickFloor(x,y),[fw,fd]=fp({t:tool,r:rotNext,sz:WEAPSZ}),C=[];
  for(const di of[-1,0,1])for(const dj of[-1,0,1]){const i=Math.round(g[0]-fw/2)+di,j=Math.round(g[1]-fd/2)+dj,ox=g[0]-i-fw/2,oz=g[1]-j-fd/2;if(i<0||j<0||i+fw>L||j+fd>W||Math.abs(ox)>1||Math.abs(oz)>1)continue;C.push({i,j,ox,oz,e:Math.hypot(ox,oz)});}
  C.sort((a,b)=>a.e-b.e);const c=C.find(q=>{const it={id:-1,t:tool,r:rotNext,lv:curLv};if(WEAPSZ>1&&ITEMS[tool].wsz)it.sz=WEAPSZ;return fitsWhy(it,q.i,q.j,rotNext).ok;});
  if(!c)return t;AIM={t:tool,i:c.i,j:c.j,ox:r3(c.ox),oz:r3(c.oz)};return[c.i,c.j];};}
{const _a=preApply;preApply=function(it){const r=_a(it);if(pending&&pending.kind==='item'&&!pending.aim)pending.aim=AIM||{};const A=pending&&pending.kind==='item'?pending.aim:AIM;
  if(A&&A.t===it.t&&A.i===it.i&&A.j===it.j&&!SNP.edge){const x=r3((it.ox||0)+A.ox),z=r3((it.oz||0)+A.oz);if(x)it.ox=x;else delete it.ox;if(z)it.oz=z;else delete it.oz;}return r;};}
// 反対側にも置く（もう置いた物 o の鏡写し）
function symOf(o){const [fw,fd]=fp(o),j=W-o.j-fd;if(Math.abs(j-o.j-2*(o.oz||0))<fd-.001)return null;const m=JSON.parse(JSON.stringify(o));delete m.id;delete m._0;m.j=j;m.r=mirR(o.t,o.r);if(o.a)m.a=(24-o.a)%24;for(const k of['oz','ry','ts'])if(o[k])m[k]=-o[k];if(o.mx)delete m.mx;else if(itMirOK(o))m.mx=1;return m;}
function symAdd(o){if(!BKS.mir||!outItem(o.t))return;const nm=ITEMS[o.t].name,m=symOf(o);if(!m){toast(`「${nm}」を置きました（真ん中なので1つだけ）`);return;}
  m.id=-1;const st=stackTarget(m),w=st?{ok:false,why:'ほかの積荷があります'}:fitsWhy(m,m.i,m.j,m.r);if(!w.ok){toast(`「${nm}」を片側だけ置きました。反対側は置けません：${w.why}`);return;}
  m.id=nextId++;items.push(m);changed();toast(`「${nm}」を左右対称に2つ置きました`);}
const symPlace=f=>function(){const ids=new Set(items.map(o=>o.id)),r=f.apply(this,arguments);if(editMode==='ext'){const n=items.filter(o=>!ids.has(o.id));if(n.length===1&&n[0].t!=null)symAdd(n[0]);}return r;};
{const _t=tap;tap=function(x,y,type){return ITEMS[tool]&&!pending?symPlace(_t).apply(this,arguments):_t.apply(this,arguments);};}
{const _p=placePending;placePending=function(){return pending&&pending.kind==='item'?symPlace(_p)():_p();};document.getElementById('cfOk').onclick=()=>placePending();}
// 置く前の緑の印を反対側にも出す
{const _f=floorMarkParts;floorMarkParts=function(){const out=_f();if(!BKS.mir||editMode!=='ext')return out;const pv=previewItem();if(!pv||!outItem(pv.t))return out;const m=symOf(Object.assign({},pv));if(!m)return out;
  const ok=fitsWhy(m,m.i,m.j,m.r).ok,[fw,fd]=fp(m),y=lvY(curLv);out.push(boxPart(m.i-L/2,y+0.004,m.j-W/2,m.i+fw-L/2,y+0.03,m.j+fd-W/2,ok?'#70e070':'#f0a040',{em:1}));return out;};}
// 左右対称のボタン。足回りと腕は、それぞれの「⚙ 調整」に専用の切り替えがある
const symTab=()=>{const g=grpOf('ext',palTab.ext);return editMode==='ext'&&!!g&&!/車台|足回り|前後|型/.test(g[0])&&!['窓','外壁の材質'].includes(palTab.ext);};
{const _bp=buildPalette;buildPalette=function(){_bp();if(SNP.mir!==BKS.mir){SNP.mir=BKS.mir;snpSave();}if(!symTab())return;const op=document.getElementById('opts');if(!op)return;
  const b=document.createElement('button');b.className='it snp'+(BKS.mir?' on':'');b.dataset.snp='mir';b.innerHTML=`左右対称<small>${BKS.mir?'オン（両側に）':'オフ（片側だけ）'}</small>`;
  b.onclick=e=>{e.stopPropagation();BKS.mir=!BKS.mir;toast(BKS.mir?'左右対称：オン。反対側にも一緒に置きます':'左右対称：オフ。押した側だけに置きます');buildPalette();};
  const f=op.querySelector('[data-snp]');if(f)op.insertBefore(b,f);else op.appendChild(b);};}
buildPalette();

/* ==== 選んだ物をボタンで撤去する（作者の指示 2026-12-19「ボタンで撤去することができるように。左右どちらもか片方だけか選べるように」）
   「見る」で選んだ物の小窓のいちばん上に「撤去」。反対側に同じ物があるときは「この1つだけ」「左右とも」、無いときは「撤去する」だけ。
   rmInfo()＝今選んでいる物の {n:名前, one():この1つを消す, both():左右とも消す（相手が無ければ null）}。新しい種類の物を選べるようにしたら、ここにも足す。
   片側だけの撤去：一つの設定で左右に付く物（車体の横の箱・縁の灯り・側面の配管）は、CFG.endT の off で片側だけ描かない */
// 外壁の区切りに入っている物を1つ消す
function rmSeg(k,key,c){let n=0;
  if(c.kind==='wa'){const v=Object.assign({},SKIN[k].get(key)||{}),wa=(v.wa||[[],[],[]]).map(b=>(b||[]).slice());for(const b of(c.full?[0,1,2]:[c.b])){const q=wa[b].lastIndexOf(c.id);if(q>=0){wa[b].splice(q,1);n++;}}
    if(wa.every(b=>!b.length))delete v.wa;else v.wa=wa;if(Object.keys(v).length)SKIN[k].set(key,v);else SKIN[k].delete(key);}
  else if(c.kind==='att'){const v=Object.assign({},ATT[k].get(key)||{});if(v[c.bd]){delete v[c.bd];n++;}if(Object.keys(v).length)ATT[k].set(key,v);else ATT[k].delete(key);}
  else if(ARM[k].delete(key))n++;
  if(CFG.wpc&&CFG.wpc[k+'|'+key]&&!apHas(k,key))delete CFG.wpc[k+'|'+key];return n;}
function rmSegHas(k,key,c){const v=c.kind==='wa'?SKIN[k]&&SKIN[k].get(key):c.kind==='att'?ATT[k]&&ATT[k].get(key):ARM[k]&&ARM[k].get(key);if(!v)return false;
  return c.kind==='wa'?!!(v.wa&&v.wa[c.b]&&v.wa[c.b].includes(c.id)):c.kind==='att'?!!(v[c.bd]&&v[c.bd].t===c.v.t):v.st===c.v.st;}
function rmInfo(){
  const cut=(get,set,q,m)=>({one:()=>set(get().filter((o,n)=>n!==q)),both:m==null||m<0?null:()=>set(get().filter((o,n)=>n!==q&&n!==m))});
  if(SELE){const K=SELE.K,M=fpMate(K),n=fpName(K).replace(/（[右左]）$/,''),c=K[0];
    if(c==='h'||c==='e'){const f=c==='h'?'horo':'engines';return Object.assign({n},cut(()=>CFG[f],v=>{CFG[f]=v;},+K.slice(1),M?+M.slice(1):null));}
    if(c==='c'){const f=k=>()=>{for(const q of k){const o=fpHold(q);if(!o)continue;delete o.v;delete o.d;delete o.r;delete o.hn;delete o.fx;carryFree(o.id);}rebuildOcc();};return{n,one:f([K]),both:M?f([K,M]):null};}
    if(c==='r'){const f=k=>()=>{for(const q of k){const [l,i,j]=q.slice(1).split(',');const m=RHT[+l],q0=m.get(i+','+j+',5');if(!q0)continue;for(const [key,v] of [...m])if(key.split(',')[2]==='5'&&v.g===q0.g)m.delete(key);}};return{n,one:f([K]),both:M?f([K,M]):null};}
    if(/^[XMPLA]$/.test(c)){const all=()=>{if(c==='M')CFG.marker=false;else{CFG.acc=Object.assign({},CFG.acc);CFG.acc[{X:'boxes',P:'pipes',L:'lights',A:'ant'}[c]]=false;}for(const q of[c+'+',c+'-'])if(CFG.endT)delete CFG.endT[q];};
      const gone=!M||(fpT(M)||{}).off;return{n,one:()=>{if(gone)all();else fpSet(K,{off:1});},both:gone?null:all};}
    return{n,both:null,one:()=>{if(c==='B')delete CFG.bon;else if(c==='S')delete CFG.hsh;else if(c==='G')CFG.glacis=false;else if(c==='R'){CFG.acc=Object.assign({},CFG.acc);CFG.acc.grille=false;}if(c==='N')fpSet('N',{off:1});else if(CFG.endT)delete CFG.endT[K];}};}
  if(selgOn()){const kd=SELG.kind;
    if(kd==='track'){const T=selgT(),m=trkMate(T),x=cut(()=>CFG.tracks,v=>{CFG.tracks=v;},SELG.k,m?CFG.tracks.indexOf(m):null);return Object.assign({n:'履帯'},x);}
    const S=kd==='arm'?armSelP():selgP();if(!S)return null;const p=S.P[S.k],m=S.P.findIndex((q,n)=>n!==S.k&&q.i===p.i&&q.j===W-1-p.j);
    return Object.assign({n:{tire:'タイヤ',leg:'脚',arm:'腕'}[kd]},cut(()=>S.P,P=>selgSave(kd,P),S.k,m));}
  if(selwS())return Object.assign({n:ITEMS[EDGET[selwS().e].w].name},cut(()=>CFG.bs,v=>{CFG.bs=v;},SELW.q,bsMate(SELW.q)));
  if(selsOn()){const s=selsS();if(s)return Object.assign({n:(EDGET[s.e]||{}).name||'部品'},cut(()=>CFG.bs,v=>{CFG.bs=v;},SELS.q,bsMate(SELS.q)));
    const w=SELS.wall;if(!w.c||!rmSegHas(w.k,w.key,w.c))return null;const mk=mirKey(w.key),m=mk!==w.key&&rmSegHas(w.k,mk,w.c);
    return{n:w.name,one:()=>rmSeg(w.k,w.key,w.c),both:m?()=>{rmSeg(w.k,w.key,w.c);rmSeg(w.k,mk,w.c);}:null};}
  const B=selbB();if(B)return Object.assign({n:'ブロック'},cut(()=>CFG.bk,v=>{CFG.bk=v;},SELB.k,CFG.bk.findIndex((o,n)=>n!==SELB.k&&bkSame(o,bkMirror(B)))));
  const its=items.filter(o=>selSet.has(o.id));if(!its.length)return null;const ms=new Set();for(const o of its){const m=itMate(o);if(m&&!selSet.has(m.id))ms.add(m.id);}
  return{n:its.length===1?ITEMS[its[0].t].name:its.length+'個',one:()=>{items=items.filter(o=>!selSet.has(o.id));},both:ms.size?()=>{items=items.filter(o=>!selSet.has(o.id)&&!ms.has(o.id));}:null};}
function rmClear(){SELE=null;SELW=null;SELS=null;SELB=null;SELG=null;selSet.clear();selRect=null;}
function rmDo(both){const R=rmInfo();if(!R)return false;if(!editable()){toast('改造は都市の中でだけできます');return true;}
  const f=both&&R.both||R.one;pushHist();f();rmClear();changed(true);showSel();buildPalette();toast(`「${R.n}」を${both&&R.both?'左右とも':R.both?'1つだけ':''}撤去しました（「↶ 戻す」で元に戻せます）`);return true;}
afterLoad(()=>{
  {const _h=selWinHtml;selWinHtml=function(){const h=_h();const R=rmInfo();if(!R)return h;const B=(id,n,sm)=>`<button class="it rmb" data-rm="${id}" style="border-color:#c46a50"><div style="font-size:15px;line-height:18px;margin-bottom:1px">🗑</div>${n}<small>${sm}</small></button>`;
    return '<div class="ahd" style="color:#f0937a">撤去</div>'+(R.both?B('one','この1つだけ','反対側は残す')+B('both','左右とも','反対側も一緒に'):B('one','撤去する','この1つ'))
      +h.replace(/<button class="it[^"]*" data-(?:sx="(?:gdel|bdel)"|wx="del")>.*?<\/button>/g,'');};}
  {const _b=selWinBind;selWinBind=function(ab){_b(ab);ab.querySelectorAll('[data-rm]').forEach(b=>b.onclick=e=>{e.stopPropagation();rmDo(b.dataset.rm==='both');});};}
  // 小窓へ移した帯の「撤去」は、上の2つのボタンにまとめたので出さない
  {const _r=selWinRender;selWinRender=function(){_r();const a=document.getElementById('adjSel'),d=a&&a.querySelector('#sDel');if(d)d.remove();};}
  // ドラッグで動かし終えた面の部品・武装は、そのまま選んで小窓を出す（すぐ撤去や細かい調整ができるように）
  {const _e=sgrabEnd;sgrabEnd=function(){const g=sgrab,r=_e();if(r&&g&&g.kind==='bs'&&CFG.bs[g.q]){const w=isWpnS(CFG.bs[g.q]);rmClear();if(w)SELW={q:g.q};else SELS={q:g.q};showSel();}return r;};}
});

/* ==== 画像からパーツ その4（作者の歩く戦車の絵5枚 IMG_1349〜1353。2026-12-19） ====
   1〜4 砲塔4種類（仕組みは「その2」の砲塔と同じ） */
const T10N={w_txflat:['平たい多面の砲塔','txflat',{r:550,d:20,p:75,f:2,v:820,s:0.006,k:'ac'},6],w_txhead:['一つ目の箱頭','txhead',{r:800,d:15,p:85,f:1.5,v:0,s:0.002,k:'laser'},4],
  w_txrust:['赤茶の小銃塔','txrust',{r:500,d:17,p:60,f:1.8,v:800,s:0.006,k:'ac'},3.5],w_txpost:['黄色い小銃座','txpost',{r:520,d:16,p:62,f:1.7,v:850,s:0.005,k:'ac'},2.5]};
for(const [k,[n,fn,st,wt]] of Object.entries(T10N)){T8N[k]=T10N[k];ITEMS[k]={tab:'武装',name:n,cat:'屋外',w:2,d:2,col:'#b89a5a',wt,pw:1,cf:0,wsz:1,t8:1,turn:{fn,anim:'turret'}};WSTAT[k]=st;ELEVOK.add(fn);EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'cannon'],{name:n,w:k});if(JOBS.gunner&&!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);}
// 太い機関銃：c1＝本体の色、c2＝濃い色。s＝大きさ、l＝長さ
function txGun(G,x,y,z,s,l,c1,c2,n){const {DK,GY}=W4;G.hu([[x-0.34*s,0.07*s,y-0.06*s,y+0.07*s],[x-0.3*s,0.1*s,y-0.1*s,y+0.1*s],[x+0.12*s,0.1*s,y-0.1*s,y+0.1*s],[x+0.16*s,0.07*s,y-0.06*s,y+0.07*s]],0.03*s,0.03*s,c1,z);
  for(const q of[-0.2,-0.08,0.04])G.hu([[x+(q-0.018)*s,0.112*s,y-0.11*s,y+0.115*s],[x+(q+0.018)*s,0.112*s,y-0.11*s,y+0.115*s]],0.03*s,0.03*s,c2,z);
  for(const e of[-1,1]){G.hu([[x-0.16*s,0.03*s,y-0.06*s,y+0.03*s],[x+0.02*s,0.03*s,y-0.06*s,y+0.03*s]],0.01,0.01,c2,z+e*0.12*s);G.cy([x+0.07*s,y,z+e*0.1*s],[x+0.07*s,y,z+e*0.135*s],0.03*s,GY,10);}
  const m=n||1;for(let i=0;i<m;i++){const u=z+(m>1?(i/(m-1)-0.5)*0.1*s:0),a=m>1?0.8:1;G.la([[x+0.14*s,0.065*s*a],[x+0.36*s,0.06*s*a],[x+0.4*s,0.045*s*a]],y,u,c1,14);for(let q=0;q<5;q++)G.la([[x+(0.18+q*0.045)*s,0.072*s*a],[x+(0.196+q*0.045)*s,0.072*s*a]],y,u,c2,12);
    G.la([[x+0.38*s,0.034*s*a],[x+l*s,0.028*s*a]],y,u,c1,10);G.la([[x+(l-0.14)*s,0.044*s*a],[x+(l-0.1)*s,0.05*s*a],[x+(l+0.02)*s,0.05*s*a],[x+(l+0.05)*s,0.042*s*a]],y,u,c2,14);G.la([[x+(l+0.05)*s,0.026*s*a],[x+(l+0.054)*s,0.026*s*a]],y,u,W4.BK,10);}
  G.tb([[x-0.3*s,y+0.05*s,z-0.06*s],[x-0.42*s,y+0.04*s,z-0.06*s],[x-0.42*s,y-0.1*s,z-0.06*s]],0.018*s,0.03,DK,6);}
// 枠の付いた角い灯り：太い縁・ひさし・奥の青いレンズ（F＝前向きの面の道具）
function txWin(F,u,v,w,h,d,rim,gl){const t=Math.min(w,h)*0.16;F.frame(u-w/2,u+w/2,v-h/2,v+h/2,t*1.5,t,-0.02,d,rim);F.pan(u-w/2+t*0.7,u+w/2-t*0.7,v-h/2+t*0.7,v+h/2-t*0.7,t,-0.02,0.004,W4.BK);const r=Math.min(w,h)*0.29;F.ring(F.ci(u,v,r*1.16,18),F.ci(u,v,r*0.88,18),0,d*0.6,'#4c5460');F.poly(F.ci(u,v,r*0.92,18),0.002,d*0.35,gl,{em:1,glow:0.32},0.9);F.poly(F.ci(u-r*0.3,v+r*0.3,r*0.24,8),d*0.35,d*0.35+0.004,'#e4f0ff',{em:1,glow:0.5});for(const a of[-1,1])for(const b of[-1,1])F.bolt(u+a*(w/2-t*0.55),v+b*(h/2-t*0.55),d,t*0.28);}
// 1 平たい多面の砲塔（絵 1349）：横に広く低い胴、青い二丁の機関銃、白い帯の太い筒、横の緑のレンズの箱
TURNFN.txflat=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.1,0.98),{BK,DK,GY,RD}=W4,bl='#6076b4',b2='#3e4e86';
  R.cy([0,0.11,0],[0,0.26,0],0.6,DK,26);t8Foot(R,0.62,0.12,0.26,C);
  const Q=[[1.06,[[0.62,0.36],[0.7,0.42],[0.66,0.6],[0.56,0.68]]],[0.86,[[0.76,0.24],[0.92,0.4],[0.82,0.66],[0.62,0.78]]],[0.2,[[0.86,0.2],[1.08,0.38],[0.92,0.72],[0.66,0.86]]],[-0.5,[[0.84,0.2],[1.08,0.38],[0.92,0.72],[0.64,0.86]]],[-0.96,[[0.66,0.26],[0.86,0.4],[0.74,0.64],[0.54,0.76]]]];
  R.fa(Q,C.c);t8Skin(R,Q,[0.56,0.12,-0.3,-0.7],[[0.8,-0.85,1,0.1,12],[0.8,-0.85,1,0.9,12],[0.8,-0.8,2,0.85,9]]);t8Gr2(R,Q,1,0.8,-0.85,11,5,C);t8Gr2(R,Q,2,0.75,-0.8,7,17,C);t8Gr2(R,Q,0,0.7,-0.8,6,23,C);
  // 上の面の板の継ぎ目と小さなふた
  {const K=t9Deck(R,Q,0.2,-0.5);for(const z of[-0.42,-0.16,0.16,0.42])R.seam([[0.84,0.785,z*0.95],[0.2,0.864,z],[-0.5,0.864,z],[-0.94,0.766,z*0.85]]);}
  {const K=R.tp(0.86);for(const [u,v,w,h] of[[0.02,-0.3,0.2,0.16],[-0.36,0.02,0.22,0.2],[0.02,0.3,0.16,0.16],[-0.4,-0.42,0.16,0.14]])R.lid(K,u,v,w,h,C.hi,1);}
  // 前の面：灯りの集まり・赤い枠のレンズ・垂れた箱カメラ・口の並んだ小箱
  {const F=R.fr(1.04);F.frame(-0.18,0.08,0.4,0.62,0.04,0.03,-0.04,0.05,C.hi);F.pan(-0.16,0.06,0.42,0.6,0.03,-0.04,0.02,DK);for(const u of[-0.11,0.01]){F.ring(F.ci(u,0.51,0.05,14),F.ci(u,0.51,0.036,14),0.01,0.07,GY);F.poly(F.ci(u,0.51,0.037,14),0.01,0.04,'#c03828',{em:1,glow:0.25});}
   F.pan(0.2,0.44,0.4,0.6,0.03,-0.04,0.05,'#b8402c');F.frame(0.19,0.45,0.39,0.61,0.04,0.025,0.02,0.075,'#cc5a3c');F.ring(F.ci(0.28,0.5,0.065,16),F.ci(0.28,0.5,0.045,16),0.05,0.12,'#d8dad6');F.poly(F.ci(0.28,0.5,0.046,16),0.05,0.09,'#2a3440');F.poly(F.ci(0.39,0.54,0.026,12),0.05,0.1,GY);F.poly(F.ci(0.39,0.46,0.026,12),0.05,0.1,GY);
   for(let q=0;q<4;q++){const u=-0.56+q*0.095;F.pan(u-0.04,u+0.04,0.42,0.6,0.02,-0.04,0.07,q%2?C.lo:C.hi);F.poly(F.ci(u,0.55,0.026,12),0.07,0.1,GY);F.poly(F.ci(u,0.55,0.016,10),0.1,0.103,q===1?'#d04030':BK);F.poly(F.ci(u,0.46,0.018,10),0.07,0.09,DK);}F.bolts(-0.5,0.65,0.5,0.65,-0.02,10,0.014);}
  for(const s of[-1,1]){const a=t8At(Q,0.86,1),b=t8At(Q,1.06,1),c=t8At(Q,0.86,2),K=R.fc([0.86,a[1],s*a[0]],[0.2,b[1]-a[1],s*(b[0]-a[0])],[0,c[1]-a[1],s*(c[0]-a[0])],[1,0.2,s]);K.pan(0.03,0.2,0.05,0.2,0.03,-0.01,0.03,C.hi,null,0.94);K.bolts(0.055,0.075,0.175,0.075,0.03,2,0.012);K.bolts(0.055,0.175,0.175,0.175,0.03,2,0.012);}
  {const a=t8At(Q,0.86,2),b=t8At(Q,0.86,3),K=R.fc([0.86,a[1],0],[0,0,1],[-0.0,b[1]-a[1],0],[1,0.5,0]),T=R.fc([1.06,0.68,0],[0,0,1],[-0.2,0.1,0],[0.5,1,0]);t9Bits(R,T,-0.52,0.52,0.03,0.19,9,31,C,0.8);T.bolts(-0.5,0.02,0.5,0.02,0,12,0.013);const U=R.fc([0.86,0.78,0],[0,0,1],[-0.66,0.08,0],[0.1,1,0]);t9Bits(R,U,-0.5,0.5,0.06,0.5,9,77,C,0.9);}
  R.cam(1.1,0.2,0.1,0.18,0.16,0.18,C.c,'#4a7ad0');R.tb([[1.0,0.36,0.04],[1.06,0.3,0.04],[1.0,0.25,0.04]],0.02,0.03,DK);R.hoop([1.06,0.4,-0.14],[1.06,0.4,-0.36],0.1,[1,-0.5,0],0.02);
  // 前の角に突き出した灯りの箱
  for(const s of[-1,1]){t9Bx(R,0.98,0.6,0.12,0.34,0.6,s*0.82,C.hi,C.lo,2,0.04);const F=R.fr(0.985);F.ring(F.ci(s*0.82,0.48,0.08,16),F.ci(s*0.82,0.48,0.058,16),0,0.05,GY);F.poly(F.ci(s*0.82,0.48,0.06,16),0,0.02,s<0?'#c84030':'#d8e4f0',{em:1,glow:0.25});R.tb([[0.96,0.38,s*0.92],[1.04,0.36,s*0.98],[0.9,0.3,s*1.04],[0.62,0.32,s*1.06]],0.024,0.05,C.hi);}
  // 横の二重の装甲板と、緑のレンズの大きな箱（右だけ）
  for(const s of[-1,1]){const K=t8Face(R,Q,s,-0.1,-0.7,1);K.pan(0.0,0.4,0.02,0.32,0.05,-0.01,0.05,C.hi,null,0.95);K.bolts(0.06,0.06,0.34,0.06,0.05,4,0.014);K.bolts(0.06,0.28,0.34,0.28,0.05,4,0.014);K.poly(K.ci(0.2,0.17,0.05,14),0.05,0.075,C.lo);}
  {const z=1.16;t9Bx(R,0.42,-0.34,0.2,0.28,0.66,z,C.c,C.lo,2,0.05);const F=R.fr(0.425);F.frame(z-0.16,z+0.16,0.32,0.62,0.05,0.04,-0.01,0.06,C.hi);F.pan(z-0.14,z+0.14,0.34,0.6,0.04,-0.01,0.006,BK);F.ring(F.ci(z,0.47,0.1,20),F.ci(z,0.47,0.076,20),0,0.06,GY);F.poly(F.ci(z,0.47,0.078,18),0,0.035,'#3aa888',{em:1,glow:0.35});F.poly(F.ci(z-0.03,0.5,0.02,8),0.035,0.04,'#d8fff0',{em:1,glow:0.5});
   R.cy([0.06,0.47,z+0.18],[0.06,0.47,z+0.28],0.13,C.hi,18);R.cy([0.06,0.47,z+0.28],[0.06,0.47,z+0.31],0.07,GY,14);R.tb([[0.4,0.3,z+0.1],[0.5,0.24,z+0.1],[0.2,0.2,z+0.14],[-0.3,0.26,z+0.1]],0.026,0.06,C.hi);R.tb([[-0.3,0.6,z],[-0.5,0.62,z-0.06],[-0.6,0.5,z-0.14]],0.03,0.06,DK);R.lid(R.sd(1,z+0.2),-0.2,0.47,0.14,0.2,C.hi,1);}
  // 青い二丁の機関銃：首の台と丸い盾
  for(const [x,z] of[[0.28,-0.42],[0.12,0.16]]){R.cy([x-0.16,0.84,z],[x-0.16,0.92,z],0.14,C.lo,18);R.cy([x-0.16,0.9,z],[x-0.16,1.02,z],0.07,DK,12);R.hu([[x-0.24,0.06,0.94,1.12],[x-0.08,0.06,0.94,1.12]],0.03,0.02,C.c,z);txGun(E,x+0.06,1.16,z,0.95,0.95,bl,b2);
    E.cy([x-0.3,1.17,z-0.02],[x-0.24,1.17,z-0.02],0.17,C.hi,20);E.cy([x-0.24,1.17,z-0.02],[x-0.225,1.17,z-0.02],0.13,C.c,18);E.cy([x-0.34,1.17,z-0.02],[x-0.3,1.17,z-0.02],0.07,GY,12);for(let q=0;q<6;q++){const t=q/6*6.283;E.cy([x-0.24,1.17+Math.cos(t)*0.145,z-0.02+Math.sin(t)*0.145],[x-0.215,1.17+Math.cos(t)*0.145,z-0.02+Math.sin(t)*0.145],0.015,C.lo,6);}}
  // 太い筒（白い帯）と小さな窓の箱、アンテナ
  R.cy([-0.36,0.85,0.3],[-0.36,0.92,0.3],0.15,C.lo,18);for(let q=0;q<6;q++){const t=q/6*6.283;R.cy([-0.36+Math.cos(t)*0.12,0.92,0.3+Math.sin(t)*0.12],[-0.36+Math.cos(t)*0.12,0.95,0.3+Math.sin(t)*0.12],0.02,GY,6);}R.cy([-0.36,0.9,0.3],[-0.36,1.06,0.3],0.105,C.c,18);R.cy([-0.36,1.06,0.3],[-0.36,1.1,0.3],0.12,C.lo,18);R.cy([-0.36,1.1,0.3],[-0.36,1.4,0.3],0.092,C.hi,18);R.cy([-0.36,1.4,0.3],[-0.36,1.5,0.3],0.096,'#e8e6dc',18);R.cy([-0.36,1.5,0.3],[-0.36,1.58,0.3],0.092,C.hi,18);R.cy([-0.36,1.58,0.3],[-0.36,1.61,0.3],0.07,C.c,16);
  R.cam(-0.2,0.86,0.62,0.18,0.2,0.16,C.hi,'#4a78d8');R.ant(-0.62,0.84,-0.2,1.1,0.06);R.ant(-0.6,0.82,0.52,1.0,0.1);
  // 後ろの荷かごと管
  for(const y of[0.4,0.62])R.tb([[-0.92,y,-0.6],[-1.18,y,-0.56],[-1.18,y,0.56],[-0.92,y,0.6]],0.022,0.06,C.hi);for(const z of[-0.5,-0.17,0.17,0.5])R.tb([[-1.18,0.4,z],[-1.18,0.62,z]],0.018,0,C.lo);t9Bx(R,-0.94,-1.14,0.2,0.4,0.64,-0.28,'#8a7c58','#6c6044',2,0.05);R.cy([-1.04,0.48,0.02],[-1.04,0.48,0.5],0.09,'#9a8a62',14);};
// 2 一つ目の箱頭（絵 1352）：あごの大きな箱、片側に寄った大きなレンズ、後ろの青灰の輪と短い筒
TURNFN.txhead=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,-0.1,0.6),{BK,DK,GY}=W4,g='#70808e',lb='#b8c4cc';
  R.cy([0,0.11,0],[0,0.2,0],0.5,C.lo,24);R.cy([0,0.2,0],[0,0.34,0],0.36,DK,20);for(let q=0;q<8;q++){const t=q/8*6.283;R.cy([Math.cos(t)*0.38,0.18,Math.sin(t)*0.38],[Math.cos(t)*0.34,0.34,Math.sin(t)*0.34],0.03,q%2?GY:g,8);}t8Foot(R,0.52,0.1,0.24,C);
  // あごの箱
  const Q=[[0.98,[[0.34,0.46],[0.42,0.54],[0.44,0.78],[0.4,0.84]]],[0.84,[[0.4,0.34],[0.54,0.48],[0.56,0.82],[0.5,0.88]]],[0.1,[[0.42,0.28],[0.6,0.44],[0.6,0.84],[0.52,0.9]]],[-0.62,[[0.36,0.36],[0.5,0.48],[0.5,0.84],[0.44,0.88]]]];
  E.fa(Q,C.c);t8Skin(E,Q,[0.62,0.16,-0.3],[[0.8,-0.55,1,0.08,10],[0.8,-0.55,1,0.92,10]]);t8Gr2(E,Q,1,0.8,-0.5,7,5,C);t8Gr2(E,Q,0,0.7,-0.5,5,9,C);
  {const F=E.fr(0.98);F.pan(-0.36,0.36,0.56,0.76,0.05,-0.02,0.012,C.hi,null,0.97);F.bolts(-0.3,0.6,0.3,0.6,0.012,5,0.016);F.bolts(-0.3,0.73,0.3,0.73,0.012,5,0.016);F.pan(-0.05,0.07,0.625,0.7,0.02,0.01,0.03,'#e8e6dc');
   const L=E.fc([0.84,0.34,0],[0,0,1],[0.14,0.12,0],[1,-1,0]);t9Bits(E,L,-0.36,0.36,0.02,0.16,6,41,C,0.8);for(const s of[-1,1]){const a=t8At(Q,0.84,1),b=t8At(Q,0.98,1),c=t8At(Q,0.84,2),K=E.fc([0.84,a[1],s*a[0]],[0.14,b[1]-a[1],s*(b[0]-a[0])],[0,c[1]-a[1],s*(c[0]-a[0])],[1,0,s]);K.pan(0.02,0.16,0.04,0.3,0.03,-0.01,0.025,C.lo,null,0.94);K.bolts(0.05,0.07,0.05,0.27,0.025,3,0.013);}const J=E.sd(1,0.5);}
  // 三角と縦の切れ込み（横）
  for(const s of[-1,1]){const K=t8Face(E,Q,s,0.3,-0.3,1);K.poly([[0,0.3],[0.12,0.3],[0.06,0.17]],-0.004,0.008,BK);K.pan(-0.16,-0.11,0.14,0.3,0.02,-0.004,0.008,BK);K.frame(-0.18,-0.09,0.12,0.32,0.03,0.02,-0.004,0.02,C.hi);}
  // 上：片側に大きなレンズの箱、隣に段のふた
  E.cam(1.06,0.74,-0.24,0.42,0.42,0.7,C.c,'#3a68d8');{const F=E.fr(1.09);F.frame(-0.47,-0.01,0.72,1.18,0.11,0.06,-0.04,0.05,C.hi);F.ring(F.ci(-0.24,0.96,0.15,22),F.ci(-0.24,0.96,0.115,22),-0.03,0.07,g);F.poly(F.ci(-0.24,0.96,0.12,22),-0.02,0.03,'#2858d8',{em:1,glow:0.4});F.poly(F.ci(-0.29,1.0,0.034,10),0.03,0.034,'#eef6ff',{em:1,glow:0.7});for(let q=0;q<5;q++)F.box(-0.36+q*0.05,-0.33+q*0.05,0.78,0.83,-0.03,0.02,GY);}
  const T=[[0.82,[[0.2,0.84],[0.24,0.86],[0.2,1.04],[0.14,1.08]]],[0.5,[[0.26,0.84],[0.28,0.86],[0.25,1.12],[0.17,1.18]]],[0.0,[[0.26,0.84],[0.28,0.86],[0.25,1.12],[0.17,1.18]]],[-0.24,[[0.22,0.84],[0.24,0.86],[0.2,1.04],[0.14,1.1]]]];E.fa(T,C.hi,0.22);{const F=E.fr(0.83);F.pan(0.1,0.34,0.89,1.0,0.03,-0.01,0.03,C.lo);F.bolts(0.14,0.945,0.3,0.945,0.03,3,0.016);}
  E.hu([[0.34,0.2,1.1,1.24],[-0.3,0.2,1.1,1.22]],0.06,0.03,C.c,-0.2);for(const x of[0.2,0.0,-0.2])E.cy([x,1.2,-0.2],[x,1.255,-0.2],0.07,x?C.lo:GY,14);for(const [x,z] of[[0.42,0.22],[0.1,0.2]])E.cy([x,1.16,z],[x,1.22,z],0.06,C.lo,14);
  // 後ろ：明るい青灰の輪・丸い胴・短い筒
  E.la([[-0.5,0.4],[-0.46,0.44],[-0.3,0.44],[-0.26,0.4]],0.74,0,lb,24);E.la([[-0.94,0.28],[-0.86,0.36],[-0.5,0.38]],0.72,0,C.c,24);for(const x of[-0.6,-0.76])E.la([[x-0.014,0.385-(x<-0.7?0.012:0)],[x+0.014,0.385]],0.72,0,C.lo,24);E.la([[-1.0,0.2],[-0.92,0.22]],0.72,0,g,18);
  for(const s of[-1,1]){E.la([[-1.16,0.07],[-1.1,0.1],[-0.8,0.1]],0.64,s*0.34,C.lo,14);E.la([[-1.2,0.085],[-1.15,0.085]],0.64,s*0.34,g,14);E.la([[-1.206,0.05],[-1.2,0.05]],0.64,s*0.34,BK,10);E.cy([-0.36,0.66,s*0.42],[-0.36,0.66,s*0.56],0.12,C.lo,16);E.cy([-0.36,0.66,s*0.56],[-0.36,0.66,s*0.6],0.06,GY,10);E.tb([[-0.44,0.82,s*0.4],[-0.66,0.94,s*0.34],[-0.86,0.84,s*0.26]],0.026,0.06,DK);E.hoop([0.5,0.86,s*0.54],[0.26,0.86,s*0.57],0.07,[0,0.4,s],0.018);}
  // 上の短い三本の棒
  for(const [x,z,h] of[[-0.16,0.16,0.2],[-0.04,0.24,0.3],[-0.16,0.32,0.24]]){E.cy([x,1.1,z],[x,1.18,z],0.04,C.lo,10);E.cy([x,1.18,z],[x,1.18+h,z],0.018,'#d8dad6',8);E.cy([x,1.18+h,z],[x,1.21+h,z],0.026,GY,8);}R.ant(-0.4,0.9,-0.36,1.3,0.05);};
// 3 赤茶の小銃塔（絵 1351）：丸い赤茶の胴に青灰の銃、クリーム色の曲がった管と後ろの筒
TURNFN.txrust=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.2,0.84),{BK,DK,GY}=W4,rs='#bd805a',r2='#945c40',rh='#d89c74',g='#8a98b0',g2='#5c6880',cr='#d8d09c',C2={c:rs,hi:rh,lo:r2,dk:'#6c3a28'};
  R.cy([0,0.11,0],[0,0.2,0],0.6,C.lo,24);R.cy([0,0.2,0],[0,0.36,0],0.4,r2,22);for(let q=0;q<10;q++){const t=q/10*6.283;R.cy([Math.cos(t)*0.5,0.2,Math.sin(t)*0.5],[Math.cos(t)*0.5,0.235,Math.sin(t)*0.5],0.035,q%2?rh:GY,8);}
  // 骨組みの三角と蛇のような管
  for(const s of[-1,1]){R.tb([[0.5,0.22,s*0.3],[0.3,0.46,s*0.3],[0.0,0.24,s*0.34],[-0.3,0.46,s*0.34],[-0.5,0.22,s*0.3]],0.026,0,g);R.tb([[0.4,0.5,s*0.24],[0.66,0.34,s*0.36],[0.2,0.34,s*0.56],[-0.3,0.3,s*0.56],[-0.6,0.36,s*0.46],[-0.4,0.5,s*0.2]],0.045,0.16,rs);for(const x of[0.36,0.04,-0.26])R.cy([x-0.03,0.32,s*0.53],[x+0.03,0.32,s*0.53],0.062,r2,12);}
  const Q=[[0.66,[[0.2,0.56],[0.3,0.64],[0.28,0.86],[0.18,0.94]]],[0.48,[[0.3,0.42],[0.42,0.56],[0.4,0.94],[0.26,1.04]]],[0.0,[[0.34,0.36],[0.48,0.5],[0.45,0.96],[0.3,1.08]]],[-0.4,[[0.28,0.42],[0.38,0.54],[0.36,0.88],[0.24,0.98]]]];
  R.fa(Q,rs);t8Skin(R,Q,[0.3,-0.12],[[0.45,-0.35,1,0.1,6],[0.45,-0.35,1,0.92,6]]);t8Gr2(R,Q,1,0.46,-0.36,5,21,C2);t8Gr2(R,Q,2,0.4,-0.3,4,12,C2);
  // 前の面の小箱と、横の青いレンズ
  {const F=R.fr(0.66);F.pan(-0.2,0.2,0.62,0.86,0.05,-0.02,0.05,rh,null,0.94);F.pan(-0.15,-0.01,0.68,0.8,0.02,0.05,0.07,BK);F.frame(-0.17,0.01,0.66,0.82,0.03,0.02,0.04,0.085,cr);F.poly(F.ci(0.1,0.74,0.05,14),0.05,0.1,GY);F.poly(F.ci(0.1,0.74,0.034,12),0.1,0.105,'#3a68d0',{em:1,glow:0.35});F.bolts(-0.16,0.59,0.16,0.59,0,4,0.016);}
  for(const s of[-1,1]){const K=t8Face(R,Q,s,0.62,0.5,1);t9Bits(R,K,0,0.14,0.04,0.24,3,s+9,C2,0.8);const J=t8Face(R,Q,s,-0.02,-0.36,1);J.pan(0.05,0.3,0.06,0.36,0.05,-0.01,0.035,rh,null,0.94);J.bolts(0.09,0.1,0.26,0.1,0.035,3,0.013);J.bolts(0.09,0.32,0.26,0.32,0.035,3,0.013);}
  {const K=R.fc([0.48,1.0,0],[0,0,1],[-0.48,0.06,0],[0.2,1,0]);t9Bits(R,K,-0.2,0.2,0.04,0.4,6,14,C2,0.8);}
  for(const s of[-1,1]){const K=R.sd(s,0.45);K.ring(K.ci(0.12,0.72,0.14,22),K.ci(0.12,0.72,0.1,22),-0.04,0.09,r2);K.ring(K.ci(0.12,0.72,0.105,22),K.ci(0.12,0.72,0.08,22),0,0.07,g);K.poly(K.ci(0.12,0.72,0.085,20),0,0.04,'#3468d8',{em:1,glow:0.38});K.poly(K.ci(0.15,0.75,0.022,8),0.04,0.045,'#eaf4ff',{em:1,glow:0.6});for(let q=0;q<8;q++){const t=q/8*6.283;K.bolt(0.12+Math.cos(t)*0.12,0.72+Math.sin(t)*0.12,0.09,0.014);}
    R.cy([-0.22,0.74,s*0.36],[-0.22,0.74,s*0.54],0.1,r2,16);R.cy([-0.22,0.74,s*0.54],[-0.22,0.74,s*0.58],0.055,GY,10);}
  // 上の銃：青灰、受けの箱と輪
  E.hu([[0.1,0.12,0.98,1.12],[-0.26,0.12,0.98,1.12]],0.03,0.02,r2,-0.06);E.cy([0.0,1.12,-0.22],[0.0,1.12,0.1],0.075,g2,14);E.cy([-0.1,1.22,-0.2],[-0.1,1.22,0.08],0.05,g,12);txGun(E,0.18,1.18,-0.06,1.0,1.1,g,g2);{const F=E.fr(0.36);F.ring(F.ci(0.13,1.16,0.07,16),F.ci(0.13,1.16,0.05,16),-0.12,0.04,g2);F.poly(F.ci(0.13,1.16,0.052,14),-0.12,0.01,'#3a68d0',{em:1,glow:0.35});}E.cy([0.2,1.16,0.13],[0.26,1.16,0.13],0.065,g,14);
  // 後ろへのびる筒と、上のクリーム色の曲がった管
  R.la([[-0.98,0.12],[-0.9,0.16],[-0.34,0.16]],0.78,0.12,rs,20);for(const x of[-0.46,-0.64,-0.82])R.la([[x-0.02,0.175],[x+0.02,0.175]],0.78,0.12,r2,20);R.la([[-1.0,0.09],[-0.97,0.09]],0.78,0.12,GY,14);t9Bx(R,-0.36,-0.86,0.14,0.5,0.78,-0.2,rh,r2,3,0.05);
  R.tb([[-0.2,1.02,0.26],[-0.3,1.2,0.28],[-0.9,1.16,0.28],[-1.04,1.0,0.22],[-0.96,0.84,0.18]],0.05,0.1,cr);R.tb([[-0.3,0.98,-0.28],[-0.4,1.1,-0.28],[-0.86,1.06,-0.28],[-0.94,0.84,-0.28]],0.04,0.09,cr);for(const x of[-0.5,-0.74])R.cy([x-0.02,1.185,0.28],[x+0.02,1.185,0.28],0.064,C.lo,14);
  R.ant(-0.32,0.98,0.02,1.2,0.04);R.hoop([0.62,0.5,0.3],[0.3,0.46,0.5],0.1,[0.4,0,1],0.024);};
// 4 黄色い小銃座（絵 1353）：丸い殻の台から立つ柱に、箱の銃と丸い筒の照準
TURNFN.txpost=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.0,1.02),{BK,DK,GY,RD}=W4,wh='#d8dce0',bg='#7888a0',b2='#4c5870';
  // 低い丸い殻の台
  skin(R.out,R.M,[[0.18,0.78],[0.3,0.72],[0.4,0.56],[0.46,0.34],[0.475,0.12]].map(([y,r])=>[...Array(28)].map((_,q)=>{const t=q/28*6.28318;return[Math.cos(t)*r*1.08,y-0.06,Math.sin(t)*r];})),C.c);R.cy([0,0.1,0],[0,0.15,0],0.8,C.lo,28);
  for(let q=0;q<6;q++){const t=q/6*6.283+0.4,c=Math.cos(t),s=Math.sin(t);R.seam([[c*0.84,0.13,s*0.78],[c*0.78,0.245,s*0.72],[c*0.6,0.345,s*0.56],[c*0.36,0.405,s*0.34]]);R.cy([c*0.7,0.24,s*0.66],[c*0.74,0.3,s*0.69],0.045,q%3===1?RD:C.lo,12);R.cy([c*0.74,0.3,s*0.69],[c*0.745,0.315,s*0.695],0.025,GY,8);}
  for(const s of[-1,1])R.tb([[0.5,0.3,s*0.46],[0.4,0.46,s*0.52],[-0.3,0.46,s*0.54],[-0.46,0.28,s*0.5]],0.032,0.1,C.hi);t8Foot(R,0.82,0.08,0.16,C);
  // 首：輪・青灰の留め具・柱
  R.cy([0,0.38,0],[0,0.46,0],0.28,DK,20);R.cy([0,0.46,0],[0,0.54,0],0.22,C.hi,20);for(let q=0;q<6;q++){const t=q/6*6.283;R.hu([[Math.cos(t)*0.24-0.035,0.035,0.42,0.54],[Math.cos(t)*0.24+0.035,0.035,0.42,0.54]],0.01,0.01,q%2?bg:C.lo,Math.sin(t)*0.24);}R.cy([0,0.52,0],[0,0.76,0],0.1,bg,14);R.cy([0,0.6,0],[0,0.66,0],0.13,b2,16);R.tb([[0.08,0.52,0.1],[0.16,0.64,0.12],[0.08,0.78,0.1]],0.02,0.05,DK);R.tb([[-0.1,0.52,-0.08],[-0.18,0.66,-0.1],[-0.1,0.8,-0.08]],0.02,0.05,RD);
  // U字の受け
  R.hu([[-0.14,0.34,0.74,0.82],[0.14,0.34,0.74,0.82]],0.03,0.03,C.lo);for(const s of[-1,1]){R.hu([[-0.12,0.04,0.78,1.12],[0.12,0.04,0.78,1.12]],0.05,0.02,C.hi,s*0.31);R.cy([0,1.02,s*0.34],[0,1.02,s*0.4],0.08,bg,14);R.cy([0,1.02,s*0.4],[0,1.02,s*0.42],0.04,GY,8);}
  // 箱の銃：前の段・白い砲身
  const Q=[[0.36,[[0.12,0.88],[0.16,0.92],[0.16,1.12],[0.12,1.16]]],[0.24,[[0.2,0.82],[0.25,0.88],[0.25,1.2],[0.19,1.26]]],[-0.3,[[0.2,0.82],[0.25,0.88],[0.25,1.2],[0.19,1.26]]],[-0.44,[[0.14,0.88],[0.18,0.94],[0.18,1.14],[0.12,1.2]]]];E.fa(Q,C.c);t8Skin(E,Q,[0.08,-0.16],[[0.22,-0.28,1,0.12,5],[0.22,-0.28,1,0.88,5]]);t8Gr2(E,Q,1,0.2,-0.28,4,3,C);
  E.la([[0.34,0.1],[0.44,0.1],[0.48,0.07]],1.02,0,bg,16);E.la([[0.46,0.06],[0.78,0.052]],1.02,0,wh,14);for(const x of[0.54,0.62,0.7])E.la([[x-0.012,0.068],[x+0.012,0.068]],1.02,0,b2,14);E.la([[0.76,0.036],[1.3,0.032]],1.02,0,wh,12);E.la([[1.26,0.05],[1.3,0.058],[1.42,0.058],[1.45,0.05]],1.02,0,wh,14);E.la([[1.45,0.03],[1.455,0.03]],1.02,0,BK,10);
  for(const s of[-1,1]){const K=E.sd(s,0.25);K.pan(-0.1,0.08,0.96,1.1,0.03,0,0.03,bg);K.bolts(-0.06,1.03,0.04,1.03,0.03,2,0.016);}
  // 横の丸い筒の照準（黒い口）と、反対の弾の箱、上の赤と白の頭
  E.la([[-0.26,0.12],[-0.2,0.17],[0.16,0.17],[0.2,0.18],[0.26,0.18]],1.0,0.52,C.hi,22);{const F=E.fr(0.262);F.ring(F.ci(0.52,1.0,0.172,22),F.ci(0.52,1.0,0.13,22),-0.02,0.03,C.lo);F.poly(F.ci(0.52,1.0,0.135,22),-0.02,0.0,BK);F.poly(F.ci(0.52,1.0,0.07,18),0,0.03,b2);F.poly(F.ci(0.52,1.0,0.045,14),0.03,0.034,'#6a98c8',{em:1,glow:0.3});}for(const x of[-0.12,0.06])E.la([[x-0.014,0.18],[x+0.014,0.18]],1.0,0.52,C.lo,22);
  t9Bx(E,0.16,-0.2,0.1,0.86,1.12,-0.48,bg,b2,3,0.03);E.tb([[0.04,1.12,-0.48],[0.06,1.2,-0.4],[0.06,1.18,-0.26]],0.035,0.05,DK);
  E.cy([-0.12,1.25,0.02],[-0.12,1.32,0.02],0.09,bg,14);E.hu([[-0.24,0.09,1.31,1.45],[-0.02,0.09,1.31,1.45]],0.03,0.03,C.hi,0.02);{const F=E.fr(-0.02);F.pan(-0.05,0.09,1.335,1.425,0.02,0,0.015,BK);F.poly(F.ci(0.02,1.38,0.03,12),0.015,0.02,'#d03828',{em:1,glow:0.35});}E.cy([-0.14,1.45,0.02],[-0.14,1.5,0.02],0.05,wh,12);
  for(const s of[-1,1])E.cy([-0.36,1.18,s*0.1],[-0.36,1.38,s*0.1],0.025,bg,8);R.ant(-0.34,0.36,0.3,1.35,0.7);};

/* ---- その4 5〜9 車体の前の形（「前後」→「ボンネット」。CFG.bon の k＝tb_*。車台の幅いっぱい。付けるとバンパーは描かない） ---- */
Object.assign(BONK,{tb_flat:['角灯りの平たい前面（歩く戦車の絵）',1.9,1.25,9],tb_twin:['双頭の丸い鼻（歩く戦車の絵）',4.2,1.45,10],tb_eye:['大きな一つ目の丸胴（歩く戦車の絵）',2.1,1.75,10],tb_chest:['段のある胸当て（歩く戦車の絵）',2.2,1.95,10],tb_beak:['くちばし形の殻（歩く戦車の絵）',3.1,1.6,10]});
Object.assign(BONSN,{tb_flat:'角灯りの平たい前面<small>バンパーなし</small>',tb_twin:'双頭の丸い鼻<small>バンパーなし</small>',tb_eye:'大きな一つ目<small>バンパーなし</small>',tb_chest:'段のある胸当て<small>バンパーなし</small>',tb_beak:'くちばし形の殻<small>バンパーなし</small>'});
const isTB=k=>typeof k==='string'&&k.startsWith('tb_')&&!!BONK[k];
// 前後に長い丸い塊：S＝[x, 半幅, 中心の高さ, 半分の高さ, 中心の横] の並び。at(x, 角度) でその面の上に描く道具
function tbPod(G,S,col,pw,n){n=n||30;pw=pw||0.75;const at0=x=>{let i=0;while(i<S.length-2&&(S[i+1][0]-x)*(S[0][0]-S[S.length-1][0])>0)i++;const a=S[i],b=S[i+1],t=clamp((x-a[0])/(b[0]-a[0]||1),0,1);return a.map((v,q)=>(v||0)+((b[q]||0)-(v||0))*t);},
   P=(x,a)=>{const [,w,cy,h,cz]=at0(x),c=Math.cos(a),s=Math.sin(a);return[x,cy+Math.sign(s)*h*Math.pow(Math.abs(s),pw),(cz||0)+Math.sign(c)*w*Math.pow(Math.abs(c),pw)];};
  skin(G.out,G.M,S.map(s=>[...Array(n)].map((_,q)=>P(s[0],(q+0.5)/n*6.28318))),col);
  return{P,at:(x,a,l)=>{const p=P(x,a),u=v3.sub(P(x,a-0.06),P(x,a+0.06)),f=v3.sub(P(x+0.05,a),P(x-0.05,a));let N=v3.cross(u,f);const c=at0(x),r=[0,p[1]-c[2],p[2]-(c[4]||0)];if(v3.dot(N,r)<0)N=v3.mul(N,-1);N=norm(N);return G.fc(v3.add(p,v3.mul(N,l||0)),u,v3.mul(f,-1),N);},seam:(x,a0,a1,c)=>G.seam([...Array(17)].map((_,q)=>{const p=P(x,a0+(a1-a0)*q/16),m=at0(x),d=norm([0,p[1]-m[2],p[2]-(m[4]||0)]);return v3.add(p,v3.mul(d,0.011));}),c),
   line:(a,x0,x1,c)=>G.seam([...Array(9)].map((_,q)=>{const x=x0+(x1-x0)*q/8,p=P(x,a),m=at0(x),d=norm([0,p[1]-m[2],p[2]-(m[4]||0)]);return v3.add(p,v3.mul(d,0.011));}),c)};}
// 丸い塊の面に、板・ふた・栓・鋲・刻みをちりばめる
function tbBits(E,x0,x1,a0,a1,n,seed,q,C,av){const r=t9Rn(seed);for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),an=a0+(a1-a0)*r(),t=r(),a=(0.06+r()*0.09)*q;if(av&&av(x,an))continue;const K=E.at(x,an);if(t<0.22){K.pan(-a,a,-a*0.6,a*0.6,0.03*q,-0.03,0.026*q,[C.hi,C.lo][r()*2|0],null,0.93);for(const e of[-1,1])K.bolt(e*a*0.7,0,0.026*q,0.013*q);}else if(t<0.38)K.bolts(-a*1.4,0,a*1.4,0,0,4,0.016*q);else if(t<0.52){K.ring(K.ci(0,0,a*0.48,14),K.ci(0,0,a*0.3,14),-0.03,0.035*q,C.hi);K.poly(K.ci(0,0,a*0.3,12),-0.03,0.014,C.dk);}else if(t<0.74)K.box(-a*0.5,a*0.5,-0.008*q,0.008*q,-0.01,0.004,C.dk);else taKnob(K,0,0,0.75*q,C,r());}}
// 黒い穴：縁の輪と奥の黒
const tbHole=(K,u,v,r,c,gl)=>{K.ring(K.ci(u,v,r*1.25,16),K.ci(u,v,r*0.95,16),-0.03,0.03,c);K.poly(K.ci(u,v,r,16),-0.03,0.004,W4.BK);if(gl)K.poly(K.ci(u,v,r*0.62,14),0.004,0.012,gl,{em:1,glow:0.32});};
// 下まわりのむき出しの機械：暗い箱・横の管・筒・たれた線（y0〜y1 の間、半幅 w、前の端 x1）
function tbGuts(G,x1,w,y0,y1,seed,C,q){const r=t9Rn(seed),{DK,GY}=W4,h=y1-y0,g=['#5c6470','#4a505a','#7a828c','#6a5a48'];G.hu([[x1-0.06,w*0.94,y0+h*0.1,y1],[0,w,y0,y1]],0.05,0.05,'#2a2c2e');
  for(let i=0;i<3;i++){const y=y0+h*(0.2+i*0.28),o=r()*0.06;G.cy([x1+o-0.02,y,-w*0.92],[x1+o-0.02,y,w*0.92],(0.04+r()*0.03)*q,g[i%4],12);for(let k=0;k<5;k++){const z=w*(-0.8+k*0.4+(r()-0.5)*0.12);G.cy([x1+o-0.02,y,z-0.03],[x1+o-0.02,y,z+0.03],0.085*q,k%2?C.lo:DK,12);}}
  const n=Math.max(3,Math.round(w*3.2));for(let i=0;i<n;i++){const z=w*(-0.86+1.72*(i+0.5)/n),a=0.07*q+r()*0.05,y=y0+h*(0.2+r()*0.3),b=h*(0.2+r()*0.22);G.hu([[x1-0.1,a,y,y+b],[x1+0.07+r()*0.06,a*0.92,y+0.01,y+b-0.01]],0.02,0.02,[C.c,g[0],C.lo,g[2]][i%4],z);if(i%2)G.tb([[x1+0.06,y1-0.02,z-a],[x1+0.16,y+b*0.5,z-a*1.5],[x1+0.04,y0+0.02,z-a*0.6]],0.018*q,0.08,r()<0.4?'#8a4a34':DK,6);}
  for(const e of[-1,1]){const K=G.sd(e,w);for(let k=0;k<4;k++){const u=x1*(0.12+k*0.22);K.pan(u,u+x1*0.16,y0+h*0.15,y0+h*(0.45+r()*0.3),0.03,-0.02,0.06,[g[0],C.lo,g[1],C.c][k]);K.bolts(u+0.04,y0+h*0.22,u+x1*0.16-0.04,y0+h*0.22,0.06,2,0.014);}G.tb([[0.05,y1-0.1,e*(w+0.03)],[x1*0.5,y1-0.16,e*(w+0.07)],[x1*0.95,y1-0.08,e*(w+0.02)]],0.04*q,0.1,g[2],9);}}
// 丸くふくらんだ通気の口（斜めの羽）
const tbVent=(K,u,v,r,C)=>{K.ring(K.ci(u,v,r*1.2,20),K.ci(u,v,r*0.92,20),-0.03,0.07,C.lo);K.poly(K.ci(u,v,r*0.95,20),-0.03,0.01,W4.BK);for(let q=-2;q<=2;q++){const a=q*r*0.36,l=Math.sqrt(Math.max(0,r*r*0.8-a*a));K.box(u+a-r*0.07,u+a+r*0.07,v-l,v+l,0.01,0.05,C.hi);}};
function tbHull(out,x,z0,z1,cl){const bb=bonOf(),k=bb.k,s=bb.s||1,L=bonLen(),W=(z1-z0)/2,zc=(z0+z1)/2,G=T8K(x,zc,0,out,1,0,0,0),C=T8C(),{BK,DK,GY,RD}=W4,yb=Math.max(cl+0.05,FY-0.95),H=BONK[k][2]*s,q0=clamp(W/1.9,0.8,1.6),PI=Math.PI;
  if(k==='tb_flat'){ // 絵 1349 の下の胴：低く平たい多面。四角い青い灯り2つ、丸い通気の口、曲げ管、わきの二段の板
    const S=[[L,[[W*0.58,FY-0.56],[W*0.68,FY-0.4],[W*0.66,FY+H*0.12],[W*0.6,FY+H*0.24]]],[L*0.74,[[W*0.8,FY-0.66],[W*1.02,FY-0.44],[W*1.0,FY+H*0.14],[W*0.84,FY+H*0.42]]],[L*0.3,[[W*0.8,yb+0.12],[W*1.1,FY-0.36],[W*1.08,FY+H*0.14],[W*0.86,FY+H*0.6]]],[-0.02,[[W*0.8,yb+0.12],[W*1.1,FY-0.36],[W*1.08,FY+H*0.14],[W*0.86,FY+H*0.66]]]];
    G.fa(S,C.c);t8Skin(G,S,[L*0.6,L*0.24],[[L*0.72,0.05,1,0.1,10],[L*0.72,0.05,1,0.9,10],[L*0.7,0.05,2,0.82,8]]);t8Gr2(G,S,1,L*0.7,0.1,9,5,C);t8Gr2(G,S,2,L*0.7,0.1,8,15,C);t8Gr2(G,S,0,L*0.7,0.1,6,25,C);
    // 前の面：真ん中の張り出した板、左右の角い灯り
    const F=G.fr(L),ym=FY-0.08,hh=0.62*Math.min(1.2,s);G.hu([[L-0.2,W*0.24,FY-0.4,FY+H*0.26],[L+0.06,W*0.23,FY-0.38,FY+H*0.2],[L+0.1,W*0.2,FY-0.34,FY+H*0.12]],0.06,0.06,C.hi);{const K=G.fr(L+0.1);K.bolts(-W*0.16,FY-0.28,W*0.16,FY-0.28,0,3,0.02);K.bolts(-W*0.16,FY+H*0.06,W*0.16,FY+H*0.06,0,3,0.02);K.box(-W*0.05,W*0.05,FY-0.14,FY-0.125,0,0.006,C.dk);}
    for(const e of[-1,1]){const u=e*W*0.42,w=Math.min(0.6*q0,W*0.34);G.hu([[L-0.2,w*0.56,ym-hh*0.5,ym+hh*0.5],[L+0.05,w*0.56,ym-hh*0.48,ym+hh*0.48]],0.08,0.08,C.c,u);txWin(G.fr(L+0.05),u,ym,w,hh*0.84,0.1,C.hi,'#3a6ae0');
      for(const b of[-0.6,0,0.6])G.hu([[L-0.02,0.035,FY+H*0.2,FY+H*0.32],[L+0.12,0.035,FY+H*0.16,FY+H*0.26]],0.015,0.015,C.lo,u+b*w*0.5);
      // 斜めの角の面：丸い通気の口と、ふたとこぶ
      const a=t8At(S,L*0.74,1),b=t8At(S,L,1),c=t8At(S,L*0.74,2),K=G.fc([L*0.74,a[1],e*a[0]],[L*0.26,b[1]-a[1],e*(b[0]-a[0])],[0,c[1]-a[1],e*(c[0]-a[0])],[1,0,e]),wd=Math.hypot(L*0.26,a[0]-b[0]),ht=c[1]-a[1];tbVent(K,wd*0.52,ht*0.5,Math.min(wd,ht)*0.3,C);K.bolts(wd*0.1,ht*0.1,wd*0.9,ht*0.1,0,4,0.018);K.bolts(wd*0.1,ht*0.92,wd*0.9,ht*0.92,0,4,0.018);
      // 下の曲げ管の輪
      G.tb([[L*0.98,FY-0.36,e*W*0.36],[L+0.16,FY-0.62,e*W*0.4],[L*0.86+0.1,FY-0.66,e*W*0.86],[L*0.72,FY-0.4,e*W*0.96]],0.042*q0,0.12,C.hi,10);G.tb([[L+0.1,FY-0.62,e*W*0.46],[L+0.06,FY-0.38,e*W*0.5]],0.032*q0,0.04,C.lo,8);
      // わきの二段の張り出した板と、丸い口
      G.fa([[L*0.5,[[0.02,FY-0.2],[0.1,FY-0.14],[0.1,FY+0.08],[0.03,FY+0.14]]],[L*0.42,[[0.04,FY-0.26],[0.16,FY-0.18],[0.16,FY+0.1],[0.06,FY+0.18]]],[0,[[0.04,FY-0.26],[0.16,FY-0.18],[0.16,FY+0.1],[0.06,FY+0.18]]]],C.hi,e*W*1.06);const D=G.sd(e,W*1.06+0.16);D.bolts(0.08,FY-0.1,L*0.4,FY-0.1,0,5,0.018);D.bolts(0.08,FY+0.04,L*0.4,FY+0.04,0,5,0.018);G.cy([L*0.56,FY-0.04,e*W*1.02],[L*0.56,FY-0.04,e*(W*1.02+0.16)],0.1*q0,C.lo,18);G.cy([L*0.56,FY-0.04,e*(W*1.02+0.16)],[L*0.56,FY-0.04,e*(W*1.02+0.164)],0.07*q0,BK,14);G.tb([[L*0.66,FY-0.14,e*W*1.03],[L*0.62,FY-0.22,e*(W*1.03+0.14)],[L*0.36,FY-0.3,e*(W*1.03+0.14)],[L*0.24,FY-0.28,e*W*1.06]],0.026*q0,0.06,GY);}
    // 上の面：板の継ぎ目・ふた・吊り輪、後ろの段
    const T=t9Deck(G,S,L*0.72,L*0.3);t9Scat(G,T,W*0.7,0.06,L*0.4,Math.round(W*5),19,q0);for(const z of[-0.3,0.3])G.seam([[L*0.74,FY+H*0.422,z*W],[L*0.3,FY+H*0.603,z*W],[0,FY+H*0.663,z*W]]);G.hu([[L*0.3,W*0.72,FY+H*0.5,FY+H*0.72],[0,W*0.78,FY+H*0.5,FY+H*0.86]],0.06,0.04,C.lo);{const K=G.tp(FY+H*0.8);for(const z of[-0.5,-0.1,0.4])G.hoop([L*0.2,FY+H*0.72,z*W-0.12],[L*0.2,FY+H*0.72,z*W+0.12],0.1,[0.3,1,0]);}
    tbGuts(G,L*0.62,W*0.6,yb-0.1,FY-0.6,7,C,q0*0.8);}
  else if(k==='tb_twin'){ // 絵 1350：左右に離れた2本の頭が、胴から長く前へ突き出す（作者の指示 2026-12-19「双頭の部分は左右に分離して前に突き出す」「穴の構成を上下逆にして横のスリットを消す。縦長の双頭にする」）
    const y=FY+H*0.34,hz=W*0.6,r=Math.min(W*0.245,H*0.58),hh=Math.max(H*0.86,r*1.55),B=tbPod(G,[[L*0.4,W*0.74,y+0.02,H*0.4],[L*0.36,W*0.94,y+0.05,H*0.54],[L*0.24,W*1.07,y+0.08,H*0.64],[L*0.1,W*1.1,y+0.08,H*0.67],[-0.02,W*1.1,y+0.08,H*0.67]],C.c,0.72,36);
    for(const a of[0.3,0.5,0.7])B.line(PI*a,L*0.01,L*0.34);B.seam(L*0.2,0.05,PI-0.05);B.seam(L*0.05,0.05,PI-0.05);
    for(const e of[-1,1]){const z=e*hz,an=a=>e>0?a:PI-a,E=tbPod(G,[[L,r*0.5,y-H*0.07,hh*0.46,z],[L*0.988,r*0.64,y-H*0.065,hh*0.6,z],[L*0.95,r*0.74,y-H*0.05,hh*0.7,z],[L*0.86,r*0.84,y-H*0.03,hh*0.82,z],[L*0.68,r*0.95,y+H*0.01,hh*0.95,z],[L*0.44,r*1.06,y+H*0.05,hh*1.06,z],[L*0.16,r*1.04,y+H*0.06,hh*1.06,z]],C.c,0.58,36);
      // 鼻先：上に1つ、下に2つの穴
      const F=G.fr(L),v0=y-H*0.07,h3=hh*0.46,q=r*0.14;tbHole(F,z+r*0.03,v0+h3*0.5,q*1.05,C.lo);tbHole(F,z-r*0.21,v0-h3*0.26,q,C.lo);tbHole(F,z+r*0.21,v0-h3*0.2,q*1.1,C.lo);
      for(const x of[0.9,0.76,0.6])E.seam(L*x,0,PI*2);for(const a of[0.26,0.74])E.line(PI*a,L*0.44,L*0.92);E.line(PI*1.5,L*0.44,L*0.9);
      {const K=E.at(L*0.69,PI*0.5);K.pan(-r*0.36,r*0.36,-0.2,0.18,0.07,-0.04,0.05,C.hi,null,0.92);K.bolts(-r*0.28,0.12,r*0.28,0.12,0.05,4,0.018);K.grip(-r*0.12,-0.06,r*0.12,-0.06,0.05,0.06,0.016,C.lo);}
      for(const [x,a] of[[0.82,0.3],[0.84,0.7],[0.72,0.12],[0.64,-0.1],[0.8,1.08],[0.56,0.94]])tbHole(E.at(L*x,an(PI*a)),0,0,0.05*q0,C.hi);
      // 外の横の口：濃い枠・橙の灯り・白い箱・太い白い曲げ管
      {const K=E.at(L*0.5,an(0.0),-0.05);K.frame(-0.34*q0,0.34*q0,-0.28*q0,0.28*q0,0.1,0.07,-0.1,0.09,C.hi);K.pan(-0.29*q0,0.29*q0,-0.23*q0,0.23*q0,0.07,-0.1,0.055,BK);K.pan(-0.25*q0,-0.1*q0,-0.17*q0,0.17*q0,0.03,0.055,0.09,'#c8642c');for(const v of[-0.09,0.08])K.poly(K.ci(-0.175*q0,v*q0,0.04*q0,12),0.09,0.105,'#ff7a30',{em:1,glow:0.45});for(let i=0;i<4;i++)K.pan(-0.06*q0,0.15*q0,(-0.18+i*0.095)*q0,(-0.11+i*0.095)*q0,0.015,0.055,0.12-0.008*i,i%2?'#8a94a4':'#c4ccd4');K.tube([[0.2*q0,-0.26*q0,0.05],[0.22*q0,-0.2*q0,0.18],[0.23*q0,0.14*q0,0.2],[0.14*q0,0.25*q0,0.16],[0.0,0.28*q0,0.06]],0.042*q0,10,'#d8d4c4');}
      // 内がわの面：ふたと細い管。胴とのつなぎ目は太い輪と鋲
      {const K=E.at(L*0.62,an(PI));K.pan(-0.24*q0,0.24*q0,-0.2*q0,0.2*q0,0.05,-0.04,0.04,C.hi,null,0.94);K.bolts(-0.18*q0,0.14*q0,0.18*q0,0.14*q0,0.04,3,0.02);}
      for(let i=0;i<14;i++)E.at(L*0.46,(i+0.5)/14*PI*2).bolt(0,0,0,0.026);
      const inV=(x,a)=>L*0.38<x&&x<L*0.62&&Math.abs(Math.atan2(Math.sin(a-an(0)),Math.cos(a-an(0))))<0.5;tbBits(E,L*0.44,L*0.95,-0.3,PI+0.3,Math.round(W*16),41+e*3,q0*0.9,C,inV);tbBits(E,L*0.44,L*0.93,PI+0.3,PI*2-0.3,Math.round(W*8),61+e*3,q0*0.9,C,inV);
      G.tb([[L*0.3,y-H*0.5,e*W*0.66],[L*0.2,yb+0.1,e*W*0.95],[0.05,yb+0.06,e*W*0.9]],0.07*q0,0.16,'#7a8698',10);
      // 胴の横の口
      {const J=B.at(L*0.08,an(0),-0.04);J.frame(-0.22*q0,0.22*q0,-0.2*q0,0.2*q0,0.06,0.05,-0.1,0.07,C.lo);J.pan(-0.18*q0,0.18*q0,-0.16*q0,0.16*q0,0.04,-0.1,0.05,DK);J.pan(-0.12*q0,0.1*q0,-0.1*q0,0.1*q0,0.03,0.05,0.065,'#3a68d0',{em:1,glow:0.3});}}
    // 二つの頭の間：奥のむき出しの機械と、左右をつなぐ太い軸
    const gw=Math.max(0.12,hz-r*1.02),xg=L*0.42;G.hu([[xg-0.2,gw,y-H*0.42,y+H*0.34],[xg+0.06,gw*0.96,y-H*0.38,y+H*0.3]],0.05,0.04,'#2a2c2e');{const K=G.fr(xg+0.06);for(let i=0;i<5;i++){const v=y-H*0.32+i*H*0.12;K.pan(-gw*0.8,gw*0.8,v,v+H*0.07,0.015,-0.01,0.05,i%2?BTM.b1:BTM.b3);}t9Eye(G,xg+0.14,y+H*0.1,0,Math.min(gw*0.34,0.13*q0),'#4a80e0',C);}
    for(const [x,v,rr] of[[0.52,-0.2,0.1],[0.6,-0.3,0.07]]){G.cy([L*x,y+H*v,-hz+r*0.5],[L*x,y+H*v,hz-r*0.5],rr*q0,BTM.b1,16);for(const u of[-0.6,0,0.6])G.cy([L*x,y+H*v,u*gw-0.04],[L*x,y+H*v,u*gw+0.04],rr*1.35*q0,u?DK:BTM.b3,16);}for(const e of[-1,1])G.tb([[xg,y+H*0.2,e*gw*0.5],[L*0.54,y+H*0.1,e*gw*0.3],[L*0.6,y-H*0.06,e*gw*1.1]],0.035*q0,0.12,e>0?'#8a4a34':DK,7);
    // 上：二つ目の箱（頭の上）、窓の並ぶ塔、丸い赤い灯りのふくらみ、アンテナ
    {const yy=y+H*0.66,yh=y+H*0.02+hh*0.98;G.cam(L*0.6,yh-0.03,-hz+r*0.2,0.32*q0,0.2*q0,0.26,C.hi,'#4070c8',2);G.hu([[L*0.28,0.34*q0,yy-0.04,yy+0.2],[0.06,0.38*q0,yy-0.04,yy+0.24]],0.06,0.04,C.lo,W*0.06);for(const u of[-0.2,0.0,0.2])G.cam(L*0.28+0.1,yy+0.1,W*0.06+u*q0,0.17*q0,0.17*q0,0.2,C.hi,'#3a68d8');for(const u of[-0.1,0.1])t9Eye(G,L*0.25,yy+0.36,W*0.06+u*q0,0.055*q0,'#4a80e0',C);G.hu([[L*0.24,0.2*q0,yy+0.2,yy+0.44],[0.08,0.2*q0,yy+0.2,yy+0.42]],0.05,0.04,C.c,W*0.06);txGun(G,L*0.3,yy+0.32,-W*0.26,0.62*q0,0.95,'#7c7078','#4c444c');G.cy([L*0.3,yy-0.06,-W*0.26],[L*0.3,yy+0.3,-W*0.26],0.04,DK,10);
     const yr=y+H*0.06+hh*1.06;
     G.la([[L*0.2,0.05],[L*0.17,0.14*q0],[0.02,0.2*q0]],yr,W*0.62,C.c,18);{const F=G.fr(L*0.2);F.ring(F.ci(W*0.62,yr,0.1*q0,16),F.ci(W*0.62,yr,0.07*q0,16),-0.06,0.02,C.hi);F.poly(F.ci(W*0.62,yr,0.072*q0,16),-0.06,0.01,'#d83828',{em:1,glow:0.4});}G.tb([[L*0.22,yr-0.02,W*0.47],[L*0.2,yr+0.24,W*0.5],[0.04,yr+0.24,W*0.62]],0.03,0.08,C.hi);for(const [c,z,h] of[[0.07,-0.12,1.5],[0.03,0.3,1.8],[0.09,0.42,1.2]])G.ant(L*c,yy-0.02,z*W,h,0.03);}
    tbBits(B,L*0.03,L*0.34,0.1,PI-0.1,Math.round(W*14),23,q0,C,(x,a)=>Math.sin(a)<0.4);tbGuts(G,L*0.38,W*0.66,yb-0.02,y-H*0.46,17,C,q0*0.9);}
  else if(k==='tb_eye'){ // 絵 1351：ごつごつした丸い胴。片側に大きな青い一つ目、橙の肩のふくらみ、並んだ穴の帯、緑の板
    const cr=shadeHex(mixHex(CAB,'#d8d8a0',0.45),1.04),Cc={c:cr,hi:shadeHex(cr,1.1),lo:shadeHex(cr,0.82),dk:shadeHex(cr,0.55)},or='#c88a5c',o2='#a8683e',gn='#a0ac78',g='#8a98b0',g2='#56627a',C2={c:or,hi:'#dca078',lo:o2,dk:'#6c3c24'},y=FY+H*0.32;
    const B=tbPod(G,[[L*0.93,W*0.34,y-0.04,H*0.24],[L*0.88,W*0.56,y-0.02,H*0.36],[L*0.74,W*0.84,y,H*0.5],[L*0.5,W*1.02,y+0.04,H*0.6],[L*0.2,W*1.08,y+0.06,H*0.64],[-0.02,W*1.08,y+0.06,H*0.64]],cr,0.82,36);
    B.seam(L*0.4,0.05,PI-0.05,'#6c6a3c');B.line(PI*0.36,L*0.04,L*0.86,'#6c6a3c');B.line(PI*0.62,L*0.04,L*0.86,'#6c6a3c');
    // 大きな一つ目：橙の受け・金属の輪と爪・青い球
    {const z=-W*0.26,yy=y-H*0.03,R0=Math.min(W*0.42,H*0.35);G.la([[L*0.62,R0*1.55],[L*0.84,R0*1.5],[L*0.92,R0*1.2]],yy,z,or,26);G.la([[L*0.9,R0*1.16],[L*0.94,R0*1.22],[L*1.02,R0*1.18],[L*1.04,R0*1.06]],yy,z,'#b0b8c8',28);const F=G.fr(L*1.04);F.ring(F.ci(z,yy,R0*1.07,28),F.ci(z,yy,R0*0.86,28),-0.08,0.02,g);F.ring(F.ci(z,yy,R0*0.87,28),F.ci(z,yy,R0*0.66,28),-0.08,-0.02,'#cfd6e0');F.poly(F.ci(z,yy,R0*0.7,26),-0.08,-0.03,'#1c2a40');
      skin(G.out,G.M,[[0,0.6],[0.04,0.56],[0.075,0.44],[0.1,0.26],[0.108,0.06]].map(([d,r])=>[...Array(22)].map((_,q)=>{const t=(q+0.5)/22*6.28318;return[L*1.04-0.03+d,yy+Math.cos(t)*r*R0,z+Math.sin(t)*r*R0];})),'#2f7ee0',null,{em:1,glow:0.4});F.poly(F.ci(z-R0*0.18,yy+R0*0.22,R0*0.13,10),0.08,0.094,'#e8f4ff',{em:1,glow:0.7});
      for(let q=0;q<8;q++){const t=(q+0.5)/8*6.283,c=Math.cos(t),n=Math.sin(t);G.hu([[L*0.93,0.05*q0,yy+c*R0*1.2-0.045,yy+c*R0*1.2+0.045],[L*1.05,0.045*q0,yy+c*R0*1.12-0.04,yy+c*R0*1.12+0.04]],0.015,0.015,q%2?g:g2,z+n*R0*1.2);F.bolt(z+n*R0*0.97,yy+c*R0*0.97,0.02,0.02);}
      for(let q=0;q<9;q++){const t=q/9*6.283;const K=G.fc([L*0.8,yy+Math.cos(t)*R0*1.52,z+Math.sin(t)*R0*1.52],[-1,0,0],[0,-Math.sin(t),Math.cos(t)],[0,Math.cos(t),Math.sin(t)]);K.bolt(0,0,0,0.026);}}
    // 橙の肩のふくらみと青い小さな目
    {const z=-W*0.82,yy=y+H*0.22,r=W*0.3;const E=tbPod(G,[[L*0.8,r*0.3,yy,r*0.3,z],[L*0.75,r*0.75,yy,r*0.75,z],[L*0.64,r,yy,r,z],[L*0.44,r*1.02,yy,r*1.02,z],[L*0.3,r*0.8,yy,r*0.8,z]],or,1,26);t9Eye(G,L*0.8,yy,z,r*0.34,'#4a8ae0',C2);tbBits(E,L*0.44,L*0.74,0,PI*2,14,9,q0*0.8,C2);E.seam(L*0.6,0,PI*2,'#6c3c24');}
    // 反対側：並んだ穴の帯と、枠の中の緑の板・青い目
    {const K=B.at(L*0.62,PI*0.2,0);K.pan(-0.5*q0,0.42*q0,0.18*q0,0.36*q0,0.08,-0.06,0.06,or,null,0.95);for(let q=0;q<5;q++)tbHole(G.fc?{ring:(a,b,c,d,e)=>K.ring(a,b,0.05,0.085,e),poly:(a,c,d,e,f)=>K.poly(a,0.05,0.064,e,f),ci:K.ci}:K,(-0.38+q*0.17)*q0,0.27*q0,0.042*q0,o2,q===1?'#4a8ae0':null);
      K.frame(-0.5*q0,0.5*q0,-0.28*q0,0.14*q0,0.1,0.07,-0.06,0.12,or);K.pan(-0.44*q0,0.44*q0,-0.22*q0,0.08*q0,0.06,-0.06,0.02,'#3a2a20');K.pan(-0.36*q0,0.06*q0,-0.15*q0,0.03*q0,0.04,0.02,0.09,gn,null,0.95);K.box(-0.3*q0,0.0,-0.07*q0,-0.055*q0,0.09,0.095,'#56603c');K.bolts(-0.32*q0,0,0.02*q0,0,0.09,4,0.014);K.ring(K.ci(0.24*q0,-0.06*q0,0.12*q0,20),K.ci(0.24*q0,-0.06*q0,0.085*q0,20),0.02,0.14,g2);K.poly(K.ci(0.24*q0,-0.06*q0,0.088*q0,18),0.02,0.08,'#3a78dc',{em:1,glow:0.38});K.poly(K.ci(0.21*q0,-0.03*q0,0.02*q0,8),0.08,0.084,'#eaf4ff',{em:1,glow:0.6});
      const J=B.at(L*0.2,PI*0.1,0);J.ring(J.ci(0,0,0.3*q0,24),J.ci(0,0,0.2*q0,24),-0.1,0.12,g2);for(let q=0;q<10;q++){const t=q/10*6.283;J.bolt(Math.cos(t)*0.25*q0,Math.sin(t)*0.25*q0,0.12,0.026);}J.poly(J.ci(0,0,0.2*q0,22),-0.1,0.05,or);}
    // 前の面：橙の継ぎ当て板・ふた・並んだ小さな目
    {const F=G.fr(L*0.93),z=W*0.2;F.pan(z-W*0.12,z+W*0.1,y-H*0.14,y+H*0.1,0.05,-0.08,0.035,or,null,0.95);F.bolts(z-W*0.09,y+H*0.06,z+W*0.07,y+H*0.06,0.035,4,0.018);F.pan(z-W*0.07,z+W*0.05,y-H*0.1,y+H*0.0,0.03,0.035,0.06,gn);F.bar([z-W*0.04,y-H*0.05,0.06],[z+W*0.02,y-H*0.05,0.06],0.03,'#56603c');}
    for(const [x,a,w,h,c] of[[0.8,0.3,0.2,0.13,or],[0.7,0.42,0.16,0.12,gn],[0.86,0.5,0.15,0.1,g2],[0.76,-0.12,0.18,0.12,or],[0.84,0.12,0.13,0.11,g],[0.8,-0.3,0.2,0.1,o2],[0.82,-0.5,0.22,0.1,or]]){const K=B.at(L*x,PI*a);K.pan(-w*q0,w*q0,-h*q0,h*q0,0.04,-0.05,0.04,c,null,0.92);for(const u of[-1,1])for(const v of[-1,1])K.bolt(u*w*0.78*q0,v*h*0.68*q0,0.04,0.017);if(w>0.17)K.grip(-w*0.4*q0,0,w*0.4*q0,0,0.04,0.06,0.016,W4.GY);}
    for(const a of[0.06,0.22,-0.04])tbHole(B.at(L*0.87,PI*a),0,0,0.05*q0,o2,'#3a78dc');
    // 上：窓の箱・筒・クリーム色の手すり管
    {const yy=y+H*0.58;G.cam(L*0.6,yy-0.06,-W*0.02,0.34*q0,0.3*q0,0.3,cr,'#3a78dc');G.cam(L*0.58,yy-0.08,-W*0.02-0.36*q0,0.28*q0,0.16*q0,0.3,or,'#3a78dc',2);G.cy([L*0.4,yy+0.1,-W*0.9],[L*0.4,yy+0.1,-W*0.35],0.15*q0,or,20);for(const u of[-0.82,-0.62,-0.42])G.cy([L*0.4,yy+0.1,W*u-0.025],[L*0.4,yy+0.1,W*u+0.025],0.168*q0,o2,20);G.cy([L*0.3,yy+0.06,W*0.3],[L*0.3,yy+0.06,W*0.86],0.16*q0,or,20);for(const u of[0.38,0.58,0.78])G.cy([L*0.3,yy+0.06,W*u-0.025],[L*0.3,yy+0.06,W*u+0.025],0.178*q0,o2,20);for(const [a,b] of[[-0.94,-0.2],[0.2,0.92]])G.tb([[L*0.5,yy-0.1,W*a],[L*0.46,yy+0.36,W*a],[L*0.4,yy+0.42,W*(a+b)/2],[L*0.4,yy+0.36,W*b],[L*0.4,yy-0.06,W*b]],0.04*q0,0.1,'#d0d090',10);}
    tbBits(B,L*0.06,L*0.84,0.1,PI-0.1,Math.round(W*34),51,q0,Cc,(x,a)=>(Math.sin(a)<0.75&&Math.cos(a)>0&&x<L*0.78)||(x>L*0.55&&Math.cos(a)<-0.2));tbBits(B,L*0.1,L*0.8,PI+0.3,PI*2-0.3,Math.round(W*12),57,q0,C2);
    tbGuts(G,L*0.6,W*0.62,yb-0.02,y-H*0.44,27,C2,q0*0.9);}
  else if(k==='tb_chest'){ // 絵 1352 の胴：斜めの広い面が重なる胸当て。腰の帯で上下に分かれ、青灰の留め具と細い切れ込みの列
    const yw=FY+H*0.12,g='#6e7f90',S=[[L*0.97,[[W*0.66,yw+0.02],[W*0.76,yw+0.06],[W*0.72,yw+H*0.14],[W*0.62,yw+H*0.2]]],[L*0.84,[[W*0.84,yw],[W*0.98,yw+0.06],[W*0.9,yw+H*0.24],[W*0.7,yw+H*0.4]]],[L*0.46,[[W*0.94,yw-0.02],[W*1.08,yw+0.06],[W*0.96,yw+H*0.5],[W*0.7,yw+H*0.78]]],[L*0.2,[[W*0.96,yw-0.02],[W*1.1,yw+0.06],[W*0.98,yw+H*0.56],[W*0.7,yw+H*0.86]]],[-0.02,[[W*0.96,yw-0.02],[W*1.1,yw+0.06],[W*0.98,yw+H*0.56],[W*0.7,yw+H*0.86]]]];
    G.fa(taDense(S,0.2),C.c);t8Skin(G,S,[L*0.46,L*0.16],[[L*0.8,0.06,1,0.08,9],[L*0.8,0.06,1,0.94,9],[L*0.78,0.06,2,0.9,7]]);t8Gr2(G,S,1,L*0.78,0.08,9,3,C);t8Gr2(G,S,2,L*0.7,0.08,7,13,C);
    // 下のあご：前へ張り出す厚い帯
    const J=[[L,[[W*0.6,FY-0.46],[W*0.74,FY-0.36],[W*0.78,yw-0.08],[W*0.72,yw-0.02]]],[L*0.86,[[W*0.8,FY-0.6],[W*0.98,FY-0.4],[W*1.02,yw-0.08],[W*0.92,yw-0.02]]],[-0.02,[[W*0.9,FY-0.6],[W*1.08,FY-0.4],[W*1.12,yw-0.08],[W*1.02,yw-0.02]]]];G.fa(J,C.c);t8Skin(G,J,[L*0.5],[[L*0.84,0.06,1,0.14,8],[L*0.84,0.06,1,0.86,8]]);t8Gr2(G,J,1,L*0.84,0.06,8,43,C);G.hu([[L*0.95,W*0.74,yw-0.06,yw+0.05],[0,W*1.0,yw-0.06,yw+0.05]],0.02,0.02,DK);
    {const F=G.fr(L);F.pan(-W*0.6,W*0.6,FY-0.34,yw-0.12,0.06,-0.02,0.04,C.hi,null,0.97);const n=Math.round(W*5);for(let q=0;q<n;q++){const u=W*(-0.52+1.04*q/(n-1));F.pan(u-0.035,u+0.035,FY-0.2,FY-0.1,0.015,0.03,0.055,q%3===1?'#e0dcc8':C.lo);F.bolt(u,yw-0.18,0.04,0.018);}for(const e of[-1,1]){G.cy([L*0.93,yw-0.1,e*W*0.76],[L*0.93,yw-0.1,e*(W*0.76+0.2)],0.1*q0,g,14);G.cy([L*0.93,yw-0.1,e*(W*0.76+0.2)],[L*0.93,yw-0.1,e*(W*0.76+0.24)],0.07*q0,DK,12);}for(const u of[-0.4,0,0.4])G.hu([[L*0.9,0.1*q0,yw-0.04,yw+0.08],[L*1.02,0.1*q0,yw-0.02,yw+0.06]],0.03,0.03,u?C.lo:g,u*W);}
    // 前の斜面：縦に並ぶ切れ込み、留め具、ふた
    {const P=[L*0.84,yw+H*0.4],Q=[L*0.46,yw+H*0.78],l=Math.hypot(Q[0]-P[0],Q[1]-P[1]),K=G.fc([P[0],P[1],0],[0,0,1],[Q[0]-P[0],Q[1]-P[1],0],[1,1,0]);
     K.pan(-W*0.64,-W*0.1,l*0.08,l*0.92,0.07,-0.02,0.045,C.hi,null,0.97);for(const v of[0.26,0.66])for(let q=0;q<4;q++){const u=-W*(0.56-q*0.12);K.frame(u-W*0.042,u+W*0.042,l*(v-0.12),l*(v+0.14),0.03,0.016,0.04,0.07,C.lo);K.pan(u-W*0.03,u+W*0.03,l*(v-0.1),l*(v+0.12),0.02,0.04,0.05,DK);}
     K.pan(-W*0.04,W*0.62,l*0.06,l*0.94,0.07,-0.02,0.035,C.c,null,0.97);K.box(W*0.36,W*0.37,l*0.1,l*0.9,0.035,0.04,C.dk);for(let q=0;q<3;q++)K.pan(W*(0.42+q*0.06),W*(0.45+q*0.06),l*0.3,l*0.76,0.015,0.035,0.05,DK);
     const u=W*0.16,v=l*0.52;K.pan(u-0.17*q0,u+0.17*q0,v-0.2*q0,v+0.2*q0,0.05,0.03,0.09,'#46525e');for(const e of[-1,1]){K.pan(u+e*0.09*q0-0.065*q0,u+e*0.09*q0+0.065*q0,v-0.02*q0,v+0.25*q0,0.03,0.09,0.17,g);K.poly(K.ci(u+e*0.09*q0,v+0.19*q0,0.04*q0,12),0.17,0.19,e<0?'#e0a030':DK);K.tube([[u+e*0.09*q0,v-0.02*q0,0.13],[u+e*0.1*q0,v-0.16*q0,0.15],[u+e*0.2*q0,v-0.24*q0,0.06]],0.032*q0,8,'#8a98a8');}K.grip(u-0.14*q0,v-0.1*q0,u+0.14*q0,v-0.1*q0,0.09,0.08,0.018,GY);
     const T=G.fc([L*0.97,yw+H*0.2,0],[0,0,1],[-L*0.13,H*0.2,0],[1,1,0]);T.pan(-W*0.56,W*0.56,0.05,Math.hypot(L*0.13,H*0.2)-0.04,0.05,-0.02,0.03,C.lo,null,0.97);T.bolts(-W*0.5,0.1,W*0.5,0.1,0.03,Math.round(W*4),0.018);for(const e of[-0.3,0.3])T.grip(e*W-0.14,0.2,e*W+0.14,0.2,0.03,0.07,0.018,C.hi);}
    // わき：長円の羽の口と、赤い輪の印の箱
    for(const e of[-1,1]){const K=t8Face(G,S,e,L*0.8,L*0.5,1);K.frame(0.02,L*0.42,H*0.06,H*0.06+0.22*q0,0.1,0.035,-0.03,0.09,C.hi);K.pan(0.04,L*0.4,H*0.06+0.02,H*0.06+0.2*q0,0.08,-0.03,0.015,BK);const n=Math.round(L*6);for(let q=0;q<n;q++){const u=0.09+(L*0.42-0.14)*q/(n-1);K.box(u-0.014,u+0.014,H*0.06+0.035,H*0.06+0.19*q0,0.015,0.06,C.lo);}
      G.hu([[L*0.34,0.14*q0,yw+H*0.08,yw+H*0.66],[0.02,0.16*q0,yw+H*0.06,yw+H*0.7]],0.08,0.07,C.hi,e*W*1.0);const D=G.sd(e,W*1.0+0.15*q0),u=L*0.17,v=yw+H*0.38,r=Math.min(L*0.11,H*0.13);D.ring(D.ci(u,v,r,22).map(([a,b])=>[u+(a-u)*0.72,b]),D.ci(u,v,r*0.8,22).map(([a,b])=>[u+(a-u)*0.66,b]),0.005,0.016,'#b83a30');D.bar([u-r*0.3,v-r*0.5,0.016],[u+r*0.3,v+r*0.5,0.016],0.03,'#4a5040');D.bolts(L*0.06,yw+H*0.14,L*0.28,yw+H*0.14,0,3,0.02);D.bolts(L*0.06,yw+H*0.62,L*0.28,yw+H*0.62,0,3,0.02);}
    {const yy=yw+H*0.86;for(const z of[-0.4,-0.14,0.2,0.46]){G.cy([L*0.12,yy-0.03,z*W],[L*0.12,yy+0.05,z*W],0.1*q0,z>0?g:C.lo,16);G.cy([L*0.12,yy+0.05,z*W],[L*0.12,yy+0.07,z*W],0.06*q0,DK,12);}const T=t9Deck(G,S,L*0.44,L*0.2);t9Scat(G,T,W*0.6,0.04,L*0.2,Math.round(W*4),91,q0*0.9);}
    tbGuts(G,L*0.66,W*0.64,yb-0.04,FY-0.56,37,C,q0*0.8);}
  else{ // 絵 1353：なめらかなくちばし形の殻。前が低くとがり、わきに殻が重なり、下は管と機械がむき出し
    const y=FY+H*0.3,rd='#c8503c',B=tbPod(G,[[L,W*0.14,y-H*0.14,H*0.09],[L*0.985,W*0.26,y-H*0.13,H*0.15],[L*0.93,W*0.42,y-H*0.1,H*0.23],[L*0.82,W*0.6,y-H*0.04,H*0.33],[L*0.66,W*0.78,y+H*0.03,H*0.43],[L*0.46,W*0.92,y+H*0.1,H*0.52],[L*0.24,W*1.0,y+H*0.14,H*0.57],[-0.02,W*1.02,y+H*0.14,H*0.58]],C.hi,0.86,38);
    B.line(PI*0.5,L*0.05,L*0.95);B.seam(L*0.62,0.1,PI-0.1);B.seam(L*0.28,0.1,PI-0.1);
    // 先の丸い鼻輪と小さな口
    {const F=G.fr(L);F.ring(F.ci(0,y-H*0.14,H*0.085,18),F.ci(0,y-H*0.14,H*0.055,18),-0.05,0.04,C.lo);F.poly(F.ci(0,y-H*0.14,H*0.057,16),-0.05,0.01,DK);for(const e of[-1,1]){const K=B.at(L*0.93,PI*(0.5-e*0.3));tbHole(K,0,0,0.045*q0,C.lo);}}
    for(const e of[-1,1]){ // わきに重なる大きな殻。前の縁は白く、後ろに口と赤い印
      const z=e*W*0.62,E=tbPod(G,[[L*0.74,W*0.1,y-H*0.06,H*0.12,e*W*0.56],[L*0.71,W*0.22,y-H*0.04,H*0.2,e*W*0.58],[L*0.6,W*0.34,y,H*0.3,e*W*0.62],[L*0.44,W*0.42,y+H*0.05,H*0.39,e*W*0.66],[L*0.28,W*0.43,y+H*0.07,H*0.42,e*W*0.68],[L*0.2,W*0.4,y+H*0.07,H*0.39,e*W*0.68]],C.c,0.84,30),an=a=>e>0?a:PI-a;
      G.tb([[L*0.2,y+H*0.42,e*W*0.62],[L*0.2,y+H*0.2,e*W*1.06],[L*0.2,y-H*0.16,e*W*1.06],[L*0.22,y-H*0.32,e*W*0.7]],0.04*q0,0.18,C.hi,9);E.seam(L*0.46,e>0?-0.8:PI*0.5,e>0?PI*0.5:PI+0.8);
      {const K=E.at(L*0.4,an(0.34));K.ring(K.ci(0,0,0.15*q0,22),K.ci(0,0,0.1*q0,22),-0.05,0.05,'#d8c87a');K.poly(K.ci(0,0,0.1*q0,20),-0.05,0.03,'#8898ac');K.poly(K.ci(0,0,0.05*q0,14),0.03,0.06,'#3c4858');}
      {const K=E.at(L*0.56,an(0.5));K.frame(-0.17*q0,0.17*q0,-0.12*q0,0.12*q0,0.04,0.03,-0.03,0.035,rd);K.box(-0.1*q0,0.1*q0,-0.02*q0,0.02*q0,-0.02,0.02,rd);}{const K=E.at(L*0.3,an(0.02));K.pan(-0.1*q0,0.1*q0,-0.16*q0,0.16*q0,0.05,-0.04,0.06,'#5a6878');K.grip(-0.05*q0,0,0.05*q0,0,0.06,0.06,0.016,'#c4ccd4');for(const v of[-0.3,0.3])K.box(-0.07*q0,0.07*q0,v*q0-0.02,v*q0+0.02,-0.02,0.015,rd);}
      {const K=E.at(L*0.64,an(0.1));tbHole(K,0,0,0.055*q0,C.lo);K.ring(K.ci(0,0,0.1*q0,18),K.ci(0,0,0.085*q0,18),-0.03,0.015,C.dk);}
      tbBits(E,L*0.24,L*0.68,e>0?-0.7:PI-1.3,e>0?1.3:PI+0.7,Math.round(W*12),71+e*5,q0*0.85,C);
      // 殻のすき間の機械：青灰の筒・曲がった管
      for(const [v,c] of[[-0.22,'#5c6a7c'],[-0.36,'#8a7a50'],[-0.48,'#4a545e']]){G.cy([L*0.12,y+H*v,e*W*0.9],[L*0.7,y+H*v-0.03,e*W*0.72],0.06*q0,c,12);for(let q=0;q<5;q++){const t=0.1+q*0.2;G.cy([L*(0.12+0.58*t)-0.03,y+H*v-0.03*t,e*W*(0.9-0.18*t)],[L*(0.12+0.58*t)+0.03,y+H*v-0.03*t,e*W*(0.9-0.18*t)],0.08*q0,q%2?C.hi:DK,12);}}
      G.tb([[L*0.72,y-H*0.4,e*W*0.4],[L*0.8,y-H*0.5,e*W*0.6],[L*0.6,y-H*0.56,e*W*0.95],[L*0.1,y-H*0.5,e*W*1.06],[0.02,y-H*0.3,e*W*1.04]],0.045*q0,0.14,C.hi,10);G.tb([[L*0.78,y-H*0.3,e*W*0.3],[L*0.88,y-H*0.46,e*W*0.44],[L*0.74,y-H*0.56,e*W*0.6]],0.035*q0,0.1,C.lo,9);}
    // あごの箱・横の管・上の留め金具
    G.hu([[L*0.78,W*0.4,y-H*0.56,y-H*0.26],[L*0.2,W*0.6,y-H*0.62,y-H*0.26]],0.06,0.06,'#383a3c');t9Bx(G,L*0.84,L*0.5,W*0.26,y-H*0.54,y-H*0.32,-W*0.04,'#5c6470','#3c444e',3,0.04);G.cy([L*0.8,y-H*0.4,W*0.24],[L*0.8,y-H*0.4,W*0.46],0.08*q0,'#8a929c',14);
    for(const [c,a] of[[0.5,0.42],[0.44,0.56],[0.16,0.5]]){const K=B.at(L*c,PI*a);K.pan(-0.13*q0,0.13*q0,-0.05*q0,0.05*q0,0.02,-0.02,0.05,'#4c5a72');for(const u of[-0.08,0.08])K.tube([[u*q0,0,0.05],[u*q0,0.05*q0,0.11],[u*q0,0.14*q0,0.04]],0.02*q0,7,'#8090a8');}
    for(const [x,a] of[[0.74,0.3],[0.72,0.72]]){const K=B.at(L*x,PI*a);K.ring(K.ci(0,0,0.12*q0,20),K.ci(0,0,0.085*q0,20),-0.04,0.04,C.lo);K.poly(K.ci(0,0,0.09*q0,18),-0.04,0.012,'#4a5668');K.poly(K.ci(0,0,0.04*q0,12),0.012,0.04,C.hi);}
    {const K=B.at(L*0.1,PI*0.36);K.grip(-0.16*q0,0,0.16*q0,0,0,0.12,0.03,C.hi);}G.ant(L*0.06,y+H*0.7,W*0.1,1.5,0.6);
    tbBits(B,L*0.06,L*0.94,0.3,PI-0.3,Math.round(W*26),83,q0*0.9,C);tbGuts(G,L*0.56,W*0.6,yb-0.02,y-H*0.5,47,C,q0*0.9);}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isTB(b.k))return _b.apply(this,arguments);const n0=base.length,r=tbHull(base,x,z0,z1,cl),v=(CFG.endc||{}).B;for(const p of base.slice(n0))p.fpK='B';if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return r;};}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf();if(b&&isTB(b.k)){try{bonParts(base,x,z0,z1,cl);}catch(e){console.error(e);}return;}return _n.apply(this,arguments);};}

/* ---- その4 10〜12 二足の脚3種類（「足回り」→「種類」の脚の形。CFG.legs.t＝bt_*。仕組み・調整は今までの二足と同じ） ---- */
Object.assign(LEGT,{
  bt_pod:{n:'長丸の殻の二足',sm:'二つ穴のひざ・四角い足',ang:[-70,-74,-22],mid:{l:1.25,b:84},len:[2.2,2.15,.5],w:[1.2,1.0,.85],col:'#cf9c62',foot:'claw',bip:'P',btx:1,fh:.55},
  bt_patch:{n:'継ぎ当て緑の二足',sm:'緑のひざとすね・茶の当て板',ang:[-74,-70,-26],mid:{l:1.3,b:86},len:[2.1,2.5,.5],w:[1.1,1.05,.8],col:'#d2cf9c',foot:'claw',bip:'Q',btx:1,fh:.7},
  bt_cara:{n:'丸い甲殻の二足',sm:'なめらかな殻・石の指',ang:[-76,-60,-16],mid:{l:1.2,b:68},len:[2.3,2.1,.5],w:[1.25,1.05,.9],col:'#dcbc7c',foot:'claw',bip:'R',btx:1,fh:.6}});
BIPSP.P=.14;BIPSP.Q=.12;BIPSP.R=.12;
const BTM={b1:'#5a6a7e',b2:'#3c4654',b3:'#7c8c9e',gn:'#9cae78',g2:'#788a58',or:'#cf8a5c',o2:'#a8663e',pu:'#a884a0',bu:'#7890b0'};
// 裏と関節のむき出しの機械：筒・線・小箱
function btMech(G,x0,x1,y,hz,w,seed,q){const r=t9Rn(seed),L=x1-x0,{DK,GY}=W4;G.hu([[x0,hz,y-w*0.2,y+w*0.16],[x1,hz*0.86,y-w*0.16,y+w*0.16]],w*0.06,w*0.05,BTM.b2);
  for(const e of[-1,1]){G.cy([x0+L*0.06,y-w*0.16,e*hz*0.5],[x0+L*0.6,y-w*0.18,e*hz*0.5],w*0.1,BTM.b1,12);G.cy([x0+L*0.55,y-w*0.18,e*hz*0.5],[x0+L*0.96,y-w*0.16,e*hz*0.5],w*0.06,GY,10);G.tb([[x0+L*0.1,y-w*0.1,e*hz],[x0+L*0.5,y-w*0.34,e*(hz+w*0.06)],[x0+L*0.95,y-w*0.08,e*hz*0.9]],w*0.035,w*0.16,e>0?'#8a4a34':DK,7);
    const K=G.sd(e,hz);for(let i=0;i<q;i++){const u=x0+L*(i+0.5)/q,a=L/q*0.36;K.pan(u-a,u+a,y-w*(0.12+r()*0.06),y+w*(0.04+r()*0.08),w*0.03,-0.02,w*(0.05+r()*0.05),[BTM.b1,BTM.b3,DK][r()*3|0]);K.bolt(u,y-w*0.04,w*0.08,w*0.025);}}}
// 丸い軸とつばの関節
function btJoint(G,r,hz,c1,c2,n){const {DK,GY}=W4;G.cy([0,0,-hz],[0,0,hz],r,BTM.b2,22);for(const q of[-0.5,0,0.5])G.cy([0,0,hz*(q-0.1)],[0,0,hz*(q+0.1)],r*1.1,q?BTM.b1:c2,22);for(const e of[-1,1]){G.cy([0,0,e*hz],[0,0,e*(hz+r*0.2)],r*0.92,c1,22);const K=G.sd(e,hz+r*0.2);K.ring(K.ci(0,0,r*0.62,20),K.ci(0,0,r*0.42,20),0,r*0.14,c2);K.poly(K.ci(0,0,r*0.42,18),0,r*0.06,DK);K.poly(K.ci(0,0,r*0.2,12),r*0.06,r*0.18,GY);for(let q=0;q<(n||8);q++)K.bolt(Math.cos(q*6.283/(n||8))*r*0.77,Math.sin(q*6.283/(n||8))*r*0.77,0,r*0.06);}}
function btThigh(P,b,l,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY,RD}=W4,PI=Math.PI,n=8+lv*2;
  if(b==='P'){ // 絵 1350：上から下まで太さの変わらない長丸の筒。下のはしは斜めに落ち、ひざの所に二つの穴と鉄の輪
    const cy=w*0.2,E=tbPod(G,[[-w*0.62,w*0.34,cy,w*0.36],[-w*0.54,w*0.52,cy,w*0.54],[-w*0.34,w*0.6,cy,w*0.64],[l*0.72,w*0.6,cy,w*0.64],[l*0.98,w*0.58,cy+w*0.05,w*0.58],[l+w*0.3,w*0.5,cy+w*0.16,w*0.45],[l+w*0.48,w*0.36,cy+w*0.24,w*0.26]],C.c,0.6,32);
    for(const x of[l*0.12,l*0.42,l*0.76])E.seam(x,0,PI*2,'#4e3820');for(const a of[0.02,0.98])E.line(PI*a,-w*0.3,l*0.86,'#4e3820');
    const F=E.at(l*0.02,PI/2);for(let q=0;q<7;q++)F.poly([[w*(-0.42+q*0.12),w*0.1],[w*(-0.3+q*0.12),w*0.1],[w*(-0.36+q*0.12),-w*0.02]],-0.02,w*0.035,q%2?C.lo:C.hi); // 上のぎざぎざ
    {const K=E.at(l*0.98,PI/2);for(const e of[-1,1])tbHole({ring:(a,c,d,f,h)=>K.ring(a,c,d,w*0.05,h),poly:K.poly,ci:K.ci},e*w*0.24,0,w*0.1,C.lo);K.bar([-w*0.1,w*0.28,0.01],[w*0.1,w*0.28,0.01],w*0.03,C.dk);}
    {const K=E.at(l*0.36,PI/2);K.pan(-w*0.34,w*0.34,-w*0.4,w*0.34,w*0.08,-0.03,w*0.04,C.hi,null,0.95);for(const u of[-1,1])for(const v of[-0.32,0,0.27])K.bolt(u*w*0.27,v*w,w*0.04,w*0.028);K.box(-w*0.12,w*0.1,-w*0.05,-w*0.035,w*0.04,w*0.046,C.dk);K.box(w*0.08,w*0.095,-w*0.05,w*0.14,w*0.04,w*0.046,C.dk);}
    G.tb([[l*1.02,cy+w*0.3,-w*0.4],[l+w*0.66,cy+w*0.42,-w*0.34],[l+w*0.76,cy+w*0.44,0],[l+w*0.66,cy+w*0.42,w*0.34],[l*1.02,cy+w*0.3,w*0.4]],w*0.05,w*0.2,'#d8d4cc',9);
    tbBits(E,-w*0.3,l*0.8,0.3,PI-0.3,n,11,w,C,(x,a)=>x>l*0.16&&x<l*0.56&&Math.sin(a)>0.7);for(const a of[0,PI]){tbBits(E,-w*0.3,l*0.84,a-0.6,a+0.6,n,13+a,w,C);const K=E.at(l*0.6,a);K.ring(K.ci(0,0,w*0.2,18),K.ci(0,0,w*0.13,18),-0.03,w*0.06,C.hi);K.poly(K.ci(0,0,w*0.13,16),-0.03,w*0.02,BTM.b1);}
    btMech(G,l*0.1,l*0.9,-w*0.5,w*0.34,w,5,4);}
  else if(b==='Q'){ // 絵 1351：上は生成り色の四角い筒、大きな鍵穴の口、下に張り出す緑の多面のひざ当て
    const gn=BTM.gn,g2=BTM.g2,Cg=dsC(gn);dsExt(G,[[-w*0.5,-w*0.1],[-w*0.46,w*0.5],[-w*0.2,w*0.66],[l*0.5,w*0.5],[l*0.58,w*0.3],[l*0.56,-w*0.3],[l*0.2,-w*0.44],[-w*0.3,-w*0.4]],w*0.48,w*0.13,C.c);
    const K=G.fc([l*0.2,w*0.585,0],[0,0,1],[-l*0.36,w*0.06,0],[0.1,1,0]);K.frame(-w*0.22,w*0.22,-w*0.36,w*0.2,w*0.08,w*0.06,-0.02,w*0.06,C.lo);K.pan(-w*0.17,w*0.17,-w*0.31,w*0.15,w*0.05,-0.02,w*0.01,W4.BK);K.poly(K.ci(0,-w*0.16,w*0.11,14),w*0.01,w*0.03,'#5a4a3a');K.pan(-w*0.3,w*0.3,w*0.28,w*0.42,w*0.04,-0.02,w*0.05,C.hi);for(const e of[-1,1]){K.bolt(e*w*0.34,w*0.1,0,w*0.03);K.bolt(e*w*0.34,-w*0.3,0,w*0.03);}
    // 緑のひざ当て
    dsExt(G,[[l*0.5,w*0.28],[l*0.54,w*0.66],[l*0.66,w*0.86],[l*0.98,w*0.8],[l+w*0.36,w*0.44],[l+w*0.3,w*0.06],[l*0.9,-w*0.14],[l*0.6,-w*0.02]],w*0.58,w*0.17,gn);{const F=G.fc([l*0.82,w*0.83,0],[0,0,1],[-l*0.32,w*0.06,0],[0.2,1,0]);F.pan(-w*0.3,w*0.3,-l*0.1,l*0.1,w*0.06,-0.02,w*0.05,Cg.hi,null,0.95);F.bolts(-w*0.24,l*0.07,w*0.24,l*0.07,w*0.05,3,w*0.026);F.box(-w*0.2,w*0.2,-l*0.02,-l*0.01,w*0.05,w*0.056,Cg.dk);for(const e of[-1,1]){const D=G.sd(e,w*0.58);dsBits(D,l*0.62,l*1.02,w*0.12,w*0.62,6+lv,21+e,w,Cg);D.ring(D.ci(l*0.82,w*0.36,w*0.16,18),D.ci(l*0.82,w*0.36,w*0.1,18),-0.01,w*0.06,g2);D.poly(D.ci(l*0.82,w*0.36,w*0.1,16),-0.01,w*0.02,DK);}}
    for(const e of[-1,1]){const D=G.sd(e,w*0.48);dsBits(D,-w*0.3,l*0.46,-w*0.2,w*0.36,8+lv,31+e,w,C);D.pan(l*0.06,l*0.26,-w*0.1,w*0.16,w*0.04,-0.02,w*0.05,e>0?BTM.or:C.hi,null,0.93);D.bolts(l*0.09,w*0.1,l*0.23,w*0.1,w*0.05,2,w*0.028);}
    btMech(G,l*0.16,l*0.96,-w*0.42,w*0.34,w,15,4);}
  else{ // 絵 1353：継ぎ目のない、ゆるく前へ反った丸い甲殻。赤い印、外に灰色の器具と管
    const E=tbPod(G,[[-w*0.6,w*0.3,w*0.08,w*0.3],[-w*0.5,w*0.5,w*0.12,w*0.5],[-w*0.2,w*0.62,w*0.2,w*0.64],[l*0.3,w*0.64,w*0.32,w*0.64],[l*0.6,w*0.62,w*0.34,w*0.58],[l*0.86,w*0.56,w*0.26,w*0.52],[l+w*0.16,w*0.44,w*0.16,w*0.42],[l+w*0.36,w*0.24,w*0.12,w*0.22]],C.c,0.9,32);
    E.line(PI*0.28,-w*0.3,l*0.9,'#6a5430');E.line(PI*0.78,-w*0.2,l*0.5,'#6a5430');E.seam(l*0.66,0,PI,'#6a5430');
    {const K=E.at(l*0.62,PI*0.5);K.pan(-w*0.26,w*0.26,-w*0.06,w*0.06,w*0.02,-0.02,w*0.02,'#c44a3a');}{const K=E.at(l*0.78,PI*0.44);K.frame(-w*0.12,w*0.12,-w*0.1,w*0.1,w*0.03,w*0.03,-0.02,w*0.03,'#c44a3a');}{const K=E.at(l*0.1,PI*0.5);for(const u of[-0.2,0,0.2])tbHole(K,u*w,0,w*0.045,C.lo);K.grip(-w*0.2,w*0.24,w*0.2,w*0.24,0,w*0.12,w*0.03,C.lo);}
    for(const a of[0,PI]){const K=E.at(l*0.22,a);K.pan(-w*0.22,w*0.22,-w*0.34,w*0.34,w*0.08,-0.04,w*0.06,BTM.b3,null,0.92);K.pan(-w*0.14,w*0.14,-w*0.1,w*0.24,w*0.04,w*0.06,w*0.14,BTM.b1);K.tube([[w*0.1,-w*0.3,w*0.06],[w*0.14,-w*0.5,w*0.12],[w*0.0,-w*0.9,w*0.04]],w*0.045,8,'#c44a3a');for(const v of[-0.28,0.29])K.bolt(-w*0.14,v*w,w*0.06,w*0.03);}
    tbBits(E,-w*0.3,l*0.95,0.2,PI-0.2,n,41,w*0.9,C,(x,a)=>x>l*0.5&&x<l*0.86&&Math.sin(a)>0.8);btMech(G,0,l*0.95,-w*0.42,w*0.36,w,25,4);}}
function btKnee(P,b,w,col,lv){const G=qdG(P),C=dsC(col),{GY,DK}=W4;
  if(b==='P'){btJoint(G,w*0.4,w*0.46,BTM.b1,BTM.b3,8);dsExt(G,[[-w*0.36,-w*0.2],[-w*0.42,-w*0.6],[-w*0.1,-w*0.82],[w*0.42,-w*0.72],[w*0.5,-w*0.3],[w*0.2,-w*0.1]],w*0.36,w*0.1,C.c);for(const e of[-1,1]){const K=G.sd(e,w*0.36);K.bolts(-w*0.2,-w*0.6,w*0.3,-w*0.6,0,3,w*0.03);tbHole(K,w*0.1,-w*0.38,w*0.08,C.lo);}}// 後ろへ張り出すかかとのような塊
  else if(b==='Q'){btJoint(G,w*0.4,w*0.44,BTM.b2,BTM.b3,10);}
  else{btJoint(G,w*0.4,w*0.44,BTM.b3,C.c,8);const E=tbPod(G,[[-w*0.34,w*0.2,-w*0.44,w*0.16],[-w*0.2,w*0.34,-w*0.46,w*0.3],[w*0.2,w*0.36,-w*0.46,w*0.32],[w*0.46,w*0.22,-w*0.4,w*0.2]],C.c,0.9,24);tbBits(E,-w*0.1,w*0.3,Math.PI,Math.PI*2,6,3,w*0.8,C);}}
function btShin(P,b,l,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY}=W4,PI=Math.PI;
  if(b==='P'){ // 角の丸い平たいすね。上は青灰の枠、下はしに二つの穴
    G.hu([[l*0.02,w*0.4,-w*0.4,w*0.42],[l*0.3,w*0.42,-w*0.36,w*0.46]],w*0.1,w*0.08,BTM.b1);{const F=G.tp(w*0.45);F.frame(l*0.06,l*0.24,-w*0.26,w*0.26,w*0.05,w*0.06,-0.02,w*0.06,BTM.b3);F.pan(l*0.1,l*0.2,-w*0.18,w*0.18,w*0.03,-0.02,w*0.02,DK);}
    dsExt(G,[[l*0.2,w*0.3],[l*0.26,w*0.6],[l*0.4,w*0.66],[l*0.94,w*0.5],[l*1.02,w*0.28],[l*1.0,-w*0.16],[l*0.86,-w*0.4],[l*0.34,-w*0.62],[l*0.22,-w*0.4]],w*0.5,w*0.15,C.c);
    const F=G.fc([l*0.4,w*0.662,0],[0,0,1],[-l*0.54,w*0.16,0],[0.1,1,0]);F.bolts(-w*0.34,-l*0.02,w*0.34,-l*0.02,0,4,w*0.03);F.box(-w*0.36,w*0.36,-l*0.06,-l*0.054,0,0.005,C.dk);F.box(-w*0.36,w*0.36,-l*0.4,-l*0.394,0,0.005,C.dk);dsBits(F,-w*0.3,w*0.3,-l*0.36,-l*0.1,8+lv,61,w,C);for(const e of[-1,1])tbHole(F,e*w*0.2,-l*0.47,w*0.085,C.lo);
    for(const e of[-1,1]){const K=G.sd(e,w*0.5);K.pan(l*0.36,l*0.66,-w*0.26,w*0.36,w*0.1,-0.02,w*0.05,C.hi,null,0.95);dsBits(K,l*0.4,l*0.62,-w*0.2,w*0.3,5+lv,71+e,w,C);K.ring(K.ci(l*0.84,w*0.04,w*0.17,18),K.ci(l*0.84,w*0.04,w*0.11,18),-0.01,w*0.07,C.lo);K.poly(K.ci(l*0.84,w*0.04,w*0.11,16),-0.01,w*0.03,BTM.b1);for(const u of[0.7,0.74])K.box(l*u,l*u+0.012,-w*0.2,w*0.3,0,0.005,C.dk);}
    btMech(G,l*0.26,l*0.86,-w*0.6,w*0.3,w,35,3);}
  else if(b==='Q'){ // 緑の先細りの長い箱。上が広く、横の継ぎ目と小さな灰の留め具、裏に茶色の当て板2枚
    const gn=BTM.gn,Cg=dsC(gn);dsExt(G,[[l*0.06,w*0.3],[l*0.1,w*0.6],[l*0.2,w*0.66],[l*0.92,w*0.4],[l*1.0,w*0.2],[l*0.98,-w*0.18],[l*0.3,-w*0.4],[l*0.1,-w*0.3]],w*0.46,w*0.12,gn);
    const F=G.fc([l*0.2,w*0.662,0],[0,0,1],[-l*0.72,w*0.26,0],[0.1,1,0]);for(let q=0;q<8;q++)F.box(-w*0.38,w*0.38,-l*(0.05+q*0.085),-l*(0.05+q*0.085)+0.008,0,0.005,Cg.dk);for(let q=0;q<4;q++)for(const e of[-1,1])F.bolt(e*w*0.34,-l*(0.09+q*0.17),0,w*0.026);F.pan(-w*0.16,w*0.16,-l*0.2,-l*0.07,w*0.04,-0.01,w*0.04,Cg.hi,null,0.93);F.pan(-w*0.14,w*0.14,l*0.0,l*0.06,w*0.03,-0.01,w*0.06,BTM.or);
    for(const e of[-1,1]){const K=G.sd(e,w*0.46);for(const [u,v] of[[0.36,0.18],[0.54,0.12]]){K.pan(l*u-w*0.1,l*u+w*0.1,w*v-w*0.13,w*v+w*0.13,w*0.03,-0.01,w*0.07,BTM.b3);K.pan(l*u-w*0.06,l*u+w*0.06,w*v-w*0.09,w*v+w*0.09,w*0.02,w*0.07,w*0.1,'#d4dce0');}dsBits(K,l*0.14,l*0.9,-w*0.1,w*0.3,8+lv,81+e,w,Cg);K.frame(l*0.78,l*0.94,-w*0.12,w*0.16,w*0.05,w*0.05,-0.01,w*0.06,BTM.or);K.pan(l*0.8,l*0.92,-w*0.07,w*0.11,w*0.02,-0.01,w*0.02,DK);
      G.cy([l*0.36,-w*0.5,e*w*0.2],[l*0.94,-w*0.2,e*w*0.2],w*0.07,'#c8d0d8',10);G.cy([l*0.3,-w*0.54,e*w*0.2],[l*0.56,-w*0.4,e*w*0.2],w*0.1,BTM.b1,12);}
    // 裏の当て板：丸い長い板が2段
    for(const [a,y,c] of[[-0.12,-0.62,BTM.o2],[0.06,-0.92,BTM.or]]){const D=dsC(c);G.hu([[l*a,w*0.3,w*(y-0.1),w*(y+0.1)],[l*a+w*0.08,w*0.4,w*(y-0.15),w*(y+0.15)],[l*(a+0.3),w*0.4,w*(y-0.15)+w*0.12,w*(y+0.15)+w*0.12],[l*(a+0.36),w*0.3,w*(y-0.08)+w*0.14,w*(y+0.1)+w*0.14]],w*0.12,w*0.1,c);for(const e of[-1,1]){const K=G.sd(e,w*0.4);K.bolts(l*(a+0.06),w*y+w*0.02,l*(a+0.28),w*y+w*0.1,0,4,w*0.035);}}
    G.hu([[l*0.02,w*0.2,-w*0.84,-w*0.2],[l*0.2,w*0.2,-w*0.84,-w*0.2]],w*0.06,w*0.05,BTM.b2);}
  else{ // 丸い塊を二つ重ねた太いすね。間に灰色の機械、裏へふくらむ
    const A=tbPod(G,[[l*0.06,w*0.26,w*0.2,w*0.2],[l*0.1,w*0.42,w*0.18,w*0.36],[l*0.24,w*0.5,w*0.14,w*0.46],[l*0.38,w*0.46,w*0.1,w*0.4],[l*0.46,w*0.3,w*0.08,w*0.26]],BTM.b3,0.85,26),B=tbPod(G,[[l*0.42,w*0.3,w*0.08,w*0.3],[l*0.46,w*0.48,w*0.06,w*0.5],[l*0.58,w*0.58,w*0.0,w*0.64],[l*0.76,w*0.58,-w*0.04,w*0.62],[l*0.92,w*0.48,w*0.0,w*0.48],[l*1.0,w*0.3,w*0.04,w*0.3]],C.c,0.82,30);
    const Cb=dsC(BTM.b3);tbBits(A,l*0.12,l*0.4,0,PI,6+lv,91,w*0.8,Cb);B.seam(l*0.68,0,PI*2,'#6a5430');for(const a of[0.2,0.8])B.line(PI*a,l*0.5,l*0.94,'#6a5430');tbBits(B,l*0.5,l*0.94,0,PI*2,14+lv*2,93,w*0.9,C);{const K=B.at(l*0.6,PI/2);K.frame(-w*0.2,w*0.2,-w*0.16,w*0.16,w*0.05,w*0.06,-0.02,w*0.07,C.hi);K.pan(-w*0.15,w*0.15,-w*0.11,w*0.11,w*0.03,-0.02,w*0.02,DK);K.pan(-w*0.06,w*0.06,-w*0.07,w*0.07,w*0.02,w*0.02,w*0.06,BTM.b3);const J=B.at(l*0.84,PI/2);J.pan(-w*0.1,w*0.1,-w*0.03,w*0.03,w*0.01,-0.02,w*0.02,'#c44a3a');}
    for(const e of[-1,1]){G.cy([l*0.36,w*0.0,e*w*0.3],[l*0.36,w*0.0,e*w*0.54],w*0.18,C.hi,18);G.cy([l*0.36,w*0.0,e*w*0.54],[l*0.36,w*0.0,e*w*0.6],w*0.1,BTM.b2,14);G.tb([[l*0.04,-w*0.2,e*w*0.34],[l*0.3,-w*0.66,e*w*0.36],[l*0.6,-w*0.66,e*w*0.4]],w*0.07,w*0.2,BTM.b1,9);G.tb([[l*0.06,w*0.3,e*w*0.36],[l*0.24,w*0.3,e*w*0.6],[l*0.5,w*0.3,e*w*0.5]],w*0.035,w*0.14,'#c44a3a',7);}
    btMech(G,l*0.04,l*0.5,-w*0.16,w*0.28,w,45,3);}}
// 真ん中の節（ひざの後ろへ折れる短い節）：むき出しの機械の芯に、形ごとの当て板
function btMid(P,b,l,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY}=W4,c1=b==='R'?BTM.b3:BTM.b1;
  G.hu([[-w*0.1,w*0.3,-w*0.3,w*0.3],[l*0.3,w*0.34,-w*0.36,w*0.36],[l*0.7,w*0.34,-w*0.36,w*0.36],[l+w*0.1,w*0.3,-w*0.3,w*0.3]],w*0.12,w*0.1,BTM.b2);
  for(const e of[-1,1]){G.cy([l*0.02,-w*0.36,e*w*0.2],[l*0.6,-w*0.42,e*w*0.2],w*0.11,c1,12);G.cy([l*0.55,-w*0.42,e*w*0.2],[l*0.98,-w*0.36,e*w*0.2],w*0.065,GY,10);
    const K=G.sd(e,w*0.34);K.pan(l*0.16,l*0.84,-w*0.22,w*0.24,w*0.08,-0.02,w*0.08,c1,null,0.93);for(const u of[0.24,0.76])for(const v of[-0.14,0.16])K.bolt(l*u,w*v,w*0.08,w*0.032);K.pan(l*0.36,l*0.64,-w*0.1,w*0.13,w*0.03,w*0.08,w*0.13,b==='Q'?BTM.or:BTM.b3);
    G.tb([[-w*0.06,w*0.16,e*w*0.42],[l*0.4,w*0.44,e*w*0.5],[l*0.96,w*0.2,e*w*0.46]],w*0.04,w*0.2,e>0?(b==='R'?'#c44a3a':'#8a4a34'):DK,8);}
  if(b==='P'){ // 絵 1350：青灰の塊に黒い四角い窓、ひざの下から出る白い輪
    dsExt(G,[[l*0.1,w*0.2],[l*0.16,w*0.5],[l*0.62,w*0.54],[l*0.8,w*0.3],[l*0.7,w*0.1]],w*0.3,w*0.08,BTM.b1);const F=G.tp(w*0.53);F.frame(l*0.22,l*0.56,-w*0.2,w*0.2,w*0.04,w*0.05,-0.03,w*0.05,BTM.b3);F.pan(l*0.26,l*0.52,-w*0.15,w*0.15,w*0.02,-0.03,w*0.01,DK);}
  else if(b==='Q'){ // 絵 1351：ひざの下の茶色い板と、細い筒が何本も並ぶ機械
    dsExt(G,[[-w*0.02,w*0.34],[w*0.02,w*0.56],[l*0.34,w*0.6],[l*0.44,w*0.4],[l*0.36,w*0.28]],w*0.48,w*0.08,BTM.o2);const F=G.tp(w*0.59);F.bolts(l*0.16,-w*0.36,l*0.16,w*0.36,0,4,w*0.035);
    for(const z of[-0.3,-0.1,0.1,0.3]){G.cy([l*0.4,w*0.34,z*w],[l*0.92,w*0.34,z*w],w*0.075,z*z>0.05?BTM.b3:GY,10);G.cy([l*0.6,w*0.34,z*w],[l*0.68,w*0.34,z*w],w*0.1,BTM.b1,10);}}
  else{ // 絵 1353：丸い黄土の殻と、はみ出す灰色の筒、赤い印
    const E=tbPod(G,[[-w*0.04,w*0.3,w*0.18,w*0.2],[l*0.08,w*0.48,w*0.16,w*0.36],[l*0.36,w*0.54,w*0.14,w*0.44],[l*0.64,w*0.46,w*0.12,w*0.36],[l*0.74,w*0.28,w*0.1,w*0.22]],C.c,0.85,26);tbBits(E,l*0.06,l*0.66,0.1,Math.PI-0.1,6+lv,55,w*0.8,C);
    for(const e of[-1,1]){const K=E.at(l*0.34,e>0?0.12:Math.PI-0.12);K.ring(K.ci(0,0,w*0.16,18),K.ci(0,0,w*0.1,18),-0.03,w*0.1,BTM.b3);K.poly(K.ci(0,0,w*0.1,16),-0.03,w*0.04,BTM.b2);}{const K=E.at(l*0.4,Math.PI/2);K.pan(-w*0.16,w*0.16,-w*0.03,w*0.03,w*0.01,-0.02,w*0.02,'#c44a3a');}}}
function btFoot(P,b,q,fh,col,lv){const G=qdG(P),C=dsC(col),{DK,GY}=W4;
  if(b==='P'){ // 前後に割れた四角い塊の足：前に2つ、後ろに2つ
    G.hu([[-q*0.5,q*0.42,-fh*0.5,fh*0.1],[q*0.5,q*0.42,-fh*0.5,fh*0.1]],q*0.1,q*0.08,BTM.b1);for(const e of[-1,1])btFC(G,e,q,fh);
    for(const [x0,x1,z,hz,h] of[[0.35,1.35,0.46,0.4,0.96],[0.35,1.35,-0.46,0.4,0.96],[-1.15,-0.35,0.42,0.38,0.86],[-1.15,-0.35,-0.42,0.38,0.86]]){const s=x0>0?1:-1,a=s>0?x0:x1,c=s>0?x1:x0,y1=-fh+fh*h;dsExt(G,[[q*a,-fh],[q*a,y1+fh*0.12],[q*(a+(c-a)*0.5),y1+fh*0.1],[q*(c-s*0.14),y1-fh*0.2],[q*c,y1-fh*0.46],[q*c,-fh]],q*hz,q*0.07,C.c,q*z);const K=G.fc([q*c,-fh*0.72,q*z],[0,0,s],[0,1,0],[s,0,0]);K.pan(-q*0.24,q*0.24,-fh*0.14,fh*0.12,q*0.03,-0.02,q*0.05,C.hi);K.bolts(-q*0.16,0,q*0.16,0,q*0.05,2,q*0.04);const e=Math.sign(z),D=G.sd(e,q*(Math.abs(z)+hz));const m=q*(a+c)/2;D.pan(m-q*0.22,m+q*0.22,-fh*0.82,-fh*0.34,q*0.04,-0.01,q*0.05,C.hi,null,0.93);D.bolts(m-q*0.14,-fh*0.58,m+q*0.14,-fh*0.58,q*0.05,2,q*0.04);const T=G.tp(y1+fh*0.1);T.pan(q*a+s*q*0.04,q*a+s*q*0.36,q*z-q*0.2,q*z+q*0.2,q*0.04,-fh*0.06,fh*0.04,BTM.b3);}
    G.cy([0,-fh*0.5,-q*0.8],[0,-fh*0.5,q*0.8],q*0.16,BTM.b3,14);}
  else if(b==='Q'){ // 桃紫の角ばった甲、青灰の丸窓のつま先、裏へ張る細い骨のかかと
    const pu=dsC(BTM.pu),bu=dsC(BTM.bu);dsExt(G,[[-q*0.6,-fh*0.94],[-q*0.56,fh*0.0],[-q*0.2,fh*0.2],[q*0.5,fh*0.1],[q*0.86,-fh*0.3],[q*0.9,-fh*0.94]],q*0.62,q*0.12,pu.c);dsExt(G,[[q*0.7,-fh],[q*0.72,-fh*0.4],[q*0.96,-fh*0.36],[q*1.3,-fh*0.56],[q*1.4,-fh]],q*0.66,q*0.09,bu.c);G.hu([[-q*0.7,q*0.66,-fh,-fh*0.84],[q*0.8,q*0.7,-fh,-fh*0.84]],q*0.04,q*0.04,bu.lo);
    const F=G.fc([q*1.35,-fh*0.78,0],[0,0,1],[-0.1*q,fh*0.44,0],[1,0.2,0]);F.ring(F.ci(0,0,q*0.2,18),F.ci(0,0,q*0.13,18),-0.04,q*0.07,bu.hi);F.poly(F.ci(0,0,q*0.13,16),-0.04,q*0.02,'#26303c');for(const e of[-1,1])F.bolt(e*q*0.44,0,0,q*0.045);
    for(const e of[-1,1]){const K=G.sd(e,q*0.62);K.pan(-q*0.36,q*0.1,-fh*0.66,-fh*0.1,q*0.05,-0.02,q*0.06,BTM.or,null,0.94);K.bolts(-q*0.28,-fh*0.2,q*0.02,-fh*0.2,q*0.06,2,q*0.035);tbHole(K,q*0.4,-fh*0.4,q*0.1,pu.lo);K.bolts(-q*0.5,-fh*0.78,q*0.6,-fh*0.78,0,5,q*0.035);G.tb([[-q*0.3,-fh*0.1,e*q*0.4],[-q*1.1,-fh*0.4,e*q*0.5],[-q*1.4,-fh*0.94,e*q*0.56]],q*0.08,q*0.2,BTM.b3,9);G.hu([[-q*1.62,q*0.14,-fh,-fh*0.82],[-q*1.2,q*0.16,-fh,-fh*0.82]],q*0.04,q*0.04,BTM.b1,e*q*0.56);}
    G.cy([-q*1.1,-fh*0.4,-q*0.56],[-q*1.1,-fh*0.4,q*0.56],q*0.09,BTM.b1,12);{const T=G.tp(fh*0.14);T.pan(-q*0.1,q*0.4,-q*0.34,q*0.34,q*0.06,-0.06,q*0.04,pu.hi);}}
  else{ // 灰色の石のような指3本と、甲の丸い殻・後ろの指
    const g1='#a8a49c',g2='#8c8a88',toe=(a,d,wd,ln,h,c)=>{const ca=Math.cos(a),sa=Math.sin(a),M=(x,y,z)=>[ca*(d+x)-sa*z,y,sa*(d+x)+ca*z],pts=[[-ln*0.5,wd*0.74,h*0.8],[-ln*0.3,wd,h],[ln*0.14,wd*1.02,h*0.92],[ln*0.4,wd*0.84,h*0.6],[ln*0.5,wd*0.5,h*0.3]];skin(G.out,M,pts.map(([x,ww,hh])=>rsec(x,-ww,ww,-fh,-fh+hh,ww*0.5,ww*0.16).map(([p,r,s])=>[p,s,r])),c);const K=pkit((u,v,o)=>M(u,-fh+h*0.95+o,v),G.out);K.box(-ln*0.06,-ln*0.04,-wd*0.8,wd*0.8,-0.03,0.012,'#5a5856');for(const v of[-0.4,0.4])K.bolt(-ln*0.22,v*wd,0,q*0.04);K.pan(ln*0.0,ln*0.14,-wd*0.1,wd*0.1,0.01,-0.03,0.014,'#c44a3a');};
    for(const [a,d,wd,ln,h] of[[0,0.95,0.3,1.15,0.86],[0.62,0.95,0.27,1.0,0.78],[-0.62,0.95,0.27,1.0,0.78],[2.6,0.8,0.25,0.9,0.7],[-2.6,0.8,0.25,0.9,0.7]])toe(a,d*q,wd*q,ln*q,h*fh,Math.abs(a)>2||!a?g1:g2);
    const E=tbPod(G,[[-q*0.66,q*0.3,-fh*0.36,fh*0.3],[-q*0.5,q*0.5,-fh*0.3,fh*0.5],[q*0.1,q*0.6,-fh*0.26,fh*0.56],[q*0.6,q*0.46,-fh*0.34,fh*0.4],[q*0.8,q*0.24,-fh*0.4,fh*0.2]],C.c,0.85,26);tbBits(E,-q*0.4,q*0.6,0.2,2.9,8+lv,17,q*0.9,C);for(const e of[-1,1]){G.cy([0,-fh*0.1,e*q*0.4],[0,-fh*0.1,e*q*0.7],q*0.2,BTM.b3,16);G.cy([0,-fh*0.1,e*q*0.7],[0,-fh*0.1,e*q*0.75],q*0.1,BTM.b2,12);}}}
function btFC(G,e,q,fh){const K=G.sd(e,q*0.42);K.pan(-q*0.24,q*0.24,-fh*0.4,0,q*0.04,-0.01,q*0.06,BTM.b3);K.bolts(-q*0.16,-fh*0.2,q*0.16,-fh*0.2,q*0.06,2,q*0.04);}
function btHip(P,b,w,col,lv){const G=qdG(P),C=dsC(col),c=b==='Q'?BTM.or:C.c;btJoint(G,w*0.42,w*0.6,c,b==='P'?BTM.b1:C.hi,10);for(const q of[-0.36,-0.12,0.12,0.36])G.cy([0,0,w*(q-0.05)],[0,0,w*(q+0.05)],w*0.5,q*q<0.1?BTM.b1:BTM.b3,22);G.tb([[-w*0.2,-w*0.4,-w*0.5],[-w*0.5,-w*0.5,-w*0.7],[-w*0.3,w*0.1,-w*0.9]],w*0.05,w*0.2,W4.DK,7);}
{const _b=bipMeshes;bipMeshes=function(G){const M=_b(G),T=G.T;if(!T.btx||M.b9)return M;M.b9=1;const {len,w}=G,b=T.bip,col=T.col,lv=G.c.sz,set=(k,fn)=>{const P=[];fn(P);if(M[k]&&M[k].tri)freeMesh(M[k]);M[k]=fillMesh(mkMesh(),P,{});};
  set('s0',P=>btThigh(P,b,len[0],w[0],col,lv));set('j1',P=>btKnee(P,b,w[1]*1.05,col,lv));set('jk',P=>btJoint(qdG(P),w[1]*0.44,w[0]*(b==='Q'?0.5:0.6),b==='R'?BTM.b3:b==='Q'?BTM.or:BTM.b1,b==='R'?dsC(col).c:BTM.b3,10));set('sm',P=>btMid(P,b,G.lm,w[1],col,lv));set('s1',P=>btShin(P,b,len[1],w[1],col,lv));set('foot',P=>btFoot(P,b,w[2],T.fh*G.f,col,lv));set('hip',P=>btHip(P,b,w[0],col,lv));
  set('j2',P=>btJoint(qdG(P),w[1]*0.3,w[1]*0.4,b==='Q'?BTM.or:b==='P'?BTM.b1:BTM.b3,b==='R'?dsC(col).c:BTM.b3,8));
  set('s2',P=>{const g=qdG(P),q=w[2],l=len[2],c=b==='Q'?BTM.o2:BTM.b1;g.hu([[-q*0.1,q*0.34,-q*0.36,q*0.36],[l,q*0.36,-q*0.4,q*0.4]],q*0.1,q*0.1,c);for(const e of[-1,1]){g.cy([0,q*0.2,e*q*0.42],[l,q*0.26,e*q*0.42],q*0.1,W4.GY,10);g.sd(e,q*0.35).bolts(l*0.5,-q*0.26,l*0.5,q*0.1,0,2,q*0.04);}const F=g.tp(q*0.37);F.pan(l*0.06,l*0.8,-q*0.22,q*0.22,q*0.05,-0.02,q*0.07,dsC(col).c);});return M;};}
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=function(){let h=_o.apply(this,arguments);if(legMode())h=h.replace(/<button class="it[^"]*" data-legt="bt_pod"/,m=>SEP('二足（歩く戦車の絵その2）')+m);return h;};}

/* ---- その4 13〜16 腕の先端4種類（「足回り」→「腕」。ARMK の名前。大きさ・向き・塗装は今までの先端と同じ） ---- */
Object.assign(ARMK,{hookarm:{n:'曲がった腕の鉤の手',sm:'近接・つかむ'},hand5:{n:'五本指の手',sm:'近接・つかむ'},fist:{n:'籠手の拳',sm:'近接・なぐる'},tubes:{n:'三連の筒',sm:'重火器'}});
// 並び：ハサミや武器・道具と同じ「腕の先端」の中で、武器は武器の隣、手はハサミの隣（作者の指示 2026-12-19）
{const o=Object.assign({},ARMK),ks=['gatling','cannon','missile','tubes','claw','hookarm','hand5','fist'];for(const k in o)delete ARMK[k];for(const k of ks.concat(Object.keys(o).filter(k=>!ks.includes(k))))ARMK[k]=o[k];}
ARMWK.add('tubes');WSTAT.arm_tubes=WSTAT.arm_missile;
// 1本の指：節を順に曲げてつなぐ。o＝根元[x,y,z]、a0＝最初の向き、bend＝節ごとの曲がり（度）、L＝節の長さ、r＝太さ
function txFinger(G,o,a0,bend,L,r,c1,c2,tipc){const {DK,GY}=W4;let x=o[0],y=o[1],a=a0*Math.PI/180;const z=o[2];for(let i=0;i<L.length;i++){const ca=Math.cos(a),sa=Math.sin(a),k=1-i*0.1,R=r*k,l=L[i],M=(u,v,w)=>G.M(x+ca*u-sa*v,y+sa*u+ca*v,z+w),last=i===L.length-1;
    G.cy([x,y,z-R*1.02],[x,y,z+R*1.02],R*0.74,c2,14);for(const e of[-1,1])G.cy([x,y,z+e*R*1.02],[x,y,z+e*R*1.14],R*0.34,GY,8);
    skin(G.out,M,[[R*0.3,0.72],[R*0.55,1],[l-R*0.75,last?0.86:0.96],[l-R*0.4,last?0.5:0.66]].map(([u,s])=>rsec(u,-R*0.86*s,R*0.86*s,-R*0.8*s,R*0.94*s,R*0.4*s,R*0.12)),last?tipc:c1);
    const K=pkit((u,v,d)=>M(u,R*0.94+d,v),G.out);if(!last){K.pan(R*0.8,l-R*1.0,-R*0.5,R*0.5,R*0.1,-R*0.1,R*0.16,shadeHex(c1,1.12));K.bolt(R*0.75,0,R*0.02,R*0.14);}else K.box(R*0.8,R*0.9,-R*0.6,R*0.6,-R*0.05,R*0.03,DK);
    G.tb([[0,0.9],[0.5,1.2],[1.1,0.9]].map(([t])=>{const u=R*0.2+(l-R*0.6)*t*0.9;return[x+ca*u+sa*R*0.9,y+sa*u-ca*R*0.9,z+R*0.5];}),R*0.11,0,DK,6);
    x+=ca*l;y+=sa*l;if(i<bend.length)a+=bend[i]*Math.PI/180;}return[x,y];}
function txWrist(G,c1,c2,r){G.cy([0,0,0],[0.14,0,0],r,c2,20);G.cy([0.14,0,0],[0.22,0,0],r*1.12,c1,20);for(let q=0;q<8;q++)G.cy([0.22,Math.cos(q*0.785)*r*0.9,Math.sin(q*0.785)*r*0.9],[0.25,Math.cos(q*0.785)*r*0.9,Math.sin(q*0.785)*r*0.9],r*0.09,W4.GY,6);G.cy([0.22,0,0],[0.36,0,0],r*0.8,W4.DK,16);}
function txTool(P,k,F,col,lv){const O=[],J=[],G=qdG(O),H=qdG(J),{DK,GY,BK,RD,AM}=W4,out={};let tip=2.4;
  if(k==='hookarm'){ // 絵 1350：外へ弓なりに曲がった橙の殻、内側に青灰の機械と白い管、先に鉤の指
    const or='#cf9c62',C=dsC(or),n=14,A=[],cyv=t=>0.5*Math.sin(Math.PI*t)-0.05;txWrist(G,or,BTM.b1,0.32);for(let q=0;q<=n;q++){const t=q/n,e=q===0||q===n?0.72:q===1||q===n-1?0.95:1;A.push([0.2+1.75*t,0.32*e,cyv(t)+0.02+0.1*(1-e),cyv(t)+0.36*e]);}G.hu(A,0.12,0.1,or);
    for(const t of[0.28,0.66]){const x=0.2+1.75*t;G.hu([-0.006,0.006].map(d=>[x+d,0.324,cyv(t)+0.016,cyv(t)+0.364]),0.12,0.1,'#4e3820');}
    for(const t of[0.14,0.46,0.82]){const x=0.2+1.75*t,s=(cyv(t+0.02)-cyv(t-0.02))/0.07,K=G.fc([x,cyv(t)+0.352,0],[1,s,0],[0,0,1],[-s,1,0]);dsBits(K,-0.11,0.11,-0.2,0.2,5+lv,Math.round(t*90),0.62,C);for(const v of[-0.24,0.24])K.bolts(-0.1,v,0.1,v,-0.006,3,0.022);for(const e of[-1,1]){const D=G.fc([x,cyv(t)+0.19,e*0.32],[1,s,0],[0,1,0],[0,0,e]);dsBits(D,-0.13,0.13,-0.08,0.1,3+lv,Math.round(t*70)+e,0.62,C);}}
    for(let q=0;q<7;q++){const t=0.1+q*0.13,x=0.2+1.75*t,y=cyv(t)-0.08;G.hu([[x-0.08,0.2,y-0.12,y+0.12],[x+0.08,0.2,y-0.12,y+0.12]],0.04,0.03,q%2?BTM.b1:BTM.b2);for(const e of[-1,1])G.sd(e,0.2).pan(x-0.04,x+0.04,y-0.07,y+0.05,0.02,0,0.04,q%2?DK:BTM.b3);}
    for(const e of[-1,1])G.tb([0,0.2,0.4,0.6,0.8,1].map(t=>[0.25+1.65*t,cyv(t)-0.19-0.02*Math.sin(t*9),e*0.12]),0.045,0.08,e>0?'#d4d4cc':BTM.b3,9);
    // 手：青灰の受けと、3本の鉤の指（上2本は動く）
    G.hu([[1.9,0.22,-0.22,0.2],[2.04,0.3,-0.26,0.24],[2.26,0.28,-0.22,0.2]],0.08,0.07,BTM.b1);G.sd(1,0.3).bolts(2.02,-0.1,2.2,-0.1,0,2,0.03);G.sd(-1,0.3).bolts(2.02,-0.1,2.2,-0.1,0,2,0.03);G.tp(0.23).pan(2.0,2.22,-0.16,0.16,0.04,-0.02,0.05,or);
    txFinger(G,[2.16,-0.2,0],-42,[40,38],[0.32,0.28,0.26],0.11,BTM.b3,BTM.b2,'#c8ccd0');for(const z of[-0.17,0.17])txFinger(H,[0,0,z],24,[-42,-46],[0.36,0.3,0.26],0.1,BTM.b3,BTM.b2,'#c8ccd0');out.jp=[2.24,0.08];tip=2.9;}
  else if(k==='hand5'){ // 絵 1351：緑の角ばった手。手の甲の板、節ごとに分かれた四本指と親指
    const gn=BTM.gn,g2=BTM.g2,C=dsC(gn);txWrist(G,BTM.or,BTM.b1,0.3);dsExt(G,[[0.3,-0.2],[0.32,0.2],[0.5,0.32],[0.96,0.3],[1.12,0.16],[1.1,-0.16],[0.9,-0.24],[0.5,-0.26]],0.42,0.09,gn);
    {const K=G.tp(0.315);K.pan(0.5,0.9,-0.28,0.28,0.06,-0.04,0.04,C.hi,null,0.94);K.bolts(0.56,-0.2,0.84,-0.2,0.04,3,0.024);K.bolts(0.56,0.2,0.84,0.2,0.04,3,0.024);K.box(0.6,0.8,-0.008,0.008,0.04,0.046,C.dk);K.pan(0.62,0.78,0.04,0.14,0.02,0.04,0.07,BTM.or);}
    for(const e of[-1,1]){const K=G.sd(e,0.42);K.pan(0.46,0.86,-0.14,0.18,0.05,-0.02,0.04,g2,null,0.93);dsBits(K,0.5,0.84,-0.1,0.14,4+lv,15+e,1,C);}
    G.hu([[0.4,0.3,-0.36,-0.2],[1.0,0.3,-0.36,-0.2]],0.06,0.05,DK);for(const z of[-0.2,0,0.2])G.tb([[0.3,-0.22,z],[0.6,-0.4,z],[1.0,-0.3,z]],0.035,0.1,BTM.b3,7);
    G.cy([1.12,0.04,-0.42],[1.12,0.04,0.42],0.1,BTM.b1,14);// 指の付け根の軸
    [[-0.315,0.94],[-0.105,1.06],[0.105,1.04],[0.315,0.86]].forEach(([z,s])=>txFinger(H,[0,0,z],6,[-34,-40],[0.36*s,0.28*s,0.24*s],0.095,gn,BTM.b2,g2));out.jp=[1.12,0.04];
    txFinger(G,[0.56,-0.24,0.4],-38,[30,24],[0.32,0.28,0.24],0.11,gn,BTM.b2,g2);G.cy([0.52,-0.2,0.28],[0.52,-0.2,0.5],0.13,BTM.b1,14);tip=2.0;}
  else if(k==='fist'){ // 絵 1353：太い籠手の腕と、握ったままの四角い指。灰色がかった黄色
    const c=shadeHex('#cdb684',0.98),C=dsC(c),g='#8c8e88',g2='#a8a690';txWrist(G,C.lo,BTM.b1,0.32);const E=tbPod(G,[[0.24,0.28,0,0.28],[0.34,0.4,0.02,0.42],[0.7,0.46,0.04,0.5],[1.0,0.42,0.03,0.46],[1.14,0.34,0.0,0.38]],C.c,0.8,28);E.seam(0.78,0,6.283,'#5e5234');tbBits(E,0.36,1.06,0.2,2.9,10+lv*2,7,0.9,C);tbBits(E,0.4,1.0,3.3,6.1,6,9,0.9,C);
    {const K=E.at(0.62,1.57);K.pan(-0.22,0.22,-0.16,0.16,0.06,-0.04,0.06,C.hi,null,0.92);K.bolts(-0.15,0.1,0.15,0.1,0.06,3,0.026);K.pan(-0.08,0.08,-0.08,0.02,0.02,0.06,0.1,BTM.b1);}
    for(const e of[-1,1]){const K=E.at(0.58,e>0?0.0:3.1416);K.ring(K.ci(0,0,0.17,20),K.ci(0,0,0.11,20),-0.04,0.06,g);K.poly(K.ci(0,0,0.11,18),-0.04,0.03,DK);G.tb([[0.3,-0.2,e*0.36],[0.7,-0.4,e*0.4],[1.2,-0.3,e*0.3]],0.04,0.14,e>0?'#c44a3a':BTM.b1,8);}
    G.hu([[1.08,0.34,-0.34,0.3],[1.2,0.42,-0.38,0.36],[1.46,0.42,-0.38,0.36],[1.56,0.38,-0.34,0.28]],0.1,0.08,g2);G.tp(0.365).pan(1.2,1.46,-0.32,0.32,0.05,-0.02,0.05,C.c,null,0.94);G.tp(0.415).bolts(1.33,-0.24,1.33,0.24,0,4,0.03);
    for(let q=0;q<4;q++){const z=-0.315+q*0.21,o=[0,0.04,0.03,-0.03][q];dsExt(G,[[1.46,0.3],[1.6,0.34],[1.82+o,0.22],[1.86+o,0.02],[1.78+o,-0.06],[1.46,-0.04]],0.095,0.03,q%2?C.c:C.hi,z);dsExt(G,[[1.5,-0.07],[1.82+o,-0.07],[1.84+o,-0.28],[1.74+o,-0.38],[1.46,-0.36]],0.09,0.028,g2,z);dsExt(G,[[1.3,-0.36],[1.66,-0.4],[1.64,-0.5],[1.3,-0.48]],0.08,0.025,g,z);const K=G.fc([1.855+o,0.12,z],[0,0,1],[0,1,0],[1,0,0]);K.bolt(0,0.0,-0.02,0.032);const T=G.fc([1.72,0.285,z],[0,0,1],[0.22,-0.12,0],[0.4,1,0]);T.pan(-0.06,0.06,-0.08,0.06,0.02,-0.02,0.03,g);}
    dsExt(G,[[1.22,0.02],[1.3,0.14],[1.6,0.04],[1.8,-0.12],[1.74,-0.24],[1.5,-0.2],[1.24,-0.14]],0.1,0.03,C.c,0.5);G.sd(1,0.6).bolt(1.36,-0.02,0,0.04);G.sd(1,0.6).bolt(1.62,-0.1,0,0.03);tip=1.9;}
  else{ // tubes 絵 1351 の左腕：青灰の長い筒3本を、緑の枠と帯でたばねる
    const gn=BTM.gn,C=dsC(gn),tb='#94a0b4',t2='#6c7890';txWrist(G,BTM.or,BTM.b1,0.32);G.hu([[0.3,0.3,-0.36,0.3],[0.46,0.4,-0.44,0.42],[0.66,0.4,-0.44,0.42]],0.1,0.08,gn);for(const e of[-1,1]){const K=G.sd(e,0.4);K.pan(0.46,0.64,-0.26,0.26,0.04,-0.02,0.05,C.hi);K.bolts(0.55,-0.2,0.55,0.2,0.05,3,0.028);}
    for(const [y,z,x1] of[[0.22,0,2.5],[-0.16,0.22,2.34],[-0.16,-0.22,2.34]]){const r=0.2;G.cy([0.6,y,z],[x1-0.1,y,z],r,tb,22);G.cy([x1-0.1,y,z],[x1,y,z],r*1.1,t2,22);const K=G.fr(x1);K.poly(K.ci(z,y,r*0.86,20),-0.02,0.006,BK);K.ring(K.ci(z,y,r*0.6,18),K.ci(z,y,r*0.48,18),-0.02,0.012,t2);K.poly(K.ci(z,y,r*0.36,14),-0.02,0.016,'#c86a3a');for(const x of[0.78,1.42,x1-0.3])G.cy([x-0.02,y,z],[x+0.02,y,z],r*1.05,t2,22);for(const x of[0.98,1.2,1.62,1.84]){const N=norm([0,y,z*1.4+1e-3]),Q=G.fc([x,y+N[1]*r,z+N[2]*r],[1,0,0],v3.cross(N,[1,0,0]),N);Q.pan(-0.06,0.06,-0.04,0.04,0.015,-0.02,0.02,x<1.5?t2:'#c4ccd4');Q.bolt(0,0,0.02,0.02);}}
    // 緑の帯3つと、つなぐ縦の棒
    for(const x of[0.9,1.52,2.06]){const R=0.5;for(let q=0;q<6;q++){const a=q*1.0472+0.5236,b=a+1.0472,p=[Math.cos(a)*R,Math.sin(a)*R],u=[Math.cos(b)*R,Math.sin(b)*R],m=[(p[0]+u[0])/2,(p[1]+u[1])/2];skin(G.out,G.M,[[p,0],[u,0]].map(([w])=>{const k=0.86;return[[x-0.06,w[1],w[0]],[x+0.06,w[1],w[0]],[x+0.06,w[1]*k,w[0]*k],[x-0.06,w[1]*k,w[0]*k]];}),q%2?C.hi:gn);const N=norm([0,m[1],m[0]]),K=G.fc([x,m[1],m[0]],[1,0,0],v3.cross(N,[1,0,0]),N);K.bolt(0,0,0,0.026);}}
    for(const a of[0.5236,2.618,4.712]){const y=Math.sin(a)*0.46,z=Math.cos(a)*0.46;G.tb([[0.6,y,z],[2.12,y,z]],0.045,0,C.lo,9);}
    G.cam(1.5,0.44,0.0,0.16,0.14,0.3,BTM.or,'#3a78dc');for(const e of[-1,1])G.tb([[0.4,0.3,e*0.2],[0.7,0.52,e*0.3],[1.0,0.44,e*0.34]],0.035,0.1,e>0?'#8a4a34':DK,7);tip=2.5;}
  P.push(...clawScale(O,F));if(J.length){out.jaw=clawScale(J,F);out.jp=out.jp.map(v=>v*F);}out.tip=tip*F;return out;}
{const _a=armTool2,TX=new Set(['hookarm','hand5','fist','tubes']);armTool2=function(P,k,F,col,lv){return TX.has(k)?txTool(P,k,F,col,lv):_a.apply(this,arguments);};}

/* ---- その4 17〜22 面に付ける物6種類（仕組みは SPG・SPB と同じ。大きさは小・中・大） ---- */
Object.assign(SPG,{
  dc:{tab:'付属品',n:'丸い円盤の列',z:[[0.5,1.3,0.2],[0.8,2.1,0.3],[1.3,3.2,0.44]],k:{dc_three:'三つの円盤の列'}},
  gr:{tab:'壁の装甲',n:'十連の擲弾箱',z:[[0.5,1.1,0.2],[0.86,1.9,0.32],[1.4,3.0,0.48]],k:{gr_ten:'十連の擲弾箱'}},
  bp:{tab:'ケースの棚',n:'大きな板荷',z:[[0.7,1.2,0.26],[1.1,2.0,0.4],[1.8,3.1,0.6]],k:{bp_slab:'取っ手付きの板荷'}},
  cn:{tab:'付属品',n:'丸い缶と手すり管',z:[[1.2,0.6,0.34],[2.1,1.0,0.54],[3.4,1.5,0.8]],k:{cn_rail:'丸い缶と手すり管'}},
  th:{tab:'壁のパーツ',n:'太い推進筒',z:[[1.0,0.9,0.4],[1.8,1.5,0.64],[2.9,2.3,0.96]],k:{th_duct:'折れた太い推進筒'}},
  rm:{tab:'壁のパーツ',n:'赤い二つ目の機械箱',z:[[0.9,0.6,0.28],[1.6,1.05,0.44],[2.6,1.6,0.66]],k:{rm_eyes:'赤い二つ目の機械箱'}}});
{const hid=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:false,writable:true,configurable:true}),WT={dc:0.12,gr:0.3,bp:0.3,cn:0.2,th:0.35,rm:0.25};for(const g in WT){SPSEL[g]='m';for(const [k,n] of Object.entries(SPG[g].k)){SPN[k]=n;SPOF[k]=g;hid(ATTS,'sp_'+k,{name:n,band:'mid',wt:WT[g]});hid(EDGET,'tAtt_sp_'+k,{name:n,layer:'att',st:'sp_'+k,tabs:[],ext:1});for(const z in SPZN){hid(ATTS,'sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',band:'mid',wt:Math.round(WT[g]*[0.4,1,2.2][SPI[z]]*100)/100});hid(EDGET,'tAtt_sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',layer:'att',st:'sp_'+k+'_'+z,tabs:[],ext:1});}}}}
// 17（絵 1349 のすね）：面取りの細長い受け板に、形の少しずつちがう灰色の円盤が3つ
SPB.dc=c=>{const {d,lv,W,H,body,lo,hi}=c,{GY,DK}=W4,S=spFace(c),{X,hu,tb}=S,q=[0.62,1,1.6][lv],g=['#767c84','#8a8f96','#5c6168'];
  hu([[0,W*0.62,-H,H],[d*0.24,W*0.62,-H,H],[d*0.34,W*0.5,-H+W*0.14,H-W*0.14]],W*0.2,W*0.16,body);for(const e of[-1,1]){X.bolts(e*W*0.42,-H*0.92,e*W*0.42,H*0.92,d*0.33,5+lv*2,0.022*q);hu([[d*0.08,W*0.1,-H*0.7,H*0.7,e*W*0.72],[d*0.26,W*0.08,-H*0.66,H*0.66,e*W*0.72]],W*0.05,W*0.04,lo);}
  [[0.64,0.86],[0,1],[-0.64,0.82]].forEach(([v,k],i)=>{const r=Math.min(W*0.86,H*0.3)*k,y=v*H;const P=(a,b,o0,o1,cc)=>X.ring(X.ci(0,y,r*a,28),X.ci(0,y,r*b,28),o0,o1,cc);X.poly(X.ci(0,y,r,28),d*0.2,d*0.74,g[0],null,0.96);P(0.97,0.8,d*0.7,d*0.9,g[1]);X.poly(X.ci(0,y,r*0.8,26),d*0.7,d*0.78,g[2]);
    if(i===1){for(let z=0;z<6;z++){const a=z*1.047;X.bar([Math.cos(a)*r*0.3,y+Math.sin(a)*r*0.3,d*0.82],[Math.cos(a)*r*0.74,y+Math.sin(a)*r*0.74,d*0.82],r*0.13,g[1]);}}else{P(0.62,0.5,d*0.76,d*0.9,g[1]);for(let z=0;z<3;z++)X.box(-r*0.34,r*0.34,y+r*(-0.26+z*0.2),y+r*(-0.16+z*0.2),d*0.78,d*0.86,g[1]);}
    X.poly(X.ci(0,y,r*0.26,16),d*0.76,d*1.02,i===1?body:g[0],null,0.8);for(let z=0;z<10;z++){const a=z*0.628;X.bolt(Math.cos(a)*r*0.885,y+Math.sin(a)*r*0.885,d*0.9,0.018*q);}});
  for(const v of[-0.32,0.32]){X.pan(-W*0.3,W*0.3,v*H-0.05*q,v*H+0.05*q,0.02*q,d*0.3,d*0.5,hi);X.bolt(0,v*H,d*0.5,0.022*q);}tb([[W*0.5,-H*0.8,d*0.3],[W*0.96,-H*0.5,d*0.36],[W*0.96,H*0.4,d*0.36],[W*0.5,H*0.8,d*0.3]],0.026*q,0.1*q,DK,7);};
// 18（絵 1349 のすね）：黒い四角い箱が2列5段。橙の縁の丸い口、外の枠と支え
SPB.gr=c=>{const {d,lv,W,H,body,lo,hi}=c,{GY,DK,BK}=W4,S=spFace(c),{X,hu,tb}=S,q=[0.58,1,1.6][lv],or='#d08a3c',bx='#4a4c50',b2='#36383c';hu([[0,W*0.9,-H*0.94,H*0.94],[d*0.3,W*0.9,-H*0.94,H*0.94],[d*0.4,W*0.82,-H*0.88,H*0.88]],0.06*q,0.04*q,body);
  const a=W*0.96,h=H*2/5;for(let i=0;i<5;i++)for(const e of[-1,1]){const u=e*a*0.5,v=-H+h*(i+0.5),w=a*0.46,t=h*0.45,o=d*(0.94+0.05*((i+(e>0?1:0))%2));hu([[d*0.34,w,v-t,v+t,u],[o*0.92,w,v-t,v+t,u],[o,w*0.9,v-t*0.9,v+t*0.9,u]],0.035*q,0.03*q,(i+(e>0?1:0))%3?bx:b2);const r=Math.min(w,t)*0.62;X.ring(X.ci(u,v,r,20),X.ci(u,v,r*0.76,20),o-0.02,o+0.03*q,or);X.poly(X.ci(u,v,r*0.78,18),o-0.02,o+0.006,BK);X.poly(X.ci(u,v,r*0.42,14),o,o+0.026*q,or,null,0.8);X.poly(X.ci(u,v,r*0.16,8),o+0.02*q,o+0.034*q,DK);for(const p of[-1,1])for(const s of[-1,1])X.bolt(u+p*w*0.74,v+s*t*0.74,o,0.016*q);}
  for(const e of[-1,1]){X.pan(e*W-0.03*q,e*W+0.03*q,-H*0.98,H*0.98,0.02*q,0,d*0.7,hi);for(const v of[-0.6,0,0.6]){X.pan(e*W*1.0-0.06*q,e*W*1.0+0.06*q,v*H-0.07*q,v*H+0.07*q,0.02*q,d*0.2,d*0.8,lo);X.bolt(e*W,v*H,d*0.8,0.024*q);}tb([[e*W*0.5,H*0.94,d*0.3],[e*W*0.6,H*1.06,d*0.4],[e*W*0.2,H*1.08,d*0.4],[e*W*0.1,H*0.94,d*0.3]],0.018*q,0.05*q,DK,6);}X.grip(-W*0.3,-H*0.98,W*0.3,-H*0.98,d*0.4,0.1*q,0.018*q,GY);};
// 19（絵 1353 の背中）：縁の丸い大きな一枚の荷。両わきと上に取っ手、面はへこみと継ぎ目と鋲
SPB.bp=c=>{const {d,lv,W,H,body,roof}=c,{GY,DK}=W4,S=spFace(c),{X,hu,tb}=S,q=[0.6,1,1.6][lv],b='#b4ac92',C=dsC(b),m=dsC(body);for(const e of[-1,1]){hu([[0,0.07*q,-H*0.7,H*0.7,e*W*0.5],[d*0.4,0.07*q,-H*0.7,H*0.7,e*W*0.5]],0.02*q,0.02*q,'#5a5e62');X.pan(e*W*0.5-0.12*q,e*W*0.5+0.12*q,-H*0.78,-H*0.6,0.03*q,0,0.05*q,DK);}
  hu([[d*0.28,W*0.82,-H*0.94,H*0.92],[d*0.4,W*0.95,-H,H],[d*0.8,W*0.95,-H,H],[d*0.96,W*0.82,-H*0.9,H*0.9],[d,W*0.7,-H*0.82,H*0.82]],W*0.22,W*0.16,b);const o=d;X.pan(-W*0.56,W*0.56,-H*0.62,H*0.66,0.1*q,o-0.03,o+0.03*q,C.hi,null,0.97);X.box(-W*0.5,W*0.5,H*0.1,H*0.1+0.014*q,o+0.03*q,o+0.034*q,C.dk);X.box(-W*0.16,-W*0.15,-H*0.5,H*0.08,o+0.03*q,o+0.034*q,C.dk);for(const u of[-1,1])for(const v of[-0.54,-0.2,0.2,0.58])X.bolt(u*W*0.48,v*H,o+0.03*q,0.026*q);dsBits(X.fcx||{...X,pan:(a,b2,c2,d2,r,p,s,cc,op,k)=>X.pan(a,b2,c2,d2,r,o+0.03*q+p,o+0.03*q+s,cc,op,k),box:(a,b2,c2,d2,p,s,cc)=>X.box(a,b2,c2,d2,o+0.03*q+p,o+0.03*q+s,cc),ring:(a,b2,p,s,cc)=>X.ring(a,b2,o+0.03*q+p,o+0.03*q+s,cc),poly:(a,p,s,cc)=>X.poly(a,o+0.03*q+p,o+0.03*q+s,cc),bolt:(u,v,p,s)=>X.bolt(u,v,o+0.03*q+p,s),bolts:(a,b2,c2,d2,p,n,s)=>X.bolts(a,b2,c2,d2,o+0.03*q+p,n,s)},-W*0.4,W*0.4,-H*0.5,H*0.5,7+lv*4,33,q*0.8,C);
  X.pan(W*0.1,W*0.34,H*0.4,H*0.48,0.015*q,o,o+0.045*q,'#c44a3a');
  for(const e of[-1,1]){for(const v of[-0.6,-0.1,0.4])tb([[e*W*0.9,(v-0.1)*H,d*0.6],[e*(W*0.95+0.16*q),(v-0.1)*H,d*0.6],[e*(W*0.95+0.16*q),(v+0.16)*H,d*0.6],[e*W*0.9,(v+0.16)*H,d*0.6]],0.032*q,0.06*q,m.hi,9);for(const v of[-0.36,0.14,0.66]){X.pan(e*W*0.97-0.04*q,e*W*0.97+0.04*q,v*H-0.07*q,v*H+0.07*q,0.02*q,d*0.44,d*0.76,C.lo);}}
  tb([[-W*0.4,H*0.94,d*0.6],[-W*0.4,H+0.16*q,d*0.6],[W*0.4,H+0.16*q,d*0.6],[W*0.4,H*0.94,d*0.6]],0.034*q,0.07*q,m.hi,9);for(const e of[-1,1])tb([[e*W*0.3,-H*0.96,d*0.5],[e*W*0.4,-H*1.1,d*0.4],[e*W*0.2,-H*1.12,d*0.2],[e*W*0.2,-H*0.9,0.02]],0.024*q,0.08*q,DK,7);};
// 20（絵 1351 の上）：帯の巻いた丸い缶を横に並べ、前と上を生成り色の太い手すり管が囲む
SPB.cn=c=>{const {d,lv,W,H,body,lo,hi}=c,{GY,DK}=W4,S=spFace(c),{X,hu,tb,cy}=S,q=[0.58,1,1.6][lv],or=BTM.or,o2=BTM.o2,cr='#cfd09a',r=Math.min(d*0.42,H*0.56),oc=d*0.48;X.pan(-W*0.96,W*0.96,-H*0.92,-H*0.6,0.04*q,0,0.06*q,DK);
  const n=2+(lv>0?1:0),st=W*1.84/n;for(let i=0;i<n;i++){const u=-W*0.92+st*(i+0.5),a=st*0.43,y=-H*0.2+(i%2)*H*0.08;cy([u-a,y,oc],[u+a,y,oc],r,i%2?o2:or,24);for(const t of[-0.72,-0.24,0.24,0.72])cy([u+t*a-0.022*q,y,oc],[u+t*a+0.022*q,y,oc],r*1.07,i%2?or:o2,24);for(const e of[-1,1]){cy([u+e*a,y,oc],[u+e*(a+0.035*q),y,oc],r*0.8,GY,20);cy([u+e*(a+0.03*q),y,oc],[u+e*(a+0.06*q),y,oc],r*0.3,DK,12);}
    X.pan(u-a*0.36,u+a*0.36,y-r*0.3,y+r*0.34,0.02*q,oc+r*0.9,oc+r*1.06,i%2?'#788a58':BTM.gn,null,0.93);X.bolts(u-a*0.26,y+r*0.2,u+a*0.26,y+r*0.2,oc+r*1.06,2,0.018*q);hu([[0,a*0.5,y-r*1.1,y-r*0.5,u],[oc,a*0.5,y-r*1.12,y-r*0.6,u]],0.03*q,0.03*q,'#5a5e62');}
  for(const [y,o] of[[H*0.62,d*0.95],[H*0.92,d*0.4]])tb([[-W,-H*0.5,0.02],[-W,-H*0.3,o],[-W,y,o],[W,y,o],[W,-H*0.3,o],[W,-H*0.5,0.02]],0.045*q,0.14*q,cr,11);for(const u of[-0.5,0.06,0.55]){tb([[u*W,H*0.62,d*0.95],[u*W,H*0.92,d*0.4],[u*W,H*0.7,0.02]],0.032*q,0.08*q,shadeHex(cr,0.86),9);for(const [y,o] of[[H*0.62,d*0.95],[H*0.92,d*0.4]])cy([u*W-0.05*q,y,o],[u*W+0.05*q,y,o],0.062*q,body,12);}for(const e of[-1,1])for(const y of[-0.1,0.4])cy([e*W,y*H-0.03*q,d*0.95],[e*W,y*H+0.03*q,d*0.95],0.062*q,body,12);};
// 21（絵 1352 の後ろ）：帯の付いた太い筒が横へのび、はしで下へ折れて口を開く
SPB.th=c=>{const {d,lv,W,H,body,lo,hi}=c,{GY,DK,BK}=W4,S=spFace(c),{X,hu,tb,cy}=S,q=[0.56,1,1.6][lv],g=BTM.b3,g1=BTM.b1,r=Math.min(d*0.46,H*0.4),oc=d*0.52,y=H*0.42,ue=-W*0.58;X.pan(-W*0.5,W*0.96,y-r*0.8,y+r*0.8,0.06*q,0,d*0.14,DK);
  cy([W*0.94,y,oc],[W*0.3,y,oc],r*0.98,body,26);cy([W*0.3,y,oc],[ue,y,oc],r*0.86,g,26);for(const [u,k,cc] of[[0.94,1.06,lo],[0.62,1.05,hi],[0.3,1.06,lo],[0.12,0.95,g1],[-0.06,0.95,g1],[-0.24,0.95,g1]])cy([u*W-0.035*q,y,oc],[u*W+0.035*q,y,oc],r*k,cc,26);cy([W*0.97,y,oc],[W*1.02,y,oc],r*0.7,GY,20);cy([W*1.02,y,oc],[W*1.05,y,oc],r*0.3,DK,12);
  // 折れ：だんだん向きの変わる輪
  const R=r*1.05,n=7,P=[];for(let i=0;i<=n;i++){const a=i/n*1.35;P.push([ue-Math.sin(a)*R,y-R+Math.cos(a)*R,oc,a]);}for(let i=0;i<n;i++)cy(P[i].slice(0,3),P[i+1].slice(0,3).map((v,k)=>v+(v-P[i][k])*0.12),r*(0.86+0.015*i),i%2?g1:g,26);
  const E=P[n],dx=-Math.cos(E[3]),dy=-Math.sin(E[3]),at=t=>[E[0]+dx*t,E[1]+dy*t,oc],l=H*0.62;cy(at(0),at(l*0.5),r*0.98,g,26);cy(at(l*0.46),at(l*0.56),r*1.08,body,26);cy(at(l*0.56),at(l*0.94),r*1.02,g1,26);cy(at(l*0.94),at(l),r*1.12,hi,26);cy(at(l),at(l+0.01*q),r*0.86,BK,24);cy(at(l+0.005*q),at(l+0.03*q),r*0.4,g,16);for(let i=0;i<8;i++){const a=i*0.785,u=[-dy*Math.cos(a)*r*0.99,dx*Math.cos(a)*r*0.99,Math.sin(a)*r*0.99],p=at(l),s=at(l+0.03*q);cy(p.map((v,k)=>v+u[k]),s.map((v,k)=>v+u[k]),0.026*q,GY,6);}
  // 支え・細い筒・線
  for(const u of[0.46,-0.1]){hu([[0,0.08*q,y-r*1.3,y+r*1.2,u*W],[oc,0.08*q,y-r*1.1,y+r*1.08,u*W]],0.03*q,0.03*q,DK);X.bolt(u*W,y+r*0.6,oc+r*0.95,0.03*q);}tb([[W*0.8,y-r*0.9,oc],[W*0.5,y-r*1.5,oc*0.9],[-W*0.3,y-r*1.4,oc*0.9],[ue-R*0.3,y-R*1.6,oc]],0.05*q,0.16*q,'#8a929c',9);tb([[W*0.7,y+r*1.0,oc*0.7],[W*0.2,y+r*1.3,oc*0.7],[-W*0.2,y+r*0.9,oc*0.7]],0.03*q,0.12*q,DK,7);
  X.pan(W*0.5,W*0.76,y-r*0.36,y+r*0.36,0.03*q,oc+r*0.86,oc+r*1.08,hi,null,0.93);X.bolts(W*0.55,y+r*0.22,W*0.71,y+r*0.22,oc+r*1.08,2,0.02*q);X.box(W*0.56,W*0.7,y-r*0.12,y-r*0.08,oc+r*1.08,oc+r*1.09,DK);};
// 22（絵 1350 の腰）：青灰の角ばった機械の塊。左右に赤い目、間に羽と筒、下に丸い口と線
SPB.rm=c=>{const {d,lv,W,H,body,lo,hi}=c,{GY,DK,BK}=W4,S=spFace(c),{X,hu,tb,cy}=S,q=[0.56,1,1.6][lv],g=BTM.b3,g1=BTM.b1,g2=BTM.b2;hu([[0,W*0.96,-H*0.6,H*0.86],[d*0.5,W*0.96,-H*0.6,H*0.86],[d*0.62,W*0.86,-H*0.52,H*0.74]],0.08*q,0.06*q,g1);
  hu([[d*0.3,W*0.98,H*0.6,H*0.98],[d*0.74,W*0.94,H*0.58,H*0.96],[d*0.82,W*0.86,H*0.62,H*0.86]],0.05*q,0.04*q,g);X.bolts(-W*0.78,H*0.74,W*0.78,H*0.74,d*0.82,7,0.022*q);for(let i=0;i<3;i++)X.pan(W*(-0.5+i*0.5)-0.1*q,W*(-0.5+i*0.5)+0.1*q,H*0.9,H*1.06,0.02*q,d*0.3,d*0.6,i===1?body:g2);
  for(const e of[-1,1]){const u=e*W*0.64,r=Math.min(W*0.24,H*0.36);hu([[d*0.5,r*1.15,-r*1.1,r*1.15,u],[d*0.86,r*1.1,-r*1.05,r*1.1,u],[d*0.92,r*0.98,-r*0.95,r*1.0,u]],0.06*q,0.04*q,g);X.ring(X.ci(u,0,r*0.82,22),X.ci(u,0,r*0.58,22),d*0.88,d*1.06,g2);X.poly(X.ci(u,0,r*0.6,20),d*0.88,d*0.94,BK);X.poly(X.ci(u,0,r*0.42,18),d*0.94,d*1.02,'#e03a2a',{em:1,glow:0.45},0.8);X.poly(X.ci(u-r*0.12,r*0.12,r*0.08,8),d*1.015,d*1.03,'#ffd0c8',{em:1,glow:0.7});for(const a of[-1,1])for(const b of[-1,1])X.bolt(u+a*r*0.86,b*r*0.84,d*0.92,0.02*q);
    cy([e*W*0.94,-H*0.1,d*0.4],[e*W*1.06,-H*0.1,d*0.4],H*0.2,g2,18);cy([e*W*1.06,-H*0.1,d*0.4],[e*W*1.1,-H*0.1,d*0.4],H*0.12,GY,14);tb([[e*W*0.9,H*0.4,d*0.5],[e*W*1.08,H*0.3,d*0.6],[e*W*1.04,-H*0.5,d*0.5],[e*W*0.8,-H*0.6,d*0.4]],0.03*q,0.1*q,e>0?'#8a4a34':DK,7);cy([u,-H*0.5,d*0.5],[u,-H*0.96,d*0.5],r*0.42,g,18);for(const t of[0.62,0.8])cy([u,-H*t,d*0.5],[u,-H*(t+0.06),d*0.5],r*0.5,g2,18);cy([u,-H*0.96,d*0.5],[u,-H,d*0.5],r*0.5,DK,18);}
  X.frame(-W*0.32,W*0.32,-H*0.4,H*0.46,0.05*q,0.05*q,d*0.56,d*0.84,g);X.pan(-W*0.29,W*0.29,-H*0.36,H*0.42,0.03*q,d*0.56,d*0.64,BK);for(let i=0;i<6;i++){const v=-H*0.28+i*H*0.125;X.pan(-W*0.25,W*0.25,v-H*0.035,v+H*0.035,0.01*q,d*0.64,d*0.78,i%2?g:g2);}X.pan(-W*0.06,W*0.06,-H*0.34,H*0.4,0.02*q,d*0.7,d*0.88,body);X.bolts(0,-H*0.24,0,H*0.3,d*0.88,3,0.022*q);
  for(const u of[-0.2,0,0.2]){cy([u*W,-H*0.44,d*0.6],[u*W,-H*0.86,d*0.46],0.06*q,u?GY:g,12);cy([u*W,-H*0.86,d*0.46],[u*W,-H*0.92,d*0.44],0.085*q,DK,12);}tb([[-W*0.4,-H*0.5,d*0.6],[-W*0.2,-H*0.74,d*0.8],[W*0.2,-H*0.74,d*0.8],[W*0.4,-H*0.5,d*0.6]],0.035*q,0.12*q,DK,8);};

/* ==== 浮いた部品をなくす（作者の指示 2026-12-19「一部のパーツで、追加パーツや装甲を選んだ時にパーツが浮いてしまうのを修正する」）====
   部品どうしがつながっているかを細かい点で調べ（seatScan）、離れている塊を、近い所へ寄せるか、支えの棒でつなぐ（seatFix）。
   一度調べた直し方は名前ごとに覚えて使い回す（SEATC）。新しい装甲・付属品を足すときも、ここを通せば浮かない。 */
const SEATC=new Map();
const seatShift=(p,v)=>xfPart(p,v,[1,0,0],[0,1,0],[0,0,1],0);
// 面の上の点を g の間隔で拾う
// 箱（boxPart）は底の面が省いてあるので、底も足して調べる
const seatBot=p=>{const F=p.faces;return F&&F.length===5&&F.every(f=>f.v.length===4)?[F[2].v[0],F[2].v[1],F[1].v[3],F[1].v[0]]:null;};
function seatPts(p,g,put){const poly=v=>{for(let t=1;t<v.length-1;t++){const a=v[0],b=v[t],c=v[t+1],l=Math.max(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])),m=Math.min(90,Math.max(1,Math.ceil(l/g)));
  for(let x=0;x<=m;x++)for(let y=0;y<=m-x;y++){const u=x/m,w=y/m;put(a[0]+(b[0]-a[0])*u+(c[0]-a[0])*w,a[1]+(b[1]-a[1])*u+(c[1]-a[1])*w,a[2]+(b[2]-a[2])*u+(c[2]-a[2])*w);}}};
  for(const fc of p.faces||[])poly(fc.v);const b=seatBot(p);if(b)poly(b);}
// つながった塊に分ける。ground(i) が真の部品とつながる塊は on
function seatScan(parts,ground,g){const n=parts.length,par=[],cell=new Map();for(let i=0;i<=n;i++)par.push(i);const f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a;},first=parts.find(p=>p.faces&&p.faces.length);if(!first)return[];const o=first.faces[0].v[0].slice();
  parts.forEach((p,i)=>{if(ground(i))par[f(i)]=f(n);seatPts(p,g,(x,y,z)=>{const k=((Math.round((x-o[0])/g)+512&1023)<<20)|((Math.round((y-o[1])/g)+512&1023)<<10)|(Math.round((z-o[2])/g)+512&1023),q=cell.get(k);if(q===undefined)cell.set(k,i);else if(q!==i)par[f(i)]=f(q);});});
  const NB=[];for(let a=0;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)if(a||b>0||!b&&c>0)NB.push(a*1048576+b*1024+c);
  for(const [k,i] of cell)for(const d of NB){const q=cell.get(k+d);if(q!==undefined&&q!==i&&par[q]!==par[i])par[f(i)]=f(q);}
  const M=new Map(),got=i=>{const r=f(i);let c=M.get(r);if(!c)M.set(r,c={ix:[],pts:[],on:r===f(n)});return c;};parts.forEach((p,i)=>{if(p.faces&&p.faces.length)got(i).ix.push(i);});
  for(const [k,i] of cell)got(i).pts.push([((k>>20&1023)-512)*g+o[0],((k>>10&1023)-512)*g+o[1],((k&1023)-512)*g+o[2],i]);
  return[...M.values()].filter(c=>c.pts.length);}
const seatThin=(a,n)=>{if(a.length<=n)return a;const o=[],k=a.length/n;for(let i=0;i<n;i++)o.push(a[Math.floor(i*k)]);return o;};
function seatNear(A,R){let d=1e9,x=null,y=null;for(const a of A)for(const r of R){const e=(a[0]-r[0])**2+(a[1]-r[1])**2+(a[2]-r[2])**2;if(e<d){d=e;x=a;y=r;}}return x&&{d:Math.sqrt(d),a:x,b:y};}
// 大まかに探してから、その近くを細かく調べ直す
function seatNear2(A,R,g){const n=seatNear(seatThin(A,80),seatThin(R,2000));if(!n||n.d<g*.5)return n;const r2=Math.max(g*6,n.d*.6)**2,q=(L,c)=>seatThin(L.filter(p=>(p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2<r2),300);return seatNear(q(A,n.a),q(R,n.b))||n;}
function seatBox(P){const m=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const q of P)for(let i=0;i<3;i++){if(q[i]<m[i])m[i]=q[i];if(q[i]>m[i+3])m[i+3]=q[i];}return m;}
// rule(塊,{gap,size,b,near,body}) → 'move'（寄せる）・'bar'（支えでつなぐ）・'del'（外す）。戻り値は直し方（動かす量・外す部品・支え）
function seatFix(parts,ground,g,rule,w,col){const ops={mv:[],del:[],bar:[]},gone=new Set();
  for(let rd=0;rd<3;rd++){const C=seatScan(parts,i=>!gone.has(i)&&ground(i),g).filter(c=>!gone.has(c.ix[0])),L=C.filter(c=>!c.on);if(!L.length)break;let R=[];for(const c of C)if(c.on)R=R.concat(c.pts);if(!R.length)break;
    for(const c of L)c.nr=seatNear2(c.pts,R,g);L.sort((a,b)=>a.nr.d-b.nr.d);
    for(const c of L){c.nr=seatNear2(c.pts,R,g);const b=seatBox(c.pts),size=[b[3]-b[0],b[4]-b[1],b[5]-b[2]],act=rule(c,{gap:c.nr.d,size,b,body:ground(c.nr.b[3]),rd});
      if(act==='del'){for(const i of c.ix){ops.del.push(i);gone.add(i);parts[i].faces=[];parts[i].lines=null;}continue;}
      let mv=[0,0,0];if(act==='move'){const e=c.nr.d>1e-6?(c.nr.d+g*.35)/c.nr.d:1;mv=[0,1,2].map(q=>(c.nr.b[q]-c.nr.a[q])*e);for(const i of c.ix){seatShift(parts[i],mv);ops.mv.push([i,mv]);}}
      else if(act==='bar'){const ax=size.indexOf(Math.max(...size)),N=size[ax]>w*8?3:size[ax]>w*3?2:1;for(let q=0;q<N;q++){const lo=b[ax]+size[ax]*q/N-g,hi=b[ax]+size[ax]*(q+1)/N+g,A=c.pts.filter(p=>p[ax]>=lo&&p[ax]<=hi);if(!A.length)continue;
          const r=seatNear2(A,R,g);if(!r||r.d>c.nr.d*2.4+w)continue;const u=r.d>1e-6?[0,1,2].map(t=>(r.b[t]-r.a[t])/r.d):[0,0,0],p0=[0,1,2].map(t=>r.a[t]-u[t]*g*.5),p1=[0,1,2].map(t=>r.b[t]+u[t]*g*.8),B=[p0,p1,w];ops.bar.push(B);parts.push(beamPart(p0,p1,w,col));}}
      for(const p of seatThin(c.pts,4000))R.push([p[0]+mv[0],p[1]+mv[1],p[2]+mv[2],p[3]]);}}
  return ops;}
const seatWipe=p=>{p.faces=[];p.lines=null;};

/* ---- 砲塔の付属品：決まった大きさの箱ではなく、胴体の本当の面に当てる ---- */
function wmSeatBody(U,gz,Z,s,dk,MT){const [Bk,F,zl,zr,yb,T]=Z,cx=(Bk+F)/2,cz=(zl+zr)/2,bb=U.map(wmBB),vol=b=>Math.max(1e-4,b[3]-b[0])*Math.max(1e-4,b[4]-b[1])*Math.max(1e-4,b[5]-b[2]),mv=Math.max(0,...bb.map(vol)),
    solid=U.filter((p,i)=>vol(bb[i])>mv*.04&&bb[i][3]-bb[i][0]<(F-Bk)*1.6);
  const ray=(O,D)=>{const h=solid.length?rayHit(solid,O,D):null;return h&&h.P;},top=(x,z)=>{const h=ray([x,T+9,z],[0,-1,0]);return h&&h[1]>yb-.01?h[1]:null;},side=(g,x,y)=>{const h=ray([x,y,cz+g*30],[0,0,-g]);return h&&g*(h[2]-cz)>0?h[2]*g:null;},
    back=(y,z)=>{const h=ray([Bk-30,y,z],[1,0,0]);return h&&h[0]<cx?h[0]:null;},front=(y,z)=>{const h=ray([F+30,y,z],[-1,0,0]);return h&&h[0];};
  const rng=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(.08+.84*i/(n-1))),grp=(N,n0,fn)=>{const o=[];for(let i=n0;i<N.length;i++)if(!fn||fn(N[i]))o.push(N[i]);return o;},
    box=L=>{const m=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const p of L){const b=wmBB(p);for(let q=0;q<3;q++){m[q]=Math.min(m[q],b[q]);m[q+3]=Math.max(m[q+3],b[q+3]);}}return m;};
  // 上に載せる物：真下の面の高さまで下ろし、傾いた所では低い側に台を足す。面がない所なら胴体の真ん中へ寄せる
  const onTop=(N,L,foot)=>{const mx=(foot[0]+foot[1])/2,mz=(foot[2]+foot[3])/2;let pick=null;for(let t=0;t<=1.001;t+=.125){const ox=(cx-mx)*t,oz=(cz-mz)*t,H=[];for(const x of rng(foot[0],foot[1],4))for(const z of rng(foot[2],foot[3],4)){const h=top(x+ox,z+oz);if(h!==null)H.push(h);}
      if(!H.length)continue;const a=Math.min(...H),b=Math.max(...H);if(!pick||H.length>pick.n||H.length===pick.n&&b-a<pick.b-pick.a-.04*s)pick={ox,oz,a,b,n:H.length};if(H.length===16&&b-a<.16*s)break;}
    if(!pick)return;for(const p of L)seatShift(p,[pick.ox,pick.b-T-.004,pick.oz]);if(pick.b-pick.a>.012*s)N.push(boxPart(foot[0]+pick.ox,pick.a-.02*s,foot[2]+pick.oz,foot[1]+pick.ox,pick.b+.01*s,foot[3]+pick.oz,dk));};
  // 横に付ける物：内側の面 zin（外向きが正）を、胴体のいちばん出た所へ当て、へこんだ側は台で埋める
  const onSide=(N,L,g,zin,r)=>{let pick=null;for(let t=0;t<=1.001;t+=.125){const ox=(cx-(r[0]+r[1])/2)*t,oy=((yb+T)/2-(r[2]+r[3])/2)*t,H=[];for(const x of rng(r[0],r[1],4))for(const y of rng(r[2],r[3],3)){const h=side(g,x+ox,y+oy);if(h!==null)H.push(h);}
      if(!H.length)continue;const a=Math.min(...H),b=Math.max(...H);if(!pick||H.length>pick.n)pick={ox,oy,a,b,n:H.length};if(H.length===12)break;}
    if(!pick)return null;const dz=pick.b-zin;for(const p of L)seatShift(p,[pick.ox,pick.oy,g*dz]);return Object.assign(pick,{dz});};
  const fill=(N,g,q,r)=>{if(q&&q.b-q.a>.012*s){const ix=(r[1]-r[0])*.12,iy=(r[3]-r[2])*.15,z0=g*(q.a-.02*s),z1=g*(q.b+.01*s);N.push(boxPart(r[0]+ix+q.ox,r[2]+iy+q.oy,Math.min(z0,z1),r[1]-ix+q.ox,r[3]-iy+q.oy,Math.max(z0,z1),dk));}};
  return{fit(k,N,n0,o){if(!solid.length)return;const L=grp(N,n0);if(!L.length)return;const b=box(L);
    if(k==='sight')onTop(N,L,[b[0]+.02*s,b[3]-.04*s,b[2]+.01*s,b[5]-.01*s]);
    else if(k==='light')onTop(N,L,[(b[0]+b[3])/2-.06*s,(b[0]+b[3])/2+.06*s,(b[2]+b[5])/2-.06*s,(b[2]+b[5])/2+.06*s]);
    else if(k==='mg'||k==='antenna'){const q=wmBB(L[0]);onTop(N,L,[q[0],q[3],q[2],q[5]]);}
    else if(k==='ammo'){const r=[b[0],b[3],wmBB(L[0])[1],wmBB(L[0])[4]];fill(N,-1,onSide(N,L,-1,-wmBB(L[0])[5],r),r);}
    else if(k==='smoke')for(const g of[-1,1]){const P=L.filter(p=>g*(p.cz-cz)>0);if(!P.length)continue;const m=wmBB(P[0]),r=[m[0],m[3],m[1],m[4]];fill(N,g,onSide(N,P,g,g<0?-m[5]:m[2],r),r);}
    else if(k==='skirt')for(const g of[-1,1]){const P=L.filter(p=>g*(p.cz-cz)>0);if(!P.length)continue;const m=wmBB(P[0]),r=[m[0],m[3],m[1],m[4]],q=onSide(N,[P[0]],g,(g<0?-m[5]:m[2])-.06*s,r);for(const p of P.slice(1))seatWipe(p);if(!q)continue;
        const zi=(g<0?-m[5]:m[2])+q.dz;for(const x of rng(r[0],r[1],4))for(const y of rng(r[2],r[3],2)){const h=side(g,x+q.ox,y+q.oy);if(h!==null)N.push(boxPart(x+q.ox-.025*s,y+q.oy-.03*s,g<0?-zi-.01*s:h-.02*s,x+q.ox+.025*s,y+q.oy+.03*s,g<0?-h+.02*s:zi+.01*s,MT));}}
    else if(k==='shield'){for(const p of L.slice(0)){const m=wmBB(p);if(p.faces.length<6||m[4]-m[1]<(T-yb)*.5)continue;const zc=(m[2]+m[5])/2;for(const y of[m[1]+(m[4]-m[1])*.25,m[1]+(m[4]-m[1])*.7]){let h=front(y,zc),z=zc;if(h===null){z=cz+(zc-cz)*.6;h=front(y,z);}if(h!==null)N.push(beamPart([h-.03*s,y,z],[(m[0]+m[3])/2,y,zc],.05*s,MT));}}}
    else if(k==='basket'){const ys=[b[1]+.02*s,b[4]-.02*s],zs=[b[2]+.02*s,b[5]-.02*s],H=[];for(const y of ys)for(const z of zs){let h=null,zz=z;for(let t=0;t<=1&&h===null;t+=.2){zz=z+(cz-z)*t;h=back(y,zz);}if(h!==null)H.push([y,z,zz,h]);}
      if(!H.length)return;const dx=Math.min(...H.map(h=>h[3]))-Bk;for(const p of L)seatShift(p,[dx,0,0]);for(const [y,z,zz,h] of H)if(h-Bk-dx>.01*s||Math.abs(z-zz)>.01)N.push(beamPart([Bk+dx-.02*s,y,z],[h+.04*s,y,zz],.035*s,MT));}}};}
// 組み替えた武装の仕上げ：砲塔を台の上へ下ろし、台とのすき間を首でつなぎ、まだ離れている小さい物を寄せる
function wmSettle(it,B,U,n0,nN,F,sk,cx,base,cz,dk,MT){if(!B.length||!U.length)return;const key=['wm',it.t,sk,it.mb||'',it.mh||'',it.mg||'',(Array.isArray(it.ma)?it.ma:[]).join(','),B.length,U.length].join('|'),O=[cx,base,cz],ad=v=>[v[0]+O[0],v[1]+O[1],v[2]+O[2]],sb=v=>[v[0]-O[0],v[1]-O[1],v[2]-O[2]];
  let e=SEATC.get(key);const nB=B.length,run=(drop,neck)=>{if(drop)for(const p of U)seatShift(p,[0,-drop,0]);if(neck)B.push(prismY(cx,cz,neck[0],base+neck[1],base+neck[2],20,dk),prismY(cx,cz,neck[0]*1.12,base+neck[1],base+neck[1]+Math.min(.05*sk,(neck[2]-neck[1])*.4),20,MT));};
  if(!e){const n=n0,body=U.slice(0,n),bb=body.map(wmBB),m=bb.reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3]),Math.max(a[4],b[4]),Math.max(a[5],b[5])],[1e9,1e9,1e9,-1e9,-1e9,-1e9]);
    // 砲塔の底と台の上の間のすき間（同じ場所どうしで比べて、いちばん狭い所）
    const bt=(x,z)=>{let y=1e9;for(const p of body)for(const v of p.faces.map(f=>f.v).concat(seatBot(p)?[seatBot(p)]:[])){for(let t=1;t<v.length-1;t++){const a=v[0],b=v[t],c=v[t+1],d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;const l1=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,l2=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d,l3=1-l1-l2;if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue;y=Math.min(y,l1*a[1]+l2*b[1]+l3*c[1]);}}return y<1e8?y:null;},
      tp=(x,z,y)=>{let r=null;for(const p of B){const h=wmTopAt(p,x,z);if(h!==null&&h<=y+.03*sk&&(r===null||h>r))r=h;}return r;};
    const R=Math.min(m[3]-m[0],m[5]-m[2])*.5;let gap=1e9;for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=cx+(i/3-1)*R*.95,z=cz+(j/3-1)*R*.95,b=bt(x,z);if(b===null)continue;const t=tp(x,z,b);if(t!==null)gap=Math.min(gap,b-t);}
    const drop=gap<1e8&&gap>.012*sk?gap-.004*sk:0;let neck=null;{const b=bt(cx+.01,cz+.01),t=b===null?null:tp(cx+.01,cz+.01,b);if(t!==null&&b-drop-t>.012*sk){const bx=B.map(wmBB),rb=Math.min(Math.max(...bx.map(q=>q[3]))-Math.min(...bx.map(q=>q[0])),Math.max(...bx.map(q=>q[5]))-Math.min(...bx.map(q=>q[2])))*.3;neck=[Math.min(R*.8,rb),t-.02*sk-base,b-drop+.02*sk-base];}}
    run(drop,neck);const all=B.concat(U),nb=B.length,g=Math.min(.028*sk,.05);
    const ops=seatFix(all,i=>i<nb,g,(c,i)=>{const old=c.ix.every(q=>q>=nb&&q<nb+n);if(old&&F!==null&&i.b[0]>F+.12*sk&&i.gap>.1*sk)return'del';return'move';},.06*sk,MT);
    e={drop,neck,nb,ops:{mv:ops.mv.map(([i,v])=>[i,v]),del:ops.del,bar:ops.bar.map(([a,b,w])=>[sb(a),sb(b),w])}};if(SEATC.size>600)SEATC.clear();SEATC.set(key,e);U.push(...all.slice(nb+U.length));return;}
  run(e.drop,e.neck);const at=i=>i<e.nb?B[i]:U[i-e.nb];for(const [i,v] of e.ops.mv)if(at(i))seatShift(at(i),v);for(const i of e.ops.del)if(at(i))seatWipe(at(i));for(const [a,b,w] of e.ops.bar)U.push(beamPart(ad(a),ad(b),w,MT));}

/* ---- 脚・腕・袖・手のひらの装甲：細い節でも届くように、装甲をすぼめて、残ったすき間は留め金の棒でつなぐ ---- */
let SEATKEEP=0;
{const _f=fillMesh;fillMesh=function(m,parts,o){const r=_f.apply(this,arguments);if(SEATKEEP&&r)r.sp=parts;return r;};}
function seatGear(key,P,body,w){let e=SEATC.get(key);const g=.06*w,col=LGC.iron;
  const sc=k=>{for(const p of P){for(const f of p.faces){f.v=f.v.map(v=>[v[0],e.c[0]+(v[1]-e.c[0])*k,e.c[1]+(v[2]-e.c[1])*k]);f.fc=[f.fc[0],e.c[0]+(f.fc[1]-e.c[0])*k,e.c[1]+(f.fc[2]-e.c[1])*k];}if(p.lines)for(const l of p.lines){l.segs=l.segs.map(s=>s.map(v=>[v[0],e.c[0]+(v[1]-e.c[0])*k,e.c[1]+(v[2]-e.c[1])*k]));if(l.c)l.c=[l.c[0],e.c[0]+(l.c[1]-e.c[0])*k,e.c[1]+(l.c[2]-e.c[1])*k];}p.cy=e.c[0]+(p.cy-e.c[0])*k;p.cz=e.c[1]+(p.cz-e.c[1])*k;}};
  if(!e){e={k:1,c:[0,0]};const nP=P.length,all=P.concat(body),C=seatScan(all,i=>i>=nP,g).filter(c=>c.ix.some(i=>i<nP));
    // いちばん大きい塊が離れているときだけ、節の芯へ向けてすぼめる
    const L=C.filter(c=>!c.on).sort((a,b)=>b.pts.length-a.pts.length)[0],n=P.reduce((a,p)=>a+p.faces.length,0);if(L&&L.ix.reduce((a,i)=>a+all[i].faces.length,0)>n*.3){let R=[];for(const p of body)seatPts(p,g*1.5,(x,y,z)=>R.push([x,y,z]));const r=seatNear(seatThin(L.pts,150),seatThin(R,2500));if(r&&r.d>g){e.k=clamp(1-(r.d-g*.5)/(w*.62),.66,1);sc(e.k);}}
    const a2=P.concat(body);e.ops=seatFix(a2,i=>i>=nP&&i<nP+body.length,g,(c,i)=>!i.body||Math.max(...i.size)<w*.45?'move':'bar',w*.1,col);e.ops.mv=e.ops.mv.filter(([i])=>i<nP);for(const b of e.ops.bar)P.push(beamPart(b[0],b[1],b[2],col));if(SEATC.size>600)SEATC.clear();SEATC.set(key,e);return P;}
  if(e.k!==1)sc(e.k);for(const [i,v] of e.ops.mv)seatShift(P[i],v);for(const b of e.ops.bar)P.push(beamPart(b[0],b[1],b[2],col));return P;}
// 節の形（body）に合わせた装甲の形。節ごとに覚える
function laFit(seg,k,i,len,w){if(!seg||!seg.sp)return laMesh(k,i,len,w);const S=seg.laf||(seg.laf={});if(S[k])return S[k];const P=[];endsDraw(gearOps('LA',k),P,(a,y,b)=>[a*len,y*w,b*w],w);
  try{seatGear('la'+k+i+len.toFixed(2)+w.toFixed(2)+'|'+(seg.sk||(seg.sk=seatSig(seg.sp))),P,seg.sp,w);}catch(e){console.warn(e);}return S[k]=fillMesh(mkMesh(),P,{});}
// 形の見分け（同じ形なら同じ文字）
const seatSig=P=>{let h=P.length,q=0;for(const p of P)for(const f of p.faces)for(const v of f.v){h=(h*31+Math.round(v[0]*97)+Math.round(v[1]*89)*7+Math.round(v[2]*83)*13)%1000000007;q++;}return h+'_'+q;};
{const keep=(M,ks)=>{if(!M||M.sk0)return M;M.sk0=1;for(const k in M)if(M[k]&&M[k].sp&&!ks.includes(k))M[k].sp=null;return M;};
 {const _b=buildLegMeshes;buildLegMeshes=function(){SEATKEEP++;try{return keep(_b.apply(this,arguments),['s0','s1','s2','sm']);}finally{SEATKEEP--;}};}
 {const _b=bipMeshes;bipMeshes=function(){SEATKEEP++;try{return keep(_b.apply(this,arguments),['s0','s1','s2','sm']);}finally{SEATKEEP--;}};}
 {const _a=armMeshes;armMeshes=function(p){SEATKEEP++;let M;try{M=_a.apply(this,arguments);}finally{SEATKEEP--;}if(M.sk0)return M;
   const a0=p.la||'',a1=p.la1==='none'?'':p.la1||a0;if(M.la)M.la=[a0?laFit(M.s0,a0,0,M.len[0],M.w[0]):null,a1?laFit(M.s1,a1,1,M.len[1],M.w[1]):null];
   // 袖・手のひら
   const tool=(M.tool&&M.tool.sp||[]).concat(M.base&&M.base.sp||[]);
   for(const [q,dx] of[['las',M.lasX||0],['lap',0]]){const m=M[q];if(!m||!m.sp||!tool.length)continue;const P=m.sp.map(x=>({...x,faces:x.faces.map(f=>({...f,v:f.v.map(v=>v.slice()),fc:f.fc&&f.fc.slice()}))})),body=dx?tool.map(x=>({...x,lines:null,faces:x.faces.map(f=>({...f,v:f.v.map(v=>[v[0]-dx,v[1],v[2]]),fc:f.fc&&[f.fc[0]-dx,f.fc[1],f.fc[2]]}))})):tool;
     try{seatGear('arm'+q+[p.k,p.sz,p.cs,p.fl,p.sl,p.las,p.la,p.la1].join('|'),P,body,M.w[1]);M[q]=fillMesh(mkMesh(),P,{});}catch(e){console.warn(e);}}
   return keep(M,[]);};}}

/* ---- 面に付ける部品のうち、つなぎ目が離れている物 ---- */
const SEATBS=/cl_pair|cl_cage|rsearch|rquad|p_antenna|l_cage|toolrack/;
{const _b=bsBuild;bsBuild=function(s,P,N,B){const o=_b.apply(this,arguments);if(!o||!o.length||!SEATBS.test(s.e))return o;try{
  const F=bsFrame(N,B),XM=(s.fo||s.rt||s.sc)?bsFineM(s,P,N):null,pt=q=>XM?lgPt(XM,q):q,o0=pt(P),ax=v=>{const q=pt([P[0]+v[0],P[1]+v[1],P[2]+v[2]]);return norm([q[0]-o0[0],q[1]-o0[1],q[2]-o0[2]]);},U=ax(F.U),V=ax(F.V),W=ax(N),loc=q=>{const d=v3.sub(q,o0);return[v3.dot(d,U),v3.dot(d,V),v3.dot(d,W)];},vec=q=>[0,1,2].map(i=>U[i]*q[0]+V[i]*q[1]+W[i]*q[2]);
  const key='bs'+[s.e,s.sz||1,s.mx?1:0,Math.round(N[1]*20),U[0]>0?1:0,o.length].join('|');let e=SEATC.get(key);
  if(!e){const L=o.map(p=>({faces:p.faces.map(f=>({v:f.v.map(loc),n:[0,0,1],fc:loc(f.fc)})),cx:0,cy:0,cz:0})),n=L.length;L.push(boxPart(-3,-3,-.1,3,3,.01,'#888888'));const b=seatBox(L.slice(0,n).flatMap(p=>p.faces.flatMap(f=>f.v))),sz=Math.max(b[3]-b[0],b[4]-b[1]);
    e=seatFix(L,i=>i===n,.03,(c,i)=>i.body&&Math.max(...i.size)>.3?'bar':'move',Math.max(.03,Math.min(.07,sz*.08)),'#4a4c48');SEATC.set(key,e);}
  for(const [i,v] of e.mv)if(o[i])seatShift(o[i],vec(v));for(const [a,b,w] of e.bar){const q=beamPart(v3.add(o0,vec(a)),v3.add(o0,vec(b)),w,'#4a4c48');q.bs=1;o.push(q);}}catch(x){console.warn(x);}return o;};}
/* ==== 画像からパーツ その5（作者の、とげの歩く戦車の絵5枚 IMG_1189〜1193。2026-12-19） ====
   1〜6 砲塔6種類（仕組みは「その2」の砲塔と同じ） */
const T11N={w_uatile:['タイル張りの箱砲塔','uatile',{r:650,d:38,p:105,f:0.7,v:760,s:0.005,k:'ac'},6],w_uatwin:['とげ付き二段の連装砲塔','uatwin',{r:850,d:90,p:165,f:0.22,v:800,s:0.004,k:'he'},7.5],w_ualong:['極太の長砲の砲塔','ualong',{r:950,d:125,p:190,f:0.1,v:820,s:0.0035,k:'he'},8.5],
  w_uacigar:['葉巻形の大砲塔','uacigar',{r:750,d:48,p:120,f:0.5,v:800,s:0.0045,k:'he'},7.5],w_uabox:['二つの大箱砲塔','uabox',{r:1100,d:105,p:270,f:0.12,v:2600,s:0.0025,k:'rail'},7],w_uarod:['長い棒の小砲塔','uarod',{r:520,d:18,p:65,f:1.6,v:800,s:0.006,k:'ac'},2.5]};
for(const [k,[n,fn,st,wt]] of Object.entries(T11N)){T8N[k]=T11N[k];ITEMS[k]={tab:'武装',name:n,cat:'屋外',w:2,d:2,col:'#b89a5a',wt,pw:1,cf:0,wsz:1,t8:1,turn:{fn,anim:'turret'}};WSTAT[k]=st;ELEVOK.add(fn);EDGET[WPN_PRE+k]=Object.assign({},EDGET[WPN_PRE+'cannon'],{name:n,w:k});if(JOBS.gunner&&!JOBS.gunner.furn.includes(k))JOBS.gunner.furn.push(k);}
const UAC={bl:'#5c6c94',b2:'#44526f',b3:'#8a9cb8',pu:'#6c6c80',p2:'#525264',bn:'#d6c096',b4:'#a8845c',rs:'#9c5a38',wt:'#c4c0b0'};
// とげ：面の道具 K の上に立つ、根元に土手のある細い円すい。tu・tv＝傾ける向き
const UASP={off:false};function uaSpk(K,u,v,h,r,col,tu,tv){if(UASP.off)return;tu=tu||0;tv=tv||0;K.poly(K.ci(u,v,r*1.4,8),-0.02,h*0.07,shadeHex(col,0.62),null,0.8);skin(K.out,K.M,[[0,1],[0.4,0.66],[0.8,0.26],[1,0.03]].map(([t,k])=>[...Array(7)].map((_,q)=>{const a=q*0.8976;return[u+tu*h*t*t+Math.cos(a)*r*k,v+tv*h*t*t+Math.sin(a)*r*k,h*t];})),(i)=>i===0?shadeHex(col,0.86):i===1?col:shadeHex(col,1.12));}
// 縦に積む丸い胴：S＝[高さ, 前後の半径, 左右の半径, 前へのずれ]。pw が小さいほど四角い。t＝0〜1（下から上）、u＝0〜1（前から左右へ一周）
function uaDrum(G,S,col,pw,n){n=n||40;pw=pw||1;const sg=(a,f)=>Math.sign(f(a))*Math.pow(Math.abs(f(a)),pw),mid=S[S.length>>1],T=[];let L=0,p0=null;for(let q=0;q<=240;q++){const a=q/240*6.28318,p=[sg(a,Math.cos)*mid[1],sg(a,Math.sin)*mid[2]];if(p0)L+=Math.hypot(p[0]-p0[0],p[1]-p0[1]);T[q]=[L,p[0]/mid[1],p[1]/mid[2]];p0=p;}
  const an=u=>{u=((u%1)+1)%1*L;let i=0;while(i<T.length-2&&T[i+1][0]<u)i++;const a=T[i],b=T[i+1];const f=(u-a[0])/(b[0]-a[0]||1);return[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];},m=S.length-1,
   P=(t,u)=>{const x=clamp(t,0,1)*m,i=Math.min(m-1,Math.floor(x)),f=x-i,s=S[i].map((v,q)=>(v||0)+((S[i+1][q]||0)-(v||0))*f),a=an(u);return[(s[3]||0)+a[0]*s[1],s[0],a[1]*s[2]];};
  skin(G.out,G.M,S.map((_,i)=>[...Array(n)].map((_,q)=>P(i/m,(q+0.5)/n))),col);
  return{P,L,at:(t,u,l)=>{const p=P(t,u),d=v3.sub(P(t,u+0.004),P(t,u-0.004)),f=v3.sub(P(Math.min(1,t+0.03),u),P(Math.max(0,t-0.03),u));let N=v3.cross(d,f);if(v3.dot(N,[p[0]-(S[0][3]||0),0.001,p[2]])<0)N=v3.mul(N,-1);N=norm(N);return G.fc(v3.add(p,v3.mul(N,l||0)),d,f,N);},seam:(t,c)=>G.seam([...Array(49)].map((_,q)=>{const p=P(t,q/48);return[p[0]*1.006,p[1],p[2]*1.006];}),c),ver:(u,t0,t1,c)=>G.seam([...Array(9)].map((_,q)=>{const p=P(t0+(t1-t0)*q/8,u);return[p[0]*1.006,p[1]+0.003,p[2]*1.006];}),c)};}
// 曲がった面にタイルを並べる。P(v,u)＝面の点、ce＝内側の点。大きさと色は少しずつちがう
function uaTiles(G,P,us,vs,th,cols,seed,ce,bolt,skip){const r=t9Rn(seed),M=G.M,ad=v3.add,mu=v3.mul;for(let i=0;i+1<us.length;i++)for(let j=0;j+1<vs.length;j++){if(skip&&skip(i,j))continue;const g=0.06,a=us[i]+(us[i+1]-us[i])*g,b=us[i+1]-(us[i+1]-us[i])*g,c=vs[j]+(vs[j+1]-vs[j])*g,d=vs[j+1]-(vs[j+1]-vs[j])*g,
    Q=[P(c,a),P(c,b),P(d,b),P(d,a)],m=[0,1,2].map(k=>(Q[0][k]+Q[1][k]+Q[2][k]+Q[3][k])/4);let N=norm(v3.cross(v3.sub(Q[2],Q[0]),v3.sub(Q[3],Q[1])));const C0_=typeof ce==='function'?ce(m):ce;if(v3.dot(N,v3.sub(m,C0_))<0)N=mu(N,-1);
    const t=th*(0.75+r()*0.5),col=cols[r()*cols.length|0],lo=Q.map(p=>M(...ad(p,mu(N,-th*0.6)))),md=Q.map(p=>M(...ad(p,mu(N,t*0.6)))),hi=Q.map(p=>M(...ad(ad(m,mu(v3.sub(p,m),0.86)),mu(N,t)))),rf=M(...ad(m,mu(N,-th*2))),F=[];
    for(let k=0;k<4;k++){const q=(k+1)%4;F.push(polyFace([lo[k],lo[q],md[q],md[k]],shadeHex(col,0.7),rf),polyFace([md[k],md[q],hi[q],hi[k]],shadeHex(col,0.9),rf));}F.push(polyFace(hi,col,rf));G.out.push(partOf(F));
    if(bolt&&r()<0.8){const K=G.fc(ad(m,mu(N,t)),v3.sub(Q[1],Q[0]),v3.sub(Q[3],Q[0]),N),w=Math.hypot(...v3.sub(Q[1],Q[0])),h=Math.hypot(...v3.sub(Q[3],Q[0]));if(r()<0.55)for(const e of[-1,1])K.bolt(e*w*0.28,h*0.24,0,bolt);else if(r()<0.5)K.bolt(0,0,0,bolt*1.4);else K.box(-w*0.2,w*0.2,-bolt*0.3,bolt*0.3,0,0.003,shadeHex(col,0.5));}}}
// 鎖：輪を交互に向けて p から q へ
function uaChain(G,p,q,s,col){const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=Math.max(2,Math.round(L/(s*1.5)));for(let i=0;i<n;i++){const c=[0,1,2].map(k=>p[k]+(q[k]-p[k])*(i+0.5)/n),a=s*0.95,b=s*0.42,P=[];for(let k=0;k<=8;k++){const t=k/8*6.28318,u=Math.cos(t)*b,v=Math.sin(t)*a;P.push(i%2?[c[0]+u,c[1]+v,c[2]]:[c[0],c[1]+v,c[2]+u]);}G.tb(P,s*0.17,0,col,5);}}
// 開いたハッチ：輪・黒い口・後ろへ倒したふた
function uaHatch(G,x,y,z,r,C){G.cy([x,y-0.02,z],[x,y+0.07,z],r,C.lo,20);G.cy([x,y+0.07,z],[x,y+0.075,z],r*0.74,W4.BK,18);for(let q=0;q<8;q++){const t=q*0.785;G.cy([x+Math.cos(t)*r*0.87,y+0.07,z+Math.sin(t)*r*0.87],[x+Math.cos(t)*r*0.87,y+0.09,z+Math.sin(t)*r*0.87],r*0.07,C.hi,6);}
  const a=0.9,D=G.fc([x-r*0.95,y+0.06,z],[0,0,1],[-Math.cos(a),Math.sin(a),0],[1,0.8,0]);D.poly(D.ci(0,r*0.75,r*0.78,18),-0.03,0.02,C.c,null,0.95);D.ring(D.ci(0,r*0.75,r*0.5,16),D.ci(0,r*0.75,r*0.4,16),0.02,0.035,C.lo);D.box(-r*0.3,r*0.3,-0.02,r*0.12,-0.04,0.03,W4.DK);}
// 鎖の先の角丸の灯り：厚い縁・上下の小窓・白い光
function uaLamp(G,x,y,z,w,h,c1,c2){G.hu([[x-w*0.5,w*0.8,y-h*0.9,y+h*0.9],[x-w*0.3,w,y-h,y+h],[x+w*0.3,w,y-h,y+h]],w*0.4,w*0.4,c1,z);const F=G.fr(x+w*0.3);F.frame(z-w,z+w,y-h,y+h,w*0.4,w*0.2,-0.005,w*0.18,shadeHex(c1,1.18));F.pan(z-w*0.78,z+w*0.78,y-h*0.86,y+h*0.86,w*0.2,0,0.006,W4.BK);F.pan(z-w*0.5,z+w*0.5,y+h*0.5,y+h*0.78,w*0.08,0.006,w*0.12,'#b8bcb4');F.pan(z-w*0.5,z+w*0.5,y-h*0.78,y-h*0.5,w*0.08,0.006,w*0.12,'#b8bcb4');F.ring(F.ci(z,y,w*0.62,16),F.ci(z,y,w*0.48,16),0,w*0.14,'#8a9096');F.poly(F.ci(z,y,w*0.5,16),0.006,w*0.1,'#fffbe8',{em:1,glow:0.8},0.85);for(const a of[-1,1])G.cy([x,y+a*h,z],[x,y+a*(h+w*0.16),z],w*0.22,c2,10);}
// 面の上の太い栓：土手と穴
function uaKnot(K,r,C){K.poly(K.ci(0,0,r*1.2,14),-0.03,r*0.5,C.hi,null,0.86);K.ring(K.ci(0,0,r*0.8,12),K.ci(0,0,r*0.52,12),r*0.4,r*0.75,C.lo);K.poly(K.ci(0,0,r*0.54,12),r*0.4,r*0.55,W4.BK);}
// 描く道具 G の座標の変え方を M に取り替える
function uaRe(G,M){Object.assign(G,T8KM(M,G.out,G.S));}
// 道具の原点を h だけ持ち上げる
function uaUp(G,h){const o=G.M;uaRe(G,(x,y,z)=>o(x,y+h,z));}
// 1 タイル張りの箱砲塔（絵 1189）：下がすぼまる大きな角丸の箱に、でこぼこのタイルが4段。片側の上に黒ずんだ砲
TURNFN.uatile=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.5,1.27),{BK,DK,GY}=W4,pu=UAC.pu,p2=UAC.p2,hl=1.02,hw=0.98,M0=R.M,M1=E.M;
  // 首：紫がかった灰色の輪と、白っぽい金属の輪
  R.cy([0,0.1,0],[0,0.17,0],0.62,pu,28);R.cy([0,0.17,0],[0,0.31,0],0.46,'#c2c8d0',26);R.cy([0,0.1,0],[0,0.36,0],0.5,p2,24);for(let q=0;q<10;q++){const t=q*0.628;R.tb([[Math.cos(t)*0.52,0.12,Math.sin(t)*0.52],[Math.cos(t+0.2)*0.56,0.24,Math.sin(t+0.2)*0.56],[Math.cos(t)*0.5,0.36,Math.sin(t)*0.5]],0.03,0.06,q%3?DK:'#8a5a34');}uaUp(R,0.24);uaUp(E,0.24);R.cy([0,0.1,0],[0,0.17,0],0.6,pu,28);for(let q=0;q<10;q++){const t=q*0.628+0.2;R.hu([[Math.cos(t)*0.47-0.04,0.05,0.16,0.31],[Math.cos(t)*0.47+0.04,0.05,0.16,0.31]],0.015,0.015,q%3?'#9aa2ae':p2,Math.sin(t)*0.47);}R.cy([0,0.3,0],[0,0.36,0],0.6,DK,26);t8Foot(R,0.66,0.1,0.17,{...C,hi:pu,lo:p2});
  const D=uaDrum(R,[[0.34,0.64,0.62],[0.42,0.89,0.86],[0.54,hl*0.985,hw*0.985],[0.66,hl,hw],[1.04,hl,hw],[1.14,hl*0.97,hw*0.97],[1.2,hl*0.88,hw*0.88]],C.lo,0.2,72);
  const us=[];for(let k=0;k<4;k++)for(let q=0;q<=6;q++)us.push(k/4-0.107+q*0.214/6);us.push(1-0.107);uaTiles(R,D.P,us,[0.17,0.34,0.5,0.555,0.611,0.667],0.05,[C.c,C.c,C.hi,C.lo,shadeHex(CAB,0.94)],17,[0,0.8,0],0.016);uaTiles(R,D.P,us,[0.68,0.97],0.032,[C.hi,C.c],29,[0,0.7,0],0.012);
  R.hu([[-hl*0.84,hw*0.84,1.15,1.21],[hl*0.84,hw*0.84,1.15,1.21]],0.05,0.02,C.c);for(const e of[-1,1]){const K=R.tp(1.21);K.bolts(-hl*0.76,e*hw*0.78,hl*0.76,e*hw*0.78,0,11,0.014);K.bolts(e*hl*0.78,-hw*0.7,e*hl*0.78,hw*0.7,0,9,0.014);}
  t9Bits(R,R.tp(1.21),-0.7,0.1,-0.7,0.7,16,44,C,0.8);
  // 砲：根元の箱・青黒い太い砲身・輪のある制退器（上の面の前、片側）
  const z=-0.34;E.hu([[0.1,0.16,1.2,1.4],[0.16,0.2,1.18,1.44],[0.62,0.18,1.18,1.42],[0.7,0.13,1.22,1.37]],0.05,0.02,C.c,z);E.la([[0.66,0.15],[0.74,0.17],[0.84,0.17],[0.9,0.13]],1.29,z,C.hi,20);E.la([[0.86,0.105],[1.5,0.092],[1.54,0.078],[2.05,0.07]],1.29,z,pu,18);for(const x of[0.98,1.12,1.26,1.4])E.la([[x-0.016,0.118],[x+0.016,0.118]],1.29,z,p2,18);
  E.la([[2.0,0.088],[2.03,0.112],[2.12,0.116],[2.14,0.086],[2.2,0.086],[2.22,0.118],[2.34,0.124],[2.38,0.1]],1.29,z,pu,20);E.la([[2.38,0.07],[2.385,0.07]],1.29,z,BK,14);for(const e of[-1,1])for(const x of[2.07,2.28]){const K=E.sd(e,z*e+0.112);K.poly(K.ci(x,1.29,0.024,8),0,0.012,BK);}
  // 上の面：開いたハッチ3つ、太い二つ目の照準器、丸い蓋、箱
  uaHatch(R,0.42,1.2,0.12,0.17,C);uaHatch(R,-0.2,1.2,-0.36,0.19,C);R.cy([0.66,1.2,0.34],[0.66,1.28,0.34],0.14,C.hi,18);R.la([[0.6,0.06],[0.66,0.1],[0.74,0.1]],1.3,0.34,C.lo,14);
  R.cy([-0.02,1.2,0.36],[-0.02,1.34,0.36],0.12,p2,16);R.hu([[-0.22,0.16,1.32,1.62],[0.14,0.17,1.32,1.64],[0.2,0.14,1.35,1.6]],0.05,0.04,pu,0.36);{const F=R.fr(0.2);for(const [u,v] of[[0.28,1.54],[0.44,1.54],[0.36,1.42]]){F.ring(F.ci(u,v,0.062,14),F.ci(u,v,0.044,14),-0.02,0.06,p2);F.poly(F.ci(u,v,0.046,14),0,0.02,v>1.5?'#3a6ac0':BK,v>1.5?{em:1,glow:0.3}:null);}const K=R.sd(1,0.53);K.pan(-0.14,0.06,1.4,1.56,0.03,0,0.03,p2);}
  R.cy([-0.02,1.63,0.36],[-0.02,1.7,0.36],0.07,p2,14);R.la([[-0.08,0.06],[0.02,0.075],[0.1,0.06]],1.74,0.36,pu,14);
  uaHatch(R,-0.46,1.2,0.3,0.2,C);t9Bx(R,-0.3,-0.68,0.14,1.2,1.42,0.72,C.hi,C.lo,2,0.04);R.cam(0.62,1.2,0.74,0.2,0.2,0.2,C.c,'#4a80c8');R.cam(0.28,1.22,0.82,0.16,0.18,0.16,C.hi,'#4a80c8');
  // 角の手すり、わきの箱（青いレンズ）、下がる鎖と灯り
  for(const e of[-1,1])R.tb([[0.86,0.6,e*(hw+0.02)],[0.92,0.6,e*(hw+0.13)],[0.92,1.06,e*(hw+0.13)],[0.86,1.1,e*(hw+0.02)]],0.026,0.05,UAC.wt,8);
  for(const s of[-1,1]){const K=R.sd(s,hw+0.03);K.pan(-0.72,0.1,0.56,1.1,0.06,-0.04,0.07,C.lo,null,0.97);K.frame(-0.1,0.07,0.66,0.98,0.03,0.025,0.06,0.16,C.hi);K.ring(K.ci(-0.015,0.84,0.07,16),K.ci(-0.015,0.84,0.05,16),0.06,0.17,GY);K.poly(K.ci(-0.015,0.84,0.052,14),0.07,0.12,'#3a78d8',{em:1,glow:0.4});K.grip(-0.12,1.02,-0.12,0.62,0.07,0.09,0.02,UAC.wt);K.pan(-0.62,-0.22,0.62,0.82,0.04,0.07,0.12,C.c);K.pan(-0.62,-0.22,0.86,1.04,0.04,0.07,0.13,C.hi);K.bolts(-0.58,0.66,-0.26,0.66,0.12,4,0.014);K.bolts(-0.58,1.0,-0.26,1.0,0.13,4,0.014);for(let q=0;q<4;q++)K.box(-0.56+q*0.08,-0.52+q*0.08,0.68,0.78,0.12,0.126,BK);R.tb([[0.0,0.6,s*(hw+0.1)],[-0.2,0.5,s*(hw+0.04)],[-0.5,0.46,s*(hw-0.1)]],0.03,0.08,DK);}
  for(const e of[-1,1]){const x=hl*0.92,w=e*hw*0.8;uaChain(R,[x,0.48,w],[x,0.26,w],0.04,'#a8adb0');uaLamp(R,x+0.02,0.07,w,0.11,0.18,pu,DK);}
  R.ant(-0.86,1.2,-0.5,1.1,0.02);R.cy([-0.8,1.1,0.8],[-0.8,1.72,0.8],0.016,'#8a9090',8);R.hu([[-0.84,0.04,1.72,1.84],[-0.76,0.04,1.72,1.84]],0.02,0.01,C.lo,0.8);};
// 2 とげ付き二段の連装砲塔（絵 1190）：さびの浮いた丸い下の殻、その上に緑の平たい胴ととげの輪、上下にずれた長い砲2本
TURNFN.uatwin=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.5,1.06),{BK,DK,GY}=W4,w1=shadeHex(CAB,1.22),bl=UAC.bl,bn=UAC.bn;
  R.cy([0,0.1,0],[0,0.24,0],0.7,DK,28);t8Foot(R,0.76,0.1,0.24,C);
  const D=uaDrum(R,[[0.16,0.92,0.8,0.02],[0.22,1.12,0.94,0.04],[0.36,1.24,1.04,0.06],[0.52,1.22,1.04,0.04],[0.68,1.08,0.98,0],[0.78,0.94,0.9,-0.04]],w1,0.72,48);
  for(const u of[0.07,0.19,0.31,0.43,0.57,0.69,0.81,0.93])D.ver(u,0.1,0.98);D.seam(0.12);
  {const r=t9Rn(5);for(let q=0;q<54;q++){const u=r(),t=0.16+r()*0.7,K=D.at(t,u);if((u<0.06||u>0.94)&&t<0.6)continue;const a=r();if(a<0.42){const h=0.1+r()*0.24,w=0.02+r()*0.05;K.poly([[-w,0.02],[w,0.02],[w*0.7,-h*0.5],[w*0.2,-h],[-w*0.4,-h*0.6]],-0.006,0.004,UAC.rs);}else t8Bit(R,K,0,0,0.9,r,C);}}
  for(const [u,t,a] of[[0.1,0.66,0.07],[0.17,0.6,0.06],[0.9,0.62,0.07],[0.83,0.56,0.06]]){const K=D.at(t,u);K.pan(-a*1.2,a*1.2,-a*1.1,a*1.1,0.02,-0.02,0.06,DK);K.ring(K.ci(0,0,a*0.9,14),K.ci(0,0,a*0.6,14),0.05,0.09,GY);K.poly(K.ci(0,0,a*0.62,12),0.05,0.07,'#3a70c0',{em:1,glow:0.3});}
  // 前のすき間：奥の黒と縦の格子、上の灯りの集まり
  for(let q=-5;q<=5;q++){const K=D.at(0.36,q*0.013+1,0);K.pan(-0.052,0.052,-0.09,0.08,0.01,-0.01,0.01,BK);K.box(-0.014,0.014,-0.085,0.075,0.01,0.04,bl);}for(const e of[-1,1]){const K=D.at(0.36,e*0.079+1,0);K.pan(-0.03,0.03,-0.13,0.12,0.02,-0.02,0.07,C.c);}
  for(let q=0;q<7;q++){const K=D.at(0.66+(q%2)*0.07,1+(q-3)*0.013);K.ring(K.ci(0,0,0.045,12),K.ci(0,0,0.03,12),-0.01,0.06,q%3?C.c:GY);K.poly(K.ci(0,0,0.032,10),0,0.02,q===2?'#c84030':BK);}
  // ふちの、かごで守った黄色い灯り
  for(const u of[0.12,0.88,0.985]){const p=D.P(0.97,u),x=p[0],z=p[2],y=p[1]+0.13;R.cy([x,p[1],z],[x,p[1]+0.05,z],0.05,DK,12);R.la([[x-0.08,0.06],[x-0.02,0.085],[x+0.05,0.085]],y,z,C.hi,16);const F=R.fr(x+0.05);F.poly(F.ci(z,y,0.07,16),0,0.03,'#f0b830',{em:1,glow:0.45},0.8);F.ring(F.ci(z,y,0.1,16),F.ci(z,y,0.08,16),0.02,0.05,UAC.wt);F.tube([[z-0.09,y,0.05],[z,y,0.075],[z+0.09,y,0.05]],0.01,6,UAC.wt);F.tube([[z,y-0.09,0.05],[z,y,0.075],[z,y+0.09,0.05]],0.01,6,UAC.wt);}
  // わき：四角い枠のふた・曲がった青い管・後ろの丸い先
  for(const s of[-1,1]){const u=s>0?0.31:0.69,K=D.at(0.66,u);K.frame(-0.12,0.12,-0.12,0.1,0.03,0.035,-0.02,0.06,UAC.wt);K.pan(-0.08,0.08,-0.08,0.06,0.02,-0.01,0.02,C.lo);R.tb([[-0.62,0.66,s*0.94],[-0.7,0.58,s*1.06],[-0.72,0.36,s*1.08],[-0.62,0.24,s*0.94]],0.07,0.14,bl,12);for(const y of[0.36,0.46,0.56])R.cy([-0.71,y-0.012,s*1.07],[-0.71,y+0.012,s*1.07],0.085,UAC.b2,12);R.la([[-1.36,0.05],[-1.3,0.1],[-1.0,0.15],[-0.9,0.16]],0.52,s*0.42,C.c,14);}
  // 上の胴（後ろ寄り）：二つの段と、輪になったとげ
  R.cy([-0.14,0.76,0],[-0.14,0.86,0],0.74,UAC.b2,30);for(let q=0;q<16;q++){const t=q*0.3927;R.cy([-0.14+Math.cos(t)*0.75,0.8,Math.sin(t)*0.75],[-0.14+Math.cos(t)*0.81,0.8,Math.sin(t)*0.81],0.04,q%2?GY:bl,8);}
  const A=uaDrum(R,[[0.84,0.82,0.78,-0.18],[0.9,0.92,0.88,-0.18],[1.1,0.93,0.89,-0.18],[1.2,0.86,0.82,-0.18],[1.24,0.72,0.7,-0.18]],C.c,0.78,44);for(let q=0;q<10;q++)A.ver(q/10+0.05,0.05,0.96);
  {const r=t9Rn(23);for(let q=0;q<34;q++)t8Bit(R,A.at(0.3+r()*0.36,0.07+r()*0.86),0,0,0.85,r,C);for(let q=0;q<10;q++){const K=A.at(0.5,0.12+0.76*r()),h=0.08+r()*0.1;K.poly([[-0.02,0.03],[0.02,0.03],[0.012,-h*0.5],[0,-h]],-0.006,0.004,UAC.rs);}}
  for(let q=0;q<17;q++){const u=0.1+q*0.05,K=A.at(0.86,u);uaSpk(K,0,0,q%3===0?0.44:0.29,0.04,q%3===1?bn:bl,0,0.5);}for(let q=0;q<7;q++){const K=A.at(0.5,0.34+q*0.053);uaSpk(K,0,0,0.26,0.034,q%2?bn:bl,0,0.1);}
  t9Bits(R,R.tp(1.24),-0.7,0.3,-0.5,0.5,12,61,C,0.8);t9Bx(R,-0.06,-0.4,0.13,1.2,1.32,0.36,C.hi,C.lo,2,0.03);uaHatch(R,-0.4,1.23,-0.22,0.17,C);
  // 発煙筒と、わきの砲座（青い機械）
  for(const s of[-1,1]){for(let q=0;q<2;q++)R.tb([[-0.5-q*0.12,0.96,s*0.9],[-0.46-q*0.12,1.2,s*1.02]],0.045,0,UAC.b3,12);R.hu([[0.42,0.1,0.8,0.92],[0.72,0.1,0.8,0.92]],0.03,0.02,DK,s*0.6);R.hu([[0.5,0.08,0.9,1.0],[0.74,0.07,0.91,0.99]],0.02,0.02,bl,s*0.62);R.la([[0.72,0.03],[1.1,0.025]],0.95,s*0.62,UAC.b2,10);R.la([[1.06,0.04],[1.12,0.04]],0.95,s*0.62,GY,10);}
  // 砲2本：前の箱の受けと、つなぎ目のある長い砲身。片方が少し高い
  E.hu([[0.2,0.5,0.9,1.2],[0.62,0.48,0.9,1.2],[0.72,0.42,0.93,1.17]],0.05,0.04,UAC.wt);for(const e of[-1,1]){const K=E.sd(e,0.49);K.ring(K.ci(0.5,1.05,0.12,18),K.ci(0.5,1.05,0.08,18),-0.02,0.08,GY);K.poly(K.ci(0.5,1.05,0.06,14),0,0.14,UAC.rs,null,0.8);K.bolts(0.28,0.95,0.28,1.15,0,3,0.016);}
  for(const e of[-1,1]){const z=e*0.25,y=1.04+(e>0?0.07:-0.02),L=e>0?2.5:2.75,n=(L-0.82)/5;E.la([[0.66,0.15],[0.74,0.17],[0.82,0.17],[0.86,0.135]],y,z,C.lo,22);let x=0.82;for(let q=0;q<5;q++){const r0=0.128-q*0.009;E.la([[x,r0],[x+n-0.02,r0-0.006]],y,z,q%2?C.c:C.hi,22);E.la([[x+n-0.034,r0+0.004],[x+n-0.028,r0+0.012],[x+n-0.006,r0+0.012],[x+n,r0+0.002]],y,z,C.lo,22);x+=n;}
    E.la([[L-0.14,0.1],[L-0.12,0.112],[L+0.02,0.112],[L+0.03,0.098]],y,z,C.hi,22);E.la([[L+0.03,0.066],[L+0.034,0.066]],y,z,BK,16);t8Brl(E,0.9,L-0.2,y,z,0.126,0.092,C,3,e*1.0);}
  R.ant(-0.96,1.16,0.36,1.5,0.1);R.ant(0.1,1.22,-0.5,0.5,0.05);};
// 3 極太の長砲の砲塔（絵 1191）：低く長い鋳物の胴が左右に割れ、真ん中から極太の長い砲。下に青い機械の列、上にとげの列
TURNFN.ualong=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.5,0.78),{BK,DK,GY}=W4,bl=UAC.bl,b2=UAC.b2;
  R.cy([0,0.1,0],[0,0.4,0],0.62,b2,28);
  for(const s of[-1,1]){R.la([[-0.86,0.1],[-0.8,0.14],[-0.2,0.14],[-0.16,0.17],[0.0,0.17],[0.04,0.13],[0.6,0.13],[0.66,0.1]],0.3,s*0.66,bl,18);for(const x of[-0.66,-0.46,0.16,0.34,0.5])R.la([[x-0.02,0.165],[x+0.02,0.165]],0.3,s*0.66,x>0?UAC.b3:b2,18);R.la([[-0.5,0.07],[0.5,0.07]],0.16,s*0.62,DK,12);const K=R.sd(s,0.8);K.ring(K.ci(-0.08,0.3,0.13,18),K.ci(-0.08,0.3,0.08,18),-0.04,0.06,bl);K.poly(K.ci(-0.08,0.3,0.08,14),0,0.03,BK);K.poly(K.ci(-0.08,0.3,0.04,10),0.03,0.08,GY);
    for(const x of[0.46,0.74]){R.cy([x,0.12,s*0.46],[x,0.44,s*0.46],0.06,UAC.wt,12);for(const y of[0.18,0.27,0.36])R.cy([x,y-0.016,s*0.46],[x,y+0.016,s*0.46],0.085,x>0.5?GY:b2,12);}R.tb([[0.7,0.4,s*0.3],[0.84,0.26,s*0.36],[0.6,0.14,s*0.4]],0.03,0.08,DK);}
  R.cy([0.6,0.28,-0.4],[0.6,0.28,0.4],0.1,bl,16);for(let q=0;q<5;q++)R.cy([0.6,0.28,-0.3+q*0.15-0.02],[0.6,0.28,-0.3+q*0.15+0.02],0.13,q%2?GY:b2,14);
  // 左右の頬（前がふくらむ鋳物）と後ろの胴
  const Q=[[0.36,[[0.5,0.46],[0.92,0.56],[0.86,0.86],[0.3,1.08]]],[-0.2,[[0.6,0.42],[1.0,0.54],[0.92,0.9],[0.34,1.16]]],[-0.8,[[0.6,0.42],[0.98,0.52],[0.88,0.92],[0.34,1.12]]],[-1.2,[[0.54,0.46],[0.84,0.56],[0.76,0.86],[0.3,0.98]]],[-1.44,[[0.44,0.56],[0.66,0.62],[0.6,0.78],[0.26,0.86]]]];
  R.fa(Q,C.c);t8Skin(R,Q,[-0.1,-0.52,-0.94],[[0.3,-1.1,1,0.1,12],[0.3,-1.1,1,0.92,12],[0.2,-1.0,2,0.9,10]]);t8Gr2(R,Q,1,0.2,-0.4,5,7,C);t8Gr2(R,Q,2,0.2,-1.0,9,15,C);t8Gr2(R,Q,0,0.2,-1.2,7,31,C);
  for(const e of[-1,1]){const z=e*0.62,E1=tbPod(R,[[0.94,0.1,0.62,0.12,z],[0.9,0.19,0.64,0.18,z],[0.78,0.27,0.67,0.25,z],[0.56,0.34,0.71,0.31,z],[0.24,0.36,0.76,0.34,z*0.98]],C.c,0.82,30);const an=a=>e>0?a:Math.PI-a;tbBits(E1,0.3,0.86,an(-0.5),an(1.4),16,e+12,1,C);E1.seam(0.42,0,6.283);for(const x of[0.72,0.5])uaKnot(E1.at(x,an(0.5)),0.06,C);}
  // 砲の受け：大きな丸い塊と押さえの輪
  E.la([[0.1,0.3],[0.5,0.36],[0.78,0.36],[0.94,0.31],[1.02,0.26]],0.78,0,C.lo,26);E.la([[0.98,0.28],[1.02,0.31],[1.12,0.31],[1.16,0.26]],0.78,0,C.hi,26);for(let q=0;q<12;q++){const t=q*0.5236;E.cy([1.06,0.78+Math.cos(t)*0.315,Math.sin(t)*0.315],[1.06,0.78+Math.cos(t)*0.34,Math.sin(t)*0.34],0.026,GY,6);}
  for(const e of[-1,1])for(const y of[0.66,0.88]){E.la([[0.86,0.09],[0.92,0.1],[1.12,0.1],[1.15,0.08]],y,e*0.37,UAC.b4,14);E.la([[1.15,0.05],[1.18,0.05]],y,e*0.37,DK,10);}
  {const m0=E.M;uaRe(E,(x,y,z)=>m0(x>1.1?1.1+(x-1.1)*0.78:x,y,z));}
  // 砲身：巻き板の帯、上の線、先のふくらみ
  const r=x=>0.235-(x-1.1)*0.024;E.la([[1.1,0.25],[1.24,0.25],[1.28,0.232],[3.5,0.176]],0.78,0,C.c,30);for(let q=0;q<10;q++){const x=1.42+q*0.2,a=r(x);E.la([[x-0.01,a+0.002],[x-0.004,a+0.012],[x+0.02,a+0.012],[x+0.026,a+0.002]],0.78,0,q%3?C.lo:C.hi,30);for(const e of[-1,1])E.cy([x+0.1,0.78+0.8*a,e*a*0.6],[x+0.1,0.78+0.87*a,e*a*0.66],0.014,UAC.rs,6);}t8Brl(E,1.4,3.3,0.78,0,0.232,0.184,C,3,0.4);
  E.la([[3.42,0.185],[3.46,0.21],[3.6,0.215],[3.64,0.19]],0.78,0,UAC.b3,30);E.la([[3.62,0.19],[3.68,0.225],[3.9,0.235],[4.04,0.225],[4.08,0.175],[4.22,0.165],[4.24,0.15]],0.78,0,C.c,30);E.la([[4.24,0.115],[4.246,0.115]],0.78,0,BK,24);E.la([[4.1,0.172],[4.13,0.18],[4.16,0.172]],0.78,0,C.lo,28);E.hu([[3.72,0.05,0.99,1.06],[3.9,0.05,0.99,1.08]],0.02,0.02,C.hi,0);E.la([[3.8,0.05],[3.96,0.05]],1.12,0.06,DK,12);for(const e of[-1,1])for(const v of[-0.6,0.5]){const K=E.sd(e,0.19);K.pan(3.74,3.92,0.78+v*0.18-0.03,0.78+v*0.18+0.03,0.02,-0.02,0.022,BK);}
  // 上：とげの列、窓の付いた見張り、機関銃、わきの手すりと開いた窓
  for(let q=0;q<9;q++){const x=0.3-q*0.17,a=t8At(Q,x,3);for(const e of[-1,1]){const K=R.fc([x,a[1]-0.02,e*(a[0]+0.02)],[1,0,0],[0,0,1],[0,1,e*0.3]);uaSpk(K,0,0,q%2?0.2:0.28,0.032,bl,-0.2,0);}}
  uaHatch(R,-0.3,1.13,0.14,0.2,C);{R.cy([-0.02,1.12,-0.12],[-0.02,1.18,-0.12],0.13,C.lo,16);R.hu([[-0.14,0.1,1.18,1.42],[0.08,0.1,1.18,1.42],[0.1,0.08,1.2,1.4]],0.02,0.02,UAC.b2,-0.12);const F=R.fr(0.1);F.pan(-0.2,-0.04,1.22,1.39,0.02,0,0.01,'#a8c8e0',{em:1,glow:0.2});}
  R.cy([-0.8,1.08,-0.12],[-0.8,1.16,-0.12],0.13,C.hi,16);R.cam(-0.72,1.14,-0.12,0.2,0.1,0.2,DK,'#4a78b8',2);t9Mg(R,0.22,1.26,-0.26,0.7,C,0.8);
  {const K=R.tp(1.15);for(const [u,v,w,h] of[[-0.56,-0.24,0.2,0.16],[-0.56,0.2,0.2,0.2],[-0.1,0.24,0.16,0.14]])R.lid(K,u,v,w,h,C.hi,1);}
  for(const s of[-1,1]){const K=t8Face(R,Q,s,-0.5,-0.9,1);K.grip(0.04,0.06,0.04,0.34,0,0.09,0.02,UAC.wt);K.grip(0.22,0.06,0.22,0.34,0,0.09,0.02,UAC.wt);K.grip(0.04,0.34,0.22,0.34,0.07,0.02,0.018,UAC.wt);const J=t8Face(R,Q,s,-0.84,-1.1,1);J.pan(0,0.26,0.06,0.34,0.02,-0.01,0.06,C.hi,null,0.95);J.pan(0.05,0.21,0.12,0.28,0.015,0.05,0.064,BK);J.frame(0.04,0.22,0.11,0.29,0.02,0.015,0.05,0.09,UAC.wt);for(let q=0;q<3;q++)J.box(0.06,0.2,0.15+q*0.045,0.16+q*0.045,0.064,0.08,DK);}
  R.ant(-1.0,1.0,0.36,1.3,0.06);R.ant(0.02,1.14,0.3,1.2,0.04);};
// 4 葉巻形の大砲塔（絵 1192）：前後に長い多面の丸い胴。鼻先に青い筒の束、上に小さな砲座と長い砲、後ろの下に筒の束、四つ穴の窓板
TURNFN.uacigar=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.55,1.5),{BK,DK,GY}=W4,bl=UAC.bl,b2=UAC.b2,bn=UAC.bn,PI=Math.PI;
  R.cy([0,0.1,0],[0,0.3,0],0.6,b2,28);R.cy([0,0.18,0],[0,0.25,0],0.68,C.lo,28);t8Foot(R,0.72,0.1,0.26,C);R.cy([0,0.28,0],[0,0.4,0],0.8,DK,30);
  const S=[[1.46,0.2,0.8,0.12],[1.42,0.3,0.8,0.2],[1.24,0.5,0.81,0.33],[0.9,0.74,0.83,0.45],[0.4,0.92,0.85,0.52],[-0.2,0.96,0.86,0.53],[-0.7,0.84,0.85,0.46],[-1.1,0.68,0.83,0.38],[-1.5,0.56,0.82,0.32],[-1.62,0.46,0.82,0.26]],P=tbPod(R,S,C.c,0.86,16);
  for(const x of[1.1,0.62,0.1,-0.45,-0.95,-1.36])P.seam(x,0,PI*2);for(const a of[0.12,0.3,0.5,0.7,0.88])P.line(PI*a,-1.4,1.2);
  tbBits(P,-1.4,1.1,-0.5,PI+0.5,96,31,1,C);
  // 鼻先：青い筒の束と小さな灯り
  {const rr=t9Rn(9);for(let q=0;q<15;q++){const t=q*2.4,d=0.05+0.31*Math.sqrt(q/15),z=Math.cos(t)*d*1.1,y=0.8+Math.sin(t)*d*0.72,x=1.48-d*d*0.9,r=0.038+rr()*0.022;R.la([[x-0.16,r],[x+0.04,r],[x+0.05,r*0.85]],y,z,q%4?bl:C.lo,12);R.la([[x+0.05,r*0.6],[x+0.054,r*0.6]],y,z,q===4?'#c84030':q===7?'#d8c040':BK,10);}}
  // 四つ穴・二つ穴の窓板
  for(const e of[-1,1]){const an=a=>e>0?a:PI-a;for(const [x,a,n] of[[0.42,0.3,4],[-0.08,0.3,4],[0.42,0.86,2],[0.1,0.95,2],[-0.5,0.8,2]]){const K=P.at(x,an(a));K.pan(-0.13,0.13,n>2?-0.13:-0.07,n>2?0.13:0.07,0.03,-0.04,0.035,C.hi,null,0.94);for(const u of[-0.06,0.06])for(const v of n>2?[-0.06,0.06]:[0]){K.ring(K.ci(u,v,0.05,12),K.ci(u,v,0.034,12),0.03,0.06,C.lo);K.poly(K.ci(u,v,0.036,10),0.03,0.04,BK);}}
    {const K=P.at(0.92,an(0.2));K.pan(-0.15,0.15,-0.08,0.08,0.03,-0.04,0.1,C.hi,null,0.9);K.tube([[0.04,0.0,0.1],[0.02,0.02,0.2]],0.03,8,b2);K.poly(K.ci(-0.1,-0.04,0.03,10),0.08,0.12,'#e8d040',{em:1,glow:0.3});}
    {const K=P.at(-0.82,an(0.6));for(const v of[-0.06,0.06]){K.tube([[0,v,-0.03],[0,v+0.02,0.14]],0.05,12,bl);K.poly(K.ci(0,v+0.02,0.034,10),0.139,0.143,BK);}}
    {const K=P.at(-0.5,an(-0.1));K.ring(K.ci(0,0,0.1,16),K.ci(0,0,0.065,16),-0.03,0.09,bl);K.poly(K.ci(0,0,0.067,14),-0.02,0.01,BK);}{const K=P.at(0.66,an(-0.2));K.tube([[0,0,-0.03],[0,0.01,0.15]],0.06,12,b2);}
    {const K=P.at(-1.2,an(0.25));K.pan(-0.1,0.1,-0.05,0.07,0.03,-0.02,0.05,UAC.wt,null,0.85);}
    const r=t9Rn(40+e);for(let q=0;q<26;q++){const x=1.2-q*0.1,a=[0.95,0.45,0.15,-0.25][q%4]+r()*0.2;uaSpk(P.at(x,an(a)),0,0,0.12+r()*0.14,0.022+r()*0.008,q%3?bn:bl,0,-0.2);}
    for(let q=0;q<3;q++)for(let w=0;w<2;w++){const z=e*(0.16+q*0.17),x=-1.02+w*0.18;R.tb([[x,0.56,z],[x-0.14,0.28-w*0.03,z]],0.075,0,q%2?b2:bl,12);R.tb([[x-0.13,0.3-w*0.03,z],[x-0.155,0.25-w*0.03,z]],0.088,0,DK,12);}}
  // 上の段：低い塔、旗、砲座
  R.cy([0.02,1.32,0],[0.02,1.42,0],0.46,C.lo,24);R.cy([0.02,1.42,0],[0.02,1.46,0],0.42,C.hi,24);for(let q=0;q<12;q++){const t=q*0.5236;R.cy([0.02+Math.cos(t)*0.38,1.46,Math.sin(t)*0.38],[0.02+Math.cos(t)*0.38,1.49,Math.sin(t)*0.38],0.03,q%3?C.lo:GY,8);}uaHatch(R,-0.14,1.45,0.14,0.16,C);
  R.cy([0.04,1.45,-0.2],[0.04,2.1,-0.2],0.012,DK,6);{const K=R.sd(1,-0.2);K.poly([[0.04,1.92],[0.26,1.96],[0.24,2.1],[0.04,2.08]],-0.004,0.004,'#d82c3c');K.bar([0.1,1.97,0.006],[0.19,2.05,0.006],0.014,'#f0ece4');K.bar([0.1,2.05,0.006],[0.19,1.97,0.006],0.014,'#f0ece4');}
  R.ant(0.3,1.44,0.2,0.9,0.03);
  // 前寄りの砲座：青い首、とげのある箱、長い砲
  const G1=[[0.94,[[0.12,1.4],[0.18,1.46],[0.17,1.6],[0.12,1.66]]],[0.6,[[0.2,1.36],[0.27,1.44],[0.26,1.64],[0.17,1.74]]],[0.36,[[0.16,1.38],[0.22,1.46],[0.2,1.62],[0.14,1.7]]]];R.cy([0.6,1.24,0],[0.6,1.38,0],0.2,b2,18);E.fa(G1,C.c);t8Skin(E,G1,[0.74,0.5],[[0.88,0.4,1,0.2,6]]);t8Gr2(E,G1,1,0.88,0.42,4,3,C);for(const e of[-1,1]){const K=t8Face(E,G1,e,0.7,0.5,1);K.ring(K.ci(0.08,0.1,0.07,14),K.ci(0.08,0.1,0.045,14),-0.01,0.05,bl);K.poly(K.ci(0.08,0.1,0.046,12),0,0.02,BK);for(let q=0;q<4;q++){const K2=E.fc([0.84-q*0.13,1.69-0.02*Math.abs(q-1),e*0.13],[1,0,0],[0,0,1],[0,1,e*0.3]);uaSpk(K2,0,0,0.18+0.04*(q%2),0.024,q%2?bl:bn,-0.15,0);}}
  E.la([[0.9,0.1],[0.96,0.13],[1.1,0.13],[1.14,0.1]],1.53,0,bl,18);E.la([[1.1,0.09],[2.5,0.062]],1.53,0,C.c,20);t8Brl(E,1.2,2.3,1.53,0,0.09,0.067,C,4,0.5);for(let q=0;q<5;q++)uaSpk(E.fc([1.2+q*0.1,1.612,0],[1,0,0],[0,0,1],[0,1,0]),0,0,0.15,0.018,UAC.rs,-0.2,0);
  E.la([[2.42,0.066],[2.45,0.088],[2.6,0.09],[2.64,0.074]],1.53,0,C.hi,18);E.la([[2.64,0.05],[2.645,0.05]],1.53,0,BK,12);
  uaRodGun(R,-0.86,1.3,0.0,0.62,C);};
// 長い棒の小さな砲座：s＝大きさ。前に太い筒2本、後ろの上へ長い棒
function uaRodGun(G,x,y,z,s,C){const {BK}=W4,bl=UAC.bl,b2=UAC.b2,X=a=>x+a*s,Y=a=>y+a*s;
  G.cy([x,Y(-0.12),z],[x,Y(0.06),z],0.3*s,b2,18);const S=[[X(0.5),0.2*s,Y(0.26),0.16*s,z],[X(0.42),0.3*s,Y(0.27),0.22*s,z],[X(0.1),0.4*s,Y(0.28),0.27*s,z],[X(-0.4),0.4*s,Y(0.27),0.25*s,z],[X(-0.68),0.32*s,Y(0.25),0.19*s,z],[X(-0.74),0.24*s,Y(0.25),0.14*s,z]],P=tbPod(G,S,C.c,0.62,22);for(const q of[0.26,-0.06,-0.44])P.seam(X(q),0,6.283);for(const a of[0.28,0.72])P.line(Math.PI*a,X(-0.66),X(0.4));tbBits(P,X(-0.6),X(0.34),-0.3,Math.PI+0.3,22,(s*20|0)+1,0.9*s+0.12,C);
  for(const e of[-1,1]){const w=z+e*0.17*s;G.la([[X(0.34),0.15*s],[X(0.5),0.16*s],[X(0.52),0.13*s],[X(0.84),0.125*s],[X(0.86),0.15*s],[X(0.96),0.15*s],[X(0.98),0.12*s]],Y(0.26),w,bl,18);for(const q of[0.6,0.68,0.76])G.la([[X(q-0.015),0.142*s],[X(q+0.015),0.142*s]],Y(0.26),w,b2,18);G.la([[X(0.98),0.085*s],[X(0.985),0.085*s]],Y(0.26),w,BK,14);
    const an=a=>e>0?a:Math.PI-a;for(const q of[-0.16,-0.36]){const K=P.at(X(q),an(0.25));K.ring(K.ci(0,0,0.08*s,14),K.ci(0,0,0.05*s,14),-0.02,0.05*s,C.hi);K.poly(K.ci(0,0,0.052*s,12),-0.01,0.01,BK);}for(let q=0;q<4;q++)uaSpk(P.at(X(0.2-q*0.2),an(1.0)),0,0,(0.2+0.06*(q%2))*s,0.03*s,q%2?UAC.bn:bl,0,-0.2);}
  // 斜め後ろの上へ伸びる長い棒（先に玉）
  const p=[X(-0.5),Y(0.48),z],d=norm([-0.62,0.78,0]),at=t=>v3.add(p,v3.mul(d,t*s));G.cy([p[0],Y(0.36),z],at(0.04),0.12*s,b2,14);G.cy(at(0),at(0.3),0.075*s,bl,14);for(const t of[0.08,0.16,0.24])G.cy(at(t-0.015),at(t+0.015),0.095*s,b2,14);G.cy(at(0.3),at(1.25),0.038*s,UAC.b3,10);G.cy(at(0.7),at(0.74),0.055*s,bl,10);G.cy(at(1.22),at(1.28),0.05*s,b2,10);G.cy(at(1.28),at(1.36),0.07*s,bl,12);G.cy(at(1.36),at(1.4),0.045*s,b2,10);}
// 5 二つの大箱砲塔（絵 1193）：舟形の低い席のまわりに、先の割れた大きな箱が左右2つ。上に太い入れ子の筒、下に赤い帯の樽
TURNFN.uabox=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0.0,0.96),{BK,DK,GY}=W4,b2=UAC.b2,pu='#8a8ca6',g='#4c545a';
  R.cy([0,0.1,0],[0,0.34,0],0.36,pu,22);for(const y of[0.16,0.24,0.32])R.cy([0,y-0.016,0],[0,y+0.016,0],0.42,b2,22);t8Foot(R,0.5,0.1,0.28,C);
  // 真ん中の舟形の席：前の斜めの板、低い縁、座席
  const Q=[[0.98,[[0.28,0.6],[0.36,0.66],[0.36,0.72],[0.3,0.76]]],[0.8,[[0.34,0.42],[0.5,0.56],[0.5,0.76],[0.42,0.82]]],[0.2,[[0.36,0.3],[0.56,0.48],[0.56,0.84],[0.46,0.9]]],[-0.6,[[0.36,0.32],[0.54,0.48],[0.54,0.86],[0.42,0.94]]],[-0.84,[[0.28,0.42],[0.42,0.54],[0.42,0.8],[0.34,0.86]]]];R.fa(Q,C.c);t8Skin(R,Q,[0.5,-0.1],[[0.76,-0.7,1,0.1,10],[0.76,-0.7,1,0.9,10]]);t8Gr2(R,Q,1,0.76,-0.6,6,5,C);t8Gr2(R,Q,0,0.76,-0.6,8,9,C);
  {const L=R.fc([0.8,0.42,0],[0,0,1],[0.18,0.18,0],[1,-1,0]);t9Bits(R,L,-0.32,0.32,0.03,0.22,6,12,C,0.8);const T=R.tp(0.9);T.pan(0.24,0.74,-0.36,0.36,0.08,-0.06,0.004,DK);T.frame(0.22,0.76,-0.38,0.38,0.1,0.05,-0.06,0.05,C.hi);for(const z of[-0.2,0.0,0.2]){R.hu([[0.32,0.075,0.9,0.95],[0.52,0.075,0.9,0.96]],0.02,0.02,'#3a4a78',z);R.hu([[0.26,0.075,0.94,1.15],[0.33,0.07,0.94,1.13]],0.02,0.02,'#3a4a78',z);}
    const F=R.fr(0.98);for(const u of[-0.2,0.2]){F.ring(F.ci(u,0.68,0.05,12),F.ci(u,0.68,0.034,12),-0.02,0.04,C.lo);F.poly(F.ci(u,0.68,0.036,12),-0.01,0.01,BK);}for(const e of[-1,1])R.tb([[0.86,0.62,e*0.2],[0.95,0.5,e*0.22],[0.8,0.4,e*0.2]],0.026,0.06,UAC.rs);}
  uaHatch(R,-0.14,0.93,0,0.18,C);R.hu([[-0.7,0.26,0.88,1.04],[-0.4,0.28,0.88,1.06]],0.05,0.03,C.lo);R.cam(-0.36,1.02,-0.0,0.2,0.14,0.2,C.hi,'#4a78b8');
  for(const e of[-1,1]){const z=e*0.98;
    // つなぎの太い腕と関節の輪
    E.cy([-0.1,0.86,e*0.4],[-0.1,0.92,e*0.76],0.2,C.lo,20);E.cy([-0.1,0.88,e*0.52],[-0.1,0.89,e*0.6],0.25,pu,20);R.tb([[0.2,0.6,e*0.5],[0.26,0.5,e*0.74],[0.0,0.46,e*0.8]],0.05,0.12,DK,10);
    // 大きな箱：多面の長い胴
    const H=[[0.5,[[0.2,0.82],[0.3,0.9],[0.3,1.22],[0.2,1.32]]],[0.3,[[0.24,0.76],[0.35,0.88],[0.34,1.26],[0.22,1.38]]],[-0.7,[[0.24,0.76],[0.35,0.88],[0.34,1.26],[0.22,1.38]]],[-0.98,[[0.18,0.84],[0.27,0.94],[0.26,1.2],[0.18,1.28]]]];E.fa(H,C.c,z);
    for(const s of[-1,1]){const K=E.fc([0.3,0.88,z+s*0.35],[-1,0,0],[0,1,-s*0.03],[0,0,s]);K.bolts(0.04,0.04,0.96,0.04,0,9,0.018);K.bolts(0.04,0.34,0.96,0.34,0,9,0.018);K.pan(0.06,0.5,0.08,0.3,0.04,-0.01,0.025,C.hi,null,0.97);K.pan(0.56,0.94,0.08,0.3,0.04,-0.01,0.02,C.lo,null,0.97);for(const u of[0.16,0.28,0.4]){K.ring(K.ci(u,0.19,0.045,12),K.ci(u,0.19,0.028,12),0.02,0.04,C.lo);K.poly(K.ci(u,0.19,0.028,10),0.02,0.028,BK);}t9Bits(E,K,0.58,0.92,0.1,0.28,5,70+s+e,C,0.8);const L=E.fc([0.3,1.26,z+s*0.34],[-1,0,0],[0,0.12,-s*0.12],[0,1,s]);t9Bits(E,L,0.06,0.94,0.02,0.15,8,90+s+e,C,0.8);L.bolts(0.04,0.015,0.96,0.015,0,9,0.014);}
    for(const x of[0.06,-0.34])E.seam([[x,0.76,z-0.24],[x,0.88,z-0.356],[x,1.26,z-0.346],[x,1.385,z-0.22],[x,1.385,z+0.22],[x,1.26,z+0.346],[x,0.88,z+0.356],[x,0.76,z+0.24]]);
    // 先の3本：角ばった太い指（上・中・下）と、間の暗い機械
    E.hu([[0.4,0.22,0.86,1.28],[0.86,0.2,0.88,1.26]],0.04,0.04,g,z);for(const [y0,y1,l,w] of[[1.2,1.42,1.42,0.3],[0.98,1.15,1.22,0.33],[0.72,0.92,1.36,0.29]]){E.hu([[0.36,w*0.9,y0+0.02,y1-0.02],[0.5,w,y0,y1],[l-0.1,w*0.94,y0+0.01,y1-0.01],[l,w*0.78,y0+0.04,y1-0.04]],0.045,0.04,C.hi,z);E.hu([[l-0.34,w+0.012,y0-0.01,y1+0.01],[l-0.29,w+0.012,y0-0.01,y1+0.01]],0.045,0.04,C.lo,z);for(const s of[-1,1]){const K=E.sd(s,s*z+w);K.bolts(0.6,(y0+y1)/2,l-0.42,(y0+y1)/2,0,4,0.018);K.pan(l-0.24,l-0.14,(y0+y1)/2-0.035,(y0+y1)/2+0.035,0.01,-0.01,0.015,DK);}const F=E.fr(l);F.pan(z-w*0.5,z+w*0.5,y0+0.065,y1-0.065,0.02,-0.01,0.012,C.lo);F.poly(F.ci(z,(y0+y1)/2,0.03,10),0.01,0.016,BK);}
    for(const y of[0.95,1.18])for(const s of[-1,1])E.la([[0.5,0.035],[1.06,0.035],[1.07,0.05],[1.14,0.05]],y,z+s*0.12,b2,10);
    // 上の入れ子の太い筒と輪の取っ手（内側）
    const zi=e*0.6,y=1.3;E.la([[0.62,0.1],[0.6,0.16],[0.42,0.17],[0.4,0.21],[0.1,0.21],[0.08,0.175],[-0.3,0.175],[-0.32,0.15],[-0.6,0.15],[-0.64,0.11]],y,zi,C.c,22);for(const x of[0.34,0.22,-0.1])E.la([[x-0.016,x>0.1?0.222:0.188],[x+0.016,x>0.1?0.222:0.188]],y,zi,C.lo,22);{const F=E.fr(0.62);F.ring(F.ci(zi,y,0.13,18),F.ci(zi,y,0.09,18),-0.03,0.05,pu);F.poly(F.ci(zi,y,0.092,16),-0.02,0.01,b2);for(let q=0;q<6;q++)F.bolt(zi+Math.cos(q*1.047)*0.11,y+Math.sin(q*1.047)*0.11,0.05,0.014);F.poly(F.ci(zi,y,0.04,12),0.01,0.05,C.hi);}
    E.hu([[-0.2,0.07,1.02,1.2],[0.2,0.07,1.02,1.2]],0.03,0.03,C.lo,zi);E.tb([[-0.5,1.42,zi+e*0.06],[-0.5,1.72,zi+e*0.06],[-0.5,1.72,zi+e*0.3],[-0.5,1.36,zi+e*0.3]],0.045,0.08,C.hi,10);E.cy([-0.5,1.5,zi+e*0.1],[-0.5,1.5,zi+e*0.26],0.07,g,12);
    uaKeg(E,-0.62,0.42,0.58,z-e*0.04,0.2,C);E.hu([[-0.4,0.06,0.72,0.84],[0.2,0.06,0.72,0.84]],0.02,0.02,C.lo,z);}
  R.ant(-0.66,1.02,0.2,0.9,0.05);};
// 前後に寝かせた太い樽：x0〜x1、赤い帯と輪
function uaKeg(G,x0,x1,y,z,r,C){const g='#50585e',l=x1-x0,X=t=>x0+l*t;G.la([[X(0),r*0.7],[X(0.03),r*0.86],[X(0.1),r*0.95],[X(0.9),r*0.95],[X(0.97),r*0.84],[X(1),r*0.64]],y,z,g,24);for(const [t,w,c] of[[0.12,0.02,C.c],[0.3,0.025,C.hi],[0.5,0.02,C.c],[0.66,0.025,C.hi],[0.82,0.055,'#b03a34']])G.la([[X(t-w)-0.004,r*0.94],[X(t-w),r*1.06],[X(t+w),r*1.06],[X(t+w)+0.004,r*0.94]],y,z,c,24);
  for(let q=0;q<14;q++){const a=q*0.4488;G.la([[X(0.15),r*0.035],[X(0.74),r*0.035]],y+Math.cos(a)*r*0.95,z+Math.sin(a)*r*0.95,q%2?'#3c4448':'#6a747a',6);G.cy([X(0.82),y+Math.cos(a)*r*1.05,z+Math.sin(a)*r*1.05],[X(0.82),y+Math.cos(a)*r*1.1,z+Math.sin(a)*r*1.1],r*0.06,'#d8d0c0',6);}
  const F=G.fr(x1);F.ring(F.ci(z,y,r*0.6,20),F.ci(z,y,r*0.44,20),-0.02,0.04,C.lo);F.poly(F.ci(z,y,r*0.46,18),-0.01,0.01,'#2a2e32');F.poly(F.ci(z,y,r*0.2,12),0.01,0.06,UAC.b3,null,0.8);for(let q=0;q<6;q++)F.bolt(z+Math.cos(q*1.047)*r*0.52,y+Math.sin(q*1.047)*r*0.52,0.04,r*0.06);}
// 6 長い棒の小砲塔（絵 1192 の後ろの上）
TURNFN.uarod=function(cx,cz,top,B,U,it){const {R,E,C}=t8Begin(cx,cz,top,B,U,it,0,0.6);R.cy([0,0.1,0],[0,0.2,0],0.66,C.lo,24);R.cy([0,0.2,0],[0,0.3,0],0.5,UAC.b2,22);t8Foot(R,0.66,0.1,0.22,C);for(let q=0;q<8;q++){const t=q*0.785;R.cy([Math.cos(t)*0.58,0.2,Math.sin(t)*0.58],[Math.cos(t)*0.58,0.24,Math.sin(t)*0.58],0.035,W4.GY,8);}uaRodGun(E,0.0,0.44,0,1.25,C);R.ant(0.1,0.98,0.2,0.7,0.06);};
/* ---- その5 7〜11 とげの歩く戦車の脚5種類（横へ張り出す脚。歩き方・本数・置き方・調整は今までの脚と同じ。ua＝専用の形） ----
   節の座標：x＝節の先、y＝外（上）側、z＝車両の前後。足の座標：x＝外、y＝上（地面は −高さ） */
Object.assign(LEGT,{
  ua_spike:{n:'とげ殻の車輪の脚',sm:'大きなとげ・太い車輪',ang:[34,-110,-14],len:[1.75,2.35,.35],w:[.85,1.1,.8],col:'#8a9468',foot:'wheel',ua:'spike',fh:.78},
  ua_bone:{n:'青い骨のとげ殻の脚',sm:'丸い軸だらけの骨',ang:[10,-82,-18],len:[1.7,2.5,.4],w:[.8,1.05,.8],col:'#7c8a64',foot:'pad',ua:'bone',fh:.62},
  ua_track:{n:'履帯の脚',sm:'すねを履帯が回る',ang:[16,-94,-12],len:[1.75,2.5,.3],w:[.85,1.3,.8],col:'#8a9a58',foot:'pad',ua:'track',fh:.5,belt:1},
  ua_stone:{n:'太い履板と石の足の脚',sm:'とげの丸いひざ',ang:[20,-98,-12],len:[1.75,2.45,.4],w:[.8,1.2,.9],col:'#7e9a66',foot:'pad',ua:'stone',fh:.6},
  ua_wide:{n:'広い履帯の脚',sm:'とげの生えた幅広の帯',ang:[26,-98,-18],len:[1.85,2.8,.3],w:[.85,1.45,.8],col:'#8ea680',foot:'pad',ua:'wide',fh:.5,belt:1}});
{const _lg=legGeom;legGeom=function(){const G=_lg(),T=G.T;if(T&&T.ua&&G.c.toe==='std'){const nf=T.fh*G.f*(G.toeS||1);G.hip+=nf-G.fh;G.fh=nf;}return G;};}
const UAF=4,UAM={};
// すねの履帯の通り道：ひざの上の輪 → 外へふくらむ中ほど → 地面に着く輪（外側は +y）
function uaLoop(T,l,w,d){const a=Math.abs(Math.sin((T.ang[0]+T.ang[1])*Math.PI/180)),wide=T.ua==='wide',r0=w*(wide?0.4:0.42),r1=w*(wide?0.46:0.42),xe=l+(d-r1)/a;return Object.assign(bipLoop([[xe,w*0.02,r1],[xe*0.5,w*(wide?0.2:0.26),w*0.42],[-w*0.06,w*0.14,r0]]),{r0,r1,xe});}
// 履板の帯。f＝コマ
function uaBelt(P,T,LP,w,f){const wide=T.ua==='wide',hz=w*(wide?0.5:0.44),N=Math.round(LP.tot/(w*(wide?0.25:0.22))),p=LP.tot/N,th=w*0.05,r=t9Rn(wide?7:3),G=qdG(P),c1=wide?'#6f86a4':'#5f6c8c',c2=wide?'#5e7492':'#4c5876',c3='#333a4e';
  for(let q=0;q<N;q++){const [x,y,a]=LP.at((q-f/UAF)*p),c=Math.cos(a),s=Math.sin(a),B=(t0,t1,n0,n1,z0,z1,col,k)=>{k=k==null?1:k;const V=[],m=(t0+t1)/2;for(const n of[n0,n1])for(const [t,z] of[[t0,z0],[t1,z0],[t1,z1],[t0,z1]]){const g=n===n1?k:1,tt=m+(t-m)*g,zz=(z0+z1)/2+(z-(z0+z1)/2)*(1-(1-g)*0.4);V.push([x+tt*c+n*s,y+tt*s-n*c,zz]);}const o=[0,1,2].map(i=>(V[0][i]+V[6][i])/2);P.push(partOf([[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].map(F=>polyFace(F.map(i=>V[i]),col,o))));};
    const K=G.fc([x,y,0],[c,s,0],[0,0,1],[s,-c,0]),C={hi:c1,lo:c2,c:c1,dk:c3};
    if(wide){B(-p*0.5,p*0.5,-th*0.4,th*0.5,-hz*0.98,hz*0.98,c3);B(-p*0.47,p*0.47,th*0.3,th*1.5,-hz,hz,r()<0.5?c1:c2,0.86);for(const e of[-1,1])B(-p*0.36,p*0.36,-th,th*1.1,e*hz*1.0-w*0.03,e*hz*1.0+w*0.03,'#465470');
      // 板の上のさび・刻み・曲がったとげ
      for(let i=0;i<2;i++){const z=(r()*1.7-0.85)*hz;K.box(-p*0.1+r()*p*0.1,p*0.22,z-w*0.004,z+w*0.004,th*1.5,th*1.56,c3);}if(r()<0.5){const z=(r()*1.5-0.75)*hz;K.pan(-p*0.2,p*0.2,z-w*0.05,z+w*0.04,w*0.02,th*1.45,th*1.56,'#8a6a58');}
      const n=1+(r()<0.75?1:0);for(let i=0;i<n;i++){const z=hz*((i+0.2+r()*0.6)/n*1.8-0.9);uaSpk(uaOff(K,th*1.5),(r()-0.5)*p*0.4,z,w*(0.13+r()*0.09),w*0.022,r()<0.75?'#cdd2d4':UAC.bn,-0.35+r()*0.3,0);}}
    else{B(-p*0.5,p*0.42,-th*0.5,th*0.8,-hz,hz,c3);B(-p*0.3,p*0.36,th*0.7,th*1.7,-hz*0.98,hz*0.98,q%2?c1:c2,0.8);B(-p*0.46,-p*0.34,th*0.6,th*1.2,-hz*0.94,hz*0.94,'#7a5a4c');B(-p*0.12,p*0.2,th*1.6,th*2.4,-hz*0.36,hz*0.36,c1,0.84);
      for(const e of[-1,1]){B(-p*0.24,p*0.28,th*1.6,th*2.3,e*hz*0.7-w*0.065,e*hz*0.7+w*0.065,c1,0.86);K.ring(K.ci(p*0.02,e*hz*0.7,w*0.034,6),K.ci(p*0.02,e*hz*0.7,w*0.02,6),th*2.25,th*2.6,'#8a98b4');B(-p*0.4,p*0.4,-th*1.2,th*1.2,e*hz*1.01-w*0.025,e*hz*1.01+w*0.025,'#3e4862');
        if((q+(e>0?1:0))%2===0)uaSpk(G.fc([x+s*th,y-c*th,e*(hz+w*0.02)],[c,s,0],[0,0,1],[s*0.8,-c*0.8,e]),0,0,w*0.17,w*0.026,'#5a6c9c',0,0);}}}}
// 面の道具を o だけ浮かす
const uaOff=(K,o)=>pkit((u,v,q)=>K.M(u,v,q+o),K.out);
// 丸い軸：段の付いた輪と真ん中のくぼみ（絵の青い骨・履帯の横の輪）
function uaAx(G,x,y,e,z,r,c1,c2,h){const K=G.fc([x,y,e*z],[1,0,0],[0,1,0],[0,0,e]);h=h||r*0.3;K.poly(K.ci(0,0,r,16),-h*0.6,h,c1,null,0.9);K.ring(K.ci(0,0,r*0.74,14),K.ci(0,0,r*0.5,14),h-0.002,h+r*0.16,c2);K.poly(K.ci(0,0,r*0.5,12),h-0.004,h+r*0.03,shadeHex(c1,0.6));K.poly(K.ci(0,0,r*0.24,10),h,h+r*0.18,c2);}
// 付け根から伸びる太もも
function uaS0(P,b,l,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY}=W4,bl=UAC.bl,b2=UAC.b2;
  if(b==='spike'){ // 絵 1189：下へたるんだ緑の太い腕が、ひざへ反り上がる。わきに丸い軸
    const S=[[-0.2,0.5,-0.62,0.34],[-0.06,0.6,-0.74,0.4],[0.16,0.62,-0.8,0.36],[0.38,0.54,-0.7,0.34],[0.62,0.46,-0.5,0.44],[0.86,0.44,-0.38,0.56],[1.04,0.4,-0.3,0.5]];G.hu(S.map(([x,h,a,c])=>[x*l,h*w,a*w,c*w]),w*0.26,w*0.26,C.c);G.hu([[-0.16*l,w*0.5,-w*0.94,-w*0.6],[0.0,w*0.56,-w*1.02,-w*0.62],[0.3*l,w*0.5,-w*0.98,-w*0.6],[0.42*l,w*0.4,-w*0.82,-w*0.56]],w*0.1,w*0.2,C.lo);
    for(const e of[-1,1]){for(const [x,y,r,z] of[[0.1,-0.2,0.2,0.62],[0.36,-0.16,0.15,0.55],[0.6,-0.02,0.13,0.465],[0.88,0.1,0.2,0.44]])uaAx(G,l*x,w*y,e,w*z,w*r,C.hi,C.lo);const K=G.sd(e,w*0.56);dsBits(K,-l*0.05,l*0.5,-w*0.5,w*0.16,9+lv,14+e,w,C,C.hi);for(const x of[0.5,0.74])K.pan(l*x-w*0.05,l*x+w*0.05,w*0.14,w*0.24,w*0.02,-w*0.12,w*-0.06,DK);
      for(let q=0;q<4;q++)uaSpk(G.fc([l*(-0.04+q*0.1),-w*1.0,e*w*0.2],[1,0,0],[0,0,1],[0,-1,e*0.3]),0,0,w*0.16,w*0.035,UAC.bn,0,0);}
    dsBits(G.tp(w*0.36),-l*0.05,l*0.5,-w*0.36,w*0.36,8+lv,33,w,C,C.hi);}
  else if(b==='bone'){ // 絵 1190：上に緑の箱の覆い、下に丸い軸の並ぶ青い骨
    G.hu([[-0.16*l,w*0.36,-w*0.72,-w*0.1],[0.3*l,w*0.42,-w*0.8,-w*0.1],[0.8*l,w*0.38,-w*0.62,w*0.1],[1.02*l,w*0.34,-w*0.4,w*0.3]],w*0.1,w*0.14,bl);G.hu([[-0.2*l,w*0.5,-w*0.2,w*0.52],[-0.1*l,w*0.6,-w*0.3,w*0.64],[0.46*l,w*0.6,-w*0.24,w*0.66],[0.62*l,w*0.5,-w*0.12,w*0.6],[0.7*l,w*0.42,0,w*0.5]],w*0.18,w*0.16,C.c);
    G.cy([l*0.6,w*0.34,-w*0.3],[l*0.6,w*0.34,w*0.3],w*0.2,b2,16);G.la([[l*0.62,w*0.16],[l*0.94,w*0.16]],w*0.36,0,bl,12);for(const x of[0.68,0.76,0.84])G.la([[l*x-w*0.03,w*0.21],[l*x+w*0.03,w*0.21]],w*0.36,0,b2,14);
    for(const e of[-1,1]){for(let q=0;q<6;q++)uaAx(G,l*(0.02+q*0.17),w*(-0.48+q*0.07),e,w*(0.4-q*0.006),w*(q%2?0.13:0.17),bl,b2);uaAx(G,l*0.5,w*0.2,e,w*0.58,w*0.22,UAC.wt,C.lo);const K=G.sd(e,w*0.6);dsBits(K,-l*0.06,l*0.34,-w*0.14,w*0.5,7+lv,24+e,w,C,C.hi);G.tb([[0,-w*0.6,e*w*0.46],[l*0.4,-w*0.86,e*w*0.46],[l*0.86,-w*0.4,e*w*0.4]],w*0.04,w*0.2,DK,7);}
    const T=G.tp(w*0.65);dsBits(T,-l*0.06,l*0.44,-w*0.4,w*0.4,8+lv,27,w,C,C.hi);for(const v of[-0.3,0.3])uaSpk(T,l*0.02,v*w,w*0.2,w*0.045,UAC.bn);}
  else if(b==='track'){ // 絵 1191：くびれた多面の緑の腕。先に大きな円い軸
    G.fa([[1.0*l,[[w*0.34,-w*0.3],[w*0.44,-w*0.1],[w*0.42,w*0.24],[w*0.28,w*0.36]]],[0.8*l,[[w*0.4,-w*0.44],[w*0.54,-w*0.16],[w*0.5,w*0.34],[w*0.34,w*0.5]]],[0.62*l,[[w*0.34,-w*0.36],[w*0.46,-w*0.14],[w*0.42,w*0.28],[w*0.3,w*0.4]]],[0.44*l,[[w*0.44,-w*0.6],[w*0.6,-w*0.26],[w*0.54,w*0.34],[w*0.36,w*0.5]]],[0.12*l,[[w*0.5,-w*0.78],[w*0.68,-w*0.34],[w*0.6,w*0.38],[w*0.4,w*0.58]]],[-0.2*l,[[w*0.4,-w*0.6],[w*0.56,-w*0.28],[w*0.5,w*0.3],[w*0.34,w*0.46]]]],C.c);
    for(const e of[-1,1]){const K=G.fc([0,0,e*w*0.62],[1,0,0],[0,1,0],[0,0,e]);dsBits(K,l*0.02,l*0.4,-w*0.24,w*0.3,9+lv,44+e,w,C,C.hi);K.pan(l*0.14,l*0.3,-w*0.06,w*0.2,w*0.05,-0.04,w*0.07,C.hi,null,0.88);K.bolts(l*0.17,w*0.06,l*0.27,w*0.06,w*0.07,2,w*0.03);uaAx(G,l*0.86,w*0.0,e,w*0.5,w*0.24,bl,b2);G.tb([[l*0.0,-w*0.5,e*w*0.5],[l*0.4,-w*0.7,e*w*0.46],[l*0.78,-w*0.4,e*w*0.46]],w*0.05,w*0.2,b2,8);}
    G.cy([l*0.1,-w*0.72,-w*0.2],[l*0.8,-w*0.52,-w*0.2],w*0.1,bl,12);G.cy([l*0.1,-w*0.72,w*0.2],[l*0.8,-w*0.52,w*0.2],w*0.1,bl,12);dsBits(G.tp(w*0.5),-l*0.05,l*0.36,-w*0.3,w*0.3,7+lv,47,w,C,C.hi);}
  else if(b==='stone'){ // 絵 1192：青い角ばった腕と、下に銀の油圧の筒が2本
    G.hu([[-0.2*l,w*0.4,-w*0.4,w*0.4],[0.1*l,w*0.46,-w*0.44,w*0.5],[0.5*l,w*0.36,-w*0.2,w*0.42],[0.8*l,w*0.38,-w*0.24,w*0.4],[1.02*l,w*0.34,-w*0.3,w*0.36]],w*0.16,w*0.12,bl);
    for(const e of[-1,1]){G.la([[0.0,w*0.17],[l*0.42,w*0.17],[l*0.44,w*0.2],[l*0.5,w*0.2]],-w*0.62,e*w*0.24,b2,14);G.la([[l*0.48,w*0.1],[l*0.86,w*0.1]],-w*0.62,e*w*0.24,'#d4dade',12);G.la([[l*0.84,w*0.16],[l*0.96,w*0.16]],-w*0.62,e*w*0.24,b2,14);G.hu([[l*0.86,w*0.08,-w*0.7,-w*0.1],[l*0.96,w*0.08,-w*0.7,-w*0.1]],w*0.03,w*0.03,bl,e*w*0.24);const K=G.sd(e,w*0.43);K.pan(l*0.06,l*0.22,-w*0.1,w*0.16,w*0.04,-0.03,w*0.04,UAC.b3);K.pan(l*0.1,l*0.18,-w*0.03,w*0.1,w*0.03,w*0.04,w*0.044,DK);K.bolts(-l*0.06,w*0.28,l*0.7,w*0.28,-w*0.06,6,w*0.03,GY);for(let q=0;q<4;q++){const x=l*(0.34+q*0.13);G.sd(e,w*0.36).pan(x-w*0.07,x+w*0.07,w*0.02,w*0.14,w*0.02,-0.02,w*0.03,q%2?UAC.rs:UAC.b3);}}}
  else{ // 絵 1193：先の丸い、のっぺりした緑の腕。わきに大きな丸い肩
    G.hu([[-0.2*l,w*0.42,-w*0.5,w*0.3],[-0.08*l,w*0.52,-w*0.6,w*0.42],[0.4*l,w*0.5,-w*0.42,w*0.5],[0.8*l,w*0.48,-w*0.36,w*0.5],[1.0*l,w*0.42,-w*0.3,w*0.42]],w*0.3,w*0.26,C.c);G.la([[-0.1*l,w*0.24],[0.3*l,w*0.26],[0.32*l,w*0.32],[0.42*l,w*0.32],[0.44*l,w*0.22],[0.82*l,w*0.2]],-w*0.74,0,'#8a8ca6',18);for(const x of[0.06,0.18,0.56,0.68])G.la([[l*x-w*0.04,w*0.32],[l*x+w*0.04,w*0.32]],-w*0.74,0,'#6c6e8a',18);
    for(const e of[-1,1]){const K=G.sd(e,w*0.5);dsBits(K,l*0.0,l*0.8,-w*0.2,w*0.28,10+lv,64+e,w,C,C.hi);K.pan(l*0.46,l*0.6,-w*0.06,w*0.16,w*0.04,-0.03,w*0.04,C.hi);K.pan(l*0.49,l*0.57,-w*0.01,w*0.11,w*0.02,w*0.04,w*0.046,DK);for(const x of[0.16,0.34,0.72])uaAx(G,l*x,w*0.1,e,w*0.48,w*0.08,C.lo,C.hi);}dsBits(G.tp(w*0.48),l*0.0,l*0.8,-w*0.28,w*0.28,9+lv,67,w,C,C.hi);}}
// ひざ
function uaJ1(P,b,w0,w,col,lv){const G=qdG(P),C=dsC(col),{DK,GY}=W4,bl=UAC.bl,b2=UAC.b2;
  if(b==='stone'){G.cy([0,0,-w*0.42],[0,0,w*0.42],w*0.38,b2,24);for(const e of[-1,1]){const K=G.sd(e,w*0.42);K.poly(K.ci(0,0,w*0.42,28),-w*0.1,w*0.1,bl,null,0.96);K.poly(K.ci(0,0,w*0.36,26),w*0.1,w*0.16,UAC.b3,null,0.95);K.box(-w*0.3,w*0.3,-w*0.025,w*0.025,w*0.15,w*0.165,DK);for(let q=0;q<6;q++)K.bolt(Math.cos(q*1.047+0.5)*w*0.27,Math.sin(q*1.047+0.5)*w*0.27,w*0.16,w*0.03);}}
  else if(b==='wide'){G.cy([0,0,-w*0.5],[0,0,w*0.5],w*0.32,'#8a8ca6',22);for(const e of[-1,1]){const K=G.sd(e,w*0.5);K.poly(K.ci(0,0,w*0.34,26),-w*0.06,w*0.1,C.c,null,0.92);K.poly(K.ci(0,0,w*0.27,24),w*0.1,w*0.17,C.hi,null,0.84);K.ring(K.ci(0,0,w*0.16,18),K.ci(0,0,w*0.12,18),w*0.17,w*0.2,C.lo);for(let q=0;q<8;q++)K.bolt(Math.cos(q*0.785)*w*0.3,Math.sin(q*0.785)*w*0.3,w*0.1,w*0.024);}}
  else if(b==='track'){G.cy([0,0,-w*0.46],[0,0,w*0.46],w*0.28,b2,22);for(const e of[-1,1]){const K=G.sd(e,w*0.48);K.poly(K.ci(0,0,w*0.26,24),-w*0.04,w*0.16,bl,null,0.94);K.ring(K.ci(0,0,w*0.22,20),K.ci(0,0,w*0.17,20),w*0.16,w*0.19,UAC.b3);for(let q=0;q<5;q++)K.bolt(Math.cos(q*1.257)*w*0.12,Math.sin(q*1.257)*w*0.12,w*0.16,w*0.025);}}
  else if(b==='bone'){G.cy([0,0,-w*0.4],[0,0,w*0.4],w*0.26,b2,18);for(const e of[-1,1]){uaAx(G,0,0,e,w*0.42,w*0.22,bl,b2);uaAx(G,-w*0.26,w*0.1,e,w*0.36,w*0.14,bl,b2);uaAx(G,w*0.18,-w*0.3,e,w*0.36,w*0.16,bl,b2);uaAx(G,-w*0.1,-w*0.28,e,w*0.4,w*0.15,UAC.wt,C.lo);}}
  else{G.cy([0,0,-w*0.42],[0,0,w*0.42],w*0.3,DK,20);for(const e of[-1,1])uaAx(G,0,0,e,w*0.44,w*0.28,C.c,C.hi);}}
// すね（とげの殻・履帯・太い履板）
function uaS1(P,b,l,w,col,lv,T,d){const G=qdG(P),C=dsC(col),{DK,GY,BK}=W4,bl=UAC.bl,b2=UAC.b2,n=lv*2;
  if(b==='spike'){ // 絵 1189：紫がかった灰の大きな殻。頭はひざを包む丸い塊で大きなとげ、縁は外へ反る。内側に緑のタイルの箱
    const pu=UAC.pu,D=dsC(pu);G.hu([[l*0.04,w*0.34,-w*0.5,w*0.1],[l*0.94,w*0.28,-w*0.4,w*0.1]],w*0.08,w*0.08,DK);
    // 緑のタイルの箱
    const bx=(x0,x1,hz,y0,y1)=>{const P2=(v,u)=>{const a=u*4,k=Math.floor(Math.min(3.999,a)),f=a-k,q=[[-hz,y1],[-hz,y0],[hz,y0],[hz,y1],[-hz,y1]],z=q[k][0]+(q[k+1][0]-q[k][0])*f,y=q[k][1]+(q[k+1][1]-q[k][1])*f;return[x0+(x1-x0)*v,y,z];};const us=[];for(let k=0;k<3;k++)for(let q=0;q<(k===1?3:3);q++)us.push((k+q/3)/4);us.push(0.75);uaTiles(G,P2,us,[...Array(9)].map((_,q)=>q/8),w*0.05,[C.c,C.hi,C.lo,C.c],71,m=>[m[0],(y0+y1)/2,0],w*0.018);};G.hu([[l*0.1,w*0.44,-w*0.62,w*0.1],[l*0.86,w*0.38,-w*0.52,w*0.1]],w*0.06,w*0.06,C.lo);bx(l*0.1,l*0.84,w*0.43,-w*0.6,w*0.08);
    // 殻：ひざの丸い頭と、下へ広がる長い板（縁は段になって反る）
    G.hu([[-w*0.66,w*0.3,-w*0.16,w*0.34],[-w*0.58,w*0.46,-w*0.3,w*0.52],[-w*0.36,w*0.6,-w*0.3,w*0.66],[l*0.06,w*0.62,-w*0.1,w*0.62],[l*0.22,w*0.56,0,w*0.5]],w*0.3,w*0.1,pu);G.hu([[l*0.16,w*0.54,w*0.06,w*0.42],[l*0.24,w*0.6,w*0.08,w*0.48],[l*0.9,w*0.58,w*0.08,w*0.46],[l*1.0,w*0.56,w*0.04,w*0.4]],w*0.16,w*0.04,shadeHex(pu,1.04));
    G.hu([[l*0.2,w*0.66,w*0.06,w*0.14],[l*0.94,w*0.66,w*0.06,w*0.14],[l*1.03,w*0.62,w*0.02,w*0.1]],w*0.03,w*0.03,D.hi);G.hu([[l*0.86,w*0.67,w*0.1,w*0.5],[l*0.9,w*0.69,w*0.08,w*0.54],[l*0.94,w*0.67,w*0.08,w*0.5]],w*0.16,w*0.04,D.hi);G.hu([[l*0.14,w*0.63,w*0.0,w*0.56],[l*0.18,w*0.66,w*0.0,w*0.6],[l*0.22,w*0.63,w*0.0,w*0.54]],w*0.2,w*0.04,D.hi);
    // とげ：頭は大きく、板は小さく3列
    for(const [x,z,h,a] of[[-0.5,0,0.62,-1.6],[-0.34,-0.34,0.5,-1.0],[-0.34,0.34,0.5,-1.0],[-0.12,0.1,0.46,-0.45],[-0.06,-0.4,0.36,-0.3],[-0.06,0.42,0.36,-0.3]])uaSpk(G.fc([x*w,w*(0.62-Math.abs(x)*0.3-Math.abs(z)*0.3),z*w],[1,0,0],[0,0,1],[a,1,z*1.1]),0,0,w*h*1.35,w*0.1,UAC.bn);const T2=G.tp(w*0.47),r=t9Rn(8);for(let q=0;q<7+lv;q++)for(const v of[-0.38,0,0.38]){const x=l*(0.27+0.56*(q+(v?0:0.5))/(6.5+lv));if(q===6+lv&&!v)continue;uaSpk(T2,x,v*w+(r()-0.5)*w*0.08,w*(0.16+r()*0.1),w*0.05,r()<0.2?'#b8c8d8':UAC.bn);}for(const e of[-1,1]){const K=G.sd(e,w*0.6);for(let q=0;q<5;q++)uaSpk(K,l*(0.3+q*0.12),w*0.28,w*0.15,w*0.035,UAC.bn);dsBits(G.sd(e,w*0.6),-w*0.3,l*0.04,-w*0.1,w*0.36,4+lv,81+e,w,D,D.hi);for(let q=0;q<6;q++)G.sd(e,w*0.66).bolt(l*(0.26+q*0.11),w*0.1,0,w*0.025);}dsBits(T2,l*0.25,l*0.84,-w*0.45,w*0.45,14+n,83,w,D,UAC.rs);
    for(const e of[-1,1]){G.hu([[l*0.84,w*0.07,-w*0.36,w*0.06],[l*1.06,w*0.07,-w*0.3,w*0.06]],w*0.04,w*0.04,pu,e*w*0.4);uaAx(G,l*0.95,-w*0.12,e,w*0.48,w*0.12,pu,D.hi);}}
  else if(b==='bone'){ // 絵 1190：緑の長い殻がひざの上から足首まで。裏に青い軸だらけの骨
    G.hu([[-w*0.1,w*0.3,-w*0.56,w*0.1],[l*0.5,w*0.36,-w*0.62,w*0.1],[l*1.0,w*0.3,-w*0.4,w*0.1]],w*0.1,w*0.1,b2);for(const e of[-1,1]){for(let q=0;q<7+lv;q++){const t=q/(6+lv);uaAx(G,l*(0.04+0.94*t),w*(-0.34+0.16*Math.sin(q*2.1)),e,w*0.34,w*(q%3===1?0.11:0.15),bl,b2);}G.cy([l*0.14,-w*0.6,e*w*0.18],[l*0.6,-w*0.64,e*w*0.18],w*0.12,bl,12);G.cy([l*0.6,-w*0.64,e*w*0.18],[l*0.96,-w*0.4,e*w*0.16],w*0.07,GY,10);for(let q=0;q<4;q++)G.cy([l*(0.2+q*0.1)-w*0.02,-w*0.62,e*w*0.18],[l*(0.2+q*0.1)+w*0.02,-w*0.62,e*w*0.18],w*0.15,b2,12);}
    const S=[[-w*0.62,w*0.3,0.0,w*0.3],[-w*0.54,w*0.44,-w*0.12,w*0.46],[-w*0.3,w*0.56,-w*0.16,w*0.6],[l*0.05,w*0.58,-w*0.02,w*0.6],[l*0.3,w*0.56,w*0.06,w*0.5],[l*0.7,w*0.58,w*0.04,w*0.46],[l*0.9,w*0.62,w*0.0,w*0.46],[l*0.96,w*0.6,-w*0.02,w*0.4]];G.hu(S,w*0.26,w*0.06,C.c);G.hu([[l*0.88,w*0.64,-w*0.04,w*0.46],[l*0.93,w*0.66,-w*0.05,w*0.49],[l*0.97,w*0.63,-w*0.05,w*0.43]],w*0.24,w*0.06,C.hi);
    const r=t9Rn(19),ty=x=>x<l*0.05?w*0.6-(l*0.05-x)*0.16:w*(0.6-0.14*Math.min(1,(x-l*0.05)/(l*0.5)));for(let q=0;q<12+n;q++){const x=-w*0.36+(l*0.88+w*0.36)*(q+0.3+r()*0.4)/(12+n),z=[-0.34,0.3,0.02][q%3]*w+(r()-0.5)*w*0.1,K=G.fc([x,ty(x)-w*0.015,z],[1,0,0],[0,0,1],[x<0?-0.4:-0.04,1,z/w*0.5]);uaSpk(K,0,0,w*(0.13+r()*0.1),w*0.045,UAC.bn);}for(const e of[-1,1]){const K=G.sd(e,w*0.565);for(let q=0;q<5+lv;q++)uaSpk(K,l*(-0.06+0.9*q/(4+lv)),w*(0.24-0.04*(q%2)),w*0.14,w*0.04,UAC.bn);}
    const T2=G.fc([l*0.2,w*0.56,0],[1,-0.04,0],[0,0,1],[0,1,0]);dsBits(T2,0,l*0.66,-w*0.4,w*0.4,12+n,91,w,C,UAC.rs);for(const [x,z] of[[0.34,-0.14],[0.62,0.2],[0.8,-0.2]]){const K=G.tp(ty(l*x)-w*0.01);K.ring(K.ci(l*x,z*w,w*0.1,14),K.ci(l*x,z*w,w*0.06,14),-0.02,w*0.05,C.hi);K.poly(K.ci(l*x,z*w,w*0.062,12),-0.01,w*0.012,BK);}}
  else if(b==='track'){ // 絵 1191：履帯の内側に、円い転輪が2列にぎっしり並ぶ横の板
    const LP=uaLoop(T,l,w,d),xe=LP.xe,hz=w*0.4,bow=x=>w*0.14+w*0.14*Math.sin(clamp(x/xe,0,1)*Math.PI);G.hu([...Array(7)].map((_,q)=>{const x=-w*0.06+(xe+w*0.06)*q/6,h=w*0.3;return[x,hz,bow(x)-w*0.1-h,bow(x)-w*0.1+h];}),w*0.05,w*0.05,'#394258');
    const m=8+lv;for(const e of[-1,1]){for(let q=0;q<m;q++){const x=w*0.16+(xe-w*0.2)*q/(m-1);for(const v of[-1,1])uaAx(G,x+(v>0?0:w*0.12),bow(x)-w*0.1+v*w*0.17,e,hz+w*0.02,w*(v>0?0.135:0.15),bl,b2,w*0.06);}uaAx(G,xe,w*0.02,e,hz+w*0.02,w*0.26,bl,b2,w*0.07);const K=G.sd(e,hz);for(let q=0;q<m-1;q++)K.bolt(w*0.3+(xe-w*0.4)*q/(m-2),bow(w*0.3+(xe-w*0.4)*q/(m-2))-w*0.1,w*0.02,w*0.03,UAC.b4);}}
  else if(b==='wide'){ // 絵 1193：履帯のわきを、上から下まで続く緑の長い装甲が挟む（穴と栓の列）。裏に筒と箱
    const LP=uaLoop(T,l,w,d),xe=LP.xe,hz=w*0.42;G.hu([[0,hz,-w*0.16,w*0.28],[xe*0.5,hz,-w*0.1,w*0.36],[xe,hz,-w*0.2,w*0.2]],w*0.05,w*0.05,'#394258');G.cy([xe,w*0.02,-w*0.49],[xe,w*0.02,w*0.49],LP.r1*0.94,'#4c5876',24);
    for(const e of[-1,1]){const z=e*w*0.59;for(const x of[0.04,0.96])uaAx(G,xe*x,x<0.5?w*0.12:w*0.02,e,w*0.5,w*(x<0.5?0.24:0.38),'#8a8ca6',b2,w*0.04);
      const bw=x=>w*0.06*Math.sin(clamp(x/xe,0,1)*Math.PI);G.hu([[l*0.04,w*0.07,-w*0.2,w*0.2],[l*0.1,w*0.12,-w*0.36,w*0.34],[l*0.24,w*0.13,-w*0.42,w*0.4],[l*0.5,w*0.12,-w*0.36,w*0.38],[l*0.76,w*0.12,-w*0.32,w*0.34],[l*0.88,w*0.11,-w*0.28,w*0.26],[l*0.93,w*0.06,-w*0.16,w*0.14]],w*0.1,w*0.1,C.c,z);const K=G.sd(e,w*0.715);dsBits(K,l*0.12,l*0.82,-w*0.24,w*0.26,14+n,103+e,w,C,C.hi);for(let q=0;q<6;q++){const x=l*(0.18+q*0.125),y=q%2?w*0.2:-w*0.16;K.ring(K.ci(x,y,w*0.055,12),K.ci(x,y,w*0.034,12),-0.02,w*0.03,C.hi);K.poly(K.ci(x,y,w*0.036,10),-0.02,0.004,BK);}K.pan(l*0.14,l*0.22,-w*0.02,w*0.2,w*0.06,-0.02,w*0.03,C.lo);K.pan(l*0.155,l*0.205,w*0.02,w*0.16,w*0.04,w*0.03,w*0.034,BK);
      // 下の丸い先の受け
      G.hu([[l*0.84,w*0.08,-w*0.3,w*0.02],[l*0.96,w*0.1,-w*0.34,-w*0.02],[l*1.04,w*0.07,-w*0.26,-w*0.06]],w*0.08,w*0.08,C.hi,z);uaAx(G,l*0.9,w*0.12,e,w*0.66,w*0.12,'#c0c6c8',C.lo);}
    for(const [x,y] of[[0.2,-0.42],[0.36,-0.5],[0.52,-0.46],[0.68,-0.42]]){G.cy([l*x,y*w,-w*0.36],[l*x,y*w,w*0.36],w*0.13,x===0.36?C.lo:b2,14);}G.hu([[l*0.14,w*0.3,-w*0.4,0],[l*0.8,w*0.3,-w*0.36,0]],w*0.05,w*0.05,'#3a4250');for(const x of[0.28,0.6]){const B2=G.fc([l*x,-w*0.6,0],[1,0,0],[0,0,1],[0,-1,0]);B2.pan(-l*0.04,l*0.04,-w*0.12,w*0.12,w*0.03,-0.1*w,0.06*w,C.hi);B2.pan(-l*0.02,l*0.02,-w*0.07,w*0.07,w*0.02,0.06*w,0.07*w,'#b84a3a');}}
  else{ // 絵 1192：外側に太い履板が弓なりに並び、ひざに緑のとげの丸い殻、わきに緑の板と丸いレンズ
    const B=w*0.46,bow=x=>B*(1-Math.pow((x/l-0.5)/0.62,2));G.hu([...Array(6)].map((_,q)=>{const x=-w*0.1+(l+w*0.1)*q/5;return[x,w*0.34,bow(x)-w*0.62,bow(x)-w*0.06];}),w*0.1,w*0.1,'#2e3340');
    const m=7+Math.round(lv/2),tc='#4c4e5e';for(let q=0;q<m;q++){const x=l*(0.1+0.92*(q+0.5)/m),s=l*0.92/m,sl=(bow(x+0.01)-bow(x-0.01))/0.02,K=G.fc([x,bow(x)-w*0.02,0],[1,sl,0],[0,0,1],[-sl,1,0]),E=(z0,z1,o0,o1,c,k,h)=>K.pan(-s*(h||0.44),s*(h||0.44),z0,z1,w*0.05,o0,o1,c,null,k);E(-w*0.5,w*0.5,-w*0.1,w*0.1,q%2?tc:shadeHex(tc,0.9),0.9);E(-w*0.26,w*0.26,w*0.1,w*0.17,shadeHex(tc,1.14),0.86,0.28);for(const e of[-1,1]){E(e*w*0.42-w*0.09,e*w*0.42+w*0.09,w*0.08,w*0.16,shadeHex(tc,1.2),0.84,0.3);K.ring(K.ci(0,e*w*0.42,w*0.045,10),K.ci(0,e*w*0.42,w*0.028,10),w*0.16,w*0.18,UAC.b4);K.box(-s*0.1,s*0.1,e*w*0.16-w*0.02,e*w*0.16+w*0.02,w*0.17,w*0.174,BK);const J=G.fc([x,bow(x)-w*0.04,e*w*0.5],[1,sl,0],[-sl,1,0],[0,0,e]);J.pan(-s*0.36,s*0.36,-w*0.12,w*0.1,w*0.03,-w*0.05,w*0.08,tc,null,0.88);J.ring(J.ci(0,0,w*0.07,12),J.ci(0,0,w*0.045,12),w*0.08,w*0.11,UAC.b4);J.poly(J.ci(0,0,w*0.046,10),w*0.07,w*0.085,BK);if(q%2)uaSpk(J,0,w*0.06,w*0.24,w*0.035,q%4===1?UAC.bn:'#5a6c9c',0.1,0.5);}}
    // ひざの丸い殻
    const S=[[-w*0.72,w*0.2,w*0.0,w*0.2],[-w*0.64,w*0.42,-w*0.1,w*0.44],[-w*0.4,w*0.6,-w*0.1,w*0.68],[-w*0.02,w*0.66,w*0.06,w*0.78],[l*0.14,w*0.64,w*0.22,w*0.7],[l*0.2,w*0.58,w*0.28,w*0.6]];G.hu(S,w*0.34,w*0.08,C.c);for(const [x,y,z,h,c] of[[-0.5,0.5,0,0.4,0],[-0.3,0.66,-0.3,0.32,1],[-0.3,0.66,0.3,0.32,1],[0.0,0.76,0.05,0.42,0],[0.1,0.7,-0.36,0.3,1],[0.1,0.7,0.38,0.3,1],[-0.56,0.28,-0.3,0.24,1],[-0.56,0.28,0.3,0.24,1]])uaSpk(G.fc([x*w,y*w-w*0.03,z*w],[1,0,0],[0,0,1],[x*2.2-0.1,1,z*1.2]),0,0,h*w,w*0.055,c?UAC.bn:'#6a7aa4');for(const e of[-1,1]){const K=G.sd(e,w*0.645);for(const x of[-0.4,-0.16,0.1]){K.ring(K.ci(x*w,w*0.2,w*0.05,10),K.ci(x*w,w*0.2,w*0.03,10),-0.04,w*0.03,C.hi);K.poly(K.ci(x*w,w*0.2,w*0.03,8),-0.04,w*0.01,BK);}dsBits(K,-w*0.4,w*0.16,w*0.24,w*0.46,5+lv,121+e,w,C,C.hi);}
    // わきの緑の板：上の大きな斜めの板・レンズ・下の小さな板
    for(const e of[-1,1]){const o=w*0.4;dsExt(G,[[l*0.16,-w*0.86],[l*0.5,-w*0.94],[l*0.64,-w*0.5],[l*0.58,-w*0.02],[l*0.2,w*0.1],[l*0.1,-w*0.4]],w*0.09,w*0.04,C.c,e*o);const K=G.sd(e,o+w*0.09);dsBits(K,l*0.18,l*0.52,-w*0.74,-w*0.06,9+lv,131+e,w,C,C.hi);for(const [x,y] of[[0.17,-0.78],[0.49,-0.84],[0.59,-0.5],[0.54,-0.1],[0.2,0.0]])K.bolt(l*x,w*y,0,w*0.05,C.hi);
      const L=G.sd(e,w*0.4);L.poly(L.ci(l*0.72,-w*0.3,w*0.24,20),-w*0.1,w*0.08,b2,null,0.94);L.ring(L.ci(l*0.72,-w*0.3,w*0.22,20),L.ci(l*0.72,-w*0.3,w*0.15,20),w*0.08,w*0.15,UAC.b3);L.ring(L.ci(l*0.72,-w*0.3,w*0.15,18),L.ci(l*0.72,-w*0.3,w*0.09,18),w*0.06,w*0.11,bl);L.poly(L.ci(l*0.72,-w*0.3,w*0.1,16),w*0.06,w*0.08,BK);
      dsExt(G,[[l*0.82,-w*0.54],[l*0.98,-w*0.56],[l*1.02,-w*0.06],[l*0.84,-w*0.02]],w*0.08,w*0.03,C.hi,e*o);const K2=G.sd(e,o+w*0.08);K2.bolts(l*0.86,-w*0.44,l*0.97,-w*0.44,0,2,w*0.04);K2.bolts(l*0.87,-w*0.12,l*0.98,-w*0.12,0,2,w*0.04);}
    G.hu([[l*0.1,w*0.32,-w*0.76,-w*0.2],[l*1.0,w*0.3,-w*0.5,-w*0.1]],w*0.08,w*0.08,DK);}}
function uaJ2(P,b,w,col){const G=qdG(P),C=dsC(col),{DK}=W4;if(b==='track'||b==='wide')G.cy([0,0,-w*0.3],[0,0,w*0.3],w*0.12,DK,10);else{G.cy([0,0,-w*0.4],[0,0,w*0.4],w*0.26,UAC.b2,16);for(const e of[-1,1])uaAx(G,0,0,e,w*0.4,w*0.2,b==='spike'?UAC.pu:UAC.bl,UAC.b2);}}
function uaS2(P,b,l,w,col){const G=qdG(P),{DK,GY}=W4;if(b==='track'||b==='wide'){G.cy([0,0,0],[l,0,0],w*0.16,DK,10);return;}const c=b==='spike'?UAC.p2:UAC.bl;G.hu([[-l*0.2,w*0.32,-w*0.3,w*0.3],[l*1.1,w*0.3,-w*0.28,w*0.28]],w*0.08,w*0.08,c);for(const e of[-1,1])G.cy([0,-w*0.3,e*w*0.2],[l,-w*0.3,e*w*0.2],w*0.08,GY,10);if(b==='bone')for(const e of[-1,1])for(let q=0;q<2;q++)uaAx(G,l*(0.2+q*0.7),w*0.0,e,w*0.3,w*0.14,UAC.bl,UAC.b2);}
// 足
function uaFoot(P,b,q,fh,col){const G=qdG(P),{DK,GY,BK}=W4,bl=UAC.bl,b2=UAC.b2;
  if(b==='spike'){ // 車輪をはさむ受け（車輪は別に回す）
    for(const e of[-1,1]){G.hu([[-q*0.2,q*0.06,-fh*0.2,fh*0.3],[q*0.3,q*0.06,-fh*0.1,fh*0.3]],q*0.04,q*0.04,UAC.pu,e*q*0.2);}return;}
  if(b==='track'||b==='wide'){ // 地面に着く所の土の盛り上がり
    const r=t9Rn(5);for(let i=0;i<9;i++){const a=i*0.698+r()*0.4,d=q*(0.6+r()*0.24),s=q*(0.1+r()*0.1);G.hu([[Math.cos(a)*d-s,s*0.6,-fh,-fh+s*0.4],[Math.cos(a)*d,s,-fh,-fh+s],[Math.cos(a)*d+s,s*0.6,-fh,-fh+s*0.4]],s*0.4,0.01,i%2?'#b09070':'#a08060',Math.sin(a)*d);}return;}
  const st=(x,z,w,d,h,c,r)=>{const t=t9Rn(Math.round((x+z*3)*50)+900),k=()=>0.9+t()*0.2,S=[[-fh,1.08],[-fh+h*0.3,1.0*k()],[-fh+h*0.7,0.86*k()],[-fh+h,0.66]];skin(G.out,G.M,S.map(([y,s])=>[...Array(10)].map((_,i)=>{const a=i/10*6.283,c2=Math.cos(a),s2=Math.sin(a);return[x+Math.sign(c2)*Math.pow(Math.abs(c2),0.6)*w*s,y,z+Math.sign(s2)*Math.pow(Math.abs(s2),0.6)*d*s];})),i=>i===0?shadeHex(c,0.86):i===1?c:shadeHex(c,1.08));const K=G.fc([x+w*0.94,-fh+h*0.5,z],[0,0,1],[-0.2,1,0],[1,0.2,0]);K.box(-d*0.3,d*0.3,-h*0.02,h*0.02,-0.01,0.004,shadeHex(c,0.5));K.box(d*0.1,d*0.14,-h*0.3,h*0.1,-0.01,0.004,shadeHex(c,0.5));};
  G.hu([[-q*0.46,q*0.4,-fh*0.7,fh*0.3],[q*0.46,q*0.44,-fh*0.7,fh*0.3]],q*0.12,q*0.12,b2);
  if(b==='bone'){ // 絵 1190：外の面に小さな履板の段、まわりに茶色い石の爪
    for(let i=0;i<4;i++){const y=fh*(0.28-i*0.32),x=q*(0.5+0.1*Math.sin(i*0.9));G.hu([[x-q*0.2,q*0.46,y-fh*0.13,y+fh*0.13],[x+q*0.16,q*0.44,y-fh*0.12,y+fh*0.12],[x+q*0.22,q*0.36,y-fh*0.07,y+fh*0.07]],q*0.04,q*0.04,i%2?'#9a98a4':'#8a8890');const F=G.fr(x+q*0.22);F.pan(-q*0.16,q*0.16,y-fh*0.06,y+fh*0.06,q*0.03,-0.01,q*0.04,'#b4b0b8');F.bolt(-q*0.28,y,0,q*0.04);F.bolt(q*0.28,y,0,q*0.04);}
    for(const e of[-1,1]){st(q*0.4,e*q*0.6,q*0.3,q*0.2,fh*0.5,UAC.b4);st(-q*0.16,e*q*0.62,q*0.26,q*0.24,fh*0.6,shadeHex(UAC.b4,0.9));st(-q*0.6,e*q*0.34,q*0.24,q*0.22,fh*0.5,UAC.b4);uaAx(G,q*0.1,-fh*0.1,e,q*0.44,q*0.17,bl,b2);uaAx(G,-q*0.26,-fh*0.2,e,q*0.42,q*0.14,bl,b2);}return;}
  // 絵 1192：3つの大きな石の塊と、その上の青い留め具
  st(q*0.5,0,q*0.34,q*0.38,fh*0.8,'#8e7e70');for(const e of[-1,1]){st(q*0.14,e*q*0.6,q*0.34,q*0.28,fh*0.74,e>0?'#84766a':'#94867a');st(-q*0.52,e*q*0.36,q*0.3,q*0.3,fh*0.66,'#7e7066');G.hu([[q*0.0,q*0.13,-fh*0.5,fh*0.16],[q*0.3,q*0.12,-fh*0.56,fh*0.1]],q*0.04,q*0.04,bl,e*q*0.5);G.sd(e,q*0.63).bolt(q*0.15,-fh*0.1,0,q*0.05,UAC.b3);}G.hu([[q*0.4,q*0.2,-fh*0.4,fh*0.2],[q*0.64,q*0.18,-fh*0.5,fh*0.1]],q*0.04,q*0.04,bl);G.fr(q*0.64).pan(-q*0.1,q*0.1,-fh*0.34,-fh*0.06,q*0.03,-0.01,q*0.04,UAC.b3);}
// 7 の車輪（軸は x。緑の円い皿と、でこぼこの太いゴムの山）
function uaWheel(P,r,hw,col){const G=qdG(P),C=dsC(col),tc='#3a3a3e',r2=t9Rn(4),N=20;G.la([[-hw,r*0.72],[-hw*0.86,r*0.9],[-hw*0.5,r*0.95],[hw*0.5,r*0.95],[hw*0.86,r*0.9],[hw,r*0.72]],0,0,tc,26);
  for(let i=0;i<N;i++){const a=i/N*6.283,K=G.fc([0,Math.cos(a)*r*0.94,Math.sin(a)*r*0.94],[1,0,0],[0,-Math.sin(a),Math.cos(a)],[0,Math.cos(a),Math.sin(a)]);for(let j=0;j<4;j++){const u=hw*(-0.72+j*0.48+(i%2?0.12:-0.12)),s=r*(0.09+r2()*0.03);K.pan(u-s,u+s,-s*0.9,s*0.9,s*0.3,-0.03,r*0.07,['#4c4c50','#585650','#444448'][r2()*3|0],null,0.8);}if(i%2)for(const e of[-1,1])uaSpk(G.fc([e*hw*0.86,Math.cos(a)*r*0.86,Math.sin(a)*r*0.86],[0,-Math.sin(a),Math.cos(a)],[0,Math.cos(a),Math.sin(a)],[e,Math.cos(a)*0.5,Math.sin(a)*0.5]),0,0,r*0.12,r*0.04,UAC.b4);}
  for(const e of[-1,1]){const K=G.fc([e*hw,0,0],[0,1,0],[0,0,1],[e,0,0]);K.ring(K.ci(0,0,r*0.72,28),K.ci(0,0,r*0.58,28),-0.04,r*0.05,'#2a2a2e');K.ring(K.ci(0,0,r*0.6,26),K.ci(0,0,r*0.52,26),-0.04,r*0.1,C.lo);K.poly(K.ci(0,0,r*0.53,26),-0.04,r*0.07,C.c,null,0.95);for(let i=0;i<8;i++)K.poly(K.ci(Math.cos(i*0.785)*r*0.65,Math.sin(i*0.785)*r*0.65,r*0.035,8),r*0.04,r*0.07,'#8a8a90');dsBits(uaOff(K,r*0.07),-r*0.3,r*0.3,-r*0.3,r*0.3,9,e+5,r*0.8,C,UAC.rs);for(const a of[0.6,2.7,4.8]){K.ring(K.ci(Math.cos(a)*r*0.3,Math.sin(a)*r*0.3,r*0.07,12),K.ci(Math.cos(a)*r*0.3,Math.sin(a)*r*0.3,r*0.04,12),r*0.06,r*0.1,C.hi);}}}
{const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._ua)return M;const c=legCfg(),T=LEGT[c.t];if(!T||!T.ua)return M;M._ua=1;const G=legGeom(),{len,w,f}=G,b=T.ua,lv=c.sz,fh=G.fh/(G.toeS||1),st=i=>!Array.isArray(c.S)||c.S[i]==='armor',mk=(fn,keep)=>{const P=[];fn(P);const m=fillMesh(mkMesh(),P,{});if(keep)m.sp=P;return m;},set=(k,fn)=>{if(M[k]&&M[k].tri)freeMesh(M[k]);M[k]=mk(fn,k==='s0'||k==='s1'||k==='s2');};
  if(st(0))set('s0',P=>uaS0(P,b,len[0],w[0],T.col,lv));if(st(1)){const d=len[2]+G.fh;set('s1',P=>uaS1(P,b,len[1],w[1],T.col,lv,T,d));if(T.belt&&c.toe==='std'){const LP=uaLoop(T,len[1],w[1],d);const F=[...Array(UAF)].map((_,q)=>mk(P=>uaBelt(P,T,LP,w[1],q)));F.forEach((m,q)=>{M['belt'+q]=m;});M.s1.uaB={F,p:LP.tot/Math.round(LP.tot/(w[1]*(b==='wide'?0.25:0.22)))};}}if(st(2))set('s2',P=>uaS2(P,b,len[2],w[2],T.col));
  if(!G.under)set('mount',P=>{const o=-G.out,K=T8K(0,0,0,P,1,0,0,0),C=dsC(T.col),D=K.fc([0,0,o+0.2*f],[1,0,0],[0,1,0],[0,0,1]),bl=b==='spike'?UAC.pu:UAC.bl;D.poly(D.ci(0,0,0.84*f,12),-0.26*f,0.02*f,C.lo,null,0.95);D.ring(D.ci(0,0,0.76*f,28),D.ci(0,0,0.52*f,28),0.02*f,0.14*f,C.c);D.poly(D.ci(0,0,0.54*f,24),0.02*f,0.36*f,bl,null,0.9);for(let q=0;q<12;q++)D.bolt(Math.cos(q*0.5236)*0.64*f,Math.sin(q*0.5236)*0.64*f,0.14*f,0.04*f);for(const e of[-1,1])K.tb([[e*0.4*f,0.5*f,o+0.2*f],[e*0.66*f,0.3*f,o+0.6*f],[e*0.4*f,-0.1*f,-0.1*f]],0.07*f,0.2*f,W4.DK,8);K.cy([0,0,-0.4*f],[0,0,0.36*f],0.44*f,UAC.b2,20);});
  set('j1',P=>uaJ1(P,b,w[0],w[1],T.col,lv));set('j2',P=>uaJ2(P,b,w[2]*1.05,T.col));if(c.toe==='std'){set('foot',P=>uaFoot(P,b,w[2],fh,T.col));if(b==='spike'){const m=mk(P=>uaWheel(P,fh*0.95,w[1]*0.42,T.col));M.uaW=m;M.foot.uaW={m,r:fh*0.95};set('wheel',P=>{P.push(boxPart(-.01,-.01,-.01,.01,.01,.01,'#222'));});}}return M;};}
// すねの履帯・足の車輪は、その節を描くときに一緒に描く（進んだ分だけ回る）
{const _d=drawMesh;drawMesh=function(m,X,o){const r=_d.apply(this,arguments);if(m&&m.uaB){const {F,p}=m.uaB,k=travel*0.5;_d(F[Math.floor((((k%p)+p)%p)/p*UAF)%UAF],X,o);}else if(m&&m.uaW)_d(m.uaW.m,M4.mul(X,M4.rx(travel/m.uaW.r)),o);return r;};}
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=function(){let h=_o.apply(this,arguments);if(legMode())h=h.replace(/<button class="it[^"]*" data-legt="ua_spike"/,m=>SEP('とげの歩く戦車の絵の脚')+m);return h;};}
/* ---- その5 12〜14 車体の前の形3種類（「前後」→「ボンネット」。CFG.bon の k＝uf_*。車台の幅いっぱい。付けるとバンパーは描かない） ---- */
Object.assign(BONK,{uf_chest:['丸い胸の前面（とげの歩く戦車の絵）',2.3,1.85,10],uf_rust:['さびた丸い殻の前面（とげの歩く戦車の絵）',2.6,1.7,10],uf_red:['赤い二つ目の前面（とげの歩く戦車の絵）',2.2,1.2,10]});
Object.assign(BONSN,{uf_chest:'丸い胸<small>バンパーなし</small>',uf_rust:'さびた丸い殻<small>バンパーなし</small>',uf_red:'赤い二つ目<small>バンパーなし</small>'});
const isUF=k=>typeof k==='string'&&k.startsWith('uf_')&&!!BONK[k];
function ufHull(out,x,z0,z1,cl){const bb=bonOf(),k=bb.k,s=bb.s||1,L=bonLen(),W=(z1-z0)/2,zc=(z0+z1)/2,G=T8K(x,zc,0,out,1,0,0,0),C=T8C(),{BK,DK,GY,RD}=W4,yb=Math.max(cl+0.05,FY-0.95),H=BONK[k][2]*s,q0=clamp(W/1.9,0.8,1.6),PI=Math.PI,bl=UAC.bl,b2=UAC.b2;
  if(k==='uf_chest'){ // 絵 1189：角の丸い厚い胸。片側に奥まった窓と白い灯り、緑の帯と筒の当て、両わきに反った肩の板、下に太いホース
    const y=FY+H*0.08,h=H*0.66,B=tbPod(G,[[L,W*0.46,y-H*0.06,h*0.66],[L*0.97,W*0.6,y-H*0.05,h*0.8],[L*0.86,W*0.76,y-H*0.03,h*0.94],[L*0.62,W*0.94,y,h*1.02],[L*0.3,W*1.04,y+H*0.03,h*1.06],[-0.02,W*1.06,y+H*0.03,h*1.08]],C.c,0.6,40);
    for(const a of[0.28,0.72])B.line(PI*a,0.05,L*0.9);for(const v of[0.58,0.24])B.seam(L*v,-0.6,PI+0.6);tbBits(B,0.1,L*0.9,0.05,PI-0.05,Math.round(34*q0),5,q0,C);tbBits(B,0.1,L*0.9,-0.7,0.0,10,15,q0,C);tbBits(B,0.1,L*0.9,PI,PI+0.7,10,25,q0,C);
    const F=G.fr(L+0.0),r=Math.min(W*0.2,h*0.32);
    // 前の板：厚い胸板と、その中の奥まった窓
    G.hu([[L*0.9,W*0.56,y-h*0.2,y+h*0.74],[L+0.06,W*0.54,y-h*0.2,y+h*0.6],[L+0.12,W*0.48,y-h*0.14,y+h*0.5]],0.14*q0,0.1,C.c);const K=G.fr(L+0.12),u0=-W*0.24,v0=y+h*0.2;K.frame(u0-r*1.35,u0+r*1.35,v0-r*0.95,v0+r*0.95,0.06,0.07*q0,-0.02,0.09,C.hi);K.pan(u0-r*1.25,u0+r*1.25,v0-r*0.85,v0+r*0.85,0.05,-0.02,0.004,BK);K.pan(u0-r*0.2,u0+r*1.0,v0-r*0.6,v0+r*0.6,r*0.3,0.0,0.05,'#a8b0b8');K.poly(K.rr(u0-r*0.1,u0+r*0.9,v0-r*0.48,v0+r*0.48,r*0.3),0.05,0.09,'#f4f6f4',{em:1,glow:0.55},0.9);K.box(u0-r*1.1,u0-r*0.4,v0-r*0.5,v0+r*0.1,0.004,0.04,DK);K.bolts(-W*0.42,y+h*0.44,W*0.42,y+h*0.44,0,9,0.02*q0);K.bolts(-W*0.42,y-h*0.08,W*0.42,y-h*0.08,0,7,0.02*q0);
    // 緑の縦の帯（上から前へ曲がって下りる）
    {const z=W*0.3,w=W*0.13,P=[[L*0.5,y+h*1.02],[L*0.8,y+h*0.94],[L*1.0,y+h*0.72],[L+0.15,y+h*0.46],[L+0.17,y-h*0.2],[L+0.08,y-h*0.34]],gr=C.hi;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],d=norm([b[0]-a[0],b[1]-a[1],0]),n=[d[1]*-1,d[0],0];if(n[0]<0&&n[1]<0){n[0]*=-1;n[1]*=-1;}const K2=G.fc([a[0],a[1],z],[0,0,1],d,[0.6,0.8,0]),l=Math.hypot(b[0]-a[0],b[1]-a[1]);K2.pan(-w,w,-0.03,l+0.03,0.03,-0.06,0.07,gr,null,0.97);K2.bolt(0,l*0.5,0.07,0.035*q0);for(const e of[-1,1])K2.bolt(e*w*0.7,l*0.2,0.07,0.018*q0);}}
    // 緑の筒の当て（前の下）と、取っ手の管
    G.hu([[L+0.0,W*0.22,y-h*0.5,y-h*0.2],[L+0.2,W*0.23,y-h*0.5,y-h*0.2],[L+0.28,W*0.2,y-h*0.46,y-h*0.24]],0.1*q0,0.1*q0,C.hi,u0-W*0.06);for(const e of[-1,1])G.hu([[L+0.02,0.03,y-h*0.52,y-h*0.18],[L+0.295,0.03,y-h*0.5,y-h*0.2]],0.03,0.03,C.lo,u0-W*0.06+e*W*0.12);G.tb([[L+0.1,y-h*0.3,u0+W*0.16],[L+0.26,y-h*0.3,u0+W*0.26],[L+0.24,y-h*0.5,u0+W*0.3],[L+0.05,y-h*0.56,u0+W*0.3]],0.04*q0,0.08,UAC.wt,9);G.tb([[L+0.08,y-h*0.1,W*0.46],[L+0.16,y-h*0.2,W*0.5],[L+0.02,y-h*0.5,W*0.5]],0.05*q0,0.1,DK,9);
    // 下の胸板：四角い枠のふたが並ぶ
    for(const a of[-0.16,0,0.16]){const J=B.at(L*0.93,PI*1.5+a*PI*0.9),w=W*0.15;J.frame(-w,w,-h*0.14,h*0.2,0.05,0.045*q0,-0.14,0.07,C.hi);J.pan(-w*0.76,w*0.76,-h*0.09,h*0.15,0.03,-0.14,0.02,C.lo);J.pan(-w*0.4,w*0.4,-h*0.02,h*0.06,0.02,0.02,0.05,DK);for(const e of[-1,1])J.bolt(e*w*0.86,h*0.17,0.07,0.022*q0);}{const J=G.fr(L+0.02);for(const a of[-0.36,-0.12,0.12,0.36]){J.pan(a*W-W*0.1,a*W+W*0.1,y-h*0.58,y-h*0.3,0.04,-0.1,0.06,a<0?C.lo:C.hi,null,0.92);J.bolts(a*W-W*0.07,y-h*0.35,a*W+W*0.07,y-h*0.35,0.06,2,0.02*q0);J.box(a*W-W*0.04,a*W+W*0.04,y-h*0.5,y-h*0.485,0.06,0.066,DK);}}
    // 肩の反った板（左右へ張り出し、縁がめくれる）
    for(const e of[-1,1]){for(const [x0,x1,o,c] of[[L*0.88,L*0.5,0.38*q0,C.hi],[L*0.56,L*0.12,0.46*q0,C.c]]){const w0=W*0.86,Y=y+h*0.86,S=[[0,Y+0.02],[0.35,Y+0.0],[0.8,Y-h*0.16],[1.15,Y-h*0.46],[1.36,Y-h*0.78],[1.6,Y-h*0.82]];const R=S.map(([t,yy])=>[[x0,yy,e*(w0+o*t)],[x1,yy,e*(w0+o*t)],[x1,yy-0.09,e*(w0+o*t-0.02)],[x0,yy-0.09,e*(w0+o*t-0.02)]]);skin(G.out,G.M,R,c);for(let m=0;m<3;m++)G.cy([x0+(x1-x0)*(0.2+m*0.3),Y-h*0.1,e*(w0+o*0.6)],[x0+(x1-x0)*(0.2+m*0.3),Y-h*0.02,e*(w0+o*0.66)],0.03*q0,m?GY:UAC.bn,8);G.tb([[x0,Y-h*0.82,e*(w0+o*1.62)],[x1,Y-h*0.82,e*(w0+o*1.62)]],0.035*q0,0,C.hi,8);}
      G.cy([L*0.5,y-h*0.1,e*W*0.9],[L*0.5,y-h*0.1,e*(W*1.06+0.1)],0.2*q0,DK,18);uaAx(G,L*0.5,y-h*0.1,e,W*1.06+0.1,0.19*q0,C.lo,C.hi);
      // 上から鎖で下がる灯り
      const X=L*0.9,Z=e*W*0.8;G.tb([[L*0.6,y+h*0.96,Z],[X+0.2,y+h*1.12,Z],[X+0.24,y+h*1.0,Z]],0.035*q0,0.06,C.hi,8);uaChain(G,[X+0.24,y+h*1.0,Z],[X+0.24,y+h*0.74,Z],0.05*q0,'#a8adb0');uaLamp(G,X+0.24,y+h*0.74-0.22*q0,Z,0.12*q0,0.2*q0,C.lo,DK);}
    // 下の太いホースの輪
    for(let m=0;m<3;m++){const R=[...Array(13)].map((_,i)=>{const a=-1.35+i*0.225;return[L*0.3+Math.cos(a)*L*(0.52-m*0.06),FY-H*0.46-m*0.13*q0,Math.sin(a)*W*(0.78-m*0.08)];});G.tb(R,0.075*q0,0,m%2?DK:GY,10);}tbGuts(G,L*0.55,W*0.6,yb-0.1,FY-H*0.36,9,C,q0*0.8);}
  else if(k==='uf_rust'){ // 絵 1190：まだらにさびた低い丸い殻が前へせり出す。下の縁に縦の格子のすき間、灯りの集まり、上の縁にかごの灯り、下に垂れた緑の大板
    const w1=shadeHex(CAB,1.2),y=FY+H*0.26,B=tbPod(G,[[L,W*0.3,y-H*0.04,H*0.2],[L*0.975,W*0.52,y-H*0.04,H*0.31],[L*0.9,W*0.76,y-H*0.02,H*0.42],[L*0.74,W*0.98,y,H*0.52],[L*0.46,W*1.12,y+H*0.03,H*0.58],[L*0.18,W*1.14,y+H*0.04,H*0.6],[-0.02,W*1.12,y+H*0.04,H*0.6]],w1,0.72,40);
    for(const v of[0.8,0.5,0.2])B.seam(L*v,-0.2,PI+0.2);for(const a of[0.3,0.5,0.7])B.line(PI*a,0.05,L*0.9);
    {const r=t9Rn(77);for(let i=0;i<Math.round(90*q0);i++){const K=B.at(L*(0.1+r()*0.8),PI*(0.04+r()*0.92)),a=r();if(a<0.5){const h=(0.1+r()*0.16)*q0,w=(0.02+r()*0.035)*q0;K.poly([[-w,0.02],[w,0.03],[w*0.8,-h*0.5],[w*0.2,-h],[-w*0.5,-h*0.7]],-0.02,0.006,r()<0.6?UAC.rs:'#c88a5c');}else{const w=(0.04+r()*0.05)*q0;K.poly(K.ci(0,0,w,9),-0.02,0.006,r()<0.6?C.c:UAC.rs);}}}
    tbBits(B,0.1,L*0.88,0.06,PI-0.06,Math.round(30*q0),7,q0,C);
    // 前の下のすき間：青い縦の格子
    {const K=G.fr(L*0.985),vm=y-H*0.2,hw2=W*0.5,hh=H*0.13;G.hu([[L*0.8,hw2*1.1,vm-hh*1.3,vm+hh*1.3],[L+0.05,hw2*1.06,vm-hh*1.2,vm+hh*1.15],[L+0.1,hw2*0.98,vm-hh,vm+hh]],0.07,0.07,C.lo);const J=G.fr(L+0.1);J.frame(-hw2*0.98,hw2*0.98,vm-hh,vm+hh,0.05,0.04*q0,-0.02,0.07,C.hi);J.pan(-hw2*0.92,hw2*0.92,vm-hh*0.85,vm+hh*0.85,0.03,-0.02,0.004,BK);const n=Math.round(8*q0);for(let i=0;i<n;i++){const u=hw2*(-0.82+1.64*i/(n-1));J.box(u-0.022*q0,u+0.022*q0,vm-hh*0.8,vm+hh*0.8,0.004,0.05,i%3?b2:bl);}J.tube([[-hw2*0.9,vm,0.03],[hw2*0.9,vm,0.03]],0.02*q0,8,DK);}
    // 片側の上の灯りの集まりと、散らした八角のレンズ
    for(let i=0;i<8;i++){const K=B.at(L*(0.9-(i%2)*0.08),PI*(0.56+i*0.022));const r=(0.06+(i%3)*0.014)*q0;K.ring(K.ci(0,0,r*1.2,14),K.ci(0,0,r*0.84,14),-0.05,0.09*q0,i%3?C.hi:GY);K.poly(K.ci(0,0,r*0.86,12),-0.05,0.04,i===2?'#c84030':i===5?'#e0a830':BK,i===2||i===5?{em:1,glow:0.25}:null);}
    for(const [x,a] of[[0.74,0.4],[0.5,0.22],[0.6,0.78],[0.36,0.6]]){const K=B.at(L*x,PI*a),r=0.12*q0;K.poly(K.ci(0,0,r*1.35,8),-0.04,0.06,DK,null,0.94);K.ring(K.ci(0,0,r,14),K.ci(0,0,r*0.66,14),0.05,0.12,bl);K.poly(K.ci(0,0,r*0.68,12),0.05,0.08,'#3a70c0',{em:1,glow:0.3});}
    // 上の縁のかごの灯り
    for(const z of[-0.72,0.1,0.76]){const X=L*(z===0.1?0.72:0.5),Z=z*W,p=B.P(X,z===0.1?PI*0.48:z<0?PI*0.74:PI*0.26),Y=p[1]+0.14*q0,r=0.1*q0;G.cy([X,p[1]-0.06,Z],[X,p[1]+0.06,Z],0.06*q0,DK,12);G.la([[X-r,r*0.7],[X-r*0.2,r],[X+r*0.5,r]],Y,Z,C.hi,18);const F=G.fr(X+r*0.5);F.poly(F.ci(Z,Y,r*0.86,16),0,r*0.3,'#f0b830',{em:1,glow:0.45},0.8);F.ring(F.ci(Z,Y,r*1.2,18),F.ci(Z,Y,r*1.0,18),r*0.2,r*0.5,UAC.wt);F.tube([[Z-r*1.1,Y,r*0.5],[Z,Y,r*0.8],[Z+r*1.1,Y,r*0.5]],r*0.1,6,UAC.wt);F.tube([[Z,Y-r*1.1,r*0.5],[Z,Y,r*0.8],[Z,Y+r*1.1,r*0.5]],r*0.1,6,UAC.wt);}
    // 下へ垂れた緑の大きな板：輪とこぶと鋲
    {const bt=yb-0.06,t0=y-H*0.36,hh=t0-bt;G.hu([[L*0.46,W*0.42,bt+hh*0.1,t0+0.1],[L*0.62,W*0.5,bt,t0+0.08],[L*0.8,W*0.5,bt+hh*0.04,t0+0.02],[L*0.9,W*0.42,bt+hh*0.14,t0-hh*0.1]],0.16*q0,0.2*q0,C.c,W*0.16);const K=G.fr(L*0.9);for(const [u,v] of[[-0.2,0.7],[0.12,0.72],[-0.24,0.36],[0.06,0.4],[-0.06,0.2]])K.ring(K.ci(W*0.16+u*W,bt+hh*v,0.085*q0,14),K.ci(W*0.16+u*W,bt+hh*v,0.05*q0,14),-0.04,0.06,C.hi),K.poly(K.ci(W*0.16+u*W,bt+hh*v,0.052*q0,12),-0.04,0.02,DK);K.ring(K.ci(W*0.34,bt+hh*0.56,0.14*q0,18),K.ci(W*0.34,bt+hh*0.56,0.1*q0,18),0.05,0.09,GY);
      // もう片側の鉤と油圧
      const Z=-W*0.5;G.hu([[L*0.6,0.16*q0,t0-0.16,t0+0.06],[L*0.94,0.16*q0,t0-0.16,t0+0.04],[L*0.98,0.13*q0,t0-0.12,t0]],0.04,0.04,UAC.wt,Z);G.cy([L*0.84,t0-0.14,Z],[L*0.84,t0-hh*0.5,Z],0.08*q0,bl,14);for(const v of[0.25,0.36])G.cy([L*0.84,t0-hh*v-0.02,Z],[L*0.84,t0-hh*v+0.02,Z],0.11*q0,b2,14);G.tb([[L*0.84,t0-hh*0.48,Z],[L*0.84,t0-hh*0.7,Z],[L*0.92,t0-hh*0.84,Z],[L*1.0,t0-hh*0.7,Z],[L*0.97,t0-hh*0.6,Z]],0.04*q0,0.06,'#c08a3c',9);}
    tbGuts(G,L*0.5,W*0.8,yb-0.08,y-H*0.4,21,{...C,c:bl,lo:b2},q0);}
  else{ // 絵 1191：平たい上の板の縁の下に、赤い二つ目。左右の頬が下へすぼまり、真ん中の奥に機械がぎっしり
    const top=FY+H*0.62,ey=FY+H*0.28,r=Math.min(0.2*q0,H*0.2);
    // 上の平たい板：前の縁が庇になる
    G.fa([[L,[[W*0.74,top-0.2],[W*0.8,top-0.14],[W*0.78,top-0.04],[W*0.7,top]]],[L*0.86,[[W*0.9,top-0.24],[W*0.98,top-0.14],[W*0.96,top],[W*0.86,top+0.05]]],[L*0.4,[[W*0.98,top-0.24],[W*1.08,top-0.12],[W*1.05,top+0.04],[W*0.92,top+0.1]]],[-0.02,[[W*0.98,top-0.24],[W*1.08,top-0.12],[W*1.05,top+0.06],[W*0.92,top+0.12]]]],C.c);{const T=G.fc([L*0.84,top+0.055,0],[0,0,1],[-1,0.03,0],[0,1,0]);t9Scat(G,T,W*0.84,0.06,L*0.76,Math.round(W*7),17,q0);T.bolts(-W*0.76,0.02,W*0.76,0.02,0,Math.round(9*q0),0.024*q0);}{const F=G.fr(L);F.bolts(-W*0.66,top-0.1,W*0.66,top-0.1,0,Math.round(8*q0),0.02*q0);}
    // 左右の頬：目の下から内へすぼまり、先がとがって下がる（中がくぼむ多面）
    for(const e of[-1,1]){const n=(P,c)=>skin(G.out,G.M,P.map(S=>S.map(([a,b,z])=>[a,b,e*z])),c);
      n([[[L*0.94,top-0.16,W*0.12],[L*0.94,top-0.16,W*0.8],[0.0,top-0.1,W*1.02],[0.0,top-0.1,W*0.2]],[[L*0.92,ey-H*0.1,W*0.2],[L*0.9,ey-H*0.06,W*0.82],[0.0,ey-H*0.1,W*1.02],[0.0,ey-H*0.1,W*0.2]],[[L*0.8,ey-H*0.42,W*0.36],[L*0.7,ey-H*0.4,W*0.8],[0.0,ey-H*0.4,W*0.96],[0.0,ey-H*0.4,W*0.3]],[[L*0.74,ey-H*0.82,W*0.46],[L*0.62,ey-H*0.8,W*0.68],[0.0,ey-H*0.72,W*0.8],[0.0,ey-H*0.72,W*0.4]],[[L*0.62,yb-0.02,W*0.5],[L*0.54,yb,W*0.6],[L*0.1,yb+0.04,W*0.66],[L*0.1,yb+0.04,W*0.46]]],C.c);
      // 目：厚い囲いと赤いレンズ
      const Z=e*W*0.5,X=L*0.95;G.cy([L*0.7,ey,Z],[X+0.04,ey,Z],r*1.5,C.lo,20);const F=G.fr(X+0.04);F.ring(F.ci(Z,ey,r*1.55,22),F.ci(Z,ey,r*1.15,22),-0.04,0.12,C.hi);F.poly(F.ci(Z,ey,r*1.16,20),-0.02,0.02,BK);F.ring(F.ci(Z,ey,r*0.98,20),F.ci(Z,ey,r*0.8,20),0.02,0.09,GY);F.poly(F.ci(Z,ey,r*0.82,20),0.02,0.06,'#d02840',{em:1,glow:0.5},0.94);F.ring(F.ci(Z,ey,r*0.46,16),F.ci(Z,ey,r*0.34,16),0.06,0.07,'#5a0c18');F.poly(F.ci(Z,ey,r*0.2,12),0.06,0.075,'#ffd0d0',{em:1,glow:0.9});for(let i=0;i<8;i++)F.bolt(Z+Math.cos(i*0.785)*r*1.35,ey+Math.sin(i*0.785)*r*1.35,0.12,0.022*q0);
      // 目のとなりの横向きの筒と、頬の面の穴・板・傷
      G.cy([L*0.8,ey+r*0.2,e*(W*0.5+r*1.4)],[L*0.8,ey+r*0.2,e*(W*0.5+r*2.6)],r*0.7,C.hi,16);G.cy([L*0.8,ey+r*0.2,e*(W*0.5+r*2.5)],[L*0.8,ey+r*0.2,e*(W*0.5+r*2.8)],r*0.45,UAC.b4,14);
      const K=G.fc([L*0.86,ey-H*0.12,e*W*0.6],[0,0,e],[-0.1,-1,0],[1,-0.1,0]);for(const [u,v,w,h] of[[-0.02,0.2,0.1,0.14],[0.06,0.46,0.07,0.16]]){K.pan(u*W-w*W*0.5,u*W+w*W*0.5,v*H-h*H*0.5,v*H+h*H*0.5,0.04,-0.14,-0.03-v*0.02,DK);}
      const J=G.fc([0.06,ey-H*0.06,e*W*1.0],[1,0,-e*0.12*W/L],[0,-1,-e*0.05],[0,0,e]);dsBits(J,0.04,L*0.76,0.06,H*0.42,Math.round(9*q0),31+e,0.9*q0,C,C.hi);J.pan(L*0.3,L*0.62,H*0.06,H*0.3,0.05,-0.03,0.05,C.hi,null,0.94);J.bolts(L*0.34,H*0.12,L*0.58,H*0.12,0.05,3,0.024*q0);G.cy([L*0.3,ey-H*0.62,e*W*0.76],[L*0.3,ey-H*0.62,e*W*1.0],0.15*q0,b2,16);uaAx(G,L*0.3,ey-H*0.62,e,W*1.0,0.15*q0,bl,b2);}
    // 真ん中の奥の機械：青い筒・緑の筒の段・ボルトの箱・下の2本の筒
    G.hu([[0,W*0.46,yb-0.04,top-0.2],[L*0.62,W*0.42,yb,top-0.2]],0.06,0.06,'#2c3140');
    {const X=L*0.64,rr=t9Rn(41),y0=yb+0.06,y1=top-0.3,n=6;for(let i=0;i<n;i++){const y=y1-(y1-y0)*i/(n-0.4),g=i>1&&i<5,w=W*(0.4-i*0.02);if(g){G.hu([[X-0.1,w*0.66,y-0.07*q0,y+0.07*q0],[X+0.16*q0,w*0.66,y-0.065*q0,y+0.065*q0]],0.03,0.03,C.hi);for(const u of[-0.4,0,0.4])G.hu([[X-0.06,0.03,y-0.075*q0,y+0.075*q0],[X+0.17*q0,0.03,y-0.07*q0,y+0.07*q0]],0.01,0.01,C.lo,u*w);G.fr(X+0.16*q0).bolts(-w*0.56,y,w*0.56,y,0,4,0.022*q0,UAC.b4);}else{G.cy([X+0.04,y,-w],[X+0.04,y,w],0.1*q0,bl,14);for(let m=0;m<5;m++){const z=w*(-0.8+m*0.4);G.cy([X+0.04,y,z-0.03],[X+0.04,y,z+0.03],0.135*q0,m%2?GY:b2,14);}}
        for(const e of[-1,1]){G.cy([X-0.02,y,e*w*0.82],[X+0.14*q0,y,e*w*0.82],(0.06+rr()*0.04)*q0,i%2?bl:GY,12);G.cy([X+0.14*q0,y,e*w*0.82],[X+0.15*q0,y,e*w*0.82],0.04*q0,BK,10);}}
      const K=G.fr(X+0.2*q0);G.hu([[X,W*0.15,y0+0.06,y0+0.42*q0],[X+0.2*q0,W*0.14,y0+0.08,y0+0.4*q0]],0.03,0.03,C.hi);for(let a=0;a<3;a++)for(let b=0;b<2;b++)K.bolt(W*(-0.07+b*0.14),y0+(0.14+a*0.1)*q0,0,0.026*q0,UAC.b4);for(const e of[-1,1])G.tb([[X+0.1,y1,e*W*0.3],[X+0.26,(y0+y1)/2,e*W*0.32],[X+0.12,y0+0.1,e*W*0.24]],0.035*q0,0.2,e>0?'#8a4a34':DK,8);}
    for(const z of[-0.2,0.34]){G.cy([L*0.4,yb+0.1,z*W],[L*0.44,yb-0.3,z*W],0.1*q0,bl,14);G.cy([L*0.436,yb-0.26,z*W],[L*0.446,yb-0.34,z*W],0.12*q0,b2,14);}}
  return L;}
{const _b=bonParts;bonParts=function(base,x,z0,z1,cl){const b=bonOf();if(!b||!isUF(b.k))return _b.apply(this,arguments);const n0=base.length,r=ufHull(base,x,z0,z1,cl),v=(CFG.endc||{}).B;for(const p of base.slice(n0))p.fpK='B';if(v)try{paintApply(base.slice(n0),v);}catch(e){console.warn(e);}return r;};}
{const _n=noseParts;noseParts=function(base,x,z0,z1,cl){const b=bonOf();if(b&&isUF(b.k)){try{bonParts(base,x,z0,z1,cl);}catch(e){console.error(e);}return;}return _n.apply(this,arguments);};}
/* ---- その5 15〜20 面に付ける物（仕組みは SPG・SPB と同じ。大きさは小・中・大） ---- */
Object.assign(SPG,{
  uk:{tab:'壁の装甲',n:'とげ',z:[[0.5,0.5,0.4],[0.9,0.9,0.7],[1.5,1.5,1.1]],k:{uk_one:'大きな一本とげ',uk_row:'とげの列',uk_plate:'とげの生えた板'}},
  ut:{tab:'壁の装甲',n:'でこぼこタイル',z:[[0.8,0.8,0.12],[1.4,1.4,0.16],[2.4,2.0,0.2]],k:{ut_tile:'でこぼこのタイル装甲'}},
  uh:{tab:'付属品',n:'鎖で下がる灯り',z:[[0.3,0.9,0.4],[0.5,1.5,0.6],[0.8,2.2,0.9]],k:{uh_lamp:'鎖で下がる灯り'}},
  uc:{tab:'壁のパーツ',n:'張り出した箱小屋',z:[[0.9,0.8,0.6],[1.6,1.3,1.0],[2.6,2.0,1.5]],k:{uc_cab:'窓付きの箱小屋'}},
  uw:{tab:'付属品',n:'穴の窓板',z:[[0.4,0.4,0.12],[0.7,0.7,0.18],[1.2,1.2,0.28]],k:{uw_four:'四つ穴の窓板',uw_two:'二つ穴の窓板'}},
  uz:{tab:'ケースの棚',n:'赤い帯の太い樽',z:[[1.1,0.5,0.5],[1.9,0.85,0.85],[3.0,1.35,1.3]],k:{uz_keg:'赤い帯の太い樽'}}});
{const hid=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:false,writable:true,configurable:true}),WT={uk:0.1,ut:0.3,uh:0.05,uc:0.4,uw:0.06,uz:0.3};for(const g in WT){SPSEL[g]='m';for(const [k,n] of Object.entries(SPG[g].k)){SPN[k]=n;SPOF[k]=g;hid(ATTS,'sp_'+k,{name:n,band:'mid',wt:WT[g]});hid(EDGET,'tAtt_sp_'+k,{name:n,layer:'att',st:'sp_'+k,tabs:[],ext:1});for(const z in SPZN){hid(ATTS,'sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',band:'mid',wt:Math.round(WT[g]*[0.4,1,2.2][SPI[z]]*100)/100});hid(EDGET,'tAtt_sp_'+k+'_'+z,{name:n+'（'+SPZN[z]+'）',layer:'att',st:'sp_'+k+'_'+z,tabs:[],ext:1});}}}}
// 15 とげ（絵 1189〜1193）：根元の土手と、面からまっすぐ立つ骨色・青のとげ
SPB.uk=c=>{const {k,d,lv,W,H,K,body,lo,hi}=c,{GY}=W4,q=[0.56,1,1.7][lv],bn=UAC.bn;
  if(k==='uk_one'){const r=W*0.34;K.poly(K.ci(0,0,r*1.9,12),0,0.04*q,lo,null,0.96);for(let i=0;i<6;i++)K.bolt(Math.cos(i*1.047)*r*1.6,Math.sin(i*1.047)*r*1.6,0.04*q,0.024*q);K.ring(K.ci(0,0,r*1.25,16),K.ci(0,0,r*0.8,16),0.03*q,0.1*q,hi);skin(K.out,K.M,[[0,1],[0.12,0.92],[0.4,0.6],[0.75,0.26],[1,0.02]].map(([t,s])=>[...Array(12)].map((_,i)=>{const a=i*0.5236;return[Math.cos(a)*r*s+d*0.1*t*t,Math.sin(a)*r*s+d*0.22*t*t,0.06*q+d*1.5*t];})),i=>[shadeHex(bn,0.7),shadeHex(bn,0.86),bn,shadeHex(bn,1.14)][i]);const s=t9Rn(3);for(let i=0;i<7;i++){const a=s()*6.28,t=0.1+s()*0.3,x=r*(0.93-t*0.9);K.bar([Math.cos(a)*x,Math.sin(a)*x,0.06*q+d*1.5*t],[Math.cos(a)*x*0.9,Math.sin(a)*x*0.9+d*0.01,0.06*q+d*1.5*(t+0.08)],0.012*q,UAC.rs);}return;}
  if(k==='uk_row'){K.pan(-W,W,-H*0.22,H*0.22,0.05*q,0,0.05*q,body,null,0.97);K.bolts(-W*0.92,-H*0.15,W*0.92,-H*0.15,0.05*q,5+lv*2,0.02*q);K.box(-W*0.96,W*0.96,H*0.12,H*0.15,0.05*q,0.07*q,lo);const n=4+lv*2;for(let i=0;i<n;i++){const u=W*(-0.86+1.72*i/(n-1));uaSpk(uaOff(K,0.05*q),u,0,d*(i%2?0.5:0.78),W*0.11/(1+lv*0.22)+0.01,i%3===1?UAC.bl:bn,(i/(n-1)-0.5)*0.5,0.1);}return;}
  // 角の丸い板に、向きの少しちがうとげを3列
  K.pan(-W,W,-H,H,0.16*q,0,0.05*q,lo,null,0.98);K.pan(-W*0.94,W*0.94,-H*0.94,H*0.94,0.15*q,0.05*q,0.12*q,body,null,0.96);const K2=uaOff(K,0.12*q),r=t9Rn(11),n=3+lv;for(let a=0;a<n;a++)for(let b=0;b<n;b++){const u=W*(-0.72+1.44*(b+(a%2?0.3:-0.05)+0.1)/(n-0.6)),v=H*(-0.74+1.48*a/(n-1));if(Math.abs(u)>W*0.84)continue;if(r()<0.12){K2.ring(K2.ci(u,v,0.06*q,12),K2.ci(u,v,0.036*q,12),-0.01,0.04*q,hi);K2.poly(K2.ci(u,v,0.038*q,10),-0.01,0.006,W4.BK);continue;}uaSpk(K2,u,v,d*(0.34+r()*0.24),0.06*q,r()<0.2?UAC.bl:bn,u/W*0.4,0.12);}dsBits(K2,-W*0.84,W*0.84,-H*0.84,H*0.84,10+lv*5,37,q*0.8,dsC(body),UAC.rs);};
// 16 でこぼこのタイル装甲（絵 1189）
SPB.ut=c=>{const {d,lv,W,H,K,out,body,lo,hi}=c,q=[0.6,1,1.6][lv];K.pan(-W,W,-H,H,0.08*q,0,d*0.4,lo,null,0.98);const G=T8KM(K.M,out,1),n=Math.round(W*2/(0.27*(0.8+lv*0.12))),m=Math.round(H*2/(0.25*(0.8+lv*0.12)));uaTiles(G,(v,u)=>[(-1+2*u)*W*0.985,(-1+2*v)*H*0.985,d*(0.5+0.3*Math.sin(Math.PI*clamp(u,0.02,0.98))**0.5*Math.sin(Math.PI*clamp(v,0.02,0.98))**0.5)],[...Array(n+1)].map((_,i)=>i/n),[...Array(m+1)].map((_,i)=>i/m),d*0.4,[body,body,hi,lo,shadeHex(body,0.94)],23,p=>[p[0],p[1],-5],0.02*q);for(const a of[-1,1])for(const b of[-1,1])K.pan(a*W*0.96-0.06*q,a*W*0.96+0.06*q,b*H*0.96-0.06*q,b*H*0.96+0.06*q,0.02*q,0,d*0.9,W4.GY);};
// 17 鎖で下がる灯り（絵 1189）：面から出た腕の先に鎖、角の丸い枠の白い灯り。屋根では柱が立つ
SPB.uh=c=>{const {d,lv,W,H,body,lo,out,roof}=c,{GY,DK}=W4,S=spFace(c),{X,hu}=S,q=[0.58,1,1.6][lv],G=T8KM((x,y,z)=>S.F(z,y,x),out,1),y0=H*0.86,o=d*0.72;
  if(roof){G.cy([0,-H-0.1,0],[0,-H-0.02,0],0.16*q,DK,16);G.tb([[0,-H,0],[0,y0,0],[o,y0,0]],0.035*q,0.12*q,body,10);}else{X.pan(-W*0.5,W*0.5,y0-0.14*q,y0+0.14*q,0.04*q,0,0.05*q,lo);for(const a of[-1,1])for(const b of[-1,1])X.bolt(a*W*0.34,y0+b*0.09*q,0.05*q,0.022*q);G.tb([[0.02,y0,0],[o,y0,0]],0.035*q,0,body,10);G.tb([[0.02,y0-0.12*q,0],[o*0.6,y0-0.01,0]],0.022*q,0,GY,8);}
  G.cy([o-0.02*q,y0,-0.05*q],[o-0.02*q,y0,0.05*q],0.055*q,GY,14);uaChain(G,[o-0.02*q,y0-0.04*q,0],[o-0.02*q,-H*0.2,0],0.055*q,'#a8adb0');uaLamp(G,o-0.02*q,-H*0.2-0.27*q,0,0.15*q,0.25*q,UAC.pu,DK);};
// 18 窓付きの箱小屋（絵 1191 の後ろ）：支えの上に張り出した角の丸い箱、窓・手すり・下の機械
SPB.uc=c=>{const {d,lv,W,H,body,lo,hi,out}=c,{GY,DK,BK}=W4,S=spFace(c),{X,hu,tb,cy}=S,q=[0.58,1,1.6][lv],y0=-H*0.5,bl=UAC.bl,b2=UAC.b2,C=dsC(body);
  hu([[0,W*0.96,y0,H*0.9],[0.04,W,y0,H*0.92],[d*0.9,W,y0+H*0.06,H*0.9],[d,W*0.9,y0+H*0.16,H*0.8]],0.1*q,0.1*q,body);hu([[0,W*0.9,H*0.88,H],[d*0.8,W*0.88,H*0.86,H*0.97]],0.05*q,0.03*q,hi);
  // 下の支えと青い機械
  for(const e of[-1,1]){tb([[e*W*0.7,-H*0.96,0.04],[e*W*0.7,-H*0.7,d*0.3],[e*W*0.7,y0+0.04,d*0.8]],0.06*q,0.1*q,lo,10);cy([e*W*0.4,-H*0.72,d*0.04],[e*W*0.4,-H*0.72,d*0.62],0.13*q,bl,16);for(const t of[0.2,0.36,0.52])cy([e*W*0.4,-H*0.72,d*t-0.02],[e*W*0.4,-H*0.72,d*t+0.02],0.165*q,b2,16);X.pan(e*W*0.7-0.1*q,e*W*0.7+0.1*q,-H,-H*0.84,0.03*q,0,0.05*q,DK);}cy([-W*0.8,-H*0.6,d*0.3],[W*0.8,-H*0.6,d*0.3],0.1*q,b2,14);
  // 前：開き戸と窓、留め金
  const yv=H*0.24;X.frame(-W*0.66,-W*0.04,y0+H*0.3,H*0.72,0.05*q,0.04*q,d-0.04,d+0.04*q,hi);X.pan(-W*0.56,-W*0.14,yv,H*0.6,0.04*q,d-0.04,d+0.012,BK);X.frame(-W*0.58,-W*0.12,yv-0.02,H*0.62,0.04*q,0.03*q,d-0.02,d+0.05*q,lo);for(let i=0;i<3;i++)X.box(-W*0.54,-W*0.16,yv+(H*0.36)*(i+0.6)/3.2-0.012*q,yv+(H*0.36)*(i+0.6)/3.2+0.012*q,d+0.01,d+0.04*q,GY);
  X.pan(W*0.06,W*0.7,y0+H*0.3,H*0.72,0.06*q,d-0.04,d+0.035*q,hi,null,0.96);X.grip(W*0.16,H*0.0,W*0.16,H*0.4,d+0.035*q,0.07*q,0.02*q,UAC.wt);for(const v of[-0.1,0.6])X.pan(W*0.6,W*0.78,H*v-0.04*q,H*v+0.04*q,0.01*q,d,d+0.06*q,DK);dsBits({...X,pan:(a,b,e,f,r,p,s,cc,op,k)=>X.pan(a,b,e,f,r,d+0.035*q+p,d+0.035*q+s,cc,op,k),box:(a,b,e,f,p,s,cc)=>X.box(a,b,e,f,d+0.035*q+p,d+0.035*q+s,cc),ring:(a,b,p,s,cc)=>X.ring(a,b,d+0.035*q+p,d+0.035*q+s,cc),poly:(a,p,s,cc)=>X.poly(a,d+0.035*q+p,d+0.035*q+s,cc),bolt:(u,v,p,s)=>X.bolt(u,v,d+0.035*q+p,s),bolts:(a,b,e,f,p,n,s)=>X.bolts(a,b,e,f,d+0.035*q+p,n,s)},W*0.24,W*0.62,-H*0.12,H*0.62,6+lv*3,51,q*0.8,C);
  // わき：丸い換気のふた、上：手すりととげ
  for(const e of[-1,1]){const K=pkit((u,v,o)=>S.F(e*(W+o),v,u),out);K.pan(d*0.2,d*0.76,y0+H*0.34,H*0.66,0.05*q,-0.02,0.035*q,C.hi,null,0.95);K.ring(K.ci(d*0.48,H*0.2,0.14*q,16),K.ci(d*0.48,H*0.2,0.1*q,16),0.03*q,0.07*q,lo);K.poly(K.ci(d*0.48,H*0.2,0.1*q,14),0.03*q,0.045*q,BK);for(let i=0;i<3;i++)K.box(d*0.48-0.08*q,d*0.48+0.08*q,H*0.2+(i-1)*0.05*q-0.01*q,H*0.2+(i-1)*0.05*q+0.01*q,0.045*q,0.065*q,GY);K.bolts(d*0.24,H*0.58,d*0.72,H*0.58,0.035*q,4,0.018*q);tb([[e*W*0.86,H*0.96,d*0.1],[e*W*0.86,H+0.2*q,d*0.1],[e*W*0.86,H+0.2*q,d*0.86],[e*W*0.86,H*0.9,d*0.9]],0.024*q,0.06*q,UAC.wt,8);}
  tb([[W*1.02,y0+H*0.2,d*0.96],[W+0.14*q,y0+H*0.2,d*0.98],[W+0.14*q,H*1.1,d*0.98],[W*1.0,H*1.1,d*0.94]],0.022*q,0.05*q,UAC.wt,8);{const T=pkit((u,v,o)=>S.F(u,H*0.97+o,v),out);for(const u of[-0.5,0,0.5])uaSpk(T,u*W,d*0.3,0.2*q,0.03*q,bl,0,0);T.pan(-W*0.3,W*0.2,d*0.42,d*0.7,0.04*q,-0.01,0.04*q,C.lo);}};
// 19 穴の窓板（絵 1192）
SPB.uw=c=>{const {k,d,lv,W,H,K,body,lo,hi}=c,{BK,GY}=W4,q=[0.58,1,1.7][lv],two=k==='uw_two',h=two?H*0.56:H;K.pan(-W,W,-h,h,0.1*q,0,d*0.3,lo,null,0.97);K.pan(-W*0.92,W*0.92,-h+W*0.08,h-W*0.08,0.09*q,d*0.3,d*0.5,body,null,0.95);for(const u of[-0.44,0.44])for(const v of two?[0]:[-0.44,0.44]){const r=W*0.34,x=u*W,y=v*H;K.ring(K.ci(x,y,r*1.12,20),K.ci(x,y,r*0.8,20),d*0.4,d,hi);K.ring(K.ci(x,y,r*0.82,18),K.ci(x,y,r*0.6,18),d*0.4,d*0.78,GY);K.poly(K.ci(x,y,r*0.62,16),d*0.4,d*0.54,BK);K.poly(K.ci(x-r*0.16,y+r*0.2,r*0.14,8),d*0.54,d*0.56,'#3a78c8',{em:1,glow:0.3});for(let i=0;i<6;i++)K.bolt(x+Math.cos(i*1.047)*r*0.96,y+Math.sin(i*1.047)*r*0.96,d,0.016*q);}for(const a of[-1,1])for(const b of[-1,1])K.bolt(a*W*0.84,b*(h-W*0.16),d*0.5,0.028*q);K.poly([[-W*0.06,-h*0.2],[W*0.06,-h*0.2],[W*0.02,-h*0.8],[-W*0.02,-h*0.7]],d*0.49,d*0.512,UAC.rs);};
// 20 赤い帯の太い樽（絵 1193）：横に寝かせ、受けの台と締め付けの帯で留める
SPB.uz=c=>{const {d,lv,W,H,body,lo,hi,out,roof}=c,{GY,DK}=W4,S=spFace(c),{X,hu,tb}=S,q=[0.58,1,1.6][lv],r=H*0.86,oc=d*0.1+r*1.02,G=T8KM((x,y,z)=>S.F(x,y,z),out,1);uaKeg(G,-W,W,0,oc,r,dsC(body));for(const e of[-1,1]){hu([[0,0.07*q,-H,H*0.8,e*W*0.5],[oc,0.07*q,-H,-r*0.7,e*W*0.5]],0.02*q,0.02*q,lo);X.pan(e*W*0.5-0.12*q,e*W*0.5+0.12*q,-H,H*0.86,0.03*q,0,0.05*q,DK);tb([...Array(11)].map((_,i)=>{const a=-2.6+i*0.46;return[e*W*0.5,Math.sin(a+0.3)*r*1.09,oc+Math.cos(a+0.3)*r*1.09];}),0.03*q,0,'#2e3236',6);X.bolt(e*W*0.5,H*0.7,0.05*q,0.03*q);}tb([[-W*0.94,-r*0.2,oc],[-W*1.06,-r*0.3,oc],[-W*1.06,-r*0.9,oc*0.6],[-W*0.7,-r*0.95,0.06]],0.035*q,0.08*q,'#8a5a34',8);};

/* ---- とげあり・とげなし（作者の指示 2026-12-19「トゲ付きパーツの棘なしとトゲありを選べるようにして」） ----
   その5のとげ（uaSpk で描く物）を、砲塔・脚・面に付ける物ごとに付け外しする。最初はとげあり。
   データ：とげなしのときだけ nk:1（家具・CFG.bs の各物・CFG.legs）。これから置く物は PRE.nk。
   新しいとげ付きのパーツを足すときは、とげを uaSpk で描き、SPKW（武装）・SPKP（面の部品）・SPKL（脚）に名前を足す */
const SPKW=new Set(['w_uatwin','w_ualong','w_uacigar','w_uarod']),SPKP=new Set(['uk_plate','uc_cab']),SPKL=new Set(['ua_spike','ua_bone','ua_track','ua_stone','ua_wide']);
const spkWith=(off,fn)=>{const o=UASP.off;UASP.off=o||!!off;try{return fn();}finally{UASP.off=o;}};
for(const k of SPKW){const f=ITEMS[k].turn.fn,_t=TURNFN[f];TURNFN[f]=function(cx,cz,top,B,U,it){return spkWith(it&&it.nk,()=>_t.apply(this,arguments));};}
{const _b=bsBuild;bsBuild=function(s){return spkWith(s&&s.nk,()=>_b.apply(this,arguments));};}
{const _l=legCfg;legCfg=function(){const r=_l();if(CFG.legs&&CFG.legs.nk)r.nk=1;return r;};}
{const _b=buildLegMeshes;buildLegMeshes=function(){return spkWith(CFG.legs&&CFG.legs.nk,()=>_b.apply(this,arguments));};}
// その物にとげの切り替えがあるか：武装の名前・面の部品
const spkBs=s=>{if(!s)return false;const E=EDGET[s.e]||{};if(isWpnS(s))return SPKW.has(E.w);const r=spParse(E.st);return!!r&&SPKP.has(r.k);};
const spkSet=(o,v)=>{if(v==='off')o.nk=1;else delete o.nk;};
const spkRow=(at,nk)=>`<div class="ahd">とげ</div><button class="it${nk?'':' on'}" data-spk="${at}:on">とげあり</button><button class="it${nk?' on':''}" data-spk="${at}:off">とげなし</button><button class="it" data-spk="${at}:r"><div style="font-size:15px;line-height:18px;margin-bottom:1px">↺</div>最初に<small>とげあり</small></button>`;
// これから置く物に付ける
const spkStamp=s=>{if(s&&PRE.nk&&spkBs(s))s.nk=1;return s;};
{const f=_a=>function(){const n=Array.isArray(CFG.bs)?CFG.bs.length:0,r=_a.apply(this,arguments);if(Array.isArray(CFG.bs))for(let i=n;i<CFG.bs.length;i++)spkStamp(CFG.bs[i]);return r;};
 wlAddAt=f(wlAddAt);bsAddAt=f(bsAddAt);afAddAt=f(afAddAt);}
let SPKPUT=false;
{const _w=wpnPlace;wpnPlace=function(){SPKPUT=true;try{return _w.apply(this,arguments);}finally{SPKPUT=false;}};}
{const _e=bsEntry;bsEntry=function(){const s=_e.apply(this,arguments);return SPKPUT?spkStamp(s):s;};}
{const _n=wlNew;wlNew=function(){const s=_n.apply(this,arguments);return SPKPUT?spkStamp(s):s;};}
{const _a=preApply;preApply=function(it){const r=_a.apply(this,arguments);if(PRE.nk&&r&&SPKW.has(r.t))r.nk=1;return r;};}
{const _v=vehUiReset;vehUiReset=function(){delete PRE.nk;return _v.apply(this,arguments);};}
// 小窓の行：置く前・選んだ武装・選んだ面の物・脚・面の部品のタブ
{const _h=preHtml;preHtml=function(){const h=_h.apply(this,arguments),k=pending&&pending.kind==='item'?pending.t:tool;if(!SPKW.has(k))return h;const nk=pending&&pending.kind==='item'&&pending.nk!=null?pending.nk:PRE.nk;return h+spkRow('pre',nk);};}
const spkItem=()=>{if(selbB()||selwS()||SELE||selsOn())return null;const its=items.filter(o=>selSet.has(o.id));return its.length&&its.every(o=>SPKW.has(o.t))?its:null;};
{const _h=selWinHtml;selWinHtml=function(){const h=_h.apply(this,arguments),its=spkItem();return its?h+spkRow('it',its[0].nk):h;};}
{const _h=bsFineHtml;bsFineHtml=function(s){const h=_h.apply(this,arguments);return spkBs(s)?spkRow('bs',s.nk)+h:h;};}
{const _b=bsFineBind;bsFineBind=function(ab,getQ){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-spk^="bs:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const q=getQ();if(q==null)return;const v=b.dataset.spk.slice(3);bsFineEdit(q,s=>spkSet(s,v),v==='off'?'とげなしにしました':'とげありにしました');});return r;};}
{const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-spk^="it:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const its=spkItem();if(!its)return;if(!editable()){toast('改造は都市の中でだけできます');return;}
  pushHist();const v=b.dataset.spk.slice(3);for(const o of its){spkSet(o,v);const m=itMate(o);if(m&&m.t===o.t)spkSet(m,v);}changed(true);showSel();toast(v==='off'?'とげなしにしました':'とげありにしました');});return r;};}
{const _o=EXTTABS['履帯'];EXTTABS['履帯']=function(){const h=_o.apply(this,arguments);return legMode()&&SPKL.has(legCfg().t)?h+SEP('脚のとげ')+spkRow('leg',legCfg().nk).replace('<div class="ahd">とげ</div>',''):h;};}
for(const tab of['壁の装甲','壁のパーツ']){const _o=EXTTABS[tab];EXTTABS[tab]=function(){const h=_o.apply(this,arguments),add=SEP(tab==='壁の装甲'?'とげの生えた板のとげ':'箱小屋のとげ')+spkRow('tab',PRE.nk).replace('<div class="ahd">とげ</div>',''),i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+add+h.slice(i):h+add;};}
{const _bp=buildPalette;buildPalette=function(){const r=_bp.apply(this,arguments);document.querySelectorAll('[data-spk^="leg:"],[data-spk^="tab:"],[data-spk^="pre:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [at,v]=b.dataset.spk.split(':'),n=v==='off'?'とげなし':'とげあり';
  if(at==='leg'){if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();CFG.legs=Object.assign({on:true},legCfg());spkSet(CFG.legs,v);changed(true);buildPalette();toast('脚を'+n+'にしました');return;}
  spkSet(PRE,v);if(pending&&pending.kind==='item'&&SPKW.has(pending.t))spkSet(pending,v);buildPalette();toast('これから付ける物を'+n+'にしました');});return r;};}
{const _c=preClick;preClick=function(v){if(v==='p0'){delete PRE.nk;if(pending&&pending.kind==='item')delete pending.nk;}return _c.apply(this,arguments);};}

/* ---- 脚の装甲を全体・節ごとに選ぶ（作者の指示 2026-12-19「脚の装甲パーツを全体、節ごとに選べるようにする。無しも選べるようにする」） ----
   付ける所（LASEG）：'all'＝全体、0 太もも・3 もう1つの節・1 すね・2 足先。「なし」は GSEL.LA='none'。
   データ：脚ごとの ls＝[太もも,すね,足先,もう1つの節]（'' ＝なし）。前の la（太ももとすねに同じ物）は、そのまま読めて、変えたときに ls に直す */
let LASEG='all';GEARL.LA.none='なし';
const laTwo=()=>legMode()&&legMJ()!=null&&!LEGT[legCfg().t].mid,laParts=()=>{const T=LEGT[legCfg().t]||{};return[['all','全体'],[0,'太もも'],...(T.mid?[[3,'中の節']]:laTwo()?[[3,'太ももの先']]:[]),[1,'すね'],[2,'足先']];},
  laSegN=()=>(laParts().find(q=>q[0]===LASEG)||laParts()[0])[1],laSegNow=()=>laParts().some(q=>q[0]===LASEG)?LASEG:'all';
const laFull=p=>[0,1,2,3].map(i=>laSeg(p,i,laTwo())||''),laShow=(p,g)=>{const a=laFull(p),v=g==='all'?laParts().slice(1).map(q=>a[q[0]]):[a[g]];return v.every(x=>x===v[0])?(v[0]?GEARL.LA[v[0]]:'なし'):'節ごとに違う';};
const laStore=(p,a)=>{delete p.la;if(a.some(v=>v))p.ls=a;else delete p.ls;},laPut=(p,g,k)=>{const a=laFull(p);k=GEARC.LA[k]?k:'';if(g==='all')a.fill(k);else a[g]=k;laStore(p,a);};
{const _g=gearEdit;gearEdit=function(kind,i0,i1,j0,j1){if(gearKind()!=='leg'||kind!=='garm'&&kind!=='garmdel')return _g.apply(this,arguments);
  const c=legCfg(),P=(c.P||legStdCells()).map(p=>Object.assign({},p)),inR=(i,j)=>i>=i0&&i<=i1&&j>=j0&&j<=j1,g=laSegNow(),k=kind==='garmdel'?'none':GSEL.LA;let n=0;
  for(const p of P)if(inR(p.i,p.j)||LEGSYM&&inR(p.i,W-1-p.j)){laPut(p,g,k);n++;}
  if(!n){toast('そこに脚がありません（タップか、囲んでください）');return false;}CFG.legs=Object.assign({on:true},c,{P});
  const w=g==='all'?'':'の'+laSegN();toast(k==='none'?`脚${n}本${w}の装甲をなしにしました`:`脚${n}本${w}に「${GEARL.LA[k]}」を付けました`);return true;};}
{const _o=EXTTABS['足装甲'];EXTTABS['足装甲']=function(){if(gearKind()!=='leg')return _o.apply(this,arguments);const g=laSegNow(),P=legCfg().P||legStdCells();
  const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,big=x=>`<div style="font-size:15px;line-height:18px;margin-bottom:2px">${x}</div>`,now=q=>{const v=[...new Set(P.map(p=>laShow(p,q)))];return v.length===1?v[0]:'脚ごとに違う';};
  let h=SEP('付ける所')+laParts().map(([q,n])=>`<button class="it${g===q?' on':''}" data-keep="1" data-laseg="${q}">${n}<small>今：${now(q)}</small></button>`).join('');
  h+=SEP('脚装甲（'+laSegN()+'）')+B('garm','none',tool==='gearArm'&&GSEL.LA==='none','なし','装甲を外す',big('∅'))+Object.keys(GEARC.LA).map(k=>{const u=gearIcon('LA',k);return B('garm',k,tool==='gearArm'&&GSEL.LA===k,GEARL.LA[k],'',u?`<img src="${u}" style="width:44px;height:30px;object-fit:contain;display:block;margin:0 auto 2px">`:'');}).join('')
    +B('garmall',1,false,GSEL.LA==='none'?'全部の脚から外す':'全部の脚に付ける',`${laSegN()}に「${GEARL.LA[GSEL.LA]}」`)+`<button class="it" data-tool="gearArmDel">${big('✕')}装甲を外す<small>${laSegN()}</small></button>`;
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">「付ける所」で脚の全体か、太もも・すね・足先などの節を選び、装甲の種類（「なし」も）を選んでから、脚をタップ（囲む）するか「全部の脚に付ける」を押します。1本ずつは「見る」で脚を選んだ小窓でも変えられます。左右対称がオンなら反対側も一緒です。色は「🎨 塗装」で塗ります。見た目だけで、性能は変わりません</div>`;};}
{const _bp=buildPalette;buildPalette=function(){const r=_bp.apply(this,arguments);document.querySelectorAll('#pal [data-laseg]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.laseg;LASEG=v==='all'?v:+v;buildPalette();toast(`脚の装甲を付ける所：${laSegN()}`);});return r;};}
// 「見る」で選んだ脚の小窓
{const _h=selgHtml;selgHtml=function(){const h=_h.apply(this,arguments);if(!SELG||SELG.kind!=='leg')return h;const S=selgP();if(!S)return h;const p=S.P[S.k],g=laSegNow(),a=laFull(p),cur=laShow(p,g),
   add='<div class="ahd">脚の装甲：付ける所</div>'+laParts().map(([q,n])=>SB('lg:'+q,'',n,laShow(p,q),g===q)).join('')+`<div class="ahd">${laSegN()}の装甲</div>`+SB('lv:none','∅','なし',null,cur==='なし')+Object.keys(GEARC.LA).map(k=>SB('lv:'+k,'',GEARL.LA[k],null,cur===GEARL.LA[k])).join('')+SB('lv:r','↺','最初に',null);
   const i=h.indexOf('<div class="ahd">そのほか</div>');return i<0?h+add:h.slice(0,i)+add+h.slice(i);};}
{const _b=selgBind;selgBind=function(box){const r=_b.apply(this,arguments);if(!SELG||SELG.kind!=='leg')return r;
  box.querySelectorAll('[data-sx^="lg:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx.slice(3);LASEG=v==='all'?v:+v;showSel();buildPalette();});
  box.querySelectorAll('[data-sx^="lv:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();selg0();const v=b.dataset.sx.slice(3),g=laSegNow();
    selgSet(p=>{if(v!=='r'){laPut(p,g,v);return;}const a=laFull(p),z=(p._0&&p._0.ls)||['','','',''];if(g==='all')laStore(p,z.slice());else{a[g]=z[g];laStore(p,a);}},v==='r'?laSegN()+'の装甲を最初に戻しました':v==='none'?laSegN()+'の装甲をなしにしました':`${laSegN()}に「${GEARL.LA[v]}」を付けました`);});return r;};}
{const _s=selg0;selg0=function(){_s.apply(this,arguments);if(!SELG||SELG.kind!=='leg')return;const S=selgP();if(!S)return;let nw=false;for(const n of[S.k,S.m])if(n>=0&&S.P[n]._0&&!S.P[n]._0.ls){S.P[n]._0=Object.assign({},S.P[n]._0,{ls:laFull(S.P[n])});nw=true;}if(nw)selgSave(SELG.kind,S.P);};}
{const _v=vehUiReset;vehUiReset=function(){LASEG='all';if(GSEL.LA==='none')GSEL.LA='lamellar';return _v.apply(this,arguments);};}

/* ==== 取り付けパーツの扱いを分かりやすく（作者の指示 2026-12-19「取付パーツの扱いが意味わからねえからちゃんと納得できるよう直せ」） ====
   流れは1つだけ：部品を選ぶ → 車体を押す → 1つ付いて、そのまま選ばれる → つかむか、小窓のボタンで動かす。
   ・付けたら道具を「見る」に戻す（次に車体を押しても、もう1つ付かない）。続けて付けたいときは「続けて付ける」（ATCONT）か「＋ もう1つ」
   ・小窓には、いま選んでいる部品に効く設定だけを出す（adjBody の行を atKeep で選ぶ）
   ・面に付けた物の小窓は「動かす・回す・大きさや形・そろえる」の順。動かすボタンは1組だけで、動かす幅だけを切り替える
   新しい部品の設定の行を足すときは、その部品を選んでいるときだけ出るよう atKeep に足す */
const ATTAB=['壁の装甲','壁のパーツ','壁のハッチ','昇降部','ケースの棚','付属品','柵'];
let ATCONT=false,ATROT=15;
const atTab=()=>editMode==='ext'&&ATTAB.includes(palTab.ext);
const atE=()=>EDGET[tool]||null,atSurf=()=>!!bsKind(atE());
const atName=()=>{const E=atE(),P=PAINT[tool];return E&&E.name||P&&P.name||'';};
// 見た目3段階のある付属品（旗・看板・洗濯ひも・鉢植え）：段階違いの名前を、列には出さずに使えるようにする
for(const id of Object.keys(WARM).filter(k=>/^x_.*_[02]$/.test(k))){const b=EDGET['wArm_'+id.slice(0,-2)];if(b&&!EDGET['wArm_'+id])Object.defineProperty(EDGET,'wArm_'+id,{value:Object.assign({},b,{warm:id}),enumerable:false});}
const atTier=e=>{const m=/^(wArm_x_(?:flag|sign|laundry|plant))(?:_([02]))?$/.exec(e||'');return m?{b:m[1],t:m[2]==null?1:+m[2]}:null;};
// 小窓の行のうち、いまの道具に効く物だけを残す
function atKeep(b){const d=b.dataset,st=(atE()||{}).st,E=atE(),P=PAINT[tool]||{},A=ATTS[st]||{};
  if(/^(bWsBand|bExtBox|bAccTier)$/.test(b.id))return false;
  if(b.id==='bDW')return !!(E&&E.whDoor);if(b.id==='bRailOn')return true;if(b.id==='bRailH')return true;
  if(b.id==='bArmH'||b.id==='bArmT')return !!E&&E.layer==='arm'&&st!=='sponson';if(b.id==='bSlopeA')return !!E&&E.layer==='arm'&&/slope|傾斜/.test(st+E.name);
  if(d.spsz)return st==='sponson';if(d.lc)return !!(A.light||E&&E.recolor);if(d.rlsz)return !!rlParse(st);if(d.ppsh||d.ppz||d.ppl)return !!ppParse(st);
  if(d.spz){const r=spParse(st);return !!r&&d.spz.startsWith(r.g+':');}if(d.spk)return !!spkBs({e:tool});
  const s=String(P.s||P.v||'')+' '+tool;if(d.rkhm)return /^rack/.test(tool)&&tool!=='rackDel';if(d.fghm){const g={box:'sb_',bag:'lg_',roll:'rl_'}[d.fghm.split(':')[0]];return s.includes(g)||tool==='fgFit_'+d.fghm.split(':')[0];}
  return null;}
function atFilter(){const ab=document.getElementById('adjBody');if(!ab)return 0;let n=0,G=[],hd=null;
  const flush=()=>{const keep=G.filter(e=>e.k);for(const e of G)if(!e.k)e.el.remove();if(hd&&!keep.length)hd.remove();n+=keep.length;G=[];};
  for(const el of [...ab.children]){if(el.id==='adjSel')continue;if(el.className==='ahd'){flush();hd=el;continue;}const q=el.matches('button,label')?el:el.querySelector('button')||el;G.push({el,k:atKeep(q)});
    // 高さの値の表示（ボタンではない行の頭）は、となりの行と同じに扱う
  }flush();return n;}
// 値だけの札は、後ろに続くボタンと一緒に残す
{const _f=atFilter;atFilter=function(){const ab=document.getElementById('adjBody');if(ab){const C=[...ab.children];C.forEach((el,i)=>{if(el.dataset&&el.dataset.keep2!=null){const nx=C.slice(i+1).find(x=>x.dataset&&(x.dataset.rkhm||x.dataset.fghm));if(nx&&atKeep(nx)!==true)el.remove();else if(nx){if(nx.dataset.rkhm)el.dataset.rkhm=nx.dataset.rkhm;else el.dataset.fghm=nx.dataset.fghm;}}});}return _f();};}
const ATHELP='<b>付け方</b><br>① 下の部品を選ぶ<br>② 車体の付けたい所を押す（壁・屋根・ブロック・装甲床のどこでも）<br>③ 付いた部品がそのまま選ばれるので、つかむか、小窓のボタンで動かす<br><b>付いている部品を直す・外す</b><br>「見る」のまま部品を押すと選べます。外すのは小窓の「外す」。<br><b>何個も付ける</b><br>小窓の「続けて付ける」にすると、押すたびに付きます。「左右対称」がオンなら、反対側にも付きます。';
const ATHELPT={'壁のハッチ':'<br><b>大きいハッチ</b><br>人が出入りできる扉です。外が甲板・バルコニーの壁か、1階の車体の端に付きます。小さいハッチは飾りです。','昇降部':'<br><b>はしご</b><br>上と下に床がある所に付けると、乗組員が上り下りできます。','付属品':'<br><b>荷台・収納箱・荷物・ロールバー</b><br>押すのではなく、屋根や甲板を指で囲んで付けます。','柵':'<br><b>柵</b><br>甲板やバルコニーのふちをなぞって付けます。'};
// いま何をすればよいかの1行（部品の列の上）
function atHint(){const op=document.getElementById('opts');if(!op)return;let h=document.getElementById('atHint');if(!atTab()){if(h)h.remove();return;}
  if(!h||h.parentNode!==op){if(h)h.remove();h=document.createElement('div');h.id='atHint';h.style.cssText='flex:1 1 200px;min-width:150px;align-self:center;font-size:13px;line-height:1.35;color:#ffe0a0;padding:0 6px';op.prepend(h);}
  const R=cenKind()&&rmInfo(),E=atE(),P=PAINT[tool],del=tool==='erase'||/Erase|Del(_|$)/.test(tool);
  h.textContent=R?`「${R.n}」を選択中。つかんで動かすか、小窓のボタンで動かせます`:tool==='select'||!tool?'下の部品を選ぶと付けられます。付いている部品は、押すと選べます':del?P?'外したい物を指で囲んでください':'外したい部品を押してください':P?`「${atName()}」：付けたい所を指で囲んでください`:E?(E.retune?'今の高さ・厚さに直したい装甲をなぞってください':E.recolor?'色を変えたい灯りを押してください':E.layer==='rail'?`「${E.name}」：付けたいふちをなぞってください`:`「${E.name}」：車体の付けたい所を押してください`):'';}
const atB=(k,v,ic,n,sm,on,ex)=>`<button class="it${on?' on':''}" data-${k}="${v}"${ex||''}>${ic?`<div style="font-size:16px;line-height:18px;margin-bottom:1px">${ic}</div>`:''}${n}${sm!=null?`<small>${sm}</small>`:''}</button>`;
// 付けたときの場所を覚える（「元の場所へ」用）
const ATPK=['wl','af','id','k','u','v','w','nl','P','N','fo'];
const atPos=s=>JSON.parse(JSON.stringify(Object.fromEntries(ATPK.filter(k=>s[k]!==undefined).map(k=>[k,s[k]]))));
const atSame=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// 面に付けた物の、動かす・回すの行（武装も同じ）
afterLoad(()=>{
  {const _h=bsFineHtml;bsFineHtml=function(s,isW){const h=_h.apply(this,arguments),i=h.indexOf('<div class="ahd">動かす刻み</div>'),ex=i>0?h.slice(0,i):'';
    const w=SELS&&SELS.q!=null?BSW.find(x=>x.q===SELS.q):SELW?BSW.find(x=>x.q===SELW.q):null;let N=w&&w.N||s&&s.N||SELS&&SELS.wall&&(SELS.wall.cf||SELS.wall.h||{}).n||[0,0,1];const A=bsAxes(norm(N)),wall=Math.abs(A.N[1])<.97;
    const nm=v=>Math.abs(v[0])>=Math.abs(v[2])?(v[0]*FRONT>0?'前へ':'後ろへ'):(v[2]*FRONT>0?'右へ':'左へ'),neg=v=>v.map(x=>-x),rt=s&&s.rt||[0,0,0],dg=v=>(v>0?'+':'')+r3(v)+'°',cm={'0.01':'1cm','0.05':'5cm','0.25':'25cm','1':'1m'},st=cm[SELSTEP]||SELSTEP+'m';
    const mv=(a,g,n)=>`<button class="it atmv" data-atm="${a},${g}" style="min-width:60px"><div class="atar" data-ax="${(a===0?A.a1:A.a2).map(x=>r3(x*g)).join()}" style="font-size:17px;line-height:19px">•</div>${n}</button>`;
    const moved=s&&s.o0&&!atSame(s.o0,atPos(s)),R=(id,on)=>on?atB('fx',id,'↺','戻す',null):'';
    let o='<div class="ahd">動かす（1回に '+st+'。前後左右は車両の向き）</div>'+[[.01,'1cm'],[.05,'5cm'],[.25,'25cm'],[1,'1m']].map(([v,n])=>atB('fx','st:'+v,'',n,null,SELSTEP===v)).join('')+'<div style="flex-basis:100%;height:0"></div>'
      +mv(0,1,wall?'上へ':nm(A.a1))+mv(0,-1,wall?'下へ':nm(neg(A.a1)))+mv(1,-1,nm(neg(A.a2)))+mv(1,1,nm(A.a2))+atB('fx','fo2:+','⇱',wall?'手前へ出す':'上へ浮かす',null)+atB('fx','fo2:-','⇲','奥へ入れる',null)+(moved?atB('at0','1','↺','元の場所へ',null):'');
    const row=(i,a,ai,b,bi,n)=>SV(n,dg(rt[i]))+atB('fx',`rt${i}:${-ATROT}`,ai,a,null)+atB('fx',`rt${i}:${ATROT}`,bi,b,null)+R(`rt${i}:r`,rt[i]);
    o+='<div class="ahd">回す（1回に '+ATROT+'°）</div>'+[1,5,15,45,90].map(v=>atB('atr',v,'',v+'°',null,ATROT===v)).join('')+'<div style="flex-basis:100%;height:0"></div>'+(isW?'':row(0,'左回り','↶','右回り','↷','回す'))+row(1,'上を奥へ','⤒','上を手前へ','⤓','前後に傾ける')+row(2,'左へ','↖','右へ','↗','左右に傾ける');
    const T=s&&atTier(s.e);let t='';if(T)t='<div class="ahd">見た目</div>'+[[0,'ありあわせ'],[1,'ふつう'],[2,'上等']].map(([v,n])=>atB('att',v,'',n,v===2&&!TESTMODE?'100Cr・都市で':null,T.t===v)).join('');
    return o+ex+t;};}
  // 小窓の中身：いちばん上に「もう1つ・外す」、次に動かす・回す、最後に中央
  const strip=(h,t)=>{const i=h.indexOf(t);if(i<0)return h;const j=h.indexOf('<div class="ahd"',i+5);return h.slice(0,i)+(j<0?'':h.slice(j));};
  {const _h=selWinHtml;selWinHtml=function(){if(!selsOn()&&!selwS())return _h.apply(this,arguments);let body;
    if(selwS())body=strip(strip(_h.apply(this,arguments),'<div class="ahd">面に沿って動かす'),'<div class="ahd" style="color:#f0937a">撤去');
    else body=bsFineHtml(selsS(),false)+cenHtml();
    const R=rmInfo(),more=selwS()||SELS&&(selsS()||SELS.wall&&SELS.wall.c&&sgEdgeKey(SELS.wall.c));
    return `<div style="flex-basis:100%;font-size:13px;color:#ffe0a0;margin:0 2px 2px">${R&&R.both?'反対側の同じ部品も、左右対称に一緒に動きます。':'この1つだけが動きます。'}</div>`+(more?atB('atn','1','＋','もう1つ付ける','同じ部品'):'')
      +(R?R.both?atB('rm','one','🗑','これだけ外す','反対側は残す')+atB('rm','both','🗑','両側とも外す',null):atB('rm','one','🗑','外す',null):'')+body;};}
  const selQ=()=>selwS()?SELW.q:selsOn()?SELS.q:null;
  const mark=()=>{const q=selQ();if(q==null||!CFG.bs[q])return;const m=bsMate(q);for(const n of[q,m])if(n!=null&&CFG.bs[n]&&!CFG.bs[n].o0)CFG.bs[n].o0=atPos(CFG.bs[n]);};
  window.atMove=function(a,g){if(!editable()){toast('改造は都市の中でだけできます');return false;}if(SELS&&SELS.wall){if(SELSTEP<.2){bsFineEdit(null,(s,sg)=>bsFineSet(s,sg,'fo',a,g*SELSTEP));return true;}return bsWalk(a,g,SELSTEP);}
    mark();const q=selQ(),s=CFG.bs[q];if(!s)return false;if(SELSTEP<.2){bsFineEdit(q,(s,sg)=>bsFineSet(s,sg,'fo',a,g*SELSTEP));return true;}
    // 大きい幅：面に沿って動かす。5cm で付けたずれは、そのまま持っていく
    const snap=snapshot(),m=bsMate(q),f0=s.fo,o0=s.o0,fm=m!=null?CFG.bs[m].fo:null,om=m!=null?CFG.bs[m].o0:null;if(f0)delete s.fo;if(fm)delete CFG.bs[m].fo;const ok=bsWalk(a,g,SELSTEP);
    if(!ok){if(f0||fm){restore(JSON.parse(snap));changed(true);showSel();}return false;}
    const q2=selQ(),t=CFG.bs[q2],n=bsMate(q2);if(t){if(f0)t.fo=f0;if(o0)t.o0=o0;if(n!=null&&CFG.bs[n]){if(fm)CFG.bs[n].fo=fm;if(om)CFG.bs[n].o0=om;}}history[history.length-1]=snap;changed(true);showSel();return true;};
  // ドラッグで付け直しても、とげの有無・最初の形・元の場所などの覚え書きを残す
  {const _m=sgrabMove;sgrabMove=function(){const g=sgrab,K=g&&g.kind==='bs'?[g.q,g.mq].filter(q=>q!=null&&CFG.bs[q]).map(q=>[q,CFG.bs[q]]):[],r=_m.apply(this,arguments);let ch=false;
    for(const [q,s0] of K){const s=CFG.bs[q];if(!s||s===s0)continue;for(const k of Object.keys(s0))if(s[k]===undefined&&!ATPK.includes(k)&&k!=='rt'&&k!=='mx'){s[k]=s0[k];if(k==='nk')ch=true;}if(!s.o0)s.o0=atPos(s0);}if(ch)changed(true);return r;};}
  const home=()=>{const q=selQ(),s=CFG.bs[q];if(!s||!s.o0||!editable())return;const m=bsMate(q);pushHist();for(const n of[q,m]){const t=n!=null&&CFG.bs[n];if(!t||!t.o0)continue;for(const k of ATPK)delete t[k];Object.assign(t,JSON.parse(JSON.stringify(t.o0)));}changed(true);showSel();toast('元の場所へ戻しました');};
  {const _g=bsFineEdit;bsFineEdit=function(q){if(q!=null&&!(SELS&&SELS.wall))mark();return _g.apply(this,arguments);};}
  const again=()=>{const e=selwS()?EDGET[selwS().e].w:selsS()?selsS().e:SELS&&SELS.wall&&sgEdgeKey(SELS.wall.c);if(!e)return;rmClear();pickTool(e);tool=e;buildPalette();toast('付けたい所を押してください');};
  {const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments),on=(s,f)=>ab.querySelectorAll(s).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b);});
    on('[data-atm]',b=>{const [a,g]=b.dataset.atm.split(',').map(Number);atMove(a,g);});on('[data-atr]',b=>{ATROT=+b.dataset.atr;selWinRender();});on('[data-at0]',home);on('[data-atn]',again);
    on('[data-att]',b=>{const v=+b.dataset.att,q=selQ(),s=CFG.bs[q],T=s&&atTier(s.e);if(!T||T.t===v)return;const n=bsMate(q)!=null?2:1;if(v===2&&!TESTMODE){if(!cityAt(VEH.x,VEH.z)){toast('「上等」は都市の中でだけ選べます（1つ100Cr）');return;}if(CR<100*n){toast(`お金が足りません（${100*n}Cr）`);return;}CR-=100*n;saveCr();}
      bsFineEdit(q,s=>{s.e=T.b+(v===1?'':'_'+v);},'見た目を変えました');});
    atArrows();return r;};}
  // 矢印は、いまのカメラから見た向きに合わせる
  function atArrows(){for(const e of document.querySelectorAll('#adjSel .atar')){const D=e.dataset.ax.split(',').map(Number),q=selQ(),w=BSW.find(x=>x.q===q),P=w?w.P:SELS&&SELS.wall&&SELS.wall.cf?SELS.wall.cf.C:[0,FY+1,0],a=projPt(vtx(P)),b=projPt(vtx(v3.add(P,v3.mul(D,.3))));if(!a||!b)continue;const x=b[0]-a[0],y=b[1]-a[1];
    const t=Math.hypot(x,y)<1?'•':['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8];if(e.textContent!==t)e.textContent=t;}}
  setInterval(()=>{if(document.querySelector('#adjSel .atar'))atArrows();},300);
  // 部品の列・小窓を作るたびに、関係のない設定を外す
  {const _p=palPost;palPost=function(){const r=_p.apply(this,arguments);if(!atTab()){atHint();return r;}
    document.querySelectorAll('#items [data-tool] small').forEach(e=>{if(/^(外壁のパーツ|面に付ける|外壁|見た目だけ|区切りに3つまで|外壁・縁|外壁の.*|付属品|昇降部|ケースの棚)$/.test(e.textContent.trim()))e.remove();});
    const ab=document.getElementById('adjBody'),aw=document.getElementById('adjWin'),sl=document.getElementById('bSlopeA');if(sl&&!(sl.previousElementSibling||{}).matches?.('.ahd')){const d=document.createElement('div');d.className='ahd';d.textContent='傾斜の角度';sl.before(d);}atFilter();
    const armed=atSurf()||(atE()&&atE().whDoor);if(armed){const d=document.createElement('div');d.style.cssText='display:flex;gap:4px;flex-wrap:wrap;flex-basis:100%';d.innerHTML='<div class="ahd" style="border:0">付け方</div>'+atB('atc','0','','1つ付けて止まる','すぐ動かせる',!ATCONT)+atB('atc','1','','続けて付ける','押すたびに付く',ATCONT);ab.prepend(d);d.querySelectorAll('[data-atc]').forEach(b=>b.onclick=e=>{e.stopPropagation();ATCONT=b.dataset.atc==='1';buildPalette();});}
    const n=ab.querySelectorAll('button,label,input').length;if(!cenKind()){aw.style.display=n&&ADJ.open&&!document.getElementById('pal').classList.contains('hidden')?'flex':'none';const nm=atName();aw.querySelector('.at').textContent=armed||PAINT[tool]?'これから付ける：'+nm:'⚙ 調整：'+(TABL[palTab.ext]||palTab.ext);const qa=document.querySelector('#opts .qa');if(qa)qa.style.display=n?'':'none';}
    const hb=document.getElementById('palHelp');if(hb)hb.innerHTML=ATHELP+(ATHELPT[palTab.ext]||'');
    atHint();return r;};}
  // 選んだ部品が小窓の下に隠れるときは、小窓を部品の左へよける（自分で小窓を動かしてあるときは、その場所のまま）
  let dk='';function dodge(){const aw=document.getElementById('adjWin'),q=selQ();if(!aw)return;const sf=selwS()||selsOn();aw.classList.toggle('atw',!!sf||atTab());
    const k=sf?(q!=null?q+'|'+JSON.stringify(CFG.bs[q]&&CFG.bs[q].P):'w'):'';if(k===dk)return;const was=dk.split('|')[0]===k.split('|')[0];dk=k;if(was)return;aw.style.right='';if(!sf||ADJ.dx||ADJ.dy||UIL.on&&!aw.classList.contains('out'))return;
    const w=BSW.find(x=>x.q===q),P=w?w.P:SELS&&SELS.wall&&SELS.wall.h&&SELS.wall.h.P,c=P&&projPt(vtx(P));if(!c)return;const R=aw.getBoundingClientRect(),b=cv.getBoundingClientRect(),x=c[0]*b.width/cv.clientWidth+b.left,y=c[1]*b.height/cv.clientHeight+b.top;
    if(R.width&&x>R.left-50&&x<R.right+50&&y>R.top-40&&y<R.bottom+40&&x-80-R.width>6)aw.style.right=Math.round(parseFloat(getComputedStyle(aw).right)+(R.right-(x-80))/winK('pal'))+'px';}
  {const st=document.createElement('style');st.textContent='#adjWin.atw{width:min(452px,calc(100vw - 40px))}';document.head.append(st);}
  {const _s=showSel;showSel=function(){const r=_s.apply(this,arguments);try{atHint();dodge();}catch(e){console.warn(e);}return r;};}
  {const _u=updPal;updPal=function(){const r=_u.apply(this,arguments);try{atHint();}catch(e){}return r;};}
  // 道具を選び直したら、小窓の中身もその部品の物にする
  let pk=false;{const _p=pickTool;pickTool=function(){const r=_p.apply(this,arguments);if(atTab()&&!pk){pk=true;try{buildPalette();}finally{pk=false;}if(atSurf()&&!atE().retune&&!atE().recolor&&!/Erase/.test(tool))toast(`付けたい所を押してください：${atName()}`);}return r;};}
  // 付けたら「見る」に戻す（選んだ物はそのまま）
  const rest=()=>{if(ATCONT||tool==='select')return;const k=[SELS,SELW,SELD,SELE];pickTool('select');[SELS,SELW,SELD,SELE]=k;showSel();buildPalette();};
  const late=()=>{if(PLQ!=null&&CFG.bs[PLQ]&&mode==='out'&&editMode==='ext'&&!DRIVE.on){const p=PLQ;PLQ=null;rmClear();if(isWpnS(CFG.bs[p]))SELW={q:p};else SELS={q:p};showSel();rest();}};
  {const _t=tap;tap=function(){const k=tool,r=_t.apply(this,arguments);if(tool===k&&k!=='select'&&(selwS()||bsKind(EDGET[k])&&selsOn()))rest();return r;};}
  cv.addEventListener('pointerup',late);// 指が少しずれて「押した」にならなかったとき
  {const _e=edPlaced;edPlaced=function(){const r=_e.apply(this,arguments);if(atTab()&&SELD&&atE()&&atE().t==='door')setTimeout(rest,0);return r;};}
  {const _f=finishPaint;finishPaint=function(){const r=_f.apply(this,arguments);if((atTab()||palTab.ext==='装甲床')&&SELE&&/^h/.test(SELE.K))setTimeout(rest,0);return r;};}
  // 別の小分類へ移ったら、前の小分類の部品を持ったままにしない
  {const _s=switchTab;switchTab=function(n){if(atTab()&&n!==palTab.ext&&tool!=='select')pickTool('select');return _s.apply(this,arguments);};}
  // 車体の小物：付けるとすぐ選ばれる。付いている物は、ボタンを押すと選ぶ（外すのは小窓の「外す」）
  {const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);document.querySelectorAll('#pal [data-acc]').forEach(b=>{const f=b.onclick,k=b.dataset.acc,K={lights:'L+',ant:'A+',boxes:'X+',pipes:'P+',marker:'M+',grille:'R',glacis:'G'}[k];
    const isOn=()=>k==='glacis'?CFG.glacis===true:k==='marker'?CFG.marker!==false:accOn(k),seen=()=>k==='pipes'?maskFull():!!(cenBox(K)||cenBox(K[0]+'-')),sel=()=>{if(k==='pipes'&&!seen())return false;let q=K;if(k==='pipes'){if((fpT(q)||{}).off)q='P-';rmClear();SELD=null;SELE={K:q};showSel();return true;}if(!cenBox(q)&&q[1]==='+')q=K[0]+'-';if(!cenBox(q))return false;rmClear();SELD=null;SELE={K:q};showSel();return true;};
    if(isOn()&&!seen()){b.style.opacity='.45';const s=b.querySelector('small');if(s)s.textContent=k==='lights'?'今のバンパーにはない':'今の車体にはない';b.onclick=()=>toast(k==='lights'?'今のバンパーには、別に付く前照灯がありません。前の灯りは「装甲」の「丸い前照灯」などで付けられます':'今の車体の形には、この部品が付く所がありません');return;}
    b.onclick=e=>{if(isOn()&&sel())return;f.call(b,e);if(isOn()&&!sel())toast('今の車体やバンパーの形では、「'+(ACCS.find(x=>x[0]===k)||[])[1]+'」は見えません');};});return r;};}
  {const _v=vehUiReset;vehUiReset=function(){ATCONT=false;return _v.apply(this,arguments);};}
  buildPalette();
});
/* ==== 付いている物は、どの道具を持っていても押せば選べる（作者の指示 2026-12-19「絶対にこういうことを起こすな」） ====
   部品のボタンを押して「これから付ける」状態のまま、車両に付いている物を押すと、前は何も起きなかった。
   1) 押した所の一番手前が、この分類の面の部品なら、すぐ「見る」に替える（そのまま引いて動かすこともできる）
   2) ほかの物は、押しても何も付かなかったときに「見る」に替えて、そこにある物を選ぶ。何もなければ道具は持ったまま */
afterLoad(()=>{
  const placing=()=>{if(DRIVE.on||gearView()||!catMode()||['select','erase','boxsel','template'].includes(tool)||!editable())return false;const E=EDGET[tool]||{};
    if(E.recolor||E.retune||E.waErase||/Erase|Del|Fit|Flip|Reset|Retune|Color|Paint|Size|Shape|none$/.test(tool))return false;return !!(EDGET[tool]||PAINT[tool]||ITEMS[tool]);};
  // 窓・扉・ハッチは、壁から張り出した所やふちを押して外れたときも、近く（18ドットまで）の物を選ぶ
  {const _t=tap;tap=function(x,y,type){const r=_t.apply(this,arguments);if(tool!=='select'||mode!=='out'||editMode!=='ext'||DRIVE.on||gearView()||SELD||cenKind()||selSet.size)return r;
    const pick=(a,b)=>{CATG.on++;try{return seldPick(a,b);}finally{CATG.on--;}};for(const d of[6,12,18])for(let n=0;n<8;n++){const a=x+Math.cos(n*.785)*d,b=y+Math.sin(n*.785)*d;if(pick(a,b)){_t.call(this,a,b,type);if(SELD)return r;}}return r;};}
  let W=null;
  cv.addEventListener('pointerdown',e=>{W=null;if(e.button||!e.isPrimary||ptrs.size||!placing())return;const x=e.clientX,y=e.clientY;
    if(mode==='out'&&editMode==='ext'&&Array.isArray(CFG.bs)&&CFG.bs.length){let s=null;CATG.on++;try{s=sgRay(x,y);}finally{CATG.on--;}if(s){const b=bodyHit(x,y);if(!b||b.t>s.t-0.03){pickTool('select');return;}}}
    const q=document.getElementById('toast');W={k:tool,x,y,s:snapshot(),m:q?q.innerText:''};},true);
  cv.addEventListener('pointerup',e=>{const w=W;W=null;if(!w||tool!==w.k||pending||Math.hypot(e.clientX-w.x,e.clientY-w.y)>6||snapshot()!==w.s)return;
    const q=document.getElementById('toast'),m=q&&q.innerText!==w.m?q.innerText:'';   // 付けられなかった訳は残して知らせる
    pickTool('select');tap(w.x,w.y,e.pointerType);if(selActive()||selSet.size||cenKind()){buildPalette();showSel();toast((m?m+'。':'')+'付いている物を選びました');}else pickTool(w.k);});
});

/* ==== マスぴったりか、マスをまたいだ中間に置く（作者の指示 2026-12-19「ボタンじゃなく、設置するときからマス目ぴったりとちょうどマス目にまたいで中間に置けるようにしろ」） ====
   置くときもつかんで動かすときも、物はマスぴったりか、2つのマスのちょうど中間（半マス）の、近い方に止まる。専用のボタンはない。
     面に付ける物・ブロック：前後・左右は0.5mごと（マスの真ん中かマスの線の上）、高さは各階の段（下・中・上）の真ん中か段の境。
     マスに置く物：ふつうは押した所に近いマスぴったり。マスの境の近くを押すと中間（見た目のずれ ox・oz。中間のときは、かかるマス全部が空いていることを確かめる）。
   外観で「基準点」か「面・辺にそろえる」をオフにしている間は効かない（5cmごと・押した所へ直接）。小窓の矢印では5cm・25cm・1mずつ動かせる ==== */
afterLoad(()=>{
  let NOC=0;const cellOn=()=>!NOC&&(editMode!=='ext'||SNP.grid&&SNP.edge);delete SNP.cell;
  // 前にオフにしたままでも、置くときから効くように、一度だけオンに戻す
  if(!SNP.half){SNP.half=1;SNP.grid=SNP.edge=true;snpSave();}
  const near=v=>Math.round(v*2)/2;
  // 高さ（床の下からの m）→ その階の段の真ん中か段の境。床より下（車台の横）は null
  const cellY=y=>{if(y<0)return null;const k=clamp(Math.floor((y+.05)/LH),0,NLV-1),h=CABH/6;return k*LH+clamp(Math.round((y-k*LH)/h),1,5)*h;};
  // 面の点を寄せて、面に当て直す。そこに面がなければ null
  function cellHit(h,parts){if(!h||!h.n)return null;const N=norm(h.n),H=[h.P[0]+L/2,h.P[1]-FY,h.P[2]+W/2];let dir;
    if(Math.abs(N[1])<.7){const l=Math.hypot(N[0],N[2]),Nh=[N[0]/l,0,N[2]/l],a=Math.abs(Nh[0])<Math.abs(Nh[2])?0:2,y=cellY(H[1]);H[a]=near(H[a]);H[1]=y==null?Math.round(H[1]*4)/4:y;dir=Nh;}
    else{H[0]=near(H[0]);H[2]=near(H[2]);dir=[0,Math.sign(N[1]),0];}
    const r=rayHit(parts,v3.add([H[0]-L/2,H[1]+FY,H[2]-W/2],v3.mul(dir,.5)),dir.map(x=>-x));return r&&r.t<1&&v3.dot(norm(r.n),N)>.5?Object.assign({},h,{P:r.P,n:r.n}):null;}
  {const _s=snapHit;snapHit=function(h,parts){return cellOn()&&parts&&parts.length&&cellHit(h,parts)||_s.apply(this,arguments);};}
  // ボタンで動かす間・区切りの物を表面の部品に変える間は寄せない
  const noCell=f=>function(){NOC++;try{return f.apply(this,arguments);}finally{NOC--;}};
  bsWalk=noCell(bsWalk);sgConv=noCell(sgConv);
  // 大型ブロック
  {const _m=bkMake;bkMake=function(P,n){const B=_m.apply(this,arguments);if(!cellOn())return B;const N=norm(B.n),h=cellHit({P:[P[0],P[1],P[2]],n:N},bodyParts().concat(VS_BK.filter(p=>p.bk!=null)));if(!h)return B;
    B.o=[h.P[0]+L/2,h.P[1]-FY,h.P[2]+W/2].map(r3);if(B._0){delete B._0;bk0(B);}return B;};}

  /* ---- マスに置く物 ---- */
  const free=o=>{const d=ITEMS[o];return !!d&&!d.cockpit&&!d.place&&d.mount!=='wall'&&d.cat!=='支え';};
  // 真ん中を (cx,cz) にしたとき、かかるマス全部に置けるか。置けるときは {i,j,ox,oz}
  function cellFit(o,cx,cz,ign){const [fw,fd]=fp(o),x=cx-fw/2,z=cz-fd/2,e=1e-4,lv=o.lv!=null?o.lv:curLv,I=[...new Set([Math.floor(x+e),Math.ceil(x-e)])],J=[...new Set([Math.floor(z+e),Math.ceil(z-e)])];
    for(const i of I)for(const j of J){const w=fitsWhy(o,i,j,o.r||0,ign,lv);if(!w.ok)return{why:w.why};}
    // 中間に置いてある物の、はみ出した半マスにも重ねない
    for(const q of items){if(q.id===o.id||ign&&ign.has(q.id)||(q.lv||0)!==lv||!(Math.abs(q.ox||0)>.24||Math.abs(q.oz||0)>.24)||!free(q.t))continue;const [a,b]=fp(q),X=q.i+(q.ox||0),Z=q.j+(q.oz||0);
      if(Math.min(x+fw,X+a)-Math.max(x,X)>.06&&Math.min(z+fd,Z+b)-Math.max(z,Z)>.06&&!fitsWhy(o,q.i,q.j,o.r||0,ign,lv).ok)return{why:`「${ITEMS[q.t].name}」があります`};}
    const pk=(A,v)=>A.includes(v)?v:A[0],i=pk(I,o.i),j=pk(J,o.j);return{i,j,ox:r3(x-i),oz:r3(z-j)};}
  // 真ん中の候補：マスぴったりを少し広めに取り、その間が中間。近い順
  const stops=(v,w)=>{const q=v-w/2,a=Math.round(q),f=q-a,h=a+(f<0?-.5:.5);return(Math.abs(f)<.3?[a,h,f<0?a-1:a+1]:[h,a,f<0?a-1:a+1]).map(x=>x+w/2);};
  const cands=(gx,gz,fw,fd)=>{const C=[];stops(gx,fw).forEach((x,a)=>stops(gz,fd).forEach((z,b)=>C.push([x,z,a+b+Math.max(a,b)*.1])));return C.sort((p,q)=>p[2]-q[2]);};
  {const _p=pickTile;pickTile=function(x,y){if(!cellOn()||!ITEMS[tool]||!free(tool))return _p.apply(this,arguments);const e=SNP.edge;SNP.edge=true;let t;try{t=_p.apply(this,arguments);}finally{SNP.edge=e;}
    if(!t||itemAt(t[0],t[1]))return t;const g=pickFloor(x,y);if(!g)return t;const o={id:-1,t:tool,r:rotNext,lv:curLv};if(WEAPSZ>1&&ITEMS[tool].wsz)o.sz=WEAPSZ;const [fw,fd]=fp(o);
    for(const [cx,cz] of cands(g[0],g[1],fw,fd)){const c=cellFit(o,cx,cz);if(c.why!=null)continue;AIM={t:tool,i:c.i,j:c.j,ox:c.ox,oz:c.oz,c:[cx,cz]};return[c.i,c.j];}return t;};}
  {const _a=preApply;preApply=function(it){const r=_a.apply(this,arguments);if(!it||!cellOn()||!free(it.t))return r;const A=pending&&pending.kind==='item'?pending.aim:AIM;if(!A||!A.c||A.t!==it.t)return r;
    const [fw,fd]=fp(it),x=A.c[0]-fw/2-it.i,z=A.c[1]-fd/2-it.j;if(Math.abs(x)>1||Math.abs(z)>1)return r;
    const s0=!SNP.edge&&A.i===it.i&&A.j===it.j?[A.ox,A.oz]:[0,0];for(const [k,v] of[['ox',(it.ox||0)-s0[0]+x],['oz',(it.oz||0)-s0[1]+z]])if(Math.abs(v)>.0005)it[k]=r3(v);else delete it[k];return r;};}
  // つかんで動かす：半マスずつ。扉や操縦室・壁掛け・荷を載せたコンテナは、今までどおりマスずつ（false を返す）
  window.grabHalf=function(x,y){const G=grab,FR=SNP.free&&editMode==='ext';if(!cellOn()&&!FR||G.group.some(o=>!free(o.t)||o.on!=null||items.some(q=>q.on===o.id)))return false;
    if(!G.g0){G.g0=pickFloor(drag.sx,drag.sy);G.oo=G.group.map(o=>[o.i,o.j,o.ox||0,o.oz||0]);if(!G.g0)return false;}
    const g=pickFloor(x,y);if(!g)return true;const ids=new Set(G.group.map(o=>o.id)),ctr=k=>{const [fw,fd]=fp(G.group[k]),a=G.oo[k];return[a[0]+fw/2+a[2],a[1]+fd/2+a[3]];},[fw,fd]=fp(G.group[0]),c0=ctr(0);
    const st=(v,w)=>FR?Math.round(v*20)/20:stops(v,w)[0],dx=st(c0[0]+g[0]-G.g0[0],fw)-c0[0],dz=st(c0[1]+g[1]-G.g0[1],fd)-c0[1];if(G.ld&&G.ld[0]===dx&&G.ld[1]===dz)return true;G.ld=[dx,dz];
    const R=G.group.map((o,k)=>{const c=ctr(k);return cellFit(o,c[0]+dx,c[1]+(k<G.n0?dz:-dz),ids);}),badK=R.map((r,k)=>r.why!=null?k:-1).filter(k=>k>=0);
    if(badK.length){G.bad=badK.map(k=>{const [a,b]=fp(G.group[k]),c=ctr(k);return[Math.round(c[0]+dx-a/2),Math.round(c[1]+(k<G.n0?dz:-dz)-b/2),a,b];});return true;}
    // 左右の相手と重ならないか
    for(let a=0;a<G.n0;a++)for(let b=G.n0;b<G.group.length;b++){if((G.group[a].lv||0)!==(G.group[b].lv||0))continue;const A=fp(G.group[a]),B=fp(G.group[b]),p=ctr(a),q=ctr(b);if(Math.abs(p[0]-q[0])<(A[0]+B[0])/2-.01&&Math.abs(p[1]+dz-q[1]+dz)<(A[1]+B[1])/2-.01)return true;}
    G.group.forEach((o,k)=>{const r=R[k];o.i=r.i;o.j=r.j;if(r.ox)o.ox=r.ox;else delete o.ox;if(r.oz)o.oz=r.oz;else delete o.oz;});G.moved=true;G.bad=null;rebuildOcc();buildVehicle();rebuildOcc();return true;};
  function cellBlk(){const B=selbB(),b=fpBox([partOf(bkFaces(B,'#ffffff'))]);if(!b)return false;const n=norm(B.n),d=[0,0,0];for(const a of[0,1,2]){if(Math.abs(n[a])>.3)continue;const c=(b[a]+b[a+3])/2,v=a===0?c+L/2:a===1?c-FY:c+W/2,g=a===1?cellY(v):near(v);if(g!=null)d[a]=g-v;}
    if(Math.hypot(...d)<.001)return false;bk0(B);B.o=B.o.map((v,a)=>r3(v+d[a]));if(SELB.m!=null&&CFG.bk[SELB.m]){const id=CFG.bk[SELB.m].id;CFG.bk[SELB.m]=bkMirror(B);CFG.bk[SELB.m].id=id;}return true;}
  // 自由に動かす物（バンパー・荷台・柵・幌・エンジンなど）と足回り
  function cellFx(){const K=SELE.K,S=runOn(K)?fenceRun(K):[K],B=S.map(cenBox).filter(Boolean);if(!B.length)return false;const c=[0,2].map(a=>(Math.min(...B.map(b=>b[a]))+Math.max(...B.map(b=>b[a+3])))/2),d=[near(c[0]+L/2)-c[0]-L/2,near(c[1]+W/2)-c[1]-W/2];
    if(Math.hypot(...d)<.001)return false;const did=new Set(S);const mv=(k,sg)=>{const T=Object.assign({},fpT(k)||{}),o=(T.o||[0,0,0]).slice();o[0]=r3(clamp(o[0]+d[0],-24,24));o[2]=r3(clamp(o[2]+d[1]*sg,-24,24));T.o=o;fpSet(k,T);};
    const M=S.map(fpMate).filter(m=>m&&!did.has(m));for(const k of S)mv(k,1);for(const k of new Set(M))mv(k,-1);return true;}
  // つかんで動かし終えたとき
  {const _e=sgrabEnd;sgrabEnd=function(){const g=sgrab,r=_e.apply(this,arguments);if(r&&g&&g.moved&&cellOn()&&!SNP.free&&editable()){const f=g.kind==='end'&&SELE?cellFx:g.kind==='bk'&&selbB()?cellBlk:null;if(f&&f()===true){changed(true);showSel();}}return r;};}
  // 「基準点」のボタンの言葉を、今の止まり方に合わせる
  {const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments),q=document.querySelector('#opts [data-snp="grid"]');if(q)q.innerHTML=SNP.edge?SNP.grid?'マスぴったりか中間<small>オン</small>':'マスぴったりか中間<small>オフ（5cmごと）</small>':'マスぴったりか中間<small>使わない</small>';
    if(q)q.onclick=e=>{e.stopPropagation();SNP.grid=!SNP.grid;snpSave();toast(SNP.grid?'オン：マスぴったりか、2つのマスの中間に止まります':'オフ：5cmごとの細かい所に止まります');buildPalette();};return r;};}
  buildPalette();
});

/* ==== 細い部品・小さい部品も、近くを押せばつかめる（作者の指摘 2026-12-19「取付の付属品のパーツが動かせない」） ====
   原因：付属品は細い物や穴の多い物が多く、部品の形をぴったり押さないと、部品ではなくカメラが動いていた。5cm ずつのボタンは、動いたことがほとんど見えなかった。
   ・選んでいる物は、画面の上で物のまわり（ふちから26ドット）を押して引けば動く。選んでいない物も、18ドットまでなら近い物をつかむ。
   ・つかんだ所を覚えて、物が指の下へ飛ばず、引いた分だけ動く（off）。
   ・小窓の矢印は最初は25cm。面の端で先に面がないときも、断らずにその分だけ動かす ==== */
afterLoad(()=>{
  const inView=()=>mode==='out'&&editMode==='ext'&&!DRIVE.on&&!gearView()&&tool==='select';
  // 選んでいる物の、描いている形
  const ownParts=()=>{if(selwS()||selsS()){const q=selwS()?SELW.q:SELS.q;return VS_BK.filter(p=>p.bsq===q);}if(SELE&&fpAlive(SELE.K)){const b=cenBox(SELE.K),P=bodyParts().filter(p=>p.endK===SELE.K);return P.length?P:b?[boxPart(...b,'#888888')]:[];}return[];};
  const isSel=g=>!!g&&(g.kind==='bs'?selwS()?g.q===SELW.q:!!selsS()&&g.q===SELS.q:g.kind==='end'&&!!SELE&&g.K===SELE.K);
  const RING=[];for(const d of[8,17])for(let n=0;n<6;n++)RING.push([Math.cos(n*1.047+d)*d,Math.sin(n*1.047+d)*d]);
  // そこに選べる物があるか（近くを順に調べるとき、ある所だけ押したことにする。毎回押し直すと遅い）
  const any=(u,v)=>{if(sgRay(u,v)||endHit(u,v)||sgWallItem(u,v)||catBlk()&&bkPick(u,v))return true;const o=pickItemRay(u,v);return !!(o&&ftItem(o));};
  {const _s=sgrabStart;sgrabStart=function(x,y){const el0=SELE&&SELE.K;if(_s.apply(this,arguments)){const g=sgrab;if(g&&g.kind==='bs'){const w=BSW.find(b=>b.q===g.q),c=w&&projPt(vtx(w.P));if(c&&Math.hypot(c[0]-x,c[1]-y)<160)g.off=[c[0]-x,c[1]-y];}return true;}
    if(!inView()||!editable())return false;
    // 1 選んでいる物のまわり
    const C=[];let b=[1e9,1e9,-1e9,-1e9];for(const p of ownParts())for(const f of p.faces||[]){let X=0,Y=0,n=0;for(const v of f.v){const c=projPt(vtx(v));if(!c)continue;X+=c[0];Y+=c[1];n++;b=[Math.min(b[0],c[0]),Math.min(b[1],c[1]),Math.max(b[2],c[0]),Math.max(b[3],c[1])];}if(n)C.push([X/n,Y/n]);}
    const big=(b[2]-b[0])*(b[3]-b[1])>CW*CH*.3;
    if(C.length&&!big&&x>b[0]-26&&x<b[2]+26&&y>b[1]-26&&y<b[3]+26){C.sort((p,q)=>Math.hypot(p[0]-x,p[1]-y)-Math.hypot(q[0]-x,q[1]-y));const K=SELE&&SELE.K;
      if(selwS()||selsS()){const q=selwS()?SELW.q:SELS.q,w=BSW.find(a=>a.q===q),c=w&&projPt(vtx(w.P));if(c){sgrab={kind:'bs',q,mq:bsMate(q),snap:snapshot(),moved:false,off:[c[0]-x,c[1]-y]};return true;}}
      else{const B=cenBox(K),P=B&&[0,1,2].map(c=>(B[c]+B[c+3])/2),c=P&&projPt(vtx(P));if(c){sgrab={kind:'end',K,m:fpMate(K),y:P[1],P0:P,o0:((fpT(K)||{}).o||[0,0,0]).slice(),snap:snapshot(),moved:false,off:[c[0]-x,c[1]-y]};return true;}}}
    // 2 近くの物
    for(const [a,d] of RING)if(any(x+a,y+d)&&_s.call(this,x+a,y+d)){if(sgrab)sgrab.off=[a,d];return true;}
    return false;};}
  {const _m=sgrabMove;sgrabMove=function(x,y){const o=sgrab&&!RAYX&&sgrab.off;return o?_m.call(this,x+o[0],y+o[1]):_m.apply(this,arguments);};}
  // 押しただけのときも、近くの物を選ぶ
  {const _t=tap;tap=function(x,y,type){const r=_t.apply(this,arguments);if(!inView()||cenKind()||selSet.size||SELD)return r;    for(const [a,d] of RING)if(any(x+a,y+d)){_t.call(this,x+a,y+d,type);if(cenKind())break;}return r;};}
  // 面の端で、先に面がないとき：その分だけ動かす
  {const _a=atMove;atMove=function(a,g){if(SELSTEP<.2)return _a.apply(this,arguments);const T=toast;let m='';toast=s=>{m=s;};let r;try{r=_a.apply(this,arguments);}finally{toast=T;}
    if(r===false&&/付けられる面がありません/.test(m)&&(selsOn()||selwS())){bsFineEdit(selwS()?SELW.q:SELS.q!=null?SELS.q:null,(s,sg)=>bsFineSet(s,sg,'fo',a,g*SELSTEP));showSel();return true;}
    if(m)toast(m);return r;};}
});

/* ==== 「撤去」は、見えている物を押せば消える（作者の指摘 2026-12-19「ひさしパーツが動かせないし消せない」） ====
   前は、面の部品は付け根の近く（0.75m）を押したときだけ消え、張り出した所を押しても消えなかった。
   「見る」で選べる物は、同じ所を「撤去」で押せば必ず消える。左右対称がオンなら反対側も。1つも消えなかったときだけ、今までの知らせが出る ==== */
afterLoad(()=>{
  const on=()=>mode==='out'&&editMode==='ext'&&!DRIVE.on&&!gearView()&&editable()&&(tool==='erase'||ERASERS.includes(tool))&&tool!=='paintErase';let E=null;
  cv.addEventListener('pointerdown',e=>{E=null;if(e.button||!e.isPrimary||ptrs.size||!on())return;const x=e.clientX,y=e.clientY;E={tool,x,y,s:snapshot(),hit:false};
    // 面の部品を押したときは、その奥の壁の物を先に消さない
    const s=sgRay(x,y);if(s){const b=bodyHit(x,y);if(!b||b.t>s.t-.03)E.hit=true;}
    if(!E.hit&&tool!=='erase'&&/^w/.test((endHit(x,y)||{}).K||''))E.hit=true;if(E.hit)e.stopImmediatePropagation();},true);
  // 押した所を調べるのを速くする：線が箱をかすめない部品は、面を1つずつ調べない（箱は、組み立て直すまで覚える）
  let FAST=false,VB=null,BB=null;const box=p=>{let b=BB.get(p);if(!b){b=fpBox([p])||0;BB.set(p,b);}return b;};
  const cross=(b,O,D)=>{let t0=0,t1=1e9;for(let a=0;a<3;a++){const lo=b[a]-.002,hi=b[a+3]+.002;if(Math.abs(D[a])<1e-9){if(O[a]<lo||O[a]>hi)return false;continue;}let u=(lo-O[a])/D[a],v=(hi-O[a])/D[a];if(u>v)[u,v]=[v,u];if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return false;}return true;};
  {const _r=rayHit;rayHit=function(P,O,D){return _r(FAST?P.filter(p=>{const b=box(p);return b&&cross(b,O,D);}):P,O,D);};}
  const fast=f=>function(){if(FAST)return f.apply(this,arguments);if(VB!==VS){VB=VS;BB=new WeakMap();}FAST=true;try{return f.apply(this,arguments);}finally{FAST=false;}};
  {const _b=buildVehicle;buildVehicle=function(){const r=_b.apply(this,arguments);VB=null;return r;};}
  endHit=fast(endHit);sgRay=fast(sgRay);bodyHit=fast(bodyHit);bkPick=fast(bkPick);
  cv.addEventListener('pointerup',e=>{const q=E;E=null;if(!q||tool!==q.tool||Math.hypot(e.clientX-q.x,e.clientY-q.y)>8||snapshot()!==q.s)return;
    const T=toast;let m='';toast=s=>{m=s;};let ok=false;try{pickTool('select');tap(q.x,q.y,e.pointerType);if(cenKind()&&rmInfo()){m='';ok=rmDo(BKS.mir);}const keep=m;pickTool(q.tool);m=keep;}finally{toast=T;}if(ok&&m)toast(m);});
});

/* ==== すべての部品・ブロック・装甲を、面に沿わず自由に動かす・回す・倍率で大きさを変える（作者の指示 2026-12-20） ====
   右の細い帯の「自由に動かす」（SNP.free。端末に覚える。最初はオン）。
     オン：つかんでも小窓のボタンでも、ほかの面やブロックに沿わず、車両の前後・左右・上下へそのまま動く。面の部品は、動かしたときに付いていた面から離れて車両に固定になる（wl。向きは ut で保つ）。
           つかんで動かす向き：壁の部品はその壁と平行な面、屋根の部品は水平な面（真横から見えないときは、いまのカメラから見やすい面）。5cmごと。
     オフ：今までどおり、つかむと面に沿って動き、角では隣の面へ回る。
     置くとき（付けるとき）は、どちらでも今までどおり押した面に付く。
   倍率：家具・設備は sc、面の部品は CFG.bs の sc、ブロックは横・縦・厚みをまとめて（zr＝いまの倍率）、それ以外は fx の s。0.1〜5倍を1%・5%・25%ずつ。
   車高：面の部品の場所 P は床の高さ込みなので、付けたときの床の高さ fy を覚え、車高が変わった分だけ一緒に上下させる（傾き・揺れは車両と同じ行列で描くので、もともと付いていく）。
   これから足す部品も、家具・面の部品（CFG.bs）・大型ブロック・fpK のどれかの仕組みに入れれば、全部そのまま効く ==== */
afterLoad(()=>{
  if(SNP.free==null){SNP.free=true;snpSave();}
  const isFree=()=>!!SNP.free,STEP=.05,rnd=v=>r3(Math.round(v/STEP)*STEP);ATPK.push('ut');
  /* ---- 車高に付いていく ---- */
  {const _b=blocksAll;blocksAll=function(){if(Array.isArray(CFG.bs))for(const s of CFG.bs){if(!s||!s.P)continue;if(s.fy==null){s.fy=r3(FY);continue;}const d=r3(FY-s.fy);if(Math.abs(d)<.0015)continue;s.P=[s.P[0],r3(s.P[1]+d),s.P[2]];if(s.o0&&s.o0.P)s.o0.P=[s.o0.P[0],r3(s.o0.P[1]+d),s.o0.P[2]];s.fy=r3(s.fy+d);}return _b.apply(this,arguments);};}
  /* ---- 面から離しても、部品の向きを保つ ---- */
  let UT=null,LAST=null;const UTS=new Map();
  {const _f=bsFrame;bsFrame=function(N,B){if(UT){const n=norm(N);let U=v3.sub(UT,v3.mul(n,v3.dot(UT,n)));if(Math.hypot(...U)>.2){U=norm(U);LAST=U;return{U,V:norm(v3.cross(n,U))};}}const r=_f.apply(this,arguments);LAST=r.U;return r;};}
  {const _b=bsBuild;bsBuild=function(s){const u0=UT;UT=s&&s.ut||null;LAST=null;try{const r=_b.apply(this,arguments);if(s&&LAST)UTS.set(s,LAST.map(r3));return r;}finally{UT=u0;}};}
  const q0=()=>selwS()?SELW.q:selsS()?SELS.q:null;
  // 付いている面・ブロックから離して、車両に固定する
  function loose(q){const s=CFG.bs[q];if(!s)return null;if(s.wl)return s;const w=BSW.find(x=>x.q===q);if(!w)return null;const u=UTS.get(s),o0=s.o0||atPos(s);for(const k of['id','u','v','w','nl','af','k'])delete s[k];
    s.wl=1;s.P=w.P.map(r3);s.N=norm(w.N).map(r3);s.fy=r3(FY);if(u&&Math.abs(s.N[1])>.9)s.ut=u;s.o0=o0;return s;}
  const put=(q,m,P)=>{const s=CFG.bs[q];s.P=P.map(r3);if(m!=null&&CFG.bs[m])CFG.bs[m].P=[s.P[0],s.P[1],r3(-s.P[2])];};
  const mateOf=q=>{let m=bsMate(q);if(m==null&&SELS&&SELS.mq0!=null)m=SELS.mq0;return m;};
  // 選んだ面の部品を、車両の向き（ax 0＝前後x・1＝高さ・2＝左右z）へ d 動かす
  window.freeMove=function(ax,d,solo){if(!editable()){toast('改造は都市の中でだけできます');return false;}let conv=false;if(SELS&&SELS.wall){if(!selsConvert())return false;conv=true;changed(true);}
    const q=q0();if(q==null)return false;const m=solo?null:mateOf(q);if(!conv)pushHist();if(SELS)delete SELS.mq0;if(!loose(q))return false;if(m!=null)loose(m);const P=CFG.bs[q].P.slice();P[ax]=clamp(P[ax]+d,-60,60);put(q,m,P);changed(true);showSel();return true;};
  /* ---- つかんで動かす ---- */
  const AX=[[1,0,0],[0,1,0],[0,0,1]];
  function plane(g,x,y,C,N){const [,D0]=bkRay(x,y),D=norm(D0);let a=[0,1,2].sort((p,q)=>Math.abs(N[q])-Math.abs(N[p]))[0];if(Math.abs(D[a])<.45)a=[0,1,2].sort((p,q)=>Math.abs(D[q])-Math.abs(D[p]))[0];g.fa=a;g.fc=C[a];g.fh=hitP(g,x,y);}
  function hitP(g,x,y){const [O,D]=bkRay(x,y),a=g.fa;if(Math.abs(D[a])<1e-4)return null;const t=(g.fc-O[a])/D[a];return t>0&&t<400?v3.add(O,v3.mul(D,t)):null;}
  const delta=(g,x,y)=>{const H=g.fh&&hitP(g,x,y);if(!H)return null;return[0,1,2].map(a=>a===g.fa?0:rnd(clamp(H[a]-g.fh[a],-40,40)));};
  {const _s=sgrabStart;sgrabStart=function(x,y){const r=_s.apply(this,arguments);if(r&&sgrab){sgrab.fx0=x;sgrab.fy0=y;}return r;};}
  {const _m=sgrabMove;sgrabMove=function(x,y){const g=sgrab;if(!g||RAYX||!isFree()||!editable()||!['bs','bk','end'].includes(g.kind)||g.fx0==null)return _m.apply(this,arguments);
    if(!g.fgo){if(Math.hypot(x-g.fx0,y-g.fy0)<6)return;g.fgo=true;
      if(g.kind==='bs'){const w=BSW.find(b=>b.q===g.q);if(!w||!loose(g.q)){g.fgo=false;return;}if(g.mq!=null)loose(g.mq);g.p0=CFG.bs[g.q].P.slice();const M=bsFineM(CFG.bs[g.q],g.p0,CFG.bs[g.q].N);plane(g,g.fx0,g.fy0,M?m4pt(M,g.p0):g.p0,w.N);}
      else if(g.kind==='bk'){const B=CFG.bk[g.k];g.p0=B.o.slice();plane(g,g.fx0,g.fy0,g.H0||bkW(B.o),norm(B.n));}
      else{const S=runOn(g.K)?fenceRun(g.K):[g.K],I=new Set(S),b=cenBox(g.K);g.S=S.map(k=>[k,((fpT(k)||{}).o||[0,0,0]).slice(),1]);for(const k of S){const m=fpMate(k);if(m&&!I.has(m)){I.add(m);g.S.push([m,((fpT(m)||{}).o||[0,0,0]).slice(),-1]);}}plane(g,g.fx0,g.fy0,g.P0||(b?fpMid(b):[0,FY,0]),[0,1,0]);}}
    const d=delta(g,x,y);if(!d)return;const key=d.join();if(key===(g.fl||'0,0,0'))return;g.fl=key;
    if(g.kind==='bs')put(g.q,g.mq,v3.add(g.p0,d));
    else if(g.kind==='bk'){const B=CFG.bk[g.k];B.o=v3.add(g.p0,d).map(r3);if(g.m!=null&&CFG.bk[g.m]){const id=CFG.bk[g.m].id;CFG.bk[g.m]=bkMirror(B);CFG.bk[g.m].id=id;}}
    else for(const [k,o,sg] of g.S){const T=Object.assign({},fpT(k)||{});T.o=[o[0]+d[0],o[1]+d[1],o[2]+d[2]*sg].map(v=>r3(clamp(v,-24,24)));fpSet(k,T);}
    g.moved=true;changed(true);};}
  /* ---- 倍率 ---- */
  const scNew=(s,d)=>d==null?1:r3(clamp((s||1)+d,.1,5));
  window.freeScale=function(d){const k=cenKind();if(k==='bs'){bsFineEdit(q0(),s=>{const v=scNew(s.sc,d);if(v===1)delete s.sc;else s.sc=v;});showSel();}
    else if(k==='bk')selbEdit(B=>{const a=B.zr||1,v=scNew(a,d),f=v/a,c=v3.add(B.o,v3.mul(norm(B.n),B.h/2));for(const n of['a','b','h','su','sv','rr'])if(B[n])B[n]=Math.round(B[n]*f*1e4)/1e4;if(B.pc)B.pc=B.pc.map(x=>Math.round(x*f*1e4)/1e4);if(B.re)B.re=B.re.map(x=>Math.round(x*f*1e4)/1e4);B.o=v3.sub(c,v3.mul(norm(B.n),B.h/2)).map(r3);if(v===1)delete B.zr;else B.zr=v;});};
  const cut=(h,t,add)=>{const i=h.indexOf('<div class="ahd">'+t);if(i<0)return h;const j=h.indexOf('<div class="ahd"',i+5);return h.slice(0,i)+(add||'')+(j<0?'':h.slice(j));};
  const ar=(ax,g,ic,n)=>SB('fv:'+ax+','+g,ic,n,SELSTEP+'m');
  const six=()=>'<div class="ahd">動かす（車両の向き。面には沿いません）</div>'+ar(0,FRONT,'⬆','前へ')+ar(0,-FRONT,'⬇','後ろへ')+ar(2,-FRONT,'⬅','左へ')+ar(2,FRONT,'➡','右へ')+ar(1,1,'⤒','上へ')+ar(1,-1,'⤓','下へ');
  // 面の部品（武装も）
  {const _h=bsFineHtml;bsFineHtml=function(s,isW){let h=_h.apply(this,arguments);if(isFree()){const a=h.indexOf('<button class="it atmv"'),e=h.indexOf('data-fx="fo2:-"'),z=e<0?-1:h.indexOf('</button>',e);
      if(a>=0&&z>0){const mv=(ax,g,n)=>`<button class="it atmv" data-fmv="${ax},${g}" style="min-width:60px"><div class="atar" data-ax="${[0,1,2].map(i=>i===ax?g:0).join()}" style="font-size:17px;line-height:19px">•</div>${n}</button>`;h=h.slice(0,a)+mv(0,FRONT,'前へ')+mv(0,-FRONT,'後ろへ')+mv(2,-FRONT,'左へ')+mv(2,FRONT,'右へ')+mv(1,1,'上へ')+mv(1,-1,'下へ')+h.slice(z+9);}}
    const i=h.indexOf('<div class="ahd">回す');const sc=SCROW('zs',s&&s.sc||1);return i<0?h+sc:h.slice(0,i)+sc+h.slice(i);};}
  // ブロック
  {const _h=selWinHtml;selWinHtml=function(){let h=_h.apply(this,arguments);if(!selbB()||selwS()||selsOn()||SELE)return h;const B=selbB();h=cut(h,'倍率（横・縦・厚み',SCROW('zs',B.zr||1)+SB('b0z','↺','最初の大きさ',null));if(isFree()){h=cut(h,'細かく動かす（面に沿って');h=cut(h,'動かす（面に沿って');const i=h.indexOf('<div class="ahd">形（');h=h.slice(0,Math.max(0,i))+STEPROW()+six()+SB('b0o','↺','最初の位置',null)+h.slice(Math.max(0,i));}return h;};}
  {const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-fmv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [a,g]=b.dataset.fmv.split(',').map(Number);freeMove(a,g*SELSTEP);});
    if(['bs','bk'].includes(cenKind()))ab.querySelectorAll('[data-sx^="zs:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx.slice(3);freeScale(v==='r'?null:+v);});
    if(cenKind()==='bk'){ab.querySelectorAll('[data-sx^="st:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();SELSTEP=+b.dataset.sx.slice(3);selWinRender();});
      ab.querySelectorAll('[data-sx^="fv:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [a,g]=b.dataset.sx.slice(3).split(',').map(Number);selbEdit(B=>{B.o=B.o.slice();B.o[a]=r3(B.o[a]+g*SELSTEP);});});}
    return r;};}
  {const _r=bkReset0;bkReset0=function(B,w){if(w==='z'||w==='a'||w==='b'||w==='h')delete B.zr;return _r.apply(this,arguments);};}
  /* ---- 中央にそろえる：面の部品も、高さはそのままで、見えている形の真ん中を中央へ ---- */
  {const _c=cenBs;cenBs=function(ax){if(!isFree())return _c.apply(this,arguments);if(SELS&&SELS.wall){if(!selsConvert())return;history.pop();changed(true);}const q=q0();if(q==null)return;const A=ax==='z'?2:0,s=CFG.bs[q],w=BSW.find(x=>x.q===q);if(!w)return;const b=isWpnS(s)?null:fpBox(VS_BK.filter(p=>p.bsq===q)),M=bsFineM(s,w.P,w.N),c=b?(b[A]+b[A+3])/2:(M?m4pt(M,w.P):w.P)[A],d=cenW(ax)-c;
    if(Math.abs(d)<.001){toast(`もう${CENN(ax)}の中央です`);return;}if(freeMove(A,d,ax==='z'))toast(`${CENN(ax)}の中央にそろえました`);};}
  {const _h=cenHtml;cenHtml=function(){const h=_h.apply(this,arguments);return isFree()?h.replace(/屋根の上へ/g,'車両の'):h;};}
  /* ---- 切り替えのボタン ---- */
  {const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments),op=document.getElementById('opts');if(!op||editMode!=='ext')return r;op.querySelectorAll('[data-snp="free"]').forEach(b=>b.remove());if(/塗装|型/.test((grpOf('ext',palTab.ext)||[''])[0]))return r;
    const on=isFree(),b=document.createElement('button');b.className='it snp'+(on?' on':'');b.dataset.snp='free';b.innerHTML=`自由に動かす<small>${on?'オン（面に沿わない）':'オフ（面に沿う）'}</small>`;
    b.onclick=e=>{e.stopPropagation();SNP.free=!SNP.free;snpSave();toast(SNP.free?'自由に動かす：オン。ほかの面やブロックに沿わず、前後・左右・上下へそのまま動きます':'自由に動かす：オフ。つかむと、面に沿って動きます');buildPalette();showSel();};
    const f=op.querySelector('[data-snp]');if(f)op.insertBefore(b,f);else op.prepend(b);return r;};}
  buildVehicle();buildPalette();
});
/* ==== 地面に垂直・平行にそろえるボタン（作者の指示 2026-12-20「左右の中央、前後の中央に加え、地面に垂直で上下、地面に並行で左右に揃えるボタンを追加」） ====
   「見る」で選んだ物の小窓の、中央にそろえるの次に「地面に垂直（上下）」「地面に平行（左右）」。地面＝車両が平らな所にいるときの水平。
     細長い面の部品・ブロック（いちばん長い辺が次の1.8倍以上。配管など）：長い辺を、垂直＝まっすぐ縦に、平行＝まっすぐ横にする。
     それ以外：垂直＝傾きをなくして、まっすぐ立てる。平行＝左右の辺を水平にする（付いている面の傾きは残す）。
   屋根などの上を向いた面では、縦にした物が下へもぐらないよう、底の高さを保つ。左右対称の相手も鏡写しでそろう。
   中身：alR（回す量）・alB（面の部品）・alK（ブロック）・alT（家具と fx の物の角度3つ）。fx・足回り・扉は fpCode の fa:v・fa:h を通る ==== */
const AL_LONG=1.8;
function alTurn(u,w){const c=v3.cross(u,w),s=Math.hypot(...c),d=v3.dot(u,w);return s<5e-4?null:m4ax(c,Math.atan2(s,d));}
// X＝物の3つの軸の、いまの向き（X[0]＝付いている面の向き・物の上）、ext＝その向きの長さ。回す行列を返す（もうそろっていれば null）
function alR(id,X,ext){const Y=[0,1,0],o=[0,1,2].sort((a,b)=>ext[b]-ext[a]),long=ext[o[0]]>=ext[o[1]]*AL_LONG;let R=null;const flat=(u,f)=>{const l=Math.hypot(u[0],u[2]);return l>.05?[u[0]/l,0,u[2]/l]:f;};
  if(id==='v'){const u=X[long?o[0]:[0,1,2].sort((a,b)=>Math.abs(X[b][1])-Math.abs(X[a][1]))[0]];R=alTurn(u,v3.mul(Y,u[1]<-1e-6?-1:1));}
  else if(long){const u=X[o[0]],N=X[0],side=v3.cross(N,Y);R=alTurn(u,flat(u,Math.hypot(...side)>.2&&Math.abs(v3.dot(N,u))<.5?norm(side):[0,0,1]));}
  else if(Math.abs(X[0][1])<.7){const N=X[0],c=Math.abs(X[1][1])<Math.abs(X[2][1])?X[1]:X[2],h=norm(v3.cross(N,Y));R=alTurn(c,v3.mul(h,v3.dot(h,c)<0?-1:1));}
  else{const c=Math.abs(X[1][2])>Math.abs(X[2][2])?X[1]:X[2];R=alTurn(c,flat(c,[0,0,1]));}
  return{R,long};}
const alDeg=v=>{v=r3(v*180/Math.PI);if(v<=-180)v+=360;return Math.abs(v)<.002?0:v;};
// 家具・fx の角度 [水平,前後,左右]：M＝左右(x軸)×前後(z軸)×水平(y軸)
function alT(id,r){const D=Math.PI/180,F=FRONT;if(id==='v')return[r[0],0,0];const M=M4.mul(M4.rx(F*r[2]*D),M4.mul(M4.rz(-F*r[1]*D),M4.ry(r[0]*D))),X=[m4dir(M,[0,1,0]),m4dir(M,[1,0,0]),m4dir(M,[0,0,1])],R=alR('h',X,[1,1,1]).R;if(!R)return r.slice();
  const Q=M4.mul(R,M),x=m4dir(Q,[1,0,0]),y=m4dir(Q,[0,1,0]),z=m4dir(Q,[0,0,1]),b=Math.asin(clamp(-y[0],-1,1)),g=Math.atan2(z[0],x[0]),a=Math.atan2(y[2],y[1]);return Math.abs(y[0])>.9999?r.slice():[alDeg(g),alDeg(-F*b),alDeg(F*a)];}
{const _c=fpCode;fpCode=function(v,T,mir){if(!v.startsWith('fa:'))return _c.apply(this,arguments);T.r=alT(v.slice(3),(T.r||[0,0,0]).slice());return T;};}
// 面の部品・面の武装
function alB(id){if(SELS&&SELS.wall){if(!selsConvert())return null;history.pop();changed(true);}const q=selwS()?SELW.q:SELS.q,s=CFG.bs[q],w=BSW.find(x=>x.q===q);if(!s||!w)return null;
  const D=Math.PI/180,A=bsAxes(w.N),W_=isWpnS(s),rt=(s.rt||[0,0,0]).slice();if(W_)rt[0]=s.a||0;
  const C=M4.mul(m4ax(A.a2,rt[1]*D),M4.mul(m4ax(A.a1,rt[2]*D),m4ax(A.N,rt[0]*D))),pts=[],box=()=>fpBox(VS_BK.filter(p=>p.bsq===q));
  for(const p of VS_BK)if(p.bsq===q)for(const f of p.faces)for(const v of f.v)pts.push(v);
  // 部品の形の向き：面の向きのほか、取り付け金具がまっすぐ立つ物・向きを覚えている物もある。いちばんぴったりの箱になる向きを使う
  const FR=[[A.N,A.a1,A.a2]],add=U=>{const u=v3.sub(U,v3.mul(A.N,v3.dot(U,A.N)));if(Math.hypot(...u)>.2)FR.push([A.N,norm(u),norm(v3.cross(A.N,norm(u)))]);};
  if(s.ut)add(s.ut);if(s.id!=null){const B=CFG.bk.find(b=>b&&b.id===s.id);if(B)add(norm(B.t));}{const l=Math.hypot(A.N[0],A.N[2]);if(!W_&&l>.3&&l<.999){const n=[A.N[0]/l,0,A.N[2]/l];FR.push([n,[0,1,0],norm(v3.cross(n,[0,1,0]))]);}}
  let best=null;for(const F0 of FR){const X=F0.map(v=>m4dir(C,v)),e=X.map(x=>{let a=1e9,b=-1e9;for(const p of pts){const d=v3.dot(p,x);if(d<a)a=d;if(d>b)b=d;}return Math.max(b-a,.001);}),vol=e[0]*e[1]*e[2];if(!best||vol<best.vol*.98)best={X,e,vol};}
  const r=alR(id,best.X,W_?[1,1,1]:best.e);if(!r.R)return{long:r.long,same:true};
  const Q=M4.mul(r.R,C),E=[A.N,A.a1,A.a2],m=(i,j)=>v3.dot(E[i],m4dir(Q,E[j])),b=Math.asin(clamp(-m(2,0),-1,1)),gl=Math.abs(m(2,0))>.99999,a=gl?0:Math.atan2(m(2,1),m(2,2)),c=gl?Math.atan2(-m(0,1),m(1,1)):Math.atan2(m(1,0),m(0,0));
  const nr=[alDeg(a),alDeg(c),alDeg(b)],b0=box();
  bsFineEdit(q,(t,sg)=>{if(sg<0)return;if(W_){if(nr[0])t.a=nr[0];else delete t.a;nr[0]=0;}t.rt=nr.slice();});
  // 上を向いた面：底の高さを保つ
  if(r.long&&w.N[1]>.7){const b1=box(),d=b0&&b1?b0[1]-b1[1]:0;if(Math.abs(d)>.002){const t=CFG.bs[q],k=bsMate(q),fo=(t.fo||[0,0,0]).slice();fo[0]=r3(fo[0]+d*A.a1[1]);fo[1]=r3(fo[1]+d*A.a2[1]);fo[2]=r3(fo[2]+d*A.N[1]);t.fo=fo;if(k!=null)bsMir(t,CFG.bs[k]);changed(true);}}
  return{long:r.long};}
function alK(id){const B=selbB(),n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t)),r=alR(id,[n,t,v],[B.h,B.a,B.b]);if(!r.R)return{long:r.long,same:true};
  const low=(n,t,v)=>-(Math.abs(n[1])*B.h+Math.abs(t[1])*B.a+Math.abs(v[1])*B.b)/2,n1=norm(m4dir(r.R,n)),t1=norm(m4dir(r.R,t)),v1=norm(v3.cross(n1,t1)),rd=u=>u.map(x=>Math.abs(x)<1e-6?0:Math.round(x*1e6)/1e6),stand=r.long&&n[1]>.7;
  selbEdit(B=>{const c=v3.add(B.o,v3.mul(n,B.h/2));if(stand)c[1]+=low(n,t,v)-low(n1,t1,v1);B.n=rd(n1);B.t=rd(t1);B.o=v3.sub(c,v3.mul(n1,B.h/2)).map(r3);});return{long:r.long};}
function alI(id){const its=items.filter(o=>selSet.has(o.id)),all=its.concat(its.map(itMate).filter(m=>m&&!selSet.has(m.id))),N=all.map(o=>alT(id,[o.ry||0,o.tf||0,o.ts||0]));
  if(all.every((o,k)=>['ry','tf','ts'].every((f,i)=>Math.abs((o[f]||0)-N[k][i])<.01)))return{same:true};pushHist();all.forEach((o,k)=>['ry','tf','ts'].forEach((f,i)=>{if(N[k][i])o[f]=N[k][i];else delete o[f];}));changed(true);return{};}
// 押したあと、角度の行の長さが変わっても、押したボタンを指の下から動かさない
function alStay(id,fn){const G=()=>document.querySelector(`#adjWin [data-al="${id}"],#adjWin [data-sx="fa:${id}"]`),a=G(),y=a&&a.getBoundingClientRect().top;fn();const b=G();if(!a||!b)return;let e=b.parentElement;while(e&&e.scrollHeight<=e.clientHeight+1)e=e.parentElement;if(e)e.scrollTop+=b.getBoundingClientRect().top-y;}
const alMsg=(id,r)=>{const t=id==='v'?r.long?'地面に垂直に、まっすぐ縦に':'地面に垂直に、まっすぐ':r.long?'地面に平行に、まっすぐ横に':'地面に平行に、左右を水平に';toast(r.same?`もう地面に${id==='v'?'垂直':'平行'}です`:t+'そろえました');};
afterLoad(()=>{
  {const _h=cenHtml;cenHtml=function(){const h=_h.apply(this,arguments),k=cenKind();if(!k)return h;if(k==='edge'&&!/data-sx="fr:/.test(seldHtml()))return h;   // 窓は壁の穴なので回せない
    const at=['bs','bk','item'].includes(k)?'data-al="':'data-sx="fa:',b=(id,ic,n,sm)=>`<button class="it" ${at}${id}"><div style="font-size:15px;line-height:18px;margin-bottom:1px">${ic}</div>${n}<small>${sm}</small></button>`;
    return h+'<div class="ahd">地面にそろえる</div>'+b('v','┃','地面に垂直','上下にまっすぐ')+b('h','━','地面に平行','左右にまっすぐ');};}
  {const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);
    ab.querySelectorAll('[data-al]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const id=b.dataset.al,k=cenKind();alStay(id,()=>{const q=k==='bs'?alB(id):k==='bk'?alK(id):k==='item'?alI(id):null;if(q){showSel();alMsg(id,q);}});});
    ab.querySelectorAll('[data-sx^="fa:"]').forEach(b=>{const f=b.onclick;if(f)b.onclick=e=>{if(!editable())return f.call(b,e);const id=b.dataset.sx.slice(3),s=snapshot();alStay(id,()=>f.call(b,e));const same=snapshot()===s;if(same)history.pop();alMsg(id,{same});};});return r;};}
});
