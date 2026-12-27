'use strict';
/* ==== 野生の生物（作者の指示 2026-12-26「これで実装しても進めてください」。形・生息地・採れる物の決まりは 決まり/旅と仕事と乗組員と音.md の「野生の生物12種類」） ====
   形は作者が了承した3Dを部位ごとに分けて軽くした img/wild/名札.bin と、細かい凹凸・色を写した絵 名札_c.webp・名札_n.webp（道具は voxel-tools\wild_life\game12）。近くに出すと決まってから読む。
   ・関節：脚は付け根の左右と2か所の曲げで足先を地面に留める。腕は肩・ひじ・手首・刃（指）の角度
   ・描き方：近く用と遠く用の形を画面での大きさで替え、部位ごとの向きをGPUに渡して1頭を1回で描く。影は遠く用の形
   ・狩り・残骸・札は js/hunt.js の仕組みに乗る。HUK に足し、動きだけ wldStep に替える。中の座標：x＝前、y＝上、z＝右、m */
/* 1種類：n 名前・meat 肉(食)・kara 甲殻(t)・rare レアメタル(t)・hp 場所ごとの耐久・mm 殻の厚さ・walk run 速さ(m/s)・num 群れ・see 気づく距離・A 歩幅の半分(m)・sd 横歩きなら1・md 気性（dig 砂へ逃げる・run 走って逃げる・wat 水へ逃げる・atk 襲う・gd 近づきすぎるか撃つと怒る・amb 砂にひそんで待つ・sc 死骸に集まる・gi 気にせず歩く）・hide ひそむ深さ・lv 足を1本ずつ地面に置いて描く（大きい物）・sat 色の強さ・B cl 体の箱（倍率の前）・base 形の元・sc 大きさ・pal 白青なら1・cap 1つの領域にいる数
   atk：d 威力・p 貫く力(mm)・r 届く距離(m)・t 1回の秒数
   rush：突撃（オオバサミ）。d 威力・p 貫く力・go 飛び出す距離(m)・st 止まる所（車両のふちまでの距離 m）・cd 次の突撃までの秒数
   rage：怒り（ソコヌシ）。攻撃されると、まわりのソコヌシ全部が rg 秒おそってくる。v 速さ・leg 脚の威力・arm ハサミの威力・p 貫く力・t 1回の秒数・cd 間の秒数 */
const WLDK={
 sunatsubu:{n:'スナツブ',meat:1,kara:0,hp:2,mm:0,walk:.5,run:5.5,num:[5,9],see:42,A:.075,sd:1,md:'dig',cap:60,hb:.7,rate:7},
 ashinaga:{n:'アシナガ',sc:1.36,meat:26,kara:.12,hp:34,mm:2,walk:1.3,run:11,num:[4,7],see:95,A:.85,md:'run',cap:24,rate:3},
 kamaashi:{n:'カマアシ',meat:18,kara:.15,hp:42,mm:5,walk:1.6,run:14.5,num:[1,2],nin:[3,5],see:85,A:.5,md:'atk',cap:16,rate:4.5,atk:{d:5,p:28,r:2.6,t:1.1}},
 shiofuri:{n:'シオフリ',sc:1.3,sat:1.25,meat:2,kara:0,hp:5,mm:1,walk:.5,run:5,num:[4,8],see:40,A:.12,sd:1,md:'dig',cap:50,hb:.7,rate:6,B:[.35,.55,.7],cl:.15},
 karaasari:{n:'カラアサリ',meat:2,kara:0,hp:7,mm:1,walk:.8,run:4.5,num:[4,7],see:9,A:.2,md:'sc',cap:99,hb:.7,rate:5,B:[.6,.45,.6],cl:.15},
 mizukaki:{n:'ミズカキ',sc:1.19,sat:1.25,meat:14,kara:.1,hp:34,mm:4,walk:1,run:8.5,num:[2,5],see:75,A:.42,sd:1,md:'wat',cap:20,rate:4.5,B:[.7,.85,1],cl:.5},
 iwakaburi:{n:'イワカブリ',sc:.9,meat:45,kara:.35,hp:110,mm:24,walk:.5,run:4.5,num:[1,3],see:13,A:.6,md:'gd',hide:.3,cap:12,rate:2.4,B:[1.6,1.7,2.4],cl:.6,atk:{d:8,p:45,r:1.5,t:1.5}},
 sabikui:{n:'サビクイ',sc:.9,meat:130,kara:1.2,hp:230,mm:28,walk:.9,run:8.5,num:[1,2],see:20,A:1.1,md:'gd',cap:5,rate:2.2,B:[2.4,3.2,5],cl:1.5,atk:{d:12,p:55,r:3.6,t:1.6}},
 sunagakure:{n:'スナガクレ',sc:1.15,meat:170,kara:1,hp:210,mm:12,walk:1.2,run:11,num:[1,1],see:32,A:1.2,md:'amb',hide:.84,cap:5,rate:2.4,B:[3,2.6,5],cl:1.4,atk:{d:16,p:70,r:7,t:1.5}},
 oobasami:{n:'オオバサミ',meat:220,kara:1.6,hp:300,mm:20,walk:2,run:20,num:[1,1],see:110,A:1.5,md:'atk',cap:5,rate:3.7,ac:20,rush:{d:30,p:95,go:9,st:6.6,cd:3.6},B:[2.6,4.2,6.5],cl:2,atk:{d:14,p:65,r:9.5,t:1.7}},
 oobasami_w:{n:'白青のオオバサミ',base:'oobasami',sc:3,pal:1,ex:1.5,lv:1,meat:1500,kara:8,rare:.25,hp:1600,mm:45,walk:3.4,run:22,num:[1,1],see:170,A:4.6,md:'atk',cap:1,rate:1.2,ac:20,rush:{d:70,p:190,go:27,st:24,cd:4.5},far:1500,B:[2.6,4.2,6.5],cl:2,atk:{d:34,p:130,r:28,t:2.3}},
 yamaseoi:{n:'ヤマセオイ',lv:1,gi:1,meat:6000,kara:12,hp:9000,mm:95,walk:1.5,run:2.6,num:[1,1],see:0,A:8,md:'gi',cap:1,rate:.35,far:2600,lost:1900,B:[23,23,46],cl:8},
 sokonushi:{n:'ソコヌシのメス',base:'sokonushi',lv:1,gi:1,meat:3000,kara:6,rare:.5,hp:4500,mm:40,walk:1.8,run:3.4,num:[1,1],see:0,A:9,md:'gi',cap:1,rate:.35,far:2600,lost:1900,B:[14,13,56],cl:36,rage:{v:10,leg:46,arm:58,p:120,t:2.5,cd:1.3}},
 sokonushi_m:{n:'ソコヌシのオス',base:'sokonushi',sc:1.5,lv:1,gi:1,meat:6000,kara:11,rare:.8,hp:8000,mm:55,walk:1.8,run:3.4,num:[1,1],see:0,A:13,md:'gi',cap:1,rate:.3,far:2600,lost:1900,B:[14,13,56],cl:36,rage:{v:11,leg:64,arm:80,p:170,t:2.9,cd:1.5}},
 sokonushi_c:{n:'ソコヌシの子ども',base:'sokonushi',sc:.5,lv:1,gi:1,meat:400,kara:1,rare:.08,hp:500,mm:12,walk:1.8,run:3.6,num:[1,1],see:0,A:4.6,md:'gi',cap:1,rate:.5,far:1400,lost:1900,B:[14,13,56],cl:36,rage:{v:9,leg:15,arm:19,p:50,t:1.7,cd:.9}},
 kamaashi_w:{n:'白青のカマアシ',base:'kamaashi',sc:3,pal:1,ex:.45,meat:160,kara:2.2,rare:.12,hp:420,mm:22,walk:2.6,run:15,num:[1,1],see:140,A:1.5,md:'atk',cap:4,rate:2.2,atk:{d:24,p:75,r:7,t:1.5}}};
/* 水辺の8種類（作者のイラスト 2026-12-27）。チャルカムの4種は湖の岸にいて、水へ逃げるだけ。塩湖の4種は遺跡セレスのまわりの水の中だけにいて、襲う
   ok 出る・歩ける場所（ないときは huOk）・dp いられる水の深さ(m)・hid ひそむ所・mist 背中の筒から吐く塩の霧（r 届く距離(m)・d 1秒の威力） */
Object.assign(WLDK,{
 taue:{n:'タウエ',meat:1,kara:0,hp:4,mm:1,walk:.5,run:4.5,num:[4,8],see:38,A:.12,sd:1,md:'wat',cap:50,hb:.7,rate:6,B:[.2,.2,.38],cl:.1},
 hasu:{n:'ハスカブリ',meat:14,kara:.12,hp:40,mm:8,walk:.45,run:4.6,num:[1,4],see:55,A:.42,md:'wat',cap:16,rate:3,B:[.95,.95,2.2],cl:.5},
 ohire:{n:'オオヒレ',meat:60,kara:.4,hp:95,mm:10,walk:1,run:10,num:[1,3],see:85,A:.7,md:'wat',cap:10,rate:3.4,B:[1.5,1.6,2.4],cl:.6},
 sagi:{n:'サギアシ',meat:6,kara:0,hp:14,mm:1,walk:.9,run:9.5,num:[3,5],see:90,A:.42,md:'wat',cap:24,rate:3.6,B:[.5,.5,2],cl:1},
 shioyoroi:{n:'シオヨロイ',meat:50,kara:.5,rare:.01,hp:160,mm:26,walk:.7,run:8,num:[1,2],see:30,A:.65,md:'amb',hide:.42,hid:'塩の中',dp:1.9,cap:8,rate:3,B:[2,1.9,3.6],cl:.7,atk:{d:11,p:60,r:3.6,t:1.4}},
 kabe:{n:'カベハシリ',meat:32,kara:.25,rare:.008,hp:75,mm:8,walk:2,run:16,num:[3,5],see:90,A:1.1,md:'atk',dp:2,cap:18,rate:3.4,B:[1.6,1.6,3.4],cl:.8,atk:{d:4,p:30,r:4,t:.9}},
 kiri:{n:'キリハキ',meat:150,kara:1.3,rare:.03,hp:270,mm:26,walk:1,run:9.5,num:[1,1],see:85,A:1.3,md:'atk',dp:2.9,cap:4,rate:2.4,B:[3,2.8,5.4],cl:1.3,mist:{r:30,d:1.1},atk:{d:16,p:75,r:5.4,t:1.7}},
 fuka:{n:'フカヅメ',lv:1,meat:480,kara:3,rare:.1,hp:720,mm:32,walk:1.8,run:13,num:[1,1],see:45,A:3.4,md:'amb',hide:.62,hid:'水の中',dp:4.4,cap:2,rate:1.4,far:900,B:[4,3.8,6],cl:1.6,atk:{d:26,p:110,r:13.5,t:1.9}}});
const WILD={D:{},G:{},st:{},q:null,at:{}};
/* ---- 領域（番号は地図の A1〜F7）。湖・街の中・山は huOk が先に外す ---- */
const WLDR={B:[[300,352,'B1'],[352,25,'B2'],[25,112,'B3'],[112,188,'B4'],[188,300,'B5']],
 C:[[262,306,'C1'],[306,340,'C2'],[340,28,'C3'],[28,60,'C5'],[60,108,'C6'],[108,140,'C7'],[140,187,'C8'],[187,218,'C9'],[218,262,'C10']],
 D:[[264,312,'D1'],[312,340,'D2'],[340,22,'D3'],[22,62,'D4'],[62,108,'D5'],[108,150,'D6'],[150,200,'D7'],[200,232,'D8'],[232,264,'D9']],
 E:[[268,290,'E1'],[290,342,'E2'],[342,3,'E3'],[3,27,'E4'],[27,52,'E5'],[52,86,'E6'],[86,118,'E7'],[118,152,'E8'],[152,188,'E9'],[188,212,'E10'],[212,240,'E11'],[240,268,'E12']]};
function wldReg(x,z){const dx=x-CRT.cx,dz=z-CRT.cz,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx);if(r<CRT.zone)return'A1';if(r>22000)return'F';const k=r<bowlR(BOWL.S[0],a)?'B':r<bowlR(BOWL.S[1],a)?'C':r<bowlR(BOWL.S[2],a)?'D':'E',d=(a*180/Math.PI+360)%360;
 for(const[s,e,n]of WLDR[k])if(s<e?d>=s&&d<e:d>=s||d<e)return n;return k;}
// アシナガの群れ：外の台地を4つの群れが回る。日が進むと場所が変わる（1日に約9度＝約3km）。群れの近くほど出やすい
const wldHerd=(x,z)=>{const a=Math.atan2(z-CRT.cz,x-CRT.cx)*180/Math.PI;let b=180;for(let i=0;i<4;i++){const d=Math.abs(((a-(i*97+dayNow()*(i%2?-9:9)))%360+540)%360-180);b=Math.min(b,d);}return b<16?3:b<28?1:.12;};
// その場所での出やすさ。0なら出ない
const WLDH={
 sunatsubu:(q,x,z,w)=>/^(E2|E5|E11|D6|D7|D9)$/.test(q)&&w.dune>.45?2.2:0,
 ashinaga:(q,x,z,w)=>/^E(1|3|4|6|7|8|9|10)$/.test(q)&&w.dune<.6&&w.rock<.6?wldHerd(x,z):0,
 kamaashi:(q,x,z,w)=>/^(D8|E1|E7|E10)$/.test(q)&&w.dune<.6?.8:/^C(2|8|9)$/.test(q)?2:0,
 kamaashi_w:q=>q[0]==='B'||q==='A1'?.5:0};
{const red=q=>/^(D3|E6|E7|C9|B2)$/.test(q);Object.assign(WLDH,{
 shiofuri:q=>/^(C3|C5|C6|D5|B3)$/.test(q)?2:0,karaasari:()=>0,/* 死骸が出ると来る（wldCar） */
 mizukaki:(q,x,z)=>{const d=Math.min(lakeSDw(x,z),rvSD(x,z));return d>5&&d<85?3:0;},
 iwakaburi:(q,x,z,w)=>red(q)&&w.dune<.6?1.4:0,oobasami:(q,x,z,w)=>red(q)&&w.dune<.6?.7:0,oobasami_w:q=>q[0]==='B'||q==='A1'?.35:0,
 sabikui:(q,x,z)=>MAP.ruins.some(u=>{if(!u.own)return false;const d=Math.hypot(u.x-x,u.z-z);return d>(u.r||80)+30&&d<(u.r||80)+1300;})?2.6:0,
 sunagakure:(q,x,z,w)=>/^(E2|E5|E11)$/.test(q)&&w.dune>.45&&roadFar(x,z)>280?1.3:0,
 yamaseoi:()=>0,sokonushi:()=>0,sokonushi_m:()=>0,sokonushi_c:()=>0});}
/* 水辺の8種類の場所。チャルカム＝湖の岸で、街の外（街の中では武器を使えないので、狩れる所だけ）。塩湖＝遺跡セレスの島のふちから500mまでの水の中（作者の指示 2026-12-27「塩湖のカニは遺跡周辺だけ」） */
const wldFlat=(x,z)=>{const h=groundH(x,z);return Math.max(Math.abs(groundH(x+6,z)-h),Math.abs(groundH(x-6,z)-h),Math.abs(groundH(x,z+6)-h),Math.abs(groundH(x,z-6)-h))<3;};
const wldChk=(x,z)=>{const d=chkSDw(x,z);if(!(d>4&&d<75)||chkWater(x,z)||chkHit(x,z))return false;const c=MAP.cities.find(q=>q.name==='チャルカム');return !!c&&Math.hypot(x-c.x,z-c.z)>c.r+60&&wldFlat(x,z);};
// 遺跡のまわりの、いられる所の深さ（いられない所は 99）。湖の形は変わらないので、3mのますで覚える（毎コマ計算すると重い）
const WLDSM={c:null,m:new Map()};
const wldSd=(x,z)=>{if(!SKL.c||SKL.W==null)return 99;if(WLDSM.c!==SKL.c||WLDSM.o!==SKL.ob||WLDSM.m.size>30000){WLDSM.c=SKL.c;WLDSM.o=SKL.ob;WLDSM.m.clear();}const a=Math.floor(x/3),b=Math.floor(z/3),k=a*131072+b;let v=WLDSM.m.get(k);if(v===undefined){const X=a*3+1.5,Z=b*3+1.5,l=kelL(X,Z),i=kelIsl(l[0],l[1]);v=i>14&&i<500&&kelSDw(X,Z)<-6&&!wdObs(X,Z)&&!cerHit(X,Z)?wdDep(X,Z):99;WLDSM.m.set(k,v);}return v;};
const wldSalt=(x,z,dp)=>wldSd(x,z)<=dp;
const wldSpc=(x,z)=>wldChk(x,z)||wldSalt(x,z,4.4);
for(const k of['taue','hasu','ohire','sagi'])WLDK[k].ok=wldChk;for(const k of['shioyoroi','kabe','kiri','fuka']){const D=WLDK[k].dp;WLDK[k].ok=(x,z)=>wldSalt(x,z,D);WLDK[k].salt=1;}
{const w={taue:2.2,hasu:1.7,ohire:1.2,sagi:1.5,shioyoroi:1.3,kabe:1.5,kiri:.9,fuka:.45};for(const k in w)WLDH[k]=(q,x,z)=>WLDK[k].ok(x,z)?w[k]:0;}
const wldOk=(K,x,z)=>K.ok?K.ok(x,z):huOk(x,z);
// 夜の活発さ 0（昼）〜1（夜）。夜は多く出て、よく歩き、遠くから気づき、速い（作者の指示 2026-12-26）
const wldNt=()=>{const h=hour();return h<4.5||h>20.5?1:h<6.5?(6.5-h)/2:h>18.5?(h-18.5)/2:0;};
/* ---- 数の増減：狩ると領域ごとに減り、1日に5%ずつ戻る（ECO に覚える） ---- */
const WLDG=.05;
function wldPop(q,k,sub){const P=(ECO=ECO||{v:1}).wl=ECO.wl||{},i=q+':'+k,o=P[i],n=dayNow();let v=o?Math.min(1,o[0]+Math.max(0,n-o[1])*WLDG):1;if(sub){v=Math.max(0,v-sub/WLDK[k].cap);P[i]=[Math.round(v*1000)/1000,Math.round(n*100)/100];}else if(o&&v>=1)delete P[i];return v;}
/* ---- 読む ----
   形は2つ：近く用（約1〜3万面。色と凹凸の絵を貼る）と、遠く用（その約8分の1。点に色）。絵は、作者が了承した元の細かい形（33万〜69万面）から凹凸・すき間の暗さ・つやを写し、粒・横すじ・毛穴・ひび・すれを描き足した物（作者の指示 2026-12-26「軽量化する前よりさらに細かく、なおかつ軽いまま」）。
   関節はGPUで動かすので、動きのコマごとに形を持たない（持つのは部位ごとの向きだけ） */
const WLDVER=3;
function wldLoad(k){const b=WLDK[k].base||k;if(WILD.D[b])return WILD.D[b]===1?null:WILD.D[b];WILD.D[b]=1;const g=(u,f)=>fetch(`img/wild/${b}${u}?v=${WLDVER}`).then(r=>{if(!r.ok)throw 0;return r[f]();}),im=B=>createImageBitmap(B,{premultiplyAlpha:'none',colorSpaceConversion:'none'});
 Promise.all([g('.bin','arrayBuffer'),g('_c.webp','blob').then(im),g('_n.webp','blob').then(im).then(M=>{const n=M.width/2;return Promise.all([0,1,2,3].map(i=>createImageBitmap(M,(i&1)*n,(i>>1)*n,n,n))).then(L=>{M.close();return L;});})]).then(([B,c,n])=>{const h=new Uint32Array(B,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,h)));let o=4+h;const t=(T,c)=>{const a=new T(B,o,c);o+=(a.byteLength+3)&~3;return a;};
  H.near={p:t(Int16Array,H.nv*3),u:t(Uint16Array,H.nv*2),b:t(Uint8Array,H.nv),f:t(Uint16Array,H.ni)};H.far={p:t(Int16Array,H.fv*3),n:t(Int8Array,H.fv*3),c:t(Uint8Array,H.fv*3),b:t(Uint8Array,H.fv),f:t(Uint16Array,H.fi)};H.im=[c,...n];WILD.D[b]=H;}).catch(()=>{setTimeout(()=>{delete WILD.D[b];},20000);});return null;}
/* ---- 姿勢 ---- */
const wldV=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],wldX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],wldAp=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const wldRo=(p,a,t)=>M4.mul(M4.tr(p[0],p[1],p[2]),M4.mul(axisRot(a,t),M4.tr(-p[0],-p[1],-p[2])));
// 脚：足先を T に置く。付け根で左右に向け、2本目の節の根元とひざ（2か所に分ける）を曲げて合わせる
let WLDS=0;
function wldLeg(J,T){const h=J[0],f=J[J.length-1],a0=Math.atan2(f[2]-h[2],f[0]-h[0]),a1=Math.atan2(T[2]-h[2],T[0]-h[0]),yw=cbWrap(a1-a0),M0=wldRo(h,[0,1,0],-yw),d=[Math.cos(a0),0,Math.sin(a0)],ax=[-d[2],0,d[0]],U=wldAp(wldRo(h,[0,1,0],yw),T);
 // 曲げの計算は、脚の面の中（外向きの長さ r と高さ y）の2つの数字だけでする（行列で解くより10倍ほど軽い）
 const pr=p=>[(p[0]-h[0])*d[0]+(p[2]-h[2])*d[2],p[1]],a1_=pr(J[1]),a2=pr(J[2]),a3=pr(J[3]),fp=pr(f),g=pr(U),q=WLDS||(WLDS=Math.sign(wldAp(axisRot([0,0,1],.1),[1,0,0])[1])),ro=(p,o,c,s)=>{const x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*c-y*s,o[1]+x*s+y*c];};
 const F=(al,be)=>{const c=Math.cos(be*.5),s=q*Math.sin(be*.5);return ro(ro(ro(fp,a3,c,s),a2,c,s),a1_,Math.cos(al),q*Math.sin(al));};let al=0,be=0;
 for(let i=0;i<9;i++){const R=F(al,be),e0=g[0]-R[0],e1=g[1]-R[1];if(Math.abs(e0)+Math.abs(e1)<1e-3)break;const E=1e-3,a=F(al+E,be),b=F(al,be+E),m=(a[0]-R[0])/E,n=(b[0]-R[0])/E,o=(a[1]-R[1])/E,p=(b[1]-R[1])/E,D=m*p-n*o||1e-6;al+=clamp((e0*p-n*e1)/D,-.35,.35);be+=clamp((m*e1-o*e0)/D,-.35,.35);al=clamp(al,-1.3,1.3);be=clamp(be,-1.9,1.9);}
 const m1=M4.mul(M0,wldRo(J[1],ax,al)),m2=M4.mul(m1,wldRo(J[2],ax,be*.5)),m3=M4.mul(m2,wldRo(J[3],ax,be*.5));return[M0,m1,m2,m3,m3];}
// 腕：角度（度）。sy sp 肩の左右・上下、ey ep ひじ、wy wp 手首、jw 指や刃の開き。左右は内側を＋にそろえる
function wldArm(A,s,o){const r=Math.PI/180,ry=(p,t)=>wldRo(p,[0,1,0],s*(t||0)*r),rz=(p,t)=>wldRo(p,[0,0,1],(t||0)*r),S=M4.mul(ry(A.sh,o.sy),rz(A.sh,o.sp)),E=M4.mul(S,M4.mul(ry(A.el,o.ey),rz(A.el,o.ep))),W=M4.mul(E,M4.mul(ry(A.wr,o.wy),rz(A.wr,o.wp)));let x=A.hx?A.hx.map(v=>v*s):norm(wldX(wldV(A.hg,A.wr),wldV(A.tip,A.hg)));return[S,E,W,M4.mul(W,wldRo(A.hg,x,(o.jw||0)*r))];}
const wldLerp=(L,t)=>{const x=clamp(t,0,1)*(L.length-1),i=Math.min(L.length-2,Math.floor(x)),u=smooth(x-i),o={};for(const k of['sy','sp','ey','ep','wy','wp','jw'])o[k]=(L[i][k]||0)*(1-u)+(L[i+1][k]||0)*u;return o;};
// 腕の動き。feed 食べる（左右が交互）・atk 襲う（振り上げ→突き出す→引き寄せる）・run 走る・die 倒れる
const WLDP={
 kamaashi:{run:{sp:6,wp:6},feed:[{},{sp:-6,wp:-10,jw:-24},{sp:2,wp:6,jw:4},{}],atk:[{},{sp:20,wp:34,jw:-60},{sp:24,wp:38,jw:-104},{sy:5,sp:-6,wp:-22,jw:-112},{sy:9,sp:-10,wp:-26,jw:-30},{}],die:{sy:10,sp:-10,wp:-12,jw:-36}},
 ashinaga:{run:{sp:4},feed:[{},{sp:-14,wp:-22,jw:12},{sp:-10,wp:-14,jw:0},{sp:8,ey:20,wp:18},{}],atk:[{},{}],die:{sy:14,sp:-8,ey:16,jw:8}},
 sunatsubu:{run:{sp:8,ey:12},feed:[{},{sp:-12,wp:-14,jw:12},{sp:6,ey:26,wp:16},{}],atk:[{},{}],die:{sy:10,sp:10,ey:20,jw:14}}};
{const c=(o,q)=>({run:{sp:o.up,ey:o.in},feed:[{},{sp:-7,wp:-12,jw:14},{sp:3,ey:o.in+8,wp:12},{}],atk:[{},{sy:-9,sp:o.hi,wp:8,jw:26},{sy:-11,sp:o.hi+4,wp:12,jw:32},{sy:1,sp:-5,wp:-6,jw:28},{sy:2,sp:-7,wp:-6,jw:-3},{}],die:{sy:4,sp:-6,wp:-6,jw:16}});
 Object.assign(WLDP,{taue:c({up:4,in:4,hi:14}),hasu:c({up:4,in:0,hi:16}),ohire:c({up:4,in:2,hi:14}),sagi:c({up:3,in:0,hi:10}),shioyoroi:c({up:3,in:0,hi:16}),kabe:c({up:5,in:0,hi:18}),kiri:c({up:4,in:0,hi:18}),fuka:c({up:3,in:0,hi:16}),shiofuri:c({up:4,in:0,hi:14}),karaasari:c({up:5,in:4,hi:14}),mizukaki:c({up:4,in:4,hi:14}),iwakaburi:c({up:4,in:0,hi:16}),sabikui:c({up:4,in:0,hi:18}),sunagakure:c({up:4,in:0,hi:18}),oobasami:c({up:5,in:0,hi:20}),sokonushi:c({up:0,in:2,hi:8})});}
// 突撃の腕：腕を外へ大きく開いて身をかがめる → 開いたまま飛び出す → 両側から強く挟む → 開く。時間の割合は WLDRU とそろえる
WLDP.oobasami.rush=[{},{sy:-20,sp:8,wp:4,jw:34},{sy:-26,sp:4,wp:2,jw:46},{sy:-24,sp:-4,jw:46},{sy:13,sp:-7,wp:-5,jw:-4},{sy:15,sp:-7,wp:-6,jw:-6},{sy:12,sp:-5,wp:-4,jw:-4},{sy:-6,sp:4,jw:22},{}];
// 突撃の時間(秒)：w かがむ・g 飛び出す・h 挟みつける・r 離れる
const WLDRU={w:.42,g:.16,h:.6,r:.42},WLDRT=WLDRU.w+WLDRU.g+WLDRU.h+WLDRU.r;
// 突撃の時計を、上の9つの姿勢の番号（0〜1）に直す
const wldRuT=t=>{const{w,g,h,r}=WLDRU;return(t<w?t/w*2.4:t<w+g?2.4+(t-w)/g*1:t<w+g+.08?3.4+(t-w-g)/.08*.8:t<w+g+h?4.2+(t-w-g-.08)/(h-.08)*1.8:6+Math.min(1,(t-w-g-h)/r)*2)/8;};
/* 普段の構え（作者の指示 2026-12-27）：ハサミを体の前に横向きに構える。左右は重ねず、小さいハサミは大きいハサミの後ろ。鎌のカマアシは入れない。
   数字は、右腕・左腕の [肩の左右,上下,ひじの左右,上下,手首の左右,上下]（左が無い種類は右と同じ）。部品どうしが当たらない角度を探して決めた物 */
const WLDGD={sunatsubu:[[-39,-14,11,9,65,34]],ashinaga:[[-11,28,-6,5,50,-5]],shiofuri:[[-5,-8,41,13,46,3],[29,11,33,-5,20,17]],karaasari:[[19,-9,20,17,10,-2],[-37,-25,22,24,69,-12]],mizukaki:[[-35,-23,-3,17,61,11]],iwakaburi:[[-39,9,-10,-13,90,10]],sabikui:[[-13,-2,0,-7,62,26],[-42,-24,35,22,79,-1]],sunagakure:[[-43,-9,-1,-16,85,11]],oobasami:[[4,-3,19,13,53,28],[-23,13,73,32,38,5]],sokonushi:[[-45,32,2,-17,82,-16]],taue:[[-37,-1,-8,5,84,28]],hasu:[[-14,20,-4,9,42,15]],ohire:[[-16,10,16,12,35,22]],sagi:[[-24,34,-24,30,59,-25]],shioyoroi:[[-2,-18,19,28,45,5],[-34,5,28,-12,62,16]],kabe:[[-36,-1,-9,2,78,4]],kiri:[[-7,-9,23,16,29,22],[-32,7,-15,-18,94,21]],fuka:[[-18,-16,10,9,62,19],[-38,-10,-4,-20,94,5]]};
const WLDGK=['sy','sp','ey','ep','wy','wp'];
// 動き o に、構えを割合 w で足す。襲う・倒れるときは w を下げて腕をほどく
function wldGd(b,v,o,w){const G=WLDGD[b];if(!G)return o;const g=v<0&&G[1]||G[0],r={jw:o.jw||0};WLDGK.forEach((k,i)=>{r[k]=(o[k]||0)+g[i]*w;});return r;}
const wldGw=(u,a,z)=>1-smooth(clamp(u/a,0,1))+smooth(clamp((u-z)/(1-z),0,1));
// 歩く・食べる・襲うときの腕。構えのある種類は、横に構えたまま小さく動かす
const wldWk=(b,v,q)=>wldGd(b,v,WLDGD[b]?{sp:1+.8*Math.sin(q)}:Object.assign({},WLDP[b].run,{sp:WLDP[b].run.sp+2.5*Math.sin(q+(v>0?0:1.6))}),1);
const wldFd=(b,v,u)=>{const o=wldLerp(WLDP[b].feed,u),G=WLDGD[b],k=G&&G[1]?.1:.3/* 前後に並べて構える種類は、すき間が狭いので小さく */;return G?wldGd(b,v,{sp:o.sp*k,wp:o.wp*k,jw:o.jw*(G[1]?.5:1)},1):o;};
const wldAk=(b,v,u)=>wldGd(b,v,wldLerp(WLDP[b].atk,u),wldGw(u,.2,.82));
const wldRk=(b,v,u)=>wldGd(b,v,wldLerp(WLDP[b].rush,u),wldGw(u,.2,.88));
const wldDk=(b,v,e)=>{const o={},P=WLDP[b].die;for(const q in P)o[q]=P[q]*e;return wldGd(b,v,o,1-e);};
const WLDF={walk:24,feed:10,atk:20,die:7,rush:25};
function wldPose(H,k,set,i){const b=WLDK[k].base||k,K=WLDK[k],P=WLDP[b],m=H.nm.map(()=>null),n=WLDF[set],t=set==='walk'||set==='feed'?i/n:i/(n-1);let dy=0;m[0]=null;const A=K.A/(K.sc||1),dut=.56,sd=K.sd?1:0,bl=H.belly,put=(p,M)=>M.forEach((x,q)=>{const c=H.nm.indexOf(p+'_'+'MKPD'[q]);if(c>=0)m[c]=x;});
 for(const c of['R','L'])for(let g=0;H.J['leg'+c+g];g++){const J=H.J['leg'+c+g],f=J[J.length-1],T=f.slice();
  if(set==='walk'){const ph=(t+((g+(c==='L'?1:0))%2)*.5+g*.06)%1;let u,l=0;if(ph<dut)u=1-2*ph/dut;else{const v=(ph-dut)/(1-dut);u=-1+2*smooth(v);l=Math.sin(v*Math.PI);}T[sd?2:0]+=u*A;T[1]+=l*A*.75;}
  else if(set==='rush'){/* かがんで後ろへためる→前へ伸びる→踏んばる */const q=t*8,cr=q<2.4?smooth(q/2.4):q<3.4?1-.6*(q-2.4):q<6?.4:.4*(1-(q-6)/2);dy=bl*.42*cr;T[1]+=dy;T[0]+=q<2.4?A*.55*cr:q<4.2?A*(.55-1.5*smooth((q-2.4)/1.8)):-A*.95*(1-smooth(clamp((q-6)/2,0,1)));}
  else if(set==='die'){const e=smooth(t);dy=bl*.93*e;const c0=J[1],r=1-.3*e-.07*((g*7+(c==='L'?3:0))%3)*e;T[0]=c0[0]+(f[0]-c0[0])*r;T[2]=c0[2]+(f[2]-c0[2])*r;T[1]+=dy+bl*.12*((g+(c==='L'?1:0))%2)*e;}
  const M=wldLeg(J,T);M.forEach((x,q)=>{m[H.nm.indexOf('leg'+c+g+'_'+q)]=x;});}
 for(const c of['R','L']){const a=H.J['arm'+c],s=c==='R'?1:-1;if(!a)continue;const o=set==='walk'?wldWk(b,s,t*Math.PI*4):set==='feed'?wldFd(b,s,(t+(s>0?0:.5))%1):set==='atk'?wldAk(b,s,clamp(t*1.12-(s>0?0:.12),0,1)):set==='rush'?wldRk(b,s,t):wldDk(b,s,smooth(t));put('arm'+c,wldArm(a,s,o));}
 for(const c of['R','L']){const j=H.J['fin'+c];if(j)m[H.nm.indexOf('fin'+c)]=wldRo(j[0],[0,1,0],(c==='R'?1:-1)*(set==='walk'?.22*Math.sin(t*Math.PI*2):.05*Math.sin(t*Math.PI*2)));}
 return{m,dy};}
/* ---- 描き方（シェーダー） ---- */
const VS_WLD=`#version 300 es
in vec3 aPos;in vec3 aNor;in vec3 aCol;in vec2 aUv;in float aB;uniform vec4 uBo[156];uniform mat4 uVP,uModel;uniform float uR,uSc,uTx;
out vec3 vWorld,vCol,vNor,vLoc;out vec2 vUv;flat out vec3 vA,vB,vC;flat out float vMi;
void main(){int b=int(aB+.5);vMi=b>127?-1.:1.;b=(b&127)*3;vec4 p=vec4(aPos*uR,1.),r0=uBo[b],r1=uBo[b+1],r2=uBo[b+2];vLoc=p.xyz*uSc;vec4 w=uModel*vec4(vec3(dot(r0,p),dot(r1,p),dot(r2,p))*uSc,1.);
 mat3 M=mat3(uModel)*transpose(mat3(r0.xyz,r1.xyz,r2.xyz));vA=M[0];vB=M[1];vC=M[2];vNor=uTx>.5?vec3(0.,1.,0.):M*aNor;vCol=aCol;vUv=aUv;vWorld=w.xyz;gl_Position=uVP*w;}`;
const FS_WLD=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vWorld,vCol,vNor,vLoc;in vec2 vUv;flat in vec3 vA,vB,vC;flat in float vMi;
uniform vec3 uLight,uFog,uEye,uLD;uniform float uFogOn,uNight,uAlpha,uLand,uQ,uTx,uSat,uPal,uFlat,uDet,uCl;uniform vec4 uTint,uCa;uniform vec2 uFogD;uniform sampler2D uCT;uniform sampler2DArray uNT;
${GL_LAND.slice(0,GL_LAND.indexOf('// 上から見た高さの絵で'))}
out vec4 o;
// 白青の大きな個体の割れ目：表面を大小の板に分ける。返す物＝板のふちまでの近さ・板ごとの数・板の中心への向き
vec4 wCell(vec2 p){vec2 i=floor(p),f=p-i,c=vec2(0.);float a=9.,b=9.,h=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),q=i+g;float r=fract(sin(dot(q,vec2(12.98,78.23)))*4375.5);vec2 d=g+.5+.38*vec2(sin(r*6.28),cos(r*17.))-f;float l=dot(d,d);if(l<a){b=a;a=l;h=r;c=d;}else if(l<b)b=l;}return vec4(sqrt(b)-sqrt(a),h,c);}
// 3倍に伸ばした絵の上に、実寸の割れ目・粒・色むらを重ねる。離れると自然に消える。t＝形の向き
void big(inout vec3 t,inout float gl,out float sm,out float sh,out vec2 mo){sm=0.;sh=1.;mo=vec2(.5);
 vec3 q=vLoc/uCl,g=abs(cross(dFdx(vLoc),dFdy(vLoc)));int ax=g.y>g.x&&g.y>g.z?1:g.x>g.z?0:2;vec2 p=ax==1?q.xz:ax==0?q.yz:q.xy;float k=1.-smoothstep(30.,75.,distance(vWorld,uEye)/uCl);vec2 T=vec2(0.);
 if(uDet>0.){vec4 M=texture(uN1,p*.043),m=texture(uN1,p*.31);mo=vec2(M.r*.65+m.g*.35,M.b);p+=(m.rg-.5)*.7;vec4 e=texture(uN1,p*1.7)-.5,E=texture(uN1,p*.7)-.5;T+=(e.rg*.7+E.gb*.35)*k;sh+=(e.a*.6+m.b-.5)*.34;}
 if(k>.01){float x=uPal>1.5?0.:1.;vec4 c=x>.5?wCell(p*.62):vec4(1.,.5,0.,0.),d=wCell(p*2.6+7.);float w=(1.-smoothstep(.01,.09,c.x))*k*x,v=(1.-smoothstep(.0,.2,d.x))*k*.5;T-=c.zw*w*.8/max(.2,length(c.zw))+d.zw*v*.8/max(.2,length(d.zw));sm=max(w*.85,v*.45);sh*=(1.+(c.y-.5)*.22*k*x)*(1.+(d.y-.5)*.14*k);}
 t+=ax==1?vec3(T.x,0.,T.y):ax==0?vec3(0.,T.x,T.y):vec3(T.x,T.y,0.);gl*=1.-.6*sm;}
void main(){if(uFlat>.5){o=vec4(uTint.rgb,uAlpha);return;}
 vec3 a=vCol,n;float gl=.25,sm=0.,sh=1.;vec2 mo=vec2(.5);
 if(uTx>.5){a=texture(uCT,vUv).rgb;vec3 t=vec3(texture(uNT,vec3(vUv,0.)).r,texture(uNT,vec3(vUv,1.)).r,texture(uNT,vec3(vUv,2.)).r)*2.-1.;gl=texture(uNT,vec3(vUv,3.)).r;
  // すぐ近くで見たときの、さらに細かいざらつき（くり返しの模様。遠いと自然に消える）
  if(uDet>0.){vec4 d=texture(uN1,vUv*uDet)-.5,e=texture(uN1,vUv*uDet*.31+.4)-.5;float k=1.-smoothstep(.8,.97,gl);t+=(d.rgb*.55+e.gra*.45)*k;a*=1.+(d.a*.5+e.r*.4)*k;}
  t=t.yzx;
  if(uPal>.5)big(t,gl,sm,sh,mo);
  t.z*=vMi;n=normalize(vA*t.x+vB*t.y+vC*t.z);}
 else if(uPal>1.5){vec3 t=normalize(vNor)*mat3(vA,vB,vC);big(t,gl,sm,sh,mo);n=normalize(vA*t.x+vB*t.y+vC*t.z);}
 else n=normalize(vNor);
 gl*=mix(uCa.z,min(1.,uCa.z+.35),smoothstep(.88,.97,gl));/* つやを抑える。ぬれた目だけは少し残す */
 if(uPal>.5){vec3 a0=a;float l=clamp((a.r*.35+a.g*.45+a.b*.2)*1.5+.12,0.,1.),q=clamp(a.r-a.b,0.,1.),d=min(1.,l/.3);/* 荒野の赤い光でくすむ分、青を先に足す */a=vec3(.54+.50*l-.06*q,.82+.38*l,1.18+.22*l)*vec3(.35+.65*d,.4+.6*d,.5+.5*d);l=(a.r+a.g+a.b)/3.;a=(l+(a-l)*(.5+.5*uCa.x))*mix(1.,.82,step(uCa.z,.99))/* 日なたで白く飛ばないように */;
  a*=sh*mix(vec3(1.),vec3(.46,.52,.66),sm);a*=mix(vec3(.66,.77,.96),vec3(1.03,1.07,1.12),smoothstep(.32,.62,mo.x));a=mix(a,vec3(.74,.62,.47),(.18*sm+.12*smoothstep(.5,.75,mo.y))*(.4+.6*clamp(vA.y+vB.y+vC.y,0.,1.)));/* 溝は濃い青、ところどころ色が沈み、くぼみに砂が残る */
  if(uPal>1.5)a=mix(a,a0*vec3(1.,1.02,1.05),smoothstep(.05,.14,a0.r-a0.b)*.8);/* 足した形のうち、黄みのある物（鉱物・とげの先）は元の色 */}
 else{float l=(a.r+a.g+a.b)/3.;float x=max(a.r,max(a.g,a.b)),m=x-min(a.r,min(a.g,a.b)),q=uSat*uCa.x/(1.+uCa.y*m);float e=max(0.,1.-q);a=clamp(((l+(x-l)*.5*e)*mix(vec3(1.),vec3(1.14,1.,.80),min(1.,e*1.6))+(a-l)*q)*uCa.w,0.,1.);/* 色を抜いた分だけ暗く見えるので、少し明るさを戻す。灰色でなく土の色へ寄せる */}
 vec3 c,V=normalize(uEye-vWorld);
 if(uLand>1.5){float nl=max(0.,dot(n,uSun)),s=nl>.001?landSh(vWorld,n):0.,k=min(uCv,1.5),k1=min(k,1.),dn=.5-.5*n.y,lo=1.-smoothstep(0.,6.,max(vWorld.y,0.)),sd=dot(n.xz,normalize(uSun.xz+vec2(1e-4)));
  vec3 am=uAmb*(.98+.34*n.y)+vec3(uTn[7].z),sky=uAmb*mix(vec3(.80,.80,.84),vec3(1.10,1.07,1.02),clamp(.5+.42*sd+.38*n.y,0.,1.))*(1.-.22*lo*dn);am=mix(am,sky,k1)+uSC*vec3(.62,.40,.23)*(.30+.22*max(uSun.y,0.))*dn*(.25+.75*lo)*(.75+.25*sd)*k;
  // 殻のつや：日の照り返しと、ふちに映る空
  vec3 h=normalize(V+uSun);float sp=pow(max(dot(n,h),0.),mix(10.,110.,gl*gl))*gl*(.35+.9*gl)*s,fr=pow(1.-max(dot(n,V),0.),4.);
  c=(a*(am+uSC*.82*nl*s)+uSC*sp*.75+uAmb*fr*gl*(.35+.4*max(n.y,0.)))*uLight*uTn[7].y;}
 else{float nl=max(0.,dot(n,uLD));vec3 h=normalize(V+uLD);c=(a*(.5+.55*nl)+vec3(pow(max(dot(n,h),0.),mix(10.,110.,gl*gl))*gl*(.3+.7*gl)*.5))*uLight;}
 if(uFogOn>1.5){float d=distance(vWorld,uEye)*(1.-0.8*clamp((vWorld.y-uEye.y+5.)/170.,0.,1.));float t=clamp((d-uFogD.x)/max(1.,uFogD.y),0.,1.);t=1.-(1.-t)*(1.-t);if(uFogOn>2.99&&t>0.985)discard;c=mix(c,uFog,t*min(1.,uFogOn-2.));}
 else if(uFogOn>0.5){float d=distance(vWorld,uEye);c=mix(c,uFog,clamp((d-uFogD.x)/max(1.,uFogD.y),0.,.88));}
 o=vec4(mix(c,uTint.rgb,uTint.a),uAlpha);}`;
let PW=null;glPre(VS_WLD,FS_WLD,null,1);
// 描き方の準備は裏で進める。まだなら、生き物は出さずに待つ
function wldProg(){if(PW)return PW;const w=GLBGQ.findIndex(q=>q[1]===FS_WLD);if(w>0)GLBGQ.unshift(GLBGQ.splice(w,1)[0]);/* もう出番なので、裏の準備の順番を先頭にする */const p=GLPRE.get(humVs(VS_WLD,FS_WLD)+FS_WLD);if(!p||glWait(p))return null;PW=mkProg(VS_WLD,FS_WLD);ldSmp(PW);gl.uniform1i(PW.u.uCT,0);gl.uniform1i(PW.u.uNT,1);gl.useProgram(PM.p);return PW;}
// 1コマに1回、光・霧・影を渡す
function wldUse(){const P=PW,sky=WILD.sky;if(WILD.fr!==sky){WILD.fr=sky;setCommon1(P,sky);gl.uniform3fv(P.u.uLight,sky.light);gl.uniform1f(P.u.uFogOn,CURFOG);const L=LAND.M?2:0;if(L)ldUni(P,2);else gl.uniform1f(P.u.uLand,0);gl.uniform1f(P.u.uFlat,0);}gl.useProgram(P.p);return P.u;}
/* ---- 形と絵をGPUへ（少しずつ） ---- */
function wldVAO(I,L){const v={vao:gl.createVertexArray(),b:[],n:I.length};gl.bindVertexArray(v.vao);const mk=(t,D)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,D,gl.STATIC_DRAW);v.b.push(b);};mk(gl.ELEMENT_ARRAY_BUFFER,I);for(const[k,n,D,ty,nz]of L){const a=PW.a[k];if(a==null||a<0)continue;mk(gl.ARRAY_BUFFER,D);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,ty,nz,0,0);}gl.bindVertexArray(null);return v;}
// 絵：色は RGBA、凹凸は「向き3枚＋つや」を1色ずつ重ねた物（色つきで持つより軽く、細かさも落ちない）
function*wldGeo(b,H){const G={near:null,far:null,tx:[]},f=H.far,q=H.near,ex=gl.getExtension('EXT_texture_filter_anisotropic'),lv=Math.log2(H.N)+1|0,on=(u,t,x)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(t,x);},off=t=>{gl.bindTexture(t,null);gl.activeTexture(gl.TEXTURE0);},st=()=>{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);};
 G.far=wldVAO(f.f,[['aPos',3,f.p,gl.SHORT,true],['aNor',3,f.n,gl.BYTE,true],['aCol',3,f.c,gl.UNSIGNED_BYTE,true],['aB',1,f.b,gl.UNSIGNED_BYTE,false]]);yield;G.near=wldVAO(q.f,[['aPos',3,q.p,gl.SHORT,true],['aUv',2,q.u,gl.UNSIGNED_SHORT,true],['aB',1,q.b,gl.UNSIGNED_BYTE,false]]);yield;
 const T=[[gl.TEXTURE_2D,gl.createTexture()],[gl.TEXTURE_2D_ARRAY,gl.createTexture()]];G.tx=T.map(t=>t[1]);const pr=t=>{gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(ex)gl.texParameteri(t,ex.TEXTURE_MAX_ANISOTROPY_EXT,4);};
 on(0,...T[0]);gl.texStorage2D(gl.TEXTURE_2D,lv,gl.RGBA8,H.N,H.N);pr(gl.TEXTURE_2D);st();gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,H.im[0]);H.im[0].close();/* 送り終えた元の絵はすぐ捨てる（大きい種類は1種類で80MB残り、何種類も出すと iPad で落ちる原因になりえた 2026-12-27） */gl.generateMipmap(gl.TEXTURE_2D);off(gl.TEXTURE_2D);yield 1;
 on(1,...T[1]);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,lv,gl.R8,H.N,H.N,4);pr(gl.TEXTURE_2D_ARRAY);off(gl.TEXTURE_2D_ARRAY);
 for(let i=0;i<4;i++){on(1,...T[1]);st();gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,H.N,H.N,1,gl.RED,gl.UNSIGNED_BYTE,H.im[i+1]);H.im[i+1].close();off(gl.TEXTURE_2D_ARRAY);yield 1;}H.im=null;
 on(1,...T[1]);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);off(gl.TEXTURE_2D_ARRAY);yield 1;return G;}
// 部位の向き（行列）を、12の数字ずつ並べる
function wldPk(m){const o=new Float32Array(m.length*12);m.forEach((M,i)=>{M=M||MODEL_ID;for(let r=0;r<3;r++)for(let c=0;c<4;c++)o[i*12+r*4+c]=M[c*4+r];});return o;}
function*wldMake(k,H){const K=WLDK[k],b=K.base||k,sc=K.sc||1;if(!WILD.G[b])WILD.G[b]=yield*wldGeo(b,H);const S={k,b,G:WILD.G[b],set:{},use:performance.now()};if(K.lv)return S;
 for(const s of ['walk','feed','die'].concat(K.atk?['atk']:[],K.rush?['rush']:[])){const L=[];for(let f=0;f<WLDF[s];f++){const Q=wldPose(H,k,s,f);L.push({m:wldPk(Q.m),dy:Q.dy*sc});yield;}S.set[s]=L;}
 return S;}
function wldFree(k){const S=WILD.st[k];if(!S||S===1)return;delete WILD.st[k];if(S.ex&&S.ex.v){S.ex.v.b.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(S.ex.v.vao);}S.ex=null;if(Object.values(WILD.st).some(q=>q&&q.b===S.b)||WILD.q&&(WLDK[WILD.q.k].base||WILD.q.k)===S.b)return;const G=S.G;for(const v of[G.near,G.far]){v.b.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(v.vao);}G.tx.forEach(t=>gl.deleteTexture(t));delete WILD.G[S.b];const D=WILD.D[S.b];if(D&&D.im)D.im.forEach(i=>i.close());delete WILD.D[S.b];/* 絵の元も捨てる。次に出るときは読み直す */}
// 使えるなら形を返す。まだなら読み込み・コマ作りを進める。1回に約3msまで。形は出ている物のほかに2種類まで持ち、前の物から捨てる
function wldReady(k){const S=WILD.st[k];if(S&&S!==1){S.use=performance.now();return S;}const H=wldLoad(k);if(!H||!wldProg())return null;if(WILD.q&&WILD.q.k!==k){wldPump();return null;}if(!WILD.q)WILD.q={k,g:wldMake(k,H)};return wldPump();}
// 作りかけの形は、誰も呼ばなくなっても毎コマ少しずつ仕上げる（途中で止まると、ほかの種類がずっと出なくなる）
function wldPump(){if(!WILD.q)return null;const k=WILD.q.k,t=performance.now();if(WILD.pt===t)return null;WILD.pt=t;while(performance.now()-t<(HU.wait?12:3)/* 試験場で待っている間は、早く仕上げる */){const r=WILD.q.g.next();if(r.value===1&&!r.done)break;/* 絵を送るのは1コマに1枚 */if(r.done){WILD.st[k]=r.value;WILD.q=null;const o=Object.keys(WILD.st).filter(q=>q!==k&&!HU.L.some(O=>O.an===q)&&!(HU.tc&&HU.tc.some(a=>a[0]===q))/* 試験場でこれから出す種類は残す */).sort((a,b)=>WILD.st[a].use-WILD.st[b].use);while(o.length>(TC.on?0:2))wldFree(o.shift());/* 試験場では、前に出した種類を持ち続けない */return r.value;}}return null;}
/* ---- 描く ---- */
const WLDB=new Float32Array(156*4);
function wldDr(v,M){gl.uniformMatrix4fv(PW.u.uModel,false,M);gl.bindVertexArray(v.vao);gl.drawElements(gl.TRIANGLES,v.n,gl.UNSIGNED_SHORT,0);if(typeof PERF!=='undefined')WILD.tri=(WILD.tri||0)+v.n/3;}
// 1頭ぶんの値を渡す。near＝1なら絵を貼る細かい形
/* 色とつやの落ち着き（作者の指示 2026-12-26「全体に色彩と光沢を落ち着かせたい」）：色の濃さ・派手な色ほど抑える強さ・つや・明るさ */
const WLDCA=[.78,.9,.42,1.05];
function wldSet(O,S,B,near){const u=wldUse(),K=O.K,H=WILD.D[S.b];gl.uniform4fv(u['uBo[0]'],B);gl.uniform1f(u.uR,H.R);gl.uniform1f(u.uSc,K.sc||1);gl.uniform1f(u.uSat,K.sat||1.15);gl.uniform1f(u.uPal,K.pal?1:0);gl.uniform1f(u.uCl,K.ex||1);gl.uniform4fv(u.uCa,WLDCA);gl.uniform1f(u.uTx,near?1:0);gl.uniform1f(u.uAlpha,1);gl.uniform4fv(u.uTint,[0,0,0,0]);if(near){gl.uniform1f(u.uDet,LAND.n1&&LAND.M?H.N/512*7:0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,S.G.tx[1]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,S.G.tx[0]);}return u;}
// 画面での大きさが約60点より大きければ、近く用の形
/* 白青の大きな個体だけに足す形（作者の指示 2026-12-26「そのまま拡大でスカスカ」）：重なる殻の板・とげ・フジツボ・毛・鉱物。近くで見えるときだけ、もう1回描く。形は img/wild/種類_w.bin */
function wldExDr(O,S,M,sc){const K=O.K;if(!K.ex||!wldNear(S,M,sc,75))return;let E=S.ex;if(!E){E=S.ex={};fetch(`img/wild/${O.an}.bin?v=${WLDVER}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(B=>{E.B=B;}).catch(()=>{setTimeout(()=>{if(S.ex===E)S.ex=null;},20000);});return;}
 if(E.B){const B=E.B,h=new Uint32Array(B,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,h)));let o=4+h;const t=(T,c)=>{const a=new T(B,o,c);o+=(a.byteLength+3)&~3;return a;},n=H.ev*3,p=t(Int16Array,n),N=t(Int8Array,n),c=t(Uint8Array,n),b=t(Uint8Array,H.ev);E.v=wldVAO(t(Uint16Array,H.ei),[['aPos',3,p,gl.SHORT,true],['aNor',3,N,gl.BYTE,true],['aCol',3,c,gl.UNSIGNED_BYTE,true],['aB',1,b,gl.UNSIGNED_BYTE,false]]);E.B=null;}
 if(!E.v)return;gl.useProgram(PW.p);gl.uniform1f(PW.u.uTx,0);gl.uniform1f(PW.u.uPal,2);wldDr(E.v,M);gl.uniform1f(PW.u.uTx,1);gl.uniform1f(PW.u.uPal,1);/* 先に描くと、下に隠れる元の形を塗らずにすんで軽い */}
const wldNear=(S,M,sc,px=38)=>{const R=WILD.D[S.b].R*sc,d=Math.hypot(M[12]-eye[0],M[13]-eye[1],M[14]-eye[2]);return focal*R/Math.max(.1,d-R)>px;};
function wldOne(O,WM){const S=WILD.st[O.an];if(!S||S===1)return;const K=O.K,sc=K.sc||1;if(!HU.sh){const F=[],c=[14,11,9];for(let i=0;i<16;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;F.push(polyFace([[0,0,0],[Math.cos(a),0,Math.sin(a)],[Math.cos(b),0,Math.sin(b)]],c,[0,-1,0]));}HU.sh=fillMesh(mkMesh(),[partOf(F)],{});}
 if(K.lv)return wldBig(O,WM,S);
 let s='walk',i=0;if(O.dead){s='die';i=O.fall*(WLDF.die-1);}else if(O.rs>0&&S.set.rush){s='rush';i=wldRuT(O.rs)*(WLDF.rush-1);}else if(O.at>0&&S.set.atk){s='atk';i=(1-O.at/K.atk.t)*WLDF.atk;}else if(O.v>.12)i=O.ph*WLDF.walk;else{s='feed';i=O.fd*WLDF.feed;}
 const L=S.set[s],cy=s==='walk'||s==='feed',x=clamp(i,0,L.length-(cy?1e-4:1)),i0=Math.floor(x),t=x-i0,f0=L[i0],f1=L[cy?(i0+1)%L.length:Math.min(L.length-1,i0+1)],dy=f0.dy+(f1.dy-f0.dy)*t,g=M4.mul(WM,M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-(O.h-(K.sd&&!O.dead?Math.PI/2*(O.sg||1):0))),M4.mul(M4.rz(K.sd?0:O.pt||0),M4.rx(O.dead?.1*O.side*O.fall:0)))));
 const near=Math.hypot(O.x-VEH.x,O.z-VEH.z)<90&&NIGHT<.7;if(!(O.dg>.3))for(const[r,a]of near?(NIGHT>.1?[[.75,.2*NIGHT]]:[])/* 形の影があるときは、丸い影を重ねない */:[[1,.2],[.62,.24]])drawMesh(HU.sh,M4.mul(g,M4.mul(M4.tr(0,.03*sc+(r<1?.012:0),0),huSc(O.bl*r,1,O.bw*r))),{alpha:a,noLines:1});
 for(let q=0,A=f0.m,B=f1.m;q<A.length;q++)WLDB[q]=A[q]+(B[q]-A[q])*t; // となりのコマとの間をつないで、なめらかに動かす
 const M=M4.mul(g,M4.tr(0,-(dy+(O.dg||0)*O.H*1.3),0)),nr=wldNear(S,M,sc),u=wldSet(O,S,WLDB,nr),G=S.G;
 // 近くの生き物は、体の形そのままの影を、光の向きに地面へ倒して描く（先に奥行きだけを描き、いちばん上の1枚だけを塗る。重なりが濃くならない）。影は遠く用の軽い形で足りる
 if(near&&!(O.dg>.1)){const sv=nr&&wldNear(S,M,sc,170)/* 目の前の1〜3頭だけは、影も細かい形で */?G.near:G.far,l=[0,4,8].map(c=>g[c]*LDC[0]+g[c+1]*LDC[1]+g[c+2]*LDC[2]),y=Math.max(.3,Math.abs(l[1]))*Math.sign(l[1]||1),q=M4.id();q[4]=-l[0]/y;q[5]=.02;q[6]=-l[2]/y;const Q=M4.mul(g,M4.mul(M4.tr(0,.05*sc,0),M4.mul(q,M4.tr(0,-dy,0))));gl.uniform1f(u.uFlat,1);gl.uniform4fv(u.uTint,[.05,.035,.03,1]);gl.uniform1f(u.uAlpha,.42*(1-NIGHT));gl.colorMask(false,false,false,false);wldDr(sv,Q);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.depthFunc(gl.EQUAL);wldDr(sv,Q);gl.depthFunc(gl.LEQUAL);gl.uniform1f(u.uFlat,0);gl.uniform4fv(u.uTint,[0,0,0,0]);gl.uniform1f(u.uAlpha,1);}
 gl.disable(gl.BLEND);if(nr)wldExDr(O,S,M,sc);wldDr(nr?G.near:G.far,M);gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}
/* ---- 大きい物：足を1本ずつ世界の地面に置き、胴・脚・腕を部位ごとに描く（坂でも浮かない）。O.ft＝足ごとの今の場所 ---- */
const wldCS=O=>[Math.cos(O.h),Math.sin(O.h)];
function wldFeet(O,dt){const K=O.K,H=WILD.D[K.base||O.an];if(!H||H===1||!H.nm)return;const sc=K.sc||1,[c,s]=wldCS(O),w=f=>[O.x+(f[0]*c-f[2]*s)*sc,O.z+(f[0]*s+f[2]*c)*sc];
 if(!O.ft){O.ft=[];for(const d of['R','L'])for(let g=0;H.J['leg'+d+g];g++){const J=H.J['leg'+d+g],f=J[J.length-1],[x,z]=w(f);O.ft.push({i:[0,1,2,3,4].map(q=>H.nm.indexOf('leg'+d+g+'_'+q)),J,f,q:(g+(d==='L'?1:0))%2,p:[x,groundH(x,z),z],o:null,u:1});}O.y=O.ft.reduce((a,f)=>a+f.p[1],0)/O.ft.length;}
 let y=0;for(const f of O.ft){if(O.sk&&O.sk.f===f){wldStompP(O,f);y+=groundH(f.p[0],f.p[2]);continue;}const t=(O.ph+f.q*.5)%1,sw=!O.dead&&t<.5&&(O.v>.05||f.u<1);if(sw){if(!f.o||f.u>=1&&t<.4){f.o=f.p.slice();f.u=0;}const u=Math.max(f.u,t*2),[x,z]=w(f.f),k=K.A*Math.min(1,O.v/K.walk),X=x+c*k,Z=z+s*k,e=smooth(u);f.u=u;f.p=[f.o[0]+(X-f.o[0])*e,f.o[1]+(groundH(X,Z)-f.o[1])*e+Math.sin(u*Math.PI)*K.A*.55,f.o[2]+(Z-f.o[2])*e];}else{f.u=1;f.p[1]+=(groundH(f.p[0],f.p[2])-f.p[1])*Math.min(1,dt*8);}y+=f.u<1?groundH(f.p[0],f.p[2]):f.p[1];}
 O.y+=(y/O.ft.length-O.y)*Math.min(1,dt*2);}
function wldBig(O,WM,S){const K=O.K,b=K.base||O.an,H=WILD.D[b],sc=K.sc||1,P=WLDP[b],[c,s]=wldCS(O);if(!O.ft)wldFeet(O,.016);if(!O.ft)return;const far=Math.hypot(O.x-VEH.x,O.z-VEH.z),dy=(O.dead?H.belly*.9*smooth(O.fall):0)+(O.dg||0)*O.H*1.3/sc,y0=O.y-dy*sc,bob=Math.sin(O.ph*Math.PI*4)*.012*H.belly*Math.min(1,O.v)-(O.rs>0?H.belly*.3*Math.sin(Math.PI*Math.min(1,O.rs/(WLDRU.w+WLDRU.g))):0);
 // 関節の計算は重いので、2〜3コマに1回（遠いほど少なく）。頭ごとにずらす
 const re=!O.mm||O.sk||O.rs>0||(O.mt=(O.mt||0)+1)>=(far>250?3:2),m=re?H.nm.map(()=>null):O.mm;if(re){O.mt=O.mm?0:(O.jt*97|0)%2;O.mm=m;
 for(const f of O.ft){const x=f.p[0]-O.x,z=f.p[2]-O.z;wldLeg(f.J,[(x*c+z*s)/sc,(f.p[1]-y0)/sc-bob,(z*c-x*s)/sc]).forEach((M,q)=>{const i=f.i?f.i[q]:-1;if(i>=0)m[i]=M;});}
 for(const d of['R','L']){const a=H.J['arm'+d],v=d==='R'?1:-1;if(!a)continue;const o=O.dead?wldDk(b,v,O.fall):O.rs>0?wldRk(b,v,wldRuT(O.rs)):O.sk&&O.sk.k==='arm'?wldGd(b,v,wldSlamA(O,H,v),wldGw(O.sk.t/O.sk.T,.3,.8)):O.at>0?wldAk(b,v,clamp((1-O.at/K.atk.t)*1.12-(v>0?0:.12),0,1)):O.v>.12?wldWk(b,v,O.ph*Math.PI*4):wldFd(b,v,(O.fd+(v>0?0:.5))%1);wldArm(a,v,o).forEach((M,q)=>{const i=H.nm.indexOf('arm'+d+'_'+'MKPD'[q]);if(i>=0){m[i]=M;}});}
 O.mp=wldPk(m);}
 if(far<500){for(const f of O.ft)if(f.u>=1)drawMesh(HU.sh,M4.mul(WM,M4.mul(M4.tr(f.p[0],f.p[1]+.08,f.p[2]),huSc(.35*sc*(K.gi?7:1.6),1,.35*sc*(K.gi?7:1.6)))),{alpha:.24,noLines:1});if(Math.abs(groundH(O.x+O.bl*.6,O.z)-groundH(O.x-O.bl*.6,O.z))<O.bl*.12)for(const r of[.95,.74,.52,.3])/* ふちをぼかす */drawMesh(HU.sh,M4.mul(WM,M4.mul(M4.tr(O.x,groundH(O.x,O.z)+.25+O.bl*(.024-r*.005),O.z),huSc(O.bl*r,1,O.bw*r))),{alpha:.075,noLines:1});}
 // 落ちてくる所の影：だんだん濃く小さくなる（よける目安）
 if(O.sk&&!O.dead){const q=O.sk,u=q.t/q.T;if(u<.72){const r=(q.k==='arm'?5.5:3.6)*sc*(2.5-1.7*u);drawMesh(HU.sh,M4.mul(WM,M4.mul(M4.tr(q.p[0],groundH(q.p[0],q.p[2])+.12,q.p[2]),huSc(r,1,r))),{alpha:.16+.6*u,noLines:1});}}
 const G=M4.mul(WM,M4.mul(M4.tr(O.x,y0+bob*sc,O.z),M4.ry(-O.h))),nr=wldNear(S,G,sc);wldSet(O,S,O.mp,nr);gl.disable(gl.BLEND);if(nr)wldExDr(O,S,G,sc);wldDr(nr?S.G.near:S.G.far,G);gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}
{const h=huDraw;huDraw=function(sky){WILD.sky=sky;WILD.fr=null;h(sky);if(!(CB.opp&&CB.opp.ops))cbSprites(worldMatrix());/* 弾・火花・砂けむり・水しぶき・霧。生き物には車両の部品（ops）がなく、cbDraw が描かずに終わるので、ここで描く */};}
{const c=cbStep;cbStep=function(dt){c(dt);if(WILD.q)wldPump();else if(WILD.want&&WILD.want.k&&!WILD.st[WILD.want.k])wldReady(WILD.want.k);};}
{const h=huOne;huOne=function(O,WM){return O.K.wl?wldOne(O,WM):h(O,WM);};}
/* ---- 群れを出す：いる場所の地形と領域で種類を選ぶ ---- */
for(const k in WLDK){const K=WLDK[k],z=K.sc||1,b=K.base||k,B=(K.B||{sunatsubu:[.12,.15,.2],ashinaga:[.85,1,2.6],kamaashi:[1.1,.75,1.5]}[b]).map(v=>v*z),hb=K.hb||0;HUK[k]=Object.assign(K,{wl:1,hl:Math.max(hb,B[0]),hw:Math.max(hb,B[1]),H:Math.max(hb,B[2]),cl:K.cl?K.cl*z:b==='ashinaga'?1.9:b==='kamaashi'?.7*z:.1,low:1,cyc:K.lv?4*K.A:2*K.A/.56,w:1,B});}
function wldPick(x,z){const q=wldReg(x,z),w=bioW(x,z),hk=huOk(x,z)&&!(wdDep(x,z)>.1)/* 水の中や街の近くは、専用の種類だけ */,tj=JOBST.active.some(j=>j.tut)/* 最初の配送の間は、襲う物を出さない */,L=[];let t=0;for(const k in WLDK){const v=(tj&&WLDK[k].atk||!hk&&!WLDK[k].ok?0:WLDH[k](q,x,z,w))*wldPop(q,k);if(v>.01){L.push([k,v]);t+=v;}}if(!t)return null;let r=Math.random()*Math.max(.7,t);for(const[k,v]of L)if((r-=v)<=0)return{k,q};return null;}
{const m0=huMake;huMake=function(k,x,z){const O=m0(k,x,z),K=O.K;if(!K.wl)return O;const j=.88+Math.random()*.24;return Object.assign(O,{fd:Math.random(),at:0,cd:0,dg:K.hide?K.hide*(1-(K.md==='amb'?0:1)*wldNt()):0,sg:Math.random()<.5?1:-1,st:18+Math.random()*10,ft:null,bl:K.B[0]*1.7,bw:K.B[1]*1.7,h:Math.random()*6.28,reg:WILD.reg||wldReg(x,z),jt:j});};}
function wldSpawn(k,q,x,z,num){const K=WLDK[k],R=num||(K.nin&&q[0]==='C'?K.nin:K.num),n=Math.round((R[0]+((Math.random()*(R[1]-R[0]+1))|0))*(num||R[1]<2?1:1+.4*wldNt())),g=Math.max(3,Math.max(K.B[0],K.B[1])*2.6);HU.L=HU.L.filter(o=>o.K.gi);WILD.reg=q;for(let i=0;i<n;i++)for(let t=0;t<6;t++){const a=Math.random()*6.28,d=i?g*(.8+Math.sqrt(i)*(.7+Math.random()*.6)):0,u=x+Math.cos(a)*d,w=z+Math.sin(a)*d;if(i&&(!TC.on&&!wldOk(K,u,w)||HU.L.some(o=>Math.hypot(o.x-u,o.z-w)<g*.8)))continue;HU.L.push(huMake(k,u,w));break;}WILD.reg=null;HU.k=k;huPick();return HU.L.filter(o=>!o.K.gi).length;}
huSpawn=function(){const[fx,fz]=fwdW();for(let i=0;i<14;i++){const a=(Math.random()-.5)*1.5,c=Math.cos(a),s=Math.sin(a),D=WILD.want?WILD.want.d:0,d=D||140+Math.random()*130,x=VEH.x+(fx*c-fz*s)*d,z=VEH.z+(fz*c+fx*s)*d;if(!huOk(x,z)&&!wldSpc(x,z))continue;const P=WILD.want&&WILD.want.k?WILD.want:wldPick(x,z);if(!P||!wldOk(WLDK[P.k],x,z))continue;
  if(!wldReady(P.k)){WILD.want={k:P.k,q:P.q,t:performance.now()};HU.next=.4;return false;}WILD.want=null;if(!wldSpawn(P.k,P.q,x,z))return false;const K=WLDK[P.k],n=HU.L.filter(o=>!o.K.gi).length;toast(K.md==='amb'?`${K.hid||'砂の中'}に、何かがひそんでいるようです（約${Math.round(d/10)*10}m）`:K.md==='atk'?`⚠ 前の方に、${K.n}${n>1?`の群れ（${n}頭）`:''}がいます。近づくと襲ってきます（約${Math.round(d/10)*10}m）`:`前の方に、${K.n}${n>1?'の群れ':''}がいます（約${Math.round(d/10)*10}m）`);return true;}
 if(WILD.want&&performance.now()-WILD.want.t>15000)WILD.want=null;HU.next=WILD.want?1:4;return false;};
/* ---- 1コマの動き ---- */
function wldBox(O){const me=cbMe(),l=cbToL(cbMeS(),[O.x,0,O.z]),hl=me?me.hl:L/2,hw=me?me.hw:W/2,ex=Math.max(0,Math.abs(l[0])-hl),ez=Math.max(0,Math.abs(l[2])-hw);return{l,d:Math.hypot(ex,ez),hl,hw,me};}
// 1か所を傷つける。z 場所・d 威力・p 貫く力・nm 何で
function wldDmg(O,me,z,d,p,nm){const Z=me.zones[z];if(!Z)return;const mm=Math.random()<Z.cov?Z.mm:Z.base,dm=d*(p>=mm?1:p>=mm*.6?.4:.08)*(.8+Math.random()*.4);const D=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}));/* 傷みだけを足す。車両の形は変わらないので、組み立て直さない（組み立て直すと1回に約0.2秒止まり、群れに襲われるとがたつく） */D.z[z]=Math.min(Z.hp,(D.z[z]||0)+dm*(z==='F'?rmSave(me,D,dm):1));cbLog(`${O.name}の${nm}→自分の${ZN[z]} −${Math.max(1,Math.round(dm))}`);}
const wldSay=O=>{if(performance.now()-(WILD.wt||0)>6000){WILD.wt=performance.now();toast(`${O.name}に襲われています。撃つか、速度を上げて振り切ってください`);}};
const wldZone=q=>Math.abs(q.l[0])/q.hl>Math.abs(q.l[2])/q.hw?(q.l[0]*q.me.front>0?'F':'B'):cbSide(q.l[2],q.me.front);
function wldHit(O,q){const K=O.K.atk,me=q.me;if(!me)return;wldDmg(O,me,Math.random()<.3?'G'+cbSide(q.l[2]||.01,me.front):wldZone(q),K.d,K.p,O.an.startsWith('kamaashi')?'カマ':'ハサミ');
 const p=[O.x+Math.cos(O.h)*O.hl*1.3,O.y+O.H*.7,O.z+Math.sin(O.h)*O.hl*1.3];CB.fx.push({x:p[0],y:p[1],z:p[2],r:.5,gr:1.6,col:[1,.8,.45],a:1,life:.25,max:.25,add:1});wldSay(O);}
/* ---- 突撃（オオバサミ。作者の指示 2026-12-26「一瞬でさらに早く距離を詰めて腕で強く挟みつく。突撃は身体一つくらいの距離で一瞬で」）：
   かがんで狙う → 体1つ分（rush.go）を0.16秒で飛び出す → 両側から挟む。挟まれている間は車両が遅くなる。飛び出す向きは始めに決まるので、横へよけられる ---- */
function wldRush(O,dt){const U=O.K.rush,{w,g,h}=WLDRU,b=O.rs,sc=O.K.sc||1;O.rs+=dt;O.v=0;
 const fw=(m)=>{const x=Math.cos(O.h)*m,z=Math.sin(O.h)*m;O.x+=x;O.z+=z;if(O.ft)for(const f of O.ft){f.p[0]+=x;f.p[2]+=z;f.p[1]=groundH(f.p[0],f.p[2]);f.o=null;f.u=1;}};
 if(b<w){// 狙う：車両が少し先にいる所へ向き直る。近すぎれば後ろへ下がり、逃げる車両には走ってついていく
  const f=fwdW(),X=VEH.x+f[0]*VEH.v*.25,Z=VEH.z+f[1]*VEH.v*.25,tr=O.K.lv?2.4:4.5;O.th=Math.atan2(Z-O.z,X-O.x);O.h=cbWrap(O.h+clamp(cbWrap(O.th-O.h),-tr*dt,tr*dt));fw(clamp(wldBox(O).d-U.st-U.go*.9,-U.go*1.5*dt,O.K.run*1.15*dt));
  if(O.rs>=w){O.rd=0;wldPuff(O,10,2.2*sc);bjSound(.7);}return;}
 if(b<w+g){const m=Math.min(U.go*1.35-O.rd,U.go*1.35/g*dt),n=Math.max(1,Math.ceil(m/(1.2*sc)));for(let i=0;i<n&&wldBox(O).d>U.st;i++){fw(m/n);O.rd+=m/n;}if(Math.random()<dt*50)wldPuff(O,2,1.8*sc);
  if(O.rs>=w+g){const q=wldBox(O),a=Math.abs(cbWrap(Math.atan2(VEH.z-O.z,VEH.x-O.x)-O.h));O.rk=!!q.me&&q.d<U.st+1.6*sc&&a<.55;
   if(O.rk){const z=wldZone(q),E=z==='F'||z==='B'?['L','R']:['F','B'];/* 向かって両側から挟む */for(const e of E)wldDmg(O,q.me,e,U.d*.5,U.p,'挟みつけ');wldDmg(O,q.me,z,U.d*.4,U.p,'突撃');const c=cbMeS();for(let i=0;i<3;i++)dmgBurst([c.x+cbRnd(-1,1)*q.hw,c.y+q.me.H*.5+cbRnd(-.5,.5),c.z+cbRnd(-1,1)*q.hw],1);bjSound(1);wldSay(O);}else wldPuff(O,8,2*sc);}return;}
 if(b<w+g+h&&O.rk){const k=clamp(70/Math.max(20,STATS.weight||40),.12,1)*Math.min(1.6,sc);VEH.v*=Math.max(0,1-dt*4*k);/* 重い車両ほど止められない */if(wldBox(O).d>U.st+3*sc)O.rk=false;}
 if(O.rs>=WLDRT){O.rs=0;O.rk=false;O.rc=U.cd*(.7+Math.random()*.7);O.cd=.5;}}
/* ---- 怒り（ソコヌシ。作者の指示 2026-12-26「攻撃されたら怒りで周辺個体全てが攻撃してくる。脚とハサミで主に上部を攻撃する感じ」） ----
   脚：近い足を高く上げ、車両の上へ踏み下ろす。腕：ハサミを振り上げ、上からたたきつける。どちらも落ちる所に影が出て、落ちる少し前に狙いが決まる */
const WLDRG={sec:45,far:420,near:700};
const wldFam=O=>HU.L.filter(q=>q.K.rage&&!q.dead&&(q===O||q.ma===O||O.ma===q||O.ma&&q.ma===O.ma||Math.hypot(q.x-O.x,q.z-O.z)<WLDRG.near));
function wldAnger(O){const L=wldFam(O),nw=!L.some(q=>q.rg>0);for(const q of L)q.rg=WLDRG.sec;if(nw){toast(L.length>1?`ソコヌシの群れが怒りました（${L.length}頭）。踏まれないように離れてください`:`${O.name}が怒りました。踏まれないように離れてください`);cbLog('ソコヌシが怒りました');}}
const wldLoc=(O,x,z)=>{const c=Math.cos(O.h),s=Math.sin(O.h),sc=O.K.sc||1,a=x-O.x,b=z-O.z;return[(a*c+b*s)/sc,(b*c-a*s)/sc];};
// 足を上げて踏み下ろす途中の場所。u＝0〜1：上げる→上で待つ→踏む（.7）→戻す
function wldStompP(O,f){const q=O.sk,u=q.t/q.T,sc=O.K.sc||1,[c,s]=wldCS(O),rx=O.x+(f.f[0]*c-f.f[2]*s)*sc,rz=O.z+(f.f[0]*s+f.f[2]*c)*sc,P=q.p,hi=26*sc,g=groundH(P[0],P[2]);if(!q.o)q.o=f.p.slice();
 if(u<.4){const e=smooth(u/.4);f.p=[q.o[0]+(P[0]-q.o[0])*e,q.o[1]+(g+hi-q.o[1])*Math.sin(e*Math.PI/2),q.o[2]+(P[2]-q.o[2])*e];}
 else if(u<.62)f.p=[P[0],g+hi*(1+.08*Math.sin((u-.4)/.22*Math.PI)),P[2]];
 else if(u<.7){const e=(u-.62)/.08;f.p=[P[0],g+(q.y||0)+(hi-(q.y||0))*(1-e*e),P[2]];}
 else if(u<.8)f.p=[P[0],g+(q.y||0),P[2]];
 else{const e=smooth((u-.8)/.2);f.p=[P[0]+(rx-P[0])*e,g+(q.y||0)*(1-e)+(groundH(rx,rz)-g)*e+Math.sin(e*Math.PI)*6*sc,P[2]+(rz-P[2])*e];}
 f.o=null;f.u=1;}
// 腕のたたきつけ。狙う距離に合わせて、肩を下げる角度を決める。もう片方の腕は軽く上げて構える
function wldSlamA(O,H,v){const q=O.sk,u=q.t/q.T,a=H.J[v>0?'armR':'armL'];if((q.s>0)!==(v>0))return{sy:-6*Math.sin(Math.PI*u),sp:8*Math.sin(Math.PI*u),jw:16*Math.sin(Math.PI*u)};
 const[x,z]=wldLoc(O,q.p[0],q.p[2]),dx=x-a.sh[0],dz=z-a.sh[2],rc=Math.hypot(dx,dz),b0=Math.atan2(a.hg[2]-a.sh[2],a.hg[0]-a.sh[0]),sy=clamp(-cbWrap(Math.atan2(dz,dx)-b0)*v*180/Math.PI,-50,50),ln=clamp(39-(rc-28)/17*26,10,39),dn=-clamp(Math.atan2(a.sh[1]-(q.y||0)/(O.K.sc||1)-1,Math.max(8,rc))*180/Math.PI-ln,2,42);
 const K=[[0,0,0,0],[.36,22,16,34],[.62,26,18,40],[.7,dn,-6,8],[.8,dn,-8,-3],[1,0,0,0]];let i=0;while(i<4&&u>K[i+1][0])i++;const A=K[i],B=K[i+1],t=clamp((u-A[0])/(B[0]-A[0]),0,1),e=i===2?t*t:smooth(t),m=j=>A[j]+(B[j]-A[j])*e;return{sy:sy*(u<.36?smooth(u/.36):u>.8?1-smooth((u-.8)/.2):1),sp:m(1),wp:m(2),jw:m(3)};}
// 怒っている間の1コマ。返すのは [向き, 速さ]
function wldRage(O,dt,d){const G=O.K.rage,sc=O.K.sc||1,me=cbMe();O.rg-=dt;if(O.rg<=0||d>WLDRG.far){O.rg=0;if(!O.sk){if(!HU.L.some(q=>q.rg>0))toast('ソコヌシの怒りがおさまりました');return null;}}
 const f=fwdW(),aim=(t)=>[VEH.x+f[0]*VEH.v*t,0,VEH.z+f[1]*VEH.v*t],top=me?me.H:3;
 if(O.sk){const q=O.sk,b=q.t/q.T;q.t+=dt;const u=q.t/q.T;if(u<.6){const A=aim(.2),k=Math.min(1,dt*7);q.p[0]+=(A[0]-q.p[0])*k;q.p[2]+=(A[2]-q.p[2])*k;
   // 届く範囲におさめる
   const[lx,lz]=wldLoc(O,q.p[0],q.p[2]),h=q.k==='arm'?[6.6,q.s*5.8]:[q.f.J[0][0],q.f.J[0][2]],r=Math.hypot(lx-h[0],lz-h[1])||1,m=clamp(r,q.k==='arm'?24:9,q.k==='arm'?56:46)/r,X=(h[0]+(lx-h[0])*m)*sc,Z=(h[1]+(lz-h[1])*m)*sc,c=Math.cos(O.h),s=Math.sin(O.h);q.p[0]=O.x+X*c-Z*s;q.p[2]=O.z+X*s+Z*c;}
  if(b<.7&&u>=.7){const l=cbToL(cbMeS(),[q.p[0],0,q.p[2]]),ex=Math.max(0,Math.abs(l[0])-(me?me.hl:2)),ez=Math.max(0,Math.abs(l[2])-(me?me.hw:1)),R=(q.k==='arm'?4.5:2.2)*sc,hit=!!me&&Math.hypot(ex,ez)<R,y=groundH(q.p[0],q.p[2]);
   for(let i=0;i<16;i++){const a=i/16*6.28,r=R*.8;CB.fx.push({x:q.p[0]+Math.cos(a)*r,y:y+.3,z:q.p[2]+Math.sin(a)*r,r:.9*sc,gr:3.4*sc,col:[.76,.64,.46],a:.55,life:1.3,max:1.3,vy:1.2});}bjSound(1);
   if(hit){const w=q.k==='arm'?G.arm:G.leg,n=q.k==='arm'?'ハサミ':'脚',o={me,l,hl:me.hl,hw:me.hw};wldDmg(O,me,'T',w,G.p,n);/* おもに上。勢いの残りが、近い側か足回りへ */wldDmg(O,me,Math.random()<.5?'G'+cbSide(l[2]||.01,me.front):wldZone(o),w*.3,G.p,n);VEH.v*=.55;const c=cbMeS();for(let i=0;i<3;i++)dmgBurst([c.x+cbRnd(-1,1)*me.hw,c.y+top,c.z+cbRnd(-1,1)*me.hw],1);wldSay(O);}}
  if(q.t>=q.T){O.sk=null;O.cd=G.cd*(.7+Math.random()*.8);}return[Math.atan2(VEH.z-O.z,VEH.x-O.x),0];}
 O.cd-=dt;
 // 攻撃：前にいればハサミ、そばにいれば近い脚
 if(O.cd<=0&&me){const A=aim(.35),[x,z]=wldLoc(O,A[0],A[2]),y=top+VEH.y-groundH(VEH.x,VEH.z),mk=o=>{O.sk=Object.assign({t:0,T:G.t*(.92+Math.random()*.16),p:A.slice(),y},o);};
  const ar=x>26&&x<62&&Math.abs(z)<x*.55;let bf=null,bd=66;if(O.ft)for(const f of O.ft){const h=f.J[0],r=Math.hypot(x-h[0],z-h[2]),a=Math.abs(cbWrap(Math.atan2(z-h[2],x-h[0])-Math.atan2(f.f[2]-h[2],f.f[0]-h[0])));if(r<46&&r>9&&a<1.35&&r+a*14<bd){bd=r+a*14;bf=f;}}
  if(ar&&(!bf||Math.random()<.45))mk({k:'arm',s:z>=0?1:-1});else if(bf)mk({k:'leg',f:bf});}
 // 囲む：怒っている全部で、車両のまわりを等しく分ける
 const L=HU.L.filter(q=>q.rg>0&&!q.dead);if((O.sl==null||(O.slt=(O.slt||0)-dt)<0)){O.slt=1.5;const b0=Math.atan2(L[0].z-VEH.z,L[0].x-VEH.x),S=L.map(q=>[q,((Math.atan2(q.z-VEH.z,q.x-VEH.x)-b0)%6.283+6.283)%6.283]).sort((a,b)=>a[1]-b[1]);O.sl=b0+S.findIndex(q=>q[0]===O)/L.length*6.283;}
 const r=33*sc,X=VEH.x+Math.cos(O.sl)*r,Z=VEH.z+Math.sin(O.sl)*r,e=Math.hypot(X-O.x,Z-O.z),to=Math.atan2(VEH.z-O.z,VEH.x-O.x);
 return d>r*1.7?[to,G.v]:e>12*sc?[Math.atan2(Z-O.z,X-O.x),G.v*.8]:[to,0];}
const wldWet=(x,z)=>chkWater(x,z)||lakeSDw(x,z)<-1.5||rvSD(x,z)<-.5;
// いちばん近い水の向き
function wldShore(O){for(const r of[25,50,80,120,170])for(let i=0;i<20;i++){const a=O.th+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/10;if(wldWet(O.x+Math.cos(a)*r,O.z+Math.sin(a)*r))return a;}return null;}
const wldPuff=(O,n,r)=>{for(let i=0;i<n;i++)CB.fx.push({x:O.x+cbRnd(-r,r),y:O.y+.1,z:O.z+cbRnd(-r,r),r:.15+r*.12,gr:.7+r*.2,col:[.8,.68,.48],a:.6,life:.9,max:.9,vy:.7});};
/* キリハキの霧：襲うとき、背中の筒から塩の霧を吹く。霧の中（mist.r m以内）にいる車両は、少しずつ傷む（上がいちばん傷む）。離れれば止まる */
function wldMist(O,dt,PP){const U=O.K.mist,hn=O.md==='hunt'&&!O.dead;if(O.dead)return;const c=Math.cos(O.h),s=Math.sin(O.h);
 if(Math.random()<dt*(hn?26:1.2)){const b=-O.hl*.55,w=cbRnd(-1.1,1.1),x=O.x+c*b-s*w,z=O.z+s*b+c*w,a=Math.atan2(VEH.z-z,VEH.x-x),f=hn?Math.random()*U.r*.8:0;CB.fx.push({x:x+Math.cos(a)*f+cbRnd(-1,1)*f*.25,y:O.y+(O.K.salt&&!TC.on?wldSd(O.x,O.z)%99:0)*.6+O.H*(1-(O.dg||0))*(1-f/U.r*.35)+Math.random()*1.2,z:z+Math.sin(a)*f+cbRnd(-1,1)*f*.25,r:hn?.9+f*.03:.4,gr:hn?.75:.7,/* 大きくしすぎると、水面で切れた線が見える */col:[.93,.95,.95],a:hn?.26:.22,life:2.2,max:2.2,vy:hn?.1:.8});}
 if(!hn||PP)return;const q=wldBox(O);if(q.d>U.r||!q.me)return;O.mi=(O.mi||0)+dt;if(O.mi<2)return;O.mi-=2;wldDmg(O,q.me,Math.random()<.6?'T':wldZone(q),U.d*2,999,'塩の霧');wldSay(O);}
function wldStep(O,dt){const K=O.K,PP=O.dead?null:oaNear(O)/* 車両より近い、外の人（js/out-arm.js） */,dx=O.x-(PP?PP.p.x:VEH.x),dz=O.z-(PP?PP.p.z:VEH.z),d=Math.hypot(dx,dz)||1,nt=wldNt(),see=K.see*(1+.35*nt),tc=TC.on;O.t-=dt;let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;const hurt=s>O.last+.01&&!O.nr/* ほかの生き物にやられた傷は、車両のせいにしない */,calm0=tc&&!CB.back||O.nr;O.last=s;
 if(O.dead){O.fall=Math.min(1,O.fall+dt*(K.gi?.45:1.7));O.v*=Math.max(0,1-dt*5);O.left-=dt*GAMESPEED()/60;}
 else{const weak=Math.min(...['F','L','R','B','T'].map(z=>cbZf(O,O.dmg,z)))<.3,mv=Math.abs(VEH.v||0)>.5||!!PP&&PP.d<PX.suitX.see0,calm=tc&&!CB.back,free=O.md!=='hunt'&&O.md!=='flee'&&O.md!=='run'&&O.md!=='prey'&&O.md!=='esc',go=()=>{O.md='hunt';O.mad=1;O.st=Math.max(O.st,20);};
  if(hurt&&K.rage&&!O.nr&&!calm)wldAnger(O);O.nr=0;
  if(hurt)for(const q of HU.L)if(!q.dead&&q.an===O.an&&Math.hypot(q.x-O.x,q.z-O.z)<70){if(q.K.gi)q.t=20;else if(K.atk){if(q.md!=='flee'&&!calm){q.md='hunt';q.mad=1;q.st=Math.max(q.st,20);}}else if(q.md!=='dig'){q.md='run';q.t=9;}}
  if(K.gi&&tc&&K.rage&&!calm&&!(O.rg>0))wldAnger(O);if(calm)O.rg=0;
  if(K.atk){// 襲う：atk は見つけると・amb はすぐ近くを通ると・gd は近づきすぎると
   if(free&&!calm&&O.st>8&&(K.md==='amb'?d<(O.dg>.3?K.see:see*2.4):tc||(K.md==='atk'?d<see:d<K.see&&mv)))go();
   if(O.md==='hunt'&&weak&&!K.pal&&!tc&&!PP)O.md='flee';if(O.md==='hunt'&&(calm||d>Math.max(60,see)*2.2||O.st<=0)){O.at=0;O.mad=0;O.md=O.st<=0&&!tc?'run':'eat';O.t=6;}/* 疲れたら離れる */}
  else if(K.md==='dig'||K.md==='sc'){if(d<see&&mv&&O.md!=='run'&&O.md!=='dig'){O.md='run';O.t=1.5+Math.random()*3;}if(O.md==='run'&&(O.t<=0||d<9)||d<5&&O.md!=='dig'&&mv){O.md='dig';wldPuff(O,4,.25);}}
  else if(K.see&&d<see&&O.md!=='run'&&O.md!=='dig'&&mv){O.md='run';O.t=7;O.wa=K.md==='wat'?wldShore(O):null;}
  // ひそむ：昼は砂や岩にまぎれる。夜や怒ったときは出てくる
  if(K.hide&&O.md!=='dig'){const w=O.md==='hunt'||O.md==='run'||O.md==='flee'||O.md==='esc'||O.sx&&O.md==='prey'||nt>.6&&!tc?0:K.hide,p=O.dg;O.dg+=clamp(w-O.dg,-dt*(K.md==='amb'?1.9:.7),dt*.25);if(K.md==='amb'&&p>.3&&O.dg<=.3){wldPuff(O,14,3.5);if(O.md==='hunt')toast(`${O.name}が${!TC.on&&K.hid||'砂の中'}から出てきました`);huPick();}}
  if(O.frt>0){O.frt-=dt;if(O.md!=='dig'&&O.md!=='hunt'&&O.md!=='esc'){O.md='esc';O.et=3+Math.random()*6;}}wldSeek(O,dt,d,mv,calm);/* 狩りと、狩りから逃げる動きは js/wild-eat.js */
  let tv=0;
  if(O.md==='dig'){O.dg=Math.min(1,O.dg+dt*(K.md==='wat'?.8:1.5));if(O.dg>=1)O.gone=1;if(K.md==='wat')tv=K.walk*2;}
  else if(K.gi){const G=(O.rg>0||O.sk&&!O.sk.gd)&&wldRage(O,dt,d)||!tc&&wldGuard(O,dt)||(tc?[O.h,0]:wldGiTo(O));O.th=G[0];tv=G[1];}
  else if(O.md==='esc')tv=wldEsc(O,dt);
  else if(O.md==='prey'&&WLDHN[O.an])tv=wldHunt(O,dt,d,mv,hurt,go);
  else if(O.md==='prey'){const T=O.tg;if(!T||T.gone||HU.L.indexOf(T)<0){O.md='eat';O.t=9;}else{const e=Math.hypot(T.x-O.x,T.z-O.z);O.th=Math.atan2(T.z-O.z,T.x-O.x);if(e>O.hl+K.atk.r*.8)tv=K.run*.8;else if(T.dead)O.fd=(O.fd+dt/4)%1;else{O.cd-=dt;if(O.at>0){const b=O.at;O.at-=dt;if(b>K.atk.t*.42&&O.at<=K.atk.t*.42)for(const z of['F','L','R','B','T']){T.dmg.z[z]=Math.min(T.zones[z].hp,(T.dmg.z[z]||0)+T.zones[z].hp*.3);T.nr=1;/* 車両の攻撃ではないので、怒りの相手にしない */}if(O.at<0)O.at=0;}else if(O.cd<=0){O.at=K.atk.t;O.cd=K.atk.t+1;}}if(d<70&&mv||hurt)go();}}
  else if(O.md==='sc'){const T=O.tg;O.dg=Math.max(0,O.dg-dt*.6);if(!T||HU.L.indexOf(T)<0){O.md='dig';wldPuff(O,4,.25);}else{const X=T.x+Math.cos(O.sa)*(T.hl+.9),Z=T.z+Math.sin(O.sa)*(T.hw+.9),e=Math.hypot(X-O.x,Z-O.z);O.th=e>.7?Math.atan2(Z-O.z,X-O.x):Math.atan2(T.z-O.z,T.x-O.x);if(e>.7)tv=K.walk*(e>6?4:1.6);else if(T.q>.5)T.q=Math.max(.5,T.q-dt*.0003);/* 横取り：肉と甲殻が、ゆっくり半分まで減る */}}
  else if(O.md==='run'||O.md==='flee'){tv=K.run*O.wind*(1+.12*nt);O.wind=Math.max(.55,O.wind-dt*.03);O.th=O.wa!=null?O.wa:Math.atan2(dz,dx)+Math.sin(ANIMT*.7+O.side*2+O.jt*9)*.5;if(K.md==='wat'&&wldWet(O.x,O.z)){O.md='dig';O.t=9;}else if(O.md==='run'&&O.t<=0){if(d>Math.max(40,see)*1.7){O.md='eat';O.t=3;O.wa=null;}else O.t=2;}}
  else if(O.md==='hunt'&&O.rs>0){wldRush(O,dt);O.th=O.h;}
  else if(O.md==='hunt'){const q=PP?{d:PP.d}:wldBox(O),A=K.atk,U=PP?null:K.rush;if(!tc)O.st-=dt;O.th=Math.atan2(-dz,-dx);const near=q.d<A.r+O.hl;if(!near){tv=K.run*(1+.12*nt);const e=U&&O.rc<=0&&q.d<U.st+U.go*2?0:HU.L.indexOf(O)%7/* 頭数が多くても、回り込む向きが開きすぎないように */,k=clamp((d-12)/30,0,1);O.th+=(e%2?1:-1)*Math.ceil(e/2)*.45*k;}O.cd-=dt;if(U)O.rc=(O.rc||0)-dt;
   if(U&&O.rc<=0&&O.at<=0&&q.d<U.st+U.go&&Math.abs(cbWrap(O.th-O.h))<.6){O.rs=.001;tv=0;}
   else if(O.at>0){const b=O.at;O.at-=dt;tv=0;if(b>A.t*.42&&O.at<=A.t*.42&&q.d<A.r+O.hl+1){if(PP)oaBite(PP.p,O);else wldHit(O,q);}if(O.at<=0){O.at=0;O.cd=(.5+Math.random()*.9)*(A.t>1.4?1.5:1);}}else if(near&&O.cd<=0&&O.dg<.1&&Math.abs(cbWrap(O.th-O.h))<.7)O.at=A.t;}
  else if(O.dg>.2&&K.hide){if(K.md==='amb'&&!calm&&d<170&&d>K.see*.8&&(mv||tc)){tv=4;O.th=Math.atan2(-dz,-dx);if(Math.random()<dt*3)wldPuff(O,2,2);}/* 砂の中を近づく */}
  else{O.wind=Math.min(1,O.wind+dt*.05);O.st=Math.min(28,O.st+dt*.3);if(O.t<=0){O.md=O.md==='eat'?'walk':'eat';O.t=O.md==='eat'?(6+Math.random()*8)*(1-.6*nt):(3+Math.random()*5)*(1+nt);if(O.md==='walk')O.th=(K.md==='run'?HU.dir=HU.dir==null?Math.random()*6.28:HU.dir:O.h)+cbRnd(-.8,.8);}tv=O.md==='walk'?K.walk*(1+.7*nt):0;}
  if(O.rs>0&&O.md!=='hunt')O.rs=0;if(O.at<=0)O.at=0;if(O.rg>0&&!O.sk)for(const q of HU.L)if(q!==O&&q.K.rage&&!q.dead){const u=O.x-q.x,w=O.z-q.z,e=Math.hypot(u,w)||1,r=26*((K.sc||1)+(q.K.sc||1));if(e<r&&tv>0){O.x+=u/e*2.4*dt;O.z+=w/e*2.4*dt;}}/* 怒って集まるとき、重ならないように */tv*=K.gi?1:O.jt;if(cbSpeedMul(O,O.dmg)<=0)tv=0;
  if(tv>0&&!K.gi&&!(O.md==='dig')){if(!tc)for(const a of[0,.7,-.7,1.4,-1.4,2.2,-2.2]){const h=O.th+a*O.side,g=O.md==='hunt'?5:14,x=O.x+Math.cos(h)*g,z=O.z+Math.sin(h)*g;if((O.wa!=null||wldOk(K,x,z)||O.md==='hunt'&&!K.ok&&!chkWater(x,z))&&Math.abs(groundH(x,z)-O.y)<g*.7){O.th=h;break;}if(a===-2.2)tv*=K.salt?0:.2;/* 塩湖の種類は、遺跡のまわりから出ない */}
   for(const q of HU.L)if(q!==O&&!q.dead&&!q.K.gi){const u=O.x-q.x,w=O.z-q.z,e=Math.hypot(u,w)||1,r=(O.hw+q.hw)*1.5;if(e<r){O.x+=u/e*(r-e)*Math.min(1,dt*3);O.z+=w/e*(r-e)*Math.min(1,dt*3);}}}
  const ra=O.rg>0||!!O.gd,tr=ra?(K.sc===.5?.9:.55):K.gi?.12:K.lv?(K.rush?1.5:1.1):O.md==='hunt'||O.md==='run'||O.md==='prey'||O.md==='esc'?3.4:1.4,dh=clamp(cbWrap(O.th-O.h),-tr*dt,tr*dt);O.h=cbWrap(O.h+dh);O.v+=clamp(tv-O.v,-(ra?6:16)*dt,(ra?4:K.gi?.8:O.md==='hunt'&&K.ac||9)*dt);O.fd=(O.fd+dt/(K.pal?5:3.2))%1;if(K.lv)O.ph=(O.ph+Math.abs(dh)*O.hw*1.5/K.cyc)%1;}
 O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;O.ph=(O.ph+Math.min(O.v/K.cyc,K.rate)*dt)%1;if(tc&&TC.loc){const L0=TC.loc;O.x=clamp(O.x,L0.x0+4,L0.x0+TC.LEN-4);O.z=clamp(O.z,L0.z0+4,L0.z0+TC.WID-4);}
 if(!O.dead&&O.md!=='dig'&&!K.gi&&!(O.dg>.3)){const q=wldBox(O),m=O.hl*.9+.3;if(q.d<m){const n=q.d>.01?1:0,e=(m-q.d)*Math.min(1,dt*10),vx=O.x-VEH.x,vz=O.z-VEH.z,vd=Math.hypot(vx,vz)||1;O.x+=vx/vd*e*(n?1:2);O.z+=vz/vd*e*(n?1:2);}}
 oaPush(O);
 if(K.lv)wldFeet(O,dt);else{const e=O.hl*.9,c=Math.cos(O.h),n=Math.sin(O.h),k=Math.min(1,dt*7);O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*10);O.pt+=(Math.atan((groundH(O.x+c*e,O.z+n*e)-groundH(O.x-c*e,O.z-n*e))/(2*e))-O.pt)*k;}
 const wd=K.salt&&!tc?wldSd(O.x,O.z):0;/* 押されても、いられない所へは出ない */if(K.salt&&!tc&&!O.dead){if(wd<=K.dp){O.ox=O.x;O.oz=O.z;}else if(O.ox!=null){O.x=O.ox;O.z=O.oz;}}
 if(wd>.05&&wd<99){if(!O.dead&&O.v>.6&&Math.random()<dt*Math.min(14,3+O.v*1.5))/* 水しぶき */CB.fx.push({x:O.x+cbRnd(-O.hl,O.hl),y:SKL.W+.1,z:O.z+cbRnd(-O.hw,O.hw),r:.12*Math.max(1.5,O.hl),gr:1.1,col:[.86,.93,.95],a:.45,life:.7,max:.7,vy:1.1});}
 else if(O.v>5&&!(O.dg>.2)&&Math.random()<dt*6)CB.fx.push({x:O.x-Math.cos(O.h)*O.hl,y:O.y+.15,z:O.z-Math.sin(O.h)*O.hl,r:.25*Math.max(1,O.hl*.6),gr:1,col:[.74,.62,.46],a:.3,life:.8,max:.8,vy:.4});
 if(K.mist)wldMist(O,dt,PP);
 if(!O.dead&&!O.gone&&cbWreck(O,O.dmg)){O.dead=true;O.at=0;O.rs=0;O.sk=null;if(K.rage&&!calm0)wldAnger(O);O.left=HUR.keep;O.q=1-.5*clamp(O.boom/Math.max(1,O.all),0,1);if(!O.pr)cbLog(`${O.name}を倒しました`);if(tc){toast(`${O.name}を倒しました`);huPick();cbPanel();return;}
  if(O.gi!=null)wldEco()['gi'+O.gi]=[0,Math.round(dayNow()*100)/100];else if(!K.gi&&!O.pr)wldPop(O.reg,O.an,1);if(!O.pr)toast(`${O.name}を倒しました。そばで止まると、残骸から回収できます`);if(O.reg!=='A1'&&K.meat>=14&&!WILD.car)WILD.car={O,t:14+Math.random()*16};huPick();}}
const wldEco=()=>(ECO=ECO||{v:1}).wl=ECO.wl||{};
/* ---- 死骸に集まるカラアサリ：倒して少したつと、まわりの地面から出てくる ---- */
function wldCar(dt){const C=WILD.car;if(!C)return;if(HU.L.indexOf(C.O)<0){WILD.car=null;return;}if(C.n)return;C.t-=dt*(1+wldNt());if(C.t>0||!wldReady('karaasari'))return;C.n=1;const O=C.O,K=WLDK.karaasari,n=K.num[0]+((Math.random()*(K.num[1]-K.num[0]+1)*(1+.4*wldNt()))|0);
 for(let i=0;i<n;i++){const a=i/n*6.28+Math.random()*.5,r=O.hl+5+Math.random()*7,q=huMake('karaasari',O.x+Math.cos(a)*r,O.z+Math.sin(a)*r);q.md='sc';q.dg=1;q.tg=O;q.sa=a;HU.L.push(q);wldPuff(q,3,.3);}toast('死骸に、カラアサリが集まってきました');}
/* ---- 世界に決まった数だけいる大きな物：ヤマセオイ10頭（外の台地を約5日で一周）、ソコヌシのオス2頭・メス3頭（底の領域）。
   いる角度は日数で決まり、近づくと出して歩かせる。離れると、歩いた分のずれを覚える。倒すと20日いなくなる ---- */
const WLDGI=[];for(let i=0;i<10;i++)WLDGI.push({k:'yamaseoi',a:i*.628+(i*7%5)*.05,d:1});for(let i=0;i<5;i++)WLDGI.push({k:i<2?'sokonushi_m':'sokonushi',a:i*1.257+.4,d:-1});
WILD.gi=[];WILD.giT=0;
function wldGiXZ(g,a,i){const e=g.k==='yamaseoi',r0=e?bowlR(BOWL.S[2],a)+1500:CRT.zone+500,r1=e?CRT.foot-1300:bowlR(BOWL.S[0],a)-500,u=.5+.38*Math.sin(a*3+i*2.1);let r=r1>r0?r0+(r1-r0)*u:(r0+r1)/2,x=CRT.cx+Math.cos(a)*r,z=CRT.cz+Math.sin(a)*r;
 for(const c of MAP.cities.concat(MAP.ruins)){if(c.kind==='ruin'&&!c.own)continue;const m=(c.r||80)+230,dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz)||1;if(d<m){x=c.x+dx/d*m;z=c.z+dz/d*m;}}return[x,z];}
const wldGiR=g=>g.k==='yamaseoi'?18800:6600,wldGiA=(g,i)=>g.a+g.d*dayNow()*WLDK[g.k].walk*14400/wldGiR(g)+(WILD.gi[i]||0);
// 進む向きと速さ。親は決まった輪の上を、子どもは母親のそばを歩く
function wldGiTo(O){const K=O.K;if(O.ma){const M=O.ma,c=Math.cos(M.h),s=Math.sin(M.h),X=M.x+c*O.of[0]-s*O.of[1],Z=M.z+s*O.of[0]+c*O.of[1],d=Math.hypot(X-O.x,Z-O.z);if(M.dead||HU.L.indexOf(M)<0)return[O.h,K.walk*.5];return[d>14?Math.atan2(Z-O.z,X-O.x):M.h,d>14?K.run:M.v];}
 const g=WLDGI[O.gi],a=O.ga,p=wldGiXZ(g,a+g.d*90/wldGiR(g),O.gi);return[Math.atan2(p[1]-O.z,p[0]-O.x),O.t>0&&O.last>0?K.run:K.walk*(1+.5*wldNt())];}
function wldGi(dt){if(!huWild()||HU.tc||SITE.cur)return;for(const O of HU.L)if(O.gi!=null&&!O.dead){const g=WLDGI[O.gi],a=Math.atan2(O.z-CRT.cz,O.x-CRT.cx);O.ga=a;WILD.gi[O.gi]=cbWrap((WILD.gi[O.gi]||0)+cbWrap(a-wldGiA(g,O.gi)));const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);if(!O.sn&&d<900){O.sn=1;toast(`遠くに、${O.name}が歩いています（約${Math.round(d/50)*50}m）`);}}
 if((WILD.giT-=dt)>0)return;WILD.giT=1.2;const r=Math.hypot(VEH.x-CRT.cx,VEH.z-CRT.cz);WLDGI.forEach((g,i)=>{if(Math.abs(r-wldGiR(g))>5500||HU.L.some(O=>O.gi===i))return;const o=wldEco()['gi'+i];if(o){if(dayNow()-o[1]<20)return;delete wldEco()['gi'+i];}
  const a=wldGiA(g,i),[x,z]=wldGiXZ(g,a,i),d=Math.hypot(x-VEH.x,z-VEH.z);if(d>1500||!wldReady(g.k))return;const fam=g.k==='sokonushi';if(fam&&!wldReady('sokonushi_c'))return;
  const O=huMake(g.k,x,z),p=wldGiXZ(g,a+g.d*.01,i);Object.assign(O,{gi:i,ga:a,md:'gi',jt:1,h:Math.atan2(p[1]-z,p[0]-x)});O.v=O.K.walk;HU.L.push(O);if(!fam)return;
  const c=Math.cos(O.h),s=Math.sin(O.h),n=3+(i%2),F=[[-62,-34],[-70,30],[-20,66],[-24,-70]];for(let q=0;q<n;q++){const f=F[q],C=huMake('sokonushi_c',x+c*f[0]-s*f[1],z+s*f[0]+c*f[1]);Object.assign(C,{ma:O,of:f,md:'gi',h:O.h,jt:1});HU.L.push(C);}
  WILD.hu=Math.random()<.35*(1+wldNt())?O:null;});
 // 白青のオオバサミが、ソコヌシの子どもをねらうことがある
 const M=WILD.hu;if(M&&HU.L.indexOf(M)>=0&&!HU.L.some(O=>O.an==='oobasami_w')&&Math.hypot(M.x-VEH.x,M.z-VEH.z)<800&&wldReady('oobasami_w')){WILD.hu=null;const T=HU.L.filter(O=>O.ma===M&&!O.dead).sort((a,b)=>Math.hypot(b.x-M.x,b.z-M.z)-Math.hypot(a.x-M.x,a.z-M.z))[0]/* 親からいちばん離れた子ども */;if(T){const c=Math.cos(M.h),s=Math.sin(M.h),x=T.x-c*170,z=T.z-s*170;if(!wldWet(x,z)){const O=huMake('oobasami_w',x,z);O.md='prey';O.tg=T;T.pr=1;O.h=M.h;HU.L.push(O);toast('白青のオオバサミが、ソコヌシの子どもをねらっています');}}}}
/* ---- 試験場の敵（作者の指示 2026-12-26「攻撃するカニは試験場で敵として出るように」）。相手を選ぶ画面の「敵の生き物」に並ぶ。HU.tc＝[[種類,頭数],…]。頭数は選ぶ画面（vehicle.js の cbFoeUI）で決める ---- */
for(const[k,n,m]of[['kamaashi',1,'鎌で切る・速い'],['iwakaburi',1,'とても硬い・遅い'],['sabikui',1,'鉄を背負う大物'],['sunagakure',1,'砂の中から挟む'],['oobasami',1,'硬い殻も割る'],['kamaashi_w',1,'3倍・逃げない'],['oobasami_w',1,'3倍・逃げない'],['shioyoroi',1,'塩の山にひそむ'],['kabe',1,'速い・群れで囲む'],['kiri',1,'塩の霧を吐く'],['fuka',1,'とても長いハサミ'],['sokonushi_m',1,'上から踏む・最大'],['sokonushi',1,'上から踏みつける'],['sokonushi_c',1,'親の半分の大きさ']])CBFOE.push({g:'敵の生き物',name:WLDK[k].n,sm:m,img:`img/wild/t_${WLDK[k].rage?'sokonushi':k}.jpg`,src:{wl:k,num:n,name:WLDK[k].n}});
for(const k in WLDK)if(WLDK[k].atk||WLDK[k].rage)WLDK[k].zn={F:'顔',B:'尻',L:'左の殻',R:'右の殻',T:'甲羅',GL:'左の脚',GR:'右の脚'};
/* 試験場の敵：何種類でも同時に出す（作者の指示 2026-12-26）。L＝[[種類,頭数],…]。1種類ずつ順に用意して、できた物から車両の前の扇形に分けて出す */
const WLDFM={one:10,all:20},wldFmax=k=>WLDK[k].rage&&k!=='sokonushi_c'||k==='fuka'||k==='machi'?2:k==='kiri'?5:k==='hari'||k==='fuse'?4:WLDFM.one;/* ソコヌシの大人は、試験場の広さ（160m）に合わせて2頭まで */let WLDFQ=0;
function wldFoes(L){if(!TC.on||!CB.on)return;let r=WLDFM.all;const M=new Map();for(const[k,n]of L)if(WLDK[k]&&(WLDK[k].atk||WLDK[k].rage)&&n>0)M.set(k,(M.get(k)||0)+n);L=[...M].map(([k,n])=>{n=Math.min(n,wldFmax(k),r);r-=n;return[k,n];}).filter(a=>a[1]>0);cbClear();if(!L.length)return cbPanel();HU.tc=L;HU.wait=1;cbPanel();const id=++WLDFQ;let wait=L.map((a,i)=>[...a,i]),q=0,t0=performance.now();
 const go=()=>{if(id!==WLDFQ||!TC.on||!CB.on||HU.tc!==L)return;const j=wldReady(wait[0][0])?0:-1;{const D=k=>WILD.D[WLDK[k].base||k];if(wait[1]&&D(wait[0][0])&&D(wait[0][0])!==1)wldLoad(wait[1][0]);}/* 1種類ずつ順に用意し、読み終えたら次の1種類だけ先に読む。いっしょに読むと、開いた絵が全部の種類ぶん重なって iPad の記憶が足りなくなる（2026-12-27） */if(j>=0){const w=wait.splice(j,1)[0];q=0;wldFoePut(w[0],w[1],w[2],L.length);t0=performance.now();if(!wait.length){HU.wait=0;cbLog(`${L.map(([k,n])=>WLDK[k].n+(n>1?`${n}頭`:'')).join('・')}が現れました。${CB.back?'近づいて襲ってきます':'「襲ってくる」を押すと襲ってきます'}`);cbPanel();return;}}
  else{/* 初めて開いた直後は、描き方の準備に数十秒かかることがある */if(q===60&&!PW)toast('相手を用意しています。少し待ってください');if(q%30===20)cbPanelUpd();q++;if(performance.now()-t0>120000){/* 描き方の準備と、遅い回線での読み込みを待つ。1種類出るたびに数え直す */HU.wait=0;HU.tc=HU.L.length?L.filter(a=>!wait.some(w=>w[0]===a[0])):null;toast('相手を用意できませんでした。もう一度選んでください');cbPanel();return;}}setTimeout(go,30);};go();}
// i 番目の群れを、前の扇形（ひと組なら正面）に置く。試験場の外へ出る所や近すぎる所は、中に入る向きを探す
function wldFoePut(k,n,i,m){const L0=TC.loc,[fx,fz]=fwdW(),D=WLDK[k].rage?60*(WLDK[k].sc||1)+10:k.endsWith('_w')||k==='fuka'?65:45,a0=(i-(m-1)/2)*Math.min(.75,4.6/m);let x,z,bd=-1;for(const e of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const a=a0+e,c=Math.cos(a),s=Math.sin(a),X=clamp(VEH.x+(fx*c-fz*s)*D,L0.x0+15,L0.x0+TC.LEN-15),Z=clamp(VEH.z+(fz*c+fx*s)*D,L0.z0+15,L0.z0+TC.WID-15),u=Math.min(Math.hypot(X-VEH.x,Z-VEH.z),D),v=HU.L.reduce((b,O)=>Math.min(b,Math.hypot(X-O.x,Z-O.z)-O.hw*2),25),w=u+v-Math.abs(e)*3;if(w>bd){bd=w;x=X;z=Z;}}
 const keep=HU.L,op=CB.opp;HU.L=[];wldSpawn(k,'試験場',x,z,[n,n]);const N=HU.L.filter(O=>keep.indexOf(O)<0);HU.L=keep.concat(N);for(const O of N){O.h=Math.atan2(VEH.z-O.z,VEH.x-O.x);if(O.K.md!=='amb')O.dg=0;}huPick();if(!CB.opp)CB.opp=op||HU.L[0];cbPanel();}
{const o=cbSetOpp;cbSetOpp=function(s){if(s&&s.wl)return wldFoes(Array.isArray(s.wl)?s.wl:[[s.wl,s.num||1]]);HU.L=[];HU.tc=null;return o(s);};const c=cbClear;cbClear=function(){HU.L=[];HU.tc=null;HU.wait=0;return c();};const f=cbFixAll;cbFixAll=function(){for(const O of HU.L)O.dmg={z:{},c:{}};f();if(HU.tc&&!HU.L.some(O=>!O.dead))wldFoes(HU.tc);};}
{const h=huStep;huStep=function(O,dt){return O.K.wl?wldStep(O,dt):h(O,dt);};const s=cbStep;cbStep=function(dt){wldGi(dt);wldCar(dt);if(HU.L.some(O=>O.gone)){HU.L=HU.L.filter(O=>!O.gone);if(CB.opp&&CB.opp.gone)huPick();}return s(dt);};}
Object.assign(HUR,{day:400,gap:[18,42]}); // 生き物がいる土地では、18〜42秒ごとに次が出る（夜は約半分）。1日400群れまで（昼に使い切って夜に出なくなるのを防ぐ、念のための上限。作者が決めた生息地で、見かけるようにする。数が減るのは領域ごとの wldPop）
// 重さを測る・試すとき用：wldTest('kamaashi',3,30) で目の前に出す
function wldTest(k,n,d){WILD.D[k]||wldLoad(k);if(!wldReady(k))return false;const[fx,fz]=fwdW();return wldSpawn(k,wldReg(VEH.x,VEH.z),VEH.x+fx*(d||30),VEH.z+fz*(d||30),[n||1,n||1]);}
