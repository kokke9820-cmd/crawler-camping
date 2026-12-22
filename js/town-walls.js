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
  const free=(fi,k,t0,t1)=>{const y=k*dh;if(red&&fi===2)for(const[u,w]of[[-150,20],[-20,16],[120,22]])if(-t1<u+w/2+3&&-t0>u-w/2-3)return false;for(const[u,w,h,f]of cave||[])if(f===fi&&y<h+2){const c=fi===2?-u:u;if(t1>c-w/2-1&&t0<c+w/2+1)return false;}return true;};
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
  // 洞穴の口のふち：荒く積んだ石の枠と、奥の灯り・渡した梁
  for(const[u,w,h,f]of cave||[]){const c=f===2?-u:u,kc=Math.ceil(h/dh);wc=f===2&&red?wcF:wc0;const hw=y=>w/2*(y<0.6*h?1:Math.sqrt(Math.max(0,1-Math.pow((y-0.6*h)/(0.4*h),2))));for(let k=0;k<=kc;k++){const ya=k*dh,q=k<kc?hw(ya+dh/2):0;if(k<kc&&q>1){for(const g of[-1,1]){const e=g*q,z=rr(2.4,4.6);bx(f,k,c+Math.min(e,e+g*z),c+Math.max(e,e+g*z),ya,ya+dh+0.3,rr(1.2,2.4),mul(wc[1],rr(0.85,1.15)));}
      // 奥の柱と扉：真っ黒な穴に見えないよう、柱の列・梁・下の大扉と灯りで奥行きを出す
      const nr=Math.max(2,Math.round(q/6));for(let z=-nr;z<=nr;z++){const t=c+z*q*0.92/nr;if(k<kc-1)bx(f,k,t-0.7,t+0.7,ya,ya+dh+0.2,1.3,mul('#7a4030',rr(0.85,1.15)));}
      if(k<3){const g=Math.min(q*0.5,9);if(k===0){quad(f,k,c-q,c+q,ya,ya+0.6,1.5,'#c8783a',1);}for(const e of[-1,1]){const u0=c+Math.min(0.3*e,g*e),u1=c+Math.max(0.3*e,g*e);bx(f,k,u0,u1,ya,ya+dh,1.7,mul('#5e5048',rr(0.9,1.1)));for(let r=1;r<5;r++)quad(f,k,u0+(u1-u0)*r/5-0.12,u0+(u1-u0)*r/5+0.12,ya,ya+dh,1.78,'#2e2420');quad(f,k,u0,u1,ya+dh*0.45,ya+dh*0.45+0.7,1.8,'#8a6a48');}for(const e of[-1,1])quad(f,k,c+e*(g+2.2)-0.6,c+e*(g+2.2)+0.6,ya+dh*0.35,ya+dh*0.6,1.6,'#ffb060',1);}
      for(let z=0;z<3;z++)if(R()<0.4){const t=c*0+rr(-q*0.8,q*0.8);quad(f,k,c+t-0.7,c+t+0.7,ya+dh*0.3,ya+dh*0.3+1.5,0.5,R()<0.7?'#ff9a48':'#ffd080',1);}
      if(R()<0.35)bx(f,k,c-q,c+q,ya+dh*0.7,ya+dh*0.7+0.8,rr(0.5,1.6),'#6a3e30');}}}
  // よじ登る配管：段の壁を上がり、段の上をはう。3本1組。ところどころに弁の箱とつなぎの輪
  const pipes=red?12:pale?8:5;for(let i=0;i<pipes;i++){const fi=vis[i%vis.length],tt=rr(-0.62,0.62)*P.s,kt=Math.floor(rr(0.3,0.75)*top),m=1+Math.floor(R()*3),c=pick(['#6a5a52','#7a4a3c','#54565a','#8a6a4c']);let t=tt;for(let k=0;k<kt&&Math.abs(t)<s(k+1)-6;k++){if(!free(fi,k,t-4,t+4)){if(k)break;continue;}const ya=k*dh;for(let q=0;q<m;q++){const u=t+q*1.9,r=0.62;bx(fi,k,u-r,u+r,ya,ya+dh+r,1.25,mul(c,1-q*0.08));/* 段の上 */const a=pt(fi,k,u-r,ya+dh+1.1,1.2),b=pt(fi,k,u+r,ya+dh+1.1,1.2),d=pt(fi,k+1,u+r,ya+dh+1.1,1.2),e=pt(fi,k+1,u-r,ya+dh+1.1,1.2);face([a,b,d,e],mul(c,1.16),Wp(0,-999,0));const h0=ya+dh;for(const[p,z,sg]of[[a,e,-1],[b,d,1]])face([p,z,[z[0],y0+h0,z[2]],[p[0],y0+h0,p[2]]],mul(c,0.8),pt(fi,k,u-sg*-0,h0,0.6));if(k%2===0)bx(fi,k,u-r-0.3,u+r+0.3,ya+dh*0.45,ya+dh*0.45+0.9,1.5,mul(c,0.7));}
      if(R()<0.08)bx(fi,k,t-1.6,t+m*1.9+0.4,ya+dh*0.15,ya+dh*0.7,2.4,pick(['#8a7a50','#5a6a6a','#7a4038']));if(R()<0.16)t+=rr(-1,1)*0;}}
  // 段に食いついた家（遺跡を蝕む街）：下ほど多く、何軒かずつかたまる
  const nc=red?74:pale?46:18,PAL=red||peak?['#c48a78','#d2a08a','#b98272','#e0b09a','#a87464']:['#d8b494','#c8a07e','#e4c8a8','#b98c70'];
  for(let i=0;i<nc;i++){const fi=vis[Math.floor(Math.pow(R(),1.2)*vis.length)],k0=Math.floor(Math.pow(R(),1.7)*lim*0.8),t0=rr(-0.86,0.86)*s(k0+1),m=3+Math.floor(R()*8);let t=t0,k=k0;for(let q=0;q<m;q++){const w=rr(5,9),d=rr(5,7);if(Math.abs(t)<s(k+1)-w*0.6&&free(fi,k,t-w/2,t+w/2)){const p=pt(fi,k+1,t,0,d/2-0.6),a=Math.atan2(SD[fi][1],SD[fi][0])+P.rot,y=y0+(k+1)*dh;if(valLv(p[0],p[2])<0||valSurf(p[0],p[2])<y+2)vh(p[0],p[2],a,d,w,rr(3.4,dh*1.7),y,mul(pick(PAL),rr(0.86,1.1)),R());}t+=w+rr(-0.4,1.2);if(R()<0.3){k=clamp(k+(R()<0.5?1:-1),0,lim-1);t=t0+rr(-8,8);}}}
}
