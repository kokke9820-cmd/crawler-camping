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
  can(x,y,z,s,c){const w=.125,h=.36,t=.075;c=c||'#5c6144';K.cbox(x-w,y,z-t,x+w,y+h,z+t,.025,c);for(const k of[1,-1])for(const e of[1,-1])K.plate([[x-w*.7*e,y+.06,z+k*t],[x-w*.7*e+.03*e,y+.05,z+k*t],[x+w*.7*e,y+h-.08,z+k*t],[x+w*.7*e-.03*e,y+h-.07,z+k*t]],[0,0,k*.008],shadeHex(c,.82));for(const e of[-.045,0,.045])K.tube([x-w*.5,y+h+.022,z+e],[x+w*.35,y+h+.022,z+e],.008,shadeHex(c,.8),6);for(const e of[-.5,.35])K.cbox(x+w*e-.012,y+h-.005,z-.05,x+w*e+.012,y+h+.024,z+.05,.004,shadeHex(c,.8));K.tube([x+w*.72,y+h-.01,z],[x+w*.72,y+h+.035,z],.022,BGC.AL,10);},
  // 巻いた布・寝袋
  roll(x,y,z0,z1,r,c,ax){y-=r*.09;const n=P.length,p=(z,q)=>ax?[z,y,x]:[x,y,z],N=14;K.loftW([p(z0),p(z0+.01),p(lerp(z0,z1,.3)),p(lerp(z0,z1,.7)),p(z1-.01),p(z1)],t=>r*(t<.05||t>.95?.72:1+.03*Math.sin(t*19)),c,N);P[n].sm=1;for(const t of[.22,.5,.78]){const z=lerp(z0,z1,t);K.tube(p(z-.013),p(z+.013),r*1.045,'#2f2c26',N);}for(const [z,e] of[[z0,-1],[z1,1]])K.tube(p(z+e*.003),p(z+e*.008),r*.38,shadeHex(c,.7),10);},
  // 巻いた綱（面の向き s*z）
  rope(x,y,z,s,R){for(let i=0;i<4;i++){const A=[],r=R-(i%2)*.018;for(let k=0;k<=20;k++){const a=k/20*6.2832;A.push([x+Math.cos(a)*r*.86,y+Math.sin(a)*r,z+s*(.012+i*.013)]);}const n=P.length;K.loftW(A,.0125,i%2?'#b09a6a':'#a08a5c',6);P[n].sm=1;}K.cbox(x-.02,y+R*.7,Math.min(z,z+s*.07),x+.02,y+R*1.12,Math.max(z,z+s*.07),.006,'#4d3a28');},
  // 砂から出るときの穴あき板
  ladder(x0,x1,y0,y1,z,s){const c='#8d8a72';K.plate([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[0,0,s*.016],c);for(const y of[y0,y1-.022])K.cbox(x0,y,Math.min(z,z+s*.03),x1,y+.022,Math.max(z,z+s*.03),.005,shadeHex(c,.86));const n=Math.max(3,Math.round((x1-x0)/.12));for(let i=0;i<n;i++)for(const v of[.33,.67]){const x=lerp(x0,x1,(i+.5)/n),y=lerp(y0,y1,v);K.tube([x,y,z+s*.012],[x,y,z+s*.0185],.026,'#22211e',10);}},
  shovel(x0,x1,y,z,s){K.tube([x0+.2,y,z],[x1,y,z],.013,'#8a6a44',8);K.plate([[x0+.22,y-.02,z],[x0+.2,y-.07,z],[x0+.05,y-.065,z],[x0,y,z],[x0+.05,y+.065,z],[x0+.2,y+.07,z],[x0+.22,y+.02,z]],[0,0,s*.008],'#6c6f70');K.tube([x1,y-.05,z],[x1,y+.05,z],.012,'#3a3a38',8);},
  box(x0,y0,z0,x1,y1,z1,c){K.cbox(x0,y0,z0,x1,y1,z1,.018,c);K.cbox(x0-.006,lerp(y0,y1,.74),z0-.006,x1+.006,lerp(y0,y1,.79),z1+.006,.004,shadeHex(c,.7));for(const e of[.25,.75]){const x=lerp(x0,x1,e);for(const [z,k] of[[z0,-1],[z1,1]])K.cbox(x-.018,lerp(y0,y1,.66),Math.min(z,z+k*.014),x+.018,lerp(y0,y1,.84),Math.max(z,z+k*.014),.004,BGC.AL);}},
  bag(x0,y0,z,s,x1,y1,t,c){const m=(a,b)=>lerp(x0,x1,a),n=P.length,Z=k=>z+s*t*k,R=[[0,1],[.06,1.0],[.8,.92],[1,.7]].map(([k,q])=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,w=(x1-x0)/2*q,h=(y1-y0)/2*q;return[...Array(16).keys()].map(i=>{const a=i/16*6.2832,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.42);return[cx+w*f(Math.cos(a)),cy+h*f(Math.sin(a)),Z(k)];});});K.rings(R,c);P[n].sm=1;K.plate([[x0+.01,y1-.01,Z(1.0)],[x1-.01,y1-.01,Z(1.0)],[x1-.03,lerp(y0,y1,.52),Z(1.04)],[x0+.03,lerp(y0,y1,.52),Z(1.04)]],[0,0,s*.01],shadeHex(c,.82));for(const e of[.28,.72]){const x=m(e);K.cbox(x-.013,lerp(y0,y1,.3),Math.min(Z(.98),Z(1.0)+s*.02),x+.013,y1,Math.max(Z(.98),Z(1.0)+s*.02),.004,'#3a2c20');K.cbox(x-.02,lerp(y0,y1,.42),Math.min(Z(1),Z(1)+s*.026),x+.02,lerp(y0,y1,.5),Math.max(Z(1),Z(1)+s*.026),.004,BGC.AL2);}}};
  for(const k of Object.keys(G)){const f=G[k];G[k]=(...a)=>B.nt(()=>f(...a));}return G;}
// 7つの棒で書く、車両の番号（色と大きさから決まる）
const BGSEG=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
function bgDigit(K,n,q,x,y,w,h,c){const S=BGSEG[n],t=h*.17,b=(x0,y0,x1,y1)=>K.plate([q(x0,y0),q(x1,y0),q(x1,y1),q(x0,y1)],[0,0,q(0,0)[2]>0?.003:-.003],c);if(+S[0])b(x,y+h-t,x+w,y+h);if(+S[1])b(x,y+h/2,x+t,y+h);if(+S[2])b(x+w-t,y+h/2,x+w,y+h);if(+S[3])b(x,y+h/2-t/2,x+w,y+h/2+t/2);if(+S[4])b(x,y,x+t,y+h/2);if(+S[5])b(x+w-t,y,x+w,y+h/2);if(+S[6])b(x,y,x+w,y+t);}

/* ---- 車体 ---- */
function bgParts(base,cl){const d=bgDim(),{T,xc0,xc1,xA,xn,xr,hb,nz,rz,top}=d,B=bgKit(base),K=B.K,G=bgGoods(B),fy=FY,wy=x=>bgWy(d,x),ly=x=>bgLy(d,x),hf=x=>bgHf(d,x),ty=CFG.bgb&&BGT0[CFG.bgb]?CFG.bgb:'race',R1=.027*T.r,R2=.019*T.r,R3=.0125*T.r;
  const hp=boxPart(-L/2-.05,cl,-W/2,L/2+.1,fy+.02,W/2,HULL);hp._hpx=1;base.push(hp); // 押した所を調べる面
  const O=k=>bgPick(k),pk=O('bgp'),nk=O('bgn'),tk=O('bgt'),bare=pk==='bare',C1=CAB,C2=shadeHex(CAB,.74),p=(x,y,z)=>[x,y,z],rnd=i=>{const v=Math.sin(i*127.1+L*3.7+W*9.1)*43758.5;return v-Math.floor(v);};
  const hr=Math.max(.29,hb-T.hi*Math.min(1,W*.6)),xF=Math.max(xc0+.4,Math.min(xA-T.fr,xc1-.1)),xR=xc0+.06;
  const nt=()=>{base[base.length-1].nt=1;},X=[...new Set((tireMode()?tirePts():[]).filter(q=>!q.under&&!q.mnt).map(q=>+(q.x*FRONT).toFixed(2)))],mid=(xc0+xc1)/2;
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
  if(bare||pk==='cloth')for(const [a,c] of[[xr,xc0],[xc0,xA],[xA,xn]]){const n=Math.max(1,Math.round((c-a)/.7));for(let i=0;i<n;i++){const u=lerp(a,c,i/n),v=lerp(a,c,(i+1)/n);B.lr([p(u,(i&1?wy:ly)(u),hf(u)),p(v,(i&1?ly:wy)(v),hf(v))],R3*1.15,BGC.P2);if(i)B.lr([p(u,ly(u),hf(u)),p(u,wy(u),hf(u))],R3*1.15,BGC.P2);}}
  // --- 籠：後ろの輪がいちばん太い。前の柱は寝かせ、横の支えは細く
  const rb=T.b,ym=lerp(wy(xR),top,.55);
  B.t([p(xR,wy(xR),-hb),p(xR,ym,-hb+.02),p(xR,top,-hr),p(xR,top,hr),p(xR,ym,hb-.02),p(xR,wy(xR),hb)],R1*1.22,0,rb*1.3);
  const roofOn=ty!=='tub'; // 桶形は、後ろの輪と前の窓枠だけ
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
  for(const s of[1,-1]){gus(xR+R1,top-R1,s*(hr-.02),.11,-.11,s);gus(xR+R1,wy(xR)+R1*.6,s*(hb-.006),.1,.12,s);if(roofOn){gus(xF-R1,top-R1,s*(hr-.03),-.1,-.09,s);gus(xA-.05,wy(xA)+.012,s*(hb-.006),-.13,.09,s);}weld(p(xR,wy(xR),s*hb),p(xR,ym,s*(hb-.02)),R1*1.22);}
  // --- 車体の横の板：何枚もの板を、すき間と皿ねじで留める
  const Y=(x,f)=>lerp(ly(x)+R1*.6,wy(x)-R1*.6,f);
  const tone=(c,i)=>pk==='patch'?[c,shadeHex(c,.8),'#8d8a80',mixHex(c,'#7a4630',.55),mixHex(c,'#6a6f58',.6)][Math.floor(rnd(i)*5)]:shadeHex(c,[1,.95,1.04,.9][i%4]);
  for(const s of[1,-1]){const q=(x,y,o)=>p(x,y,s*(hf(x)+.018*T.r+(o||0))),t=[0,0,s*.007],paint=(a,b,f)=>withCol(bgCol((a+b)/2,s),()=>f(CAB));let id=s>0?1:40;
    // 1枚：a〜b、下の割合 l、上の割合 u（数か [前後の2つ]）
    const pan=(a,b,l,u,c,o)=>{const e=v=>Array.isArray(v)?v:[v,v],[l0,l1]=e(l),[u0,u1]=e(u),g=.007;B.pl([q(a+g,Y(a,l0)+g),q(b-g,Y(b,l1)+g),q(b-g,Y(b,u1)-g),q(a+g,Y(a,u0)-g)],t,c,o&&o.b||.2);
      if(o&&o.bead){const n=o.bead;for(let i=0;i<n;i++){const f=(i+1)/(n+1),A=lerp(a,b,.12),D=lerp(a,b,.88),ya=lerp(Y(A,lerp(l0,l1,.12)),Y(A,lerp(u0,u1,.12)),f),yb=lerp(Y(D,lerp(l0,l1,.88)),Y(D,lerp(u0,u1,.88)),f);K.plate([q(A,ya-.012,.006),q(D,yb-.012,.006),q(D,yb+.012,.006),q(A,ya+.012,.006)],[0,0,s*.006],shadeHex(c,1.06));}}
      if(o&&o.lou)B.nt(()=>{const n=o.lou;for(let i=0;i<n;i++){const x=lerp(a,b,lerp(.22,.78,i/(n-1))),yl=lerp(Y(x,l0),Y(x,u0),.25),yh=lerp(Y(x,l0),Y(x,u0),.75);K.plate([q(x-.016,yl,.007),q(x+.014,yl,.02),q(x+.014,yh,.02),q(x-.016,yh,.007)],[0,0,s*.004],shadeHex(c,.8));K.plate([q(x+.014,yl+.006,.006),q(x+.022,yl+.006,.006),q(x+.022,yh-.006,.006),q(x+.014,yh-.006,.006)],[0,0,s*.004],'#191816');}});
      // 角の擦れ：塗装のはげ
      if(!o||!o.raw)B.nt(()=>{for(let i=0;i<4;i++){const r=rnd(id*7+i),u=rnd(id*13+i),x=lerp(a+.04,b-.04,r),lo=i<3,y=lo?Y(x,lerp(l0,l1,(x-a)/(b-a)))+g+.002:Y(x,lerp(u0,u1,(x-a)/(b-a)))-g-.002,w=.018+u*.04,h=(lo?1:-1)*(.008+u*.018);K.plate([q(x-w,y,.0075),q(x+w*.8,y,.0075),q(x+w*.3,y+h,.0075),q(x-w*.2,y+h*.6,.0075),q(x-w*.6,y+h*.9,.0075)],[0,0,s*.0012],i&1?'#9b988c':'#6d4a38');}});
      id++;return[a,b];};
    const cloth=(a,b,l,u,c)=>{const N=7,n=base.length,r0=[],r1=[];for(let i=0;i<=N;i++){const x=lerp(a+.03,b-.03,i/N),w=-.012*Math.sin(i/N*Math.PI);r0.push(q(x,Y(x,l)+.01,w));r1.push(q(x,Y(x,u)-.01,w*.4));}for(let i=0;i<N;i++)K.plate([r0[i],r0[i+1],r1[i+1],r1[i]],[0,0,s*.004],shadeHex(c,.94+.1*(i&1)));B.nt(()=>{for(let i=0;i<=N;i++){const x=lerp(a+.05,b-.05,i/N);for(const [f,e] of[[l,-1],[u,1]]){const y=Y(x,f);K.tube(q(x,y-e*.03,.005),q(x+.012,y+e*(R1+.012),.002),.0045,'#c8b890',5);}}});};
    if(pk==='cloth'){paint(xc0,xA,c=>cloth(xc0+R1,xA-R1,0,1,mixHex(c,'#9a8a64',.45)));paint(xA,xn,c=>cloth(xA+R1,xn-R1,0,1,mixHex(c,'#9a8a64',.45)));const m=lerp(xr,xc0,.45);paint(m,xc0,c=>cloth(m,xc0-R1,0,1,mixHex(c,'#8a7a58',.55)));}
    else if(!bare){const a=xc0+R1,b=xA-R1,m=lerp(a,b,.5),b2=xc0-R1,a2=lerp(xr,xc0,tk==='cowl'?.05:.42);
      B.nt(()=>pan(a,b,0,.2,BGC.G,{raw:1,b:.16})); // 下の縁の鉄板
      if(ty==='race')paint(a,b,c=>{pan(a,m-.05,.2,[1,1],tone(c,1),{lou:5});pan(m-.05,b,.2,[1,1],tone(c,0),{});B.nt(()=>{const x0=m-.01,x1=Math.min(b-.03,m+.36),h=Math.min(.2,(Y(x0,1)-Y(x0,.2))*.74),y0=Y((x0+x1)/2,.6)-h/2;K.plate([q(x0,y0,.008),q(x1,y0+.01,.008),q(x1-.02,y0+h,.008),q(x0+.02,y0+h,.008)],[0,0,s*.003],BGC.CR);const n=10+(L*17+W*31+parseInt((CFG.col||'#888').slice(1,3),16))%89,w=h*.42,cx=(x0+x1)/2,f=s*FRONT>0?[Math.floor(n/10),n%10]:[Math.floor(n/10),n%10];f.forEach((v,i)=>{const e=(i?.018:-.018-w),qq=(x,y)=>q(cx+(s>0?1:-1)*(x-cx),y,.0115);bgDigit(K,v,qq,cx+e,y0+h*.15,w,h*.7,'#26241f');});});});
      else if(ty==='tub')paint(a,b,c=>{pan(a,b,.2,1,tone(c,0),{bead:1});B.lr([p(a,wy(a)+.012,hf(a)+.02),p(b,wy(b)+.012,hf(b)+.02)],.02,shadeHex(CAB,1.04));});
      else{const dr=Math.max(a+.12,b-.74);paint(a,b,c=>{if(dr-a>.2)pan(a,dr,.2,1,tone(c,2),{bead:2});pan(dr,b,.2,1,tone(c,0),{bead:1});if(ty==='big'&&!(dr-a>.2))0;
          B.nt(()=>{for(const f of[.32,.86]){const y=Y(b,f);K.cbox(b-.05,y-.02,Math.min(q(b,y,.004)[2],q(b,y,.024)[2]),b+.015,y+.02,Math.max(q(b,y,.004)[2],q(b,y,.024)[2]),.004,BGC.P2);}const x=dr+.1,y=Y(x,.8);K.cbox(x-.05,y-.014,Math.min(q(x,y,.02)[2],q(x,y,.036)[2]),x+.05,y+.014,Math.max(q(x,y,.02)[2],q(x,y,.036)[2]),.005,BGC.AL2);for(const e of[-.045,.045])K.tube(q(x+e,y,.004),q(x+e,y,.026),.008,BGC.K,6);
            // 警告の縞
            const w=.05;for(let i=0;i<5;i++){const u=lerp(a+.05,Math.min(b-.1,a+.55),i/5);K.plate([q(u,Y(u,.24),.008),q(u+w,Y(u+w,.24),.008),q(u+w+.03,Y(u+w,.24)+.06,.008),q(u+.03,Y(u,.24)+.06,.008)],[0,0,s*.002],i%2?'#26241f':'#c09030');}});});}
      // 当て板の補修：色の違う小さな板
      if(pk==='patch'||ty!=='tub')B.nt(()=>{const x=lerp(a,b,.2+.1*rnd(s+5)),w=.09+.05*rnd(s+8),y=Y(x,.46);if(ty==='race'&&s>0)return;K.plate([q(x-w,y-.05,.008),q(x+w*.9,y-.06,.008),q(x+w,y+.045,.008),q(x-w*.95,y+.055,.008)],[0,0,s*.006],pk==='patch'?'#7a4a34':'#7d7c74');for(const [u,v] of[[-.85,-.035],[.8,-.045],[.85,.03],[-.8,.04]])K.tube(q(x+w*u,y+v,.013),q(x+w*u,y+v,.021),.008,BGC.AL2,6);});
      // 鼻の横
      if(nk!=='open'&&nk!=='tank')paint(xA,xn,c=>{const u=xA+R1,v=xn-R1,k=lerp(u,v,.55);pan(u,k,0,1,tone(c,3),ty==='trail'||ty==='big'?{lou:4}:{});pan(k,v,0,1,tone(c,1),{b:.14});});
      // 後ろの横
      if(b2-a2>.2)paint(xr,xc0,c=>tk==='cowl'?pan(a2,b2,0,1,tone(c,0),{lou:6}):pan(a2,b2,0,[.5,1],tone(c,2),{lou:4}));}
    // 籠の横のひもの網（後ろ半分）
    if(roofOn&&ty!=='sand'){const xm=Math.min(xR+.55,xF-.02);B.net([p(xR+.04,wy(xR)+.04,s*(hb-.01)),p(xm,wy(xm)+.04,s*(hb-.01)),p(xm,top-.05,s*hr),p(xR+.04,top-.05,s*hr)],5,6);}}
  // --- 鼻の上
  const a0=xA+.01,b0=xn-.02,lx=[...Array(2)].map((_,i)=>0);
  if(!bare&&nk!=='open'&&nk!=='tank'){const flat=ty==='trail'||ty==='big',ri=flat?.03:ty==='tub'?.09:.07,N=3,pt=(k,v)=>{const x=lerp(a0,b0,k),z=hf(x)-.012,h=wy(x)+R1*.9;return p(x,h+ri*(1-k*.5)*(flat?(v<.99?1:0):1-v*v),v*z);};
    withCol(CFG.col,()=>{for(const s of[1,-1]){const V=flat?[0,.86,1]:[0,.5,1];for(let i=0;i<2;i++)for(let j=0;j<V.length-1;j++){const k0=i?.5:0,k1=i?1:.5,g=.005;B.pl([pt(k0+g,V[j]*s),pt(k1-g,V[j]*s),pt(k1-g,V[j+1]*s),pt(k0+g,V[j+1]*s)].map((v,n)=>v),[0,.007,0],tone(CAB,i*3+j+(s>0?0:7)),j===V.length-2?.2:0);}}});
    B.nt(()=>{const at=(k,v,o)=>{const q=pt(k,v);return p(q[0],q[1]+.008+(o||0),q[2]);};
      if(flat){// 熱を抜く穴の列・留め金・引き綱を掛ける輪
        for(const s of[1,-1])for(let i=0;i<5;i++){const k=.16+i*.085,u=at(k,s*.2,.002),v=at(k,s*.62,.002);K.plate([u,v,p(v[0]-.03,v[1]+.022,v[2]),p(u[0]-.03,u[1]+.022,u[2])],[0,.004,0],shadeHex(C1,.78));K.plate([p(u[0]-.03,u[1]+.001,u[2]),p(v[0]-.03,v[1]+.001,v[2]),p(v[0]-.036,v[1]+.018,v[2]),p(u[0]-.036,u[1]+.018,u[2])],[-.003,0,0],'#191816');}
        for(const s of[1,-1]){const c=at(.9,s*.7);K.cbox(c[0]-.05,c[1]-.004,c[2]-.018,c[0]+.03,c[1]+.018,c[2]+.018,.005,BGC.AL2);}}
      else{for(const s of[1,-1]){const A=[at(.04,s*.18),at(.96,s*.18),at(.96,s*.4),at(.04,s*.3)];K.plate(A,[0,.0025,0],BGC.CR);}
        if(ty==='race'){// 風の取り入れ口（上に開いた箱）
          const u=at(.2,0);K.rings([[[u[0]-.16,u[1]-.03,-.12],[u[0]-.16,u[1]-.03,.12],[u[0]-.16,u[1]+.05,.1],[u[0]-.16,u[1]+.05,-.1]],[[u[0]+.1,u[1]-.09,-.13],[u[0]+.1,u[1]-.09,.13],[u[0]+.1,u[1]+.035,.115],[u[0]+.1,u[1]+.035,-.115]]],C2);K.plate([[u[0]+.1,u[1]-.03,-.1],[u[0]+.1,u[1]-.03,.1],[u[0]+.1,u[1]+.022,.095],[u[0]+.1,u[1]+.022,-.095]],[.003,0,0],'#151412');}}
      if(ty==='tub'){const c=at(.52,0);K.tube([c[0],c[1]-.03,0],[c[0],c[1]+.02,0],.05,BGC.AL2,14);K.tube([c[0],c[1]+.02,0],[c[0],c[1]+.028,0],.03,BGC.G,12);}});}
  if(nk==='tank'){// 磨いた燃料の樽を、鼻の上に横に載せる
    const x=lerp(xA,xn,.5),r=Math.min(.15,.09+W*.03),z=Math.max(.2,hf(x)-.06),y=wy(x)+r+.03;B.nt(()=>{const n=base.length;K.loftW([[x,y,-z],[x,y,-z+.03],[x,y,-z+.06],[x,y,z-.06],[x,y,z-.03],[x,y,z]],t=>r*(t<.05||t>.95?.55:t<.25||t>.75?.9:1),BGC.AL2,18);base[n].sm=1;for(const s of[1,-1]){K.tube([x,y,s*z*.6-.014],[x,y,s*z*.6+.014],r*1.03,'#4d3a28',18);K.cbox(x-.05,wy(x)-.01,s*z*.6-.018,x+.05,y-r*.7,s*z*.6+.018,.006,BGC.P2);}K.tube([x,y+r*.9,z*.2],[x,y+r+.03,z*.2],.032,BGC.G,12);});B.x(x,wy(x),hf(x),R2);
    if(!bare)0;}
  if(nk==='open'||nk==='tank'){B.lr([p(xA,wy(xA),hb*.5),p(xn,wy(xn),nz*.3)],R3*1.3,BGC.P2,.04);
    B.nt(()=>{const x=lerp(xA,xn,nk==='tank'?.84:.42),y=ly(x);K.cbox(x-.11,y-.03,-.1,x+.11,y+.17,.1,.012,BGC.K);K.cbox(x-.085,y+.17,-.075,x+.085,y+.183,.075,.004,BGC.OR);for(const s of[1,-1])K.tube([x,y+.183,s*.045],[x,y+.2,s*.045],.012,BGC.AL2,8);});}
  // --- 前の面
  const grille=!bare&&nk!=='open'&&nk!=='tank',yl=ly(xn)+R2,yh=wy(xn)-.005;
  if(grille){K.plate([p(xn-.01,yl,-nz+.02),p(xn-.01,yl,nz-.02),p(xn-.02,yh,nz-.02),p(xn-.02,yh,-nz+.02)],[.008,0,0],C2);B.nt(()=>{const H=yh-yl,w=nz*(ty==='race'?.7:.62),n=ty==='trail'||ty==='big'?7:4;K.plate([p(xn-.003,yl+H*.14,-w),p(xn-.003,yl+H*.14,w),p(xn-.008,yh-H*.14,w),p(xn-.008,yh-H*.14,-w)],[.004,0,0],'#151412');for(let i=0;i<n;i++){if(n===7){const z=lerp(-w*.92,w*.92,i/6);K.cbox(xn-.004,yl+H*.12,z-.011,xn+.018,yh-H*.12,z+.011,.004,BGC.G);}else{const y=lerp(yl+H*.2,yh-H*.2,i/3);K.box(xn-.004,y-.006,-w,xn+.016,y+.006,w,BGC.G);}}});}
  // 灯り
  const lr=ty==='big'?.1:ty==='trail'?.085:ty==='tub'?.1:.06;
  if(nk==='lights'){const n=W<2?2:Math.min(4,1+W),y=wy(xn)+.07+lr,z=Math.max(.16,nz*.78);B.t([p(xn-.03,wy(xn),-nz*.85),p(xn-.01,y-lr-.02,-nz*.85),p(xn-.01,y-lr-.02,nz*.85),p(xn-.03,wy(xn),nz*.85)],R2,0,.03);for(let i=0;i<n;i++){const zz=lerp(-z,z,i/(n-1));B.lamp(xn+.06,y,zz,lr*(i%(n-1)?.82:1));B.nt(()=>K.cbox(xn-.03,y-lr-.03,zz-.02,xn+.05,y-lr*.55,zz+.02,.005,BGC.K));}}
  else for(const s of[1,-1]){const z=ty==='tub'?s*nz*.72:s*nz*.6,y=ty==='tub'?wy(xn)+.08:grille&&(ty==='trail'||ty==='big')?lerp(yl,yh,.5):wy(xn)+.03;B.lamp(xn+.075,y,z,lr);B.nt(()=>K.cbox(xn-.06,y-.022,z-.022,xn+.06,y+.022,z+.022,.006,BGC.K));if(y>wy(xn)+.05)B.t([p(xn-.03,wy(xn),z),p(xn-.03,y,z)],R3*1.2,BGC.P2);}
  // --- 前の守り
  const fk=O('bgf'),yb1=ly(xn)+.05;
  if(fk==='bar'){// 横長の1枚の守り：左右の車輪の前まで
    const w=Math.max(nz+.25,hb*.95),x=xn+.24,y=(ly(xn)+wy(xn))/2-.01;for(const s of[1,-1]){B.t([p(xn-.02,ly(xn),s*nz*.8),p(x,y-.02,s*nz*.8)],R2*1.2);B.t([p(xn-.02,wy(xn),s*nz*.7),p(x,y+.02,s*nz*.7)],R2);B.t([p(xn-.01,ly(xn),s*nz),p(x-.03,y,s*w*.86)],R3*1.2,BGC.P2);}
    B.nt(()=>{const S=(z,k)=>[[x-.012-k*.05,y-.05*(1-k*.4),z],[x+.022-k*.05,y-.055*(1-k*.4),z],[x+.034-k*.05,y,z],[x+.022-k*.05,y+.055*(1-k*.4),z],[x-.012-k*.05,y+.05*(1-k*.4),z]];K.rings([S(-w,1),S(-w*.8,0),S(w*.8,0),S(w,1)],BGC.AL);for(const s of[1,-1])for(const f of[.3,.62])K.tube([x+.03,y,s*w*f],[x+.04,y,s*w*f],.018,BGC.K,8);});withCol(CFG.col,()=>{K.plate([p(x+.027,y-.036,-w*.24),p(x+.027,y-.036,w*.24),p(x+.031,y+.036,w*.24),p(x+.031,y+.036,-w*.24)],[.004,0,0],CAB);});}
  else if(fk==='hoop'){B.t([p(xn-.02,ly(xn),-nz),p(xn+.19,yb1,-nz*.9),p(xn+.19,yb1,nz*.9),p(xn-.02,ly(xn),nz)],R1*.95,0,.12);B.t([p(xn-.03,wy(xn),-nz),p(xn+.13,wy(xn)+.04,-nz*.8),p(xn+.13,wy(xn)+.04,nz*.8),p(xn-.03,wy(xn),nz)],R2*1.15,0,.12);for(const z of[-nz*.5,nz*.5])B.t([p(xn+.19,yb1,z),p(xn+.13,wy(xn)+.04,z)],R3*1.3,BGC.P2);}
  else if(fk==='bull'){const w=nz+.1,h=wy(xn)+.16,x=xn+.26;B.t([p(xn-.02,ly(xn)+.02,-nz*.85),p(x,yb1,-w),p(x+.02,h,-w*.8),p(x+.02,h,w*.8),p(x,yb1,w),p(xn-.02,ly(xn)+.02,nz*.85)],R1*1.25,0,.12);B.t([p(x,yb1,-w+.03),p(x,yb1,w-.03)],R1*1.2);B.t([p(x+.01,lerp(yb1,h,.5),-w*.9),p(x+.01,lerp(yb1,h,.5),w*.9)],R2*1.1,BGC.P2);for(const z of[-w*.36,w*.36])B.t([p(x,yb1,z),p(x+.02,h,z)],R2*1.1,BGC.P2);B.lr([p(xn-.03,wy(xn)-.02,nz*.6),p(x+.015,lerp(yb1,h,.72),w*.86)],R2,BGC.P2);
    // 巻き上げ機と、引く輪
    B.nt(()=>{const y=yb1+.085;K.cbox(xn+.06,y-.07,-.2,xn+.2,y+.06,-.13,.01,BGC.G);K.cbox(xn+.06,y-.07,.13,xn+.2,y+.06,.2,.01,BGC.G);K.tube([xn+.13,y,-.13],[xn+.13,y,.13],.05,'#8a7a5a',14);for(let i=0;i<7;i++)K.tube([xn+.13,y,-.12+i*.036],[xn+.13,y,-.1+i*.036],.056,'#a08a5c',14);K.cbox(xn-.02,y-.09,-.22,x+.01,y-.068,.22,.005,BGC.P2);});for(const s of[1,-1])B.ring([x+.045,yb1-.03,s*w*.62],'z',.04,.013,BGC.OR);}
  if(fk!=='bar'){K.plate([p(xn-.05,ly(xn)-.03,-nz*.85),p(xn-.05,ly(xn)-.03,nz*.85),p(xn+.17,ly(xn)+.03,nz*.8),p(xn+.17,ly(xn)+.03,-nz*.8)],[.003,-.01,0],BGC.AL);nt();}
  // --- 前の窓
  const wk=O('bgx');if(wk!=='no'){const h=roofOn?top:fy+T.wA+.42,xT=roofOn?xF:xA-.3,g_=wk==='net',zb=hb-(g_?.012:.05),zt=roofOn?hr-(g_?.03:.07):hb-(g_?.12:.15),k=1,A=[p(xA-.02,wy(xA)+.03,-zb),p(xA-.02,wy(xA)+.03,zb),p(lerp(xA,xT,k),lerp(wy(xA),h,k)-.01,zt),p(lerp(xA,xT,k),lerp(wy(xA),h,k)-.01,-zt)];
    if(wk==='net')B.net(A,Math.round(zb*2/.1),7,.0055);else B.nt(()=>{const e=(u,v)=>[0,1,2].map(i=>lerp(lerp(A[0][i],A[1][i],u),lerp(A[3][i],A[2][i],u),v)),st=(u0,vp,u1,vq,c,o)=>K.plate([e(u0,vp),e(u1,vp),e(u1,vq),e(u0,vq)].map(v=>[v[0]+(o||0),v[1],v[2]]),[.005,.003,0],c);for(const [u,v] of[[0,.5],[.5,1]])st(u+.012,.03,v-.012,.95,'#33484c');for(const u of[.12,.2,.62,.67]){const a=e(u,.06),b=e(u+.05,.06),c=e(u+.17,.92),f=e(u+.12,.92);K.plate([a,b,c,f].map(v=>[v[0]+.006,v[1]+.003,v[2]]),[.002,.001,0],'#5d7a7c');}st(0,0,1,.035,BGC.K,.003);st(0,.945,1,1,BGC.K,.003);st(.488,0,.512,1,BGC.K,.003);});}
  // --- ばねの付け根の塔（車輪の場所に）
  for(const x of X){const [tx,ty_,tz]=bgTop(d,x);if(x>mid){B.lr([p(tx,ly(tx),hf(tx)),p(tx,wy(tx),hf(tx)),p(tx,ty_+.02,tz-.01)],R2*1.25,0,.02);if(!grille||ty==='race')B.x(tx,wy(tx)+.015,hf(tx),R2);}
    else{B.x(tx,ty_,tz,R2*1.2);const zd=Math.max(.12,(hf(x)-.01)*.45);for(const s of[1,-1])B.nt(()=>K.cbox(x-.05,ly(x)-.02,s*(zd-.05),x+.05,fy+.1,s*(zd+.02),.012,BGC.G));} /* 動力の軸を受ける箱 */
    for(const s of[1,-1])B.nt(()=>{K.cbox(tx-.055,ty_-.045,s*tz-.022,tx+.055,ty_+.035,s*tz+.022,.01,BGC.P2);});}
  // --- 後ろの籠
  const yE=wy(xr)+T.ra,rear=X.filter(x=>x<=mid),x0=rear.length?bgTop(d,Math.max(...rear)):null;
  const ps=[p(xR,(roofOn?top:lerp(wy(xR),top,.86))-.02,hr-.02)];if(x0&&x0[0]<xR-.12&&x0[0]>xr+.2)ps.push(p(x0[0],x0[1],x0[2]));ps.push(p(xr,yE,rz));B.lr(ps,R1,0,.2);const stay=x=>{let i=0;while(i<ps.length-2&&ps[i+1][0]>x)i++;const a=ps[i],c=ps[i+1],t=(x-a[0])/(c[0]-a[0]);return p(x,lerp(a[1],c[1],t),lerp(a[2],c[2],t));};
  B.t([p(xr,ly(xr),-rz),p(xr-.1,ly(xr)+.08,-rz),p(xr-.12,yE,-rz),p(xr-.12,yE,rz),p(xr-.1,ly(xr)+.08,rz),p(xr,ly(xr),rz)],R1,0,.1);B.lr([p(xr,yE,rz),p(xr-.12,yE,rz)],R2*1.1);B.lr([p(xr,yE,rz),p(xr,wy(xr),rz)],R2*1.1);
  B.lr([p(xc0,ly(xc0),hb),p(lerp(xc0,xr,.55),wy(lerp(xc0,xr,.55)),hf(lerp(xc0,xr,.55))),p(xr,ly(xr),rz)],R3*1.4,BGC.P2,.02);
  if(ps.length>2||xR-xr>.9){const a=stay(lerp(xR,xr,.5));B.lr([a,p(xc0-.02,wy(xc0),hb)],R3*1.4,BGC.P2);B.x(a[0],a[1],a[2],R2);} // 支えの途中を腰へつなぐ
  // --- 板の覆い・荷台・予備タイヤ
  const yR=ps[0][1];
  if(tk==='cowl'){for(const s of[1,-1])for(const [u,v] of[[.03,.5],[.51,.98]]){const a=stay(lerp(xR,xr,u)),b=stay(lerp(xR,xr,v));B.pl([p(a[0],a[1]+R1,s*a[2]),p(b[0],b[1]+R1,s*b[2]),p(b[0],b[1]+R1+.05,0),p(a[0],a[1]+R1+.05,0)],[0,.008,0],tone(C1,u<.1?0:1),.25);}B.nt(()=>{for(let i=0;i<6;i++){const u=.21+i*.1,[c,e]=u<.5?[.03,.5]:[.51,.98],a=stay(lerp(xR,xr,c)),b=stay(lerp(xR,xr,e)),t=(u-c)/(e-c),v=[0,1,2].map(n=>lerp(a[n],b[n],t)),y=v[1]+R1+.034,w=v[2]*.4;K.box(v[0]-.008,y-.05,-w,v[0]+.002,y+.004,w,shadeHex(C1,.6));K.plate([p(v[0],y,-w),p(v[0],y,w),p(v[0]-.05,y+.026,w),p(v[0]-.05,y+.026,-w)],[0,.005,0],shadeHex(C1,.74));}});}
  if(tk==='rack'){const y=Math.max(yE+.06,fy+T.wr+.3),xa=xR-.1,xb=xr-.1,z=rz-.02;B.t([p(xa,y,-z),p(xb,y,-z),p(xb,y,z),p(xa,y,z),p(xa,y,-z)],R2*1.2,0,.05);B.t([p(xb,y+.13,-z),p(xb,y+.13,z)],R2);for(const s of[1,-1])B.t([p(xa,y-R2*.6,s*z*.5),p(xb,y-R2*.6,s*z*.5)],R2*.8,BGC.P2);for(const s of[1,-1]){B.t([p(xa,y+.13,s*z),p(xb,y+.13,s*z)],R2);for(const x of[xa,lerp(xa,xb,.5),xb])B.t([p(x,wy(x),s*Math.min(z,hf(x))),p(x,y,s*z),p(x,y+.13,s*z)],R2,BGC.P2,.02);}B.nt(()=>{const m=Math.max(4,Math.round((xa-xb)/.13));for(let i=0;i<=m;i++){const x=lerp(xa-.03,xb+.03,i/m);K.box(x-.05,y-.004,-z,x+.05,y+.012,z,i%2?'#7a6040':'#86694a');}});
    // 荷物：1列ごとに種類・長さ・色を変え、帯で締める
    let x=xa-.04,i=0;while(x-.26>xb&&i<9){const v=rnd(i*5+3),y1=y+.012,a=-z+.06,b=z-.06,m=lerp(a,b,.3+.4*rnd(i*3+1));const w=v<.3?.3:v<.62?.4:.26;if(x-w<xb)break;const cx=x-w/2;
      if(v<.3){G.can(cx,y1,a+.08,1,BGCV[1]);if(b-a>.9)G.can(cx,y1,a+.27,1,BGCV[2]);if(b-a>.75)G.roll(cx,y1+.12,a+(b-a>.9?.4:.22),b,.12,BGCV[0]);}
      else if(v<.62){const h=.2+.12*rnd(i+9);if(b-a>.9){G.box(x-w+.02,y1,a,x-.02,y1+h,m-.03,BGCV[i%4]);if(rnd(i+4)>.5)G.roll(cx,y1+.13,m+.03,b,.13,BGCV[(i+2)%3]);else{G.box(x-w+.05,y1,m+.03,x-.05,y1+h*.72,b,BGCV[(i+1)%4]);G.roll(cx,y1+h*.72+.075,m+.06,b-.03,.08,BGCV[(i+2)%3]);}}else G.box(x-w+.02,y1,a,x-.02,y1+h,b,BGCV[i%4]);}
      else{G.roll(cx,y1+.12,a,lerp(m,b,.4),.12,BGCV[i%3]);if(b-lerp(m,b,.4)>.3)G.can(cx,y1,b-.08,1,BGCV[3]);}
      x-=w+.03;i++;}}
  if(tk==='spare')bgSpare(base,B,xR,xr,stay,yR,yE,O('bgg')==='many'||W>2?2:1,R2);
  // --- 羽根：両端の板、2枚の羽、支えの管
  const gk=O('bgw');if(gk!=='no'){const hi=gk==='high',x=lerp(xR,xr,hi?.5:.86),y=hi?top+.2:Math.max(yE+.3,lerp(yE,top,.55)),w=hi?Math.max(hb*.98,.42):rz+.12,D=.44;const f=(k,z,o)=>p(x+D/2-D*k,y+.05*k+.16*k*k+(o||0),z);
    withCol(CFG.col,()=>{const S=z=>[f(0,z,.004),f(.3,z,.022),f(.65,z,.016),f(1,z,.0),f(1,z,-.012),f(.65,z,-.006),f(.3,z,-.006),f(0,z,-.012)];K.rings([S(-w),S(0),S(w)],CAB);for(const s of[1,-1])B.pl([p(x+D*.62,y-.07,s*w),p(x-D*.66,y+.03,s*w),p(x-D*.7,y+.31,s*w),p(x-D*.1,y+.25,s*w),p(x+D*.6,y+.06,s*w)],[0,0,s*.008],shadeHex(CAB,.8),.16);});
    B.nt(()=>{K.plate([f(1.02,-w,.0),f(1.02,w,.0),p(f(1.02,0)[0]-.02,f(1.02,0)[1]+.06,w),p(f(1.02,0)[0]-.02,f(1.02,0)[1]+.06,-w)],[-.005,0,0],BGC.K);for(const s of[1,-1])K.plate([f(.1,s*w*.42,.02),f(.9,s*w*.42,.022),f(.9,s*w*.62,.022),f(.1,s*w*.62,.02)],[0,.004,0],BGC.CR);});
    for(const s of[1,-1]){const z=Math.min(w,hr)*.62,u=f(.25,s*z,-.008),v=f(.85,s*z,-.008);if(hi){B.t([p(xR,top,s*z),u],R2*1.1);const c=stay(lerp(xR,xr,.62));B.t([p(c[0],c[1],s*Math.min(z,c[2])),v],R2);B.t([p(xR,top,s*z),v],R3,BGC.P2);}else{B.t([p(xr+.02,yE,s*Math.min(z,rz)),u],R2*1.1);B.t([p(xr-.12,yE,s*Math.min(z,rz)),v],R2);}}if(hi){const c=stay(lerp(xR,xr,.62));B.x(c[0],c[1],c[2],R2);}}
  // --- 席の後ろ：防火の板、放熱器と扇
  if(ty==='tub')B.x(xR,wy(xR)-.01,hf(xR),R2,BGC.P2);
  B.nt(()=>{K.plate([p(xc0,ly(xc0)+.02,-hb+.04),p(xc0,ly(xc0)+.02,hb-.04),p(xc0,wy(xc0)-.02,hb-.04),p(xc0,wy(xc0)-.02,-hb+.04)],[-.008,0,0],BGC.AL2);
    const w=Math.min(.42,hr-.14),yr=Math.min(top-.52,fy+.84);if(tk!=='cowl'&&tk!=='rack'&&!(tk==='spare')){const o=(u,v,z)=>p(xR-.09-u*.94-v*.34,yr+v*.94-u*.34,z);const S=(u0,u1,g0,g1,z0,z1,c)=>K.rings([[o(u0,g0,z0),o(u1,g0,z0),o(u1,g1,z0),o(u0,g1,z0)],[o(u0,g0,z1),o(u1,g0,z1),o(u1,g1,z1),o(u0,g1,z1)]],c);
      S(0,.07,0,.42,-w,w,BGC.K);S(-.01,.08,-.02,.02,-w-.02,w+.02,BGC.AL);S(-.01,.08,.4,.44,-w-.02,w+.02,BGC.AL);for(const s of[1,-1]){S(-.01,.08,0,.42,s*w-.02,s*w+.02,BGC.AL);}for(const s of[1,-1]){const N=W<2?0:s*w*.5;if(W<2&&s<0)break;const R=Math.min(.18,w*.46),A=[];for(let i=0;i<=20;i++){const a=i/20*6.28319;A.push(o(.085,.21+Math.cos(a)*R,N+Math.sin(a)*R));}K.loftW(A,.014,BGC.P2,6);for(let i=0;i<6;i++){const a=i/6*6.28319,q=(r,e)=>o(.08,.21+Math.cos(a+e)*r,N+Math.sin(a+e)*r);K.plate([q(.03,0),q(R*.94,-.18),q(R*.94,.22)],[-.004,0,0],BGC.G);}K.tube(o(.07,.21,N),o(.105,.21,N),.035,BGC.G,10);}
      for(const s of[1,-1]){K.tube(o(.03,.4,s*(w-.03)),p(xR,Math.min(yR,top)-.02,s*(w-.03)),.012,BGC.P2,6);K.tube(o(.03,0,s*(w-.03)),p(xR,wy(xR),s*(w-.03)),.012,BGC.P2,6);}K.tube(o(.06,.03,w-.05),p(xc0-.2,fy+.3,Math.min(.3,w-.05)),.02,BGC.K,8);}});
  // --- エンジンを受ける梁と、上へ立てた吸気の筒
  for(const e of engList()){const [fw,fd]=engFp(e),ex=(e.i+fw/2-L/2)*FRONT,ez=(e.j+fd/2-W/2),h=bgEng(e);if(!h)continue;const yt=h.yt+.02,z1=Math.min(fd/2-.16,rz-.05);B.t([p(ex-fw/2-.02,yt,ez-z1),p(ex+fw/2+.02,yt,ez-z1)],R2,BGC.P2);B.t([p(ex-fw/2-.02,yt,ez+z1),p(ex+fw/2+.02,yt,ez+z1)],R2,BGC.P2);for(const g of[-1,1]){const x=ex+g*fw/2,z=hf(x);B.t([p(x,yt,ez-z1),p(x,yt,ez+z1)],R2*.95,BGC.P2);for(const s of[1,-1])B.t([p(x,yt,ez+s*z1),p(x,wy(x),s*z)],R2*.95,BGC.P2);}
    if(tk==='cage'&&ENGINES[e.t].cyl){const ya=yt+.02,yb=Math.min(stay(clamp(ex,xr,xR))[1]-.05,ya+.34),x=ex+.05,n=Math.min(z1,.26);B.nt(()=>{for(const s of W>1?[1,-1]:[1]){const z=ez+(W>1?s*n*.8:0);K.tube([x,yt-.05,z],[x,yb-.13,z],.03,BGC.G,12);K.loftW([[x,yb-.13,z],[x,yb-.1,z],[x,yb-.015,z],[x,yb,z]],t=>t<.1?.035:t>.9?.075:.085,BGC.OR,18);K.tube([x,yb,z],[x,yb+.014,z],.078,BGC.AL2,18);}K.tube([x,yt,ez-z1],[x,yt,ez+z1],.02,BGC.P2,8);});}}
  // --- 後ろの灯り・牽く輪
  for(const s of[1,-1])B.nt(()=>{K.cbox(xr-.17,yE-.045,s*rz*.72-.075,xr-.115,yE+.045,s*rz*.72+.075,.01,BGC.K);K.glow(p(xr-.168,yE,s*rz*.72-.03*s),p(xr-.18,yE,s*rz*.72-.03*s),.032,'#ff5030',12);K.glow(p(xr-.168,yE,s*rz*.72+.036*s),p(xr-.18,yE,s*rz*.72+.036*s),.026,'#ffa040',12);});
  B.nt(()=>{K.cbox(xr-.16,ly(xr)+.06,-.05,xr-.08,ly(xr)+.12,.05,.008,BGC.G);});B.x(xr-.1,ly(xr)+.08,rz,R2,BGC.P2);B.ring([xr-.2,ly(xr)+.09,0],'y',.045,.012,BGC.OR);
  // --- 車体の横の部品
  const sk=O('bgs');for(const s of[1,-1]){const xa=xc0+.02,xb=xA-.06,z0=hb+.02*T.r;
    if(sk==='pods'){// 前が開いた空気の取り入れ口：後ろの冷やす筒へつながる
      const zz=.2,a=xr+.35<xc0-.45?xc0-.45:xr+.2,b=lerp(xa,xb,.45),yb=ly(xc0)+.02,h=Math.max(.24,T.wa*.62);withCol(bgCol(xc0,s),()=>{const n=base.length;K.rings([[a,.55,.7],[lerp(a,b,.35),1,1],[b,.94,1]].map(([x,u,v])=>[[x,yb,s*(Math.min(hf(x),z0)-.01)],[x,yb,s*(z0+zz*v-.05)],[x,yb+.05,s*(z0+zz*v)],[x,yb+h*u-.06,s*(z0+zz*v-.02)],[x,yb+h*u,s*(z0+zz*v-.08)],[x,yb+h*u,s*(Math.min(hf(x),z0)-.01)]]),shadeHex(CAB,.92));});
      B.nt(()=>{const h1=h*.94;K.plate([[b,yb+.02,s*(z0+.01)],[b,yb+.02,s*(z0+zz-.05)],[b,yb+h1-.05,s*(z0+zz-.045)],[b,yb+h1-.025,s*(z0+.01)]],[.004,0,0],'#151412');for(let i=0;i<4;i++){const y=yb+.05+i*(h1-.1)/3;K.box(b+.003,y-.005,Math.min(s*(z0+.01),s*(z0+zz-.03)),b+.012,y+.005,Math.max(s*(z0+.01),s*(z0+zz-.03)),BGC.AL);}for(let i=0;i<3;i++)K.tube([lerp(a,b,.42+i*.2),yb+h*.93,s*(z0+.05)],[lerp(a,b,.42+i*.2),yb+h+.008,s*(z0+.05)],.012,BGC.AL2,8);});}
    if(sk==='nerf'){const y=ly(xc0)+.03,z=z0+.2;B.t([p(xa-.02,y,s*hb),p(xa+.1,y-.01,s*z),p(xb-.12,y-.01,s*z),p(xb+.02,y,s*hb)],R1*1.1,0,.1);for(const e of[.33,.67])B.t([p(lerp(xa,xb,e),y,s*hb),p(lerp(xa,xb,e),y-.01,s*z)],R2,BGC.P2);B.nt(()=>{const x0=lerp(xa,xb,.3),x1=lerp(xa,xb,.7);K.plate([[x0,y+.012,s*(hb+.03)],[x1,y+.012,s*(hb+.03)],[x1,y+.012,s*(z-.01)],[x0,y+.012,s*(z-.01)]],[0,.008,0],BGC.G);for(let i=0;i<5;i++)K.box(lerp(x0,x1,(i+.5)/5)-.012,y+.018,Math.min(s*(hb+.05),s*(z-.03)),lerp(x0,x1,(i+.5)/5)+.012,y+.027,Math.max(s*(hb+.05),s*(z-.03)),BGC.AL);});}
    if(sk==='bags'){const n=Math.max(1,Math.round((xb-xa)/.46)),yu=x=>wy(x)-.02;for(let i=0;i<n;i++){const u=lerp(xa,xb,i/n)+.03,v=lerp(xa,xb,(i+1)/n)-.03,h=.26+.05*rnd(i+s);G.bag(u,yu((u+v)/2)-h,s*(z0+.006),s,v,yu((u+v)/2)+.01,.12+.03*rnd(i*3+s),BGCV[(i*2+(s>0?0:1))%3]);}}
    if(sk==='pipe'){// 車体の横を通る太い排気管と、穴のあいた覆い
      const y=ly(xc0)+.12,z=z0+.075,b=xb-.02,a=xr+.05;B.nt(()=>{const n=base.length;K.loftW(bgBend([[b-.02,y+.03,s*(hb-.04)],[b-.05,y+.02,s*z],[lerp(a,b,.75),y,s*z],[lerp(a,b,.7),y,s*z]],.06),.03,'#7a5a44',12);K.loftW([[lerp(a,b,.72),y,s*z],[lerp(a,b,.69),y,s*z],[lerp(a,b,.12),y,s*z],[lerp(a,b,.09),y,s*z]],t=>t<.1||t>.9?.045:.068,BGC.AL,16);K.loftW([[lerp(a,b,.1),y,s*z],[a,y+.01,s*z],[a-.08,y+.03,s*(z+.01)]],.036,'#5d5148',12);for(let i=n;i<base.length;i++)base[i].sm=1;for(let i=0;i<7;i++){const x=lerp(a,b,.2+i*.07);K.cbox(x-.012,y-.028,Math.min(s*(z+.062),s*(z+.076)),x+.012,y+.028,Math.max(s*(z+.062),s*(z+.076)),.004,BGC.G);}for(const e of[.2,.62]){const x=lerp(a,b,e);K.cbox(x-.016,y-.012,Math.min(s*(hf(x)-.02),s*z),x+.016,y+.012,Math.max(s*(hf(x)-.02),s*z),.004,BGC.P2);}});}}
  // --- 積んだ道具
  const gg=O('bgg'),many=gg==='many';if(gg!=='no'){const s=1,zo=z=>z;
    // 後ろの輪に、綱・消火器。管の外に缶
    G.rope(lerp(xr,xc0,.7),wy(lerp(xr,xc0,.7))-.02,s*(hf(lerp(xr,xc0,.7))+.024*T.r),s,.12);
    {const x=lerp(xr,xc0,.4),z=hf(x),y=wy(x);G.shovel(xr+.02,Math.min(xc0+.5,xr+.95),wy(xr)+.05,-(hf(lerp(xr,xc0,.5))+.035),-1);B.nt(()=>{const zq=hf(lerp(xr,xc0,.5))+.035;for(const u of[xr+.32,xr+.75]){if(u>xc0+.4)continue;const v=hf(u);K.cbox(u-.014,wy(u)-.02,-Math.max(v+.05,zq+.018),u+.014,Math.max(wy(u)+.01,wy(xr)+.075),-Math.min(v-.01,zq-.01),.004,'#3a2c20');}});}
    if(many&&sk!=='bags'&&!bare&&pk!=='cloth'&&ty!=='tub'){const y=lerp(Y(mid,.2),Y(mid,1),.36),a=xc0+.04,b=xA-.06;G.ladder(a,b,y,y+.2,-(hb+.036*T.r),-1);}
    if(ty==='sand'){B.x(xR-.15,wy(xR)-.004,hf(xR-.15),R2,BGC.P2);G.roll(xR-.15,wy(xR)+.1,-hf(xR-.15)+.06,hf(xR-.15)-.06,.085,BGCV[0]);}
    if(ty==='tub'){G.roll(xr+.02,yE+.1,-rz*.8,rz*.8,.09,BGCV[1]);}
    if(many&&tk!=='rack'){const x=xr-.23,y=ly(xr)+.13;B.lr([p(xr-.1,y-.03,rz*.95),p(xr-.36,y-.03,rz*.95)],R2,BGC.P2);B.t([p(xr-.36,y-.03,-rz*.95),p(xr-.36,y-.03,rz*.95)],R2,BGC.P2);B.nt(()=>K.box(xr-.36,y-.02,-rz*.95,xr-.1,y,rz*.95,BGC.G));const n=Math.max(1,Math.floor(rz*1.8/.34));for(let i=0;i<n;i++){const z=lerp(-rz*.9+.16,rz*.9-.16,n<2?.5:i/(n-1));if(n<2||Math.abs(z)>.08)G.can(x,y,z,1,BGCV[[1,2,1,3][i%4]]);}}}
  // --- 鏡・旗・長い線
  for(const s of[1,-1]){const k=.3,z=roofOn?lerp(hb,hr,k):hb-.09,x=roofOn?lerp(xA,xF,k):xA-.16,y=roofOn?lerp(wy(xA),top,k):fy+T.wA+.2;B.t([p(x,y,s*z),p(x+.03,y+.03,s*(z+.14))],.009);B.nt(()=>{K.cbox(x+.01,y-.01,s*(z+.12)-.055,x+.045,y+.1,s*(z+.12)+.055,.012,BGC.K);K.box(x+.004,y+.0,s*(z+.12)-.045,x+.012,y+.09,s*(z+.12)+.045,'#8fa0a4');});}
  const yk=roofOn?top:yR;if(ty==='sand'||bare){const h=1.35;B.t([p(xR,yk,-hr+.03),p(xR-.05,yk+h*.5,-hr+.02),p(xR-.2,yk+h,-hr)],.007,BGC.K,.4);B.nt(()=>K.plate([p(xR-.2,yk+h,-hr),p(xR-.14,yk+h-.2,-hr+.003),p(xR-.5,yk+h-.13,-hr)],[0,0,.004],BGC.OR));} // 砂丘で見えるための旗
  else if(ty!=='tub'&&W>1){const z=-hr+.06;B.t([p(xR,yk,z),p(xR-.16,yk+.5,z-.02),p(xR-.4,yk+.95,z-.04)],.006,BGC.K,.4);B.nt(()=>K.tube([xR,yk,z],[xR-.01,yk+.07,z],.018,BGC.K,8));}
  // --- 車体に付く泥よけ
  const mk=O('bgm');if(mk==='flat'||mk==='body')for(const Q of (tireMode()?tirePts():[])){if(Q.under||Q.mnt)continue;const x=Q.x*FRONT,s=Q.s,R=Q.R,fr=x>mid,zi=hf(x)-.01,zo_=s*Q.zc+Q.w/2+.03,zq=Math.max(zi+.03,s*Q.zc-Q.w/2-.03),up=mk==='body'?.12:.2,ye=R*2+up;
    withCol(bgCol(x,s),()=>{const A=mk==='body'?[[-1.32,.86],[-1.12,1.5],[-.66,1.98],[-.2,2.08],[.4,2.06],[.86,1.8],[1.2,1.3]]:[[-.98,1.7],[-.68,1.97],[.55,1.97],[.92,1.74]],pt=A.map(([u,v])=>[x+(fr?1:-1)*u*-R*(fr?-1:-1),v*R+up]);pt.sort((a,b)=>a[0]-b[0]);const wd=z=>s*z;
      for(let i=0;i<pt.length-1;i++){const [u0,vp]=pt[i],[u1,vq]=pt[i+1],l=Math.hypot(u1-u0,vq-vp),n=[-(vq-vp)/l*.009,(u1-u0)/l*.009,0],h0=mk==='body'?hf(u0)-.01:zi,h1=mk==='body'?hf(u1)-.01:zi;B.pl([p(u0,vp,wd(mk==='body'?h0:zq)),p(u1,vq,wd(mk==='body'?h1:zq)),p(u1,vq,wd(zo_)),p(u0,vp,wd(zo_))],n,mk==='flat'?shadeHex(C1,.96):C1,mk==='flat'?.2:0);K.plate([p(u0,vp,wd(zo_)),p(u1,vq,wd(zo_)),p(u1,vq-.045,wd(zo_+.004)),p(u0,vp-.045,wd(zo_+.004))],[0,0,s*.007],shadeHex(C1,.84));}
      if(mk==='body')for(let i=0;i<pt.length-1;i++){const [u0,vp]=pt[i],[u1,vq]=pt[i+1],w0=Math.min(vp-.01,wy(clamp(u0,xr,xn))-.05),w1=Math.min(vq-.01,wy(clamp(u1,xr,xn))-.05);if(vp>w0+.02||vq>w1+.02)K.plate([p(u0,w0,wd(hf(u0)-.01)),p(u1,w1,wd(hf(u1)-.01)),p(u1,vq,wd(hf(u1)-.01)),p(u0,vp,wd(hf(u0)-.01))],[0,0,s*.006],C2);}
      else{const [ua,va]=pt[1],[ub,vb]=pt[2];for(const [u,v] of[[lerp(ua,ub,.15),va],[lerp(ua,ub,.85),vb]]){const e=clamp(u,xr,xn);B.t([p(e,wy(e),s*hf(e)),p(u,v-.012,s*zq+.03),p(u,v-.012,s*zo_-.03)],R2,BGC.P2,.05);}}
      B.nt(()=>{const [u,v]=pt[fr?0:0],t=[0,-.2,0];const y=v-.03;K.plate([p(u,y,wd(zq+.02)),p(u,y,wd(zo_)),p(u-.03,y-.2,wd(zo_)),p(u-.03,y-.2,wd(zq+.02))],[-.006,0,0],'#232220');});});}
}
// 後ろに載せる予備タイヤ（n＝1か2。2本は左右に並べ、帯で留める）
function bgSpare(base,B,xR,xr,stay,yR,yE,n,r2){const K=B.K,c=tireCfg(),q=tirePts()[0],hz=stay(lerp(xR,xr,.5))[2],R=Math.min(q?Math.min(.52,q.R):.45,n>1?(hz+.12)/2+.1:9),w=Math.min(.3,q?q.w:.3),xm=lerp(xR,xr,.5),a=Math.atan2(yR-yE,xR-xr),ym=stay(xm)[1]+w/2+.03,P=[];let hb=q&&q.p&&HBOK(q.p.hb)||c.hb;const tt=q&&q.p&&TIRET[q.p.t]?q.p.t:c.t;{const h=typeof HUBN!=='undefined'&&HUBN[hb];if(h){HUBCUR=hb;HUBRR=R*(HUBF[tt]||.5);}try{for(let i=0;i<n;i++)P.push(...(h?hubTire:tireParts)(TIRET[tt]&&tt!=='tritrk'?tt:'desert',R,w).map(o=>(o._z=n>1?(i?1:-1)*(R+.02):0,o)));}finally{if(h){HUBCUR=null;HUBRR=0;}}}
  for(const o of P){const dz=o._z,F=v=>{const u=v[0],g=v[2],e=v[1];return[u*Math.cos(a)-g*Math.sin(a),u*Math.sin(a)+g*Math.cos(a),-e];};for(const f of o.faces){f.v=f.v.map(v=>{const r=F(v);return[xm+r[0],ym+r[1],r[2]+dz];});f.n=F(f.n);if(f.fc){const r=F(f.fc);f.fc=[xm+r[0],ym+r[1],r[2]+dz];}}const e=o.cy||0;o.cx=xm;o.cy=ym;o.cz=-e+dz;o.nt=1;base.push(o);}
  for(const t of[.3,.5,.72]){const v=stay(lerp(xR,xr,t));B.x(v[0],v[1],Math.max(v[2],n>1?R*1.2:0),r2);}B.nt(()=>{for(const z of n>1?[-R-.02,R+.02]:[0]){const o=(u,g)=>[xm+u*Math.cos(a)-g*Math.sin(a),ym+u*Math.sin(a)+g*Math.cos(a),z];K.tube(o(0,-w/2-.05),o(0,w/2+.02),.03,BGC.AL2,8);for(const e of[-.03,.03])K.loftW([o(-R*1.03,-w/2-.03),o(-R*1.03,w/2+.005),o(R*1.03,w/2+.005),o(R*1.03,-w/2-.03)].map(v=>[v[0],v[1],v[2]+e*4]),.012,'#4d3a28',6);}});}
const HBOK=h=>h&&typeof HUBN!=='undefined'&&HUBN[h]?h:null;
// 屋根（1階の壁と同じ組。内装を見るときは隠れる）
function bgUp(Q){const n=Q.length,d=bgDim(),{T,xc0,xc1,xA,hb,top}=d,B=bgKit(Q),K=B.K,G=bgGoods(B),hr=Math.max(.29,hb-T.hi*Math.min(1,W*.6)),xF=Math.max(xc0+.4,Math.min(xA-T.fr,xc1-.1)),xR=xc0+.06,k=bgPick('bgr'),p=(x,y,z)=>[x,y,z],R1=.027*T.r,R2=.019*T.r,xf=CFG.bgb==='tub'?xA-.3:xF,yf=CFG.bgb==='tub'?FY+T.wA+.42:top;
  if(CFG.bgb==='tub'&&k!=='no')B.lr([p(xR,top,hr-.02),p(xf,yf,hb-.14)],R2*1.1,0);const yt=x=>lerp(top,yf,clamp((xR-x)/(xR-xf),0,1));
  if(k==='net')B.net([p(xR,yt(xR),-hr+.04),p(xf,yf,-hr+.04),p(xf,yf,hr-.04),p(xR,yt(xR),hr-.04)],Math.round((xf-xR)/.11),Math.round(hr*2/.11),.007);
  else if(k==='cloth'){// 管に掛けて、ひもで締めた布
    const N=6,M=6,c=mixHex(CAB,'#6e6650',.72),S=[];for(let i=0;i<=N;i++)S.push([...Array(M+1).keys()].map(j=>{const u=i/N,v=j/M*2-1,x=lerp(xR-.05,xf+.05,u);return p(x,yt(x)+R1+.012-.028*(1-v*v)*Math.sin(u*Math.PI)-(Math.abs(v)===1?.03:0),v*(hr+.015));}));for(let i=0;i<N;i++)for(let j=0;j<M;j++){K.plate([S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1]],[0,.006,0],shadeHex(c,.94+.08*((i+j)&1)));}
    B.nt(()=>{for(const s of[1,-1])for(let i=0;i<=N;i++){const x=lerp(xR+.02,xf-.02,i/N),y=yt(x);K.tube([x,y+.0,s*(hr+.02)],[x+.02,y-R1-.015,s*(hr-.02)],.005,'#c8b890',5);}for(const e of[.33,.66]){const x=lerp(xR,xf,e);K.box(x-.012,yt(x)-.012,-hr+.03,x+.012,yt(x)-.004,hr-.03,shadeHex(c,.7));}});}
  else if(k==='plate'||k==='lamp'||k==='rack'){const N=2;for(let i=0;i<N;i++)for(const s of[1,-1]){const a=lerp(xR-.05,xf+.05,i/N)+.004,b=lerp(xR-.05,xf+.05,(i+1)/N)-.004;B.pl([p(a,yt(a)+R1+.012,0),p(b,yt(b)+R1+.006,0),p(b,yt(b)+R1-.004,s*(hr-.02)),p(a,yt(a)+R1,s*(hr-.02))],[0,.007,0],shadeHex(CAB,[1,.94,.97,1.03][i*2+(s>0?0:1)]),.2);}
    if(k!=='rack')B.nt(()=>{const x=lerp(xR,xf,.32),y=yt(x)+R1+.012;K.cbox(x-.12,y,-.13,x+.1,y+.05,.13,.02,shadeHex(CAB,.8));K.plate([[x+.1,y+.008,-.11],[x+.1,y+.008,.11],[x+.1,y+.04,.11],[x+.1,y+.04,-.11]],[.003,0,0],'#151412');});}
  if(k==='rack'){// 荷台：低い柵と、帯で締めた荷物
    const y=top+R1+.06,a=xR-.02,b=xf-.02,z=hr-.03;B.t([p(a,y,-z),p(b,y,-z),p(b,y,z),p(a,y,z),p(a,y,-z)],R2,0,.05);B.t([p(a,y+.11,-z),p(b,y+.11,-z),p(b,y+.11,z),p(a,y+.11,z),p(a,y+.11,-z)],R2,0,.05);for(const x of[a,(a+b)/2,b])for(const s of[1,-1])B.t([p(x,top,s*z),p(x,y+.11,s*z)],R2*.9,BGC.P2);for(const s of[1,-1])B.t([p(a,y-R2*.6,s*z*.5),p(b,y-R2*.6,s*z*.5)],R2*.8,BGC.P2);B.nt(()=>{const m=Math.max(4,Math.round((b-a)/.13));for(let i=0;i<=m;i++){const x=lerp(a+.03,b-.03,i/m);K.box(x-.05,y-.004,-z,x+.05,y+.01,z,i%2?'#7a6040':'#86694a');}});
    const D=b-a,y0=y+.01;if(z>.3){G.box(a+.05,y0,-z+.05,a+.05+Math.min(.42,D*.4),y0+.24,-z*.08,'#5c6144');G.roll(a+.05+Math.min(.42,D*.4)*.5,y0+.12,z*.04,z-.05,.12,'#8a7c5a');G.roll(b-.17,y0+.1,-z+.06,z-.06,.1,'#7a4a34');if(D>.85)G.box(b-.32-Math.min(.3,D-.85),y0,-z+.08,b-.3,y0+.18,z-.08,'#4a5660');}else G.roll((a+b)/2,y0+.1,-z+.04,z-.04,.1,'#8a7c5a');}
  if(k==='lamp'||k==='rack'&&CFG.bgb==='big'){const N=W<2?2:Math.min(6,W*2),y=yf+R1+.1;B.t([p(xf,yf,-hr+.03),p(xf+.03,y-.06,-hr+.08),p(xf+.03,y-.06,hr-.08),p(xf,yf,hr-.03)],R2,0,.05);for(let i=0;i<N;i++){const z=lerp(-hr+.16,hr-.16,i/(N-1));B.lamp(xf+.09,y+.02,z,.072);B.nt(()=>K.cbox(xf+.012,y-.07,z-.014,xf+.05,y+.0,z+.014,.004,BGC.K));}}
  if(FRONT<0)mirrorX(Q,n);}
// 管だけの車体は、管に車体の色（外壁の塗り）を塗る
function bgTint(f){if(bgPick('bgp')!=='bare')return f();const a=BGC.P,b=BGC.P2,d=bgDim(),c=bgCol((d.xc0+d.xc1)/2,1);BGC.P=c;BGC.P2=shadeHex(c,.8);try{return f();}finally{BGC.P=a;BGC.P2=b;}}
{const _p=bgParts,_u=bgUp;bgParts=function(...a){return bgTint(()=>_p(...a));};bgUp=function(...a){return bgTint(()=>_u(...a));};}
// エンジンの上下の高さ：床の上に据えて、外から見せる（席の下に重なる所では、床の下に吊る）
function bgEng(e){const d=ENGINES[e.t],[fw,fd]=engFp(e),cl=effClear();for(let a=0;a<fw;a++)for(let b=0;b<fd;b++)if(LV[0][(e.j+b)*L+e.i+a]===1)return null;return{yb:cl+.05,yt:cl+.05+d.h};}

/* ---- 車輪の付け根：前は上下の長い腕、後ろは前から引く太い腕。どちらもばね2本組。凹凸に合わせて動く ---- */
const BGM=new Map();
function bgMat(VM,q){const X=q.x*FRONT,d=bgDim();if(X<(d.xc0+d.xc1)/2)return VM;const a=cySteer();return Math.abs(a)<1e-4?VM:M4.mul(VM,M4.mul(M4.tr(q.x,0,q.zc),M4.mul(M4.ry(-a),M4.tr(-q.x,0,-q.zc))));}
const tz0=p=>p[1].toFixed(2)+p[2].toFixed(2);
function bgSide(VM,U,q,Y){const {x,zc,s,R,w}=q,d=bgDim(),X=x*FRONT,fr=X>(d.xc0+d.xc1)/2,zw=s*zc-w/2+Math.min(.09,w*.25),yk=Math.round(Y*40)/40,yl=bgLy(d,X)*100+2,tp=bgTop(d,X),z0=o=>bgHf(d,X+o)-.01,km=Math.sqrt(d.T.r),mk=bgPick('bgm')==='cycle'?1:0,key=[fr,X,R,w,zw,d.cl,FY,yk,d.hb,d.xc0,d.xA,d.top,CFG.bgb||'',tz0(tp),mk].map(v=>typeof v==='number'?v.toFixed(2):v).join()+(FRONT*s);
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
  drawMesh(m,M4.mul(VM,M4.tr(x,0,0)));if(mk)bgCyc(VM,q,Y,fr);}
const BGCY=new Map();
function bgCyc(VM,q,Y,fr){const {x,zc,s,R,w}=q,c=bgCol(x*FRONT,s),key=[fr,R,w,s*FRONT,c].join();let m=BGCY.get(key);if(!m){const P=[],B=bgKit(P),K=B.K,F=FRONT,N=9,h=w/2+.02,pt=(a,r,z)=>[Math.sin(a)*r*F,Math.cos(a)*r,z*s],A=i=>lerp(-1.35,fr?.75:.62,i/N);
    for(let i=0;i<N;i++){const a=A(i),b=A(i+1);K.plate([pt(a,R*1.09,-h),pt(b,R*1.09,-h),pt(b,R*1.09,h),pt(a,R*1.09,h)],[Math.sin((a+b)/2)*.008*F,Math.cos((a+b)/2)*.008,0],i%3===2?shadeHex(c,.92):c);for(const e of[-h,h])K.plate([pt(a,R*1.09,e),pt(b,R*1.09,e),pt(b,R*1.045,e),pt(a,R*1.045,e)],[0,0,Math.sign(e)*s*.006],shadeHex(c,.8));}
    for(const a of[-.9,-.1,.45])K.loftW([pt(a,R*1.1,h*.7),pt(a,R*1.13,0),pt(a,R*1.13,-h),[Math.sin(a)*R*.3*F,Math.cos(a)*R*.3,-s*(h+.04)],[0,0,-s*(h+.03)]],.012,BGC.P2,7);
    if(BGCY.size>60)BGCY.clear();m=fillMesh(mkMesh(),P,{});BGCY.set(key,m);}
  drawMesh(m,M4.mul(fr?bgMat(VM,q):VM,M4.tr(x,Y,zc)));}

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
function bgSet(){CFG.frm='bug';let m='車台をバギーにしました。部屋のマスが人の乗る籠、その後ろがエンジンの場所です';if(!tireMode()){CFG.tires=bgWheels(clamp(.7+W*.15,.85,2));CFG.legs=null;m+='。幅広の四輪も付けました';}return m;}
const BGIC={bgp:{plate:'M4 24L6 14L42 12V26H8Z',patch:'M4 24L6 14L42 12V26H8Z M18 13V26 M30 13V26 M20 17H28V22H20Z',cloth:'M4 25Q10 21 16 25T28 25T42 25V12Q34 15 28 12T16 13T6 14Z',bare:'M4 26L6 14L42 12V26H4M6 14L16 26L25 13L34 26L42 12'},
  bgn:{std:'M3 24L8 14L42 22V27H3Z',tank:'M4 25H42M8 17H34M14 7H30A5 5 0 0 1 30 17H14A5 5 0 0 1 14 7Z',lights:'M6 27V20H40V27 M8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M19 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M30 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0',open:'M3 24L8 14L42 22L40 27H3M8 14L20 27L30 19L36 27'},
  bgf:{no:'M14 9L32 25M32 9L14 25',bar:'M3 14H43V21H3Z M14 21V28 M32 21V28',hoop:'M10 28V14Q10 9 15 9H31Q36 9 36 14V28',bull:'M6 28V9H40V28 M6 18H40 M17 9V28 M29 9V28'},
  bgr:{no:'M6 26L12 9H32L42 26',plate:'M6 26L12 9H32L42 26M10 7H34V10H10Z',net:'M6 26L12 9H32L42 26M16 9V14M20 9V14M24 9V14M28 9V14M13 14H33',cloth:'M6 26L12 9Q22 14 32 9L42 26 M12 9Q22 5 32 9',lamp:'M6 26L12 12H32L42 26M28 6h4v5h-4zM21 6h4v5h-4zM14 6h4v5h-4z',rack:'M6 27L12 14H32L42 27M10 12H34M12 12V5H22V12M25 12V7H32V12'},
  bgx:{no:'M14 9L32 25M32 9L14 25',glass:'M10 26L16 8H34L40 26Z M25 8V26',net:'M10 26L16 8H34L40 26Z M14 14H36M12 20H38M22 8L20 26M29 8L31 26'},
  bgt:{cage:'M40 26V8L8 17L5 27H40M40 8L20 27L8 17',cowl:'M40 26V7L6 17V27H40Z',spare:'M40 27V12L6 22V27H40M12 14L30 7L32 11L14 18Z',rack:'M4 17H42M4 11H42M4 11V24M42 11V24M10 17V7H22V17'},
  bgw:{no:'M14 9L32 25M32 9L14 25',low:'M8 16L38 12V16L8 20Z M16 19V28 M30 17V28',high:'M8 7L38 3V7L8 11Z M16 10V28 M30 8V28'},
  bgm:{no:'M13 21a10 10 0 1 0 20 0a10 10 0 1 0-20 0',cycle:'M15 23a8 8 0 1 0 16 0a8 8 0 1 0-16 0M10 22A13 13 0 0 1 35 16',flat:'M15 22a8 8 0 1 0 16 0a8 8 0 1 0-16 0M8 14L13 9H33L38 14',body:'M15 23a8 8 0 1 0 16 0a8 8 0 1 0-16 0M4 28L9 16Q14 9 23 9T37 16L43 28'},
  bgs:{no:'M14 9L32 25M32 9L14 25',pods:'M6 25V17L18 10H40V25Z M40 13L34 13V22H40',nerf:'M4 12L10 22H36L42 12',bags:'M5 10H21V26H5Z M25 10H41V26H25Z M5 16H21M25 16H41',pipe:'M4 20H10L13 15H33V24H13L10 20M33 19H42'},
  bgg:{no:'M14 9L32 25M32 9L14 25',some:'M14 10H32V28H14Z M18 10V6H26V10 M14 10L32 28M32 10L14 28',many:'M4 12H16V28H4Z M7 12V8H13V12 M20 18a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M23 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M35 8V24M32 24H38V29H32Z'},
  bgd:{slim:'M18 6H28V28H18Z M5 17H14M10 13L14 17L10 21M41 17H32M36 13L32 17L36 21',std:'M14 6H32V28H14Z',wide:'M9 6H37V28H9Z M23 17H14M18 13L14 17L18 21M23 17H32M28 13L32 17L28 21'},
  bgh:{low:'M6 27L13 16H33L40 27Z',std:'M6 27L13 11H33L40 27Z',high:'M6 27L13 5H33L40 27Z'}};
const BGBI={'':'M3 22L13 19L20 13H28L32 18L43 22V24H3Z M27 8H40',sand:'M3 21L15 18L22 9H31L36 18L43 20L40 24H6ZM15 18L31 9M22 9L28 23',trail:'M6 21V15H15L18 6H34L36 15H41V21Z M16 4H35',tub:'M4 22Q8 13 14 16H27L31 14Q38 12 42 22Z M29 14L33 6',big:'M4 21V12H14L17 4H35V12H42V21Z M4 16H42'};
function bgBtns(){if(!bgOn())return'';const sv=(d,f)=>`<svg width="46" height="34" viewBox="0 0 46 34"><path d="${d}" fill="${f?'#8a7448':'none'}" fill-rule="evenodd" stroke="#b8b09a" stroke-width="2.2" stroke-linejoin="round"/></svg>`,w=c=>c.map(([x,r])=>`<circle cx="${x}" cy="26" r="${r}" fill="#3a3834" stroke="#8a846e" stroke-width="1.6"/>`).join('');
  const TW={'':[[8,4.5],[38,5]],sand:[[9,4],[36,6.5]],trail:[[10,6.5],[36,6.5]],tub:[[11,5],[35,5.5]],big:[[9,6],[37,6]]};let h=SEP('バギーの型')+Object.keys(BGT0).map(v=>`<button class="it${(BGT0[CFG.bgb]?CFG.bgb:'')===v?' on':''}" data-keep="1" data-bgk="bgb:${v}">${sv(BGBI[v],v!=='sand').replace('</svg>',w(TW[v])+'</svg>')}${BGT0[v].n}<small>${BGT0[v].sm}</small></button>`).join('');
  for(const k of['bgd','bgh','bgp','bgn','bgf','bgx','bgr','bgt','bgw','bgm','bgs','bgg'])h+=SEP('バギーの'+BGO[k][0])+Object.keys(BGO[k][1]).map(v=>`<button class="it${bgPick(k)===v?' on':''}" data-keep="1" data-bgk="${k}:${v}">${sv(BGIC[k][v],/plate|patch|cowl|cloth|std|tank/.test(v)&&!/bgr|bgx/.test(k))}${BGO[k][1][v]}</button>`).join('');
  if(tireMode())for(const [e,n] of[['f','前'],['r','後ろ']]){const t=bgAx(e)[0],c=tireCfg().t,u=t&&TIRET[t.p.t]?t.p.t:c;if(t)h+=SEP(n+'のタイヤの種類')+Object.entries(TIRET).filter(([k])=>k!=='tritrk').map(([k,D])=>`<button class="it${u===k?' on':''}" data-keep="1" data-bgt="${e}:${k}">${tireIcon(k)}${D.n}</button>`).join('');}
  return h;}
// 前（または後ろ）の車輪
function bgAx(e){const d=bgDim(),m=(d.xc0+d.xc1)/2;return tirePts().filter(q=>q.p&&!q.mnt&&(q.x*FRONT>m)===(e==='f'));}
{const _b=buildPalette;buildPalette=function(){_b.apply(this,arguments);const go=f=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();f();changed(true);buildPalette();};
  document.querySelectorAll('[data-bgk]').forEach(b=>b.onclick=()=>go(()=>{const [k,v]=b.dataset.bgk.split(':');if(k==='bgb'){if(v)CFG.bgb=v;else delete CFG.bgb;/* 型を替えたら、部品は新しい型の標準に戻す */for(const q of Object.keys(BGO))delete CFG[q];toast(`バギーの型を「${bgT().n}」にしました。部品は型の標準に戻しました`);}else if(v===(bgT().o[k]||'std'))delete CFG[k];else CFG[k]=v;}));
  document.querySelectorAll('[data-bgt]').forEach(b=>b.onclick=()=>go(()=>{const [e,k]=b.dataset.bgt.split(':'),c=tireCfg(),S=bgAx(e).map(q=>q.p.i+','+q.p.j),P=(c.P||tireStdCells()).map(p=>S.includes(p.i+','+p.j)?Object.assign({},p,{t:k}):Object.assign({},p));CFG.tires=Object.assign({},CFG.tires,{on:true,P});}));};}
{const _p=pickTool;pickTool=function(k){if(ITEMS[k]&&ITEMS[k].bgs&&tool!==k)rotNext=FRONT<0?3:1;return _p.apply(this,arguments);};}

// 席は、内部の「操縦室」の先頭に並べる（バギーの車台のときだけ。js/cab-ui.js から呼ぶ）
const bgSeatBtns=()=>bgOn()?SEP('バギーの席')+Object.keys(BGS).map(k=>itemBtn(k,ITEMS[k])).join(''):'';

/* ---- 見本の車両 ---- b＝型、rm＝部屋のマス [i0,i1]、s＝席 [種類,i,j]、T＝[i,直径,幅,離す,種類,ホイール] */
const BGSMP={bug1:{L:4,W:1,b:'',rm:[2,2],col:'#a8532c',s:[['bgseat',2,0]],e:['i4',0,0,0],T:[[3,.8,.24,.3,'slick','silver'],[0,.94,.42,.22,'desert','silver']],o:{bgw:'low'}},
  bug2:{L:5,W:2,b:'',rm:[3,3],col:'#b5532e',s:[['bgseat',3,0],['bgseat2',3,1]],e:['boxer',0,0,0],T:[[4,.86,.28,.16,'military','silver'],[0,1,.48,.06,'desert','silver']],o:{}},
  bug3:{L:5,W:2,b:'sand',rm:[2,2],col:'#4a6c8c',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[4,.86,.2,.18,'slick','spoke'],[0,1.1,.56,.06,'paddle','dish']],o:{}},
  bug4:{L:7,W:2,b:'big',rm:[3,4],col:'#6f7c5a',s:[['bgseat',4,0],['bgseat2',4,1],['bgseat2',3,0],['bgseat2',3,1]],e:['boxer',0,0,0],T:[[6,1.12,.4,.2,'mud','lug'],[1,1.18,.46,.16,'mud','lug']],o:{}},
  bug5:{L:5,W:3,b:'trail',rm:[2,3],col:'#8a6f42',s:[['bgseat',3,0],['bgseat2',3,2]],e:['v8',0,0,1],T:[[4,1.3,.46,.06,'mud','hole'],[0,1.3,.46,.06,'mud','hole']],o:{}},
  bug6:{L:4,W:2,b:'tub',rm:[2,2],col:'#7d8f86',s:[['bgseat',2,0],['bgseat2',2,1]],e:['boxer',0,0,0],T:[[3,.8,.3,-.08,'military','dish'],[0,.92,.44,-.1,'desert','dish']],o:{}},
  bug7:{L:8,W:3,b:'big',rm:[3,5],col:'#a58d66',s:[['bgseat',5,0],['bgseat2',5,2],['bgseat2',4,0],['bgseat2',4,2]],e:['v8',0,0,1],T:[[7,1.36,.46,.1,'military','lug'],[1,1.42,.54,.06,'military','lug']],o:{bgt:'rack',bgs:'nerf'}}};
function bgSample(k){const S=BGSMP[k];SIZES.C={name:'自由',L:S.L,W:S.W,base:0};setSize('C',false);svReset();newLevels();items=[];rect(0,S.rm[0],0,S.rm[1],S.W-1,1);Object.assign(CFG,{frm:'bug',col:S.col,cabf:null,railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},
    tires:{on:true,t:'desert',P:S.T.flatMap(([i,d,w,o,t,hb])=>[-1,S.W].map(j=>({i,j,d,w,o,t,hb}))),lift:0,hb:'dish'},engines:[{t:S.e[0],i:S.e[1],j:S.e[2],r:S.e[3]}]},S.b?{bgb:S.b}:{},S.o);for(const [t,i,j] of S.s)items.push({id:nextId++,t,i,j,r:1,lv:0});rebuildOcc();}
