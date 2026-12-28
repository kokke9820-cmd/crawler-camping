/* ================= 谷底の2つの街（谷の都市・裂け目の都市）の配置と地形（2026-12-28） =================
   作者の指示「崖の岩と同じ材料から切り出して作った住宅で、崖にこびりつくような建築物が作られ、細かく橋や護岸、法面が作られている。
   街道からの道と、谷を通り街同士をつなげる道それぞれを整備し、接続しない道や二重な道、角が閉じない道が無いよう」。
   道の線と高さは js/dangai-data.js の表。ここでは、その表に合わせて崖をけずり（切土）、土を盛り（盛土）、大通りのわきに水路を掘る。
   決まり：台地の標高は変えない。道の面から外は、道の高さを頂点にした急な斜面で、もとの崖へもどす。その斜面と段差は js/dangai-town.js の擁壁・法面・護岸でおおう */
const DTC={g:{ham:'gorge',x:9283,z:14170,r:470,sq:[9240,14236,46]},s:{ham:'rift',x:7321,z:22435,r:520,sq:[7440,22555,46]}};
const DTZ={off:0,G:null,X0:0,X1:0,Z0:0,Z1:0,R:62,CW:6.4,CD:4.6};/* CW＝水路の半分の幅、CD＝深さ */
const dtPts=(a,w)=>{const o=[];for(let i=0;i<a.length;i+=w)o.push(a.slice(i,i+w));return o;};
function dtInit(){for(const k of['g','s'])DTH[k].b=DTH[k].b.filter(b=>!DTTW[k].some(t=>Math.hypot(b[0]-t[0],b[1]-t[1])<t[2]*1.5+Math.max(b[3],b[4])/2));const S=DTZ.S=[],C=DTZ.C=[];for(const k of['g','s','v'])for(const r of DTD[k]){const P=r.P||(r.P=dtPts(r.p,3));for(let i=0;i+1<P.length;i++)S.push([P[i][0],P[i][1],P[i+1][0]-P[i][0],P[i+1][1]-P[i][1],P[i][2],P[i+1][2]-P[i][2],r.w/2+(k==='v'?1:1.5),r]);
    if(/^(nl|wl|bl)$/.test(r.n)){let x=0,z=0,y=0;const n=P.length-1;for(let i=0;i<n;i++){x+=P[i][0]/n;z+=P[i][1]/n;y+=P[i][2]/n;}S.push([x,z,0,0,y,0,Math.hypot(P[0][0]-x,P[0][1]-z)-r.w/2-4/* 道の上までは効かせない（輪の道が、まん中の高さに引かれて最大0.7m沈んでいた） */,r]);}}
  for(const k of['g','s']){const q=DTC[k].sq,P=DTD[k].find(r=>r.n==='ring').P;S.push([q[0],q[1],0,0,P.reduce((a,p)=>a+p[2],0)/P.length,0,q[2],null]);}
  S.push([9388,14496,0,0,390.6,0,13,null]);/* 谷の都市の南東の角：内側が5mの段差で、曲がりそこねると転倒したので、平らな広場にする */
  for(const c of DTD.cn){let P=c.P;if(!P){P=c.P=dtPts(c.p,3);/* 道をくぐる所：水路のふちの高さを、その道の高さへ寄せる（最大2.7m高く、道に土がかぶっていた） */const X=[];P.forEach((p,i)=>{let b=0,y=0;for(const s of S){if(s[8]||!s[7])continue;const q=s[2]*s[2]+s[3]*s[3];if(!q)continue;const t=clamp(((p[0]-s[0])*s[2]+(p[1]-s[1])*s[3])/q,0,1),d=Math.hypot(p[0]-s[0]-s[2]*t,p[1]-s[1]-s[3]*t)-s[6];if(d<b){b=d;y=s[4]+s[5]*t;}}if(b<0)X.push([i,y-p[2]]);});
      const l=[0];for(let i=1;i<P.length;i++)l.push(l[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const dy=P.map((p,i)=>{let b=1e9,y=0;for(const[j,v]of X){const d=Math.abs(l[i]-l[j]);if(d<b){b=d;y=v;}}return y*(1-smooth01((b-10)/45));});P.forEach((p,i)=>p[2]+=dy[i]);}
    for(let i=0;i+1<P.length;i++){const s=[P[i][0],P[i][1],P[i+1][0]-P[i][0],P[i+1][1]-P[i][1],P[i][2],P[i+1][2]-P[i][2],11.5,null,1,i===0,i===P.length-2];S.push(s);}}
  const G=DTZ.G=new Map(),R=DTZ.R;DTZ.X0=DTZ.Z0=1e9;DTZ.X1=DTZ.Z1=-1e9;S.forEach((s,n)=>{const m=s[6]+R,x0=Math.min(s[0],s[0]+s[2])-m,x1=Math.max(s[0],s[0]+s[2])+m,z0=Math.min(s[1],s[1]+s[3])-m,z1=Math.max(s[1],s[1]+s[3])+m;DTZ.X0=Math.min(DTZ.X0,x0);DTZ.X1=Math.max(DTZ.X1,x1);DTZ.Z0=Math.min(DTZ.Z0,z0);DTZ.Z1=Math.max(DTZ.Z1,z1);
    for(let i=Math.floor(x0/40);i<=Math.floor(x1/40);i++)for(let j=Math.floor(z0/40);j<=Math.floor(z1/40);j++){const k=i*4096+j;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(n);}});}
/* いちばん近い道まで [道のふちからの距離（道の上は0以下）, そこの高さ, 道の表, 水路の真ん中からの距離] */
const DTF=[0,0,null,0];
function dtNear(x,z){DTF[0]=DTF[3]=1e9;DTF[2]=null;if(!DTZ.G)dtInit();const L=DTZ.G.get(Math.floor(x/40)*4096+Math.floor(z/40));if(L)for(const n of L){const s=DTZ.S[n],q=s[2]*s[2]+s[3]*s[3],t=q?clamp(((x-s[0])*s[2]+(z-s[1])*s[3])/q,0,1):0,d=Math.hypot(x-s[0]-s[2]*t,z-s[1]-s[3]*t);if(s[8]){if(d<DTF[3])DTF[3]=d;continue;}if(d-s[6]<DTF[0]){DTF[0]=d-s[6];DTF[1]=s[4]+s[5]*t;DTF[2]=s[7];}}return DTF;}
/* 地面の高さ。f＝道のふちからの距離。4m までは平ら、その外の約4m で約8m の段（擁壁の後ろ・下に隠れる）、さらに外は、上は切り立った切土、下は盛土の斜面。
   高さの違う道が近い所は、近い道ほど強く効かせる */
const DTW={a:3.2,b:6.2,H:7},dtUp=f=>f<4?0:f<7.6?(f-4)*2.2:7.9+(f-7.6)*2.7,dtDn=f=>f<3.2?0:f<6.6?(f-3.2)*2.3:7.8+(f-6.6)*1.9;
/* 道と道にはさまれて残った、とがった土の山 [x, z, まわりのいちばん高い所]：そこまで削る（道具 toshi/koyama.mjs で探す） */
const DTNB=[[9077,14092,402.6],[9081,14100,402.7],[9169,14196,401.2],[9225,14132,403.4],[9229,14140,404.2],[9301,14096,599.4],[9309,14269,412.8],[9345,14136,606],[9425,14314,486],[9481,14088,578.8],[9633,14572,458.9],[9637,14628,435.6],[7065,22227,395.5],[7077,22231,395.9],[7103,22235,396.4],[7173,22387,391.2],[7181,22391,391],[7557,22707,397.3],[7573,22719,398.2],[7639,22887,482]];
function dtnH(x,z,h){if(DTZ.off)return h;if(!DTZ.G)dtInit();if(x<DTZ.X0||x>DTZ.X1||z<DTZ.Z0||z>DTZ.Z1)return h;const L=DTZ.G.get(Math.floor(x/40)*4096+Math.floor(z/40));if(!L)return h;
  let a=0,b=0,cd=1e9,rd=1e9,m=0,ac=0,bc=0,mc=0,cl=1e9,cy=0;for(const n of L){const s=DTZ.S[n],q=s[2]*s[2]+s[3]*s[3],t=q?clamp(((x-s[0])*s[2]+(z-s[1])*s[3])/q,0,1):0,d=Math.hypot(x-s[0]-s[2]*t,z-s[1]-s[3]*t),f=Math.max(0,d-s[6]);if(s[8]){/* 水路の両はしは、まっすぐ切る（丸く余分に掘ると、角を曲がる車両の車輪が落ちて転倒した）。石の台の下へ2mだけ余分に掘る（端まで土が出ていた） */const l=Math.sqrt(q)||1,u=((x-s[0])*s[2]+(z-s[1])*s[3])/l,o=s[9]&&u<0?-u:s[10]&&u>l?u-l:0,e=o?Math.abs((x-s[0])*s[3]-(z-s[1])*s[2])/l:d,c=Math.max(e,o?DTZ.CW+.2+(o-2)*4:0);if(c<cd)cd=c;const lm=Math.max(e,o*1.5);if(lm<cl){cl=lm;cy=s[4]+s[5]*t;}}else rd=Math.min(rd,d-s[6]);if(f>DTZ.R)continue;const y=s[4]+s[5]*t,g=clamp(h,y-dtDn(f),y+dtUp(f)),e=smooth01((DTZ.R-f)/14),w=e/((f+.35)*(f+.35)*(f+.35));if(s[8]){ac+=g*w;bc+=w;mc=Math.max(mc,e);}else{a+=g*w;b+=w;m=Math.max(m,e);}}
  if(bc){/* 水路の高さは、道のすぐそばでは効かせない */const k=smooth01((rd-.5)/5);a+=ac*k;b+=bc*k;m=Math.max(m,mc*k);}
  if(b){const g=a/b;h+=(g-h)*m;}
  for(const q of DTNB){const u=x-q[0],v=z-q[1];if(u*u+v*v<324&&h>q[2])h=q[2]+Math.min(.8,(h-q[2])*.12);}
  /* 護岸のわきの地面：護岸の石より上へ出さず、下へも離さない */if(cl<20&&rd>0){const k=smooth01(rd/3)*(1-smooth01((cl-13)/7));h+=(clamp(h,cy-.35,cy+.05)-h)*k;}
  if(cd<11)h-=DTZ.CD*(1-smooth01((cd-DTZ.CW-.2)/3.4))*smooth01((rd-1.2)/4.4);
  return h;}
// 遠くの粗い地面が、道の面や石の壁の前へ突き出さないよう、街の近くだけ低い方へ寄せる
function dtLow(x,z,S,h){if(!DTZ.G||x<DTZ.X0||x>DTZ.X1||z<DTZ.Z0||z>DTZ.Z1||S>100)return h;if(!DTZ.G.has(Math.floor(x/40)*4096+Math.floor(z/40)))return h;dtNear(x,z);const f=DTF[0],y=DTF[1];if(f<S*1.3)h=Math.min(h,y-1.5-S*.06);return h;}
// 近くの地面を、舗装の下だけ少し沈めて描く（地面の網目が粗く、舗装の上へ砂がまだらに出ていた）。谷の道 tani は舗装がないので、そこへ続く端は沈めない
function dtSink(x,z,h){if(!DTZ.G||x<DTZ.X0||x>DTZ.X1||z<DTZ.Z0||z>DTZ.Z1)return h;const q=dtNear(x,z);if(q[0]>-2||!q[2]||q[2].n==='tani')return h;const P=DTD.v[0].P,e=P[P.length-1];if(Math.hypot(x-P[0][0],z-P[0][1])<17||Math.hypot(x-e[0],z-e[1])<17)return h;return h-.4*smooth01((-2-q[0])/1.5);}
// 街の中の道の上か（地面の種類を「道」にする）
const dtRoadAt=(x,z)=>{if(!DTZ.G||x<DTZ.X0||x>DTZ.X1||z<DTZ.Z0||z>DTZ.Z1)return false;const q=dtNear(x,z);return q[0]<0&&q[2]&&q[2].n!=='tani';};
// 谷を通って2つの街をつなぐ道を、街道の表に足す（谷の上に橋を架けない印 tani を付ける）
function dtRoads(){for(const r of DTD.v){const P=dtPts(r.p,3),R=[];for(let i=0;i+1<P.length;i++)R.push([P[i][0],P[i][1],P[i+1][0],P[i+1][1]]);R.big=0;R.tani=1;MAP.roads.push(R);}}
/* 塔 [x, z, 半径, 高さ]（足もと＝半径の1.75倍が、道・水路にかからない所。かかる平地の家は dtInit で外す）、家を置く範囲、谷をふさぐ壁（真ん中の門 g）、自然の岩の橋（a・b＝両はし、w＝幅） */
const DTTW={g:[[9148,14194,9,64],[9330,14150,8,52],[9302,14283,10,78],[9222,14330,6,46],[9193,14105,7,40],[9377,14351,6,38],[9309,14325,6,50],[9285,14175,7,44],[9334,14388,6,34],[9096,14112,5,30]],
  s:[[7190,22190,10,122],[7228,22212,8,84],[7150,22172,7,72],[7262,22262,8,92],[7118,22208,6,76],[7302,22296,9,104],[7345,22330,7,96],[7125,22259,6,66],[7520,22600,6,58],[7600,22480,8,70],[7238,22340,6,64],[7613,22582,6,46],[7010,22200,6,44],[7396,22392,6,50]]};
const DTPOLY={g:[[8960,13940],[9240,13935],[9300,14110],[9420,14190],[9460,14250],[9400,14300],[9470,14400],[9500,14570],[9225,14580],[9190,14430],[9120,14260],[9040,14140]],
  s:[[6950,22130],[7060,22120],[7200,22150],[7300,22230],[7420,22330],[7500,22420],[7500,22140],[7580,22140],[7600,22330],[7680,22420],[7760,22470],[7740,22640],[7600,22690],[7440,22690],[7330,22590],[7230,22480],[7100,22420],[6950,22400]]};
const DTWALL={g:[{p:[[8968,13928],[9054,13938],[9215,13938]],g:[9054,13938],w:26},{p:[[9235,14592],[9390,14588],[9500,14566]],g:[9390,14588],w:26}],s:[]};
const DTROCK={g:[],s:[{a:[7320,22625],b:[7775,22825],w:38},{a:[7030,23195],b:[7235,23285],w:11},{a:[7225,22950],b:[7510,23150],w:9},{a:[7385,22745],b:[7700,22950],w:12},{a:[6930,21985],b:[6955,22525],w:14},{a:[7705,22240],b:[7800,22865],w:16},{a:[7400,22140],b:[7690,22130],w:12}]};
