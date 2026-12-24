'use strict';
/* ==== 乗組員の座り方（js/human.js のすぐ後に読む） ====
   2026-12-20 作者の指示「直してください。」（座る向き・背もたれ・手の位置）。座っているいすの本当の形を調べて、
   前の向き・座面の高さ・背もたれ・ひじ掛けを求め、おしりと背中と手をそこへ合わせる。前は家具の真ん中を向いて、いすと関係なく座っていた */
const HSIT=new Map();
function hmSeat(cr){if(cr.pose!=='sit'||!cr.res)return null;const id=+cr.res.split(':')[0],g=ITG.get(id)||ITG.get(cr.res.split(':')[0]);if(!g||!g.a.length)return null;const k=cr.res+'|'+cr.px.toFixed(2)+','+cr.pz.toFixed(2);let q=HSIT.get(k);if(q&&q.g===g)return q;if(HSIT.size>200)HSIT.clear();
 try{q=hmSeatFind(cr,id,g);}catch(e){console.warn('座り方を調べられませんでした',e);q={};}q.g=g;HSIT.set(k,q);return q;}
function hmSeatFind(cr,id,g){const it=items.find(o=>String(o.id)===String(id)),fx=!it||ITEMS[it.t].cockpit?{}:it,/* 操縦室の倍率とずれは、外の前面だけに効く */ic=it?g2w(...l2g(it,ITEMS[it.t].w/2,ITEMS[it.t].d/2)):[0,0],k0=fx.sc||1,
  [wx0,wz0]=g2w(cr.px,cr.pz),wx=(it?ic[0]+(wx0-ic[0])*k0:wx0)+(fx.ox||0),wz=(it?ic[1]+(wz0-ic[1])*k0:wz0)+(fx.oz||0),y0=FY+cr.wy,py=cr.py*k0+(fx.oy||0);
 const take=(A,r,out)=>{for(const p of A)for(const f of p.faces||[]){const v=f.v;if(!v||v.length<3||!f.n)continue;let a=1e9,b=-1e9,c=1e9,d=-1e9,e=1e9,h=-1e9;for(const q of v){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[2]);d=Math.max(d,q[2]);e=Math.min(e,q[1]);h=Math.max(h,q[1]);}if(b<wx-r||a>wx+r||d<wz-r||c>wz+r||h<y0-.1||e>y0+2)continue;out.push(f);}return out;};
 const own=[{faces:take(g.a,1.1,[])}],near=[{faces:own[0].faces.slice()}];for(const o of items)if(o.id!==id&&o.lv===(it?it.lv:0)&&Math.abs(o.i-cr.px)<5&&Math.abs(o.j-cr.pz)<5){const G=ITG.get(o.id);if(G)take(G.a,1.1,near[0].faces);}
 const ray=(P,x,y,z,dx,dy,dz,m)=>{const h=rayHit(P,[x,y,z],[dx,dy,dz]);return h&&h.t<=m?h:null;};
 const top=(x,z,up,dn)=>{const h=ray(own,x,y0+up,z,0,-1,0,dn);return h?up-h.t:null;};
 // 座面の高さ
 const hs=[];for(const a of[-.08,0,.08])for(const c of[-.08,0,.08]){const h=top(wx+a,wz+c,py+.13,.45);if(h!=null)hs.push(h);}if(hs.length<4)return{};hs.sort((a,b)=>a-b);const wc=it&&it.t==='toilet',h0=wc?.42:hs[hs.length>>1];/* 便座は真ん中が穴なので、ふちの高さを使う */
 const pad=(x,z)=>{const h=top(x,z,h0+.10,.30);return h!=null&&Math.abs(h-h0)<.075;};
 const edge=(dx,dz,m)=>{if(wc)return .2;let t=0,miss=0;for(let s=.04;s<=m;s+=.04){if(pad(wx+dx*s,wz+dz*s)){t=s;miss=0;}else if(++miss>1)break;}return t;};
 // 向き：うしろに背もたれ、前に足の入るすき間がある向き
 const ry=(fx.ry||0)*Math.PI/180,iv=it?[ic[0]-wx0,ic[1]-wz0]:[0,0],il=Math.hypot(...iv);let best=null;
 let a0=-ry,n8=8;const D0=it&&ITEMS[it.t],fz=!it?0:/^(dresser|counter)$/.test(it.t)?1:D0.cockpit||D0.station||D0.cat==='持ち場'||/^(driver|commseat)$/.test(it.t)?-1:0;if(fz){/* 操縦室と持ち場は、いつも卓のある側が前（化粧台とカウンターは奥の側） */const p=l2g(it,.5,.5),q=l2g(it,.5,.5+fz*.1);a0=Math.atan2(q[1]-p[1],q[0]-p[0])-ry;n8=1;}
 for(let i=0;i<n8;i++){const a=a0+i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx;let bn=0,bs=0,bw=null;for(const y of[.32,.42])for(const s of[-.12,0,.12]){const h=ray(own,wx+sx*s,y0+h0+y,wz+sz*s,-dx,0,-dz,.55);if(h){bn++;bs+=h.t;if(!bw&&Math.abs(h.n[0]*dx+h.n[2]*dz)>.5)bw=h.n;}}
  const e=edge(dx,dz,.7);let leg=0;for(const y of[.14,.3])for(const s of[-.1,.1]){const h=ray(near,wx+dx*(e+.03)+sx*s,y0+Math.min(y,h0-.06),wz+dz*(e+.03)+sz*s,dx,0,dz,.4);leg+=(h?h.t:.4)/1.6;}
  const fr=ray(near,wx,y0+h0+.14,wz,dx,0,dz,.4),fb=ray(near,wx,y0+h0+.34,wz,dx,0,dz,.42);let tb=0;for(const y of[.60,.68,.74,.80,.95,1.1])if(y>h0+.12&&ray(near,wx,y0+y,wz,dx,0,dz,1.0))tb=1;
  const gx=Math.floor(wx+dx*.75+L/2),gz=Math.floor(wz+dz*.75+W/2),k=crewLv(cr),out=inB(gx,gz)&&isRoom(k,Math.floor(cr.px),Math.floor(cr.pz))!==isRoom(k,gx,gz)||!inB(gx,gz);
  let sc=bn/6*3*(bn?1-.5*bs/bn/.55:0)+leg*1.6-(fr?2*(1-fr.t/.5):0)-(fb?2.2*(1-fb.t/.6):0)-e*.5+tb*.5-(out?1.1:0)+(il>.25?.45*(iv[0]*dx+iv[1]*dz)/il:0)-(i%2?.25:0);if(!best||sc>best.sc)best={sc,dx,dz,bn,bd:bn?bs/bn:0,bw,e};}
 let {dx,dz}=best;if(best.bn>=3&&best.bw){const l=Math.hypot(best.bw[0],best.bw[2]),a=best.bw[0]/l,c=best.bw[2]/l;if(l>.4&&a*dx+c*dz>.7){dx=a;dz=c;}}const lx=dz,lz=-dx,ef=edge(dx,dz,.8),eb=edge(-dx,-dz,.6);
 // 背もたれ：高さごとの距離（座る点から後ろへ）
 const bk=y=>{let m=null;for(const s of[-.1,0,.1]){const h=ray(own,wx+lx*s,y0+h0+y,wz+lz*s,-dx,0,-dz,.75);if(h)m=m==null?h.t:Math.min(m,h.t);}return m;},B=[.14,.22,.30,.38,.46].map(y=>[y,bk(y)]).filter(q=>q[1]!=null);
 // ひじ掛け：左右それぞれの、上の面の高さ・横の位置・前の端
 const arm=sg=>{let b=null;for(let s=.18;s<=.46;s+=.03){const P=[];for(let f=-.10;f<=.42;f+=.04){const x=wx+dx*f+lx*s*sg,z=wz+dz*f+lz*s*sg,h=top(x,z,h0+.40,.32);if(h!=null&&h>h0+.10)P.push([f,h]);}if(P.length<4)continue;P.sort((a,c)=>a[1]-c[1]);const h=P[P.length>>1][1],Q=P.filter(p=>Math.abs(p[1]-h)<.03);if(Q.length<4)continue;const sc=Q.length-Math.abs(s-.28)*12;if(!b||sc>b.sc)b={sc,s,h:h-h0,f:Math.max(...Q.map(p=>p[0]))};}return b;};
 return{ok:1,dx,dz,h0,ox:wx-wx0,oz:wz-wz0,ef,eb,B,al:arm(1),ar:arm(-1)};}
/* 体ごとの寸法：おしりの厚み・背中の厚み・太ももの太さ */
function hmSitSize(o){if(o.sz)return o.sz;const b=HM.b,P=o.P,V=o.V,J=k=>b.J(P,k),hip=J('upperleg01.L'),kn=J('lowerleg01.L'),y2=J('upperarm01.L')[1];let bt=0,bc=0;const R=[0,0,0,0,0];for(let i=0;i<o.nv;i+=2){const n=b.bones[b.wi[i*4]][0];if(/^(upperarm|lowerarm|wrist|finger|shoulder)/.test(n))continue;const x=V[i*3],y=V[i*3+1],z=V[i*3+2];if(Math.abs(y-hip[1])<.10)bt=Math.max(bt,hip[2]-z);if(Math.abs(x)<.14&&y>hip[1]+.28&&y<y2-.05)bc=Math.max(bc,hip[2]-z);
  if(/^upperleg/.test(n)&&x>0){const t=(hip[1]-y)/(hip[1]-kn[1]),k=Math.round(t*5);if(k>=1&&k<=5&&Math.abs(t*5-k)<.4){const z0=hip[2]+(kn[2]-hip[2])*t;R[k-1]=Math.max(R[k-1],z-z0);}}}
 return o.sz={bt,bc,R};}
const hmBasis=(d,n)=>{d=hvN(d);const k=hvD(d,n);n=hvN(n.map((v,i)=>v-d[i]*k));const s=hvX(d,n);return[d,n,s];},hmMat=(A,B)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(A[0][i]*B[0][j]+A[1][i]*B[1][j]+A[2][i]*B[2][j]);return o;};
/* 座った姿を作って o.B に入れる。s＝hmSeat の結果（なければ、ふつうのいすとして座る） */
function hmSitPose(o,p,s){const b=HM.b,P=o.P,J=k=>b.J(P,k),Z=hmSitSize(o),hip=J('upperleg01.L'),kn=J('lowerleg01.L'),an=J('foot.L'),T=Math.hypot(kn[1]-hip[1],kn[2]-hip[2]),Sn=Math.hypot(an[1]-kn[1],an[2]-kn[2]),hy=.088+Math.max(0,o.wt)*.0003,need=hy+(p.seat||0)-an[1]-o.lift;
 let ty=-.04;if(Sn>need){const u=Math.min(.75,(Sn-need)/T);ty=u/Math.sqrt(1-u*u);}else if(need>Sn*1.02)ty=-Math.min(.35,(need-Sn)/T);
 const th=T/Math.sqrt(1+ty*ty);let hz=-.02,rc=0;
 if(s&&s.ok){const fr=s.ef-th+.045;if(s.B.length){const b0=Math.min(...s.B.slice(0,2).map(q=>q[1])),bu=s.B[s.B.length-1],lean=s.B.length>2?Math.atan2(bu[1]-s.B[0][1],bu[0]-s.B[0][0]):0;hz=-b0+Z.bt+.012;hz=Math.max(hz,Math.min(fr,hz+.16));
   const at=bu[0]+.02,gap=bu[1]+hz-Z.bc;rc=Math.max(0,Math.min(.38,Math.atan2(Math.max(0,gap-.015),at+.06)));if(lean<.02&&gap<.05)rc=Math.min(rc,.1);}else hz=Math.max(-s.eb+.13,Math.min(.06,fr));}
 p.ty=ty;p.sz=0;const r=hmPose(b,p),dg=rc*57.3-(p.th||0);if(rc){r.spine05=[-dg*.55,0,0];r.spine03=[-dg*.45,0,0];r.neck01=[-4+dg*.45,0,0];r.head=[6+dg*.35,0,0];}
 if(s&&s.ok&&s.ride&&s.ride.lean!=null&&s.ride.grip){// 低い握りの二輪（js/cycle-body.js）：手が届くまで上体を前へ倒す
  const j=J('upperarm01.L'),e=J('lowerarm01.L'),w=J('wrist.L'),rch=.95*(Math.hypot(...j.map((v,i)=>v-e[i]))+Math.hypot(...e.map((v,i)=>v-w[i]))),far=Math.max(...s.ride.grip.map(g=>g[0])),g0=s.ride.grip[0];let le=s.ride.lean;for(;;le+=4){r.spine05=[le*.55,0,0];r.spine03=[le*.45,0,0];r.neck01=[-le*.4,0,0];r.head=[-le*.4,0,0];const F=b.fk(P,r,[0,hy-hip[1],hz-hip[2]]),S=hmPt(F,b.bi['upperarm01.L'],j);if(le>=48||Math.hypot(far-S[0],g0[1]+.035-S[1],Math.max(...s.ride.grip.map(g=>g[2]))-.075-S[2])<rch)break;}}
 const mv=[0,hy-hip[1],hz-hip[2]],at=(F,k)=>hmPt(F,b.bi[k],J(k)),F=b.fk(P,r,mv),seatY=0;
 for(const e of['L','R']){const m=e==='L'?1:-1,A=s&&s.ok?(m>0?s.al:s.ar):null,S=at(F,'upperarm01.'+e),H=at(F,'upperleg01.'+e),K=at(F,'lowerleg01.'+e),j0=J('upperarm01.'+e),j1=J('lowerarm01.'+e),j2=J('wrist.'+e),U=Math.hypot(...j0.map((v,i)=>v-j1[i])),Fo=Math.hypot(...j1.map((v,i)=>v-j2[i])),ax=hvN(K.map((v,i)=>v-H[i]));let up=hvN([0-ax[0]*ax[1],1-ax[1]*ax[1],-ax[2]*ax[1]]),G,hd,pn,pole=[.45*m,-.55,-.7];
  const thigh=t=>{const q=t*5-1,i=Math.max(0,Math.min(3,Math.floor(q))),f=Math.max(0,Math.min(1,q-i)),R=Z.R[i]*(1-f)+Z.R[i+1]*f;return H.map((v,c)=>v+(K[c]-v)*t+up[c]*(R+.030));};
  const Rd=s&&s.ok&&s.ride;if(Rd){// またがる席（js/cycle.js）：足を左右に開いて足掛けへ、手は握りへ
   const f=Rd.foot[m>0?0:1],a0=[m*f[0],f[1]+.10,f[2]-.06],dv=a0.map((v,i)=>v-H[i]),dl=Math.min(Math.hypot(...dv),(T+Sn)*.985),dn=hvN(dv),a=(T*T-Sn*Sn+dl*dl)/(2*dl),h=Math.sqrt(Math.max(0,T*T-a*a)),po=[.42*m,.45,1],k=hvD(po,dn),pl=hvN(po.map((v,i)=>v-dn[i]*k)),E=dn.map((v,i)=>v*a+pl[i]*h);
   r['upperleg01.'+e]={to:E,at:'lowerleg01.'+e,tw:0};r['lowerleg01.'+e]={to:dn.map((v,i)=>v*dl-E[i]),at:'foot.'+e,tw:0};r['foot.'+e]={abs:[0,0,0]};for(let i=0;i<3;i++){K[i]=H[i]+E[i];}const ax2=hvN(E);for(let i=0;i<3;i++)ax[i]=ax2[i];up=hvN([0-ax[0]*ax[1],1-ax[1]*ax[1],-ax[2]*ax[1]]);}
  if(Rd&&Rd.grip){const g=Rd.grip[m>0?0:1];G=[m*g[0],g[1]+.035,g[2]-.075];hd=hvN([.12*m,-.10,1]);pn=[0,-1,0];up=[0,1,0];pole=[.7*m,-.7,-.4];}
  else if(A&&A.f>.05&&Math.abs(A.s-Math.abs(S[0]))<.22){G=[m*A.s,A.h+.034,Math.min(A.f-.07,S[2]+Math.sqrt(Math.max(.01,(U+Fo)**2*.9-(S[1]-A.h)**2)))];hd=hvN([-.10*m,-.06,1]);pn=[0,-1,0];up=[0,1,0];pole=[.35*m,-.8,-.5];}
  else if(s&&s.bath){G=[.20*m,.10,H[2]+.24];hd=hvN([-.25*m,-.05,1]);pn=[0,-1,0];up=[0,1,0];}/* 湯の中：手を底のほうへ沈める */
  else{G=thigh(.62);G[0]+=.012*m;hd=hvN([ax[0]-.22*m,ax[1]-.10,ax[2]]);pn=up.map(v=>-v);}
  // 肩から手首まで届く所に
  let d=G.map((v,i)=>v-S[i]),l=Math.hypot(...d),mx=(U+Fo)*.985;if(l>mx){if(!(A&&A.f>.05)&&!(Rd&&Rd.grip)&&!(s&&s.bath)){for(let t=.6;t>.2&&l>mx;t-=.03){G=thigh(t);G[0]+=.012*m;d=G.map((v,i)=>v-S[i]);l=Math.hypot(...d);}}if(l>mx){d=d.map(v=>v*mx/l);l=mx;}}
  const a=(U*U-Fo*Fo+l*l)/(2*l),h=Math.sqrt(Math.max(0,U*U-a*a)),dn=d.map(v=>v/l),k=hvD(pole,dn),pl=hvN(pole.map((v,i)=>v-dn[i]*k)),E=dn.map((v,i)=>v*a+pl[i]*h);
  r['clavicle.'+e]=[0,0,-2*m];r['upperarm01.'+e]={to:E,at:'lowerarm01.'+e,tw:0};r['lowerarm01.'+e]={to:d.map((v,i)=>v-E[i]),at:'wrist.'+e,tw:0};
  // 手のひらを下へ向ける。ひねりの半分は前腕で受ける
  const w=J('wrist.'+e),g=q=>J('finger'+q+'-1.'+e).map((v,i)=>v-w[i]),nr=hvX(g(5),g(2)).map(v=>v*m),Mh=hmMat(hmBasis(hd,pn),hmBasis(g(3),nr));r['wrist.'+e]={mat:Mh};
  const F2=b.fk(P,r,mv),R=F2.R[b.bi['lowerarm01.'+e]],fa=hvN(d.map((v,i)=>v-E[i])),q=Math.abs(fa[1])<.9?[0,1,0]:[1,0,0],u=hvN(hvX(fa,q)),mu=(X,v)=>[0,1,2].map(i=>X[i*3]*v[0]+X[i*3+1]*v[1]+X[i*3+2]*v[2]),mt=(X,v)=>[0,1,2].map(i=>X[i]*v[0]+X[3+i]*v[1]+X[6+i]*v[2]),z=mu(Mh,mt(R,u)),c=hvX(u,z),an2=Math.atan2(hvD(c,fa),hvD(u,z)),tw=Math.max(-1.5,Math.min(1.5,an2*.6));
  {const C=Math.cos(tw),Q=Math.sin(tw),I=1-C,[x,y,zz]=fa,X=[C+x*x*I,x*y*I-zz*Q,x*zz*I+y*Q,y*x*I+zz*Q,C+y*y*I,y*zz*I-x*Q,zz*x*I-y*Q,zz*y*I+x*Q,C+zz*zz*I],o2=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o2.push(X[i*3]*R[j]+X[i*3+1]*R[3+j]+X[i*3+2]*R[6+j]);r['lowerarm02.'+e]={mat:o2};}
  for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)if(i>1||j>1)r[`finger${i}-${j}.${e}`]={i,j,sp:.45,curl:A&&A.f>.05?[0,10,18,14][j]*(i===1?.4:1):[0,6,14,10][j]*(i===1?.4:1),m,thumb:i===1};}
 b.fk(P,r,mv,o.B);}
// 大浴場（作者の指示 2026-12-24「服を脱いで三人までの制限にしてお互い中心に向き合うように」）：湯の底に腰を下ろし、湯船の真ん中を向く。湯の面は水の板なので、座面としては調べない
const hmBathOf=cr=>{if(cr.pose!=='sit'||!cr.res)return null;const id=cr.res.split(':')[0],o=items.find(q=>String(q.id)===id);return o&&o.t==='bigbath'?o:null;};
function hmBathSeat(cr,o){const [wx0,wz0]=g2w(cr.px,cr.pz),k=o.sc||1,a=-(o.ry||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),ic=g2w(...l2g(o,1.5,1.5)),at=(x,z)=>{const u=(x-ic[0])*k,v=(z-ic[1])*k;return[ic[0]+u*c-v*s+(o.ox||0),ic[1]+u*s+v*c+(o.oz||0)];},p=at(wx0,wz0),m=at(...g2w(...l2g(o,1.5,1.6))),d=Math.hypot(m[0]-p[0],m[1]-p[1])||1;
 return{ok:1,bath:1,dx:(m[0]-p[0])/d,dz:(m[1]-p[1])/d,h0:cr.py*k+(o.oy||0),ox:p[0]-wx0,oz:p[1]-wz0,ef:.9,eb:.3,B:[[.14,.20],[.22,.215],[.30,.23],[.38,.245],[.46,.26]],al:null,ar:null,ride:{foot:[[.13,-.03,.97],[.13,-.03,.97]]}}/* 脚は湯の底へ伸ばす */;}
{const _h=hmSeat;hmSeat=function(cr){const g=bgSeatAt(cr);if(g)return g;const o=hmBathOf(cr);return o?hmBathSeat(cr,o):cyRideAt(cr,_h(cr));};} // またがる席の、手と足の場所
