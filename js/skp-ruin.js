/* ================= 南の検問所：門の崩れと、吊りフックのクレーン（作者の指示 2026-12-26） =================
   「門の全体に汚しと欠け、遺跡の雰囲気を加算」「門の下に向けて壁や橋部分から多数のクレーンや吊りフックを作る」
   汚れ・錆・はがれ・ひびは面の描き方（js/wall-gl.js の 11番）。ここは形で見せる物：
   ・skpLedge  端が欠けて、長さと出がふぞろいになった棚
   ・skpBreak  丸い柱や塔の殻が割れて、中の骨組みが見える穴
   ・skpRuinG  割れた所・たれた綱と布・落ちた柱と板・壁と橋と天井のクレーン
   u＝奥、y＝高さ、v＝横。道（v＝355 のまわり）の上のフックは、地面から60mより下へおろさない（車両とカメラに当たらないように）。 */
// 端の欠けた棚：短い板に分け、出をふぞろいにする
function skpLedge(K,f,x0,x1,y0,y1,o0,o1,col,R){const{bx,mul,h3,face}=K;let x=x0;const c=h3(col);while(x<x1-.1){const w=Math.min(x1-x,7+R()*17),r=R(),o=r<.10?o0+Math.max(4,(o1-o0)*.42):r<.32?o1-1.2-R()*3.4:o1-R()*.35,e=x+(x1-x-w<4?x1-x:w),y=r<.10?y1:y1-(R()<.25?R()*(y1-y0)*.35:0);
    /* 欠けた角：手前の面をななめに切る */const s=R()<.3?1.5+R()*2.5:0,g=R()<.5,ce=f.p((x+e)/2,(y0+y)/2,(o0+o)/2),P=[[x,o0],[e,o0],[e,o-(g?s:0)],[g&&s?e-s*1.4:e,o],[!g&&s?x+s*1.4:x,o],[x,o-(g?0:s)]].filter((p,i,A)=>!i||Math.hypot(p[0]-A[i-1][0],p[1]-A[i-1][1])>.05),k=mul(c,.93+R()*.12);
    face(P.map(p=>f.p(p[0],y,p[1])),mul(k,1.08),ce);face(P.map(p=>f.p(p[0],y0,p[1])),mul(k,.55),ce);for(let i=1;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(!((i+1)%P.length))break;face([f.p(a[0],y0,a[1]),f.p(b[0],y0,b[1]),f.p(b[0],y,b[1]),f.p(a[0],y,a[1])],mul(k,Math.abs(a[1]-b[1])<.1?1:.88),ce);}{const a=P[P.length-1],b=P[0];face([f.p(a[0],y0,a[1]),f.p(b[0],y0,b[1]),f.p(b[0],y,b[1]),f.p(a[0],y,a[1])],mul(k,.88),ce);}x=e;}}
// 割れた穴：on(a,y,o)＝曲がった面の上の点（a は横の長さ m）。暗い奥・横と縦の骨・ふちの白い欠け
function skpBreak(K,on,w,h,col,R,nr){const{face,beam,mul,h3,F}=K,n=9,c=h3(col),L=[];for(let j=0;j<=n;j++){const e=Math.sqrt(Math.max(.03,1-Math.pow(j/n*2-1,2)));L.push([-w/2*e*(.62+R()*.5),w/2*e*(.62+R()*.5)]);}
  const m=Math.max(2,Math.round(w/4));for(let j=0;j<n;j++){const a=L[j],b=L[j+1],y0=h*(j/n-.5),y1=h*((j+1)/n-.5);for(let i=0;i<m;i++){const q=(l,t)=>l[0]+(l[1]-l[0])*t,P=[on(q(a,i/m),y0,.18),on(q(a,(i+1)/m),y0,.18),on(q(b,(i+1)/m),y1,.18),on(q(b,i/m),y1,.18)];face(P,(i+j)%3?'#241c19':'#2f2521',on(0,(y0+y1)/2,-30));}}
  const n0=F.length;for(let j=1;j<n;j++){const a=L[j],y=h*(j/n-.5);if(j%2)for(let i=0;i<m;i++){const q=t=>a[0]+(a[1]-a[0])*t;beam(on(q(i/m)*1.02,y,.5),on(q((i+1)/m)*1.02,y,.5),.55,j%4===1?'#7a4227':'#5d4a3c');}
    for(const s of[0,1]){const x=a[s],g=s?1:-1,z=1+R()*1.6,k=mul(c,.96+R()*.2);/* ふちの欠けたかけら */const A=on(x-g*.4,y-z*.9,.1),B=on(x+g*z,y,.1),C=on(x-g*.4,y+z*.9,.1),D=on(x+g*.1,y,.75+R()*.5),ce=on(x+g*.2,y,-6);face([A,B,D],k,ce);face([B,C,D],mul(k,1.08),ce);face([C,A,D],mul(k,.7),ce);}}
  for(const x of[-.24,.05,.28])beam(on(x*w,-h*.40,.42),on(x*w,h*.38*(.7+R()*.3),.42),.6,x>0?'#8a3a26':'#4d4a48');if(nr)for(let i=n0;i<F.length;i++)F[i].nr=1;}
function* skpRuinG(K){const{F,U0,UF,UB,FR,wallV,wallU,around,bx,qd,tube,beam,face,smf,gh,mix,mul,h3,rp,yB,tcol}=K,Z=SKZ,TAU=Math.PI*2,R=rng(6631),rr=(a,b)=>a+(b-a)*R(),pick=A=>A[Math.floor(R()*A.length)],YC=352;
  const ST=['#7c5a34','#8a4a2c','#6a5a4a','#4f5358','#93703a'],near=fn=>{const n=F.length;fn();for(let i=n;i<F.length;i++)F[i].nr=1;};
  const cat=(a,b,sg,w,c,n)=>{n=n||7;const P=k=>{const t=k/n;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sg*4*t*(1-t),a[2]+(b[2]-a[2])*t];};for(let k=0;k<n;k++)beam(P(k),P(k+1),w,c);};
  // ---- フック：滑車の箱・つめ。p＝綱の下の端（u,y,v）。s＝大きさ ----
  const wx={p:(q)=>q},hook=(p,s,load)=>{const f={p:(x,y,o)=>[p[0]+o,p[1]+y,p[2]+x]};bx(f,-s*.55,s*.55,-s*1.3,0,-s*.36,s*.36,'#b98a2c');near(()=>{for(const o of[-.37,.37])for(const y of[-.35,-.95])qd({p:(x,yy,oo)=>f.p(x,yy,o<0?-oo:oo)},-s*.3,s*.3,s*(y-.22),s*(y+.22),s*.38,'#2a2623');});beam(f.p(0,-s*1.3,0),f.p(0,-s*1.9,0),s*.3,'#4a4541');
    const C=[[0,-1.8],[.62,-2.1],[.85,-2.75],[.55,-3.4],[-.1,-3.6],[-.7,-3.25],[-.85,-2.7]];for(let i=0;i+1<C.length;i++)beam(f.p(C[i][0]*s,C[i][1]*s,0),f.p(C[i+1][0]*s,C[i+1][1]*s,0),s*(i>4?.2:.36),'#57504a');
    if(!load)return;const y=-s*3.5,c=pick(['#a8482f','#3f6f7a','#b98a3a','#6a7448','#8f8878']);
    if(load===1){/* コンテナ */const L=15,W=6,H=6.2,t=y-7;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])beam(f.p(0,y,0),f.p(a*L/2,t,b*W/2),.3,'#3a3532');bx(f,-L/2,L/2,t-H,t,-W/2,W/2,c);near(()=>{for(const e of[-1,1])for(let x=-L/2+.8;x<L/2-.4;x+=1.5)bx({p:(a,b,o)=>f.p(a,b,o*e)},x,x+.5,t-H+.4,t-.4,W/2-.1,W/2+.22,mul(h3(c),.82));});}
    else if(load===2){/* 鉄骨の束 */const L=17,t=y-5;for(const a of[-1,1])beam(f.p(0,y,0),f.p(a*L*.32,t,0),.3,'#3a3532');for(const[o,h]of[[-1.1,0],[0,0],[1.1,0],[-.5,-1.1],[.6,-1.1]])bx(f,-L/2+h,L/2+h*.6,t+h-1,t+h,o-.45,o+.45,pick(ST));}
    else{/* 網に入れた石の塊 */const t=y-3,r=4.2;for(let k=0;k<6;k++){const a=k/6*TAU;beam(f.p(0,y,0),f.p(Math.cos(a)*r,t-3,Math.sin(a)*r),.26,'#4a3a2c');}const pr=[[t-9.5,.6,.6],[t-7.6,r*.8,.8],[t-4.5,r,1],[t-1.8,r*.75,1.1],[t-.6,.8,1.15]],Q=(i,q)=>{const a=i/7*TAU,w=q[1]*(1+.18*Math.sin(i*2.6+q[0]));return f.p(Math.cos(a)*w,q[0]-p[1]+p[1],Math.sin(a)*w);};for(let j=0;j<4;j++)for(let i=0;i<7;i++)face([Q(i,pr[j]),Q(i+1,pr[j]),Q(i+1,pr[j+1]),Q(i,pr[j+1])],mul(h3('#a98a66'),pr[j][2]*(.9+.1*(i%3))),f.p(0,t-5,0));}};
  // 綱：2本。下の端にフック。drop＝おろす長さ
  const line=(a,drop,s,load)=>{const b=[a[0],a[1]-drop,a[2]];for(const e of[-.3,.3])beam([a[0],a[1],a[2]+e*s],[b[0],b[1],b[2]+e*s],Math.max(.32,s*.13),'#2e2a28');hook(b,s,load);};
  // くさり：太い節をならべる
  const chain=(a,drop,s,load)=>{s*=1.7;beam(a,[a[0],a[1]-drop,a[2]],s*.15,'#3a3330');near(()=>{const n=Math.min(64,Math.floor(drop/(s*1.1)));for(let k=0;k<n;k++){const y=a[1]-(k+.5)*drop/n,h=drop/n*.56,w=s*.34,q=k%2;const z=w+s*.09;/* 1つの節＝平たい輪の両わき（板2枚。棒で作ると、くさりだけで3万枚を超える） */for(const e of[-1,1]){const A=e*(w-s*.09),B=e*z,P=(r,yy)=>[a[0]+(q?r:0),yy,a[2]+(q?0:r)],t=q?[0,0,-60]:[60,0,0];face([P(A,y-h),P(B,y-h),P(B,y+h),P(A,y+h)],'#6a5545',[a[0]+t[0],y,a[2]+t[2]]);}}});hook([a[0],a[1]-drop,a[2]],s,load);};
  // ---- 壁から張り出すクレーン：f＝壁の枠（x 横・y 高さ・o 手前）。L＝腕の長さ、dr＝おろす長さ ----
  const jib=(f,x,y,L,dr,s,load,q)=>{q=q||{};const sk=q.sink||6,c=pick(ST),c2=mul(h3(c),.72),H=L*.16+2.2,w=1.5*s,n=Math.max(4,Math.round(L/6)),up=q.up||0,P=(k,h,e)=>f.p(x+e*w*(1-.45*k),y+up*k*L+h*(1-.5*k),k*L);
    bx(f,x-w*1.9,x+w*1.9,y-H*.9,y+H*1.5,-sk,1.6,'#6b6258');near(()=>{for(const a of[-1,1])for(const b of[-.6,.3,1.2])bx(f,x+a*w*1.5-.35,x+a*w*1.5+.35,y+H*b-.35,y+H*b+.35,1.5,2.1,'#3a3532');});
    for(const e of[-1,1])beam(P(0,0,e),P(1,0,e),.85*s*.7,c);beam(P(0,H,0),P(1,H,0),.95*s*.7,c);near(()=>{for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n;for(const e of[-1,1]){beam(P(a,0,e),P((a+b)/2,H,0),.4*s,c2);beam(P((a+b)/2,H,0),P(b,0,e),.4*s,c2);}beam(P(a,0,-1),P(a,0,1),.4*s,c2);}});
    /* 支えの綱と、下の突っぱり */beam(f.p(x,y+H*2.6+L*.18,-3),P(.72,H,0),.45*s,'#3a3532');beam(f.p(x,y-H*1.4-L*.12,-2),P(.36,0,0),.8*s,c2);bx(f,x-w*1.2,x+w*1.2,y+H*2.3+L*.18,y+H*2.9+L*.18,-sk*1.5,1,'#5d5248');
    /* 巻き上げの小屋 */if(q.cab!==0){bx(f,x+w*1.3,x+w*1.3+4.4*s,y-1.6*s,y+3*s,1-sk,5.4*s,pick(['#8f8878','#a2553a','#4f7078','#b08a4c']));bx(f,x+w*1.3-.3,x+w*1.3+4.7*s,y+3*s,y+3.5*s,-5,6*s,'#544a40');qd(f,x+w*1.3+.7*s,x+w*1.3+3.6*s,y+.3*s,y+2.1*s,5.45*s,R()<.4?'#e0a548':'#23262b');}
    const kk=q.k||rr(.72,.94),t=P(kk,-.2,0),b=f.p(x,y+up*kk*L-1.6*s,kk*L);bx(f,x-w*.8,x+w*.8,y+up*kk*L-1.6*s,y+up*kk*L+.3,kk*L-1.5*s,kk*L+1.5*s,'#4a4541');line(b,dr,s*1.25,load);if(L>34&&R()<.7)chain(f.p(x,y+up*.4*L-.2,L*.4),dr*rr(.3,.6),s*.85,0);};
  const drop=(u,v,y,want)=>{/* おろせる長さ：地面から、道の上は60m、ほかは14mより上で止める */const g=gh(u,v);return Math.max(8,Math.min(want,y-g-(Math.abs(v-Z.GV)<52?78:32)));};
  const jibAt=(f,x,y,L,want,s,load,q)=>{L*=1.35;s*=1.6;/* 高さ300m級の門に対して、町から見て読める太さにする */const p=f.p(x,y,L*.85);jib(f,x,y,L,drop(p[0],p[2],y,want),s,load,q);};
  // ---- 1. 土の塔の壁から（門の側と、町の側へ） ----
  const Yt=(i,y)=>(y-yB)/(Z.T[i][2]-yB),tf=(i,a,y)=>{const p=rp(i,Yt(i,y),a);return around(U0,Z.T[i][0],a,Math.hypot(p[0]-U0,p[2]-Z.T[i][0]));};
  for(const[i,da,y,L,dr,s,ld]of[[4,.55,150,34,70,1.1,1],[4,.1,214,40,120,1.25,0],[4,-.55,268,38,150,1.2,3],[4,.62,322,44,190,1.35,2],[4,-.15,392,42,130,1.3,0],[4,-.75,120,28,60,1,0],
    [5,-.62,132,36,70,1.15,2],[5,-.2,186,44,110,1.3,0],[5,-.68,246,46,150,1.35,1],[5,.3,300,44,190,1.35,0],[5,-.35,352,50,220,1.5,3],[5,.05,420,48,170,1.4,1],[5,.55,212,38,120,1.2,0],
    [3,.4,170,32,90,1.1,0],[3,-.3,262,38,140,1.2,1],[3,.05,366,40,180,1.3,0],[2,.3,204,34,110,1.1,2],[2,-.35,312,38,170,1.25,0],[1,.2,188,30,100,1.05,0],[1,-.3,276,34,130,1.15,1]]){yield;for(const b of i>3?[0,1]:[0]){if(b&&(y*7+i)%3===0)continue;jibAt(tf(i,(b?0:Math.PI)+(b?-da:da),y),0,y,L,dr*(b?.8:1),s,b?0:ld,{sink:26});/* 塔の壁は上ほど奥へ引くので、支えを深く差す */}}
  // ---- 2. 門の軒と渡り廊下から、まっすぐ手前へ ----
  FR.forEach((f,b)=>{const J=[[182,362,34,120,1.2,2],[246,386,52,205,1.6,0],[300,392,58,150,1.7,1],[338,366,40,210,1.35,0],[384,388,50,180,1.5,3],[453,366,44,230,1.4,1],[533,372,46,160,1.45,0],[566,360,34,240,1.2,2]];J.forEach(([x,y,L,dr,s,ld],k)=>{if(b&&k%2)return;jibAt(f,x,y,L,dr,s,b?0:ld,{up:k%3===1?.16:0});});
    // 柱と柱の間の廊下の下：短い腕とくさり
    for(const[x,y,L]of[[440,163,17],[466,163,14],[520,163,16],[548,163,13],[178,150,16],[200,236,14]]){const g={p:(a,c,o)=>f.p(a,c,o+(x>400?3:4)),n:f.n};beam(g.p(x,y-3,-8),g.p(x,y-3,L),1.3,pick(ST));beam(g.p(x,y-13,-8),g.p(x,y-3.4,L*.7),.8,'#4a4541');const p=g.p(x,y-3.6,L-1);chain(p,drop(p[0],p[2],p[1],rr(28,92)),rr(.9,1.3),x===466?1:0);}
    // 軒の下に並ぶ、くさりのフック
    for(let k=0;k<13;k++){const x=164+k*32+rr(-7,7);if([221,415,492].some(q=>Math.abs(q-x)<20))continue;const p=f.p(x,YC+.6,rr(8,13));chain(p,drop(p[0],p[2],p[1],rr(26,150)),rr(.9,1.5),k%5===2?3:0);}});
  // ---- 3. 橋（塔の間の棚）の下の段から ----
  for(let i=0;i<5;i++){const A=Z.T[i],B=Z.T[i+1],va=A[0],vb=B[0],hA=A[2]*.77,hB=B[2]*.70,h4=i===4,sag=.075*Math.min(A[2],B[2])*(h4?.8:1),top=s=>hA+(hB-hA)*s-sag*4*s*(1-s),bot=h4?432:yB+.54*(Math.min(hA,hB)-sag-yB),sh=h4?2:i?5:4,n=h4?9:i?6:3,thk=s=>(h4?30:26)*(1-.25*(1-Math.pow(Math.abs(2*s-1),2)));
    for(const e of[-1,1])for(let k=0;k<n;k++){yield;if(e>0&&k%2)continue;const s=(h4?.2:.28)+(k+.5)/n*(h4?.6:.44)+rr(-.012,.012),j=k%3===1?Math.min(sh,3):k%3===2?Math.min(sh,2):1,v=va+(vb-va)*s,y=bot+(top(s)-bot)*(j/sh),f={p:(x,yy,o)=>[U0+e*(thk(s)+o),yy,v+x],n:(a,b,c)=>[e*c,b,a]};
      if(k%2===0)jibAt(f,0,y,rr(20,30)*(i?1:.7),rr(60,150)*(i?1:.5),i?1.15:.8,k%4===0?pick([1,2,3]):0,{cab:k%4?0:1});
      else{const L=11;beam(f.p(0,y,-6),f.p(0,y+.5,L),1.4,pick(ST));beam(f.p(0,y+8,-8),f.p(0,y+1,L*.8),.6,'#3a3532');const p=f.p(0,y,L-1);/* となりの低い所（しずく形の穴の前）まで長くおろす */chain(p,drop(p[0],p[2],p[1],rr(50,170)*(i?1:.5)),1.25,0);}}
  }
  // ---- 4. 門の広間と道の天井：走る桁と、フック ----
  for(const u of[UF+16,UF+52,(UF+UB)/2,UB-52,UB-16]){yield;const f=wallU(u,-1);for(const e of[-3,3]){bx(f,238,313,YC-17,YC-12.5,e-.9,e+.9,'#7c5a34');bx(f,313,397,YC-17,YC-12.5,e-.9,e+.9,'#7c5a34');}for(let v=242;v<395;v+=26)beam([u,YC-14,v],[u,YC+1,v],1.6,'#4a4541');const m=u>UF+60&&u<UB-60;for(const v of m?[rr(326,384)]:[rr(246,268),rr(280,306),rr(328,384)]){bx(f,v-4,v+4,YC-20,YC-12,-4.4,4.4,'#a2752c');line([u,YC-20,v],drop(u,v,YC-20,rr(40,v<312&&!m?250:170)),rr(2.3,3.1),v<312&&R()<.6?pick([1,2,3]):0);}}
  // 渡り橋の下
  for(const v of[328,346,372,388]){const p=[U0-7,292,v];chain(p,rr(20,90),1.3,0);}
  // ---- 5. 割れた所：柱・塔の頭・右の塔の殻 ----
  for(const f of FR)for(const[x,r,c]of[[221,9.5,'#e8dab6'],[415,9.5,'#e4d9bd'],[492,11,'#e8dab6']]){const o=f.p(x,0,3),fr=Math.atan2(f.n(0,0,1)[2],f.n(0,0,1)[0]);for(const[y,h]of[[rr(52,70),rr(18,30)],[rr(112,132),rr(12,20)],[rr(236,256),rr(16,28)],[rr(284,302),rr(12,20)]]){yield;const a0=fr+rr(-.8,.8);skpBreak(K,(a,yy,q)=>{const g=a0+a/r;return[o[0]+Math.cos(g)*(r+q),y+yy,o[2]+Math.sin(g)*(r+q)];},rr(7,12),h,c,R,1);}}
  for(let i=1;i<6;i++){const T=Z.T[i],HT=i===5?.62:.79;for(let k=0;k<(i===5?0:3);k++){yield;/* 塔の頭の、丸い柱の前へ出た面 */const r0=skpR(i,.755,0)*.985,n=15,kk=Math.floor(rr(5,10)),a0=(kk+.5)/n*TAU,y0=yB+(T[2]-yB)*.775,hh=T[2]-y0,y=y0+hh*rr(.3,.55),w=TAU*r0*.95/n*1.04,d=r0*.075,f=around(U0,T[0],a0,r0*.93);skpBreak(K,(a,yy,q)=>{const t=clamp(a/(w/2),-.98,.98);return f.p(a,y+yy,d*Math.sqrt(1-t*t)*1.0+.25+q);},w*.8,hh*rr(.22,.34),'#c58a68',R,1);}}
  // 門の上の壁の、抜け落ちた石組み
  for(const f of FR)for(const[x,y,w,h]of[[256,403,16,14],[308,406,13,15],[334,398,9,18],[166,404,18,16]]){yield;skpBreak(K,(a,yy,q)=>f.p(x+a,y+yy,2.3+q),w,h,'#cbb58c',R,0);}
  // ---- 6. たれた綱・裂けた布・根 ----
  for(const f of FR){const pt=(x,y,o)=>f.p(x,y,o);for(const[a,b,s]of[[[221,196,13],[415,204,13],38],[[415,330,12],[492,318,13],16],[[221,340,12],[415,336,12],46],[[492,150,14],[560,158,6],14],[[415,152,13],[492,146,14],18],[[162,318,10],[221,300,13],12]])cat(pt(...a),pt(...b),s,.75,'#2f2a27',10);
    for(let k=0;k<26;k++){yield;const x=rr(156,580),y=pick([YC,YC+12,165,203]),o=y>300?rr(12,15):rr(2,8)-(x>400?0:0);if(y<300&&!(x>428&&x<560)||y<300&&Math.abs(x-492)<20)continue;const l=rr(8,34),p=f.p(x,y+1,o);beam(p,[p[0]+rr(-1,1),p[1]-l,p[2]+rr(-3,3)],rr(.4,.9),pick(['#2f2a27','#4a3a2c','#6a4a34']));}
    for(const[x,w,l,c]of[[262,13,44,'#8a3d2c'],[322,11,58,'#7d6a48'],[454,12,48,'#8a3d2c'],[523,10,40,'#5a6a66'],[186,9,46,'#7d6a48']]){/* 軒からたれた古い旗。すそは裂けている */const y=YC-1,n=5,o=15.6,P=(i,j)=>f.p(x-w/2+w*i/n,y-l*j/4*(j===4?.72+.28*Math.abs(Math.sin(i*2.3+x)):1),o+Math.sin(i*1.4+j*1.1+x)*.9*(j/4));for(let j=0;j<4;j++)for(let i=0;i<n;i++)face([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],mul(h3(c),1-.07*j+.06*(i%2)),f.p(x,y-l/2,-20));bx(f,x-w/2-1.5,x+w/2+1.5,y-1,y+1.2,13,o+1,'#4a4038');}}
  // ---- 7. 足元：落ちた柱の胴・板・砂に埋まった歯車 ----
  const drum=(a,b,r,c)=>{const d=[0,1,2].map(k=>b[k]-a[k]),l=Math.hypot(...d),u=d.map(v=>v/l),s0=[-u[2],0,u[0]],sl=Math.hypot(...s0)||1,s=s0.map(v=>v/sl),t=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],n=12,P=(p,i,q)=>{const g=i/n*TAU;return[0,1,2].map(k=>p[k]+(s[k]*Math.cos(g)+t[k]*Math.sin(g))*r*q);},m=[0,1,2].map(k=>(a[k]+b[k])/2);for(let i=0;i<n;i++)face([P(a,i,1),P(a,i+1,1),P(b,i+1,1),P(b,i,1)],mul(h3(c),.95+.08*(i%2)),m);for(const[p,q]of[[a,-1],[b,1]]){face(Array.from({length:n},(_,i)=>P(p,i,1)),mul(h3(c),.8),m);face(Array.from({length:n},(_,i)=>P(p,i,.62).map((v,k)=>v+u[k]*q*.12)),'#2a2320',m);}};
  for(const[u,v,an,l,r]of[[-46,196,.4,26,8.5],[-62,262,1.9,18,8],[-34,452,.9,30,9.5],[-66,508,2.3,20,9],[-58,430,.1,15,7.5],[-40,540,1.4,17,7],[-78,226,2.7,13,8],[-72,574,.5,22,8.5]])for(const e of[0,1]){yield;const x=e?UB-u*.9:UF+u,g0=gh(x,v);if(e&&l<17)continue;const c=Math.cos(an)*l/2,s=Math.sin(an)*l/2;drum([x-c,gh(x-c,v-s)+r*.35,v-s],[x+c,gh(x+c,v+s)+r*.5,v+s],r,pick(['#e0d2ae','#d3c29a','#cbb994']));}
  for(let k=0;k<34;k++){yield;const e=k%3===0,v=rr(160,572),u=e?UB+rr(16,70):UF-rr(20,84);if(Math.abs(v-Z.GV)<50)continue;const g=gh(u,v),a=R()*TAU,l=rr(7,17),w=rr(4,8),t=rr(.12,.5),ca=Math.cos(a),sa=Math.sin(a),f={p:(x,y,o)=>[u+ca*x-sa*o,g+y+x*t,v+sa*x+ca*o]};bx(f,-l/2,l/2,-2.4-l*t*.4,rr(.4,1.8),-w/2,w/2,pick(['#cdbd98','#b9ad90','#4b4f57','#8a4a2c','#a59c86']));}}
