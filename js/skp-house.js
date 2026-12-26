/* ================= 南の検問所の住宅（作者の指示 2026-12-26「住宅もディティールアップしてください」） =================
   白い漆喰の小さな家を、暮らしの跡が読める形にする。house.js・harsha-house.js のあとに読む。正面は +x。
   形の言葉：外へふくらむ腰壁／深いアーチの戸口／木の格子の出窓／はがれた漆喰の下の日干しれんが（壁の素材 3 が描く。形では置かない＝丸い貼り絵に見えたため）／壁から突き出た丸太の梁と雨どい、その下の雨だれ
   ／角の立った手すり壁／屋上へ上る外の階段／風を取る塔／屋上の日よけ・干し物・水槽・甕／大門から流れてきた古い機械の部品（室外機・管・日よけ板・皿の形の受信機）
   細かさ：q=0 近く（全部）、1 中くらい（形と窓と大きな物）、2 遠く（かたまりと屋根）。ほかの絵の街の家（skp・skf）は変えない。 */
HSDEF.skh=[[7,8,1],[8,10,2],[6,7,1],[7,7,2],[9,9,2],[6,6,3],[8,8,1],[8,11,1],[7,9,2],[9,11,2],[6,8,2],[7,7,1],[8,7,3],[9,8,1],[7,10,1],[6,9,3],[8,9,2],[5.5,6,2]];
HSNR.skh=1.8;/* ほかの街の作り込んだ家と同じ。1.15 だと家の前で1コマが約18%重くなった */HSMAT.skh=3.43;/* 端数＝はがれる広さを減らす。3 のままだと街じゅうが灰色に傷んで見え、「過度にボロくしない」に反する */
const SKH={WD:'#6e5238',W2:'#8a6a48',DK:'#3a2c22',PL:[.88,.83,.75],LP:[1.05,1.04,1.02],ST:'#b8a486',MT:'#7f8a8c',M2:'#56616a',RU:'#96583a',CL:['#b8503c','#3f7c88','#d8a040','#e4d6b8','#7a8a50']};
// 上の丸い、厚みのある縁。中は暗い奥（t＝縁の太さ、o＝手前へ出る量）
function skArch(K,S,u,y,w,h,t,o,c,m,ic){const q=K.q,b=S.b,rf=[(b.x0+b.x1)/2,y+h/2,(b.z0+b.z1)/2],r=w/2,n=q?4:8,L=[],O=[];const ys=y+h-r;
  L.push([u-r,y]);O.push([u-r-t,y]);for(let i=0;i<=n;i++){const a=Math.PI-i/n*Math.PI;L.push([u+Math.cos(a)*r,ys+Math.sin(a)*r]);O.push([u+Math.cos(a)*(r+t),ys+Math.sin(a)*(r+t)]);}L.push([u+r,y]);O.push([u+r+t,y]);
  if(ic!=null)K.poly(L.map(p=>S.P(p[0],p[1],.03)),ic,10,rf);if(q>1)return;
  for(let i=0;i+1<L.length;i++){K.poly([S.P(...L[i],o),S.P(...L[i+1],o),S.P(...O[i+1],o),S.P(...O[i],o)],c,m,rf);if(q)continue;const mid=S.P(u,ys,o/2);K.poly([S.P(...O[i],0),S.P(...O[i+1],0),S.P(...O[i+1],o),S.P(...O[i],o)],c,m,mid);const e=S.P((L[i][0]+L[i+1][0])*1-u,(L[i][1]+L[i+1][1])*1-ys,o/2);K.poly([S.P(...L[i],0),S.P(...L[i+1],0),S.P(...L[i+1],o),S.P(...L[i],o)],typeof c==='string'?c:c.map?c.map(v=>v*.8):c*.8,m,e);}}
// 戸口：深いアーチ・板戸・鋲・敷居の段・上の灯り
function skDoor(K,S,u,w,h){const q=K.q;skArch(K,S,u,0,w,h,.34,.34,SKH.LP,1,'#2a1e18');if(q>1)return;const n=5,hh=h-w/2;K.on(S,u-w/2+.04,.1,u+w/2-.04,hh,.06,.85,12);if(q)return;
  for(let i=1;i<n;i++)K.on(S,u-w/2+i*w/n-.015,.1,u-w/2+i*w/n+.015,hh,.075,.5,12);for(const y of[.3,1,hh-.3]){K.on(S,u-w/2+.04,y,u+w/2-.04,y+.1,.085,.62,12);for(let i=0;i<n;i++)K.on(S,u-w/2+(i+.5)*w/n-.03,y+.02,u-w/2+(i+.5)*w/n+.03,y+.08,.1,'#c9a86a',10);}
  K.slab(S,u+w*.2,hh*.5,u+w*.28,hh*.5+.16,.06,.15,'#c9a050',0);K.slab(S,u-w/2-.5,-.6,u+w/2+.5,.12,0,.62,SKH.ST,0);K.slab(S,u-w/2-.7,-.6,u+w/2+.7,.02,0,1,SKH.ST,0);
  const y=h-.1,g=u>0?-1:1,v=u+g*(w/2+.62);K.beam(S.P(v,y,-.02),S.P(v,y,.42),.06,SKH.DK);K.slab(S,v-.1,y-.34,v+.1,y-.02,.3,.5,'#e8b458',0);}
// 木の格子の出窓：持ち送り・格子・小さなひさし
function skBay(K,S,u,y,w,h){const q=K.q;if(q>1){K.on(S,u-w/2,y,u+w/2,y+h,.05,SKH.WD,10);return;}const o=.62;K.slab(S,u-w/2,y,u+w/2,y+h,0,o,SKH.W2,0);K.on(S,u-w/2+.1,y+h*.32,u+w/2-.1,y+h-.12,o+.02,SKH.DK,10);if(q)return;
  const n=Math.max(4,Math.round(w/.22));for(let i=1;i<n;i++){const x=u-w/2+.1+i*(w-.2)/n;K.on(S,x-.022,y+h*.32,x+.022,y+h-.12,o+.05,SKH.W2,10);}for(let j=1;j<5;j++){const v=y+h*.32+j*(h*.68-.12)/5;K.on(S,u-w/2+.1,v-.022,u+w/2-.1,v+.022,o+.05,SKH.W2,10);}
  for(const e of[0,1])K.on(S,u-w/2+.12+e*w/2,y+.12,u-.06+e*w/2,y+h*.26,o+.03,SKH.WD,10);K.slab(S,u-w/2-.14,y+h,u+w/2+.14,y+h+.1,0,o+.22,SKH.WD,0);K.slab(S,u-w/2-.06,y-.1,u+w/2+.06,y,0,o+.06,SKH.WD,0);for(const g of[-1,1])K.beam(S.P(u+g*(w/2-.14),y-.75,.02),S.P(u+g*(w/2-.14),y-.06,o-.06),.12,SKH.WD);}
// 室外機：腕金にのせた箱・羽根の丸い口・壁へ入る管
function skAC(K,S,u,y){if(K.q>1)return;K.slab(S,u-.5,y,u+.5,y+.72,.12,.6,'#c9c6ba',0);K.on(S,u-.42,y+.08,u+.18,y+.64,.62,'#3a4146',10);if(K.q)return;const n=10,P=r=>Array.from({length:n},(_,i)=>S.P(u-.12+Math.cos(i/n*6.2832)*r,y+.36+Math.sin(i/n*6.2832)*r,.64)),rf=S.P(u,y+.36,-2);K.poly(P(.25),'#59636a',10,rf);for(let i=0;i<3;i++)K.on(S,u-.4,y+.2+i*.16,u+.16,y+.225+i*.16,.65,'#aeb2ae',10);for(const e of[-.36,.36]){K.beam(S.P(u+e,y-.04,-.02),S.P(u+e,y-.04,.62),.07,SKH.M2);K.beam(S.P(u+e,y-.45,-.02),S.P(u+e,y-.04,.5),.05,SKH.M2);}K.beam(S.P(u+.4,y+.2,.16),S.P(u+.4,y-.5,.06),.06,SKH.DK);K.beam(S.P(u+.4,y-.5,.06),S.P(u+.4,y-.5,-.05),.06,SKH.DK);}
// 雨どいと、その下の雨だれ
function skSpout(K,S,u,y){if(K.q)return;K.beam(S.P(u,y,-.1),S.P(u,y-.12,.72),.16,'#a5674a');const b=S.b,rf=[(b.x0+b.x1)/2,y-1,(b.z0+b.z1)/2],l=1.2+K.D()*1.2;K.poly([S.P(u-.07,y-.12,.03),S.P(u+.07,y-.12,.03),S.P(u+.2,y-l,.03),S.P(u-.16,y-l*.92,.03)],[.8,.75,.66],11,rf);}
// 壁から出た丸太の梁の列
function skVigas(K,S,y,o){if(K.q)return;const n=Math.max(3,Math.round(S.L/.95)),t=(S.b.t||0);for(let i=0;i<n;i++){const u=-S.L/2+t+.25+(i+.5)*(S.L-2*t-.5)/n;K.beam(S.P(u,y,-.05),S.P(u,y,o||.42),.17,i%3?SKH.WD:SKH.W2);}}
// 平らな屋根：厚いふち・立ち上がった角・（広い所は）真ん中の山
function skRoof(K,b,h){K.para(b,h,.32,SKH.LP,1,{});if(K.q>1)return;const t=b.t||0;for(const x of[b.x0+t,b.x1-t-.5])for(const z of[b.z0+t,b.z1-t-.5]){K.box(x,b.y1+h-.05,z,x+.5,b.y1+h+.3,z+.5,SKH.LP,1);if(!K.q)K.box(x+.1,b.y1+h+.3,z+.1,x+.4,b.y1+h+.5,z+.4,SKH.LP,1);}
  if(!K.q){K.band(b,b.y1-.12,b.y1+.04,.09,SKH.LP,1);}}
// 屋上の物。k で種類を選ぶ
function skTop(K,b,k){const D=K.D,q=K.q,t=(b.t||0)+.6,x0=b.x0+t,x1=b.x1-t,z0=b.z0+t,z1=b.z1-t,y=b.y1,W=x1-x0,L=z1-z0;if(W<1.6||L<1.6)return;const cx=x0+W*(.35+.3*D()),cz=z0+L*(.35+.3*D()),c=SKH.CL[(D()*5)|0];
  if(k===0){/* 布の日よけと敷物 */const w=Math.min(W,3.2)/2,l=Math.min(L,3.8)/2;for(const i of[-1,1])for(const j of[-1,1])if(q<2)K.beam([cx+i*w,y,cz+j*l],[cx+i*w,y+2.2+i*.15,cz+j*l],.1,SKH.WD);const n=q?1:4;for(let i=0;i<n;i++){const f=e=>-l*1.08+e/n*l*2.16,sg=e=>-Math.sin(e/n*Math.PI)*.22;K.poly([[cx-w*1.1,y+2.05+sg(i),cz+f(i)],[cx+w*1.1,y+2.35+sg(i),cz+f(i)],[cx+w*1.1,y+2.35+sg(i+1),cz+f(i+1)],[cx-w*1.1,y+2.05+sg(i+1),cz+f(i+1)]],i%2&&!q?'#e8dcc2':c,0,[cx,y,cz]);}if(!q){K.box(cx-w*.7,y,cz-l*.7,cx+w*.7,y+.08,cz+l*.7,'#a04a3a');K.box(cx-w*.7,y+.08,cz-l*.7,cx-w*.3,y+.4,cz+l*.7,'#c8a86a');K.jar(cx+w*.4,y+.08,cz,.5);}}
  else if(k===1){K.line(cx,y,z0+.1,z1-.1,['#e8dcc4','#b8604a','#7f9fb0','#d0a850','#efe6d4']);K.jar(x0+.3,y,z0+.3,.8,'#a8683f');K.jar(x0+1,y,z0+.4,.65,'#c08a5a');}
  else if(k===2){K.tank(cx,y,cz,1.05,D()<.5?SKH.MT:'#a9764e');if(!q){K.beam([cx,y+.5,cz],[x1+.3,y+.35,cz],.08,SKH.M2);}K.crate(x0+.5,y,z1-.5,.7);}
  else if(k===3){/* 屋上へ出る小屋 */const e=.95,u={x0:cx-e,x1:cx+e,z0:cz-e,z1:cz+e,y0:y,y1:y+2.15,t:.05};K.mass(u,1,1);const S=K.side(u,0);K.on(S,-.42,y+.08,.42,y+1.8,.03,'#33261e',10);if(q<2)K.box(u.x0-.12,y+2.1,u.z0-.12,u.x1+.3,y+2.3,u.z1+.12,SKH.LP,1);if(!q){K.pot(x1-.4,y,z0+.4,.8);K.pot(x1-.4,y,z0+1.1,.65,'#7a9a4a');}}
  else if(k===4){/* 古い機械：日を受ける板・皿の受信機 */if(q<2){K.poly([[cx-.9,y+.35,cz-1.2],[cx+.7,y+1.25,cz-1.2],[cx+.7,y+1.25,cz+.6],[cx-.9,y+.35,cz+.6]],'#2f4258',0,[cx,y-2,cz]);K.poly([[cx-.9,y+.32,cz-1.2],[cx+.7,y+1.2,cz-1.2],[cx+.7,y+1.2,cz+.6],[cx-.9,y+.32,cz+.6]],SKH.M2,0,[cx,y+9,cz]);if(q)K.beam([cx+.6,y,cz-.3],[cx+.6,y+1.2,cz-.3],.1,SKH.M2);}if(!q){for(let i=1;i<4;i++)K.beam([cx-.9,y+.38,cz-1.2+i*.45],[cx+.7,y+1.28,cz-1.2+i*.45],.04,'#9aa8b0');for(const j of[-1,.4])K.beam([cx+.6,y,cz+j],[cx+.6,y+1.2,cz+j],.07,SKH.M2);const m=[x0+.4,y,z1-.4];K.beam(m,[m[0],y+1.5,m[2]],.09,SKH.M2);K.cyl(m[0],m[2],.12,.62,y+1.5,y+1.8,10,'#b8b4a6',0);K.beam([m[0],y+1.7,m[2]],[m[0],y+2.3,m[2]],.04,SKH.M2);}}
  else if(k===5){/* 棚で育てる緑 */const w=Math.min(W,2.6)/2,l=Math.min(L,3)/2;K.box(cx-w,y,cz-l,cx+w,y+.4,cz+l,'#96704c');if(q<2)for(let i=0;i<(q?2:5);i++)K.bush(cx+(D()-.5)*w*1.3,y+.35,cz-l*.75+i*l*1.5/(q?1:4),.55,i%2?'#6c8a48':'#87a05a');}
  else if(k===6){/* なつめを干す台とかめ */if(q<2)K.box(cx-.9,y+.5,cz-1.1,cx+.9,y+.58,cz+1.1,'#b08a5a');if(!q){for(const i of[-.8,.8])for(const j of[-1,1])K.beam([cx+i,y,cz+j],[cx+i,y+.5,cz+j],.07,SKH.WD);for(let i=0;i<9;i++)K.box(cx-.75+(i%3)*.55,y+.58,cz-.95+Math.floor(i/3)*.7,cx-.35+(i%3)*.55,y+.66,cz-.45+Math.floor(i/3)*.7,i%2?'#8a3f2a':'#c07a3a');}K.jar(x0+.4,y,z0+.4,.9,'#b87850');}}
// 風を取る塔：上の四方に縦長の口
function skWind(K,x,z,y0,h,s){const q=K.q,b={x0:x-s,x1:x+s,z0:z-s,z1:z+s,y0,y1:y0+h,t:.12};K.mass(b,1,1);for(let e=0;e<4;e++){const S=K.side(b,e),n=q?1:3,w=(2*s-.5)/n;for(let i=0;i<n;i++){const u=-s+.25+(i+.5)*w;K.on(S,u-w*.32,y0+h-1.9,u+w*.32,y0+h-.4,.02,'#2e231c',10);}if(!q){K.slab(S,-s-.02,y0+h-2.12,s+.02,y0+h-1.98,0,.14,SKH.LP,1);for(let i=0;i<2;i++)K.beam(S.P(-s*.5+i*s,y0+h-2.5,-.1),S.P(-s*.5+i*s,y0+h-2.5,.6),.12,SKH.WD);}}if(q<2)K.box(b.x0-.1,y0+h-.05,b.z0-.1,b.x1+.1,y0+h+.22,b.z1+.1,SKH.LP,1);}
// 丸屋根：低い胴・筋・てっぺんの飾り・明かり取りの小穴
function skDome(K,x,y,z,r,h){const q=K.q;K.cyl(x,z,r*1.06,r*1.04,y-.05,y+.45,14,SKH.LP,1);K.dome(x,y+.42,z,r,h,r,1.02,1);if(q)return;const n=8;for(let i=0;i<n;i++){const a=i/n*6.2832,P=b=>[x+Math.cos(a)*(r+.03)*Math.cos(b),y+.42+(h+.03)*Math.sin(b),z+Math.sin(a)*(r+.03)*Math.cos(b)];for(let j=0;j<3;j++)K.beam(P(j*.46),P((j+1)*.46),.09,.95,1);const e=a+.39,c=Math.cos(.35)*r,p=[x+Math.cos(e)*c,y+.42+h*Math.sin(.35),z+Math.sin(e)*c];K.box(p[0]-.13,p[1]-.13,p[2]-.13,p[0]+.13,p[1]+.13,p[2]+.13,'#4a3a2e');}K.cyl(x,z,.3,.16,y+.38+h,y+.62+h,8,SKH.LP,1);K.beam([x,y+.6+h,z],[x,y+1.35+h,z],.08,'#b89858');K.dome(x,y+.95+h,z,.13,.18,.13,'#c9a860',0);}
// 外の階段：面に沿って上り、外側に低い壁
function skStair(K,S,u0,u1,y0,y1,w){const q=K.q;K.stair(S,u0,u1,y0,y1,w,.96,1);if(q>1)return;const n=q?2:6,g=u1>u0?1:-1;for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n,y=y0+(y1-y0)*(i+1)/n;K.slab(S,Math.min(a,b),Math.max(0,y-1.1),Math.max(a,b),y+.5,w-.02,w+.16,SKH.LP,1);}K.slab(S,Math.min(u1,u1+g*1.1),y1-.3,Math.max(u1,u1+g*1.1),y1,0,w+.16,.97,1);if(!q)K.slab(S,Math.min(u1,u1+g*1.1),y1,Math.max(u1,u1+g*1.1),y1+.5,w-.02,w+.16,SKH.LP,1);}
// 壁の面の仕上げ：窓・はがれ・梁・雨どい・機械
function skWall(K,b,o){const R=K.R,D=K.D,q=K.q,g=b.y0<.05;if(g&&q<2){K.band(b,-.05,.42,.14,SKH.PL,1);if(!q)K.band(b,.4,.6,.07,[.93,.89,.82],1);}
  for(let s=0;s<4;s++){const S=K.side(b,s),L=S.L/2-(b.t||0),US=[],fr=(u,w,y0,y1)=>US.every(e=>Math.abs(e[0]-u)>(e[1]+w)/2+.12||y1<e[2]-.2||y0>e[3]+.2);if(g&&s===0&&b.dw)US.push([b.du,b.dw+1.6,0,3.2]);if(s<2)skVigas(K,S,b.y1-.42);
    for(let k=0;k<b.n;k++){const y=b.y0+k*HSH3+1.15,n=Math.max(1,Math.floor((2*L-.6)/2.5)),bay=R()<(s===0?.5:.12)&&(k||b.y0>1);for(let i=0;i<n;i++){const u=-L+(i+.5)*2*L/n,r=R(),r2=R();if(g&&k===0&&s===0&&Math.abs(u-b.du)<b.dw/2+1)continue;if(r<(s===0?.12:s===1?.45:.32))continue;
      US.push([u,1.5,y-.3,y+1.5]);if(bay&&i===(n>>1)&&o.bay!==0){skBay(K,S,u,y-.3,1.5,1.9);continue;}
      if(r2<.4){const w=.72,h=1.25;skArch(K,S,u,y,w,h,.16,.16,SKH.LP,1);K.win(S,u,y,w,h,{k:'arch',fc:SKH.WD,fw:.02,far:2});if(!q)K.slab(S,u-.6,y-.16,u+.6,y,0,.26,SKH.LP,1);}
      else if(r2<.62)K.win(S,u,y,.75,1.05,{k:'shut',fc:SKH.WD,far:2});
      else if(r2<.82){K.win(S,u,y+.1,.7,.95,{k:'grille',fc:'#d8c8a8',hood:1,hc:SKH.WD,far:3});}
      else if(q<2)for(const e of[-.36,0,.36])K.on(S,u+e-.1,y+.2,u+e+.1,y+.95,.03,'#33261e',10);
      if(!q&&r<.42&&k===0&&g&&s===0)K.pot(...S.P(u,0,.55),.7,r2<.5?'#6c8a48':'#8aa05a');}}
    if(!q){const H=b.y1-b.y0;if(s!==1||D()<.5){const u=(D()-.5)*2*(L-.5);if(fr(u,.3,b.y1-2.4,b.y1))skSpout(K,S,u,b.y1+.12);}
      // 細いひび
      const u=(D()-.5)*2*(L-.6),y0=b.y0+.7+D()*(H-1.8),rf=S.P(u,y0,-2);let p=[u,y0];if(fr(u,.5,y0,y0+1.4))for(let i=0;i<3;i++){const e=[p[0]+(D()-.5)*.4,p[1]+.3+D()*.3];if(e[1]<b.y1-.2)K.poly([S.P(p[0]-.02,p[1],.03),S.P(p[0]+.02,p[1],.03),S.P(e[0]+.012,e[1],.03),S.P(e[0]-.012,e[1],.03)],[.66,.6,.52],11,rf);p=e;}}}
  if(q<2){const S=K.side(b,D()<.5?0:2+(D()<.5?1:0)),L=S.L/2-.5,r=D();if(r<.3&&b.y1-b.y0>2.8){const u=(D()<.5?-1:1)*(L-.3);skAC(K,S,u-.1,b.y1-1.75);}else if(r<.6)K.pipe(S,(D()<.5?-1:1)*(L+.12),b.y0+(g?.1:0),b.y1-.2,.07,D()<.5?SKH.M2:SKH.RU,{});}}
// 家の前の物
function skFront(K,M,k){const q=K.q,D=K.D,x=M.x1,g=M.du>0?-1:1,L=(M.z1-M.z0)/2,cz=(M.z0+M.z1)/2,z=cz+g*(L-1.1);if(q>1)return;
  if(k===0){/* 土の長椅子と敷物 */K.box(x-.1,-.8,z-.9,x+.62,.46,z+.9,SKH.LP,1);if(!q){K.box(x+.02,.46,z-.8,x+.6,.52,z+.8,SKH.CL[(D()*5)|0]);K.jar(x+.4,0,z-g*1.3,.8,'#b0704a');}}
  else if(k===1){K.jar(x+.5,0,z,1.05,'#b8784e');K.jar(x+.6,0,z-g*.8,.85,'#c89468');K.jar(x+1.05,0,z-g*.35,.6,'#9a6040');}
  else if(k===2){K.crate(x+.6,0,z,.85);K.crate(x+.55,.72,z+.05,.6,'#a5825a');if(!q)for(let i=0;i<3;i++)K.dome(x+.55+(i%2)*.3,0,z-g*(.9+i*.35),.34,.55,.28,'#cdb48a',0);}
  else if(k===3){K.barrel(x+.5,0,z,1,'#6e7a78');K.barrel(x+.55,0,z-g*.95,1,'#8a5238');if(!q)K.beam([x+.1,0,z-g*1.6],[x+.05,2.3,z-g*1.7],.08,SKH.W2);}}
HSTY.skh=(K,sp,i)=>{const R=K.R,D=K.D,q=K.q,[d,w,n]=sp,X0=-d/2,X1=d/2,Z0=-w/2,Z1=w/2,h=HSH3,mk=(x0,x1,z0,z1,y0,k,o)=>({x0,x1,z0,z1,y0,y1:y0+k*h+(y0?0:.35),n:k,t:y0?.1:.2,sk:'#c0a27c',...o});
  const B=[],T=[];/* T＝平らな屋根のまま残る段 */let M,door=0,dw=1.15,dh=2.35,kind=i%9;
  if(n===1){
    if(i===7||i===14){/* 店：大きなアーチの間口が2つ */M=mk(X0,X1-1.1,Z0,Z1,0,1);B.push(M);T.push(M);}
    else if(i===13){/* 前庭のある家 */M=mk(X0,X1-2.6,Z0,Z1,0,1);B.push(M);T.push(M);}
    else if(i===6||i===0){/* 丸屋根と、低い脇の間 */const k=w*.6;M=mk(X0,X1,Z0,Z0+k,0,1);B.push(M,mk(X0+.8,X1-.7,Z0+k-.2,Z1,0,1,{y1:2.9}));T.push(B[1]);}
    else{M=mk(X0,X1,Z0,Z1,0,1);B.push(M);if(i===2)T.push(M);}
  }else if(n===2){
    if(i===1||i===9||i===16){/* 段の家：広い1階と、引っこんだ2階 */M=mk(X0,X1,Z0,Z1-1.2,0,1);B.push(M,mk(X0+.2,X1-d*.3,Z0+.2,Z0+(w-1.2)*.62,M.y1,1));T.push(B[1]);M.ter=B[1];M.st=1;}
    else if(i===3||i===10){/* 2階が梁にのって張り出す */M=mk(X0,X1-.9,Z0,Z1,0,1);B.push(M,mk(X0,X1,Z0+.05,Z1-.05,M.y1-.05,1,{ov:1}));T.push(B[1]);}
    else{M=mk(X0,X1,Z0,Z0+w*.62,0,2);B.push(M,mk(X0+.6,X1-.5,Z0+w*.62-.2,Z1,0,1));T.push(M,B[1]);}
  }else{/* 高い家：段を重ねる */M=mk(X0,X1,Z0,Z1,0,2);B.push(M,mk(X0+.2,X1-d*.32,i===5?Z0+.2:Z0+w*.3,i===5?Z1-.2:Z1-.2,M.y1,1));T.push(B[1]);M.ter=B[1];}
  const Lm=(M.z1-M.z0)/2;M.du=(i===7||i===14)?0:(R()-.5)*Math.max(0,Lm*2-3.4);M.dw=(i===7||i===14)?Lm*2:dw;
  for(const b of B){K.mass(b,[1.03,1,.95],1,'#d8c6a4',0);if(b.ov&&q<2)K.poly([[b.x0,b.y0,b.z0],[b.x1,b.y0,b.z0],[b.x1,b.y0,b.z1],[b.x0,b.y0,b.z1]],.7,1,[0,b.y0+1,0]);}
  // 正面
  const S=K.side(M,0);if(i===7||i===14){const m=2;for(let e=0;e<m;e++){const u=-Lm+(e+.5)*2*Lm/m,ww=Math.min(2.9,2*Lm/m-1);skArch(K,S,u,0,ww,2.85,.3,.3,SKH.LP,1,'#2c211a');if(q<2){K.slab(S,u-ww/2,0,u+ww/2-(e?0:1.1),.95,.05,.5,SKH.W2,0);if(!q)for(let k=0;k<4;k++)K.dome(...S.P(u-ww/2+.35+k*.5,.95,.28),.2,.24,.2,['#b8503c','#d8a040','#7a8a50','#c89468'][k],0);}K.awn(S,u,3.02,ww+.7,1.5,{str:e===(i===7?0:1),dr:.6});}}
  else skDoor(K,S,M.du,dw,dh);
  for(const b of B){b.du=b.du||0;b.dw=b.dw||0;skWall(K,b,{});}
  if(i===3||i===10){const b=B[1],n2=Math.round((b.z1-b.z0)/1.1);if(!q)for(let e=0;e<=n2;e++){const z=b.z0+.2+e*(b.z1-b.z0-.4)/n2;K.beam([M.x1-.2,b.y0-.12,z],[b.x1+.12,b.y0-.12,z],.2,SKH.WD);if(e%2===0)K.beam([M.x1-.18,b.y0-1.1,z],[b.x1-.15,b.y0-.2,z],.13,SKH.W2);}}
  if(i===13){/* 前庭：低い塀・門・つる棚 */const x=X1,y=2;for(const[a,b,c,e]of[[M.x1-.1,Z0,x,Z0+.32],[M.x1-.1,Z1-.32,x,Z1],[x-.32,Z0,x,-1],[x-.32,1,x,Z1]])K.box(a,-1,b,c,y,e,SKH.LP,1);if(q<2){for(const z of[-1.2,1.2])K.box(x-.5,-1,z-.28,x+.12,2.7,z+.28,SKH.LP,1);K.box(x-.45,2.6,-1.5,x+.08,2.95,1.5,SKH.LP,1);for(let e=0;e<(q?2:5);e++)K.beam([M.x1-.1,2.75,Z0+.6+e*(w*.42)/(q?1:4)],[x-.1,2.6,Z0+.6+e*(w*.42)/(q?1:4)],.12,SKH.WD);if(!q){for(let e=0;e<4;e++)K.bush(M.x1+.5+e*.5,2.55,Z0+.9+e*.75,.5,e%2?'#6c8a48':'#87a05a');K.jar(x-1,0,Z1-.9,1);}}}
  // 外の階段（段の家。1階の脇の細い所に置く）
  if(M.st){const F={x0:M.x0,x1:M.x1,z0:M.z0,z1:M.z1,y0:0,y1:M.y1,t:.0},P=K.side(F,2),L=P.L/2;skStair(K,P,-L+.2,L-1.4,0,M.y1,1.05);}
  // 屋根
  const dm=(b,f)=>{const r=Math.min(b.x1-b.x0,b.z1-b.z0)*f;skRoof(K,b,.35);skDome(K,(b.x0+b.x1)/2,b.y1+.1,(b.z0+b.z1)/2,r,r*.86);};
  if(i===0||i===6)dm(M,.42);else if(i===11){skRoof(K,M,.35);if(1){const r=1.45;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])skDome(K,a*1.62,M.y1+.05,b*1.62,r,r*.8);}}
  for(const b of T){skRoof(K,b,.7);}
  if(M.ter){const A=M,U=M.ter;skRoof(K,A,.6);const V=[{x0:U.x1+.1,x1:A.x1,z0:A.z0,z1:A.z1,y1:A.y1,t:.1},{x0:A.x0,x1:A.x1,z0:U.z1+.1,z1:A.z1,y1:A.y1,t:.1}].sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))[0];skTop(K,V,[0,1,5,6,0,3][i%6]===3?0:[0,1,5,6,0,1][i%6]);const S1=K.side(U,0);if(q<2)K.on(S1,-.45,U.y0+.08,.45,U.y0+2,.05,'#33261e',10);if(!q)K.awn(S1,0,U.y0+2.4,1.9,1,{str:1,dr:.4});}
  T.forEach((b,k)=>{const c=(i*5+k*3)%7;if(i===4||i===8||i===12){if(k===0){const s=.95;skWind(K,b.x0+1.5,b.z0+1.5,b.y1-.05,4.1,s);if(!q)K.line(b.x1-1,b.y1,b.z0+.6,b.z1-.6,['#e8dcc4','#b8604a','#7f9fb0']);return;}}skTop(K,b,c);});
  if(i===8||i===16){const V=B[1];if(V&&V.y0<.1){/* 脇の間はかまぼこ屋根 */K.vault(V,1.15,1.02,1,.98,1);}}
  if(i===17||i===5){/* 角の丸い塔 */const r=1.15,x=X1-.6,z=Z1-.6,y=B[B.length-1].y1+.6;K.cyl(x,z,r*1.12,r,-1,y,12,1,1);skDome(K,x,y,z,r*.98,r);if(q<2)for(let k=0;k<3;k++){const a=.2+k*.5,yy=1.8+k*(y-3)/2,c=Math.cos(a)*(r+.06),s=Math.sin(a)*(r+.06);K.box(x+c-.14,yy,z+s-.14,x+c+.02,yy+.8,z+s+.14,'#33261e');}}
  if(q<2&&i!==7&&i!==14&&i!==13&&R()<.5&&!B[1]?.ov)K.awn(S,M.du,3.02,2.5,1.4,{post:R()<.4,str:R()<.5,dr:.5});
  skFront(K,M,i===13||i===7||i===14?9:(i*3+1)%4);};
