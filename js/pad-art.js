'use strict';
/* ==== 移動コントローラー（扇）の見た目 ====
   運転席の盤（js/cockpit.js）のくぼみに付いた、暗い板と金属の輪のまん中のボタン。上の扇＝前進（中の向きで曲がる）、下＝後退、左右＝横移動（横に歩ける脚の車両だけ）、まん中＝アクセル。
   文字も矢印も描かない（作者の指示 2026-12-23「文字の表示を消す」、2027-01-02「方向のメーターの矢印を消す」）。押している所が色で光る：前進＝橙、後退＝青、横移動＝緑。
   押す仕組みと形の寸法（FANG）は js/game.js の「移動コントローラー」。動かない線は作り置きし、変わったときだけ描き直す */
const CKPZ=.84;// 盤の中での扇の大きさ（FANG の何倍か）
const PADA={u:0,key:'',B:null,leg:null,a:0,W:0};
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const cv=document.createElement('canvas');cv.className='dpc';cv.setAttribute('aria-hidden','true');pad.prepend(cv);const g0=cv.getContext('2d');
  const{X,Y,R,r0,HB,RB,A,B,W,H}=FANG,UP=-Math.PI/2,AM='#ffc46a',BL='#9ad4ff',GR='#9be8cf',L=a=>`rgba(255,240,214,${a})`;
  const sec=(g,a,b,p,q)=>{g.beginPath();g.arc(X,Y,q,UP+a,UP+b);g.arc(X,Y,p,UP+b,UP+a,true);g.closePath();},pol=(a,q)=>[X+Math.sin(a)*q,Y-Math.cos(a)*q];
  const fill=(g,on,c)=>{const q=g.createLinearGradient(0,Y-R,0,Y+RB);q.addColorStop(0,'#4b4032');q.addColorStop(1,'#241e17');g.lineJoin='round';g.fillStyle=q;g.fill();g.lineWidth=6;g.strokeStyle='#0a0908';g.stroke();if(on){g.save();g.globalAlpha=.5;g.fillStyle=c;g.fill();g.restore();}g.lineWidth=on?2.6:1.6;g.strokeStyle=c;g.globalAlpha=on?1:.62;g.stroke();g.globalAlpha=1;};
  const sideP=(g,e)=>{const p=A+.05,q=Math.PI-B-.05;if(e>0)sec(g,p,q,r0,RB);else sec(g,-q,-p,r0,RB);};
  const backP=g=>sec(g,Math.PI-B,Math.PI+B,r0,RB);
  function rest(g){sec(g,-A,A,r0,R);fill(g,false,'#cdb88f');for(let i=-5;i<6;i++){const b=i/6*A;g.beginPath();g.moveTo(...pol(b,R-4));g.lineTo(...pol(b,R-(i%3?11:18)));g.lineWidth=i%3?1.5:2.8;g.strokeStyle=L(i%3?.6:.95);g.stroke();}
    backP(g);fill(g,false,BL);if(PADA.leg)for(const e of[-1,1]){sideP(g,e);fill(g,false,GR);}}
  function build(){const k=Math.min(3,Math.max(2,devicePixelRatio||1))*PADA.u;PADA.k=k;const e=PADA.B=document.createElement('canvas');e.width=cv.width=Math.round(W*k);e.height=cv.height=Math.round(H*k);cv.style.width=W*PADA.u+'px';cv.style.height=H*PADA.u+'px';const g=e.getContext('2d');g.scale(k,k);rest(g);PADA.key='';
    // 押せる所は、見えている形だけ（まわりは、なぞって視点を回せる）
    const o=[];for(let i=0;i<120;i++){const a=i*Math.PI/60-Math.PI,b=Math.abs(a),q=b<=A+.03?R+5:b>=Math.PI-B-.03?RB+5:PADA.leg?RB+5:HB+9,[x,y]=pol(a,q);o.push((x*PADA.u).toFixed(1)+'px '+(y*PADA.u).toFixed(1)+'px');}
    pad.querySelector('.fhit').style.clipPath=`polygon(${o.join()})`;}
  function draw(md,a,e){const g=g0,k=PADA.k;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.drawImage(PADA.B,0,0);g.setTransform(k,0,0,k,0,0);
    if(md==='go'||md==='spin'){const q=g.createRadialGradient(X,Y,r0,X,Y,R);q.addColorStop(0,'rgba(255,190,90,.85)');q.addColorStop(1,'rgba(255,150,50,.3)');g.save();sec(g,-A,A,r0+1,R-1);g.clip();sec(g,a-.17,a+.17,r0,R);g.fillStyle=q;g.fill();sec(g,a-.17,a+.17,R-7,R);g.fillStyle=AM;g.fill();g.restore();}
    else if(md==='back'){backP(g);fill(g,true,BL);g.save();backP(g);g.clip();sec(g,Math.PI-a-.15,Math.PI-a+.15,r0,RB);g.fillStyle='rgba(154,212,255,.7)';g.fill();g.restore();}
    else if(md==='side'){sideP(g,e);fill(g,true,GR);}
    // まん中：アクセル。金属の輪と、色の付いたガラスのボタン。進んでいる動きの色に光る
    const T=md==='back'?['#e6f5ff','#6fb6ea','#225a86']:md==='side'?['#e2fff5','#58c9a2','#1c6a50']:md?['#fff2cf','#ffb04a','#c26f16']:['#ffd48a','#d98a34','#7d4510'],c=(r,f)=>{g.beginPath();g.arc(X,Y,r,0,7);g.fillStyle=f;g.fill();},m=g.createLinearGradient(X-30,Y-40,X+26,Y+40),q=g.createRadialGradient(X-9,Y-13,2,X,Y,HB);
    m.addColorStop(0,'#eee7d8');m.addColorStop(.35,'#857e71');m.addColorStop(.62,'#4b463e');m.addColorStop(1,'#a39b8c');q.addColorStop(0,T[0]);q.addColorStop(.6,T[1]);q.addColorStop(1,T[2]);c(HB+9,'#0a0908');c(HB+6,m);c(HB-1,'#15120f');c(HB-3,q);
    g.beginPath();g.ellipse(X-8,Y-17,15,7,-.3,0,7);g.fillStyle='rgba(255,255,255,.3)';g.fill();if(md){g.lineWidth=2.4;g.strokeStyle='#fff6e4';g.beginPath();g.arc(X,Y,HB-3,0,7);g.stroke();}}
  let chk=0,last=0;function tick(now){requestAnimationFrame(tick);if(!DRIVE.on||pad.style.display==='none'||CITYUI.open){chk=0;return;}const dt=Math.min(.05,(now-last)/1000);last=now;
    if(now-chk>400){chk=now;const u=(parseFloat(getComputedStyle(pad).getPropertyValue('--fu'))||.9)*CKPZ,leg=pad.querySelector('[data-dp="sl"]').style.display!=='none';if(u!==PADA.u||leg!==PADA.leg||PADA.dp!==devicePixelRatio){PADA.u=u;PADA.leg=leg;PADA.dp=devicePixelRatio;PADA.W=W*u;build();}}
    const[t,s]=driveInput(),hv=(...k)=>k.some(v=>DPAD.has(v)||HELD.has(v)),q=PADA.leg?(hv('sr','strR')?1:0)-(hv('sl','strL')?1:0):0,md=t>0?'go':t<0?'back':q?'side':s?'spin':'',to=FANG.ta!=null?FANG.ta:md==='back'?s*B:s*A,e=(md==='side'?q:s)<0?-1:1;PADA.a=md!==PADA.md&&!PADA.md?to:PADA.a+(to-PADA.a)*(1-Math.exp(-dt*20));if(Math.abs(to-PADA.a)<.004)PADA.a=to;PADA.md=md;
    const key=md+e+(md?PADA.a.toFixed(3):'');if(key!==PADA.key){PADA.key=key;draw(md,PADA.a,e);}}
  afterLoad(()=>requestAnimationFrame(tick));
  const st=document.createElement('style');st.textContent=`
#dpad .dpc{position:absolute;left:calc(38px*var(--fu));top:calc(171px*var(--fu));pointer-events:none}
#dpad .fhit{position:absolute;left:calc(38px*var(--fu));top:calc(171px*var(--fu));width:calc(${W*CKPZ}px*var(--fu));height:calc(${H*CKPZ}px*var(--fu));pointer-events:auto;touch-action:none;cursor:pointer}
#dpad.shut .dpc,#dpad.shut .fhit{left:0;top:0}
#dpad [data-dp]{position:absolute;width:1px;height:1px;min-height:0;opacity:0;pointer-events:none;overflow:hidden}`;document.head.appendChild(st);})();
