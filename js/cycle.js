'use strict';
/* ==== 二輪車・トライク（作者の指示 2026-12-21「幅1マスから車体を」「二輪車、トライクも」。設計は「設計_小型車と二輪_案.md」。作者が 1A・2A・3A・4A を選択） ====
   専用の車種ではなく、部品の組み合わせで作る：
   ・車輪の付け方：タイヤ（CFG.tires.P）の m＝'fork'（前フォーク）・'arm'（後ろの腕）。車体の前後のすぐ外（i＝-1 か L）に付き、車輪を両側からはさむ。c＝1 なら幅が偶数の車体の真ん中（マスの境）
   ・またがる席 saddle（1人）・saddle2（2人）：むき出しの運転席
   ・骨組みの車体 CFG.frm＝1：車台の箱の代わりにパイプの骨組み。このときだけエンジンが外から見える（作者が4Aを選択）
   ・小さいエンジン cy1・cy2・cyE
   種類は選ばず、車輪の並びから見分ける（cyKind）。走りの数字は js/drive.js の MVG の two・three。
   起動の組み立てで使うので start.js より前に読む。vehicle-late.js より後の物は、呼ばれたときに使う */
const cyFrame=()=>CFG.frm===1;
// 'two'＝車輪が1列、'three'＝前か後ろの片方だけ1輪、''＝それ以外。前からの車両は、新しい付け方の車輪が付くか幅が1〜2マスのときだけ
let CYK=null;
function cyKind(){if(!tireMode()||tireCfg().t==='tritrk')return'';const P0=CFG.tires;if(CYK&&CYK.P===P0&&CYK.n===(P0.P||[]).length&&CYK.k===L+'x'+W&&CYK.st===STATS)return CYK.v;
  let v='';const T=tirePts();if(T.length>1&&(W<3||T.some(q=>q.mnt))){const sp=A=>Math.max(...A.map(q=>q.zc))-Math.min(...A.map(q=>q.zc)),x0=Math.min(...T.map(q=>q.x)),x1=Math.max(...T.map(q=>q.x)),R=Math.max(...T.map(q=>q.R));
    if(x1-x0>R){const a=T.filter(q=>q.x-x0<R),b=T.filter(q=>x1-q.x<R);if(sp(T)<.3)v='two';else if(a.length+b.length===T.length&&(sp(a)<.3)!==(sp(b)<.3))v='three';}}
  CYK={P:P0,n:(P0.P||[]).length,k:L+'x'+W,st:STATS,v};return v;}
// 車輪の付け方ごとの場所。x は車体の端からの位置（骨組みなら車輪を端に食いこませ、箱の車体なら当たらない所まで離す）
function cyPt(p){const D=p.i>=L?1:p.i<0?-1:p.i+.5>=L/2?1:-1,R=p.d/2,end=L/2+(cyFrame()?R*.62:.25+R+.07),out=p.i>=L?p.i-L:p.i<0?-1-p.i:-1;
  const bd=out>=0&&p.m&&cyBd();return{x:bd?ybPx(bd,p):out>=0?D*(end+out+(p.o||0)):p.i+.5-L/2,zc:p.j+.5+(p.c?.5:0)-W/2,s:1,R,w:p.w,under:false,edge:0,mnt:p.m,D,p};}
const cyOk=p=>!!(p&&p.m)&&p.i>=-1&&p.i<=L&&p.j>=0&&p.j<W;
const cyFork=()=>tireMode()&&tirePts().find(q=>q.mnt==='fork'&&q.D===FRONT);
const cyHead=q=>{const d=q.D===FRONT&&cyBd();return d?[FRONT*(L/2-d.hb),FY+.5]:cyHead0(q);};
const cyHead0=q=>[q.x-q.D*q.R*.75,FY+(cyFrame()?.5:.3)];           // フォークの付け根（回る軸）の x と高さ
// 車体の底の高さ
let CYLO=0; // 1＝走りの計算の間（車体の形で高くなった分を数えない）
const cyClr=q=>cyBd()&&!CYLO?cyBd().fy0-.35+(q.R-YBR)*.7:cyFrame()?q.R*.72:q.R*.95;

/* ---- 車輪の付け根を描く（drawTires から。S＝ハンドルの切れ角も入れた行列） ---- */
let CYST=0;
const cySteer=()=>DRIVE.on&&!CBREC?clamp((VEH.om||0)*1.1,-.55,.55)*(VEH.v<-.2?-1:1)*(cyBd()||cyMixed()?.5:1):0;
function cyMat(VM,q){if(q.mnt!=='fork')return VM;const a=cySteer()*(q.D===FRONT?1:-1);if(Math.abs(a)<1e-4)return VM;const h=cyHead(q)[0];return M4.mul(VM,M4.mul(M4.tr(h,0,q.zc),M4.mul(M4.ry(-a),M4.tr(-h,0,-q.zc))));}
function cyMount(VM,S,U,q,Y){const {x,zc:z,R,w,D}=q,g=w/2+.06+R*.05,t=Math.max(.05,R*.12),sl=cySlotOn(),bd=cyBd(),fr0=q.mnt==='fork'&&q.D===FRONT,mx=cyMixed(),own=mx?(fr0?['face','ffen','fork','bar'].some(k=>cyDef(cySrc(k))):!fr0&&q.mnt==='arm'&&!!cyDef(cySrc('arm'))):!!bd;
  // 動かした部品は、区切りごとの行列（js/cycle-move.js）で描く
  let G=S;const S0=S,to=a=>{G=sl&&(fr0||q.mnt==='arm')?cySk(S0,a):S0;return G;},B=(m,a,b,h,v)=>tBeam(G,m,a,b,h,v);
  if(own&&(fr0||q.mnt==='arm')||mx&&fr0)ybMount(bd,VM,S,q,Y);if(own&&!mx)return;to(q.mnt==='fork'?'fork':'arm');const st=k=>!mx||cySrc(k)==='std',fk=q.mnt==='fork'?!fr0||st('fork'):st('arm');
  // 箱の車体：車体の前後の面から、付け根まで張り出す金具
  if(!cyFrame()){const e=D*(L/2+.25);if(q.mnt==='fork'){const [hx,hy]=cyHead(q);for(const s of[-1,1]){tBeam(VM,U.box,[e-D*.1,FY-.1,z+s*.2],[hx,hy-.04,z+s*.05],.09,.09);tBeam(VM,U.iron,[e-D*.1,FY-.45,z+s*.2],[hx,hy-.18,z+s*.05],.07,.07);}}}
  if(q.mnt==='fork'){const [hx,hy]=cyHead(q);if(fk)cyFrontStd(G,q,hx,hy,Y,'fork');if(!fr0||st('face'))cyFrontStd(to('face'),q,hx,hy,Y,'face');to('bar');if(D===FRONT&&st('bar'))cyFrontStd(G,q,hx,hy,Y,'bar');
    // 泥よけ：競技車の覆いは、自分の高い泥よけを持つ
    if((!fr0||st('ffen'))&&(CFG.cyfr!=='plate'||fr0&&!st('face')))cyFender(to('ffen'),U,q,Y,-.5,.75);}
  else{const pv=mx&&bd?ybPv(q):[q.x-D*(R+.09),effClear()+(cyFrame()?.12:.1)];if(fk)cyArmStd(VM,G,q,Y,pv);if(st('tail'))cyFender(to('tail'),U,q,Y,-.3,1.15);}}

/* ---- 骨組みの車体 ---- */
// p→q の管
function cyTube(p,q,r,col,n){const n0=n||8;n=rSeg(r,n0);const d=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]),u=norm(Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0]),w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],f=[],at=(o,a)=>[0,1,2].map(i=>o[i]+(u[i]*Math.cos(a)+w[i]*Math.sin(a))*r),m=[0,1,2].map(i=>(p[i]+q[i])/2);
  for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832;f.push(polyFace([at(p,a),at(q,a),at(q,b),at(p,b)],col,m));}for(const o of[p,q])f.push(polyFace([...Array(n).keys()].map(k=>at(o,k/n*6.2832)),col,m));return partOf(rSt(f,n0,n));}
// 骨組みの色：「外壁・車台」で側面を塗ってあればその色
function cyCol(){let c=null;SKIN[0].forEach((v,key)=>{if(v&&v.col){const A=armGeo(0,key);if(A&&A.hull)c=v.col;}});let r=HULL;if(c)withCol(c,()=>{r=HULL;});return r;}
function cyFrameParts(base,cl){const n0=base.length,r=cyFrameParts0(base,cl);if(cySlotOn()&&cyCan()){const P=base.slice(n0);for(const p of P)p.sl=p.sl||'frame';cyFxParts(P);}return r;}
function cyFrameParts0(base,cl){const hm=(i,j)=>i>=0&&j>=0&&i<L&&j<W&&HMASK[j*L+(FRONT<0?L-1-i:i)]===1,c1=cyCol(),c2=shadeHex(c1,.78),T=(p,q,r,c)=>{const t=cyTube(p,q,r,c||c1,14);t.sm=1;base.push(t);},eng=new Set(engList().filter(e=>ENGINES[e.t].kind==='cy').map(e=>(FRONT<0?L-1-e.i:e.i)+','+e.j)),yT=FY-.05,yB=cl+.05,sad=new Set(),pil=new Set();
  for(const o of items)if((o.lv||0)===0&&/^(saddle|pillion)/.test(o.t))for(const [i,j] of tilesOf(o)){const k=(FRONT<0?L-1-i:i)+','+j;sad.add(k);if(o.t==='pillion')pil.add(k);}
  // 絵からの尾か箱（js/cycle-illust.js）を付けた二輪は、荷のない所のすのこを外して骨組みを見せる
  const open=cyKind()==='two'&&['tail','box'].some(k=>!!CYNP[cySrc(k)]),load=new Set();if(open)for(const o of items)if((o.lv||0)===0)for(const [i,j] of tilesOf(o))load.add((FRONT<0?L-1-i:i)+','+j);
  const M=(tirePts()||[]).filter(q=>q.mnt),bd=cyBd(),dk=(i,j)=>hm(i,j)&&!sad.has(i+','+j)&&!(bd&&ybCell(FRONT<0?L-1-i:i)),fk=bd?[]:M.filter(q=>q.mnt==='fork');
  // 席の下：背骨の太い管・エンジンを抱える左右2本の揺りかご・前後の立ち上がり（エンジンがよく見えるよう、横は空ける）
  for(const k of sad){const [i,j]=k.split(',').map(Number);if(!hm(i,j)||bd&&ybCell(FRONT<0?L-1-i:i))continue;const x0=i-L/2,x1=x0+1,zc=j+.5-W/2,f=!sad.has((i+1)+','+j),r=!sad.has((i-1)+','+j),a=x0+(r?.06:0),b=x1-(f?.16:0);
    T([x0,FY+.19,zc],[x1,FY+.2,zc],.045);for(const s of[-1,1]){const z=zc+s*.19;T([a,yB,z],[b,yB,z],.03);if(f){T([b,yB,z],[x1-.01,FY+.17,zc+s*.06],.032);if(dk(i+1,j)){T([b,yB,z],[x1+.18,yB,zc+s*.25],.03);T([x1-.03,FY+.17,zc+s*.06],[x1+.1,yT,zc+s*.25],.028,c2);}}if(r){T([a,yB,z],[x0+.12,FY+.19,zc+s*.06],.03);const k=dk(i-1,j);T([x0-(k?.1:.02),yT,zc+s*(k?.25:.22)],[x0+.36,FY+.2,zc+s*.08],.028,c2);if(k)T([a,yB,z],[x0-.18,yB,zc+s*.25],.03);}}
    cyFrameDet(base,x0,zc,yB,!pil.has(k));
    cyFrameSad(base,x0,zc,yB,c1,c2,f,r,!eng.has(k)&&!CYFRM[cyBase()]);
    for(const x of[a,b])T([x,yB,zc-.19],[x,yB,zc+.19],.028,c2);if(r)T([x0,yT,zc-.25],[x0,yT,zc+.25],.026,c2);else for(const s of[-1,1])T([x0,yB,zc+s*.19],[x0,FY+.19,zc+s*.03],.028,c2);}
  // 前後に続く床のマスごとに、左右2本ずつの上下の管と、つなぎの管
  for(let j=0;j<W;j++){let i=0;while(i<L){if(!dk(i,j)){i++;continue;}let e=i;while(e+1<L&&dk(e+1,j))e++;const x0=i-L/2+.06,x1=e+1-L/2-.06,zc=j+.5-W/2;
      // 端の1輪に当たらないよう、渡しの管と床を少し引く
      const wh=x=>M.some(q=>Math.abs(q.zc-zc)<.4&&Math.abs(q.x*(FRONT<0?-1:1)-x)<q.R*.9),c0=wh(x0-.06)?.1:0,c9=wh(x1+.06)?.1:0;
      for(const s of[-1,1]){if(dk(i,j+s)&&s>0)continue;const z=zc+s*(dk(i,j+s)?.5:.25);T([x0,yT,z],[x1,yT,z],.035);T([x0+.12,yB,z*1],[x1-.12,yB,z],.03);T([x0,yT,z],[x0+.12,yB,z],.03);T([x1,yT,z],[x1-.12,yB,z],.03);
        for(let x=x0+.5;x<x1-.4;x+=.9)T([x,yT,z],[x+.22,yB,z],.022,c2);}
      for(let n=Math.max(1,Math.round(e+1-i)),k=0,x;k<=n;k++)x=x0+c0+(x1-x0-c0-c9)*k/n,T([x,yT,zc-(dk(i,j-1)?.5:.25)],[x,yT,zc+(dk(i,j+1)?.5:.25)],.028,c2);
      for(const x of[x0+.12+c0,x1-.12-c9])T([x,yB,zc-(dk(i,j-1)?.5:.25)],[x,yB,zc+(dk(i,j+1)?.5:.25)],.028,c2);
      // 席のない所は、縁の付いた板張りの床。下の空いた所には、道具箱・空気の筒・電池
      for(let a=i;a<=e;a++){const fl=!sad.has(a+','+j)&&!(open&&!load.has(a+','+j));cyDeck(base,{x0:a-L/2+(a===i?.03+c0:0),x1:a+1-L/2-(a===e?.03+c9:0),z0:j-W/2+(hm(a,j-1)?0:.17),z1:j+1-W/2-(hm(a,j+1)?0:.17),ew:!hm(a,j-1),ee:!hm(a,j+1),s0:a===i,s1:a===e,yB,yT,zc,n:a+j*3+(sad.has((a+1)+','+j)?0:1),fl,g:(!hm(a,j-1)&&!hm(a,j+1)),c1,c2});}
      i=e+1;}}
  // フォークの付け根までの太い管（上・下・斜めの板）
  for(const q of fk){const D=q.D*(FRONT<0?-1:1),[hx0,hy]=cyHead(q),hx=hx0*(FRONT<0?-1:1),z=q.zc,e=D*(L/2);T([hx,hy+.06,z],[hx,hy-.24,z],.06);for(const s of[-1,1]){T([hx,hy-.02,z],[e-D*.3,sad.size?FY+.2:yT,z+s*.1],.04);T([hx,hy-.2,z],[e-D*.2,yB,z+s*.22],.034);}
    cyNeck(base,hx,hy,z,D,c1,c2);}
  // 後ろの腕のばねの上を受ける、橋の形の管
  if(cySrc('arm')==='std'&&!CYFRM[cyBase()]&&!bd)for(const q of M)if(q.mnt==='arm'){const D=q.D*(FRONT<0?-1:1),x=(q.x*(FRONT<0?-1:1))-D*(q.R+.05),y=Math.max(FY+.13,cl+.42),g=q.w/2+.072+q.R*.05,z=q.zc,e=D*(L/2-.16);T([x,y,z-g-.03],[x,y,z+g+.03],.021,c2);for(const s of[-1,1]){T([x,y,z+s*g],[x-D*.02,yT,z+s*.25],.024);T([x-D*.02,yT+.05,z+s*(g+(.25-g)*.65)],[e-D*.2,yT+.02,z+s*.245],.019,c2);}}
  }
// 停まっている二輪のスタンド（車輪を自由に動かしても、車体に付いたまま）
{const _d=drawTires;drawTires=function(VM){_d.apply(this,arguments);const g=GND.fn;cyStand(g?M4.mul(VM,M4.tr(0,-g,0)):VM,tireUnit());/* スタンドは、車輪を上下に動かしても地面に立つ */};}
function cyStand(VM,U){if(cyKind()!=='two'||!CYM.plain&&DRIVE.on&&(speedNow>.1||VEH.tip))return;if(cySlotOn())VM=cySk(VM,'peg');{const k=cySrc('peg');if(cyDef(k)){ybStand(k,VM);return;}}cyStandStd(VM);}

/* ---- またがる席 ---- a＝左右、b＝前から後ろ */
const cyBarsHere=it=>{const q=cyFork();if(!q||!it)return false;const p=g2w(...l2g(it,.5,0));return Math.abs(p[1]-q.zc)<.3&&Math.abs(p[0]-FRONT*L/2)<.3;}; // フォークにハンドルが付く席か
function cySaddle(two){return function(B,P,C,M,Q){const S='#b8bcbe',X='#232426';
  // タンク・席・荷物は cyRideParts（js/cycle-parts.js の形）。ここは箱の車体に置いたときの土台だけ
  if(!cyFrame())Q([[.1,0],[.08,.22],[.96,.27],[.9,0]],.34,.66,shadeHex(HULL,.82));if(!cyFrame()&&two)Q([[1,0],[1,.27],[1.86,.36],[1.8,0]],.34,.66,shadeHex(HULL,.82));
};}
// またがる席・後ろの席の形：b＝前から後ろ、y＝床から、z＝左右
function cyRideParts(it,out){const base=lvY(it.lv||0),at=o=>v=>{const w=g2w(...l2g(it,.5+v[2],v[0]+o));return[w[0],base+v[1],w[1]];},P=[],K=cyKit(P,at(0)),k=cyOpt('cyst'),two=it.t==='saddle2',back=two||cyPilBehind(it);
  if(it.t==='pillion'){cyPillion(K,k);cyLuggage(K,true);cyFxParts(P);}
  else if((cyBd()||cyMixed())&&cyFrontSad(it)){ybMain(it,at(0),P,back);if(two){const Q=[],K2=cyKit(Q,at(1));cyPillion(K2,k);cyLuggage(K2,true);cyFxParts(Q);P.push(...Q);}}
  else{cyTank(K,cyOpt('cytk'));if(!cyBarsHere(it))cyBarDet(cyKit(P,v=>at(0)([-v[0],v[1],v[2]])));if(cyAc('tbag'))cyTankBag(K,cyOpt('cytk'));cySeat(K,k,back);if(two){const K2=cyKit(P,at(1));cyPillion(K2,k);cyLuggage(K2,true);}else if(!back){cyTailLamp(K,k);cyLuggage(K,false);}}
  for(const p of P){p.item=it.id;out.push(p);}}
const CYSD={saddle:{name:'またがる席（1人）',w:1,d:1,slots:[[.5,.68,.36,'sit']],wt:.08},saddle2:{name:'またがる席（2人）',w:1,d:2,slots:[[.5,.68,.36,'sit'],[.5,1.24,.44,'sit']],wt:.13}};
for(const [k,d] of Object.entries(CYSD))ITEMS[k]={name:d.name,cat:'屋外',tab:'二輪の土台',w:d.w,d:d.d,col:'#4c382c',wt:d.wt,pw:0,cf:0,station:'運転',ride:1,tiers:1,use:{on:true,slots:d.slots},build:cySaddle(k==='saddle2')};
// 車体の色が変わるので、作り置き（furn-detail.js）は使わない。塗るのはタンクと板だけで、革・金具・ゴムは塗らない（p.nt）
for(const k in CYSD)FDOFF.add(k);
{const _b=buildItemParts;buildItemParts=function(it,out){if(!ITEMS[it.t]||!ITEMS[it.t].ride)return _b.apply(this,arguments);const n=out.length,pc=it.pc;let r;it.pc=null;try{r=_b.apply(this,arguments);}finally{if(pc)it.pc=pc;else delete it.pc;}cyRideParts(it,out);{const A=[HULL,shadeHex(HULL,.82)].map(c=>hx(c).join());for(let q=n;q<out.length;q++){const f=out[q].faces&&out[q].faces[0];if(f&&!out[q].cb&&!A.includes([].concat(f.c).join()))out[q].nt=1;}}if(pc)paintApply(out.slice(n),pc);return r;};}
// むき出しの席は、前がよく見える。操縦室が別にあるときは、見える方を使う
{const _c=calcBridgeWin;calcBridgeWin=function(){_c.apply(this,arguments);const o=items.find(o=>ITEMS[o.t]&&ITEMS[o.t].ride&&!ITEMS[o.t].pil);if(!o||items.some(q=>ITEMS[q.t].cockpit)&&CKF.v>=.8)return;const p=l2g(o,.5,.5),q=l2g(o,.5,-.5),fx=Math.round(q[0]-p[0]);if(fx)FRONT=fx;CKF={v:1};};}

/* ---- 小さいエンジン ---- */
Object.assign(ENGINES,{cy1:{name:'単気筒エンジン',w:1,d:1,hp:45,lim:170,low:.9,up:1.5,gen:1,fuel:'fuel',burn:.22,spin:.08,idle:0.00005,tank:0.015,wt:.12,price:250,h:.55,kind:'cy',cyl:1,col:'#8a8a84',desc:'二輪とトライク向け。軽くて燃料をほとんど使わない'},
  cy2:{name:'V型2気筒エンジン',w:1,d:1,hp:95,lim:200,low:1.15,up:1.25,gen:1,fuel:'fuel',burn:.22,spin:.08,idle:0.00008,tank:0.02,wt:.24,price:500,h:.6,kind:'cy',cyl:2,col:'#6a6c70',desc:'二輪とトライク向けの力持ち。坂に強い'},
  cyE:{name:'小型モーター',w:1,d:1,hp:50,lim:150,low:1.4,up:1.8,gen:-1,fuel:'none',burn:0,spin:0,idle:0,tank:0,wt:.2,price:700,h:.5,kind:'cy',cyl:0,col:'#c87a3a',desc:'燃料が要らない。代わりに電力を1使う'}});
for(const k of['cy1','cy2','cyE'])PAINT['eng_'+k]={name:ENGINES[k].name,col:ENGINES[k].col,v:1,floor:1,track:'eng',eng:k};
// 形：クランクの丸い箱・冷却のひだの筒・点火の線・排気管と消音器・空気清浄器
// 絵の骨格に今までのエンジンを積むときは、骨格の真ん中へ寄せて大きくする
function cyEngine(e,P1){if(!cySlotOn()||!cyCan())return cyEngine0(e,P1);const Q=[];cyEngine0(e,Q);for(const p of Q)if(!p.ac)p.sl=p.sl||'eng';cyFxParts(Q);P1.push(...Q);}
function cyEngine0(e,P1){if(!(cyBd()&&cyMixed()&&ybCell(e.i)))return cyEngineAt(e,P1);const Q=[],x=e.i+.5-L/2,z=e.j+.5-W/2,x1=FRONT*(L/2-.27),y=effClear();cyEngineAt(e,Q);for(const p of Q)P1.push(p.ac?p:Object.assign(ybTurn(p,v=>[x1+(v[0]-x)*1.22,y+(v[1]-y)*1.04,z+(v[2]-z)*1.18]),{sm:p.sm,nt:p.nt},p.sl?{sl:p.sl}:{}));}
function cyEngineAt(e,P1){const hr=cyCan()&&ybCell(e.i)&&(cyBd()||cyMixed()),eo=!hr||cyMixed()&&cySrc('eng')==='std',xo=!hr||cyMixed()&&cySrc('exh')==='std';if(!eo&&!xo&&!(cyMixed()&&(cyAc('crash')||cyAc('skid'))))return;const d=ENGINES[e.t],fr=cyFrame(),cl=effClear(),yt=bgOn()&&bgEng(e)?bgEng(e).yt:fr?FY+(items.some(o=>/^(saddle|pillion)/.test(o.t)&&!(o.lv||0)&&tilesOf(o).some(t=>t[0]===e.i&&t[1]===e.j))?.2:-.04):cl-.01,yb=fr?Math.max(.14,cl-.1):Math.max(.14,yt-d.h),H=yt-yb,x=e.i+.5-L/2,z=e.j+.5-W/2,Y=v=>yb+H*v,F=e.r?-1:1,T=v=>[x+v[0]*F,Y(v[1]),z+v[2]],at=v=>[x-v[0]*F,yb+v[1]*H/.65,z+v[2]];
  if(eo)cyEngBody(P1,at,e.t,d.col);const mark=(i,k,v)=>{for(;i<P1.length;i++)P1[i][k]=v;};
  if(cyAc('crash')){const i=P1.length;cyCrash(cyKit(P1,T));mark(i,'ac',1);mark(i,'sl','a_crash');}
  if(d.cyl&&xo){const i=P1.length,Q=(d.cyl>1?[.44,-.44]:[.12]).map(a=>[d.cyl>1?Math.sin(a)*.2+.015+(a>0?.07:-.05):.12,(31+Math.cos(a)*(d.cyl>1?20:21))/65,.09]);cyExhaust(cyKit(P1,T),Q,cyOpt('cyex'));mark(i,'sl','exh');}
  if(d.cyl&&cyAc('skid')){const i=P1.length;cySkid(P1,x,z,F,yb,Y);mark(i,'ac',1);mark(i,'sl','a_skid');}}
{const _e=engineFaces;engineFaces=function(out){const E=engList(),A=E.filter(e=>ENGINES[e.t].kind==='cy');if(!A.length)return _e(out);const keep=CFG.engines;CFG.engines=E.filter(e=>!A.includes(e));try{if(CFG.engines.length)_e(out);}finally{CFG.engines=keep;}for(const e of A){const P=[];cyEngine(e,P);for(const p of P){/* なめらかに光る面は、頂点ごとの向きを面に持たせる（ここから先は面だけを渡すため） */if(p.sm&&!p.em){const N=smoothN(p.faces);p.faces.forEach((f,i)=>{const c=f.c.map(v=>v/255);f.vn=N[i].map(n=>[...n,...c]);f.noInk=1;});}out.push(...p.faces);}}};}

/* ---- 走り：傾きと倒れ方（作者が1Aを選択：ふだんは自動で釣り合い、限界を超えると倒れる） ---- */
// 地面ごとの、曲がるときに倒れずにいられる傾き（度）：道・固い地面・岩場・砂・泥
const CYG=[48,43,32,24,17],CYSIDE=[34,32,28,24,20];
{const _l=mobLimits;mobLimits=function(){const q=cyBd()?tirePts().find(t=>t.mnt==='arm'):null,y=FY;let r;try{if(q){CYLO=1;FY=Math.min(y,effClear()+.35);}r=_l();}finally{FY=y;CYLO=0;}if(cyKind()==='two')r.tip=CYSIDE[1];return r;};} // 車体6種類・短い骨格は見た目だけ：高くなった分で、登れる坂を変えない
// 1コマの傾き。side＝横の坂（rad）。返す値＝車体の傾き（曲がる内側へ）
// 曲がりと傾きの釣り合い：本物の約3割の傾きで曲がれる（二輪を四輪より小回りが利くようにするため。作者が了承 2026-12-28）
const CYLN=.36;
function cyLean(side){const c=mvSurf(surfAt(VEH.x,VEH.z)).c,v=VEH.v*FRONT/MVW/3.6*CYLN,a=Math.atan(v*(VEH.om||0)/9.8*TN.cyL),lim=(TN.cyG*CYG[c])*Math.PI/180;VEH.cy={side,a,lim,c};return clamp(a,-lim*1.08,lim*1.08)+side*.12;}
function cyFall(s,why){VEH.tip={s:s||1,ax:'r'};VEH.v=0;mobHurt(s>0?'L':'R',12);toast(`二輪が倒れました（${why}）。「起こす」で起こせます`);}
{const _t=mobTipCheck;mobTipCheck=function(){if(cyKind()!=='two')return _t();const q=VEH.cy,now=performance.now();if(VEH.tip||!DRIVE.on||!q||now<(MOBT.grace||0)){CYOV=0;return;}const D=180/Math.PI,sd=Math.abs(q.side)*D,sl=CYSIDE[q.c];
  if(Math.abs(VEH.pitch)*D>MOB.tire.slope+26){cyFall(1,'前後の坂が急すぎました');return;}if(sd>sl){cyFall(Math.sign(q.side),'横向きの坂が急すぎました');return;}
  const ov=Math.abs(q.a)/q.lim;CYOV=clamp(CYOV+(ov>1?(ov-1)*3+.6:-2)*CYDT,0,1);if(CYOV>=.5){CYOV=0;cyFall(Math.sign(q.a),'この地面では、曲がり方が急すぎました');return;}
  if((ov>.93||sd>sl*.8)&&now-(MOBT.warn||0)>3000){MOBT.warn=now;toast(ov>.93?'すべりそうです。速さを落とすか、曲がるのをゆるめてください':'横向きの坂が急です。倒れる危険があります');}};}
let CYOV=0,CYDT=.016;
{const _d=driveStep;driveStep=function(dt){CYDT=dt;return _d.apply(this,arguments);};}
// 速いまま段差にぶつかると倒れる
{const _s=mobStuck;mobStuck=function(b,spd,dir){_s.apply(this,arguments);if(b.k==='step'&&cyKind()==='two'&&!VEH.tip&&spd>MVW*18)cyFall(VEH.om<0?-1:1,'速いまま段差にぶつかりました');};}

/* ---- 編集：付ける・外す・骨組み ---- */
function cySet(m){const c=tireCfg(),fr=m==='fork',side=fr?FRONT:-FRONT,i=side>0?L:-1;let P=c.P?c.P.map(p=>Object.assign({},p)):tireMode()?tireStdCells():[];const old=P.findIndex(p=>p.m&&p.i===i);
  if(old>=0&&P[old].m===m){P.splice(old,1);CFG.tires={on:true,t:c.t,P,lift:c.lift,hb:c.hb};return`${fr?'前フォーク':'後ろの腕'}を外しました`;}if(old>=0)P.splice(old,1);
  // 同じ側の端に並ぶ、今までのタイヤは外す（1輪に替える）
  const end=p=>!p.m&&(side>0?p.i>=L/2:p.i<L/2)&&Math.abs(p.i+.5-(side>0?L:0))<Math.max(1.6,L*.35);P=P.filter(p=>!end(p));const d=tireSelD()>1.3?.95:tireSelD(),w=+(d*(fr?.2:.26)).toFixed(2),p={i,j:Math.ceil(W/2)-1,d,w,m};if(W%2===0)p.c=1;P.push(p);
  CFG.tires={on:true,t:tireMode()?c.t:'military',P,lift:c.lift,hb:c.hb};CFG.legs=null;return`${fr?'前フォーク':'後ろの腕'}を付けました（もう一度押すと外れます）`;}
function cyFrm(v){if(v==='1')CFG.frm=1;else if(v==='box')CFG.frm='box';else if(v==='bug')return bgSet();else delete CFG.frm;return v==='1'?'車台をパイプの骨組みにしました。エンジンが外から見えます':v==='box'?'車台を箱にしました':'車台をフレームにしました';}
{const _o=EXTTABS['形'];EXTTABS['形']=function(){const cur=CFG.frm===1?'1':bgOn()?'bug':CFG.frm?'box':'0',B=(v,n,s)=>`<button class="it${cur===v?' on':''}" data-keep="1" data-cyf="${v}"><svg width="46" height="34" viewBox="0 0 46 34">${v==='0'?'<path d="M3 8H43M3 26H43M4 8V26M17 8V26M30 8V26M42 8V26" stroke="#b8b09a" stroke-width="3.4"/><path d="M4 26L17 8M17 8L30 26M30 26L42 8" stroke="#8a846e" stroke-width="2"/>':v==='1'?'<path d="M4 9H42L36 26H10Z M10 26L17 9L24 26L31 9L36 26" fill="none" stroke="#b8b09a" stroke-width="2.6" stroke-linejoin="round"/>':v==='bug'?'<path d="M3 21L14 15H30L43 21L41 25H8M14 15L18 6H28L36 18M28 6L14 21" fill="none" stroke="#b8b09a" stroke-width="2.4" stroke-linejoin="round"/><circle cx="10" cy="27" r="5" fill="#3a3834" stroke="#8a846e" stroke-width="2"/><circle cx="37" cy="27" r="5" fill="#3a3834" stroke="#8a846e" stroke-width="2"/>':'<path d="M3 10H43V25H3Z" fill="#7a7458" stroke="#222" stroke-width="1.5"/>'}</svg>${n}<small>${s}</small></button>`;return SEP('車台の作り')+B('0','フレームの車台','標準・大きいほど筋交いが増える')+B('1','骨組みの車台','細いパイプ・エンジンが見える')+B('bug','バギーの車台','管の籠・浅い床・離れた四輪')+B('box','箱の車台','板で囲った形')+bgBtns()+(bgOn()?SEP('大きさ'):'')+_o.apply(this,arguments);};}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);const go=(f,b)=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const m=f();changed(true);buildPalette();toast(m);};
  document.querySelectorAll('[data-cym]').forEach(b=>b.onclick=()=>go(()=>cySet(b.dataset.cym)));document.querySelectorAll('[data-cyf]').forEach(b=>b.onclick=()=>go(()=>cyFrm(b.dataset.cyf)));};}
// 車体の長さ・幅を変えたら、前後の端と真ん中に付け直す
{const _r=resizeHull;resizeHull=function(nL,nW,di,dj,f){const P=CFG.tires&&Array.isArray(CFG.tires.P)?CFG.tires.P.filter(p=>p&&p.m):[],S=P.map(p=>[p.i>=L?1:p.i<0?-1:0,p.j===Math.ceil(W/2)-1]),r=_r.apply(this,arguments);P.forEach((p,n)=>{const [e,m]=S[n];if(e>0)p.i=L;else if(e<0)p.i=-1;else p.i=clamp(p.i,0,L-1);if(m){p.j=Math.ceil(W/2)-1;if(W%2===0)p.c=1;else delete p.c;}else p.j=clamp(p.j,0,W-1);});return r;};}

/* ---- 乗る人（作者が3Aを選択：席の数だけ出発し、残りは街で待つ） ---- */
// むき出しの車両：またがる席があり、部屋も操縦室もない
const cySeats=()=>{const r=[];for(const pl of[0,1])for(const o of items){const d=ITEMS[o.t];if(d&&(d.ride&&!d.pil||d.bgs&&d.station?!pl:d.ride||d.bgs?pl:0))d.use.slots.forEach((s,n)=>r.push([o,n]));}for(const o of items){const u=ITEMS[o.t]&&ITEMS[o.t].use;if(u&&u.kind==='sit'&&u.on&&!ITEMS[o.t].bgs)u.slots.forEach((s,n)=>r.push([o,n]));}return r;};
const cyOpen=()=>bgAll()||items.some(o=>ITEMS[o.t]&&ITEMS[o.t].ride)&&!items.some(o=>ITEMS[o.t]&&ITEMS[o.t].cockpit)&&!LV.some(a=>a.some(v=>v===1));
const cyCity=()=>{const c=cityAt(VEH.x,VEH.z);return c?c.name:'';};
// 待っている人を戻す：同じ街に着いて停まったとき（自由に作る画面では、運転をやめたとき）
function cyBack(){const S=JOBST.stay;if(!S||!S.length||DRIVE.on)return;const at=cyCity(),B=S.filter(q=>BUILDMODE||q.at===''||q.at===at);if(!B.length)return;JOBST.stay=S.filter(q=>!B.includes(q));for(const q of B){const c=Object.assign({},q.c);if(crew.some(x=>x.id===c.id))c.id=crew.reduce((a,x)=>Math.max(a,x.id),-1)+1;crew.push(crewMotion(c,crew.length));}crewSave();saveJobs();rescueCrew();redecideAll();calcStats();renderSide();if(!BUILDMODE)toast(`${B.map(q=>q.c.name).join('・')}が合流しました`);}
function cyLeave(){if(!cyOpen())return;const n=cySeats().length;if(crew.length<=n)return;const at=BUILDMODE?'':cyCity(),o=crew.slice().sort((a,b)=>(b.hero?2:0)+(b.job==='driver'?1:0)-(a.hero?2:0)-(a.job==='driver'?1:0)),out=o.slice(Math.max(1,n));if(!BUILDMODE&&!at)return;
  // 先に「待っている人」へ入れて保存してから、車両の乗組員から外す（途中で画面が閉じても、いなくならないように）
  JOBST.stay=(JOBST.stay||[]).concat(out.map(c=>({at,c:{id:c.id,name:c.name,col:c.col,look:c.look,hero:c.hero||undefined,job:c.job,best:c.best,xp:c.xp,pay:c.pay,owed:c.owed,health:c.health,mood:c.mood}})));saveJobs();for(const c of out){release(c);crew.splice(crew.indexOf(c),1);}crewSave();calcStats();renderSide();toast(BUILDMODE?`席は${n}人分なので、${out.length}人は降りて待っています`:`席は${n}人分です。${out.map(c=>c.name).join('・')}は${at}で待っています（戻ると合流します）`);}
{const _s=startDrive;startDrive=function(){if(!DRIVE.on)cyLeave();const r=_s.apply(this,arguments);if(cyOpen()&&DRIVE.on)cySit();return r;};const _e=stopDrive;stopDrive=function(){const on=DRIVE.on,r=_e.apply(this,arguments);if(on){if(cyOpen())redecideAll();cyBack();}return r;};}
afterLoad(()=>{setInterval(()=>{if(JOBST.stay&&JOBST.stay.length&&!DRIVE.on)try{cyBack();}catch(e){console.error(e);}},1500);});
// 乗組員の画面に、待っている人を出す
{const _r=renderCrewP;renderCrewP=function(){const r=_r.apply(this,arguments),S=JOBST.stay||[],b=document.querySelector('#crewBox h3');if(S.length&&b){const d=document.createElement('div');d.style.cssText='margin:4px 0 8px;font-size:13px;color:var(--dim)';d.textContent='街で待っている人：'+S.map(q=>q.c.name+(q.at?'（'+q.at+'）':'')).join('・');b.after(d);}return r;};}
// 走っている間は、全員が席に座ったまま
function cySit(){const S=cySeats();crew.forEach((c,k)=>{const q=S[k];if(!q)return;const [o,n]=q,u=ITEMS[o.t].use.slots[n],id=o.id+':'+n;if(c.res!==id){release(c);c.res=id;reserved.set(id,c.id);}c.path=[];c.final=null;c.after=null;c.headW=null;[c.px,c.pz]=l2g(o,u[0],u[1]);c.wy=(o.lv||0)*LH;c.py=u[2];c.pose='sit';c.label=k?'乗車中':'運転中';c.timer=.5;const a=l2g(o,.5,.5),b=l2g(o,.5,.4),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;c.face=[(b[0]-a[0])/l,(b[1]-a[1])/l];});}
{const _u=updateCrew;updateCrew=function(dt){if(DRIVE.on&&cyOpen()){cySit();return;}return _u.apply(this,arguments);};}
// 手と足の場所（座る所から見た、横・高さ・前）。js/human-sit.js の hmSeat から呼ぶ
function cyRideAt(cr,s){if(!s||!s.ok)return s;const [id,n]=cr.res.split(':').map(Number),o=items.find(q=>q.id===id);if(!o||!ITEMS[o.t].ride)return s;const mv=cyFxOn()&&cyFrontSad(o)&&!n&&!ITEMS[o.t].pil,sh=[0,0,0],pt=(M,p)=>M?[0,1,2].map(i=>M[i]*p[0]+M[4+i]*p[1]+M[8+i]*p[2]+M[12+i]):p;
  if(mv){const M=cyFxM('seat');if(M){const [x,z]=g2w(cr.px,cr.pz),p=[x+s.ox,FY+cr.wy+s.h0,z+s.oz],q=pt(M,p);for(let i=0;i<3;i++)sh[i]=q[i]-p[i];s=Object.assign({},s,{ox:s.ox+sh[0],h0:s.h0+sh[1],oz:s.oz+sh[2]});}}
  const [x0,z0]=g2w(cr.px,cr.pz),sx=x0+s.ox,sz=z0+s.oz,y0=FY+cr.wy+s.h0,{dx,dz}=s,loc=(x,y,z,m)=>[((x-sx)*dz-(z-sz)*dx)*m,y-y0,(x-sx)*dx+(z-sz)*dz];
  const fr=cyFrame(),fy=fr?effClear()+.13:FY,w=fr?.36:.3,ahead=n||ITEMS[o.t].pil?.28:fr?.23:.3;s.ride={foot:[1,-1].map(()=>[w,fy-y0,ahead])};if(mv){const T=cyFxT('peg'),e=T&&T.o||[0,0,0];for(const f of s.ride.foot){f[1]+=e[1];f[2]+=(e[0]-sh[0])*dx+(e[2]-sh[2])*dz;}}
  if(!n&&!ITEMS[o.t].pil){const q=cyBarsHere(o)?cyFork():null;s.ride.grip=[1,-1].map(m=>{if(q){const D=q.D,[hx,hy]=cyHead(q),a=cySteer(),bb=cyDef(cySrc('bar')),gx=-D*(cyBd()||bb?.34-cyHb():.28),gz=-.42*m*Math.sign(dx||1),c=Math.cos(a),S=Math.sin(a),h=pt(mv?cyFxM('bar'):null,[hx+gx,hy+(bb&&bb.gy||.315),q.zc+gz]),ux=h[0]-hx,uz=h[2]-q.zc;return loc(hx+ux*c-uz*S,h[1],q.zc+ux*S+uz*c,m);}
    const p=g2w(...l2g(o,.5+m*.415,.31)),h=pt(mv?cyFxM('bar'):null,[p[0],FY+cr.wy+.81,p[1]]);return loc(h[0],h[1],h[2],m);});for(const g of s.ride.grip)g[0]=Math.abs(g[0]);{const bb=cyDef(cySrc('bar'));if(q)s.ride.lean=bb&&bb.le||0;}}
  return s;}

/* ---- 見本の車両（車庫の「見本の車両」から。js/vehicle.js の SAMPLEV） ---- */
const CYSMP={moto:{L:2,o:{cywh:'wire',cyex:'up',cyst:'flat'},col:'#8e3b2c',T:[[2,0,.82,.17,'fork'],[-1,0,.78,.22,'arm']],s:['saddle',1],e:['cy1',1]},
  moto2:{L:3,o:{cywh:'cast',cyex:'twin'},col:'#4c5d6b',T:[[3,0,.9,.19,'fork'],[-1,0,.86,.27,'arm']],s:['saddle',2],p:1,e:['cy2',2],f:'cowl'},
  trike:{L:4,o:{cytk:'can'},col:'#8c7a34',T:[[4,0,.95,.22,'fork'],[0,-1,.95,.32],[0,1,.95,.32]],s:['saddle',3],e:['cy2',3],b:[0]},
  trikeR:{L:3,o:{cytk:'tear',cywh:'solid'},col:'#3c6478',T:[[-1,0,.95,.34,'arm'],[2,-1,.86,.25],[2,1,.86,.25]],s:['saddle',1],e:['cyE',1]}};
for(const [k,d] of Object.entries(CYBD))CYSMP['bd_'+k]={L:2,o:{cybd:k},col:d.col,T:[[2,0,1,.25,'fork'],[-1,0,1,.28,'arm']],s:['saddle',1],e:['cy2',1]};
function cySample(k){const S=CYSMP[k];SIZES.C={name:'自由',L:S.L,W:1,base:0};setSize('C',false);svReset();newLevels();items=[];Object.assign(CFG,{frm:1,col:S.col,cabf:null,nose:'none',rear:'flat',railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},
    tires:{on:true,t:'military',P:S.T.map(([i,j,d,w,m])=>m?{i,j,d,w,m}:{i,j,d,w})},engines:[{t:S.e[0],i:S.e[1],j:0,r:0}]});
  const add=(t,i)=>items.push({id:nextId++,t,i,j:0,r:1,lv:0});add(...S.s);if(S.p!=null)add('pillion',S.p);if(S.f)CFG.cyfr=S.f;Object.assign(CFG,S.o||{});for(const i of S.b||[])add('crates',i);rebuildOcc();}
// またがる席は、選んだときに車両の前を向ける
{const _p=pickTool;pickTool=function(k){if(ITEMS[k]&&ITEMS[k].ride&&tool!==k)rotNext=FRONT<0?3:1;return _p.apply(this,arguments);};}

/* ---- 二輪の前の形（作者の指示 2026-12-22「バイクのフロントのデザインを三種追加」）。前フォークに付き、ハンドルと一緒に回る。CFG.cyfr ---- */
const CYFR={scram:'丸目と小さな風よけ',cowl:'風よけのカウル',beak:'くちばしと二つ目',plate:'灯りの覆い（競技車）',...CYFR3},CYFM=new Map();
const cyGlow=p=>{for(const f of p.faces)f.em=1;p.em=1;return p;};

/* ---- 1本だけの車輪（前フォーク・後ろの腕・真ん中の車輪）は左右対称に描く（作者の指示 2026-12-22）。右側の形の外の面を左へ鏡に映す ---- */
const CYSM=new Map();
function cySymm(P){const out=[];for(const p of P){const F=[];for(const f of p.faces){const z=f.fc[2];if(z<-1e-3)continue;F.push(f);if(z>1e-3){const n=[f.n[0],f.n[1],-f.n[2]];F.push(Object.assign({},f,{v:f.v.map(a=>[a[0],a[1],-a[2]]).reverse(),n,s:shadeOf(n),fc:[f.fc[0],f.fc[1],-z]}));}}if(F.length)out.push(Object.assign({},p,{faces:F,cz:0}));}return out;}
// 軸の先の出っ張りを短くする（トラック用の車輪の形をそのまま使うと、軸だけ長く突き出る）
function cyHubS(P,h){const c=h+.012,g=z=>Math.abs(z)>c?Math.sign(z)*(c+(Math.abs(z)-c)*.22):z;return P.map(p=>p.faces.some(f=>f.v.some(v=>Math.abs(v[2])>c))?Object.assign({},p,{faces:p.faces.map(f=>Object.assign({},f,{v:f.v.map(v=>[v[0],v[1],g(v[2])]),fc:[f.fc[0],f.fc[1],g(f.fc[2])]}))}):p);}
const cyWk=q=>q&&cyCan()?cySrc(q.x*FRONT>0?'whf':'whr'):cyOpt('cywh')||'std';
function cySymMesh(t,R,w,q){const wk=cyWk(q);if(t!=='tritrk'&&cyDef(wk))return ybWheel(CYBD[wk]||CYNP[wk],t,R,w);const cw=cyWheel(t,R,w,CYWK.includes(wk)?wk:'');if(cw)return cw;const b=tireMesh(t,R,w);if(b.tri)return b;const hb=(CFG.tires||{}).hb||'',hub=typeof HUBN!=='undefined'&&HUBN[hb]&&t!=='steel',k=t+':'+(hub?hb:'')+':'+R.toFixed(2)+':'+w.toFixed(2);let m=CYSM.get(k);if(m)return m;
  let P;if(hub){HUBCUR=hb;HUBRR=R*(HUBF[t]||.5);try{P=hubTire(t,R,w);}finally{HUBCUR=null;HUBRR=0;}}else P=tireParts(t,R,w);if(CYSM.size>40)CYSM.clear();m={wheel:fillMesh(mkMesh(),cyDiscs(cyHubS(cySymm(P),w/2),R,w/2),{}),fender:b.fender};m.wheel.nc=cyRub();CYSM.set(k,m);return m;}
const cySymQ=q=>!!q.mnt||!!cyBd()||Math.abs(q.zc)<.05||cyFrame()&&(cyCan()||cyWk(q)!=='std');

/* ---- 後ろの席（同乗者）：またがる席のうしろに別に置く（作者の指示 2026-12-22「追加座席を別パーツにする」）。2人の席（saddle2）は前のセーブのために残し、部品の列からは外す ---- */
ITEMS.pillion={name:'後ろの席（同乗者）',cat:'屋外',tab:'二輪の土台',w:1,d:1,col:'#4c382c',wt:.05,pw:0,cf:0,ride:1,pil:1,tiers:1,use:{on:true,slots:[[.5,.3,.44,'sit']]},
  build(B,P,C,M,Q){if(!cyFrame())Q([[0,0],[0,.27],[.86,.36],[.8,0]],.34,.66,shadeHex(HULL,.82));}};
// 前の席の尾灯は、すぐうしろに後ろの席があれば付けない
function cyPilBehind(it){if(!it||it.i==null)return false;const [gx,gz]=l2g(it,.5,1.5),i=Math.floor(gx),j=Math.floor(gz);return items.some(o=>ITEMS[o.t]&&ITEMS[o.t].pil&&(o.lv||0)===(it.lv||0)&&tilesOf(o).some(t=>t[0]===i&&t[1]===j));}
// 部品の列（「二輪」→「部品を替える」）とボタン
function cyFaceBtns(src){const cur=src==='std'?CYFR[CFG.cyfr]?CFG.cyfr:'':null;
  return['',...Object.keys(CYFR)].map(k=>cyBtn(`data-cysl="face:std.${k}"`,cur===k,ybImg('face','std.'+k),k?CYFR[k]:'丸い前照灯','今までの二輪')).join('');}

/* ---- 二輪の小物（作者の指示 2026-12-22「ここらへんからパーツを拾って」。オフロードバイク・スクランブラーの写真から）：フォークのゴムの覆い・手の覆い・前照灯の格子・エンジンの下の板・上へ上がる排気管。いくつでも付けられる。データは CFG.cyac（名前の一覧）。見た目だけ ---- */
const CYAC={gaiter:'フォークのゴムの覆い',hguard:'手の覆い（ハンドガード）',lguard:'前照灯の格子',skid:'エンジンの下の板',...CYAC2};
const cyAc=k=>Array.isArray(CFG.cyac)&&CFG.cyac.includes(k);
// 「二輪」→「小物」：小物のボタン（押すたびに付ける・外す）
function cyAcBtns(){const I={gaiter:1,hguard:1,lguard:1,skid:1,fog:1,troll:1};
  return SEP('二輪の小物（いくつでも付けられます）')+Object.keys(CYAC).map(k=>`<button class="it${cyAc(k)?' on':''}" data-keep="1" data-cyac="${k}">${I[k]?ybImg('ac',k):`<img src="${cyIcon('ac',k)}">`}${CYAC[k]}<small>${cyAc(k)?'付いている（押すと選ぶ）':'押すと付ける'}</small></button>`).join('');}
// 押すと付けて、すぐ選ぶ。付いている物は、押すと選ぶ（外すのは「撤去」）。今の形に付かない小物は、付けたことにしないで理由を出す
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);document.querySelectorAll('[data-cyac]').forEach(b=>b.onclick=()=>{const k=b.dataset.cyac,K='ya_'+k;if(cyAc(k)&&cyAlive(K)){cyPick('a_'+k);return;}
    if(!editable()){toast('改造は都市の中でだけできます');return;}
    if(cyAc(k)){pushHist();CFG.cyac=CFG.cyac.filter(v=>v!==k);if(!CFG.cyac.length)delete CFG.cyac;changed(true);buildPalette();toast(CYAC[k]+'を撤去しました');return;}/* 前から付いていて、今の形では見えない物 */
    if(!cyCan()&&!items.some(o=>ITEMS[o.t]&&ITEMS[o.t].ride)){toast('二輪の小物は、またがる席のある車両に付きます');return;}
    pushHist();const a0=CFG.cyac;CFG.cyac=[...(Array.isArray(a0)?a0:[]),k];if(CFG.endT)delete CFG.endT[K];changed(true);
    if(cyCan()&&!cyAlive(K)){history.pop();if(a0)CFG.cyac=a0;else delete CFG.cyac;changed(true);buildPalette();toast(CYAC[k]+(k==='bags'&&cyAc('cases')?'は、金属の横箱と同じ場所なので付きません。先に横箱を撤去してください':'は、今の'+({gaiter:'前の脚',fog:'前の脚',troll:'前の脚',hguard:'ハンドル',lguard:'前の顔',tbag:'タンク'}[k]||'車体')+'の形には付きません'));return;}
    cyPick('a_'+k);buildPalette();toast(CYAC[k]+'を付けました');});};}
