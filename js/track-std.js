'use strict';
/* ==== 履帯6種類の作り直し（標準・ブルドーザー・油圧ショベル・戦車・鉱山機械・ゴム履帯。2026-12-22） ====
   履板・転輪・誘導輪・上の小さな転輪・起動輪・側面の枠を描く。start.js の前に読む（起動の組み立てで使うため）。
   ・大きさ・位置・数・保存データは今までと同じ（buildUnit は変えていない）。変わるのは形だけ
   ・鉄の履帯3種類（ブルドーザー・ショベル・鉱山）は、履板の裏に2列の鎖があり、転輪は鎖の上を転がり、起動輪の歯は鎖の間にかみ合う
   ・戦車・標準はゴム付きの大きな転輪が、車体の横の壁から出た腕で支えられる。ゴム履帯は2輪ずつの台車
   ・とがった軸（cone）の輪と履板は前のまま（vehicle-late.js・game.js）。枠だけここで描く */
const TSTEEL={dozer:1,excavator:1,mining:1};
const TSC={
  std:{tire:'#24211e',disc:'#7c775c',dish:'#676149',hub:'#8a856c',web:'#4a473a',sp:'#524e48'},
  dozer:{tire:'#5b564c',disc:'#a8842c',dish:'#8c6c22',hub:'#6a655a',web:'#4a3c18',sp:'#66615a'},
  excavator:{tire:'#45444a',disc:'#4c525d',dish:'#3d424b',hub:'#77777c',web:'#2a2a2e',sp:'#58565a'},
  tank:{tire:'#1f1d1b',disc:'#6e7052',dish:'#5a5c42',hub:'#83856a',web:'#3a3c2c',sp:'#58564f'},
  mining:{tire:'#5f5a50',disc:'#a59c80',dish:'#887f66',hub:'#767064',web:'#4e493c',sp:'#69655d'},
  rubber:{tire:'#232120',disc:'#6c6857',dish:'#545041',hub:'#8a8a84',web:'#30302e',sp:'#3a3835'}};
const tsC=()=>TSC[CFG.trk]||TSC.std;
// 鎖の高さ（鉄の履帯だけ）と、鎖・転輪の横の広がり
const tsRh=r=>Math.min(.075,r*.36),tsWb=H=>TSTEEL[CFG.trk]?Math.max(.12,Math.min(H-.11,.16+H*.36)):Math.max(.12,H-.11);
/* 離れて見るとき（TSFAR より遠い）は、ボルトや裏の鎖を省いた軽い形で描く。移動要塞で面の数が1.7倍になったため。履板と輪の1つずつで決める（長い車両は、近くで見ても大半が遠い）。
   相手の車両として写し取るときは、近くで見ることがあるので細かい形のまま（js/vehicle.js の呼ぶ側で決める） */
const TSFAR=11;let TSLOW=false;
// 軽い形を使える履帯か（1本ずつ自由に動かした履帯は、位置が変わるので使わない）
const trkLod=R=>CFG.trk!=='cone'&&!!GM.linkF&&GM.linkF.count>0&&!fpTrackM(R);
const trkFar=(x,y,z)=>{const a=eye[0]-x,b=eye[1]-y,c=eye[2]-z;return a*a+b*b+c*c>TSFAR*TSFAR;};
/* 回転体：A＝[[半径,外への位置,次の点までの色],…]。裏から表へ外側を回る順に書く（へこみも正しい向きになる） */
function tsLat(P,s,A,n,o){o=o||{};if(TSLOW)n=Math.max(8,Math.round(n*.6));const f=[],a0=o.a||0,X=o.x||0,Y=o.y||0,Z=o.z||0,p=(r,w,t)=>[X+Math.cos(t)*r,Y+Math.sin(t)*r,Z+s*w];
  for(let i=0;i<A.length-1;i++){const [r0,w0,c]=A[i],[r1,w1]=A[i+1],l=Math.hypot(r1-r0,w1-w0);if(l<1e-6)continue;const nr=(w1-w0)/l,nw=-(r1-r0)/l;
    for(let k=0;k<n;k++){const t0=a0+k/n*TAU,t1=a0+(k+1)/n*TAU,tm=(t0+t1)/2,rm=(r0+r1)/2,wm=(w0+w1)/2,v=[p(r0,w0,t0),p(r0,w0,t1),p(r1,w1,t1),p(r1,w1,t0)],q=r0<1e-6?[v[0],v[2],v[3]]:r1<1e-6?[v[0],v[1],v[2]]:v;
      const g=polyFace(q,c||'#666',p(rm-nr*.02,wm-nw*.02,tm));g.noInk=true;{const N=t=>[Math.cos(t)*nr,Math.sin(t)*nr,s*nw,...g.c.map(e=>e/255)],a=N(t0),b=N(t1);g.vn=q.length===4?[a,b,b,a]:r0<1e-6?[N(tm),b,a]:[a,b,N(tm)];}f.push(g);}}
  P.push(partOf(f));}
// 輪に並ぶボルト（六角の頭）・丸い穴（縁の輪と暗い底）
const tsBolts=(K,r,w,n,b,c,a)=>{if(TSLOW)return;for(let k=0;k<n;k++){const t=(a||0)+k/n*TAU;K.nut(Math.cos(t)*r,Math.sin(t)*r,w,b,c||(CFG.trk==='excavator'||CFG.trk==='rubber'?'#83838a':'#a19c86'));}};
const tsHoles=(P,s,r,w,n,h,c,a)=>{for(let k=0;k<n;k++){const t=(a||0)+k/n*TAU;if(TSLOW){tsLat(P,s,[[h,w+.003,'#141311'],[0,w+.004]],8,{x:Math.cos(t)*r,y:Math.sin(t)*r,a:t});continue;}tsLat(P,s,[[h*1.22,w-.006,c],[h*1.22,w+.012,c],[h,w+.012,'#141311'],[h,w+.002,'#141311'],[0,w+.002]],10,{x:Math.cos(t)*r,y:Math.sin(t)*r,a:t});}};
// 面の道具：x＝外へ（s の向き）、y＝上、z＝前後
const tsKit=(P,s)=>enKit(P,p=>[p[2],p[1],s*p[0]]);
/* ---- 転輪 ---- */
// ゴム付きの輪（標準・戦車・ゴム履帯）。wa〜wb の2枚。st＝std・tire・holed・small
function tsRub(P,s,R,wa,wb,st,C){const K=tsKit(P,s),w=wb-wa,g=Math.min(.045,R*.13),e=Math.min(.018,w*.12),tk=st==='tire'?R*.2:st==='small'?R*.1:R*.15,q=R-tk,n=st==='small'?18:24,d=Math.min(.05,w*.3);
  // 内側の輪は、外から見える所だけ
  tsLat(P,s,[[0,-wb,C.dish],[q,-wb,C.tire],[R-g*.5,-wb,C.tire],[R,-wb+e,C.tire],[R,-wa-e,C.tire],[R-g*.5,-wa,C.tire],[q,-wa,C.web],[q*.9,-wa-.02,C.web],[0,-wa-.02]],n);
  tsLat(P,s,[[0,-wa-.02,C.hub],[R*.24,-wa-.02,C.hub],[R*.24,wa+.02,C.hub],[0,wa+.02]],10);
  // 外側の輪：ゴム・鉄の縁・へこんだ皿・ふくらんだ軸
  tsLat(P,s,[[q*.9,wa,C.web],[q,wa,C.tire],[R-g*.5,wa,C.tire],[R,wa+e,C.tire],[R,wb-e,C.tire],[R-g*.5,wb,C.tire],[q+.004,wb,C.hub],[q,wb+.008,C.hub],[q-.024,wb+.008,C.disc],[q*.86,wb-d,C.disc],[R*.45,wb-d,C.disc],[R*.36,wb-d*.3,C.dish],[R*.29,wb+.004,C.hub],[R*.27,wb+.022,C.hub],[R*.17,wb+.03,C.dish],[R*.15,wb+.055,C.dish],[0,wb+.06]],n);
  const wd=wb-d;tsBolts(K,R*.225,wb+.026,8,R*.028);
  if(st==='tire'){for(let k=0;k<10;k++){const t=k/10*TAU,c=Math.cos(t),z=Math.sin(t);K.rings([[.4,.022],[.72,.012]].map(([r,h])=>{const u=q*r/.86*.99,x=r<.5?wb-d*.35:wb-d*.55;return[[wd-.01,c*u-z*h,z*u+c*h],[x,c*u-z*h*.5,z*u+c*h*.5],[x,c*u+z*h*.5,z*u-c*h*.5],[wd-.01,c*u+z*h,z*u-c*h]];}),C.disc);}tsBolts(K,q*.95,wb+.004,20,R*.022,C.dish);}
  else tsHoles(P,s,q*.68,wd,st==='small'?5:6,st==='holed'?R*.15:R*.1,C.dish,.26);}
// 鎖の上を転がる鉄の輪：両はしのつばと、鎖に乗る低い胴
function tsRoll(P,s,R,wb,C,big){const K=tsKit(P,s),h=tsRh(R),t=R-h,F=Math.min(.045,wb*.2),n=big?28:20,m=wb*.34;
  tsLat(P,s,[[0,-wb-.012,C.hub],[t*.5,-wb-.012,C.hub],[t*.55,-wb,C.dish],[R-.012,-wb,C.tire],[R-.006,-wb+F*.5,C.tire],[t+.004,-wb+F,C.tire],[t,-m,C.disc],[t*.82,-m+.02,C.disc],[t*.82,m-.02,C.disc],[t,m,C.tire],[t+.004,wb-F,C.tire],[R-.006,wb-F*.5,C.tire],[R-.012,wb,C.dish],[t*.88,wb,C.disc],[t*.8,wb-.016,C.disc],[t*.52,wb-.016,C.hub],[t*.48,wb+.014,C.hub],[t*.26,wb+.014,C.dish],[t*.22,wb+.03,C.dish],[0,wb+.03]],n);
  tsBolts(K,t*.38,wb+.012,6,Math.max(.009,t*.055));}
// 鉄の誘導輪：真ん中のつばが鎖の間に入る。皿に補強の骨
function tsIdl(P,s,R,wb,C){const K=tsKit(P,s),h=tsRh(R*.6),t=R-h,g=wb*.36,n=30,d=wb*.55;
  tsLat(P,s,[[0,-wb*.8,C.hub],[t*.3,-wb*.8,C.disc],[t*.34,-d,C.disc],[t*.84,-d,C.disc],[t*.88,-wb+.01,C.tire],[t,-wb+.01,C.tire],[t,-g,C.tire],[R-.004,-g+.02,C.tire],[R-.004,g-.02,C.tire],[t,g,C.tire],[t,wb-.01,C.tire],[t-.03,wb-.01,C.disc],[t*.82,d,C.disc],[t*.36,d,C.disc],[t*.32,wb*.9,C.hub],[t*.2,wb*.9,C.dish],[t*.17,wb+.02,C.dish],[0,wb+.02]],n);
  for(let k=0;k<5;k++){const a=k/5*TAU,c=Math.cos(a),z=Math.sin(a),u=.03;K.rings([[.31,wb*.86],[.83,d+.03]].map(([r,x])=>{const q=t*r;return[[d-.02,c*q-z*u,z*q+c*u],[x,c*q-z*u*.7,z*q+c*u*.7],[x,c*q+z*u*.7,z*q-c*u*.7],[d-.02,c*q+z*u,z*q-c*u]];}),C.disc);}
  tsHoles(P,s,t*.6,d,5,t*.12,C.dish,TAU/10);tsBolts(K,t*.26,wb*.9,8,.013);}
/* ---- 起動輪 ---- 歯の形は sprocketFaces と同じ（かみ合う位置が変わらない） */
function tsTeeth(P,s,sp,w0,w1,c,hole,Rt){const f=[],nt=sp.nt,hw=Math.PI/nt,Rr=sp.rp-.05;Rt=Rt||sp.rp+.045;const A=[];
  for(let k=0;k<nt;k++){const b=k*2*hw;A.push([Rr*.985,b-hw],[Rr,b-hw*.62],[Rt-.012,b-hw*.32],[Rt,b-hw*.16],[Rt,b+hw*.16],[Rt-.012,b+hw*.32],[Rr,b+hw*.62]);}
  const p=(r,t,w)=>[Math.cos(t)*r,Math.sin(t)*r,s*w];
  for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length],q=[p(...a,w0),p(...b,w0),p(...b,w1),p(...a,w1)],tm=(a[1]+b[1]+(i===A.length-1?TAU:0))/2;
    const e=[q[1][0]-q[0][0],q[1][1]-q[0][1]],l=Math.hypot(...e)||1,m=[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2];f.push(polyFace(q,c,[m[0]-e[1]/l*.02,m[1]+e[0]/l*.02,s*(w0+w1)/2]));}
  // 両面：歯の根元までの輪と、歯1つずつ
  for(const [w,o] of[[w0,-1],[w1,1]]){const ref=[0,0,s*(w-o*.05)];for(let k=0;k<nt;k++){const T=A.slice(k*7,k*7+7).map(a=>p(...a,w)),nx=A[((k+1)*7)%A.length];T.push(p(nx[0],nx[1],w));const i0=p(hole,k*2*hw-hw,w),i1=p(hole,k*2*hw+hw,w);const g=polyFace([i0,T[0],T[1],T[6],T[7],i1],c,ref);g.noInk=true;f.push(g,polyFace(T.slice(1,7),fdLt(c),ref));}}
  P.push(partOf(f));}
const fdLt=c=>shadeHex(c,1.16);
function tsSpr(P,s,sp,H,wb,C){const K=tsKit(P,s),st=TSTEEL[CFG.trk],R=sp.rp-.05;
  if(st){const w=Math.min(.05,wb*.2),e=Math.min(H-.03,wb+.05);tsTeeth(P,s,sp,-w,w,C.sp,R*.6);
    // 歯は扇形の部品をボルトで留める
    const ns=CFG.trk==='mining'?3:5;for(let k=0;k<ns;k++){const t=(k+.5)/ns*TAU,c=Math.cos(t),z=Math.sin(t);K.rings([.66,.97].map(r=>[[w-.004,c*R*r-z*.006,z*R*r+c*.006],[w+.003,c*R*r-z*.006,z*R*r+c*.006],[w+.003,c*R*r+z*.006,z*R*r-c*.006],[w-.004,c*R*r+z*.006,z*R*r-c*.006]]),'#1c1a18');}
    tsBolts(K,R*.82,w,ns*4,.016);
    // 終わりの減速機の丸いふた
    tsLat(P,s,[[0,-wb,C.dish],[R*.7,-wb,C.disc],[R*.7,-w,C.disc],[R*.72,-w,C.disc],[R*.72,w+.006,C.disc],[R*.66,w+.022,C.disc],[R*.6,w+.03,C.disc],[R*.55,e-.05,C.dish],[R*.5,e-.03,C.disc],[R*.36,e-.02,C.hub],[R*.33,e,C.hub],[R*.13,e,C.dish],[R*.1,e+.02,C.dish],[0,e+.02]],26);
    tsBolts(K,R*.69,w+.012,14,.012);tsBolts(K,R*.435,e-.026,10,.014);tsBolts(K,R*.24,e-.002,6,.012);
    for(let k=0;k<6;k++){const t=k/6*TAU+.2,c=Math.cos(t),z=Math.sin(t);K.rings([[.4,e-.022],[.62,w+.04]].map(([r,x])=>[[x-.03,c*R*r-z*.02,z*R*r+c*.02],[x+.012,c*R*r-z*.012,z*R*r+c*.012],[x+.012,c*R*r+z*.012,z*R*r-c*.012],[x-.03,c*R*r+z*.02,z*R*r-c*.02]]),C.disc);}return;}
  // 2枚の歯の輪と、間の太い胴
  const a=H*.44,b=H*.61,e=Math.min(H+.05,b+.1);tsTeeth(P,s,sp,-b,-a,C.sp,R*.5);tsTeeth(P,s,sp,a,b,C.sp,R*.5);
  tsLat(P,s,[[0,-b-.01,C.dish],[R*.62,-b-.01,C.dish],[R*.62,-a+.01,C.disc],[R*.74,-a+.03,C.disc],[R*.74,a-.03,C.disc],[R*.62,a-.01,C.dish],[R*.62,b+.004,C.disc],[R*.8,b+.004,C.disc],[R*.8,b+.018,C.disc],[R*.7,b+.022,C.disc],[R*.6,b-.01,C.dish],[R*.44,b-.01,C.hub],[R*.38,e-.02,C.hub],[R*.34,e,C.hub],[R*.14,e,C.dish],[R*.12,e+.02,C.dish],[0,e+.02]],24);
  tsBolts(K,R*.75,b+.018,CFG.trk==='tank'?13:10,.016);tsHoles(P,s,R*.52,b-.01,CFG.trk==='rubber'?8:6,R*.06,C.dish,.1);tsBolts(K,R*.25,e-.002,8,.013);}
{const _b=buildRunningGear;buildRunningGear=function(){const U=TK.units[0],ty=CFG.trk||'std';if(!U||ty==='cone'||!TSC[ty])return _b.apply(this,arguments);
  const H=CFG.tw/2,C=tsC(),wb=tsWb(H),wa=Math.min(.07,wb*.4),steel=TSTEEL[ty],up=(n,s,P,ink)=>{const k=n+(TSLOW?'F':'')+s;GM[k]=fillMesh(GM[k]||mkMesh(),P,{ink});};
  const st=ty==='tank'?'tire':ty==='rubber'?'holed':CFG.wheel==='tire'||CFG.wheel==='holed'||CFG.wheel==='small'?CFG.wheel:'std';
  for(const lo of[0,1])for(const s0 of[-1,1]){TSLOW=!!lo;const s=s0;let P=[];if(steel)tsRoll(P,s,U.wheels[0].r,wb,C);else tsRub(P,s,U.wheels[0].r,wa,wb,st,C);up('wheel',s,P,.3);
    P=[];if(steel)tsIdl(P,s,U.idl.r,wb,C);else tsRub(P,s,U.idl.r,wa,wb-.01,ty==='tank'?'tire':'holed',ty==='rubber'?C:Object.assign({},C,{tire:'#4e4a42'}));up('idler',s,P,.3);
    const r=U.rollers[0].r;P=[];if(steel){const h=tsRh(r),t=r-h+.012,w=wb*.8;for(const k of[-1,1])tsLat(P,s*k,[[0,wa-.012,C.dish],[t*.9,wa-.012,C.dish],[r-.006,wa,C.tire],[r-.006,wa+.022,C.tire],[t,wa+.034,C.tire],[t,w,C.disc],[t*.7,w+.004,C.disc],[t*.6,w+.018,C.hub],[0,w+.022]],14);}
    else for(const k of[-1,1])tsLat(P,s*k,[[0,wa,C.dish],[r*.8,wa,C.dish],[r,wa+.014,C.tire],[r,wb-.064,C.tire],[r*.82,wb-.05,C.disc],[r*.72,wb-.066,C.disc],[r*.42,wb-.066,C.hub],[r*.36,wb-.04,C.hub],[0,wb-.036]],14);
    tsLat(P,s,[[0,-wa,C.hub],[r*.32,-wa,C.hub],[r*.32,wa,C.hub],[0,wa]],8);up('roller',s,P,.28);
    P=[];tsSpr(P,s,U.spr,H,wb,C);up('spr',s,P,.3);}TSLOW=false;
  buildInner();GM.inner=fillMesh(GM.inner||mkMesh(),[partOf(TK.inner.all)],{ink:.3});innerRowMeshes();GM.innerF=GM.innerF||[];TK.rows.forEach((R,k)=>{GM.innerF[k]=fillMesh(GM.innerF[k]||mkMesh(),[partOf(trkFrameLow(R))],{ink:.3});});buildLinkMesh();};}
/* ---- 履板 ---- t＝進む向き（1枚の長さ pt）、n＝外（地面）へ、z＝横。lk：1＝さびの出る板、2＝すれて光る爪、0＝そのまま */
{const _b=buildLinkMesh;buildLinkMesh=function(){const ty=CFG.trk||'std';if(ty==='cone'||!TSC[ty])return _b.apply(this,arguments);
  for(const low of[0,1]){const pt=TK.p,th=TK.th,gh=TK.gh,hw=CFG.tw/2-.01,ni=-th/2,no=th/2,P=[],K=enKit(P,p=>p),U=TK.units[0],D=(k,f)=>{const n=P.length;f();for(let i=n;i<P.length;i++)P[i].lk=k;};
  if(low)K.tube=()=>{};const pr=(A,z0,z1,c)=>{if(low&&A.length>4){const k=A.map(p=>p[0]),q=A.map(p=>p[1]),a=Math.min(...k),b=Math.max(...k),d=Math.min(...q),e=Math.max(...q);A=[[a,d],[b,d],[b,e],[a,e]];}K.loftZ([[z0,A.map(p=>[p[0]*pt,p[1]])],[z1,A.map(p=>[p[0]*pt,p[1]])]],c);};
  // はしが斜めに落ちる爪：t0〜t1、高さ h
  const lug=(t0,t1,h,z0,z1,c,b,e)=>{b=b==null?.22:b;e=e||.03;const m=(t0+t1)/2;if(low){pr([[t0,no-.004],[m+(t0-m)*(1-b*2),no+h],[m+(t1-m)*(1-b*2),no+h],[t1,no-.004]],z0+e*.5,z1-e*.5,c);return;}const g=k=>[[t0,no-.004],[m+(t0-m)*(1-b*2),no+h*k],[m+(t1-m)*(1-b*2),no+h*k],[t1,no-.004]].map(p=>[p[0]*pt,p[1]]);K.loftZ([[z0,g(.35)],[z0+e,g(1)],[z1-e,g(1)],[z1,g(.35)]],c);};
  // ボルトの頭（裏は描かない）
  const nut=(t,z,n,r,c)=>{if(low)return;const f=[],v=[...Array(5)].map((_,k)=>[t*pt+Math.cos(k*1.2566)*r,Math.sin(k*1.2566)*r+z]),h=r*.8;for(let k=0;k<5;k++){const a=v[k],b=v[(k+1)%5];f.push(polyFace([[a[0],n,a[1]],[b[0],n,b[1]],[b[0],n+h,b[1]],[a[0],n+h,a[1]]],c,[t*pt,n,z]));}f.push(polyFace(v.map(a=>[a[0],n+h,a[1]]),c,[t*pt,n,z]));P.push(partOf(f));};
  // 案内の角：先の細い歯
  const horn=(z,w,h,l,c,lean)=>{if(low){const a=[-l*pt,ni+.006,z],b=[l*pt,ni+.006,z],d=[l*.5*pt,ni-h,z],e=[-l*.5*pt,ni-h,z];P.push(partOf([[a,b,d,e]].flatMap(v=>[1,-1].map(q=>polyFace(v.map(p=>[p[0],p[1],p[2]+q*w*.8]),c,[0,ni,z])))));return;}const g=(k,q)=>[[-l*k*pt,q,z-w*k+(lean||0)*(1-k)],[l*k*pt,q,z-w*k+(lean||0)*(1-k)],[l*k*pt,q,z+w*k+(lean||0)*(1-k)],[-l*k*pt,q,z+w*k+(lean||0)*(1-k)]];K.rings([g(1,ni+.006),g(.5,ni-h)],c);};
  // 裏の鎖：前後で重なる2列のリンク、間の筒、外へ出るピン
  const chain=(c,c2,k)=>{if(low){const h=tsRh(U?U.wheels[0].r:.2),w=tsWb(CFG.tw/2);D(0,()=>{for(const q of[-1,1])pr([[-.5,ni-h],[.5,ni-h],[.5,ni],[-.5,ni]],q*w*.62-w*.12,q*w*.62+w*.12,c);});return;}const R=U?U.wheels[0].r:.2,h=tsRh(R),wb=tsWb(CFG.tw/2),F=Math.min(.045,wb*.2),zc=(wb*.34+wb-F)/2,w=Math.max(.018,(wb-F-wb*.34)*.32)*(k||1);
    D(0,()=>{for(const s of[-1,1])pr([[-.62,ni-h*.3],[-.5,ni-h*.85],[-.3,ni-h],[.3,ni-h],[.5,ni-h*.85],[.62,ni-h*.3],[.5,ni+.004],[-.5,ni+.004]],s*zc-w,s*zc+w,c);K.tube([.5*pt,ni-h*.5,-zc-w-.012],[.5*pt,ni-h*.5,zc+w+.012],h*.3,c2,6);});};
  const G='#948c7c',PL='#504a43',HN='#625b51',PN_='#37332e';
  if(ty==='dozer'){D(1,()=>pr([[-.5,-th*.42],[.36,-th*.5],[.5,-th*.1],[.5,th*.42],[-.4,th*.5],[-.5,th*.2]],-hw,hw,PL));
    D(2,()=>lug(-.12,.16,gh*1.9,-hw+.012,hw-.012,G,.2));D(1,()=>lug(-.47,-.36,gh*.45,-hw+.02,hw-.02,'#5e574e',.1));
    D(0,()=>{for(const z of[-1,1])for(const t of[-.26,.32])nut(t,z*hw*.4,no,.021,'#7d766a');});chain('#6a6257',PN_);}
  else if(ty==='excavator'){D(1,()=>pr([[-.5,-th*.4],[.38,-th*.5],[.5,-th*.1],[.5,th*.5],[-.42,th*.5],[-.5,th*.2]],-hw,hw,'#4a474a'));
    D(2,()=>{for(const [t,h] of[[-.36,.75],[-.03,1.05],[.33,.75]])lug(t-.085,t+.085,gh*h,-hw+.016,hw-.016,'#8b877f',.24,.024);});
    D(0,()=>{for(const z of[-1,1])for(const t of[-.2,.15])nut(t,z*hw*.42,no,.018,'#77736c');});chain('#5e5a5a','#302e2e',.9);}
  else if(ty==='mining'){D(1,()=>{pr([[-.46,ni-.028],[.42,ni-.028],[.48,-.2*th],[.48,th*.5],[-.48,th*.5],[-.48,-.2*th]],-hw,hw,'#5f594f');
      // かみ合うちょうつがい：前に3つ、後ろに2つ
      for(const z of low?[]:[-.84,0,.84])pr([[.38,ni-.034],[.6,ni-.034],[.68,-.1*th],[.6,th*.42],[.38,th*.42]],(z-.15)*hw,(z+.15)*hw,'#6d665a');for(const z of low?[]:[-.42,.42])pr([[-.38,ni-.034],[-.6,ni-.034],[-.66,-.1*th],[-.6,th*.42],[-.38,th*.42]],(z-.2)*hw,(z+.2)*hw,'#6d665a');});
    D(2,()=>{for(const s of[-1,1])lug(-.3,-.06,gh*1.35,s>0?.05:-hw+.04,s>0?hw-.04:-.05,'#978e7c',.18,.05);lug(.1,.34,gh*1.35,-hw*.72,hw*.72,'#978e7c',.18,.05);});
    D(0,()=>K.tube([.5*pt,-th*.2,-hw-.02],[.5*pt,-th*.2,hw+.02],.026,PN_,6));chain('#746c60','#3b3731',1.1);}
  else if(ty==='tank'){const RB='#262422';D(1,()=>pr([[-.42,-th*.3],[-.34,-th*.5],[.34,-th*.5],[.42,-th*.3],[.42,th*.24],[-.42,th*.24]],-hw+.05,hw-.05,'#46433c'));
    // 角を落としたゴムの当て板
    if(low)D(0,()=>{pr([[-.36,th*.2],[-.3,no+.026],[.3,no+.026],[.36,th*.2]],-hw+.065,hw-.065,RB);for(const s of[-1,1])pr([[.2,-th*.5],[.8,-th*.5],[.8,th*.34],[.2,th*.34]],s*hw-.03,s*hw+.022,'#756f62');horn(0,.05,.13,.26,'#7a7466');});
    else D(0,()=>{for(const s of[-1,1]){const a=.05,b=hw-.065,q=(k,n)=>[[-.36,a+.03],[-.3,a],[.3,a],[.36,a+.03],[.36,b-.03],[.3,b],[-.3,b],[-.36,b-.03]].map(([t,z])=>[t*k*pt,n,s*((a+b)/2+(z-(a+b)/2)*(k+.02))]);K.rings([q(1,th*.2),q(1,no+.008),q(.88,no+.026)],RB);}
      // 2本のピン・両はしの連結の金具・真ん中の金具と2枚の角
      for(const t of[.32,.68])K.tube([t*pt,-th*.08,-hw-.012],[t*pt,-th*.08,hw+.012],.017,'#5a564c',6);
      for(const s of[-1,1])pr([[.2,-th*.12],[.28,-th*.5],[.72,-th*.5],[.8,-th*.12],[.72,th*.34],[.28,th*.34]],s*hw-.03,s*hw+.022,'#756f62');
      pr([[.22,-th*.5],[.78,-th*.5],[.74,th*.36],[.26,th*.36]],-.034,.034,'#6b6559');for(const s of[-1,1])horn(s*.034,.014,.13,.26,'#7a7466',-s*.006);});}
  else if(ty==='rubber'){D(0,()=>{pr([[-.5,-th*.5],[.5,-th*.5],[.5,th*.5],[-.5,th*.5]],-hw,hw,'#2a2725');
      // 山形の突起：真ん中から後ろへ流れる
      for(const s of[-1,1]){const h=gh*1.5,o=s>0?0:.5,L=(z,t,w,k)=>[[(t-w)*pt,no-.004,s*z],[(t-w*.62)*pt,no+h*k,s*z],[(t+w*.62)*pt,no+h*k,s*z],[(t+w)*pt,no-.004,s*z]];K.rings([L(.03,-.26+o*.3,.17,.9),L(hw*.55,.02+o*.3,.19,1),L(hw-.035,.12+o*.3,.2,1),L(hw-.004,.12+o*.3,.18,.3)],'#36322e');}
      pr([[-.5,-th*.5-.012],[.5,-th*.5-.012],[.5,-th*.4],[-.5,-th*.4]],-.062,.062,'#201e1c');horn(-.0,.032,.1,.22,'#5a564e');
      for(const s of[-1,1])pr([[-.12,-th*.25],[.12,-th*.25],[.12,th*.25],[-.12,th*.25]],s*hw-.004,s*hw+.01,'#3b3733');});}
  else{D(1,()=>{pr([[-.47,-th*.36],[-.4,-th*.5],[.4,-th*.5],[.47,-th*.3],[.47,th*.4],[-.47,th*.4]],-hw,hw,PL);
      for(const s of[-1,1]){pr([[-.44,th*.38],[.44,th*.38],[.4,no+.012],[-.4,no+.012]],s*hw*.94-.022,s*hw*.94+.022,'#5b544b');}});
    D(2,()=>{lug(-.15,.13,gh*1.25,-hw+.045,hw-.045,G,.2);});
    D(1,()=>{for(const z of low?[]:[-.72,.08,.76])pr([[.36,-th*.5],[.58,-th*.5],[.66,0],[.58,th*.44],[.36,th*.44]],(z-.14)*hw,(z+.14)*hw,'#5e574d');for(const z of low?[]:[-.32,.42])pr([[-.36,-th*.5],[-.56,-th*.5],[-.62,0],[-.56,th*.44],[-.36,th*.44]],(z-.17)*hw,(z+.17)*hw,'#57514a');});
    D(0,()=>{K.tube([.5*pt,0,-hw-.014],[.5*pt,0,hw+.03],.017,PN_,6);horn(0,.05,.115,.27,HN);});}
  const T=[];for(const p of P)for(const f of p.faces){const c=f.c,n=f.n,v=f.v,q=w=>T.push(w[0],w[1],w[2],n[0],n[1],n[2],c[0]/255,c[1]/255,c[2]/255,p.lk||0);for(let i=1;i+1<v.length;i++){q(v[0]);q(v[i]);q(v[i+1]);}}
  linkUpload(T,low?'linkF':'link');}};}
/* ---- 側面の枠 ---- 灰色すぎる色は塗装が付かないので、ショベルとゴム履帯もわずかに色味を持たせる（geomFromParts の塗り替えの印）
   1本の履帯の1ユニット分。out へ面を足す。
   o＝履帯の真ん中から外への距離（内側の車体の壁は −hw のすぐ外）。yb0・yb1＝壁の下と上（車体への支柱が yb1 から立つので動かさない） */
function trkFrame(out,R,U){const P=[],ty=CFG.trk||'std',C=TSC[ty]?tsC():TSC.std,fr=ty==='excavator'?'#434953':ty==='rubber'?'#504c3f':trk().fr||'#5d5a44',st=ty==='excavator'?'#363b44':ty==='rubber'?'#403d32':trk().st||'#4a4838',s=R.s,hw=(R.tw||CFG.tw)/2,k=hw*2/CFG.tw,wb=tsWb(CFG.tw/2)*k,wa=Math.min(.07,wb/k*.4)*k,Rw=U.rw||CFG.wr;
  const lw=Q=>{if(TSLOW){const t=Q.tube;Q.nut=Q.bolts=Q.rowZ=()=>{};Q.tube=(a,b,r,c,n)=>t(a,b,r,c,Math.min(n||8,8));}return Q;};
  const K=lw(enKit(P,p=>[p[0],p[1],R.zc+s*p[2]])),F=lw(enKit(P,p=>[p[2],p[1],R.zc+s*(p[0]-hw-.03)])),sp=U.spr,id=U.idl,W=U.wheels,w0=W[0],r=w0.r,yb0=w0.y+Rw*.55,yb1=U.top-.12,steel=TSTEEL[ty],dk=shadeHex(st,.72),lt=shadeHex(fr,1.12),x0=id.x+.2,x1=sp.x-Math.min(.25,sp.rp*.5);
  const tb=(x,y,a,b,r,c,n)=>K.tube([x,y,a],[x,y,b],r,c,n||12);
  // 内側の壁：はしを斜めに切った厚い板。区切りごとに、補強の柱・点検ふた・通気の格子・ふくらんだ板
  const wc=steel?dk:shadeHex(fr,.9),cut=Math.min(.3,(yb1-yb0)*.45);K.prof([[x0,yb0+cut*.5],[x0+cut*.6,yb0],[x1-cut*.6,yb0],[x1,yb0+cut*.5],[x1,yb1],[x0,yb1]],-hw-.12,-hw-.03,wc,0,.008);
  {const n=Math.max(1,Math.round((x1-x0)/1.05)),b=(x1-x0)/n,h=yb1-yb0;for(let i=0;i<n;i++){const a=x0+b*i,e=a+b,ya=yb0+h*.3,yc=yb1-Math.min(.07,h*.14);if(i){F.panel(yb0+.012,yb1-.012,a-.022,a+.022,.035,shadeHex(wc,1.12),.008,.01);F.nut(yb1-.05,a,.034,.012);F.nut(yb0+.05,a,.034,.012);}
      if(yc-ya<.09)continue;const m=(i*7+(n>4?1:0))%5,z0=a+b*.14,z1=e-b*.14;if(m===0)F.hatch(ya,yc,z0+b*.1,z1-b*.1,shadeHex(wc,1.08),{t:.02});else if(m===2)F.grille(ya+.03,yc-.03,z0+.05,z1-.05,Math.max(3,Math.round((yc-ya)/.055)),shadeHex(wc,.95),{d:.022,f:.025,m:1});else{F.panel(ya,yc,z0,z1,.014,shadeHex(wc,1.06),.006,.04);F.bolts(ya+.025,yc-.025,z0+.025,z1-.025,.014,.22,.009);}}
    // 上の縁の帯と、下の縁の溶接
    F.panel(yb1-.045,yb1,x0+.01,x1-.01,.028,shadeHex(wc,1.16),.006,.004);F.rowZ(yb1-.022,x0+.06,x1-.06,.026,.26,.01);}
  const at=x=>{const t=(x-id.x)/(sp.x-id.x);return(id.y+id.r)*(1-t)+(sp.y+sp.r)*t;},rr=U.rollers[0].r;
  if(steel||ty==='rubber'){
    // 真ん中の箱形の枠：転輪の上に通り、前後へ細る
    const y0=w0.y+r+.018,room=Math.min(at(x0),at(x1))-rr*2-.05-y0,h=Math.max(.07,Math.min(room,ty==='rubber'?Rw*.42:Rw*.95)),y1=y0+h,bw=ty==='rubber'?wb*.5:wb*.92,a=W[0].x-r*.7,e=W[W.length-1].x+r*.7,sl=ty==='excavator'?bw*.45:.02;
    // 断面は上が細い（泥が落ちる斜めの肩）
    {const sec=(x,q)=>{const b=bw*q,t=y0+h*(q<1?.72:1);return[[x,y0,-b],[x,y0,b],[x,y0+(t-y0)*(ty==='excavator'?.45:.8),b],[x,t,b-sl],[x,t,-b+sl],[x,y0+(t-y0)*(ty==='excavator'?.45:.8),-b]];};K.rings([sec(a-.02,.82),sec(a+h*.6,1),sec(e-h*.6,1),sec(e+.02,.82)],fr);}
    const S=lw(enKit(P,p=>[p[2],p[1],R.zc+s*(bw+p[0])])),hs=h*(ty==='excavator'?.45:.8);
    // 側面：張った当て板・ばねの箱のふた・溶接の筋・つり輪
    if(hs>.05){const L=e-a-h*1.2,n=Math.max(1,Math.round(L/1.3));for(let i=0;i<n;i++){const z=a+h*.6+L*(i+.5)/n,b=L/n;if(hs>.09)S.panel(y0+hs*.16,y0+hs*.84,z-b*.36,z+b*.36,.016,i%3===1?lt:shadeHex(fr,.93),.006,.03);S.bolts(y0+hs*.28,y0+hs*.72,z-b*.33,z+b*.33,.015,.3,.011);
        if(i)S.panel(y0+.004,y0+hs*.98,z-b/2-.016,z-b/2+.016,.026,lt,.006,.006);}
      S.panel(y0-.004,y0+.02,a+h*.4,e-h*.4,.02,shadeHex(fr,.8),.005,.004);}
    for(const x of[a+(e-a)*.3,a+(e-a)*.7]){// 車体の壁へ渡る太いはり
      const q=Math.min(.2,h*.42),m=y0+h*.5;K.loftZ([[-hw-.06,[[x-q*1.5,m-q*.9],[x+q*1.5,m-q*.9],[x+q*1.5,m+q*.9],[x-q*1.5,m+q*.9]]],[-bw+.03,[[x-q,m-q*.7],[x+q,m-q*.7],[x+q,m+q*.7],[x-q,m+q*.7]]]],shadeHex(fr,.86));}
    // 上の小さな転輪の台
    for(const o of U.rollers){const g=wa*.62;K.prof([[o.x-.09,y1-.01],[o.x+.09,y1-.01],[o.x+rr*.4,o.y+rr*.3],[o.x-rr*.4,o.y+rr*.3]],-g,g,shadeHex(fr,.84),0,.004);for(const q of[-1,1])K.cbox(o.x-.12,y1-.012,q>0?g-.004:-bw*.6,o.x+.12,y1+.014,q>0?bw*.6:-g+.004,.005,shadeHex(fr,.8));}
    if(ty==='rubber'){// 2輪ずつの台車：三角の板と太い支点
      for(let i=0;i<W.length;i+=2){const A=W[i],B=W[i+1]||W[i-1],m=(A.x+B.x)/2,g=wa*.7,py=y0+h*.3;if(W[i+1])K.prof([[A.x-r*.3,A.y-r*.22],[A.x+r*.3,A.y-r*.26],[m,A.y+r*.2],[B.x-r*.3,B.y-r*.26],[B.x+r*.3,B.y-r*.22],[B.x+r*.28,B.y+r*.3],[m+r*.42,py],[m-r*.42,py],[A.x-r*.28,A.y+r*.3]],-g,g,lt,.02,.006);else K.prof([[A.x-r*.25,A.y-r*.2],[A.x+r*.25,A.y-r*.2],[A.x+r*.3,py],[A.x-r*.3,py]],-g,g,lt,0,.006);
        if(W[i+1]){tb(m,y0+h*.35,-bw-.03,bw+.03,Math.min(h*.42,.09),C.dish,14);tb(m,y0+h*.35,bw+.028,bw+.044,Math.min(h*.26,.055),C.hub,10);}}}
    else for(let i=0;i<W.length;i++){const w=W[i];// 転輪の軸受け：枠の下の縁から下がる耳とボルト
      for(const q of[-1,1]){const z=q*(wb+.018*k),g=q*(wb+.05*k);K.prof([[w.x-r*.34,w.y-r*.24],[w.x+r*.34,w.y-r*.24],[w.x+r*.42,y0+h*.12],[w.x-r*.42,y0+h*.12]],z,g,shadeHex(fr,q>0?1.02:.8),0,.006);if(q>0){tb(w.x,w.y,g-.004,g+.014,r*.17,C.hub,8);for(const u of[-1,1])tb(w.x+u*r*.25,y0-.012,g-.004,g+.012,r*.06+.003,'#a19c86',6);}}}
    if(steel)for(const q of[-1,1]){const z=q*Math.min(wb-.03*k,bw-.02),g=q*(wb+.052*k);K.prof([[a-.02,y0-.012],[e+.02,y0-.012],[e+.02,y0+.03],[a-.02,y0+.03]],z,g,shadeHex(fr,q>0?.92:.75),0,.006);}
    // 誘導輪の支え：二又の腕と、押す筒・ばね
    {const g=steel?wb+.012*k:wa*.2,t=steel?.04*k:wa*.45,ry=id.r*.26,yy=y0+h*.45;for(const q of steel?[-1,1]:[-1,1]){const z0=q*g,z1=q*(g+t);K.prof([[id.x-ry,id.y-ry*.7],[id.x-ry*.5,id.y-ry],[id.x+ry,id.y-ry],[a+h*.5,Math.max(y0,yy-h*.4)],[a+h*.5,yy+h*.4],[id.x+ry,id.y+ry],[id.x-ry*.5,id.y+ry],[id.x-ry,id.y+ry*.7]],z0,z1,q>0?shadeHex(fr,.95):dk,.02,.006);}
      tb(id.x,id.y,steel?g+t-.004:g,steel?g+t+.022:g+t+.02,ry*.62,C.hub,10);
      if(steel){for(const u of[.8,1.6]){const x=id.x+ry*1.1+u*.07;if(x<a+h*.3)tb(x,id.y+(yy-id.y)*clamp((x-id.x)/(a+h*.5-id.x),0,1),g+t-.004,g+t+.012,.014,'#a19c86',6);}}}
    // 起動輪の支え：内側の太い減速機の箱
    {const y=sp.y,q=sp.rp*.62,z0=-hw-.08,z1=-wb*.55;K.prof([[e-h*.7,y0],[e+.05,y0],[sp.x+q*.3,y-q*.95],[sp.x+q*.9,y-q*.45],[sp.x+q*.95,y+q*.35],[sp.x+q*.4,y+q*.92],[sp.x-q*.4,y+q*.92],[sp.x-q*.95,y+q*.4],[e-h*.7,y1-.01]],z0,z1,shadeHex(fr,.88),.05,.02);tb(sp.x,y,z1-.01,-wb*.3,q*.8,C.dish,18);}
  }else{
    // 腕でつる転輪：回す軸・腕・受けのゴム・緩衝器（前後の2つずつ）
    const n=W.length,zf=-hw-.03,zw=-wb+.01,big=ty==='tank'||ty==='cone';
    W.forEach((w,i)=>{const d=i===n-1?-1:1,l=Math.min(Rw*1.05,.42),px=w.x+d*l,py=Math.max(yb0+.05,w.y+Rw*.42),m=(zf+zw)/2,g=.032;
      tb(px,py,zf-.02,m+g+.018,Rw*.27,C.dish,14);tb(px,py,m+g+.012,m+g+.03,Rw*.16,C.hub,8);
      {const dx=w.x-px,dy=w.y-py,L=Math.hypot(dx,dy),ux=-dy/L,uy=dx/L,a=Rw*.2,b=Rw*.13;K.prof([[px+ux*a,py+uy*a],[w.x+ux*b,w.y+uy*b],[w.x-ux*b,w.y-uy*b],[px-ux*a,py-uy*a]],m-g,m+g,lt,0,.012);tb(w.x,w.y,m-g-.006,zw+.01,Rw*.17,C.hub,10);}
      // 腕の上がりすぎを止める台
      if(yb1-py>.3){F.panel(w.y+r*.62,w.y+r*.62+.07,w.x-.05,w.x+.05,.06,dk,.008,.01);F.panel(w.y+r*.62-.022,w.y+r*.62,w.x-.036,w.x+.036,.055,'#1e1c1a',.006,.008);}
      if(i<2||i>=n-2){const ax=(px+w.x)/2,ay=(py+w.y)/2,tx=clamp(w.x-d*(big?.1:.05),x0+.08,x1-.08),ty_=Math.min(yb1-.09,ay+Rw*1.7);if(ty_-ay>.16){K.hyd([ax,ay,m+.02],[tx,ty_,m-.01],.036,'#3e3c34');tb(tx,ty_,zf-.01,m+.03,.03,C.hub,8);}}});
    // 上の小さな転輪の軸と受け
    for(const o of U.rollers){tb(o.x,o.y,zf-.06,-wa,rr*.26,C.hub,8);const y=clamp(o.y,yb0+.06,yb1-.05);F.panel(y-.055,Math.min(yb1,y+.055),o.x-.075,o.x+.075,.05,lt,.012,.02);F.bolts(y-.036,Math.min(yb1-.018,y+.036),o.x-.055,o.x+.055,.048,1,.009);}
    // 誘導輪：曲がった腕と張りを調節する筒
    {const m=(zf+zw)/2;K.prof([[id.x-.09,id.y-.05],[id.x,id.y-.1],[id.x+.5,id.y-.08],[id.x+.5,id.y+.1],[id.x,id.y+.1],[id.x-.09,id.y+.05]],m-.034,m+.034,lt,.03,.012);tb(id.x,id.y,m,zw+.01,.075,C.hub,12);tb(id.x+.44,id.y+.01,zf-.03,m+.05,.085,C.dish,14);if(x1-x0>1.6)K.hyd([id.x+.14,id.y+.06,m+.03],[id.x+.95,Math.min(yb1-.08,Math.max(yb0+.06,id.y+.2)),m],.04,'#4a483e');}
    // 起動輪：減速機の丸い箱
    tsLat(P,s,[[0,-hw-.14,C.dish],[sp.rp*.82,-hw-.14,C.dish],[sp.rp*.82,-hw-.03,lt],[sp.rp*.76,-hw-.01,lt],[sp.rp*.62,-hw+.0,C.disc],[sp.rp*.55,-hw+.05,C.disc],[sp.rp*.4,-hw+.06,C.hub],[sp.rp*.36,-CFG.tw/2*.6*k,C.hub],[0,-CFG.tw/2*.6*k]],22,{x:sp.x,y:sp.y,z:R.zc});
    {const B=enKit(P,p=>[sp.x+p[2],sp.y+p[1],R.zc+s*(-hw-.012+p[0])]);tsBolts(B,sp.rp*.7,0,14,.014);}
  }
  // 小さい面（ボルト・筒）には輪郭線を付けない：線の数が前の10倍になり、間近で見たときの重さの大半を占めた
  for(const p of P)for(const f of p.faces){const v=f.v,n=v.length;let m=0;if(n>3)for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n];m=Math.max(m,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));}if(m<.12)f.noInk=true;out.push(f);}}
// 枠の軽い形：ボルトを省き、筒の角を減らす。履帯1本ずつ、全体が TSFAR より遠いときに使う
function trkFrameLow(R){const o=[];TSLOW=true;try{for(const U of R.units)trkFrame(o,R,U);}finally{TSLOW=false;}return o.concat(R._st||[]);}
const trkRowFar=(R,k)=>trkLod(R)&&GM.innerF&&GM.innerF[k]&&GM.innerF[k].tri.count>0&&R.units.every(U=>trkFar(clamp(eye[0],U.idl.x,U.spr.x),clamp(eye[1],0,U.top),R.zc));
