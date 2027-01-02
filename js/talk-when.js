'use strict';
/* ==== 会話が始まるとき（作者の決定 2026-12-31） ====
   ・街：「AとBで、すぐに巻き込まれたり会話だけで終わるようなシーンと、自分の選択で進める会話や展開を選ぶもので分けます。」
     TKW.auto の話は、街に入るとすぐ始まる（1回の訪問で1つ。TKW.next の話だけは、前の話に続けて始まる）。ほかの話は、街のメニューの一番上に顔の札を出し、押すと始まる
   ・荒野：「Aで。」止められる・襲われる場面（chfWild をそのまま呼ぶ）は走行中でも始まり、車両が止まる。ほかの会話は chfCalm に入れておき、車両を止めたときに始まる
   ・地図：「立ち止まって会話のきっかけになるようなものがあるときは！や？マップに出ます。」！＝話の続き、？＝寄り道や、まだ知らない話
   ・札と印は、酒場の「街の話」の欄（kzBox・chfHtml）のボタンから作る。新しい章も、欄に会話のボタンを足せば、札と印は自動で出る。会話でないボタンは TKW.not に足す */
const TKW={auto:new Set(['n1','t:find','t:meet','t:tiri2']),next:new Set(['t:meet']),not:new Set(['grd','t:stone']),side:/^(k1|y\d|a:|t:(grem|nadi|tiri|tiri2|told)$)/,vis:0,top:0,q:[],M:null,mt:0};
/* ---- 今、その街で始められる会話 ---- [{k:印, kz:クラーゾの話か, n:人の名前, im:顔, t:題, b:ボタンの文字}] */
function tkwList(c){if(BUILDMODE||!c)return[];const h=kzBox(c)+chfHtml(c);if(!/data-(ck|kz)=/.test(h))return[];const e=document.createElement('template');e.innerHTML=h;const K=kzS(),L=[];
 for(const b of e.content.querySelectorAll('[data-ck],[data-kz]')){const kz=b.dataset.kz!=null,k=kz?b.dataset.kz:b.dataset.ck;if(b.disabled||TKW.not.has(k)||kz&&(!/^[tab]:/.test(k)||/^t:/.test(k)&&K.t[k.slice(2)]))continue;
  const r=b.parentElement,im=[...r.children].find(x=>x.tagName==='IMG'),n=(im||r.querySelector(':scope>div>b'))?r.querySelector('b').textContent:'',f=b.closest('div[style*="border:1px solid"]');
  L.push({k,kz,n,im:im?im.getAttribute('src'):'',t:f?f.firstElementChild.textContent.replace(/^📖 街の話：/,''):'',b:b.textContent.trim()});}
 return L;}
const tkwGo=q=>{if(q.kz)kzAct(q.k);else if(CHFA[q.k])CHFA[q.k]();};
/* ---- 街 ---- */
{const s=document.createElement('style');s.textContent=`#tkw{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:8px;margin-bottom:12px}#cityui #tkw button{display:flex;gap:12px;align-items:center;min-height:72px;margin:0;padding:6px 12px 6px 6px;border:2px solid #80694a;border-left:8px solid var(--ac);border-radius:0;background:#1e1a16;color:var(--tx);font-family:inherit;font-size:16px;font-weight:700;line-height:1.4;text-align:left;cursor:pointer}#cityui #tkw button:active{background:#5a3d1d}#cityui #tkw button:focus-visible{outline:3px solid #ffe08a;outline-offset:1px}#tkw img{width:60px;height:60px;flex:none;object-fit:cover;background:#4a4743}#tkw small{display:block;font-size:14px;font-weight:400;color:var(--ac)}#tkw .q{width:60px;flex:none;text-align:center;font-size:32px;color:var(--ac)}`;document.head.appendChild(s);
 const r0=renderCity;renderCity=function(){
  if(TKW.top&&CITYUI.page==='bar'){TKW.top=0;CITYUI.page='top';} // 札や自動で始まった会話のあとは、街のメニューへ戻る
  const r=r0.apply(this,arguments),pg=CITYUI.page;if(BUILDMODE||pg!=='top'&&pg!=='bar')return r;const L=tkwList(CITYUI.city);TKW.mt=0;
  const a=L.find(q=>TKW.auto.has(q.k)&&(!TKW.vis||TKW.next.has(q.k)));
  if(a)setTimeout(()=>{if(TLK.on||window.noteOn||!CITYUI.open||CITYUI.page!=='top'&&CITYUI.page!=='bar'||!tkwList(CITYUI.city).some(q=>q.k===a.k))return;TKW.vis=1;TKW.top=CITYUI.page==='top'?1:0;tkwGo(a);},350);
  if(pg==='top'){const seen=new Set(),C=L.filter(q=>q!==a&&!(q.n&&seen.has(q.n))&&(seen.add(q.n),true)),m=document.querySelector('#cyBody .cmenu');/* 同じ人の札は1枚。聞き終えると次の札が出る */
   if(C.length&&m){const d=document.createElement('div');d.id='tkw';d.innerHTML=C.map((q,i)=>`<button type="button" data-tkw="${i}">${q.im?`<img src="${q.im}" alt="">`:'<span class="q" aria-hidden="true">…</span>'}<span>${q.n?q.n+'が待っています':q.t}<small>${q.b}</small></span></button>`).join('');m.before(d);d.querySelectorAll('[data-tkw]').forEach(b=>b.onclick=()=>{TKW.top=1;tkwGo(C[+b.dataset.tkw]);});}}
  return r;};
 const o0=openCity;openCity=function(){TKW.vis=TKW.top=0;return o0.apply(this,arguments);};}
/* ---- 荒野 ---- o＝{k:話, who:話す人, ok:まだ出してよいか, end:終わりの処理, no:出さずに終えたときの処理} */
function chfCalm(o){if(TKW.q.some(q=>q.k===o.k))return;TKW.q.push(o);if(Math.abs(VEH.v||0)>.5)toast(`車両を止めると、${o.who}が話します`);}
const tkwCalm=()=>DRIVE.on&&!CHFW.on&&!TLK.on&&!CITYUI.open&&!SF.on&&!CB.on&&!SUJ&&!FA.on&&!TSV.over;
{const u0=driveUpdate;driveUpdate=function(){const r=u0.apply(this,arguments),o=TKW.q[0];if(!o||BUILDMODE)return r;
  if(!o.ok()){TKW.q.shift();if(o.no)o.no();}else if(tkwCalm()&&Math.abs(VEH.v||0)<.5){TKW.q.shift();chfWild(o.k,o.end);}return r;};
 const h0=siteHud;siteHud=function(){const h=h0.apply(this,arguments),o=TKW.q[0];return o&&o.ok()?h+(h?'<br>':'')+`車両を止めると、${o.who}が話します`:h;};}
/* ---- 地図の印 ---- */
function tkwMarks(){if(BUILDMODE)return[];const T=performance.now();if(TKW.M&&T-TKW.mt<2000)return TKW.M;const M=[],put=(p,m,s)=>{if(!p)return;const o=M.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<60);if(o){if(m==='!'&&o.m!=='!'){o.m=m;o.s=s;}}else M.push({x:p.x,z:p.z,m,s});};
 for(const c of TOWNS()){const L=tkwList(c),q=L.find(q=>!TKW.side.test(q.k))||L[0];if(q)put(c,TKW.side.test(q.k)?'?':'!',q.n?q.n+'が待っています':q.t);}
 {const j=JOBST.active.find(j=>j.tut),F=JOBST.fst||{};if(JOBST.tut===2||j&&j.tut===2)put(MAP.cities[0],'!','リタが待っています');else if(JOBST.tut===1&&(j||F.s===1))put(cityByName(TUTTO),'!','郵便を待つ人がいます');if(FSR.U&&!F.r)put(FSR.U,'?','車両が止まっています');}
 if(chfDone()){const b=JOBST.chk.k2,S=JOBST.sen;if(b&&b.s>=1&&b.s<=3&&TRS.s){const p=trsW(0,0,0);put({x:p[0],z:p[2]},'?','巨大輸送船の残骸');}
  if(snOn()&&(S.ser||0)<2)put(snC(),'!','セレスの記録');if(S&&S.s===2&&!S.ore)put(cityByName(KZH),'!','大空洞の鉱脈');}
 TKW.M=M;TKW.mt=T;return M;}
// 印を1つ描く。x・y は印のまん中、r は半径
function tkwPin(g,x,y,r,m){g.save();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=m==='!'?'#ffd24a':'#a6e0f5';g.strokeStyle='#1c130d';g.lineWidth=r*.24;g.fill();g.stroke();g.fillStyle='#1c130d';g.font=`900 ${r*1.65}px "Hiragino Sans","Noto Sans JP",sans-serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(m,x,y+r*.6);g.restore();}
{const d0=drawMinimap;drawMinimap=function(){const v=d0.apply(this,arguments),c=document.getElementById('minimap'),w=c&&c.offsetWidth;if(!w||DPZ.on)return v;const S=180,f=S/w,g=c.getContext('2d'),R=MMR[MMAP.r],r=(w<150?7:8)*f,M=tkwMarks();if(!M.length)return v;g.setTransform(c.width/S,0,0,c.width/S,0,0);
  if(!R){const k=S/MAPS;for(const p of M)tkwPin(g,clamp(p.x*k,r+1,S-r-1),clamp(p.z*k-4-r,r+1,S-r-1),r,p.m);return v;}
  const k=S/(R*2),e=r+12*f,far={};for(const p of M){const x=S/2+(p.x-VEH.x)*k,y=S/2+(p.z-VEH.z)*k;if(x>e&&x<S-e&&y>e&&y<S-e)tkwPin(g,x,y-8*f-r,r,p.m);else{const d=Math.hypot(p.x-VEH.x,p.z-VEH.z);if(!far[p.m]||d<far[p.m].d)far[p.m]={p,d};}}
  for(const m in far){/* 外にある物は、それぞれいちばん近い1つだけを、ふちの向きに出す */const p=far[m].p,a=Math.atan2(p.z-VEH.z,p.x-VEH.x),q=(S/2-e-r*.4)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));tkwPin(g,S/2+Math.cos(a)*q,S/2+Math.sin(a)*q,r,m);}return v;};
 const b0=bmDraw;bmDraw=function(){const v=b0.apply(this,arguments),c=document.getElementById('bmCanvas');if(!c||!BIGMAP.H)return v;const k=c.width/MAPS,g=c.getContext('2d'),r=11*c.width/(parseFloat(c.style.width)||c.width);for(const p of tkwMarks())tkwPin(g,clamp(p.x*k,r+2,c.width-r-2),clamp(p.z*k-r*1.5,r+2,c.width-r-2),r,p.m);return v;};
 const i0=bmInfo;bmInfo=function(x,z){const p=tkwMarks().map(p=>[Math.hypot(p.x-x,p.z-z),p]).sort((a,b)=>a[0]-b[0])[0];return i0.apply(this,arguments)+(p&&p[0]<1200?`　${p[1].m==='!'?'！':'？'} ${p[1].s}`:'');};
 const m0=bmOpen;bmOpen=function(){const v=m0.apply(this,arguments),l=document.getElementById('bmLeg');if(l&&!l.querySelector('.tk'))l.insertAdjacentHTML('beforeend',[['！','#ffd24a','話の続き'],['？','#a6e0f5','寄り道の話']].map(([m,c,t])=>`<span class="tk"><b style="display:inline-block;width:20px;height:20px;border-radius:50%;background:${c};color:#1c130d;text-align:center;line-height:20px;margin-right:5px">${m}</b>${t}</span>`).join(''));return v;};}
