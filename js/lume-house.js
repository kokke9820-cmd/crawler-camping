/* ================= ルーメの底の街の建物（17種類） =================
   作者の指示 2026-12-26「中の住居もディティールをブラッシュアップして、弐瓶勉風の建物を並べて」。
   見た目：窓の少ない、灰白の厚い板で組んだ塊。板と板のすき間が深い溝になり、奥は暗い。上の階が下の階からせり出す。屋上は低い塊と管。帯や飾りの色は付けない。
   大きさの表 HSDEF.lum と並べ方 lumPlan（js/town-lots.js）は前のまま（種類の番号の役目：0〜3 小さな住まい・4〜6 集合住宅・7〜8 段の棟・9〜10 低い兵舎・11〜12 塔・13 二つの棟・14〜16 円い棟）。
   素材 0.83＝11.2番（古びた肌。js/wall-gl.js）。番号の決め方は js/house.js の uHm */
HSMAT.lum=.83;HSNR.lum=1.9;
{const DK='#2f3438',ST='#6b7378',CN='#9a9b97';
HSTY.lum=(K,sp,i)=>{const R=K.R,q=K.q,[d,w,st]=sp,H=HSH3,X=d/2,Z=w/2,pk=A=>A[Math.floor(R()*A.length)];let wid=(R()*40)|0;
  // 暗い奥の窓。面から o だけ浮かせる
  const pane=(S,u0,y0,u1,y1,o)=>{const b=S.b,r=[(b.x0+b.x1)/2,(y0+y1)/2,(b.z0+b.z1)/2];K.poly([S.P(u0,y0,o),S.P(u1,y0,o),S.P(u1,y1,o),S.P(u0,y1,o)],[((wid++)%63+1)/64,1,.8],13,r);};
  /* 板で組んだ塊。b の外側いっぱいに厚い板を並べ、すき間の奥に暗い芯が見える。v＝縦の板(0)・横の板(1)・縦横まぜ(2)、dr＝正面(+x)の扉の場所(u) */
  const slabs=(b,v,o)=>{o=o||{};const T=.42,k=o.k||1,h=b.y1-b.y0;
    if(q===2){K.mass({...b,t:0,n:1,sk:'#77766f'},k,1,k*.86,1);for(let s=0;s<4;s++){const S=K.side({...b,t:0},s);if(v===1)for(let y=b.y0+H*.62;y<b.y1-.6;y+=H)K.on(S,-S.L*.44,y,S.L*.44,y+.55,.03,DK,10);else{const m=S.L>12?3:S.L>7?2:1;for(let e=0;e<m;e++){const u=-S.L/2+(e+.5+(s%2?.12:-.1))*S.L/m;K.on(S,u-.28,b.y0+.4,u+.28,b.y1-.7,.03,DK,10);}}}return;}
    const c={x0:b.x0+T,x1:b.x1-T,z0:b.z0+T,z1:b.z1-T,y0:b.y0,y1:b.y1-.12,n:1,t:0,sk:'#77766f',foot:0};K.mass(c,DK,0,DK,0);
    for(let s=0;s<4;s++){const S=K.side(c,s),L=S.L+T*2,dr=s===0&&o.dr!=null?o.dr:null;const put=(u0,y0,u1,y1,kk)=>{const g=(kk||1)*k*(.93+.12*R());K.slab(S,u0,y0,u1,y1,0,T,g,1,0);};
      const e0=s<2?-L/2:-L/2+T,e1=s<2?L/2:L/2-T;/* 角は前後の板が受け持つ */
      if(v===1){for(let y=b.y0,n=0;y<b.y1-.3;y+=H,n++){const y1=Math.min(b.y1-.25,y+H*.66),dd=dr!=null&&n===0;if(dd){put(e0,y,dr-.85,y1);put(dr+.85,y,e1,y1);K.door(S,dr,1.4,2.05,{y:y+.05,c:'#4a5258',fc:ST});if(!q)K.slab(S,dr-1.2,y1-.1,dr+1.2,y1+.25,0,1.1,.9*k,1);}else{const cut=S.L>6&&R()<.5?e0+(e1-e0)*(.3+.4*R()):null;if(cut){put(e0,y,cut-.12,y1);put(cut+.12,y,e1,y1);}else put(e0,y,e1,y1);}
          if(y+H<b.y1+.4)for(let u=e0+.5,j=0;u<e1-1;u+=2.1,j++)if(R()<.62)pane(S,u,y1+.12,Math.min(e1-.4,u+1.75),Math.min(b.y1-.3,y+H-.12),.05);}}
      else{let u=e0;while(u<e1-.3){let n=Math.min(e1-u,1.5+R()*2.1);if(e1-u-n<1.2)n=e1-u;const u1=u+n,D=dr!=null&&u<dr+.8&&u1>dr-.8;
          if(D){const y=b.y0+2.35;put(u,y,u1,b.y1-(R()<.3?.9:.2));if(u<dr-.8)put(u,b.y0,dr-.8,y);if(u1>dr+.8)put(dr+.8,b.y0,u1,y);}
          else if(h>4.5&&R()<(v===2?.75:.42)){/* 板を高さの途中で割り、すき間に細い窓 */const y=b.y0+h*(.3+.45*R()),g=.75;put(u,b.y0,u1,y);put(u,y+g,u1,b.y1-.2);if(R()<.75)pane(S,u+.15,y+.1,u1-.15,y+g-.1,.05);}
          else put(u,b.y0,u1,b.y1-(R()<.18?1+R()*1.4:.2));u=u1+.3;}
        if(dr!=null){K.door(S,dr,1.4,2.05,{y:b.y0+.05,c:'#4a5258',fc:ST});}}
      if(!q&&o.st!==0&&R()<.5){/* 面に沿う四角い管 */const u=e0+.6+R()*(e1-e0-1.2),y1=b.y0+h*(.5+.5*R());if(dr==null||Math.abs(u-dr)>1.5){K.slab(S,u-.2,b.y0+.05,u+.2,y1,T,T+.34,ST,0);for(let y=b.y0+1;y<y1-.4;y+=2.4)K.slab(S,u-.3,y,u+.3,y+.16,T,T+.42,'#565d62',0,1);}}}
    K.poly([[b.x0+T,b.y1-.12,b.z0+T],[b.x1-T,b.y1-.12,b.z0+T],[b.x1-T,b.y1-.12,b.z1-T],[b.x0+T,b.y1-.12,b.z1-T]],k*.80,1,[0,b.y0,0]);};
  // 張り出した塊の下の面と、下の影
  const over=b=>{K.poly([[b.x0,b.y0,b.z0],[b.x1,b.y0,b.z0],[b.x1,b.y0,b.z1],[b.x0,b.y0,b.z1]],'#4c5053',0,[0,b.y0+9,0]);};
  const bx=(x0,x1,z0,z1,y0,y1)=>({x0,x1,z0,z1,y0,y1});
  // 屋上：低い塊・太い管・換気の筒・細い柱
  const roof=(b,n)=>{const y=b.y1-.12,lx=b.x1-b.x0,lz=b.z1-b.z0;for(let e=0;e<(n||2);e++){const r=R(),a=Math.min(1.5,lx*.22)*(.7+.6*R()),c=Math.min(2.2,lz*.24)*(.7+.6*R()),x=b.x0+.7+a+(lx-1.4-2*a)*R(),z=b.z0+.7+c+(lz-1.4-2*c)*R();
      if(r<.5){const h=.7+R()*1.5;K.box(x-a,y,z-c,x+a,y+h,z+c,.92,1);if(!q)for(let j=0;j<3;j++)K.box(x+a,y+.2+j*.26,z-c*.7,x+a+.05,y+.34+j*.26,z+c*.7,DK);}else if(r<.72){if(q<2){K.cyl(x,z,.55,.55,y,y+1,q?6:10,ST);K.cyl(x,z,.8,.62,y+1,y+1.35,q?6:10,'#555d63');}else R();}else if(r<.9){if(q<2){K.beam([x,y+.45,b.z0+.5],[x,y+.45,b.z1-.5],.42,ST);if(!q)for(const g of[.2,.5,.8])K.box(x-.35,y,b.z0+lz*g-.12,x+.35,y+.25,b.z0+lz*g+.12,'#565d62');}}else K.mast(x,y,z,2.5+R()*4,{c:'#5d6468'});}};
  if(i<4){/* 小さな住まい */
    if(i===0){slabs(bx(-X,X,-Z,Z,0,st*H+.3),1,{dr:-Z*.4});roof(bx(-X,X,-Z,Z,0,st*H+.3),1);}
    else if(i===1){/* 下は引っこみ、上の塊がせり出す */slabs(bx(-X,X-1.5,-Z+.8,Z-.8,0,H),0,{dr:0,k:.9});const b=bx(-X+.4,X,-Z,Z,H,st*H+.5);over(b);slabs(b,2);roof(b,1);}
    else if(i===2){/* 高さの違う2枚の塊 */const a=bx(-X,X-.8,-Z,.4,0,st*H+1.2),b=bx(-X+.8,X,.1,Z,0,(st-1)*H+.3);slabs(b,1,{dr:Z*.5});slabs(a,0);roof(b,1);roof(a,1);}
    else{/* 細い塔：1階は柱だけの暗い口 */const b=bx(-X,X,-Z,Z,H,st*H+.6);if(q<2){K.mass({...bx(-X+1.3,X-1.3,-Z+1.3,Z-1.3,-0,H),n:1,t:0,sk:'#77766f',foot:0},'#3a4044',0,false);for(const[a,c]of[[-1,-1],[-1,1],[1,-1],[1,1]])K.box(a>0?X-1.1:-X,-1,c>0?Z-1.4:-Z,a>0?X:-X+1.1,H,c>0?Z:-Z+1.4,.88,1);K.door(K.side(bx(-X+1.3,X-1.3,-Z+1.3,Z-1.3,0,H),0),0,1.4,2.05,{c:'#4a5258',fc:ST});over(b);}else K.mass({...bx(-X+.8,X-.8,-Z+.8,Z-.8,0,H),n:1,t:0},DK,0,false);slabs(b,2);roof(b,2);}}
  else if(i<7){/* 集合住宅：太い柱の列と厚い床の奥に、暗い外廊下 */const h=st*H+.3,a=bx(-X,X-1.6,-Z,Z,0,h);if(q===2){K.mass({...a,x1:X,n:1,t:0,sk:'#77766f'},1,1,.86,1);const S=K.side({...a,x1:X,t:0},0);for(let k=0;k<st;k++)K.on(S,-Z+.6,k*H+.5,Z-.6,k*H+2.4,.03,DK,10);}
    else{slabs(a,1);const S=K.side(a,0),n=Math.max(3,Math.round(w/4.4));for(let k=0;k<st;k++){K.slab(S,-Z,k*H+(k?-.25:-1),Z,k*H+.25,0,1.6,.88,1);if(k)K.slab(S,-Z,k*H+.25,Z,k*H+1.05,1.35,1.6,.98,1,1);for(let j=0;j<n;j++){const u=-Z+(j+.5)*w/n;K.on(S,u-.5,k*H+.3,u+.5,k*H+2.3,.45,j%3?'#454d53':'#59493f',10);if(R()<.7)pane(S,u+.8,k*H+1.3,Math.min(Z-.4,u+1.9),k*H+2,.46);}}
      for(let j=0;j<=n;j++){const u=clamp(-Z+j*w/n,-Z+.45,Z-.45);K.slab(S,u-.45,-1,u+.45,h+.9,1.0,2.0,.94+.08*(j%2),1);}K.slab(S,-Z,h-.1,Z,h+.9,0,1.9,.97,1);}
    const t=bx(X-3.4,X+1.2,Z-3.2,Z,0,h+3.4);slabs(t,0);K.box(t.x0+.8,t.y1-.12,t.z0+.7,t.x1-1.4,t.y1+1.3,t.z1-.7,ST);roof(a,i===5?5:3);}
  else if(i<9){/* 段の棟：塊をずらして積む */const n1=Math.ceil(st/2),a=bx(-X,X-1,-Z,Z-1.4,0,n1*H),b=bx(-X+2.2,X,-Z+(i===7?2.6:1),Z,n1*H,(n1+Math.max(1,st-n1-1))*H+.3),c=bx(-X+.4,X-3.4,-Z+1.6,Z-3.6,b.y1-.2,b.y1+H+1.2);slabs(a,1,{dr:-Z*.3});over(b);slabs(b,2);slabs(c,0,{k:.95});roof(a,1);roof(b,2);if(q<2){for(const u of[Z-.9,Z*.2])K.box(X-1.6,-1,u-.5,X-.5,n1*H,u+.5,.86,1);K.beam([c.x1-.6,c.y1,c.z0+.6],[c.x1-.6,c.y1+5,c.z0+.6],.2,'#5d6468');}}
  else if(i<11){/* 低い兵舎：角を落とした長い塊に、厚い肋（あばら） */const h=st*H+1.9,PR=[[X,0],[X,1.9],[X-1.7,h],[-X+1.7,h],[-X,1.9],[-X,0]],c=[0,h/2,0];for(let e=0;e<5;e++){const A=PR[e],B=PR[e+1];K.poly([[A[0],A[1],-Z+.3],[B[0],B[1],-Z+.3],[B[0],B[1],Z-.3],[A[0],A[1],Z-.3]],e===2?.84:.9,1,c);}for(const g of[-1,1])K.poly(PR.map(p=>[p[0],p[1],g*(Z-.3)]),.86,1,c);K.mass({...bx(-X,X,-Z,Z,0,.02),n:1,t:0,sk:'#77766f',foot:0},.8,1,false);
    const n=Math.max(3,Math.round(w/3));if(q<2)for(let j=0;j<=n;j++){const z=clamp(-Z+j*w/n,-Z+.35,Z-.35),V=(p,o,s)=>[p[0]*(1+o/X),p[1]+(p[1]>2.5?o:0),z+s];for(let e=0;e<5;e++){const A=PR[e],B=PR[e+1],m=V([(A[0]+B[0])/2,(A[1]+B[1])/2],0,0);K.poly([V(A,.4,-.32),V(B,.4,-.32),V(B,.4,.32),V(A,.4,.32)],1,1,c);for(const s of[-.32,.32])K.poly([V(A,0,s),V(B,0,s),V(B,.4,s),V(A,.4,s)],.8,1,[m[0],m[1],z]);}}
    for(const s of[0,1]){const S=K.side({...bx(-X,X,-Z,Z,0,1.9),t:0},s);for(let j=0;j<n;j++){const u=-Z+(j+.5)*w/n;if(s===0&&j===(n>>1)){K.door(S,u,1.4,1.75,{c:'#4a5258',fc:ST});continue;}if(q<2)K.on(S,u-.9,1.05,u+.9,1.6,.05,DK,10);if(R()<.6)pane(S,u-.75,1.12,u+.75,1.53,.08);}}
    for(let j=0;j<3;j++){const z=-Z*.62+j*Z*.62;K.box(-1.1,h-.1,z-.9,1.1,h+.55+.4*(j%2),z+.9,j===1?ST:.9,j===1?0:1);}}
  else if(i<13){/* 塔：4本の厚い柱と暗い芯。上に大きな塊が乗る */const h=(st-2)*H,g=.55;if(q===2){K.mass({...bx(-X+.5,X-.5,-Z+.5,Z-.5,0,h),n:1,t:0,sk:'#77766f'},.95,1,false);for(let s=0;s<4;s++){const S=K.side({...bx(-X+.5,X-.5,-Z+.5,Z-.5,0,h),t:0},s);K.on(S,-.8,1,.8,h,.03,DK,10);}}
    else{K.mass({...bx(-X+1.3,X-1.3,-Z+1.3,Z-1.3,0,h),n:1,t:0,sk:'#77766f',foot:0},DK,0,false);for(const a of[-1,1])for(const c of[-1,1])K.box(a>0?X-g-2.1:-X+g,-1,c>0?Z-g-2.1:-Z+g,a>0?X-g:-X+g+2.1,h+.1,c>0?Z-g:-Z+g+2.1,.94+.05*R(),1);
      for(let s=0;s<4;s++){const S=K.side({...bx(-X+1.3,X-1.3,-Z+1.3,Z-1.3,0,h),t:0},s);for(let y=s?1.2:3.4;y<h-.6;y+=H/2){K.slab(S,-1.6,y,1.6,y+.4,0,.42,ST,0,1);if(R()<.3)pane(S,-1.1,y+.5,1.1,y+1.05,.05);}if(s===0)K.door(S,0,1.4,2.2,{c:'#4a5258',fc:ST});}}
    const e=i===12?1:.6,b=bx(-X-e,X+e,-Z-e,Z+e*2.2,h,h+H*1.75);over(b);slabs(b,1);const c=bx(-X+1,X-1.8,-Z+1,Z-1,b.y1-.1,b.y1+1.9);slabs(c,0,{k:.9,st:0});K.mast(-X+1.6,c.y1,-Z+1.8,i===12?10:6,{c:'#5d6468'});roof(b,1);}
  else if(i===13){/* 二つの高い塊を、宙の通路が結ぶ */const a=bx(-X,X,-Z,-Z+7.4,0,st*H+1),b=bx(-X+1.6,X-1.2,Z-6.6,Z,0,(st+1)*H+.6);slabs(a,0,{dr:-1});slabs(b,2);for(const[k,x]of st>2?[[1,-1.8],[2,1.4],[st-1,-.4]]:[[1,0]]){const y=k*H+.3;K.box(x-1.2,y,a.z1-.3,x+1.2,y+2.4,b.z0+.3,.9,1,{bot:1});if(q<2)for(const g of[-1,1]){const r=[x,y+1.2,0];K.poly([[x+g*1.23,y+.9,a.z1+.3],[x+g*1.23,y+.9,b.z0-.3],[x+g*1.23,y+1.6,b.z0-.3],[x+g*1.23,y+1.6,a.z1+.3]],DK,0,r);}}if(q<2)K.beam([X-2,.9,a.z1],[X-2,.9,b.z0],.7,ST);roof(a,2);roof(b,2);}
  else{/* 円い棟：縦の厚い板を輪に並べる。すき間の奥は暗い */const h=st*H+.6,n=q===2?8:q?10:14,r=X;K.cyl(0,0,r-.55,r-.55,-1,h-.2,q===2?8:n,DK,0,{top:.82,tm:1});const P=(a,o,y)=>[Math.cos(a)*o,y,Math.sin(a)*o];
    for(let e=0;e<n;e++){const a=(e-.42)/n*6.2832,b=(e+.42)/n*6.2832,dr=e===0,y0=dr?2.5:-1,y1=h-(R()<.25?.9+R():0),ref=[0,h/2,0],k=.92+.12*R(),cut=!dr&&h>5&&R()<.5?h*(.35+.35*R()):null;for(const[u,v]of cut?[[y0,cut],[cut+.7,y1]]:[[y0,y1]]){K.poly([P(a,r,u),P(b,r,u),P(b,r,v),P(a,r,v)],k,1,ref);K.poly([P(a,r-.6,v),P(b,r-.6,v),P(b,r,v),P(a,r,v)],k,1,ref);if(q<2)for(const[c,g]of[[a,-1],[b,1]])K.poly([P(c,r-.6,u),P(c,r,u),P(c,r,v),P(c,r-.6,v)],k*.82,1,P((a+b)/2,r-.3,(u+v)/2));}if(cut&&R()<.7){const m=[P(a,r-.35,cut),P(b,r-.35,cut),P(b,r-.35,cut+.7),P(a,r-.35,cut+.7)];K.poly(m,[((wid++)%63+1)/64,1,.8],13,ref);}}
    {const b=bx(-r,r-.5,-1.6,1.6,0,2.5),S=K.side({...b,t:0},0);K.door(S,0,1.4,2.1,{c:'#4a5258',fc:ST});for(const g of[-1,1])K.slab(S,g*1.25-.35,-1,g*1.25+.35,2.5,-.6,1,.9,1);K.slab(S,-1.6,2.3,1.6,2.9,-.6,1.2,.96,1);}
    if(i===16){K.cyl(0,0,r*.84,r*.8,h-.25,h+.8,n,.9,1);K.dome(0,h+.8,0,r*.8,r*.5,r*.8,'#7f8890',0);if(q<2)K.box(-r*.8,h+.6,-.45,r*.8,h+1.5+r*.32,.45,'#4d555b');}else{K.cyl(0,0,r*.66,r*.66,h-.25,h+1.6,n,.88,1,{top:.8,tm:1});K.cyl(r*.15,0,r*.3,r*.3,h+1.6,h+2.6,q?6:10,ST);if(i===14)K.mast(-r*.4,h+1.5,0,7,{c:'#5d6468'});}}};}
