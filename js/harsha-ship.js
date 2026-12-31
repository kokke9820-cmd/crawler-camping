/* ハルシャの宇宙船（作者の指示 2026-12-24「今の要素からさらにイラストを再現して徹底的にブラッシュアップする。色は青のまま」）
   手本の絵との違い（講評）：同じ大きさの板がタイルのように並ぶだけ・窓とハッチの大小がない・くびれの骨組みが裏側にしか見えない・推進器が宙に乗った筒で口がない・
   とげと砲身が細い棒・曲がった管が柱のよう・船の下が柱だけ・砂ぎわで板だけが破片のように飛び出す・面が木目のように見える。
   形の表（太さ・長さ・傾き・頭のドーム）は js/map.js の hshProf。場所は x＝船の軸（低い端が小さい。単位 m）、a＝真上が0の角度、o＝外板から外への距離。a が正の側が、絵で見えている側。
   面の素材は js/wall-gl.js の 9＝船の外板（板割り・すれ・雨だれ・砂）、10＝板割りのない鋼（管・角・筒）。
   T：harshaParts の中の道具（P＝部品の入れ物、c＝街、y＝街の床の高さ） */
function* hshShip(T){const{P,c,y,mul,mix,ad}=T,R=rng(20261224),L=HSH.L,RR=HSH.R,PI=Math.PI,rad=hshRad,rr=(a,b)=>a+(b-a)*R(),pick=A=>A[Math.floor(R()*A.length)];
  const G=[],EM=[],e3=HSH.e3,uh=[HSH.u[0],0,HSH.u[1]],UP=[0,1,0];
  const add=(p,q,k)=>[p[0]+q[0]*(k==null?1:k),p[1]+q[1]*(k==null?1:k),p[2]+q[2]*(k==null?1:k)],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],crs=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],lin=(...A)=>{let o=[0,0,0];for(const[v,k]of A)o=add(o,v,k);return o;};
  // 頭のドーム（x>1454）では、面の向きと外への距離を、丸みにそわせる
  const DM=1454,sl=x=>x>DM&&x<L?clamp((rad(Math.min(L,x+1.5))-rad(x-1.5))/(Math.min(L,x+1.5)-x+1.5),-9,0):0,cs=x=>1/Math.hypot(1,sl(x)),AX=x=>hshW(x,0,0),IX=x=>AX(x>DM?x-70:x);
  const N0=(x,a)=>norm(sub(hshW(x,Math.cos(a)*9,Math.sin(a)*9),AX(x))),T0=x=>norm(sub(AX(x+2),AX(x-2))),NN=(x,a)=>{const n=N0(x,a),k=sl(x);return k?norm(add(n,T0(x),-k)):n;},TT=(x,a)=>{const t=T0(x),k=sl(x);return k&&a!=null?norm(add(t,N0(x,a),k)):t;};
  const S=(x,a,o)=>{const r=rad(x)+(x>DM?0:o||0),p=hshW(x,Math.cos(a)*r,Math.sin(a)*r);return x>DM&&o?add(p,NN(x,a),o):p;};
  const gy=p=>groundH(p[0],p[2]),low=(x,a,o)=>{if(x>520)return false;const p=S(x,a,o||0);return!hshIn(p[0],p[2],-70)&&p[1]<gy(p)+3;}; // 砂にうまる所か
  // 色：低い端は砂に焼けた灰青、真ん中は濃い青、上は明るい青（青は作者の指示）
  const gradC=(x,a)=>{let k=mix('#5a86c6','#4f8bd8',smooth01((x-150)/420));k=mix(k,'#7db4f0',smooth01((x-880)/420));return mul(k,0.80+0.26*(0.5+0.5*Math.cos(a-0.35)));};
  const LITE=[222,234,242],IRON=['#2c333c','#363e48','#262b33','#414a54'],STEEL=['#5d6f82','#6d8094','#4f6072','#7d8fa0'],COP=['#6e5344','#7b5f4c','#5f4a40'],BONE='#d6dcde';
  // 面を1枚：V＝[x,a,o] の並び。m＝素材
  const U=a=>a*80+256;
  const pf=(V,col,m,sm)=>{const xm=V.reduce((s,v)=>s+v[0],0)/V.length,o=[WLM,WLU,WLN];WLM=m||0;WLU=m?V.map(v=>U(v[1])):null;WLN=sm?V.map(v=>NN(v[0],v[1])):null;const f=polyFace(V.map(v=>S(...v)),col,IX(xm));[WLM,WLU,WLN]=o;return f;};
  const q=(V,col,m,sm)=>{G.push(pf(V,col,m==null?9:m,sm));};
  const w3=(v,col,ref,m,n)=>{const o=[WLM,WLU,WLN];WLM=m==null?10:m;WLU=WLM?v.map(()=>64):null;WLN=n||null;G.push(polyFace(v,col,ref));[WLM,WLU,WLN]=o;};
  const glow=(p,s,col)=>EM.push(boxPart(p[0]-s,p[1]-s*0.8,p[2]-s,p[0]+s,p[1]+s*0.8,p[2]+s,col||'#ffcf70').faces);
  const bar=function*(p,z,w,col){const o=WLM;WLM=0;yield;for(const f of beamPart(p,z,w,typeof col==='string'?col:'#333b45').faces){f.pm=10;f.pu=f.v.map(()=>64);G.push(f);}WLM=o;};
  // 向きのある箱：p＝中心、X・Y・Z＝半分の大きさのベクトル
  const obx=(p,X,Y,Z,col,m)=>{const A=[X,Y,Z];for(let i=0;i<3;i++)for(const s of[1,-1]){const u=A[(i+1)%3],v=A[(i+2)%3],k=add(p,A[i],s);w3([[1,1],[1,-1],[-1,-1],[-1,1]].map(([e,g])=>add(add(k,u,e),v,g)),mul(col,i===1?(s>0?1.12:0.7):0.95),p,m);}};
  // 表面に立つ箱（x方向の長さ w、周の幅 d、高さ h）
  const base=(x,a,w,d,h,col,o)=>{const n=NN(x,a),t=TT(x,a),s=norm(crs(t,n));obx(S(x,a,(o||0)+h/2-1),lin([t,w/2]),lin([n,h/2+1]),lin([s,d/2]),col);};
  // 筒：pts をたどる。r は数か並び。つながり目でねじれない
  const tube=(pts,r,col,n,o)=>{o=o||{};n=n||12;let u=null;const RG=[],NR=[];for(let i=0;i<pts.length;i++){const t=norm(sub(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)]));if(!u)u=norm(crs(t,Math.abs(t[1])<0.9?UP:[1,0,0]));else u=norm(sub(u,lin([t,u[0]*t[0]+u[1]*t[1]+u[2]*t[2]])));const v=crs(t,u),k=Array.isArray(r)?r[i]:r,A=[],B=[];for(let j=0;j<n;j++){const g=j/n*PI*2,d=lin([u,Math.cos(g)],[v,Math.sin(g)]);B.push(d);A.push(add(pts[i],d,k));}RG.push(A);NR.push(B);}
    for(let i=0;i+1<pts.length;i++){const ref=lin([pts[i],.5],[pts[i+1],.5]),cc=Array.isArray(col)&&Array.isArray(col[0])||Array.isArray(col)&&typeof col[0]==='string'?col[i%col.length]:col;for(let j=0;j<n;j++){const k=(j+1)%n;w3([RG[i][j],RG[i+1][j],RG[i+1][k],RG[i][k]],cc,ref,o.m,o.flat?null:[NR[i][j],NR[i+1][j],NR[i+1][k],NR[i][k]]);}}
    if(o.cap)for(const[i,s]of[[0,1],[pts.length-1,-1]])w3(RG[i].slice(),o.capc||mul(cc0(col),0.8),add(pts[i],sub(pts[i+s]||pts[i],pts[i]),1));return RG;};
  const cc0=c=>Array.isArray(c)&&(Array.isArray(c[0])||typeof c[0]==='string')?c[0]:c;
  const coll=(p,d,r,w,col,n)=>tube([add(p,d,-w/2),add(p,d,w/2)],r,col,n||12,{cap:1}); // 継ぎ手のつば
  // なめらかな曲線の上の点
  const curve=function*(K,n){const o=[];for(let i=0;i+1<K.length;i++){const a=K[Math.max(0,i-1)],b=K[i],c2=K[i+1],d=K[Math.min(K.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1,2].map(e=>0.5*(2*b[e]+(c2[e]-a[e])*t+(2*a[e]-5*b[e]+4*c2[e]-d[e])*t2+(3*b[e]-a[e]-3*c2[e]+d[e])*t3)));}}o.push(K[K.length-1]);return o;};
  // 突起（作者の指示 2026-12-25「鋭利な角ではなく、イラストのような細い方形のアンテナやスタビライザーのようなパーツに」）：断面は四角、先は平ら。とがらせない
  // prism＝四角い断面の棒や板。W＝幅（ax の向き）、H＝厚み。角を落とす量 ch（幅に対する割合）
  const prism=(pts,W,H,ax,col,ch)=>{const RG=pts.map((p,i)=>{const t=norm(sub(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)])),k=ax[0]*t[0]+ax[1]*t[1]+ax[2]*t[2],u=norm(sub(ax,lin([t,k]))),v=crs(t,u),w=(Array.isArray(W)?W[i]:W)/2,h=(Array.isArray(H)?H[i]:H)/2,c=(ch||0)*Math.min(w,h)*2;
      return (c?[[w,h-c],[w-c,h],[c-w,h],[-w,h-c],[-w,c-h],[c-w,-h],[w-c,-h],[w,c-h]]:[[w,h],[-w,h],[-w,-h],[w,-h]]).map(([a,b])=>add(add(p,u,a),v,b));}),n=RG[0].length,cc=i=>Array.isArray(col)&&typeof col[0]!=='number'?col[i%col.length]:col;
    for(let i=0;i+1<pts.length;i++){const ref=lin([pts[i],.5],[pts[i+1],.5]);for(let j=0;j<n;j++){const k=(j+1)%n;w3([RG[i][j],RG[i+1][j],RG[i+1][k],RG[i][k]],mul(cc(i),n>4&&j%2===0?1.22:1),ref);}}
    for(const[i,e]of[[0,1],[pts.length-1,-1]])w3(RG[i].slice(),mul(cc(Math.max(0,i-1)),.8),pts[i+e]);};
  // 安定板：機械の台座から立つ、先細りの平たい板。根元のつば・板の継ぎ目・裏に添う黒い支え棒・先の留め金
  const fin=(x,a,dir,l,w0,w1,h0,c0,ax)=>{ax=ax||TT(x,a);const col=[c0[0]*.8,c0[1]*.93,c0[2]*1.08],d=norm(dir),g=norm(sub(ax,lin([d,ax[0]*d[0]+ax[1]*d[1]+ax[2]*d[2]]))),q=S(x,a,3),at=(k,o)=>add(add(q,d,k*l),g,o||0),W=k=>w0+(w1-w0)*k,H=k=>h0*(1-.5*k),dk='#2b323b';
    base(x,a,w0*1.9,h0*3.4,2.6,mul(col,.62));base(x,a,w0*1.5,h0*2.5,6,'#3a4551');
    prism([at(-6/l),at(.12),at(.55),at(1)],[W(0),W(.12),W(.55),w1],[H(0),H(.12),H(.55),H(1)],ax,[mul(col,.8),col,mul(col,1.08)],.16);
    for(const[k,e,c]of[[.13,1.3,'#46525f'],[.42,.45,dk],[.7,.45,dk],[.955,1.25,'#46525f']])prism([at(k-e*1.1/l),at(k+e*1.1/l)],W(k)+(e>1?1.7:.5),H(k)+(e>1?1.7:.5),ax,c); // つばと継ぎ目
    prism([at(.2,W(.2)*.12),at(.38,W(.38)*.12)],W(.3)*.42,H(.3)+.7,ax,mul(col,.66)); // 点検のふた
    {const o=k=>-(W(k)/2+1.5);prism([at(-3/l,o(0)),at(.3,o(.3)),at(.78,o(.78))],[2.8,2.3,1.7],[h0*.62,h0*.55,h0*.4],ax,dk);for(const k of[.3,.74])prism([at(k-.7/l,o(k)*.5),at(k+.7/l,o(k)*.5)],W(k)*.6+3,H(k)*.7,ax,'#46525f');} // 支え棒と、板へつなぐ腕
    if(l>32)for(const e of[-1,1])prism([at(.97,e*w1*.3),at(1+(e>0?6.5:3.6)/l,e*w1*.3)],1.1,1.1,ax,dk);}; // 先の二またの金具
  // 方形のアンテナ：四角い柱が2回細くなる。k＝先の形（0 箱、1 横棒3本、2 口の開いた枠）
  const mast=(x,a,dir,l,w,col,k)=>{const n=NN(x,a),ax=TT(x,a),d=norm(dir),q=S(x,a,2),at=t=>add(q,d,t*l),sd=norm(crs(d,ax)),dk='#2b323b';
    base(x,a,w*3.6,w*3,2,mul(gradC(x,a),.62));base(x,a,w*2.3,w*2,w*1.2+2,'#3a4551');
    prism([at(-4/l),at(.36)],w,w,ax,mul(col,.88),.14);prism([at(.36),at(.7)],w*.74,w*.74,ax,col);prism([at(.7),at(1)],w*.5,w*.5,ax,mul(col,1.1));
    for(const[t,s]of[[.36,1.3],[.7,1.02]])prism([at(t-.9/l),at(t+.9/l)],w*s,w*s,ax,'#46525f');
    if(k===1)for(const[t,s]of[[.8,3.2],[.89,2.5],[.97,1.8]])prism([add(at(t),sd,-w*s),add(at(t),sd,w*s)],w*.3,w*.3,ax,dk);
    else if(k===2){for(const e of[-1,1])prism([add(at(.98),ax,e*w*.42),add(at(1+w*1.7/l),ax,e*w*.42)],w*.26,w*.6,ax,dk);prism([at(.965),at(1)],w*1.12,w*.72,ax,dk);}
    else prism([at(.93),at(1.02)],w*.95,w*.95,ax,dk);};
  const out=(x,a,f,g)=>lin([NN(x,a),f],[TT(x,a),g]);

  /* ---- 穴と裂け目 ---- */
  // くびれの裂け目は船をななめに1周する。橋のように残った外板が3本（絵の、骨組みと管が見える帯）
  const nLo=a=>796+20*Math.sin(a)+9*Math.sin(3*a+1)+7*Math.sin(7*a+.6),nHi=a=>888+20*Math.sin(a)+9*Math.sin(4*a+2)+7*Math.sin(9*a);
  const HOLE=[[1328,2.0126,14,0.1473,1],[432,1.28,24,0.15],[655,0.42,20,0.13],[1118,-1.42,30,0.25],[575,-1.05,26,0.2],[250,0.52,16,0.1]];
  const brk=(x,a)=>{if(x>760&&x<930&&ad(a,PI)>0.35&&x>nLo(a)&&x<nHi(a)&&ad(a,0.18)>0.085&&ad(a,-1.75)>0.1&&ad(a,2.2)>0.12)return true;for(const h of HOLE){const u=(x-h[0])/h[2],v=ad(a,h[1])/h[3];if(h[4]?Math.abs(u)<1&&v<1:u*u*u*u+v*v*v*v<1)return true;}return false;};

  /* ---- 外板 ---- */
  yield;const N=64,dA=PI*2/N,xs=HSH.PROF.map(p=>p[0]);for(let x=-344;x<1450;x+=17)xs.push(x);for(let x=768;x<930;x+=8)xs.push(x);for(const h of HOLE)for(let x=h[0]-h[2];x<=h[0]+h[2];x+=h[2]/3)xs.push(x);
  xs.sort((a,b)=>a-b);const XS=[];for(const x of xs)if(x>=-360&&(!XS.length||x-XS[XS.length-1]>0.9))XS.push(x);if(XS[XS.length-1]<L)XS.push(L);
  const A0=j=>j*dA-PI,cell=(i,j)=>i>=0&&i+1<XS.length&&brk((XS[i]+XS[i+1])/2,A0(j)+dA/2);
  for(let i=0;i+1<XS.length;i++){const x0=XS[i],x1=XS[i+1],xm=(x0+x1)/2;for(let j=0;j<N;j++){yield;const a0=A0(j),a1=a0+dA,am=a0+dA/2;
      if(!cell(i,j)){const st=rad(x1)-rad(x0),sj=x0<DM&&Math.abs(st)>(x1-x0)*0.8;q(rad(x1)<0.4?[[x0,a0],[x1,a0],[x0,a1]]:[[x0,a0],[x1,a0],[x1,a1],[x0,a1]],mul(gradC(xm,am),sj?(x0>1290?.86:.6):x0>1296?.72:x0>0&&x0<1266&&(x0<738||x0>934)?.78:1),9,x0>DM||!sj&&Math.abs(st)<(x1-x0)*0.12);continue;}
      const IN=-21;q([[x0,a0,IN],[x1,a0,IN],[x1,a1,IN],[x0,a1,IN]],'#191b20',0); // 暗い奥
      for(const[o,V]of[[cell(i-1,j),[[x0,a0],[x0,a1]]],[cell(i+1,j),[[x1,a0],[x1,a1]]],[cell(i,(j+N-1)%N),[[x0,a0],[x1,a0]]],[cell(i,(j+1)%N),[[x0,a1],[x1,a1]]]])if(!o){const[p,z]=V,f=(k,h,col)=>w3([S(p[0],p[1],k),S(z[0],z[1],k),S(z[0],z[1],h),S(p[0],p[1],h)],col,S(2*(p[0]+z[0])/2-xm,p[1]+z[1]-am,(k+h)/2),0);f(0.6,-3.2,mul(gradC(xm,am),1.18));f(-3.2,IN,'#23262d');}}} // 板の厚みの明るい切り口と、その奥の壁
  // 穴の中の骨組み：輪のあばら、縦の梁、輪に巻く管、箱
  const arcs=function*(x,fn){let s=null;for(let j=0;j<=N;j++){yield;const a=A0(j),k=j<N&&brk(x,a+dA/2);if(k&&s==null)s=a;if(!k&&s!=null){fn(s-dA*0.6,a+dA*0.6);s=null;}}};
  const rib=(x,a0,a1,o0,o1,w,col)=>{const n=Math.max(2,Math.ceil((a1-a0)/0.12));for(let i=0;i<n;i++){const b0=a0+(a1-a0)*i/n,b1=a0+(a1-a0)*(i+1)/n,F=(V,k)=>w3(V.map(v=>S(...v)),mul(col,k),S(x,(b0+b1)/2,(o0+o1)/2-1));F([[x-w/2,b0,o1],[x+w/2,b0,o1],[x+w/2,b1,o1],[x-w/2,b1,o1]],1.1);for(const s of[-1,1])F([[x+s*w/2,b0,o0],[x+s*w/2,b1,o0],[x+s*w/2,b1,o1],[x+s*w/2,b0,o1]],0.7);}};
  for(let x=782,k=0;x<916;x+=9.5,k++)(yield*arcs(x,(a0,a1)=>{if(k%3===1)tube(Array.from({length:Math.max(3,Math.ceil((a1-a0)/0.13))},(_,i,n=Math.max(3,Math.ceil((a1-a0)/0.13)))=>S(x,a0+(a1-a0)*i/(n-1),-7)),4.1,pick([...COP,'#51606f']),7);else rib(x,a0,a1,-14,-3.4,2.6,pick(['#4b545f','#5a4a42','#3d454f']));}));
  for(let a=-2.7;a<2.75;a+=0.145){yield;let s=null;for(let x=772;x<=932;x+=8){const k=brk(x,a);if(k&&s==null)s=x;if(!k&&s!=null){(yield*bar(S(s-6,a,-9),S(x+2,a,-9),2.6,pick(['#39424d','#4a3d38','#46505c'])));if(R()<0.55){const w=a+0.07;(yield*bar(S(s-6,w,-12),S(x+2,w+rr(-.05,.05),-7),1.4,pick(COP)));}s=null;}}}
  for(let i=0;i<7;i++){yield;const a=2.0126-.118+i*.0393;tube([0,1,2,3,4,5,6].map(k=>S(1312+k*5.4,a,-13+9*Math.sin(k/6*PI))),1.9,i%3?'#5b4a40':'#7b5f4c',7);}
  for(const h of HOLE.slice(1)){for(let x=h[0]-h[2]+5;x<h[0]+h[2];x+=8)(yield*arcs(x,(a0,a1)=>{if(ad((a0+a1)/2,h[1])<h[3]+0.2)rib(x,a0,a1,-12,-2.6,2,'#48525e');}));const n=Math.round(h[3]*2/0.055);for(let i=1;i<n;i++){const a=h[1]-h[3]+h[3]*2*i/n;(yield*bar(S(h[0]-h[2]-3,a,-6),S(h[0]+h[2]+3,a,-6),i%3?1.3:2.2,i%4===1?pick(COP):'#3b444f'));}}
  for(let k=0;k<150;k++){yield;const h=k<95?null:HOLE[k%HOLE.length],a=h?h[1]+rr(-1,1)*h[3]*0.8:rr(-2.6,2.6),x=h?h[0]+rr(-1,1)*h[2]*0.8:rr(nLo(a)+4,nHi(a)-4);if(!brk(x,a)||!brk(x+4,a)||!brk(x-4,a))continue;base(x,a,rr(4,11),rr(4,12),rr(7,14),pick(IRON),-20.5);if(R()<0.16){glow(S(x,a,-5),0.9);}}
  // めくれた板と、垂れたケーブル
  for(let k=0;k<70;k++){const a=rr(-2.5,2.5),s=R()<0.5,x=s?nLo(a)-1:nHi(a)+1;if(brk(x,a)||!brk(x+(s?9:-9),a))continue;const w=rr(.02,.055),l=rr(5,13)*(s?1:-1),V=[[x,a-w,0.4],[x,a+w,0.4],[x+l,a+w*rr(.3,.9),rr(1,8)],[x+l*rr(.7,1.1),a-w*rr(.2,.9),rr(1,8)]];w3(V.map(v=>S(...v)),mul(gradC(x,a),rr(.8,1.15)),S(x,a,-30));w3(V.map(v=>S(v[0],v[1],v[2]-0.7)),'#3c4652',S(x,a,60));}
  for(let k=0;k<26;k++){yield;const a=rr(1.0,2.3)*(k%3?1:-1),p=S(nLo(a)+3,a,-6),z=S(nHi(a+rr(-.2,.2))-3,a,-6),d=rr(8,24),K=[];for(let i=0;i<=6;i++){const t=i/6,m=lin([p,1-t],[z,t]);m[1]-=Math.sin(t*PI)*d;K.push(m);}tube(K,0.8,'#1f242b',5);}

  /* ---- 置いた所の帳面：窓・ハッチ・管と板が重ならないように ---- */
  const OC=[],free=(x0,x1,a0,a1)=>{for(const o of OC)if(x0<o[1]&&x1>o[0]&&a0<o[3]&&a1>o[2])return false;return true;},hold=(x0,x1,a0,a1)=>OC.push([x0,x1,a0,a1]);
  const whole=(x0,x1,a0,a1)=>{for(let i=0;i<=3;i++)for(let j=0;j<=3;j++){const x=x0+(x1-x0)*i/3,a=a0+(a1-a0)*j/3;if(brk(x,a)||low(x,a,-6))return false;}const r0=rad(x0),rm=rad((x0+x1)/2);return x0>DM?sl(x1)>-1.6:Math.abs(rad(x1)-r0)<(x1-x0)*0.3&&Math.abs((r0+rad(x1))/2-rm)<2.2;};
  // 角の丸い形の輪かく（[x, a] の並び）
  const rrect=(x0,x1,a0,a1,cr,n)=>{const r=rad((x0+x1)/2),o=[];n=n||3;cr=Math.min(cr,(x1-x0)/2-.05,(a1-a0)*r/2-.05);for(const[k,cx,cv]of[[0,x1-cr,a1*r-cr],[1,x0+cr,a1*r-cr],[2,x0+cr,a0*r+cr],[3,x1-cr,a0*r+cr]])for(let i=0;i<=n;i++){const t=(k+i/n)*PI/2;o.push([cx+Math.cos(t)*cr,(cv+Math.sin(t)*cr)/r]);}return o;};
  const circ=(x,a,s,n)=>{const r=rad(x),o=[];for(let i=0;i<n;i++){const t=i/n*PI*2;o.push([x+Math.cos(t)*s*cs(x),a+Math.sin(t)*s/r]);}return o;};
  // 輪かく A（高さ h0）から B（高さ h1）への帯
  const band=(A,B,h0,h1,col,m)=>{const n=A.length;let cx=0,ca=0;for(const p of A){cx+=p[0]/n;ca+=p[1]/n;}for(let i=0;i<n;i++){const k=(i+1)%n,V=[[...A[i],h0],[...A[k],h0],[...B[k],h1],[...B[i],h1]].map(v=>S(...v));const o=h1<h0;/* 内へ落ちる壁は、内を向く */w3(V,typeof col==='function'?col(i):col,o?S(A[i][0]*2-cx,A[i][1]*2-ca,h0+3):S(cx,ca,Math.min(h0,h1)-4),m);}};
  const grow=(A,k)=>{let cx=0,ca=0;for(const p of A){cx+=p[0]/A.length;ca+=p[1]/A.length;}const r=rad(cx);return A.map(p=>{const u=p[0]-cx,v=(p[1]-ca)*r,l=Math.hypot(u,v)||1;return[cx+u*(1+k/l),ca+v*(1+k/l)/r];});};
  // 窓：盛り上がった枠、へこんだ暗いガラス
  const pane=(A,h,w,lit,col,x,a)=>{const O=grow(A,w),C=col||mul(gradC(x,a),1.12);band(O,grow(A,w*0.72),-.3,h,mul(C,0.72));band(grow(A,w*0.72),grow(A,w*0.1),h,h,C);band(grow(A,w*0.1),A,h,h*0.25,'#1a1f26',0);if(lit==='p'){w3(A.map(p=>S(p[0],p[1],h*.2)),'#0f141b',IX(x),0);const r=rad(x),X=A.map(p=>p[0]),V=A.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),a0=Math.min(...V),a1=Math.max(...V),cl=pick(['#8fa9bf','#a9bccb','#7f97ac']),g=1.5,n=R()<.5?2:1;for(let i=0;i<n;i++){const u0=x0+g+(x1-x0-2*g)*i/n+(i?.6:0),u1=x0+g+(x1-x0-2*g)*(i+1)/n-(i<n-1?.6:0),E=rrect(u0,u1,a0+g/r,a1-g/r,1.8,2);w3(E.map(p=>S(p[0],p[1],h*.3)),mul(cl,i?.72:1),IX(x),0);const H2=rrect(u0+.8,u0+(u1-u0)*.4,a0+(g+1)/r,a0+(a1-a0)*.55,1,1);w3(H2.map(p=>S(p[0],p[1],h*.34)),mul(cl,1.35),IX(x),0);}return;}
    w3(A.map(p=>S(p[0],p[1],h*0.25)),lit==='p'?pick(['#b9c9d6','#a7b9c9','#cdd8df']):lit?'#d99a4a':pick(['#10151c','#161d27','#0e1218']),IX(x),0);};
  const slot=(x,a,len,w,lit)=>{const r=rad(x),x0=x-len/2,x1=x+len/2,a0=a-w/2/r,a1=a+w/2/r,g=3/r;if(!free(x0-3,x1+3,a0-g,a1+g)||!whole(x0-3,x1+3,a0-g,a1+g))return false;hold(x0-3,x1+3,a0-g,a1+g);pane(rrect(x0,x1,a0,a1,w*0.42,3),1.7,1.9,lit,null,x,a);return true;};
  // 大きな丸窓：二重の枠とボルト
  const eye=function*(x,a,s,k){const r=rad(x),g=s*1.6;if(!free(x-g,x+g,a-g/r,a+g/r)||!whole(x-g,x+g,a-g/r,a+g/r))return false;hold(x-g,x+g,a-g/r,a+g/r);const n=s>8?18:12,C=(t)=>circ(x,a,s*t,n),cl=gradC(x,a);band(C(1.55),C(1.42),-.4,2.4,mul(cl,.66));band(C(1.42),C(1.12),2.4,2.6,k===1?LITE.map(v=>v*.86):mul(cl,1.12));band(C(1.12),C(1.0),2.6,.9,'#1b2129',0);
    if(k===1){band(C(1.0),C(.62),.9,1.2,mul(cl,.62));band(C(.62),C(.5),1.2,2.3,LITE.map(v=>v*.8));w3(C(.5).map(p=>S(p[0],p[1],2.3)),'#141a22',IX(x),0);}
    else{band(C(1.0),C(.6),.9,.7,'#101720',0);w3(C(.6).map(p=>S(p[0],p[1],.7)),k===2?'#c98b42':'#1f2c3a',IX(x),0);}
    if(s>5)for(let i=0;i<8;i++){yield;const t=(i+.5)/8*PI*2;base(x+Math.cos(t)*s*1.27,a+Math.sin(t)*s*1.27/r,s*.13,s*.13,1,'#333c47',2.4);}return true;};
  // 十字の格子がはまった丸いハッチ（絵の、上の胴の下にある物）
  const hatch=function*(x,a,s){const r=rad(x),g=s*1.4;if(!free(x-g,x+g,a-g/r,a+g/r)||!whole(x-g,x+g,a-g/r,a+g/r))return false;hold(x-g,x+g,a-g/r,a+g/r);const C=t=>circ(x,a,s*t,24),cl=gradC(x,a);band(C(1.34),C(1.24),-.4,3,mul(cl,.6));band(C(1.24),C(1.0),3,3.2,LITE.map(v=>v*.82));band(C(1.0),C(.97),3.2,-.2,'#1c2229',0);for(let i=0;i<8;i++){const va=-1+i/4,vb=va+.25,h=v=>Math.sqrt(Math.max(0,1-v*v))*.97*s;w3([S(x-h(va),a+va*.97*s/r,.35),S(x+h(va),a+va*.97*s/r,.35),S(x+h(vb),a+vb*.97*s/r,.35),S(x-h(vb),a+vb*.97*s/r,.35)].filter((p,k,A)=>!k||Math.hypot(...sub(p,A[k-1]))>.01),'#12171e',IX(x),0);}
    for(const z of[0,1])for(const e of[-.66,-.33,0,.33,.66]){const h=Math.sqrt(1-e*e)*.98,A=[-h,h].map(t=>z?S(x+e*s,a+t*s/r,1.2):S(x+t*s,a+e*s/r,1.8));(yield*bar(A[0],A[1],(e?.055:.17)*s,e?'#6b584c':'#8b9aa8'));}band(C(.34),C(.24),2.6,3.4,'#7b8a99');w3(C(.24).map(p=>S(p[0],p[1],3.3)),'#39434e',IX(x));for(let i=0;i<12;i++){const t=(i+.5)/12*PI*2;base(x+Math.cos(t)*s*1.12,a+Math.sin(t)*s*1.12/r,1.5,1.5,1.2,'#333c47',3);}return true;};
  // よろい戸
  const louv=function*(x,a,w,d){const r=rad(x),x0=x-w/2,x1=x+w/2,a0=a-d/2/r,a1=a+d/2/r;if(!free(x0-2,x1+2,a0,a1)||!whole(x0-2,x1+2,a0,a1))return;hold(x0-2,x1+2,a0,a1);const E=rrect(x0,x1,a0,a1,1.6,1);band(grow(E,1.6),grow(E,.8),-.3,1.7,mul(gradC(x,a),.7));band(grow(E,.8),E,1.7,1.5,mul(gradC(x,a),1.05));w3(E.map(p=>S(p[0],p[1],.4)),'#14191f',IX(x),0);const n=Math.floor(w/2.6);for(let i=0;i<n;i++){yield;const u=x0+(i+.5)*w/n;w3([S(u-.9,a0,.5),S(u+.6,a0,1.7),S(u+.6,a1,1.7),S(u-.9,a1,.5)],mul(gradC(x,a),.78),IX(x));}};

  /* ---- 大きな見どころ（絵の並び） ---- */
  (yield*hatch(985,1.12,17));(yield*hatch(1052,-1.1,13));
  for(const[x,a,s,k]of[[1040,.52,10.5,0],[952,.62,8,0],[1168,.98,10,1],[1206,1.78,8.5,1],[1112,1.62,7,0],[398,1.02,14,1],[700,1.02,10.5,0],[610,.78,6.5,0],[560,1.42,6,0],[716,1.5,7,0],[340+18,.5,6,0],[1020,-.62,11,0],[1130,-1.3,8,0],[1210,-1.5,9,1],[690,-1.0,9,1],[470,-1.2,8,0],[600,-.62,6,0]])(yield*eye(x,a,s,k));
  // 上の胴の窓の列：軸に長い角丸の窓が、周にそって並ぶ2段（絵のいちばん目立つ窓）
  for(const sd of[1,-1]){{ // 襟の上の帯の窓：大きさも間隔も向きもばらばら。塞いだ跡と小さな部品を混ぜる（絵。そろえて並べると客船に見える）
      const W=[[1346,1.02,17,10,'p'],[1318,1.08,8,8,0],[1352,1.2,12,12,0],[1326,1.24,22,10,'p'],[1350,1.4,24,11,'p'],[1316,1.42,13,7,0],[1328,1.55,11,11,'q'],[1354,1.6,15,8,0],[1346,1.76,25,10,'p'],[1318,1.7,9,6,'p'],[1358,1.95,12,8,0],[1302,2.02,10,12,'q'],[1354,2.3,15,8,'p'],[1326,2.42,20,9,0]];
      for(const[x0,a0,l,w,t]of W){yield;const x=x0+(sd<0?rr(-6,4):0),a=sd*a0+(sd<0?rr(-.05,.05):0);if(t==='q'){const r=rad(x);if(!free(x-l/2-3,x+l/2+3,a-w/2/r-.02,a+w/2/r+.02))continue;hold(x-l/2-3,x+l/2+3,a-w/2/r-.02,a+w/2/r+.02);base(x,a,l+3,w+3,1.6,mul(gradC(x,a),.7));base(x,a,l,w,2.8,mul(gradC(x,a),1.02));base(x+l*.2,a,2,w*.7,3.8,'#39434e');}else slot(x,a,l,w,t);}
      for(let k=0;k<26;k++){const x=rr(1296,1360),a=sd*rr(.95,2.5),r=rad(x),w=rr(2,6),d=rr(2,5);if(!free(x-w,x+w,a-d/r,a+d/r)||brk(x,a))continue;base(x,a,w,d,rr(1,2.4),mul(gradC(x,a),pick([.5,.7,1.2])));if(k%3===0)for(let i=1;i<4;i++)base(x+w/2+i*2.2,a,1,d*rr(.5,1),1,'#2b3440');}}
    for(let i=0;i<4;i++){yield;slot(1010,sd*(.16+i*.11)+(sd<0?-.05:0),14,6.8,false);}for(let i=0;i<3;i++)slot(600,sd*(1.05+i*.1),34,5,false);for(let i=0;i<3;i++)slot(486-14,sd*(.62+i*.12),18,7,i===1);for(let i=0;i<2;i++)slot(262,sd*(.86+i*.2),26,13,true);}
  for(let k=0;k<26;k++)(yield*louv(rr(330,1240),rr(.25,1.8)*(k%3===2?-1:1),pick([13,18,26]),rr(12,26)));

  /* ---- 頭（作者の指示 2026-12-25「球に近いドームではなく、やや細長く段のある姿に」）：白いふち、窓が並ぶこぶ、上側だけ深い段、細長い先、黒い大きな目、穴の束、安定板、先の細い四角い棒の群れ ---- */
  // すれて白くなった厚いふち：a0〜a1 で太さが波うち、ところどころ欠ける
  const lip=function*(x,a0,a1,w,h,k0){const n=Math.ceil((a1-a0)/.035);let g=0;for(let i=0;i<n;i++){yield;if(g>0){g--;continue;}if(R()<.045){g=1+Math.floor(R()*2);continue;}const b0=a0+(a1-a0)*i/n,b1=a0+(a1-a0)*(i+1)/n,f=t=>w*(.5+.5*Math.sin(clamp((t-a0)/(a1-a0),0,1)*PI))*(1+.22*Math.sin(t*31+x)),u=f(b0),v=f(b1),c=[178,202,222].map(q=>q*k0);
      const K=[[-1,-.8],[-.62,h*.72],[0,h],[.62,h*.72],[1,-.8]];for(let q=0;q<4;q++){const[p0,h0]=K[q],[p1,h1]=K[q+1];w3([[x+p0*u,b0,h0],[x+p1*u,b0,h1],[x+p1*v,b1,h1],[x+p0*v,b1,h0]].map(z=>S(...z)),c.map(z=>z*(q===0?.72:q===3?.86:1)),S(x,b0,-9),0);}}};
  (yield*lip(1289,.8,1.78,3.1,2.4,1.08));(yield*lip(1261,.75,1.64,2.7,2.3,1.05));(yield*lip(1287,-2.1,-.8,2.4,2.8,.9));(yield*lip(1262,-1.7,-1.0,1.8,2.6,.86));
  for(const[a0,a1]of[[.72,1.62],[-1.7,-1.0]])for(let a=a0;a<a1-.001;a+=.05){yield;const b=Math.min(a1,a+.05);w3([[1265,a,.35],[1270.5,a,.35],[1270.5,b,.35],[1265,b,.35]].map(v=>S(...v)),'#131821',AX(1265),0);}
  for(const sg of[1,-1]){const a=sg>0?1.72:-1.79,T=[[1276,a-.045],[1279.5,a-.04],[1281,a-.02],[1281,a+.045],[1279.5,a+.062],[1276,a+.064],[1268,a+.035],[1264.5,a+.014],[1264.5,a-.002],[1268,a-.022]],g=T.map(p=>[1273+(p[0]-1273)*1.16,a+.015+(p[1]-a-.015)*1.2]);band(g,T,-.3,.9,mul(gradC(1270,a),.62));w3(T.map(p=>S(p[0],p[1],.5)),'#050608',AX(1270),0);for(let k=0;k<4;k++){const u=a-.012+k*.022;(yield*bar(S(1271+k*.6,u+.008,.4),S(1279.5,u+.01,.4),.6,k%2?'#4f3d33':'#2f3843'));}hold(1250,1289,a-.05,a+.13);}
  (yield*lip(1449,.7,1.85,3,1.5,1.05));(yield*lip(1441,1.0,1.6,.9,1,.88));(yield*lip(1449.5,-2.7,-.7,1.9,1.4,.86));(yield*lip(1412,-2.5,-1.1,1.2,1,.7));(yield*lip(1412,1.5,2.3,1.1,1,.8));
  {const h=HOLE[0],E=k=>rrect(h[0]-h[2]+k,h[0]+h[2]-k,h[1]-h[3]+k/rad(h[0]),h[1]+h[3]-k/rad(h[0]),Math.max(3,7-k),4),c=mul(gradC(h[0],h[1]),1.05);band(E(-4.5),E(-3.2),-.6,1.8,mul(c,.7));band(E(-3.2),E(2.2),1.8,1.6,c);band(E(2.2),E(2.6),1.6,-9,'#12161d',0);hold(h[0]-h[2]-5,h[0]+h[2]+5,h[1]-h[3]-.04,h[1]+h[3]+.04);} // 格子のふち
  // パネルライン（作者の指示 2026-12-25「イラストのような細かいパネルラインを凹凸で表現して」）：面を不ぞろいに割り、1枚ずつ高さを変えて持ち上げ、すき間を本物の溝にする
  // split＝割り方。長い方の辺を、かたよった所で切っていく（線が船を1周せず、T字に突き当たる）。hit に当たる所（窓・目）は細かく割ってよける
  let SC=1; // 板の大きさの倍率（胴は大きめ）
  const TL=[]; // 板の場所と高さ（丸窓を板の上に置くため）
  const split=function*(x0,x1,a0,a1,mx,ma,hit,fn,Rn){yield;const w=(x1-x0)/2*mx,d=(a1-a0)/2*ma,big=Math.max(w,d),bad=hit([x0,x1,a0,a1]);if(big<(bad?5:15)*SC||!bad&&big<48*SC&&w*d<1150*SC*SC&&Rn()<.45){if(!bad)fn(x0,x1,a0,a1,.4+.7*Rn());return;}
    const t=.3+.4*Rn(),v=w>d*(.75+.5*Rn());if(v){const m=x0+(x1-x0)*t;yield*split(x0,m,a0,a1,mx,ma,hit,fn,Rn);yield*split(m,x1,a0,a1,mx,ma,hit,fn,Rn);}else{const m=a0+(a1-a0)*t;yield*split(x0,x1,a0,m,mx,ma,hit,fn,Rn);yield*split(x0,x1,m,a1,mx,ma,hit,fn,Rn);}};
  // tile＝板1枚。at(x,a,o)＝場所、ux・ua＝1m が目盛りでいくつか。へりは斜めに落ち、ところどころ白くすれる。面には細いひだ（盛り上がった線）も走る
  const Rt=rng(60606),tile=(at,x0,x1,a0,a1,ux,ua,h,c0,ref,af)=>{const w=(x1-x0)/ux,d=(a1-a0)/ua,g=Rt()<.14?.95:.5;if(w<3||d<3)return;if(!af)TL.push([x0,x1,a0,a1,h]);const c=mul(c0,.88+.24*Rt()),X0=x0+g*ux,X1=x1-g*ux,Y0=a0+g*ua,Y1=a1-g*ua,b=.5,ny=Math.max(1,Math.ceil(d/13/SC)),nx=Math.max(1,Math.ceil(w/15/SC)),px=(i,k)=>X0+k*b*ux+(X1-X0-2*k*b*ux)*i/nx,py=(j,k)=>Y0+k*b*ua+(Y1-Y0-2*k*b*ua)*j/ny,wn=Rt();
    const Q=(V,cl,m)=>{if(m!==9)return w3(V.map(v=>at(...v)),cl,ref,m);const o=[WLM,WLU,WLN];WLM=9;WLU=V.map(v=>U(af?af(v[1]):v[1]));WLN=af?null:V.map(v=>NN(v[0],v[1]));G.push(polyFace(V.map(v=>at(...v)),cl,ref));[WLM,WLU,WLN]=o;},lt=mix(c,LITE,.4);
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)Q([[px(i,1),py(j,1),h],[px(i+1,1),py(j,1),h],[px(i+1,1),py(j+1,1),h],[px(i,1),py(j+1,1),h]],c,9);
    for(let i=0;i<nx;i++)for(const[j,s]of[[0,.46],[ny,.34]])Q([[px(i,0),py(j,0),-.5],[px(i+1,0),py(j,0),-.5],[px(i+1,1),py(j,1),h],[px(i,1),py(j,1),h]],wn<.13&&!j?lt:mul(c,s));
    for(let j=0;j<ny;j++)for(const[i,s]of[[0,.36],[nx,.46]])Q([[px(i,0),py(j,0),-.5],[px(i,0),py(j+1,0),-.5],[px(i,1),py(j+1,1),h],[px(i,1),py(j,1),h]],wn>.87&&i?lt:mul(c,s));
    // ひだ：板の中を走る細い線。まっすぐか、途中でかぎ形に折れる。途切れもある
    const rib=(p,q)=>{const v=Math.abs(q[0]-p[0])/ux>Math.abs(q[1]-p[1])/ua,k=v?[0,.42*ua]:[.42*ux,0],m=(z,o)=>[z[0],z[1],o],s=(z,e)=>[z[0]+k[0]*e,z[1]+k[1]*e,h-.05],n=Math.max(1,Math.ceil(Math.hypot((q[0]-p[0])/ux,(q[1]-p[1])/ua)/13));for(let i=0;i<n;i++){const y=t=>[p[0]+(q[0]-p[0])*t/n,p[1]+(q[1]-p[1])*t/n],e=y(i),f=y(i+1);Q([s(e,-1),s(f,-1),m(f,h+.42),m(e,h+.42)],mul(c,1.3));Q([s(e,1),s(f,1),m(f,h+.42),m(e,h+.42)],mul(c,.36));}};
    if(w>9&&d>9)for(let k=0,n=Rt()<.35?2:Rt()<.75?1:0;k<n;k++){const u=X0+(X1-X0)*(.18+.64*Rt()),v=Y0+(Y1-Y0)*(.18+.64*Rt()),e=[X0+b*ux*1.5,X1-b*ux*1.5],f=[Y0+b*ua*1.5,Y1-b*ua*1.5],t=Rt();if(t<.3)rib([e[0],v],[e[1],v]);else if(t<.55)rib([u,f[0]],[u,f[1]]);else{rib([e[t<.78?0:1],v],[u,v]);rib([u,v],[u,f[k%2]]);}}
    if(w>8&&d>8&&Rt()<.3){const n=3+Math.floor(Rt()*4),u=X0+(X1-X0)*(.2+.4*Rt()),v=Y0+(Y1-Y0)*(.2+.4*Rt()),l=1+2*Rt();for(let i=0;i<n;i++){const y=v+i*1.3*ua;if(y>Y1-1.4*ua||u+l*ux>X1-ux)break;Q([[u,y,h+.07],[u+l*ux,y,h+.07],[u+l*ux,y+.42*ua,h+.07],[u,y+.42*ua,h+.07]],mul(c,.34));}}}; // 短い刻み（絵の、線の近くの細かい傷）
  // こぶ：帯の上の左側にふくらむ、丸窓の並ぶ張り出し
  {const X0=1229,X1=1371,A0b=-.8,A1b=.98,xb=u=>(X0+X1)/2+u*(X1-X0)/2,ab=v=>(A0b+A1b)/2+v*(A1b-A0b)/2,TG=x=>HSH.R*(.752+.034*smooth01((x-1285)/45)),ho=(u,v)=>{const x=xb(u),w=Math.pow(Math.max(0,1-Math.pow(Math.abs(v),2.4)),.75),f=1-Math.pow(clamp((x-1340)/(X1-1340),0,1),2.2);return Math.max(0,(TG(x)-rad(x)))*w*Math.sqrt(Math.max(0,f))-.7;},PT=(u,v,o)=>S(xb(u),ab(v),ho(u,v)+(o||0)),nr=(u,v)=>{const e=.03,q=(m,n)=>PT(clamp(m,-1,1),clamp(n,-1,1)),g=norm(crs(sub(q(u+e,v),q(u-e,v)),sub(q(u,v+e),q(u,v-e)))),n=NN(xb(u),ab(v));return g[0]*n[0]+g[1]*n[1]+g[2]*n[2]<0?g.map(k=>-k):g;},gr=i=>Math.sin((i/20-.5)*PI);
    for(let i=0;i<20;i++)for(let j=0;j<20;j++){yield;const V=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([p,q])=>[gr(p),gr(q)]),o=[WLM,WLU,WLN];st=xb((gr(i)+gr(i+1))/2)>1364;WLM=st?10:9;WLU=V.map(v=>st?64:U(ab(v[1])));WLN=V.map(v=>nr(v[0]*.985,v[1]*.985));G.push(polyFace(V.map(v=>PT(v[0],v[1])),mul(gradC(xb(gr(i)),ab(gr(j))),st?.72:1.05),S(xb(0),ab(0),-40)));[WLM,WLU,WLN]=o;}
    const ov=(u,v,a,b,lit)=>{const C=(k,h)=>Array.from({length:12},(_,i)=>{const t=i/12*PI*2;return PT(clamp(u+Math.cos(t)*a*k*2/(X1-X0),-1,1),clamp(v+Math.sin(t)*b*k*2/(A1b-A0b)/rad(xb(u)),-1,1),h);}),ref=S(xb(u),ab(v),-20),A=C(1.45,.2),B=C(1.3,2),D=C(1,2),E=C(1,.7);for(let i=0;i<12;i++){const k=(i+1)%12;w3([A[i],A[k],B[k],B[i]],mul(gradC(1200,0),.6),ref);w3([B[i],B[k],D[k],D[i]],mul(gradC(1200,0),1.2),ref);}w3(E.map((p,i)=>add(D[i],sub(D[i],p),-.35)),lit,ref,0);};
    for(const[u,v,a,b]of[[.34,.62,6.4,4.6],[.52,.74,7,5],[.7,.6,5.6,4.2],[.2,.78,5,3.8],[.4,.86,4.2,3.4],[.72,.84,5.4,4],[.56,.5,4.6,3.6],[.62,.2,6,4.4],[.42,.02,6.5,4.6],[.62,-.4,5.5,4],[.4,-.55,5,4],[.68,-.7,6,4.4]])ov(u,v,a,b,pick(['#b9c9d6','#cdd8df','#10151c','#8fa9bf']));
    for(let k=0;k<30;k++){const vv=.1+k*.027;if(k%9===7)continue;const A=[[.9,vv],[.965,vv],[.965,vv+.028],[.9,vv+.028]].map(([u,v])=>PT(u,v,1));w3(A,LITE,S(xb(.9),ab(vv),-30),0);}
    {const R3=rng(4711),q3=(a,b)=>a+(b-a)*R3(),W=[[.34,.62,6.4,4.6],[.52,.74,7,5],[.7,.6,5.6,4.2],[.2,.78,5,3.8],[.4,.86,4.2,3.4],[.72,.84,5.4,4],[.56,.5,4.6,3.6],[.62,.2,6,4.4],[.42,.02,6.5,4.6],[.62,-.4,5.5,4],[.4,-.55,5,4],[.68,-.7,6,4.4]].map(([u,v,a,b])=>[u-a*1.6*2/(X1-X0),u+a*1.6*2/(X1-X0),v-b*1.6*2/(A1b-A0b)/HSH.R/.75,v+b*1.6*2/(A1b-A0b)/HSH.R/.75]);W.push([.88,.98,.05,.95]);
      const kx=2/(X1-X0),ka=2/(A1b-A0b)/HSH.R/.76;
      yield*split(-.93,.955,-.94,.94,2/kx,2/ka,b=>W.some(o=>b[0]<o[1]&&b[1]>o[0]&&b[2]<o[3]&&b[3]>o[2]),(u0,u1,va,vb,h)=>tile((u,v,o)=>PT(u,v,o),u0,u1,va,vb,1/(.5*(X1-X0)),1/(.5*(A1b-A0b)*HSH.R*.76),h,mul(gradC(xb((u0+u1)/2),ab((va+vb)/2)),1.02),S(xb(0),ab(0),-40),ab),R3);
      for(let k=0;k<260;k++){yield;const big=k<20,w=big?q3(9,20):q3(2,7),d=big?q3(8,18):q3(2,7),h=big?q3(1.5,2.4):q3(1.3,2.4),u=q3(-.75,.93),v=q3(-.9,.93),b=[u-w*kx/2,u+w*kx/2,v-d*ka/2,v+d*ka/2],g=.012;if(b[1]>.95||b[0]<-.85||b[2]<-.95||b[3]>.95||W.some(o=>b[0]<o[1]+g&&b[1]>o[0]-g&&b[2]<o[3]+g&&b[3]>o[2]-g))continue;W.push(b);
        const c=mul(gradC(xb(u),ab(v)),q3(.82,1.14)),e=Math.min(.9,w*.16),n=big?3:1,P=(i,z,t)=>{const uu=[b[0],b[1]][i],m=t?e*(i?-1:1)*kx:0,vv=b[2]+(b[3]-b[2])*z;return PT(uu+m,clamp(vv,b[2]+(t?e*ka:0),b[3]-(t?e*ka:0)),t?h:-.5);},ref=S(xb(u),ab(v),-30);
        for(let i=0;i<n;i++){const z=i/n,y1=(i+1)/n;w3([P(0,z,1),P(1,z,1),P(1,y1,1),P(0,y1,1)],c,ref,9);for(const j of[0,1])w3([P(j,z,0),P(j,y1,0),P(j,y1,1),P(j,z,1)],mul(c,j?.62:.78),ref);}for(const z of[0,1])w3([P(0,z,0),P(1,z,0),P(1,z,1),P(0,z,1)],mul(c,z?.7:.9),ref);}}
    hold(X0-4,X1+4,A0b-.02,A1b+.02);}
  // 目・穴：高いふちの奥に、黒い面
  const pit=function*(x,a,s,h,rim){yield;const n=s>8?22:12,C=t=>circ(x,a,s*t,n);band(C(1.5),C(1.34),-.6,h*.7,mul(gradC(x,a),.62));band(C(1.34),C(1.12),h*.7,h,mul(gradC(x,a),rim||1.15));band(C(1.12),C(1),h,h*.96,mul(gradC(x,a),.8));band(C(1),C(.9),h*.96,h*.3,'#0a0c10',0);w3(C(.92).map(p=>S(p[0],p[1],h*.32)),'#06080b',IX(x),0);hold(x-s*1.5,x+s*1.5,a-s*1.5/rad(x),a+s*1.5/rad(x));};
  (yield*pit(1503,1.02,9.5,2.6,1.12));for(const[x,a,s0]of[[1525,1.44,4.3],[1527,1.57,3.3],[1533,1.37,3.4],[1534.5,1.51,4.5],[1533,1.67,3.9],[1543,1.48,3.2]]){yield;const C=t=>circ(x,a,s0*t,12);band(C(1.2),C(1),.1,.8,mul(gradC(x,a),.7));w3(C(1).map(p=>S(p[0],p[1],.75)),'#06080b',IX(x),0);hold(x-9,x+12,a-.16,a+.16);}
  (yield*pit(1477,-1.2,9,2.6,1.12));(yield*eye(1392,-1.0,6,1));(yield*eye(1392,-1.9,5,0));(yield*pit(1431,-1.62,6.5,1.8,1.1));(yield*pit(1433,-2.25,5,1.5,1.1));(yield*eye(1472,-1.85,5,0));
  for(const[x,a,w,h]of[[1430,-1.15,11,17],[1396,-2.32,10,16],[1474,-2.4,9,14],[1498,-1.6,9,12],[1432,-1.95,8,13]]){yield;const r=rad(x);if(!free(x-w,x+w,a-h/r,a+h/r))continue;const E=k=>rrect(x-w+k,x+w-k,a-(h-k)/r,a+(h-k)/r,4,4);band(E(-1),E(1),-.3,1.5,mul(gradC(x,a),1.12));band(E(1),E(2),1.5,.4,'#1b2430',0);hold(x-w-2,x+w+2,a-(h+2)/r,a+(h+2)/r);}
  for(let k=0;k<84;k++){yield;const x=k%3===0?rr(1380,1404):k%3===1?rr(1420,1442):rr(1462,1530),a=k%2?rr(.5,2.8):rr(-2.8,.3),w=rr(3,8),r=rad(x),c=mul(gradC(x,a),1.05);if(k%2&&a>.9&&a<2.2&&k%5||!free(x-w-3,x+w+3,a-(w+3)/r,a+(w+3)/r))continue;hold(x-w-2,x+w+2,a-(w+2)/r,a+(w+2)/r);const C=t=>circ(x,a,w*t*.6,9);if(k%19===1){band(C(1.35),C(1.1),-.3,1.3,c);band(C(1.1),C(1),1.3,.5,'#161c25',0);w3(C(1).map(p=>S(p[0],p[1],.6)),pick(['#8fa9bf','#a9bccb']),IX(x),0);}else{base(x,a,w*1.6,w,1.8,mul(c,.8));OC[OC.length-1].p=1;}} // 小さな窓と当て板
  // 途切れて曲がった継ぎ目と、短い傷（段のふちと下側に集まる）
  for(const[x,a0,a1,w]of[[1481,.5,2.7,7],[1481,-2.4,-.5,6],[1456,-2.8,-.6,.6],[1414.5,-2.8,-.5,.8],[1376,-2.8,-.9,.6],[1452,1.3,2.5,4],[1412,.4,1.45,1],[1240,1.0,2.4,5],[1190,-2.2,-1.0,4],[1140,.9,2.3,6]]){const X=a=>x+w*Math.sin(a*2.3+x)+w*.3*Math.sin(a*9);let on=true;for(let a=a0;a<a1;a+=.03){yield;if(R()<(on?.12:.45))on=!on;const b=a+.031;if(!on||!free(X(a)-1,X(a)+1,a,b))continue;w3([[X(a)-.5,a,.3],[X(a)+.5,a,.3],[X(b)+.5,b,.3],[X(b)-.5,b,.3]].map(v=>S(...v)),'#1f2938',IX(x),0);}}
  for(const[a,x0,x1]of[[1.05,1422,1470],[2.05,1424,1480],[-1.5,1424,1480],[1.35,1150,1235],[.8,1090,1160]])for(let x=x0;x<x1;x+=4){yield;if(R()<.2)continue;const h=.45/rad(x),v=t=>a+.05*Math.sin(t*.05);w3([[x,v(x)-h,.3],[x+4,v(x+4)-h,.3],[x+4,v(x+4)+h,.3],[x,v(x)+h,.3]].map(v=>S(...v)),'#1f2938',IX(x),0);}
  let CL=[1262,2];const EDG=[1262,1290,1366,1380,1406,1420,1444,1460];for(let k=0;k<270;k++){yield;if(k%9===0)CL=[k%2?pick(EDG)+rr(-6,6):rr(1000,1520),k%4<2?rr(1.5,2.8):rr(-2.8,2.8)];const e=CL[0]+rr(-1,1)*rr(2,13),x=Math.min(1530,e),a=CL[1]+rr(-1,1)*rr(.02,.13);if([1270,1284,1372,1451].some(v=>Math.abs(x-v)<8.5)||!free(x-5,x+5,a-.02,a+.02)||brk(x-6,a)||brk(x+6,a)||brk(x,a)||x>1229&&x<1372&&a>-.82&&a<1)continue;const l=1.3*Math.pow(5.5,R())*cs(x),w=rr(.3,.8)/rad(x),o=.35,sk=(k%10<3?rr(-.06,.06):rr(-.012,.012));w3([[x-l,a-w,o],[x+l,a-w*.4+sk,o],[x+l,a+w*.4+sk,o],[x-l,a+w,o]].map(v=>S(...v)),mul(gradC(x,a),R()<.78?.36:1.35),IX(x),0);}
  const head=function*(){const c=(x,a)=>mul(gradC(x,a),.95);
    const SG=crs(TT(1459,1.2),NN(1459,1.2))[1]>0?1:-1;
    const F=(x,a,f,g,l,w0,w1,h,k)=>fin(x,a,out(x,a,f,g),l,w0,w1,h,k||c(x,a)),dk=[58,68,80];
    fin(1459,1.2,lin([NN(1459,1.2),.6],[TT(1459,1.2),.45],[crs(TT(1459,1.2),NN(1459,1.2)),SG*.75]),29,8.5,5.5,4,c(1459,1.2)); // 顔の真ん中の、台座つきの板
    F(1494,2.42,1,-.12,54,13,5,5.4);F(1479,-2.3,1,-.05,58,13.5,5,5.6); // 下の輪かくから外へ突き出す大きな安定板（影絵の決め手）
    F(1418,2.62,1,-.1,31,10,4.2,4.4,dk);F(1392,-2.4,1,.1,30,10,4.2,4.2);F(1398,-1.45,1,.2,28,9,4,4);
    F(1432,.3,.9,-.6,27,9.5,6.5,4.6);F(1459,-.7,1,.1,22,8,5,4);       // 上の太短い板
    mast(1511,.35,out(1511,.35,1,-.3),31,4.4,[120,136,152],2);
    mast(1549,.7,out(1549,.7,1,.05),45,4.4,[185,196,205],0);
    for(let k=0;k<30;k++){yield;const x=L-1-Math.pow((k+.5)/30,1.3)*62,a=k*2.4,y0=S(x,a,-1),d=norm(out(x,a,1,rr(-.4,.5))),l=rr(9,17),r=rr(1.6,2.7);if(!free(x-2,x+2,a-.03,a+.03))continue;{const tc=pick(['#39444f','#5b6b7c','#2a313b']),ax=TT(x,a);if(k%3===1)prism([y0,add(y0,d,l*.86)],[r*2.3,r*1.7],r*.6,ax,tc);else{prism([y0,add(y0,d,l*.5)],r*1.15,r*1.15,ax,tc);prism([add(y0,d,l*.5),add(y0,d,l)],r*.7,r*.7,ax,tc);if(k%3===2)prism([add(y0,d,l*.88),add(y0,d,l*1.02)],r*1.3,r*1.1,ax,'#2b323b');}}if(R()<.35)base(x,a,rr(4,9),rr(4,9),rr(2,4),pick(STEEL));}
    for(const[x,a]of[[1500,2.0],[1440,-1.9]]){const p=S(x,a,-1),n=NN(x,a);tube([p,add(p,n,5),add(p,n,8),add(p,n,10.5)],[5.5,5.5,4.4,2],[c(x,a),mul(c(x,a),1.15),mul(c(x,a),1.2)],10,{cap:1});}
    glow(add(S(1549,.7,2),norm(out(1549,.7,1,.05)),47),1.1,'#ff5030');
    (yield*rough());};
  // 頭の細かい凸凹（作者の指示 2026-12-25「ドーム部分を細かい凸凹でディティールアップする。ツルッとした球面にしない」）：
  // 高さと大きさのちがう板・箱・放熱板・くぼんだ口・管を、窓や目をよけて、すき間を溝に残しながら詰める
  const rough=function*(){const Rq=rng(90125),q2=(a,b)=>a+(b-a)*Rq(),pk=A=>A[Math.floor(Rq()*A.length)],X9=1558;
    for(const[x,a,w,d]of[[1494,2.42,26,20],[1479,-2.3,27,21],[1418,2.62,20,16],[1392,-2.4,20,16],[1398,-1.45,18,15],[1432,.3,19,17],[1459,-.7,16,15],[1511,.35,17,14],[1549,.7,14,14],[1459,1.2,17,15],[1500,2.0,12,12],[1440,-1.9,12,12]])hold(x-w/2,x+w/2,a-d/2/rad(x),a+d/2/rad(x)); // 安定板とアンテナの足もと
    for(const[x,a0,a1]of[[1449,.7,1.85],[1441,1.0,1.6],[1449.5,-2.7,-.7]])hold(x-3.4,x+3.4,a0,a1); // 白いふち
    const Rs=rng(31337),bad=b=>{for(const o of OC)if(!o.p&&b[0]<o[1]+.5&&b[1]>o[0]-.5&&b[2]<o[3]+.005&&b[3]>o[2]-.005)return true;return false;};
    for(const[X0,X1]of[[1295,1366],[1376.5,1408.5],[1416,1450],[1450,1496],[1496,1530],[1530,1556]]){const r=rad((X0+X1)/2),k=1/cs((X0+X1)/2);let a=-PI+Rs()*.4;const a9=a+PI*2;while(a<a9-.01){let e=a+(.75+.8*Rs());if(a9-e<.5)e=a9;yield*split(X0,X1,a,e,X1-X0>0?2*k:1,2*r,b=>bad(b)||b[3]>PI&&bad([b[0],b[1],b[2]-PI*2,b[3]-PI*2]),(x0,x1,b0,b1,h)=>tile(S,x0,x1,b0,b1,cs((x0+x1)/2),1/rad((x0+x1)/2),h,gradC((x0+x1)/2,(b0+b1)/2),AX(Math.min((x0+x1)/2,DM)-(x0>DM?60:0))),Rs);a=e;}}
    const room=(x,a,w,d,g)=>{const c=cs(x),r=rad(x),x0=x-w*c/2,x1=x+w*c/2,h=d/2/r;if(x0<1295||x1>X9||h>.5||(x0<1377&&x1>1366)||(x0<1417&&x1>1408))return null;return free(x0-g*c,x1+g*c,a-h-g/r,a+h+g/r)?[x0,x1,a-h,a+h]:null;};
    const cl=(x,a)=>mul(gradC(x,a),pk([.78,.88,.94,1,1,1.05,1.1,1.18]));
    const pan=(B,h,cr,col)=>{const[x0,x1,a0,a1]=B,x=(x0+x1)/2,r=rad(x),b=Math.min(h*.55,1.3),E=rrect(x0,x1,a0,a1,cr,1),I=grow(E,-b),n=Math.max(1,Math.ceil((a1-a0)/.13)),nx=x1-x0>14?2:1;band(E,I,-.6,h,i=>mul(col,i<2||i>6?.55:.8));
      const w=(a1-a0)*r/2-b,am=(a0+a1)/2,c1=Math.max(.05,cr-b*.6),ins=v=>Math.max(0,c1-(w-Math.abs(v-am)*r))*.8,lo=a0+b/r,hi=a1-b/r;for(let i=0;i<n;i++){const b0=lo+(hi-lo)*i/n,b1=lo+(hi-lo)*(i+1)/n,k0=ins(b0)+b*cs(x),k1=ins(b1)+b*cs(x);for(let j=0;j<nx;j++){const X=(k,t)=>x0+k+(x1-x0-2*k)*t;q([[X(k0,j/nx),b0,h],[X(k0,(j+1)/nx),b0,h],[X(k1,(j+1)/nx),b1,h],[X(k1,j/nx),b1,h]],col,9,true);}}
      for(let i=0;i<I.length;i++)if(Rq()<.34){const k=(i+1)%I.length,J=grow(I,-.8);w3([[...I[i],h+.12],[...I[k],h+.12],[...J[k],h+.12],[...J[i],h+.12]].map(v=>S(...v)),mix(col,LITE,.7),AX(x0),0);}}; // すれて白いかど
    const set=function*(n,w0,w1,d0,d1,fn){for(let k=0;k<n;k++){yield;const x=1296+(X9-1296)*Math.pow(Rq(),.72),a=q2(-PI,PI),w=q2(w0,w1),d=q2(d0,d1),B=room(x,a,w,d,q2(.35,.95));if(!B)continue;hold(...B);fn(x,a,w,d,B);}};
    // 大きい板：上に一段小さい板か、放熱板か、箱を重ねる
    const deco=(x,a,w,d,h,c)=>{const r=rad(x),t=Rq(),k=cs(x);if(t<.3){const n=Math.floor(d*.62/2.2);for(let i=0;i<n;i++)base(x,a+(i-(n-1)/2)*2.2/r,w*.62,.9,1.3,mul(c,i%2?.66:.8),h);} // 放熱板
      else if(t<.55){base(x+q2(-.1,.1)*w*k,a,w*.5,d*.46,1.2,mul(c,1.06),h);base(x+q2(-.1,.1)*w*k,a+q2(-.06,.06)*d/r,w*.22,d*.2,2.1,'#46525f',h);}
      else if(t<.75){base(x,a,w*.52,d*.5,.5,mul(c,.62),h);w3([[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]].map(([i,j])=>S(x+i*w*k,a+j*d/r,h+.62)),'#0c1016',AX(x-60),0);} // 黒い口
      else for(const[i,j]of[[-.32,-.3],[.32,-.3],[.32,.3],[-.32,.3]])base(x+i*w*k,a+j*d/r,1.5,1.5,1,mul(c,.6),h);}; // 四すみの留め具
    (yield*set(150,13,26,10,20,(x,a,w,d,B)=>{const h=q2(2,4),c=cl(x,a);pan(B,h,q2(1.5,5),c);deco(x,a,w,d,h,c);}));
    (yield*set(620,6,14,5,11,(x,a,w,d,B)=>{const h=q2(1.7,3.4),c=cl(x,a);pan(B,h,q2(.8,2.6),c);if(Rq()<.55)deco(x,a,w,d,h,c);}));
    // 表面をはう管：前後か、周にそって。両はしに留め具
    for(let k=0;k<90;k++){yield;const v=k%2,x=q2(1300,1530),a=q2(-2.9,2.9),l=q2(12,34),B=v?room(x,a,l,3.4,.3):room(x,a,3.4,l,.3);if(!B)continue;hold(...B);const V=[];for(let i=0;i<=5;i++){const t=i/5;V.push(v?S(B[0]+(B[1]-B[0])*t,a,i%5?2.4:-.6):S(x,B[2]+(B[3]-B[2])*t,i%5?2.4:-.6));}tube(V,1.15,pk(['#4b5a6b','#5f6f80',...COP]),6);for(const i of[1,4])coll(V[i],norm(sub(V[i+1],V[i-1])),1.8,1.2,'#36424f',6);}
    // すき間を埋める小さな箱
    for(let k=0;k<1500;k++){yield;const v=k%2,l=q2(3,10),t=q2(1.2,3.2),x=1296+(X9-1296)*Math.pow(Rq(),.72),a=q2(-PI,PI),w=v?l:t,d=v?t:l,B=room(x,a,w,d,.3);if(!B)continue;hold(...B);const h=q2(1.4,2.6),c=Rq()<.16?pk(STEEL):cl(x,a);base(x,a,w,d,h,mul(c,.9));if(Rq()<.2)base(x+(v?w*.2*cs(x):0),a,v?w*.3:w*.7,v?d*.7:d*.3,1,mul(c,.62),h);}};

  /* ---- 白い推進器（船の表面からななめ後ろへ突き出す2本。口は暗く、中に黒い筒） ---- */
  const nozz=function*(x,a,len,r,tl,col){const t=TT(x),n=NN(x,a),d=norm(lin([t,-Math.cos(tl)],[n,Math.sin(tl)])),o=S(x,a,r*.05),at=k=>add(o,d,k*len),K=[[-.04,.12],[0,.5],[.04,.78],[.1,.95],[.17,1],[.38,1],[.385,1.07],[.43,1.07],[.435,1],[.7,1],[.705,1.08],[.755,1.08],[.76,.98],[.9,.94],[.96,.89],[1,.84]];
    tube(K.map(k=>at(k[0])),K.map(k=>k[1]*r),K.map((k,i)=>mul(col,(i===6||i===10)?.6:k[0]>.88?.72:k[0]>.75?.86:[1,.92,1.03][i%3])),20);tube([at(1),at(1.001),at(.86)],[.84*r,.7*r,.66*r],['#8d8b84','#15181d'],20,{m:10});
    {const u=norm(crs(d,UP)),v=crs(d,u),m=at(.87),V=[];for(let i=0;i<16;i++){const g=i/16*PI*2;V.push(add(m,lin([u,Math.cos(g)*.7*r],[v,Math.sin(g)*.7*r])));}w3(V,'#0d0f13',at(.6),0);for(let i=0;i<4;i++){const g=i/4*PI*2+.6,b=add(at(.8),lin([u,Math.cos(g)*.36*r],[v,Math.sin(g)*.36*r])),l=len*rr(.27,.36);tube([b,add(b,d,l*.8),add(b,d,l*.81),add(b,d,l)],[.2*r,.2*r,.255*r,.24*r],['#23282f','#3a424c','#2c323a'],9,{cap:1,capc:'#07090c'});}
      for(const k of[.24,.55,.84])for(let i=0;i<10;i++){yield;const g=i/10*PI*2,w=lin([u,Math.cos(g)],[v,Math.sin(g)]);obx(add(at(k),w,r*(k>.8?.96:1)),lin([d,len*.02]),lin([w,1.1]),lin([crs(d,w),1.6]),mul(col,.72));}} // 帯の留め具
    yield;for(let i=0;i<14;i++){const u=norm(crs(d,UP)),v=crs(d,u),g=i/14*PI*2,w=lin([u,Math.cos(g)],[v,Math.sin(g)]);for(const[k0,k1]of[[.19,.375],[.44,.69]]){if((i*7+(k0>.3?3:0))%5>2)continue;(yield*bar(add(at(k0),w,r),add(at(k1),w,r),1.1,mul(col,.6)));if(i%4===1)obx(add(at((k0+k1)/2),w,r+.6),lin([d,len*.045]),lin([w,1.3]),lin([crs(d,w),r*.13]),mul(col,.84));}}
    for(const k of[.3,.62]){const p=at(k),f=add(p,n,-r*.55),g=S(x-Math.cos(tl)*len*k,a,-3),m=lin([f,.5],[g,.5]),h=Math.hypot(...sub(f,g))/2;if(h>1)obx(m,lin([t,len*.045]),lin([norm(sub(f,g)),h+2]),lin([norm(crs(t,n)),r*.42]),'#46525f');} // 台座
    {const s=norm(crs(t,n));for(const e of[-1,1]){const b=add(add(at(.66),n,-r*.2),s,e*r*.9);(yield*bar(b,S(x-len*.5,a+e*r*.9/rad(x),-2),3.2,'#3b4652'));}}
    hold(x-len*.8,x+r*.8,a-r*1.25/rad(x),a+r*1.25/rad(x));};
  (yield*nozz(1188,-.36,196,35,.5,BONE));(yield*nozz(1160,-.92,180,31,.46,'#c6ced2'));(yield*nozz(1120,-1.75,104,16,.3,'#bcc5ca'));

  /* ---- 曲がった太い管（絵の、船腹から出て船の下へ回る白っぽい蛇腹の管）と、街へ下りる管 ---- */
  const bell=function*(K,r,col,cl){const p=(yield*curve(K,9)),rs=p.map((_,i)=>r*(i%2?1.07:.96));yield;tube(p,rs,[col,mul(col,.86)],16);for(let i=cl;i<p.length-2;i+=cl){const d=norm(sub(p[i+1],p[i-1]));coll(p[i],d,r*1.24,r*.32,'#59636d',16);}return p;};
  {const dn=k=>[0,-k,0],s=e3,x=946,a=1.33,p=S(x,a,0),n=NN(x,a),K=[S(x,a,-8),add(p,n,16),add(add(add(p,n,42),uh,16),dn(14)),add(add(add(p,n,48),uh,8),dn(52)),add(add(add(p,n,26),uh,-20),dn(84)),add(add(add(p,n,-14),uh,-44),dn(92))];(yield*bell(K,17.5,'#c2c6c4',11));coll(S(x,a,1),n,25,7,'#4a5662',18);coll(S(x,a,4),n,22,6,mul(gradC(x,a),1.05),18);hold(x-30,x+30,a-.24,a+.5);
    for(const[x2,a2,r,dx,col]of[[1022,1.5,12.5,34,'#aab2b6'],[1050,1.62,7,24,'#8d959c']]){const p2=S(x2,a2,0),n2=NN(x2,a2),h=[n2[0],0,n2[2]],hh=norm(h),e=add(add(p2,n2,12),hh,dx-10),g=y,K2=[S(x2,a2,-6),add(p2,n2,10),add(add(e,dn(6)),hh,-6),add(e,dn(dx*.8))];(yield*bell(K2,r,col,12));const q0=add(e,dn(dx*.8)),V=[];for(let k=q0[1];k>g+1;k-=13)V.push([q0[0],k,q0[2]]);V.push([q0[0],g-1,q0[2]]);tube(V,r*.96,[col,mul(col,.93),mul(col,1.04)],14);for(let i=1;i<V.length-1;i+=2)coll(V[i],UP,r*1.2,r*.3,'#56616c',14);
      coll(S(x2,a2,1.5),n2,r*1.45,5,'#4a5662',16);hold(x2-r*1.6,x2+r*1.6,a2-.16,a2+.16);
      // 根元の機械小屋と、管を抱く骨組み
      const w=r*2;obx([q0[0],g+r*.7,q0[2]],lin([uh,w]),[0,r*.7+1,0],lin([s,w*.9]),'#4d5560');obx([q0[0],g+r*1.6,q0[2]],lin([uh,w*.7]),[0,r*.35,0],lin([s,w*.64]),'#5f6a76');for(const i of[-1,1])for(const j of[-1,1]){const b=add(add([q0[0],g,q0[2]],uh,i*r*1.7),s,j*r*1.7),t=[b[0],q0[1]-6,b[2]];(yield*bar(b,t,1.6,'#3a434d'));for(let k=g+16;k<q0[1]-20;k+=22){const m=add(b,uh,-2*i*r*1.7);(yield*bar([b[0],k,b[2]],[m[0],k+22,m[2]],.8,'#46505b'));if(j>0){const m2=add(b,s,-2*r*1.7);(yield*bar([b[0],k,b[2]],[m2[0],k,m2[2]],.9,'#46505b'));}}}}}

  /* ---- 背を走る管の束：台で支え、箱に入り、板の下へもぐる ---- */
  for(const[a,r,cl,jx]of[[-.36,5.6,'#6d8197',430],[-.23,4.2,'#5b6d80',560],[-.09,6.6,'#7a8fa5',250],[.07,3.2,'#4c5c6d',610]]){let s=[],x=-168;const da=.05*(r>5?1:-1);while(x<=752){const k=x>jx?smooth01((x-jx)/26):0;s.push([x,a+da*k,r*1.02+1.5-Math.max(0,-80-x)*.5]);x+=x>jx-12&&x<jx+38||x<-60?8:24;}const end=s[s.length-1];s.push([764,end[1],2],[776,end[1],-7]);tube(s.map(v=>S(...v)),r,[cl,mul(cl,.94),mul(cl,1.05)],10);
    for(let i=1;i<s.length-2;i++){yield;const v=s[i];if(v[0]<-80)continue;if(i%2)coll(S(...v),TT(v[0]),r*1.28,3.4,'#3f4b58',10);else if(!low(v[0],v[1],0))base(v[0],v[1],4.4,r*2.5,r*1.1+1,'#333e4a');}
    for(const bx of[jx-70,jx+110])if(bx<740&&!low(bx,a,0)){const b=a+da*(bx>jx?1:0);base(bx,b,20,r*3.4,r*2.7+2,pick(STEEL));base(bx+3,b,9,r*2.2,r*3.6+2,'#465260');}}
  hold(-90,790,-.46,.14);
  // くびれを渡る太い管：裂け目の上を低く渡り、両はしは板の中へ入る
  for(const[a,r,cl,bu]of[[-1.32,8,'#566a80',12],[-.72,9,'#6a7f95',16],[.4,5,'#4f6276',8],[.53,7.5,'#63788e',12],[1.66,6,'#566a7f',9]]){const V=[];for(let i=0;i<=16;i++){const t=i/16,x=752+t*186,k=Math.sin(t*PI);V.push(S(x,a+.06*Math.sin(t*5+a),-r*.9+Math.min(1,k*3)*(r*1.55)+k*bu*.6));}const w=V.map((_,i)=>r*(i>2&&i<14&&i%2?1.06:.97));tube(V,w,[cl,mul(cl,.9)],12);for(const i of[2,8,14])coll(V[i],norm(sub(V[i+1],V[i-1])),r*1.3,r*.4,'#36424f',14);for(const x of[752,938])hold(x-16,x+16,a-.13,a+.13);}

  /* ---- 装甲板：大きさをばらばらに。すき間も残す（同じ板を敷きつめるとタイルに見える） ---- */
  const TOP=[]; // 小さな丸窓を板の上に置くときの高さ
  const plate=(x0,x1,a0,a1,cr,h,col)=>{const r=rad((x0+x1)/2),E=rrect(x0,x1,a0,a1,cr,2),b=Math.min(h*.8,2.4),I=grow(E,-b),n=Math.max(2,Math.ceil((a1-a0)/.11)),nx=(x1-x0)>60?2:1,am=(a0+a1)/2;band(E,I,-.3,h,i=>mul(col,i<3||i>10?.62:.8),9);
    const ins=v=>{const w=(a1-a0)*r/2-b,u=Math.abs(v-am)*r,c1=Math.max(.05,Math.min(cr,(x1-x0)/2,(a1-a0)*r/2)-b),k=c1-(w-u);return k<=0?0:c1-Math.sqrt(Math.max(0,c1*c1-k*k));},lo=a0+b/r,hi=a1-b/r;
    for(let i=0;i<n;i++){const b0=lo+(hi-lo)*i/n,b1=lo+(hi-lo)*(i+1)/n,k0=ins(b0)+b,k1=ins(b1)+b;for(let j=0;j<nx;j++){const X=(k,t)=>x0+k+(x1-x0-2*k)*t;q([[X(k0,j/nx),b0,h],[X(k0,(j+1)/nx),b0,h],[X(k1,(j+1)/nx),b1,h],[X(k1,j/nx),b1,h]],col,9,true);}}
    // すれて白くなったふち（絵の白い線）。ところどころ途切れる
    const J=grow(E,-b-.5),J2=grow(E,-b-1.7-1.3*R());let on=R()<.92;const lc=mix(col,LITE,.8);for(let i=0;i<J.length;i++){if(R()<(on?.16:.5))on=!on;if(!on)continue;const k=(i+1)%J.length;w3([[...J[i],h+.14],[...J[k],h+.14],[...J2[k],h+.14],[...J2[i],h+.14]].map(v=>S(...v)),lc,AX(x0),0);}
    hold(x0,x1,a0,a1);OC[OC.length-1].p=1;TOP.push([x0+3,x1-3,a0+3/r,a1-3/r,h]);
    if(R()<.3&&x1-x0>26){const m=(x0+x1)/2,w=(a1-a0)*r;if(w>22){base(m,am,rr(5,12),rr(4,9),1.5,mul(col,.8),h);if(R()<.5)base(m+9,am+4/r,3,3,2.4,'#3d4854',h);}}};
  const tryP=(x,a,w,d,cr,h,k)=>{const r=rad(x),x0=x-w/2,x1=x+w/2,a0=a-d/2/r,a1=a+d/2/r,g=1.4;if(!free(x0-g,x1+g,a0-g/r,a1+g/r)||!whole(x0,x1,a0,a1))return false;for(const e of[1022,1118,1270,1286,1370,1411,1451])if(x0<e+4&&x1>e-4)return false;if(x1>1370)return false;plate(x0,x1,a0,a1,cr,h,mul(gradC(x,a),k));return true;};
  // 絵の、くびれのすぐ上に並ぶ大きなカプセル形の板2枚と、低い胴の大きな角丸の枠
  for(const sd of[1,-1]){yield;tryP(938+58,sd*.76,44,24,12,3,1.02);tryP(1050,sd*1.0,30,40,9,3.2,.9);tryP(560,sd*.55,64,30,14,2.6,1.04);tryP(448,sd*.8,52,30,13,2.6,.95);tryP(310+36,sd*1.3,34,40,12,2.4,1.05);tryP(210+26,sd*1.35,30,34,11,2.4,.96);}
  const big=[[58,46],[74,30],[40,52],[34,34],[88,24],[50,22]],sml=[[24,14],[16,22],[30,10],[12,12],[20,20],[40,9]];
  for(let k=0;k<3000;k++){yield;const x=rr(-40,1270),a=rr(-2.5,2.5),[w,d]=pick(k<1300?big:sml),s=rr(.75,1.25);if(Math.abs(a)>2.05&&R()<.6||x>1080&&R()<.55)continue;tryP(x,a,w*s,d*s,rr(2.5,k<1300?11:4),rr(1.6,k<1300?5.4:2.8),pick([.68,.8,.92,1,1.05,1.12,1.2]));if(TOP.length>420)break;}
  // 胴の板割り（作者の指示 2026-12-25「胴も」）：頭と同じ溝のパネルライン。段・くびれ・穴・管・窓・砂ぎわはよける。厚い装甲板の下にはそのまま敷く
  {const Rb=rng(77077);SC=1.35;const bad=b=>{for(const o of OC)if(!o.p&&b[0]<o[1]+.5&&b[1]>o[0]-.5&&b[2]<o[3]+.004&&b[3]>o[2]-.004)return true;for(const h of HOLE)if(b[0]<h[0]+h[2]+3&&b[1]>h[0]-h[2]-3&&ad((b[2]+b[3])/2,h[1])<h[3]+(b[3]-b[2])/2+.02)return true;if(b[0]<520)for(let i=0;i<=2;i++)for(let j=0;j<=2;j++)if(low(b[0]+(b[1]-b[0])*i/2,b[2]+(b[3]-b[2])*j/2,-1))return true;return false;};
    for(const[X0,X1]of[[2,88],[88,181],[185,216],[224,299],[325,414],[414,490],[499,532],[539,639],[643,737],[934,1018],[1022,1116],[1120,1192],[1192,1265]]){const r=rad((X0+X1)/2),am=X0<800?2.25:PI,a9=am;let a=-am;while(a<a9-.01){let e=a+(.5+.7*Rb());if(a9-e<.35)e=a9;yield*split(X0,X1,a,e,1,r,bad,(x0,x1,b0,b1,h)=>tile(S,x0,x1,b0,b1,1,1/rad((x0+x1)/2),h,gradC((x0+x1)/2,(b0+b1)/2),AX((x0+x1)/2)),Rb);a=e;}}SC=1;}
  // 段のふちと継ぎ目：明るくすれた輪と、鋲
  for(const[x,o]of[[184,.9],[218,.9],[498,.9],[533,.9],[741,.5],[912,.5],[1020,.5],[1118,.5]]){let on=true;for(let j=0;j<N;j++){yield;const a=A0(j),am=a+dA/2;if(R()<(on?.24:.34))on=!on;if(brk(x,am)||low(x,am,0))continue;if(on)q([[x-.9,a,o],[x+.9,a,o],[x+.9,a+dA,o],[x-.9,a+dA,o]],mix(gradC(x,am),LITE,.55),0);if(ad(am,PI)>.7&&j%2)base(x+(x>1200?5:4),am,1.7,1.7,1.3,mul(gradC(x,am),.6),x>1200?.2:0);}}
  // 溝に巻く管と、はしご状の留め具（絵の、低い端の近くの赤い輪。ここは鉄と銅の色）
  for(const[x,cl]of[[307,COP[1]],[317,'#4d5b6a']]){const V=[];for(let j=0;j<=44;j++){const a=-2.2+j*.1;V.push(S(x,a,3.2));}tube(V,3.6,cl,7);}
  for(let a=-2.1;a<2.15;a+=.105){if(low(312,a,0))continue;base(312,a,20,2.6,7.4,pick(['#3c4753','#4a4744','#55483f']));}
  // 小さな丸窓：船の大きさの手がかり。列と、ばらまき
  const dot=function*(x,a,s,lit){if(brk(x,a)||brk(x+3,a)||brk(x-3,a)||low(x,a,-3))return;const r=rad(x);let o=0;for(const t of TOP){yield;if(x>t[0]&&x<t[1]&&a>t[2]&&a<t[3])o=t[4];yield;}if(!o&&x>0){const m=s*1.7,t=TL.find(t=>x>t[0]&&x<t[1]&&a>t[2]&&a<t[3]);if(t){if(x-t[0]<m||t[1]-x<m||(a-t[2])*r<m||(t[3]-a)*r<m)return;o=t[4];}else if(x>1295)o=1.1;}if((!o||x>0&&!TOP.some(t=>x>t[0]&&x<t[1]&&a>t[2]&&a<t[3]))&&!free(x-s*2,x+s*2,a-s*2/r,a+s*2/r))return;const C=k=>circ(x,a,s*k,8);w3(C(1.6).map(p=>S(p[0],p[1],o+.5)),mix(gradC(x,a),LITE,.3),IX(x),0);w3(C(1).map(p=>S(p[0],p[1],o+.8)),lit?'#e6b25c':'#10141a',IX(x),0);};
  for(const sd of[1,-1])for(const row of[.42,.9,1.24,1.58,1.86]){let x=rr(60,90);while(x<1330){const n=2+Math.floor(R()*6),st=rr(5.5,8);for(let i=0;i<n;i++)(yield*dot(x+i*st,sd*row,1.15,R()<.12));x+=n*st+rr(18,80);}}
  for(let k=0;k<230;k++)(yield*dot(rr(40,1400),rr(-1.9,1.9),pick([.8,1.1,1.6,2.2]),R()<.1));

  /* ---- 安定板と方形のアンテナ ---- */
  const hc=(x,a)=>mul(gradC(x,a),.86);
  (yield*head());
  for(const[x,a,f,g,l,w0,w1,h]of[[925,-1.0,1,-.5,60,13,5,5.4],[770,-.86,1,-.7,55,12,5,5],[716,.3,1,-.5,38,9,4.5,4],[660,1.15,1,-.2,28,8,4,3.6],[520,-.7,1,-.5,36,9,4.5,4],[1010,1.86,1,.2,32,8.5,4,4]])if(!brk(x,a))fin(x,a,out(x,a,f,g),l,w0,w1,h,hc(x,a));
  fin(1078,.62,out(1078,.62,.55,1),44,10,6,4.6,hc(1078,.62),crs(TT(1078),NN(1078,.62))); // 船の軸にそって寝た板（絵の、丸窓の左上）
  // 方形のアンテナの束：台座から2〜3本、低い端のほうの空を向く（絵の、背中の左に突き出た黒い棒。先は口の開いた四角い枠）
  for(const[x,a,n,l]of[[668,-.62,3,62],[716,-.56,2,74],[752,.36,2,48],[940,-.2,3,66],[968,-.62,2,54],[450,-.62,2,46]]){const r=rad(x),d=norm(out(x,a,.72,-.8)),s=norm(crs(TT(x),NN(x,a)));base(x,a,22,n*8+6,7,pick(STEEL));base(x-2,a,13,n*7,13,'#3a4551');for(let i=0;i<n;i++){const p=add(add(S(x,a,8),s,(i-(n-1)/2)*7.5),d,-6),k=l*rr(.8,1.1);const ax=TT(x,a),pt=t=>add(p,d,k*t);prism([pt(0),pt(.4)],5.4,5.4,ax,'#39434e',.14);prism([pt(.4),pt(.86)],3.5,3.5,ax,'#2b323b');prism([pt(.38),pt(.42)],6.4,6.4,ax,'#4a5662');prism([pt(.84),pt(.88)],5,5,ax,'#4a5662');for(const e of[-1,1])prism([add(pt(.87),ax,e*1.7),add(pt(1),ax,e*1.7)],1,3.4,ax,'#434d58');prism([pt(.98),pt(1)],4.4,3.4,ax,'#434d58');}}
  for(let k=0;k<90;k++){const x=rr(120,1290),a=rr(-1.7,1.7);if(brk(x,a)||low(x,a,-5))continue;const p=S(x,a,-1),l=rr(5,17);(yield*bar(p,add(p,norm(out(x,a,1,rr(-.6,.6))),l),rr(.7,1.5),'#2d353f'));if(R()<.4)base(x,a,rr(3,8),rr(3,7),rr(2,4),pick(STEEL));}

  /* ---- 歩廊とはしご：人の大きさの手がかり ---- */
  for(const[xa,xb,a]of[[1000,1130,1.86],[560,742,1.2],[1020,1130,-1.9]]){const sg=Math.sign(a),s=lin([e3,sg]);for(let x=xa;x<xb;x+=17){if(brk(x+8,a))continue;const p=S(x,a,-1),p2=S(x+17,a,-1),m=lin([p,.5],[p2,.5]),W=9,X=lin([uh,8.8]);obx(add(m,s,W/2),X,[0,.5,0],lin([s,W/2+2]),'#6f6a5e');const e=add(m,s,W);for(const k of[-1,1]){const b=add(e,uh,k*8.4);(yield*bar(b,add(b,UP,3.4),.4,'#4b4a45'));}for(const h of[1.8,3.4])(yield*bar(add(add(e,uh,-8.4),UP,h),add(add(e,uh,8.4),UP,h),.32,'#59564e'));(yield*bar(e,add(add(m,[0,-9,0]),s,1),.7,'#474a4d'));
      if(x+17<xb){const g=add(e,uh,8.6);(yield*bar(g,add(add(g,uh,.4),UP,p2[1]-p[1]),1,'#59564e'));}if(R()<.3){obx(add(add(m,s,W*.42),[0,2.6,0]),lin([uh,3.6]),[0,2.4,0],lin([s,2.6]),pick(['#8a7558','#6d7d8c','#7c5a48']));glow(add(add(m,s,W*.42+2.8),[0,2.9,0]),.55);}}}
  // 床から船腹へ立つ足場（見張り）
  for(const[x,sd]of[[640,1],[742,1],[905,-1],[1085,-1],[700,-1]]){const p=AX(x),r=rad(x),b=add([p[0],y,p[2]],e3,sd*(r*.9+9)),top=p[1]-r*.4;if(!hshIn(b[0],b[2],20)||top-y<15||top-y>240)continue;const C=[[-5,0],[5,0],[5,10],[-5,10]].map(([i,j])=>add(add(b,uh,i),e3,sd*j));for(const k of C)(yield*bar(k,[k[0],top,k[2]],.9,'#5e4e40'));for(let h=y+10;h<top;h+=10){for(let k=0;k<4;k++){const u=C[k],v=C[(k+1)%4];(yield*bar([u[0],h,u[2]],[v[0],h,v[2]],.45,'#7a6a58'));(yield*bar([u[0],h-10,u[2]],[v[0],h,v[2]],.3,'#7a6a58'));}if(((h-y)/10)%3<.01)w3(C.map(k=>[k[0],h,k[2]]),'#8a7a62',[b[0],h-1,b[2]],0);}w3(C.map(k=>[k[0],top,k[2]]),'#8a7a62',[b[0],top-1,b[2]],0);(yield*bar([C[1][0],top,C[1][2]],S(x,sd*1.95,-2),1,'#5e4e40'));(yield*bar([C[0][0],top,C[0][2]],S(x-4,sd*1.95,-2),1,'#5e4e40'));glow([b[0],top+1.4,b[2]],1.4);}

  /* ---- 船の下：黒い機械のかたまり（絵の、くびれの下にびっしり詰まった影） ---- */
  const bot=(x,l)=>{const p=AX(x),r=rad(x);return Math.abs(l)>r*.97?null:p[1]-Math.sqrt(r*r-l*l)/Math.cos(HSH.T+hshBendA(x));},DK=['#23272d','#2d3239','#1c1f24','#373b41','#3a322d','#2a2523'];
  const SCR=HSH.SCR=[];/* 床に立つ物の足元 [x,z,半径]（街の真ん中から）。通りはここで切れる（hszScr） */for(let k=0;k<400;k++){yield;const x=rr(640,1075),r=rad(x),sg=R()<.62?1:-1,l=sg*r*Math.sqrt(rr(.02,.92)),t=bot(x,l),p=add([AX(x)[0],y,AX(x)[2]],e3,l);if(t==null||!hshIn(p[0],p[2],6)||t-y<5)continue;const H=t-y,w=rr(3,9),d=rr(3,9),dn=1-smooth01((x-860)/215);
    if(k%3===0){const h=Math.min(H,rr(9,34)*(.4+.9*dn)),m=[p[0],t-h/2+3,p[2]];if(k%2)obx(m,lin([uh,w]),[0,h/2+3,0],lin([e3,d]),pick(DK));else tube([[p[0],t+5,p[2]],[p[0],t-h,p[2]],[p[0],t-h-3,p[2]]],[w*.7,w*.7,w*.4],pick(DK),9,{cap:1});} // 船からぶら下がる機械
    else{let h=Math.min(H+2,rr(6,16)+H*rr(.1,.95)*dn),b=-1,o=[p[0],p[2]],yw=rr(-.5,.5)*(k%4?.4:3),X=norm(lin([uh,Math.cos(yw)],[e3,Math.sin(yw)])),Z=crs(X,UP),W=w*rr(.9,1.5),D=d*rr(.9,1.5);while(b<h-1){yield;const q=Math.min(h-b,rr(4,15));if(b<5)SCR.push([o[0]-c.x,o[1]-c.z,Math.max(W,D)*1.1]);const cl=pick(DK),cy=y+b+q/2,m=[o[0],cy,o[1]],rd=R()<.24;if(rd)tube([[o[0],y+b-.4,o[1]],[o[0],y+b+q,o[1]]],Math.min(W,D),[cl],10,{cap:1});else{obx(m,lin([X,W]),[0,q/2,0],lin([Z,D]),cl);if(q>6){const e=R()<.5?1.06:.94,z=y+b+q*rr(.25,.75);obx([o[0],z,o[1]],lin([X,W*1.05]),[0,.7,0],lin([Z,D*1.05]),mul(cl,1.5));if(R()<.6)for(const u of[-.55,-.1,.4])obx(add(add([o[0],y+b+q*.45,o[1]],Z,-Math.sign(Z[0]*e3[0]+Z[2]*e3[2])*-sg*D),X,u*W),lin([X,W*.14]),[0,q*.3,0],lin([Z,.7*e]),mul(cl,1.35));}}
        if(R()<.22)glow(add(add([o[0],y+b+q*.6,o[1]],e3,sg*(Math.max(W,D)+.3)),uh,rr(-.4,.4)*W),.7);b+=q;W*=rr(.62,1.08);D*=rr(.62,1.08);o=[o[0]+rr(-1,1)*w*.25,o[1]+rr(-1,1)*w*.25];}if(h<H-4)for(let i=0;i<2;i++)if(R()<(H-h>70?.2:.75))tube([[o[0],y+h-2,o[1]],[o[0]+rr(-1,1),y+h+(H-h)*.5,o[1]+rr(-1,1)],[o[0]+rr(-7,7),t+3,o[1]+rr(-7,7)]],rr(.7,2),pick([DK[1],DK[3],'#4d5863',COP[2]]),6);}}
  for(let k=0;k<46;k++){const x=rr(660,1000),l=rr(-.9,.9)*rad(x),t=bot(x,l),x2=x+rr(20,70),l2=l+rr(-24,24),t2=bot(x2,l2);if(t==null||t2==null)continue;const z=rr(3,18),p=add([AX(x)[0],t-z,AX(x)[2]],e3,l),e=add([AX(x2)[0],t2-z,AX(x2)[2]],e3,l2);if(p[1]<y+2)continue;const V=[[p[0],t+3,p[2]],[p[0],t-z*.6,p[2]],p,e,[e[0],t2-z*.6,e[2]],[e[0],t2+3,e[2]]];tube(V,rr(1.3,3.6),pick([...DK,'#4d5863',COP[2]]),7);} // 腹の下をはう管

  /* ---- 砂に埋まった所：船の腹と背に砂が寄りかかる（作者の指示 2026-12-18「接地面を地面に埋まっているように」「地面の下までずっと繋がっているように」） ---- */
  {const sand=function*(p,k){return (SURF[surfAt(p[0],p[2])]||SURF[1]).col.map(v=>clamp(v*k*1.18,0,255));},K4=[.97,1.02,1];
    // H＝船の上の砂のへり、C＝船と地面の境、od・w＝外への向きと広さ
    const row=(H,C,od,w)=>{const at=(k,u)=>{const p=[C[0]+od[0]*w*k,0,C[2]+od[2]*w*k];p[1]=gy(p)+(H[1]-C[1])*u+(k<1?1.2-k:-7);return p;};return[H,at(.3,.55),at(.65,.18),at(1,0)];};
    const lay=function*(A,B,k){for(let i=0;i<3;i++){const m=lin([A[i],.5],[B[i+1],.5]);w3([A[i],B[i],B[i+1],A[i+1]],(yield*sand(B[i],K4[i]+k)),[m[0],m[1]-300,m[2]],0);G[G.length-1].air=1;}}; // air＝遠い地面と入れ替えて外す相手（map.js の trimGround）にしない
    for(const sg of[-1,1]){const Q=(x,t)=>S(x,sg*t,0),ft=(x,t)=>{const p=Q(x,t);return p[1]-gy(p);};let pv=null;for(let x=-180;x<=630;x+=4){yield;const s=Q(x,PI/2);if(hshIn(s[0],s[2],-90)||!(ft(x,0)>.5&&ft(x,PI)<0)){pv=null;continue;}let a=0,b=PI;for(let i=0;i<18;i++){const m=(a+b)/2;if(ft(x,m)>0)a=m;else b=m;}const t=(a+b)/2;const r=rad(x),nz=clamp(.5+.35*Math.sin(x*.07+sg*1.7)*Math.cos(x*.023)+.18*Math.sin(x*.11+sg),0,1),H=S(x,sg*Math.max(.05,t-Math.min(.6,13/r)*(.6+.8*nz)),.9),C=Q(x,t),n=norm([H[0]-AX(x)[0],0,H[2]-AX(x)[2]]),o=norm(lin([n,1],[e3,sg])),rw=row(H,C,o,22+26*nz);if(pv)(yield*lay(pv,rw,.03*Math.sin(x*.3)));pv=rw;}}
    // 低い端の背：砂の舌が船の上へのび上がる。境の線は波うつ
    let pv=null,ph=0;for(let a=-1.02;a<=1.021;a+=.034){const f=x=>{const p=S(x,a,0);return p[1]-gy(p);};let hi=560;if(f(hi)<0){pv=null;continue;}while(hi>-340&&f(hi-3)>0){yield;hi-=3;}if(Math.abs(hi-ph)>50)pv=null;ph=hi; // 高い側から下りて、最初に砂へ入る所（砂がでこぼこで境が何か所もあるため、二分では飛ぶ）
      const nz=.5+.3*Math.sin(a*7+1)+.2*Math.sin(a*17),fa=smooth01((1.03-Math.abs(a))/.3),H=S(hi+2+(28+44*nz)*fa,a,1.2),C=S(hi,a,0),d=norm(lin([uh,-Math.cos(a)],[e3,Math.sin(a)])),rw=row(H,C,d,30+26*nz);if(pv)(yield*lay(pv,rw,.02*Math.sin(a*30)));pv=rw;}
    // 半分埋まった船のかけら
    for(let k=0;k<34;k++){const x=rr(-190,330),sg=k%2?1:-1,p=add(AX(x),e3,sg*(rad(x)*.7+rr(26,95)));if(hshIn(p[0],p[2],-60))continue;const g=gy(p),yw=R()*6.28,b=rr(2.5,8),X=[Math.cos(yw)*b,rr(-.4,.5)*b,Math.sin(yw)*b],Z=[-Math.sin(yw)*b*.6,rr(.1,.5)*b,Math.cos(yw)*b*.6],Y=norm(crs(Z,X));obx([p[0],g+b*.05,p[2]],X,lin([Y,.6]),Z,mul(pick(['#6f8db2','#5b7ea8','#4d5863']),rr(.8,1.1)),10);}}
  for(let i=0;i<G.length;i+=900){yield;P.push(partOf(G.slice(i,i+900)));}P.push(partOf([].concat(...EM),{em:1,glow:.6}));}
// 船の軸の場所を、面を描くプログラムへ渡す（js/wall-gl.js の shipMat。船が動かないので1度だけ）
function hshUni(){if(PM.shp)return;PM.shp=1;const u=PM.u,B=HSH.B,ax=(x,d)=>{const p=hshW(x,0,0),q=hshW(x+d,0,0);return[p,norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]])];},a=ax(B.x0-2,-60),b=ax(B.x1,60);gl.useProgram(PM.p);for(const[k,v]of[['uShC',a[0]],['uShA',a[1].map(v=>-v)],['uShD',b[0]],['uShB',b[1]]])if(u[k])gl.uniform3fv(u[k],v);}
