'use strict';
/* 共通の土台（起動の準備・基本の道具・形の道具）
   このゲームの JavaScript は js/ の中の7つのファイルに分かれていて、index.html が決まった順に読み込む（順番を変えると動かなくなる）。 */
/* ファイルを分けたので、時計で動く処理（毎コマの描画・あとで動く処理）は、すべてのファイルを読み終えてから始める。
   （読み込みの途中で先に動くと、まだ読んでいないファイルの物が無くて止まるため） */
function afterLoad(f){if(window.GAMELOAD&&!GAMELOAD.done)GAMELOAD.after.push(f);/* 部品を順に読むのは js/title.js */else if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>f(),{once:true});else f();}
/* ================= 自由に車両を作る画面（旅のセーブとは別に保存する） ================= */
let BUILDMODE=false;try{BUILDMODE=sessionStorage.getItem('crawlerMode')==='build';}catch(e){}
/* マップ観光モード（js/tour.js）：旅のセーブを変えないよう、端末への保存は、描く細かさ・音・風景の見せ方だけ通す */
function gAll(g){let r;do r=g.next();while(!r.done);return r.value;}// 休みながら作る仕事（function*）を、一度に最後まで進める
let TOURMODE=false;try{TOURMODE=sessionStorage.getItem('crawlerMode')==='tour';}catch(e){}
if(TOURMODE){const P=Storage.prototype,st=P.setItem,rm=P.removeItem,ok=(o,k)=>o===sessionStorage||/^crawler(DriveK|DriveFine|Sound|Look)$/.test(k);P.setItem=function(k,v){if(ok(this,k))st.call(this,k,v);};P.removeItem=function(k){if(ok(this,k))rm.call(this,k);};}
{const ISO=new Set(['crawlerFortress_v2','crawlerCrew','crawlerCr','crawlerInv','crawlerWorld','crawlerCurSlot','crawlerSites','crawlerDayLock','crawlerTestMode','crawlerUnit']);
  if(BUILDMODE){const P=Storage.prototype,g=P.getItem,st=P.setItem,rm=P.removeItem,m=k=>ISO.has(k)?'crawlerBuild_'+k:k;
    P.getItem=function(k){return g.call(this,m(k));};P.setItem=function(k,v){return st.call(this,m(k),v);};P.removeItem=function(k){return rm.call(this,m(k));};}}
/* ================= 新しく旅を始める：前の旅を控えに移して消す／控えと入れ替える（作者が選択 2026-12-16） ================= */
const TRIPKEYS=['crawlerFortress_v2','crawlerCrew','crawlerCr','crawlerInv','crawlerWorld','crawlerCurSlot','crawlerSites','crawlerDayLock','crawlerJobs','crawlerEco','crawlerEcoVeh','crawlerUnit','crawlerBase','crawlerCard','crawlerWhere','crawlerTripId'];
let NEWGAME=false;
try{const f=sessionStorage.getItem('crawlerNewGame');
  if(!BUILDMODE&&!TOURMODE&&(f==='wipe'||f==='swap')){const cur={};for(const k of TRIPKEYS){const v=localStorage.getItem(k);if(v!=null)cur[k]=v;}
    let old=null;try{old=JSON.parse(localStorage.getItem('crawlerOldTrip')||'null');}catch(e){}
    for(const k of TRIPKEYS)localStorage.removeItem(k);
    if(f==='swap'&&old&&old.d)for(const [k,v] of Object.entries(old.d))localStorage.setItem(k,v);
    if(Object.keys(cur).length)localStorage.setItem('crawlerOldTrip',JSON.stringify({t:Date.now(),d:cur}));else if(f==='swap')localStorage.removeItem('crawlerOldTrip');
    if(f==='wipe')sessionStorage.setItem('crawlerNewGame','start');else sessionStorage.removeItem('crawlerNewGame');}
  NEWGAME=!BUILDMODE&&!TOURMODE&&sessionStorage.getItem('crawlerNewGame')==='start';}catch(e){}
// 街の名前が「段の塔」から「ドゥルガル」に決まった（作者の決定 2026-12-28）。前の名前で保存した信用・依頼・在庫・記録・前の旅の控えも、新しい名前で続ける
if(!TOURMODE)try{for(const k of[...TRIPKEYS.filter(k=>!/_v2$|EcoVeh|CurSlot/.test(k)),'crawlerOldTrip','crawlerPriceEdit']){const v=localStorage.getItem(k);if(v&&v.includes('段の塔'))localStorage.setItem(k,v.split('段の塔').join('ドゥルガル'));}}catch(e){}
/* ================= 基本 ================= */
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let CW=0,CH=0,DPR=1;
// 画面が横長なら、部品のメニュー（#pal）を右に縦に出す（作者の指示 2026-12-20）。on＝横長、w＝メニューの幅、SCX＝メニューの分だけ絵の真ん中を左へ寄せる量
const UIL={on:false,w:0,short:false,k:1/* メニューの倍率。js/win-ui.js が決める */};let SCX=0;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);CW=innerWidth;CH=innerHeight;
  UIL.on=CW>CH*1.05&&CW>=560;UIL.w=UIL.on?Math.round((UIL.bp?CW>=1400?388:248:Math.max(300,Math.min(430,Math.round(CW*0.345))))*UIL.k):0;/* bp＝組み立て画面の棚（js/build-pad.js） */UIL.short=UIL.on&&CH<560;
  document.body.classList.toggle('land',UIL.on);document.body.classList.toggle('short',UIL.short);document.body.style.setProperty('--pw',UIL.w+'px');
  for(const c of [cv,document.getElementById('bg')]){c.width=Math.round(CW*DPR);c.height=Math.round(CH*DPR);c.style.width=CW+'px';c.style.height=CH+'px';}const g=document.getElementById('gl');g.style.width=CW+'px';g.style.height=CH+'px';}
addEventListener('resize',resize);resize();

const HXC=new Map(),hx=h=>{if(typeof h!=='string')h='#888888';const m=HXC.get(h);if(m)return[m[0],m[1],m[2]];const r=hx0(h);if(HXC.size>20000)HXC.clear();HXC.set(h,r);return[r[0],r[1],r[2]];};/* 同じ色の読み取りをくり返さない。返した並びは書き換えられるので、毎回写しを渡す */
const hx0=h=>{h=h.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const lerp3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const LD=norm([0.45,0.85,0.3]);
// 車両を作る空間（工房の部屋）の差し込み口。中身は後で読む js/bay.js が入れる。入るまでは部屋なし
const BAYH={on:()=>false,draw(){},light:s=>s.light,back(){}};
// 制作の画面を軽くする仕組みの差し込み口。中身は後で読む js/light.js が入れる
const LITEH={skip:()=>false,k:1,grab:()=>false};
const shadeOf=n=>0.56+0.44*Math.max(0,n[0]*LD[0]+n[1]*LD[1]+n[2]*LD[2]);
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

/* ================= 形状 ================= */
function boxPart(x0,y0,z0,x1,y1,z1,col,opt){
  opt=opt||{};
  if(x0>x1)[x0,x1]=[x1,x0]; if(y0>y1)[y0,y1]=[y1,y0]; if(z0>z1)[z0,z1]=[z1,z0];
  const c=Array.isArray(col)?col:hx(col), tc=opt.top?hx(opt.top):c, f=[];
  const q=(v,n,cc)=>f.push({v,n,c:cc,s:shadeOf(n),fc:[(v[0][0]+v[2][0])/2,(v[0][1]+v[2][1])/2,(v[0][2]+v[2][2])/2]});
  q([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0],tc);
  q([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],[1,0,0],c);
  q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],c);
  q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],c);
  q([[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]],[0,0,-1],c);
  return{faces:f,cx:(x0+x1)/2,cy:(y0+y1)/2,cz:(z0+z1)/2,em:!!opt.em,glow:opt.glow||0,win:!!opt.win};
}
function polyFace(v,col,ref){
  // Newell法で法線、refから外向きにそろえる
  let n=[0,0,0];
  for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);}
  n=norm(n);
  const fc=[0,0,0];v.forEach(p=>{fc[0]+=p[0]/v.length;fc[1]+=p[1]/v.length;fc[2]+=p[2]/v.length});
  if(ref&&(fc[0]-ref[0])*n[0]+(fc[1]-ref[1])*n[1]+(fc[2]-ref[2])*n[2]<0)n=[-n[0],-n[1],-n[2]];
  const c=Array.isArray(col)?col:hx(col);
  const o={v,n,c,s:shadeOf(n),fc};if(typeof WLM!=='undefined'&&WLM){o.pm=WLM;if(WLU)o.pu=WLU;if(WLN)o.pn=WLN;}return o;/* 街の壁の素材（js/wall-gl.js） */
}
function partOf(faces,opt){
  opt=opt||{};let cx=0,cy=0,cz=0;faces.forEach(f=>{cx+=f.fc[0];cy+=f.fc[1];cz+=f.fc[2]});
  const k=faces.length||1;return{faces,cx:cx/k,cy:cy/k,cz:cz/k,em:!!opt.em,sun:!!opt.sun,glow:opt.glow||0,win:!!opt.win};
}
// 丸い物の角の数。半径 r（m）で、本当の円とのずれが 0.5mm より小さくなる数まで減らす（それより多くしても、近くで見ても変わらない。2026-12-27）。
// 8より少なくはしない（丸く見せる smoothN は約46°まで。8角より粗いと、管が角ばって見える）。もとの数より増やすこともない
const RSEG=.0005;
function rSeg(r,n){if(!(n>8)||!(r>0))return n;const k=r<=RSEG*2?8:Math.PI/Math.acos(1-RSEG/r);return Math.min(n,Math.max(8,2*Math.ceil(k/2)));}
// 角を減らした面に、もとの面の数の印を付ける（nw＝1枚が何枚分か、nq＝ふたのもとの三角形の数）。塗装の「塗る面」の判定（js/paint-cat.js）が面の数を見るので、減らしても塗り方が変わらないようにする
function rSt(F,n0,n){if(n0>n)for(const f of F){if(f.v.length>=n)f.nq=n0;else f.nw=n0/n;}return F;}
function prismY(cx,cz,r,y0,y1,n,col,opt){const n0=n;n=rSeg(r,n);
  const f=[],ref=[cx,(y0+y1)/2,cz],top=[];
  for(let i=0;i<n;i++){
    const a0=i/n*Math.PI*2+Math.PI/n,a1=(i+1)/n*Math.PI*2+Math.PI/n;
    const p0=[cx+Math.cos(a0)*r,cz+Math.sin(a0)*r],p1=[cx+Math.cos(a1)*r,cz+Math.sin(a1)*r];
    f.push(polyFace([[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]]],col,ref));
    top.push([p0[0],y1,p0[1]]);
  }
  f.push(polyFace(top,(opt&&opt.top)||col,ref));
  return partOf(rSt(f,n0,n),opt);
}
function prismZ(cx,cy,r,z0,z1,n,col,capCol){
  // z方向の円柱（外側のフタ付き）
  const n0=n;n=rSeg(r,n);
  const f=[],ref=[cx,cy,(z0+z1)/2],cap0=[],cap1=[];
  for(let i=0;i<n;i++){
    const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;
    const p0=[cx+Math.cos(a0)*r,cy+Math.sin(a0)*r],p1=[cx+Math.cos(a1)*r,cy+Math.sin(a1)*r];
    f.push(polyFace([[p0[0],p0[1],z0],[p1[0],p1[1],z0],[p1[0],p1[1],z1],[p0[0],p0[1],z1]],col,ref));
    cap0.push([p0[0],p0[1],z0]);cap1.push([p0[0],p0[1],z1]);
  }
  f.push(polyFace(cap0,capCol||col,ref));f.push(polyFace(cap1,capCol||col,ref));
  return partOf(rSt(f,n0,n));
}
