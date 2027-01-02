/* ==== 鉱脈の印（作者が選択 2026-12-24：配置案2「鉱脈そのものを押す」） ====
   止まると、鉱脈の上に印が出る。印か岩を押すと掘る・もう1度押すとやめる。中の絵は使う道具。車両の上には、箱の満ち具合が出る。
   運転中に急いで触る物なので「感覚重視」：形と位置だけで分かるようにし、飾りは付けない（決まり/UI_RULES.md）
   押すと、合う道具だけを動かす。地下・水・原油＝ドリル塔と脚、ほか＝腕と手掘り。動かす中身は「⚙ 機能」と同じ DEP */
const OMK={el:null,pin:null,box:null,st:'',at:null,hit:null,k:''};
// 道具の絵（48×48。黒い影の形だけで分かるようにする）
const OMI={
  hand:'<path d="M6 19Q24 3 42 19L39 22Q32 16 27 15.500V44H21V15.500Q16 16 9 22Z"/>',
  bucket:'<path d="M6 8L14 5L28 17L25 23ZM18 21H42L39 36Q36 43 27 43Q18 43 13 34ZM12 33L7 41L16 40ZM20 41L17 47L26 44Z"/>',
  breaker:'<path d="M15 3H33V25H29V32L26 46H22L19 32V25H15ZM10 8H13V20H10ZM35 8H38V20H35Z"/>',
  auger:'<path d="M17 3H31V13H17ZM21 13H27V17L35 20V24L27 22V26L33 28V32L27 30V34L30 36V40L26 39L24 46L21 38L16 36V32L21 34V30L14 28V24L21 26V22L13 20V16L21 18Z"/>',
  tower:'<path d="M22 2H26L36 40H42V45H27V36H21V45H6V40H12ZM21 14L20 19H28L27 14ZM18.500 25L17 31H31L29.500 25Z"/>',
  crane:'<path d="M8 44V10L40 4V10L16 15V44ZM33 10H37V22H33ZM27 22H43L39 34H31ZM4 42H24V47H4Z"/>',
  box:'<path d="M5 14H43L38 42H10ZM9 11Q15 3 22 8Q30 1 39 11Z"/>'};
const omkArm=k=>{let b=null,v=0;for(const o of items){const m=PX.mine[o.t];if(!m||o.t==='drill')continue;const r=m[k]*(PX.mineX.z[wszOf(o)-1]||1);if(r>v){v=r;b=o.t;}}return[b,v];};
const OMIC={exbucket:'bucket',gcrane:'bucket',excrusher:'breaker',exbreaker:'breaker',exdrill:'auger'};
// いまの鉱脈で、何が使えて、どうなっているか。null＝印を出さない
function omkState(){const s=SITE.cur;if(!s||SUJ&&SUJ.k!=='mine'||/* 外の人がほかの作業をしている間は出さない */!DRIVE.on||BUILDMODE||TC.on||CB.on||CITYUI.open||typeof TOUR!=='undefined'&&TOUR.on||Math.abs(VEH.v||0)>.5)return null;
  if(s.kind==='ruin'||s.kind==='wreck')return omkDig(s);
  const st=siteSt(s),k=oreKind(s),S=STATS.cargo,liq=k<0;if(st.rem<.05)return null;
  const [a,av]=liq?[null,0]:omkArm(k),dr=S.drills?liq?1:oreRate(k,false,true):0,h=liq?0:oreHand(k,s),mode=dr>0&&dr>=Math.max(av,h)?'drill':av>0||h>0?'arms':dr>0?'drill':'';
  const cap=ecHold(s.res),left=Math.max(0,capLeft(s.res)),full=left<.001,on=mode==='drill'?DEP.g.drill.on:mode==='arms'&&DEP.arms,noBox=RES[s.res].rad?S.radCap<=0:cap<=0;
  const ic=noBox||full?'box':mode==='drill'?'tower':mode==='arms'?av>=h?OMIC[a]:'hand':liq||k===2?'tower':k===1?'breaker':'bucket';
  return{s,k,liq,mode,on,full,noBox,ic,cap,used:Math.max(0,cap-left),ok:!!mode&&!full&&!noBox,u:RES[s.res].unit,
    why:noBox?RES[s.res].rad?'遮蔽コンテナが要ります':'液体タンクが要ります':full?'満杯':mode?'':liq?'掘削ドリル塔が要ります':ORETOOL[k]+'が要ります'};}
// 遺跡と残骸の発掘（2027-01-02。前は「⚙ 機能」からしか始められなかった）。クレーン・ドリル塔・建設機械のどれかが付いた車両で、そばに止まると出る
function omkDig(s){const S=STATS.cargo,st=siteSt(s);if(st.rem<.05||!(S.cranes>0||S.drills>0||S.arms>0))return null;const K=Object.keys(s.yields||{}),full=!K.some(k=>(!RES[k].rad||S.radCap>0)&&capLeft(k)>.001),G=invSum(r=>!r.liquid&&!r.food&&!r.fuelres&&!r.rad),cap=S.small*CAPX.small+oreCap();
  return{s,k:0,dig:1,liq:false,mode:'dig',on:!!DEP.dig,full,noBox:cap<=0,ic:full?'box':'crane',cap,used:Math.min(cap,G),ok:!full,u:'t',why:full?cap>0?'満杯':'小口の荷台か鉱石箱が要ります':''};}
function omkPress(){const q=omkState();if(!q)return;if(q.dig&&(q.on||q.ok)){DEP.dig=!q.on;if(q.on)DEP.g.drill.on=false;funcRender();omkDraw();return;}if(q.on){DEP.arms=false;DEP.g.drill.on=false;DEP.g.outrig.on=false;}
  else if(!q.ok){toast(q.full?'積む場所がいっぱいです。街で売るか、入れ物を増やしましょう':q.why);return;}
  else if(q.mode==='drill'){DEP.g.drill.on=true;if(STATS.cargo.outr)DEP.g.outrig.on=true;}else DEP.arms=true;
  funcRender();omkDraw();}
// 地図の場所 → 画面の場所。見えない（後ろの）ときは null
function omkAt(x,y,z){const c=Math.cos(VEH.h),n=Math.sin(VEH.h),dx=x-VEH.x,dz=z-VEH.z;return projPt([c*dx+n*dz,y-VEH.y,-n*dx+c*dz]);}
// 印を立てる場所。車両が鉱脈の真ん中にいるときは、すぐ前の地面
function omkSpot(s){let x=s.x,z=s.z,h=s.rock?(s.rock.h||s.r)*.8:3;const d=Math.hypot(x-VEH.x,z-VEH.z),m=Math.max(L,W)/2+6,[fx,fz]=fwdW();if(!s.rock){if(d<m){x=VEH.x+fx*m;z=VEH.z+fz*m;}else if(d>m+14){x=VEH.x+(x-VEH.x)/d*(m+10);z=VEH.z+(z-VEH.z)/d*(m+10);}h=1.5;}return[x,groundH(x,z)+h,z];}
function omkMake(){const e=document.createElement('div');e.id='oreMark';e.innerHTML='<button type="button" id="omPin"></button><div id="omBox" role="img"></div>';document.body.appendChild(e);OMK.el=e;OMK.pin=e.firstChild;OMK.box=e.lastChild;
  OMK.pin.onclick=e=>{e.stopPropagation();omkPress();};OMK.pin.addEventListener('pointerdown',e=>e.stopPropagation());
  const st=document.createElement('style');st.textContent=`
#oreMark{position:fixed;left:0;top:0;width:0;height:0;z-index:3}
#omPin{position:absolute;left:-32px;top:-84px;width:64px;height:84px;min-height:0;margin:0;padding:0;border:0;background:none;color:#1c1712;cursor:pointer;touch-action:manipulation;pointer-events:auto}
#omPin svg{display:block;overflow:visible}#omPin:active svg{transform:translateY(3px)}#omPin:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}
#omPin span{position:absolute;left:50%;top:-26px;transform:translateX(-50%);white-space:nowrap;font-size:14px;line-height:20px;padding:0 8px;background:#1c1712;color:#f4ead6}
#omBox{position:absolute;left:-60px;top:-62px;width:120px;pointer-events:none;text-align:center;font-size:14px;line-height:20px;color:#f4ead6}
#omBox b{display:inline-block;padding:0 6px;background:#1c1712;font-weight:700;white-space:nowrap}#omBox svg{display:block;margin:2px auto 0}`;document.head.appendChild(st);}
const omN=v=>v<10?Math.round(v*10)/10:Math.round(v);
const omQ=q=>q.liq?qtyS(q.s.res,q.used)+'／'+qtyS(q.s.res,q.cap):omN(q.used)+'／'+omN(q.cap)+q.u;
function omkDraw(){let q=omkState();if(q&&q.on&&q.full){omkPress();return;}/* 満杯になったら、ひとりでに止まる */if(!q){if(OMK.el)OMK.el.style.display='none';OMK.hit=null;return;}if(!OMK.el)omkMake();OMK.el.style.display='';
  const f=clamp(q.used/Math.max(.001,q.cap),0,1),key=[q.ic,q.on,q.ok,q.why,Math.round(f*60),omQ(q)].join();
  if(OMK.k!==key){OMK.k=key;const C=2*Math.PI*25,bg=q.on?'#f0a83c':q.ok?'#f4ead6':'#8c857a';
    OMK.pin.innerHTML=`<svg width="64" height="84" viewBox="0 0 64 84" aria-hidden="true"><path d="M32 82L20 58A30 30 0 1 1 44 58Z" fill="${bg}" stroke="#1c1712" stroke-width="4" stroke-linejoin="round" ${q.ok||q.on?'':'stroke-dasharray="7 5"'}/><g transform="translate(14 13) scale(.75)" fill="#1c1712">${OMI[q.ic]}</g>${q.on?`<circle cx="32" cy="32" r="25" fill="none" stroke="#1c1712" stroke-opacity=".25" stroke-width="5"/><circle cx="32" cy="32" r="25" fill="none" stroke="#1c1712" stroke-width="5" stroke-dasharray="${C*f} ${C}" transform="rotate(-90 32 32)"/><rect x="44" y="46" width="18" height="18" fill="#1c1712"/><rect x="49" y="51" width="8" height="8" fill="#f4ead6"/>`:''}</svg>${q.why?`<span>${q.why}</span>`:''}`;
    OMK.pin.setAttribute('aria-label',q.on?(q.dig?'発掘をやめる':'掘るのをやめる'):q.ok?q.s.name+(q.dig?'から掘り出す':'を掘る'):q.why);OMK.pin.setAttribute('aria-pressed',q.on);
    const y=34-26*f;OMK.box.setAttribute('aria-label',`積んだ量 ${omQ(q)}`);
    OMK.box.style.visibility=q.cap>0?'':'hidden';OMK.box.innerHTML=`<b>${omQ(q)}</b><svg width="52" height="38" viewBox="0 0 52 38" aria-hidden="true"><path d="M3 5H49L43 35H9Z" fill="#1c1712" fill-opacity=".55"/><path d="M${3+(y-5)/5} ${y}H${49-(y-5)/5}L43 35H9Z" fill="#f0a83c"/><path d="M3 5H49L43 35H9Z" fill="none" stroke="#f4ead6" stroke-width="3.500" stroke-linejoin="round"/></svg>`;}
  // 場所：実物の上。画面の外・ほかのボタンの上には出さない
  const k=cv.getBoundingClientRect(),sx=k.width/CW,sy=k.height/CH,P=omkSpot(q.s),a=omkAt(...P),V=omkVeh(),hc=document.getElementById('hudCards').getBoundingClientRect(),top=Math.max(hc.height?hc.bottom:0,60);
  let x=a?a[0]*sx+k.left:innerWidth*.68,y=a?a[1]*sy+k.top:innerHeight*.5;const hw=q.why?Math.min(innerWidth/2-8,q.why.length*7+12):40,lo=top+(q.why?118:92);
  // 車両に重なるときは、近い方の横へ
  const vx=[V[0]*sx+k.left,V[2]*sx+k.left],vy=[V[1]*sy+k.top,V[3]*sy+k.top];
  if(x+34>vx[0]&&x-34<vx[1]&&y>vy[0]&&y-84<vy[1]){const l=vx[0]-40,r=vx[1]+40;if(r<innerWidth-hw&&(x>=(vx[0]+vx[1])/2||l<hw))x=r;else if(l>=hw)x=l;else y=vy[0]-74;}
  x=clamp(x,hw,innerWidth-hw);y=clamp(y,lo,innerHeight-16);
  for(const id of['dpad','spdL','gearL','minimap','bSky','bCamV','bJump','bDriveCam','bmMapBtn','ckFire','ckFace','ckCity']){const e=document.getElementById(id),r=e&&e.getBoundingClientRect();if(!r||!r.width||x+hw+8<=r.left||x-hw-8>=r.right||y+8<=r.top||y-92>=r.bottom)continue;
    if(r.top-10>=lo)y=r.top-10;else x=clamp(r.left+r.width/2<innerWidth/2?r.right+hw+10:r.left-hw-10,hw,innerWidth-hw);}/* 上へよける。スマホの横のように上が足りないときは、まん中の側へ */
  OMK.pin.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;OMK.at=[x,y];
  let bx=clamp((vx[0]+vx[1])/2,64,innerWidth-64),by=Math.max(top+70,vy[0]-6);if(Math.abs(bx-x)<hw+66&&by>y-116&&by-62<y)bx=x>bx?Math.max(64,x-hw-68):Math.min(innerWidth-64,x+hw+68);
  OMK.box.style.transform=`translate(${Math.round(bx)}px,${Math.round(by)}px)`;
  // 岩そのものを押しても同じ
  OMK.hit=null;if(q.s.rock){const r=q.s.rock,c=omkAt(r.x,P[1]-(r.h||r.r)/2,r.z),e=omkAt(r.x,P[1],r.z);if(c&&e)OMK.hit=[c[0]*sx+k.left,c[1]*sy+k.top,Math.max(30,Math.abs(e[1]-c[1])*sy*1.05)];}}
// 車両が画面で占める四角（左・上・右・下）
function omkVeh(){let b=[1e9,1e9,-1e9,-1e9];const H=FY+Math.max(1,STATS.floors||1)*LH+.6;for(const x of[-L/2-.5,L/2+.5])for(const z of[-W/2-.5,W/2+.5])for(const y of[0,H]){const p=projPt(vtx([x,y,z]));if(p)b=[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])];}return b[0]>1e8?[CW/2,CH/2,CW/2,CH/2]:b;}
{const _o=drawOverlay;drawOverlay=function(){const r=_o.apply(this,arguments);omkDraw();return r;};}
{const _s=stopDrive;stopDrive=function(){const r=_s.apply(this,arguments);omkDraw();return r;};}
{let d=null;cv.addEventListener('pointerdown',e=>{d=OMK.hit&&e.isPrimary&&!e.button?[e.clientX,e.clientY,performance.now()]:null;});
 cv.addEventListener('pointerup',e=>{const p=d,h=OMK.hit;d=null;if(!p||!h||Math.hypot(e.clientX-p[0],e.clientY-p[1])>8||performance.now()-p[2]>500)return;if(Math.hypot(e.clientX-h[0],e.clientY-h[1])<h[2])omkPress();});}
