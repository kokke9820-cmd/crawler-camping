'use strict';
/* ==== 運転中の右下の地図の、映る広さ3段階（作者の指示 2026-12-25「三段階で大きさを選び、最小は周囲50mになる」） ====
   ・MMR：車両からの半径（m）。50＝まわり、1000＝近くの道と場所、0＝クレーター全体（前からの地図。js/map.js の drawMinimap）
   ・まわりの2段階は、地面を小さな四角（タイル）に分けて少しずつ作り、覚えておく。1回に使う時間を MMT で止めるので、走っていても引っかからない
   ・地図を押すたびに 50m → 1km → 全体 と替わる（作者が案1を選択 2026-12-25）。右下すみの重なった四角の、塗った所が今の広さ。大きな地図は「🗺 地図」のボタンで開く
   ・上がいつも北。車両がまん中。車両は実際の長さと幅で描く（小さすぎるときは矢印だけ） */
const MMR=[50,1000,0],MMT=2,MMN=[14,20],MMAP={r:(()=>{try{const v=localStorage.getItem('crawlerMiniMap');return v===null?2:clamp(+v|0,0,2);}catch(e){return 2;}})(),T:new Map(),z:null,ms:0};
function mmSet(i){MMAP.r=clamp(i|0,0,2);try{localStorage.setItem('crawlerMiniMap',String(MMAP.r));}catch(e){}drawMinimap();}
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
function mmNear(){const c=document.getElementById('minimap');if(!c)return;const w=c.offsetWidth;if(!w)return;const R=MMR[MMAP.r],S=180,k=S/(R*2),f=S/w,px=Math.round(w*Math.min(3,window.devicePixelRatio||1)),g=c.getContext('2d'),T0=performance.now(),vx=VEH.x,vz=VEH.z;
  if(c.width!==px)c.width=c.height=px;g.setTransform(px/S,0,0,px/S,0,0);g.fillStyle='#3a3029';g.fillRect(0,0,S,S);
  const zk=zoneOpen()?1:0,MT=MMT*(performance.now()<(MMAP.tx||0)?5:1);/* 広さを替えた直後だけ、早く埋まるよう長めに作る */if(MMAP.z!==zk){MMAP.z=zk;MMAP.T.clear();}
  // 地面：まん中に近い所から作る。まわり1枚ぶん先まで作っておく
  const s=R/2,i0=Math.floor(vx/s),j0=Math.floor(vz/s),L=[];for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)L.push([i0+i,j0+j,Math.hypot((i0+i+.5)*s-vx,(j0+j+.5)*s-vz)]);L.sort((a,b)=>a[2]-b[2]);
  const ox=S/2-vx*k,oz=S/2-vz*k,u=px/S;g.save();g.translate(ox,oz);g.imageSmoothingEnabled=true;
  for(const[i,j]of L){const key=R+','+i+','+j;let t=MMAP.T.get(key);if(!t||!t.ok){if(performance.now()-T0>MT)continue;if(!t)MMAP.T.set(key,t=mmTile(R,i,j));while(!t.ok&&performance.now()-T0<MT)t.row();if(!t.ok)continue;}
    const X0=Math.round((i*s*k+ox)*u)/u-ox,Z0=Math.round((j*s*k+oz)*u)/u-oz,X1=Math.round(((i+1)*s*k+ox)*u)/u-ox,Z1=Math.round(((j+1)*s*k+oz)*u)/u-oz;g.drawImage(t.cv,1,1,t.n-2,t.n-2,X0,Z0,X1-X0,Z1-Z0);}
  if(MMAP.T.size>150)for(const key of MMAP.T.keys()){const[q,i,j]=key.split(',').map(Number);if(q!==R||Math.abs(i-i0)>4||Math.abs(j-j0)>4)MMAP.T.delete(key);}
  const inn=(x,z,r)=>Math.abs(x-vx)<R+r&&Math.abs(z-vz)<R+r,seg=(q,p)=>Math.max(q[0],q[2])>vx-R-p&&Math.min(q[0],q[2])<vx+R+p&&Math.max(q[1],q[3])>vz-R-p&&Math.min(q[1],q[3])<vz+R+p;
  const line=(A,W,cl)=>{g.lineCap='round';g.lineWidth=W;g.strokeStyle=cl;g.beginPath();for(const r of A)for(const q of r)if(seg(q,40)){g.moveTo(q[0]*k,q[1]*k);g.lineTo(q[2]*k,q[3]*k);}g.stroke();};
  if(R>200){line(rvLines(),5*f,'#1d3c48');line(rvLines(),3.2*f,'#62b8d2');g.setLineDash([3,4]);line(TRL,1.6*f,'rgba(255,226,160,.75)');g.setLineDash([]);const M=mapRoads();line(M,4.6*f,'#1e1814');line(M,2.4*f,'#fff0c8');}
  else{line(mapRoads(),((RDK?16:10)+2)*k,'rgb(112,89,68)');// 岩と残骸：実際の当たりの大きさ
    const O=rocksNear(vx,vz,R*1.1).concat(obstNear(vx,vz,R*1.1)).filter(o=>inn(o.x,o.z,o.r));/* 先にふちだけ、次に中を塗る（重なる岩が1つの形に見える） */for(const e of[1.2*f,0])for(const o of O){g.fillStyle=e?'#1c130d':o.ore?RES[o.ore].col:o.st==='junk'?'#9aa0a8':'#6d5a4b';g.beginPath();g.arc(o.x*k,o.z*k,Math.max(1.4*f,o.r*k)+e,0,7);g.fill();}}
  for(const o of MAP.sites){const t=SITEST[o.id];if(!t||!t.f||!inn(o.x,o.z,o.r))continue;const ru=o.kind==='ruin',cl=ru?'#96e6dc':o.kind==='wreck'?'#9aa0a8':RES[o.res].col;if(R<200){g.setLineDash([4,3]);g.lineWidth=1.6*f;g.strokeStyle=cl;g.beginPath();g.arc(o.x*k,o.z*k,o.r*k,0,7);g.stroke();g.setLineDash([]);continue;}
    g.fillStyle=cl;g.strokeStyle='#1c130d';g.lineWidth=1.2*f;const e=4*f;g.beginPath();if(ru)g.rect(o.x*k-e,o.z*k-e,e*2,e*2);else g.arc(o.x*k,o.z*k,e,0,7);g.fill();g.stroke();}
  g.restore();
  // 行き先：地図の中なら印、外ならふちに向きの三角。橙＝いちばん近い街、緑＝仕事の届け先
  const X=x=>S/2+(x-vx)*k,mk=(p,cl,nm)=>{let x=X(p.x),z=S/2+(p.z-vz)*k;const e=6*f,m=e+3;if(x>m&&x<S-m&&z>m&&z<S-m){g.fillStyle=cl;g.strokeStyle='#1c130d';g.lineWidth=1.4*f;g.beginPath();g.rect(x-e*.8,z-e*.8,e*1.6,e*1.6);g.fill();g.stroke();
      if(nm){g.font=`700 ${12*f}px "Hiragino Sans","Noto Sans JP",sans-serif`;const t=g.measureText(nm).width,tx=clamp(x-t/2,3,S-t-3),ty=z>S/2?z-e-3*f:z+e+12*f;g.lineJoin='round';g.lineWidth=3*f;g.strokeStyle='rgba(30,22,16,.9)';g.strokeText(nm,tx,ty);g.fillStyle='#f1e6d4';g.fillText(nm,tx,ty);}return;}
    const a=Math.atan2(p.z-vz,p.x-vx),q=(S/2-m)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));x=S/2+Math.cos(a)*q;z=S/2+Math.sin(a)*q;g.save();g.translate(x,z);g.rotate(a);g.beginPath();g.moveTo(e*1.1,0);g.lineTo(-e*.8,e);g.lineTo(-e*.8,-e);g.closePath();g.fillStyle=cl;g.strokeStyle='#1c130d';g.lineWidth=1.6*f;g.stroke();g.fill();g.restore();};
  let C=null,cd=1e9;for(const p of TOWNS()){const d=Math.hypot(p.x-vx,p.z-vz);if(d<cd){cd=d;C=p;}}if(C&&!(R<200&&cd<C.r))mk(C,'#f0a24a',R>200?C.name:'');
  for(const j of JOBST.active)if(j.to)mk(cityByName(j.to),'#7aff8a','');else if(j.x!=null)mk(j.done?cityByName(j.from):j,'#7aff8a','');
  // 車両：実際の大きさの四角と、向きの矢印
  const[fx,fz]=fwdW(),[hl,hw]=vehHalf(),a=Math.atan2(fz,fx);g.save();g.translate(S/2,S/2);g.rotate(a);g.lineJoin='round';const bl=hl*k,bw=hw*k;if(bl>7*f){g.fillStyle='rgba(122,255,138,.4)';g.strokeStyle='#0a280e';g.lineWidth=3*f;g.strokeRect(-bl,-bw,bl*2,bw*2);g.fillRect(-bl,-bw,bl*2,bw*2);g.strokeStyle='#7aff8a';g.lineWidth=1.4*f;g.strokeRect(-bl,-bw,bl*2,bw*2);}
  const e=Math.min(8*f,Math.max(5*f,bw*1.1));g.beginPath();g.moveTo(e,0);g.lineTo(-e*.7,e*.65);g.lineTo(-e*.35,0);g.lineTo(-e*.7,-e*.65);g.closePath();g.strokeStyle='#0a280e';g.lineWidth=2.4*f;g.stroke();g.fillStyle='#7aff8a';g.fill();g.restore();MMAP.ms=performance.now()-T0;}
// 右下すみの印（重なった四角。内側ほどせまい）と、替えた直後だけ左下に出す広さの字
const MMTX=['50m','1km','全体'];
function mmMark(){const c=document.getElementById('minimap'),w=c&&c.offsetWidth;if(!w)return;const S=180,f=S/w,u=c.width/S,g=c.getContext('2d'),q=w<150?20:26;g.setTransform(u,0,0,u,0,0);g.save();g.translate(S-7*f,S-7*f);g.scale(f,f);g.translate(-q/2,-q/2);g.lineJoin='round';
  const h=[q*.14,q*.31,q*.5];g.fillStyle='rgba(24,14,8,.82)';g.fillRect(-h[2]-3,-h[2]-3,q+6,q+6);const r=MMAP.r;g.fillStyle='#ffb04a';g.fillRect(-h[r],-h[r],h[r]*2,h[r]*2);if(r){g.fillStyle='#180e08';g.fillRect(-h[r-1]-1.6,-h[r-1]-1.6,h[r-1]*2+3.2,h[r-1]*2+3.2);}
  g.lineWidth=1.5;for(let i=0;i<3;i++)if(i!==r){g.strokeStyle='rgba(255,240,214,.75)';g.strokeRect(-h[i],-h[i],h[i]*2,h[i]*2);}g.restore();
  if(performance.now()<(MMAP.tx||0)){g.font=`800 ${15*f}px "Hiragino Sans","Noto Sans JP",sans-serif`;const t=MMTX[r],a=g.measureText(t).width;g.fillStyle='rgba(24,14,8,.82)';g.fillRect(5*f,S-31*f,a+14*f,26*f);g.fillStyle='#ffd99a';g.fillText(t,12*f,S-12.5*f);}}
{const all=drawMinimap;drawMinimap=function(){if(MMR[MMAP.r])mmNear();else all();mmMark();};}
afterLoad(()=>{const c=document.getElementById('minimap');if(!c)return;const lab=()=>c.setAttribute('aria-label',`地図の広さ：${['周囲50m','周囲1km','クレーター全体'][MMAP.r]}。押すと替わる`);
  const nx=()=>{MMAP.tx=performance.now()+1600;mmSet((MMAP.r+1)%3);lab();setTimeout(drawMinimap,1650);};c.setAttribute('role','button');c.tabIndex=0;c.style.touchAction='manipulation';lab();
  c.addEventListener('click',nx);c.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();nx();}});});
