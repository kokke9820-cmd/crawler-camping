'use strict';
/* マップ観光モード（作者の指示 2026-12-23「マップ観光モードを作る。最初のメニューから始める。好きに視点を移動する。カメラは自由角度。空を自由に移動しながらマップをどの位置と角度からも確認できるモード」）
   ・タイトルの「マップ観光」で始まる。車両は出さない。旅のセーブには何も書かない（core.js の TOURMODE）
   ・風景は「車両のまわり」を描く仕組みなので、見えない車両（VEH）をいつもカメラの真下の地面に置き、カメラをその真上に置く。地面・街・影・空は、運転中と同じ物をそのまま使う
   ・このファイルの中身は TOURMODE のときだけ動く。ほかの画面には何もしない。いちばん最後（debug.js の前）に読む */
if(TOURMODE){(()=>{
 const T=window.TOUR={x:0,y:0,z:0,yaw:0,pitch:.3,v:[0,0,0],mv:{x:0,y:0,u:0},K:new Set(),spd:1,run:false,sky:1,g:0,hag:0,ui:true};
 const $=id=>document.getElementById(id),SPD=[['ゆっくり',.35],['ふつう',1],['はやい',3]],LIM=27500,TOP=15000;
 const PL=()=>MAP.draws||MAP.cities,r2=v=>Math.round(v*100)/100;
 /* ---- 車両と旅の仕組みを止める ---- */
 drawVehBody=()=>{};drawOverlay=()=>{};funcRender=()=>{};hshOut=()=>false;asKeep=async()=>{};toastTop=()=>{};
 if(typeof sndState==='function'){const _s=sndState;sndState=function(){return Object.assign(_s.apply(this,arguments),{run:false,sp:0,ld:0});};}// 風や街の音だけ。エンジンと履帯は鳴らさない
 {const _u=ldUni;ldUni=function(P,l){_u(P,l);if(P.u.uVB)gl.uniform2f(P.u.uVB,-60,-60);};}// 車両の下の暗がりを出さない
 /* ---- カメラ ---- */
 const dir=()=>{const c=Math.cos(T.pitch);return[-Math.sin(T.yaw)*c,-Math.sin(T.pitch),-Math.cos(T.yaw)*c];};
 const floor=(x,z)=>terTop(x,z)+2;
 function put(){VEH.x=T.x;VEH.z=T.z;VEH.h=0;VEH.v=VEH.pitch=VEH.roll=0;VEH.y=T.g=groundH(T.x,T.z);T.y=clamp(T.y,floor(T.x,T.z),TOP);T.hag=T.y-T.g;
   if(TER.cx==null||Math.hypot(T.x-TER.cx,T.z-TER.cz)>100)recenterTerrain();}
 setupCam=function(){cam.yaw=T.yaw;cam.pitch=T.pitch;cam.tx=cam.tz=0;cam.dist=1;eye=[0,T.y-VEH.y,0];cam.ty=eye[1];FW=dir();RT=[Math.cos(T.yaw),0,-Math.sin(T.yaw)];
   UP=[RT[1]*FW[2]-RT[2]*FW[1],RT[2]*FW[0]-RT[0]*FW[2],RT[0]*FW[1]-RT[1]*FW[0]];focal=Math.max(CH,CW*.62)*TN.camZ;SCX=0;};
 const look=(dx,dy)=>{T.yaw+=dx;T.pitch=clamp(T.pitch+dy,-1.5,1.5);};
 const base=()=>clamp(T.hag*.8+30,30,3200)*T.spd;// 地面に近いほどゆっくり、高いほど速く
 // 前後・左右・上下（カメラの向きに沿って動く。上下だけは、いつも真上・真下）
 function shift(f,s,u){const d=dir();T.x+=d[0]*f+Math.cos(T.yaw)*s;T.y+=d[1]*f+u;T.z+=d[2]*f-Math.sin(T.yaw)*s;
   const ex=T.x-CRT.cx,ez=T.z-CRT.cz,r=Math.hypot(ex,ez);if(r>LIM){T.x=CRT.cx+ex/r*LIM;T.z=CRT.cz+ez/r*LIM;}}
 function step(dt){const k=n=>T.K.has(n)?1:0,b=base()*(k('fast')?3:1)*(k('slow')?.3:1);
   look((k('tl')-k('tr'))*dt*1.3,(k('td')-k('tu'))*dt*.9);
   const w=[clamp(k('f')-k('b')+T.mv.y,-1,1)*b,clamp(k('r')-k('l')+T.mv.x,-1,1)*b,clamp(k('u')-k('d')+T.mv.u,-1,1)*b*.7],e=1-Math.exp(-dt*6);
   for(let i=0;i<3;i++){T.v[i]+=(w[i]-T.v[i])*e;if(!w[i]&&Math.abs(T.v[i])<.05)T.v[i]=0;}
   if(T.v[0]||T.v[1]||T.v[2])shift(T.v[0]*dt,T.v[1]*dt,T.v[2]*dt);put();}
 /* ---- 空と霞 ---- */
 // 場所ごとの空の濃さ：地面の近くでは運転中と同じ。約800mから上がるほど薄れ、約3000mより上では晴れた空（高い所から地図全体を見わたせるように）
 const low=()=>T.sky===0?0:1-smooth01((T.hag-800)/2200);
 {const _z=wxZone;wxZone=function(x,z){const q=_z(x,z),k=low();return{wm:q.wm*k,wd:q.wd*k,ash:q.ash*k};};}
 {const _a=arcNear;arcNear=function(){return _a.apply(this,arguments)*low();};}
 // 黒い嵐の雲は空に描くだけにし、嵐の向こうの地面は隠さない（上から見ると、地面に四角い穴が開いて見えるため）。「見やすい空」と高い空では、嵐も出さない
 {const _w=wxStorm;wxStorm=function(c){if(low()<=.25)return;const r=_w.apply(this,arguments),hy=CH/2-focal*Math.tan(T.pitch),q=HAZE.map(Math.round).join(),g=c.createLinearGradient(0,hy-16,0,hy-3);g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(1,`rgb(${q})`);c.fillStyle=g;c.fillRect(0,hy-16,CW,60);return r;};}// 雲の下の端が、高い所から地平線の上の黒い線に見えるので、霞でなじませる
 {const _t=landTerrain;landTerrain=function(){const c=STG.cur;STG.cur=-1;try{return _t.apply(this,arguments);}finally{STG.cur=c;}};}
 {const _l=ldLight;ldLight=function(){_l();LAND.air[0]*=1+clamp((T.hag-150)/1100,0,12)*(1-(WX.fk||0));};}// 高い所からは、空気が薄い分だけ遠くまで見せる
 {const D=TN.cnDust,_c=cineEnd;cineEnd=function(){let k=1;for(const c of PL())k=Math.min(k,.2+.8*smooth01((Math.hypot(T.x-c.x,T.z-c.z)/(c.r||300)-.9)/.5));TN.cnDust=D*(k+(1-k)*(WX.wd||0))*(1-smooth01((T.hag-500)/2500));try{return _c.apply(this,arguments);}finally{TN.cnDust=D;}};}// 空気の砂ぼこりも、上がるほど薄くする。街の中でも薄くする（穴や塔の途中を飛ぶと、水平の白い帯に見えるため）
 function skySet(k){T.sky=k;WX.mode=k===2?2:1;wxTick(30);ui();}
 function hourSet(h){gameMin=Math.floor(gameMin/1440)*1440+h*60;wxTick(30);ui();}
 /* ---- 遠くなった街の形を捨てる（飛び回ると何か所も重なって、端末の記憶がいっぱいになるため） ---- */
 function drop(){const L=[];PL().forEach((c,n)=>{if(GM.city&&GM.city[n])L.push([Math.hypot(c.x-T.x,c.z-T.z)-c.r-(c.far||1400),n]);});L.sort((a,b)=>b[0]-a[0]);
   let left=L.length;for(const[d,n]of L)if(d>6000||d>600&&left>2){freeMesh(GM.city[n]);GM.city[n]=null;PL()[n].HI=null;left--;LAND.dirty=1;}}
 /* ---- 場所へ飛ぶ ---- */
 function go(x,z,h,yaw,pitch){T.x=x;T.z=z;T.v=[0,0,0];T.yaw=yaw;T.pitch=pitch;VEH.x=x;VEH.z=z;T.y=groundH(x,z)+h;put();recenterTerrain();wxTick(30);keep();panel('');}
 // 街や遺跡を、日の当たる側から見おろす所へ。背の高い街（H＝高さ）は、てっぺんまで入るよう遠くから。手前の丘に隠れるときは、見えるまで上がる
 function goView(c,R,up){const s=ldSun(visHour()),a=Math.atan2(s[2],s[0])+.6,H=(bilList().find(b=>b.k===c.name)||{H1:0}).H1,d=R*1.7+160+Math.max(0,H-R*.5)*1.2,x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d,cy=groundH(c.x,c.z)+Math.max(R*.12,H*.3);let y=Math.max(groundH(x,z)+40,cy+R*(up||.75));
   for(let i=1;i<20;i++){const t=i/20;if(t*d<R*.9)continue;const g=groundH(c.x+(x-c.x)*t,c.z+(z-c.z)*t)+20;y=Math.max(y,cy+(g-cy)/t);}
   go(x,z,y-groundH(x,z),Math.atan2(x-c.x,z-c.z),Math.atan2(y-cy,d));}
 const SPOT=[['クレーター全体',()=>{const a=2.2,d=21000;go(CRT.cx+Math.cos(a)*d,CRT.cz+Math.sin(a)*d,9500,Math.atan2(Math.cos(a),Math.sin(a)),.5);}],
   ['中心の上空',()=>{const a=1.2;go(CRT.cx+Math.cos(a)*5200,CRT.cz+Math.sin(a)*5200,1800,Math.atan2(Math.cos(a),Math.sin(a)),.36);}],
   ['周辺の山脈の尾根',()=>{const a=5.2,d=22300;go(CRT.cx+Math.cos(a)*d,CRT.cz+Math.sin(a)*d,700,Math.atan2(Math.cos(a+.9),Math.sin(a+.9))+Math.PI,.22);}],
   ['真下を見おろす（今の場所）',()=>{T.pitch=1.5;T.y=Math.max(T.y,T.g+1200);panel('');}]];
 /* ---- 画面 ---- */
 const st=document.createElement('style');st.textContent=`
 body.touring>*:not(#tour):not(#title):not(#drvWait):not(canvas){display:none!important}body.touring #drvWait{z-index:81!important}
 #tour{position:fixed;inset:0;z-index:80;touch-action:none;outline:none;cursor:grab;font-size:14px;color:var(--tx)}#tour.drag{cursor:grabbing}
 #tour .p{position:absolute;background:var(--bg);border:1px solid var(--bd);border-radius:12px}
 #tour button{min-height:40px;touch-action:manipulation}
 #tInfo{left:max(8px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));padding:8px 12px;pointer-events:none;line-height:1.4;max-width:calc(100% - 16px)}#tInfo b{display:block;font-size:16px;color:var(--ac)}#tInfo span{font-variant-numeric:tabular-nums}
 #tTop{right:max(8px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));padding:6px;display:flex;gap:6px}
 #tStick{left:max(22px,env(safe-area-inset-left));bottom:max(22px,env(safe-area-inset-bottom));width:132px;height:132px;border-radius:50%!important;touch-action:none;cursor:pointer}
 #tStick i{position:absolute;left:39px;top:39px;width:52px;height:52px;border-radius:50%;background:var(--ac);pointer-events:none}
 #tStick u{position:absolute;color:var(--dim);font-size:13px;line-height:14px;text-decoration:none;pointer-events:none}
 #tUd{right:max(22px,env(safe-area-inset-right));bottom:max(22px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;background:none!important;border:0!important}
 #tUd button{width:76px;height:60px;font-size:16px;background:var(--bg);touch-action:none}#tUd button.on{background:var(--ac)}
 #tSp{left:50%;transform:translateX(-50%);bottom:max(22px,env(safe-area-inset-bottom));padding:5px;display:flex;gap:5px}
 #tPan{right:max(8px,env(safe-area-inset-right));top:calc(max(8px,env(safe-area-inset-top)) + 62px);width:min(330px,calc(100% - 16px));max-height:calc(100% - 78px);overflow:auto;touch-action:pan-y;padding:10px 12px;cursor:default;z-index:2;background:rgba(24,22,20,.97)!important}
 #tPan h3{margin:8px 0 6px;font-size:14px;color:var(--ac)}#tPan h3:first-child{margin-top:0}
 #tPan .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}#tPan .g button{white-space:normal;line-height:1.25;padding:7px 8px}#tPan .w{grid-column:1/3}
 #tPan input{width:100%;height:36px;accent-color:#e8a040;touch-action:none}#tPan p{margin:4px 0 8px;line-height:1.6}
 #tPan.map{width:min(640px,calc(100% - 16px),calc(100vh - 170px));min-width:260px}#tPan.map canvas{display:block;width:100%;aspect-ratio:1;border-radius:8px;cursor:crosshair;touch-action:none}
 #tWork{left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 72px);transform:translateX(-50%);padding:6px 14px;pointer-events:none;white-space:nowrap}
 #tour.bare>.p{display:none!important}#tour [hidden]{display:none!important}
 @media (max-width:760px){#tInfo{top:calc(max(8px,env(safe-area-inset-top)) + 62px)}#tTop{left:max(8px,env(safe-area-inset-left))}#tTop button{flex:1;padding:6px 4px}#tWork{top:auto;bottom:190px}#tSp{bottom:auto;left:max(8px,env(safe-area-inset-left));top:calc(max(8px,env(safe-area-inset-top)) + 128px);transform:none}}
 @media (max-height:480px){#tStick{transform:scale(.86);transform-origin:0 100%}#tUd{flex-direction:row}}`;
 document.head.appendChild(st);
 const el=document.createElement('div');el.id='tour';el.tabIndex=-1;el.innerHTML=`<div class="p" id="tInfo"><b></b><span></span></div>
 <div class="p" id="tTop"><button data-p="go">場所へ</button><button data-p="map">地図</button><button data-p="sky">空と時刻</button><button data-p="help">操作</button><button id="tBare">画面だけ</button></div>
 <div class="p" id="tPan" hidden></div><div class="p" id="tWork" role="status" hidden></div>
 <div class="p" id="tStick" aria-label="前後と左右へ動く"><u style="left:59px;top:8px">前</u><u style="left:52px;bottom:8px">後ろ</u><u style="left:10px;top:58px">左</u><u style="right:10px;top:58px">右</u><i></i></div>
 <div class="p" id="tSp"></div><div class="p" id="tUd"><button data-u="1">上へ</button><button data-u="-1">下へ</button></div>`;
 document.body.appendChild(el);document.body.classList.add('touring');
 let open='';const pan=$('tPan'),hhmm=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0'),hour=()=>gameMin/60%24;
 const bt=(a,n,on,c)=>`<button data-${a} class="${on?'on ':''}${c||''}">${n}</button>`;
 function panel(k){open=k===open?'':k;BIGMAP.pick=null;pan.hidden=!open;pan.className='p'+(open==='map'?' map':'');el.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===open));draw();}
 function draw(){if(!open)return;const C=PL().map((c,i)=>[c,i]),city=C.filter(q=>MAP.cities.includes(q[0])),ru=C.filter(q=>!MAP.cities.includes(q[0])&&!q[0].ham);
   if(open==='go')pan.innerHTML=`<h3>大きな眺め</h3><div class="g">${SPOT.map((s,i)=>bt(`s="${i}"`,s[0])).join('')}</div><h3>街</h3><div class="g">${city.map(q=>bt(`c="${q[1]}"`,q[0].name)).join('')}</div>${ru.length?`<h3>遺跡など</h3><div class="g">${ru.map(q=>bt(`c="${q[1]}"`,q[0].name)).join('')}</div>`:''}<h3>集落</h3><div class="g">${C.filter(q=>q[0].ham).map(q=>bt(`c="${q[1]}"`,q[0].name)).join('')}</div>`;
   else if(open==='sky')pan.innerHTML=`<h3>時刻 <span id="tHv">${hhmm(hour())}</span></h3><input type="range" id="tH" min="0" max="23.9" step=".1" value="${hour()}" aria-label="時刻"><div class="g">${[['朝',7],['昼',12],['夕方',17.6],['夜',23]].map(q=>bt(`t="${q[1]}"`,q[0])).join('')}${bt('run="1"',T.run?'時間を止める':'時間を進める',T.run,'w')}</div>
     <h3>空</h3><div class="g">${bt('k="1"','その場所の空',T.sky===1)}${bt('k="0"','見やすい空',T.sky===0)}${bt('k="2"','砂嵐',T.sky===2,'w')}</div><p>「見やすい空」は、中心の黒い嵐や山側の赤い空をなくし、どこでも晴れた空にします。「その場所の空」でも、高く上がると晴れます。</p>`;
   else if(open==='help')pan.innerHTML=`<h3>指で</h3><p>画面をなぞる：向きを変える<br>左下の丸：前後・左右へ動く（見ている向きへ進む）<br>上へ・下へ：まっすぐ上下<br>2本指で広げる・すぼめる：進む・下がる<br>2本指でずらす：横と上下へずれる</p><h3>マウスとキーボードで</h3><p>なぞる：向きを変える　右ボタンでなぞる：ずれる<br>ホイール：進む・下がる<br>W A S D：前後・左右　E・スペース：上へ　Q：下へ<br>矢印キー：向きを変える　Shift：速く</p><p>高い所ほど速く、地面の近くではゆっくり動きます。旅のセーブは変わりません。</p><div class="g">${bt('home="1"','タイトル画面へ戻る',0,'w')}</div>`;
   else if(open==='map'){pan.innerHTML='<canvas id="bmCanvas"></canvas><p id="bmMsg"></p>';const cv=$('bmCanvas'),w=cv.clientWidth,q=Math.min(2,devicePixelRatio||1);cv.width=cv.height=Math.round(w*q);const m=$('bmMsg');
     bmBuild(()=>{if(open!=='map')return;const m=$('bmMsg');if(m)m.textContent='押した所の上空へ飛びます。緑の印が今の場所です。';mapDraw();});if(BIGMAP.busy)m.textContent='地図を作っています…';}}
 function mapDraw(){if(open!=='map'||!BIGMAP.H)return;const h=VEH.h;VEH.h=Math.atan2(-Math.cos(T.yaw)*FRONT,-Math.sin(T.yaw)*FRONT);const o=BIGMAP.o;BIGMAP.o={col:1,cont:0,block:0,road:1,site:0};try{bmDraw();}finally{VEH.h=h;BIGMAP.o=o;}}
 pan.addEventListener('click',e=>{if(e.target.id==='bmCanvas'){if(!BIGMAP.H)return;const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*MAPS,z=(e.clientY-r.top)/r.height*MAPS,q=Math.hypot(x-CRT.cx,z-CRT.cz)>LIM;if(q)return;go(x,z,Math.max(260,Math.min(T.hag,2500)),T.yaw,clamp(T.pitch,.15,1.5));return;}
   const b=e.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.s)SPOT[d.s][1]();else if(d.c){const c=PL()[d.c];goView(c,Math.max(130,c.r));}
   else if(d.t)hourSet(+d.t);else if(d.run){T.run=!T.run;draw();}else if(d.k)skySet(+d.k);else if(d.home)home();});
 pan.addEventListener('input',e=>{if(e.target.id==='tH'){gameMin=Math.floor(gameMin/1440)*1440+e.target.value*60;wxTick(30);$('tHv').textContent=hhmm(hour());}});
 function home(){try{for(const k of['crawlerMode','crawlerNoTitle','crawlerTour'])sessionStorage.removeItem(k);}catch(e){}location.reload();}
 function ui(){$('tSp').innerHTML=SPD.map(s=>bt(`v="${s[1]}"`,s[0],T.spd===s[1])).join('');if(open==='sky')draw();}
 $('tSp').onclick=e=>{const b=e.target.closest('button');if(b){T.spd=+b.dataset.v;ui();}};
 $('tTop').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)panel(b.dataset.p);else{panel('');T.ui=false;el.classList.add('bare');}};
 const far=d=>d>=1000?(d/1000).toFixed(1)+'km':Math.round(d)+'m';
 function info(){let n='',bd=1e9;for(const c of PL()){const d=Math.hypot(c.x-T.x,c.z-T.z)-c.r;if(d<bd){bd=d;n=c.name;}}
   const r=crtR(T.x,T.z),zone=r<CRT.zone?'中心の不可侵地域':r<11000?'中心に近い荒野':r<16800?'中原の荒野':r<21500?'外側の荒野':'周辺の山脈';
   $('tInfo').firstChild.textContent=bd<150?n:zone;$('tInfo').lastChild.textContent=`地面から ${far(T.hag)}　標高 ${Math.round(T.y)}m`+(bd<150?'':`　${n}まで ${far(bd)}`);
   const w=PL().find((c,i)=>cityShown(c)&&!(GM.city&&GM.city[i]));$('tWork').hidden=!w||!!$('drvWait');if(w)$('tWork').textContent=w.name+'の形を組み立てています…';}
 const keep=()=>{try{sessionStorage.setItem('crawlerTour',JSON.stringify([r2(T.x),r2(T.y),r2(T.z),r2(T.yaw),r2(T.pitch),r2(hour()),T.sky,T.spd]));}catch(e){}};
 /* ---- 指とマウス ---- */
 const P=new Map();let tap=null;const mid=()=>{const[a,b]=[...P.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))};};
 const slide=(dx,dy)=>{const k=clamp(T.hag,20,4000)/focal*1.4;shift(0,-dx*k,dy*k);};
 el.addEventListener('pointerdown',e=>{if(e.target!==el)return;e.preventDefault();el.focus({preventScroll:true});try{el.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});tap=P.size===1?[e.clientX,e.clientY]:null;el.classList.add('drag');});
 el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>8)tap=null;
   if(P.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(p.b===2)slide(dx,dy);else look(dx/focal*1.25,-dy/focal*1.25);}
   else if(P.size===2){const a=mid();p.x=e.clientX;p.y=e.clientY;const b=mid();shift(Math.log(b.d/a.d)*clamp(T.hag*1.6,60,9000),0,0);slide(b.x-a.x,b.y-a.y);}else{p.x=e.clientX;p.y=e.clientY;}});
 const up=e=>{if(!P.delete(e.pointerId))return;if(!P.size)el.classList.remove('drag');if(tap&&e.type==='pointerup'){if(!T.ui){T.ui=true;el.classList.remove('bare');}else if(open)panel('');}tap=null;};
 for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,up);
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('wheel',e=>{if(pan.contains(e.target))return;e.preventDefault();const d=clamp(e.deltaY*(e.deltaMode?30:1),-240,240);shift(-d/100*clamp(T.hag*.16,6,500)*Math.sqrt(T.spd),0,0);},{passive:false});
 {const s=$('tStick'),k=s.querySelector('i');let id=null;const mv=e=>{const r=s.getBoundingClientRect(),R=r.width/2,x=(e.clientX-r.left-R)/(R*.72),y=(e.clientY-r.top-R)/(R*.72),l=Math.max(1,Math.hypot(x,y)),X=x/l,Y=y/l,q=Math.hypot(X,Y);k.style.transform=`translate(${X*38}px,${Y*38}px)`;const g=q<.12?0:q;T.mv.x=X*g;T.mv.y=-Y*g;};
   const end=e=>{if(e.pointerId!==id)return;id=null;T.mv.x=T.mv.y=0;k.style.transform='';};
   s.addEventListener('pointerdown',e=>{if(id!=null)return;e.preventDefault();id=e.pointerId;try{s.setPointerCapture(id);}catch(x){}mv(e);});s.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e);});for(const n of['pointerup','pointercancel','lostpointercapture'])s.addEventListener(n,end);}
 el.querySelectorAll('[data-u]').forEach(b=>{const off=()=>{if(b.classList.contains('on')){b.classList.remove('on');T.mv.u=0;}};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(x){}b.classList.add('on');T.mv.u=+b.dataset.u;});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);});
 /* ---- キー：ゲームのキー操作には伝えない ---- */
 const KM={KeyW:'f',KeyS:'b',KeyA:'l',KeyD:'r',KeyE:'u',Space:'u',KeyQ:'d',ArrowLeft:'tl',ArrowRight:'tr',ArrowUp:'tu',ArrowDown:'td',ShiftLeft:'fast',ShiftRight:'fast'};
 addEventListener('keydown',e=>{e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='Escape'){if(!T.ui){T.ui=true;el.classList.remove('bare');}else panel('');return;}
   const k=KM[e.code];if(!k||e.target.tagName==='INPUT'||e.code==='Space'&&e.target.tagName==='BUTTON')return;e.preventDefault();T.K.add(k);},true);
 addEventListener('keyup',e=>{e.stopImmediatePropagation();const k=KM[e.code];if(k)T.K.delete(k);},true);
 const idle=()=>{T.K.clear();T.mv.x=T.mv.y=T.mv.u=0;};addEventListener('blur',idle);document.addEventListener('visibilitychange',()=>{idle();keep();});
 /* ---- 毎コマ：旅の時間（食料・燃料・乗組員）は進めない ---- */
 let last=0,t1=0;
 loop=function(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;ANIMT+=dt;if(T.run)gameMin+=dt*6;
   step(dt);wxTick(dt);LITEH.skip(now);frame(dt);landAuto(dt);
   if((t1+=dt)>.25){t1=0;info();drop();if(open==='map')mapDraw();if(open==='sky'&&T.run){$('tH').value=hour();$('tHv').textContent=hhmm(hour());}T.n=(T.n||0)+1;if(T.n%8===0)keep();}
   requestAnimationFrame(loop);};
 /* ---- 始まり ---- */
 afterLoad(()=>{DRIVE.on=true;timeScale=1;dayLock=0;mode='out';if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
   let s=null;try{s=JSON.parse(sessionStorage.getItem('crawlerTour')||'null');}catch(e){}
   gameMin=Math.floor(gameMin/1440)*1440+(s?s[5]:10)*60;T.sky=s?s[6]:1;T.spd=s&&s[7]||1;WX.mode=T.sky===2?2:1;
   if(s&&isFinite(s[0])){VEH.x=s[0];VEH.z=s[2];go(s[0],s[2],s[1]-groundH(s[0],s[2]),s[3],s[4]);}else goView(MAP.cities[0],MAP.cities[0].r);
   ui();info();el.focus({preventScroll:true});});
 T.go=go;T.goView=goView;T.skySet=skySet;T.hourSet=hourSet;T.panel=panel;T.SPOT=SPOT;
})();}
