// 火星の地形（作者の指示 2026-12-22「地形の元のモデルを火星の地表を元にして作って」「これを全体に適応して」）。
// voxel-tools\mars_terrain で計算した高さの表（js/mars-data.js）を読み、map.js の rawH などから使う。map.js のすぐ前に読む。
// 荒野全体（C・D・E）と北東の山脈。表のない所（街のまわり・中心・ほかの山脈）は今までの計算のまま
// 高さは24mごとの表が全体にあり、崖や岩の所だけ12mごとの差を足す。使う所から192m四方ずつ、12mごとの表に直して覚える
const MG=(()=>{const D=typeof MGDATA==='undefined'?null:MGDATA;if(!D)return null;const N=D.N,n=N/2,un=t=>{const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;};
  const I=new Uint16Array(n*n);let B=un(D.h),p=0,last=0;const vi=()=>{let z=0,s=0,b;do{b=B[p++];z|=(b&127)<<s;s+=7;}while(b>127);return z&1?-(z+1)/2:z/2;}; // I＝高さ（0＝表なし）
  for(let j=0;j<n;j++){let m=vi(),x=0;while(m-->0){x+=vi();let l=vi();for(;l>0;l--,x++){const k=j*n+x,L=x?I[k-1]:0,T=j?I[k-n]:0,Q=x&&j?I[k-n-1]:0;I[k]=last=vi()+(L&&T&&Q?L+T-Q:L||T||last);}}}
  const S=D.t,T=N/S,F=new Int32Array(T*T).fill(-1),R=un(D.fh),V=new Int8Array(D.ft.length*S*S),W=new Map();{let t=0;D.ft.forEach((d,i)=>{t+=d;F[t]=i;});}
  {let q=0,r=0;const g=()=>{if(r>0){r--;return 0;}const b=R[q++];if(b===0){r=R[q++]-1;return 0;}return b;};for(let k=0;k<V.length;k++){let z=0,s=0,b;do{b=g();z|=(b&127)<<s;s+=7;}while(b>127);const v=z&1?-(z+1)/2:z/2;if(v>126||v<-127){W.set(k,v);V[k]=127;}else V[k]=v;}}
  const A=D.a.map(([g,t])=>{const b=un(t),o=new Uint8Array(g*g);let k=0;for(const v of b){const e=k+(v&15)+1;while(k<e)o[k++]=v>>4;}return{g,c:N*D.c/g,o};});
  const r={N,c:D.c,x0:D.x0,z0:D.z0,n,I,S,T,F,V,W,q:D.q,f:D.f,o:D.o,L:new Array(T*T),A,on:true};MGDATA=null;return r;})();
// 区画 t の12mごとの高さ（S×S）。初めて使うときに、24mの表からなめらかに作って差を足す
function mgTile(ti,tj){const m=MG,S=m.S,n=m.n,I=m.I,t=tj*m.T+ti,O=new Float32Array(S*S),fi=m.F[t]*S*S,X=[[0.28125,0.6875,0.03125],[0.03125,0.6875,0.28125]];
  for(let b=0;b<S;b++)for(let a=0;a<S;a++){const i=ti*S+a,j=tj*S+b,ci=i>>1,cj=j>>1,x=X[i&1],y=X[j&1];let s=0;if(ci<1||cj<1||ci>=n-1||cj>=n-1)s=NaN;else for(let q=0;q<3;q++){const k=(cj+q-1)*n+ci,u=I[k-1],v=I[k],w=I[k+1];if(!u||!v||!w){s=NaN;break;}s+=(u*x[0]+v*x[1]+w*x[2])*y[q];}
    let h=s*m.q-m.o;if(fi>=0){const e=fi+b*S+a,d=m.V[e];h+=(d===127?m.W.get(e):d)*m.f;}O[b*S+a]=h;}
  return m.L[t]=O;}
// ならした表の値（0〜1）。q：0＝表の重み、1＝川の跡、2＝砂丘、3＝砂丘の濃淡、4＝岩の隆起物
function mgA(q,x,z){const m=MG;if(!m||!m.on)return q===3?0.5:0;const Q=m.A[q],n=Q.g,u=(x-m.x0)/Q.c-0.5,v=(z-m.z0)/Q.c-0.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=n-1||j>=n-1)return q===3?0.5:0;
  const a=u-i,b=v-j,T=Q.o,k=j*n+i;return((T[k]*(1-a)+T[k+1]*a)*(1-b)+(T[k+n]*(1-a)+T[k+n+1]*a)*b)/15;}
// 表の割合（1＝全部この表の高さ）。ふちの約100mで今までの地形へなじませる（表の高さも、ふちでは今までの地形と同じ）
function mgW(x,z){return Math.min(1,mgA(0,x,z)*4);}
// 岩の隆起物の細かい形：地層の段と、縦に割れた岩肌（表は12mごとなので、近くで見る細かさをここで足す）
function mgRock(x,z,h){const k=smooth01((mgA(4,x,z)-0.45)/0.5);if(k<=0)return h; /* 平らな地域の低い丘（0.45まで）は、乗り越えられるよう段を付けない */const n=vnoise(x/420,z/420,1207),p=17+7*n,y=(h+fbm(x/170,z/170,1201,2)*9+Math.sin(h*0.13+n*4)*3.2)/p,f=y-Math.floor(y),st=(smooth01((f-0.42)/0.3)-f)*p*(0.5+0.35*vnoise(x/90,z/90,1209)),v=Math.abs(fbm(x/27,z/27,1203,3));return h+k*(st-(0.3-v)*5+fbm(x/8,z/8,1205,2)*0.8);}
// 表の高さ（となりの点となめらかにつなぐ）。使えない所は NaN
function mgH(x,z){const m=MG,N=m.N,S=m.S,u=(x-m.x0)/m.c-0.5,v=(z-m.z0)/m.c-0.5,i=Math.round(u),j=Math.round(v);if(i<1||j<1||i>=N-1||j>=N-1)return NaN;
  const a=u-i,b=v-j,X0=0.5*(0.5-a)*(0.5-a),X1=0.75-a*a,X2=0.5*(0.5+a)*(0.5+a),Y0=0.5*(0.5-b)*(0.5-b),Y1=0.75-b*b,Y2=0.5*(0.5+b)*(0.5+b),ti=Math.floor(i/S),tj=Math.floor(j/S),p=i-ti*S,q=j-tj*S;
  if(p>0&&q>0&&p<S-1&&q<S-1){const H=m.L[tj*m.T+ti]||mgTile(ti,tj),k=q*S+p;return(H[k-S-1]*X0+H[k-S]*X1+H[k-S+1]*X2)*Y0+(H[k-1]*X0+H[k]*X1+H[k+1]*X2)*Y1+(H[k+S-1]*X0+H[k+S]*X1+H[k+S+1]*X2)*Y2;}
  let s=0;for(let y=-1;y<=1;y++){const wy=y<0?Y0:y?Y2:Y1;for(let e=-1;e<=1;e++){const c=i+e,d=j+y,tx=Math.floor(c/S),ty=Math.floor(d/S),H=m.L[ty*m.T+tx]||mgTile(tx,ty);s+=H[(d-ty*S)*S+c-tx*S]*(e<0?X0:e?X2:X1)*wy;}}return s;}
