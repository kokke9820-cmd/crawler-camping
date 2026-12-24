'use strict';
/* 旅の絵札（作者の選んだタイトル「C 道しるべ」2026-12-24）：タイトルに出す「自分の車両の絵」と「今いる場所」を残しておく。
   ・タイトルではゲームの部品を動かさない決まりなので、遊んでいる間に撮って crawlerCard に入れる（js/title.js が読む）
   ・撮るのは、読み込みが終わって落ち着いたときと、運転を始めたとき。車両が前に撮ったときと同じなら撮らない
   ・自由制作と観光では残さない（旅とは別の車両のため）
   ・絵は、上半分が色、下半分が透けぐあい（白黒）の1枚の jpeg。iPad の Safari は webp を作れず、png では大きすぎるため */
const TCARD={max:860};
function tcShot(){if(!gl||typeof glFrame!=='function')return null;
  const sv={cam:Object.assign({},cam),mode,editMode,curLv,BK:BKALPHA,dr:DRIVE.on,N:NIGHT,sel:[...selSet],pn:PERF.on};let out=null;
  try{THUMBING=true;mode='out';editMode='view';BKALPHA=1;DRIVE.on=false;NIGHT=0;selSet.clear();PERF.on=false;if(typeof LITEH!=='undefined')LITEH.k=1;
    let top=0;LV.forEach((a,k)=>{if(a.some(v=>v===1||v===2))top=k;});const H=lvY(top+1);
    
    const w=glc.width,h=glc.height,t=document.createElement('canvas');t.width=w;t.height=h;const g=t.getContext('2d',{willReadFrequently:true});let d,x0,y0,x1,y1;
    for(const z of[1.05,1.6,2.4]){Object.assign(cam,{yaw:TCARD.yaw,pitch:.09,dist:Math.max(L,W*1.6,H*2.2)*z+6,tx:0,ty:H*.45,tz:0});setupCam();glFrame(skyAt(TCARD.hr));g.clearRect(0,0,w,h);g.drawImage(glc,0,0);// なるべく大きく。はみ出したら離れて撮り直す
    d=g.getImageData(0,0,w,h).data;x0=w;y0=h;x1=y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    if(x0>1&&y0>1&&x1<w-2&&y1<h-2)break;}
    if(x1>x0){const bw=x1-x0+1,bh=y1-y0+1,s=Math.min(1,TCARD.max/bw,560/bh),W2=Math.round(bw*s),H2=Math.round(bh*s);
      const a=document.createElement('canvas');a.width=W2;a.height=H2;const q=a.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high';q.drawImage(t,x0,y0,bw,bh,0,0,W2,H2);
      const im=q.getImageData(0,0,W2,H2),m=q.createImageData(W2,H2);for(let i=0;i<im.data.length;i+=4){m.data[i]=m.data[i+1]=m.data[i+2]=im.data[i+3];m.data[i+3]=255;if(im.data[i+3]<3){im.data[i]=60;im.data[i+1]=44;im.data[i+2]=34;}im.data[i+3]=255;}
      const o=document.createElement('canvas');o.width=W2;o.height=H2*2;const e=o.getContext('2d');e.putImageData(im,0,0);e.putImageData(m,0,H2);out={img:o.toDataURL('image/jpeg',.78)};}
  }catch(e){console.warn('絵札を撮れませんでした',e);out=null;}
  finally{THUMBING=false;Object.assign(cam,sv.cam);mode=sv.mode;editMode=sv.editMode;curLv=sv.curLv;BKALPHA=sv.BK;DRIVE.on=sv.dr;NIGHT=sv.N;sv.sel.forEach(x=>selSet.add(x));PERF.on=sv.pn;try{frame(0);}catch(e){try{setupCam();}catch(_){}}}
  return out;}
Object.assign(TCARD,{yaw:FRONT*.6,hr:16.5,v:1});// 正面を右（道しるべの方）へ向けた、斜め前
const tcTown=()=>{const c=cityAt(VEH.x,VEH.z);if(c)return c.name;let b=null,m=1e9;for(const q of MAP.cities){const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d<m){m=d;b=q;}}return b?b.name+'の近く':'';};
const tcHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return s.length+'.'+h;};
function tcSave(shot){if(BUILDMODE||TOURMODE)return;let o=null;try{o=JSON.parse(localStorage.getItem('crawlerCard')||'null');}catch(e){}o=o||{};
  try{if(shot){const k=TCARD.v+':'+tcHash(snapshot());if(o.k!==k){const r=tcShot();if(r){o.img=r.img;o.k=k;}}}
    o.town=tcTown();if(o.img)localStorage.setItem('crawlerCard',JSON.stringify(o));
  }catch(e){try{localStorage.removeItem('crawlerCard');}catch(_){}}}// 入りきらないときは、旅の保存をじゃましないよう絵札をあきらめる
if(!BUILDMODE&&!TOURMODE){
  afterLoad(()=>setTimeout(()=>{if(!DRIVE.on)tcSave(true);},4000));
  {const _s=startDrive;startDrive=function(){if(!DRIVE.on)tcSave(true);return _s.apply(this,arguments);};}
  {const _s=stopDrive;stopDrive=function(){const r=_s.apply(this,arguments);tcSave(false);return r;};}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)tcSave(false);});}
