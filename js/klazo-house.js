/* ================= クラーゾの建物と囲い（作者の指示 2026-12-25「イラストのテイストに近づけて」「穴の縁は金網で囲い、落下防止網を張り出させる」「バリケードを外側に設置」） =================
   イラスト（IMG_1223）から拾った形：クリーム色の四角い箱を2〜3段積んだ家／厚い平らな屋根のふち／縦長の暗い窓の列／緑・橙の屋上がところどころ／細い竿と渡した梁。
   harsha-house.js の道具（hzB・hzLip・hzRow など）を使うので、そのあとに読む。正面は +x。
   kza＝住まい、kzt＝高い住まい、kzb＝小さな家、kzm＝鉱山の仕事場、kzg＝水と油の塔のある家
   kzf＝穴のふちの金網、kzn＝穴へ張り出す落下防止の網、kzw＝外側のバリケード */
Object.assign(HSDEF,{
  kza:[[9,9,1],[9.5,11,2],[10,9,2],[11,12,3],[10,10,3],[12,14,2],[9,13,2],[11,9,1],[12,11,3],[10,15,3],[9,8,2],[12,13,1]],
  kzt:[[10,10,4],[11,12,5],[10,9,6],[12,14,4],[11,11,7],[9,9,5],[12,10,4],[10,13,5]],
  kzb:[[6,6,1],[7,6,1],[6,7,2],[7,8,1],[5.5,5,1],[7.5,7,2],[6,8,2],[5,6,1]],
  kzm:[[11,13,1],[12,15,2],[11,11,2],[13,14,1],[10,14,2],[12,12,1]],
  kzg:[[10,11,2],[11,12,1],[9,10,3],[12,13,2]],
  kzf:[[.4,8,1],[.4,8,1],[.4,8,1]],
  kzn:[[7.5,8,1],[7.5,8,1]],
  kzw:[[4,7,2],[4,7,2],[4,7,2],[4,7,2],[4,7,2],[4,7,2],[4,7,2],[4,7,2],[4,7,2],[4,7,2]]});
const KZK={IR:'#6a5c50',DK:'#3a322c',RU:'#9a5a3a',R2:'#b8754c',WD:'#8a6c4c',CR:'#f2e8d2',TK:['#a87e58','#b88c64','#8e6a4c','#c49a70'],GN:['#7f9a4e','#93a850','#6c8a48']};
// 箱：屋根は差し色（家ごとに 砂色・緑・橙）
function kzBx(K,x0,x1,z0,z1,y0,y1,n){return hzB(K,x0,x1,z0,z1,y0,y1,1,1,{n,tp:1,tpm:2});}
// 箱を積む。上の段は横へずれて、少し張り出したり引っこんだりする（絵の、積み木のような重なり）
function kzStack(K,sp,tall){const R=K.R,[d,w,n]=sp,h=HSH3,B=[];let f=0,y=0,x0=-d/2,x1=d/2,z0=-w/2,z1=w/2;while(f<n){const k=Math.min(n-f,f===0&&n>3?2:1+(R()<(tall?.55:.2)?1:0)),y1=y+k*h+(f?0:.3);
    if(f===0&&n>1&&w>9&&R()<.65){/* 一階は、高さの違う2つの箱を並べる */const s=R()<.5?1:-1,m=(R()-.5)*w*.24,a=kzBx(K,x0,x1,s>0?z0:m,s>0?m:z1,y,y1,k),b=kzBx(K,x0+d*.1*R(),x1-d*(.08+.16*R()),s>0?m-.1:z0,s>0?z1:m+.1,y,y1-.75-R()*.5,k);B.push(a);B.W=b;if(R()<.5){z0=a.z0;z1=a.z1+(s>0?1.2:0);z0-=s>0?0:1.2;}}
    else B.push(kzBx(K,x0,x1,z0,z1,y,y1,k));y=y1;f+=k;const r=R();
    if(r<.3){const e=(x1-x0)*(.2+R()*.2);if(R()<.7)x1-=e;else x0+=e;}else if(r<.6){const e=(z1-z0)*(.2+R()*.25);if(R()<.5)z0+=e;else z1-=e;}else if(r<.8){x1+=.9;x0+=1.4;z0+=.5;z1-=.5;}else{x0+=.7;x1-=.7;z0+=.7;z1-=.7;}
    if(x1-x0<4.2){x0=-d*.26;x1=d*.26;}if(z1-z0<4.2){z0=-w*.27;z1=w*.27;}}return B;}
function kzWin(K,b,o){for(let s=0;s<4;s++){const S=K.side(b,s),L=S.L/2;if(L<1.4)continue;for(let k=0;k<b.n;k++){const y=b.y0+k*HSH3,r=K.R();if(s===0&&b.y0+k<.5&&!(o&&o.all))continue;if(r<.08)continue;
      if(r<.62)hzRow(K,S,y+.55,-L+.35,L-.35,1.7,.7,1.9,{});else if(r<.85)hzRow(K,S,y+.5,-L+.4,L-.4,1.35,.5,2.0,{k:'slit',far:3});else hzRow(K,S,y+.9,-L+.6,L-.6,2.7,1.4,1.2,{});
      if(K.q<2&&s<1&&b.y0+k>.5&&K.R()<.4)K.balc(S,0,y+.1,Math.min(2*L-.6,3+K.D()*3),1.3,'#b9a582',{solid:K.D()<.6});}}
  hzLip(K,b,.45,[1.1,1.09,1.06]);if(K.q<2)for(const s of[0,2])if(K.R()<.5){const S=K.side(b,s);K.slab(S,-S.L*.5-.1,b.y0+.05,-S.L*.5+.5,b.y1-.4,0,.35,[1.06,1.05,1.02],1,K.q>0);K.slab(S,S.L*.5-.5,b.y0+.05,S.L*.5+.1,b.y1-.4,0,.35,[1.06,1.05,1.02],1,K.q>0);}}
function kzTop(K,b){const D=K.D,r=D(),y=b.y1,W=b.x1-b.x0,L=b.z1-b.z0,x=(b.x0+b.x1)/2+(D()-.5)*W*.3,z=(b.z0+b.z1)/2+(D()-.5)*L*.3;if(W<3||L<3)return;
  if(r<.24){const c={x0:x-1.2,x1:x+1.2,z0:z-1.2,z1:z+1.2,y0:y,y1:y+2.3,t:0,n:1};K.box(c.x0,y,c.z0,c.x1,c.y1,c.z1,1,1);K.box(c.x0-.2,c.y1,c.z0-.2,c.x1+.2,c.y1+.22,c.z1+.2,1.08,1);K.on(K.side(c,0),-.5,y+.1,.5,y+1.9,.04,KZK.DK,10);}
  else if(r<.42)K.tank(x,y,z,1.3,KZK.TK[(D()*4)|0]);
  else if(r<.5){if(K.q<2){K.box(x-1.3,y,z-.7,x+1.3,y+.45,z+.7,'#a8906a');for(let i=0;i<4;i++)K.bush(x-.95+i*.63,y+.4,z+(i%2-.5)*.4,.42+(i%3)*.1,KZK.GN[i%3]);}else K.box(x-1.2,y,z-1.2,x+1.2,y+.7,z+1.2,KZK.GN[0]);}
  else if(r<.7){if(K.q<2){K.crate(x,y,z,1);K.crate(x+1,y,z+.3,.8,'#a08258');K.barrel(x-.9,y,z+.6,.9,'#8a7a68');}}
  else if(r<.88)K.line(x,y,Math.max(b.z0+.6,z-2),Math.min(b.z1-.6,z+2),['#f0e4cc','#d98a52','#8fa8a4','#e0c070']);
  else if(K.q<2){K.box(x-.7,y,z-.9,x+.7,y+.8,z+.9,'#b4aa98');K.beam([x,y+.8,z],[x,y+1.7,z],.3,'#7a7064');}}
// 屋上の細い竿（絵の、家並みの上に立つ線）
const kzPole=(K,b,h)=>{const x=b.x0+.6,z=K.D()<.5?b.z0+.6:b.z1-.6;K.beam([x,b.y1-.2,z],[x,b.y1+h,z],.2,KZK.IR);if(K.q<2){K.beam([x,b.y1+h*.8,z-1],[x,b.y1+h*.8,z+1],.1,KZK.IR);K.beam([x,b.y1+h*.6,z-.6],[x,b.y1+h*.6,z+.6],.1,KZK.IR);}};
function kzHome(K,sp,tall){const R=K.R,n=sp[2],B=kzStack(K,sp,tall),M=B[0],T=B[B.length-1],S=K.side(M,0),L=S.L/2,r=R(),du=(R()-.5)*L*.8;
  if(r<.4){const w=L*.95,u=du>0?-L*.42:L*.42;K.on(S,u-w/2,.2,u+w/2,2.5,.04,KZK.DK,10);if(K.q<2){K.slab(S,u-w/2,.1,u+w/2,.85,.05,.75,KZK.WD,0);if(!K.q)for(let e=0;e<5;e++){const p=S.P(u-w/2+.5+e*(w-1)/4,.85,.4);K.dome(p[0],p[1],p[2],.2,.2,.2,['#d98a42','#8aa84a','#c86a50','#dcc27a'][e%4],0);}}K.awn(S,u,2.95,w+.5,1.9,{post:R()<.4,dr:.5});K.door(S,-u*1.35,1.15,2.15,{fc:'#a08c6c'});}
  else if(r<.62){hzArc(K,S,.1,-L+.2,L-.2,2.5,1.5,[1.08,1.07,1.04],1);K.door(S,du,1.25,2.15,{fc:'#a08c6c'});}
  else{K.door(S,du,1.25,2.15,{fc:'#a08c6c'});hzRow(K,S,.6,-L+.4,L-.4,1.7,.7,1.8,{sk:u=>Math.abs(u-du)<1.4});if(R()<.5)K.awn(S,du,2.9,2.6,1.4,{});}
  for(const b of B)kzWin(K,b);if(B.W)kzWin(K,B.W);for(let i=0;i+1<B.length;i++)hzTer(K,B[i],B[i+1]);kzTop(K,T);if(B.W&&R()<.6)kzTop(K,B.W);
  // 横に渡した梁と、外の階段・配管
  if(R()<.45)for(let i=0;i<(K.q?1:2);i++)K.beam([T.x1+1.2,T.y1-.7,T.z0+1+i*2],[T.x0-1,T.y1-.7,T.z0+1+i*2],.26,KZK.WD);if(n>1&&R()<.45){const Q=K.side(M,2+((R()*2)|0));K.stair(Q,-Q.L*.38,Q.L*.34,0,M.y1,1.1,1.04,1);}if(R()<.45)K.pipe(K.side(M,3),L*.2,.3,M.y1+1.6,.13,KZK.IR,{cap:1});if(R()<.35)K.ladder(K.side(T,1),0,T.y0,T.y1);if(R()<(tall?.6:.25))kzPole(K,T,4+R()*6);return B;}
HSTY.kza=(K,sp)=>{kzHome(K,sp,0);};
HSTY.kzt=(K,sp)=>{const B=kzHome(K,sp,1),R=K.R;for(let k=0;k<3;k++){const b=B[(R()*B.length)|0],Q=K.side(b,(R()*4)|0),w=2+R()*1.6,u=(R()-.5)*(Q.L-w-.6),y=b.y0+(b.y0?.4:3.4);if(y+2.3>b.y1||Q.L<w+1)continue;/* 壁から出た箱の部屋 */K.slab(Q,u-w/2,y,u+w/2,y+2.3,0,1.2,[1.07,1.06,1.03],1);K.win({...Q,P:(a,v,e)=>Q.P(a,v,(e||0)+1.2)},u,y+.5,.7,1.4,{fc:'#a89474'});if(!K.q)for(const g of[-1,1])K.beam(Q.P(u+g*(w/2-.2),y,1),Q.P(u+g*(w/2-.2),y-1,0),.12,KZK.WD);}};
HSTY.kzb=(K,sp)=>{const R=K.R,[d,w,n]=sp,B=kzStack(K,sp,0),M=B[0],T=B[B.length-1],S=K.side(M,0);K.door(S,0,1.15,2.1,{fc:'#a08c6c'});if(R()<.55)K.awn(S,0,2.85,w*.6,1.5,{post:R()<.4,dr:.5});for(const b of B)kzWin(K,b);if(B.W)kzWin(K,B.W);kzTop(K,T);if(R()<.3)K.patch(K.side(M,2),0,.7,2.2,1.5,'#b08058');if(R()<.3)K.pipe(K.side(M,3),0,.3,M.y1+1,.12,KZK.IR,{cap:1});if(R()<.25)kzPole(K,T,3+R()*4);};
// 鉱山の仕事場：白い壁の作業場に、赤さびの屋根・巻き上げのやぐら・立てたタンク
HSTY.kzm=(K,sp,i)=>{const R=K.R,[d,w,n]=sp,h=n*HSH3+1.2,m=w*(.5+.1*R()),b=hzB(K,-d/2,d/2,-w/2,-w/2+m,0,h,1,1,{n}),a=hzB(K,-d/2,d*.2,-w/2+m,w/2,0,HSH3+.3,1,1,{n:1,tp:1,tpm:2}),S=K.side(b,0),L=S.L/2;K.shed(b,1.5,.5,i%2?KZK.RU:KZK.R2,0,1,1);K.on(S,-L+.6,.1,L-.6,3.4,.05,KZK.DK,10);K.slab(S,-L+.2,3.4,L-.2,3.75,0,.3,KZK.WD,0);K.slab(S,-L+.2,0,-L+.6,3.4,0,.3,KZK.WD,0);K.slab(S,L-.6,0,L-.2,3.4,0,.3,KZK.WD,0);
  if(K.q<2){K.beam(S.P(0,3.2,-1),S.P(0,3.2,3),.3,KZK.IR);K.beam(S.P(0,3.1,2.8),S.P(0,1.2,2.8),.07,KZK.DK);K.box(...S.P(-.6,.5,2.2),...S.P(.6,1.2,3.4),'#8a6a4c',0);}for(const s of[1,3])hzRow(K,K.side(b,s),h-1.9,-K.side(b,s).L/2+.5,K.side(b,s).L/2-.5,1.8,1,1.1,{});kzWin(K,a,{all:1});
  const x=d*.36,z=w/2-m*.0-(w-m)/2;for(let k=0;k<2;k++){const zz=z+(k?1:-1)*(w-m)*.24,H=h+1+k*1.8,r=Math.min(1.35,(w-m)*.21),c=KZK.TK[(i+k)%4];K.cyl(x,zz,r,r,-1,H,12,c,0);K.dome(x,H,zz,r,r*.5,r,c,0);if(K.q<2)for(const e of[.25,.6,.92])K.cyl(x,zz,r+.08,r+.08,H*e,H*e+.22,12,KZK.IR,0,{open:1});}
  if(i%3===0){/* 巻き上げのやぐら */const H=h+7,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.beam([cx+p*2.6,h,cz+q*2],[cx+p*.8,H,cz+q*.7],.32,KZK.IR);if(K.q<2){for(const e of[.35,.7]){const k=1-e*.69;for(const g of[-1,1]){K.beam([cx-2.6*k,h+7*e,cz+g*2*k],[cx+2.6*k,h+7*e,cz+g*2*k],.18,KZK.IR);K.beam([cx+g*2.6*k,h+7*e,cz-2*k],[cx+g*2.6*k,h+7*e,cz+2*k],.18,KZK.IR);}}const n=K.q?6:12;for(let e=0;e<n;e++){const p=a=>[cx+Math.cos(a)*1.3,H+.6+Math.sin(a)*1.3,cz];K.beam(p(e/n*6.283),p((e+1)/n*6.283),.2,KZK.RU);if(e%3===0)K.beam([cx,H+.6,cz],p(e/n*6.283),.1,KZK.RU);}K.beam([cx+1.3,H+.6,cz],[d/2+3,1,cz],.08,KZK.DK);}}
  if(!K.q){K.barrel(d/2+.8,0,b.z0+1,1,KZK.TK[1]);K.crate(d/2+.9,0,a.z1-1,.9);K.box(d/2+.3,0,z-1,d/2+1.4,.6,z+1,'#8a7260');}};
// 水と油の塔のある家
HSTY.kzg=(K,sp,i)=>{const R=K.R,B=kzHome(K,sp,0),T=B[B.length-1],x=(T.x0+T.x1)/2,z=(T.z0+T.z1)/2,y=T.y1,h=4+i,r=Math.min(T.x1-T.x0,T.z1-T.z0)*.3;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.beam([x+a*r,y,z+b*r],[x+a*r*.8,y+h,z+b*r*.8],.24,KZK.IR);if(K.q<2)for(const g of[-1,1]){K.beam([x-r,y+.3,z+g*r],[x+r*.8,y+h,z+g*r*.8],.13,KZK.IR);K.beam([x+g*r,y+.3,z-r],[x+g*r*.8,y+h,z+r*.8],.13,KZK.IR);}const c=KZK.TK[i%4];K.cyl(x,z,r*1.25,r*1.25,y+h,y+h+2.8,12,c,0);K.cyl(x,z,r*1.35,.1,y+h+2.8,y+h+3.9,12,KZK.RU,0);if(K.q<2)for(const e of[.3,1.4,2.4])K.cyl(x,z,r*1.3,r*1.3,y+h+e,y+h+e+.15,12,KZK.IR,0,{open:1});};
// ---- 穴のふちの金網（横 8m、高さ 2.6m。菱形の針金・鉄の柱・内へ曲げた忍び返し）。+x が穴の側 ----
HSTY.kzf=(K,sp,i)=>{const z=4,h=2.6,q=K.q,c='#8d8a80';for(const g of q===2?[0]:[-1,0,1]){const a=g*z;K.beam([0,-1,a],[0,h,a],.16,KZK.IR);if(q<2)K.beam([0,h,a],[-.5,h+.55,a],.12,KZK.IR);if(!q)K.box(-.25,-.6,a-.25,.25,.14,a+.25,'#b3a68e');}for(const y of q===2?[h]:[.15,h*.52,h])K.beam([0,y,-z],[0,y,z],q===2?.12:.08,KZK.IR);if(q>1)return;
  const n=q?8:20,s=2*z/n,w=q?.05:.028;/* 針金：表と裏から見えるよう2枚 */for(let k=-Math.ceil(h/s);k<n;k++)for(const d of[1,-1]){let u0=-z+k*s,va=0,u1=u0+h,vb=h;if(u0<-z){va=-z-u0;u0=-z;}if(u1>z){vb-=u1-z;u1=z;}if(u1-u0<.1)continue;const P=(u,v)=>[.02,v+.12,d*u];for(const r of q?[5]:[5,-5])K.poly([P(u0,va-w),P(u1,vb-w),P(u1,vb+w),P(u0,va+w)],c,0,[r,1,0]);}
  if(!q){for(const y of[h+.25,h+.5])K.beam([-(y-h)*.9,y,-z],[-(y-h)*.9,y,z],.04,'#6a6258');if(i===1){K.box(.04,1.1,-1.2,.1,1.9,.2,'#d9a63c');K.box(.1,1.35,-1,.12,1.65,0,KZK.DK);}if(i===2)K.patch({L:8,b:{x0:-.1,x1:.05,z0:-4,z1:4},P:(u,v,o)=>[.05+(o||0),v,u]},1.8,.2,1.8,1.6,'#b08058');}};
// ---- 落下防止の網（ふちから穴へ 7m 張り出す）。+x が穴の側、y=0 がふちの地面 ----
HSTY.kzn=(K,sp,i)=>{const z=4,q=K.q,X0=-.6,X1=7,Y=x=>-.9+(x-X0)*.2,sg=(x,u)=>-.75*Math.sin(Math.PI*clamp((x-X0)/(X1-X0),0,1))*(1-Math.pow(u/z,2)),c='#e6d9b4';for(const g of q===2?[0]:[-1,1]){const a=g*(z-.1);K.beam([X0-1.4,Y(X0)-.1,a],[X1,Y(X1),a],.24,KZK.IR);K.beam([X0-.6,Y(X0)-4.2,a],[X1*.62,Y(X1*.62),a],.18,KZK.IR);}K.beam([X1,Y(X1),-z],[X1,Y(X1),z],.16,KZK.IR);
  if(q===2){for(const r of[-9,9])K.poly([[X0,Y(X0),-z],[X1,Y(X1),-z],[X1,Y(X1),z],[X0,Y(X0),z]],'#c8b48c',0,[3,r,0]);return;}
  const nx=q?4:9,nz=q?4:9,sx=q?2:4,w=q?.075:.045,P=(x,u)=>[x,Y(x)+sg(x,u),u];for(let k=0;k<=nz;k++){const u=-z+2*z*k/nz;for(let s=0;s<sx;s++){const a=X0+(X1-X0)*s/sx,b=X0+(X1-X0)*(s+1)/sx;K.beam(P(a,u),P(b,u),w*1.6,c);}}for(let k=1;k<nx;k++){const x=X0+(X1-X0)*k/nx;for(let s=0;s<sx;s++)K.beam(P(x,-z+2*z*s/sx),P(x,-z+2*z*(s+1)/sx),w*1.6,c);}
  if(!q&&i){/* 網に引っかかった石と布 */K.box(2.2,Y(2.5)-.55,.4,2.9,Y(2.5)-.05,1,'#b0784e');K.box(3.4,Y(3.6)-.6,-1.2,4,Y(3.6)-.2,-.7,'#c08a5c');}};
// ---- バリケード（横 7m）。街と同じクリーム色と赤さびの、寄せ集めの板・箱・鉱車・管。+x が外 ----
HSTY.kzw=(K,sp,i)=>{const R=K.R,q=K.q,z=3.55,B=K.box,CR=['#e6d8b8','#d8c8a4','#cdb890','#efe3c8'],RS=['#a8643e','#8e5236','#b87a50','#76503c'],pk=A=>A[(R()*A.length)|0];
  B(-1.5,-2.5,-z,1.5,.5,z,'#b98a62');if(q<2)B(-1.2,.5,-z,1.2,.95,z,'#a87c58');
  const plates=(x,h0,h1,A,t)=>{let u=-z;while(u<z-.2){const e=Math.min(z,u+(q===2?2.4:.9+R()*1.5)),h=h0+R()*(h1-h0),c=pk(A);B(x-t,.2,u,x+t,h,e-.04,c);if(!q)for(let a=u+.2;a<e-.15;a+=.34)B(x+t,.3,a,x+t+.06,h-.05,a+.1,hsC(c).map(v=>v*.8));u=e;}},stay=()=>{if(q<2)for(const a of[-2.4,0,2.4])K.beam([-.1,4.2,a],[-2.4,-.4,a],.22,KZK.WD);},spike=(x,y)=>{if(q<2)for(let a=-z+.5;a<z;a+=q?2:1)K.beam([x,y-.6,a],[x+1.3,y+.9+R()*.4,a+(R()-.5)*.5],.15,KZK.IR);},wire=(x,y)=>{if(q)return;for(let k=0;k<14;k++){const p=a=>[x+Math.cos(a)*.34,y+Math.sin(a)*.34,-z+a/6.283*.5];for(let e=0;e<5;e++)K.beam(p((k+e/5)*6.283),p((k+(e+1)/5)*6.283),.035,'#8a8478');}};
  if(i===0){plates(.2,3.8,5.6,CR.concat(RS[0]),.09);stay();if(q<2)for(const y of[1.6,3.4])K.beam([.36,y,-z],[.36,y,z],.2,KZK.IR);wire(.2,5.7);}
  else if(i===1){/* 積んだ箱と鉱車 */for(const[a,b,y,h,c]of[[-z,-.1,.5,2.6,0],[0,z,.5,2.6,1],[-z+1,z-1.4,3.1,2.3,2]]){B(-1.1,y,a,1.1,y+h,b-.05,c===1?RS[2]:CR[c]);if(!q)for(let e=a+.35;e<b-.2;e+=.5)B(1.1,y+.15,e,1.17,y+h-.15,e+.16,c===1?RS[1]:'#bfac86');if(q<2)for(const e of[.02,h-.2])B(-1.16,y+e,a,1.16,y+e+.18,b-.05,KZK.IR);}spike(1,1.6);}
  else if(i===2){/* 杭を並べた柵 */const n=q===2?5:q?8:15;for(let k=0;k<n;k++){const a=-z+(k+.5)*2*z/n,h=4+R()*1.5,w=2*z/n*.46;K.cyl(.1,a,w,w*.9,0,h,6,k%4?KZK.WD:'#a08258',0);if(q<2)K.cyl(.1,a,w*.9,.03,h,h+.7,6,'#c8a878',0);}for(const y of[1.4,3.2])K.beam([.7,y,-z],[.7,y,z],.24,KZK.IR);stay();}
  else if(i===3){/* 寝かせたタンクと管 */const n=q===2?6:q?8:14,r=1.7,y=2.1,c=RS[2],P=(e,u,f)=>[Math.cos(e/n*6.283)*r*(f||1),y+Math.sin(e/n*6.283)*r*(f||1),u];for(let e=0;e<n;e++)K.poly([P(e,-z+.3),P(e+1,-z+.3),P(e+1,z-.3),P(e,z-.3)],e%4?c:RS[0],0,[0,y,0]);for(const g of[-1,1])K.poly(Array.from({length:n},(_,e)=>P(e,g*(z-.3))),'#c89a70',0,[0,y,0]);if(q<2)for(const u of[-2,0,2])for(let e=0;e<n;e++)K.poly([P(e,u,1.05),P(e+1,u,1.05),P(e+1,u+.25,1.05),P(e,u+.25,1.05)],KZK.IR,0,[0,y,u]);for(const x of[-.7,.5])B(x,3.7,-z,x+.5,4.2,z,'#d8c8a4');wire(0,4.6);spike(1.2,1.4);}
  else if(i===4){/* 土のうと見張りの板 */for(let r=0;r<(q===2?1:4);r++){if(q){B(-1.2+r*.1,.5+r*.6,-z,1.3-r*.15,.5+(q===2?2.6:r*.6+.6),z,r%2?'#cbb68c':'#b9a278');continue;}for(let k=0;k<7-(r&1);k++)for(const x of[-.5,.6])K.dome(x-r*.02,.5+r*.55-.05,-z+.55+(k+(r&1)*.5),.62,.66,.56,(k+r)%3?'#cbb68c':'#b9a278',0);}plates(-.9,3.8,5,CR,.08);if(q<2)B(-1.8,2.4,-z,-1,2.55,z,KZK.WD);}
  else if(i===5){/* 鉄骨のばつ印 */for(const a of q===2?[0]:[-2.3,0,2.3]){K.beam([1.4,.1,a-1.4],[-.6,3.8,a+1.4],.34,RS[1]);K.beam([1.4,.1,a+1.4],[-.6,3.8,a-1.4],.34,RS[0]);if(q<2)K.beam([-1,.2,a],[1.6,3.6,a],.3,KZK.IR);}plates(-.7,3.2,4.8,RS.concat(CR),.08);wire(.5,3.6);}
  else if(i===6){/* 見張り台 */plates(.2,3.4,4.4,CR,.1);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.beam([a*1.3-.6,0,b*1.4],[a*1.1-.6,6.2,b*1.2],.24,KZK.WD);B(-2.1,6.1,-1.6,.9,6.3,1.6,'#a08258');B(.7,6.3,-1.6,.85,7.4,1.6,CR[1]);B(-2,6.3,-1.6,.8,7.4,-1.45,RS[2]);B(-2,6.3,1.45,.8,7.4,1.6,CR[0]);if(q<2)for(const b of[-1.4,1.4])for(const x of[-1.9,.7])K.beam([x,6.3,b],[x,8.7,b],.14,KZK.WD);K.poly([[1.2,8.6,-1.9],[1.2,8.6,1.9],[-2.4,9.1,1.9],[-2.4,9.1,-1.9]],1,2,[-.6,5,0]);if(!q)for(let y=.6;y<6;y+=.45)K.beam([-1.85,y,-.35],[-1.85,y,.35],.08,KZK.WD);}
  else if(i===7){/* 白い壁の板（家の壁の使い回し）と控え */for(const[a,b,h]of[[-z,-1.2,4.8],[-1.1,1.5,4],[1.6,z,5.2]]){B(-.25,.3,a,.25,h,b,CR[(h*3|0)%4]);if(q<2){B(-.35,h,a-.05,.35,h+.3,b+.05,'#f4ead4');K.poly([[.27,h-2.4,(a+b)/2-.35],[.27,h-2.4,(a+b)/2+.35],[.27,h-.8,(a+b)/2+.35],[.27,h-.8,(a+b)/2-.35]],KZK.DK,0,[0,h-1.5,0]);}}stay();spike(.6,1.5);}
  else if(i===8){/* 鉱車を並べ、上に板 */for(const a of[-1.9,1.7]){B(-1,.9,a-1.4,1,2.5,a+1.4,RS[a>0?0:2]);if(q<2){B(-1.15,2.4,a-1.5,1.15,2.6,a+1.5,KZK.IR);K.dome(0,2.5,a,.9,.8,1.2,'#c08a5c',0);for(const x of[-1.05,1.05])for(const b of[-.8,.8])K.beam([x-.1,.75,a+b],[x+.1,.75,a+b],.7,KZK.DK);}}plates(-1.3,3.6,5.2,CR.concat(RS[2]),.09);}
  else{/* 太い管を重ねる */const n=q===2?5:q?6:10;for(const[x,y,c]of[[.7,1.2,RS[0]],[-.8,1.2,CR[2]],[0,2.5,CR[1]],[.1,3.8,RS[2]]])for(let e=0;e<n;e++){const P=(k,u)=>[x+Math.cos(k/n*6.283)*.74,y+Math.sin(k/n*6.283)*.74,u];K.poly([P(e,-z),P(e+1,-z),P(e+1,z),P(e,z)],c,0,[x,y,0]);}if(q<2)for(const a of[-2.6,0,2.6]){K.beam([1.7,0,a],[1.1,4.8,a],.22,KZK.IR);K.beam([-1.7,0,a],[-1.1,4.8,a],.22,KZK.IR);}wire(0,4.9);}};
for(const k of['kza','kzt','kzb','kzm','kzg'])HSNR[k]=1.8;HSNR.kzf=2.2;HSNR.kzn=2;HSNR.kzw=1.6;HSFR.kzf=950;HSFR.kzn=1500;for(const k of['kza','kzt','kzb','kzm','kzg'])HSTEP[k]=1;
