'use strict';
/* ==== パワードスーツ11着（作者の絵11枚。2026-12-26） ====
   人が着る装備。形は img/suit/sNN.bin（近く用 約45,000面と、遠く用 約12,000面。gzip）、選ぶ絵は sNN.webp（背景なしの正面）。使うときに初めて読む。
   作る道具は voxel-tools の suit_body（game/exp.js が書き出す）。元の形の中の場所：着る人の左が +X、上が +Y、前が +Z、1単位＝2.5mm。ゲームは前が +x、右が +z（m）。
   体の節（腰・胸・頭・腕・手・脚・足）ごとに分けてあり、節を行列で回して歩く・座る・作業する。人の体は描かない（鎧と中の機械が全身をおおうため）。
   色は16の部位ごとに変えられる。筆の線・くぼみの影・ふちの線は、描くときに計算で付ける（GL_SU）。描き方は人と同じく専用の物（PU）で、車両の描き方は重くしない。
   だれが持って着るか・性能・値段・外の行動は js/suit-gear.js */
const SUVER='20261226b',SUU=.0025,SUCOL='#c8ad7f';
const SUPART=['かぶと','面','目とレンズ','肩当て','胸','背中','前後の垂れ','もも当て','すね当て','前腕','手','足','中の機械','鋲','中の布と管','金具'];
const SUBN=['hp','to','hd','ua','fa','ha','th','sh','ft'];
/* ---- 描き方 ---- */
const VS_SU=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aE;
uniform mat4 uVP,uModel;out vec3 vCol,vWorld,vNor,vLoc,vSP;out float vKind,vHole;out vec2 vTx,vSU,vSE;flat out ivec2 vSI;out vec4 vHum;
void main(){vec4 w=uModel*vec4(aP,1.);vWorld=w.xyz;vNor=mat3(uModel)*aN;vSP=aP/32.;vLoc=vSP*.0025;vSU=aU/8.;vSE=vec2(aE.x*.25,aE.y/255.);int k=int(aE.z+.5);vSI=ivec2(k&15,k>>4);
 vCol=vec3(.5);vKind=(k>>4&2)>0?.07:.03;vHole=0.;vTx=vec2(0.);vHum=vec4(0.,0.,0.,-9.);gl_Position=uVP*w;}`;
const GL_SU=`
in vec3 vSP;in vec2 vSU,vSE;flat in ivec2 vSI;uniform vec3 uSuC[16];
float suH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// 短い筆の線。u は面の上の長さ
float suS(vec2 u,vec2 cell,float den,float len,float wd,float tilt,float seed,float px){float v=0.;vec2 i0=floor(u/cell);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 i=i0+vec2(a,b);if(suH(i+seed)>den)continue;vec2 d=u-(i+.5+(vec2(suH(i+seed+3.1),suH(i+seed+7.7))-.5)*.9)*cell;float an=tilt+(suH(i+seed+1.7)-.5)*1.1,L=len*(.5+.9*suH(i+seed+5.3));vec2 t=vec2(sin(an),cos(an));float s=dot(d,t),w=wd*(1.-.65*abs(s)/L);v=max(v,smoothstep(w+px*.7,max(w-px*.5,0.),abs(dot(d,vec2(t.y,-t.x))))*step(abs(s),L));}return v;}
vec3 suA(inout vec3 n){int ci=vSI.x,fl=vSI.y;bool dk=(fl&1)>0,gs=(fl&2)>0,rc=(fl&8)>0;float px=max(length(dFdx(vSP)),length(dFdy(vSP))),e=vSE.x,ao=vSE.y,id=float(ci)*3.7;
 vec3 b=uSuC[ci];float nz=vn(vSP*.05)*.6+vn(vSP*.13+7.)*.4,nf=vn(vSP*.34+3.);
 // 打ち出しの、ゆるい凹凸
 if(!gs&&px<3.){float h=(nf*.7+vn(vSP*.8)*.3)*(ci==13?.5:1.);vec3 X=dFdx(vWorld),Y=dFdy(vWorld),R1=cross(Y,n),R2=cross(n,X);float D=dot(X,R1);vec3 g=sign(D)*(dFdx(h)*R1+dFdy(h)*R2);n=normalize(abs(D)*n-g*.0042*(1.-smoothstep(1.2,3.,px)));}
 vec3 a=b*(.90+.18*nz)*(.97+.06*nf);
 // すり切れて明るいふちと、くぼみにたまった影
 if(!rc&&!dk&&!gs)a=mix(a,min(b*1.22+.03,1.),(1.-smoothstep(1.4,4.6+px,e))*(.30+.35*nf));
 a*=mix(vec3(1.),vec3(.40,.37,.36),smoothstep(.90,.35,ao));a=mix(a,vec3(.13,.115,.105),smoothstep(.42,.10,ao+(nf-.5)*.12)*.8);
 if(gs){a=b*mix(.34,.75,clamp(n.y*.5+.5,0.,1.));}
 if(dk)a*=gs?.26:.44;if(rc)a*=.55;
 if(!gs&&!dk){float ha=0.,sf=1.-smoothstep(.45,1.5,px),oc=smoothstep(.95,.55,ao);vec2 u=vSU;
  if(sf>.01){if(ci==12)ha=suS(u,vec2(8.,9.),.2+.3*oc,2.6,.36,.2,id,px);else if(ci!=13){float cl=smoothstep(.46,.66,vn(vec3(u*.035,id)));ha=suS(u,vec2(9.,12.),.03+.45*cl+.35*oc,3.4,.5,.25,id,px);ha=max(ha,smoothstep(px*.9+.35,0.,abs(e-7.8-1.6*(vn(vec3(u*.12,id))-.5)))*step(.4,vn(vec3(u*.09,id+3.)))*.75);}}
  a=mix(a,vec3(.17,.15,.13),ha*.8*sf);a*=1.-.07*(1.-sf)*(ci==13?0.:1.);
  // 部品のふちの墨の線
  float w=max(1.1,px*.75);if(!rc&&ci!=13)a=mix(a,vec3(.10,.085,.075),(1.-smoothstep(w*.55,w*1.25,e))*min(1.,1.6/max(px,.01))*.9);}
 return a;}`;
const FS_SU=fsKind(FS_MAIN,'SUIT').replace('//@MTL_F',()=>GL_SU).replace(/#ifdef K_LAND\n    c=a\*sh\*uLight;/,m=>'#ifdef K_SUIT\n    a=suA(n);sh=.56+.44*max(0.,dot(n,uLD));\n#endif\n'+m);
let suPre=0;
function suReady(){if(PU)return true;if(!gl)return false;if(!suPre){suPre=1;glPre(VS_SU,FS_SU,null,1);}const p=GLPRE.get(VS_SU+FS_SU);if(!p||glWait(p))return false;PU=mkProg(VS_SU,FS_SU);if(LAND.s)ldSmp(PU);gl.useProgram(PM.p);return false;}
/* ---- 形 ---- */
const SUA={};// 読みこんだ着 {st:1 読みこみ中・2 使える・3 失敗, L:[近く用,遠く用], J}
async function suRead(k){const r=await fetch(`img/suit/s${String(k).padStart(2,'0')}.bin?v=${SUVER}`);if(!r.ok)throw new Error(r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
function suMake(k,B){const n0=new Uint32Array(B,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,n0)));let o=4+n0;const tk=(T,n)=>{const a=new T(B,o,n);o+=Math.ceil(a.byteLength/4)*4;return a;};
  const S=SUA[k],J={};let lo=1e9;
  S.L=H.L.map(({nv,ni,seg})=>{const P=tk(Int16Array,nv*3),U=tk(Int16Array,nv*2),X=tk(Int32Array,ni),N=tk(Int8Array,nv*3),E=tk(Uint8Array,nv*4),D=new ArrayBuffer(nv*20),s=new Int16Array(D),b=new Int8Array(D),u=new Uint8Array(D);
    for(let q=0;q<3;q++)for(let i=0,p=0;i<nv;i++){s[i*10+q]=p=(p+P[q*nv+i])<<16>>16;b[i*20+8+q]=N[q*nv+i];}for(let q=0;q<2;q++)for(let i=0,p=0;i<nv;i++)s[i*10+6+q]=p=(p+U[q*nv+i])<<16>>16;for(let q=0;q<4;q++)for(let i=0,p=0;i<nv;i++)u[i*20+16+q]=p=(p+E[q*nv+i])&255;
    const I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);for(let i=0,p=0;i<ni;i++)I[i]=p+=X[i];
    for(const [g,a,n] of seg)if((g&15)===8)for(let i=a;i<a+n;i++)lo=Math.min(lo,s[I[i]*10+1]);
    const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,D,gl.STATIC_DRAW);[[0,3,gl.SHORT,0],[1,3,gl.BYTE,8],[2,2,gl.SHORT,12],[3,4,gl.UNSIGNED_BYTE,16]].forEach(([l,n,t,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,false,20,f);});
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return{v,t:nv>65535?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,b:nv>65535?4:2,seg:seg.map(([g,a,n])=>[SUBN[g&15]+((g&15)<3?'':g>15?'R':'L'),a,n]),ni};});
  S.y0=lo/32;const P=(p,e)=>[p[2]*SUU,(p[1]-S.y0)*SUU,(e==='L'?-1:1)*p[0]*SUU],K=H.J;for(const e of['L','R'])for(const [a,b] of[['hip','hip'],['kn','knee'],['an','ankle'],['sh','shoulder'],['el','elbow'],['wr','wrist']])J[a+e]=P(K[b],e);
  J.wa=P([0,K.hip[1]+55,K.hip[2]],'R');J.hd=P([0,K.shoulder[1]+22,K.shoulder[2]],'R');S.J=J;
  const c=SUU/32;S.M=new Float32Array([0,0,-c,0, 0,c,0,0, c,0,0,0, 0,-S.y0*SUU,0,1]);S.st=2;}
function suLoad(k){let a=SUA[k];if(a&&!(a.st===3&&Date.now()-a.t>8000))return a;a=SUA[k]={st:1};suRead(k).then(B=>suMake(k,B)).catch(e=>{console.warn('スーツの形を読めませんでした',k,e);a.st=3;a.t=Date.now();});return a;}
const suGot=k=>suReady()&suLoad(k).st===2&&!!PU;
/* ---- 姿勢 ---- */
const suX=(...A)=>A.reduce((a,b)=>M4.mul(a,b)),suRz=a=>axisRot([0,0,1],a),suRx=a=>axisRot([1,0,0],a),suAt=(p,R)=>suX(M4.tr(...p),R,M4.tr(-p[0],-p[1],-p[2])); // 点 p を軸に回す
const suPt=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];
const suSc=q=>{const m=M4.id();m[0]=m[5]=m[10]=q;return m;};
/* 節ごとの行列 {節:行列}。p＝{kind:'stand'（絵の姿そのまま）|'walk'|'sit'|'work'|'ready'（身構える）|'kneel'（片ひざ）|'dig'（つるはし）, ph}。hip＝腰の高さ */
function suPose(k,p){p=p||{};const J=SUA[k].J,kd=p.kind||'stand',ph=p.ph||0,I=M4.id(),M={};M.hip=(J.hipR[1]+J.hipL[1])/2;if(kd==='stand'){M.all=I;return M;}
  const ag=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1]),az=(a,b)=>Math.atan2(b[2]-a[2],a[1]-b[1]),sw=Math.sin(ph);let up=-9;
  for(const e of['R','L']){const s=e==='R'?-1:1,hp=J['hip'+e],kn=J['kn'+e],an=J['an'+e],h0=ag(hp,kn),g0=ag(kn,an),z0=az(hp,kn),sd=e==='R'?1:-1;let h,q,sp=.07,fp=0;
    if(kd==='walk'){h=s*sw*.45+.06;q=-.16-.55*Math.max(0,Math.cos(ph+(s>0?0:Math.PI)));}else if(kd==='sit'){h=1.5;q=-1.5;sp=.16;}else if(kd==='kneel'){h=s>0?1.4:-.1;q=s>0?-1.4:-1.42;sp=.1;if(s<0)fp=-.75;}else if(kd==='ready'||kd==='dig'){h=s>0?.5:-.22;q=s>0?-.55:-.25;sp=.2;}else{h=h0;q=g0-h0;sp=z0*sd;}
    const T=suAt(hp,suX(suRx(-(sp*sd-z0)),suRz(h-h0))),S=suX(T,suAt(kn,suRz(q+h0-g0))),F=suX(S,suAt(an,suRz(-(h+q-g0)+fp)));M['th'+e]=T;M['sh'+e]=S;M['ft'+e]=F;up=Math.max(up,kd==='kneel'&&s<0?.13-suPt(S,kn)[1]:an[1]-suPt(F,an)[1]);}
  const B=M4.tr(0,kd==='work'?0:up,0),ln=kd==='ready'?.1:kd==='walk'?.05:kd==='dig'?.22+.16*sw:0,TO=suX(B,suAt(J.wa,suRz(-ln)));for(const n in M)if(n!=='hip')M[n]=suX(B,M[n]);M.hp=B;M.to=TO;M.hd=suX(TO,suAt(J.hd,suRz(ln*.7)));
  for(const e of['R','L']){const s=e==='R'?-1:1,sd=e==='R'?1:-1,sh=J['sh'+e],el=J['el'+e],wr=J['wr'+e],s0=ag(sh,el),f0=ag(el,wr),a0=az(sh,el)*sd;let a,l,ab;
    if(kd==='walk'){a=-s*sw*.4;l=.4;ab=.28;}else if(kd==='sit'){a=.4;l=1;ab=.24;}else if(kd==='work'){a=.5+.08*Math.sin(ph+(s>0?1:0));l=1;ab=.2;}else if(kd==='ready'){a=s<0?.45:.2;l=s<0?1:.6;ab=.28;}else if(kd==='dig'){a=1.15-.75*sw;l=.75;ab=.12;}else{a=s>0?.6:.1;l=s>0?.9:.35;ab=.24;}
    const A=suX(TO,suAt(sh,suX(suRx(-(ab-a0)*sd),suRz(a-s0)))),F=suX(A,suAt(el,suRz(l+s0-f0)));M['ua'+e]=A;M['fa'+e]=M['ha'+e]=F;}
  M.hip+=B[13];return M;}
/* ---- 描く ---- [着の番号, 色（16色ぶんの数の並び）, 置く行列, 姿勢] の一覧 */
const SUCF=new WeakMap(),suColsOf=s=>{let f=SUCF.get(s);if(!f)SUCF.set(s,f=suCols(s.c));return f;}; // 色の並びは覚えておくだけで、保存する物には入れない
const suCols=c=>{const a=new Float32Array(48);for(let i=0;i<16;i++)hx(c&&c[i]||SUCOL).forEach((v,j)=>a[i*3+j]=v/255);return a;};
function suDrawGL(L,model,opt){if(!PU||!L.length)return;opt=opt||{};const u=PU.u,al=opt.alpha!=null?opt.alpha:GHOSTA;gl.useProgram(PU.p);gl.uniform1f(u.uAlpha,al);gl.uniform4fv(u.uTint,opt.tint||[0,0,0,0]);if(al>=1)gl.disable(gl.BLEND);
  for(const [k,c,M,PO] of L){const S=SUA[k];if(!S||S.st!==2)continue;const W=M4.mul(model||MODEL_ID,M),d=Math.hypot(W[12]-eye[0],W[13]+1-eye[1],W[14]-eye[2]),G=S.L[!opt.near&&(LAND.inV||L.length>4&&d>5||d>9)?1:0];gl.uniform3fv(u['uSuC[0]'],c);gl.bindVertexArray(G.v);
    if(PO.all){gl.uniformMatrix4fv(u.uModel,false,suX(W,PO.all,S.M));gl.drawElements(gl.TRIANGLES,G.ni,G.t,0);}
    else for(const [g,a,n] of G.seg){gl.uniformMatrix4fv(u.uModel,false,suX(W,PO[g],S.M));gl.drawElements(gl.TRIANGLES,n,G.t,a*G.b);}
    if(PERF.on){PERF.calls+=PO.all?1:G.seg.length;PERF.tris+=G.ni/3;if(PERF.main&&PERF.cat)PERF.byCat[PERF.cat]=(PERF.byCat[PERF.cat]||0)+G.ni/3;}}
  if(al>=1)gl.enable(gl.BLEND);gl.useProgram(PM.p);gl.bindVertexArray(null);}
/* ---- 乗組員が着た姿 ---- 眠るとき・入浴中・天井が1.8m以下の部屋では脱いだ姿。形がまだ届いていないときは、人のまま描く */
const SUSC=.95; // 部屋の中で動けるよう、少し小さくする（背の高さ約1.9〜2.1m）
let suOf=()=>null; // だれが何を着ているか：{k,c}（js/suit-gear.js）
const suOn=cr=>{const s=suOf(cr);return s&&cr.pose!=='sleep'&&crewLow(cr).sp>=.8&&!hmBathOf(cr)&&suGot(s.k)?s:null;};
{const _c=crewParts;crewParts=function(cr,out){const s=suOn(cr);if(!s)return _c.apply(this,arguments);const q=crewLow(cr),[wx,wz]=g2w(cr.px,cr.pz),sit=cr.pose==='sit',z=SUSC*(q.sp<1?.9:1),PO=suPose(s.k,{kind:sit?'sit':cr.pose==='walk'||cr.pose==='climb'?'walk':cr.pose==='work'?'work':'stand',ph:cr.phase||0});
  let y0=FY+cr.wy+cr.py+(q.dy||0);if(sit)y0+=.16-z*PO.hip;(out._suits||(out._suits=[])).push([s.k,suColsOf(s),suX(M4.tr(wx,y0,wz),axisRot([0,1,0],Math.atan2(-cr.face[1],cr.face[0])),suSc(z)),PO]);cr._head=[wx,y0+(sit?1.6:2.1)*z,wz];};}
{const _d=dynMesh;dynMesh=function(name,parts){const m=_d.apply(this,arguments);m._suits=parts._suits||null;return m;};}
{const _m=drawMesh;drawMesh=function(m,model,opt){const r=_m.apply(this,arguments);if(m._suits)suDrawGL(m._suits,model,opt);return r;};}
