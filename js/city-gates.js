/* 街の壁・門・地下道の入口（作者の指示 2026-12-23）
   ・ルーメ：クレーターのふち全周に、白灰色の盛り土の形の壁（上がなめらかな曲線）。街道の所に、丸屋根の軒のアーチと同じ形の門
   ・ヴァラ：赤と土色の段々の城壁と、斜面のまっすぐな赤いピラミッドの塔。門から赤いピラミッドの大きな穴まで道を敷き、穴の中で街に入る
   ・チャルカム：丸屋根の丘に、丸屋根の土台へ入る地下道の口。その中で街に入る
   形と当たりの計算は同じ式を使う（見える壁と、止まる所をずらさないため）。map.js の cityAt・hitRock・lumOut・valOut・chkOut から呼ぶ */
const cgQ=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
// 面の道具：A(o,s,y)＝門の座標（o＝外向き、s＝横）を街の座標にする
function cgKit(face,A){const q=(P,col,ref)=>face(P.map(p=>A(...p)),col,A(...ref));
  const box=(o0,o1,s0,s1,y0,y1,col,top,o)=>{const m=[(o0+o1)/2,(s0+s1)/2,(y0+y1)/2],C=[[o0,s0],[o1,s0],[o1,s1],[o0,s1]];for(let i=0;i<4;i++){const a=C[i],b=C[(i+1)%4];q([[...a,y0],[...b,y0],[...b,y1],[...a,y1]],i%2?col:cgM(col,0.88),m);}q(C.map(p=>[...p,y1]),top||cgM(col,1.1),m);if(o)q(C.map(p=>[...p,y0]),cgM(col,0.6),m);};
  const oct=(o,s,y,r,col,nx)=>q(Array.from({length:8},(_,i)=>[o,s+Math.cos(i*Math.PI/4+0.39)*r,y+Math.sin(i*Math.PI/4+0.39)*r]),col,[o-(nx||1)*5,s,y]);
  return{q,box,oct};}
const cgM=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255)),cgX=(a,b,t)=>lerp3(Array.isArray(a)?a:hx(a),Array.isArray(b)?b:hx(b),clamp(t,0,1));
// ================= ルーメ =================
const LUW={top:36,di:-4,dw:100,hw:27,GO:34,RL:240}; // 壁：ふちからの高さ・内のすそ・外のすそ、門：口の半分の幅・奥行きの半分
function lumGates(){if(LUM.GT)return LUM.GT;if(!LUM.c)return[];const c=LUM.c,L=lumRamp();return LUM.GT=L.map(q=>{const a=q.A[0],b=q.A[1],l=Math.hypot(a[0]-b[0],a[1]-b[1])||1,ux=(a[0]-b[0])/l,uz=(a[1]-b[1])/l;return{x:a[0],z:a[1],ux,uz,a:Math.atan2(a[1],a[0]),y:groundH(c.x+a[0],c.z+a[1])-c.h};});}
function lumGateL(g,x,z){const dx=x-g.x,dz=z-g.z;return[dx*g.ux+dz*g.uz,-dx*g.uz+dz*g.ux];} // [外へ, 横]
// 壁の内と外のすそ（門の近くは外へずらし、ふちの上の道をあける）
// 門の床と、門の前の道をならす（砂の筋が道を横切って、道が埋まって見えたため）。[高さ, 効き]
function lumFlat(dx,dz){if(!LUM.FL){if(LUM.flBusy||typeof MAP==='undefined'||!MAP.roads||!MAP.roads.length)return null;LUM.flBusy=true;const o=TERDRAW;TERDRAW=true;const c=LUM.c;LUM.FL=lumGates().map(g=>[g,groundH(c.x+g.x+g.ux*LUW.RL,c.z+g.z+g.uz*LUW.RL)-c.h]);TERDRAW=o;LUM.flBusy=false;}
  for(const[g,y1]of LUM.FL){const[o,s]=lumGateL(g,dx,dz),b=Math.abs(s);if(b>46||o<-LUW.GO-22||o>LUW.RL)continue;const t=smooth01((o-LUW.GO)/(LUW.RL-LUW.GO));return[g.y+(y1-g.y)*t,(1-smooth01((b-LUW.hw)/17))*(1-smooth01((-LUW.GO-4-o)/18))*(1-smooth01((o-LUW.RL+50)/50))];}return null;}
function lumWallR(a){let k=0;for(const g of lumGates())k=Math.max(k,smooth01((135-Math.abs(cgQ(a,g.a))*LMZ.RP)/70));return[LMZ.RP+LUW.di+50*k,LMZ.RP+LUW.dw+20*k];}
function lumWallHit(x,z,m){const c=LUM.c;if(!c)return false;const dx=x-c.x,dz=z-c.z;if(Math.abs(dx)>900||Math.abs(dz)>900)return false;const d=lumD(dx,dz);if(d>LMZ.RP+140)return false;m=Math.min(m||0,LUW.hw-9);
  for(const g of lumGates()){const[o,s]=lumGateL(g,dx,dz);if(o>LUW.GO&&o<LUW.GO+50&&Math.abs(s)<=LUW.hw-m)return false;/* 門の前はすそが届いても通れる */if(Math.abs(s)<70&&Math.abs(o)<=LUW.GO+2)return Math.abs(s)>LUW.hw-m||o<-LUW.GO+4;}
  return d<lumWallR(Math.atan2(dz,dx))[1]+m*0.6;}
function lumAtGate(x,z){const c=LUM.c;if(!c)return null;for(const g of lumGates()){const[o,s]=lumGateL(g,x-c.x,z-c.z);if(o>-LUW.GO-6&&o<120&&Math.abs(s)<60)return g;}return null;}
function* lumWallParts({R,face,efc,ghT,K}){const Z=LMZ,GT=lumGates(),BC=hx('#dcdedd'),SAND=hx('#c39c6c'),rr=(a,b)=>a+(b-a)*R(),NS=396,NP=15;
  // 断面：内のすそから立ち上がり、丸い頂を越えて、外へゆるく下りる
  const col=function*(i){const a=i/NS*6.2832,k=K(a),[d0,d1]=lumWallR(a),ca=Math.cos(a)*k,sa=Math.sin(a)*k,G=d=>ghT(ca*d,sa*d),g0=G(d0),g1=G(d1),T=Z.LIP+LUW.top,O=[];for(let j=0;j<=NP;j++){yield;const t=j/NP,u=1-Math.cos(Math.PI*t),w=u/2;/* 端ほど細かく */const d=d0+(d1-d0)*w,e=w<0.36?1-w/0.36:(w-0.36)/0.64,fo=Math.pow(1-Math.pow(e,w<0.36?2.6:2.05),w<0.36?0.62:0.92),/* 外は、頂が丸く、すそへ長く引く土手の形 */f=w<0.36?fo:fo*0.35+0.65*(0.5+0.5*Math.cos(Math.PI*Math.pow(e,0.92))),b=w<0.36?g0:g1;O.push([ca*d,(j===0||j===NP?-7:0)+b+(T-b)*f,sa*d,w]);}return O;};
  const C=[];for(let i=0;i<NS;i++)C.push((yield*col(i)));const at=(i,j)=>C[(i%NS+NS)%NS][clamp(j,0,NP)],gin=(p)=>GT.some(g=>{const l=lumGateL(g,p[0],p[2]);return Math.abs(l[0])<90&&Math.abs(l[1])<56;});
  const vn=(i,j)=>{const a=at(i-1,j),b=at(i+1,j),e=at(i,j-1),f=at(i,j+1);let n=norm([(b[1]-a[1])*(f[2]-e[2])-(b[2]-a[2])*(f[1]-e[1]),(b[2]-a[2])*(f[0]-e[0])-(b[0]-a[0])*(f[2]-e[2]),(b[0]-a[0])*(f[1]-e[1])-(b[1]-a[1])*(f[0]-e[0])]);const p=at(i,j),r=Math.hypot(p[0],p[2]),up=[p[0]/r*(p[3]-0.36),0.5,p[2]/r*(p[3]-0.36)];if(n[0]*up[0]+n[1]*up[1]+n[2]*up[2]<0)n=n.map(v=>-v);return n;};
  // 色：白灰色の打ち放し。下ほど砂をかぶり、上から雨だれと錆の筋
  const cc=(i,j)=>{const p=at(i,j),w=p[3],n=fbm(p[0]/34,p[2]/34+p[1]/20,3301,3),st=Math.max(0,fbm(i*0.9,w*1.5,3307,2)-0.12)*1.4,sd=smooth01((w-0.74+n*0.4)/0.24);let k=cgM(BC,0.96+n*0.22+0.05*Math.sin(w*9));k=lerp3(k,hx('#7d776f'),clamp(st*(w>0.36?1:0.7),0,0.26));k=lerp3(k,SAND,w>0.5?sd*0.85:0);return k;};
  const N=C.map((_,i)=>Array.from({length:NP+1},(_,j)=>vn(i,j))),CO=C.map((_,i)=>Array.from({length:NP+1},(_,j)=>cc(i,j)));
  let fc=0;yield;for(let i=0;i<NS;i++){const i1=(i+1)%NS;if(gin(at(i,7))&&gin(at(i1,7)))continue;for(let j=0;j<NP;j++){const I=[[i,j],[i1,j],[i1,j+1],[i,j+1]],V=I.map(q=>at(...q).slice(0,3)),m=at(i,7),ref=[m[0]*0.995,m[1]-70,m[2]*0.995];const F=face(V,BC,j<3?[m[0],V[0][1],m[2]]:j>NP-4?[m[0],V[0][1]-6,m[2]]:ref,1);
        F.vn=(yield*gMap(I,function*(q){return [...N[q[0]][q[1]],...CO[q[0]][q[1]].map(v=>v/255)];}));fc++;}
      // 型枠の継ぎ目：12区切り（約40m）ごとに、断面にそった低い帯。細かく入れると太い管に見える
      if(i%12===0){const p=at(i,7),r=Math.hypot(p[0],p[2]),tx=-p[2]/r,tz=p[0]/r;for(let j=1;j<NP-1;j++){const a=at(i,j),b=at(i,j+1),na=N[i][j],nb=N[i][j+1],h=0.7,w=1.8,Pq=(a,n,s,o)=>[a[0]+tx*s*w+n[0]*o,a[1]+n[1]*o,a[2]+tz*s*w+n[2]*o],k=0.86+0.06*(i%2);face([Pq(a,na,-1,h),Pq(a,na,1,h),Pq(b,nb,1,h),Pq(b,nb,-1,h)],cgM(CO[i][j],k*1.08),[a[0]-na[0]*9,a[1]-na[1]*9,a[2]-na[2]*9]);for(const s of[-1,1])face([Pq(a,na,s,h),Pq(b,nb,s,h),Pq(b,nb,s,-0.4),Pq(a,na,s,-0.4)],cgM(CO[i][j],0.92),[a[0],a[1],a[2]]);}
        // 頂の灯り
        if(i%12===0){const t=at(i,6);cgPost(face,efc,t[0],t[1]-1,t[2],6.5);}}
      // 人の大きさの物：点検の扉・はしご・水抜きの管・船の外板のつぎ当て
      if(i%6===2&&R()<0.8){const an=(i+0.5)/NS*6.2832,j=NP-4,p=at(i,j),n=N[i][j],r=Math.hypot(p[0],p[2]),ux=p[0]/r,uz=p[2]/r,Al=(o,s,y)=>[p[0]+ux*o-uz*s,p[1]+y,p[2]+uz*o+ux*s],KT=cgKit(face,Al);
        if(R()<0.42){/* 出入りの小屋形の口 */KT.box(-8,9,-4.5,4.5,-44,6.5,'#a2a8b0','#8c929b');for(let k=0;k<8;k++)KT.box(9+k*2,11+k*2,-3,3,-46,-9-k*1.6,'#b4b8b8','#c8cccc');/* 砂へ下りる段 */KT.q([[9.1,-1.6,-9],[9.1,1.6,-9],[9.1,1.6,2.6],[9.1,-1.6,2.6]],'#4a525e',[0,0,0]);KT.box(9,10.5,-2.6,2.6,3.2,3.9,'#7a8290');efc([[9.2,2.2,1.6],[9.2,3,1.6],[9.2,3,2.4],[9.2,2.2,2.4]].map(v=>Al(...v)),'#ffd890',Al(0,2.6,2));}
        else if(R()<0.6){/* 水抜きの太い管と錆の筋 */for(const s of[-6,0,6]){const y=rr(2,9);KT.box(-16,5.5+rr(0,1.5),s-1,s+1,y-10,y-8,'#6d7684','#7d8694',1);KT.box(-16,1.4,s-1.8,s+1.8,y-10.8,y-7.2,'#a4a9ac','#b8bcbc',1);}}
        else{/* つぎ当ての板 */const j0=5+Math.floor(R()*4),S=1+Math.floor(R()*2);for(let q=0;q<S;q++){const a=at(i+q,j0),b=at(i+q+1,j0),c=at(i+q+1,j0+2),d=at(i+q,j0+2),up=(p,n)=>[p[0]+n[0]*0.8,p[1]+n[1]*0.8,p[2]+n[2]*0.8],V=[up(a,N[(i+q)%NS][j0]),up(b,N[(i+q+1)%NS][j0]),up(c,N[(i+q+1)%NS][j0+2]),up(d,N[(i+q)%NS][j0+2])];if(gin(a)||gin(b))continue;const cl=['#7f8f9c','#8c5a3e','#97a0a8'][Math.floor(R()*3)];face(V,cl,[a[0],a[1]-60,a[2]]);const M=V.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4,s[2]+p[2]/4],[0,0,0]);for(let e=0;e<4;e++){const u=V[e],v=V[(e+1)%4],dn=p=>[p[0],p[1]-2.2,p[2]];face([u,v,dn(v),dn(u)],cgM(cl,0.6),M);}}}}
  }
  for(const g of GT){yield;wlm(11.2,()=>lumGatePart(g,{R,face,efc:(...a)=>wlm(0,()=>efc(...a))}));}return fc;}
function cgPost(face,efc,x,y,z,h){for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]])face([[x+(a-b)*0.16,y,z+(b+a)*0.16],[x+(a+b)*0.16,y,z+(b-a)*0.16],[x+(a+b)*0.16,y+h,z+(b-a)*0.16],[x+(a-b)*0.16,y+h,z+(b+a)*0.16]],'#59616c',[x,y+h/2,z]);for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]])efc([[x+a*0.6-b*0.6,y+h,z+b*0.6+a*0.6],[x+a*0.6+b*0.6,y+h,z+b*0.6-a*0.6],[x+a*0.6+b*0.6,y+h+0.9,z+b*0.6-a*0.6],[x+a*0.6-b*0.6,y+h+0.9,z+b*0.6+a*0.6]],'#ffe0a0',[x,y+h+0.4,z]);}
// 門：丸屋根の軒のアーチ（まん中が平らで、両はしが急に下がる曲線）・2本ずつの柱・継ぎ目のある丸い屋根・丸い窓
function lumGatePart(g,{R,face,efc}){const A=(o,s,y)=>[g.x+g.ux*o-g.uz*s,g.y+y,g.z+g.uz*o+g.ux*s],{q,box,oct}=cgKit(face,A),E=cgKit(efc,A),hw=LUW.hw,D=LUW.GO,W=64,H0=54,ys=H0-17,hs=50,N=24;
  const DM=hx('#d0d3d3'),DL=hx('#e2e4e3'),CO='#dcdedd',CA='#c8cbcb',AR='#d6d9d8';
  const op=t=>[hw*(2*t-1),H0-17*Math.pow(Math.abs(2*t-1),2.5)],ou=(t,k)=>[-W*Math.cos(Math.PI*t)*(k||1),hs+40*Math.sin(Math.PI*t)*(k||1)];
  for(const sd of[1,-1]){const o=D*sd,ref=[0,0,30];// 正面と裏の面
    for(let i=0;i<N;i++){const a=op(i/N),b=op((i+1)/N),c=ou((i+1)/N),d=ou(i/N),m0=[(a[0]+d[0])/2,(a[1]+d[1])/2],m1=[(b[0]+c[0])/2,(b[1]+c[1])/2];q([[o,...a],[o,...b],[o,...m1],[o,...m0]],cgM(AR,i%2?1.04:1.12),ref);q([[o,...m0],[o,...m1],[o,...c],[o,...d]],cgM(DL,i%2?0.95:1.02),ref);}
    for(const s of[-1,1]){q([[o,s*hw,-6],[o,s*W,-6],[o,s*W,hs],[o,s*hw,ys]],cgM(CO,1.02),ref);
      // 2本ずつの柱、台石、柱の頭
      for(const p of[hw+9,hw+24]){const o0=sd>0?D:-D-9,o1=o0+9;box(o0,o1,s*p-4.5,s*p+4.5,-6,ys+8,CO);box(o0-(sd>0?0:2),o1+(sd>0?2:0),s*p-6.4,s*p+6.4,-6,7,CA);box(o0-(sd>0?0:2),o1+(sd>0?2:0),s*p-6.4,s*p+6.4,ys+1,ys+9,CA,null,1);for(let y=12;y<ys;y+=8)box(o0-(sd>0?-9:0.3),o0+(sd>0?9.3:0),s*p-4.7,s*p+4.7,y,y+0.7,'#7a828f');}}
    // 口をふちどる厚い枠
    const F=3.4,o2=o+sd*3;for(let i=0;i<N;i++){const a=op(i/N),b=op((i+1)/N),u=[a[0]*(1+F/hw),a[1]+F],v=[b[0]*(1+F/hw),b[1]+F],cl=cgM('#c4c8c9',i%3?1:0.9);q([[o2,...a],[o2,...b],[o2,...v],[o2,...u]],cl,ref);q([[o,...u],[o,...v],[o2,...v],[o2,...u]],cgM(cl,1.1),[o,0,10]);q([[o,...a],[o,...b],[o2,...b],[o2,...a]],cgM(cl,0.55),[o,0,H0+30]);}
    for(const s of[-1,1])box(Math.min(o,o2),Math.max(o,o2),s>0?hw:-hw-F,s>0?hw+F:-hw,-6,ys+F,'#c4c8c9');
    // 軒の帯（灯りの列）と、丸い窓
    {const o0=sd>0?D:-D-6,y0=H0+7;box(o0,o0+6,-W*0.93,W*0.93,y0,y0+5,'#a4a9ac','#c8cbcb',1);const of=sd>0?D+6.1:-D-6.1;for(let s=-W*0.88;s<W*0.86;s+=9)if(R()<0.3)E.q([[of,s,y0+1.6],[of,s+4.5,y0+1.6],[of,s+4.5,y0+3.2],[of,s,y0+3.2]],'#ffd890',ref);
      for(const[s,y,r]of[[0,y0+14,4],[-17,y0+12.5,3.4],[17,y0+12.5,3.4],[-33,y0+9.6,2.8],[33,y0+9.6,2.8]]){oct(o+sd*0.35,s,y,r*1.35,'#6a7488',sd);R()<0.15?E.oct(o+sd*0.6,s,y,r,'#e2b56c',sd):oct(o+sd*0.6,s,y,r,'#232936',sd);}}}
  // 丸い屋根（1つおきに高い継ぎ目）、軒の出、横の壁
  const OS=[-D-5,-D+4,-D*0.4,0,D*0.4,D-4,D+5];for(let k=0;k+1<OS.length;k++)for(let i=0;i<N;i++){const r=k%2?1.035:1.0,a=ou(i/N,r),b=ou((i+1)/N,r);q([[OS[k],...a],[OS[k],...b],[OS[k+1],...b],[OS[k+1],...a]],cgX(DM,DL,(i%2?0.2:0.5)+0.35*Math.sin(i/N*Math.PI)),[0,0,10]);for(const e of[k,k+1]){const c=ou(i/N,0.93),d=ou((i+1)/N,0.93);q([[OS[e],...a],[OS[e],...b],[OS[e],...d],[OS[e],...c]],'#a4a9ac',[(OS[k]+OS[k+1])/2,0,hs]);}}
  for(const s of[-1,1])q([[-D,s*W,-8],[D,s*W,-8],[D,s*W,hs],[-D,s*W,hs]],CO,[0,0,20]);
  {const z=hs+41;box(-7,7,-7,7,z-3,z+5,'#7a8498','#9aa4b8');box(-3,3,-3,3,z+5,z+10,'#8a94a8');E.box(-1.6,1.6,-1.6,1.6,z+10,z+12.4,'#ffd080');box(-0.3,0.3,-0.3,0.3,z+12,z+30,'#59616c');}
  // 口の中：アーチ形の天井、骨組みの輪、灯り、両わきの歩道、上に引き上げた大扉
  const IS=[-D,-D/2,0,D/2,D];for(let k=0;k<4;k++){for(let i=0;i<N;i++){const a=op(i/N),b=op((i+1)/N);q([[IS[k],...a],[IS[k],...b],[IS[k+1],...b],[IS[k+1],...a]],cgM('#a6abad',0.85+0.12*(k%2)+0.05*(i%2)),[0,0,H0+60]);}for(const s of[-1,1])q([[IS[k],s*hw,-6],[IS[k+1],s*hw,-6],[IS[k+1],s*hw,ys],[IS[k],s*hw,ys]],cgM('#b0b5b6',k%2?0.93:1),[0,s*(hw+20),10]);}
  for(const o of[-D*0.62,-D*0.1,D*0.42]){for(let i=0;i<N;i++){const f=t=>{const p=op(t);return[p[0]*0.94,p[1]-1.8];},a=op(i/N),b=op((i+1)/N),c=f(i/N),d=f((i+1)/N);q([[o-1.4,...c],[o+1.4,...c],[o+1.4,...d],[o-1.4,...d]],'#545d6b',[0,0,H0+60]);for(const e of[-1.4,1.4])q([[o+e,...a],[o+e,...b],[o+e,...d],[o+e,...c]],'#626b7a',[o,0,H0]);}for(const s of[-1,1]){box(o-1.4,o+1.4,s>0?hw-1.7:-hw,s>0?hw:-hw+1.7,-6,ys,'#626b7a');const e=s*(hw-1.75);E.q([[o-0.7,e,12],[o+0.7,e,12],[o+0.7,e,17],[o-0.7,e,17]],'#ffe0a0',[o,s*(hw+9),14]);}}
  for(const s of[-1,1]){box(-D-2,D+4,s>0?hw-6:-hw,s>0?hw:-hw+6,-8,0.9,'#8d929a','#9aa0a8');for(let o=-D;o<D;o+=6)box(o,o+3,s>0?hw-6.3:-hw+6,s>0?hw-6:-hw+6.3,-2,0.95,'#c8a03c');}
  // 大扉のすそ：厚い鉄の歯と警告のしま
  // すそはアーチの曲線にそわせる（角ばった段にすると、手前のアーチと合わない）
  for(let i=0;i<N;i++){const a=op(i/N),b=op((i+1)/N),dn=(p,k)=>[p[0]*0.985,p[1]-k],o=-D*0.8,c=Math.floor(i/2)%2?'#c8a03c':'#4a4642';q([[o+4,...dn(a,0)],[o+4,...dn(b,0)],[o+4,...dn(b,5)],[o+4,...dn(a,5)]],'#7a8084',[-D-9,0,H0]);q([[o,...dn(a,0)],[o,...dn(b,0)],[o,...dn(b,5)],[o,...dn(a,5)]],'#7a8084',[D,0,H0]);q([[o,...dn(a,5)],[o,...dn(b,5)],[o+4,...dn(b,5)],[o+4,...dn(a,5)]],'#5c6266',[0,0,H0+40]);q([[o+4.1,...dn(a,3.6)],[o+4.1,...dn(b,3.6)],[o+4.1,...dn(b,4.9)],[o+4.1,...dn(a,4.9)]],c,[-D-9,0,H0]);}
  // 壁との受け：壁の断面より一回り大きい、2段の厚い輪で抱える
  for(const s of[-1,1])for(const[s0,s1,k]of[[W-3,W+7,1.13],[W+7,W+13,1.06]]){const n=16,pf=t=>{const u=2*t-1;return[-1+u*48*k,-9+53*k*Math.pow(1-Math.pow(Math.abs(u),2.3),0.62)];},c0=Math.min(s*s0,s*s1),c1=Math.max(s*s0,s*s1);for(let i=0;i<n;i++){const a=pf(i/n),b=pf((i+1)/n);q([[a[0],c0,a[1]],[b[0],c0,b[1]],[b[0],c1,b[1]],[a[0],c1,a[1]]],cgM(CO,i%2?1:0.96),[0,(c0+c1)/2,-20]);q([[a[0],s*s1,a[1]],[b[0],s*s1,b[1]],[b[0],s*s1,-9],[a[0],s*s1,-9]],cgM(CA,1),[0,0,10]);}}
  // 門から坂へ下りる道の両わきの灯り（尾根の先でも道の続きが分かるように）
  {const L=lumRamp()[lumGates().indexOf(g)];if(L){const P=stCurve(L.A);let l=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;l+=d;if(l<20)continue;l=0;const nx=-(b[1]-a[1])/d,nz=(b[0]-a[0])/d;if(Math.hypot(b[0]-g.x,b[1]-g.z)<D+8)continue;for(const s of[-1,1]){const x=b[0]+nx*s*8.5,z=b[1]+nz*s*8.5;cgPost(face,efc,x,groundH(LUM.c.x+x,LUM.c.z+z)-LUM.c.h-1,z,9);}}}}
  // 門の前の砂よけの低い袖壁と、道の両わきの灯り
  for(const s of[-1,1]){for(let k=0;k<6;k++){/* つながった斜めの壁。12ごとに太い柱 */const o0=D+k*13.5,o1=o0+13.5,T=o=>10-(o-D)*0.17,w=o=>hw+2+(o-D)*0.1,P=(o,i,y)=>[o,s*(w(o)+i*3.2),y];q([P(o0,0,T(o0)),P(o1,0,T(o1)),P(o1,1,T(o1)),P(o0,1,T(o0))],'#dcdedd',[o0,s*hw,-20]);for(const i of[0,1])q([P(o0,i,-26),P(o1,i,-26),P(o1,i,T(o1)),P(o0,i,T(o0))],k%2?'#c8cbcb':'#d2d5d4',P(o0+6,i?-3:4,0));box(o1-1.6,o1+1.6,s>0?w(o1)-0.8:-w(o1)-4,s>0?w(o1)+4:-w(o1)+0.8,-26,T(o1)+1.8,'#c0c4c4','#e2e4e3');}for(const o of[D+20,D+56]){const p=A(o,s*(hw+4.6),4);cgPost(face,efc,p[0],p[1]-1,p[2],9);}}
  // 通行所の小屋（後付け。船の外板）
  {const s=hw+16;box(D+14,D+26,s-6,s+7,-14,8.5,'#7f8f9c','#8c5a3e');q([[D+13.9,s-3,0],[D+13.9,s,0],[D+13.9,s,5.4],[D+13.9,s-3,5.4]],'#33302c',[D+20,s,2]);E.q([[D+17,s-6.1,3.4],[D+22,s-6.1,3.4],[D+22,s-6.1,6],[D+17,s-6.1,6]],'#ffce80',[D+20,s,4]);box(D+12,D+28,s-7.4,s+8.4,8.5,9.3,'#6a4030');}}
// ================= ヴァラ =================
/* 城壁は、ふもとのスラムの外側を囲む（作者の指示 2026-12-27「ヴァラの門と城壁を大きく広げて、スラムを中に描き直して」）。
   GK＝門の形の倍率、HW・D＝門の口の半分の幅・奥行きの半分（倍率をかけた後）、WK＝壁の高さの倍率、R0＝街の真ん中から壁まで。
   W0＝前の壁のあった線（街のすそからの離れ）。今は、すそを回る広い通りの線として使う */
const VWL={W0:130,GK:1.4,HW:50,D:42,WK:1.3,R0:1395};
// 壁の線（向き t）：ゆるくうねる輪。北西の「積み重なった塔の丘」（中心から1606m・219°）の手前だけ内へよける
function valRO(t){const d=Math.atan2(Math.sin(t-3.822),Math.cos(t-3.822));return VWL.R0*(1+.018*Math.sin(t*3+.6)+.012*Math.sin(t*5+2))-112*Math.exp(-Math.pow(d/.2,4));}

// 壁の線：すその外 W0。ピラミッドの角がすそより外へ出る所は、その外を回る。折れ線の角（塔の立つ所）を先に決める
function valRing(){if(VAL.WR)return VAL.WR;const N=360,r0=[];for(let i=0;i<N;i++){const t=i/N*6.2832,ca=Math.cos(t),sa=Math.sin(t);let r=valFP(t)+VWL.W0;for(const P of VAL.PY)for(let d=r+260;d>r-70;d-=6)if(valPyH(P,ca*d,sa*d)>=0){r=Math.max(r,d+84);break;}r0.push(r);}
  const mx=r0.map((_,i)=>{let m=0;for(let k=-7;k<=7;k++)m=Math.max(m,r0[(i+k+N)%N]);return m;}),sm=mx.map((_,i)=>{let s=0;for(let k=-7;k<=7;k++)s+=mx[(i+k+N)%N];return s/15;});
  const at=t=>{const f=((t/6.2832)%1+1)%1*N,i=Math.floor(f)%N,u=f-Math.floor(f);return sm[i]*(1-u)+sm[(i+1)%N]*u;};
  // 輪を1つ組む：at＝壁の線、w＝門の両わきの角の離れ、L＝角の間かく、ex＝ピラミッドの角からの離れ（0＝見ない）
  const mk=(at,w,rm,sp,ex)=>{
  // 門：街道が線をまたぐ所
  const GT=[];for(const rd of MAP.roads){const P=[];for(const s of rd)for(const k of[0,2]){const l=valL(s[k],s[k+1]);if(Math.hypot(l[0],l[1])<2200)P.push(l);}for(let i=0;i+1<P.length;i++){const f=p=>Math.hypot(p[0],p[1])-at(Math.atan2(p[1],p[0])),a=f(P[i]),b=f(P[i+1]);if(a*b>=0)continue;const k=a/(a-b),g=[P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k];if(GT.some(q=>Math.hypot(q.x-g[0],q.z-g[1])<160))continue;
        // 道の向き（60m の間をならす）を門の向きにする
        let q0=g,q1=g;for(const p of P){const d=Math.hypot(p[0]-g[0],p[1]-g[1]);if(d<60){if(f(p)<0){if(d>Math.hypot(q0[0]-g[0],q0[1]-g[1]))q0=p;}else if(d>Math.hypot(q1[0]-g[0],q1[1]-g[1]))q1=p;}}const l=Math.hypot(q1[0]-q0[0],q1[1]-q0[1])||1;GT.push({P,x:g[0],z:g[1],ux:(q1[0]-q0[0])/l,uz:(q1[1]-q0[1])/l,a:Math.atan2(g[1],g[0])});}}
  // 角：門の両わき（門の体の中へ入る）と、その間をおよそ150mごと
  const V=[];GT.sort((a,b)=>cgQ(a.a,0)-cgQ(b.a,0));const side=(g,s)=>[g.x-g.uz*s*w,g.z+g.ux*s*w];GT.forEach((g,i)=>{const h=GT[(i+1)%GT.length],p=side(g,1),q=side(h,-1);let a0=Math.atan2(p[1],p[0]),a1=Math.atan2(q[1],q[0]);while(a1<=a0)a1+=6.2832;const n=Math.max(1,Math.round((a1-a0)*rm/sp));for(let k=0;k<=n;k++){const t=a0+(a1-a0)*k/n,r=at(t),v=k===0?p:k===n?q:[Math.cos(t)*r,Math.sin(t)*r];V.push([v[0],v[1],k===0||k===n?1:0,k===n?1:0]);}});
  // ピラミッドの角が壁に近すぎる所は、壁を外へ張り出させて、間に道の幅を空ける（道が角の下をくぐっていた。作者の指摘 2026-12-27「ピラミッドの周囲が浮いている」の直しと一緒に）
  if(ex)for(const P of VAL.PY)if(!P.y0)for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const c=Math.cos(P.rot),n=Math.sin(P.rot),x=P.x+P.s*(e*c-f*n),z=P.z+P.s*(e*n+f*c);for(let k=0;k<V.length;k++){const p=V[k],q=V[(k+1)%V.length];if(p[2]||q[2])continue;const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz),t=((x-p[0])*dx+(z-p[1])*dz)/L/L;if(t<0||t>1)continue;let nx=dz/L,nz=-dx/L;if((p[0]+q[0])*nx+(p[1]+q[1])*nz<0){nx=-nx;nz=-nz;}const d=(p[0]-x)*nx+(p[1]-z)*nz;if(d<0||d>=ex)continue;for(const v of[p,q]){v[0]+=nx*(ex-d);v[1]+=nz*(ex-d);}}}
  // 当たり用：向きごとの壁の中心までの距離
  const R=new Float32Array(721);for(let i=0;i<=720;i++){const t=i/720*6.2832,dx=Math.cos(t),dz=Math.sin(t);let b=0;for(let k=0;k<V.length;k++){const p=V[k],q=V[(k+1)%V.length],ex=q[0]-p[0],ez=q[1]-p[1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-6)continue;const r=(p[0]*ez-p[1]*ex)/D,s=(p[0]*dz-p[1]*dx)/D;if(r>0&&s>=-0.001&&s<=1.001)b=Math.max(b,r);}R[i]=b||at(t);}
  return{V,GT,R};};
  const I=mk(at,78,900,150,100),O=mk(valRO,78*VWL.GK,1395,190,0),V=O.V,GT=O.GT,R=O.R; // I＝すそを回る通りの線（前の壁の線）、O＝壁
  // ピラミッドの塔：{x,z,an 外の向き,D 奥行きの半分,W 横の半分,k 0角・1控え・2門}。街の側は道があるので、外へずらして大きくする。形・当たり・家を建てない所が、この表を使う
  const TW=[];for(let k=0;k<V.length;k++){const p=V[k],q=V[(k+1)%V.length];if(!p[2]){/* 両どなりの壁の向きのまん中を向ける（街の中心へ向けると、壁が斜めの所で角が道にかかる） */const o=V[(k+V.length-1)%V.length],u=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[y/l,-x/l];},a=u(o,p),b=u(p,q);let nx=a[0]+b[0],nz=a[1]+b[1];const l=Math.hypot(nx,nz)*(nx*p[0]+nz*p[1]<0?-1:1);nx/=l;nz/=l;TW.push({x:p[0]+nx*20,z:p[1]+nz*20,an:Math.atan2(nz,nx),D:52,W:54,k:0,n:k});}if(!p[3]){const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);if(L>110){let nx=dz/L,nz=-dx/L;if((p[0]+q[0])*nx+(p[1]+q[1])*nz<0){nx=-nx;nz=-nz;}TW.push({x:(p[0]+q[0])/2+nx*18,z:(p[1]+q[1])/2+nz*18,an:Math.atan2(nz,nx),D:25,W:24,k:1,n:k});}}}
  for(const g of GT)for(const s of[-1,1])TW.push({x:g.x+(g.ux*10-g.uz*s*76)*VWL.GK,z:g.z+(g.uz*10+g.ux*s*76)*VWL.GK,an:Math.atan2(g.uz,g.ux),D:44*VWL.GK,W:38*VWL.GK,k:2,s,g});
  VAL.WR={V,GT,R,TW,IR:I.R,IG:I.GT};
  // 壁の中の道：門から街道をまっすぐ街のすそまで進み、すその通りを回って、赤いピラミッドの大きな穴の奥へ
  const HX=VAL.PY[0].x+206,HZ=VAL.PY[0].z+VAL.PY[0].s,ha=Math.atan2(HZ+150,HX);VAL.WR.H=[HX,HZ];
  VAL.WR.RD=I.GT.map((g,gi)=>{const G=GT[gi],gr=Math.hypot(g.x,g.z),Gr=Math.hypot(G.x,G.z),p=[[G.x+G.ux*56,G.z+G.uz*56],[G.x,G.z],...G.P.filter(q=>{const r=Math.hypot(q[0],q[1]);return r<Gr-40&&r>gr+20;}).sort((a,b)=>Math.hypot(b[0],b[1])-Math.hypot(a[0],a[1])),[g.x,g.z],[g.x-g.ux*46,g.z-g.uz*46]],e=p[p.length-1],a=Math.atan2(e[1],e[0]),d=cgQ(ha,a);if(Math.abs(d)*900>200){const n=Math.ceil(Math.abs(d)*900/90);for(let k=1;k<n;k++){const t=a+d*k/n;const r=valRingI(t)-58;p.push([Math.cos(t)*r,Math.sin(t)*r]);}}p.push([HX+(d>0?-1:1)*Math.min(30,Math.abs(g.x-HX)*0.3),HZ+110],[HX,HZ+50],[HX,HZ],[HX,HZ-60],[HX,HZ-120]);return stCurve(p);});
  // 小さい方の穴（赤いピラミッドの東の面）への道（作者の指示 2026-12-24「この門への出入りの道も整備する」）：近い門からの道の終わりの広場から、すその通りを回り、口の正面へ曲がって入る
  {const X=VAL.PY[0].x+VAL.PY[0].s,Z=VAL.PY[0].z-30,g=I.GT.slice().sort((a,b)=>Math.hypot(a.x-X,a.z-Z)-Math.hypot(b.x-X,b.z-Z))[0];VAL.WR.H2=[X,Z];if(g){const p=[[g.x-g.ux*46,g.z-g.uz*46],[g.x-g.ux*84,g.z-g.uz*84]],a=Math.atan2(p[1][1],p[1][0]),sg=Math.sign(cgQ(Math.atan2(Z,X),a))||1,d=cgQ(Math.atan2(Z,X)-sg*0.12,a),n=Math.max(2,Math.ceil(Math.abs(d)*900/90));for(let k=1;k<=n;k++){const t=a+d*k/n,r=valRingI(t)-58;p.push([Math.cos(t)*r,Math.sin(t)*r]);}p.push([X+130,Z-sg*14],[X+78,Z],[X,Z],[X-60,Z],[X-95,Z]);VAL.WR.RD.push(stCurve(p));}}
  return VAL.WR;}
// 塔の足元の四角の中か（m＝よぶんに空ける幅）
function valTowIn(x,z,m){for(const t of valRing().TW){const dx=x-t.x,dz=z-t.z;if(Math.abs(dx)>115||Math.abs(dz)>115)continue;const c=Math.cos(t.an),s=Math.sin(t.an);if(Math.abs(dx*c+dz*s)<t.D+m&&Math.abs(-dx*s+dz*c)<t.W+m)return t;}return null;}
function valRingR(t){return valRingA(VAL.WR.R,t);}
function valRingI(t){return valRingA(VAL.WR.IR,t);}
function valRingA(R,t){const f=((t/6.2832)%1+1)%1*720,i=Math.min(719,Math.floor(f)),u=f-i;return R[i]*(1-u)+R[i+1]*u;}
// 城壁の中か（m＝壁の線から内へ）
function valInWall(x,z,m){if(!valOk())return false;const l=valL(x,z),d=Math.hypot(l[0],l[1]);return d<1500&&(valRing(),d<valRingR(Math.atan2(l[1],l[0]))-(m||0));}
// 線を 50m のますに分けて覚え、近くの線だけを見る（L＝[幅の半分, 点の列] の並び、m＝見る距離）
function valBin(L,m){const M=new Map(),K=50;for(const[w,p]of L)for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1];for(let x=Math.floor((Math.min(a[0],b[0])-m)/K);x<=Math.floor((Math.max(a[0],b[0])+m)/K);x++)for(let z=Math.floor((Math.min(a[1],b[1])-m)/K);z<=Math.floor((Math.max(a[1],b[1])+m)/K);z++){const k=x*4096+z;let l=M.get(k);if(!l)M.set(k,l=[]);l.push([a,b,w]);}}
  return(x,z)=>{const l=M.get(Math.floor(x/K)*4096+Math.floor(z/K));let b=m;if(l)for(const[a,c,w]of l){const dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);b=Math.min(b,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-w);}return b;};}
// 門から穴への道の真ん中までの距離（60m より遠ければ 60）
function valRoadD(x,z){const W=valRing();return(W.RB||(W.RB=valBin(W.RD.map(p=>[0,p]),60)))(x,z);}
function valGateL(g,x,z){const dx=x-g.x,dz=z-g.z;return[dx*g.ux+dz*g.uz,-dx*g.uz+dz*g.ux];}
const valOk=()=>typeof VAL!=='undefined'&&VAL&&VAL.c&&VAL.FP&&MAP.roads&&MAP.roads.length;
/* 車両が入れない所（作者の指示 2026-12-27「存在しないのに邪魔している建物、ピラミッドの中にある見えないものを消して」）：
   壁・塔・門の柱と、ピラミッド・段々の山は式で、家・塀・岩・がれきは「実際に描いている形」から作った表（valGridG の VAL.HG）で見る。空き地は全部走れる。
   hl＝車両の長さの半分（大きな穴の奥の鉄扉の手前で止める） */
function valWallHit(x,z,m,hl){if(!valOk())return false;const l=valL(x,z),d=Math.hypot(l[0],l[1]);if(d>1620)return false;const W=valRing(),r=valRingR(Math.atan2(l[1],l[0]));if(d>r+110)return false;m=Math.min(m||0,16);
  for(const g of W.GT){const q=valGateL(g,l[0],l[1]);if(Math.abs(q[0])<VWL.D+6&&Math.abs(q[1])<90*VWL.GK)return Math.abs(q[1])>VWL.HW-m;}
  if(valTowIn(l[0],l[1],m*0.8))return true;if(d>r+22+m*.8)return false;if(d>r-22-m*.8)return true;
  // 口の外16mまでを穴の続きとして見る（口の線の上だけピラミッドの中と数えると、口に見えない壁ができる）
  if(Math.abs(l[0]-W.H[0])<47&&l[1]<W.H[1]+16&&l[1]>W.H[1]-240)return Math.abs(l[0]-W.H[0])>34-m||l[1]<W.H[1]-226+clamp(hl||0,0,60);
  if(valYardIn(l[0],l[1]))return Math.abs(l[1]-W.H2[1])>VHY.w-1.5-m;
  if(valHole2In(l[0],l[1],27))return Math.abs(l[1]-W.H2[1])>19-m*0.8||l[0]<W.H2[0]-105;
  return valPaleIn(l[0],l[1],m*0.5)||valHill(l[0],l[1],m);}
// 段々の山（いちばん下の段）と、ピラミッドの中か
function valHill(x,z,m){for(const P of VAL.PY){if(P.y0)continue;const c=Math.cos(P.rot),n=Math.sin(P.rot),a=x-P.x,b=z-P.z;if(Math.max(Math.abs(a*c+b*n),Math.abs(-a*n+b*c))<P.s+m*.6)return true;}
  const v=VAL.LV[0],dx=(x-v.cx)/1.08,dz=(z-v.cz)/.95,t=Math.atan2(dz,dx);let r=v.R;for(const[p,am,f]of v.H)r*=1+am*Math.sin(t*f+p);return Math.hypot(dx,dz)<r+m*.6;}
/* 家・塀・岩・がれきの表：街の形ができた後に、地面から 0.9〜3.6m の高さにかかる面と、家の並び（c.HI）を、2.5m のますに写す。HG＝1なら物がある */
const VGC=2.5,VGN=1200,VGO=-VGC*VGN/2;
function* valGridG(c,P){const G=new Uint8Array(VGN*VGN),H=new Float32Array(VGN*VGN).fill(NaN),o0=TERDRAW,gc=(i,j)=>{const k=j*VGN+i;let h=H[k];if(h!==h){const w=valW(VGO+i*10,0,VGO+j*10);TERDRAW=true;h=H[k]=groundH(w[0],w[2]);TERDRAW=o0;}return h;},/* 地面の高さは 10m おきに調べて、間をならす */gy=(i,j)=>{const x=(i+.5)*VGC/10,z=(j+.5)*VGC/10,a=x|0,b=z|0,u=x-a,v=z-b;return(gc(a,b)*(1-u)+gc(a+1,b)*u)*(1-v)+(gc(a,b+1)*(1-u)+gc(a+1,b+1)*u)*v;};let q=0;
  const tri=(a,b,d)=>{const y0=Math.min(a[1],b[1],d[1]),y1=Math.max(a[1],b[1],d[1]);const n=Math.max(1,Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),Math.hypot(d[0]-b[0],d[1]-b[1],d[2]-b[2]))/1.6));
    if(n>400)return;/* 大きすぎる面は地面の板 */for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++){const u=i/n,v=j/n,w=1-u-v,y=a[1]*w+b[1]*u+d[1]*v,l=valL(a[0]*w+b[0]*u+d[0]*v,a[2]*w+b[2]*u+d[2]*v),x=Math.floor((l[0]-VGO)/VGC),z=Math.floor((l[1]-VGO)/VGC);if(x<0||z<0||x>=VGN||z>=VGN||G[z*VGN+x])continue;const h=y-gy(x,z);if(h>.9&&h<3.6)G[z*VGN+x]=1;}};
  // 面：段々の山とピラミッドの奥（車両は届かない）は見ない
  for(const p of P)for(const f of p.faces||[]){if((++q&63)===0)yield;if(f.air)continue;const v=f.v,l=valL(v[0][0],v[0][2]);const dd=Math.hypot(l[0],l[1]);if(dd<560||dd>1480)continue;let lo=1e9,hi=-1e9;for(const e of v){lo=Math.min(lo,e[1]);hi=Math.max(hi,e[1]);}if(hi<c.h-140||lo>c.h+45||valHill(l[0],l[1],-24)||dd>valRingR(Math.atan2(l[1],l[0]))-20)continue;/* 地面にはりついた面・頭の上の面は、先に外す */if(v.length<5&&hi-lo<3){const x=Math.floor((l[0]-VGO)/VGC),z=Math.floor((l[1]-VGO)/VGC),g=gy(x,z);if(hi<g+.6||lo>g+7)continue;}/* 上や下を向いた面（路面・坂・敷物・屋根）は数えない。物なら横の面がある */{const a=v[0],b=v[1],d=v[2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;if(ny*ny>.72*(nx*nx+ny*ny+nz*nz))continue;}for(let i=1;i+1<v.length;i++)tri(v[0],v[i],v[i+1]);}
  // 家・塀・木の並び
  const I=c.HI;if(I)for(const s of I.C.values())for(const[ai,l]of s.L){yield;const a=I.A[ai],tr=a.sty==='tree';for(let i=0;i<l.length;i+=HSI){if((++q&15)===0)yield;const L=valL(l[i],l[i+2]);if(valHill(L[0],L[1],-24))continue;const d=tr?1:a.d*l[i+4],w=tr?1:a.w*l[i+6],an=-l[i+3],C=Math.cos(an),S=Math.sin(an),n=Math.max(1,Math.ceil(d/1.7)),k=Math.max(1,Math.ceil(w/1.7));for(let e=0;e<=n;e++)for(let g=0;g<=k;g++){const u=(e/n-.5)*(d-.8),y=(g/k-.5)*(w-.8),m=valL(l[i]+u*C-y*S,l[i+2]+u*S+y*C),x=Math.floor((m[0]-VGO)/VGC),z=Math.floor((m[1]-VGO)/VGC);if(x>=0&&z>=0&&x<VGN&&z<VGN)G[z*VGN+x]=1;}}}
  VAL.HG=G;if(typeof MMAP!=='undefined'&&MMAP.T)MMAP.T.clear();}
// 車両（向き h、半分の長さ hx・幅 hz）が、家や塀にかかるか。h を渡さなければ点で見る
function valHouseHit(x,z,h,hx,hz){const G=VAL&&VAL.HG;if(!G||!valOk())return false;const l=valL(x,z);if(Math.hypot(l[0],l[1])>1500+(hx||0))return false;const at=(a,b)=>{const i=Math.floor((a-VGO)/VGC),j=Math.floor((b-VGO)/VGC);if(i<0||j<0||i>=VGN||j>=VGN||!G[j*VGN+i])return 0;return valRoadD(a,b)>17&&valNetD(a,b)>-1&&!valYardIn(a,b);/* 道と通りの上には建てていない（坂の路面を物と数えない） */};
  if(h==null)return !!at(l[0],l[1]);const w=valL(x+Math.cos(h),z+Math.sin(h)),c=w[0]-l[0],s=w[1]-l[1],n=Math.max(1,Math.ceil(hx/1.25)),k=Math.max(1,Math.ceil(hz/1.25));for(let i=-n;i<=n;i++)for(let j=-k;j<=k;j++){const u=hx*i/n,v=hz*j/k;if(at(l[0]+c*u-s*v,l[1]+s*u+c*v))return true;}return false;}
// 白いピラミッドと、そのすその石の土台の中か（低い地面ほど土台が外へ広がる。js/val-skin.js）
function valPaleIn(x,z,m){const P=VAL.PY[1],c=Math.cos(P.rot),s=Math.sin(P.rot),dx=x-P.x,dz=z-P.z,d=Math.max(Math.abs(dx*c+dz*s),Math.abs(-dx*s+dz*c));return d<P.s+14+m&&d<P.s+4.5+Math.max(0,-valGnd(x,z))*0.22+m;}
// 広場：門のすぐ内側と、街道がすその通りにぶつかって曲がる所。長い車両が曲がれるように家を建てない
function valPlaza(x,z){let b=1e9;const W=valRing();for(const[L,o]of[[W.GT,118],[W.IG,84]])for(const g of L)b=Math.min(b,Math.hypot(x-g.x+g.ux*o,z-g.z+g.uz*o));return b;}
function valHoleIn(u,v){const H=valRing().H;return Math.abs(u-H[0])<47&&v<H[1]+4&&v>H[1]-240;}
// 小さい方の穴の前庭：石畳・低い壁・灯りの柱（作者の指示 2026-12-24）。L＝口からの長さ、w＝横の半分。形と当たりで同じ数を使う
const VHY={L:64,w:27.5};
function valYardIn(u,v){const H=valRing().H2;return u>=H[0]+4&&u<H[0]+VHY.L+3&&Math.abs(v-H[1])<VHY.w+14;}
function valYard({R,face,efc}){const[X,Z]=valRing().H2,A=(o,s,y)=>[X+o,y,Z+s],{q,box}=cgKit(face,A),E=cgKit(efc,A),rr=(a,b)=>a+(b-a)*R(),w=VHY.w,L=VHY.L,x0=13,PV=['#c4a088','#b08a74','#cdaa90','#b8967e'];
  // 石畳：真ん中は通り道（明るい石）、両わきは小さめの石。ふちに赤い縁石
  const nx=9,CO=[[-w+1.6,-11.6,3],[-9.6,9.6,4],[11.6,w-1.6,3]];for(let i=0;i<nx;i++){const a=x0+(L-x0)*i/nx,b=x0+(L-x0)*(i+1)/nx;for(const[s0,s1,m]of CO)for(let j=0;j<m;j++){const o=(i%2)*0.5*(s1-s0)/m*(m===4?0:0),p=s0+(s1-s0)*j/m+o,r=s0+(s1-s0)*(j+1)/m+o;q([[a,p,.16],[b,p,.16],[b,r,.16],[a,r,.16]],cgM(PV[Math.floor(R()*4)],(m===4?1.06:.9)*rr(.94,1.06)),[a,p,-20]);}
    for(const g of[-1,1])q([[a,g*9.6,.2],[b,g*9.6,.2],[b,g*11.6,.2],[a,g*11.6,.2]],cgM(i%2?'#a85046':'#d0b09c',rr(.95,1.05)),[a,g*10,-20]);}
  // 低い壁：切石の段と笠石
  for(const g of[-1,1]){const s0=g>0?w-1.3:-w-.3,s1=s0+1.6,n=8;for(let i=0;i<n;i++){const a=5+(L-7)*i/n,b=5+(L-7)*(i+1)/n;box(a+.06,b-.06,s0,s1,-2,1.7,cgM('#b8968e',rr(.9,1.08)));}box(5,L-2,s0-.25,s1+.25,1.7,2.15,'#d0a898','#dcb8a6');
    // 端の柱と灯り
    const c=g*(w-.5);for(const[k,y0,y1,cl]of[[2.6,-2,1.2,'#9c4238'],[2.1,1.2,7.4,'#b23a2f'],[2.5,7.4,8.4,'#d0a898'],[1.3,8.4,8.9,'#4a3e3a'],[1.4,11.3,11.9,'#4a3e3a']])box(L-k,L+k,c-k,c+k,y0,y1,cl);E.box(L-1,L+1,c-1,c+1,8.9,11.3,'#ffb868');}}
// 小さい方の穴の中（w＝横の半分）
function valHole2In(u,v,w){const H=valRing().H2;return Math.abs(v-H[1])<w&&u<H[0]+4&&u>H[0]-150;}
function valAtHole(x,z){if(!valOk())return false;const l=valL(x,z),H=valRing().H;return valHole2In(l[0]-10,l[1],27)||Math.abs(l[0]-H[0])<47&&l[1]<H[1]+14&&l[1]>H[1]-240;}
// 地図に描く道：街道の線は街の真ん中まで真っすぐ引いてあるので、城壁の中だけ、本当に走れる道に置きかえる（MAP.roads は変えない。変えると荒野の資源の並びがずれ、保存データと合わなくなる）
let VRDL=null;
function mapRoads(){if(!valOk())return MAP.roads;if(VRDL&&VRDL.k===MAP.roads&&VRDL.w===valRing())return VRDL.L;const W=valRing(),d=(x,z)=>{const l=valL(x,z);return Math.hypot(l[0],l[1])-valRingR(Math.atan2(l[1],l[0]));},L=[];
  for(const rd of MAP.roads){let o=[];const end=()=>{if(o.length)L.push(o);o=[];};for(const s of rd){const a=d(s[0],s[1]),b=d(s[2],s[3]);if(a>=0&&b>=0)o.push(s);else if(a<0&&b<0)end();else{const t=a/(a-b),m=[s[0]+(s[2]-s[0])*t,s[1]+(s[3]-s[1])*t];if(a>=0){o.push([s[0],s[1],m[0],m[1]]);end();}else{end();o.push([m[0],m[1],s[2],s[3]]);}}}end();}
  for(const P of W.RD){const q=P.map(p=>{const w=valW(p[0],0,p[1]);return[w[0],w[2]];}),o=[];for(let i=0;i+1<q.length;i++)o.push([q[i][0],q[i][1],q[i+1][0],q[i+1][1]]);L.push(o);}
  VRDL={k:MAP.roads,w:W,L};return L;}
// 城壁の中の道にそった向き（進む先の警告用）。城壁の中でなければ null、道から外れていれば false
function valRoadTo(x,z,h){if(!valOk())return null;const l=valL(x,z),d=Math.hypot(l[0],l[1]);if(d>1600||valRing()&&d>valRingR(Math.atan2(l[1],l[0]))+40)return null;let b=null;
  for(const P of VAL.WR.RD)for(let i=0;i+1<P.length;i++){const a=P[i],c=P[i+1],dx=c[0]-a[0],dz=c[1]-a[1],t=clamp(((l[0]-a[0])*dx+(l[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1),qx=a[0]+dx*t,qz=a[1]+dz*t,e=Math.hypot(l[0]-qx,l[1]-qz);if(e>24)continue;const u=valW(a[0],0,a[1]),v=valW(c[0],0,c[1]);let g=Math.atan2(v[2]-u[2],v[0]-u[0]);if(Math.cos(g-h)<0)g+=Math.PI;const df=Math.atan2(Math.sin(g-h),Math.cos(g-h)),s=e+Math.abs(df)*20;if(Math.abs(df)<0.9&&(!b||s<b.s)){const w=valW(qx,0,qz);b={s,df,x:w[0],z:w[2]};}}
  return b||false;}
// スラムの中の通り：[幅の半分, 点の列]。すその通りの続き・まん中の輪・壁ぎわの輪と、その間をつなぐ放射の通り（車両が通れる幅。作者の指示 2026-12-27）
function valNet(){if(VAL.NT&&VAL.NT.w===valRing())return VAL.NT;const W=valRing(),S=[],P=(r,t)=>[Math.cos(t)*r,Math.sin(t)*r],A=t=>valRingI(t)-58,C=t=>valRingR(t)-74,B=t=>A(t)+(C(t)-A(t))*(.5+.05*Math.sin(t*4+1));
  const arc=(f,a,b,w)=>{const n=Math.max(4,Math.round(Math.abs(b-a)*f(a)/14)),p=[];for(let i=0;i<=n;i++)p.push(P(f(a+(b-a)*i/n),a+(b-a)*i/n));S.push([w,p]);return p;};
  // すその通り：小さい穴への道の終わりから、北を回って、西の門からの道まで
  const h2=Math.atan2(W.H2[1],W.H2[0]),g1=Math.max(...W.IG.map(g=>cgQ(g.a,0)+(g.a<0?6.2832:0)));arc(A,h2+.02,g1-6.2832+.05,9);
  arc(B,0,6.2832,7);arc(C,0,6.2832,7);
  const skip=(t,m)=>W.GT.some(g=>Math.abs(cgQ(t,g.a))<m),rad=(f,g,n,o,m)=>{for(let i=0;i<n;i++){const t=(i+o)/n*6.2832+.05*Math.sin(i*2.7);if(skip(t,m))continue;const k=.05*Math.sin(i*1.9+n),p=[],r0=f(t),r1=g(t+k),N=Math.max(4,Math.round((r1-r0)/14));for(let j=0;j<=N;j++){const u=j/N;p.push(P(r0+(r1-r0)*u,t+k*u+.012*Math.sin(u*6.28)));}S.push([6,p]);}};
  rad(A,B,15,.35,.13);rad(B,C,22,.1,.09);
  return VAL.NT={S,D:valBin(S,30),w:W};}
// 通りのふちまでの距離（通りの中はマイナス。30m より遠ければ 30）
function valNetD(x,z){return valNet().D(x,z);}
// 家を建てない所（壁のまわりと、壁の中の道・通り）
function valClear(x,z){const d=Math.hypot(x,z),r=(valRing(),valRingR(Math.atan2(z,x)));return d>r-46||valNetD(x,z)<5.5||valRoadD(x,z)<30||valPlaza(x,z)<72||/* 小さい方の穴の前庭 */(x>VAL.WR.H2[0]-4&&x<VAL.WR.H2[0]+92&&Math.abs(z-VAL.WR.H2[1])<48)||VAL.WR.GT.some(g=>{const q=valGateL(g,x,z);return Math.abs(q[0])<102&&Math.abs(q[1])<174;})||!!valTowIn(x,z,9);}
function* valWallParts({R,face,efc}){const{V,GT,TW}=valRing(),Y=VAL.c.h,rr=(a,b)=>a+(b-a)*R(),pick=A=>A[Math.floor(R()*A.length)],gh=(x,z)=>{const w=valW(x,0,z),o=TERDRAW;TERDRAW=true;const g=groundH(w[0],w[2])-Y;TERDRAW=o;return g;};
  // 段の色（下から）。赤いピラミッドと同じ、くすんだ土色の間に、あざやかな赤
  const T=[['#b08a74',9],['#c4a098',7],['#b23a2f',6],['#b8968e',7],['#c4a27e',7],['#b83e32',6],['#b8968e',6],['#c8988e',5]].map(([c,h])=>[c,h*VWL.WK]),TH=T.reduce((s,t)=>s+t[1],0),SAND='#c79f74';
  /* 斜面のまっすぐなピラミッド（作者の指示 2026-12-24「赤いピラミッドのような、外側が段になっていない斜め直線」）。D・W＝足元の半分、h＝高さ、tk＝てっぺんの割合、o＝{win 窓を付ける, post 灯りの柱}。
     赤いれんがの面・角のかみ合う切石・縦の細い帯・明るい帯。色は赤いピラミッド（js/val-skin.js の colAt）にそろえる：すそは砂、上はすす */
  const pyrT=(x,z,an,D,W,y0,h,tk,o={})=>{const ca=Math.cos(an),sa=Math.sin(an),A=(o,s,y)=>[x+ca*o-sa*s,y,z+sa*o+ca*s],K=cgKit(face,A),E=cgKit(efc,A),f=y=>1-(1-tk)*(y-y0)/h,big=h>70,ref=[0,0,y0+h*0.4];
    const P=(fi,t,y,e)=>{const k=f(y);return fi<2?[(fi?-1:1)*(D*k+e),t*W*k,y]:[t*D*k,(fi>2?-1:1)*(W*k+e),y];},hw=(fi,y)=>(fi<2?W:D)*f(y),n=Math.round(h/6),/* 足元：四方の一番低い地面より下まで、角の石と縦の帯も一緒に伸ばす（坂の低い側で浮いて見えた。作者の指摘 2026-12-27）。B＝足元の下の端。遠くの粗い地面でもすき間が見えないよう、深めに埋める */B=(()=>{let lo=y0;for(let a=-1.4;a<1.41;a+=.35)for(let b=-1.4;b<1.41;b+=.35)lo=Math.min(lo,gh(x+ca*a*D-sa*b*W,z+sa*a*D+ca*b*W));return Math.min(y0-22,lo-(big?16:12));})(),sr=h/(n*2),kb=-Math.ceil((y0-B)/sr),Y=k=>k?y0+h*k/n:B;
    const col=(fi,t,y)=>{const u=(y-y0)/h,z=fbm(t*2.1+fi*9+x*0.01,y/26,977,3)*2;let c=cgX('#e2403a','#c63c34',0.45+0.6*z);c=cgX(c,'#c49484',smooth01(clamp((0.1-u+0.05*z)/0.12,0,1))*0.6);return cgX(c,'#6e545a',smooth01(clamp((u-0.66+0.14*z)/0.4,0,1))*0.7);};
    const q=(V,m,fn,k)=>wlm(m,()=>{const g=K.q(V,'#888888',ref);g.pc=V.map(v=>cgM(fn(v),k||1));return g;});
    for(let fi=0;fi<4;fi++){const m=big?6:3,belt=k=>big&&(k===Math.round(n*0.36)||k===Math.round(n*0.7));for(let k=0;k<n;k++)for(let i=0;i<m;i++){const a=-1+2*i/m,b=-1+2*(i+1)/m,V=[P(fi,a,Y(k),0),P(fi,b,Y(k),0),P(fi,b,Y(k+1),0),P(fi,a,Y(k+1),0)],T4=[a,b,b,a];wlm(7,()=>{const g=K.q(V,'#888888',ref),nk=rr(0.94,1.06);g.pc=V.map((v,e)=>{const c=col(fi,T4[e],v[2]);return cgM(belt(k)?cgX(c,'#ffb09c',0.5):c,nk);});});}
      // 角の切石：長い石と短い石を、段ごとにかみ合わせる
      for(const s of[-1,1])for(let k=kb;k<n*2;k++){const ya=y0+h*k/(n*2),yb=y0+h*(k+1)/(n*2)-0.12,e=0.5,L=((k+(fi>1?1:0))&1?6.4:3.6)*(big?1:0.62),T=(y,d)=>s*(1+(d?-L:e)/hw(fi,y)),c=cgM(cgX('#c8a498','#7a6260',smooth01(clamp((k/(n*2)-0.62)/0.4,0,1))*0.7),rr(0.9,1.08));wlm(1,()=>K.q([P(fi,T(ya,0),ya,e),P(fi,T(ya,1),ya,e),P(fi,T(yb,1),yb,e),P(fi,T(yb,0),yb,e)],c,ref));K.q([P(fi,T(ya,1),ya,e),P(fi,T(ya,1),ya,0),P(fi,T(yb,1),yb,0),P(fi,T(yb,1),yb,e)],cgM(c,0.7),P(fi,s*0.98,(ya+yb)/2,-1));}
      // 縦の細い帯
      if(big)for(const s of[-0.4,0.4]){const y1=y0+h*0.97,w=1.1,e=0.9,X=(y,d)=>s+d*w/hw(fi,y),n2=5;for(let k=0;k<n2;k++){const ya=k?y0+(y1-y0)*k/n2:B,yb=y0+(y1-y0)*(k+1)/n2,cf=v=>cgX(col(fi,s,v[2]),'#c8806e',0.45);q([P(fi,X(ya,-1),ya,e),P(fi,X(ya,1),ya,e),P(fi,X(yb,1),yb,e),P(fi,X(yb,-1),yb,e)],1,cf,1.05);for(const d of[-1,1])K.q([P(fi,X(ya,d),ya,e),P(fi,X(ya,d),ya,-0.2),P(fi,X(yb,d),yb,-0.2),P(fi,X(yb,d),yb,e)],cgM('#8e4038',0.8),P(fi,s,(ya+yb)/2,0));}}
      // 縦長の窓と、石の枠
      if(o.win)for(const[t,u]of[[0,0.3],[0,0.5],[-0.68,0.24],[0.68,0.24],[0,0.68],[-0.16,0.84],[0.16,0.84]]){const y=y0+h*u,w=0.95,g=(a,b,e)=>P(fi,t+a/hw(fi,y),y+b,e),lit=R()<0.45||u>0.8;K.q([g(-w-0.6,-0.6,0.3),g(w+0.6,-0.6,0.3),g(w+0.6,4.4,0.3),g(-w-0.6,4.4,0.3)],'#b88a7c',ref);(lit?E:K).q([g(-w,0,0.45),g(w,0,0.45),g(w,3.8,0.45),g(-w,3.8,0.45)],lit?'#ffb060':'#2a1712',ref);}}
    // すその吹きだまり：地面と同じ描き方の砂が、四角のまわりをぐるりと囲む
    if(big){const m=10,Rg=[],e4=[-2.2,1.5,5,10],N4=m*4;for(let i=0;i<N4;i++){const s=Math.floor(i/m),t=-1+2*(i%m)/m,[a,b]=s===0?[1,t]:s===1?[-t,1]:s===2?[-1,-t]:[t,-1],hs=2.4+1.3*Math.sin(i*0.9+x)+0.9*Math.sin(i*0.41+z);Rg.push(e4.map((e,u)=>{const p=A(a*(D+e),b*(W+e),0);p[1]=gh(p[0],p[2])+(u<3?hs*Math.pow(1-u/3,1.8):-0.7);return p;}));}
      for(let i=0;i<N4;i++)for(let u=0;u<3;u++){const a=Rg[i],b=Rg[(i+1)%N4],L=[a[u],b[u],b[u+1],a[u+1]],g=valW(L[0][0],0,L[0][2]);face(L,stGc(g[0],g[2]),[L[0][0],L[0][1]-60,L[0][2]]).wk=0.36;}}
    // てっぺん：平らな面と、低いふち
    const y=y0+h,a=D*tk,b=W*tk;K.q([[a,b,y],[a,-b,y],[-a,-b,y],[-a,b,y]],'#7a5f5c',[0,0,y0]);for(const e of[-1,1]){K.box(e*a-0.7,e*a+0.7,-b-0.7,b+0.7,y-0.8,y+1.3,'#8a6a64','#a88880');K.box(-a+0.7,a-0.7,e*b-0.7,e*b+0.7,y-0.8,y+1.3,'#806260','#a88880');}
    if(big){/* 見張りの灯り */K.box(-2.2,2.2,-2.2,2.2,y-0.2,y+3,'#5a4a46','#6a5a54');E.box(-1.5,1.5,-1.5,1.5,y+3,y+5,'#ffb868');K.box(-2.4,2.4,-2.4,2.4,y+5,y+5.8,'#4a3e3a','#5a4a46');if(o.post)cgPost(face,efc,x,y+5.8,z,o.post);}
    return{K,E,f,y0,h};};
  let nf=0;for(let k=0;k<V.length;k++){const p=V[k],q=V[(k+1)%V.length];if(p[3])continue;/* 門の口の間 */const dx=q[0]-p[0],dz=q[1]-p[1],Lg=Math.hypot(dx,dz),ux=dx/Lg,uz=dz/Lg,nx=uz,nz=-ux,out=(p[0]+q[0])*nx+(p[1]+q[1])*nz>0?1:-1,n=Math.max(2,Math.round(Lg/19));let G=-1e9;for(let i=0;i<=n;i++)G=Math.max(G,gh(p[0]+dx*i/n,p[1]+dz*i/n));const top=G+TH,at=(t,o,y)=>[p[0]+dx*t+nx*out*o,y,p[1]+dz*t+nz*out*o];
    for(const sd of[1,-1]){yield;let y=G,w=21;for(let j=0;j<8;j++){const[c0,h]=T[j],w2=w-1.9;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,g0=gh(...[0,2].map(e=>at(t0,w*sd,0)[e])),g1=gh(...[0,2].map(e=>at(t1,w*sd,0)[e])),c=cgM(c0,rr(0.9,1.08)),ref=at((t0+t1)/2,0,y+h/2),yb0=j?y-0.3:Math.min(G,g0)-6,yb1=j?y-0.3:Math.min(G,g1)-6;
          wlm(j===2||j===5?7:1,()=>face([at(t0,w*sd,yb0),at(t1,w*sd,yb1),at(t1,(w-0.7)*sd,y+h),at(t0,(w-0.7)*sd,y+h)],c,ref));nf++;
          {/* 段の上のふちの石と、その下の歯の形の列（外側だけ） */const o=w-0.7,cc=cgM(c0,rr(1.1,1.2));face([at(t0,(o+0.55)*sd,y+h-1),at(t1,(o+0.55)*sd,y+h-1),at(t1,(o+0.55)*sd,y+h+0.2),at(t0,(o+0.55)*sd,y+h+0.2)],cc,ref);face([at(t0,(o+0.55)*sd,y+h+0.2),at(t1,(o+0.55)*sd,y+h+0.2),at(t1,(o-0.6)*sd,y+h+0.2),at(t0,(o-0.6)*sd,y+h+0.2)],cgM(cc,1.1),at((t0+t1)/2,0,y-60));face([at(t0,(o+0.55)*sd,y+h-1),at(t1,(o+0.55)*sd,y+h-1),at(t1,(o-0.1)*sd,y+h-1),at(t0,(o-0.1)*sd,y+h-1)],cgM(c0,0.55),at((t0+t1)/2,0,y+90));if(sd>0&&(j===1||j===4||j===7)){const m=6;for(let e=0;e<m;e++){const u0=t0+(t1-t0)*(e+0.22)/m,u1=t0+(t1-t0)*(e+0.78)/m;face([at(u0,o+0.42,y+h-2.3),at(u1,o+0.42,y+h-2.3),at(u1,o+0.42,y+h-1),at(u0,o+0.42,y+h-1)],cgM(c0,0.98),ref);face([at(u0,o+0.42,y+h-2.3),at(u1,o+0.42,y+h-2.3),at(u1,o-0.1,y+h-2.3),at(u0,o-0.1,y+h-2.3)],cgM(c0,0.6),at((u0+u1)/2,0,y+90));for(const u of[u0,u1])face([at(u,o-0.1,y+h-2.3),at(u,o+0.42,y+h-2.3),at(u,o+0.42,y+h-1),at(u,o-0.1,y+h-1)],cgM(c0,0.78),at((u0+u1)/2,o,y+h-1.6));}}}
          if(j===0&&sd>0){/* すその吹きだまり：壁に寄せた砂が、外へ18mかけて地面につながる。地面と同じ描き方なので、継ぎ目が見えない */const sh=s=>2.6+1.5*Math.sin(s/23+k)+1.1*Math.sin(s/9.7+k*2),N=3,D=6,G9=[];for(let e=0;e<=N;e++){const t=t0+(t1-t0)*e/N,l=[];for(let u=0;u<=D;u++){const z=u/D,p=at(t,w-0.6+z*z*18+z*2,0);p[1]=gh(p[0],p[2])+sh(t*Lg+k*170)*Math.pow(1-z,2.2)*(z>0.99?0:1)-(u===D?0.7:0);l.push(p);}G9.push(l);}
            for(let e=0;e<N;e++)for(let u=0;u<D;u++){const L=[G9[e][u],G9[e+1][u],G9[e+1][u+1],G9[e][u+1]],m=L[0],g=valW(m[0],0,m[2]),fc=stGc(g[0],g[2]);face(L,fc,[m[0],m[1]-60,m[2]]).wk=0.36;}}
          // 石積みの目地・くぼみ・船の外板のつぎ当て・配管
          if(R()<0.3&&j!==2&&j!==5){const t=(t0+t1)/2,hw=rr(2,5)/Lg,o=(w+0.15)*sd;face([at(t-hw,o,y+1),at(t+hw,o,y+1),at(t+hw,o-0.4*sd,y+h-1.2),at(t-hw,o-0.4*sd,y+h-1.2)],cgM(c,R()<0.6?0.72:0.6),ref);}
          if(R()<0.035&&j>0&&j<7){const t=(t0+t1)/2,hw=rr(4,8)/Lg,o=(w+0.6)*sd,cl=pick(['#6d7a84','#7f8a8c','#8c5a3e','#6a4030']),P=[at(t-hw,o,y-3),at(t+hw,o,y-2),at(t+hw,o,y+h+2),at(t-hw,o,y+h+3)];face(P,cl,ref);const M=at(t,o,y+h/2);for(let e=0;e<4;e++){const u=P[e],v=P[(e+1)%4],dn=e%2?[0,0,0]:[0,0,0],bk=z=>[z[0]-nx*out*sd*1.4,z[1],z[2]-nz*out*sd*1.4];face([u,v,bk(v),bk(u)],cgM(cl,0.6),M);}}
          if(j===4&&R()<0.2){const t=(t0+t1)/2,o=(w+0.2)*sd,hw=0.9/Lg,L=R()<0.6;(L?efc:face)([at(t-hw,o,y+2),at(t+hw,o,y+2),at(t+hw,o,y+4.6),at(t-hw,o,y+4.6)],L?'#ffb060':'#2a1712',ref);}}
        face([at(0,(w-0.7)*sd,y+h),at(1,(w-0.7)*sd,y+h),at(1,w2*sd,y+h),at(0,w2*sd,y+h)],cgM(c0,1.14),at(0.5,0,y-60));y+=h;w=w2;}
      if(sd===1){/* 頂の通路と、段のある胸壁 */face([at(0,w+0.4,top),at(1,w+0.4,top),at(1,-w-0.4,top),at(0,-w-0.4,top)],'#b48c78',at(0.5,0,top-50));const m=Math.round(Lg/9);for(let i=0;i<m;i++)for(const[a,b,h]of[[0.12,0.72,3.2],[0.27,0.57,5.4]])for(const s of[-1,1]){if(s<0&&h>4)continue;const t0=(i+a)/m,t1=(i+b)/m,o0=(w-0.4)*s,o1=(w-2.6)*s,y0=top-0.3,y1=top+(s<0?1.6:h),ref=at((t0+t1)/2,(o0+o1)/2,top+1),c=cgM(h>4?'#b23a2f':'#c4a098',rr(0.92,1.06));face([at(t0,o0,y0),at(t1,o0,y0),at(t1,o0,y1),at(t0,o0,y1)],c,ref);face([at(t0,o1,y0),at(t1,o1,y0),at(t1,o1,y1),at(t0,o1,y1)],cgM(c,0.85),ref);face([at(t0,o0,y1),at(t1,o0,y1),at(t1,o1,y1),at(t0,o1,y1)],cgM(c,1.12),ref);for(const t of[t0,t1])face([at(t,o0,y0),at(t,o1,y0),at(t,o1,y1),at(t,o0,y1)],cgM(c,0.8),ref);}}}
    // 壁の中ほどの控え（外側。小さなピラミッド。valRing の TW）と、長い配管
    if(Lg>110){const w=TW.find(t=>t.k===1&&t.n===k);pyrT(w.x,w.z,w.an,w.D,w.W,G,49*VWL.WK,0.3);
      if(R()<0.6){const y=G+rr(20,40),r=1.3,N=6,o=21.5-1.9*Math.floor((y-G)/(TH/8))+2.2;for(const[a,b]of[[0.06,0.46],[0.54,0.95]]){yield;for(let i=0;i<N;i++){const f=(t,q)=>at(t,o+Math.cos(q/N*6.2832)*r,y+Math.sin(q/N*6.2832)*r);face([f(a,i),f(b,i),f(b,i+1),f(a,i+1)],cgM('#7a4a3c',0.8+0.3*Math.sin(i)),at((a+b)/2,o,y));}}for(const[a,b]of[[0.06,0.46],[0.54,0.95]])for(let e=0;e<=4;e++){const t=a+(b-a)*e/4,m=at(t,o,y),w=0.8/Lg;for(const s of[-1,1])face([at(t+s*w,o+1.8,y-1.8),at(t+s*w,o+1.8,y+1.8),at(t+s*w,o-6,y+1.8),at(t+s*w,o-6,y-1.8)],'#4a3e38',m);face([at(t-w,o+1.8,y-1.8),at(t+w,o+1.8,y-1.8),at(t+w,o+1.8,y+1.8),at(t-w,o+1.8,y+1.8)],'#54463e',m);face([at(t-w,o+1.8,y+1.8),at(t+w,o+1.8,y+1.8),at(t+w,o-6,y+1.8),at(t-w,o-6,y+1.8)],'#5e5048',m);}}}
    // 角の塔（斜面のまっすぐなピラミッド）
    if(!p[2]){yield;const w=TW.find(t=>t.k===0&&t.n===k);pyrT(w.x,w.z,w.an,w.D,w.W,gh(w.x,w.z),TH+50,0.2,{win:1,post:k%2?20:0});}}
  // 壁に付く物：木のはり出し小屋・窓の列・足場・控え壁・のぼり・石くず（js/pic-kit.js の picDress）。門のまわりには付けない
  {const seg=[];for(let k=0;k<V.length;k++){yield;const p=V[k],q=V[(k+1)%V.length];if(p[3])continue;let g=-1e9;for(let i=0;i<=6;i++)g=Math.max(g,gh(p[0]+(q[0]-p[0])*i/6,p[1]+(q[1]-p[1])*i/6));seg.push([p,q,g]);}const gf=a=>{const c=Math.cos(a),s=Math.sin(a);for(const[p,q,g]of seg){const u=p[0]*s-p[1]*c,v=q[0]*s-q[1]*c;if(u*v<=0&&p[0]*c+p[1]*s>0)return g;}return 0;};
    const near=p=>GT.some(g=>{const q=valGateL(g,p[0],p[2]);return Math.abs(q[0])<98&&Math.abs(q[1])<118;}),Q=(p,q,h)=>[p,h,q],f=(v,c,ref,L)=>{if(!near(v[0]))(L?efc:face)(v,c,ref);},M=(a,k)=>(Array.isArray(a)?a:hx(a)).map(v=>clamp(v*k,0,255));
    const bar=(a,b,r,c)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,h=Math.hypot(d[0],d[2]),u=h<1e-3?[1,0,0]:[-d[2]/h,0,d[0]/h],t=[u[1]*d[2]/l-u[2]*d[1]/l,u[2]*d[0]/l-u[0]*d[2]/l,u[0]*d[1]/l-u[1]*d[0]/l],m=a.map((v,k)=>(v+b[k])/2),q=(p,i)=>{const e=(i+0.5)/4*6.2832;return p.map((v,k)=>v+(u[k]*Math.cos(e)+t[k]*Math.sin(e))*r*0.7);},o=WLM;WLM=0;for(let i=0;i<4;i++)f([q(a,i),q(a,i+1),q(b,i+1),q(b,i)],M(c,0.85+0.1*i),m);WLM=o;};
    wlm(1,()=>picDress({r:1395},{f,Q,gh,rr,R,mul:M,box:()=>{},bar,pick,EM:1},a=>valRingR(a)+6.4,{n:140,h:TH/0.97,gf,prof:t=>1.9*Math.max(0,7-Math.floor(clamp(t,0,0.999)*8)),col:['#c8a894','#bc9a84','#d0b29c'],gate:0,skip:a=>{const r=valRingR(a)+20;return!!valTowIn(Math.cos(a)*r,Math.sin(a)*r,7);}},1.15));}
  yield;for(const g of GT){yield;valGatePart(g,{R,face,efc,gh,pyrT,TW});}valYard({R,face,efc});return nf;}
// 門：赤いピラミッドを2つ並べた塔の間に、なめらかな曲線の石組みのアーチの口（ピラミッドの穴と同じ赤い枠）
function valGatePart(g,{R,face:face0,efc,gh,pyrT,TW}){/* 色で素材を分ける：赤い段はれんが、明るい土色は切石 */const face=(v,c,r)=>{const a=Array.isArray(c)?c:hx(c);return wlm(a[0]>a[1]*1.9&&a[0]>90?7:a[0]>130&&a[0]<a[1]*1.6?1:0,()=>face0(v,c,r));};const g0=gh(g.x,g.z),an=Math.atan2(g.uz,g.ux),GK=VWL.GK,/* 門の形は、もとの寸法（口の半分36・奥行きの半分30）で作り、GK 倍して置く */A=(o,s,y)=>[g.x+(g.ux*o-g.uz*s)*GK,g0+y*GK,g.z+(g.uz*o+g.ux*s)*GK],{q,box}=cgKit(face,A),E=cgKit(efc,A),D=30,HW=36,rr=(a,b)=>a+(b-a)*R();
  /* 足元は、その塔の下の一番低い地面に合わせる（門の前は地面が下がるので、門の高さに合わせるとすそが浮く）。てっぺんは左右でそろえる */const T0=g0-4,PT=TW.filter(t=>t.g===g).map(t=>{const c=Math.cos(t.an),n=Math.sin(t.an);let lo=T0;for(const a of[-1,0,1])for(const b of[-1,0,1])lo=Math.min(lo,gh(t.x+c*a*t.D-n*b*t.W,t.z+n*a*t.D+c*b*t.W)+3);return[t,pyrT(t.x,t.z,t.an,t.D,t.W,lo,T0+136*GK-lo,0.22,{win:1,post:18})];});
  // 口：なめらかな曲線のアーチ（作者の指示 2026-12-24）。ST＝曲線の始まる高さ、AR＝曲線の高さ。壁の色の帯は残し、曲線の所で切る
  const ST=36,AR=34,ax=(y,e)=>{const k=(y-ST)/(AR+e);return k<=0?HW+e:k>=1?0:(HW+e)*Math.sqrt(1-k*k);};
  for(const s of[-1,1]){box(-D,D,s>0?HW:-HW-26,s>0?HW+26:-HW,-14,ST,cgM('#b8968e',0.9),null,1);/* 縦の割れ目 */for(let o=-D+7;o<D;o+=11)q([[o,s*(HW-0.12),1],[o+1.1,s*(HW-0.12),1],[o+1.1,s*(HW-0.12),ST-1],[o,s*(HW-0.12),ST-1]],'#6a4a42',[o,s*(HW+5),20]);
    for(const[y0,y1,c]of[[ST,44,cgM('#b8968e',0.9)],[44,51,cgM('#b23a2f',0.96)],[51,58,cgM('#b8968e',0.96)],[58,65,cgM('#b23a2f',0.96)],[65,72,cgM('#b8968e',0.96)]]){for(let i=0;i<3;i++){const a=y0+(y1-y0)*i/3,b=y0+(y1-y0)*(i+1)/3;for(const e of[-1,1])q([[e*D,s*ax(a,1.6),a],[e*D,s*(HW+26),a],[e*D,s*(HW+26),b],[e*D,s*ax(b,1.6),b]],c,[0,s*(HW+20),a]);}q([[-D,s*(HW+26),y0],[D,s*(HW+26),y0],[D,s*(HW+26),y1],[-D,s*(HW+26),y1]],c,[0,s*HW,y0]);}}
  // 天井：奥へ続く石の列。1列おきに半分ずらす
  {const n=19,m=6;for(let j=0;j<m;j++)for(let i=0;i<=n;i++){const u=k=>clamp((k-(j%2?0.5:0))/n,0,1)*Math.PI,a=u(i),b=u(i+1);if(b-a<1e-4)continue;const c=cgM(['#a8847a','#9c786e','#b08c80'][(i*2+j)%3],rr(0.9,1.04)),o0=-D+2*D*j/m,o1=-D+2*D*(j+1)/m;for(const h of[0,1]){const p=archP(a+(b-a)*h/2,HW,ST,AR,0),r=archP(a+(b-a)*(h+1)/2,HW,ST,AR,0);q([[o0,...p],[o1,...p],[o1,...r],[o0,...r]],c,[(o0+o1)/2,p[0]*2,ST+(p[1]-ST)*2+9]);}}}
  box(-D,D,-HW-26,HW+26,72,82,'#c4a098',null,1);
  // 門の上：段のない斜めの面の、平たいピラミッド。すその切石の帯と、上のふち
  {const Y0=82,Y1=112,o=y=>D+2-20*(y-Y0)/(Y1-Y0),w=y=>HW+13-29*(y-Y0)/(Y1-Y0),n=5;for(let k=0;k<n;k++){const a=Y0+(Y1-Y0)*k/n,b=Y0+(Y1-Y0)*(k+1)/n,c=k===3?'#d06a58':cgX('#cc3a32','#86443e',k/n);for(const e of[-1,1]){for(let i=0;i<4;i++){const u=-1+i/2,v=u+0.5;q([[e*o(a),u*w(a),a],[e*o(a),v*w(a),a],[e*o(b),v*w(b),b],[e*o(b),u*w(b),b]],cgM(c,rr(0.95,1.05)),[0,0,90]);}for(let i=0;i<3;i++){const u=-1+i*2/3,v=u+2/3;q([[u*o(a),e*w(a),a],[v*o(a),e*w(a),a],[v*o(b),e*w(b),b],[u*o(b),e*w(b),b]],cgM(c,rr(0.95,1.05)),[0,0,90]);}
        for(const g of[-1,1]){const L=k%2?6.5:4;q([[e*(o(a)+0.4),g*(w(a)+0.4),a],[e*(o(a)+0.4),g*(w(a)-L),a],[e*(o(b)+0.4),g*(w(b)-L),b],[e*(o(b)+0.4),g*(w(b)+0.4),b]],'#c4a098',[0,0,90]);q([[e*(o(a)+0.4),g*(w(a)+0.4),a],[e*(o(a)-L),g*(w(a)+0.4),a],[e*(o(b)-L),g*(w(b)+0.4),b],[e*(o(b)+0.4),g*(w(b)+0.4),b]],'#bc9890',[0,0,90]);}}}
    box(-o(Y1)-0.8,o(Y1)+0.8,-w(Y1)-0.8,w(Y1)+0.8,Y1-0.6,Y1+1.4,'#a07a72','#8a6a64',1);
    for(const e of[-1,1])for(let i=0;i<9;i++){const u=-32+i*8,P=(ds,y)=>[e*(o(y)+0.3),u+ds,y];q([P(-1.6,85),P(1.6,85),P(1.6,90),P(-1.6,90)],i%2?'#6a241e':'#e8c8a8',[0,u,85]);}}
  // 両面の赤い枠：放射に組んだ石のアーチ（js/town-walls.js の archRing）と、枠の上の灯り
  for(const sd of[-1,1]){archRing((V3,c,b)=>{const Z=p=>A(sd*(D+p[2]),p[0],p[1]);wlm(0,()=>face0(V3.map(Z),c,Z(b)));},{w:HW-0.4,st:ST,r:AR-0.4,y0:-12,t:8.6,d:5.5,o:4,n:17,C:['#b8342c','#a83028','#c4483c'],key:'#d0a898',R});
    const of=sd>0?D+4.15:-D-4.15;for(const s of[-1,1])for(const y of[10,24,38])E.q([[of,s*(HW+2.2),y],[of,s*(HW+3.8),y],[of,s*(HW+3.8),y+3],[of,s*(HW+2.2),y+3]],'#ffb060',[0,s*(HW+3),y]);}
  // 口の中の灯りと、上に残した落とし格子の歯
  for(const o of[-16,6])for(const s of[-1,1]){box(o-0.4,o+0.4,s>0?HW-3:-HW,s>0?HW:-HW+3,29,30,'#4a3e38',null,1);E.box(o-1,o+1,s*(HW-3)-1,s*(HW-3)+1,26.6,29,'#ffc880');}
  // 落とし格子：天井から下がる太い格子。両はしは壁の溝に入り、上は天井に届く
  {const cy=s=>ST+AR*Math.sqrt(1-(s/HW)*(s/HW));for(let i=0;i<11;i++){const s=-25+i*5;box(D-10,D-7,s-1,s+1,43,Math.max(50,cy(s)+1.5),'#5a4a40',null,1);q([[D-10,s-1,43],[D-7,s-1,43],[D-8.5,s,39.6]],'#4a3e36',[D-8.5,s,60]);q([[D-10,s+1,43],[D-7,s+1,43],[D-8.5,s,39.6]],'#4a3e36',[D-8.5,s,60]);q([[D-7,s-1,43],[D-7,s+1,43],[D-8.5,s,39.6]],'#54463c',[D-20,s,45]);}for(const y of[45,52])box(D-10.6,D-6.4,-HW-1,HW+1,y,y+2.2,'#665448','#76625a',1);}
  // 門番の小屋と布の旗
  {const s=HW+17,D=46,hs=[[13,-6],[25,-6],[13,6],[25,6]].map(([o,u])=>{const p=A(D+o,s+u,0);return (gh(p[0],p[2])-g0)/GK;}),b=Math.max(...hs),lo=Math.min(...hs)-3;box(D+13,D+25,s-6,s+6,lo,b+11,'#8c5a3e','#6d7a84');box(D+12.2,D+25.8,s-6.8,s+6.8,b+11,b+12,'#5c5048','#6d7a84');q([[D+15,s-6.12,b-3],[D+18.4,s-6.12,b-3],[D+18.4,s-6.12,b+7],[D+15,s-6.12,b+7]],'#2a1c16',[D+18,s,b+2]);E.q([[D+20.4,s-6.12,b+4],[D+23.8,s-6.12,b+4],[D+23.8,s-6.12,b+7.4],[D+20.4,s-6.12,b+7.4]],'#ffce80',[D+22,s,b+5]);}
  // 門の塔の正面に、斜面にそって下げた長い旗
  for(const[t,z]of PT){const X=(u,y,e)=>[t.D*z.f(y*GK+T0)+e,u*GK,y*GK+T0],Q=(P,c)=>z.K.q(P,c,[0,0,T0+40]);for(let i=0;i<5;i++){const a=84-i*8,b=a-8;Q([X(-5,a,1.3),X(5,a,1.3),X(i<4?5:0.6,b,1.3),X(i<4?-5:-0.6,b,1.3)],i%2?'#d8bf98':'#cdb18a');if(i<4)Q([X(-1.4,a-1,1.42),X(1.4,a-1,1.42),X(1.4,b,1.42),X(-1.4,b,1.42)],'#8c2620');}z.K.box(t.D*z.f(T0+84*GK)-1,t.D*z.f(T0+84*GK)+1.7,-6*GK,6*GK,T0+84*GK,T0+84*GK+1.2,'#4a3e38',null,1);}}
// ================= チャルカム =================
// 丸屋根から大通りの線にそって s（町の側が＋）。S0＝切り通しの始まり、SP＝地下道の口、SE＝奥。床はゆるい上り、口から先は地下へ下る
const CTN={u:-490,v:-250,ux:0.99137,uz:-0.13113,S0:550,SP:415,SE:270,hw:24,H:42,off:false};
function chkTunL(u,v){const a=u-CTN.u,b=v-CTN.v;return[a*CTN.ux+b*CTN.uz,-a*CTN.uz+b*CTN.ux];}
function chkTunF(s){return s>CTN.SP?25.5-(CTN.S0-s)*0.18:25.5-(CTN.S0-CTN.SP)*0.18-(CTN.SP-s)*0.1;} // 床の高さ（街の高さから）
function chkCut(u,v,h){if(CTN.off)return h;const[s,e]=chkTunL(u,v),b=Math.abs(e);if(s>CTN.S0+20||s<CTN.SE-18||b>38)return h;const f=CHL.c.h+chkTunF(s);if(f>=h)return h;return lerp(h,f,1-smooth01((b-CTN.hw-4)/5));}
// 切り通しの両わきの壁・奥・丘の斜面は通れない。道の上は家の当たりを消す
function chkTunHit(x,z,m){if(!CHL.c)return 0;const l=chkL(x,z),[s,e]=chkTunL(l[0],l[1]),b=Math.abs(e);if(s<CTN.SE-10||s>CTN.S0+70||b>46)return 0;m=Math.min(m||0,CTN.hw-9);if(s<CTN.SE+12)return 1;if(b<=CTN.hw-1-m)return -1;return s<CTN.S0-30&&b>CTN.hw-1-m?1:b<22?-1:0;}
function chkAtTun(x,z){if(!CHL.c)return false;const l=chkL(x,z),[s,e]=chkTunL(l[0],l[1]);return s>CTN.SE&&s<CTN.SP+34&&Math.abs(e)<CTN.hw+4;}
function* chkTunParts({R,face,efc,c}){const Y=c.h,rr=(a,b)=>a+(b-a)*R(),P0=(s,e)=>[CTN.u+CTN.ux*s-CTN.uz*e,CTN.v+CTN.uz*s+CTN.ux*e],A=(s,e,y)=>{const p=P0(s,e);return[p[0],y,p[1]];},{q,box,oct}=cgKit(face,A),E=cgKit(efc,A),HW=CTN.hw,SP=CTN.SP,F=chkTunF,FP=F(SP);
  const gr=(s,e)=>{const p=P0(s,e),w=chkW(p[0],0,p[1]);CTN.off=true;const g=groundH(w[0],w[2]);CTN.off=false;return g-Y;};
  const ST=['#dcc6a6','#d2ba98','#e4d0b2','#cbb28e'],BL='#8398a8',BD='#66798a',pick=A=>A[Math.floor(R()*A.length)];
  // 切り通しの石の擁壁：段ごとの石積み、控え壁、笠石、上の手すり
  for(const e of[-1,1]){const n=16,s1=CTN.S0-14;for(let i=0;i<n;i++){yield;const a=SP+(s1-SP)*i/n,b=SP+(s1-SP)*(i+1)/n,ta=Math.max(F(a)+2.2,gr(a,e*(HW+7))+2.4),tb=Math.max(F(b)+2.2,gr(b,e*(HW+7))+2.4),m=Math.max(1,Math.round((ta-F(a))/5)),ref=[(a+b)/2,e*(HW+20),(ta+F(a))/2];
      for(let j=0;j<m;j++){const f=(s,t,k)=>F(s)-(k?0:2)+(t-F(s)+(k?0:2))*k/m,y=[f(a,ta,j),f(b,tb,j),f(b,tb,j+1),f(a,ta,j+1)],w=HW+(j+0)*0.35;for(const h of[0,1]){const u=a+(b-a)*h/2,v=a+(b-a)*(h+1)/2,L=(p,q)=>p+(q-p)*h/2,L1=(p,q)=>p+(q-p)*(h+1)/2;q([[u,e*w,L(y[0],y[1])],[v,e*w,L1(y[0],y[1])],[v,e*(w+0.35),L1(y[3],y[2])],[u,e*(w+0.35),L(y[3],y[2])]],cgM(pick(ST),(0.8+0.2*j/m)*rr(0.92,1.05)),ref);}}
      const w=HW+m*0.35;q([[a,e*(w-1),ta],[b,e*(w-1),tb],[b,e*(w+11),tb],[a,e*(w+11),ta]],'#efe0c8',[(a+b)/2,e*w,ta-20]);q([[a,e*(w-1),ta-1.2],[b,e*(w-1),tb-1.2],[b,e*(w-1),tb],[a,e*(w-1),ta]],'#d8c4a4',ref);q([[a,e*(w+11),ta],[b,e*(w+11),tb],[b,e*(w+11),tb-9],[a,e*(w+11),ta-9]],'#cdb592',[(a+b)/2,0,ta-4]);
      if(i%2===0){box(a-1.6,a+1.6,e>0?HW-2.4:-w-1,e>0?w+1:-HW+2.4,F(a)-2,ta-1.5,'#cbb490','#e4d2b4');box(a-0.25,a+0.25,e*(HW-2.7)-0.2,e*(HW-2.7)+0.2,F(a)+5.5,F(a)+8.6,'#4c453e');E.box(a-0.8,a+0.8,e*(HW-2.8)-0.8,e*(HW-2.8)+0.8,F(a)+8.6,F(a)+10.2,'#ffe0a0');}
      for(const h of[1.3,2.5])for(const x of[-1,1])q([[a,e*(w+1)+x*0.12,ta+h-0.14],[b,e*(w+1)+x*0.12,tb+h-0.14],[b,e*(w+1)+x*0.12,tb+h+0.14],[a,e*(w+1)+x*0.12,ta+h+0.14]],'#7a6a56',[(a+b)/2,e*(w+1),(ta+tb)/2+h]);box(a-0.18,a+0.18,e*(w+1)-0.18,e*(w+1)+0.18,ta-0.2,ta+2.8,'#6a5c4c');}
    box(s1-2,s1+3,e>0?HW-3:-HW-4,e>0?HW+4:-HW+3,F(s1)-4,F(s1)+7,'#dcc6a6','#efe0c8');box(s1-0.4,s1+1.4,e*HW-0.9,e*HW+0.9,F(s1)+7,F(s1)+7.4,'#66798a');E.box(s1-0.6,s1+1.6,e*HW-1.1,e*HW+1.1,F(s1)+7.4,F(s1)+9.6,'#ffe0a0');}
  /* 街道との境の石の敷居（石畳の端が砂にぎざぎざに切れて見えるのを隠す） */for(let k=0;k<6;k++)box(547,552,-21+k*7,-14.2+k*7,F(550)-6,Math.max(F(550),...[-21,-14,0,14,21].map(e=>gr(552,e)),gr(549,0))+0.5,pick(ST),'#efe0c8');
  // 口：石の壁に、青灰色の鋼の半円の枠（丸屋根と同じ鋲の帯）
  const H=CTN.H,ys=H-HW*0.8,N=22,op=(t,k)=>{const a=Math.PI*(1-t);return[Math.cos(a)*HW*k,ys+Math.sin(a)*(H-ys)*k+(k-1)*2];},W=50,HT=H+13;
  {const ref=[SP-20,0,FP+20],pt=(t,k,o)=>{const p=op(t,k);return[SP+o,p[0],FP+p[1]];},top=t=>[SP,-W+2*W*t,FP+HT-6*Math.pow(Math.abs(2*t-1),2)];
    for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;q([pt(a,1.12,0),pt(b,1.12,0),top(b),top(a)],cgM(pick(ST),rr(0.96,1.04)),ref);for(const[k0,k1,o,cl]of[[1,1.06,3.4,BL],[1.06,1.17,2.4,BD],[1.17,1.24,1.4,BL]]){yield;q([pt(a,k0,o),pt(b,k0,o),pt(b,k1,o),pt(a,k1,o)],cgM(cl,i%2?1:0.93),ref);q([pt(a,k1,o),pt(b,k1,o),pt(b,k1,-0.5),pt(a,k1,-0.5)],cgM(cl,1.1),[SP,0,FP+ys]);}q([pt(a,1,3.4),pt(b,1,3.4),pt(b,1,-1),pt(a,1,-1)],cgM(BD,0.7),[SP,0,FP+H+40]);{const p=op((i+0.5)/N,1.115);oct(SP+2.75,p[0],FP+p[1],0.7,'#b4c4d0');}
      /* 笠石 */q([[top(a)[0]+2,...top(a).slice(1)],[top(b)[0]+2,...top(b).slice(1)],[SP+2,top(b)[1],top(b)[2]+3],[SP+2,top(a)[1],top(a)[2]+3]],'#efe0c8',ref);q([[SP+2,top(a)[1],top(a)[2]+3],[SP+2,top(b)[1],top(b)[2]+3],[SP-6,top(b)[1],top(b)[2]+3],[SP-6,top(a)[1],top(a)[2]+3]],'#f2e6d0',[SP,0,FP]);}
    for(const e of[-1,1]){q([[SP,e*HW*1.12,FP-3],[SP,e*W,FP-3],[SP,e*W,FP+HT-6],[SP,e*HW*1.12,FP+ys]],ST[0],ref);for(const[k0,k1,o,cl]of[[1,1.06,3.4,BL],[1.06,1.17,2.4,BD],[1.17,1.24,1.4,BL]])box(SP-1,SP+o,e>0?HW*k0:-HW*k1,e>0?HW*k1:-HW*k0,FP-3,FP+ys+(k1-1)*2,cl);for(let y=2;y<ys;y+=3.4)oct(SP+2.75,e*HW*1.115,FP+y,0.7,'#b4c4d0');
      q([[SP+2,e*W,FP-3],[SP-9,e*W,FP-3],[SP-9,e*W,FP+HT-3],[SP+2,e*W,FP+HT-3]],ST[1],[SP-3,0,FP+20]);
      // 両わきの太い柱と、その上の小さな丸屋根
      box(SP-6,SP+6,e*42-6,e*42+6,FP-3,FP+HT+2,'#e4d0b2','#efe0c8');for(const y of[4,HT*0.5,HT-3])box(SP-6.8,SP+6.8,e*42-6.8,e*42+6.8,FP+y,FP+y+2,BL);const n=12,r=6.4;for(let j=0;j<4;j++)for(let i=0;i<n;i++){const f=(i,j)=>{const a=i/n*6.2832,p=j/4*Math.PI/2;return[SP+Math.cos(a)*r*Math.cos(p),e*42+Math.sin(a)*r*Math.cos(p),FP+HT+2+Math.sin(p)*7.5];};q(j<3?[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)]:[f(i,3),f(i+1,3),f(0,4)],cgM('#8ea4b4',(i%2?0.92:1.02)),[SP,e*42,FP+HT]);}box(SP-0.4,SP+0.4,e*42-0.4,e*42+0.4,FP+HT+9,FP+HT+20,'#b4c4d0');}
    // 看板と灯り
    box(SP+1.6,SP+3,-15,15,FP+H+4.4,FP+H+9.6,BD,null,1);for(let i=0;i<7;i++)E.q([[SP+3.1,-12+i*3.6,FP+H+5.6],[SP+3.1,-10.4+i*3.6,FP+H+5.6],[SP+3.1,-10.4+i*3.6,FP+H+8.4],[SP+3.1,-12+i*3.6,FP+H+8.4]],i%3?'#bfe4ff':'#ffe0a0',[SP,0,FP+H+7]);}
  // 地下道：鋼の輪と石の天井、両わきの歩道と管、奥の大扉
  {const M=10,S=i=>SP-(SP-CTN.SE)*Math.pow(i/M,1.1),lit=i=>0.2+0.8*Math.pow(1-i/M,1.7);for(let i=0;i<M;i++){const a=S(i),b=S(i+1),l=(lit(i)+lit(i+1))/2,fa=F(a),fb=F(b);for(let j=0;j<N;j++){const p=op(j/N,1),r=op((j+1)/N,1);q([[a,p[0],fa+p[1]],[a,r[0],fa+r[1]],[b,r[0],fb+r[1]],[b,p[0],fb+p[1]]],cgM('#a09484',l*(0.94+0.1*(j%2))),[(a+b)/2,0,fa+H+60]);}
      for(const e of[-1,1]){yield;for(let h=0;h<3;h++)q([[a,e*HW,fa-2+(ys+2)*h/3],[b,e*HW,fb-2+(ys+2)*h/3],[b,e*HW,fb-2+(ys+2)*(h+1)/3],[a,e*HW,fa-2+(ys+2)*(h+1)/3]],cgM(ST[h],l*0.86),[(a+b)/2,e*(HW+9),fa+9]);q([[a,e*HW,fa+0.9],[b,e*HW,fb+0.9],[b,e*(HW-5),fb+0.9],[a,e*(HW-5),fa+0.9]],cgM('#a89c8a',l),[a,e*HW,fa-20]);q([[a,e*(HW-5),fa-1],[b,e*(HW-5),fb-1],[b,e*(HW-5),fb+0.9],[a,e*(HW-5),fa+0.9]],cgM(i%2?'#c8a03c':'#5a5048',l),[a,e*(HW+5),fa]);
        for(const[y,r]of[[14,1.2],[17,0.8]])for(const[u,v]of[[0,1],[1,2],[2,3]]){const g=k=>[e*(HW-r-Math.sin(k*Math.PI/3)*r),y-Math.cos(k*Math.PI/3)*r],p=g(u),z=g(v);q([[a,p[0],fa+p[1]],[b,p[0],fb+p[1]],[b,z[0],fb+z[1]],[a,z[0],fa+z[1]]],cgM(y>15?'#8a5a44':'#6d8292',l*(0.8+u*0.15)),[(a+b)/2,e*(HW+4),fa+y]);}}
      // 路面と腰の壁は、日の影で真っ黒になるので、灯りの近さで明るさを決めて自分で光る面にする
      {const lm=function*(s,e,y){let v=0;for(let k=1;k<M;k++)for(const w of[-1,1]){yield;const d=Math.hypot(s-S(k),e-w*(HW-3),(y-18)*0.8);v+=1/(1+d*d/170);}return 0.13+0.27*Math.min(1.5,v)+0.3*Math.pow(clamp((s-(SP-34))/34,0,1),1.5);};
        for(let u=0;u<3;u++){const sa=a+(b-a)*u/3,sb=a+(b-a)*(u+1)/3,ya=fa+(fb-fa)*u/3,yb=fa+(fb-fa)*(u+1)/3,sm=(sa+sb)/2;
          for(let j=0;j<6;j++){const e0=-HW+5+(2*HW-10)*j/6,e1=-HW+5+(2*HW-10)*(j+1)/6;E.q([[sa,e0,ya+0.2],[sb,e0,yb+0.2],[sb,e1,yb+0.2],[sa,e1,ya+0.2]],cgM(j===2&&u===1||j===3&&u===1?'#b8a888':'#a2947e',(yield*lm(sm,(e0+e1)/2,0))*rr(0.92,1.06)),[sm,0,ya-20]);}
          for(const e of[-1,1])for(let h=0;h<5;h++){const h0=1+(ys-1)*h/5,h1=1+(ys-1)*(h+1)/5;E.q([[sa,e*(HW-0.15),ya+h0],[sb,e*(HW-0.15),yb+h0],[sb,e*(HW-0.15),yb+h1],[sa,e*(HW-0.15),ya+h1]],cgM('#b4a68e',(yield*lm(sm,e*HW,(h0+h1)/2))*rr(0.94,1.04)),[sm,e*(HW+9),ya+9]);}}}
      if(i){const s=S(i),f=F(s),k=lit(i);for(let j=0;j<N;j++){const p=op(j/N,1),r=op((j+1)/N,1),p2=op(j/N,0.93),r2=op((j+1)/N,0.93);q([[s+1.2,p[0],f+p[1]],[s+1.2,r[0],f+r[1]],[s+1.2,r2[0],f+r2[1]],[s+1.2,p2[0],f+p2[1]]],cgM(BL,k),[s-9,0,f+20]);q([[s+1.2,p2[0],f+p2[1]],[s+1.2,r2[0],f+r2[1]],[s-1.2,r2[0],f+r2[1]],[s-1.2,p2[0],f+p2[1]]],cgM(BD,k*0.8),[s,0,f+H+50]);}for(const e of[-1,1]){box(s-1.2,s+1.2,e>0?HW-1.7:-HW,e>0?HW:-HW+1.7,f,f+ys,cgM(BL,k));E.box(s-0.6,s+0.6,e*(HW-2.3)-0.5,e*(HW-2.3)+0.5,f+19,f+22,i%3?'#ffd89a':'#cfeaff');}}}
    const s=CTN.SE,f=F(s),V=j=>{const p=op(j/N,1);return[s,p[0]*1.05,f+p[1]+1];};for(let j=0;j<N;j++){const a=V(j),b=V(j+1);q([[s,a[1],f-2],[s,b[1],f-2],b,a],'#1c1f24',[s-9,0,f+20]);}for(const e of[-1,1]){box(s+0.5,s+2,e>0?1.2:-15,e>0?15:-1.2,f,f+26,'#4a5a68');for(let y=4;y<26;y+=5)box(s+2,s+2.5,e>0?1.8:-14.4,e>0?14.4:-1.8,f+y,f+y+1.1,'#66798a');}E.q([[s+0.6,-1.2,f],[s+0.6,1.2,f],[s+0.6,1.2,f+26],[s+0.6,-1.2,f+26]],'#fff0c8',[s-5,0,f+9]);}
  // 地下道の屋根：丘の土をかぶった背。丸屋根の土台まで続き、石の輪と換気の塔が土から出る
  {const n=22,m=12,s0=CTN.SE-26,y=(s,e)=>{const k=Math.max(0,1-(e/46)*(e/46));return gr(s,e)+4.6*Math.sqrt(k)-1.2+Math.max(0,FP+HT-1-gr(s,0)-4)*Math.pow(clamp((s-(SP-62))/58,0,1),1.6)*Math.pow(k,0.8);},GC=hx('#cda679'),yn=(s,e)=>norm([y(s-4,e)-y(s+4,e),8,y(s,e-4)-y(s,e+4)]);
    const PT=(i,j)=>[s0+(SP-3-s0)*i/n,-46+92*j/m];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const I=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(a=>PT(...a)),f=face(I.map(([a,b])=>A(a,b,y(a,b))),GC,A(I[0][0],0,gr(I[0][0],0)-60));f.vn=(yield*gMap(I,function*([a,b]){const v=yn(a,b),k=0.94+fbm(a/24,b/18,3401,2)*0.3;return[v[0]*CTN.ux-v[2]*CTN.uz,v[1],v[0]*CTN.uz+v[2]*CTN.ux,...GC.map(c=>clamp(c*k/255,0,1))];}));}
    for(let s=1;s<0;s++)for(let j=1;j<m-1;j++){const u=-46+92*j/m,v=-46+92*(j+1)/m;q([[s-1.6,u,y(s-1.6,u)+1.1],[s+1.6,u,y(s+1.6,u)+1.1],[s+1.6,v,y(s+1.6,v)+1.1],[s-1.6,v,y(s-1.6,v)+1.1]],cgM(ST[j%4],0.95),[s,(u+v)/2,y(s,0)-60]);for(const x of[-1.6,1.6])q([[s+x,u,y(s+x,u)+1.1],[s+x,v,y(s+x,v)+1.1],[s+x,v,y(s+x,v)-1],[s+x,u,y(s+x,u)-1]],cgM(ST[j%4],0.7),[s,(u+v)/2,y(s,0)]);}
    for(const e of[-1,1])q([[SP-9,e*W,FP-3],[SP-3,e*44,FP-3],[SP-3,e*44,FP+HT-4],[SP-9,e*W,FP+HT-4]],ST[1],[SP,0,FP+20]);{/* 口の壁の裏 */const v=[];for(let i=0;i<=N;i++){const t=i/N;v.push([SP-6,-W+2*W*t,FP+HT-3-6*Math.pow(Math.abs(2*t-1),2)]);}for(let i=0;i<N;i++)q([v[i],v[i+1],[SP-6,v[i+1][1],FP+H],[SP-6,v[i][1],FP+H]],cgM(ST[1],0.86),[SP,0,FP+H]);for(const e of[-1,1])q([[SP-6,e*HW,FP-3],[SP-6,e*W,FP-3],[SP-6,e*W,FP+H],[SP-6,e*HW,FP+H]],cgM(ST[1],0.86),[SP,e*30,FP+20]);}
    for(const s of[CTN.SE+30,CTN.SE+80]){const g=y(s,0);box(s-4,s+4,-4,4,g-1,g+12,'#dcc6a6','#efe0c8');box(s-5,s+5,-5,5,g+12,g+13.4,BL);for(const e of[-1,1])for(let y=3;y<11;y+=2)q([[s-2.8,e*4.1,g+y],[s+2.8,e*4.1,g+y],[s+2.8,e*4.1,g+y+1],[s-2.8,e*4.1,g+y+1]],'#4a5a68',[s,0,g+y]);box(s-1.6,s+1.6,-1.6,1.6,g+13.4,g+18,BD,'#2c3440');}}
  // 口の前：遮断機の柱と見張り小屋
  {const s=SP+22,f=F(s);for(const e of[-1,1])box(s-0.8,s+0.8,e*(HW-5.5)-0.8,e*(HW-5.5)+0.8,f-1,f+6,BD);const e=HW-5.5;for(let k=0;k<6;k++)box(s-0.25,s+0.25,e-0.5+k*0.7,e+0.2+k*0.7,f+5+k*3.4,f+8.6+k*3.4,k%2?'#e8e0d0':'#c84a3a',null,1);}}
