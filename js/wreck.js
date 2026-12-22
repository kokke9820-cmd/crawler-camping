/* ================= 小さなかけら8種類と、小さな残骸の作り直し（作者の指示 2026-12-22） =================
   板1枚・箱・つるつるの管に見えていた物を、何の残りか分かる形にする。ruins.js の RKJ・RKW から使う（ruins.js より前に読む） */
const WKX=[1,0,0],WKY=[0,1,0],WKZ=[0,0,1];
// 吹きだまりの砂（片側に寄る）
function wkDrift(K,x,z,rx,rz,h){K.mound(x,z,rx,rz,h,'#c49a68','#d4ae7c',{n:14,m:4,pow:1.4});}
// 三角に組んだ鉄骨の塔。L＝長さ、w＝太さ、t0・t1＝先の細り、miss＝抜けた斜めの骨
function wkTruss(K,L,w,t1,c,miss){const n=Math.round(L/(w*0.95)),P=(i,k)=>{const t=i/n,q=w/2*(1-(1-t1)*t);return[(k&1?1:-1)*q,t*L,(k&2?1:-1)*q];},E=[[0,1],[1,3],[3,2],[2,0]];for(let k=0;k<4;k++)K.bar(P(0,k),P(n,k),w*0.11,w*0.11,RKmul(c,1.05));
  for(let i=0;i<=n;i++)for(const[a,b]of E){if(K.R()>miss*0.6)K.bar(P(i,a),P(i,b),w*0.065,w*0.065,RKmul(c,K.rr(0.8,1.05)));if(i<n&&K.R()>miss)K.bar(P(i,i%2?a:b),P(i+1,i%2?b:a),w*0.055,w*0.055,RKmul(c,K.rr(0.7,1)));if(i<n&&K.R()<0.3)K.box(P(i,a),WKX,WKY,WKZ,w*0.09,w*0.09,w*0.09,RKmul(c,0.7));}}
// 切り石を互いちがいに積んだ壁。top(t)＝高さ
function wkStone(K,x0,z0,x1,z1,th,top,bh,cs){const D=Math.hypot(x1-x0,z1-z0),X=[(x1-x0)/D,0,(z1-z0)/D],N=[-X[2],0,X[0]],bw=bh*2;for(let j=-1;j*bh<Math.max(top(0),top(0.5),top(1));j++){let u=(j%2)*bw*0.5-K.rr(0,0.3);while(u<D){const w=Math.min(bw*K.rr(0.75,1.2),D-u+0.2),t=clamp((u+w/2)/D,0,1),y=(j+0.5)*bh;if(w>0.2&&y<top(t)*(0.9+0.22*rkn(u*0.8,j,4081))){const o=K.rr(-0.05,0.07),d=[x0+X[0]*(u+w/2)+N[0]*o,y,z0+X[2]*(u+w/2)+N[2]*o];K.box(d,X,WKY,N,w/2-0.035,bh/2-0.03,th/2*K.rr(0.93,1.04),RKmul(K.pick(cs),K.rr(0.86,1.1)));}u+=w;}}}
// 曲がった外板：骨・縦の細い骨・鋲・めくれた端
function wkHull(K,L,r,a0,a1,c,o){o=o||{};const M=8,N=Math.max(3,Math.round(L/1.3)),P=(x,a,k)=>[x,Math.sin(a)*r*(k||1),Math.cos(a)*r*(k||1)],A=j=>a0+(a1-a0)*j/M,ctr=[0,0,0];const lim=i=>i===N-1?M-1-Math.floor(K.R()*3):M-(K.R()<0.25?1:0);
  for(let i=0;i<N;i++){const x0=-L/2+L*i/N,x1=x0+L/N,m=lim(i);for(let j=0;j<M;j++){const g=j>=m;if(g||(o.hole&&K.R()<o.hole))continue;const cc=RKmul(RKmix(c,'#7a4630',clamp(rkn(i*0.8,j*0.7,4083)*1.4-0.5,0,0.75)),K.rr(0.9,1.08)),up=j===m-1&&K.R()<0.6?1+K.rr(0.03,0.12):1;const q=[P(x0,A(j)),P(x1-0.03,A(j)),P(x1-0.03,A(j+1),up),P(x0,A(j+1),up)];K.face(q,cc,ctr);K.face(q.map(v=>[v[0],v[1]*0.975,v[2]*0.975]),RKmul('#4a3c34',K.rr(0.8,1.1)),[0,q[0][1]*3,q[0][2]*3]);
      for(let e=0;e<3;e++)K.box(P(x0+0.08,A(j+e/3),1.012),WKX,[0,Math.sin(A(j)),Math.cos(A(j))],[0,Math.cos(A(j)),-Math.sin(A(j))],0.035,0.02,0.035,RKmul(c,1.3));}
    }
  for(let i=0;i<=N;i++){const x=-L/2+L*i/N;for(let j=0;j<M;j++)if(j<M-1||K.R()<0.6)K.bar(P(x,A(j),0.93),P(x,A(j+1),0.93),0.16,0.24,RKmul('#5c4c40',K.rr(0.85,1.1)));}for(let j=1;j<M;j+=2)K.bar(P(-L/2,A(j),0.945),P(L/2+K.rr(-0.6,0.6),A(j),0.945),0.1,0.12,'#54453a');}
// 口輪とボルトの付いた管
function wkPipe(K,p,q,r,c,o){o=o||{};const D=norm(RKsub(q,p)),L=Math.hypot(...RKsub(q,p)),m=Math.max(4,Math.round(L/1.2));K.tube([p,q],r,14,m,(t,k)=>RKmix(c,'#6e3e2a',clamp(rkn(t*L*0.6,k*4,4085)*1.5-0.55,0,0.8)),{cap:'#120e0c'});const S=norm(RKcrs(D,Math.abs(D[1])>0.9?WKX:WKY)),N=RKcrs(S,D);
  for(const t of o.fl||[0,0.5,1]){const c0=RKadd(p,D,L*t);K.tube([RKadd(c0,D,-0.09),RKadd(c0,D,0.09)],r*1.28,14,1,RKmul(c,0.72),{cap:t>0&&t<1?null:RKmul(c,0.6)});for(let i=0;i<8;i++){const a=i*0.785;K.box(RKadd(RKadd(c0,S,Math.cos(a)*r*1.15),N,Math.sin(a)*r*1.15),D,S,N,0.16,0.045*r+0.03,0.045*r+0.03,'#2e2622');}}
  for(const e of[0,1]){const c0=RKadd(p,D,e?L+0.1:-0.1);K.tube([c0,RKadd(c0,D,e?0.012:-0.012)],r*0.86,14,1,'#120e0c',{cap:'#120e0c'});}}
// なまこ板：波の付いた薄い鉄板。o＝角の場所、u・v＝2つの辺
function wkSheet(K,o,u,v,c,n){n=n||12;const W=norm(RKcrs(u,v)),a=Math.hypot(...u)*0.018+0.03;for(let i=0;i<n;i++){const p=(k,e)=>RKadd(RKadd(RKadd(o,u,k/n),v,e),W,(k%2?a:-a)),q=[p(i,0),p(i+1,0),p(i+1,1),p(i,1)],cc=RKmul(RKmix(c,'#7a4630',clamp(rkn(i*0.5,c.length,4087)*1.3-0.4,0,0.7)),i%2?1.06:0.86),m=RKadd(RKadd(o,u,0.5),v,0.5);K.face(q,cc,RKadd(m,W,-9));K.face(q.map(p=>RKadd(p,W,-0.05)),RKmul(cc,0.7),RKadd(m,W,9));}}
// 窓の並ぶ壁の切れはし：柱・横木・割れたガラス。nx×ny
function wkGrid(K,nx,ny,w,h,c){for(let i=0;i<=nx;i++)K.bar([i*w-nx*w/2,0,0],[i*w-nx*w/2,ny*h+(i%2?0.2:K.rr(-0.5,0.7)),0],0.16,0.24,RKmul(c,K.rr(0.9,1.08)));for(let j=0;j<=ny;j++)K.bar([-nx*w/2,j*h,0],[nx*w/2+(j%2?0:K.rr(-0.4,0.5)),j*h,0],0.22,0.14,RKmul(c,0.86));
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=-nx*w/2+i*w,y=j*h,q=K.R(),pn=0.38*h,gc=RKmul(K.pick(['#6c8794','#86a0a8','#54707c']),K.rr(0.85,1.1));K.box([x+w/2,y+pn/2,0],WKX,WKY,WKZ,w/2-0.09,pn/2-0.06,0.05,RKmul(c,K.rr(1,1.2)));const G=(v)=>{const V=v.map(p=>[x+0.08+p[0]*(w-0.16),y+pn+p[1]*(h-pn-0.06),0]);K.face(V.map(p=>[p[0],p[1],0.02]),gc,[x+w/2,y,-9]);K.face(V.map(p=>[p[0],p[1],-0.02]),RKmul(gc,0.7),[x+w/2,y,9]);};
    if(q<0.3)G([[0,0],[1,0],[1,1],[0,1]]);else if(q<0.55){G([[0,0],[0.55,0],[0.2,0.5],[0,0.85]]);G([[0.7,0],[1,0],[1,0.6]]);}else if(q<0.7)G([[0,1],[0.6,1],[0.35,0.7],[0,0.55]]);}}
const WKR=['#cfc4aa','#b5a88e','#8f8470','#a49880'];
/* ---- 荒野に散らばる小さなかけら ---- */
const WKJ=[
 // 0 落ちた床：割れた2枚の板と、突き出た鉄筋・下の梁
 K=>{for(const[x,z,an,ti,ro,l,w]of[[-1.4,0,0.1,0.2,0.1,2.9,2.7],[3.2,0.5,0.5,-0.28,-0.12,1.9,2.2]])K.obj(()=>{for(let i=0;i<4;i++){const a=-l+i*l/2,e=K.rr(-0.4,0.25);K.box([a+l/4,0,e/2],WKX,WKY,WKZ,l/4+0.01,0.24,w+e/2,RKmul('#bdb4a0',K.rr(0.92,1.05)),RKmul('#cfc6b0',K.rr(0.92,1.05)));}for(const q of[-w*0.55,w*0.55])K.box([0,-0.46,q],WKX,WKY,WKZ,l*0.94,0.26,0.24,'#a49a86');for(let i=0;i<8;i++){const z=-w*0.85+i*w*0.24;K.tube([[l-0.1,0.05,z],[l+0.5,0.08,z],[l+K.rr(0.7,1.3),K.rr(-0.5,0.6),z+K.rr(-0.3,0.3)]],0.045,5,4,'#7a4630');}},x,0.95,z,an,ti,ro);K.rubS(0.8,0.6,2.6);K.litter(8,()=>K.ring(-5,5,-4,4),{cols:WKR,s:0.7});},
 // 1 船の外板のかけら：骨と鋲、片側が砂に埋まる
 K=>{const c=K.pick(['#a05048','#7f8a72','#b0a88c']);K.obj(()=>wkHull(K,7.6,4.2,0.1,1.75,c,{hole:0.05}),0,-1.1,-1.6,0.1,0.06,0.12);wkDrift(K,-1,-1.8,4.4,2,0.9);K.rubS(3.6,1.6,1.7);K.litter(7,()=>K.ring(-5,5,-3,4),{cols:[c,'#5c4c40','#8f8470'],s:0.6});},
 // 2 太い管：口輪・ボルト・外れた1本
 K=>{const c=K.pick(['#8a8478','#7c8a86','#a08a68']);wkPipe(K,[-4.6,1.2,-0.4],[2.6,1.5,0.1],1.25,c,{fl:[0,0.52,1]});wkPipe(K,[3.6,1.05,2.6],[5.6,1.35,-1.2],1.2,c,{fl:[1]});for(const x of[-3,0.6])K.box([x,0.1,-0.2],WKX,WKY,WKZ,0.35,0.34,1.5,'#8f8470');wkDrift(K,-2.4,-1.7,3.4,1.2,0.7);K.litter(8,()=>K.ring(-5,6,-3,4),{cols:['#7a4630','#8f8470'],s:0.55});},
 // 3 建物の角
 K=>{K.obj(()=>K.bld(8,6,2,{col:'#cfc3a8',dmg:0.6,fh:3,bay:2.7}),0,-0.8,0,0.2,0.1,-0.12);K.rubS(4,3,3.4);wkDrift(K,-3.4,-3,3.4,2,1);},
 // 4 つぶれた小屋：なまこ板の屋根・折れた柱・板
 K=>{const w='#9a7a52';for(const[x,z,h,l]of[[-2.6,-1.8,2.7,0.2],[-2.6,1.8,2.2,-0.3],[2.4,1.9,1.1,0.5]])K.bar([x,-0.6,z],[x+l,h,z+l*0.4],0.24,0.24,RKmul(w,0.8));K.bar([-2.5,2.6,-2],[-2.8,2.1,2],0.2,0.22,w);wkSheet(K,[-3,2.75,-2.3],[0,-0.45,4.6],[3.3,-1.7,0.2],'#8c9088',14);wkSheet(K,[0.4,0.95,-2],[0.3,-0.3,3.6],[2.9,-0.75,0.4],'#a07050',12);wkSheet(K,[1.6,0.35,2.4],[2.2,0.1,0.8],[-0.6,0.12,1.7],'#7c8480',10);for(let i=0;i<9;i++)K.bar([-2.7,0.15+i*0.24,-1.7+K.rr(-0.1,0.1)],[-2.7+K.rr(-0.05,0.05),0.15+i*0.24,K.rr(-0.4,1.6)],0.06,0.2,RKmul(w,K.rr(0.75,1.1)));for(let i=0;i<14;i++){const a=K.R()*6.28,p=[K.rr(-2.5,3.5),K.rr(0.1,0.6),K.rr(-2.4,2.6)],l=K.rr(0.8,1.7);K.bar(p,[p[0]+Math.cos(a)*l,p[1]+K.rr(-0.1,0.5),p[2]+Math.sin(a)*l],0.2,0.06,RKmul(w,K.rr(0.7,1.15)));}K.tube([[3.4,0,-1.6],[3.4,0.9,-1.5]],0.33,11,4,'#5a6a5c',{rib:0.07});},
 // 5 くずれた石積み
 K=>{const cs=['#b0a988','#9c9676','#c0b898','#8a866c'];wkStone(K,-4.6,-0.2,3.8,0.6,1.1,t=>4.4-3.9*t+Math.sin(t*9)*0.35,0.62,cs);wkStone(K,-4.4,0.2,-3.7,3.2,1,t=>2.9-2.6*t,0.62,cs);K.heap(3.4,1.6,3,2.4,1.1,26,{b0:'#8a7256',b1:'#7a6248',cols:cs,bars:0,s:0.36});wkDrift(K,-1,-1.6,3.8,1.4,0.9);},
 // 6 倒れかけた鉄塔の根元
 K=>{K.obj(()=>wkTruss(K,8.5,2,0.6,'#77604e',0.22),-1,-0.6,0,0.4,0.14,0.2);K.obj(()=>wkTruss(K,5,1.3,0.7,'#6e5848',0.3),1.8,0.6,1.5,0.7,-1.42,0.1);K.box([-1,0,0],WKX,WKY,WKZ,1.7,0.35,1.7,'#a49a86','#b5ab96');K.rubS(0.4,0.6,1.8);K.litter(7,()=>K.ring(-4,6,-3,4),{cols:['#6e5848','#8f8470'],s:0.6});},
 // 7 ビルの窓の切れはし
 K=>{K.obj(()=>wkGrid(K,4,2,1.75,2.4,'#6c747a'),-0.5,-0.3,0,0.25,0.1,-0.5);K.obj(()=>wkGrid(K,2,1,1.7,2.3,'#6c747a'),2.6,0.35,2.6,0.9,0,1.42);wkDrift(K,-1.6,-1.2,3.2,1.4,0.7);K.rubS(2.6,0.6,1.7);K.litter(12,()=>K.ring(-4,5,-2,5),{cols:['#86a0a8','#6c747a','#8f8470'],s:0.45});}];
/* ---- 小さな残骸の作り直し（広さは半径およそ15m。当たる所は前と同じ） ---- */
const WKW={
 // 配管の束：台から外れて地に落ちた。口輪・受けの台・折れ口
 roots:K=>{const cs=['#98938a','#8f5a44','#7d8a84','#a08a62'];for(let i=0;i<4;i++){const z=(i-1.5)*2.7,c=cs[i],y=3.4+K.rr(-0.2,0.5),x=K.rr(-1,1.5);wkPipe(K,[-12,y+0.5,z],[-3+x,y-0.2,z*1.02],1.1,c,{fl:[0.33,0.66,1]});
    if(i!==2)wkPipe(K,[-1.8+x,y-0.6,z*1.05],[8+K.rr(0,2),0.9,z*1.25+K.rr(-1,1)],1.08,c,{fl:[0,0.5,1]});else{wkPipe(K,[0,1,z+0.4],[7,1.15,z+2],1.08,c,{fl:[0,1]});}
    K.tube([[-12,y+0.5,z],[-13.6,y+0.4,z],[-14.6,y-0.8,z],[-14.6,-1,z]],1.1,14,8,c,{cap:'#120e0c'});K.tube([[-14.6,0.3,z],[-14.6,0.5,z]],1.5,14,1,RKmul(c,0.7));}
  for(const x of[-10.5,-5]){for(const z of[-5.4,5.4]){K.bar([x,-0.6,z],[x,3,z*0.98],0.42,0.42,'#6a5446');K.box([x,0,z],WKX,WKY,WKZ,0.8,0.3,0.8,'#a49a86');}K.bar([x,2.5,-5.9],[x,2.5,5.9],0.5,0.44,'#6a5446');K.bar([x,0.3,-5.3],[x,2.3,5.3],0.2,0.2,'#5c4a3e');}K.bar([4,-0.4,-5.4],[5.6,1.9,-6.4],0.4,0.4,'#6a5446');
  wkDrift(K,3,-4.6,6,2.4,1.3);wkDrift(K,-8,6.4,5,2,1);K.rubS(9,3,3);K.litter(14,()=>K.ring(-12,14,-9,9),{cols:['#7a4630','#8f8470','#6a5446'],s:0.8});K.col(-4,0,6,7);K.col(4,0,5,4);},
 // 倒れた塔：床の板と柱が見える折れ口、窓の列、砂に埋まった根元
 panel:K=>{const L=24,w=3.4,n=9;K.obj(()=>{for(let i=0;i<=n;i++){const x=-L/2+L*i/n;K.box([x,0,0],WKX,WKY,WKZ,0.16,w*0.97,w*0.97,'#8c8474','#9a917f');}K.box([0,0,0],WKX,WKY,WKZ,L/2-1.5,w*0.3,w*0.3,'#5a5650');for(const a of[-1,1])for(const b of[-1,1])K.bar([-L/2,a*w,b*w],[L/2+K.rr(0,1.4),a*w,b*w],0.42,0.42,'#7c8286');
   for(let i=0;i<n;i++)for(let s=0;s<4;s++)for(let k=0;k<3;k++){const x=-L/2+L*(i+0.5)/n,o=(k-1)*w*0.66,u=s%2?[0,0,1]:[0,1,0],N=s<2?1:-1,out=s%2?[0,N,0]:[0,0,N],at=(e,q,d)=>[x+e,u[1]*(o+q)+out[1]*(w+d),u[2]*(o+q)+out[2]*(w+d)],hl=L/n/2,hw=w*0.33;if(K.R()<0.13+(i>6?0.4:0))continue;const c=RKmul(K.pick(['#73879a','#8696a2','#62747f']),K.rr(0.86,1.1)),sg=[-1,1];
     for(const e of sg)K.box(at(e*(hl-0.24),0,0.06),WKX,u,out,0.2,hw-0.03,0.13,c);for(const q of sg)K.box(at(0,q*(hw-0.18),0.06),WKX,u,out,hl-0.44,0.16,0.13,RKmul(c,0.93));const g=K.R();if(g<0.62)K.box(at(0,0,-0.12),WKX,u,out,hl-0.44,hw-0.34,0.03,g<0.3?'#8fa9b0':'#3c4a52');else if(g<0.8)K.bar(at(-hl*0.6,-hw*0.5,0),at(hl*0.6,hw*0.5,0.1),0.1,0.1,'#4a4038');}
   for(let i=0;i<26;i++){const p=[L/2-K.rr(0,1),K.rr(-w,w),K.rr(-w,w)];K.tube([p,RKadd(p,[K.rr(0.6,1.4),K.rr(-0.2,0.2),0]),RKadd(p,[K.rr(1.2,2.8),K.rr(-1.6,0.6),K.rr(-0.8,0.8)])],0.06,5,4,'#7a4630');}},0,2.3,0,0.1,0.05,0.2);
  wkDrift(K,-10,-1,6,6.4,2.6);wkDrift(K,0,-5,9,2.4,1.5);K.rubS(12,0,4.4);K.rubS(5,5,2.6);K.litter(16,()=>K.ring(-8,17,-8,9),{cols:['#73879a','#8fa9b0','#8c8474'],s:0.8});K.colLine([-11,0],[11,0],4,7,4);},
 // くずれた城壁：切り石、控え壁、矢をいる窓、くずれた石の山
 wall:K=>{const cs=['#b0a988','#9c9676','#bdb594','#87836a'];wkStone(K,-14.5,-3.2,-4.5,-0.4,2.2,t=>8.4-1.4*t+Math.sin(t*11)*0.5,0.95,cs);wkStone(K,-4.8,-0.4,6.4,-0.8,2.2,t=>7.2-6.2*t*t+Math.sin(t*13)*0.6,0.95,cs);wkStone(K,9,-2,15,-5,2,t=>3.6-2.6*t,0.95,cs);
  for(const[x,z]of[[-11,0.4],[-5.6,2]])for(let j=0;j<6;j++)K.box([x,-0.3+j*0.95,z-0.12*j],[0.96,0,0.27],WKY,[-0.27,0,0.96],1-0.04*j,0.45,1.3-0.17*j,RKmul(K.pick(cs),K.rr(0.88,1.08)));for(const[x,z]of[[-8.2,-0.25],[-12.4,-1.4]]){K.box([x,4.2,z],[0.96,0,0.27],WKY,[-0.27,0,0.96],0.26,1.1,0.12,'#17120f');K.box([x,5.45,z+0.04],[0.96,0,0.27],WKY,[-0.27,0,0.96],0.7,0.18,0.18,'#c4bc9c');}
  K.heap(7,2.2,5,4,2,60,{b0:'#8a7256',b1:'#7a6248',cols:cs,bars:0.04,s:0.5,len:3});K.heap(-9,4.2,4,2.2,0.9,20,{base:0,cols:cs,bars:0,s:0.42});wkDrift(K,-8,-5,7,2.6,1.9);wkDrift(K,2,-3,5,2,1);K.colLine([-14,-3],[5,-1],3,7,5);K.col(12,-3,2.6,3);},
 // 折れた鉄塔：立ち残った3本と、横に倒れた先
 spikes:K=>{K.obj(()=>wkTruss(K,21,4.2,0.5,'#74604f',0.16),-2.5,-0.8,0,0.2,0.05,0.04);K.obj(()=>wkTruss(K,12,2.6,0.55,'#6a5646',0.24),4.6,-0.8,-2.6,0.7,-0.1,-0.09);K.obj(()=>wkTruss(K,13,3,0.5,'#7a6452',0.3),2.4,1.2,5.4,0.35,-1.45,0.05);
  for(const[x,z,r]of[[-2.5,0,2.9],[4.6,-2.6,1.9]])K.box([x,0.1,z],WKX,WKY,WKZ,r,0.5,r,'#a49a86','#b5ab96');for(let i=0;i<5;i++){const p=[-2.5+K.rr(-1.4,1.4),K.rr(7,17),K.rr(-1.4,1.4)];K.tube([p,RKadd(p,[K.rr(1,3),-K.rr(2,5),K.rr(-1,1)]),[p[0]+K.rr(3,7),0,p[2]+K.rr(-4,4)]],0.07,5,9,'#2a2420');}K.box([-2.4,12.4,0],WKX,WKY,WKZ,2.1,0.12,2.1,'#6a5646');K.rubS(0,1,4);K.rubS(8,4,3);wkDrift(K,-5,-3,5,2.6,1.3);K.col(0,0,7.5,18);},
 // 船の肋骨：背骨の上に並ぶ骨、縦の細い骨、残った外板
 ribs:K=>{const c=K.pick(['#a05048','#7f8a72','#b0a88c']);K.bar([-14.5,0.2,0],[14.5,0.5,0],1.3,1,'#4a4038');for(const z of[-0.9,0.9])K.bar([-14,0.75,z],[14,1,z],0.24,0.3,'#5c4c40');const N=9,rr=i=>5.4+Math.sin(i*0.42)*1.7,A=j=>-0.12+j/12*3.38,P=(i,j,k)=>[-13+i*3.2,Math.sin(A(j))*rr(i)*(k||1)+0.3,Math.cos(A(j))*rr(i)*(k||1)],T=[],B=[];for(let i=0;i<N;i++){T.push(K.R()<0.45?12:7+Math.floor(K.R()*4));B.push(0);}
  for(let i=0;i<N;i++)for(let j=0;j<T[i];j++){const q=RKmul('#665448',K.rr(0.86,1.1));K.bar(P(i,j),P(i,j+1),0.3,0.62,q);K.bar(P(i,j,1.045),P(i,j+1,1.045),0.62,0.1,RKmul(q,1.12));}
  for(let i=0;i<N-1;i++)for(let j=0;j<Math.min(T[i],T[i+1]);j++){if(j%2===0)K.bar(P(i,j,1.02),P(i+1,j,1.02),0.16,0.2,'#54453a');const keep=j<3?0.8:j>8?0.55:0.24;if(K.R()<keep){const q=[P(i,j,1.06),P(i+1,j,1.06),P(i+1,j+1,1.06),P(i,j+1,1.06)],cc=RKmul(RKmix(c,'#7a4630',clamp(rkn(i*0.9,j*0.8,4089)*1.4-0.5,0,0.75)),K.rr(0.9,1.08));K.face(q,cc,[q[0][0],0,0]);K.face(q.map(v=>[v[0],v[1]*0.985,v[2]*0.985]),RKmul('#4a3c34',K.rr(0.85,1.1)),[q[0][0],q[0][1]*3+1,q[0][2]*3]);}}
  wkDrift(K,-6,-5.6,8,2.6,1.8);wkDrift(K,6,5.8,7,2.2,1.3);K.heap(0,0,11,3.6,1,34,{base:0,len:3,w:0.3,s:0.36,cols:[c,'#4a4038','#7a6a58']});K.colLine([-12,4.8],[12,5],2,6,5);K.colLine([-12,-4.8],[12,-5],2,6,5);}};
