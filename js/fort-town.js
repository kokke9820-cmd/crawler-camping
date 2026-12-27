/* ================= 壁の町の形（2026-12-27） =================
   配置は js/fort-plan.js。道具は js/pic-kit.js・js/pic-towns.js。家は js/fort-house.js（古い石造り）。
   石の色と素材は、城壁・門・塔・段・見張りの城で同じにする（作者の指示「街や壁と同じ石造りで」） */
const FTC={col:['#cbb592','#c1ab88','#d1bd99','#b9a380']/* 差を小さく：大きいと、遠くで市松模様に見える */,top:'#d2be99',iron:'#4a3d33',rust:['#7a4a34','#8a5a3e','#63402f'],dark:'#231e1a'};
PIC.fort={mat:2,r:205,dist:262,far:1900,rE:ftRE,PT:FTZ.PT,net:()=>ftNet(),wall:['#cbb794','#bda683','#d6c4a2','#b19c7c'],
  W:{n:FTZ.N,h:FTZ.H,th:7,bu:5,gr:3.4,lean:6,rows:15,cs:4.2,gate:26,gateFn:ftGate,par:1.5,win:.004,dress:.9,skip:a=>Math.abs(Math.sin((a-FTG)/2))*410<34||Math.abs(Math.sin((a-FTG)*FTZ.N/2))>.72,col:FTC.col,top:FTC.top},
  // 丘：前（坂の最大0.5ほど）よりゆるくし、真ん中は平らにする。急だと大通りが黒い石段に見え、家の土台が高くなりすぎる
  g(H,p,q,h){const d=Math.hypot(p,q),e=Math.max(d,41);return h+30*smooth01(1-e/330)+12*smooth01((172-e)/128)+picSkirt(p,q,d-ftRE(Math.atan2(q,p)),6,17);},
  plan(H,R){ftPlan(H,R);},
  *parts(H,T){picWall(H,T,ftRE,PIC.fort.W);yield;yield*ftTerrace(H,T);yield*ftTowers(H,T);yield*ftRuin(H,T);yield*ftYard(H,T);
    for(const L of H.LW)picLong(H,T,L,8.5,4.2,FTC.col);
    for(let i=0;i<14;i++){const a=T.rr(0,6.28),r=T.rr(228,262);if(Math.abs(Math.sin((a+1.571)/2))<.12)continue;const p=Math.cos(a)*r,q=Math.sin(a)*r;for(let k=0;k<4;k++)T.box(p+T.rr(-3,3),q+T.rr(-3,3),T.rr(0,3),T.rr(1.2,3.4),T.rr(1,2.4),T.gh(p,q)-1.5,T.gh(p,q)+T.rr(.5,2),T.mul('#b09c7e',T.rr(.85,1.1)));}}};
const ftNo=fn=>wlm(0,fn);
// 面 an 方向の箱に、縦の細い窓を並べる。d＝面までの長さ
function ftSlit(T,p,q,an,d,u,y,w,h,c){const{f,Q,mul}=T,ca=Math.cos(an),sa=Math.sin(an),V=(x,o,z)=>Q(p+ca*(d+o)-sa*x,q+sa*(d+o)+ca*x,z),rf=Q(p,q,y),fc=mul(c,1.12);ftNo(()=>{f([V(u-w/2,.06,y),V(u+w/2,.06,y),V(u+w/2,.06,y+h),V(u-w/2,.06,y+h)],FTC.dark,rf);
  for(const s of[-1,1])f([V(u+s*w/2,.2,y-.1),V(u+s*(w/2+.26),.2,y-.1),V(u+s*(w/2+.26),.2,y+h+.1),V(u+s*w/2,.2,y+h+.1)],fc,rf);f([V(u-w/2-.4,.26,y+h),V(u+w/2+.4,.26,y+h),V(u+w/2+.4,.26,y+h+.4),V(u-w/2-.4,.26,y+h+.4)],fc,rf);f([V(u-w/2-.4,.1,y-.05),V(u+w/2+.4,.1,y-.05),V(u+w/2+.4,.55,y-.12),V(u-w/2-.4,.55,y-.12)],mul(fc,1.06),Q(p,q,y-40));f([V(u-w/2-.4,.55,y-.34),V(u+w/2+.4,.55,y-.34),V(u+w/2+.4,.55,y-.12),V(u-w/2-.4,.55,y-.12)],mul(fc,.84),rf);});}
/* 門（作者の指示「門は壁と同じデザインで、開口部は四角くする」）：城壁と同じ石・同じ反り・同じ手すりの塊に、四角い開口。
   太い石の柱と横木で開口を囲み、鉄の格子を上に引き上げてある。のぼり・灯り・旗は付けない */
function ftGate(H,T,r,o){const{f,Q,gh,mul,box,bar,rr,R}=T,W=FTZ.GW,GH=FTZ.GH,X=14.6,qf=-r-6.2,qb=-r+9.5,y=gh(0,-r),top=y+FTZ.H+2.2,c=FTC.col,pk=()=>c[Math.floor(R()*4)],lean=t=>5.2*(1-t)*(1-t);
  // 塊の前と後ろの面：石の段ごとに張り、開口をくりぬく。前は城壁と同じにすそが広がる
  const xs=[-X,-X+3.6,-W-2.2,-W,-W/2,0,W/2,W,W+2.2,X-3.6,X],n=13,b=y-6,Y=k=>k===0?b:y+(top-y)*(k-1)/(n-1);
  // 高さの段は開口の上のふちに合わせる
  const ys=[b,y,y+3.5,y+7,y+10.5,y+GH,y+GH+3,y+GH+6.2,y+GH+9.6,y+GH+13,top];
  for(const s of[-1,1])for(let k=0;k+1<ys.length;k++)for(let i=0;i+1<xs.length;i++){const m=(xs[i]+xs[i+1])/2;if(Math.abs(m)<W&&ys[k+1]<=y+GH+.01)continue;const t=v=>clamp((v-y)/(top-y),0,1),z=(v,x)=>s<0?qf-lean(t(v))+1.2+(Math.abs(x)<W+.1?0:0):qb,g=Math.abs(m)>W+2.2&&Math.abs(m)<X-3.6&&k>1&&k<9?.9:0,zz=v=>z(v,m)-s*g*1;
      f([Q(xs[i],zz(ys[k]),ys[k]),Q(xs[i+1],zz(ys[k]),ys[k]),Q(xs[i+1],zz(ys[k+1]),ys[k+1]),Q(xs[i],zz(ys[k+1]),ys[k+1])],mul(pk(),(.86+.16*t(ys[k]))*rr(.96,1.04)),Q(m,-r+1,ys[k]));
      if(g){for(const e of[0,1]){const x=xs[i+e];f([Q(x,z(ys[k],m),ys[k]),Q(x,zz(ys[k]),ys[k]),Q(x,zz(ys[k+1]),ys[k+1]),Q(x,z(ys[k+1],m),ys[k+1])],mul(c[3],.74),Q(m,z(ys[k],m)+s*0,ys[k]).map((v,j)=>v));}
        for(const[kk,e]of[[2,0],[8,1]])if(k===kk)f([Q(xs[i],z(ys[k+e],m),ys[k+e]),Q(xs[i+1],z(ys[k+e],m),ys[k+e]),Q(xs[i+1],zz(ys[k+e]),ys[k+e]),Q(xs[i],zz(ys[k+e]),ys[k+e])],mul(c[1],e?.62:1.1),Q(m,-r,ys[k+e]+(e?30:-30)));}}
  // わきの面・上の面・開口の中
  for(const s of[-1,1])for(let k=0;k+1<ys.length;k++){const t=v=>clamp((v-y)/(top-y),0,1);f([Q(s*X,qf-lean(t(ys[k]))+1.2,ys[k]),Q(s*X,qb,ys[k]),Q(s*X,qb,ys[k+1]),Q(s*X,qf-lean(t(ys[k+1]))+1.2,ys[k+1])],mul(pk(),.86),Q(0,-r,ys[k]));}
  f([Q(-X,qf+1.2,top),Q(X,qf+1.2,top),Q(X,qb,top),Q(-X,qb,top)],FTC.top,Q(0,-r,y));
  const zf=qf-lean(0)+1.2,D=qb-zf;for(let i=0;i<5;i++){const a=zf+D*i/5,e=zf+D*(i+1)/5;for(const s of[-1,1])for(let k=1;k<5;k++)f([Q(s*W,a,k===1?b:ys[k]),Q(s*W,e,k===1?b:ys[k]),Q(s*W,e,ys[k+1]),Q(s*W,a,ys[k+1])],mul(pk(),.72*rr(.95,1.05)),Q(s*30,(a+e)/2,ys[k]));f([Q(-W,a,y+GH),Q(W,a,y+GH),Q(W,e,y+GH),Q(-W,e,y+GH)],mul(c[1],i%2?.5:.58),Q(0,(a+e)/2,y+60));}
  // 太い柱と横木（前と後ろ）
  for(const s of[-1,1]){const z0=s<0?zf-.7:qb+.1,z=v=>s<0?qf-lean(clamp((v-y)/(top-y),0,1))+1.2:qb;for(const e of[-1,1])for(let k=0;k<4;k++){const y0=k?y+GH*k/4:b,y1=y+GH*(k+1)/4;box(e*(W+1.1),(z(y0)+z(y1))/2+s*.35-(s<0?0:0),0,k%2?2.3:2.7,2.1+Math.abs(z(y0)-z(y1)),y0,y1-.06,mul(c[k%2?0:2],rr(.95,1.05)));}
    const zt=z(y+GH);box(0,zt+s*.5,0,W*2+7.4,2.6,y+GH,y+GH+2.5,mul(c[2],1.02));box(0,zt+s*.45,0,W*2+5,2.3,y+GH+2.5,y+GH+3.3,mul(c[1],.98));for(const x of[-4.4,-1.5,1.5,4.4])ftSlit(T,0,zt+s*0,s<0?-1.5708:1.5708,.5,x*(s<0?1:-1),y+GH+6.4,.55,2.6,c[0]);}
  for(const e of[-1,1])for(const k of[9.5,17,23])ftSlit(T,e*(W+5),qf-lean(clamp(k/(top-y),0,1))+1.2+.9,-1.5708,.1,0,y+k,.6,2.6,c[0]);
  // 上の手すり：城壁と同じ低い壁の切れ切れの並び。角は一段高い
  for(const s of[-1,1]){const zz=s<0?qf+1.7:qb-.5,N=11;for(let i=0;i<N;i++){if(R()<.12)continue;box(-X+(i+.5)*2*X/N,zz,0,2*X/N*.96,1.1,top-.3,top+1.5*rr(.75,1.15),mul(c[0],rr(.97,1.1)));}}
  for(const s of[-1,1]){const N=5;for(let i=0;i<N;i++)box(s*(X-.6),qf+2.6+(i+.5)*(qb-qf-3.4)/N,0,1.1,(qb-qf-3.4)/N*.96,top-.3,top+1.4*rr(.75,1.15),mul(c[1],rr(.97,1.1)));}
  // 番所：同じ石の、低い四角い部屋
  box(0,-r+2.2,0,11,6.4,top-.2,top+4.4,c[1],FTC.top);box(0,-r+2.2,0,11.8,7.2,top+4.4,top+5,mul(c[2],1.02));for(const x of[-3.4,0,3.4])ftSlit(T,0,-r+2.2,-1.5708,3.2,x,top+1.5,.6,1.6,c[0]);
  // 鉄：引き上げた格子・開いた扉（さびた鉄の板）
  ftNo(()=>{const pz=zf+D*.32;for(let x=-W+.55;x<W;x+=1.1)bar(Q(x,pz,y+GH),Q(x,pz,y+GH-2.3-(Math.round(x*3)%2?.25:0)),.24,FTC.iron);for(const h of[.6,1.6])bar(Q(-W,pz,y+GH-h),Q(W,pz,y+GH-h),.26,FTC.iron);});
  wlm(5,()=>{for(const s of[-1,1]){const L=5.6,z0=qb-L-1.4;for(let i=0;i<4;i++)box(s*(W-.32),z0+(i+.5)*L/4,0,.5,L/4*.97,y+.1,y+11.6,mul(FTC.rust[i%3],rr(.9,1.1)));}});ftNo(()=>{for(const s of[-1,1])for(const h of[2,6,10])box(s*(W-.66),qb-1.4-2.8,0,.24,5.6,y+h,y+h+.5,FTC.iron);});}
/* 壁の内側の高い段：石畳の床・擁壁（窓と控え壁）・手すり・段へ上る長い石段 */
function* ftTerrace(H,T){const{f,Q,gh,rr,R,mul,box,bar,pick}=T,c=FTC.col,N=150,PT=FTZ.PT,V=(a,o,y)=>{const r=ftRE(a)-o;return[Math.cos(a)*r,Math.sin(a)*r,y];},E=a=>{for(let e=PT;e>=4;e-=1)if(ftOn(a,e))return e;return 0;};
  // 門のわきのはしを、門の幅の線でまっすぐ切る：角の並びに、そのはしの角を入れる
  const AS=[];{const g=o=>{const f=s=>{let a=FTG;for(let k=0;k<20;k++)a=FTG+s*Math.asin(clamp(FTGA/(ftRE(a)-o),0,1));return a;};return[f(1),f(-1)+6.28318531];},[a0,a1]=g(PT),[b0,b1]=g(4);AS.push(b0);for(let i=0;i<=N;i++)AS.push(a0+(a1-a0)*i/N);AS.push(b1);}
  const gap=FTS.map(([a,b])=>[b,Math.sign(b-a)]);/* 石段の上がり口 */
  for(let i=0;i+1<AS.length;i++){yield;const a=AS[i],b=AS[i+1],ya=ftTY(a),yb=ftTY(b),end=i===0||i===AS.length-2,m=(a+b)/2;
    if(end){const t=i===0;f([Q(...V(a,4,ya)),Q(...V(b,4,yb)),Q(...V(t?b:a,PT,t?yb:ya))],mul(c[1],1.02),Q(...V(m,8,ya-60)));continue;}
    const fl=[4,9,17,22.2,30,38,PT];for(let k=0;k+1<fl.length;k++)f([Q(...V(a,fl[k],ya)),Q(...V(b,fl[k],yb)),Q(...V(b,fl[k+1],yb)),Q(...V(a,fl[k+1],ya))],mul(k===2||k===5?'#cdba99':'#bfa985',rr(.95,1.06)),Q(...V(m,fl[k],ya-60)));
    // 擁壁：石の段。すそは少し広がる
    const p0=V(a,PT,0),p1=V(b,PT,0),g0=gh(p0[0],p0[1])-2.5,g1=gh(p1[0],p1[1])-2.5,rf=Q(...V(m,PT-12,(g0+ya)/2)),nr=6,L=o=>1.1*(1-o)*(1-o);WLU=null;const u0=a*160,u1=b*160;for(let k=0;k<nr;k++){const t0=k/nr,t1=(k+1)/nr;WLU=[u0,u1,u1,u0];f([Q(...V(a,PT+L(t0),g0+(ya-g0)*t0)),Q(...V(b,PT+L(t0),g1+(yb-g1)*t0)),Q(...V(b,PT+L(t1),g1+(yb-g1)*t1)),Q(...V(a,PT+L(t1),g0+(ya-g0)*t1))],mul(pick(c),(.86+.14*t0)*rr(.96,1.04)),rf);WLU=null;}
    // ふちの笠石と手すり（石段の上がり口は開ける）
    const op=gap.some(([e,s])=>{const d=(m-e)*s;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<3.4/160&&d>-.03||false;}),wp=(o0,o1,y0,y1,cc)=>{const P=(e,o,y)=>Q(...V(e?b:a,o,(e?yb:ya)+y)),r2=Q(...V(m,(o0+o1)/2,(ya+yb)/2+(y0+y1)/2));f([P(0,o1,y0),P(1,o1,y0),P(1,o1,y1),P(0,o1,y1)],cc,r2);f([P(0,o0,y0),P(1,o0,y0),P(1,o0,y1),P(0,o0,y1)],mul(cc,.86),r2);f([P(0,o0,y1),P(1,o0,y1),P(1,o1,y1),P(0,o1,y1)],mul(cc,1.1),r2);};
    wp(PT-.5,PT+.45,-.5,.12,mul(c[2],rr(.97,1.05)));if(!op)wp(PT-.45,PT+.05,.1,1.05*rr(.92,1.06),mul(c[0],rr(.97,1.08)));
    // 擁壁の窓：段の中をくりぬいた部屋。石段の所は避ける
    const cv=FTS.some(([x,y])=>m>Math.min(x,y)-.04&&m<Math.max(x,y)+.04||m-6.2832>Math.min(x,y)-.04&&m-6.2832<Math.max(x,y)+.04);if(!cv&&i%2===0){const l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),mp=V(m,PT+.2,0),an=Math.atan2(-(p1[0]-p0[0]),p1[1]-p0[1]),s=Math.cos(an)*mp[0]+Math.sin(an)*mp[1]>0?1:0,A=an+s*Math.PI;for(const[t,h]of[[.34,1.5],[.62,1.5]])if(R()<.62)ftSlit(T,mp[0],mp[1],A,.35*(1-t),0,g0+2.5+(ya-g0-2.5)*t,.62,h,c[0]);if(i%14===6){const g=gh(mp[0],mp[1]);ftNo(()=>{box(mp[0]+Math.cos(A)*.75,mp[1]+Math.sin(A)*.75,A,.5,2.5,g-.6,g+3,mul(c[2],1.04));box(mp[0]+Math.cos(A)*1.02,mp[1]+Math.sin(A)*1.02,A,.1,1.5,g-.3,g+2.4,'#5a4634');});}}
    if(!cv&&i%5===3){const q=V(m,PT+1.5,0),g=gh(q[0],q[1]);picFrus(T,q[0],q[1],Math.atan2(q[1],q[0]),2.6,2.6,.7,2.1,g-2,ya-2.6,c[1]);}}
  // 門のわきの、まっすぐな面
  for(const s of[-1,1]){const a=s>0?AS[1]:AS[AS.length-2],e=s>0?AS[0]:AS[AS.length-1],P=V(a,PT,0),K=V(e,4,0),y=ftTY(a),g=Math.min(gh(P[0],P[1]),gh(K[0],K[1]))-3,n=6;for(let i=0;i<n;i++)for(let k=0;k<5;k++){const x=t=>[P[0]+(K[0]-P[0])*t,P[1]+(K[1]-P[1])*t],A=x(i/n),B=x((i+1)/n),h0=g+(y-g)*k/5,h1=g+(y-g)*(k+1)/5;f([Q(...A,h0),Q(...B,h0),Q(...B,h1),Q(...A,h1)],mul(pick(c),(.86+.03*k)*rr(.96,1.04)),Q(A[0]+s*20,A[1],h0));}
    for(let i=0;i<n;i++){const t=(i+.5)/n;box(P[0]+(K[0]-P[0])*t+s*.25,P[1]+(K[1]-P[1])*t,0,.55,Math.abs(K[1]-P[1])/n*.98,y-.4,y+1.05*rr(.92,1.06),mul(c[0],rr(.97,1.08)));}}
  // 長い石段：下に中身の詰まった石積み、外側に低い手すり
  for(const[a,b]of FTS){yield;const n=54,P=[],y1=ftTY(b),q0=V(a,PT+1.6,0),g=gh(q0[0],q0[1]);for(let k=0;k<n;k++){const t=(k+.5)/n,e=a+(b-a)*t,q=V(e,PT+1.55,0),an=Math.atan2(q[1],q[0]),w=Math.abs(b-a)*(ftRE(e)-PT-1.5)/n,h=g+(y1-g)*(k+1)/n,lo=gh(q[0],q[1])-1.5;if(h<lo+1.6)continue;box(q[0],q[1],an,2.9,w*1.03,lo,h,mul(k%2?'#c4b08c':'#cbb896',rr(.95,1.05)));if(k%3===1){const z=V(e,PT+3.15,0);box(z[0],z[1],an,.5,w*3.05,lo,h+.95,mul(c[0],rr(.96,1.06)));}}
    const e=b+Math.sign(b-a)*1.6/160,q=V(e,PT+1.55,0);box(q[0],q[1],Math.atan2(q[1],q[0]),3.7,3.4,gh(q[0],q[1])-1.5,y1,mul(c[1],1),'#cdba99');const z=V(e,PT+3.15,0);box(z[0],z[1],Math.atan2(z[1],z[0]),.5,3.4,y1-.3,y1+1,c[0]);}}
/* 塔：城壁の区切りの尖った溝を、丸い石の塔でおおう。細い窓・歯の形の手すり・上の番小屋 */
function* ftTowers(H,T){const{f,Q,gh,rr,R,mul,box,cyl}=T,c=FTC.col;let i=0;for(const[p,q,r,a]of ftTow()){yield;const g=gh(p,q),gw=gh(...ftP(a,ftRE(a))),h=gw-g+FTZ.H+9+rr(-1.2,1.6),n=18;picTower(H,T,p,q,{n,a:a,lv:[[0,r*1.3],[3,r*1.2],[9,r*1.08],[18,r*1.01],[h*.72,r*.98],[h-3.2,r*.97],[h-2.4,r*1.1],[h,r*1.1]],col:c,sd:i,dig:7});
    // 窓：3段。内側と外側で、向きをずらして
    for(let k=0;k<4;k++)for(let j=0;j<n;j+=3){const e=a+(j+.5+(k%2?1:0))/n*6.2832,y=g+h*(.36+.15*k);if(k<2&&Math.cos(e-a)<.2&&y<ftTY(a)+1)continue;const rr0=r*(y-g>18?.985:1.05)*Math.cos(Math.PI/n);ftSlit(T,p,q,e,rr0,0,y,.62,1.9,c[0]);}
    // 帯・持ち送り・手すり
    for(const t of[.58])cyl(p,q,r*1.035,r*1.035,g+h*t,g+h*t+.6,n,mul(c[2],1.02));
    ftNo(()=>{for(let j=0;j<n;j++){const e=a+(j+.5)/n*6.2832;box(p+Math.cos(e)*r*1.02,q+Math.sin(e)*r*1.02,e,1.1,.7,g+h-3.9,g+h-2.7,mul(c[1],.86));}});
    for(let j=0;j<n;j++){const e=a+(j+.5)/n*6.2832,k=j%2;box(p+Math.cos(e)*(r*1.1-.55),q+Math.sin(e)*(r*1.1-.55),e,1,r*1.1*6.2832/n*1.02,g+h-.2,g+h+(k?1:2.3)*rr(.92,1.06),mul(c[k?1:0],rr(.96,1.07)));}
    const L=[[0,3.6],[3.4,3.5],[3.5,4],[4.1,4],[5.6,1.6]];for(let k=0;k+1<L.length;k++)cyl(p,q,L[k][1],L[k+1][1],g+h+L[k][0]-.1,g+h+L[k+1][0]-.1,12,mul(k>2?'#b09a78':c[0],k===1?.9:1),k===3?.3:0);
    ftNo(()=>{const e=a+Math.PI;box(p+Math.cos(e)*3.5,q+Math.sin(e)*3.5,e,.3,1.3,g+h,g+h+2.2,'#4e3c2c');});i++;}}
/* 真ん中：水の吸い上げ施設と保管のタンクの遺跡。その上に、家と同じ石で見張りの城を建てる（作者の指示 2026-12-27）。
   弐瓶勉風は、角ばった塊・深い縦の溝・大きさの差・張り出しだけで表す。光る線や灯りは付けない。角は欠け、鉄の帯は錆びて落ちかけている */
const FTK={R:17.6,r:7,A:k=>FTG+(k*60)*Math.PI/180,T:[[1,22,0],[2,18.5,1],[3,25,0],[4,16,2],[5,23,0]]};/* [場所の番号, 高さ, 0 そのまま・1 上に小屋・2 割れて崩れる]。0番の場所は吸い上げの太い管 */
function* ftRuin(H,T){const{f,Q,gh,rr,R,mul,box,bar,cyl,pick}=T,c=FTC.col,y0=(()=>{let m=-1e9;for(let i=0;i<12;i++)m=Math.max(m,gh(...ftP(i/6*Math.PI,31)));return m;})(),B=y0+9,at=(a,r)=>ftP(a,r),rust=()=>mul(pick(FTC.rust),rr(.9,1.1));
  // 台：八角の大きな石の基壇。3段の足元と、角の控え壁、面の深い縦の溝
  picTower(H,T,0,0,{n:8,a:FTG+Math.PI/8,lv:[[0,33.4],[1.2,33.4],[1.21,32],[2.4,32],[2.41,30.6],[8.2,29.4],[8.3,30.4],[B-gh(0,0),30.4]],col:c,sd:3,dig:6});yield;
  for(let i=0;i<8;i++){const a=FTG+(i+.5)*Math.PI/4,q=at(a,30.2);picFrus(T,...q,a,5,3.4,3,2.6,y0-3,B+1.8,c[i%2?1:3]);for(let j=-2;j<=2;j++){const e=FTG+i*Math.PI/4,d=29.6*Math.cos(Math.PI/8),x=j*4,ca=Math.cos(e),sa=Math.sin(e);if(i===0&&Math.abs(j)<2)continue;if(j%2===0)ftSlit(T,0,0,e,d-.5,x,y0+3.6,1,3.2,c[0]);else box(ca*(d-.1)-sa*x,sa*(d-.1)+ca*x,e,1.3,1.5,y0+2,B-.2,mul(c[1],.94));}
    const e=FTG+i*Math.PI/4,d=30.4*Math.cos(Math.PI/8)-.5;for(let j=-3;j<=3;j++){if(R()<.16)continue;box(Math.cos(e)*d-Math.sin(e)*j*2.9,Math.sin(e)*d+Math.cos(e)*j*2.9,e,.9,2.7,B-.2,B+1.1*rr(.7,1.1),mul(c[0],rr(.96,1.07)));}}
  yield;
  // 正面の石段（門の大通りの側）
  for(let k=0;k<20;k++)box(0,-33.6+k*.3+0,0,7.4,5.4-k*.12,y0-2,y0+(B-y0)*(k+1)/20,mul(k%2?'#c4b08c':'#cdbb99',rr(.96,1.04)));for(const s of[-1,1])picFrus(T,s*4.6,-31.4,0,1.8,7.6,1.5,4.4,y0-3,B+1.4,c[2]);
  yield;
  // 保管のタンク：石を積んだ丸い筒、縦の控え、錆びた鉄の帯
  for(const[k,h,m]of FTK.T){yield;const a=FTK.A(k),[p,q]=at(a,FTK.R),r=FTK.r,n=20,g=gh(p,q),b=B-g;
    wlm(1,()=>picTower(H,T,p,q,{n,a:k,lv:[[0,r],[b,r*1.06],[b+1.3,r*1.06],[b+1.31,r],[b+h*.33,r],[b+h*.66,r*.995],[b+h,r*.99]],col:c,sd:k*3,dig:3,rag:m===2?4.5:0,dish:m===2?7:0}));
    for(let j=0;j<10;j++){const e=k+j/10*6.2832,x=p+Math.cos(e)*(r+.2),z=q+Math.sin(e)*(r+.2);if(m===2&&j%3===1)continue;box(x,z,e,1,.9,B-.5,B+h*(m===2?.5:.94)*rr(.92,1),mul(c[j%2?1:3],.97));}
    ftNo(()=>{for(let j=1;j<4;j++){if(m===2&&j>1)continue;const y=B+h*(j*.25-.05),A0=rr(0,6);for(let i=0;i<n;i++){const e0=i/n*6.2832,e1=(i+1)/n*6.2832;if(j===2&&Math.abs(Math.sin((e0-A0)/2))<.26)continue;/* 帯の欠け */const R0=r+.78,P=(e,z)=>Q(p+Math.cos(e)*R0,q+Math.sin(e)*R0,z),rf=Q(p,q,y),C=rust();f([P(e0,y),P(e1,y),P(e1,y+.6),P(e0,y+.6)],C,rf);f([P(e0,y+.6),P(e1,y+.6),Q(p+Math.cos(e1)*r*.98,q+Math.sin(e1)*r*.98,y+.62),Q(p+Math.cos(e0)*r*.98,q+Math.sin(e0)*r*.98,y+.62)],mul(C,1.1),Q(p,q,y-9));}
        for(let s=0;s<3;s++){const e=rr(0,6.28),w=rr(.3,.9)/r,l=rr(2,4.4),P=(x,z)=>Q(p+Math.cos(e+x)*(r+.06),q+Math.sin(e+x)*(r+.06),z);f([P(-w,y),P(w,y),P(w*.4,y-l),P(-w*.4,y-l)],'#96704e',Q(p,q,y));}}/* 錆のしみ */});
    if(m===2){for(let j=0;j<16;j++){const e=a+rr(-1,1),d=r+rr(-1,5),x=p+Math.cos(e)*d,z=q+Math.sin(e)*d;if(Math.hypot(x,z)>27.5)continue;box(x,z,rr(0,3),rr(1,2.8),rr(.8,2),B-.4,B+rr(.4,2.2),mul(pick(c),rr(.85,1.05)));}}
    else{/* ふた：低い石の段と、手すり */const y=B+h;cyl(p,q,r*1.08,r*1.08,y-.5,y+.5,n,mul(c[2],1),.01);for(let j=0;j<n;j++){if(R()<.2)continue;const e=(j+.5)/n*6.2832;box(p+Math.cos(e)*(r*1.03-.3),q+Math.sin(e)*(r*1.03-.3),e,.7,r*6.2832/n,y+.4,y+1.5*rr(.8,1.1),mul(c[0],rr(.95,1.07)));}
      // タンクの上の見張りの小さな塔
      const hh=[0,8.5,5.6,11.5,0,6.6][k],an=a;picFrus(T,p,q,an,7.4,6.4,6.8,5.8,y+.3,y+hh,c[k%2]);picFrus(T,p,q,an,8.2,7.2,8.2,7.2,y+hh,y+hh+2.6,mul(c[2],.98));for(const[e,d,w]of[[an,4.1,3.6],[an+Math.PI,4.1,3.6],[an+1.5708,3.6,4.1],[an-1.5708,3.6,4.1]]){ftNo(()=>{const ca=Math.cos(e),sa=Math.sin(e),P=(x,z)=>Q(p+ca*(d+.05)-sa*x,q+sa*(d+.05)+ca*x,z);f([P(-w*.72,y+hh+1),P(w*.72,y+hh+1),P(w*.72,y+hh+1.65),P(-w*.72,y+hh+1.65)],FTC.dark,Q(p,q,y+hh+1));});for(const s of[-1,1])ftSlit(T,p,q,e,d-.55,s*1.4,y+hh*.5,.5,1.7,c[0]);}for(const s of[-1,1])box(p+Math.cos(an)*s*2.2,q+Math.sin(an)*s*2.2,an,2.6,6.4,y+hh+2.5,y+hh+3.5*rr(.95,1.05),c[1]);}}
  yield;
  // 吸い上げの太い管：地の底から立ち上がり、基壇の前の面をつらぬいて城の胴へ入る。鉄の外板・つば・錆
  {const[p,q]=at(FTK.A(0),FTK.R-3.2),r=3.5,h=27;wlm(5,()=>{for(let k=0;k<6;k++)cyl(p,q,r,r,B-1+k*h/6,B-1+(k+1)*h/6,18,rust());});ftNo(()=>{for(let k=0;k<=6;k++){const y=B-1+k*h/6;cyl(p,q,r+.55,r+.55,y-.35,y+.35,18,mul(FTC.iron,1.15),.01);if(k<6)for(let j=0;j<9;j++){const e=j/9*6.2832;box(p+Math.cos(e)*(r+.62),q+Math.sin(e)*(r+.62),e,.24,.3,y-.5,y+.5,'#5d4a3c');}}});
    // ひじ：城の胴へ曲がる
    wlm(5,()=>{const n=14,K=5,G=(k,i)=>{const t=k/K*1.5708,cy=B-1+h,cq=q+r+1,e=i/n*6.2832,x=Math.cos(e)*r,w=Math.sin(e)*r,rad=(r+1)-w;return Q(p+x,cq-Math.cos(t)*rad,cy+Math.sin(t)*rad);};for(let k=0;k<K;k++)for(let i=0;i<n;i++){const t=(k+.5)/K*1.5708;f([G(k,i),G(k,i+1),G(k+1,i+1),G(k+1,i)],rust(),Q(p,q+r+1-Math.cos(t)*(r+1),B-1+h+Math.sin(t)*(r+1)));}});
    // ポンプの塊：両わきの角ばった石と鉄
    for(const s of[-1,1]){picFrus(T,p+s*6.1,q-.6,0,4,6.4,3.6,5.8,B-1,B+7.5,c[1]);wlm(5,()=>box(p+s*6.1,q-.6,0,3,4.8,B+7.5,B+10.4,rust()));ftNo(()=>{bar(Q(p+s*4.4,q-.6,B+9),Q(p+s*3.2,q-.6,B+9),1.5,'#6b4736');bar(Q(p+s*4.4,q-1.6,B+3),Q(p+s*3.2,q-1.2,B+3),1.1,'#6b4736');});}}
  yield;
  // タンクどうしと吸い上げ管をつなぐ太い管
  ftNo(()=>{for(const[i,j,y]of[[1,2,5],[2,3,8],[3,4,4],[4,5,6],[5,0,5],[0,1,7]]){const A=at(FTK.A(i),FTK.R+1.5),Z=at(FTK.A(j),FTK.R+1.5);bar(Q(...A,B+y),Q(...Z,B+y),1.7,pick(FTC.rust));for(const t of[.38,.62]){const x=[A[0]+(Z[0]-A[0])*t,A[1]+(Z[1]-A[1])*t],u=[A[0]+(Z[0]-A[0])*(t+.02),A[1]+(Z[1]-A[1])*(t+.02)];bar(Q(...x,B+y),Q(...u,B+y),2.3,FTC.iron);}}});
  yield*ftKeep(H,T,B);}
/* 見張りの城：タンクの間から立ち上がる角ばった石の胴。縦の厚い板と深い溝、段ちがいの張り出し、いちばん上の細い見張り塔 */
function* ftKeep(H,T,B){const{f,Q,rr,R,mul,box,bar,pick}=T,c=FTC.col,S=[0,1,2,3].map(k=>FTG+k*Math.PI/2),P=(e,d,x)=>[Math.cos(e)*d-Math.sin(e)*x,Math.sin(e)*d+Math.cos(e)*x];
  // 胴：芯と、面ごとの厚い縦の板（高さがふぞろい）
  picFrus(T,0,0,FTG,14,14,12.6,12.6,B-1,B+44,c[1]);for(const[k,e]of S.entries())for(const[x,w,h,d]of[[-5.4,2.9,[41,37,43,39][k],1.5],[-1.75,2.7,[34,43,38,42][k],1.9],[1.9,2.7,[43,36,42,33][k],1.5],[5.4,2.9,[38,42,35,43][k],1.8]]){const q=P(e,6.6,x);picFrus(T,...q,e,d*2+.6,w,d*2-.4,w-.2,B-1,B+h,c[(k+Math.round(x+6))%4]);const m=P(e,6.6,x);if(Math.abs(x)<2)for(let y=6;y<h-4;y+=5.2)if(R()<.8)ftSlit(T,...m,e,d+.14-.45*(y/h),0,B+y,.55,2.3,c[0]);}
  yield;
  // 1つ目の張り出し（B+27〜34）：持ち送りで支えた箱。タンクの上への橋が出る
  const wide=(y,l,h,cc,sl)=>{picFrus(T,0,0,FTG,l-3,l-3,l,l,y-2.6,y,mul(cc,.84));picFrus(T,0,0,FTG,l,l,l,l,y,y+h,cc,FTC.top);for(const e of S){for(let j=-2;j<=2;j++){const q=P(e,l/2-.2,j*l/5.4);box(...q,e,1.5,1.2,y-3,y+.2,mul(c[3],.9));}ftNo(()=>{const V=(x,z)=>Q(...P(e,l/2+.06,x),z);for(const s of sl)for(const[a,b]of s[2]||[[-.4,.4]])f([V(l*a,y+s[0]),V(l*b,y+s[0]),V(l*b,y+s[0]+s[1]),V(l*a,y+s[0]+s[1])],FTC.dark,Q(0,0,y+s[0]));});for(let j=-3;j<=3;j++){if(R()<.14)continue;const q=P(e,l/2-.45,j*l/7);box(...q,e,.9,l/7*.96,y+h-.2,y+h+1.4*rr(.8,1.12),mul(c[0],rr(.96,1.07)));}}};
  wide(B+44,17.4,6.4,c[0],[[2.2,.9,[[-.42,-.06],[.06,.42]]],[4.4,.45]]);yield;
  // 上の胴と、二つ目の張り出し、細い塔
  picFrus(T,.8,1.2,FTG,10.6,10.6,9.6,9.6,B+50,B+60,c[3]);for(const e of S)for(const x of[-3.4,0,3.4]){const q=P(e,5,x);box(q[0]+.8,q[1]+1.2,e,1.5,1.9,B+50,B+58.6*rr(.985,1.01),mul(c[1],rr(.97,1.05)));}
  picFrus(T,.8,1.2,FTG,9.4,9.4,12,12,B+58,B+60,mul(c[3],.82));picFrus(T,.8,1.2,FTG,12,12,12,12,B+60,B+63.4,c[2],FTC.top);ftNo(()=>{for(const e of S){const V=(x,z)=>{const q=P(e,6.06,x);return Q(q[0]+.8,q[1]+1.2,z);};f([V(-4.9,B+61.3),V(4.9,B+61.3),V(4.9,B+62.2),V(-4.9,B+62.2)],FTC.dark,Q(.8,1.2,B+61));}});
  picFrus(T,-1.8,3.2,FTG,5.4,4.6,4.4,3.8,B+63,B+75,c[1]);picFrus(T,-1.8,3.2,FTG,5.8,5,5.8,5,B+75,B+77.4,c[0]);for(const e of S)for(const y of[66,70.4])ftSlit(T,-1.8,3.2,e,2.45,0,B+y,.5,2,c[0]);ftNo(()=>{bar(Q(-1.8,3.2,B+77),Q(-1.5,3.2,B+84),.26,'#5a4636');bar(Q(-3,3.2,B+81),Q(-.2,3.2,B+81.2),.16,'#5a4636');});
  yield;
  // 横に張り出した見張りの箱：面から突き出す、ふぞろいの塊
  for(const[k,x,y,w,h,d]of[[1,-3,31,4.6,4.4,4.2],[3,2.6,24,5,5,4.4],[2,-2.4,36,5.4,4,3.8],[0,3.6,35.5,4,3.8,3.4],[2,4,18,4,4.6,3.6]]){const e=S[k],q=P(e,7+d/2,x);picFrus(T,...P(e,7+d/2-.6,x),e,d-1.8,w-1,d,w,B+y-2.4,B+y,mul(c[3],.84));picFrus(T,...q,e,d,w,d,w,B+y,B+y+h,c[(k+1)%4],FTC.top);ftNo(()=>{const V=(a,z)=>Q(...P(e,7+d+.05,x+a),z);f([V(-w*.36,B+y+h*.45),V(w*.36,B+y+h*.45),V(w*.36,B+y+h*.45+.7),V(-w*.36,B+y+h*.45+.7)],FTC.dark,Q(...q,B+y));});box(...q,e,d+.5,w+.5,B+y+h,B+y+h+.5,mul(c[2],1.03));}
  // 橋：城の胴から、タンクの上の塔へ
  for(const[k,h]of FTK.T){if(k===4)continue;const a=FTK.A(k),y=B+h+.55,A=ftP(a,6),Z=ftP(a,FTK.R-2.6),m=[(A[0]+Z[0])/2,(A[1]+Z[1])/2],L=FTK.R-8.6;box(...m,a,L,2.4,y-1.3,y+.1,mul(c[1],.95));for(const s of[-1,1])box(m[0]-Math.sin(a)*s*1.1,m[1]+Math.cos(a)*s*1.1,a,L,.4,y,y+1.1,c[0]);const q=ftP(a,8.6);picFrus(T,...q,a,.6,2,3.6,2.2,y-5.4,y-1.2,mul(c[3],.9));}
  // 欠けた角の石と、段の上のくず
  for(let i=0;i<20;i++){const a=rr(0,6.28),r=rr(24.5,27.5),q=ftP(a,r);if(Math.abs(q[0])<6&&q[1]<0)continue;box(...q,rr(0,3),rr(.7,2),rr(.6,1.5),B-.3,B+rr(.2,1),mul(pick(c),rr(.86,1.05)));}}
// 庭：木・つぼ・物干し・日よけ
function* ftYard(H,T){const{rr,gh}=T,CL=['#a34f3a','#4d7a80','#bd9448','#cdbf9f'];for(const[p,q,a,b]of H.YD){yield;const w=picW(H,p,q);if(a<.42)hsTree(H,a<.16?2:a<.2?3:4,w[0],w[1],a<.22?rr(.6,.85):rr(.7,1.1),b);else ydPut(H,['jars','bags','bench','shade','junk','line','jars'][Math.floor(b*7)],w[0],w[1],b*6.28,b*7>=5&&b*7<6?3:0,'#a08a68',CL[Math.floor(a*97)%4],b);}}
