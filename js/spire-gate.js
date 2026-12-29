/* ================= 青い巨塔の遺跡：地下へ入る開口部（作者の指示 2026-12-29「地下に入る開口部を赤線のところに作る」） =================
   赤線は、塔の右の裏手（街の座標 p の＋の側）で、柱と柱のすき間を頂点に、外へ広がるくさびの形。その線を、左右の擁壁の足元にした。
   砂を切り分けた下り坂（幅 約170m→90m、傾き約9%）→ 巨大なアーチの口 → 奥へ下る通路。奥の暗がりで止まる（地下の中身は、まだ決めていない）。
   床の高さ・壁・当たりは、同じ式（spcC・spcW・spcF）から作る。spire-plan.js のあと、spire-tower.js の前に読む */
const SPC={M:300,E:150,O:575,HT:29,off:false};/* 口の p、奥の p、坂の始まりの p、通路の幅の半分。地面を変えてよいのは中心から610mまで（hamPad の範囲）。はみ出すと、坂の途中に段ができる */
const spcC=p=>117+55*Math.max(0,Math.min(1,(p-300)/320)),spcW=p=>46+46*Math.max(0,Math.min(1,(p-300)/320));/* 真ん中の q、幅の半分 */
const spcF=p=>p>SPC.M?-20+25*Math.min(1,(p-SPC.M)/(SPC.O-SPC.M)):-20-(SPC.M-p)*.12;/* 平地からの床の高さ */
const spcIn=(p,q,m)=>p>SPC.E-10&&p<SPC.O+20&&Math.abs(q-spcC(p))<(p<SPC.M?SPC.HT+4:spcW(p))+m;
// h＝平地の高さ、n＝砂の山を足した高さ。壁の後ろは、壁の傾きより寝かせて上げる（砂が壁から突き出ないように）
function spcCut(p,q,h,n){if(SPC.off||p<SPC.E-50||p>606)return n;const e=Math.abs(q-spcC(p));if(e>190)return n;
  const w=spcW(p),f=h+spcF(p)+(p>SPC.M?3.2*smooth01((e-w+17)/16)*(.5+.5*Math.sin(p/13)*Math.sin(p/31+q)):0),up=(d,g)=>f+(n-f)*Math.max(0,Math.min(1,(d-3)/g)),W=5+.17*Math.max(0,n-f)+46*smooth01((p-470)/90);
  let r=up(Math.hypot(Math.max(0,SPC.M-p),Math.max(0,e-w)),W);if(p<=SPC.M+1)r=Math.min(r,up(Math.max(e-SPC.HT-12,SPC.E-34-p),4)/* 遠くの粗い地面の板が通路にのぞかないよう、ふたの下で広めに切る */);
  return n+(r-n)*(1-smooth01((Math.hypot(p,q)-535)/70));}
function spcPlan(H){for(const s of[-1,1]){for(let p=SPC.M+4;p<576;p+=8)picCol(H,p,spcC(p)+s*(spcW(p)+5),5.5);for(let p=SPC.E;p<SPC.M+6;p+=8)picCol(H,p,spcC(p)+s*(SPC.HT+5),5.5);for(let e=SPC.HT+8;e<spcW(SPC.M)+6;e+=7)picCol(H,SPC.M-1,spcC(SPC.M)+s*e,5);}
  for(let e=-26;e<=26;e+=6.5)picCol(H,SPC.E+4,spcC(SPC.E)+e,5);}
function* spcParts(H,T){const{f,Q,gh,rr,R,mul,pick,box,bar}=T,B=SPQB,D=SPQD,M=SPC.M,HT=SPC.HT;
  const N=(p,q)=>{SPC.off=true;const g=gh(p,q);SPC.off=false;return g;},P=(p,e,y)=>Q(p,spcC(p)+e,y),FL=p=>gh(p,spcC(p)),cl=(a,b)=>mul(pick(B),rr(a||.9,b||1.05));
  // ---- 左右の擁壁：不揃いな長さの区切りを、段ごとに少しずつ引いて積む。上は砂の高さに沿って低くなる
  for(const s of[-1,1]){let p=M+2;const an=Math.atan2(spcC(620)-spcC(300)+s*46,320);while(p<578){yield;const l=Math.min(rr(17,38),582-p),m=p+l/2,w=spcW(m),y0=FL(m),t=Math.max(N(p,spcC(p)+s*(w+13)),N(p+l,spcC(p+l)+s*(w+13)),y0+4)+rr(1.5,6),h=t-y0,bt=p-M<200&&R()<.34;let y=y0-7,k=0;
      while(y<t-.5){const v=Math.min(t,y+(k?rr(13,34):rr(18,30))),o=w+.105*(Math.max(y,y0)-y0)+rr(-.7,.7)-(bt?3.2:0),dp=9+(bt?3:0),c=cl(.86,1.06),yy=t-v<8?t:v;box(m,spcC(m)+s*(o+dp/2),an,l-.35,dp,y,yy-1.3,c);box(m,spcC(m)+s*(o+dp/2-.5),an,l+.1,dp+1,yy-1.3,yy,mul(c,1.12));
        const n=1+Math.floor(R()*4);for(let i=0;i<n;i++){const a=p+l*rr(.12,.88),hh=(yy-y)*rr(.25,.7),yb=y+(yy-y)*rr(.08,.25);if(k===0&&yb<y0)continue;const z=R();if(z<.42)box(a,spcC(a)+s*(o+.3),an,rr(1,2.6),1.4,yb,yb+hh,D);else if(z<.75)box(a,spcC(a)+s*(o-.3),an,rr(1.2,3.4),2.2,yb,yb+hh,mul(c,rr(.8,1.14)));else{const L=l*rr(.4,.9);box(m+(l-L)*rr(-.45,.45),spcC(m)+s*(o+.1),an,L,1.2,yb,yb+rr(.7,1.5),mul(D,1.5));}}
        if(R()<.6){const L=l*rr(.3,.6),a=m+(l-L)*rr(-.45,.45),q=(yy-y)*rr(.3,.55),z=y+(yy-y)*rr(.1,.4);if(k||z>y0)box(a,spcC(a)+s*(o-.5),an,L,1.8,z,z+q,mul(c,rr(.9,1.1)));}
        y=yy;k++;}
      if(bt)for(let i=0;i<3;i++)spBul(T,[p+l*(i+.5)/3,spcC(m)+s*(w+.105*h+4),t-1],rr(5,15),rr(1.4,2.6),cl(),6);else if(R()<.22)spBul(T,[m,spcC(m)+s*(w+.105*h+4),t-1],rr(6,20),rr(1.6,3),cl(),6);
      if(h>30&&R()<.55){const a=p+l*rr(.2,.8),w1=w-1.4;bar(P(a,s*w1,y0-2),P(a,s*(w1+.105*h*.8),y0+h*.8),rr(1,2),mul('#5f87a0',rr(.7,1.1)));}
      p+=l;}
    // 坂の始まりの両わきに、折れた柱の根元
    for(let i=0;i<3;i++){const a=572+i*10,e=spcW(a)+rr(-2,8),g=gh(a,spcC(a)+s*e);spBul(T,[a,spcC(a)+s*e,g-5],rr(9,24)-i*3,rr(3,5.5),cl(),7);}}
  // ---- 口の正面
  const y0=FL(M+2),C=spcC(M),ys=26,AH=48,arc=(a,k)=>[Math.cos(a)*(28+k),ys+Math.sin(a)*(AH-ys+k)],AN=[];{const n=18;AN.push([28,-8]);for(let i=0;i<=n;i++)AN.push([i/n*Math.PI]);AN.push([-28,-8]);}
  const pt=(i,k)=>AN[i].length>1?[AN[i][0]+Math.sign(AN[i][0])*k,-8]:arc(AN[i][0],k),AP=(i,k,p)=>{const[e,y]=pt(i,k);return Q(p,C+e,y0+y);};
  for(let i=0;i+1<AN.length;i++){const ref=Q(M-30,C,y0+20);for(const[k0,k1,o,c]of[[0,2.6,13,B[2]],[2.6,3.6,10.5,D],[3.6,7.4,11.5,B[1]],[7.4,8.6,8,D],[8.6,13,9,B[3]]]){const cc=mul(c,i%2?1:.92);f([AP(i,k0,M+o),AP(i+1,k0,M+o),AP(i+1,k1,M+o),AP(i,k1,M+o)],cc,ref);f([AP(i,k1,M+o),AP(i+1,k1,M+o),AP(i+1,k1,M+4),AP(i,k1,M+4)],mul(c,1.08),AP(i,k0-3,M+6));if(k0===0||c!==D)f([AP(i,k0,M+o),AP(i+1,k0,M+o),AP(i+1,k0,M-2),AP(i,k0,M-2)],mul(c,.55),AP(i,k0+4,M+6));}}yield;
  const Nt=Math.max(N(M-12,C),N(M-12,C-40),N(M-12,C+40)),TP=Nt+5,hA=e=>{const a=Math.abs(e);return a>=37?-8:ys+Math.sqrt(Math.max(0,1-(a/37)**2))*(AH-ys+9);};
  // 口のまわりの壁：縦の板の並び。口より上は、段ごとに引く
  for(let e=-62;e<62;){const w=Math.min(rr(3.4,7),62-e),m=e+w/2;const b=Math.min(hA(e),hA(e+w)),tt=y0+66+rr(-3,3);box(M-4+rr(-.8,.8),C+m,0,20,w-.3,y0+b,tt,cl(.8,1.02));if(Math.abs(m)>40&&R()<.6)box(M+6.4,C+m,0,1.2,w*.4,y0+rr(6,20),y0+rr(30,56),D);e+=w;}yield;
  {let y=y0+64,k=0;while(y<TP-1){const h=TP-y<18?TP-y:rr(9,25),x=M+4-1.7*(k+1),hw=60-k*1.5;for(let e=-hw;e<hw;){const w=Math.min(rr(7,27),hw-e),m=e+w/2,o=rr(-1.2,2.4),c=cl(.84,1.05),d=rr(-1.6,1.6);box(x-10+o,C+m,0,20,w-.35,y,y+h-1.4+d,c);box(x-9.4+o,C+m,0,20,w,y+h-1.4+d,y+h+d,mul(c,1.12));const X=x+o,z=R();
        if(z<.34&&w>8){/* 縦長の深い口。1つだけ、または大小2つ */const n=w>17?2:1;for(let j=0;j<n;j++){const ww=rr(2.4,5),q=C+m+(n>1?(j-.5)*w*.44:rr(-.15,.15)*w),u=y+h*(rr(.5,.76)),v=y+h*rr(.05,.18);box(X+.3,q,0,1,ww,v,u,D);spTube(T,[X-.2,q,u],[X+.8,q,u],[[0,ww/2,D],[1,ww/2,D]],8,{col:D,cap:D});for(const s of[-1,1])box(X+.7,q+s*(ww/2+.5),0,1.6,.9,v,u+1,mul(c,1.08));}}
        else if(z<.6)for(let j=0,g=y+h*rr(.1,.3);j<3&&g<y+h*.8;j++,g+=rr(2.5,6))box(X+.2,C+m+rr(-.1,.1)*w,0,1,w*rr(.35,.85),g,g+rr(.6,1.5),D);
        else if(z<.85)box(X+.4,C+m+rr(-.12,.12)*w,0,1.8,w*rr(.3,.65),y+h*rr(.1,.3),y+h*rr(.5,.8),mul(c,rr(.88,1.12)));
        e+=w;}y+=h;k++;yield;}
    for(let i=0;i<13;i++){const e=rr(-56,56);spBul(T,[M-6-1.7*k,C+e,TP-3],R()<.25?rr(20,32):rr(6,15),rr(1.6,3.8),cl(),6);}}
  // 口の両わきの、角ばった太い柱
  for(const s of[-1,1]){for(const[e,r,t]of[[46,8.5,TP+rr(8,18)],[60,6.5,TP+rr(-14,0)]]){const L=[];let u=0,q=r*1.25;while(u<.9){const v=Math.min(.92,u+rr(.07,.15)),c=cl();L.push([u,q,c],[v-.012,q*.97,c],[v-.012,q*1.09,mul(B[2],1.03)],[v,q*1.09,mul(B[2],1.03)]);q*=.955;u=v;}L.push([.95,q*.8,B[1]],[1,q*.3,B[2]]);spTube(T,[M+7,C+s*e,y0-8],[M-2,C+s*e,t],L,8,{col:B[0]});for(let i=0;i<4;i++)box(M+7+r*1.05,C+s*e,0,1.6,1.8,y0+12+i*22,y0+12+i*22+rr(8,14),D);yield;}}
  // ---- 通路：奥へ行くほど暗く。肋骨のような枠と、壁ぞいの管
  const dk=p=>.8*Math.pow(clamp((p-SPC.E)/(M-SPC.E),0,1),1.5)+.2,IP=(i,k,p)=>{const[e,y]=pt(i,k);return Q(p,spcC(p)+e,FL(p)+y);},n=14;
  for(let j=0;j<n;j++){yield;const a=M+2-(M+2-SPC.E)*j/n,b=M+2-(M+2-SPC.E)*(j+1)/n,m=(a+b)/2,k=dk(m);for(let i=0;i+1<AN.length;i++){const c=mul(B[(i*3+j)%4],k*rr(.62,.8)),o=IP(i,12,m);f([IP(i,0,a),IP(i+1,0,a),IP(i+1,0,b),IP(i,0,b)],c,o);/* 枠 */const r0=a-1.2,r1=a-4;f([IP(i,-1.8,r0),IP(i+1,-1.8,r0),IP(i+1,-1.8,r1),IP(i,-1.8,r1)],mul(B[2],k*.8),o);f([IP(i,-1.8,r0),IP(i+1,-1.8,r0),IP(i+1,.2,r0),IP(i,.2,r0)],mul(B[2],k),IP(i,-1,r0-6));f([IP(i,-1.8,r1),IP(i+1,-1.8,r1),IP(i+1,.2,r1),IP(i,.2,r1)],mul(B[2],k*.4),IP(i,-1,r1+6));}
    // 床：口の近くは吹き込んだ砂、奥は板
    for(let i=0;i<8;i++){const e0=-28.5+i*57/8,e1=e0+57/8,s=clamp((m-M+62+12*Math.sin(i*2.1+j))/50,0,1),c=mul('#5f86a0',rr(.85,1.08)).map((v,q)=>v+(([206,158,104])[q]-v)*s).map(v=>v*k*.9),z=(p,e)=>P(p,e,gh(p,spcC(p)+e)+.16);f([z(a,e0),z(a,e1),z(b,e1),z(b,e0)],c,P(m,(e0+e1)/2,FL(m)-9));}
    for(const s of[-1,1])for(const[y,r]of[[9,1.3],[13,.8],[21,1]])bar(P(a,s*(27.2-r),FL(a)+y),P(b,s*(27.2-r),FL(b)+y),r*1.6,mul('#7fa6bc',k*.8));}
  // 奥：折れ残った隔壁と、その向こうの闇
  {const p=SPC.E+1,y=FL(p),c=spcC(p);f([Q(p-1,c-32,y-6),Q(p-1,c+32,y-6),Q(p-1,c+32,y+52),Q(p-1,c-32,y+52)],'#030507',Q(p-20,c,y+20));for(const s of[-1,1])for(let i=0;i<5;i++)box(p+2,c+s*(26-i*3.2),0,2,3,y-3,y+rr(34,46)-i*rr(5,8),mul('#2a4356',.32+.05*i));}
  // 通路の上のふた：砂の下から出た屋根の板。まわりの砂の高さに合わせる
  for(let a=SPC.E-44;a<M-12;a+=15){yield;for(let i=0;i<6;i++){const e=-40+i*16,p=a+7.5,q=spcC(p)+e,l=Math.min(...[[-8,-8],[8,-8],[8,8],[-8,8]].map(d=>N(p+d[0],q+d[1])))-12,t=Math.max(...[[-7,-7],[7,-7],[7,7],[-7,7]].map(d=>N(p+d[0],q+d[1])))+rr(.4,3.4);box(p,q,0,15.2,16.2,l,t,cl(.8,1));if(R()<.5)box(p+rr(-3,3),q+rr(-3,3),0,rr(4,9),rr(4,9),t,t+rr(1,3.4),cl(.8,1));}}}
// 坂と通路の中（世界の座標）。両わきが切り立っているので、崖の警告を出さないために使う（js/signs.js の wrAt）
function spcAt(x,z){const H=typeof HAM!=='undefined'&&HAM.L.find(h=>h.ham==='spire');if(!H||Math.abs(x-H.x)>700||Math.abs(z-H.z)>700)return false;const l=picL(H,x,z);return l[0]<600&&spcIn(l[0],l[1],0);}
