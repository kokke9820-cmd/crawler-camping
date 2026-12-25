/* 遠くの景色の絵（作者の指示 2026-12-22「遠景の街や地形のシルエットは、単純化せず詳細に。そのものではなく絵として映すだけでいい」）
   ・街・遺跡・岩山・残骸・ガルナの奥の雪山を、本物の形から先に描いておいた絵（img/far）で見せる。前は数枚の板だけの影だった
   ・絵は、まわりの FAR.n 方向（岩山と残骸は 8 方向）から見た姿。車両のいる側の絵を選び、向きが変わるときは 1 秒ほどかけて溶かし替える
   ・時刻の明るさと霞は、遠い地面と同じ計算でここで重ねる。絵が届くまでは、前の影を見せる
   ・街や岩の形を変えたら、道具/遠くの絵.js で絵を作り直す（FARM の数字もそのとき出る）
   js/land.js のあとに読む */
const FAR={n:16,I:new Map(),ok:true};
// 名前 → [絵の名前, 半分の幅, 下, 上, 手前へ寄せる長さ（街の前の坂に隠れないように。−は奥へ）]
const FARM={hsh:[1700,-160,690,1400],arc:[1000,-60,440,900],trs:[900,-40,460,800],val:[2700,-60,1850,2000],klz:[1100,-90,460,900],tal:[900,-330,627,800],vga:[1100,-60,537,900],gar:[1100,-60,569,900],chk:[1500,-60,690,1300],drn:[900,-60,390,750],lum:[1500,-60,690,1300],ser:[1600,-60,740,900],skp:[1700,-60,827,1200],snw:[5200,300,3163,-6000]};
// 残骸の型 → [広さ1倍のときの半分の幅, 下, 上]
const FARK={longred:[244,-20,82],broadred:[238,-20,115],wedge:[240,-20,82],roots:[260,-20,148],needle:[261,-20,111],bundle:[263,-20,221],redark:[265,-20,102],squid:[253,-20,206],greenlean:[210,-20,185],panel:[234,-20,224],lattice:[246,-20,176],hill:[251,-20,244],adobe:[255,-20,36],pancake:[284,-20,84],court:[234,-20,93],twin:[243,-20,160]};
// 雪山は、向いている側の絵だけがある
const FARSN={n:16,a:[3,4,5,6,7,8,9]};
function farImg(k){let q=FAR.I.get(k);if(!q){q={im:new Image(),ok:0};q.im.onload=()=>{q.ok=1;};q.im.onerror=()=>{q.ok=-1;};q.im.src='img/far/'+k+'.webp?v='+FARV;FAR.I.set(k,q);if(FAR.I.size>70){let o=null,ot=1e18;for(const[a,b]of FAR.I)if((b.u||0)<ot&&a!==k){ot=b.u||0;o=a;}FAR.I.delete(o);}}q.u=performance.now();return q;}
const FARV=19;
// その物の、今の向きの絵：{k＝絵の名前, v＝何番目, sx・sy・sw・sh＝1枚に並んでいるときの場所（割合）}
function farPick(b,ex,ez){const a=Math.atan2(ez-b.z,ex-b.x),T=Math.PI*2;
  if(b.o){const o=b.o,i=((Math.round((a-(o.t?o.th:0))/T*8)%8)+8)%8;return{k:o.t?'k_'+o.k:'m_'+Math.round(o.x)+'_'+Math.round(o.z),v:i,sx:(i%4)/4,sy:(i>>2)/2,sw:.25,sh:.5};}
  let i=((Math.round(a/T*FAR.n)%FAR.n)+FAR.n)%FAR.n;if(b.sn){let m=99,j=i;for(const e of FARSN.a){const d=Math.min(Math.abs(e-i),FAR.n-Math.abs(e-i));if(d<m){m=d;j=e;}}i=j;}return{k:b.id+'_'+i,v:i,sx:0,sy:0,sw:1,sh:1};}
// 板の絵を描く（bilDraw から）。s＝板の記録、K＝1m が何画素か、返り値＝描けたか
function farPaint(c,b,s,p,d,cw,ch,k,ex,ez,now){const q=farImg(p.k);if(q.ok!==1)return false;const w=2*b.W*k,h=(b.H1-b.H0)*k,x=cw/2-w/2,put=(q,p)=>{const I=q.im,iw=I.width,ih=I.height;c.drawImage(I,p.sx*iw,p.sy*ih,p.sw*iw,p.sh*ih,x,0,w,h);};
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingQuality='high';if(!s.p)s.vt=-1e9;else if(s.p.k!==p.k||s.p.v!==p.v){s.o=s.p;s.vt=now;}s.p=p;
  const f=clamp((now-s.vt)/1000,0,1);s.fade=f<1;const all=()=>{if(f<1&&s.o){const o=farImg(s.o.k);if(o.ok===1){put(o,s.o);c.globalAlpha=smooth01(f);}}put(q,p);c.globalAlpha=1;};all();
  // 時刻の明るさ、空気の霞（遠い地面と同じ。高い所ほど薄い）
  const S=LAND.sc,A=LAND.amb,u=LAND.shk==null?1:LAND.shk,L=[0,1,2].map(i=>Math.round(255*clamp((A[i]+S[i]*0.72*u)*0.86,0,1)));c.globalCompositeOperation='multiply';c.fillStyle=`rgb(${L})`;c.fillRect(0,0,cw,ch);
  const air=LAND.air,t0=b.sn?clamp(0.5+0.5*(1-Math.exp(-Math.pow((d+4000)/air[0]/1.6,air[1]))),0,0.86):1-Math.exp(-Math.pow(d/air[0],air[1])) /* 雪山は世界の外の遠い山なので、いつも霞ませる */,hz=HAZE.map(v=>Math.round(v)).join(),g=c.createLinearGradient(0,0,0,h),at=y=>clamp(t0*(1-(b.sn?0.12:air[2])*clamp((b.y+y)/700,0,1))+0.22*(1-smooth01((y+20)/(b.H1*0.35+60)))*smooth01(d/7000),0,0.97);
  for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(${hz},${at(b.H1+(b.H0-b.H1)*i/8).toFixed(3)})`);c.globalCompositeOperation='source-over';c.fillStyle=g;c.fillRect(0,0,cw,ch);
  // 絵の形だけを残す
  const m=FAR.cv||(FAR.cv=document.createElement('canvas'));if(m.width!==cw||m.height!==ch){m.width=cw;m.height=ch;}const mc=m.getContext('2d');mc.clearRect(0,0,cw,ch);mc.imageSmoothingQuality='high';{const c0=c;c=mc;all();c=c0;}
  c.globalCompositeOperation='destination-in';c.drawImage(m,0,0);c.globalCompositeOperation='source-over';
  // 宇宙船〈ヴェガ〉の青い炉の光：夜も光って見える
  if(b.id==='vga'){const q=vgaW(70,12,-175),e=Math.hypot(b.x-ex,b.z-ez)||1,X=cw/2+((q[0]-b.x)*(ez-b.z)+(q[2]-b.z)*(b.x-ex))/e*k,Y=(b.H1-12)*k,r=Math.max(2,95*k)*1.8,o=0.9*(1-t0*0.6),gd=c.createRadialGradient(X,Y,0,X,Y,r);gd.addColorStop(0,`rgba(120,220,255,${o})`);gd.addColorStop(0.35,`rgba(40,140,255,${o*0.6})`);gd.addColorStop(1,'rgba(30,110,240,0)');c.fillStyle=gd;c.fillRect(X-r,Y-r,r*2,r*2);}
  if(s.al<1){c.globalCompositeOperation='destination-in';c.fillStyle=`rgba(0,0,0,${s.al})`;c.fillRect(0,0,cw,ch);c.globalCompositeOperation='source-over';}
  return true;}
// 板の一覧に、絵の大きさを入れる（bilList から1度だけ）
function farSet(L){const add=(n,id)=>{const m=FARM[id];if(!m)return;const b=L.find(q=>q.k===n);if(b)Object.assign(b,{id,W:m[0],H0:m[1],H1:m[2],off:m[3]});return b;};
  for(const[n,id]of[['ハルシャ','hsh'],['鉄塔市ヴァラ','val'],['チャルカム','chk'],['クラーゾ','klz'],['ドレン交易所','drn'],['ルーメ','lum'],['タリアリ','tal'],['セレスの塔','ser'],['南の検問所','skp']])add(n,id);
  for(const[c,id]of[[VGA.c,'vga'],[ARC.c,'arc'],[TRS.c,'trs']])if(c)add(c.name,id);
  for(const b of L)if(!b.o)b.c=(MAP.draws||MAP.cities).find(c=>c.name===b.k)||(b.id==='ser'?SKL.c:null);
  if(GRN.c&&FARM.gar)L.push({k:GRN.c.name,c:GRN.c,id:'gar',x:GRN.c.x,z:GRN.c.z,y:GRN.c.h,W:FARM.gar[0],H0:FARM.gar[1],H1:FARM.gar[2],off:FARM.gar[3],big:1,f(){}});
  if(GRN.c&&FARM.snw){const p=garW(4500,0,0),m=FARM.snw;L.push({k:'ガルナの雪山',id:'snw',sn:1,x:p[0],z:p[2],y:0,W:m[0],H0:m[1],H1:m[2],off:m[3],big:1,f(){}});}
  for(const b of L)if(b.o){if(b.o.t){const m=FARK[b.o.k];if(!m)continue;const s=b.o.sc;b.W=m[0]*s;b.H0=m[1]*s;b.H1=m[2]*s;}b.off=b.o.ext*0.8;b.id='m';}
  return L;}
// 中心の嵐の向こう側は、遠い地面と同じだけ隠す（0〜1。js/land.js の uCtr と同じ計算）
function farStorm(b,ex,ez){if(!(STG.cur>=0))return 1;const e=[CRT.cx-ex,CRT.cz-ez],l=Math.hypot(b.x-ex,b.z-ez)||1,f=[(b.x-ex)/l,(b.z-ez)/l],s=e[0]*f[0]+e[1]*f[1];if(s<=0||s>=l)return 1;const q=Math.abs(e[0]*f[1]-e[1]*f[0]);return 1-(1-smooth01((q-3000)/8500))*smooth01((l-s)/4000);}
// 街は、本物を描いている間は絵を出さない
const farNear=b=>b.sn?false:b.c?cityShown(b.c):false;
