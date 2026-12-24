// ================= チャルカムの通りと路地の網（作者の指示 2026-12-24「自然な街並みと道の構成を練る」） =================
// 大通り・街道・岸の道から枝分かれさせて、通り→横道→路地の順に伸ばす。どの道も、必ずほかの道から始まり、ほかの道にぶつかって終わる。
// 家・庭・畑はここで決めた道を見て並べる（js/chalkam-town.js）。道を家のあとで引くと、家や畑の上を通ったり、切れたりするため。
const CZRD={};
// 街道の両わきの歩道（家並みの前の土の道）
function chzWalks(){const O=[];for(const rd of MAP.roads){const P=[];for(const s of rd){const l=chkL(s[0],s[1]);if(Math.abs(l[0])<1500&&Math.abs(l[1])<1700)P.push(l);else if(P.length)break;}if(P.length<3)continue;const Q=stSample(P,8,1);
  for(const sg of[-1,1]){let c=[];const end=()=>{if(c.length>5)O.push(c);c=[];};Q.forEach((q,i)=>{const a=Q[Math.max(0,i-2)],b=Q[Math.min(Q.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,p=[q[0]-(b[1]-a[1])/l*13.5*sg,q[1]+(b[0]-a[0])/l*13.5*sg],w=chkW(p[0],0,p[1]);if(chzE(p[0],p[1])<1.0&&roadDist(w[0],w[2])>12&&chzPlaza(p[0],p[1])>1.05&&chkSD(p[0],p[1])>14&&!chzTun(p[0],p[1],2)&&!(q[0]>-40&&q[0]<340&&q[1]<260&&chzRoadW(q[1])>17))c.push(p);else end();});end();}}return O;}
function chzNet(S){const R=rng(60611),add0=(n,k,w,p,o)=>{const s={n,k,w,p,...o};S.push(s);return s;},C=30,G=new Map();
  const put=s=>{for(let i=0;i+1<s.p.length;i++){const a=s.p[i],b=s.p[i+1];for(let x=Math.floor((Math.min(a[0],b[0])-30)/C);x<=Math.floor((Math.max(a[0],b[0])+30)/C);x++)for(let y=Math.floor((Math.min(a[1],b[1])-30)/C);y<=Math.floor((Math.max(a[1],b[1])+30)/C);y++){const k=x*4096+y;let l=G.get(k);if(!l)G.set(k,l=[]);const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;l.push([s,a[0],a[1],(b[0]-a[0])/d,(b[1]-a[1])/d,d]);}}};
  // 近い道：f(道, 距離, 道の向き, 点) を順に見る
  const each=(u,v,f)=>{const l=G.get(Math.floor(u/C)*4096+Math.floor(v/C));if(l)for(const g of l){const t=clamp((u-g[1])*g[3]+(v-g[2])*g[4],0,g[5]),x=g[1]+g[3]*t,y=g[2]+g[4]*t;f(g[0],Math.hypot(u-x,v-y),g[3],g[4],x,y);}};
  const pen=(u,v)=>u>330&&chkPen(u,v)<-4,dm=(u,v)=>Math.hypot((u-CHD.u)/.82,(v-CHD.v)/1.5)/CHD.r;
  const dom=(u,v)=>{const sd=chkSD(u,v);if(sd<18||!pen(u,v)&&(chzE(u,v)>1.03||dm(u,v)<1.97))return false;if(chzPadK(u,v)>.05&&v>262&&sd<51||chzBeach(u,v)>.3&&sd<chzBW(v)+6)return false;if(chzPlaza(u,v)<.99||chzTun(u,v,6)||chzBlvD(u,v)<-2)return false;const w=chkW(u,0,v);return roadDist(w[0],w[2])>9;};
  for(const p of chzWalks())add0('walk','earth',11,p);
  // 水田の土手の上の道：東の街の道は、ここへ出る
  {const p=chzShore(57,p=>p[1]>300&&chzE(p[0],p[1])<1.0&&p[0]<700,10);if(p.length>8)add0('bankw','stone',7,p);}
  const base=S.filter(s=>s.k!=='bank');base.forEach(put);
  // 見えない「元の線」：半島の広い道のふちと、広場のまわり（面はもうあるので、道としては描かない）
  const gh=[];for(const sg of[-1,1]){const p=[];for(let u=246;u<=1500;u+=9)p.push([u,chzMid(u)+sg*(CZW-1)]);gh.push({n:'blv',w:3,p,side:-sg});}{const p=[];for(let i=0;i<=96;i++){const a=i/96*6.2832;p.push([CZA.u+Math.cos(a)*CZA.ru*1.01,CZA.v+Math.sin(a)*CZA.rv*1.01]);}gh.push({n:'plaza',w:3,p,side:-1});}gh.forEach(put);
  // 大通りの切れた端を、いちばん近い道か街道へつなぐ
  const RD=[];for(const rd of MAP.roads)for(const s of rd){const a=chkL(s[0],s[1]);if(Math.hypot(a[0],a[1])<1700)RD.push(a);}
  for(const s of base){if(s.n==='cross'||s.n==='walk')continue;for(const e of[0,1]){const p=e?s.p[s.p.length-1]:s.p[0];let b=null,bd=170,on=false;for(const t of[...base,...gh]){if(t===s)continue;for(const q of t.p){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<t.w/2+3)on=true;if(d<bd){bd=d;b=q;}}}for(const q of RD){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<11)on=true;if(s.n==='beach'&&q[1]>-1300&&q[1]<-1200)continue;/* 門の標識をよける */if(d<bd){bd=d;b=q;}}if(on||!b)continue;
      const n=Math.max(1,Math.round(bd/8)),o=[];let good=true;for(let i=1;i<=n;i++){const q=[p[0]+(b[0]-p[0])*i/n,p[1]+(b[1]-p[1])*i/n];if(chkSD(q[0],q[1])<9)good=false;o.push(q);}if(!good)continue;s.p=e?[...s.p,...o]:[...o.reverse(),...s.p];}}
  G.clear();base.forEach(put);gh.forEach(put);
  // 向きの場：まわりの大通りにそろう。遠い所は丸屋根をまわる向き。直角どうしは同じとみなす（4倍の角度で足す）
  const FS=30,U0=-1080,V0=-1320,NU=92,NV=90,FX=new Float32Array(NU*NV),FY=new Float32Array(NU*NV),PT=[];for(const s of[...base,...gh])for(let i=1,a=0;i<s.p.length;i++){const p=s.p[i-1],q=s.p[i],d=Math.hypot(q[0]-p[0],q[1]-p[1]);a+=d;if(a>14){a=0;const t=4*Math.atan2(q[1]-p[1],q[0]-p[0]);PT.push(p[0],p[1],Math.cos(t),Math.sin(t));}}
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const u=U0+i*FS,v=V0+j*FS,t=4*(Math.atan2((v-CHD.v)/1.5,(u-CHD.u)/.82)+fbm(u/300,v/300,981,2)*.9);let x=Math.cos(t)*.0009,y=Math.sin(t)*.0009;for(let k=0;k<PT.length;k+=4){const d=(PT[k]-u)**2+(PT[k+1]-v)**2;if(d>60000)continue;const w=1/((d+500)*(1+d/9000));x+=PT[k+2]*w;y+=PT[k+3]*w;}const l=Math.hypot(x,y)||1;FX[i*NV+j]=x/l;FY[i*NV+j]=y/l;}
  const dir=(u,v,dx,dy)=>{const a=clamp((u-U0)/FS,0,NU-1.01),b=clamp((v-V0)/FS,0,NV-1.01),i=Math.floor(a),j=Math.floor(b),s=a-i,t=b-j,f=F=>(F[i*NV+j]*(1-s)+F[i*NV+NV+j]*s)*(1-t)+(F[i*NV+j+1]*(1-s)+F[i*NV+NV+j+1]*s)*t;let th=Math.atan2(f(FY),f(FX))/4,bx=dx,by=dy,m=-2;th+=fbm(u/110,v/110,983,2)*.35;for(let k=0;k<4;k++){const c=Math.cos(th+k*1.5708),e=Math.sin(th+k*1.5708),q=c*dx+e*dy;if(q>m){m=q;bx=c;by=e;}}return[bx,by];};
  // 街のはしほど区画を大きくする（家がまばらになり、庭と畑がふえる）
  const fr=(u,v)=>pen(u,v)?1.12:1+.8*smooth01((chzE(u,v)-.66)/.28);
  const grow=(o,p0,nx,ny,g,sep)=>{let x=nx,y=ny,p=[p0[0],p0[1]],len=0,skip=o,sk=0;const L=[p0],mn=sep*.66,sib=sep*.8;for(let st=0;st<150;st++){const f=dir(p[0],p[1],x,y),k=st<3?0:.3;x+=(f[0]-x)*k;y+=(f[1]-y)*k;const l=Math.hypot(x,y)||1;x/=l;y/=l;p=[p[0]+x*4,p[1]+y*4];len+=4;if(skip&&len-sk>o.w/2+14)skip=null;
      if(!dom(p[0],p[1])&&len>o.w/2+4){if(len<34)return null;for(let i=0;i<2;i++)L.pop();return{p:L,end:'out',len};}
      let h=null,hd=1e9,q=null,qd=1e9;each(p[0],p[1],(s,d,ex,ey,X,Y)=>{if(s===skip)return;const par=Math.abs(ex*x+ey*y);if(d<s.w/2+2.4&&d<hd&&(X-L[L.length-1][0])*x+(Y-L[L.length-1][1])*y>-1){hd=d;h=[s,X,Y,par];}if(par>.72&&d<mn&&d<qd){qd=d;q=[s,X,Y];}});
      if(h){if(len<sep*.42)return null;L.push([h[1],h[2]]);const s=h[0];if(h[3]<.72&&!['walk','quay','wall','blv','plaza','ring','beach','bankw'].includes(s.n)&&R()<(g===1?.8:.35)&&len<520){skip=s;sk=len;p=[h[1],h[2]];continue;}return{p:L,end:'hit',len};}
      if(q){if(len<sep*.9)return null;const n=Math.max(1,Math.round(qd/7)),a=L[L.length-1];for(let i=1;i<=n;i++)L.push([a[0]+(q[1]-a[0])*i/n,a[1]+(q[2]-a[1])*i/n]);for(const e of L.slice(-n))if(!dom(e[0],e[1])&&e!==L[L.length-1])return null;return{p:L,end:'par',len};}
      L.push(p);}return L.length>6?{p:L,end:'out',len}:null;};
  for(let ps=0;ps<4;ps++){const Q=ps?[...gh,...base,...S.filter(s=>s.n==='lane')].map(s=>[s,s.g||0]):[...gh,...base.filter(s=>s.n!=='beach')].map(s=>[s,0]);if(!ps)CZRD.N={hit:0,par:0,out:0,n:0};let n=CZRD.N.n;
  for(let qi=0;qi<Q.length&&n<2600;qi++){const[s,g0]=Q[qi],g=g0+1;if(g>5&&!ps||g>8)continue;const bs=ps?(ps%2?39:60):g===2||g===4?78:38;const at=stSample(s.p,3,1);let next=(g===1?12:20)+R()*20;
    for(let i=1,acc=0;i+1<at.length;i++){acc+=3;if(acc<next)continue;const a=at[i-1],b=at[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,ty=(b[1]-a[1])/l,p=at[i],k=fr(p[0],p[1]);let any=0;
      for(const sg of(s.side?[s.side]:R()<.5?[1,-1]:[-1,1])){const nx=-ty*sg,ny=tx*sg,sep=bs*k;
        // すぐ横に、同じ道から出た平行な道があればやめる
        const e=[p[0]+nx*(s.w/2+13),p[1]+ny*(s.w/2+13)];if(!dom(e[0],e[1]))continue;let bad=false;each(e[0],e[1],(t,d,ex,ey)=>{if(t!==s&&(Math.abs(ex*nx+ey*ny)>.72&&d<Math.min(29,sep*.8)||d<t.w/2+7))bad=true;});if(bad)continue;
        const r=grow(s,p,nx,ny,g,sep);if(!r||r.end==='out'&&(r.len<55||ps||p[0]<-740&&g>1))continue;CZRD.N[r.end]++;for(let q=0;q<2;q++)for(let i=1;i+1<r.p.length;i++)r.p[i]=[(r.p[i-1][0]+2*r.p[i][0]+r.p[i+1][0])/4,(r.p[i-1][1]+2*r.p[i][1]+r.p[i+1][1])/4];
        const big=g===1&&r.len>150,o=add0('lane',s.n==='plaza'?'stone':big||pen(p[0],p[1])?'earth':'alley',(s.n==='plaza'?6:big?5.6:g<=2?4.4:3.6)+(pen(p[0],p[1])?1.8:0),r.p,{g,cul:r.end==='out'});put(o);Q.push([o,g]);n++;any=1;}
      acc=0;next=any?bs*k*(.86+R()*.34):6;}}CZRD.N.n=n;}
  // 街道から分かれる長い通りは、石畳の大通りにする（作者の指示 2026-12-24）。街道ぞいに約100mおき
  {const W=S.filter(s=>s.n==='walk'),st=S.filter(s=>s.k==='stone'&&s.n!=='lane').flatMap(s=>s.p.filter((q,i)=>!(i%3)||i===s.p.length-1)),len=s=>s.p.reduce((a,q,i)=>i?a+Math.hypot(q[0]-s.p[i-1][0],q[1]-s.p[i-1][1]):0,0),at=s=>[s.p[0],s.p[s.p.length-1]].find(e=>W.some(w=>w.p.some(q=>Math.hypot(q[0]-e[0],q[1]-e[1])<8))),A=[];
    for(const[s,l,e]of S.filter(s=>s.n==='lane'&&!s.cul).map(s=>{const e=at(s),o=e&&(e===s.p[0]?s.p[s.p.length-1]:s.p[0]);return[s,len(s)+(o&&st.some(q=>Math.hypot(q[0]-o[0],q[1]-o[1])<22)?400:0),e];}).filter(q=>q[2]&&(q[1]>400?q[1]>500:q[1]>230)).sort(/* 石畳どうしをつなぐ通りを先に選ぶ */(a,b)=>b[1]-a[1])){const m=s.p[Math.min(s.p.length-1,Math.floor(s.p.length*.3))];if(A.some(a=>Math.hypot(a[0]-e[0],a[1]-e[1])<100)||st.some(q=>Math.hypot(q[0]-m[0],q[1]-m[1])<55))continue;A.push(e);s.n='ave';s.k='stone';s.w=7.6;}CZRD.N.ave=A.length;}
  // 路地の辻の小さな広場（井戸と木）
  CZ.SQ=[];for(const s of S)if(s.n==='lane'&&s.g>=2&&!s.cul&&CZ.SQ.length<16){const p=s.p[s.p.length-1],w=chkW(p[0],0,p[1]);if(R()<.2&&!pen(p[0],p[1])&&chzE(p[0],p[1])<.86&&roadDist(w[0],w[2])>50&&chzPlaza(p[0],p[1])>1.9&&chkSD(p[0],p[1])>80&&!CZ.SQ.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<230))CZ.SQ.push([p[0],p[1],12.5]);}
}
// 街なかの街道の中心線（門の外 40m まで）。前の線と重なる点は数えない
function chzTrunkL(){if(CZRD.TK===MAP.roads)return CZRD.TL;const O=[],ds=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);for(const rd of MAP.roads){let c=[],pv=null;const end=()=>{if(c.length>3)O.push(c);c=[];};for(const s of rd)for(const l of[chkL(s[0],s[1]),chkL(s[2],s[3])]){if(Math.abs(l[0])<1600&&Math.abs(l[1])<1700&&chzE(l[0],l[1])<1.075&&!O.some(q=>q.some((e,i)=>i&&stSegD(l,q[i-1],e)<3))){if(!c.length&&pv&&ds(l,pv)<60)c.push(pv);/* 枝分かれの点から始める。省くと、分かれ目で石畳が切れる */if(!c.length||ds(l,c[c.length-1])>1)c.push(l);}else{if(c.length)c.push(l);end();}pv=l;}end();}
  // 街のまん中で出会う2本は、まっすぐ続く1本にまとめる
  for(let i=0;i<O.length;i++)for(let k=i+1;k<O.length;k++)for(const[a,b]of[[0,0],[0,1],[1,0],[1,1]]){const A=a?O[i]:O[i].slice().reverse(),B=b?O[k].slice().reverse():O[k],n=A.length;if(!A||!B||n<3||B.length<3||ds(A[n-1],B[0])>2)continue;const x=A[n-1][0]-A[n-3][0],y=A[n-1][1]-A[n-3][1],z=B[2][0]-B[0][0],w=B[2][1]-B[0][1];if((x*z+y*w)/(Math.hypot(x,y)*Math.hypot(z,w))<.8)continue;O[i]=[...A,...B.slice(1)];O.splice(k,1);k=i;break;}
  CZRD.TK=MAP.roads;return CZRD.TL=O.map(c=>stSample(c,6,1));}
function stSegD(p,a,b){const x=b[0]-a[0],y=b[1]-a[1],t=clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1),0,1);return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t);}
// 街道の、街なかの石畳：まん中に鋼の帯のある車道、縁石、広い歩道、灯り。広場へ近づくほど車道が広がる
function* chzTrunk({face,gh,stp,up,pk,mul,C,rod,box,efc}){const T=chzTrunkL(),dl=(u,v,k)=>{let m=1e9;const L=T[k];for(let i=1;i<L.length;i++){const a=L[i-1];if(Math.abs(a[0]-u)+Math.abs(a[1]-v)>70)continue;m=Math.min(m,stSegD([u,v],a,L[i]));}return m;};
  for(let t=0;t<T.length;t++){const Q=T[t];let pr=null,n=0;for(let i=0;i<Q.length;i++){yield;const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,w=Q[i][1]<260&&Q[i][0]>-60&&Q[i][0]<360?Math.max(9.4,chzRoadW(Q[i][1])):9.4,o=w+(9.4-8.2*smooth01((w-11)/8)),
      X=[[-o-.7,-.9],[-o,.26],[-w-.3,.26],[-w,.13],[-w*.55,.16],[-1.3,.19],[1.3,.19],[w*.55,.16],[w,.13],[w+.3,.26],[o,.26],[o+.7,-.9]],cu=X.map(([k,h])=>{const u=Q[i][0]+nx*k,v=Q[i][1]+ny*k;return[u,gh(u,v)+h,v];});
      for(const j of[1,2,3,4,6,7,8,9,10])stp(cu[j][0],cu[j][2]);
      if(pr)for(let j=0;j<11;j++){const m=[(cu[j][0]+pr[j+1][0])/2,(cu[j][2]+pr[j+1][2])/2];if(chkSD(m[0],m[1])<6)continue;const Z=[pr[j],pr[j+1],cu[j+1],cu[j]];let op=0,sk=Z.filter(p=>chzPlaza(p[0],p[2])<.995).length;for(let k=0;k<T.length;k++)if(k!==t){if(dl(m[0],m[1],k)<9.2)op=1;if(k<t)sk=Math.max(sk,Z.filter(p=>dl(p[0],p[2],k)<18.6).length);}if(sk>3)continue;/* 全部かくれる面だけ省く。半分かくれる面は少し下げて重ね、砂のすき間を出さない */
        const side=j<3||j>7;let V=[pr[j],pr[j+1],cu[j+1],cu[j]];if(sk||op&&side)V=V.map(p=>[p[0],gh(p[0],p[2])+(sk?.07:.15),p[2]]);
        const q=j===0||j===10||j===2||j===8?C.K:j===1||j===9?(op?pk(C.A):mul(C.L,n%2?.92:1)):j===5?(n%6===0?mul('#6f7d86',.9):pk(C.B)):j===4||j===6?mul(pk(C.A),.95):pk(C.A);face(V,op&&side?pk(C.A):q,up(cu[j]));}
      if(i%3===0&&w<17)for(const g of[-1,1]){if((i/3+(g>0?1:0))%2)continue;const k=(w+1.5)*g,x=Q[i][0]+nx*k,z=Q[i][1]+ny*k;if(chzPlaza(x,z)<1.04||chzSt2(x,z)<1.4||T.some((_,e)=>e!==t&&dl(x,z,e)<20))continue;const y=gh(x,z);rod([x,y-.6,z],[x,y+7.6,z],.17,'#5b6a74');rod([x,y+7.5,z],[x-nx*3*g,y+8,z-ny*3*g],.11,'#5b6a74',4);const e=[x-nx*3*g,y+7.9,z-ny*3*g];box(e[0],e[2],0,.9,.9,e[1]-.1,e[1]+.16,'#8398a8');efc([[e[0]-.4,e[1]-.14,e[2]-.4],[e[0]+.4,e[1]-.14,e[2]-.4],[e[0]+.4,e[1]-.14,e[2]+.4],[e[0]-.4,e[1]-.14,e[2]+.4]],'#ffe0a0',[e[0],e[1]+5,e[2]]);box(x,z,0,.7,.7,y-.6,y+.9,'#8398a8');}
      pr=cu;n++;}}}
// 歩道のほかの道のふちまでの距離（灯りを、わき道の口に立てないため）
function chzSt2(u,v){let m=40;for(const s of chzPlan().S){if(s.n==='walk'||s.k==='bank')continue;for(let i=1;i<s.p.length;i++){const a=s.p[i-1];if(Math.abs(a[0]-u)+Math.abs(a[1]-v)>40)continue;m=Math.min(m,stSegD([u,v],a,s.p[i])-s.w/2);}}return m;}
// 街なかの街道の中心線までの距離（遠ければ 99）
function chzTrunkD(u,v){let m=99;for(const L of chzTrunkL())for(let i=1;i<L.length;i++){const a=L[i-1];if(Math.abs(a[0]-u)+Math.abs(a[1]-v)<70)m=Math.min(m,stSegD([u,v],a,L[i]));}return m;}
