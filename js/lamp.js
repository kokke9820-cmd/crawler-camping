'use strict';
/* ==== 車両の灯り（作者の指示 2026-12-26「光が光源パーツの今の位置からちゃんと出るようにする」） ====
   ・夜の光は、決まった場所からではなく、車両に付いている灯りの部品（光る面 p.em）の、今の場所と向きから出す。動かす・回す・大きさを変える・外すと、光もそのとおりに変わる。砲塔のように回る物の灯りも、一緒に回る。
   ・集める所は lampScan()。1つの灯りを {p:光る面の真ん中, n:光の向き, a:光る面の大きさ, w:遠くを照らす強さ, c:光の色, m:まとめた面の数} で持つ。新しい灯りの部品は、光る面に em:1 を付ければ何もしなくてよい（向きを決めておきたいときは p.beam）。
   ・遠くを照らすのは、白・電球色・黄の灯りだけ。赤や青の小さな灯り・画面・窓は、そこが光って見えるだけ。灯りの部品がない車両は、前も照らさない。部屋の中の灯りは、外を照らさない ==== */
const LAMPC={vs:null,L:[]};
// 灯りの色。白・電球色・黄でなければ null。細かく描いたガラス（反射板・電球）は、面の色の平均で見分ける
function lampCol3(p){if(p.gc)return p.beam||p.gc.split(',')[1]>p.gc.split(',')[0]*.66&&p.gc.split(',')[0]>=p.gc.split(',')[2]*.8?p.gc.split(',').map(Number):null;let c=[0,0,0],n=0;for(const f of p.faces)if(f.c){n++;for(let i=0;i<3;i++)c[i]+=f.c[i];}if(!n)return null;c=c.map(v=>v/n);const mx=Math.max(...c),mn=Math.min(...c);if(mx<70)return null;
  if(mx-mn<mx*.34)return[255,236,200];return c[0]>=mx-1&&c[1]>c[0]*.66?c.map(v=>v*255/mx):null;}
// 面ごとに光る印（ek）を持つ部品（ブロック・バギーの板・エンジン）から、光る面のかたまりを取り出す。角を共有する面どうしを1つにする
function lampCut(p){const F=p.faces.filter(f=>f.ek===1);if(!F.length)return F;const M=new Map(),up=F.map((_,i)=>i),g=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;};F.forEach((f,i)=>{for(const v of f.v){const k=Math.round(v[0]*500)+','+Math.round(v[1]*500)+','+Math.round(v[2]*500);if(M.has(k))up[g(i)]=g(M.get(k));else M.set(k,i);}});
  const R=new Map();F.forEach((f,i)=>{const k=g(i);if(!R.has(k))R.set(k,{faces:[]});R.get(k).faces.push(f);});
  // 細かく描いた灯り（反射板・電球・縁の輪）は、少しずつ離れた小さな面に分かれている。すぐ隣どうしは1つの灯りにまとめる。まとめないと、1つずつは小さすぎて、光らない灯りになる（作者の指示 2026-12-26「全てのパーツにあるライトパーツを点検」）
  let A=[...R.values()];for(const o of A){const b=o.b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const f of o.faces)for(const v of f.v)for(let i=0;i<3;i++){b[i]=Math.min(b[i],v[i]);b[i+3]=Math.max(b[i+3],v[i]);}}
  for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i].b,b=A[j].b;if(![0,1,2].every(q=>a[q]-.02<b[q+3]&&b[q]-.02<a[q+3]))continue;const u=[0,1,2].map(q=>Math.min(a[q],b[q])).concat([3,4,5].map(q=>Math.max(a[q],b[q])));if(Math.max(u[3]-u[0],u[4]-u[1],u[5]-u[2])>.6)continue;A[i].faces.push(...A[j].faces);A[i].b=u;A[i].mg=1;A.splice(j,1);j=i;}
  return A;}
function lampScan(){
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],keyOf=p=>p.bsq!=null?'s'+p.bsq:p.bk!=null?'b'+p.bk:p.endK||(p.item!=null?'i'+p.item:'v');
  const farea=v=>{let a=0;for(let i=1;i<v.length-1;i++){const x=v3.sub(v[i],v[0]),y=v3.sub(v[i+1],v[0]);a+=Math.hypot(x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0])/2;}return a;};
  const room=c=>{const i=Math.floor(c[0]+L/2),j=Math.floor(c[2]+W/2);for(let k=0;k<NLV;k++)if(c[1]>=lvY(k)-.05&&c[1]<lvY(k)+CABH)return surf(k,i,j)===1;return false;};
  const G=new Map(),seen=new Set(),R=[];
  const all=(A,e,k0)=>{for(const p of A||[]){if(!p||seen.has(p)||!p.faces||!p.faces.length)continue;seen.add(p);const key=k0||(e?'r':'')+keyOf(p);if(!G.has(key))G.set(key,[]);G.get(key).push(p);
    if(p.win)continue;for(const u of p.em||p.beam?[p]:lampCut(p))one(u,p,key,e);}};
  const one=(p,me,key,e)=>{const rgb=lampCol3(p);if(!rgb)return;
    // 光る面：同じ向きの面をまとめて、いちばん広い向きを選ぶ
    const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],N=[];for(const q of p.faces){for(const u of q.v)for(let i=0;i<3;i++){b[i]=Math.min(b[i],u[i]);b[i+3]=Math.max(b[i+3],u[i]);}const a=farea(q.v);if(!(a>0)||!q.n)continue;const g=N.find(o=>Math.abs(dot(o.n,q.n))>.8);if(g){const s=dot(g.n,q.n)<0?-1:1;g.a+=a;g.s=g.s.map((v,i)=>v+q.n[i]*a*s);}else N.push({n:q.n,s:q.n.map(v=>v*a),a});}
    const c=[0,1,2].map(i=>(b[i]+b[i+3])/2),ax=e?null:Math.abs(c[0])>L/2-.4?0:Math.abs(c[2])>W/2-.2?2:null;/* 車体の外へ出た丸い灯りは、外側の面を選ぶ */const g=N.sort((x,y)=>y.a*(ax!=null?.4+Math.abs(y.n[ax]):1)-x.a*(ax!=null?.4+Math.abs(x.n[ax]):1))[0];if(!g)return;if(p.mg){const d=[b[3]-b[0],b[4]-b[1],b[5]-b[2]].sort((x,y)=>y-x);if(d[1]>.03&&d[0]>.05)g.a=Math.max(g.a,d[0]*d[1]*.6);}if(g.a<.003)return;
    // ふくらんだガラスは、面の向きをならして、灯りの正面を決める
    for(let k=0;k<2;k++){const m=norm(g.s),t=[0,0,0];for(const q of p.faces){if(!q.n)continue;const d=dot(m,q.n);if(Math.abs(d)<.35)continue;const a=farea(q.v)*Math.sign(d);for(let i=0;i<3;i++)t[i]+=q.n[i]*a;}if(Math.hypot(...t)>1e-6)g.s=t;}if(!/^[bs]/.test(key)/* 車体に貼った・付けた物は、いつも外 */&&room(e?m4pt(rotMat(e),c):c))return;R.push({p:c,n:p.beam?p.beam.slice():norm(g.s),fix:!!p.beam,a:g.a/2,c:rgb,key,e,me,mg:p.mg});};
  all(VS.base);all(VS.bk);for(const g of VS.lv||[]){all(g.nw);all(g.wf);all(g.pf);}for(const e of VS.rot||[])all(e.parts,e);
  // 二輪・トライクの前まわり（前照灯・ハンドル・フォーク）は、車体とは別に描いている。動かした分も入った部品をもらう
  if(typeof cyFork==='function'&&cyFork()){const S=cyRest().S;for(const a in S){const h=/^(_ac|wh)/.test(a)?null:cySlotParts(a);if(h)all(h.P,null,'c'+a);}}
  // 光る面の裏表：すぐ近くにある灯りの箱（同じ部品の、光らない面）の反対側。はっきりしないときは、車両の真ん中から見て外の側
  for(const o of R){if(o.fix)continue;const r=Math.max(.16,Math.sqrt(o.a)*1.6);let s=0,t=0,fr=9,bk=9;for(const p of G.get(o.key)){if(p.em)continue;for(const f of p.faces){if(f.ek===1)continue;const v=f.v,k=1/v.length,u0=v[0];if(Math.abs(u0[0]-o.p[0])>r*3||Math.abs(u0[1]-o.p[1])>r*3||Math.abs(u0[2]-o.p[2])>r*3)continue;let c=[0,0,0];for(const u of v)c=[c[0]+u[0]*k,c[1]+u[1]*k,c[2]+u[2]*k];const d=v3.sub(c,o.p);if(Math.abs(d[0])>r||Math.abs(d[1])>r||Math.abs(d[2])>r)continue;const fa=farea(v),a=Math.min(fa,r*r);s+=a*dot(d,o.n)/r;t+=a;/* 光る面のすぐ前か後ろをふさぐ板 */if(f.n&&Math.abs(dot(f.n,o.n))>.7){const h=dot(d,o.n);if(Math.abs(h)>.004&&Math.hypot(...d.map((x,i)=>x-o.n[i]*h))<Math.sqrt(fa)*.5){if(h>0)fr=Math.min(fr,h);else bk=Math.min(bk,-h);}}}}
    let k;const out=dot(v3.sub(o.p,[0,FY+.6,0]),o.n),far=Math.abs(out)>.6?Math.sign(out)*.16:0;k=fr<9&&bk===9?-1:bk<9&&fr===9?1:(t>0?-s/t:0)+far;/* 車体の側面・前後に貼った部品の灯りは、貼った面の外側へ */const B=/^b\d/.test(o.key)?(CFG.bk||[])[+o.key.slice(1)]:null,bd=B&&B.n&&Math.abs(B.n[1])<.5?dot(o.n,B.n):0;if(Math.abs(bd)>.3)k=bd;if(k<0)o.n=o.n.map(v=>-v);o.in=!o.mg&&!B&&o.a<.012&&out*(k<0?-1:1)<.15;/* 車両の内側を向いた小さな光＝計器 */
    if(o.n[1]>0&&o.n[1]<.6)o.n=norm([o.n[0],0,o.n[2]]);/* 上へ傾いた顔に付いた前照灯は、前へ向ける */}
  // 同じ灯りの重なった面・すぐ隣の灯りは1つにまとめる
  const J=[];for(const o of R.sort((a,b)=>b.a-a.a)){if(o.n[1]>.75||o.in)continue;if(o.n[0]*FRONT<.3&&o.a<.03&&o.c[2]<=140)continue;if(o.me&&o.me.cabf&&o.n[0]*FRONT<-.3)continue;/* 操縦席の正面に付いた、後ろ向きの鏡 *//* 横や後ろを向いた小さな橙＝方向指示・車幅灯・尾灯 *//* 真上を向いた物・計器 */const g=J.find(q=>q.e===o.e&&dot(q.n,o.n)>.85&&Math.hypot(q.p[0]-o.p[0],q.p[1]-o.p[1],q.p[2]-o.p[2])<.3);if(g){g.m++;continue;}J.push({p:o.p,n:o.n,a:o.a,c:o.c,m:1,k:o.key,e:o.e,w:clamp(.35+Math.sqrt(o.a)*2.6,.4,1)*(o.fix||o.c[2]>140?1:.6)});}
  return J;}
// いまの車両の灯り（部品を変えると VS が作り直されるので、そのとき調べ直す）
function lampList(){if(LAMPC.vs!==VS){LAMPC.vs=VS;try{LAMPC.L=lampScan();}catch(e){console.warn(e);LAMPC.L=[];}}return LAMPC.L.map(o=>{if(!o.e)return Object.assign({},o);const M=rotMat(o.e);return Object.assign({},o,{p:m4pt(M,o.p),n:norm(m4dir(M,o.n))});});}
// 一度に照らせるのは n 個まで。多いときは、近くて向きの同じ物どうしを1つに合わせて減らす（場所は真ん中、強さは足す）
function lampTop(n){const A=lampList();while(A.length>n){const B=[];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const x=A[i],y=A[j],c=x.n[0]*y.n[0]+x.n[1]*y.n[1]+x.n[2]*y.n[2];if(c<.5)continue;const d=Math.hypot(x.p[0]-y.p[0],x.p[1]-y.p[1],x.p[2]-y.p[2])+(1-c)*9;if(d<3)B.push([d,x,y]);}
    if(!B.length){A.sort((p,q)=>q.w-p.w||q.n[0]*FRONT-p.n[0]*FRONT);A.length=n;break;}B.sort((a,b)=>a[0]-b[0]);const U=new Set(),d0=B[0][0]+.06;/* 左右の同じ組は、いっしょに合わせる */for(const [d,x,y]of B){if(d>d0)break;if(U.has(x)||U.has(y))continue;U.add(x).add(y);const s=x.w+y.w,k=y.w/s;x.p=x.p.map((v,i)=>v+(y.p[i]-v)*k);x.n=norm(x.n.map((v,i)=>v+(y.n[i]-v)*k));x.m+=y.m;x.w=Math.min(1.3,s*.8);A.splice(A.indexOf(y),1);}}return A;}
// 走り始めるときに調べておく（夜になった瞬間に止まらないように）
{const _s=startDrive;startDrive=function(){const r=_s.apply(this,arguments);try{if(DRIVE.on)lampList();}catch(e){console.warn(e);}return r;};}
