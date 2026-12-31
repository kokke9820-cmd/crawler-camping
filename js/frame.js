'use strict';
/* ==== 車台のフレーム（作者の指示 2026-12-21「いままでのほかの車種も基礎の車体をフレームで作るように。サイズの増大と同時に筋交いや横の支えも増えるように」） ====
   車台の箱の代わりに、上下の太いはり・柱・筋交い・横のはりを組んだフレームを描く。高さや重さ・走りは箱のときと同じ。
   CFG.frm：無し＝フレーム（標準）・1＝二輪などの細いパイプの骨組み（js/cycle.js）・'box'＝前の箱
   押した所を調べる面は、前の箱の面を見えないまま使う（VS.hpx。フレームのすき間を押しても、今までどおり車台の面に付く）。
   起動の組み立てで使うので start.js より前に読む */
const lfOn=()=>!CFG.frm;
// 大きさごとの組み方（広さ＝全長×幅のマス数）：太さ・縦のはりの数・筋交いの形が段階で増える
function lfSpec(H){const A=L*W,t=A<60?0:A<160?1:2;return{t,s:clamp(.1+.009*Math.sqrt(A),.12,.32),bay:clamp(H*1.4,1.05,[1.5,1.4,1.3][t]),inner:Math.max(0,Math.round(W/[2.6,2.6,2.3][t])-1),mid:H>1.35};}
// フレームの色：「外壁・車台」の色。ツートン（下の帯が別の色）の塗りでは、下の帯の色
function lfCol(){let c=null;SKIN[0].forEach((v,key)=>{if(v&&v.pat==='rv'&&v.cols){const A=armGeo(0,key);if(A&&A.hull)c=v.cols[1];}});return c||cyCol();}
function lfParts(base,cl){const H=FY-cl;if(H<.12)return;
  const hm=(i,j)=>i>=0&&j>=0&&i<L&&j<W&&HMASK[j*L+(FRONT<0?L-1-i:i)]===1,hc=(i,j)=>i>=0&&i<L&&!!cutsOf(0,FRONT<0?L-1-i:i,j,true),S=lfSpec(H),rv=hshRV(),s=Math.min(S.s,H*.22),MX=.25,hh=rv?Math.max(.4,W/2-hshIn()):W/2+.2;
  const dark=rv&&CFG.hsh.t!=='rv',c1=dark?'#3c4046':lfCol(),c2=shadeHex(c1,.8),c3=shadeHex(c1,.62),top=shadeHex(c1,1.12),st='#4a4a45',yT=FY-.06,yB=cl,ym=(yT+yB)/2,hy=s*1.15;
  // 走る向き（ax=0 は前後、1 は左右）の線の上に部品を置く道具。c＝線の横の位置、o＝外の向き
  const bx=(ax,a,b,y0,y1,c0,c1_,col,tp)=>base.push(ax?boxPart(c0,y0,a,c1_,y1,b,col,{top:tp||col}):boxPart(a,y0,c0,b,y1,c1_,col,{top:tp||col})),bar=(ax,a,ya,b,yb,c,w,col)=>base.push(beamPart(ax?[c,ya,a]:[a,ya,c],ax?[c,yb,b]:[b,yb,c],w,col));
  // はり：真ん中の板と、上下の広い板（H形）
  const beam=(ax,a,b,y0,h,c,w,col,tp)=>{const f=Math.min(.035,h*.2);bx(ax,a,b,y0+f,y0+h-f,c-w*.28,c+w*.28,col);bx(ax,a,b,y0,y0+f,c-w/2,c+w/2,col);bx(ax,a,b,y0+h-f,y0+h,c-w/2,c+w/2,col,tp);};
  const gus=(ax,x,y,c,o,r,up)=>{const z=c+o*s*.5,z2=z+o*.02,P=up?[[-r,0],[r,0],[r*.45,-r*.95],[-r*.45,-r*.95]]:[[-r,0],[r,0],[r*.45,r*.95],[-r*.45,r*.95]],at=(q,d)=>ax?[d,y+q[1],x+q[0]]:[x+q[0],y+q[1],d],ref=at([0,up?-r*.4:r*.4],(z+z2)/2),f=[polyFace(P.map(q=>at(q,z)),c2,ref),polyFace(P.map(q=>at(q,z2)),c2,ref)];
    for(let k=0;k<4;k++){const a=P[k],b=P[(k+1)%4];f.push(polyFace([at(a,z),at(b,z),at(b,z2),at(a,z2)],c2,ref));}base.push(partOf(f));
    for(const q of[[-r*.6,.16],[0,.16],[r*.6,.16],[0,.66]]){const v=at([q[0],(up?-1:1)*q[1]*r],0);bx(ax,v[ax?2:0]-.014,v[ax?2:0]+.014,v[1]-.014,v[1]+.014,Math.min(z2,z2+o*.016),Math.max(z2,z2+o*.016),'#8a8c84');}};
  // 格子の線：前後の区切り（全部の線で同じ所にそろえる）と、中の縦のはり
  const xa=-L/2-MX,xb=L/2+MX,nX=Math.max(2,Math.round((xb-xa)/S.bay)),GX=[];for(let k=1;k<nX;k++)GX.push(xa+(xb-xa)*k/nX);
  const GZ=[];for(let k=1;k<=S.inner;k++)GZ.push(-hh+2*hh*k/(S.inner+1));
  const nodes=(a,b,G,m)=>[a,...G.filter(g=>g>a+m&&g<b-m),b];
  // 縦の組（外の側面と、前後の端）
  const outer=(ax,a,b,c,o,G)=>{if(b-a<.1)return;const N=nodes(a,b,G,.45),w=s*.62,e=s*.5;beam(ax,a,b,yB,hy,c,s,c1);beam(ax,a,b,yT-hy,hy,c,s,c1,top);const y0=yB+hy*.8,y1=yT-hy*.8;if(S.mid)bx(ax,a,b,ym-w*.4,ym+w*.4,c-w*.4,c+w*.4,c2);
    N.forEach((x,k)=>{const p=k===0?x+e:k===N.length-1?x-e:x;bx(ax,p-w/2,p+w/2,y0,y1,c-w/2,c+w/2,c1);const r=Math.min(s*1.15,H*.24);if(k&&k<N.length-1){gus(ax,p,yB+hy*.35,c,o,r);gus(ax,p,yT-hy*.35,c,o,r,1);}});
    for(let k=0;k+1<N.length;k++){const p=N[k]+(k?0:e),q=N[k+1]-(k+2===N.length?e:0);if(q-p<.35)continue;const dn=k%2===0,wd=w*.62;
      if(S.t===0)bar(ax,p,dn?y0:y1,q,dn?y1:y0,c,wd,c2);
      else if(S.t===1){bar(ax,p,y0,q,y1,c-wd*.3,wd*.8,c2);bar(ax,p,y1,q,y0,c+wd*.3,wd*.8,c2);}
      else if(!S.mid){const m=(p+q)/2;bar(ax,p,y0,q,y1,c-wd*.3,wd*.7,c2);bar(ax,p,y1,q,y0,c+wd*.3,wd*.7,c2);bx(ax,m-w*.2,m+w*.2,y0,y1,c-w*.2,c+w*.2,c3);}
      else{const m=(p+q)/2;for(const [ya,yb] of[[y0,ym],[ym,y1]]){bar(ax,p,ya,q,yb,c-wd*.3,wd*.7,c2);bar(ax,p,yb,q,ya,c+wd*.3,wd*.7,c2);}bx(ax,m-w*.2,m+w*.2,y0,y1,c-w*.2,c+w*.2,c3);}}};
  const runs=(n,ok)=>{const R=[];let a=-1;for(let k=0;k<=n;k++){if(k<n&&ok(k)){if(a<0)a=k;}else if(a>=0){R.push([a,k-1]);a=-1;}}return R;};
  const split=(R,cut)=>R.flatMap(([a,b])=>{const o=[];let p=a;for(let k=a;k<=b;k++)if(cut(k)){if(k>p)o.push([p,k-1]);o.push([k,k]);p=k+1;}if(p<=b)o.push([p,b]);return o;});
  const zOf=(v,d)=>rv?d*hh:v+d*.2;
  for(const d of[-1,1])for(let j=0;j<W;j++)for(const [i,e] of split(runs(L,i=>hm(i,j)&&!hm(i,j+d)),i=>hc(i,j)))outer(0,i-L/2-(hm(i-1,j)?0:MX),e+1-L/2+(hm(e+1,j)?0:MX),zOf((d>0?j+1:j)-W/2,d)-d*s/2,d,GX);
  for(const d of[-1,1])for(let i=0;i<L;i++)for(const [j,e] of split(runs(W,j=>hm(i,j)&&!hm(i+d,j)),j=>hc(i,j))){const z0=hm(i,j-1)?j-W/2:zOf(j-W/2,-1),z1=hm(i,e+1)?e+1-W/2:zOf(e+1-W/2,1);outer(1,z0+(hm(i,j-1)?0:s),z1-(hm(i,e+1)?0:s),(d>0?i+1:i)-L/2+d*MX-d*s/2,d,GZ);}
  // エンジンのタブ（js/eng-scene.js）：上から中のエンジンが見えるよう、外側の組と、少ない横のはりだけにする
  if(lfParts.nd){const k=Math.max(2,Math.round(L/4));for(let q=1;q<k;q++){const x=Math.round(L*q/k)-L/2,i=x+L/2;for(const [j,e] of runs(W,j=>hm(i,j)&&hm(i-1,j)))beam(1,zOf(j-W/2,-1)+s*.6,zOf(e+1-W/2,1)-s*.6,yT-hy*.7,hy*.6,x,s*.5,c3);}return;}
  // 中の縦のはり（幅が広いほど増える）
  const inH=(x,z)=>hm(Math.floor(x+L/2),Math.floor(z+W/2)),w2=s*.8;
  for(const z of GZ)for(const [i,e] of runs(L,i=>inH(i+.5-L/2,z-.02)&&inH(i+.5-L/2,z+.02))){const a=i-L/2-(hm(i-1,Math.floor(z+W/2))?0:MX-s),b=e+1-L/2+(hm(e+1,Math.floor(z+W/2))?0:MX-s);beam(0,a,b,yB,hy*.9,z,w2,c3);beam(0,a,b,yT-hy*.9,hy*.9,z,w2,c3);
    const N=nodes(a,b,GX,.45);for(let k=0;k+1<N.length;k++){if(k)bx(0,N[k]-w2*.25,N[k]+w2*.25,yB+hy*.8,yT-hy*.8,z-w2*.25,z+w2*.25,c2);bar(0,N[k],k%2?yB+hy*.7:yT-hy*.7,N[k+1],k%2?yT-hy*.7:yB+hy*.7,z,w2*.45,c3);if(S.t===2)bar(0,N[k],k%2?yT-hy*.7:yB+hy*.7,N[k+1],k%2?yB+hy*.7:yT-hy*.7,z,w2*.4,c3);}}
  // 横のはり（区切りごと。大きい車体は、区切りの間にも）と、はりの間の斜めの支え
  const CX=S.t===2?GX.concat(GX.slice(1).map((x,k)=>(x+GX[k])/2)):GX;
  CX.forEach((x,k)=>{const main=k<GX.length,i=Math.floor(x+L/2);for(const [j,e] of runs(W,j=>inH(x-.02,j+.5-W/2)&&inH(x+.02,j+.5-W/2))){if(hc(i,j)||hc(i,e))continue;const a=zOf(j-W/2,-1)+s*.6,b=zOf(e+1-W/2,1)-s*.6,h=hy*.75;beam(1,a,b,yB+hy*.1,h,x,s*.75,c3);beam(1,a,b,yT-hy*.1-h,h,x,s*.75,c3);if(!main)continue;
      if(S.t===0&&k%2)continue;const N=nodes(a,b,GZ,.2);for(let q=0;q+1<N.length;q++){if(N[q+1]-N[q]<.5)continue;bar(1,N[q],yB+h,N[q+1],yT-h,x-s*.12,w2*.4,c3);if(S.t)bar(1,N[q],yT-h,N[q+1],yB+h,x+s*.12,w2*.4,c3);}}});
  // 底の面の筋交い（中くらいの車体から）
  if(S.t){const X=[xa+s,...GX,xb-s],Z=[-hh+s,...GZ,hh-s],y=yB+hy*.5;for(let k=0;k+1<X.length;k++)for(let q=0;q+1<Z.length;q++){const x0=X[k],x1=X[k+1],z0=Z[q],z1=Z[q+1];let ok=true;for(const x of[x0+.05,(x0+x1)/2,x1-.05])for(const z of[z0+.05,(z0+z1)/2,z1-.05])if(!inH(clamp(x,-L/2+.01,L/2-.01),clamp(z,-W/2+.01,W/2-.01)))ok=false;if(!ok)continue;
      const r=(k+q)%2;base.push(beamPart([x0,y,r?z0:z1],[x1,y,r?z1:z0],w2*.38,c3));if(S.t===2)base.push(beamPart([x0,y,r?z1:z0],[x1,y,r?z0:z1],w2*.38,c3));}}
  // 車輪の腕・脚・腕の付け根には、上下のはりをつなぐ厚い板
  if(!rv){const M=[];try{if(legMode()){const G=legGeom(),r=clamp(G.w[0]*.5,.18,1);for(const q of G.pts)M.push([q.x,q.z,q.s,r,G.under]);}else if(tireMode())for(const q of tirePts())if(!q.mnt){M.push([q.x,q.under?q.zc:q.edge,q.s,Math.min(q.R*.35,.3),q.under]);if(!q.under&&q.R>.4)M.push([q.x-q.R*.85*FRONT,q.edge,q.s,.16,false]);}}catch(e){}
    for(const [x0,z,sd,r,un] of M){const x=x0*FRONT;if(Math.abs(x)>L/2+MX)continue;if(un){bx(1,-hh+s*.5,hh-s*.5,yB,yB+hy,x-s*.6,x+s*.6,c2);bx(0,x-r,x+r,yB,yB+.05,z-r*.7,z+r*.7,st);}
      else{const e=z+sd*.2;bx(0,clamp(x-r,xa,xb),clamp(x+r,xa,xb),yB+.02,yT-.02,Math.min(e-sd*s*.9,e+sd*.012),Math.max(e-sd*s*.9,e+sd*.012),c2);}}}
  // 上の床板
  const dk=(x0,x1,z0,z1)=>{const p=boxPart(x0,yT,z0,x1,FY,z1,dark?'#22252a':HULL,{top:HULLT}),g=[];for(let x=Math.ceil(x0/2)*2;x<x1;x+=2)g.push([[x,FY+.003,z0],[x,FY+.003,z1]]);addLines(p,[0,1,0],[(x0+x1)/2,FY,(z0+z1)/2],g,'rgba(20,18,12,0.25)',1);base.push(p);};
  for(let j=0;j<W;j++)if(!rv&&(j===0||j===W-1||!maskFull()||anyCut(true)))for(const [i,e] of split(runs(L,i=>hm(i,j)),i=>hc(i,j)||hm(i,j-1)!==hm(i+1,j-1)||hm(i,j+1)!==hm(i+1,j+1)))dk(i-L/2-(hm(i-1,j)?0:MX),e+1-L/2+(hm(e+1,j)?0:MX),j-W/2-(hm(i,j-1)?0:.2),j+1-W/2+(hm(i,j+1)?0:.2));
  if(rv)dk(xa,xb,-hh,hh);else if(maskFull()&&!anyCut(true)&&W>2)dk(xa,xb,1-W/2,W/2-1);}
// 組み立ての終わりに、見えない箱（押した所を調べる面）を分ける
function lfTake(base){const H=[];for(let k=base.length-1;k>=0;k--)if(base[k]&&base[k]._hpx){H.push(base[k]);base.splice(k,1);}return H;}
