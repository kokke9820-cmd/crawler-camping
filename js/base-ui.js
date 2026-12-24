'use strict';
/* ==== 荒野の基地の画面（作者が選択 2026-12-24：場所は配置案3「空から見下ろして決める」。建てるときは「実際の地形に線を引いて」） ====
   止まると旗の印が出る → 押すと空へ上がる → 旗を動かして「ここにする」 → 地面へ下り、線を引いて「ならす」
   指1本・左のボタン＝線を引く／物をつまむ、指2本・右のボタン＝ずらす、2本指の幅・ホイール＝近づく・離れる
   何度も急いで触る画面なので「感覚重視」（決まり/UI_RULES.md）。基地の中身と地面の形は js/base.js */
const BU={on:false,step:'',x:0,z:0,why:'',tool:'area',b:null,D:[],sel:null,line:null,hist:[],vol:null,cam:{x:0,z:0,d:300,yaw:0,p:1.2},to:null,S:[]};
(()=>{
 if(BUILDMODE||TOURMODE)return;
 const mk=(t,id,h)=>{const e=document.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;return e;},$=id=>document.getElementById(id);
 const FLAG='<path d="M12 4H17V8L41 15L17 25V45H12Z"/>';
 const IC={area:'<path d="M5 14L24 5L43 14L39 38L10 42ZM10 17L14 36L35 33L38 17L24 11Z" fill-rule="evenodd"/>',house:'<path d="M4 23L24 7L44 23L40 27V42H28V30H20V42H8V27Z"/>',road:'<path d="M17 5H22V13H17ZM26 5H31L45 44H31V34H17V44H3L17 5ZM21 18L20 28H28L27 18Z" fill-rule="evenodd"/>',undo:'<path d="M20 6V16Q42 16 42 40Q36 28 20 28V38L4 22Z"/>',del:'<path d="M9 6L24 20L39 6L43 10L29 25L43 39L39 43L24 29L9 43L5 39L19 25L5 10Z"/>'};
 const ico=(k,s)=>`<svg width="${s||34}" height="${s||34}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${k}</svg>`;
 const RI={water:'<path d="M24 6L36 27Q38 42 24 42Q10 42 12 27Z"/>',oil:'<path d="M12 6H36V42H12ZM12 17V20H36V17ZM12 29V32H36V29Z" fill-rule="evenodd"/>',rad:'<path d="M24 20L36 5L45 20ZM24 28L36 43L45 28ZM17 24L3 13V35Z"/>',ore:'<path d="M5 40L10 21L23 9L38 19L43 40Z"/>'};
 document.head.appendChild(mk('style',null,`
body.basing #drivehud,body.basing #top,body.basing #oreMark,body.basing #smMark,body.basing #hudCards,body.basing #bCamV,body.basing #bSky,body.basing #baFlag,body.basing #crewList,body.basing #lvbar,body.basing #viewbar{visibility:hidden!important}
#baFlag{position:fixed;left:-30px;top:-30px;width:60px;height:60px;min-height:0;margin:0;padding:0;border:0;background:none;color:#1c1712;z-index:3;cursor:pointer;touch-action:manipulation}#baFlag:active svg{transform:translateY(3px)}
#baUi{position:fixed;inset:0;z-index:40;display:none;touch-action:none;user-select:none;-webkit-user-select:none;color:#f4ead6;cursor:crosshair}#baUi.look{cursor:grab}#baCv{position:absolute;inset:0;width:100%;height:100%}
#baUi button{min-width:48px;min-height:48px;margin:0;border:2px solid #6a5a45;border-radius:4px;background:#1c1916;color:#f4ead6;font-size:15px;touch-action:manipulation;cursor:pointer}#baUi button:disabled{opacity:.4}
#baBack{position:absolute;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));padding:0 18px}
#baBar{position:absolute;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px;align-items:stretch;pointer-events:none}#baBar>*{pointer-events:auto}
#baUi .tl{width:72px;height:72px;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:14px}#baUi .tl[aria-pressed=true]{background:#f0a83c;color:#1c1712;border-color:#1c1712}
#baUi #baGo{margin-left:auto;min-width:120px;height:72px;font-size:18px;font-weight:700;background:#f0a83c;color:#1c1712;border-color:#1c1712}#baUi.look .tl{display:none}
#baH{position:absolute;display:none;flex-direction:column;align-items:center;gap:6px}#baH b{font-size:15px;background:#1c1916;padding:4px 8px;white-space:nowrap}
#baPick{position:absolute;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:calc(max(10px,env(safe-area-inset-bottom)) + 82px);display:none;gap:8px;overflow-x:auto;touch-action:pan-x;padding-bottom:4px}#baUi #baPick button{flex:none;width:118px;height:118px;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:14px;line-height:1.25;touch-action:pan-x}#baPick canvas,#baPick img{width:100px;height:62px;object-fit:contain;pointer-events:none}#baUi #baPick [aria-pressed=true]{background:#f0a83c;color:#1c1712;border-color:#1c1712}#baPick span{max-width:108px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#baMs{position:absolute;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);padding:8px 14px;font-size:16px;background:#1c1916;white-space:nowrap;pointer-events:none}#baMs:empty{display:none}
@media(max-width:600px){#baUi .tl{width:54px;height:64px;font-size:12px}#baUi #baGo{min-width:76px;height:64px;font-size:16px}#baBar{gap:5px}#baMs{top:70px}}`));
 const ui=mk('div','baUi'),cvs=mk('canvas','baCv'),back=mk('button','baBack','戻る'),bar=mk('div','baBar'),go=mk('button','baGo'),ms=mk('div','baMs'),hb=mk('div','baH','<button data-h="1" aria-label="高くする">▲</button><b></b><button data-h="-1" aria-label="低くする">▼</button>');
 for(const[k,n]of[['area','敷地'],['house','建物'],['road','道']]){const b=mk('button',null,ico(IC[k])+n);b.className='tl';b.dataset.t=k;bar.appendChild(b);}
 for(const[k,n]of[['undo','もどす'],['del','消す']]){const b=mk('button',null,ico(IC[k],28)+n);b.className='tl';b.dataset.a=k;bar.appendChild(b);}
 bar.appendChild(go);const pk=mk('div','baPick');ui.append(cvs,ms,hb,back,pk,bar);document.body.appendChild(ui);
 /* ---- カメラ：見えている世界は車両の向きに回っているので、行き来の式をそろえる ---- */
 const toL=(x,z)=>{const c=Math.cos(VEH.h),s=Math.sin(VEH.h);return[c*x+s*z,-s*x+c*z];},toW=(x,z)=>{const c=Math.cos(VEH.h),s=Math.sin(VEH.h);return[c*x-s*z,s*x+c*z];};
 {const s0=setupCam;setupCam=function(){if(!BU.on||!DRIVE.on)return s0();const C=BU.cam,cp=Math.cos(C.p),f=toL(-Math.sin(C.yaw)*cp,-Math.cos(C.yaw)*cp),g=C.y==null?VEH.y:C.y,q=toL(C.x-VEH.x,C.z-VEH.z);FW=[f[0],-Math.sin(C.p),f[1]];eye=[q[0]-FW[0]*C.d,g-VEH.y-FW[1]*C.d,q[1]-FW[2]*C.d];cam.dist=C.d;
   RT=norm([-FW[2],0,FW[0]]);UP=[RT[1]*FW[2]-RT[2]*FW[1],RT[2]*FW[0]-RT[0]*FW[2],RT[0]*FW[1]-RT[1]*FW[0]];focal=Math.max(CH,CW*.62)*TN.camZ;SCX=0;};}
 {const l0=ldLight;ldLight=function(){const r=l0.apply(this,arguments);if(BU.on)LAND.air[0]*=1+clamp((BU.cam.d-100)/160,0,40);return r;};}
 const scr=(x,z,y)=>{const q=toL(x-VEH.x,z-VEH.z),p=projPt([q[0],(y==null?groundH(x,z):y)-VEH.y,q[1]]);if(!p)return null;const k=cv.getBoundingClientRect();return[p[0]*k.width/CW+k.left,p[1]*k.height/CH+k.top];};
 function hit(X,Y){const k=cv.getBoundingClientRect(),a=((X-k.left)*CW/k.width-CW/2+SCX)/focal,b=-((Y-k.top)*CH/k.height-CH/2)/focal,D=[0,1,2].map(i=>FW[i]+RT[i]*a+UP[i]*b),o=toW(eye[0],eye[2]),d=toW(D[0],D[2]),O=[o[0]+VEH.x,eye[1]+VEH.y,o[1]+VEH.z];if(D[1]>-.02)return null;let t=(groundH(BU.cam.x,BU.cam.z)-O[1])/D[1];for(let i=0;i<9;i++)t=(groundH(O[0]+d[0]*t,O[2]+d[1]*t)-O[1])/D[1];return t>0&&t<9000?[O[0]+d[0]*t,O[2]+d[1]*t]:null;}
 /* ---- 開く・閉じる ---- */
 const free=()=>DRIVE.on&&!BU.on&&!TC.on&&!CB.on&&!CITYUI.open&&!NEWGAME&&Math.abs(VEH.v||0)<.5;
 const baseAt=()=>BA.L.find(b=>Math.hypot(b.x-VEH.x,b.z-VEH.z)<BA.reach);
 function open(){if(!free())return;BU.on=true;VEH.v=0;driving=false;DPAD.clear();document.body.classList.add('basing');ui.style.display='block';BU.hist=[];BU.D=[];BU.sel=BU.line=null;const b=baseAt(),yw=cam.yaw-VEH.h,C=BU.cam;Object.assign(C,{x:VEH.x,z:VEH.z,y:groundH(VEH.x,VEH.z),yaw:yw,p:.75,d:60});
  if(b)draw(b);else{const f=fwdW(),r=Math.max(L,W)/2+34;BU.step='look';BU.x=VEH.x+f[0]*r;BU.z=VEH.z+f[1]*r;near();BU.S=baSites(BU.x,BU.z);BU.to={d:Math.min(8000,3300*Math.max(1,CH/CW)),p:1.2,x:BU.x,z:BU.z};}paint();}
 // 旗の場所がだめなら、近くの良い所をさがす
 function near(){BU.why=baWhy(BU.x,BU.z);if(!BU.why)return;for(let i=1;i<160;i++){const r=14*Math.sqrt(i),a=i*2.39996,x=VEH.x+Math.cos(a)*r,z=VEH.z+Math.sin(a)*r;if(!baWhy(x,z)){BU.x=x;BU.z=z;BU.why='';return;}}}
 function draw(b){BU.step='draw';BU.b=b;BU.tool=b.A.length?'house':'area';BU.to={d:190*Math.max(1,.8*CH/CW),p:1.08,x:b.x,z:b.z};BU.S=[];paint();}
 function close(){BU.on=false;BU.b=null;BU.D=[];BU.line=null;document.body.classList.remove('basing');ui.style.display='none';P.clear();setDriveCam();LAND.dirty=1;}
 /* ---- 引いた線を形にする ---- */
 const cen=P=>{let x=0,z=0;for(const p of P){x+=p[0];z+=p[1];}return[x/P.length,z/P.length];};
 const simp=(P,e)=>{if(P.length<3)return P;const a=P[0],b=P[P.length-1],ex=b[0]-a[0],ez=b[1]-a[1],l=Math.hypot(ex,ez);let m=0,k=0;for(let i=1;i<P.length-1;i++){const d=l<1e-6?Math.hypot(P[i][0]-a[0],P[i][1]-a[1]):Math.abs((P[i][0]-a[0])*ez-(P[i][1]-a[1])*ex)/l;if(d>m){m=d;k=i;}}return m<e?[a,b]:simp(P.slice(0,k+1),e).slice(0,-1).concat(simp(P.slice(k),e));};
 const areaOf=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return Math.abs(a/2);};
 // いま見せている形での高さ（まだならしていない線も数える）
 const planH=(x,z,skip)=>{let h=baRaw(x,z);for(const b of BA.L)if(b!==BU.b&&Math.abs(b.x-x)<420&&Math.abs(b.z-z)<420)for(const s of b.A)h=baShape(s,x,z,h);const L=(BU.b?BU.b.A:[]).concat(BU.D);for(const k of['area','road'])for(const s of L)if(s.k===k&&s!==skip)h=baShape(s,x,z,h);return h;};
 function mean(P){const b=[1e9,1e9,-1e9,-1e9];for(const p of P){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1]);}let s=0,n=0;const S=Math.max(1.5,(b[2]-b[0])/24);for(let x=b[0];x<=b[2];x+=S)for(let z=b[1];z<=b[3];z+=S)if(baSd(P,x,z)<0){s+=planH(x,z);n++;}return n?s/n:planH(...cen(P));}
 function shape(P,tool){if(P.length<3)return'短すぎます';let len=0;for(let i=1;i<P.length;i++)len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(len<8)return'短すぎます';
  if(P.some(p=>Math.hypot(p[0]-BU.b.x,p[1]-BU.b.z)>BA.reach))return'旗から離れすぎです';
  if(tool!=='road'&&P.some(p=>MAP.sites.some(s=>s.kind!=='wreck'&&Math.hypot(s.x-p[0],s.z-p[1])<s.r)))return'資源の場所にかかっています';
  if(tool==='road'){const Q=simp(P,1.6),n=[];for(let i=0;i<Q.length;i++)n.push([Q[i][0],Q[i][1],planH(Q[i][0],Q[i][1])]);let l=0;const D=[0];for(let i=1;i<n.length;i++)D.push(l+=Math.hypot(n[i][0]-n[i-1][0],n[i][1]-n[i-1][1]));const h0=n[0][2],h1=n[n.length-1][2];n.forEach((p,i)=>p[2]=h0+(h1-h0)*D[i]/l);if(Math.abs(h1-h0)/l>.3)return'坂が急すぎます。遠回りの線にします';return{k:'road',P:n,w:3.5};}
  if(Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])>len*.35)return'線の終わりを、始まりへつなげます';
  if(tool==='house'){let best=null;for(let a=0;a<90;a+=2){const t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of P){const u=p[0]*c+p[1]*s,v=-p[0]*s+p[1]*c;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);}const A=(u1-u0)*(v1-v0);if(!best||A<best.A)best={A,t,c,s,u:(u0+u1)/2,v:(v0+v1)/2,l:u1-u0,w:v1-v0};}
   const r=v=>clamp(Math.round(v),4,16);return{k:'house',x:best.u*best.c-best.v*best.s,z:best.u*best.s+best.v*best.c,a:best.t,l:r(best.l),w:r(best.w)};}
  let Q=simp(P.concat([P[0]]),2.2).slice(0,-1);if(Q.length<3||areaOf(Q)<40)return'せますぎます';if(areaOf(Q)>9000)return'広すぎます';return{k:'area',P:Q.map(p=>[p[0],p[1]]),h:Math.round(mean(Q)*4)/4};}
 const corners=s=>{const c=Math.cos(s.a),n=Math.sin(s.a);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const u=i*s.l/2,v=j*s.w/2;return[s.x+u*c-v*n,s.z+u*n+v*c];});};
 const inside=(s,x,z)=>s.k==='area'?baSd(s.P,x,z)<0:s.k==='road'?baRd(s,x,z)[0]<1:baSd(corners(s),x,z)<0;
 // 切る土・盛る土の量と、色を付けるます目
 function measure(){BU.vol=null;const A=BU.D.filter(s=>s.k!=='house');if(!A.length)return;const b=[1e9,1e9,-1e9,-1e9];for(const s of A){const q=baBB(s);b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]);b[2]=Math.max(b[2],q[2]);b[3]=Math.max(b[3],q[3]);}const S=Math.max(3,Math.max(b[2]-b[0],b[3]-b[1])/70),C=[];let cut=0,fill=0;for(let x=b[0];x<b[2];x+=S)for(let z=b[1];z<b[3];z+=S){const g=groundH(x,z),h=planH(x,z),d=h-g;if(Math.abs(d)<.15)continue;if(d<0)cut-=d*S*S;else fill+=d*S*S;C.push([x,z,d,h]);}BU.vol={S,C,cut,fill};}
 const push=()=>{BU.hist.push(JSON.stringify([BU.b.A,BU.D,BU.b.st||0,INV.mat||0],(k,v)=>k==='bb'?undefined:v));if(BU.hist.length>40)BU.hist.shift();};
 function apply(){for(const s of BU.D.concat(canFeed()?[BU.sel]:[]))if(s.k==='house'){const w=s.b?badH(s):'';if(w){BU.sel=s;paint();return say(w);}}
  if(!BU.D.length){if(!canFeed())return;push();const s=BU.sel;s.b=bahCopy(s.b);baFeed(BU.b,s);s.p=s.p||.001;baSave();paint();return;}
  push();const ear=BU.D.some(s=>s.k!=='house');if(!ear)for(const s of BU.D)if(s.b){s.b=bahCopy(s.b);baFeed(BU.b,s);if(s.m>0)s.p=.001;}const q=[1e9,1e9,-1e9,-1e9];for(const s of BU.D){if(s.k!=='house'){const b=baBB(s);q[0]=Math.min(q[0],b[0]);q[1]=Math.min(q[1],b[1]);q[2]=Math.max(q[2],b[2]);q[3]=Math.max(q[3],b[3]);}BU.b.A.push(s);}const nx=BU.D.find(s=>s.k==='house'&&(!s.b||(s.m||0)<bahNeed(s.b)));BU.D=[];BU.sel=nx||null;if(!BA.L.includes(BU.b))BA.L.push(BU.b);baSave();if(q[0]<1e8)redo(q);measure();paint();}
 function redo(q){baRedraw(q);VEH.y=groundH(VEH.x,VEH.z);}
 function undo(){const j=BU.hist.pop();if(!j)return;const all=BU.b.A.slice(),[A,D,st,im]=JSON.parse(j);BU.b.A=A;BU.b.st=st;if(im!==(INV.mat||0)){INV.mat=im;saveInv();}BU.D=D;BU.sel=null;const q=[1e9,1e9,-1e9,-1e9];if(JSON.stringify(A)!==JSON.stringify(all,(k,v)=>k==='bb'?undefined:v)){for(const s of all)if(s.k!=='house'){const b=baBB(s);q[0]=Math.min(q[0],b[0]);q[1]=Math.min(q[1],b[1]);q[2]=Math.max(q[2],b[2]);q[3]=Math.max(q[3],b[3]);}if(!A.length)BA.L=BA.L.filter(b=>b!==BU.b);baSave();if(q[0]<1e8)redo(q);}measure();paint();}
 function del(){const s=BU.sel;if(!s)return;push();const i=BU.D.indexOf(s);if(i>=0)BU.D.splice(i,1);else{if(s.m>0)BU.b.st=(BU.b.st||0)+s.m*(s.p>.002?PX.base.back:1);BU.b.A=BU.b.A.filter(o=>o!==s);if(!BU.b.A.length)BA.L=BA.L.filter(b=>b!==BU.b);baSave();if(s.k!=='house')redo(baBB(s));}BU.sel=null;measure();paint();}
 /* ---- ボタン ---- */
 let mt=0;const say=t=>{ms.textContent=t;clearTimeout(mt);mt=setTimeout(()=>{ms.textContent='';},2600);};
 /* ---- 建物の枠を選んでいる間は、建てる物の列を出す ---- */
 let pkKey='';
 const hSel=()=>BU.step==='draw'&&BU.sel&&BU.sel.k==='house'&&!(BU.sel.p>0||BU.sel.m>0)?BU.sel:null;
 function picks(){const s=hSel();pk.style.display=s?'flex':'none';if(!s)return;const L=bahAll(),key=L.join();if(key!==pkKey){pkKey=key;pk.innerHTML='';const r=mk('button',null,ico('<path d="M24 7A17 17 0 1 1 8 18L3 17L11 6L17 18L13 19A12 12 0 1 0 24 12Z"/>',46)+'<span>向きを変える</span>');r.dataset.rot=1;pk.appendChild(r);for(const id of L){const B=bahOf(id),b=mk('button');b.dataset.b=id;if(B.r.img&&/^data:image\//.test(B.r.img)){const i=mk('img');i.src=B.r.img;i.alt='';b.appendChild(i);}else{const c=mk('canvas');c.width=200;c.height=124;b.appendChild(c);requestAnimationFrame(()=>bahPic(id,c));}const n=mk('span');n.textContent=B.r.name;b.append(n,mk('span',null,'建材 '+bahNeed(id)+'t'));pk.appendChild(b);}}
  for(const b of pk.querySelectorAll('[data-b]'))b.setAttribute('aria-pressed',b.dataset.b===s.b);}
 pk.onclick=e=>{const b=e.target.closest('button'),s=hSel();if(!b||!s)return;push();if(b.dataset.rot)s.a+=Math.PI/2;else{const B=bahOf(b.dataset.b),r=B.r.box,l=Math.max(B.r.L,(r[3]-r[0])*.96),w=Math.max(B.r.W,(r[5]-r[2])*.96);if(!s.b&&(s.l>s.w)!==(l>w)&&Math.abs(s.l-s.w)>1)s.a+=Math.PI/2;s.b=b.dataset.b;s.l=Math.round(l*2)/2;s.w=Math.round(w*2)/2;if(BU.b.A.includes(s))baSave();}paint();};
 // 建物の場所として良いか
 function badH(s){if(BU.b.A.concat(BU.D).some(o=>o!==s&&o.k==='house'&&mtHitR(baRect(o,-.1),baRect(s,-.1))))return'ほかの建物に当たります';if(BU.b.A.concat(BU.D).some(o=>o.k==='road'&&corners(s).concat([[s.x,s.z]]).some(c=>baRd(o,c[0],c[1])[0]<0)))return'道をふさいでいます';if(mtIn(baRect(s),VEH.x,VEH.z,vehHalf()[1]+.5))return'車両と重なっています';const g=baSeat(s);return g[0]-g[1]>2?'先に地面をならします':'';}
 const canFeed=()=>{const s=BU.sel;return s&&s.k==='house'&&s.b&&BU.b.A.includes(s)&&(s.m||0)<bahNeed(s.b)-1e-6&&baHaul(BU.b)>1e-6;};
 function paint(){picks();ui.classList.toggle('look',BU.step==='look');go.textContent=BU.step==='look'?'ここにする':BU.D.some(s=>s.k!=='house')?'ならす':'建てる';go.disabled=BU.step==='look'?!!BU.why:!(BU.D.length||canFeed());for(const b of bar.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',b.dataset.t===BU.tool);bar.querySelector('[data-a=undo]').disabled=!BU.hist.length;bar.querySelector('[data-a=del]').disabled=!BU.sel;}
 back.onclick=()=>{if(BU.D.length&&BU.step==='draw'&&!BU.lv){BU.lv=1;say('ならしていない線は消えます。もう一度押すと戻ります');setTimeout(()=>{BU.lv=0;},3000);return;}BU.lv=0;close();};
 bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t){BU.tool=b.dataset.t;BU.sel=null;}else if(b.dataset.a==='undo')undo();else if(b.dataset.a==='del')del();else if(BU.step==='look'){if(BA.L.length>=BA.max)return say(`基地は${BA.max}つまでです`);draw({id:'b'+Date.now().toString(36),x:BU.x,z:BU.z,A:[]});}else apply();paint();};
 hb.onclick=e=>{const b=e.target.closest('button'),s=BU.sel;if(!b||!s||s.k!=='area'||!BU.D.includes(s))return;push();s.h+=b.dataset.h*.5;measure();paint();};
 /* ---- 指とマウス ---- */
 const P=new Map();let pin=null,flag=null;
 const lim=()=>{const C=BU.cam,r=BU.step==='look'?BA.R:BA.reach,x0=VEH.x,z0=VEH.z,d=Math.hypot(C.x-x0,C.z-z0);if(d>r){C.x=x0+(C.x-x0)/d*r;C.z=z0+(C.z-z0)/d*r;}C.d=clamp(C.d,BU.step==='look'?120:40,BU.step==='look'?9000:900);};
 const pan=(a,b)=>{const u=hit(...a),v=hit(...b);if(u&&v){BU.cam.x+=u[0]-v[0];BU.cam.z+=u[1]-v[1];lim();}};
 ui.addEventListener('contextmenu',e=>e.preventDefault());ui.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();BU.to=null;BU.cam.d*=Math.exp(clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0016);lim();},{passive:false});
 cvs.addEventListener('pointerdown',e=>{e.preventDefault();try{cvs.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,[e.clientX,e.clientY]);BU.to=null;if(P.size>1){BU.line=null;flag=null;pin=null;return;}const w=hit(e.clientX,e.clientY);if(!w)return;if(e.button){flag='pan';return;}
  if(BU.step==='look'){const s=scr(BU.x,BU.z);flag=s&&Math.hypot(s[0]-e.clientX,s[1]-24-e.clientY)<44?'flag':'pan';return;}flag='line';BU.line=[w];BU.l0=[e.clientX,e.clientY];});
 cvs.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const o=[p[0],p[1]];p[0]=e.clientX;p[1]=e.clientY;
  if(P.size>1){const[a,b]=[...P.values()],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.max(30,Math.hypot(a[0]-b[0],a[1]-b[1]));if(pin){pan(pin.m,m);BU.cam.d*=pin.d/d;lim();}pin={m,d};return;}
  if(flag==='pan')pan(o,p);else if(flag==='flag'){const w=hit(p[0],p[1]+24);if(w){const d=Math.hypot(w[0]-VEH.x,w[1]-VEH.z),k=Math.min(1,BA.reach/d);BU.x=VEH.x+(w[0]-VEH.x)*k;BU.z=VEH.z+(w[1]-VEH.z)*k;BU.why=baWhy(BU.x,BU.z);BU.S=baSites(BU.x,BU.z);paint();}}
  else if(flag==='line'&&BU.line){const w=hit(p[0],p[1]),l=BU.line[BU.line.length-1];if(w&&Math.hypot(w[0]-l[0],w[1]-l[1])>BU.cam.d*.004)BU.line.push(w);}});
 const up=e=>{if(!P.delete(e.pointerId))return;pin=null;const ln=BU.line,tap=BU.l0&&Math.hypot(e.clientX-BU.l0[0],e.clientY-BU.l0[1])<8&&ln&&ln.length<5;BU.line=null;if(P.size||flag!=='line'||!ln||e.type!=='pointerup'){if(!P.size)flag=null;return;}flag=null;
  if(tap){const w=ln[0];BU.sel=BU.D.concat(BU.b.A).sort((a,b)=>(b.k==='house')-(a.k==='house')).find(s=>inside(s,w[0],w[1]))||null;return paint();}
  const s=shape(ln,BU.tool);if(typeof s==='string')return say(s);push();BU.D.push(s);BU.sel=s;measure();paint();};
 cvs.addEventListener('pointerup',up);cvs.addEventListener('pointercancel',up);
 addEventListener('keydown',e=>{if(!BU.on)return;if(e.code==='Escape')back.click();else if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ')undo();else if(e.code==='Delete')del();else return;e.preventDefault();e.stopImmediatePropagation();},true);
 // この画面の間は、車両を動かさない
 {const u0=driveUpdate;driveUpdate=function(dt){if(BU.on){VEH.v=0;return;}return u0.apply(this,arguments);};}
 {const s0=stopDrive;stopDrive=function(){if(BU.on)close();return s0.apply(this,arguments);};}
 /* ---- 地面の上に描く ---- */
 function lineOn(g,Q,shut,hf){g.beginPath();let on=false;const n=Q.length;for(let i=0;i<n-(shut?0:1);i++){const a=Q[i],b=Q[(i+1)%n],m=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(BU.cam.d*.03)));for(let k=i?1:0;k<=m;k++){const x=a[0]+(b[0]-a[0])*k/m,z=a[1]+(b[1]-a[1])*k/m,p=scr(x,z,hf?hf(x,z):null);if(!p){on=false;continue;}if(on)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);on=true;}}}
 const ink=(g,w,c)=>{g.lineJoin=g.lineCap='round';g.setLineDash(ink.d||[]);g.strokeStyle='#1c1712';g.lineWidth=w+4;g.stroke();g.strokeStyle=c;g.lineWidth=w;g.stroke();g.setLineDash([]);};
 const text=(g,t,x,y,s)=>{g.font=`700 ${s||15}px -apple-system,"Hiragino Sans","Noto Sans JP",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#1c1712';g.strokeText(t,x,y);g.fillStyle='#f4ead6';g.fillText(t,x,y);};
 const IP=new Map(),ip=k=>{let p=IP.get(k);if(!p){p=new Path2D((k==='flag'?FLAG:RI[k]).match(/d="([^"]+)"/)[1]);IP.set(k,p);}return p;};
 function over(){const D=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;if(cvs.width!==Math.round(w*D)||cvs.height!==Math.round(h*D)){cvs.width=Math.round(w*D);cvs.height=Math.round(h*D);}const g=cvs.getContext('2d');g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h);hb.style.display='none';
  if(BU.step==='look'){const C=[];for(let i=0;i<72;i++){const a=i/36*Math.PI;C.push([BU.x+Math.cos(a)*BA.R,BU.z+Math.sin(a)*BA.R]);}ink.d=[16,12];lineOn(g,C,true);ink(g,3,'#f4ead6');ink.d=null;
   // 近くにかたまった同じ資源は、1つの印にまとめる
   const M=[];for(const s of BU.S){const p=scr(s.x,s.z);if(!p||p[0]<0||p[0]>w||p[1]<0||p[1]>h)continue;const q=M.find(q=>q.r===s.res&&Math.hypot(q.p[0]-p[0],q.p[1]-p[1])<46);if(q)q.n++;else M.push({r:s.res,p,n:1});}
   for(const q of M){const[x,y]=q.p;g.beginPath();g.arc(x,y,19,0,7);g.fillStyle='#f4ead6';g.fill();g.lineWidth=3.5;g.strokeStyle='#1c1712';g.stroke();g.save();g.translate(x-12,y-12);g.scale(.5,.5);g.fillStyle='#1c1712';g.fill(ip(RI[q.r]?q.r:'ore'),'evenodd');g.restore();text(g,RES[q.r].name+(q.n>1?' '+q.n:''),x,y+32,14);}
   const v=scr(VEH.x,VEH.z);if(v&&BU.cam.d>500){g.beginPath();g.arc(v[0],v[1],6,0,7);g.fillStyle='#1c1712';g.fill();g.lineWidth=2;g.strokeStyle='#f4ead6';g.stroke();}}
  else{const V=BU.vol;if(V){const m=[V.S*.36,V.S*.36];for(const[x,z,d,y]of V.C){const a=scr(x-m[0],z-(d>0?-1:1)*m[1],Math.max(y,groundH(x,z))),b=scr(x+m[0],z+(d>0?-1:1)*m[1],Math.max(y,groundH(x,z)));if(!a||!b)continue;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineWidth=clamp(1.5+Math.abs(d)*.7,1.5,5);g.strokeStyle=d>0?'rgba(70,150,220,.85)':'rgba(214,72,40,.85)';g.stroke();}}
   for(const s of BU.b.A.concat(BU.D)){const nw=BU.D.includes(s),on=s===BU.sel,c=on?'#f0a83c':'#f4ead6',lw=on?5:3;if(!nw&&!on&&(s.k==='road'||s.p>=1))continue;ink.d=nw?null:[2,10];const hf=nw&&s.k!=='house'?(x,z)=>planH(x,z):null;
    if(s.k==='road'){lineOn(g,s.P,false,hf);ink(g,lw+3,c);}else{lineOn(g,s.k==='house'?corners(s):s.P,true,s.k==='house'?planH:hf);if(s.k==='house'){if(!s.b){g.fillStyle='rgba(244,234,214,.28)';g.fill();}ink.d=null;}ink(g,lw,c);}
    ink.d=null;if(s.k==='house'){const p=scr(s.x,s.z,planH(s.x,s.z));if(p){const n=s.b?bahNeed(s.b):0;if(!s.b)text(g,s.l+'×'+s.w,p[0],p[1],15);else if((s.p||0)<1)text(g,(s.m||0)<n-1e-6?`建材 ${Math.round((s.m||0)*10)/10}／${n}t`:`${Math.floor((s.p||0)*100)}%`,p[0],p[1],15);}}}
   if(BU.line&&BU.line.length>1){lineOn(g,BU.line,false);ink(g,4,'#f0a83c');}
   const s=BU.sel;if(s&&s.k==='area'&&BU.D.includes(s)){const c=cen(s.P),p=scr(c[0],c[1],s.h),d=s.h-mean0(s);if(p){hb.style.display='flex';hb.children[1].textContent=Math.abs(d)<.13?'土の出入りなし':(d>0?'盛る +':'切る ')+d.toFixed(1)+'m';hb.style.left=clamp(p[0]-hb.offsetWidth/2,8,w-hb.offsetWidth-8)+'px';hb.style.top=clamp(p[1]-hb.offsetHeight/2,70,h-hb.offsetHeight-96)+'px';}}
   if(V&&!ms.textContent)text(g,`切る ${Math.round(V.cut)}m³　盛る ${Math.round(V.fill)}m³`,w/2,innerWidth<=600?86:32,16);}
  const b=BU.step==='look'?BU:BU.b,p=scr(b.x,b.z);if(p){g.save();g.translate(p[0]-14,p[1]-45);g.lineWidth=5;g.strokeStyle='#1c1712';g.lineJoin='round';g.stroke(ip('flag'));g.fillStyle=BU.step==='look'&&BU.why?'#d64828':'#f0a83c';g.fill(ip('flag'));g.restore();if(BU.step==='look'&&BU.why)text(g,BU.why,p[0],p[1]+20,16);}}
 const mean0=s=>{const k=s.P.length+'|'+s.P[0][0]+'|'+(BU.b.A.length);if(s.mk!==k){Object.defineProperty(s,'mk',{value:k,configurable:true,writable:true});const D=BU.D;BU.D=D.slice(0,D.indexOf(s));Object.defineProperty(s,'mv',{value:mean(s.P),configurable:true,writable:true});BU.D=D;}return s.mv;};
 // 旗の印（止まったとき、車両の横に出る）
 const fb=mk('button','baFlag',`<svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#f4ead6" stroke="#1c1712" stroke-width="4"/><g transform="translate(9 7) scale(.92)">${FLAG}</g></svg>`);fb.type='button';fb.style.display='none';fb.setAttribute('aria-label','ここに基地を作る');fb.onclick=e=>{e.stopPropagation();open();};document.body.appendChild(fb);
 function mark(){const s=free()&&(baseAt()||(BA.L.length<BA.max&&!cityAt(VEH.x,VEH.z)&&!['街に近すぎます','不可侵地域です','山が近すぎます'].includes(baWhy(VEH.x,VEH.z))));fb.style.display=s?'':'none';if(!s)return;const V=omkVeh(),k=cv.getBoundingClientRect(),sx=k.width/CW,sy=k.height/CH;let x=V[0]*sx+k.left-44,y=(V[1]*.35+V[3]*.65)*sy+k.top;if(x<44)x=Math.min(innerWidth-44,V[2]*sx+k.left+44);x=clamp(x,44,innerWidth-44);y=clamp(y,110,innerHeight-110);
  for(const id of['omPin','smMark','dpad','minimap','bDriveCam','bCamV','bSky']){const e=$(id),r=e&&e.getBoundingClientRect();if(r&&r.width&&x+36>r.left&&x-36<r.right&&y+36>r.top&&y-36<r.bottom)y=r.top-40>110?r.top-40:r.bottom+40;}fb.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;}
 let mkT=0;
 {const o0=drawOverlay;drawOverlay=function(){if(BU.on)return over();const r=o0.apply(this,arguments);if((mkT=(mkT+1)%4)===0||fb.style.display!=='none')mark();return r;};}
 {const f0=frame;frame=function(dt){if(BU.on){const C=BU.cam,t=BU.to,k=1-Math.exp(-Math.min(.05,dt||.016)*4.5);if(t){let r=false;for(const n of['x','z','p'])if(t[n]!=null){C[n]+=(t[n]-C[n])*k;if(Math.abs(t[n]-C[n])>.01)r=true;}C.d*=Math.exp(Math.log(t.d/C.d)*k);if(Math.abs(t.d/C.d-1)>.002)r=true;if(!r)BU.to=null;}C.y=(C.y==null?groundH(C.x,C.z):C.y+(groundH(C.x,C.z)-C.y)*k);}return f0.apply(this,arguments);};}
 Object.assign(BU,{open,close,draw,scr,hit,shape,apply,undo,measure,paint,planH});
})();
