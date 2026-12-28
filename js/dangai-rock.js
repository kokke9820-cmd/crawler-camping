/* 谷底の2つの街：谷をまたぐ自然の岩の橋（作者の指示 2026-12-28「谷を横断する岩の大きな橋のデザインも徹底的に講評して直して」）。
   前の形は、太さが同じで横すじの入った「丸太」に見えた。いまは、崖そのものが谷の上へのびて細くなり、向こう岸でまた太くなって崖へ戻る形。
   ・まん中は薄く、両はしほど下と横へ大きく広がる（重さを支えて見える）。岩肌のすじは崖と同じ縦向き。ひだは橋の曲がりにそう。
   ・長い橋は、はしの下に斜めの支えの根を持ち、三角の窓があく。
   ・いちばん大きい橋（home:1）だけ、背に手すりの道と住居があり、両はしは崖の中へ入る口。
   DTROCK＝{a・b 線の両はし、s0・s1 崖の面（a からの長さ）、ya・yb はしの上の面の高さ、up まん中の上がり、w 幅、tm まん中の厚み、ta・tb はしで下へ足す厚み、fa・fb はしの上への広がり、st 支え [根の場所, 根の高さ, 橋に着く場所, 太さ]} */
const DTROCK={g:[],s:[
  {a:[7320,22625],b:[7775,22825],s0:45,s1:470,ya:494,yb:498,up:13,w:33,tm:19,ta:66,tb:54,fa:0,fb:0,home:1,st:[[66,424,150,8],[436,422,352,8]]},
  {a:[7030,23195],b:[7235,23285],s0:25,s1:180,ya:562,yb:566,up:7,w:14,tm:9,ta:62,tb:66,fa:9,fb:9},
  {a:[7225,22950],b:[7510,23150],s0:38,s1:322,ya:562,yb:556,up:8,w:16,tm:10,ta:96,tb:62,fa:10,fb:6,st:[[52,462,112,6]]},
  {a:[7385,22745],b:[7700,22950],s0:36,s1:262,ya:512,yb:446,up:12,w:15,tm:10,ta:78,tb:72,fa:10,fb:0},
  {a:[6930,21985],b:[6955,22525],s0:50,s1:495,ya:553,yb:550,up:9,w:20,tm:13,ta:112,tb:98,fa:12,fb:12,st:[[76,446,152,7],[438,462,372,7]]},
  {a:[7705,22240],b:[7800,22865],s0:216,s1:572,ya:536,yb:542,up:9,w:21,tm:14,ta:92,tb:98,fa:12,fb:10,st:[[546,430,474,7]]},
  {a:[7400,22140],b:[7690,22130],s0:36,s1:188,ya:556,yb:552,up:7,w:15,tm:9,ta:72,tb:80,fa:9,fb:9}]};
/* 橋 r の、a から s の所：中心・横の向き・上の面・下の面・幅の半分 */
function dtRkAt(r,s){const L=Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]),ux=(r.b[0]-r.a[0])/L,uz=(r.b[1]-r.a[1])/L,t=(s-r.s0)/(r.s1-r.s0),T=clamp(t,0,1),e=Math.min(1.12,Math.abs(2*t-1)),B=t>.5,k=Math.sin(Math.PI*T),q=r.a[0]*.013,wob=(6*Math.sin(t*4.2+q)+2.5*Math.sin(t*11+q*2))*k*(r.home?.5:1);
  const y=r.ya+(r.yb-r.ya)*T+r.up*k,top=y+(B?r.fb:r.fa)*Math.pow(e,9),bot=y-r.tm-(B?r.tb:r.ta)*Math.pow(e,2.7);
  return{x:r.a[0]+ux*s-uz*wob,z:r.a[1]+uz*s+ux*wob,nx:-uz,nz:ux,ux,uz,top,bot,y,hw:r.w/2*(1+.95*Math.pow(Math.min(1,e),3.6))*(1-4*Math.max(0,e-1))/* 崖の中では細くして、反対側へ出さない */,e,t};}
/* 岩の橋の体にかかる崖の家（中へうまるので置かない） */
function dtRkHit(k,x,z,y,m){for(const r of DTROCK[k]){const L=Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1]),s=((x-r.a[0])*(r.b[0]-r.a[0])+(z-r.a[1])*(r.b[1]-r.a[1]))/L;if(s<r.s0-60||s>r.s1+60)continue;const c=dtRkAt(r,s);if(Math.abs((x-c.x)*c.nx+(z-c.z)*c.nz)<c.hw+m&&y<c.top+3&&y+13>c.bot)return true;}return false;}
/* 断面 [高さの割合, 幅の割合, ひだの出入り]。下のまん中から横を上がって、上のまん中へ */
const DTRKS=[[0,0,0],[.025,.42,0],[.075,.7,.2],[.15,.85,0],[.2,.92,.7],[.36,.94,0],[.42,.96,.1],[.6,.96,-.4],[.66,.99,.7],[.82,.98,.1],[.87,1,.3],[.95,.96,.1],[.985,.8,0],[1,.45,0],[1.004,0,0]];
function dtRock(H,T,r,i){const{gh,mul}=T,sd=i*17+3,M=DTRKS.length,sec=[],P=(c,s,q)=>{/* q：0〜2M-2 */const lf=q<M,[v,w,o]=DTRKS[lf?q:2*M-2-q],sg=lf?-1:1,HH=c.top-c.bot,fl=Math.pow(Math.min(1,HH/34),.5),side=v>.03&&v<.97?1:0;
    const flu=side*(5*fl*fbm(s/15+sg*7,v*1.1,sd,2)+2.2*fl*fbm(s/7+sg*31,v*1.8,sd+5,2)),d=sg*(c.hw*w*(1+.16*fbm(s/37,sg*3,sd+9,2))+o*(.18+.42*fl)*(.6+1.1*Math.max(0,.5+fbm(s/21,q,sd+2,2)))+flu)*(w?1:0),y=c.bot+HH*v+(v>.97?(r.home?.15:1.5)*fbm(s/8,q*.6,sd+4,2):2.6*Math.max(0,1-v/.36)*fbm(s/12,sg*.6*w,sd+6,2));return[c.x+c.nx*d,c.z+c.nz*d,y];};
  /* 両はし：断面が丸ごと崖の中へかくれる所まで、のばす */
  const out=(s,d)=>{for(let n=0;n<52;n++,s+=d*2){const c=dtRkAt(r,s);let ok=1;for(let q=1;q<2*M-2&&ok;q++){const p=P(c,s,q);if(gh(p[0],p[1])<p[2]+.5)ok=0;}if(ok)return s;}return s;},S0=out(r.s0-4,-1),S1=out(r.s1+4,1),n=Math.max(20,Math.round((S1-S0)/4.6)),G=[];
  for(let j=0;j<=n;j++){const s=S0+(S1-S0)*j/n;sec.push([dtRkAt(r,s),s]);}
  for(let q=0;q<2*M-1;q++)G.push(sec.map(([c,s])=>P(c,s,q)));
  const CL=(q,j)=>{const k=q<M?q:2*M-2-q,v=DTRKS[k][0],[c,s]=sec[j],y=c.bot+(c.top-c.bot)*v,bn=fbm(y/9+fbm(s/40,1,sd,2)*1.4,3,71,2),st=fbm(s/5,q,sd+8,1);return k>=M-3?mul(DGTP,1.08+.05*st):mul(DGR[2],(k<3?.92:1.2+.03*DTRKS[k][2])*(1+.26*bn+.05*st));};
  picSkin(T,G,{m:4.45,wrap:M-5,ref:(q,j)=>{const c=sec[j][0];return[c.x,c.z,(c.top+c.bot)/2];},col:CL});
  /* 支えの根：崖の下から、橋の腹へ */
  for(const[k,[s,y,e,w]]of(r.st||[]).entries()){const A=dtRkAt(r,s),B=dtRkAt(r,e),m=14,C=[],rs=[],sp=t=>{const u=clamp(t,0,1),x=s+(e-s)*(t<0?t*.4:t),c=dtRkAt(r,x),of=(k?1:-1)*3*Math.sin(Math.PI*u);return[c.x+c.nx*of,c.z+c.nz*of,y+(B.bot+r.tm*.5-y)*(1-Math.pow(1-u,1.7))+Math.min(0,t)*260,w*(.78+1.15*Math.pow(1-u,2.4)-Math.min(0,t)*3.2-.5*Math.pow(u,6))];};
    /* 根もとは崖にそって、まわりが全部、地面の下にかくれる所まで下りる */
    let t0=-.04;for(;t0>-.6;t0-=.04){const p=sp(t0);let ok=1;for(let q=0;q<8;q++){const a=q*.785;if(gh(p[0]+Math.cos(a)*p[3]*1.15,p[1]+Math.sin(a)*p[3]*1.15)<p[2]+3)ok=0;}if(ok)break;}
    const N=Math.round((1.08-t0)/.075);for(let j=0;j<=N;j++){const p=sp(t0+(1.08-t0)*j/N);C.push(p.slice(0,3));rs.push(p[3]);}
    const R=C.map((p,j)=>Array.from({length:m},(_,q)=>{const a=C[Math.max(0,j-1)],b=C[Math.min(N,j+1)],hx=b[0]-a[0],hz=b[1]-a[1],hl=Math.hypot(hx,hz)||1,dy=b[2]-a[2],l=Math.hypot(hl,dy),an=q/m*6.2832-1.57,rb=1+.4*fbm(Math.cos(an)*1.6+j*.13,Math.sin(an)*1.6,sd+20+k,2)+.07*Math.cos(an*5+j*.3),U=Math.cos(an)*rs[j]*1.05*rb,V=Math.sin(an)*rs[j]*.9*rb;return[p[0]+A.nx*U-hx/hl*dy/l*V,p[1]+A.nz*U-hz/hl*dy/l*V,p[2]+hl/l*V];}));
    picSkin(T,R,{m:4.45,closed:1,ref:j=>C[j],col:(j,q)=>mul(DGR[2],(1.12+.16*Math.sin(q/m*6.2832-1.57))*(1+.12*fbm(j/2,q,sd,1)))});}
  if(r.home)dtRkHome(H,T,r,S0,S1);
  return{sec,S0,S1};}
/* いちばん大きい橋の背：手すりの道・住居・崖へ入る口・腹の窓 */
function dtRkHome(H,T,r,S0,S1){const{f,Q,gh,rr,R,mul,pick}=T,pathW=3.4,at=(s,o,y)=>{const c=dtRkAt(r,s);return Q(c.x+c.nx*o,c.z+c.nz*o,c.top+y);};
  /* 道が崖から出る所：上の面より地面が低くなる最初の所 */
  const open=s=>{const c=dtRkAt(r,s);return[-pathW,0,pathW].every(o=>gh(c.x+c.nx*o,c.z+c.nz*o)<c.top+.3);};let a=S0,b=S1;while(a<S1&&!open(a))a+=1;while(b>a&&!open(b))b-=1;const n=Math.round((b-a+12)/4),sA=a-6,st=(b-a+12)/n;
  for(let j=0;j<n;j++){const s=sA+st*j,e=s+st,C=mul(DGR[j&3],rr(.95,1.05)),rf=at((s+e)/2,0,-9);f([at(s,-pathW,.55),at(s,pathW,.55),at(e,pathW,.55),at(e,-pathW,.55)],mul(DGTP,rr(.94,1.02)),rf);
    for(const g of[-1,1]){const h=j%5===3?1.05:1.6,I=at((s+e)/2,g*(pathW+.3),.8);f([at(s,g*pathW,.5),at(e,g*pathW,.5),at(e,g*pathW,h),at(s,g*pathW,h)],C,I);f([at(s,g*(pathW+.6),-2.2),at(e,g*(pathW+.6),-2.2),at(e,g*(pathW+.6),h),at(s,g*(pathW+.6),h)],C,I);f([at(s,g*pathW,h),at(e,g*pathW,h),at(e,g*(pathW+.6),h),at(s,g*(pathW+.6),h)],DGTP,rf);}}
  for(const[s,d]of[[a,1],[b,-1]]){const c=dtRkAt(r,s-d*1.5);dtArch(T,(u,v,o)=>Q(c.x+c.nx*u+c.ux*d*(o+1),c.z+c.nz*u+c.uz*d*(o+1),v),c.top-.5,c.top+6.4,3.3,3.2,1.7);}
  /* 道をまたぐ石のあばら：背骨のように並ぶ */
  for(const[j,t]of[.045,.2,.225,.38,.405,.43,.58,.605,.76,.785,.81,.945].entries()){const s=a+(b-a)*t,N=12,m=8,w=pathW+1.9,h=6.6+1.6*Math.sin(j*1.9),R=[],C=[];for(let i=0;i<=N;i++){const e=Math.PI*i/N,k=1+.7*Math.pow(Math.abs(Math.cos(e)),3),l=[],o=-Math.cos(e)*w*(1+.1*Math.sin(e)),y=-1.4+(h+1.4)*Math.pow(Math.sin(e),.62);for(let q=0;q<m;q++){const g=q/m*6.2832,v=Math.cos(g)*.85*k*(Math.sin(e)>.97&&Math.cos(g)>.5?1.9:1);l.push((p=>[p[0],p[2],p[1]])(at(s+Math.sin(g)*1.25*k+1.1*Math.sin(e),o-Math.cos(e)*v,y+Math.sin(e)*v)));}R.push(l);C.push([0,1,2].map(q=>l.reduce((x,p)=>x+p[q],0)/m));}
    picSkin(T,R,{m:4.3,closed:1,ref:i=>C[i],col:(i,q)=>mul(DGR[(i+j)&3],q===0?1.16:1.02)});}
  /* 住居：道の両わきに、かたまりで */
  for(const[j,[t,g]]of[[.1,1],[.122,1],[.144,1],[.13,-1],[.26,-1],[.282,-1],[.304,-1],[.326,-1],[.29,1],[.312,1],[.47,1],[.492,1],[.514,1],[.5,-1],[.522,-1],[.64,-1],[.662,-1],[.684,-1],[.67,1],[.692,1],[.714,1],[.86,1],[.882,1],[.875,-1],[.897,-1]].entries()){const s=a+(b-a)*t,c=dtRkAt(r,s),l=rr(7,8.4),o=g*(pathW+1+l/2);hsSeat(H,'dgc',c.x+c.nx*o,c.z+c.nz*o,Math.atan2(-c.nz*g,-c.nx*g),l,rr(8.4,9.6),(1+(j*7%4))*HSH3+.6,mul(DGR[j&3],rr(1.02,1.12)),pick(DGCL),R(),{G:()=>c.top,dp:4});}}
