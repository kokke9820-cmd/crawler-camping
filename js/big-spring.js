/* 大きな泉（作者の指示 2027-01-02「ソコヒソミが隠れられるような大きな泉をランダムに発生させるようにする」）。wild-water.js のあと、wild-ford.js の前に読む
   ・荒野のあちこちに、さしわたし約60〜90mの泉がランダムにわき、4〜10日でかれて、別の所にわく。場所は資源の場所の記録（SITEST）に残す
   ・浅い所は約0.5mで、どの車両も渡れる。底に2〜3か所、約1.2mの深い穴があり、色が濃い。ソコヒソミはそこに隠れる（wild-ford.js）
   ・わく所は平らな荒野だけ。街道・街・遺跡・川・湖・岩・基地は避ける。半分近くは、わだちの道をふさぐようにわく
   ・わく・かれるのは、車両から6.6kmより遠い所だけ（地面の形が変わるのを見せない）。拠点の近くの泉はかれない
   ・資源の場所の1つとして扱うので、水くみ・地図の印・生き物の水飲みは、今の水場と同じ仕組みで動く。番号は決まった表（js/place-data.js）の続き */
const OIZ={N:70,R:[30,43],life:[4,10],far:6600,sh:.5,dp:1.2,trail:.45,bank:50,L:[],t:0,job:null,
 P:[]/* 番号ごとの記録 */};
const bspSh=s=>s.o||(s.o=(R=>{const o={a:R()*6.28,b:R()*6.28,c:R()*6.28,f:R()*6.28,H:[]},n=2+(R()<.5?1:0);
 for(let k=0;k<60&&o.H.length<n;k++){const a=R()*6.28,d=s.R*(.08+R()*.4),r=8.5+R()*2.5,x=Math.cos(a)*d,z=Math.sin(a)*d;if(o.H.some(h=>Math.hypot(h[0]-x,h[1]-z)<h[2]+r+2)||s.tr&&trailDist(s.x+x,s.z+z)<r+4)continue;o.H.push([x,z,r]);}return o;})(rng(Math.abs(Math.round(s.x*7+s.z*13))%2147483646+1)));
// 水ぎわまでの距離（−は水の中）。岸は真ん丸にしない
function bspD(s,x,z){const u=x-s.x,v=z-s.z,d=Math.hypot(u,v);if(d>s.R*1.35+80)return 1e9;const o=bspSh(s),a=Math.atan2(v,u);return d-s.R*(1+.15*Math.sin(2*a+o.a)+.08*Math.sin(3*a+o.b)+.045*Math.sin(5*a+o.c))-fbm(x/9,z/9,7301,2)*2.4;}
const bspAt=(x,z)=>{for(const s of sitesAt(x,z))if(s.big)return s;return null;},bspSD=(x,z)=>{const s=bspAt(x,z);return s?bspD(s,x,z):1e9;};
function bspDp(s,x,z,e){if(e>=0)return 0;let d=OIZ.sh*smooth01(-e/5);for(const h of bspSh(s).H){const q=Math.hypot(x-s.x-h[0],z-s.z-h[1]);if(q<h[2])d=Math.max(d,lerp(OIZ.sh,OIZ.dp,smooth01((h[2]-q)/3.4))*smooth01(-e/5));}return d;}
// 水の深さ(m)
const bspDep=(x,z)=>{const s=bspAt(x,z);return s?bspDp(s,x,z,bspD(s,x,z)):0;};
// 地面の高さ（map.js の siteH から s.bh で呼ぶ）：底・岸・まわりの地面へのつなぎ
function bspH(s,x,z,h){const e=bspD(s,x,z);if(e<0)return s.Y-bspDp(s,x,z,e);if(e>OIZ.bank)return h;return lerp(s.Y+e*.06,Math.max(h,s.Y+.4-e*.02),smooth01(e/OIZ.bank));}
/* ---- わく所をさがす ---- */
function bspOk(x,z,R,tr){const r=crtR(x,z),m=R+45;if(r<CRT.zone+900||r>CRT.foot-700||x<400||z<400||x>MAPS-400||z>MAPS-400||talPass(x,z))return null;
 if(roadDist(x,z)<m+12||!tr&&trailDist(x,z)<m||MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<Math.max(c.r+450,TWA[c.name]?TWA[c.name][0]+150:0)+R)||MAP.ruins.some(c=>Math.hypot(x-c.x,z-c.z)<(c.r||200)+R+300))return null;
 if(lakeSDw(x,z)<m+80||rvKeep(x,z,m+20)||ctKeep(x,z,m)||garKeep(x,z,m)||skpKeep(x,z,m)||kpKeep(x,z,m)||vgaKeep(x,z,m)||arcKeep(x,z,m)||trsKeep(x,z,m)||rvSal(x,z)>.05)return null;
 {const q=rkAt(x,z);if(q&&q[1]<q[0].ext*1.6+m+60)return null;}if(sitesNear(x,z,m+30).length||OIZ.L.some(q=>Math.hypot(q.x-x,q.z-z)<1100)||(typeof BA!=="undefined"?BA.L:[]).some(b=>Math.hypot(b.x-x,b.z-z)<900))return null;
 let a=1e9,b=-1e9,g=0;const o=TERDRAW;TERDRAW=true;const h0=groundH(x,z);for(const k of[.5,1,1.35])for(let i=0;i<12&&b-a<4;i++){const u=i*.5236+k,h=groundH(x+Math.cos(u)*(R*k+(k>1?30:0)),z+Math.sin(u)*(R*k+(k>1?30:0)));a=Math.min(a,h);b=Math.max(b,h);}TERDRAW=o;
 if(Math.max(b,h0)-Math.min(a,h0)>3.6)return null;
 if(rocksNear(x,z,R+90).some(q=>Math.hypot(q.x-x,q.z-z)<q.r*(q.r>14?1.6:1)+R+12))return null;return Math.min(a,h0)-.15;}
// 道のわき（または、わだちの道の上）を1か所えらぶ。だめなら null
function bspTry(near){if(!TRG)trailInit();const R=lerp(...OIZ.R,Math.random()),tr=Math.random()<OIZ.trail,pick=L=>L[Math.random()*L.length|0],L=tr||Math.random()<.4?TRL:MAP.roads,g=L.length&&pick(L);if(!g||!g.length)return null;const q=pick(g),t=Math.random();let x=lerp(q[0],q[2],t),z=lerp(q[1],q[3],t);
 const a=Math.random()*6.28,d=tr?R*.35*Math.random():R+60+Math.random()*Math.random()*420;x=Math.round(x+Math.cos(a)*d);z=Math.round(z+Math.sin(a)*d);if(near&&Math.hypot(x-VEH.x,z-VEH.z)<OIZ.far)return null;const Y=bspOk(x,z,R,tr);if(Y==null)return null;const g0=wldReg(x,z);return OIZ.L.filter(s=>wldReg(s.x,s.z)===g0).length>=7/* 1つの領域にかたまらない */?null:{x,z,R:Math.round(R*10)/10,Y:Math.round(Y*100)/100,tr:tr?1:0};}
function bspCells(s,on){const m=s.r+s.reach;for(let i=Math.floor((s.x-m)/SGC);i<=Math.floor((s.x+m)/SGC);i++)for(let j=Math.floor((s.z-m)/SGC);j<=Math.floor((s.z+m)/SGC);j++){const k=i*4096+j,l=MAP.sgrid.get(k)||[];MAP.sgrid.set(k,on?l.concat(s):l.filter(q=>q!==s));}
 for(let i=Math.floor((s.x-120)/RCELL);i<=Math.floor((s.x+120)/RCELL);i++)for(let j=Math.floor((s.z-120)/RCELL);j<=Math.floor((s.z+120)/RCELL);j++)MAP.rockCells.delete(i+','+j);/* 小さな岩も並べ直す */}
// 泉 k を、記録 p の所に置く
function bspPut(k,p){const id=OIZ.id0+k;let s=OIZ.L[k];if(s){bspCells(s,0);bspFree(s);}else{s=OIZ.L[k]={};MAP.sites[id]=s;}
 for(const e in s)delete s[e];Object.assign(s,{id,kind:'spring',res:'water',name:'大きな泉',big:1,lake:1,tier:0,q:.9,amt:9000,x:p.x,z:p.z,R:p.R,Y:p.Y,tr:p.tr,r:p.R*1.2+12,reach:75,bh:(x,z,h)=>bspH(s,x,z,h),bd:(x,z)=>bspD(s,x,z)});/* map.js から呼ぶ */s.pools=[[s.x,s.z,s.R*.9]];bspCells(s,1);SITEST[id]=p;}
function bspNew(k,p,day){bspPut(k,Object.assign(p,{rem:900,f:0,k:0,day,e:Math.round((day+lerp(...OIZ.life,Math.random()))*100)/100}));}
function bspInit(){OIZ.id0=MAP.sites.length;const day=gameMin/1440;let n=0;for(let k=0;k<OIZ.N;k++){const p=SITEST[OIZ.id0+k];if(p&&p.R&&isFinite(p.Y)){bspPut(k,p);continue;}let q=null;for(let i=0;i<400&&!q;i++)q=bspTry(0);if(!q)q={x:-9e5-k*999,z:-9e5,R:30,Y:0,tr:0};/* 見つからないときは地図の外に置き、あとでわき直す */bspNew(k,q,q.x<0?-99:day-(Math.random()*4));n++;}if(n)saveSites();return n;}
bspInit();
// かれた泉を、遠くで1つずつわき直す
function bspTick(dt){if((OIZ.t-=dt)>0)return;OIZ.t=.25;if(BUILDMODE||TC.on)return;const day=gameMin/1440;
 if(OIZ.job==null){for(let i=0;i<OIZ.N;i++){const k=OIZ.i=((OIZ.i||0)+1)%OIZ.N,s=OIZ.L[k],p=SITEST[s.id];if(!p||day<p.e||Math.hypot(s.x-VEH.x,s.z-VEH.z)<OIZ.far||BA.L.some(b=>Math.hypot(b.x-s.x,b.z-s.z)<BA.R+200))continue;OIZ.job=k;break;}return;}
 let q=null;const t0=performance.now();while(!q&&performance.now()-t0<1.5)q=bspTry(1);if(q){bspNew(OIZ.job,q,day);OIZ.job=null;saveSites();}}
{const s=siteTick;siteTick=function(h,dt){bspTick(dt);return s.apply(this,arguments);};
 const w=chkWater;chkWater=function(x,z){return w(x,z)||bspSD(x,z)<-1.2;};
 const t=terTop;terTop=function(x,z){const h=t(x,z),s=!TC.on&&bspAt(x,z);return s&&h<s.Y&&bspD(s,x,z)<0?s.Y:h;};
 // 粗い地面は水面より下に敷く・岸は風紋を消して、ぬれた砂と細い緑の帯にする（川と同じ）
 const l=rvLow;rvLow=function(x,z,S,h){h=l(x,z,S,h);const s=bspAt(x,z);return s&&bspD(s,x,z)<S*.9?Math.min(h,s.Y-1.3):h;};
 const d=rvDamp;rvDamp=function(x,z){const e=bspSD(x,z);return e<60?Math.max(d(x,z),1-smooth01((e-10)/45)):d(x,z);};
 const c=rvTint;rvTint=function(x,z,C){C=c(x,z,C);const e=bspSD(x,z);if(e>60)return C;const n=fbm(x/21,z/21,7107,3),k=(1-smooth01((e-9-n*26)/20))*(.55+n*.8);if(k>0&&e>1)C=lerp3(C,n>.1?[112,130,66]:[142,146,82],Math.min(.66,k*1.1)*smooth01((e-1)/4));return e<7?lerp3(C,[104,80,58],(1-smooth01((e-2)/5))*.85):C;};
 const k=kflDraw;kflDraw=function(WM,WL){k(WM,WL);bspDraw(WM,WL);};}
/* ---- 形 ---- */
// 水面：真ん中から岸までの輪。色の欄は、浅さ・流れの幅・深い所の濃さ（game.js の riverCol が描く）
function bspMesh(s){const T=[],NA=110,E=[0,.1,.2,.3,.4,.5,.6,.69,.77,.84,.9,.95,1],f=bspSh(s).f,c=Math.cos(f),n=Math.sin(f),G=[];
 for(let i=0;i<NA;i++){const a=i/NA*6.28319,X=Math.cos(a),Z=Math.sin(a);let lo=s.R*.5,hi=s.R*1.45;for(let q=0;q<14;q++){const m=(lo+hi)/2;if(bspD(s,s.x+X*m,s.z+Z*m)<0)lo=m;else hi=m;}const r=lo+1.4;G.push(E.map(e=>{const x=s.x+X*r*e,z=s.z+Z*r*e,d=bspDp(s,x,z,bspD(s,x,z)),u=X*r*e*c+Z*r*e*n,v=-X*r*e*n+Z*r*e*c,dk=smooth01((d-OIZ.sh)/(OIZ.dp-OIZ.sh));return[x,s.Y,z,c*.03,.9991,n*.03,d<OIZ.sh?lerp(1.6,1.02,d/OIZ.sh):lerp(1.02,0,dk),4,.34-.3*dk,.49,160+u,.24+v/160*.08];}));}
 for(let i=0;i<NA;i++){const A=G[i],B=G[(i+1)%NA];for(let j=0;j+1<E.length;j++){if(j)T.push(A[j],B[j],B[j+1]);T.push(A[j],B[j+1],A[j+1]);}}
 const q={n:[0,1,0],c:[90,130,130],s:1,fc:[s.x,s.Y,s.z],rv:T,v:[]};return{faces:[q],cx:s.x,cy:s.Y,cz:s.z};}
// 岸：低い草と低木・石・わき口の岩
function* bspBankG(s){const K=rkKit(Math.abs(Math.round(s.x*3+s.z))%99991+7),R=(K.sync=true,K.R),F=K.F,gy=rvGy;let i=0;const at=(lo,hi)=>{const a=R()*6.283,X=Math.cos(a),Z=Math.sin(a);let m=s.R;for(let q=0;q<6;q++)m-=bspD(s,s.x+X*m,s.z+Z*m);m+=lerp(lo,hi,R());return[s.x+X*m,s.z+Z*m];};
 for(;i<260;i++){if(!(i&3))yield;const p=Math.pow(R(),1.5),[x,z]=at(.5+p*15,.8+p*17);if(s.tr&&trailDist(x,z)<5||bspD(s,x,z)<.4||fbm(x/13,z/13,7311,2)<-.16)continue;const y=p<.3?R()<.75?0:2:R()<.45?3:R()<.5?1:0;STPL[y](F,R,x,gy(x,z),z,y===1?1.4+R()*.8:1.3+R()*1.1,gy,1);}
 for(i=0;i<46;i++){if(!(i&3))yield;const[x,z]=at(-2.5,6);if(s.tr&&trailDist(x,z)<5)continue;rvRock(K,[x,gy(x,z),z],.16+Math.pow(R(),3)*.8,.5+R()*.35,RKmul(R()<.3?'#8a6f58':'#a5886a',.8+R()*.3));}
 for(const h of bspSh(s).H)for(i=0;i<9;i++){const a=i*.698+R()*.4,x=s.x+h[0]+Math.cos(a)*(h[2]+.3),z=s.z+h[1]+Math.sin(a)*(h[2]+.3);if(bspD(s,x,z)>-3)continue;rvRock(K,[x,gy(x,z),z],.25+R()*.4,.5,RKmul('#7d6a58',.8+R()*.3));}
 for(const j of K.jobs)j();return[partOf(F)];}
function bspFree(s){for(const k of['mw','mb'])if(s[k]){freeMesh(s[k]);s[k]=null;}s.jg=null;}
function bspDraw(WM,WL){let job=1;const Q=[1,.8,.6][2-(LAND.q!=null?LAND.q:2)]||1;for(const s of OIZ.L){const d=Math.hypot(s.x-VEH.x,s.z-VEH.z);if(d>3200){if(s.mw&&d>3800)bspFree(s);continue;}
 if(!s.mw){if(!job)continue;job=0;s.mw=fillMesh(mkMesh(),[bspMesh(s)],{});}WL.push(s.mw);
 if(d<420*Q){if(!s.mb){if(!job)continue;job=0;const j=s.jg||(s.jg=bspBankG(s)),t0=performance.now();let r;do r=j.next();while(!r.done&&performance.now()-t0<3);if(!r.done)continue;s.jg=null;s.mb=fillMesh(mkMesh(),r.value,{});}drawMesh(s.mb,WM);}else if(s.mb&&d>760){freeMesh(s.mb);s.mb=null;}}}
