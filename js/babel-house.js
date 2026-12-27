/* ドゥルガルの家（作者の指示 2026-12-28「都市も塔と同じ材質で、デザインは塔の意匠や構造を参考に」）。家の道具（js/house.js）のあとに読む。
   塔から写した物：すそが広がる控え壁の列、控え壁の間の縦長のアーチ窓、階ごとの石の帯、欠けた頂、角の細い小塔。
   bab＝四角い家、bat＝丸い塔の家。石は塔と同じ大きな切石を、家の大きさに合わせて小さく積む（素材 1.3。js/wall-gl.js） */
HSDEF.bab=[[8,7.4,1],[8.2,9.6,1],[8,7.4,2],[8.4,9,2],[8,10.6,2],[8.2,7.6,3],[8.4,9,3],[8.2,10.4,3],[8,7.8,2],[8.2,8,4],[8.4,9.4,4],[8.4,8.4,5],[8,8.6,3],[8.4,9.8,5]];HSMAT.bab=1.3;HSNR.bab=2.1;
HSDEF.bat=[[9,9,4],[8.6,8.6,5],[9.2,9.2,3],[8.8,8.8,4]];HSMAT.bat=1.3;HSNR.bat=2.1;
const BLH={SK:'#a8957a',LT:'#e6d6b4',CP:'#d6c4a0',WD:'#6b543c'};
// 控え壁1本：下は厚く張り出し、上へ細る。S＝面、u＝横、w＝幅、o0・o1＝下と上の張り出し、y1＝上のはし
function blRib(K,S,u,w,o0,o1,y1,k){const P=S.P,h=w/2,rf=P(u,y1*.4,-.5),q=K.q,st=q?[[0,o0],[y1,o1]]:[[0,o0],[y1*.3,o0*.72],[y1*.3,o0*.6],[y1*.66,o0*.42],[y1*.66,o0*.32],[y1,o1]];
  K.poly([P(u-h,-1,o0),P(u+h,-1,o0),P(u+h,0,o0),P(u-h,0,o0)],BLH.SK,0,rf);for(const e of[-h,h])K.poly([P(u+e,-1,o0),P(u+e,-1,-.1),P(u+e,0,-.1),P(u+e,0,o0)],BLH.SK,0,rf);
  for(let i=0;i+1<st.length;i++){const[a,oa]=st[i],[b,ob]=st[i+1];K.poly([P(u-h,a,oa),P(u+h,a,oa),P(u+h,b,ob),P(u-h,b,ob)],(b-a<.01?1.12:1.04)*(k||1),1,b-a<.01?P(u,a-3,0):rf);if(b-a>.01)for(const e of[-h,h])K.poly([P(u+e,a,oa),P(u+e,a,-.1),P(u+e,b,-.1),P(u+e,b,ob)],.9,1,rf);}
  K.poly([P(u-h,y1,o1),P(u+h,y1,o1),P(u+h,y1+.35,-.05),P(u-h,y1+.35,-.05)],1.12,1,P(u,y1-3,0));}
// 欠けた頂：高さのそろわない石の歯
function blCrown(K,T,i,hi){const R=K.R,q=K.q,t=T.t||0,x0=T.x0+t,x1=T.x1-t,z0=T.z0+t,z1=T.z1-t,y=T.y1;if(q>1){K.para(T,.9,.4,1,1);return;}const c=Math.floor(R()*4);
  [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]].forEach(([a,b,c1,d],s)=>{const L=Math.hypot(c1-a,d-b),n=q?3:Math.max(4,Math.round(L/1.15)),ux=(c1-a)/L,uz=(d-b)/L,ix=-uz*.42,iz=ux*.42;for(let k=0;k<n;k++){const u=k/n*L,v=(k+1)/n*L,h=(k===0||k===n-1?1.5:.65+R()*.9)+(s===c||s===(c+1)%4&&k<n*.4?hi*(.35+.65*R()):0);if(R()<.07)continue;const X=[a+ux*u,a+ux*v,a+ux*u+ix,a+ux*v+ix],Z=[b+uz*u,b+uz*v,b+uz*u+iz,b+uz*v+iz];K.box(Math.min(...X),y-.02,Math.min(...Z),Math.max(...X),y+h,Math.max(...Z),.96+.1*R(),1,{top:BLH.CP,tm:0});}});}
HSTY.bab=(K,sp,i)=>{const R=K.R,q=K.q,m=hsMass(K,sp,{t:.38,sk:BLH.SK}),M=m.M,T=m.T;M.du=(R()-.5)*1.2;for(const b of m.B)K.mass(b,1,1);const big=i%5===3;
  for(const b of m.B){const H=b.y1-b.y0;if(b.y0>.1){if(q<2)K.band(b,b.y0+.05,b.y0+.4,.14,1.1,1);}
    for(let s=0;s<4;s++){const S=K.side(b,s),h=S.L/2,n=Math.max(2,Math.round((S.L-1)/2.9)),ub=j=>-h+.42+(S.L-.84)*j/n;
      if(q<2&&b.y0<.1)for(let j=0;j<=n;j++){const u=ub(j);if(s===0&&b===M&&Math.abs(u-M.du)<1.25)continue;const ed=j===0||j===n;blRib(K,S,u,ed?.84:.6,ed?1.05:.86,ed?.2:.1,H*(ed?.93:.8),1);}
      // 控え壁の間：1つの間に、階ごとの細いアーチ。下の階は所々、背の高いめくらアーチ
      for(let j=0;j<n;j++)for(let k=0;k<b.n;k++){const u=(ub(j)+ub(j+1))/2,r=R(),r2=R(),y=b.y0+k*HSH3;if(s===0&&k===0&&b===M&&Math.abs(u-M.du)<1.7)continue;if(k===0&&b.n>1&&b.y0<.1&&r<.3){K.win(S,u,.5,1.25,4.2,{k:'arch',fc:BLH.LT,fw:.22,gl:.35});continue;}if(k===1&&r<.3&&b.y0<.1&&b.n<3)continue;if(r2<.2)continue;K.win(S,u,y+.95,big?1:.72,1.75,{k:'arch',fc:BLH.LT,fw:.15});}}
    // 階の境の帯。塔と同じく、下に小さな持ち送り
    for(let k=1;k<b.n;k++)if(q<2&&(k%2===1||b.n<3)){const y=b.y0+k*HSH3+.12;K.band(b,y,y+.3,.16,1.1,1);if(!q)for(let s=0;s<4;s++){const S=K.side(b,s),n=Math.round(S.L/.95);for(let j=0;j<n;j++){const u=-S.L/2+.5+(S.L-1)*j/(n-1);K.slab(S,u-.13,y-.28,u+.13,y,0,.15,1.02,1,1);}}}}
  const S=K.side(M,0),d=M.du;K.door(S,d,1.2,2.1,{fc:BLH.LT,st:'#c4b08c'});if(q<2){/* 入口：張り出した石の枠とアーチ */for(const e of[-1,1])K.slab(S,d+e*1.02-.24,-.4,d+e*1.02+.24,2.45,0,.5,1.06,1);const n=q?3:6;for(let k=0;k<n;k++){const a=k/n*Math.PI,b=(k+1)/n*Math.PI,P=(t,r,o)=>S.P(d+Math.cos(t)*r,2.4+Math.sin(t)*r*.9,o),rf=S.P(d,2.4,-1);K.poly([P(a,.8,.5),P(b,.8,.5),P(b,1.3,.5),P(a,1.3,.5)],1.08,1,rf);K.poly([P(a,1.3,0),P(b,1.3,0),P(b,1.3,.5),P(a,1.3,.5)],1,1,rf);}}
  blCrown(K,T,i,sp[2]>2?2.6:1.5);if(m.W)K.para(m.W,.6,.3,1,1,{cap:BLH.CP});
  // 角の小塔
  if(i%3!==1){const e=T.t||0,g=R()<.5?-1:1,x=g>0?T.x1-e-.55:T.x0+e+.55,z=R()<.5?T.z0+e+.55:T.z1-e-.55,h=1.6+R()*2.2,y=T.y1;K.cyl(x,z,.98,.82,y-1.4,y+h,6,1.02,1);if(q<2){K.cyl(x,z,1.08,1.08,y+h-.5,y+h-.15,6,1.1,1);K.cyl(x,z,.7,.22,y+h,y+h+1.5,6,1.05,1);}}
  // 屋上の暮らし
  const y=T.y1;if(q<2){const[x,z]=hsIn(T,R,2);K.box(x-.9,y,z-.8,x+.9,y+1.9,z+.8,1,1,{top:BLH.CP,tm:0});K.on(K.side({x0:x-.9,x1:x+.9,z0:z-.8,z1:z+.8,y0:y,y1:y+1.9},0),-.4,y+.05,.4,y+1.55,.04,BLH.WD,10);}
  if(!q){const r=R();if(r<.3)K.line(T.x0+1.2,y,T.z0+1.1,T.z1-1.1,['#e0d4bc','#b8604a','#8ea6b4','#c8a04a']);else if(r<.55){K.jar(T.x1-1.4,y,T.z0+1.4,.9,'#b08058');K.jar(T.x1-1.4,y,T.z0+2.2,.75,'#9a6c48');}K.jar(M.x1+.5,0,M.z0+1.9,.7,'#b8845a');}
  if(R()<.28)K.awn(S,d,3.6,2.6,1.3,{});};
HSTY.bat=(K,sp,i)=>{const R=K.R,q=K.q,H=sp[2]*HSH3+.3,r0=sp[1]/2-.55,r1=r0*.74,rad=y=>r0+(r1-r0)*Math.min(1,Math.max(0,y)/H),n=16,B={x0:-r0,x1:r0,z0:-r0,z1:r0,y0:0,y1:H,n:sp[2]},
    SD=a=>({L:2,b:B,s:0,P:(u,y,o)=>{const r=rad(y)+(o||0),c=Math.cos(a),s=Math.sin(a);return[c*r-s*u,y,s*r+c*u];}});
  K.cyl(0,0,r0+.12,r0+.12,-1,0,n,BLH.SK,0,{open:1});K.cyl(0,0,r0,r1,0,H,n,1,1,{top:.98,tm:1});const N=q>1?0:8;
  for(let j=0;j<N;j++)blRib(K,SD((j+.5)/N*6.2832),0,.74,1.15,.16,H*.88);
  for(let j=0;j<8;j++)for(let k=0;k<sp[2];k++){const y=k*HSH3,S=SD(j/8*6.2832),r=R();if(j===0&&k===0||r<.16)continue;K.win(S,0,y+.9,k===0?.95:.7,k===0?2:1.75,{k:'arch',fc:BLH.LT,fw:.15});}
  if(q<2)for(let k=1;k<sp[2];k+=2){const y=k*HSH3+.1,r=rad(y)+.17;K.cyl(0,0,r,r,y,y+.32,n,1.1,1,{open:1});}
  const S=SD(0);K.door(S,0,1.15,2.05,{fc:BLH.LT,st:'#c4b08c'});if(q<2)K.slab(S,-1.1,2.3,1.1,2.75,-.2,.42,1.08,1);
  // 欠けた頂と、上に残った細い段
  const cn=q>1?0:q?8:14,c0=R()*6;for(let j=0;j<cn;j++){const a=j/cn*6.2832,b=(j+.96)/cn*6.2832,h=.7+R()*.8+(Math.cos(a-c0)>.2?2.4*R()+.6:0),P=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r],r=r1+.06,m=r1-.42,f=P((a+b)/2,(r+m)/2,H+h/2);if(R()<.08)continue;const y=H-.05,Y=H+h;K.poly([P(a,r,y),P(b,r,y),P(b,r,Y),P(a,r,Y)],1.02,1,f);K.poly([P(a,m,y),P(b,m,y),P(b,m,Y),P(a,m,Y)],.86,1,f);K.poly([P(a,r,Y),P(b,r,Y),P(b,m,Y),P(a,m,Y)],BLH.CP,0,f);for(const t of[a,b])K.poly([P(t,r,y),P(t,m,y),P(t,m,Y),P(t,r,Y)],.92,1,f);}
  if(i%2===0){K.cyl(0,0,r1*.5,r1*.42,H,H+2.7,10,1,1);if(q<2){K.cyl(0,0,r1*.5,r1*.5,H+2.4,H+2.8,10,1.1,1);K.cyl(0,0,r1*.4,.2,H+2.8,H+4,10,1.02,1);}}};
