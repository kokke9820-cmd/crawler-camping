'use strict';
/* 旅の絵札（作者の選んだタイトル「C 道しるべ」2026-12-24）：タイトルに出す「自分の車両の絵」と「今いる場所と時刻」を残しておく。
   ・タイトルではゲームの部品を動かさない決まりなので、遊んでいる間に撮って crawlerCard（絵）と crawlerWhere（場所と時刻）に入れる（js/title.js が読む）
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
/* 今いる場所と時刻（作者の指示 2026-12-24「都市名か地域名と現在の時間」）：街の中なら街の名前、外なら地域の名前。
   地域は [名前, 輪, 向きの始め, 終わり]（輪 B＝底・C＝下の段・D＝中の段・E＝外の台地・F＝山稜。向きは度、0＝東で時計回り）。番号 B1〜F7 の並び（湖は入れないので省く） */
const TCREG=[['アルコの渦原','B',300,352],['底の赤岩','B',352,25],['塩湖の内岸','B',25,112],['ヴェガの焼け原','B',112,188],['北西の底地','B',188,300],
['クラーゾの原','C',262,306],['クラーゾ東の荒れ野','C',306,340],['東の塩原','C',340,28],['ケルの岸','C',28,60],['南の塩原','C',60,108],['ルーメの原','C',108,140],['ドレン東の荒れ地','C',140,187],['西の砂と赤岩','C',187,218],['輸送船の原','C',218,262],
['北の荒れ野','D',264,312],['北東の荒れ野','D',312,340],['東の赤岩','D',340,22],['南東の荒れ野','D',22,62],['検問所の原','D',62,108],['南西の砂丘','D',108,150],['ドレンの原','D',150,200],['西の荒れ野','D',200,232],['チャルカム南の砂丘','D',232,264],
['北の台地','E',268,290],['北東の大砂丘','E',290,342],['東の台地','E',342,3],['ヴァラ台地','E',3,27],['南東の砂丘','E',27,52],['南の大赤岩','E',52,86],['検問所南の荒れ野','E',86,118],['ハルシャ台地','E',118,152],['西の台地','E',152,188],['タリアリのふもと','E',188,212],['北西の砂丘','E',212,240],['チャルカムの岸','E',240,268],
['北東の山稜','F',265,340],['東の山稜','F',340,30],['南東の山稜','F',30,105],['南西の山稜','F',105,185],['北西の山稜','F',185,265]];
function tcPlace(x,z){const c=cityAt(x,z)||MAP.cities.find(q=>Math.hypot(q.x-x,q.z-z)<q.r);if(c)return c.name;const dx=x-CRT.cx,dz=z-CRT.cz,r=Math.hypot(dx,dz);if(r<CRT.zone)return'不可侵地域';const a=Math.atan2(dz,dx);let k;
  if(r>22000){const u=dx*Math.cos(CRT.gouge)+dz*Math.sin(CRT.gouge),v=dz*Math.cos(CRT.gouge)-dx*Math.sin(CRT.gouge),t=MAP.cities.find(q=>q.name==='タリアリ');if(u>0&&Math.abs(v)<900)return'ガルナの切り通し';if(t&&Math.hypot(x-t.x,z-t.z)<1900)return'タリアリの山腹';k='F';}
  else k=r<bowlR(BOWL.S[0],a)?'B':r<bowlR(BOWL.S[1],a)?'C':r<bowlR(BOWL.S[2],a)?'D':'E';
  const d=(a*180/Math.PI+360)%360,q=TCREG.find(q=>q[1]===k&&(q[2]<q[3]?d>=q[2]&&d<q[3]:d>=q[2]||d<q[3]));return q?q[0]:'荒野';}
function tcWhere(){if(BUILDMODE||TOURMODE)return;try{localStorage.setItem('crawlerWhere',JSON.stringify({place:tcPlace(VEH.x,VEH.z),min:Math.floor(gameMin)}));}catch(e){}}
const tcHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return s.length+'.'+h;};
function tcSave(){if(BUILDMODE||TOURMODE)return;tcWhere();let o=null;try{o=JSON.parse(localStorage.getItem('crawlerCard')||'null');}catch(e){}
  try{const k=TCARD.v+':'+tcHash(snapshot());if(o&&o.k===k&&o.img)return;const r=tcShot();if(r)localStorage.setItem('crawlerCard',JSON.stringify({img:r.img,k}));
  }catch(e){try{localStorage.removeItem('crawlerCard');}catch(_){}}}// 入りきらないときは、旅の保存をじゃましないよう絵札をあきらめる
if(!BUILDMODE&&!TOURMODE){
  afterLoad(()=>{setTimeout(()=>{if(!DRIVE.on)tcSave();},4000);setInterval(()=>{if(!document.hidden)tcWhere();},5000);});
  {const _s=startDrive;startDrive=function(){if(!DRIVE.on)tcSave();return _s.apply(this,arguments);};}
  {const _s=stopDrive;stopDrive=function(){const r=_s.apply(this,arguments);tcWhere();return r;};}
  addEventListener('pagehide',tcWhere);document.addEventListener('visibilitychange',()=>{if(document.hidden)tcWhere();});}
