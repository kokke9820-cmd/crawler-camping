/* 輪の壁の町の、白い箱の家（絵 IMG_1271）。家の道具（js/house.js）のあとに読む */
/* 白い箱の家 */
HSDEF.rin=[[7.5,7,2],[8,8.5,2],[8.5,10,2],[7,6.5,3],[8,8,3],[9,10.5,3],[8.5,7.5,3],[7.5,9,2],[7,7,1],[8.5,9.5,1],[8,8,4],[9,9.5,4],[7.5,11,3],[9,12,2]];HSMAT.rin=3.42;HSNR.rin=1.9;
HSTY.rin=(K,sp,i)=>{K.as=8;const R=K.R,q=K.q,m=hsMass(K,sp,{sk:'#c2ad8c'}),M=m.M,T=m.T,CR='#f6eedd',DK='#b9a585';M.du=0;
  for(const b of m.B){K.mass(b,1,1);const f=b===T||b===m.W;
    for(let s=0;s<4;s++){const S=K.side(b,s),n=Math.max(2,Math.round(S.L/2.5)),w=(S.L-.5)/n,y0=b.y0?b.y0:-.9;
      // 柱のような縦のひだ：角は必ず、間はところどころ
      for(let k=0;k<=n;k++){const u=-S.L/2+.25+k*w,r=R(),e=k===0||k===n;if(e?q<2:r<.5&&!q)K.slab(S,u-(e?.3:.2),y0,u+(e?.3:.2),b.y1+(e?.2:-.25),0,e?.34:.24,e?1.02:.97,1);}
      for(let l=0;l<b.n;l++)for(let k=0;k<n;k++){const u=-S.L/2+.25+(k+.5)*w,r=R(),r2=R(),y=b.y0+l*HSH3+(b.y0?0:.35);if(s===0&&b===M&&l===0&&Math.abs(u)<1.25+w*.3)continue;if(r<.2)continue;const ww=Math.min(1.15,w-.75);
        K.win(S,u,y+(r2<.7?.5:1.1),ww,r2<.7?2.05:1.3,{k:q===1?'plain':'arch',fc:r2<.35?CR:DK,fw:.15,far:1});}}
    if(!q)K.band(b,b.y1-.34,b.y1-.06,.4,1.04,1);if(f)K.para(b,.55+.35*R(),.34,1,1,{cap:CR});}
  const S=K.side(M,0),dr=R();K.door(S,0,1.25,2.2,{fc:CR,c:dr<.22?'#b5482f':null,st:'#cdbb9c'});if(dr>.7)K.awn(S,0,2.95,2.3,1.3,{});
  const y=T.y1,r=R(),r2=R(),r3=R(),x=lerp(T.x0+1.7,T.x1-1.7,r2),z=lerp(T.z0+1.7,T.z1-1.7,r3);
  if(r<.5){const b={x0:x-1.25,x1:x+1.25,z0:z-1.2,z1:z+1.2,y0:y-.05,y1:y+2.2};K.box(b.x0,b.y0,b.z0,b.x1,b.y1,b.z1,.98,1);K.box(b.x0-.15,b.y1,b.z0-.15,b.x1+.15,b.y1+.22,b.z1+.15,CR);K.win(K.side(b,r2<.5?0:1),0,y+.15,.9,1.75,{k:'arch',fc:CR,far:1});}
  else if(r<.62){K.box(x-1.5,y,z-1.4,x+1.5,y+.45,z+1.4,'#b9502f');if(q<2)K.box(x-1.3,y+.45,z-1.2,x+1.3,y+.6,z+1.2,'#cf6a48');}
  else if(r<.78){K.box(x-1.4,y,z-1.2,x+1.4,y+.5,z+1.2,DK);if(q<2)for(let j=0;j<4;j++)K.bush(x-1+j*.68,y+.45,z+(j%2-.5)*.7,.62,['#6f8c3e','#587a36','#86a048','#64843c'][j]);else K.box(x-1.2,y+.5,z-1,x+1.2,y+1.05,z+1,'#6b883e');}
  else if(r<.9){K.tank(x,y,z,1.2,'#b7a07c');}else K.line(x,y,T.z0+.8,T.z1-.8,['#f0e6d2','#b5482f','#c9a860','#8aa0a0']);
  if(m.W&&r2>.45){const W=m.W;K.pot(W.x0+1,W.y1,W.z0+1,.9);K.pot(W.x0+1,W.y1,W.z1-1,.8);}if(r3<.4)for(let j=0;j<2;j++)K.bush(M.x1+.7,-.05,M.z0+.9+j*1.1,.7,j?'#5f7f38':'#7c9a44');if(m.k==='set'&&r3>.5)K.stair(K.side(M,2),-K.side(M,2).L/2+.4,K.side(M,2).L/2-.5,0,M.y1,1,1,1);};
