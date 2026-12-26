'use strict';
/* ==== 付いている部品の一覧（作者の指示 2026-12-26「今使ってる車両の全パーツ一覧リストから選択できるようにする。リストは細く小さくたためるようにする」） ====
   ・車両に付いている物を全部集めて、名前と場所（右前など）で並べる。押すと、その部品の分類を開いて選んだ状態にする＝画面では押しにくい・隠れている部品も動かせる。
   ・集める所は PLIST.all()。1つの物を {id,m:'ext'|'int',tab,name,pos,pick()} で表す。新しい種類の部品を足すときは、置いた物（items）・面の部品（CFG.bs）・大型ブロック（CFG.bk）・
     壁の物（SKIN・ATT・ARM）・窓と扉（EDG）・そのほか（endK・FPX）・足回り（SELG）のどれかに入れば、何もしなくてよい ==== */
const PLIST={open:true,g:{}};
{
  const nm=s=>String(s||'部品').replace(/<.*$/,'').replace(/^[^\p{L}\p{N}]+/u,'').trim(),tabOf=T=>{for(const m of['ext','int'])for(const t of(T&&T[m])||[])if(grpOf(m,t))return[m,t];return null;};
  // 場所の呼び名：前後（車体の長さを3つに分ける）と左右
  const pos=P=>{if(!P)return'';const x=P[0]/L,z=P[2],a=x>1/6?'前':x<-1/6?'後ろ':'',b=z>.3?'右':z<-.3?'左':'';const k=P[1]>=lvY(1)-.3?Math.floor((P[1]-lvY(0)+.3)/(lvY(1)-lvY(0)))+1+'階 ':'';return k+(b+a||'真ん中');};
  const mid=b=>b&&fpMid(b);
  PLIST.all=()=>{const R=[],add=(id,T,name,P,pick,b)=>{const t=tabOf(T);R.push({id,m:t?t[0]:'ext',tab:t?t[1]:'',name:nm(name),pos:pos(P),pick,b:b||P&&[...P.map(v=>v-.45),...P.map(v=>v+.45)]});};
    for(const o of items){const q=fp(o),F=FCAB.is(o)?FCAB.parts(o):[],fb=F.length?fpBox(F):null;/* 操縦室は、外観では正面の部品として出す */add('it'+o.id,catItemT(o),fb?FCAB.name(o):(ITEMS[o.t]||{}).name,fb?fpMid(fb):[o.i+q[0]/2-L/2+(o.ox||0),lvY(o.lv||0)+.5+(o.oy||0),o.j+q[1]/2-W/2+(o.oz||0)],()=>{if((o.lv||0)!==curLv)setLv(o.lv||0);selSet=new Set([o.id]);},fb);}
    const bb=new Map();for(const p of VS_BK){const k=p.bsq!=null?'s'+p.bsq:p.bk!=null?'b'+p.bk:'';if(k){if(!bb.has(k))bb.set(k,[]);bb.get(k).push(p);}}
    (CFG.bs||[]).forEach((s,q)=>{if(!s)return;const w=isWpnS(s);add('bs'+q,catBsT(s),w?(ITEMS[EDGET[s.e].w]||{}).name:(EDGET[s.e]||{}).name,mid(fpBox(bb.get('s'+q)||[])),()=>{if(w)SELW={q};else SELS={q};},fpBox(bb.get('s'+q)||[]));});
    (CFG.bk||[]).forEach((B,k)=>{if(B)add('bk'+k,{ext:[bkHome(B),'ブロック']},(BKT[B.s]||{}).n,mid(fpBox(bb.get('b'+k)||[])),()=>selbPick(k),fpBox(bb.get('b'+k)||[]));});
    const wall=(k,key,c)=>{let h=null;try{h=segFace(k,key,c);}catch(e){}add('wl'+[k,key,c.kind,c.id||c.bd||'',c.b!=null?c.b:''].join('|'),catWallT(c),sgName(c),h&&h.P,()=>{SELS={wall:{name:sgName(c),k,key,c,h}};});};
    SKIN.forEach((M,k)=>{for(const [key,v] of M){const S=new Set();((v&&v.wa)||[]).forEach((l,b)=>{for(const id of l||[])if(!S.has(id)){S.add(id);wall(k,key,{kind:'wa',id,b,full:v.wa.every(q=>(q||[]).includes(id))});}});}});
    ATT.forEach((M,k)=>{for(const [key,v] of M)for(const bd in v||{})if(v[bd]&&v[bd].t)wall(k,key,{kind:'att',bd,v:v[bd]});});
    ARM.forEach((M,k)=>{for(const [key,v] of M)if(v)wall(k,key,{kind:'arm',v});});
    EDG.forEach((M,k)=>{for(const [key,v] of M){if(!v||!/^(window|door|wall)$/.test(v.t)||v.m)continue;const [i,j,d]=parseKey(key);add('ed'+k+'|'+key,catEdgeT(v),seldName(v),[i+(d===0?1:.5)-L/2,lvY(k)+1,j+(d===0?.5:1)-W/2],()=>{if(k!==curLv)setLv(k);SELD={k,key};});}});
    const E=new Map();for(const p of bodyParts())if(p.endK){if(!E.has(p.endK))E.set(p.endK,[]);E.get(p.endK).push(p);}for(const K in FPX.pipes||{})if((FPX.pipes[K]||[]).length)E.set(K,FPX.pipes[K]);engList().forEach((e,n)=>E.set('e'+n,(FPX.eng||[])[n]||[]));for(const c of carryList())E.set('c'+c.id,[]);
    for(const [K,P] of E)if(fpAlive(K)&&!(fpT(K)||{}).off)add('fx'+K,catFxT(K),fpName(K).replace(/（[右左]）$/,''),mid(P.length?fpBox(P):cenBox(K)),()=>{SELE={K};},P.length?fpBox(P):cenBox(K));
    const G=(kind,P,n)=>P.forEach(p=>add('ge'+kind+p.i+','+p.j,{ext:['履帯']},n,[p.i+.5-L/2,0,p.j+.5-W/2],()=>{SELG={kind,i:p.i,j:p.j};}));
    if(tireMode())G('tire',tireCfg().P||tireStdCells(),'タイヤ');else if(legMode())G('leg',legCfg().P||legStdCells(),'脚');else{const O=customTracks(),T_=O?CFG.tracks:TK.rows.map(R=>({x0:Math.min(...R.units.map(u=>u.idl.x)),x1:Math.max(...R.units.map(u=>u.spr.x)),z0:R.zc-R.tw/2,z1:R.zc+R.tw/2}));/* 標準の配置の履帯は、画面で押したときと同じく、選んだときに1本ずつ動かせる形にする */T_.forEach((T,k)=>add('tr'+k,{ext:['履帯']},'履帯',[(T.x0+T.x1)/2,0,(T.z0+T.z1)/2],()=>{tracksToCustom();SELG={kind:'track',k};},[Math.min(T.x0,T.x1)-.4,FY,T.z0,Math.max(T.x0,T.x1)+.4,FY+1.1,T.z1]));}
    G('arm',armCfg().P,'腕');return R;};
  // いま選んでいる物の id（一覧のどの行か）
  PLIST.cur=()=>SELE?['fx'+SELE.K]:SELG?[SELG.kind==='track'?'tr'+SELG.k:'ge'+SELG.kind+SELG.i+','+SELG.j]:seldV()?['ed'+SELD.k+'|'+SELD.key]:SELW?['bs'+SELW.q]:SELS?SELS.q!=null?['bs'+SELS.q]:SELS.wall&&SELS.wall.c?['wl'+[SELS.wall.k,SELS.wall.key,SELS.wall.c.kind,SELS.wall.c.id||SELS.wall.c.bd||'',SELS.wall.c.b!=null?SELS.wall.c.b:''].join('|')]:[]:SELB?['bk'+SELB.k]:[...selSet].map(i=>'it'+i);
  // 一覧から選ぶ：外側・室内と分類を合わせてから選ぶ
  PLIST.pick=id=>{const o=PLIST.all().find(q=>q.id===id);if(!o)return false;if(tool!=='select')pickTool('select');if(editMode!==o.m){setMode(o.m==='int'?'in':'out',true);setEditMode(o.m);if(editMode!==o.m)return false;}
    const g=grpOf(o.m,o.tab);if(g&&(!g[1].includes(palTab[o.m])||/^(ge|tr)/.test(id)))switchTab(o.tab);rmClear();if(SELD)SELD=null;o.pick();showSel();selWinRender();buildPalette();look(o);return true;};
  /* 選んだ部品を、車両の側でも見せる（作者の指示 2026-12-26「リストでタップすると、そのパーツを選択したことになるように」）：
     裏側にある・画面の外にある部品は、見える向きへ視点を回す。部品のまわりに黄色い枠を手前に出し、少しすると消す（枠は残さない決まり） */
  const FR=document.createElement('canvas');FR.id='plF';FR.style.cssText='position:fixed;left:0;top:0;z-index:2;pointer-events:none;display:none';document.body.append(FR);let fl=null;
  const toS=p=>{const d=v3.sub(p,eye),z=v3.dot(d,FW);return z<.1?null:[CW/2-SCX+focal*v3.dot(d,RT)/z,CH/2-focal*v3.dot(d,UP)/z];};
  function look(o){const b=o.b;if(!b)return;const c=[0,1,2].map(i=>(b[i]+b[i+3])/2),x=c[0]/L,z=c[2]/W;setupCam();const g={},ph=CW<700||UIL.short,
      Z=UIL.short?[365,CW-UIL.w-110,190,CH-90]:UIL.on?[370,CW-UIL.w-40,90,CH-150]:ph?[90,CW-90,130,240]:[370,CW-60,90,CH*.5],inZ=s=>s&&s[0]>Z[0]&&s[0]<Z[1]&&s[1]>Z[2]&&s[1]<Z[3];// Z：ボタンや一覧に隠れない所
    if(o.m==='ext'&&!rotLock&&!planView){const n=Math.abs(z)>Math.abs(x)?[0,Math.sign(z)]:[Math.sign(x),0];
      if(Math.max(Math.abs(x),Math.abs(z))>.25&&n[0]*Math.sin(cam.yaw)+n[1]*Math.cos(cam.yaw)<.2){const a=Math.atan2(n[0],n[1]),d=Math.atan2(Math.sin(cam.yaw-a),Math.cos(cam.yaw-a));g.yaw=cam.yaw-d+(d<0?-.6:.6);}}
    {const c0=Object.assign({},cam);Object.assign(cam,g);setupCam();for(let k=0;k<4;k++){const s=toS(c);if(!s||k===0&&inZ(s))break;panBy((Z[0]+Z[1])/2-s[0],(Z[2]+Z[3])/2-s[1]);setupCam();g.tx=cam.tx;g.tz=cam.tz;g.ty=cam.ty;}Object.assign(cam,c0);setupCam();}
    const {ty,...G}=g;if(ty!=null&&ty!==cam.ty)cam.ty=ty;if(Object.keys(G).length)camGoal=Object.assign({k:7},G);
    flash(o);}
  function flash(o){if(!o.b)return;const n=!fl;fl={id:o.id,b:o.b,vs:VS,t:performance.now()};if(n)requestAnimationFrame(frame);}
  function frame(){const t=fl?performance.now()-fl.t:1e9,c=PLIST.cur();if(t>2200||!c.includes(fl.id)||DRIVE.on||!BPAD.on){fl=null;FR.style.display='none';return;}
    const k=Math.min(2,devicePixelRatio||1),w=Math.round(CW*k),h=Math.round(CH*k);if(FR.width!==w||FR.height!==h){FR.width=w;FR.height=h;FR.style.width=CW+'px';FR.style.height=CH+'px';}FR.style.display='block';
    const x=FR.getContext('2d');x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,CW,CH);setupCam();if(fl.vs!==VS){fl.vs=VS;const o=PLIST.all().find(q=>q.id===fl.id);if(o&&o.b)fl.b=o.b;}const b=fl.b,e=.04,P=[];for(let i=0;i<8;i++)P.push(toS([i&1?b[3]+e:b[0]-e,i&2?b[4]+e:b[1]-e,i&4?b[5]+e:b[2]-e]));
    if(P.every(Boolean)){x.globalAlpha=Math.min(1,(2200-t)/400);const M=new Path2D();for(let i=0;i<8;i++)for(const q of[1,2,4])if(!(i&q)){M.moveTo(...P[i]);M.lineTo(...P[i|q]);}
      x.lineJoin=x.lineCap='round';x.strokeStyle='#1b1410';x.lineWidth=5;x.stroke(M);x.strokeStyle='#ffd25a';x.lineWidth=2.5;x.stroke(M);}
    requestAnimationFrame(frame);}
  /* ---- 画面：分類ごとに開閉する細い一覧。見出しを押すと、青緑の札にたたむ ---- */
  const st=document.createElement('style');st.textContent=`
#plW{position:fixed;z-index:4;display:none;flex-direction:column;width:176px;background:#1b1917;border:1px solid #5b5145;border-radius:8px;overflow:hidden}
#plW button{display:flex;align-items:center;gap:6px;width:100%;min-height:44px;padding:4px 10px;border:0;border-bottom:1px solid #37312a;border-radius:0;background:none;color:var(--tx);font-size:14px;line-height:1.25;text-align:left;touch-action:manipulation;flex:none}
#plW #plH{background:#24211e;font-weight:700;border-bottom-color:#5b5145}#plH i,#plW .g i{margin-left:auto;font-style:normal;font-weight:400;font-size:13px;color:#d9ccb6}
#plB{scrollbar-width:thin;scrollbar-color:#6b6052 transparent;overflow-y:auto;overscroll-behavior:contain;min-height:0;touch-action:pan-y}#plW .g{font-weight:700}#plW .r{padding-left:20px;flex-direction:column;align-items:flex-start;gap:0;background:#24211e}#plB{overflow-x:hidden}#plW .r{white-space:normal}#plW .r span{overflow-wrap:anywhere;max-width:100%}#plW .r small{font-size:12px;color:#d9ccb6}
#plW .r.on{background:var(--ac);color:#2a1a08}#plW .r.on small{color:inherit}
#plW.fold{width:auto;border:2px solid #12211d;background:#8fc4b6}#plW.fold #plB{display:none}#plW.fold #plH{background:none;color:#12211d;border:0;min-height:44px;width:auto}#plW.fold #plH i{color:inherit}
body.bp:not(.bphide) #plW{display:flex}body.dmed #plW{display:none!important}
#plW{left:80px;top:64px;}`;document.head.append(st);
  const W_=document.createElement('div');W_.id='plW';W_.innerHTML='<button id="plH"><span></span><i></i></button><div id="plB"></div>';document.body.append(W_);const H=W_.firstChild,B=W_.lastChild;
  try{const o=JSON.parse(localStorage.getItem('crawlerPartList')||'null');if(!o)PLIST.open=innerWidth>=700&&innerHeight>=560;/* スマホは、はじめはたたんでおく */else {PLIST.open=!!o.open;PLIST.g=o.g||{};}}catch(e){}
  const save=()=>{try{localStorage.setItem('crawlerPartList',JSON.stringify({open:PLIST.open,g:PLIST.g}));}catch(e){}};
  let A=[],press=0,sig=null,key='';const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),gName=o=>{const g=grpOf(o.m,o.tab);return(g?g[0].replace(/^[^\p{L}\p{N}]+/u,''):'そのほか');};
  // 左上に置き、下の十字の名札と、上の車両の名前にかからない高さにする
  function fit(){const S=W_.style;S.left=S.right=S.width=S.zIndex='';if(LAY.has('plW')){S.top='64px';S.maxHeight='44vh';return;}/* 「画面の配置」で動かした人は、その場所のまま */
    if(UIL.short){/* スマホの横向き：左上に空きがないので、札は上の帯、開いたら部品の棚に重ねる */const v=document.getElementById('vehName').getBoundingClientRect();if(PLIST.open){S.left='auto';S.right='8px';S.width='calc(var(--pw) - 16px)';S.zIndex=7;S.top='54px';S.maxHeight=innerHeight-62+'px';}else{S.left=Math.round(v.right+8)+'px';S.top='6px';S.maxHeight='';}return;}
    const q=i=>{const e=document.getElementById(i),r=e&&e.getBoundingClientRect();return r&&r.width&&r.left<256&&r.right>80?r:null;},v=q('vehName'),h0=q('bpH'),hl_=q('bpL'),h=h0&&hl_&&hl_.top<h0.top&&hl_.top>h0.top-30?hl_:h0,t=Math.max(64,v?v.bottom+6:0),m=Math.max(136,(h&&h.top>t+90?h.top-8:innerHeight-8)-t);W_.style.top=Math.round(t)+'px';W_.style.maxHeight=Math.round(m)+'px';}
  function draw(){fit();W_.classList.toggle('fold',!PLIST.open);H.firstChild.textContent='部品一覧';H.setAttribute('aria-expanded',PLIST.open);H.lastChild.textContent=PLIST.open?'たたむ':'';if(!PLIST.open)return;
    const G=new Map();for(const o of A){const k=o.m+gName(o);if(!G.has(k))G.set(k,[]);G.get(k).push(o);}const ord=['ext','int'].flatMap(m=>PGROUPS[m].map(g=>m+g[0].replace(/^[^\p{L}\p{N}]+/u,'')));const at=k=>{const n=ord.indexOf(k);return n<0?99:n;};
    const C=new Set(PLIST.cur());let h='';for(const [k,L]of[...G].sort((a,b)=>at(a[0])-at(b[0]))){const op=!!PLIST.g[k];h+=`<button class="g" data-g="${k}" aria-expanded="${op}"><span>${op?'▾':'▸'} ${(k.startsWith('int')?'室内・':'')+k.slice(3)}</span><i>${L.length}</i></button>`;
      if(op){const N={};for(const o of L){const q=o.name+o.pos;N[q]=(N[q]||0)+1;}const S={};for(const o of L.slice().sort((a,b)=>a.name.localeCompare(b.name,'ja'))){const q=o.name+o.pos;S[q]=(S[q]||0)+1;h+=`<button class="r${C.has(o.id)?' on':''}" data-id="${esc(o.id)}"><span>${esc(o.name)}</span><small>${o.pos}${N[q]>1?S[q]:''}</small></button>`;}}}
    if(h!==key&&performance.now()>press){key=h;const y=B.scrollTop;B.innerHTML=h||'<div style="padding:12px;font-size:14px">部品がありません</div>';B.scrollTop=y;}}
  H.onclick=()=>{PLIST.open=!PLIST.open;save();sig=null;tick();};
  B.addEventListener('pointerdown',()=>{press=performance.now()+700;});// 指が触れている間は行を作り直さない（作り直すと、押したことが消える）
  B.onclick=e=>{press=0;const g=e.target.closest('[data-g]'),r=e.target.closest('[data-id]');if(g){const k=g.dataset.g;PLIST.g[k]=!PLIST.g[k];save();draw();}else if(r){PLIST.pick(r.dataset.id);if(CW<700||UIL.short){PLIST.open=false;save();}/* スマホは、選んだら一覧をたたんで部品を見せる */draw();}};
  // 車両が変わったときだけ集め直す。画面で選んだ物も、一覧の行に映す
  let vs=null,hl='';function tick(){if(!BPAD.on)return;const s=[history.length,items.length,(CFG.bs||[]).length,(CFG.bk||[]).length,L,W].join();if(PLIST.open&&(vs!==VS||hl!==s||!sig)){vs=VS;hl=s;sig=1;A=PLIST.all();}draw();}
  PLIST.draw=()=>{sig=null;tick();};setInterval(tick,400);
  /* 棚で押すだけで付く物（正面・ボンネット・バンパー・後部）と、押した所に付くエンジン・タイヤ・脚・腕・履帯も、付けた直後に選ぶ（作者の指示 2026-12-26「バギーに取り付けると選択されない」）。
     面の部品・ブロック・家具は、前から付けた直後に選ばれる。道具（続けて置く）はそのまま */
  const ids=()=>new Map(PLIST.all().map(o=>[o.id+o.name,o])),ok=()=>BPAD.on&&mode==='out'&&editMode==='ext'&&!DRIVE.on;
  function pickNew(b0,s0,want){if(!ok()||snapshot()===s0||PLIST.cur().length)return;const A=PLIST.all();const o=(want&&want(A))||A.filter(q=>!b0.has(q.id+q.name)&&!/^ed/.test(q.id)).pop();if(!o)return;if(o.m!=='ext')return;
    const n=PLIST.cur;o.pick();if(!n().includes(o.id))return;showSel();selWinRender();buildPalette();flash(o);draw();}
  const SH={nose:'fxN',rear:'fxR',bon:'fxB'},AC={lights:/^fxL/,ant:/^fxA/,boxes:/^fxX/,pipes:/^fxP/,marker:/^fxM/,grille:/^fxR/,glacis:/^fxG/};
  document.getElementById('pal').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#items button');if(!b||!ok()||tool!=='select')return;const k=b.dataset.cabf!=null?'cabf':AC[b.dataset.acc]?'acc':Object.keys(SH).find(q=>b.dataset[q]!=null);if(!k||!b.dataset[k]&&k!=='nose')return;
    const s0=snapshot(),b0=ids();setTimeout(()=>{if(tool!=='select'||snapshot()===s0)return;if(k==='acc'&&!PLIST.all().some(o=>AC[b.dataset.acc].test(o.id))){/* 今の形には出ない小物は、付いたことにしない */undo();toast(b.dataset.acc==='lights'?'今のバンパーには、この前照灯は付きません。前の灯りは「装甲」の「灯り」から付けられます':'今の車体には、この小物は付きません');return;}rmClear();pickNew(b0,s0,A=>k==='cabf'?A.filter(o=>/^bk/.test(o.id)&&o.tab==='正面操縦席').pop():k==='acc'?A.find(o=>AC[b.dataset.acc].test(o.id)):A.find(o=>o.id===SH[k]));},0);},true);
  let T0=null;addEventListener('pointerdown',e=>{T0=e.target===cv&&ok()&&/^(eng_|(tire|leg|arm|track)Add$)/.test(tool)?{s:snapshot(),b:ids(),t:tool}:null;},true);
  addEventListener('pointerup',e=>{const t=T0;T0=null;if(!t||e.target!==cv)return;setTimeout(()=>{if(tool!==t.t)return;pickNew(t.b,t.s);},0);});
}
