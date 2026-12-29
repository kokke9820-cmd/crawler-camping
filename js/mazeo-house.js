/* ================= 迷路の街の、外の耕地の家（2026-12-29） =================
   作者の指示「外壁の中は今より低く大きい住宅をまばらに」。今の街の家（js/maze-house.js）と同じ土と作りで、横に長い平屋だけにした8種類。
   長い母屋・張り出す厚い屋根のふち・低くふくらんだ屋根の部屋・穀物の丸い蔵・前の広い日よけ。正面は +x */
HSDEF.mzf=[[12,17,1],[13,20,1],[11.6,15.4,1],[14,18.6,1],[12.4,21,1],[13.6,16.4,1],[11.8,19,1],[14.2,20.4,1]];HSMAT.mzf=3.45;HSNR.mzf=2;HSNM.mzf=1.1;
HSTY.mzf=(K,sp,i)=>{const R=K.R,q=K.q,H=HSH3+.7,[d,w]=sp,DK='#2b2521',FR='#8d8172',LT='#d8cdb8',RU=['#7a4f38','#8a5e42','#5f463a'],B=[],X=d/2,Z=w/2,g=R()<.5?-1:1,k=i%4;
  const mk=(x0,x1,z0,z1,h,t)=>{const b={x0,x1,z0,z1,y0:0,y1:h,n:1,t:t||.25,sk:'#8d7c64'};B.push(b);K.mass(b,1,1,.9,1);return b;};
  // 母屋（道に平行な長い棟）と、奥へ折れる棟・横の低い棟
  const xm=k===3?-X*.1:-X*.02,M=mk(xm,X-1.9,-Z+.2,Z-.2,H,.3),W1=mk(-X+.2,xm+.3,g>0?-Z+.3:Z*.12,g>0?-Z*.12:Z-.3,H*.86,.22),W2=k!==1?mk(-X+1.2,xm+.3,g>0?Z*.3:-Z+.5,g>0?Z-.5:-Z*.3,H*.7,.18):null;
  const OC=[],oc=(b,s,u0,u1,y0,y1)=>OC.push([b,s,u0,u1,y0,y1]),free=(b,s,u0,u1,y0,y1)=>!OC.some(o=>o[0]===b&&o[1]===s&&u1>o[2]&&u0<o[3]&&y1>o[4]&&y0<o[5]),du=(R()-.5)*w*.3,S0=K.side(M,0),aw=k!==2;
  oc(M,0,du-1.5,du+1.5,-1,3);oc(M,1,-99,99,-1,99);for(const b of B)for(let s=0;s<4;s++)oc(b,s,-99,99,b.y1-.6,99);
  for(const b of B){const n1=b===M?1.5:1.7;if(q<2){/* 厚い屋根のふちと、ふぞろいな持ち送り */K.band({...b,t:0},b.y1-.42,b.y1+.2,.3,1.08,1);if(!q)for(const s of[0,2,3]){const S=K.side(b,s),n=Math.round(S.L/1.7);for(let j=0;j<n;j++)if(R()<.75){const u=-S.L/2+(j+.5)*S.L/n;K.slab(S,u-.16,b.y1-.8,u+.16,b.y1-.4,-.3,.24,.9,1);}}}
    for(let s=0;s<4;s++){const S=K.side(b,s),hf=S.L/2;if(q<2)for(const e of[-1,1]){const u=e*(hf-.5);K.slab(S,u-.5,-.7,u+.5,b.y1-.4,-.3,.34,1.03,1,q>0);oc(b,s,u-.7,u+.7,-1,99);}
      // 長い面の太いひだ（控え）
      if(q<2&&b===M&&s>1)continue;const n=Math.max(1,Math.floor((S.L-2)/2.3));for(let j=0;j<n;j++){const u=-hf+1+(j+.5)*(S.L-2)/n,r=R(),r2=R();if(r<.3)continue;if(r<.7){if(free(b,s,u-.62,u+.62,.9,2.5))K.win(S,u,1.2,.82,1.05,{k:'plain',fc:r2<.4?LT:FR,fw:.13,far:3,shut:r2>.9});}else if(free(b,s,u-.9,u+.9,1.4,2.4))K.win(S,u,1.62,1.4,.48,{k:'slit',fc:FR,fw:.11,far:4});}}}
  // 戸口と、前の広い日よけ
  K.door(S0,du,1.5,2.2,{fc:FR,st:'#a59679'});if(q<2)for(const e of[-1,1])K.slab(S0,du+e*1.2-.22,-.5,du+e*1.2+.22,2.5,0,.5,1.05,1);
  if(aw)K.awn(S0,du,2.86,Math.min(w*.46,7.4),1.8,{dr:.3});
  // 屋根：低くふくらんだ部屋・布・筒
  const y=M.y1,rx=(M.x0+M.x1)/2,rz=-g*Z*.38;if(q<2){K.cyl(rx,rz,1.75,1.95,y-.05,y+.9,q?8:12,1,1);K.dome(rx,y+.9,rz,2,1.15,2,1.06,1);if(!q)K.cyl(rx,rz,2.12,2.12,y+.8,y+1,12,.92,1);}else K.box(rx-1.5,y,rz-1.5,rx+1.5,y+1.7,rz+1.5,1,1);
  {const z0=g>0?.5:-Z*.62,z1=g>0?Z*.62:-.5,x0=M.x0+.9,x1=M.x1-.9,yy=y+(q?.3:1.5),n=q?1:3,P=(s,t)=>[x0+(x1-x0)*s,yy+.35*s-(q?0:.4*Math.sin(s*3.14)*Math.sin(t*3.14)),z0+(z1-z0)*t];if(k!==1){for(let s=0;s<n;s++)for(let t=0;t<n;t++)K.poly([P(s/n,t/n),P((s+1)/n,t/n),P((s+1)/n,(t+1)/n),P(s/n,(t+1)/n)],.86+.1*((s+t)%2),2,[rx,y-6,0]);if(!q)for(const s of[0,1])for(const t of[0,1]){const p=P(s,t);K.beam([p[0],y,p[2]],[p[0],p[1]+.1,p[2]],.1,'#5b4a38');}}}
  // 穀物の丸い蔵：家のわきの奥（横の低い棟と重ならない側）
  {const x=-X+2.2,z=k===1?g*Z*.62:0,r=k===1?1.9:1.5,h=k===1?4.6:3.9;if(k===1||W2&&Math.abs(z)+r<Z*.3&&r<Z*.12+99&&q<9){const zc=k===1?z:g*Z*.09,rr=k===1?r:Math.min(1.35,Z*.17);K.cyl(x,zc,rr*1.06,rr,-.6,h,q>1?6:q?8:12,1,1);if(q<2)K.dome(x,h,zc,rr*1.12,rr*.7,rr*1.12,1.06,1);if(!q)for(const e of[.32,.7])K.cyl(x,zc,rr*1.09,rr*1.09,h*e,h*e+.16,12,RU[i%3]);}}
  if(q<2)for(let j=0;j<1+i%2;j++){const x=W1.x0+.8+j*1,z=(W1.z0+W1.z1)/2,h=1+R()*1.1;K.cyl(x,z,.24,.24,W1.y1,W1.y1+h,q?5:8,RU[(i+j)%3]);if(!q)K.cyl(x,z,.36,.2,W1.y1+h,W1.y1+h+.3,8,DK);}
  if(!q){K.jar(M.x1+.5,0,du+(du>0?-3:3),.8,'#a8754e');K.crate(M.x1+.6,0,du+(du>0?-4.2:4.2),.9);}};
