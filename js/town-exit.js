'use strict';
/* ==== 街を出る所を選ぶ（作者の指示 2026-12-31「出るときは街のどの門から出るか、門がなければどの端道から出るか選べるようにする」。画面は案1「街の地図で、門を押す」） ====
   townExits(c)＝その街の出口の並び [{x,z, W:外へ向かう道の点（約10mおき）, g:門なら1, n:名前（北の門・東の道）, to:[行き先の街]}]
   出口は、街道が街の範囲（js/town-area.js の twaIn）を出る所を探して決めるので、街道や街を動かすと一緒に動く。街道のつながらない街は TEXD に書く。TEXG＝門のある街（ない街は「道」と呼ぶ）
   「出発する」→ CITYUI.page='exit' の地図 → 門の札を押すと、門のすぐ外の道の上へ、外を向けて車両を置いて出発する */
const TEXG=new Set(['ハルシャ','塩湖のケル','鉄塔市ヴァラ','南の検問所','クラーゾ','ルーメ','ルディナ','サッリ','ドゥルガル','ウリガリ','カンダラ','ビダラ','チャルカム']);
const TEXD={'ルディナ':()=>texLn(RNT.RD.map(q=>[q[0],q[1]])),'ドゥルガル':c=>{const P=blWay().map(q=>picW(c,q[0],q[1])).reverse(),i=P.findIndex(q=>Math.hypot(q[0]-c.x,q[1]-c.z)>TWA[c.name][0]+70);return texLn(P.slice(i));}/* 切り通しの先の、引き込みの道の途中へ */};
const texLn=P=>{const W=[[P[0][0],P[0][1]]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/10));for(let k=1;k<=n;k++)W.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}return[{W:W.slice(0,26)}];};
const TEX={m:null,L:new Map()};
const texDir=a=>['東','南東','南','南西','西','北西','北','北東'][((Math.round(a/(Math.PI/4))%8)+8)%8];
function townExits(c){if(TEX.m!==MAP.roads){TEX.m=MAP.roads;TEX.L.clear();}if(TEX.L.has(c))return TEX.L.get(c);const T=TWA[c.name],R=Math.max(c.r||200,T?T[0]:0)+500,X=[],IN=(x,z)=>twaIn(c,x,z)||cityDoor(x,z)===c;
  const tn=(x,z)=>{let b=null,m=1e9;for(const q of TOWNS()){if(q===c)continue;const d=Math.hypot(q.x-x,q.z-z)-(q.r||200);if(d<m){m=d;b=q;}}return m<900?b.name:null;};
  MAP.roads.forEach((rd,ri)=>{if(!rd.length)return;const P=rd.map(s=>[s[0],s[1]]);P.push([rd[rd.length-1][2],rd[rd.length-1][3]]);
    for(const Q of[P,P.slice().reverse()]){const S=[];for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i];if(Math.min(Math.hypot(a[0]-c.x,a[1]-c.z),Math.hypot(b[0]-c.x,b[1]-c.z))>R+Math.hypot(b[0]-a[0],b[1]-a[1])){S.push(null);continue;}const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/10));for(let k=0;k<n;k++)S.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
      let was=false;for(let i=0;i<S.length;i++){const p=S[i],q=!!p&&IN(p[0],p[1]);if(was&&!q&&p){let back=false;for(let k=1;k<40&&S[i+k];k++)if(IN(S[i+k][0],S[i+k][1])){back=true;break;}if(!back){const E=Q[Q.length-1],W=[p];for(let k=1;k<26&&S[i+k];k++)W.push(S[i+k]);X.push({W,to:tn(E[0],E[1]),ri});}}was=q;}}});
  /* 街の手前で終わる街道（クラーゾの門・谷底の街）：終わりから外へ向けて */
  const NR=(x,z)=>{for(let r=60;r<=300;r+=60)for(let k=0;k<16;k++)if(IN(x+Math.cos(k*Math.PI/8)*r,z+Math.sin(k*Math.PI/8)*r))return true;return false;};
  MAP.roads.forEach((rd,ri)=>{if(!rd.length||X.some(e=>e.ri===ri))return;if(Math.hypot(rd[0][0]-rd[rd.length-1][2],rd[0][1]-rd[rd.length-1][3])<60)return;/* 輪になった道 */const P=rd.map(s=>[s[0],s[1]]);P.push([rd[rd.length-1][2],rd[rd.length-1][3]]);for(const Q of[P,P.slice().reverse()]){const p=Q[0];if(Math.hypot(p[0]-c.x,p[1]-c.z)>R||!NR(p[0],p[1])||T&&T[2]&&groundH(p[0],p[1])>=DGTH+60)continue;const W=[p];for(let i=1;i<Q.length&&W.length<26;i++){const a=Q[i-1],b=Q[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/10));for(let k=1;k<=n;k++)W.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}if(W.length<6)continue;const E=Q[Q.length-1];X.push({W,to:tn(E[0],E[1]),ri});}});
  for(const e of(TEXD[c.name]?TEXD[c.name](c):[]))X.push(e);
  const G=[];for(const e of X){const o=e.W[Math.min(5,e.W.length-1)];e.x=o[0];e.z=o[1];const g=G.find(g=>Math.hypot(g.x-e.x,g.z-e.z)<150);if(g){if(e.to&&!g.to.includes(e.to))g.to.push(e.to);}else G.push({x:e.x,z:e.z,W:e.W,to:e.to?[e.to]:[]});}
  const w=TEXG.has(c.name)?'門':'道';for(const g of G){g.g=w==='門'?1:0;g.n=texDir(Math.atan2(g.z-c.z,g.x-c.x))+'の'+w;}TEX.L.set(c,G);return G;}
// 車両を置く所：門のすぐ外の道の上で、今の車両の大きさで何にもぶつからない、いちばん街に近い所
function texSpot(e){const S={x:VEH.x,z:VEH.z,h:VEH.h},W=e.W,n=W.length;let r=null;try{for(const lv of[9,16,90]){for(let q=Math.min(4,n-2);q<n-1&&!r;q++){const p=W[q],a=W[Math.max(0,q-2)],b=W[Math.min(n-1,q+3)],h=Math.atan2(b[1]-a[1],b[0]-a[0])+(FRONT<0?Math.PI:0);
      VEH.x=p[0];VEH.z=p[1];VEH.h=h;if(hitRock(p[0],p[1],h)||faDeg(faG(p[0],p[1]))>lv)continue;const[fx,fz]=fwdW();VEH.x+=fx*3;VEH.z+=fz*3;if(mobBlock(VEH.x,VEH.z,1)||hitRock(VEH.x,VEH.z,h))continue;r={x:p[0],z:p[1],h};}if(r)break;}}finally{Object.assign(VEH,S);}return r;}
function texGo(c,e){const p=e&&texSpot(e);if(e&&!p){toast(`${e.n}の外がふさがっていて、出られません`);return;}
  if(p){Object.assign(VEH,{x:p.x,z:p.z,h:p.h,v:0,om:0,pitch:0,roll:0,tip:null,stuck:null,rb:0,rf:0,_sp:0,_sr:0,_vp:0,_vr:0});VEH.y=groundH(p.x,p.z);faReset();MOBT.grace=performance.now()+3000;recenterTerrain();if(DRIVE.on)setDriveCam();}
  closeCity();toast(e?`${c.name}の${e.n}から出発します`:`${c.name}を出発します`);}
// 街の形（真ん中から見た、街の端までの長さ）
function texShape(c){if(c===TEX.sc&&TEX.sm===MAP.roads)return TEX.sp;const T=TWA[c.name],R=Math.max(c.r||200,T?T[0]:0),P=[];for(let i=0;i<120;i++){const a=i/120*Math.PI*2,u=Math.cos(a),v=Math.sin(a);let r=R*.12;for(let q=R;q>r;q-=R/60)if(twaIn(c,c.x+u*q,c.z+v*q)){r=q;break;}P.push([c.x+u*r,c.z+v*r]);}TEX.sc=c;TEX.sm=MAP.roads;return TEX.sp=P;}
{const s=document.createElement('style');s.textContent=`#texM{position:relative;width:100%;height:100%;min-height:200px;overflow:hidden}#cityui #texM canvas{position:absolute;inset:0;width:100%;height:100%}
#cityui #texM button{position:absolute;min-width:104px;height:48px;padding:0 8px;border:2px solid var(--ac);border-radius:0;background:#1e1a16;color:var(--tx);font-family:inherit;font-size:15px;font-weight:700;line-height:1.25;white-space:nowrap}
#cityui #texM button small{display:block;font-size:13px;font-weight:400;color:var(--tx)}#cityui #texM button:active,#cityui #texM button:focus-visible{background:var(--ac);color:#2a1a08}#cityui #texM button:active small,#cityui #texM button:focus-visible small{color:#2a1a08}
#cityui .cpanel.tex .cbody{overflow-x:hidden}#cityui .cpanel.tex .cfoot button{min-height:44px}@media(max-height:480px){#cityui .cpanel.tex .cmoney{display:none}}`;document.head.appendChild(s);}
function texDraw(){const c=CITYUI.city,L=townExits(c),M=document.getElementById('texM');if(!M)return;const w=M.clientWidth,h=M.clientHeight,P=texShape(c);
  // 札の分のふちを残して、街と出口が全部入る大きさにする
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P.concat(L.map(e=>[e.x,e.z]))){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}
  const k=Math.min((w-130)/(x1-x0),(h-76)/(z1-z0)),X=x=>w/2+(x-(x0+x1)/2)*k,Y=z=>h/2+(z-(z0+z1)/2)*k;
  const cv=M.querySelector('canvas'),u=Math.min(3,window.devicePixelRatio||1);cv.width=w*u;cv.height=h*u;const g=cv.getContext('2d');g.scale(u,u);g.lineJoin=g.lineCap='round';
  g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.closePath();g.fillStyle='#4a3d2f';g.fill();g.strokeStyle='#a08a68';g.lineWidth=2;g.stroke();
  for(const[W,cl]of[[6,'#1e1814'],[3,'#fff0c8']]){g.lineWidth=W;g.strokeStyle=cl;g.beginPath();for(const r of mapRoads())for(const q of r){const a=X(q[0]),b=Y(q[1]),d=X(q[2]),e=Y(q[3]);if(Math.max(a,d)<0||Math.min(a,d)>w||Math.max(b,e)<0||Math.min(b,e)>h)continue;g.moveTo(a,b);g.lineTo(d,e);}for(const e of L)e.W.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.stroke();}
  // 札：出口の所に置き、重なったら少しずつ離す
  const B=[...M.querySelectorAll('button')].map((b,i)=>{const e=L[i],bw=b.offsetWidth,bh=b.offsetHeight,a=Math.atan2(e.z-c.z,e.x-c.x);return{b,bw,bh,ex:X(e.x),ey:Y(e.z),x:X(e.x)+Math.cos(a)*bw*.35,y:Y(e.z)+Math.sin(a)*bh*.6};}),fit=q=>{q.x=clamp(q.x,q.bw/2+1,w-q.bw/2-1);q.y=clamp(q.y,q.bh/2+1,h-q.bh/2-1);};
  B.forEach(fit);for(let t=0;t<200;t++){let mv=false;for(let i=0;i<B.length;i++)for(let j=0;j<i;j++){const p=B[i],q=B[j],ox=(p.bw+q.bw)/2+8-Math.abs(p.x-q.x),oy=(p.bh+q.bh)/2+8-Math.abs(p.y-q.y);if(ox<=0||oy<=0)continue;mv=true;const v=t<100?ox<oy:t%2,o=(v?ox:oy)/2+.5,s=(v?p.x-q.x:p.y-q.y)<0?-1:1;if(v){p.x+=s*o;q.x-=s*o;}else{p.y+=s*o;q.y-=s*o;}fit(p);fit(q);}if(!mv)break;}
  for(const q of B){q.b.style.left=q.x-q.bw/2+'px';q.b.style.top=q.y-q.bh/2+'px';g.beginPath();g.moveTo(q.ex,q.ey);g.lineTo(q.x,q.y);g.lineWidth=2;g.strokeStyle='#f0a24a';g.stroke();g.beginPath();g.arc(q.ex,q.ey,5,0,7);g.fillStyle='#f0a24a';g.fill();g.strokeStyle='#1e1814';g.stroke();}
  // 今の車両の場所（「元の場所から出る」の場所）
  const vx=X(VEH.x),vy=Y(VEH.z);if(vx>6&&vx<w-6&&vy>6&&vy<h-6){const[fx,fz]=fwdW();g.save();g.translate(vx,vy);g.rotate(Math.atan2(fz,fx));g.beginPath();g.moveTo(9,0);g.lineTo(-6,6);g.lineTo(-3,0);g.lineTo(-6,-6);g.closePath();g.lineWidth=3;g.strokeStyle='#0a280e';g.stroke();g.fillStyle='#7aff8a';g.fill();g.restore();}}
{const r0=renderCity;renderCity=function(){const c=CITYUI.city,$=i=>document.getElementById(i),pn=$('cyBody').parentElement,on=CITYUI.page==='exit';pn.classList.toggle('tex',on);
  if(!on){const r=r0.apply(this,arguments);if(CITYUI.page==='top'){const b=document.querySelector('#cyFoot [data-p="leave"]');if(b)b.onclick=()=>{if(!townExits(c).length)return texGo(c,null);CITYUI.page='exit';renderCity();};}return r;}
  const L=townExits(c);pn.classList.remove('td');$('cyTitle').textContent=c.name;$('cyDesc').textContent='どこから出ますか？ 地図の上が北です';$('cyMoney').innerHTML=`<span style="color:#7aff8a">▲</span> 今の車両の場所`;
  $('cyBody').innerHTML=`<div id="texM"><canvas aria-hidden="true"></canvas>${L.map((e,i)=>`<button type="button" data-tex="${i}">${e.n}<small>${e.to.length?e.to[0]+(e.to.length>1?'など':'')+'へ':'荒野へ'}</small></button>`).join('')}</div>`;
  $('cyFoot').innerHTML='<button data-tx="back">戻る</button><button data-tx="stay">元の場所から出る</button>';$('cyBody').scrollTop=0;
  $('cyBody').querySelectorAll('[data-tex]').forEach(b=>b.onclick=()=>texGo(c,L[+b.dataset.tex]));$('cyFoot').querySelector('[data-tx="back"]').onclick=()=>{CITYUI.page='top';renderCity();};$('cyFoot').querySelector('[data-tx="stay"]').onclick=()=>texGo(c,null);texDraw();};
 window.addEventListener('resize',()=>{if(CITYUI.open&&CITYUI.page==='exit')texDraw();});}
