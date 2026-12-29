'use strict';
/* ==== 街の範囲（作者の指示 2026-12-27「都市の範囲に入ったらいつでも「入る」のボタンが出てくるように」） ====
   cityAt(x,z)＝その場所が範囲に入っている街（なければ null）。「入る」・改造できる所・武器を使えない所（js/town-arms.js）は、全部これを見る。
   範囲＝街の入口（map.js の cityDoor）＋街の真ん中から街の広さ r まで＋下の TWA（見た目の街の端。壁や盛り土の外側のすぐわきも入れる）。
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
  'ウリガリ':[1500,(x,z)=>mzoE(...mzoL(x,z))<25]};/* 外壁のすぐ外まで（耕地も） */
let TWAP=null;const TWAW=()=>TWAP||(TWAP=SKN.W.flat());
const TWAC={x:NaN,z:NaN,m:null,c:null};/* 同じ場所を1コマに何度も聞かれるので、前の答えを使う */
function cityAt(x,z){if(x===TWAC.x&&z===TWAC.z&&TWAC.m===MAP)return TWAC.c;
  let r=cityDoor(x,z);if(!r)for(const c of TOWNS()){const T=TWA[c.name],a=x-c.x,b=z-c.z,d=a*a+b*b,R=c.r||200;if(d<R*R||T&&d<T[0]*T[0]&&T[1](x,z,c)){r=c;break;}}
  TWAC.x=x;TWAC.z=z;TWAC.m=MAP;return TWAC.c=r||null;}
