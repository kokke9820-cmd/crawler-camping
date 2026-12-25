'use strict';
/* ================= ガルナの段々畑（作者の指示 2026-12-25「囲んだ範囲を細い段々畑にする。横方向に並べて、下に合わせて少しずつ下がる」） =================
   作者が完成図に描いた青い線2つ（街の左下と右下）の中を、横に長い細い段の畑にする。
   ・GFZ＝青い線から起こした数字 [u, 内側の線, 外側の線]。内側は川の岸と中央の道まで広げる（すき間に細い家並みを残さない）
   ・段の高さは GFS、奥行きは坂なりで約7〜14m。段の線（等高線）は gfBase の高さを GFS ごとに切った線で、少し曲がる
   ・畑の面は、もとの坂（gfBase）より必ず上に来る。地面として描く側は中で沈め、石垣と畑の形が前に出る
   場所と高さは js/garna-plan.js が使うので、それより前に読む。形（gnFields）は js/garna-town.js から呼ぶ */
const GFS=1.15,GFZ=[
 /* 左 */[[75,-228,-301],[50,-226,-319],[19,-226,-320],[-24,-226,-317],[-67,-222,-307],[-110,-207,-286],[-153,-181,-237],[-196,-140,-202],[-239,-101,-181],[-282,-30,-164],[-324,3,-150],[-367,25,-137],[-410,42,-123],[-453,56,-106],[-496,64,-88],[-539,72,-79],[-624,78,-78],[-667,76,-81],[-710,66,-103],[-753,41,-117],[-796,16,-140],[-839,-27,-163],[-882,-41,-170],[-924,-57,-165],[-958,-80,-150]],
 /* 右 */[[80,431,452],[61,397,457],[19,358,461],[-24,310,459],[-67,266,455],[-110,235,443],[-153,227,430],[-196,217,418],[-239,209,409],[-282,187,398],[-324,175,389],[-367,178,382],[-410,193,381],[-453,206,379],[-496,214,378],[-539,220,370],[-582,218,335],[-624,215,325],[-667,209,325],[-710,196,335],[-753,187,346],[-796,174,351],[-839,159,352],[-882,150,350],[-924,144,335],[-967,142,304],[-990,143,280]]];
let GFT=null;
function gfInit(){if(GFT)return GFT;const RV=GNZ.RV.map(P=>gnDens(gnCurve(P,8),4)),at=(L,u,k)=>{let i=0;while(i<L.length-2&&L[i+1][0]>u)i++;const a=L[i],b=L[i+1];return a[k]+(b[k]-a[k])*clamp((u-a[0])/(b[0]-a[0]),0,1);};
  return GFT=GFZ.map((L,s)=>{const g=s?1:-1,u1=L[0][0],u0=L[L.length-1][0],n=Math.ceil((u1-u0)/4)+1,A=[],B=[];for(let i=0;i<n;i++){const u=u0+(u1-u0)*i/(n-1),raw=at(L,u,1);let a=raw-g*18;const push=(uu,vv,r)=>{const e=r*r-(u-uu)**2;if(e>0){const x=vv+g*Math.sqrt(e);if((x-a)*g>0)a=x;}};
      for(const P of RV)for(const p of P)if(Math.abs(p[1]-raw)<48)push(p[0],p[1],12.8);
      if(!s){for(let d=-12;d<=12;d+=3)push(u+d,garRoadV(u+d),13.2);for(const q of GNZ.SQ)push(q[0],q[1],q[2]+5);}
      A.push(a);B.push(at(L,u,2));}
    // 内側の線の細かいぎざぎざをならす（川と道へは近づけない）
    for(let t=0;t<3;t++)for(let i=1;i<n-1;i++){const m=(A[i-1]+A[i]*2+A[i+1])/4;if((m-A[i])*g>0)A[i]=m;}
    return{g,u0,u1,n,A,B};});}
function gfEdge(s,u,k){const F=gfInit()[s],x=clamp((u-F.u0)/(F.u1-F.u0),0,1)*(F.n-1),i=Math.min(F.n-2,Math.floor(x)),T=k?F.B:F.A;return T[i]+(T[i+1]-T[i])*(x-i);}
// 段にする前の、なめらかな坂の高さ（街の床を前後にならし、外側へ少し上げる）
function gfBase(s,u,v){let L=0;for(let k=-3;k<=3;k++)L+=gnLv0(u+k*28);const g=s?1:-1,o=clamp((v-gfEdge(s,u,0))*g,-20,260);return L/7+(s||u>-285?0:(gnLv(u)-L/7)*.7*(1-smooth01(o/55))*smooth01((-285-u)/50))/* 中央の道のわきは、道の高さに寄せる */+o*.035+(s?7*smooth01((-690-u)/310):0)+1.25*Math.sin(v/41+u/190+s*2)+.55*Math.sin(v/16.5+s);}
// 畑のふちまでの距離（＋は中）と、左右の番号
const GFR=[0,0];
function gfAt(u,v){let m=-1e9;if(u>-1080&&u<170&&v>-420&&v<560)for(let s=0;s<2;s++){const F=gfInit()[s],a=gfEdge(s,u,0),b=gfEdge(s,u,1),d=Math.min((v-a)*F.g,(b-v)*F.g,F.u1-u,u-F.u0);if(d>m){m=d;GFR[1]=s;}}GFR[0]=m;return GFR;}
const gfIn=(u,v,m)=>GRN.c&&gfAt(u,v)[0]>-(m||0);
const gfTop=(s,u,v)=>Math.ceil(gfBase(s,u,v)/GFS)*GFS;
// ---- 形：畑の面・石垣・うね・石の階段・水路・番小屋 ----
function* gnFields(c,T){/* 畑の形は段の高さ（gfTop）から作るので浮かない。浮き止めの表には入れない（T.air。数が多く、街を出すのが遅くなる） */const{Y,face,box,beam,mul}=T,R=rng(5207),GY=Math.atan2(GRN.A[1],GRN.A[0]),SW=['#bca88c','#ab997f','#c8b598','#a08f78'],
    // [畑の土, うねの明るい側, 暗い側, うねの高さ]
    CR=[['#b0924e','#dcb75a','#a87f38',1],['#8a8a4a','#a3b25c','#74883f',.66],['#667038','#7c9048','#4f6432',.85],['#8a6a58','#b8877a','#8a5848',.8],['#8a6446','#9c7452','#6e4e36',.3],['#7a9c90','#96aa66','#6f864a',.5]];
  for(let s=0;s<2;s++){const F=gfInit()[s],g=F.g,um=(F.u0+F.u1)/2;
    const UC=(k,v)=>{let a=F.u0-30,b=F.u1+30;for(let i=0;i<15;i++){const m=(a+b)/2;if(gfBase(s,m,v)<k*GFS)a=m;else b=m;}return clamp((a+b)/2,F.u0,F.u1);};
    // 段の線 k の、左右のふち
    const ends=k=>[0,1].map(e=>{let v=gfEdge(s,um,e);for(let i=0;i<7;i++)v=(v+gfEdge(s,UC(k,v),e))/2;return gfEdge(s,UC(k,v),e);});
    const vm=(F.A[F.n>>1]+F.B[F.n>>1])/2,k0=Math.floor(Math.min(gfBase(s,F.u0,F.A[0]),gfBase(s,F.u0,F.B[0]))/GFS),k1=Math.ceil(Math.max(gfBase(s,F.u1,F.A[F.n-1]),gfBase(s,F.u1,F.B[F.n-1]))/GFS);let E0=ends(k0);
    const WAY=s?[.3,.7]:[.5];
    for(let k=k0;k<k1;k++){yield;const E1=ends(k+1),y=(k+1)*GFS-Y,len=Math.min(Math.abs(E0[1]-E0[0]),Math.abs(E1[1]-E1[0])),e0=E0;E0=E1;if(len<9)continue;
      // t＝ふちからふちまで 0〜1、f＝段の手前から奥 0〜1
      const C=new Map(),col=t=>{let q=C.get(t);if(!q){const va=e0[0]+(e0[1]-e0[0])*t,vb=E1[0]+(E1[1]-E1[0])*t;C.set(t,q=[UC(k,va),va,UC(k+1,vb),vb]);}return q;},P=(t,f,h)=>{const q=col(t);return[q[0]+(q[2]-q[0])*f,y+h,q[1]+(q[3]-q[1])*f];};
      if(col(.5)[2]-col(.5)[0]<2.5)continue;
      // 区切り：小道と水路の所、畑の境
      const cut=[];for(const w of WAY)if(len>44)cut.push([w-2/len,w+2/len,1]);let t=0;const PC=[];const add=(a,b)=>{const L=(b-a)*len;let n=Math.max(1,Math.round(L/(26+R()*30)));for(let i=0;i<n;i++)PC.push([a+(b-a)*i/n+(i?.45/len:0),a+(b-a)*(i+1)/n-(i<n-1?.45/len:0),0]);for(let i=1;i<n;i++)PC.push([a+(b-a)*i/n-.45/len,a+(b-a)*i/n+.45/len,2]);};
      for(const q of cut){add(t,q[0]);PC.push(q);t=q[1];}add(t,1);
      for(const[a,b,way]of PC){const L=(b-a)*len,n=Math.max(1,Math.round(L/10)),mid=col((a+b)/2),near=Math.abs(mid[1]-gfEdge(s,mid[0],0)),z=fbm(mid[0]/70,mid[1]/90,861+s,2)+R()*.5-.25;
        const q=CR[way?0:near<34&&R()<.24?5:z<-.2?2:z<-.05?1:z<.1?0:z<.2?4:z<.3?3:0],wet=q===CR[5],soil=way?'#c2a076':mul(q[0],.94+R()*.12);
        for(let i=0;i<n;i++){const x=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n,dn=[P(x,.5,0)[0],-900,P(x,.5,0)[2]],k2=mul(SW[(i*3+k*5+(a*97|0))%4],.92+R()*.16);
          face([P(x,0,0),P(w,0,0),P(w,1,0),P(x,1,0)],soil,dn);
          // 石垣と、その上の石
          const A=P(x,0,.14),B=P(w,0,.14),up=P((x+w)/2,1,0);face([[A[0],y-GFS-.7,A[2]],[B[0],y-GFS-.7,B[2]],B,A],k2,up);
          if(!way){const f=.55/Math.max(4,col(x)[2]-col(x)[0]);face([A,B,P(w,f,.14),P(x,f,.14)],mul(k2,1.14),dn);face([P(x,f,.14),P(w,f,.14),P(w,f,0),P(x,f,0)],mul(k2,.8),[A[0],y,A[2]]);
            // うね：横に3本
            const h=q[3]*(.86+R()*.28),D=col(x)[2]-col(x)[0],hw=(wet?.3:.66)/D;if(D>4)for(let r=0;r<3;r++){const m=.24+r*.27+(r-1)*.0,y0=wet?.02:0,l=mul(q[1],.93+R()*.14),d=mul(q[2],.93+R()*.14),t0=P(x,m,h),t1=P(w,m,h);face([P(x,m-hw,y0),P(w,m-hw,y0),t1,t0],l,P(x,m+hw*2,0));face([P(x,m+hw,y0),P(w,m+hw,y0),t1,t0],d,P(x,m-hw*2,0));
              // 道と川から近い所は、手前のうねに穂を立てる（走っていて近くに見えるため）
              if(!r&&near<26&&q!==CR[4]){const N=Math.max(2,Math.round((w-x)*len/.8));for(let j=0;j<N;j++){const ta=x+(w-x)*(j+R()*.5)/N,wd=(.3+R()*.22)/len,fr=m-hw*(.45+R()*.5),lo=h*(1-(m-fr)/hw)*.9,a0=P(ta,fr,lo),b0=P(Math.min(ta+wd,b),fr,lo),c0=P(ta+wd*(.1+R()*.8),fr+hw*.3,lo+h*(.55+R()*.45));face([a0,b0,c0],mul(j%3?l:d,.86+R()*.56),P(ta,m+hw*4,0));}}}}}
        if(way===1){// 石の階段（上の段へ）と、水路の小さな滝
          const m=(a+b)/2,p=P(m-.9/len,0,0),an=0;for(let i=0;i<3;i++)box(p[0]-.35-i*.6,p[2],an,.62,1.7,y-GFS-.5,y-(i+.7)*GFS/3.4,mul('#c0aa8e',.94+i*.05));
          const x=m+.55/len,w=m+1.45/len,dn=[p[0],-900,p[2]];face([P(x,0,.07),P(w,0,.07),P(w,1,.07),P(x,1,.07)],'#4f9ea6',dn);const A=P(x,0,.07),B=P(w,0,.07);face([[A[0]-.12,A[1],A[2]],[B[0]-.12,B[1],B[2]],[B[0]-.3,y-GFS+.05,B[2]],[A[0]-.3,y-GFS+.05,A[2]]],'#cfe6e8',P(m,1,0));for(const e of[x-.22/len,w+.22/len]){const a0=P(e,0,.2),b0=P(e,1,.2);beam(a0,b0,.3,.4,'#b49e84');}}}
      // 左右の端の土どめ
      for(const e of[0,1]){const A=P(e,0,0),B=P(e,1,0),m=P(.5,.5,0);face([A,B,[B[0],B[1]-3.6,B[2]],[A[0],A[1]-3.6,A[2]]],mul(SW[k&3],.9),m);}}
    // 番小屋・木・旗の柱
    const G=(x,z)=>{const l=garL(x,z);return gfTop(s,l[0],l[1]);},spot=(m)=>{for(let i=0;i<40;i++){const u=F.u0+20+R()*(F.u1-F.u0-40),a=gfEdge(s,u,0),b=gfEdge(s,u,1),v=a+(b-a)*R();if(gfAt(u,v)[0]>m)return[u,v];}return null;};
    for(let i=0;i<7;i++){yield;const p=spot(12);if(!p)continue;const w=garW(p[0],0,p[1]);hsSeat(c,'gar',w[0],w[2],GY+Math.PI,5.6+R()*1.4,6+R()*2.4,HSH3+.3,mul(GZC.W[i%7],.96),GZC.A[i%6],R(),{dp:4,G});}
    for(let i=0;i<26;i++){yield;const u=F.u0+15+R()*(F.u1-F.u0-30),v=gfEdge(s,u,1)-g*(1.5+R()*5),w=garW(u,0,v);hsTree(c,[0,1,4,0,3][i%5],w[0],w[2],.6+R()*.5,R(),{G});}
    for(let i=0;i<9;i++){const p=spot(10);if(!p)continue;const y=gfTop(s,p[0],p[1])-Y,q=[p[0],y+6.4,p[1]],e=[p[0]+(R()-.5)*8,0,p[1]+(R()<.5?-1:1)*(15+R()*8)];if(gfAt(e[0],e[2])[0]<2)continue;e[1]=gfTop(s,e[0],e[2])-Y+6.4;for(const o of[q,e])beam([o[0],o[1]-7,o[2]],[o[0],o[1]+.4,o[2]],.2,.2,GZC.WD);gnFlags(T,q,e,1.2);}}}
