/* ==== 車体の形と速さ（作者が選択 2026-12-25「3にします」：細かい形は風、全体の体つきは安定）====
   車両を真正面から見た絵を小さなます目で作り、ますごとに、いちばん前に見える面の傾きを調べる。
   ・風：真正面を向いた面はそのまま、傾いた面ほど風を逃がす。すき間（パイプの骨組みなど）は、見えている分だけ数える
   ・安定：見える面のまん中の高さと、足回りの幅の半分の比
   組み立てた形をそのまま見るので、部品が増えても書き足さなくてよい。足回り（履帯・タイヤ・脚）は、進みにくさの方に入っているので数えない */
const SHPC=.25; // 面が傾いていても残る風の分（0〜1）
const SHPC0=.84; // ふつうの四輪の受けやすさ。これより平らな正面は余計に、なだらかな正面はもっと少なく風を受ける（鼻先の形の違いが速さに出るように）
const SHP={M:new WeakMap(),id:0,last:null,tm:0,run:null};
const shpT=(M,v)=>[M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12],M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13],M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]];
const shpTop=()=>{let t=0;for(let k=0;k<MAXLV;k++)if(LV[k].some(v=>v))t=k;return t;};
// 少しずつ進められるように書いてある（大きな車両でも画面が止まらない）。2000枚の面ごとに一息つく
function*shpGen(){
  const F=FRONT,w=W,P=[],add=(ps,M)=>{for(const p of ps||[])if(p.faces&&!p._hpx)P.push([p.faces,M]);};
  add(VS.base);for(const l of VS.lv){add(l.nw);add(l.wf);}add((VS.bk||[]).map(bkStill));
  for(const d of VS.dpan||[]){const M=d.xf?M4.mul(d.xf,panelMat(d,0)):panelMat(d,0);add(d.parts,M);add(d.gparts,M);}
  for(const e of VS.rot||[]){const c=e.cur,dv=e.dv;e.cur=0;e.dv=null;try{add(e.parts,rotMat(e));}finally{e.cur=c;e.dv=dv;}} // 砲塔などは正面を向けた姿で測る
  const tl=shpTop(),top=lvY(tl)+(LV[tl].some(v=>v===1)?CABH:0)+.35;let y1=0,hw=0,n=0;
  for(const[fs,M]of P)for(const f of fs){if(++n%2000===0)yield;for(let v of f.v){if(M)v=shpT(M,v);if(v[1]>y1)y1=v[1];const a=Math.abs(v[2]);if(a>hw)hw=a;}}
  if(!(y1>0&&y1<200&&hw>0&&hw<200))return null;
  const g=Math.max(.1,Math.sqrt(2*hw*y1/9000)),nz=Math.ceil(2*hw/g)+1,ny=Math.ceil(y1/g)+1,D=new Float32Array(nz*ny).fill(-1e9),C=new Float32Array(nz*ny);
  for(const[fs,M]of P)for(const f of fs){if(++n%2000===0)yield;const V=M?f.v.map(v=>shpT(M,v)):f.v,a=V[0];
    for(let i=1;i+1<V.length;i++){const b=V[i],c=V[i+1],uy=b[1]-a[1],uz=b[2]-a[2],wy=c[1]-a[1],wz=c[2]-a[2],nx=uy*wz-uz*wy;if(Math.abs(nx)<1e-7)continue;
      const z0=Math.max(0,Math.ceil((Math.min(a[2],b[2],c[2])+hw)/g-.5)),z1=Math.min(nz-1,Math.floor((Math.max(a[2],b[2],c[2])+hw)/g-.5));if(z0>z1)continue;
      const j0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])/g-.5)),j1=Math.min(ny-1,Math.floor(Math.max(a[1],b[1],c[1])/g-.5));if(j0>j1)continue;
      const ux=b[0]-a[0],wx=c[0]-a[0],n1=uz*wx-ux*wz,n2=ux*wy-uy*wx,k=Math.abs(nx)/Math.hypot(nx,n1,n2);
      for(let j=j0;j<=j1;j++)for(let q=z0;q<=z1;q++){const py=(j+.5)*g-a[1],pz=(q+.5)*g-hw-a[2],s=(py*wz-pz*wy)/nx,t=(uy*pz-uz*py)/nx;if(s<-1e-6||t<-1e-6||s+t>1+1e-6)continue;
        const d=(a[0]+s*ux+t*wx)*F,o=j*nz+q;if(d>D[o]){D[o]=d;C[o]=k;}}}}
  let S=0,A=0,m=0,up=0,side=0;
  for(let j=0;j<ny;j++)for(let q=0;q<nz;q++){const o=j*nz+q;if(D[o]<-1e8)continue;const y=(j+.5)*g,z=(q+.5)*g-hw,c=SHPC+(1-SHPC)*C[o]*C[o];A++;S+=c;m+=y;if(y>top)up+=c;else if(Math.abs(z)>w/2+.35)side+=c;}
  // S＝風を受ける広さ(㎡。傾きの分を入れた後) A＝正面の広さ(㎡) c＝受けやすさ y＝まん中の高さ(m) up・side＝屋根より上・横の張り出しが受ける割合
  return A?{id:++SHP.id,S:S*g*g*(S/A)/SHPC0,A:A*g*g,c:S/A,y:m/A,h:y1,up:up/S,side:side/S}:null;}
function shpNow(){const G=shpGen();let r;do r=G.next();while(!r.done);return r.value;}
const shpKey=()=>L+'|'+W+'|'+FRONT+'|'+shpTop();
function shpTick(){SHP.tm=0;if(CB.building||THUMBING||sgrab||grab){SHP.tm=setTimeout(shpTick,300);return;}
  if(!SHP.run||SHP.run.vs!==VS)SHP.run={vs:VS,k:shpKey(),g:shpGen()};const R=SHP.run,t=performance.now();
  try{let r;do r=R.g.next();while(!r.done&&performance.now()-t<6);if(!r.done){SHP.tm=setTimeout(shpTick,8);return;}
    SHP.M.set(R.vs,{v:r.value});SHP.last={k:R.k,v:r.value};}catch(e){console.warn('車体の形を測れません',e);SHP.M.set(R.vs,{v:null});}
  SHP.run=null;MVC=null;if(!DRIVE.on&&STATS)renderSide();}
// 今の車両の形。まだ測っていないときは、測り始めて、終わるまでは前の形（同じ大きさの車両のとき）か見当を使う。相手の車両を組み立てる間は、その場で測る
mvShape=function(){if(!VS||bldOn())return null;const h=SHP.M.get(VS);if(h)return h.v;
  if(CB.building){let v=null;try{v=shpNow();}catch(e){console.warn('相手の形を測れません',e);}SHP.M.set(VS,{v});return v;}
  if(!SHP.tm)SHP.tm=setTimeout(shpTick,300);return SHP.last&&SHP.last.k===shpKey()?SHP.last.v:null;};
