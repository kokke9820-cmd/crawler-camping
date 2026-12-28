'use strict';
/* ==== コースを設計する画面（作者の選択 2026-12-28。配置案1「指で道を引いて、地面を塗る」） ====
   ・左の道具：道を引く・地面を塗る・坂を置く・岩を置く・消す。真ん中は真上からの地図、右は道具ごとの選ぶ物と、1周の長さなど
   ・道：何もない所から長くなぞると、新しい1周になる。道の上から道の上までなぞると、その間だけ引き直す。丸をつまむと曲がりが変わり、道を押すと丸がふえる
   ・「走ってみる」は、保存していない形のまま走れる。やめると、この画面へ戻る（直して試すをくり返せるように）
   コースの形と地面は js/course-own.js、最初の画面は js/race-ui.js */
let ceOpen=()=>{};
if(BUILDMODE)afterLoad(()=>{const $=id=>document.getElementById(id);
  const css=document.createElement('style');css.textContent=`
#ceW{grid-template:auto minmax(0,1fr)/200px minmax(0,1fr) 260px;grid-template-areas:"h h h" "t c o"}
#ceT{grid-area:t;display:flex;flex-direction:column;gap:10px}.rcW .ceB{min-height:52px;padding:0 14px;border:2px solid #7d6b55;border-radius:9px;background:#33281e;font-weight:700;font-size:18px}.rcW .ceB:active{border-color:#ffb04a}.rcW .ceB.on{background:#ffb04a;color:#2a1a08;border-color:#fff1d6}
#ceC{grid-area:c;min-width:0;min-height:0;display:flex;align-items:flex-start;justify-content:center}#ceC canvas{display:block;border:2px solid #fff1d6;border-radius:8px;box-sizing:border-box;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
#ceO{grid-area:o;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:14px;font-size:16px;line-height:1.55;scrollbar-width:thin;scrollbar-color:#a08a6c transparent}#ceO .g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#ceO .g.g2{grid-template-columns:1fr 1fr}#ceO .g.g4{grid-template-columns:repeat(4,1fr)}#ceO .g .ceB{padding:0 4px;font-size:17px;min-width:0}#ceO .k{display:flex;align-items:center;gap:8px;padding:0 8px!important;justify-content:flex-start}#ceO .k canvas{width:34px;height:34px;border-radius:5px;flex:none}
#ceI b{font-size:22px;font-variant-numeric:tabular-nums}#ceI .ng{color:#ff9a78}#ceM{color:#d8c4a0}#ceO p{margin:0}
.ceD{position:fixed;inset:0;z-index:78;display:none;align-items:center;justify-content:center;background:rgba(10,7,4,.6)}.ceD.on{display:flex}.ceD>div{box-sizing:border-box;width:min(460px,92vw);max-height:92vh;overflow:auto;padding:20px;border-radius:12px;background:#2c221a;border:2px solid #fff1d6;color:#fff1d6;font-size:17px;line-height:1.6}.ceD h3{margin:0 0 12px;font-size:22px}.ceD input{box-sizing:border-box;width:100%;height:50px;padding:0 12px;border:2px solid #7d6b55;border-radius:9px;background:#1a130d;color:#fff1d6;font:600 18px/1 inherit;font-family:inherit}.ceD .v{display:flex;flex-direction:column;gap:10px;margin-top:16px}.ceD button{font-family:inherit;color:#fff1d6;cursor:pointer;touch-action:manipulation}.ceD .rcGo2{background:#ffb04a;color:#2a1a08;border-color:#fff1d6}.ceD button:focus-visible,.ceD input:focus-visible{outline:3px solid #ffd24a;outline-offset:1px}
#ceW .arB:disabled{opacity:.4;cursor:default}#ceGo{min-width:0!important;min-height:48px!important;font-size:18px!important}
@media (max-width:1100px) and (min-width:761px){#ceW{grid-template-columns:150px minmax(0,1fr) 216px}#ceO .g .ceB,.rcW .ceB{font-size:16px}}
@media (max-width:760px){#ceS>div{margin:0 0 4px!important}#ceS>.g+div{margin-top:8px!important}#ceW{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "c" "t" "o"}#ceT{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#ceT .ceB{padding:0 2px;font-size:14px;line-height:1.2;min-height:48px}#ceW .rcH h2{margin-right:auto}#ceW .rcH .arB{padding:0 10px;font-size:15px}#ceO{gap:8px;font-size:15px;line-height:1.4}#ceO .ceB{min-height:46px}#ceO .g.g2{grid-template-columns:repeat(3,1fr)}#ceO .k{font-size:14px!important;gap:5px;padding:0 5px!important}#ceO .k canvas{width:26px;height:26px}}
@media (max-width:900px) and (min-width:761px) and (min-height:900px){#ceW{grid-template:auto auto auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "c" "t" "o"}#ceT{flex-direction:row}#ceT .ceB{flex:1}#ceO .g,#ceO .g.g2,#ceO .g.g4{grid-template-columns:repeat(6,1fr)}}
@media (max-height:640px) and (min-width:761px){#ceT{gap:6px}#ceT .ceB{min-height:44px;font-size:16px}#ceO{gap:8px;font-size:14px;line-height:1.4}#ceO .ceB{min-height:44px}#ceW .rcH{padding-right:0}#ceW .rcH .arB{padding:0 12px;font-size:16px}#ceGo{min-height:46px!important}}`;document.head.append(css);
  const mk=(id,h,c)=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;e.className=c;document.body.append(e);return e;};
  const TL=[['road','道を引く'],['paint','地面を塗る'],['hill','坂を置く'],['rock','岩を置く'],['del','消す']];
  const W=mk('ceW',`<div class="rcH"><button type="button" class="arB" id="ceX">戻る</button><h2>コースを作る</h2><button type="button" class="arB" id="ceU">もどす</button><button type="button" class="arB" id="ceR">やり直す</button><button type="button" class="arB" id="ceN">名前・保存</button><button type="button" class="arB rcGo" id="ceGo">走ってみる</button></div>
    <div id="ceT">${TL.map(([k,n])=>`<button type="button" class="ceB" data-t="${k}">${n}</button>`).join('')}</div><div id="ceC"><canvas role="img" aria-label="真上から見たコース。指でなぞって道や地面を作ります"></canvas></div><div id="ceO"><div id="ceS"></div><div id="ceI" role="status"></div><p id="ceM"></p></div>`,'rcW');W.setAttribute('role','dialog');W.setAttribute('aria-label','コースを作る');
  const DL=mk('ceD','<div></div>','ceD');DL.setAttribute('role','dialog');
  const cv=W.querySelector('#ceC canvas'),g=cv.getContext('2d');
  let D=null,C=null,U=[],R=[],tool='road',kind=4,br=1,deg=20,rs=3,saved='',msg='',cw=0,drag=null,st=null,was=null;
  const js=()=>JSON.stringify(D),dirty=()=>js()!==saved;
  const comp=()=>{C=cuCompile(D);},push=()=>{U.push(js());if(U.length>60)U.shift();R=[];};
  const say=m=>{msg=m||'';info();};
  const HELP={road:'何もない所を長くなぞると、新しい1周になります。道から道へなぞると、その間だけ引き直します。丸をつまむと曲がりが変わり、道を押すと丸がふえます',paint:'なぞった所の地面が変わります',hill:'道を押すと、そこに坂ができます。坂を押したまま引くと、道にそって動きます。登れない車両は、横へよけて走ります',rock:'押した所に岩を置きます。道の上に置くと、よけて走る障害物になります',del:'坂・岩・道の丸を押すか、なぞると消えます。地面は「地面を塗る」の平地で元に戻ります'};
  /* ---------- 描く ---------- */
  function fit(){const b=$('ceC'),s=getComputedStyle(b),one=getComputedStyle(W).gridTemplateColumns.split(' ').length===1;cv.style.width=cv.style.height='0';cw=Math.floor(one?Math.min(b.clientWidth,innerHeight*(innerWidth<761?.46:.6)):Math.min(b.clientWidth,b.clientHeight));cv.style.width=cv.style.height=cw+'px';cv.width=cv.height=Math.round(cw*Math.min(2,devicePixelRatio||1));}
  function draw(){if(!C)return;const w=cv.width,r=w/cw,k=w/TC.LEN;cuDraw(g,w,C,{r});if(tool==='road'||tool==='del'){g.lineWidth=2.6*r;for(const p of D.P){g.beginPath();g.arc(p[0]*k,p[1]*k,(drag&&drag.p===p?12:8.5)*r,0,7);g.fillStyle=drag&&drag.p===p?'#ffb04a':'#fff';g.strokeStyle='#1a120c';g.fill();g.stroke();}}
    if(st&&st.length>1&&tool==='road'){g.beginPath();st.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));g.strokeStyle='#1a120c';g.lineWidth=8*r;g.lineJoin=g.lineCap='round';g.stroke();g.strokeStyle='#ffb04a';g.lineWidth=5*r;g.stroke();}}
  const B=(a,on,n,x='')=>`<button type="button" class="ceB ${x}${on?' on':''}" data-${a} aria-pressed="${!!on}">${n}</button>`;
  function opts(){for(const b of W.querySelectorAll('[data-t]')){const on=b.dataset.t===tool;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}
    const S=$('ceS');S.innerHTML=tool==='road'?`<div style="margin-bottom:6px">道の幅</div><div class="g">${[10,20,30].map(w=>B(`w="${w}"`,D.w===w,w+'m')).join('')}</div>`:tool==='paint'?`<div class="g g2">${CUK.map((q,i)=>B(`k="${i}"`,kind===i,`<canvas width="68" height="68" data-c="${i}"></canvas>${q[1]}`,'k')).join('')}</div><div style="margin:12px 0 6px">塗る太さ</div><div class="g">${[[0,'細い'],[1,'中'],[2,'太い']].map(q=>B(`b="${q[0]}"`,br===q[0],q[1])).join('')}</div>`:tool==='hill'?`<div style="margin-bottom:6px">坂の急さ</div><div class="g g4">${Object.keys(CUH).map(d=>B(`d="${d}"`,deg===+d,d+'°')).join('')}</div>`:tool==='rock'?`<div style="margin-bottom:6px">岩の大きさ</div><div class="g">${[[1.6,'小'],[3,'中'],[4.6,'大']].map(q=>B(`r="${q[0]}"`,rs===q[0],q[1])).join('')}</div>`:'';
    for(const c of S.querySelectorAll('canvas[data-c]')){const i=+c.dataset.c,q=c.getContext('2d'),F={T:0,H:[],K:[],P:[[-900,-900],[-901,-900],[-900,-901]],n:3,D:{w:1,K:[]},G:new Uint8Array(CUG*CUG).fill(i),ver:-1-i};q.save();q.beginPath();q.rect(0,0,68,68);q.clip();q.scale(1,1);cuDraw(q,68*CUG/3,F,{});q.restore();}
    info();}
  function info(){const H=C.H,m=H.length?Math.max(...H.map(h=>h.deg)):0,r=cuRad(C.P,0,C.n>>1);$('ceI').innerHTML=`<b>1周 ${(C.len/1000).toFixed(1)}km</b><br>${H.length?`坂 ${H.length}つ（いちばん急 ${m}°）`:'坂はありません'}<br>いちばんきつい曲がり 半径${Math.round(r)}m${msg?`<br><span class="ng">${msg}</span>`:''}`;$('ceM').textContent=HELP[tool];$('ceU').disabled=!U.length;$('ceR').disabled=!R.length;W.querySelector('h2').textContent=D.name||'コースを作る';}
  const all=()=>{comp();opts();draw();};
  /* ---------- 道を引く ---------- */
  // なぞった線を、曲がりの丸に減らす：e m より外れない所は間引く
  const thin=(L,e)=>{const f=(a,b)=>{let m=0,j=-1;const p=L[a],q=L[b],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;for(let i=a+1;i<b;i++){const d=Math.abs((q[0]-p[0])*(L[i][1]-p[1])-(q[1]-p[1])*(L[i][0]-p[0]))/l;if(d>m){m=d;j=i;}}return m>e?[...f(a,j),...f(j,b)]:[a];};return[...f(0,L.length-1),L.length-1].map(i=>L[i]);};
  const spread=(L,m)=>{const o=[];for(const p of L)if(!o.length||Math.hypot(p[0]-o[o.length-1][0],p[1]-o[o.length-1][1])>=m)o.push(p);return o;};
  // 長いまっすぐは、丸を足して形をたもつ
  const fill=(L,loop)=>{const o=[];L.forEach((p,i)=>{o.push(p);const q=L[i+1]||(loop?L[0]:null);if(!q)return;const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.min(3,Math.floor(d/130));for(let k=1;k<=n;k++)o.push([p[0]+(q[0]-p[0])*k/(n+1),p[1]+(q[1]-p[1])*k/(n+1)]);});return o;};
  const lenOf=L=>L.reduce((a,p,i)=>i?a+Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]):0,0),rd=p=>[Math.round(clamp(p[0],30,TC.LEN-30)),Math.round(clamp(p[1],30,TC.LEN-30))];
  // 丸が、道の点の並びの何番目にあるか
  const ords=()=>{let j=0;return D.P.map((p,i)=>{if(!i)return 0;let b=j,d=1e9;for(let k=j;k<C.n;k++){const e=Math.hypot(C.P[k][0]-p[0],C.P[k][1]-p[1]);if(e<d){d=e;b=k;}if(d<6&&e>60)break;}return j=b;});};
  function road(L){const len=lenOf(L);if(len<60){say('もう少し長くなぞってください');return;}const a=cuNear(C.P,...L[0]),b=cuNear(C.P,...L[L.length-1]),n=C.n,near=D.w/2+16,gap=Math.hypot(L[0][0]-L[L.length-1][0],L[0][1]-L[L.length-1][1]);
    if(a[1]<near&&b[1]<near&&gap>40){/* 道から道へ：短い方の間を、なぞった線に替える */let f=(b[0]-a[0]+n)%n,A=a[0],Z=b[0],S=L.slice();if(f>n/2){[A,Z]=[Z,A];S.reverse();f=n-f;}const O=ords(),M=fill(spread(thin(spread(S,8),9),38),0),P=[];const inn=o=>((o-A+n)%n)<=f;let put=false;const keep=D.P.map((p,i)=>[p,O[i]]).filter(q=>!inn(q[1])&&Math.hypot(q[0][0]-M[0][0],q[0][1]-M[0][1])>25&&Math.hypot(q[0][0]-M[M.length-1][0],q[0][1]-M[M.length-1][1])>25);
      for(const q of keep){if(!put&&q[1]>A&&!(Z<A&&q[1]<A)){P.push(...M);put=true;}P.push(q[0]);}if(!put)P.push(...M);if(P.length<4){say('道が短くなりすぎます');return;}push();D.P=P.map(rd);say('');}
    else{if(len<350){say('1周にするには、もっと長くなぞってください（ぐるりと1周）');return;}let S=spread(L,8);if(gap<60)S=S.slice(0,-1);let P=fill(spread(thin([...S],9),38),1);if(gap<60&&P.length>4&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<30)P.pop();if(P.length<4){say('もっと丸くなぞってください');return;}push();D.P=P.map(rd);say('');}
    if(D.P.length>60)D.P=D.P.filter((p,i)=>i%2===0);all();}
  /* ---------- 塗る・置く・消す ---------- */
  const paint=(p,q)=>{const G=C.G,n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/8)),r=[11,26,46][br];for(let i=0;i<=n;i++){const u=p[0]+(q[0]-p[0])*i/n,v=p[1]+(q[1]-p[1])*i/n;for(let b=Math.floor((v-r)/CUS);b<=(v+r)/CUS;b++)for(let a=Math.floor((u-r)/CUS);a<=(u+r)/CUS;a++)if(a>=0&&b>=0&&a<CUG&&b<CUG&&(br===0?a===Math.floor(u/CUS)&&b===Math.floor(v/CUS):Math.hypot((a+.5)*CUS-u,(b+.5)*CUS-v)<r))G[b*CUG+a]=kind;}C.imv=-1;};
  const hillOk=(p,not)=>{const[i,d]=cuNear(C.P,p[0],p[1]);if(d>D.w/2+22)return'道の上を押してください';const h=cuHillOf(C.P,[p[0],p[1],deg]);if(cuRad(C.P,i,h.k+2)<D.w/2+16)return'ここは曲がりがきついので、坂を置けません';if(C.H.some(o=>o!==not&&Math.min((o.i-i+C.n)%C.n,(i-o.i+C.n)%C.n)<o.k+h.k+3))return'となりの坂に近すぎます';if(Math.min((i-CUST+C.n)%C.n,(CUST-i+C.n)%C.n)<h.k+8)return'スタートの線に近すぎます';return'';};
  const hit=(p,r)=>{const o=C.H.findIndex(h=>Math.hypot(h.c[0]-p[0],h.c[1]-p[1])<r+8);const k=D.K.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<q[2]+r);const c=D.P.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<r+2);return{o,k,c};};
  function erase(p){const r=16*TC.LEN/cw*.8,q=hit(p,r);if(q.k>=0)D.K.splice(q.k,1);else if(q.o>=0)D.H.splice(q.o,1);else if(q.c>=0){if(D.P.length<=4){say('道の丸は、4つより少なくできません');return false;}D.P.splice(q.c,1);}else return false;comp();draw();return true;}
  /* ---------- 指 ---------- */
  const at=e=>{const r=cv.getBoundingClientRect();return[clamp((e.clientX-r.left)/r.width,0,1)*TC.LEN,clamp((e.clientY-r.top)/r.height,0,1)*TC.LEN];};
  cv.addEventListener('pointerdown',e=>{if(drag)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(x){}const p=at(e),R0=22*TC.LEN/cw;drag={id:e.pointerId,p0:p,l:p,was:js()};msg='';
    if(tool==='road'){let b=null,d=R0;for(const q of D.P){const m=Math.hypot(q[0]-p[0],q[1]-p[1]);if(m<d){d=m;b=q;}}if(b)drag.p=b;else st=[p];}
    else if(tool==='paint'){paint(p,p);draw();}else if(tool==='hill'){const i=C.H.findIndex(h=>Math.hypot(h.c[0]-p[0],h.c[1]-p[1])<R0*.8+4);if(i>=0)drag.h=i;}
    else if(tool==='del')drag.n=erase(p)?1:0;draw();});
  cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const p=at(e),mv=Math.hypot(p[0]-drag.p0[0],p[1]-drag.p0[1]);if(mv>6*TC.LEN/cw)drag.mv=1;
    if(tool==='road'){if(drag.p){if(drag.mv){const q=rd(p);drag.p[0]=q[0];drag.p[1]=q[1];comp();info();}}else if(Math.hypot(p[0]-st[st.length-1][0],p[1]-st[st.length-1][1])>3)st.push(p);}
    else if(tool==='paint'){paint(drag.l,p);}else if(tool==='hill'&&drag.h!=null&&drag.mv){const o=C.H[drag.h],dg=deg;deg=D.H[drag.h][2];const w=hillOk(p,o);deg=dg;if(!w){const c=C.P[cuNear(C.P,...p)[0]];D.H[drag.h]=[Math.round(c[0]),Math.round(c[1]),D.H[drag.h][2]];comp();}}
    else if(tool==='del')drag.n+=erase(p)?1:0;drag.l=p;draw();});
  const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag,p=d.l,S=st;drag=null;st=null;const done=()=>{if(js()!==d.was){U.push(d.was);if(U.length>60)U.shift();R=[];}all();};
    if(e.type==='pointercancel'){D=JSON.parse(d.was);all();return;}
    if(tool==='road'){if(d.p)done();else if(d.mv)road(S);else{/* 道を押した：丸をふやす */const[i,m]=cuNear(C.P,...p);if(m<D.w/2+16){const O=ords();let j=O.length;for(let k=0;k<O.length;k++)if(O[k]>i){j=k;break;}D.P.splice(j,0,rd(C.P[i]));}else msg='道を押すと丸がふえます。長くなぞると、道を引けます';done();}}
    else if(tool==='paint'){D.G=[...C.G].join('');done();}
    else if(tool==='hill'){if(d.h==null&&!d.mv){const w=hillOk(p);if(w)msg=w;else{const c=C.P[cuNear(C.P,...p)[0]];D.H.push([Math.round(c[0]),Math.round(c[1]),deg]);}}else if(d.h!=null&&!d.mv&&D.H[d.h][2]!==deg){/* 坂を押すと、選んでいる急さに替わる */const o=D.H[d.h],w=hillOk(o,C.H[d.h]);if(w)msg=w;else D.H[d.h]=[o[0],o[1],deg];}done();}
    else if(tool==='rock'){if(D.K.length>=80)msg='岩は80個までです';else D.K.push([Math.round(clamp(p[0],16,784)),Math.round(clamp(p[1],16,784)),rs]);done();}
    else done();draw();};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
  $('ceT').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tool=b.dataset.t;msg='';opts();draw();};
  $('ceS').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.w){push();D.w=+d.w;comp();const n=D.H.length;D.H=D.H.filter((h,i)=>cuRad(C.P,C.H[i].i,C.H[i].k+2)>=D.w/2+16);comp();msg=D.H.length<n?`道を広げたので、曲がりのきつい所の坂を${n-D.H.length}つ外しました`:'';}else if(d.k)kind=+d.k;else if(d.b)br=+d.b;else if(d.d)deg=+d.d;else if(d.r)rs=+d.r;opts();draw();};
  const step=(A,B_)=>{if(!A.length)return;B_.push(js());D=JSON.parse(A.pop());msg='';all();};$('ceU').onclick=()=>step(U,R);$('ceR').onclick=()=>step(R,U);
  /* ---------- 保存 ---------- */
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const dlg=(h,f)=>{DL.firstElementChild.innerHTML=h;DL.classList.add('on');DL.onclick=e=>{if(e.target===DL)return shut();const b=e.target.closest('[data-a]');if(b)f(b.dataset.a,b);};const i=DL.querySelector('input,button');if(i&&innerWidth>900)i.focus();},shut=()=>{DL.classList.remove('on');DL.onclick=null;};
  // 形を直したあと坂が置けない曲がりになっていたら、その坂は外して保存しない：走れない地面を残さないため
  function store(nm,asNew){const L=cuLoad(),used=L.filter(c=>asNew||c.id!==D.id).map(c=>c.name);let n=(nm||'').trim().slice(0,20)||'コース',b=n,i=2;while(used.includes(n)||n==='標準コース')n=b+' '+i++;D.name=n;if(asNew)D.id=cuNew().id;const j=L.findIndex(c=>c.id===D.id),o=JSON.parse(js());if(j>=0)L[j]=o;else L.push(o);if(!cuStore(L)){say('保存できませんでした（端末の保存場所がいっぱいです）');return false;}saved=js();comp();say('');return true;}
  function save_(back){const have=cuLoad().some(c=>c.id===D.id),nm=D.name||`コース ${cuLoad().length+1}`;dlg(`<h3>名前・保存</h3><input type="text" maxlength="20" value="${esc(nm)}" aria-label="コースの名前"><div class="v"><button type="button" class="arB rcGo2" data-a="ok">保存する</button>${have?'<button type="button" class="arB" data-a="new">別のコースとして保存する</button><button type="button" class="arB" data-a="del">このコースを消す</button>':''}<button type="button" class="arB" data-a="no">閉じる</button></div>`,(a,b)=>{const v=DL.querySelector('input').value;
      if(a==='ok'||a==='new'){if(store(v,a==='new')){shut();if(back)leave();else say('保存しました');}else shut();}
      else if(a==='del'){if(!b._s){b._s=1;b.textContent='もう一度押すと消えます（戻せません）';return;}cuStore(cuLoad().filter(c=>c.id!==D.id));shut();D.id='';leave();}else shut();});}
  $('ceN').onclick=()=>save_(false);
  function leave(){W.classList.remove('on');const id=D.id&&cuLoad().some(c=>c.id===D.id)?D.id:was||'';D=C=null;rcCourse(id);}
  $('ceX').onclick=()=>{if(!dirty())return leave();dlg('<h3>まだ保存していません</h3><div class="v"><button type="button" class="arB rcGo2" data-a="ok">保存して戻る</button><button type="button" class="arB" data-a="no">保存しないで戻る</button><button type="button" class="arB" data-a="stay">続けて作る</button></div>',a=>{shut();if(a==='ok')save_(true);else if(a==='no')leave();});};
  $('ceGo').onclick=()=>{cuUse(null);cuUse(JSON.parse(js()));rcGo('edit');};
  // src＝直すコース（なければ新しく作る）。keep＝「走ってみる」から戻ったとき（作りかけのまま）
  ceOpen=function(src,keep){if(!keep){D=src?JSON.parse(JSON.stringify(src)):cuNew();was=src?src.id:'';U=[];R=[];tool='road';saved=js();}msg='';comp();W.classList.add('on');opts();fit();draw();};
  addEventListener('resize',()=>{if(W.classList.contains('on')){fit();draw();}});
});
