'use strict';
/* ==== クラガリワタリ（作者の決定 2026-12-28：タラバガニ型・目なし・白青・背に薄紫の結晶・槍のような長いハサミ。空洞を上下左右に動き回り、ハサミで突き刺す） ====
   ・体の中心 c を、岩からいつも同じ離れぐあい（HC）に保って進める。足場の向き n は岩の表の傾きから出すので、床・柱・壁・天井を切れ目なく渡れる
   ・目がない。車両が走る・撃つと出る振動（DPZ.no の場所）をたどる。止まって静かにすると見失い、前にいた所のまわりを探す。音の杭が鳴っている間は、そちらへ引かれる
   ・戦いの山：初めは天井から突く → 体力が2/3を切ると、柱と壁を渡りながら続けて突く → 1/3を切ると床へ落ち、腹が上を向く。脚を撃ち続けても落ちる
   ・強さは決まった値（作者の決定）。制限いっぱいの標準の車両で5〜8分を目安に、武器や傷みの仕組みを変えたら DPB を測り直す */
const DPB={hp:16000,mm:40,bmm:12,belly:2.2,leg:1300,d:24,p:95,HC:5.4,v:[27,32,28],wind:[1.7,1.4,1.5],gap:[3,2.2,2.4],down:9};
{const K={n:'クラガリワタリ',base:'kudo',sc:1,sat:1.1,pal:0,lv:1,gi:1,deep:1,wl:1,md:'gd',see:0,A:3,walk:8,run:12,num:[1,1],cap:1,rate:0,hp:DPB.hp,mm:DPB.mm,meat:0,kara:0,rare:0,hl:5.6,hw:5.6,H:8,cl:2,low:1,cyc:12,w:0,B:[5.6,5.6,8],lost:1e9,far:1e4,zn:{F:'顔',B:'尻',L:'左の殻',R:'右の殻',T:'甲羅',GL:'左の脚',GR:'右の脚'}};
 // 荒野の群れや試験の一覧には出さない（数え上げに入らない形で足す）
 for(const T of[WLDK,HUK,WLDH,WLDP])Object.defineProperty(T,'kudo',{value:T===WLDH?()=>0:T===WLDP?WLDP.oobasami||Object.values(WLDP)[0]:K,enumerable:false});}
const dpDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],dpAdd=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dpLen=a=>Math.hypot(a[0],a[1],a[2]);
const dpTan=(d,n)=>dpAdd(d,n,-dpDot(d,n)); // 足場に沿う向きだけにする
const dpRotV=(v,ax,t)=>{const c=Math.cos(t),s=Math.sin(t),k=dpDot(ax,v)*(1-c),x=wldX(ax,v);return[0,1,2].map(i=>v[i]*c+x[i]*s+ax[i]*k);};
// a を b へ、最大 t（ラジアン）だけ回す
function dpTurn(a,b,t){const c=clamp(dpDot(a,b),-1,1),g=Math.acos(c);if(g<1e-4)return a;let x=wldX(a,b);if(dpLen(x)<1e-3)x=Math.abs(a[1])<.9?wldX(a,[0,1,0]):[1,0,0];return norm(dpRotV(a,norm(x),Math.min(g,t)));}
const dpMat=(f,n,o)=>{const s=wldX(f,n);return new Float32Array([f[0],f[1],f[2],0,n[0],n[1],n[2],0,s[0],s[1],s[2],0,o[0],o[1],o[2],1]);};
const dpInv=(B,p)=>{const d=[p[0]-B[12],p[1]-B[13],p[2]-B[14]];return[d[0]*B[0]+d[1]*B[1]+d[2]*B[2],d[0]*B[4]+d[1]*B[5]+d[2]*B[6],d[0]*B[8]+d[1]*B[9]+d[2]*B[10]];};
const dpFl=p=>dpY(p[0],p[2]);
/* ---- 出す ---- */
function dpFoe(u,v,up=1){const[x,z]=dpW(u,v),O=huMake('kudo',x,z),y=dpY(x,z),q=dpRay([x,y+6,z],[0,up,0],50);O.n=[0,-up,0];O.c=q?dpAdd(q,O.n,DPB.HC):[x,y+DPB.HC,z];O.f=[-1,0,0];O.hp=DPB.hp;O.st='sleep';O.t=0;O.dg=1;O.ph=1;O.lgd=0;O.wp=[];O.gap=2;O.feet=null;O.lift=0;O.tilt=0;O.arm={k:0};O.spd=0;O.nst=0;HU.L=[O];HU.tc=[['kudo',1]];HU.wait=0;HU.k='kudo';dpSync(O);return O;}
function dpSync(O){O.x=O.c[0];O.z=O.c[2];O.y=O.c[1]-5;if(Math.hypot(O.f[0],O.f[2])>.2)O.h=Math.atan2(O.f[2],O.f[0]);O.pt=O.rl=0;}
/* ---- 行き先 ---- */
const dpLvl=O=>O.n[1]<-.55?2:O.n[1]>.55?0:1; // 0 床・1 柱や壁・2 天井
const dpPil=p=>{const w=dpW(p.u,p.v);return w;};
// h のまわりの、足場 l の場所。見つからなければ null
function dpSeat(h,l,R=[7,17],hall=2){for(let i=0;i<14;i++){const a=Math.random()*6.283,r=R[0]+Math.random()*(R[1]-R[0]),x=h[0]+Math.cos(a)*r,z=h[2]+Math.sin(a)*r,H=DPH[hall],e=((x-DPZ.x0-H[0])/H[2])**2+((z-DPZ.z0-H[1])/H[3])**2;if(e>.72)continue;const y=dpY(x,z);if(dpD(x,y+8,z)<5)continue;
  if(l===0)return[x,y+DPB.HC,z];const q=dpRay([x,y+8,z],[0,1,0],40);if(q)return dpAdd(q,[0,-1,0],DPB.HC);}return null;}
function dpSeatP(h,hall=2){const L=DPP.filter(p=>p.h===hall).map(p=>{const w=dpPil(p);return[p,Math.hypot(w[0]-h[0],w[1]-h[2])];}).filter(a=>a[1]>8&&a[1]<34).sort((a,b)=>a[1]-b[1]).slice(0,3);if(!L.length)return null;const p=L[Math.random()*L.length|0][0],w=dpPil(p),a=Math.atan2(h[2]-w[1],h[0]-w[0])+cbRnd(-.6,.6),r=p.r+DPB.HC;return{p,c:[w[0]+Math.cos(a)*r,DPZ.h0+dpBase(p.u)+cbRnd(9,15),w[1]+Math.sin(a)*r]};}
// 足場が変わるときは、いちばん近い柱を伝って上り下りする
function dpRoute(O,g,l,P,hall=2){const l0=dpLvl(O),W=[];if(l0!==l||l===1){let b=P,m=1e9;if(!b)for(const p of DPP){if(p.h!==hall)continue;const w=dpPil(p),d=Math.hypot(w[0]-O.c[0],w[1]-O.c[2])+Math.hypot(w[0]-g[0],w[1]-g[2]);if(d<m){m=d;b=p;}}
  const w=dpPil(b),fl=DPZ.h0+dpBase(b.u),a0=Math.atan2(O.c[2]-w[1],O.c[0]-w[0]),a1=Math.atan2(g[2]-w[1],g[0]-w[0]),da=cbWrap(a1-a0),Y=[6.5,13,20],at=(t,y,e)=>{const a=a0+da*t,r=b.r+DPB.HC+e;return[w[0]+Math.cos(a)*r,fl+y,w[1]+Math.sin(a)*r];};
  if(l0===0)W.push(at(0,6.5,2),at(.4,13,0));else if(l0===2)W.push(at(0,20,2),at(.4,13,0));if(l===2)W.push(at(.8,19.5,1));if(l===0)W.push(at(.8,7,1));}W.push(g);O.wp=W;O.wt=0;}
function dpGoal(O){const fw=fwdW(),ld=O.src==='veh'&&!O.lost?clamp((VEH.v||0)*Math.min(2.2,.8+dpLen(wldV(O.hear||O.c,O.c))/30),-46,46):0,h=O.hear?[O.hear[0]+fw[0]*ld,O.hear[1],O.hear[2]+fw[1]*ld]:O.c,ph=O.nst,r=Math.random();let l=ph===0?(r<.8?2:1):ph===1?(r<.42?1:r<.8?2:0):(r<.5?0:r<.8?1:2);
 O.climb=l===1||dpLvl(O)!==l;if(l===1){const s=dpSeatP(h);if(s)return dpRoute(O,s.c,1,s.p);l=2;}const g=dpSeat(h,l,l?[5,15]:[13,20])||dpSeat(h,l,[4,26]);if(g)dpRoute(O,g,l);else O.wp=[];}
/* ---- 進む ---- */
function dpWalk(O,dt,v){let mv=0;if(O.wp.length){const w=O.wp[0],D=wldV(w,O.c),t=dpTan(D,O.n),m=dpLen(t);O.wt+=dt;if(m<2.2||dpLen(D)<4||O.wt>7){O.wp.shift();O.wt=0;}else{let g=norm(t);if(dpLvl(O)!==1&&!O.climb){/* 柱を登る用がないときは、柱をよけて回る */const u=O.c[0]-DPZ.x0,v=O.c[2]-DPZ.z0;for(const p of DPP){const a=u-p.u,b=v-p.v,q=Math.hypot(a,b)-p.r;if(q<13){const k=1.5*(1-Math.max(0,q-3)/10),m=Math.hypot(a,b)||1;let e=[a/m,0,b/m];const s=-g[2]*e[0]+g[0]*e[2]>0?1:-1;e=[e[0]*.7-e[2]*0+(-g[2])*s*.7,0,e[2]*.7+g[0]*s*.7];g=norm(dpAdd(g,dpTan(e,O.n),k));}}}O.f=dpTurn(O.f,g,dt*2.6);mv=v*Math.max(.15,dpDot(O.f,g));}}
 O.spd+=(mv-O.spd)*Math.min(1,dt*4);const n=Math.max(1,Math.ceil(O.spd*dt/.5));for(let i=0;i<n;i++){O.c=dpAdd(O.c,O.f,O.spd*dt/n);dpCling(O,dt/n);}O.v=O.spd;}
// 岩から決まった離れぐあいに直し、足場の向きを合わせる
function dpCling(O,dt){const d=dpD(...O.c),g=norm(dpG(...O.c,2.4));O.n=dpTurn(O.n,g,dt*2.4);O.c=dpAdd(O.c,g,(DPB.HC-d)*Math.min(1,dt*7));O.f=norm(dpTan(O.f,O.n));}
/* ---- 足 ---- 6本を3本ずつの組で運ぶ。岩に当たる所へ、足先を置く */
function dpFrame(O){let f=O.f,n=O.n;const o=dpAdd(O.c,n,-DPB.HC+O.lift);if(O.tilt>.01&&O.aim){const d=norm(wldV(O.aim,O.c)),ax=wldX(f,d);if(dpLen(ax)>.02){const a=Math.min(Math.acos(clamp(dpDot(f,d),-1,1))*.55,.75)*O.tilt,x=norm(ax),c=dpAdd(o,n,DPB.HC),oc=wldV(o,c);f=dpRotV(f,x,a);n=dpRotV(n,x,a);const q=dpAdd(c,dpRotV(oc,x,a));return O.B=dpMat(f,n,q);}}return O.B=dpMat(f,n,o);}
function dpFeet(O,dt){const H=WILD.D.kudo;if(!H||H===1||!H.nm)return;const B=O.B;if(!O.feet){O.feet=[];for(const s of['R','L'])for(let g=0;g<3;g++){const J=H.J['leg'+s+g];O.feet.push({J,f:J[5],i:[0,1,2,3,4].map(q=>H.nm.indexOf('leg'+s+g+'_'+q)),q:(g+(s==='L'?1:0))%2,u:1,p:null,o:null,g:null});}}
 const air=O.st==='fall'||O.st==='down'||O.st==='flip'||O.dead,sw=[0,0];for(const f of O.feet)if(f.u<1)sw[f.q]=1;
 O.fk=((O.fk||0)+1)%6;O.feet.forEach((f,i)=>{if(air){// 落ちている間は、脚を腹の上へ縮めてもがく
   const w=O.dead?0:Math.sin(ANIMT*7+i*2.1),t=[f.f[0]*.62+w*.8,-2.2+w*1.6+(O.st==='flip'?2:0),f.f[2]*.6],T=wldAp(B,t);f.p=f.p?dpAdd(f.p,wldV(T,f.p),Math.min(1,dt*7)):T;f.u=1;f.g=null;return;}
  if(!f.p||i===O.fk||i===(O.fk+3)%6){const a=wldAp(B,[f.J[0][0]*1.4,6.4,f.J[0][2]*1.4]),b=wldAp(B,[f.f[0]+(O.spd>1?O.spd*.16:0),0,f.f[2]]),d=wldV(b,a),m=dpLen(d),q=dpRay(a,d.map(v=>v/m),m*1.3,1);f.g=q||b;}
  if(!f.p)f.p=f.g;const e=Math.hypot(...wldV(f.p,f.g));if(f.u>=1&&e>(O.spd>1?3:1.2)&&!sw[1-f.q]){f.u=0;f.o=f.p;sw[f.q]=1;}
  if(f.u<1){f.u=Math.min(1,f.u+dt/(O.spd>1?.24:.36));const s=smooth(f.u);f.p=dpAdd(dpAdd(f.o,wldV(f.g,f.o),s),O.n,Math.sin(f.u*Math.PI)*2.3);if(f.u>=1&&O.spd>2&&Math.random()<.35)CB.fx.push({x:f.p[0],y:f.p[1],z:f.p[2],r:.5,gr:1.6,col:[.42,.40,.42],a:.5,life:1,max:1,vy:O.n[1]<0?-3:.3});}});}
/* ---- ハサミ ---- ひじを折って構え、伸ばして突く。先が狙いの向きになるよう、肩ごと回して合わせる */
function dpArm(O,s){const H=WILD.D.kudo,A=H.J['arm'+(s>0?'R':'L')],R=O.arm,on=R.k&&R.s===s,ix=(o)=>wldArm(A,s,o),tip=m=>wldAp(m[2],A.ft),down=O.st==='down'||O.st==='fall'||O.dead;
 const q=down?{sp:-10+Math.sin(ANIMT*5+s)*8,ey:34,wp:-10}:{sp:7+Math.sin(ANIMT*1.7+s)*3,ey:26+Math.sin(ANIMT*1.1+s*2)*5,sy:4,wp:-6,jw:6+Math.sin(ANIMT*2.3+s)*5};if(!on||!O.aim)return ix(q);
 const T=dpInv(O.B,R.p||O.aim),D=wldV(T,A.sh),m=dpLen(D),rc=o=>dpLen(wldV(tip(ix(o)),A.sh)),fold=r=>{let a=0,b=125;for(let i=0;i<8;i++){const c=(a+b)/2;rc({ey:c})>r?a=c:b=c;}return(a+b)/2;};
 // 構え：近くへ引く → 突く：狙いまで伸ばす → 抜く
 const full=rc({ey:0}),r=R.r<1?Math.min(m,full)*(1-.52*R.r0)+(R.x||0)*0:0,want=clamp(Math.min(m,full)*(R.k==='wind'?1-.5*smooth(R.u):R.k==='stab'?.5+.5*R.u*R.u:R.k==='hold'?1:1-.35*smooth(R.u)),6,full),o={ey:fold(want),jw:R.k==='wind'?34*smooth(R.u):R.k==='stab'?34*(1-R.u):0},M=ix(o),d0=norm(wldV(tip(M),A.sh)),d1=norm(D),w=R.k==='wind'?smooth(Math.min(1,R.u*1.6)):R.k==='pull'?1-smooth(R.u):1;let x=wldX(d0,d1);
 const L=dpLen(x);if(L<1e-3)return M;const Q=wldRo(A.sh,norm(x),Math.acos(clamp(dpDot(d0,d1),-1,1))*w);return M.map(k=>M4.mul(Q,k));}
/* ---- 振動 ---- */
function dpHear(O,dt){const mv=Math.abs(VEH.v||0)>.6,p=[VEH.x,VEH.y+1.5,VEH.z],S=DPZ.stake;if(S&&S.on>0){O.hear=[S.x,dpY(S.x,S.z)+.6,S.z];O.src='stake';O.quiet=0;return;}
 if(mv||CB.fire&&DPZ.seen){O.hear=p;O.src='veh';if(O.quiet>2.6&&O.lost){O.lost=0;}O.quiet=0;return;}O.quiet=(O.quiet||0)+dt;
 if(O.quiet>2.6&&!O.lost){O.lost=1;O.src='';O.wp=[];if(!DPZ.told){DPZ.told=1;toast('音が止まり、クラガリワタリはこちらを見失いました');}}
 if(O.lost&&(O.lt=(O.lt||0)-dt)<0){O.lt=3.5;const a=Math.random()*6.283,r=16+Math.random()*16,h=[p[0]+Math.cos(a)*r,p[1],p[2]+Math.sin(a)*r];if(dpD(...h)>1)O.hear=h;}}
/* ---- 突く ---- */
// 突く所：走っている車両なら、刺さる時の場所を読む（速さ VEH.v は、1秒に進む長さ）。ハサミが届く長さで切る
function dpAim(O,t){const veh=O.src==='veh'&&!O.lost,f=fwdW(),me=veh&&cbMe(),k=veh?clamp((VEH.v||0)*t,-26,26):0,a=veh?[VEH.x+f[0]*k,VEH.y+(me?me.H*.62:2.5),VEH.z+f[1]*k]:O.hear.slice(),d=wldV(a,O.c),m=dpLen(d);return m>27?dpAdd(O.c,d,27/m):a;}
function dpAtk(O,dt){const R=O.arm,ph=O.nst;if(!R.k)return false;R.t+=dt;const me=cbMe();
 if(R.k==='wind'){R.u=clamp(R.t/R.T,0,1);const a=dpAim(O,Math.max(0,.5-R.u)*R.T*.5+.5*R.T+.16);/* 突く所は、構えの半分で決まる。床の影を見て、速さや向きを変えればよけられる */if(R.u<.5){const k=Math.min(1,dt*9);O.aim=dpAdd(O.aim,wldV(a,O.aim),k);}O.f=norm(dpTan(dpTurn(O.f,norm(dpAdd(dpTan(wldV(O.aim,O.c),O.n),O.f,.01)),dt*2.2),O.n));O.tilt+=(1-O.tilt)*Math.min(1,dt*3);
  if(R.t>=R.T){R.k='stab';R.t=0;R.p=O.aim.slice();bjSound(.6);}return true;}
 if(R.k==='stab'){R.u=clamp(R.t/.16,0,1);O.lift+=(2.6-O.lift)*Math.min(1,dt*16);if(R.u>=1){R.k='hold';R.t=0;dpStab(O,me);}return true;}
 if(R.k==='hold'){R.u=1;if(R.t>.42){R.k='pull';R.t=0;}return true;}
 R.u=clamp(R.t/.5,0,1);O.lift*=1-Math.min(1,dt*5);O.tilt*=1-Math.min(1,dt*4);if(R.u>=1){R.p=null;if(R.n>1){R.n--;dpWind(O,-R.s,R.n,.72);}else{R.k=0;O.gap=DPB.gap[ph]*(.75+Math.random()*.6);O.tilt=0;O.lift=0;if(Math.random()<.75)dpGoal(O);}}return true;}
function dpWind(O,s,n,k=1){DPZ.stabs=(DPZ.stabs||0)+1;O.arm={k:'wind',s,t:0,u:0,T:DPB.wind[O.nst]*k,n,p:null};O.aim=O.aim&&n<2?O.aim:O.hear.slice();O.wp=[];O.spd*=.3;}
// 届いた瞬間の当たり
function dpStab(O,me){const p=O.arm.p,S=wldAp(O.B,WILD.D.kudo.J['arm'+(O.arm.s>0?'R':'L')].sh),D=wldV(p,S),m=dpLen(D);if(m>30)return;const e=dpAdd(p,norm(D),1.4),l=cbToL(cbMeS(),e),b=me?[Math.max(0,Math.abs(l[0])-me.hl),Math.max(0,l[1]-me.H,-l[1]),Math.max(0,Math.abs(l[2])-me.hw)]:[9,9,9],hit=me&&dpLen(b)<1.5;
 for(let i=0;i<12;i++){const a=i/12*6.283;CB.fx.push({x:e[0]+Math.cos(a),y:Math.max(e[1],dpFl(e)+.3),z:e[2]+Math.sin(a),r:.6,gr:3,col:[.45,.42,.42],a:.6,life:1.1,max:1.1,vy:.8});}bjSound(1);dpShake(.5);
 if(hit){const u=D.map(v=>v/m),z=u[1]<-.72?'T':wldZone({l,hl:me.hl,hw:me.hw,me});wldDmg(O,me,z,DPB.d,DPB.p,'ハサミ');if(Math.random()<.35)wldDmg(O,me,'G'+cbSide(l[2]||.01,me.front),DPB.d*.35,DPB.p,'ハサミ');VEH.v*=.5;for(let i=0;i<3;i++)dmgBurst([e[0]+cbRnd(-1,1),e[1]+cbRnd(-.5,.8),e[2]+cbRnd(-1,1)],1);DPZ.hits=(DPZ.hits||0)+1;}
 const S0=DPZ.stake;if(S0&&S0.on>0&&Math.hypot(S0.x-e[0],S0.z-e[2])<2.2&&(S0.hit=(S0.hit||0)+1)>2){S0.on=0;DPZ.stake=null;DPZ.scd=8;toast('音の杭が、突き壊されました');}}
/* ---- 落ちる・起きる ---- */
function dpDrop(O,why){O.arm={k:0};O.tilt=O.lift=0;O.wp=[];O.st='fall';O.t=0;O.vy=0;O.lgd=0;O.spd=0;O.n0=O.n;const h=Math.hypot(O.c[0]-VEH.x,O.c[2]-VEH.z);O.fx=h<13?norm([O.c[0]-VEH.x+.01,0,O.c[2]-VEH.z]).map(v=>v*(13-h)):[0,0,0];O.back=dpLvl(O)>0||O.nst===2;toast(why);}
function dpFall(O,dt){O.t+=dt;if(O.st==='fall'){O.vy+=16*dt;const y=dpFl(O.c)+3.6;let c=dpAdd(O.c,O.fx,dt*.8);if(dpD(...c)<3.4&&c[1]>y+2)c=O.c;c[1]-=O.vy*dt;O.n=dpTurn(O.n,[0,-1,0],dt*3.2);O.f=norm(dpTan(O.f,O.n));if(c[1]<=y){c[1]=y;O.st=O.dead?'dead':'down';O.t=0;bjSound(1);dpShake(1.4);for(let i=0;i<26;i++){const a=i/26*6.283;CB.fx.push({x:c[0]+Math.cos(a)*6,y:y-3,z:c[2]+Math.sin(a)*6,r:1.4,gr:5,col:[.42,.40,.42],a:.6,life:1.8,max:1.8,vy:1});}}O.c=c;return;}
 if(O.st==='down'||O.st==='dead'){O.n=dpTurn(O.n,[0,-1,0],dt*4);O.f=norm(dpTan(O.f,O.n));O.c[1]+=(dpFl(O.c)+3.6-O.c[1])*Math.min(1,dt*8);if(O.st==='down'&&O.t>DPB.down){O.st='flip';O.t=0;}return;}
 // 起き上がる
 O.n=dpTurn(O.n,[0,1,0],dt*4.2);O.f=norm(dpTan(O.f,O.n));O.c[1]+=(dpFl(O.c)+DPB.HC-O.c[1])*Math.min(1,dt*5);if(O.t>1){O.st='hunt';O.gap=1;O.feet&&O.feet.forEach(f=>{f.p=null;});dpGoal(O);}}
/* ---- 1コマ ---- */
function dpBoss(O,dt){O.dg=O.st==='sleep'||O.st==='pass'?1:0;
 {// 体当たり・腕・外の人の武器など、ほかの仕組みが付けた傷みを体力へ移す（床にいるときだけ届く）
  let s=0;for(const z in O.dmg.z)s+=O.dmg.z[z]||0;if(s>0){O.dmg.z={};if(Math.abs(O.c[1]-VEH.y)<11&&!O.dg)dpHurt(O,s*.6,O.st==='down'?'belly':'leg');}}
 if(O.dead)dpFall(O,dt);else if(O.st==='sleep'){O.spd=0;dpCling(O,dt);}
 else if(O.st==='pass'){dpWalk(O,dt,15);if(!O.wp.length){HU.L=[];DPZ.seen1=1;dpFoe(412,6);return;}}
 else if(O.st==='fall'||O.st==='down'||O.st==='flip')dpFall(O,dt);
 else{dpHear(O,dt);O.gap-=dt;if(!dpAtk(O,dt)){if((O.idle=(O.idle||0)-dt)<0&&(!O.wp.length||O.hear&&!O.lost&&dpLen(wldV(O.hear,O.c))>30)){O.idle=O.wp.length?2:1;dpGoal(O);}dpWalk(O,dt,DPB.v[O.nst]*(O.lost?.55:1));
   const q=O.hear&&dpAim(O,1),D=q?dpLen(wldV(q,O.c)):99,D0=O.hear?dpLen(wldV(O.hear,O.c)):99;if(O.gap<0&&D<26.5&&D0<46&&!(O.lost&&Math.random()>dt*.25)){const a=wldV(q,O.c),m=dpLen(a);if(!dpRay(O.c,a.map(v=>v/m),m-2.5,1.4))dpWind(O,Math.random()<.65?-1:1,O.nst===0?1:O.nst===1?1+(Math.random()*2.4|0):1+(Math.random()*2|0));else O.gap=.5;}}
  // 天井を渡るとき、石がこぼれる
  if(O.spd>5&&dpLvl(O)===2&&Math.random()<dt*(O.nst?1:.45))dpRock(O.c[0]+cbRnd(-6,6),O.c[2]+cbRnd(-6,6),cbRnd(.35,.8));}
 dpSync(O);dpFrame(O);dpFeet(O,dt);}
function dpHurt(O,d,part,p){if(O.dead||O.dg)return;const h0=O.hp/DPB.hp;O.hp-=d;const h=O.hp/DPB.hp;DPZ.dealt=(DPZ.dealt||0)+d;if(part==='leg')O.lgd+=d;
 if(O.hp<=0){O.hp=0;O.dead=true;O.left=1e9;O.q=1;DPZ.won=true;dpNote('won');dpDrop(O,'クラガリワタリを倒しました');cbFire(false);if(dpLvl(O)===0&&!O.back)O.vy=0;cbPanel();return;}
 const ns=h>2/3?0:h>1/3?1:2;if(ns>O.nst){O.nst=ns;if(ns===2&&!/fall|down|flip/.test(O.st)){dpDrop(O,'クラガリワタリが床へ落ちました。腹が狙えます');return;}toast('クラガリワタリの動きが速くなりました。柱と壁を渡って突いてきます');}
 if(O.lgd>DPB.leg&&!/fall|down|flip/.test(O.st))dpDrop(O,'脚が傷み、クラガリワタリが落ちました。腹が狙えます');}
{const h=huStep;huStep=function(O,dt){return O.K.deep?(DPZ.on&&dt>0?dpBoss(O,dt):0):h(O,dt);};const o=huOne;huOne=function(O,WM){return O.K.deep?dpFoeDraw(O,WM):o(O,WM);};
 const w=huWild;/* 空洞では、荒野の生き物は出ない */}
/* ---- 描く ---- */
function dpFoeDraw(O,WM){const S=wldReady('kudo');if(!S||!O.B||!O.feet)return;if(!HU.sh)dgSh();const H=WILD.D.kudo,m=H.nm.map(()=>null);for(const f of O.feet){const T=dpInv(O.B,f.p);wldLeg(f.J,T).forEach((M,q)=>{if(f.i[q]>=0)m[f.i[q]]=M;});}
 for(const s of[1,-1])dpArm(O,s).forEach((M,q)=>{const i=H.nm.indexOf('arm'+(s>0?'R':'L')+'_'+'MKPD'[q]);if(i>=0)m[i]=M;});
 const R=O.arm;if(R.k==='wind'&&O.aim){const u=R.u,g=dpFl(O.aim)+.14,r=(3.4-2*u);drawMesh(HU.sh,M4.mul(WM,M4.mul(M4.tr(O.aim[0],g,O.aim[2]),huSc(r,1,r))),{alpha:u<.5?.25:.7,noLines:1});}
 if(HU.sh&&O.n[1]>.5)for(const r of[1,.7])drawMesh(HU.sh,M4.mul(WM,M4.mul(M4.tr(O.c[0],dpFl(O.c)+.12,O.c[2]),huSc(8*r,1,8*r))),{alpha:.2,noLines:1});
 const G=M4.mul(WM,O.B),nr=wldNear(S,G,1);const U=wldSet(O,S,wldPk(m),nr);{/* 空洞の光：結晶の薄紫の照り返しと、車両の灯りの向きからの光 */const g=[eye[0]-G[12],eye[1]-G[13]+6,eye[2]-G[14]],d=dpLen(g),k=clamp(1.25-d/90,.35,1);gl.uniform3f(U.uAmb,.82,.78,1.02);gl.uniform3f(U.uSC,1.25*k,1.18*k,1.22*k);gl.uniform3f(U.uSun,g[0]/d,g[1]/d,g[2]/d);gl.uniform1f(U.uFogOn,0);WILD.fr=null;}gl.disable(gl.BLEND);wldDr(nr?S.G.near:S.G.far,G);gl.enable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(PM.p);}
/* ---- 弾の当たり ---- 体は箱、脚と腕は太い棒として調べる */
const DPBX=[[-6,2,-5.6],[6,9.6,5.6]];
function dpSegD(p,q,a,b){// 弾の道すじ p→q と、棒 a→b のいちばん近い所
 const u=wldV(q,p),v=wldV(b,a),w=wldV(p,a),A=dpDot(u,u)||1e-9,B=dpDot(u,v),C=dpDot(v,v)||1e-9,D=dpDot(u,w),E=dpDot(v,w),K=A*C-B*B;let s=K>1e-9?clamp((B*E-C*D)/K,0,1):0,t=clamp((B*s+E)/C,0,1);s=clamp((B*t-D)/A,0,1);const x=dpAdd(p,u,s),y=dpAdd(a,v,t);return[dpLen(wldV(x,y)),x,s];}
{const r=cbRay;cbRay=function(s,p1){const T=s.to;if(!T||!T.K||!T.K.deep)return r(s,p1);if(!T.B||T.dg)return null;const p0=[s.x,s.y,s.z],a=dpInv(T.B,p0),b=dpInv(T.B,p1),[lo,hi]=DPBX;let t0=0,t1=1,ax=1,ok=true;for(let i=0;i<3&&ok;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-9){if(a[i]<lo[i]||a[i]>hi[i])ok=false;continue;}let u=(lo[i]-a[i])/d,v=(hi[i]-a[i])/d;if(u>v)[u,v]=[v,u];if(u>t0){t0=u;ax=i;}t1=Math.min(t1,v);if(t0>t1)ok=false;}
  let best=ok?{t:t0,part:ax===1&&b[1]>a[1]||T.st==='down'&&dpDot(T.n,norm(wldV(p1,p0)))>.05?'belly':'shell',p:dpAdd(p0,wldV(p1,p0),t0)}:null;
  if(T.feet)for(const f of T.feet){const h=wldAp(T.B,f.J[1]),k=wldAp(T.B,f.J[2]),m=dpAdd(h,wldV(k,h),1),G=dpAdd(h.map((v,i)=>(v+f.p[i])/2),T.n,3.4);for(const[c,d]of[[h,G],[G,f.p]]){const q=dpSegD(p0,p1,c,d);if(q[0]<1&&(!best||q[2]<best.t))best={t:q[2],part:'leg',p:q[1]};}}
  if(!best)return null;const dl=norm(wldV(b,a));return{pl:dpInv(T.B,best.p),ax,dl,p:best.p,TS:cbMeS(),part:best.part};};
 const v=cbResolve;cbResolve=function(s,hit){const T=s.to;if(!T||!T.K||!T.K.deep)return v(s,hit);if(T.dead||T.dg)return;if(!hit.part&&Math.abs(T.c[1]-VEH.y)>12)return;const W_=s.W,part=hit.part||(T.st==='down'?'belly':'leg'),mm=part==='belly'?DPB.bmm:part==='leg'?DPB.mm*.6:DPB.mm,k=W_.p>=mm?1:W_.p>=mm*.6?.45:.12,d=W_.d*k*(part==='belly'?DPB.belly:part==='leg'?.8:1)*(.85+Math.random()*.3),P=hit.p,he=/he|mortar|missile/.test(W_.k);dpHurt(T,d,part);
  if(!GF.hit(s,hit,k<.2))CB.fx.push({x:P[0],y:P[1],z:P[2],r:k<.2?.35:he?1.4:.6,gr:he?3:1.2,col:k<.2?[1,.95,.7]:part==='belly'?[.75,.55,1]:[1,.6,.3],a:1,life:he?.5:.25,max:he?.5:.25,add:1});if(W_.d>=10||Math.random()<.2)CB.txt.push({p:P,s:k<.2?'かたい':`${part==='belly'?'腹 ':part==='leg'?'脚 ':''}−${Math.round(d)}`,c:part==='belly'?'#d9b8ff':k<.2?'#fff0b0':'#ffc080',life:1.3});};
 // 狙う所：脚・ハサミ・体（落ちたときは腹）
 const a=cbAimPt;cbAimPt=function(TV,TD,md){if(!TV.K||!TV.K.deep||!TV.B)return a(TV,TD,md);const r=()=>Math.random()*2-1;let p;if(md==='gear'&&TV.feet&&TV.st!=='down'){const f=TV.feet.slice().sort((x,y)=>dpLen(wldV(x.p,[VEH.x,VEH.y,VEH.z]))-dpLen(wldV(y.p,[VEH.x,VEH.y,VEH.z])))[Math.random()*3|0],h=wldAp(TV.B,f.J[1]);p=dpAdd(h.map((v,i)=>v+(f.p[i]-v)*.4),TV.n,2);}
  else if(md==='weap'&&TV.st!=='down')p=wldAp(TV.B,[6+r()*2,5.5+r(),(Math.random()<.5?-1:1)*4.6]);else p=wldAp(TV.B,[r()*3.6,5.8+r()*2,r()*3.6]);return cbToL({x:TV.x,y:TV.y,z:TV.z,h:TV.h},p);};}
