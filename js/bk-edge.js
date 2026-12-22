/* ==== ブロックの角を、角ごとに丸める（作者の指示 2026-12-22） ====
   データ：CFG.bk の re＝角12か所の丸みの半径（m）。0〜3＝正面から見た4つの角（左下・右下・右上・左上。奥まで通る）、4〜7＝先の面のふち（下・右・上・左）、8〜11＝根元のふち（同じ順）。
   向きは裏返し（f）の前のブロックの中の向きなので、左右対称の相手は鏡写しになる。
   作り方：ブロックを囲む箱の角を丸めた形に合わせて、はみ出す面を細かく切ってから丸みの上へ寄せる。どの形（傾斜・多角形など）にも効く。色の決まった車の外装（M の形）には付けない。
   起動の組み立てで使うので、start.js より前に読む */
const BKE_OK=B=>{const T=BKT[B.s];return !!T&&!T.M;},bkeOn=B=>Array.isArray(B.re)&&B.re.some(v=>v>0)&&BKE_OK(B);
const BKEAX=[[0,-1,1,-1],[0,1,1,-1],[0,1,1,1],[0,-1,1,1],[1,-1,2,1],[0,1,2,1],[1,1,2,1],[0,-1,2,1],[1,-1,2,-1],[0,1,2,-1],[1,1,2,-1],[0,-1,2,-1]];   // 角ごとの［軸,向き,軸,向き］
// 大きすぎる丸みは、向かい合う角とぶつからない所まで縮める
function bkeR(B){const D=[B.a,B.b,B.h],R=B.re.map(v=>Math.max(0,+v||0));
  for(const Q of[[0,1,2,3],[4,6,8,10],[5,7,9,11]]){let f=1;for(const p of Q)for(const q of Q)if(p<=q){const P=BKEAX[p],S=BKEAX[q];for(const k of[0,2]){const same=P[k+1]===S[k+1],o=k?0:2;if(p===q){f=Math.min(f,D[P[k]]/(R[p]||1e-9));}else if(!same&&P[o+1]===S[o+1])f=Math.min(f,D[P[k]]/((R[p]+R[q])||1e-9));}}if(f<1)for(const p of Q)R[p]*=f*.999;}return R;}
// 多角形を平面で2つに分ける（d(p)>0 の側と、そうでない側）
function bkeCut(P,d){const A=[],C=[],n=P.length;let a=0,c=0;const V=P.map(d);for(const v of V){if(v>1e-6)a=1;if(v<-1e-6)c=1;}if(!a)return[null,P];if(!c)return[P,null];
  for(let i=0;i<n;i++){const j=(i+1)%n,x=V[i],y=V[j];if(x>=-1e-6)A.push(P[i]);if(x<=1e-6)C.push(P[i]);if(x>1e-6&&y<-1e-6||x<-1e-6&&y>1e-6){const t=x/(x-y),q=[0,1,2].map(k=>P[i][k]+(P[j][k]-P[i][k])*t);A.push(q);C.push(q);}}return[A.length>2?A:null,C.length>2?C:null];}
// へこみのある面は三角に分けてから切る
function bkeTri(P){const n=P.length;if(n<4)return[P];let N=[0,0,0];for(let i=1;i<n-1;i++)N=v3.add(N,v3.cross(v3.sub(P[i],P[0]),v3.sub(P[i+1],P[0])));if(Math.hypot(...N)<1e-9)return[];
  const sg=(a,b,c)=>v3.dot(v3.cross(v3.sub(b,a),v3.sub(c,b)),N);let ok=true;for(let i=0;i<n;i++)if(sg(P[i],P[(i+1)%n],P[(i+2)%n])<-1e-9)ok=false;if(ok)return[P];
  const Q=P.slice(),o=[];let g=0;while(Q.length>3&&g++<200){let hit=false;for(let i=0;i<Q.length;i++){const m=Q.length,a=Q[(i+m-1)%m],b=Q[i],c=Q[(i+1)%m];if(sg(a,b,c)<=1e-9)continue;if(Q.some(p=>p!==a&&p!==b&&p!==c&&sg(a,b,p)>=0&&sg(b,c,p)>=0&&sg(c,a,p)>=0))continue;o.push([a,b,c]);Q.splice(i,1);hit=true;break;}if(!hit)break;}o.push(Q);return o;}
// 出っぱった形を平面で切り落とし、切り口に面を張る（F＝[{q,r,…}]、平面は dot(n,p)=d、内側を残す）
function bkeSlice(F,n,d){const out=[],C=[];let hit=false;for(const f of F){const V=f.q.map(p=>v3.dot(n,p)-d);if(!V.some(v=>v>1e-6)){out.push(f);continue;}hit=true;const [,q]=bkeCut(f.q,p=>v3.dot(n,p)-d);if(q){out.push(Object.assign({},f,{q}));for(const p of q)if(Math.abs(v3.dot(n,p)-d)<2e-6)C.push(p);}}
  if(!hit||C.length<3)return hit?out:F;const m=C.reduce((s,p)=>v3.add(s,v3.mul(p,1/C.length)),[0,0,0]),e1=norm(v3.cross(Math.abs(n[0])<.7?[1,0,0]:[0,1,0],n)),e2=v3.cross(n,e1),A=C.map(p=>[Math.atan2(v3.dot(v3.sub(p,m),e2),v3.dot(v3.sub(p,m),e1)),p]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]),q=[];
  for(const p of A)if(!q.length||Math.hypot(...v3.sub(p,q[q.length-1]))>1e-4)q.push(p);while(q.length>2&&Math.hypot(...v3.sub(q[0],q[q.length-1]))<1e-4)q.pop();if(q.length>2)out.push({q,r:v3.sub(m,v3.mul(n,.05))});return out;}
const BKEC=new Map();
function bkeRound(L0,B){const key=[B.s,B.a,B.b,B.h,B.rr||0,B.re.join('/')].join();const hit=BKEC.get(key);if(hit)return hit;
  const D=[B.a,B.b,B.h],R=bkeR(B),lim=(k,s)=>k===2?(s>0?D[2]:0):s*D[k]/2,cen=(e,o)=>{const E=BKEAX[e];return lim(E[o],E[o+1])-E[o+1]*R[e];};
  const ES=[];for(let e=0;e<12;e++)if(R[e]>.004){const E=BKEAX[e];ES.push({e,r:R[e],i:E[0],si:E[1],j:E[2],sj:E[3],ci:cen(e,0),cj:cen(e,2)});}
  // 3つの角が同じ丸みで集まる所は、球の丸みにする
  // 2つだけが同じ丸みで集まる所（先のふちだけを丸めたときの角など）は、額縁のように斜めの線で合わせる
  const tri=[],duo=[];for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1]){const g=sz>0?4:8,q=[sy<0?(sx<0?0:1):(sx>0?2:3),g+(sy<0?0:2),g+(sx>0?1:3)],r=q.map(e=>R[e]);if(r[0]>.004&&Math.abs(r[0]-r[1])<1e-4&&Math.abs(r[0]-r[2])<1e-4)tri.push({s:[sx,sy,sz],r:r[0],c:[lim(0,sx)-sx*r[0],lim(1,sy)-sy*r[0],lim(2,sz)-sz*r[0]]});else{const z=r.findIndex(v=>v<=.004),w=r.filter(v=>v>.004);if(w.length===2&&Math.abs(w[0]-w[1])<1e-4){const [i,j]=[[0,1],[1,2],[0,2]][z],k=3-i-j;duo.push({s:[sx,sy,sz],r:w[0],i,j,k,c:[lim(0,sx)-sx*w[0],lim(1,sy)-sy*w[0],lim(2,sz)-sz*w[0]]});}}}
  // 四角い箱のほかの形と、ちがう大きさの丸みが集まる角があるとき：へこみのない形なら、丸みの折れ線の平面で順に切り落として、角の合わせ目をきれいに出す
  let odd=B.s!=='box';for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1]){const g=sz>0?4:8,w=[sy<0?(sx<0?0:1):(sx>0?2:3),g+(sy<0?0:2),g+(sx>0?1:3)].map(e=>R[e]).filter(v=>v>.004);if(w.length>1&&w.some(v=>Math.abs(v-w[0])>1e-4))odd=true;}
  if(odd){let F=L0.map(f=>({q:f.q.map(([u,v,w])=>[(u-.5)*D[0],(v-.5)*D[1],w*D[2]]),r:[(f.r[0]-.5)*D[0],(f.r[1]-.5)*D[1],f.r[2]*D[2]],c:f.c,ek:f.ek}));const A=F.flatMap(f=>f.q);
    const cvx=F.every(f=>{let N=[0,0,0];for(let i=1;i<f.q.length-1;i++)N=v3.add(N,v3.cross(v3.sub(f.q[i],f.q[0]),v3.sub(f.q[i+1],f.q[0])));const l=Math.hypot(...N);if(l<1e-8)return true;N=v3.mul(N,1/l);if(v3.dot(N,v3.sub(f.r,f.q[0]))>0)N=v3.mul(N,-1);return A.every(p=>v3.dot(N,v3.sub(p,f.q[0]))<1e-3);});
    if(cvx){for(const E of ES){const n=E.r<.12?4:6,h=E.r*Math.cos(Math.PI/4/n);for(let q=0;q<n;q++){const t=(q+.5)/n*Math.PI/2,N=[0,0,0];N[E.i]=E.si*Math.cos(t);N[E.j]=E.sj*Math.sin(t);F=bkeSlice(F,N,N[E.i]*E.ci+N[E.j]*E.cj+h);}}
      for(const t of tri)for(let i=1;i<5;i++)for(let j=1;i+j<6;j++){const k=6-i-j,N=norm([i*t.s[0],j*t.s[1],k*t.s[2]]);F=bkeSlice(F,N,v3.dot(N,t.c)+t.r*.985);}   // 3つの角が集まる所は、球に近い丸みに
      const un=p=>[p[0]/D[0]+.5,p[1]/D[1]+.5,p[2]/D[2]],o=F.map(f=>Object.assign({},f,{q:f.q.map(un),r:un(f.r)}));if(BKEC.size>200)BKEC.clear();BKEC.set(key,o);return o;}}
  const inC=A=>p=>A.find(t=>[0,1,2].every(k=>(p[k]-t.c[k])*t.s[k]>=-1e-6)),inT=inC(tri),inD=inC(duo),mid=P=>P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length,s[2]+p[2]/P.length],[0,0,0]);
  const fix=p=>{const t=inT(p);if(t){const d=v3.sub(p,t.c),l=Math.hypot(...d);return l>t.r?t.c.map((c,k)=>c+d[k]*t.r/l):p;}
    const u=inD(p);if(u){const d=v3.sub(p,u.c),g=Math.max(Math.hypot(d[u.i],d[u.k]),Math.hypot(d[u.j],d[u.k]))/u.r;return g>1?u.c.map((c,k)=>c+d[k]/g):p;}
    p=p.slice();for(const E of ES){const x=(p[E.i]-E.ci)*E.si,y=(p[E.j]-E.cj)*E.sj;if(x<=0||y<=0)continue;const l=Math.hypot(x,y);if(l>E.r){p[E.i]=E.ci+E.si*x*E.r/l;p[E.j]=E.cj+E.sj*y*E.r/l;}}return p;};
  const out=[];for(const f of L0){const P0=f.q.map(([u,v,w])=>[(u-.5)*D[0],(v-.5)*D[1],w*D[2]]),c0=mid(P0),in0=v3.sub([(f.r[0]-.5)*D[0],(f.r[1]-.5)*D[1],f.r[2]*D[2]],c0);
    for(const T0 of bkeTri(P0)){let N=[0,0,0];for(let i=1;i<T0.length-1;i++)N=v3.add(N,v3.cross(v3.sub(T0[i],T0[0]),v3.sub(T0[i+1],T0[0])));const ax=[0,1,2].sort((a,b)=>Math.abs(N[b])-Math.abs(N[a]))[0];
      let L=[T0];for(const E of ES){const di=p=>(p[E.i]-E.ci)*E.si,dj=p=>(p[E.j]-E.cj)*E.sj,nx=[],Z=[];
        for(const P of L){if(!P.some(p=>dj(p)>1e-5)||!P.some(p=>di(p)>1e-5)){nx.push(P);continue;}const [a,b]=bkeCut(P,di);if(b)nx.push(b);if(!a)continue;const [c,d]=bkeCut(a,dj);if(d)nx.push(d);if(c)Z.push(c);}
        const n=E.r<.12?4:6,k3=[0,1,2].find(k=>k!==E.i&&k!==E.j);
        // 斜めの面が丸みを横切る所は、丸みの線（円に内接する折れ線）でも切る。外側だけが丸みの面へ寄る
        const put=(P,q)=>{const t=(q+.5)/n*Math.PI/2,h=E.r*Math.cos(Math.PI/4/n),[a,b]=bkeCut(P,p=>di(p)*Math.cos(t)+dj(p)*Math.sin(t)-h);if(a)nx.push(a);if(b)nx.push(b);};
        for(let P of Z){if(ax===k3&&inT(mid(P))){nx.push(P);continue;}for(let q=1;q<n&&P;q++){const t=q/n*Math.PI/2,s=Math.sin(t),c=Math.cos(t),[a,b]=bkeCut(P,p=>dj(p)*c-di(p)*s);if(b)put(b,q-1);P=a;}if(P)put(P,n-1);}
        L=nx;}
      if(duo.length)L=L.flatMap(P=>{const u=inD(mid(P));if(!u)return[P];return bkeCut(P,p=>(p[u.i]-u.c[u.i])*u.s[u.i]-(p[u.j]-u.c[u.j])*u.s[u.j]).filter(Boolean);});
      for(const P of L){const Q=[];for(const p of P.map(fix)){const z=Q[Q.length-1];if(!z||Math.hypot(...v3.sub(p,z))>1e-5)Q.push(p);}while(Q.length>2&&Math.hypot(...v3.sub(Q[0],Q[Q.length-1]))<1e-5)Q.pop();if(Q.length<3)continue;let ar=[0,0,0];for(let i=1;i<Q.length-1;i++)ar=v3.add(ar,v3.cross(v3.sub(Q[i],Q[0]),v3.sub(Q[i+1],Q[0])));if(Math.hypot(...ar)<2e-5)continue;
        const c=mid(Q),un=p=>[p[0]/D[0]+.5,p[1]/D[1]+.5,p[2]/D[2]];out.push(Object.assign({},f,{q:Q.map(un),r:un(v3.add(c,in0))}));}}}
  if(BKEC.size>200)BKEC.clear();BKEC.set(key,out);return out;}
/* ---- 小窓 ---- */
// 角の呼び名：外から見た上下左右（屋根では前後左右）。裏返し・ひねりも見て、いまの見え方に合わせる
let BKEU={sel:new Set([2,3]),sym:{t:true,b:true,f:true,r:true}};
function bkeLab(B){const n=norm(B.n),flat=Math.abs(n[1])>.7,t=norm(B.t),v=norm(v3.cross(n,t)).map(x=>B.f?-x:x),V0=flat?[FRONT,0,0]:norm(v3.sub([0,1,0],v3.mul(n,n[1]))),R0=norm(v3.cross(V0,n)),a=Math.round(Math.atan2(v3.dot(t,V0),v3.dot(t,R0))/(Math.PI/2))*Math.PI/2,U=[Math.round(Math.cos(a)),Math.round(Math.sin(a))],h=v3.dot(v3.cross(t,v),v3.cross(R0,V0))>0?1:-1,W=[-U[1]*h,U[0]*h];
  const pos=(x,y)=>[x*U[0]+y*W[0],x*U[1]+y*W[1]],P={};[[-1,-1],[1,-1],[1,1],[-1,1]].forEach((q,i)=>P[i]=pos(...q));[[0,-1],[1,0],[0,1],[-1,0]].forEach((q,i)=>{P[4+i]=pos(...q);P[8+i]=pos(...q);});
  const T=flat?['前','後ろ']:['上','下'],nm=i=>{const [x,y]=P[i];return i<4?(flat?(y>0?T[0]:T[1])+'の'+(x>0?'右':'左'):(x>0?'右':'左')+(y>0?'上':'下')):y>0?T[0]:y<0?T[1]:x>0?'右':'左';};
  const at=(g,x,y)=>Object.keys(P).map(Number).find(i=>(g===0?i<4:g===1?i>3&&i<8:i>7)&&P[i][0]===x&&P[i][1]===y);
  return{P,T,nm,at,mate:i=>{const [x,y]=P[i];return at(i<4?0:i<8?1:2,-x,y);},sk:i=>i<4?(P[i][1]>0?'t':'b'):i<8?'f':'r'};}
// 選んだ角と、左右対称がオンの相手
function bkeSel(B){const K=bkeLab(B),S=new Set(BKEU.sel);for(const i of BKEU.sel)if(BKEU.sym[K.sk(i)])S.add(K.mate(i));return S;}
const BKEST=[0,.05,.1,.25,.5,1,2];
function bkeHtml(B){if(!BKE_OK(B))return'<div class="ahd">角を丸める（この形は丸められません）</div>';const K=bkeLab(B),S=bkeSel(B),re=B.re||(B.s==='box'&&B.rr?[1,1,1,1,0,0,0,0,0,0,0,0].map(v=>v*B.rr):Array(12).fill(0)),br='<div style="flex-basis:100%;height:0"></div>';
  const b=(id,n,sm,on,st)=>`<button class="it${on?' on':''}" data-be="${id}"${st?` style="${st}"`:''}>${n}${sm!=null?`<small>${sm}</small>`:''}</button>`,mm=v=>v?r3(v)+'m':'なし',c=i=>b('s'+i,K.nm(i),mm(re[i]),S.has(i),'min-width:66px'),hd=t=>`<div style="flex-basis:100%;font-size:13px;margin:3px 2px 0">${t}</div>`,A=(g,x,y)=>c(K.at(g,x,y));
  let h='<div class="ahd">角を丸める　① 角を選ぶ（いくつでも）</div>'+(/^box/.test(B.s)?'':hd('<span style="opacity:.75">この形を囲む四角の角で丸めます。とがった先など、四角の角にとどかない所は変わりません</span>'))+hd('正面から見た4つの角（奥まで通る角）')+A(0,-1,1)+A(0,1,1)+br+A(0,-1,-1)+A(0,1,-1)+hd('先の面のふち')+[[0,1],[0,-1],[-1,0],[1,0]].map(q=>A(1,...q)).join('')+hd('根元のふち')+[[0,1],[0,-1],[-1,0],[1,0]].map(q=>A(2,...q)).join('')
    +hd('組み合わせでまとめて選ぶ')+[['ct',K.T[0]+'の角'],['cb',K.T[1]+'の角'],['cl','左の角'],['cr','右の角'],['c4','4つの角'],['cf','先のふち全部'],['ck','根元のふち全部'],['cv','角と先のふち'],['ca','全部'],['c0','選ぶのをやめる']].map(([k,n])=>b(k,n)).join('');
  h+='<div class="ahd">② 左右対称にするか（角ごと）</div>'+[['t',K.T[0]+'の角'],['b',K.T[1]+'の角'],['f','先のふちの左右'],['r','根元のふちの左右']].map(([k,n])=>b('y'+k,n,BKEU.sym[k]?'左右対称：オン':'片方ずつ',BKEU.sym[k])).join('');
  const V=[...S].map(i=>re[i]),eq=V.length&&V.every(v=>Math.abs(v-V[0])<1e-6);
  h+='<div class="ahd">③ 丸みの大きさ（選んだ角 '+S.size+'か所）</div>'+SV('丸み',!V.length?'角を選ぶ':eq?mm(V[0]):'ばらばら')+BKEST.map(v=>b('v'+v,v?(v<1?v*100+'cm':v+'m'):'なし',null,eq&&V[0]===v)).join('')+br+b('d-0.05','－ 小さく','5cm')+b('d-0.01','－ 小さく','1cm')+b('d0.01','＋ 大きく','1cm')+b('d0.05','＋ 大きく','5cm')+b('x0','↺ 全部の角を元に');return h;}
{const _h=bkDeformHtml;bkDeformHtml=function(B){const h=_h.apply(this,arguments);if(B.s!=='box')return h.replace('>角の丸み<','>形の角をまとめて丸める<');
  const i=h.indexOf('<div class="ahd">角の丸み'),j=h.indexOf('<button class="it" data-sx="df:reset');return i<0||j<0?h:h.slice(0,i)+h.slice(j);};}   // 四角い箱では、前の「角の丸み」はこの画面の「4つの角」にまとめた
{const _h=selWinHtml;selWinHtml=function(){const h=_h.apply(this,arguments),B=selbB(),i=B?h.indexOf('<div class="ahd">大きさ</div>'):-1;return i<0?h:h.slice(0,i)+bkeHtml(B)+h.slice(i);};}   // 形のすぐ次に出す
{const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-be]').forEach(b=>b.onclick=e=>{e.stopPropagation();const B=selbB();if(!B)return;const k=b.dataset.be,c=k[0],x=k.slice(1),K=bkeLab(B),G=(g,f)=>Object.keys(K.P).map(Number).filter(i=>(g===0?i<4:g===1?i>3&&i<8:g===2?i>7:g===3?i<8:true)&&(!f||f(K.P[i])));
    if(c==='s'){const i=+x,S=bkeSel(B),m=BKEU.sym[K.sk(i)]?K.mate(i):i;if(S.has(i)){BKEU.sel.delete(i);BKEU.sel.delete(m);}else BKEU.sel.add(i);selWinRender();return;}
    if(c==='c'){BKEU.sel=new Set(x==='t'?G(0,p=>p[1]>0):x==='b'?G(0,p=>p[1]<0):x==='l'?G(0,p=>p[0]<0):x==='r'?G(0,p=>p[0]>0):x==='4'?G(0):x==='f'?G(1):x==='k'?G(2):x==='v'?G(3):x==='a'?G(4):[]);if(x==='l'||x==='r')BKEU.sym.t=BKEU.sym.b=false;selWinRender();return;}
    if(c==='y'){const S=bkeSel(B);if(BKEU.sym[x])for(const i of S)if(K.sk(i)===x)BKEU.sel.add(i);BKEU.sym[x]=!BKEU.sym[x];selWinRender();return;}
    const S=bkeSel(B);if(c!=='x'&&!S.size){toast('先に、丸める角を選んでください');return;}
    selbEdit(B=>{let a=Array.isArray(B.re)?B.re.slice():Array(12).fill(0);if(B.s==='box'&&B.rr){for(let i=0;i<4;i++)a[i]=Math.max(a[i],B.rr);delete B.rr;}if(c==='x')a=[];else for(const i of S)a[i]=r3(clamp(c==='v'?+x:a[i]+ +x,0,8));if(a.some(v=>v>0))B.re=a;else delete B.re;});showSel();});return r;};}
{const _d=bkDeform;bkDeform=function(B,p){const r=_d.apply(this,arguments);if(p==='reset')delete B.re;return r;};}
{const _v=vehUiReset;vehUiReset=function(){BKEU={sel:new Set([2,3]),sym:{t:true,b:true,f:true,r:true}};return _v.apply(this,arguments);};}
