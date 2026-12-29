/* ================= 迷路の街の外壁・外の門・耕地（2026-12-29） =================
   作者の指示「今の門の外側に、いびつな楕円形の外壁を作ります。外壁は高地の崖に沿って下まで伸ばします」。
   外壁は今の街の城壁と同じ作り（js/maze-wall.js の mzWall）で、外の面だけを崖の下まで伸ばす。上半分は城壁、下半分は崖にかぶさる法面になり、板・ひれ・管・通気口も下まで続く。
   場所・高さ・当たりは js/mazeo-plan.js の表 */
function* mzoWall(H,T){const{gh,rr,R}=T,G=-Math.PI/2,e0=(MZO.GW+13)/mzoRE(G),A0=G+e0,A1=G+6.28318531-e0,P=[];/* 点は、壁の線にそって約7mおき */for(let a=A0;a<A1;){P.push(a);a+=6.8/Math.max(300,mzoRE(a))*(1/Math.sqrt(1+Math.pow((mzoRE(a+.01)-mzoRE(a-.01))/.02/mzoRE(a),2)));}P.push(A1);
  // 長いので、いくつかの区切りに分ける。区切りの所には太い控えを立て、壁の端をその中へ入れる
  const K=13,cut=Array.from({length:K+1},(_,k)=>Math.round((P.length-1)*k/K));
  for(let k=0;k<K;k++){const I=P.slice(cut[k],cut[k+1]+1),L=I.map(a=>mzoAt(a,-10)),sd=k*3.3+40,U=[0];for(let i=1;i<L.length;i++)U.push(U[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const len=U[U.length-1];
    const Dr=I.map(a=>mzoDrop(a)),Dv=u=>{let i=0;while(i+2<U.length&&U[i+1]<u)i++;const t=clamp((u-U[i])/(U[i+1]-U[i]||1),0,1);return Dr[i]+(Dr[i+1]-Dr[i])*t;},base=L.map(([p,q],i)=>mzoLv(p,q)-Dr[i]),
      up=u=>{const x=u/52+.35*Math.sin(u/60+k),i=Math.floor(x),t=smooth01(clamp((x-i-.86)/.14,0,1)),g=i=>{const z=mzH1(i+k*31+400);return z<.16?-6:z>.8?6:(z-.5)*7;};return MZO.WH+g(i)+(g(i+1)-g(i))*t+2*fbm(u/13,sd,945,3);},h=u=>up(u)+Dv(u);
    const W=mzWall(T,L,{th:MZO.TH,h,y:(p,q)=>{let m=1e9,b=0;for(let i=0;i<L.length;i++){const d=Math.abs(L[i][0]-p)+Math.abs(L[i][1]-q);if(d<m){m=d;b=base[i];}}return b;},er:3.4,sd,rows:[0,.12,.24,.36,.48,.6,.7,.8,.88,.95,1],
      pf:(t,s,u)=>{const D=Dv(u),H1=h(u),z=t*H1,v=clamp((z-D)/(H1-D),0,1),b=(s<0?7:3.4)*Math.pow(1-v,1.9)+1.5*smooth01((v-.62)/.2)-1.6*smooth01((v-.93)/.07);if(s>0||z>=D)return b;const x=1-z/D;return b+x*mzoCW(D)*1.02+1.4*Math.sin(x*3.1416);}});yield;
    const lv=(u,f)=>Dv(u)+up(u)*f;/* 台地の高さから上の、壁の割合 */
    // ひれ：上のふちから崖の下まで1本で通る、背骨のような控え
    const F=Math.round(len/36);for(let i=0;i<F;i++){const u=(i+.5)/F*len+rr(-3,3);if(u<9||u>len-9)continue;const y=W.pos(u).h,D=Dv(u),z=(i*7+k)%5,o=[7,3,11,5,8][z],g=[1,.8,1.25,.9,1.1][z];wlm(MZK,()=>{mzFin(T,W,-1,u,[[-4,-2,7.4*g,4.4],[D*.35,-2,5*g,4],[D*.8,-2,3.8*g,3.6],[D+up(u)*.35,-2,3.6*g,3.2],[D+up(u)*.72,-2,4.4*g,3],[y*.97,-2,5*g,2.6],[y+o*.45,-3,3.4*g,2],[y+o,-3.2,.2,1.1]],MZC.col[z%4],.02);mzFin(T,W,1,u,[[D-3,-2,4.6,3.4],[D+up(u)*.4,-2,2.8,3],[y*.97,-2,3.2,2.6],[y+o*.45,-3,2.2,2],[y+o,-3.2,.2,1.1]],MZC.col[z%4],.02);});}yield;
    // 重なる板：上のふち・壁の腰・崖の面にところどころ
    yield*mzPlates(T,W,-1,{y0:u=>lv(u,.6),y1:u=>W.pos(u).h*.99,len:19,fl:2.4,gap:.05,jit:2,sag:1.8});
    yield*mzPlates(T,W,-1,{y0:u=>lv(u,.16),y1:u=>lv(u,.64),len:23,fl:1.8,gap:.45,jit:3,sag:1.8});
    yield*mzPlates(T,W,-1,{y0:u=>Dv(u)*.52,y1:u=>Dv(u)*.52+Math.max(6,Dv(u)*.4),len:27,fl:2.2,gap:.55,jit:4,sag:2.4,skip:(a,b)=>Dv((a+b)/2)<18});
    yield*mzPlates(T,W,1,{y0:u=>lv(u,.66),y1:u=>W.pos(u).h*.99,len:21,fl:1.6,gap:.2,jit:2});yield;
    for(let i=0;i<len/170;i++){const u=20+i*170+rr(0,40),l=rr(55,100);if(u+l<len-10)mzRun(T,W,-1,u,u+l,Dv(u+l/2)*rr(.3,.45)+3,1.5,2.2);}yield;
    for(let i=0;i<len/27;i++){const u=(i+rr(.2,.8))*27,D=Dv(u);if(u<18||u>len-18)continue;mzSlots(T,W,-1,u,D+rr(3,7),.8,rr(5,9),1+Math.floor(R()*4),2.8);if(D>22&&i%2)mzSlots(T,W,-1,u+9,D*rr(.2,.5),.9,rr(6,11),1+Math.floor(R()*3),3.2);if(i%2)mzSlots(T,W,1,u,D+rr(4,9),.7,rr(4,7),1,0);if(i%6===0)yield;}
    if(k){/* 区切りの控え：崖の下から上のふちの上まで、太くふくらむ塔 */const a=I[0],o=mzoAt(a,-9),D=Dr[0],b=base[0],r=[11,12.4,10.4,13][k%4],hh=D+MZO.WH+[9,15,6,20,11][k%5],cw=mzoCW(D),nx=Math.cos(a),ny=Math.sin(a),M=wlm(MZK,()=>ftLoft(T,o[0],o[1],b,[[-5,r*1.5,(cw+4)*nx,(cw+4)*ny],[D*.3,r*1.32,(cw*.7+4)*nx,(cw*.7+4)*ny],[D*.65,r*1.16,(cw*.35+3)*nx,(cw*.35+3)*ny],[D,r*1.04,2*nx,2*ny],[D+MZO.WH*.55,r*.92],[D+MZO.WH*.86,r*1.1],[hh*.985,r],[hh+2.8,r*.6]],{a:a+.3,n:20,st:5,col:MZC.col.concat(MZE[0]),sh:(e,y)=>.07*(Math.pow(Math.abs(Math.cos((e-a)*5)),.6)-.62)}));
      M.no=(e,y)=>y<D+MZO.WH+4&&(mzV.ang(e,a+1.5708)<.8||mzV.ang(e,a-1.5708)<.8);wlm(MZK,()=>{for(let j=0;j<3;j++){const y=D+MZO.WH*.7+j*4.8;mzV.shell(T,M,y,Math.min(hh+1.5,y+6.8),1.7-.25*j,{a,n:20,w:j%2?4.5:3.5,ph:k+j*1.3,sc:1.3,gap:(j+k)%3===0?2:0});}
        for(let j=0;j<3;j++){const e=a+(j-1)*.9+.2*Math.sin(k+j),u=[12,8,16,10][(k+j)%4];mzV.fin(T,M,b,e,[[D*.9,r*.6,r*1.16,1.7],[D+MZO.WH*.6,r*.6,r*1.14,1.7],[D+MZO.WH*.88,r*.6,r*1.36,1.6],[hh,r*.5,r*1.36,1.4],[hh+u*.6,r*.6,r*1.1,1],[hh+u,r*.8,r*.95,.6]],MZC.col[(k+j)%4]);}
        for(let j=0;j<4;j++)mzV.slot(T,M,a-1+j*.66+rr(-.1,.1),D+rr(4,9),.8,rr(4,7));});}
    yield;}}
/* 外の門：今の門と同じ作りを、左右を入れ替えて少し低くした物（同じ門が2つ並んで見えないように） */
function mzoGate(H,T){const G=-Math.PI/2,g=T.gh(0,MZO.GQ+9),dq=MZO.GQ+9+mzRW(G),ky=.88,Y=y=>g+(y-g)*(y>g+MZ.GH+2?ky:1)+(y>g+MZ.GH+2?(MZ.GH+2)*(1-ky):0),m=(p,q)=>[-p,q+dq];
  const T2={...T,Q:(p,q,y)=>T.Q(...m(p,q),Y(y)),gh:(p,q)=>T.gh(...m(p,q)),box:(p,q,an,l,w,y0,y1,...a)=>{const f=T.box(...m(p,q),-an,l,w,Y(y0),Y(y1),...a);return(x,y)=>{const v=f(x,y);return[-v[0],v[1]-dq];};},cyl:(p,q,r0,r1,y0,y1,...a)=>T.cyl(...m(p,q),r0,r1,Y(y0),Y(y1),...a)};return mzGate(H,T2);}
/* つづら折りの両わきの、低い土の控え（下の段へ落ちそうな所が分かるように） */
function mzoPosts(T){const{gh,rr,mul}=T,Z=MZO.ZZ.L;let D=0,n=0;wlm(MZK,()=>{for(let i=1;i+1<Z.length;i++){D+=Math.hypot(Z[i][0]-Z[i-1][0],Z[i][1]-Z[i-1][1]);if(D<8.5||Z[i][1]>MZO.GQ-16)continue;D=0;n++;const a=Z[i-1],b=Z[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l,y=(b[0]-a[0])/l;for(const s of[-1,1]){const p=Z[i][0]+x*s*7.4,q=Z[i][1]+y*s*7.4;if(Z.some(z=>Math.hypot(z[0]-p,z[1]-q)<6.9))continue;const g=gh(p,q),h=rr(1,1.5);picFrus(T,p,q,Math.atan2(y,x),1.5,2.6,.8,1.8,g-1.2,g+h,mul(MZC.col[n%4],rr(.95,1.05)));}}});}
/* 畑と庭：作物は近くだけに植え、遠くは地面の色で見せる（畑は約50万m²あるので） */
function* mzoYard(H,T){const{rr}=T,CL=['#a34f3a','#4d7a80','#bd9448','#cdbf9f'];let n=0;const yaw=(p,q,an)=>{const w=mzoW(p,q),e=mzoW(p+Math.cos(an),q+Math.sin(an));return[w[0],w[1],Math.atan2(e[1]-w[1],e[0]-w[0])];};
  for(const[p,q,an,d,wd,r]of H.FD){if(n++%5===0)yield;const a=Math.max(1,Math.round(d/7.6)),b=Math.max(1,Math.round(wd/7.4)),c=Math.cos(an),s=Math.sin(an);for(let i=0;i<a;i++)for(let j=0;j<b;j++){const x=((i+.5)/a-.5)*d,y=((j+.5)/b-.5)*wd,w=yaw(p+c*x-s*y,q+s*x+c*y,an);hsCrop(H,w[0],w[1],w[2],d/a/4,3,(r+i*.37+j*.61)%1,wd/b/4);}}
  for(const[p,q,a,b,an]of H.YD){if(n++%5===0)yield;const w=yaw(p,q,an);if(a<.34)hsTree(H,a<.12?2:a<.2?3:4,w[0],w[1],a<.2?rr(.7,1.05):rr(.8,1.2),b);else ydPut(H,['jars','bags','bench','shade','junk','line','rack','jars'][Math.floor(b*8)],w[0],w[1],w[2]+(b<.4?0:1.5708),b*8>=5&&b*8<6?3.4:0,'#a08a68',CL[Math.floor(a*97)%4],b);}}
const MZOHI={t:new Float32Array(1440),re:a=>mzoRE(a),c:10,top:19,gw:17};/* 外壁の低いふちは台地から約19m */
PIC.mazo={mat:MZK,NT:MZON,r:1000,dist:900,far:3000,pad:1,rE:mzoRE,net:()=>mzoNet(),fld:mzoFld,ns:mzoNs,plan(H,R){mzoPlan(H,R);H.dpf=picW(H,0,0);H.hid=()=>mzHid(H,MZOHI);},wall:['#c9c0b0','#bdb09c','#d3cab8','#c4a888','#b89a7c','#c0b096'],acc:['#c4683c','#b4523c','#5f7a8a','#c39a50','#7d8468','#a86a58'],
  *parts(H,T){yield*mzoWall(H,T);yield*mzSwapG(mzoGate(H,T));mzoPosts(T);yield*mzoWater(H,T);yield*mzoYard(H,T);}};
