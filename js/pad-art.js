'use strict';
/* ==== 移動コントローラー「光の扇」の見た目（作者が選択 2026-12-23「D1にして、コントローラーの文字の表示を消す」） ====
   線と光だけの、後ろの景色が透ける輪。上の扇＝前進（中の向きで曲がる）、下＝後退、左右＝横移動（横に歩ける脚の車両だけ）、まん中＝アクセル。
   文字は書かず、矢印と色だけで見分ける：前進＝橙、後退＝青、横移動＝緑。
   押す仕組みと形の寸法（FANG）は js/game.js の「移動コントローラー」。動かない線は作り置きし、変わったときだけ描き直す */
const PADA={u:0,key:'',B:null,leg:null,a:0,W:0};
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const cv=document.createElement('canvas');cv.className='dpc';cv.setAttribute('aria-hidden','true');pad.prepend(cv);const g0=cv.getContext('2d');
  const{X,Y,R,r0,HB,RB,A,B,W,H}=FANG,UP=-Math.PI/2,AM='#ffc46a',BL='#9ad4ff',GR='#9be8cf',L=a=>`rgba(255,240,214,${a})`,DK=a=>`rgba(24,14,8,${a})`;
  const sec=(g,a,b,p,q)=>{g.beginPath();g.arc(X,Y,q,UP+a,UP+b);g.arc(X,Y,p,UP+b,UP+a,true);g.closePath();},pol=(a,q)=>[X+Math.sin(a)*q,Y-Math.cos(a)*q];
  const line=(g,w,c)=>{g.lineJoin=g.lineCap='round';g.lineWidth=w+2;g.strokeStyle=DK(.55);g.stroke();g.lineWidth=w;g.strokeStyle=c;g.stroke();};
  const fill=(g,on,c)=>{g.fillStyle=DK(.42);g.fill();if(on){g.save();g.globalAlpha=.45;g.fillStyle=c;g.fill();g.restore();}line(g,on?2.8:2,on?c:L(.85));};
  const dart=(g,x,y,a,c,s)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,s*1.05);g.lineTo(0,-s);g.moveTo(-s*.75,-s*.25);g.lineTo(0,-s);g.lineTo(s*.75,-s*.25);line(g,3.6,c);g.restore();};
  // 横移動の印：向きを変えずに横へ動く（棒と矢印）
  const side=(g,x,y,e,c)=>{g.save();g.translate(x,y);g.scale(e*1.25,1.25);g.beginPath();g.moveTo(-10,-9);g.lineTo(-10,9);g.moveTo(-4,0);g.lineTo(11,0);g.moveTo(4,-7);g.lineTo(11,0);g.lineTo(4,7);line(g,3.2,c);g.restore();};
  const chev=(g,x,y,c)=>{for(const d of[0,10]){g.beginPath();g.moveTo(x-10,y+d-5);g.lineTo(x,y+d+3);g.lineTo(x+10,y+d-5);line(g,3.6,c);}};
  const sideP=(g,e)=>{const p=A+.05,q=Math.PI-B-.05;if(e>0)sec(g,p,q,r0,RB);else sec(g,-q,-p,r0,RB);},sideI=(g,e,c)=>side(g,...pol(e*(A+Math.PI-B)/2,(r0+RB)/2),e,c);
  const backP=g=>sec(g,Math.PI-B,Math.PI+B,r0,RB);
  function rest(g){sec(g,-A,A,r0,R);fill(g,false);for(let i=-5;i<6;i++){const b=i/6*A;g.beginPath();g.moveTo(...pol(b,R-1));g.lineTo(...pol(b,R-(i%3?8:14)));g.lineWidth=i%3?1.3:2.4;g.strokeStyle=L(i%3?.6:.95);g.stroke();}
    for(const b of[-.78,0,.78])dart(g,...pol(b,R-36),b,L(.85),9);backP(g);fill(g,false);chev(g,X,Y+(r0+RB)/2-3,BL);if(PADA.leg)for(const e of[-1,1]){sideP(g,e);fill(g,false);sideI(g,e,GR);}}
  function build(){const k=Math.min(3,Math.max(2,devicePixelRatio||1))*PADA.u;PADA.k=k;const e=PADA.B=document.createElement('canvas');e.width=cv.width=Math.round(W*k);e.height=cv.height=Math.round(H*k);cv.style.width=W*PADA.u+'px';cv.style.height=H*PADA.u+'px';const g=e.getContext('2d');g.scale(k,k);rest(g);PADA.key='';
    // 押せる所は、見えている形だけ（まわりは、なぞって視点を回せる）
    const o=[];for(let i=0;i<120;i++){const a=i*Math.PI/60-Math.PI,b=Math.abs(a),q=b<=A+.03?R+5:b>=Math.PI-B-.03?RB+5:PADA.leg?RB+5:HB+9,[x,y]=pol(a,q);o.push((x*PADA.u).toFixed(1)+'px '+(y*PADA.u).toFixed(1)+'px');}
    pad.querySelector('.fhit').style.clipPath=`polygon(${o.join()})`;}
  function draw(md,a,e){const g=g0,k=PADA.k;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.drawImage(PADA.B,0,0);g.setTransform(k,0,0,k,0,0);
    if(md==='go'||md==='spin'){const q=g.createRadialGradient(X,Y,r0,X,Y,R);q.addColorStop(0,'rgba(255,190,90,.85)');q.addColorStop(1,'rgba(255,150,50,.3)');g.save();sec(g,-A,A,r0+1,R-1);g.clip();sec(g,a-.17,a+.17,r0,R);g.fillStyle=q;g.fill();sec(g,a-.17,a+.17,R-7,R);g.fillStyle=AM;g.fill();g.restore();for(const b of[-.78,0,.78])if(Math.abs(a-b)<.36)dart(g,...pol(b,R-36),b,'#fff8e6',9);}
    else if(md==='back'){backP(g);fill(g,true,BL);g.save();backP(g);g.clip();sec(g,Math.PI-a-.15,Math.PI-a+.15,r0,RB);g.fillStyle='rgba(154,212,255,.7)';g.fill();g.restore();chev(g,X,Y+(r0+RB)/2-3,'#fff');}
    else if(md==='side'){sideP(g,e);fill(g,true,GR);sideI(g,e,'#fff');}
    // まん中：アクセル。今の動きの向きを指す
    g.beginPath();g.arc(X,Y,HB,0,7);g.fillStyle=md?{back:'rgba(60,120,170,.9)',side:'rgba(40,130,108,.9)'}[md]||'rgba(240,150,50,.9)':DK(.62);g.fill();line(g,2.6,md?'#fff1d6':AM);const c=md?'#fff6e4':AM;g.save();g.translate(X,Y);
    if(md==='spin'){g.scale(e,1);g.beginPath();g.arc(0,0,14,-2.6,1.5);g.moveTo(8,14.5);g.lineTo(-1,14);g.lineTo(3,6);line(g,4,c);}
    else{g.rotate(md==='side'?e*Math.PI/2:md==='back'?Math.PI:0);g.beginPath();if(CRAWL){/* 徐行：矢印の先に止め板 */g.moveTo(0,-7);g.lineTo(13,14);g.lineTo(-13,14);g.closePath();g.fillStyle=c;g.fill();g.beginPath();g.moveTo(-14,-15);g.lineTo(14,-15);line(g,5,c);}else{g.moveTo(0,-17);g.lineTo(16,11);g.lineTo(-16,11);g.closePath();g.fillStyle=c;g.fill();}}g.restore();}
  let chk=0,last=0;function tick(now){requestAnimationFrame(tick);if(!DRIVE.on||pad.style.display==='none'||CITYUI.open){chk=0;return;}const dt=Math.min(.05,(now-last)/1000);last=now;
    if(now-chk>400){chk=now;const u=parseFloat(getComputedStyle(pad).getPropertyValue('--fu'))||.9,leg=pad.querySelector('[data-dp="sl"]').style.display!=='none';if(u!==PADA.u||leg!==PADA.leg||PADA.dp!==devicePixelRatio){PADA.u=u;PADA.leg=leg;PADA.dp=devicePixelRatio;PADA.W=W*u;build();}}
    const[t,s]=driveInput(),hv=(...k)=>k.some(v=>DPAD.has(v)||HELD.has(v)),q=PADA.leg?(hv('sr','strR')?1:0)-(hv('sl','strL')?1:0):0,md=t>0?'go':t<0?'back':q?'side':s?'spin':'',to=FANG.ta!=null?FANG.ta:md==='back'?s*B:s*A,e=(md==='side'?q:s)<0?-1:1;PADA.a=md!==PADA.md&&!PADA.md?to:PADA.a+(to-PADA.a)*(1-Math.exp(-dt*20));if(Math.abs(to-PADA.a)<.004)PADA.a=to;PADA.md=md;
    const key=(CRAWL?'c':'')+md+e+(md?PADA.a.toFixed(3):'');if(key!==PADA.key){PADA.key=key;draw(md,PADA.a,e);}}
  afterLoad(()=>requestAnimationFrame(tick));
  const st=document.createElement('style');st.textContent=`
#dpad{--fu:.92;--gh:42px;display:block;width:calc(${W}px*var(--fu));height:calc(${H}px*var(--fu) + 6px + var(--gh));left:84px;bottom:14px;isolation:isolate;pointer-events:none}
#dpad .dpc{position:absolute;left:0;top:0;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))}
#dpad .fhit{position:absolute;left:0;top:0;width:calc(${W}px*var(--fu));height:calc(${H}px*var(--fu));pointer-events:auto;touch-action:none;cursor:pointer}
#dpad [data-dp]{position:absolute;width:1px;height:1px;min-height:0;opacity:0;pointer-events:none;overflow:hidden}
body.short #dpad{--fu:.8;left:14px;bottom:8px}
@media (max-width:560px){body.drv #dpad{--fu:.74;left:10px;bottom:12px}}`;document.head.appendChild(st);})();
