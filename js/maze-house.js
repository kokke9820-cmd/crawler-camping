/* ================= 迷路の街の家（2026-12-29） =================
   作者の指示「住宅も修整して手直しする」。前は、ほかの街の家（シュカプ・ルーメ・ドレン）を混ぜて借りていた。元の絵（IMG_1268）の家＝灰色がかった土の四角いかたまり・小さな暗い窓が多い・平らな屋根に朱や青の色あせた布、に合わせて、この街だけの14種類にした。
   城壁と塔に合わせた所：上の階が下より張り出す厚い殻・角の太いひだ・細い切れこみの窓・屋上のふくらんだ小部屋と太い筒。家の道具（js/house.js）のあとに読む。正面は +x */
HSDEF.maz=[[9,7.4,1],[9.2,10.4,1],[9,7.6,2],[9.4,9.2,2],[9,11,2],[9.2,7.4,3],[9.4,9,3],[9.2,10.8,3],[9,8.2,2],[9.2,8,4],[9.4,9.6,4],[9.2,8.6,5],[9,9.8,3],[6.6,6.2,2]];HSMAT.maz=3.45;HSNR.maz=2.3;HSNM.maz=1.25;
HSTY.maz=(K,sp,i)=>{const R=K.R,D=K.D,q=K.q,H=HSH3,[d,w,st]=sp,DK='#2b2521',FR='#8d8172',LT='#d8cdb8',RU=['#7a4f38','#8a5e42','#5f463a'],SK='#8d7c64',B=[],mk=(x0,x1,z0,z1,y0,n,t,ov)=>{const b={x0,x1,z0,z1,y0,y1:y0+n*H+(y0?0:.35),n,t:t||0,sk:SK};b.ov=ov;B.push(b);K.mass(b,1,1,.9,1);return b;};
  const X=d/2,Z=w/2,k=i%5,g=R()<.5?-1:1;let M,Tp;
  // かたまり：下の階は少しすぼまり、上の階は殻のように張り出す
  if(st===1){M=mk(-X+.3,X-.3,-Z+.3,Z-.3,0,1,.12);Tp=M;if(k!==0){const u=mk(-X+.4,X*.15,g>0?-Z+.4:-Z*.1,g>0?Z*.1:Z-.4,M.y1-.05,.8,.1,1);u.n=1;}}
  else if(st===2){M=mk(-X+.55,X-.55,-Z+.45,Z-.45,0,1,0);Tp=mk(k===3?-X:-X+.1,k===3?X*.35:X-.05,-Z+.05,Z-.05,M.y1-.02,1,.22,1);if(k===3)Tp.cut=1;}
  else{const n0=st>3?2:1;M=mk(-X+.6,X-.6,-Z+.5,Z-.5,0,n0,0);const m=st-n0,a=k===1||k===4;if(a){/* 上が左右に割れて、高さが違う */const zc=g*Z*.12;const L=mk(-X+.05,X-.05,-Z+.05,zc-.12,M.y1-.02,g>0?m:Math.max(1,m-1),.2,1),N=mk(-X+.3,X-.35,zc+.12,Z-.05,M.y1-.02,g>0?Math.max(1,m-1):m,.2,1);Tp=g>0?L:N;if(q<2)K.mass({x0:-X+.7,x1:X-.8,z0:zc-.2,z1:zc+.2,y0:M.y1-.05,y1:M.y1+Math.max(1,m-1)*H-.3,t:0},DK,0);}
    else{const L=mk(-X+.05,X-.05,-Z+.05,Z-.05,M.y1-.02,m>1?m-1:1,.16,1);Tp=L;if(m>1)Tp=mk(-X+(g>0?.3:d*.24),g>0?X-d*.24:X-.3,-Z+.5,Z-(k===2?w*.3:.5),L.y1-.02,1,.2,1);}}
  M.du=(R()-.5)*1.4;
  const drop=(S,u,y,l)=>{if(q)return;K.on(S,u-.05,y-l,u+.05,y,.02,[.72,.62,.52],11);};
  for(const b of B){const h=b.y1-b.y0;
    // 張り出しの下のふち：厚い帯と、ふぞろいな持ち送り
    if(b.ov&&q<2){K.band(b,b.y0-.12,b.y0+.34,.12,1.06,1);if(!q&&b.y0>1)for(const s of[0,1]){const S=K.side(b,s),n=Math.round(S.L/1.5);for(let j=0;j<n;j++)if(R()<.8){const u=-S.L/2+(j+.5)*S.L/n;K.slab(S,u-.17,b.y0-.5,u+.17,b.y0-.1,-.5,-.02,.9,1);}}}
    // 上のふち：丸みのある厚いふた
    if(q<2)K.band({...b,t:0,x0:b.x0+b.t,x1:b.x1-b.t,z0:b.z0+b.t,z1:b.z1-b.t},b.y1-.3,b.y1+.16,.14,1.08,1);
    for(let s=0;s<4;s++){const S=K.side(b,s),hf=S.L/2;
      // 角のひだ
      if(q<2)for(const e of[-1,1]){const u=e*(hf-.34);K.slab(S,u-.3,b.y0>.1?b.y0:-.6,u+.3,b.y1-.28,-.3,.16,1.04,1,q>0);}
      // 窓：小さな暗い四角を、かたまって並べる
      const n=Math.max(1,Math.floor((S.L-1.6)/1.75));for(let f=0;f<Math.max(1,Math.round(b.n));f++)for(let j=0;j<n;j++){const u=-hf+.8+(j+.5)*(S.L-1.6)/n,r=R(),r2=R(),y=b.y0+f*H;if(b===M&&s===0&&f===0&&Math.abs(u-M.du)<1.35)continue;if(r<(s>1?.5:.24))continue;
        if(r<.62){K.win(S,u,y+1.15,.74,1.02,{k:'plain',fc:r2<.4?LT:FR,fw:.12,far:3,shut:r2>.9});if(r2<.16)drop(S,u+.3,y+1,1);}else if(r<.84)K.win(S,u,y+.85,.34,1.55,{k:'slit',fc:FR,fw:.1,far:4});else if(!q&&r2<.55){/* 出張った小さな箱：冷やす機械・物置 */K.slab(S,u-.5,y+.7,u+.5,y+1.7,0,.55,r2<.2?RU[j%3]:FR,0);K.slab(S,u-.56,y+1.7,u+.56,y+1.8,0,.62,LT,0,1);for(let a=0;a<3;a++)K.on(S,u-.4,y+.86+a*.26,u+.4,y+.96+a*.26,.57,DK,10);}else K.win(S,u,y+1.5,1.1,.5,{k:'slit',fc:FR,fw:.1,far:4});}}}
  // 戸口：深い枠と、厚いひさし
  {const S=K.side(M,0),u=M.du;K.door(S,u,1.1,2.02,{fc:FR,st:'#a59679'});if(q<2){for(const e of[-1,1])K.slab(S,u+e*.98-.2,-.5,u+e*.98+.2,2.32,0,.46,1.05,1);K.slab(S,u-1.4,2.32,u+1.4,2.72,-.1,.9,1.07,1);}}
  // 縦の管と、横を通る管
  if(q<2){const S=K.side(M,2+(g>0?0:1)),u=S.L/2-1.15;K.pipe(S,u,0,Math.min(Tp.y1,M.y1+.2),.13,RU[i%3]);if(!q&&R()<.6)for(const y of[1.9,2.25])K.slab(S,-S.L/2+.4,y,u,y+.14,.04,.2,RU[(i+1)%3],0,1);}
  // 屋上：低い手すり、色あせた布・小部屋・筒
  const y=Tp.y1,tx0=Tp.x0+Tp.t+.5,tx1=Tp.x1-Tp.t-.5,tz0=Tp.z0+Tp.t+.5,tz1=Tp.z1-Tp.t-.5,cx=(tx0+tx1)/2,cz=(tz0+tz1)/2;K.para(Tp,.5,.32,1.02,1);
  if(i%3!==1){/* 朱や青の布の屋根（絵の色の点） */const e=i%2?.42:.7,a=cz+(tz1-tz0)*(e-1)*.5*g,b=cz+(tz1-tz0)*(e)*.5*g+(tz1-tz0)*.2*g,z0=Math.max(tz0,Math.min(a,b)),z1=Math.min(tz1,Math.max(a,b)),yy=y+(q?.3:1.7);const P=(s,t)=>[tx0+(tx1-tx0)*s,yy+.5*s-(q?0:.5*Math.sin(s*3.14)*Math.sin(t*3.14)),z0+(z1-z0)*t],n=q?1:3;for(let s=0;s<n;s++)for(let t=0;t<n;t++)K.poly([P(s/n,t/n),P((s+1)/n,t/n),P((s+1)/n,(t+1)/n),P(s/n,(t+1)/n)],.86+.1*((s+t)%2),2,[cx,y-6,cz]);if(!q)for(const s of[0,1])for(const t of[0,1]){const p=P(s,t);K.beam([p[0],y,p[2]],[p[0],p[1]+.12,p[2]],.09,'#5b4a38');}}
  if(i%4!==2){/* ふくらんだ小部屋 */const x=tx0+1.25,z=g>0?tz0+1.25:tz1-1.25;if(q<2){K.cyl(x,z,1.15,1.28,y,y+1.35,q?7:10,1,1);K.dome(x,y+1.35,z,1.34,.95,1.34,1.06,1);if(!q){K.cyl(x,z,1.4,1.4,y+1.25,y+1.42,10,.92,1);const S={L:2,s:0,b:{x0:x-1,x1:x+1,z0:z-1,z1:z+1,y0:y,y1:y+2,t:0},P:(u,v,o)=>[x+1.16+(o||0),v,z+u]};K.on(S,-.36,y+.02,.36,y+1.3,.05,DK,10);}}else K.box(x-1,y,z-1,x+1,y+1.9,z+1,1,1);}
  if(q<2)for(let j=0;j<1+i%3;j++){const x=tx1-.5-j*.95,z=(g>0?tz1:tz0)-g*(.5+.3*(j%2)),h=1.1+R()*1.5,r=.2+.06*(j%2);K.cyl(x,z,r,r,y,y+h,q?5:8,RU[(i+j)%3]);if(!q)K.cyl(x,z,r*1.5,r*.8,y+h,y+h+.3,8,DK);}
  if(!q){const r=R();if(r<.3)K.jar(M.x1+.45,0,M.z0+.7,.7,'#a8754e');else if(r<.5)K.crate(M.x1+.5,0,M.z1-.9,.8);if(st>2&&B.length>1&&R()<.6){const S=K.side(B[1],0);K.balc(S,(g>0?-1:1)*S.L*.22,B[1].y0+.35,2.2,.95,.9,{solid:1});}}
  if(R()<.22)K.awn(K.side(M,0),M.du,2.9,2.4,1.1,{});};
