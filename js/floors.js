/* 床材を35種類足す（作者の依頼 2026-12-30「床材の種類を今の種類に追加で五つずつ作って」）。
   もとの7種類（番号0〜6）はそのまま。新しい物は7番から。番号は保存データに入るので、並びを変えない・間に足さない（足すときは一番うしろ）。
   1マス＝1m。u は車両の前後、v は左右。模様はマスの端でつながるように描く。
   [もとの種類, 名前, 地の色, 描き方, 1＝板やタイルが全面を覆う（地の面を描かない）] */
const FLMX=[
 // 標準
 [0,'継ぎ目パネル','#77746a',Z=>{for(const a of[0,.5])for(const b of[0,.5]){Z.F(a,b,a+.5,b+.5,Z.t(.07));for(const[p,q]of[[.05,.05],[.45,.05],[.05,.45],[.45,.45]])Z.O(a+p,b+q,.012,'#4a4840',4,1);}Z.L([[0,0,1,0],[0,0,0,1],[.5,0,.5,1],[0,.5,1,.5]],'rgba(24,22,16,.7)');},1],
 [0,'点検ふたのパネル','#6b6c66',Z=>{Z.F(.14,.14,.86,.86,Z.s(1.1));Z.L([[.14,.14,.86,.14],[.86,.14,.86,.86],[.86,.86,.14,.86],[.14,.86,.14,.14],[0,0,1,0],[0,0,0,1]],'rgba(18,18,14,.75)');for(const b of[.24,.76]){Z.F(.4,b-.035,.6,b+.035,'#34352f',1);Z.F(.42,b-.01,.58,b+.01,'#a3a294',2);}for(const[p,q]of[[.2,.2],[.8,.2],[.2,.8],[.8,.8]])Z.O(p,q,.022,'#3e3f39',6,1);}],
 [0,'灰色の塗り床','#90928c',Z=>{for(let n=0;n<5;n++){const a=Z.R()*.75,b=Z.R()*.9,l=.08+Z.R()*.16;Z.F(a,b,a+l,b+.014,Z.s(n%2?.9:1.07),1);}Z.L([[0,0,1,0],[0,0,0,1]],'rgba(60,62,58,.22)');}],
 [0,'緑の塗り床','#5d7461',Z=>{for(let n=0;n<4;n++){const a=Z.R()*.86,b=Z.R()*.86,r=.03+Z.R()*.04;Z.P([[a+r,b],[a+r*2.3,b+r*.5],[a+r*2,b+r*1.5],[a+r*.8,b+r*1.7],[a,b+r*.7]],n%2?'#77786e':Z.s(.88),1);}Z.L([[0,0,1,0],[0,0,0,1]],'rgba(30,40,32,.3)');}],
 [0,'粒模様のシート','#a39c86',Z=>{const C=['#7d7763','#c2bca6','#6f7f78','#8c6f56'];for(let n=0;n<26;n++){const a=Z.R()*.96,b=Z.R()*.96,r=.012+Z.R()*.02;Z.P([[a,b],[a+r*1.6,b+r*.4],[a+r,b+r*1.4]],C[n%4],1);}Z.L([[0,0,1,0]],'rgba(60,54,40,.4)');}],
 // 縞鋼板
 [1,'五本目の縞鋼板','#7f807b',Z=>{for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let n=-1;n<2;n++){const x=a*.25+.125,y=b*.25+.125,o=n*.05;(a+b)%2?Z.F(x-.085,y+o-.01,x+.085,y+o+.01,'#a5a69f',1):Z.F(x+o-.01,y-.085,x+o+.01,y+.085,'#989992',1);}}],
 [1,'丸い突起の鋼板','#73756f',Z=>{for(let a=0;a<5;a++)for(let b=0;b<5;b++)Z.O(a*.2+.1,b*.2+.1,.042,(a+b)%2?'#9c9e97':'#90928b',6,1);}],
 [1,'アルミの縞板','#a7abaa',Z=>{for(let a=0;a<5;a++)for(let b=0;b<5;b++){const x=a*.2+.1,y=b*.2+.1,d=(a+b)%2?1:-1;Z.P([[x-.065,y-.065*d],[x-.01,y-.022*d],[x+.065,y+.065*d],[x+.01,y+.022*d]],'#d0d4d2',1);}Z.L([[0,0,0,1]],'rgba(70,74,74,.5)');}],
 [1,'さびた縞板','#75543f',Z=>{for(let n=0;n<4;n++){const r=.07+Z.R()*.1,a=.18+Z.R()*.64,b=.18+Z.R()*.64,P=[];for(let q=0;q<8;q++){const t=q*Math.PI/4,e=r*(.55+Z.R()*.55);P.push([a+Math.cos(t)*e*1.3,b+Math.sin(t)*e*.8]);}Z.P(P,['#855a3b','#66493a','#7a6350','#8a5533'][n],1);}for(let a=0;a<4;a++)for(let b=0;b<4;b++){const x=a*.25+.125,y=b*.25+.125,d=(a+b)%2?1:-1;Z.P([[x-.06,y-.06*d],[x-.012,y-.022*d],[x+.06,y+.06*d],[x+.012,y+.022*d]],Z.R()<.35?'#9b9384':'#99694a',2);}}],
 [1,'穴あき鋼板','#898b86',Z=>{for(let a=0;a<5;a++)for(let b=0;b<5;b++)Z.O(a*.2+(b%2?.15:.05),b*.2+.1,.047,'#262722',6,1);Z.L([[0,0,0,1]],'rgba(30,30,26,.45)');}],
 // 木の床
 [2,'細板の床','#b08a58',Z=>{for(let b=0;b<8;b++){const c=(b*.37+(Z.i%3)*.33+Z.j*.21)%1*.7+.15;Z.F(0,b/8,c,b/8+.125,Z.t(.12));Z.F(c,b/8,1,b/8+.125,Z.t(.12));Z.L([[0,b/8,1,b/8],[c,b/8,c,b/8+.125]],'rgba(60,38,16,.45)');}},1],
 [2,'市松の寄せ木','#94683d',Z=>{for(const a of[0,1])for(const b of[0,1]){const h=(a+b)%2;for(let n=0;n<4;n++){const o=n*.125;h?Z.F(a*.5,b*.5+o,a*.5+.5,b*.5+o+.125,Z.t(.12,1.1)):Z.F(a*.5+o,b*.5,a*.5+o+.125,b*.5+.5,Z.t(.12,.88));if(n)Z.L([h?[a*.5,b*.5+o,a*.5+.5,b*.5+o]:[a*.5+o,b*.5,a*.5+o,b*.5+.5]],'rgba(40,22,8,.35)');}}Z.L([[0,0,1,0],[0,0,0,1],[.5,0,.5,1],[0,.5,1,.5]],'rgba(40,22,8,.6)');},1],
 [2,'矢羽根張りの床','#9c7247',Z=>{for(const a of[0,1])for(let n=-3;n<6;n++){const b=n/6,s=a?[.5,0]:[0,.5],y=b;Z.P([[a*.5,y+s[0]],[a*.5+.5,y+s[1]],[a*.5+.5,y+s[1]+1/6],[a*.5,y+s[0]+1/6]],Z.t(.13,a?1.07:.93),0,1);Z.L([[a*.5,y+s[0],a*.5+.5,y+s[1]]],'rgba(44,24,8,.5)');}Z.L([[0,0,0,1],[.5,0,.5,1]],'rgba(44,24,8,.55)');},1],
 [2,'濃い色の幅広板','#573b29',Z=>{for(let b=0;b<4;b++){const c=(b*.43+(Z.i%2)*.5+Z.j*.17)%1*.6+.2;Z.F(0,b/4,c,b/4+.25,Z.t(.16));Z.F(c,b/4,1,b/4+.25,Z.t(.16));Z.L([[0,b/4,1,b/4],[c,b/4,c,b/4+.25]],'rgba(14,8,4,.7)');for(const d of[-.03,.03])for(const e of[.05,.2])Z.O(c+d,b/4+e,.009,'#231711',4,1);}},1],
 [2,'古い荷台の板','#8b7f6c',Z=>{const V=[0,.17,.36,.52,.71,.86,1];for(let n=0;n<6;n++){Z.F(0,V[n],1,V[n+1],Z.t(.2));Z.F(0,V[n],1,V[n]+.012,'#2f2a22',1);const a=Z.R()*.6;Z.L([[a,(V[n]+V[n+1])/2,a+.25+Z.R()*.15,(V[n]+V[n+1])/2+.01]],'rgba(50,42,30,.6)');if(n%2===0)Z.O(.12,(V[n]+V[n+1])/2,.018,'#5b5148',6,1);else Z.O(.88,(V[n]+V[n+1])/2,.018,'#6b4a36',6,1);}},1],
 // タイル
 [3,'白黒の市松タイル','#d3cec1',Z=>{for(let a=0;a<4;a++)for(let b=0;b<4;b++)Z.F(a/4,b/4,a/4+.25,b/4+.25,(a+b)%2?Z.t(.05):Z.m('#37383a',.12));Z.G(4,4,'rgba(120,114,100,.7)');},1],
 [3,'六角のタイル','#c4c8c2',Z=>{const w=.25,r=1/6;for(let b=-1;b<=4;b++)for(let a=-1;a<=4;a++){const x=a*w+((b&1)?.25:.125),y=b*.25+.125,H=[[x,y-r],[x+w/2,y-r/2],[x+w/2,y+r/2],[x,y+r],[x-w/2,y+r/2],[x-w/2,y-r/2]];const dk=((a+4)%4===((b&1)?1:3))&&(b+4)%2===0;Z.P(H,dk?Z.m('#5f7c80',.1):Z.t(.08),0,1);Z.C(H,'rgba(92,96,90,.75)');}},1],
 [3,'素焼きのタイル','#a8633f',Z=>{for(let a=0;a<3;a++)for(let b=0;b<3;b++)Z.F(a/3,b/3,(a+1)/3,(b+1)/3,Z.t(.2));Z.G(3,3,'rgba(214,190,160,.8)');},1],
 [3,'青い小さなタイル','#4f7f93',Z=>{const C=['#4f7f93','#6a9cab','#3d6880','#86b1b8','#4b8a90'];for(let a=0;a<6;a++)for(let b=0;b<6;b++)Z.F(a/6,b/6,(a+1)/6,(b+1)/6,Z.m(C[Z.R()*5|0],.06));Z.G(6,6,'rgba(214,220,214,.75)');},1],
 [3,'石のタイル','#8f8b81',Z=>{const Q=[[[0,0,.6,.4],[.6,0,1,.65],[0,.4,.3,1],[.3,.4,.6,.7],[.3,.7,.75,1],[.75,.65,1,1],[.6,.65,.75,.7]],[[0,0,.35,.6],[.35,0,1,.35],[.35,.35,.7,.75],[.7,.35,1,1],[0,.6,.35,1],[.35,.75,.7,1]]][(Z.i+Z.j)&1];for(const q of Q){Z.F(...q,Z.t(.2));Z.L([[q[0],q[1],q[2],q[1]],[q[0],q[1],q[0],q[3]]],'rgba(48,46,40,.75)');}},1],
 // カーペット
 [4,'しま模様のじゅうたん','#7c3f36',Z=>{const S=[[0,.06,'#d2b684'],[.1,.16,'#3b4f5c'],[.24,.36,'#a8703d'],[.44,.47,'#d2b684'],[.53,.56,'#d2b684'],[.64,.76,'#a8703d'],[.84,.9,'#3b4f5c'],[.94,1,'#d2b684']];for(const[a,b,c]of S)Z.F(0,a,1,b,c,1);Z.W(.05,'rgba(30,14,10,.2)');}],
 [4,'ひし形模様のじゅうたん','#6b2f33',Z=>{const D=(r,c,h)=>Z.P([[.5-r,.5],[.5,.5-r],[.5+r,.5],[.5,.5+r]],c,h);D(.46,'#c79b58',1);D(.38,'#28424d',2);D(.24,'#b9532f',3);D(.11,'#e2cd9c',4);for(const[x,y]of[[0,0],[1,0],[1,1],[0,1]]){const s=x?-1:1,t=y?-1:1;Z.P([[x,y],[x+s*.26,y],[x,y+t*.26]],'#c79b58',1);Z.P([[x,y],[x+s*.17,y],[x,y+t*.17]],'#28424d',2);}Z.W(.0667,'rgba(20,8,8,.16)');}],
 [4,'毛足の長い敷物','#c9b994',Z=>{for(let n=0;n<14;n++){const a=.08+Z.R()*.84,b=.08+Z.R()*.84,d=Z.R()*6.28,x=Math.cos(d)*.08,y=Math.sin(d)*.08;Z.P([[a-x-y*.35,b-y+x*.35],[a+x,b+y],[a-x+y*.35,b-y-x*.35]],Z.s(n%2?.9:1.09),1);}for(const c of['rgba(92,74,44,.5)','rgba(255,246,222,.55)']){const S=[];for(let n=0;n<26;n++){const a=.05+Z.R()*.9,b=.05+Z.R()*.9,d=Z.R()*6.28;S.push([a,b,a+Math.cos(d)*.05,b+Math.sin(d)*.05]);}Z.L(S,c);}}],
 [4,'四角く貼る絨毯','#4d5a63',Z=>{for(const a of[0,1])for(const b of[0,1]){const h=(a+b)%2;Z.F(a*.5,b*.5,a*.5+.5,b*.5+.5,Z.t(.05,h?1.12:.92));const S=[];for(let n=1;n<7;n++){const o=n/14;S.push(h?[a*.5,b*.5+o,a*.5+.5,b*.5+o]:[a*.5+o,b*.5,a*.5+o,b*.5+.5]);}Z.L(S,'rgba(20,26,32,.32)');}Z.L([[0,0,1,0],[0,0,0,1],[.5,0,.5,1],[0,.5,1,.5]],'rgba(14,18,22,.5)');},1],
 [4,'編んだござ','#b39b62',Z=>{for(let a=0;a<5;a++)for(let b=0;b<5;b++){const h=(a+b)%2,x=a*.2,y=b*.2;Z.F(x,y,x+.2,y+.2,Z.t(.08,h?1.1:.86));Z.L(h?[[x,y+.067,x+.2,y+.067],[x,y+.133,x+.2,y+.133]]:[[x+.067,y,x+.067,y+.2],[x+.133,y,x+.133,y+.2]],'rgba(70,52,20,.4)');}},1],
 // 滑り止め甲板
 [5,'丸い粒のゴム床','#35383a',Z=>{for(let a=0;a<5;a++)for(let b=0;b<5;b++)Z.O(a*.2+.1,b*.2+.1,.06,(a+b)%2?'#4d5153':'#484c4e',8,1);}],
 [5,'溝のあるゴム床','#3c4042',Z=>{for(let b=0;b<12;b++)Z.F(0,b/12+.02,1,b/12+.062,'#565b5d',1);Z.L([[0,0,0,1]],'rgba(12,13,14,.7)');}],
 [5,'砂をまいた甲板','#59605c',Z=>{for(let n=0;n<26;n++){const a=Z.R()*.97,b=Z.R()*.97,r=.01+Z.R()*.014;Z.P([[a,b],[a+r*1.5,b+r*.3],[a+r*.7,b+r*1.5]],n%3?'#7d857f':'#3c423f',1);}Z.L([[0,0,1,0],[0,0,0,1]],'rgba(20,24,22,.4)');}],
 [5,'格子の鋼床','#1f211f',Z=>{for(let b=0;b<10;b++)Z.F(0,b*.1+.03,1,b*.1+.065,'#80847f',1);for(let a=0;a<4;a++)Z.F(a*.25+.11,0,a*.25+.135,1,'#9a9e98',2);Z.F(0,0,.02,1,'#6d716c',3);}],
 [5,'滑り止めテープの床','#878f94',Z=>{for(const b of[.1,.43,.76]){Z.F(.06,b,.94,b+.15,'#26282a',1);const S=[];for(let n=0;n<6;n++)S.push([.1+n*.15,b+.03,.16+n*.15,b+.12]);Z.L(S,'rgba(120,126,130,.35)');}Z.L([[0,0,1,0],[0,0,0,1]],'rgba(40,46,50,.4)');}],
 // 通路ライン
 [6,'黄黒の縁の通路','#62635d',Z=>{for(const b of[0,.84]){Z.F(0,b,1,b+.16,'#d8b030',1);for(let n=0;n<4;n++){const x=n*.25;Z.P([[x,b],[x+.125,b],[x+.245,b+.16],[x+.12,b+.16]],'#24241f',2);}}}],
 [6,'矢印の通路','#585b5a',Z=>{const f=FRONT>0?1:-1,X=x=>f>0?x:1-x;for(const b of[.04,.93])Z.F(0,b,1,b+.03,'#d9d5c4',1);Z.F(X(.12),.44,X(.55),.56,'#d9d5c4',1);Z.P([[X(.5),.28],[X(.88),.5],[X(.5),.72]],'#d9d5c4',1);}],
 [6,'白線の通路','#4a4d4e',Z=>{for(const b of[.05,.89])Z.F(0,b,1,b+.06,'#dcdad0',1);Z.F(.2,.48,.8,.52,'#dcdad0',1);for(let n=0;n<4;n++){const a=Z.R()*.7,b=.15+Z.R()*.3+(n%2)*.4;Z.F(a,b,a+.12,b+.012,Z.s(1.15),1);}}],
 [6,'緑の安全通路','#6a6d68',Z=>{Z.F(0,.16,1,.84,'#3f7d57',1);for(const b of[.1,.84])Z.F(0,b,1,b+.06,'#e2e0d4',1);for(let n=0;n<3;n++){const a=Z.R()*.7,b=.22+Z.R()*.5;Z.F(a,b,a+.15,b+.02,'#4d8a64',2);}}],
 [6,'赤白の注意帯','#d6d2c6',Z=>{for(let n=-4;n<4;n++){const x=n*.25;Z.P([[x,0],[x+.125,0],[x+1.125,1],[x+1,1]],'#a8362c',1,1);}Z.L([[0,0,1,0],[0,1,1,1]],'rgba(60,20,16,.5)');}],
];
const FLMG=FLOORS.map(f=>f.name),FLM0=FLOORS.length; // もとの7種類の名前と数
for(const[,n,c]of FLMX)FLOORS.push({name:n,col:c});
// 種類の名前から番号を引く（自動で組むときに使う）
const flmNo=n=>{const k=FLOORS.findIndex(f=>f.name===n);return k<0?0:k;};
// 1マスの四角で切り取る（斜めの板や六角のタイルを、マスの端でそろえる）
function flmClip(P){for(const[a,s,m]of[[0,1,0],[0,-1,1],[1,1,0],[1,-1,1]]){const O=[];for(let n=0;n<P.length;n++){const p=P[n],q=P[(n+1)%P.length],d=(p[a]-m)*s,e=(q[a]-m)*s;if(d>=0)O.push(p);if(d<0!==e<0){const t=d/(d-e);O.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}P=O;if(P.length<3)return null;}
  let A=0;for(let n=0;n<P.length;n++){const p=P[n],q=P[(n+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];}return Math.abs(A)<1e-5?null:P;}
{const _f=floorPart;floorPart=function(k,i,j,s,y0,y1,side){const m=FM[k][j*L+i],D=FLMX[m-FLM0];if(!D)return _f.apply(this,arguments);
  const x0=i-L/2,z0=j-W/2,base=D[2],R=rng(i*37+j*91+k*13+m*7+5),lum=c=>{const h=hx(c);return h[0]*.3+h[1]*.59+h[2]*.11;},lb=lum(base);
  const dk=s!==1&&CFG.paint&&CFG.paint.dk?c=>shadeHex(CFG.col,clamp(.8*lum(c)/lb,.25,1.35)):c=>c; // 甲板を車体の色に合わせる設定のときは、模様の濃さだけ残す
  const p=boxPart(x0,y0,z0,x0+1,y1,z0+1,side||dk(base),{top:dk(base)});if(D[4])p.faces.shift();
  const put=(P,c,h)=>p.faces.push(polyFace(P.map(([u,v])=>[x0+u,y1+(h||0)*.002,z0+v]),dk(c),[x0+.5,y1-1,z0+.5])),segs=(S,c)=>addLines(p,[0,1,0],[x0+.5,y1,z0+.5],S.map(q=>[[x0+q[0],y1+.004,z0+q[1]],[x0+q[2],y1+.004,z0+q[3]]]),c,1);
  const Z={i,j,R,s:f=>shadeHex(base,f),t:(a,f)=>shadeHex(base,(f||1)*(1+(R()-.5)*2*a)),m:(c,a)=>shadeHex(c,1+(R()-.5)*2*a),
    F:(a,b,c,d,col,h)=>put([[a,b],[c,b],[c,d],[a,d]],col,h),P:(P,col,h,cl)=>{const q=cl?flmClip(P):P;if(q)put(q,col,h);},
    O:(u,v,r,col,n,h)=>{const P=[];for(let q=0;q<n;q++){const a=(q+.5)*Math.PI*2/n;P.push([u+Math.cos(a)*r,v+Math.sin(a)*r]);}put(P,col,h);},
    L:segs,G:(a,b,c)=>{const S=[];for(let n=0;n<a;n++)S.push([n/a,0,n/a,1]);for(let n=0;n<b;n++)S.push([0,n/b,1,n/b]);segs(S,c);},W:(d,c)=>{const S=[];for(let a=d;a<1;a+=d)S.push([a,0,a,1]);segs(S,c);},
    C:(H,c)=>{const S=[];for(let n=0;n<3;n++){const a=H[n],b=H[n+1];let t0=0,t1=1;for(const q of[0,1]){const d=b[q]-a[q];if(Math.abs(d)<1e-9){if(a[q]<0||a[q]>1)t1=-1;}else{const e=-a[q]/d,f=(1-a[q])/d;t0=Math.max(t0,Math.min(e,f));t1=Math.min(t1,Math.max(e,f));}}if(t1>t0)S.push([a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0,a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1]);}if(S.length)segs(S,c);}};
  D[3](Z);return p;};}
// 棚の絵：真上から見た1マスを、床の形そのものから描く
const FLMIC={};
function flmIcon(m){if(FLMIC[m])return FLMIC[m];const f0=FM[0],q=Math.floor(W/2)*L+Math.floor(L/2),i=Math.floor(L/2),j=Math.floor(W/2),pc=CFG.paint;let p;FM[0]=f0.slice();FM[0][q]=m;try{p=floorPart(0,i,j,1,-.1,0);}finally{FM[0]=f0;}
  const N=88,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),X=v=>[(v[0]-i+L/2)*N,(v[2]-j+W/2)*N];g.fillStyle=FLOORS[m].col;g.fillRect(0,0,N,N);
  const T=p.faces.filter(f=>f.n[1]>.9);T.sort((a,b)=>a.fc[1]-b.fc[1]);for(const f of T){g.fillStyle='rgb('+f.c.map(Math.round).join()+')';g.beginPath();f.v.forEach((v,n)=>g[n?'lineTo':'moveTo'](...X(v)));g.fill();}
  for(const l of p.lines||[]){g.strokeStyle=l.col;g.lineWidth=1.4;g.beginPath();for(const[a,b]of l.segs){g.moveTo(...X(a));g.lineTo(...X(b));}g.stroke();}
  return FLMIC[m]=c.toDataURL();}
function flmShelf(){const B=m=>`<button class="it" data-tool="floor${m}"><div class="sw flsw" style="background:url(${flmIcon(m)}) center/cover"></div>${FLOORS[m].name}<small>範囲</small></button>`;
  return FLMG.map((n,g)=>SEP(n)+B(g)+FLMX.map((d,q)=>d[0]===g?B(FLM0+q):'').join('')).join('');}
{const st=document.createElement('style');st.textContent='#items .it .flsw{width:44px;height:44px}';document.head.appendChild(st);}
