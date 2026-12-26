'use strict';
/* ==== 大型ブロックの「サビと劣化」と、角を引っぱる操作（作者の指示 2026-12-26「質感ブロックからサビや劣化を取り除いて、別で追加するようにする。引っ張る系の操作を全ての角で行えるようにする」） ====
   サビと劣化：CFG.bk の wr＝[サビ, 塗装のはげ・欠け, 雨だれ]（どれも0〜3。無ければきれい）。見た目（材質）はきれいな形だけにし、ここで選んだ分を上に重ねる。描くのは js/block-gl.js（三角形は増えない）。
   角：CFG.bk の cp＝8つの角の［横, 縦, 厚み］へ動かした長さ（m）。0〜3＝先の面の左下・右下・右上・左上、4〜7＝根元の同じ順。裏返し（f）の前の向きなので、左右対称の相手は鏡写しになる。
   起動の組み立てで使うので、bk-edge.js のすぐ後・start.js より前に読む */
const bkWk=B=>B.wr?16*((B.wr[0]&3)+4*(B.wr[1]&3)+16*(B.wr[2]&3)):0;
const BWRN=['サビ','塗装のはげ・欠け','雨だれ・ほこり'],BWRL=['なし','少し','ふつう','ひどい'];
const wrRows=(w,at)=>BWRN.map((n,i)=>'<div style="flex-basis:100%;font-size:13px;margin:3px 2px 0">'+n+'</div>'+BWRL.map((t,l)=>`<button class="it${((w||[])[i]|0)===l?' on':''}" data-${at}="${i},${l}" style="min-width:58px">${t}</button>`).join('')).join('');
const wrSet=(w,i,l)=>{const a=[0,1,2].map(k=>(w||[])[k]|0);a[i]=l;return a.some(v=>v)?a:null;};

/* ---- ねじれた面を三角に分ける：角を引っぱると四角い面が平らでなくなり、材質が浮いたり沈んだりするため ---- */
function bkFlat(L,P){const o=[];for(const f of L){const n=f.q.length;if(n<4){o.push(f);continue;}const W_=f.q.map(P);let N=[0,0,0];for(let i=1;i<n-1;i++)N=v3.add(N,v3.cross(v3.sub(W_[i],W_[0]),v3.sub(W_[i+1],W_[0])));const l=Math.hypot(...N);
    if(l<1e-9||W_.every(p=>Math.abs(v3.dot(N,v3.sub(p,W_[0])))/l<.0015)){o.push(f);continue;}
    const mid=Q=>Q.reduce((s,p)=>v3.add(s,v3.mul(p,1/Q.length)),[0,0,0]),d=v3.sub(f.r,mid(f.q));for(const Q of bkeTri(f.q))for(let i=1;i<Q.length-1;i++){const q=[Q[0],Q[i],Q[i+1]];o.push(Object.assign({},f,{q,r:v3.add(mid(q),d)}));}}return o;}

/* ---- 角を引っぱる ---- */
const BKCN={on:false,sel:new Set([2]),st:.25,drag:null},CPUV=[[0,0],[1,0],[1,1],[0,1]];
const cpGet=B=>[0,1,2,3,4,5,6,7].map(q=>{const c=((B.cp||[])[q]||[0,0,0]).slice();if(q<4&&B.pc)c[2]+=B.pc[q]||0;return c;});
// 角 q を軸 ax（0 横・1 縦・2 厚み）へ v（m）にする。向かいの角を越えない所まで
function cpPut(B,C){C=C.map((c,q)=>{const s=[CPUV[q&3][0]?1:-1,CPUV[q&3][1]?1:-1,q<4?1:-1];return c.map((v,a)=>{const D=Math.max(.25,[B.a,B.b,B.h][a]*.9),z=clamp(v*s[a],-D,4)*s[a];return Math.round(z*1000)/1000||0;});});delete B.pc;if(C.some(c=>c.some(v=>v)))B.cp=C.map(c=>c.some(v=>v)?c:0);else delete B.cp;}
// 画面での呼び名（外から見た上下左右）に合わせた、ブロックの中の向き。r＝右、u＝上（屋根では前）
function cpDir(K){const D=[[0,-1],[1,0],[0,1],[-1,0]],f=(x,y)=>{const i=[4,5,6,7].find(i=>K.P[i][0]===x&&K.P[i][1]===y);return i?D[i-4]:[x,y];};return{r:f(1,0),u:f(0,1)};}
const cpName=(K,q)=>(q<4?'先の':'根元の')+K.nm(q&3);
function cpHtml(B){const K=bkeLab(B),C=cpGet(B),br='<div style="flex-basis:100%;height:0"></div>',hd=t=>`<div style="flex-basis:100%;font-size:13px;margin:3px 2px 0">${t}</div>`,b=(id,n,sm,on)=>`<button class="it${on?' on':''}" data-cq="${id}" style="min-width:66px">${n}${sm!=null?`<small>${sm}</small>`:''}</button>`;
  const c=(g,x,y)=>{const q=K.at(0,x,y)+g*4,l=Math.hypot(...C[q]);return b('s'+q,K.nm(q&3),l?fmtm(Math.round(l*100)/100).replace('+','')+' 動かした':'そのまま',BKCN.sel.has(q));},T=K.T,A=g=>c(g,-1,1)+c(g,1,1)+br+c(g,-1,-1)+c(g,1,-1);
  return'<div class="ahd">角を引っぱる（8つの角のどれでも）</div>'+b('on','つまみを画面に出す',BKCN.on?'出しています：引いて動かす':'角の丸を指で引けます',BKCN.on)+hd('① 角を選ぶ（いくつでも）。先の面の4つ')+A(0)+hd('根元の面の4つ')+A(1)+hd('まとめて選ぶ')+b('g0','先の4つ')+b('g1','根元の4つ')+b('gt',T[0]+'の4つ')+b('gb',T[1]+'の4つ')+b('gl','左の4つ')+b('gr','右の4つ')+b('ga','全部')+b('gn','選ぶのをやめる')
    +hd('② 1回の長さ')+[.01,.05,.25,1].map(v=>b('l'+v,v<1?Math.round(v*100)+'cm':v+'m',null,BKCN.st===v)).join('')+hd('③ 引っぱる向き（選んだ角 '+BKCN.sel.size+'か所）')+b('m0,1','外へ','外の面のほう')+b('m0,-1','内へ','車体のほう')+br+b('m1,-1','左へ')+b('m1,1','右へ')+b('m2,1',T[0]+'へ')+b('m2,-1',T[1]+'へ')+br+b('e1','広げる','角ごとに外側へ')+b('e-1','すぼめる','角ごとに内側へ')+br+b('x','↺ 選んだ角を最初に')+b('X','↺ 全部の角を最初に');}
function cpKey(k){const B=selbB();if(!B)return;const K=bkeLab(B),c=k[0],x=k.slice(1),re=()=>{selWinRender();cpDots();};
  if(k==='on'){BKCN.on=!BKCN.on;re();return;}
  if(c==='s'){const q=+x;BKCN.sel.has(q)?BKCN.sel.delete(q):BKCN.sel.add(q);re();return;}
  if(c==='g'){const p=q=>K.P[q&3];BKCN.sel=new Set([0,1,2,3,4,5,6,7].filter(q=>x==='0'?q<4:x==='1'?q>3:x==='t'?p(q)[1]>0:x==='b'?p(q)[1]<0:x==='l'?p(q)[0]<0:x==='r'?p(q)[0]>0:x==='a'));re();return;}
  if(c==='l'){BKCN.st=+x;re();return;}
  if(k!=='X'&&!BKCN.sel.size){toast('先に、引っぱる角を選んでください');return;}
  const D=cpDir(K);selbEdit(B=>{const C=cpGet(B);for(let q=0;q<8;q++){if(k==='X')C[q]=[0,0,0];else if(!BKCN.sel.has(q))continue;else if(c==='x')C[q]=[0,0,0];
      else if(c==='e'){const s=+x*BKCN.st;C[q][0]+=(CPUV[q&3][0]?1:-1)*s;C[q][1]+=(CPUV[q&3][1]?1:-1)*s;}
      else{const [a,s]=x.split(',').map(Number),v=s*BKCN.st;if(!a)C[q][2]+=v;else{const d=a===1?D.r:D.u;C[q][0]+=d[0]*v;C[q][1]+=d[1]*v;}}}cpPut(B,C);});showSel();cpDots();}

/* ---- 画面のつまみ：8つの角に丸を出し、指で引く。引いた向きに一番近い軸（横・縦・厚み）だけに動く。どちらとも取れるときは、画面で長く見えている軸を選ぶ。動いている間は、向きと長さを出す ---- */
let CPD=null,cpHint=()=>false; // 組み立ての画面で「大きさ」を選んでいる間も出す（build-pad.js が入れる）
const cpShow=()=>editMode==='ext'&&!DRIVE.on&&tool==='select'&&!!selbB()&&(BKCN.on||cpHint());
const cpAt=(M,q)=>projPt(vtx(M([CPUV[q&3][0],CPUV[q&3][1],q<4?1:0])));
// 指の下に丸が重なっているときは、一番近い丸。同じくらいなら手前の角
function cpNear(x,y,q0){const M=bkMap(selbB());let b=q0,bd=1e9;for(let q=0;q<8;q++){const p=cpAt(M,q);if(!p)continue;const w=M([CPUV[q&3][0],CPUV[q&3][1],q<4?1:0]),d=Math.hypot(p[0]-x,p[1]-y);if(d>26)continue;const s=d+Math.hypot(w[0]-eye[0],w[1]-eye[1],w[2]-eye[2])*4;if(s<bd){bd=s;b=q;}}return b;}
function cpDots(){const on=cpShow();if(!CPD){if(!on)return;CPD=document.createElement('div');CPD.id='cpDots';CPD.innerHTML=[0,1,2,3,4,5,6,7].map(q=>`<button data-q="${q}"></button>`).join('')+'<b></b>';document.body.append(CPD);
    document.head.append(Object.assign(document.createElement('style'),{textContent:'#cpDots{position:fixed;left:0;top:0;z-index:3}#cpDots button{position:absolute;left:-22px;top:-22px;width:44px;height:44px;padding:0;border:0;background:none;touch-action:none;-webkit-touch-callout:none;cursor:grab}#cpDots button::after{content:"";position:absolute;left:12px;top:12px;width:16px;height:16px;border-radius:50%;background:#1b1917;border:2px solid #f1e6d4}#cpDots b{position:absolute;left:0;top:0;display:none;white-space:nowrap;font-size:15px;padding:6px 10px;background:#1b1917;color:#f1e6d4;border:1px solid #5b5145;border-radius:6px;pointer-events:none}#cpDots .rt::after{border-radius:3px}#cpDots .on::after{background:var(--ac);border-color:#1b1917}'}));
    CPD.querySelectorAll('button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(BKCN.drag)return;try{b.setPointerCapture(e.pointerId);}catch(_){}BKCN.drag={q:cpNear(e.clientX,e.clientY,+b.dataset.q),id:e.pointerId,x:e.clientX,y:e.clientY,ax:-1,n:0};};
      b.onpointermove=e=>{const g=BKCN.drag;if(g&&g.id===e.pointerId)cpDrag(g,e.clientX-g.x,e.clientY-g.y);};
      b.onpointerup=b.onpointercancel=e=>{const g=BKCN.drag;if(!g||g.id!==e.pointerId)return;BKCN.drag=null;CPD.querySelector('b').style.display='';if(g.ax<0&&e.type==='pointerup'){BKCN.sel.has(g.q)?BKCN.sel.delete(g.q):BKCN.sel.add(g.q);}showSel();selWinRender();cpDots();};});}
  CPD.style.display=on?'':'none';if(!on)return;const B=selbB(),M=bkMap(B),K=bkeLab(B);CPD.querySelectorAll('button').forEach((b,q)=>{const p=cpAt(M,q);b.style.display=p?'':'none';if(!p)return;b.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;const c=(q>3?'rt ':'')+(BKCN.sel.has(q)?'on':'');if(b.className!==c)b.className=c;const n=cpName(K,q)+'の角を引っぱる';if(b.getAttribute('aria-label')!==n)b.setAttribute('aria-label',n);});}
function cpDrag(g,dx,dy){const B=selbB();if(!B)return;
  if(g.ax<0){if(Math.hypot(dx,dy)<8)return;if(!editable()){toast('改造は都市の中でだけできます');BKCN.drag=null;return;}
    const M=bkMap(B),u=[CPUV[g.q&3][0],CPUV[g.q&3][1],g.q<4?1:0],p0=projPt(vtx(M(u)));if(!p0)return;const n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t)).map(x=>B.f?-x:x),W0=M(u);const f0=Math.max(...[t,v,n].map(d=>{const p=projPt(vtx(v3.add(W0,v3.mul(d,.1))));return p?Math.hypot(p[0]-p0[0],p[1]-p0[1])*10:1;}));let best=.2;
    [t,v,n].forEach((d,a)=>{const p=projPt(vtx(v3.add(W0,v3.mul(d,.1))));if(!p)return;const e=[(p[0]-p0[0])*10,(p[1]-p0[1])*10],l=Math.hypot(...e);if(l<12)return;const cs=Math.abs(e[0]*dx+e[1]*dy)/l/Math.hypot(dx,dy),c=cs*Math.pow(l/f0,.35);if(cs>.35&&c>best){best=c;g.ax=a;g.e=e;g.l2=l*l;}});if(g.ax<0)return;
    bk0(B);pushHist();g.C=cpGet(B);g.S=BKCN.sel.has(g.q)?[...BKCN.sel]:[g.q];}
  const st=BKCN.st>.05?.05:BKCN.st,d=Math.round((g.e[0]*dx+g.e[1]*dy)/g.l2/st)*st;if(d===g.d)return;g.d=d;const C=g.C.map(c=>c.slice());for(const q of g.S)C[q][g.ax]+=d;cpPut(B,C);if(SELB.m!=null&&CFG.bk[SELB.m]){const id=CFG.bk[SELB.m].id;CFG.bk[SELB.m]=bkMirror(B);CFG.bk[SELB.m].id=id;}changed(true);cpDots();
  const K=bkeLab(B),D=cpDir(K),c=C[g.q],l=g.d,n=g.ax===2?(l>0?'外へ':'内へ'):Math.abs(D.r[g.ax])?(l*D.r[g.ax]>0?'右へ':'左へ'):K.T[l*D.u[g.ax]>0?0:1]+'へ',e=CPD.querySelector('b'),p=cpAt(bkMap(B),g.q);e.textContent=n+' '+Math.round(Math.abs(l)*100)+'cm';e.style.display='block';if(p)e.style.transform=`translate(${p[0]-40}px,${p[1]-70}px)`;}
afterLoad(()=>{const f=()=>{if(CPD||cpShow())cpDots();requestAnimationFrame(f);};requestAnimationFrame(f);});

/* ---- 小窓 ---- */
{const _h=selWinHtml;selWinHtml=function(){let h=_h.apply(this,arguments);const B=selbB();if(!B)return h;const i=h.indexOf('<button class="it" data-sx="b0k"'),j=i<0?-1:h.indexOf('</button>',i)+9;if(i<0)return h;
  return h.slice(0,j)+'<div class="ahd">サビと劣化（見た目の上に重ねる）</div>'+wrRows(B.wr,'wr')+'<div style="flex-basis:100%;height:0"></div><button class="it" data-wr="all">全部のブロックを<small>これと同じに</small></button><button class="it" data-wr="off">きれいにする<small>このブロック</small></button>'+h.slice(j);};}
{const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);
  ab.querySelectorAll('[data-cq]').forEach(b=>b.onclick=e=>{e.stopPropagation();cpKey(b.dataset.cq);});
  ab.querySelectorAll('[data-wr]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.wr,put=(B,w)=>{if(w)B.wr=w.slice();else delete B.wr;},B0=selbB();if(!B0)return;
    if(v==='all'){selbEdit(B=>{for(const q of CFG.bk)if(q)put(q,B.wr);},'全部のブロックを、同じサビと劣化にしました');showSel();return;}
    selbEdit(B=>put(B,v==='off'?null:wrSet(B.wr,...v.split(',').map(Number))));showSel();});return r;};}
// これから貼るブロックの設定
{const _e=EXTTABS['ブロック'];EXTTABS['ブロック']=function(){const h=_e.apply(this,arguments),m=SEP('細部（いくつでも）'),i=h.indexOf(m);return i<0?h:h.slice(0,i)+SEP('サビと劣化')+wrRows(BKS.wr,'bkwr')+h.slice(i);};}
{const _p=buildPalette;buildPalette=function(){const r=_p.apply(this,arguments);document.querySelectorAll('[data-bkwr]').forEach(b=>b.addEventListener('click',()=>{BKS.wr=wrSet(BKS.wr,...b.dataset.bkwr.split(',').map(Number));buildPalette();}));return r;};}
