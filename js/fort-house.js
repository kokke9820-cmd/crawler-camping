/* 壁の町の、古い石造りの家（作者の指示 2026-12-27「住宅は古い石造りで、街の住宅の雰囲気と構造はあまり変えず」）。
   かたまりの組み方・平らな屋根・屋上の小屋は前の家（js/house.js の skf）と同じ。壁を小さな石の乱積みにし、角と口のまわりに大きな切石を入れた。家の道具（js/house.js）のあとに読む */
HSDEF.fst=[[7.5,7,1],[7.6,9,1],[7.5,7,2],[7.8,8.6,2],[7.4,10,2],[7.6,6.8,3],[7.8,8.4,3],[7.6,9.8,3],[7.6,7.4,2],[7.6,7.6,4],[7.8,9.2,4],[7.5,8,3]];HSMAT.fst=2.3;HSNR.fst=1.9;
HSTY.fst=(K,sp,i)=>{const R=K.R,q=K.q,m=hsMass(K,sp,{t:.2,sk:'#a8957a'}),M=m.M,T=m.T,LT='#d9c9a9',CP='#cbb999',WD='#6b543c',sol=i%4===1;M.du=(R()-.5)*1.5;for(const b of m.B)K.mass(b,1,1);
  // 角の切石：長い石と短い石を互いちがいに
  for(const b of m.B)for(let s=0;s<4;s++){const S=K.side(b,s),h=S.L/2,H=b.y1-b.y0;if(q>1)continue;if(q===1){for(const g of[-1,1])K.on(S,g>0?h-.55:-h+.02,b.y0,g>0?h-.02:-h+.55,b.y1,.05,1.08,11);continue;}const n=Math.round(H/.62);for(const g of[-1,1])for(let k=0;k<n;k++){const L=(k+s)%2?.82:.44,y=b.y0+k*H/n,u=g*h;if((k*7+s*3+i)%11===0)continue;/* 欠け */K.slab(S,Math.min(u,u-g*L),y+.03,Math.max(u,u-g*L),y+H/n-.03,-.05,.09,1.02+.1*((k*5+i)%3)/2,1,1);}}
  const S=K.side(M,0);K.door(S,M.du,1.15,2.05,{fc:LT,st:'#b7a587'});if(q<1)K.slab(S,M.du-1.05,2.2,M.du+1.05,2.62,0,.24,LT,0);
  for(const b of m.B)hsWins(K,b,2.8,(k,j,s,r,r2)=>r<.33?null:sol?{k:'slit',w:.35,h:1.1,fc:LT,y:1.2}:{k:'plain',w:.68,h:1,fc:LT,fw:.17,shut:r2>.72,sc:CP});
  // 階の境の細い石の帯・控え壁
  for(const b of m.B)if(q<2&&b.n>1)for(let k=1;k<b.n;k++)if(R()<.6)K.band(b,b.y0+k*HSH3+.1,b.y0+k*HSH3+.32,.08,1.06,1);
  if(q<2)for(const g of[-1,1]){const Q=K.side(M,1),u=g*(Q.L/2-.5);if(R()<.55){K.poly([Q.P(u-.4,0,.75),Q.P(u+.4,0,.75),Q.P(u+.4,2.6,0),Q.P(u-.4,2.6,0)],.97,1,Q.P(u,1,-1));for(const e of[-.4,.4])K.poly([Q.P(u+e,0,.75),Q.P(u+e,2.6,0),Q.P(u+e,0,0)],.9,1,Q.P(u,.5,.2));K.slab(Q,u-.4,-1,u+.4,0,0,.75,'#a8957a',0);}}
  const y=T.y1;K.para(T,.85,.34,1,1,{cap:CP,cr:sol?1:0});const[x,z]=hsIn(T,R,1.3);K.box(x-.85,y,z-.85,x+.85,y+1.9,z+.85,.98,1);if(q<2){K.box(x-1,y+1.9,z-1,x+1,y+2.08,z+1,CP);K.on(K.side({x0:x-.85,x1:x+.85,z0:z-.85,z1:z+.85,y0:y,y1:y+1.9},0),-.4,y+.05,.4,y+1.55,.04,WD,10);}
  if(m.W)K.para(m.W,.5,.24,1,1,{cap:CP});
  if(!q){const r=R();if(r<.3)K.line(T.x0+1,y,T.z0+.8,T.z1-.8,['#e0d4bc','#b8604a','#8ea6b4','#c8a04a']);else if(r<.55){K.jar(T.x1-.9,y,T.z0+.9,.9,'#b08058');K.jar(T.x1-.9,y,T.z0+1.7,.75,'#9a6c48');}else if(r<.7)K.tank(T.x0+1.2,y,T.z1-1.2,.9,'#8a7a66');}
  if(R()<.4)K.awn(S,M.du,2.95,2.3,.85,{});if(!q)K.jar(M.x1+.45,0,M.z0+.55,.7,'#b8845a');};
