/* ==== 昇降の部品の高さ・幅の小窓（作者の指示 2026-12-22）。形と通り道は js/ladder.js ====
   これから付ける物：「⚙ 調整」の「高さと幅」。はしご類の高さは、最初は「床に合わせる」（下の床から上の床まで自動）。
   付けた物：「見る」で選んだ小窓の「高さと幅」。上の端と下の端を別々に動かせ、左右対称の相手も一緒に変わる */
const LASEL0=()=>({});let LASEL=LASEL0();   // {部品:{h,w,d}}。h が無ければ、はしご類は床に合わせる
{const _v=vehUiReset;vehUiReset=function(){LASEL=LASEL0();return _v.apply(this,arguments);};}
{const _m=bsMir;bsMir=function(s,t){const r=_m.apply(this,arguments);if(ladId(s.e))for(const k of['lh','lb','lw','ld','la'])if(s[k]!=null)t[k]=s[k];else delete t[k];return r;};}
const ladClimb=id=>!!(WARM[id]&&WARM[id].climb);
// 付けた点 P（面の向き N）で、下の床から上の床までに合わせる。歩ける床がなければ、下は地面の少し上（2階から上ではその階の床の高さ）、上は荷物などで歩けない屋根まで
function ladFit(s,P,N){const D=LAD[ladId(s.e)],{V}=bsFrame(N),l=Math.hypot(N[0],N[2]);if(V[1]<.3||l<.2||D.fix)return false;const n=[N[0]/l,0,N[2]/l];let b=null,t=null;
  for(let k=0;k<NLV;k++){const c=ladCells(P,n,k,false);if(c){const y=ladFloorY(k,c[0],c[1]);if(y<=P[1]+.15)b=y;}}
  const lo=b==null?0:b;for(let k=0;k<NLV&&t==null;k++){const c=ladCells(P,n,k,true);if(c){const y=ladFloorY(k,c[0],c[1]);if(y>Math.max(lo+1,P[1]-.15))t=y;}}
  if(b==null){const k=clamp(Math.floor((P[1]-FY)/LH),-1,NLV-1);b=k>0?lvY(k):Math.min(.3,P[1]-.5);}
  for(let k=0;k<NLV&&t==null;k++){const c=ladCells(P,n,k,true,true);if(c){const y=ladFloorY(k,c[0],c[1]);if(y>Math.max(b+1,P[1]-.15))t=y;}}
  if(t==null)t=Math.max(b+1,P[1]+1.2);
  s.lb=r3((b+.02-P[1])/V[1]);s.lh=r3(clamp((t+.04-b-.02)/V[1],...D.r[0]));return true;}
// 付けるとき：選んである寸法を入れる。la＝1 は、場所が決まったら床に合わせる印
function ladNew(fn){const n0=new Set(CFG.bs||[]),r=fn();for(const s of CFG.bs||[]){if(n0.has(s))continue;const id=ladId(s.e);if(!id)continue;const q=LASEL[id]||{};if(q.w!=null)s.lw=q.w;if(q.d!=null)s.ld=q.d;if(q.h!=null){s.lh=q.h;if(!LAD[id].fix)s.lb=-Math.min(1.2,q.h/2);}else if(ladClimb(id))s.la=1;ladKeep(s);}return r;}
const ladKeep=s=>{const o={};for(const k of['lh','lb','lw','ld'])if(s[k]!=null)o[k]=s[k];if(Object.keys(o).length)s.l0=o;else delete s.l0;};   // 付けたときの寸法（「最初に」用）
const ladBack=(s,K)=>{for(const k of K)if(s.l0&&s.l0[k]!=null)s[k]=s.l0[k];else delete s[k];};
{const _a=wlAddAt;wlAddAt=function(){return ladNew(()=>_a.apply(this,arguments));};}
{const _a=bsAddAt;bsAddAt=function(){return ladNew(()=>_a.apply(this,arguments));};}
{const _a=afAddAt;afAddAt=function(){return ladNew(()=>_a.apply(this,arguments));};}
/* ---- 通り道 ---- */
bsLadders=function(){const out=[];if(!Array.isArray(CFG.bs))return out;const box=new Map();
  CFG.bs.forEach((s,q)=>{const id=ladId(s&&s.e);if(!id||!ladClimb(id))return;const w=BSW.find(x=>x.q===q);if(!w)return;let N=norm(w.N);const l=Math.hypot(N[0],N[2]);if(l<.2)return;N=[N[0]/l,0,N[2]/l];
    const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9],T=[-N[2],0,N[0]];let n=0,t0=1e9,t1=-1e9,oo=-1e9;for(const p of VS_BK){if(p.bsq!==q)continue;for(const f of p.faces||[])for(const v of f.v||[]){a[1]=Math.min(a[1],v[1]);b[1]=Math.max(b[1],v[1]);const t=v3.dot(v3.sub(v,w.P),T);t0=Math.min(t0,t);t1=Math.max(t1,t);oo=Math.max(oo,v3.dot(v3.sub(v,w.P),N));n++;}}
    if(!n)return;const sz=ladOn(s),hd=sz?LAD[id].hand*(s.sc||1):0,m=(t0+t1)/2,P=[w.P[0]+T[0]*m,w.P[1],w.P[2]+T[2]*m],st=id==='l_stair',h=st?(t1-t0)/2-.12:0,o=st?Math.max(.15,oo-.27):id==='l_cage'?Math.max(.36,oo-.24):Math.max(.3,oo+.16);
    // 斜めの階段：上る向き
    const U=bsFrame(w.N).U,sg=(v3.dot(U,T)>0?1:-1)*(s.mx?-1:1)*(Math.abs((s.rt||[0])[0])>90?-1:1),at=e=>[P[0]+N[0]*o+T[0]*h*sg*e,P[2]+N[2]*o+T[2]*h*sg*e].map(r3);
    if(LAD[id].path){// 段に沿って歩く線を、付けた場所・傾き・大きさ・裏返しに合わせる
      const z=s.mx?-1:1,q2=s.mx?Object.assign({},s):s;if(s.mx){bsMir(s,q2);delete q2.mx;}const P2=[w.P[0],w.P[1],w.P[2]*z],N2=norm([w.N[0],w.N[1],w.N[2]*z]),{U:u,V:v}=s.ut?{U:norm(v3.sub(s.ut,v3.mul(N2,v3.dot(s.ut,N2)))),V:[0,1,0]}:bsFrame(N2),X=bsFineM(q2,P2,N2),D=ladDim(s),G=ladPath(id,D.w,D.d,D.b,D.b+D.h).map(([a,y,o])=>{let r=[0,1,2].map(i=>P2[i]+u[i]*a+v[i]*y+N2[i]*o);if(X)r=m4pt(X,r);return[r[0],r[1],r[2]*z].map(r3);});
      out.push({q,P:w.P.map(r3),N:N.map(r3),y0:G[0][1],y1:G[G.length-1][1],sz:1,G});return;}
    out.push({q,P:P.map(r3),N:N.map(r3),y0:r3(a[1]),y1:r3(b[1]-hd),sz:sz?1:0,A:at(-1),B:at(1),st:st?1:0});});return out;};
bsLadderLinks=function(link){for(const d of BSLAD){const F=ladFloors(d);for(let n=1;n<F.length;n++){if(d.G){ladLinkG(link,d,F[n-1],F[n]);continue;}const [k0,i0,j0,f0]=F[n-1],[k1,i1,j1,f1]=F[n],a=NID(k0,i0,j0),b=NID(k1,i1,j1),R=d.y1-d.y0||1,g=y=>{const t=clamp((y-d.y0)/R,0,1);return[d.A[0]+(d.B[0]-d.A[0])*t+L/2,d.A[1]+(d.B[1]-d.A[1])*t+W/2];},p=g(f0),q=g(f1);
  link(a,b,'climb',[p,q,[-d.N[0],-d.N[2]],d.st]);link(b,a,'climb',[q,p,[-d.N[0],-d.N[2]],d.st]);}}};
// 階段の線を、床から床までの分だけ切り出してつなぐ
function ladLinkG(link,d,[k0,i0,j0,f0],[k1,i1,j1,f1]){const G=d.G,A=f0<=G[0][1]+.05?{n:1,p:G[0]}:ladAt(G,f0),B=f1>=d.y1-.06?{n:G.length,p:null}:ladAt(G,f1),L0=[A.p,...G.slice(A.n,B.n),...(B.p?[B.p]:[])].map(p=>[r3(p[0]+L/2),r3(p[2]+W/2),r3(LH*(k0+(k1-k0)*clamp((p[1]-f0)/(f1-f0),0,1)))]),a=NID(k0,i0,j0),b=NID(k1,i1,j1);link(a,b,'climb',[0,0,0,1,L0]);link(b,a,'climb',[0,0,0,1,L0.slice().reverse()]);}
// 小窓に出す、使えるかどうかの1行
function ladUse(q){const d=BSLAD.find(x=>x.q===q);if(!d)return'';const F=ladFloors(d),nm=f=>f[0]+1+'階';if(F.length>1)return'🧍 乗組員が上り下りできます（'+F.map(nm).join(' ↔ ')+'）';
  return'🧍 今は乗組員が使えません。'+(F.length?nm(F[0])+'の床には届いていますが、もう1つの床に届いていません':'下と上の両方に、歩ける床（甲板・屋根・バルコニー）が要ります。乗組員は地面には降りません');}
/* ---- 小窓 ---- */
afterLoad(()=>{
  // 床に合わせる印の付いた物は、場所が決まったこの時に寸法を入れる（透けた姿も同じ処理を通る）
  {const _b=bsBuild;bsBuild=function(s,P,N){if(s&&s.la){delete s.la;try{ladFit(s,P,N);ladKeep(s);}catch(e){console.warn(e);}}return _b.apply(this,arguments);};}
  const bt=(k,v,ic,n,sm,on)=>`<button class="it${on?' on':''}" data-${k}="${v}"><div style="font-size:16px;line-height:18px;margin-bottom:1px">${ic}</div>${n}${sm?`<small>${sm}</small>`:''}</button>`,m=v=>r3(v)+'m',cm=v=>v<1?Math.round(v*100)+'cm':v+'m';
  // 選んだ物
  function rows(s,q){const D=ladDim(s),X=D.D,st=cm(SELSTEP),B=(v,ic,n,sm)=>bt('las',v,ic,n,sm===undefined?st:sm);let h='<div class="ahd">高さと幅（1回に '+st+'）</div>'+[[.01,'1cm'],[.05,'5cm'],[.25,'25cm'],[1,'1m']].map(([v,n])=>`<button class="it${SELSTEP===v?' on':''}" data-fx="st:${v}">${n}</button>`).join('')+SV(X.hn||'高さ',m(D.h));
    if(X.fix)h+=B('h-','－','低く')+B('h+','＋','高く');else h+=B('t+','⤒','上へ伸ばす')+B('t-','↧','上を縮める')+B('b+','⤓','下へ伸ばす')+B('b-','↥','下を縮める')+B('fit','⇕','床に合わせる','下から上まで');h+=B('hr','↺','最初に',null);
    h+=SV(X.wn||'幅',m(D.w))+B('w-','－','狭く')+B('w+','＋','広く')+B('wr','↺','最初に',null);if(X.dn)h+=SV(X.dn,m(D.d))+B('d-','－','短く')+B('d+','＋','長く')+B('dr','↺','最初に',null);
    const u=q!=null&&ladClimb(D.id)?ladUse(q):'';return h+(u?`<div style="flex-basis:100%;font-size:13px;line-height:1.4;color:#bfe3b0;margin:3px 4px">${u}</div>`:'');}
  const curS=()=>selsS()||(SELS&&SELS.wall&&SELS.wall.c?{e:sgEdgeKey(SELS.wall.c)}:null);
  {const _h=bsFineHtml;bsFineHtml=function(s,isW){const h=_h.apply(this,arguments),t=isW?null:s||curS();if(!t||!ladId(t.e))return h;const i=h.indexOf('<div class="ahd">動かす（1回に'),r=rows(t,SELS&&SELS.q);return i<0?r+h:h.slice(0,i)+r+h.slice(i);};}
  function edit(v){const q=SELS&&SELS.q!=null?SELS.q:null;let lim=false;
    bsFineEdit(q,(s,sg)=>{if(sg<0)return;const D=ladDim(s),R=D.D.r,g=SELSTEP,set=(k,x,r)=>{const y=r3(clamp(x,r[0],r[1]));if(Math.abs(y-x)>1e-6)lim=true;s[k]=y;return y;};const a=v[0],p=v[1]==='+'?g:-g;
      if(v==='fit'){const w=BSW.find(x=>x.q===CFG.bs.indexOf(s));if(!ladFit(s,w?w.P:s.P,w?w.N:s.N))lim=2;}
      else if(v==='hr')ladBack(s,['lh','lb']);
      else if(v==='wr')ladBack(s,['lw']);else if(v==='dr')ladBack(s,['ld']);
      else if(a==='h'){set('lh',D.h+p,R[0]);}else if(a==='t'){if(s.lb==null)s.lb=D.b;set('lh',D.h+p,R[0]);}
      else if(a==='b'){const y=set('lh',D.h+p,R[0]);s.lb=r3(D.b-(y-D.h));}
      else if(a==='w')set('lw',D.w+p,R[1]);else if(a==='d')set('ld',D.d+p,R[2]);});
    if(lim===2)toast('平らな面に寝かせた部品は、床に合わせられません');else if(lim)toast('これ以上は変えられません');showSel();}
  {const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-las]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(!editable()){toast('改造は都市の中でだけできます');return;}edit(b.dataset.las);});return r;};}
  // これから付ける物
  {const _p=palPost;palPost=function(){const r=_p.apply(this,arguments),id=atTab()&&ladId(tool),ab=document.getElementById('adjBody');if(!id||!ab)return r;const D=ladDim({e:tool}),X=D.D,Q=LASEL[id]||{},au=ladClimb(id)&&Q.h==null,d=document.createElement('div');d.style.cssText='display:flex;gap:4px;flex-wrap:wrap;flex-basis:100%';
    const row=(k,n,v,s)=>SV(n,v)+s.map(x=>bt('lap',k+x,x<0?'－':'＋',k==='h'?x<0?'低く':'高く':x<0?'狭く':'広く',cm(Math.abs(x)))).join('');
    let h='<div class="ahd" style="border:0">高さと幅</div>'+row('h',X.hn||'高さ',au?'床に合わせる':m(Q.h??D.h),X.fix?[-.1,-.02,.02,.1]:[-1,-.1,.1,1])+(ladClimb(id)?bt('lap','h0','⇕','床に合わせる','下から上まで',au):bt('lap','h0','↺','最初に',m(D.h)));
    h+=row('w',X.wn||'幅',m(Q.w??D.w),[-.5,-.05,.05,.5])+bt('lap','w0','↺','最初に',m(D.w));if(X.dn)h+=row('d',X.dn,m(Q.d??D.d),[-.25,-.05,.05,.25])+bt('lap','d0','↺','最初に',m(D.d));
    d.innerHTML=h;ab.append(d);d.querySelectorAll('[data-lap]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.lap[0],x=+b.dataset.lap.slice(1),q=LASEL[id]=Object.assign({},LASEL[id]);if(!x)delete q[k];else q[k]=r3(clamp((q[k]??D[k])+x,...X.r['hwd'.indexOf(k)]));buildPalette();});return r;};}
});
