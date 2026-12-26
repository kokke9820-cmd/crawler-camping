'use strict';
/* ==== 野生の生物（作者の指示 2026-12-26「これで実装しても進めてください」。形・生息地・採れる物の決まりは 決まり/旅と仕事と乗組員と音.md の「野生の生物12種類」） ====
   形は作者が了承した3Dを部位ごとに分けて軽くした img/wild/名札.bin（道具は voxel-tools\wild_life\game12）。近くに出すと決まってから読む。
   ・関節：脚は付け根の左右と2か所の曲げで足先を地面に留める。腕は肩・ひじ・手首・刃（指）の角度
   ・描き方：胴は1つの形、脚と腕は動きのコマ（歩く・食べる・襲う・倒れる）を先に作っておき、1頭を2回で描く。点は番号で共有する（コマが多くても軽い）
   ・狩り・残骸・札は js/hunt.js の仕組みに乗る。HUK に足し、動きだけ wldStep に替える。中の座標：x＝前、y＝上、z＝右、m */
/* 1種類：n 名前・meat 肉(食)・kara 甲殻(t)・rare レアメタル(t)・hp 場所ごとの耐久・mm 殻の厚さ・walk run 速さ(m/s)・num 群れ・see 気づく距離・A 歩幅の半分(m)・sd 横歩きなら1・md 気性・base 形の元・sc 大きさ・pal 白青なら1・cap 1つの領域にいる数
   atk：d 威力・p 貫く力(mm)・r 届く距離(m)・t 1回の秒数 */
const WLDK={
 sunatsubu:{n:'スナツブ',meat:1,kara:0,hp:2,mm:0,walk:.5,run:5.5,num:[5,9],see:42,A:.075,sd:1,md:'dig',cap:60,hb:.7,rate:7},
 ashinaga:{n:'アシナガ',sc:1.36,meat:26,kara:.12,hp:34,mm:2,walk:1.3,run:11,num:[4,7],see:95,A:.85,md:'run',cap:24,rate:3},
 kamaashi:{n:'カマアシ',meat:18,kara:.15,hp:42,mm:5,walk:1.6,run:14.5,num:[1,2],nin:[3,5],see:85,A:.5,md:'atk',cap:16,rate:4.5,atk:{d:5,p:28,r:2.6,t:1.1}},
 kamaashi_w:{n:'白青のカマアシ',base:'kamaashi',sc:3,pal:1,meat:160,kara:2.2,rare:.12,hp:420,mm:22,walk:2.6,run:15,num:[1,1],see:140,A:1.5,md:'atk',cap:4,rate:2.2,atk:{d:24,p:75,r:7,t:1.5}}};
const WILD={D:{},st:{},q:null,at:{}};
/* ---- 領域（番号は地図の A1〜F7）。湖・街の中・山は huOk が先に外す ---- */
const WLDR={B:[[300,352,'B1'],[352,25,'B2'],[25,112,'B3'],[112,188,'B4'],[188,300,'B5']],
 C:[[262,306,'C1'],[306,340,'C2'],[340,28,'C3'],[28,60,'C5'],[60,108,'C6'],[108,140,'C7'],[140,187,'C8'],[187,218,'C9'],[218,262,'C10']],
 D:[[264,312,'D1'],[312,340,'D2'],[340,22,'D3'],[22,62,'D4'],[62,108,'D5'],[108,150,'D6'],[150,200,'D7'],[200,232,'D8'],[232,264,'D9']],
 E:[[268,290,'E1'],[290,342,'E2'],[342,3,'E3'],[3,27,'E4'],[27,52,'E5'],[52,86,'E6'],[86,118,'E7'],[118,152,'E8'],[152,188,'E9'],[188,212,'E10'],[212,240,'E11'],[240,268,'E12']]};
function wldReg(x,z){const dx=x-CRT.cx,dz=z-CRT.cz,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx);if(r<CRT.zone)return'A1';if(r>22000)return'F';const k=r<bowlR(BOWL.S[0],a)?'B':r<bowlR(BOWL.S[1],a)?'C':r<bowlR(BOWL.S[2],a)?'D':'E',d=(a*180/Math.PI+360)%360;
 for(const[s,e,n]of WLDR[k])if(s<e?d>=s&&d<e:d>=s||d<e)return n;return k;}
// アシナガの群れ：外の台地を4つの群れが回る。日が進むと場所が変わる（1日に約9度＝約3km）。群れの近くほど出やすい
const wldHerd=(x,z)=>{const a=Math.atan2(z-CRT.cz,x-CRT.cx)*180/Math.PI;let b=180;for(let i=0;i<4;i++){const d=Math.abs(((a-(i*97+dayNow()*(i%2?-9:9)))%360+540)%360-180);b=Math.min(b,d);}return b<16?3:b<28?1:.12;};
// その場所での出やすさ。0なら出ない
const WLDH={
 sunatsubu:(q,x,z,w)=>/^(E2|E5|E11|D6|D7|D9)$/.test(q)&&w.dune>.45?2.2:0,
 ashinaga:(q,x,z,w)=>/^E(1|3|4|6|7|8|9|10)$/.test(q)&&w.dune<.6&&w.rock<.6?wldHerd(x,z):0,
 kamaashi:(q,x,z,w)=>/^(D8|E1|E7|E10)$/.test(q)&&w.dune<.6?.8:/^C(2|8|9)$/.test(q)?2:0,
 kamaashi_w:q=>q[0]==='B'||q==='A1'?.5:0};
/* ---- 数の増減：狩ると領域ごとに減り、1日に5%ずつ戻る（ECO に覚える） ---- */
const WLDG=.05;
function wldPop(q,k,sub){const P=(ECO=ECO||{v:1}).wl=ECO.wl||{},i=q+':'+k,o=P[i],n=dayNow();let v=o?Math.min(1,o[0]+Math.max(0,n-o[1])*WLDG):1;if(sub){v=Math.max(0,v-sub/WLDK[k].cap);P[i]=[Math.round(v*1000)/1000,Math.round(n*100)/100];}else if(o&&v>=1)delete P[i];return v;}
/* ---- 読む ---- */
function wldLoad(k){const b=WLDK[k].base||k;if(WILD.D[b])return WILD.D[b]===1?null:WILD.D[b];WILD.D[b]=1;fetch(`img/wild/${b}.bin?v=1`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(B=>{const n=new Uint32Array(B,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,n)));let o=4+n;
  const P=new Int16Array(B,o,H.nv*3);o+=H.nv*6;const I=new Uint16Array(B.slice(o,o+H.ni*2));o+=H.ni*2;H.I=I;H.N=new Int8Array(B,o,H.nv*3);o+=H.nv*3;H.C=new Uint8Array(B,o,H.nv*3);H.P=Float32Array.from(P,v=>v/32767*H.R);WILD.D[b]=H;}).catch(()=>{setTimeout(()=>{delete WILD.D[b];},20000);});return null;}
/* ---- 姿勢 ---- */
const wldV=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],wldX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],wldAp=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const wldRo=(p,a,t)=>M4.mul(M4.tr(p[0],p[1],p[2]),M4.mul(axisRot(a,t),M4.tr(-p[0],-p[1],-p[2])));
// 脚：足先を T に置く。付け根で左右に向け、2本目の節の根元とひざ（2か所に分ける）を曲げて合わせる
function wldLeg(J,T){const h=J[0],f=J[J.length-1],a0=Math.atan2(f[2]-h[2],f[0]-h[0]),a1=Math.atan2(T[2]-h[2],T[0]-h[0]),yw=cbWrap(a1-a0),M0=wldRo(h,[0,1,0],-yw),d=[Math.cos(a0),0,Math.sin(a0)],ax=[-d[2],0,d[0]],q=J.length-1,U=wldAp(wldRo(h,[0,1,0],yw),T);
 const F=(al,be)=>{const A=wldRo(J[1],ax,al),B=wldRo(J[2],ax,be*.5),C=wldRo(J[3],ax,be*.5),p=wldAp(A,wldAp(B,wldAp(C,f)));return[(p[0]-h[0])*d[0]+(p[2]-h[2])*d[2],p[1],A,B,C];},g=[(U[0]-h[0])*d[0]+(U[2]-h[2])*d[2],U[1]];let al=0,be=0,R;
 for(let i=0;i<9;i++){R=F(al,be);const e0=g[0]-R[0],e1=g[1]-R[1];if(Math.abs(e0)+Math.abs(e1)<1e-4)break;const E=1e-3,a=F(al+E,be),b=F(al,be+E),m=(a[0]-R[0])/E,n=(b[0]-R[0])/E,o=(a[1]-R[1])/E,p=(b[1]-R[1])/E,D=m*p-n*o||1e-6;al+=clamp((e0*p-n*e1)/D,-.35,.35);be+=clamp((m*e1-o*e0)/D,-.35,.35);al=clamp(al,-1.3,1.3);be=clamp(be,-1.9,1.9);}
 R=F(al,be);const m1=M4.mul(M0,R[2]),m2=M4.mul(m1,R[3]),m3=M4.mul(m2,R[4]);return[M0,m1,m2,m3,m3];}
// 腕：角度（度）。sy sp 肩の左右・上下、ey ep ひじ、wy wp 手首、jw 指や刃の開き。左右は内側を＋にそろえる
function wldArm(A,s,o){const r=Math.PI/180,ry=(p,t)=>wldRo(p,[0,1,0],s*(t||0)*r),rz=(p,t)=>wldRo(p,[0,0,1],(t||0)*r),S=M4.mul(ry(A.sh,o.sy),rz(A.sh,o.sp)),E=M4.mul(S,M4.mul(ry(A.el,o.ey),rz(A.el,o.ep))),W=M4.mul(E,M4.mul(ry(A.wr,o.wy),rz(A.wr,o.wp)));let x=A.hx?A.hx.map(v=>v*s):norm(wldX(wldV(A.hg,A.wr),wldV(A.tip,A.hg)));return[S,E,W,M4.mul(W,wldRo(A.hg,x,(o.jw||0)*r))];}
const wldLerp=(L,t)=>{const x=clamp(t,0,1)*(L.length-1),i=Math.min(L.length-2,Math.floor(x)),u=smooth(x-i),o={};for(const k of['sy','sp','ey','ep','wy','wp','jw'])o[k]=(L[i][k]||0)*(1-u)+(L[i+1][k]||0)*u;return o;};
// 腕の動き。feed 食べる（左右が交互）・atk 襲う（振り上げ→突き出す→引き寄せる）・run 走る・die 倒れる
const WLDP={
 kamaashi:{run:{sp:6,wp:6},feed:[{},{sp:-6,wp:-10,jw:-24},{sp:2,wp:6,jw:4},{}],atk:[{},{sp:20,wp:34,jw:-60},{sp:24,wp:38,jw:-104},{sy:5,sp:-6,wp:-22,jw:-112},{sy:9,sp:-10,wp:-26,jw:-30},{}],die:{sy:10,sp:-10,wp:-12,jw:-36}},
 ashinaga:{run:{sp:4},feed:[{},{sp:-14,wp:-22,jw:12},{sp:-10,wp:-14,jw:0},{sp:8,ey:20,wp:18},{}],atk:[{},{}],die:{sy:14,sp:-8,ey:16,jw:8}},
 sunatsubu:{run:{sp:8,ey:12},feed:[{},{sp:-12,wp:-14,jw:12},{sp:6,ey:26,wp:16},{}],atk:[{},{}],die:{sy:10,sp:10,ey:20,jw:14}}};
const WLDF={walk:24,feed:10,atk:12,die:7};
function wldPose(H,k,set,i){const b=WLDK[k].base||k,K=WLDK[k],P=WLDP[b],m=H.nm.map(()=>null),n=WLDF[set],t=set==='walk'||set==='feed'?i/n:i/(n-1);let dy=0;m[0]=null;const A=K.A/(K.sc||1),dut=.56,sd=K.sd?1:0,bl=H.belly,put=(p,M)=>M.forEach((x,q)=>{const c=H.nm.indexOf(p+'_'+'MKPD'[q]);if(c>=0)m[c]=x;});
 for(const c of['R','L'])for(let g=0;H.J['leg'+c+g];g++){const J=H.J['leg'+c+g],f=J[J.length-1],T=f.slice();
  if(set==='walk'){const ph=(t+((g+(c==='L'?1:0))%2)*.5+g*.06)%1;let u,l=0;if(ph<dut)u=1-2*ph/dut;else{const v=(ph-dut)/(1-dut);u=-1+2*smooth(v);l=Math.sin(v*Math.PI);}T[sd?2:0]+=u*A;T[1]+=l*A*.75;}
  else if(set==='die'){const e=smooth(t);dy=bl*.93*e;const c0=J[1],r=1-.3*e-.07*((g*7+(c==='L'?3:0))%3)*e;T[0]=c0[0]+(f[0]-c0[0])*r;T[2]=c0[2]+(f[2]-c0[2])*r;T[1]+=dy+bl*.12*((g+(c==='L'?1:0))%2)*e;}
  const M=wldLeg(J,T);M.forEach((x,q)=>{m[H.nm.indexOf('leg'+c+g+'_'+q)]=x;});}
 for(const c of['R','L']){const a=H.J['arm'+c],s=c==='R'?1:-1;if(!a)continue;let o={};if(set==='walk'){o=Object.assign({},P.run);o.sp+=2.5*Math.sin(t*Math.PI*4+(s>0?0:1.6));}else if(set==='feed')o=wldLerp(P.feed,(t+(s>0?0:.5))%1);else if(set==='atk')o=wldLerp(P.atk,clamp(t*1.12-(s>0?0:.12),0,1));else{const e=smooth(t);o={};for(const q in P.die)o[q]=P.die[q]*e;}put('arm'+c,wldArm(a,s,o));}
 return{m,dy};}
/* ---- コマを作る（少しずつ） ---- */
function wldVAO(D,ib){const v=mkVAO(PM,LAY_MAIN,STRIDE);gl.bindBuffer(gl.ARRAY_BUFFER,v.buf);gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);gl.bindVertexArray(v.vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindVertexArray(null);return v;}
function*wldMake(k,H){const K=WLDK[k],sc=K.sc||1;if(!H.nm){H.nm=H.pt.map(p=>p[0]);const b=H.pt[0];let y=1e9;for(let i=0;i<b[2];i++)y=Math.min(y,H.P[i*3+1]);H.belly=Math.max(.01,y);}
 const col=new Float32Array(H.nv*3);for(let i=0;i<H.nv;i++){let r=H.C[i*3]/255,g=H.C[i*3+1]/255,b=H.C[i*3+2]/255;if(K.pal){const l=clamp((r*.35+g*.45+b*.2)*1.5+.12,0,1),q=clamp(r-b,0,1);r=.56+.44*l-.06*q;g=.7+.3*l;b=.86+.14*l;const d=l<.3?l/.3:1;r*=.35+.65*d;g*=.4+.6*d;b*=.5+.5*d;}else{/* 荒野の光と霞で色がくすむ分を、先に足す */const l=(r+g+b)/3;[r,g,b]=[r,g,b].map(v=>clamp((l+(v-l)*1.15)*1.15,0,1));}col[i*3]=r;col[i*3+1]=g;col[i*3+2]=b;}
 const S={k,set:{},n0:H.pt[0][4],n:H.ni-H.pt[0][4],use:performance.now()},v0=H.pt[0][2],nl=H.nv-v0,mk=I=>{const b=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);return b;};S.ib=[mk(H.I.slice(0,S.n0)),mk(Uint16Array.from(H.I.subarray(S.n0),v=>v-v0))];
 const wr=(D,o,p,n,i)=>{D[o]=p[0]*sc;D[o+1]=p[1]*sc;D[o+2]=p[2]*sc;D[o+3]=n[0];D[o+4]=n[1];D[o+5]=n[2];D[o+6]=col[i*3];D[o+7]=col[i*3+1];D[o+8]=col[i*3+2];};
 {const D=new Float32Array(v0*STRIDE);for(let i=0;i<v0;i++)wr(D,i*STRIDE,H.P.subarray(i*3,i*3+3),[H.N[i*3]/127,H.N[i*3+1]/127,H.N[i*3+2]/127],i);S.B=wldVAO(D,S.ib[0]);}yield;
 const D=new Float32Array(nl*STRIDE);for(const s of K.md==='atk'?['walk','feed','die','atk']:['walk','feed','die']){const L=[];for(let f=0;f<WLDF[s];f++){const Q=wldPose(H,k,s,f);
   for(let q=1;q<H.pt.length;q++){const[,o,n]=H.pt[q],M=Q.m[q]||MODEL_ID;for(let i=o;i<o+n;i++){const x=H.P[i*3],y=H.P[i*3+1],z=H.P[i*3+2],a=H.N[i*3]/127,b=H.N[i*3+1]/127,c=H.N[i*3+2]/127;wr(D,(i-v0)*STRIDE,[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]],[M[0]*a+M[4]*b+M[8]*c,M[1]*a+M[5]*b+M[9]*c,M[2]*a+M[6]*b+M[10]*c],i);}}
   L.push({v:wldVAO(D,S.ib[1]),dy:Q.dy*sc});yield;}S.set[s]=L;}
 return S;}
function wldFree(k){const S=WILD.st[k];if(!S||S===1)return;const d=v=>{gl.deleteBuffer(v.buf);gl.deleteVertexArray(v.vao);};d(S.B);for(const s in S.set)S.set[s].forEach(f=>d(f.v));S.ib.forEach(b=>gl.deleteBuffer(b));delete WILD.st[k];}
// 使えるなら形を返す。まだなら読み込み・コマ作りを進める。1回に約3msまで。形は2種類まで持ち、前の物から捨てる
function wldReady(k){const S=WILD.st[k];if(S&&S!==1){S.use=performance.now();return S;}const H=wldLoad(k);if(!H)return null;if(WILD.q&&WILD.q.k!==k)return null;if(!WILD.q)WILD.q={k,g:wldMake(k,H)};const t=performance.now();while(performance.now()-t<3){const r=WILD.q.g.next();if(r.done){WILD.st[k]=r.value;WILD.q=null;const o=Object.keys(WILD.st).filter(q=>q!==k&&!HU.L.some(O=>O.an===q)).sort((a,b)=>WILD.st[a].use-WILD.st[b].use);while(o.length>1)wldFree(o.shift());return r.value;}}return null;}
/* ---- 描く ---- */
function wldDr(v,n,M){gl.uniformMatrix4fv(PM.u.uModel,false,M);gl.bindVertexArray(v.vao);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);}
function wldOne(O,WM){const S=WILD.st[O.an];if(!S||S===1)return;const K=O.K,sc=K.sc||1;if(!HU.sh){const F=[],c=[14,11,9];for(let i=0;i<16;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;F.push(polyFace([[0,0,0],[Math.cos(a),0,Math.sin(a)],[Math.cos(b),0,Math.sin(b)]],c,[0,-1,0]));}HU.sh=fillMesh(mkMesh(),[partOf(F)],{});}
 let s='walk',i=0;if(O.dead){s='die';i=O.fall*(WLDF.die-1);}else if(O.at>0&&S.set.atk){s='atk';i=(1-O.at/K.atk.t)*WLDF.atk;}else if(O.v>.12)i=O.ph*WLDF.walk;else{s='feed';i=O.fd*WLDF.feed;}
 const L=S.set[s],f=L[clamp(Math.floor(i),0,L.length-1)],g=M4.mul(WM,M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-(O.h-(K.sd&&!O.dead?Math.PI/2*(O.sg||1):0))),M4.mul(M4.rz(K.sd?0:O.pt||0),M4.rx(O.dead?.1*O.side*O.fall:0)))));
 const near=Math.hypot(O.x-VEH.x,O.z-VEH.z)<90&&NIGHT<.7;if(!(O.dg>.3))for(const[r,a]of near?[[.75,.2]]:[[1,.2],[.62,.24]])drawMesh(HU.sh,M4.mul(g,M4.mul(M4.tr(0,.03*sc+(r<1?.012:0),0),huSc(O.bl*r,1,O.bw*r))),{alpha:a,noLines:1});
 const M=M4.mul(g,M4.tr(0,-(f.dy+(O.dg||0)*O.H*1.3),0));gl.useProgram(PM.p);gl.uniform1f(PM.u.uAlpha,1);gl.uniform4fv(PM.u.uTint,[0,0,0,0]);gl.uniform4fv(PM.u.uPaint,[0,0,0,0]);gl.uniform1f(PM.u.uPRef,0);gl.uniform1f(PM.u.uDirt,0);gl.uniform1f(PM.u.uPat,0);
 // 近くの生き物は、体の形そのままの影を、光の向きに地面へ倒して描く（先に奥行きだけを描き、いちばん上の1枚だけを塗る。重なりが濃くならない）
 if(near&&!(O.dg>.1)){const l=[0,4,8].map(c=>g[c]*LDC[0]+g[c+1]*LDC[1]+g[c+2]*LDC[2]),y=Math.max(.3,Math.abs(l[1]))*Math.sign(l[1]||1),q=M4.id();q[4]=-l[0]/y;q[5]=.02;q[6]=-l[2]/y;const Q=M4.mul(g,M4.mul(M4.tr(0,.05*sc,0),M4.mul(q,M4.tr(0,-f.dy,0))));gl.uniform4fv(PM.u.uTint,[.05,.035,.03,1]);gl.uniform1f(PM.u.uAlpha,.42*(1-NIGHT));gl.colorMask(false,false,false,false);wldDr(S.B,S.n0,Q);wldDr(f.v,S.n,Q);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.depthFunc(gl.EQUAL);wldDr(S.B,S.n0,Q);wldDr(f.v,S.n,Q);gl.depthFunc(gl.LEQUAL);gl.uniform4fv(PM.u.uTint,[0,0,0,0]);gl.uniform1f(PM.u.uAlpha,1);}
 gl.disable(gl.BLEND);wldDr(S.B,S.n0,M);wldDr(f.v,S.n,M);gl.enable(gl.BLEND);gl.bindVertexArray(null);}
{const h=huOne;huOne=function(O,WM){return O.K.wl?wldOne(O,WM):h(O,WM);};}
/* ---- 群れを出す：いる場所の地形と領域で種類を選ぶ ---- */
for(const k in WLDK){const K=WLDK[k],z=K.sc||1,b=K.base||k,B={sunatsubu:[.12,.15,.2],ashinaga:[.85,1,2.6],kamaashi:[1.1,.75,1.5]}[b].map(v=>v*z),hb=K.hb||0;HUK[k]=Object.assign(K,{wl:1,hl:Math.max(hb,B[0]),hw:Math.max(hb,B[1]),H:Math.max(hb,B[2]),cl:b==='ashinaga'?1.9:b==='kamaashi'?.7*z:.1,low:1,cyc:2*K.A/.56,w:1,B});}
function wldPick(x,z){const q=wldReg(x,z),w=bioW(x,z),L=[];let t=0;for(const k in WLDK){const v=WLDH[k](q,x,z,w)*wldPop(q,k);if(v>.01){L.push([k,v]);t+=v;}}if(!t)return null;let r=Math.random()*Math.max(1,t);for(const[k,v]of L)if((r-=v)<=0)return{k,q};return null;}
{const m0=huMake;huMake=function(k,x,z){const O=m0(k,x,z),K=O.K;if(!K.wl)return O;const j=.88+Math.random()*.24;return Object.assign(O,{fd:Math.random(),at:0,cd:0,dg:0,sg:Math.random()<.5?1:-1,st:18+Math.random()*10,bl:K.B[0]*1.7,bw:K.B[1]*1.7,h:Math.random()*6.28,reg:WILD.reg||wldReg(x,z),jt:j});};}
function wldSpawn(k,q,x,z,num){const K=WLDK[k],R=num||(K.nin&&q[0]==='C'?K.nin:K.num),n=R[0]+((Math.random()*(R[1]-R[0]+1))|0),g=Math.max(3,Math.max(K.B[0],K.B[1])*2.6);HU.L=[];WILD.reg=q;for(let i=0;i<n;i++)for(let t=0;t<6;t++){const a=Math.random()*6.28,d=i?g*(.8+Math.sqrt(i)*(.7+Math.random()*.6)):0,u=x+Math.cos(a)*d,w=z+Math.sin(a)*d;if(i&&(!huOk(u,w)||HU.L.some(o=>Math.hypot(o.x-u,o.z-w)<g*.8)))continue;HU.L.push(huMake(k,u,w));break;}WILD.reg=null;HU.k=k;huPick();return HU.L.length;}
huSpawn=function(){const[fx,fz]=fwdW();for(let i=0;i<14;i++){const a=(Math.random()-.5)*1.5,c=Math.cos(a),s=Math.sin(a),D=WILD.want?WILD.want.d:0,d=D||140+Math.random()*130,x=VEH.x+(fx*c-fz*s)*d,z=VEH.z+(fz*c+fx*s)*d;if(!huOk(x,z))continue;const P=WILD.want&&WILD.want.k?WILD.want:wldPick(x,z);if(!P)continue;
  if(!wldReady(P.k)){WILD.want={k:P.k,q:P.q,t:performance.now()};HU.next=.4;return false;}WILD.want=null;if(!wldSpawn(P.k,P.q,x,z))return false;const K=WLDK[P.k],n=HU.L.length;toast(K.md==='atk'?`⚠ 前の方に、${K.n}${n>1?`の群れ（${n}頭）`:''}がいます。近づくと襲ってきます（約${Math.round(d/10)*10}m）`:`前の方に、${K.n}${n>1?'の群れ':''}がいます（約${Math.round(d/10)*10}m）`);return true;}
 if(WILD.want&&performance.now()-WILD.want.t>15000)WILD.want=null;HU.next=WILD.want?1:12;return false;};
/* ---- 1コマの動き ---- */
function wldBox(O){const me=cbMe(),l=cbToL(cbMeS(),[O.x,0,O.z]),hl=me?me.hl:L/2,hw=me?me.hw:W/2,ex=Math.max(0,Math.abs(l[0])-hl),ez=Math.max(0,Math.abs(l[2])-hw);return{l,d:Math.hypot(ex,ez),hl,hw,me};}
function wldHit(O,q){const K=O.K.atk,me=q.me;if(!me)return;const z=Math.abs(q.l[0])/q.hl>Math.abs(q.l[2])/q.hw?(q.l[0]*me.front>0?'F':'B'):cbSide(q.l[2],me.front),low=Math.random()<.3?'G'+cbSide(q.l[2]||.01,me.front):z,Z=me.zones[low];if(!Z)return;const mm=Math.random()<Z.cov?Z.mm:Z.base,dm=K.d*(K.p>=mm?1:K.p>=mm*.6?.4:.08)*(.8+Math.random()*.4);
 faHurt({[low]:dm/Z.hp});cbLog(`${O.name}の${O.an.startsWith('kamaashi')?'カマ':'ハサミ'}→自分の${ZN[low]} −${Math.max(1,Math.round(dm))}`);const p=[O.x+Math.cos(O.h)*O.hl*1.3,O.y+O.H*.7,O.z+Math.sin(O.h)*O.hl*1.3];CB.fx.push({x:p[0],y:p[1],z:p[2],r:.5,gr:1.6,col:[1,.8,.45],a:1,life:.25,max:.25,add:1});if(performance.now()-(WILD.wt||0)>6000){WILD.wt=performance.now();toast(`${O.name}に襲われています。撃つか、速度を上げて振り切ってください`);}}
function wldStep(O,dt){const K=O.K,dx=O.x-VEH.x,dz=O.z-VEH.z,d=Math.hypot(dx,dz)||1;O.t-=dt;let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;const hurt=s>O.last+.01;O.last=s;
 if(O.dead){O.fall=Math.min(1,O.fall+dt*1.7);O.v*=Math.max(0,1-dt*5);O.left-=dt*GAMESPEED()/60;}
 else{const weak=Math.min(...['F','L','R','B','T'].map(z=>cbZf(O,O.dmg,z)))<.3,mv=Math.abs(VEH.v||0)>.5;
  if(hurt)for(const q of HU.L)if(!q.dead&&Math.hypot(q.x-O.x,q.z-O.z)<70){if(K.md==='atk'){if(q.md!=='flee'){q.md='hunt';q.st=Math.max(q.st,20);}}else if(q.md!=='dig'){q.md='run';q.t=9;}}
  if(K.md==='atk'){if(O.md!=='hunt'&&O.md!=='flee'&&O.md!=='run'&&d<K.see&&O.st>8)O.md='hunt';if(O.md==='hunt'&&weak&&!K.pal)O.md='flee';if(O.md==='hunt'&&(d>K.see*2||O.st<=0)){O.at=0;O.md=O.st<=0?'run':'eat';O.t=6;}/* 疲れたら離れる */}
  else if(K.md==='dig'){if(d<K.see&&mv&&O.md!=='run'&&O.md!=='dig'){O.md='run';O.t=1.5+Math.random()*3;}if(O.md==='run'&&(O.t<=0||d<9)||d<5&&O.md!=='dig'){O.md='dig';for(let i=0;i<4;i++)CB.fx.push({x:O.x+cbRnd(-.2,.2),y:O.y+.1,z:O.z+cbRnd(-.2,.2),r:.15,gr:.7,col:[.8,.68,.48],a:.6,life:.9,max:.9,vy:.7});}}
  else if(d<K.see&&O.md!=='run'&&mv){O.md='run';O.t=7;}
  let tv=0;
  if(O.md==='dig'){O.dg=Math.min(1,O.dg+dt*1.5);if(O.dg>=1)O.gone=1;}
  else if(O.md==='run'||O.md==='flee'){tv=K.run*O.wind;O.wind=Math.max(.55,O.wind-dt*.03);O.th=Math.atan2(dz,dx)+Math.sin(ANIMT*.7+O.side*2+O.jt*9)*.5;if(O.md==='run'&&O.t<=0){if(d>K.see*1.7){O.md='eat';O.t=3;}else O.t=2;}}
  else if(O.md==='hunt'){const q=wldBox(O),A=K.atk;O.st-=dt;O.th=Math.atan2(-dz,-dx);const near=q.d<A.r+O.hl;if(!near){tv=K.run;const e=HU.L.indexOf(O),k=clamp((d-12)/30,0,1);O.th+=(e%2?1:-1)*Math.ceil(e/2)*.45*k;}O.cd-=dt;
   if(O.at>0){const b=O.at;O.at-=dt;tv=0;if(b>A.t*.42&&O.at<=A.t*.42&&q.d<A.r+O.hl+1){wldHit(O,q);}if(O.at<=0){O.at=0;O.cd=.5+Math.random()*.9;}}else if(near&&O.cd<=0&&Math.abs(cbWrap(O.th-O.h))<.7)O.at=A.t;}
  else{O.wind=Math.min(1,O.wind+dt*.05);O.st=Math.min(28,O.st+dt*.3);if(O.t<=0){O.md=O.md==='eat'?'walk':'eat';O.t=O.md==='eat'?5+Math.random()*7:3+Math.random()*5;if(O.md==='walk')O.th=(K.md==='run'?HU.dir=HU.dir==null?Math.random()*6.28:HU.dir:O.h)+cbRnd(-.8,.8);}tv=O.md==='walk'?K.walk:0;}
  if(O.at<=0)O.at=0;tv*=O.jt;if(cbSpeedMul(O,O.dmg)<=0)tv=0;
  if(tv>0){for(const a of[0,.7,-.7,1.4,-1.4,2.2,-2.2]){const h=O.th+a*O.side,g=O.md==='hunt'?5:14,x=O.x+Math.cos(h)*g,z=O.z+Math.sin(h)*g;if((huOk(x,z)||O.md==='hunt'&&!chkWater(x,z))&&Math.abs(groundH(x,z)-O.y)<g*.7){O.th=h;break;}if(a===-2.2)tv*=.2;}
   for(const q of HU.L)if(q!==O&&!q.dead){const u=O.x-q.x,w=O.z-q.z,e=Math.hypot(u,w)||1,r=(O.hw+q.hw)*1.5;if(e<r){O.x+=u/e*(r-e)*Math.min(1,dt*3);O.z+=w/e*(r-e)*Math.min(1,dt*3);}}}
  const tr=O.md==='hunt'||O.md==='run'?3.4:1.4;O.h=cbWrap(O.h+clamp(cbWrap(O.th-O.h),-tr*dt,tr*dt));O.v+=clamp(tv-O.v,-16*dt,9*dt);O.fd=(O.fd+dt/(K.pal?5:3.2))%1;}
 O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;O.ph=(O.ph+Math.min(O.v/K.cyc,K.rate)*dt)%1;
 if(!O.dead&&O.md!=='dig'){const q=wldBox(O),m=O.hl*.9+.3;if(q.d<m){const n=q.d>.01?1:0,e=(m-q.d)*Math.min(1,dt*10);O.x+=dx/d*e*(n?1:2);O.z+=dz/d*e*(n?1:2);}}
 const e=O.hl*.9,c=Math.cos(O.h),n=Math.sin(O.h),k=Math.min(1,dt*7);O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*10);O.pt+=(Math.atan((groundH(O.x+c*e,O.z+n*e)-groundH(O.x-c*e,O.z-n*e))/(2*e))-O.pt)*k;
 if(O.v>5&&Math.random()<dt*6)CB.fx.push({x:O.x-c*O.hl,y:O.y+.15,z:O.z-n*O.hl,r:.25*(K.sc||1),gr:1,col:[.74,.62,.46],a:.3,life:.8,max:.8,vy:.4});
 if(!O.dead&&!O.gone&&cbWreck(O,O.dmg)){O.dead=true;O.at=0;O.left=HUR.keep;O.q=1-.5*clamp(O.boom/Math.max(1,O.all),0,1);wldPop(O.reg,O.an,1);cbLog(`${O.name}を倒しました`);toast(`${O.name}を倒しました。そばで止まると、残骸から回収できます`);huPick();}}
{const h=huStep;huStep=function(O,dt){return O.K.wl?wldStep(O,dt):h(O,dt);};const s=cbStep;cbStep=function(dt){if(HU.L.some(O=>O.gone)){HU.L=HU.L.filter(O=>!O.gone);if(CB.opp&&CB.opp.gone)huPick();}return s(dt);};}
Object.assign(HUR,{day:14,gap:[35,80]}); // 生き物がいる土地では、1日に14群れまで（作者が決めた生息地で、見かけるようにする。数が減るのは領域ごとの wldPop）
// 重さを測る・試すとき用：wldTest('kamaashi',3,30) で目の前に出す
function wldTest(k,n,d){WILD.D[k]||wldLoad(k);if(!wldReady(k))return false;const[fx,fz]=fwdW();return wldSpawn(k,wldReg(VEH.x,VEH.z),VEH.x+fx*(d||30),VEH.z+fz*(d||30),[n||1,n||1]);}
