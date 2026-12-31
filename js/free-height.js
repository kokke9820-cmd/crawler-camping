/* ==== 車高の制限なし（作者の指示 2026-12-29「作らせた車両に車高や変更の全ての制限をなくす」） ====
   履帯・タイヤ・脚のどれでも、車高を同じボタンで上げ下げする。いちばん低い所は、車台の底が地面に着く 0m。上は HFMAX まで
   ・履帯：CFG.clear が車台の底の高さ。CFG.hfd（車台の底から床までの高さ）があると、履帯の上の高さで止めない。初めて押したときの形のまま上下する
   ・タイヤ：CFG.tires.lift。CFG.hf0 があると、0.15m で止めない
   ・脚：CFG.legs.ch（自動の高さとの差）。足を地面に付けたまま脚が曲がる・伸びる。脚の届かない分は、付け根の柱（rh）が受け持つ
   ボタンを押すまでは、今までの車両の高さも形も変わらない。CFG に入るので、別の車両に替えると消える */
const HFMAX=60,hf2=v=>Math.round(v*100)/100;
{const _lc=legCfg;legCfg=function(){const r=_lc(),g=CFG.legs||{};if(+g.ch)r.ch=clamp(+g.ch,-HFMAX,HFMAX);return r;};}
// 脚を曲げるだけで動かせる範囲（自動の高さとの差）[いちばん下, いちばん上]
function hfBend(G){const [l0,l1,l2]=G.len;
  if(!bipT()){const D=Math.PI/180,A=G.T.ang;return[-HFMAX*3,Math.max(0,G.footY-l2*Math.sin((A[0]+A[1]+A[2])*D)+(l0+l1*.998)*.97)];}
  const lm=G.lm||0,n=G.bang;if(!n)return[0,0];let dm;if(lm){const [b,h]=G.bend,k=2.6/Math.max(Math.abs(b),h),p=bipChain(l0,lm,l1,b*k,h*k)[2];dm=Math.hypot(p[0],p[1]);}else dm=Math.abs(l0-l1)*1.02+.01;
  const X=l0*Math.cos(n[0])+(lm?lm*Math.cos(n[3]):0)+l1*Math.cos(n[1]),V=l2*Math.sin(n[2])-G.footY;
  return[Math.min(0,Math.sqrt(Math.max(0,dm*dm*1.02-X*X-G.spr*G.spr))-V),Math.max(0,G.offMax||0)];}
{const _g=legGeom;legGeom=function(){const G=_g.apply(this,arguments),h=G.c.ch;if(!h)return G;const [a,b]=hfBend(G),e=h-clamp(h,a,b);if(Math.abs(e)>1e-6){G.rh-=e;G.hip+=e;}G.hb=h-e;return G;};}
{const _c=legClear;legClear=function(){const h=(CFG.legs||{}).ch;if(!+h)return _c.apply(this,arguments);const G=legGeom();return Math.max(Math.min(0,GND.lo),(G.under?G.hip+G.drop:G.hip-.5*G.f)+(G.hb||0));};}
const hfAuto=()=>{const g=CFG.legs,h=g.ch;delete g.ch;try{const G=legGeom();return G.under?G.hip+G.drop:G.hip-.5*G.f;}finally{if(h!=null)g.ch=h;}};
// 車高を v（m）にする。null＝自動（最初の高さ）に戻す
function hfSet(v){if(v!=null)v=hf2(clamp(v,0,HFMAX)+gndOff());// 足回りを上下に動かした分（js/ground-gear.js）を足して、車台の底が v になるようにする
  if(legMode()){const g=CFG.legs=Object.assign({on:true},legCfg());if(v==null)delete g.ch;else{const d=v-hfAuto();if(Math.abs(d)<.005)delete g.ch;else g.ch=d;}LEGST.pv=null;return;}
  if(tireMode()){const c=tireCfg();CFG.tires=Object.assign({},CFG.tires,{on:true,lift:0});if(!CFG.hf1)CFG.hf1={lift:c.lift};CFG.hf0=1;const a=tireClear();if(v==null){delete CFG.hf0;CFG.tires.lift=CFG.hf1.lift||0;delete CFG.hf1;}else CFG.tires.lift=r3(v-a);CFG.tires.t=c.t;return;}
  if(v==null){const o=CFG.hf1;delete CFG.hfd;delete CFG.hf1;if(o){CFG.clear=o.clear==null?.5:o.clear;if(o.low)CFG.clearLow=true;else delete CFG.clearLow;}return;}
  if(!CFG.hfd)CFG.hf1={clear:CFG.clear,low:CFG.clearLow};if(!CFG.hfd)CFG.hfd=r3(Math.max(.9,FY-effClear()));CFG.clear=v;}
{const _bp=buildPalette;buildPalette=function(){const r=_bp.apply(this,arguments);hfBind(document);return r;};}
function hfBind(d){d.querySelectorAll('[data-hfs]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}const k=b.dataset.hfs;pushHist();hfSet(k==='a'?null:k[0]==='='?+k.slice(1):effClear()+ +k.slice(1));changed(true);buildPalette();toast(`車高を ${effClear().toFixed(2)}m にしました`);});}
