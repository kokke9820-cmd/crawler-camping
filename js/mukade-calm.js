'use strict';
/* ==== 巨大ムカデを鎮める・脱皮殻（作者が案を了承 2026-12-28） ====
   ・4つの大きな遺跡（アルコ・セレス・ヴェガ・輸送船）で5tずつ掘ると、信号の記録が1つずつ見つかる。前に掘った分も数える
   ・4つそろうと、ドレンの学者セナが読み解く。信号そのものは、別の重要な物として手に入れる（作者の決定 2026-12-28。入手の方法は作者が設定する。それまでは手に入らない）。持っていれば（mkMem().tx）、音がしている間か、追われている間に「信号を送る」と、ムカデは止まって頭を下げ、地面へもどる。その種類は、そのあとずっと襲わない
   ・脱皮殻：山の上と中心のふちに、ときどき1つずつ落ちている。人が降りて、1つの殻から3tまで切り出せる。売れるのは5つの街だけ（値段は js/price.js の slough）
   覚える物：JOBST.mk＝{r 見つけた記録, s 音を聞いた, tx 信号を持っている, ok 鎮めた種類}、ECO.sh[種類]＝{x,z,h 場所と向き, d 落ちた日, g 切り出した量, s 見つけた} か {n 次に落ちる日} */
const MKC={ruin:['アルコ','セレス','ヴェガ','輸送船'],dig:5,max:3,stay:8,gap:{beni:[25,40],yoi:[3,7]}/* なくなってから次が落ちるまでの日数。ベニオニの殻は貴重にする（作者の指示 2026-12-30） */,first:{beni:[10,25],yoi:[0,0]}/* 新しい旅で、最初の1つが落ちるまで */,seg:6,sink:-15,see:1300,far:2600,r:22,towns:['ドレン交易所','鉄塔市ヴァラ','ガルナ','タリアリ','ルーメ']};
const mkMem=()=>JOBST.mk||(JOBST.mk={r:{},ok:{}}),mkOk=k=>!!(JOBST.mk&&JOBST.mk.ok[k]),mkRn=()=>MKC.ruin.filter(n=>mkMem().r[n]).length;
/* ---- 遺跡の記録 ---- */
function mkRec(say){const M=mkMem(),N=[];for(const n of MKC.ruin){if(M.r[n])continue;const s=MAP.ruins.find(r=>r.name.includes(n));if(s&&(JOBST.story.dig[s.id]||0)>=MKC.dig){M.r[n]=1;N.push(n);}}
 if(!N.length)return;saveJobs();if(!say)return;const c=mkRn();setTimeout(()=>toast(`${N.join('・')}で、古い信号の記録を見つけました（${c}/4）。${c<4?'同じ物が、ほかの大きな遺跡にもありそうです':'4つそろいました。ドレン交易所の学者セナに見せましょう'}`),JOBST.story.ch>0?3800:0);/* 物語の記録片の知らせと重ならないように */}
{const d=storyDig;storyDig=function(){const r=d.apply(this,arguments);mkRec(1);return r;};}
/* ---- 学者セナ（ドレンの「依頼」のページ） ---- */
// 学者セナは、高齢の男性（作者の設定 2026-12-28）
const MKSN={
 ask:'「山の上と、荒野の真ん中で、ギギギという音を聞いた者がおる。あれの正体は、体の長さが600mもあるムカデだ。撃っても倒せん。\nだがな、大昔の人々は、あれに襲われずに暮らしていたらしい。大きな遺跡には、そのころ使われた信号の記録が残っているはずだ。4つ全部そろえば、何か分かるかもしれん」',
 got:'「4つともそろえたのか！ ……ふむ。ここにあるのは、信号の送り方の記録だな。肝心の信号そのものは、どこにも入っておらん。\nよほど大事な物だったんだろう。別の所に、しまわれているのかもしれん」',
 tx:'「信号の具合はどうだね」',
 end:'「2匹とも応えたか。頭を下げた、だと……。長生きはしてみるものだな」'};
{const j=renderJobs;renderJobs=function(body,foot,c){j.apply(this,arguments);if(c.name!=='ドレン交易所')return;mkRec(0);const M=mkMem(),n=mkRn(),B=(t,x)=>`<div id="mkSena" style="border:1px solid rgba(240,162,74,.5);border-radius:10px;padding:8px 10px;margin-bottom:10px;background:rgba(240,162,74,.08)"><div style="color:var(--ac);font-weight:700">📖 街の話：ギギギと鳴く音（学者セナ）</div><div class="note" style="color:var(--tx);white-space:pre-wrap;margin:4px 0">${t}</div>${x}</div>`;
  const h=M.tx?mkOk('beni')&&mkOk('yoi')?B(MKSN.end,''):B(MKSN.tx,`<div class="note">目的：音が聞こえたら、画面の上の「信号を送る」を押す（山の上：${mkOk('beni')?'済み':'まだ'}　中心部：${mkOk('yoi')?'済み':'まだ'}）</div>`)
   :n>=4?B(MKSN.got,'')
   :B(MKSN.ask,`<div class="note">目的：4つの大きな遺跡で、信号の記録を見つける（それぞれ${MKC.dig}t以上掘る）<br>${MKC.ruin.map(r=>{const s=MAP.ruins.find(q=>q.name.includes(r));return M.r[r]?`${r}：見つけた`:`${r}：${Math.floor(s&&JOBST.story.dig[s.id]||0)}t`;}).join('　')}</div>`);
  const at=[...body.children].find(e=>e.textContent.startsWith('👂'));if(at)at.insertAdjacentHTML('beforebegin',h);else body.insertAdjacentHTML('beforeend',h);};}
/* ---- 信号を送る ---- */
const mkFoe=()=>!TC.on&&!AR.on&&DRIVE.on?MKG.A&&!MKG.A.calm&&MKG.A.st!=='leave'?MKG.A.an:MKG.w&&!MKG.w.sig&&MKG.w.n?MKG.w.k:null:null;
function mkSend(){const k=mkFoe(),M=mkMem();if(!k||!M.tx)return;M.ok[k]=1;saveJobs();mkSigSnd();if(CB.fire)cbFire(false);const O=MKG.A;if(O){O.calm=1;if(MKG.hold)mkDrop(O,0);if(O.st!=='rise'){O.st='greet';O.t=0;O.gb=0;}}else MKG.w.sig=1;toast('信号を送りました……');}
// 低い2つの音に、澄んだ音の列が重なる
function mkSigSnd(){try{const N=SND.N;if(!SND.on||!N||N.ac.state!=='running')return;const b=MKG.sb||(MKG.sb=sndBuf(N.ac,sndArr(4.4,(d,n)=>{for(const[t,f]of[[0,110],[1.4,82.4],[2.8,110]])for(const m of[1,2,3])sndRing(d,n,t,f*m,.5/m,.42);[659,988,784,1175,659,988,880,1319,1175,988].forEach((f,i)=>{sndRing(d,n,.15+i*.3,f,.34,.16);sndRing(d,n,.15+i*.3,f*2.01,.1,.09);sndRing(d,n,.4+i*.3,f,.09,.16);});})));sndHit(b,N.eng,.8,1);}catch(e){}}
{const h0=siteHud;siteHud=function(){let h=h0();const k=mkFoe();if(!k||!mkMem().tx||mkOk(k))return h;return h+(h?'<br>':'')+'<button data-mksig="1" style="pointer-events:auto;min-height:44px;padding:4px 18px;margin:4px 4px 0 0;font-size:16px;font-weight:700">信号を送る</button>';};}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-mksig]');if(!b)return;e.preventDefault();e.stopPropagation();mkSend();},true);
/* 応える動き（mkStep から）：近づいて止まり、高く立ち上がり、頭をゆっくり下げる。[速さ, 曲がる量, 頭の高さ, 口, 頭の傾き] */
function mkGreet(O,dt,d,br,run){const t=O.t;if(!O.gb){if(d<=120||t>16){O.gb=1;O.t=0;mkRasp(O.an,.35,.72);}return[d>190?run*1.8:d>120?run*.9:0,br,12,.1,0];}
 if(t<4)return[0,br,MKV.up+8,.12,.1];if(t<10){if(!O.gs2){O.gs2=1;toast(`${O.name}が、頭を下げています`);}return[0,0,6,0,.62];}if(t<13)return[0,0,22,0,.15];
 O.st='leave';O.t=0;toast(`${O.name}は、静かに地面の中へもどっていきます。もう、襲ってくることはありません`);return[run*.6,0,6,0,0];}
/* ---- 脱皮殻 ---- */
const SHD={P:null,V:{},e:null,t:0},shSt=()=>(ECO=ECO||{v:1}).sh||(ECO.sh={});
// 落ちる場所：ベニオニは山の最上部（襲われる範囲の中。危険をおかして登った人が取れる）、ヨイオニは襲われる範囲のすぐ外。道・街・遺跡・基地から離れた、平らな所
// そばに車両を停められるか：まわり45mの8方向のうち、坂がゆるく岩のない所が2つ以上
const shPark=(x,z)=>{let n=0;for(let q=0;q<8;q++){const X=x+Math.cos(q*.785)*45,Z=z+Math.sin(q*.785)*45;if(Math.hypot(groundH(X+6,Z)-groundH(X-6,Z),groundH(X,Z+6)-groundH(X,Z-6))/12<.25&&!hitRock(X,Z,0))n++;}return n>1;};
function shSpot(k){for(let i=0;i<(k==='beni'?400:90);i++){const a=Math.random()*6.283,c=Math.cos(a),s=Math.sin(a),r=k==='yoi'?5580+Math.random()*230:mtTop(CRT.cx+c*22000,CRT.cz+s*22000)[0]-Math.random()*500,x=CRT.cx+c*r,z=CRT.cz+s*r,h=a+Math.PI/2+cbRnd(-.35,.35);
  if(Math.hypot(x-VEH.x,z-VEH.z)<700||(k==='yoi')===(mkZone(k,x,z)===2)||talPass(x,z)||roadDist(x,z)<160||trailDist(x,z)<120||MAP.cities.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+700)||MAP.ruins.some(q=>Math.hypot(q.x-x,q.z-z)<(q.r||200)+400)||BA.L.some(b=>Math.hypot(b.x-x,b.z-z)<400)||obstNear(x,z,60).length)continue;
  const g=groundH(x,z);let ok=true;for(const[u,v]of[[0,0],[45,0],[-45,0],[0,34],[0,-34],[60,20],[-60,-20]]){const X=x+Math.cos(h)*u-Math.sin(h)*v,Z=z+Math.sin(h)*u+Math.cos(h)*v;if(!huOk(X,Z)||Math.abs(groundH(X,Z)-g)>(k==='beni'?10:13)){ok=false;break;}}if(ok&&(k!=='beni'||shPark(x,z)))return{x:Math.round(x),z:Math.round(z),h:Math.round(h*100)/100,d:dayNow()};}return null;}
function shDay(){const S=shSt(),t=dayNow();let c=0;for(const k in MKD){const q=S[k]||(S[k]={n:t+cbRnd(...MKC.first[k])});if(q.n!=null){if(q.n-t>MKC.gap[k][1]+5)q.n=t+MKC.gap[k][0];/* 開き直して日付が戻ったとき */if(t>=q.n){const p=shSpot(k);if(p){S[k]=p;c=1;}}}else{if(t<q.d)q.d=t;if(t-q.d>MKC.stay&&Math.hypot(q.x-VEH.x,q.z-VEH.z)>MKC.far){S[k]={n:t+cbRnd(...MKC.gap[k])};c=1;delete SHD.V[k];}}}if(c)ecSave();}
// 背骨の節点。地形に沿わせ、半分ほど砂に沈める。少し曲げる
function shedG(k){const q=shSt()[k];if(!q||q.n!=null)return null;const V=SHD.V[k];if(V&&V.x===q.x&&V.z===q.z)return V;const D=MKD[k],p=D.p,N=MKC.seg,G=[];let x=q.x,z=q.z,h=q.h;for(let i=0;i<N/2;i++){x-=Math.cos(h)*p;z-=Math.sin(h)*p;}
 for(let i=0;i<=N+1;i++){const g=(groundH(x,z)*2+groundH(x+Math.cos(h)*p,z+Math.sin(h)*p)+groundH(x-Math.cos(h)*p,z-Math.sin(h)*p))/4;G.push({x,z,g,h});h+=.07;x+=Math.cos(h)*p;z+=Math.sin(h)*p;}
 G.forEach((n,i)=>{const a=G[Math.max(0,i-1)],b=G[Math.min(N+1,i+1)],T=norm([b.x-a.x,b.g-a.g,b.z-a.z]);const S=norm([T[2],0,-T[0]]),U=norm([T[1]*S[2]-T[2]*S[1],T[2]*S[0]-T[0]*S[2],T[0]*S[1]-T[1]*S[0]]);n.T=T;n.U=U[1]<0?U.map(v=>-v):U;n.p=[n.x,n.g+D.H0+MKC.sink,n.z];});
 return SHD.V[k]={x:q.x,z:q.z,G,k};}
const shedOn=()=>DRIVE.on&&!TC.on&&!AR.on&&!CB.on;
// 背中の割れた、色の抜けた殻。中が見える
const FS_SHED=FS_MK.replace('out vec4 o;','out vec4 o;uniform float uEnd;uniform vec4 uCam;').replace('float l=(a.r+a.g+a.b)/3.;','{float w=4.2+1.5*sin(vLoc.z*.19)+.9*sin(vLoc.z*.71+1.)+.5*sin(vLoc.z*2.3),e=min(vLoc.z,uEnd-vLoc.z)+2.2*sin(vLoc.x*.31)+1.4*sin(vLoc.y*.6+vLoc.x*.9);if(vLoc.y>2.&&abs(vLoc.x+2.*sin(vLoc.z*.06))<w||e<3.)discard;/* 視点と車両の間にある所は描かない */vec3 q=vWorld-uEye;float pj=dot(q,uCam.xyz);if(pj<uCam.w&&length(q-uCam.xyz*pj)<max(pj,0.)*.45+4.)discard;}if(!gl_FrontFacing)ao*=.62;gl*=.35;float l=(a.r+a.g+a.b)/3.;a=mix(vec3(.66,.57,.44),vec3(.82,.74,.60),clamp(l*1.7,0.,1.))*(.62+.62*l);');
function shProg(){if(SHD.P)return SHD.P;if(!SHD.pre){SHD.pre=1;glPre(VS_MK,FS_SHED);}const p=GLPRE.get(humVs(VS_MK,FS_SHED)+FS_SHED);if(p&&glWait(p))return null;SHD.P=mkProg(VS_MK,FS_SHED);ldSmp(SHD.P);gl.useProgram(PM.p);return SHD.P;}
function shDraw(sky){SHD.tri=0;if(!shedOn()||!ECO||!ECO.sh)return;for(const k in MKD){const q=ECO.sh[k];if(!q||q.n!=null)continue;const d0=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d0>MKC.far)continue;const P=shProg(),R=mkReady(k),W=shedG(k);if(!P||!R||!W)continue;const D=MKD[k],p=D.p,u=P.u,N=MKC.seg;
  gl.useProgram(P.p);setCommon1(P,sky);gl.uniform3fv(u.uLight,sky.light);gl.uniform1f(u.uFogOn,CURFOG);if(LAND.M)ldUni(P,2);else gl.uniform1f(u.uLand,0);gl.uniform1f(u.uSat,.7);gl.uniform1f(u.uBr,D.br);gl.uniform1f(u.uDet,LAND.n1&&LAND.M?1:0);gl.uniform1f(u.uTm,0);gl.uniform1f(u.uMo,0);gl.uniform1f(u.uEnd,N*p);{const t=[cam.tx-eye[0],cam.ty-eye[1],cam.tz-eye[2]],m=Math.hypot(...t)||1;let on=0;for(let i=0;i<=N&&!on;i++){const c=ldRot([W.G[i].p[0]-VEH.x,W.G[i].p[1]-VEH.y,W.G[i].p[2]-VEH.z]),v=c.map((a,j)=>a-eye[j]),s=clamp((v[0]*t[0]+v[1]*t[1]+v[2]*t[2])/(m*m),0,.9);if(Math.hypot(...v.map((a,j)=>a-t[j]*s))<MKC.r+3)on=1;}/* 視点から車両までの線が、殻にかかるときだけ */gl.uniform4f(u.uCam,t[0]/m,t[1]/m,t[2]/m,on?m:-1e9);}gl.uniform4fv(u['uLg[0]'],new Float32Array(8));gl.vertexAttrib3f(4,0,0,0);
  const V=W.G.map(n=>({p:ldRot([n.p[0]-VEH.x,n.p[1]-VEH.y,n.p[2]-VEH.z]),T:ldRot(n.T),U:ldRot(n.U)})),A=new Float32Array(48),B=new Float32Array(48),C=new Float32Array(48);gl.disable(gl.BLEND);
  for(let i=0;i<N;i++){const c=V[i].p,d=Math.hypot(c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]),w=VPm[3]*c[0]+VPm[7]*c[1]+VPm[11]*c[2]+VPm[15];if(w<-70)continue;const i0=Math.max(0,i-1);for(let j=0;j<4;j++){const n=V[Math.min(N+1,i0+j)];A.set(n.p,j*4);A[j*4+3]=1;B.set(n.T,j*4);B[j*4+3]=1;C.set(n.U,j*4);}gl.uniform4fv(u['uNP[0]'],A);gl.uniform4fv(u['uNT[0]'],B);gl.uniform4fv(u['uNU[0]'],C);gl.uniform1i(u.uNn,4);gl.uniform4f(u.uA,i*p,i0*p,p,0);
   const g=R.P['s'+i%3][LITEH.ms>34||d>200?2:d<70?0:1];gl.uniform1f(u.uR,g.R);gl.uniform1f(u.uMr,0);gl.bindVertexArray(g.va);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0);SHD.tri+=g.n/3;PERF.cnt&&PERF.cnt(g.n/3);}
  gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}}
{const h=huDraw;huDraw=function(sky){shDraw(sky);return h(sky);};}
// ぶつかる所：節ごとの丸。小さい地図にも出る
const shHit=()=>{const L=[];if(shedOn()&&ECO&&ECO.sh)for(const k in MKD){const q=ECO.sh[k];if(q&&q.n==null&&Math.hypot(q.x-VEH.x,q.z-VEH.z)<900)L.push(shedG(k));}return L;};
{const o=obstNear;obstNear=function(x,z,r){const out=o(x,z,r);for(const W of shHit())if(shEdge(W)[2]>MKC.r-3/* 中に入ってしまったときは、出られるように */)for(let i=0;i<=MKC.seg;i++){const n=W.G[i];if(Math.abs(n.x-x)<r+MKC.r&&Math.abs(n.z-z)<r+MKC.r)out.push({x:n.x,z:n.z,r:MKC.r,m:'脱皮殻'});}return out;};}
/* 切り出し：獲物の残骸と同じ「回収」の仕組みに、殻のふちの1点を残骸として渡す */
{const K={n:'脱皮殻',shed:1,wl:1,md:'gd',see:0,A:1,walk:0,run:1,num:[1,1],cap:1,rate:0,hp:1e6,mm:0,meat:0,kara:0,rare:0,hl:1,hw:1,H:2,cl:1,low:1,cyc:1,w:0,B:[1,1,1],lost:1e9,far:0,loot:O=>[['slough',Math.max(0,MKC.max-(O.sq.g||0)-((O.got||{}).slough||0))]].filter(q=>q[1]>=.0005)};Object.defineProperty(HUK,'shed',{value:K,enumerable:false});
 const h=huStep;huStep=function(O,dt){return O.K.shed?0:h(O,dt);};const o=huOne;huOne=function(O,WM){return O.K.shed?0:o(O,WM);};}
function shEdge(W){let b=null,m=1e9;for(let i=0;i<=MKC.seg;i++){const n=W.G[i],d=Math.hypot(n.x-VEH.x,n.z-VEH.z);if(d<m){m=d;b=n;}}const k=(MKC.r+1.2)/(m||1);return[b.x+(VEH.x-b.x)*k,b.z+(VEH.z-b.z)*k,m];}
function shTick(dt){const e=SHD.e;if(e&&e.got&&e.got.slough){e.sq.g=(e.sq.g||0)+e.got.slough;e.got=null;ecSave();if(MKC.max-e.sq.g<.0005)toast(`脱皮殻から、切り出せる所を全部切り出しました（${MKC.max}t）。${MKC.towns.map(n=>n.replace(/^鉄塔市|交易所$/,'')).join('・')}で売れます`);}
 if((SHD.t-=dt)>0)return;SHD.t=.4;if(!shedOn()||!huWild()){return;}shDay();let near=null;for(const W of shHit()){const q=shSt()[W.k],s=shEdge(W);if(s[2]<400&&(!near||s[2]<near.s[2]))near={W,q,s};}
 for(const k in MKD){const q=shSt()[k];if(q&&q.n==null){const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d<MKC.far)mkReady(k);if(!q.s&&d<MKC.see){q.s=1;ecSave();toast(`${dmDir(q).replace(' ','')} の所に、大きな抜け殻が見えます`);}}}
 if(near&&(near.q.g||0)<MKC.max-.0005){let O=SHD.e;if(!O||O.sq!==near.q){if(O)HU.L=HU.L.filter(q=>q!==O);O=SHD.e=huMake('shed',near.s[0],near.s[1]);Object.assign(O,{dead:true,sq:near.q,q:1,left:1e9,name:'脱皮殻'});}
  if(HU.L.indexOf(O)<0)HU.L.push(O);if(!(SUJ&&SUJ.O===O)){O.x=near.s[0];O.z=near.s[1];O.y=groundH(O.x,O.z);}}
 else if(SHD.e){const O=SHD.e;HU.L=HU.L.filter(q=>q!==O);SHD.e=null;}}
/* ---- 殻のまわりの生き物 ---- ベニオニの殻には、殻の鉱物を食べる物と、それをねらう捕食者が集まる（作者の指示 2026-12-30）
   殻から near(m) 以内に車両が来ると、草食の群れが殻に着いていて、少したつと捕食者が来る。群れがいなくなっても、少したつと次が来る。
   倒した分は数が減り、1日に5%ずつ戻る（ほかの荒野と同じ wldPop） */
const SHL={t:0,rest:0,k:null,f:null,near:480,gap:[45,80],foe:[18,45],num:{kana:[7,11],tsuchi:[12,18]},prey:{kana:3,tsuchi:2},eat:{kana:{mure:3,hari:2,oobasami:2},tsuchi:{mure:1}}};
const shRnd=W=>{let t=0;for(const k in W)t+=W[k];if(!(t>0))return null;let r=Math.random()*t;for(const k in W)if((r-=W[k])<=0)return k;return null;};
// 殻の胴のいちばん近い所：[その向き, 殻の表面までの距離]
function shSkin(O){const W=O.sh&&SHD.V.beni;if(!W||W.x!==O.sh.x||W.z!==O.sh.z)return null;let m=1e9,b=null;for(const n of W.G){const d=Math.hypot(n.x-O.x,n.z-O.z);if(d<m){m=d;b=n;}}return[Math.atan2(b.z-O.z,b.x-O.x),m-MKC.r-(O.hl||1),b,m];}
function shPull(O){const s=shSkin(O);if(!s||s[3]>420)return null;return s[1]>1.5?[s[0]+(O.jt?(O.jt-1)*1.5:0),O.K.walk*(s[1]>12?3:1.4)]:[s[0],0];}
// (x,z) へ行く向き。間に殻があれば、近い方の端を回る
function shAround(O,x,z){const W=SHD.V.beni,to=Math.atan2(z-O.z,x-O.x);if(!W||!W.G||Math.hypot(W.x-O.x,W.z-O.z)>220)return to;const G=W.G,a=G[0],b=G[G.length-1],cx=(a.x+b.x)/2,cz=(a.z+b.z)/2,L=Math.hypot(b.x-a.x,b.z-a.z)/2||1,ux=(b.x-a.x)/L/2,uz=(b.z-a.z)/L/2,r=MKC.r+O.hl*.6,E=L+r,
 lo=(X,Z)=>[(X-cx)*ux+(Z-cz)*uz,(Z-cz)*ux-(X-cx)*uz],p=lo(O.x,O.z),q=lo(x,z);let hit=0;for(let i=1;i<12;i++){const t=i/12;if(Math.abs(p[0]+(q[0]-p[0])*t)<E-1&&Math.abs(p[1]+(q[1]-p[1])*t)<r-1){hit=1;break;}}if(!hit)return to;
 let w;if(Math.abs(p[0])<E)w=[(p[0]+q[0]>0?1:-1)*(E+4),(p[1]>0?1:-1)*(r+2)];else w=[(p[0]>0?1:-1)*(E+4),(q[1]>0?1:-1)*(r+2)];
 return Math.atan2(cz+w[0]*uz+w[1]*ux-O.z,cx+w[0]*ux-w[1]*uz-O.x);}
function shLife(dt){const q=ECO&&ECO.sh&&ECO.sh.beni;if(!q||q.n!=null||!shedOn()||!huWild()||HU.tc||SITE.cur){SHL.f=null;return;}
 // 殻の中へは入れない
 for(const O of HU.L)if(!O.dead&&!O.K.gi&&!O.K.shed&&Math.hypot(O.x-q.x,O.z-q.z)<75){const s=shSkin({x:O.x,z:O.z,hl:O.hl*.6,sh:q});if(s&&s[1]<0){const e=Math.min(-s[1],dt*30);O.x-=Math.cos(s[0])*e;O.z-=Math.sin(s[0])*e;if(O.v>2){/* 走って当たったら、殻に沿って流れる */const g=Math.sin(O.h-s[0])>=0?1:-1;O.x-=Math.sin(s[0])*g*O.v*dt*.7;O.z+=Math.cos(s[0])*g*O.v*dt*.7;}}}
 if((SHL.t-=dt)>0)return;SHL.t=.5;const d=Math.hypot(q.x-VEH.x,q.z-VEH.z);if(d>SHL.near||MKG.A||JOBST.active.some(j=>j.tut)||!SHD.V.beni)return;
 const L=HU.L.filter(O=>!O.dead&&!O.K.gi&&!O.K.shed),P=L.filter(O=>O.sh===q),reg=wldReg(q.x,q.z);
 if(!P.length){SHL.f=null;if((SHL.rest-=.5)>0||L.length>4)return;
  if(!SHL.k){const W={};for(const k in SHL.prey)W[k]=SHL.prey[k]*wldPop(reg,k);SHL.k=shRnd(W);if(!SHL.k)return;}
  const k=SHL.k;if(!wldReady(k))return;const S=HU.L,G=SHD.V.beni.G,k0=HU.k;
  for(let i=0;i<14;i++){const n=G[1+Math.random()*(G.length-2)|0],a=n.h+(Math.random()<.5?1:-1)*Math.PI/2+cbRnd(-.5,.5),r=MKC.r+9+Math.random()*8,x=n.x+Math.cos(a)*r,z=n.z+Math.sin(a)*r;if(!huOk(x,z)||i<9&&Math.hypot(x-VEH.x,z-VEH.z)<45)continue;
   wldSpawn(k,reg,x,z,SHL.num[k]);const N=HU.L.filter(O=>!O.K.gi&&S.indexOf(O)<0);for(const O of N){O.sh=q;O.md='eat';O.t=9;}HU.L=S.concat(N);HU.k=k0;DGE.on=false;WILD.hx=null;SHL.k=null;SHL.rest=cbRnd(...SHL.gap);
   const W={};for(const f in SHL.eat[k])W[f]=SHL.eat[k][f]*wldPop(reg,f);SHL.f={k:shRnd(W),t:cbRnd(...SHL.foe)};huPick();toast(`脱皮殻に、${WLDK[k].n}の群れが集まって、殻を食べています`);return;}
  return;}
 const F=SHL.f;if(!F||!F.k||(F.t-=.5)>0||!wldReady(F.k))return;const M=P[0],K=WLDK[F.k],a0=Math.atan2(M.z-VEH.z,M.x-VEH.x);
 for(let i=0;i<12;i++){const a=a0+cbRnd(-1.6,1.6),x=M.x+Math.cos(a)*92,z=M.z+Math.sin(a)*92,s=shSkin({x,z,hl:6,sh:q});if(!huOk(x,z)||s&&s[1]<8||Math.hypot(x-VEH.x,z-VEH.z)<60)continue;
  const n=F.k==='mure'?3+(Math.random()*3|0):1;WILD.reg=reg;for(let j=0;j<n;j++){const u=x+(j?cbRnd(-6,6):0),w=z+(j?cbRnd(-6,6):0),O=K.bug?dgMk(F.k,u,w,.9+Math.random()*.2):huMake(F.k,u,w);O.h=a+Math.PI;if(K.bug)O.md='prey';O.lk=.2*j;HU.L.push(O);}WILD.reg=null;SHL.f=null;huPick();toast(`${K.n}が、脱皮殻に集まった${WLDK[M.an].n}をねらっています`);return;}}
{const s=cbStep;cbStep=function(dt){shTick(dt);shLife(dt);return s(dt);};}
/* ---- 噂と旅の手帳 ---- */
{const r=rumorFor;rumorFor=function(c){const k=c.name+':'+Math.floor(dayNow()),old=JOBST.rum[k];if(old)return old;const t=r(c),D=Math.floor(dayNow()),H=rng((D*4337+(c.x|0)+19)%2147483646+1);H();
  if(MKC.towns.includes(c.name)){shDay();const L=Object.keys(MKD).filter(q=>{const s=shSt()[q];return s&&s.n==null&&!s.s;});if(L.length&&H()<.6){const q=L[H()*L.length|0],s=shSt()[q],d=Math.hypot(s.x-c.x,s.z-c.z);return JOBST.rum[k]={sh:q,text:`「ここから${DIRN(s.x-c.x,s.z-c.z)}へ${Math.round(d/1000)}kmほどの${q==='beni'?'山の上':'荒野の真ん中の近く'}に、家より大きな虫の抜け殻が落ちてるそうだ。かけらでも、いい値で買うよ」`};}}
  if(!mkMem().tx&&H()<.15)return JOBST.rum[k]={text:'「山の上でギギギって音がしたら、すぐ下りな。ドレンの学者セナが、あの音のことを調べてるらしい」'};return t;};
 const h=hearRumor;hearRumor=function(c){const t=rumorFor(c),r=h(c);if(t.sh){const s=shSt()[t.sh];if(s&&s.n==null){s.s=1;ecSave();}}return r;};}
function mkNote(){const R=[],M=JOBST.mk;if(ECO&&ECO.sh)for(const k in MKD){const q=ECO.sh[k];if(q&&q.n==null&&q.s&&(q.g||0)<MKC.max-.0005)R.push({k:'sh'+k,n:'脱皮殻',v:k==='beni'?'山の上':'中心のふち',s:[['方角と距離',dmDir(q)],['切り出せる量',huKg(MKC.max-(q.g||0))]]});}
 if(M&&!(mkOk('beni')&&mkOk('yoi'))&&(M.s||mkRn()))R.push({k:'mk',n:M.tx?'鎮める信号':'信号の記録',v:M.tx?'持っている':mkRn()+' ／ 4',s:M.tx?[['山の上',mkOk('beni')?'鎮めた':'まだ'],['中心部',mkOk('yoi')?'鎮めた':'まだ']]:MKC.ruin.map(n=>[n,M.r[n]?'見つけた':'まだ']).concat(mkRn()>3?[['次は','ドレンの学者セナ']]:[])});return R;}
// 横向きのスマホでは、札が移動の扇に重ならないよう、右へ寄せる
{const st=document.createElement('style');st.textContent='body.short:not(.tst) #hudCards:has([data-mksig]){left:calc(228px + env(safe-area-inset-left));right:auto;transform:none;max-width:calc(100vw - 350px)}';document.head.appendChild(st);}
