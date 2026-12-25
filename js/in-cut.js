'use strict';
/* 車内を見るとき、切り取って見えなくしたブロックと面の部品は、押しても選ばれないようにする（作者の指示 2026-12-26「内部を見るときは部屋の壁と同じく透視するように」）。
   絵の切り取りは js/game.js の inCut（描く計算）と js/vehicle.js の inCut。同じ決まりを、押した所から伸ばした線で計算する：線が今の階の部屋の中を最後に出る所より手前の物は、見えていない */
function inCutT(O,D){const h=[L/2,0,W/2],y0=lvY(curLv),a=[-h[0],y0,-h[2]],b=[h[0],y0+CABH,h[2]];let t0=0,t1=1e9;
  for(let c=0;c<3;c++){const d=Math.abs(D[c])<1e-9?1e-9:D[c],u=(a[c]-O[c])/d,v=(b[c]-O[c])/d;t0=Math.max(t0,Math.min(u,v));t1=Math.min(t1,Math.max(u,v));}
  if(t1<=t0)return 0;const n=Math.min(400,Math.ceil((t1-t0)*8));
  for(let s=n-1;s>=0;s--){const t=t0+(t1-t0)*(s+.5)/n,i=Math.floor(O[0]+D[0]*t+h[0]),j=Math.floor(O[2]+D[2]*t+h[2]);if(!inB(i,j)||!isRoom(curLv,i,j))continue;const y=O[1]+D[1]*t-y0,r=roomH(curLv,i,j);if(y>LOWW*r/CABH&&y<r)return t;}
  return 0;}
{const cut=f=>function(){if(mode!=='in'||DRIVE.on||curLv>=MAXLV)return f.apply(this,arguments);const _r=bkRay;let T=0;
    bkRay=function(){const [O,D]=_r.apply(this,arguments);T=inCutT(O,D);return[T?v3.add(O,v3.mul(D,T)):O,D];};
    try{const h=f.apply(this,arguments);return h&&T?Object.assign({},h,{t:h.t+T}):h;}finally{bkRay=_r;}};
  bkPick=cut(bkPick);bkPickB=cut(bkPickB);sgRay=cut(sgRay);}
