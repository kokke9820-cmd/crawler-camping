'use strict';
/* ==== エンジンのタブの場面（作者の指示 2026-12-31「エンジンと電池を置くシーンを、完全に車台だけ映すようにする」「重くならないようなシーンにする」） ====
   ・外観の「エンジン」のタブを開いている間は、車台の骨組みと、エンジン・蓄電池だけを描く。部屋・屋根・武装・装甲・足回り・荷物は描かない。床板も外し、上からエンジンが見えるようにする
   ・履帯のある所は、エンジンを置けないので、色の帯だけで示す
   ・エンジンと蓄電池だけを変えたときは、車両を組み立て直さない（外から見える形は変わらないため）。二輪とバギーは、骨組みがエンジンに合わせて変わるので、いつもどおり組み立てる
   ・弾薬庫の置き場所（js/ammo-ui.js）も、この場面の上で選ぶ
   build-pad.js・ammo-ui.js の後に読む。描く所は js/vehicle.js の drawVehBody の先頭から呼ぶ */
const ENGS={m:null,e:null,k:'',ke:'',vs:null,sg:'',ref:null,skip:0,
  on(){return palTab.ext==='エンジン'&&editMode==='ext'&&mode==='out'&&!DRIVE.on&&!CFG.tb&&!CFG.bldg&&!CB.building&&!THUMBING&&!document.body.classList.contains('titling');},
  // エンジンのほかの中身の印
  sig(){const e=CFG.engines,cl=effClear().toFixed(3)/* 脚の車両は、エンジンの高さで車台の高さが変わる */;CFG.engines=0;try{return snapshot()+FRONT+cl;}finally{CFG.engines=e;}},
  mark(){this.vs=VS;this.sg=this.sig();this.ref=[items,CFG.bk,CFG.bs].map(A=>(A||[]).slice());},
  // 中身の物が、組み立てたときと同じ物か（「戻す」などで別の物に入れ替わったときは、組み立て直す）
  same(){return[items,CFG.bk,CFG.bs].every((A,n)=>{const B=this.ref[n];A=A||[];return A.length===B.length&&A.every((o,i)=>o===B[i]);});},
  fit(){// 形の作り直しは、変わったときだけ
    const cl=effClear(),k=[L,W,FRONT,FY,cl,CFG.frm].join(),E=JSON.stringify(CFG.engines||0)+k;
    if(this.vs!==VS||this.k!==k||!this.m){this.mark();this.k=k;this.ke='';const b=[];
      if(bgOn())bgFrame(b,cl);else if(cyFrame())cyFrameParts0(b,cl);else{lfParts.nd=1;try{lfParts(b,cl);}finally{lfParts.nd=0;}}
      lfTake(b);/* 押す所を調べる見えない面は描かない */if(FRONT<0)mirrorX(b,0);cutApplyHull(b,0,cl);this.m=fillMesh(this.m||mkMesh(),b,{});}
    if(this.ke!==E){this.ke=E;const f=[];engineFaces(f);this.e=fillMesh(this.e||mkMesh(),f.length?[partOf(f)]:[],{});}},
  draw(sky){VT.on=true;VT.bob=0;VT.rx=VT.rz=0;GHOSTA=1;this.fit();const VM=vehMatrix();PERF.cat='車体・部屋';useMain(sky.light,false);drawMesh(this.m,VM);drawMesh(this.e,VM);PERF.cat='乗組員・動く物';drawFloorEdit(VM);GHOSTA=1;PERF.cat='';}};
engSc=ENGS;
{const _p=plY;plY=()=>ENGS.on()?effClear()-.1:_p();}
afterLoad(()=>{const _b=buildVehicle;buildVehicle=function(){
  if(ENGS.on()&&!ltFrame()&&VS&&VS===ENGS.vs&&ENGS.same()&&ENGS.sig()===ENGS.sg){CB.ver++;ENGS.skip++;ENGS.fit();/* 部品一覧と、選んだ印が使う形（FPX.eng）を今の物にする */return;}
  return _b.apply(this,arguments);};});
/* ---- 蓄電池が壊れたら、ためた電気もその分を失う（作者の指示 2026-12-31「一度で失うリスクになる」） ---- */
{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments);if(V)engList().forEach((e,n)=>{if(!ENGINES[e.t].bat)return;const c=V.comps.find(q=>q.key==='e'+n);if(c)c.bcap=batCapOf(e.t);});if(V)V.broom=items.reduce((a,o)=>a+(ITEMS[o.t]&&ITEMS[o.t].bat?PX.refine.bat.cap:0),0);/* 部屋に置いた分。壊れない */return V;};}
{const _r=cbResolve;cbResolve=function(s,hit){const T=s.to,own=T&&T!==CB.opp&&T===CB.me&&!(typeof AR!=='undefined'&&AR.on),B=T&&T.comps?T.comps.filter(c=>c.bcap):[];if(!B.length)return _r.apply(this,arguments);
  const D=T===CB.opp?T.dmg:cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),A=B.filter(c=>!cbBroken(D,c)),c0=own?batCap():0,b0=own?batGet():0,r=_r.apply(this,arguments),X=A.filter(c=>cbBroken(D,c));if(!X.length)return r;
  const lost=X.reduce((a,c)=>a+c.bcap,0);
  if(own){if(c0>0){batSet(b0*Math.max(0,1-lost/c0));toast(`蓄電池が壊れ、ためた電気の${Math.round(Math.min(1,lost/c0)*100)}%を失いました`);}}
  else if(T.bat>0){const all=lost+A.filter(c=>!X.includes(c)).reduce((a,c)=>a+c.bcap,0)+(T.broom||0);T.bat*=Math.max(0,1-lost/all);}
  return r;};}
