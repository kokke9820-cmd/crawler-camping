'use strict';
/* 共通（描画・乗組員・運転・都市・依頼・始まり・キー操作・ループ）
   このゲームの JavaScript は js/ の中の7つのファイルに分かれていて、index.html が決まった順に読み込む（順番を変えると動かなくなる）。 */
// 積荷の中身（資源ごと）
/* 前の保存データを、実物に合わせた量に直す（2026-12-24。1度だけ。印は crawlerUnit）：液体と燃料は10分の1、放射性物質は3分の1。値段が同じだけ上がったので、値打ちはほぼ変わらない */
try{if(localStorage.getItem('crawlerUnit')!=='2'){const K={fuel:.1,oil:.1,water:.1,lake:.1,dirty:.1,salt:.1,rad:1/3},rd=v=>Math.round(v*1e4)/1e4,ed=(k,f)=>{const o=JSON.parse(localStorage.getItem(k)||'null');if(o){f(o);localStorage.setItem(k,JSON.stringify(o));}};
  ed('crawlerInv',o=>{if(o.drink==null&&o.water!=null)o.drink=Math.min(56,Math.round(o.water*240)/10);for(const k in K)if(o[k]!=null)o[k]=rd(/^(water|lake|dirty|salt)$/.test(k)?Math.max(Math.min(o[k],.6),o[k]*K[k]):o[k]*K[k]);});
  if(!BUILDMODE){ed('crawlerJobs',o=>{for(const j of o.active||[]){const m=j.type==='supply'?K[j.res]:j.type==='deliver'?{liquid:.1,rad:1/3}[j.size]:0;if(m)j.amt=Math.max(.1,Math.round(j.amt*m*10)/10);}});ed('crawlerEco',o=>{for(const c in o.sold||{})for(const k in o.sold[c])if(K[k])o.sold[c][k][0]*=K[k];});}
  localStorage.setItem('crawlerUnit','2');}}catch(e){}
// 量の書き方：液体と燃料は1kLより少なければL。qtyMin＝これより少ない残りは無いものとする、qtyStep＝1回に売り買いする量
const qtyS=(k,v)=>RES[k].unit==='基'?Math.round(v)+'基':RES[k].unit!=='kL'?Math.round(v*10)/10+RES[k].unit:v<.9995?Math.round(v*1000)+'L':(v<9.95?Math.round(v*100)/100:Math.round(v*10)/10)+'kL',qtyMin=k=>RES[k]&&RES[k].unit==='kL'?.005:.05,qtyStep=k=>RES[k].unit==='kL'?.1:RES[k].st||1;
let INV={};try{INV=JSON.parse(localStorage.getItem('crawlerInv')||'{}')||{};}catch(e){INV={};}
const saveInv=()=>{try{localStorage.setItem('crawlerInv',JSON.stringify(INV));}catch(e){}};
/* ================= カメラと描画 ================= */
let eye=[0,0,0],FW=[0,0,-1],RT=[1,0,0],UP=[0,1,0],focal=800;
function setupCam(){
  // 見上げる向き（pitch がマイナス）：カメラは地面の近くまで下がり、それより先はその場で上を向く
  const up=cam.pitch<0,cp=up?1:Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
  eye=[cam.tx+cam.dist*cp*Math.sin(cam.yaw),cam.ty+cam.dist*sp,cam.tz+cam.dist*cp*Math.cos(cam.yaw)];
  let look=0;if(up){eye[1]=Math.max(eye[1],Math.min(cam.ty,DRIVE.on?1.5:0.6));look=Math.max(0,-cam.pitch-Math.atan2(cam.ty-eye[1],cam.dist));}
  // 運転中に低い角度のとき、カメラが地面にもぐらないよう持ち上げる
  if(DRIVE.on)camClear();
  FW=norm([cam.tx-eye[0],cam.ty-eye[1],cam.tz-eye[2]]);
  if(look>0){const h=Math.hypot(FW[0],FW[2])||1e-6,a=Math.min(1.45,Math.asin(FW[1])+look),k=Math.cos(a)/h;FW=[FW[0]*k,Math.sin(a),FW[2]*k];}
  RT=norm([-FW[2],0,FW[0]]);
  UP=[RT[1]*FW[2]-RT[2]*FW[1],RT[2]*FW[0]-RT[0]*FW[2],RT[0]*FW[1]-RT[1]*FW[0]];
  focal=Math.max(CH,CW*0.62)*(DRIVE.on?TN.camZ:1);
  SCX=UIL.on&&!DRIVE.on&&!(typeof THUMBING!=='undefined'&&THUMBING)&&!document.body.classList.contains('titling')?Math.round(UIL.w/2):0;
}
// 車体の傾き・揺れ
let VT={rx:0,rz:0,bob:0,on:false};
function vtx(p){
  if(!VT.on)return p;
  let x=p[0],y=p[1],z=p[2];
  const cr=Math.cos(VT.rx),sr=Math.sin(VT.rx);let y1=y*cr-z*sr,z1=y*sr+z*cr;
  const cz=Math.cos(VT.rz),sz=Math.sin(VT.rz);let x2=x*cz-y1*sz,y2=x*sz+y1*cz;
  return[x2,y2+VT.bob,z1];
}
const NEAR=0.15;
function camPt(x,y,z){const vx=x-eye[0],vy=y-eye[1],vz=z-eye[2];return[vx*RT[0]+vy*RT[1]+vz*RT[2],vx*UP[0]+vy*UP[1]+vz*UP[2],vx*FW[0]+vy*FW[1]+vz*FW[2]]}
function clipNear(P){
  let out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const ain=a[2]>=NEAR,bin=b[2]>=NEAR;
    if(ain)out.push(a);if(ain!==bin){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR]);}}
  return out;
}
function proj(c){return[CW/2-SCX+c[0]*focal/c[2],CH/2-c[1]*focal/c[2]]}
function projPt(p){const c=camPt(p[0],p[1],p[2]);if(c[2]<NEAR)return null;return proj(c)}

let LIGHT=[1,1,1],HAZE=[220,190,150],FOGON=false,NIGHT=0;
function colStr(c,s,em,fogT){
  let r,g,b;
  if(em){r=c[0];g=c[1];b=c[2];}else{r=c[0]*s*LIGHT[0];g=c[1]*s*LIGHT[1];b=c[2]*s*LIGHT[2];}
  if(fogT>0){r=lerp(r,HAZE[0],fogT);g=lerp(g,HAZE[1],fogT);b=lerp(b,HAZE[2],fogT);}
  return'rgb('+(r>255?255:r|0)+','+(g>255?255:g|0)+','+(b>255?255:b|0)+')';
}
function drawPart(p,tx,isVeh,alpha){
  const bob=isVeh&&VT.on?VT.bob:0;
  let fogT=0;
  if(FOGON&&!isVeh){const d=Math.hypot(p.cx+tx-eye[0],p.cy-eye[1],p.cz-eye[2]);fogT=clamp((d-35)/170,0,0.88);}
  let em=p.em,winCol=null;
  if(p.win){em=NIGHT>0.3;winCol=em?[255,200,120]:null;}
  if(p.glass){em=true;winCol=GLASS;}
  if(alpha!=null)ctx.globalAlpha=alpha;
  for(const f of p.faces){
    const fx=f.fc[0]+tx,fy=f.fc[1]+bob,fz=f.fc[2];
    if((eye[0]-fx)*f.n[0]+(eye[1]-fy)*f.n[1]+(eye[2]-fz)*f.n[2]<=0)continue;
    let C=[];for(const v of f.v){const w=isVeh?vtx(v):v;C.push(camPt(w[0]+tx,w[1],w[2]));}
    let need=false;for(const c of C)if(c[2]<NEAR){need=true;break}
    if(need){C=clipNear(C);if(C.length<3)continue;}
    ctx.beginPath();for(let i=0;i<C.length;i++){const s=proj(C[i]);i?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1]);}ctx.closePath();
    const cs=colStr(winCol||f.c,f.s,em,fogT);ctx.fillStyle=cs;ctx.strokeStyle=cs;ctx.fill();ctx.stroke();
  }
  if(p.lines)drawLines(p,tx,isVeh,bob);
  if(alpha!=null)ctx.globalAlpha=1;
}
function drawLines(p,tx,isVeh,bob){
  for(const g of p.lines){
    if(g.n){const c=g.c;if((eye[0]-c[0]-tx)*g.n[0]+(eye[1]-c[1]-bob)*g.n[1]+(eye[2]-c[2])*g.n[2]<=0)continue;}
    const d=Math.sqrt(dist2(g.c[0]+tx,g.c[1],g.c[2]));ctx.lineWidth=clamp(g.w*focal/Math.max(1,d)/55,0.35,3);ctx.strokeStyle=g.col;ctx.beginPath();
    for(const [a,b] of g.segs){const A=isVeh?vtx(a):a,B=isVeh?vtx(b):b;let ca=camPt(A[0]+tx,A[1],A[2]),cb=camPt(B[0]+tx,B[1],B[2]);
      if(ca[2]<NEAR&&cb[2]<NEAR)continue;if(ca[2]<NEAR||cb[2]<NEAR){const t=(NEAR-ca[2])/(cb[2]-ca[2]);const P=[ca[0]+(cb[0]-ca[0])*t,ca[1]+(cb[1]-ca[1])*t,NEAR];if(ca[2]<NEAR)ca=P;else cb=P;}
      const pa=proj(ca),pb=proj(cb);ctx.moveTo(pa[0],pa[1]);ctx.lineTo(pb[0],pb[1]);}
    ctx.stroke();}
}
let GLASS=[150,180,210];
const dist2=(x,y,z)=>(x-eye[0])**2+(y-eye[1])**2+(z-eye[2])**2;

/* ================= 時間帯 ================= */
const SKYK=[ // 時刻, 天頂, 地平, 地面, 光
  [0,'#0a0e1c','#262438','#2e2630',[0.32,0.36,0.52]],
  [4.8,'#0a0e1c','#262438','#2e2630',[0.32,0.36,0.52]],
  [6.2,'#4a4a78','#f0a070','#9a7058',[1.0,0.8,0.66]],
  [8,'#6f9ac0','#ecd2aa','#c89a6a',[1.0,0.97,0.92]],
  [16.5,'#6f9ac0','#ecd2aa','#c89a6a',[1.0,0.97,0.92]],
  [18.2,'#3e3a6a','#f08a58','#9a6a50',[1.0,0.74,0.58]],
  [19.8,'#0a0e1c','#262438','#2e2630',[0.32,0.36,0.52]],
  [24,'#0a0e1c','#262438','#2e2630',[0.32,0.36,0.52]]];
function skyAt(h){
  for(let k=0;k<SKYK.length-1;k++){const a=SKYK[k],b=SKYK[k+1];if(h>=a[0]&&h<=b[0]){const t=(h-a[0])/(b[0]-a[0]||1);
    return{top:lerp3(hx(a[1]),hx(b[1]),t),hor:lerp3(hx(a[2]),hx(b[2]),t),gnd:lerp3(hx(a[3]),hx(b[3]),t),light:lerp3(a[4],b[4],t)};}}
  return null;
}
const hour=()=>(gameMin/60)%24;
// 昼夜の固定（見た目の明るさだけ。乗組員の一日は時計どおり進む）
const LOCKH=[null,12,18,23],LOCKN=['☀︎🌙 自動','☀︎ 昼で固定','🌇 夕方で固定','🌙 夜で固定'];let dayLock=0;
try{dayLock=+localStorage.getItem('crawlerDayLock')||0}catch(e){}
const visHour=()=>LOCKH[dayLock]!=null?LOCKH[dayLock]:hour();
const rgb=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;

/* ================= 乗組員 ================= */
const crew=[
  {id:0,name:'ミナ',col:'#e0884a'},{id:1,name:'ゴウ',col:'#4a8ae0'},{id:2,name:'テツ',col:'#7ab04a'},{id:3,name:'ユイ',col:'#c06ab0'}];
crew.forEach((c,k)=>Object.assign(c,{px:2+k*1.5,pz:1,wy:0,py:0,pose:'stand',path:[],final:null,after:null,timer:0.5+k*0.4,label:'',res:null,stand:null,phase:Math.random()*6,face:[1,0],headW:null,mv:'walk'}));
const reserved=new Map();
const ELEVY=new Map(); // 昇降機のかごの高さ
function release(cr){if(cr.res){reserved.delete(cr.res);cr.res=null}cr.stand=null;}
const crewLv=cr=>clamp(Math.round(cr.wy/LH),0,NLV-1);
function crewNode(cr){return NID(crewLv(cr),clamp(Math.floor(cr.px),0,L-1),clamp(Math.floor(cr.pz),0,W-1))}
const decN=n=>{const LW=L*W;const k=Math.floor(n/LW),r=n%LW;return[k,r%L,Math.floor(r/L)]};
// 階をまたぐ経路探索。結果は通過点 [x,z,高さ,動き,昇降機id] の列
function bfs3(start,isGoal){
  const T=NLV*L*W,prev=new Int32Array(T).fill(-2),how=new Array(T),q=new Int32Array(T);let h=0,t=0;
  prev[start]=-1;q[t++]=start;if(isGoal(start))return[];
  while(h<t){const cur=q[h++];const [k,i,j]=decN(cur);
    const tryN=(n,lk)=>{if(prev[n]!==-2)return false;prev[n]=cur;how[n]=lk;if(isGoal(n)){return true}q[t++]=n;return false};
    for(const [dx,dz] of DIR4){const ni=i+dx,nj=j+dz;if(!inB(ni,nj))continue;const n=NID(k,ni,nj);if(prev[n]!==-2)continue;
      const g=isGoal(n);if(!g&&!walkable(k,ni,nj))continue;if(!canStep(k,i,j,ni,nj))continue;
      if(tryN(n,null))return mkPath(n,prev,how);}
    const vl=VLINK.get(cur);if(vl)for(const e of vl){if(prev[e.to]!==-2)continue;if(tryN(e.to,e))return mkPath(e.to,prev,how);}
  }
  return null;
}
function mkPath(n,prev,how){
  const chain=[];let x=n;while(prev[x]!==-1){chain.unshift([x,how[x]]);x=prev[x];}
  const wp=[];for(const [nd,lk] of chain){const [k,i,j]=decN(nd);
    if(lk&&lk.kind==='stairs'){lk.via.forEach(v=>wp.push([v[0],v[1],v[2],'walk']));wp.push([i+0.5,j+0.5,k*LH,'walk']);}
    else if(lk&&lk.kind==='lift')wp.push([i+0.5,j+0.5,k*LH,'lift',lk.id]);
    // 外のはしご：前へ出て、はしごの所で上り下りしてから、床へ移る（js/ladder.js。斜めの階段は歩いて上る）
    else if(lk&&lk.kind==='climb'&&lk.via&&lk.via.length){const [p,q,f,st]=lk.via,k0=decN(prev[nd])[0];if(lk.via[4]){for(const v of lk.via[4])wp.push([v[0],v[1],v[2],'walk']);wp.push([i+0.5,j+0.5,k*LH,'walk']);}
      else wp.push([p[0],p[1],k0*LH,'walk'],[q[0],q[1],k*LH,st?'walk':'climb',null,f],[i+0.5,j+0.5,k*LH,'walk']);}
    else if(lk&&lk.kind==='climb')wp.push([i+0.5,j+0.5,k*LH,'climb']);
    else wp.push([i+0.5,j+0.5,k*LH,'walk']);}
  return wp;
}
function standTaken(n,me){for(const c of crew)if(c!==me&&c.stand===n)return true;return false}
function tryUse(cr,it,label,dur){
  const d=ITEMS[it.t],u=d.use;if(!u)return false;
  let si=-1;for(let k=0;k<u.slots.length;k++)if(!reserved.has(it.id+':'+k)){si=k;break}
  if(si<0)return false;
  const st=crewNode(cr);let path,final,py=0,pose,head=null,stand=null;
  if(u.on){
    const s=u.slots[si];const g=l2g(it,s[0],s[1]);const gs=new Set(tilesOf(it).map(([i,j])=>NID(it.lv,i,j)));
    path=bfs3(st,n=>gs.has(n));if(!path)return false;final=g;py=s[2];pose=s[3];
    if(s[4]!=null)head=l2g(it,s[4],s[5]);
    if(path.length&&path[path.length-1][3]==='walk')path.pop();
  }else{
    const set=new Set();tilesOf(it).forEach(([i,j])=>DIR4.forEach(([dx,dz])=>{const a=i+dx,b=j+dz;if(!inB(a,b)||!walkable(it.lv,a,b)||!canStep(it.lv,i,j,a,b))return;const n=NID(it.lv,a,b);if(!standTaken(n,cr))set.add(n)}));
    if(!set.size)return false;path=bfs3(st,n=>set.has(n));if(!path)return false;
    const lw=path.length?path[path.length-1]:null;
    stand=lw?NID(Math.round(lw[2]/LH),Math.floor(lw[0]),Math.floor(lw[1])):st;final=null;pose=u.pose;
  }
  release(cr);cr.res=it.id+':'+si;reserved.set(cr.res,cr.id);cr.stand=stand;
  const ic=l2g(it,d.w/2,d.d/2);
  cr.path=path;cr.final=final;cr.after={pose,py,label,dur,head,faceTo:ic};cr.label='移動中';
  return true;
}
function randomNode(cr,pred){
  const R=Math.random,cand=[];const ck=crewLv(cr);
  for(let tries=0;tries<60&&cand.length<6;tries++){const k=R()<0.6?ck:(R()*NLV)|0;const i=(R()*L)|0,j=(R()*W)|0;if(walkable(k,i,j)&&pred(k,i,j)&&!standTaken(NID(k,i,j),cr))cand.push(NID(k,i,j));}
  return cand;
}
function goNode(cr,cands,label,dur){
  release(cr);
  for(const n of cands){const p=bfs3(crewNode(cr),x=>x===n);if(p){cr.path=p;cr.final=null;cr.stand=n;cr.after={pose:'stand',py:0,label,dur};cr.label='移動中';return true;}}
  return false;
}
function wander(cr,label){
  if(goNode(cr,randomNode(cr,()=>true),label||'休憩中',2+Math.random()*4))return true;
  cr.after=null;cr.path=[];cr.final=null;cr.pose='stand';cr.py=0;cr.label=label||'休憩中';cr.timer=2+Math.random()*3;return false;
}
const byKind=k=>items.filter(o=>{const u=ITEMS[o.t].use;if(!u)return false;
  if(k==='sleep')return u.kind==='sleep';if(k==='sit')return u.kind==='sit';if(k==='cook')return u.kind==='cook';if(k==='look')return u.kind==='look';
  if(k==='wash')return u.kind==='wash';if(k==='work')return u.kind==='work'||o.t==='repair';if(k==='lookout')return o.t==='lookout';return false});
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function nearestFirst(cr,arr){const ck=crewLv(cr);return arr.map(o=>{const t=fp(o);return[o,Math.hypot(o.i+t[0]/2-cr.px,o.j+t[1]/2-cr.pz)+Math.abs(o.lv-ck)*6]}).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
const isNight=()=>{const h=hour();return h>=22||h<6};
const toMorning=()=>{const h=hour();const left=(h>=22?(24-h)+6:6-h);return left*60/(6*(timeScale||1))};
let jpNote=()=>'';// 掲示板の2行目：道のりと走る時間（中身は js/job-paper.js）
let townHold=()=>false; // 街の画面を開いている間は、旅の時刻を止める（中身は js/job-paper.js）
const GAMESPEED=()=>townHold()?0:6*timeScale;
function decide(cr){
  if(battle)return;
  if(driving&&drvMan(cr))for(const dv of drvSeats())if(tryUse(cr,dv,'運転中',9999))return;
  if(isNight()){
    for(const b of nearestFirst(cr,byKind('sleep')))if(tryUse(cr,b,'睡眠中',toMorning()+Math.random()*3))return;
    for(const b of nearestFirst(cr,byKind('sit')))if(tryUse(cr,b,'うたた寝',toMorning()))return;
    release(cr);cr.path=[];cr.final=null;cr.after=null;cr.pose='sleep';cr.py=0.05;cr.headW=null;cr.label='床でごろ寝';cr.timer=toMorning();return;
  }
  // 仕事の持ち場へ（家具があれば）
  if(cr.job&&Math.random()<0.5){const fs=items.filter(o=>JOBS[cr.job].furn.includes(o.t)&&ITEMS[o.t].use);for(const o of shuffle(fs))if(tryUse(cr,o,JOBS[cr.job].doing,(5+Math.random()*8)/Math.sqrt(timeScale||1)))return;}
  if(driving&&!isNight()&&Math.random()<0.4&&cwSit(cr,'操縦室の席に座っている',(8+Math.random()*14)/Math.sqrt(timeScale||1)))return; // 昼に運転している間は、空いた席に座る（js/cab-work.js）
  const h=hour();const meal=(h>=6.5&&h<8)||(h>=11.5&&h<13)||(h>=17.5&&h<19.5);
  const opts=[['cook',meal?7:0.6,'料理中'],['sit',3,'くつろぎ中'],['look',1.5,'植物の世話'],['work',2,'整備中'],['lookout',1,'見張り中'],['wander',1.2,'散歩中'],['outside',1.6,'外の空気'],['wash',h<9||h>20?2.5:0.6,'身支度'],['nap',h>13&&h<15?1.5:0.2,'昼寝中']];
  let sum=0;opts.forEach(o=>sum+=o[1]);let r=Math.random()*sum,pick=opts[0];for(const o of opts){r-=o[1];if(r<=0){pick=o;break}}
  const dur=(4+Math.random()*8)/Math.sqrt(timeScale||1);
  if(pick[0]==='wander'){wander(cr);return}
  if(pick[0]==='outside'){if(goNode(cr,randomNode(cr,(k,i,j)=>isOut(k,i,j)),'外の空気',dur))return;wander(cr);return}
  const kind=pick[0]==='nap'?'sleep':pick[0];
  for(const o of shuffle(byKind(kind)))if(tryUse(cr,o,pick[2],dur))return;
  wander(cr);
}
function redecideAll(){crew.forEach(c=>{release(c);c.timer=0;c.label='…';c.after=null;c.path=[];c.final=null;c.wy=Math.round(c.wy/LH)*LH;if(c.pose==='sleep'||c.pose==='sit'||c.pose==='climb'){c.pose='stand';c.py=0;}});
  if(battle)assignBattle();else crew.forEach(c=>c.timer=Math.random()*0.6);}
// 床が無くなった乗組員を近くの床へ
function rescueCrew(){
  for(const c of crew){const [k,i,j]=decN(crewNode(c));if(walkable(k,i,j))continue;
    let best=null,bd=1e9;for(let kk=0;kk<NLV;kk++)for(let jj=0;jj<W;jj++)for(let ii=0;ii<L;ii++){if(!walkable(kk,ii,jj))continue;const d=Math.hypot(ii-i,jj-j)+Math.abs(kk-k)*4;if(d<bd){bd=d;best=[kk,ii,jj];}}
    if(best){c.wy=best[0]*LH;c.px=best[1]+0.5;c.pz=best[2]+0.5;}}
}
function assignBattle(){
  crew.forEach(release);
  const st=items.filter(o=>ITEMS[o.t].station);const order=['運転','砲手','修理','見張り'];
  st.sort((a,b)=>order.indexOf(ITEMS[a.t].station)-order.indexOf(ITEMS[b.t].station)||(b.id===CKF.id)-(a.id===CKF.id));
  const free=new Set(crew);
  for(const s of st){if(!free.size)break;
    const cand=[...free].sort((a,b)=>(Math.hypot(a.px-s.i,a.pz-s.j)+Math.abs(crewLv(a)-s.lv)*6)-(Math.hypot(b.px-s.i,b.pz-s.j)+Math.abs(crewLv(b)-s.lv)*6));
    for(const c of cand){if(tryUse(c,s,'配置：'+ITEMS[s.t].station,9999)){free.delete(c);break}}}
  for(const c of [...free])if(cwSit(c,'操縦室の席で待機',9999))free.delete(c);
  free.forEach(c=>{c.path=[];c.final=null;c.after=null;c.pose='stand';c.py=0;c.label='待機';c.timer=9999;});
}
function updateCrew(dt){
  for(const cr of crew){
    cr.phase+=dt*(battle?14:8);
    const wp=cr.path.length?cr.path[0]:(cr.final?[cr.final[0],cr.final[1],cr.wy,'walk']:null);
    if(wp){
      const mv=wp[3];cr.headW=null;cr.py=0;
      if(mv==='lift'||mv==='climb'){
        cr.pose=mv==='climb'?'climb':'stand';cr.px+=(wp[0]-cr.px)*Math.min(1,dt*6);cr.pz+=(wp[1]-cr.pz)*Math.min(1,dt*6);
        if(wp[5])cr.face=wp[5];
        const vs=(mv==='lift'?1.6:1.0)*(battle?1.8:1)*dt,dy=wp[2]-cr.wy;
        if(Math.abs(dy)<=vs){cr.wy=wp[2];cr.px=wp[0];cr.pz=wp[1];cr.path.shift();}else cr.wy+=Math.sign(dy)*vs;
        if(mv==='lift')ELEVY.set(wp[4],cr.wy);
        continue;}
      cr.pose='walk';const spd=(battle?3.4:1.5)*dt*crewLow(cr).sp;
      const dx=wp[0]-cr.px,dz=wp[1]-cr.pz,dy=wp[2]-cr.wy,d=Math.hypot(dx,dz,dy);
      if(Math.hypot(dx,dz)>0.001)cr.face=[dx/Math.hypot(dx,dz),dz/Math.hypot(dx,dz)];
      if(d<=spd){cr.px=wp[0];cr.pz=wp[1];cr.wy=wp[2];if(cr.path.length)cr.path.shift();else cr.final=null;}
      else{cr.px+=dx/d*spd;cr.pz+=dz/d*spd;cr.wy+=dy/d*spd;}
      continue;
    }
    if(cr.after){const a=cr.after;cr.after=null;cr.pose=a.pose;cr.py=a.py;cr.label=a.label;cr.timer=a.dur;cr.headW=a.head;
      if(a.faceTo){const dx=a.faceTo[0]-cr.px,dz=a.faceTo[1]-cr.pz,d=Math.hypot(dx,dz);if(d>0.01)cr.face=[dx/d,dz/d];}continue;}
    cr.timer-=dt;
    if(!battle){
      const sleeping=/睡眠|うたた寝|ごろ寝/.test(cr.label);
      if(isNight()&&!sleeping&&!(driving&&drvMan(cr))&&cr.timer>1.5)cr.timer=Math.min(cr.timer,0.3+Math.random()*1.5);
      if(!isNight()&&sleeping)cr.timer=Math.min(cr.timer,Math.random()*2);
    }
    if(cr.timer<=0)decide(cr);
  }
}
function crewParts(cr,out){
  const [wx,wz]=g2w(cr.px,cr.pz);const y0=FY+cr.wy+cr.py;const col=hx(cr.col);const pants='#3a3a44',skin='#e8c4a0',hair='#3a2a20';
  const parts=[];const P=(x0,ya,z0,x1,yb,z1,c)=>parts.push(boxPart(wx+x0,y0+ya,wz+z0,wx+x1,y0+yb,wz+z1,c));
  const fx=cr.face[0],fz=cr.face[1];
  if(cr.pose==='sleep'){
    let hxw,hzw;
    if(cr.headW){const h=g2w(cr.headW[0],cr.headW[1]);hxw=h[0]-wx;hzw=h[1]-wz;}else{hxw=0.45;hzw=0;}
    const hl=Math.hypot(hxw,hzw)||1;const ux=hxw/hl,uz=hzw/hl;
    const bx0=Math.min(-ux*0.55,ux*0.25),bx1=Math.max(-ux*0.55,ux*0.25),bz0=Math.min(-uz*0.55,uz*0.25),bz1=Math.max(-uz*0.55,uz*0.25);
    P(bx0-0.17*Math.abs(uz),0,bz0-0.17*Math.abs(ux),bx1+0.17*Math.abs(uz),0.2,bz1+0.17*Math.abs(ux),cr.col);
    const hcx=ux*0.45,hcz=uz*0.45;P(hcx-0.13,0.02,hcz-0.13,hcx+0.13,0.26,hcz+0.13,skin);P(hcx-0.13+ux*0.05,0.06,hcz-0.13+uz*0.05,hcx+0.13+ux*0.05,0.24,hcz+0.13+uz*0.05,hair);
  }else{
    const sit=cr.pose==='sit';const walk=cr.pose==='walk'||cr.pose==='climb';const sw=walk?Math.sin(cr.phase)*0.12:0;
    const work=cr.pose==='work';const bobY=walk?Math.abs(Math.sin(cr.phase))*0.04:(work?Math.abs(Math.sin(cr.phase*0.5))*0.02:0);
    const legH=sit?0:0.55;
    if(!sit){
      const px=-fz*0.08,pz=fx*0.08;
      P(px-0.06+fx*sw,0,pz-0.06+fz*sw,px+0.06+fx*sw,legH,pz+0.06+fz*sw,pants);
      P(-px-0.06-fx*sw,0,-pz-0.06-fz*sw,-px+0.06-fx*sw,legH,-pz+0.06-fz*sw,pants);
    }else{P(fx*0.1-0.15,-0.02,fz*0.1-0.15,fx*0.1+0.15+fx*0.15,0.1,fz*0.1+0.15+fz*0.15,pants);}
    const tb=legH+bobY;
    P(-0.17,tb,-0.17,0.17,tb+0.5,0.17,cr.col);
    const ax=-fz*0.22,az=fx*0.22,reach=work?0.12+Math.sin(cr.phase*0.7)*0.05:0;
    P(ax-0.05+fx*reach,tb+0.1,az-0.05+fz*reach,ax+0.05+fx*reach,tb+0.46,az+0.05+fz*reach,col.map(v=>v*0.85));
    P(-ax-0.05+fx*reach,tb+0.1,-az-0.05+fz*reach,-ax+0.05+fx*reach,tb+0.46,-az+0.05+fz*reach,col.map(v=>v*0.85));
    P(-0.14,tb+0.52,-0.14,0.14,tb+0.8,0.14,skin);
    P(-0.15-fx*0.03,tb+0.72,-0.15-fz*0.03,0.15-fx*0.03,tb+0.86,0.15-fz*0.03,hair);
  }
  out.push(...parts);
  cr._head=[wx,y0+(cr.pose==='sleep'?0.5:(cr.pose==='sit'?1.05:1.6)),wz];
}
/* ================= 人員：仕事の振り分け・腕前・食料と水・給料・体調と気分 ================= */
// 仕事：furn＝持ち場の家具（あると効き目が大きく、無いと半分）
const JOBS={
  driver:{name:'運転手',furn:['driver',...Object.keys(CKDEF)],eff:'速さ',doing:'運転の準備'},
  gunner:{name:'砲手',furn:['gunner'],eff:'火器の補正',doing:'火器の点検'},
  look:{name:'見張り',furn:['lookout','periscope'],eff:'見つける距離',doing:'見張り中'},
  mech:{name:'整備士',furn:['repair','engine','toolchest','workshop'],eff:'故障の修理（壊れる仕組みは今後）',doing:'整備中'},
  cook:{name:'調理師',furn:['kitchen','stove'],eff:'食事の満足・食料の節約',doing:'料理中'},
  acct:{name:'経理',furn:['desk','safe'],eff:'売り買いの値段',doing:'帳簿つけ'},
  miner:{name:'採掘士',furn:['drill','exbucket','exbreaker','excrusher','exdrill','mineseat'],eff:'採掘の量',doing:'採掘の段取り'},
  crane:{name:'クレーン操作手',furn:['crane','kcrane','tcrane','gcrane','pcrane','dcrane','tower','derrick','aframe','luffer','davit','hoist','craneseat'],eff:'発掘・積み下ろしの速さ',doing:'クレーンの点検'},
  scout:{name:'探査係',furn:['radar','mast','radio','commroom','commseat'],eff:'レーダーの距離',doing:'探査データの整理'},
  farm:{name:'栽培係',furn:['rack'],eff:'水耕栽培の収穫',doing:'植物の世話'},
  doc:{name:'医者',furn:['medbay'],eff:'体調の回復',doing:'診察中'}};
// 新しい持ち場を仕事に結びつける（あると効き目が大きい）
for(const [j,ks] of [['scout',['radarcon','weather','cctv']],['mech',['enginemon','mechbench','garage','welder','compressor','partsshelf']],['acct',['tradeterm']],['farm',['greenhouse']],['miner',['orelab']]])for(const k of ks)if(!JOBS[j].furn.includes(k))JOBS[j].furn.push(k);
const JOBK=Object.keys(JOBS);
RES.food={name:'保存食',tier:0,unit:'食',food:1,col:'#d8a860'};PRICE.food=3;
// 水の種類（作者の指示 2026-12-24）：飲めるのは飲料水だけ。ほかは浄化してから飲む。飲料水だけ数える単位がL、ほかはkL
RES.water.name='ただの水';RES.drink={name:'飲料水',tier:0,unit:'L',food:1,col:'#bfe8ff'};RES.lake={name:'湖の水',tier:0,unit:'kL',liquid:1,col:'#4f8fa0'};RES.dirty={name:'汚れた井戸水',tier:0,unit:'kL',liquid:1,col:'#8a8a4a'};RES.salt={name:'塩湖の水',tier:0,unit:'kL',liquid:1,col:'#c8d0d0'};PRICE.drink=3;RES.mat={name:'建材',tier:0,unit:'t',parts:1,col:'#b89a70'};PRICE.mat=150;/* 荒野の基地に使う（js/base-house.js） */
RES.veg={name:'作物',tier:0,unit:'食',food:1,col:'#7fb050'};RES.meat={name:'生肉',tier:0,unit:'食',food:1,col:'#c0605a'};RES.jerky={name:'干し肉',tier:0,unit:'食',food:1,col:'#8a4a34'};RES.dish={name:'合わせ料理',tier:0,unit:'食',food:1,col:'#e0a050'};RES.shio={name:'塩',tier:0,unit:'kg',food:1,col:'#e8e8e4'};
// インゴット（作者の指示 2026-12-24）：積む場所は鉱石と同じ箱。溶かすと必ず軽くなるので、あふれない
for(const [k,n,c] of [['Iron','鉄インゴット','#9a9ea2'],['Copper','銅インゴット','#d98a55'],['Silver','銀インゴット','#dfe4e6'],['Alloy','合金インゴット','#8ea0ae'],['Rare','レアメタルのインゴット','#b39ccc']])RES['ing'+k]={name:n,tier:9,unit:'t',ing:1,col:c};RES.kara={name:'甲殻パーツ',tier:9,unit:'t',ing:1,only:1,col:'#c98a5a'};RES.slough={name:'脱皮殻',tier:9,unit:'t',ing:1,only:1,col:'#c9b48c'};/* 巨大ムカデの抜け殻（js/mukade-calm.js） */RES.reac={name:'小型核融合炉',tier:9,unit:'基',ing:1,only:1,col:'#7f9aa0'};RES.reacS={name:'超小型核融合炉',tier:9,unit:'基',ing:1,only:1,col:'#7fb0b4'};RES.reacP={name:'核融合炉の部品',tier:9,unit:'t',ing:1,only:1,col:'#a08c78'};/* 遺跡で見つける炉と部品（js/ruin-reac.js）。小型は2026-12-30より前の旅で積んだ物 */for(const[k,n,c]of[['liveTsuchi','生きたツチダマ','#b39448'],['liveKana','生きたカナマル','#8e5a41'],['liveIwa','生きたイワダマ','#77808a']])RES[k]={name:n,tier:9,unit:'t',ing:1,only:1,col:c};/* 生け捕りにしたダンゴムシ（js/dango.js）。鉱石箱に積み、重さで数える */ // 働きは js/food.js、値段は js/price.js
Object.assign(CITYMUL['塩湖のケル'],{food:0.8});Object.assign(CITYMUL['鉄塔市ヴァラ'],{food:1.3});
const CREWCOL=['#e0884a','#4a8ae0','#7ab04a','#c06ab0','#d0b040','#40b0b0','#b05a5a','#8a7ae0','#5ac080','#e06a8a','#a0a0a0','#c08a50'];
const NAMES=['アキ','カイ','ダリア','エン','フェイ','ガロ','ハナ','イオ','ジン','ケイ','ルカ','マオ','ニナ','オルガ','ピコ','リン','サヤ','トーマ','ウル','ヴェラ','ヨナ','ザック','セン','ミロ','ノア'];
// 乗組員の初期値と、歩き回るための値
function crewMotion(c,k){Object.assign(c,{px:clamp(L/2+k*1.2-1.5,0.5,L-0.5),pz:clamp(W/2-0.5+(k%2),0.5,W-0.5),wy:0,py:0,pose:'stand',path:[],final:null,after:null,timer:0.5+k*0.3,label:'',res:null,stand:null,phase:Math.random()*6,face:[1,0],headW:null,mv:'walk'});return c;}
const START_CREW=[['ミナ','driver',40],['ゴウ','mech',38],['テツ','miner',42],['ユイ','cook',36]];
let cvMen=()=>[],cvOut=()=>0/* 名簿をまとめて見ている間の、ほかの車両の人数。寝床の数には入れない */; // 隊のほかの車両に乗っている人（js/convoy.js が入れる）
const crewSave=()=>{try{localStorage.setItem('crawlerCrew',JSON.stringify({v:1,list:crew.concat(cvMen()).map(c=>({id:c.id,cv:c.cv||undefined,cd:c.cv&&c.cd||undefined,name:c.name,col:c.col,look:c.look,hero:c.hero||undefined,job:c.job,best:c.best,xp:c.xp,pay:c.pay,owed:c.owed,health:c.health,mood:c.mood,meal:c.meal,mw:c.mw}))}));}catch(e){}};
(function initCrew(){let d=null;try{d=JSON.parse(localStorage.getItem('crawlerCrew')||'null');}catch(e){}
  if(d&&d.v===1&&d.list&&d.list.length){crew.length=0;d.list.forEach((s,k)=>crew.push(crewMotion(Object.assign({},s),k)));}
  else{crew.forEach((c,k)=>{const s=START_CREW[k]||['?','driver',35];Object.assign(c,{job:s[1],best:s[1],xp:{},pay:s[2],owed:0,health:100,mood:80});});
    if(BUILDMODE)crew.length=1;}   // 自由に車両を作る画面は1人から（作者の希望）
  crew.forEach(c=>{c.xp=c.xp||{};if(c.health==null)c.health=100;if(c.mood==null)c.mood=80;if(c.owed==null)c.owed=0;});})();
// 腕前：得意なら最初から+2。その仕事を3日続けるごとに+1（最大5）
function skillLv(c,job){const x=(c.xp&&c.xp[job])||0;return Math.min(5,(c.best===job?2:0)+Math.floor(x/72));}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
let hasFurn=job=>items.some(o=>JOBS[job].furn.includes(o.t));
function workMul(c){return c.health<20?0:c.health<50?0.7:1;}
function crewEff(c,job){return(0.6+0.2*skillLv(c,job))*(hasFurn(job)?1:0.5)*workMul(c);}
// 仕事ごとの効き目（担当者の合計。上限2.5）
function jobE(job){let e=0;for(const c of crew)if(c.job===job)e+=crewEff(c,job);return Math.min(2.5,e);}
// ---- 食料・水の入れ物 ----
function foodCap(){let n=30+(STATS&&STATS.sto?STATS.sto.f:0);for(const o of items){if(o.t==='fridge')n+=80;else if(o.t==='shelf')n+=50;else if(o.t==='cargo')n+=100;else if(o.t==='crates')n+=30;else if(o.t==='pantry')n+=60;else if(o.t==='freezer')n+=120;else if(o.t==='cooler')n+=20;}return n;}
const waterExtra=()=>CAPX.hull+items.filter(o=>o.t==='tank').length*CAPX.wtank;
// 1人1日：保存食1食分・水0.03kL。栽培棚1つで1日0.6食分（栽培係がいると増える）
// 飲料水：1人1日1.2L（作者の指示 2026-12-24）。入れ物は、もつ日数が前（1日50L）と変わらない大きさ。栽培棚・鶏小屋・温室は、ただの水（なければ湖の水）を使う(kL)
const DRINK_DAY=1.2,WATER_FARM={rack:.002,coop:.002,greenhouse:.005};
const drinkCap=()=>8+items.filter(o=>o.t==='tank').length*48,drinkUse=()=>crew.length*DRINK_DAY,farmUse=()=>items.reduce((a,o)=>a+(WATER_FARM[o.t]||0),0);
const LIFE={t:0,foodDays:0,waterDays:0,msg:''};
// 食べる（js/food.js が、作物・肉・保存食を選んで食べる形に置き換える）。足りたら true
let eatFood=(need,h)=>{const ok=(INV.food||0)>=need;INV.food=Math.max(0,(INV.food||0)-need);return ok;};
function lifeTick(h){if(h<=0||!crew.length)return;{const f=farmUse()*h/24;if(f>0){const k=(INV.water||0)>=f?'water':'lake';if((INV[k]||0)>=f){INV[k]-=f;LIFE.dry=0;}else LIFE.dry=1;}else LIFE.dry=0;}const n=crew.length,cookE=jobE('cook'),docE=jobE('doc');
  const cnt=t=>items.filter(o=>o.t===t).length;
  const fNeed=n*(1-0.12*Math.min(2,cookE))*h/24,wNeed=drinkUse()*h/24;
  const fOk=eatFood(fNeed,h),wOk=(INV.drink||0)>=wNeed;
  INV.drink=Math.max(0,(INV.drink||0)-wNeed);
  const med=items.some(o=>o.t==='medbay')?1.3:1;
  for(const c of crew){let dh=0;if(!fOk)dh-=8;if(!wOk)dh-=15;if(fOk&&wOk)dh+=(4+docE*6)*med;c.health=clamp(c.health+dh*h/24,0,100);
    let dm=0;if(c.owed>c.pay*3)dm-=10;if(!fOk||!wOk)dm-=6;if(fOk&&wOk)dm+=2+cookE*3+Math.min(4,(STATS.cf||0)/6);c.mood=clamp(c.mood+dm*h/24,0,100);
    c.owed+=c.pay*h/24;} // 腕前は仕事を果たすと伸びる（js/econ.js の ecLearn）
  // 気分が0になると、次に都市へ寄ったときに辞めていく
  LIFE.foodDays=(INV.food||0)/Math.max(0.01,n*(1-0.12*Math.min(2,cookE)));LIFE.waterDays=(INV.drink||0)/Math.max(.001,drinkUse());
  LIFE.t+=h;if(LIFE.t>2){LIFE.t=0;crewSave();saveInv();}}
function quitters(){return crew.filter(c=>c.mood<=0.5&&!c.hero);}
function hireCands(city){const day=Math.floor(gameMin/1440);const R=rng((city.name.length*131+day*7919)%2147483646+1);
  const pref={'ハルシャ':['driver','look','cook'],'ドレン交易所':['acct','crane','scout'],'塩湖のケル':['farm','cook','doc'],'鉄塔市ヴァラ':['mech','miner','crane'],'南の検問所':['gunner','look','driver'],'チャルカム':['cook','farm','doc'],'ガルナ':['acct','scout','crane'],'タリアリ':['farm','mech','look'],'クラーゾ':['miner','crane','mech'],'ルーメ':['scout','miner','gunner'],'ルディナ':['farm','cook','doc'],'サッリ':['mech','gunner','look'],'ドゥルガル':['gunner','look','driver'],'ウリガリ':['farm','mech','look'],'カンダラ':['miner','mech','crane'],'ビダラ':['miner','scout','doc']}[city.name]||JOBK;
  const out=[];for(let q=0;q<4;q++){const best=R()<0.7?pref[(R()*pref.length)|0]:JOBK[(R()*JOBK.length)|0];const nm=NAMES[(R()*NAMES.length)|0];
    if(crew.some(c=>c.name===nm)||out.some(o=>o.name===nm))continue;const rare=['doc','acct','scout'].includes(best);out.push({name:nm,best,pay:Math.round(PX.hire.min+R()*PX.hire.add+(rare?PX.hire.rare:0)),key:day+':'+q,town:{'ハルシャ':1,'鉄塔市ヴァラ':2}[city.name]||0});}return out;}
function hireCrew(c){const used=new Set(crew.map(x=>x.col));const col=CREWCOL.find(x=>!used.has(x))||CREWCOL[crew.length%CREWCOL.length];
  const id=crew.reduce((a,x)=>Math.max(a,x.id),-1)+1;const n=crewMotion({id,name:c.name,col,job:c.best,best:c.best,xp:{},pay:c.pay,owed:0,health:100,mood:75,meal:c.meal},crew.length);
  if(c.town)Object.assign(lookOf(n),{town:c.town,hat:0,glove:0,acc:0}); // ハルシャとヴァラで雇う人は、その街の服を着て来る（作者の指示 2026-12-26）
  const walk=[];for(let k=0;k<NLV;k++)for(let j=0;j<W;j++)for(let i=0;i<L;i++)if(walkable(k,i,j))walk.push([k,i,j]);if(walk.length){const w=walk[(Math.random()*walk.length)|0];n.wy=w[0]*LH;n.px=w[1]+0.5;n.pz=w[2]+0.5;}
  crew.push(n);crewSave();}
function dismissCrew(c){release(c);const k=crew.indexOf(c);if(k>=0)crew.splice(k,1);crewSave();}
/* ---- 乗組員の画面（どこでも開ける。雇う・解雇・給料・休むは都市の中だけ） ---- */
(function(){const st=document.createElement('style');st.textContent=`
#crewp{position:fixed;inset:0;z-index:45;display:none;background:rgba(0,0,0,.45);align-items:center;justify-content:center}
#crewp .box{width:min(860px,96vw);max-height:92vh;overflow:auto;background:rgba(24,22,20,.97);border:1px solid var(--bd);border-radius:14px;padding:14px;color:var(--tx);font-size:14px}
#crewp h3{margin:0 0 8px;color:var(--ac);font-size:18px}#crewp table{width:100%;border-collapse:collapse}#crewp td,#crewp th{padding:6px 4px;border-bottom:1px solid rgba(255,220,170,.1);text-align:left;white-space:nowrap}
#crewp th{font-size:12px;color:var(--dim);font-weight:400}#crewp select{font-size:14px;padding:3px 4px}#crewp .bar{display:inline-block;width:54px;height:7px;border-radius:4px;background:rgba(255,255,255,.12);vertical-align:middle;overflow:hidden}#crewp .bar i{display:block;height:100%}
#crewp .sum{display:flex;flex-wrap:wrap;gap:6px 16px;margin:4px 0 10px;color:var(--dim)}#crewp .sum b{color:var(--tx)}#crewp .eff{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:4px 12px;margin-top:10px;font-size:13px}
#crewp .eff div{color:var(--dim)}#crewp .eff b{color:var(--tx)}#crewp .warn2{color:#f08a6a}#crewp .row2{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}#crewp .row2 button{padding:8px 12px}
#crewp .star{color:#ffd060;letter-spacing:-1px}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='crewp';d.innerHTML='<div class="box" id="crewBox"></div>';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d&&!window.__ngLock)closeCrewP();});
  const b=document.createElement('button');b.id='bCrewP';b.title='乗組員';b.textContent='👥';const k=document.getElementById('bKeys');k.parentNode.insertBefore(b,k);b.onclick=()=>openCrewP(null);})();
let CREWP={city:null};
function openCrewP(city){CREWP.city=city;CREWP.tab=0;document.getElementById('crewBox').scrollTop=0;document.getElementById('crewp').style.display='flex';renderCrewP();}
function closeCrewP(){document.getElementById('crewp').style.display='none';crewSave();if(CITYUI&&CITYUI.open)renderCity();}
const effText=job=>{const e=jobE(job);if(!e)return'担当なし';const p=v=>'+'+Math.round(v)+'%';
  return{driver:'速さ '+(Math.round((0.7+0.25*Math.min(1.4,e))*100))+'%',gunner:'火器の補正 '+p(10*e),look:'見つける距離 '+p(30*e),mech:'（今後）',cook:'食料 −'+Math.round(12*Math.min(2,e))+'%・気分↑',acct:'売値 '+p(5*Math.min(2,e))+'・買値 −'+Math.round(4*Math.min(2,e))+'%',
    miner:'採掘量 '+p(25*e),crane:'発掘 '+p(30*e),scout:'レーダー '+p(35*e),farm:'収穫 ×'+(Math.round(Math.max(0.6,e)*10)/10),doc:'回復 '+p(150*e)}[job];};
function renderCrewP(){const city=CREWP.city;const box=document.getElementById('crewBox');const S=STATS;const owed=crew.reduce((a,c)=>a+c.owed,0),pay=crew.reduce((a,c)=>a+c.pay,0);
  document.getElementById('crewp').classList.toggle('ct',!!city);const tab=city?CREWP.tab||0:0,cands=city?hireCands(city).filter(x=>!(CREWP.hired||new Set()).has(x.key)):[],bed=crew.length-cvOut();
  const bar=(n,v,lo,c)=>`<span class="br">${n}<span class="bar"><i style="width:${v}%;background:${v<lo?'#e05a4a':c}"></i></span></span>`,dy=v=>v>99?'足りている':v<1?'1日分もない':'あと約'+Math.floor(v)+'日';
  let h=`<h3>${city?`人員<small>${city.name}</small>`:`乗組員（${crew.length}人）`}</h3>`;if(city)h+=`<div class="tb"><button data-ct="0" aria-pressed="${!tab}">乗っている ${crew.length}</button><button data-ct="1" aria-pressed="${!!tab}">雇える ${cands.length}</button></div>`;
  if(!tab){h+=`<div class="sum"><span>寝床 <b${S.beds<bed?' class="warn2"':''}>${bed}人に${S.beds}</b></span><span>食べ物 <b${foDays()<2?' class="warn2"':''}>${dy(foDays())}</b></span><span>飲料水 <b${(INV.drink||0)<2*drinkUse()?' class="warn2"':''}>${dy((INV.drink||0)/Math.max(.001,drinkUse()))}</b></span>${BUILDMODE?'':'<button data-fd="1">食事</button><button data-w="1">水をくむ・浄化する</button>'}</div>`;
  for(const c of crew){const lv=c.job?skillLv(c,c.job):0,furn=c.job&&!hasFurn(c.job),nx=c.job&&ecNext(c,c.job);
    h+=`<div class="cc"><div class="l"><div class="n"><i style="background:${c.col}"></i><b>${c.name}</b><small>得意：${JOBS[c.best].name}</small></div>${bar('体調',c.health,50,'#6ac06a')}${bar('気分',c.mood,30,'#e0b040')}<small>日給 ${c.pay}Cr${c.owed>=1?`・未払い ${Math.round(c.owed)}Cr`:''}</small>${BUILDMODE?'':mealNote(c).replace('<br>','')}</div>
      <div class="r"><select data-job="${c.id}" aria-label="${c.name}の仕事"><option value="">休み</option>${JOBK.map(k=>`<option value="${k}" ${c.job===k?'selected':''}>${JOBS[k].name}${c.best===k?' ★':''}</option>`).join('')}</select>${c.job?`<small><span class="star">${stars(lv)}</span>${nx?` あと${nx}回`:''}</small>`:''}${furn?'<small class="warn2">持ち場の家具がなく、効き目は半分</small>':''}
      <div><button data-look="${c.id}">見た目</button>${city||BUILDMODE?c.hero&&!BUILDMODE?'':`<button data-fire="${c.id}">${city?'解雇':'外す'}</button>`:''}</div></div></div>`;}
  const no=JOBK.filter(k=>!crew.some(c=>c.job===k));h+=(no.length?`<div class="nj">いない仕事：${no.map(k=>JOBS[k].name).join('・')}</div>`:'')+`<details class="ef"${CREWP.ef?' open':''}><summary>仕事の効き目</summary><div class="eff">${JOBK.filter(k=>!no.includes(k)).map(k=>`<div>${JOBS[k].name}：<b>${effText(k)}</b></div>`).join('')||'<div>仕事に就いている人がいません</div>'}</div></details>`;}
  if(city&&!tab)h+=`<div class="row2"><button id="cpPay" ${owed<1||CR<1?'disabled':''}>給料を払う ${Math.round(Math.min(owed,CR)).toLocaleString()}Cr<small>${owed<1?'未払いはありません':`未払いの合計 ${Math.round(owed).toLocaleString()}Cr`}</small></button><button id="cpRest" ${CR<innCost()?'disabled':''}>宿で休む ${innCost()}Cr<small>8時間・体調が治る</small></button></div>`;
  else if(city){
    const free=S.beds-crew.length+cvOut(),PK=CREWP.pick=new Set([...(CREWP.pick||[])].filter(k=>cands.some(x=>x.key===k))),pc=cands.reduce((a,x)=>a+(PK.has(x.key)?x.pay*2:0),0); // PK＝雇うと選んだ人。「決める」まで、お金は動かない（作者の決定 2026-12-30）
    h+=`<div class="sum"><span>寝床の空き <b${free>0?'':' class="warn2"'}>${Math.max(0,free)}</b></span><span>所持金 <b>${Math.floor(CR).toLocaleString()}Cr</b></span></div>`+
      cands.map(x=>{const on=PK.has(x.key),no=!on&&(free<=PK.size?'寝床が足りない':CR<pc+x.pay*2?'お金が足りない':'');return`<div class="cc"><div class="l"><div class="n"><b>${x.name}</b><small>得意：${JOBS[x.best].name}</small></div><small>日給 ${x.pay}Cr・契約金 ${x.pay*2}Cr</small>${mealNote(x).replace('<br>','')}</div><div class="r"><button data-hire="${x.key}" aria-pressed="${on}" class="${on?'on':''}" ${no?'disabled':''}>${on?'✓ 選択中':no||'選ぶ'}</button></div></div>`;}).join('')+(cands.length?'':'<div class="nj">今日は、雇える人がもういません</div>')+
      (PK.size?`<div class="row2" style="align-items:center;flex-wrap:wrap"><b style="flex:1 1 220px">${PK.size}人　契約金 ${pc.toLocaleString()}Cr → 残り ${Math.floor(CR-pc).toLocaleString()}Cr</b><button id="cpHNo" style="min-height:44px">やめる</button><button id="cpHGo" class="on" style="min-height:44px;min-width:120px" ${CR<pc||free<PK.size?'disabled':''}>雇うと決める</button></div>`:'')+
      `<div style="font-size:12px;color:var(--dim);margin-top:6px">雇うには、空いた寝床が1人に1つ要ります。候補は毎日入れ替わります。食事の条件がかなわないと、気分が下がります。</div>`;}
  else if(BUILDMODE)h+=`<div class="row2"><button id="cpAdd" ${crew.length>=40?'disabled':''}>＋ 1人増やす</button><button id="cpDel" ${crew.length<1?'disabled':''}>− 最後の1人を外す</button></div><div style="font-size:12px;color:var(--dim);margin-top:6px">自由に車両を作る画面では、お金や寝床なしで乗組員を自由に増やしたり減らしたりできます（40人まで）。見た目は「見た目」で変えられます。</div>`;
  else h+='<div style="font-size:12px;color:var(--dim);margin-top:8px">仕事はいつでも振り分けられます。雇う・解雇・給料・休むは、都市の画面の「人員」でできます。</div>';
  h+=`<div class="row2${city?' cpft':''}"><button id="cpClose">${city?'◀ 戻る':'閉じる'}</button></div>`;box.innerHTML=h;
  box.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{CREWP.tab=+b.dataset.ct;renderCrewP();box.scrollTop=0;});{const e=box.querySelector('.ef');if(e)e.ontoggle=()=>{CREWP.ef=e.open;};}
  box.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>openLookEditor(crew.find(x=>x.id==b.dataset.look)));
  box.querySelectorAll('[data-job]').forEach(s=>s.onchange=()=>{const c=crew.find(x=>x.id==s.dataset.job);c.job=s.value||null;crewSave();redecideAll();renderCrewP();});
  box.querySelectorAll('[data-fire]').forEach(b=>b.onclick=()=>{const c=crew.find(x=>x.id==b.dataset.fire);if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='本当に？';return;}
    const p=Math.min(CR,c.owed);CR-=p;dismissCrew(c);saveCr();toast(`${c.name}が車両を降りました${p?'（未払い'+Math.round(p)+'Crを精算）':''}`);calcStats();renderSide();renderCrewP();});
  const q=id=>box.querySelector('#'+id);if(q('cpClose'))q('cpClose').onclick=closeCrewP;
  if(q('cpAdd'))q('cpAdd').onclick=()=>{const nm=NAMES.find(n=>!crew.some(c=>c.name===n))||('乗組員'+(crew.length+1));const best=JOBK[(Math.random()*JOBK.length)|0];
    hireCrew({name:nm,best,pay:35});calcStats();renderSide();toast(`${nm}（${JOBS[best].name}）が乗りました`);renderCrewP();};
  if(q('cpDel'))q('cpDel').onclick=()=>{const c=crew[crew.length-1];if(!c)return;dismissCrew(c);calcStats();renderSide();toast(`${c.name}が降りました`);renderCrewP();};
  if(q('cpPay'))q('cpPay').onclick=()=>{let m=CR;for(const c of crew){const p=Math.min(m,c.owed);m-=p;c.owed-=p;if(p>0)c.mood=Math.min(100,c.mood+20);}CR=m;saveCr();crewSave();renderCrewP();};
  if(q('cpRest'))q('cpRest').onclick=()=>{CR-=innCost();gameMin+=8*60;for(const c of crew){c.health=100;c.mood=Math.min(100,c.mood+25);c.owed+=c.pay/3;}saveCr();crewSave();toast('宿で一晩休みました');renderCrewP();};
  box.querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{const k=b.dataset.hire;if(!CREWP.pick.delete(k))CREWP.pick.add(k);renderCrewP();});
  if(q('cpHNo'))q('cpHNo').onclick=()=>{CREWP.pick.clear();renderCrewP();};
  if(q('cpHGo'))q('cpHGo').onclick=()=>{const X=hireCands(city).filter(x=>CREWP.pick.has(x.key)),pc=X.reduce((a,x)=>a+x.pay*2,0);if(!X.length||CR<pc||STATS.beds-crew.length+cvOut()<X.length)return;CREWP.pick.clear();CR-=pc;for(const x of X){hireCrew(x);(CREWP.hired=CREWP.hired||new Set()).add(x.key);}saveCr();calcStats();renderSide();toast(`${X.map(x=>`${x.name}（${JOBS[x.best].name}）`).join('・')}を雇いました`);renderCrewP();};}
if(INV.food==null)INV.food=20;if(INV.drink==null)INV.drink=Math.min(56,Math.round((INV.water==null?.6:INV.water)*240)/10);/* 前の水は、もつ日数が同じ量の飲料水に */if(INV.water==null)INV.water=0.6;
/* ================= 人物の造形（体・服・顔）と、見た目の編集 ================= */
const LOOKOPT={
  skin:['#f0d0b0','#e8c4a0','#d8a880','#b88860','#8a6040','#6a4830'],
  hair:['#2a2018','#3a2a20','#6a4a2a','#a87840','#d8c080','#8a8a88','#e8e4dc','#a03a2a','#3a5a8a'],
  hairStyle:['短髪','長髪','結び髪','坊主','逆立ち','おかっぱ'],
  top:['#e0884a','#4a8ae0','#7ab04a','#c06ab0','#d0b040','#40b0b0','#b05a5a','#8a7ae0','#5ac080','#e06a8a','#a0a0a0','#c08a50','#4a5a3a','#3a3a44','#e8e4da'],
  topStyle:['上着','つなぎ','ベスト','半袖','長コート'],
  pants:['#3a3a44','#4a4a3a','#5a4a3a','#2a3a5a','#6a6a64','#3a2a20'],
  hat:['なし','帽子','ヘルメット','ゴーグル','ニット帽'],
  beard:['なし','あごひげ','口ひげ'],
  eyes:['ふつう','細目','ぱっちり','めがね'],
  build:['ふつう','小柄','大柄','細身'],
  boots:['作業靴','長靴','運動靴'],glove:['素手','手袋'],acc:['なし','スカーフ','背負い袋','工具ベルト','肩当て','無線機']};
const LOOKN={skin:'肌',hair:'髪の色',hairStyle:'髪型',top:'服の色',topStyle:'服の形',pants:'ズボン',hat:'かぶり物',beard:'ひげ',eyes:'目',build:'体つき',boots:'靴',glove:'手',acc:'持ち物'};
function randomLook(seed,col){const R=rng(seed*7919+13);const pick=a=>(R()*a.length)|0;const ti=LOOKOPT.top.indexOf(col);
  return{skin:pick(LOOKOPT.skin),hair:pick(LOOKOPT.hair.slice(0,6)),hairStyle:pick(LOOKOPT.hairStyle),top:ti>=0?ti:pick(LOOKOPT.top),topStyle:pick(LOOKOPT.topStyle),pants:pick(LOOKOPT.pants),hat:R()<0.5?0:1+pick(LOOKOPT.hat.slice(1)),beard:R()<0.7?0:1+((R()*2)|0),eyes:pick(LOOKOPT.eyes),build:R()<0.5?0:pick(LOOKOPT.build),boots:R()<0.6?0:pick(LOOKOPT.boots),glove:R()<0.6?0:1,acc:R()<0.4?0:pick(LOOKOPT.acc)};}
function lookOf(cr){if(!cr.look)cr.look=randomLook(cr.id+cr.name.length*31,cr.col);return cr.look;}
function crewParts(cr,out){const L=lookOf(cr);const [wx,wz]=g2w(cr.px,cr.pz);const y0=FY+cr.wy+cr.py;
  const skin=LOOKOPT.skin[L.skin],skd=shadeHex(skin,0.86),hair=LOOKOPT.hair[L.hair],top=LOOKOPT.top[L.top],td=shadeHex(top,0.8),tl=mixHex(top,'#ffffff',0.18),pants=L.topStyle===1?shadeHex(top,0.92):LOOKOPT.pants[L.pants],pd=shadeHex(pants,0.8),shoe='#2a2622';
  const bs=[1,0.92,1.07,1][L.build],bw=[1,0.95,1.15,0.86][L.build];
  const parts=[];const P=(x0,ya,z0,x1,yb,z1,c,o)=>{const p=boxPart(wx+Math.min(x0,x1),y0+ya*bs,wz+Math.min(z0,z1)*bw,wx+Math.max(x0,x1),y0+yb*bs,wz+Math.max(z0,z1)*bw,c,o);parts.push(p);return p;};
  // 靴（作業靴・長靴・運動靴）：底・つま先・ひも。手袋
  const bt=L.boots|0,hand=L.glove?'#3a3226':skin;
  const FOOT=(o,y,s)=>{const sh=bt===2?'#d8d4cc':bt===1?'#2e3a2a':shoe;P(o-0.1,y+0.018,s*0.03,o+0.1,y+0.08,s*0.145,sh);P(o-0.104,y,s*0.028,o+0.106,y+0.02,s*0.147,bt===2?'#f0ece4':'#1a1814');
    if(bt===0){P(o+0.05,y+0.02,s*0.035,o+0.104,y+0.065,s*0.14,shadeHex(sh,1.3));P(o+0.0,y+0.076,s*0.07,o+0.06,y+0.086,s*0.105,'#7a6a50');}
    else if(bt===1){P(o-0.075,y+0.07,s*0.032,o+0.065,y+0.32,s*0.143,sh);P(o-0.078,y+0.3,s*0.03,o+0.068,y+0.33,s*0.145,shadeHex(sh,0.75));}
    else{P(o-0.06,y+0.04,s*0.145,o+0.06,y+0.055,s*0.149,top);P(o+0.0,y+0.076,s*0.07,o+0.06,y+0.084,s*0.105,'#f0ece4');}};
  const fx=cr.face[0],fz=cr.face[1];let ang=Math.atan2(-fz,fx);
  const head=(hx0,hy,lying)=>{// 頭（hx0=前後の中心、hy=あごの高さ）
    if(lying){P(hx0-0.11,hy,-0.1,hx0+0.11,hy+0.2,0.1,skin);P(hx0+0.02,hy,-0.11,hx0+0.13,hy+0.21,0.11,hair);P(hx0-0.06,hy+0.2,-0.07,hx0-0.04,hy+0.205,-0.02,'#2a2018');P(hx0-0.06,hy+0.2,0.02,hx0-0.04,hy+0.205,0.07,'#2a2018');return;}
    P(hx0-0.05,hy-0.06,-0.045,hx0+0.04,hy+0.02,0.045,skd);P(hx0-0.1,hy,-0.1,hx0+0.1,hy+0.23,0.1,skin);
    for(const s of[-1,1])P(hx0-0.03,hy+0.08,s*0.1,hx0+0.02,hy+0.15,s*0.115,skd);
    P(hx0+0.1,hy+0.085,-0.016,hx0+0.125,hy+0.13,0.016,skd);P(hx0+0.1,hy+0.045,-0.035,hx0+0.104,hy+0.058,0.035,'#8a4a40');
    const ey=hy+0.135,e=L.eyes;for(const s of[-1,1]){const z=s*0.05;if(e===1)P(hx0+0.1,ey+0.004,z-0.022,hx0+0.104,ey+0.012,z+0.022,'#1e1814');else{P(hx0+0.1,ey-0.012,z-0.02,hx0+0.104,ey+(e===2?0.026:0.016),z+0.02,'#f4f0e8');P(hx0+0.104,ey-0.008,z-0.009,hx0+0.107,ey+(e===2?0.02:0.012),z+0.009,'#2a2018');}
      P(hx0+0.1,ey+0.03,z-0.026,hx0+0.105,ey+0.04,z+0.026,shadeHex(hair,0.8));
      if(e===3){P(hx0+0.108,ey-0.022,z-0.034,hx0+0.112,ey+0.028,z+0.034,'#8ac8d8',{win:true});P(hx0+0.106,ey+0.026,z-0.036,hx0+0.113,ey+0.032,z+0.036,'#2a2a2a');P(hx0+0.106,ey-0.026,z-0.036,hx0+0.113,ey-0.02,z+0.036,'#2a2a2a');}}
    if(e===3)P(hx0+0.106,ey,-0.016,hx0+0.112,ey+0.006,0.016,'#2a2a2a');
    if(L.beard===1){P(hx0+0.02,hy-0.02,-0.085,hx0+0.108,hy+0.05,0.085,shadeHex(hair,0.9));P(hx0+0.1,hy+0.035,-0.03,hx0+0.11,hy+0.06,0.03,'#8a4a40');}else if(L.beard===2)P(hx0+0.1,hy+0.062,-0.045,hx0+0.112,hy+0.08,0.045,shadeHex(hair,0.9));
    const hs=L.hat===2?3:L.hairStyle,ht=hy+0.23;
    if(hs!==3){P(hx0-0.11,hy+0.17,-0.108,hx0+0.07,ht+0.03,0.108,hair);P(hx0-0.112,hy+0.06,-0.105,hx0-0.05,hy+0.2,0.105,hair);P(hx0+0.06,ht-0.03,-0.1,hx0+0.108,ht+0.02,0.1,hair);
      if(hs===1){P(hx0-0.125,hy-0.2,-0.1,hx0-0.06,hy+0.1,0.1,hair);for(const s of[-1,1])P(hx0-0.08,hy-0.1,s*0.095,hx0+0.0,hy+0.16,s*0.115,hair);}
      if(hs===2){P(hx0-0.19,hy+0.14,-0.045,hx0-0.11,hy+0.23,0.045,hair);P(hx0-0.2,hy-0.02,-0.03,hx0-0.15,hy+0.16,0.03,hair);}
      if(hs===4)for(let k=0;k<4;k++)P(hx0-0.08+k*0.045,ht+0.03,-0.03,hx0-0.05+k*0.045,ht+0.09-Math.abs(k-1.5)*0.012,0.03,hair);
      if(hs===5){for(const s of[-1,1])P(hx0-0.1,hy+0.02,s*0.098,hx0+0.07,hy+0.2,s*0.118,hair);P(hx0+0.07,ht-0.06,-0.1,hx0+0.11,ht-0.02,0.1,hair);}}
    else P(hx0-0.105,hy+0.19,-0.103,hx0+0.06,ht+0.012,0.103,shadeHex(skin,0.92));
    if(L.hat===1){P(hx0-0.115,ht-0.03,-0.112,hx0+0.108,ht+0.06,0.112,td,{top:top});P(hx0+0.1,ht-0.03,-0.09,hx0+0.22,ht-0.012,0.09,shadeHex(top,0.65));P(hx0+0.105,ht,-0.03,hx0+0.11,ht+0.035,0.03,'#e8e4da');}
    else if(L.hat===2){P(hx0-0.125,ht-0.04,-0.122,hx0+0.125,ht+0.07,0.122,'#e2b21e',{top:'#f0c838'});P(hx0-0.15,ht-0.045,-0.14,hx0+0.17,ht-0.028,0.14,'#c89a14');P(hx0-0.1,ht+0.07,-0.02,hx0+0.1,ht+0.09,0.02,'#f0c838');P(hx0+0.12,ht-0.01,-0.03,hx0+0.13,ht+0.03,0.03,'#fff2c0',{em:1,glow:0.3});}
    else if(L.hat===3){P(hx0-0.112,ht-0.075,-0.112,hx0+0.108,ht-0.045,0.112,'#3a2a20');for(const s of[-1,1])P(hx0+0.1,ht-0.085,s*0.05-0.038,hx0+0.125,ht-0.03,s*0.05+0.038,'#e0a030',{win:true});}
    else if(L.hat===4){P(hx0-0.115,ht-0.05,-0.112,hx0+0.11,ht+0.07,0.112,td);P(hx0-0.12,ht-0.05,-0.117,hx0+0.115,ht-0.015,0.117,tl);P(hx0-0.03,ht+0.07,-0.03,hx0+0.03,ht+0.1,0.03,tl);}};
  if(cr.pose==='sleep'){let hxw=0.45,hzw=0;if(cr.headW){const h=g2w(cr.headW[0],cr.headW[1]);hxw=h[0]-wx;hzw=h[1]-wz;}ang=Math.atan2(-hzw,hxw);
    for(const s of[-1,1]){P(-0.85,0.02,s*0.03,-0.42,0.15,s*0.15,pants);P(-0.92,0.02,s*0.04,-0.85,0.2,s*0.14,shoe);P(-0.05,0.02,s*0.19,0.3,0.13,s*0.27,L.topStyle===3?skin:td);}
    P(-0.44,0.02,-0.16,-0.1,0.17,0.16,pants);P(-0.1,0.02,-0.19,0.36,0.2,0.19,top,{top:tl});P(0.36,0.04,-0.05,0.42,0.14,0.05,skd);head(0.53,0.02,true);
    P(-0.8,0.03,-0.24,0.2,0.215,0.24,'#8a9ab0',{top:'#9aaac0'});}
  else{const sit=cr.pose==='sit',walk=cr.pose==='walk'||cr.pose==='climb',work=cr.pose==='work';const sw=walk?Math.sin(cr.phase)*0.14:0;const bob=walk?Math.abs(Math.sin(cr.phase))*0.035:(work?Math.abs(Math.sin(cr.phase*0.5))*0.015:0);
    let tb;// 胴の下端
    if(sit){tb=0.02;for(const s of[-1,1]){P(-0.05,0,s*0.03,0.36,0.13,s*0.15,pants);P(0.28,-0.36,s*0.04,0.4,0.02,s*0.14,pd);FOOT(0.36,-0.42,s);P(0.4,-0.08,s*0.05,0.412,0.04,s*0.13,shadeHex(pd,0.85));}}
    else{tb=0.82+bob;for(const s of[-1,1]){const o=s*sw;P(o*0.5-0.065,0.4,s*0.025,o*0.5+0.075,0.84+bob,s*0.15,pants);P(o-0.055,0.07,s*0.035,o+0.06,0.42,s*0.14,pd);FOOT(o+0.03,0,s);P(o*0.7+0.075,0.4,s*0.05,o*0.7+0.085,0.47,s*0.13,pd);
        P(o+0.06,0.3,s*0.05,o+0.072,0.4,s*0.125,shadeHex(pd,0.85));P(o*0.5-0.035,0.52,s*0.15,o*0.5+0.055,0.66,s*0.162,pd);P(o*0.5-0.035,0.64,s*0.15,o*0.5+0.055,0.67,s*0.165,shadeHex(pd,0.85));}}
    const coat=L.topStyle===4,cov=L.topStyle===1,vest=L.topStyle===2,tee=L.topStyle===3;
    P(-0.1,tb-0.02,-0.165,0.11,tb+0.06,0.165,cov?td:'#3a2a20');if(!cov)P(0.105,tb-0.005,-0.03,0.118,tb+0.045,0.03,'#c8a030');
    P(-0.1,tb+0.05,-0.17,0.11,tb+0.3,0.17,vest?tl:top);P(-0.11,tb+0.28,-0.19,0.12,tb+0.56,0.19,vest?tl:top,{top:vest?tl:tl});
    if(coat){P(-0.115,tb-0.3,-0.18,0.0,tb+0.05,0.18,td);for(const s of[-1,1])P(0.0,tb-0.3,s*0.06,0.115,tb+0.05,s*0.18,td);}
    if(vest){P(-0.118,tb+0.08,-0.178,0.0,tb+0.54,0.178,top);for(const s of[-1,1]){P(0.0,tb+0.08,s*0.06,0.128,tb+0.54,s*0.178,top);P(0.128,tb+0.14,s*0.08,0.14,tb+0.24,s*0.16,td);}}
    else if(cov){P(0.12,tb+0.3,-0.09,0.128,tb+0.44,0.09,td);for(const s of[-1,1])P(-0.02,tb+0.44,s*0.07,0.125,tb+0.565,s*0.11,td);P(0.11,tb+0.06,-0.012,0.122,tb+0.3,0.012,'#c8c8c0');}
    else if(!tee){P(0.115,tb+0.06,-0.035,0.124,tb+0.5,0.035,mixHex(top,'#ffffff',0.5));for(const s of[-1,1]){P(0.118,tb+0.34,s*0.07,0.128,tb+0.43,s*0.15,td);P(0.11,tb+0.47,s*0.03,0.126,tb+0.56,s*0.1,td);}P(0.112,tb+0.07,-0.17,0.12,tb+0.1,0.17,td);}
    else P(0.118,tb+0.36,-0.07,0.123,tb+0.46,0.07,tl);
    // 腕
    const reach=work?0.16+Math.sin(cr.phase*0.7)*0.05:sit?0.1:0;const slv=tee?skin:(vest?tl:td);
    for(const s of[-1,1]){const o=walk?-s*sw*0.8:0;P(o*0.4-0.06,tb+0.28,s*0.19,o*0.4+0.065,tb+0.55,s*0.275,tee?top:slv);
      if(reach){P(0.0,tb+0.2,s*0.195,0.07+reach,tb+0.31,s*0.27,slv);P(0.07+reach,tb+0.2,s*0.2,0.15+reach,tb+0.3,s*0.265,hand);P(0.1+reach,tb+0.29,s*0.205,0.14+reach,tb+0.32,s*0.235,hand);if(!tee)P(0.055+reach,tb+0.195,s*0.19,0.075+reach,tb+0.315,s*0.275,td);}
      else{P(o-0.055,tb+0.02,s*0.195,o+0.055,tb+0.3,s*0.27,slv);P(o-0.045,tb-0.07,s*0.2,o+0.05,tb+0.03,s*0.265,hand);P(o+0.02,tb-0.05,s*0.19,o+0.055,tb+0.0,s*0.205,hand);if(!tee)P(o-0.058,tb+0.015,s*0.192,o+0.058,tb+0.045,s*0.273,td);
        if(L.glove)P(o-0.05,tb+0.0,s*0.197,o+0.055,tb+0.035,s*0.268,'#5a4a36');}
      P(-0.112,tb+0.535,s*0.17,0.122,tb+0.56,s*0.195,td);}
    // 襟・反射帯・持ち物（スカーフ・背負い袋・工具ベルト・肩当て・無線機）
    P(0.04,tb+0.54,-0.1,0.13,tb+0.578,0.1,tee?shadeHex(top,0.85):tl);
    if(cov)P(-0.106,tb+0.18,-0.176,0.116,tb+0.215,0.176,'#e8e0a0');
    {const ac=L.acc|0,sc=mixHex(LOOKOPT.top[(L.top+5)%LOOKOPT.top.length],'#b04a3a',0.3);
     if(ac===1){P(-0.08,tb+0.54,-0.11,0.09,tb+0.61,0.11,sc);P(0.08,tb+0.36,0.03,0.105,tb+0.56,0.085,sc);P(0.085,tb+0.34,0.035,0.1,tb+0.37,0.08,shadeHex(sc,0.8));}
     else if(ac===2){const bp='#5a5a3a';P(-0.25,tb+0.2,-0.13,-0.11,tb+0.52,0.13,bp);P(-0.262,tb+0.42,-0.12,-0.2,tb+0.53,0.12,shadeHex(bp,0.8));P(-0.27,tb+0.24,-0.08,-0.25,tb+0.36,0.08,shadeHex(bp,1.1));
       P(-0.235,tb+0.52,-0.15,-0.13,tb+0.6,0.15,'#8a6a4a');for(const s of[-1,1])P(0.12,tb+0.28,s*0.08,0.13,tb+0.565,s*0.115,'#3a3a2a');}
     else if(ac===3){for(const s of[-1,1]){P(-0.03,tb-0.09,s*0.165,0.08,tb+0.05,s*0.205,'#7a5a3a');P(-0.03,tb+0.02,s*0.163,0.08,tb+0.05,s*0.208,'#5a4028');}
       P(-0.08,tb-0.22,-0.212,-0.06,tb+0.03,-0.19,'#8a6a4a');P(-0.1,tb-0.01,-0.216,-0.03,tb+0.04,-0.186,'#6a6a6a');P(0.05,tb-0.18,0.205,0.065,tb+0.0,0.22,'#c8c8c0');}
     else if(ac===4){for(const s of[-1,1]){P(-0.125,tb+0.5,s*0.14,0.135,tb+0.6,s*0.3,'#5a5a4a');P(-0.128,tb+0.47,s*0.2,0.138,tb+0.52,s*0.305,'#4a4a3c');}}
     else if(ac===5){P(0.12,tb+0.38,-0.16,0.165,tb+0.5,-0.08,'#2a2a2a');P(0.13,tb+0.5,-0.135,0.14,tb+0.72,-0.125,'#1a1a1a');P(0.165,tb+0.46,-0.11,0.168,tb+0.48,-0.095,'#60ff80',{em:1});}}
    if(cr.job==='mech'||cr.job==='miner'||cr.job==='crane'){P(-0.13,tb-0.06,-0.19,-0.09,tb+0.08,-0.05,'#5a4a3a');P(-0.14,tb-0.1,-0.16,-0.1,tb+0.02,-0.13,'#c8c8c0');}
    if(cr.job==='doc')P(0.118,tb+0.38,0.06,0.126,tb+0.46,0.14,'#e8e4da');
    head(0,tb+0.6,false);}
  {const q=crewLow(cr);if(q.th||q.kl!==1||q.dy)crewBend(parts,wx,y0,q);}
  rotParts(parts,wx,wz,ang);out.push(...parts);
  cr._head=[wx,y0+(cr.pose==='sleep'?0.5:(cr.pose==='sit'?1.05:1.7)),wz];}
// 低い部屋の乗組員（作者が3Bを選択）：2.1〜1.5m はかがみ、1.2m ははう。下がった屋根の上では下げて描く
const CRLOW=[null,{th:16,kl:0.96,sp:0.85},{th:34,kl:0.8,sp:0.7},{th:50,kl:0.62,sp:0.55},{th:74,kl:0.5,sp:0.35}];
function crewLow(cr){const k=crewLv(cr),i=Math.floor(cr.px),j=Math.floor(cr.pz);const o={th:0,kl:1,dy:0,sp:1};if(!RHT.some(m=>m.size)&&!bgOn())return o;
  if(isRoom(k,i,j)){const n=rhI(k,i,j);if(n&&cr.pose!=='sleep'&&cr.pose!=='climb'){const c=CRLOW[n];if(cr.pose==='sit'){o.th=[0,0,0,14,38][n];o.dy=-(cr.py||0)*(1-Math.min(1,(RHS[n]-0.05)/2.4));}else{o.th=c.th;o.kl=c.kl;}o.sp=c.sp;}}
  else o.dy=-roofDrop(k,i,j);return o;}
// 腰（0.84m）から上を前へ傾け、脚を縮める（前は +x）
function crewBend(parts,wx,y0,q){const hip=0.84,a=q.th*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),kl=q.kl,dy=q.dy||0;
  const PT=p=>{const lx=p[0]-wx,ly=p[1]-y0;if(ly<=hip)return[wx+lx,y0+ly*kl+dy,p[2]];const d=ly-hip;return[wx+lx*ca+d*sa,y0+hip*kl+d*ca-lx*sa+dy,p[2]];};
  for(const p of parts){if(p.faces)for(const f of p.faces){const up=(f.fc?f.fc[1]:p.cy)-y0>hip;f.v=f.v.map(PT);if(f.fc)f.fc=PT(f.fc);if(up&&a&&f.n){const n=f.n;f.n=[n[0]*ca+n[1]*sa,n[1]*ca-n[0]*sa,n[2]];f.s=shadeOf(f.n);}}const c=PT([p.cx,p.cy,p.cz]);p.cx=c[0];p.cy=c[1];p.cz=c[2];}}
/* ---- 見た目の編集 ---- */
function lookPortrait(cv,cr){const L=lookOf(cr),g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);g.fillStyle='#3a3530';g.fillRect(0,0,W,H);
  const skin=LOOKOPT.skin[L.skin],hair=LOOKOPT.hair[L.hair],top=LOOKOPT.top[L.top],pants=L.topStyle===1?top:LOOKOPT.pants[L.pants];const bw=[1,0.95,1.15,0.86][L.build],bs=[1,0.92,1.07,1][L.build];
  const cx=W/2,u=H/200*bs,by=H-8;const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(cx+x*u*bw,by-y*u-h*u,w*u*bw,h*u);};
  const bt=L.boots|0,bc=bt===2?'#d8d4cc':bt===1?'#2e3a2a':'#2a2622',hc=L.glove?'#3a3226':skin,ac=L.acc|0;
  R(-16,9,13,76,pants);R(3,9,13,76,pants);R(-17,0,14,9,bc);R(3,0,14,9,bc);R(-18,0,16,2.5,bt===2?'#f0ece4':'#1a1814');R(2,0,16,2.5,bt===2?'#f0ece4':'#1a1814');if(bt===1){R(-16.5,9,14,24,bc);R(2.5,9,14,24,bc);}
  R(-14,40,9,10,shadeHex(pants,0.85));R(5,40,9,10,shadeHex(pants,0.85));
  if(L.topStyle===4)R(-19,52,38,40,shadeHex(top,0.8));R(-18,84,36,58,L.topStyle===2?mixHex(top,'#ffffff',0.18):top);
  if(L.topStyle===2){R(-19,88,14,54,top);R(5,88,14,54,top);}else if(L.topStyle===1){R(-10,116,20,16,shadeHex(top,0.8));R(-1,86,2,30,'#c8c8c0');}else if(L.topStyle===0){R(-3,88,6,52,mixHex(top,'#ffffff',0.5));}
  const slv=L.topStyle===3?skin:shadeHex(top,0.8);R(-28,86,9,54,slv);R(19,86,9,54,slv);if(L.topStyle===3){R(-28,116,9,24,top);R(19,116,9,24,top);}R(-27,76,8,11,hc);R(19,76,8,11,hc);
  if(ac===2){R(-14,90,3,52,'#3a3a2a');R(11,90,3,52,'#3a3a2a');}else if(ac===3){R(-23,78,9,13,'#7a5a3a');R(14,78,9,13,'#7a5a3a');R(-26,70,3,20,'#8a6a4a');}
  else if(ac===4){R(-31,132,17,9,'#5a5a4a');R(14,132,17,9,'#5a5a4a');}else if(ac===5){R(6,110,9,13,'#2a2a2a');R(8,123,2,20,'#1a1a1a');}
  R(-5,140,10,8,shadeHex(skin,0.86));if(ac===1){const sc=mixHex(LOOKOPT.top[(L.top+5)%LOOKOPT.top.length],'#b04a3a',0.3);R(-12,136,24,8,sc);R(4,112,6,26,sc);}R(-13,146,26,30,skin);R(-15,156,2,9,shadeHex(skin,0.86));R(13,156,2,9,shadeHex(skin,0.86));
  const e=L.eyes;for(const s of[-1,1]){if(e===1)R(s*6.5-3,164,6,1.5,'#1e1814');else{R(s*6.5-3,162,6,e===2?5:3.6,'#f4f0e8');R(s*6.5-1.3,162.4,2.6,e===2?4:2.8,'#2a2018');}R(s*6.5-3.6,168,7.2,1.4,shadeHex(hair,0.8));if(e===3){g.strokeStyle='#2a2a2a';g.lineWidth=1.5;g.strokeRect(cx+(s*6.5-4.5)*u*bw,by-168*u,9*u*bw,8*u);}}
  R(-1.5,155,3,6,shadeHex(skin,0.86));R(-4.5,151,9,1.6,'#8a4a40');if(L.beard===1)R(-12,146,24,7,shadeHex(hair,0.9));if(L.beard===2)R(-6,153.5,12,2.4,shadeHex(hair,0.9));
  const hs=L.hat===2?3:L.hairStyle;if(hs!==3){R(-14,171,28,8,hair);R(-15,160,3,14,hair);R(12,160,3,14,hair);if(hs===1){R(-17,128,5,44,hair);R(12,128,5,44,hair);}if(hs===2)R(-4,178,8,7,hair);if(hs===4)for(let k=0;k<5;k++)R(-11+k*5,179,3.4,6-Math.abs(k-2)*1.2,hair);if(hs===5){R(-16,150,4,24,hair);R(12,150,4,24,hair);R(-13,168,26,4,hair);}}
  if(L.hat===1){R(-15,171,30,10,shadeHex(top,0.8));R(-17,169,34,3,shadeHex(top,0.65));}else if(L.hat===2){R(-16,170,32,13,'#e2b21e');R(-19,169,38,3,'#c89a14');R(-2,176,4,4,'#fff2c0');}else if(L.hat===3){R(-14.5,170,29,3,'#3a2a20');R(-11,169,9,6,'#e0a030');R(2,169,9,6,'#e0a030');}else if(L.hat===4){R(-15,170,30,12,shadeHex(top,0.8));R(-15.5,170,31,3.5,mixHex(top,'#ffffff',0.18));R(-3,182,6,4,mixHex(top,'#ffffff',0.18));}}
function openLookEditor(cr,done){const box=document.getElementById('crewBox');document.getElementById('crewp').style.display='flex';const L=lookOf(cr);
  const draw=()=>{let h=`<h3>🧍 ${cr.name}の見た目</h3><div style="display:flex;gap:14px;flex-wrap:wrap"><canvas id="lookCv" width="180" height="300" style="border-radius:10px;flex:none"></canvas><div style="flex:1;min-width:260px">
      <div style="margin-bottom:8px">名前 <input id="lookName" value="${cr.name}" maxlength="8" style="font-size:14px;padding:4px 6px;width:9em"></div>`;
    for(const k of Object.keys(LOOKOPT)){const opts=LOOKOPT[k],isCol=opts[0][0]==='#';h+=`<div style="display:flex;align-items:center;gap:6px;margin:5px 0"><span style="width:5.2em;color:var(--dim)">${LOOKN[k]}</span>`+
        (isCol?opts.map((c,n)=>`<button data-lk="${k}" data-v="${n}" style="width:24px;height:24px;padding:0;border-radius:6px;background:${c};${L[k]===n?'outline:2px solid var(--ac);outline-offset:1px':''}"></button>`).join(''):
          opts.map((c,n)=>`<button data-lk="${k}" data-v="${n}" style="padding:4px 8px;font-size:13px;${L[k]===n?'background:var(--ac);color:#2a1a08':''}">${c}</button>`).join(''))+'</div>';}
    h+=`</div></div><div class="row2"><button id="lookRnd">🎲 おまかせ</button><button id="lookOk" style="background:var(--ac);color:#2a1a08;font-weight:700">決定</button></div>`;box.innerHTML=h;lookPortrait(box.querySelector('#lookCv'),cr);
    box.querySelectorAll('[data-lk]').forEach(b=>b.onclick=()=>{cr.name=box.querySelector('#lookName').value.trim()||cr.name;L[b.dataset.lk]=+b.dataset.v;if(['top','topStyle','pants','boots'].includes(b.dataset.lk))L.town=0;/* 服を選び直したら、街の服から着替える */if(b.dataset.lk==='top')cr.col=LOOKOPT.top[L.top];draw();});
    box.querySelector('#lookRnd').onclick=()=>{cr.name=box.querySelector('#lookName').value.trim()||cr.name;Object.assign(L,randomLook((Math.random()*1e6)|0),{town:0});cr.col=LOOKOPT.top[L.top];draw();};
    box.querySelector('#lookOk').onclick=()=>{cr.name=box.querySelector('#lookName').value.trim()||cr.name;crewSave();if(done)done();else renderCrewP();};};
  draw();}
/* ================= 描画本体（WebGL） ================= */
let lampCount=0;
const bgc=document.getElementById('bg'),bctx=bgc.getContext('2d');
const glc=document.getElementById('gl');
const gl=glc.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false});if(gl)glSave(gl);/* 同じ値を送り直さない（js/gl-save.js） */
if(!gl)setTimeout(()=>toast('この端末ではWebGL2が使えないため、表示できません'),500);
/* ---- 描く部品が止まったとき（2026-12-30。作者の報告「読み込みが止まり、映像が黒や白で止まる」） ----
   端末の記憶が足りなくなると、描く部品が止まって画面が空になり、自分では戻らない。前はそのまま待ち続けていた。
   気づいたら知らせて、ページを開き直す。試験場にいたときは、選んだ車両のまま、その最初の画面へ戻る（js/test-run.js の lostKind・lostSave）。
   3分のうちにまた止まったときは、くり返さないように自動では開き直さず、押してもらう */
let lostKind=()=>'',lostSave=()=>{};
if(gl)glc.addEventListener('webglcontextlost',()=>{const S=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v);}catch(e){}return null;};if(document.getElementById('glLost'))return;
  let k='';try{k=lostKind();}catch(e){}try{lostSave();}catch(e){}const n=Date.now(),again=n-(+S('crawlerLostT')||0)<180000;S('crawlerLostT',String(n));
  const go=()=>{S('crawlerNoTitle','1');if(k){if(S('crawlerTrial')!==k||S('crawlerTrialB'))S('crawlerTrialB','1');S('crawlerTrial',k);}location.reload();};
  const e=document.createElement('div');e.id='glLost';e.setAttribute('role','alert');e.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:24px;box-sizing:border-box;text-align:center;background:rgba(28,22,17,.94);color:#fff1d6;font-size:18px;line-height:1.7';
  e.innerHTML=`<div style="max-width:520px">画面を描く仕組みが止まりました。<br>端末の記憶が足りないときに起きます。<br>${again?(k?'選んだ車両は残っています。車両の種類を減らすと、止まりにくくなります。':'ほかのページやアプリを閉じてから、開き直してください。'):(k?'選んだ車両のまま、':'')+'開き直しています…'}</div>`+(again?'<button type="button" style="min-height:52px;min-width:160px;padding:0 24px;border:2px solid rgba(255,240,214,.75);border-radius:10px;background:#1c1611;color:#fff1d6;font:inherit;font-weight:700;cursor:pointer">開き直す</button>':'');
  document.body.append(e);if(again){const b=e.querySelector('button');b.onclick=go;b.focus();}else setTimeout(go,1800);});
/* ---- 重さ（処理の負荷）を測る（作者の希望 2026-12-16） ----
   「≡」→「📊 重さを測る」で小窓を出す。1コマにかかる時間・1秒のコマ数・描く回数・三角形の数を出し、
   同じ車両を1・5・10台並べて描く試験ができる（並べた車両は見た目だけで、動き・当たりはない）。 */
var PERF={on:false,n:1,calls:0,tris:0,lines:0,cat:'',main:true,byCat:{},ms:[],fr:[],meshMs:0,buildMs:0,auto:null,res:[],last:null};
function perfOffsets(){const n=PERF.on?PERF.n:1;if(n<=1)return[null];const sx=L+8,sz=W+8,o=[];
  // 横に5台ずつ並べ、6台目からは後ろの列。元の車両は1列目の真ん中
  for(let p=0;p<n;p++){if(p===2)continue;const col=p%5,row=Math.floor(p/5);o.push([row*sx,(col-2)*sz]);}o.push(null);return o;}
if(gl){const _da=gl.drawArrays.bind(gl),_di=gl.drawArraysInstanced.bind(gl);
  const cnt=(m,c,k)=>{if(!PERF.on)return;PERF.calls++;if(m===gl.TRIANGLES){const t=c*k/3;PERF.tris+=t;if(PERF.main&&PERF.cat)PERF.byCat[PERF.cat]=(PERF.byCat[PERF.cat]||0)+t;}else PERF.lines+=c*k/2;};
  gl.drawArrays=function(m,f,c){cnt(m,c,1);return _da(m,f,c);};
  gl.drawArraysInstanced=function(m,f,c,n){cnt(m,c,n);return _di(m,f,c,n);};}
const PX1=new Uint8Array(4);
function perfFrame(fn,now){if(!PERF.on){fn();return;}
  PERF.calls=0;PERF.tris=0;PERF.lines=0;PERF.byCat={};const t0=performance.now();fn();const js=performance.now()-t0;PERF.js=PERF.js==null?js:PERF.js*.95+js*.05;
  if(gl)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX1);// 絵を描き終わるまで待って、描く時間も含めて測る
  const ms=performance.now()-t0;PERF.ms.push(ms);PERF.fr.push(now);if(PERF.ms.length>90){PERF.ms.shift();PERF.fr.shift();}
  PERF.last={calls:PERF.calls,tris:PERF.tris,lines:PERF.lines,byCat:PERF.byCat};
  if(PERF.auto){if(PERF.auto.why)LITEH.why(now,ms,js);else perfAutoStep(now,ms);}
  if(!PERF.uiT||now-PERF.uiT>400){PERF.uiT=now;perfUI();}}
function perfAvg(){const a=PERF.ms,f=PERF.fr;if(a.length<2)return{ms:0,fps:0};const ms=a.reduce((x,y)=>x+y,0)/a.length;const fps=(f.length-1)/((f[f.length-1]-f[0])/1000);return{ms,fps};}
const fmtK=v=>v>=1e6?(v/1e6).toFixed(2)+'百万':v>=1e4?(v/1e4).toFixed(1)+'万':Math.round(v)+'';
function perfAutoStep(now,ms){const A=PERF.auto;
  if(!A.t0){A.t0=now;A.acc=[];return;}
  if(now-A.t0<1200)return;// 並べ替えた直後は落ち着くまで待つ
  A.acc.push([now,ms]);
  if(now-A.t0>4200){const a=A.acc;const avg=a.reduce((x,y)=>x+y[1],0)/a.length;const fps=(a.length-1)/((a[a.length-1][0]-a[0][0])/1000);
    const srt=a.map(x=>x[1]).sort((x,y)=>x-y),p95=srt[Math.floor(srt.length*0.95)];
    PERF.res.push({n:PERF.n,ms:avg,p95,fps,calls:PERF.last.calls,tris:PERF.last.tris});
    const nx=A.list.shift();if(nx==null){PERF.auto=null;PERF.n=A.n0;perfSave();perfShow();toast('重さの試験が終わりました。「文章でコピー」で結果を貼り付けられます');}else{PERF.n=nx;A.t0=0;}}}
function perfSave(){try{const log=JSON.parse(localStorage.getItem('crawlerPerfLog')||'[]');log.push({at:new Date().toISOString(),dev:navigator.userAgent,px:[glc.width,glc.height],L,W,res:PERF.res});while(log.length>20)log.shift();localStorage.setItem('crawlerPerfLog',JSON.stringify(log));}catch(e){}}
function perfToggle(){PERF.on=!PERF.on;let box=document.getElementById('perfBox');
  if(!PERF.on){if(box)box.style.display='none';if(PERF.auto&&PERF.auto.why)LITEH.whyEnd();PERF.n=1;PERF.auto=null;return;}
  if(!box){box=document.createElement('div');box.id='perfBox';
    box.style.cssText='position:fixed;top:58px;left:134px;z-index:60;background:rgba(20,18,16,.88);color:#eee;border:1px solid var(--bd,#555);border-radius:10px;padding:8px 10px;font-size:14px;line-height:1.5;max-width:min(360px,92vw);max-height:calc(100vh - 70px);overflow-y:auto;pointer-events:auto';
    box.innerHTML='<div style="display:flex;align-items:center;gap:6px"><b style="flex:1">📊 重さ（処理の負荷）</b><button data-k="x" style="min-width:36px;min-height:32px">✕</button></div>'+
      '<div id="perfNow"></div><div style="margin-top:6px">並べる台数：<span id="perfN"></span></div>'+
      '<div style="margin-top:6px"><button data-k="auto" style="min-height:36px;padding:0 10px">▶ 1・5・10台を順に測る（約15秒）</button></div><div style="margin-top:6px"><button data-k="why" style="min-height:40px;padding:0 10px">🔎 運転中に何が重いか調べる（約30秒）</button></div><div id="perfWhy"></div><div id="perfRes" style="margin-top:6px"></div><div id="perfCat" style="margin-top:6px;opacity:.85"></div>'+
      '<button data-k="copy" style="margin-top:8px;width:100%;min-height:40px">📋 文章でコピー</button><textarea id="perfTxt" readonly aria-label="重さの計測の文章" style="display:none;box-sizing:border-box;width:100%;height:150px;margin-top:6px;padding:6px 8px;border-radius:8px;border:1px solid var(--bd,#555);background:#151310;color:#eee;font-family:inherit;font-size:13px;line-height:1.5;user-select:text;-webkit-user-select:text"></textarea>';
    document.body.appendChild(box);
    box.addEventListener('pointerdown',e=>e.stopPropagation());
    box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
      if(k==='x')perfToggle();else if(k==='copy')perfCopy();else if(k==='why')LITEH.whyGo();else if(k==='auto'){PERF.res=[];PERF.auto={list:[5,10],n0:PERF.n,t0:0};PERF.n=1;perfUI(true);}
      else if(k.startsWith('n')){PERF.auto=null;PERF.n=+k.slice(1);PERF.ms=[];PERF.fr=[];perfUI(true);}});}
  box.style.display='block';PERF.ms=[];PERF.fr=[];perfUI(true);}
// 測った結果を文章にする・コピーする（作者の指示 2026-12-22「重さの計測を文章で出してコピペできるように」）
function perfText(){const g=(f,d)=>{try{const v=f();return v==null||v===''?d:v;}catch(e){return d;}},{ms,fps}=perfAvg(),Lt=PERF.last||{calls:0,tris:0,byCat:{}},s=PERF.ms.slice().sort((a,b)=>a-b),p95=s.length?s[Math.floor(s.length*0.95)]:0,o=[],d=new Date(),z=n=>String(n).padStart(2,'0');
  const ua=navigator.userAgent,tp=navigator.maxTouchPoints||0,os=/iPad/.test(ua)||(/Macintosh/.test(ua)&&tp>1)?'iPad':/iPhone/.test(ua)?'iPhone':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows のPC':/Mac/.test(ua)?'Mac':'そのほか',br=/Edg\//.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'そのほかのブラウザ';
  const gpu=g(()=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER);},'不明'),ver=g(()=>document.querySelector('script[src*="game.js"]').src.split('v=')[1],'不明');
  o.push('【重さの計測】荒野キャンパー',`日時：${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}（版 ${ver}）`,`端末：${os}・${br}・描く部品 ${gpu}`,`画面：${innerWidth}×${innerHeight}（描いている細かさ ${glc.width}×${glc.height}）`,
    `車両：${g(()=>document.getElementById('vehName').textContent.trim(),'名前なし')}・長さ${L}×幅${W}マス`,
    `場面：${DRIVE.on?'運転中（'+g(()=>{const[p,m]=nearestPlace();return p.name+'から約'+(m>=1000?(m/1000).toFixed(1)+'km':Math.round(m)+'m');},'場所は不明')+`・時間×${timeScale}・風景の細かさ ${g(()=>LAND.q,'不明')}）`:mode==='in'?'工房（車内）':'工房（外観）'}`,'',
    `■ 今の重さ（${PERF.n}台を並べて、最近の${PERF.ms.length}コマの平均）`,`1コマにかかる時間：${ms.toFixed(1)}ms（重い時 ${p95.toFixed(1)}ms。16.7msまでなら1秒60コマ）`,`1秒のコマ数：${fps.toFixed(0)}`,`描く回数：${Lt.calls}・三角形：${fmtK(Lt.tris)}`,`車両の組み立て：${PERF.buildMs.toFixed(0)}ms・形の送り込み：${PERF.meshMs.toFixed(0)}ms`);
  const C=Object.entries(Lt.byCat).sort((a,b)=>b[1]-a[1]),tot=C.reduce((x,y)=>x+y[1],0)||1;if(C.length)o.push('','■ 三角形の内訳（元の車両と地面）',...C.map(([k,v])=>`${k}：${fmtK(v)}（${Math.round(v/tot*100)}%）`));
  if(PERF.res.length)o.push('','■ 台数を変えた計測'+(PERF.auto?'（途中）':''),...PERF.res.map(r=>`${r.n}台：1コマ${r.ms.toFixed(1)}ms・重い時${r.p95.toFixed(1)}ms・1秒${r.fps.toFixed(0)}コマ・描く回数${r.calls}・三角形${fmtK(r.tris)}`));
  if(LITEH.whyText)o.push(...LITEH.whyText());
  return o.join('\n');}
function perfShow(){const t=document.getElementById('perfTxt');if(!t)return null;t.value=perfText();t.style.display='block';return t;}
async function perfCopy(){const t=perfShow();if(!t)return;let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true;}catch(e){try{t.focus();t.select();t.setSelectionRange(0,t.value.length);ok=document.execCommand('copy');}catch(x){}}
  if(ok){t.blur();toast('重さの計測を文章でコピーしました。そのまま貼り付けられます');}else toast('コピーできませんでした。下の文章を長押し（右クリック）してコピーしてください');}
function perfUI(full){const box=document.getElementById('perfBox');if(!box||!PERF.on)return;
  const {ms,fps}=perfAvg(),Lt=PERF.last||{calls:0,tris:0,byCat:{}};
  const col=ms<12?'#8fe08f':ms<25?'#f0d060':'#ff7a60';
  box.querySelector('#perfNow').innerHTML='1コマにかかる時間 <b style="color:'+col+'">'+ms.toFixed(1)+' ms</b>（16.7msまでなら1秒60コマ）<br>1秒のコマ数 <b>'+fps.toFixed(0)+'</b>・描く回数 <b>'+Lt.calls+'</b>・三角形 <b>'+fmtK(Lt.tris)+'</b><br>車両の組み立て '+PERF.buildMs.toFixed(0)+' ms・形の送り込み '+PERF.meshMs.toFixed(0)+' ms';
  if(full||PERF.auto||PERF._n!==PERF.n){PERF._n=PERF.n;box.querySelector('#perfN').innerHTML=[1,5,10].map(n=>'<button data-k="n'+n+'" style="min-width:52px;min-height:36px;margin-right:4px;'+(PERF.n===n?'background:#c9a050;color:#111':'')+'">'+n+'台</button>').join('');}
  const R=PERF.res;box.querySelector('#perfRes').innerHTML=(PERF.auto?'<div>測っています…（'+PERF.n+'台）</div>':'')+(R.length?'<table style="border-collapse:collapse;font-size:13px"><tr><th>台数</th><th>1コマ</th><th>重い時</th><th>コマ/秒</th><th>描く回数</th><th>三角形</th></tr>'+
    R.map(r=>'<tr><td>'+r.n+'台</td><td>'+r.ms.toFixed(1)+'ms</td><td>'+r.p95.toFixed(1)+'ms</td><td>'+r.fps.toFixed(0)+'</td><td>'+r.calls+'</td><td>'+fmtK(r.tris)+'</td></tr>').join('')+'</table>':'');
  const C=Object.entries(Lt.byCat).sort((a,b)=>b[1]-a[1]);const tot=C.reduce((x,y)=>x+y[1],0)||1;
  box.querySelector('#perfCat').innerHTML='三角形の内訳（元の車両と地面）：<br>'+C.map(([k,v])=>k+' '+fmtK(v)+'（'+Math.round(v/tot*100)+'%）').join('・');}
/* ---- 行列 ---- */
const M4={
  id(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o},
  tr(x,y,z){const m=M4.id();m[12]=x;m[13]=y;m[14]=z;return m},
  rz(a){const c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
  rx(a){const c=Math.cos(a),s=Math.sin(a),m=M4.id();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},
  ry(a){const c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},
  mz(){const m=M4.id();m[10]=-1;return m}, // 前後そのまま、左右（z）だけ鏡に映す
};
/* ---- シェーダー ---- */
// 物の描き方のもと。そのまま使わず、fsKind で役目を選ぶ（2026-12-23）：VEH＝車両と工房、HUM＝人、LAND＝運転中の風景の物（岩・街・石・家）。
// 1つに全部入れると、初めて開いたときの準備が1つ40〜50秒かかり、始まるまで1分以上待たせていた。分けると5〜10秒。新しい計算は、使う役目の #ifdef の中に入れる
const FS_MAIN=`#version 300 es
precision highp float;
in vec3 vCol;in vec3 vWorld;in float vKind;in vec3 vNor;in vec3 vLoc;in float vHole;in vec2 vTx;
uniform float uDirt,uDirtY,uPat;uniform vec3 uPc2,uPc3;
uniform vec3 uLight,uFog,uEye,uGlass,uLD;uniform float uFogOn,uNight,uAlpha;uniform vec4 uTint,uPaint;uniform float uPRef;uniform vec2 uFogD;
uniform float uClip;uniform mat4 uVInv;uniform highp sampler2D uRoom;uniform vec4 uRG;uniform vec2 uRH;
uniform float uDOn,uDN,uDFr;uniform float uDZ[7];uniform vec4 uDH[48];uniform vec4 uDB;uniform mat4 uDInv;
uniform float uLand,uQ,uShd;uniform mat4 uModel;uniform vec2 uOrg;
${GL_LAND}
out vec4 o;
float vn(vec3 x);
#ifdef K_HUM
${GL_HUMAN}
#else
const float uHu=0.;
#endif
bool rmAt(int i,int j,int k){return texelFetch(uRoom,ivec2(i+1,k*(int(uRG.y)+2)+j+1),0).r>0.1;}
float rmH(int i,int j,int k){return texelFetch(uRoom,ivec2(i+1,k*(int(uRG.y)+2)+j+1),0).r;}
uniform vec4 uCE;
// 車内を見るとき：この点の奥に、今の階の部屋の中（低い手前の壁より上、天井より下）が見えるか。uCE＝視点（車両の中の位置）と今の階
bool inCut(vec3 q){vec3 e=uCE.xyz,d=q-e,h=vec3(uRG.x*.5,0.,uRG.y*.5);float y0=uRG.w+uCE.w*uRH.x;vec3 a=vec3(-h.x,y0,-h.z),b=vec3(h.x,y0+uRH.y,h.z);
  d+=vec3(equal(d,vec3(0.)))*1e-5;vec3 u=(a-e)/d,v=(b-e)/d,m=min(u,v),M=max(u,v);float t0=max(1.,max(m.x,max(m.y,m.z))),t1=min(M.x,min(M.y,M.z));if(t1<=t0)return false;
  int n=int(clamp(ceil(length(d.xz)*(t1-t0)*4.),1.,64.)),k=int(uCE.w+.5);
  for(int s=0;s<n;s++){vec3 p=e+d*mix(t0,t1,(float(s)+.5)/float(n));int i=int(floor(p.x+h.x)),j=int(floor(p.z+h.z));float r=rmH(i,j,k);if(r>.1&&p.y>y0+.5*r&&p.y<y0+uRH.y*r)return true;}
  return false;}
float h3(vec3 p){p=fract(p*0.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
//@MTL_F
// 汚れ：下ほど泥と油の黒ずみ、上の面に砂ぼこり、角やはげた所に地の金属。さびだらけは、さびの染みと縦のたれ
vec3 grime(vec3 a,vec3 n,float dl){vec3 q=vLoc;float y=q.y-uDirtY,s=dl>1.5?1.:0.;
  float big=vn(q*1.3),mid=vn(q*4.1+7.),fine=vn(q*13.+3.);
  float low=1.-smoothstep(0.,2.4,y);
  float g=clamp(low*(0.3+0.55*big)+(mid-0.5)*0.35,0.,1.)*(0.5+0.4*s);
  a=mix(a,uTn[9].rgb,g*0.6);
  float up=clamp(n.y,0.,1.);a=mix(a,vec3(.6,.53,.4),up*(0.16+0.16*s)*(0.55+0.45*big));
  float ch=smoothstep(0.74,0.8,fine*0.6+mid*0.4)*(0.55+0.45*low);a=mix(a,vec3(.44,.43,.41),ch*(0.45+0.35*s));
  if(s>0.5){float r=smoothstep(0.5,0.72,big*0.55+mid*0.45);a=mix(a,vec3(.46,.24,.11),r*0.7);
    float vt=1.-abs(n.y),st=vn(vec3(q.x*9.,q.y*0.7+big,q.z*9.));a=mix(a,vec3(.34,.19,.1),smoothstep(0.6,0.8,st)*vt*0.55);}
  return a;}
// 模様（足回り・腕・それらの装甲など、色をまとめて塗る部品）：部品の中の位置で、主色・副色・差し色を選ぶ（作者の希望 2026-12-18）
float patK(vec3 q){int pi=int(uPat+.5);float t=0.;
  if(pi==1)t=fract(q.y*0.42)<0.45?1.:(fract(q.y*0.42)<0.5?2.:0.);
  else if(pi==2){float f=fract(q.y*0.5);t=f<0.4?1.:(f<0.46||abs(f-0.7)<0.025?2.:0.);}
  else if(pi==3){float f=fract(q.y*0.55);t=abs(f-0.5)<0.12?1.:(abs(f-0.5)<0.16?2.:0.);}
  else if(pi==4){float f=fract((q.x+q.z)*0.35);t=f<0.5?1.:(f<0.54?2.:0.);}
  else if(pi==5){float f=fract((q.x+q.z)*0.9+q.y*0.9);t=f<0.3?1.:(f<0.4?2.:0.);}
  else if(pi==6){float f=fract(q.y*0.38);t=f<0.5?1.:(f<0.55?2.:0.);}
  else if(pi==7){float a=vn(q*1.1+3.),b=vn(q*1.6+11.);t=a>0.56?1.:(b>0.62?2.:0.);}
  else if(pi==8){float a=vn(q*vec3(0.55,0.9,0.55)+5.);t=a>0.5?1.:0.;if(vn(q*0.8+19.)>0.7)t=2.;}
  else if(pi==9){vec3 c=floor(q/0.12);float a=h3(floor(c/vec3(4.,3.,4.))+31.)*0.65+h3(c+37.)*0.35;t=a>0.74?2.:(a>0.52?1.:0.);}
  else if(pi==10){vec3 c=floor(q*vec3(0.8,1.,0.8)),f=fract(q*vec3(0.8,1.,0.8))-0.5;float r=h3(c+41.);vec3 d=vec3(h3(c+1.),h3(c+2.),h3(c+3.))-0.5;t=r<0.3?0.:(dot(f,d)>0.?(r<0.65?1.:2.):0.);}
  else if(pi==11){float a=vn(vec3(q.x*1.6,q.y*0.4,q.z*1.6)+61.);float w=sin((q.x+q.z)*5.5+q.y*1.2+a*7.);t=w>0.45?(a>0.62?2.:1.):0.;}
  else if(pi==12){t=fract((q.x+q.y+q.z)*1.25)<0.5?1.:2.;}
  else if(pi==13){float a=vn(vec3(q.x*6.,q.y*0.6,q.z*6.)+71.);t=a>0.68?1.:(vn(q*3.+81.)>0.8?1.:0.);}
  return t;}
// 破損の表現（製造面の更新リストの6つ目 2026-12-18。作者が 1B・2B・3C・4C を選択）：汚れの上に重ねる。直すと消える
// q＝車両の中の位置、m＝車両の中の面の向き。uDZ＝7か所の傷み（0〜1。前・左・右・後ろ・上・左の足回り・右の足回り）
float dZone(vec3 q,vec3 m){if(q.y<uDB.z-0.1)return q.z*uDFr>0.?uDZ[6]:uDZ[5];
  if(m.y>0.7)return uDZ[4];if(abs(m.x)>=abs(m.z))return m.x*uDFr>0.?uDZ[0]:uDZ[3];return m.z*uDFr>0.?uDZ[2]:uDZ[1];}
// uDH：当たった跡（2つで1組。A＝位置と種類（0はじいた・1傷めた/止まった・2貫通・3壊れた部品の焦げ・4壊れた操縦室）、B＝弾の向きと大きさ）
vec3 dmgCol(vec3 a,vec3 q,vec3 m,inout float dk){
  float d=dZone(q,m),ex=1.;
  if(q.y>uDB.z-0.1&&q.y<uDB.w)ex=max(smoothstep(uDB.x-0.6,uDB.x-0.12,abs(q.x)),smoothstep(uDB.y-0.6,uDB.y-0.12,abs(q.z))); // 車内の壁・床・家具には付けない
  d*=ex;
  if(d>0.02){float s1=vn(q*vec3(0.45,0.3,0.45)+13.)*0.55+vn(q*vec3(2.4,1.2,2.4)+5.)*0.3+vn(q*9.+2.)*0.15,th=1.-d*0.62;
    float soot=smoothstep(th,th+0.16,s1),rim=smoothstep(th-0.14,th,s1)*(1.-soot);
    a=mix(a,vec3(.3,.2,.12),rim*0.5*min(1.,d*2.));a=mix(a,vec3(.06,.055,.05),soot*0.8);
    float sc=vn(vec3(q.x*2.+q.z*6.,q.y*24.,q.z*2.+q.x*6.));a=mix(a,vec3(.58,.56,.52),smoothstep(0.84,0.92,sc+d*0.06)*min(1.,d*1.6)*0.55);
    dk*=1.-d*0.3*smoothstep(0.55,0.8,vn(q*2.3+29.));}
  int N=int(uDN+.5);
  for(int i=0;i<24;i++){if(i>=N)break;vec4 A=uDH[i*2],B=uDH[i*2+1];vec3 v=q-A.xyz;float ty=A.w,s=B.w,r;
    if(ty<2.5){if(ex<0.3)continue;float t=dot(v,B.xyz);if(t<-0.7||t>(A.y<uDB.z?1.4:0.45)||dot(m,B.xyz)>0.3)continue;r=length(v-B.xyz*t);}else r=length(v);
    if(r>s*2.4+0.3)continue;
    float rj=r*(0.8+0.45*vn(q*13.+float(i)*3.7));
    if(ty>2.5){float k=1.-smoothstep(s*0.4,s*1.2,rj);a=mix(a,vec3(.05,.045,.04),k*0.92);a=mix(a,vec3(.3,.24,.34),smoothstep(s*1.6,s*1.1,rj)*(1.-k)*0.35);dk*=1.-k*0.2;continue;}
    if(ty>1.5){float h=0.04+0.07*s;
      vec3 lat=v-B.xyz*dot(v,B.xyz);float lw=length(vec2(lat.x,lat.z));if(v.y<-h&&v.y>-s*2.2&&lw<h*0.55+0.03*vn(q*9.+float(i)))a=mix(a,vec3(.05,.04,.03),0.75*(1.+v.y/(s*2.2)));
      if(rj<h){a=vec3(.015);dk*=0.5;continue;}
      if(rj<h*1.45){a=mix(vec3(.5,.46,.4),vec3(.45,.26,.12),smoothstep(h,h*1.45,rj));continue;}
      float k=1.-smoothstep(h,s*0.95,rj);a=mix(a,vec3(.07,.06,.05),pow(k,1.3)*0.9);continue;}
    if(ty>0.5){float k=1.-smoothstep(0.05,s*0.55,rj);a=mix(a,vec3(.1,.085,.07),k*0.75);if(rj<0.03+0.035*s){a=vec3(.6,.58,.53);dk*=0.8;}continue;}
    if(rj<0.05+0.05*s){a=mix(a,vec3(.72,.7,.64),0.8);}else if(rj<0.08+0.07*s)a=mix(a,vec3(.12,.1,.08),0.5);}
  return a;}
// 窓：壊れた操縦室と貫通の近くの窓にひび
vec3 dmgGlass(vec3 c,vec3 q){int N=int(uDN+.5);
  for(int i=0;i<24;i++){if(i>=N)break;vec4 A=uDH[i*2],B=uDH[i*2+1];if(A.w<1.5||(A.w>2.5&&A.w<3.5))continue;float s=B.w*(A.w>3.5?1.6:0.8),r=length(q-A.xyz);if(r>s)continue;
    float f=1.-r/s,cr=abs(vn(q*6.+float(i)*5.)-0.5)*abs(vn(q*15.+float(i))-0.5);c=mix(c,vec3(.86,.9,.92),smoothstep(0.012,0.,cr)*0.85*f);c*=1.-0.35*f*f;}
  return c;}
${GL_WALL}
uniform float uHs; // 使い回しの家（js/house.js）は、しみと筋を弱くして壁の色を見せる
// 風景の物（岩・街・残骸・近くの街の粗い地面）：石や壁の汚れを足し、日の光と影で照らし、遠いほど霞ませる
// アルコの崩れた塔の壁（印 vTx.y＝0.3）：雨だれ・ひび・階の継ぎ目・ふさがれた窓を、面の模様として描く。形だけだと近くで無地の板に見えた（2026-12-23）
vec3 arcWall(vec3 a,vec3 nl,float d){float up=abs(nl.y),wl=1.-smoothstep(.35,.7,up),L=max(length(nl.xz),.001);vec2 e=vec2(-nl.z,nl.x)/L;float t=dot(vLoc.xz-uOrg,e),y=vLoc.y;vec2 g=vLoc.xz-uOrg;
  vec2 q=mix(g,vec2(t,y),step(.02,wl));float k0=1.-smoothstep(25.,120.,d),k1=1.-smoothstep(150.,700.,d);vec2 qx=dFdx(q),qy=dFdy(q),ty=vec2(t,y),tx=dFdx(ty),tz=dFdy(ty);vec4 M=texture(uN1,q/31.),F=vec4(.5);float kf=1.-smoothstep(110.,210.,d);if(kf>0.)F=mix(F,textureGrad(uN1,q/6.3,qx/6.3,qy/6.3),kf);/* 細かい模様は、見えない遠さでは計算しない（描く時間のため） */float lum=dot(a,vec3(.333));
  a*=1.+((M.g-.5)*.7+(M.a-.5)*.4)*mix(.6,1.,k1)+(F.b-.5)*.55*k0;
  float s1=texture(uN2,vec2(t/13.,y/70.)).a,s2=.5;if(k0>0.)s2=textureGrad(uN2,vec2(t/4.1+.3,y/33.),tx/vec2(4.1,33.),tz/vec2(4.1,33.)).a;a*=mix(1.,(.74+.42*s1)*mix(1.,.84+.3*s2,k0),wl); // 縦の雨だれ
  a=mix(a,vec3(.60,.63,.68)*lum*1.8,wl*smoothstep(.66,.84,s1*.5+M.r*.6)*.4); // 灰をかぶった明るい筋
  float c2=1.,pt=smoothstep(.45,.62,M.g);
  if(pt>0.&&kf>0.)a*=1.-.82*kf*pt*(1.-smoothstep(.015,.05,textureGrad(uN2,q/17.+.37,qx/17.,qy/17.).r));if(k0>0.){c2=textureGrad(uN2,q/7.+.11,qx/7.,qy/7.).r;a*=1.-.7*k0*(1.-pt)*(1.-smoothstep(.02,.07,c2));} // ひび
  if(wl>.5&&lum>.1){{vec2 pc=vec2(t/4.6,y/3.3),pi=floor(pc+vec2(step(.5,fract(floor(pc.y)*.5))*.5,0.)),pf=abs(fract(pc+vec2(step(.5,fract(floor(pc.y)*.5))*.5,0.))-.5);float ph=fract(sin(dot(pi,vec2(41.3,17.7)))*913.7);a*=.80+.36*ph;a*=1.-.45*k1*smoothstep(.485,.495,max(pf.x,pf.y));if(ph>.86)a=mix(a,vec3(.075,.07,.075)*(1.+F.g),k1*.75*smoothstep(.42,.5,F.b*.5+M.g*.5));} // 四角い外板の継ぎ目。ところどころ外板がはがれて、下地が見える
    if(k1>0.){vec2 c=vec2(t/2.3,y/3.3),i=floor(c),f=fract(c);float h=fract(sin(dot(i,vec2(12.98,78.23)))*4375.5),zone=smoothstep(.42,.5,textureLod(uN1,i*vec2(2.3,3.3)/61.+.21,0.).b);
    float fl=1.-smoothstep(.02,.05,abs(f.y-.96)+(F.r-.5)*.03);a*=1.-.5*fl*k1*smoothstep(.42,.62,M.r); // 階の継ぎ目
    vec2 b=abs(f-vec2(.5,.52))-vec2(.30,.27)+(F.g-.5)*.05;float w=(1.-smoothstep(-.02,.03,max(b.x,b.y)))*zone*step(h,.72);
    vec3 pane=h<.12?a*1.25:mix(vec3(.028,.027,.034),vec3(.06,.058,.066),F.r);a=mix(a,pane,w*k1);float sill=(1.-smoothstep(0.,.02,abs(f.y-.225)-.02))*(1.-smoothstep(0.,.03,abs(f.x-.5)-.34))*zone*step(h,.72);a=mix(a,vec3(.42,.44,.49),sill*k1*.7);}} // 小さな窓と、灰の積もった窓台
  a=mix(a,a*vec3(1.35,.86,.62),wl*smoothstep(.6,.75,M.b)*.55); // さび
  a*=mix(mix(.62,1.,smoothstep(.3,.7,M.r*.6+F.g*.4)),.8,wl);return a;}
// 流れる川（js/river.js）。vTx.x＝流れにそった長さ、vTx.y＝横の位置、vk＝.49 静か〜.42 白い急流、vCol＝(浅さ, 水面の半分の幅÷40, 湖へのなじみ。−は塩湖)、面の向きの横の成分＝流れの向き
// 流れは「同じ模様を半周期ずらして2枚重ね、流れにそって引きのばしては入れ替える」やり方（Valve の Flow Map）。真ん中ほど速く、岸ほど遅い。時刻の値は8192で一回りするので、周期と模様の長さは割り切れる数にする
// 水を描く間だけ、uN3 は水の模様（rvTex：RG＝波の傾き、B＝波の高さ、A＝泡のレース）に替わっている
vec3 riverCol(vec3 n,vec3 nl,float vk,float d){float s=vTx.x,u=(vTx.y-.24)/.08,au=abs(u),cr=u*vCol.y*40.,t=uCn.y,rp=clamp((.49-vk)/.07,0.,1.),sf=max(1.-smoothstep(.62,.90,nl.y),smoothstep(.55,.95,rp)*.75);
  float k0=1.-smoothstep(25.,140.,d),k1=1.-smoothstep(140.,900.,d);vec2 T=nl.xz/max(length(nl.xz),1e-4),S=vec2(-T.y,T.x);
  vec4 M=texture(uN1,vec2((s-t*.5)/64.,cr/27.+.1)),L=texture(uN1,vec2((s-t*.75)/96.,(cr+(M.r-.5)*5.)/7.5+.3)); // M＝流れて行く大きなうねりと渦、L＝流れにのびる細い筋
  vec2 Q=vec2(textureLod(uN1,vec2(s/900.,.37),3.).g,textureLod(uN1,vec2(s/900.,.71),3.).g); // 動かない瀬と淵のくり返し・片寄る浅瀬
  float rf=clamp(smoothstep(.48,.66,Q.x)*.45+rp,0.,1.),v=mix(.42,1.25,rf)*(1.-.62*u*u),Z=texture(uN1,vec2(s,cr)/53.).g,h=t/16.+Q.y*2.+textureLod(uN1,vec2(s,cr)/190.+.2,4.5).g*1.6/* なめらかな模様だけを使う（細かい模様だと、水が大理石のようにゆがむ）。所ごとに入れ替わる時をずらし、いっせいに脈打って見えないようにする */,p0=fract(h),p1=fract(h+.5),w=abs(1.-2.*p0);
  vec2 a0=vec2(s-v*16.*(p0-.5),cr+(M.r-.5)*2.6),a1=vec2(s-v*16.*(p1-.5),a0.y),j0=vec2(.37,.61)*floor(h),j1=vec2(.37,.61)*floor(h+.5)+.5;
  vec4 W=mix(texture(uN3,a0/24.+j0),texture(uN3,a1/24.+j1),w),X=vec4(.5);if(uQ>.5)X=mix(texture(uN3,a0/7.3+j0.yx),texture(uN3,a1/7.3+j1.yx),w);else X=W;
  vec2 g=W.rg*2.-1.,f=(X.rg*2.-1.)*k0,r=(g*(.30+.42*rf)+f*(.17+.20*rf)+(vec2(M.b,M.a)-.5)*.16)*(.4+.6*k1)*(.45+1.1*M.g);
  vec3 N=normalize(nl+vec3(T.x*r.x+S.x*r.y,0.,T.y*r.x+S.y*r.y)),q=normalize(mat3(uModel)*N);
  // 水の色：浅い所は底の砂が透け、深いほど赤から先に消える。底の模様は動かさず、波でゆらす
  float sh=clamp(max(vCol.x*.6,smoothstep(.25,.95,abs(u-(Q.y-.5)*1.3)))+(Z-.5)*.5,0.,1.),B=texture(uN1,(vec2(s,cr)+r*4.)/9.).b,H=(W.b-.5)+(X.b-.5)*.5*k0;
  vec3 a=mix(vec3(.045,.185,.20)*(.55+.6*M.a+.6*L.g),vec3(.47,.37,.25)*(.55+.9*B),exp(-(1.-sh)*2.6*vec3(1.75,.62,.70)));a*=1.+H*.7;a+=vec3(.05,.13,.11)*smoothstep(.12,.5,H)*(.4+.6*rf);
  float po=vCol.z-1.01; // 中心部の川の汚れ：0＝塩湖の色 → 緑の濁り → 1＝黒茶（js/center.js）
  if(po>-.005){vec3 pc=po<.3?mix(vec3(.34,.60,.62),vec3(.33,.54,.38),po/.3):po<.6?mix(vec3(.33,.54,.38),vec3(.38,.43,.17),(po-.3)/.3):mix(vec3(.38,.43,.17),vec3(.27,.20,.08),(po-.6)/.4);a=mix(a,pc*(1.05+.7*M.a+.35*L.g),mix(.8,.97,po));}
  else a=mix(a,(vCol.z<0.?vec3(.36,.55,.55):vec3(.25,.66,.57))*(.9+.2*M.a),abs(vCol.z));
  // 泡：急な所と瀬は多く、岸ぎわは寄せては引く細い筋、静かな所は流れにのびる薄い筋
  float lc=W.a*.6+X.a*.4,lap=1.-smoothstep(.02,.10,abs(au-.86+(M.r-.5)*.22)),fa=clamp(rf*.30+rp*.35+lap*.34+smoothstep(.50,.72,L.g)*.26+(M.g-.5)*.5,0.,.85),fm=smoothstep(.95-fa*.8,1.25-fa*.8,lc+(L.a-.5)*.4+H*.25)*mix(.6,.92,rp);
  if(sf>0.){vec4 E=texture(uN1,vec2((s-t*3.)/96.,cr/9.)),G=texture(uN1,vec2((s-t*4.)/32.,cr/3.3+.3));fm=mix(fm,.12+.86*smoothstep(.36,.66,E.g*.45+G.r*.38+X.a*.17),sf);} // 急な流れと滝は、落ちる向きにのびた白い筋
  if(po>0.)fm*=1.-.45*po;vec3 c=landLit(mix(a,mix(vec3(.88,.93,.93),vec3(.58,.54,.36),clamp(po,0.,1.))*(.82+.18*X.a),fm),n,q,vWorld,d,1.),V=normalize(uEye-vWorld),R=reflect(-V,q);
  float fr=.03+.97*pow(1.-clamp(dot(V,q),0.,1.),4.),lit=landSh(vWorld,n)*step(.001,dot(n,uSun)),rs=max(dot(R,uSun),0.);
  vec3 sky=mix(uFog*.82,vec3(.30,.49,.76)*min(uLight,vec3(1.1)),smoothstep(-.04,.38,R.y)*.9);c=mix(c,sky,clamp(fr,0.,.86)*(1.-fm*.85)*(1.-sf*.6));
  return c+uSC*(pow(rs,260.)*1.5+pow(rs,36.)*.10)*(1.-fm)*lit;}
vec3 landCol(vec3 n,float vk){float d=distance(vWorld,uEye);vec3 c;vec3 nl=normalize(transpose(mat3(uModel))*n);
  if(vk>2.5)c=uGlass;else if(vk>1.5)c=uNight>.3?uTn[8].rgb:landLit(vCol,n,n,vWorld,d,1.);
  else if(vk>.5&&vk<.65)c=vCol*mix(vec3(1.),min(uLight*1.4,vec3(1.)),smoothstep(.2,.6,uNight)); // 0.6＝昼は塗った色のまま、夜は暗くなる白い外殻（タリアリの白い建物）
  else if(vk>.5){c=vCol;if(vk<.8&&abs(abs(vTx.y)-.3)<.03)c=arcWall(c,nl,d);if(vk<.8&&vTx.y>.3555&&vTx.y<.3585){vec3 dn;c=vTx.y<.3575?ruinMat(c,nl,d,dn):clayMat(c,nl,d,dn);c*=clamp(1.+.9*dot(mat3(uModel)*dn/max(.3,length(uModel[0].xyz)),uSun),.6,1.45);}if(vk<.8&&vTx.y>.3585&&vTx.y<.3603){vec3 dn;c=vegaMat(c,vTx.y<.3594?13:14,nl,d,dn);c*=clamp(1.+.9*dot(mat3(uModel)*dn/max(.3,length(uModel[0].xyz)),uSun),.6,1.45)*mix(clamp(.72/max(.05,dot(min(uLight,vec3(1.)),vec3(.333))),1.,2.2),1.,smoothstep(.2,.6,uNight));/* ヴェガ：嵐の下でも昼は見えるように明るめにする */}/* 日なたの色をあらかじめ付けた面（検問所の門と塔）にも、古びた肌と土の素材を描く */if(vk<.8){float nl=dot(n,uSun);c*=min(uLight,vec3(1.))*mix(1.,mix(.76,1.03,nl>.001?landSh(vWorld,n)*smoothstep(0.,.25,nl):0.),uShK.x)*mix(1.,.9+.2*texture(uN1,vLoc.xz/40.+vLoc.y/31.).g,.8);}}
  else{vec3 a=vCol;float ao=mix(1.,landAO(vWorld,n,d),smoothstep(.3,.8,n.y));
    if(vKind<-.5){if(nl.y<0.)nl=-nl;vec3 N=nl;a=landGround(vLoc.xz-uOrg,vLoc.y,N,a,mix(vec4(.3,.2,0.,0.),vec4(0.,.95,0.,.8),clamp(vTx.x,0.,1.))/* 塩の浜（js/land.js の m[7]） */,vec2(200.),vec4(0.,0.,200.,200.),4.,d);c=landLit(a,n,normalize(mat3(uModel)*N),vWorld,d,ao);}
    else if(vk>.355&&vTx.x>90.&&vTx.y>.1&&vTx.y<.34)c=riverCol(n,nl,vk,d); // 流れる川（js/river.js）
    // ぬれた地面・水・油（js/sites.js の stSkin）：0.36＝乾いた地面〜0.49＝液。vTx.x が1.5より上なら油（固まった所は細かくひび割れ、割れ目に油が光る）
    else if(vk>.355&&(vTx.y>.1||vTx.y<-.35&&vTx.y>-.5)){/* 印（vTx.y＝0.2か−0.4）のある面だけ。印がないと、街のつやのある面（0.4）まで水になる */float g=clamp((vk-.36)/.13,0.,1.),tar=step(1.5,vTx.x),kn=1.-smoothstep(25.,110.,d);vec2 p=vLoc.xz-uOrg;vec3 N=nl;a=landGround(p,vLoc.y,N,a,vec4(.25,.25,0.,0.),vec2(200.),vec4(0.,0.,200.,200.),4.,d);
      vec4 T1=texture(uN1,p/7.),T2=texture(uN1,p/23.);if(tar<.5&&g>.3)g=clamp(g+((T1.g-.5)*.34+(texture(uN1,p/2.3).b-.5)*.2*kn)*smoothstep(.3,.6,g)*(1.-smoothstep(.95,1.,g)),0.,1.);/* 水ぎわを、網の目でなく細かい模様で崩す */float wt=smoothstep(.05,.7,g),lq=smoothstep(.86,.97,g);vec3 b=vCol*(1.+(T1.g-.5)*.5*kn*(1.-lq)+(T2.a-.5)*.3*(1.-.6*lq));
      float c0=texture(uN2,p/9.+.2).r,c1=texture(uN2,p/31.+.6).r,cr=tar*(1.-lq)*smoothstep(.08,.3,g)*max((1.-smoothstep(.03,.15,c0))*kn,(1.-smoothstep(.02,.07,c1))*.9);
      b=mix(b*(1.+tar*(1.-lq)*(c0-.4)*.35*kn),vec3(.035,.032,.038),cr);g=max(g,cr*.9);a=mix(a,b,wt);
      vec2 rp=(vec2(T1.b,T1.r)-.5)*mix(.55*(1.-tar*.5),.035,lq)*kn+(vec2(T2.r,T2.g)-.5)*mix(.25,.03,lq);N=normalize(mix(N,nl,wt)+vec3(rp.x,0.,rp.y)*wt);vec3 q=normalize(mat3(uModel)*N);c=landLit(a,n,q,vWorld,d,ao);
      vec3 V=normalize(uEye-vWorld),R=reflect(-V,q);float fr=mix(.13,.025,tar)+.87*pow(1.-clamp(dot(V,q),0.,1.),mix(3.2,5.,tar)),up=smoothstep(-.05,mix(.22,.55,tar),R.y);vec3 sky=mix(uFog,vec3(.36,.52,.74)*min(uLight,vec3(1.1)),up*.85);
      float gl2=smoothstep(.2,1.,g);c=mix(c,sky,clamp(fr*1.15,0.,.82)*gl2*mix(.55,1.,lq));c+=uSC*pow(max(dot(R,uSun),0.),mix(28.,260.,lq))*mix(.10,1.1,lq)*gl2*landSh(vWorld,n)*step(.001,dot(n,uSun));}
    else if(vTx.y>.345&&vTx.y<.52){vec3 dn;int wm=vTx.y<.356?vTx.y<.35?9:10:vTx.y<.3585?11:int((vTx.y-.34)*50.+.5);a=wm==11?ruinMat(a,nl,d,dn):wm>8?shipMat(a,wm,nl,d,dn):wallMat(a,wm,nl,d,dn);c=landLit(a,n,normalize(n+mat3(uModel)*dn/max(.3,length(uModel[0].xyz))),vWorld,d,ao);} // 街の壁の素材（js/wall-gl.js）
    else{vec3 w=abs(nl);w=w*w;w/=w.x+w.y+w.z;float k1=1.-smoothstep(150.,900.,d),k0=1.-smoothstep(18.,90.,d);
      vec4 x1=texture(uN1,vLoc.zy/26.),y1=texture(uN1,vLoc.xz/26.),z1=texture(uN1,vLoc.xy/26.),M=x1*w.x+y1*w.y+z1*w.z;
      vec4 x0=texture(uN1,vLoc.zy/5.),y0=texture(uN1,vLoc.xz/5.),z0=texture(uN1,vLoc.xy/5.),F=x0*w.x+y0*w.y+z0*w.z;
      float sk=mix(texture(uN2,vec2(vLoc.x/30.,vLoc.y/90.)).a,texture(uN2,vec2(vLoc.z/30.,vLoc.y/90.)).a,step(w.z,w.x)),wall=1.-smoothstep(.5,.8,nl.y);
      a*=1.+(((M.g-.5)*.46+(M.a-.5)*.24)*k1*(1.-.62*uHs)+(F.b-.5)*.34*k0*(1.-.35*uHs))*uTn[3].w;a*=mix(1.,.74+.5*sk,wall*(.35+.65*k1)*(.8-.42*uHs));
      a=mix(a,vec3(.74,.60,.44)*(.8+.4*M.r),smoothstep(.65,.95,nl.y)*smoothstep(.45,.7,M.a)*.38*k1*(1.-smoothstep(.98,1.12,a.b/max(a.r,.01))));
      // 鉱石の筋（stSeam）：vTx.x＝鉱石の種類（1 鉄・2 銅・3 銀・4 石炭）。ふちはざらざらに崩し、中は母岩と鉱石のまだら
      float ob=0.;if(vTx.x>.5&&abs(vTx.y)<.1){float s=(vk-.11)/.23*24.-12.+(M.g-.5)*3.6+(M.b-.5)*1.8+(F.b-.5)*1.5*k0;s*=mix(.45,2.6,smoothstep(.3,.7,texture(uN1,vec2(vLoc.x+vLoc.y*.6,vLoc.z-vLoc.y*.6)/47.).g));/* 太い所・細い所・途切れる所 */float e=abs(s);ob=1.-smoothstep(.55,1.15,e);float pt=smoothstep(.36,.56,F.r*.55*k0+M.r*(1.-.55*k0)),ty=vTx.x;
        vec3 lo=ty<1.5?vec3(.33,.13,.075):ty<2.5?vec3(.13,.23,.19):ty<3.5?vec3(.36,.36,.38):vec3(.030,.029,.034),hi=ty<1.5?vec3(.66,.35,.18):ty<2.5?vec3(.36,.50,.40):ty<3.5?vec3(.86,.85,.82):vec3(.12,.12,.14);
        a=mix(a,a*vec3(.62,.54,.50),(1.-smoothstep(.9,3.2,e))*.8);a=mix(a,mix(a*.72,mix(lo,hi,clamp(F.g*.7+M.a*.5-.1,0.,1.)),.25+.75*pt),ob);ob*=pt;}
      vec3 q=normalize(n+mat3(uModel)*(vec3(M.r-.5,M.g-.5,M.a-.5)*.5*k1+vec3(F.b-.5,F.r-.5,F.g-.5)*.5*k0)*.6/max(.3,length(uModel[0].xyz)));
      c=landLit(a,n,q,vWorld,d,ao);if(ob>.01&&vTx.x!=2.)c+=uSC*ob*pow(max(dot(reflect(-normalize(uEye-vWorld),q),uSun),0.),22.)*.22*landSh(vWorld,n)*step(.001,dot(n,uSun));}}
  return mix(grade(c),uFog,airT(d,vWorld.y-uEye.y));}
// 運転中の車両：風景と同じ日の向き・影で照らす
vec3 vehLit(vec3 a,vec3 n){float nl=max(0.,dot(n,uSun)),s=nl>.001?landSh(vWorld,n):0.;vec3 am=uAmb*(.98+.34*n.y)+vec3(uTn[7].z),ad=vec3(0.);
  // 映画の風景（js/cine.js）：車体も砂と同じ空気の中に置く。強さ uCv は調整パネルの cnVeh。塗装の色は残し、砂は上を向く面とすそにだけ薄くかぶせる
  if(uCv>.01){vec3 V=normalize(uEye-vWorld);float k=min(uCv,1.5),k1=min(k,1.),y=max(vWorld.y,0.),dn=.5-.5*n.y,lo=1.-smoothstep(0.,6.,y),hm=uHu>.5?0.:1.;
    vec4 T=textureLod(uN1,vLoc.xz/11.+vLoc.y*vec2(.071,.053),2.);float st=textureLod(uN1,vec2((vLoc.x+vLoc.z)/2.3,vLoc.y/14.),1.).b,m=T.r*.55+st*.45; // st＝雨と風で縦に流れた砂のむら
    float ds=clamp(smoothstep(.40,.95,n.y)*(.18+.62*smoothstep(.36,.62,T.r))+(1.-smoothstep(.0,3.4,y+(m-.5)*3.))*.42,0.,.46)*hm*k;
    float l=dot(a,vec3(.3,.59,.11));a=mix(a*(1.+(m-.5)*.22*hm*k),vec3(.80,.60,.40)*(.44+.66*l),ds);                  // うっすらかぶった砂
    float sd=dot(n.xz,normalize(uSun.xz+vec2(1e-4)));                                                               // 日の側の空は明るく、反対側は暗い：影の中の面にも向きの差が出る
    vec3 sky=uAmb*mix(vec3(.80,.80,.84),vec3(1.10,1.07,1.02),clamp(.5+.42*sd+.38*n.y,0.,1.))*(1.-.22*lo*dn);am=mix(am,sky,k1);
    am+=uSC*vec3(.62,.40,.23)*(.30+.22*max(uSun.y,0.))*dn*(.25+.75*lo)*(.75+.25*sd)*k;                              // 日の当たる砂からの照り返し（低い所ほど強い）
    if(s>0.){float bk=max(dot(-V,uSun),0.),fr=pow(1.-max(dot(n,V),0.),3.);ad=uSC*s*(pow(max(dot(reflect(-V,n),uSun),0.),14.)*(.08+.55*bk)+fr*bk*.9)*smoothstep(0.,.12,nl)*k*(1.-ds);}} // 逆光のとき、日をかすめる面とふちが光る
  return (a*(am+uSC*.78*nl*s)+ad)*uLight*uTn[7].y;}
void main(){
  vec2 tdx=dFdx(vTx),tdy=dFdy(vTx);
  // 脚・腕などは部屋の中に入る部分を描かない（作者の指示 2026-12-16）
#ifdef K_VEH
  if(uClip>1.5){vec3 q=(uVInv*vec4(vWorld,1.)).xyz;int i=int(floor(q.x+uRG.x*.5)),j=int(floor(q.z+uRG.y*.5));int k=int(uCE.w+.5);float y=q.y-uRG.w-uCE.w*uRH.x;
    if(!(uClip>2.5&&y>-.02&&i>=0&&j>=0&&float(i)<uRG.x&&float(j)<uRG.y&&rmAt(i,j,k)&&y<uRH.y*rmH(i,j,k)-.02)&&inCut(q))discard;}
  else if(uClip>0.5){vec3 q=(uVInv*vec4(vWorld,1.)).xyz;float fx=q.x+uRG.x*.5,fz=q.z+uRG.y*.5,fy=(q.y-uRG.w)/uRH.x;
    int i=int(floor(fx)),j=int(floor(fz)),k=int(floor(fy));
    if(i>=0&&j>=0&&k>=0&&float(i)<uRG.x&&float(j)<uRG.y&&float(k)<uRG.z){float yy=q.y-uRG.w-float(k)*uRH.x;
      if(yy>0.01&&rmAt(i,j,k)&&yy<uRH.y*rmH(i,j,k)-0.01){float e=0.085,ax=fx-float(i),az=fz-float(j);
        if(!((ax<e&&!rmAt(i-1,j,k))||(ax>1.-e&&!rmAt(i+1,j,k))||(az<e&&!rmAt(i,j-1,k))||(az>1.-e&&!rmAt(i,j+1,k))))discard;}}}
#endif
  if(vHole>75.)discard; // 近くの街の粗い地面は描かない
  if(uShd>.5){o=vec4(1.);return;} // 影の絵は奥行きだけを使うので、色は計算しない
  vec3 n=normalize(vNor);float sh=0.56+0.44*max(0.,dot(n,uLD));vec3 c;
  // 汚れ（作者が選択 2026-12-18）：部品の汚れの段階は kind の10の位（1＝使い込み・2＝さびだらけ）。無ければ uDirt
  float vk=vKind,dl=uDirt;if(vk<-.5)vk=-vk-1.;if(vk>9.5){dl=floor(vk/10.+0.001);vk-=dl*10.;}
#ifdef K_LAND
  if(uLand>.5){c=landCol(n,vk);o=vec4(mix(c,uTint.rgb,uTint.a),uAlpha);return;} // 運転中の風景（js/land.js）
#endif
#ifdef K_VEH
  vec3 dq=vec3(0),dm=vec3(0,1,0);if(uDOn>0.5){dq=(uDInv*vec4(vWorld,1.)).xyz;dm=normalize(mat3(uDInv)*n);}
  if(vk>2.5){c=uGlass;if(uDOn>0.5)c=dmgGlass(c,dq);}
#else
  if(vk>2.5)c=uGlass;
#endif
  else if(vk>1.5)c=uNight>0.3?uTn[8].rgb:vCol*sh*uLight;
  else if(vk>0.5)c=vk<0.65?vCol*mix(vec3(1.),min(uLight*1.4,vec3(1.)),smoothstep(.2,.6,uNight)):vk<0.8?vCol*min(uLight,vec3(1.)):vCol; // 0.7＝影をつけず、昼夜の明るさだけに合わせる（遠くの白い物）
  else{vec3 a=vCol;float hg=0.,dk=1.;
#ifdef K_HUM
    {float pl;vec3 hn=n;vec3 ha=humA(hn,hg,pl);if(pl<.5){a=ha;n=hn;sh=.56+.44*max(0.,dot(n,uLD));}else hg=.05;}
#endif
#ifdef K_VEH
    if(vk>0.1&&uPaint.a>0.5){float l=dot(vCol,vec3(.3,.59,.11));vec3 pc=uPaint.rgb;if(uPat>0.5){float t=patK(vLoc);pc=t>1.5?uPc3:(t>0.5?uPc2:pc);}a=pc*(uPRef>0.?clamp(pow(l/uPRef,.4),.72,1.22):clamp(l/0.4,0.35,1.7));}
    //@MTL_C
    if(dl>0.5)a=max(vec3(0.),mix(a,grime(a,n,dl),uTn[8].w));if(uDOn>0.5)a=dmgCol(a,dq,dm,dk);
#endif
#ifdef K_LAND
    c=a*sh*uLight;
#else
    c=uLand>1.5?vehLit(a*dk,n):a*sh*dk*uLight;
#endif
    if((vk>.05&&vk<.1)||(vk>.35&&vk<.5)){vec3 hv=normalize(normalize(uEye-vWorld)+uLD);float hs=max(0.,dot(n,hv));c+=(pow(hs,40.)*.34+pow(hs,9.)*.03)*uTn[7].w*uLight*dk;}if(hg>0.){vec3 hv=normalize(normalize(uEye-vWorld)+uLD);c+=pow(max(0.,dot(n,hv)),26.)*hg*uLight;}} // つや（部品の gl）
  if(uFogOn>1.5){float d=distance(vWorld,uEye)*(1.-0.8*clamp((vWorld.y-uEye.y+5.)/170.,0.,1.));float t=clamp((d-uFogD.x)/max(1.,uFogD.y),0.,1.);t=1.-(1.-t)*(1.-t);if(uFogOn>2.99&&t>0.985)discard;c=mix(c,uFog,t*min(1.,uFogOn-2.));}
  else if(uFogOn>0.5){float d=distance(vWorld,uEye);c=mix(c,uFog,clamp((d-uFogD.x)/max(1.,uFogD.y),0.,.88));}
  c=mix(c,uTint.rgb,uTint.a);
  o=vec4(c,uAlpha);
}`;
const VS_MAIN=`#version 300 es
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aKind;in vec2 aWrap;in vec4 aHum;out vec4 vHum;
uniform mat4 uVP,uModel;uniform float uTravel,uSpan;
uniform vec4 uHole;uniform vec2 uHoleE;uniform vec3 uEye;out float vHole;out vec2 vTx;
out vec3 vCol;out vec3 vWorld;out float vKind;out vec3 vNor;out vec3 vLoc;
void main(){
  vec3 p=aPos;vLoc=aPos;vHole=0.;vHum=aHum;vTx=aWrap;
  if(aKind<-.5){vec2 hd=abs(p.xz-uHole.xy);vHole=min(uHole.z-max(hd.x,hd.y),uHole.w-distance(p.xz,uHoleE));p.y-=30.*smoothstep(0.,60.,vHole);} // 街の粗い地面：細かい地面のある近くでは下へ沈める
  if(aWrap.y>0.5){float v=mod(aWrap.x-uTravel+uSpan*0.5,uSpan)-uSpan*0.5;p.x+=v-aWrap.x;}
  vec4 w=uModel*vec4(p,1.);vWorld=w.xyz;vNor=mat3(uModel)*aNor;vCol=aCol;vKind=aKind;gl_Position=uVP*w;
  if(aWrap.y<-.1&&aWrap.y>-.5){vec3 e=uEye-w.xyz;float L=length(e);vec4 q=uVP*vec4(w.xyz+e/L*min(L*.4,(.12+.0012*L)*(1.+1.5*aWrap.x)),1.);gl_Position.z=q.z/q.w*gl_Position.w;} // 面に貼った板：奥行きだけ手前に（js/seat.js）
}`;
const VS_LINK=`#version 300 es
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aKind;
in vec4 iA;in vec4 iB;
uniform mat4 uVP;uniform vec3 uRust;
out vec3 vCol;out vec3 vWorld;out float vKind;out vec3 vNor;out vec3 vLoc;out float vHole;out vec2 vTx;out vec4 vHum;
void main(){vHole=0.;vTx=vec2(0.);vHum=vec4(0.,0.,0.,-9.);
  vec2 t=iA.zw;vec2 nn=vec2(t.y,-t.x);
  vec3 w=vec3(iA.x+t.x*aPos.x+nn.x*aPos.y,iA.y+t.y*aPos.x+nn.y*aPos.y,iB.x+aPos.z*iB.y);
  vNor=vec3(t.x*aNor.x+nn.x*aNor.y,t.y*aNor.x+nn.y*aNor.y,aNor.z*iB.y);
  vec3 c=aCol;if(aKind>0.5&&aKind<1.5)c=mix(c,uRust,iB.z*0.45);else if(aKind>1.5)c=mix(c,uRust,iB.w*0.25);
  vCol=c;vKind=0.;vWorld=w;vLoc=w;gl_Position=uVP*vec4(w,1.);
}`;
const VS_LINE=`#version 300 es
in vec3 aPos;in vec4 aCol;uniform mat4 uVP,uModel;uniform float uTravel,uSpan;out vec4 vC;out vec3 vWorld;
void main(){vC=aCol;vec4 w=uModel*vec4(aPos,1.);vWorld=w.xyz;gl_Position=uVP*w;}`;
const FS_LINE=`#version 300 es
precision highp float;in vec4 vC;in vec3 vWorld;uniform float uAlpha;
uniform float uClip;uniform mat4 uVInv;uniform highp sampler2D uRoom;uniform vec4 uRG;uniform vec2 uRH;uniform vec3 uLEye,uLFog;
out vec4 o;
bool rmAt(int i,int j,int k){return texelFetch(uRoom,ivec2(i+1,k*(int(uRG.y)+2)+j+1),0).r>0.1;}
float rmH(int i,int j,int k){return texelFetch(uRoom,ivec2(i+1,k*(int(uRG.y)+2)+j+1),0).r;}
uniform vec4 uCE;
// 車内を見るとき：この点の奥に、今の階の部屋の中（低い手前の壁より上、天井より下）が見えるか。uCE＝視点（車両の中の位置）と今の階
bool inCut(vec3 q){vec3 e=uCE.xyz,d=q-e,h=vec3(uRG.x*.5,0.,uRG.y*.5);float y0=uRG.w+uCE.w*uRH.x;vec3 a=vec3(-h.x,y0,-h.z),b=vec3(h.x,y0+uRH.y,h.z);
  d+=vec3(equal(d,vec3(0.)))*1e-5;vec3 u=(a-e)/d,v=(b-e)/d,m=min(u,v),M=max(u,v);float t0=max(1.,max(m.x,max(m.y,m.z))),t1=min(M.x,min(M.y,M.z));if(t1<=t0)return false;
  int n=int(clamp(ceil(length(d.xz)*(t1-t0)*4.),1.,64.)),k=int(uCE.w+.5);
  for(int s=0;s<n;s++){vec3 p=e+d*mix(t0,t1,(float(s)+.5)/float(n));int i=int(floor(p.x+h.x)),j=int(floor(p.z+h.z));float r=rmH(i,j,k);if(r>.1&&p.y>y0+.5*r&&p.y<y0+uRH.y*r)return true;}
  return false;}
void main(){
  if(uClip>1.5){vec3 q=(uVInv*vec4(vWorld,1.)).xyz;int i=int(floor(q.x+uRG.x*.5)),j=int(floor(q.z+uRG.y*.5));int k=int(uCE.w+.5);float y=q.y-uRG.w-uCE.w*uRH.x;
    if(!(uClip>2.5&&y>-.02&&i>=0&&j>=0&&float(i)<uRG.x&&float(j)<uRG.y&&rmAt(i,j,k)&&y<uRH.y*rmH(i,j,k)-.02)&&inCut(q))discard;}
  else if(uClip>0.5){vec3 q=(uVInv*vec4(vWorld,1.)).xyz;float fx=q.x+uRG.x*.5,fz=q.z+uRG.y*.5,fy=(q.y-uRG.w)/uRH.x;
    int i=int(floor(fx)),j=int(floor(fz)),k=int(floor(fy));
    if(i>=0&&j>=0&&k>=0&&float(i)<uRG.x&&float(j)<uRG.y&&float(k)<uRG.z){float yy=q.y-uRG.w-float(k)*uRH.x;
      if(yy>0.01&&rmAt(i,j,k)&&yy<uRH.y*rmH(i,j,k)-0.01){float e=0.085,ax=fx-float(i),az=fz-float(j);
        if(!((ax<e&&!rmAt(i-1,j,k))||(ax>1.-e&&!rmAt(i+1,j,k))||(az<e&&!rmAt(i,j-1,k))||(az>1.-e&&!rmAt(i,j+1,k))))discard;}}}
  float fa=1.;if(uLFog.z>0.){float t=clamp((distance(vWorld,uLEye)-uLFog.x)/max(1.,uLFog.y),0.,1.);fa=1.-(1.-(1.-t)*(1.-t))*uLFog.z;}
  o=vec4(vC.rgb,vC.a*uAlpha*fa);}`;
const VS_SPR=`#version 300 es
in vec3 aPos;in vec2 aCorner;in vec4 aCol;in float aSize;uniform mat4 uVP;uniform vec3 uR,uU;out vec4 vC;out vec2 vK;
void main(){vC=aCol;vK=aCorner;gl_Position=uVP*vec4(aPos+(uR*aCorner.x+uU*aCorner.y)*aSize,1.);}`;
const FS_SPR=`#version 300 es
precision highp float;in vec4 vC;in vec2 vK;out vec4 o;void main(){float d=length(vK);if(d>1.)discard;o=vec4(vC.rgb,vC.a*(1.-smoothstep(0.35,1.,d)));}`;
/* 描く手順（シェーダー）の準備は、初めて開いたときに1分近くかかることがある。準備を頼むだけの glPre と、終わりを待つ glLinked に分けてある。
   js/title.js が、頼んだ物が終わる（glBusy が false）まで画面を止めずに待ってから glInit・ldInit を呼ぶ。終わる前に mkProg を呼ぶと、終わるまで画面が固まる */
const GLPX=gl&&gl.getExtension('KHR_parallel_shader_compile'),GLPRE=new Map();
function glLink(vs,fs,loc,tf){const k=vs+fs,w=GLPRE.get(k);if(w){GLPRE.delete(k);return w;}
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s;},p=gl.createProgram();p._s=[sh(gl.VERTEX_SHADER,vs),sh(gl.FRAGMENT_SHADER,fs)];
  for(const s of p._s)gl.attachShader(p,s);for(const n in loc||{})gl.bindAttribLocation(p,loc[n],n);if(tf)gl.transformFeedbackVaryings(p,tf,gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);return p;}
function glLinked(p){if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error([...p._s.map(s=>gl.getShaderInfoLog(s)),gl.getProgramInfoLog(p)].filter(Boolean).join('\n'));p._s=null;}
// bg＝始めるときには待たない物（人・風景）。遊び始めたあと、裏で終わったら使う
const GLBGQ=[];let glGo=false; // glBgGo までは頼まずにためておく（先に頼むと、始めるのに要る物の準備が後回しになる）
function glPre(vs,fs,loc,bg){if(!gl)return;if(bg&&!glGo){GLBGQ.push([vs,fs,loc]);return;}vs=humVs(vs,fs);const k=vs+fs;if(!GLPRE.has(k)){const p=glLink(vs,fs,loc);p._bg=!!bg;GLPRE.set(k,p);}}
const glWait=p=>!!GLPX&&!gl.isContextLost()&&!gl.getProgramParameter(p,GLPX.COMPLETION_STATUS_KHR);
function glBusy(){return[...GLPRE.values()].some(p=>!p._bg&&glWait(p));}
const humVs=(vs,fs)=>/in vec4 vHum;/.test(fs)&&!/vHum/.test(vs)?vs.replace(/void main\(\)\s*\{/,m=>'out vec4 vHum;\n'+m+'vHum=vec4(0.,0.,0.,-9.);'):vs;
function mkProg(vs,fs,loc){vs=humVs(vs,fs);/* 人の塗り方の値。FS_MAIN を使うほかの描き方（石と草・街の家など）では「人ではない」を渡す */
  const p=glLink(vs,fs,loc);glLinked(p);
  const u={},a={};const nu=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<nu;i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}
  const na=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);for(let i=0;i<na;i++){const n=gl.getActiveAttrib(p,i).name;a[n]=gl.getAttribLocation(p,n);}
  if(u.uSkin){gl.useProgram(p);gl.uniform1i(u.uSkin,2);}if(u.uVN){gl.useProgram(p);gl.uniform1i(u.uVN,5);}
  tnReg(p,u);return{p,u,a};
}
// PM＝今の描き方。ふだんは車両（PV）、運転中の風景を描く間だけ風景（PG）に替わる（js/land.js の landBegin〜landDone）。PH＝人（js/human.js）。PU＝パワードスーツ（js/suit.js）
let PM,PL,PN,PS,PV,PG=null,PH=null,PU=null;
const VLOC={aPos:0,aNor:1,aCol:2,aKind:3,aWrap:4,aHum:5}; // 3つの描き方で同じ形を使い回すので、点の並びの番号をそろえる
const fsKind=(s,k)=>s.replace('\n',()=>'\n#define K_'+k+' 1\n');
// 車体の汚れ・傷のもとになる「でたらめな値」は、車両の描き方でだけ、計算の代わりに64×64×64の表（vnTex）から読む。計算だと1点で100回近くくり返し、車体の色の重さの約3分の1を占めていた（2026-12-23）
const VN_TAB='uniform highp sampler3D uVN;float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return textureLod(uVN,(i+f+.5)/64.,0.).r;}';
const FS_VEH=mtlVeh(FS_MAIN.replace(/float vn\(vec3 x\)\{[\s\S]*?f\.z\);\}/,()=>VN_TAB));
function vnTex(){const N=64,D=new Uint8Array(N*N*N);let s=12345;for(let i=0;i<D.length;i++){s=(Math.imul(s^s>>>15,0x2c1b3c6d)+0x9E3779B9)|0;D[i]=Math.imul(s^s>>>13,0x297a2d39)>>>24;}
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_3D,gl.createTexture());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texStorage3D(gl.TEXTURE_3D,1,gl.R8,N,N,N);gl.texSubImage3D(gl.TEXTURE_3D,0,0,0,0,N,N,N,gl.RED,gl.UNSIGNED_BYTE,D);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,k,gl.LINEAR);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.activeTexture(gl.TEXTURE0);}
const FS_CAR=fsKind(FS_VEH,'VEH'),FS_HUM=fsKind(FS_VEH,'HUM'),FS_LNK=fsKind(FS_MAIN,'VEH'),FS_LOB=fsKind(FS_MAIN,'LAND');
glPre(VS_MAIN,FS_CAR,VLOC);glPre(VS_LINK,FS_LNK);
function glInit(){if(!gl)return;vnTex();PM=PV=mkProg(VS_MAIN,FS_CAR,VLOC);PL=mkProg(VS_LINE,FS_LINE);PN=mkProg(VS_LINK,FS_LNK);PS=mkProg(VS_SPR,FS_SPR);}
// 人と風景の準備を裏で頼む（js/title.js が、車両の分が終わってから呼ぶ）
function glBgGo(){if(!gl||glGo)return;glGo=true;GLBGQ.unshift([VS_MAIN,FS_LOB,VLOC],[VS_MAIN,FS_HUM,VLOC]);GLBGQ.push([VS_HS,FS_LOB],[VS_HS,FS_SHD],[VS_DEB,FS_LOB]);glPump();}
// 一度に2つまで。全部を一緒に頼むと、始まった直後の画面が引っかかる
function glPump(){let n=0;for(const p of GLPRE.values())if(p._bg&&glWait(p))n++;for(;n<2&&GLBGQ.length;n++){const q=GLBGQ.shift();glPre(q[0],q[1],q[2],1);GLSUB.add(q[1]+q[0]);}if(GLBGQ.length)setTimeout(glPump,100);}
const GLSUB=new Set();function glBgK(vs,fs){if(!GLSUB.has(fs+vs))return false;const p=GLPRE.get(humVs(vs,fs)+fs);return!p||!glWait(p);} // 裏の準備が終わったか
function humReady(){if(PH)return true;if(!glBgK(VS_MAIN,FS_HUM))return false;PH=mkProg(VS_MAIN,FS_HUM,VLOC);if(LAND.s)ldSmp(PH);gl.useProgram(PM.p);return true;}
let GLDRV=false;function drvReady(){if(GLDRV)return true;if(!glBgK(VS_MAIN,FS_LOB)||![CN_VOL,CN_BLR,CN_DWN,CN_UPS,CN_FIN].every(f=>glBgK(PEN_VS,f)))return false;PG=mkProg(VS_MAIN,FS_LOB,VLOC);ldSmp(PG);gl.useProgram(PM.p);return GLDRV=true;}
function drvWaitUi(on){let e=document.getElementById('drvWait');if(!on){if(e)e.remove();return;}if(e)return;e=document.createElement('div');e.id='drvWait';e.textContent='荒野を準備しています…';e.setAttribute('role','status');e.style.cssText='position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:3;background:rgba(20,18,16,.8);color:#eee;border-radius:10px;padding:10px 16px;font-size:15px;pointer-events:none';document.body.appendChild(e);}
/* ---- メッシュ作成 ---- */
const STRIDE=12; // pos3 nor3 col3 kind1 wrap2
const _colCache={};
function parseRGBA(s){if(_colCache[s])return _colCache[s];const m=s.match(/[\d.]+/g).map(Number);const r=[m[0]/255,m[1]/255,m[2]/255,m.length>3?m[3]:1];_colCache[s]=r;return r}
// なめらかな面（部品の sm）：同じ点に集まる面の向きをならす。角（約46°より折れた所）はそのまま残す
function smoothN(F){const M=new Map(),K=q=>Math.round(q[0]*2e3)*73856093^Math.round(q[1]*2e3)*19349663^Math.round(q[2]*2e3)*83492791;
  const ks=F.map(f=>f.v.map(q=>{const k=K(q);let a=M.get(k);if(!a)M.set(k,a=[]);if(!f.hd)a.push(f.n)/* hd＝角を立てたままの面 */;return k;}));
  return F.map((f,i)=>f.hd?f.v.map(()=>f.n):ks[i].map(k=>{const n=f.n;let x=0,y=0,z=0;for(const m of M.get(k))if(m[0]*n[0]+m[1]*n[1]+m[2]*n[2]>0.69){x+=m[0];y+=m[1];z+=m[2];}const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l];}));}
// 頂点を書き込む入れ物。毎回新しい並びを作ると、部品を変えるたびに片付けの時間がかかるので、使い回す（2026-12-23）。返す T・Lv は次に呼ぶまでの間だけ正しい
let GTb=new Float32Array(1<<20),GTn=0,GLb=new Float32Array(1<<16),GLn=0;
const gGrow=(b,n)=>{const q=new Float32Array(b.length*2);q.set(b.subarray(0,n));return q;};
function gT(a,b,c,d,e,f,g,h,i,j,k,l){if(GTn+12>GTb.length)GTb=gGrow(GTb,GTn);const t=GTb;let n=GTn;t[n++]=a;t[n++]=b;t[n++]=c;t[n++]=d;t[n++]=e;t[n++]=f;t[n++]=g;t[n++]=h;t[n++]=i;t[n++]=j;t[n++]=k;t[n++]=l;GTn=n;}
function gL(a,b,c,d,e,f,g){if(GLn+7>GLb.length)GLb=gGrow(GLb,GLn);const t=GLb;let n=GLn;t[n++]=a;t[n++]=b;t[n++]=c;t[n++]=d;t[n++]=e;t[n++]=f;t[n++]=g;GLn=n;}
// 面積（起動の組み立てでも使うので、ここに置く。塗装の js/paint-cat.js も使う）
function ptArea(v){let x=0,y=0,z=0;const o=v[0];for(let i=1;i+1<v.length;i++){const a=v[i],b=v[i+1],p=a[0]-o[0],q=a[1]-o[1],r=a[2]-o[2],s=b[0]-o[0],t=b[1]-o[1],u=b[2]-o[2];x+=q*u-r*t;y+=r*s-p*u;z+=p*t-q*s;}return Math.hypot(x,y,z)/2;}
// つぶれて見えない三角形か（円すいの先など、2つの点が重なる面から出る）
const gFlat=(a,b,c)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2],p=y*w-z*v,q=z*u-x*w,r=x*v-y*u;return p*p+q*q+r*r<1e-18;};
// へこみも、ねじれもない多角形か
function gConvex(v,n){const k=v.length,o=v[0];let s=0;for(let i=0;i<k;i++){const a=v[i],b=v[(i+1)%k],c=v[(i+2)%k],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-b[0],p=c[1]-b[1],w=c[2]-b[2],t=(y*w-z*p)*n[0]+(z*u-x*w)*n[1]+(x*p-y*u)*n[2];if(Math.abs((a[0]-o[0])*n[0]+(a[1]-o[1])*n[1]+(a[2]-o[2])*n[2])>1e-4)return false;if(Math.abs(t)<1e-12)continue;if(!s)s=Math.sign(t);else if(s*t<0)return false;}return s!==0;}
// ほかの部品の中に埋まって、どこからも見えない面を集める（2026-12-27。箱を重ねて作る車両では、移動要塞の部屋で面の4分の1がこれだった）。
// 埋めている側は、穴のない閉じた形で、へこみのない物（箱・面取りした箱・筒など）だけ。面のすべての点がその中か表面にあり、表面に重なる面は向きが反対のときだけ「見えない」とする。だから外から見た絵は変わらない。
// 同じかたまりの中だけで調べる（別々に動く物・消える物どうしでは調べない）
function hidSolid(p){const F=p.faces,put=s=>s;/* 結果は覚えない：部品の点を、あとからその場で動かす作りがあり、古い形で隠してしまうため */if(!F||F.length<5||F.length>40||p.em||p.glass||p.win||p.sun||p.wrapX!=null)return put(null);
  let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(const f of F){if(!f.v||f.rv||f.ek||f.wk||f.gd)return put(null);for(const v of f.v){if(v[0]<x0)x0=v[0];if(v[0]>x1)x1=v[0];if(v[1]<y0)y0=v[1];if(v[1]>y1)y1=v[1];if(v[2]<z0)z0=v[2];if(v[2]>z1)z1=v[2];}}
  const a=x1-x0,b=y1-y0,c=z1-z0;if(!(Math.min(a,b,c)>=.02&&Math.max(a,b,c)>=.08))return put(null);
  let sx=0,sy=0,sz=0,S=0;const P=[];for(const f of F){const v=f.v,n=f.n;let nx=0,ny=0,nz=0;for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length];nx+=(p[1]-q[1])*(p[2]+q[2]);ny+=(p[2]-q[2])*(p[0]+q[0]);nz+=(p[0]-q[0])*(p[1]+q[1]);}const A=Math.hypot(nx,ny,nz)/2;if(A<1e-9)continue;sx+=n[0]*A;sy+=n[1]*A;sz+=n[2]*A;S+=A;const d=n[0]*v[0][0]+n[1]*v[0][1]+n[2]*v[0][2];if(!P.some(q=>Math.abs(q[3]-d)<1e-4&&q[0]*n[0]+q[1]*n[1]+q[2]*n[2]>.9999))P.push([n[0],n[1],n[2],d]);}
  if(Math.hypot(sx,sy,sz)>S*1e-3)return put(null);for(const f of F)for(const v of f.v)for(const q of P)if(q[0]*v[0]+q[1]*v[1]+q[2]*v[2]>q[3]+2e-4)return put(null);
  return put({p,x0,y0,z0,x1,y1,z1,P});}
function hidFaces(parts){const G=new Map(),C=2,H=new Set(),e=1e-4;let any=0;
  for(const p of parts){const s=hidSolid(p);if(!s)continue;any=1;for(let x=Math.floor((s.x0-e)*C);x<=Math.floor((s.x1+e)*C);x++)for(let y=Math.floor((s.y0-e)*C);y<=Math.floor((s.y1+e)*C);y++)for(let z=Math.floor((s.z0-e)*C);z<=Math.floor((s.z1+e)*C);z++){const k=(x+512)*1048576+(y+512)*1024+z+512,L=G.get(k);if(L)L.push(s);else G.set(k,[s]);}}
  if(!any)return null;
  for(const p of parts){if(p.wrapX!=null||!p.faces)continue;for(const f of p.faces){const v=f.v;if(!v||f.rv)continue;const o=v[0],L=G.get((Math.floor(o[0]*C)+512)*1048576+(Math.floor(o[1]*C)+512)*1024+Math.floor(o[2]*C)+512);if(!L)continue;
    next:for(const s of L){if(s.p===p)continue;for(const q of v)if(q[0]<s.x0-e||q[0]>s.x1+e||q[1]<s.y0-e||q[1]>s.y1+e||q[2]<s.z0-e||q[2]>s.z1+e)continue next;
      for(const q of s.P){let on=true;for(const w of v){const d=q[0]*w[0]+q[1]*w[1]+q[2]*w[2]-q[3];if(d>e)continue next;if(d<-e)on=false;}if(on&&q[0]*f.n[0]+q[1]*f.n[1]+q[2]*f.n[2]>-.5)continue next;}
      H.add(f);break;}}}
  return H.size?H:null;}
const gF=Math.fround;function gLost(GS,kind,wf,r,g,b,n,a,big){if(!(kind>=0&&kind<.5)||wf<-.5)return;const key=(gF(gF(r)*255)|0)*65536+(gF(gF(g)*255)|0)*256+(gF(gF(b)*255)|0);let q=GS.get(key);if(!q)GS.set(key,q={n:0,a:0,b:0});q.n+=n;q.a+=a;if(big>q.b)q.b=big;}
function geomFromParts(parts,opt){
  opt=opt||{};GTn=GLn=0;const ink=opt.ink||0,HD=opt.hid?hidFaces(parts):null,GS=new Map();// GS＝送らなかった面の、色ごとの数と面積（塗装の判定 ptGpu が使う）
  for(const p of parts){
    const SN=p.sm?smoothN(p.faces):null;let fi=0;
    const kind0=p.em?1:p.sun?0.7:p.win?2:p.glass?3:0;const wx0=p.wrapX!=null?p.wrapX:0,wf0=p.wrapX!=null?1:p.wl?0.3:0;
    for(const f of p.faces){
      if(f.rv){for(const a of f.rv)gT(...a);continue;}/* 川の水面（js/river.js） */
      const c=f.c,cr=c[0]/255,cg=c[1]/255,cb=c[2]/255,n=f.n,v=f.v;
      // 色の付いた面は塗り替えられる印（0.25）。灰色・黒（ゴムや鉄）はそのまま
      let kind=kind0;if(!kind){const mx=Math.max(cr,cg,cb),mn=Math.min(cr,cg,cb);if(mx>0.16&&(mx-mn)/mx>0.17)kind=p.gl?0.4:0.25;else if(p.gl)kind=0.07;}{const dd=f.dt!=null?f.dt:p.dirt;if(!kind0&&dd)kind+=10*dd;}if(f.ek)kind=f.ek;if(f.wk)kind=f.wk;/* wk＝地面と同じ描き方（0.36）〜ぬれた面（0.49） */if(f.gd)kind=-1-kind0; // 街の粗い地面の印（近くでは描かない）
      const wx=f.dc?f.dc:f.mt&&!kind0?20+f.mt:wx0,wf=f.dc?(f.wk?-0.4:p.wl?-0.3:-0.25):f.wk?0.2:wf0; // −0.25＝面に貼った板、0.2・−0.4＝ぬれた地面の描き方をする面（−0.4は貼った板）
      const hd=HD&&HD.has(f),k0=GTn,fan=SN?v.length-2:v.length<5?v.length-2:v.length,was=f.nq?(SN?f.nq-2:f.nq):fan*(f.nw||1);// was＝減らす前の三角形の数
      if(hd){fi++;let b=0;const A=ptArea(v);if(v.length<5)for(let i=1;i+1<v.length;i++)b=Math.max(b,ptArea([v[0],v[i],v[i+1]]));else b=A/v.length;gLost(GS,kind,wf,cr,cg,cb,was,A,b*2);continue;}
      if(SN){const m=SN[fi++],Q=i=>{const q=v[i],k=m[i];gT(q[0],q[1],q[2],k[0],k[1],k[2],cr,cg,cb,kind,wx,wf);};for(let i=1;i+1<v.length;i++){Q(0);Q(i);Q(i+1);}if(was>fan)gLost(GS,kind,wf,cr,cg,cb,was-fan,0,0);continue;}
      if((f.pm||f.pc)&&!f.dc&&!f.wk){const U=f.pm?wlU(f):f.v.map(()=>wx),w=f.pm?f.pm===11?0.357:f.pm===11.2?0.3566:f.pm===12?0.358:f.pm===13?0.3591:f.pm===14?0.3597:f.pm>8?0.34+0.0065*(f.pm-8):0.34+0.02*f.pm:wf,Q=i=>{const q=v[i],a=f.pn?f.pn[i]:n,k=f.pc&&f.pc[i];gT(q[0],q[1],q[2],a[0],a[1],a[2],k?k[0]/255:cr,k?k[1]/255:cg,k?k[2]/255:cb,kind,U[i],w);};for(let i=1;i+1<v.length;i++){Q(0);Q(i);Q(i+1);}continue;} // 街の壁の素材（js/wall-gl.js）
      const P=(q)=>gT(q[0],q[1],q[2],n[0],n[1],n[2],cr,cg,cb,kind,wx,wf);
      if(f.ot){/* 鉱石の筋が通る面（js/mine.js の stSeam）：筋の真ん中からの遠さを点ごとに持たせ、絵は landCol が描く */for(let i=1;i+1<v.length;i++)for(const k of[0,i,i+1]){const q=v[k],a=f.vn&&f.vn[k];gT(q[0],q[1],q[2],a?a[0]:n[0],a?a[1]:n[1],a?a[2]:n[2],a?a[3]:cr,a?a[4]:cg,a?a[5]:cb,0.11+0.23*Math.max(0,Math.min(1,0.5+f.od[k]/24)),f.ot,0);}}
      else if(f.vn){/* なめらかな地面：頂点ごとの向きと色（js/land.js の ldTownMask） */for(let i=1;i+1<v.length;i++)for(const k of[0,i,i+1]){const q=v[k],a=f.vn[k];gT(q[0],q[1],q[2],a[0],a[1],a[2],a[3],a[4],a[5],f.gd||a[6]===undefined?kind:a[6]/* 街の粗い地面の7つ目は面積なので使わない */,f.gd&&a[7]||wx,f.gd||a[6]===undefined?wf:f.dc?-0.4:0.2);}}
      else if(v.length===3){if(!gFlat(v[0],v[1],v[2])){P(v[0]);P(v[1]);P(v[2]);}}
      else if(v.length===4){if(!gFlat(v[0],v[1],v[2])){P(v[0]);P(v[1]);P(v[2]);}if(!gFlat(v[0],v[2],v[3])){P(v[0]);P(v[2]);P(v[3]);}}
      else if(gConvex(v,n)&&ptArea(v)<.04){/* へこみの無い多角形は、真ん中の点を足さずに分ける（三角形が2つ減り、絵は同じ）。大きい面は、塗装の「大きい面」の判定が変わるので今までどおり */for(let i=1;i+1<v.length;i++)if(!gFlat(v[0],v[i],v[i+1])){P(v[0]);P(v[i]);P(v[i+1]);}}
      else{let mx=0,my=0,mz=0;for(const q of v){mx+=q[0];my+=q[1];mz+=q[2];}const m=[mx/v.length,my/v.length,mz/v.length];
        for(let i=0;i<v.length;i++){P(m);P(v[i]);P(v[(i+1)%v.length]);}}
      if(!f.ot&&!f.vn){const d=was-(GTn-k0)/(3*STRIDE);if(d>1e-6)gLost(GS,kind,wf,cr,cg,cb,d,0,0);}
      if(ink&&!f.noInk){for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];gL(a[0],a[1],a[2],cr*0.4,cg*0.4,cb*0.4,ink);gL(b[0],b[1],b[2],cr*0.4,cg*0.4,cb*0.4,ink);}}
    }
    if(p.lines)for(const g of p.lines){const c=parseRGBA(g.col);for(const [a,b] of g.segs){gL(a[0],a[1],a[2],c[0],c[1],c[2],c[3]);gL(b[0],b[1],b[2],c[0],c[1],c[2],c[3]);}}
  }
  return{T:GTb.subarray(0,GTn),Lv:GLb.subarray(0,GLn),gs:GS};
}
function mkVAO(prog,layout,stride){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  for(const [name,size,off] of layout){const loc=prog.a[name];if(loc==null||loc<0)continue;gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,off*4);}
  gl.bindVertexArray(null);return{vao,buf,count:0};
}
const LAY_MAIN=[['aPos',3,0],['aNor',3,3],['aCol',3,6],['aKind',1,9],['aWrap',2,10]];
const LAY_LINE=[['aPos',3,0],['aCol',4,3]];
// 三角形を描く。小さく詰めた形（js/arena.js の arPack。m.tri.ib がある物）は、点の番号の表を使う
function triGo(t){const f=t.fr&&FARL?t.fr[FARL-1]:null;/* 遠い車両の軽い形（js/arena.js の farIdx） */if(f){if(f[0])gl.drawElements(gl.TRIANGLES,f[0],t.it,f[1]);}else if(t.ib)gl.drawElements(gl.TRIANGLES,t.count,t.it,0);else gl.drawArrays(gl.TRIANGLES,0,t.count);}
function mkMesh(){return{tri:mkVAO(PM,LAY_MAIN,STRIDE),lin:mkVAO(PL,LAY_LINE,7)}}
// 大きな形を、描く順のまま約1500三角形ずつの区画に分け、区画ごとの箱を覚える。rgDraw は、画面（影なら影の範囲）に入る区画だけを、手前から順に描く（奥の壁を塗ってから手前で隠す無駄をなくす。2026-12-23）
// 大きな街の面を、およそ65m角のますごとに並べ直す。まとまりごとに、画面の外を描かず、手前から描けるようになる（ヴァラのそばで1コマの時間が半分になった）
function*meshSortG(T,cz){cz=cz||200;/* 区切りの広さ（m）。街ごとに c.rgs で変えられる。細かいほど、見えない所と影に入らない所を省ける */const S=STRIDE*3,N=T.length/S,K=new Int32Array(N),C=new Map();let x0=1e9,z0=1e9;for(let k=0;k<N;k++){if(!(k&16383))yield;x0=Math.min(x0,T[k*S]);z0=Math.min(z0,T[k*S+2]);}for(let k=0;k<N;k++){if(!(k&16383))yield;const q=K[k]=Math.floor((T[k*S]-x0)/cz)*4096+Math.floor((T[k*S+2]-z0)/cz);C.set(q,(C.get(q)||0)+1);}let o=0;for(const q of[...C.keys()].sort((a,b)=>a-b)){const n=C.get(q);C.set(q,o);o+=n;}const U=new Float32Array(T.length);for(let k=0;k<N;k++){if(!(k&16383))yield;const p=C.get(K[k]);C.set(K[k],p+1);U.set(T.subarray(k*S,k*S+S),p*S);}return U;}
function*meshRgG(T,cz){const G=[],S=STRIDE*3,mx=cz?cz*1.25:260;let g=null;for(let i=0,k=0;i<T.length;i+=S,k++){if(!(k&16383))yield;const x=T[i],z=T[i+2];if(!g||g.n>=4500||Math.hypot(x-g.x,z-g.z)>mx){g={a:i/STRIDE,n:0,x,z,b:[1e9,1e9,1e9,-1e9,-1e9,-1e9]};G.push(g);}for(let j=0;j<3;j++)for(let k=0;k<3;k++){const v=T[i+j*STRIDE+k];if(v<g.b[k])g.b[k]=v;if(v>g.b[k+3])g.b[k+3]=v;}g.n+=3;}return G;}
const meshSort=T=>gAll(meshSortG(T)),meshRg=T=>gAll(meshRgG(T));
function rgDraw(m,M,C,sh){const L=[];for(const g of m.rg){const b=g.b;let o=63,d=1e18;for(let i=0;i<8;i++){const x=b[i&1?3:0]-C[0],y=b[i&2?4:1]-C[1],z=b[i&4?5:2]-C[2],X=M[0]*x+M[4]*y+M[8]*z+M[12],Y=M[1]*x+M[5]*y+M[9]*z+M[13],W=(sh?1:M[3]*x+M[7]*y+M[11]*z+M[15]),e=sh?0.02:Math.abs(W)*0.02+1;let c=0;if(X<-W-e)c|=1;if(X>W+e)c|=2;if(Y<-W-e)c|=4;if(Y>W+e)c|=8;if(W<0)c|=16;o&=c;if(W<d)d=W;}if(o||m.mx&&d>m.mx)continue;if(m.hid&&!sh){if(g.hk!==m.hid){g.hk=m.hid;g.hv=m.hid(b[0],b[2],b[3],b[5],b[4]);}if(g.hv)continue;}L.push([d,g.a,g.n]);}
  if(!sh&&!m.dp)L.sort((p,q)=>p[0]-q[0]);/* m.dp＝奥行きを先に描いた形。手前からでなくてよいので、続きの区画をまとめて描く */let a=-1,n=0,t=0;for(const g of L){if(g[1]===a+n)n+=g[2];else{if(n)gl.drawArrays(gl.TRIANGLES,a,n);a=g[1];n=g[2];}t+=g[2];}if(n)gl.drawArrays(gl.TRIANGLES,a,n);return t/3;}
// 前に送った物と同じ所は送り直さない（opt.inc。車両の形に使う。2026-12-23）：64KBごとの印（ハッシュ）を覚え、違う所だけを送る。塗って書き換えた物（m.pr）は、全部送り直す
const INCN=16384;
function incUp(v,D,full){const n=D.length,U=new Uint32Array(D.buffer,D.byteOffset,n),H=[];for(let i=0;i<n;i+=INCN){let h=n<i+INCN?n-i:7;const e=Math.min(n,i+INCN);for(let j=i;j<e;j++)h=Math.imul(h^U[j],0x9E3779B1)^(h>>>15);H.push(h);}
  const O=v.hh;v.hh=H;if(full||!O||n>v.cap||n<v.cap*.5){v.cap=Math.ceil(n*1.15);gl.bufferData(gl.ARRAY_BUFFER,v.cap*4,gl.DYNAMIC_DRAW);if(n)gl.bufferSubData(gl.ARRAY_BUFFER,0,D);return;}
  for(let k=0;k<H.length;k++){if(H[k]===O[k])continue;let e=k+1;while(e<H.length&&H[e]!==O[e])e++;gl.bufferSubData(gl.ARRAY_BUFFER,k*INCN*4,D.subarray(k*INCN,Math.min(n,e*INCN)));k=e;}}
// 部品の並びの印（中身が同じなら同じ数になる）。geomFromParts が見る物を全部読む。形を作る計算の約5分の1の時間で済むので、変わっていない束は作り直さない（1か所置くたびに全部の形を作り直し、移動要塞で0.6秒止まっていた。2026-12-30）
// 注意：geomFromParts が見る値を増やしたら、ここにも足す
let PSGA=0,PSGB=0;// 2つの数を交互にかき混ぜる。長さは1/65536m（0.015mm）より細かい違いを見ない
function sgN(x){const u=x*65536|0;PSGA=Math.imul(PSGA^u,0x9E3779B1)+PSGB|0;PSGB=Math.imul(PSGB^(PSGA>>>13),0x85EBCA6B)+(x|0)|0;}
function sgAny(x){if(typeof x==='number')sgN(x);else if(x==null||x===false)sgN(-7.125);else if(x===true)sgN(1);else if(typeof x==='string'){sgN(x.length+.375);for(let i=0;i<x.length;i++)sgN(x.charCodeAt(i));}else if(x.length!=null){sgN(x.length+.625);for(let i=0;i<x.length;i++)sgAny(x[i]);}else sgAny(JSON.stringify(x));}
// 使い回す部品（js/light.js の「作った形を覚えておく」）：p._o＝自分・p._f＝面の並び・p._pa/_pb＝作った直後の印。組み立てのあとも同じと確かめた物（p._e が空）は、読み直さずに印だけを使う
let PSGM=0;// 形を送り直した回数
function sgKeep(p){sgPart([p]);p._pa=PSGA;p._pb=PSGB;p._f=p.faces;p._o=p;}
function partSig(parts){let A=0x1234567,B=0x7654321,s=0;const mix=(a,b)=>{A=Math.imul(A^a,0x9E3779B1);A^=A>>>15;B=Math.imul(B^b,0x85EBCA6B)+0x3C6EF372|0;B^=B>>>13;};
  for(let i=0;i<parts.length;i++){const p=parts[i];if(p._o!==p||p._f!==p.faces&&!p._e)continue;if(i>s){sgPart(parts,s,i);mix(PSGA,PSGB);}s=i+1;const e=p._e;
    if(e){p._e=null;sgPart(parts,i,i+1);if(PSGA===p._pa&&PSGB===p._pb){p._f=p.faces;if(!--e.n&&!e.bad)e.ok=1;}else{e.bad=1;p._o=null;}mix(PSGA,PSGB);}else mix(p._pa,p._pb);}
  if(parts.length>s){sgPart(parts,s,parts.length);mix(PSGA,PSGB);}return A+'_'+B+'_'+parts.length;}
function sgPart(parts,i0,i1){let a=0x1234567,b=0x7654321;if(i1==null){i0=0;i1=parts.length;}const any=x=>{PSGA=a;PSGB=b;sgAny(x);a=PSGA;b=PSGB;};
  for(let i=i0;i<i1;i++){const p=parts[i],fs=p.faces;a=Math.imul(a^fs.length,0x9E3779B1)+b|0;b=Math.imul(b^(p.em?1:0)^(p.sun?2:0)^(p.win?4:0)^(p.glass?8:0)^(p.sm?16:0)^(p.gl?32:0)^(p.wl?64:0)^(p.lines?128:0)^(p.wrapX!=null?256:0),0x85EBCA6B)^(a>>>13);if(p.wrapX!=null)any(p.wrapX);if(p.dirt)any(p.dirt);if(p.lines)for(const g of p.lines){any(g.col);any(g.segs);}
    for(let q=0;q<fs.length;q++){const f=fs[q];if(f.rv){any(f.rv);continue;}const v=f.v,c=f.c,n=f.n,L=v.length;a=Math.imul(a^(c[0]*65536|0),0x9E3779B1)+b|0;b=Math.imul(b^(c[1]*65536|0),0x85EBCA6B)^(a>>>13);a=Math.imul(a^(c[2]*65536|0)^(L<<26)^(f.hd?5:0)^(f.noInk?9:0),0x9E3779B1)+b|0;b=Math.imul(b^(n[0]*1048576|0),0x85EBCA6B)^(a>>>13);a=Math.imul(a^(n[1]*1048576|0),0x9E3779B1)+b|0;b=Math.imul(b^(n[2]*1048576|0),0x85EBCA6B)^(a>>>13);
      for(let k=0;k<L;k++){const w=v[k];a=Math.imul(a^(w[0]*65536|0),0x9E3779B1)+b|0;b=Math.imul(b^(w[1]*65536|0),0x85EBCA6B)^(a>>>13);a=Math.imul(a^(w[2]*65536|0),0x9E3779B1)+b|0;}
      const x=(f.dt!=null?1:0)+(f.ek?2:0)+(f.wk?4:0)+(f.gd?8:0)+(f.dc?16:0)+(f.mt?32:0)+(f.nq?64:0)+(f.nw?128:0)+(f.pm?256:0)+(f.pc?512:0)+(f.ot?1024:0)+(f.vn?2048:0);if(x){any(x);if(x&255){any(f.dt);any(f.ek);any(f.wk);any(f.gd);any(f.dc);any(f.mt);any(f.nq);any(f.nw);}if(x>255){any(f.pm);any(f.pc);any(f.pn);any(f.pu);any(f.ot);any(f.vn);any(f.od);}}}}
  PSGA=a;PSGB=b;}
// 前に作った形のうち、中身が同じ物は使い回す（回る物・動く扉）。L＝[持ち主,形の名前,部品] の並び。old＝前の形
function meshPool(old){const M=new Map();for(const m of old)if(m){if(m.sg==null)freeMesh(m);else{const a=M.get(m.sg);if(a)a.push(m);else M.set(m.sg,[m]);}}
  return{get(P){const k=partSig(P),a=M.get(k);if(a&&a.length)return a.pop();const m=fillMesh(mkMesh(),P,{});m.sg=k;return m;},end(){for(const a of M.values())for(const m of a)freeMesh(m);}};}
function fillMesh(m,parts,opt){if(!opt||!opt.ink&&!opt.dyn&&!opt.srt&&!opt.rg)opt=Object.assign({hid:1},opt);
  if(opt&&opt.inc){const k=partSig(parts);if(m.sg===k)return m;const g=geomFromParts(parts,opt),F=m.pr!==undefined;m.sg=k;m.pr=undefined;m.gs=g.gs;gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);incUp(m.tri,g.T,F);m.tri.count=g.T.length/STRIDE;m.rg=null;gl.bindBuffer(gl.ARRAY_BUFFER,m.lin.buf);incUp(m.lin,g.Lv,F);m.lin.count=g.Lv.length/7;return m;}
  m.sg=null;const g=geomFromParts(parts,opt);if(opt&&opt.srt&&g.T.length>STRIDE*300000){g.T=meshSort(g.T);opt.rg=1;}m.pr=undefined;m.gs=g.gs; // 塗るときの明るさの基準（js/paint-cat.js の ptGpu が、初めて塗るときに測る）
  gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,g.T,opt&&opt.dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);m.tri.count=g.T.length/STRIDE;m.rg=opt&&opt.rg?meshRg(g.T):null;
  gl.bindBuffer(gl.ARRAY_BUFFER,m.lin.buf);gl.bufferData(gl.ARRAY_BUFFER,g.Lv,opt&&opt.dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);m.lin.count=g.Lv.length/7;
  return m;
}
// 大きな形（街・遺跡）を少しずつ三角形にして送る。できる形は fillMesh(mkMesh(),parts,opt) と同じ。1回に約1500面・約2MBずつ
function*fillMeshG(parts,opt){const L=[],N=1500;let n=0;for(const p of parts){const F=p.faces;if(p.sm||p.lines||F.length<=N){const T=geomFromParts([p],{}).T.slice();L.push(T);n+=T.length;yield;continue;}
    for(let i=0;i<F.length;i+=N){const T=geomFromParts([Object.assign({},p,{faces:F.slice(i,i+N)})],{}).T.slice();L.push(T);n+=T.length;yield;}}
  let T=new Float32Array(n),o=0;for(const t of L){T.set(t,o);o+=t.length;yield;}L.length=0;let rg=opt.rg;if(opt.srt&&n>STRIDE*300000){T=yield*meshSortG(T,opt.cz);rg=1;}
  const m=mkMesh();m.pr=undefined;m.tri.count=n/STRIDE;m.rg=rg?yield*meshRgG(T,opt.cz):null;gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T.byteLength,gl.STATIC_DRAW);yield'次のコマ';const Q=524288;for(let i=0;i<n;i+=Q){gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);gl.bufferSubData(gl.ARRAY_BUFFER,i*4,T.subarray(i,Math.min(n,i+Q)));yield i/Q%4===3?'次のコマ':0;}/* 送るのは1コマに約8MBまで（まとめて送ると、描く側が止まる） */
  return m;}
const GM={};
function freeMesh(m){if(!m)return;for(const k of['dt','fine','far'])if(m[k]){freeMesh(m[k]);m[k]=null;}for(const q of[m.tri,m.lin]){gl.deleteBuffer(q.buf);if(q.ib)gl.deleteBuffer(q.ib);gl.deleteVertexArray(q.vao);}}
/* ---- 動く扉の板 ---- */
const DOPEN=new Map(); // 扉ごとの開き具合 {v:0〜1, hold:手で開けたか}
function panelMeshes(list){for(const P of list){P.mesh=fillMesh(mkMesh(),P.parts,{});P.gmesh=P.gparts.length?fillMesh(mkMesh(),P.gparts,{}):null;}}
function freePanels(list){if(list)for(const P of list){freeMesh(P.mesh);freeMesh(P.gmesh);P.mesh=P.gmesh=null;}}
function axisRot(a,th){const [x,y,z]=a,c=Math.cos(th),s=Math.sin(th),t=1-c,m=M4.id();
  m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m;}
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function panelMat(P,v){const e=v*v*(3-2*v);const [px,py,pz]=P.pivot;
  if(P.kind==='hx'||P.kind==='hxs'){const e1=smooth(P.kind==='hxs'?v*1.6:v);const R=M4.mul(M4.tr(px,py,pz),M4.mul(axisRot(P.ax,P.amt*e1),M4.tr(-px,-py,-pz)));if(!P.ext)return R;return M4.mul(R,M4.tr(0,P.ext*smooth((v-0.55)/0.45),0));}
  if(P.kind==='grow'){const s=0.02+0.98*smooth((v-0.3)/0.7),[nx,nz]=P.n,m=M4.id();m[5]=s;m[0]=1+(s-1)*nx*nx;m[2]=(s-1)*nx*nz;m[8]=(s-1)*nx*nz;m[10]=1+(s-1)*nz*nz;return M4.mul(M4.tr(px,py,pz),M4.mul(m,M4.tr(-px,-py,-pz)));}
  if(P.kind==='rot')return M4.mul(M4.tr(px,py,pz),M4.mul(M4.ry(P.amt*e),M4.tr(-px,-py,-pz)));
  if(P.kind==='slide')return M4.tr(P.amt[0]*e,P.amt[1]*e,P.amt[2]*e);
  const f=1-0.94*e,m=M4.id();m[5]=f;m[13]=py*(1-f);return m;}
function drawPanels(list,VM,filter,glass){for(const P of list){if(!P.mesh||(filter&&!filter(P)))continue;const o=DOPEN.get(P.key),M0=panelMat(P,o?o.v:0);const M=M4.mul(VM,P.xf?M4.mul(P.xf,M0):M0);drawMesh(P.mesh,M);if(P.gmesh)glass.push([P.gmesh,M]);}}
function drawGlass(glass){if(!glass.length)return;gl.depthMask(false);for(const [m,M] of glass)drawMesh(m,M,{alpha:0.38,noLines:true});gl.depthMask(true);}
/* ---- 回る設置物の動き ---- */
let ROT_T=0;
function rotMat(e){const R=rotMat0(e);return e.xf?M4.mul(e.xf,R):R;}
function rotMat0(e){const [px,py,pz]=e.pivot;if(e.mf){const Y=M4.mul(M4.tr(px,py,pz),M4.mul(M4.ry(e.yaw),M4.tr(-px,-py,-pz)));return M4.mul(Y,e.mf((DEP.g[e.grp]||DEP).v,DEP));}return M4.mul(M4.tr(px,py,pz),M4.mul(M4.ry(e.cur),M4.tr(-px,-py,-pz)));}
// 決まり（作者の指示 2026-12-27）：制作画面（外側・室内の編集）では、部品は何も動かさない。見る画面と運転中は、クレーン・砲塔・投光器・レーダー・つり具が動く
const makeOn=()=>!DRIVE.on&&editMode!=='view';
function updRot(t){const dt=Math.min(0.1,Math.max(0,t-ROT_T));ROT_T=t;const live=editMode==='view'&&!driving;
  // 採掘装置：止まって少し待つと展開、動く・編集すると格納
  // 採掘装置：「機能」で選んだものだけ、止まっているときに展開する
  DEP.has=(VS.rot||[]).some(e=>e.anim==='dep');const ok=live&&!battle;let mx=0;
  for(const [k,G] of Object.entries(DEP.g)){if(!items.some(o=>o.t===k))G.on=false;G.v=clamp(G.v+(G.on&&ok?dt/5:-dt/1.6),0,1);mx=Math.max(mx,G.v);}DEP.v=mx;
  DEP.spin=(DEP.spin+dt*4.5*clamp((DEP.g.drill.v-0.6)/0.3,0,1))%(Math.PI*2);DEP.belt=(DEP.belt+dt*0.6*clamp((DEP.g.hopper.v-0.6)/0.3,0,1))%3;
  const mk=makeOn();
  for(const e of VS.rot||[]){const ph=e.ph;if(e.anim==='dep'||e.rm)continue;
    if(mk){e.cur=0;continue;}
    if(e.anim==='spin'){e.cur=(e.cur+dt*1.4)%(Math.PI*2);continue;}
    let tg=0;if(live){
      if(e.anim==='crane')tg=0.7*Math.sin(t*0.11+ph)+0.15*Math.sin(t*0.37+ph*3);
      else if(e.anim==='rws')tg=1.0*Math.sin(t*0.33+ph)+0.25*Math.sin(t*1.1+ph);
      else if(e.anim==='light')tg=0.8*Math.sin(t*0.27+ph);
      else tg=0.55*Math.sin(t*0.19+ph)+0.12*Math.sin(t*0.8+ph*2);}
    e.cur+=(tg-e.cur)*Math.min(1,dt*(live?1.2:2.2));}}
function drawRot(VM,filter){for(const e of GM.rot||[]){if(!e.mesh||(filter&&!filter(e)))continue;drawMesh(e.mesh,M4.mul(VM,rotMat(e)));}}
const lvOfKey=key=>+key.slice(0,key.indexOf(':'));
let GLdirty=true,GLtrackKey='',GLwallKey=-1;
function markGL(){GLdirty=true}
/* ---- 履板（インスタンス描画） ---- */
function buildLinkMesh(){
  const pt=TK.p,th=TK.th,gh=TK.gh,hw=CFG.tw/2-0.01;const parts=[];
  const B=(t0,t1,n0,n1,z0,z1,col,kind)=>{const p=boxPart(t0,n0,z0,t1,n1,z1,col);p.faces.push(...boxBottom(t0,n0,z0,t1,n1,z1,col));p.lk=kind;parts.push(p);};
  const ni=-th/2;
  // 2本の内側レール（リンク）と、つなぎのピンの出っ張り
  // 転輪とぶつからないよう、転輪の外側（履板の両端）に置く
  const rails=(h,wd,c)=>{for(const z of[-1,1]){const zc=z*(hw-0.01-wd);B(-0.5*pt,0.5*pt,ni-h,ni,zc-wd,zc+wd,c,0);B(0.4*pt,0.6*pt,ni-h*0.75,ni+0.004,zc-wd*0.8,zc+wd*0.8+z*0.02,C_PIN,0);}};
  { // とがった軸の転輪の履帯だけ。ほかの6種類は js/track-std.js（絵 1300）：丸いこぶの並ぶ太い履板、はしの継ぎ手、赤さびのピン
    const C_A=hx('#5c5f68'),C_B=hx('#70747e'),C_R=hx('#8a5040');
    B(-0.44*pt,0.44*pt,-th/2,th/2,-hw,hw,C_A,1);
    for(const z of[-0.66,-0.22,0.22,0.66]){B(-0.3*pt,0.3*pt,th/2,th/2+gh*0.9,(z-0.17)*hw,(z+0.17)*hw,C_B,0);B(-0.1*pt,0.1*pt,th/2+gh*0.9,th/2+gh*1.2,(z-0.12)*hw,(z+0.12)*hw,C_A,0);}
    B(0.42*pt,0.6*pt,-th*0.3,th*0.5,-hw*0.9,hw*0.9,C_R,0);
    for(const z of[-1,1])B(-0.5*pt,0.5*pt,-th/2*0.8,th/2+gh*0.5,z*hw-0.05,z*hw+0.05,C_B,0);
    rails(0.07,0.04,C_HORN);
  }
  const T=[];
  for(const p of parts)for(const f of p.faces){const c=f.c,n=f.n,v=f.v;const P=q=>T.push(q[0],q[1],q[2],n[0],n[1],n[2],c[0]/255,c[1]/255,c[2]/255,p.lk);
    P(v[0]);P(v[1]);P(v[2]);P(v[0]);P(v[2]);P(v[3]);}
  linkUpload(T);
}
function linkUpload(T,key){key=key||'link';
  if(!GM[key]){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    for(const [nm,sz,off] of [['aPos',3,0],['aNor',3,3],['aCol',3,6],['aKind',1,9]]){const l=PN.a[nm];gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,40,off*4);}
    const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);
    gl.enableVertexAttribArray(PN.a.iA);gl.vertexAttribPointer(PN.a.iA,4,gl.FLOAT,false,32,0);gl.vertexAttribDivisor(PN.a.iA,1);
    gl.enableVertexAttribArray(PN.a.iB);gl.vertexAttribPointer(PN.a.iB,4,gl.FLOAT,false,32,16);gl.vertexAttribDivisor(PN.a.iB,1);
    gl.bindVertexArray(null);GM[key]={vao,buf,ib,count:0,inst:0};}
  gl.bindBuffer(gl.ARRAY_BUFFER,GM[key].buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(T),gl.STATIC_DRAW);GM[key].count=T.length/10;
}
function boxBottom(x0,y0,z0,x1,y1,z1,col){const c=Array.isArray(col)?col:hx(col);const n=[0,-1,0];return[{v:[[x0,y0,z0],[x0,y0,z1],[x1,y0,z1],[x1,y0,z0]],n,c,s:shadeOf(n),fc:[(x0+x1)/2,y0,(z0+z1)/2]}]}
/* ---- 足回りの回転部品（原点で作り、行列で回す） ---- */
function buildRunningGear(){
  const U=TK.units[0],H=CFG.tw/2;if(!U){buildInner();GM.inner=fillMesh(GM.inner||mkMesh(),[partOf(TK.inner.all)],{ink:0.3});innerRowMeshes();buildLinkMesh();return;}
  for(const s of[-1,1]){
    const zc=0,zo=s*H;
    const w=U.wheels[0],id=U.idl,r=U.rollers[0],sp={x:0,y:0,rp:U.spr.rp,nt:U.spr.nt};
    const wa=0.07,wb=Math.max(0.12,H-0.11);
    const ty=CFG.trk||'std';
    const ws=ty==='dozer'?{steel:1,tire:hx('#56524a'),holes:4,n:16}:ty==='excavator'?{steel:1,tire:hx('#3e3d3b'),holes:3,n:16}:ty==='tank'?{style:'tire',tire:hx('#1e1c1a')}:ty==='mining'?{steel:1,tire:hx('#5b574d'),holes:6,n:14}:ty==='rubber'?{style:'holed',tire:hx('#232120')}:
      CFG.wheel==='tire'?{style:'tire',tire:hx('#1e1c1a')}:CFG.wheel==='holed'?{style:'holed'}:CFG.wheel==='small'?{n:16,holes:5}:{};
    const is=ty==='rubber'?{style:'holed',tire:hx('#232120')}:ty==='tank'?{steel:1,tire:C_STEEL,holes:6}:{steel:1,tire:C_STEEL,holes:5};
    const sc=ty==='rubber'?hx('#3a3835'):ty==='dozer'?hx('#575043'):ty==='mining'?hx('#5e594e'):C_STEEL;
    let f=[];wheelFaces(f,0,0,w.r,zc-s*wb,zc-s*wa,s,0,Object.assign({back:1},ws));wheelFaces(f,0,0,w.r,zc+s*wa,zc+s*wb,s,0,ws);
    GM['wheel'+s]=fillMesh(GM['wheel'+s]||mkMesh(),[partOf(f)],{ink:0.35});
    f=[];wheelFaces(f,0,0,id.r,zc-s*(wb-0.01),zc-s*wa,s,0,Object.assign({back:1},is));wheelFaces(f,0,0,id.r,zc+s*wa,zc+s*(wb-0.01),s,0,is);
    GM['idler'+s]=fillMesh(GM['idler'+s]||mkMesh(),[partOf(f)],{ink:0.35});
    f=[];wheelFaces(f,0,0,r.r,zc-s*(wb-0.05),zc-s*wa,s,0,{lite:1,n:12,tire:C_STEEL,back:1});wheelFaces(f,0,0,r.r,zc+s*wa,zc+s*(wb-0.05),s,0,{lite:1,n:12,tire:C_STEEL});
    GM['roller'+s]=fillMesh(GM['roller'+s]||mkMesh(),[partOf(f)],{ink:0.3});
    f=[];const a=0,r1=H*0.44,r2=H*0.61;
    rimFaces(f,0,0,sp.rp-0.12,Math.min(zc-s*H*0.47,zc+s*H*0.47),Math.max(zc-s*H*0.47,zc+s*H*0.47),14,a,C_DISH);
    sprocketFaces(f,sp,zc-s*r2,zc-s*r1,-s,a,sc);sprocketFaces(f,sp,zc+s*r1,zc+s*r2,s,a,sc);
    const z0=zc+s*r2,z1=zo+s*0.07;rimFaces(f,0,0,0.17,Math.min(z0,z1),Math.max(z0,z1),10,a,C_HUB);
    f.push(capFace(circ(0,0,0.17,z1,10,a),C_HUB,s));
    for(let k=0;k<8;k++){const t=a+k/8*TAU;f.push(capFace(circ(Math.cos(t)*0.12,Math.sin(t)*0.12,0.018,z1+s*0.003,6,t),C_BOLT,s,true));}
    f.push(capFace(circ(0,0,0.06,z1+s*0.006,6,a),C_DISH,s));
    GM['spr'+s]=fillMesh(GM['spr'+s]||mkMesh(),[partOf(f)],{ink:0.35});
  }
  buildInner();
  GM.inner=fillMesh(GM.inner||mkMesh(),[partOf(TK.inner.all)],{ink:0.3});
  innerRowMeshes();
  buildLinkMesh();
}
// 履帯ごとの内側の部品と、履帯カバー装甲
function innerRowMeshes(){GM.innerR=GM.innerR||[];GM.coverR=GM.coverR||[];
  TK.rows.forEach((R,k)=>{GM.innerR[k]=fillMesh(GM.innerR[k]||mkMesh(),[partOf(TK.inner.rows[k]||[])],{ink:0.3});
    const P=[];if(R.T&&GEARC.TC[R.T.cv])tcParts(P,R,R.T.cv);GM.coverR[k]=fillMesh(GM.coverR[k]||mkMesh(),P,{});});}
/* ---- 荒野 ---- */
function buildWorldMesh(){
  const parts=[];WORLD.rocks.forEach(r=>r.parts.forEach(p=>{p.wrapX=r.x;parts.push(p)}));WORLD.mesas.forEach(m=>parts.push(m));
  GM.world=fillMesh(mkMesh(),parts,{});
}
/* ---- 描画の補助 ---- */
let VPm=null,MODEL_ID=null;
function fogAmt(on){return DRIVE.on?(on?3:WX.fk>0.01?2+0.45*WX.fk:0):(on?1:0);}
let CURFOG=0;
// 人とスーツの描き方（PH・PU）にも同じ光・霧・目の位置を渡す。最後は必ず PM を使う状態で終わる
function useMain(light,fogOn){CURFOG=fogAmt(fogOn);for(const P of[PH,PU,PM])if(P){gl.useProgram(P.p);const u=P.u;gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniform3fv(u.uLight,light);gl.uniform1f(u.uFogOn,CURFOG);}}
// 重なりの多い形（南の検問所の門）は、先に奥行きだけを描く。隠れて見えない面の色を計算しないので軽くなる（2026-12-26。汚れの描き方で門の前が重くなったため）
let DPF=1;function depthFirst(m,M){const P=LAND.PD;if(!DPF||!P||!m.tri.count||GHOSTA<1)return;const u=P.u;gl.useProgram(P.p);gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniformMatrix4fv(u.uModel,false,M);gl.uniform3f(u.uC,0,0,0);gl.uniform4f(u.uHole,0,0,1e9,0);/* 地面の面は下げて、隠す側にしない */
  gl.colorMask(false,false,false,false);gl.polygonOffset(1.8,5);const X=M4.mul(VPm,M);gl.bindVertexArray(m.tri.vao);if(m.rg)rgDraw(m,X,[0,0,0]);else triGo(m.tri);/* 細かい物（m.dt）は隠す側にならないので描かない */
  gl.polygonOffset(1,1);gl.colorMask(true,true,true,true);gl.bindVertexArray(null);gl.useProgram(PM.p);}
function drawMesh(m,model,opt){
  opt=opt||{};model=model||MODEL_ID;
  if(m.tri.count){gl.useProgram(PM.p);gl.uniformMatrix4fv(PM.u.uModel,false,model);gl.uniform1f(PM.u.uAlpha,opt.alpha!=null?opt.alpha:GHOSTA);gl.uniform4fv(PM.u.uTint,opt.tint||[0,0,0,0]);gl.uniform4fv(PM.u.uPaint,opt.paint||[0,0,0,0]);if(opt.paint&&m.pr===undefined&&typeof ptGpu==='function')ptGpu(m);gl.uniform1f(PM.u.uPRef,m.pr||0);gl.uniform1f(PM.u.uDirt,(opt.paint&&opt.paint.dirt)||opt.dirt||0);{const pp=opt.paint&&opt.paint.pat;gl.uniform1f(PM.u.uPat,pp||0);if(pp){gl.uniform3fv(PM.u.uPc2,opt.paint.c2);gl.uniform3fv(PM.u.uPc3,opt.paint.c3);}}
    gl.bindVertexArray(m.tri.vao);const op=(opt.alpha!=null?opt.alpha:GHOSTA)>=1;if(op)gl.disable(gl.BLEND);/* 透けない物は、後ろの色と混ぜる計算をしない（絵は同じ。iPad・iPhone は混ぜる物の裏も全部塗るため） */if(m.rg)m.rt=rgDraw(m,M4.mul(VPm,model),[0,0,0]);else triGo(m.tri);if(op)gl.enable(gl.BLEND);}
  if(m.lin.count&&!opt.noLines){gl.useProgram(PL.p);gl.uniformMatrix4fv(PL.u.uVP,false,VPm);gl.uniformMatrix4fv(PL.u.uModel,false,model);gl.uniform1f(PL.u.uAlpha,opt.alpha!=null?opt.alpha:1);if(PL.u.uLFog){const d=fogD();gl.uniform3fv(PL.u.uLEye,eye);gl.uniform3f(PL.u.uLFog,d[0],d[1],CURFOG>1.5?Math.min(1,CURFOG-2):0);}
    gl.bindVertexArray(m.lin.vao);gl.drawArrays(gl.LINES,0,m.lin.count);}
}
function setMainCommon(sky){for(const P of[PH,PU,PM])if(P)setCommon1(P,sky);}
function setCommon1(P,sky){
  gl.useProgram(P.p);const u=P.u;
  gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uLD,LDC);gl.uniform3fv(u.uFog,HAZE.map(v=>v/255));
  gl.uniform1f(u.uNight,NIGHT);gl.uniform3fv(u.uGlass,GLASS.map(v=>v/255));gl.uniform1f(u.uTravel,travel);gl.uniform1f(u.uSpan,140);
  gl.uniform4fv(u.uTint,[0,0,0,0]);gl.uniform1f(u.uAlpha,1);if(u.uDirtY)gl.uniform1f(u.uDirtY,DIRTY());if(u.uDirt)gl.uniform1f(u.uDirt,0);if(u.uPat)gl.uniform1f(u.uPat,0);if(u.uFogD)gl.uniform2fv(u.uFogD,fogD());
}
function vehMatrix(){return M4.mul(M4.tr(0,VT.bob,0),M4.mul(M4.rz(VT.rz),M4.rx(VT.rx)))}
const GMdyn={};
let GHOSTA=1;// 車体基礎では車体を半透明にして、足回りを上からも見えるようにする
const PATID={twotone:1,rv:2,belt:3,front:4,speed:5,level:6,woodland:7,desert:8,digital:9,splinter:10,tiger:11,hazard:12,rust:13};
const PAINTV={};const pv=c=>{if(!c)return null;if(typeof c==='object'){const h=ptHex(c);if(!h)return null;const pt=PATID[PAT_ALIAS[c.p]||c.p]||0,cs=Array.isArray(c.c)?c.c:[h],k=h+'|'+(c.d|0)+'|'+pt+'|'+cs.join();return PAINTV[k]||(PAINTV[k]=Object.assign([...hx(h).map(v=>v/255),1],{dirt:c.d|0,pat:pt,c2:hx(cs[1]||h).map(v=>v/255),c3:hx(cs[2]||cs[1]||h).map(v=>v/255)}));}return PAINTV[c]||(PAINTV[c]=[...hx(c).map(v=>v/255),1]);};
function dynMesh(name,parts,opt){GMdyn[name]=fillMesh(GMdyn[name]||mkMesh(),parts,Object.assign({dyn:true},opt||{}));return GMdyn[name]}
let sprVAO=null;
function frame(dt){
  setupCam();
  const h=visHour();let sky=skyAt(h);
  NIGHT=clamp(1-(sky.light[0]+sky.light[1])/2*1.4+0.35,0,1);
  sky=wxSky(sky); // 場所と天候の空（map.js）
  HAZE=DRIVE.on?lerp3(sky.hor,sky.gnd,0.12):lerp3(sky.hor,sky.gnd,0.3);
  if(sky.hz)HAZE=lerp3(HAZE,sky.hz,sky.hzk);
  if(DRIVE.on&&TN.hazK){const k=(sky.light[0]+sky.light[1]+sky.light[2])/3;HAZE=lerp3(HAZE,tnC('hazC').map(v=>Math.min(255,v*k)),TN.hazK);}
  GLASS=lerp3(lerp3(sky.top,sky.hor,0.55),[255,255,255],0.12*(1-NIGHT));
  drawBackground(sky);
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,CW,CH);
  if(gl)glFrame(sky);
  drawStorm();
  drawOverlay();
}
function vehLight(){
  const sky=skyAt(visHour());if(BAYH.on())sky.light=BAYH.light(sky);/* 工房の灯り（js/bay.js） */
  if(mode==='out')return sky.light;
  const k=clamp(0.35+lampCount*0.14,0,1);let lt=[0,0,0],ln=0;for(const o of items){const d=ITEMS[o.t];if(d&&d.lamp&&o.lv===curLv){const c=hx(lcHex(o.lc||d.lc||'inc'));lt[0]+=c[0];lt[1]+=c[1];lt[2]+=c[2];ln++;}}
  const tint=ln?lt.map(v=>v/ln/255*0.97):[0.98,0.82,0.62];
  return lerp3(sky.light,lerp3(sky.light,tint,k),NIGHT);
}
function glFrame(sky){if(BAYH.on())sky=Object.assign({},sky,{light:BAYH.light(sky)});/* 工房の灯り（js/bay.js） */
  const t=ANIMT;
  // 寸法の確認
  const wpx=Math.round(CW*DPR*LITEH.k),hpx=Math.round(CH*DPR*LITEH.k);/* LITEH.k＝視点を動かしている間の細かさ（js/light.js） */if(glc.width!==wpx||glc.height!==hpx){glc.width=wpx;glc.height=hpx;}
  gl.viewport(0,0,wpx,hpx);if(DRIVE.on)gl.clearColor(HAZE[0]/255,HAZE[1]/255,HAZE[2]/255,0);else gl.clearColor(0,0,0,0);// 運転中は縁が霧の色になじむよう、透明な霧の色で消す
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  PM=PV;if(DRIVE.on&&!THUMBING&&!drvReady()){drvWaitUi(true);return;}drvWaitUi(false);// 風景の描き方の準備が裏で終わるまでは、空だけを見せる
  // 行列
  const f=2*focal/CH,LN=landOn(),asp=CW/CH,n=DRIVE.on?1:0.1,fa=LN?62000:DRIVE.on?Math.max(fogEnd()+5,((q)=>q?(q.fa||3600):1300)((MAP.draws||MAP.cities).find(q=>q.far&&(q.fd?q.fd(VEH.x,VEH.z)<q.far+100:Math.hypot(q.x-VEH.x,q.z-VEH.z)<q.r+q.far+100)))):3000; // ハルシャの大きな船の近くでは遠くまで描く
  const P=new Float32Array([f/asp,0,0,0,0,f,0,0,2*SCX/CW,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const V=new Float32Array([RT[0],UP[0],-FW[0],0,RT[1],UP[1],-FW[1],0,RT[2],UP[2],-FW[2],0,-dot(RT,eye),-dot(UP,eye),dot(FW,eye),1]);
  VPm=M4.mul(P,V);MODEL_ID=M4.id();
  // 作り直しが必要なメッシュ
  if(!GM.world)buildWorldMesh();
  const tk=[L,W,accOn('pipes'),maskFull(),cutEnds(-1)+'|'+cutEnds(1),CFG.tw,CFG.wr,CFG.wheel,CFG.trk,CFG.units,CFG.clear,FY,isUnder(),TK.key,engShow()?JSON.stringify(CFG.engines||0):0,CFG.cyac,CFG.cyex,CFG.cybd,JSON.stringify(CFG.cypt||0)].join(',');if(GLtrackKey!==tk){buildRunningGear();GLtrackKey=tk;}
  if(GLdirty){const _t0=performance.now(),inc={inc:1},pt=!!(VS.root&&GM.base&&GM.base.root===VS.root);/* pt＝ブロックと面の部品だけが変わった（js/light.js） */if(!pt){GM.base=fillMesh(GM.base||mkMesh(),VS.base,inc);GM.base.root=VS.root||VS;}
    GM.bk=GM.bk||[];for(let q=0;q<=NLV;q++){GM.bk[q]=bkFill(GM.bk[q]||mkMesh(),(VS.bk||[]).filter(p=>p.lvk+1===q&&!p.sd).map(bkStill),inc);}
    {const old=new Map((GM.bkS||[]).map(q=>[q.k+':'+q.sd,q.m]));GM.bkS=[];const g=new Map();for(const p of VS.bk||[])if(p.sd){const k=p.lvk+':'+p.sd;(g.get(k)||g.set(k,[]).get(k)).push(p);}for(const [k,ps] of g){const [a,b]=k.split(':');GM.bkS.push({k:+a,sd:+b,m:bkFill(old.get(k)||mkMesh(),ps.map(bkStill),inc)});old.delete(k);}for(const m of old.values())freeMesh(m);}
    GM.lv=GM.lv||[];if(!pt){for(let k=0;k<NLV;k++){GM.lv[k]=GM.lv[k]||{nw:mkMesh(),wf:mkMesh(),pf:mkMesh()};fillMesh(GM.lv[k].nw,VS.lv[k].nw,inc);fillMesh(GM.lv[k].wf,VS.lv[k].wf,inc);fillMesh(GM.lv[k].pf,VS.lv[k].pf,inc);}
    {const D=meshPool((GM.dpan||[]).flatMap(P=>{const r=[P.mesh,P.gmesh];P.mesh=P.gmesh=null;return r;}));for(const P of VS.dpan){P.mesh=D.get(P.parts);P.gmesh=P.gparts.length?D.get(P.gparts):null;}D.end();GM.dpan=VS.dpan;}}
    {const o=[];if(GM.rot)for(const e of GM.rot){if(pt&&VS.rot.includes(e))continue;o.push(e.mesh);e.mesh=null;}const D=meshPool(o);for(const e of VS.rot||[])if(!e.mesh)e.mesh=D.get(e.parts);D.end();GM.rot=VS.rot||[];}
    GLdirty=false;if(!pt){GLwallKey='';PSGM++;}PERF.meshMs=performance.now()-_t0;}
  landBegin(sky,t); // 地面・日の光・影の用意（js/land.js）
  // 共通の値
  setMainCommon(sky);
  // ---- 荒野 ----
  PERF.cat='地面・景色';const BY=BAYH.on();/* 工房の部屋（js/bay.js） */cineBegin(sky,fa);penBegin(sky,fa,V);
  if(DRIVE.on){if(!GM.roadl)GM.roadl=fillMesh(mkMesh(),roadLineParts(),{});GM.city=GM.city||[];GM.ruin=GM.ruin||[];
    if(LN&&!landTC())TER.dirty=false;else if(TER.dirty||!GM.rocks||(!LN&&!GM.terrain)){GM.rocks=fillMesh(GM.rocks||mkMesh(),rockParts(TER.cx,TER.cz,720),{});if(!LN||landTC())GM.marks=fillMesh(GM.marks||mkMesh(),markParts(TER.cx,TER.cz,1150),{});if(!LN){const T=buildTerrainArrays(TER.cx,TER.cz);GM.terrain=GM.terrain||mkMesh();gl.bindBuffer(gl.ARRAY_BUFFER,GM.terrain.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);GM.terrain.tri.count=T.length/STRIDE;}TER.dirty=false;}
    const WM=worldMatrix();useMain(sky.light,true);gl.uniform1f(PM.u.uTravel,0);const vgN=(MAP.draws||[]).find(q=>(q.own&&Math.hypot(q.x-VEH.x,q.z-VEH.z)<1500)||(q===TAL.c&&Math.hypot(q.x-VEH.x,q.z-VEH.z)<2600));const rkF=vgN?null:rkFog();{const fd=vgN?[0,1e4]:rkF||fogD(),ew=eyeWorld();gl.uniform4f(PM.u.uHole,TER.cx,TER.cz,TER.RAD-TER.STEP,fd[0]+fd[1]*0.8775-8);gl.uniform2f(PM.u.uHoleE,ew[0],ew[1]);}if(vgN)gl.uniform2fv(PM.u.uFogD,[(vgN.f0||420)-(WX.fk||0)*((vgN.f0||420)+1250),(vgN.f1||vgN.far*2.4)*(1-0.93*(WX.fk||0))]);if(LN){const g0=LAND.G[0].live;gl.uniform4f(PM.u.uHole,g0[0],g0[1],g0[2]-LAND.G[0].S,1e9);landTerrain(sky,WM);}if(rkF)gl.uniform2fv(PM.u.uFogD,rkF);if(!LN)drawMesh(GM.terrain,WM);if(vgN||rkF){gl.useProgram(PM.p);gl.uniform2fv(PM.u.uFogD,fogD());}if(typeof courseDraw==='function')courseDraw(WM);if(LN&&!landTC())rocksDraw(WM);else drawMesh(GM.rocks,WM);if(LN&&!landTC()){debDraw(sky,WM);marksDraw(WM);}else if(GM.marks&&PM.u.uFogD){const wk=WX.fk||0;gl.useProgram(PM.p);gl.uniform1f(PM.u.uFogOn,1);gl.uniform2fv(PM.u.uFogD,[150-wk*1400,MARKFOG[1]*(1-0.9*wk)*1.35/0.88]);drawMesh(GM.marks,WM);gl.useProgram(PM.p);gl.uniform1f(PM.u.uFogOn,CURFOG);gl.uniform2fv(PM.u.uFogD,fogD());}if(PM.u.uFogD)rkDraw(WM);if(!LN)drawMesh(GM.roadl,WM);
    const FE=fogEnd()+20;if(!landTC())cityStep();(landTC()?[]/* 試験場では、荒野の街や湖も描かない */:MAP.draws||MAP.cities).forEach((c,n)=>{if(c.fd?c.fd(VEH.x,VEH.z)>c.far:Math.hypot(c.x-VEH.x,c.z-VEH.z)>c.r+(c.far||Math.min(1400,FE)))return;if(!GM.city[n]){if(!CTJ.c)CTJ.want=CTJ.want&&CTJ.want[2]<Math.hypot(c.x-VEH.x,c.z-VEH.z)-c.r?CTJ.want:[c,n,Math.hypot(c.x-VEH.x,c.z-VEH.z)-c.r];return;}/* 形は cityStep（js/seat.js）が少しずつ作る */if(c===HSH.c)hshUni();if(c.vega)vgaUni();if(c.far){gl.useProgram(PM.p);gl.uniform2fv(PM.u.uFogD,[(c.f0||420)-(WX.fk||0)*((c.f0||420)+1250),(c.f1||c.far*2.4)*(1-0.93*(WX.fk||0))]);}if((GM.city[n].dt||c.ham)&&c.dpf&&Math.hypot(c.dpf[0]-VEH.x,c.dpf[1]-VEH.z)<620){const m=GM.city[n];m.hid=c.hid&&c.hid();/* 城壁に隠れた区画を省く（js/maze-gate.js）。省いているときは重なりが少ないので、奥行きの先描きはしない */if(!m.hid){m.dp=1;depthFirst(m,WM);}}drawMesh(GM.city[n],WM);GM.city[n].dp=0;GM.city[n].hid=null;if(GM.city[n].dt)drawMesh(GM.city[n].dt,WM);if(c.far){gl.useProgram(PM.p);gl.uniform2fv(PM.u.uFogD,fogD());}});hsDraw(sky,WM);if(!landTC())rvDraw(WM);/* 荒野の川（js/river.js） */if(LN&&!landTC())signsDraw(WM);/* 街の家と木（js/house.js） */
    GM.site=GM.site||new Map();if(TER.dirty===false&&GM.siteGC!==TER.cx+','+TER.cz){GM.siteGC=TER.cx+','+TER.cz;for(const [id,m] of GM.site){const s=MAP.sites[id];if(Math.hypot(s.x-VEH.x,s.z-VEH.z)>s.r+2600){freeMesh(m);GM.site.delete(id);}}}
    let nb=0;for(const s of landTC()?[]/* 試験場では、荒野の水場や遺跡を描かない */:sitesNear(VEH.x,VEH.z,1300)){const d=Math.hypot(s.x-VEH.x,s.z-VEH.z),lim=Math.min(s.kind==='ruin'?s.r+1200:s.kind==='wreck'?520:s.r+780,s.r+FE);if(d>lim)continue;
      let m=GM.site.get(s.id);if(!m){if(nb++)continue;/* 1コマに1つずつ、少しずつ作る */const j=s.jb||(s.jb=siteG(s)),t0=performance.now();let r;do r=j.next();while(!r.done&&performance.now()-t0<6);if(!r.done)continue;s.jb=null;m=fillMesh(mkMesh(),r.value,{});LAND.dirty=1;GM.site.set(s.id,m);}drawMesh(m,WM);}if(LN){if(!landTC())bilDraw(sky);arcTexBind();landDone();}gl.useProgram(PM.p);gl.uniform1f(PM.u.uTravel,travel);}
  else if(BY)BAYH.draw(0,sky);else{useMain(sky.light,true);if(!THUMBING)drawMesh(GM.world);}
  penEnd(sky);// ペン画の風景（map.js）
  // 重さの試験（作者の希望 2026-12-16）：同じ車両を並べて描く。元の車両はいちばん最後に描く（乗組員の名札などのため）
  {const VP0=VPm,offs=perfOffsets();penVehBegin(fa);for(let q=0;q<offs.length;q++){const o=offs[q],main=q===offs.length-1;PERF.main=main;
    VPm=o?M4.mul(VP0,M4.tr(o[0],0,o[1])):VP0;setMainCommon(sky);drawVehBody(sky,t,main);}
    VPm=VP0;penVehEnd(sky);setMainCommon(sky);if(BY)BAYH.draw(1,sky);PERF.main=true;PERF.cat='その他';}
  GF.draw(sky);// 砲の火・煙・飛んでいる弾（js/gun-fx.js）
  // ---- 粉じん（ビルボード） ----
  if(dust.length){
    if(!sprVAO){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      const L_=[['aPos',3,0],['aCorner',2,3],['aCol',4,5],['aSize',1,9]];for(const [nm,sz,off] of L_){const l=PS.a[nm];gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,40,off*4);}
      gl.bindVertexArray(null);sprVAO={vao,buf};}
    const A=[];const cr=HAZE[0]/255,cg=HAZE[1]/255,cb=HAZE[2]*0.9/255;
    for(const d of dust){const a=d.a*clamp(d.life,0,1);for(const [u,v] of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])A.push(d.x,d.y,d.z,u,v,d.wet?.9:cr,d.wet?.95:cg,d.wet?.97:cb,a,d.r);}
    gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uVP,false,VPm);gl.uniform3fv(PS.u.uR,RT);gl.uniform3fv(PS.u.uU,UP);
    gl.bindBuffer(gl.ARRAY_BUFFER,sprVAO.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW);
    gl.depthMask(false);gl.bindVertexArray(sprVAO.vao);gl.drawArrays(gl.TRIANGLES,0,A.length/10);gl.depthMask(true);
  }
  gl.bindVertexArray(null);cineEnd(sky);// 映画の風景の仕上げ（js/cine.js）
}
function renderCrewList(){const el=document.getElementById('crewList');if(!el)return;
  const h=crew.map(c=>`<div class="crew"><i style="background:${c.col}"></i>${c.name}<span>${c.job?JOBS[c.job].name:'休み'}・${LVNAME(crewLv(c))}・${c.label||'…'}</span></div>`).join('')+`<button style="margin-top:6px;width:100%" onclick="openCrewP(CITYUI.open?CITYUI.city:null)">👥 仕事を振り分ける</button>`;if(el._h!==h){el._h=h;el.innerHTML=h;}/* 変わったときだけ書き直す */}
/* ================= UI ================= */
const hudBot=()=>Math.max(...['hudTop','bCity'].map(i=>{const e=document.getElementById(i),r=e&&e.getBoundingClientRect();return r&&r.height?r.bottom:0;}));/* 運転のカードの下のはし（畳んだときに下に出る「入る」も数える） */
function toastTop(){/* 運転中は、上のカードと警告の下に出す */const t=document.getElementById('toast'),h=DRIVE.on&&Math.max(...['hudTop','hudCards'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.height&&r.top<innerHeight*.4?i==='hudTop'?hudBot():r.bottom:0;}));t.style.top=h?Math.round(h+8)+'px':'';}
function toast(m){const t=document.getElementById('toast');t.textContent=m;toastTop();t.style.opacity=1;clearTimeout(toast._t);toast._t=setTimeout(()=>t.style.opacity=0,TN.uiT*1000);}
const DIRS=['↓','→','↑','←'];
/* ---- 選択パネル ---- */
/* 家具の見た目の段階：試験モードは自由。ふだんの旅では、上げるときだけ都市でお金を払う（下げるのはいつでも無料） */
let TESTMODE=false;try{TESTMODE=BUILDMODE||localStorage.getItem('crawlerTestMode')==='1';}catch(e){}

// 時間の速さ（Kenshi のように、一時停止と早送り。作者の希望 2026-12-16）。世界全体（走る・燃料・食料・時刻・乗組員）が同じ速さで進む
const TSTEPS=[1,2,3,5,10,20,30];
function setTS(v){if(v>0)tsLast=v;timeScale=v;const b=document.getElementById('bSpeed');b.textContent=v?'時間×'+v:'⏸ 停止中';b.classList.toggle('paused',!v);
  {const s=document.getElementById('bStop');if(s){s.innerHTML=v?'⏸<span class="gl"> 停止</span>':'▶<span class="gl"> 動かす</span>';s.classList.toggle('paused',!v);}}
  document.querySelectorAll('#tsRow [data-ts]').forEach(x=>x.classList.toggle('on',+x.dataset.ts===v));try{if(DRIVE.on)recenterTerrain();}catch(e){}}

/* ================= キーボード操作（割り当ては変更できる） ================= */
// [id, 名前, 初期キー, 分類, 押している間ずっと効くか, 運転中だけ効くか]
// 運転中だけの操作（6つ目が1）は、ほかの操作と同じキーでもよい（運転中はこちらが先）。矢印キーは割り当てを変えられない（下の「移動コントローラー」）
const KEYACTS=[
  ['brake','ブレーキ','Space','運転',1,1],['camBack','視点を車両の後ろへ戻す','c','運転',0,1],['driveEnd','運転をやめる','Enter','運転',0,1],
  ['modeExt','外観の編集','1','編集'],['modeInt','内部の編集','2','編集'],['modeView','見る','3','編集'],
  ['lvUp','上の階へ',']','編集'],['lvDown','下の階へ','[','編集'],
  ['toolSel','道具：見る（選択・移動）','v','編集'],['toolBox','道具：範囲選択','b','編集'],['toolErase','道具：撤去','x','編集'],
  ['rot','向きを回す（90度）','r','編集'],['angL','回る装備の向き ⟲15度',',','編集'],['angR','回る装備の向き ⟳15度','.','編集'],
  ['place','置く（確定）','Enter','編集'],['cancel','取り消し・選択を外す','Escape','編集'],
  ['del','選んだ物を撤去','Delete','編集'],['dup','選んだ物を複製','c','編集'],
  ['undo','戻す','Ctrl+z','編集'],['redo','やり直し','Ctrl+y','編集'],['pal','パレットを畳む・開く','p','編集'],
  ['camL','視点を左へ回す','q','視点',1],['camR','視点を右へ回す','e','視点',1],['camUp','上から見下ろす','y','視点',1],['camDn','横から見る','h','視点',1],
  ['panF','画面を奥へ動かす','w','視点',1],['panB','画面を手前へ動かす','s','視点',1],['panL','画面を左へ動かす','a','視点',1],['panR','画面を右へ動かす','d','視点',1],
  ['zoomIn','近づく','=','視点',1],['zoomOut','離れる','-','視点',1],
  ['vPlan','真上の視点','7','視点'],['vIso','斜めの視点','8','視点'],['vFront','正面の視点','9','視点'],['vUnder','足回りの視点','0','視点'],['vInOut','車内／外観の切り替え','Tab','視点'],
  ['drive','運転を始める','Space','そのほか'],['battle','戦闘配置','m','そのほか'],['day','昼夜の固定','n','そのほか'],['speed','時間の速さ','t','そのほか'],['pause','一時停止・再開','f','そのほか'],
['stats','車両データ','i','そのほか'],['garage','車庫（保存・読み込み）','g','そのほか'],['qsave','今の車両を上書き保存','Ctrl+s','そのほか'],
  ['keys','キー設定','k','そのほか'],['help','使い方','F1','そのほか']];
let KEYMAP={};
function loadKeys(){KEYMAP={};for(const a of KEYACTS)KEYMAP[a[0]]=a[2];try{const s=JSON.parse(localStorage.getItem('crawlerKeys')||'{}');for(const k in s)if(k in KEYMAP)KEYMAP[k]=s[k];}catch(e){}}
function saveKeys(){try{localStorage.setItem('crawlerKeys',JSON.stringify(KEYMAP))}catch(e){}}
loadKeys();
function keyName(e){let n;const c=e.code||'';
  if(c.startsWith('Key'))n=c.slice(3).toLowerCase();else if(c.startsWith('Digit'))n=c.slice(5);else if(e.key===' '||c==='Space')n='Space';
  else if(c==='BracketLeft')n='[';else if(c==='BracketRight')n=']';else if(c==='Comma')n=',';else if(c==='Period')n='.';else if(c==='Minus'||c==='NumpadSubtract')n='-';else if(c==='Equal'||c==='NumpadAdd')n='=';else if(c==='Slash')n='/';else if(c==='Semicolon')n=';';
  else n=e.key&&e.key.length===1?e.key.toLowerCase():e.key;
  if(['Control','Shift','Alt','Meta'].includes(n))return null;
  return(e.ctrlKey||e.metaKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey&&n.length>1&&n!=='Space'?'Shift+':'')+(e.shiftKey&&n.length===1?'Shift+':'')+n;}
const keyLabel=k=>!k?'（なし）':k.replace('Space','スペース').replace('Escape','Esc').replace('Delete','Delete').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('ArrowLeft','←').replace('ArrowRight','→');
const HELD=new Set();let keyBinding=null;
function clickId(id){const e=document.getElementById(id);if(e)e.click();}
function keyAction(id){
  const sel=items.filter(o=>selSet.has(o.id));
  switch(id){
    case'modeExt':setEditMode('ext');break;case'modeInt':setEditMode('int');break;case'modeView':setEditMode('view');break;
    case'lvUp':if(curLv<NLV-1)setLv(curLv+1,true);break;case'lvDown':if(curLv>0)setLv(curLv-1,true);break;
    case'toolSel':pickTool('select');break;case'toolBox':pickTool('boxsel');break;case'toolErase':pickTool('erase');break;
    case'rot':if(pending&&pending.kind==='item'&&ITEMS[pending.t].turn){pending.a=((pending.a||0)+23)%24;rotNextA=pending.a;}else if(sel.length===1&&!ITEMS[sel[0].t].turn)rotateSel();else{rotNext=(rotNext+1)&3;if(pending&&pending.kind==='item')pendTurn(rotNext);buildPalette();}break;
    case'angL':case'angR':{const dA=id==='angL'?1:23;if(pending&&pending.kind==='item'&&ITEMS[pending.t].turn){pending.a=((pending.a||0)+dA)%24;rotNextA=pending.a;}else if(sel.length===1&&ITEMS[sel[0].t].turn){pushHist();sel[0].a=((sel[0].a||0)+dA)%24;changed();}else{rotNextA=(rotNextA+dA)%24;toast(`回る装備を置くときの向き：${rotNextA*15}°`);}break;}
    case'place':if(pending)placePending();break;
    case'cancel':pending=null;tool='select';updPal();selSet.clear();selRect=null;showSel();break;
    case'del':if(!sel.length&&typeof rmDo==='function'&&mode==='out'&&rmDo(false))break;if(sel.length){pushHist();items=items.filter(o=>!selSet.has(o.id));selSet.clear();selRect=null;changed();toast(`${sel.length}個を撤去しました`);}break;
    case'dup':clickId('sCopy');break;
    case'undo':undo();break;case'redo':redo();break;
    case'pal':clickId('bCol');break;
    case'vPlan':setView('plan');break;case'vIso':setView('iso');break;case'vFront':setView('front');break;case'vUnder':setView('under');break;case'vInOut':clickId('bView');break;
    case'drive':clickId('bDrive');break;case'battle':clickId('bBattle');break;case'day':clickId('bDay');break;case'speed':clickId('bSpeed');break;case'pause':setTS(timeScale?0:tsLast);break;
    case'camBack':setDriveCam();break;case'driveEnd':stopDrive();break;
    case'cfg':clickId('bCfg');break;case'stats':clickId('bStats');break;case'garage':openGarage();break;case'qsave':quickSave();break;
    case'keys':openKeys();break;case'help':clickId('bHelp');break;}}
function keyTick(dt){if(!HELD.size)return;const h=id=>HELD.has(id);let c=0;if(h('camL')){camTurn(dt*1.5,0);c=1;}if(h('camR')){camTurn(-dt*1.5,0);c=1;}if(h('camUp')){camTurn(0,dt*0.8);c=1;}if(h('camDn')){camTurn(0,-dt*0.8);c=1;}if(h('zoomIn')){camZoom(Math.exp(-dt*1.1));c=1;}if(h('zoomOut')){camZoom(Math.exp(dt*1.1));c=1;}
  if(DRIVE.on||c)return;
  camGoal=null;const has=id=>HELD.has(id);
  if(has('camL'))cam.yaw+=dt*1.6;if(has('camR'))cam.yaw-=dt*1.6;
  const sp=DRIVE.on?0:dt*520;if(has('panF')||has('arU'))panBy(0,sp);if(has('panB')||has('arD'))panBy(0,-sp);if(has('panL')||has('arL'))panBy(sp,0);if(has('panR')||has('arR'))panBy(-sp,0); // arU など＝工房で押している矢印キー
  if(has('zoomIn'))cam.dist=clamp(cam.dist*Math.exp(-dt*1.4),4,140);if(has('zoomOut'))cam.dist=clamp(cam.dist*Math.exp(dt*1.4),4,140);}
const keyCtx=id=>{const a=KEYACTS.find(x=>x[0]===id);return a&&a[5]?1:0;};
const typing=()=>{const a=document.activeElement;return a&&(['INPUT','TEXTAREA','SELECT'].includes(a.tagName)||a.isContentEditable);};
addEventListener('keydown',e=>{
  if(keyBinding){e.preventDefault();const n=keyName(e);if(!n)return;if(n==='Escape'){keyBinding=null;renderKeys();return;}
    for(const k in KEYMAP)if(KEYMAP[k]===n&&k!==keyBinding&&keyCtx(k)===keyCtx(keyBinding))KEYMAP[k]='';KEYMAP[keyBinding]=n;keyBinding=null;saveKeys();renderKeys();return;}
  if(typing())return;const n=keyName(e);if(!n)return;
  let id=null;const find=(c,m)=>{const a=KEYACTS.find(a=>!!a[5]===c&&KEYMAP[a[0]]===m);return a?a[0]:null;};
  if(DRIVE.on)id=find(true,n)||(n.startsWith('Shift+')&&(KEYACTS.find(a=>a[4]&&KEYMAP[a[0]]===n.slice(6))||[])[0])||null;if(!id)id=find(false,n); // 運転中は Shift を押したままでも走れる
  if(!id&&n==='Ctrl+Shift+z')id='redo';if(!id&&n==='Backspace'&&KEYMAP.del==='Delete')id='del';
  if(!id)return;e.preventDefault();const A=KEYACTS.find(a=>a[0]===id);
  if(A[4]){HELD.add(id);return;}if(e.repeat&&!['lvUp','lvDown','angL','angR','undo','redo'].includes(id))return;keyAction(id);});
addEventListener('keyup',e=>{const n=keyName(e);const base=n&&n.replace(/^(Ctrl\+|Alt\+|Shift\+)+/,'');for(const a of KEYACTS)if(a[4]&&KEYMAP[a[0]]&&KEYMAP[a[0]].replace(/^(Ctrl\+|Alt\+|Shift\+)+/,'')===base)HELD.delete(a[0]);});
addEventListener('blur',()=>HELD.clear());
// キー設定の画面
function openKeys(){document.getElementById('keyp').style.display='flex';renderKeys();}
function renderKeys(){const box=document.getElementById('keyList');let h='',g='';
  for(const [id,n,def,grp] of KEYACTS){if(grp!==g){g=grp;h+=`<div class="kg">${grp}</div>`;if(grp==='運転')h+='<div class="kr"><span>アクセル・バック・ハンドル（変えられません。工房では画面が動きます）</span><b>↑ ↓ ← →</b></div>';}
    h+=`<div class="kr"><span>${n}</span><button data-kb="${id}" class="${keyBinding===id?'on':''}">${keyBinding===id?'キーを押す…':keyLabel(KEYMAP[id])}</button>${KEYMAP[id]!==def?`<button data-kd="${id}" title="初期に戻す">↺</button>`:''}</div>`;}
  box.innerHTML=h;box.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{keyBinding=b.dataset.kb;HELD.clear();renderKeys();});
  box.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>{const a=KEYACTS.find(x=>x[0]===b.dataset.kd);for(const k in KEYMAP)if(KEYMAP[k]===a[2]&&keyCtx(k)===keyCtx(a[0]))KEYMAP[k]='';KEYMAP[a[0]]=a[2];saveKeys();renderKeys();});}
document.getElementById('keyReset').onclick=()=>{try{localStorage.removeItem('crawlerKeys')}catch(e){}loadKeys();keyBinding=null;renderKeys();toast('キーの割り当てを初期設定に戻しました');};
document.getElementById('keyClose').onclick=()=>{keyBinding=null;document.getElementById('keyp').style.display='none';};
document.getElementById('bKeys').onclick=openKeys;

// 履帯の配置：真上から四角で置く・消す・分割や幅を変える
function pickTrackTile(sx,sy){setupCam();const dx=(sx-CW/2+SCX)/focal,dy=-(sy-CH/2)/focal;
  const d=norm([FW[0]+RT[0]*dx+UP[0]*dy,FW[1]+RT[1]*dx+UP[1]*dy,FW[2]+RT[2]*dx+UP[2]*dy]);if(Math.abs(d[1])<1e-4)return null;const t=(plY()+(DRIVE.on?0:VT.bob||0)-eye[1])/d[1];if(t<0)return null;
  return[clamp(Math.floor(eye[0]+d[0]*t+L/2),-3,L+2),clamp(Math.floor(eye[2]+d[2]*t+W/2),-4,W+3)];}
function tracksToCustom(){if(customTracks())return;CFG.trackCustom=true;CFG.tracks=TK.rows.map(R=>{const us=R.units;return{x0:Math.min(...us.map(u=>u.idl.x)),x1:Math.max(...us.map(u=>u.spr.x)),z0:R.zc-R.tw/2,z1:R.zc+R.tw/2,u:us.length};});}
const TRW=[0.6,0.9,1.2,1.6,2.0,2.6,3.2,3.8];
const TRR=[0.2,0.28,0.36,0.45,0.55,0.65,0.75];
function trackEdit(kind,i0,i1,j0,j1){setTimeout(()=>{if(isTrackTab(palTab.ext))buildPalette();},0);if(/^g(paint|arm|armdel|far|near)$/.test(kind))return gearEdit(kind,i0,i1,j0,j1);if(kind==='legadd'||kind==='legdel'||kind==='legang'||kind==='legtilt')return legEdit(kind,i0,i1,j0,j1);if(/^tire/.test(kind))return tireEdit(kind,i0,i1,j0,j1);const X0=i0-L/2,X1=i1+1-L/2,Z0=j0-W/2,Z1=j1+1-W/2;const hit=T=>Math.min(T.x0,T.x1)<X1&&Math.max(T.x0,T.x1)>X0&&T.z0<Z1&&T.z1>Z0;
  if(kind==='add'){if(i1-i0+1<2){toast('履帯は前後に2マス以上の長さで囲んでください');return false;}tracksToCustom();
    const T={x0:X0,x1:X1,z0:Z0+0.05,z1:Z1-0.05,u:1};if((T.z1-T.z0)>16){const c=(T.z0+T.z1)/2;T.z0=c-8;T.z1=c+8;}
    
    CFG.tracks.push(T);toast(`履帯を置きました（長さ${(X1-X0).toFixed(0)}マス・幅${(T.z1-T.z0).toFixed(1)}m）`);return true;}
  tracksToCustom();const hs=CFG.tracks.filter(hit);if(!hs.length){toast('囲んだ所（タップした所）に履帯がありません');return false;}
  if(kind==='del'){CFG.tracks=CFG.tracks.filter(T=>!hit(T));if(!CFG.tracks.length)toast('履帯がすべて無くなりました。「履帯を置く」で置いてください');else toast(`履帯を${hs.length}本消しました`);return true;}
  if(kind==='units'){for(const T of hs){T.u=(T.u||1)%4+1;delete T.cuts;}toast(`前後の分割を ${hs.map(T=>T.u).join('・')} 等分にしました（長さが足りないときは少なくなります）`);return true;}
  if(kind==='cut'){const xc=(X0+X1)/2;let msg='';
    for(const T of hs){const gap=trackGap(T.r);const xR=Math.min(T.x0,T.x1),xF=Math.max(T.x0,T.x1);
      if(!Array.isArray(T.cuts)){const sg=trackSegs(T,gap);T.cuts=[];for(let q=1;q<sg.length;q++)T.cuts.push((sg[q-1][1]+sg[q][0])/2);}
      const near=T.cuts.findIndex(c=>Math.abs(c-xc)<0.9);
      if(near>=0){T.cuts.splice(near,1);msg='分割をなくしてつなげました';}
      else{const cs=T.cuts.concat([xc]).sort((p,q)=>p-q);let a=xR,ok=true;for(const c of cs){if(c-gap/2-a<TRK_MIN){ok=false;break;}a=c+gap/2;}if(xF-a<TRK_MIN)ok=false;
        if(!ok){msg=`そこで分けると短すぎます（1つ${TRK_MIN}m以上必要）`;continue;}T.cuts=cs;msg='ここで履帯を分割しました';}
      T.u=T.cuts.length+1;}
    toast(msg+(hs.length>1?`（${hs.length}本）`:''));return true;}
  if(kind==='size'){for(const T of hs){const r=T.r>0?T.r:CFG.wr;T.r=TRR.find(v=>v>r+0.01)||TRR[0];}toast(`転輪の大きさ（直径）を ${hs.map(T=>(T.r*2).toFixed(1)+'m').join('・')} にしました。小さい履帯は支柱で車体につながります`);return true;}
  if(kind==='width'){for(const T of hs){const w=T.z1-T.z0,c=(T.z0+T.z1)/2;const n=TRW.find(v=>v>w+0.05)||TRW[0];T.z0=c-n/2;T.z1=c+n/2;}toast(`履帯の幅を ${hs.map(T=>(T.z1-T.z0).toFixed(1)+'m').join('・')} にしました`);return true;}
  return false;}
/* ================= 走行・粉じん ================= */
function updateWorld(dt){
  if(!DRIVE.on){speedNow+=(0-speedNow)*Math.min(1,dt*0.8);travel+=speedNow*dt*FRONT;}
  if(speedNow>0.3&&wdSpray(dt)){}else if(speedNow>0.3&&TN.dstK>0){if(!gaDust())for(const R of TK.rows)if(Math.random()<dt*speedNow*2.2*2/TK.rows.length*TN.dstK)dust.push({x:-FRONT*(L/2+0.9),y:0.3,z:R.zc+(Math.random()-0.5)*0.5,r:(0.3+Math.random()*0.4)*TN.dstR,a:TN.dstA,life:1.6});
    const g=items.find(o=>o.t==='generator'&&surf(o.lv+1,o.i,o.j)===3);if(g&&mode==='out'&&Math.random()<dt*4){const w=g2w(g.i+0.5,g.j+0.5);dust.push({x:w[0],y:lvY(g.lv+1)+1.4,z:w[1],r:0.18,a:0.4,life:1.4,smoke:1});}}
  for(const d of dust){d.life-=dt*0.6;d.x-=(d.smoke?speedNow*0.6:speedNow*0.85)*dt*FRONT;if(d.wet){d.vy-=dt*7;d.y=Math.max(d.wet,d.y+d.vy*dt);d.r+=dt*0.25;continue;}d.y+=dt*(d.smoke?0.9:0.35);d.r+=dt*(d.smoke?0.5:0.9);}
  dust=dust.filter(d=>d.life>0);if(dust.length>220)dust.splice(0,dust.length-220);
}

/* ================= 運転（マップの上を自分で走る） ================= */
let DRIVE={on:false,cam:'chase'};
let VEH={x:MAP.cities[0].x+45,z:MAP.cities[0].z,h:0,v:0,y:0,pitch:0,roll:0};
const STICK={x:0,y:0,id:null};let bumpT=0;
try{const s=JSON.parse(localStorage.getItem('crawlerWorld')||'null');if(s&&isFinite(s.x)&&s.v===MAPV)Object.assign(VEH,{x:s.x,z:s.z,h:s.h||0},s.o?{tip:{s:1,ax:'r',over:true},roll:Math.PI*.9}:null);}catch(e){}
function saveWorld(){try{localStorage.setItem('crawlerWorld',JSON.stringify({x:VEH.x,z:VEH.z,h:VEH.h,v:MAPV,o:VEH.tip&&VEH.tip.over&&!TC.on?1:0}))}catch(e){}}
const fwdW=()=>[FRONT*Math.cos(VEH.h),FRONT*Math.sin(VEH.h)];
const toLocal=(x,z)=>{const dx=x-VEH.x,dz=z-VEH.z,c=Math.cos(VEH.h),s=Math.sin(VEH.h);return[c*dx+s*dz,-s*dx+c*dz];};
const toWorld=(lx,lz)=>{const c=Math.cos(VEH.h),s=Math.sin(VEH.h);return[VEH.x+c*lx-s*lz,VEH.z+s*lx+c*lz];};
// 車体の大きさ（岩に当たる範囲）
function vehHalf(){if(legMode())return[L/2+1.3,W/2+legReach()];if(tireMode())return tireHalf();let ex=0.3;if(TK.units&&TK.units.length)ex=Math.max(0.3,Math.max(...TK.units.map(u=>Math.max(Math.abs(u.spr.x)+u.spr.rp,Math.abs(u.idl.x)+u.idl.r)))-L/2);
  let ez=W/2+0.2;for(const R of TK.rows||[])ez=Math.max(ez,Math.abs(R.zc)+(R.tw||CFG.tw)/2);return[L/2+Math.max(1.3,ex),ez];}
// 十字キー：上下で前進・後退、左右だけならその場で旋回（履帯と脚だけ。タイヤは止まったままでは向きが変わらない）、上下と一緒なら進みながら曲がる
const DPAD=new Set();let DPS=null; // DPS＝移動コントローラーで前進・後退しながら左右へすべらせた量（−1〜1。すべらせていないときは null）
function driveInput(){let t=0,s=0;if(CITYUI.open)return[0,0];const k=x=>DPAD.has(x);
  if(k('u')||HELD.has('panF'))t+=1;if(k('d')||HELD.has('panB'))t-=1;if(k('l')||HELD.has('panL'))s-=1;if(k('r')||HELD.has('panR'))s+=1;if(DPS!=null)s+=DPS;return[clamp(t,-1,1),clamp(s,-1,1)];}
// 時間の速さ（×1・×4・×15）に合わせて移動も速くする。速すぎて岩を通り抜けないよう細かく分けて進める
const DRIVE_TEST=2.2; // 試験用：移動を速めにする倍率
function driveUpdate(dt){if(!DRIVE.on)return;siteTick(dt*GAMESPEED()/60,timeScale?dt:0);const tot=dt*(typeof timeScale!=='undefined'?timeScale:1);const n=Math.max(1,Math.ceil(tot/0.05),Math.min(40,Math.ceil(Math.abs(VEH.v||0)*tot/4)));/* 速いときは細かく分けて、岩をすり抜けないようにする */for(let q=0;q<n;q++)driveStep(tot/n,q===n-1);}
let mvBurn=()=>{}; // 走った分の燃料。中身は js/drive.js が入れる
// 最高速度を抑える割合（0.1〜1。1＝制限なし。スライドは js/speed-limit.js。作者の指示 2026-12-28）。割合は、固い平らな地面で今の車両が出せる速さに掛ける。前も後ろも横も同じ上限
let SPL=(()=>{try{const v=+localStorage.getItem('crawlerSpLim');return v>=.1&&v<=1?v:1;}catch(e){return 1;}})();
let spEsc=()=>1e9;/* 護衛の間の上限（いちばん遅い車両に合わせる）。js/babel-watch.js が入れる */const SPLMIN=3,spTop=()=>Math.min(spEsc(),VEH._mv&&VEH._mv.top?VEH._mv.top*TN.drvV:90/* 走り出す前の1コマだけ */),spCap=()=>SPL<1?Math.max(SPLMIN,spTop()*SPL):spEsc(); // どれも時速km。遅すぎて「動けない」と間違えないよう、時速3kmは残す
let wdSpray=()=>false; // 水の中のしぶき（js/kel-wade.js）
function driveStep(dt,last){const h0=VEH.h,[t0,s0]=driveInput();if(FA.on){faStep(dt);if(!FA.on)FA.ax=null;return driveEnd(dt,last,SURF[surfAt(VEH.x,VEH.z)]);}/* 宙にいる間（js/crash.js） */let t=t0,s=s0,q0=lwInput();DEP.busy=false;if((t0||s0||q0)&&(DEP.v>0.02||DEP.dig||DEP.arms)){for(const G of Object.values(DEP.g))G.on=false;if(DEP.dig||DEP.arms){DEP.dig=false;DEP.arms=false;funcRender();}if(DEP.v>0.02){t=0;s=0;q0=0;DEP.busy=true;}}
  const st=SURF[surfAt(VEH.x,VEH.z)];const [fx,fz]=fwdW();
  const L2=L/2,gF=groundH(VEH.x+fx*L2,VEH.z+fz*L2),gB=groundH(VEH.x-fx*L2,VEH.z-fz*L2);const grade=(gF-gB)/L;
  if(last||VEH._rg==null)VEH._rg=mvRough(VEH.x,VEH.z);const mv=mvDrive(t,grade,VEH._rg,surfAt(VEH.x,VEH.z)),vmax=mv.vmax*TN.drvV;mvBurn(Math.abs(VEH.v)*dt,VEH.v,VEH._mv.d,VEH._rg,surfAt(VEH.x,VEH.z)); // 走りの仕組み（js/drive.js）
  if(VEH.tip){t=0;s=0;}
  const br=HELD.has('brake')&&!CITYUI.open;if(br)t=0;if(br||VEH.tip||DEP.busy)VEH.rb=VEH.rf=0;else[t,s]=mvBackInput(dt,t,s); // ブレーキ（スペース）
  const lk=mvLock(dt,s),tgt=VEH.rb>0?-VEH.rbD*13*MVW:t>=0?t*Math.min(mvScrub(vmax,lk),spCap()*MVW):t*Math.min(vmax*0.45,spCap()*MVW);{const spdUp=Math.abs(tgt)>Math.abs(VEH.v)&&tgt*VEH.v>=0,a=(spdUp?mv.acc*TN.drvA:mv.dec*TN.drvB*(br?TN.drvK:1))*(!br&&!spdUp&&spCap()<1e9&&tgt*VEH.v>0?Math.min(1,(8+(Math.abs(VEH.v)-Math.abs(tgt))/MVW*1.2)*MVW/mv.dec):1)*dt;/* 走りながら上限を下げたときは、急ブレーキにしない */VEH.v+=clamp(tgt-VEH.v,-a,a);}
  {const om=!mv.piv&&performance.now()-(VEH.jam||0)<900?Math.max(.22,mv.yaw(lk)):mv.yaw(lk);/* 曲がる速さ（js/drive.js の M.yaw） */const w=s*om*TN.drvT*(VEH.v<-0.2||(t<0&&VEH.v<=0.2)?-1:1),a=Math.max(.35,om)*TN.drvT*3.6*dt;VEH.om=(VEH.om||0)+clamp(w-(VEH.om||0),-a,a);if(VEH.tip)VEH.om=0;}const nh=VEH.h+VEH.om*dt; // 曲がり始めと終わりはなめらかに
  const nx=VEH.x+fx*VEH.v*dt,nz=VEH.z+fz*VEH.v*dt;
  const mdir=Math.abs(VEH.v)>0.05?Math.sign(VEH.v):Math.sign(t),gy=groundH(VEH.x,VEH.z);MVU=mvU();const mb=VEH.tip?null:mobBlock(nx,nz,mdir);
  const hit=mb?null:hitRock(nx,nz,nh);if((mb&&mb.k!=='over'||hit)&&(t||Math.abs(VEH.v)>1)&&mvSlide(dt,nh,s,mdir,mb&&mb.k,hit)){/* 止まらずに壁沿いへ流れた（js/drive.js） */if(hit&&hit.includes('（')){bumpT-=dt;if(bumpT<=0){toast(hit);bumpT=4;}}}
  else if(mb){faHit(Math.abs(VEH.v)/MVW,mdir,0,mb.k);mvJam(mdir);mobStuck(mb,Math.abs(VEH.v),mdir);VEH.h=nh;VEH.v=-mdir*Math.min(0.4,Math.abs(VEH.v)*0.2);}
  else if(hit){faHit(Math.abs(VEH.v)/MVW,mdir,0,null,hit);const h2=hitRock(VEH.x,VEH.z,nh);if(!h2)VEH.h=nh;VEH.v*=-0.15;bumpT-=dt;if(bumpT<=0){toast(`${hit}にぶつかりました`);bumpT=2.5;}}
  else{VEH.x=nx;VEH.z=nz;VEH.h=nh;mvClimb(gy,groundH(nx,nz));}MVU=null;
  lwStrafe(dt,q0); // 4本以上の脚の平行移動（js/legwalk.js）
  // 地面に合わせた高さと傾き
  const ex=Math.cos(VEH.h),ez=Math.sin(VEH.h),hl=L/2,hw=W<3?Math.max(W/2,mobHalf()):W/2; // 細い車体は、足回りが着いている幅で横の傾きを見る
  const f=groundH(VEH.x+ex*hl,VEH.z+ez*hl),b=groundH(VEH.x-ex*hl,VEH.z-ez*hl),zp=groundH(VEH.x-ez*hw,VEH.z+ex*hw),zn=groundH(VEH.x+ez*hw,VEH.z-ex*hw);
  const gc=groundH(VEH.x,VEH.z);const lw=legMode()&&!VEH.tip?lwPose():null;const ty=lw?lw.y:Math.max(gc,(f+b+zp+zn)/4)-(typeof mudSink==='function'?mudSink():0)+(VEH.tip?(VEH.tip.ax==='r'?W*0.5*Math.abs(Math.sin(VEH.roll)):L*0.3*Math.abs(Math.sin(VEH.pitch))):0);
  let pt=Math.atan((f-b)/L),rl=-Math.atan((zp-zn)/(2*hw));if(!VEH.tip&&cyKind()==='two')rl=cyLean(rl); // 二輪は地面に合わせず、曲がる内側へ傾く
  // 脚は、曲げ伸ばしが届く間は車体を水平に保つ（荷の偏りの傾きも打ち消す。js/legwalk.js）
  if(lw){pt=lw.pt-(STATS.pitch||0);rl=lw.rl-(STATS.roll||0);}
  if(VEH.tip){if(VEH.tip.over)rl=VEH.tip.s*Math.PI*.93;else if(VEH.tip.ax==='r')rl=VEH.tip.s*1.35;else{pt=Math.sign(pt||1)*0.9;}}
  faStuckTick(dt,t0||s0);if(!faLook())bodyFit(dt,ty,pt,rl); // 高さと傾きを地面に合わせる（js/drive.js）
  speedNow=Math.hypot(VEH.v,VEH.vs||0);travel+=VEH.v*dt*FRONT;travelH+=Math.atan2(Math.sin(VEH.h-h0),Math.cos(VEH.h-h0));driving=speedNow>0.05||q0!==0||Math.abs(t0)>0.05||Math.abs(s0)>0.05;
  driveEnd(dt,last,st);}
function driveEnd(dt,last,st){
  if(last&&((TER.cx==null)||Math.hypot(VEH.x-TER.cx,VEH.z-TER.cz)>(timeScale>=20?360:timeScale>=10?220:100)))recenterTerrain();
  DRIVE.saveT=(DRIVE.saveT||0)+dt;if(DRIVE.saveT>3){DRIVE.saveT=0;saveWorld();}
  if(last)updateHud(st);}
// ワールド座標 → 車両中心の座標（描画用）
function worldMatrix(){return M4.mul(M4.tr(0,-VEH.y,0),M4.mul(M4.ry(VEH.h),M4.tr(-VEH.x,0,-VEH.z)));}
function startDrive(){if(DRIVE.on)return;DRIVE.on=true;stMineOut();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(editMode!=='view')setEditMode('view');if(mode!=='out')setMode('out');curView='iso';planView=false;
  VEH.y=groundH(VEH.x,VEH.z);recenterTerrain();setDriveCam();document.getElementById('side').classList.add('hide');document.getElementById('drivehud').style.display='block';document.getElementById('bDrive').textContent='■ 運転をやめる';vnUpdate();document.getElementById('bDrive').classList.add('on');
  const c=cityAt(VEH.x,VEH.z);toast((c?`${c.name}から出発します。`:'')+'左下の扇のまん中を押すと進み、押したまま上の扇へすべらせると曲がります（キーボードは矢印キー）');renderViewBar();}
function stopDrive(){if(!DRIVE.on)return;DRIVE.on=false;cityNote('');VEH.v=0;speedNow=0;driving=false;STICK.x=STICK.y=0;DPAD.clear();document.getElementById('drivehud').style.display='none';document.getElementById('bDrive').textContent='走らせる';vnUpdate();document.getElementById('bDrive').classList.remove('on');saveWorld();
  const c=cityAt(VEH.x,VEH.z);toast(c?`${c.name}に停車しました。ここでは改造できます`:'停車しました（改造は都市の中でだけできます）');}
/* カメラ（作者の指示 2026-12-20「切り替わりの角度を廃止して、滑らかに」「もっと上を向けるように」「滑らかな左右移動」）：
   段階はない。camGoal＝めざす向き・距離・場所へ、なめらかに寄っていく。運転中も工房も同じ関数を使う */
const camPMin=()=>mode==='out'||DRIVE.on?-TN.camUp:0.12,camPMax=()=>DRIVE.on?1.45:1.553;
const dcamMid=()=>(L*1.55+14)*TN.camD;
/* 追従カメラ（作者の指示 2026-12-23「車両に追従するカメラを追加」）：曲がると車両が先に向きを変え、カメラは少し遅れて後ろへ回り込む。
   速いほど少し引く。自分で視点を回したときは、走っていれば2.5秒後に後ろへ戻る。「自由」は、今までどおり自分では動かない。
   a・d＝今のカメラに足してある遅れの角度と引きの距離（めざす向き camGoal には入れない） */
const CFO={on:(()=>{try{return localStorage.getItem('crawlerCamF')==='1';}catch(e){return false;}})(),a:0,d:0,h:null,t:0};
// カメラの種類：follow 追従・free 自由・side 横・front 前・top 真上（作者の選択 2026-12-23）。覚えるのは追従か自由かだけ（f）。横・前・真上は、向きが決まったカメラ
//  横・前・真上のときに自分で視点を回す・ずらすと「自由」になる。寄る・離れるだけなら、そのまま。「視点を戻す」で、追従か自由へ戻って後ろから
const CMODE={k:CFO.on?'follow':'free',f:CFO.on,s:1,w:(()=>{try{return{2:'view',3:'eye'}[localStorage.getItem('crawlerCamF')]||'';}catch(e){return'';}})()};// w＝前が見える「風景」「運転手の視点」を選んだとき。次に運転を始めたときも同じ画角にする
// 車両の角度に追従するか（作者の指示 2026-12-26「車両の角度に追従するかしないかオン・オフで選べるようにする」）。
//  オン＝今までどおり、車両が曲がるとカメラも一緒に回る。オフ＝カメラは同じ方角を向いたままで、画面の中の車両が向きを変える。どちらも車両の場所には付いていく
//  「追従」は後ろへ回り込むカメラなので、選ぶとオンに、オフにすると「自由」になる
const CFA={on:(()=>{try{return localStorage.getItem('crawlerCamT')!=='0';}catch(e){return true;}})()};
function camAngle(on){CFA.on=on;try{localStorage.setItem('crawlerCamT',on?'1':'0');}catch(e){}if(!on&&CFO.on)camFollow(false);camFUi();}
// 車両が dh 回った分だけカメラを回し戻す（描くときの前後左右は、車両が基準のため）。ずらした分も同じだけ回す
function cfaTick(dh){if(CFA.on||!DRIVE.on||!dh)return;const c=Math.cos(dh),n=Math.sin(dh);for(const g of[cam,camGoal]){if(!g)continue;if(g.yaw!=null)g.yaw+=dh;if(g.tx!=null&&g.tz!=null){const x=g.tx,z=g.tz;g.tx=x*c+z*n;g.tz=z*c-x*n;}}}
function camSet(k){CMODE.k=k;CFO.on=k==='follow'||k==='view';CFO.t=0;camFUi();}
function camFollow(on){CMODE.f=on;CMODE.w='';try{localStorage.setItem('crawlerCamF',on?'1':'0');}catch(e){}camSet(on?'follow':'free');if(on&&DRIVE.on)setDriveCam();}
function camMode(k){if(k==='view'||k==='eye'){CMODE.w=k;try{localStorage.setItem('crawlerCamF',k==='view'?'2':'3');}catch(e){}if(k==='view'&&!CFA.on){CFA.on=true;try{localStorage.setItem('crawlerCamT','1');}catch(e){}}setDriveCam();return;}if(k==='follow'||k==='free'){if(k==='follow'&&!CFA.on)camAngle(true);camFollow(k==='follow');return;}CMODE.s=k==='side'&&CMODE.k==='side'?-CMODE.s:1;camSet(k);dcamApply();
  const y=k==='side'?-Math.PI/2*CMODE.s:k==='front'?Math.PI:0,fit=n=>n*focal/CW,d=k==='side'?Math.max(dcamMid(),fit(L*1.12)+W/2):k==='top'?dcamMid()*1.25:dcamMid();
  const b=-Math.PI/2*FRONT+y;camGoal={yaw:b+Math.round((cam.yaw-b)/(2*Math.PI))*2*Math.PI,pitch:k==='top'?camPMax():k==='side'?.16:.2,dist:Math.min(d,(L*3.2+34)*TN.camD),tx:0,tz:0};}
const camFree=()=>{if(DRIVE.on&&!CMODE.w&&CMODE.k!=='follow'&&CMODE.k!=='free')camSet('free');};
let camFUi=()=>{}; // 絵のボタンに出す（js/cam-ui.js が入れ替える）
function cfoTick(dt){let dh=CFO.h==null?0:VEH.h-CFO.h;CFO.h=VEH.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));cfaTick(dh);const on=CFO.on&&DRIVE.on;
  if(!on){CFO.a*=Math.exp(-dt*5);CFO.d*=Math.exp(-dt*5);if(Math.abs(CFO.a)<1e-4&&Math.abs(CFO.d)<.01)CFO.a=CFO.d=0;}
  else{if(Math.abs(dh)<.6)CFO.a=clamp((CFO.a+dh)*Math.exp(-dt*.95),-.5,.5);const v=Math.abs(VEH.v)/(DRIVE_TEST*25);CFO.d+=(cam.dist*.22*Math.min(1,v)-CFO.d)*(1-Math.exp(-dt*1.2));
    if(!camGoal&&!CAMHOLD&&performance.now()-CFO.t>2500&&(Math.abs(VEH.v)>DRIVE_TEST*.6||Math.abs(VEH.om||0)>.03)){const k=1-Math.exp(-dt*1.8),b=-Math.PI/2*FRONT,w=b-cam.yaw;cam.yaw+=Math.atan2(Math.sin(w),Math.cos(w))*k;cam.tx-=cam.tx*k;cam.tz-=cam.tz*k;}}
  cam.yaw+=CFO.a;cam.dist+=CFO.d;}
function camG(){CFO.t=performance.now();const d={yaw:cam.yaw-CFO.a,pitch:cam.pitch,dist:cam.dist-CFO.d,tx:cam.tx,tz:cam.tz};camGoal=Object.assign(d,camGoal||{},{k:16});return camGoal;}
// 回す・傾ける（ラジアン）、近づく・離れる（倍）、左右・上下へずらす（画面の点）
function camTurn(dy,dp){camFree();const g=camG();g.yaw+=dy;g.pitch=clamp(g.pitch+dp,camPMin(),camPMax());if(!DRIVE.on){if(planView&&g.pitch<1.4){planView=false;curView='iso';VS.cutKey='';if(CAMHOLD)CAMHOLD.re=1;else renderViewBar();}}}
function camZoom(m){const g=camG();g.dist=DRIVE.on?clamp(g.dist*m,(L*0.5+5)*TN.camD,(L*3.2+34)*TN.camD):clamp(g.dist*m,4,140);}
function camPan(dx,dy){camFree();const g=camG(),c=Object.assign({},cam);cam.tx=g.tx;cam.tz=g.tz;cam.yaw=g.yaw;cam.pitch=g.pitch;cam.dist=g.dist;panBy(dx,dy);g.tx=cam.tx;g.tz=cam.tz;Object.assign(cam,c);}
// 押している間ずっと動かすボタン。what＝r 回す・t 角度・z ズーム・x 左右・y 上下、d＝向き
let CAMHOLD=null;
function camRun(h,dt){const k=h[0],d=h[1];if(k==='r')camTurn(d*dt*1.5,0);else if(k==='t')camTurn(0,d*dt*0.8);else if(k==='z')camZoom(Math.exp(d*dt*1.1));else if(k==='x')camPan(-d*dt*420,0);else camPan(0,-d*dt*420);}
function camHold(b,k,d){b.style.touchAction='none';b.addEventListener('pointerdown',e=>{if(e.button)return;CAMHOLD={h:[k,d],id:e.pointerId};camRun([k,d],0.07);});b.onclick=e=>{if(!e.detail)camRun([k,d],0.25);};b.oncontextmenu=e=>e.preventDefault();}
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(CAMHOLD&&CAMHOLD.id===e.pointerId){const r=CAMHOLD.re;CAMHOLD=null;if(r)renderViewBar();}},true); // 押している間はボタンを作り直さない（離したことが分からなくなるため）
addEventListener('blur',()=>{CAMHOLD=null;});
function camTick(dt){if(CAMHOLD)camRun(CAMHOLD.h,dt);if(!DRIVE.on)CFO.a=CFO.d=0;cam.yaw-=CFO.a;cam.dist-=CFO.d;
  const g=camGoal;if(g){const k=1-Math.exp(-dt*(g.k||TN.camS));let on=false;for(const n of['yaw','pitch','dist','tx','tz']){if(g[n]==null)continue;const d=g[n]-cam[n],e=n==='dist'?0.02:n[0]==='t'?0.01:0.001;if(Math.abs(d)<e)cam[n]=g[n];else{cam[n]+=d*k;on=true;}}if(!on&&!CAMHOLD)camGoal=null;}
  cfoTick(dt);}
function dcamApply(){cam.ty=FY+1.6+TN.camH;}
function setDriveCam(){dcamApply();camSet(CMODE.w||(CMODE.f?'follow':'free'));if(CMODE.w==='eye'&&window.EYV){window.EYV.yaw=window.EYV.pit=0;window.EYV.z=1;}const b=-Math.PI/2*FRONT;camGoal={yaw:b+Math.round((cam.yaw-b)/(2*Math.PI))*2*Math.PI,pitch:CMODE.w==='view'?.02:TN.camP1,dist:dcamMid(),tx:0,tz:0};}
// 画面の表示（速度・地面・近くの場所・小地図）
function updateHud(st){const el=document.getElementById('hudTxt');if(!el)return;warnTick();DRIVE.hudT=(DRIVE.hudT||0)+1;if(DRIVE.hudT%6)return;cityBtnTick();
  const [p,d]=nearestPlace();const kmh=Math.round(Math.hypot(VEH.v,VEH.vs||0)/3/DRIVE_TEST*3.6*10)/10;const [fx,fz]=fwdW();const deg=(Math.atan2(fx,-fz)*180/Math.PI+360)%360;const dir=['北','北東','東','南東','南','南西','西','北西'][Math.round(deg/45)%8];
  const inCity=cityAt(VEH.x,VEH.z);
  el.innerHTML=`<div class="hs"><b>${kmh.toFixed(1)}</b><div class="sp2"><span><span class="kmu">km/h　</span>${dir}　<span style="color:var(--dim)">${st.name}</span></span><small>${inCity?'🏙 '+inCity.name+(typeof HSH!=='undefined'&&inCity===HSH.c?hshIn(VEH.x,VEH.z,0)?'の中':hshGate(VEH.x,VEH.z)!==null?'の門の前':'の前':inCity.edge?'の前':cityIn(VEH.x,VEH.z)?'の中':'のそば'):p?p.name+' まで '+(d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'):''}</small></div></div>`;
  const hc=document.getElementById('hudCards');if(hc){const cards=[];const sh=siteHud();if(sh)cards.push(sh);const jh=jobHud();if(jh)cards.push(jh);
    if(DEP.has&&DEP.v>0.01)cards.push(`<span style="color:#f0c060">${DEP.busy?'⚙ 装置を格納中…（格納すると動けます）':'⚙ '+Object.entries(DEP.g).filter(([k,G])=>G.v>0.01).map(([k,G])=>FUNCN[k]+(G.v>0.99?'：展開':G.on?'：展開中':'：格納中')).join('・')}</span>`);
    {const mh=mobHud();if(mh)cards.unshift(mh);}
    const h=WRN.html+cards.map(c=>`<div class="hc">${c.replace(/^<br>/,'')}</div>`).join('');if(!hc._mob){hc._mob=1;hc.addEventListener('click',e=>{if(e.target&&e.target.id==='bRight')mobRight();});}if(hc._h!==h){hc._h=h;hc.innerHTML=h;toastTop();}}
  drawMinimap();}
// 移動コントローラー「光の扇」（左下）と矢印キー（作者が選択 2026-12-23）
//  まん中を押すと前進。離さずにすべらせた先で動きが決まる：上の扇＝その向きへ曲がりながら前進、下＝後退（左右へずらすと曲がりながら）、左右＝横移動（横に歩ける脚の車両だけ）
//  まん中を通らずに、扇の左右の端を直接押すと、その場で向きを変える（タイヤの車両は、いっぱいに切って前へ進む）。まん中の近くでは、必ずまっすぐ。形の寸法は FANG（絵は js/pad-art.js も同じ数字を使う）
const FANG={W:248,H:260,X:124,Y:140,R:134,r0:47,HB:36,RB:116,A:62*Math.PI/180,B:40*Math.PI/180,ta:null}; // ta＝指の向き（触っている間だけ）
(function(){const pad=document.getElementById('dpad');if(!pad)return;const touch=new Map(),keys=new Set(),DIR=['u','d','l','r'],SIDE=['sl','sr'],{A,B,r0,HB}=FANG;
  const hit=document.createElement('div');hit.className='fhit';pad.prepend(hit);
  const upd=()=>{const on=new Set(keys);for(const v of touch.values())for(const d of v)on.add(d);for(const d of[...DIR,...SIDE])on.has(d)?DPAD.add(d):DPAD.delete(d);DPS=null;FANG.ta=null;for(const v of touch.values()){if(v.s!=null)DPS=v.s;FANG.ta=v.ta;}
    pad.querySelectorAll('[data-dp]').forEach(b=>b.classList.toggle('on',DPAD.has(b.dataset.dp)));};
  const ease=v=>Math.sign(v)*Math.pow(Math.abs(v),1.25);
  // 指の場所 → 動き。p＝1つ前の動き（境目で行ったり来たりしないよう、今の動きを6°ぶん広く取る）
  const at=(e,p)=>{const q=hit.getBoundingClientRect(),k=FANG.W/q.width,dx=(e.clientX-q.left)*k-FANG.X,dy=(e.clientY-q.top)*k-FANG.Y,d=Math.hypot(dx,dy),a=Math.atan2(dx,-dy),b=Math.abs(a),g=.105,leg=pad.querySelector('[data-dp="sl"]').style.display!=='none';
    let m=p&&p.m;const o=(v,x)=>Object.assign(v,{m},x);
    if(!p&&d>r0&&b<A&&b>A*.45&&mvPivot())m='spin';
    else if(m!=='spin'){if(d<22)m=!p||d<12?'go':m;else if(leg){const u=A+(m==='go'?g:m==='side'?-g:0),v=Math.PI-B+(m==='back'?-g:m==='side'?g:0);m=b<=u?'go':b>=v?'back':'side';}else m=b>(m==='back'?1.95:2.16)?'back':'go';}
    const w=clamp((d-14)/32,0,1);
    if(m==='spin'){const l=Math.abs(dx)<8&&p?p[0]:dx<0?'l':'r';return o([l],{ta:(l==='l'?-1:1)*A*.85});}
    if(m==='side')return o([dx<0?'sl':'sr'],{ta:0});
    if(m==='back'){const v=clamp((Math.PI-b)*(a<0?-1:1)/B,-1,1)*w;return o(['d'],{s:ease(v),ta:v*B});}
    const v=clamp(a/A,-1,1)*w;return o(['u'],{s:ease(v),ta:v*A});};
  hit.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();e.stopPropagation();try{hit.setPointerCapture(e.pointerId);}catch(x){}const v=at(e);touch.set(e.pointerId,v);upd();});
  hit.addEventListener('pointermove',e=>{const t=touch.get(e.pointerId);if(!t)return;touch.set(e.pointerId,at(e,t));upd();});
  const end=e=>{if(touch.delete(e.pointerId))upd();};for(const n of['pointerup','pointercancel'])addEventListener(n,end,true);hit.addEventListener('lostpointercapture',end);
  pad.addEventListener('contextmenu',e=>e.preventDefault());
  const AK={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'},ak=e=>AK[e.key]||AK[e.code];
  const HK={u:'arU',d:'arD',l:'arL',r:'arR'},busy=()=>document.body.classList.contains('titling')||CITYUI.open||[...document.querySelectorAll('.modal,#help')].some(m=>!m.querySelector(':scope>.pfold')&&(m.offsetParent!==null||getComputedStyle(m).display!=='none'));
  addEventListener('keydown',e=>{const k=ak(e);if(!k||keyBinding||e.ctrlKey||e.altKey||e.metaKey||typing())return;if(!DRIVE.on&&busy())return;e.preventDefault();if(DRIVE.on){keys.add(k);upd();}else HELD.add(HK[k]);},true);
  addEventListener('keyup',e=>{const k=ak(e);if(!k)return;HELD.delete(HK[k]);if(keys.delete(k))upd();},true);
  addEventListener('blur',()=>{keys.clear();touch.clear();upd();});
  // 運転中に押したボタンが、次のスペースや Enter でもう一度押されないようにする
  addEventListener('click',e=>{const b=DRIVE.on&&e.detail&&e.target.closest&&e.target.closest('button');if(b)b.blur();});})();
document.getElementById('bDriveCam').onclick=()=>setDriveCam();
function wxSet(m){WX.mode=m;WX.storm=m===2;wxLabel();if(!timeScale)wxTick(9);}

/* ---- 資源の場所：見つける・調べる・掘る ---- */
let RADAR={t:0,r:0},SITE={cur:null,msg:'',rate:0,saveT:0};
const invSum=f=>Object.entries(INV).reduce((a,[k,v])=>a+(f(RES[k])?v:0),0);

// 近くの都市での買い取り値（資源の場所に居るとき）
function cityPrices(s){const ks=s.yields?Object.keys(s.yields):[s.res];return `<br><span style="font-size:12px;color:var(--dim)">売値の目安：${ks.map(k=>RES[k].name+' '+PRICE[k]+'Cr/'+RES[k].unit).join('・')}</span>`;}
function cityHud(){const c=cityAt(VEH.x,VEH.z);if(!c)return'';const ks=Object.keys(PRICE).filter(k=>!RES[k].ing||INV[k]);
  return`<br><span style="font-size:12px;color:#f0d0a0">${c.name}の買値：${ks.map(k=>{const p=priceAt(c.name,k);return RES[k].name+(p==null?RES[k].only?' 買取なし':' 禁止':' '+p);}).join('・')}（Cr）${Object.keys(INV).length?`<br>積荷を売ると約 ${invValue(c.name).toLocaleString()} Cr`:''}</span>`;}
function jobHud(){if(!JOBST.active.length)return'';const urg=JOBST.active.filter(j=>j.due).map(j=>j.due-dayNow()).sort((a,b)=>a-b)[0];
  return`<br><span style="font-size:12px;color:#a0e0ff">依頼 ${JOBST.active.length}件${urg!=null?`・急ぎの期限まで${ecDays(urg)}`:''}（地図の緑の輪が届け先）</span>`;}

/* ---- 車両の機能（採掘装置を自分で選んで動かす） ---- */
const FUNCN={drill:'ドリル',outrig:'アウトリガー',hopper:'コンベア'};
(function(){const b=document.createElement('button');b.id='bFunc';b.textContent='⚙ 機能';document.getElementById('hudTop').appendChild(b);
  const p=document.createElement('div');p.id='funcp';p.style.cssText='display:none;position:fixed;top:200px;right:16px;background:rgba(24,22,20,.96);border:1px solid var(--bd);border-radius:10px;padding:8px;min-width:250px;z-index:5;font-size:14px';
  document.getElementById('drivehud').appendChild(p);document.getElementById('drivehud').style.position=document.getElementById('drivehud').style.position||'';
  b.onclick=()=>{p.style.display=p.style.display==='none'?'block':'none';p._h='';funcRender();};})();
function funcRender(){const p=document.getElementById('funcp');if(!p||p.style.display==='none')return;const moving=Math.abs(VEH.v)>0.3;const S=STATS.cargo;
  const row=(k,label,has,on,state)=>`<div style="display:flex;align-items:center;gap:8px;padding:5px 2px;border-bottom:1px solid rgba(255,220,170,.08)"><span style="flex:1">${label}<br><span style="font-size:12px;color:var(--dim)">${has?state:'積んでいません'}</span></span>
    <button data-fn="${k}" ${!has||moving?'disabled':''} style="padding:6px 10px;${on?'background:var(--ac);color:#2a1a08':''}">${on?'止める':'動かす'}</button></div>`;
  const st=G=>G.v>0.99?'展開しています':G.on?'展開中…':G.v>0.01?'格納中…':'格納しています';
  let h=`<div style="font-weight:700;color:var(--ac);margin-bottom:4px">⚙ 車両の機能</div>`;
  h+=row('outrig','🦵 アウトリガー（脚を下ろす）',S.outr>0,DEP.g.outrig.on,st(DEP.g.outrig)+'・ドリルとクレーンが安定');
  h+=row('drill','⛏ 掘削ドリル（資源を掘る）',S.drills>0,DEP.g.drill.on,st(DEP.g.drill)+(S.outr?'':'・脚が無いと速さ半分'));
  h+=row('hopper','⇗ コンベア（鉱石の積み下ろし）',S.hoppers>0,DEP.g.hopper.on,st(DEP.g.hopper));
  h+=row('arms',S.arms||oreClaw()?'🦾 建設機械と手掘り（岩を掘る・砕く）':'🦾 手掘り（乗組員がつるはしで少しだけ掘る）',S.arms>0||oreClaw()||crew.length>0,DEP.arms,DEP.arms?SITE.rate>0?'掘っています（毎時'+Math.round(SITE.rate*10)/10+'t）':'ここでは掘れる物がありません':'止めています');
  h+=row('dig','🏛 発掘（遺跡・残骸から掘り出す）',S.cranes>0||S.drills>0||S.arms>0,DEP.dig,DEP.dig?'発掘しています':'止めています');
  h+=`<div style="display:flex;gap:6px;margin-top:6px"><button data-fn="all" ${moving?'disabled':''} style="flex:1;padding:6px">すべて格納</button><button data-fn="close" style="flex:1;padding:6px">閉じる</button></div>
    <div style="font-size:12px;color:var(--dim);margin-top:4px;line-height:1.5">止まっているときだけ動かせます。走り出すと、すべて格納してから動きます。</div>`;
  if(p._h===h)return;p._h=h;p.innerHTML=h;p.querySelectorAll('[data-fn]').forEach(b=>b.onclick=()=>{const k=b.dataset.fn;
    if(k==='close'){p.style.display='none';return;}if(k==='all'){for(const G of Object.values(DEP.g))G.on=false;DEP.dig=false;DEP.arms=false;}else if(k==='dig')DEP.dig=!DEP.dig;else if(k==='arms')DEP.arms=!DEP.arms;else DEP.g[k].on=!DEP.g[k].on;funcRender();});}
afterLoad(()=>setInterval(()=>{if(DRIVE.on)funcRender();},700));
/* ================= 都市の画面（一枚絵＋メニュー：交易・改造・人員・依頼） ================= */
let CR=500;try{const v=+localStorage.getItem('crawlerCr');if(isFinite(v)&&localStorage.getItem('crawlerCr')!=null)CR=v;}catch(e){}
const saveCr=()=>{try{localStorage.setItem('crawlerCr',String(CR));}catch(e){}};
const CITYUI={open:false,city:null,page:'top'};
(function(){const st=document.createElement('style');st.textContent=`
#cityui{position:fixed;inset:0;z-index:40;display:none;background:#000;font-family:inherit;color:var(--tx)}
#cityui canvas{position:absolute;inset:0;width:100%;height:100%}
#cityui .cpanel{position:absolute;right:14px;top:14px;bottom:14px;width:min(430px,46vw);background:rgba(22,19,16,.86);border:1px solid var(--bd);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px;backdrop-filter:blur(3px);overflow:hidden}
#cityui .ctitle{font-size:22px;font-weight:700;color:var(--ac)}#cityui .cdesc{font-size:13px;color:var(--dim);margin-top:-6px}
#cityui .cmoney{font-size:14px}#cityui .cmoney b{font-size:18px;color:#ffe08a}
#cityui .cmenu{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#cityui .cmenu button{padding:14px 8px;font-size:15px;border-radius:10px;background:rgba(255,220,170,.08);border:1px solid var(--bd);color:var(--tx);text-align:left;line-height:1.3}
#cityui .cmenu button small{display:block;font-size:12px;color:var(--dim)}#cityui .cmenu button:active{background:rgba(240,162,74,.3)}
#cityui .cbody{flex:1;overflow:auto;font-size:14px}
#cityui table{width:100%;border-collapse:collapse}#cityui td,#cityui th{padding:5px 4px;border-bottom:1px solid rgba(255,220,170,.1);text-align:right;white-space:nowrap}
#cityui th{font-size:12px;color:var(--dim);font-weight:400}#cityui td:first-child,#cityui th:first-child{text-align:left}
#cityui td button{padding:4px 7px;font-size:13px;border-radius:6px;margin-left:3px;background:rgba(255,220,170,.1);border:1px solid var(--bd);color:var(--tx)}
#cityui td button:disabled{opacity:.35}#cityui td:nth-child(n+2):nth-child(-n+4){padding-left:2px;padding-right:2px}@media(max-width:1000px){#cityui td:last-child{white-space:normal;width:110px;min-width:110px}#cityui td:last-child button{width:46px;box-sizing:border-box;padding:4px 1px;margin:2px 0 2px 3px}}#cityui .cfoot{display:flex;gap:8px}#cityui .cfoot button{flex:1;padding:11px;font-size:14px;border-radius:10px;border:1px solid var(--bd);background:rgba(255,220,170,.08);color:var(--tx)}
#cityui .cfoot .go{background:var(--ac);color:#2a1a08;font-weight:700}#cityui .note{font-size:12px;color:var(--dim);line-height:1.5}
#cityui .cap{font-size:12px;color:var(--dim);margin:4px 0 8px}
@media (max-width:760px){#cityui .cpanel{left:10px;right:10px;top:auto;height:58%;width:auto}}
#bCity{background:var(--ac)!important;color:#2a1a08!important;font-weight:700}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='cityui';d.innerHTML='<canvas id="citycv"></canvas><div class="cpanel"><div class="ctitle" id="cyTitle"></div><div class="cdesc" id="cyDesc"></div><div class="cmoney" id="cyMoney"></div><div class="cbody" id="cyBody"></div><div class="cfoot" id="cyFoot"></div></div>';document.body.appendChild(d);
  const b=document.createElement('button');b.id='bCity';b.style.display='none';document.getElementById('hudTop').appendChild(b);b.onclick=()=>{const c=cityAt(VEH.x,VEH.z);if(c&&!FA.on)openCity(c);};
  window.addEventListener('resize',()=>{if(CITYUI.open)paintCity();});})();
// 都市の範囲の中では、どこでも、走っている間も「入る」ボタンを出す（作者の指示 2026-12-25・12-27。範囲は js/town-area.js）。走ったまま押すと、止まって入る
function cityBtnTick(){const b=document.getElementById('bCity');if(!b)return;const c=DRIVE.on&&!CITYUI.open?cityAt(VEH.x,VEH.z):null;const show=!!c;b.style.display=show?'':'none';b.classList.toggle('on',show);/* カードを畳んでいても出す（js/win-ui.js） */if(show){b.textContent=`🏙 ${c.name}に入る`;cartLoad(c.name);}}
function openCity(c){for(const q of quitters()){dismissCrew(q);toast(`${q.name}は気分が悪く、車両を降りてしまいました`);}CITYUI.open=true;CITYUI.city=c;arriveJobs(c);CITYUI.page='top';DPAD.clear();VEH.v=0;document.getElementById('cityui').style.display='block';document.getElementById('drivehud').style.display='none';saveWorld();paintCity();renderCity();}
function closeCity(){CITYUI.open=false;document.getElementById('cityui').style.display='none';if(DRIVE.on)document.getElementById('drivehud').style.display='block';saveInv();saveCr();}
// ---- 積める量の残り（種類ごと） ----
// 液体タンクの中身。エンジンのタンクに入りきらない燃料も、ここに入る（運んで売れる）。油は、部屋の水タンクには入れない
const fuelOver=()=>Math.max(0,(INV.fuel||0)-fuelCap()),liqSum=()=>invSum(r=>r.liquid)+fuelOver();
function oilRoom(){const S=STATS.cargo,u=jobUse();return Math.max(0,Math.min(S.liquid+waterExtra()-u.liquid-liqSum(),S.liquid-u.liquid-(INV.oil||0)-(INV.heavy||0)-fuelOver()));}
function capLeft(k){if(REACI[k])return Math.max(0,Math.floor(capLeft('iron')/ENGINES[REACI[k]].wt+1e-6));const S=STATS.cargo,r=RES[k];if(k==='drink')return drinkCap()-(INV.drink||0);if(k==='shio')return 50-(INV.shio||0);if(r.food)return foodCap()-['food','veg','meat','jerky','dish'].reduce((a,q)=>a+(INV[q]||0),0);const u=jobUse();if(r.fuelres)return Math.max(0,fuelCap()-(INV.fuel||0))+oilRoom();if(k==='oil'||k==='heavy')return oilRoom();if(r.liquid)return S.liquid+waterExtra()-u.liquid-liqSum();if(r.parts)return S.small*CAPX.small-u.small-invSum(x=>x.parts);if(r.rad)return S.radCap-u.rad-invSum(x=>x.rad);return oreCap()-invSum(x=>!x.liquid&&!x.parts&&!x.rad&&!x.food&&!x.fuelres);}
const capName=k=>{const r=RES[k];if(k==='drink')return'水タンク';if(k==='shio')return'塩の袋';return r.food?'冷蔵庫・貯蔵棚':r.liquid?'液体タンク':r.parts?'小口の荷台':r.rad?'遮蔽コンテナ':'鉱石箱・ホッパー';};
// 値引きが重なっても、同じ街で買って売るだけではもうからないよう、買う値段は売値より下げない
const buyPrice=(city,k)=>{const p=ecBuyBase(city,k);return p==null||ecWant(city,k)?null:PXF.buy(p,priceAt(city,k),jobE('acct'),repOf(city));};
const sellPrice=(city,k)=>PXF.sell(priceAt(city,k),jobE('acct')); // 計算と数字は js/price.js
const CITYPN={trade:'交易',job:'依頼',bar:'酒場'};let barDraw=()=>{};
let tdDraw=()=>{}; // 交易の表（中身は js/trade-table.js）
function renderCity(){const c=CITYUI.city,pg=CITYUI.page;document.getElementById('cyTitle').textContent=c.name;document.getElementById('cyDesc').textContent=CITYDESC[c.name]||c.desc;
  document.getElementById('cyMoney').innerHTML=`所持金 <b>${Math.floor(CR).toLocaleString()}</b> Cr`;const body=document.getElementById('cyBody'),foot=document.getElementById('cyFoot');body.parentElement.classList.toggle('td',pg==='trade');
  body.parentElement.classList.toggle('lg',pg!=='top');if(CITYPN[pg])document.getElementById('cyTitle').innerHTML=`${CITYPN[pg]}<small>${c.name}</small>`;
  // 入口の並び：よく使う4つと酒場が大きいボタン、ほかのファイルが足すボタンは小さく続く（作者が案1を選択 2027-01-02。見た目は js/town-list.js）
  if(pg==='top'){body.innerHTML='<div class="cmenu"><button data-p="trade">交易</button><button data-p="job">依頼</button><button data-p="crew">人員</button><button data-p="mod">改造</button><button data-p="bar">酒場</button></div>';
    foot.innerHTML='<button class="go" data-p="leave">▶ 出発する</button>';}
  else if(pg==='bar')barDraw(body,foot,c); // 酒場：js/town-bar.js
  else if(pg==='trade')tdDraw(body,foot,c); // 売り買いの表：js/trade-table.js
  else if(pg==='job')renderJobs(body,foot,c);
  const root=document.getElementById('cityui');
  root.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p;
    if(p==='leave'){closeCity();toast(`${c.name}を出発します`);return;}
    if(p==='crew'){openCrewP(c);return;}
    if(p==='mod'){closeCity();stopDrive();setEditMode('ext');toast(`${c.name}の工房です。終わったら「走らせる」で出発します`);return;}
    CITYUI.page=p;renderCity();});}
const CITYDESC={'ハルシャ':'墜落した巨大な宇宙船の残骸に根付いた街。バラックと雑多な階層ビルが並び、配送ギルドの本部がある','ドレン交易所':'古い塔の遺跡を中心に、荒れ谷に栄えた大きな交易所。遺物と産物、学者と商人が集まる',
  '塩湖のケル':'白い塩の湖のほとりの村。昔、船に乗らずに残った人々の子孫が、古い言い伝えを守って暮らす','鉄塔市ヴァラ':'巨大な遺跡を蝕むように建つ、黒煙に包まれた鉄塊の街。ピラミッド城の下にスラムが広がる','南の検問所':'昔の防壁の門に住みついた、半分兵隊・半分商人の町。放射性物質の持ち込みは禁止',
  'チャルカム':'大きな湖のまわりに栄えたオアシス都市。人が集まり商売が盛んだが、陰謀と策謀の街でもある','ガルナ':'古代の兵器にえぐられた山脈の中腹に、こびりつくように暮らす人々の交易所。山脈を敬う信仰の土地',
  'タリアリ':'風の強い高台にある、見張りと通信の村。荒野の様子がここに集まる','クラーゾ':'大きな古い坑道が崩れてできた崖の町。採掘の熱で、古い住人と新しい住人の揉め事が絶えない','ルーメ':'中心の領域を見張り続ける厳格な街。クレーターの影に地下施設を築き、古代の遺物や珍しい資源を扱う',
  'ルディナ':'高い土の壁と水路に囲まれた、荒野の穀倉。円い畑の真ん中に立つ段の塚を、町の人は代々守っている',
  'サッリ':'川からも湖からも遠い、山のふもとの壁の街。古い塔が吸い上げる地下の水を守り、よそ者には口が重い',
  'ドゥルガル':'段になった古い塔を、石の盛り土と深い溝で囲んだ街。重装の二脚車両が周辺を見回り、ギルドの荷と人の安全を守っている',
  'ウリガリ':'東の高地の、いびつな壁に囲まれた街。塔がくみ上げる地下の水で、壁の外の広い畑を耕して暮らす',
  'カンダラ':'深い谷の崖に現れた、古い工場の遺跡の街。採掘人が崖を掘り、出てきた機械を修理工が直して売る',
  'ビダラ':'谷の裂け目の奥に現れた、古い研究所の遺跡の街。採掘人が掘り出した物を、研究者が調べている'};
const CITYTALK={'ハルシャ':'「クレーターの真ん中へ近づくほど珍しい物が眠ってるって話だ。クレーターの紫の光を見たら、レアメタルだと思え」',
  'ドレン交易所':'「うちは何でも買うよ。値は少し渋いがね。掘った鉄や銅なら、大きな炉のあるヴァラへ持っていきな。鉱山のクラーゾじゃ捨て値だ」',
  '塩湖のケル':'「わしらの先祖は、船に乗らずにここへ残った。……水と塩なら分けてやれる。代わりに、動く電子部品を頼むよ。炉がないから、鉄や銅は安くしか買えん」',
  '鉄塔市ヴァラ':'「炉の火は絶やせん。鉄でも銅でも、掘った分だけ持ってこい。墜ちた船の電子部品も高く買う」',
  '南の検問所':'「放射性物質は通さない。原油なら高く買う。燃料はいくらあっても足りないんだ」',
  'チャルカム':'「水の値は組合が決める。……よそじゃ聞けない仕事を探してるなら、ここが一番さ」','ガルナ':'「山の奥には、大事な素材も古い記録も眠ってる。……ただし、山は怒らせるもんじゃない」',
  'タリアリ':'「ここからなら荒野がよく見える。……どこで何が動いてるか、調べてくれる人を探してるんだ」','クラーゾ':'「最近、いちばん下で磁石が狂うんだ。……妙な連中も増えた。水と食べ物は外から運んでもらうしかない」',
  'ルーメ':'「ここでは指導者の決まりがすべてだ。……中心の霧を見張るのが、わしらの務めさ」',
  'ルディナ':'「麦も野菜も、川の水のおかげでよく実る。よその街まで運んでくれる人は、いつでも足りないよ。農具と機械の部品は高く買おう」',
  'サッリ':'「……水が欲しいなら売る。値切るなよ。食べ物と燃料を運んで来るなら、門は開けてやる。だが、信用したわけじゃない」',
  'ドゥルガル':'「街道の見回りは、うちの二脚の仕事だ。止めないためには、部品も建材も食い物も要る。物資を運んでくれるなら、いつでも歓迎する」',
  'ウリガリ':'「作物なら、どこよりも安く出せる。足りないのは、壁とくみ上げ機を直す物だ。建材と部品を積んで来て、帰りに畑の物を積んで行ってくれ」',
  'カンダラ':'「崖の中は、まだ半分も掘れていない。合金と部品なら安く出す。谷底に畑はないから、食べ物と燃料を持って来てくれ」',
  'ビダラ':'「電子部品とレアメタルは、ここで掘れる。何に使う物だったかは、まだ調べている途中だ。水と食べ物は高く買う」'};
// 町の秘密：信用が上がると、話してくれることが変わる。[要る信用, 話]（作者の決定 2026-12-26「１と３を採用」：ルディナの塚に眠る種）。種をどうするかの話の続きは、まだ決めていない
const CITYDEEP={'ルディナ':[[20,'「円い畑の真ん中の塚か。あれは町より古い。種まきの前になると、長老だけが中へ入るんだ。……何をしているのかは、よその人には言えないよ」'],
  [50,'「あんたになら話してもいい。塚の下には、昔の人が残した種が眠っている。白い塔の都市が、まだ生きていたころの種だ。……この荒野にまける日が来るまで、わしらが守る」']],
  'サッリ':[[20,'「あんたの荷は、数も中身も合っている。……そういう運び屋は、めったに来ない。奥の鍛冶場のスーツを、1着だけ見せてやる」'],[50,'「水の番の者も、あんたの車両の音は覚えたそうだ。門で長く待たせることは、もうない。鍛冶場も、あんたには上等のスーツを売ると言っている」'],[80,'「あんたは、もうこの街の者だ。いちばん奥の炉で鍛えたスーツも、あんたになら渡せる」']],
  'ドゥルガル':[[15,'「あんたの荷は、見回りの者にも評判がいい。もう少し続けてくれたら、こちらも力を貸せる」'],[30,'「あんたの荷なら、守る値打ちがある。大事な荷を運ぶときは言ってくれ。二脚を1台、護送に付けよう」']]};
const cityTalk=n=>{let t=CITYTALK[n]||'';for(const[v,x]of CITYDEEP[n]||[])if(repOf(n)>=v)t=x;return t;};
/* ---- 一枚絵（都市ごとに手続きで描く） ---- */
// 作者のイラストの題材と色を元に描き起こした絵（img/city。昼の絵と、夜に重ねる灯りの絵。道具は voxel-tools/city_art/paint9.js）。[ファイル名, 上に足した広さ, 見せたい所の横の位置0〜1, 夜の暗さ]
const CARTK={'ハルシャ':['harsha',300,0.46],'鉄塔市ヴァラ':['vala',300,0.55],'ガルナ':['garna',300,0.5],'チャルカム':['chalkam',300,0.4],'クラーゾ':['klazo',300,0.5],'タリアリ':['tariari',300,0.52],'ドレン交易所':['dren',300,0.5],'ルーメ':['lume',300,0.5,0.7],'塩湖のケル':['kel',300,0.42],'南の検問所':['kenmon',300,0.55],'ルディナ':['olma',300,0.5],'サッリ':['sari',300,0.5],'ドゥルガル':['dan',300,0.5],'ウリガリ':['uri',300,0.5],'カンダラ':['kan',300,0.5],'ビダラ':['bid',300,0.5]},CART={};
function cartLoad(name){const k=CARTK[name];if(!k)return null;let o=CART[name];if(o)return o;o=CART[name]={k,n:0,bad:false};const one=s=>{const im=new Image();im.onload=()=>{if(++o.n===2&&CITYUI.open&&CITYUI.city.name===name)paintCity();};im.onerror=()=>{o.bad=true;if(CITYUI.open&&CITYUI.city.name===name)paintCity();};im.src='img/city/'+k[0]+s+'.webp';return im;};o.a=one('');o.l=one('_n');return o;}
function paintCity(){const c=CITYUI.city,o=cartLoad(c.name);if(!o||o.bad)return paintCityOld();const cv=document.getElementById('citycv'),pr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,g=cv.getContext('2d');cv.width=w*pr;cv.height=h*pr;g.scale(pr,pr);
  if(o.n<2){g.fillStyle='#1c1815';g.fillRect(0,0,w,h);return;}
  // 右の（細い画面では下の）メニューに隠れない所へ、街が収まるように置く
  const tall=w<=760,vw=tall?w:w-Math.min(430,w*0.46)-14,vh=tall?h*0.42:h,[,T,fx,dk]=o.k,IW=1216,IH=o.a.height;let s=Math.min(vw*1.1/IW,vh*1.04/832);s=Math.max(s,tall?vh/832:Math.min(h/IH,vw/(0.64*IW)));
  const iw=IW*s,x0=iw<=vw?0:clamp(vw/2-fx*iw,vw-iw,0),y0=IH*s<h&&!tall?(h-IH*s)*0.2:clamp(vh*0.5-(T+416)*s,Math.min(0,vh-IH*s),0);
  // 絵が届かない右側（メニューの後ろ）は、折り返した絵を大きくぼかしてなじませる。同じ街が2つ並んで見えないように
  const mk=(a,b)=>{const q=document.createElement('canvas');q.width=Math.max(2,Math.ceil(a));q.height=Math.max(2,Math.ceil(b));return q;};
  const hq=G=>{G.imageSmoothingEnabled=true;G.imageSmoothingQuality='high';return G;},ih=IH*s;
  const put=im=>{const xe=x0+iw,ye=y0+ih;if(xe>w-1&&y0<=0.5&&ye>h-1){g.drawImage(im,x0,y0,iw,ih);return;}
    // 下にしく、折り返してぼかした絵
    let q=mk(w/3,h/3);{const G=hq(q.getContext('2d'));for(let a=0;x0+a*iw<w;a++)for(let b=-1;b<2;b++){const X=x0+a*iw,Y=y0+b*ih;if(Y>h||Y+ih<0)continue;G.setTransform(1/3,0,0,1/3,0,0);G.translate(a&1?X+iw:X,b&1?Y+ih:Y);G.scale(a&1?-1:1,b&1?-1:1);G.drawImage(im,-0.8,-0.8,iw+1.6,ih+1.6);}}
    for(const z of[8,24,48]){const n=mk(w/z,h/z);hq(n.getContext('2d')).drawImage(q,0,0,n.width,n.height);q=n;}
    const F=mk(w*pr,h*pr),G=hq(F.getContext('2d'));G.scale(pr,pr);G.drawImage(im,x0,y0,iw,ih);G.globalCompositeOperation='destination-in';
    const fade=(a,b,c,d)=>{const r=G.createLinearGradient(a,b,c,d);r.addColorStop(0,'#000');r.addColorStop(1,'rgba(0,0,0,0)');G.fillStyle=r;G.fillRect(0,0,w,h);};
    if(xe<w)fade(xe-iw*0.09,0,xe-1,0);if(y0>0)fade(0,y0+ih*0.1,0,y0+1);if(ye<h)fade(0,ye-ih*0.1,0,ye-1);
    G.globalCompositeOperation='destination-over';G.drawImage(q,0,0,w,h);g.drawImage(F,0,0,w,h);};
  const hr=hour(),n=Math.max(smooth01((hr-18.3)/1.4),1-smooth01((hr-4.6)/1.5)),d=Math.max(0,Math.min(smooth01((hr-16.3)/1.6),1-smooth01((hr-18.6)/1.2)),Math.min(smooth01((hr-4.8)/1),1-smooth01((hr-5.9)/1.6)));
  put(o.a);const mul=(a,b,k)=>{if(k<0.01)return;g.save();g.globalCompositeOperation='multiply';const G=g.createLinearGradient(0,0,0,h);const f=q=>`rgb(${q.map(v=>Math.round(255+(v-255)*k)).join(',')})`;G.addColorStop(0,f(a));G.addColorStop(0.75,f(b));g.fillStyle=G;g.fillRect(0,0,w,h);g.restore();};
  mul([190,146,172],[255,198,146],d*(dk?0.4:1));mul([46,54,98],[66,70,112],n*(dk||1));
  const li=Math.max(n,d*0.5);if(li>0.01){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=li;put(o.l);g.restore();}
  const vg=g.createRadialGradient(vw*0.5,vh*0.5,Math.min(vw,vh)*0.45,vw*0.5,vh*0.5,Math.max(vw,vh)*0.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.38)');g.fillStyle=vg;g.fillRect(0,0,w,h);}
// 絵のファイルが読めないときだけ使う、前の絵
function paintCityOld(){const cv=document.getElementById('citycv'),c=CITYUI.city;const W=cv.width=cv.clientWidth*Math.min(2,devicePixelRatio||1),H=cv.height=cv.clientHeight*Math.min(2,devicePixelRatio||1);const g=cv.getContext('2d');
  const R=rng(c.name.length*977+c.x|0),hr=hour(),night=hr<5||hr>=19.5,dusk=(hr>=17&&hr<19.5)||(hr>=5&&hr<7);const S=Math.min(W,H)/800;
  const hz=H*0.58;// 地平線
  // 空
  let sk=g.createLinearGradient(0,0,0,hz);if(night){sk.addColorStop(0,'#0c1020');sk.addColorStop(1,'#34304a');}else if(dusk){sk.addColorStop(0,'#3a3456');sk.addColorStop(0.55,'#c8644a');sk.addColorStop(1,'#f4b070');}else{sk.addColorStop(0,'#8ab0c8');sk.addColorStop(0.6,'#e8c8a0');sk.addColorStop(1,'#f4d8a8');}
  g.fillStyle=sk;g.fillRect(0,0,W,hz+2);
  if(night){for(let q=0;q<260;q++){g.fillStyle=`rgba(255,255,240,${0.3+R()*0.7})`;g.fillRect(R()*W,R()*hz*0.9,R()<0.1?2*S:1*S,R()<0.1?2*S:1*S);}g.fillStyle='rgba(230,230,210,.9)';g.beginPath();g.arc(W*0.18,H*0.16,26*S,0,7);g.fill();g.fillStyle='#0c1020';g.beginPath();g.arc(W*0.18+10*S,H*0.16-6*S,24*S,0,7);g.fill();}
  else{const sx=dusk?W*0.7:W*0.3,sy=dusk?hz*0.92:H*0.18;const sg=g.createRadialGradient(sx,sy,0,sx,sy,200*S);sg.addColorStop(0,'rgba(255,250,220,.95)');sg.addColorStop(0.12,'rgba(255,230,180,.7)');sg.addColorStop(1,'rgba(255,220,160,0)');g.fillStyle=sg;g.fillRect(0,0,W,hz);
    g.fillStyle='rgba(255,250,235,.95)';g.beginPath();g.arc(sx,sy,(dusk?34:22)*S,0,7);g.fill();g.fillStyle='rgba(180,150,190,.25)';g.beginPath();g.arc(W*0.82,H*0.12,40*S,0,7);g.fill();}
  const tint=(c0,a)=>night?`rgba(20,22,40,${a})`:dusk?`rgba(120,60,60,${a*0.6})`:`rgba(240,210,170,${a})`;
  // 遠くの台地（2層）
  const mesa=(base,hmax,col,seed)=>{const r=rng(seed);g.fillStyle=col;g.beginPath();g.moveTo(0,base);let x=0;while(x<W){const w=(60+r()*200)*S,h=(r()<0.5?r()*hmax*0.3:hmax*(0.5+r()*0.5));g.lineTo(x+w*0.12,base-h);g.lineTo(x+w*0.88,base-h);g.lineTo(x+w,base);x+=w+r()*80*S;g.lineTo(x,base);}g.lineTo(W,base);g.closePath();g.fill();};
  mesa(hz,110*S,night?'#262436':dusk?'#7a4a4a':'#c8a284',7);mesa(hz+4*S,70*S,night?'#2e2a38':dusk?'#8a5444':'#b48a68',11);
  // 地面
  let gd=g.createLinearGradient(0,hz,0,H);if(c.name==='塩湖のケル'){gd.addColorStop(0,night?'#4a4a58':'#e8e4dc');gd.addColorStop(1,night?'#3a3a44':'#d8d0c0');}else{gd.addColorStop(0,night?'#3a3030':dusk?'#9a6a50':'#d0a878');gd.addColorStop(1,night?'#241e1c':dusk?'#6a4a38':'#a8805a');}
  g.fillStyle=gd;g.fillRect(0,hz,W,H-hz);
  // 都市ごとの絵
  ({'ハルシャ':pHarsha,'ドレン交易所':pDren,'塩湖のケル':pKel,'鉄塔市ヴァラ':pVala,'南の検問所':pGate}[c.name]||({oasis:pHarsha,trade:pDren,village:pKel})[c.kind]||pHarsha)(g,cv.clientWidth>760?W*0.64:W,H,hz,S,R,night,dusk);
  // 手前に自分の車両の影絵と、地面のもや
  crawlerSil(g,W*0.04,H*0.96,0.9*S,night);
  const hg=g.createLinearGradient(0,hz-40*S,0,hz+60*S);hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(0.5,tint(0,0.25));hg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hg;g.fillRect(0,hz-40*S,W,100*S);
  for(let q=0;q<90;q++){g.fillStyle=night?`rgba(200,200,255,${R()*0.08})`:`rgba(255,235,200,${R()*0.12})`;g.beginPath();g.arc(R()*W,hz+R()*(H-hz),(1+R()*3)*S,0,7);g.fill();}
  const vg=g.createRadialGradient(W*0.45,H*0.5,Math.min(W,H)*0.3,W*0.45,H*0.5,Math.max(W,H)*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,W,H);}
// 道具：窓の灯り付きの建物
function bld(g,x,y,w,h,col,night,R,S,o){o=o||{};g.fillStyle=col;g.fillRect(x,y-h,w,h);if(o.roof){g.fillStyle=o.roof;g.fillRect(x-2*S,y-h-4*S,w+4*S,4*S);}
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+w*0.72,y-h,w*0.28,h);
  const ws=o.win||9*S;for(let yy=y-h+ws;yy<y-ws;yy+=ws*1.7)for(let xx=x+ws*0.6;xx<x+w-ws;xx+=ws*1.5){const lit=night?R()<0.55:R()<0.08;g.fillStyle=lit?(R()<0.8?'rgba(255,210,120,.95)':'rgba(140,230,255,.9)'):'rgba(30,26,24,.55)';g.fillRect(xx,yy,ws*0.7,ws*0.8);}}
function crawlerSil(g,x,y,s,night){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=night?'#0e0d10':'#2a2620';
  g.beginPath();g.moveTo(0,-30);g.lineTo(330,-30);g.quadraticCurveTo(350,-30,350,-15);g.lineTo(340,0);g.lineTo(10,0);g.quadraticCurveTo(-8,-12,0,-30);g.fill();
  g.fillRect(20,-110,290,82);g.fillRect(60,-170,180,62);g.fillRect(250,-150,40,40);g.fillRect(90,-215,6,48);g.fillRect(200,-200,4,32);
  g.beginPath();g.moveTo(300,-110);g.lineTo(360,-180);g.lineTo(366,-176);g.lineTo(312,-104);g.fill();
  g.fillStyle=night?'#1c1a20':'#3a342c';for(let k=0;k<11;k++){g.beginPath();g.arc(30+k*29,-14,12,0,7);g.fill();}
  if(night){g.fillStyle='rgba(255,210,130,.9)';for(const [a,b] of[[50,-90],[90,-90],[130,-90],[80,-150],[150,-150]])g.fillRect(a,b,14,9);g.fillStyle='rgba(255,240,200,.9)';g.fillRect(330,-60,10,8);}
  g.restore();}
function pHarsha(g,W,H,hz,S,R,night,dusk){const base=hz+30*S;
  // 日干しれんがの家々（丸屋根）
  for(let q=0;q<26;q++){const x=R()*W*0.9+W*0.02,w=(40+R()*70)*S,h=(30+R()*60)*S,y=base+R()*40*S,col=night?'#4a3a34':dusk?'#b07050':'#d8a878';bld(g,x,y,w,h,col,night,R,S,{win:8*S});
    if(R()<0.5){g.fillStyle=night?'#5a4840':'#e4b88a';g.beginPath();g.arc(x+w*0.5,y-h,w*0.3,Math.PI,0);g.fill();}}
  // 給水塔
  const tx=W*0.36,ty=base-10*S;g.strokeStyle=night?'#2a2420':'#5a4636';g.lineWidth=5*S;for(const d of[-1,1]){g.beginPath();g.moveTo(tx+d*40*S,ty);g.lineTo(tx+d*22*S,ty-190*S);g.stroke();}
  g.lineWidth=2.5*S;for(let k=0;k<4;k++){g.beginPath();g.moveTo(tx-38*S+k*4*S,ty-k*45*S);g.lineTo(tx+38*S-k*4*S,ty-(k+1)*45*S);g.stroke();}
  g.fillStyle=night?'#3a4048':'#8a9aa0';g.beginPath();g.ellipse(tx,ty-215*S,52*S,38*S,0,0,7);g.fill();g.fillStyle=night?'#2a3038':'#6a7a80';g.fillRect(tx-52*S,ty-215*S,104*S,4*S);
  g.fillStyle=night?'#ff5030':'#c03030';g.beginPath();g.arc(tx,ty-256*S,4*S,0,7);g.fill();
  // 風車
  for(const [x,h] of[[W*0.62,200],[W*0.7,160],[W*0.55,140]]){const y=base-5*S;g.strokeStyle=night?'#1e1c20':'#6a5a4a';g.lineWidth=4*S;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h*S);g.stroke();
    g.lineWidth=3*S;const a0=R()*6;for(let k=0;k<3;k++){const a=a0+k*2.09;g.beginPath();g.moveTo(x,y-h*S);g.lineTo(x+Math.cos(a)*55*S,y-h*S+Math.sin(a)*55*S);g.stroke();}}
  // 洗濯物の綱
  g.strokeStyle='rgba(40,30,20,.6)';g.lineWidth=1.2*S;g.beginPath();g.moveTo(W*0.12,base-70*S);g.quadraticCurveTo(W*0.2,base-50*S,W*0.28,base-72*S);g.stroke();
  for(let k=0;k<7;k++){const x=W*0.13+k*W*0.021;g.fillStyle=['#c8433a','#3f68b8','#e0b43a','#e8e4da'][k%4];g.fillRect(x,base-64*S+Math.sin(k)*3*S,10*S,16*S);}}
function pDren(g,W,H,hz,S,R,night,dusk){const base=hz+30*S;
  // 積み上げたコンテナ
  const CC=['#c8433a','#3f68b8','#4f9a4a','#e0b43a','#e07a2e','#3a9aa8','#8a8a84'];for(let st=0;st<9;st++){const x=W*0.05+st*W*0.075,n=2+((R()*4)|0);for(let k=0;k<n;k++){const c=CC[(R()*CC.length)|0];g.fillStyle=night?shadeHex(c,0.35):c;g.fillRect(x,base-(k+1)*26*S,W*0.07,24*S);
    g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;for(let l=1;l<10;l++){g.beginPath();g.moveTo(x+l*W*0.007,base-(k+1)*26*S+2*S);g.lineTo(x+l*W*0.007,base-k*26*S-4*S);g.stroke();}}}
  // 門形クレーン
  const gx=W*0.2,gw=W*0.28,gh=230*S;g.strokeStyle=night?'#3a2e20':'#d8902c';g.lineWidth=7*S;for(const x of[gx,gx+gw]){g.beginPath();g.moveTo(x,base+10*S);g.lineTo(x,base-gh);g.stroke();}
  g.beginPath();g.moveTo(gx-30*S,base-gh);g.lineTo(gx+gw+60*S,base-gh);g.stroke();g.lineWidth=2*S;for(let k=0;k<12;k++){const x=gx-30*S+k*(gw+90*S)/12;g.beginPath();g.moveTo(x,base-gh);g.lineTo(x+(gw+90*S)/24,base-gh+14*S);g.lineTo(x+(gw+90*S)/12,base-gh);g.stroke();}
  g.strokeStyle='rgba(30,30,30,.8)';g.lineWidth=1.5*S;g.beginPath();g.moveTo(gx+gw*0.6,base-gh);g.lineTo(gx+gw*0.6,base-120*S);g.stroke();g.fillStyle=CC[1];g.fillRect(gx+gw*0.6-40*S,base-120*S,80*S,24*S);
  // 市場の天幕
  for(let q=0;q<14;q++){const x=W*0.48+R()*W*0.48,y=base+20*S+R()*90*S,w=(50+R()*60)*S,c=['#c8433a','#e0b43a','#3f68b8','#4f9a4a','#b84a8a'][(R()*5)|0];
    g.fillStyle=night?'#2a2420':'#6a5440';g.fillRect(x+4*S,y-38*S,3*S,38*S);g.fillRect(x+w-7*S,y-38*S,3*S,38*S);
    g.fillStyle=night?shadeHex(c,0.4):c;g.beginPath();g.moveTo(x-6*S,y-34*S);g.lineTo(x+w/2,y-58*S);g.lineTo(x+w+6*S,y-34*S);g.fill();for(let k=0;k<6;k++){g.fillStyle=k%2?'rgba(255,255,255,.25)':'rgba(0,0,0,0)';g.fillRect(x-6*S+k*(w+12*S)/6,y-34*S,(w+12*S)/6,6*S);}
    g.fillStyle=night?'#3a3028':'#8a6a48';g.fillRect(x+6*S,y-16*S,w-12*S,16*S);if(night){g.fillStyle='rgba(255,200,110,.9)';g.beginPath();g.arc(x+w/2,y-30*S,3*S,0,7);g.fill();}}
  // 旗
  for(let k=0;k<8;k++){const x=W*0.5+k*W*0.06;g.strokeStyle=night?'#1a1a1a':'#4a3a2a';g.lineWidth=2*S;g.beginPath();g.moveTo(x,base);g.lineTo(x,base-120*S);g.stroke();g.fillStyle=CC[k%CC.length];g.beginPath();g.moveTo(x,base-120*S);g.lineTo(x+30*S,base-112*S);g.lineTo(x,base-104*S);g.fill();}}
function pKel(g,W,H,hz,S,R,night,dusk){const base=hz+40*S;
  // 塩湖（空を映す）
  const lg=g.createLinearGradient(0,hz+8*S,0,hz+70*S);lg.addColorStop(0,night?'#3a3a5a':dusk?'#e0906a':'#a8c4d4');lg.addColorStop(1,night?'#2a2a40':dusk?'#c87058':'#c8dce4');g.fillStyle=lg;g.fillRect(0,hz+6*S,W,64*S);
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;for(let k=0;k<26;k++){const y=hz+10*S+R()*58*S,x=R()*W;g.beginPath();g.moveTo(x,y);g.lineTo(x+(30+R()*90)*S,y);g.stroke();}
  // 塩の山
  for(let q=0;q<9;q++){const x=W*0.55+R()*W*0.4,y=base+50*S+R()*40*S,w=(40+R()*50)*S;g.fillStyle=night?'#8a8a98':'#f4f2ec';g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-w*0.7);g.lineTo(x+w,y);g.fill();g.fillStyle='rgba(0,0,0,.08)';g.beginPath();g.moveTo(x,y-w*0.7);g.lineTo(x+w,y);g.lineTo(x+w*0.2,y);g.fill();}
  // 高床の家
  for(let q=0;q<11;q++){const x=W*0.04+q*W*0.08+R()*20*S,y=hz+60*S+R()*20*S,w=(46+R()*30)*S,h=(30+R()*26)*S,leg=(28+R()*16)*S;g.strokeStyle=night?'#1e1a18':'#6a5a48';g.lineWidth=3*S;
    for(const d of[0.15,0.5,0.85]){g.beginPath();g.moveTo(x+w*d,y);g.lineTo(x+w*d,y-leg);g.stroke();}bld(g,x,y-leg,w,h,night?'#5a5868':'#e8e2d4',night,R,S,{win:7*S});
    g.fillStyle=night?'#3a3848':'#5a8aa0';g.beginPath();g.moveTo(x-6*S,y-leg-h);g.lineTo(x+w/2,y-leg-h-22*S);g.lineTo(x+w+6*S,y-leg-h);g.fill();
    g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y+4*S,w,(leg+h)*0.4);}
  // 蒸発させる池の枠
  g.strokeStyle=night?'rgba(150,150,170,.5)':'rgba(120,110,90,.6)';g.lineWidth=2*S;for(let k=0;k<5;k++){const y=base+90*S+k*22*S;g.beginPath();g.moveTo(W*0.05,y);g.lineTo(W*0.5,y+8*S);g.stroke();}}
function pVala(g,W,H,hz,S,R,night,dusk){const base=hz+30*S;
  // 工場の棟と煙突
  for(let q=0;q<16;q++){const x=R()*W*0.95,w=(60+R()*120)*S,h=(50+R()*90)*S;bld(g,x,base+R()*30*S,w,h,night?'#2a2a2e':dusk?'#6a5048':'#7a746a',night,R,S,{win:8*S,roof:night?'#1e1e22':'#5a544a'});}
  for(let q=0;q<6;q++){const x=W*0.1+q*W*0.15+R()*30*S,h=(180+R()*120)*S,w=18*S;g.fillStyle=night?'#2a2422':'#8a6a58';g.fillRect(x,base-h,w,h);g.fillStyle='#c8433a';g.fillRect(x,base-h+12*S,w,8*S);g.fillRect(x,base-h+30*S,w,6*S);
    for(let k=0;k<10;k++){g.fillStyle=night?`rgba(80,80,90,${0.25-k*0.02})`:`rgba(200,190,180,${0.45-k*0.04})`;g.beginPath();g.arc(x+w/2+k*14*S,base-h-10*S-k*16*S,(10+k*5)*S,0,7);g.fill();}}
  // 高い鉄塔（格子）
  for(const [x,h] of[[W*0.32,360],[W*0.6,420],[W*0.82,300]]){const y=base,top=y-h*S,bw=60*S,tw=8*S;g.strokeStyle=night?'#3a3632':'#3a3a3a';g.lineWidth=3*S;
    g.beginPath();g.moveTo(x-bw,y);g.lineTo(x-tw,top);g.moveTo(x+bw,y);g.lineTo(x+tw,top);g.stroke();g.lineWidth=1.4*S;const n=14;for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n;const l0=x-bw+(bw-tw)*t0,r0=x+bw-(bw-tw)*t0,l1=x-bw+(bw-tw)*t1,r1=x+bw-(bw-tw)*t1,y0=y-(y-top)*t0,y1=y-(y-top)*t1;
      g.beginPath();g.moveTo(l0,y0);g.lineTo(r1,y1);g.moveTo(r0,y0);g.lineTo(l1,y1);g.moveTo(l1,y1);g.lineTo(r1,y1);g.stroke();}
    for(const t of[0.45,0.75,1]){g.fillStyle=night?'#ff3020':'#c02020';g.beginPath();g.arc(x,y-(y-top)*t,4*S,0,7);g.fill();if(night){g.fillStyle='rgba(255,60,40,.25)';g.beginPath();g.arc(x,y-(y-top)*t,14*S,0,7);g.fill();}}}
  // コンベアの橋
  g.strokeStyle=night?'#2a2622':'#5a5048';g.lineWidth=6*S;g.beginPath();g.moveTo(W*0.12,base-60*S);g.lineTo(W*0.45,base-150*S);g.stroke();g.lineWidth=2*S;for(let k=0;k<10;k++){const t=k/10;g.beginPath();g.moveTo(W*(0.12+0.33*t),base-60*S-90*S*t);g.lineTo(W*(0.12+0.33*t),base);g.stroke();}}
function pGate(g,W,H,hz,S,R,night,dusk){const base=hz+40*S;
  // 城壁と大きな門
  const wc=night?'#2e2a2c':dusk?'#7a5a48':'#9a8468';g.fillStyle=wc;g.fillRect(0,base-110*S,W,110*S);for(let x=0;x<W;x+=30*S)g.fillRect(x,base-126*S,18*S,16*S);
  g.fillStyle='rgba(0,0,0,.15)';for(let x=0;x<W;x+=60*S)g.fillRect(x,base-110*S,2*S,110*S);
  const gx=W*0.42,gw=W*0.16;g.fillStyle=night?'#1a1618':'#4a3a2e';g.fillRect(gx,base-95*S,gw,95*S);g.fillStyle=night?'#3a3436':'#6a5a4a';g.fillRect(gx-20*S,base-150*S,gw+40*S,40*S);
  g.strokeStyle=night?'#4a4040':'#2a2420';g.lineWidth=3*S;for(let k=1;k<8;k++){g.beginPath();g.moveTo(gx+k*gw/8,base-95*S);g.lineTo(gx+k*gw/8,base);g.stroke();}
  for(const tx of[gx-50*S,gx+gw+20*S]){g.fillStyle=night?'#2a2628':'#7a6852';g.fillRect(tx,base-210*S,30*S,210*S);g.fillRect(tx-8*S,base-225*S,46*S,18*S);
    if(night){g.fillStyle='rgba(255,250,210,.16)';g.beginPath();g.moveTo(tx+15*S,base-218*S);g.lineTo(tx+15*S+(tx<gx?-260:260)*S,base-40*S);g.lineTo(tx+15*S+(tx<gx?-160:160)*S,base-10*S);g.fill();}
    g.fillStyle=night?'#fff4c0':'#e8e0c0';g.beginPath();g.arc(tx+15*S,base-218*S,5*S,0,7);g.fill();}
  // 遮断機・土のう・旗
  for(const [x,d] of[[gx-10*S,1],[gx+gw+10*S,-1]]){g.fillStyle='#333';g.fillRect(x-4*S,base+20*S,8*S,34*S);for(let k=0;k<8;k++){g.fillStyle=k%2?'#e8e0d0':'#c03030';g.fillRect(x+d*k*18*S-(d<0?18*S:0),base+20*S,18*S,6*S);}}
  for(let q=0;q<22;q++){const x=W*0.05+R()*W*0.3+(q>11?W*0.6:0),y=base+40*S+R()*30*S;g.fillStyle=night?'#4a4038':'#b8a078';g.beginPath();g.ellipse(x,y,18*S,8*S,0,0,7);g.fill();}
  g.strokeStyle='#2a2420';g.lineWidth=2*S;g.beginPath();g.moveTo(W*0.5,base-150*S);g.lineTo(W*0.5,base-230*S);g.stroke();g.fillStyle='#3f68b8';g.fillRect(W*0.5,base-230*S,46*S,26*S);g.fillStyle='#e0b43a';g.fillRect(W*0.5,base-220*S,46*S,6*S);}
/* ================= 依頼（運送・納品・調査・人を運ぶ）、信用、街の話（物語と噂） ================= */
let JOBST={rep:{},active:[],taken:{},story:{ch:0,f:{},dig:{}},rum:{}};
try{const d=JSON.parse(localStorage.getItem('crawlerJobs')||'null');if(d&&d.active)JOBST=Object.assign(JOBST,d);}catch(e){}
// 地図が新しくなったら、場所に結びついた依頼・発掘の量・噂を消す（車両・乗組員・お金・持ち物はそのまま）
{const RN={'泉都ミラジュ':'チャルカム','谷口のガルナ':'ガルナ','隕石跡のルーメ':'ルーメ','風車のトト':'タリアリ','坑道村ベック':'クラーゾ','オルマ':'ルディナ'};let ch=0;for(const j of JOBST.active)for(const f of['to','from'])if(RN[j[f]]){j[f]=RN[j[f]];ch=1;}for(const [o,n] of Object.entries(RN))if(JOBST.rep[o]!=null){JOBST.rep[n]=JOBST.rep[o];delete JOBST.rep[o];ch=1;}if(ch)try{localStorage.setItem('crawlerJobs',JSON.stringify(JOBST));}catch(e){}}
if(JOBST.mapv!==MAPV){JOBST.active=JOBST.active.filter(j=>j.type!=='survey');JOBST.story.dig={};JOBST.rum={};JOBST.mapv=MAPV;try{localStorage.setItem('crawlerJobs',JSON.stringify(JOBST));}catch(e){}}
const saveJobs=()=>{try{localStorage.setItem('crawlerJobs',JSON.stringify(JOBST));}catch(e){}};
const repOf=c=>JOBST.rep[c]||0;
const REPN=r=>r>=80?'盟友':r>=50?'信頼':r>=20?'顔見知り':'よそ者';
function addRep(c,v){const w=PX.repSlow[c];if(w&&v>2)v*=w;/* 上がりにくい街 */JOBST.rep[c]=clamp(repOf(c)+v,0,100);}
const cityByName=n=>TOWNS().find(c=>c.name===n);
const dayNow=()=>gameMin/1440;
// 依頼で使っている積み場所
function jobUse(){const u={big:0,small:0,liquid:0,pass:0};for(const j of JOBST.active){if(j.type==='deliver')u[j.size]+=j.amt;if(j.type==='pass')u.pass+=j.amt;}return u;}
// ---- 掲示板の依頼（都市ごと・日ごとに決まる） ----
const CARGON={big:['機械部品','建材','医薬品','種もみ','発電機の部品','精錬炉の部品'],small:['郵便','工具','薬','酒','乾燥果実','測量の地図'],liquid:['燃料','浄水','冷却液','薬液']};
function offers(city){const day=Math.floor(dayNow());const R=rng((city.name.length*7907+day*104729+city.x|0)%2147483646+1);const rp=repOf(city.name),mul=1+rp/200;const others=MAP.cities.filter(c=>c!==city);const out=[];
  const n=4+(rp>=20?1:0)+(rp>=50?1:0);
  for(let q=0;q<n;q++){const r=R(),key=city.name+':'+day+':'+q;let o=null;
    if(r<0.4){const to=others[(R()*others.length)|0],d=Math.hypot(to.x-city.x,to.z-city.z),sr=R(),size=sr<0.35?'big':sr<0.8?'small':'liquid';
      const amt=size==='big'?1+((R()*(rp>=20?3:2))|0):size==='small'?2+((R()*5)|0):5+((R()*16)|0);const urg=R()<0.35;
      o={type:'deliver',size,amt,to:to.name,what:CARGON[size][(R()*CARGON[size].length)|0],urg,days:urg?Math.max(1,Math.round(d/6000*2*10)/10):0,reward:Math.round(d/100*(size==='big'?18*amt:size==='small'?2.4*amt:0.9*amt)*mul*(urg?1.6:1))};}
    else if(r<0.65){const want=Object.entries(CITYMUL[city.name]||{}).filter(([k,v])=>v&&v>1&&k!=='all').map(([k])=>k);let pool=want.length&&R()<0.6?want:['iron','copper','water','silver','oil','alloy','elec'];
      pool=pool.filter(k=>RES[k].tier<=1+(rp>=20?1:0)+(rp>=50?1:0));if(!pool.length)pool=['iron'];const k=pool[(R()*pool.length)|0];const amt=Math.round((RES[k].tier>=2?4+R()*8:10+R()*30));
      o={type:'supply',res:k,amt,reward:Math.round(PRICE[k]*amt*1.5*mul)};}
    else if(r<0.82){const cand=MAP.sites.filter(s=>(s.kind==='ruin'||s.kind==='crater'||(s.kind==='vein'&&s.res==='silver'))&&!(SITEST[s.id]&&SITEST[s.id].f));const near=cand.map(s=>[s,Math.hypot(s.x-city.x,s.z-city.z)]).filter(x=>x[1]<(rp>=20?9000:6000)).sort((a,b)=>a[1]-b[1]);
      if(!near.length)continue;const [s,d]=near[(R()*Math.min(6,near.length))|0];o={type:'survey',site:s.id,reward:Math.round((80+d/35)*mul)};}
    else{const to=others[(R()*others.length)|0],d=Math.hypot(to.x-city.x,to.z-city.z),amt=1+((R()*3)|0),urg=R()<0.4;
      o={type:'pass',amt,to:to.name,who:['行商人','巡礼者','技師','家族連れ','記者','学生'][(R()*6)|0],urg,days:urg?Math.max(1,Math.round(d/6000*2*10)/10):0,reward:Math.round(d/100*12*amt*mul*(urg?1.5:1))};}
    if(o){o.key=key;o.from=city.name;out.push(o);}}
  return out.filter(o=>!JOBST.taken[o.key]);}
function jobTitle(j){if(j.type==='deliver')return`${j.to}へ ${j.what}（${j.size==='big'?'コンテナ'+j.amt+'個':j.size==='small'?j.amt+'t':qtyS('water',j.amt)}）`;
  if(j.type==='supply')return`${RES[j.res].name}を${qtyS(j.res,j.amt)}届ける`;if(j.type==='survey'){const s=MAP.sites[j.site];return`「${s.kind==='ruin'?s.name:s.kind==='crater'?'光るクレーター':'銀色の岩肌'}」を調べて報告`;}
  return`${j.who}${j.amt}人を${j.to}へ`;}
const JTYPE={deliver:'運送',supply:'納品',survey:'調査',pass:'人を運ぶ'};
// 受けられるか
function canTake(o){if(JOBST.tut===1)return'最初の仕事を終えてから';if(JOBST.active.length>=3)return'受けられるのは3つまで';const S=STATS.cargo,u=jobUse();
  if(o.type==='deliver'){if(o.size==='big'){if(!S.cranes)return'クレーンが要ります';if(S.big-u.big<o.amt)return'空いたコンテナが足りません';}
    if(o.size==='small'&&S.small*CAPX.small-u.small-invSum(r=>r.parts)<o.amt)return'小口の荷台が足りません';if(o.size==='liquid'&&S.liquid+waterExtra()-u.liquid-liqSum()<o.amt)return'液体タンクが足りません';}
  if(o.type==='pass'&&STATS.beds-crew.length-u.pass<o.amt)return'空いた寝床が足りません';return'';}
function takeJob(o){const j=Object.assign({},o);if(j.urg)j.due=dayNow()+j.days;JOBST.active.push(j);JOBST.taken[o.key]=1;saveJobs();}
function finishJob(j,ok){JOBST.active=JOBST.active.filter(x=>x!==j);if(ok){CR+=j.reward;addRep(j.from,j.urg?9:6);if(j.to&&j.to!==j.from)addRep(j.to,2);saveCr();}else addRep(j.from,-10);saveJobs();}
// 期限切れ・調査の到着（運転中に呼ぶ）
function jobTick(){for(const j of [...JOBST.active]){if(j.due&&dayNow()>j.due){finishJob(j,false);toast(`急ぎの依頼「${jobTitle(j)}」の期限が切れました（${j.from}の信用が下がりました）`);}
    if(j.type==='survey'&&!j.done){const s=MAP.sites[j.site];if(Math.hypot(s.x-VEH.x,s.z-VEH.z)<s.r+30){j.done=1;siteSt(s).f=1;saveJobs();toast(`調査しました：${s.name}。${j.from}へ報告しましょう`);}}}}
// 都市に着いたとき：届け物と乗客は自動で完了
function arriveJobs(city){const msg=[];for(const j of [...JOBST.active]){if((j.type==='deliver'||j.type==='pass')&&j.to===city.name){finishJob(j,true);msg.push(`${jobTitle(j)}：${j.reward}Cr`);}}
  if(msg.length)toast('依頼を果たしました　'+msg.join('　'));}
/* ---- 物語：滅んだ未来都市の終わり ---- */
const ruinBy=n=>MAP.ruins.find(r=>r.name.includes(n))||MAP.ruins[0];
const STORY=[
  {at:'ハルシャ',who:'老人ドル',i:'kao/doru',title:'白い塔の昔話',intro:'「わしの婆さんの、そのまた婆さんの頃の話だ。東の果てに、白い塔が雲まで伸びる都市があったそうな。夜でも青い光が消えん都市だ……。若いの、見てきてくれんか」',
    task:()=>'滅びた未来都市アルコを見つける',need:()=>siteSt(ruinBy('アルコ')).f,
    done:'「本当にあったのか……。あそこの瓦礫の下には、昔の記録が眠っておるはずだ。掘り出せたなら、ドレン交易所の学者セナを訪ねるといい」'},
  {at:'ドレン交易所',who:'学者セナ',i:'dren/rojin',title:'記録片',get intro(){return(JOBST.fst&&JOBST.fst.s?'「また会ったな。郵便のときは名乗らなかった。わしはセナ。遺跡の記録を読んでおる」\n':'「わしはセナ。遺跡の記録を読んでおる」\n')+this.in0;},in0:'「アルコの記録だと？ 本物なら、ぜひ読みたい。遺跡を掘れば、金属の板に刻まれた記録片が出てくるはずだ。この歳になって、まだそんな楽しみが残っているとはな」',
    task:()=>`アルコを発掘して記録片を見つける（遺跡で5t以上掘る：いま${Math.floor(JOBST.story.dig[ruinBy('アルコ').id]||0)}t）`,need:()=>JOBST.story.f.rec1,
    done:'記録片の文字：「……第七区画。軌道塔からの補給、三十日途絶。配給を半分に……」\nセナ「補給？ あの都市は、空から何かを受け取って生きていたのか。続きを読むには、読み取り機が要るな」'},
  {at:'ドレン交易所',who:'学者セナ',i:'dren/rojin',title:'読み取り機',intro:'「記録片を全部読むには、古い型の読み取り機を組まねばならん。電子部品が7tあれば作れる。なに、手はまだ動くさ」',
    task:()=>`電子部品を7t届ける（いま${Math.floor(INV.elec||0)}t）`,need:()=>(INV.elec||0)>=7,use:()=>{INV.elec-=7;if(INV.elec<0.05)delete INV.elec;saveInv();},
    done:'読み取り機が記録を再生した。「市民の皆さんへ。軌道塔の停止により、都市の維持はできません。セレスへの移動を開始してください……」\nセナ「……待て。この板は、ドルの婆さんの話より、ずっと古い。あの街には、あとから人が住み着いたのだな。……それに、セレス。もう一つの都市だ。鉄塔市ヴァラの技師が、あの辺りの古い鉄骨に詳しいと聞いている」'},
  {at:'鉄塔市ヴァラ',who:'技師ボルド',i:'kao/bord',rep:10,title:'塔の骨組み',intro:'「セレスだと？ あそこの塔の鉄骨は、うちの鉄塔とまったく同じ造りだ。……何か知ってるなら、記録を持ってきな」',
    task:()=>`沈んだ塔の都市セレスで記録片を見つける（5t以上掘る：いま${Math.floor(JOBST.story.dig[ruinBy('セレス').id]||0)}t）`,need:()=>JOBST.story.f.rec2,
    done:'記録片：「……避難は終わらない。最後の船〈ヴェガ〉が墜ちた。もう誰も、空へは上がれない……」\nボルド「ヴァラの塔はな、じいさんたちがセレスから運んだ骨組みで建てたんだ。俺たちは、あの都市の残りで生きてる。……ヴェガの名は、塩湖の長老が知ってるかもしれん」'},
  {at:'塩湖のケル',who:'ケルの長老シティン',i:'kao/siti',rep:10,title:'最後の船',intro:'「ヴェガの名を、どこで聞いた？……墜ちた船の中に航海記録が残っておれば、すべて話そう」',
    task:()=>`墜落した宇宙船〈ヴェガ〉で航海記録を見つける（5t以上掘る：いま${Math.floor(JOBST.story.dig[ruinBy('ヴェガ').id]||0)}t）`,need:()=>JOBST.story.f.rec3,
    done:'航海記録：「兵員、予定の数に届かず。参加を拒んだ者は、水と塩の地に拘留した。残りの者で塔より発進する……。補助炉に異常。高度が下がる……」\nシティン「兵員……。街の者には、避難の船と伝えておったはずだ。あれは、戦に行く船だったのか。先祖は、それを拒んで捕らわれたのだな。わしらは、船に乗らずに残ったとしか聞いておらなんだ。……あの船の炉は、まだ青く燃えている。いつか誰かが、それをどうするか決めねばならん」'},
  {at:'ハルシャ',who:'老人ドル',i:'kao/doru',title:'荒野の人々',intro:'「おお、戻ったか。顔を見ればわかる。何か、大きなことを知ったんだな」',task:()=>'ハルシャの老人ドルに話す',need:()=>true,
    done:'あなたは、白い塔の都市と、墜ちた船と、残った人々の話をした。\nドル「そうか……。わしらは皆、あの都市の子どもだったんだな」\n――第一部 おわり。荒野の物語は、まだ続く。'}];
// 話す人の顔（i＝img の中の場所）を、文の左に出す
const storyFace=(s,t)=>`<div style="display:flex;gap:12px;align-items:flex-start"><img src="img/${s.i}.webp" alt="${s.who}" style="width:88px;height:88px;flex:none;border-radius:10px;border:1px solid rgba(240,162,74,.45);object-fit:cover"><div style="flex:1;min-width:0">${t}</div></div>`;
function storyNow(){return STORY[JOBST.story.ch]||null;}
// 遺跡の発掘量を記録（記録片が出る）
function storyDig(s,amt){const D=JOBST.story.dig;D[s.id]=(D[s.id]||0)+amt;const ch=JOBST.story.ch,f=JOBST.story.f;
  const chk=(n,key,name)=>{if(!f[key]&&ch>=n&&s===ruinBy(name)&&D[s.id]>=5){f[key]=1;toast(`記録片を見つけました！（${name}）`);saveJobs();}};
  chk(1,'rec1','アルコ');chk(3,'rec2','セレス');chk(4,'rec3','ヴェガ');}
/* ---- 噂：資源や遺跡のありかが分かる ---- */
const DIRN=(dx,dz)=>['東','南東','南','南西','西','北西','北','北東'][((Math.round(Math.atan2(dz,dx)/(Math.PI/4))%8)+8)%8];
function rumorFor(city){const day=Math.floor(dayNow());const k=city.name+':'+day;if(JOBST.rum[k])return JOBST.rum[k];const R=rng((day*7919+city.name.length*31)%2147483646+1);
  const cand=MAP.sites.filter(s=>s.kind!=='wreck'&&!(SITEST[s.id]&&SITEST[s.id].f)&&Math.hypot(s.x-city.x,s.z-city.z)<9000);let t;
  if(cand.length&&R()<0.85){const s=cand[(R()*cand.length)|0],d=Math.hypot(s.x-city.x,s.z-city.z);const what=s.kind==='ruin'?(s.sub==='ship'?'巨大な船の残骸':'白い塔の廃墟'):s.kind==='crater'?{rare:'紫に光るクレーター',rad:'青白く光るクレーター',alloy:'金属の光るクレーター',iron:'黒い隕石のクレーター'}[s.res]:s.kind==='vein'?RES[s.res].name+'の筋の入った岩山':s.kind==='basin'?'黒い油の湧く盆地':'水の湧く低地';
    t={site:s.id,text:`「ここから${DIRN(s.x-city.x,s.z-city.z)}へ${Math.round(d/100)/10}kmほど行った辺りで、${what}を見たって話だ」`};}
  else t={text:['「最近、夜に南の空で何かが光ったらしい」','「ヴァラの鉄の値が下がってる。売るなら他の街だな」','「ケルの連中は金属に目がない」','「検問所の兵隊は放射性物質に厳しいぞ」','「荒野の真ん中ほど、珍しい物が眠ってるそうだ」','「ルディナの塚には、畑より古い物が眠ってるって噂だ」','「西の山のふもとのサッリは、水を売ってくれる。ただし、よそ者はなかなか信用されないぞ」','「ドゥルガルの二脚が見回っている街道は、危ない生き物が寄りつかないらしい」'][(R()*8)|0]};
  // サッリの強いスーツは、買えるようになるまで画面に出さず、噂だけで匂わせる（作者の指示 2026-12-27）。サッリでは半分、ほかの街では5日に1日ほど
  {const S=PX.suitShop,H=rng((day*6151+(city.x|0)+77)%2147483646+1),me=city.name===S.town;H();if(repOf(S.town)<Math.max(...Object.values(S.rep))&&H()<(me?.5:.2)){const L=me?['「鍛冶場の音？……気のせいだろう。よそ者に見せる物は無いよ」','「あの鍛冶場に通されるのは、長いあいだ荷を運び続けた者だけさ」','「水の番が着ている鎧か。……聞かないでくれ。よその者に話すと叱られる」']:['「サッリの鍛冶場には、よその街に無いスーツがあるらしい。よそ者には、無いと言い張るそうだがな」','「見たこともないスーツを着た奴とすれ違った。どこで買ったか聞いたら、サッリの方を見て笑うだけだった」','「サッリの連中は、荷を運び続けた相手にだけ、奥の鍛冶場を見せるんだとさ」'];t={text:L[(H()*L.length)|0]};}}
  JOBST.rum[k]=t;return t;}
function hearRumor(city){const t=rumorFor(city);if(t.site!=null){const st=siteSt(MAP.sites[t.site]);st.rum=1;saveSites();}t.heard=1;saveJobs();}
/* ---- 街の話 ---- 酒場のページの上のほう（作者の指示 2027-01-02「酒場に移してください」）。章のファイルは talkDraw を包んで、自分の欄を足す */
function talkDraw(el,c){let h='';
  const s=storyNow();if(s&&s.at===c.name&&repOf(c.name)>=(s.rep||0)){const ok=s.need();h+=`<div style="border:1px solid rgba(240,162,74,.5);border-radius:10px;padding:8px 10px;margin-bottom:10px;background:rgba(240,162,74,.08)">
      <div data-tale="1" style="color:var(--ac);font-weight:700">📖 街の話：${s.title}（${s.who}）</div>${storyFace(s,`<div class="note" style="color:var(--tx);white-space:pre-wrap;margin:4px 0">${s.intro}</div>
      <div class="note">目的：${s.task()}</div>${ok?'<button data-story="1" style="margin-top:6px;padding:6px 12px">話す・報告する</button>':''}`)}</div>`;}
  else if(s&&s.at!==c.name)h+=`<div class="note" style="margin-bottom:8px">📖 物語の続き：${s.at}の${s.who}が待っています（${s.task()}）</div>`;
  else if(s)h+=`<div class="note" style="margin-bottom:8px">📖 ${s.who}は、もう少し信用してくれたら話してくれそうです（信用${s.rep}以上）</div>`;
  else h+='<div class="note" style="margin-bottom:8px">📖 第一部はおわりました。物語は、またいつか続きます。</div>';
  el.innerHTML=h;
  el.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{const s=storyNow();if(!s||!s.need())return;if(s.use)s.use();JOBST.story.ch++;addRep(c.name,8);saveJobs();
    const body=document.getElementById('cyBody'),foot=document.getElementById('cyFoot');body.innerHTML=`<div style="color:var(--ac);font-weight:700;margin-bottom:6px">📖 ${s.title}</div>${storyFace(s,`<div style="white-space:pre-wrap;line-height:1.7">${s.done}</div>`)}`;foot.innerHTML='<button data-p="bar">続ける</button>';
    foot.querySelector('button').onclick=()=>{CITYUI.page='bar';renderCity();};});}
/* ---- 都市の「依頼」ページ ---- */
function renderJobs(body,foot,c){const rp=repOf(c.name);let h=guildBox(c)+`<div style="margin-bottom:8px">${c.name}での信用：<b style="color:#ffe08a">${Math.round(rp)}</b>（${REPN(rp)}）<span class="note">　依頼を果たすと上がり、良い仕事と値引きが増えます</span></div>`;
  h+=guildList();
  // 受けている依頼
  if(!JOBST.active.length)h+='<div class="note" data-s="a">請け負っている依頼はありません。3つまで請け負えます</div>';
  for(const j of JOBST.active){const left=j.due?Math.max(0,j.due-dayNow()):null;const sup=j.type==='supply'&&j.from===c.name,rep=['survey','hunt','obs'].includes(j.type)&&j.done&&j.from===c.name;const have=j.type==='supply'?(INV[j.res]||0):0;
    h+=`<div class="jr" data-s="a"><button class="jt" data-jp="@${JOBST.active.indexOf(j)}">［${GLD[guildOf(j)][0]}］${jobTitle(j)}<small>${j.from}から・報酬 <b>${j.reward.toLocaleString()}Cr</b>${left!=null?`・<span style="color:${left<0.5?'#f08a6a':'inherit'}">期限あと${ecDays(left)}</span>`:''}${j.type==='supply'?`・いま${qtyS(j.res,have)}`:''}${j.type==='survey'?(j.done?'・調査済み':'・未調査'):''}${j.type==='hunt'?(j.done?'・倒した':'・場所は地図の印'):j.type==='obs'&&j.done?'・済み':j.x!=null?'・場所は地図の印':''}</small></button><div>
      ${sup?`<button data-sup="${JOBST.active.indexOf(j)}" ${have>=j.amt?'':'disabled'} style="padding:3px 8px">納品</button>`:''}${rep?`<button data-rep="${JOBST.active.indexOf(j)}" style="padding:3px 8px">報告</button>`:''}${j.tut?'':`<button data-quit="${JOBST.active.indexOf(j)}" style="padding:3px 8px;opacity:.7">やめる</button>`}</div></div>`;}
  // 掲示板：受けられる物が先。受けられない物は下にまとめる
  const of=offers(c).map(o=>[o,canTake(o)]),okL=of.filter(x=>!x[1]),ngL=of.filter(x=>x[1]),row=([o,why],g)=>{const sh=jpNote(o,c);return`<div class="jr"><button class="jt jb${why?' no':''}" data-jp="${o.key}"><span>${jobTitle(o)}<small>${g?GLD[guildOf(o)][0]:JTYPE[o.fk||o.type]}${sh?'・'+sh:''}${o.urg?'・<i>急ぎ '+ecDays(o.days)+'</i>':''}${why?'<br>'+why:''}</small></span><b>${o.reward.toLocaleString()}</b></button></div>`;};
  h+=`<div data-s="b">${of.length?'':'<div class="note">今日の依頼はもうありません（明日入れ替わります）</div>'}${Object.keys(GLD).map(k=>{const L=okL.filter(x=>guildOf(x[0])===k);return L.length?`<h4>${guildN(k)}<small>${GRANK[guildRank(k)]}</small></h4>`+L.map(x=>row(x)).join(''):'';}).join('')}${ngL.length?`<details class="jng"${okL.length?'':' open'}><summary>${JOBST.tut===1?'最初の仕事のあとで受けられる依頼':JOBST.active.length>=3?'今は受けられない依頼':'必需品不足の依頼'} ${ngL.length}件</summary>${ngL.map(x=>row(x,1)).join('')}</details>`:''}<div class="note" style="margin-top:8px">急ぎの依頼は、期限が切れると街の信用が下がります。人を運ぶ依頼は、街の信用が50になると出ます。家具があると増える依頼もあります。</div></div>`;
  body.innerHTML=h;foot.innerHTML='<button data-p="top">◀ 戻る</button>';
  const R=()=>{renderCity();};
  body.querySelectorAll('[data-quit]').forEach(b=>b.onclick=()=>{if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='本当に？（信用−3）';return;}const j=JOBST.active[+b.dataset.quit];JOBST.active.splice(+b.dataset.quit,1);addRep(j.from,-3);saveJobs();R();});
  body.querySelectorAll('[data-sup]').forEach(b=>b.onclick=()=>{const j=JOBST.active[+b.dataset.sup];if((INV[j.res]||0)<j.amt)return;INV[j.res]-=j.amt;if(INV[j.res]<qtyMin(j.res))delete INV[j.res];saveInv();finishJob(j,true);toast(`納品しました：${j.reward}Cr`);R();});
  body.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{const j=JOBST.active[+b.dataset.rep];finishJob(j,true);toast(`報告しました：${j.reward}Cr`);R();});
  body.querySelectorAll('[data-loan]').forEach(b=>b.onclick=()=>{payLoan(b.dataset.loan);R();});}
/* ================= 始まり：キャラ作成 → ハルシャのギルド → 付き添いの配送（作者が選択 2026-12-16。数字は仮） ================= */
/* ギルドは6つ（作者の決定 2027-01-02「配送ギルド、にします。その他の依頼を、性質ごとに別のギルドにします」「調達→採掘ギルド、鉱石以外は配送ギルドに移す」）。[名前, 安くなる物, 高等で増える仕事, 特級で増える仕事]
   ランクはギルドごと・全部の街で共通（作者の決定「初等→高等→特級→最高位。最高位には特定イベントをクリアする必要がある」）。果たした数・報酬・割引の数字は js/price.js の guild・mul・gcut */
const GRANK=['初等','高等','特級','最高位'],GLD={
  del:['配送','荷台・コンテナ・クレーンの代金、レッカー車と救助隊の料金','遠い街への運送、コンテナ3個の運送','ガルナへの運送'],
  pass:['旅客','寝床と医務室の代金、宿代','遠い街への移送','ガルナへの移送'],
  mine:['採掘','採掘の道具・鉱石の入れ物・炉の代金、街の炉と精製所の料金','珍しい鉱石の納品','もっと珍しい鉱石の納品'],
  scout:['探査','レーダー・通信・見張り・観測の設備の代金','遠くの場所の調査',''],
  fix:['整備','エンジン・足回り・修理の設備の代金、修理代','遠い街での修理','ガルナでの修理'],
  guard:['警護','武器と危険物の入れ物の代金、弾代、護送の料金','危険物の運送','']},GORE=['iron','copper','silver','alloy','rare','rad','coal'];
// 依頼 j を受け持つギルド。納品は、鉱石なら採掘、ほかは配送
const guildOf=j=>j.type==='deliver'?j.size==='rad'?'guard':'del':j.type==='supply'?GORE.includes(j.res)?'mine':'del':({pass:'pass',survey:'scout',obs:'scout',fix:'fix',hunt:'guard'})[j.type]||'del',guildN=k=>GLD[k][0]+'ギルド';
// 小型運搬車の代金（ギルドへの借金）と最初の所持金は js/price.js の start
const GUILDC=['ハルシャ','鉄塔市ヴァラ','チャルカム']; // ギルドの本部と支部：借金を返せる街
const TUTTO='ドレン交易所';
let fstMail=()=>false,fstRadio=()=>''; // 中身は js/first-tale.js（行きの郵便を届けたか・無線の言葉）
// g ギルドごとの果たした数・top 最高位のイベントを終えたギルド・pts 全部の数。ランクが1つだった前の旅は、その段を全部のギルドに引き継ぐ（old＝前の一番上の段。報酬の倍率を下げない）
function guildSt(){const s=JOBST.guild||(JOBST.guild={pts:0});if(!s.g){const p=s.pts||0,r=p>=15?2:p>=5?1:0;s.g={};s.top={};for(const k in GLD)s.g[k]=r?PX.guild[k][r]:0;s.g.del=Math.max(s.g.del,p);if(p>=35)s.old=1;}return s;}
function guildRank(k='del'){const s=guildSt(),p=s.g[k]||0;let r=0;PX.guild[k].forEach((n,i)=>{if(p>=n)r=i;});return r>2&&!s.top[k]?2:r;}
const guildMul=k=>Math.max(PX.mul[guildRank(k)],guildSt().old?PX.mul[3]:0),guildOff=k=>BUILDMODE?0:PX.gcut[guildRank(k)];
function guildAdd(k,n){const s=guildSt();s.pts+=n;s.g[k]=Math.max(0,(s.g[k]||0)+n);}
const innCost=()=>Math.round(crew.length*15*(1-guildOff('pass')));
// ギルドごとのランクの一覧（「依頼」の「ギルド」の見出し。物語の話と借金の下に置く）
function guildList(){const g=guildSt(),pc=v=>Math.round(v*100)+'%引き';return'<div class="gds">'+Object.keys(GLD).map(k=>{const r=guildRank(k),T=PX.guild[k],nx=T[r+1],n=g.g[k]||0,left=nx-n,a=nx==null?1:clamp((n-T[r])/(nx-T[r]),0,1);
    return`<div class="gd" data-g="${k}"><div><b>${guildN(k)}</b><span>${GRANK[r]}${r?'・'+pc(PX.gcut[r]):''}</span></div><i><u style="width:${Math.round(a*100)}%"></u></i><small>${nx==null?'いちばん上のランクです':(left>0?`あと${left}件の依頼で「${GRANK[r+1]}」`:`「${GRANK[r+1]}」になるには、特定のイベントを終える必要があります（準備中）`)+(r<2?`：${GLD[k][r+2]?GLD[k][r+2]+'、':''}報酬${PX.mul[r+1]}倍、${pc(PX.gcut[r+1])}`:r===2&&left>0?'（特定のイベントも要ります）':'')}</small><small>割引になる物：${GLD[k][1]}</small></div>`;}).join('')+'</div>';}
function guildBox(c){let h='';
  if(JOBST.loan>0){const here=GUILDC.includes(c.name);h+=`<div style="margin-bottom:8px">💰 配送ギルドへの借金（小型運搬車の代金）：<b style="color:#f0b08a">${Math.round(JOBST.loan).toLocaleString()}Cr</b>`+
    (here?` ${loanBtn('loan')}`:'<span class="note">　ギルドのある街（ハルシャ・鉄塔市ヴァラ・チャルカム）で返せます</span>')+'</div>';}
  if(JOBST.resc>0)h+=`<div style="margin-bottom:8px">救助の立て替え：<b style="color:#f0b08a">${Math.round(JOBST.resc).toLocaleString()}Cr</b> ${loanBtn('resc')}</div>`;
  if(JOBST.tut===1)h+=`<div class="note" style="margin-bottom:8px">📻 最初の仕事（${TUTTO}との往復）を終えるまで、掲示板の仕事は受けられません。</div>`;
  return h;}
// 借金は1,000Crずつ返す。最後は残りの端数（作者の決定 2027-01-02「返せるだけ返すをなくし、1000c刻みで返す。最後は端数で」）
const loanV=k=>Math.min(Math.ceil(JOBST[k]||0),1000),loanBtn=k=>{const v=loanV(k);return`<button data-loan="${k}" ${CR<v?'disabled':''} style="padding:3px 10px">${v<1000?'残りの':''}${v.toLocaleString()}Cr返す</button>`;};
function payLoan(k){const v=loanV(k);if(v<=0||CR<v)return;if(k==='resc'){CR-=v;JOBST.resc=Math.max(0,JOBST.resc-v);saveCr();saveJobs();toast(JOBST.resc>0?`救助の立て替えを${v}Cr返しました（のこり${Math.round(JOBST.resc)}Cr）`:'救助の立て替えを返し終えました');return;}
  CR-=v;JOBST.loan=Math.max(0,JOBST.loan-v);saveCr();saveJobs();
  toast(JOBST.loan>0?`借金を${v}Cr返しました（のこり${Math.round(JOBST.loan)}Cr）`:'借金を返し終えました！ 小型運搬車は、これであなたの物です');}
// 依頼を果たすとランクの点が増える。往復の最初の仕事を果たしたら付き添いは終わり
{const f0=finishJob;finishJob=function(j,ok){const k=guildOf(j),r0=guildRank(k);f0(j,ok);if(!ok)return;guildAdd(k,1);if(j.tut&&!fstMail(j))JOBST.tut=2;saveJobs();
  const r1=guildRank(k);if(r1>r0&&!j.tut)setTimeout(()=>toast(`${guildN(k)}のランクが「${GRANK[r1]}」に上がりました。報酬が${PX.mul[r1]}倍、${GLD[k][1]}が${Math.round(PX.gcut[r1]*100)}%引きになります`),1800);};}
// 最初の仕事。場面とせりふは js/first-tale.js（街の画面のページ guild・fstold・tutdone）
const RITA='リタ';
function tutJob(){const H=MAP.cities[0],T=cityByName(TUTTO),d=Math.hypot(T.x-H.x,T.z-H.z);
  return{type:'deliver',size:'small',amt:1,to:TUTTO,from:H.name,what:'郵便',urg:false,days:0,reward:Math.round(d/100*2.4),key:'tut',tut:1};}
// 最初の仕事のあいだ、リタが無線で行き先を教える（言葉は js/first-tale.js の fstRadio）
{const d=document.createElement('div');d.id='tutHint';d.style.cssText='position:fixed;left:50%;top:140px;transform:translateX(-50%);max-width:min(560px,92vw);padding:7px 12px;border-radius:10px;background:rgba(30,22,14,.82);border:1px solid rgba(240,162,74,.6);color:#f3e6cf;font-size:14px;line-height:1.5;z-index:40;pointer-events:none;display:none';document.body.appendChild(d);
  setInterval(()=>{const t=JOBST.tut===1&&DRIVE.on&&!(CITYUI&&CITYUI.open)&&!BUILDMODE?fstRadio():'';d.style.display=t?'block':'none';if(t)d.innerHTML=`📻 <b style="color:var(--ac)">${RITA}</b>：${t}`;},500);}
// キャラ作成：名前・見た目（乗組員の編集）→ 得意な仕事。出自と最初の仲間はなし
function ngCreate(){window.__ngLock=true;const box=document.getElementById('crewBox');document.getElementById('crewp').style.display='flex';const h=crew[0];
  box.innerHTML=`<h3>🧭 流れ者の旅立ち</h3><div style="line-height:1.8;margin:6px 0 12px">巨大なクレーターの底に、オアシス都市ハルシャがある。墜落した宇宙船の残骸に根付いたこの街の、配送ギルドで、あなたの旅が始まる。<br>まずは、あなたの名前と見た目を決めましょう。</div><div class="row2"><button id="ngLook" style="background:var(--ac);color:#2a1a08;font-weight:700">決める ▶</button></div>`;
  box.querySelector('#ngLook').onclick=()=>openLookEditor(h,ngJob);}
function ngJob(){const box=document.getElementById('crewBox'),h=crew[0];
  box.innerHTML=`<h3>🛠 ${h.name}の得意な仕事</h3><div class="note" style="margin-bottom:10px">得意な仕事は、最初から腕前が★2つ上です（ほかの仕事も、続けると伸びます）。あとから変えることはできません。</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${JOBK.map(k=>`<button data-ngj="${k}" style="text-align:left;padding:8px 10px;line-height:1.4"><b>${JOBS[k].name}</b><br><small style="color:var(--dim)">${JOBS[k].eff}</small></button>`).join('')}</div>`;
  box.querySelectorAll('[data-ngj]').forEach(b=>b.onclick=()=>{const k=b.dataset.ngj;Object.assign(h,{best:k,job:k});crewSave();window.__ngLock=false;document.getElementById('crewp').style.display='none';ngGuild();});}
function ngGuild(){const H=MAP.cities[0];if(!DRIVE.on)startDrive();openCity(H);CITYUI.page='guild';CITYUI.gk=0;renderCity();}
// 新しい旅の用意：小型運搬車・主人公1人・少しのお金・借金
function ngBoot(){if(!NEWGAME)return;
  SAMPLEV.hauler.f();ecStart();setCurSlot(null);curLv=0;changed(true);if(typeof buildPalette==='function')buildPalette();if(!DRIVE.on)startDrive();
  crew.length=1;const h=crew[0];Object.assign(h,{name:'ナガレ',hero:true,job:'driver',best:'driver',xp:{},pay:0,owed:0,health:100,mood:80});h.look=randomLook((Math.random()*1e6)|0);h.col=LOOKOPT.top[h.look.top];crewSave();
  CR=PX.start.cr;saveCr();JOBST.guild={pts:0};JOBST.nw=null;JOBST.loan=PX.start.loan;JOBST.resc=0;VEH.tip=null;JOBST.tut=0;saveJobs();
  ngCreate();}
afterLoad(()=>setTimeout(ngBoot,300));

/* ==== 浮いている小窓をすべて引いて動かせる（作者の指示 2026-12-18） ====
   小窓の上のふちの真ん中にある「つまみ」を引くと動く。つまみを2回続けて押すと元の位置に戻る。「≡」→「小窓の位置を元に戻す」で全部戻る。
   位置は元の場所からのずれとして端末に覚える（crawlerPanelOff）。小窓の中身を作り直しても、ずれはそのまま。 */
/* 小窓の大きさ（WK）と、バーだけに畳んだ小窓（WF）。画面と操作は js/win-ui.js（作者の指示 2026-12-22）。
   all＝小窓ぜんぶの倍率、id＝1つだけ変えた倍率、pad＝移動リモコン。「⚙ 調整」はメニュー（pal）の中にあるので、いつもメニューと同じ倍率 */
const WKV=[1,.9,.8,.7],WK=(()=>{const r={all:1,pad:1,id:{}};try{Object.assign(r,JSON.parse(localStorage.getItem('crawlerUiSize')||'{}'));}catch(e){}return r;})();
const winK1=id=>{if(id==='adjWin')id='pal';return clamp(+(WK.id[id]||WK.all)||1,.5,1.5);};
// 組み立て画面の小窓には、ボタンの大きさ（WK.bk。js/ui-scale.js）も掛かる
const WKBLD=new Set(['pal','adjWin','lvbar','viewbar','side','selp','confirm','bpS','bpE','bpL','bpR','plW']),winK=id=>winK1(id)*(WK.bk&&WKBLD.has(id)&&document.body.classList.contains('bpt')?WK.bk:1);
const WF={on:new Set(),sh:{}};
const PD={off:(()=>{try{return JSON.parse(localStorage.getItem(UIL.on?'crawlerPanelOffL':'crawlerPanelOff')||'{}');}catch(e){return{};}})(),fix:{},css:null};
const PD_SEL='.panel[id],#perfBox,#funcp,#garageBox,#keypBox,#helpBox,#crewBox,#cbPickBox,#sndBox',PD_SKIP=new Set(['top','hudCam','hudSky','topMenu','adjWin','toast','bkConf','cfgp']);
function pdApply(){if(!PD.css){PD.css=document.createElement('style');document.head.appendChild(PD.css);}
  const ids=new Set([...Object.keys(PD.off),...Object.keys(PD.fix),...Object.keys(WF.sh)]);
  // 畳んでいる間は、バーが押した所に残るずれ（WF.sh）も足す。「⚙ 調整」は縮めたメニューの中にあるので、その分だけ割る
  PD.css.textContent=[...ids].map(id=>{const o=PD.off[id]||[0,0],f=PD.fix[id]||[0,0],h=WF.on.has(id)&&WF.sh[id]||[0,0],k=id==='adjWin'?winK(id):1;return`#${id}{translate:${Math.round((o[0]+f[0]+h[0])/k)}px ${Math.round((o[1]+f[1]+h[1])/k)}px !important}`;}).join('\n');}
function pdSave(){try{localStorage.setItem(UIL.on?'crawlerPanelOffL':'crawlerPanelOff',JSON.stringify(PD.off));}catch(e){}}
function pdReset(){PD.off={};PD.fix={};pdSave();pdApply();}
// つまみでも端でも、つかんでからの動かし方は同じ（小窓の中身が作り直されても途切れないよう、window で受ける）
let PDR=null;
// 少しも動かさずに離したら「押した」（tap＝上のバーのとき、小窓を畳む・開く）
const PDTAP=6;
// 「画面の配置と大きさを変える」で置いた物（data-lay）は、バーを引いても動かさない（fx）。押して畳むのは効く
function pdDragStart(el,e,tap){PDR={el,x:e.clientX,y:e.clientY,id:e.pointerId,r:el.getBoundingClientRect(),tap,fx:!!el.dataset.lay};}
function pdBegin(d){d.mv=true;const id=d.el.id,f=PD.fix[id]||[0,0],q=PD.off[id]||[0,0];d.o=[q[0]+f[0],q[1]+f[1]];delete PD.fix[id];}
addEventListener('pointermove',e=>{const d=PDR;if(!d||e.pointerId!==d.id)return;e.preventDefault();e.stopPropagation();if(!d.mv){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<PDTAP)return;if(d.fx){d.tap=false;return;}pdBegin(d);}const r=d.r;
  const dx=clamp(e.clientX-d.x,Math.min(0,WM_-r.left),Math.max(0,innerWidth-WM_-r.right)),dy=clamp(e.clientY-d.y,Math.min(0,WM_-r.top),Math.max(0,innerHeight-WM_-r.bottom));PD.off[d.el.id]=[d.o[0]+dx,d.o[1]+dy];pdApply();},true);
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{const d=PDR;if(d&&e.pointerId===d.id){PDR=null;if(d.mv)pdSave();else if(d.tap&&ev==='pointerup')winTap(d.el.id,e);}},true);
function pdGrip(el){if(!el.id||PD_SKIP.has(el.id)||el.tagName==='CANVAS'||el.querySelector(':scope>.pgrip'))return;const cs=getComputedStyle(el);if(cs.position==='static')return;
  const g=document.createElement('div');g.className='pgrip';g.title='押すとバーだけに畳む・もう一度押すと開く／引くと動く／2回続けて押すと元の位置';g.dataset.n=WNAME[el.id]||'小窓';el.appendChild(g);
  g.addEventListener('pointerdown',e=>{if(e.button)return;e.stopPropagation();e.preventDefault();pdDragStart(el,e,true);});
  for(const ev of['click','mousedown','touchstart'])g.addEventListener(ev,e=>e.stopPropagation(),{passive:true});}
/* ---- 出てきた小窓をいつも画面の中に収める（作者の指示 2026-12-19） ----
   はみ出した分だけ画面の中へ戻す（PD.fix。覚えている場所 PD.off は変えない）。画面より大きい小窓は、縮めて中をスクロールできるようにする。
   「⚙ 調整」の小窓は、パレットの上と下の広い方へ出す。新しく小窓を作るときは WINS に id を足す。 */
const WM_=6,WINS=['side','lvbar','viewbar','confirm','bkConf','selp','hudTop','hudCam','hudSky','topMenu','funcp','perfBox','pal','palHelp','adjWin','garageBox','keypBox','helpBox','crewBox','cbPickBox','sndBox','winMove'];
const winTall=(el,h)=>{const k=h?Math.floor(h/winK(el.id))+'px':'';if((el.dataset.fitH||'')===k)return;el.dataset.fitH=k;el.style.maxHeight=k||el.dataset.mh0||'';if(el.id!=='adjWin')el.style.overflowY=k?'auto':el.dataset.oy0||'';};
function winFit(id){const el=document.getElementById(id);if(!el||!el.offsetParent&&getComputedStyle(el).display==='none')return false;const r0=el.getBoundingClientRect();if(r0.width<2||r0.height<2)return false;
  if(el.dataset.mh0==null){el.dataset.mh0=el.style.maxHeight;el.dataset.oy0=el.style.overflowY;}
  const W_=innerWidth,H_=innerHeight,f=PD.fix[id]||[0,0];let lo=WM_,hi=H_-WM_,r=r0;
  if(id==='adjWin'&&UIL.on)winTall(el,0);
  else if(id==='adjWin'){const p=document.getElementById('pal').getBoundingClientRect(),a=p.top-8-WM_,b=H_-p.bottom-8-WM_;
    if(a>=160||a>=b)hi=p.top-8;else lo=p.bottom+8;
    {const t=document.getElementById('top').getBoundingClientRect().bottom+4;if(t>lo&&hi-t>=160)lo=t;}// 上のバーの「≡」を隠さない
    const room=Math.max(120,hi-lo),cap=Math.min(H_*0.44,330);winTall(el,room<cap?room:0);}
  else if(id!=='pal'){if(el.dataset.fitH){const st=el.scrollTop;winTall(el,0);if(el.getBoundingClientRect().height>H_-WM_*2+1)winTall(el,H_-WM_*2);if(st)el.scrollTop=st;}else if(r0.height>H_-WM_*2+1)winTall(el,H_-WM_*2);}
  r=el.getBoundingClientRect();
  const x0=r.left-f[0],x1=r.right-f[0],y0=r.top-f[1],y1=r.bottom-f[1];let x=0,y=0;
  if(x1>W_-WM_)x=W_-WM_-x1;if(x0+x<WM_)x=WM_-x0;if(y1>hi)y=hi-y1;if(y0+y<lo)y=lo-y0;
  x=Math.abs(x)<0.6?0:Math.round(x);y=Math.abs(y)<0.6?0:Math.round(y);if(x===f[0]&&y===f[1])return false;
  if(x||y)PD.fix[id]=[x,y];else delete PD.fix[id];return true;}
// 小窓の場所は、開いた直後・画面の大きさが変わったとき・動かしたときに合わせる。3Dの物に付いて動く小窓は毎コマ
function winFitAll(list){for(let n=0;n<3;n++){let ch=false;for(const id of list||WINS){try{if(winFit(id))ch=true;}catch(e){}}if(!ch)return;pdApply();}}
afterLoad(()=>{const soon=()=>requestAnimationFrame(()=>winFitAll());for(const ev of['click','pointerup','keyup'])addEventListener(ev,soon,true);addEventListener('resize',()=>{soon();setTimeout(winFitAll,120);});
  if(window.visualViewport)visualViewport.addEventListener('resize',soon);
  // 見回り：小窓の場所と大きさが前と同じなら何もしない。前は1秒に4回、全部の小窓を測り直していて、そのたびにコマが落ちた（作者の指摘 2027-01-01「製造の画面、戦闘試験の画面がカクつく」）
  const sig=()=>{let s=innerWidth+','+innerHeight;for(const id of[...WINS,'top']){const e=document.getElementById(id);if(!e)continue;const r=e.getBoundingClientRect();if(r.width)s+='|'+id+[r.left,r.top,r.width,r.height].map(Math.round)+(e.dataset.fitH?','+e.scrollHeight:'');}return s;};
  let w0='';setInterval(()=>{if(document.hidden||sig()===w0)return;winFitAll();w0=sig();},250);
  const FOL=['confirm','bkConf','selp'],tick=()=>{const l=FOL.filter(id=>{const e=document.getElementById(id);return e&&e.style.display==='flex';});if(l.length)winFitAll(l);requestAnimationFrame(tick);};tick();});
/* ---- 小窓の端（四方のふち）をつかんでも動かせる（作者の指示 2026-12-19） ----
   ふちの内側（ボタンなどの無い所）と、すぐ外側の少しの幅。マウスを乗せるとふちが光る。「⚙ 調整」もふちで動く。スクロールの棒の上では動かさない。 */
const EDGEW=WINS.filter(i=>i!=='topMenu'&&i!=='palHelp');
const FRM={k:'',t:0,ms:2200,on:()=>true};// 選んだ物の黄色い枠を、いま出すか（中身は vehicle-late.js）
// ふちでは動かさない小窓（作者の指示 2026-12-26「スクロールすると固定した場所から動く」）：組み立て画面の小窓・「画面の配置と大きさを変える」で置いた物・中を上下に送る小窓。動かすのは、上のバーか配置の画面
const edgeFixed=el=>{if(document.body.classList.contains('bp')||el.dataset.lay)return true;for(const e of[el,...el.querySelectorAll('*')])if(e.scrollHeight>e.clientHeight+1&&e.clientHeight>40&&/auto|scroll/.test(getComputedStyle(e).overflowY))return true;return false;};
function edgeWin(t,x,y,touch){if(!t||!t.closest||document.body.classList.contains('titling'))return null;
  if(t===cv){const o=touch?16:8;for(const id of EDGEW){const el=document.getElementById(id);if(!el||el.style.display==='none')continue;const r=el.getBoundingClientRect();
      if(r.width>2&&r.height>2&&x>=r.left-o&&x<=r.right+o&&y>=r.top-o&&y<=r.bottom+o&&getComputedStyle(el).visibility!=='hidden')return edgeFixed(el)?null:el;}return null;}
  if(t.closest('button,input,select,textarea,label,a,.it,.pgrip,.ah'))return null;
  let el=t;while(el&&!EDGEW.includes(el.id))el=el.parentElement;if(!el||edgeFixed(el))return null;
  for(let p=t;p;p=p.parentElement){if(p.scrollHeight>p.clientHeight+1&&p.offsetWidth-p.clientWidth>4){const q=p.getBoundingClientRect();if(x>q.left+p.clientLeft+p.clientWidth&&x<q.right-p.clientLeft)return null;}if(p===el)break;}
  const r=el.getBoundingClientRect(),n=touch?22:18;return x-r.left<n||r.right-x<n||y-r.top<n+12||r.bottom-y<n?el:null;}
// ふちの近くのボタンは、押せばボタン、押したまま引けば小窓が動く（小窓の中はほとんどボタンで、ふちだけでは細くてつかめないため。作者の指摘 2026-12-19）
// 床へ引いて運ぶ部品と、指で送る（スクロールする）所のボタンは除く
function edgeWinBtn(t,x,y,touch){const b=t&&t.closest&&t.closest('button,.it');if(!b||document.body.classList.contains('titling')||b.closest('.pgrip,.ax')||t.closest('input,select,textarea'))return null;
  if(b.dataset.tool&&ITEMS[b.dataset.tool])return null;let el=b;
  while(el&&!EDGEW.includes(el.id)){if(touch&&el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY))return null;el=el.parentElement;}if(!el||edgeFixed(el))return null;
  if(touch&&el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY))return null;
  const r=el.getBoundingClientRect(),n=touch?34:26;return x-r.left<n||r.right-x<n||y-r.top<n+12||r.bottom-y<n?el:null;}
{let hot=null,eat=null,wait=null;const setHot=el=>{if(hot===el)return;if(hot)hot.classList.remove('wedge');hot=el;if(el)el.classList.add('wedge');document.documentElement.classList.toggle('wedgec',!!el);};
  addEventListener('pointerdown',e=>{if(!e.isPrimary)return;/* 2本目の指で印を忘れると、光った枠が残る */eat=null;wait=null;setHot(null);if(e.button||PDR)return;const tc=e.pointerType!=='mouse',el=edgeWin(e.target,e.clientX,e.clientY,tc);
    if(!el){const q=edgeWinBtn(e.target,e.clientX,e.clientY,tc);if(q)wait={el:q,e,id:e.pointerId};return;}
    e.preventDefault();e.stopPropagation();setHot(el);eat=e.pointerId;if(el.id==='adjWin')el._grab(e);else{const y=e.clientY-el.getBoundingClientRect().top;pdDragStart(el,e,y<(tc?22:16));}},true);
  addEventListener('pointermove',e=>{const w=wait;if(w&&e.pointerId===w.id&&Math.hypot(e.clientX-w.e.clientX,e.clientY-w.e.clientY)>7){wait=null;eat=w.id;setHot(w.el);if(w.el.id==='adjWin')w.el._grab(w.e);else pdDragStart(w.el,w.e);}
    if(e.pointerType==='mouse'&&!e.buttons)setHot(edgeWin(e.target,e.clientX,e.clientY,false));},true);
  for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(!e.isPrimary)return;wait=null;setHot(null);},true);
  addEventListener('blur',()=>{wait=null;setHot(null);});document.addEventListener('pointerleave',()=>{if(!PDR)setHot(null);});
  addEventListener('touchmove',e=>{if((wait||eat!=null)&&e.touches.length===1&&e.cancelable)e.preventDefault();},{capture:true,passive:false});// 引いている間は画面を送らない
  addEventListener('click',e=>{if(eat!=null){eat=null;e.stopPropagation();e.preventDefault();}},true);// 動かしたあとに、下の物を押したことにしない
  addEventListener('touchstart',e=>{const t=e.touches[0];if(e.touches.length===1&&edgeWin(e.target,t.clientX,t.clientY,true)&&e.cancelable)e.preventDefault();},{capture:true,passive:false});
  for(const k of['garage','keyp','help']){const b=document.querySelector('#'+k+'>.box');if(b)b.id=k+'Box';}
  const st=document.createElement('style');st.textContent='.wedge{outline:2px solid #ffc060;outline-offset:-1px}.wedgec,.wedgec *{cursor:move!important}.modal>.box,#crewBox,#cbPickBox{position:relative}';document.head.appendChild(st);}
/* ---- 小窓をボタンで動かす（作者の指示 2026-12-19「ドラッグでだけ動かせるものはないようにする」） ----
   「≡」→「▣ 小窓をボタンで動かす」。出ている小窓を選び、10ドットか100ドットずつ動かす。新しい小窓は WINS と WNAME に足す。 */
const WNAME={side:'車両データ',lvbar:'階',viewbar:'視点',pal:'部品の列',adjWin:'⚙ 調整・選んだ物',selp:'選択の帯',hudTop:'運転のカード',hudCam:'カメラのボタン',hudSky:'天気と時間のボタン',funcp:'⚙ 機能',perfBox:'重さを測る',garageBox:'車庫',keypBox:'キー設定',helpBox:'使い方',crewBox:'乗組員',cbPickBox:'車両を選ぶ',sndBox:'音',confirm:'置く・やめる',winMove:'小窓の設定'};
let WMV=null;
const winSeen=id=>{const e=document.getElementById(id);if(!e)return false;const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>2&&r.height>2&&s.visibility!=='hidden'&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;};
function winNudge(id,mx,my){const el=document.getElementById(id);if(!el)return false;const r=el.getBoundingClientRect(),f=PD.fix[id]||[0,0],adj=id==='adjWin';let y0=WM_,y1=innerHeight-WM_;
  if(adj&&!UIL.on){const p=document.getElementById('pal').getBoundingClientRect();if(r.bottom<=p.top+2)y1=p.top-8;else y0=p.bottom+8;}// パレットに重ねない
  const dx=clamp(mx,Math.min(0,WM_-r.left),Math.max(0,innerWidth-WM_-r.right)),dy=clamp(my,Math.min(0,y0-r.top),Math.max(0,y1-r.bottom));if(Math.abs(dx)<1&&Math.abs(dy)<1)return false;delete PD.fix[id];
  if(adj){ADJ.dx+=f[0]+dx;ADJ.dy+=f[1]+dy;adjPos();adjSave();pdApply();}
  else{const q=PD.off[id]||[0,0];PD.off[id]=[q[0]+f[0]+dx,q[1]+f[1]+dy];pdSave();pdApply();}return true;}
function winHome(id){delete PD.fix[id];if(id==='adjWin'){ADJ.dx=ADJ.dy=0;adjPos();adjSave();}else{delete PD.off[id];pdSave();}pdApply();}
function winMoveUi(show){let w=document.getElementById('winMove');if(!w){w=document.createElement('div');w.id='winMove';w.className='panel';w.style.cssText='position:fixed;left:50%;top:80px;margin-left:-150px;width:300px;z-index:900;padding:16px 10px 10px;font-size:13px;display:none';document.body.appendChild(w);}
  const mark=id=>document.querySelectorAll('.wmsel').forEach(e=>{if(e.id!==id)e.classList.remove('wmsel');});
  if(show===false){WMV=null;mark();w.style.display='none';return;}w.style.display='block';const L=WINS.filter(i=>WNAME[i]&&winSeen(i));if(!L.includes(WMV))WMV=L[0]||null;mark(WMV);const el=WMV&&document.getElementById(WMV);if(el)el.classList.add('wmsel');
  const b=(d,t,s)=>`<button data-wd="${d}">${t}<br><small style="opacity:.7">${s}</small></button>`,row=(n,s)=>`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:6px">${b(-n+',0','←',s)}${b(n+',0','→',s)}${b('0,'+-n,'↑',s)}${b('0,'+n,'↓',s)}</div>`;
  w.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b>▣ 変える小窓を選ぶ</b><button data-wx>✕</button></div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${L.map(i=>`<button data-ww="${i}" class="${i===WMV?'on':''}">${WNAME[i]}</button>`).join('')}</div>${row(10,'少し')}${row(100,'大きく')}<button data-wh style="width:100%;margin-top:6px">↺ この小窓を最初の場所に</button>`;
  w.querySelector('[data-wx]').onclick=()=>winMoveUi(false);w.querySelectorAll('[data-ww]').forEach(q=>q.onclick=()=>{WMV=q.dataset.ww;winMoveUi();});
  w.querySelectorAll('[data-wd]').forEach(q=>q.onclick=()=>{if(!WMV||!winSeen(WMV)){winMoveUi();return;}const [x,y]=q.dataset.wd.split(',').map(Number);if(!winNudge(WMV,x,y))toast('それ以上は動かせません（画面の端か、部品の列に当たります）');});
  w.querySelector('[data-wh]').onclick=()=>{if(WMV)winHome(WMV);};pdGrip(w);}
{const st=document.createElement('style');st.textContent='.wmsel{outline:3px solid #ffd24a!important;outline-offset:-2px}#winMove button{padding:6px 8px;font-size:13px;line-height:1.25}#winMove button.on{background:var(--ac);color:#2a1a08}';document.head.appendChild(st);}
// 開いている小窓が変わったら、一覧を作り直す
afterLoad(()=>{let last='';setInterval(()=>{const w=document.getElementById('winMove');if(!w||w.style.display==='none')return;const s=WINS.filter(i=>WNAME[i]&&winSeen(i)).join();if(s!==last){last=s;winMoveUi();}},400);});
function pdScan(){try{const q=document.querySelector('#cbPick>div');if(q&&!q.id)q.id='cbPickBox';document.querySelectorAll(PD_SEL).forEach(pdGrip);}catch(e){}}
{const st=document.createElement('style');st.textContent='.pgrip{position:absolute;top:0;left:50%;width:46px;height:14px;margin-left:-23px;z-index:60;cursor:grab;touch-action:none}'
  +'.pgrip::before{content:"";position:absolute;left:9px;right:9px;top:4px;height:4px;border-radius:3px;background:rgba(232,162,58,0.75);box-shadow:0 0 0 1px rgba(0,0,0,0.35)}'
  +'.pgrip:hover::before{background:#ffc060}';document.head.appendChild(st);}
pdApply();pdScan();afterLoad(()=>setInterval(pdScan,600));
/* ================= 上のバーの「≡」メニュー ================= */
(function(){const menu=document.getElementById('topMenu'),bm=document.getElementById('bMenu');
  const LB={bCfg:'⚙ 車体の設定（外装・柵など）',bStats:'📊 車両データを表示／隠す',bGarage:'🚚 車庫（保存・読み込み）',bKeys:'⌨ キーボードの設定',bHelp:'？ 使い方'};
  menu.innerHTML='<div style="font-size:12px;color:var(--dim);padding:2px 4px">昼と夜</div>';
  menu.appendChild(document.getElementById('bDay'));const sep=document.createElement('div');sep.style.cssText='height:1px;background:var(--bd);margin:4px 0';menu.appendChild(sep);
  for(const id of['bGarage','bStats','bKeys','bHelp']){const b=document.getElementById(id);b.textContent=LB[id];menu.appendChild(b);}
  const tb=document.createElement('button');const tl=()=>{tb.textContent='🧪 試験モード：'+(TESTMODE?'オン（家具の見た目を自由に選べる）':'オフ（見た目を上げるのは都市でお金を払う）');};tl();
  tb.onclick=()=>{TESTMODE=!TESTMODE;try{localStorage.setItem('crawlerTestMode',TESTMODE?'1':'0');}catch(e){}tl();toast('試験モードを'+(TESTMODE?'オン':'オフ')+'にしました');};if(!BUILDMODE)menu.appendChild(tb);
  {const fb=document.createElement('button');const fl=()=>{fb.textContent='🔧 どこでも改造：'+(CFG.freeEdit?'オン（都市の外でも改造できる）':'オフ（改造は都市の中だけ）');};fl();
    fb.onclick=()=>{CFG.freeEdit=!CFG.freeEdit;fl();save();toast(CFG.freeEdit?'どこでも改造できます':'改造は都市の中でだけできます');};if(!BUILDMODE)menu.appendChild(fb);}
  {const wb=document.createElement('button');wb.textContent='▣ 小窓を1つずつ変える（大きさ・場所・畳む）';wb.onclick=()=>winMoveUi();menu.appendChild(wb);}
  {const rb=document.createElement('button');rb.textContent='▣ 小窓の大きさ・場所・畳みを全部元に戻す';rb.id='bWinReset';rb.onclick=()=>{if(WUNDO){winUndoReset();toast('小窓を、戻す前の姿にしました');}else{winResetAll();toast('小窓を最初の大きさと場所に戻しました。「≡」の同じ所で取り消せます');}};menu.appendChild(rb);}
  {const pb=document.createElement('button');pb.textContent='📊 重さを測る';pb.onclick=()=>perfToggle();menu.appendChild(pb);}
  {const pb=document.createElement('button'),tx=()=>pb.textContent='🏎 運転中の細かさ：'+(LITEH.fine?'いつも細かく（重い）':'自動（なめらかさを優先）');afterLoad(tx);pb.onclick=()=>{LITEH.fineSet(!LITEH.fine);tx();toast(LITEH.fine?'運転中も、いつも細かく描きます。重い端末では、動きがカクカクします':'重い端末では、運転中だけ少し粗く描いて、なめらかに動かします');};menu.appendChild(pb);}
  {const pb=document.createElement('button'),tx=()=>pb.textContent='🎬 風景の見せ方：'+lookName();afterLoad(tx);pb.onclick=()=>{lookSet(LOOKS[(LOOKS.findIndex(l=>l[0]===LOOK)+1)%LOOKS.length][0]);tx();toast('運転中の風景を「'+lookName()+'」の見せ方にします');};menu.appendChild(pb);}
  {const pb=document.createElement('button'),tx=()=>pb.textContent='🎨 車両の水彩：'+(PEN.veh?'オン':'オフ');tx();pb.onclick=()=>{penVehToggle();tx();toast(PEN.veh?(cineUse()?'車両の水彩をオンにしました。風景の見せ方が「ペン画」か「ふつう」のときに付きます':'運転中の車両にも水彩とペン画の効果を付けます'):'車両を元の見た目に戻しました');};menu.appendChild(pb);}
  {const tb2=document.createElement('button');tb2.textContent='🏠 タイトル画面へ';tb2.onclick=()=>{save();try{sessionStorage.removeItem('crawlerMode');sessionStorage.removeItem('crawlerNoTitle');}catch(e){}location.reload();};menu.appendChild(tb2);}
  const close=()=>{menu.style.display='none';};
  bm.onclick=e=>{e.stopPropagation();if(menu.style.display==='flex'){close();return;}const r=bm.getBoundingClientRect();menu.style.display='flex';menu.style.top=(r.bottom+6)+'px';menu.style.right=Math.max(8,innerWidth-r.right)+'px';};
  menu.addEventListener('click',e=>{if(e.target.id!=='bDay')setTimeout(close,0);});
  document.addEventListener('pointerdown',e=>{if(menu.style.display==='flex'&&!menu.contains(e.target)&&e.target!==bm)close();});})();
/* ================= ループ ================= */
// 乗組員が近づくと扉が開く
function updateDoors(dt){const seen=new Set(),mk=makeOn();/* 制作画面では人を描かないので、扉も自動では開けない */
  for(const P of VS.dpan||[]){if(seen.has(P.key))continue;seen.add(P.key);const k=lvOfKey(P.key);let near=false;
    const ax=P.a[0],az=P.a[1],vx=P.b[0]-ax,vz=P.b[1]-az,vv=vx*vx+vz*vz||1;
    if(!mk)for(const c of crew){if(Math.abs(c.wy-k*LH)>1.2)continue;const x=c.px-L/2,z=c.pz-W/2;const t=clamp(((x-ax)*vx+(z-az)*vz)/vv,0,1);if(Math.hypot(x-ax-vx*t,z-az-vz*t)<1.15){near=true;break;}}
    let o=DOPEN.get(P.key);if(!o){o={v:0,hold:false};DOPEN.set(P.key,o);}
    const tg=(near&&!P.manual)||o.hold?1:0;o.v=tg>o.v?Math.min(1,o.v+dt*2.2):Math.max(0,o.v-dt*1.6);}}
let last=performance.now(),listT=0,lastMin=-1;
function loop(now){
  const dt=Math.min(0.05,(now-last)/1000);last=now;
  const wasNight=isNight(),ad=timeScale?dt:0;ANIMT+=ad; // ad＝見た目の動きに使う時間（停止中は0）
  if(!(typeof TC!=='undefined'&&TC.kind==='deep'&&!BUILDMODE)/* 大空洞にいる間は、旅の時間を止める（js/klazo-deep.js） */&&!window.noteOn/* ノートを読んでいる間も（js/notebook.js） */)gameMin+=dt*GAMESPEED();lifeTick(dt*GAMESPEED()/60);burnFuel(0,0,dt*GAMESPEED()/60);
  driveUpdate(dt);updateWorld(ad);updateCrew(ad);updateDoors(ad);keyTick(dt);
  camTick(dt);
  wxTick(ad);
  if(!LITEH.skip(now))perfFrame(()=>frame(dt),now);/* 止まっている間は描く回数を減らす（js/light.js） */landAuto(dt);updateConfirm();
  const m=Math.floor(gameMin)%1440;if(m!==lastMin){lastMin=m;document.getElementById('clock').textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
  listT+=dt;if(listT>0.4){listT=0;renderCrewList();}
  requestAnimationFrame(loop);
}
