'use strict';
/* ================= 塩湖のケル：山からの切り通しの門（作者の指示 2026-12-30） =================
   「山からケルへの切り通しの道を村の基準の建築で装飾して門をつける」。家（js/kel-house.js）と同じ部品の作り方・同じ色で作る。
   kel-house.js のすぐ後に読む。HSTY.kelg：0 門、1 切り通しのはしの小さな丸屋根の塔、2 道しるべの短い柱。
   門の座標：x＝道の向き（＋が山の側）、z＝道の横、y＝道の高さから。KGZ：g 切り通しの番号（kpGrid().GT）、z0 塔の面までの半分の幅、sp アーチの付け根、cr アーチのいちばん高い所、dk 渡り廊下の床 */
const KGZ={g:2,z0:10.95,sp:10.5,cr:17.8,dk:19.6};
HSDEF.kelg=[[22,66,8.4],[5.4,5.4,2.6],[1.6,1.6,.9]];HSMAT.kelg=HSMAT.kelh;
HSTY.kelg=(K,sp,i)=>HSTY.kelh(K,sp,100+i);
function kgPart(i,K,h){const{q,R,D}=K,{bx,cs,drip,eye,door,drum,dome,shell,lid,vent,tank,pipe,run,rail,mast,life,RU,DK,IN,ST,S2,CN}=h,Z=KGZ;
  const ring=(x,z,r,y,t,c)=>{if(q<2)K.cyl(x,z,r,r,y,y+t,18,c||RU[0]);};
  if(i===1){/* 小さな丸屋根の塔 */const r=2.2;drum(0,0,r,0,6.6,{n:9});ring(0,0,r+.12,3.2,.2);dome(0,6.55,0,r,1.9,{cap:.2});for(const a of[0,1.57,3.14,-1.57]){eye(cs(0,0,r,a),0,4.3,a%3.14?'s':'r');}pipe(cs(0,0,r,.8),0,0,6,.1);return;}
  if(i===2){/* 道しるべの短い柱 */K.cyl(0,0,.62,.5,-1,1.7,10,1,1);if(q<2){K.cyl(0,0,.66,.66,1.55,1.75,10,RU[0]);K.dome(0,1.72,0,.6,.5,.6,1,1);if(!q){K.cyl(0,0,.72,.68,-1,.2,10,'#a39a86');K.cyl(0,0,.6,.6,.85,.95,10,DK,0,{open:1});}}return;}
  // ---- 門 ----
  const z0=Z.z0,X=3.5;
  for(const g of[1,-1]){const zz=(a,b)=>g>0?[a,b]:[-b,-a],[a0,a1]=zz(z0,z0+10.4),cz=g*(z0+5.2),rs=g>0?3:2,far=g>0?2:3;
    // 足もとの四角い塊と、その上の丸い塔
    const b=bx(-5.4,5.4,a0,a1,-1.2,11);shell(b);lid(b,RU[0]);if(q<2){const S=K.side(b,rs);for(const u of[-4.9,4.9])K.slab(S,u-.5,-1,u+.5,11.2,-.1,.34,.96,1);/* 角の柱 */K.slab(S,-5.4,6.4,5.4,6.75,-.1,.3,RU[1],0);}
    {const S=K.side(b,rs),u=g>0?-1.9:1.9;if(q<2){K.slab(S,u-1.15,0,u+1.15,2.9,0,.2,CN,0);door({...S,P:(a,y,o)=>S.P(a,y,.12+(o||0)*.7)},u);}for(const[a,y,k]of[[-3,3.6,'s'],[0,3.8,'r'],[3,3.6,'s'],[-2.4,7.9,'r'],[0,8,'b'],[2.4,7.9,'r']])eye(S,a,y,k);for(const s of[0,1]){eye(K.side(b,s),-2.6,8,'r');eye(K.side(b,s),2.4,7.8,'s');}}
    const r=4.55,y0=11,y1=22;drum(0,cz,r,y0,y1,{n:18});for(const y of[14.6,18.4])ring(0,cz,r+.14,y,.24);dome(0,y1-.05,cz,r,4,{cap:.42,rc:RU[1]});
    for(const[a,y,k]of[[0,12.4,'r'],[.75,15.6,'s'],[-.75,15.6,'s'],[0,16,'r'],[3.14,12.4,'r'],[2.4,15.6,'s'],[3.88,15.6,'s'],[3.14,16,'r'],[.4,19.6,'s'],[-.4,19.6,'s'],[2.75,19.6,'s'],[3.55,19.6,'s'],[g*1.57,15.8,'r'],[g*1.57,19.4,'s']])eye(cs(0,cz,r,a),0,y,k);
    {const S=cs(0,cz,r,-g*1.57);if(q<2){K.slab(S,-.95,Z.dk,.95,Z.dk+2.35,-.4,.2,CN,0);K.on(S,-.62,Z.dk+.1,.62,Z.dk+2.05,.24,RU[0],10);}}
    pipe(cs(0,cz,r,g*.95),0,y0,21,.14);pipe(cs(0,cz,r,Math.PI-g*.95),0,y0,17,.11);if(q<2){const S=cs(0,cz,r,Math.PI-g*.5);K.ladder(S,0,y0,y1-.6,RU[1]);}
    tank(-3.9,11.05,g*(z0+9.2),.75,1.3);vent(3.9,11.05,g*(z0+9),1.5,.26);mast(3.6,11.1,g*(z0+1.3),6);
    // 盛り土の上へ続く、かまぼこ屋根の番所と、ふちの低い壁
    const[c0,c1]=zz(z0+10.2,z0+19.6),c=bx(-3.1,3.1,c0,c1,-2,11.6);K.mass(c,1,1,false);K.vault({...c},2.6,1,1,.95,1,1);if(q<2)for(const e of[z0+12.2,z0+15.6,z0+19.5]){const n=q?4:9,V=k=>{const t=k/n*Math.PI;return[Math.cos(t)*3.16,11.55+Math.sin(t)*2.66,g*e];};for(let k=0;k<n;k++)K.beam(V(k),V(k+1),.16,e>z0+19?RU[0]:ST);}for(const s of[0,1])for(const u of[-2.6,.2,2.8])eye(K.side(c,s),u,9.7,u===.2?'b':'r');eye(K.side(c,far),0,11.2,'r');
    const[d0,d1]=zz(z0+19.5,z0+22.2);{const w=bx(-.8,.8,d0,d1,-2,11.2);K.mass(w,.98,1,.9,1);if(q<2)K.box(-1,11.15,d0,1,11.4,d1,RU[1]);}
    // 開いた鋼の扉：道の村の側で、壁にそわせてある
    {const zi=g*10.35,zo=g*10.8,x0=-5.7,x1=-16,F=t=>9.6+5.6*Math.sin(t*1.5708),N=q?4:9,P=(t,z)=>[x0+(x1-x0)*t,F(t),z],c=RU[0];const rf=[(x0+x1)/2,5,(zi+zo)/2];
      for(const z of[zi,zo])K.poly([[x0,-1,z],[x1,-1,z],...Array.from({length:N+1},(_,k)=>P(1-k/N,z))],c,0,rf);for(let k=0;k<N;k++)K.poly([P(k/N,zi),P((k+1)/N,zi),P((k+1)/N,zo),P(k/N,zo)],RU[1],0,[rf[0],-90,rf[2]]);for(const x of[x0,x1])K.poly([[x,-1,zi],[x,-1,zo],[x,x===x0?9.6:15.2,zo],[x,x===x0?9.6:15.2,zi]],RU[1],0,rf);
      if(q<2){const zf=zi-g*.12,B=(xa,ya,xb,yb,cc)=>K.box(Math.min(xa,xb),ya,Math.min(zf,zi),Math.max(xa,xb),yb,Math.max(zf,zi),cc);for(const y of[.4,3.3,6.2,9])B(x0,y,x1,y+.42,RU[1]);for(let k=0;k<=5;k++){const x=x0+(x1-x0)*k/5;B(x-.17,-1,x+.17,F(k/5)-.25,k%5?RU[3]:RU[1]);}
        if(!q){for(let k=0;k<5;k++)for(const y of[.75,3.65,6.55]){const x=x0+(x1-x0)*(k+.12)/5,x2=x0+(x1-x0)*(k+.88)/5;if(R()<.3)B(x,y+.15,x2,y+2.3,[S2,RU[2],'#8d7a66'][k%3]);}for(let k=0;k<3;k++)K.cyl(x0+.25,g*10.6,.32,.32,1+k*3.6,2.1+k*3.6,8,DK);}}}
  }
  // アーチの橋
  const N=q===2?6:14,A=(t,e)=>{const a=t*Math.PI;return[(z0+.1)*Math.cos(a)*(1+(e||0)*.06),Z.sp+(Z.cr-Z.sp)*Math.pow(Math.sin(a),.8)+(e||0)*Math.sin(a)];},rf=[0,Z.dk-1,0];
  for(const s of[1,-1]){const x=s*X;if(!q)for(let k=0;k<N;k++){const a=A(k/N),b=A((k+1)/N);K.poly([[x-s*.14,a[1],a[0]],[x-s*.14,b[1],b[0]],[x-s*.14,Z.dk,b[0]],[x-s*.14,Z.dk,a[0]]],IN,0,rf);}
    for(let k=0;k<N;k++){const a=A(k/N),b=A((k+1)/N),j=q?0:.05,za=a[0]-j,zb=b[0]+j,ym=Math.max(a[1],b[1])+(Z.dk-Math.max(a[1],b[1]))*.52,T=Z.dk-ym>1.6,V=(z,y)=>[x,y,z],col=()=>R()<.05&&!q?[RU[2],0]:[.93+.08*R(),1];if(T){let c=col();K.poly([V(za,a[1]),V(zb,b[1]),V(zb,ym-j),V(za,ym-j)],c[0],c[1],rf);c=col();K.poly([V(za,ym),V(zb,ym),V(zb,Z.dk),V(za,Z.dk)],c[0],c[1],rf);}else{const c=col();K.poly([V(za,a[1]),V(zb,b[1]),V(zb,Z.dk),V(za,Z.dk)],c[0],c[1],rf);}
      if(q<2){/* アーチのふちの鋼 */const e=A(k/N,.62),f=A((k+1)/N,.62),o=x+s*.22,U=(p,xx)=>[xx,p[1],p[0]];K.poly([U(a,o),U(b,o),U(f,o),U(e,o)],RU[k%2],0,rf);K.poly([U(e,o),U(f,o),U(f,x),U(e,x)],RU[1],0,[0,0,0]);K.poly([U(a,o),U(b,o),U(b,x-s*.4),U(a,x-s*.4)],RU[3],0,[0,60,0]);}}
    if(q<2){K.box(Math.min(x,x+s*.3),Z.dk-.28,-z0-.4,Math.max(x,x+s*.3),Z.dk+.05,z0+.4,RU[1]);K.box(Math.min(x,x-s*.32),Z.dk,-z0-.3,Math.max(x,x-s*.32),Z.dk+1.05,z0+.3,.97,1);K.box(Math.min(x+s*.08,x-s*.4),Z.dk+1.03,-z0-.3,Math.max(x+s*.08,x-s*.4),Z.dk+1.17,z0+.3,RU[0]);
      const S={L:z0*2,s:s>0?0:1,b:{x0:-X,x1:X,z0:-z0,z1:z0,y0:0,y1:40,t:0},P:(u,y,o)=>[s*(X+(o||0)),y,s*u]};for(const u of[-7.6,-3.6,3.6,7.6])K.on(S,u-.05,Z.dk+.1,u+.05,Z.dk+1,.02,IN,10);for(const u of[-8.9,8.9])eye(S,u,16.4,'r');if(!q)for(const u of[-9.8,-6.2,-2.4,1.7,5.1,9.6])drip(S,u,Z.dk-.3,1.5,1);}}
  for(let k=0;k<N;k++){const a=A(k/N),b=A((k+1)/N);K.poly([[X,a[1],a[0]],[X,b[1],b[0]],[-X,b[1],b[0]],[-X,a[1],a[0]]],.8,1,[0,60,0]);if(q<2&&k%3===1)for(const x of[-1.6,1.6])K.beam([x,a[1]-.05,a[0]],[x,b[1]-.05,b[0]],.3,ST);if(q<2&&k&&k%2===0)K.beam([-X,a[1]-.06,a[0]],[X,a[1]-.06,a[0]],.34,RU[1]);}
  K.poly([[X,Z.dk,-z0],[X,Z.dk,z0],[-X,Z.dk,z0],[-X,Z.dk,-z0]],.9,1,rf);
  // 橋の真ん中の見張りの丸屋根
  {const r=2.75;drum(0,0,r,Z.dk,Z.dk+2.5,{n:12});dome(0,Z.dk+2.45,0,r,2.5,{cap:.28});for(const a of[0,.62,-.62,3.14,2.52,-2.52])eye(cs(0,0,r,a),0,Z.dk+.85,a===0||a===3.14?'r':'s');mast(-1.2,Z.dk+4,1.2,4);}
  run([[-2.6,Z.dk+.5,z0-.4],[-2.6,Z.dk+.5,2.4]],.13,RU[1]);
}
/* 切り通しの両わきの壁の飾り：白い板の継ぎ目・控えの柱・管・丸窓。kelTownG（js/kel-town.js）から、壁の点の並び P とその使う所 i0〜i1 をもらう */
function kgWall(t,g,sg,P,i0,i1,ln){const{R,obox,near,mul,gh}=t,an=Math.atan2(g.z,g.x),RU=['#6f4636','#5c3b30','#7d5440'],fr=KPZ.cw+.35,at=(s,o)=>ln(s,o*sg);
  for(let i=i0+1;i<i1;i++){const p=P[i],s=(i-12)*2.6,y0=p[1]+1.1,y1=p[2];if(y1-y0<1.6||Math.abs(s)<7||s<-6&&s>-17)continue;const f=at(s,fr+.06);if(i%3===0){obox(f[0],f[1],an,1.15,.7,y0-1,y1+.55,'#eee6d6','#f5f2ea');obox(f[0],f[1],an,1.35,.95,y1+.5,y1+.72,RU[0]);}
    else if(i%3===1&&y1-y0>3.4){near(1);const w=at(s+1.3,fr);obox(w[0],w[1],an,1.5,.3,y0+1.5,y0+3,RU[1]);obox(w[0],w[1],an,1.1,.42,y0+1.7,y0+2.8,'#2b2a29');near(0);}
    near(1);const e=at(s+1.3,fr-.02);if(y1-y0>2.4)obox(e[0],e[1],an,2.6,.26,Math.min(y0+3.6,y1-.6),Math.min(y0+3.84,y1-.36),RU[2]);near(0);}}
/* 門・はしの塔・番小屋・道しるべを置く。家並みと同じ仕組み（hsAdd）。道の高さに合わせる */
function kgPut(c){const g=kpGrid().GT[KGZ.g],TD=TERDRAW,KY=Math.atan2(SKL.A[1],SKL.A[0]),an=Math.atan2(g.z,g.x),W=(s,o)=>{const p=kelW(g.u+g.x*s-g.z*o,0,g.v+g.z*s+g.x*o);return[p[0],p[2]];};TERDRAW=true;const G=(s,o)=>groundH(...W(s,o));
  const w=W(0,0),y=G(0,0);hsAdd(c,'kelg',w[0],y,w[1],KY+an,22,66,8.4*HSH3+.3,y-3,KHC[2],'#8a4a3a',.37,0);
  // 切り通しの、村の側と山の側のはし
  for(const o of[-1,1])for(const s of KGZ.e||(KGZ.e=[-19.5,19.5])){const p=W(s,o*13.6),a=G(s,o*10),b=G(s,o*13.6);hsAdd(c,'kelg',p[0],a,p[1],KY+an,5.4,5.4,2.6*HSH3+.3,Math.min(a,b)-3,KHC[0],'#8a4a3a',.2+o*.1,1);}
  // 山の側の番小屋2軒。戸口は道の方
  for(const[s,o,k,q]of KGZ.H){const p=W(s,o),D=HSDEF.kelh[k];TERDRAW=TD;hsSeat(c,'kelh',p[0],p[1],KY+an+(o>0?-1:1)*Math.PI/2,D[0],D[1],D[2]*HSH3+.3,KHC[q],'#4f7078',.3+q*.13,{fix:k});TERDRAW=true;}
  TERDRAW=TD;const P=g.P;let L=0;const at=KGZ.p||[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=Math.hypot(b[0]-g.u,b[1]-g.v),out=(b[0]-g.u)*g.x+(b[1]-g.v)*g.z>0;L+=l;if(!out||d<27||d>230||L<17)continue;L=0;for(const s of[-1,1]){const x=b[0]-(b[1]-a[1])/l*9.6*s,z=b[1]+(b[0]-a[0])/l*9.6*s,q=kelW(x,0,z);hsSeat(c,'kelg',q[0],q[2],KY,1.6,1.6,.9*HSH3+.3,KHC[1],'#8a4a3a',.5,{fix:2});}}}
KGZ.H=[[36,20.5,0,0],[37,-21,5,2],[49,21.5,4,1]];
// 門と番小屋の場所を、車両が通り抜けないように覚える（occ は2mのます）
function kgOcc(occ){const g=kpGrid().GT[KGZ.g],put=(s0,s1,o0,o1)=>{for(let s=s0;s<=s1;s+=1)for(let o=o0;o<=o1;o+=1)occ.add(Math.floor((g.u+g.x*s-g.z*o)/2)+','+Math.floor((g.v+g.z*s+g.x*o)/2));};for(const e of[1,-1]){const a=[12,31].map(v=>v*e).sort((x,y)=>x-y);put(-5,5,a[0],a[1]);}for(const s of[-19.5,19.5])for(const e of[1,-1])put(s-2,s+2,e*13.6-1.6,e*13.6+1.6);for(const[s,o,k]of KGZ.H){const D=HSDEF.kelh[k];put(s-D[1]/2,s+D[1]/2,o-D[0]/2,o+D[0]/2);}}
