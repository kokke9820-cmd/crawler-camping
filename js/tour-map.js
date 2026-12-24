'use strict';
/* マップ観光の地図とファストトラベル（作者の指示 2026-12-24「観光モードにマップとファストトラベル機能を追加。最新の土地にマップを更新」）
   ・地図の絵は、ゲームの土地と街を真上から写した物（img/map/land.webp。js/map.js の mapPic）。運転中の地図とも同じ絵
   ・場所の印か地図の上の好きな所を押す→下（右）の札で確かめる→「ここへ飛ぶ」
   ・js/tour.js が、観光のときだけ tourMap を呼ぶ。ここだけでは何も動かない
   A＝tour.js から受け取る物：T（カメラ）・go・goView・SPOT・root（置き場所）・lim（飛べる広さ） */
function tourMap(A){
 const T=A.T,box=document.createElement('div');box.id='tMap';box.className='p';box.hidden=true;box.innerHTML=`<div class="mh"><b>地図</b><button data-m="road"></button><button data-m="name"></button><button data-m="hi"></button><button data-m="x" class="x">閉じる</button></div>
 <div class="mb"><canvas aria-label="クレーターの地図"></canvas><div class="mz"><button data-z="1.6" aria-label="地図を大きくする">＋</button><button data-z=".625" aria-label="地図を小さくする">−</button><button data-z="me">今の場所</button><button data-z="all">全体</button></div><p class="mw" role="status"></p></div>
 <div class="mc"></div><div class="ml"></div>`;
 A.root.appendChild(box);
 const st=document.createElement('style');st.textContent=`
 #tMap{inset:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));z-index:3;display:grid;grid-template:auto auto minmax(0,1fr)/minmax(0,1fr) 292px;grid-template-areas:"h h" "b c" "b l";gap:8px 10px;padding:8px 10px 10px;cursor:default;background:rgba(24,22,20,.97)!important}
 #tMap .mh{grid-area:h;display:flex;gap:6px;align-items:center}#tMap .mh b{font-size:16px;color:var(--ac);margin-right:6px}#tMap .mh .x{margin-left:auto}
 #tMap .mb{grid-area:b;position:relative;min-height:0;overflow:hidden;border-radius:8px;background:#1a1613}#tMap canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
 #tMap .mz{position:absolute;right:8px;bottom:8px;display:grid;grid-template-columns:44px 44px;gap:5px}#tMap .mz button{background:var(--bg);padding:4px;font-size:20px}#tMap .mz button:nth-child(n+3){grid-column:1/3;font-size:14px}
 #tMap .mw{position:absolute;left:8px;top:8px;margin:0;padding:5px 10px;border-radius:8px;background:rgba(24,22,20,.86);pointer-events:none}#tMap .mw:empty{display:none}
 #tMap .mc{grid-area:c;border:1px solid var(--bd);border-radius:10px;padding:9px 11px;min-height:128px;box-sizing:border-box}#tMap .mc b{display:block;font-size:16px;color:var(--ac)}#tMap .mc p{margin:3px 0 8px;line-height:1.5}#tMap .mc div{display:flex;gap:6px}#tMap .mc button{flex:1;padding:6px 4px}#tMap .mc .go{background:var(--ac);color:#201810;font-weight:bold}
 #tMap .ml{grid-area:l;overflow:auto;touch-action:pan-y;min-height:0}#tMap h3{margin:8px 0 5px;font-size:14px;color:var(--ac)}#tMap h3:first-child{margin-top:0}#tMap .g{display:grid;grid-template-columns:1fr 1fr;gap:5px;padding-right:4px}#tMap .g button{white-space:normal;line-height:1.25;padding:6px}
 @media (max-width:760px),(max-width:1000px) and (orientation:portrait){#tMap{grid-template:auto minmax(0,1.25fr) auto minmax(0,1fr)/minmax(0,1fr);grid-template-areas:"h" "b" "c" "l"}#tMap .mc{min-height:0}#tMap .mh button{padding:6px 7px}#tMap .mh b{margin-right:2px}#tMap canvas{height:calc(100% - 48px)}#tMap .mz{left:0;right:0;bottom:0;grid-template-columns:1fr 1fr 1.4fr 1.4fr}#tMap .mz button:nth-child(n+3){grid-column:auto}}
 @media (max-width:760px) and (max-height:620px),(max-height:480px){#tMap .ml{display:none}#tMap{grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);grid-template-areas:"h" "b" "c"}}`;document.head.appendChild(st);
 const q=s=>box.querySelector(s),cv=q('canvas'),g=cv.getContext('2d'),card=q('.mc'),list=q('.ml'),msg=q('.mw');
 const S={road:1,name:1,hi:0},V={x:CRT.cx,z:CRT.cz,s:0,fit:0};let sel=null,dpr=1,hot=[];
 try{Object.assign(S,JSON.parse(sessionStorage.getItem('crawlerTourMap')||'{}'));}catch(e){}
 /* ---- 場所の一覧 ---- */
 const PL=A.places,KC={city:'#f07828',ruin:'#8fe0d6',ham:'#f0d49a'},KN={city:'街',ruin:'遺跡など',ham:'集落・小さな都市'};
 const far=d=>d>=1000?(d/1000).toFixed(1)+'km':Math.round(d)+'m';
 function show(){const p=sel;if(!p){card.innerHTML='<b>行きたい所を押す</b><p>地図の印、一覧の名前、地図の好きな場所のどれでも選べます。</p>';return;}
   const h=Math.round(groundH(p.x,p.z)),d=Math.hypot(p.x-T.x,p.z-T.z);
   card.innerHTML=`<b>${p.name}</b><p>${p.desc?p.desc+'。':''}高さ ${h}m、今の場所から ${far(d)}</p><div><button class="go" data-f="1">ここへ飛ぶ</button><button data-f="0">${p.k?'真上から見る':'地面の近くへ'}</button></div>`;}
 function pick(p,mv){sel=p;show();list.querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!p&&PL[b.dataset.i]===p));if(mv&&p){const w=cv.width/V.s,h=cv.height/V.s;if(Math.abs(p.x-V.x)>w*.4||Math.abs(p.z-V.z)>h*.4){V.x=p.x;V.z=p.z;}}draw();}
 // 選んだ所を画面の真ん中に見る位置へ飛ぶ
 function look(x,z,D,pitch){const y=T.yaw,c=Math.cos(pitch),X=x+Math.sin(y)*c*D,Z=z+Math.cos(y)*c*D;A.go(X,Z,Math.max(12,groundH(x,z)+Math.sin(pitch)*D-groundH(X,Z)),y,pitch,D);}
 function fly(a){const p=sel;if(!p)return;if(p.k){if(a)A.goView(p.c,Math.max(130,p.r));else look(p.x,p.z,Math.max(700,p.r*3.2),1.5);}else look(p.x,p.z,a?1500:140,a?.6:.22);}
 card.onclick=e=>{const b=e.target.closest('button');if(b)fly(+b.dataset.f);};
 list.innerHTML=['city','ruin','ham'].map(k=>`<h3>${KN[k]}</h3><div class="g">${PL.map((p,i)=>p.k===k?`<button data-i="${i}">${p.name}</button>`:'').join('')}</div>`).join('')+`<h3>大きな眺め</h3><div class="g">${A.SPOT.map((s,i)=>`<button data-s="${i}">${s[0]}</button>`).join('')}</div>`;
 list.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)A.SPOT[b.dataset.s][1]();else pick(PL[b.dataset.i],true);};
 /* ---- 描く ---- */
 const X=x=>(x-V.x)*V.s+cv.width/2,Z=z=>(z-V.z)*V.s+cv.height/2;
 function lim(){V.s=clamp(V.s,V.fit,Math.max(V.fit,.2*dpr));const hw=cv.width/2/V.s,hh=cv.height/2/V.s,m=1200,f=(v,h)=>h*2>=MAPS+m*2?MAPS/2:clamp(v,h-m,MAPS+m-h);V.x=f(V.x,hw);V.z=f(V.z,hh);}
 function size(){const r=cv.getBoundingClientRect();if(!r.width)return;dpr=Math.min(2,devicePixelRatio||1);const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(cv.width===w&&cv.height===h)return;const all=!V.s||V.s<=V.fit*1.001;cv.width=w;cv.height=h;V.fit=Math.min(w,h)/(MAPS+400);if(all)V.s=V.fit;}
 function line(L,w,col,dash){g.strokeStyle=col;g.lineWidth=w*dpr;g.setLineDash(dash?dash.map(v=>v*dpr):[]);g.beginPath();for(const r of L)r.forEach((s,i)=>{if(!i)g.moveTo(X(s[0]),Z(s[1]));g.lineTo(X(s[2]),Z(s[3]));});g.stroke();}
 function draw(){if(box.hidden)return;size();if(!cv.width)return;lim();const W=cv.width,H=cv.height,a=V.s*MAPS;g.setLineDash([]);g.fillStyle='#1a1613';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   const pic=MAPPIC.st===2&&!S.hi?MAPPIC.img:BIGMAP.H?bmImage(1):null;if(pic)g.drawImage(pic,X(0),Z(0),a,a);
   const z=clamp(Math.sqrt(V.s/V.fit),1,2.4);g.lineCap=g.lineJoin='round';
   if(S.road){line(TRL,2.6*z,'rgba(40,24,14,.55)',[5,5]);line(TRL,1.2*z,'#ffe2a0',[5,5]);line(mapRoads(),3.8*z,'rgba(40,24,14,.7)');line(mapRoads(),1.8*z,'#fff4d6');}
   hot=[];const box2=[],L=PL.map(p=>[p,p===sel?0:{city:1,ruin:2,ham:3}[p.k]]).sort((a,b)=>a[1]-b[1]);
   for(const[p]of L){const x=X(p.x),y=Z(p.z),r=(p.k==='ham'?4.5:6.5)*dpr;if(x<-20||y<-20||x>W+20||y>H+20)continue;hot.push([x,y,p]);box2.push([x-r,y-r,x+r,y+r]);}
   for(const[p]of L.slice().reverse()){const x=X(p.x),y=Z(p.z),r=(p.k==='ham'?4.5:6.5)*dpr;g.fillStyle=KC[p.k];g.strokeStyle='#1e140a';g.lineWidth=2*dpr;g.beginPath();if(p.k==='ruin')g.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);else g.arc(x,y,r,0,7);g.fill();g.stroke();}
   if(sel){const x=X(sel.x),y=Z(sel.z);g.strokeStyle='#fff';g.lineWidth=3*dpr;g.beginPath();g.arc(x,y,13*dpr,0,7);g.stroke();g.strokeStyle='#d8431f';g.lineWidth=1.5*dpr;g.beginPath();g.arc(x,y,13*dpr,0,7);g.stroke();}
   // 名前：街を先に置き、重なる名前は出さない（大きくすると出る）
   if(S.name||sel&&sel.k){g.textBaseline='middle';for(const[p]of L){if(!S.name&&p!==sel)continue;const x=X(p.x),y=Z(p.z);if(x<0||y<0||x>W||y>H)continue;const f=(p.k==='city'?14:12)*dpr;g.font=`bold ${f}px sans-serif`;const w=g.measureText(p.name).width,o=(p===sel?17:11)*dpr;
     for(const[tx,ty]of[[x+o,y],[x-o-w,y],[x-w/2,y-o-f*.5],[x-w/2,y+o+f*.5]]){const b=[tx-2,ty-f*.6,tx+w+2,ty+f*.6];if(b[0]<2||b[2]>W-2||b[1]<2||b[3]>H-2)continue;if(p!==sel&&box2.some(q=>q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]))continue;box2.push(b);g.lineWidth=3.5*dpr;g.strokeStyle='rgba(24,14,8,.88)';g.strokeText(p.name,tx,ty);g.fillStyle=p.k==='city'?'#fff6e4':p.k==='ruin'?'#bff4ec':'#ffe6b4';g.fillText(p.name,tx,ty);break;}}}
   // 今の場所：緑の矢じりと、見ている向き
   {const x=X(T.x),y=Z(T.z),n=-Math.sin(T.yaw),c=-Math.cos(T.yaw),r=11*dpr,F=30*dpr;g.fillStyle='rgba(122,255,138,.28)';g.beginPath();g.moveTo(x,y);const t=Math.atan2(c,n);g.arc(x,y,F,t-.55,t+.55);g.fill();g.fillStyle='#7aff8a';g.strokeStyle='#0a280e';g.lineWidth=2*dpr;g.beginPath();g.moveTo(x+n*r,y+c*r);g.lineTo(x-n*r*.6-c*r*.55,y-c*r*.6+n*r*.55);g.lineTo(x-n*r*.6+c*r*.55,y-c*r*.6-n*r*.55);g.closePath();g.fill();g.stroke();}}
 function bar(){for(const[k,n]of[['road','道'],['name','名前'],['hi','高さの色']]){const b=q(`[data-m="${k}"]`);b.textContent=n;b.classList.toggle('on',!!S[k]);b.setAttribute('aria-pressed',!!S[k]);}}
 function load(){const pic=MAPPIC.st===2&&!S.hi;if(pic||BIGMAP.H){msg.textContent='';return;}
   if(S.hi||MAPPIC.st===3){msg.textContent='高さの地図を作っています…';bmBuild(()=>{msg.textContent='';draw();});}else{msg.textContent='地図の絵を読み込んでいます…';mapPic(()=>{load();draw();});}}
 q('.mh').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.m;if(k==='x'){A.close();return;}S[k]^=1;try{sessionStorage.setItem('crawlerTourMap',JSON.stringify(S));}catch(x){}bar();load();draw();};
 function zoom(m,px,pz){const w=[(px-cv.width/2)/V.s+V.x,(pz-cv.height/2)/V.s+V.z];V.s*=m;lim();V.x=w[0]-(px-cv.width/2)/V.s;V.z=w[1]-(pz-cv.height/2)/V.s;draw();}
 q('.mz').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.z;if(k==='all'){V.s=V.fit;draw();}else if(k==='me'){V.x=T.x;V.z=T.z;V.s=Math.max(V.s,V.fit*4);draw();}else zoom(+k,cv.width/2,cv.height/2);};
 /* ---- 指とマウス：なぞる＝ずらす、2本指・ホイール＝大きさ、押す＝選ぶ ---- */
 {const P=new Map();let tap=null;const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*dpr,(e.clientY-r.top)*dpr];};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,at(e));tap=P.size===1?at(e):null;});
  cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const n=at(e);if(tap){if(Math.hypot(n[0]-tap[0],n[1]-tap[1])<8*dpr)return;tap=null;}
    if(P.size===1){V.x-=(n[0]-p[0])/V.s;V.z-=(n[1]-p[1])/V.s;P.set(e.pointerId,n);draw();}
    else if(P.size===2){const o=[...P].find(q=>q[0]!==e.pointerId)[1],d0=Math.max(20,Math.hypot(p[0]-o[0],p[1]-o[1])),d1=Math.max(20,Math.hypot(n[0]-o[0],n[1]-o[1]));V.x-=(n[0]-p[0])/2/V.s;V.z-=(n[1]-p[1])/2/V.s;P.set(e.pointerId,n);zoom(d1/d0,(n[0]+o[0])/2,(n[1]+o[1])/2);}});
  const up=e=>{if(!P.delete(e.pointerId))return;if(tap&&e.type==='pointerup'){let b=null,bd=22*dpr;for(const[x,y,p]of hot){const d=Math.hypot(x-tap[0],y-tap[1]);if(d<bd){bd=d;b=p;}}
     if(b)pick(b);else{const x=(tap[0]-cv.width/2)/V.s+V.x,z=(tap[1]-cv.height/2)/V.s+V.z;if(Math.hypot(x-CRT.cx,z-CRT.cz)<A.lim)pick({name:A.zone(x,z),x,z,r:0});}}tap=null;};
  for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,up);cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel',e=>{e.preventDefault();const p=at(e);zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1)*(e.ctrlKey?6:1),-240,240)*.0016),p[0],p[1]);},{passive:false});}
 addEventListener('resize',()=>{if(!box.hidden)draw();});
 return{box,draw,pick,fly,V,S,PL,show(on){box.hidden=!on;if(on){bar();show();load();draw();}}};
}
