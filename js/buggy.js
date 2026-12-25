'use strict';
/* ==== バギー（作者の指示 2026-12-25「パイプのフレームと剥き出しの幅広い四輪、直線の車体」「今の車体基礎のフレームタイプに新しく追加」「室内扱いにはなるが底が浅い」。
   同じ日の講評のあとの作り直し「レース用・オフロードの安定する型・大柄など多様性を」「サイズや幅の変更で様々なタイプに」「各種パーツ類で多様性に対応」） ====
   車台の作り CFG.frm='bug'。1階の部屋のマス＝人の乗る籠、その前＝鼻、後ろ＝エンジンの籠。マスの使い方は今までの車両と同じ（室内扱い）で、壁と屋根の代わりに管と板で描く。
   ・型 CFG.bgb：無し＝競走／sand 砂丘／trail 荒れ地／tub 桶形／big 大柄。車体の比率は BGT0 の1行、形の違いは下の「車体」の中
   ・部品の選びは BGO。何も選ばなければ型の標準（BGT0 の o）。車体の長さ・幅はマスの数、細かい幅は CFG.bgd、籠の高さは CFG.bgh
   ・床は車体の底から BGF だけ上。1階の天井は 1.5m（大柄は 1.8m）
   ・車輪は今までのタイヤ（CFG.tires）。外へ離し、長い腕とばねで車体につなぐ（bgSide）。前輪は切れ角で向きが変わる
   起動の組み立てで使うので start.js より前（frame.js のすぐ後）に読む。座標は、前が +x（FRONT<0 の車両は、組み立ての最後に前後を入れ替える） */
const bgOn=()=>CFG.frm==='bug',BGF=.15;
const ltFrame=()=>cyFrame()||bgOn(); // 軽い骨組みの車体（重さの計算）
// 型の比率（m）。H 籠の高さ・hb 幅の割合・wa/wA/wr/wn 腰の高さ（籠の後ろ・籠の前・後ろの端・前の端）・lr/ln 底の反り・nz/rz 前後の端の幅（マスの幅に対する割合）・xe/re 端の出・fr 前の柱の寝かせ・hi 屋根の絞り・r 管の太さ・b 曲げの丸み・ra 後ろの支えの高さ
const BGT0={'':{n:'競走',sm:'低い・細い・羽根',H:1.34,hb:.84,wa:.6,wA:.5,wr:.5,wn:.15,lr:.13,ln:.1,nz:.15,rz:.27,xe:.2,re:.06,fr:.62,hi:.15,r:1,b:.1,ra:.08,o:{bgr:'plate',bgw:'high',bgf:'bar',bgs:'pods',bgm:'no',bgx:'no',bgg:'no',bgt:'cage',bgn:'std',bgp:'plate'}},
  sand:{n:'砂丘',sm:'管だけ・軽い',H:1.5,hb:.9,wa:.5,wA:.44,wr:.46,wn:.2,lr:.12,ln:.14,nz:.2,rz:.3,xe:.16,re:.06,fr:.5,hi:.1,r:1,b:.26,ra:.16,o:{bgr:'cloth',bgw:'no',bgf:'hoop',bgs:'no',bgm:'no',bgx:'no',bgg:'some',bgt:'cage',bgn:'tank',bgp:'bare'}},
  trail:{n:'荒れ地',sm:'幅広・高い・安定',H:1.5,hb:1,wa:.66,wA:.68,wr:.6,wn:.5,lr:.24,ln:.27,nz:.35,rz:.4,xe:.04,re:0,fr:.3,hi:.08,r:1.3,b:.11,ra:.1,o:{bgr:'rack',bgw:'no',bgf:'bull',bgs:'nerf',bgm:'flat',bgx:'net',bgg:'many',bgt:'cage',bgn:'std',bgp:'patch'}},
  tub:{n:'桶形',sm:'短い・泥よけ一体',H:1.42,hb:1,wa:.4,wA:.54,wr:.52,wn:.3,lr:.17,ln:.17,nz:.3,rz:.36,xe:.04,re:0,fr:.45,hi:.12,r:1.12,b:.24,ra:.02,o:{bgr:'no',bgw:'no',bgf:'hoop',bgs:'pipe',bgm:'body',bgx:'glass',bgg:'some',bgt:'cage',bgn:'std',bgp:'plate'}},
  big:{n:'大柄',sm:'背が高い・太い管',H:1.8,hb:1,wa:.84,wA:.82,wr:.76,wn:.6,lr:.17,ln:.22,nz:.39,rz:.45,xe:.06,re:0,fr:.4,hi:.09,r:1.45,b:.12,ra:.12,o:{bgr:'rack',bgw:'no',bgf:'bull',bgs:'bags',bgm:'flat',bgx:'net',bgg:'many',bgt:'spare',bgn:'lights',bgp:'plate'}}};
// 部品の選び（無し＝型の標準）
const BGO={bgp:['車体の板',{plate:'板の車体',patch:'継ぎはぎの板',cloth:'布張り',bare:'管だけ'}],bgn:['鼻',{std:'型の鼻',tank:'燃料の樽',lights:'灯りの列',open:'むき出し'}],bgf:['前の守り',{no:'なし',bar:'横長の守り',hoop:'細い管の輪',bull:'太い管の枠'}],bgr:['屋根',{no:'なし',plate:'板',net:'網',cloth:'布',lamp:'灯りの列',rack:'荷台と荷物'}],bgx:['前の窓',{no:'なし',glass:'ガラスの風よけ',net:'金網'}],bgt:['後ろ',{cage:'管の籠',cowl:'板の覆い',spare:'予備タイヤ',rack:'荷台'}],bgw:['羽根',{no:'なし',low:'低い羽根',high:'高い羽根'}],bgm:['泥よけ',{no:'なし',cycle:'車輪に沿う',flat:'平らな板',body:'車体と一体'}],bgs:['車体の横',{no:'なし',pods:'空気の取り入れ口',nerf:'横の守り管',bags:'荷物の袋',pipe:'横の排気管'}],bgg:['積んだ道具',{no:'なし',some:'少し',many:'たくさん'}],bgd:['車体の細かい幅',{slim:'細め',std:'型のまま',wide:'広め'}],bgh:['籠の高さ',{low:'低め',std:'型のまま',high:'高め'}]};
// 作り直す前のデータの値（前の版で保存した車両のため）
const BGOLD={bgn:{twin:'lights'}};
const bgT=()=>BGT0[CFG.bgb]||BGT0[''];
const bgPick=k=>{let v=CFG[k];if(BGOLD[k]&&BGOLD[k][v])v=BGOLD[k][v];return v&&BGO[k][1][v]?v:bgT().o[k]||'std';};
const bgRI=()=>CFG.bgb==='big'?2:3; // 1階の天井の段（RHS）
const bgHt=()=>bgT().H+({low:-.12,high:.18}[CFG.bgh]||0);
const bgI=i=>FRONT<0?L-1-i:i;
// 車体の主な場所（前が +x、m）。xc0〜xc1＝人の乗る所、xn・xr＝前と後ろの端、hb＝幅の半分、nz・rz＝両端の幅の半分
function bgDim(){let a=1e9,b=-1;for(let i=0;i<L;i++)for(let j=0;j<W;j++)if(LV[0][j*L+bgI(i)]===1){a=Math.min(a,i);b=Math.max(b,i);}if(b<0){a=Math.floor(L*.35);b=Math.max(a,Math.ceil(L*.7)-1);}
  const T=bgT(),k=T.hb*({slim:.86,wide:1.1}[CFG.bgd]||1),h=L/2,xc0=a-h,xc1=b+1-h,hb=Math.max(.38,(W/2-.03)*k),cl=effClear();return{T,xc0,xc1,xA:xc1+(h-xc1>.6?.2:-.12),xn:h+T.xe,xr:-h-T.re,hb,nz:Math.min(hb,Math.max(.2,W*T.nz*k)),rz:Math.min(hb,Math.max(.32,W*T.rz*k)),cl,fy:FY,top:FY+bgHt()-.028};}
// 幅の半分・腰の高さ・底の高さ（x ごと）
const bgHf=(d,x)=>x>d.xA?lerp(d.hb,d.nz,clamp((x-d.xA)/(d.xn-d.xA),0,1)):x<d.xc0?lerp(d.hb,d.rz,clamp((d.xc0-x)/(d.xc0-d.xr),0,1)):d.hb;
const bgWy=(d,x)=>d.fy+(x>d.xA?lerp(d.T.wA,d.T.wn,clamp((x-d.xA)/(d.xn-d.xA),0,1)):x<d.xc0?lerp(d.T.wa,d.T.wr,clamp((d.xc0-x)/(d.xc0-d.xr),0,1)):lerp(d.T.wa,d.T.wA,(x-d.xc0)/(d.xA-d.xc0)));
const bgLy=(d,x)=>d.cl+.03+(x>d.xA?lerp(0,d.T.ln,clamp((x-d.xA)/(d.xn-d.xA),0,1)):x<d.xc0?lerp(0,d.T.lr,clamp((d.xc0-x)/(d.xc0-d.xr),0,1)):0);
// ばねの上の付け根（車輪の x から）
function bgTop(d,X){const fr=X>(d.xc0+d.xc1)/2;return fr?[X-.12,bgWy(d,X-.12)+.03,bgHf(d,X-.12)+.055]:[X+.3,Math.min(d.top-.16,d.fy+Math.max(.86,d.T.wr+.34)),bgHf(d,X+.3)*.92];}

// 籠と後ろの支えの場所：部品（js/buggy-parts.js）も、この点に合わせて置く
function bgShape(d){const {T,xc0,xc1,xA,xr,hb,rz,top}=d,hr=Math.max(.29,hb-T.hi*Math.min(1,W*.6)),xF=Math.max(xc0+.4,Math.min(xA-T.fr,xc1-.1)),xR=xc0+.06,roofOn=CFG.bgb!=='tub',R1=.027*T.r,R2=.019*T.r,yE=bgWy(d,xr)+T.ra,
    rear=bgXs().filter(x=>x<=(xc0+xc1)/2),x0=rear.length?bgTop(d,Math.max(...rear)):null,ps=[[xR,(roofOn?top:lerp(bgWy(d,xR),top,.86))-.02,hr-.02]];
  if(x0&&x0[0]<xR-.12&&x0[0]>xr+.2)ps.push(x0.slice());ps.push([xr,yE,rz]);
  const stay=x=>{let i=0;while(i<ps.length-2&&ps[i+1][0]>x)i++;const a=ps[i],c=ps[i+1],t=(x-a[0])/(c[0]-a[0]);return[x,lerp(a[1],c[1],t),lerp(a[2],c[2],t)];};return{hr,xF,xR,roofOn,R1,R2,yE,ps,stay};}
const bgXs=()=>[...new Set((tireMode()?tirePts():[]).filter(q=>!q.under&&!q.mnt).map(q=>+(q.x*FRONT).toFixed(2)))]; // 車輪の前後の場所

/* ---- 道具 ---- */
// 角を丸めた1本の管
function bgBend(A,r){const o=[A[0]],n=A.length;for(let i=1;i<n-1;i++){const p=A[i-1],b=A[i],q=A[i+1],u=b.map((v,k)=>p[k]-v),w=b.map((v,k)=>q[k]-v),lu=Math.hypot(...u)||1,lw=Math.hypot(...w)||1,d=Math.min(r,lu*.45,lw*.45),a=b.map((v,k)=>v+u[k]/lu*d),c=b.map((v,k)=>v+w[k]/lw*d);for(let s=0;s<=4;s++){const t=s/4;o.push(b.map((v,k)=>a[k]*(1-t)*(1-t)+2*v*t*(1-t)+c[k]*t*t));}}o.push(A[n-1]);return o;}
const BGC={P:'#34373a',P2:'#46494b',AL:'#8d9190',AL2:'#a7aaa6',K:'#1d1e20',G:'#55595b',CR:'#d3c8ac',NT:'#2a2b2a',RU:'#7c4d34',GL:'#f2ecd2',OR:'#b8602c'};
function bgKit(P){const K=cyKit(P),Z={K,P,
  t(A,r,c,b){const n=P.length;K.loftW(A.length>2?bgBend(A,b==null?.09:b):A,r||.024,c||BGC.P,9);P[n].sm=1;P[n].nt=1;},
  lr(A,r,c,b){for(const s of[1,-1])Z.t(A.map(p=>[p[0],p[1],p[2]*s]),r,c,b);},
  x(x,y,z,r,c){Z.t([[x,y,-z],[x,y,z]],r,c);},
  // 四角い板：O＝4つの角、外向きに t の厚み。鋲も付ける
  pl(O,d,c,bolt){K.plate(O,d,c);if(!bolt)return;const n=P.length,m=[0,1,2].map(k=>O.reduce((a,p)=>a+p[k],0)/O.length),l=Math.hypot(...d)||1,u=d.map(v=>v/l);for(let i=0;i<O.length;i++){const a=O[i],b=O[(i+1)%O.length],L_=Math.hypot(...a.map((v,k)=>v-b[k])),N=Math.max(1,Math.round(L_/bolt));for(let q=0;q<N;q++){const t=(q+.5)/N,p=a.map((v,k)=>{const e=v+(b[k]-v)*t;return e+(m[k]-e)*Math.min(.3,.022/Math.max(.05,Math.hypot(...m.map((w,g)=>w-(a[g]+(b[g]-a[g])*t)))))+d[k];});K.tube(p,p.map((v,k)=>v+u[k]*.005),.0095,BGC.AL2,6);}}for(let i=n;i<P.length;i++)P[i].nt=1;},
  nt(f){const n=P.length;f();for(let i=n;i<P.length;i++)P[i].nt=1;},
  ring(c,ax,R,r,col){const A=[];for(let i=0;i<=22;i++){const a=i/22*6.28319,u=Math.cos(a)*R,v=Math.sin(a)*R;A.push(ax==='x'?[c[0],c[1]+u,c[2]+v]:ax==='z'?[c[0]+u,c[1]+v,c[2]]:[c[0]+u,c[1],c[2]+v]);}const n=P.length;K.loftW(A,r,col,7);P[n].sm=1;P[n].nt=1;},
  // 前向き・後ろ向きの丸い灯り
  lamp(x,y,z,r,D){D=D||1;Z.nt(()=>{const n=P.length;K.loftW([[x-D*.1,y,z],[x-D*.07,y,z],[x-D*.02,y,z],[x,y,z]],t=>r*(t<.2?.45:t<.5?.8:1),BGC.K,18);K.tube([x-D*.004,y,z],[x+D*.018,y,z],r*1.08,BGC.AL2,20);P[n].sm=1;K.glow([x+D*.014,y,z],[x+D*.024,y,z],r*.92,BGC.GL,20);for(const s of[-.4,.4])K.tube([x+D*.03,y-r*.85,z+s*r],[x+D*.03,y+r*.85,z+s*r],.0045,BGC.K,5);});},
  // ひもの網：4つの角の間を格子に
  net(A,nu,nv,w){Z.nt(()=>{const q=(u,v)=>[0,1,2].map(k=>lerp(lerp(A[0][k],A[1][k],u),lerp(A[3][k],A[2][k],u),v));for(let i=0;i<=nu;i++)K.tube(q(i/nu,0),q(i/nu,1),w||.008,BGC.NT,5);for(let i=0;i<=nv;i++)K.tube(q(0,i/nv),q(1,i/nv),w||.008,BGC.NT,5);});}};return Z;}
// 塗った色：車台の側面と同じ「外壁」の塗り。場所（前からの x・左右 s）のマスに塗りが無ければ車体の色
function bgCol(x,s){const i=bgI(clamp(Math.floor(x+L/2),0,L-1)),j=s>0?W-1:0,v=SKIN[0].get(ekey(i,j,i,j+s));return v&&v.col||CFG.col;}

/* ---- 積む道具（どれも車体や棚に触れる場所に置く） ---- */
const BGCV=['#8a7c5a','#5c6144','#7a4a34','#4a5660'];
function bgGoods(B){const {K,P}=B,G={
  strap(x0,x1,y0,y1,z0,z1,c){for(const x of[lerp(x0,x1,.24),lerp(x0,x1,.76)])K.cbox(x-.014,y0-.006,z0-.006,x+.014,y1+.006,z1+.006,.006,c||'#2f2c26');},
  // 燃料の缶：胴に×の打ち出し、上に3本の取っ手
  can(x,y,z,s,c){const w=.125,h=.36,t=.075;c=c||'#5c6144';K.cbox(x-w,y,z-t,x+w,y+h,z+t,.025,c);for(const k of[1,-1])for(const e of[1,-1])K.plate([[x-w*.7*e,y+.06,z+k*t],[x-w*.7*e+.03*e,y+.05,z+k*t],[x+w*.7*e,y+h-.08,z+k*t],[x+w*.7*e-.03*e,y+h-.07,z+k*t]],[0,0,k*.008],bgSh(c,.82));for(const e of[-.045,0,.045])K.tube([x-w*.5,y+h+.022,z+e],[x+w*.35,y+h+.022,z+e],.008,bgSh(c,.8),6);for(const e of[-.5,.35])K.cbox(x+w*e-.012,y+h-.005,z-.05,x+w*e+.012,y+h+.024,z+.05,.004,bgSh(c,.8));K.tube([x+w*.72,y+h-.01,z],[x+w*.72,y+h+.035,z],.022,BGC.AL,10);},
  // 巻いた布・寝袋
  roll(x,y,z0,z1,r,c,ax){y-=r*.09;const n=P.length,p=(z,q)=>ax?[z,y,x]:[x,y,z],N=14;K.loftW([p(z0),p(z0+.01),p(lerp(z0,z1,.3)),p(lerp(z0,z1,.7)),p(z1-.01),p(z1)],t=>r*(t<.05||t>.95?.72:1+.03*Math.sin(t*19)),c,N);P[n].sm=1;for(const t of[.22,.5,.78]){const z=lerp(z0,z1,t);K.tube(p(z-.013),p(z+.013),r*1.045,'#2f2c26',N);}for(const [z,e] of[[z0,-1],[z1,1]])K.tube(p(z+e*.003),p(z+e*.008),r*.38,bgSh(c,.7),10);},
  // 巻いた綱（面の向き s*z）
  rope(x,y,z,s,R,c){for(let i=0;i<4;i++){const A=[],r=R-(i%2)*.018;for(let k=0;k<=20;k++){const a=k/20*6.2832;A.push([x+Math.cos(a)*r*.86,y+Math.sin(a)*r,z+s*(.012+i*.013)]);}const n=P.length;K.loftW(A,.0125,c?bgSh(c,i%2?1:.9):i%2?'#b09a6a':'#a08a5c',6);P[n].sm=1;}K.cbox(x-.02,y+R*.7,Math.min(z,z+s*.07),x+.02,y+R*1.12,Math.max(z,z+s*.07),.006,'#4d3a28');},
  // 砂から出るときの穴あき板
  ladder(x0,x1,y0,y1,z,s,c){c=c||'#8d8a72';K.plate([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[0,0,s*.016],c);for(const y of[y0,y1-.022])K.cbox(x0,y,Math.min(z,z+s*.03),x1,y+.022,Math.max(z,z+s*.03),.005,bgSh(c,.86));const n=Math.max(3,Math.round((x1-x0)/.12));for(let i=0;i<n;i++)for(const v of[.33,.67]){const x=lerp(x0,x1,(i+.5)/n),y=lerp(y0,y1,v);K.tube([x,y,z+s*.012],[x,y,z+s*.0185],.026,'#22211e',10);}},
  shovel(x0,x1,y,z,s,c){K.tube([x0+.2,y,z],[x1,y,z],.013,c||'#8a6a44',8);K.plate([[x0+.22,y-.02,z],[x0+.2,y-.07,z],[x0+.05,y-.065,z],[x0,y,z],[x0+.05,y+.065,z],[x0+.2,y+.07,z],[x0+.22,y+.02,z]],[0,0,s*.008],'#6c6f70');K.tube([x1,y-.05,z],[x1,y+.05,z],.012,'#3a3a38',8);},
  box(x0,y0,z0,x1,y1,z1,c){K.cbox(x0,y0,z0,x1,y1,z1,.018,c);K.cbox(x0-.006,lerp(y0,y1,.74),z0-.006,x1+.006,lerp(y0,y1,.79),z1+.006,.004,bgSh(c,.7));for(const e of[.25,.75]){const x=lerp(x0,x1,e);for(const [z,k] of[[z0,-1],[z1,1]])K.cbox(x-.018,lerp(y0,y1,.66),Math.min(z,z+k*.014),x+.018,lerp(y0,y1,.84),Math.max(z,z+k*.014),.004,BGC.AL);}},
  bag(x0,y0,z,s,x1,y1,t,c){const m=(a,b)=>lerp(x0,x1,a),n=P.length,Z=k=>z+s*t*k,R=[[0,1],[.06,1.0],[.8,.92],[1,.7]].map(([k,q])=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,w=(x1-x0)/2*q,h=(y1-y0)/2*q;return[...Array(16).keys()].map(i=>{const a=i/16*6.2832,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.42);return[cx+w*f(Math.cos(a)),cy+h*f(Math.sin(a)),Z(k)];});});K.rings(R,c);P[n].sm=1;K.plate([[x0+.01,y1-.01,Z(1.0)],[x1-.01,y1-.01,Z(1.0)],[x1-.03,lerp(y0,y1,.52),Z(1.04)],[x0+.03,lerp(y0,y1,.52),Z(1.04)]],[0,0,s*.01],bgSh(c,.82));for(const e of[.28,.72]){const x=m(e);K.cbox(x-.013,lerp(y0,y1,.3),Math.min(Z(.98),Z(1.0)+s*.02),x+.013,y1,Math.max(Z(.98),Z(1.0)+s*.02),.004,'#3a2c20');K.cbox(x-.02,lerp(y0,y1,.42),Math.min(Z(1),Z(1)+s*.026),x+.02,lerp(y0,y1,.5),Math.max(Z(1),Z(1)+s*.026),.004,BGC.AL2);}}};
  for(const k of Object.keys(G)){const f=G[k];G[k]=(...a)=>B.nt(()=>f(...a));}return G;}
// 7つの棒で書く、車両の番号（色と大きさから決まる）
const BGSEG=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
function bgDigit(K,n,q,x,y,w,h,c){const S=BGSEG[n],t=h*.17,b=(x0,y0,x1,y1)=>K.plate([q(x0,y0),q(x1,y0),q(x1,y1),q(x0,y1)],[0,0,q(0,0)[2]>0?.003:-.003],c);if(+S[0])b(x,y+h-t,x+w,y+h);if(+S[1])b(x,y+h/2,x+t,y+h);if(+S[2])b(x+w-t,y+h/2,x+w,y+h);if(+S[3])b(x,y+h/2-t/2,x+w,y+h/2+t/2);if(+S[4])b(x,y,x+t,y+h/2);if(+S[5])b(x+w-t,y,x+w,y+h/2);if(+S[6])b(x,y,x+w,y+t);}

/* ---- ほかの車両と同じ部品を、バギーの籠に合わせる（作者の指摘 2026-12-25「他の既存のシステムの車両との整合性」） ----
   ・壁に付ける物（装甲・壁の部品・縁の装甲）は、まっすぐな壁の形で作ってから、籠の面へ寄せる：外への出っぱりはそのまま、壁の面を管の面に置きかえ、上は屋根の高さまで縮める
   ・灯りや小物（ATT）は、籠の面（貼るための見えない面 BGHP）に直接当てる
   ・バンパーと後部は、ふつうの大きさで作ってから、フレームの端の大きさに縮めて付ける。選んだときだけ付く */
let BGHP=null;
// u（前が +）での、籠の上の端の高さ
const bgTopAt=(d,S,u)=>{const t=S.roofOn?d.top:d.fy+d.T.wA+.42,xT=S.roofOn?S.xF:d.xA-.3;return u>xT?lerp(t,bgWy(d,d.xA),clamp((u-xT)/Math.max(.05,d.xA-xT),0,1)):t;};
// kind：room＝籠の壁、deck＝鼻や後ろの縁、hull＝車体の横。H＝作った形の高さ、e0＝作った形の壁の面の出っぱり
function bgWallFit(P,n0,A,kind,H,e0){if(n0>=P.length)return;const d=bgDim(),S=bgShape(d),nx=A.g.n[0]*FRONT,side=Math.abs(A.g.n[2])>.5,sz=Math.sign(A.g.n[2]),
    xe=A.g.a[0],r=.03*d.T.r,xT=S.roofOn?S.xF:d.xA-.3;
  const Q=p=>{const u=clamp(p[0]*FRONT,d.xr,d.xn);let y=p[1];const out=side?sz*(p[2]-A.g.a[1])-e0:(p[0]-xe)*A.g.n[0]-e0;
    if(kind==='room'){if(y>d.fy)y=d.fy+(y-d.fy)/H*(bgTopAt(d,S,side?u:nx>0?xT:S.xR)-d.fy);}
    else if(kind==='deck'){const l=bgLy(d,u),w=bgWy(d,u);y=lerp(l,w+.04,(y-d.cl)/(d.fy+H-d.cl));}
    if(side){const w=bgWy(d,u),h=bgHf(d,u),z=kind==='room'&&y>w?lerp(h,S.hr,clamp((y-w)/Math.max(.05,d.top-w),0,1)):h;return[p[0],y,sz*(z+r+out)];}
    let x;if(kind==='room'){const w=bgWy(d,d.xA);x=nx>0?(y>w?lerp(d.xA,xT,clamp((y-w)/Math.max(.05,bgTopAt(d,S,xT)-w),0,1)):d.xA):S.xR;}else x=nx>0?d.xn:d.xr;
    const hw=Math.max(.05,bgHf(d,x)),z=clamp(p[2],-W/2,W/2)/(W/2)*hw+(p[2]-clamp(p[2],-W/2,W/2));return[(x+(nx>0?1:-1)*(r+out))*FRONT,y,z];};
  for(let q=n0;q<P.length;q++){const p=P[q];for(const f of p.faces||[]){f.v=f.v.map(Q);if(f.fc)f.fc=Q(f.fc);const v=f.v;let a=0,b=0,c=0;for(let i=0;i<v.length;i++){const m=v[i],n=v[(i+1)%v.length];a+=(m[1]-n[1])*(m[2]+n[2]);b+=(m[2]-n[2])*(m[0]+n[0]);c+=(m[0]-n[0])*(m[1]+n[1]);}
      const l=Math.hypot(a,b,c);if(l>1e-9){const k=(a*f.n[0]+b*f.n[1]+c*f.n[2]<0?-1:1)/l;f.n=[a*k,b*k,c*k];f.s=shadeOf(f.n);}}
    if(isFinite(p.cx)){const c=Q([p.cx,p.cy,p.cz]);p.cx=c[0];p.cy=c[1];p.cz=c[2];}
    for(const g of p.lines||[]){g.segs=g.segs.map(([a,b])=>[Q(a),Q(b)]);if(g.c)g.c=Q(g.c);}}}
// 装甲の1か所ぶん。hr＝作ったときの壁の高さ（真上の視点は 2.4m）
function bgArmFit(key,v,wf,a,nw,b,base,c,hr){const A=armGeo(0,key);if(!A)return;bgWallFit(wf,a,A,'room',hr||RHS[bgRI()],.14);bgWallFit(nw,b,A,'deck',DECKH[v.h==null?1:v.h]||1.05,0);bgWallFit(base,c,A,'hull',1,A.hoff);}
// 灯り・小物の付く所：籠の面に当てる。管の間にあるときは、上下の管をつなぐ受けの棒を足す
function bgAttHit(key,band,A){const d=bgDim(),S=bgShape(d),g=A.g,side=Math.abs(g.n[2])>.5,mx=(g.a[0]+g.b[0])/2,u=clamp(mx*FRONT,d.xr+.05,d.xn-.05),t={top:.84,mid:.56,low:.2}[band],
    lo=bgLy(d,u),hi=A.room?bgTopAt(d,S,side?u:g.n[0]*FRONT>0?Math.min(S.xF,d.xA-.3):S.xR):bgWy(d,u),y=lerp(A.room?d.fy:lo,hi,t),o=side?[u*FRONT,y,g.n[2]*(W/2+2.5)]:[g.a[0]+g.n[0]*2.5,y,clamp((g.a[1]+g.b[1])/2,-d.nz*.7,d.nz*.7)];
  const D=[-g.n[0],0,-g.n[2]],ap=ARMPARTS.get('0:'+key)||[],bk=A.room&&!side&&g.n[0]*FRONT<0,h=bk?(ap.length&&rayHit(ap,o,D))||{P:[(S.xR-.035*d.T.r)*FRONT,y,o[2]],n:g.n.slice(),t:1}:rayHit(ap.concat(BGHP?[BGHP]:[]),o,D);/* 籠の後ろは、斜めの支えではなく後ろの輪の面 */if(!h)return null;
  const w=side?bgWy(d,u):g.n[0]*FRONT>0?bgWy(d,d.xA):bgWy(d,d.xc0);if(A.room&&y>w+.05&&!ap.length){const q=yy=>{const k=clamp((yy-w)/Math.max(.05,d.top-w),0,1);return side?[u*FRONT,yy,g.n[2]*lerp(d.hb,S.hr,k)]:[(g.n[0]*FRONT>0?lerp(d.xA,S.roofOn?S.xF:d.xA-.3,k):S.xR)*FRONT,yy,o[2]];};h.bar=[q(w-.01),q(Math.max(y+.12,hi))];}else if(side&&!ap.length&&y<=w+.05){const z=g.n[2]*bgHf(d,u);h.bar=[[u*FRONT,lo,z],[u*FRONT,w,z]];}return h;}
// バンパー（N）・後部（R）
function bgEnds(base,d){const S=bgShape(d),go=(K,fn,x,hz,y0,y1)=>{const T=CFG.endT&&CFG.endT[K];if(T&&T.off)return;const n=base.length,f0=FY,cl=d.cl,ac=CFG.acc,zN=Math.max(.95,hz*1.15),H=.95,k=hz/zN,kx=Math.min(.8,k*.9),ky=clamp((y1-y0)/H,.42,1);
    FY=cl+H;CFG.acc=Object.assign({},ac,{ant:!!(ac&&ac.ant===true),lights:true});if(T)delete CFG.endT[K];try{fn(base,0,-zN,zN,cl,true);}finally{FY=f0;CFG.acc=ac;if(!ac)delete CFG.acc;if(T)CFG.endT[K]=T;}
    const P=base.slice(n),M=M4.id();M[0]=kx;M[5]=ky;M[10]=k;M[12]=x;M[13]=y0-cl*ky;xfParts(P,M);
    // フレームから出る受けの管（両端まで届かせる）
    const B=bgKit(base),D=K==='N'?1:-1,xi=x-D*.32,ym=lerp(y0,y1,.45);if(hz>bgHf(d,x)+.06)B.lr([[xi,lerp(bgLy(d,xi),bgWy(d,xi),.5),bgHf(d,xi)],[x+D*.03,ym,hz*.86]],S.R2*1.1);
    const R=base.slice(n);for(const p of R)p.endK=K;if(typeof endM==='function'){const m=endM(K,[x,(y0+y1)/2,0]);if(m)xfParts(R,m);}};
  const mid=(a,b,h)=>{const m=(a+b)/2;return[m-h/2,m+h/2];};
  const NO=CFG.nose&&CFG.nose!=='none'/* 二輪などから替えたときの「なし」 */;if(NO||CFG.bon){const [a,b]=mid(bgLy(d,d.xn),bgWy(d,d.xn),Math.max(.4,bgWy(d,d.xn)-bgLy(d,d.xn)+.08));go('N',NO?noseParts:(...q)=>typeof bonParts==='function'&&bonParts(...q)/* 起動の組み立てではまだ無い。ボンネットだけのときは、バンパーを足さない */,Math.max(d.xn-.02,typeof bmTip==='function'?(bmTip()||-1e9)-.05:-1e9),Math.max(d.nz+.08,d.hb*.86),a,b);}
  if(CFG.rear&&accOn('grille')){const [a,b]=mid(bgLy(d,d.xr),bgWy(d,d.xr),Math.max(.4,bgWy(d,d.xr)-bgLy(d,d.xr)));go('R',rearParts,d.xr+.02,Math.max(d.rz,d.hb*.7),a,b);}}

/* ---- 車体 ---- */
function bgParts(base,cl){bgToParts();bgFrame(base,cl);bgEnds(base,bgDim());}
function bgFrame(base,cl){const d=bgDim(),{T,xc0,xc1,xA,xn,xr,hb,nz,rz,top}=d,B=bgKit(base),K=B.K,fy=FY,wy=x=>bgWy(d,x),ly=x=>bgLy(d,x),hf=x=>bgHf(d,x),ty=CFG.bgb&&BGT0[CFG.bgb]?CFG.bgb:'race',{hr,xF,xR,roofOn,R1,R2,yE,ps,stay}=bgShape(d),R3=.0125*T.r;
  const hp=boxPart(-L/2-.05,cl,-W/2,L/2+.1,fy+.02,W/2,HULL);hp._hpx=1;base.push(hp); // 押した所を調べる面
  const p=(x,y,z)=>[x,y,z];
  // 部品を貼るための見えない面：横・鼻の上・前・後ろ・籠の横と前・屋根・後ろの支え
  {const F=[],m=[(xc0+xA)/2,fy+.3,0],q=(...v)=>F.push(polyFace(v,HULL,m)),X_=[xr,xc0,xA,xn],h=roofOn?top:fy+T.wA+.42,xT=roofOn?xF:xA-.3,yR=ps[0][1];for(const s of[1,-1]){for(let i=0;i<3;i++){const a=X_[i],b=X_[i+1];q(p(a,ly(a),s*hf(a)),p(b,ly(b),s*hf(b)),p(b,wy(b),s*hf(b)),p(a,wy(a),s*hf(a)));}q(p(xR,wy(xR),s*hb),p(xA,wy(xA),s*hb),p(xT,h,s*hr),p(xR,top,s*hr));for(let i=0;i<ps.length-1;i++){const a=ps[i],b=ps[i+1];q(p(a[0],wy(a[0]),s*hf(a[0])),p(b[0],wy(b[0]),s*hf(b[0])),p(b[0],b[1],s*b[2]),p(a[0],a[1],s*a[2]));}}
    q(p(xA,wy(xA),-hb),p(xA,wy(xA),hb),p(xn,wy(xn),nz),p(xn,wy(xn),-nz));q(p(xn,ly(xn),-nz),p(xn,ly(xn),nz),p(xn,wy(xn),nz),p(xn,wy(xn),-nz));q(p(xr-.12,ly(xr),-rz),p(xr-.12,ly(xr),rz),p(xr-.12,yE,rz),p(xr-.12,yE,-rz));q(p(xA,wy(xA),-hb),p(xA,wy(xA),hb),p(xT,h,hr),p(xT,h,-hr));q(p(xR,top,-hr),p(xR,top,hr),p(xT,h,hr),p(xT,h,-hr));for(let i=0;i<ps.length-1;i++){const a=ps[i],b=ps[i+1];q(p(a[0],a[1],-a[2]),p(a[0],a[1],a[2]),p(b[0],b[1],b[2]),p(b[0],b[1],-b[2]));}
    const o=partOf(F);o._hpx=1;base.push(o);BGHP=o;}
  const nt=()=>{base[base.length-1].nt=1;},X=bgXs(),mid=(xc0+xc1)/2;
  // 継ぎ目：溶接の盛りと、穴のあいた当て板
  const weld=(a,b,r)=>{const l=Math.hypot(...a.map((v,i)=>b[i]-v))||1,q=k=>a.map((v,i)=>v+(b[i]-v)*k/l);const n=base.length;K.loftW([q(0),q(r*1.1),q(r*2.2)],t=>r*(1.34-.3*t),shadeHex(BGC.P2,1.12),9);base[n].sm=1;nt();};
  const gus=(x,y,z,u,v,s)=>B.nt(()=>{K.plate([p(x,y,z),p(x+u,y,z),p(x+u*.3,y+v*.3,z),p(x,y+v,z)],[0,0,s*.009],BGC.P2);K.tube([x+u*.24,y+v*.24,z-s*.001],[x+u*.24,y+v*.24,z+s*.011],.013*T.r,BGC.K,8);});
  // --- 底：平らな板と前後の反り。擦れた鉄の色、横の骨と皿ねじ
  const seg=[xr,xc0,xA,xn];for(let i=0;i<3;i++){const a=seg[i],b=seg[i+1];K.plate([p(a,ly(a)-.02,-hf(a)+.02),p(b,ly(b)-.02,-hf(b)+.02),p(b,ly(b)-.02,hf(b)-.02),p(a,ly(a)-.02,hf(a)-.02)],[0,-.012,0],i===1?BGC.AL:shadeHex(BGC.AL,.86));nt();}
  for(let x=xc0+.25;x<xA;x+=.4)B.nt(()=>K.box(x-.02,cl-.012,-hb+.06,x+.02,cl+.006,hb-.06,BGC.G));
  // --- 上下の長い管と、横の枠
  const rail=f=>[xr,xc0,xA,xn].map(x=>p(x,f(x),hf(x)));B.lr(rail(ly),R1*1.08,0,.2);B.lr(rail(wy),R1,0,.2);
  for(const x of[xr,xc0,xA,xn]){B.x(x,ly(x),hf(x),R2*1.15);if(x!==xA)B.x(x,wy(x),hf(x),R2*1.1);B.lr([p(x,ly(x),hf(x)),p(x,wy(x),hf(x))],R2*1.2);}
  for(const s of[1,-1])for(const x of[xc0,xA]){weld(p(x,wy(x),s*hf(x)),p(x,ly(x),s*hf(x)),R2*1.2);weld(p(x,ly(x),s*hf(x)),p(x,wy(x),s*hf(x)),R2*1.2);}
  for(let x=xc0+1;x<xA-.3;x+=1)B.lr([p(x,ly(x),hb),p(x,wy(x),hb)],R2,BGC.P2);
  for(const [a,c] of[[xr,xc0],[xc0,xA],[xA,xn]]){const n=Math.max(1,Math.round((c-a)/.7));for(let i=0;i<n;i++){const u=lerp(a,c,i/n),v=lerp(a,c,(i+1)/n);B.lr([p(u,(i&1?wy:ly)(u),hf(u)),p(v,(i&1?ly:wy)(v),hf(v))],R3*1.15,BGC.P2);if(i)B.lr([p(u,ly(u),hf(u)),p(u,wy(u),hf(u))],R3*1.15,BGC.P2);}}
  // --- 籠：後ろの輪がいちばん太い。前の柱は寝かせ、横の支えは細く
  const rb=T.b,ym=lerp(wy(xR),top,.55);
  B.t([p(xR,wy(xR),-hb),p(xR,ym,-hb+.02),p(xR,top,-hr),p(xR,top,hr),p(xR,ym,hb-.02),p(xR,wy(xR),hb)],R1*1.22,0,rb*1.3);
  // 桶形は、後ろの輪と前の窓枠だけ
  if(roofOn){const bow=ty==='sand'?.05:0;B.lr([p(xR,top,hr-.02),p(lerp(xR,xF,.5),top+bow,hr-.02),p(xF,top,hr-.03),p(xA,wy(xA),hb)],R1*1.08,0,Math.max(.14,rb));B.x(xF,top,hr-.04,R1);
    for(let x=xR+1;x<xF-.35;x+=1){B.x(x,top,hr-.03,R2);B.lr([p(x,top,hr-.03),p(x,wy(x),hb)],R2*1.1);}
    if(W>1){B.t([p(xR,top,-hr+.1),p(xF,top,hr-.12)],R3*1.2,BGC.P2);B.t([p(xR,top,hr-.1),p(xF,top,-hr+.12)],R3*1.2,BGC.P2);}
    const k=.42,a=p(lerp(xA,xF,k),lerp(wy(xA),top,k),lerp(hb,hr-.03,k)),x2=Math.min(xA-.45,xF+.06);B.lr([a,p(x2,wy(x2),hb)],R2,BGC.P2);
    if(ty==='trail'||ty==='big'){// 外の守りの管：屋根の前から鼻の先まで1本で下ろす
      const xe=xn-.06;B.lr([p(xF,top,hr-.03),p(lerp(xA,xe,.28),lerp(wy(xA),top,.34),lerp(hb,hr,.3)),p(xe,wy(xe)+.05,hf(xe)-.01),p(xe,ly(xe),hf(xe))],R1,0,.16);const g=lerp(xA,xe,.55);B.lr([p(g,lerp(wy(xe)+.05,lerp(wy(xA),top,.34),.62),lerp(hf(xe),lerp(hb,hr,.3),.62)),p(g,wy(g),hf(g))],R2,BGC.P2);
      B.lr([p(xR+.02,ym-.02,hb-.01),p(xA-.18,lerp(wy(xA),top,.2)-.02,hb-.012)],R2*1.1,BGC.P2);} // 横の守りの管（乗り降りの手すり）
  }else{// 桶形：前の窓枠と、輪の後ろの支え
    const h=fy+T.wA+.42;B.t([p(xA-.02,wy(xA),-hb+.05),p(xA-.3,h,-hb+.12),p(xA-.3,h,hb-.12),p(xA-.02,wy(xA),hb-.05)],R1*.9,0,.14);B.lr([p(xA-.17,lerp(wy(xA),h,.55),hb-.09),p(xA+.22,wy(xA+.22)+.03,hf(xA+.22)-.1)],R2,BGC.P2);}
  B.lr([p(xR,wy(xR),hb-.05),p(xR,top-.03,hr*.2)],R2,BGC.P2);B.x(xR,fy+Math.min(1.0,bgHt()*.68),lerp(hb,hr,.6)-.01,R2*1.1,BGC.P2); // 後ろの輪の筋交いと、肩の帯を留める横の管
  for(const s of[1,-1]){if(roofOn)gus(xR+R1,top-R1,s*(hr-.02),.11,-.11,s);gus(xR+R1,wy(xR)+R1*.6,s*(hb-.006),.1,.12,s);if(roofOn){gus(xF-R1,top-R1,s*(hr-.03),-.1,-.09,s);gus(xA-.05,wy(xA)+.012,s*(hb-.006),-.13,.09,s);}weld(p(xR,wy(xR),s*hb),p(xR,ym,s*(hb-.02)),R1*1.22);}
  // --- ばねの付け根の塔（車輪の場所に）
  for(const x of X){const [tx,ty_,tz]=bgTop(d,x);if(x>mid){B.lr([p(tx,ly(tx),hf(tx)),p(tx,wy(tx),hf(tx)),p(tx,ty_+.02,tz-.01)],R2*1.25,0,.02);B.x(tx,wy(tx)+.015,hf(tx),R2);}
    else{B.x(tx,ty_,tz,R2*1.2);const zd=Math.max(.12,(hf(x)-.01)*.45);for(const s of[1,-1])B.nt(()=>K.cbox(x-.05,ly(x)-.02,s*(zd-.05),x+.05,fy+.1,s*(zd+.02),.012,BGC.G));} /* 動力の軸を受ける箱 */
    for(const s of[1,-1])B.nt(()=>{K.cbox(tx-.055,ty_-.045,s*tz-.022,tx+.055,ty_+.035,s*tz+.022,.01,BGC.P2);});}
  // --- 後ろの籠
  B.lr(ps,R1,0,.2);
  B.t([p(xr,ly(xr),-rz),p(xr-.1,ly(xr)+.08,-rz),p(xr-.12,yE,-rz),p(xr-.12,yE,rz),p(xr-.1,ly(xr)+.08,rz),p(xr,ly(xr),rz)],R1,0,.1);B.lr([p(xr,yE,rz),p(xr-.12,yE,rz)],R2*1.1);B.lr([p(xr,yE,rz),p(xr,wy(xr),rz)],R2*1.1);
  B.lr([p(xc0,ly(xc0),hb),p(lerp(xc0,xr,.55),wy(lerp(xc0,xr,.55)),hf(lerp(xc0,xr,.55))),p(xr,ly(xr),rz)],R3*1.4,BGC.P2,.02);
  if(ps.length>2||xR-xr>.9){const a=stay(lerp(xR,xr,.5));B.lr([a,p(xc0-.02,wy(xc0),hb)],R3*1.4,BGC.P2);B.x(a[0],a[1],a[2],R2);} // 支えの途中を腰へつなぐ
  // --- 席の後ろ：防火の板
  if(ty==='tub')B.x(xR,wy(xR)-.01,hf(xR),R2,BGC.P2);
  B.nt(()=>{K.plate([p(xc0,ly(xc0)+.02,-hb+.04),p(xc0,ly(xc0)+.02,hb-.04),p(xc0,wy(xc0)-.02,hb-.04),p(xc0,wy(xc0)-.02,-hb+.04)],[-.008,0,0],BGC.AL2);});
  // --- エンジンを受ける梁
  for(const e of engList()){const [fw,fd]=engFp(e),ex=(e.i+fw/2-L/2)*FRONT,ez=(e.j+fd/2-W/2),h=bgEng(e);if(!h)continue;const yt=h.yt+.02,z1=Math.min(fd/2-.16,rz-.05);B.t([p(ex-fw/2-.02,yt,ez-z1),p(ex+fw/2+.02,yt,ez-z1)],R2,BGC.P2);B.t([p(ex-fw/2-.02,yt,ez+z1),p(ex+fw/2+.02,yt,ez+z1)],R2,BGC.P2);for(const g of[-1,1]){const x=ex+g*fw/2,z=hf(x);B.t([p(x,yt,ez-z1),p(x,yt,ez+z1)],R2*.95,BGC.P2);for(const s of[1,-1])B.t([p(x,yt,ez+s*z1),p(x,wy(x),s*z)],R2*.95,BGC.P2);}}
  // --- 後ろの下の横の管（牽く輪が付く）
  B.x(xr-.1,ly(xr)+.08,rz,R2,BGC.P2);
}
// 管の色 CFG.bgc：iron＝黒い鉄、body＝車体の色（外壁の塗り）。無ければ型の標準（砂丘だけ車体の色）
const bgTc=()=>CFG.bgc==='body'||CFG.bgc==='iron'?CFG.bgc:CFG.bgb==='sand'?'body':'iron';
{const _p=bgParts;bgParts=function(){if(bgTc()!=='body')return _p.apply(this,arguments);bgToParts();const a=BGC.P,b=BGC.P2,d=bgDim(),c=bgCol((d.xc0+d.xc1)/2,1);BGC.P=c;BGC.P2=shadeHex(c,.8);try{return _p.apply(this,arguments);}finally{BGC.P=a;BGC.P2=b;}};}
// エンジンの上下の高さ：床の上に据えて、外から見せる（席の下に重なる所では、床の下に吊る）
function bgEng(e){const d=ENGINES[e.t],[fw,fd]=engFp(e),cl=effClear();for(let a=0;a<fw;a++)for(let b=0;b<fd;b++)if(LV[0][(e.j+b)*L+e.i+a]===1)return null;return{yb:cl+.05,yt:cl+.05+d.h};}

/* ---- 車輪の付け根：前は上下の長い腕、後ろは前から引く太い腕。どちらもばね2本組。凹凸に合わせて動く ---- */
const BGM=new Map();
function bgMat(VM,q){const X=q.x*FRONT,d=bgDim();if(X<(d.xc0+d.xc1)/2)return VM;const a=cySteer();return Math.abs(a)<1e-4?VM:M4.mul(VM,M4.mul(M4.tr(q.x,0,q.zc),M4.mul(M4.ry(-a),M4.tr(-q.x,0,-q.zc))));}
const tz0=p=>p[1].toFixed(2)+p[2].toFixed(2);
function bgSide(VM,U,q,Y){const {x,zc,s,R,w}=q,d=bgDim(),X=x*FRONT,fr=X>(d.xc0+d.xc1)/2,zw=s*zc-w/2+Math.min(.09,w*.25),yk=Math.round(Y*40)/40,yl=bgLy(d,X)*100+2,tp=bgTop(d,X),z0=o=>bgHf(d,X+o)-.01,km=Math.sqrt(d.T.r),key=[fr,X,R,w,zw,d.cl,FY,yk,d.hb,d.xc0,d.xA,d.top,CFG.bgb||'',tz0(tp)].map(v=>typeof v==='number'?v.toFixed(2):v).join()+(FRONT*s);
  let m=BGM.get(key);if(!m){const o1={one:1,p:0},P=cyS([],v=>[v[0]*FRONT,v[1],s*v[2]],V=>{const {la,t,bx,C,I}=V,y=yk*100,c0=d.cl*100+5,Lg=(a,b,p,c,n)=>la(a,b,p,c,{one:1,p:0,n:n||18}),T=(a,r,c,k)=>t(a,r,c,{one:1,p:0,n:12,k:k||4}),zi=zw-.06;
      // 軸受け・円盤・締め具
      Lg([0,y,zi-.08],[0,y,zw+.03],[[0,.045],[.2,.07],[.8,.075],[1,.06]],C.LG,22);Lg([0,y,zi-.03],[0,y,zi-.016],[[0,R*.44],[1,R*.44]],'#9a9ea0',36);bx(R*18*(fr?-1:1)-6,y-7,R*18*(fr?-1:1)+6,y+8,zi-.06,zi+.005,BGC.OR,.014,o1);
      const joint=(a,r)=>Lg([a[0]-5,a[1],a[2]],[a[0]+5,a[1],a[2]],[[0,r*.8],[.1,r],[.9,r],[1,r*.8]],BGC.K,16);
      const shock=(a,b,r,co)=>{const mm=k=>a.map((v,i)=>v+(b[i]-v)*k);Lg(mm(0),mm(.55),[[0,r*.7],[.04,r],[.96,r],[1,r*.85]],co?C.LG:BGC.K,16);Lg(mm(.5),mm(1),[[0,r*.42],[1,r*.42]],I.CH,12);if(co){const N=9,A0=[],l=Math.hypot((b[0]-a[0]),(b[1]-a[1]),(b[2]-a[2])*100)||1,dv=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])*100/l],u=norm([dv[1],-dv[0],0]),v2=[dv[1]*u[2]-dv[2]*u[1],dv[2]*u[0]-dv[0]*u[2],dv[0]*u[1]-dv[1]*u[0]];for(let j=0;j<=N*10;j++){const e=j/10*6.2832,k=.1+.78*j/(N*10),p=mm(k),g=r*1.75;A0.push(V.T([p[0]/100+(u[0]*Math.cos(e)+v2[0]*Math.sin(e))*g,p[1]/100+(u[1]*Math.cos(e)+v2[1]*Math.sin(e))*g,p[2]+(u[2]*Math.cos(e)+v2[2]*Math.sin(e))*g]));}const i=V.P.length;V.K.loftW(A0,.0095,'#b8602c',6);V.mk(i,'',0);for(const k of[.08,.88])Lg(mm(k),mm(k+.03),[[0,r*2],[1,r*2]],BGC.G,18);}else{const e=mm(.1),f=mm(.5);Lg([e[0]+5.5,e[1],e[2]],[f[0]+5.5,f[1],f[2]],[[0,r*.4],[.05,r*.55],[.95,r*.55],[1,r*.4]],C.LG,12);}for(const p of[a,b])Lg([p[0]-3,p[1],p[2]],[p[0]+3,p[1],p[2]],[[0,r*.8],[1,r*.8]],BGC.G,12);};
      const tx=(tp[0]-X)*100,ty=tp[1]*100-1,tz=tp[2];
      if(fr){const lo=y-R*20,up=y+R*22,ca=Math.max(yl+16,Math.min(bgWy(d,X)*100-3,FY*100+20));
        for(const k of[-1,1]){const a=[k*24,yl,z0(k*.24)],b=[k*20,ca,z0(k*.2)];T([a,[k*3,lo,zi-.03]],.024*km,BGC.P2);T([b,[k*2.4,up,zi-.05]],.018*km,BGC.P2);joint(a,.028);joint(b,.024);}
        const mL=k=>lerp(z0(0),zi-.03,k),yL=k=>lerp(yl,lo,k);const n=V.P.length;V.K.plate([[-24*.75,yL(.25),mL(.25)],[24*.75,yL(.25),mL(.25)],[4,yL(.93),mL(.93)],[-4,yL(.93),mL(.93)]].map(v=>[v[0]/100,v[1]/100+.012,v[2]]),[0,.007,0],BGC.G);V.mk(n,'',0);
        for(const b of[lo,up])Lg([0,b-3.4,zi-.035],[0,b+3.4,zi-.035],[[0,.02],[.3,.03],[.7,.03],[1,.02]],BGC.K,16);T([[0,lo,zi-.035],[0,y,zi-.03],[0,up,zi-.045]],.027,C.LG);
        const kb=.7,by=yL(kb)+4,bz=mL(kb);shock([tx+7,ty,tz],[6,by,bz],.027*km,1);shock([tx-7,ty,tz],[-7,by,bz],.031*km,0);
        T([[-9,c0+13,z0(0)-.05],[-10,y-2,zi-.04]],.011,I.CH);Lg([-9,c0+13,z0(0)-.02],[-9.4,lerp(c0+13,y-2,.35),lerp(z0(0),zi-.04,.35)],[[0,.022],[.2,.032],[.4,.022],[.6,.03],[.8,.02],[1,.024]],BGC.K,14);}
      else{const pv=[Math.min(118,(d.xc0-X)*100+4),c0+5,Math.min(d.hb,bgHf(d,X+1))+.03],pz=lerp(pv[2],zi,.0);
        // 引く腕：前の付け根から車輪まで、先が細くなる箱形の腕
        const n=V.P.length,E=(k,h,g)=>{const e=k===0?pv:[4,y-1,zi-.075];return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[e[0]/100,(e[1]+b*h)/100,e[2]+a*g]);};V.K.rings([E(0,3.8*km,.03*km),[-1,-1,1,1].map((a,i)=>[lerp(pv[0],4,.6)/100,(lerp(pv[1],y-1,.6)+[-7,-7,7,7][i])/100,lerp(pv[2],zi-.075,.6)+[-1,1,1,-1][i]*.036]),E(1,7,.038*km)].map((r,i)=>i===1?r:r),BGC.P2);V.mk(n,'',0);
        Lg([pv[0],pv[1],pv[2]-.08],[pv[0],pv[1],pv[2]+.05],[[0,.034],[.1,.042],[.9,.042],[1,.034]],BGC.K,18);
        // 横の2本のつなぎ棒と、動力の軸（ゴムの蛇腹）
        for(const [b,c,z] of[[-8,yl,Math.max(.1,z0(-.08)-.02)],[-4,c0+15,Math.max(.12,z0(0)*.45)]])T([[b,c,z],[-6,y+(c>c0+10?9:-9),zi-.05]],.016,C.LG);
        const zd=Math.max(.12,z0(0)*.45);Lg([0,FY*100+4,zd],[0,y,zi-.05],[[0,.022],[1,.022]],I.GD,14);for(const [u,v] of[[.0,.2],[.8,.98]]){const e=k=>{const g=u+(v-u)*k;return[0,lerp(FY*100+4,y,g),lerp(zd,zi-.05,g)];};Lg(e(0),e(1),[[0,.03],[.15,.052],[.3,.038],[.45,.047],[.6,.034],[.75,.041],[1,.026]],BGC.K,18);}
        const ka=.66,b=[lerp(pv[0],4,ka),lerp(pv[1],y-1,ka)+7,lerp(pv[2],zi-.075,ka)];shock([tx+6,ty,tz],[b[0]+6,b[1],b[2]],.029*km,1);shock([tx-8,ty,tz],[b[0]-10,b[1],b[2]],.033*km,0);}
      });m=fillMesh(mkMesh(),P,{});if(BGM.size>220)BGM.clear();BGM.set(key,m);}
  drawMesh(m,M4.mul(VM,M4.tr(x,0,0)));}

/* ---- 席：深いいす。運転席にはハンドルとペダル、となりの席には握り棒 ---- a＝左右、x＝席のマスの前の端から後ろへ（cm）、y＝床から（cm） */
const BGS={bgseat:{name:'バギーの運転席',wt:.05,st:'運転',col:'#6a3a2c'},bgseat2:{name:'バギーの同乗席',wt:.04,col:'#3e4a42'}};
function bgSeatParts(it,out){const base=lvY(it.lv||0),P=[],drv=it.t==='bgseat';cyS(P,v=>{const w=g2w(...l2g(it,.5+v[2],v[0]));return[w[0],base+v[1],w[1]];},V=>{const {la,t,bx,C,I,K}=V,CL='#7a7058',CL2='#4d4538',o1={p:0};
    // 殻と座布団：前の縁から背もたれの上までの1つながり
    const S=[[44,21,.205],[56,17.5,.215],[70,15,.225],[79,16.5,.23],[85,25,.232],[88,40,.235],[91,58,.225],[93.5,72,.17],[95,80,.135],[97,95,.125]],N=S.map((p,j)=>{const a=S[Math.max(0,j-1)],b=S[Math.min(S.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l];});
    const slab=(i0,i1,off,th,dw,c)=>{const n=P.length;K.rings(S.slice(i0,i1+1).map((p,k)=>{const j=i0+k,[u,v]=N[j],w=p[2]+dw,g=(z,h)=>[(p[0]+u*h)/100,(p[1]+v*h)/100,z];return[g(-w,off+th*.5),g(-w+.025,off),g(w-.025,off),g(w,off+th*.5),g(w-.025,off+th),g(-w+.025,off+th)];}),c);P[n].sm=1;V.mk(n,'',0);};
    slab(0,9,-5,3,.03,BGC.K);slab(0,6,-2.2,4.4,-.05,CL);slab(7,9,-2.2,4,-.01,CL2);
    for(const s of[1,-1]){const n=P.length,F=(i0,i1,h)=>K.loftW(S.slice(i0,i1+1).map((p,k)=>{const j=i0+k;return V.T([(p[0]+N[j][0]*h)/100,(p[1]+N[j][1]*h)/100,s*(p[2]-.01)]);}),t=>.026+.026*Math.sin(Math.PI*clamp(t*.9+.05,0,1)),CL2,10);F(0,3,2.5);F(4,6,3.5);for(let i=n;i<P.length;i++)P[i].sm=1;V.mk(n,'',0);}
    for(let i=0;i<4;i++){const j=[1,2,4,5][i],p=S[j],[u,v]=N[j];t([[p[0]+u*2.4,p[1]+v*2.4,-p[2]+.08],[p[0]+u*2.4,p[1]+v*2.4,p[2]-.08]],.004,CL2,{one:1,p:0});}
    // 締める帯（肩・腰）と留め金
    for(const s of[1,-1]){const n=P.length,B=[[91.4,70],[88.9,58],[85.7,41],[82.3,26]].map(([x,y])=>[x/100,y/100]);K.rings(B.map(([x,y],i)=>{const z=s*lerp(.075,.03,i/3);return[[x,y,z-.02],[x,y,z+.02],[x+.004,y,z+.02],[x+.004,y,z-.02]];}),BGC.OR);V.mk(n,'',0);}bx(70,17.6,77,19.4,-.035,.035,I.CH,.006,{one:1,p:0});
    // 足と床のレール
    for(const x of[50,76])t([[x,13,.17],[x,2,.19]],.013,BGC.P2,{p:0});bx(42,0,86,2.4,.17,.21,BGC.G,.006,o1);
    for(const s of[1,-1]){t([[-1,56,.2*s],[-6,1.2,.17*s]],.013,BGC.P2,{one:1,p:0});t([[-6,-17,.17*s],[-6,1.2,.17*s],[-26,1.2,.17*s],[-26,-15,.17*s]],.013,BGC.P2,{one:1,p:0,k:3});} // 棒を床へ下ろす柱と、足元の板をつなぐ管
    if(drv){// 計器の箱・ハンドルの軸・輪・ペダル・変速の棒
      bx(-7,52,6,63,-.17,.17,BGC.K,.02,{one:1,p:0});t([[-1,56,-.42],[-1,56,.42]],.019,BGC.P,{one:1,p:0});for(const [z,r] of[[-.09,.034],[0,.045],[.09,.034]]){la([5,58,z],[7,58,z],[[0,r],[1,r]],I.CH,{one:1,p:0});la([6.6,58,z],[7.4,58,z],[[0,r*.86],[1,r*.86]],'#d8d2bc',{one:1,p:0});}
      la([0,53,0],[23,61,0],[[0,.022],[.8,.018],[.86,.035],[1,.035]],BGC.G,{one:1,p:0});{const n=P.length,A=[],c=[24,61.5],a=Math.atan2(8,23);for(let i=0;i<=26;i++){const e=i/26*6.2832,r=.158,f=Math.sin(e)<-.75?.93:1;A.push(V.T([(c[0]-Math.sin(e)*r*100*Math.sin(a))/100,(c[1]+Math.sin(e)*f*r*100*Math.cos(a))/100,Math.cos(e)*r]));}K.loftW(A,.0145,BGC.K,8);P[n].sm=1;for(const e of[.2,2.94,4.71]){const q=[c[0]-Math.sin(e)*15*Math.sin(a),c[1]+Math.sin(e)*14.6*Math.cos(a),Math.cos(e)*.15];V.mk(n,'',0);t([[c[0]-.6,c[1],0],q],.0095,BGC.AL2,{one:1,p:0});}V.mk(n,'',0);}
      for(const [z,c] of[[-.12,BGC.AL],[.0,BGC.AL],[.12,BGC.AL2]]){t([[-20,2,z],[-24,14,z]],.009,BGC.G,{one:1,p:0});bx(-26.5,10,-24,19,z-.035,z+.035,c,.006,{one:1,p:0});}bx(-30,0,-14,2.4,-.2,.2,BGC.G,.008,{one:1,p:0});
      t([[26,1,.29],[25,30,.29],[29,42,.285]],.0105,I.CH,{one:1,p:0});la([29,41,.285],[30,48,.285],[[0,.014],[.3,.024],[.8,.024],[1,.012]],BGC.K,{one:1,p:0});bx(18,0,36,8,.255,.325,BGC.K,.012,{one:1,p:0});}
    else{t([[-1,56,-.42],[-1,56,.42]],.019,BGC.P,{one:1,p:0});t([[-1,56,-.15],[13,58,-.15],[13,58,.15],[-1,56,.15]],.013,BGC.P2,{one:1,p:0,k:3});la([13,58,-.1],[13,58,.1],[[0,.019],[1,.019]],BGC.K,{one:1,p:0});bx(-34,0,-18,3,-.18,.18,BGC.G,.01,{one:1,p:0});}
  });for(const p of P){p.item=it.id;out.push(p);}}
for(const [k,d] of Object.entries(BGS)){ITEMS[k]=Object.assign({name:d.name,cat:'操縦室',w:1,d:1,col:d.col,wt:d.wt,pw:0,cf:0,bgs:1,tiers:0,use:d.st?{on:true,slots:[[.5,.7,.17,'sit']]}:{on:true,kind:'sit',slots:[[.5,.7,.17,'sit']]},build(){}},d.st?{station:d.st}:{});FDOFF.add(k);}
// 形は js/vehicle-base.js の buildItemParts から bgSeatParts を呼ぶ（細かい位置・傾き・倍率・塗装の計算より内側で作らないと、効かない）
// 運転席があれば、前がよく見える
{const _c=calcBridgeWin;calcBridgeWin=function(){_c.apply(this,arguments);const o=items.find(o=>o.t==='bgseat');if(!o||items.some(q=>ITEMS[q.t].cockpit)&&VIS.v>=.8)return;const p=l2g(o,.5,.5),q=l2g(o,.5,-.5),fx=Math.round(q[0]-p[0]),side=!fx;if(fx)FRONT=fx;VIS={v:side?.55:1,front:FRONT,why:side?'運転席が横を向いています':'',side,aid:0};};}
// 座り方（js/human-sit.js の hmSeat から呼ぶ）：深く寝たいすに背を付け、足は前へ伸ばす。運転する人はハンドルを握る
function bgSeatAt(cr){const o=cr.pose==='sit'&&cr.res?items.find(q=>String(q.id)===cr.res.split(':')[0]):null;if(!o||!ITEMS[o.t]||!ITEMS[o.t].bgs)return null;const k=o.sc||1,e=-(o.ry||0)*Math.PI/180,m=g2w(...l2g(o,.5,.5)),mv=q=>{const u=(q[0]-m[0])*k,v=(q[1]-m[1])*k;return[m[0]+u*Math.cos(e)-v*Math.sin(e)+(o.ox||0),m[1]+u*Math.sin(e)+v*Math.cos(e)+(o.oz||0)];},a=mv(g2w(...l2g(o,.5,.7))),b=mv(g2w(...l2g(o,.5,.2))),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,[x,z]=g2w(cr.px,cr.pz);
  return{ok:1,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,h0:.175*k+(o.oy||0),ox:a[0]-x,oz:a[1]-z,ef:.24,eb:.12,B:[[.14,.15],[.22,.17],[.30,.185],[.38,.20],[.46,.215]],al:null,ar:null,ride:{foot:[1,-1].map(()=>[.11,-.03,.86]),grip:o.t==='bgseat'?[1,-1].map(()=>[.152,.45,.455]):[1,-1].map(()=>[.085,.42,.57])}};}

/* ---- 乗る人：停まっている間も席に座る。席の無い人は、車両の横に立って待つ（籠の中を歩き回らない） ---- */
const bgAll=()=>bgOn()&&!LV.slice(1).some(a=>a.some(v=>v===1))&&items.some(o=>o.t==='bgseat');
{const _u=updateCrew;updateCrew=function(dt){if(DRIVE.on||battle||!bgAll())return _u.apply(this,arguments);cySit();const n=cySeats().length;crew.forEach((c,k)=>{if(k<n)return;if(c.res)release(c);c.path=[];c.final=null;c.after=null;c.headW=null;c.pose='stand';c.label='車両の横で待っている';c.px=L/2-(k-n)*.9;c.pz=W+2.4;c.wy=-FY;c.py=0;c.face=[0,-1];c.timer=.5;c.phase+=dt*.2;});};}

/* ---- 車台の作りを替える・形を選ぶ ---- */
// 何も付いていない車台には、幅広の四輪を付ける（前は細め、後ろは太め）
function bgWheels(d0){const d=d0||1,P=[],f=L-1,r=L>4?0:0;for(const j of[-1,W]){P.push({i:f,j,d,w:+(d*.3).toFixed(2),o:.16,t:'military'});P.push({i:r,j,d:+(d*1.06).toFixed(2),w:+(d*.48).toFixed(2),o:.08,t:'desert'});}return{on:true,t:'desert',P,lift:0,hb:'dish'};}
function bgSet(){CFG.frm='bug';let m='車台をバギーにしました。部屋のマスが人の乗る籠、その後ろがエンジンの場所です。車台は管のフレームだけなので、鼻や屋根などは「バギーの部品」から1つずつ付けます';CFG.bgv=2;if(!tireMode()){CFG.tires=bgWheels(clamp(.7+W*.15,.85,2));CFG.legs=null;m+='。幅広の四輪も付けました';}return m;}
const BGIC={
  bgd:{slim:'M18 6H28V28H18Z M5 17H14M10 13L14 17L10 21M41 17H32M36 13L32 17L36 21',std:'M14 6H32V28H14Z',wide:'M9 6H37V28H9Z M23 17H14M18 13L14 17L18 21M23 17H32M28 13L32 17L28 21'},
  bgh:{low:'M6 27L13 16H33L40 27Z',std:'M6 27L13 11H33L40 27Z',high:'M6 27L13 5H33L40 27Z'}};
const BGBI={'':'M3 22L13 19L20 13H28L32 18L43 22V24H3Z M27 8H40',sand:'M3 21L15 18L22 9H31L36 18L43 20L40 24H6ZM15 18L31 9M22 9L28 23',trail:'M6 21V15H15L18 6H34L36 15H41V21Z M16 4H35',tub:'M4 22Q8 13 14 16H27L31 14Q38 12 42 22Z M29 14L33 6',big:'M4 21V12H14L17 4H35V12H42V21Z M4 16H42'};
function bgBtns(){if(!bgOn())return'';const sv=(d,f)=>`<svg width="46" height="34" viewBox="0 0 46 34"><path d="${d}" fill="${f?'#8a7448':'none'}" fill-rule="evenodd" stroke="#b8b09a" stroke-width="2.2" stroke-linejoin="round"/></svg>`,w=c=>c.map(([x,r])=>`<circle cx="${x}" cy="26" r="${r}" fill="#3a3834" stroke="#8a846e" stroke-width="1.6"/>`).join('');
  const TW={'':[[8,4.5],[38,5]],sand:[[9,4],[36,6.5]],trail:[[10,6.5],[36,6.5]],tub:[[11,5],[35,5.5]],big:[[9,6],[37,6]]};let h=SEP('バギーの型')+Object.keys(BGT0).map(v=>`<button class="it${(BGT0[CFG.bgb]?CFG.bgb:'')===v?' on':''}" data-keep="1" data-bgk="bgb:${v}">${sv(BGBI[v],v!=='sand').replace('</svg>',w(TW[v])+'</svg>')}${BGT0[v].n}<small>${BGT0[v].sm}</small></button>`).join('');
  for(const k of['bgd','bgh'])h+=SEP('バギーの'+BGO[k][0])+Object.keys(BGO[k][1]).map(v=>`<button class="it${bgPick(k)===v?' on':''}" data-keep="1" data-bgk="${k}:${v}">${sv(BGIC[k][v],v==='std')}${BGO[k][1][v]}</button>`).join('');
  h+=SEP('バギーの管の色')+[['iron','黒い鉄','#34373a'],['body','車体の色',CFG.col]].map(([v,n,c])=>`<button class="it${bgTc()===v?' on':''}" data-keep="1" data-bgk="bgc:${v}"><svg width="46" height="34" viewBox="0 0 46 34"><path d="M5 27L12 9H33L41 27" fill="none" stroke="#b8b09a" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 27L12 9H33L41 27" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>${n}</button>`).join('');
  h+=SEP('バギーの部品をまとめて')+`<button class="it" data-keep="1" data-bgset="1">${sv('M4 24L6 15L16 8H29L42 18V25H4Z M10 5H28',1)}ひとそろい付ける<small>この型の標準</small></button><button class="it" data-keep="1" data-bgset="0">${sv('M4 26L10 11H30L42 26ZM10 11L20 26L30 11')}全部外す<small>フレームだけに</small></button>`;
  for(const g of [BGG[5],FSWG,...BGG.slice(0,5)])h+=SEP(g)+Object.keys(BKT).filter(k=>BKT[k].g===g).map(k=>{const u=bkIcon(k);return`<button class="it${tool==='blkAdd'&&BKS.s===k?' on':''}" data-bks="${k}">${u?`<img src="${u}" style="width:46px;height:34px;object-fit:contain;display:block;margin:0 auto 2px">`:''}${BKT[k].n}${BKT[k].dk?'<small>飾り</small>':''}</button>`;}).join('');
  if(tireMode())for(const [e,n] of[['f','前'],['r','後ろ']]){const t=bgAx(e)[0],c=tireCfg().t,u=t&&TIRET[t.p.t]?t.p.t:c;if(t)h+=SEP(n+'のタイヤの種類')+Object.entries(TIRET).filter(([k])=>k!=='tritrk').map(([k,D])=>`<button class="it${u===k?' on':''}" data-keep="1" data-bgt="${e}:${k}">${tireIcon(k)}${D.n}</button>`).join('');}
  return h;}
// 前（または後ろ）の車輪
function bgAx(e){const d=bgDim(),m=(d.xc0+d.xc1)/2;return tirePts().filter(q=>q.p&&!q.mnt&&(q.x*FRONT>m)===(e==='f'));}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);const go=f=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();f();changed(true);buildPalette();};
  document.querySelectorAll('[data-bgk]').forEach(b=>b.onclick=()=>go(()=>{const [k,v]=b.dataset.bgk.split(':'),f=()=>{if(k==='bgc')CFG.bgc=v;else if(k==='bgb'?v:v!=='std')CFG[k]=v;else delete CFG[k];};if(k==='bgc'){f();return;}bgRefit(f);if(k==='bgb')toast(`フレームを「${bgT().n}」にしました。付いている部品はそのまま、新しいフレームに合わせました`);}));
  document.querySelectorAll('[data-bgset]').forEach(b=>b.onclick=()=>go(()=>{if(b.dataset.bgset==='1'){bgFit();toast(`「${bgT().n}」の部品をひとそろい付けました。1つずつ動かしたり外したりできます`);}else{const n=bgStrip();toast(n?`バギーの部品を${n}個外しました`:'バギーの部品は付いていません');}}));
  document.querySelectorAll('[data-bgt]').forEach(b=>b.onclick=()=>go(()=>{const [e,k]=b.dataset.bgt.split(':'),c=tireCfg(),S=bgAx(e).map(q=>q.p.i+','+q.p.j),P=(c.P||tireStdCells()).map(p=>S.includes(p.i+','+p.j)?Object.assign({},p,{t:k}):Object.assign({},p));CFG.tires=Object.assign({},CFG.tires,{on:true,P});}));};}
{const _p=pickTool;pickTool=function(k){if(ITEMS[k]&&ITEMS[k].bgs&&tool!==k)rotNext=FRONT<0?3:1;return _p.apply(this,arguments);};}

// 席は、内部の「操縦室」の先頭に並べる（バギーの車台のときだけ。js/cab-ui.js から呼ぶ）
const bgSeatBtns=()=>bgOn()?SEP('バギーの席')+Object.keys(BGS).map(k=>itemBtn(k,ITEMS[k])).join(''):'';

/* ---- 見本の車両 ---- b＝型、rm＝部屋のマス [i0,i1]、s＝席 [種類,i,j]、T＝[i,直径,幅,離す,種類,ホイール] */
const BGSMP={bug1:{L:4,W:1,b:'',rm:[2,2],col:'#a8532c',s:[['bgseat',2,0]],e:['i4',0,0,0],T:[[3,.8,.24,.3,'slick','silver'],[0,.94,.42,.22,'desert','silver']],o:{bgw:'low'}},
  bug2:{L:5,W:2,b:'',rm:[3,3],col:'#b5532e',s:[['bgseat',3,0],['bgseat2',3,1]],e:['boxer',0,0,0],T:[[4,.86,.28,.16,'military','silver'],[0,1,.48,.06,'desert','silver']],o:{}},
  bug3:{L:5,W:2,b:'sand',rm:[2,2],col:'#4a6c8c',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[4,.86,.2,.18,'slick','spoke'],[0,1.1,.56,.06,'paddle','dish']],o:{}},
  bug4:{L:7,W:2,b:'big',rm:[3,4],col:'#6f7c5a',s:[['bgseat',4,0],['bgseat2',4,1],['bgseat2',3,0],['bgseat2',3,1]],e:['boxer',0,0,0],T:[[6,1.12,.4,.36,'mud','lug'],[1,1.18,.46,.16,'mud','lug']],o:{}},
  bug5:{L:5,W:3,b:'trail',rm:[2,3],col:'#8a6f42',s:[['bgseat',3,0],['bgseat2',3,2]],e:['v8',0,0,1],T:[[4,1.3,.46,.38,'mud','hole'],[0,1.3,.46,.16,'mud','hole']],o:{}},
  bug6:{L:4,W:2,b:'tub',rm:[2,2],col:'#7d8f86',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[3,.8,.3,.18,'military','dish'],[0,.92,.44,0,'desert','dish']],o:{}},
  bug7:{L:8,W:3,b:'big',rm:[3,5],col:'#a58d66',s:[['bgseat',5,0],['bgseat2',5,2],['bgseat2',4,0],['bgseat2',4,2]],e:['v8',0,0,1],T:[[7,1.36,.46,.36,'military','lug'],[1,1.42,.54,.14,'military','lug']],o:{bgt:'rack',bgs:'nerf'}},
  // 絵の形の見本10台（作者の絵 2026-12-25）。pk＝付ける部品（*.78 は大きさの倍率）、li＝車高。部品は js/buggy-form.js・buggy-form2.js
  bgp1:{L:4,W:2,b:'tub',rm:[1,2],col:'#aba270',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[3,0.95,0.37,0.1,'bk_blob','bk_drum'],[0,0.95,0.37,0.1,'bk_blob','bk_drum']],o:{bgh:'low',bgd:'slim'},li:0,pk:['fc_hump','b_hull']},
  bgp2:{L:3,W:1,b:'tub',rm:[1,1],col:'#80976a',s:[['bgseat',1,0]],e:['boxer',0,0,0],T:[[2,0.75,0.27,0.23,'bk_vee','bk_wave'],[0,0.75,0.27,0.19,'bk_vee','bk_wave']],o:{bgh:'low'},li:-0.1,pk:['fc_snout','b_farm','f_snake']},
  bgp4:{L:3,W:1,b:'tub',rm:[1,1],col:'#d9a062',s:[['bgseat',1,0]],e:['boxer',0,0,0],T:[[2,0.96,0.41,0.26,'bk_vee','bk_bowl'],[0,0.96,0.41,0.23,'bk_vee','bk_bowl']],o:{bgh:'low'},li:0,pk:['fc_beetle','b_beet','t_pods*.78']},
  bgp5:{L:3,W:1,b:'tub',rm:[1,1],col:'#e88a48',s:[['bgseat',1,0]],e:['boxer',0,0,0],T:[[2,0.96,0.43,0.17,'bk_blob','bk_ring'],[0,0.96,0.43,0.17,'bk_blob','bk_ring']],o:{bgh:'low'},li:0,pk:['fc_flow','b_tail']},
  bgp6:{L:3,W:2,b:'tub',rm:[1,1],col:'#86966c',s:[['bgseat',1,0],['bgseat2',1,1]],e:['boxer',0,0,0],T:[[2,0.84,0.34,0.15,'bk_blob','bk_dome'],[0,0.84,0.34,0.15,'bk_blob','bk_dome']],o:{bgh:'low',bgd:'slim'},li:-0.06,pk:['fc_frog','b_tall','b_can']},
  bgp7:{L:3,W:2,b:'tub',rm:[1,1],col:'#bfa670',s:[['bgseat',1,0],['bgseat2',1,1]],e:['boxer',0,0,0],T:[[2,1.02,0.41,0.1,'bk_blob','bk_axle'],[0,1.02,0.41,0.1,'bk_blob','bk_axle']],o:{bgh:'low',bgd:'slim'},li:0,pk:['fc_muz','b_box','f_step']},
  bgp8:{L:4,W:2,b:'tub',rm:[1,1],col:'#748766',s:[['bgseat',1,0],['bgseat2',1,1]],e:['boxer',0,0,0],T:[[3,0.92,0.34,0.12,'bk_blob','bk_eight'],[0,0.92,0.34,0.12,'bk_blob','bk_eight']],o:{bgh:'low',bgd:'slim'},li:0,pk:['fc_shell','b_line','f_snake']},
  bgp9:{L:3,W:2,b:'tub',rm:[1,1],col:'#687a5b',s:[['bgseat',1,0],['bgseat2',1,1]],e:['boxer',0,0,0],T:[[2,0.95,0.35,0.15,'bk_blob','bk_studs'],[0,0.95,0.35,0.09,'bk_blob','bk_studs']],o:{bgh:'low',bgd:'slim'},li:0,pk:['fc_jeep','b_bar']},
  bgp10:{L:3,W:2,b:'tub',rm:[1,1],col:'#8a8c5c',s:[['bgseat',1,0],['bgseat2',1,1]],e:['boxer',0,0,0],T:[[2,0.78,0.33,0.15,'bk_blob','bk_step'],[0,0.78,0.33,0.11,'bk_blob','bk_step']],o:{bgh:'low',bgd:'slim'},li:-0.1,pk:['fc_lob','b_step']},
  bgp11:{L:3,W:2,b:'tub',rm:[1,1],col:'#6f8f68',s:[['bgseat',1,0],['bgseat2',1,1]],e:['boxer',0,0,0],T:[[2,0.9,0.32,0.12,'bk_blob','bk_vent'],[0,0.9,0.32,0.08,'bk_blob','bk_vent']],o:{bgh:'low',bgd:'slim'},li:0,pk:['fc_deck','b_pick']}};
let BGPKW=null; // 絵の形の見本の部品。車高が決まる組み立ての初めに付ける（bgToParts）
function bgSample(k){BGPKW=null;const S=BGSMP[k];SIZES.C={name:'自由',L:S.L,W:S.W,base:0};setSize('C',false);svReset();newLevels();items=[];rect(0,S.rm[0],0,S.rm[1],S.W-1,1);Object.assign(CFG,{frm:'bug',col:S.col,cabf:null,railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},
    tires:{on:true,t:'desert',P:S.T.flatMap(([i,d,w,o,t,hb])=>[-1,S.W].map(j=>({i,j,d,w,o,t,hb}))),lift:0,hb:'dish'},engines:[{t:S.e[0],i:S.e[1],j:S.e[2],r:S.e[3]}]},S.b?{bgb:S.b}:{},S.o);for(const [t,i,j] of S.s)items.push({id:nextId++,t,i,j,r:1,lv:0});rebuildOcc();if(S.pk){CFG.tires.lift=S.li||0;CFG.bgv=2;CFG.bk=[];BGPKW=S.pk;}}
