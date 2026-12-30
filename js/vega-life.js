'use strict';
/* ==== 中心と、その次の層にすむ生き物3種類 ==== 作者の指示 2026-12-30「特殊な生息動物をデザインします」「３つ入れます」（三面図のA・B・C。名前は仮）、
   「クダバナは遺跡の壁面に取り付く生態として、ランダムに中心と次の層の遺跡や廃墟の壁に付くようにする。同様にロバミ、ホネアシも中心とその次の層でうろつきます。ホネアシは大きな群れになります」
   ・3種類とも、ふだんは光らない。炉のある遺跡のまわりでだけ光る（vgGlow）
   ・ロバミ hami：炉からもれる光の結晶をなめ取って食べる。おとなしい群れ。船の外板にも張りつく。炉のそばでは食べるほど明るく、おびえると群れの光が一斉に消える
   ・ホネアシ ashi：大きな群れで歩き回る、いちばん大きな生き物。休むときは脚をたたむ。近づく物を前の脚で突く。ロバミを捕って食べる
   ・クダバナ kuda：遺跡と廃墟の壁に生え、羽の冠を開く。車両が近づくと一瞬で引っこみ、ふたを閉じる。夜は遠くからも見える。撃つ相手にはしない（場所は js/vega-wall.js の表）
   形は img/wild/vg_名札.bin（近く用・中ほど用・遠く用。道具は voxel-tools\\wild_life\\vega の sg.js・sg3.js・pk.js。ホネアシとロバミは、作者が 2026-12-30 に描いた絵から作った）。色は点に付け、絵は使わない。1頭を1回で描く。クダバナは全部を2回で描く。
   狩り・残骸・札は js/hunt.js の仕組みに乗る。中の座標：x＝前、y＝上、z＝右、m */
const VGK={
 hami:{n:'ロバミ',meat:60,kara:0,iron:.15,hp:90,mm:14,walk:.3,run:1,see:40,B:[4,1.9,1.9],cl:.3,md:'run',zn:{F:'顔',B:'尾',L:'左のわき',R:'右のわき',T:'背',GL:'左のとげ',GR:'右のとげ'}},
 ashi:{n:'ホネアシ',meat:130,kara:.9,hp:620,mm:22,walk:1.7,run:6.5,see:34,B:[3.4,2.2,10.5],cl:7.5,md:'gd',atk:{d:30,p:130,r:18,t:2.1},zn:{F:'口',B:'尾',L:'左の腹',R:'右の腹',T:'背',GL:'左の脚',GR:'右の脚'}}};
for(const k in VGK){const K=Object.assign(VGK[k],{vg:1,wl:1,gi:1,low:1,sc:1,A:1,num:[1,1],cap:1,rate:0,rare:0,cyc:4,w:0,far:950,lost:1500});K.hl=K.B[0];K.hw=K.B[1];K.H=K.B[2];
 // 荒野の群れや試験の一覧には出さない（数え上げに入らない形で足す）
 for(const T of[WLDK,HUK,WLDH,WLDP])Object.defineProperty(T,k,{value:T===WLDH?()=>0:T===WLDP?WLDP.oobasami:K,enumerable:false});}
// 決まった値：reac ヴェガの炉の前のロバミの数・hull そのうち外板にいる数・herd 群れの数と1つの群れの頭数・back 減った1頭が戻る日数・hunt ホネアシの群れがロバミをねらうまでの秒・kd クダバナが引っこむ距離と、また開く距離・zone すむ範囲（中心からm。中心の5000mと、次の層）・reacs 炉のある遺跡の数（大きな遺跡・大きな廃墟・小さな残骸。ヴェガは別に必ず）・lit 遺跡のふちから光の届く幅（同じ順、m）・junk かけらに生える割合（中心・次の層）
const VGV={reac:14,hull:5,herd:{hami:[26,6,10],ashi:[16,10,15]},back:{hami:1,ashi:5},hunt:[150,320],kd:[15,24],zone:[5000,9000],junk:[.55,.22],reacs:[1,2,7],lit:[600,450,320],gap:{hami:11,ashi:23},ver:4};
const VGL={H:null,G:{},fr:null,k:[],hal:[],bo:new Float32Array(28*12),t:0,said:0};
/* ---- 描き方 ---- */
const VS_VG=`#version 300 es
in vec3 aPos;in vec4 aNor;in vec4 aCol;in vec2 aB;in vec4 aI;in vec4 aJ;in vec3 aC;
uniform mat4 uVP,uModel;uniform vec4 uBo[84];uniform vec4 uA,uW,uLd,uLn;uniform float uR;uniform int uK;
out vec3 vWorld,vNor,vLoc;out vec4 vCol;out float vGs,vL,vW;
void main(){vW=uK==2?0.:-1.;vec3 p=aPos*uR,n=aNor.xyz;int b=int(aB.x+.5);float ex=aB.y/255.;vLoc=p;vCol=aCol;vGs=aNor.w;vL=uA.w;
 if(uK==0){int j=b*3;vec4 q=vec4(p,1.);p=vec3(dot(uBo[j],q),dot(uBo[j+1],q),dot(uBo[j+2],q));n=vec3(dot(uBo[j].xyz,n),dot(uBo[j+1].xyz,n),dot(uBo[j+2].xyz,n));}
 else if(uK==1){float a=uA.x*1.15+p.x*1.9,s=sign(p.z);p+=ex*vec3(sin(a)*.16,cos(a*.8+p.z)*.05,sin(a*.7+s)*.13);p.y-=ex*1.5*uA.z;p.z*=1.-.25*ex*uA.z;/* ex＝刃と触角のゆれ。おびえると刃を寝かせる */
  float w=p.x*2.4-uA.y;if(b==1){float k=smoothstep(.95,.12,p.y);w+=s*1.57;p.y+=max(0.,sin(w))*.17*k;p.x+=cos(w)*.15*k;}else p.y+=sin(p.x*1.7-uA.y)*.025;p.z+=uW.x*p.x*p.x*.035;}
 else{float o=aJ.x,q0=floor(aJ.y*.5),l=aJ.y-q0*2.;vL=o*q0/64.;/* aJ.y＝ふたの閉じ具合＋2×光の強さ（0〜64） */
  if(b==1){vec2 c=vec2(.19,.21),r=p.xz-c;float m=length(r),k=mix(.15,1.,smoothstep(0.,1.,o)),h=p.y-4.9;p.xz=c+r*k;p.y+=m*(1.-k)*.55-(1.-o)*(2.1+max(0.,h)*.75);float a=uA.x*.9+aI.w*3.+atan(r.y,r.x)*2.;p.y+=sin(a)*.05*m*o;p.xz+=vec2(sin(uA.x*.6+aI.w),cos(uA.x*.5+aI.w))*.05*max(0.,h)*o;}
  else if(b==2){vec3 a=uLn.xyz,c=normalize(mix(a,vec3(0.,1.,0.),l)),v=cross(a,c),d=p-uLd.xyz;float e=dot(a,c),k=1./(1.+e);d=d*e+cross(v,d)+v*dot(v,d)*k;n=n*e+cross(v,n)+v*dot(v,n)*k;d.xz*=1.+.42*l;p=mix(uLd.xyz,vec3(.15,4.84,.17),l)+vec3(0.,.5*sin(3.14159*l),0.)+d;}
  else if(b==3)p=mix(p,vec3(.15,4.4,.17),smoothstep(0.,.8,l));
  p.y-=1.9;{float t=1.047-aJ.w,C=cos(t),S=sin(t);p=vec3(p.x*C+p.y*S,p.y*C-p.x*S,p.z);n=vec3(n.x*C+n.y*S,n.y*C-n.x*S,n.z);}/* 壁から斜め上60°へ */
  /* 根元は付いている壁の色から始まり、管の先へ行くほど元の色になる（壁から離れた長さ p.x で決める） */
  if(b==0){float k=1.-smoothstep(.12,2.5,p.x+.22*sin(p.y*3.1+p.z*2.3));vW=k;vCol.rgb=mix(vCol.rgb,aC*mix(.84,clamp(.3+dot(vCol.rgb,vec3(.333))*1.4,.62,1.05),smoothstep(0.,.4,p.x)),k);n=normalize(mix(normalize(n),vec3(cos(aJ.w),sin(aJ.w),0.),k*.6));}/* 面の向きも壁に寄せ、同じ明るさに見せる */
  p*=aJ.z;float c=cos(aI.w),s=sin(aI.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+aI.xyz;n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);}
 vec4 w=uModel*vec4(p,1.);vWorld=w.xyz;vNor=mat3(uModel)*n;gl_Position=uVP*w;}`;
const FS_VG=`#version 300 es
precision highp float;in vec3 vWorld,vNor,vLoc;in vec4 vCol;in float vGs,vL,vW;
uniform vec3 uLight,uFog,uEye,uLD;uniform float uFogOn,uNight,uLand,uQ,uDet,uFlat,uAlpha;uniform vec2 uFogD;uniform vec4 uTint;
${GL_LAND.slice(0,GL_LAND.indexOf('// 映画の風景の砂'))}
out vec4 o;
void main(){if(uFlat>.5){o=vec4(uTint.rgb,uAlpha);return;}
 vec3 V=normalize(uEye-vWorld),n=normalize(vNor),a=vCol.rgb;float g=smoothstep(.12,.62,vCol.a),gl=vGs*.45,d=distance(vWorld,uEye);if(dot(n,V)<0.)n=-n;
 if(uDet>.01&&d<90.){vec3 q=abs(cross(dFdx(vLoc),dFdy(vLoc)));vec2 p=q.y>q.x&&q.y>q.z?vLoc.xz:q.x>q.z?vLoc.yz:vLoc.xy;float k=(1.-smoothstep(25.,90.,d))*(1.-g)*uDet;vec4 A=texture(uN1,p*.21),B=texture(uN1,p*.9+.3);vec3 t=vec3((A.rg-.5)*.7+(B.gb-.5)*.6,0.)*k;n=normalize(n+vec3(t.x,t.y*.6,t.y)-n*dot(n,vec3(t.x,t.y*.6,t.y)));a*=1.+((A.b-.5)*.6+(B.a-.5)*.5)*k;gl*=.6+.8*B.r;}
 float l=(a.r+a.g+a.b)/3.;float m=max(vCol.r,max(vCol.g,vCol.b));vec3 e=mix(vec3(l),vCol.rgb,1.7);e=clamp(e/max(m,.01),0.,1.)*(.62+.42*m)*(.96+.2*uNight);e=vec3(e.r*.68,e.g*.9,max(e.b,e.g*1.14));vec3 a0=a;a=clamp(l+(a-l)*mix(.86,1.,g),0.,1.)*mix(1.,.42,g*(vW<-.5?vL:1.));/* ホネアシとロバミは、光らないときも絵の色のまま見せる */
 vec3 c;float f=0.;
 if(uLand>1.5){float nl=max(0.,dot(n,uSun)),s=nl>.001?landSh(vWorld,n):0.,dn=.5-.5*n.y,sd=dot(n.xz,normalize(uSun.xz+vec2(1e-4)));
  vec3 am=uAmb*mix(vec3(.72,.72,.77),vec3(1.10,1.07,1.02),clamp(.5+.42*sd+.38*n.y,0.,1.))+uSC*vec3(.62,.40,.23)*.28*dn;
  vec3 h=normalize(V+uSun);float sp=pow(max(dot(n,h),0.),mix(10.,70.,gl))*gl*s,fr=pow(1.-max(dot(n,V),0.),4.);
  c=(a*(am+uSC*.86*nl*s)+uSC*sp*.35+uAmb*fr*gl*.25)*uLight*uTn[7].y;
  if(vW>.01){float bk=max(0.,-dot(n.xz,uSun.xz))*.22;c=mix(c,grade(a0*uLight*(mix(uAmb*vec3(1.22,1.02,.84),uAmb,n.y*.5+.5)*(1.02+.16*n.y+bk*1.6)+uSC*nl*s)),vW);}/* クダバナの根元は、壁と同じ光の計算にする（js/map.js の landLit） */
  f=airT(d,vWorld.y);}
 else{c=a*(.5+.55*max(0.,dot(n,uLD)))*uLight;if(uFogOn>1.5)f=clamp((d-uFogD.x)/max(1.,uFogD.y),0.,1.);}
 g*=vL;c=mix(c,e,g);o=vec4(mix(c,uFog,f*(1.-.45*g)),1.);}`;
// 夜の光のにじみ：丸い光の板を足し算で描く
const VS_VH=`#version 300 es
in vec2 aP;in vec4 aI;in float aJ;uniform mat4 uVP;uniform vec3 uX,uY;out vec2 vP;out float vA;void main(){vP=aP;vA=aJ;gl_Position=uVP*vec4(aI.xyz+(uX*aP.x+uY*aP.y)*aI.w,1.);}`,FS_VH=`#version 300 es
precision mediump float;in vec2 vP;in float vA;out vec4 o;void main(){float r=length(vP);if(r>1.)discard;float k=1.-r;o=vec4(vec3(.16,.52,1.)*k*k*vA,1.);}`;
let PVG=null,PVH=null;glPre(VS_VG,FS_VG,null,1);glPre(VS_VH,FS_VH,null,1);
function vgProg(){if(PVG)return PVG;for(const[v,f]of[[VS_VH,FS_VH],[VS_VG,FS_VG]]){const w=GLBGQ.findIndex(q=>q[1]===f);if(w>0)GLBGQ.unshift(GLBGQ.splice(w,1)[0]);const p=GLPRE.get(humVs(v,f)+f);if(!p||glWait(p))return null;}
 PVH=mkProg(VS_VH,FS_VH);PVG=mkProg(VS_VG,FS_VG);ldSmp(PVG);gl.useProgram(PM.p);return PVG;}
// 形を読む。kuda は、場所と開きぐあいを1本ずつ渡す入れ物も付ける
function vgGeo(k){const D=VGL.G[k];if(D)return D.ok?D:null;if(!vgProg())return null;const E=VGL.G[k]={};fetch(`img/wild/vg_${k}.bin?v=${VGV.ver}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>{const h=new Uint32Array(b,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));let o=4+h;const P=PVG.a;E.R=H.R;E.J=H.J;
  E.lv=H.lv.map(([nv,ni])=>{const va=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(b,o,nv*20),gl.STATIC_DRAW);o+=nv*20;for(const[a,n,t,z,q]of[['aPos',3,gl.SHORT,true,0],['aNor',4,gl.BYTE,true,8],['aCol',4,gl.UNSIGNED_BYTE,true,12],['aB',2,gl.UNSIGNED_BYTE,false,16]]){gl.enableVertexAttribArray(P[a]);gl.vertexAttribPointer(P[a],n,t,z,20,q);}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(b,o,ni*2),gl.STATIC_DRAW);o+=(ni*2+3)&~3;const L={va,vb,ib,n:ni};if(k==='kuda'){L.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,L.b);for(const[a,q,z]of[['aI',0,4],['aJ',16,4],['aC',32,3]]){gl.enableVertexAttribArray(P[a]);gl.vertexAttribPointer(P[a],z,gl.FLOAT,false,44,q);gl.vertexAttribDivisor(P[a],1);}}gl.bindVertexArray(null);return L;});E.ok=1;}).catch(()=>{setTimeout(()=>{delete VGL.G[k];},20000);});return null;}
function vgFree(){for(const k in VGL.G){const E=VGL.G[k];if(!E.ok)continue;for(const l of E.lv){gl.deleteBuffer(l.vb);gl.deleteBuffer(l.ib);if(l.b)gl.deleteBuffer(l.b);gl.deleteVertexArray(l.va);}delete VGL.G[k];}}
function vgUse(sky){const P=PVG,u=P.u;setCommon1(P,sky);gl.uniform3fv(u.uLight,sky.light);gl.uniform1f(u.uFogOn,CURFOG);if(LAND.M)ldUni(P,2);else gl.uniform1f(u.uLand,0);gl.uniform1f(u.uFlat,0);gl.uniform1f(u.uAlpha,1);gl.uniform1f(u.uDet,LAND.n1&&LAND.M?1:0);gl.useProgram(P.p);return u;}
const vgHalo=(p,r,a)=>{VGL.hal.push(p[0],p[1],p[2],r,a);};
function vgDraw(L,n){gl.bindVertexArray(L.va);if(n!=null)gl.drawElementsInstanced(gl.TRIANGLES,L.n,gl.UNSIGNED_SHORT,0,n);else gl.drawElements(gl.TRIANGLES,L.n,gl.UNSIGNED_SHORT,0);const t=L.n/3*(n==null?1:n);WILD.tri=(WILD.tri||0)+t;VGL.tri=(VGL.tri||0)+t;}
/* ---- クダバナ：風景と一緒に描く（観光モードでも見える） ---- 近くの遺跡・廃墟・残骸・かけらの壁の表から、今いるまわりの分だけ集める。土台の形がまだできていない間は出さない */
/* ---- 炉のある遺跡 ---- 作者の指示 2026-12-30「この3種は通常時は発光せず、炉のある遺跡周辺で発光するようにする。ランダムな遺跡の炉の存在に気付けるように」
   ヴェガには必ずあり、ほかは旅ごとにランダムに決まる（ECO.vg.s を元に、旅の間は変わらない）。[x,z,遺跡の広さ,光の届く幅] */
function vgReac(){const s=ECO||DRIVE.on?vgEco().s:4421;if(VGL.R&&VGL.rs===s)return VGL.R;VGL.rs=s;VGL.P=(VGL.P||[]).filter(g=>g.L);VGL.pd=null;const R=rng(s),N=VGV.reacs,O=[[VGA.s.x,VGA.s.z,VGA.s.r,VGV.lit[0]]],pick=(L,n,f)=>{L=L.slice();for(let i=0;i<n&&L.length;i++)O.push(f(L.splice(Math.floor(R()*L.length),1)[0]));};
 pick([ARC.s,TRS.s,MAP.ruins.find(q=>q.name.includes('セレス'))].filter(Boolean),N[0],q=>[q.x,q.z,q.r,VGV.lit[0]]);pick(MAP.marks.filter(o=>o.t&&VGWALL['m:'+o.k]&&crtR(o.x,o.z)<9300),N[1],o=>[o.x,o.z,o.ext,VGV.lit[1]]);pick(MAP.sites.filter(q=>q.kind==='wreck'&&VGWALL['w:'+q.id]),N[2],q=>[q.x,q.z,q.r,VGV.lit[2]]);return VGL.R=O;}
// その場所の光の強さ：遺跡のそばで1、離れるほど弱くなり、届く幅の外で0
const vgGlow=(x,z)=>{let m=0;for(const[a,b,r,w,got]of vgReac()){if(got)continue;/* 炉を持ち出した遺跡（js/ruin-reac.js） */const d=Math.hypot(x-a,z-b)-r;if(d<w)m=Math.max(m,d<w*.3?1:1-(d-w*.3)/(w*.7));}return m*m*(3-2*m);};
const VGQ=k=>VGWALL[k]||[];
function vgWalls(){const O=VGL.st||(VGL.st=new Map()),N=[],px=VEH.x,pz=VEH.z,add=(id,A,f,R)=>{for(let i=0;i<A.length;i+=7){const q=f?f(A,i):[A[i],A[i+1],A[i+2],A[i+3],A[i+5]];if(Math.hypot(q[0]-px,q[2]-pz)>R)continue;const k=id+i;let e=O.get(k);if(!e)O.set(k,e={k,x:q[0],y:q[1],z:q[2],a:q[3],t:A[i+4],s:q[4],c:[A[i+6]>>16,A[i+6]>>8&255,A[i+6]&255].map(v=>v/255),o:1,l:0,w:0});e.on=VGL.gen;e.g=vgGlow(e.x,e.z);N.push(e);}},turn=(x,y,z,th,m)=>{const c=Math.cos(th),s=Math.sin(th);return(A,i)=>[x+(A[i]*c-A[i+2]*s)*m,y+A[i+1]*m,z+(A[i]*s+A[i+2]*c)*m,A[i+3]+th,A[i+5]*m];};VGL.gen=(VGL.gen||0)+1;
 for(const[k,n]of VGL.big||(VGL.big=[['arc','アルコ'],['vga','ヴェガ'],['trs','輸送船'],['cer','ケル']].map(q=>[q[0],MAP.draws.findIndex(c=>c.name&&c.name.includes(q[1]))])))if(n>=0&&GM.city&&GM.city[n])add(k,VGQ(k),null,1500);
 for(const o of marksAll())if(o.t&&VGWALL['m:'+o.k]&&crtR(o.x,o.z)<9300){const m=RKM.get(o.k);if(m&&m.st===3&&Math.hypot(o.x-px,o.z-pz)<1500+o.ext)add('m'+(o.x|0)+':',VGQ('m:'+o.k),turn(o.x,o.gy,o.z,o.th,o.sc),1500);}
 for(const s of sitesNear(px,pz,460))if(s.kind==='wreck'&&VGWALL['w:'+s.id]&&GM.site&&GM.site.has(s.id))add('w'+s.id+':',VGQ('w:'+s.id),null,480);
 if(crtR(px,pz)<9600)for(const o of rocksNear(px,pz,400)){if(o.st!=='junk')continue;const r=crtR(o.x,o.z);if(r>VGV.zone[1])continue;const q=o.s*911.7%1;if(q>VGV.junk[r<VGV.zone[0]?0:1])continue;const A=VGQ('j:'+Math.floor(o.s*RKJ.length)%RKJ.length);if(A.length)add('j'+(o.x|0)+','+(o.z|0)+':',A,turn(o.x,gsRockY(o,1)+1.2,o.z,o.rot,o.r/5),430);}
 for(const[k,e]of O)if(e.on!==VGL.gen)O.delete(k);return N;}
function vgKuda(sky,WM){if(landTC()||!MAP.draws)return;const cr=crtR(VEH.x,VEH.z);if(cr>11200){if(cr>12500&&VGL.G.kuda)vgFree();return;}const G=vgGeo('kuda');if(!G)return;
 const tr=typeof TOURMODE!=='undefined'&&TOURMODE,V=VGL.at;if(!VGL.K||!V||Math.hypot(VEH.x-V[0],VEH.z-V[1])>35||ANIMT-V[2]>1.5||ANIMT<V[2]){VGL.at=[VEH.x,VEH.z,ANIMT];VGL.K=vgWalls();}
 const K=VGL.K,q=[[],[]],wr=Math.atan2(WM[2],WM[0]),dt=VGL.kt?Math.min(.1,Math.max(0,ANIMT-VGL.kt)):0,R=Math.max(L,W)/2;VGL.kt=ANIMT;
 for(const k of K){if(!tr){const d=Math.hypot(k.x-VEH.x,k.z-VEH.z);if(d<R+VGV.kd[0]||CB.fire&&d<R+45)k.w=5+k.s*4;else if(d>R+VGV.kd[1]&&k.w>0)k.w-=dt;}
  if(k.w>0){k.o=Math.max(0,k.o-dt*5.5);if(k.o<.25)k.l=Math.min(1,k.l+dt*4);}else{k.l=Math.max(0,k.l-dt*.8);if(k.l<.2)k.o=Math.min(1,k.o+dt*.4);}
  const p=[WM[0]*k.x+WM[4]*k.y+WM[8]*k.z+WM[12],WM[1]*k.x+WM[5]*k.y+WM[9]*k.z+WM[13],WM[2]*k.x+WM[6]*k.y+WM[10]*k.z+WM[14]],e=Math.hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]);if(e>1500||VPm[3]*p[0]+VPm[7]*p[1]+VPm[11]*p[2]+VPm[15]<-8)continue;
  const a=k.a+wr;q[e<(LITEH.ms>34?34:80)*Math.max(.7,k.s)?0:1].push(p[0],p[1],p[2],a,k.o,k.l+2*Math.round(64*k.g),k.s,k.t,...k.c);if(NIGHT>.12&&k.o*k.g>.05){const h=3.4*k.s;vgHalo([p[0]+Math.cos(a)*h,p[1]+2*k.s,p[2]+Math.sin(a)*h],5.4*k.s*(1+e/380),.42*NIGHT*k.o*k.g*Math.exp(-e/1100));}}
 VGL.near=q[0].length/11;if(!q[0].length&&!q[1].length)return;const u=vgUse(sky);gl.uniform1i(u.uK,2);gl.uniform1f(u.uR,G.R);gl.uniformMatrix4fv(u.uModel,false,MODEL_ID);gl.uniform4f(u.uA,ANIMT,0,0,1);const c=G.J.lid,n=norm(G.J.lt);gl.uniform4f(u.uLd,c[0],c[1],c[2],0);gl.uniform4f(u.uLn,n[0],n[1],n[2],0);gl.disable(gl.BLEND);
 q.forEach((A,i)=>{if(!A.length)return;const L=G.lv[i];gl.bindBuffer(gl.ARRAY_BUFFER,L.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW);vgDraw(L,A.length/11);});gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}
{const h=hsDraw;hsDraw=function(sky,WM){const r=h.apply(this,arguments);VGL.tri=0;vgKuda(sky,WM);if(typeof TOURMODE!=='undefined'&&TOURMODE)vgHalos();return r;};}
function vgHalos(){const A=VGL.hal;if(!A.length)return;VGL.hal=[];if(!PVH)return;const P=PVH;let H=VGL.hv;if(!H){H=VGL.hv={va:gl.createVertexArray(),q:gl.createBuffer(),b:gl.createBuffer()};gl.bindVertexArray(H.va);gl.bindBuffer(gl.ARRAY_BUFFER,H.q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(P.a.aP);gl.vertexAttribPointer(P.a.aP,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,H.b);for(const[a,n,o]of[['aI',4,0],['aJ',1,16]]){gl.enableVertexAttribArray(P.a[a]);gl.vertexAttribPointer(P.a[a],n,gl.FLOAT,false,20,o);gl.vertexAttribDivisor(P.a[a],1);}}
 gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.uVP,false,VPm);gl.uniform3fv(P.u.uX,RT);gl.uniform3fv(P.u.uY,UP);gl.bindVertexArray(H.va);gl.bindBuffer(gl.ARRAY_BUFFER,H.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,A.length/5);gl.depthMask(true);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(null);gl.useProgram(PM.p);}
{const v=drawVehBody;drawVehBody=function(sky,t,main){const r=v.apply(this,arguments);if(main&&!CBREC&&VGL.hal.length)vgHalos();return r;};}
/* ---- 1頭を描く ---- */
const vgMat=(f,u,r,p)=>[f[0],f[1],f[2],0,u[0],u[1],u[2],0,r[0],r[1],r[2],0,p[0],p[1],p[2],1],vgX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function vgOne(O,WM){const G=vgGeo(O.an);if(!G)return;const hm=O.an==='hami';let M;if(hm){const u=O.up||[0,1,0],c=[Math.cos(O.h),0,Math.sin(O.h)],f0=O.fw||c,k=f0[0]*u[0]+f0[1]*u[1]+f0[2]*u[2],f=norm(f0.map((v,i)=>v-u[i]*k));M=vgMat(f,u,vgX(f,u),[O.x+u[0]*-.05,O.y-.05*u[1]-(O.dead?.25*O.fall:0),O.z-.05*u[2]]);}else M=M4.mul(M4.tr(O.x,O.y,O.z),M4.ry(-O.h));
 const g=M4.mul(WM,M),e=Math.hypot(g[12]-eye[0],g[13]-eye[1],g[14]-eye[2]),mu=LITEH.ms>34?.55:1,nr=e<(hm?26:48)*mu&&VGL.nn[hm?0:1]<(hm?3:2),L=G.lv[nr?0:e<(hm?70:150)*mu?1:2];if(nr)VGL.nn[hm?0:1]++;if(VPm[3]*g[12]+VPm[7]*g[13]+VPm[11]*g[14]+VPm[15]<-20)return;
 if(!hm)vgBones(O,G);const u=vgUse(WILD.sky);gl.uniform1i(u.uK,hm?1:0);if(LAND.n1&&LAND.M)gl.uniform1f(u.uDet,.4);/* 絵のなめらかな肌に合わせ、細かい凹凸は弱く */gl.uniform1f(u.uR,G.R);gl.uniform4f(u.uA,ANIMT+O.jt*50,(O.ph||0)*6.283,hm?O.sc:0,O.lm);gl.uniform4f(u.uW,O.bd||0,0,0,0);if(!hm)gl.uniform4fv(u['uBo[0]'],VGL.bo);gl.vertexAttrib4f(PVG.a.aI,0,0,0,0);gl.vertexAttrib4f(PVG.a.aJ,0,0,0,0);
 // 影：日の向きに倒した形を地面へ（外板の上の物と、夜は描かない）
 if(!O.hs&&e<200&&NIGHT<.7){const G2=M4.mul(WM,hm?M:M4.mul(M4.tr(O.x,O.y,O.z),M4.ry(-O.h))),l=[0,4,8].map(c=>G2[c]*LDC[0]+G2[c+1]*LDC[1]+G2[c+2]*LDC[2]),y=Math.max(.3,Math.abs(l[1]))*Math.sign(l[1]||1),q=M4.id();q[4]=-l[0]/y;q[5]=.01;q[6]=-l[2]/y;const S=M4.mul(G2,M4.mul(M4.tr(0,.14,0),q));gl.uniform1f(u.uFlat,1);gl.uniform4f(u.uTint,.05,.035,.03,1);gl.uniform1f(u.uAlpha,.4*(1-NIGHT));gl.uniformMatrix4fv(u.uModel,false,S);const V=G.lv[2];gl.colorMask(false,false,false,false);vgDraw(V);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.depthFunc(gl.EQUAL);vgDraw(V);gl.depthFunc(gl.LEQUAL);gl.uniform1f(u.uFlat,0);gl.uniform1f(u.uAlpha,1);}
 gl.uniformMatrix4fv(u.uModel,false,g);gl.disable(gl.BLEND);vgDraw(L);gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);
 if(NIGHT>.12&&O.lm>.05){const q=hm?[0,1.5,0]:[-4.6,O.bh+1.9,0];vgHalo([0,1,2].map(i=>g[i]*q[0]+g[4+i]*q[1]+g[8+i]*q[2]+g[12+i]),(hm?3.6:6.4)*(1+e/450),.36*NIGHT*O.lm*Math.exp(-e/900));}}
{const h=huDraw;huDraw=function(sky){VGL.nn=[0,0];/* 近い順に、いちばん細かい形を使う数を限る */if(VGL.H&&VGL.H.length)HU.L.sort((a,b)=>(a.K.vg?a.dv||0:0)-(b.K.vg?b.dv||0:0));return h(sky);};}
{const h=huOne;huOne=function(O,WM){return O.K.vg?vgOne(O,WM):h(O,WM);};}
/* ---- ホネアシの関節 ---- 足先を地面に留め、ひざは上へ曲げる。長さの決まった2本の棒として解く */
function vgAl(o,a,A,d0,d1){const B=VGL.bo,v=vgX(d0,d1),e=d0[0]*d1[0]+d0[1]*d1[1]+d0[2]*d1[2],k=1/Math.max(.05,1+e),r=[e+v[0]*v[0]*k,v[0]*v[1]*k-v[2],v[0]*v[2]*k+v[1],v[0]*v[1]*k+v[2],e+v[1]*v[1]*k,v[1]*v[2]*k-v[0],v[0]*v[2]*k-v[1],v[1]*v[2]*k+v[0],e+v[2]*v[2]*k];o*=12;for(let i=0;i<3;i++){B[o+i*4]=r[i*3];B[o+i*4+1]=r[i*3+1];B[o+i*4+2]=r[i*3+2];B[o+i*4+3]=A[i]-(r[i*3]*a[0]+r[i*3+1]*a[1]+r[i*3+2]*a[2]);}return r;}
const vgSb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vgRz=(a)=>[[Math.cos(a),Math.sin(a),0],[1,0,0]];
function vgBones(O,G){const J=G.J,dy=O.bh-9.2,UPV=[0,1,0],t=ANIMT*.9+O.jt*30;vgAl(0,[0,0,0],[0,dy,0],UPV,UPV);
 {const a=O.pr||0,p=J.pr;vgAl(1,p,[p[0],p[1]+dy,p[2]],[1,0,0],[Math.cos(a),Math.sin(a),Math.sin(t*.4)*.04]);}
 for(let i=0;i<2;i++){const p=J['e'+i],a=Math.sin(t+i)*.05+(O.dead?-.3*O.fall:0)-O.v*.012;vgAl(2+i,p,[p[0],p[1]+dy,p[2]],[0,-1,0],norm([-Math.sin(a),-Math.cos(a),Math.sin(t*.7+i*2)*.05]));}
 const c=Math.cos(O.h),s=Math.sin(O.h);O.ft.forEach((f,i)=>{const[h,a2,kn,ft]=f.J,o=4+i*3,X=f.p[0]-O.x,Z=f.p[2]-O.z,T=[X*c+Z*s,f.p[1]-O.y,Z*c-X*s],H=[h[0],h[1]+dy,h[2]],w=cbWrap(Math.atan2(T[2]-H[2],T[0]-H[0])-Math.atan2(ft[2]-h[2],ft[0]-h[0])),yw=clamp(w,-.9,.9),C=Math.cos(yw),S=Math.sin(yw),r=vgAl(o,h,H,[1,0,0],[C,0,S]),q=vgSb(a2,h),A=[0,1,2].map(k=>H[k]+r[k*3]*q[0]+r[k*3+1]*q[1]+r[k*3+2]*q[2]);
  const l1=f.l1,l2=f.l2,D=vgSb(T,A),d=clamp(Math.hypot(...D),Math.abs(l2-l1)+.05,l1+l2-.05),n=norm(D),ca=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),sa=Math.sqrt(1-ca*ca),k=n[1],b=norm([-n[0]*k,1-n[1]*k,-n[2]*k]),K=[0,1,2].map(j=>A[j]+(n[j]*ca+b[j]*sa)*l1);vgAl(o+1,a2,A,f.u,norm(vgSb(K,A)));vgAl(o+2,kn,K,f.w,norm(vgSb(A.map((v,j)=>v+n[j]*d),K)));});}
/* ---- 足の置き場所：低い残骸の上には乗り、高い壁の中は避ける ---- */
function vgTop(x,z){const g=groundH(x,z),[u,v]=vgaL(x,z);if(u*u+v*v>8.1e5){for(const o of rocksNear(x,z,2)){const d=Math.hypot(o.x-x,o.z-z);if(d<o.r*.9)return[g,o.h>3?9:3.6];}return[g,0];}let B=VGL.rb;if(!B){vgaRuins();B=VGL.rb=new Map();for(const b of VGA.RB){const r=Math.hypot(b[2],b[3])/2;for(let i=Math.floor((b[0]-r)/16);i<=Math.floor((b[0]+r)/16);i++)for(let j=Math.floor((b[1]-r)/16);j<=Math.floor((b[1]+r)/16);j++){const k=i*4096+j;B.has(k)?B.get(k).push(b):B.set(k,[b]);}}}
 let m=0;for(const b of B.get(Math.floor(u/16)*4096+Math.floor(v/16))||[]){const X=u-b[0],Y=v-b[1],c=Math.cos(b[4]),s=Math.sin(b[4]);if(Math.abs(X*c+Y*s)<b[2]/2+.15&&Math.abs(Y*c-X*s)<b[3]/2+.15)m=Math.max(m,b[6]);}return[g+m,m];}
function vgSpot(x,z){let t=vgTop(x,z);if(t[1]<3.5)return[x,t[0],z];for(const r of[1.2,2.2])for(let i=0;i<8;i++){const X=x+Math.cos(i*.785)*r,Z=z+Math.sin(i*.785)*r;t=vgTop(X,Z);if(t[1]<3.5)return[X,t[0],Z];}return[x,groundH(x,z),z];}
function vgFeet(O,dt,G){const c=Math.cos(O.h),s=Math.sin(O.h),sp=lerp(1.02,.84,clamp((9.2-O.bh)/5,0,1))*(O.dead?1+.12*O.fall:1);if(!O.ft){O.ft=[];for(let i=0;i<8;i++){const J=G.J['l'+i],f={J,i,q:(i+(i>>2))%2,u:1,l1:Math.hypot(...vgSb(J[2],J[1])),l2:Math.hypot(...vgSb(J[3],J[2]))};f.uu=0;f.w=norm(vgSb(J[3],J[2]));f.ud=norm(vgSb(J[2],J[1]));const x=O.x+J[3][0]*c-J[3][2]*s,z=O.z+J[3][0]*s+J[3][2]*c;f.p=vgSpot(x,z);f.y=groundH(f.p[0],f.p[2]);O.ft.push(f);}for(const f of O.ft){f.e=1;f.u=f.ud;}}
 const busy=[0,0];for(const f of O.ft)if(f.e<1)busy[f.q]++;let y=0;
 for(const f of O.ft){if(O.sk&&O.sk.f===f){y+=O.y;continue;}const J=f.J[3],k=sp,X=O.x+(J[0]*c-J[2]*s)*k+c*O.v*.55,Z=O.z+(J[0]*s+J[2]*c)*k+s*O.v*.55;
  if(f.e>=1){const d=Math.hypot(X-f.p[0],Z-f.p[2]);if(!O.dead&&!busy[1-f.q]&&d>(O.v>.1?1.5:1.1)+f.i%4*.12){f.e=0;f.o=f.p.slice();f.g=vgSpot(X,Z);busy[f.q]++;}}
  if(f.e<1){f.y=groundH(f.p[0],f.p[2]);f.e=Math.min(1,f.e+dt/(O.v>3?.34:.75));const e=smooth(f.e);f.p=[f.o[0]+(f.g[0]-f.o[0])*e,f.o[1]+(f.g[1]-f.o[1])*e+Math.sin(f.e*Math.PI)*(1.6+Math.abs(f.g[1]-f.o[1])*.6),f.o[2]+(f.g[2]-f.o[2])*e];}
  y+=f.y;}
 O.y+=(y/8-O.y)*Math.min(1,dt*1.6);}
/* ---- 船の外板の上の場所 ---- s＝船の長さの割合、a＝まわりの角度。めくれたふちより上だけ */
function vgHull(s,a){const w=p=>vgaW(p[0],p[1]+VGA.W,p[2]),p=w(vgaP(s,a,1.004)),x=w(vgaP(s+.004,a,1.004)),y=w(vgaP(s,a+.01,1.004)),T=norm(vgSb(x,p)),Y=norm(vgSb(y,p)),c=w(vgaC(s));let n=norm(vgX(T,Y));if((p[0]-c[0])*n[0]+(p[1]-c[1])*n[1]+(p[2]-c[2])*n[2]<0)n=n.map(v=>-v);return{p,n,T,Y};}
const vgPort=[[.29,.60,17],[.505,.84,17],[.365,.17,10],[.418,.30,9],[.462,.42,10],[.19,1.05,10]],vgHok=(s,a)=>s>.12&&s<.47&&a>vgaE(s,1)+.13&&a<1.35&&vgaP(s,a,1)[1]>8&&!vgPort.some(q=>Math.hypot((s-q[0])*VGZ.L,(a-q[1])*vgaR(s))<q[2]+3);
// 地面のロバミがいる所：炉の光が当たる、結晶のある所
const vgGok=(x,z)=>{const[u,v]=vgaL(x,z);if(u*u+v*v>8.1e5)return vgFree1(x,z,4.5);return u>-75&&u<48&&v>-300&&v<-70&&Math.hypot(u,v)>45&&!(VGA.DB||[]).some(q=>Math.hypot(q[0]-u,q[1]-v)<q[2]*1.15+1.9)&&!obstNear(x,z,6).length;};
// ホネアシが体を通せる所
// 遺跡の外で通れる所：水・街・急な坂・大きな岩・遺跡の壁を避け、すむ範囲から出ない
const vgFree1=(x,z,r)=>crtR(x,z)<VGV.zone[1]&&huOk(x,z)&&!obstNear(x,z,r).length&&!rocksNear(x,z,r+4).some(o=>(o.h>5||r<6)&&Math.hypot(o.x-x,o.z-z)<o.r+r)&&!MAP.marks.some(o=>o.cols.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+r));
const vgAok=(x,z)=>{const[u,v]=vgaL(x,z),d=Math.hypot(u,v);if(d>900)return vgFree1(x,z,6);if(!VGA.SL)vgaRuins();if(d<95||vgaShipD(u,v)<172)return false;for(const q of VGA.SL){const X=q[3]-q[0],Y=q[5]-q[2],t=clamp(((u-q[0])*X+(v-q[2])*Y)/(X*X+Y*Y||1),0,1);if(Math.hypot(u-q[0]-X*t,v-q[2]-Y*t)<q[6]/2+6)return false;}return vgRoof(x,z,3)<5.5;};
// 体の下にある残骸の、いちばん高い所（地面から）
const vgRoof=(x,z,r)=>{let m=0;for(let i=0;i<9;i++){const a=i*.785,q=i?r:0;m=Math.max(m,vgTop(x+Math.cos(a)*q,z+Math.sin(a)*q)[1]);}return m;};
/* ---- 出す ---- */
const vgEco=()=>{const E=ECO=ECO||{v:1};if(!E.vg||!E.vg.d)E.vg={d:{}};if(!E.vg.s){E.vg.s=1+Math.floor(Math.random()*1e6);if(DRIVE.on)ecSave();}return E.vg;};
const vgIni=O=>Object.assign(O,{lm:0,fu:Math.random(),sc:0,sw:0,md:'eat',t:Math.random()*8,mn:[['iron',O.K.iron]]});
// ヴェガの炉の前と、外板の上のロバミ
function vgHami(hull){for(let t=0;t<200;t++){if(hull){const s=.13+Math.random()*.32,a=vgaE(s,1)+.15+Math.random()*.55;if(!vgHok(s,a))continue;const O=huMake('hami',0,0);O.hs=[s,a];O.hd=Math.random()*6.28;vgStick(O);return vgIni(O);}
  const u=-65+Math.random()*110,v=-290+Math.random()*215,w=vgaW(u,0,v);if(!vgGok(w[0],w[2])||VGL.H.some(o=>!o.hs&&Math.hypot(o.x-w[0],o.z-w[2])<9))continue;return vgIni(huMake('hami',w[0],w[2]));}return null;}
/* 群れの場所：日ごとに決まったルールで、すむ範囲の中に置く（開き直しても同じ日なら同じ所から）。ロバミは炉のある遺跡ごとに1つ、ホネアシは3つをアルコ・ヴェガ・輸送船、3つを炉のある遺跡のそばに置き、光で炉に気付けるようにする */
function vgPlan(){const d=Math.floor(dayNow()),Q=vgReac();if(VGL.P&&VGL.pd===d)return VGL.P;const P=(VGL.P||[]).filter(g=>g.L),R=rng(4421+d*37),A=[ARC.s,VGA.s,TRS.s];VGL.pd=d;
 if(!P.some(g=>g.id==='V'))P.push({id:'V',k:'hami',x:VGA.s.x,z:VGA.s.z,n:VGV.reac,v:1});
 for(const k in VGV.herd){const[n,a,b]=VGV.herd[k];for(let i=0;i<n;i++){const id=k[0]+i,m=a+Math.floor(R()*(b-a+1));let x,z,ok=false;for(let t=0;t<80&&!ok;t++){const c=R()*6.2832,s=t>55?null:k==='ashi'?(i<3?A[i]:i<6?{x:Q[i-1][0],z:Q[i-1][1],q:Q[i-1]}:null):Q[i+1]&&{x:Q[i+1][0],z:Q[i+1][1],q:Q[i+1]},r=s?(s.q?s.q[2]+(k==='ashi'?70:35)+R()*s.q[3]*(.12+t*.01):620+R()*420):700+Math.sqrt(R())*(VGV.zone[1]-1000);x=(s?s.x:CRT.cx)+Math.cos(c)*r;z=(s?s.z:CRT.cz)+Math.sin(c)*r;ok=vgGrd(x,z)&&P.every(g=>g.k!==k||Math.hypot(g.x-x,g.z-z)>900);}if(ok&&!P.some(g=>g.id===id))P.push({id,k,x,z,n:m,h:R()*6.28});}}
 return VGL.P=P;}
// 群れの真ん中を置ける所：道からも離す
const vgGrd=(x,z)=>crtR(x,z)<VGV.zone[1]-250&&huOk(x,z)&&huOk(x+30,z)&&huOk(x-30,z)&&huOk(x,z+30)&&huOk(x,z-30)&&Math.min(roadDist(x,z),trailDist(x,z))>90&&!obstNear(x,z,22).length&&vgAok(x,z);
function vgBorn(g){const E=vgEco(),t=dayNow(),D=E.d[g.id],lost=D&&t>=D[1]-.01?Math.max(0,D[0]-Math.floor((t-D[1])/VGV.back[g.k])):0,n=g.n-lost;g.L=[];g.h=g.h||0;g.md='rest';g.t=25+Math.random()*50;g.ht=VGV.hunt[0]*(.3+Math.random());g.tx=g.x;g.tz=g.z;g.v=0;
 if(g.v===undefined||g.id==='V'){for(let i=0;i<n;i++){const O=vgHami(i<VGV.hull);if(O){O.g=g;g.L.push(O);VGL.H.push(O);}}return;}
 const s=VGV.gap[g.k];for(let i=0;i<n;i++){let O=null;for(let q=0;q<40&&!O;q++){const c=i*2.4+Math.random()*.7,r=s*Math.sqrt(i+.3)*.95+q*1.5,a=Math.cos(c)*r,b=Math.sin(c)*r,x=g.x+a,z=g.z+b;if(!(g.k==='ashi'?vgAok(x,z)&&vgRoof(x,z,2.6)<.6:vgGok(x,z))||g.L.some(o=>Math.hypot(o.x-x,o.z-z)<s*.75))continue;O=huMake(g.k,x,z);O.of=[Math.hypot(a,b),Math.atan2(b,a)-g.h];}if(!O)continue;
  if(g.k==='hami')vgIni(O);else Object.assign(O,{bh:3.9,lm:0,md:'rest',t:g.t+Math.random()*9,pr:0,cd:0,mad:0});O.g=g;O.h=g.h+cbRnd(-.6,.6);O.th=O.h;g.L.push(O);VGL.H.push(O);}}
// 群れの真ん中の動き：休む・歩くをくり返し、少し先の行き先へ向かう
function vgHerd(g,dt){if(g.id==='V')return;g.t-=dt;g.ht-=dt;const as=g.k==='ashi';if(g.t<=0){if(g.md==='rest'){g.md='walk';g.t=as?60+Math.random()*60:35+Math.random()*40;for(const o of g.L)if(o.md==='rest')o.t=Math.min(o.t,Math.random()*5);for(let i=0;i<12;i++){const a=g.h+cbRnd(-1,1)*(1+i*.2),r=as?160:55,x=g.x+Math.cos(a)*r,z=g.z+Math.sin(a)*r;if(vgGrd(x,z)){g.tx=x;g.tz=z;break;}}}else{g.md='rest';g.t=as?45+Math.random()*50:25+Math.random()*40;}}
 if(g.md!=='walk')return;const d=Math.hypot(g.tx-g.x,g.tz-g.z);if(d<3){g.t=Math.min(g.t,as?4:1);return;}g.h=cbWrap(g.h+clamp(cbWrap(Math.atan2(g.tz-g.z,g.tx-g.x)-g.h),-.09*dt,.09*dt));const v=(as?1.5:.26)*dt;g.x+=Math.cos(g.h)*v;g.z+=Math.sin(g.h)*v;}
const vgSlot=O=>{const g=O.g,a=O.of[1]+g.h;return[g.x+Math.cos(a)*O.of[0],g.z+Math.sin(a)*O.of[0]];};
function vgLive(dt){if(!VGA.s||VGA.W==null||!DRIVE.on||TC.on||typeof TOURMODE!=='undefined'&&TOURMODE)return;if(!huWild()||HU.tc)return;if(crtR(VEH.x,VEH.z)>VGV.zone[1]+1500){if(VGL.H&&VGL.H.length){HU.L=HU.L.filter(o=>!o.K.vg);for(const g of VGL.P)g.L=null;VGL.H=[];}return;}
 if(!vgGeo('hami')||!vgGeo('ashi'))return;VGL.H=VGL.H||[];for(const g of vgPlan()){const d=Math.hypot(g.x-VEH.x,g.z-VEH.z);if(!g.L){if(d<1100&&(g.id!=='V'||VGA.DB)){vgBorn(g);break;}continue;}
  if(d>1450){const S=new Set(g.L);g.L=null;VGL.H=VGL.H.filter(o=>!S.has(o));HU.L=HU.L.filter(o=>!S.has(o));continue;}vgHerd(g,dt);
  // 食べられた分は、しばらくして戻る
  if(g.id==='V'&&VGL.bk>0&&(VGL.bk-=dt)<=0){const O=d>150&&vgHami(false);if(O){O.g=g;g.L.push(O);VGL.H.push(O);}else VGL.bk=20;}
  if(g.k==='ashi'&&d<330&&!(g.said>ANIMT)){const n=g.L.filter(o=>!o.dead&&!o.gone).length;if(n){g.said=ANIMT+240;toast(`${n>1?`${VGK.ashi.n}の群れ（${n}頭）`:VGK.ashi.n}がいます。近づくと、前の脚で突いてきます`);}}}
 VGL.H=VGL.H.filter(O=>!O.gone&&!(O.dead&&O.left<=0));for(const O of VGL.H)if(HU.L.indexOf(O)<0&&Math.hypot(O.x-VEH.x,O.z-VEH.z)<O.K.lost-30)HU.L.push(O);}
/* ---- 1コマの動き ---- */
function vgDead(O){O.dead=true;O.at=0;O.sk=null;O.left=HUR.keep;O.q=1-.5*clamp(O.boom/Math.max(1,O.all),0,1);cbLog(`${O.name}を倒しました`);toast(`${O.name}を倒しました。そばで止まると、残骸から回収できます`);{const E=vgEco().d,g=O.g,t=dayNow(),D=E[g.id]||[0,t],b=Math.max(0,Math.floor((t-D[1])/VGV.back[g.k]));E[g.id]=[Math.min(g.n,Math.max(0,D[0]-b)+1),Math.round((D[0]>b?D[1]+b*VGV.back[g.k]:t)*100)/100];for(const k in E)if(t-E[k][1]>90||t<E[k][1]-1)delete E[k];}ecSave();huPick();
 if(O.hs){O.up0=O.up;O.hs=null;O.vy=0;O.dr=1;}}
const vgScare=(O,sec)=>{for(const q of VGL.H||[])if(q.an==='hami'&&!q.dead&&Math.hypot(q.x-O.x,q.z-O.z)<(q===O?1:55))q.sw=Math.max(q.sw,sec*(.8+Math.random()*.4));};
function vgStick(O){const H=vgHull(O.hs[0],O.hs[1]),c=Math.cos(O.hd),s=Math.sin(O.hd);O.x=H.p[0];O.y=H.p[1];O.z=H.p[2];O.up=H.n;O.fw=[0,1,2].map(i=>H.T[i]*c+H.Y[i]*s);O.h=Math.atan2(O.fw[2],O.fw[0]);}
function vgStep(O,dt){let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;const hurt=s>O.last+.01&&!O.nr;O.nr=0;O.last=s;const d=Math.hypot(O.x-VEH.x,O.z-VEH.z);O.dv=d;/* 遠い物は、3コマ分をまとめて動かす */O.sd=(O.sd||0)+dt;if(d>260&&!hurt&&!O.sk&&(O.an==='hami'||O.ft)&&(O.fn=(O.fn||Math.random()*3|0)+1)%3)return;dt=Math.min(.12,O.sd);O.sd=0;O.t-=dt;
 if(O.dead){O.fall=Math.min(1,O.fall+dt*.6);O.left-=dt*GAMESPEED()/60;O.lm=Math.max(0,O.lm-dt*.35);O.v*=Math.max(0,1-dt*3);}
 (O.an==='hami'?vgHamiS:vgAshiS)(O,dt,d,hurt);
 if(!O.dead&&!O.gone&&cbWreck(O,O.dmg))vgDead(O);}
function vgHamiS(O,dt,d,hurt){const K=O.K,mv=Math.abs(VEH.v||0)>1.2;
 if(O.dead){O.sc=Math.min(1,O.sc+dt);if(O.dr){const g=groundH(O.x,O.z);O.vy-=9.8*dt;O.y+=O.vy*dt;if(O.y<=g){O.y=g;O.dr=0;wldPuff(O,12,3);}}else vgLay(O,dt);return;}
 if(hurt||mv&&d<K.see+L/2||CB.fire&&d<70)vgScare(O,hurt?14:8);if(O.sw>0){O.sw-=dt;O.lm=Math.max(0,O.lm-dt*4);O.sc=Math.min(1,O.sc+dt*3);}else{O.sc=Math.max(0,O.sc-dt*.35);const w=(.45+.55*O.fu)*vgGlow(O.x,O.z);O.lm+=clamp(w-O.lm,-dt*.2,dt*.22);}
 // 食べている間は光がたまり、歩くと少しずつ減る
 if(O.sw<=0)O.fu=clamp(O.fu+dt*(O.md==='eat'?1/45:-1/70),0,1);
 if(O.t<=0){O.md=O.md==='eat'?'walk':'eat';O.t=O.md==='eat'?14+Math.random()*22:6+Math.random()*9;if(O.md==='walk'){O.th=O.h+cbRnd(-1.1,1.1);O.td=O.hd+cbRnd(-1.2,1.2);}}
 if(O.of){const p=vgSlot(O),e=Math.hypot(p[0]-O.x,p[1]-O.z);if(e>(O.md==='eat'?9:5)){O.md='walk';O.t=Math.max(O.t,3);O.th=Math.atan2(p[1]-O.z,p[0]-O.x);}else if(O.g.md==='rest'&&O.md==='walk'&&e<4)O.t=0;}
 const tv=O.sw>0?(hurt||O.hu>0?K.run:0):O.md==='walk'?K.walk:.03;if(hurt)O.hu=6;else if(O.hu>0)O.hu-=dt;O.v+=clamp(tv-O.v,-dt*.8,dt*.5);O.ph=(O.ph+dt*(.05+O.v*.7))%1;
 if(O.hs){const e=clamp(cbWrap((O.td==null?O.hd:O.td)-O.hd),-dt*.25,dt*.25);O.hd=cbWrap(O.hd+e);O.bd+=((e/Math.max(dt,.001))*2-O.bd)*Math.min(1,dt*2);const m=O.v*dt,S=O.hs[0]+Math.cos(O.hd)*m/VGZ.L,A=O.hs[1]+Math.sin(O.hd)*m/vgaR(O.hs[0]),f=4.4+m,S2=O.hs[0]+Math.cos(O.hd)*f/VGZ.L,A2=O.hs[1]+Math.sin(O.hd)*f/vgaR(O.hs[0]);if(vgHok(S2,A2))O.hs=[S,A];else{O.td=O.hd+1.6*O.side;}vgStick(O);return;}
 if(O.v>.1){const x=O.x+Math.cos(O.th||O.h)*7,z=O.z+Math.sin(O.th||O.h)*7;if(!vgGok(x,z)||VGL.H.some(q=>q!==O&&!q.hs&&!q.gone&&Math.hypot(q.x-x,q.z-z)<6.5))O.th=(O.th||O.h)+1.3*O.side*Math.min(1,dt*2);}
 {const e=clamp(cbWrap((O.th||O.h)-O.h),-dt*.3,dt*.3);O.h=cbWrap(O.h+e);O.bd=(O.bd||0)+((e/Math.max(dt,.001))*2-(O.bd||0))*Math.min(1,dt*2);}
 O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;
 {const q=wldBox(O),m=3.1;if(q.d<m){const vx=O.x-VEH.x,vz=O.z-VEH.z,vd=Math.hypot(vx,vz)||1,e=(m-q.d)*Math.min(1,dt*8);O.x+=vx/vd*e;O.z+=vz/vd*e;if(VEH.v>3)VEH.v*=Math.max(0,1-dt*1.5);}}
 oaPush(O);vgLay(O,dt);}
// 地面の傾きに体を沿わせる
function vgLay(O,dt){const c=Math.cos(O.h),s=Math.sin(O.h),a=2.6,b=1.2,g=(u,v)=>groundH(O.x+c*u-s*v,O.z+s*u+c*v),f=g(a,0),k=g(-a,0),r=g(0,b),l=g(0,-b),F=norm([c,(f-k)/(2*a),s]),S=norm([-s,(r-l)/(2*b),c]);let n=norm(vgX(S,F));if(n[1]<0)n=n.map(v=>-v);const q=Math.min(1,dt*3),u=O.up||n;O.up=norm(u.map((v,i)=>v+(n[i]-v)*q));O.fw=null;const y=Math.max(groundH(O.x,O.z),(f+k)/2);O.y+=(y-O.y)*Math.min(1,dt*8);}
function vgAshiS(O,dt,d,hurt){const K=O.K,G=VGL.G.ashi;if(!G||!G.ok)return;if(!O.ft)vgFeet(O,.016,G);const to=(v,w,s)=>v+clamp(w-v,-s,s);
 if(O.dead){O.bh=to(O.bh,3.2,dt*3.4);O.pr=to(O.pr,.78,dt);vgFeet(O,dt,G);return;}
 const veh=!!cbMe(),A=K.atk,nearV=d<K.see+Math.max(L,W)/2;if(hurt){O.mad=26;let n=0;for(const q of O.g.L)if(q!==O&&!q.dead&&!q.gone&&n<2&&Math.hypot(q.x-O.x,q.z-O.z)<50){n++;q.mad=Math.max(q.mad,12);}}if(O.mad>0)O.mad-=dt;if(d>150)O.mad=0;O.cd-=dt;let tv=0,bh=9.2,lm=.85,pr=0;const at=Math.atan2(VEH.z-O.z,VEH.x-O.x);
 if(O.sk){lm=1;O.th=at;vgStab(O,dt);}
 else if(veh&&(O.mad>0||nearV)){// 構える：車両の方を向く。すぐそばまで来たら突く
  if(O.md!=='warn'){O.md='warn';if(performance.now()-(VGL.wt||0)>15000){VGL.wt=performance.now();toast(`${O.name}が前の脚をかまえています。離れてください`);}}
  O.th=at;lm=1;bh=8.4;O.t=5;const q=wldBox(O);if(O.mad>0&&q.d>A.r-3)tv=K.run;else if(q.d<6)tv=-1.6;
  if(O.cd<=0&&q.d<A.r&&VGL.H.filter(o=>o.sk).length<2&&Math.abs(cbWrap(at-O.h))<.9){const l=cbWrap(at-O.h),f=O.ft[l>=0?0:4];if(f.e>=1){O.sk={f,t:0,o:f.p.slice(),p:[VEH.x,0,VEH.z]};}}}
 else if(O.md==='prey'){const T=O.tg;if(!T||T.gone||T.dead&&!T.by||T.hs){O.md='walk';O.t=20;}else{const e=Math.hypot(T.x-O.x,T.z-O.z);O.th=Math.atan2(T.z-O.z,T.x-O.x);if(e<26&&!T.dead)vgScare(T,6);if(e>5.4)tv=e>14?K.walk*1.7:K.walk*.8;if(e<7.5){bh=4.9;pr=.34;O.ea=(O.ea||0)+dt;if(O.ea>3&&!T.dead){T.dead=true;T.by=1;T.left=99;T.q=0;}if(O.ea>16){T.gone=1;O.ea=0;O.md=vgRoof(O.x,O.z,2.4)<.6?'rest':'walk';O.t=70;O.g.ht=cbRnd(...VGV.hunt)*1.6;if(T.g&&T.g.id==='V')VGL.bk=200;}}else if(e<16)bh=7;}}
 else{const g=O.g,p=vgSlot(O),e=Math.hypot(p[0]-O.x,p[1]-O.z);if(O.md==='warn'){O.md='walk';O.t=4;}
  if(O.t<=0){O.t=2+Math.random()*3;const w=g.md==='walk'||e>14||vgRoof(O.x,O.z,2.4)>=.6;O.md=w?'walk':'rest';
   if(g.ht<=0){let b=null,m=330;for(const q of VGL.H)if(q.an==='hami'&&!q.hs&&!q.dead&&!q.gone){const e=Math.hypot(q.x-O.x,q.z-O.z);if(e<m){m=e;b=q;}}g.ht=b?400:40;if(b){O.md='prey';O.tg=b;O.ea=0;}}}
  if(O.md==='rest'){bh=3.9;lm=.72+.2*Math.sin(ANIMT*.8+O.jt*9);/* 休むときも腹の粒は、ゆっくり明るさを変えて光る */pr=.62;if(d<75&&Math.abs(VEH.v||0)>1){O.md='walk';O.t=20;}}else if(O.md==='walk'){O.th=e>4?Math.atan2(p[1]-O.z,p[0]-O.x):g.h;tv=e>4?Math.min(K.walk*1.9,.5+e*.16):g.md==='walk'?1.5:0;}}
 O.lm=to(O.lm,lm*vgGlow(O.x,O.z),dt*(lm>O.lm?.9:.35));O.bh=to(O.bh,bh,dt*2.4);O.pr=to(O.pr,pr,dt*.7);if(O.bh<6&&O.md!=='prey')tv=Math.min(tv,0);if(cbSpeedMul(O,O.dmg)<=0)tv=0;
 if(tv>0){const pv=O.md==='prey';let ok=false;for(const a of[0,.5,-.5,1,-1,1.7,-1.7,2.5,-2.5]){const h=O.th+a*O.side,g=12,x=O.x+Math.cos(h)*g,z=O.z+Math.sin(h)*g;if((pv?vgaShipD(...vgaL(x,z))>60:vgAok(x,z))&&Math.abs(groundH(x,z)-O.y)<9){O.th=h;ok=true;break;}}if(!ok)tv*=.3;}
 const tr=O.md==='warn'?.75:.35;O.h=cbWrap(O.h+clamp(cbWrap(O.th-O.h),-tr*dt,tr*dt));if(Math.abs(cbWrap(O.th-O.h))>1)tv=Math.min(tv,.4);O.v+=clamp(tv-O.v,-3*dt,1.6*dt);O.x+=Math.cos(O.h)*O.v*dt;O.z+=Math.sin(O.h)*O.v*dt;vgFeet(O,dt,G);}
// 突く：前の脚を高く上げ（1.1秒）、狙いを決めてから、まっすぐ突きおろす
function vgStab(O,dt){const q=O.sk,f=q.f,T=O.K.atk.t,b=q.t/T;q.t+=dt;const u=q.t/T,me=cbMe(),v=fwdW(),top=me?me.H*.8:2;if(u<.5){const w=[VEH.x+v[0]*VEH.v*.18,0,VEH.z+v[1]*VEH.v*.18],k=q.k?Math.min(1,dt*6):1;q.k=1;q.p[0]+=(w[0]-q.p[0])*k;q.p[2]+=(w[2]-q.p[2])*k;const X=q.p[0]-O.x,Z=q.p[2]-O.z,m=Math.hypot(X,Z)||1,r=clamp(m,8,20)/m;q.p[0]=O.x+X*r;q.p[2]=O.z+Z*r;}
 const P=q.p,g=groundH(P[0],P[2]),y=g+top*.55,H=g+11;if(u<.52){const e=smooth(u/.52);f.p=[lerp(q.o[0],lerp(O.x,P[0],.8),e),lerp(q.o[1],H,Math.sin(e*Math.PI/2)),lerp(q.o[2],lerp(O.z,P[2],.8),e)];}else if(u<.6){const e=(u-.52)/.08,k=e*e;f.p=[lerp(lerp(O.x,P[0],.8),P[0],k),lerp(H,y,k),lerp(lerp(O.z,P[2],.8),P[2],k)];}else if(u<.72)f.p=[P[0],y,P[2]];else{const e=smooth((u-.72)/.28),J=f.J[3],c=Math.cos(O.h),s=Math.sin(O.h),X=O.x+J[0]*c-J[2]*s,Z=O.z+J[0]*s+J[2]*c;f.p=[lerp(P[0],X,e),lerp(y,groundH(X,Z),e)+Math.sin(e*Math.PI)*3,lerp(P[2],Z,e)];}
 if(b<.6&&u>=.6&&me){const l=cbToL(cbMeS(),[P[0],0,P[2]]),ex=Math.max(0,Math.abs(l[0])-me.hl),ez=Math.max(0,Math.abs(l[2])-me.hw);if(Math.hypot(ex,ez)<1.1){const o={me,l,hl:me.hl,hw:me.hw};wldDmg(O,me,Math.random()<.5?'T':wldZone(o),O.K.atk.d,O.K.atk.p,'脚');dmgBurst([P[0],y,P[2]],1);bjSound(.9);VEH.v*=.8;}else{wldPuff({x:P[0],y:g,z:P[2]},10,2);bjSound(.4);}}
 if(q.t>=T){O.sk=null;f.e=1;O.cd=1.2+Math.random()*1.4;}}
{const h=huStep;huStep=function(O,dt){return O.K.vg?vgStep(O,dt):h(O,dt);};const s=cbStep;cbStep=function(dt){vgLive(dt);return s(dt);};}
