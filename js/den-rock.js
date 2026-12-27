/* ================= 敵の根拠地の岩山（2026-12-27） =================
   作者の指示「材質は設置場所の周辺の岩に似せてください」：まわりの大岩と同じ作り（js/crag.js の cgBody・cgTalus）で、そばの崖の肌と同じ茶色（ROCKPAL['']）にする。
   大きい岩山は2〜3段に重ね、段の肩を人の住む棚にする。できた面を覚えておき、住まい・橋・はしごを岩の本当の面に付ける（DNK.hit・top） */
const DNK={R:[],G:null};
function* dnRocks(H,T){DNK.R=[];DNK.G=new Map();const R=T.R;for(let i=0;i<DNR.length;i++){yield;const[p,q,r,h,n]=DNR[i],w=picW(H,p,q),F=[],g=T.gh(p,q),s=(i*7.31+3)%61,pal=ROCKPAL[''],base=lerp3(pal[0],pal[1],.25+.5*R()),C=k=>k>0?lerp3(base,[255,240,220],k):lerp3(base,[40,30,26],-k),lod=1,th=R()*3.14,pl=lo=>cgPlan(R,6+Math.floor(R()*3),.8+R()*.16,th+R(),lo);
    // 段：[半径の割合, 上の高さ, 真ん中のずれ]
    const LV=n===3?[[1,.40],[.78,.72],[.54,1]]:n===2?[[1,.56],[.7,1]]:[[1,1]],a0=R()*6.28,ht=Math.min(7,h*.13),y0=g+ht*.4-1.5;
    cgTalus(F,R,w[0],g,w[1],r*1.2,r*.8,ht,{gc:lerp3(pal[0],pal[1],.35),lod,plan:pl(.8),s,C,ct:RKmul(lerp3(base,pal[0],.45),1.02),gu:4+Math.floor(R()*4)});
    LV.forEach(([k,t],j)=>{const o=j?r*(.06+.05*R()):0,x=w[0]+Math.cos(a0+j*2.2)*o,z=w[1]+Math.sin(a0+j*2.2)*o;cgBody(F,R,x,z,r*k,j?g+h*LV[j-1][1]-3:y0,g+h*t,{lod,plan:pl(.78),s:s+j*5,C,w:(6+r*.1)*(j?1:1.1),nb:[6,5,5][j],top:j===LV.length-1?1.3:.45,rug:1.15,bat:.1});
      // 太い岩には、寄りかかる細い柱を足して、割れて分かれた岩山に見せる
      if(r>15)for(let e=0;e<(j?1:3);e++){const a=a0+e*2.1+j+R(),d=r*k*.8;cgBody(F,R,x+Math.cos(a)*d,z+Math.sin(a)*d,r*k*(.2+.1*R()),(j?g+h*LV[j-1][1]-3:y0),g+h*(j?LV[j-1][1]+(t-LV[j-1][1])*(.4+.35*R()):t*(.45+.4*R())),{lod,plan:pl(.8),s:s+e*3+j,C,w:4.6,nb:4,top:1.4,rug:1.3});}});
    const B=Array.from({length:48},()=>[]);for(const f of F){T.F.push(f);let m=1e9,M=-1e9,l=1e9,L=-1e9;for(const v of f.v){m=Math.min(m,v[1]);M=Math.max(M,v[1]);}const A=f.v.map(v=>Math.atan2(v[2]-w[1],v[0]-w[0])),a=A[0];for(const b of A){const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));l=Math.min(l,d);L=Math.max(L,d);}const e={v:f.v,m,M};if(L-l<2.6)for(let k=Math.floor((a+l)/6.28318*48);k<=Math.floor((a+L)/6.28318*48);k++)B[(k%48+48)%48].push(e);else for(const b of B)b.push(e);
      if(f.n[1]>.25){const X=f.v.map(v=>v[0]),Z=f.v.map(v=>v[2]);for(let x=Math.floor(Math.min(...X)/4);x<=Math.floor(Math.max(...X)/4);x++)for(let z=Math.floor(Math.min(...Z)/4);z<=Math.floor(Math.max(...Z)/4);z++){const k=x*100003+z;let c=DNK.G.get(k);if(!c)DNK.G.set(k,c=[]);c.push(f.v);}}}
    DNK.R.push({p,q,r,h,g,w,B,LV,H,gate:i>=DNG});}}
// 岩 i の真ん中から向き a・高さ y（岩の足元から）の、いちばん外の面までの長さ。u＝横へのずれ
function dnHit(i,a,y,u){const K=DNK.R[i],o=picW(K.H,K.p-Math.sin(a)*(u||0),K.q+Math.cos(a)*(u||0)),e=picW(K.H,K.p-Math.sin(a)*(u||0)+Math.cos(a),K.q+Math.cos(a)*(u||0)+Math.sin(a)),dx=e[0]-o[0],dz=e[1]-o[1],Y=K.g+y;let m=0;const wa=Math.atan2(dz,dx),k0=Math.floor(wa/6.28318*48);
  for(let k=-2;k<=2;k++)for(const t of K.B[((k0+k)%48+48)%48]){if(Y<t.m||Y>t.M)continue;const[a0,b,c]=t.v,e1=[b[0]-a0[0],b[1]-a0[1],b[2]-a0[2]],e2=[c[0]-a0[0],c[1]-a0[1],c[2]-a0[2]],px=-dz*e2[1],py=dz*e2[0]-dx*e2[2],pz=dx*e2[1],D=e1[0]*px+e1[1]*py+e1[2]*pz;if(Math.abs(D)<1e-7)continue;const s=[o[0]-a0[0],Y-a0[1],o[1]-a0[2]],U=(s[0]*px+s[1]*py+s[2]*pz)/D;if(U<-.001||U>1.001)continue;const qx=s[1]*e1[2]-s[2]*e1[1],qy=s[2]*e1[0]-s[0]*e1[2],qz=s[0]*e1[1]-s[1]*e1[0],V=(dx*qx+dz*qz)/D;if(V<-.001||U+V>1.001)continue;const l=(e2[0]*qx+e2[1]*qy+e2[2]*qz)/D;if(l>m)m=l;}return m;}
// 街の座標 [p,q] の真上から見た岩の高さ（岩がなければ null）
function dnTop(H,p,q){const w=picW(H,p,q),c=DNK.G.get(Math.floor(w[0]/4)*100003+Math.floor(w[1]/4));let m=null;if(c)for(const[a,b,d]of c){const D=(b[2]-d[2])*(a[0]-d[0])+(d[0]-b[0])*(a[2]-d[2]);if(Math.abs(D)<1e-7)continue;const u=((b[2]-d[2])*(w[0]-d[0])+(d[0]-b[0])*(w[1]-d[2]))/D,v=((d[2]-a[2])*(w[0]-d[0])+(a[0]-d[0])*(w[1]-d[2]))/D;if(u<-.001||v<-.001||u+v>1.001)continue;const y=u*a[1]+v*b[1]+(1-u-v)*d[1];if(m===null||y>m)m=y;}return m;}
