/* ================= 街道の並走・重なり・不自然な合流を直す（作者の指示 2026-12-31「直して」） =================
   buildMap が道を全部そろえたあと、道の表にする前に roadFix() を1回呼ぶ。map.js より前に読む。
   ・行き先の違う2本が並んで走る所は、1本にまとめて、途中でY字に分ける（rfFork）。まとめた区間は同じ点を使うので、道は1本だけ描かれる
   ・急に折れる所は、なめらかな曲線にする（rfRound）
   資源や残骸の場所は決まった表（js/place-data.js）にあるので、道を動かしてもずれない。道の番号・向き・本数は変えない（標識・橋が番号で引く） */
const rfPts=rd=>{const P=rd.map(s=>[s[0],s[1]]),e=rd[rd.length-1];P.push([e[2],e[3]]);return P;};
function rfSet(i,P){const rd=MAP.roads[i],R=[];for(let k=1;k<P.length;k++)if(Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1])>.5)R.push([P[k-1][0],P[k-1][1],P[k][0],P[k][1]]);rd.length=0;for(const s of R)rd.push(s);}
const rfCum=P=>{const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return D;};
const rfNear=(P,x,z)=>{let b=0,m=1e9;P.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<m){m=d;b=i;}});return b;};
const rfAt=(D,s)=>{let i=0;while(i<D.length-1&&D[i]<s)i++;return i;};
const rfDir=(P,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];return Math.atan2(b[1]-a[1],b[0]-a[0]);};
// 点 p から向き a で出て、点 q へ向き b で着く曲線（はしの2点は入れない）
function rfCurve(p,a,q,b){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(2,Math.round(l/24)),O=[];for(let i=1;i<n;i++){const u=i/n,v=u*u,w=v*u,h=w-2*v+u,g=w-v,k=3*v-2*w;O.push([p[0]*(1-k)+q[0]*k+(Math.cos(a)*h+Math.cos(b)*g)*l,p[1]*(1-k)+q[1]*k+(Math.sin(a)*h+Math.sin(b)*g)*l]);}return O;}
// 折れる所を丸める：(x,z) にいちばん近い点の、手前 a m と先 b m の間を曲線に
function rfRound(i,x,z,a,b){const P=rfPts(MAP.roads[i]),D=rfCum(P),k=rfNear(P,x,z),u=Math.max(1,rfAt(D,D[k]-a)),v=Math.min(P.length-2,rfAt(D,D[k]+b));rfSet(i,P.slice(0,u+1).concat(rfCurve(P[u],Math.atan2(P[u][1]-P[u-1][1],P[u][0]-P[u-1][0]),P[v],Math.atan2(P[v+1][1]-P[v][1],P[v+1][0]-P[v][0])),P.slice(v)));}
// 道 b を、共通のはしから道 t に重ね、2本の間が sep m に開く所で分けて、fw m 先で元の線へ戻す。ed＝共通のはし（[t の終わりか, b の終わりか]）、tn＝分かれる角度、lim＝見る範囲
function rfFork(t,b,ed,sep,fw,tn,lim){const T=rfPts(MAP.roads[t]),B=rfPts(MAP.roads[b]);if(ed[0])T.reverse();if(ed[1])B.reverse();const D=rfCum(B);let i=0,j=0;
  for(let k=0;k<B.length&&D[k]<lim;k++){const n=rfNear(T,B[k][0],B[k][1]);if(Math.hypot(T[n][0]-B[k][0],T[n][1]-B[k][1])<=sep){i=k;j=n;}}
  const q=rfAt(D,D[i]+fw),a=rfDir(T,j),s=Math.sin(Math.atan2(B[q][1]-T[j][1],B[q][0]-T[j][0])-a)<0?-1:1,P=T.slice(0,j+1).concat(rfCurve(T[j],a+s*tn,B[q],rfDir(B,q)),B.slice(q));if(ed[1])P.reverse();rfSet(b,P);}
function roadFix(){const N=n=>MAP.cities.find(c=>c.name===n),A=Math.PI/180;
  /* 1 ハルシャの北：ドレン行きの道を、門の真ん中からまっすぐ出し、タリアリ行きはその道から北へ約6kmの所で分かれる */
  {const c=N('ハルシャ'),P=rfPts(MAP.roads[0]),r=p=>Math.hypot(p[0]-c.x,p[1]-c.z),an=r0=>{const O=[];for(const i of[0,12]){const s=MAP.roads[i].find(s=>Math.hypot(s[0]-c.x,s[1]-c.z)<=r0&&Math.hypot(s[2]-c.x,s[3]-c.z)>=r0);O.push(Math.atan2((s[1]+s[3])/2-c.z,(s[0]+s[2])/2-c.x));}return(O[0]+O[1])/2;},g=an(c.r),k=P.findIndex(p=>r(p)>1500),L=[];
    for(let q=0;q<=900;q+=30)L.push([c.x+Math.cos(g)*q,c.z+Math.sin(g)*q]);rfSet(0,L.concat(rfCurve(L[L.length-1],g,P[k],rfDir(P,k)),P.slice(k)));rfFork(0,12,[0,0],130,480,34*A,7500);}
  /* 2 タリアリの山道の入口：ハルシャからの道は、約2km手前でドレンからの道に合流する */
  {const v=N('タリアリ').via,cut=i=>{const P=rfPts(MAP.roads[i]),k=rfNear(P,v[0],v[1]);return[P,k];};/* 山道の区間は、どの道も同じ点なので、入口から手前だけで比べる */
    const[T,kt]=cut(1),[B,kb]=cut(12);MAP.roads.push([],[]);const a=MAP.roads.length-2,b=a+1;rfSet(a,T.slice(0,kt+1));rfSet(b,B.slice(0,kb+1));rfFork(a,b,[1,1],150,480,34*A,3200);const Q=rfPts(MAP.roads[b]);MAP.roads.length=a;rfSet(12,Q.concat(B.slice(kb+1)));
    /* ハルシャ・ドレンからの道は、入口の先まで行って鋭く折り返していたので、手前で西へ曲がり、山道の横から入る */
    for(const i of[1,12]){const P=rfPts(MAP.roads[i]),D=rfCum(P),k=rfNear(P,v[0],v[1]),u=rfAt(D,D[k]-420),j=rfAt(D,D[k]+330);rfSet(i,P.slice(0,u+1).concat(rfCurve(P[u],rfDir(P,u-1),P[j],rfDir(P,j)+42*A),P.slice(j)));}}
  /* 3 ガルナの入口：クラーゾからの道はチャルカムからの道に手前で合流し、北東へなめらかに曲がる。ヴァラからの道は、曲がった先へ斜めに入る */
  {const v=N('ガルナ').via;rfRound(6,v[0],v[1],260,90);const P=rfPts(MAP.roads[6]),V=MAP.roads[5],q=[41110,10916],k=rfNear(P,q[0],q[1]);
    const F=rfPts(V),D=rfCum(F),c=rfNear(F,v[0],v[1]),u=rfAt(D,D[c]-280);rfSet(5,F.slice(0,u+1).concat(rfCurve(F[u],rfDir(F,u),P[k],rfDir(P,k)-32*A),P.slice(k)));
    const m=k,B=rfPts(MAP.roads[9]),kb=rfNear(B,v[0],v[1]);MAP.roads.push([],[]);const a=MAP.roads.length-2;rfSet(a,P.slice(0,rfNear(P,v[0],v[1])+1));rfSet(a+1,B.slice(0,kb+1));rfFork(a,a+1,[1,1],150,420,34*A,2500);const Q=rfPts(MAP.roads[a+1]),e=rfNear(P,...Q[Q.length-1]);MAP.roads.length=a;rfSet(9,Q.concat(P.slice(e+1)));}
  /* 4 南の検問所の北の門：ルーメへの道は、門を出るまでケルへの道と同じ1本 */
  rfFork(3,11,[0,1],45,230,38*A,2300);
  /* 5 ケルの南西：くの字の折れを、半径 約500m の曲線に */
  rfRound(3,31755,37893,430,430);rfRound(3,31387,36836,430,430);
  /* 6 チャルカムの南東：南を回る道を、東の道と同じ十字路へ着ける */
  {const S=ROADX.findIndex(q=>q[0]==='チャルカム南')+13,E=ROADX.findIndex(q=>q[0]==='チャルカム東')+13,P=rfPts(MAP.roads[S]),j=MAP.roads[E][0],D=rfCum(P),u=rfAt(D,D[D.length-1]-450),W=rfPts(MAP.roads[8]),k=rfNear(W,j[0],j[1]);rfSet(S,P.slice(0,u+1).concat(rfCurve(P[u],rfDir(P,u),[j[0],j[1]],rfDir(W,k)-90*A),[[j[0],j[1]]]));}
  /* 7 ケルの東の門の外：行き過ぎて戻る点を取り、まっすぐつなぐ */
  rfRound(4,36061,33528,20,270);
}
// わだちの道：街道に重なる所・同じ所を行って戻る所をはぶく。[始めの点 x, z, 残す点の番号の始め, 終わり]
const RFTR=[[18991,40670,0,109],[19969,18556,0,191],[41686,31552,0,50]];
function rfTrail(P){for(const[x,z,a,b]of RFTR)if(P[0]===x&&P[1]===z)return P.slice(a*2,(b+1)*2);return P;}
