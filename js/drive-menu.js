'use strict';
/* ==== 運転中の4つのアイコンと、枝分かれの一覧（作者の指示 2026-12-25「アイコン4つを並べる形式」「置いた場所により上下左右どこに出るかは変わる」） ====
   ・荷物（リュック）・乗組員・車体・旅の手帳。押すと、線でつながった一覧が開く。▸のある行を押すと、その中身が枝分かれして出る
   ・一覧の出る向きは diPlace が決める：画面からはみ出さず、ほかのボタンと車両になるべく重ならない所。開いたとき・置き場所や画面の大きさが変わったときだけ決め直す
   ・気をつける事があると、アイコンの角に「!」が付く。中身は 0.5秒ごとに、変わった字だけを書きかえる（押している最中に行が作り直されないように）
   ==== 運転画面の配置を変える画面（作者の指示 2026-12-25「薄いグレーのオーバーレイを重ねた画面でアイコンの位置を動かせる」「細かくマス目を表示してスナップするか選べる」） ====
   ・「≡」→「▦ 運転画面の配置を変える」。開いている間は時間を止める。場所は今までの小窓と同じ所（PD.off）に、横長と縦長で別々に覚える
   ・運転画面に新しい物を足したら、DMENU.L に id と名前を足す。運転中だけ動かす物（DMENU.S）は、車両を作る画面では元の場所のまま */
const DMENU={V:{},open:null,ex:{},pl:null,h:'',sig:'',t:0,ed:null,undo:[],sel:null,g:10,
  L:{top:'上のバー',hudTop:'運転のカード',hudCards:'知らせ',lvbar:'階',viewbar:'視点',diBag:'荷物',diCrew:'乗組員',diCar:'車体',diNote:'旅の手帳',bJump:'ジャンプ',hudSky:'天気と時間',hudCam:'カメラ',bmMapBtn:'地図を開く',minimap:'地図',dpad:'移動と計器'},
  I:['diBag','diCrew','diCar','diNote'],S:new Set(['top','hudCards','diBag','diCrew','diCar','diNote','bJump','bmMapBtn','minimap','dpad']),
  set:Object.assign({snap:1,grp:0},(()=>{try{return JSON.parse(localStorage.getItem('crawlerDrvMenu')||'{}');}catch(e){return{};}})())};
DMENU.open=DMENU.I.includes(DMENU.set.open)?DMENU.set.open:null;DMENU.ex=DMENU.set.ex||{};
const dmSave=()=>{DMENU.set.open=DMENU.open;DMENU.set.ex=DMENU.ex;try{localStorage.setItem('crawlerDrvMenu',JSON.stringify(DMENU.set));}catch(e){}};
const dmE=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---- 一覧の中身。行＝{k:覚える名前, n:見出し, v:値, f:満ち具合0〜1, w:気をつける, s:[[見出し,値,気をつける]…]} ---- */
const dmDay=d=>d>99?'十分':'あと'+Math.max(0,Math.floor(d))+'日',dmT=v=>(v<10?Math.round(v*10)/10:Math.round(v))+'t';
const dmDir=p=>{const d=Math.hypot(p.x-VEH.x,p.z-VEH.z),a=(Math.atan2(p.x-VEH.x,-(p.z-VEH.z))*180/Math.PI+360)%360;return['北','北東','東','南東','南','南西','西','北西'][Math.round(a/45)%8]+'へ '+(d>=1000?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m');};
const DMR={
  diBag(){const S=STATS.cargo||{},R=[],load=invWeight()+mvJobWt(),full=S.fullWt||0,U=jobUse(),live=!BUILDMODE&&crew.length>0;
    const kids=f=>Object.entries(INV).filter(([k,v])=>RES[k]&&f(RES[k],k)&&v>=qtyMin(k)).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[RES[k].name,qtyS(k,v)]);
    const box=(k,n,used,cap,u,s,job)=>{if(job>0)s.push(['依頼の荷の分',u(job)]);if(cap>0||used>0||s.length)R.push({k,n,v:u(used)+' ／ '+u(cap),f:cap>0?used/cap:1,w:used>cap+.01,s});};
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
  diCar(){const M=mvState(),vis=mvVis(),s=STATS,R=[],E=engList(),kmh=c=>Math.round(M.v(c)*vis)+' km/h';let V=null,D=null;try{if(CFG.dmg&&cbHasDmg(CFG.dmg)){V=cbMe();D=cbD(CFG.dmg);}}catch(e){}
    let a=0,b=0;const Z=ZK.map(z=>{const f=V?clamp(cbZf(V,D,z),0,1):1;if(V){a+=f*V.zones[z].hp;b+=V.zones[z].hp;}return[ZN[z],Math.round(f*100)+'%',f<.36];}),all=b?a/b:1;
    R.push({k:'hp',n:'車体の耐久',v:Math.round(all*100)+'%',f:all,w:Z.some(z=>z[2]),s:Z});
    R.push({k:'wt',n:'総重量',v:dmT(M.w)+' ／ '+dmT(M.w/M.over),f:M.over,w:M.over>1,s:[['車体',dmT(M.W0)],['荷',dmT(M.load)]]});
    R.push({k:'sp',n:'最高の速さ',v:kmh(0),s:MVSF.map((n,c)=>[n,kmh(c)])});
    R.push({k:'cl',n:'登れる坂',v:Math.round(M.climb(1))+'°',s:MVSF.map((n,c)=>[n,Math.round(M.climb(c))+'°'])});
    R.push({k:'en',n:'エンジン',v:Math.round(M.hp)+' 馬力',w:E.length>0&&M.hp<=0,s:E.length?[['数',E.length+' 基'],['移動装置',M.G.n]]:[['数','なし']]});
    {const p=M.crawl?0:M.perKm(1);if(p>0)R.push({k:'km',n:'燃料で走れる',v:'約 '+Math.round((INV.fuel||0)*1000/p)+' km',s:[['1 kmに使う燃料',(p<10?p.toFixed(1):Math.round(p))+' L']]});}
    R.push({k:'pw',n:'電力',v:s.dem+' ／ '+s.sup,f:s.sup?s.dem/s.sup:s.dem?1:0,w:s.dem>s.sup});
    if(s.fire&&s.fire.weapons)R.push({k:'fi',n:'武装',v:s.fire.weapons+' 門',s:[['火器管制席の受け持ち',s.fire.ctrl+' 門'],['防護力',s.defense]]});else R.push({k:'df',n:'防護力',v:s.defense});
    return R;},
  diNote(){const R=[],c=cityAt(VEH.x,VEH.z),[p]=nearestPlace(),m=Math.floor(gameMin)%1440,A=JOBST.active;
    R.push({k:'near',n:c?'いまいる街':'いちばん近い所',v:c?c.name:p?p.name:'—',s:c||!p?null:[['方角と距離',dmDir(p)]]});
    A.forEach((j,i)=>{const left=j.due?j.due-dayNow():null,to=j.type==='survey'?MAP.sites.find(q=>q.id===j.site):cityByName(j.to||j.from);
      R.push({k:'j'+i,n:'依頼：'+(j.type==='survey'?'調査':j.type==='supply'?'納品':j.type==='pass'?'送迎':'運送'),v:left!=null?'あと'+ecDays(left):j.type==='survey'&&j.done?j.from+'へ報告':j.to||j.from||'',w:left!=null&&left<.5,s:[['内容',jobTitle(j)],...(to?[['届け先まで',dmDir(j.type==='survey'&&j.done?cityByName(j.from)||to:to)]]:[]),...(j.type==='supply'?[['いま',qtyS(j.res,INV[j.res]||0)+' ／ '+qtyS(j.res,j.amt)]]:[]),['報酬',j.reward+' Cr']]});});
    if(!A.length)R.push({k:'j',n:'受けた依頼',v:'なし'});
    if(!BUILDMODE){const ow=crew.reduce((a,q)=>a+q.owed,0);R.push({k:'cr',n:'所持金',v:Math.floor(CR).toLocaleString()+' Cr',s:[['給料の未払い',Math.round(ow)+' Cr'],...(JOBST.loan>0?[['ギルドへの借金',Math.round(JOBST.loan).toLocaleString()+' Cr']]:[]),...(JOBST.resc>0?[['救助の立て替え',Math.round(JOBST.resc).toLocaleString()+' Cr']]:[])]});R.push({k:'gr',n:'ギルドのランク',v:GRANK[guildRank()]});}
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
 const at=(b,s)=>`bottom:calc(${b}px + var(--i)*${s}px)`,J='body:has(#bJump:not([hidden])) .dic';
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
#diTree .s{display:flex;gap:10px;align-items:center;min-height:32px;margin-left:22px;padding:3px 10px;border-radius:6px;background:rgba(44,36,29,.92);font-size:14px;line-height:1.35}#diTree .s>span{flex:none}#diTree button.s{width:calc(100% - 22px);min-height:44px;margin:0 0 0 22px;border:1px solid rgba(255,220,170,.3);color:inherit;font:inherit;font-size:14px;text-align:left}#diTree .s>b{font-weight:500}
#dmEd{position:fixed;inset:0;z-index:1000;background:rgba(196,196,196,.55);touch-action:none;user-select:none;-webkit-user-select:none}
#dmEd::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.22;background-image:linear-gradient(rgba(0,0,0,.42) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.42) 1px,transparent 1px),linear-gradient(rgba(0,0,0,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(0,0,0,.2) 1px,transparent 1px);background-size:50px 50px,50px 50px,10px 10px,10px 10px}#dmEd.sn::before{opacity:1}
#dmEd .h{position:absolute;margin:0;padding:0;min-height:0;min-width:0;border:2px solid #1c1714;border-radius:10px;background:rgba(255,255,255,.1);box-shadow:0 0 0 1px rgba(255,255,255,.7);cursor:grab;touch-action:none}
#dmEd .h.on{border:3px solid #ffb04a;background:rgba(255,176,74,.16)}#dmEd .h.hit{border-style:dashed;border-color:#e0401c}#dmEd .h:focus-visible{outline:3px solid #ffd24a}
#dmBar{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(356px,calc(100vw - 24px));padding:0 12px 12px;border-radius:12px;background:#1f1a16;border:1px solid rgba(255,220,170,.35);color:#f6e8cf;font-size:15px;display:grid;gap:8px;z-index:2}
#dmBar button:disabled{opacity:.4}@media (max-width:560px){#dmBar{left:8px;transform:translate(0,-50%);width:min(356px,calc(100vw - 90px))}}#dmEd .h{color:#1c1714;font-size:14px;font-weight:700}
#dmBar .gp{height:26px;margin:0 -12px;cursor:grab;touch-action:none;position:relative}#dmBar .gp::before{content:'';position:absolute;left:50%;top:11px;width:44px;height:5px;margin-left:-22px;border-radius:3px;background:#e8a23a}
#dmBar .rw{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}#dmBar button{min-height:44px;padding:4px 8px;font-size:15px;margin:0}#dmBar button.on{background:var(--ac);color:#2a1a08}#dmBar .nm{text-align:center;min-height:22px;line-height:22px}
#dmBar [data-m]{font-size:18px}body.dmed #hudCards:empty{width:220px;height:36px}`;document.head.appendChild(st);}
function dmToggle(id){DMENU.open=DMENU.open===id?null:id;DMENU.pl=null;DMENU.sig='';dmSave();dmShow();}
function dmRows(id){try{return DMR[id]();}catch(e){if(!DMENU.er){DMENU.er=1;console.warn('運転中の一覧',id,e);}return[];}}
function dmShow(){const T=document.getElementById('diTree'),id=DMENU.open;for(const i of DMENU.I){const b=document.getElementById(i);b.classList.toggle('on',i===id);b.setAttribute('aria-expanded',String(i===id));}
  if(!id){T.hidden=true;dmLine();return;}
  const V=DMENU.V[id];if(V){T.hidden=false;try{if(DMENU.sig!=='view:'+id){DMENU.sig='view:'+id;T.setAttribute('role','group');T.setAttribute('aria-label',DMENU.L[id]);T.innerHTML='<div class="in"><div class="g"><div class="vw"></div></div></div>';T.firstChild.style.setProperty('--tb','22px');T.scrollTop=0;V.make(T.querySelector('.vw'));dmFit();}if(V.tick)V.tick(T.querySelector('.vw'));}catch(e){if(!DMENU.er){DMENU.er=1;console.warn('運転中の一覧',id,e);}}return;}
  const R=dmRows(id),op=r=>!!DMENU.ex[id+r.k],sig=id+R.map(r=>r.k+'/'+r.n+(r.s&&r.s.length?'+':'')+(r.f!=null?'f':'')+(op(r)&&r.s?r.s.map(q=>q[0]).join():'')).join('|');T.hidden=false;
  if(sig!==DMENU.sig){const y=T.scrollTop,fc=T.contains(document.activeElement)?document.activeElement.dataset.k:null;DMENU.sig=sig;T.setAttribute('role','group');T.setAttribute('aria-label',DMENU.L[id]);
    T.innerHTML='<div class="in">'+R.map(r=>{const s=r.s&&r.s.length,t=s||r.go?'button':'div';return`<div class="g"><${t} class="r${s&&op(r)?' op':''}" ${t==='button'?`type="button" data-k="${dmE(r.k)}"${s?` aria-expanded="${op(r)}"`:''}`:''}><span>${dmE(r.n)}</span><b></b>${r.f!=null?'<i><u></u></i>':''}</${t}>${s&&op(r)?r.s.map((q,n)=>q[3]?`<button type="button" class="s" data-k="${dmE(r.k)}" data-n="${n}"><span>${dmE(q[0])}</span><b></b></button>`:`<div class="s"><span>${dmE(q[0])}</span><b></b></div>`).join(''):''}</div>`;}).join('')+'</div>';
    if(fc){const f=T.querySelector(`[data-k="${fc}"]`);if(f)f.focus({preventScroll:true});}
    {const l=T.firstChild.lastElementChild;T.firstChild.style.setProperty('--tb',l?l.offsetHeight-24+'px':'22px');}T.scrollTop=y;dmFit();}
  const G=T.querySelectorAll('.g'),put=(e,v)=>{v=String(v);if(e.textContent!==v)e.textContent=v;};
  R.forEach((r,i)=>{const e=G[i];if(!e)return;const h=e.firstChild;put(h.querySelector('b'),r.v);h.classList.toggle('w',!!r.w);const u=h.querySelector('u');if(u){const w=Math.round(clamp(r.f||0,0,1)*100)+'%';if(u.style.width!==w)u.style.width=w;}
    if(op(r)&&r.s)e.querySelectorAll('.s').forEach((q,n)=>{const v=r.s[n];if(v){put(q.querySelector('b'),v[1]);q.classList.toggle('w',!!v[2]);}});});}
document.getElementById('diTree').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||DMENU.V[DMENU.open])return;const id=DMENU.open,r=dmRows(id).find(q=>q.k===b.dataset.k);if(!r)return;if(b.dataset.n!=null){r.s[b.dataset.n][3]();dmShow();return;}if(r.go){r.go();dmShow();return;}const k=id+r.k;if(DMENU.ex[k])delete DMENU.ex[k];else DMENU.ex[k]=1;dmSave();dmShow();});
for(const ev of['pointerdown','wheel','touchstart'])document.getElementById('diTree').addEventListener(ev,e=>e.stopPropagation(),{passive:true});
/* ---- 一覧を出す向きと場所 ---- */
const dmBox=id=>{const e=document.getElementById(id);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'?r:null;};
function diPlace(b,w,h){const W=innerWidth,H=innerHeight,m=8,g=17,O=Object.keys(DMENU.L).filter(i=>i!==DMENU.open).map(i=>[dmBox(i),i==='dpad'?30:9]).filter(q=>q[0]),cw=clamp(W*.2,200,300),car={left:(W-cw)/2,right:(W+cw)/2,top:H*.41,bottom:H*.69},cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2;let B=null;
  const ov=(x,y,q,r)=>Math.max(0,Math.min(x+w,r.right)-Math.max(x,r.left))*Math.max(0,Math.min(y+q,r.bottom)-Math.max(y,r.top));
  const tryP=(d,x,y,q,sd,far)=>{if(x<m-1||x+w>W-m+1||y<m-1||y+q>H-m+1)return;const s=O.reduce((a,r)=>a+ov(x,y,q,r[0])*r[1],0)+ov(x,y,q,car)+(h-q)*w*.35+far*40;if(!B||s<B.s-1)B={s,d,x,y,h:q,sd};};
  for(const d of['l','r']){const x=d==='l'?b.left-g-w:b.right+g;for(let q=h;q===h||q>=130;q-=16)for(let y=m;y<=H-m-q+.5;y+=Math.max(4,Math.min(12,H-m-q-y||4)))tryP(d,x,y,q,d==='l'?'tr':'tl',Math.max(0,y+22-cy,cy-(y+q-22)));}
  for(const d of['u','d']){const room=d==='u'?b.top-g-m:H-m-b.bottom-g;for(const k of[1,.75,.5]){const q=Math.min(h,room*k);if(q<Math.min(h,130))continue;const y=d==='u'?b.top-g-q:b.bottom+g;tryP(d,cx-2.5,y,q,'tl',0);tryP(d,cx+2.5-w,y,q,'tr',0);}}
  return B||{d:'u',x:clamp(cx-w/2,m,Math.max(m,W-m-w)),y:m,h:Math.min(h,H-2*m),sd:'tl'};}
// 一覧が重なっている物の数。開いたあとに「街に入る」などが出て新しく重なったら、場所を決め直す（押せなくなるため）
const dmHits=(p,w)=>Object.keys(DMENU.L).filter(i=>{const r=i!==DMENU.open&&dmBox(i);return r&&Math.min(r.right,p.x+w)-Math.max(r.left,p.x)>2&&Math.min(r.bottom,p.y+p.h)-Math.max(r.top,p.y)>2;}).length;
function dmFit(){const T=document.getElementById('diTree'),b=DMENU.open&&dmBox(DMENU.open);if(!b||T.hidden)return;const w=Math.min(DMENU.V[DMENU.open]&&DMENU.V[DMENU.open].w||272,innerWidth-24);T.style.width=w+'px';T.style.maxHeight='none';const h=Math.ceil(T.firstChild.offsetHeight);
  const key=[DMENU.open,Math.round(b.left),Math.round(b.top),innerWidth,innerHeight].join();let p=DMENU.pl;
  // 向きは開いたときに決め、行を開け閉めしただけでは変えない。伸びる分は、空いている側へ伸ばす
  if(!p||p.key!==key){p=DMENU.pl=diPlace(b,w,h);p.key=key;p.n=dmHits(p,w);p.top=p.y;p.bot=p.y+p.h;}
  else{const O=Object.keys(DMENU.L).filter(i=>i!==DMENU.open).map(dmBox).filter(r=>r&&r.right>p.x&&r.left<p.x+w),hi=Math.max(8,...O.filter(r=>r.bottom<=p.top+1).map(r=>r.bottom+6)),lo=Math.min(innerHeight-8,...O.filter(r=>r.top>=p.bot-1).map(r=>r.top-6));
    if(p.d==='u'){p.h=Math.min(h,Math.max(130,p.bot-hi));p.y=p.bot-p.h;}else{p.h=Math.min(h,Math.max(130,lo-p.top));p.y=p.top;if(p.d!=='d'&&p.h<h){p.h=Math.min(h,Math.max(130,lo-hi));p.y=lo-p.h;}}}
  T.className=p.sd;T.style.left=p.x+'px';T.style.top=p.y+'px';T.style.maxHeight=p.h+'px';dmMore();dmLine(b,p,w);}
// まだ下に続きがあるときは、下の端をうすくする
function dmMore(){const T=document.getElementById('diTree');T.classList.toggle('mo',T.scrollHeight-T.scrollTop-T.clientHeight>6);}document.getElementById('diTree').addEventListener('scroll',dmMore,{passive:true});
function dmLine(b,p,w){const A=document.getElementById('dlnA'),B=document.getElementById('dlnB'),s=(e,x,y,q,h)=>{e.style.cssText=q>0&&h>0?`display:block;left:${x}px;top:${y}px;width:${q}px;height:${h}px`:'';};if(!b){s(A);s(B);return;}
  const cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2,tx=p.sd==='tl'?p.x+1:p.x+w-4;
  if(p.d==='u')s(A,tx,p.y+p.h-2,3,b.top-p.y-p.h+2),s(B);else if(p.d==='d')s(A,tx,b.bottom,3,p.y+24-b.bottom),s(B);
  else{const e=clamp(cy,p.y+22,p.y+p.h-22);if(p.d==='l')s(A,tx,cy-1.5,b.left-tx,3);else s(A,b.right,cy-1.5,tx+3-b.right,3);s(B,tx,Math.min(cy,e)-1.5,3,Math.abs(cy-e)>1?Math.abs(cy-e)+3:0);}}
afterLoad(()=>{let n=0;setInterval(()=>{if(!DRIVE.on||DMENU.ed||document.hidden||!dmBox('diBag'))return;if(DMENU.open){dmShow();const b=dmBox(DMENU.open),p=DMENU.pl;if(b&&(!p||p.key!==[DMENU.open,Math.round(b.left),Math.round(b.top),innerWidth,innerHeight].join()))dmFit();else if(b&&dmHits(p,document.getElementById('diTree').offsetWidth)>p.n){DMENU.pl=null;dmFit();}}
    const id=DMENU.I[n++%DMENU.I.length],w=DMENU.V[id]?!!(DMENU.V[id].warn&&DMENU.V[id].warn()):dmRows(id).some(r=>r.w);document.getElementById(id).classList.toggle('wr',w);document.getElementById(id).setAttribute('aria-label',DMENU.L[id]+(w?'（気をつける事があります）':''));},500);
  addEventListener('resize',()=>{DMENU.pl=null;setTimeout(()=>{if(DMENU.open&&DRIVE.on)dmFit();},180);});});
/* ---- 置き場所：運転中だけ動かす物は、運転の画面のときだけずらす ---- */
WINS.push(...[...DMENU.S].filter(i=>!WINS.includes(i)));
{const _p=pdApply;pdApply=function(){const k={};for(const id of DMENU.S)if(PD.off[id]){k[id]=PD.off[id];delete PD.off[id];}try{_p();}finally{Object.assign(PD.off,k);}
  let s='';for(const id in k){const f=PD.fix[id]||[0,0];s+=`\nbody.drv:not(.tst) #${id}{translate:${Math.round(k[id][0]+f[0])}px ${Math.round(k[id][1]+f[1])}px !important}`;}if(s)PD.css.textContent+=s;};pdApply();}
/* ---- 配置を変える画面 ---- */
const dmIds=()=>Object.keys(DMENU.L).filter(dmBox);
function dmHold(id){const f=PD.fix[id],q=PD.off[id]||[0,0],e=document.getElementById(id);
  // 「知らせ」は運転のカードの下に付いて動くので、初めて動かすときに、今の場所で切り離す
  if(id==='hudCards'&&!PD.off.hudCards){const a=e.getBoundingClientRect();PD.off[id]=[0,0];e.style.top='';pdApply();const b=e.getBoundingClientRect();PD.off[id]=[Math.round(a.left-b.left),Math.round(a.top-b.top)];pdApply();return PD.off[id].slice();}
  if(f)delete PD.fix[id];return PD.off[id]=[q[0]+(f?f[0]:0),q[1]+(f?f[1]:0)];}
function dmMove(ids,R,O,dx,dy,sn){const G=DMENU.g,W=innerWidth,H=innerHeight,r=R[0];
  if(sn){dx=Math.round((r.left+dx)/G)*G-r.left;dy=Math.round((r.top+dy)/G)*G-r.top;}
  let x0=-1e9,x1=1e9,y0=-1e9,y1=1e9;for(const q of R){x0=Math.max(x0,WM_-q.left);x1=Math.min(x1,W-WM_-q.right);y0=Math.max(y0,WM_-q.top);y1=Math.min(y1,H-WM_-q.bottom);}
  const cl=(d,a,b,p)=>{if(a>b)return a;if(d<a)d=sn?Math.ceil((p+a)/G)*G-p:a;if(d>b)d=sn?Math.floor((p+b)/G)*G-p:b;return clamp(d,a,b);};dx=cl(dx,x0,x1,r.left);dy=cl(dy,y0,y1,r.top);
  ids.forEach((id,i)=>{PD.off[id]=[Math.round(O[i][0]+dx),Math.round(O[i][1]+dy)];});pdApply();}
const dmGrp=id=>DMENU.set.grp&&DMENU.I.includes(id)?[id,...DMENU.I.filter(i=>i!==id&&dmBox(i))]:[id];
const dmMark=()=>{DMENU.undo.push(JSON.stringify(PD.off));if(DMENU.undo.length>30)DMENU.undo.shift();};
function dmPut(s){PD.off=JSON.parse(s);PD.fix={};pdApply();pdSave();}
function dmEdit(on){if(on===!!DMENU.ed)return;if(!on){const E=DMENU.ed;DMENU.ed=null;E.el.remove();document.body.classList.remove('dmed');if(E.ts)setTS(E.ts);DMENU.pl=null;pdSave();winFitAll();if(DMENU.open)dmShow(),dmFit();return;}
  if(!DRIVE.on||document.body.classList.contains('tst')){toast('配置は、運転を始めてから変えられます');return;}
  const el=document.createElement('div');el.id='dmEd';el.setAttribute('role','dialog');el.setAttribute('aria-label','運転画面の配置');el.innerHTML=`<div id="dmBar"><div class="gp"></div><div class="nm" aria-live="polite"></div><div class="rw"><button data-m="-1,0" aria-label="左へ">←</button><button data-m="1,0" aria-label="右へ">→</button><button data-m="0,-1" aria-label="上へ">↑</button><button data-m="0,1" aria-label="下へ">↓</button></div><div class="rw"><button data-a="snap">マス目にそろえる</button><button data-a="grp">アイコンを一緒に</button></div><div class="rw"><button data-a="undo">もどす</button><button data-a="reset">最初の配置</button></div><button data-a="ok" class="on">できた</button></div>`;
  document.body.appendChild(el);document.body.classList.add('dmed');DMENU.ed={el,ts:timeScale,H:{}};DMENU.undo=[];DMENU.sel=null;if(timeScale)setTS(0);DPAD.clear();
  const bar=el.querySelector('#dmBar'),q=s=>bar.querySelector(`[data-a="${s}"]`);
  const ui=()=>{for(const k of['snap','grp']){q(k).classList.toggle('on',!!DMENU.set[k]);q(k).setAttribute('aria-pressed',String(!!DMENU.set[k]));}el.classList.toggle('sn',!!DMENU.set.snap);q('undo').disabled=!DMENU.undo.length;bar.querySelectorAll('[data-m]').forEach(b=>b.disabled=!DMENU.sel);bar.querySelector('.nm').textContent=DMENU.sel?DMENU.L[DMENU.sel]:'動かす物を引く';};
  const nudge=(id,x,y)=>{const ids=dmGrp(id);dmMark();const O=ids.map(i=>dmHold(i).slice());pdApply();const R=ids.map(dmBox),s=DMENU.set.snap;dmMove(ids,R,O,x*(s?DMENU.g:1),y*(s?DMENU.g:1),s);pdSave();ui();};
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(b.dataset.m){const[x,y]=b.dataset.m.split(',').map(Number);if(DMENU.sel)nudge(DMENU.sel,x,y);return;}
    if(a==='ok'){dmEdit(false);return;}if(a==='undo'){const s=DMENU.undo.pop();if(s)dmPut(s);}else if(a==='reset'){dmMark();for(const id in DMENU.L){delete PD.off[id];delete PD.fix[id];}pdApply();pdSave();}else{DMENU.set[a]=DMENU.set[a]?0:1;dmSave();}ui();});
  let D=null;el.addEventListener('pointerdown',e=>{if(e.button||D)return;const h=e.target.closest('.h'),g=e.target.closest('.gp');if(!h&&!g)return;e.preventDefault();if(g){const r=bar.getBoundingClientRect();D={p:e.pointerId,bar:r,x:e.clientX,y:e.clientY};}
    else{const id=h.dataset.i;DMENU.sel=id;el.append(h);h.focus({preventScroll:true});D={p:e.pointerId,id,x:e.clientX,y:e.clientY};ui();}try{el.setPointerCapture(e.pointerId);}catch(_){}});
  el.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.p)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;if(D.bar){const r=D.bar;bar.style.transform='none';bar.style.left=clamp(r.left+dx,6,Math.max(6,innerWidth-6-r.width))+'px';bar.style.top=clamp(r.top+dy,6,Math.max(6,innerHeight-6-r.height))+'px';return;}
    if(!D.ids){if(Math.hypot(dx,dy)<4)return;dmMark();D.ids=dmGrp(D.id);D.O=D.ids.map(i=>dmHold(i).slice());pdApply();D.R=D.ids.map(dmBox);}dmMove(D.ids,D.R,D.O,dx,dy,DMENU.set.snap);});
  for(const ev of['pointerup','pointercancel'])el.addEventListener(ev,e=>{if(D&&e.pointerId===D.p){if(D.ids)pdSave();D=null;ui();}});
  el.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k&&e.target.dataset.i){DMENU.sel=e.target.dataset.i;nudge(DMENU.sel,...k);e.preventDefault();}else if(e.key==='Escape')dmEdit(false);e.stopPropagation();});
  el.addEventListener('focusin',e=>{if(e.target.dataset.i&&DMENU.sel!==e.target.dataset.i){DMENU.sel=e.target.dataset.i;ui();}});
  // 枠を、実物の場所に合わせ続ける。重なっている物は、枠が赤い点線になる
  const H=DMENU.ed.H,tick=()=>{if(!DMENU.ed||DMENU.ed.el!==el)return;if(!DRIVE.on){dmEdit(false);return;}const L=dmIds(),R=L.map(dmBox);for(const id in H)if(!L.includes(id)){H[id].remove();delete H[id];}
    L.forEach((id,i)=>{let h=H[id];const r=R[i];if(!h){h=H[id]=document.createElement('button');h.type='button';h.className='h';h.dataset.i=id;h.setAttribute('aria-label',DMENU.L[id]);el.append(h);}
      const hit=R.some((o,j)=>j!==i&&Math.min(o.right,r.right)-Math.max(o.left,r.left)>3&&Math.min(o.bottom,r.bottom)-Math.max(o.top,r.top)>3),s=`left:${r.left-3}px;top:${r.top-3}px;width:${r.width+6}px;height:${r.height+6}px`;if(h._s!==s){h._s=s;h.style.cssText=s;}{const x=id==='hudCards'&&!document.getElementById(id).firstChild?DMENU.L[id]:'';if(h.textContent!==x)h.textContent=x;}h.classList.toggle('hit',hit);h.classList.toggle('on',dmGrp(DMENU.sel).includes(id));});requestAnimationFrame(tick);};
  ui();tick();}
{const b=document.createElement('button');b.id='bDrvLay';b.textContent='▦ 運転画面の配置を変える';b.onclick=()=>dmEdit(true);const k=document.getElementById('wkBox');if(k)k.after(b);else document.getElementById('topMenu').prepend(b);}
{const _s=stopDrive;stopDrive=function(){dmEdit(false);return _s.apply(this,arguments);};}
/* 動かした先が画面の端でも、「≡」とカメラ・天気の一覧が画面の中に出るようにする */
{const c=document.getElementById('bMenu'),m=document.getElementById('topMenu');c.addEventListener('click',()=>{if(m.style.display!=='flex')return;const r=c.getBoundingClientRect();if(r.top>innerHeight/2){delete PD.fix.topMenu;pdApply();m.style.top=Math.max(8,r.top-m.offsetHeight-6)+'px';}});
  for(const[b,p]of[['bCamV','camPop'],['bSky','skyPop']]){const e=document.getElementById(p),f=()=>{e.style.translate='';if(e.hidden)return;const r=e.getBoundingClientRect(),x=r.left<8?8-r.left:r.right>innerWidth-8?innerWidth-8-r.right:0;if(x)e.style.translate=Math.round(x/winK(b==='bSky'?'hudSky':'hudCam'))+'px 0';};document.getElementById(b).addEventListener('click',f);e.addEventListener('click',()=>setTimeout(f,0));}}
