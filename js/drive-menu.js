'use strict';
/* ==== 運転中の4つのアイコンと、枝分かれの一覧（作者の指示 2026-12-25「アイコン4つを並べる形式」「置いた場所により上下左右どこに出るかは変わる」） ====
   ・荷物（リュック）・乗組員・車体・旅の手帳。押すと、線でつながった一覧が開く。▸のある行を押すと、その中身が枝分かれして出る
   ・一覧の出る向きは diPlace が決める：画面からはみ出さず、ほかのボタンと車両になるべく重ならない所。開いたとき・置き場所や画面の大きさが変わったときだけ決め直す
   ・気をつける事があると、アイコンの角に「!」が付く。中身は 0.5秒ごとに、変わった字だけを書きかえる（押している最中に行が作り直されないように）
   ・置き場所と大きさを変える画面は js/layout.js（2026-12-26 にこのファイルから移し、全部の画面で使えるようにした）
   ・運転画面に新しい物を足したら、DMENU.L に id と名前を足す。運転中だけ動かす物（DMENU.S）は、車両を作る画面では元の場所のまま */
const DMENU={mn:130/* 一覧をこれより低くはしない。戦闘能力の札があるときは高くする（js/power-card.js） */,V:{},open:null,ex:{},pl:null,h:'',sig:'',t:0,ed:null,
  L:{top:'上のバー',hudTop:'運転のカード',hudCards:'知らせ',lvbar:'階',viewbar:'視点',diBag:'荷物',diCrew:'乗組員',diCar:'車体',diNote:'旅の手帳',bJump:'ジャンプ',hudSky:'天気と時間',hudCam:'カメラ',minimap:'地図',dpad:'運転席の盤',ckInfo:'時刻と場所',ckFire:'撃つ',ckCity:'街に入る'},
  I:['diBag','diCrew','diCar','diNote'],S:new Set(['top','hudCards','diBag','diCrew','diCar','diNote','bJump','minimap','dpad','ckInfo','ckFire','ckCity']),
  set:Object.assign({snap:1,grp:0},(()=>{try{return JSON.parse(localStorage.getItem('crawlerDrvMenu')||'{}');}catch(e){return{};}})())};
DMENU.open=DMENU.I.includes(DMENU.set.open)?DMENU.set.open:null;DMENU.ex=DMENU.set.ex||{};
const dmSave=()=>{DMENU.set.open=DMENU.open;DMENU.set.ex=DMENU.ex;try{localStorage.setItem('crawlerDrvMenu',JSON.stringify(DMENU.set));}catch(e){}};
const dmE=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---- 一覧の中身。行＝{k:覚える名前, n:見出し, v:値, f:満ち具合0〜1, w:気をつける, s:[[見出し,値,気をつける]…], c:行の見た目の名前, img:左に出す絵（js/trip-save.js）} ---- */
const dmDay=d=>d>99?'十分':'あと'+Math.max(0,Math.floor(d))+'日',dmT=v=>(v<10?Math.round(v*10)/10:Math.round(v))+'t';
const dmDir=p=>{const d=Math.hypot(p.x-VEH.x,p.z-VEH.z),a=(Math.atan2(p.x-VEH.x,-(p.z-VEH.z))*180/Math.PI+360)%360;return['北','北東','東','南東','南','南西','西','北西'][Math.round(a/45)%8]+'へ '+(d>=1000?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m');};
const DMR={
  diBag(){const S=STATS.cargo||{},R=[],load=invWeight()+mvJobWt(),full=S.fullWt||0,U=jobUse(),live=!BUILDMODE&&crew.length>0;
    const kids=f=>Object.entries(INV).filter(([k,v])=>RES[k]&&f(RES[k],k)&&v>=qtyMin(k)).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[RES[k].name,qtyS(k,v)]);
    const box=(k,n,used,cap,u,s,job)=>{if(job>0)s.push(['依頼の荷の分',u(job)]);if(used>cap+.01)s.unshift(['入りきらない分',u(used-cap),1],['直し方','街で売るか、入れ物を増やす']);if(cap>0||used>0||s.length)R.push({k,n,v:u(used)+' ／ '+u(cap),f:cap>0?used/cap:1,w:used>cap+.01,s});};
    R.push({k:'all',n:'積んだ重さ',v:dmT(load)+(full?' ／ '+dmT(full):''),f:full?load/full:0});
    {const c=fuelCap(),v=INV.fuel||0;R.push({k:'fuel',n:'燃料',v:qtyS('fuel',v)+' ／ '+qtyS('fuel',c),f:c?v/c:0,w:c>0&&v<c*.15});}
    R.push({k:'drink',n:'飲料水',v:Math.round((INV.drink||0)*10)/10+'L・'+dmDay((INV.drink||0)/Math.max(.001,drinkUse())),f:(INV.drink||0)/Math.max(1,drinkCap()),w:live&&LIFE.waterDays<3});
    R.push({k:'food',n:'食べ物',v:Math.round(foEat())+'食・'+dmDay(foDays()),f:foEat()/Math.max(1,foodCap()),w:live&&LIFE.foodDays<3,s:kids((r,k)=>r.food&&k!=='drink')});
    box('ore','鉱石箱',invSum(r=>!r.liquid&&!r.parts&&!r.rad&&!r.food&&!r.fuelres),oreCap(),dmT,kids(r=>!r.liquid&&!r.parts&&!r.rad&&!r.food&&!r.fuelres),0);
    box('liq','液体タンク',liqSum()+U.liquid,(S.liquid||0)+waterExtra(),v=>qtyS('water',v),kids(r=>r.liquid),U.liquid);
    box('small','小口の荷台',invSum(r=>r.parts)+U.small,(S.small||0)*CAPX.small,dmT,kids(r=>r.parts),U.small);
    box('rad','遮蔽コンテナ',invSum(r=>r.rad)+(U.rad||0),S.radCap||0,dmT,kids(r=>r.rad),U.rad||0);
    if(S.big||U.big)R.push({k:'big',n:'大型コンテナ',v:U.big+' ／ '+(S.big||0)+' 個',f:S.big?U.big/S.big:1});
    return R;},
  diCrew(){const R=crew.map(c=>{const low=c.health<50||c.mood<30;return{k:'c'+c.id,n:c.name,v:c.job?JOBS[c.job].name:'休み',f:c.health/100,w:low,s:[['体調',Math.round(c.health)+'%',c.health<50],['気分',Math.round(c.mood)+'%',c.mood<30],...(c.job?[['腕前',stars(skillLv(c,c.job))]]:[]),['得意',JOBS[c.best]?JOBS[c.best].name:'—'],...(BUILDMODE?[]:[['日給',c.pay+' Cr'],['未払い',Math.round(c.owed)+' Cr',c.owed>c.pay*3]])]};});
    if(!R.length)R.push({k:'none',n:'乗組員',v:'0 人'});const b=STATS.beds||0;R.push({k:'bed',n:'寝床',v:crew.length+' ／ '+b+' 人',f:b?crew.length/b:1,w:!BUILDMODE&&b<crew.length});
    R.push({k:'go',n:'仕事を変える',v:'',go:()=>openCrewP(null)});return R;},
  diCar(){const M=mvState(),s=STATS,R=[],E=engList(),kmh=c=>Math.round(M.v(c))+' km/h';let V=null,D=null;try{if(CFG.dmg&&cbHasDmg(CFG.dmg)){V=cbMe();D=cbD(CFG.dmg);}}catch(e){}
    let a=0,b=0;const Z=ZK.map(z=>{const f=V?clamp(cbZf(V,D,z),0,1):1;let t='';if(V){const Q=V.zones[z];a+=Math.max(0,Q.hp-(D.z[z]||0));b+=Q.hp;if(Q.ar)t='・装甲 '+Math.round(cbArL(V,D,z)/Q.ar*100)+'%';}return[ZN[z],Math.round(f*100)+'%'+t,f<.36];}),all=b?a/b:1;
    R.push({k:'hp',n:'車体の装甲と耐久',v:Math.round(all*100)+'%',f:all,w:Z.some(z=>z[2]),s:[...Z,['大破する残り',Math.round((1-DMW.lim)*100)+'%']]});
    {const p=M.crawl?0:M.perKm(1);if(p>0)R.push({k:'km',n:'燃料で走れる',v:'約 '+Math.round((INV.fuel||0)*1000/p)+' km',s:[['1 kmに使う燃料',(p<10?p.toFixed(1):Math.round(p))+' L']]});}
    R.push({k:'cl',n:'登れる坂',v:Math.round(M.climb(1))+'°',s:MVSF.map((n,c)=>[n,Math.round(M.climb(c))+'°'])});
    R.push({k:'wt',n:'総重量',v:dmT(M.w)+' ／ '+dmT(M.w/M.over),f:M.over,w:M.over>1,s:[['車体',dmT(M.W0)],['荷',dmT(M.load)]]});
    R.push({k:'sp',n:'最高の速さ',v:kmh(0),s:MVSF.map((n,c)=>[n,kmh(c)])});
    R.push({k:'en',n:'エンジン',v:Math.round(M.hp)+' 馬力',w:E.length>0&&M.hp<=0,s:E.length?[['数',E.length+' 基'],['移動装置',M.G.n]]:[['数','なし']]});
    {const p=powView();R.push({k:'pw',n:'電力',v:p.dem+' ／ '+p.sup,f:p.sup?p.dem/p.sup:p.dem?1:0,w:p.dem>p.sup,s:[['使う電力',p.dem],['作る電力',p.sup],...(p.dead?[['壊れて止まった発電',p.dead,1]]:[])]});if(p.cap)R.push({k:'bt',n:'蓄電池',v:Math.round(p.bat/p.cap*100)+'%',f:p.bat/p.cap,w:p.bat<p.cap*.1,s:[['たまった電気',p.bat+' ／ '+p.cap]]});}
    if(s.fire&&s.fire.weapons)R.push({k:'fi',n:'武装',v:s.fire.weapons+' 門',s:[['火器管制席の受け持ち',s.fire.ctrl+' 門'],['防護力',s.defense]]});else R.push({k:'df',n:'防護力',v:s.defense});
    return R;},
  diNote(){const R=[],c=cityAt(VEH.x,VEH.z),[p]=nearestPlace(),m=Math.floor(gameMin)%1440,A=JOBST.active;
    A.forEach((j,i)=>{const left=j.due?j.due-dayNow():null,to=j.type==='survey'?MAP.sites.find(q=>q.id===j.site):j.x!=null?(j.done?cityByName(j.from):j):cityByName(j.to||j.from);
      R.push({k:'j'+i,n:'依頼：'+(j.fk?JTYPE[j.fk]:j.type==='hunt'?'討伐':j.type==='survey'?'調査':j.type==='supply'?'納品':j.type==='pass'?'送迎':'運送'),v:left!=null?'あと'+ecDays(left):['survey','hunt','obs'].includes(j.type)&&j.done?j.from+'へ報告':j.to||j.from||'',w:left!=null&&left<.5,s:[['内容',jobTitle(j)],...(to?[['届け先まで',dmDir(j.type==='survey'&&j.done?cityByName(j.from)||to:to)]]:[]),...(j.type==='supply'?[['いま',qtyS(j.res,INV[j.res]||0)+' ／ '+qtyS(j.res,j.amt)]]:[]),['報酬',j.reward+' Cr']]});});
    if(!A.length)R.push({k:'j',n:'受けた依頼',v:'なし'});
    R.push({k:'near',n:c?'いまいる街':'いちばん近い所',v:c?c.name:p?p.name:'—',s:c||!p?null:[['方角と距離',dmDir(p)]]});
    if(!BUILDMODE)R.push(...mkNote());/* 脱皮殻の場所と、信号の記録（js/mukade-calm.js） */
    if(!BUILDMODE){const ow=crew.reduce((a,q)=>a+q.owed,0);R.push({k:'cr',n:'所持金',v:Math.floor(CR).toLocaleString()+' Cr',s:[['給料の未払い',Math.round(ow)+' Cr'],...(JOBST.loan>0?[['配送ギルドへの借金',Math.round(JOBST.loan).toLocaleString()+' Cr']]:[]),...(JOBST.resc>0?[['救助の立て替え',Math.round(JOBST.resc).toLocaleString()+' Cr']]:[])]});R.push({k:'gr',n:'ギルドのランク',v:'',s:Object.keys(GLD).map(k=>[guildN(k),GRANK[guildRank(k)]])});}
    R.push({k:'tm',n:'時刻',v:Math.floor(dayNow())+1+'日目 '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')});R.push({k:'wx',n:'空',v:wxName()});return R;}};
/* ---- アイコン：物の輪郭を黒く塗った絵（線画と絵文字は使わない） ---- */
let dmAdd;
{const SV={diBag:'<path d="M17 9V7a7 5 0 0 1 14 0v2h-4V7.500a3 2 0 0 0-6 0V9zM12 22a12 11 0 0 1 24 0zM12 24h9v5h6v-5h9v18a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2zM6 26h4v14H8a2 2 0 0 1-2-2zM38 26h4v12a2 2 0 0 1-2 2h-2z"/>',
  diCrew:'<circle cx="17" cy="15" r="7"/><path d="M4 42V34a10 9 0 0 1 10-9h6a10 9 0 0 1 10 9v8z"/><path d="M27 9.500a6.500 6.500 0 1 1 1 11.500a10 10 0 0 0-1-11.500zM32 24h2a10 9 0 0 1 10 9v7H33V34a12 12 0 0 0-5-9.500z"/>',
  diCar:'<path d="M5 14h24v-5h5v5h3l6 8v7H5zM31 17v6h8l-4-6z" fill-rule="evenodd"/><path d="M9 31h30a6 6 0 0 1 0 12H9a6 6 0 0 1 0-12zm2 3.500a2.500 2.500 0 1 0 .01 0zm8.500 0a2.500 2.500 0 1 0 .01 0zm9 0a2.500 2.500 0 1 0 .01 0zm8.500 0a2.500 2.500 0 1 0 .01 0z" fill-rule="evenodd"/>',
  diNote:'<path d="M11 4h27a2 2 0 0 1 2 2v36a2 2 0 0 1-2 2H11zm6 8v4h17v-4zm0 9v3h17v-3zm0 8v3h11v-3z" fill-rule="evenodd"/><path d="M6 9h7v4H6zM6 18h7v4H6zM6 27h7v4H6zM6 36h7v4H6z"/>'};
 const hud=document.getElementById('drivehud');
 const col=()=>DMENU.I.forEach((id,i)=>{const e=document.getElementById(id);if(e){e.style.setProperty('--i',DMENU.I.length-1-i);e.style.setProperty('--c',(DMENU.I.length-1-i)%2);e.style.setProperty('--w',Math.floor((DMENU.I.length-1-i)/2));}});
 const icon=(id,v)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className='dic';b.title=DMENU.L[id];b.setAttribute('aria-label',DMENU.L[id]);b.setAttribute('aria-expanded','false');b.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true">${v}</svg>`;hud.appendChild(b);b.addEventListener('click',()=>dmToggle(id));};
 for(const id of DMENU.I)icon(id,SV[id]);col();
 /* アイコンを後から足す：ほかのファイルから dmAdd({id:'diXxx',name:'名前',svg:'48×48の中身（塗りだけ）',rows:()=>[行…]}) と呼ぶ（このファイルより後に読む）。
    並び・一覧・「!」・配置を変える画面・覚える場所は、これだけで付く。行の go は押したときの働き、s の4番目に働きを入れると枝の行も押せる。
    行の代わりに自前の絵を出すときは、rows の代わりに view:{w:幅, make(箱){…}, tick(箱){…}, warn(){…}} を渡す。make＝開いたときに1回（中身と、押したときの働きを入れる）、tick＝開いている間 0.5秒ごと（変わった所だけ書きかえる）、warn＝「!」を出すとき true（どの画面でも2〜3秒ごと）。w・tick・warn はなくてよい。大きさが変わったら dmFit() を呼ぶ */
 dmAdd=o=>{if(DMENU.I.includes(o.id))return;const L=Object.entries(DMENU.L),k=L.findIndex(e=>e[0]===DMENU.I[DMENU.I.length-1])+1;L.splice(k,0,[o.id,o.name]);DMENU.L=Object.fromEntries(L);DMENU.I.push(o.id);DMENU.S.add(o.id);DMR[o.id]=o.rows||(()=>[]);if(o.view)DMENU.V[o.id]=o.view;WINS.push(o.id);icon(o.id,o.svg);col();if(DMENU.set.open===o.id)DMENU.open=o.id;pdApply();};
 hud.insertAdjacentHTML('beforeend','<i class="dln" id="dlnA"></i><i class="dln" id="dlnB"></i><div id="diTree" hidden></div>');
 const at=(b,s)=>`bottom:calc(${b}px + var(--i)*${s}px)`,J='body:not(.ck):has(#bJump:not([hidden])) .dic';
 const st=document.createElement('style');st.textContent=`
.dic{position:fixed;right:10px;width:60px;height:52px;min-height:0;padding:5px;border-radius:12px;z-index:5;background:rgba(24,20,17,.88);border:1px solid rgba(255,220,170,.3);touch-action:manipulation}
.dic svg{display:block;width:100%;height:100%;fill:#f6e8cf;pointer-events:none}.dic.on{background:var(--ac)}.dic.on svg{fill:#2a1a08}.dic:focus-visible{outline:3px solid #ffd24a}
.dic.wr::after{content:'!';position:absolute;right:-5px;top:-6px;width:20px;height:20px;border-radius:50%;background:#ff7a4a;color:#1c0d05;font:800 15px/20px sans-serif;text-align:center}
.dic{${at(262,60)}}${J}{${at(350,60)}}
@media (max-width:560px){.dic{width:54px;height:48px;${at(188,54)}}${J}{${at(270,54)}}}@media (max-width:385px){.dic{${at(228,52)}}${J}{bottom:calc(308px + var(--w)*52px);right:calc(10px + var(--c)*60px)}}
body.short .dic,body.short${J.slice(4)}{bottom:8px;right:calc(212px + var(--i)*62px)}
body.tst .dic,body.tst #diTree,body.tst .dln,body.dmed #diTree,body.dmed .dln{display:none!important}
body:has(#hudCam.op,#hudSky.op) .dic,body:has(#hudCam.op,#hudSky.op) #diTree,body:has(#hudCam.op,#hudSky.op) .dln{visibility:hidden}
.dln{position:fixed;z-index:5;background:#ffd99a;box-shadow:0 0 0 1px rgba(20,12,6,.55);display:none;pointer-events:none}
#diTree{position:fixed;z-index:7;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;font-size:15px;font-variant-numeric:tabular-nums;color:#f6e8cf}
#diTree::-webkit-scrollbar{display:none}#diTree.mo{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),transparent);mask-image:linear-gradient(#000 calc(100% - 34px),transparent)}
#diTree .in{position:relative;display:grid;gap:5px}#diTree.tl .in{padding-left:19px}#diTree.tr .in{padding-right:19px}
#diTree .in::before{content:'';position:absolute;width:3px;top:22px;bottom:var(--tb,22px);background:#ffd99a}#diTree.tl .in::before{left:1px}#diTree.tr .in::before{right:1px}
#diTree .r{position:relative;display:flex;align-items:center;gap:8px;width:100%;min-height:44px;margin:0;padding:4px 10px;border:1px solid rgba(255,220,170,.3);border-radius:8px;background:rgba(24,20,17,.92);color:inherit;font:inherit;text-align:left}
#diTree .vw{position:relative;padding:8px;border:1px solid rgba(255,220,170,.3);border-radius:8px;background:rgba(24,20,17,.92)}#diTree .g{position:relative;display:grid;gap:4px}#diTree .g::before{content:'';position:absolute;top:21px;width:15px;height:3px;background:#ffd99a}#diTree.tl .g::before{left:-15px}#diTree.tr .g::before{right:-15px}
#diTree .r>b,#diTree .s>b{margin-left:auto;text-align:right;font-weight:700}#diTree .r>span{flex:none}#diTree .r i{position:absolute;left:8px;right:8px;bottom:3px;height:4px;border-radius:2px;background:rgba(255,235,205,.16);overflow:hidden}#diTree .r i u{display:block;height:100%;background:#8fc98a}
#diTree .w{color:#ffb08a}#diTree .r.w{border-color:#ff7a4a}#diTree .r.w i u{background:#ff7a4a}#diTree .w>span::after{content:' !';font-weight:800}
#diTree button.r::before{content:'';flex:none;border:5px solid transparent;border-left:7px solid #ffc46a;border-right:0}#diTree button.r.op::before{transform:rotate(90deg)}#diTree button.r{cursor:pointer}#diTree button.r:focus-visible{outline:3px solid #ffd24a;outline-offset:-3px}
#diTree .s{display:flex;gap:10px;align-items:center;min-height:32px;margin-left:22px;padding:3px 10px;border-radius:6px;background:rgba(44,36,29,.92);font-size:14px;line-height:1.35}#diTree .s>span{flex:none}#diTree button.s{width:calc(100% - 22px);min-height:44px;margin:0 0 0 22px;border:1px solid rgba(255,220,170,.3);color:inherit;font:inherit;font-size:14px;text-align:left}#diTree .s>b{font-weight:500}`;document.head.appendChild(st);}
function dmToggle(id){DMENU.open=DMENU.open===id?null:id;DMENU.pl=null;DMENU.sig='';dmSave();dmShow();}
function dmRows(id){try{return DMR[id]();}catch(e){if(!DMENU.er){DMENU.er=1;console.warn('運転中の一覧',id,e);}return[];}}
function dmShow(){const T=document.getElementById('diTree'),id=DMENU.open;for(const i of DMENU.I){const b=document.getElementById(i);b.classList.toggle('on',i===id);b.setAttribute('aria-expanded',String(i===id));}
  if(!id){T.hidden=true;dmLine();return;}
  const V=DMENU.V[id];if(V){T.hidden=false;try{if(DMENU.sig!=='view:'+id){DMENU.sig='view:'+id;T.setAttribute('role','group');T.setAttribute('aria-label',DMENU.L[id]);T.innerHTML='<div class="in"><div class="g"><div class="vw"></div></div></div>';T.firstChild.style.setProperty('--tb','22px');T.scrollTop=0;V.make(T.querySelector('.vw'));dmFit();}if(V.tick)V.tick(T.querySelector('.vw'));}catch(e){if(!DMENU.er){DMENU.er=1;console.warn('運転中の一覧',id,e);}}return;}
  const R=dmRows(id),op=r=>!!DMENU.ex[id+r.k],sig=id+R.map(r=>r.k+'/'+r.n+(r.s&&r.s.length?'+':'')+(r.f!=null?'f':'')+(op(r)&&r.s?r.s.map(q=>q[0]).join():'')).join('|');T.hidden=false;
  if(sig!==DMENU.sig){const y=T.scrollTop,fc=T.contains(document.activeElement)?document.activeElement.dataset.k:null;DMENU.sig=sig;T.setAttribute('role','group');T.setAttribute('aria-label',DMENU.L[id]);
    T.innerHTML='<div class="in">'+R.map(r=>{const s=r.s&&r.s.length,t=s||r.go?'button':'div';return`<div class="g"><${t} class="r${s&&op(r)?' op':''}${r.c?' '+r.c:''}" ${t==='button'?`type="button" data-k="${dmE(r.k)}"${s?` aria-expanded="${op(r)}"`:''}`:''}>${r.img?`<img src="${r.img}" alt="">`:''}<span>${dmE(r.n)}</span><b></b>${r.f!=null?'<i><u></u></i>':''}</${t}>${s&&op(r)?r.s.map((q,n)=>q[3]?`<button type="button" class="s" data-k="${dmE(r.k)}" data-n="${n}"><span>${dmE(q[0])}</span><b></b></button>`:`<div class="s"><span>${dmE(q[0])}</span><b></b></div>`).join(''):''}</div>`;}).join('')+'</div>';
    if(fc){const f=T.querySelector(`[data-k="${fc}"]`);if(f)f.focus({preventScroll:true});}
    {const l=T.firstChild.lastElementChild;T.firstChild.style.setProperty('--tb',l?l.offsetHeight-24+'px':'22px');}T.scrollTop=y;dmFit();}
  const G=T.querySelectorAll('.g'),put=(e,v)=>{v=String(v);if(e.textContent!==v)e.textContent=v;};
  R.forEach((r,i)=>{const e=G[i];if(!e)return;const h=e.firstChild;put(h.querySelector('b'),r.v);h.classList.toggle('w',!!r.w);const u=h.querySelector('u');if(u){const w=Math.round(clamp(r.f||0,0,1)*100)+'%';if(u.style.width!==w)u.style.width=w;}
    if(op(r)&&r.s)e.querySelectorAll('.s').forEach((q,n)=>{const v=r.s[n];if(v){put(q.querySelector('b'),v[1]);q.classList.toggle('w',!!v[2]);}});});}
document.getElementById('diTree').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||DMENU.V[DMENU.open])return;const id=DMENU.open,r=dmRows(id).find(q=>q.k===b.dataset.k);if(!r)return;if(b.dataset.n!=null){r.s[b.dataset.n][3]();dmShow();return;}if(r.go){r.go();dmShow();return;}const k=id+r.k;if(DMENU.ex[k])delete DMENU.ex[k];else DMENU.ex[k]=1;dmSave();dmShow();});
for(const ev of['pointerdown','wheel','touchstart'])document.getElementById('diTree').addEventListener(ev,e=>e.stopPropagation(),{passive:true});
/* ---- 一覧を出す向きと場所 ---- */
const dmBox=id=>{const e=document.getElementById(id);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'?r:null;};
// 一覧に無い物（上のカード・階と視点の札・速さのスライドなど）も、よける（作者の指示 2027-01-01。数え方は js/pop-place.js）
const dmMoreO=()=>{if(typeof POPP==='undefined')return[];const T=document.getElementById('diTree');return POPP.units().filter(u=>!T.contains(u.e)&&!/^dln[AB]$/.test(u.e.id)&&!Object.keys(DMENU.L).some(i=>{const e=document.getElementById(i);return e&&i!=='hudTop'&&(e===u.e||e.contains(u.e));})).map(u=>u.r);};
// よける物。一覧そのものは数えない（数えると、場所を決め直すたびに今いる場所から逃げて、ほかのボタンに重なる）
const dmOth=()=>Object.keys(DMENU.L).filter(i=>i!==DMENU.open&&i!=='diTree');
function diPlace(b,w,h){const W=innerWidth,H=innerHeight,m=8,g=17,O=dmOth().map(i=>[dmBox(i),i==='dpad'?90:60]).concat([[dmBox('gearL'),90]]).concat(dmMoreO().map(r=>[r,60])).filter(q=>q[0]),cw=clamp(W*.2,200,300),car={left:(W-cw)/2,right:(W+cw)/2,top:H*.41,bottom:H*.69},cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2;let B=null;
  const ov=(x,y,q,r)=>Math.max(0,Math.min(x+w,r.right)-Math.max(x,r.left))*Math.max(0,Math.min(y+q,r.bottom)-Math.max(y,r.top));
  const tryP=(d,x,y,q,sd,far)=>{if(x<m-1||x+w>W-m+1||y<m-1||y+q>H-m+1)return;const s=O.reduce((a,r)=>a+ov(x,y,q,r[0])*r[1],0)+ov(x,y,q,car)+(h-q)*w*.35+far*40;if(!B||s<B.s-1)B={s,d,x,y,h:q,sd};};
  for(const d of['l','r'])for(let gx=g;gx<=g+220;gx+=gx<g+8?8:20){/* すぐ横がふさがっていたら、線をのばして少し離す */const x=d==='l'?b.left-gx-w:b.right+gx;for(let q=h;q===h||q>=DMENU.mn;q-=16)for(let y=m;y<=H-m-q+.5;y+=Math.max(4,Math.min(12,H-m-q-y||4)))tryP(d,x,y,q,d==='l'?'tr':'tl',Math.max(0,y+22-cy,cy-(y+q-22))+(gx-g)*.5+(gx>g&&O.some(r=>r[0].top<cy&&r[0].bottom>cy&&(d==='l'?r[0].right>x+w&&r[0].left<b.left-2:r[0].left<x&&r[0].right>b.right+2))?200:0/* 線が、となりのボタンを横切るとき */));}
  for(const d of['u','d']){const room=d==='u'?b.top-g-m:H-m-b.bottom-g;for(const k of[1,.75,.5]){const q=Math.min(h,room*k);if(q<Math.min(h,DMENU.mn))continue;const y=d==='u'?b.top-g-q:b.bottom+g;tryP(d,cx-2.5,y,q,'tl',0);tryP(d,cx+2.5-w,y,q,'tr',0);}}
  // 上に出すとき、まっすぐ上がふさがっていたら、横へずらす・少し離す（スマホの横向きで、上のカードや天気のボタンに重ねない）
  for(let gx=g;gx<=g+88;gx+=8)for(let q=Math.min(h,b.top-gx-m);q>=DMENU.mn;q-=16)for(let x=Math.max(m,cx-w+6);x<=Math.min(W-m-w,cx-6);x+=10)tryP('u',x,b.top-gx-q,q,cx-x<w/2?'tl':'tr',Math.min(cx-x,x+w-cx)*.5+(gx-g)*.5+1);
  return B||{d:'u',x:clamp(cx-w/2,m,Math.max(m,W-m-w)),y:m,h:Math.min(h,H-2*m),sd:'tl'};}
// 一覧が重なっている物の数。開いたあとに「街に入る」などが出て新しく重なったら、場所を決め直す（押せなくなるため）
const dmHits=(p,w)=>dmOth().filter(i=>{const r=dmBox(i);return r&&Math.min(r.right,p.x+w)-Math.max(r.left,p.x)>2&&Math.min(r.bottom,p.y+p.h)-Math.max(r.top,p.y)>2;}).length;
function dmFit(){const T=document.getElementById('diTree'),b=DMENU.open&&dmBox(DMENU.open);if(!b||T.hidden)return;const w=Math.min(DMENU.V[DMENU.open]&&DMENU.V[DMENU.open].w||272,innerWidth-24);T.style.width=w+'px';T.style.maxHeight='none';const h=Math.ceil(T.firstChild.offsetHeight);
  const key=[DMENU.open,Math.round(b.left),Math.round(b.top),innerWidth,innerHeight].join();let p=DMENU.pl;
  // 向きは開いたときに決め、行を開け閉めしただけでは変えない。伸びる分は、空いている側へ伸ばす
  if(!p||p.key!==key){p=DMENU.pl=diPlace(b,w,h);p.key=key;p.n=dmHits(p,w);p.top=p.y;p.bot=p.y+p.h;}
  else{const O=dmOth().map(dmBox).concat(dmMoreO()).filter(r=>r&&r.right>p.x&&r.left<p.x+w),hi=Math.max(8,...O.filter(r=>r.bottom<=p.top+1).map(r=>r.bottom+6)),lo=Math.min(innerHeight-8,...O.filter(r=>r.top>=p.bot-1).map(r=>r.top-6));
    if(p.d==='u'){p.h=Math.min(h,Math.max(DMENU.mn,p.bot-hi));p.y=p.bot-p.h;}else{p.h=Math.min(h,Math.max(DMENU.mn,lo-p.top));p.y=p.top;if(p.d!=='d'&&p.h<h){p.h=Math.min(h,Math.max(DMENU.mn,lo-hi));p.y=lo-p.h;}}}
  T.className=p.sd;T.style.left=p.x+'px';T.style.top=p.y+'px';T.style.maxHeight=p.h+'px';dmMore();dmLine(b,p,w);}
// まだ下に続きがあるときは、下の端をうすくする
function dmMore(){const T=document.getElementById('diTree');T.classList.toggle('mo',T.scrollHeight-T.scrollTop-T.clientHeight>6);}document.getElementById('diTree').addEventListener('scroll',dmMore,{passive:true});
function dmLine(b,p,w){const A=document.getElementById('dlnA'),B=document.getElementById('dlnB'),s=(e,x,y,q,h)=>{e.style.cssText=q>0&&h>0?`display:block;left:${x}px;top:${y}px;width:${q}px;height:${h}px`:'';};if(!b){s(A);s(B);return;}
  const cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2,tx=p.sd==='tl'?p.x+1:p.x+w-4;
  if(p.d==='u'){const z=Math.abs(tx+1.5-cx)>5,x=z?cx-1.5:tx;s(A,x,p.y+p.h-2,3,b.top-p.y-p.h+2);if(z)s(B,Math.min(tx,x),p.y+p.h-2,Math.abs(tx-x)+3,3);else s(B);}else if(p.d==='d')s(A,tx,b.bottom,3,p.y+24-b.bottom),s(B);
  else{const e=clamp(cy,p.y+22,p.y+p.h-22);if(p.d==='l')s(A,tx,cy-1.5,b.left-tx,3);else s(A,b.right,cy-1.5,tx+3-b.right,3);s(B,tx,Math.min(cy,e)-1.5,3,Math.abs(cy-e)>1?Math.abs(cy-e)+3:0);}}
afterLoad(()=>{let n=0;setInterval(()=>{if(!DRIVE.on||DMENU.ed||document.hidden||!dmBox('diBag'))return;if(DMENU.open){dmShow();const b=dmBox(DMENU.open),p=DMENU.pl;if(b&&(!p||p.key!==[DMENU.open,Math.round(b.left),Math.round(b.top),innerWidth,innerHeight].join()))dmFit();else if(b&&dmHits(p,document.getElementById('diTree').offsetWidth)>p.n){DMENU.pl=null;dmFit();}}
    const id=DMENU.I[n++%DMENU.I.length],w=DMENU.V[id]?!!(DMENU.V[id].warn&&DMENU.V[id].warn()):dmRows(id).some(r=>r.w);document.getElementById(id).classList.toggle('wr',w);document.getElementById(id).setAttribute('aria-label',DMENU.L[id]+(w?'（気をつける事があります）':''));},500);
  addEventListener('resize',()=>{DMENU.pl=null;setTimeout(()=>{if(DMENU.open&&DRIVE.on)dmFit();},180);});});
/* ---- 置き場所：運転中だけ動かす物は、運転の画面のときだけずらす ---- */
WINS.push(...[...DMENU.S].filter(i=>!WINS.includes(i)));
{const _p=pdApply;pdApply=function(){const k={};for(const id of DMENU.S)if(PD.off[id]){k[id]=PD.off[id];delete PD.off[id];}try{_p();}finally{Object.assign(PD.off,k);}
  let s='';for(const id in k){const f=PD.fix[id]||[0,0];s+=`\nbody.drv:not(.tst):not(.ck) #${id}{translate:${Math.round(k[id][0]+f[0])}px ${Math.round(k[id][1]+f[1])}px !important}`;}if(s)PD.css.textContent+=s;};pdApply();}
/* 動かした先が画面の端でも、カメラ・天気の一覧が画面の中に出るようにする */
{for(const[b,p]of[['bCamV','camPop'],['bSky','skyPop']]){const e=document.getElementById(p),f=()=>{e.style.translate='';if(e.hidden)return;const r=e.getBoundingClientRect(),x=r.left<8?8-r.left:r.right>innerWidth-8?innerWidth-8-r.right:0;if(x)e.style.translate=Math.round(x/winK(b==='bSky'?'hudSky':'hudCam'))+'px 0';};document.getElementById(b).addEventListener('click',f);e.addEventListener('click',()=>setTimeout(f,0));}}
