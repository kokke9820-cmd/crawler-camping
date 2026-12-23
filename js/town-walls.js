/* ================= 鉄塔市ヴァラの大きな壁（2026-12-23。講評「近くで見ると、何もない平らな面が続く」） =================
   段々のピラミッド（VAL.PY）の壁に、笠石・足元の影・控え柱・壁龕（へこみ）の列・窓・よじ登る配管・つぎはぎの鉄板・段に食いついた家を付ける。
   T＝valaParts の道具（R・face・efc・mul・obox・vh・cyl）、G＝pyr の返した物。寸法は m。段の高さ dh は約4〜7m。 */
function valWall(P,G,T){const{R,face,efc,mul,vh,cave}=T,n=P.n,dh=G.dh,Wp=G.Wp,red=P.kind==='red',pale=P.kind==='pale',peak=P.kind==='peak',SD=[[0,-1],[1,0],[0,1],[-1,0]],rr=(a,b)=>a+(b-a)*R(),pick=A=>A[Math.floor(R()*A.length)];
  if(P.kind==='top')return;
  const s=k=>P.s*(1-k/n),y0=P.y0||0;let wc=red?['#a8786c','#b48678','#94665c']:pale?['#d8bc98','#c8aa84','#e6ceac']:['#b87264','#a4604f','#c88676'];const DK='#2a1712';
  // 面 fi の、横 t・高さ y・壁の面から外へ o の点（k 段目の壁）
  const pt=(fi,k,t,y,o)=>{const[a,b]=SD[fi],q=s(k)+o;return Wp(a*q-b*t,y,b*q+a*t);},ref=(k)=>Wp(0,k*dh,0);
  const quad=(fi,k,t0,t1,ya,yb,o,c,em)=>(em?efc:face)([pt(fi,k,t0,ya,o),pt(fi,k,t1,ya,o),pt(fi,k,t1,yb,o),pt(fi,k,t0,yb,o)],c,ref(k));
  // 出っぱり：前・両わき・上の4面
  const bx=(fi,k,t0,t1,ya,yb,o,c,ct)=>{const A=(t,y,q)=>pt(fi,k,t,y,q),m=Wp(0,(ya+yb)/2,0),mid=pt(fi,k,(t0+t1)/2,(ya+yb)/2,-1);face([A(t0,ya,o),A(t1,ya,o),A(t1,yb,o),A(t0,yb,o)],c,m);face([A(t0,ya,-0.2),A(t0,ya,o),A(t0,yb,o),A(t0,yb,-0.2)],mul(c,0.86),mid);face([A(t1,ya,-0.2),A(t1,ya,o),A(t1,yb,o),A(t1,yb,-0.2)],mul(c,0.86),mid);face([A(t0,yb,-0.2),A(t0,yb,o),A(t1,yb,o),A(t1,yb,-0.2)],ct||mul(c,1.15),[mid[0],-999,mid[2]]);};
  // 上が丸いへこみ：明るい枠と、暗い奥
  const arch=(fi,k,t,w,ya,h,c,lit)=>{const r=w/2,ring=(e,o)=>{const L=[pt(fi,k,t-r-e,ya,o)];for(let i=0;i<=5;i++){const a=Math.PI*(1-i/5);L.push(pt(fi,k,t+Math.cos(a)*(r+e),ya+h-r+Math.sin(a)*(r+e),o));}L.push(pt(fi,k,t+r+e,ya,o));return L;};face(ring(0.45,0.3),c,ref(k));face(ring(0,0.36),lit?'#5a2c18':DK,ref(k));if(lit)quad(fi,k,t-r*0.6,t+r*0.6,ya+0.4,ya+h*0.5,0.42,'#ff9a48',1);};
  const top=Math.floor(n*P.tr),vis=red?[1,2,3]:pale?[1,2,3]:[2,3,1],lim=Math.floor(top*(red?0.86:0.9));
  // 階段と洞穴の口の所には付けない
  const free=(fi,k,t0,t1)=>{const y=k*dh;if(red&&fi===2)for(const[u,w]of[[-150,20],[-20,16],[120,22]])if(-t1<u+w/2+3&&-t0>u-w/2-3)return false;for(const[u,w,h,f]of cave||[])if(f===fi&&y<h+9){const c=fi===2?-u:u;if(t1>c-w/2-6&&t0<c+w/2+6)return false;}return true;};
  // 赤い遺跡は、正面だけが赤い石
  const wc0=wc,wcF=['#b8342e','#cc5044','#8e2a26'];
  for(const fi of vis)for(let k=0;k<lim;k++){wc=red&&fi===2?wcF:wc0;const S=s(k),ya=k*dh,yb=ya+dh,far=k>top*0.4;
    // 笠石と足元の影：段の線を、1本の線でなく厚みのある形にする
    {const sg=Math.max(2,Math.round(2*S/(far?90:36)));for(let i=0;i<sg;i++){const t0=-S+2*S*i/sg,t1=-S+2*S*(i+1)/sg;if(!free(fi,k,t0,t1))continue;if(R()<0.93){bx(fi,k,t0+0.15,t1-0.15,yb-0.9-R()*0.3,yb+0.12,0.55,mul(wc[1],rr(0.92,1.16)));}quad(fi,k,t0,t1,ya,ya+0.7,0.06,mul(wc[2],0.62));}}
    const band=k%7===3;
    if(band&&!far){ // へこみの列（段ごとに幅を変える）
      const w=dh*0.62,gp=w*2.1,m=Math.floor(2*S*0.94/gp);for(let i=0;i<m;i++){const t=(i-(m-1)/2)*gp;if(!free(fi,k,t-w,t+w)||R()<0.07)continue;if(R()<0.1){bx(fi,k,t-w/2,t+w/2,ya,ya+dh*0.8,0.35,mul('#7a5648',rr(0.8,1.2)));continue;}arch(fi,k,t,w,ya+0.2,dh*0.82,mul(wc[1],1.14),R()<0.07);}
    }else{ // 窓・つぎはぎ・雨だれ
      const m=Math.floor(2*S/(far?36:16));for(let i=0;i<m;i++){const t=-S+2*S*(i+R())/m*0.98+1,q=R();if(!free(fi,k,t-3,t+3)||Math.abs(t)>S-3)continue;
        if(q<0.42){const c=1+Math.floor(R()*4),h=rr(1.4,2.3),y=ya+dh*rr(0.28,0.42),st=rr(2,2.8);for(let z=0;z<c;z++){const u=t+z*st;if(u>S-2)break;if(!far)quad(fi,k,u-0.75,u+0.75,y-0.25,y+h+0.25,0.14,mul(wc[1],1.12));quad(fi,k,u-0.5,u+0.5,y,y+h,0.2,R()<0.06?'#ffc070':DK,0);}}
        else if(q<0.56){const w=rr(3,8),h=dh*rr(0.4,0.85);bx(fi,k,t-w/2,t+w/2,ya+0.3,ya+0.3+h*0.9,0.28,mul(pick(['#7a4a3a','#6a5a52','#8a6248','#5a5450','#94705a']),rr(0.8,1.15)));for(let z=1;z<3;z++)quad(fi,k,t-w/2+w*z/3-0.12,t-w/2+w*z/3+0.12,ya+0.3,ya+0.2+h*0.9,0.34,'#3a2822');}
        else if(q<0.8){if(far)continue;const w=rr(0.8,3.2);quad(fi,k,t-w/2,t+w/2,ya+0.7,yb-0.9,0.08,mul(wc[R()<0.6?2:1],rr(0.68,0.88)));}
        else if(q<0.86&&!far){/* 出窓・見張りの張り出し */const w=rr(2.6,4.4);bx(fi,k,t-w/2,t+w/2,ya+dh*0.35,ya+dh*0.92,1.7,mul(wc[0],1.06),mul(wc[2],0.8));quad(fi,k,t-w*0.3,t+w*0.3,ya+dh*0.5,ya+dh*0.75,1.78,R()<0.25?'#ffc070':DK);}}}
    // 控え柱：数段を通して積み重なる太い柱
    const ph=red?38:pale?44:30,np=Math.floor(2*S/ph);for(let i=0;i<=np;i++){const t=(i-np/2)*ph,w=red?4.4:5;if(Math.abs(t)>S-w||!free(fi,k,t-w,t+w)||far&&i%2)continue;const kk=Math.floor(k/7),br=((i*31+kk*17+fi*7)%11)<2;if(br){if(k%7===0)for(let z=0;z<3;z++)bx(fi,k,t+rr(-4,2),t+rr(2.2,4),ya,ya+rr(1,3),rr(1.2,2.6),mul(wc[2],rr(0.8,1.1)));continue;}
      const o=2.5-(k%7)*0.22;bx(fi,k,t-w/2,t+w/2,ya,yb+0.3,o,mul(wc[0],rr(0.94,1.1)));if(k%7===6)bx(fi,k,t-w/2-0.8,t+w/2+0.8,yb-1.4,yb+0.6,o+0.7,mul(wc[1],1.12));if(k%7===2&&!far)quad(fi,k,t-0.6,t+0.6,ya+dh*0.25,ya+dh*0.75,o+0.07,DK);}}
  // よじ登る配管：段の壁を上がり、段の上をはう。3本1組。ところどころに弁の箱とつなぎの輪
  const pipes=red?12:pale?8:5;for(let i=0;i<pipes;i++){const fi=vis[i%vis.length],tt=rr(-0.62,0.62)*P.s,kt=Math.floor(rr(0.3,0.75)*top),m=1+Math.floor(R()*3),c=pick(['#6a5a52','#7a4a3c','#54565a','#8a6a4c']);let t=tt;for(let k=0;k<kt&&Math.abs(t)<s(k+1)-6;k++){if(!free(fi,k,t-4,t+4)){if(k)break;continue;}const ya=k*dh;for(let q=0;q<m;q++){const u=t+q*1.9,r=0.62;bx(fi,k,u-r,u+r,ya,ya+dh+r,1.25,mul(c,1-q*0.08));/* 段の上 */const a=pt(fi,k,u-r,ya+dh+1.1,1.2),b=pt(fi,k,u+r,ya+dh+1.1,1.2),d=pt(fi,k+1,u+r,ya+dh+1.1,1.2),e=pt(fi,k+1,u-r,ya+dh+1.1,1.2);face([a,b,d,e],mul(c,1.16),Wp(0,-999,0));const h0=ya+dh;for(const[p,z,sg]of[[a,e,-1],[b,d,1]])face([p,z,[z[0],y0+h0,z[2]],[p[0],y0+h0,p[2]]],mul(c,0.8),pt(fi,k,u-sg*-0,h0,0.6));if(k%2===0)bx(fi,k,u-r-0.3,u+r+0.3,ya+dh*0.45,ya+dh*0.45+0.9,1.5,mul(c,0.7));}
      if(R()<0.08)bx(fi,k,t-1.6,t+m*1.9+0.4,ya+dh*0.15,ya+dh*0.7,2.4,pick(['#8a7a50','#5a6a6a','#7a4038']));if(R()<0.16)t+=rr(-1,1)*0;}}
  // 段に食いついた家（遺跡を蝕む街）：下ほど多く、何軒かずつかたまる
  const nc=red?74:pale?46:18,PAL=red||peak?['#c48a78','#d2a08a','#b98272','#e0b09a','#a87464']:['#d8b494','#c8a07e','#e4c8a8','#b98c70'];
  for(let i=0;i<nc;i++){const fi=vis[Math.floor(Math.pow(R(),1.2)*vis.length)],k0=Math.floor(Math.pow(R(),1.7)*lim*0.8),t0=rr(-0.86,0.86)*s(k0+1),m=3+Math.floor(R()*8);let t=t0,k=k0;for(let q=0;q<m;q++){const w=rr(5,9),d=rr(5,7);if(Math.abs(t)<s(k+1)-w*0.6&&free(fi,k,t-w/2,t+w/2)){const p=pt(fi,k+1,t,0,d/2-0.6),a=Math.atan2(SD[fi][1],SD[fi][0])+P.rot,y=y0+(k+1)*dh;if(valLv(p[0],p[2])<0||valSurf(p[0],p[2])<y+2)vh(p[0],p[2],a,d,w,rr(3.4,dh*1.7),y,mul(pick(PAL),rr(0.86,1.1)),R());}t+=w+rr(-0.4,1.2);if(R()<0.3){k=clamp(k+(R()<0.5?1:-1),0,lim-1);t=t0+rr(-8,8);}}}
}

// トンネルの口の幅の半分（高さ y の所）。下6割は真っすぐ、上は丸い天井
// 街の座標 p が、赤い遺跡のトンネルの通り道に入るか
function valInCave(p,CV){const P=VAL.PY[0],dx=p[0]-P.x,dz=p[1]-P.z,u=dx*Math.cos(P.rot)+dz*Math.sin(P.rot),v=-dx*Math.sin(P.rot)+dz*Math.cos(P.rot);return CV.some(q=>{const[a,b]=q[3]===2?[u,v]:[-v,u];return Math.abs(a-q[0])<q[1]/2+5&&b>P.s-270&&b<P.s+12;});}
function valCaveW(q,y){const[,w,h]=q,s=h*0.58;return y>=h?0:w/2*(y<s?1:Math.sqrt(1-((y-s)/(h-s))**2));}
/* 鉄塔市ヴァラのトンネル（作者の指示 2026-12-23）。壁に黒い面を貼るのではなく、ピラミッドを切り抜いて、床・壁・丸い天井のある本物の穴にする。
   奥ほど暗い色にして、灯りの列・骨組みの輪・配管・両わきの通路と小部屋の窓・奥の大扉で、続いている感じを出す。q＝[横の真ん中・幅・高さ・面] */
function valTunnel(P,G,T,q){const{R,face,efc,mul,mix}=T,[uc,W,H,fi]=q,n=P.n,dh=G.dh,S0=P.s,big=W>70,D=big?250:W>50?150:110,rr=(a,b)=>a+(b-a)*R(),pick=A=>A[Math.floor(R()*A.length)];
  const L=(u,y,v)=>fi===2?G.Wp(uc+u,y,v):G.Wp(v,y,-(uc+u)),front=y=>S0*(1-Math.min(n,Math.floor(y/dh+1e-4))/n),ve=S0-D,cen=(v)=>L(0,H*0.45,v);
  // 明るさ：口から奥へ暗くなる
  const lit=v=>{const t=clamp((S0-v)/D,0,1);return 0.17+0.83*Math.pow(1-t,2.1);},V=[];for(let i=0;i<=(big?16:9);i++)V.push(S0-D*Math.pow(i/(big?16:9),1.15));
  const st=H*0.58,PR=[];/* 断面：左下→天井→右下 */{const N=big?18:12;PR.push([-W/2,0],[-W/2,st*0.5]);for(let i=0;i<=N;i++){const a=Math.PI*(1-i/N);PR.push([Math.cos(a)*W/2,st+Math.sin(a)*(H-st)]);}PR.push([W/2,st*0.5],[W/2,0]);}
  const RC=['#9c4238','#8a3a32','#a85046','#7c3630'];
  // 断面の線を段の高さで割る（上の段ほど口が奥へ下がるので、切り口がそろうように）
  const PS=[];for(let i=0;i+1<PR.length;i++){const a=PR[i],b=PR[i+1],c=[0,1];const lo=Math.min(a[1],b[1]),hi=Math.max(a[1],b[1]);for(let k=Math.ceil(lo/dh+0.01);k*dh<hi-0.01;k++)c.push((k*dh-a[1])/(b[1]-a[1]));c.sort((x,y)=>x-y);for(let j=0;j+1<c.length;j++){const m=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];PS.push([m(c[j]),m(c[j+1])]);}}
  const fr2=(a,b)=>front(Math.min(a[1],b[1])+0.02);
  for(const[a,b]of PS){const f0=fr2(a,b);for(let i=0;i+1<V.length;i++){const vv0=Math.min(V[i],f0),v1=V[i+1];if(vv0<=v1)continue;const p=[L(a[0],a[1],vv0),L(b[0],b[1],vv0),L(b[0],b[1],v1),L(a[0],a[1],v1)],vm=(vv0+v1)/2,m=L((a[0]+b[0])/2,(a[1]+b[1])/2,vm),c=cen(vm),out=m.map((x,k)=>2*x-c[k]);face(p,mul(pick(RC),lit(vm)*rr(0.86,1.1)*(a[1]>st?0.86:1)),out);}}
  // 床：石だたみの広い道と、両わきの一段高い歩道、真ん中の排水みぞ
  const kw=W*0.17,FL=[[-W/2,-W/2+kw,1.5,'#8a6a5a'],[-W/2+kw,-W*0.04,0.25,'#7a675a'],[-W*0.04,W*0.04,0.1,'#3c302a'],[W*0.04,W/2-kw,0.25,'#7a675a'],[W/2-kw,W/2,1.5,'#8a6a5a']],V2=[S0+(big?26:14)].concat(V);
  for(const[a,b,y,c]of FL){const m=Math.max(1,Math.round((b-a)/8));for(let i=0;i+1<V2.length;i++){const sub=i?2:1;for(let z=0;z<sub;z++)for(let j=0;j<m;j++){const vv0=V2[i]+(V2[i+1]-V2[i])*z/sub,v1=V2[i]+(V2[i+1]-V2[i])*(z+1)/sub,u0=a+(b-a)*j/m,u1=a+(b-a)*(j+1)/m;if(y>1&&i===0)continue;face([L(u0,y,vv0),L(u1,y,vv0),L(u1,y,v1),L(u0,y,v1)],mul(c,lit((vv0+v1)/2)*rr(0.88,1.1)),L((u0+u1)/2,-99,(vv0+v1)/2));}}}
  for(const g of[-1,1]){const u=g*(W/2-kw);for(let i=0;i+1<V.length;i++)face([L(u,0,V[i]),L(u,1.5,V[i]),L(u,1.5,V[i+1]),L(u,0,V[i+1])],mul(i%2?'#c8a03c':'#5a4a40',lit((V[i]+V[i+1])/2)*0.9),L(u+g*9,0.7,V[i]));face([L(u,0,S0),L(g*W/2,0,S0),L(g*W/2,1.5,S0),L(u,1.5,S0)],'#8a6a5a',L(u,0.7,S0-9));}
  // 骨組みの輪（鉄の太い枠）。口の1本めは、とくに太い石の枠
  const rib=(v,t,w,col,k)=>{const Q=PR.map(([x,y])=>{const c=y>st?st:y,dx=x,dy=y-c,l=Math.hypot(dx,dy)||1;return[x-dx/l*t,Math.max(0,y-dy/l*t)];});for(let i=0;i+1<PR.length;i++){const a=PR[i],b=PR[i+1],c=Q[i],d=Q[i+1],B=front(Math.max(a[1],b[1])),vv=Math.min(v,B+w*0.3),m=mul(col,lit(vv)*k*(i%2?0.94:1.05)),bk=L((a[0]+b[0])/2,(a[1]+b[1])/2,vv-40);face([L(a[0],a[1],vv),L(b[0],b[1],vv),L(d[0],d[1],vv),L(c[0],c[1],vv)],m,bk);face([L(c[0],c[1],vv),L(d[0],d[1],vv),L(d[0],d[1],vv-w),L(c[0],c[1],vv-w)],mul(m,0.7),L((c[0]+d[0])/2*1.6,(c[1]+d[1])/2+(c[1]>st?30:0),vv-w/2));}};
  const nr=big?9:6;for(let i=1;i<nr;i++){const v=S0-D*0.05-D*0.95*i/nr;rib(v,big?2.6:1.7,big?2.4:1.6,i%2?'#6a5a54':'#8a4a40',1.12);
    // 天井から下がる灯りと、壁の灯り（宙に浮かないよう、つり棒でつなぐ）
    if(v<front(H*0.9)){const y=H-(big?15:9),e=big?1.9:1.1,rod=(x)=>{for(const[p,z]of[[1,0],[0,1]])face([L(x-0.18*p,y,v-0.18*z),L(x+0.18*p,y,v+0.18*z),L(x+0.18*p,H-1,v+0.18*z),L(x-0.18*p,H-1,v-0.18*z)],mul('#3a302c',0.6),L(x,y,v-50));};rod(0);for(const[p,z]of[[1,0],[0,1]])efc([L(-e*p*2,y-1.1,v-e*z*2),L(e*p*2,y-1.1,v+e*z*2),L(e*p*2,y,v+e*z*2),L(-e*p*2,y,v-e*z*2)],i%3?'#ffc47a':'#ffe0a8',L(0,y,v-50));face([L(-e*2.2,y+0.1,v-e*2.2),L(e*2.2,y+0.1,v-e*2.2),L(e*2.2,y+0.1,v+e*2.2),L(-e*2.2,y+0.1,v+e*2.2)],'#2e2622',L(0,y-9,v));}
    for(const g of[-1,1]){const u=g*(W/2-(big?2.9:2)),y=big?9:6;if(v<front(y))efc([L(u,y,v-3),L(u,y,v-3.9),L(u,y+2.6,v-3.9),L(u,y+2.6,v-3)],'#ffa650',L(g*W,y,v));}}
  rib(S0+0.8,big?5:3.4,big?5:3.4,'#c05046',1.05);
  // 両わきの通路（2段）：手すり・小部屋の戸口と窓。壁の中に人が住んでいる
  for(const g of[-1,1])for(const[y,o]of big?[[17,5.5],[33,4.5]]:[[14,3]]){const vs=front(y)-6,u0=g*W/2,u1=g*(W/2-o),m=Math.floor((vs-ve)/9);for(let i=0;i<m;i++){const vv0=vs-i*9,v1=vv0-9,l=lit((vv0+v1)/2),c=mul('#7a4e42',l*rr(0.95,1.15)),mid=L((u0+u1)/2,y-0.4,(vv0+v1)/2);face([L(u0,y,vv0),L(u1,y,vv0),L(u1,y,v1),L(u0,y,v1)],mul(c,1.2),L(u0,y-9,vv0));face([L(u1,y-1.1,vv0),L(u1,y,vv0),L(u1,y,v1),L(u1,y-1.1,v1)],c,mid);face([L(u0,y-1.1,vv0),L(u1,y-1.1,vv0),L(u1,y-1.1,v1),L(u0,y-1.1,v1)],mul(c,0.6),L(u0,y+9,vv0));
      // 手すり
      face([L(u1,y+1,vv0),L(u1,y+1.25,vv0),L(u1,y+1.25,v1),L(u1,y+1,v1)],mul('#a08468',l),mid);for(const z of[0.05,0.5])face([L(u1,y,vv0-9*z),L(u1,y+1.1,vv0-9*z),L(u1,y+1.1,vv0-9*z-0.3),L(u1,y,vv0-9*z-0.3)],mul('#8a7058',l),mid);
      // 持ち送り
      face([L(u0,y-4.2,vv0-0.4),L(u0,y-1,vv0-0.4),L(u1,y-1,vv0-0.4)],mul(c,0.9),L(u0,y,vv0-9));
      const w=u0-g*0.15,on=R()<0.42;(on?efc:face)([L(w,y+0.1,vv0-2),L(w,y+0.1,vv0-3.6),L(w,y+2.7,vv0-3.6),L(w,y+2.7,vv0-2)],on?'#ffb464':'#1c1210',L(g*W,y,vv0));if(R()<0.8){const e=R()<0.5;(e?efc:face)([L(w,y+1.2,vv0-5),L(w,y+1.2,vv0-6.8),L(w,y+2.6,vv0-6.8),L(w,y+2.6,vv0-5)],e?'#ffd08a':'#1c1210',L(g*W,y,vv0));}}}
  // 壁をはう配管（3本）と、床の荷
  for(const[g,y,r]of[[-1,7,1],[-1,9.6,0.7],[1,6,1.2]]){const u=g*(W/2-r-0.5),c=pick(['#6a5a52','#7a4a3c','#5c5e60']),vv0=S0-8,N=6;for(let i=0;i<N;i++){const A=(a,v)=>L(u+Math.cos(a)*r,y+Math.sin(a)*r,v),a0=i/N*6.2832,a1=(i+1)/N*6.2832;for(let j=0;j<4;j++){const p=vv0+(ve-vv0)*j/4,z=vv0+(ve-vv0)*(j+1)/4;face([A(a0,p),A(a1,p),A(a1,z),A(a0,z)],mul(c,lit((p+z)/2)*(Math.sin((a0+a1)/2)>0?1.2:0.75)),L(u,y,(p+z)/2));}}face(Array.from({length:N},(_,i)=>L(u+Math.cos(i/N*6.2832)*r,y+Math.sin(i/N*6.2832)*r,vv0)),'#1c1412',L(u,y,vv0-9));}
  for(let i=0;i<(big?26:9);i++){const g=R()<0.5?-1:1,v=S0-6-R()*D*0.6,u=g*(W/2-kw*rr(0.35,0.8)),s=rr(1,2.2),h=rr(1,2.6),l=lit(v),c=mul(pick(['#8a4a3a','#4f6a70','#8c7a4a','#6e625a','#a08a62']),l),m=L(u,1.5+h/2,v),B=[[u-s,v-s],[u+s,v-s],[u+s,v+s],[u-s,v+s]];for(let k=0;k<4;k++){const a=B[k],b=B[(k+1)%4];face([L(a[0],1.5,a[1]),L(b[0],1.5,b[1]),L(b[0],1.5+h,b[1]),L(a[0],1.5+h,a[1])],mul(c,k%2?0.9:1),m);}face(B.map(b=>L(b[0],1.5+h,b[1])),mul(c,1.2),L(u,-9,v));}
  // 奥：少し開いた大扉と、すき間からもれる灯り
  {const hw=y=>valCaveW(q,y),M=[];for(const[x,y]of PR)M.push(L(x,y,ve));face(M,'#1d1210',L(0,H/2,ve-50));const dw=W*0.3,DH=H*0.62;for(const g of[-1,1]){const a=g*dw*0.16,b=g*dw;face([L(a,0.3,ve+1.5),L(b,0.3,ve+0.5),L(b,DH,ve+0.5),L(a,DH,ve+1.5)],'#3a2f2c',L(0,DH/2,ve-50));for(let i=1;i<6;i++)face([L(a+(b-a)*0.04,DH*i/6,ve+1.7),L(b,DH*i/6,ve+0.7),L(b,DH*i/6+1.2,ve+0.7),L(a+(b-a)*0.04,DH*i/6+1.2,ve+1.7)],'#5c463c',L(0,DH/2,ve-50));}efc([L(-dw*0.15,0.3,ve+0.4),L(dw*0.15,0.3,ve+0.4),L(dw*0.15,DH,ve+0.4),L(-dw*0.15,DH,ve+0.4)],'#e8843c',L(0,DH/2,ve-50));for(let i=-3;i<=3;i++)if(i)efc([L(i*W*0.11-0.8,DH+5,ve+0.4),L(i*W*0.11+0.8,DH+5,ve+0.4),L(i*W*0.11+0.8,DH+8,ve+0.4),L(i*W*0.11-0.8,DH+8,ve+0.4)],'#ffb060',L(0,DH,ve-50));}}
