'use strict';
/* ================= 塩湖のケルの北：川を渡る橋2本（作者の指示 2026-12-27「川を通るための橋を架けてください」） =================
   a＝荒野の道の大きな橋（前の浅瀬の所。鋼のアーチ）、b＝田の中の農道をつなぐ小さな橋（厚い板）。
   上に乗る高さ・欄干の当たり・近くでだけ形を作る仕組みは js/river.js の RVST.BR を使う（mk＝形を作る関数、H＝道の幅の半分）。
   見た目：古錆びた鋼の角ばった組み立てと、白っぽい石の大きな塊。光る飾りは付けない */
const KBR=[
  {k:'a',H:6.6,up:3.1,P:[[741,2928],[758,2932],[797,2942],[837,2956],[853,2961.6]]},
  {k:'b',H:4.6,up:2.2,P:[[888.5,2610],[986.5,2610]]}];
function kelBridgeRows(){if(!SKL.c||SKL.W==null)return[];return KBR.map((B,j)=>{const S=stSample(kelSpl(B.P,8),4,1),n=S.length-1,D=S.map(p=>{const w=kelW(p[0],0,p[1]);return[w[0],w[2],0,0,0,0];});const y0=groundH(D[0][0],D[0][1]),y1=groundH(D[n][0],D[n][1]);let L=0;
    D.forEach((p,q)=>{if(q)L+=Math.hypot(p[0]-D[q-1][0],p[1]-D[q-1][1]);p[5]=L;const u=D[Math.max(0,q-1)],v=D[Math.min(n,q+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;p[3]=(v[0]-u[0])/l;p[4]=(v[1]-u[1])/l;});
    D.forEach(p=>{const t=p[5]/L;p[2]=y0+(y1-y0)*t+.06+B.up*Math.pow(Math.sin(t*Math.PI),1.25);});
    return{D,L,x:(D[0][0]+D[n][0])/2,z:(D[0][1]+D[n][1])/2,w:SKL.W+.03,b:1,i:9000+j,H:B.H,mk:kelBridgeMesh,kb:B.k};});}
// 橋の下になる所（農道の面・水路・木を作らない）。m＝よける幅
function kbOver(u,v,m){for(const B of KBR){const e=kpDP(B.P,u,v);if(e[0]<B.H+m){const a=B.P[0],b=B.P[B.P.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=((u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1]))/l;if(t>1.5&&t<l-1.5)return true;}}return false;}
function kelBridgeMesh(o){const K=rkKit(o.i*3+77),R=(K.sync=true,K.R),D=o.D,n=D.length-1,H=o.H,big=o.kb==='a',RU=['#7c4a34','#6c4030','#885640','#5e3c30'],CN=['#cfc8b8','#c0b8a6','#d9d3c5','#aea592'],DK='#3c3532',pk=A=>A[Math.floor(R()*A.length)];
  const at=(s,v,y)=>{/* 橋にそって s（0〜n の番号） */const q=clamp(Math.floor(s),0,n-1),f=s-q,a=D[q],b=D[q+1],m=k=>a[k]+(b[k]-a[k])*f;return[m(0)-m(4)*v,m(2)+y,m(1)+m(3)*v];},ax=q=>{const p=D[clamp(Math.round(q),0,n)];return[[p[3],0,p[4]],[0,1,0],[-p[4],0,p[3]]];},gy=(x,z)=>{const t=TERDRAW;TERDRAW=true;const h=groundH(x,z);TERDRAW=t;return h;};
  for(let q=0;q<n;q++){const u=[D[q][0],-9e3,D[q][1]],sky=[D[q][0],9e3,D[q][1]],Q=(a,h0,b,h1,c,r)=>K.face([at(q,a,h0),at(q+1,a,h0),at(q+1,b,h1),at(q,b,h1)],c,r),t=.94+R()*.1,E=H+.15;
    // 床：石の板と、鋼のわだち板、砂のたまったふち
    for(const[a,b,k]of[[-E,-H*.62,'#b4a78e'],[-H*.62,-H*.22,'#a2937b'],[-H*.22,H*.22,'#b9ad96'],[H*.22,H*.62,'#a2937b'],[H*.62,E,'#b4a78e']])Q(a,.02,b,.02,RKmul(k,t*(.96+R()*.07)),u);
    K.face([at(q,-E,.04),at(q,E,.04),at(q+.045,E,.04),at(q+.045,-E,.04)],'#6e6254',u);
    // 両わきの桁：厚い鋼の壁。外側に縦のあばら
    for(const s of[-1,1]){const hi=big?1.25:.95,lo=big?-2.3:-1.5,c=RKmul(pk(RU),t),ou=at(q+.5,s*(H-5),0),inn=at(q+.5,s*(H+9),0);Q(s*H,0,s*H,hi,RKmul(c,.9),inn);Q(s*H,hi,s*(H+.62),hi,RKmul(c,1.16),u);Q(s*(H+.62),hi,s*(H+.62),lo,c,ou);Q(s*(H+.62),lo,s*(H-.5),lo-.35,RKmul(c,.55),sky);
      for(const f of[.12,.62])K.box(at(q+f,s*(H+.72),(hi+lo)/2),...ax(q),.11,(hi-lo)/2,.14,RKmul(c,.82));K.bar(at(q,s*(H+.72),hi-.12),at(q+1,s*(H+.72),hi-.12),.3,.24,RKmul(c,1.06));K.bar(at(q,s*(H+.72),lo+.12),at(q+1,s*(H+.72),lo+.12),.3,.3,RKmul(c,.8));
      if(q%7===3)K.box(at(q+.5,s*(H+.8),-.5),...ax(q),1.15,.7,.07,RKmul(pk(CN),.9));/* 当て板 */}
    Q(-H+.5,-1.1,H-.5,-1.1,'#4a403a',sky);if(q%2)K.bar(at(q,-H,-1.5),at(q,H,-1.5),.5,.9,RKmul(RU[3],.9));}
  // 橋脚：水から立つ、上の広い石の塊。水の線に古い跡
  for(const f of big?[.27,.73]:[.3,.7]){const q=Math.round(n*f),a=ax(q),p=at(q,0,0),y1=D[q][2]-(big?2.3:1.6),y0=Math.min(gy(p[0],p[2]),o.w)-3.5,h=y1-y0,w=H*.92;K.box(at(q,0,y1-D[q][2]-.55),...a,big?1.9:1.4,.6,w+.7,CN[0],CN[2]);
    for(const s of[-1,1]){K.box([p[0]+a[2][0]*s*w*.58,y0+h/2-.5,p[2]+a[2][2]*s*w*.58],...a,big?1.45:1.05,h/2-.5,w*.36,pk(CN));K.box([p[0]+a[2][0]*s*w*.58,o.w+.05,p[2]+a[2][2]*s*w*.58],...a,(big?1.45:1.05)+.05,.32,w*.36+.05,'#7f7a6a');}K.box([p[0],y0+h/2-.5,p[2]],...a,.7,h/2-.6,w*.5,RKmul(CN[3],.72));}
  // 橋台と、両はしの塊
  for(const q of[0,n]){const s=q?1:-1,a=ax(q),p=at(q,0,0),g=gy(p[0],p[2]);K.box(RKadd(at(q,0,-2.6),a[0],-s*1.2),...a,1.5,2.5,H+1,CN[1],CN[0]);
    for(const e of[-1,1]){const h=big?(e*s>0?5.2:3.9):1.5,w=big?1.25:.62,c=RKadd(at(q,e*(H+w+.12),0),a[0],-s*(big?2.2:1));K.box([c[0],p[1]+h/2-2,c[2]],...a,big?2.3:.9,h/2+2,w,pk(CN),CN[2]);
      if(big){K.box([c[0],p[1]+h+.35,c[2]],...a,1.7,.4,w*.72,CN[3],CN[1]);K.box([c[0],p[1]+h*.62,c[2]],...a,2.34,.16,w+.05,DK);for(const d of[-.9,.5])K.box(RKadd([c[0],p[1]+h*.3,c[2]],a[0],d),...a,.13,h*.24,w+.05,DK);K.box(RKadd([c[0],p[1]+h*.8,c[2]],a[0],1.2),...a,.55,.5,w+.12,RU[0]);K.bar([c[0],p[1]+h,c[2]],[c[0],p[1]+h+3.4,c[2]],.13,.13,DK);}}}
  if(big){/* アーチ：角ばった鋼の箱を折れ線につなぐ。左右1組と、吊り材。背の高い車両が通れるよう、上はつながない */
    const N=11,i0=n*.1,i1=n*.9,hA=11.5,AY=t=>{const e=2*t-1;return hA*(1-e*e)+.2;};for(const s of[-1,1]){const V=s*(H+1.15),P=k=>{const t=k/N;return at(i0+(i1-i0)*t,V,AY(t));};for(let k=0;k<N;k++){const A=P(k),B=P(k+1),c=RKmul(pk(RU),.92+R()*.14);K.bar(A,B,.95,1.25,c);K.bar(RKadd(A,[0,.72,0],1),RKadd(B,[0,.72,0],1),1.15,.16,RKmul(c,1.15));if(k)K.box(A,...ax(i0+(i1-i0)*k/N),.55,.92,.66,RKmul(CN[3],.95));
        if(k){const t=k/N,b=at(i0+(i1-i0)*t,V,.9);K.bar(b,RKadd(A,[0,-.5,0],1),.2,.2,DK);K.box(RKadd(b,[0,.1,0],1),...ax(i0+(i1-i0)*t),.34,.4,.3,RU[1]);if(k%3===1&&k<N-1){const b2=at(i0+(i1-i0)*(k+1)/N,V,.9);K.bar(A,b2,.12,.12,DK);}}}
      for(const t of[0,1])K.box(at(t?i1:i0,V,.2),...ax(t?i1:i0),1.5,1.5,.8,CN[1],CN[2]);}
    // 桁の横を通る水の管
    for(let q=1;q<n-1;q++){K.bar(at(q,-H-1.05,-1.25),at(q+1,-H-1.05,-1.25),.42,.42,q%5?'#8d8a80':'#6b655c');}}
  else for(let q=1;q<n;q+=3)for(const s of[-1,1]){K.box(at(q,s*(H+.3),1.25),...ax(q),.16,.4,.16,RU[1]);if(q+3<n)K.bar(at(q,s*(H+.3),1.55),at(q+3,s*(H+.3),1.55),.1,.1,RU[0]);}
  for(const j of K.jobs)j();return[partOf(K.F)];}
