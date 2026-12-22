// 火星の地形（作者の指示 2026-12-22「地形の元のモデルを火星の地表を元にして作って」）。
// voxel-tools\mars_terrain で計算した高さの表（js/mars-data.js）を読み、map.js の rawH などから使う。map.js のすぐ前に読む。
// まず北東の帯（C2・D2・E2）だけ。表のない所は今までの計算のまま
const MG=(()=>{const D=typeof MGDATA==='undefined'?null:MGDATA;if(!D)return null;const N=D.N,un=t=>{const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;};
  const B=un(D.h),H=new Float32Array(N*N),I=new Int32Array(N*N),U=new Uint8Array(N*N);let p=0,last=0;const vi=()=>{let z=0,s=0,b;do{b=B[p++];z|=(b&127)<<s;s+=7;}while(b>127);return z&1?-(z+1)/2:z/2;};
  for(let j=0;j<N;j++){let n=vi(),x=0;while(n-->0){x+=vi();let l=vi();for(;l>0;l--,x++){const k=j*N+x,L=x&&U[k-1],T=j&&U[k-N],LT=x&&j&&U[k-N-1];last=I[k]=vi()+(L&&T&&LT?I[k-1]+I[k-N]-I[k-N-1]:L?I[k-1]:T?I[k-N]:last);U[k]=1;H[k]=last*D.q;}}}
  const n=N/2,A=D.a.map(t=>{const b=un(t),o=new Uint8Array(n*n);let k=0;for(const v of b){const e=k+(v&15)+1;while(k<e)o[k++]=v>>4;}return o;});
  const r={N,c:D.c,x0:D.x0,z0:D.z0,n,H,U,A,on:true};MGDATA=null;return r;})();
// 24mごとの値（0〜1）。q：0＝表の重み、1＝川の跡、2＝砂丘、3＝砂丘の濃淡、4＝岩の隆起物
function mgA(q,x,z){const m=MG;if(!m||!m.on)return q===3?0.5:0;const u=(x-m.x0)/(m.c*2)-0.5,v=(z-m.z0)/(m.c*2)-0.5,i=Math.floor(u),j=Math.floor(v),n=m.n;if(i<0||j<0||i>=n-1||j>=n-1)return q===3?0.5:0;
  const a=u-i,b=v-j,T=m.A[q],k=j*n+i;return((T[k]*(1-a)+T[k+1]*a)*(1-b)+(T[k+n]*(1-a)+T[k+n+1]*a)*b)/15;}
// 表の割合（1＝全部この表の高さ）。ふちの約100mで今までの地形へなじませる（表の高さも、ふちでは今までの地形と同じ）
function mgW(x,z){return Math.min(1,mgA(0,x,z)*4);}
// 岩の隆起物の細かい形：地層の段と、縦に割れた岩肌（表は12mごとなので、近くで見る細かさをここで足す）
function mgRock(x,z,h){const k=smooth01((mgA(4,x,z)-0.45)/0.5);if(k<=0)return h; /* 平らな地域の低い丘（0.45まで）は、乗り越えられるよう段を付けない */const n=vnoise(x/420,z/420,1207),p=17+7*n,y=(h+fbm(x/170,z/170,1201,2)*9+Math.sin(h*0.13+n*4)*3.2)/p,f=y-Math.floor(y),st=(smooth01((f-0.42)/0.3)-f)*p*(0.5+0.35*vnoise(x/90,z/90,1209)),v=Math.abs(fbm(x/27,z/27,1203,3));return h+k*(st-(0.3-v)*5+fbm(x/8,z/8,1205,2)*0.8);}
// 表の高さ（となりの点となめらかにつなぐ）。使えない所は NaN
function mgH(x,z){const m=MG,N=m.N,u=(x-m.x0)/m.c-0.5,v=(z-m.z0)/m.c-0.5,i=Math.round(u),j=Math.round(v);if(i<1||j<1||i>=N-1||j>=N-1)return NaN;
  const a=u-i,b=v-j,X0=0.5*(0.5-a)*(0.5-a),X1=0.75-a*a,X2=0.5*(0.5+a)*(0.5+a),Y0=0.5*(0.5-b)*(0.5-b),Y1=0.75-b*b,Y2=0.5*(0.5+b)*(0.5+b),k=j*N+i,H=m.H,U=m.U;
  if(!(U[k-N-1]&&U[k-N+1]&&U[k+N-1]&&U[k+N+1]&&U[k]))return NaN;
  return(H[k-N-1]*X0+H[k-N]*X1+H[k-N+1]*X2)*Y0+(H[k-1]*X0+H[k]*X1+H[k+1]*X2)*Y1+(H[k+N-1]*X0+H[k+N]*X1+H[k+N+1]*X2)*Y2;}
