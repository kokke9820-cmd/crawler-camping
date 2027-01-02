'use strict';
/* ==== 自動で戦う車両の「戦い方」と「役目」（作者が了承 2026-12-30。数字は仮） ====
   ・戦い方（U.sty）＝攻め方と、相手との距離。役目（U.role）＝集団の中で立つ場所と、ねらう相手。2つがぶつかるときは、立つ場所は役目、攻め方は戦い方で決める
   ・戦い方 auto（おまかせ）は、積んだ武器と重さから、1秒ごとに6つのどれかを選ぶ。選んだ戦い方の武器が全部壊れたときも、残った武器に合う物へ替わる
   ・役目がない車両は、1台ずつ自分で考える
   ・動きの向きと速さだけを決める。曲がる・進む・撃つ・殴るのは js/arena.js の arCar */
const AITS={auto:'おまかせ',mel:'格闘',cqc:'近射と格闘',gun:'射撃主体',far:'遠距離砲撃',run:'機動射撃',ram:'体当たり'};
const AITR={'':'なし',van:'前衛',rear:'後衛',flank:'遊撃',guard:'護衛'};
const AITN={gun:[80,140],gunT:[120,200]/* 縦長の場所 */,arm:2/* 「おまかせ」が接近戦を選ぶ、腕の強さ÷射撃の強さ */,arm1:1.5/* 残りの敵が1台のときの、その割合 */,near:20,nearOut:32/* 「おまかせ」は、敵がここまで近づくと格闘を始め、ここまで離れるとやめる */,run:[50,90],cqc:[8,24],hit:15/* 射撃主体が殴り返す近さ */,back:45/* 後衛が前衛から下がる距離 */,lead:45/* 殴らない前衛が、味方との間に立って相手へ詰める距離 */,ward:30,sp:{mel:30,cqc:20,gun:17,far:14,run:26,ram:48}};
const aiGun=()=>LND.on?LNDD[LND.k].gun:ARF.tall?AITN.gunT:AITN.gun; // 「射撃主体」が取る距離。場所ごとに違う
const aiGap=(U,T,d)=>d-U.hl*.7-Math.min(T.hl,T.K&&T.K.gi?30:99);
const aiVec=(a,b)=>{const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z)||1;return[x/d,z/d,d];};
// いちばん強い武器
const aiTop=U=>arGuns(U).reduce((b,w)=>!b||wkPow(w)>wkPow(b)?w:b,null);
/* ---------- 戦い方を決める ---------- */
// 残りの敵が1台か
const aiLast=U=>{const t=AITT[U.side];return!!t&&!!t.E&&t.E.length===1;};
// すぐ近くまで来た敵（作者の指示 2027-01-01「かなり近距離に敵が接近してきたときに近接を使う」）。いま殴っている相手は、少し離れるまで続ける
function aiHug(U){const t=AITT[U.side];if(!t||!t.E||!U.mel||!U.mel.some(m=>!cbBroken(U.dmg,m.c)))return null;let b=null,n=1e9;for(const q of t.E){if(!arLive(q))continue;const g=aiGap(U,q,arD(U,q));if(g<(q===U.T&&U.now==='mel'?AITN.nearOut:AITN.near)&&g<n){n=g;b=q;}}return b;}
function aiAuto(U,T,mel,R,g){if(!g)return mel.length?'mel':'ram';const e=T?arEV(U,T,mel,R):{g:1,a:0,r:0};if(R.length&&e.r>e.g&&e.r>e.a)return'ram';if(mel.length){/* 射撃の方が強い車両は、腕があっても近づかない（作者の了承 2026-12-31。団子になるのを防ぐ） */if(e.a>e.g*(aiLast(U)?AITN.arm1:AITN.arm)||T&&aiHug(U)===T)return'mel';}
  const k=aiTop(U).st.k;if(k==='mortar'||k==='missile'||k==='rail')return'far';return fitSmall(U)>.5&&U.spd>14?'run':'gun';}
function aiSty(U,T,mel,R,dt){const g=U.guns,s=U.sty||'auto';if((U.aiT=(U.aiT||0)-dt)<=0||U.aiF!==T||!g!==U.aiG){U.aiT=1;U.aiF=T;U.aiG=!g;/* 武器が全部壊れたら、すぐ選び直す */const ok=s==='mel'?mel.length:s==='cqc'?mel.length||g:s==='ram'?1:s==='auto'?0:g;U.now=ok?s:aiAuto(U,T,mel,R,g);}return U.now||'gun';}
/* ---------- 役目 ---------- 1つの勢力で、毎コマ1回だけ数える */
const AITT=[null,null,null];
const aiMid=L=>{let x=0,z=0;for(const q of L){x+=q.x;z+=q.z;}return{x:x/L.length,z:z/L.length};};
const aiTough=U=>ZK.reduce((a,z)=>a+Math.max(0,U.zones[z].hp-(U.dmg.z[z]||0)),0);
function aiTeams(){for(const s of[1,2]){const L=AR.U.filter(U=>U.side===s&&!U.cr&&arLive(U)),E=arAll().filter(q=>q.side===3-s&&arLive(q)&&!(q.K&&!q.K.atk&&!q.K.rage&&!q.K.mk)),T=AITT[s]={L,E,van:[],rear:[]};
  for(const U of L)U.rnow=U.role||'';T.van=L.filter(U=>U.rnow==='van');T.rear=L.filter(U=>U.rnow==='rear');
  // 前衛がいなくなったら、後衛のうちいちばん硬い1台が前へ出る
  if(!T.van.length&&T.rear.length){const b=T.rear.reduce((a,q)=>aiTough(q)>aiTough(a)?q:a);b.rnow='van';T.van=[b];T.rear=T.rear.filter(q=>q!==b);}
  if(!E.length||!L.length){T.ec=null;continue;}T.ec=aiMid(E);const B=L.filter(q=>q.rnow!=='van'&&q.rnow!=='flank');T.bc=B.length?aiMid(B):null;T.vc=T.van.length?aiMid(T.van):null;
  // 守る1台：後衛、いなければ護衛でない中でいちばん重い車両
  const w=(T.rear.length?T.rear:L.filter(q=>q.rnow!=='guard'));T.ward=w.length?w.reduce((a,q)=>(q.wt||0)>(a.wt||0)?q:a):null;}}
// 役目のある車両がねらう相手。決められないときは null（いちばん近い相手をねらう、前からの選び方）
function aiPick(U){const T=AITT[U.side],r=U.rnow;if(!r||!T||!T.ec||!T.E.length)return null;const min=f=>T.E.reduce((b,q)=>{const v=f(q)-(q===U.T?8:0);return!b||v<b[1]?[q,v]:b;},null)[0],near=(q,p)=>Math.max(0,arD(q,p)-q.hl);
  if(r==='van')return T.bc?min(q=>near(q,U)*.6+Math.hypot(q.x-T.bc.x,q.z-T.bc.z)*.4):null;
  if(r==='rear'){const cl=min(q=>near(q,U));if(near(cl,U)<30)return cl;const v=T.van.filter(q=>q.T&&arLive(q.T));return v.length?v.reduce((a,q)=>arD(q,U)<arD(a,U)?q:a).T:cl;}
  if(r==='flank')return min(q=>near(q,U)*.35+(q.car?cbLife(q,q.dmg)*70:60)-(q.rnow==='rear'||q.now==='far'?70:0));
  if(r==='guard'&&T.ward&&T.ward!==U)return min(q=>near(q,T.ward)-(q.T===T.ward?40:0));return null;}
// 闘技場の中に収まる場所
const aiIn=(x,z)=>{if(LND.on)return lndIn(x,z);/* js/arena-path.js */const cx=TC.loc.x0+ARE.c,cz=TC.loc.z0+ARE.c,[d]=arOct(x-cx,z-cz);if(d<=168)return{x,z};if(ARF.tall)return{x:cx+clamp(x-cx,32-ARF.W,ARF.W-32),z:cz+clamp(z-cz,32-ARF.H,ARF.H-32)};const k=168/d;return{x:cx+(x-cx)*k,z:cz+(z-cz)*k};};
// 列の中での横の位置
const aiRow=(L,U)=>{const i=L.indexOf(U),w=Math.max(...L.map(q=>q.hw*2))+10;return(i-(L.length-1)/2)*w;};
// 立つ場所。null＝決まった場所はない（戦い方のとおりに動く）
function aiPost(U,T,s,dt){const G=AITT[U.side],r=U.rnow;if(!r||!G||!G.ec)return null;
  if(r==='van'){if(s==='mel'||s==='cqc'||s==='ram')return null;const b=G.bc,t=T||G.ec;if(!b)return null;const[x,z,d]=aiVec(b,t),l=Math.max(d-AITN.lead-(t.hl||0),Math.min(d*.5,20)),w=aiRow(G.van,U)*.8;return aiIn(b.x+x*l-z*w,b.z+z*l+x*w);}
  if(r==='rear'){const v=G.vc;if(!v)return null;if((s==='mel'||s==='cqc'||s==='ram')&&T&&arD(U,T)<50)return null;const[x,z]=aiVec(v,G.ec),w=aiRow(G.rear,U),l=arD(U,T||U)<35?15/* 詰められたら、前衛の方へ */:AITN.back;/* 始まってすぐは、下がらずに前衛が出るのを待つ */if((U.x-v.x)*x+(U.z-v.z)*z>-l&&T&&arD(U,T)>110)return{x:U.x,z:U.z,wait:1};return aiIn(v.x-x*l-z*w,v.z-z*l+x*w);}
  if(r==='flank'){if(U.fk==null){U.fk=0;U.fkt=0;const F=G.L.filter(q=>q.rnow==='flank');U.fs=F.indexOf(U)%2?1:-1;}if(U.fk===0){U.fkt+=dt;const m=G.bc||G.vc||U,[x,z]=aiVec(m,G.ec),p=aiIn(G.ec.x-z*U.fs*85-x*20,G.ec.z+x*U.fs*85-z*20);if(U.fkt>11||Math.hypot(p.x-U.x,p.z-U.z)<30||T&&arD(U,T)<45)U.fk=1;else return Object.assign(p,{fast:1});}return null;}
  if(r==='guard'&&G.ward&&G.ward!==U){const w=G.ward,t=T||G.ec,[x,z]=aiVec(w,t),l=w.hl+U.hl+6;if(arD(U,w)-w.hl>AITN.ward||!(s==='mel'||s==='cqc'||s==='ram')||!T||arD(T,w)-w.hl>AITN.ward+15)return aiIn(w.x+x*l,w.z+z*l);}
  return null;}
// いちばん硬い面を相手へ向けるときの、車体の向き
function aiFace(U,ux,uz){let b='F',m=-1;for(const z of['F','L','R','B']){const v=cbArL(U,U.dmg,z)*2+U.zones[z].hp-(U.dmg.z[z]||0);if(v>m*(z===U.hd?1:1.1)){m=v;b=z;}}U.hd=b;const a=Math.atan2(uz*U.front,ux*U.front);/* 前を相手へ */return cbWrap(a+(b==='B'?Math.PI:b==='R'?-Math.PI/2:b==='L'?Math.PI/2:0));}
/* ---------- よける ---------- 作者の指摘 2026-12-31「味方の機体や残骸にぶつかったり邪魔したりしないように判断できていない」
   行きたい向きのまわりの13の向きについて、2.4秒先までに、ほかの車両・残骸・生き物とどれだけ近づくかを見て、いちばん無理のない向きを選ぶ。
   触れてよいのは、殴る・ぶつかる相手だけ（M.nr）。どの向きもふさがっているときは、速さを落として待つ。1台につき0.1秒ごとに考える */
const AIV={T:[.35,.8,1.3,1.8,2.4],W:[1.5,1.2,.9,.6,.4],A:[0,.3,-.3,.6,-.6,.95,-.95,1.35,-1.35,1.8,-1.8,2.4,Math.PI],m:2.5/* あけておく間 m */,k:2.2,lat:32/* 射線をあけるために、立つ場所を横へずらす上限 m */};
const aiLeg=(U,i)=>{const h=i?U.hw:U.hl;return h+(U.vh?Math.max(0,U.vh[i]-h)*BHK.leg:0);};
// 物の、いまの箱と速さ
function aiBox(q){const f=q.front||1,v=q.car&&!arLive(q)?0:q.v||0,c=Math.cos(q.h),s=Math.sin(q.h);return{q,x:q.x,z:q.z,c,s,l:aiLeg(q,0),w:aiLeg(q,1),vx:f*c*v,vz:f*s*v};}
const aiSd=(b,x,z)=>{const p=x-b.x,q=z-b.z,a=Math.abs(p*b.c+q*b.s)-b.l,d=Math.abs(q*b.c-p*b.s)-b.w;return a>0&&d>0?Math.hypot(a,d):Math.max(a,d);};
function aiNear(U,T,nr,R){const L=[];for(const q of arAll())if(q!==U&&!(nr&&q===T)&&!q.gone&&!(q.dg>.3)&&!(q.K&&(q.K.gi||q.K.mk))&&arD(U,q)<R+q.hl+U.hl)L.push(aiBox(q));return L;}
function aiAvoid(U,T,M,mx,mz,sp,dt){const S=U.av||(U.av={t:Math.random()*.1,a:0,k:1});if((S.t-=dt)<=0){S.t=.1;const L0=aiNear(U,T,M.nr,sp*2.4+6),L=U.psh>0?L0.filter(b=>!lndWks().some(w=>w.q===b.q))/* 残骸を押しのける間（js/arena-path.js） */:L0;if(!L.length&&!LND.on){S.a=0;S.k=1;}else{
    const g=Math.atan2(mz,mx),r=aiLeg(U,1)+AIV.m,n=U.hl*.85,h0=Math.atan2(Math.sin(U.h)*U.front*(U.v<-1?-1:1),Math.cos(U.h)*U.front*(U.v<-1?-1:1)),v=Math.max(4,Math.min(sp,Math.abs(U.v)+7)),[u0,w0]=arC(U);let bc=1e9,ba=0,bh=0;
    for(const a of AIV.A){let c=Math.abs(a)*.55+(a<0?.04:0)/* 向かい合ったときに、同じ側へよける */+Math.abs(cbWrap(a-S.a))*.12+Math.abs(cbWrap(g+a-h0))*(Math.abs(U.v)>3?.12:0)+(a&&Math.abs(U.v)>5&&Math.cos(g+a-h0)<-.4?.5:0)/* 走っている途中で逆向きに切り返すのは、最後の手段 */,hit=0;const x=Math.cos(g+a),z=Math.sin(g+a);if(c>=bc)continue;
      for(const b of L){let p=0;for(let i=0;i<5;i++){const t=AIV.T[i],X=U.x+x*v*t-b.vx*t,Z=U.z+z*v*t-b.vz*t,d=Math.min(aiSd(b,X,Z),aiSd(b,X+x*n,Z+z*n))-r;if(d<0){const e=Math.min(1.6,-d/(AIV.m+1.5))*AIV.W[i];p+=e;if(i<2&&d<-AIV.m)hit=Math.max(hit,i?.5:.75);}}c+=p*AIV.k*.5;if(c>=bc)break;}
      if(LND.on){/* 建物・岩・急な斜面・深い水 */const nd=Math.min(aiLeg(U,1)+.8,lndCl(u0,w0)+.4);let p=0;for(let i=0;i<5;i++){const t=AIV.T[i],q=nd-Math.min(lndCl(u0+x*v*t,w0+z*v*t),lndCl(u0+x*(v*t+n),w0+z*(v*t+n))+.6);if(q>0){const e=Math.min(1.8,q/2.2)*AIV.W[i];p+=e;if(i<2&&q>1.6&&!M.np)hit=Math.max(hit,i?.45:.7);}}c+=p*AIV.k*(M.np?.15:.6)/* 道にそっている間は、道の方を信じる */;if(c>=bc)continue;}
      {const[o]=arOct(u0+x*v*1.3,w0+z*v*1.3);if(o>ARE.R-U.hl-3)c+=.8+(o-ARE.R+U.hl+3)*.05;}
      if(c<bc){bc=c;ba=a;bh=hit;}}
    S.a=ba;S.k=1-bh;}}
  if(!S.a)return[mx,mz,S.k];const c=Math.cos(S.a),s=Math.sin(S.a);return[mx*c-mz*s,mz*c+mx*s,S.k];}
// 撃つ先との間に、味方や残骸があるか。戻り値＝横へどちらに動けばあくか（0＝あいている）
function aiLane(U,T){const w=aiTop(U);if(!w||/mortar|missile/.test(w.st.k))return 0;const[ux,uz,d]=aiVec(U,T);let m=0,o=0;for(const q of AR.U){if(q===U||q===T||arLive(q)&&q.side!==U.side||q.H+q.y<U.y+w.pos[1]*.6)continue;const a=(q.x-U.x)*ux+(q.z-U.z)*uz;if(a<2||a>d-T.hl)continue;const n=-(q.x-U.x)*uz+(q.z-U.z)*ux,f=q.hw+1.5-Math.abs(n);if(f>m){m=f;o=n>0?-1:1;}}return o;}
// 立つ場所に、ほかの車両や残骸があるときは、すぐ横へずらす
function aiFree(U,p){const r=U.hw+3;for(let k=0;k<2;k++)for(const q of AR.U){if(q===U||arLive(q)&&Math.abs(q.v)>3||Math.hypot(q.x-p.x,q.z-p.z)>q.hl+r+4)continue;const b=aiBox(q),d=aiSd(b,p.x,p.z);if(d>=r)continue;const[x,z]=aiVec(q,Math.hypot(p.x-q.x,p.z-q.z)<.5?U:p),n=aiIn(p.x+x*(r-d),p.z+z*(r-d));p.x=n.x;p.z=n.z;}return p;}
/* ---------- 動く向きと速さ ----------
   戻り値：mx,mz 行きたい向き／sp 速さ／nr 相手に触れてよい（後ろ向きに進まない）／face 止まっているときに向ける向き／ram */
function aiMove(U,T,mel,dt){const R=U.rams&&U.rams.length?rmLive(U,U.dmg):[],s=aiSty(U,T,mel,R,dt),M={mx:0,mz:0,sp:Math.min(U.spd,AITN.sp[s]),nr:false,ram:false,face:null},P=aiPost(U,T,s,dt);U.pgo=P;U.aim=s==='run'?'gear':null;if(s!=='ram')U.bk=0;
  if((U.jt-=dt)<0){U.jt=5+Math.random()*5;if(Math.random()<.45&&!U.ln)U.orbit*=-1;}
  const[ux,uz,d]=T?aiVec(U,T):[0,0,1e3],gap=T?aiGap(U,T,d):1e3,tf=T?[(T.front||1)*Math.cos(T.h),(T.front||1)*Math.sin(T.h)]:[1,0];
  // 相手の後ろへ回る向き（まわりを回る左右）。後ろにいるほど小さい
  const sd=ux*tf[1]-uz*tf[0]>0?1:-1,bh=ux*tf[0]+uz*tf[1],/* 1＝真後ろ */ tan=(o,k)=>{M.mx+=-uz*o*k;M.mz+=ux*o*k;},rad=k=>{M.mx+=ux*k;M.mz+=uz*k;};
  // 味方や残骸が射線をふさいでいるときは、横へ動く
  if((U.lt=(U.lt||0)-dt)<=0){U.lt=.5;U.ln=T&&U.guns&&s!=='mel'&&s!=='ram'?aiLane(U,T):0;}
  if(P){U.lo=clamp((U.lo||0)+(U.ln?U.ln*8:-(U.lo||0)*.12)*dt,-AIV.lat,AIV.lat);if(!P.fast&&!P.wait){if(T&&Math.abs(U.lo)>1){const q=aiIn(P.x-uz*U.lo,P.z+ux*U.lo);P.x=q.x;P.z=q.z;}aiFree(U,P);}
    /* 小さい車両は、弾を避けるために、場所のまわりを小さく回り続ける。大きい車両は、止まってねらいを安定させる */const cr=P.wait||P.fast||fitSmall(U)<=.3?0:s==='run'?18:15,a=Math.atan2(U.z-P.z,U.x-P.x)+U.orbit*.9,x=P.x+Math.cos(a)*cr-U.x,z=P.z+Math.sin(a)*cr-U.z,e=Math.hypot(x,z)||1,k=clamp(e/(U.hl+6),0,1);if(P.fast)M.sp=Math.min(U.spd,30);else if(e>40)M.sp=Math.min(U.spd,Math.max(M.sp,20));if(k>.3){M.mx=x/e*k;M.mz=z/e*k;if(!cr)M.sp*=k;}
    // 役目の場所からは、相手が武器の届く先にいるときだけ少し前へ出る
    if(T&&U.guns&&!P.fast&&d>Math.max(...arGuns(U).map(w=>cbW(w).r))*.95){M.mx+=ux;M.mz+=uz;}
    if(T&&Math.hypot(M.mx,M.mz)<.3){M.mx=M.mz=0;M.face=aiFace(U,ux,uz);}return M;}
  if(!T)return M;
  if(s==='ram'){M.nr=M.ram=true;if(U.bk>0){U.bk-=dt;rad(-1);if(gap>34)U.bk=0;}else{rad(1);const ext=Math.max(0,...(U.rams||[]).map(r=>(U.front>0?r.b[3]:-r.b[0])-U.hl));if(gap<1.2+ext||gap<30&&Math.abs(U.v)<Math.min(12,M.sp*.4)/* 相手につかえて進めない */){U.hitT=(U.hitT||0)+dt;if(U.hitT>.45){U.bk=2.4;U.hitT=0;}}}return M;}
  if(s==='mel'){M.nr=true;const r=mel.length?Math.max(...mel.map(m=>m.r)):4;if(gap>r*.6)rad(1);if(gap<30&&bh<.5){tan(-sd,gap>r*.6?.55:1);if(gap<=r*.6)M.sp=Math.min(M.sp,9);}return M;}
  const keep=waKeep(U,T);
  if(s==='cqc'){const r=mel.length?clamp(Math.max(...mel.map(m=>m.r))*.7,...AITN.cqc):16,w=Math.min(Math.max(r,keep-T.hl-U.hl),30),k=clamp((gap-w)/10,-1,1);M.nr=gap>w;tan(bh<.3?-sd:U.orbit,1-Math.abs(k)*.7);rad(k);return M;}
  const rm=Math.max(...arGuns(U).map(w=>cbW(w).r));
  // 撃つ戦い方：近くへ来た相手には、腕が使えれば打ち、また離れる
  if(mel.length&&gap<AITN.hit&&mel.some(m=>m.cd<=.3)){M.nr=true;if(gap>mel[0].r*.6)rad(1);return M;}
  if(s==='far'){const w=aiTop(U),des=clamp(cbW(w).r*.8,80,300);if(d>des||w._why==='far'||w._why==='hill')rad(1);else if(d<Math.max(75,keep)){const[u,v]=arC(U),[o]=arOct(u,v);if(o>ARE.R*.78)tan(U.orbit,1);rad(-1);M.sp=Math.min(U.spd,17);}else if(U.ln){tan(U.ln,1);M.sp=Math.min(U.spd,12);}else M.face=aiFace(U,ux,uz);return M;}
  if(U.ln)U.orbit=U.ln;
  if(s==='run'){const des=Math.max(clamp(.42*rm,...AITN.run),keep),k=clamp((d-des)/22,-1,1);tan(bh<.6?-sd:U.orbit,1-Math.abs(k)*.6);rad(k);return M;}
  // 射撃主体：離れて撃つ。武器の届く先より遠くへは下がらない
  const des=Math.max(Math.min(clamp(.42*rm,...aiGun()),rm*.8),keep)+(T.K&&T.K.gi?25:0),k=clamp((d-des)/22,-1,1);tan(U.orbit,1-Math.abs(k)*.7);rad(k);return M;}
