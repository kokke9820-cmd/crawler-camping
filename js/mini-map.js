'use strict';
/* ==== 小さい地図の地面 ==== 地面を小さな四角（タイル）に分けて少しずつ作り、覚えておく。描くのは js/map-view.js
   ・1回に使う時間を MMT で止めるので、走っていても引っかからない
   ・街や壁の入れない所を足したら mmBlk にも足す */
const MMT=2,MMN=[14,20],MMAP={r:1/* 大空洞の地図の広さ（js/deep-play.js） */,T:new Map(),z:null};
// 入れない所：1＝急な斜面・崖、2＝家や壁、3＝不可侵地域、4＝水
function mmBlk(x,z){const b=bmBlock(x,z);if(b)return b===2?1:b;
  return hshWall(x,z)||garBlk(x,z,0)||klzBlk(x,z)||lumWallHit(x,z,0)||lumBlkHit(x,z)||drnIn(x,z,-3)||chkHit(x,z)||valWallHit(x,z,0)||valSlumHit(x,z)||kelHit(x,z)||cerHit(x,z)||skpHit(x,z)?2:rvSD(x,z)<0&&rvDeck(x,z)<-1e8?4:0;}
// 1枚を1行ずつ作る（t.b＝次の行）。ふちに1マス余分に作り、つなぎ目に線が出ないようにする
function mmTile(R,i,j){const s=R/2,n=MMN[R>200?1:0]+2,c=s/(n-2),x0=i*s-c,z0=j*s-c,st=R>200?20:2,H=new Float32Array((n+1)*(n+1)),cv=document.createElement('canvas');cv.width=cv.height=n;
  const g=cv.getContext('2d'),im=g.createImageData(n,n),D=im.data,hr=b=>{for(let a=0;a<=n;a++)H[b*(n+1)+a]=groundH(x0+a*c,z0+b*c);};
  return{cv,n,ok:false,b:-1,row(){const b=this.b++;if(b<0){hr(0);return;}hr(b+1);for(let a=0;a<n;a++){const x=x0+(a+.5)*c,z=z0+(b+.5)*c,q=b*(n+1)+a,h=H[q],dx=(H[q+1]-h)/c,dz=(H[q+n+1]-h)/c,k=mmBlk(x,z),l=clamp((.7-(dx*-.6+dz*-.4)*-1.6)/Math.hypot(dx*1.6,1,dz*1.6)/.7,.4,1.35);
    let C=(SURF[surfAt(x,z)]||SURF[0]).col;const cn=Math.floor(h/st)!==Math.floor(H[q+1]/st)||Math.floor(h/st)!==Math.floor(H[q+n+1]/st);
    let m=l*(cn&&k!==4?.8:1);if(k===4){C=[74,140,160];m=1;}else if(k===2){C=[58,48,42];m=1;}else if(k===1){C=[128,52,40];}else if(k===3)C=[96,64,130];
    const p=(b*n+a)*4;D[p]=C[0]*m;D[p+1]=C[1]*m;D[p+2]=C[2]*m;D[p+3]=255;}
    if(this.b>=n){g.putImageData(im,0,0);this.ok=true;}}};}
