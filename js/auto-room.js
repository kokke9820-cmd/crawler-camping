'use strict';
/* ==== 内装の自動設定（作者の依頼 2026-12-30「戦闘、配送、居住、複合型、で部屋や車両自体を割り振り、自動で間取りや設備を設計する」。画面は案1「いつもの組み立て画面の中で組む」） ====
   ・室内の「間取り」→「自動で組む」。使い道を1つ押すと、家具と設備を置き直す。並んだ物は、ふつうの部品と同じように動かす・足す・撤去できる
   ・残す物（作者の了承）：操縦席・機械・施設・店の設備・脱いだスーツ・階段や梯子・もとからの壁・部屋の外の物。ほかの家具は外して組み直す。同じ家具は前の物をそのまま使う（見た目の段階や色が残り、旅では払い直さない）
   ・お金は「買う」を押すまで動かない（js/econ.js）。「戻す」1回で、組む前の姿に戻る。続けて別の使い道を押したときも、組む前の姿から組み直す
   ・守ること：通路がつながったまま。どの家具も使う側が空いている。階段・出入り口・元からある持ち場をふさがない。空きマスを22%以上残す
   ・区切り（作者の指示「トイレは壁と扉で区切るようにする。寝室も可能なら区切る」）：トイレは必ず個室。個室にできないときはトイレを置かない。寝室は20マス以上の広さで区切る。足した壁には印（au）を付け、組み直すときに外す
   ・役割の仕切り（作者の指示「部屋の中で複合的な役割がある場合、壁で仕切って扉を着けてください」）：指揮・荷と備え・暮らし・水まわりと台所が1つの部屋に混ざったら、境目に壁を立てて引き戸を付ける（airTry の split）。通路がふさがる・家具が使えなくなる所には立てない
   wall-face.js（wfTouch・WFDESK）と build-pad.js・shelf-cat.js のあとに読む */
const AIRN='自動で組む',AIR={use:'',fl:true,room:false,pick:false,sel:null,res:null,key:''};
const AIRU=[['war','戦闘','持ち場・通信・弾薬の備え'],['carry','配送','荷の置き場と交易の窓口'],['live','居住','寝台・台所・水まわり'],['mix','複合型','少しずつ全部']];
/* 置く物の並び。群れ：C 指揮・戦い　S 備え　M 整備・機械　L 暮らし　K 荷。/ は「入らなければ次」。数字は、その広さ（マス）から置く物 */
const AIRZ={C:.85,S:.5,M:.45,L:.1,K:.35};
const AIRP={
 war:['0 C commseat','0 C radarcon/periscope','12 C wf_cmdr','0 S ammo','0 S wf_fire/w_ext','0 L wf_boil','0 S w_med','20 L bunk/cot','20 L toilet','16 S wf_mag','24 S ckf_shell','20 S w_gun','24 M enginemon','0 L tank/watertank','0 L cooler/cook1','24 M repair/toolchest','24 M airscrub','36 C cctv','36 C navtable','36 S battery','36 S ammo','36 S w_gun','36 S armory','36 L bunk/cot','36 L cook1','36 L shower','36 L washstand','36 L foldtable/table','36 L pantry'],
 carry:['0 C tradeterm','0 C w_radio','0 K cargo/crates','0 K rack2/crates','0 K shelf/crates','0 S w_ext','0 S w_med','0 L bunk/cot','12 L toilet','0 K cargo/crates','0 K rack2/crates','0 L tank/watertank','0 L cook1/cooler','20 M toolchest','20 K cargo/crates','20 K rack2/crates','20 K shelf/crates','20 K crates','20 K crates','36 C navtable','36 K cargo','36 K cargo','36 K rack2','36 L pantry'],
 live:['0 L bunk/cot','0 L toilet','0 L prep1','0 L cook1','0 L tank/watertank','0 L shower/tub_s','0 L foldtable/table','0 S w_ext','0 S w_med','20 L bunk/cot','20 L armchair','20 L chest','20 L fridge/cooler','24 M airscrub','36 L sofa','36 L dinette','36 L book_low','36 L washer','36 L bunk/cot','36 L washstand','0 L w_shelf','0 L w_plant','0 L w_pic'],
 mix:['0 L bunk/cot','0 L toilet','0 L tank/watertank','0 K shelf/crates','0 S w_ext','0 S ammo','0 L wf_boil','0 S w_med','0 L cook1/cooler','0 K cargo/crates','20 C periscope','20 C commseat','20 L shower/tub_s','20 L foldtable/table','20 M repair/toolchest','0 K crates','36 K cargo/crates','36 K rack2','36 C radarcon','36 L bunk/cot','36 L fridge','36 S battery']};
/* 48マスより広い車両では、床の半分が埋まるまで、この並びをくり返す */
const AIRX={
 war:'S ammo|L bunk|S wf_mag|S ckf_shell|L locker|M repair|S w_gun|L table|S armory|L bunk|K crates|L pantry|M toolchest|L toilet|S w_ext|L shower|K cargo|C mapboard',
 carry:'K cargo|L toilet|K rack3|K cargo|K crates|K rack2|K crates|K cargo|L bunk|K partsshelf|K crates|S w_ext|L locker|M toolchest',
 live:'L bunk|L chest|L table|L book_wide|L bunk|L armchair|L plant|L toilet|L kitchen|L fridge|L sofa|L lowtable|L bunk|L wardrobe|L shower|L washstand|L desk|L washer|L garden_s|S w_ext|L w_shelf|L w_plant|L w_pic',
 mix:'K cargo|L bunk|L locker|K rack2|S ammo|L table|L toilet|K crates|L bunk|L pantry|M toolchest|L sofa|K cargo|L shower|S w_ext|L book_low|S battery'};
/* くり返す物の数の上限：何マスに1つまでか。書いていない物は40マスに1つ */
const AIRC={wf_mag:90,armory:300,repair:200,battery:200,toolchest:150,partsshelf:150,washer:150,kitchen:150,mapboard:200,garden_s:120,toilet:90,shower:120,washstand:120,w_gun:70,w_ext:60,fridge:150,pantry:100,wardrobe:80,ckf_shell:60,ammo:35,cargo:22,crates:25,rack2:40,rack3:40};
const AIRBED=new Set(['bunk','cot','berth','bed','hammock']),airHang=t=>['wall','ceil'].includes(mountOf(ITEMS[t]));
const airKeep=o=>{const d=ITEMS[o.t];return!d||d.cockpit||d.place||d.station==='運転'||surf(o.lv,o.i,o.j)!==1||d.cat==='施設'||d.shop||srK(o.t)||['craneseat','mineseat','generator','fuelpump','bgseat2','floorhatch','lift'].includes(o.t);};
const airTab=()=>editMode==='int'&&palTab.int===AIRN&&!DRIVE.on;

/* ---- 部屋の分かれ方 ---- door＝扉でも分ける */
function airReg(lv,door,all){const S=new Int32Array(L*W),N=[0];for(let s=0;s<L*W;s++){if(S[s]||surf(lv,s%L,s/L|0)!==1||!all&&!walkable(lv,s%L,s/L|0))continue;const n=N.length,q=[s];S[s]=n;N.push(0);while(q.length){const c=q.pop(),i=c%L,j=c/L|0;N[n]++;for(const[x,z]of DIR4){const a=i+x,b=j+z;if(!inB(a,b)||S[b*L+a]||surf(lv,a,b)!==1||!all&&!walkable(lv,a,b))continue;const e=edgeAt(lv,i,j,a,b);if(e&&(e.t==='wall'||door&&e.t==='door'))continue;S[b*L+a]=n;q.push(b*L+a);}}}return{S,N};}
const airLow=(l,a,b)=>{const id=OCC[l][b*L+a],q=id>=0&&items.find(o=>o.id===id);return!!q&&itemH0(q)<1.15;};
// 使う側の空いたマスの数
function airAcc(o){const d=ITEMS[o.t],w=d.w,q=d.d,desk=WFDESK.has(o.t);let n=0;if(airHang(o.t)){for(const[a,b]of tilesOf(o))if(walkable(o.lv,a,b)||airLow(o.lv,a,b)&&DIR4.some(([x,z])=>inB(a+x,b+z)&&walkable(o.lv,a+x,b+z)))n++;return n;}/* 壁掛けは、下が低い家具でも、となりから手が届けばよい */
  const E=(x,z,x2,z2)=>{const a=l2g(o,x,z).map(Math.floor),b=l2g(o,x2,z2).map(Math.floor);if(!inB(b[0],b[1])||surf(o.lv,b[0],b[1])!==1||!walkable(o.lv,b[0],b[1]))return;const e=edgeAt(o.lv,a[0],a[1],b[0],b[1]);if(!e||e.t!=='wall')n++;};
  for(let a=0;a<w;a++)if(desk)E(a+.5,q-.5,a+.5,q+.5);else E(a+.5,.5,a+.5,-.5);if(desk||q>w)for(let b=0;b<q;b++){E(.5,b+.5,-.5,b+.5);E(w-.5,b+.5,w+.5,b+.5);}return n;}
// 階段・梯子などのつながりと、外へ出る扉の内側の空き
function airGate(){let n=0;for(const v of VLINK.values())n+=v.length;for(let k=0;k<NLV;k++)EDG[k].forEach((v,key)=>{if(v.t!=='door')return;const[i,j,d]=key.split(',').map(Number);for(const[a,b]of edgeCells(i,j,d))if(inB(a,b)&&walkable(k,a,b))n++;});return n;}
const airCab=o=>tilesOf(o).some(([a,b])=>DIR4.some(([x,z])=>inB(a+x,b+z)&&walkable(o.lv,a+x,b+z)));

/* ---- 役割 ---- C 指揮と運転・K 荷と備えと整備・L 寝床とくつろぐ所・W 水まわりと台所。壁掛けと、床に敷く物は数えない */
const airRole=o=>{const d=ITEMS[o.t];if(airHang(o.t)||mountOf(d)==='walk'||d.place)return'';const k=airKind(o);return{B:'L',M:'K',S:'K'}[k]||k;};
// 部屋ごとの役割の数。w＝1なら、水まわりを暮らしに含める
function airRoles(l,R,w){const G={};for(const o of items){if(o.lv!==l)continue;let k=airRole(o);if(!k)continue;if(w&&k==='W')k='L';const n=R.S[o.j*L+o.i],g=G[n]=G[n]||{t:{},n:0};const v=ITEMS[o.t].cockpit?3:1;g.t[k]=(g.t[k]||0)+v;g.n+=v;}
  for(const g of Object.values(G)){const e=Object.entries(g.t).sort((a,b)=>b[1]-a[1]);g.top=e[0][0];g.odd=g.n-e[0][1];}return G;}
/* ---- 組む ---- cells＝選んだ部屋のマス（階,i,j）。なければ車両の部屋ぜんぶ */
/* 置く順番を4とおり試して（大きな車両は1とおり）、いちばん良い並びにする。戦闘は持ち場と弾薬、配送は荷、居住と複合型はトイレと寝台が入った並びを先に選ぶ */
function airBuild(use,cells){const I0=JSON.stringify(items),E=EDG.map(m=>JSON.stringify([...m])),id=nextId;let B=null;
  const back=()=>{items=JSON.parse(I0);E.forEach((e,k)=>{EDG[k]=new Map(JSON.parse(e));});nextId=id;rebuildOcc();calcStats();};
  if(L*W>300||items.length>120)return airTry(use,cells,0,0);for(let v=0;v<4;v++){back();const r=airTry(use,cells,v&1,v&2);if(!r)return null;const s=r.put.reduce((a,q)=>a+(use==='war'?q.g==='C'?3:q.g==='S'?1.5:q.o.t==='toilet'||AIRBED.has(q.o.t)?3:1:use==='carry'?q.g==='K'?3:q.o.t==='toilet'||AIRBED.has(q.o.t)?4:1:q.o.t==='toilet'?7:AIRBED.has(q.o.t)?4:1),0)+(r.bed?2:0)-r.miss.length*.5-r.odd*2+r.cut*1.5+(use==='carry'?r.put.reduce((a,q)=>a+(q.g==='K'?ITEMS[q.o.t].w*ITEMS[q.o.t].d:0),0)*.5:0);if(!B||s>B.s+1e-6)B={s,v};}
  back();return airTry(use,cells,B.v&1,B.v&2);}
function airTry(use,cells,tf,lead){
  const inS=(l,i,j)=>surf(l,i,j)===1&&(!cells||cells.has(NID(l,i,j))),n=[];
  for(let k=0;k<NLV;k++)for(const key of[...EDG[k].keys()]){const v=EDG[k].get(key);if(!v.au)continue;const[i,j,d]=key.split(',').map(Number);if(edgeCells(i,j,d).some(([a,b])=>inB(a,b)&&inS(k,a,b)))EDG[k].delete(key);}
  for(let l=0;l<NLV;l++)for(let c=0;c<L*W;c++)if(inS(l,c%L,c/L|0))n.push([l,c%L,c/L|0]);const N=n.length;if(!N)return null;
  const old=[],has=new Set();items=items.filter(o=>{if(airKeep(o)||!tilesOf(o).some(([a,b])=>inS(o.lv,a,b)))return true;old.push(o);return false;});rebuildOcc();for(const o of old)has.add(o.t);
  const xs=n.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),LV0=[...new Set(n.map(q=>q[0]))],lmax=Math.max(...LV0),lmin=Math.min(...LV0),put=[],miss=[];
  const wk0=items.filter(o=>surf(o.lv,o.i,o.j)===1&&!ITEMS[o.t].place&&(ITEMS[o.t].cockpit?airCab(o):airAcc(o)>0)),free=()=>n.reduce((a,q)=>a+(walkable(...q)?1:0),0);
  // 今の並びが、通れて使えるか
  const fine=(l,c0,g0)=>airReg(l).N.length<=c0&&put.every(q=>q.o.lv!==l||airAcc(q.o)>0)&&wk0.every(o=>o.lv!==l||(ITEMS[o.t].cockpit?airCab(o):airAcc(o)>0))&&(!g0||airGate()>=g0);
  let REG=[],ZR=null,RF=false;let TC=new Map();const reReg=()=>{REG=[];TC.clear();for(const l of LV0)REG[l]=airReg(l,true,true);};reReg();
  // 操縦席と、そのすぐ後ろの1列は、指揮の場所として空けておく（後ろの部屋との間に、壁と扉を立てられるように）
  const ZR0=[];for(const l of LV0)ZR0[l]=new Array(L*W).fill('');for(const o of items)if(ITEMS[o.t].cockpit&&ZR0[o.lv]){const T=tilesOf(o),x0_=Math.min(...T.map(t=>t[0])),x1_=Math.max(...T.map(t=>t[0]));for(const[l,i,j]of n)if(l===o.lv&&i>=x0_-1&&i<=x1_+1)ZR0[l][j*L+i]='C';}ZR=ZR0;
  const regN=(l,i,j)=>REG[l].N[REG[l].S[j*L+i]];
  // 向きと場所ごとの、壁に付いている割合（同じ大きさの家具で使い回す）
  const touch=(o,d,desk,long)=>{const k=(((o.lv*L*W+o.j*L+o.i)*4+o.r)*8+d.w)*8+d.d+(desk?.25:0)+(long?.5:0);let v=TC.get(k);if(!v)TC.set(k,v=[wfTouch(o,desk?'f':'b'),Math.max(wfTouch(o,'l'),wfTouch(o,'r'))]);return v;};
  function place(p){const g=p[0];let fr=free();
    // NG＝階段・梯子の上り口と、扉の前。ふさいではいけない
    const NG=new Set();for(const[a,v]of VLINK){NG.add(a);for(const q of v)NG.add(q.to);}for(const l of LV0)EDG[l].forEach((v,key)=>{if(v.t!=='door')return;const[i,j,d]=key.split(',').map(Number);for(const[a,b]of edgeCells(i,j,d))if(inB(a,b))NG.add(NID(l,a,b));});
    const OK=[];for(const l of LV0)OK[l]=new Uint8Array(L*W);for(const[l,i,j]of n)OK[l][j*L+i]=!walkable(l,i,j)?1:NG.has(NID(l,i,j))?1:2;const near0=put.filter(q=>q.g===g),RG=[];for(const l of LV0)RG[l]=airRoles(l,REG[l],0);
    for(const t of p.slice(2).split('/')){const d=ITEMS[t];if(!d)continue;const hang=airHang(t);if(!hang&&fr-d.w*d.d<Math.max(2,N*.22))continue;
      const desk=WFDESK.has(t),long=d.d>d.w,C=[],HG=hang?items.filter(q=>airHang(q.t)):[];
      for(const l of LV0)for(let r=0;r<4;r++){const o={id:-1,t,r,lv:l,i:0,j:0},[fw,fd]=fp(o);
        for(const q of n){if(q[0]!==l)continue;const i=o.i=q[1],j=o.j=q[2];if(i+fw>L||j+fd>W)continue;{let bad=false;for(let b=j;b<j+fd&&!bad;b++)for(let a=i;a<i+fw;a++){const v=OK[l][b*L+a];if(hang?!v:v<2){bad=true;break;}}if(bad)continue;}
          let s=0;if(!hang){const[bk,sd]=touch(o,d,desk,long);s+=long?sd*2+bk*.6:bk*2+sd*.7;if(bk<.5&&!(long&&sd>.9)){if(N<36)continue;s-=2.5;}}
          else{const T=tilesOf(o);if(HG.some(q=>q.lv===l&&tilesOf(q).some(([a,b])=>T.some(([c,e])=>a===c&&b===e))))continue;}
          s-=Math.abs((i+fw/2-x0)/(x1+1-x0)-AIRZ[g])*5;if(lmax>lmin){const h=(l-lmin)/(lmax-lmin);s+=g==='L'||g==='C'?h*1.5:g==='S'?0:-h*3;}
          const rn=regN(l,i,j);if(t==='toilet')s+=rn<=2?5:rn<=4?2:0;else if(AIRBED.has(t))s+=rn>=3&&rn<=9?2:0;else if(rn<=3)s-=6;
          {const y=airRole(o),ne=z=>z&&y&&z!==y&&!(z==='L'&&y==='W'||z==='W'&&y==='L'),z=tilesOf(o).map(([a,b])=>ZR[l][b*L+a]).find(ne);if(z){if(N>=20)continue;s-=12;}/* 小さな部屋には、もう置いた物と同じ役割の物だけを集める */const g=RG[l][REG[l].S[j*L+i]];if(g&&ne(g.top)){if(RF)continue;if(rn<=14)s-=9;}}
          let near=0;for(const q of near0)if(q.o.lv===l)near=Math.max(near,1/(1+Math.hypot(q.o.i-i,q.o.j-j)));C.push([s+near,l,r,i,j]);}}
      C.sort((a,b)=>b[0]-a[0]);let tr=0;const c0=[];for(const l of LV0)c0[l]=airReg(l).N.length;
      for(const[,l,r,i,j]of C){const o={id:1e9,t,r,lv:l,i,j}/* -1 は「空き」の印なので使わない */;if(!fitsWhy(o,i,j,r,null,l).ok)continue;if(++tr>140)break;items.push(o);/* 試すときは、床の印だけを書き換える（全部を数え直すと、大きな車両で重い） */const T=d.walk?[]:tilesOf(o),B=T.map(([a,b])=>OCC[l][b*L+a]);for(const[a,b]of T)OCC[l][b*L+a]=o.id;const ok=airAcc(o)>0&&fine(l,c0[l],0);T.forEach(([a,b],m)=>{OCC[l][b*L+a]=B[m];});
        if(ok){items.pop();const u=old.findIndex(q=>q.t===t&&!q.sz);let e=o;if(u>=0){e=old.splice(u,1)[0];Object.assign(e,{i,j,r,lv:l});for(const k of['ox','oy','oz','ry','tf','ts','a'])delete e[k];}else e.id=nextId++;items.push(e);rebuildOcc();put.push({g,o:e,nw:u<0});return e;}
        items.pop();}}
    return null;}
  const drop=o=>{items.splice(items.indexOf(o),1);const q=put.findIndex(q=>q.o===o);put.splice(q,1);rebuildOcc();};
  // 区切る：O の入る長方形（ex マスまで広げる）のまわりに壁を立て、扉を1つ付ける
  function wall(O,ex){const l=O[0].lv,T=O.flatMap(tilesOf),a0=Math.min(...T.map(t=>t[0])),a1=Math.max(...T.map(t=>t[0])),b0=Math.min(...T.map(t=>t[1])),b1=Math.max(...T.map(t=>t[1])),c0=airReg(l).N.length,g0=airGate(),st='sliding',isT=(i,j)=>T.some(t=>t[0]===i&&t[1]===j);let B=null;
    for(let a=a0-ex;a<=a0;a++)for(let b=a1;b<=a1+ex;b++)for(let c=b0-ex;c<=b0;c++)for(let d=b1;d<=b1+ex;d++){const A=(b-a+1)*(d-c+1);if(ex&&A<=T.length||a<0||c<0||b>=L||d>=W)continue;let ok=true;
      for(let i=a;i<=b&&ok;i++)for(let j=c;j<=d&&ok;j++){if(!inS(l,i,j)||!walkable(l,i,j)&&!isT(i,j))ok=false;else if(i<b&&edgeAt(l,i,j,i+1,j)||j<d&&edgeAt(l,i,j,i,j+1))ok=false;}if(!ok)continue;
      const E=[];for(let j=c;j<=d;j++)E.push([a,j,a-1,j],[b,j,b+1,j]);for(let i=a;i<=b;i++)E.push([i,c,i,c-1],[i,d,i,d+1]);const M=E.filter(e=>inB(e[2],e[3])&&surf(l,e[2],e[3])===1&&!edgeAt(l,...e));if(!M.length||M.some(e=>{const p=OCC[l][e[1]*L+e[0]],q=OCC[l][e[3]*L+e[2]];return p>=0&&p===q;}))continue;
      for(const e of M){if(!walkable(l,e[2],e[3])||ex&&!walkable(l,e[0],e[1]))continue;for(const q of M)EDG[l].set(ekey(...q),q===e?{t:'door',st,au:1}:{t:'wall',au:1});rebuildOcc();if(fine(l,c0,g0)&&O.every(o=>airAcc(o)>0)){const s=A*3+M.length+(e[3]!==e[1]?0:.5);if(!B||s<B.s)B={s,M,e};}for(const q of M)EDG[l].delete(ekey(...q));}}
    rebuildOcc();if(!B)return false;for(const q of B.M)EDG[l].set(ekey(...q),q===B.e?{t:'door',st,au:1}:{t:'wall',au:1});rebuildOcc();reReg();return true;}
  /* 役割の境目に、部屋の端から端まで1枚の壁を立てる。扉は、両側に立てるマスに1つ。w＝1なら水まわりは暮らしと同じに数える。m＝分けたあとの部屋の、いちばん小さいマスの数 */
  let cuts=0;
  function split(w,m){let any=false;for(const l of LV0)for(let go=0;go<40;go++){const R=REG[l],G=airRoles(l,R,w);let done=false;
    for(const id in G){const g=G[id];if(!g.odd||R.N[id]<m*2)continue;const C=[];for(const[a,i,j]of n)if(a===l&&R.S[j*L+i]===+id)C.push([i,j]);if(C.length<m*2)continue;const own=items.filter(o=>o.lv===l&&R.S[o.j*L+o.i]===+id&&airRole(o)),Q=[];
      const has=(i,j)=>inB(i,j)&&R.S[j*L+i]===+id&&inS(l,i,j);
      for(const ax of[0,1]){const v=C.map(c=>c[ax]),lo=Math.min(...v),hi=Math.max(...v);for(let k=lo+1;k<=hi;k++){const A=C.filter(c=>c[ax]<k).length;if(A<m||C.length-A<m)continue;const t=[{},{}];for(const o of own){let y=airRole(o);if(w&&y==='W')y='L';const s=(ax?o.j:o.i)>=k?1:0;t[s][y]=(t[s][y]||0)+(ITEMS[o.t].cockpit?3:1);}
        const T=t.map(q=>Object.entries(q).sort((a,b)=>b[1]-a[1]));if(!T[0].length||!T[1].length||T[0][0][0]===T[1][0][0])continue;const odd=T.reduce((a,q)=>a+q.slice(1).reduce((b,e)=>b+e[1],0),0);if(g.odd-odd<1)continue;
        const E=[];for(const c of C)if(c[ax]===k-1){const e=ax?[c[0],k-1,c[0],k]:[k-1,c[1],k,c[1]];if(has(e[2],e[3])&&!edgeAt(l,...e))E.push(e);}if(!E.length)continue;Q.push([g.odd-odd-odd*.4-E.length*.08+Math.min(A,C.length-A)/C.length,E]);}}
      Q.sort((a,b)=>b[0]-a[0]);const c0=airReg(l).N.length,g0=airGate();
      for(const[,E]of Q.slice(0,12)){if(E.some(e=>{const p=OCC[l][e[1]*L+e[0]],q=OCC[l][e[3]*L+e[2]];return p>=0&&p===q;}))continue;const D=E.filter(e=>walkable(l,e[0],e[1])&&walkable(l,e[2],e[3])).sort((a,b)=>Math.abs(a[1]-W/2+.5)-Math.abs(b[1]-W/2+.5));
        for(const e of D){for(const q of E)EDG[l].set(ekey(...q),q===e?{t:'door',st:'sliding',au:1}:{t:'wall',au:1});rebuildOcc();if(fine(l,c0,g0)){done=true;break;}for(const q of E)EDG[l].delete(ekey(...q));}if(done)break;rebuildOcc();}
      // 1枚の壁で分けられないときは、少ない方の役割の物を、四角い部屋で囲む
      if(!done)for(const y of['W','K','L','C']){const O=own.filter(o=>!ITEMS[o.t].cockpit&&(w&&airRole(o)==='W'?'L':airRole(o))===y);if(!O.length||y===g.top||O.length>5)continue;if(put.length&&O.every(o=>put.some(q=>q.o===o))&&(wall(O,1)||wall(O,2))){done=true;break;}}
      if(done){cuts++;any=true;reReg();break;}}
    if(!done)break;}return any;}
  // 役割の違う部屋に入ってしまった家具を、合う部屋へ移す。移せなければ、元の場所のまま
  function tidy(){let any=false;const Z=()=>{ZR=[];for(const l of LV0){const G=airRoles(l,REG[l],0);ZR[l]=[...REG[l].S].map((k,c)=>G[k]?G[k].top:ZR0[l][c]);}};Z();
    for(const q of put.slice()){const o=q.o,y=airRole(o),z=ZR[o.lv]&&ZR[o.lv][o.j*L+o.i];if(!y||!z||y===z||z==='L'&&y==='W'||o.t==='toilet'||AIRBED.has(o.t))continue;const b={i:o.i,j:o.j,r:o.r,lv:o.lv},nw=q.nw,pi=put.indexOf(q);items.splice(items.indexOf(o),1);put.splice(pi,1);old.unshift(o);rebuildOcc();
      const e=place(q.g+' '+o.t),k=e&&ZR[e.lv][e.j*L+e.i];if(e===o&&(!k||k===y||k==='L'&&y==='W')&&airReg(o.lv).N.length<=REG0[o.lv]){put[put.length-1].nw=nw;any=true;Z();continue;}
      if(e){items.splice(items.indexOf(e),1);put.pop();}const u=old.indexOf(o);if(u>=0)old.splice(u,1);Object.assign(o,b);items.push(o);put.splice(pi,0,q);rebuildOcc();}
    ZR=ZR0;return any;}
  let REG0=[];
  // もう個室になっているか（その場所だけの小さな部屋）
  const shut=(O,m)=>{const R=REG[O[0].lv],id=o=>R.S[o.j*L+o.i];return R.N[id(O[0])]<=m&&O.every(o=>o.lv===O[0].lv&&id(o)===id(O[0]));};
  const toilet=p=>{const o=place(p);if(!o)return null;if(shut([o],3)||wall([o],0)||wall([o],1))return o;drop(o);return null;};
  const P=[];if(use==='war'||use==='mix'){const k=Math.max(1,Math.ceil((STATS.fire&&STATS.fire.weapons||0)/2));for(let q=0;q<(use==='war'?Math.min(4,k):1);q++)P.push('C gunner');}
  for(const s of AIRP[use]){const m=s.match(/^(\d+) (.*)$/);if(N>=+m[1])P.push(m[2]);}
  // 寝台とトイレは、区切れるうちに先に置く。壁掛けは、床の物が決まってから
  const hangs=P.filter(p=>airHang(p.slice(2).split('/')[0]));for(const p of hangs)P.splice(P.indexOf(p),1);
  const kd=p=>AIRBED.has(p.slice(2).split('/')[0])?'b':p.slice(2)==='toilet'?'t':'',f=P.findIndex(kd),bs=P.filter(p=>kd(p)==='b'),nb=N>=36?2:1,one=p=>{const o=kd(p)==='t'?toilet(p):place(p);if(!o)miss.push(ITEMS[p.slice(2).split('/')[0]].name);return o;};
  let bed=null;const beds=()=>{const O=bs.slice(0,nb).map(one).filter(Boolean);if(!O.length||N<20)return;bed=shut(O,9);if(!bed&&O.every(o=>o.lv===O[0].lv))bed=wall(O,1)||wall(O,2);if(!bed)for(const o of O)bed=wall([o],1)||bed;},toi=()=>P.filter(p=>kd(p)==='t').forEach(one);
  if(f<0)P.forEach(one);else{if(!lead)P.slice(0,f).filter(p=>!kd(p)).forEach(one);if(tf)toi();beds();if(!tf)toi();P.slice(lead?0:f).filter(p=>!kd(p)).forEach(one);bs.slice(nb).forEach(one);}
  if(N>=48){const X=AIRX[use].split('|'),dead=new Set();for(let q=0;q<400&&dead.size<X.length&&free()>N*.5;q++){const k=q%X.length;if(dead.has(k))continue;const p=X[k],t=p.slice(2).split('/')[0];if(items.reduce((a,o)=>a+(o.t===t?1:0),0)>=N/(AIRC[t]||40)){dead.add(k);continue;}const o=kd(p)==='t'?toilet(p):place(p);if(!o){dead.add(k);continue;}if(kd(p)==='b')wall([o],1);}}
  calcStats();for(let q=0;q<3&&STATS.dem>STATS.sup;q++){if(!place('M generator'))break;calcStats();}
  // 役割で仕切る：先に大きな境目（水まわりは暮らしに含める）、次に合わない家具を移し、もう一度。最後に、広い部屋なら水まわりと暮らしも分ける
  for(let q=0;q<2;q++){split(1,N<20?3:4);for(const l of LV0)REG0[l]=airReg(l).N.length;if(!tidy())break;}split(1,N<20?3:4);split(0,N<36?4:6);
  /* まだ混ざっている物：1つずつ囲ってみる。囲えなければ、広い車両では置かない（すぐ使う弾薬箱と、その群れの最後の1つは残す） */
  if(N>=20)for(const l of LV0)for(let go=0;go<12;go++){const G=airRoles(l,REG[l],1),q=put.find(q=>{const o=q.o,g=G[REG[l].S[o.j*L+o.i]];let y=airRole(o);if(y==='W')y='L';return o.lv===l&&g&&y&&y!==g.top&&o.t!=='ammo'&&!q.keep;});if(!q)break;
    if(wall([q.o],1)||wall([q.o],2)){cuts++;reReg();continue;}if(q.o.t==='toilet'||AIRBED.has(q.o.t)||/^(tank|watertank|generator)$/.test(q.o.t)||put.filter(p=>p.g===q.g).length<2){q.keep=1;continue;}
    items.splice(items.indexOf(q.o),1);put.splice(put.indexOf(q),1);if(!put.some(p=>p.o.t===q.o.t))miss.push(ITEMS[q.o.t].name);rebuildOcc();calcStats();}
  /* 仕切ったあとの空いた所へ、その部屋の役割に合う家具を足す（合わない物は置かない） */
  if(N>=20)for(let go=0;go<(N>300?1:2);go++){split(1,3);RF=true;const zr=()=>{ZR=[];for(const l of LV0){const G=airRoles(l,REG[l],1);ZR[l]=[...REG[l].S].map((k,c)=>G[k]?G[k].top:ZR0[l][c]);}},X=[...P.filter(p=>!kd(p)),...AIRX[use].split('|').filter(p=>!kd(p)&&!airHang(p.slice(2).split('/')[0]))],dead=new Set();
    for(let q=0;q<X.length*(N>=48?6:1)&&dead.size<X.length&&free()>N*.3;q++){const k=q%X.length;if(dead.has(k))continue;const T=X[k].slice(2).split('/'),t=T[0];if(items.reduce((a,o)=>a+(T.includes(o.t)?1:0),0)>=Math.max(1,N/(AIRC[t]||40))){dead.add(k);continue;}zr();const o=place(X[k]);if(!o){dead.add(k);continue;}const m=miss.indexOf(ITEMS[t].name);if(m>=0)miss.splice(m,1);}
    RF=false;ZR=ZR0;split(1,3);split(0,N<36?4:6);calcStats();}
  hangs.forEach(one);calcStats();for(let q=0;q<8&&STATS.dem>STATS.sup;q++){if(!place('M generator')&&!place('K generator')&&!place('L generator')&&!place('C generator'))break;calcStats();}
  let odd=0;for(const l of LV0)for(const g of Object.values(airRoles(l,REG[l],1)))odd+=g.odd;
  return{use,N,free:free(),put,miss:[...new Set(miss)],bed,cut:cuts,odd,out:old.length};}

/* ---- 床 ---- （作者の指示 2026-12-30「床も適したものにできますか？」）
   壁と扉で区切られた小さな部屋は、中の物で1種類に決める。広い部屋は、前後に2マス以上の帯に分け、その帯で一番場所を取っている物に合わせる（1マスずつ変えると、まだらに見えるため）。
   場所ごとの床材は、下の AIRFN（使い道ごとに違う） */
const AIRFN={ // 使い道ごとの床材（js/floors.js の名前）。W 水まわりと台所・B 寝床・L くつろぐ所・K 荷・M 弾薬と整備・C 持ち場・R 区切った寝室・P 荷の間の通り道
  war:{W:'六角のタイル',B:'木の床',L:'木の床',K:'五本目の縞鋼板',M:'五本目の縞鋼板',C:'溝のあるゴム床',R:'四角く貼る絨毯'},
  carry:{W:'タイル',B:'古い荷台の板',L:'古い荷台の板',K:'縞鋼板',M:'縞鋼板',C:'滑り止め甲板',R:'木の床',P:'矢印の通路'},
  live:{W:'素焼きのタイル',B:'細板の床',L:'細板の床',K:'継ぎ目パネル',M:'継ぎ目パネル',C:'滑り止め甲板',R:'ひし形模様のじゅうたん'},
  mix:{W:'タイル',B:'市松の寄せ木',L:'市松の寄せ木',K:'縞鋼板',M:'縞鋼板',C:'丸い粒のゴム床',R:'しま模様のじゅうたん'}};
const AIRWET=/^(toilet|c?shower|tub_|bathtub|jacuzzi|bigbath|sink|wash|dry|boiler|tk(shw|wash)|kitchen|prep|cook|range|aio_|counter|fridge|freezer|cooler|watercooler|watertank|tanks?$|tkgal)/;
const airKind=o=>{const d=ITEMS[o.t],k=o.t;if(d.cockpit||d.station==='運転'||WFDESK.has(k)||['periscope','lookout','wf_cmdr','mapboard','tradeterm'].includes(k))return'C';if(AIRWET.test(k))return'W';if(d.cargo||/^(cargo|crates|boxes|rack\d|shelf)/.test(k))return'K';if(AIRBED.has(k))return'B';
  if(['ammo','ckf_shell','wf_mag','armory','repair','toolchest','partsshelf','battery','generator','airscrub','drum','workbench','mechbench'].includes(k)||d.cat==='施設')return'M';return['寝室','台所・食事','居間・仕事','内装'].includes(d.cat)?'L':'M';};
function airFloor(use,cells){const AIRF={};for(const k in AIRFN[use])AIRF[k]=flmNo(AIRFN[use][k]);AIRF.S=AIRF.K;const inS=(l,i,j)=>surf(l,i,j)===1&&(!cells||cells.has(NID(l,i,j)));
  for(let l=0;l<NLV;l++){const R=airReg(l,true,true),G=new Map();const own=new Array(L*W).fill('');for(const o of items){if(o.lv!==l||airHang(o.t)||mountOf(ITEMS[o.t])==='walk'||ITEMS[o.t].place)continue;const k=airKind(o);for(const[a,b]of tilesOf(o))if(inB(a,b)&&inS(l,a,b))own[b*L+a]=k;}
    for(let c=0;c<L*W;c++)if(inS(l,c%L,c/L|0)){const n=R.S[c];if(!G.has(n))G.set(n,[]);G.get(n).push(c);}
    const top=C=>{const t={};for(const c of C)if(own[c])t[own[c]]=(t[own[c]]||0)+1;return Object.keys(t).sort((a,b)=>t[b]-t[a])[0]||'';},put=(C,k)=>{for(const c of C)FM[l][c]=AIRF[k||'K'];};
    for(const C of G.values()){
      if(C.length<=9){const K=new Set(C.map(c=>own[c]));const k=C.some(c=>own[c]==='B')?'B':K.has('W')&&!K.has('C')?'W':top(C);put(C,k==='B'?'R':k||(use==='live'||use==='mix'?'L':'K'));continue;}
      const X=[];for(const c of C)(X[c%L]=X[c%L]||[]).push(c);const N=[];X.forEach((q,x)=>N.push({x0:x,C:q}));for(const q of N)q.k=top(q.C);
      for(let n=1;n<N.length;n++)if(!N[n].k)N[n].k=N[n-1].k;for(let n=N.length-2;n>=0;n--)if(!N[n].k)N[n].k=N[n+1].k;
      let B=[];for(const q of N){const m=AIRF[q.k||'K'],e=B[B.length-1];if(e&&e.m===m){e.C.push(...q.C);e.n++;}else B.push({m,k:q.k,C:q.C.slice(),n:1});}
      // 1マスの帯は、となりの広い帯に合わせる（操縦席と持ち場は、そのまま）
      for(let n=0;n<B.length&&B.length>1;){if(B[n].n>1||B[n].k==='C'){n++;continue;}const a=B[n-1],b=B[n+1],t=!a||b&&b.n>a.n?b:a;t.C.push(...B[n].C);t.n+=B[n].n;B.splice(n,1);if(B[n]&&B[n-1]&&B[n].m===B[n-1].m){B[n-1].C.push(...B[n].C);B[n-1].n+=B[n].n;B.splice(n,1);}n=0;}
      for(const q of B){for(const c of q.C)FM[l][c]=q.m;if(AIRF.P&&q.m===AIRF.K){const w={};for(const c of q.C)if(walkable(l,c%L,c/L|0))w[c/L|0]=(w[c/L|0]||0)+1;const j=Object.keys(w).sort((a,b)=>w[b]-w[a])[0];if(w[j]>=2)for(const c of q.C)if((c/L|0)===+j)FM[l][c]=AIRF.P;}}}}}

/* ---- 画面 ---- */
/* pcu（使った色の控え）は組んだ少し後に書き足されるので、見比べるときは外す */
const airKey=()=>snapshot().replace(/,?"pcu":\[[^\]]*\]/,''),airSame=()=>AIR.res&&AIR.key===airKey();
function airGo(use){if(!editable()){toast('改造は都市の中でだけできます');return;}if(AIR.room&&!AIR.sel){AIR.pick=true;toast('先に、組みたい部屋の床を押してください');return;}
  if(airSame()&&history.length&&AIR.res.top===history[history.length-1])undo();else AIR.res=null;
  pushHist();const top=history[history.length-1];selSet.clear();selRect=null;pending=null;tool='select';let r=null;try{r=airBuild(use,AIR.room?AIR.sel:null);if(r&&AIR.fl)airFloor(use,AIR.room?AIR.sel:null);}catch(e){restore(JSON.parse(history.pop()));changed(true);AIR.res=null;console.error(e);toast('組み立てられませんでした。前の姿に戻しました');buildPalette();return;}
  if(!r){history.pop();changed(true);AIR.res=null;toast('部屋がありません。先に「部屋」で部屋を作ってください');buildPalette();return;}
  changed(true);AIR.use=use;AIR.res=Object.assign(r,{top,ids:new Set(r.put.filter(q=>q.nw).map(q=>q.o.id))});AIR.key=airKey();AIR.pick=false;buildPalette();airDraw();}
function airStop(){const r=AIR.res;if(!r)return;if(airSame()&&history[history.length-1]===r.top)undo();else{pushHist();restore(JSON.parse(r.top));selSet.clear();changed(true);}AIR.res=null;AIR.use='';buildPalette();airDraw();toast('組む前の姿に戻しました');}
EXTTABS[AIRN]=()=>AIRU.map(([k,n,s])=>`<button class="it${AIR.res&&AIR.use===k?' on':''}" data-keep="1" data-au="${k}" aria-pressed="${!!(AIR.res&&AIR.use===k)}">${n}<small>${s}</small></button>`).join('')
  +`<button class="it${AIR.room?'':' on'}" data-keep="1" data-au="all" aria-pressed="${!AIR.room}">車両まるごと</button><button class="it${AIR.room?' on':''}" data-keep="1" data-au="room" aria-pressed="${AIR.room}">選んだ部屋だけ<small>${AIR.room&&AIR.sel?AIR.sel.size+'マスの部屋':'床を押して選ぶ'}</small></button><button class="it${AIR.fl?' on':''}" data-keep="1" data-au="floor" aria-pressed="${AIR.fl}">床も張り替える<small>${AIR.fl?'オン':'オフ（今の床のまま）'}</small></button>`
  +'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">使い道を押すと、家具と設備を置き直します。操縦席・機械・施設・階段・もとからの壁は残ります。並んだ物は、ふつうの部品と同じように動かしたり撤去したりできます。「戻す」1回で、組む前の姿に戻ります。<br>「選んだ部屋だけ」にすると、壁と扉で区切られた部屋を1つ選んで、そこだけ組めます。部屋ごとに違う使い道にもできます。<br>床は、水まわりがタイル、寝床が木やじゅうたん、荷と弾薬の所が鋼板、持ち場が滑り止めやゴムになります。</div>';
{const G=PGROUPS.int.find(g=>g[1].includes('床材'));G[1].unshift(AIRN);TABS.int.unshift(AIRN);}
{const _i=catItemT;catItemT=function(o){const T=_i.apply(this,arguments);return airTab()&&!AIR.pick?Object.assign({},T,{int:[...(T.int||[]),AIRN]}):T;};}
document.getElementById('pal').addEventListener('click',e=>{const b=e.target.closest('[data-au]');if(!b)return;const k=b.dataset.au;if(k==='floor'){AIR.fl=!AIR.fl;if(airSame()&&AIR.use){airGo(AIR.use);return;}}else if(k==='all'){AIR.room=AIR.pick=false;AIR.sel=null;}else if(k==='room'){AIR.room=AIR.pick=true;AIR.sel=null;selSet.clear();showSel();toast('組みたい部屋の床を押してください');}else{if(!AIR.room&&LV.reduce((a,m)=>{for(const v of m)if(v===1)a++;return a;},0)>300){toast('広い車両なので、数秒かかります');setTimeout(()=>airGo(k),80);}else airGo(k);return;}buildPalette();});
// 部屋を選ぶ
{const _t=tap;tap=function(x,y){if(!(airTab()&&AIR.pick))return _t.apply(this,arguments);const t=pickTile(x,y);if(!t||surf(curLv,t[0],t[1])!==1){toast('部屋の床を押してください');return;}const R=airReg(curLv,true,true),n=R.S[t[1]*L+t[0]];AIR.sel=new Set();for(let c=0;c<L*W;c++)if(R.S[c]===n)AIR.sel.add(NID(curLv,c%L,c/L|0));AIR.pick=false;toast(`${AIR.sel.size}マスの部屋を選びました。使い道を押してください`);buildPalette();};}
{const _s=switchTab;switchTab=function(n){if(n!==AIRN){AIR.pick=false;AIR.room=false;AIR.sel=null;}return _s.apply(this,arguments);};}
// 点線＝まだ買っていない物、色の付いた床＝選んだ部屋
{const _d=drawOverlay;drawOverlay=function(){_d.apply(this,arguments);if(!airTab()||mode!=='in'||!AIR.res&&!AIR.sel)return;const v0=VT.on;VT.on=true;ctx.save();const y=lvY(curLv)+.03,
    path=(a,b,c,d)=>{const P=[[a,b],[c,b],[c,d],[a,d]].map(p=>projPt(vtx([p[0]-L/2,y,p[1]-W/2])));if(P.some(p=>!p))return false;ctx.beginPath();P.forEach((p,n)=>n?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();return true;};
  if(AIR.sel&&!AIR.res){ctx.fillStyle='rgba(112,192,240,.22)';for(const id of AIR.sel){const c=id-curLv*L*W;if(c>=0&&c<L*W&&path(c%L,c/L|0,c%L+1,(c/L|0)+1))ctx.fill();}}
  if(AIR.res){ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.strokeStyle='#ffd25a';for(const o of items)if(o.lv===curLv&&AIR.res.ids.has(o.id)){const[w,d]=fp(o);if(path(o.i+.05,o.j+.05,o.i+w-.05,o.j+d-.05))ctx.stroke();}}
  ctx.restore();VT.on=v0;};}
/* 下の帯：買う物の数・合計・残り・全部やめる・買う */
const airBar=document.createElement('div');airBar.id='airBar';document.body.appendChild(airBar);
{const s=document.createElement('style');s.textContent='#airBar{position:fixed;display:none;z-index:32;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;padding:8px 10px;background:var(--pn,rgba(28,27,24,.94));border:1px solid var(--bd,#555);color:#f4ead8;font-size:14px;line-height:1.45;box-sizing:border-box}#airBar>div{flex:1 1 320px;min-width:0}#airBar b{color:#ffe08a}#airBar small{display:block;font-size:12px;color:#c9bfae}#airBar button{min-height:44px;min-width:84px;padding:4px 10px;font-size:14px;white-space:nowrap}#airBar button.go{font-weight:700;min-width:96px;font-size:16px}#airBar.low{flex-wrap:nowrap;padding:6px 8px}#airBar.low>div{flex:1 1 0;font-size:13px}#airBar.low small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#airBar.low button{min-width:0;padding:4px 8px}#airBar.low button.go{min-width:72px}';document.head.appendChild(s);}
function airDraw(){const r=AIR.res,on=airTab()&&r&&!document.body.classList.contains('titling')&&!document.body.classList.contains('bphide');if(!on){if(airBar.style.display!=='none'){airBar.style.display='none';document.getElementById('items').style.paddingBottom='';}return;}
  const pay=typeof ecOn==='function'&&ecOn(),D=pay?ecDiff():[],s=pay?ecSum(D):0,k=r.ids,left=items.filter(o=>k.has(o.id)).length,h=`<div>${pay?`買う物 ${left}個　合計 <b>${ecCr(Math.max(0,s))}</b>${s<0?`　戻る <b>${ecCr(-s)}</b>`:''}<br>残り <b>${ecCr(Math.floor(CR)-s)}</b>`:`<b>${AIRU.find(u=>u[0]===r.use)[1]}</b>　新しく置いた物 ${left}個`}<small>${r.miss.length?'入らなかった物：'+r.miss.slice(0,3).join('・')+(r.miss.length>3?` ほか${r.miss.length-3}種類`:''):'寝床 '+STATS.beds+'人・空き '+r.free+'マス'}</small></div><button data-ab="no">全部やめる</button><button class="go on" data-ab="ok">${pay?'買う':'これでよい'}</button>`;
  if(airBar.dataset.h!==h){airBar.dataset.h=h;airBar.innerHTML=h;}airBar.style.display='flex';airPlace();}
function airPlace(){const R=e=>{e=document.getElementById(e);if(!e||getComputedStyle(e).display==='none')return null;const r=e.getBoundingClientRect();return r.width&&r.height?r:null;},W_=innerWidth,H_=innerHeight,p=R('pal');let l=8,r=W_-8,b=H_-8;
  const I=document.getElementById('items');airBar.classList.toggle('low',!UIL.on);if(UIL.on){if(p)r=p.left-8;for(const i of['bpL','bpE']){const q=R(i);if(q&&q.left<W_/3)l=Math.max(l,q.right+8);}const q=R('bpR');if(q&&q.right<=r+20&&q.bottom>H_-90){if(q.left-8-l>=350)r=Math.min(r,q.left-8);else b=q.top-24;}if(r-l>620)l=r-620;}
  else if(p&&p.top<H_-160){l=p.left;r=p.right;b=Math.min(H_,p.bottom);}/* 縦長の画面では、棚のいちばん下に置く。棚の中身は、その分だけ下まで送れる */
  airBar.style.left=l+'px';airBar.style.width=r-l+'px';airBar.style.bottom=H_-b+'px';const pb=UIL.on?'':airBar.offsetHeight/winK('pal')+'px';if(I.style.paddingBottom!==pb)I.style.paddingBottom=pb;}
airBar.addEventListener('click',e=>{const b=e.target.closest('[data-ab]');if(!b)return;if(b.dataset.ab==='no')airStop();else if(typeof ecOn==='function'&&ecOn()&&ecDiff().length)ecBill();else{AIR.res=null;buildPalette();airDraw();}});
{const _s=ecSettle;ecSettle=function(){const r=_s.apply(this,arguments);AIR.res=null;return r;};}
{const _c=changed;changed=function(){const r=_c.apply(this,arguments);if(AIR.res)airDraw();return r;};}
{const _v=vehUiReset;vehUiReset=function(){AIR.res=AIR.sel=null;AIR.use='';AIR.room=AIR.pick=false;return _v.apply(this,arguments);};}
setInterval(airDraw,250);
