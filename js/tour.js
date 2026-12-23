'use strict';
/* マップ観光モード（作者の指示 2026-12-23「マップ観光モードを作る。最初のメニューから始める。好きに視点を移動する。カメラは自由角度。空を自由に移動しながらマップをどの位置と角度からも確認できるモード」）
   ・タイトルの「マップ観光」で始まる。車両は出さない。旅のセーブには何も書かない（core.js の TOURMODE）
   ・風景は「車両のまわり」を描く仕組みなので、見えない車両（VEH）をいつもカメラの真下の地面に置き、カメラをその真上に置く。地面・街・影・空は、運転中と同じ物をそのまま使う
   ・このファイルの中身は TOURMODE のときだけ動く。ほかの画面には何もしない。いちばん最後（debug.js の前）に読む */
if(TOURMODE){(()=>{
 const T=window.TOUR={x:0,y:0,z:0,yaw:0,pitch:.3,d:300,f:[0,0,0],g:{yaw:0,pitch:.3,d:300,p:[0,0,0]},v:[0,0,0],mv:{x:0,y:0,u:0},K:new Set(),spd:1,run:false,sky:1,gy:0,hag:0,ui:true};
 const $=id=>document.getElementById(id),SPD=[['ゆっくり',.35],['ふつう',1],['はやい',3]],LIM=27500,TOP=15000,DMIN=12,DMAX=28000;
 const PL=()=>MAP.draws||MAP.cities,r2=v=>Math.round(v*100)/100;
 /* ---- 車両と旅の仕組みを止める ---- */
 drawVehBody=()=>{};drawOverlay=()=>{};funcRender=()=>{};hshOut=()=>false;asKeep=async()=>{};toastTop=()=>{};
 if(typeof sndState==='function'){const _s=sndState;sndState=function(){return Object.assign(_s.apply(this,arguments),{run:false,sp:0,ld:0});};}// 風や街の音だけ。エンジンと履帯は鳴らさない
 {const _u=ldUni;ldUni=function(P,l){_u(P,l);if(P.u.uVB)gl.uniform2f(P.u.uVB,-60,-60);};}// 車両の下の暗がりを出さない
 /* ---- カメラ ---- */
 const dir=()=>{const c=Math.cos(T.pitch);return[-Math.sin(T.yaw)*c,-Math.sin(T.pitch),-Math.cos(T.yaw)*c];};
 const floor=(x,z)=>terTop(x,z)+2;
 // 運転中のカメラと同じに、車両の代わりの「見ている点」（T.f）のまわりを回る。T.d＝点からの距離、T.g＝めざす向き・距離・ずらす残り（なめらかに寄る）
 const inR=q=>{const ex=q[0]-CRT.cx,ez=q[2]-CRT.cz,r=Math.hypot(ex,ez);if(r>LIM){q[0]=CRT.cx+ex/r*LIM;q[2]=CRT.cz+ez/r*LIM;}return q;};
 function put(){inR(T.f);T.f[1]=clamp(T.f[1],floor(T.f[0],T.f[2]),TOP);const d=dir(),q=inR(T.f.map((v,i)=>v-d[i]*T.d));T.x=q[0];T.z=q[2];T.y=clamp(q[1],floor(T.x,T.z),TOP);
   VEH.x=T.x;VEH.z=T.z;VEH.h=0;VEH.v=VEH.pitch=VEH.roll=0;VEH.y=T.gy=groundH(T.x,T.z);T.hag=T.y-T.gy;
   if(TER.cx==null||Math.hypot(T.x-TER.cx,T.z-TER.cz)>100)recenterTerrain();}
 setupCam=function(){cam.yaw=T.yaw;cam.pitch=T.pitch;cam.tx=cam.tz=0;cam.dist=1;eye=[0,T.y-VEH.y,0];cam.ty=eye[1];FW=dir();RT=[Math.cos(T.yaw),0,-Math.sin(T.yaw)];
   UP=[RT[1]*FW[2]-RT[2]*FW[1],RT[2]*FW[0]-RT[0]*FW[2],RT[0]*FW[1]-RT[1]*FW[0]];focal=Math.max(CH,CW*.62)*TN.camZ;SCX=0;};
 // 回す・傾ける（ラジアン）、寄る・離れる（倍）、ずらす（画面の点）。向きと速さは game.js の camTurn・camZoom・panBy と同じ
 const turn=(dy,dp)=>{T.g.yaw+=dy;T.g.pitch=clamp(T.g.pitch+dp,-1.5,1.5);};
 const zoom=m=>{const w=T.g.d*m;T.g.d=clamp(w,DMIN,DMAX);if(w<DMIN){const k=Math.log(DMIN/w)*clamp(T.hag*.6,12,900),d=dir();for(let i=0;i<3;i++)T.g.p[i]+=d[i]*k;}};// いちばん寄った先は、見ている点ごと前へ進む
 const slide=(dx,dy)=>{const s=T.d/focal,y=T.g.yaw,q=T.g.pitch>1.3?1:Math.max(.3,Math.sin(T.g.pitch)),p=T.g.p;p[0]+=-dx*s*Math.cos(y)-dy*s*Math.sin(y)/q;p[2]+=dx*s*Math.sin(y)-dy*s*Math.cos(y)/q;};
 const level=()=>{T.g.pitch=TN.camP1;T.g.p=[0,0,0];};
 let hold=null;const run=(h,dt)=>{const k=h[0],d=+h.slice(1);if(k==='r')turn(d*dt*1.5,0);else if(k==='t')turn(0,d*dt*.8);else if(k==='z')zoom(Math.exp(d*dt*1.1));else slide(-d*dt*420,0);};
 const base=()=>clamp(Math.max(T.hag,T.d*.3)*.8+30,30,3200)*T.spd;// 地面に近いほどゆっくり、高いほど速く
 // 前後・左右は水平に、上下は真上・真下に、見ている点ごと動く。点が地面に着いたあとの「下へ」は、カメラを地面へ近づける
 function shift(f,s,u){const c=Math.cos(T.yaw),n=Math.sin(T.yaw),F=T.f;F[0]+=-n*f+c*s;F[2]+=-c*f-n*s;const g=floor(F[0],F[2]),y=F[1]+u;F[1]=Math.max(y,g);
   if(u<0&&y<g){const k=Math.sin(T.pitch);if(k>.04){const d=Math.min(g-y,-u)/k;T.d=Math.max(DMIN,T.d-d);T.g.d=Math.max(DMIN,T.g.d-d);}}}
 function step(dt){const k=n=>T.K.has(n)?1:0,b=base()*(k('fast')?3:1);for(const h of T.K)if(h.length<4&&/^[rtz]-?1$/.test(h))run(h,dt);if(hold)run(hold,dt);
   const w=[clamp(k('f')-k('b')+T.mv.y,-1,1)*b,clamp(k('r')-k('l')+T.mv.x,-1,1)*b,clamp(k('u')-k('d')+T.mv.u,-1,1)*b*.7],e=1-Math.exp(-dt*6),q=1-Math.exp(-dt*16),g=T.g;if(w[0]&&w[1]){w[0]*=.707;w[1]*=.707;}
   for(let i=0;i<3;i++){T.v[i]+=(w[i]-T.v[i])*e;if(!w[i]&&Math.abs(T.v[i])<.05)T.v[i]=0;const m=g.p[i]*q;T.f[i]+=m;g.p[i]-=m;}
   T.yaw+=(g.yaw-T.yaw)*q;T.pitch+=(g.pitch-T.pitch)*q;T.d+=(g.d-T.d)*q;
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
 // D＝見ている点までの距離。無ければ、画面の真ん中に見える地面までの距離
 function go(x,z,h,yaw,pitch,D){T.yaw=yaw;T.pitch=pitch;const d=dir(),y=groundH(x,z)+h;if(!D){D=clamp(h*3,40,3000);for(let t=DMIN;t<DMAX;t=t*1.06+2)if(y+d[1]*t<=groundH(x+d[0]*t,z+d[2]*t)){D=t;break;}}
   T.d=D;T.v=[0,0,0];T.g={yaw,pitch,d:D,p:[0,0,0]};T.f=[x+d[0]*D,y+d[1]*D,z+d[2]*D];put();recenterTerrain();wxTick(30);keep();panel('');}
 // 街や遺跡を、日の当たる側から見おろす所へ。背の高い街（H＝高さ）は、てっぺんまで入るよう遠くから。手前の丘に隠れるときは、見えるまで上がる
 function goView(c,R,up){const s=ldSun(visHour()),a=Math.atan2(s[2],s[0])+.6,H=(bilList().find(b=>b.k===c.name)||{H1:0}).H1,d=R*1.7+160+Math.max(0,H-R*.5)*1.2,x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d,cy=groundH(c.x,c.z)+Math.max(R*.12,H*.3);let y=Math.max(groundH(x,z)+40,cy+R*(up||.75));
   for(let i=1;i<20;i++){const t=i/20;if(t*d<R*.9)continue;const g=groundH(c.x+(x-c.x)*t,c.z+(z-c.z)*t)+20;y=Math.max(y,cy+(g-cy)/t);}
   go(x,z,y-groundH(x,z),Math.atan2(x-c.x,z-c.z),Math.atan2(y-cy,d),Math.hypot(d,y-cy));}
 const SPOT=[['クレーター全体',()=>{const a=2.2,d=21000;go(CRT.cx+Math.cos(a)*d,CRT.cz+Math.sin(a)*d,9500,Math.atan2(Math.cos(a),Math.sin(a)),.5);}],
   ['中心の上空',()=>{const a=1.2;go(CRT.cx+Math.cos(a)*5200,CRT.cz+Math.sin(a)*5200,1800,Math.atan2(Math.cos(a),Math.sin(a)),.36);}],
   ['周辺の山脈の尾根',()=>{const a=5.2,d=22300;go(CRT.cx+Math.cos(a)*d,CRT.cz+Math.sin(a)*d,700,Math.atan2(Math.cos(a+.9),Math.sin(a+.9))+Math.PI,.22);}],
   ['真下を見おろす（今の場所）',()=>go(T.x,T.z,Math.max(T.hag,1200),T.yaw,1.5)]];
 /* ---- 画面 ---- */
 const st=document.createElement('style');st.textContent=`
 body.touring>*:not(#tour):not(#title):not(#drvWait):not(canvas){display:none!important}body.touring #drvWait{z-index:81!important}
 #tour{position:fixed;inset:0;z-index:80;touch-action:none;outline:none;cursor:grab;font-size:14px;color:var(--tx)}#tour.drag{cursor:grabbing}
 #tour .p{position:absolute;background:var(--bg);border:1px solid var(--bd);border-radius:12px}
 #tour button{min-height:40px;touch-action:manipulation}
 #tInfo{left:max(8px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));padding:8px 12px;pointer-events:none;line-height:1.4;max-width:calc(100% - 16px)}#tInfo b{display:block;font-size:16px;color:var(--ac)}#tInfo span{font-variant-numeric:tabular-nums}
 #tTop{right:max(8px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));padding:6px;display:flex;gap:6px}
 #tPad{left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:168px;height:168px;background:none!important;border:0!important;touch-action:none;cursor:pointer;clip-path:polygon(32% 0,68% 0,68% 32%,100% 32%,100% 68%,68% 68%,68% 100%,32% 100%,32% 68%,0 68%,0 32%,32% 32%)}
 #tPad svg{width:100%;height:100%;display:block;pointer-events:none}#tPad .b{fill:rgba(24,14,8,.62);stroke:rgba(255,240,214,.85);stroke-width:2;stroke-linejoin:round}#tPad .k{fill:transparent}#tPad .k.on{fill:rgba(240,150,50,.75)}#tPad .a{fill:none;stroke:#ffc46a;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}#tPad .k.on+.a{stroke:#fff8e6}
 #tCam{right:max(22px,env(safe-area-inset-right));bottom:calc(max(22px,env(safe-area-inset-bottom)) + 140px);background:none!important;border:0!important;border-radius:0!important}
 #tCam svg{display:block;width:100%;height:100%;--cc:var(--ac);pointer-events:none}#tCam button{width:60px;height:48px;padding:3px;border-radius:12px;touch-action:none}#tCam>button{width:76px;background:var(--bg)}#tCam>button.on{border-color:var(--ac)}
 #tCam>div{position:absolute;right:0;bottom:calc(100% + 6px);display:grid;grid-template-columns:60px 60px;gap:5px;padding:6px;border-radius:14px;background:rgba(24,20,17,.94);border:1px solid var(--bd)}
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
 @media (max-height:480px){#tPad{transform:scale(.86);transform-origin:0 100%}#tUd{flex-direction:row}#tCam{bottom:calc(max(22px,env(safe-area-inset-bottom)) + 68px)}#tCam>div{right:calc(100% + 6px);bottom:0;grid-template-columns:repeat(5,60px)}}`;
 document.head.appendChild(st);
 const el=document.createElement('div');el.id='tour';el.tabIndex=-1;el.innerHTML=`<div class="p" id="tInfo"><b></b><span></span></div>
 <div class="p" id="tTop"><button data-p="go">場所へ</button><button data-p="map">地図</button><button data-p="sky">空と時刻</button><button data-p="help">操作</button><button id="tBare">画面だけ</button></div>
 <div class="p" id="tPan" hidden></div><div class="p" id="tWork" role="status" hidden></div>
 <div class="p" id="tPad" role="group" aria-label="十字キー：前後と左右へ動く"><svg viewBox="0 0 168 168"><path class="b" d="M56 3h56v53h53v56h-53v53H56v-53H3V56h53z"/>${[['f',0],['r',90],['b',180],['l',270]].map(q=>`<g transform="rotate(${q[1]} 84 84)"><path class="k" data-k="${q[0]}" d="M57 4h54v52L84 84L57 56z"/><path class="a" d="M70 37L84 22L98 37"/></g>`).join('')}</svg></div>
 <div class="p" id="tCam"><div hidden></div><button aria-expanded="false"></button></div>
 <div class="p" id="tSp"></div><div class="p" id="tUd"><button data-u="1">上へ</button><button data-u="-1">下へ</button></div>`;
 document.body.appendChild(el);document.body.classList.add('touring');
 let open='';const pan=$('tPan'),hhmm=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0'),hour=()=>gameMin/60%24;
 const bt=(a,n,on,c)=>`<button data-${a} class="${on?'on ':''}${c||''}">${n}</button>`;
 function panel(k){open=k===open?'':k;BIGMAP.pick=null;pan.hidden=!open;pan.className='p'+(open==='map'?' map':'');el.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===open));draw();}
 function draw(){if(!open)return;const C=PL().map((c,i)=>[c,i]),city=C.filter(q=>MAP.cities.includes(q[0])),ru=C.filter(q=>!MAP.cities.includes(q[0])&&!q[0].ham);
   if(open==='go')pan.innerHTML=`<h3>大きな眺め</h3><div class="g">${SPOT.map((s,i)=>bt(`s="${i}"`,s[0])).join('')}</div><h3>街</h3><div class="g">${city.map(q=>bt(`c="${q[1]}"`,q[0].name)).join('')}</div>${ru.length?`<h3>遺跡など</h3><div class="g">${ru.map(q=>bt(`c="${q[1]}"`,q[0].name)).join('')}</div>`:''}<h3>集落</h3><div class="g">${C.filter(q=>q[0].ham).map(q=>bt(`c="${q[1]}"`,q[0].name)).join('')}</div>`;
   else if(open==='sky')pan.innerHTML=`<h3>時刻 <span id="tHv">${hhmm(hour())}</span></h3><input type="range" id="tH" min="0" max="23.9" step=".1" value="${hour()}" aria-label="時刻"><div class="g">${[['朝',7],['昼',12],['夕方',17.6],['夜',23]].map(q=>bt(`t="${q[1]}"`,q[0])).join('')}${bt('run="1"',T.run?'時間を止める':'時間を進める',T.run,'w')}</div>
     <h3>空</h3><div class="g">${bt('k="1"','その場所の空',T.sky===1)}${bt('k="0"','見やすい空',T.sky===0)}${bt('k="2"','砂嵐',T.sky===2,'w')}</div><p>「見やすい空」は、中心の黒い嵐や山側の赤い空をなくし、どこでも晴れた空にします。「その場所の空」でも、高く上がると晴れます。</p>`;
   else if(open==='help')pan.innerHTML=`<h3>指で</h3><p>画面をなぞる：視点を回す・傾ける<br>2本指で広げる・すぼめる：寄る・離れる<br>2本指でずらす：左右・前後へずれる<br>左下の十字キー：前後・左右へ動く（押したままずらすと、斜めや別の向き）<br>上へ・下へ：高さを変える<br>右下のカメラの絵：なぞらずに視点を動かすボタン</p><h3>マウスとキーボードで</h3><p>なぞる：視点を回す　ホイール：寄る・離れる<br>右ボタンか Shift を押してなぞる：ずらす<br>矢印キー・W A S D：前後・左右へ動く<br>スペース・R：上へ　F：下へ　Shift：速く<br>${['camL','camR'].map(k=>keyLabel(KEYMAP[k]).toUpperCase()).join('・')}：回す　${['camUp','camDn'].map(k=>keyLabel(KEYMAP[k]).toUpperCase()).join('・')}：傾ける　${['zoomIn','zoomOut'].map(k=>keyLabel(KEYMAP[k])).join('・')}：寄る・離れる　${keyLabel(KEYMAP.camBack).toUpperCase()}：傾きを戻す</p><p>カメラの動かし方は、運転中と同じです。高い所ほど速く、地面の近くではゆっくり動きます。旅のセーブは変わりません。</p><div class="g">${bt('home="1"','タイトル画面へ戻る',0,'w')}</div>`;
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
 const keep=()=>{try{sessionStorage.setItem('crawlerTour',JSON.stringify([r2(T.x),r2(T.y),r2(T.z),r2(T.yaw),r2(T.pitch),r2(hour()),T.sky,T.spd,Math.round(T.d)]));}catch(e){}};
 /* ---- 指とマウス（なぞる・2本指・ホイール・右ボタンの働きは、運転中と同じ） ---- */
 let camPop=()=>{},padOff=()=>{};
 const P=new Map();let tap=null;const mid=()=>{const[a,b]=[...P.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))};};
 el.addEventListener('pointerdown',e=>{if(e.target!==el)return;e.preventDefault();el.focus({preventScroll:true});try{el.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});tap=P.size===1?[e.clientX,e.clientY]:null;el.classList.add('drag');});
 el.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>8)tap=null;
   if(P.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(tap)return;if(p.b===2||e.shiftKey&&p.b!==1)slide(dx,dy);else turn(-dx*.007*TN.camR,dy*.005*TN.camR);}
   else if(P.size===2){const a=mid();p.x=e.clientX;p.y=e.clientY;const b=mid();zoom(a.d/b.d);slide(b.x-a.x,b.y-a.y);}else{p.x=e.clientX;p.y=e.clientY;}});
 const up=e=>{if(!P.delete(e.pointerId))return;if(!P.size)el.classList.remove('drag');if(tap&&e.type==='pointerup'){if(!T.ui){T.ui=true;el.classList.remove('bare');}else if(open)panel('');else camPop(false);if(e.button===1)level();}tap=null;};
 for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,up);
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('wheel',e=>{if(pan.contains(e.target))return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?30:1)*(e.ctrlKey?6:1),-240,240)*.0012*TN.camW));},{passive:false});
 // 十字キー：押した向きへ動く。押したままずらすと、斜めや別の向きに変わる（境目で行ったり来たりしないよう、今の向きを少し広く取る）
 {const s=$('tPad'),K=[...s.querySelectorAll('[data-k]')];let id=null,cur=null;const show=n=>{cur=n;const a=n==null?0:n*Math.PI/4,x=n==null?0:Math.round(Math.sin(a)*1.2),y=n==null?0:Math.round(Math.cos(a)*1.2);T.mv.x=x;T.mv.y=y;K.forEach(k=>k.classList.toggle('on',{f:y>0,b:y<0,r:x>0,l:x<0}[k.dataset.k]));};
   const mv=(e,first)=>{const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;if(Math.hypot(x,y)<.16){if(first)show(null);return;}const a=(Math.atan2(x,y)*4/Math.PI+8)%8;if(cur!=null&&Math.abs((a-cur+12)%8-4)<.62)return;show(first?Math.round(a/2)%4*2:Math.round(a)%8);};
   const end=e=>{if(e.pointerId!==id)return;id=null;show(null);};padOff=()=>{id=null;show(null);};
   s.addEventListener('pointerdown',e=>{if(id!=null||e.button)return;e.preventDefault();id=e.pointerId;try{s.setPointerCapture(id);}catch(x){}mv(e,true);});s.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e);});for(const n of['pointerup','pointercancel','lostpointercapture'])s.addEventListener(n,end);s.addEventListener('contextmenu',e=>e.preventDefault());}
 // カメラのボタン：運転中と同じ絵（js/cam-ui.js の一覧から写す）
 {const c=$('tCam'),q=c.firstChild,b=c.lastChild,F=[...document.querySelectorAll('#camFine [data-dc]')];b.innerHTML=(document.querySelector('#camList [data-cv="free"]')||{}).innerHTML||'カメラ';b.title='カメラを動かすボタン';b.setAttribute('aria-label',b.title);
   for(const f of F){const n=document.createElement('button');n.innerHTML=f.innerHTML;n.title=f.title;n.setAttribute('aria-label',f.title);const h=f.dataset.dc;n.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();try{n.setPointerCapture(e.pointerId);}catch(x){}hold=h;run(h,.07);});for(const v of['pointerup','pointercancel','lostpointercapture'])n.addEventListener(v,()=>{if(hold===h)hold=null;});n.onclick=e=>{if(!e.detail)run(h,.25);};q.appendChild(n);}
   for(const[k,t,f]of[['follow','傾きを戻す',level],['top','真上から見る',()=>{T.g.pitch=1.5;}]]){const o=document.querySelector(`#camList [data-cv="${k}"]`),n=document.createElement('button');n.innerHTML=o?o.innerHTML:t;n.title=t;n.setAttribute('aria-label',t);n.onclick=f;q.appendChild(n);}
   camPop=on=>{q.hidden=!on;b.classList.toggle('on',on);b.setAttribute('aria-expanded',on);};b.onclick=()=>camPop(q.hidden);c.addEventListener('contextmenu',e=>e.preventDefault());}
 el.querySelectorAll('[data-u]').forEach(b=>{const off=()=>{if(b.classList.contains('on')){b.classList.remove('on');T.mv.u=0;}};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(x){}b.classList.add('on');T.mv.u=+b.dataset.u;});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);});
 /* ---- キー：ゲームのキー操作には伝えない ---- */
 // 矢印キーと WASD＝動く（運転中と同じ）。視点のキーは、キー設定（KEYMAP）で選んだ物をそのまま使う
 const KM={KeyW:'f',KeyS:'b',KeyA:'l',KeyD:'r',ArrowUp:'f',ArrowDown:'b',ArrowLeft:'l',ArrowRight:'r',Space:'u',KeyR:'u',KeyF:'d',ShiftLeft:'fast',ShiftRight:'fast'},CK={camL:'r1',camR:'r-1',camUp:'t1',camDn:'t-1',zoomIn:'z-1',zoomOut:'z1',camBack:'c'};
 const kOf=e=>{if(KM[e.code])return KM[e.code];const n=(keyName(e)||'').replace('Shift+','');if(n)for(const k in CK)if(KEYMAP[k]===n)return CK[k];return null;};
 addEventListener('keydown',e=>{e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='Escape'){if(!T.ui){T.ui=true;el.classList.remove('bare');}else panel('');return;}
   const k=kOf(e);if(!k||e.target.tagName==='INPUT'||e.code==='Space'&&e.target.tagName==='BUTTON')return;e.preventDefault();if(k==='c'){if(!e.repeat)level();return;}T.H[e.code]=k;T.K.add(k);},true);
 addEventListener('keyup',e=>{e.stopImmediatePropagation();const k=T.H[e.code];delete T.H[e.code];if(k&&!Object.values(T.H).includes(k))T.K.delete(k);},true);
 T.H={};const idle=()=>{T.K.clear();T.H={};hold=null;padOff();T.mv.x=T.mv.y=T.mv.u=0;};addEventListener('blur',idle);document.addEventListener('visibilitychange',()=>{idle();keep();});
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
   if(s&&isFinite(s[0])){VEH.x=s[0];VEH.z=s[2];go(s[0],s[2],s[1]-groundH(s[0],s[2]),s[3],s[4],s[8]);}else goView(MAP.cities[0],MAP.cities[0].r);
   ui();info();el.focus({preventScroll:true});});
 T.go=go;T.goView=goView;T.skySet=skySet;T.hourSet=hourSet;T.panel=panel;T.SPOT=SPOT;
})();}
