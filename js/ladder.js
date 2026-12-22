/* ==== 昇降の部品の高さと幅を自由に変える・乗組員の通り道（作者の指示 2026-12-22） ====
   データ：CFG.bs の lh＝高さ（m）・lb＝下の端（付けた点から面の上向き m）・lw＝幅・ld＝奥行きなど（部品ごとの3つ目）。無ければ今までの形のまま。
   lh などがあるときは、ここの形を使う（引き伸ばさず、横木や段の数が増える）。新しい昇降の部品は LAD に足せば、小窓の行も通り道も付く。
   起動の組み立てで使うので、start.js より前に読む。小窓は js/ladder-ui.js */
// h,w,d＝最初の値、r＝[高さの範囲,幅の範囲,3つ目の範囲]、hn・dn＝行の名前、hand＝上に出る握り（m。通り道の高さには数えない）、fix＝下の端を動かさない物
const LAD={
  l_simple:{h:2.4,w:.5,r:[[.4,30],[.25,6]],hand:0},
  l_cage:{h:2.4,w:.68,r:[[.4,30],[.5,6]],hand:.9},
  l_steps:{h:2.4,w:.45,r:[[.4,30],[.3,6]],hand:.5},
  l_rope:{h:2.4,w:.36,r:[[.4,30],[.25,6]],hand:0},
  l_stair:{h:2.4,w:.5,d:1.1,r:[[.5,30],[.3,6],[.5,30]],wn:'段の幅（外へ）',dn:'横の長さ',hand:.92},
  l_tele:{h:2.4,w:.64,r:[[.8,30],[.35,6]],hand:.9},
  l_gangway:{h:2.4,w:.76,r:[[.5,30],[.3,8]]},
  l_lift:{h:2.4,w:1,d:.75,r:[[1.2,30],[.6,8],[.3,5]],dn:'台の奥行き'},
  l_catwalk:{h:.95,w:1,d:.55,r:[[.2,3],[.3,30],[.2,5]],hn:'手すりの高さ',dn:'張り出し',fix:1},
  st:{h:.18,w:2.6,d:.46,r:[[.06,.8],[.3,30],[.12,3]],hn:'厚み',dn:'張り出し',fix:1},
  st_drop:{h:.44,w:2.6,d:.46,r:[[.2,6],[.5,30],[.12,3]],hn:'下がる長さ',fix:1}};
const ladId=e=>{const m=/^wArm_(l_\w+)$/.exec(e||'');if(m)return LAD[m[1]]?m[1]:null;return /^tAtt_sp_st_/.test(e||'')?(/st_drop/.test(e)?'st_drop':'st'):null;};
const ladOn=s=>!!s&&(s.lh!=null||s.lw!=null||s.ld!=null||s.lb!=null);
// いまの寸法（付いていない値は最初の値）
function ladDim(s){const id=ladId(s.e),D=LAD[id];let h=D.h,w=D.w,d=D.d||0;if(id[1]==='t'&&typeof SPG!=='undefined'){const z=SPG.st.z[{s:0,l:2}[(/_([sml])$/.exec(s.e)||[])[1]]??1];w=z[0];d=z[2];if(id==='st')h=z[1];else h=[.34,.44,.54][SPG.st.z.indexOf(z)];}
  return{id,D,h:s.lh??h,w:s.lw??w,d:s.ld??d,b:s.lb??-1.2,h0:h,w0:w,d0:d};}
let LACUR=null;   // いま作っている乗り降りの足場（vehicle-late.js の spBuild が見る）
{const _b=bsBuild;bsBuild=function(s,P,N,B){const id=ladOn(s)&&ladId(s.e);if(!id)return _b.apply(this,arguments);
  if(id[1]==='t'){LACUR=ladDim(s);try{return _b.apply(this,arguments);}finally{LACUR=null;}}
  const q=ladDim(s),{U,V}=bsFrame(N,B),out=[],g={n:[0,0,1],a:[-.5,0],b:[.5,0]},y0=q.D.fix?-.4:q.b,y1=q.D.fix?.4:q.b+q.h;
  ladDraw(id,WAC(out,g,[[0,y0],[0,y1]],y0,y1,.004,1),q.w,q.d,y0,y1,0,out,q.h);
  out.forEach(p=>xfPart(p,P,U,V,N,-WSO));for(const p of out)p.bs=1;return out;};}
// 形。u＝横（真ん中が0）・y＝高さ・o＝面から外へ（m）
function ladDraw(id,c,w,d,ya,yb,band,out,hh){
  const H=yb-ya,h=w/2,S=(u0,u1,y0,y1,o0,o1,col)=>c.box(u0+.5,u1+.5,y0,y1,o0,o1,col),DK=WP_D,ST=WA_S,lt=shadeHex(ST,1.08);
  const cnt=(L,s)=>Math.max(1,Math.round(L/s)),even=(a,b,s)=>{const n=cnt(b-a,s);return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);};
  // 横木：下から st ごと
  const rungs=(u0,u1,y0,y1,o,st,col,t)=>{t=t||.015;for(let y=y0+.14;y<y1-.05;y+=st)S(u0,u1,y-t,y+t,o-t,o+t,col);};
  const posts=(u0,u1,s)=>even(u0,u1,s);   // 広いときは、間にも縦の棒を足す
  if(id==='l_simple'){const o=.2,R='#8d9294',R2='#a9aeb0',t=.022,i=h-t;
    for(const u of posts(-i,i,1.3))S(u-t,u+t,ya,yb,o-.03,o+.03,R);rungs(-i,i,ya,yb,o,.28,R2,.016);
    // 壁の受け：上下の端の近くと、間は1.4mごと
    const ys=band?[(ya+yb)/2]:even(ya+Math.min(.25,H*.2),yb-Math.min(.25,H*.2),1.4);
    for(const y of ys)for(const u of[-i,i]){S(u-.018,u+.018,y-.018,y+.018,0,o,ST);S(u-.045,u+.045,y-.06,y+.06,0,.018,DK);}
    if(!band)for(const u of[-i,i]){S(u-t-.006,u+t+.006,ya-.012,ya+.05,o-.036,o+.036,DK);S(u-t-.004,u+t+.004,yb-.03,yb+.01,o-.034,o+.034,WL_Y);}return;}
  if(id==='l_cage'){const i=h-.14,top=yb+.9,o=.18,lo=ya+Math.min(.8,H*.3);for(const u of posts(-i,i,1.3))S(u-.02,u+.02,ya,top,o-.02,o+.02,WL_R);rungs(-i,i,ya,top,o,.28,shadeHex(WL_R,1.15));
    for(const y of even(ya+Math.min(.3,H*.2),yb-Math.min(.5,H*.3),.8))for(const u of[-i,i])S(u-.02,u+.02,y-.02,y+.02,0,o,ST);
    for(const y of even(lo+.1,top-.02,.4)){S(-h,h,y-.015,y+.015,.56,.6,WL_Y);for(const u of[-h,h-.04])S(u,u+.04,y-.015,y+.015,o,.6,WL_Y);S(-h,-i,y-.015,y+.015,o-.02,o+.02,WL_Y);S(i,h,y-.015,y+.015,o-.02,o+.02,WL_Y);}
    for(const u of even(-h+.02,h-.02,.34))S(u-.012,u+.012,lo+.08,top,.576,.6,WL_Y);for(const u of[-h+.02,h-.02])S(u-.012,u+.012,lo+.08,top,.37,.394,WL_Y);return;}
  if(id==='l_steps'){const i=h-.06,l=i*.94;let k=0;for(let y=ya+.12;y<yb;y+=.28,k++){const a=k%2?i-l:-i;S(a,a+l,y-.015,y+.015,.13,.16,WL_Y);for(const u of[a,a+l-.02])S(u,u+.02,y-.015,y+.015,0,.16,WL_Y);}
    for(const u of[-h,h-.03]){S(u,u+.03,yb-.4,yb+.5,.17,.2,WL_Y);S(u,u+.03,yb-.4,yb-.37,0,.2,WL_Y);}return;}
  if(id==='l_rope'){const R='#a08860',i=h-.03,us=posts(-i,i,.9);for(const u of us){S(u-.015,u+.015,ya,yb,.045,.075,R);S(u-.04,u+.04,yb-.1,yb-.02,0,.1,ST);}
    let k=0;for(let y=ya+.14;y<yb-.12;y+=.27,k++){const t=(k%3-1)*.015;S(-h,h,y-.02+t,y+.02+t,.03,.09,shadeHex('#7a5a3a',.9+(k%3)*.06));for(const u of us)S(u-.022,u+.022,y-.03+t,y+.03+t,.036,.084,shadeHex(R,.85));}return;}
  if(id==='l_tele'){const j=h-.06,m0=ya+H/3,m1=ya+H*2/3,A='#8a8a7a',B='#a8a89a';for(const u of posts(-h+.02,h-.02,1.3))S(u-.02,u+.02,ya,m1,.06,.1,A);rungs(-h+.02,h-.02,ya,m1,.08,.26,shadeHex(A,1.15));
    for(const u of posts(-j+.02,j-.02,1.3))S(u-.02,u+.02,m0,yb+.9,.12,.16,B);rungs(-j+.02,j-.02,m0,yb+.9,.14,.26,shadeHex(B,1.15));
    for(const y of[m1-.06,m1-.16])S(-h-.02,h+.02,y,y+.03,.05,.17,ST);S(-.05,.05,m0+.2,m0+.3,.1,.18,'#c03020');for(const u of[-j+.02,j-.02])S(u-.04,u+.04,yb-.05,yb,0,.16,DK);for(const u of[-h+.02,h-.02])S(u-.03,u+.03,ya+.12,ya+.18,0,.08,DK);return;}
  if(id==='l_stair'){const n=Math.max(2,cnt(H-.1,.27)),L=d/2,rise=(H-.1)/n,run=n>1?(d-.24)/(n-1):0,tr=Math.max(.2,Math.min(.34,run+.04)),o0=.02,o1=o0+w,O=v=>WSO+v,pt=(u,y,o)=>[u,y,O(o)],F=[];
    // 斜めの側板：段の真ん中を通る平らな板
    const a=[-L+tr/2,ya+rise],b=[-L+tr/2+run*(n-1),ya+rise*n],k=(b[1]-a[1])/Math.max(.05,b[0]-a[0]),lo=Math.max(-L-.02,a[0]-(rise-.02)/Math.max(k,.2)),ylo=Math.max(ya,a[1]-(a[0]-lo)*k),sl=(o,t,dy0,dy1,col)=>{const V=[[lo,ylo+dy0],[b[0]+tr/2,b[1]+tr/2*k+dy0],[b[0]+tr/2,b[1]+tr/2*k+dy1],[lo,ylo+dy1]],X=V.map(([u,y])=>pt(u,Math.max(ya,Math.min(y,dy0>.3?1e9:yb+.02)),o)),Y=V.map(([u,y])=>pt(u,Math.max(ya,Math.min(y,dy0>.3?1e9:yb+.02)),o+t)),m=[0,1,2].map(q=>(X.concat(Y)).reduce((s,v)=>s+v[q],0)/8),f=[polyFace(X,col,m),polyFace(Y,col,m)];for(let q=0;q<4;q++){const r=(q+1)%4;f.push(polyFace([X[q],X[r],Y[r],Y[q]],col,m));}out.push(partOf(f));};
    for(const o of[o0,o1-.03])sl(o,.03,-.16,.05,WL_R);
    for(let q=0;q<n;q++){const u=-L+run*q,y=ya+rise*(q+1);S(u,u+tr,y-.03,y,o0,o1,lt);for(let s=0;s<3;s++){const x=u+tr*(.16+.3*s);S(x,x+.02,y,y+.004,o0+.03,o1-.03,DK);}}
    // 外側の手すり
    const ps=[...new Set(even(0,n-1,Math.max(1,Math.round(.75/Math.max(rise,.1)))).map(Math.round))];for(const q of ps){const u=-L+run*q+tr/2,y=ya+rise*(q+1);S(u-.015,u+.015,y-.03,y+.92,o1-.03,o1,WL_Y);}sl(o1-.032,.034,.89,.93,WL_Y);sl(o1-.026,.022,.45,.48,WL_Y);
    for(const q of[0,n-1].concat(n>6?even(0,n-1,4).slice(1,-1).map(Math.round):[])){const u=-L+run*q+tr/2,y=ya+rise*(q+1);S(u-.03,u+.03,y-.09,y-.03,0,.06,DK);}return;}
  if(id==='l_gangway'){const st=shadeHex(ST,1.05);S(-h,h,ya,yb,.04,.12,st);for(const u of[-h,h-.04])S(u,u+.04,ya,yb,.12,.2,WL_R);for(let y=ya+.12;y<yb-.05;y+=.24)S(-h+.04,h-.04,y,y+.06,.12,.17,shadeHex(ST,.9));
    S(-h,h,ya+.02,ya+.08,0,.13,DK);S(h-.13,h,yb-.1,yb-.04,0,.13,DK);S(-h,-h+.13,yb-.1,yb-.04,0,.13,DK);const n=Math.min(6,Math.floor((H-.3)/.08));for(let k=0;k<n;k++){const y=yb-.7+k*.08;if(y>ya)S(h,h+.03,y,y+.06,.05,.09+(k%2)*.01,ST);}return;}
  if(id==='l_lift'){const i=h-.08;for(const u of[-i,i]){S(u-.04,u+.04,ya,yb,0,.12,ST);for(const y of even(ya+.33,yb-.3,.8))S(u-.06,u+.06,y-.03,y+.03,0,.04,DK);}const y=ya+Math.min(.95,(H-.6)*.5),e=h-.12,f=.1,g=f+d-.1;
    S(-e,e,y,y+.06,f,g,shadeHex(ST,1.1));for(const u of even(-e+.03,e-.05,.16))S(u,u+.02,y+.06,y+.064,f,g,DK);for(const u of[-e,e-.02])S(u,u+.02,y,y+.5,g-.02,g,WL_Y);S(-e,e,y+.48,y+.52,g-.02,g,WL_Y);S(-e,e,y+.06,y+.12,g-.01,g,WL_Y);
    for(const u of[-e,e-.06])S(u,u+.06,y-.04,y+.2,.06,.14,WL_R);   // 柱にかかる腕
    const cb=Math.min(.24,f+(d-.1)*.4);for(const u of[-.06,.05])S(u,u+.01,y+.06,yb+.06,cb,cb+.01,'#1a1a1a');S(-i-.04,i+.04,yb,yb+.15,0,Math.max(.3,cb+.05),shadeHex(WA_C,1));S(-.12,.12,yb+.15,yb+.35,.04,.28,WL_Y);S(-.3,-.2,ya+.6,ya+.7,0,.04,'#c03020');return;}
  if(id==='l_catwalk'){const y=yb-.04,o=d;S(-h,h,y-.04,y,0,o,shadeHex(ST,1.05));for(const u of even(-h,h-.02,1/6))S(u,u+.02,y-.041,y+.003,0,o,DK);
    for(const u of even(-h+.1,h-.1,.8)){S(u-.02,u+.02,y-.45,y-.04,0,.06,ST);out.push(beamPart([u,y-.4,WSO+.03],[u,y-.05,WSO+Math.max(.1,o-.06)],.035,ST));}
    for(const u of even(-h+.03,h-.03,.5))S(u-.02,u+.02,y,y+hh,o-.04,o,WL_Y);const n=Math.max(1,Math.round(hh/.47));for(let q=1;q<=n;q++)S(-h,h,y+hh*q/n-.02,y+hh*q/n+.015,o-.04,o,WL_Y);S(-h,h,y,y+.08,o-.015,o,shadeHex(ST,.9));}}
/* ---- 乗組員の通り道 ---- はしごが通る高さにある床を、下から順に全部つなぐ（途中の階でも乗り降りできる）。
   乗組員は、はしごの前へ出てから上り下りする（via＝[下の場所, 上の場所, 向き, 斜めの階段か]。場所はマスの座標） */
const ladFloorY=(k,i,j)=>lvY(k)-roofDrop(k,i,j);
// 後ろは2.6mまで探す（壁の形や装甲が外へ張り出している所でも、屋根に届くように）
function ladCells(P,N,k,back,any){for(const o of back?[.6,1.1,.2,-.6,-1.1,-1.6,-2.1,-2.6]:[.6,1.1,.2]){const i=Math.floor(P[0]+N[0]*o+L/2),j=Math.floor(P[2]+N[2]*o+W/2);if(inB(i,j)&&(any?surf(k,i,j):walkable(k,i,j))&&surf(k,i,j)!==1)return[i,j];}return null;}
function ladFloors(d){const R=[],a=d.sz?.35:.8,b=d.sz?.5:.9;for(let k=0;k<NLV;k++){const y=lvY(k);if(y<d.y0-a-1.3||y>d.y1+b+1.3)continue;const c=ladCells(d.P,d.N,k,R.length>0);if(!c)continue;const f=ladFloorY(k,c[0],c[1]);if(f>d.y0-a&&f<d.y1+b)R.push([k,c[0],c[1],f]);}return R;}
