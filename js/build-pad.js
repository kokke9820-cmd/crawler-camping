'use strict';
/* ==== 車両と家の組み立て画面（作者の選択 2026-12-25：配置案2「両手の親指で動かす」） ====
   ・左の親指：十字。矢印は、いま見えている向きへ回る＝押した方へ動く。高さだけは縦の2つに分ける。「動かす・回す・大きさ」を切り替える
   ・「大きさ」の右の小さいアイコン（#bpAl）：そろえる。左右・前後の中央、垂直、水平を、名前の場所に横一列で出す（作者の選択 2026-12-26「案1」）
   ・十字の上の左端（#bpMi）：左右対称に置くかの切り替え（作者の指示 2026-12-29・2027-01-01）。全部の分類でここだけ
   ・右の親指：形と色。「細かく」の中の「形と色」を直に開く近道。何も選んでいないときは、分類の設定を直に開く
   ・左のふちの小窓（#bpE）：戻す・やり直す・選択・複製・撤去。いつも出しておく（作者の選択 2026-12-26「案3」）。何も選んでいないとき、撤去＝押した物を外す
   ・「選択」の横（#bpSm）：選択を押すと出る。押すたびに「個別」と「範囲」が替わる（作者の指示 2026-12-29）。範囲の間は、指で引くと囲む。付ける・撤去を始めると消えて、個別に戻る
   ・右端：部品の棚（#pal）。分類の列の中に、開いている分類の小さい分類が並ぶ。縦長の画面では、いちばん下に出る引き出しで、十字はその上（作者の指示 2026-12-26）
   ・上：≡・名前・外側と室内・走らせる。ほかの物は「≡」の中。階と視点は左上の2つのボタンから開く
   動かす・回す・大きさは、新しく作らず、今までの小窓のボタンと同じ処理（selWinBind・freeMove・freeScale など）を呼ぶ＝左右対称・元に戻す・置けない理由がそのまま効く。
   細かい操作は、何も選んでいないときの「車高」と「分類の設定」（大きさ・屋根の傾き・灯りの色・塗装 など）も含めて、全部「細かく」の中（作者の指示 2026-12-29「細かい操作を全て細かくに移せ」）。前の小窓（#adjWin）は、この画面では出さない。中身（#adjBody）を catDraw が「細かく」の枠へ移して見せる。細かい直し（数字で・幅や高さ・各部の回転・最初に戻す など）は、十字の上の「細かく」（#bpFi）を押すと開く一覧（#bpFw）にまとめる（作者の選択 2026-12-26「案3」）。
   画面の言葉は build-words.js（BWORD）でそろえる。
   種類を足すとき：cenKind() の答え（item・fx・gear・edge・bk・bs）のどれかに入れば、そのまま動く。 ==== */
const BPAD={on:false,md:'move',win:false,fi:'',cf:'all',st:{item:'c',gear:'c',edge:'c',part:.25,fx:.25,bs:.25,bk:.25},rot:15,sc:.05,lv:false,vw:false,al:false,hide:false,ask:false,k:''};
afterLoad(()=>{
  const $=id=>document.getElementById(id),D2R=Math.PI/180,pal=$('pal'),top=$('top'),mk=(t,p,h)=>{const e=document.createElement(t);Object.assign(e,p||{});if(h!=null)e.innerHTML=h;return e;};
  const NOED='改造は都市の中でだけできます';
  /* ---- 選んだ物を動かす・回す・大きさ ---- */
  // 今までの小窓のボタンと同じ処理を、番号（data-sx など）で呼ぶ
  const press=(a,v)=>{const b=mk('div'),e=mk('button');e.setAttribute(a,v);b.append(e);selWinBind(b);if(e.onclick)e.click();};
  /* 「細かく」を、選んである全部に効かせる（作者の指示 2026-12-29「複数選択で全てのタイヤに影響を与えようとしてるのに個別に選べと出るのをやめて全てに効くようにしろ」）。
     出すのは最後に選んだ1つの設定で、押したボタンと同じ物（data- の印が同じ）を、選んである1つずつの設定の中から探して押す。無い物はそのまま。「戻す」は1回分 */
  const multi=()=>!MSEL.in&&(MSEL.on()||cenKind()==='item'&&selSet.size>1);
  function all(f){if(!multi())return f();const g=()=>{if(cenKind()!=='item'||selSet.size<2)return f();const S=[...selSet],D=new Set();try{for(const id of S){const o=items.find(o=>o.id===id);if(!o||D.has(id))continue;/* 左右の組は片方だけ */for(const m of symMates([o]))D.add(m.id);selSet=new Set([id]);f();}}finally{selSet=new Set(S);}};
    (MSEL.on()?MSEL.run:MSEL.only)(g);selWinRender();}
  const lead1=f=>{if(cenKind()!=='item'||selSet.size<2)return f();const S=selSet;selSet=new Set([[...S].pop()]);try{return f();}finally{selSet=S;}};
  const bsig=b=>b.id?'#'+b.id:[...b.attributes].filter(a=>/^data-(?!keep)/.test(a.name)).map(a=>a.name+'='+a.value).join('|');
  const again=(s,v)=>()=>{const d=mk('div',null,selWinHtml());selWinBind(d);const b=[...d.querySelectorAll('button,input,select')].find(e=>bsig(e)===s);if(!b||b.disabled)return;if(v==null){b.click();return;}if(b.type==='checkbox')b.checked=v;else b.value=v;for(const t of['input','change'])b.dispatchEvent(new Event(t,{bubbles:true}));};
  {const _h=selWinHtml;selWinHtml=function(){return BPAD.on&&BPAD.fi&&!MSEL.in?lead1(()=>_h.apply(this,arguments)):_h.apply(this,arguments);};}
  const withStep=(d,f)=>{const s=SELSTEP;SELSTEP=d;try{return f();}finally{SELSTEP=s;}};
  const its=()=>items.filter(o=>selSet.has(o.id));
  const one=()=>{const a=its();return a.length===1?a[0]:null;};
  const isWin=()=>{const v=seldV();return!!v&&v.t==='window';};
  const bsQ=()=>selwS()?SELW.q:selsOn()?SELS.q:null;
  // d：0＝前へ 1＝上へ 2＝右へ。n：動かす長さ（m。向きは正負）または 'c'＝1マス（s が向き）
  function move(d,s,n){if(MSEL.on())return MSEL.run(()=>move(d,s,n));const k=cenKind();if(!k)return;if(MSEL.in&&n==='c'&&!['item','gear','edge'].includes(k))n=1;const c=n==='c';if(c&&d===1){if(k==='item')return press('data-sx','hy:'+s*.25);n=.25;}
    if(c){const p=d===0?s+',0':'0,'+s;if(n==='c')return press('data-sx',{item:'g:',gear:'gm:',edge:'d:'}[k]+p);}
    const m=Math.abs(n);withStep(m,()=>{
      if(k==='item')d===1?press('data-sx','hy:'+s*m):press('data-sx',d===0?`f:${s},0,0`:`f:0,0,${s}`);
      else if(k==='bk')press('data-sx',`fv:${d},${d===1?s:s*FRONT}`);
      else if(k==='bs'){if(SNP.free)freeMove(d,d===1?s*m:s*m*FRONT);else face(d,s);}
      else if(k==='edge'&&isWin()){const along=parseKey(SELD.key)[2]===0?2:0;if(d===1)press('data-sx','dy:'+s);else if(d===along)press('data-sx','do:'+s);else toast('窓は、壁に沿った向きへ動かせます。「1マス」にすると、となりの壁へも動きます');}
      else press('data-sx',`ff:${d},${s}`);});}
  // 「自由に動かす」がオフのとき：面に沿った3つの向きのうち、いちばん近い向きへ
  function face(d,s){const w=BSW.find(x=>x.q===bsQ()),wl=SELS&&SELS.wall,N=w?w.N:wl&&(wl.cf||wl.h||{}).n||[0,0,1],A=bsAxes(N),V=dirV(d),c=[A.a1,A.a2,A.N].map(a=>v3.dot(a,V)),i=[0,1,2].sort((a,b)=>Math.abs(c[b])-Math.abs(c[a]))[0],g=(c[i]>0?1:-1)*s;
    if(i<2)atMove(i,g);else bsFineEdit(bsQ(),(t,sg)=>bsFineSet(t,sg,'fo',2,g*SELSTEP));}
  const dirV=d=>d===0?[FRONT,0,0]:d===1?[0,1,0]:[0,0,FRONT];
  // 角度3つ [水平,前後,左右] と、車両の向きで見た回す行列の行き来（家具・fx の物と同じ順番）
  const rM=r=>M4.mul(M4.rx(FRONT*(r[2]||0)*D2R),M4.mul(M4.rz(-FRONT*(r[1]||0)*D2R),M4.ry((r[0]||0)*D2R)));
  const r5=v=>Math.round(v*1e5)/1e5;// 回すたびに角度がずれていかない細かさ
  const deg=v=>{v=r3(v/D2R);if(v<=-180)v+=360;return Math.abs(v)<.002?0:v;};
  const mR=M=>{const x=m4dir(M,[1,0,0]),y=m4dir(M,[0,1,0]),z=m4dir(M,[0,0,1]);if(Math.abs(y[0])>.99999)return[deg(Math.atan2(-x[2],z[2])),deg(FRONT*(y[0]>0?1:-1)*Math.PI/2),0];
    return[deg(Math.atan2(z[0],x[0])),deg(FRONT*Math.asin(clamp(y[0],-1,1))),deg(FRONT*Math.atan2(y[2],y[1]))];};
  const cols=(a,b,c)=>{const m=M4.id();for(let i=0;i<3;i++){m[i]=a[i];m[4+i]=b[i];m[8+i]=c[i];}return m;},inv=M=>{const m=M4.id();for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[i*4+j]=M[j*4+i];return m;};
  const bkB=(n,t)=>{n=norm(n);t=norm(t);return cols(n,t,norm(v3.cross(n,t)));};
  const gearT=()=>SELG.kind==='track'?(selgT()||{}).fx:(()=>{const S=SELG.kind==='arm'?armSelP():selgP();return S&&S.P[S.k].fx;})();
  const bsC=(s,A)=>{const rt=s.rt||[0,0,0];return M4.mul(m4ax(A.a2,rt[1]*D2R),M4.mul(m4ax(A.a1,rt[2]*D2R),m4ax(A.N,(isWpnS(s)?s.a||0:rt[0])*D2R)));};
  function getR(){const k=cenKind();if(k==='item'){const o=one();return o&&!ITEMS[o.t].turn?rM([o.ry,o.tf,o.ts]):null;}
    if(k==='fx')return rM((fpT(SELE.K)||{}).r||[]);if(k==='gear')return rM((gearT()||{}).r||[]);if(k==='edge')return isWin()?null:rM((seldV().fx||{}).r||[]);
    if(k==='bk'){const B=selbB(),Z=B._0||B;return M4.mul(bkB(B.n,B.t),inv(bkB(Z.n,Z.t)));}
    if(k==='bs'){const q=bsQ(),s=q!=null&&CFG.bs[q],w=s&&BSW.find(x=>x.q===q);return w?bsC(s,bsAxes(w.N)):M4.id();}return null;}
  const mirR=(r,m)=>m?[-r[0]||0,r[1],-r[2]||0]:r.slice();
  // 角度を入れた部品の覚え（T）を返す。mir＝左右対称の相手
  const putR=(T,r,mir)=>{T=JSON.parse(JSON.stringify(T||{}));T.r=mirR(r,mir);return fpClean(T);};
  function turn(T){const k=cenKind(),R=getR();if(!editable()){toast(NOED);return;}if(!R){toast(isWin()?'窓は、壁と同じ向きのままです':'まとめて選んでいるときは、水平回転だけできます');return;}
    if(k==='item'){const o=one(),r=mR(M4.mul(T,R));pushHist();[['ry',0],['tf',1],['ts',2]].forEach(([f,i])=>{if(r[i])o[f]=r[i];else delete o[f];});changed(true);}
    else if(k==='fx'){const r=mR(M4.mul(T,R)),K=SELE.K,m=fpMate(K);pushHist();for(const q of[K,m])if(q)fpSet(q,putR(fpT(q),r,q===m)||{});changed(true);selWinRender();}
    else if(k==='gear'){const r=mR(M4.mul(T,R)),f=(p,m)=>{const t=putR(p.fx,r,m);if(t)p.fx=t;else delete p.fx;};if(SELG.kind==='track'){const t=selgT(),m=t&&trkMate(t);if(t)selgEdit(()=>{f(t,false);if(m)f(m,true);},'');}else selgSet((p,m)=>f(p,m),'');}
    else if(k==='edge'){const r=mR(M4.mul(T,R)),mt=seldMate(SELD.k,SELD.key);seldDo(()=>{for(const q of[SELD.key,mt])if(q){const o=Object.assign({},EDG[SELD.k].get(q)),t=putR(o.fx,r,q===mt);if(t)o.fx=t;else delete o.fx;EDG[SELD.k].set(q,o);}return'';},'');}
    else if(k==='bk')selbEdit(B=>{const n=norm(B.n),h=(B.h||0)/2,c=v3.add(B.o,v3.mul(n,h)),n2=norm(m4dir(T,n));B.t=norm(m4dir(T,norm(B.t))).map(r5);B.n=n2.map(r5);B.o=v3.sub(c,v3.mul(n2,h)).map(r3);});
    else if(k==='bs'){if(SELS&&SELS.wall){if(!selsConvert())return;history.pop();changed(true);}const q=bsQ(),s=CFG.bs[q],w=BSW.find(x=>x.q===q);if(!s||!w)return;const A=bsAxes(w.N),Q=M4.mul(T,bsC(s,A)),E=[A.N,A.a1,A.a2],m=(i,j)=>v3.dot(E[i],m4dir(Q,E[j])),gl=Math.abs(m(2,0))>.99999,b=Math.asin(clamp(-m(2,0),-1,1)),a=gl?0:Math.atan2(m(2,1),m(2,2)),c=gl?Math.atan2(-m(0,1),m(1,1)):Math.atan2(m(1,0),m(0,0)),nr=[deg(a),deg(c),deg(b)];
      bsFineEdit(q,(t,sg)=>{if(sg<0)return;const v=nr.slice();if(isWpnS(t)){if(v[0])t.a=v[0];else delete t.a;v[0]=0;}t.rt=v;});showSel();}}
  // 回転は3つ（作者の指示 2026-12-26）：水平回転＝上から見て回す、縦回転＝前後へ起こす・倒す、横回転＝左右へ倒す。向きは、部品のある所から見た車両の前後左右。d：0＝縦回転 1＝水平回転 2＝横回転。a＝度（正＝前へ・右回り・右へ）
  function rot(d,a){if(MSEL.on())return MSEL.run(()=>rot(d,a));const k=cenKind();if(!k)return;const A=its();if(k==='item'&&A.length>1&&d!==1)return all(()=>rot(d,a));
    if(k==='item'&&d===1){if(Math.abs(a)===90)return press('data-sx',A.every(o=>ITEMS[o.t].turn)?'ya:'+(a>0?18:6):'rot:'+(a>0?1:-1));
      if(A.some(o=>ITEMS[o.t].turn))return press('data-sx','ya:'+((24-Math.sign(a)*Math.max(1,Math.round(Math.abs(a)/15)))%24));if(A.length>1)return press('data-sx','ry:'+(-a));}
    if(k==='item'&&A.length===1&&ITEMS[A[0].t].turn){toast('この装置は、水平回転だけできます');return;}
    turn(d===0?M4.rz(-FRONT*a*D2R):d===2?M4.rx(FRONT*a*D2R):M4.ry(-a*D2R));}
  // 武器と腕は、倍率で威力と重さが変わる。変えたらその場で知らせる（作者の決定 2026-12-31。文は js/recoil.js の szTxt）
  function size(d){size0(d);if(MSEL.on())return;const k=cenKind(),t=k==='bs'?szTxt(selwS()):k==='item'?szTxt(its()[0]):k==='gear'&&SELG.kind==='arm'?mlTxt(armCfg().P.find(p=>p.i===SELG.i&&p.j===SELG.j)):'';if(t)toast(t);}
  function size0(d){if(MSEL.on())return MSEL.run(()=>size0(d));const k=cenKind();if(!k)return;if(k==='bs'||k==='bk')return freeScale(d);if(isWin()){toast('窓の大きさは、棚から別の窓を選んで変えます');return;}press('data-sx',k==='item'?'sc:'+(d==null?'r':d):d==null?'f0:s':'fs:'+d);}
  function getS(){const k=cenKind();if(k==='item'){const a=its();return a.length?a[0].sc||1:null;}if(k==='bk')return selbB().zr||1;if(k==='bs'){const q=bsQ();return q!=null&&CFG.bs[q]?CFG.bs[q].sc||1:1;}const T=k==='fx'?fpT(SELE.K):k==='gear'?gearT():k==='edge'&&!isWin()?seldV().fx:null;return k==='edge'&&isWin()?null:(T||{}).s||1;}
  // 場所 [前後,高さ,左右]。abs＝車体の真ん中と地面から、そうでなければ最初の場所から
  function getP(){const k=cenKind();if(k==='item'){const o=its()[0];return o&&{v:[(o.ox||0)*FRONT,o.oy||0,(o.oz||0)*FRONT],n:'マスからのずれ'};}
    if(k==='bs'){const w=BSW.find(x=>x.q===bsQ()),s=w&&CFG.bs[w.q];if(!w)return null;const M=bsFineM(s,w.P,w.N),P=M?m4pt(M,w.P):w.P;return{v:[P[0]*FRONT,P[1],P[2]*FRONT],n:'車体の中央・地面から',abs:1};}
    if(k==='bk'){const B=selbB(),o=v3.add(B.o,v3.mul(norm(B.n),(B.h||0)/2));/* ブロックの真ん中。大きさや向きを変えても、場所の数字は変わらない */return{v:[o[0]*FRONT,o[1],o[2]*FRONT],n:'車体の中央・床から',abs:1};}
    if(k==='edge'&&isWin()){const v=seldV(),a=parseKey(SELD.key)[2]===0?2:0,r=[null,v.oy||0,null];r[a]=(v.ox||0)*FRONT;return{v:r,n:'マスからのずれ'};}
    const T=k==='fx'?fpT(SELE.K):k==='gear'?gearT():k==='edge'?seldV().fx:null,o=(T||{}).o||[0,0,0];return{v:[o[0]*FRONT,o[1],o[2]*FRONT],n:'最初の場所から'};}
  // 選んだ物の真ん中（矢印の向きを決める所）
  function mid(){const k=cenKind();try{if(k==='item'){const o=its()[0],q=fp(o);return[o.i+q[0]/2-L/2+(o.ox||0),lvY(o.lv||0)+.4,o.j+q[1]/2-W/2+(o.oz||0)];}if(k==='bs'){const w=BSW.find(x=>x.q===bsQ());if(w)return w.P;}if(k==='bk'){const c=bkW(selbB().o);if(c&&isFinite(c[0]))return c;}
      if(k==='fx'){const b=cenBox(SELE.K);if(b)return fpMid(b);}if(k==='edge'){const [i,j]=parseKey(SELD.key);return[i+.5-L/2,lvY(SELD.k)+1,j+.5-W/2];}}catch(e){}return[0,FY+1,0];}
  /* ---- 十字の矢印：いまのカメラで見た向きへ回す ---- */
  const DR=[['前',0,1],['右',2,1],['後ろ',0,-1],['左',2,-1]],MINA=54;
  function angles(P=mid()){const a=projPt(vtx(P));if(!a)return null;const A=DR.map(([,d,s],n)=>{const b=projPt(vtx(v3.add(P,v3.mul(dirV(d),s*.4))));if(!b)return n*90;return Math.atan2(b[1]-a[1],b[0]-a[0])/D2R;});
    // 近すぎる矢印どうしは、指で押し分けられるだけ離す（並ぶ順番は変えない）
    const B=A.slice(),o=[0,1,2,3].sort((x,y)=>A[x]-A[y]);for(let t=0;t<40;t++){let mv=false;for(let i=0;i<4;i++){const x=o[i],y=o[(i+1)%4],g=B[y]-B[x]+(i===3?360:0);if(g<MINA-.1){const h=(MINA-g)/2;B[x]-=h;B[y]+=h;mv=true;}}if(!mv)break;}return{A,B};}
  const ARW='<svg viewBox="-14 -14 28 28" aria-hidden="true"><path d="M9 0-5-12V12Z"/></svg>';
  // 倒す向きの矢印は曲げて、動かす矢印と見分けられるようにする
  const ARC='<svg viewBox="-14 -14 28 28" aria-hidden="true"><path d="M-11 9C-10-3-3-8 3-6L4-12 13-1 2 6 2 0C-2-1-5 3-5 10Z"/></svg>';
  /* ---- 部品 ---- */
  const L_=mk('div',{id:'bpL',className:'panel'},`<div id="bpT"><button id="bpMi" aria-label="左右対称に置く" title="左右対称に置く"></button><div id="bpH"><b></b><span></span><div id="bpA"><button data-a="turn">向きを変える</button><button data-a="stop">やめる</button></div></div></div>
<div id="bpM"><span class="bps"><button data-md="move">動かす</button><button data-md="rot">回転</button><button data-md="size">大きさ</button></span><button id="bpAl" aria-label="中央・垂直・水平にそろえる" title="中央・垂直・水平にそろえる"></button><button id="bpFi" aria-label="細かい直し" title="細かい直し"></button><button id="bpPal">部品</button></div>
<div id="bpP"><div id="bpX">${DR.map((d,n)=>`<button class="bpd" data-d="${n}" aria-label="${d[0]}へ"><i></i><b>${d[0]}</b></button>`).join('')}<button id="bpC" title="押すたびに、1回に動く長さが変わります"></button><button class="bpz" data-z="1">＋<small>大きく</small></button><button class="bpz" data-z="-1">－<small>小さく</small></button></div>
<div id="bpU"><button data-u="1"></button><button data-u="-1"></button></div></div>`);
  const R_=mk('div',{id:'bpR',className:'panel'},'<button id="bpLook">形と色</button>');
  const S_=mk('div',{id:'bpS'},'<button id="bpLv"></button><button id="bpVw">視点</button><button id="bpHide">隠す</button>');
  const E_=mk('div',{id:'bpE',className:'panel'},'<button id="bpSel">選択</button><button id="bpDup">複製</button><button id="bpDel">撤去</button><button id="bpSm"></button><div id="bpQ"><button data-rmv="both">左右とも</button><button data-rmv="one">これだけ</button></div>');
  document.body.append(L_,R_,S_,E_);
  const ic=(id,p,n)=>{const b=mk('button',{id,title:n},`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>${n}`);b.setAttribute('aria-label',n);return b;};
  /* ---- そろえる：ボタンの種類と働きは、今までの小窓の物（cenHtml）をそのまま使う＝種類を足せば、ここにも出る ---- */
  // 絵：真上から見た車両と、中央の線の上の荷／下げ振り（垂直）／水平器（水平）
  const ALC='<path class="f" d="M7 2h10v20H7z"/><path d="M4 4v16M20 4v16"/>',ALI={z:ALC+'<path class="k" d="M12 0v24"/><path class="c" d="M9 9h6v6H9z"/>',x:ALC+'<path class="k" d="M1 12h22"/><path class="c" d="M9 9h6v6H9z"/>',v:'<path d="M6 2h12M12 2v10"/><path class="s" d="M8.5 11h7v5L12 23l-3.5-7z"/>',h:'<path d="M1 6h22v12H1zM8 6v12M16 6v12"/><circle class="s" cx="12" cy="12" r="2.8"/>'},
    ALS=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ALI[k]}</svg>`,AW=mk('div',{id:'bpAw'});AW.setAttribute('role','group');AW.setAttribute('aria-label','そろえる');document.body.append(AW);
  $('bpAl').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ALC}<path class="k" d="M12 0v24M1 12h22"/><path class="c" d="M9 9h6v6H9z"/></svg><small>そろえる</small>`;
  // 「細かく」：スパナ。押すと、選んだ部品の細かい直しが名前付きで開く
  $('bpFi').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a6 6 0 0 0-6.6 7.8L3 16.2V21h4.8l5.4-5.4A6 6 0 0 0 21 9l-3.6 2.6-3.4-1.6-.6-3.6z"/></svg><small>細かく</small>';
  // 左右対称：十字の上の左端の小さいボタン。左右対称の切り替えは、全部の分類でここだけ（symSet・symOn）。絵は、真ん中の線の両側に同じ部品（オフは反対側が線だけ）
  const MI=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path class="k" d="M12 1v22"/><path class="c" d="M9 5v14H2v-6l4-8z"/><path class="${on?'c':'e'}" d="M15 5v14h7v-6l-4-8z"/></svg><small>左右対称</small>`;
  $('bpMi').onclick=()=>{if(!symTabOk()){toast(symKey()?'この分類の部品は、車両に1つだけ、または初めから左右に付きます':'ここでは使えません');return;}symSet(!symOn());draw();};
  function miDraw(){const b=$('bpMi'),ok=symTabOk(),on=ok&&symOn(),h=on?'1':'0';b.classList.toggle('on',on);b.classList.toggle('off',!ok);b.setAttribute('aria-pressed',on);if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=MI(on);}}
  document.body.append(mk('div',{id:'bpFw'},'<div class="bpfh"><button data-f="back" aria-label="一覧に戻る">◀ 一覧</button><b></b><button data-f="x" aria-label="閉じる">✕</button></div><div class="bpfb"></div>'));
  $('bpFw').querySelector('[data-f=back]').onclick=()=>{if(!cenKind()){BPAD.cf='menu';catDraw();return;}BPAD.fi='menu';selWinRender();};$('bpFw').querySelector('[data-f=x]').onclick=()=>{if(!cenKind()){BPAD.po=false;if(!catPaint())ADJ.open=ADJ.auto=false;adjSave();buildPalette();return;}fiSet('');selWinRender();draw();};
  $('bpFi').onclick=()=>{if(!cenKind()){if(!catOpen()&&!catList().length){need();return;}const o=!catOpen();BPAD.cf='menu';BPAD.al=false;if(catPaint())BPAD.po=o;else{ADJ.open=o;ADJ.auto=false;}adjSave();buildPalette();return;}fiSet(BPAD.fi?'':'menu');selWinRender();draw();};
  function alList(){if(!cenKind())return[];const d=mk('div',null,cenHtml());return[...d.querySelectorAll('[data-cen],[data-al],[data-sx^="fa:"]')].map(b=>{const c=b.dataset,sm=(b.querySelector('small')||{}).textContent||'';if(c.cen&&MSEL.on())return null;/* 中央は、全部が1か所に重なるので、1つのときだけ */
    if(c.cen){const z=c.cen.slice(-1)==='z',w=z?'左右':'前後',p=/屋根/.test(sm)?'屋根の':c.cen[0]==='r'?/部屋/.test(sm)?'部屋の':'床の':'';return{a:'data-cen',v:c.cen,i:z?'z':'x',n:p?p+w:w+'の中央',t:(p||'車両の')+w+'の中央へ動かす'};}
    const v=c.al||c.sx.slice(3);return{a:c.al?'data-al':'data-sx',v:c.al||c.sx,i:v,n:v==='v'?'垂直':'水平',t:v==='v'?'地面に垂直に、まっすぐ立てる':'地面に平行に、まっすぐ寝かせる'};}).filter(Boolean);}
  let alk='';function alDraw(){const L=BPAD.on&&BPAD.al&&!document.body.classList.contains('dmed')?alList():[],k=L.map(q=>q.v+q.n).join();$('bpAl').classList.toggle('on',!!BPAD.al);
    if(k!==alk){alk=k;AW.innerHTML='';for(const q of L){const b=mk('button',{title:q.t},ALS(q.i)+`<span>${q.n}</span>`);b.setAttribute('aria-label',q.t);b.dataset.k=q.v;b.onclick=e=>{e.stopPropagation();MSEL.on()?all(()=>press(q.a,q.v)):press(q.a,q.v);draw();};AW.append(b);}}
    AW.style.display=L.length?'grid':'none';alPlace(L.length);}
  // 場所：名前の場所（「動かす」の帯のすぐ上）。ほかのボタンに重なるとき（縦長の画面・配置を変えたとき）は、重なりのいちばん少ない所へ
  function alPlace(n){const H=$('bpH');if(!n){H.style.visibility='';return;}const bx=e=>{e=$(e);if(!e||getComputedStyle(e).display==='none')return null;const r=e.getBoundingClientRect();if(e.id==='pal'||e.id==='adjWin')r.pl=1;return r.width&&r.height?r:null;},m=bx('bpM'),h=bx('bpH');if(!m)return;const K=winK('bpL');
    const O=['bpX','bpU','bpMi','bpM','bpUndo','bpRedo','bpSel','bpSm','bpDup','bpDel','bpLook','bpLv','bpVw','bpHide','pal','adjWin','lvbar','viewbar','top'].map(bx).filter(Boolean);let best=null;
    for(const [bw,bh,g]of[[88,56,8],[68,46,5]])for(const c of new Set([n,Math.ceil(n/2),2,1])){const w=(c*(bw+g)-g)*K,ht=(Math.ceil(n/c)*(bh+g)-g)*K;for(const [x,y]of[...(h?[[h.left,h.bottom-ht]]:[]),[m.left,m.top-ht-8],[m.right+8,m.top],[m.left,m.bottom+8],[m.left-w-8,m.top]]){const X=clamp(x,8,Math.max(8,innerWidth-w-8)),Y=clamp(y,8,Math.max(8,innerHeight-ht-8));let v=Math.abs(X-x)+Math.abs(Y-y)+(n/c-1)*30+(bw<88?60:0)+Math.max(0,w+16-innerWidth)*999;for(const r of O)v+=(r.pl?.25:1)*Math.max(0,Math.min(r.right,X+w)-Math.max(r.left,X))*Math.max(0,Math.min(r.bottom,Y+ht)-Math.max(r.top,Y));if(!best||v<best.v-.5)best={v,X,Y,c,w,ht,bw};}}
    /* それでも何かに重なるときは、画面の空いている所を探す（js/pop-place.js。作者の指示 2027-01-01） */
    if(typeof POPP!=='undefined'){const U=POPP.units().filter(u=>!AW.contains(u.e)&&u.e!==H&&!H.contains(u.e)&&!u.e.contains(AW)),bad=U.some(u=>POPP.hit(best.X,best.Y,best.w,best.ht,u.r,-2));if(bad){const Z=[];for(const [bw,bh,g]of[[88,56,8],[68,46,5]])for(const c of new Set([n,Math.ceil(n/2),3,2,1]))if(c<=n)Z.push({c,bw,w:(c*(bw+g)-g)*K,ht:(Math.ceil(n/c)*(bh+g)-g)*K});
      const F=POPP.find(Z.map(z=>[z.w,z.ht]),$('bpAl').getBoundingClientRect(),U,{minH:9999});if(F&&!F.over.length){const z=Z.find(q=>q.w===F.w&&Math.abs(q.ht-F.h)<1);if(z)best={X:F.x,Y:F.y,c:z.c,w:z.w,ht:z.ht,bw:z.bw};}}}
    AW.classList.toggle('sm',best.bw<88);AW.style.gridTemplateColumns=`repeat(${best.c},${best.bw}px)`;AW.style.left=best.X+'px';AW.style.top=best.Y+'px';AW.style.transform=K===1?'':`scale(${K})`;H.style.visibility=h&&Math.min(h.right,best.X+best.w)>Math.max(h.left,best.X)&&Math.min(h.bottom,best.Y+best.ht)>Math.max(h.top,best.Y)?'hidden':'';}
  $('bpAl').onclick=()=>{if(!BPAD.al&&!need())return;if(BPAD.fi){fiSet('');selWinRender();}BPAD.al=!BPAD.al;if(BPAD.al&&!alList().length)toast('この部品には、そろえる操作がありません');save_();draw();};
  const uB=ic('bpUndo','M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-4','戻す'),rB=ic('bpRedo','M15 5l5 5-5 5M20 10H10a5 5 0 0 0 0 10h4','やり直す');
  // 戻しても、選んでいた家具は選んだまま（続けて動かせるように）
  const keep=f=>()=>{const I=[...selSet];f();if(I.length&&!cenKind()&&editMode==='int'){const L=I.filter(i=>items.some(o=>o.id===i));if(L.length){selSet=new Set(L);showSel();}}};uB.onclick=keep(()=>undo());rB.onclick=keep(()=>redo());
  E_.prepend(uB,rB);
  for(const [id,n]of[['bpL','動かす'],['bpR','形と色'],['bpE','戻す・撤去']]){WINS.push(id);if(typeof EDGEW!=='undefined')EDGEW.push(id);WNAME[id]=n;WORG[id]=id==='bpL'?'0 100%':id==='bpE'?'0 0':'100% 100%';WFKEEP.add(id);}/* たたんだことの覚えは win-ui.js が先に読むので、この3つの分はここで読む */try{for(const i of(JSON.parse(localStorage.getItem('crawlerUiFold')||'null')||{}).on||[])if(/^bp[LRE]$/.test(i))WF.on.add(i);}catch(e){}WORG.bpS=WORG.plW='0 0';winScale();
  /* ---- 押す（長押しで続けて動く。続けた分は、1回の「戻す」で戻る） ---- */
  // 指を離したことは、ボタンではなく画面全体で受け取る。押すたびに小窓を作り直すので、ボタンが画面から外れると、離した知らせがボタンに届かず動き続けたため（作者の指摘 2026-12-26）
  let holdStop=null;
  function hold(b,f,mv_){let t=0,on=false,id=null;const UP=['pointerup','pointercancel'],TU=['touchend','touchcancel'],ups=e=>{if(e.pointerId===id)stop();},mv=e=>{if(e.pointerId===id&&e.pointerType==='mouse'&&!e.buttons)stop();};
    const stop=()=>{if(!on)return;on=false;holdStop=null;clearTimeout(t);LITEH.hold(false);b.classList.remove('hit');for(const v of UP)removeEventListener(v,ups,true);removeEventListener('pointermove',mv,true);for(const v of TU)b.removeEventListener(v,stop);removeEventListener('blur',stop);document.removeEventListener('visibilitychange',stop);},later=n=>{t=setTimeout(()=>requestAnimationFrame(()=>{t=setTimeout(rep,0);}),n);},rep=()=>{if(!on)return;const l=history[history.length-1];if(mv_&&mv_())LITEH.hold(true);/* 続けて動く間は、選んだ物だけずらして描く（js/light.js） */f();if(history[history.length-1]!==l)history.pop();if(on)later(125);};
    b.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();if(holdStop)holdStop();on=true;id=e.pointerId;holdStop=stop;b.classList.add('hit');for(const v of UP)addEventListener(v,ups,true);addEventListener('pointermove',mv,true);for(const v of TU)b.addEventListener(v,stop);addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);f();if(on)later(465);});
    b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();f();}});}
  document.addEventListener('pointerdown',e=>{if(BPAD.ask&&!e.target.closest('#bpQ,#bpDel')){BPAD.ask=false;draw();}},true);
  const stK=()=>{const k=cenKind();return k==='gear'&&SELG.pt?'part':k;}/* 脚の部分は小さいので、幅を別に覚える */,stepOf=()=>BPAD.st[stK()]||.25;
  // 十字はいつも出しておく。何も選んでいないときは、押すと理由を出す
  // 置く前の家具（js/place-adj.js）は、十字で場所と向きを変えられる
  const pn=()=>PADJ.on()&&!cenKind(),pnDo=(d,s)=>{if(!pn())return false;const t=BPAD.md==='rot';if(BPAD.md==='size'||t!==(d===1)&&(t||d===1))toast(t?'傾きは、置いたあとに変えられます':d===1?'高さは、置いたあとに変えられます':'大きさは、置いたあとに変えられます');else if(t)PADJ.turn(-s);else PADJ.move(d,s);draw();return true;};
  const need=()=>{if(cenKind())return true;toast('動かす部品を、先に押して選んでください');return false;};
  L_.querySelectorAll('.bpd').forEach((b,n)=>hold(b,()=>{const [,d,s]=DR[n];if(pnDo(d,s)||!need())return;if(BPAD.md==='rot')rot(d,s*Math.min(45,BPAD.rot));else{const v=stepOf();move(d,s,v);}},()=>BPAD.md==='move'));
  L_.querySelectorAll('[data-u]').forEach(b=>hold(b,()=>{const s=+b.dataset.u;if(pnDo(1,s)||!need())return;if(BPAD.md==='rot')rot(1,-s*BPAD.rot);else move(1,s,stepOf());},()=>BPAD.md==='move'&&cenKind()!=='gear'));
  L_.querySelectorAll('[data-z]').forEach(b=>hold(b,()=>{if(!pnDo(3,1)&&need())size(+b.dataset.z*BPAD.sc);}));
  $('bpC').onclick=()=>{if(pn()){if(BPAD.md==='move')PADJ.st=PADJ.st===1?.5:1;draw();return;}const nx=(A,v)=>A[(A.indexOf(v)+1)%A.length];if(BPAD.md==='rot')BPAD.rot=nx([90,45,15,5,1],BPAD.rot);else if(BPAD.md==='size')BPAD.sc=nx([.25,.05,.01],BPAD.sc);else{const k=stK();if(k)BPAD.st[k]=nx(['item','gear','edge'].includes(k)?['c',.25,.05,.01]:[1,.25,.05,.01],BPAD.st[k]);}save_();draw();};
  cpHint=()=>BPAD.on&&BPAD.md==='size';// 大きさを変えている間は、ブロックの8つの角につまみを出す
  L_.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{if(b.dataset.md!=='move'&&cenKind()==='edge'&&isWin()){toast(b.dataset.md==='size'?'窓の大きさは、棚から別の窓を選んで変えます':'窓は、壁の向きに合わせて付くので、回せません');return;}BPAD.md=b.dataset.md;draw();selWinRender();});
  $('bpPal').onclick=()=>{if(BPAD.fi)fiSet('');const w=winOn(),o=BPAD.hide||w||pal.classList.contains('collapsed');BPAD.hide=false;if(w){BPAD.win=false;ADJ.open=false;}shelf(o);selWinRender();draw();};
  const winOn=()=>!BPAD.on&&$('adjWin').style.display!=='none';// 組み立ての間は出さない
  const shelf=o=>{if(pal.classList.contains('collapsed')===!o)return;pal.classList.toggle('collapsed',!o);buildPalette();};
  L_.querySelector('[data-a=stop]').onclick=()=>{if(cenKind())clear();else{pending=null;if(typeof updateConfirm==='function')updateConfirm();pickTool('select');buildPalette();}draw();};
  L_.querySelector('[data-a=turn]').onclick=()=>{const b=$('bRot');if(b)b.click();draw();};
  const clear=()=>{rmClear();if(SELD)SELD=null;showSel();};
  $('bpDel').onclick=()=>{if(cenKind()){const r=rmInfo();if(r&&r.both){BPAD.ask=!BPAD.ask;draw();return;}if(!r)toast(SELE&&SELE.K[0]==='y'?'走るのに要る部品なので、撤去できません。「形と色」で、別の形に替えられます':'この部品は撤去できません');else rmDo(false);}else{const er=armed()==='del';if(er)pickTool('select');else{const b=$('bErase');if(b)b.click();}buildPalette();}draw();};
  // 選択：付ける途中・撤去の途中でも、部品を押して選ぶ状態へ戻る（選んである物はそのまま）。横に「個別／範囲」を出し、出ているときは押すたびに替える
  const smSet=v=>{BPAD.sm=true;MSEL.mode=v;toast(v?'部品のまわりを指で囲むと、まとめて選べます':'部品を1つずつ押して選びます');draw();};
  $('bpSel').onclick=()=>{if(armed()){pending=null;if(typeof updateConfirm==='function')updateConfirm();pickTool('select');buildPalette();}smSet(BPAD.sm?!MSEL.mode:false);};
  $('bpSm').onclick=()=>smSet(!MSEL.mode);
  // 絵：個別＝部品1つを指す矢印、範囲＝点線の囲みの中に部品が2つ
  const SMI=v=>`<svg viewBox="0 0 24 24" aria-hidden="true">${v?'<path stroke-dasharray="4 3" d="M2 3h20v18H2z"/><path class="c" d="M6 8h5v5H6zM13 12h5v5h-5z"/>':'<path class="c" d="M3 3h11v11H3z"/><path d="M12 11l9 4-4 1.5-1.5 4z"/>'}</svg>${v?'範囲':'個別'}`;
  function smDraw(on,a){if(!on||a){BPAD.sm=false;MSEL.mode=false;}const b=$('bpSm'),v=MSEL.mode,s=$('bpSel'),h=v?'1':'0';const ds=BPAD.sm?'':'none',ch=b.style.display!==ds;b.style.display=ds;b.classList.toggle('on',v);b.setAttribute('aria-label',v?'範囲で選ぶ。押すと個別に替わる':'個別に選ぶ。押すと範囲に替わる');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=SMI(v);}if(BPAD.sm){const t=s.offsetTop+'px',g=s.offsetHeight+'px';if(b.style.top!==t)b.style.top=t;if(b.style.height!==g)b.style.height=g;}if(ch&&PLIST.fit)PLIST.fit();}
  E_.querySelectorAll('[data-rmv]').forEach(b=>b.onclick=()=>{BPAD.ask=false;rmDo(b.dataset.rmv==='both');draw();});
  // 複製：部品の種類ごとの写し方は js/dup.js
  $('bpDup').onclick=()=>{DUP.sel();draw();};
  $('bpLook').onclick=()=>{if(cenKind()){/* 選んだ部品の形と色は「細かく」の中にある。ここは近道 */if(BPAD.fi==='look')fiSet('');else{fiSet('look');selWinRender();if(BPAD.fi!=='look'){fiSet('');toast('この部品に、変えられる形と色はありません。塗るときは、棚の「塗装」を使います');}}selWinRender();}else{const n=$('adjBody').querySelectorAll('button,label,input').length;if(!n&&!ADJ.open){toast('この分類には、変えられる所がありません。部品を選ぶと変えられます');return;}ADJ.open=!(catOpen()&&BPAD.cf==='all');BPAD.cf='all';ADJ.auto=false;adjSave();buildPalette();}draw();};
  $('bpLv').onclick=()=>{BPAD.lv=!BPAD.lv;save_();draw();};$('bpVw').onclick=()=>{BPAD.vw=!BPAD.vw;save_();draw();};
  $('bpHide').onclick=()=>{BPAD.hide=!BPAD.hide;draw();};
  const save_=()=>{try{localStorage.setItem('crawlerBuildPad',JSON.stringify({st:BPAD.st,rot:BPAD.rot,sc:BPAD.sc}));}catch(e){}};
  try{const o=JSON.parse(localStorage.getItem('crawlerBuildPad')||'null');if(o){Object.assign(BPAD.st,o.st);/* 開いていた一覧（階・視点・そろえる）は引き継がない */for(const k of['rot','sc'])if(o[k]!=null)BPAD[k]=o[k];}}catch(e){}
  // いま手に持っている道具：''＝選ぶだけ／del＝外す／box＝囲んで選ぶ／put＝付ける
  const armed=()=>!tool||tool==='select'?'':tool==='boxsel'?'box':tool==='erase'||ERASERS.includes(tool)?'del':'put';
  const toolName=()=>{if(tool==='template'&&pending&&pending.tm)return pending.tm.name||'型';const b=document.querySelector(`#pal [data-tool="${CSS.escape(tool)}"]`),t=(ITEMS[tool]||EDGET[tool]||PAINT[tool]||{}).name;if(t)return String(t).replace(/<.*$/,'');if(!b)return TABL[palTab[editMode]]||palTab[editMode]||'部品';const c=b.cloneNode(true);c.querySelectorAll('small').forEach(x=>x.remove());return c.textContent.trim();};
  const len=v=>v==='c'?'1マス':v>=1?'1m':Math.round(v*100)+'cm',txt=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
  /* ---- 画面の状態を合わせる ---- */
  function draw(){const bt=!DRIVE.on&&!document.body.classList.contains('titling')&&!document.body.classList.contains('basing'),on=bt&&editMode!=='view'&&!pal.classList.contains('hidden'),C=document.body.classList;
    /* 前に開いた小窓を、別の場面へ持ち越さない（作者の指摘 2027-01-01「関係のないウィンドウが出てくる」）：組み立てを離れたら全部閉じる */if(BPAD.on&&!on){ADJ.open=ADJ.auto=BPAD.lv=BPAD.vw=BPAD.al=false;if(BPAD.fi)fiSet('');FI.style.display='none';}
    if(BPAD.on!==on||UIL.bp!==on){BPAD.on=UIL.bp=on;if(on&&!BPAD.s1){BPAD.s1=1;ADJ.open=false;}if(on&&!UIL.on&&!BPAD.st0){BPAD.st0=1;pal.classList.remove('collapsed');if(CW<1100)$('side').classList.add('hide');}dispatchEvent(new Event('resize'));buildPalette();}
    if(on&&UIL.on&&pal.classList.contains('collapsed')){pal.classList.remove('collapsed');buildPalette();return;}
    if(on&&!UIL.on)for(const i of['pal','adjWin'])if(WF.on.has(i))winFold(i,false);C.toggle('bplf',on&&WF.on.has('bpL'));
    C.toggle('bpt',bt);C.toggle('bp',on);const k=on?cenKind():'',a=on?armed():'';if(k!==BPAD.k){/* 部品を選んだら、分類の「細かく」は閉じる。残すと、選ぶのをやめただけでまた出る（部品のない分類で自動に開いた物は、その分類の中身なので残す） */if(k&&!BPAD.k&&ADJ.open&&!ADJ.auto){ADJ.open=false;adjSave();}BPAD.k=k;BPAD.ask=false;}
    /* 「細かく」「そろえる」を開いたら、「階」「視点」の一覧は閉じる。下に隠すだけだと、閉じたときに勝手に戻って見える */{const o=on&&(BPAD.fi||BPAD.al||catOpen())?1:0;if(o&&!BPAD.o1&&(BPAD.lv||BPAD.vw))BPAD.lv=BPAD.vw=false;BPAD.o1=o;}
    const st=k?'sel':a?'arm':'idle';C.toggle('bphide',on&&BPAD.hide);for(const s of['sel','arm','idle'])C.toggle('bp-'+s,on&&s===st);C.toggle('bplv',on&&BPAD.lv&&!BPAD.hide);C.toggle('bpvw',on&&BPAD.vw&&!BPAD.hide);
    smDraw(on,a);if(!bt)return;const u=history.length,r=redoStack.length;uB.disabled=!u;rB.disabled=!r;menu();if(!on)return;
    L_.dataset.md=BPAD.md;for(const b of L_.querySelectorAll('[data-md]')){const q=b.dataset.md,no=q!=='move'&&k==='edge'&&isWin();b.classList.toggle('on',q===BPAD.md);b.classList.toggle('off',no);}if(k==='edge'&&isWin()&&BPAD.md!=='move')BPAD.md='move';
    const H=$('bpH'),R=k?rmInfo():null,hb=H.firstElementChild,hs=hb.nextElementSibling;let t='',s='';
    if(k){t=R?R.n:'';if(R&&R.both&&(k!=='item'||symMates(its()).length)&&!(k==='fx'&&(fpT(fpMate(SELE.K))||{}).off))s='反対側も動きます';}
    else if(a==='put'){t=toolName();s=pn()?innerWidth<=560?'':'場所と向きを直して「置く」':catPaint()?'塗りたい所を押す':'付けたい所を押す';}else if(a==='del'){t='撤去';s='撤去したい物を押す';}else if(a==='box'||MSEL.mode){t='範囲';s='選びたい物を指で囲む';}else if(catPaint())s='塗る所と色を、棚で選びます';else s=(n=>n?`「${n}」の部品を押すと、動かせます`:'部品を押すと、動かせます')(catName(palTab[editMode]));
    txt(hb,t);txt(hs,s);H.querySelector('[data-a=stop]').style.display=st==='idle'?'none':'';H.querySelector('[data-a=turn]').style.display=a==='put'&&!k&&!(pn()&&innerWidth<=560)&&(ITEMS[tool]||(tool==='blkAdd'||palTab.ext==='ブロック')&&editMode==='ext')?'':'none';
    const v=stepOf(),ro=BPAD.md==='rot';txt($('bpC'),pn()&&BPAD.md!=='size'?ro?ITEMS[pending.t].turn?'15°':'90°':PADJ.step()===1?'1マス':'半マス':ro?BPAD.rot+'°':BPAD.md==='size'?Math.round(BPAD.sc*100)+'%':len(v));
    const U=L_.querySelectorAll('[data-u]'),uv=len(v==='c'?.25:v);[['▲','上',uv],['▼','下',uv]].forEach((w,n)=>{const h=ro?['<small>水平回転</small><span>↺</span>左回り','<small>水平回転</small><span>↻</span>右回り'][n]:n?`下<small>${uv}</small><span>▼</span>`:`<span>▲</span>上<small>${uv}</small>`;if(U[n].dataset.h!==h){U[n].dataset.h=h;U[n].innerHTML=h;}});
    L_.querySelectorAll('.bpd i').forEach(e=>{if(e.dataset.h!==(ro?'1':'0')){e.dataset.h=ro?'1':'0';e.innerHTML=ro?ARC:ARW;const p=e.parentNode,m=DR[+p.dataset.d][0],w=/^[前後]/.test(m)?'縦回転':'横回転';p.lastElementChild.innerHTML=ro?`<small>${w}</small>${m}`:m;p.setAttribute('aria-label',ro?w+' '+m+'へ':m+'へ');}});
    L_.classList.toggle('off',!k&&!pn());
    const w=winOn(),o=!pal.classList.contains('collapsed')&&!w&&!BPAD.hide;C.toggle('bpslot',!UIL.on&&(o||w));C.toggle('bpwin',!UIL.on&&w);$('bpPal').classList.toggle('fold',!o);txt($('bpPal'),o?'部品 ▼':'部品 ▲');$('bpPal').classList.toggle('on',o);
    $('bpDel').classList.toggle('on',a==='del'&&!k||BPAD.ask);$('bpSel').classList.toggle('on',!a);$('bpQ').style.display=BPAD.ask&&R&&R.both?'':'none';$('bpDup').classList.toggle('off',!k);$('bpLook').style.visibility=!k&&catPaint()?'hidden':'';$('bpLook').classList.toggle('on',k?BPAD.fi==='look':catOpen()&&BPAD.cf==='all');
    txt($('bpLv'),baseOn()?'基礎':LVNAME(curLv));$('bpLv').classList.toggle('on',BPAD.lv);$('bpVw').classList.toggle('on',BPAD.vw);txt($('bpHide'),BPAD.hide?'ボタンを出す':'隠す');$('bpHide').classList.toggle('fold',BPAD.hide);
    if(BPAD.md!=='size')mc=mid();aim();place();miDraw();alDraw();$('bpFi').classList.toggle('on',k?!!BPAD.fi:catOpen());if(!k)catQ();else fiPlace();}
  let ak='',mc=[0,0,0];/* 真ん中は大きい車両だと求めるのが重いので、1秒に5回だけ求め直す */function aim(){if(!BPAD.on||BPAD.md==='size')return;const c=[cam.yaw,cam.pitch,cam.dist,cam.tx,cam.ty,cam.tz,CW,CH,BPAD.md,SELSTEP,...mc].map(v=>typeof v==='number'?v.toFixed(3):v).join();if(c===ak)return;const q=angles(mc);if(!q)return;ak=c;
    L_.querySelectorAll('.bpd').forEach((b,n)=>{const w=q.B[n]*D2R;b.style.transform=`translate(${(Math.cos(w)*62).toFixed(1)}px,${(Math.sin(w)*62).toFixed(1)}px)`;const fl=BPAD.md==='rot'&&Math.cos(w)<0;b.firstElementChild.style.transform=`rotate(${q.B[n].toFixed(1)}deg) translateX(33px)${fl?' scaleY(-1)':''}`;b.dataset.ang=q.A[n].toFixed(1);});}
  BPAD.angles=angles;BPAD.draw=draw;BPAD.do={move,rot,size,getP,getR:()=>{const R=getR();return R&&mR(R);},getS};
  // 左上から開く「階」「視点」「車両データ」を、重ならないように左から並べる
  function place(){let x=8+(Math.round(S_.getBoundingClientRect().width)||64)+8;const pl=$('plW');if(pl&&CW>=700&&!UIL.short&&!pl.dataset.lay&&pl.offsetWidth)x+=Math.round(pl.getBoundingClientRect().width)+8;/* 部品一覧に重ねない */for(const id of['lvbar','viewbar','side']){const e=$(id);if(!e||getComputedStyle(e).display==='none')continue;const w=Math.round(e.offsetWidth*winK(id));if(e.style.getPropertyValue('--bx')!==x+'px')e.style.setProperty('--bx',x+'px');x+=w+8;}}
  /* ---- しまう：十字・「戻す・撤去」・「形と色」も、上のバーを押すと青緑の札になる（作者の指示 2027-01-01「タップで小さく閉じるUIとそうでないものがあるので閉じるように統一」）。縦長の画面では、棚と小窓は下のボタン（部品・形と色）で開け閉めする ---- */
  {const _f=winFold;winFold=function(id,on){
    if(BPAD.on&&!UIL.on&&(id==='pal'||id==='adjWin')&&on!==false&&!WF.on.has(id)){if(id==='pal')shelf(false);else{BPAD.win=false;ADJ.open=false;adjSave();selWinRender();buildPalette();}draw();return;}
    const r=_f.apply(this,[id,on]);if(id==='bpL'&&BPAD.on){/* 十字をたたんだら、そこから開いた「細かく」も閉じる */if(WF.on.has(id)&&BPAD.fi){fiSet('');selWinRender();}draw();}return r;};}
  // 札は、ボタンのあったすみに残す（真ん中にそろえると、車両や部品の棚に重なるため）
  {const _p=winPin;winPin=function(el){if(/^bp[RLE]$/.test(el.id)){WF.sh[el.id]=[0,0];pdApply();return;}return _p.apply(this,arguments);};}
  {const _p=placeViewBar;placeViewBar=function(){if(BPAD.on)return place();return _p.apply(this,arguments);};}
  // 縦長：下のボタンの分だけ、車両が上に見えるように、カメラをそのまま下へずらす（向きは変えない）
  {const _s=setupCam;setupCam=function(){const r=_s.apply(this,arguments);if(BPAD.on&&!UIL.on&&!DRIVE.on&&!THUMBING){const h=(CW>560?232+60+155:212+60+110)/2,k=h*cam.dist/focal;eye=v3.sub(eye,v3.mul(UP,k));}return r;};}
  /* ---- 「≡」の中：上の帯から移した物 ---- */
  const MB=[['眺める（時間を進める・止める）',()=>{setEditMode('view');if(CW<700)$('side').classList.add('hide');},()=>BPAD.on],['組み立てに戻る',()=>setEditMode(mode==='in'?'int':'ext'),()=>editMode==='view'],['乗組員',()=>$('bCrewP').click(),()=>!CFG.tb&&!CFG.bldg],['戦闘配置にする・解除する',()=>$('bBattle').click(),()=>!CFG.tb&&!CFG.bldg]].map(([n,f,s])=>{const b=mk('button',{textContent:n,className:'bpm'});b.onclick=f;$('wkBox').before(b);return[b,s];});
  function menu(){for(const [b,s]of MB){const d=!DRIVE.on&&s()?'':'none';if(b.style.display!==d)b.style.display=d;}for(const i of['bDrvLay','bStats'])if($(i))$(i).style.display=CFG.tb?'none':'';$('bpLv').style.display=CFG.tb?'none':'';}
  $('bMenu').addEventListener('click',()=>{if(!document.body.classList.contains('bpt'))return;for(const b of $('topMenu').querySelectorAll('button')){const n=b.firstChild;if(n&&n.nodeType===3){const t=n.data.replace(/^[^\p{L}\p{N}？（]+/u,'');if(t&&t!==n.data)n.data=t;}}});
  /* ---- 棚：開いている分類のすぐ下に、小さい分類を並べる ---- */
  // 棚の部品を押しても、棚と分類の列を動かさない（作者の指示 2026-12-26「部品をタップするとタブ内で勝手に上下する」）：
  // 分類の列は、分類を替えたときだけ見える所へ送る。棚は、押した物が画面の同じ高さに残るように合わせる（上に行が増えても、ずれない）
  let gs=0,gk='',hit=null;const sigs=()=>{const n={};return[...$('items').querySelectorAll('button,.it,label')].map(e=>{const d=Object.entries(e.dataset).filter(q=>q[0]!=='keep').join(';'),k=d||(e.querySelector('b,.nm')||e).textContent.replace(/[0-9.]+/g,'');n[k]=(n[k]||0)+1;return[k+'#'+n[k],e];});};
  const back=()=>{if(!hit)return;const I=$('items');if(performance.now()-hit.t>1500||hit.g!==editMode+':'+palTab[editMode]){hit=null;return;}const f=sigs().find(q=>q[0]===hit.k);if(!f)return;const d=f[1].getBoundingClientRect().top-I.getBoundingClientRect().top-hit.y;if(Math.abs(d)>1){I.scrollTop+=d/winK('pal');if(typeof itScrollUpd==='function')itScrollUpd();}};
  pal.addEventListener('click',e=>{const I=e.target.closest('#items');hit=null;if(!I||!BPAD.on)return;const f=sigs().filter(q=>q[1].contains(e.target)).pop();if(f)hit={k:f[0],y:f[1].getBoundingClientRect().top-I.getBoundingClientRect().top,t:performance.now(),g:editMode+':'+palTab[editMode]};},true);
  for(const ev of['wheel','touchmove'])pal.addEventListener(ev,()=>{hit=null;},{passive:true,capture:true});
  {const _b=buildPalette;buildPalette=function(){catHome(1);const g0=document.querySelector('#tabs .tg');if(g0)gs=g0.scrollTop;const r=_b.apply(this,arguments);if(!BPAD.on)return r;const nk=editMode+':'+palTab[editMode],nw=nk!==gk;gk=nk;if(nw){BPAD.cf='all';BPAD.po=false;}
    const tg=document.querySelector('#tabs .tg'),ts=document.querySelector('#tabs .ts'),on=tg&&tg.querySelector('button.on');if(tg&&ts&&on&&UIL.on){on.after(ts);}if(tg){tg.scrollTop=gs;if(on&&UIL.on&&nw){const e=ts&&ts.querySelector('.on')||on,y=e.offsetTop-tg.offsetTop;if(y<tg.scrollTop||y+e.offsetHeight>tg.scrollTop+tg.clientHeight)tg.scrollTop=Math.max(0,on.offsetTop-tg.offsetTop-52);}}
    how();PSH.put(catPaint());if(typeof shfApply==='function')shfApply();draw();back();return r;};}
  // 置き方の切り替え：使い方は棚の下、マス・自由に動かすは「細かく」の中、左右対称は十字の上
  const F_=mk('div',{id:'bpF'});pal.append(F_);
  // 左右対称の切り替えは、十字の上の小さいボタン（bpMi）1つだけにする。棚と「細かく」の中にあった物は外す（作者の指示 2027-01-01）
  const symOut=()=>{for(const b of document.querySelectorAll('#pal :is([data-tiresym],[data-legsym],[data-armsym],[data-bkmir]),.bpfb :is([data-tiresym],[data-legsym],[data-armsym],[data-bkmir])')){const h=b.previousElementSibling,n=b.nextElementSibling;if(h&&h.textContent.trim()==='左右対称'&&!h.matches('button')&&(!n||!n.matches('button.it')))h.remove();b.remove();}};
  function how(){F_.innerHTML='';{const t=document.querySelector('#tabs .ts');if(!UIL.on&&t)t.append(F_);else (document.body.classList.contains('land')?pal:$('palR')).append(F_);}const op=$('opts');if(!op)return;const m=op.querySelector('[data-snp="mir"]'),q=op.querySelector('.qh');if(m)m.remove();symOut();if(q){q.innerHTML='使い方';F_.append(q);}
    /* 中のボタンを小さくしたら、空いた所にもう1列 */pal.style.setProperty('--bc',Math.max(CW>=1400?2:1,WK.bk?Math.floor((UIL.w/winK('pal')-116)/104):1));
    const rest=[...op.querySelectorAll('[data-snp]')],ab=$('adjBody');ab.querySelectorAll('.bphow').forEach(e=>e.remove());if(rest.length&&ab){const w=mk('div',{className:'bphow'});w.append(mk('div',{className:'ahd',textContent:'つかんで動かすとき'}),...rest);ab.append(w);}clean(ab);clean($('items'));for(const e of[ab,$('items'),$('palR'),$('palHelp')])words(e);}
  // 前の画面の呼び名を使っている案内は、出す直前に今の呼び名へ直す（文は車両のファイルのあちこちにあるため、ここ1か所で直す）
  const WD=[[/「(⟲ )?見る」のまま、?/g,''],[/「見る」で、?/g,''],[/「見る」に(して|戻して)、?/g,'部品を手から離して、'],[/[（(]「?↶ 戻す」?で元に戻せます[）)]/g,'（「戻す」で元に戻せます）'],[/「↶ 戻す」/g,'「戻す」'],[/「⚙\uFE0F? 調整」(の小窓)?/g,'「細かく」'],[/⚙\uFE0F? 調整(の小窓)?/g,'「細かく」'],[/左の「回す」/g,'左上の「視点」'],[/外観/g,'外側'],[/小窓の「(撤去|外す)」/g,'小窓の「撤去」'],[/小窓のボタンで/g,'左下の十字で'],[/小窓の「続けて付ける」/g,'「細かく」の「続けて付ける」'],[/下の部品を/g,'棚の部品を'],[/「✓ ?置く」/g,'「置く」'],[/タップ/g,'']],WR=t=>{const v=WD.reduce((a,[x,y])=>x.source==='タップ'?a.replace(/タップする/g,'押す').replace(/タップして/g,'押して').replace(/タップした/g,'押した').replace(/をタップ$/,'を押す'):a.replace(x,y),t);return BWORD.text(v);};
  const words=e=>{if(!e||!BPAD.on)return;const w=document.createTreeWalker(e,4);while(w.nextNode()){const n=w.currentNode,t=WR(n.data);if(t!==n.data)n.data=t;}};BPAD.words=WR;
  {const _t=toast;toast=function(m){return _t.call(this,BPAD.on&&typeof m==='string'?WR(m):m);};}
  const EMO=/[\u{1F000}-\u{1FAFF}⚙⌨✕]\uFE0F?/gu;function clean(b){for(const e of b.querySelectorAll('.it>div:not(.sw),.ahd')){for(const n of e.childNodes)if(n.nodeType===3){EMO.lastIndex=0;if(EMO.test(n.data))n.data=n.data.replace(EMO,'').trim();}if(!e.textContent.trim()&&!e.firstElementChild&&e.parentElement.classList.contains('it')&&!/background/.test(e.getAttribute('style')||''))e.style.display='none';}}
  /* ---- 小窓「形と色」と、「細かく」の一覧 ---- */
  const DROP={item:/^(g:|gu$|gd$|g0$|st:|f:|f0$|fx0$|fz0$|hy|t[fs][:0]|sc:|s[+1-]$|rot|ry|ya)/,fx:/^(f[frs]:|f0:|st:)/,gear:/^(f[frs]:|f0:|st:|gm:|g0m|gdel|gx)/,edge:/^(f[frs]:|f0:|st:|d:|du$|dd$|do|dy)/,bk:/^(zx|zs:|b0z|r[xy+-]|b0r|fv:|b0o|bdel|bdup|bx|st:|m[tv])/,bs:/^(zs:|st:)/};
  const NUMK='[data-sx^="mn"],[data-sx^="dn"]';// 中央・垂直・平行は「そろえる」のアイコンの中だけに置く
  const F1=(v,u)=>v==null?'':u==='%'?Math.round(v*100):u==='°'?Math.round(v*10)/10:Math.round(v*100)/100;
  const numHtml=()=>lead1(numHtml1);function numHtml1(){const P=getP(),R=getR(),r=R&&mR(R),s=getS(),k=cenKind();const row=(id,n,v,u,a,b)=>`<div class="bpn" data-n="${id}"><span>${n}</span><button data-g="-1" aria-label="${a}">${a}</button><label><input inputmode="decimal" value="${F1(v,u)}" aria-label="${n.replace('<br>',' ')}"${v==null?' disabled':''}><i>${u}</i></label><button data-g="1" aria-label="${b}">${b}</button></div>`;let h='';
        if(P)h+=`<p>場所（${P.n}）</p>`+[['p0','前後',0,'後ろ','前'],['p2','左右',2,'左','右'],['p1','高さ',1,'下','上']].filter(q=>P.v[q[2]]!=null).map(q=>row(q[0],q[1],P.v[q[2]],'m',q[3],q[4])).join('');
    if(r)h+='<p>回転</p>'+row('r1','水平回転',-r[0]||0,'°','左回り','右回り')+row('r0','縦回転',r[1],'°','後ろ','前')+row('r2','横回転',r[2],'°','左','右');
    if(s!=null)h+='<p>大きさ</p>'+row('s','全体',s,'%','小さく','大きく');
    return h;}
  const zeroHtml=()=>'<div class="bpz0"><button data-z0="p">場所を最初に戻す</button>'+(getR()?'<button data-z0="r">回転を最初に戻す</button>':'')+(getS()!=null?'<button data-z0="s">大きさを最初に戻す</button>':'')+'</div>';
  function numBind(b){b.querySelectorAll('.bpn').forEach(e=>{const id=e.dataset.n,i=e.querySelector('input');e.querySelectorAll('[data-g]').forEach(q=>hold(q,()=>{const g=+q.dataset.g;if(id[0]==='j')all(()=>jntPut(id,g));else if(id==='lv'){const f=()=>press('data-sx',cenKind()==='item'?(g>0?'gu':'gd'):g>0?'du':'dd');MSEL.on()?MSEL.run(f):f();}else if(id[0]==='p'){const v=stepOf();move(+id[1],g,v==='c'?.05:v);}else if(id==='s')size(g*BPAD.sc);else rot(+id[1],g*BPAD.rot);}));
      if(i){i.onkeydown=x=>{x.stopPropagation();if(x.key==='Enter')i.blur();};i.onfocus=()=>i.select();i.onchange=()=>typed(id,i.value);}});
    b.querySelectorAll('[data-z0]').forEach(q=>q.onclick=()=>all(()=>q.dataset.z0==='j'?lpjSet():zero(q.dataset.z0)));}
  // 脚の節の角度（js/leg-part-ui.js の lpjRows）。−＋は5°ずつ、細かい角度は数字を打つ
  function jntHtml(){const R=lpjRows();if(!R)return'';const row=(id,n,v,[a,b])=>`<div class="bpn" data-n="${id}"><span>${n}</span><button data-g="-1" aria-label="${n}を${a}">${a}</button><label><input inputmode="decimal" value="${F1(v,'°')}" aria-label="${n}"><i>°</i></label><button data-g="1" aria-label="${n}を${b}">${b}</button></div>`;
    return'<p>曲げる（0°＝水平、−90°＝真下）</p>'+R.A.map(q=>row('jb'+q.k,q.n,q.b,q.bl)).join('')+'<p>水平回転（0°＝もとの向き）</p>'+R.A.map(q=>row('jy'+q.k,q.n,q.y,q.yl)).join('')+'<div class="bpz0"><button data-z0="j">節の角度を最初に戻す</button></div>';}
  function jntPut(id,g,v){const R=lpjRows(),q=R&&R.A.find(q=>q.k===id.slice(2));if(!q)return;if(!editable()){toast(NOED);return;}lpjSet(q.k,id[1],v==null?Math.round((q[id[1]]+g*5)*10)/10:v);}
  function typed(id,t){const v=parseFloat(String(t).replace(/[０-９．－]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/[ー−]/g,'-'));if(!isFinite(v)){selWinRender();return;}if(id[0]==='j'){all(()=>jntPut(id,0,v));return;}
    if(id[0]==='p'){const d=+id[1],g=v-lead1(getP).v[d];if(Math.abs(g)>.0005)move(d,g>0?1:-1,Math.abs(g));}else if(id==='s')all(()=>sizeTo(v/100));
    else all(()=>{const R=getR();if(!R)return;const r=mR(R),i=id==='r1'?0:id==='r0'?1:2;r[i]=i?v:-v;turn(M4.mul(rM(r),inv(R)));});selWinRender();}
  // 倍率を打ったとき：いくつ選んでいても、全部をその倍率にする。そこまで変えられないときは理由を出す
  function sizeTo(v){const a=its();if(cenKind()==='item'&&a.length>1){if(!editable()){toast(NOED);return;}if(a.every(o=>Math.abs((o.sc||1)-v)<.0005))return;pushHist();for(const o of a){o.nc=1;const s=r3(clamp(v,.05,50));if(s===1)delete o.sc;else o.sc=s;}changed(true);}
    else{const g=v-getS();if(Math.abs(g)>.0005)size(g);}
    const s=getS();if(s!=null&&Math.abs(s-v)>.0055)toast(v<.1?'いちばん小さいのは10%です':v>5&&s>=4.995?'いちばん大きいのは500%です':v>s?'天井に当たるので、ここまでしか大きくできません':'これより小さくできません');}
  // 場所・向き・大きさを最初に戻す（1回の「戻す」で取り消せる）
  function zero(w){while(history.length>54)history.shift();const k=cenKind(),n0=history.length,box=MSEL.in?(d=>{d.innerHTML=selWinHtml();selWinBind(d);return d;})(mk('div')):$('adjSel'),hit=s=>{const b=box&&box.querySelector(s);if(b)b.click();return!!b;};const run=A=>A.forEach(c=>press('data-sx',c));
    if(w==='s')size(null);
    else if(w==='r'){if(k==='item')run(one()&&one()._0?['rot0','ry0','tf0','ts0']:['ry0','tf0','ts0']);else if(k==='bk')run(['b0r']);else{const R=getR();if(R)turn(inv(R));}}
    else if(k==='item')run([...(its().some(o=>o._0)?['g0']:[]),'f0']);else if(k==='bk')run(['b0o']);else if(k==='bs'){if(!hit('[data-at0]'))toast('もう最初の場所です');}else if(k==='edge'&&isWin())run(['do0','dy0',...(seldV().on?['dn0']:[])]);else run([...(k==='gear'&&SELG.kind==='tire'?(S=>{const p=S&&S.P[S.k];return p&&p._0&&(p._0.o||0)!==(p.o||0)?['g0o']:[];})(selgP()):[]),...[...(k==='gear'&&box.querySelector('[data-sx="g0m"]')?['g0m']:[]),'f0:o0','f0:o1','f0:o2']]);
    // まとめて1回分にする
    if(history.length>n0+1)history.length=n0+1;if(history.length>n0&&history[n0]===snapshot()){history.length=n0;draw();}selWinRender();}
  const NUM={d:null,sig:''};
  /* ---- 細かい直し（「細かく」のアイコン。作者の選択 2026-12-26「案3」） ----
     小窓の中身（selWinHtml の並び）を、見出しの言葉で仕分ける。FCAT に当たる見出しはそれぞれの項目へ、ほかは「形と色」の項目へ出る（どれも「細かく」の中）＝同じ操作は1か所だけ。
     no に当たる見出し（車体からの距離、浮かせる・沈める、面の上で回す）は、どこにも出さない＝十字の「動かす」「回転」で同じことができるため（作者の指示 2026-12-26「浮かせる沈めるを無くします。離す近づけるをなくします」）。
     新しい部品に細かい直しの行を足すときは、見出しを FCAT のどれかに当たる言葉にする */
  const FCAT=[['leg','脚の部分',/^脚の部分/],['cor','角の形',/^①|^②|^③|(^|[^四])角を|角の丸み|自由な変形/],['seat','席の場所',/^席の場所/],['no','',/距離|^細かく動かす|^向き（面の上で/],
    ['sz','幅・高さ・長さ',/^大きさ|^付け根の高さ|別々に|高さと幅|左右の幅|パーツごとの大きさ|の大きさと席|長さ(（|$)|^高さ/],['ang','各部の回転',/向き|角度|傾き|ねじり|回転|^肩|^肘|^手首|反転|^構え/]];
  const FIC={am:'<path class="s" d="M8.5 16V8.5C8.5 5.5 10 3 12 1.5c2 1.5 3.5 4 3.5 7V16z"/><path d="M7.5 20h9"/>',jnt:'<path d="M3 20 9 7l10 5"/><path d="M13 15a7 7 0 0 0 1-5"/><circle class="s" cx="9" cy="7" r="2.4"/>',leg:'<path d="M3 6h6l6 5v7M12 21h8"/><circle class="s" cx="9" cy="6" r="2.4"/><circle class="s" cx="15" cy="11.5" r="2.4"/>',up:'<path d="M12 2v11M4 20h16M7 20v-4h10v4"/><circle class="s" cx="12" cy="14" r="2.6"/>',num:'<path d="M2 8h20v8H2zM6 8v4M10 8v3M14 8v4M18 8v3"/>',sz:'<path d="M5 9l7-4 7 4v7l-7 4-7-4zM5 9l7 4 7-4M12 13v7"/>',ang:'<circle class="s" cx="6" cy="18" r="2.6"/><path d="M8 16 19 5M19 14A13 13 0 0 0 10 5"/>',
    cor:'<path d="M4 20V11a7 7 0 0 1 7-7h9M4 20h16V4"/><circle class="s" cx="6.6" cy="6.6" r="2.4"/>',seat:'<path d="M7 3v10h9v5M7 13v8M16 18v3"/>',lv:'<path d="M3 21h5v-5h5v-5h5V6h4"/>',zero:'<path d="M5 9a8 8 0 1 1-1 5M5 3v6h6"/>',hf:'<path d="M4 21h16M6 4h12M12 7v11M8.500 10.500 12 7l3.500 3.500M8.500 14.500 12 18l3.500-3.500"/>',look:'<path d="M4 20 13 11M11 5l8 8-3 3-8-8zM13 3l8 8"/>'};
  const FI=$('bpFw'),fic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${FIC[k]}</svg>`;
  // 小窓の中身を見出しごとに分ける。十字・右下と同じ意味のボタンは隠す
  function sects(box,k){const hid=e=>e.classList.add('bpx'),dr=DROP[k];for(const b of box.querySelectorAll('button')){const c=b.dataset;if(c.cen||c.al||c.sx!=null&&(/^fa:/.test(c.sx)||dr&&dr.test(c.sx))||k==='bk'&&b.matches(NUMK)||c.rm||c.atn||c.atm||c.fmv||c.atr||c.at0||k==='bs'&&/^(st:|rt|fo|zs)/.test(c.fx||'')||['sRot','sRL','sRR','sCopy','sDel','sX'].includes(b.id))hid(b);}
    {const s=$('sRL');if(s&&s.nextElementSibling)hid(s.nextElementSibling);}
    const S=[];let g={h:null,E:[],n:0,c:''};S.push(g);let sv=null;for(const e of[...box.children]){if(e.classList.contains('ahd')){const t=e.textContent.trim(),q=FCAT.find(q=>q[2].test(t));g={h:e,E:[],n:0,c:q?q[0]:''};S.push(g);sv=null;continue;}g.E.push(e);
      if(e.classList.contains('sv')){sv=e;hid(e);continue;}if(e.classList.contains('bpx'))continue;const real=e.matches('button,select,input,label')||e.querySelector('button:not(.bpx),input,select');if(!real)continue;if(sv){sv.classList.remove('bpx');sv=null;}g.n++;}
    for(const g of S)if(!g.n&&g.h)hid(g.h);for(const e of box.children)if(!e.matches('button,select,.ahd,.bpx')&&!e.querySelector('button:not(.bpx),input,select')&&/^(反対側|この1つ)/.test(e.textContent))hid(e);
    for(const e of box.children)if(e.tagName==='DIV'&&!e.firstChild&&(!e.nextElementSibling||e.nextElementSibling.matches('.bpx,.ahd')))hid(e);else if(k==='fx'&&/^つかんで/.test(e.textContent))hid(e);return S;}
  function split(){const aw=$('adjWin'),box=$('adjSel');if(!aw||!BPAD.on)return;const k=cenKind();
    if(!k||!box){const g=TABL[palTab[editMode]]||palTab[editMode];txt(aw.querySelector('.at'),armed()==='put'&&toolName()!==g?'これから付ける：'+toolName():g+'の設定');fiDraw(null);return;}
    catHome();aw.style.display='none';if(!BPAD.fi){fiDraw(null);return;}fiDraw(sects(box,k));}
  // 一覧に出す物（選んだ部品で使える物だけ）
  function fiList(S){const k=cenKind(),has=new Set(S.filter(g=>g.c&&g.n).map(g=>g.c)),L=has.has('leg')?[...(lpjRows()?[['jnt','節の角度']]:[]),['leg','脚の部分'],...(bipT()?[['up','足首を垂直に']]:[]),['num','数字で']]:[['num','数字で']];for(const c of['sz','ang','cor','seat'])if(has.has(c))L.push([c,FCAT.find(q=>q[0]===c)[1]]);if(k==='item'||k==='edge')L.push(['lv','階を移す']);if(k==='gear'&&SELG.kind!=='arm'&&hfOk())L.push(['hf','車高']);if(S.some(g=>!g.c&&g.n))L.push(['look','形と色']);L.push(['zero','最初に戻す']);return L;}
  // 押し続けるボタンは作り直さない（指を離した知らせが届かなくなるため）。並びが同じなら前の物を使う
  function kept(h){const sig=cenKind()+BPAD.fi+h.replace(/value="[^"]*"/g,'');if(NUM.d&&NUM.sig===sig){const v=[...h.matchAll(/value="([^"]*)"/g)].map(m=>m[1]);NUM.d.querySelectorAll('input').forEach((e,n)=>{e.value=v[n];});}else{const d=mk('div',{id:'bpN'},h);NUM.d=d;NUM.sig=sig;numBind(d);}return NUM.d;}
  function lvHtml(){const l=cenKind()==='item'?its()[0].lv||0:SELD.k;return`<div class="bpn" data-n="lv"><span>階</span><button data-g="-1">下の階</button><label><b>${LVNAME(l)}</b></label><button data-g="1">上の階</button></div>`;}
  let fsig='';function fiDraw(S){const on=!!S&&BPAD.fi&&!!cenKind();if(!on){if(!cenKind()){catQ();return;}FI.style.display='none';fsig='';return;}const k=cenKind(),L=fiList(S);if(BPAD.fi!=='menu'&&!L.some(q=>q[0]===BPAD.fi))BPAD.fi='menu';
    const c=BPAD.fi,R=rmInfo(),B=FI.lastElementChild,sc=B.scrollTop,sg=c+(R?R.n:'');FI.style.display='flex';txt(FI.querySelector('b'),(R?R.n:'')+(c==='menu'?'':'：'+L.find(q=>q[0]===c)[1]));FI.querySelector('[data-f=back]').style.display=c==='menu'?'none':'';
    const N=[];if(c==='menu'){const g=mk('div',{className:'bpg'});for(const [i,n]of L){const b=mk('button',null,fic(i)+`<span>${n}</span>`);b.dataset.fi=i;b.onclick=e=>{e.stopPropagation();if(i==='up'){all(lpUp);return;}BPAD.fi=i;selWinRender();draw();};g.append(b);}N.push(g);}
    else if(c==='num')N.push(kept(numHtml()));else if(c==='jnt')N.push(kept(jntHtml()));else if(c==='zero')N.push(kept(zeroHtml()));else if(c==='lv')N.push(kept(lvHtml()));else if(c==='hf')N.push(hfBox());
    else{const w=mk('div',{className:'bpk'});for(const g of S)if(c==='look'?!g.c&&g.n:g.c===c&&g.n)w.append(...(g.h?[g.h]:[]),...g.E);clean(w);words(w);BWORD.rows(w);if(w.firstChild)N.push(w);}
    if(!(B.children.length===N.length&&N.every((e,n)=>e===B.children[n])))B.replaceChildren(...N);B.scrollTop=sg===fsig?sc:0;fsig=sg;fiPlace();}
  /* ---- 何も選んでいないときの「細かく」：車高と、開いている分類の設定（#adjBody）。開いているかは ADJ.open、見せる物は BPAD.cf（menu・all・hf・見出し）。
     #adjBody は棚を作り直す間だけ元の小窓へ戻す（ほかのファイルが #pal の中を探してボタンに働きを付けるため）。作り終わってから枠へ移す ---- */
  const hfOk=()=>editMode==='ext'&&!CFG.tb&&!CFG.bldg&&typeof hfRow==='function';
  function hfBox(){const w=mk('div',{className:'bpk'},hfRow());for(const e of w.children)if(/vertical-rl/.test(e.getAttribute('style')||'')){e.removeAttribute('style');e.className='ahd';}hfBind(w);return w;}
  function catSec(){const S=[];let g=null;for(const e of $('adjBody').children){if(e.id==='adjSel')continue;const own=e.matches('.ahd')?e:e.querySelector(':scope>.ahd');if(own||!g){g={t:own?own.textContent.trim():'',E:[],n:0};S.push(g);}g.E.push(e);if(e.style.display!=='none'&&!e.classList.contains('bpx'))g.n+=e.matches('button,input,select,label')?1:e.querySelectorAll('button,input,select').length;if(own&&own!==e)g=null;}return S.filter(g=>g.n);}
  const catN=()=>(TABL[palTab[editMode]]||palTab[editMode])+'の設定',catPaint=()=>editMode==='int'&&palTab.int==='塗装'||editMode==='ext'&&(palTab.ext==='模様'||/の色$|^塗装$/.test(palTab.ext));
  // 一覧に出す物。塗装は、上から順に選ぶ流れなので見出しで分けない
  function catList(){const S=catPaint()?[]:catSec(),L=[];if(hfOk()&&!S.some(g=>g.t==='車高'))L.push(['hf','車高','hf']);if(ammoMenu())L.push(['am','弾薬庫','am']);if(!S.length)return L;if(S.length===1||catPaint())return[...L,['all',S.length===1&&S[0].t||catN(),'look']];
    for(const g of S){const q=FCAT.find(q=>q[0]!=='no'&&q[2].test(g.t));L.push(['s:'+g.t,g.t||catN(),g.t==='車高'?'hf':q?q[0]:'look']);}return L;}
  /* 塗装の中身は棚にある（js/paint-shelf.js）ので、塗装の「細かく」は押したときだけ開く */const catOpen=()=>BPAD.on&&!cenKind()&&!MSEL.on()&&(catPaint()?BPAD.po:ADJ.open)&&!pal.classList.contains('hidden');
  let catT=false,catS='',catY=0;const catQ=()=>{if(catT)return;catT=true;queueMicrotask(()=>{catT=false;try{catDraw();}catch(e){console.error(e);}});};
  function catHome(go){const ab=$('adjBody'),aw=$('adjWin');if(!ab||!aw||ab.parentElement===aw||!go&&ab.parentElement===$('items'))return;if(PSH.out(ab)){aw.append(ab);return;}catY=FI.lastElementChild.scrollTop;aw.append(ab);ab.classList.remove('bpk');for(const e of ab.querySelectorAll('.bpy'))e.classList.remove('bpy');}
  function catDraw(){if(cenKind()&&BPAD.on)return;const B=FI.lastElementChild,ab=$('adjBody');if(!catOpen()){catHome();FI.style.display='none';fsig=catS='';$('bpFi').classList.remove('on');return;}
    let L=catList();if(!L.length){catHome();FI.style.display='none';fsig=catS='';$('bpFi').classList.remove('on');return;}
    if(BPAD.cf==='all'&&(catPaint()||!catSec().length)||BPAD.cf!=='all'&&BPAD.cf!=='menu'&&!L.some(q=>q[0]===BPAD.cf))BPAD.cf='menu';
    const c=BPAD.cf,in_=ab.parentElement===B,y=in_?B.scrollTop:catY,sg=editMode+palTab[editMode]+c,N=[];FI.style.display='flex';txt(FI.querySelector('b'),c==='menu'?'細かく':c==='all'?$('adjWin').querySelector('.at').textContent:L.find(q=>q[0]===c)[1]);FI.querySelector('[data-f=back]').style.display=c==='menu'?'none':'';
    if(c==='menu'||c==='hf'||c==='am'){const k=c+L.map(q=>q[1]).join()+(c==='hf'?effClear():'');if(!(in_===false&&catS===k&&B.firstChild)){catHome();catS=k;if(c==='hf')N.push(hfBox());else if(c==='am')N.push(ammoBox());/* js/ammo-ui.js */else{const g=mk('div',{className:'bpg'});for(const [i,n,ic]of L){const b=mk('button',null,fic(ic)+`<span>${n}</span>`);b.dataset.fi=i;b.onclick=e=>{e.stopPropagation();BPAD.cf=i;catDraw();};g.append(b);}N.push(g);}B.replaceChildren(...N);B.scrollTop=sg===fsig?y:0;}}
    else{const S=catSec();for(const e of ab.children)e.classList.toggle('bpy',c!=='all'&&!S.some(g=>'s:'+g.t===c&&g.E.includes(e)));ab.classList.add('bpk');if(!in_){B.replaceChildren(ab);B.scrollTop=sg===fsig?y:0;}catS='';}
    fsig=sg;$('bpFi').classList.add('on');fiPlace();}
  // いくつも選んでいるとき：押したボタン・変えた値を、選んである全部に当てる。何も変わらない物（部分を選ぶ・刻みを変えるなど、画面だけのボタン）は、ふつうに押したことにする
  {const B=FI.lastElementChild;let nat=false;const hit=e=>{const b=!nat&&multi()&&e.target.closest&&e.target.closest('button,input,select');return b&&b.closest('.bpk')&&!b.closest('#adjBody')&&b.dataset.hfs==null&&bsig(b)?b:null;};
    B.addEventListener('click',e=>{const b=hit(e);if(!b||b.tagName!=='BUTTON')return;e.preventDefault();e.stopImmediatePropagation();const s=snapshot();all(again(bsig(b)));if(snapshot()===s){nat=true;try{b.click();}finally{nat=false;}}},true);
    for(const t of['input','change'])B.addEventListener(t,e=>{const b=hit(e);if(!b||b.tagName==='BUTTON')return;e.stopImmediatePropagation();if(t==='change')all(again(bsig(b),b.type==='checkbox'?b.checked:b.value));},true);}
  // 開く・閉じる。縦長の画面でも棚はしまわない：しまうと十字と帯が下へ動いて、一覧が下に開き、続けて押す所もずれるため（作者の指示 2026-12-26「下方向にタブが開くのを上方向にする」）
  function fiSet(v){BPAD.fi=v;if(v){BPAD.win=false;BPAD.al=false;}else FI.style.display='none';}
  // 場所：名前の場所から上へ。左のふちの「戻す・撤去」などに重ねない。スマホの横は、棚の上に重ねる
  function fiPlace(){if(FI.style.display==='none')return;const H=$('bpH'),h=H.getBoundingClientRect(),m=$($('bpM').offsetHeight?'bpM':'bpMi').getBoundingClientRect(),K=winK('bpL'),p=pal.getBoundingClientRect();let x,y,w,b;
    if(UIL.short){x=p.left;w=p.width;y=p.top;b=innerHeight-8;}else{const sm=innerWidth<=560,e=E_.getBoundingClientRect();b=Math.min(h.height?cenKind()||innerWidth<=560&&!armed()?h.bottom:h.top-8:m.top-8,innerHeight-8);x=Math.max(8,e.left<innerWidth/2?e.right+8:(S_.getBoundingClientRect().right||72)+8);w=Math.min(412*K,(sm&&e.left>innerWidth/2?e.left:innerWidth)-8-x);y=64;if(b-y<200)y=8;}
    /* 弾薬庫：車両の上の印を押すので、車両を隠さない所に置く。横長は十字の右のいちばん下、縦長は棚の上 */if(!UIL.short&&!cenKind()&&BPAD.cf==='am'&&catOpen()&&!document.body.classList.contains('land')){if(p.height>150&&!pal.classList.contains('collapsed')){x=p.left+8;w=p.width-16;b=innerHeight-8;y=p.top;}}
    else if(!UIL.short&&!cenKind()&&BPAD.cf==='am'&&catOpen()){const u=$('bpU').getBoundingClientRect(),q=R_.getBoundingClientRect(),W=q.left-u.right-24;if(W>=280){x=u.right+12;w=Math.min(400,W);b=innerHeight-8;y=innerHeight/2;}}
    /* 開いている部品一覧に重ねない：その右から出す（作者の指示 2027-01-01） */if(!UIL.short&&BPAD.cf!=='am'){const q=$('plW'),r=q&&getComputedStyle(q).display!=='none'&&q.getBoundingClientRect(),R=(document.body.classList.contains('land')?p.left:innerWidth)-8;if(r&&r.width&&r.left<x+w&&r.right>x&&r.top<b&&r.bottom>y){if(R-r.right-8>=250){x=r.right+8;w=Math.min(w,R-x);}else if(r.height<80&&b-r.bottom-8>=200)y=r.bottom+8;}
      /* 戦闘能力の札（js/power-card.js）は棚のとなりへよけるので、その分をあける */const c=$('vpW');if(innerWidth>=700&&c&&c.classList.contains('on')&&VPC.open.bld!==0&&!c.dataset.lay){const m=R-c.offsetWidth*winK('vpW')-8-x;if(m>=250)w=Math.min(w,m);}}
    FI.style.left=x+'px';FI.style.width=w/K+'px';FI.style.maxHeight=(b-y)/K+'px';FI.style.transform=K===1?'':`scale(${K})`;FI.style.bottom=innerHeight-b+'px';FI.classList.toggle('sm',w/K<340);if(!UIL.short&&(cenKind()||innerWidth<=560&&!armed()))H.style.visibility='hidden';}
  {const _s=selWinRender;selWinRender=function(){const r=_s.apply(this,arguments);try{split();}catch(e){console.error(e);}draw();return r;};}
  {const _s=showSel;showSel=function(){const r=_s.apply(this,arguments);if(BPAD.on&&!document.getElementById('adjSel')){fiDraw(null);draw();}return r;};}
  {const _p=pickTool;pickTool=function(k){// 選んである部品をもう一度押したら、手から離す
    if(BPAD.on&&k===tool&&k!=='select'&&BPAD.tap){BPAD.tap=false;return _p.call(this,'select');}if(BPAD.on&&k==='boxsel'){/* ショートカットも、横の切り替えと同じ状態にする */if(armed())_p.call(this,'select');smSet(true);return;}const r=_p.apply(this,arguments);draw();return r;};}
  pal.addEventListener('click',e=>{const b=e.target.closest('#items [data-tool]');BPAD.tap=!!b&&b.dataset.tool===tool;setTimeout(()=>BPAD.tap=false,0);},true);
  $('adjWin').querySelector('.ax').onclick=e=>{e.stopPropagation();if(BPAD.on&&cenKind()){BPAD.win=false;selWinRender();return;}if(!BPAD.on&&selActive()){clear();return;}ADJ.open=false;adjSave();buildPalette();};
  const loop=()=>{aim();requestAnimationFrame(loop);};requestAnimationFrame(loop);
  // 見回り：前と同じ状態なら何もしない（大きい車両で draw が重く、1秒に5回コマが落ちたため）
  let tk='';setInterval(()=>{const D=document.body.classList,p=pending,c=[editMode,mode,tool,DRIVE.on,D.contains('titling'),D.contains('basing'),D.contains('dmed'),BPAD.on&&(BPAD.al||BPAD.fi)?Object.values($('bpM').getBoundingClientRect().toJSON()).map(Math.round):'',pal.className,UIL.on,CW,CH,curLv,palTab[editMode],history.length,redoStack.length,symTabOk(),symOn(),p&&p.kind,cenKind(),SELE&&SELE.K,SELB&&SELB.k,bsQ(),SELG&&[SELG.kind,SELG.i,SELG.j,SELG.pt],SELD&&SELD.key,[...selSet].join(),$('adjWin').style.display,$('side').className,!!CFG.tb,!!CFG.bldg].join('|');if(c===tk)return;tk=c;draw();},200);
  {const _d=stopDrive;stopDrive=function(){const on=DRIVE.on,r=_d.apply(this,arguments);if(on&&BUILDMODE&&editMode==='view'&&cityAt(VEH.x,VEH.z)){setEditMode('ext');setView('iso');}draw();return r;};}
  {const _d=startDrive;startDrive=function(){const r=_d.apply(this,arguments);draw();return r;};}
  /* ---- 見た目（感覚重視：飾らない。だいだい＝いま選んでいる物だけ） ---- */
  document.head.append(mk('style',{textContent:`
#bpL,#bpR,#bpS,#bpE{display:none}.bpx{display:none!important}.bpm{display:none}
body.bpt #bpE:not(#x){display:flex;flex-direction:column;gap:6px;position:fixed;left:8px;top:204px;width:64px;padding:12px 0 0;background:none;border:0;border-radius:0;z-index:4;pointer-events:none;overflow:visible}body.bpt #bpE>*{pointer-events:auto}body.bpt #bpE button{width:64px;min-height:44px;font-size:15px;line-height:1.15;padding:2px 0}#bpE #bpUndo,#bpE #bpRedo{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:13px}#bpE button:disabled,#bpE button.off{color:#857b6d;border-color:#40392f}#bpE svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:square}
body.bpt #top{background:none;border:0;padding:0;gap:8px;overflow:visible;pointer-events:none;top:8px}body.bpt #top>*{pointer-events:auto;order:3}
body.bpt #top button,body.bpt #vehName{min-height:48px;border-radius:6px;font-size:15px;background:#24211e;border:1px solid #5b5145;color:var(--tx)}
body.bpt #top .ttl,body.bpt #top #bDay,body.bpt #top #bCfg,body.bpt #bBattle,body.bpt #top #bCrewP,body.bp #bView,body.bp #clock,body.bp #bStop,body.bp #bSpeed,body.bpt #buildBadge{display:none!important}
body.bpt #top #bMenu{order:0;position:static;width:48px;padding:0;font-size:22px;box-shadow:none}body.bpt #top #vehName{order:1;display:flex!important;align-items:center;padding:0 14px;max-width:300px;overflow:hidden;white-space:nowrap;flex-shrink:1;margin:0;flex-direction:column;align-items:flex-start;justify-content:center;line-height:1.25}body.bpt #vehName small{margin:0;font-size:12px;line-height:1.2}
body.bpt #top #modeSeg{order:2;margin:0 auto;display:flex;gap:8px;background:none;border:0;padding:0;overflow:visible}body.bpt #modeSeg button{min-width:92px;border-right:1px solid #5b5145}body.bpt #modeSeg [data-m=view]{display:none}body.bpt #top .sp{display:none}body.tmod.bpt #top #vehName{margin-right:auto}body.tmod #viewbar [data-v=under]{display:none}
body.bpt #top button.on{background:var(--ac);color:#2a1a08;border-color:var(--ac)}body.bpt #top button:disabled{opacity:.38}
body.bpt #topMenu{background:#1b1917!important;left:8px;right:auto!important;transform-origin:0 0!important}
body.bp #bpS:not(#x){display:flex;flex-direction:column;gap:6px;position:fixed;left:8px;top:64px;z-index:4}
#bpS button,#bpL button,#bpR button,#bpE button,#bpF .it,#bpFw button,#bpN button{min-height:48px;border-radius:6px;font-size:15px;background:#24211e;border:1px solid #5b5145;color:var(--tx);padding:4px 8px;touch-action:none;-webkit-touch-callout:none}body.bp #bpS button{width:64px;min-height:44px}
#bpS button.on,#bpL button.on,#bpR button.on,#bpE button.on,#bpF .it.on,#bpFw .on:not(.sv){background:var(--ac);color:#2a1a08;border-color:var(--ac)}#bpL button.hit,#bpN button.hit{background:#f6d9a8;color:#2a1a08}
#bpL button:disabled,#bpM button.off{opacity:.5}#bpL.off #bpP button,#bpL.off #bpU small{color:#94897a}#bpL.off .bpd svg{fill:#94897a}#bpL.off .bpd[data-d="0"]:not(.hit){background:#3b352e;color:#94897a}#bpR button.off{color:#857b6d;border-color:#40392f}
body.bp #bpL,body.bp #bpR{background:none;border:0;border-radius:0;z-index:4;pointer-events:none;padding-top:16px}body.bp #bpL>*,body.bp #bpR>*{pointer-events:auto}
body.bp #bpL{display:flex;flex-direction:column;gap:8px;left:8px;bottom:8px;width:max-content}
#bpH{display:flex;align-items:center;gap:8px;min-height:48px;background:#24211e;border:1px solid #5b5145;border-radius:6px;padding:0 0 0 12px;font-size:14px;width:max-content;max-width:min(520px,calc(100vw - 16px))}#bpH b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}#bpH b:empty{display:none}#bpH span{color:#d9ccb6}#bpH span:empty{display:none}#bpA{display:flex;gap:8px;margin-left:auto}#bpL #bpA button{border-width:0 0 0 1px;border-radius:0 6px 6px 0;min-height:46px;white-space:nowrap;padding:4px 14px}
#bpT{display:flex;gap:8px;width:max-content;max-width:calc(100vw - 16px)}#bpT #bpH{max-width:min(520px,calc(100vw - 88px))}#bpL #bpMi{flex:none;width:54px;min-height:44px;align-self:flex-end;padding:2px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}#bpL #bpMi.off{color:#94897a}#bpMi small{font-size:12px;line-height:1.1;white-space:nowrap}#bpMi svg{width:28px;height:24px;fill:none;stroke:currentColor;stroke-width:1.5;display:block;pointer-events:none}#bpMi .c{fill:currentColor}#bpMi .k{stroke-dasharray:3 2}#bpM{display:flex;gap:8px}.bps{display:flex;gap:8px}#bpM button{min-width:84px}#bpPal{display:none}
#bpM #bpAl,#bpM #bpFi{min-width:0;width:60px;padding:2px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;flex:none!important}#bpAl small,#bpFi small{font-size:12px;line-height:1.1}#bpAl svg,#bpFi svg{width:24px;height:24px}#bpL.off #bpAl{color:#94897a}
#bpAw{display:none;position:fixed;z-index:5;gap:8px;transform-origin:0 0}body:not(.bp) #bpAw,body.dmed #bpAw{display:none!important}#bpAw button{width:100%;height:56px;padding:3px 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:6px;font-size:14px;line-height:1.15;background:#24211e;border:1px solid #5b5145;color:var(--tx);touch-action:manipulation}#bpAw button:active{background:#f6d9a8;color:#2a1a08}#bpAw svg{width:28px;height:28px}#bpAw.sm{gap:5px}#bpAw.sm button{height:46px;font-size:13px;gap:1px;padding:2px 0}#bpAw.sm svg{width:24px;height:24px}
#bpAl svg,#bpFi svg,#bpAw svg,#bpFw svg{fill:none;stroke:currentColor;stroke-width:2;display:block}#bpAl .f,#bpAw .f{fill:currentColor;fill-opacity:.28;stroke:none}#bpAl .c,#bpAw .c,#bpAw .s,#bpFw .s{fill:currentColor;stroke:none}#bpAl .k,#bpAw .k{stroke-width:1.5}
#bpFw{display:none;position:fixed;z-index:12;flex-direction:column;background:#1e1b18;border:2px solid #8a7c68;border-radius:8px;transform-origin:0 100%;overflow:hidden}body:not(.bp) #bpFw,body.dmed #bpFw{display:none!important}
.bpfh{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;flex:none}.bpfh b{flex:1;min-width:0;font-size:15px;line-height:1.3}.bpfh button[data-f=back]{margin-left:-6px;white-space:nowrap}#bpFw .bpfh button{min-width:44px;min-height:44px}
.bpfb{overflow-y:auto;padding:2px 8px 8px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#6b6053 transparent}.bpg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#bpFw .bpg button{height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:14px;line-height:1.15;padding:3px 2px;touch-action:manipulation}.bpg svg{width:26px;height:26px}#bpFw.sm .bpg{grid-template-columns:repeat(2,minmax(0,1fr))}#bpFw.sm .bpg button{font-size:13px}
body.bp #adjWin{display:none!important}.bpy{display:none!important}.bpfb>#adjBody{padding:0;gap:8px;max-height:none;overflow:visible;flex:none}.bpk{display:flex;flex-wrap:wrap;gap:8px}.bpk>.it{flex:1 1 64px;max-width:none;min-width:0!important;padding:4px 2px;font-size:14px;line-height:1.2;touch-action:manipulation}.bpk>.it small{display:block;font-size:12px}.bpk .ahd{flex-basis:100%;font-size:14px;color:#ffb964;font-weight:700;margin-top:4px}#bpFw .bpk .sv{flex:0 0 100%!important;width:100%;display:flex;flex-direction:row;align-items:baseline;justify-content:flex-start;min-height:0;background:none;border:0;color:var(--tx);text-align:left;padding:4px 2px 0;font-weight:700}#bpFw .bpk .sv small{display:inline;margin-left:8px;color:#d9ccb6}#bpFw.sm .bpn{grid-template-columns:42px 46px minmax(0,1fr) 46px;gap:4px;font-size:13px}#bpFw.sm .bpn button{font-size:13px;padding:0}
#bpP{display:flex;gap:12px;align-items:center}#bpX{position:relative;width:216px;height:216px;border-radius:50%;background:#1b1917;border:2px solid #5b5145;flex:none}
#bpL .bpd{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;padding:0;border-radius:50%;border:0;background:#3b352e;will-change:transform}.bpd i{position:absolute;left:14px;top:14px;width:24px;height:24px;display:block;pointer-events:none}.bpd svg{width:100%;height:100%;fill:#f1e6d4;display:block}.bpd b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;flex-direction:column;line-height:1.1;white-space:nowrap}#bpL .bpd b small{font-size:12px;font-weight:400;color:inherit;margin:0}
#bpL .bpd[data-d="0"]:not(.hit){background:#e9dcc3;color:#1b1917}
#bpL #bpC{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;padding:0;font-size:15px;font-weight:700;border-width:2px}
.bpz{display:none}#bpL[data-md=size] .bpd,#bpL[data-md=size] #bpU{display:none}#bpL[data-md=size] .bpz{display:flex;flex-direction:column;align-items:center;justify-content:center;position:absolute;left:52px;width:108px;height:58px;font-size:20px;line-height:1.1;top:10px}#bpL[data-md=size] .bpz[data-z="-1"]{top:auto;bottom:10px}.bpz small{font-size:13px}
#bpU{display:flex;flex-direction:column;gap:12px}#bpU button{width:68px;height:84px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:16px;line-height:1.2}#bpU span{font-size:20px;line-height:1}#bpU small{font-size:13px;color:#d9ccb6}#bpU .hit small{color:inherit}
body.bp #bpR{display:flex;flex-direction:column;gap:8px;right:calc(var(--pw,0px) + 16px);bottom:8px;width:112px}#bpR button{min-height:56px;font-size:16px}#bpE>#bpSm{position:absolute;left:calc(100% + 8px);z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation}body.bpt #bpE #bpSm{font-size:14px}#bpSm svg .c{fill:currentColor;stroke:none}#bpQ{position:absolute;left:calc(100% + 8px);bottom:0;display:flex;gap:8px;z-index:6}body.bpt #bpE #bpQ button{white-space:nowrap;width:96px}
body.bphide #top,body.bphide #pal,body.bphide #bpR,body.bphide #side,body.bphide #bpLv,body.bphide #bpVw{display:none!important}
body.bp #lvbar,body.bp #viewbar,body.bp #side{top:64px!important;left:var(--bx,80px)!important;right:auto!important;max-height:calc(100vh - 410px);overflow-y:auto;background:#1e1b18}body.bp #side{max-height:calc(100vh - 410px)!important;z-index:5}body.bp:not(.bplv) #lvbar,body.bp:not(.bpvw) #viewbar{display:none!important}body.bp.bpvw #viewbar{display:flex!important}
body.bp #lvbar button,body.bp #viewbar button{min-height:44px;font-size:14px}body.bp #viewbar{width:136px}body.bp .pgrip::before{background:#8a7c68!important;box-shadow:none}#bpF,.bp #items,.bp #tabs .tg,.bp #adjBody,.bp #lvbar,.bp #viewbar,.bp #side{scrollbar-width:thin;scrollbar-color:#6b6053 transparent}body.bp #adjBody [style*="repeat(15"]{grid-template-columns:repeat(auto-fill,minmax(44px,1fr))!important;grid-auto-rows:44px!important;gap:6px!important;max-width:100%!important;width:100%!important}
/* しまった物：青緑の札。だいだい（いま選んでいる物）と分け、背景の工房にもない色にする */
body.bp .pfold>.pgrip,body.bp #adjWin.pfold>.ah,#bpL #bpPal.fold,#bpS #bpHide.fold{background:#8fc4b6;color:#12211d;border:2px solid #12211d;border-radius:8px;font-weight:700}
body.bp .pfold:not(#x){background:none!important;border:0!important;box-shadow:none}body.bp .pfold>.pgrip{height:calc(52px/var(--wk,1))}body.bp .pfold>.pgrip::before{display:none}body.bp .panel.pfold>.pgrip.pgrip::after{color:#12211d;font-size:calc(15px/var(--wk,1));content:'▲ ' attr(data-n)}
body.land.bp #pal.pfold{right:0;bottom:auto}body.bp #pal.pfold>.pgrip{height:calc(64px/var(--wk,1));min-width:calc(116px/var(--wk,1));border-radius:8px 0 0 8px;border-right:0}body.bp #pal.pfold.panel>.pgrip.pgrip::after{content:'◀ 部品';font-size:calc(17px/var(--wk,1))}
body.bp #adjWin.pfold>.ah{min-height:52px;gap:8px;padding:0 4px 0 12px}body.bp #adjWin.pfold .at{color:#12211d}body.bp #adjWin.pfold>.ah::before{content:'▼'}body.bp #adjWin.pfold .ag{display:none}body.bp #adjWin.pfold .ax{color:#12211d;background:none;border:0}
/* たたんだ十字：左右対称のボタンと札だけ。縦長では、棚を開け閉めする帯も残す */
body.bp #bpL.pfold>#bpT{display:flex!important}#bpL.pfold #bpH{display:none}body.bp:not(.land) #bpL.pfold>#bpM{display:flex!important}body.bp #bpL.pfold:not(#x){gap:8px!important;align-items:flex-start}body.bp:not(.land) #bpL.pfold:not(#x){align-items:stretch}body.bp:not(.land) #bpL.pfold>.pgrip{order:2;align-self:flex-start;margin-left:8px}body.bplf.land #bpAw{display:none!important}
body.bpt #bpE.pfold:not(#x){width:64px!important;min-width:64px!important;padding:10px 0 0!important}#bpE.pfold>.pgrip.pgrip{min-width:0;width:64px;padding:0 2px;height:52px;background:#8fc4b6;border:2px solid #12211d;border-radius:8px;box-sizing:border-box}body.bpt #bpE.pfold.panel>.pgrip.pgrip::after{content:'▼ 戻す\\A・撤去';white-space:pre;text-align:center;font-size:13px;line-height:1.25;color:#12211d;position:static;border:0;font-weight:700}body.bpt #bpE.pfold>.pgrip::before{display:none}
#bpS #bpHide.fold{width:auto;min-width:128px;padding:4px 12px}
/* 棚 */
body.bp #palTools,body.bp #opts,body.bp #bCol,body.bp #itScroll,body.bp #tabs .tg em,body.bp #tabs .tg i{display:none!important}
body.bp #pal{background:#1e1b18;border-radius:8px}
body.land.bp #pal{top:64px;grid-template-columns:84px minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:8px;padding:16px 8px 8px}
body.land.bp #tabs .tg{grid-column:1;grid-row:1/3;gap:8px;overflow:hidden auto}body.bp #tabs .tg button,body.bp #tabs .ts button{min-height:46px;border-radius:6px;font-size:14px;line-height:1.2;white-space:normal;padding:4px 4px;flex:none}
body.land.bp #tabs .ts{display:flex;flex-direction:column;flex-wrap:nowrap;gap:8px;flex:none;padding-left:8px;border-left:3px solid var(--ac);overflow:visible}body.land.bp #tabs .ts button{min-height:44px;font-weight:400}
body.land.bp #tabs .tsr{display:none}
body.land.bp #palR{grid-column:2;grid-row:1;padding-bottom:0;min-width:0}body.land.bp #items{grid-template-columns:repeat(var(--bc,1),minmax(0,1fr));gap:8px}
body.bp #items>.it{min-height:92px;border-radius:6px;font-size:14px;justify-content:center}body.bp #items>.it img{width:min(100%,108px);height:62px;object-fit:contain}body.bp #items>.it small{font-size:12px}
body.bp #adjBody [data-pcol]{width:auto!important;min-width:44px!important;height:44px!important;flex:0 0 44px}body.land.bp #tabs .tg{width:84px}#bpF{display:none}body.bp #bpF{display:flex;gap:8px;min-width:0}body.land.bp #bpF{grid-column:2;grid-row:2;flex-direction:column}#bpF .it{flex:1 1 auto;min-width:0;max-width:none;min-height:44px;line-height:1.2}#bpF .it small{display:block}
body.bp #palHelp.show{z-index:30;background:#24211e;border:1px solid #5b5145;font-size:14px;line-height:1.6}body.bp #adjWin{border-radius:8px;border-color:#5b5145;box-shadow:none;background:#1e1b18;bottom:auto}body.land.bp #adjWin:not(#x){left:auto;right:calc(100% + 8px)!important;top:0;width:min(348px,calc(100vw - var(--pw) - 100px));max-height:calc(100vh - 64px - 8px - 216px)}
body.land.bp #toast{top:auto!important;bottom:16px;left:calc((100vw - var(--pw) + 172px)/2)!important;max-width:calc(100vw - var(--pw) - 460px)!important;border-radius:6px;text-align:center}body.bp:not(.land) #toast{top:64px;max-width:calc(100vw - 160px)}
body.bp #adjWin .ax{min-width:48px;min-height:44px}body.bp #adjWin .at{color:var(--tx);font-size:15px}body.bp #adjBody .it{min-height:48px;border-radius:6px;font-size:14px}body.bp #adjBody{gap:8px;overscroll-behavior:contain}body.bp #adjSel{gap:8px}body.bp #adjBody .ahd{font-size:14px}
.bphow{display:flex;flex-wrap:wrap;gap:8px;flex-basis:100%}.bphow .it{max-width:none;flex:1 1 40%}#adjBody.selm .bphow{display:none}
#bpN{flex-basis:100%;display:flex;flex-direction:column;gap:8px}#bpN p{margin:6px 0 0;font-size:14px;color:#d9ccb6;flex-basis:100%}.bpn{display:grid;grid-template-columns:76px 66px minmax(0,1fr) 66px;gap:8px;align-items:center;font-size:14px}#bpN button{font-size:14px;min-height:44px;padding:2px 4px}.bpn label{display:flex;align-items:center;justify-content:center;gap:3px;min-width:0}.bpn label i{font-style:normal;color:#d9ccb6}.bpn input{width:100%;min-width:0;height:44px;border-radius:6px;border:1px solid #5b5145;background:#0f0e0c;color:#fff;font-size:16px;text-align:center;padding:0 2px}
.bpz0{display:flex;flex-wrap:wrap;gap:8px}.bpz0 button{flex:1 1 30%}.bpe{font-size:14px;line-height:1.6;padding:8px}
/* 縦長：いちばん下に、棚か小窓のどちらか1つ。その上に「動かす・回す・大きさ・部品」の帯、さらに上に十字と形と色（作者の指示 2026-12-26）。
   棚と小窓は同じ高さにする＝入れ替わっても十字の場所が動かない */
body.bp:not(.land){--bz:232px;--sz:320px;--lo:0px}body.bpslot:not(.land):not(.bphide){--lo:var(--sz)}
body.bp:not(.land) #bpL{left:0;right:0;bottom:var(--lo);width:auto;padding:16px 0 0;gap:8px;height:auto}body.bp:not(.land) #bpT{margin-left:8px}body.bp:not(.land) #bpM{order:3;background:#1e1b18;border-top:1px solid #5b5145;padding:8px;justify-content:space-between}body.bp:not(.land) #bpPal{display:block}body.bp:not(.land) .bps{flex:1}body.bp:not(.land) #bpM button{min-width:0;flex:1}body.bp:not(.land) #bpPal{flex:0 0 22%!important}
body.bp:not(.land) #bpP{height:calc(var(--bz) - 8px);padding:0 0 0 8px;gap:10px;pointer-events:none}body.bp:not(.land) #bpP>*{pointer-events:auto}
body.bp:not(.land) #bpR{right:8px;bottom:calc(var(--lo) + 65px);height:auto;padding:16px 0 8px;justify-content:flex-end;width:104px}
body.bp:not(.land) #pal{left:0;right:0;bottom:0;width:auto;height:var(--sz);max-height:none;border-radius:0;border-width:0;padding:0 8px 8px;z-index:6;gap:8px}body.bp:not(.land) #pal.collapsed{background:none;border-color:transparent;pointer-events:none}body.bp:not(.land) #pal.collapsed>:not(#adjWin){display:none!important}body.bp:not(.land) #pal>.pgrip{display:none}
body.bp:not(.land) #lvbar,body.bp:not(.land) #viewbar,body.bp:not(.land) #side{max-height:calc(100vh - var(--bz) - var(--sz) - 193px)!important}body.bpt:not(.bp) #lvbar,body.bpt:not(.bp) #viewbar{left:80px!important}
body.bp:not(.land) #palB{flex:1;min-height:0}body.bp:not(.land) #palR{min-height:0}body.bp:not(.land) #items{max-height:none;flex:1;align-content:flex-start}body.bp:not(.land) #tabs{gap:8px}body.bp:not(.land) #tabs .tg,body.bp:not(.land) #tabs .ts{gap:8px;flex-wrap:nowrap;overflow-x:auto}body.bp:not(.land) #bpF{flex:none}body.bp:not(.land) #bpF .it{flex:none;padding:4px 14px;white-space:nowrap}body.bp:not(.land) #tabs .tg button,body.bp:not(.land) #tabs .ts button{white-space:nowrap;padding:4px 14px;min-height:44px}
body.bp:not(.land) #adjWin{left:0;right:0;top:0;bottom:0;width:auto;max-height:none!important;border-radius:0;pointer-events:auto;transform:none!important;translate:none!important}
body.bp:not(.land) #bpL,body.bp:not(.land) #bpR,body.bp:not(.land) #pal{translate:none!important}body.bp:not(.land) #adjWin .ag{display:none}
/* 幅のせまいスマホ：左のふちは階・視点・隠すで埋まるので、4つの小窓は右のふち（形と色の上）に出す */
@media (max-width:560px){body.bp:not(.land){--bz:212px;--sz:244px}body.bpt:not(.land) #bpE:not(#x){left:auto;right:8px;top:104px;translate:none!important}body.bpt #bpE button{min-height:44px}#bpQ,#bpE>#bpSm{left:auto;right:calc(100% + 8px)}body.bpt:not(.land) #bpE #bpSm{width:50px}body.bpt #top{flex-wrap:wrap}body.bpt #top #vehName{order:9;margin:0 0 0 72px;min-height:44px;padding:0 10px;font-size:14px;max-width:calc(100vw - 100px)}body.bpt:not(.bp) #top #vehName{display:none!important}body.bpt:not(.bp) #top>*{flex:0 0 auto}body.bpt:not(.bp) #lvbar{top:116px!important}body.bp #bpS button{min-height:44px}body.bp:not(.land) #lvbar,body.bp:not(.land) #viewbar,body.bp:not(.land) #side{top:116px!important}body.bpt #modeSeg button{min-width:0;padding:4px 7px}body.bpt #top{gap:6px}body.bpt #bDrive,body.bpt #bTmX{padding:4px 8px!important}body.bpt #top #modeSeg{gap:6px}body.bpt #top button{font-size:14px}body.bp:not(.land) #bpM,body.bp:not(.land) .bps{gap:5px}body.bp:not(.land) #bpM button{padding:4px 1px}#bpM #bpAl,#bpM #bpFi{width:50px}body.bp:not(.land) #bpPal{flex:0 0 66px!important;font-size:14px}#bpX{transform:scale(.9);margin:0 -10px}#bpU button{width:58px}body.bp:not(.land) #bpR{width:92px}body.bp:not(.land) #lvbar,body.bp:not(.land) #viewbar,body.bp:not(.land) #side{max-height:calc(100vh - var(--bz) - var(--sz) - 189px)!important}body.bplv:not(.land) #bpT,body.bpvw:not(.land) #bpT{display:none}#bpT #bpH{max-width:calc(100vw - 160px)}}
/* 低い横長（1024×768 など）：左のふちに全部が収まるよう、少しつめる */
@media (max-height:800px) and (min-height:560px){body.land.bp #bpS button,body.land.bpt #bpE button{min-height:40px}body.land.bp #bpS:not(#x),body.land.bpt #bpE:not(#x){gap:5px}body.land.bpt #bpE:not(#x){top:192px}body.land.bp #bpX{transform:scale(.92);margin:-8px}}
/* スマホの横 */
body.short #bpS #bpHide.fold{width:64px;min-width:0;padding:2px 4px;font-size:13px;line-height:1.25}
body.short.bp #toast{top:54px!important;bottom:auto!important;left:calc((100vw - var(--pw))/2)!important;max-width:calc(100vw - var(--pw) - 180px)!important}
body.short.bp #pal{top:56px}body.short.bpt #top{top:4px;padding:0}body.short.bpt #top button,body.short.bpt #vehName{min-height:44px}body.short.bp #bpS{top:54px!important}body.short.bp #bpS button{min-height:44px}body.short.bp #lvbar,body.short.bp #viewbar,body.short.bp #side{top:54px!important;max-height:calc(100vh - 62px)!important;width:auto;z-index:7}
body.short.bpt #bpE:not(#x){left:auto;right:calc(var(--pw,0px) + 16px);top:52px;gap:6px}body.short.bpt #bpE button{min-height:44px}body.short #bpQ,body.short #bpE>#bpSm{left:auto;right:calc(100% + 8px)}body.short #bpE>#bpSm{margin-top:22px}body.short.bp #bpL{left:80px}body.short.bp #bpT{position:absolute;bottom:100%;left:0}body.short.bp #bpT #bpH{max-width:calc(100vw - var(--pw,0px) - 240px)}body.short.bp #bpX{transform:scale(.88);margin:-12px}body.short.bp #bpU button{height:70px}body.short.bp #bpR button{min-height:48px}body.short.bp #adjWin:not(#x):not(#y){right:0!important;top:0;bottom:0;width:auto;left:0;height:100%;max-height:none!important;z-index:8}body.short.bp #adjWin.pfold:not(#x):not(#y){bottom:auto;height:auto}body.short.bp .bpn{grid-template-columns:44px 46px minmax(0,1fr) 46px;gap:5px}body.short.bp #bpN .bpn button{font-size:12px;padding:0}
`}));
  draw();
});
