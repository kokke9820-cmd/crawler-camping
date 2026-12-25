'use strict';
/* ==== 車両を作る空間（作者の指示 2026-12-23「自由制作、各都市の車両改造をする空間をそれぞれ個別に設定したい。まずは自由制作画面を、一番フラットで簡単な設備の、車両整備やメカの整備をする空間に」） ====
   運転していないときに車両のまわりに描く部屋。場所ごとの違いは BAYS の表（色・壁ぞいの設備の並び）だけで決め、作り方は共通にする。
   自由制作と、旅で街に止まっている間は、どこも同じ整備工房（作者の決定 2026-12-23）。街の外は荒野の背景のまま。車庫の小さな絵（THUMBING）には描かない。
   部屋の大きさは車両の長さ・幅・高さに合わせて変わる。設備は壁ぎわに寄せ、車両のまわりは空ける。
   視点より手前になる壁は、そこの設備ごと消して、車両の作業を邪魔しない。屋根の骨組みは、視点が屋根より低いときだけ描く。
   明るさは点ごとの色に焼き込み、影の計算はしない。家具・エンジン・タイヤ・脚・パワードスーツは、ゲームの部品の形をそのまま使う。
   座標：壁ごとに a＝壁に沿う向き、y＝高さ、b＝壁から部屋の中へ。中心は a＝0 */
const BAYS={
  free:{n:'整備工房',floor:'#a19c91',wall:'#aeb0a2',dado:'#56675f',col:'#4a504c',beam:'#5b615b',line:'#d6a72e',out:['#26231f','#191715'],
    back:['work','engine','parts','weld','wheels','drums'],  // 車両の右どなりの壁（最初の視点の奥）
    face:['mech','parts','wheels','weld','work','drums'],
    rear:{end:['weld','store'],mid:['engine2','work','drums']},front:{door:1,end:['store','gas'],mid:['parts']}}};
const BAY={k:'',nk:'',f:0,m:null,g:[],a:[],t:0};
let BAYC=null,BAYCT=-1e9;// 旅では、街に止まっている間だけ出す。街かどうかは0.3秒ごとに調べる
function bayPlace(){if(BUILDMODE)return BAYS.free;const t=performance.now();if(t-BAYCT>300){BAYCT=t;let c=null;try{c=cityAt(VEH.x,VEH.z)||typeof baGar==="function"&&baGar();/* 自分の格納庫も（js/base-park.js） */}catch(e){}BAYC=c?BAYS.free:null;}return BAYC;}
const bayOn=()=>!!(gl&&!DRIVE.on&&!THUMBING&&!(PERF.on&&PERF.n>1)/* 重さの試験で何台も並べるときは荒野 */&&bayPlace());

/* ---- 部屋だけの軽い描き方 ----
   車両用の描き方は、塗装・傷み・人・風景をまとめて持っていて、画面いっぱいの床と壁に使うと重い。部屋に要る物だけの短い描き方を別に持つ。
   面の mt：15＝コンクリートの床と塗った線（目地・油のしみ・すれ）、16＝壁の塗った鉄板と柱（雨だれ・色むら・さび）。ほかは色と明るさだけ */
const BYVS=`#version 300 es
in vec3 aPos;in vec3 aNor;in vec3 aCol;in float aKind;in vec2 aWrap;uniform mat4 uVP;out vec3 q;out vec3 vN;out vec3 vC;out float vK;out float vM;
void main(){q=aPos;vN=aNor;vC=aCol;vK=aKind;vM=aWrap.x;gl_Position=uVP*vec4(aPos,1.);}`;
const BYFS=`#version 300 es
precision highp float;
in vec3 q;in vec3 vN;in vec3 vC;in float vK;in float vM;uniform vec3 uLight,uLD,uEye;uniform float uAlpha;out vec4 o;
float h3(vec3 p){p=fract(p*0.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 a=vC,n=normalize(vN),dx=dFdx(q),dy=dFdy(q);float gs=0.,id=floor(vM-20.+.001);
  if(id>15.5){
    float px=max(length(dx),length(dy)),km=1.-smoothstep(.02,.1,px),h1=q.x+q.z,bg=vn(vec3(h1*1.1,q.y*.9,4.)),st=vn(vec3(h1*9.,q.y*.7,2.)),md=km>0.?vn(vec3(h1*7.,q.y*7.,6.)):.5;
    a*=1.+(bg-.5)*.24+(md-.5)*.14*km;a*=1.-.2*smoothstep(.5,.85,st)*mix(.5,1.,km);a=mix(a,vec3(.30,.17,.10)*(.6+dot(a,vec3(.33))),smoothstep(.72,.84,bg*.4+md*.6)*.28*km);gs=.04;}
  else if(id>14.5){
    float px=max(length(dx),length(dy)),kf=1.-smoothstep(.004,.022,px),km=1.-smoothstep(.02,.1,px),lum=dot(a,vec3(.3,.59,.11)),mx=max(a.r,max(a.g,a.b)),pt=step(.3,(mx-min(a.r,min(a.g,a.b)))/max(mx,.01));
    float bg=vn(vec3(q.xz*.62,q.y+8.)),md=vn(vec3(q.xz*4.3,q.y+3.)),sk=vn(vec3(q.x*.55,q.z*4.6,5.)),fn=.5;if(kf>0.)fn=mix(.5,vn(vec3(q.xz*41.,1.)),kf);float oi=bg*.78+md*.22;
    a=mix(a,vec3(.42,.41,.385)*(lum*1.9),pt*smoothstep(.52,.80,md*.65+fn*.2+bg*.2)*.7);
    a*=1.+(bg-.5)*.3+(md-.5)*.12*km+(fn-.5)*.16;a=mix(a,a*vec3(.60,.57,.54),smoothstep(.68,.90,oi)*.8);a*=1.-.22*smoothstep(.58,.9,sk)*smoothstep(.35,.7,bg);
    vec2 jq=(.5-abs(fract(q.xz/4.)-.5))*4.;float j=min(jq.x,jq.y),jw=max(px,.004);a*=1.-(1.-smoothstep(.010,.012+jw*1.6,j))*mix(.6,.25,smoothstep(.01,.06,px));gs=.05+.10*smoothstep(.62,.8,oi);}
  if(vK>.5){o=vec4(vK<.8?a*min(uLight,vec3(1.)):a,uAlpha);return;}
  a=max(a,vec3(0.))*(.56+.44*max(0.,dot(n,uLD)))*uLight;if(vK>.05&&vK<.1)gs=.2;
  if(gs>0.)a+=pow(max(0.,dot(n,normalize(normalize(uEye-q)+uLD))),26.)*gs*uLight;o=vec4(a,uAlpha);}`;
glPre(BYVS,BYFS);let BYP=null;
const byMesh=P=>{const m={tri:mkVAO(BYP,LAY_MAIN,STRIDE),lin:mkVAO(PL,LAY_LINE,7)};return fillMesh(m,P,{});};
function byDraw(m,al){if(!m.tri.count)return;gl.uniform1f(BYP.u.uAlpha,al);gl.bindVertexArray(m.tri.vao);gl.drawArrays(gl.TRIANGLES,0,m.tri.count);}

/* ---- 形の道具 ---- */
const byC=(c,k)=>(typeof c==='string'?hx(c):c).map(v=>Math.max(0,Math.min(255,v*k)));
// 部品をまとめて動かす：sc 倍 → 上下に回す（rx） → 向き（ry） → 置き場所
function byXf(P,x,y,z,ry,rx,sc){const c=Math.cos(ry||0),s=Math.sin(ry||0),d=Math.cos(rx||0),e=Math.sin(rx||0),k=sc||1,R=n=>{const v=n[1]*d-n[2]*e,w=n[1]*e+n[2]*d;return[c*n[0]+s*w,v,-s*n[0]+c*w];},T=v=>{const q=R([v[0]*k,v[1]*k,v[2]*k]);return[q[0]+x,q[1]+y,q[2]+z];};
  return P.map(p=>{const o=Object.assign({},p);o.faces=p.faces.map(f=>{const g=Object.assign({},f,{v:f.v.map(T),n:R(f.n),fc:T(f.fc)});if(f.vn)g.vn=f.vn.map(q=>[...R(q),...q.slice(3)]);if(f.mt){const i=Math.floor(f.mt+1e-6);let a=(f.mt-i)/.95-(ry||0)/Math.PI;a-=Math.floor(a+1e-6);g.mt=i+Math.max(0,Math.min(.999,a))*.95;}return g;});return o;});}
// 点ごとの明るさ付きの1枚
const byF=(v,n,c,lit,mt)=>{const f=polyFace(v,c);f.n=n;f.c=hx(c);f.noInk=1;if(mt)f.mt=mt;f.vn=v.map(q=>[...n,...byC(c,lit(q)).map(t=>t/255)]);return f;};
const BYI={};
// 遠目で見えない小さな部品（びょう・ねじ）を省く。部屋の三角形を、車両より軽く保つため
const byLite=(P,m)=>P.filter(p=>{if(p.em)return true;const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const f of p.faces)for(const v of f.v)for(let i=0;i<3;i++){a[i]=Math.min(a[i],v[i]);b[i]=Math.max(b[i],v[i]);}return Math.max(b[0]-a[0],b[1]-a[1],b[2]-a[2])>=m;});
const BYOLD=new Set(['crates','drumrack','drum','pallet','gascyl','compressor','o2rack','fireext','welder','boxes','stool']);// 前の簡単な形で足りる物
// ゲームの家具・設備の形を、中心を原点にして取り出す
function byItem(t){if(BYI[t])return BYI[t];if(!ITEMS[t])return BYI[t]=[];const d=ITEMS[t],P=[],sc=CRANES.slice();try{buildItemParts({id:-9,t,i:0,j:0,r:0,lv:0,furnOld:BYOLD.has(t)?1:0},P);}catch(e){console.warn('工房の設備を作れません：'+t,e);}CRANES.length=0;CRANES.push(...sc);
  const o=g2w(0,0);return BYI[t]=byLite(byXf(P,-o[0]-d.w/2,-lvY(0),-o[1]-d.d/2),.05);}
const byTire=(t,R,w)=>{const k='tire'+t+R+w;return BYI[k]||(BYI[k]=byLite(tireParts(t,R,w),R*.2));};
const byEng=t=>BYI['eng'+t]||(BYI['eng'+t]=byLite(egBuild({t,i:0,j:0,r:0},ENGINES[t],0,0,0,ENGINES[t].h),.14));

/* ---- 壁ぞいの設備（1区画 およそ幅5.6m） ---- */
const BYMOD={
  // 作業台と工具の壁
  work(K){K.it('workbench',-1.45,.62);K.it('mechbench',.75,.62);K.it('toolchest',2.25,.6);K.it('stool',-1.2,1.55);K.lamp(-.4);},
  // 予備の部品の棚
  parts(K){K.it('partsshelf',-2.2,.6);K.it('partsshelf',-1.15,.6);K.it('rack2',.45,.6);K.it('crates',2.1,.7);K.it('boxes',1.5,1.7);K.lamp(0);},
  // 溶接と空気
  weld(K){K.it('compressor',-2.1,.7);K.it('welder',-.95,.7);K.it('o2rack',.2,.6);K.it('gascyl',1.25,.6);K.it('fireext',2.3,.55);K.lamp(0);},
  // タイヤの置き場：棚に立てた輪と、積んだ輪
  wheels(K){const R=.62,w=.42;for(const x of[-2.5,.35])for(const b of[.25,.85])K.B(x-.05,0,b-.04,x+.05,1.75,b+.04,'#4b5350');for(const y of[.16,.98])for(const b of[.25,.85])K.B(-2.55,y,b-.035,.4,y+.07,b+.035,'#c08a2a');
    for(let i=0;i<2;i++){K.add(byTire('mining',R,w),-1.8+i*1.4,.2+R,.55);}for(let i=0;i<3;i++)K.add(byTire('mining',.36,.3),-2.05+i*.95,1.04+.36,.55);
    let y=0;for(const [t,r,h] of[['mining',.78,.5],['mining',.78,.5],['mining',.7,.46]]){K.add(byTire(t,r,h),1.62,y+h/2,.95,0,Math.PI/2);y+=h+.01;}K.lamp(0);},
  // エンジンを吊る門型の台
  engine(K,t){K.gantry(3.6,3.3,1.5);const e=ENGINES[t||'i4'],y=1.05;K.add(byEng(t||'i4'),0,y,1.5);for(const x of[-.7,.7])K.M(x,y+e.h*.9,1.5,0,2.55,1.5,.03,'#8d8a80');K.C(0,2.5,1.5,.05,.22,'#c08a2a');
    for(const x of[-.75,.75]){K.B(x-.09,0,.95,x+.09,.12,2.05,'#6b5136');K.B(x-.07,.12,1.1,x+.07,.55,1.24,'#7a5e3e');K.B(x-.07,.12,1.76,x+.07,.55,1.9,'#7a5e3e');K.B(x-.08,.55,.98,x+.08,.67,2.02,'#6b5136');}K.it('toolchest',2.45,.65);K.lamp(-2.2);},
  engine2(K){BYMOD.engine(K,'motor');},
  // メカの整備：立てた枠にパワードスーツ、となりに外した脚
  mech(K){const c='#59625e',y='#c08a2a';for(const x of[-2.35,-.55]){K.B(x-.07,0,.2,x+.07,2.75,.34,c);K.B(x-.07,0,.34,x+.07,.12,1.75,c);K.M(x,1.2,.3,x,.1,1.5,.07,c);}K.B(-2.42,2.6,.2,-.48,2.75,.34,y);K.B(-2.3,.0,.45,-.6,.1,1.7,'#6d706a');K.B(-2.3,1.35,.22,-.6,1.45,.32,y);K.B(-2.42,2.65,.34,-2.28,2.75,1.1,c);K.B(-.62,2.65,.34,-.48,2.75,1.1,c);K.B(-2.42,2.65,1.0,-.48,2.75,1.1,c);
    for(const x of[-1.75,-1.15]){K.M(x,2.65,1.05,x,2.05,1.0,.025,'#8d8a80');}K.suit('ps_mono',-1.45,.1,1.05);
    const P=[];lgSeg(P,1.25,.42,'#8a7a4a',2,true);K.add(P,.75,1.02,.95);const Q=[];lgSeg(Q,1.1,.34,'#8a7a4a',2,true);K.add(Q,.85,1.02,1.75);for(const x of[.8,1.9])for(const b of[.75,1.95]){K.B(x-.05,0,b-.05,x+.05,.78,b+.05,c);}for(const x of[.8,1.9])K.B(x-.06,.7,.6,x+.06,.8,2.1,y);K.B(.6,.2,.72,2.1,.26,1.98,'#6b5136');K.lamp(-1.45);},
  // 部屋のすみ：奥行きの浅い物だけ（となりの壁の設備とぶつからない）
  store(K){K.it('crates',-1.5,.65);K.it('pallet',-.2,.7);K.it('boxes',1,.6);K.it('fireext',2.1,.55);},
  gas(K){K.it('gascyl',-1.2,.6);K.it('o2rack',-.1,.6);K.it('drum',1,.65);K.it('fireext',2.1,.55);},
  // 油と燃料
  drums(K){K.it('drumrack',-1.6,.75);K.it('drum',.05,.7);K.it('drum',.75,.65);K.it('drum',.45,1.35);K.it('pallet',2,.8);K.lamp(0);}};

/* ---- 組み立て ---- */
// 脚の車両で、足先が車体の外へ出る長さ
function bayExt(){try{if(!legMode())return 0;const G=legGeom();return G.under?0:Math.ceil((G.out||0)+(G.ro||0)+(G.rl||0)+(G.reach||0));}catch(e){return 0;}}
function bayBuild(B){let top=0;LV.forEach((a,k)=>{if(a.some(v=>v===1||v===2))top=k;});
  const ex=bayExt(),vl=Math.ceil((L+ex)/2)*2,vw=Math.ceil(W/2+ex)*2,vh=Math.ceil(lvY(top+1)),bw=5.8,nx=Math.max(3,Math.ceil((vl+11)/bw)),nz=Math.max(2,Math.ceil((vw+11.5)/bw)),mg=1.3,hw=nx*bw/2+mg,hd=nz*bw/2,H=Math.max(6,Math.min(30,vh+2.4)),F=FRONT;
    const wall=(ox,oz,ang,n,mods,door,mg)=>{const P=[],len=n*bw,le=len/2+mg,cs=Math.cos(ang),sn=Math.sin(ang),SU=[],occ=[],/* 設備の床の影 [場所, 半幅, 半奥行き] */W2=(a,b)=>[ox+cs*a+sn*b,oz-sn*a+cs*b];
    const lamps=[...Array(n).keys()].map(i=>(i-(n-1)/2)*bw),lampY=Math.min(4.4,H-1.4);
    const lit=q=>{let k=.60+.24*Math.min(1,q[1]/1.3)-.16*Math.max(0,(q[1]-lampY)/(H-lampY+.1));for(const a of lamps)k+=.45*Math.exp(-((q[0]-a)**2/3.6+(q[1]-lampY+1.1)**2/2.6));const e=le-Math.abs(q[0]);return k*(.72+.28*Math.min(1,e/1.6));};
    const Q=(a0,y0,a1,y1,b,c,mt)=>P.push(partOf([byF([[a0,y0,b],[a1,y0,b],[a1,y1,b],[a0,y1,b]],[0,0,1],c,lit,mt)]));
    const B3=(a0,y0,b0,a1,y1,b1,c,mt)=>{const p=boxPart(a0,y0,b0,a1,y1,b1,c);for(const f of p.faces){f.noInk=1;f.vn=f.v.map(q=>[...f.n,...byC(c,lit(q)*1.05).map(t=>t/255)]);if(mt)f.mt=mt;}P.push(p);};
    const tin=(a0,y0,a1,y1,c)=>{const ys=[y0,...(y0<2&&y1>2.4?[2]:[]),...(y1-y0>3?[(Math.max(2,y0)+y1)/2]:[]),y1],n=Math.max(1,Math.round((a1-a0)/.42)),p=(a1-a0)/n,X=[[0,0],[.3,0],[.45,.05],[.85,.05],[1,0]];for(let i=0;i<n;i++)for(let j=0;j<4;j++){const u0=a0+(i+X[j][0])*p,u1=a0+(i+X[j+1][0])*p,b0=X[j][1],b1=X[j+1][1],m=norm([-(b1-b0),0,u1-u0]);for(let q=0;q+1<ys.length;q++)P.push(partOf([byF([[u0,ys[q],b0],[u1,ys[q],b1],[u1,ys[q+1],b1],[u0,ys[q+1],b0]],m,c,lit,16)]));}};
    const K0=a0=>({it:(t,a,b,r)=>{const d=ITEMS[t];if(!d)return;P.push(...byXf(byItem(t),a0+a,0,b,Math.PI+(r||0)));occ.push([W2(a0+a,b),Math.max(d.w,.8)/2,Math.max(d.d,.8)/2,0]);},
      add:(q,a,y,b,ry,rx,sc)=>{P.push(...byXf(q,a0+a,y,b,ry,rx,sc));},B:(x0,y0,z0,x1,y1,z1,c)=>B3(a0+x0,y0,z0,a0+x1,y1,z1,c,16),M:(x0,y0,z0,x1,y1,z1,w,c)=>P.push(beamPart([a0+x0,y0,z0],[a0+x1,y1,z1],w,c)),
      C:(a,y,b,r,h,c)=>P.push(prismY(a0+a,b,r+.06,y,y+h,10,c)),lamp:()=>{},
      suit:(id,a,y,b)=>{const w=W2(a0+a,b);SU.push([id,w[0],y,w[1],ang-Math.PI/2]);occ.push([w,.6,.6]);},
      gantry(s,h,b){const c='#c08a2a';for(const x of[-s/2,s/2]){for(const t of[-1,1])this.M(x,.12,b+t*.85,x,h-.1,b+t*.12,.12,c);this.B(x-.06,.08,b-1,x+.06,.2,b+1,c);for(const t of[-1,1])P.push(prismY(a0+x,b+t*.92,.09,0,.12,10,'#2c2c2a'));this.B(x-.05,1.1,b-.6,x+.05,1.2,b+.6,c);}this.B(-s/2-.25,h-.1,b-.09,s/2+.25,h+.14,b+.09,c);this.B(-.2,h-.34,b-.14,.2,h-.08,b+.14,'#4a504c');this.M(0,h-.3,b,0,2.7,b,.035,'#8d8a80');occ.push([W2(a0,b),1.4,.8]);}});
    // 壁：腰の高さまで塗った板、上は波板、いちばん上に窓の帯
    const winY=H-1.5,hasWin=H>5.4;for(let i=0;i<n;i++){const a0=i?-len/2+i*bw:-le,a1=i<n-1?-len/2+(i+1)*bw:le,dr=door&&Math.abs(i-(n-1)/2)<door/2;const dh=Math.min(H-1.2,Math.max(4.4,vh+.8));
      if(dr){// 巻き上げ戸：よこ長の板
        for(let y=0;y<dh-.01;y+=.32){const y1=Math.min(dh,y+.32);P.push(partOf([byF([[a0,y,.02],[a1,y,.02],[a1,y+(y1-y)*.7,.07],[a0,y+(y1-y)*.7,.07]],norm([0,-.05,.22]),B.dado,lit,16),byF([[a0,y+(y1-y)*.7,.07],[a1,y+(y1-y)*.7,.07],[a1,y1,.02],[a0,y1,.02]],norm([0,.05,.1]),B.dado,lit,16)]));}
        if(H>dh)tin(a0,dh,a1,H,B.wall);continue;}
      Q(a0,0,a1,.35,.09,'#8b877d',15);P.push(partOf([byF([[a0,.35,.09],[a1,.35,.09],[a1,.35,0],[a0,.35,0]],[0,1,0],'#8b877d',lit)]));
      Q(a0,.35,(a0+a1)/2,1.35,.03,B.dado,16);Q((a0+a1)/2,.35,a1,1.35,.03,B.dado,16);B3(a0,1.33,0,a1,1.41,.07,B.line,16);
      if(hasWin&&!door){tin(a0,1.41,a1,winY-.5,B.wall);const w0=a0+.5,w1=a1-.5;tin(a0,winY+.5,a1,H,B.wall);Q(a0,winY-.5,w0,winY+.5,0,B.wall,16);Q(w1,winY-.5,a1,winY+.5,0,B.wall,16);
        P.push(partOf([Object.assign(polyFace([[w0,winY-.45,.01],[w1,winY-.45,.01],[w1,winY+.45,.01],[w0,winY+.45,.01]],'#c9d3cf'),{n:[0,0,1],noInk:1})],{sun:1}));for(let q=0;q<=5;q++){const x=w0+(w1-w0)*q/5;B3(x-.03,winY-.5,0,x+.03,winY+.5,.07,B.col);}for(const y of[winY-.5,winY,winY+.5])B3(w0,y-.03,0,w1,y+.03,.08,B.col);}
      else tin(a0,1.41,a1,H,B.wall);}
    for(let i=0;i<=n;i++){const a=i===0?-le:i===n?le:-len/2+i*bw,inD=door&&Math.abs(a)<door*bw/2-.1;if(inD)continue;// 柱：H形鋼
      B3(a-.14,0,.12,a+.14,H,.16,B.col,16);B3(a-.14,0,.34,a+.14,H,.38,B.col,16);B3(a-.03,0,.16,a+.03,H,.34,B.col,16);B3(a-.22,0,.06,a+.22,.05,.46,B.col,16);for(let y=.05;y<1.25;y+=.3)B3(a-.145,y,.115,a+.145,y+.15,.385,B.line,16);}
    B3(-le,H-.12,.06,le,H+.12,.4,B.beam,16);
    if(door){const d=door*bw/2,dh=Math.min(H-1.2,Math.max(4.4,vh+.8));B3(-d,dh-.1,.05,d,dh+.42,.62,B.beam,16);for(const s of[-1,1]){B3(s*d-.13,0,.02,s*d+.13,dh,.2,B.line,16);for(let y=.2;y<dh-.2;y+=.6)B3(s*d-.135,y,.015,s*d+.135,y+.3,.205,'#2b2a27',16);}}
    // 灯り：柱の間の壁の灯り
    lamps.forEach((a,i)=>{const dr=door&&Math.abs(i-(n-1)/2)<door/2;if(dr)return;B3(a-.04,lampY,.0,a+.04,lampY+.08,.42,B.col);const y=lampY-.02;const c='#4e5a55',N=12;const f=[];for(let q=0;q<N;q++){const t0=q/N*Math.PI*2,t1=(q+1)/N*Math.PI*2,p=(r,h,t)=>[a+Math.cos(t)*r,h,.42+Math.sin(t)*r];f.push(polyFace([p(.07,y+.12,t0),p(.07,y+.12,t1),p(.24,y-.08,t1),p(.24,y-.08,t0)],c,[a,y-.1,.42]));}P.push(partOf(f));P.push(boxPart(a-.13,y-.09,.29,a+.13,y-.05,.55,'#fff2d2',{em:1}));});
    // 設備
    lamps.forEach((a,i)=>{if(door&&Math.abs(i-(n-1)/2)<door/2)return;const e=i===0||i===n-1,m=Array.isArray(mods)?mods[i%mods.length]:e?mods.end[i?1:0]:mods.mid[(i-1)%mods.mid.length];if(BYMOD[m])BYMOD[m](K0(a));});
    if(mg){const K=K0(0),b=hd-vw/2-2.15;for(const s of[-1,1])K.it('lf_tripod',s*(vl/2+.7),b);}
    const O=byXf(P,ox,0,oz,ang);// 影：ふちへ薄くなるよう、大きさの違う板を重ねる。壁といっしょに消える
    const SH=[];for(const [c,a,b] of occ)for(let q=0;q<8;q++){const e=q*.075-.2,y=.008+q*.0008,A=a+e,D=b+e,V=(u,v)=>[c[0]+cs*u+sn*v,y,c[1]-sn*u+cs*v];const f=polyFace([V(-A,-D),V(A,-D),V(A,D),V(-A,D)],'#0c0a08');f.n=[0,1,0];f.noInk=1;SH.push(f);}
    return{P:O,n:[sn,cs],o:[ox,oz],su:SU,sh:SH};};
  const S=[wall(0,-hd,0,nx,B.back,0,mg),wall(0,hd,Math.PI,nx,B.face,0,mg),wall(-F*hw,0,F*Math.PI/2,nz,B.rear,0,0),wall(F*hw,0,-F*Math.PI/2,nz,B.front,B.front.door?Math.min(nz,Math.max(1,Math.ceil((vw+1)/bw))):0,0)];
  // ---- 床：車両の下と壁ぎわ・設備の下を暗く、灯りの下を明るく焼き込む ----
  const sm=(e0,e1,x)=>{const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return t*t*(3-2*t);},rd=(x,z,a,b)=>Math.hypot(Math.max(0,Math.abs(x)-a),Math.max(0,Math.abs(z)-b));
  const flit=q=>{const x=q[0],z=q[2];let k=.86+.2*Math.exp(-(rd(x,z,vl/2,vw/2)**2)/18);const e=Math.min(hw-Math.abs(x),hd-Math.abs(z));k*=.72+.28*sm(0,2.4,e);const u=rd(x,z,L/2-.5,W/2-.4);k*=1-.52*(1-sm(0,1.7,u));return k;};
  const G=[],st=Math.max(.55,Math.sqrt(hw*hd*4/5200)),ax=Math.ceil(hw*2/st),az=Math.ceil(hd*2/st),X=i=>-hw+i*2*hw/ax,Z=j=>-hd+j*2*hd/az;
  const cc=[];for(let j=0;j<=az;j++)for(let i=0;i<=ax;i++)cc.push([0,1,0,...byC(B.floor,flit([X(i),0,Z(j)])).map(t=>t/255)]);
  for(let j=0;j<az;j++)for(let i=0;i<ax;i++){const f=polyFace([[X(i),-.012,Z(j)],[X(i+1),-.012,Z(j)],[X(i+1),-.012,Z(j+1)],[X(i),-.012,Z(j+1)]],B.floor);f.n=[0,1,0];f.noInk=1;f.mt=15;const w=ax+1;f.vn=[cc[j*w+i],cc[j*w+i+1],cc[(j+1)*w+i+1],cc[(j+1)*w+i]];G.push(f);}
  const skirt=(v,n)=>G.push(byF(v,n,'#6f6b62',()=>.6,15));for(const s of[-1,1]){skirt([[-hw,-.4,s*hd],[hw,-.4,s*hd],[hw,-.012,s*hd],[-hw,-.012,s*hd]],[0,0,s]);skirt([[s*hw,-.4,-hd],[s*hw,-.4,hd],[s*hw,-.012,hd],[s*hw,-.012,-hd]],[s,0,0]);}
  // 床の線：車両を置く枠と、戸口への通路
  const ln=(x0,z0,x1,z1,c)=>{const n=Math.max(1,Math.ceil(Math.max(x1-x0,z1-z0)/1.2)),al=x1-x0>z1-z0;for(let i=0;i<n;i++){const a=al?[x0+(x1-x0)*i/n,z0,x0+(x1-x0)*(i+1)/n,z1]:[x0,z0+(z1-z0)*i/n,x1,z0+(z1-z0)*(i+1)/n];G.push(byF([[a[0],.004,a[1]],[a[2],.004,a[1]],[a[2],.004,a[3]],[a[0],.004,a[3]]],[0,1,0],c||B.line,flit,15));}};
  const bx=vl/2+1.5,bz=vw/2+1.5,t=.12;ln(-bx,-bz,bx,-bz+t);ln(-bx,bz-t,bx,bz);ln(-bx,-bz+t,-bx+t,bz-t);ln(bx-t,-bz+t,bx,bz-t);
  for(const s of[-1,1]){const z=s*(vw/2+1.5);if(F>0)ln(bx+.3,z-t/2,hw-.5,z+t/2);else ln(-hw+.5,z-t/2,-bx-.3,z+t/2);}
  for(const sx of[-1,1])for(const sz of[-1,1])for(let q=0;q<5;q++){const x=sx*(bx-.35-q*.34),z=sz*(bz-.2);G.push(byF([[x,.006,z],[x+.17,.006,z],[x+.17-sx*.2,.006,z-sz*.34],[x-sx*.2,.006,z-sz*.34]],[0,1,0],B.line,flit,15));}
  // ---- 屋根の骨組み ----
  const R=[],bc=B.beam,Hr=H+1.1;for(let i=0;i<=nx;i++){const x=i===0?-hw:i===nx?hw:-nx*bw/2+i*bw;R.push(beamPart([x,H,-hd],[x,H,hd],.16,bc),beamPart([x,Hr,-hd],[x,Hr,hd],.16,bc));const n=Math.max(4,Math.round(hd*2/1.8));for(let q=0;q<n;q++){const z0=-hd+q*2*hd/n,z1=z0+2*hd/n;R.push(beamPart([x,q%2?Hr:H,z0],[x,q%2?H:Hr,z1],.09,bc));}
    if(i<nx)for(const z of nz>2?[-hd*.42,hd*.42]:[0]){const c=-nx*bw/2+(i+.5)*bw;R.push(beamPart([c,Hr,z],[c,H-.35,z],.03,'#2c2c2a'),prismY(c,z,.34,H-.55,H-.33,14,'#4e5a55'),boxPart(c-.2,H-.58,z-.2,c+.2,H-.55,z+.2,'#fff2d2',{em:1}));}}
  {const f=[],n=Math.ceil(hd*2/1.2);for(let i=0;i<nx;i++)for(let q=0;q<n;q++){const x=-hw+i*2*hw/nx,x1=x+2*hw/nx,z=-hd+q*2*hd/n,z1=z+2*hd/n,sk=q%4===2;f.push(byF([[x,Hr+.1,z],[x1,Hr+.1,z],[x1,Hr+.1,z1],[x,Hr+.1,z1]],[0,-1,0],sk?'#c2ccc8':'#6d6c62',()=>sk?1:.62));}R.push(partOf(f));}
  BAY.g.forEach(g=>{freeMesh(g.m);freeMesh(g.sh);freeMesh(g.sm);});BAY.g=[];
  const mk=byMesh;BAY.floor={m:mk([partOf(G)])};S.forEach((s,i)=>BAY.g.push({m:mk(s.P),n:s.n,o:s.o,su:s.su,sh:mk([partOf(s.sh)]),a:BAY.a[i]==null?1:BAY.a[i]}));BAY.g.push({m:mk(R),roof:H,a:BAY.a[4]||0});BAY.dim=[hw,hd,H];}

// 部屋を描く。late＝0：車両より先（すき間なく見えている壁）、1：車両の後（消えかけの壁）
function bayDraw(late,sky){if(!BYP)BYP=mkProg(BYVS,BYFS);const B=bayPlace(),t=performance.now();
  if(!late){if(!BAY.g.length||BAY.nk!==BAY.k||!(BAY.f=(BAY.f+1)%12)){/* 大きさが変わったかは、12コマに1回だけ調べる */let top=0;LV.forEach((a,k)=>{if(a.some(v=>v===1||v===2))top=k;});const k=[Math.ceil(L/2),Math.ceil(W/2),L,W,bayExt(),top,Math.ceil(lvY(top+1)),FRONT,B.n].join();
    if(k!==BAY.k){if(!BAY.g.length||BAY.nk===k&&t-BAY.nt>250){if(BAY.floor)freeMesh(BAY.floor.m);bayBuild(B);BAY.k=BAY.nk=k;}else if(BAY.nk!==k){BAY.nk=k;BAY.nt=t;}}else BAY.nk=k;}
    const dt=Math.min(.1,(t-BAY.t)/1000);BAY.t=t;BAY.g.forEach((g,i)=>{const want=g.roof?eye[1]<g.roof-.3:(eye[0]-g.o[0])*g.n[0]+(eye[2]-g.o[1])*g.n[1]>2.4;g.a=Math.max(0,Math.min(1,g.a+(want?dt:-dt)*5));BAY.a[i]=g.a;});}
  const U=BYP.u,use=()=>gl.useProgram(BYP.p),SM=[];use();gl.uniformMatrix4fv(U.uVP,false,VPm);gl.uniform3fv(U.uLight,sky.light);gl.uniform3fv(U.uLD,LDC);gl.uniform3fv(U.uEye,eye);
  if(!late)byDraw(BAY.floor.m,1);
  for(const g of BAY.g){if(g.a<.02||(g.a<1)!==!!late)continue;if(g.sh){gl.depthMask(false);byDraw(g.sh,g.a*.075);gl.depthMask(true);}byDraw(g.m,g.a);
    // パワードスーツ：形を読み終えたら、節をまとめて1つの形にして、車両と同じ描き方（絵を貼る）で描く
    if(g.su&&g.su.length&&typeof psMove==='function'){if(!g.sm){const P=[];let ok=1;for(const [id,x,y,z,r] of g.su){const S=PSA[id];if(!S)psLoad(id);if(!S||S.st!==2){ok=0;continue;}const M=M4.mul(M4.tr(x,y,z),M4.ry(r));for(const [q,m] of psPose(id,{kind:'stand'}))if(!psGear(q))psMove(psParts(id,q),M4.mul(M,m),-9,P);}if(ok){g.sm=fillMesh(mkMesh(),P,{});use();}}
      if(g.sm)SM.push(g);}}
  useMain(sky.light,true);if(SM.length){gl.uniform1f(PM.u.uTravel,0);for(const g of SM)drawMesh(g.sm,MODEL_ID,{alpha:g.a,noLines:1});gl.uniform1f(PM.u.uTravel,travel);}gl.bindVertexArray(null);}
// 部屋の明るさ：昼は外の光、夜も灯りで手元が見える
const bayLight=sky=>lerp3(sky.light,[1,.98,.95],.6);
function bayBack(c){const B=bayPlace(),g=c.createLinearGradient(0,0,0,CH);g.addColorStop(0,B.out[0]);g.addColorStop(1,B.out[1]);c.fillStyle=g;c.fillRect(0,0,CW,CH);}
Object.assign(BAYH,{on:bayOn,draw:bayDraw,light:bayLight,back:bayBack});// core.js の差し込み口へ入れる
