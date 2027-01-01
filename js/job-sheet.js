'use strict';
/* ==== 依頼書の紙（作者の指示 2027-01-02「依頼書をもう少しデザインで実紙風にする」） ====
   ・紙は canvas に1回だけ描く（不ぞろいの縁、むら、繊維、折り目、しみ、めくれた角、びょう）。依頼ごとに少しずつ違い、同じ依頼ではいつも同じ紙になる
   ・紙は中身と一緒に動く。印刷した文字は黒茶、書き込んだ所は青黒いペンの色と手書きに近い書体
   js/job-paper.js の jpDraw が、描くたびに jsPaper を呼ぶ */
function jsPaper(sh,key){const W=Math.round(sh.offsetWidth),H=Math.round(sh.offsetHeight);if(W<60||H<60)return;let c=JSP.c;if(!c){c=JSP.c=document.createElement('canvas');c.setAttribute('aria-hidden','true');}sh.prepend(c);const k=[key,W,H].join();if(JSP.k===k)return;JSP.k=k;
  const q=Math.min(2,devicePixelRatio||1),E=10;c.width=(W+E*2)*q;c.height=(H+E*2)*q;c.style.cssText=`position:absolute;left:${-E}px;top:${-E}px;width:${W+E*2}px;height:${H+E*2}px;pointer-events:none`;
  let s=7;for(const a of String(key))s=(s*31+a.charCodeAt(0))>>>0;const R=rng(s%2147483646+1);for(let i=0;i<5;i++)R();const x=c.getContext('2d');x.scale(q,q);x.translate(E,E);
  // 縁：手で裁った紙。下の縁だけ、ちぎった跡
  const P=new Path2D(),cut=26+R()*14,ed=(ax,ay,bx,by,n,a,nx,ny)=>{let d=0;for(let i=1;i<=n;i++){d=d*.55+(R()-.5)*a;if(R()<.02)d-=a*(1+R());const t=i/n;P.lineTo(ax+(bx-ax)*t+nx*d,ay+(by-ay)*t+ny*d);}};
  P.moveTo(1,1);ed(1,1,W-1,1,W/9|0,1.1,0,1);ed(W-1,1,W-1,H-cut,H/9|0,1.2,-1,0);P.lineTo(W-cut,H-3);ed(W-cut,H-3,2,H-3,W/4|0,3.4,0,-1);ed(2,H-3,1,1,H/9|0,1.2,1,0);P.closePath();
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=9*q;x.shadowOffsetY=4*q;x.fillStyle='#d8c69c';x.fill(P);x.restore();x.save();x.clip(P);
  // むら：小さな絵を大きく引き伸ばして重ねる
  const no=(n,a,A,B)=>{const t=document.createElement('canvas'),m=Math.max(2,Math.round(n*H/W));t.width=n;t.height=m;const y=t.getContext('2d'),I=y.createImageData(n,m);for(let i=0;i<n*m;i++){const v=R(),C=v<.5?A:B;I.data.set([C[0],C[1],C[2],Math.abs(v-.5)*2*a*255],i*4);}y.putImageData(I,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(t,0,0,W,H);};
  no(6,.34,[126,88,40],[240,224,184]);no(19,.2,[120,84,40],[246,232,196]);no(90,.13,[90,62,30],[250,240,212]);no(Math.min(420,W),.13,[70,48,24],[255,248,226]);
  // 繊維と、すき込まれた粒
  for(let i=0,n=W*H/900;i<n;i++){const a=R()*6.3,l=3+R()*11,u=R()*W,v=R()*H;x.strokeStyle=R()<.5?'rgba(94,66,34,.17)':'rgba(255,248,224,.26)';x.lineWidth=.4+R()*.5;x.beginPath();x.moveTo(u,v);x.quadraticCurveTo(u+Math.cos(a)*l*.5+R()*3,v+Math.sin(a)*l*.5+R()*3,u+Math.cos(a)*l,v+Math.sin(a)*l);x.stroke();}
  for(let i=0;i<W*H/5200;i++){x.fillStyle=`rgba(72,46,20,${.12+R()*.3})`;x.beginPath();x.arc(R()*W,R()*H,.4+R()*.8,0,7);x.fill();}
  // 縁の焼け
  for(const[a,b,e,f]of[[0,0,46,0],[W,0,W-46,0],[0,0,0,46],[0,H,0,H-60]]){const g=x.createLinearGradient(a,b,e,f);g.addColorStop(0,'rgba(104,66,24,.42)');g.addColorStop(.35,'rgba(112,74,30,.15)');g.addColorStop(1,'rgba(112,74,30,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
  // 折り目：山の側が明るく、谷の側が暗い
  const fo=(p,v)=>{const g=v?x.createLinearGradient(p-16,0,p+16,0):x.createLinearGradient(0,p-16,0,p+16);[[0,'rgba(80,52,22,0)'],[.46,'rgba(80,52,22,.17)'],[.5,'rgba(60,38,16,.34)'],[.53,'rgba(255,250,230,.5)'],[.72,'rgba(255,250,230,.13)'],[1,'rgba(255,250,230,0)']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;v?x.fillRect(p-16,0,32,H):x.fillRect(0,p-16,W,32);
    for(let i=0,L=v?H:W;i<L/7;i++){const t=R()*L,o=(R()-.5)*1.6;x.fillStyle=`rgba(250,240,214,${.2+R()*.4})`;v?x.fillRect(p+o,t,.9,1+R()*5):x.fillRect(t,p+o,1+R()*5,.9);}};
  fo(H*(.34+R()*.03));fo(H*(.67+R()*.03));fo(W*(.49+R()*.03),1);
  // 飲み物の輪のしみ
  {const u=W*(.66+R()*.3),v=H*(R()<.5?.16+R()*.1:.8+R()*.08),r=34+R()*12,g=x.createRadialGradient(u,v,r*.2,u,v,r);g.addColorStop(0,'rgba(110,66,22,.05)');g.addColorStop(.86,'rgba(110,66,22,.1)');g.addColorStop(1,'rgba(110,66,22,0)');x.fillStyle=g;x.fillRect(u-r,v-r,r*2,r*2);for(let i=0;i<34;i++){const a=R()*6.3;x.strokeStyle=`rgba(98,56,18,${.06+R()*.15})`;x.lineWidth=.8+R()*2.4;x.beginPath();x.arc(u+(R()-.5)*1.5,v+(R()-.5)*1.5,r-1-R()*2,a,a+.4+R()*1.3);x.stroke();}}
  x.restore();x.strokeStyle='rgba(255,246,218,.5)';x.lineWidth=.8;x.stroke(P);
  // めくれた右下の角
  {const g=x.createLinearGradient(W-cut,H-cut,W-cut*.45,H-cut*.45);g.addColorStop(0,'#b79f70');g.addColorStop(.45,'#e9dab4');g.addColorStop(1,'#c3ac7c');x.save();x.shadowColor='rgba(40,22,8,.55)';x.shadowBlur=5*q;x.shadowOffsetX=x.shadowOffsetY=-2*q;x.fillStyle=g;x.beginPath();x.moveTo(W-1,H-cut);x.quadraticCurveTo(W-cut*.7,H-cut*.95,W-cut*.93,H-cut*.86);x.quadraticCurveTo(W-cut*.98,H-cut*.6,W-cut,H-3);x.closePath();x.fill();x.restore();}
  // 掲示板に留めていたびょう
  {const u=W/2+(R()-.5)*16,v=15;x.fillStyle='rgba(40,22,8,.42)';x.beginPath();x.ellipse(u+3,v+5,9,7,.5,0,7);x.fill();const g=x.createRadialGradient(u-3,v-3,1,u,v,8);g.addColorStop(0,'#fff0c0');g.addColorStop(.35,'#c99a45');g.addColorStop(1,'#5c3c14');x.fillStyle=g;x.beginPath();x.arc(u,v,7.5,0,7);x.fill();x.strokeStyle='#4a2f10';x.lineWidth=.8;x.stroke();}}
const JSP={c:null,k:''};
// 判のかすれ：点の抜けた型紙を1枚作って、判にかぶせる
{const c=document.createElement('canvas');c.width=c.height=110;const x=c.getContext('2d'),R=rng(4127);x.fillRect(0,0,110,110);x.globalCompositeOperation='destination-out';for(let i=0;i<620;i++){x.globalAlpha=.25+R()*.75;x.beginPath();x.arc(R()*110,R()*110,R()*R()*2.3,0,7);x.fill();}for(let i=0;i<7;i++){x.globalAlpha=.16+R()*.2;x.beginPath();x.ellipse(R()*110,R()*110,10+R()*16,5+R()*9,R()*3,0,7);x.fill();}
 const U=`url(${c.toDataURL()})`,PEN='"Klee One","Klee","UD Digi Kyokasho NP-R","UD デジタル 教科書体 NP-R","HG正楷書体-PRO","Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
 document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#jobP .pa{width:min(600px,100%);padding:10px 16px 14px;background:none;box-shadow:none;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:#8a6f48 transparent}#jobP .sh{position:relative;box-sizing:border-box;padding:34px 34px 30px}#jobP .sh>:not(canvas){position:relative}
#jobP h2{color:#2c1d10;text-shadow:.4px 0 #2c1d1066}#jobP .da{border-bottom:3px double #4a3520;color:#3a2817}#jobP .ti span{border-color:#2c1d10cc}#jobP .ti .ur{border-color:#a02a1c;transform:rotate(-3deg);background:#a02a1c14;font-weight:700}
#jobP dl{border-top:1px solid #6b5232b0}#jobP dt,#jobP dd{border-bottom:1px solid #6b523280}#jobP dt{color:#38260f;font-size:15px}#jobP dd,#jobP .sy,#jobP .by,#jobP .pr b{font-family:${PEN};color:#1d2740}#jobP dd{font-size:17px}#jobP dd small{font-family:"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif;color:#38260f}#jobP dd .ng,#jobP dd small.ng{color:#9c2318}#jobP .sy{font-size:18px}#jobP .by{font-size:15px}
#jobP .se{border-color:#a02a1c;color:#a02a1c;mix-blend-mode:multiply;opacity:.9;-webkit-mask-image:${U};mask-image:${U};-webkit-mask-size:100% 100%;mask-size:100% 100%}#jobP .se::before{content:'';position:absolute;inset:3px;border:1px solid #a02a1c;border-radius:inherit}#jobP .se{box-shadow:none}
@media(max-width:460px){#jobP .pa{padding:8px 4px 12px}#jobP .sh{padding:30px 20px 26px}}`}));}
