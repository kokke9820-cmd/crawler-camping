'use strict';
/* ==== 街の画面の直し（作者の決定 2027-01-02「依頼を触ると、依頼書という形で詳細を表示するようにする。見た目は少し書式を整えて雰囲気を出す」ほか） ====
   1 依頼書：掲示板か受けている依頼を押すと開く。受けるのは依頼書の中だけ（一覧では、間違えて受けない）
   2 道のり：街道に沿って測る（rdKm）。走る時間と燃料は、今の車両・荷・運転の腕前で見積もる
   3 街の画面を開いている間と、街の工房で車両を直している間は、旅の時刻を進めない（townHold。中身は game.js の GAMESPEED が見る）
   4 街の画面の「戻る」は左下。Escキーでも戻る。画面ごとに、読んでいた位置を覚える
   一覧の行は game.js の renderJobs が data-jp を付けて描く */
townHold=()=>!BUILDMODE&&!TOURMODE&&(CITYUI.open||BU.on&&BU.step==='town'||makeOn()&&!!cityAt(VEH.x,VEH.z));
/* ---- 道のり ---- 街道の線をつないだ網を1度だけ作り、街から全部の街までの長さを出す */
const JPR={g:null,k:null,D:new Map(),el:null,id:'',ok:false};
function rdNet(){if(JPR.k===MAP.roads)return JPR.g;const P=[],E=[],H=new Map(),C=60,hk=(x,z)=>Math.floor(x/C)*65536+Math.floor(z/C),add=(a,b,w)=>{E[a].push(b,w);E[b].push(a,w);},put=(x,z,r)=>{P.push([x,z,r]);E.push([]);return P.length-1;};
  MAP.roads.forEach((r,ri)=>{let a=-1;for(const s of r){if(a<0||Math.hypot(P[a][0]-s[0],P[a][1]-s[1])>1)a=put(s[0],s[1],ri);const b=put(s[2],s[3],ri);add(a,b,Math.hypot(s[2]-s[0],s[3]-s[1]));a=b;}});
  P.forEach((p,i)=>{const k=hk(p[0],p[1]);if(!H.has(k))H.set(k,[]);H.get(k).push(i);});
  P.forEach((p,i)=>{const B=new Map();for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const j of H.get(hk(p[0]+a*C,p[1]+b*C))||[]){const q=P[j];if(q[2]<=p[2])continue;const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<C&&(!B.has(q[2])||B.get(q[2])[1]>d))B.set(q[2],[j,d]);}for(const[j,d]of B.values())add(i,j,d);});
  const T=new Map();for(const t of TOWNS()){let L=[],m=1e9,mi=-1;P.forEach((p,i)=>{const d=Math.hypot(p[0]-t.x,p[1]-t.z);if(d<m){m=d;mi=i;}if(d<(t.r||200)+350)L.push([i,d]);});if(!L.length&&mi>=0)L=[[mi,m]];const n=put(t.x,t.z,-1);for(const[i,d]of L)add(n,i,d);T.set(t.name,n);}
  JPR.D.clear();JPR.k=MAP.roads;return JPR.g={P,E,T};}
function rdFrom(n){const G=rdNet();if(JPR.D.has(n))return JPR.D.get(n);const s=G.T.get(n),D=new Float64Array(G.P.length).fill(1e12),Q=[];if(s==null)return D;
  const up=(d,i)=>{let k=Q.length;Q.push([d,i]);while(k){const p=(k-1)>>1;if(Q[p][0]<=Q[k][0])break;[Q[p],Q[k]]=[Q[k],Q[p]];k=p;}},pop=()=>{const t=Q[0],e=Q.pop();if(Q.length){Q[0]=e;let k=0;for(;;){let c=k*2+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[k][0]<=Q[c][0])break;[Q[k],Q[c]]=[Q[c],Q[k]];k=c;}}return t;};
  D[s]=0;up(0,s);while(Q.length){const[d,i]=pop();if(d>D[i])continue;const e=G.E[i];for(let k=0;k<e.length;k+=2){const v=d+e[k+1];if(v<D[e[k]]){D[e[k]]=v;up(v,e[k]);}}}JPR.D.set(n,D);return D;}
// 街から街までの km。道でつながっていない街は、まっすぐの長さの1.3倍
function rdKm(a,b){const A=cityByName(a),B=cityByName(b);if(!A||!B)return 0;const d=rdFrom(a)[rdNet().T.get(b)],s=Math.hypot(A.x-B.x,A.z-B.z);return(d<1e11?Math.max(d,s):s*1.3)/1000;}
/* ---- 依頼の見積もり ---- {to 行き先, km 走る長さ, h 走る時間, L 燃料, rt 行って戻るか, st まっすぐの長さか} */
function jpSpd(){const M=mvState(),f=M.v(1);return f>0?.85*vehSpeed(M.load)*(.7+.25*Math.min(1.4,jobE('driver'))):0;}
function jpEst(j,c){const p=j.x!=null?j:j.type==='survey'?MAP.sites[j.site]:null,o={};if(p){o.st=o.rt=1;o.km=Math.hypot(p.x-c.x,p.z-c.z)/1000;const a=(Math.atan2(p.x-c.x,-(p.z-c.z))*180/Math.PI+360)%360;o.to=`${c.name}から${['北','北東','東','南東','南','南西','西','北西'][Math.round(a/45)%8]}`;if(j.type==='fix')o.rt=0;}
  else if(j.to){o.to=j.to;o.km=j.to===c.name?0:rdKm(c.name,j.to);}else return o;
  const v=jpSpd(),k=o.km*(o.rt?2:1);o.h=v>0?k*1000/(v*MVW)*6/60:0;const M=mvState();o.L=M.crawl||!(v>0)?0:M.perKm(0,v)*k;return o;}
const jpH=h=>h<1?'1時間より短い':h<36?'約'+Math.round(h)+'時間':`約${Math.round(h/24*10)/10}日`,jpK=v=>v<10?v.toFixed(1):String(Math.round(v));
// 一覧の2行目に出す短い文
jpNote=(j,c)=>{const e=jpEst(j,c);return e.km>.05?`${e.st?'まっすぐ':'道のり'} ${jpK(e.km)}km・${e.rt?'往復':''}${jpH(e.h)}`:'';};
/* ---- 依頼書 ---- */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#jobP{position:fixed;inset:0;z-index:47;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;padding:max(14px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(12,9,7,.78)}
#jobP .pa{position:relative;width:min(560px,100%);box-sizing:border-box;min-height:0;overflow:hidden auto;overscroll-behavior:contain;padding:24px 28px 26px;background:#d9caa6 repeating-linear-gradient(0deg,#0000 0 6px,#8a6c3c0f 6px 7px);color:#2a1c10;font:16px/1.65 "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif;font-weight:600;box-shadow:inset 0 0 0 5px #d9caa6,inset 0 0 0 6px #6b5232,inset 0 0 0 9px #d9caa6,inset 0 0 0 10px #6b523288,0 10px 34px #000}
#jobP h2{margin:0;text-align:center;font-size:27px;letter-spacing:.5em;text-indent:.5em;line-height:1.4}#jobP .da{display:flex;justify-content:space-between;gap:12px;font-size:14px;border-bottom:2px solid #6b5232;padding-bottom:6px;margin-bottom:12px}
#jobP .ti{font-size:20px;font-weight:700;line-height:1.5;margin:0 0 4px;text-wrap:balance}#jobP .ti span{display:inline-block;border:2px solid #2a1c10;padding:0 8px;margin-right:8px;font-size:14px;line-height:1.6;vertical-align:3px}#jobP .ti .ur{border-color:#9c2318;color:#9c2318}#jobP p{margin:0 0 12px}#jobP .sy{margin:8px 0 2px;font-size:17px;line-height:1.75}#jobP .by{text-align:right;font-size:14px;font-weight:400}
#jobP dl{display:grid;grid-template-columns:7.2em minmax(0,1fr);margin:0;border-top:1px solid #8a6f48}#jobP dt,#jobP dd{margin:0;padding:6px 4px;border-bottom:1px solid #8a6f48}#jobP dt{font-weight:400}#jobP dd small{display:block;font-size:14px;font-weight:400;line-height:1.5}#jobP .ng{color:#9c2318}
#jobP .pr{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:92px;margin-top:12px}#jobP .pr b{font-size:32px;line-height:1.2;font-variant-numeric:tabular-nums}#jobP .pr small{font-size:16px;font-weight:400}
#jobP .se{flex:none;display:grid;place-items:center;width:84px;height:84px;box-sizing:border-box;border:3px solid #9c2318;border-radius:50%;box-shadow:inset 0 0 0 3px #d9caa6,inset 0 0 0 4px #9c2318;color:#9c2318;font-size:16px;font-weight:700;line-height:1.3;text-align:center;transform:rotate(-9deg);opacity:.86}#jobP .se.ok{border-radius:0;width:96px;height:58px;font-size:25px;letter-spacing:.1em;transform:rotate(-7deg)}
#jobP .bt{flex:none;width:min(560px,100%);display:flex;gap:10px}#jobP .bt button{min-height:50px;margin:0;padding:6px 18px;border:2px solid #80694a;border-radius:4px;background:#241d17;color:#f4ead6;font:inherit;font-size:16px;font-weight:700;cursor:pointer;touch-action:manipulation}#jobP .bt .go{flex:1;background:#f0a83c;color:#1c1712;border-color:#1c1712}#jobP .bt .go:disabled{background:#4a4136;color:#d8c8ae;cursor:default}#jobP button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}
@media(max-width:460px){#jobP .pa{padding:20px 20px 22px}#jobP h2{font-size:23px}#jobP .ti{font-size:18px}#jobP dl{grid-template-columns:6em minmax(0,1fr)}#jobP .pr b{font-size:27px}}
#cityui .cbody .jt{display:block;width:100%;min-height:52px;margin:0;padding:8px 10px;border:0;border-left:4px solid #80694a;border-radius:0;background:rgba(255,220,170,.07);color:var(--tx);font-family:inherit;font-size:14px;line-height:1.5;text-align:left;cursor:pointer}#cityui .cbody .jt:active{background:rgba(255,220,170,.2)}#cityui .cbody .jt.no{border-left-color:#4a3f34;color:var(--dim)}#cityui .cbody .jt small{display:block;font-size:13px;color:var(--dim)}#cityui .cbody .jt b{color:#ffe08a}#cityui .cbody .jt.no b{color:inherit}
#cityui .jr{margin-bottom:6px}#cityui .jr>div{display:flex;flex-wrap:wrap;gap:6px;padding:4px 0 2px}#cityui .jr>div:empty{display:none}
#crewp .cpft{position:sticky;bottom:-14px;margin:10px -14px -14px;padding:8px 14px 14px;background:rgb(24,22,20);z-index:3}
@media(max-width:900px),(pointer:coarse){#cityui .cbody button,#cityui .cfoot button,#crewp .box button,#crewp .box select{min-height:40px}}`}));
const JPT={big:'コンテナを運ぶクレーン・空いたコンテナ',small:'小口の荷台',liquid:'液体タンク',cold:'冷凍庫か冷凍貯蔵室'};
function jpRows(j,c,act){const e=jpEst(j,c),R=[],nm=j.type==='survey'?jobTitle(j).replace(/^「|」を.*$/g,''):'';
  if(j.type==='deliver')R.push(['荷',`${j.what}　${j.size==='big'?'コンテナ'+j.amt+'個':j.size==='small'?j.amt+'t':j.size==='cold'?Math.round(j.amt*1000)+'kg':qtyS('water',j.amt)}`]);
  else if(j.type==='pass')R.push(['乗る人',`${j.who}　${j.amt}人`]);else if(j.type==='supply')R.push(['品物',`${RES[j.res].name}　${qtyS(j.res,j.amt)}<small>今の積荷に ${qtyS(j.res,INV[j.res]||0)}</small>`]);else if(nm)R.push(['調べる物',nm]);
  else if(j.type==='fix')R.push(['直す物',`${j.what}<small>直すのに約${jfH(j)}時間</small>`]);else if(j.type==='obs')R.push(['仕事',`${j.ob==='weather'?'空と砂嵐の観測':'無線の中継'}<small>決まった場所に${j.h}時間とどまる</small>`]);
  if(j.type==='supply')R.push(['届け先',j.from]);else if(e.to)R.push([j.type==='deliver'?'届け先':j.type==='pass'?'送り先':'場所',e.to+(e.km<.05&&j.to?'<small>この街です</small>':j.to||act?'':'<small>受けると、地図に印が付く</small>')]);
  if(e.km>.05){R.push([e.st?'まっすぐの長さ':'道のり',`約${jpK(e.km)}km${e.rt?'<small>終わったら、'+j.from+'へ戻って報告する</small>':''}`]);
    R.push([e.rt?'往復の時間':'走る時間',e.h>0?`${jpH(e.h)}<small>今の車両での目安${e.L>.5?`。燃料は約${Math.round(e.L).toLocaleString()}L`:''}</small>`:'今の車両では走れません']);}
  const d=act?j.due&&Math.max(0,j.due-dayNow()):j.urg&&j.days;if(d!=null&&d!==false&&d!==undefined&&d!==0||act&&j.due)R.push(['期限',`<span class="${e.h/24>d?'ng':''}">${act?'あと':'受けてから'}${ecDays(d)}</span>${e.h/24>d?'<small class="ng">今の車両では、間に合わない見込み</small>':'<small>過ぎると、街の信用が下がる</small>'}`]);else R.push(['期限','なし']);
  const nd=j.type==='deliver'?JPT[j.size]:j.type==='pass'?`空いた寝床 ${j.amt}つ`+(j.fk==='sick'?'・医務室':j.fk==='vip'?'・体を洗う所・冷蔵庫・ソファ':''):j.type==='fix'?'整備士の作業台か工作室':j.type==='obs'?(j.ob==='weather'?'気象観測卓':'通信室'):'';if(nd)R.push(['要る物',nd]);
  const nt=j.fk==='sick'?'医者の仕事の人が乗っていると、報酬が増える':j.fk==='vip'?'浴槽・冷蔵庫・ソファが上等なほど、報酬が増える':j.fk==='cold'?'冷凍庫が止まると荷が解け、報酬が減る':'';if(nt)R.push(['備考',nt]);return R;}
const JPS={deliver:j=>'下の荷を、届け先まで運んでほしい。',pass:j=>'下の人を、送り先まで乗せてほしい。',supply:j=>'下の品物を、この街まで届けてほしい。',survey:j=>'下の場所まで行って調べ、報告してほしい。',fix:j=>'下の物が動かず、困っている。直してほしい。',obs:j=>'下の場所にとどまって、仕事をしてほしい。',hunt:j=>'下の場所にいる危険な生物を、倒してほしい。'};
function jpFind(id,c){return id[0]==='@'?JOBST.active[+id.slice(1)]:offers(c).find(o=>o.key===id);}
function jpOpen(id){const c=CITYUI.city,j=jpFind(id,c);if(!j)return;let e=JPR.el;if(!e){e=JPR.el=document.createElement('div');e.id='jobP';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label','依頼書');document.body.appendChild(e);
    for(const v of['pointerdown','wheel','touchstart'])e.addEventListener(v,x=>x.stopPropagation(),{passive:true});
    e.addEventListener('click',x=>{const b=x.target.closest('button');if(x.target===e||b&&b.dataset.j==='x')return jpClose();if(b&&b.dataset.j==='go'&&!b.disabled){const o=jpFind(JPR.id,CITYUI.city);if(o&&!canTake(o)){takeJob(o);JPR.id='@'+(JOBST.active.length-1);renderCity();jpDraw();e.querySelector('button').focus({preventScroll:true});}}});}
  JPR.id=id;JPR.back=document.activeElement&&document.activeElement.dataset.jp;e.style.display='flex';jpDraw();e.querySelector('.pa').scrollTop=0;e.querySelector('button').focus({preventScroll:true});}
function jpDraw(){const e=JPR.el,c=CITYUI.city,j=jpFind(JPR.id,c),act=JPR.id[0]==='@';if(!j)return jpClose();const why=act?'':canTake(j),t=e.querySelector('.pa'),y=t?t.scrollTop:0;
  e.innerHTML=`<div class="pa"><div class="sh"><h2>依頼書</h2><div class="da"><span>${j.from}　${guildN(guildOf(j))}</span><span>旅の${Math.floor(dayNow())+1}日目</span></div><div class="ti"><span>${JTYPE[j.fk||j.type]||''}</span>${j.urg?'<span class="ur">急ぎ</span>':''}${jobTitle(j).replace(/（[^（）]*）$/,'')}</div>${(w=>w?`<p class="sy">${w[0]}</p><p class="by">${j.from}の${w[1]}</p>`:`<p>${(JPS[j.type]||(()=>''))(j)}</p>`)(jpWord(j))}<dl>${jpRows(j,c,act).map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>
    <div class="pr"><div><small>報酬</small><br><b>${j.reward.toLocaleString()}</b> <small>Cr</small></div><div class="se${act?' ok':''}">${act?'受注':GLD[guildOf(j)][0]+'<br>ギルド'}</div></div></div></div>
    <div class="bt"><button data-j="x">◀ 戻る</button>${act?'':`<button class="go" data-j="go" ${why?'disabled':''}>${why||'この依頼を受ける'}</button>`}</div>`;e.querySelector('.pa').scrollTop=y;jsPaper(e.querySelector('.sh'),j.key);}
function jpClose(){if(!JPR.el||JPR.el.style.display==='none')return;JPR.el.style.display='none';const b=[...document.querySelectorAll('#cyBody [data-jp]')].find(b=>b.dataset.jp===JPR.id||b.dataset.jp===JPR.back);if(b)b.focus({preventScroll:true});}
{const r0=renderJobs;renderJobs=function(body){const r=r0.apply(this,arguments);body.querySelectorAll('[data-jp]').forEach(b=>b.onclick=()=>jpOpen(b.dataset.jp));return r;};}
/* ---- 読んでいた位置 ---- 街にいる間、画面ごとに覚える */
{const S={};let at='';const r0=renderCity;renderCity=function(){const b=document.getElementById('cyBody');if(at&&CITYUI.open)S[at]=b.scrollTop;const r=r0.apply(this,arguments),p=CITYUI.page;if(p!==at){at=p;b.scrollTop=S[p]||0;}return r;};
 const o0=openCity;openCity=function(){at='';for(const k in S)delete S[k];document.getElementById('cyBody').scrollTop=0;return o0.apply(this,arguments);};
 const c0=closeCity;closeCity=function(){if(JPR.el)JPR.el.style.display='none';at='';return c0.apply(this,arguments);};}
/* ---- Escキー ---- ほかの画面（炉・スーツ・ノート・隊など）は、それぞれが先に受け取る */
addEventListener('keydown',e=>{if(e.key!=='Escape'||!CITYUI.open||BUILDMODE||TLK.on||window.noteOn||window.__ngLock)return;
  if(JPR.el&&JPR.el.style.display==='flex'){e.preventDefault();return jpClose();}
  if(RCB.el&&RCB.el.style.display==='block')return rcbClose();
  const shown=b=>b&&b.getBoundingClientRect().width>0,q=document.getElementById('crewp').style.display==='flex'?[...document.querySelectorAll('#crewBox button')].reverse().find(b=>shown(b)&&/戻る|閉じる/.test(b.textContent)):[...document.querySelectorAll('#cyFoot [data-p="top"],#cyFoot [data-tx="back"]')].find(shown);
  if(q){e.preventDefault();q.click();}});
