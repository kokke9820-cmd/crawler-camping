'use strict';
/* ==== 操縦室の画面・正面の顔の大きさ・全部の塗装（作者の指示 2026-12-22） ====
   paint-cat.js のあとに読む（cabfParts・selWinHtml・EXTTABS['塗装'] を、いちばん外側から包むため）。
   ・大きさと席：横1〜6・奥1〜3マス、席は横一列で1〜横のマスの数。席は小窓の見取り図で1つずつ動かせる。置いた操縦室は、正面の位置を変えずに大きさを変える
   ・正面の顔（正面操縦席）：it.fw＝幅 m（形を作り直すので、広げると細部も増える）、it.fh＝高さの倍率、it.fd＝出っぱりの倍率
   ・塗装の場所：it.cz={desk,seat,floor,metal,scr,fm,fw,fl}（色の文字か {c:[色],d:汚れ}）。正面の板は今までの it.cpc、家具としてまとめて塗る色は it.pc のまま */

/* ---- 1 大きさと席の数 ---- */
const CKS={w:3,d:2,s:3};
const ckFix=()=>{CKS.w=clamp(CKS.w|0||1,1,CKMAX.w);CKS.d=clamp(CKS.d|0||1,1,CKMAX.d);CKS.s=clamp(CKS.s|0||1,1,CKS.w);};
const ckOf=k=>ITEMS[k]&&ITEMS[k].cockpit?ckInfo(k):null;
const ckTo=(k,c)=>{const o=ckOf(k),m=ckMinOf(o.st),w=clamp(c.w,m[0],CKMAX.w),d=clamp(c.d,m[1],CKMAX.d),s=clamp(c.s,1,w);if(o.P&&o.w===w&&o.s===s){const t=ckKey(o.st,w,d,s,o.P);if(ckFree(ckLay(t).slots,ckLay(t)))return t;}return ckKey(o.st,w,d,s);};/* 横の幅と席の数が同じなら、動かした席の場所を残す */
// 席の並び：slots＝場所（はじめが操縦者）、lim＝動ける範囲、box＝席の大きさ（どちらも [操縦者, ほか]）
const CKLAY={},ckLay=t=>{const d=ITEMS[t].cockpit;if(d.lay)return d.lay;const c=ckInfo(t);return CKLAY[t]||(CKLAY[t]=ckBuild(c.st,c.w,c.d,c.s));};
const ckBx=(q,i,Y)=>{const b=Y.box[i?1:0];return[q[0]+b[0],q[1]+b[1],q[0]+b[2],q[1]+b[3]];};
const ckFree=(S,Y)=>S.every((q,i)=>S.every((r,j)=>{if(j<=i)return true;const a=ckBx(q,i,Y),b=ckBx(r,j,Y);return a[2]<=b[0]+.03||b[2]<=a[0]+.03||a[3]<=b[1]+.03||b[3]<=a[1]+.03;}));
// 置いた操縦室の種類を変える。正面の真ん中がなるべく動かない場所を探す。入らなければ false
function ckSwap(o,t){if(o.t===t)return true;const c=ITEMS[o.t],n=ITEMS[t],F=l2g(o,c.w/2,0),q=Object.assign({},o,{t}),lv=o.lv||0,C=[];
  for(let di=-6;di<=6;di++)for(let dj=-6;dj<=6;dj++){q.i=o.i+di;q.j=o.j+dj;const G=l2g(q,n.w/2,0),b=l2g(q,n.w/2,1),x=Math.abs((G[0]-F[0])*(b[0]-G[0])+(G[1]-F[1])*(b[1]-G[1]));if(x>.01)continue;const e=Math.hypot(G[0]-F[0],G[1]-F[1]);if(e<=3.01)C.push([e+Math.abs(o.r%2?G[1]-W/2:G[0]-L/2)*1e-3,q.i,q.j]);}/* 半マスずれるときは、車体の真ん中に近い方 */
  C.sort((a,b)=>a[0]-b[0]);for(const [,i,j] of C){q.i=i;q.j=j;if(fitsWhy(q,i,j,o.r,o.id,lv).ok){o.t=t;o.i=i;o.j=j;return true;}}return false;}
const ckMates=its=>{const A=its.slice();if(symOn())for(const o of its){const m=itMate(o);if(m&&!A.includes(m))A.push(m);}return A;};
function ckResize(its,c){if(!editable()){toast('改造は都市の中でだけできます');return false;}pushHist();let n=0,ng=0;for(const o of ckMates(its)){if(!ckOf(o.t))continue;const t=ckTo(o.t,c(ckOf(o.t)));if(t===o.t)continue;if(ckSwap(o,t))n++;else ng++;}
  if(n)changed();else history.pop();if(ng)toast('場所が足りず、その大きさにできません（まわりの物をどけるか、部屋を広げてください）');return n>0;}
const CKN={1:[1,1,1],2:[2,1,2],3:[3,2,3],4:[4,2,4]};
// 大きさを変える：工房の「操縦室」タブ（これから置く物・選んでいる物にすぐ反映する）
function ckPick(f){f(CKS);ckFix();const c=()=>CKS;if(ckOf(tool))tool=ckTo(tool,CKS);
  if(pending&&pending.kind==='item'&&ckOf(pending.t)){pending.t=ckTo(pending.t,CKS);const [a,b]=fp({t:pending.t,r:pending.r});pending.i=clamp(pending.i,0,Math.max(0,L-a));pending.j=clamp(pending.j,0,Math.max(0,W-b));}
  const S=items.filter(o=>selSet.has(o.id)&&ckOf(o.t));if(S.length)ckResize(S,c);buildPalette();}
const ckStep=(k,c)=>{const d=+k.slice(1);if(k[0]==='n'){[c.w,c.d,c.s]=CKN[d];}else if(k==='s0')c.s=99;else if(k[0]==='s')c.s=Math.max(1,c.s+d);else{c[k[0]]+=d;c.w=clamp(c.w,1,CKMAX.w);c.d=clamp(c.d,1,CKMAX.d);}c.s=clamp(c.s,1,c.w);return c;};
EXTTABS['操縦室']=()=>{ckFix();const B=(k,ic,n,sm,on)=>`<button class="it${on?' on':''}" data-ckp="${k}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`,V=(n,v)=>`<button class="it on" style="min-width:58px;pointer-events:none">${n}<small style="font-size:13px">${v}</small></button>`;
  let h=bgSeatBtns()+SEP('大きさ')+V('横の幅',CKS.w+'マス')+B('w-1','－','せまく','1マス')+B('w1','＋','広く','1マス')+V('奥行き',CKS.d+'マス')+B('d-1','－','浅く','1マス')+B('d1','＋','深く','1マス');
  h+=SEP('席の数')+V('席',`${CKS.s}席`)+B('s-1','－','へらす','1席')+B('s1','＋','ふやす','1席')+B('s0','💺','いっぱいに',CKS.w+'席');
  h+=SEP('決まった大きさ')+[1,2,3,4].map(n=>B('n'+n,'●'.repeat(n),n+'人用',CKN[n][0]+'×'+CKN[n][1]+'マス',CKN[n].join()===[CKS.w,CKS.d,CKS.s].join())).join('');
  h+=SEP('種類');for(const st of Object.keys(CKSTY)){const k=ckTo(ckBaseKey(st,2),CKS),d=ITEMS[k];h+=itemBtn(k,d).replace(d.name+'<small>',CKSTY[st]+'<small>'+d.cockpit.n+'席・');}
  return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">先に大きさと席の数を選び、次に「種類」を選んで床に置きます。席は横一列で、横のマスの数まで増やせます。少なくすると等間隔に並び、置いたあとに選ぶと1つずつ動かせます。操作盤のある側を、外に面した壁に向けてください。種類の違いは見た目だけです</div>';};
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);const pal=document.getElementById('pal');if(pal)pal.querySelectorAll('[data-ckp]').forEach(b=>b.onclick=()=>ckPick(c=>ckStep(b.dataset.ckp,c)));};}

/* ---- 2 正面の顔：幅・高さ・出っぱりを別々に ---- */
const cfSt=it=>it.cf!=null?it.cf:CFG.cabf,cfW=(it,d)=>it.fw||d.w;
{const _c=cabfParts;cabfParts=function(it,out,W2,base,d){if(!it.fw&&!it.fh&&!it.fd&&!(it.cz&&it.cz.fm))return _c.apply(this,arguments);const st=cfSt(it);if(!st||st==='none'||!(ENX.C[st]||W4F[st]||ENDSC.C[st]))return;
  // 前が外に面しているか（元の決まりと同じ）
  for(let a=0;a<d.w;a++){const t=l2g(it,a+.5,.5),n=l2g(it,a+.5,-.5);if(!isRoom(it.lv||0,Math.floor(t[0]),Math.floor(t[1]))||isRoom(it.lv||0,Math.floor(n[0]),Math.floor(n[1])))return;}
  const w=cfW(it,d),V2=(a,b)=>W2(a-w/2+d.w/2,b),n0=out.length,pc=it.cpc||undefined;
  if(ENX.C[st]){try{ENX.C[st](enKit(out,p=>{const q=V2(w/2+p[2],-.1-p[0]);return[q[0],base+p[1],q[1]];}),w/2,enCol());}catch(e){console.error(e);out.length=n0;return _c.apply(this,arguments);}enGlass(out,n0);}
  else if(W4F[st])w4Front(out,(u,y,o)=>{const q=V2(u,-.1-o);return[q[0],base+y,q[1]];},w,st);
  else endsDraw(endsOps('C',st,pc),out,(a,y,b)=>{const q=V2(endsA(a,w),b-.1);return[q[0],base+y,q[1]];},Math.min(1,w/4)*.4+.6);
  if(it.cz&&it.cz.fm)czSplit(out,n0);endsPost('C',out,n0,pc);for(let q=n0;q<out.length;q++){out[q].item=it.id;out[q].cabf=1;}
  cfStretch(out,n0,W2,base,d,it.fh||1,it.fd||1);};}
// 高さ kh・出っぱり kd を伸び縮みさせる。丸い灯り・ボルトは、つぶれないように場所だけ動かす
function cfStretch(out,n0,W2,base,d,kh,kd){if(kh===1&&kd===1)return;const O=W2(d.w/2,-.1),Q=W2(d.w/2,-1.1),D=[Q[0]-O[0],Q[1]-O[1]],A=[-D[1],D[0]];
  const P=p=>{const t=(p[0]-O[0])*D[0]+(p[2]-O[1])*D[1],e=t>0?t*(kd-1):0;return[p[0]+D[0]*e,base+(p[1]-base)*kh,p[2]+D[1]*e];},N=n=>{const t=n[0]*D[0]+n[2]*D[1],e=t/kd-t,v=[n[0]+D[0]*e,n[1]/kh,n[2]+D[1]*e],l=Math.hypot(...v)||1;return v.map(x=>x/l);};
  const I=[],R=[];for(let q=n0;q<out.length;q++){const p=out[q],b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const f of p.faces)for(const v of f.v){const w=[v[0]*A[0]+v[2]*A[1],v[1],v[0]*D[0]+v[2]*D[1]];for(let k=0;k<3;k++){b[k]=Math.min(b[k],w[k]);b[k+3]=Math.max(b[k+3],w[k]);}}
    const wa=b[3]-b[0],wy=b[4]-b[1],e={p,b,m:Math.max(wa,wy,b[5]-b[2])};I.push(e);if(wa<.6&&wy<.6&&wa>.1&&wy/wa>.8&&wy/wa<1.25&&p.faces.length>6){const c=(b[0]+b[3])/2;/* 丸い物は横も同じ割合にして丸いまま。前後と高さは全体と同じ動きなので、受けから離れない */
      e.G=v=>{const g=(v[0]*A[0]+v[2]*A[1]-c)*(kh-1);return P([v[0]+A[0]*g,v[1],v[2]+A[1]*g]);};R.push(e);}}
  // 丸い物の上に付いた小さなボルトは、その丸い物と一緒に動かす
  for(const e of I)if(!e.G&&e.m<.12){const r=R.find(r=>[0,1].every(k=>e.b[k]>r.b[k]-.045&&e.b[k+3]<r.b[k+3]+.045)&&e.b[2]<r.b[5]+.03&&e.b[5]>r.b[2]-.03);if(r)e.G=r.G;}
  for(const {p,G:G0} of I){const G=G0||P,H=G0?n=>N([n[0],n[1]*kh,n[2]]):N;
    for(const f of p.faces){f.v=f.v.map(G);if(f.fc)f.fc=G(f.fc);if(f.n){f.n=H(f.n);f.s=shadeOf(f.n);}}const c=G([p.cx,p.cy,p.cz]);p.cx=c[0];p.cy=c[1];p.cz=c[2];
    if(p.lines)for(const g of p.lines){g.segs=g.segs.map(([u,v])=>[G(u),G(v)]);if(g.c)g.c=G(g.c);if(g.n)g.n=H(g.n);}}}

/* ---- 3 塗装：場所ごとに色を付ける ---- */
const CZIN={desk:'卓・台・壁の板',seat:'座席',floor:'床',metal:'金具・ハンドル',scr:'画面・計器の灯り'},CZFR={face:'板（車体の色の所）',fm:'金属・ゴム',fw:'窓ガラス',fl:'灯り'};
const CZN=Object.assign({},CZIN,Object.fromEntries(Object.entries(CZFR).map(([k,n])=>[k,'正面の'+n])));
// 内側の部品を場所に分ける（形ごとに1度だけ）
function czSort(t,g){const d=ITEMS[t],S=d.use.slots;return g.map(p=>{if(p.em||p.win)return'scr';const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const f of p.f)for(const v of f.v)for(let q=0;q<3;q++){if(v[q]<b[q])b[q]=v[q];if(v[q]>b[q+3])b[q+3]=v[q];}
    const e=[b[3]-b[0],b[4]-b[1],b[5]-b[2]];if(b[4]<.06||b[1]<.36&&e[0]>.6*d.w&&(e[2]>.75*d.d&&e[1]<.4||e[1]<.03))return'floor';
    if(S.some(s=>b[0]>s[0]-.36&&b[3]<s[0]+.36&&b[2]>s[1]-.36&&b[5]<s[1]+.62&&b[4]>s[2]-.05&&b[1]>s[2]-.2&&b[4]<s[2]+1.25))return'seat';
    const q=e.slice().sort((x,y)=>y-x);return q[0]*q[1]>=.045?'desk':'metal';});}
{const _f=furnEmit;furnEmit=function(it,d,W2,base,out){const n0=out.length,r=_f.apply(this,arguments);if(r&&d.cockpit&&it.cz){const g=furnShape(it.t,tierOf(it)),z=g.cz||(g.cz=czSort(it.t,g));for(let i=0;i<g.length;i++)if(out[n0+i])out[n0+i].cz=z[i];}return r;};}
// 部品の全部の面に色を付ける（明るさの差は残す）
function czTint(P,v){const h=ptHex(v);if(!h||!P.length)return;const p0=hx(h),lm=c=>(c[0]*.3+c[1]*.59+c[2]*.11)/255;let A=0,S=0;for(const p of P)for(const f of p.faces)if(Array.isArray(f.c)&&f.v){const a=ptArea(f.v);A+=a;S+=a*Math.log(Math.max(.05,lm(f.c)));}
  if(!A)return;const ref=Math.exp(S/A);for(const p of P){for(const f of p.faces)if(Array.isArray(f.c)){const k=ptK(lm(f.c),ref);f.pk=k;f.c=p0.map(x=>clamp(x*k,0,255));}if(typeof v==='object'&&v.d&&!p.em)p.dirt=v.d;}}
// 正面：金属とゴム（色味が無く、車体の色の濃淡でもない面）を、板の塗りの前に別の部品に分けて印 zm を付ける
function czSplit(out,n0){const c0=hx(CAB),m0=Math.max(...c0)||1,own=c=>{const m=Math.max(...c)||1;return m>18&&c.every((v,q)=>Math.abs(v/m-c0[q]/m0)<.035);},me=f=>Array.isArray(f.c)&&!ptSat(f.c.map(v=>v/255))&&!own(f.c);
  for(let i=n0,e=out.length;i<e;i++){const p=out[i];if(!p.faces||p.em||p.nt||p.win||p.glass)continue;const A=p.faces.filter(me);if(!A.length)continue;if(A.length===p.faces.length){p.nt=1;p.zm=1;continue;}
    out.push(Object.assign({},p,partOf(A),{nt:1,zm:1}));out[i]=Object.assign({},p,partOf(p.faces.filter(f=>!me(f))));}}
const czFront=P=>({fm:P.filter(p=>p.zm),fw:P.filter(p=>!p.em&&!p.zm&&(p.nt||p.win||p.glass)),fl:P.filter(p=>p.em)});
{const _b=buildItemParts;buildItemParts=function(it,out){const n0=out.length;const r=_b.apply(this,arguments);const z=it.cz;if(!z||!ITEMS[it.t]||!ITEMS[it.t].cockpit)return r;const P=out.slice(n0);
  // 薄い床の板は部屋の床に隠れているので、塗ったときは床の上に出す
  if(z.floor)for(const p of P)if(p.cz==='floor'){const y0=lvY(it.lv||0),up=v=>v[1]>y0+.005&&v[1]<y0+.022?[v[0],v[1]+.018,v[2]]:v;for(const f of p.faces){f.v=f.v.map(up);if(f.fc)f.fc=up(f.fc);}}
  for(const k in CZIN)if(z[k])czTint(P.filter(p=>p.cz===k),z[k]);
  if(z.fm||z.fw||z.fl){const R=czFront(P.filter(p=>p.cabf));for(const k in R)if(z[k])czTint(R[k],z[k]);}return r;};}
const czGet=(it,k)=>k==='face'?it.cpc:(it.cz||{})[k];
function czSet(it,k,v){if(k==='face'){pcSet(it,'cpc',v);return;}const z=Object.assign({},it.cz||{});if(v){const q=ptKeep(v,z[k]);z[k]=typeof q==='object'?(q.d?{c:[q.c[0]],d:q.d}:q.c[0]):q;}else delete z[k];if(Object.keys(z).length)it.cz=z;else delete it.cz;}
// まとめて：all＝画面・ガラス・灯り以外
const CZALL=['desk','seat','floor','metal','face','fm'];
function czPut(its,k,v){for(const it of its){if(k==='all'){if(v)for(const q of CZALL)czSet(it,q,v);else{delete it.cz;delete it.cpc;delete it.pc;}}else czSet(it,k,v);}}

/* ---- 4 選んだ操縦室の小窓 ---- */
const pct=v=>'×'+r3(v||1);
function ckRows(o){const c=ckOf(o.t),d=ITEMS[o.t],m=ckMinOf(c.st),H=t=>`<div class="ahd">${t}</div>`;
  let h=H('操縦室の大きさと席の数')+SV('横の幅',c.w+'マス')+SB('ck:w-1','－','せまく','1マス')+SB('ck:w1','＋','広く','1マス')+SV('奥行き',c.d+'マス')+SB('ck:d-1','－','浅く','1マス')+SB('ck:d1','＋','深く','1マス')
    +SV('席の数',c.s+'席')+SB('ck:s-1','－','へらす','1席')+SB('ck:s1','＋','ふやす','1席')+SB('ck:s0','💺','いっぱいに',c.w+'席')+ckPlan(o);
  const st=cfSt(o);if(st&&st!=='none'){const k=[-.25,-.05,.05,.25],R=(f,n,a,b)=>SV(n,pct(o[f]))+k.map(v=>SB(`cf:${f},${v}`,v<0?'－':'＋',v<0?a:b,Math.abs(v)*100+'%')).join('')+SB(`cf:${f},0`,'↺','最初に','×1');
    h+=H('正面の顔の大きさ（縦・横・出っぱりを別々に）')+SV('幅',r3(cfW(o,d))+'m')+[-1,-.25,.25,1].map(v=>SB('cf:fw,'+v,v<0?'－':'＋',v<0?'せまく':'広く',Math.abs(v)+'m')).join('')+SB('cf:fw,b','↔','車体の幅に','合わせる')+SB('cf:fw,0','↺','最初に',d.w+'m')
      +R('fh','高さ','低く','高く')+R('fd','出っぱり','浅く','深く');}
  const row=(k,n)=>{const v=czGet(o,k),x=ptHex(v);return`<div style="flex:1 0 100%;display:flex;align-items:center;gap:6px;min-width:0"><label style="flex:1;min-width:0;min-height:44px;display:flex;align-items:center;gap:8px;cursor:pointer"><input type="color" data-czin="${k}" value="${x||czNow(o,k)}" style="flex:none;width:44px;height:40px;border:0;padding:0;background:none;cursor:pointer"><span style="font-size:13px;line-height:1.3">${n}<br><small style="font-size:12px;color:var(--dim)">${x?'塗ってある':'元の色'}</small></span></label><button class="it" data-sx="cz:${k}" style="flex:none;min-width:46px">塗る</button><button class="it" data-sx="cz0:${k}" style="flex:none;min-width:46px">戻す</button></div>`;};
  h+=H('塗装（色の四角を押すと、好きな色を選べます。「塗る」は「塗装」で選んだ主色で塗ります）')+row('all','全部まとめて')+Object.entries(CZIN).map(([k,n])=>row(k,n)).join('');
  if(st&&st!=='none')h+=Object.keys(CZFR).map(k=>row(k,CZN[k])).join('');
  return h;}
// 席の見取り図：上が前。席を指でなぞって動かす
const CKM={id:0,i:0};
function ckPlan(o){const c=ckOf(o.t),Y=ckLay(o.t),u=Math.min(54,252/c.w),X=a=>(o.mx?c.w-a:a)*u,W0=c.w*u,H0=c.d*u,f=v=>+v.toFixed(1);if(CKM.id!==o.id){CKM.id=o.id;CKM.i=0;}CKM.i=Math.min(CKM.i,c.s-1);
  let g='';for(let i=1;i<c.w;i++)g+=`<path d="M${f(i*u)} 0V${f(H0)}"/>`;for(let i=1;i<c.d;i++)g+=`<path d="M0 ${f(i*u)}H${f(W0)}"/>`;
  const S=Y.slots.map((q,i)=>{const b=ckBx(q,i,Y),x=f(Math.min(X(b[0]),X(b[2]))),w=f((b[2]-b[0])*u),y=f(b[1]*u),h=f((b[3]-b[1])*u),on=i===CKM.i;return`<g data-ckseat="${i}" style="cursor:grab;touch-action:none"><rect x="${f(X(q[0])-Math.max(w/2,20))}" y="${f(+y+h/2-Math.max(h/2,20))}" width="${Math.max(w,40)}" height="${Math.max(h,40)}" fill="transparent"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on?'#d8a040':'#5d7a92'}" stroke="${on?'#fff2d0':'#1c2226'}" stroke-width="2"/><path d="M${f(+x+w*.18)} ${f(+y+h*.86)}H${f(+x+w*.82)}" stroke="#1c2226" stroke-width="4" stroke-linecap="round"/>${i?'':`<text x="${f(X(q[0]))}" y="${f(+y+h*.55)}" text-anchor="middle" font-size="12" font-weight="700" fill="#14181a">運転</text>`}</g>`;}).join('');
  return`<div class="ahd">席の場所（図の席を指でなぞると動きます。上が前です）</div><div style="flex:1 0 100%;display:flex;justify-content:center"><svg data-ckplan width="${f(W0+4)}" height="${f(H0+4)}" viewBox="-2 -2 ${f(W0+4)} ${f(H0+4)}" style="background:#23282b;border-radius:6px;max-width:100%"><rect width="${f(W0)}" height="${f(Math.max(.1,Y.lim[0][1]+Y.box[0][1]-.05)*u)}" fill="#3c474d"/><g stroke="#4a5358" stroke-width="1" stroke-dasharray="3 3">${g}</g>${S}</svg></div>`
    +SV('選んだ席',CKM.i?'座席':'運転席')+SB('ck:p-0.05,0','←','左へ','5cm')+SB('ck:p0.05,0','→','右へ','5cm')+SB('ck:p0,-0.05','↑','前へ','5cm')+SB('ck:p0,0.05','↓','後ろへ','5cm')+SB('ck:pe','↺','等間隔に','並べ直す');}
// 席 i を (a,b) へ動かす。となりの席や壁に当たるときは、当たらない所まで
function ckSeat(o,i,a,b){if(!editable()){toast('改造は都市の中でだけできます');return false;}const c=ckOf(o.t),Y=ckLay(o.t),S=Y.slots.map(q=>q.slice(0,2)),m=Y.lim[i?1:0],q0=S[i].slice(),go=(x,y)=>{S[i]=[r3(clamp(x,m[0],m[2])),r3(clamp(y,m[1],m[3]))];return ckFree(S,Y)||(S[i]=q0.slice(),false);};
  if(!go(a,b)){let ok=false;for(let k=19;k>0&&!ok;k--){const f=k/20,x=q0[0]+(a-q0[0])*f,y=q0[1]+(b-q0[1])*f;ok=go(x,y)||go(a,y)||go(x,b);}}
  if(Math.hypot(S[i][0]-q0[0],S[i][1]-q0[1])<.004){toast('となりの席か壁に当たるので、これより動かせません');return false;}
  return ckLayTo(o,ckKey(c.st,c.w,c.d,c.s,S));}
function ckLayTo(o,t){const old=o.t;pushHist();const A=ckMates([o]);for(const q of A){q.t=t;if(q!==o){if(o.mx)delete q.mx;else q.mx=1;}}/* 鏡の相手は、席の並びも裏返す */
  if(!items.some(q=>q.t===old)&&CKRX.test(old))for(const k of[...FDC.keys()])if(k.startsWith(old+'#'))FDC.delete(k);changed(true);return true;}
// 色を選ぶ四角の、初めの色
const CZDEF={desk:'#4a5a60',seat:'#4f6a8a',floor:'#3a3d40',metal:'#8a8a84',scr:'#55e0e8',fm:'#4a4c4e',fw:'#2b4f60',fl:'#ffe0a0'};
const czNow=(o,k)=>k==='all'?ptHex(o.cpc)||'#8a7a50':k==='face'?CAB:CZDEF[k];
function ckEdit(v,its){const S=its.filter(o=>ckOf(o.t));if(!S.length)return;if(v.startsWith('ck:p')){const o=S[0],c=ckOf(o.t);if(v==='ck:pe'){const t=ckKey(c.st,c.w,c.d,c.s);if(t===o.t)toast('もう等間隔に並んでいます');else ckLayTo(o,t);}else{const [a,b]=v.slice(4).split(',').map(Number),q=ckLay(o.t).slots[Math.min(CKM.i,c.s-1)];ckSeat(o,Math.min(CKM.i,c.s-1),q[0]+(o.mx?-a:a),q[1]+b);}selWinRender();return;}
  if(v.startsWith('ck:')){ckResize(S,c=>ckStep(v.slice(3),c));selWinRender();return;}
  if(!editable()){toast('改造は都市の中でだけできます');return;}const A=ckMates(S);pushHist();
  if(v.startsWith('cf:')){const [f,q]=v.slice(3).split(',');for(const o of A){const d=ITEMS[o.t];if(q==='0'){delete o[f];continue;}
      if(f==='fw'){let w=cfW(o,d)+ +q;if(q==='b'){const odd=o.r%2;w=odd?W:L;const c=l2g(o,d.w/2,0),t=(odd?W/2-c[1]:L/2-c[0]);const a=odd?'oz':'ox';if(Math.abs(t)>.001)o[a]=r3(t);else delete o[a];}o.fw=r3(clamp(w,.5,24));if(o.fw===d.w)delete o.fw;}
      else{o[f]=r3(clamp((o[f]||1)+ +q,.2,5));if(o[f]===1)delete o[f];}}changed(true);return;}
  const k=v.slice(v.indexOf(':')+1);czPut(A,k,v.startsWith('cz0')?null:{c:[paintCols[0]],p:'solid',m:'keep',d:-1});changed(true);toast(v.startsWith('cz0')?'元の色に戻しました':`${k==='all'?'全部':CZN[k]}を塗りました`);}
CKUI.rows=ckRows;CKUI.edit=ckEdit;
{const _b=selWinBind;selWinBind=function(ab){_b.apply(this,arguments);
  const pl=ab.querySelector('[data-ckplan]'),po=pl&&items.find(o=>o.id===CKM.id);if(po)pl.querySelectorAll('[data-ckseat]').forEach(g=>{let d=null;const i=+g.dataset.ckseat,u=(+pl.viewBox.baseVal.width-4)/ckOf(po.t).w,k=()=>pl.getBoundingClientRect().width/pl.viewBox.baseVal.width;
    g.onpointerdown=e=>{e.preventDefault();e.stopPropagation();g.setPointerCapture(e.pointerId);d=[e.clientX,e.clientY];};
    g.onpointermove=e=>{if(!d)return;g.setAttribute('transform',`translate(${(e.clientX-d[0])/k()} ${(e.clientY-d[1])/k()})`);};
    g.onpointercancel=()=>{d=null;g.removeAttribute('transform');};
    g.onpointerup=e=>{if(!d)return;const x=(e.clientX-d[0])/k()/u,y=(e.clientY-d[1])/k()/u;d=null;CKM.i=i;if(Math.hypot(x,y)>.03){const q=ckLay(po.t).slots[i];ckSeat(po,i,Math.round((q[0]+(po.mx?-x:x))*20)/20,Math.round((q[1]+y)*20)/20);}selWinRender();};});
  ab.querySelectorAll('[data-czin]').forEach(b=>{b.onclick=e=>e.stopPropagation();b.onchange=()=>{const S=items.filter(o=>selSet.has(o.id)&&ckOf(o.t));if(!S.length)return;if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();czPut(ckMates(S),b.dataset.czin,{c:[b.value],p:'solid',m:'keep',d:-1});changed(true);};});};}

/* ---- 5 塗装の画面：「操縦席」の場所を選んで、全部か1つずつ塗る（外側・内部のどちらでも） ---- */
let CZT='seat';
{const f=PTGT.face;delete PTGT.face;Object.assign(PTGT,{cab:['操縦席','席・卓・画面・正面も'],face:f});}PCATD.cab=['#7a4a2a','#3a3c3e','#d8b030'];
{const _c=pcatCount;pcatCount=function(t){return t==='cab'?items.filter(o=>ckOf(o.t)).length:_c.apply(this,arguments);};}
{const _s=ptSync;ptSync=function(){if(PB.tgt!=='cab'||!PTAB()||pcatMs())return _s.apply(this,arguments);if(PB.now!=='cab'||!PB.C)pcatLoad();EPC=ptBrush();};}
{const _t=ptTool;ptTool=function(){return PB.tgt==='cab'&&!pcatMs()?'czPaint':_t.apply(this,arguments);};}
const czName=()=>CZT==='all'?'全部':CZN[CZT];
pcatCab=v=>{const A=items.filter(o=>ckOf(o.t));if(A.length)czPut(A,CZT,v);return A.length;};
{const _d=pcatDo;pcatDo=function(how){if(how!=='one'||PB.tgt!=='cab'||pcatMs())return _d.apply(this,arguments);if(!editable()){toast('改造は都市の中でだけできます');return;}const A=items.filter(o=>ckOf(o.t));if(!A.length){toast(NOCAB);return;}pushHist();const v=ptBrush();czPut(A,CZT,v);CFG.pcat=JSON.parse(JSON.stringify(PB.C||{}));changed(true);buildPalette();toast(`${A.length}個の操縦室の「${czName()}」を${v?'塗りました':'元の色に戻しました'}`);};}
{const _t=tap;tap=function(x,y,ty){if(tool!=='czPaint')return _t.apply(this,arguments);if(!editable()){toast('改造は都市の中でだけできます');return;}ptSync();const all=items;let o;items=all.filter(q=>ckOf(q.t));try{o=pickItemRay(x,y);}finally{items=all;}
  if(!o){toast(items.some(q=>ckOf(q.t))?'操縦室をタップしてください':NOCAB);return;}pushHist();const v=ptBrush();czPut(ckMates([o]),CZT,v);CFG.pcat=JSON.parse(JSON.stringify(PB.C||{}));changed(true);toast(`この操縦室の「${czName()}」を${v?'塗りました':'元の色に戻しました'}`);};}
{const _e=EXTTABS['塗装'];EXTTABS['塗装']=function(){const I=editMode==='int';let h=_e.apply(this,arguments);const B=(a,v,on,n,sm)=>`<button class="it${on?' on':''}" data-${a}="${v}">${n}<small>${sm}</small></button>`;
  if(I)h=SEP('何を塗る')+B('ptgt','furn',PB.tgt!=='cab','家具','家具・設備')+B('ptgt','cab',PB.tgt==='cab','操縦席','場所ごとに')+h;
  if(PB.tgt==='cab'||pcatMs()&&pcatMs().includes('cab')){const z=SEP('操縦席のどこを塗る')+[['all','全部','画面・ガラス・灯り以外'],...Object.entries(CZN).map(([k,n])=>[k,n.replace(/（.*$/,''),k==='face'?'模様・材質も':'色と汚れ'])].map(([k,n,s])=>B('czt',k,CZT===k,n,s)).join(''),i=h.indexOf(SEP((I?'① ':'② ')+'色'));h=h.slice(0,i)+z+h.slice(i);h=h.replace(/黒い穴・ゴム・履板・ガラス・灯りは塗りません。/,'操縦席は、選んだ場所の面が全部塗れます。模様と材質は「正面の板」だけに付きます。');}
  return h;};}
{const _s=switchTab;switchTab=function(n){if(n==='塗装'&&editMode==='int'&&PB.tgt!=='cab')PB.tgt='furn';const r=_s.apply(this,arguments);if(tool==='czPaint'&&!PTAB())pickTool('select');return r;};}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);if(!PTAB())return;const pal=document.getElementById('pal');if(pal)pal.querySelectorAll('[data-czt]').forEach(b=>b.onclick=()=>{CZT=b.dataset.czt;ptSync();if(tool!=='czPaint'&&!pcatMs())pickTool('czPaint');buildPalette();});};}

/* ---- 6 バンパー・後部・ボンネットも、長さ・高さ・幅を別々に（endT の k＝[長さ,高さ,幅]） ---- */
{const _m=fpM;fpM=function(T,piv){const k=T&&T.k;if(!k)return _m.apply(this,arguments);const M=_m(T,piv)||M4.id(),S=M4.id();S[0]=k[0];S[5]=k[1];S[10]=k[2];return M4.mul(M,M4.mul(M4.tr(...piv),M4.mul(S,M4.tr(-piv[0],-piv[1],-piv[2]))));};}
{const _c=fpClean;fpClean=function(T){if(T&&T.k&&!T.k.some(v=>v!==1))delete T.k;return _c.apply(this,arguments);};}
// 小窓は、ほかのファイルが読み終わりに包み直すので、そのあとで足す
afterLoad(()=>{
{const _h=selWinHtml;selWinHtml=function(){const h=_h.apply(this,arguments);if(!SELE||!/^[NRBG]/.test(SELE.K))return h;const k=(fpT(SELE.K)||{}).k||[1,1,1];
  return h+'<div class="ahd">大きさを別々に（幅・高さ・長さ）</div>'+[[2,'幅','せまく','広く'],[1,'高さ','低く','高く'],[0,'長さ','短く','長く']].map(([i,n,a,b])=>SV(n,pct(k[i]))+[-.25,-.05,.05,.25].map(v=>SB(`ek:${i},${v}`,v<0?'－':'＋',v<0?a:b,Math.abs(v)*100+'%')).join('')+SB(`ek:${i},0`,'↺','最初に','×1')).join('');};}
{const _b=selWinBind;selWinBind=function(ab){_b.apply(this,arguments);if(!SELE)return;ab.querySelectorAll('[data-sx^="ek:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const [i,v]=b.dataset.sx.slice(3).split(',').map(Number);pushHist();const T=JSON.parse(JSON.stringify(fpT(SELE.K)||{}));T.k=T.k||[1,1,1];T.k[i]=v?r3(clamp(T.k[i]+v,.05,50)):1;fpSet(SELE.K,T);changed(true);selWinRender();});};}
{const _c=fpCode;fpCode=function(v,T){const r=_c.apply(this,arguments);if(v==='f0:all'&&r)delete r.k;return r;};}
});
