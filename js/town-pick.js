'use strict';
/* 作り込む建物を選ぶ画面（配置案1「街を見ながら、下の棚から選ぶ」を作者が選択 2026-12-25）
   ・マップ観光の中で動く。街の近くで「建物を作り込む」を押すと、下に棚が出る。棚には、その街で2軒以上使われている建物が全種類、用途ごとに並ぶ
   ・選ぶと、街の同じ建物の上に印が付く。街の建物を直接押しても選べる。「作り込む」で組み立ての画面（js/town-mod.js）へ行き、「街に反映」で戻ってくる */
const TPNAME={kza:'住まい',kzt:'高い家',kzb:'小さな家',kzm:'鉱山の仕事場',kzg:'水の塔の家',kzf:'金網',kzn:'落下防止の網',kzw:'バリケード',kzr:'石垣の道',kzj:'渡しの橋',kzk:'渡した旗',kzs:'斜面の段の家',kzv:'段の畑と石段',hsa:'住まい',hst:'高い家',hsw:'城壁ぎわ',hsk:'船の板',hsf:'工房',hsg:'倉庫',hsb:'小屋',hsx:'中庭',hsm:'塔',hss:'屋台',chf:'漁の建物',chm:'魚市場',chs:'屋台',chb:'小型船',chp:'生け簀',chq:'桟橋',cht:'塔とタンク',chy:'漁の庭',chw:'境の壁',che:'増築',talt:'塔',gart:'塔',talg:'灰色の家'};
const tpName=s=>TPNAME[s]||(/_o$/.test(s)?'壁の外':'住まい');
if(TOURMODE&&window.TOUR){(()=>{
 const T=TOUR,el=document.getElementById('tour'),mk=(t,h)=>{const e=document.createElement(t);if(h!=null)e.innerHTML=h;return e;},SS=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v);}catch(e){return null;}};
 let city=null,H=null,KL=[],cat='',sel=null,undoR=null,from=null,want=null,fold=false,tapA=null,tipT=0;const pics=new Map();
 const st=mk('style');st.textContent=`
 #tour.tpick>.p:not(#tWork){display:none!important}#tour.tpick #tWork{border-radius:4px;background:#1c1916;font-size:15px}#tour:not(.tpick) .tp{display:none!important}
 #tour .tp{position:absolute;box-sizing:border-box}#tour .tp button{min-height:48px;border-radius:4px;font-size:16px}
 #tpSh{left:0;right:0;bottom:0;padding:0 0 env(safe-area-inset-bottom);background:#1c1916;border-top:2px solid #6a5a45;cursor:default}
 #tpCt{display:flex;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;padding:0 8px}#tour #tpCt button{flex:none;border:0;border-radius:0;background:none;padding:0 14px;font-size:15px;color:var(--tx)}#tour #tpCt button.on{background:var(--ac);color:#201810}
 #tpLs{display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;scrollbar-width:thin;padding:8px 10px;height:142px}
 #tour #tpLs button{flex:none;width:132px;height:124px;padding:0;background:#2a241d;border:3px solid #3d342a;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;color:var(--tx);font-size:14px;line-height:20px;position:relative}#tour #tpLs button.on{border-color:var(--ac);background:#3a3024}
 #tpLs canvas{width:122px;height:94px;pointer-events:none}#tpLs i{position:absolute;left:0;top:0;padding:1px 7px;font-style:normal;font-size:14px;background:var(--ac);color:#201810}#tpLs p{margin:auto;font-size:15px;color:var(--dim)}
 #tpGo{right:max(12px,env(safe-area-inset-right));bottom:calc(206px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:stretch}#tour #tpGo button{background:#1c1916;padding:0 18px;border:2px solid #6a5a45}#tour #tpGo [data-k="go"]{min-width:176px;height:64px;font-size:20px;font-weight:bold;background:var(--ac);border-color:var(--ac);color:#201810}#tour #tpGo [hidden]{display:none}
 #tpTo{left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));display:flex;gap:10px}#tour #tpTo button{padding:0 18px;background:#1c1916}
 #tour #tpGo button:disabled{background:#4a4034;border-color:#4a4034;color:#a89a86}#tpTo b{align-self:center;padding:10px 14px;background:#1c1916;border-radius:4px;font-size:16px}
 #tpFo{left:max(12px,env(safe-area-inset-left));bottom:calc(206px + env(safe-area-inset-bottom))}#tour #tpFo{min-height:48px;padding:0 18px;background:#1c1916;border:2px solid #6a5a45;border-radius:4px;font-size:15px;color:var(--tx)}
 #tour.tpf #tpSh{display:none}#tour.tpf #tpGo,#tour.tpf #tpFo{bottom:calc(12px + env(safe-area-inset-bottom))}
 #tpCv{inset:0;width:100%;height:100%;pointer-events:none}#tpMs{left:50%;top:118px;transform:translateX(-50%);max-width:calc(100% - 24px);padding:8px 14px;font-size:15px;background:#1c1916;border:2px solid #6a5a45;border-radius:4px;pointer-events:none}
 @media (max-width:520px){#tour #tpGo [data-k="go"]{min-width:120px;font-size:18px}#tour #tpGo button{padding:0 12px}#tour #tpFo{padding:0 12px}#tour #tpLs button{width:112px}#tpLs canvas{width:104px;height:80px}}
 @media (max-width:900px){#tTop{max-width:calc(100vw - 16px);flex-wrap:wrap;justify-content:flex-end}}`;document.head.appendChild(st);
 const cv=mk('canvas'),sh=mk('div','<div id="tpCt" role="tablist"></div><div id="tpLs"></div>'),go=mk('div','<button data-k="undo"></button><button data-k="go">作り込む</button>'),to=mk('div','<button data-k="x">閉じる</button><b></b><button data-k="out">書き出す</button>'),fo=mk('button'),ms=mk('div');cv.id='tpCv';sh.id='tpSh';go.id='tpGo';to.id='tpTo';fo.id='tpFo';ms.id='tpMs';ms.hidden=true;ms.setAttribute('role','status');for(const e of[cv,sh,go,to,fo,ms])e.className='tp';el.append(cv,sh,go,to,fo,ms);
 const ct=sh.firstChild,ls=sh.lastChild,bU=go.firstChild,bG=go.lastChild,bO=to.lastChild;
 const say=(m,t)=>{ms.textContent=m;ms.hidden=!m;clearTimeout(tipT);if(m)tipT=setTimeout(()=>{ms.hidden=true;},t||3200);};
 const near=()=>{let b=null,d=1e9;for(const c of MAP.cities){const q=Math.hypot(c.x-T.f[0],c.z-T.f[2])-c.r;if(q<d){d=q;b=c;}}return d<900?b:null;};
 /* ---- 棚 ---- */
 const TO=[...new Set(Object.values(TPNAME)),'壁の外'],cats=()=>[...new Set(KL.map(k=>tpName(k.a.sty)))].sort((a,b)=>TO.indexOf(a)-TO.indexOf(b));
 function pic(k,r){const id=k.key+'|'+(r?r.t:0);let c=pics.get(id);if(!c){c=tmPic(k.key,244,188,{wall:tmHex(k.wall),acc:tmHex(k.acc)});pics.set(id,c);}return c;}
 let job=0;function shelf(){const C=cats();if(!C.includes(cat))cat=C[0]||'';ct.innerHTML=C.map(c=>`<button role="tab" aria-selected="${c===cat}" class="${c===cat?'on':''}" data-c="${c}">${c}</button>`).join('');ls.innerHTML='';const J=++job;if(!KL.length){ls.innerHTML='<p>街の形を組み立てています…</p>';return;}
  const L=KL.filter(k=>tpName(k.a.sty)===cat),B=L.map(k=>{const r=TMD.B.get(k.key),b=mk('button',`${r?'<i>変更ずみ</i>':''}<span>${k.n}軒</span>`);b.dataset.key=k.key;b.setAttribute('aria-label',`${cat} ${k.n}軒`);ls.append(b);return b;});mark();
  (async()=>{for(let i=0;i<L.length;i++){if(J!==job)return;B[i].prepend(pic(L[i],TMD.B.get(L[i].key)));if(i%3===2)await new Promise(r=>setTimeout(r));}})();}
 function mark(){for(const b of ls.children)if(b.dataset.key)b.classList.toggle('on',!!sel&&b.dataset.key===sel.key);const r=sel&&TMD.B.get(sel.key),u=!!undoR&&!!sel&&undoR.key===sel.key&&!r;bG.disabled=!sel;bU.hidden=!r&&!u;bU.textContent=u?'取り消す':'元に戻す';bO.hidden=!KL.some(k=>TMD.B.has(k.key));fo.textContent=fold?'棚を出す':'しまう';el.classList.toggle('tpf',fold);}
 function choose(k,fly){sel=k;if(k&&tpName(k.a.sty)!==cat){cat=tpName(k.a.sty);shelf();}mark();const b=[...ls.children].find(b=>k&&b.dataset.key===k.key);if(b)b.scrollIntoView({block:'nearest',inline:'nearest'});if(k&&fly)visit(k);}
 // 選んだ建物が近くに見えていなければ、いちばん近い1軒を見に行く
 function visit(k){let b=null,d=1e9;for(const a of k.at){const s=scr(a[0],a[1]+3,a[2]),q=Math.hypot(a[0]-T.f[0],a[2]-T.f[2]);if(s&&s[2]<170&&s[0]>30&&s[0]<CW-30&&s[1]>60&&s[1]<CH-230)return;if(q<d){d=q;b=a;}}if(!b)return;const D=clamp(Math.max(k.a.d,k.a.w,k.a.h)*3.4,42,110),p=.5,y=T.yaw;T.go(b[0]+Math.sin(y)*Math.cos(p)*D,b[2]+Math.cos(y)*Math.cos(p)*D,Math.max(6,b[1]+k.a.h*.4+Math.sin(p)*D-groundH(b[0]+Math.sin(y)*Math.cos(p)*D,b[2]+Math.cos(y)*Math.cos(p)*D)),y,p,D);}
 /* ---- 街の建物を押して選ぶ・選んだ種類の印 ---- */
 const eyeW=()=>[VEH.x+eye[0],VEH.y+eye[1],VEH.z+eye[2]];
 const scr=(x,y,z)=>{const e=eyeW(),d=[x-e[0],y-e[1],z-e[2]],w=v3.dot(d,FW);if(w<1)return null;return[CW/2-SCX+v3.dot(d,RT)*focal/w,CH/2-v3.dot(d,UP)*focal/w,w];};
 function pick(x,y){if(!H||!H.ok)return null;setupCam();const a=(x-CW/2+SCX)/focal,b=-(y-CH/2)/focal,O=eyeW(),D=norm([0,1,2].map(i=>FW[i]+RT[i]*a+UP[i]*b));let best=null,bt=2500;const pd=Math.hypot(D[0],D[2])||1e-6;
  for(const q of H.C.values()){const ex=q.x-O[0],ez=q.z-O[2],s=Math.max(0,(ex*D[0]+ez*D[2])/pd);if(Math.hypot(ex-D[0]/pd*s,ez-D[2]/pd*s)>75||s-75>bt)continue;
   for(const[ai,l]of q.L){const A=H.A[ai];if(TMSKIP.has(A.sty))continue;const h0=Math.max(A.h,A.mod&&A.mod.box?A.mod.box[4]:0);for(let i=0;i<l.length;i+=HSI){const yw=-l[i+3],c=Math.cos(yw),n=Math.sin(yw),dx=O[0]-l[i],dz=O[2]-l[i+2],hx_=A.d*l[i+4]/2,hz=A.w*l[i+6]/2;let t0=0,t1=bt;
     for(const[o,d,lo,hi]of[[dx*c+dz*n,D[0]*c+D[2]*n,-hx_,hx_],[-dx*n+dz*c,-D[0]*n+D[2]*c,-hz,hz],[O[1]-l[i+1],D[1],-1,h0*l[i+5]]]){if(Math.abs(d)<1e-9){if(o<lo||o>hi)t1=-1;continue;}const u=(lo-o)/d,v=(hi-o)/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));}
     if(t0<t1&&t0<bt){bt=t0;best=A;}}}}
  if(!best)return null;for(let t=2;t<bt-3;t+=Math.max(1,t*.02))if(O[1]+D[1]*t<groundH(O[0]+D[0]*t,O[2]+D[2]*t))return null;return best.sty+':'+best.i;}
 function draw(){const r=Math.min(2,devicePixelRatio||1),w=Math.round(CW*r),h=Math.round(CH*r);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);if(!sel)return;g.setTransform(r,0,0,r,0,0);const a=sel.a,md=TMD.B.get(sel.key),top=a.h+(tmFl(a)?(tmSp(a,md&&md.p)[2]-a.sp[2])*HSH3:0),P=[];
  for(const p of sel.at){const s=scr(p[0],p[1]+top+2.2,p[2]);if(s&&s[2]<2200&&s[0]>-20&&s[0]<CW+20&&s[1]>-20&&s[1]<CH+20)P.push([s,p]);}P.sort((x,y)=>y[0][2]-x[0][2]);
  g.lineJoin='round';for(const[s,p]of P.slice(-320)){const z=clamp(1500/s[2],4.5,13);if(s[2]<230){const c=Math.cos(-p[3]),n=Math.sin(-p[3]),K=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const u=i*(a.d/2+.5),v=j*(a.w/2+.5);return scr(p[0]+u*c-v*n,p[1]+top*(p[4]||1)+.2,p[2]+u*n+v*c);});if(K.every(Boolean)){g.beginPath();K.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.lineWidth=5;g.strokeStyle='#1c1916';g.stroke();g.lineWidth=2.5;g.strokeStyle='#ffc26a';g.stroke();}}
   g.beginPath();g.moveTo(s[0],s[1]+z);g.lineTo(s[0]+z*.75,s[1]);g.lineTo(s[0],s[1]-z);g.lineTo(s[0]-z*.75,s[1]);g.closePath();g.fillStyle='#ffc26a';g.fill();g.lineWidth=2;g.strokeStyle='#1c1916';g.stroke();}}
 /* ---- 開く・閉じる ---- */
 function open(c,o){city=c;H=null;KL=[];sel=null;undoR=null;from=o&&o.from||null;want=o&&o.pick||null;fold=false;T.panel&&T.panel('');el.classList.add('tpick');SS('crawlerModCity',c.name);to.children[1].textContent=c.name;if(from)SS('crawlerModFrom',from);if(Math.hypot(T.f[0]-c.x,T.f[2]-c.z)>c.r+900||T.d>2600)T.goView(c,Math.min(420,c.r*.6));scan();mark();say(want?'':'建物を選んで「作り込む」を押すと、同じ建物が全部変わります',5200);}
 function close(){for(const k of['crawlerModCity','crawlerModPick','crawlerModFrom'])SS(k,null);if(from==='build'){SS('crawlerMode','build');SS('crawlerTour',null);location.reload();return;}el.classList.remove('tpick','tpf');city=H=sel=null;KL=[];}
 function scan(){const h=city&&city.HI;if(!h||!h.ok||!TMD.ready){if(!ls.textContent)shelf();return;}if(h===H)return;H=h;KL=tmKinds(city);const p=want||sel&&sel.key;want=null;cat=cat||'';const k=KL.find(q=>q.key===p);if(k)cat=tpName(k.a.sty);shelf();if(k)choose(k,true);else sel=null;mark();if(!KL.length)say('この街には、同じ形で何軒も使われている建物がありません',6000);}
 function undo(){if(!sel)return;const r=TMD.B.get(sel.key);if(r){undoR=r;tmRemove(sel.key);tmDrop(sel.key);say('元の建物に戻しました');}else if(undoR&&undoR.key===sel.key){const q=undoR;undoR=null;tmPut(q);tmSet(q);say('作り込んだ建物に戻しました');}else return;shelf();choose(sel);}
 function edit(){if(!sel)return;SS('crawlerModEdit',JSON.stringify({key:sel.key,name:tpName(sel.a.sty),city:city.name,num:sel.n,col:tmHex(sel.wall),acc:tmHex(sel.acc)}));SS('crawlerModPick',sel.key);SS('crawlerNoTitle','1');SS('crawlerMode','build');location.reload();}
 function out(){const L=KL.map(k=>TMD.B.get(k.key)).filter(Boolean);gSaveFile(`街の作り込み_${city.name}.json`,{kind:'crawler-town-mod',v:1,city:city.name,M:L.map(r=>({key:r.key,name:r.name,col:r.col,wall:r.wall||null,p:r.p,data:r.data}))});}
 ct.onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;ls.scrollLeft=0;shelf();};
 ls.onclick=e=>{const b=e.target.closest('button');if(b)choose(KL.find(k=>k.key===b.dataset.key),true);};
 go.onclick=e=>{const k=(e.target.closest('button')||{dataset:{}}).dataset.k;if(k==='go')edit();else if(k==='undo')undo();};to.onclick=e=>{const k=(e.target.closest('button')||{dataset:{}}).dataset.k;if(k==='x')close();else if(k==='out')out();};fo.onclick=()=>{fold=!fold;mark();};
 sh.addEventListener('wheel',e=>{e.stopPropagation();const t=e.target.closest('#tpCt,#tpLs');if(t&&!e.deltaX)t.scrollLeft+=e.deltaY*(e.deltaMode?30:1);},{passive:true});
 el.addEventListener('pointerdown',e=>{tapA=city&&e.target===el&&!e.button&&e.isPrimary?[e.clientX,e.clientY,performance.now()]:null;},true);
 el.addEventListener('pointerup',e=>{const a=tapA;tapA=null;if(!a||!city||e.target!==el||Math.hypot(e.clientX-a[0],e.clientY-a[1])>8||performance.now()-a[2]>600)return;const key=pick(e.clientX,e.clientY);if(!key)return;const k=KL.find(q=>q.key===key);if(k)choose(k);else say('この建物は街に1軒だけなので、ここでは変えられません');},true);
 /* ---- 観光の画面に入口を足す ---- */
 const tt=document.getElementById('tTop'),be=mk('button','建物を作り込む');be.id='tMod';be.hidden=true;tt.prepend(be);tt.addEventListener('click',e=>{if(!e.target.closest('#tMod'))return;e.stopImmediatePropagation();const c=near();if(c)open(c);},true);
 let n=0;{const _f=frame;frame=function(dt){const r=_f.apply(this,arguments);if(++n%30===1){const c=near(),h=!(c&&c.HI&&c.HI.ok&&c.HI.n);if(be.hidden!==h)be.hidden=h;if(city)scan();}if(city)draw();return r;};}
 {const _k=T.key;T.key=e=>{if(city&&e.code==='Escape'){close();e.preventDefault();return true;}return _k?_k(e):false;};}
 afterLoad(()=>{const cn=SS('crawlerModCity');if(!cn||SS('crawlerTownEdit'))return;const c=MAP.cities.find(q=>q.name===cn),p=SS('crawlerModPick');SS('crawlerModPick',null);if(c)open(c,{pick:p||null,from:SS('crawlerModFrom')});});
 window.TPICK={open,close,pick,choose,scr,undo,get sel(){return sel;},get KL(){return KL;}};
})();}
