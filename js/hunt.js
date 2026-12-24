'use strict';
/* ==== 狩り（作者の指示 2026-12-24「車の武器で生物を攻撃して、残骸から回収するシステムにします」） ====
   荒野を走っていると、ときどき獲物の群れが前の方に現れる。火器管制席のある車両は「撃つ」で武器が自動でねらい、腕の武器は近づくと自動で打つ。
   倒した獲物のそばで止まり、残骸から肉を回収する。砲弾やミサイルで倒すと、肉が減る。獲物は車両を襲わず、逃げるだけ。
   撃つ・当たる・傷む仕組みは射撃の試験と同じ（vehicle.js の CB）。ねらう1頭を CB.opp に入れる。動き・形・群れだけをここで持つ。
   新しい獲物は HUK に1行と、huShape に形を足す。中の座標：x＝前、y＝上、z＝右 */
const HUK={ // meat 肉の食数・hp 場所ごとの耐久・mm 皮の厚さ・walk/run 速さ(m/s)・n 群れの数・see 逃げ始める距離・hl hw H 当たる箱
  bird:{n:'荒野の走り鳥',meat:6,hp:28,mm:2,walk:1.6,run:17,num:[2,4],see:110,hl:.9,hw:.5,H:2.3,cl:.8,cyc:2.6},
  ibex:{n:'大角カモシカ',meat:12,hp:55,mm:3,walk:1.3,run:14,num:[2,3],see:130,hl:1.2,hw:.45,H:2.1,cl:.6,cyc:2.2},
  liz:{n:'岩トカゲ',meat:20,hp:120,mm:9,walk:.9,run:8,num:[1,1],see:70,hl:2.1,hw:.75,H:1,cl:.1,cyc:1.7}};
const HU={L:[],k:'',next:60,day:-1,cnt:0,go:0,on:false,mesh:{}};
const HUR={day:3,gap:[45,100],far:[190,300],lost:650,keep:24,hours:.5}; // 1日に出る群れの数・次に出るまでの秒・出る遠さ・見失う遠さ・残骸が残る時間・回収にかかる時間
/* ---- 形 ---- */
const huN=(x,y,z)=>{const h=(a,b,c)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s);},i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=v=>v*v*(3-2*v),u=f(x-i),v=f(y-j),w=f(z-k);let r=0;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=h(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r;};
// 太さの変わる管。pts＝[x,y,z,縦の半径,横の半径]。間はなめらかにつなぐ。col(点,長さの割合,まわりの上下-1〜1)＝色
function huTube(pts,seg,sub,col){const Q=[],c4=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),P=pts,n=P.length;
  for(let i=0;i<n-1;i++)for(let s=0;s<sub;s++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)];Q.push(b.map((_,k)=>{const v=c4(a[k],b[k],c[k],d[k],s/sub);return k>2?Math.max(.002,v):v;}));}Q.push(P[n-1].slice());
  const R=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],t=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),rf=Math.abs(t[2])>.85?[1,0,0]:[0,0,1],k=t[0]*rf[0]+t[1]*rf[1]+t[2]*rf[2],s=norm([rf[0]-t[0]*k,rf[1]-t[1]*k,rf[2]-t[2]*k]),u=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],o=[];
    for(let j=0;j<seg;j++){const w=j/seg*Math.PI*2,cw=Math.cos(w),sw=Math.sin(w),p=[0,1,2].map(e=>q[e]+s[e]*cw*q[4]+u[e]*sw*q[3]),m=norm([0,1,2].map(e=>s[e]*cw/Math.max(.01,q[4])+u[e]*sw/Math.max(.01,q[3])));o.push({p,m,c:col(p,i/(Q.length-1),m[1])});}return o;}),F=[];
  for(let i=0;i<R.length-1;i++)for(let j=0;j<seg;j++){const e=(j+1)%seg,V=[R[i][j],R[i+1][j],R[i+1][e],R[i][e]],fc=[0,1,2].map(k=>V.reduce((a,v)=>a+v.p[k]/4,0));F.push({v:V.map(v=>v.p),pn:V.map(v=>v.m),pc:V.map(v=>v.c),n:V[0].m,c:V[0].c,s:1,fc});}
  return partOf(F);}
const huMix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t,0,1)),huBall=(x,y,z,r,c)=>huTube([[x-r,y,z,.002,.002],[x-r*.7,y,z,r*.7,r*.7],[x,y,z,r,r],[x+r*.7,y,z,r*.7,r*.7],[x+r,y,z,.002,.002]],8,1,()=>c);
/* 1種類の形：body 胴・neck 首と頭（つけ根 at）・tail しっぽ・legs 脚（つけ根 at、太もも U、すね D、ひざの位置 kn、歩きのずれ ph） */
function huShape(k){const no=(p,f)=>huN(p[0]*f+9,p[1]*f+5,p[2]*f+7);
  if(k==='ibex'){const top=[150,112,72],low=[214,192,152],dk=[74,52,38],fur=(p,t,u)=>huMix(huMix(huMix(top,low,.45-u*.75),dk,(no(p,9)-.62)*1.5),dk,p[1]>1.36&&u>.8?.55:0),leg=(p)=>huMix(huMix(top,dk,(.62-p[1])*1.6),low,(no(p,12)-.6)*.8),horn=(p,t)=>huMix([92,78,62],[48,40,34],Math.sin(t*70)*.5+.5);
    const B=[huTube([[-.98,1.13,0,.02,.02],[-.93,1.14,0,.16,.12],[-.74,1.13,0,.28,.22],[-.4,1.09,0,.3,.26],[0,1.05,0,.33,.29],[.34,1.07,0,.36,.27],[.6,1.17,0,.31,.21],[.78,1.28,0,.2,.13],[.86,1.34,0,.02,.02]],18,4,fur),huTube([[-.92,1.24,0,.05,.04],[-1.06,1.22,0,.045,.04],[-1.14,1.08,0,.02,.02]],8,3,()=>dk)];
    const H=[huTube([[-.12,-.14,0,.2,.13],[.06,.06,0,.21,.135],[.2,.28,0,.155,.105],[.29,.46,0,.125,.09],[.4,.55,0,.125,.095],[.53,.52,0,.105,.08],[.68,.43,0,.075,.06],[.78,.37,0,.06,.052],[.82,.34,0,.01,.01]],16,4,(p,t,u)=>huMix(fur(p,t,u),dk,t>.93?.9:t>.6&&u>.6?.5:0)),huTube([[.62,.5,0,.03,.03],[.6,.38,0,.045,.032],[.57,.25,0,.03,.022],[.53,.13,0,.004,.004]],8,3,()=>dk)];
    for(const s of[-1,1]){H.push(huTube([[.38,.62,s*.045,.05,.04],[.3,.86,s*.08,.047,.036],[.1,1.03,s*.13,.04,.03],[-.14,1.02,s*.19,.03,.022],[-.32,.86,s*.23,.018,.014],[-.36,.76,s*.24,.004,.004]],10,7,horn));H.push(huTube([[.3,.56,s*.08,.02,.03],[.24,.59,s*.17,.03,.045],[.17,.58,s*.25,.004,.006]],8,3,()=>top));H.push(huBall(.47,.555,s*.075,.022,[18,14,10]));}
    const legs=[];for(const s of[-1,1]){legs.push({at:[.42,1.0,s*.15],kn:[.02,-.47,0],ph:s>0?0:.5,U:[huTube([[0,.12,0,.15,.08],[0,0,0,.14,.085],[-.02,-.2,0,.085,.06],[.02,-.47,0,.05,.045]],10,4,p=>leg([p[0],p[1]+1,p[2]]))],D:[huTube([[0,.02,0,.05,.045],[0,-.2,0,.034,.032],[0,-.4,0,.038,.034],[.03,-.46,0,.045,.042]],10,3,p=>leg([p[0],p[1]+.5,p[2]])),huTube([[.02,-.44,0,.045,.042],[.05,-.52,0,.065,.05],[.06,-.535,0,.002,.002]],8,2,()=>[34,28,24])]});
      legs.push({at:[-.66,1.05,s*.15],kn:[-.1,-.56,0],b:1,ph:s>0?.5:0,U:[huTube([[-.02,.12,0,.18,.09],[.02,-.04,0,.2,.1],[.1,-.28,0,.11,.07],[-.1,-.56,0,.048,.042]],10,4,p=>leg([p[0],p[1]+1,p[2]]))],D:[huTube([[-.01,.03,0,.05,.042],[.02,-.2,0,.034,.032],[.05,-.36,0,.038,.034],[.07,-.42,0,.045,.042]],10,3,p=>leg([p[0],p[1]+.5,p[2]])),huTube([[.06,-.4,0,.045,.042],[.1,-.475,0,.065,.05],[.11,-.49,0,.002,.002]],8,2,()=>[34,28,24])]});}
    return{B,H,at:[.66,1.18,0],graze:-1.15,legs};}
  if(k==='bird'){const dk=[58,48,42],br=[122,96,70],pl=[196,178,146],sk=[176,120,92],fe=(p,t,u)=>huMix(huMix(dk,br,no(p,10)*1.1),pl,(no(p,16)-.62)*1.6);
    const B=[huTube([[-.62,1.42,0,.03,.03],[-.5,1.4,0,.19,.17],[-.22,1.36,0,.31,.28],[.1,1.34,0,.33,.3],[.38,1.4,0,.23,.2],[.52,1.48,0,.12,.1],[.58,1.5,0,.01,.01]],18,4,fe)];
    for(let q=0;q<46;q++){const r=q/46,s=q%2?1:-1,a=.15+huN(q*3.1,2,1)*1.25,x=.3-r*.8,rr=.31*Math.sqrt(Math.max(.1,1-Math.pow((x+.05)/.62,2))),y=1.37+Math.sin(a)*rr*1.02,z=s*Math.cos(a)*rr*.95,l=.24+.14*r,c=huMix(huMix(dk,br,huN(q,1,5)*1.2),pl,huN(q,7,2)>.72?.7:.05);B.push(huTube([[x,y,z,.006,.02],[x-l*.4,y+.02,z*1.08,.014,.06],[x-l*.8,y-.03,z*1.14,.01,.045],[x-l,y-.07,z*1.16,.003,.006]],6,2,(p,t)=>huMix(c,dk,t<.25?.5:0)));}
    for(let q=0;q<13;q++){const w=(q-6)/6,c=q%3?huMix(pl,br,huN(q,3,3)*.7):dk;B.push(huTube([[-.48,1.46,w*.1,.02,.04],[-.72,1.6-Math.abs(w)*.1,w*.22,.02,.07],[-.95,1.52-Math.abs(w)*.16,w*.32,.016,.075],[-1.08,1.34-Math.abs(w)*.14,w*.37,.004,.02]],6,3,(p,t)=>huMix(c,dk,.4-t)));}
    const H=[huTube([[-.1,-.1,0,.11,.1],[.05,.03,0,.09,.075],[.15,.24,0,.052,.05],[.13,.48,0,.043,.042],[.14,.68,0,.045,.042],[.21,.79,0,.072,.06],[.3,.8,0,.07,.058],[.37,.78,0,.04,.045],[.39,.78,0,.01,.01]],14,4,(p,t,u)=>huMix(huMix(sk,dk,t<.3?1-t*2.6:0),dk,(no(p,22)-.6)*1.2)),huTube([[.34,.795,0,.032,.04],[.44,.785,0,.022,.034],[.52,.765,0,.004,.01]],8,3,()=>[66,58,50])];
    for(let q=0;q<7;q++)H.push(huTube([[.22-q*.02,.85,0,.006,.006],[.16-q*.03,.95+.02*q,(q%3-1)*.03,.008,.012],[.08-q*.035,.98,(q%3-1)*.05,.002,.003]],5,2,()=>dk));for(const s of[-1,1])H.push(huBall(.3,.82,s*.055,.017,[20,14,8]));
    const legs=[];for(const s of[-1,1]){const D=[huTube([[-.01,.03,0,.045,.04],[.03,-.25,0,.027,.026],[.07,-.52,0,.028,.028],[.08,-.59,0,.032,.03]],10,3,(p)=>huMix(sk,dk,Math.sin(p[1]*90)*.18+.15))];for(const [a,l] of[[0,.25],[.42,.17],[-.38,.16]])D.push(huTube([[.07,-.58,0,.03,.028],[.07+l*.5,-.61,a*l*.5,.022,.024],[.07+l,-.635,a*l,.006,.01]],8,2,(p,t)=>t>.8?[30,26,22]:sk));
      legs.push({at:[0,1.24,s*.15],kn:[-.12,-.6,0],b:1,ph:s>0?0:.5,U:[huTube([[0,.08,0,.14,.09],[.05,-.08,0,.15,.095],[.07,-.3,0,.09,.065],[-.12,-.6,0,.042,.038]],10,4,(p,t)=>huMix(sk,dk,t<.35?.8:.12+(no(p,20)-.5)*.6))],D});}
    return{B,H,at:[.46,1.44,0],graze:-1.9,legs};}
  const g1=[134,112,82],g2=[78,66,52],g3=[190,166,122],sc=(p,t,u)=>huMix(huMix(huMix(g1,g2,no(p,5)*1.5-.45),g3,u<-.3?.8:(no(p,14)-.66)*1.6),g2,Math.sin(p[0]*7+Math.sin(p[2]*4))>.55&&u>-.2?.45:0);
  const B=[huTube([[-1.0,.42,0,.17,.19],[-.75,.45,0,.23,.29],[-.2,.48,0,.29,.42],[.3,.48,0,.28,.4],[.7,.48,0,.22,.28],[.95,.5,0,.18,.22],[1.0,.5,0,.01,.01]],20,5,sc)];
  const spike=(x,y,z,h,l)=>huTube([[x+l*.5,y-.03,z,l*.6,.035],[x,y+h*.45,z*1.03,l*.35,.024],[x-l*.6,y+h,z*1.06,.004,.004]],6,2,(p,t)=>huMix(g2,g3,t));
  for(let q=0;q<13;q++){const x=.82-q*.145,m=1-Math.pow((x-.05)/1.25,2);B.push(spike(x,.46+.29*Math.sqrt(Math.max(.1,m)),0,.1+.07*m,.08));for(const s of[-1,1])B.push(spike(x-.05,.5+.17*m,s*.36*Math.sqrt(Math.max(.1,m)),.05,.06));}
  const H=[huTube([[-.12,0,0,.17,.2],[.08,.02,0,.17,.21],[.26,.03,0,.17,.24],[.44,.01,0,.13,.19],[.64,-.03,0,.09,.13],[.76,-.05,0,.05,.08],[.79,-.05,0,.01,.01]],18,4,sc),huTube([[.1,-.12,0,.05,.16],[.4,-.12,0,.05,.15],[.68,-.115,0,.035,.085],[.74,-.1,0,.005,.01]],14,3,()=>g3)];
  for(const s of[-1,1]){H.push(huTube([[.28,.13,s*.14,.03,.03],[.4,.16,s*.145,.05,.045],[.5,.12,s*.13,.02,.02]],8,3,()=>g2));H.push(huBall(.4,.135,s*.18,.03,[214,150,40]));H.push(huBall(.412,.135,s*.2,.016,[14,10,8]));for(let q=0;q<4;q++)H.push(spike(.08-q*.05,.06-q*.03,s*(.2+q*.01),.07,.06));}
  const T=[huTube([[.12,0,0,.17,.19],[-.2,-.02,0,.15,.16],[-.65,-.1,0,.11,.11],[-1.1,-.2,0,.07,.065],[-1.6,-.3,0,.03,.03],[-1.85,-.33,0,.005,.005]],14,5,sc)];for(let q=0;q<9;q++)T.push(spike(-.05-q*.15,.14-q*.028,0,.09-q*.007,.06));
  const legs=[];for(const [x,b,ph] of[[.62,0,0],[-.72,1,.5]])for(const s of[-1,1]){const D=[huTube([[0,.02,0,.075,.075],[.02,-.16,s*.05,.06,.06],[.04,-.31,s*.07,.055,.06]],10,3,sc)];for(let q=0;q<4;q++){const a=-.5+q*.42;D.push(huTube([[.03,-.31,s*.07,.04,.035],[.03+Math.cos(a)*.13,-.33,s*(.07+Math.sin(a)*.12),.028,.026],[.03+Math.cos(a)*.25,-.355,s*(.07+Math.sin(a)*.22),.005,.006]],7,2,(p,t)=>t>.75?[34,28,24]:g2));}
    legs.push({at:[x,.44,s*.27],kn:[b?-.1:.02,-.06,s*.34],sp:1,ph:s>0?ph:(ph+.5)%1,U:[huTube([[0,.02,-s*.05,.12,.14],[0,.02,s*.12,.1,.12],[b?-.1:.02,-.06,s*.34,.07,.075]],10,4,sc)],D});}
  return{B,H,at:[.92,.52,0],graze:-.18,T,ta:[-.98,.43,0],legs};}
function huMesh(k){let G=HU.mesh[k];if(G)return G;const S=huShape(k),f=p=>fillMesh(mkMesh(),p,{});G=HU.mesh[k]={B:f(S.B),H:f(S.H),T:S.T?f(S.T):null,at:S.at,ta:S.ta,graze:S.graze,legs:S.legs.map(l=>({U:f(l.U),D:f(l.D),at:l.at,kn:l.kn,ph:l.ph,sp:l.sp,b:l.b}))};
  if(!HU.sh){const F=[],c=[14,11,9];for(let i=0;i<16;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;F.push(polyFace([[0,0,0],[Math.cos(a),0,Math.sin(a)],[Math.cos(b),0,Math.sin(b)]],c,[0,-1,0]));}HU.sh=f([partOf(F)]);}return G;}
/* ---- 描く ---- */
function huOne(O,WM){const G=huMesh(O.an),K=O.K,dead=O.dead,p=O.ph*Math.PI*2,A=O.amp,run=clamp(O.v/K.run,0,1),low=O.an==='liz';
  const OM=M4.mul(WM,M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-O.h),M4.mul(M4.rz(O.pt||0),M4.rx(O.rl||0))))),f=O.fall||0;
  drawMesh(HU.sh,M4.mul(OM,M4.mul(M4.tr(0,.05,0),huSc(K.hl*.8,1,K.hw*1.2+f*.6))),{alpha:.24,noLines:1});
  const bob=low?0:Math.abs(Math.sin(p))*.1*A*run,VM=M4.mul(OM,M4.mul(M4.tr(0,bob+(low?-.1*f:K.hw*.62*f),0),M4.rx((low?.12:1.42)*f*O.side)));drawMesh(G.B,VM);
  drawMesh(G.H,M4.mul(VM,M4.mul(M4.tr(...G.at),M4.rz((G.graze*O.gz)*(1-f)+Math.sin(p*2)*.05*A+(low?0:-.5*f)))));
  if(G.T)drawMesh(G.T,M4.mul(VM,M4.mul(M4.tr(...G.ta),M4.ry(Math.sin(p)*.35*A))));
  for(const l of G.legs){const q=p+l.ph*Math.PI*2,sw=Math.sin(q)*(.3+.42*run)*A,kn=Math.max(0,Math.cos(q))*(.45+.7*run)*A;let U,D;
    if(l.sp){U=M4.mul(M4.tr(...l.at),M4.ry(-Math.sign(l.at[2])*sw*-1));D=M4.mul(U,M4.mul(M4.tr(...l.kn),M4.rz(kn*.4)));}
    else{U=M4.mul(M4.tr(...l.at),M4.rz(sw+f*(l.b?.35:-.35)));D=M4.mul(U,M4.mul(M4.tr(...l.kn),M4.rz((l.b&&O.an==='bird'?-1:-1)*kn-f*.4)));}
    drawMesh(l.U,M4.mul(VM,U));drawMesh(l.D,M4.mul(VM,D));}}
const huSc=(x,y,z)=>{const m=M4.id();m[0]=x;m[5]=y;m[10]=z;return m;};
function huDraw(sky){if(!HU.L.length)return;const WM=worldMatrix();setMainCommon(sky);useMain(sky.light,true);const g0=GHOSTA;GHOSTA=1;for(const O of HU.L)if(Math.hypot(O.x-VEH.x,O.z-VEH.z)<520)huOne(O,WM);GHOSTA=g0;}
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(main&&DRIVE.on&&!CBREC&&HU.L.length)huDraw(sky);};}
/* ---- 群れを出す・片付ける ---- */
const huWild=()=>DRIVE.on&&!BUILDMODE&&!TC.on&&!CB.on&&!CITYUI.open&&!(typeof TOUR!=='undefined'&&TOUR.on);
const huOk=(x,z)=>{if(chkWater(x,z)||MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+260))return false;const h=groundH(x,z);return Math.max(Math.abs(groundH(x+6,z)-h),Math.abs(groundH(x-6,z)-h),Math.abs(groundH(x,z+6)-h),Math.abs(groundH(x,z-6)-h))<3;};
function huMake(k,x,z){const K=HUK[k],Z={};for(const q of ZK)Z[q]={hp:K.hp*(q[0]==='G'?.8:1),mm:K.mm,base:K.mm,cov:.5,slope:0};
  return{an:k,K,name:K.n,x,z,y:groundH(x,z),h:Math.random()*6.28,v:0,pt:0,rl:0,L:K.hl*2,W:K.hw*2,hl:K.hl,hw:K.hw,H:K.H,FY:K.cl,cl:K.cl*.5,front:1,zones:Z,comps:[],weaps:[],seats:0,spd:0,maxR:0,wst:{},dmg:{z:{},c:{}},
    ph:Math.random(),amp:0,gz:1,t:Math.random()*4,md:'eat',th:0,wind:1,side:Math.random()<.5?1:-1,fall:0,last:0,boom:0,all:0};}
function huSpawn(k,dist){const [fx,fz]=fwdW();for(let q=0;q<14;q++){const a=(Math.random()-.5)*1.5,d=dist||HUR.far[0]+Math.random()*(HUR.far[1]-HUR.far[0]),c=Math.cos(a),s=Math.sin(a),x=VEH.x+(fx*c-fz*s)*d,z=VEH.z+(fz*c+fx*s)*d;if(!huOk(x,z))continue;
    const K=HUK[k],n=K.num[0]+((Math.random()*(K.num[1]-K.num[0]+1))|0);HU.L=[];for(let i=0;i<n;i++){const u=x+cbRnd(-9,9)*(i?1:0),w=z+cbRnd(-9,9)*(i?1:0);if(!i||huOk(u,w))HU.L.push(huMake(k,u,w));}
    HU.k=k;huPick();toast(`前の方に、${K.n}${HU.L.length>1?'の群れ':''}がいます（約${Math.round(d/10)*10}m）`);return true;}return false;}
function huPick(){let b=null,bd=1e9;for(const O of HU.L){if(O.dead)continue;const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);if(d<bd){bd=d;b=O;}}if(CB.opp!==b&&(!CB.opp||CB.opp.an)){CB.opp=b;CB.shots=[];if(!b&&CB.fire)cbFire(false);}return b;}
function huClear(){HU.L=[];HU.go=0;if(CB.opp&&CB.opp.an){CB.opp=null;CB.shots=[];CB.fx=[];CB.txt=[];if(CB.fire)cbFire(false);}}
/* ---- 1コマの動き（逃げる・草を食べる・倒れる） ---- */
function huStep(O,dt){const K=O.K,dx=O.x-VEH.x,dz=O.z-VEH.z,d=Math.hypot(dx,dz)||1;O.t-=dt;let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;const hurt=s>O.last+.01;O.last=s;
  if(O.dead){O.fall+=(1-O.fall)*Math.min(1,dt*4);O.v*=Math.max(0,1-dt*4);O.amp*=Math.max(0,1-dt*5);O.left-=dt*GAMESPEED()/60;}
  else{if(hurt)for(const q of HU.L)if(!q.dead&&Math.hypot(q.x-O.x,q.z-O.z)<60){q.md='run';q.t=9;}
    if(d<K.see&&O.md!=='run'&&Math.abs(VEH.v||0)>.5){O.md='run';O.t=7;}
    if(O.md==='run'){if(O.t<=0){if(d>K.see*1.7){O.md='eat';O.t=3;}else O.t=2;}O.wind=Math.max(.55,O.wind-dt*.03);O.th=Math.atan2(dz,dx)+Math.sin(ANIMT*.7+O.side*2)*.55;}
    else{O.wind=Math.min(1,O.wind+dt*.05);if(O.t<=0){O.md=O.md==='eat'?'walk':'eat';O.t=3+Math.random()*5;O.th=O.h+cbRnd(-1.2,1.2);}}
    let tv=O.md==='run'?K.run*O.wind:O.md==='walk'?K.walk:0;if(cbSpeedMul(O,O.dmg)<=0)tv=0;
    // 急な坂・水・街をよける
    if(tv>0){for(const a of[0,.7,-.7,1.4,-1.4,2.2,-2.2]){const h=O.th+a*O.side,x=O.x+Math.cos(h)*14,z=O.z+Math.sin(h)*14;if(huOk(x,z)&&Math.abs(groundH(x,z)-O.y)<9){O.th=h;break;}if(a===-2.2)tv*=.4;}}
    O.h=cbWrap(O.h+clamp(cbWrap(O.th-O.h),-3*dt,3*dt));O.v+=clamp(tv-O.v,-14*dt,10*dt);O.amp+=((O.v>.2?1:0)-O.amp)*Math.min(1,dt*6);O.gz+=((O.md==='eat'?1:0)-O.gz)*Math.min(1,dt*2.5);}
  O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;O.ph=(O.ph+O.v*dt/K.cyc/(1+O.v/K.run))%1;
  if(!O.dead){const nd=Math.hypot(O.x-VEH.x,O.z-VEH.z),mn=Math.max(L,W)/2+1.5;if(nd<mn){O.x=VEH.x+dx/d*mn;O.z=VEH.z+dz/d*mn;}}
  const e=K.hl*.8,c=Math.cos(O.h),n=Math.sin(O.h),k=Math.min(1,dt*7);O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*9);O.pt+=(Math.atan((groundH(O.x+c*e,O.z+n*e)-groundH(O.x-c*e,O.z-n*e))/(2*e))-O.pt)*k;
  if(O.v>6&&Math.random()<dt*7)CB.fx.push({x:O.x,y:O.y+.2,z:O.z,r:.3,gr:1.2,col:[.74,.62,.46],a:.35,life:.8,max:.8,vy:.4});
  if(!O.dead&&cbWreck(O,O.dmg)){O.dead=true;O.left=HUR.keep;O.q=1-.5*clamp(O.boom/Math.max(1,O.all),0,1);cbLog(`${O.name}を倒しました`);toast(`${O.name}を倒しました。そばで止まると、肉を回収できます`);huPick();}}
{const _s=cbStep;cbStep=function(dt){if(HU.L.length){if(!huWild()){huClear();}else{for(const O of HU.L)huStep(O,dt);HU.L=HU.L.filter(O=>!(O.dead&&O.left<=0)&&Math.hypot(O.x-VEH.x,O.z-VEH.z)<HUR.lost);if(!CB.opp||!CB.opp.an||HU.L.indexOf(CB.opp)<0||(!CB.fire&&Math.random()<dt))huPick();
        if(!CB.opp){for(const f of CB.fx){f.life-=dt;f.y+=(f.vy||0)*dt;f.r+=(f.gr||0)*dt;}CB.fx=CB.fx.filter(f=>f.life>0);}}}
    else if(huWild()&&!CB.opp){HU.next-=dt*(timeScale>0?1:0)*(Math.abs(VEH.v||0)>1?1:.25);const day=Math.floor(dayNow());if(HU.day!==day){HU.day=day;HU.cnt=0;}
      if(HU.next<=0){HU.next=HUR.gap[0]+Math.random()*(HUR.gap[1]-HUR.gap[0]);const e=jobE('look')+jobE('scout');if(HU.cnt<HUR.day+Math.round(e)&&!SITE.cur&&JOBST.tut>=3){const r=Math.random();if(huSpawn(r<.45?'bird':r<.82?'ibex':'liz'))HU.cnt++;}}}
    return _s(dt);};}
// 爆ぜる弾で倒すと、肉が減る
{const _r=cbResolve;cbResolve=function(s,hit){const T=s.to;if(!T||!T.an)return _r(s,hit);const sum=()=>Object.values(T.dmg.z).reduce((a,v)=>a+v,0),b=sum(),n=CB.txt.length,lg=CB.log.slice();_r(s,hit);const d=sum()-b;T.all+=d;if(/he|mortar|missile/.test(s.W.k))T.boom+=d;CB.log=lg;if(CB.txt.length>n){const t=CB.txt[CB.txt.length-1];t.s=d>=1?`命中 −${Math.round(d)}`:'かすった';}};}
/* ---- 残骸から肉を回収する ---- */
const huNear=()=>{let b=null,bd=Math.max(L,W)/2+14;for(const O of HU.L){if(!O.dead)continue;const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);if(d<bd){bd=d;b=O;}}return b;},huMeat=O=>Math.max(1,Math.round(O.K.meat*O.q));
{const l0=lifeTick;lifeTick=function(h){l0(h);if(!(HU.go>0)||h<=0)return;const O=huNear();if(!O||Math.abs(VEH.v||0)>.5){HU.go=0;toast('動いたので、回収をやめました');return;}HU.go-=h;if(HU.go>0)return;HU.go=0;
  const n=Math.min(huMeat(O),Math.max(0,capLeft('meat')));if(n<.5){toast('食べ物の入れ物がいっぱいで、回収できませんでした');return;}INV.meat=(INV.meat||0)+n;foMix(foSt());HU.L=HU.L.filter(q=>q!==O);huPick();saveInv();ecSave();toast(`残骸から肉を${Math.round(n)}食分、回収しました${foSum(FOODT.cold)+foSum(FOODT.freeze)?'':'（冷蔵庫がないので、1日で傷みます）'}`);};}
/* ---- 運転中の札 ---- */
{const h0=siteHud;siteHud=function(){let h=h0();if(!HU.L.length||!huWild())return h;const B=(a,t,on,dis)=>`<button data-hn="${a}" class="${on?'on':''}" ${dis?'disabled':''} style="pointer-events:auto;min-height:40px;padding:4px 14px;margin:4px 4px 0 0">${t}</button>`,O=CB.opp&&CB.opp.an?CB.opp:null,me=cbMe(),near=huNear();let t='';
  if(O){const d=Math.round(Math.hypot(O.x-VEH.x,O.z-VEH.z)),C=me?cbCtrl(me,cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}))):{list:[]},n=HU.L.filter(q=>!q.dead).length,f=Math.min(...['F','L','R','B','T'].map(z=>cbZf(O,O.dmg,z)));
    t+=`🎯 <b>${O.name}</b>${n>1?` ${n}頭`:''}　${d}m${f<1?`　体力${Math.round(f*100)}%`:''}<br>`+(C.list.length?B('fire',CB.fire?'■ 撃つのをやめる':'撃つ',CB.fire)+(d>me.maxR?`<span style="color:var(--dim);font-size:13px">射程 ${Math.round(me.maxR)}m。もっと近づいてください</span>`:''):`<span style="color:var(--dim);font-size:13px">${me&&me.weaps.some(w=>w.reach)?'腕の武器は、近づくと自動で打ちます':'武器と火器管制席があると、撃って狩れます'}</span>`);}
  if(near)t+=`${t?'<br>':''}🍖 ${near.name}の残骸<br>`+(HU.go>0?`<span style="color:#8fe08a">回収しています（あと約${Math.max(1,Math.ceil(HU.go*60))}分）</span>`:B('get',`肉を回収する（約${huMeat(near)}食分）`,false,Math.abs(VEH.v||0)>.5||capLeft('meat')<1)+(Math.abs(VEH.v||0)>.5?'<span style="color:var(--dim);font-size:13px">止まると回収できます</span>':capLeft('meat')<1?'<span style="color:var(--dim);font-size:13px">食べ物の入れ物がいっぱいです</span>':''));
  else if(HU.L.some(q=>q.dead)){const q=HU.L.filter(q=>q.dead).sort((a,b)=>Math.hypot(a.x-VEH.x,a.z-VEH.z)-Math.hypot(b.x-VEH.x,b.z-VEH.z))[0],[fx,fz]=fwdW(),dx=q.x-VEH.x,dz=q.z-VEH.z,a=Math.atan2(fx*dz-fz*dx,fx*dx+fz*dz);t+=`${t?'<br>':''}🍖 残骸まで ${Math.round(Math.hypot(dx,dz))}m（${Math.abs(a)<.5?'前':Math.abs(a)>2.6?'後ろ':a>0?'右':'左'}）`;}
  return h+(h&&t?'<br>':'')+t;};}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-hn]');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();if(b.dataset.hn==='fire')cbFire(!CB.fire);else if(b.dataset.hn==='get'&&huNear()&&Math.abs(VEH.v||0)<=.5)HU.go=HUR.hours;},true);
