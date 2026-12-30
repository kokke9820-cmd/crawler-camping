'use strict';
/* ==== 街の範囲（作者の指示 2026-12-27「都市の範囲に入ったらいつでも「入る」のボタンが出てくるように」） ====
   cityAt(x,z)＝「入る」が出る街（なければ null）。改造できる所も同じ。cityIn(x,z)＝街の中だけ（武器を使えない所）。
   街の中＝街の入口（map.js の cityDoor）＋街の真ん中から街の広さ r まで＋下の TWA（見た目の街の端。壁や盛り土の外側のすぐわきも入れる）。
   入口だけを知りたい所（標識を立てる場所・救助で運ぶ先）は cityDoor を使う。map.js・hamlets.js のあと、start.js より前に読む */
const TWA={
  'ハルシャ':[1400,(x,z)=>hshIn(x,z,-120)],
  'ドレン交易所':[900,(x,z,c)=>drnD(x-c.x,z-c.z)<DRZ.RT1+110],
  '塩湖のケル':[3900,(x,z)=>kpKeep(x,z,40)],/* 盛り土の内側（塩田と北の水田も） */
  '鉄塔市ヴァラ':[1620,(x,z)=>valInWall(x,z,-110)],/* 城壁と門のすぐ外まで */
  '南の検問所':[2000,(x,z)=>kpIn(TWAW(),...skpL(x,z))],/* 高さ5mの土の壁の内側 */
  'チャルカム':[1800,(x,z)=>chkSDw(x,z)>0&&chkE(...chkL(x,z))<1],
  'ガルナ':[1500,(x,z)=>garIn(x,z,15)],
  'タリアリ':[540,()=>true],
  'クラーゾ':[1100,(x,z)=>klzIn(x,z,90)],
  'ルーメ':[1100,(x,z)=>lumIn(x,z,110)],
  'ルディナ':[620,()=>false],
  'サッリ':[290,()=>true],/* 城壁の外のすぐわきまで */
  'ドゥルガル':[480,(x,z)=>babIn(x,z,12)],/* 溝の外のふちまで */
  'ウリガリ':[1500,(x,z)=>mzoE(...mzoL(x,z))<25],/* 外壁のすぐ外まで（耕地も） */
  'カンダラ':[700,(x,z)=>dgtIn('g',x,z),1],'ビダラ':[760,(x,z)=>dgtIn('s',x,z),1]};/* 谷底だけ。3つ目の1＝街の広さ r の丸は使わない（上の台地まで入ってしまうため） */
const dgtIn=(k,x,z)=>{if(groundH(x,z)>=DGTH)return false;const q=DTPOLY[k];let r=false,m=1e9;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[c,d]=q[j],u=c-a,v=d-b;if(b>z!==d>z&&x<(z-b)/v*u+a)r=!r;const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t));}return r||m<90;};
let TWAP=null;const TWAW=()=>TWAP||(TWAP=SKN.W.flat());
const TWAC={x:NaN,z:NaN,m:null,c:null};/* 同じ場所を1コマに何度も聞かれるので、前の答えを使う */
const twaIn=(c,x,z)=>{const T=TWA[c.name],a=x-c.x,b=z-c.z,d=a*a+b*b,R=c.r||200;return d<R*R&&!(T&&T[2])||!!T&&d<T[0]*T[0]&&T[1](x,z,c);};
/* cityIn＝街の中そのもの（上の表のまま）。武器を使えない所（js/town-arms.js）はこちら */
function cityIn(x,z){if(x===TWAC.x&&z===TWAC.z&&TWAC.m===MAP)return TWAC.c;
  const r=cityDoor(x,z)||TOWNS().find(c=>twaIn(c,x,z))||null;TWAC.x=x;TWAC.z=z;TWAC.m=MAP;return TWAC.c=r;}
/* cityAt＝街の中と、そのまわり TWN_（m）まで（作者の指示 2026-12-30「入り口の近くから街の周囲の入れる場所、街の中の全域どこでもコマンドが出るようにする」）。
   まわりのどこかの向きに街の中があるかを、20mのますごとに1回だけ調べて覚える。TWNX＝坂の下から入る街など、まわりを広く取る街 */
const TWN_=200,TWNX={'ドレン交易所':380},TWNC={M:new Map(),m:null,t:0};
function cityAt(x,z){const c=cityIn(x,z);if(c)return c;const n=performance.now();if(TWNC.m!==MAP||n-TWNC.t>2e4){TWNC.M.clear();TWNC.m=MAP;TWNC.t=n;}
  const i=Math.floor(x/20),j=Math.floor(z/20),k=i+','+j;let r=TWNC.M.get(k);if(r===undefined)TWNC.M.set(k,r=twaNear(i*20+10,j*20+10));
  return r&&TWA[r.name]&&TWA[r.name][2]&&groundH(x,z)>=DGTH?null:r;/* 谷底の街は、上の台地では出さない */}
function twaNear(x,z){for(const c of TOWNS()){const T=TWA[c.name],m=TWNX[c.name]||TWN_,R=Math.max(c.r||200,T?T[0]:0)+m;if((x-c.x)**2+(z-c.z)**2>R*R)continue;
    for(let e=0;e<m;){e=Math.min(m,e+90);for(let q=0;q<16;q++){const a=q*Math.PI/8,u=x+Math.cos(a)*e,v=z+Math.sin(a)*e;if(twaIn(c,u,v)||cityDoor(u,v)===c)return c;}}}return null;}
