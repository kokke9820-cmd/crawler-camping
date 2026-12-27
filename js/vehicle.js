'use strict';
/* 車両・部品（足回り・大型ブロック・工房の画面・入力・塗装・車庫・保存）
   このゲームの JavaScript は js/ の中の7つのファイルに分かれていて、index.html が決まった順に読み込む（順番を変えると動かなくなる）。 */
/* ================= 履帯・足回り ================= */
// 履帯は1枚ずつのリンク（履板）。車台の長さを分割数で割ったユニットごとに、起動輪・誘導輪・転輪・上部転輪を持つ
const TK={th:0.06,gh:0.035,p:0.19,units:[],top:1.3};
// 履帯の種類（見た目だけの違い。性能は同じ）。実物の写真を手本に Sculta で作った5種類＋今までの標準
// p:履板の間隔 wf:転輪の大きさ(倍) wg:転輪のすき間 sh/ih:起動輪・誘導輪の高さ rf:上部転輪の数(倍) nt:起動輪の歯の最少数 fr/st:骨組みの色
const TRK={
  std:{n:'標準',sm:'今までの履帯',p:0.19},
  dozer:{n:'ブルドーザー',sm:'高い起動輪・小転輪',p:0.22,wf:0.56,wg:0.05,sh:1.75,ih:0.62,rf:0.6,fr:'#b8902a',st:'#8a6c24'},
  excavator:{n:'油圧ショベル',sm:'低く平ら・3本爪',p:0.19,wf:0.62,wg:0.09,sh:0.95,ih:0.95,rf:0.6,fr:'#3b3b3d',st:'#2e2e30'},
  tank:{n:'戦車',sm:'大転輪・ゴムパッド',p:0.17,wf:1.18,wg:0.1,sh:1.15,ih:1.05,rf:1.6,fr:'#4f5238',st:'#43462f'},
  mining:{n:'鉱山機械',sm:'鋳物の大きな履板',p:0.32,wf:0.5,wg:0.04,sh:1.3,ih:1.0,rf:1,nt:7,fr:'#a39a7e',st:'#8a8269'},
  rubber:{n:'ゴム履帯',sm:'山形の突起・一本帯',p:0.2,wf:0.74,wg:0.24,sh:1.35,ih:0.95,rf:1,fr:'#4a4a48',st:'#3c3c3a'},
};
const trk=()=>TRK[CFG.trk]||TRK.std;
/* ================= 多脚（脚の足回り） ================= */
// 履帯の代わりに選べる脚。形6種類・大きさ7段階・4/6/8本・節ごとの長さ5段階。見た目だけの違いで、性能は履帯と同じ
// 形は voxel-tools の home_legs.py を手本にした。歩き方は胴体の付け根の玉の関節から脚全体を前後に振る昆虫の動き
const LEGT={
  spider:{n:'クモ型',sm:'高い膝・太い節',ang:[38,-105,-28],len:[2.1,2.9,1.1],w:[.95,.8,.6],col:'#6e6c4c',foot:'claw'},
  insect:{n:'虫型',sm:'低く構えた節',ang:[28,-95,-20],len:[1.9,2.2,1.0],w:[1.0,.85,.7],col:'#68664a',foot:'claw'},
  bird:{n:'鳥型',sm:'逆関節',ang:[-55,-62,102],len:[2.2,2.4,1.0],w:[.95,.78,.6],col:'#6a6a58',foot:'toe'},
  wheel:{n:'車輪脚',sm:'足先に車輪',ang:[30,-100,-20],len:[1.9,2.0,1.0],w:[.95,.8,.65],col:'#626450',foot:'wheel'},
  pillar:{n:'柱型',sm:'まっすぐ立つ太い柱',ang:[8,-98,0],len:[1.3,2.6,.5],w:[1.1,1.15,1.0],col:'#5e5c48',foot:'pad'},
  hydro:{n:'作業機械型',sm:'黄色い腕と油圧',ang:[42,-112,-20],len:[2.4,2.6,.8],w:[.8,.7,.55],col:'#c89a2a',foot:'claw'},
};
const LEGSZ=[1.0,1.5,2.3,3.4,5.0,7.5,11.0],LEGLEN=[.6,.8,1,1.25,1.5],LEGLENL=['とても短い','短い','ふつう','長い','とても長い'];
const legMode=()=>!!(CFG.legs&&CFG.legs.on);
// 足回りの部品ごとの塗装（pc＝本体の色、ac＝装甲の色）・装甲の種類（cv 履帯／fa 泥よけ／la 脚）・車体からの距離（o）
const okPaint=v=>typeof v==='string'?/^#[0-9a-f]{6}$/i.test(v):!!(v&&typeof v==='object'&&Array.isArray(v.c)&&v.c.length&&v.c.every(x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)));
function gearKeep(p){const r={};for(const k of['pc','ac'])if(okPaint(p[k]))r[k]=p[k];if(GEARC.FA[p.fa])r.fa=p.fa;if(GEARC.LA[p.la])r.la=p.la;if(Array.isArray(p.ls)){const a=[0,1,2,3].map(i=>GEARC.LA[p.ls[i]]?p.ls[i]:'');if(a.some(v=>v)){r.ls=a;delete r.la;}}if(+p.o)r.o=clamp(+p.o,-9,4);if(p.m==='fork'||p.m==='arm'){r.m=p.m;if(p.c)r.c=1;}if(p._0&&typeof p._0==='object')r._0=p._0;if(TIRET[p.t])r.t=p.t;if(typeof p.hb==='string'&&p.hb.length<9)r.hb=p.hb;/* 1本ずつの種類とホイール（バギーの前後） */if(p.fx&&typeof p.fx==='object')r.fx=p.fx;if(p.pz&&typeof p.pz==='object')r.pz=p.pz;if(p.pm&&typeof p.pm==='object')r.pm=p.pm;/* 脚の部分ごとの動き（js/leg-part.js） */return r;}
// 横のタイヤを車体の下へ寄せられる下限（タイヤの外の面が車体の縁にそろうまで）
const tireOMin=p=>-Math.round((0.25+clamp(+p.w||1,0.15,9))*4)/4;
function legCfg(){const g=CFG.legs||{};return{t:LEGT[g.t]?g.t:'spider',sz:clamp(g.sz==null?2:g.sz|0,0,6),n:[4,6,8].includes(g.n)?g.n:6,L:Array.isArray(g.L)?g.L.map(v=>clamp(v|0,0,4)):[2,2,2],at:g.at==='under'?'under':'side',wh:clamp(g.wh|0,-2,2),fold:!!g.fold,lh:clamp(g.lh==null?3:g.lh|0,1,5),rh:clamp(Math.round((+g.rh||0)*4)/4,-3,6),rl:clamp(Math.round((+g.rl||0)*4)/4,0,4),ro:clamp(Math.round((+g.ro||0)*4)/4,0,4),P:Array.isArray(g.P)?g.P.filter(p=>p&&isFinite(p.i)&&isFinite(p.j)).map(p=>Object.assign({i:p.i|0,j:p.j|0,a:clamp(Math.round(+p.a||0),-75,75),t:clamp(Math.round(+p.t||0),-40,40)},gearKeep(p))).slice(0,16):null};}
function legGeom(){const c=legCfg(),T=LEGT[c.t],f=LEGSZ[c.sz]/2.3,D=Math.PI/180;
  const len=T.len.map((v,i)=>v*f*LEGLEN[c.L[i]]),w=T.w.map(v=>v*f);
  const a0=T.ang[0]*D,a1=a0+T.ang[1]*D,a2=a1+T.ang[2]*D;
  const footY=len[0]*Math.sin(a0)+len[1]*Math.sin(a1)+len[2]*Math.sin(a2);
  const reach=len[0]*Math.cos(a0)+len[1]*Math.cos(a1)+len[2]*Math.cos(a2);
  const fh=T.foot==='wheel'?0.62*f:T.foot==='pad'?0.22*f:0.14*f;
  // 車体の下に付けるとき：付け根を車体の縁から少し内側に入れ、太ももが車体の底に当たらない分だけ首を下げる
  const under=c.at==='under',pts=legPts(c,f),ins=under?Math.max(0,...pts.map(q=>q.ins)):0,tmax=Math.max(0,...pts.map(q=>q.t||0));
  const drop=under?T.gd?1.0*f/* 警備の二脚は、胴の下の腰が専用の形で、太ももが当たらない */:Math.max(1.0*f,ins*Math.tan(Math.min(a0+(22+tmax)*D,78*D))+w[0]*0.62):0;
  // 付け根の高さ rh・付け根の長さ rl・胴体との距離 ro（作者の希望 2026-12-16）。付け根を上げたぶん車体は低くなる
  return{c,T,f,len,w,footY,reach,fh,hip:-footY+fh-c.rh,rh:c.rh,rl:c.rl,ro:c.ro,out:0.38*f,under,ins,drop,pts};}
// 脚の付け根の一覧。自由配置（c.P：真上の図で選んだマス）か、本数から決める標準の配置
// 横：車体のすぐ外のマス（左右どちらかの隣が車体）。下：車体の下のマス。外向きは近い方の横
function legSideCell(i,j){if(hullAt(i,j))return 0;if(hullAt(i,j+1))return -1;if(hullAt(i,j-1))return 1;return 0;}
function legPts(c,f){const under=c.at==='under',out=[];
  if(c.P){for(const p of c.P){const x=p.i+0.5-L/2;
      if(under){if(!hullAt(p.i,p.j))continue;const z=p.j+0.5-W/2,s=z>=0?1:-1;let jj=p.j;while(hullAt(p.i,jj+s))jj+=s;const e=s>0?jj+1-W/2:jj-W/2;out.push({x,z,s,ins:Math.abs(e-z),a:p.a||0,t:p.t||0,p});}
      else{const s=legSideCell(p.i,p.j);if(!s)continue;out.push({x,z:s<0?p.j+1-W/2:p.j-W/2,s,ins:0,a:p.a||0,t:p.t||0,p});}}}
  else{const per=c.n/2,ins=under?Math.min(0.35*f,Math.max(0.15,W/2-0.3)):0;
    for(let i=0;i<per;i++)for(const s of[1,-1])out.push({x:per===1?0:-L*.4+L*.8*i/(per-1),z:s*(W/2-ins),s,ins,a:0});}
  for(const s of[1,-1])out.filter(q=>q.s===s).sort((a,b)=>a.x-b.x).forEach((q,k)=>q.r=k);// 歩く順番
  return out;}
// 標準の配置をマスに直す（自由配置を始めるとき）
function legStdCells(){const c=legCfg(),per=c.n/2,r=[],seen=new Set();
  for(let k=0;k<per;k++){const x=per===1?0:-L*.4+L*.8*k/(per-1),i=clamp(Math.floor(x+L/2),0,L-1);const js=[];for(let j=0;j<W;j++)if(hullAt(i,j))js.push(j);if(!js.length)continue;
    for(const s of[-1,1]){let j=s<0?js[0]:js[js.length-1];if(c.at!=='under')j+=s;if(!seen.has(i+','+j)){seen.add(i+','+j);r.push({i,j,a:0});}}}
  return r;}
// 付け根を横⇔下に替えたとき、自由配置のマスを移す
function legConvert(P,to){const r=[],seen=new Set();for(const p of P){let i=p.i,j=p.j;
    if(to==='under'){const s=legSideCell(i,j);if(!s)continue;j-=s;}
    else{if(!hullAt(i,j))continue;const s=j+0.5-W/2>=0?1:-1;while(hullAt(i,j+s))j+=s;j+=s;}
    if(!seen.has(i+','+j)){seen.add(i+','+j);r.push(Object.assign({i,j,a:p.a||0,t:p.t||0},gearKeep(p)));}}return r;}
let LEGSYM=true,CABFSEL='none',LEGANG=30,LEGTILT=20;
const LEGTILTS=[-30,-20,-10,0,10,20,30],legTiltName=t=>bipT()?(t===0?'最初の角度':t>0?`太ももを前へ${t}°`:`太ももを後ろへ${-t}°`):t===0?'水平':t>0?`上向き${t}°`:`下向き${-t}°`;
const LEGANGS=[-60,-45,-30,-15,0,15,30,45,60],legAngName=a=>bipT()?(a===0?'まっすぐ前':a>0?`外へ${a}°`:`内へ${-a}°`):a===0?'まっすぐ横':a>0?`前へ${a}°`:`後ろへ${-a}°`;
// カニ・クモの姿勢：前の脚ほど前へ、後ろの脚ほど後ろへ開く（最大 m 度）
function legPose(m){const c=legCfg();let P=c.P?c.P.slice():legStdCells();if(!P.length)return;const xs=P.map(p=>p.i),x0=Math.min(...xs),x1=Math.max(...xs);
  P=P.map(p=>Object.assign(gearKeep(p),{i:p.i,j:p.j,t:p.t||0,a:x1>x0?Math.round(m*FRONT*(2*(p.i-x0)/(x1-x0)-1)/5)*5:0}));CFG.legs=Object.assign({on:true},c,{P});}
function legEdit(kind,i0,i1,j0,j1){if(!legMode())return false;const c=legCfg(),under=c.at==='under';
  const ok=(i,j)=>under?hullAt(i,j):!!legSideCell(i,j);
  let P=c.P?c.P.slice():legStdCells();const has=new Set(P.map(p=>p.i+','+p.j));
  if(kind==='legadd'){let n=0,bad=0,full=false;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const cs=[[i,j]];if(LEGSYM&&W-1-j!==j)cs.push([i,W-1-j]);
      for(const [a,b] of cs){if(!ok(a,b)){bad++;continue;}if(has.has(a+','+b))continue;if(P.length>=16){full=true;continue;}P.push({i:a,j:b,a:0});has.add(a+','+b);n++;}}
    if(!n){toast(full?'脚は16本までです':bad?(under?'車体の下にあたるマス（黄色い線の内側）をタップしてください':'車体のすぐ外側のマス（黄色い線のすぐ外）をタップしてください'):'そこにはもう脚があります');return false;}
    CFG.legs=Object.assign({on:true},c,{P});toast(`脚を${n}本置きました（全部で${P.length}本）`);return true;}
  const inR=(i,j)=>i>=i0&&i<=i1&&j>=j0&&j<=j1,before=P.length;
  if(kind==='legtilt'){let n=0;for(const p of P)if(inR(p.i,p.j)||LEGSYM&&inR(p.i,W-1-p.j)){p.t=LEGTILT;n++;}
    if(!n){toast('囲んだ所（タップした所）に脚がありません');return false;}
    CFG.legs=Object.assign({on:true},c,{P});toast(`脚${n}本の付け根の傾きを「${legTiltName(LEGTILT)}」にしました`);return true;}
  if(kind==='legang'){let n=0;for(const p of P)if(inR(p.i,p.j)||LEGSYM&&inR(p.i,W-1-p.j)){p.a=LEGANG;n++;}
    if(!n){toast('囲んだ所（タップした所）に脚がありません');return false;}
    CFG.legs=Object.assign({on:true},c,{P});toast(`脚${n}本の向きを「${legAngName(LEGANG)}」にしました`);return true;}
  P=P.filter(p=>!(inR(p.i,p.j)||LEGSYM&&inR(p.i,W-1-p.j)));
  if(P.length===before){toast('囲んだ所（タップした所）に脚がありません');return false;}
  CFG.legs=Object.assign({on:true},c,{P});toast(P.length?`脚を${before-P.length}本消しました（残り${P.length}本）`:'脚がすべて無くなりました。「脚を置く」で置いてください');return true;}
// 車体の下端の高さ：足先が地面に着くよう自動で決める
function legClear(){const G=legGeom();return G.under?Math.max(0.3,G.hip+G.drop):Math.max(0.3,G.hip-0.5*G.f);}
function legReach(){const G=legGeom();let e=0;for(const q of G.pts)e=Math.max(e,Math.abs(q.z)-W/2+(G.under?0:G.out));return e+G.reach+G.w[2]+0.4;}
/* ---- 形（原点で作り、行列で動かす） ---- */
function lgCyl(ax,cx,cy,cz,r,h0,h1,n,col){const f=[],P=(a,t)=>ax==='x'?[cx+t,cy+Math.cos(a)*r,cz+Math.sin(a)*r]:ax==='y'?[cx+Math.cos(a)*r,cy+t,cz+Math.sin(a)*r]:[cx+Math.cos(a)*r,cy+Math.sin(a)*r,cz+t];
  const ref=ax==='x'?[cx+(h0+h1)/2,cy,cz]:ax==='y'?[cx,cy+(h0+h1)/2,cz]:[cx,cy,cz+(h0+h1)/2],c0=[],c1=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;f.push(polyFace([P(a,h0),P(b,h0),P(b,h1),P(a,h1)],col,ref));c0.push(P(a,h0));c1.push(P(a,h1));}
  f.push(polyFace(c0,col,ref));f.push(polyFace(c1,col,ref));return partOf(f);}
const LGC={dark:'#2a2c28',iron:'#4a4c4e',bolt:'#8a887a',hyd:'#d8d4c8',oil:'#34322c',org:'#c2541e',yel:'#d0a02a',lamp:'#ffb040'};
function lgSeg(P,len,w,col,lv,top){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o));
  B(0,-w*.4,-w*.38,len,w*.4,w*.38,LGC.dark);
  const k=3+lv,l=len/k;for(let i=0;i<k;i++)B(l*i,-w*.5,-w*.5,l*(i+1)-Math.min(.04,l*.06),w*.5,w*.5,shadeHex(col,.9+.06*(i%3)));
  B(len*.05,w*.5,-w*.41,len*.95,w*.66,w*.41,shadeHex(col,1.12));B(len*.1,w*.66,-w*.15,len*.9,w*.72,w*.15,shadeHex(col,1.22));
  for(const s of[-1,1]){B(len*.1,-w*.35,s*w*.5,len*.9,w*.35,s*w*.58,shadeHex(col,.8));
    const nb=2+lv;for(let i=0;i<nb;i++)for(const dy of[-.22,.22]){const x=len*(.12+.76*(i+.5)/nb);B(x-w*.035,dy*w-w*.035,s*w*.58,x+w*.035,dy*w+w*.035,s*w*.63,LGC.bolt);}}
  if(lv>=2)B(len*.35,-w*.2,w*.58,len*.6,w*.18,w*.64,shadeHex(col,1.08));
  if(lv>=3){B(len*.83,w*.5,-w*.44,len*.9,w*.68,w*.44,LGC.yel);B(len*.3-w*.05,w*.66,-w*.05,len*.3+w*.05,w*.74,w*.05,LGC.lamp,{glow:1});}
  if(lv>=4&&top){for(let i=0;i<6;i++)for(const s of[-1,1]){const x=len*(.1+.8*i/5);B(x-w*.02,w*.66,s*w*.3-w*.02,x+w*.02,w*.98,s*w*.3+w*.02,LGC.yel);}
    for(const s of[-1,1])B(len*.08,w*.96,s*w*.3-w*.025,len*.92,w*1.0,s*w*.3+w*.025,LGC.yel);}
  if(lv>=5)for(let i=0;i<5;i++)for(const s of[-1,1]){const x=len*(.18+i*.14);B(x,-w*.32,s*w*.66,x+len*.08,w*.26,s*w*.71,shadeHex(col,.72));}
  if(lv>=6)for(let i=0;i<4;i++){const x=len*(.2+i*.2);B(x-w*.04,w*.6,w*.36,x+w*.04,w*.66,w*.42,LGC.lamp,{glow:1});}
}
function lgJoint(P,r,w,lv,acc,col){P.push(lgCyl('z',0,0,0,r,-w*.55,w*.55,16,LGC.iron));
  for(const s of[-1,1]){P.push(lgCyl('z',0,0,0,r*1.08,s>0?w*.55:-w*.67,s>0?w*.67:-w*.55,16,shadeHex(col,.85)));P.push(lgCyl('z',0,0,0,r*.5,s>0?w*.67:-w*.77,s>0?w*.77:-w*.67,10,acc?LGC.org:'#8a8a80'));
    const nb=8+lv*2;for(let i=0;i<nb;i++){const a=i/nb*Math.PI*2,x=Math.cos(a)*r*.82,y=Math.sin(a)*r*.82,q=r*.06;P.push(boxPart(x-q,y-q,s>0?w*.67:-w*.7,x+q,y+q,s>0?w*.7:-w*.67,LGC.bolt));}}}
let LEGM=null;
function buildLegMeshes(){const G=legGeom(),{T,f,len,w}=G,lv=G.c.sz,key=JSON.stringify([G.c,LEGSTD,ARLITE,G.under?[W,G.drop]:0]);if(LEGM&&LEGM.key===key)return LEGM;
  if(LEGM)for(const k in LEGM)if(LEGM[k]&&LEGM[k].tri)freeMesh(LEGM[k]);
  const M={key},mk=fn=>{const P=[];fn(P);return fillMesh(mkMesh(),ARLITE?lgLite(P,w[0]*.16):P,{});},NS=legNew(),NL=NS&&!T.tl&&!T.ua&&!T.bip,SA=i=>c0.S?c0.S[i]==='armor':true,c0=G.c,WF=T.foot==='wheel'&&(c0.toe||'std')==='std';
  if(G.under&&NS)M.mount=mk(P=>legUnderP(P,f,G.drop,T.col,lv));else if(G.under){// 車体の下：底に留めた台座→旋回輪→下がった首→玉の関節（Sculta の見本 legs_mount_under）
    const d=G.drop;M.mount=mk(P=>{const B=(x0,y0,z0,x1,y1,z1,c)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c));
      B(-.7*f,d-.18*f,-.7*f,.7*f,d+.02,.7*f,LGC.dark);
      for(const a of[-.55,0,.55])for(const b of[-.55,0,.55])if(a||b)B(a*f-.05*f,d-.24*f,b*f-.05*f,a*f+.05*f,d-.18*f,b*f+.05*f,LGC.bolt);
      P.push(lgCyl('y',0,0,0,.62*f,d-.3*f,d-.18*f,20,LGC.org));P.push(lgCyl('y',0,0,0,.55*f,d-.62*f,d-.3*f,18,LGC.iron));
      P.push(lgCyl('y',0,0,0,.4*f,.3*f,d-.62*f,16,shadeHex(T.col,.85)));
      if(lv>=2)for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;B(Math.cos(a)*.38*f-.05*f,.35*f,Math.sin(a)*.38*f-.05*f,Math.cos(a)*.38*f+.05*f,d-.62*f,Math.sin(a)*.38*f+.05*f,LGC.oil);}
      if(lv>=3)B(-.42*f,d*.55,-.06*f,-.36*f,d*.55+.3*f,.06*f,LGC.yel);
      for(const ax of['x','y','z'])P.push(lgCyl(ax,0,0,0,.6*f,-.45*f,.45*f,14,LGC.iron));});}
  if(NL){M.s0=mk(P=>legSegP(P,'armor',len[0],w[0],T.col,0,{up:!T.mj&&T.ang[0]>0}));M.s1=mk(P=>legSegP(P,'armor',len[1],w[1],shadeHex(T.col,.97),1));M.s2=mk(P=>WF?legForkP(P,len[2],w[2],G.fh,shadeHex(T.col,.94)):legSegP(P,'armor',len[2],w[2],shadeHex(T.col,.94),2));}
  else{M.s0=mk(P=>lgSeg(P,len[0],w[0],T.col,lv,true));M.s1=mk(P=>lgSeg(P,len[1],w[1],shadeHex(T.col,.96),lv,true));M.s2=mk(P=>lgSeg(P,len[2],w[2],shadeHex(T.col,.9),Math.max(0,lv-1),false));}
  M.j1=mk(P=>(NL?legJointP:lgJoint)(P,w[0]*.46,w[0],...(NL?[]:[lv]),true,T.col));M.j2=mk(P=>(NL?legJointP:lgJoint)(P,w[1]*.42,w[1],...(NL?[]:[lv]),false,T.col));
  // 付け根：車体側の台、玉の関節、首輪
  if(!G.under)M.mount=mk(P=>{if(NS&&!T.tl&&!T.ua)return legMountP(P,f,G.out,T.col,lv);P.push(boxPart(-.75*f,-.7*f,-G.out-.05*f,.75*f,.8*f,-G.out+.22*f,shadeHex('#5e5c42',.88)));
    for(const s of[-1,1])for(const t of[-.5,.5])P.push(boxPart(t*f-.05*f,s*.55*f-.05*f,-G.out+.22*f,t*f+.05*f,s*.55*f+.05*f,-G.out+.27*f,LGC.bolt));
    for(const ax of['x','y','z'])P.push(lgCyl(ax,0,0,0,.6*f,-.45*f,.45*f,14,LGC.iron));
    P.push(lgCyl('z',0,0,0,.74*f,-G.out+.2*f,-G.out+.42*f,18,shadeHex(T.col,.82)));});
  M.foot=mk(P=>{const ft=T.foot,q=w[2];if(NL)return legFootP(P,ft,q,G.fh,T.col);
    if(ft==='wheel'){P.push(lgCyl('y',0,-q*.2,0,q*.3,-q*.25,q*.1,10,LGC.iron));}
    else if(ft==='pad'){P.push(lgCyl('y',0,-G.fh,0,q*.85,0,G.fh*.55,16,LGC.dark));P.push(lgCyl('y',0,-G.fh,0,q*.65,G.fh*.55,G.fh,14,shadeHex(T.col,.8)));}
    else{P.push(boxPart(-q*.4,-G.fh,-q*.4,q*.4,0,q*.4,LGC.dark));
      const n=ft==='toe'?3:2;for(let i=0;i<n;i++){const z=(i-(n-1)/2)*q*.38;P.push(boxPart(q*.2,-G.fh,z-q*.1,q*.85,-G.fh*.35,z+q*.1,'#3a3a36'));P.push(boxPart(q*.78,-G.fh,z-q*.07,q*.98,-G.fh*.6,z+q*.07,'#8a887a'));}
      if(ft==='toe')P.push(boxPart(-q*.85,-G.fh,-q*.08,-q*.2,-G.fh*.4,q*.08,'#3a3a36'));}});
  if(T.foot==='wheel'){const r=G.fh;M.wheel=mk(P=>{if(NL)return legWheelP(P,r,w[2]*.5);P.push(lgCyl('x',0,0,0,r,-w[2]*.5,w[2]*.5,20,'#1e1c1a'));P.push(lgCyl('x',0,0,0,r*.62,-w[2]*.56,w[2]*.56,14,'#6a685a'));
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;P.push(boxPart(-w[2]*.52,Math.cos(a)*r*.92-r*.07,Math.sin(a)*r*.92-r*.07,w[2]*.52,Math.cos(a)*r*.92+r*.07,Math.sin(a)*r*.92+r*.07,'#2a2826'));}
    P.push(lgCyl('x',0,0,0,r*.2,-w[2]*.62,w[2]*.62,10,LGC.org));});}
  M.barrel=mk(P=>P.push(lgCyl('x',0,0,0,.14*f,0,1,10,LGC.oil)));
  // 付け根の長さ（首の筒）と、胴体から離したときの箱桁・筋かい
  M.neck=mk(P=>{if(NS)return legNeckP(P,f,G.rl||1,T.col);P.push(lgCyl('x',0,0,0,.4*f,0,1,18,shadeHex(T.col,.86)));});M.collar=mk(P=>{if(NS){const l=[];arMk(l).lathe([-.08,0,0],'x',[[0,.38],[.012,.47],[.148,.47],[.16,.38]],i=>i===1?CWC.G2:CWC.D,24);for(const d of[-1,1])arRing(l,d*.068,.425,12,.02,.016,CWC.S,d);P.push(...clawScale(l,f));return;}P.push(lgCyl('x',0,0,0,.5*f,-.08*f,.08*f,18,LGC.iron));for(let i=0;i<8;i++){const a=i/8*Math.PI*2;P.push(boxPart(-.1*f,Math.cos(a)*.44*f-.03*f,Math.sin(a)*.44*f-.03*f,.1*f,Math.cos(a)*.44*f+.03*f,Math.sin(a)*.44*f+.03*f,LGC.bolt));}});
  M.beam=mk(P=>{const bc=shadeHex('#5e5c42',.85);if(NS){for(const s of[-1,1])P.push(boxPart(0,s*.5-(s>0?.22:0),-.5,1,s*.5+(s>0?0:.22),.5,s>0?shadeHex(bc,1.1):bc));P.push(boxPart(0,-.3,-.12,1,.3,.12,shadeHex(bc,.8)));return;}P.push(boxPart(0,-.5,-.5,1,.5,.5,bc));});M.stripe=mk(P=>{P.push(boxPart(0,-.5,-.5,1,.5,.5,LGC.yel));});
  M.pad=mk(P=>{if(NS){const l=[],E=arMk(l),A=[],o=h=>[[-h,-h+.2],[-h+.2,-h],[h-.2,-h],[h,-h+.2],[h,h-.2],[h-.2,h],[-h+.2,h],[-h,h-.2]];E.rings([[-.1,.84],[.09,.84],[.105,.82]].map(([z,q])=>o(q).map(([x,y])=>[x,y,z])),shadeHex('#5e5c42',.8));E.rings([[.1,.66],[.14,.66],[.15,.645]].map(([z,q])=>o(q).map(([x,y])=>[x,y,z])),shadeHex('#5e5c42',.95));for(const s of[-1,1])for(let i=0;i<5;i++){const t=-.52+.26*i;A.push([[t,s*.75,.1],[0,0,1],.03,.026,CWC.S],[[s*.75,t,.1],[0,0,1],.03,.026,CWC.S]);}arRiv(l,A);P.push(...clawScale(l,f));return;}P.push(boxPart(-.8*f,-.85*f,-.1*f,.8*f,.85*f,.1*f,shadeHex('#5e5c42',.8)));for(const a of[-.6,.6])for(const b of[-.65,.65])P.push(boxPart(a*f-.05*f,b*f-.05*f,-.16*f,a*f+.05*f,b*f+.05*f,-.1*f,LGC.bolt));});M.rod=mk(P=>P.push(lgCyl('x',0,0,0,.07*f,0,1,8,LGC.hyd)));if(NS){freeMesh(M.barrel);freeMesh(M.rod);armRamMeshes(M,(NL?w[0]/.68:1.45*f),mk);freeMesh(M.hose);freeMesh(M.barrel2);delete M.hose;delete M.barrel2;}M.nl=NL;
  LEGM=M;return M;}
/* ---- 歩く動き ---- */
const LEGST={ph:0,amp:0,tr:null,h:null,t:0,dir:1,spin:0};
// 足先が車輪の脚（js/wheel-leg.js が中身を入れる）。wlOn＝その脚か、wlSet＝1コマ分の車輪の向き・回り・歩く割合、wlYaw＝その脚の車輪の向きと回り
let wlOn=()=>false,wlSet=()=>0,wlYaw=()=>[0,0];
let LQ=null,LQ2=0;// いま描いている脚と、足した関節より先か（パーツごとの大きさ。js/legs-late.js）
// js/legs-late.js を読み込まないときの値（大きさの調整なし。読み込むと入れ替わる）
let lzK=()=>1,lzTs=G=>G.toeS||1,lzDts=()=>0,lzLift=()=>0,lzKnee=(G,n0,a2,off,neg)=>{const k=Math.asin(clamp((G.footY-off-G.len[0]*Math.sin(n0)-G.len[2]*Math.sin(a2))/G.len[1],-1,1));return[n0,neg?Math.PI-k:k];};
function lgPt(M,p){return[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];}
let lqP=(k,p)=>p;// 脚の部分を動かしたとき、油圧の筒の端も一緒に動かす（js/leg-part.js）
function lgRam(M,a,b){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Ln=Math.hypot(...d)||1e-3,x=d.map(v=>v/Ln);
  let u=Math.abs(x[1])<.9?[0,1,0]:[1,0,0];const z=norm([x[1]*u[2]-x[2]*u[1],x[2]*u[0]-x[0]*u[2],x[0]*u[1]-x[1]*u[0]]);u=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  const m=(f0,f1)=>new Float32Array([x[0]*Ln*(f1-f0),x[1]*Ln*(f1-f0),x[2]*Ln*(f1-f0),0,u[0],u[1],u[2],0,z[0],z[1],z[2],0,a[0]+x[0]*Ln*f0,a[1]+x[1]*Ln*f0,a[2]+x[2]*Ln*f0,1]);
  drawMesh(M.barrel,m(0,.58));drawMesh(M.rod,m(.5,1));}
// 歩くときの高さと、止まったときの降着（折りたたんで車体を下げる）。off＝車体の上下（上がプラス）、ff＝たたみ具合 0〜1
function legOffUpdate(){const c=legCfg(),base=legClear(),now=performance.now()/1000,dt=!timeScale?0:Math.min(.1,LEGST.ot?now-LEGST.ot:0);LEGST.ot=now; // 制作画面では、すぐその姿勢になる（上げ下げの動きを見せない）
  const fl=legFloor(base),raise=c.wh*0.12*base,land=c.fold?-(c.lh/5)*Math.max(0,base-fl):raise,mk=makeOn();if(!mk&&!THUMBING&&!CBREC)LEGST.pv=null;const pvw=LEGST.pv?LEGST.pv.k:null;/* 制作画面では、高さを変えたらその姿勢のまま止める（前は4秒で勝手に戻った） */
  const moving=LEGST.amp>0.05||(DRIVE.on&&Math.abs(speedNow||0)>0.05);const tg=pvw==='walk'||moving||baseOn()?raise:pvw==='land'?land:land;
  LEGST.off=LEGST.off==null||mk?tg:LEGST.off+(tg-LEGST.off)*Math.min(1,dt*1.6);LEGST.ff=c.fold&&base>0.2?clamp(-LEGST.off/Math.max(0.2,base-0.15),0,1):0;return LEGST.off;}
// 降着でいちばん下げたときの車台の底の高さ：車体の下のエンジンが地面にめりこまない所まで（エンジンも車体と一緒に下がる）
function legFloor(base){let h=0;try{for(const e of engList()){const d=ENGINES[e.t];if(d)h=Math.max(h,Math.min(d.h,base-0.2));}}catch(err){}return Math.max(0.15,h>0?h+0.22:0);}
// 足の運びの速さ（1秒の周の数）に上限 c をつける。速く走っても足がちらつかず、大股で走って見えるように（作者の指示 2026-12-23 で脚が速くなったため）
const legCad=(n,dt,c)=>{if(!(dt>1e-4))return n;const r=n/dt/c;return n/Math.pow(1+r*r*r*r,.25);};
function drawLegs(VM){const G=legGeom(),M=buildLegMeshes(),{T,len,w,f}=G,D=Math.PI/180,c=G.c;
  const now=ANIMT,dt=Math.min(.1,LEGST.t?now-LEGST.t:0);LEGST.t=now;
  const dTr=LEGST.tr==null?0:travel-LEGST.tr;LEGST.tr=travel;
  const h=DRIVE.on?VEH.h:0,dH=LEGST.h==null?0:Math.atan2(Math.sin(h-LEGST.h),Math.cos(h-LEGST.h));LEGST.h=h;
  const wheel=wlOn(),wk=wheel?wlSet(G,dTr,dH,dt):1; // wk＝歩く割合（0＝車輪で走る、1＝脚で歩く）
  const mv=Math.hypot(Math.abs(dTr)+Math.abs(dH)*W*.5,lwGait(dTr,dH,dt));if(Math.abs(dTr)>1e-5)LEGST.dir=Math.sign(dTr)*FRONT;
  const kf=LEGST.kf==null?1:LEGST.kf,kl=LEGST.kl||0,SW=22*D,SA=Math.min(SW*Math.max(1,G.reach+W*.25),Math.max(.2,G.reach*.3)),duty=.5,cyc=Math.max(.5,2*(SW*Math.max(1,G.reach+W*.25)*(1-Math.abs(kl))+SA*Math.abs(kl))/duty);
  LEGST.ph+=legCad(mv/cyc,dt,5);
  LEGST.amp+=((mv/Math.max(dt,1e-3)>.05?1:0)-LEGST.amp)*Math.min(1,dt*5);
  const amp=LEGST.amp*wk,y=G.under?legClear()-G.drop:legClear()+.5*f;
  for(const q of G.pts){const s=q.s,x=q.x,pp=q.p||{},po={paint:pv(pp.pc)},ao={paint:pv(pp.ac)},kz=n=>lzK(q,n);LQ=q;LQ2=0;
    const u=((LEGST.ph+((q.r+(s>0?0:1))%2)*.5)%1+1)%1;let sw,lift;
    if(u<duty){sw=SW*(1-2*u/duty);lift=0;}else{const k=(u-duty)/(1-duty);sw=SW*(-1+2*k*k*(3-2*k));lift=Math.sin(Math.PI*k);}
    const rt=lwRot(x,q.z+s*(G.ro+G.rl+G.reach)),dzf=sw/SW*SA*amp*clamp(kl+rt[1],-1,1);sw*=amp*clamp(LEGST.dir*kf+rt[0]*FRONT,-1,1);lift*=amp;LEGST.lf=lift; // dzf＝横歩きで足を出す量（車両の中の z）
    const dm=s<0?(m,X,o)=>drawMesh(m,M4.mul(X,M4.mz()),o):drawMesh; // 左の脚は鏡に映した形にする（装甲や灯りの前後をそろえる）
    const base=M4.mul(VM,M4.mul(M4.tr(x,y+G.rh,q.z+s*G.ro+(G.under?0:s*G.out)),M4.ry(-s*Math.PI/2)));
    dm(M.mount,G.under?base:M4.mul(base,M4.ry(Math.PI/2)),po);if(G.ro>0.01||Math.abs(G.rh)>0.01)legStrut(VM,G,M,x,y,q,s,po);
    // 付け根の傾き q.t：太ももを上下に傾け、足先が地面に着くよう膝（すね）の角度を自動で合わせる
    let B0=T.ang[0]*D,B1=T.ang[1]*D,B2=T.ang[2]*D;
    // 凹凸の追従：足先の下の地面の高さだけ、足先を上げ下げする（脚が届く量まで）
    // 足先の場所：横歩きのときは、外へ・内へ（dx）と付け根の向き（ya）で、横へまっすぐ運ぶ
    let gd=0,dx=0,ya=0;const ra=(q.a||0)*D+sw,r0=G.rl+G.reach;if(dzf){const X=r0*Math.sin(ra),Z=r0*Math.cos(ra)+dzf*s;dx=Math.hypot(X,Z)-r0;ya=Math.atan2(X,Z)-ra;}
    if(GGF){const a=ra+ya,rr=r0+dx,fx=x+Math.sin(a)*rr*FRONT,fz=q.z+s*(G.ro+(G.under?0:G.out)+Math.cos(a)*rr),R=lwRange();gd=clamp(GGF(fx,fz)-VT.bob+(LEGST.off||0),-R.dnD,R.upD);LEGST.gd=LEGST.gd||{};const kk=q.x+','+q.z;gd=LEGST.gd[kk]=(LEGST.gd[kk]==null?gd:LEGST.gd[kk]+(gd-LEGST.gd[kk])*(timeScale?Math.min(1,dt*35):0));}
    const off=(LEGST.off||0)+lzLift(G,q,y),tt=(q.t||0)*D+(LEGST.ff||0)*35*D;if(tt||Math.abs(off)>1e-4||gd||dx){const a1=B0+B1,a2=a1+B2,n0=B0+tt;let [m0,n1]=lzKnee(G,n0,a2,off,Math.cos(a1)<0);
      if(gd||dx){const X=len[0]*Math.cos(m0)+len[1]*Math.cos(n1),V=len[0]*Math.sin(m0)+len[1]*Math.sin(n1);[m0,n1]=lwIK(G,X+dx,V+gd,Math.sin(n1-m0)>0?-1:1);}B0=m0;B1=n1-m0;B2=a2-n1;}
    const My=M4.mul(base,M4.ry(s*FRONT*(sw+ya+(q.a||0)*D))),A0=B0+lift*22*D,A1=B1-lift*18*D,A2=B2+lift*10*D;
    if(G.rl>0.01){drawMesh(M.neck,M4.mul(My,lgSx(G.rl)),po);for(const t of[0.12,G.rl-0.12])if(t>0)drawMesh(M.collar,M4.mul(My,M4.tr(t,0,0)),po);}
    const Mh=M4.mul(My,M4.mul(M4.tr(G.rl,0,0),M4.rz(A0)));// 関節をもう1つ（CFG.legs.mj＝曲げる角度）：太ももを2つの節に分け、膝の位置は同じまま上へ折る
    const mjA=legMJ();let Mh1=null,Mh2=null,mjS=null;if(mjA!=null){const bb=(mjA+lift*20)*D,l=len[0]/(2*Math.cos(bb/2));mjS=lgSx(l/len[0]);Mh1=M4.mul(Mh,M4.rz(bb/2));Mh2=M4.mul(Mh1,M4.mul(M4.tr(l,0,0),M4.rz(-bb)));dm(M.s0,M4.mul(Mh1,mjS),po);LQ2=1;dm(M.s0,M4.mul(Mh2,mjS),po);dm(M.j1,Mh2,po);LQ2=0;if(M.nl)lgRam(M,lqP('thigh',lgPt(Mh1,[l*.45,-w[0]*.58*kz('thigh'),0])),lqP('thigh2',lgPt(Mh2,[l*.45,-w[0]*.58*kz('thigh2'),0])));else lgRam(M,lqP('thigh',lgPt(Mh1,[l*.45,w[0]*.6*kz('thigh'),0])),lqP('thigh2',lgPt(Mh2,[l*.55,w[0]*.6*kz('thigh2'),0])));}else dm(M.s0,Mh,po);
    const Mk=M4.mul(Mh,M4.mul(M4.tr(len[0],0,0),M4.rz(A1)));dm(M.s1,Mk,po);dm(M.j1,Mk,po);
    const Ma=M4.mul(Mk,M4.mul(M4.tr(len[1],0,0),M4.rz(A2)));dm(M.j2,Ma,po);
    // 車輪の脚は、足先の節（又）ごと車輪を進む向きへ回す。tw＝縦の軸で回す角度、ws＝車輪の回り
    let tw=0;LEGST.wr=null;if(wheel){const w=wlYaw(q);tw=-w[0]-s*FRONT*(sw+ya+(q.a||0)*D);tw=Math.atan2(Math.sin(tw),Math.cos(tw));LEGST.wr=-w[1];}
    const Mt=tw?M4.mul(Ma,M4.rx(-tw)):Ma;dm(M.s2,Mt,po);
    // 脚の装甲は節ごと（0 太もも・1 すね・2 足先・3 関節を足した脚の太ももの先）
    {const k0=laSeg(pp,0),k1=laSeg(pp,1),k2=laSeg(pp,2),k3=Mh1?laSeg(pp,3,1):null;if(k0)dm(laFit(M.s0,k0,0,len[0],w[0]),Mh1?M4.mul(Mh1,mjS):Mh,ao);if(k3){LQ2=1;dm(laFit(M.s0,k3,0,len[0],w[0]),M4.mul(Mh2,mjS),ao);LQ2=0;}if(k1)dm(laFit(M.s1,k1,1,len[1],w[1]),Mk,ao);if(k2)dm(laFit(M.s2,k2,2,len[2],w[2]),Mt,ao);}
    const Mf0=M4.mul(Ma,M4.mul(M4.tr(len[2],0,0),M4.rz(-(A0+A1+A2)))),Mf=tw?M4.mul(Mf0,M4.ry(tw)):Mf0;let Ms=Mf;{const ts=lzTs(G,q),fk=u<duty||amp<.3?-1:(u-duty)/(1-duty),fm=!M.footC||fk<0||fk>.9?M.foot:(fk<.14||fk>.72)?M.footH:M.footC;if(ts!==1){const S=M4.id();S[0]=S[5]=S[10]=ts;Ms=M4.mul(Mf,S);}dm(fm,Ms,po);} // 足先の大きさ・ネコと恐竜の指の開き（着く前に開き、上げると閉じる）
    if(wheel)drawMesh(M.wheel,M4.mul(Ms,M4.rx(s*LEGST.wr)));
    if(M.nl){const kh=kz('hip'),l1=Mh1?len[0]/(2*Math.cos(((mjA+lift*20)*D)/2)):0;for(const e of[-s,s])lgRam(M,lqP('hip',lgPt(base,[0,.9*f*kh,e*.24*f*kh])),lqP('thigh',lgPt(Mh1||Mh,[(Mh1?l1:len[0])*.6,w[0]*.62*kz('thigh'),e*w[0]*.25*kz('thigh')])));lgRam(M,lqP(Mh2?'thigh2':'thigh',lgPt(Mh2||Mh,[(Mh2?l1:len[0])*.45,-w[0]*.58*kz(Mh2?'thigh2':'thigh'),0])),lqP('shin',lgPt(Mk,[len[1]*.42,-w[1]*.55*kz('shin'),0])));}
    else{lgRam(M,lqP('hip',lgPt(My,[0,.9*f*kz('hip'),0])),lqP('thigh',Mh1?lgPt(Mh1,[len[0]*.35,w[0]*.62*kz('thigh'),0]):lgPt(Mh,[len[0]*.7,w[0]*.62*kz('thigh'),0])));
    lgRam(M,lqP(Mh2?'thigh2':'thigh',Mh2?lgPt(Mh2,[len[0]*.3,w[0]*.55*kz('thigh2'),0]):lgPt(Mh,[len[0]*.55,w[0]*.55*kz('thigh'),0])),lqP('shin',lgPt(Mk,[len[1]*.45,w[1]*.5*kz('shin'),0])));}
  }}
/* ==== GEAR-START：足回りの装甲 3分類×8種類（形は voxel-tools/sculta-work の home_gear.py、書き出しは gear_export.py） ==== */
const GEARC={"TC":{"plate":["5a5c3c.4c4e33.6a6c48.2a2c28.5a5b3d.545639.262624.d8d0b0.8a8c86|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,0,0,60,1000,1000,2;B60,0,0,80,70,1000,3;B60,930,0,75,1000,1000,4;B60,0,985,90,1000,1000,5;B75,940,68,95,990,98,6;B75,940,235,95,990,265,6;B75,940,402,95,990,432,6;B75,940,568,95,990,598,6;B75,940,735,95,990,765,6;B75,940,902,95,990,932,6;B80,10,68,100,60,98,6;B80,10,235,100,60,265,6;B80,10,402,100,60,432,6;B80,10,568,100,60,598,6;B80,10,735,100,60,765,6;B80,10,902,100,60,932,6;B90,225,970,105,275,1000,6;B90,475,970,105,525,1000,6;B90,725,970,105,775,1000,6;B60,450,300,70,600,550,7;B80,860,480,120,900,520,8;B80,860,480,100,930,520,8","5a5c3c.4c4e33.6a6c48.2a2c28.262624|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;Q5,0,0,550,0,1000,550,1000,1000,0,1000,0,60,2;Q6,0,0,550,0,1000,550,1000,600,550,60,0,60,60,80,3;B60,880,130,80,930,170,4;B60,880,330,80,930,370,4;B60,880,530,80,930,570,4;B60,880,730,80,930,770,4"],"hinged":["5a5c3c.4c4e33.646644.505136.262624.8a8c86.6d6f4a.57583b.46484a.2a2c28|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,120,20,50,940,490,2;B50,120,20,65,200,490,3;B50,280,50,65,320,90,4;B50,280,420,65,320,460,4;B50,530,50,65,570,90,4;B50,530,420,65,570,460,4;B50,780,50,65,820,90,4;B50,780,420,65,820,460,4;B50,500,175,80,560,335,5;B0,120,510,50,940,980,6;B50,120,510,65,200,980,7;B50,280,540,65,320,580,4;B50,280,910,65,320,950,4;B50,530,540,65,570,580,4;B50,530,910,65,570,950,4;B50,780,540,65,820,580,4;B50,780,910,65,820,950,4;B50,500,665,80,560,825,5;C40,0,40,1000,970,35,8,8;B0,900,60,70,1000,140,9;B0,900,360,70,1000,440,9;B0,900,560,70,1000,640,9;B0,900,860,70,1000,940,9","5a5c3c.4c4e33.6a6c48.46484a|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;Q5,0,150,500,150,950,700,950,950,0,950,0,50,2;C40,0,40,950,970,30,8,3"],"ribbed":["5a5c3c.4c4e33.5f6140.72744d.7d7f54.2a2c28.262624|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,0,0,50,1000,1000,2;B50,40,20,100,960,90,3;B100,40,35,110,960,75,4;B50,40,145,100,960,215,3;B100,40,160,110,960,200,4;B50,40,270,100,960,340,3;B100,40,285,110,960,325,4;B50,40,395,100,960,465,3;B100,40,410,110,960,450,4;B50,40,520,100,960,590,3;B100,40,535,110,960,575,4;B50,40,645,100,960,715,3;B100,40,660,110,960,700,4;B50,40,770,100,960,840,3;B100,40,785,110,960,825,4;B50,40,895,100,960,965,3;B100,40,910,110,960,950,4;B50,0,0,130,50,1000,5;B50,950,0,130,1000,1000,5;B130,5,50,150,45,74,6;B130,5,176,150,45,200,6;B130,5,300,150,45,324,6;B130,5,426,150,45,450,6;B130,5,550,150,45,574,6;B130,5,676,150,45,700,6;B130,5,800,150,45,824,6;B130,5,926,150,45,950,6;B130,955,50,150,995,74,6;B130,955,176,150,995,200,6;B130,955,300,150,995,324,6;B130,955,426,150,995,450,6;B130,955,550,150,995,574,6;B130,955,676,150,995,700,6;B130,955,800,150,995,824,6;B130,955,926,150,995,950,6","5a5c3c.4c4e33.6a6c48.74764f|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;Q5,0,0,600,0,1000,500,1000,1000,0,1000,0,50,2;B50,50,150,90,950,210,3;B50,50,350,90,950,410,3;B50,50,550,90,950,610,3"],"spaced":["5a5c3c.4c4e33.6a6c48.46484a.6f714b.5a5b3d.262624|B-1000,1000,0,300,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,100,0,40,1000,1000,2;B40,170,20,280,230,80,3;B40,820,20,280,880,80,3;B40,170,470,280,230,530,3;B40,820,470,280,880,530,3;B40,170,920,280,230,980,3;B40,820,920,280,880,980,3;B260,120,0,300,170,1000,4;B260,250,0,300,300,1000,4;B260,380,0,300,430,1000,4;B260,510,0,300,560,1000,4;B260,640,0,300,690,1000,4;B260,770,0,300,820,1000,4;B260,900,0,300,950,1000,4;B240,100,0,320,980,40,5;B240,100,500,320,980,540,5;B320,180,10,340,220,50,6;B320,830,10,340,870,50,6;B320,180,510,340,220,550,6;B320,830,510,340,870,550,6","5a5c3c.4c4e33.6a6c48.46484a|B-1000,1000,0,300,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;Q5,0,100,500,100,900,600,900,1000,0,1000,0,40,2;B40,120,50,300,160,100,3;B40,120,250,300,160,300,3;B40,120,450,300,160,500,3;B40,120,650,300,160,700,3"],"rubber":["5a5c3c.4c4e33.6a6c48.2a2c28.262624.33312c.46484a.8a8c86.1c1b18.24221f|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,720,0,80,1000,1000,2;B80,720,0,100,760,1000,3;B80,835,68,100,885,98,4;B80,835,235,100,885,265,4;B80,835,402,100,885,432,4;B80,835,568,100,885,598,4;B80,835,735,100,885,765,4;B80,835,902,100,885,932,4;B0,80,10,30,740,245,5;B30,660,20,50,710,230,6;B50,670,38,60,700,62,7;B50,670,188,60,700,212,7;B0,80,10,35,140,245,8;B0,80,260,30,740,495,9;B30,660,270,50,710,480,6;B50,670,288,60,700,312,7;B50,670,438,60,700,462,7;B0,80,260,35,140,495,8;B0,80,510,30,740,745,5;B30,660,520,50,710,730,6;B50,670,538,60,700,562,7;B50,670,688,60,700,712,7;B0,80,510,35,140,745,8;B0,80,760,30,740,995,9;B30,660,770,50,710,980,6;B50,670,788,60,700,812,7;B50,670,938,60,700,962,7;B0,80,760,35,140,995,8","5a5c3c.4c4e33.6a6c48.24221f|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,750,0,80,1000,900,2;B0,200,10,30,750,280,3;B0,320,310,30,750,580,3;B0,440,610,30,750,880,3"],"boxes":["5a5c3c.4c4e33.5f6140.46484a.6a6c48.74764f.8a8c86.545639.2a2c28.7a7c56.86885e.616344|B-1000,1000,0,340,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,0,0,50,1000,1000,2;B50,300,0,340,340,1000,3;B50,340,30,320,920,470,4;B320,380,60,335,880,440,5;B335,600,200,360,660,300,6;B60,920,80,300,950,420,7;B335,400,75,350,860,105,8;B335,400,395,350,860,425,8;B50,340,530,320,920,970,9;B320,380,560,335,880,940,10;B335,600,700,360,660,800,6;B60,920,580,300,950,920,11;B335,400,575,350,860,605,8;B335,400,895,350,860,925,8;B50,0,0,80,60,1000,8;M50,50,100,330,300,100,30,3;M50,50,500,330,300,500,30,3;M50,50,900,330,300,900,30,3","5a5c3c.4c4e33.6a6c48|B-1000,1000,0,340,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;Q5,0,200,500,200,850,600,850,1000,0,1000,0,50,2"],"era":["5a5c3c.4c4e33.636543.6c6f49.262624.d0a02a.686a47.72744e.6e704a.797b51|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;B0,0,0,50,1000,1000,0;B50,60,20,140,330,320,2;B140,90,50,155,300,290,3;B155,98,58,165,122,82,4;B155,98,258,165,122,282,4;B155,268,58,165,292,82,4;B155,268,258,165,292,282,4;B155,180,130,160,220,210,5;B50,60,350,140,330,650,6;B140,90,380,155,300,620,7;B155,98,388,165,122,412,4;B155,98,588,165,122,612,4;B155,268,388,165,292,412,4;B155,268,588,165,292,612,4;B155,180,460,160,220,540,5;B50,60,680,140,330,980,8;B140,90,710,155,300,950,9;B155,98,718,165,122,742,4;B155,98,918,165,122,942,4;B155,268,718,165,292,742,4;B155,268,918,165,292,942,4;B155,180,790,160,220,870,5;B50,370,20,140,640,320,6;B140,400,50,155,610,290,7;B155,408,58,165,432,82,4;B155,408,258,165,432,282,4;B155,578,58,165,602,82,4;B155,578,258,165,602,282,4;B155,490,130,160,530,210,5;B50,370,350,140,640,650,8;B140,400,380,155,610,620,9;B155,408,388,165,432,412,4;B155,408,588,165,432,612,4;B155,578,388,165,602,412,4;B155,578,588,165,602,612,4;B155,490,460,160,530,540,5;B50,370,680,140,640,980,2;B140,400,710,155,610,950,3;B155,408,718,165,432,742,4;B155,408,918,165,432,942,4;B155,578,718,165,602,742,4;B155,578,918,165,602,942,4;B155,490,790,160,530,870,5;B50,680,20,140,950,320,8;B140,710,50,155,920,290,9;B155,718,58,165,742,82,4;B155,718,258,165,742,282,4;B155,888,58,165,912,82,4;B155,888,258,165,912,282,4;B155,800,130,160,840,210,5;B50,680,350,140,950,650,2;B140,710,380,155,920,620,3;B155,718,388,165,742,412,4;B155,718,588,165,742,612,4;B155,888,388,165,912,412,4;B155,888,588,165,912,612,4;B155,800,460,160,840,540,5;B50,680,680,140,950,980,6;B140,710,710,155,920,950,7;B155,718,718,165,742,742,4;B155,718,918,165,742,942,4;B155,888,718,165,912,742,4;B155,888,918,165,912,942,4;B155,800,790,160,840,870,5","5a5c3c.4c4e33.6a6c48.6f714b|B-1000,1000,0,60,1050,1000,0;B-1000,1050,0,-960,1090,1000,1;Q5,0,0,550,0,1000,500,1000,1000,0,1000,0,50,2;B50,600,100,120,700,500,3;B50,720,100,120,820,500,3;B50,840,100,120,940,500,3"],"heavy":["5a5c3c.4c4e33.5f6140.626442.656745.686a47.6c6e49.6f714b.2a2c28.4f5136.262624.8a8c86.d0a02a|B-1000,1000,0,220,1080,1000,0;B-1000,1080,0,-960,1120,1000,1;B0,0,0,103,172,1000,2;B0,167,0,127,338,1000,3;B0,333,0,150,505,1000,4;B0,500,0,173,672,1000,5;B0,667,0,197,838,1000,6;B0,833,0,220,1005,1000,7;B0,0,0,250,50,1000,8;B0,0,0,240,1000,30,9;B0,0,970,240,1000,1000,9;B220,920,82,240,980,118,10;B220,920,282,240,980,318,10;B220,920,482,240,980,518,10;B220,920,682,240,980,718,10;B220,920,882,240,980,918,10;B120,70,82,140,130,118,10;B120,70,282,140,130,318,10;B120,70,482,140,130,518,10;B120,70,682,140,130,718,10;B120,70,882,140,130,918,10;B220,850,260,270,900,340,11;B250,900,260,270,980,340,11;B220,850,660,270,900,740,11;B250,900,660,270,980,740,11;B210,500,420,225,620,580,12","5a5c3c.4c4e33.6a6c48.5a5b3d|B-1000,1000,0,220,1080,1000,0;B-1000,1080,0,-960,1120,1000,1;Q5,0,0,450,0,1000,650,1000,1080,0,1080,0,100,2;Q4,450,0,1000,650,1000,750,450,100,100,220,3"]},"FA":{"facet":"636543.262624.686a47.545639.46484a.2a2c28.d8d0b0|Q4,-1059,474,-655,957,-615,900,-995,445,-60,1060,0;B75,725,-923,125,775,-873,1;B475,725,-923,525,775,-873,1;B875,725,-923,925,775,-873,1;Q4,-655,957,0,1160,0,1090,-615,900,-60,1060,2;B75,1093,-371,125,1143,-321,1;B475,1093,-371,525,1143,-321,1;B875,1093,-371,925,1143,-321,1;Q4,0,1160,655,957,615,900,0,1090,-60,1060,0;B75,1093,321,125,1143,371,1;B475,1093,321,525,1143,371,1;B875,1093,321,925,1143,371,1;Q4,655,957,1059,474,995,445,615,900,-60,1060,2;B75,725,873,125,775,923,1;B475,725,873,525,775,923,1;B875,725,873,925,775,923,1;Q10,-1059,474,-655,957,0,1160,655,957,1059,474,867,388,536,784,0,950,-536,784,-867,388,1040,1080,3;B-350,634,-912,20,734,-812,4;B-350,594,-952,-300,774,-772,5;B-350,1050,-50,20,1150,50,4;B-350,1010,-90,-300,1190,90,5;B-350,634,812,20,734,912,4;B-350,594,772,-300,774,952,5;B300,980,600,700,1020,750,6","round":"6a6c48.56583b.262624.24221f.46484a.d8d0b0.2a2c28|Q4,-1112,250,-1047,451,-992,427,-1054,237,-50,1050,0;Q4,-1047,451,-946,636,-896,603,-992,427,-50,1050,0;Q4,-946,636,-812,800,-769,758,-896,603,-50,1050,0;Q4,-812,800,-650,936,-616,887,-769,758,-50,1050,0;Q4,-650,936,-466,1040,-442,986,-616,887,-50,1050,0;Q4,-466,1040,-266,1108,-252,1050,-442,986,-50,1050,0;Q4,-266,1108,-57,1139,-54,1079,-252,1050,-50,1050,0;Q4,-57,1139,154,1130,146,1070,-54,1079,-50,1050,0;Q4,154,1130,360,1082,341,1025,146,1070,-50,1050,0;Q4,360,1082,554,997,525,944,341,1025,-50,1050,0;Q4,554,997,728,877,690,831,525,944,-50,1050,0;Q4,728,877,878,728,831,689,690,831,-50,1050,0;Q4,878,728,997,553,944,524,831,689,-50,1050,0;Q4,997,553,1082,359,1025,341,944,524,-50,1050,0;Q4,-1142,256,-1075,463,-992,427,-1054,237,1030,1080,1;Q4,-1075,463,-971,653,-896,603,-992,427,1030,1080,1;Q4,-971,653,-833,821,-769,758,-896,603,1030,1080,1;Q4,-833,821,-668,961,-616,887,-769,758,1030,1080,1;Q4,-668,961,-479,1068,-442,986,-616,887,1030,1080,1;Q4,-479,1068,-273,1138,-252,1050,-442,986,1030,1080,1;Q4,-273,1138,-58,1169,-54,1079,-252,1050,1030,1080,1;Q4,-58,1169,158,1159,146,1070,-54,1079,1030,1080,1;Q4,158,1159,370,1110,341,1025,146,1070,1030,1080,1;Q4,370,1110,568,1023,525,944,341,1025,1030,1080,1;Q4,568,1023,747,900,690,831,525,944,1030,1080,1;Q4,747,900,901,747,831,689,690,831,1030,1080,1;Q4,901,747,1023,568,944,524,831,689,1030,1080,1;Q4,1023,568,1110,369,1025,341,944,524,1030,1080,1;Q4,-1142,256,-1075,463,-992,427,-1054,237,-80,-30,1;Q4,-1075,463,-971,653,-896,603,-992,427,-80,-30,1;Q4,-971,653,-833,821,-769,758,-896,603,-80,-30,1;Q4,-833,821,-668,961,-616,887,-769,758,-80,-30,1;Q4,-668,961,-479,1068,-442,986,-616,887,-80,-30,1;Q4,-479,1068,-273,1138,-252,1050,-442,986,-80,-30,1;Q4,-273,1138,-58,1169,-54,1079,-252,1050,-80,-30,1;Q4,-58,1169,158,1159,146,1070,-54,1079,-80,-30,1;Q4,158,1159,370,1110,341,1025,146,1070,-80,-30,1;Q4,370,1110,568,1023,525,944,341,1025,-80,-30,1;Q4,568,1023,747,900,690,831,525,944,-80,-30,1;Q4,747,900,901,747,831,689,690,831,-80,-30,1;Q4,901,747,1023,568,944,524,831,689,-80,-30,1;Q4,1023,568,1110,369,1025,341,944,524,-80,-30,1;B1040,428,-1085,1080,488,-1025,2;B1040,700,-919,1080,760,-859,2;B1040,916,-685,1080,976,-625,2;B1040,1059,-400,1080,1119,-340,2;B1040,1119,-87,1080,1179,-27,2;B1040,1090,230,1080,1150,290,2;B1040,976,527,1080,1036,587,2;B1040,785,781,1080,845,841,2;B1040,531,974,1080,591,1034,2;B0,-509,-1113,1000,261,-1053,3;B0,191,-1133,1000,261,-1043,4;B350,-259,-1123,650,-109,-1113,5;B-350,634,-912,20,734,-812,4;B-350,594,-952,-300,774,-772,6;B-350,1050,-50,20,1150,50,4;B-350,1010,-90,-300,1190,90,6;B-350,634,812,20,734,912,4;B-350,594,772,-300,774,952,6","boxy":"6a6c48.5a5b3d.262624.7a7c56.676949.8a8c86.2a2c28.c8a040.46484a|B-50,1080,-1150,1050,1160,1150,0;B-50,400,1100,1050,1160,1180,0;B-50,400,-1180,1050,1160,-1100,0;B1000,750,-1180,1080,1160,1180,1;B1080,950,-1025,1100,1000,-975,2;B1080,950,-525,1100,1000,-475,2;B1080,950,-25,1100,1000,25,2;B1080,950,475,1100,1000,525,2;B1080,950,975,1100,1000,1025,2;B100,1160,-600,900,1500,400,3;B80,1500,-620,920,1540,420,4;B900,1300,-150,940,1380,-50,5;B900,1200,-520,930,1460,-480,6;B900,1200,280,930,1460,320,6;B200,1160,600,450,1300,900,7;B-350,646,-927,20,746,-827,8;B-350,606,-967,-300,786,-787,6;B-350,1070,-50,20,1170,50,8;B-350,1030,-90,-300,1210,90,6;B-350,646,827,20,746,927,8;B-350,606,787,-300,786,967,6","cage":"46484a.6a6c48.2a2c28.ffd890|Q4,-1081,420,-976,627,-926,594,-1025,399,-30,30,0;Q4,-976,627,-832,808,-789,766,-926,594,-30,30,0;Q4,-832,808,-655,957,-621,908,-789,766,-30,30,0;Q4,-655,957,-452,1068,-428,1013,-621,908,-30,30,0;Q4,-452,1068,-230,1137,-219,1078,-428,1013,-30,30,0;Q4,-230,1137,0,1160,0,1100,-219,1078,-30,30,0;Q4,0,1160,230,1137,219,1078,0,1100,-30,30,0;Q4,230,1137,452,1068,428,1013,219,1078,-30,30,0;Q4,452,1068,655,957,621,908,428,1013,-30,30,0;Q4,655,957,832,808,789,766,621,908,-30,30,0;Q4,832,808,976,627,926,594,789,766,-30,30,0;Q4,976,627,1081,420,1025,399,926,594,-30,30,0;Q4,-1081,420,-976,627,-926,594,-1025,399,300,360,0;Q4,-976,627,-832,808,-789,766,-926,594,300,360,0;Q4,-832,808,-655,957,-621,908,-789,766,300,360,0;Q4,-655,957,-452,1068,-428,1013,-621,908,300,360,0;Q4,-452,1068,-230,1137,-219,1078,-428,1013,300,360,0;Q4,-230,1137,0,1160,0,1100,-219,1078,300,360,0;Q4,0,1160,230,1137,219,1078,0,1100,300,360,0;Q4,230,1137,452,1068,428,1013,219,1078,300,360,0;Q4,452,1068,655,957,621,908,428,1013,300,360,0;Q4,655,957,832,808,789,766,621,908,300,360,0;Q4,832,808,976,627,926,594,789,766,300,360,0;Q4,976,627,1081,420,1025,399,926,594,300,360,0;Q4,-1081,420,-976,627,-926,594,-1025,399,630,690,0;Q4,-976,627,-832,808,-789,766,-926,594,630,690,0;Q4,-832,808,-655,957,-621,908,-789,766,630,690,0;Q4,-655,957,-452,1068,-428,1013,-621,908,630,690,0;Q4,-452,1068,-230,1137,-219,1078,-428,1013,630,690,0;Q4,-230,1137,0,1160,0,1100,-219,1078,630,690,0;Q4,0,1160,230,1137,219,1078,0,1100,630,690,0;Q4,230,1137,452,1068,428,1013,219,1078,630,690,0;Q4,452,1068,655,957,621,908,428,1013,630,690,0;Q4,655,957,832,808,789,766,621,908,630,690,0;Q4,832,808,976,627,926,594,789,766,630,690,0;Q4,976,627,1081,420,1025,399,926,594,630,690,0;Q4,-1081,420,-976,627,-926,594,-1025,399,970,1030,0;Q4,-976,627,-832,808,-789,766,-926,594,970,1030,0;Q4,-832,808,-655,957,-621,908,-789,766,970,1030,0;Q4,-655,957,-452,1068,-428,1013,-621,908,970,1030,0;Q4,-452,1068,-230,1137,-219,1078,-428,1013,970,1030,0;Q4,-230,1137,0,1160,0,1100,-219,1078,970,1030,0;Q4,0,1160,230,1137,219,1078,0,1100,970,1030,0;Q4,230,1137,452,1068,428,1013,219,1078,970,1030,0;Q4,452,1068,655,957,621,908,428,1013,970,1030,0;Q4,655,957,832,808,789,766,621,908,970,1030,0;Q4,832,808,976,627,926,594,789,766,970,1030,0;Q4,976,627,1081,420,1025,399,926,594,970,1030,0;C-50,-1031,1050,-1031,462,25,6,1;C-50,-858,1050,-858,735,25,6,1;C-50,-615,1050,-615,948,25,6,1;C-50,-320,1050,-320,1084,25,6,1;C-50,0,1050,0,1130,25,6,1;C-50,320,1050,320,1084,25,6,1;C-50,615,1050,615,948,25,6,1;C-50,858,1050,858,735,25,6,1;C-50,1031,1050,1031,462,25,6,1;Q4,-1044,347,-1009,438,-954,414,-987,328,-80,1080,1;Q4,-950,555,-897,637,-848,602,-898,525,-80,1080,1;Q4,-814,740,-746,809,-705,764,-770,699,-80,1080,1;Q4,-644,892,-562,945,-532,894,-609,843,-80,1080,1;Q4,-445,1006,-355,1041,-335,984,-421,951,-80,1080,1;Q4,-228,1076,-132,1092,-125,1033,-215,1018,-80,1080,1;Q4,0,1100,97,1096,92,1036,0,1040,-80,1080,1;Q4,228,1076,322,1052,304,995,215,1018,-80,1080,1;Q4,445,1006,532,963,503,910,421,951,-80,1080,1;Q4,644,892,720,832,681,786,609,843,-80,1080,1;Q4,814,740,876,665,828,629,770,699,-80,1080,1;Q4,950,555,995,469,941,444,898,525,-80,1080,1;B-350,634,-912,20,734,-812,0;B-350,594,-952,-300,774,-772,2;B-350,1050,-50,20,1150,50,0;B-350,1010,-90,-300,1190,90,2;B-350,634,812,20,734,912,0;B-350,594,772,-300,774,952,2;B400,1170,-100,600,1220,100,3,1,30","skirt":"6a6c48.636543.545639.262624.74764f.d8d0b0.46484a.2a2c28|Q4,-1101,366,-1001,586,-932,545,-1025,341,-50,1120,0;Q4,-1001,586,-859,780,-799,726,-932,545,-50,1120,0;Q4,-859,780,-679,941,-632,876,-799,726,-50,1120,0;Q4,-679,941,-469,1061,-437,988,-632,876,-50,1120,0;Q4,-469,1061,-240,1135,-223,1057,-437,988,-50,1120,0;Q4,-240,1135,0,1160,0,1080,-223,1057,-50,1120,0;Q4,0,1160,240,1135,223,1057,0,1080,-50,1120,0;Q4,240,1135,469,1061,437,988,223,1057,-50,1120,0;Q4,469,1061,679,941,632,876,437,988,-50,1120,0;Q4,679,941,859,780,799,726,632,876,-50,1120,0;Q4,859,780,1001,586,932,545,799,726,-50,1120,0;Q4,1001,586,1101,366,1025,341,932,545,-50,1120,0;Q26,-1101,366,-1001,586,-859,780,-679,941,-469,1061,-240,1135,0,1160,240,1135,469,1061,679,941,859,780,1001,586,1101,366,332,110,302,177,259,235,205,284,142,320,72,342,0,350,-72,342,-142,320,-205,284,-259,235,-302,177,-332,110,1120,1200,1;Q26,-385,107,-353,187,-305,259,-242,318,-168,363,-86,391,0,400,86,391,168,363,242,318,305,259,353,187,385,107,289,80,265,141,229,194,182,239,126,272,64,293,0,300,-64,293,-126,272,-182,239,-229,194,-265,141,-289,80,1200,1240,2;B1200,488,-1000,1240,548,-940,3;B1200,704,-849,1240,764,-789,3;B1200,878,-651,1240,938,-591,3;B1200,999,-418,1240,1059,-358,3;B1200,1062,-162,1240,1122,-102,3;B1200,1062,102,1240,1122,162,3;B1200,999,358,1240,1059,418,3;B1200,878,591,1240,938,651,3;B1200,704,789,1240,764,849,3;B1200,488,940,1240,548,1000,3;B1200,443,-618,1230,603,-458,4;B1200,643,-280,1230,803,-120,4;B1200,643,120,1230,803,280,4;B1200,443,458,1230,603,618,4;B1200,500,-120,1250,620,120,5;B-350,634,-912,20,734,-812,6;B-350,594,-952,-300,774,-772,7;B-350,1050,-50,20,1150,50,6;B-350,1010,-90,-300,1190,90,7;B-350,634,812,20,734,912,6;B-350,594,772,-300,774,952,7","rally":"6a6c48.72744d.2a2c28.ffd890.1a1a18.46484a|Q4,-998,508,-889,681,-841,645,-945,481,50,950,0;Q4,-889,681,-750,832,-710,788,-841,645,50,950,0;Q4,-750,832,-585,955,-554,904,-710,788,50,950,0;Q4,-585,955,-402,1046,-380,990,-554,904,50,950,0;Q4,-402,1046,-204,1101,-193,1042,-380,990,50,950,0;Q4,-204,1101,0,1120,0,1060,-193,1042,50,950,0;Q4,0,1120,204,1101,193,1042,0,1060,50,950,0;Q4,204,1101,402,1046,380,990,193,1042,50,950,0;Q4,402,1046,585,955,554,904,380,990,50,950,0;Q4,585,955,750,832,710,788,554,904,50,950,0;Q4,750,832,889,681,841,645,710,788,50,950,0;Q4,889,681,998,508,945,481,841,645,50,950,0;Q4,-1077,482,-966,678,-851,598,-949,425,950,1150,1;Q4,-966,678,-819,850,-721,749,-851,598,950,1150,1;Q4,-819,850,-642,990,-566,873,-721,749,950,1150,1;Q4,-642,990,-441,1094,-389,965,-566,873,950,1150,1;Q4,-441,1094,-225,1158,-198,1021,-389,965,950,1150,1;Q4,-225,1158,0,1180,0,1040,-198,1021,950,1150,1;Q4,0,1180,225,1158,198,1021,0,1040,950,1150,1;Q4,225,1158,441,1094,389,965,198,1021,950,1150,1;Q4,441,1094,642,990,566,873,389,965,950,1150,1;Q4,642,990,819,850,721,749,566,873,950,1150,1;Q4,819,850,966,678,851,598,721,749,950,1150,1;Q4,966,678,1077,482,949,425,851,598,950,1150,1;Q4,-1077,482,-966,678,-851,598,-949,425,-150,50,1;Q4,-966,678,-819,850,-721,749,-851,598,-150,50,1;Q4,-819,850,-642,990,-566,873,-721,749,-150,50,1;Q4,-642,990,-441,1094,-389,965,-566,873,-150,50,1;Q4,-441,1094,-225,1158,-198,1021,-389,965,-150,50,1;Q4,-225,1158,0,1180,0,1040,-198,1021,-150,50,1;Q4,0,1180,225,1158,198,1021,0,1040,-150,50,1;Q4,225,1158,441,1094,389,965,198,1021,-150,50,1;Q4,441,1094,642,990,566,873,389,965,-150,50,1;Q4,642,990,819,850,721,749,566,873,-150,50,1;Q4,819,850,966,678,851,598,721,749,-150,50,1;Q4,966,678,1077,482,949,425,851,598,-150,50,1;B150,818,758,850,978,898,2;B210,828,898,390,968,918,3,1,40;B610,828,898,790,968,918,3,1,40;B150,1021,462,850,1181,602,2;B210,1031,602,390,1171,622,3,1,40;B610,1031,602,790,1171,622,3,1,40;B200,1170,-750,800,1200,-300,4;B-350,621,-896,20,721,-796,5;B-350,581,-936,-300,761,-756,2;B-350,1030,-50,20,1130,50,5;B-350,990,-90,-300,1170,90,2;B-350,621,796,20,721,896,5;B-350,581,756,-300,761,936,2","step":"616342.262624.676946.6e704a.46484a.2a2c28.d0a02a|Q4,-1063,353,-942,605,-884,567,-996,331,-50,1050,0;Q4,-942,605,-763,819,-716,768,-884,567,-50,1050,0;Q4,-763,819,-537,983,-503,921,-716,768,-50,1050,0;Q4,-537,983,-277,1085,-260,1017,-503,921,-50,1050,0;Q4,-277,1085,0,1120,0,1050,-260,1017,-50,1050,0;Q4,0,1120,277,1085,260,1017,0,1050,-50,1050,0;Q4,277,1085,537,983,503,921,260,1017,-50,1050,0;Q4,537,983,763,819,716,768,503,921,-50,1050,0;Q4,763,819,942,605,884,567,716,768,-50,1050,0;Q4,942,605,1063,353,996,331,884,567,-50,1050,0;B1030,530,-988,1070,590,-928,1;B1030,870,-679,1070,930,-619,1;B1030,1056,-260,1070,1116,-200,1;B1030,1056,200,1070,1116,260,1;B1030,870,619,1070,930,679,1;B1030,530,928,1070,590,988,1;Q4,-940,746,-787,906,-741,853,-885,702,30,970,2;Q4,-787,906,-607,1035,-571,975,-741,853,30,970,2;Q4,-607,1035,-406,1129,-382,1063,-571,975,30,970,2;Q4,-406,1129,-191,1185,-180,1116,-382,1063,30,970,2;Q4,-191,1185,30,1200,28,1130,-180,1116,30,970,2;Q4,30,1200,250,1174,236,1105,28,1130,30,970,2;Q4,250,1174,462,1108,435,1043,236,1105,30,970,2;Q4,462,1108,658,1004,619,945,435,1043,30,970,2;Q4,658,1004,831,866,783,815,619,945,30,970,2;Q4,831,866,976,698,919,657,783,815,30,970,2;B950,844,-838,990,904,-778,1;B950,1048,-534,990,1108,-474,1;B950,1150,-183,990,1210,-123,1;B950,1141,182,990,1201,242,1;B950,1021,527,990,1081,587,1;B950,803,820,990,863,880,1;Q4,-614,1123,-493,1181,-466,1117,-580,1062,110,890,3;Q4,-493,1181,-366,1227,-346,1159,-466,1117,110,890,3;Q4,-366,1227,-235,1258,-223,1189,-346,1159,110,890,3;Q4,-235,1258,-102,1276,-97,1206,-223,1189,110,890,3;Q4,-102,1276,32,1280,30,1210,-97,1206,110,890,3;Q4,32,1280,166,1269,157,1200,30,1210,110,890,3;Q4,166,1269,298,1245,282,1177,157,1200,110,890,3;Q4,298,1245,427,1207,404,1141,282,1177,110,890,3;Q4,427,1207,551,1155,521,1092,404,1141,110,890,3;Q4,551,1155,669,1091,632,1032,521,1092,110,890,3;B870,1133,-539,910,1193,-479,1;B870,1204,-329,910,1264,-269,1;B870,1238,-109,910,1298,-49,1;B870,1232,113,910,1292,173,1;B870,1188,330,910,1248,390,1;B870,1107,537,910,1167,597,1;B-350,634,-912,20,734,-812,4;B-350,594,-952,-300,774,-772,5;B-350,1050,-50,20,1150,50,4;B-350,1010,-90,-300,1190,90,5;B-350,634,812,20,734,912,4;B-350,594,772,-300,774,952,5;B450,1280,-400,550,1360,400,6","era":"5a5c3c.636543.d0a02a.686a47.6e704a.46484a.2a2c28|Q4,-1044,406,-917,642,-868,608,-988,384,-50,1050,0;Q4,-917,642,-739,842,-699,797,-868,608,-50,1050,0;Q4,-739,842,-517,993,-489,940,-699,797,-50,1050,0;Q4,-517,993,-266,1088,-252,1030,-489,940,-50,1050,0;Q4,-266,1088,0,1120,0,1060,-252,1030,-50,1050,0;Q4,0,1120,266,1088,252,1030,0,1060,-50,1050,0;Q4,266,1088,517,993,489,940,252,1030,-50,1050,0;Q4,517,993,739,842,699,797,489,940,-50,1050,0;Q4,739,842,917,642,868,608,699,797,-50,1050,0;Q4,917,642,1044,406,988,384,868,608,-50,1050,0;Q4,-1105,562,-872,882,-788,796,-998,508,20,460,1;B200,714,-1025,260,754,-985,2;Q4,-1105,562,-872,882,-788,796,-998,508,540,980,3;B720,714,-1025,780,754,-985,2;Q4,-827,924,-494,1137,-446,1027,-747,835,20,460,3;B200,1028,-692,260,1068,-652,2;Q4,-827,924,-494,1137,-446,1027,-747,835,540,980,4;B720,1028,-692,780,1068,-652,2;Q4,-437,1161,-50,1239,-45,1119,-395,1048,20,460,4;B200,1200,-267,260,1240,-227,2;Q4,-437,1161,-50,1239,-45,1119,-395,1048,540,980,1;B720,1200,-267,780,1240,-227,2;Q4,12,1240,402,1173,363,1060,11,1120,20,460,1;B200,1207,191,260,1247,231,2;Q4,12,1240,402,1173,363,1060,11,1120,540,980,3;B720,1207,191,780,1247,231,2;Q4,460,1152,799,948,722,857,415,1040,20,460,3;B200,1048,620,260,1088,660,2;Q4,460,1152,799,948,722,857,415,1040,540,980,4;B720,1048,620,780,1088,660,2;Q4,845,907,1088,595,982,538,763,819,20,460,4;B200,744,963,260,784,1003,2;Q4,845,907,1088,595,982,538,763,819,540,980,1;B720,744,963,780,784,1003,2;B-350,621,-896,20,721,-796,5;B-350,581,-936,-300,761,-756,6;B-350,1030,-50,20,1130,50,5;B-350,990,-90,-300,1170,90,6;B-350,621,796,20,721,896,5;B-350,581,756,-300,761,936,6"},"LA":{"lamellar":"616342.4d4f34.262624.666845.515337.6c6e49.56583a|B40,740,-620,233,860,620,0;B203,740,-640,233,900,640,1;B40,100,-740,233,860,-660,0;B203,100,-760,233,860,-640,1;B80,600,-770,110,660,-740,2;B40,100,660,233,860,740,0;B203,100,640,233,860,760,1;B80,600,740,110,660,770,2;B80,860,-40,110,890,40,2;B193,744,-620,387,864,620,3;B357,740,-640,387,900,640,4;B193,100,-740,387,860,-660,3;B357,100,-760,387,860,-640,4;B233,600,-770,263,660,-740,2;B193,100,660,387,860,740,3;B357,100,640,387,860,760,4;B233,600,740,263,660,770,2;B233,860,-40,263,890,40,2;B347,748,-620,540,868,620,5;B510,740,-640,540,900,640,6;B347,100,-740,540,860,-660,5;B510,100,-760,540,860,-640,6;B387,600,-770,417,660,-740,2;B347,100,660,540,860,740,5;B510,100,640,540,860,760,6;B387,600,740,417,660,770,2;B387,860,-40,417,890,40,2;B500,752,-620,693,872,620,0;B663,740,-640,693,900,640,1;B500,100,-740,693,860,-660,0;B663,100,-760,693,860,-640,1;B540,600,-770,570,660,-740,2;B500,100,660,693,860,740,0;B663,100,640,693,860,760,1;B540,600,740,570,660,770,2;B540,860,-40,570,890,40,2;B653,756,-620,847,876,620,3;B817,740,-640,847,900,640,4;B653,100,-740,847,860,-660,3;B817,100,-760,847,860,-640,4;B693,600,-770,723,660,-740,2;B653,100,660,847,860,740,3;B817,100,640,847,860,760,4;B693,600,740,723,660,770,2;B693,860,-40,723,890,40,2;B807,760,-620,1000,880,620,5;B970,740,-640,1000,900,640,6;B807,100,-740,1000,860,-660,5;B970,100,-760,1000,860,-640,6;B847,600,-770,877,660,-740,2;B807,100,660,1000,860,740,5;B970,100,640,1000,860,760,6;B847,600,740,877,660,770,2;B847,860,-40,877,890,40,2","box":"6a6c48.2a2c28.262624.74764f.8a8c86.545639.d0a02a|B60,740,-700,940,980,700,0;B60,-300,-760,940,980,-640,0;B60,-340,-780,940,-300,-620,1;B105,-215,-785,135,-185,-760,2;B105,835,-785,135,865,-760,2;B285,-215,-785,315,-185,-760,2;B285,835,-785,315,865,-760,2;B485,-215,-785,515,-185,-760,2;B485,835,-785,515,865,-760,2;B685,-215,-785,715,-185,-760,2;B685,835,-785,715,865,-760,2;B865,-215,-785,895,-185,-760,2;B865,835,-785,895,865,-760,2;B350,100,-780,650,600,-760,3;B480,300,-800,520,400,-780,4;B60,-300,640,940,980,760,0;B60,-340,620,940,-300,780,1;B105,-215,760,135,-185,785,2;B105,835,760,135,865,785,2;B285,-215,760,315,-185,785,2;B285,835,760,315,865,785,2;B485,-215,760,515,-185,785,2;B485,835,760,515,865,785,2;B685,-215,760,715,-185,785,2;B685,835,760,715,865,785,2;B865,-215,760,895,-185,785,2;B865,835,760,895,865,785,2;B350,100,760,650,600,780,3;B480,300,780,520,400,800,4;B60,980,-720,940,1020,-660,5;B60,980,660,940,1020,720,5;B820,980,-500,880,1000,500,6","fin":"646644.686a47.6d6f4a.71734d.5f6140.6f714b.262624|B50,990,-270,950,1070,-80,0;B50,900,-440,950,980,-250,1;B50,810,-610,950,890,-420,2;B50,720,-780,950,800,-590,3;B50,300,-720,950,750,-640,4;B50,990,80,950,1070,270,0;B50,900,250,950,980,440,1;B50,810,420,950,890,610,2;B50,720,590,950,800,780,3;B50,300,640,950,750,720,4;B100,1030,-30,200,1163,30,5;B200,1030,-30,300,1242,30,5;B300,1030,-30,400,1303,30,5;B400,1030,-30,500,1336,30,5;B500,1030,-30,600,1336,30,5;B600,1030,-30,700,1303,30,5;B700,1030,-30,800,1242,30,5;B800,1030,-30,900,1163,30,5;B180,1050,-50,220,1100,50,6;B380,1050,-50,420,1100,50,6;B580,1050,-50,620,1100,50,6;B780,1050,-50,820,1100,50,6","slat":"46484a.6a6c48.2a2c28|B60,760,-840,100,1020,840,0;B60,-200,-840,100,1020,-800,0;B60,-200,800,100,1020,840,0;B200,760,-840,240,1020,840,0;B200,-200,-840,240,1020,-800,0;B200,-200,800,240,1020,840,0;B340,760,-840,380,1020,840,0;B340,-200,-840,380,1020,-800,0;B340,-200,800,380,1020,840,0;B480,760,-840,520,1020,840,0;B480,-200,-840,520,1020,-800,0;B480,-200,800,520,1020,840,0;B620,760,-840,660,1020,840,0;B620,-200,-840,660,1020,-800,0;B620,-200,800,660,1020,840,0;B760,760,-840,800,1020,840,0;B760,-200,-840,800,1020,-800,0;B760,-200,800,800,1020,840,0;B900,760,-840,940,1020,840,0;B900,-200,-840,940,1020,-800,0;B900,-200,800,940,1020,840,0;B60,-150,-880,940,-100,-840,1;B60,100,-880,940,150,-840,1;B60,350,-880,940,400,-840,1;B60,600,-880,940,650,-840,1;B60,850,-880,940,900,-840,1;B60,950,-560,940,1000,-500,1;B60,-150,840,940,-100,880,1;B60,100,840,940,150,880,1;B60,350,840,940,400,880,1;B60,600,840,940,650,880,1;B60,850,840,940,900,880,1;B60,950,500,940,1000,560,1;B60,1020,-40,940,1060,40,1;B100,720,-820,140,800,-620,2;B860,720,-820,900,800,-620,2;B100,720,620,140,800,820,2;B860,720,620,900,800,820,2","era":"5a5c3c.636543.d0a02a.262624.686a47.6e704a|B40,730,-660,960,780,660,0;B40,-100,-670,960,780,-630,0;B40,-100,630,960,780,670,0;B60,780,-620,260,900,-20,1;B140,900,-370,180,920,-270,2;B60,-80,-790,260,300,-670,1;B80,-50,-800,100,-20,-790,3;B220,240,-800,240,270,-790,3;B60,-80,670,260,300,790,1;B80,-50,790,100,-20,800,3;B220,240,790,240,270,800,3;B60,780,10,260,900,610,4;B140,900,260,180,920,360,2;B60,340,-790,260,720,-670,4;B80,370,-800,100,400,-790,3;B220,660,-800,240,690,-790,3;B60,340,670,260,720,790,4;B80,370,790,100,400,800,3;B220,660,790,240,690,800,3;B285,780,-620,485,900,-20,4;B365,900,-370,405,920,-270,2;B285,-80,-790,485,300,-670,4;B305,-50,-800,325,-20,-790,3;B445,240,-800,465,270,-790,3;B285,-80,670,485,300,790,4;B305,-50,790,325,-20,800,3;B445,240,790,465,270,800,3;B285,780,10,485,900,610,5;B365,900,260,405,920,360,2;B285,340,-790,485,720,-670,5;B305,370,-800,325,400,-790,3;B445,660,-800,465,690,-790,3;B285,340,670,485,720,790,5;B305,370,790,325,400,800,3;B445,660,790,465,690,800,3;B510,780,-620,710,900,-20,5;B590,900,-370,630,920,-270,2;B510,-80,-790,710,300,-670,5;B530,-50,-800,550,-20,-790,3;B670,240,-800,690,270,-790,3;B510,-80,670,710,300,790,5;B530,-50,790,550,-20,800,3;B670,240,790,690,270,800,3;B510,780,10,710,900,610,1;B590,900,260,630,920,360,2;B510,340,-790,710,720,-670,1;B530,370,-800,550,400,-790,3;B670,660,-800,690,690,-790,3;B510,340,670,710,720,790,1;B530,370,790,550,400,800,3;B670,660,790,690,690,800,3;B735,780,-620,935,900,-20,1;B815,900,-370,855,920,-270,2;B735,-80,-790,935,300,-670,1;B755,-50,-800,775,-20,-790,3;B895,240,-800,915,270,-790,3;B735,-80,670,935,300,790,1;B755,-50,790,775,-20,800,3;B895,240,790,915,270,800,3;B735,780,10,935,900,610,4;B815,900,260,855,920,360,2;B735,340,-790,935,720,-670,4;B755,370,-800,775,400,-790,3;B895,660,-800,915,690,-790,3;B735,340,670,935,720,790,4;B755,370,790,775,400,800,3;B895,660,790,915,690,800,3","shield":"6a6c48.262624.d8d0b0.545639.46484a.616342.2a2c28|Q5,-700,-450,-700,950,-820,950,-860,-300,-780,-450,50,950,0;B105,-315,-870,135,-285,-840,1;B105,285,-870,135,315,-840,1;B105,835,-870,135,865,-840,1;B285,-315,-870,315,-285,-840,1;B285,285,-870,315,315,-840,1;B285,835,-870,315,865,-840,1;B485,-315,-870,515,-285,-840,1;B485,285,-870,515,315,-840,1;B485,835,-870,515,865,-840,1;B685,-315,-870,715,-285,-840,1;B685,285,-870,715,315,-840,1;B685,835,-870,715,865,-840,1;B865,-315,-870,895,-285,-840,1;B865,285,-870,895,315,-840,1;B865,835,-870,895,865,-840,1;B400,0,-870,600,300,-850,2;B50,800,-750,950,950,-700,3;B170,750,-720,230,820,-630,4;B770,750,-720,830,820,-630,4;Q5,700,-450,700,950,820,950,860,-300,780,-450,50,950,0;B105,-315,840,135,-285,870,1;B105,285,840,135,315,870,1;B105,835,840,135,865,870,1;B285,-315,840,315,-285,870,1;B285,285,840,315,315,870,1;B285,835,840,315,865,870,1;B485,-315,840,515,-285,870,1;B485,285,840,515,315,870,1;B485,835,840,515,865,870,1;B685,-315,840,715,-285,870,1;B685,285,840,715,315,870,1;B685,835,840,715,865,870,1;B865,-315,840,895,-285,870,1;B865,285,840,895,315,870,1;B865,835,840,895,865,870,1;B400,0,850,600,300,870,2;B50,800,700,950,950,750,3;B170,750,630,230,820,720,4;B770,750,630,830,820,720,4;B50,750,-720,950,850,720,5;B120,850,-600,180,900,600,6;B820,850,-600,880,900,600,6","pipes":"46484a.3a3a36.8a3a26.2a4a6a.6a6c48.545639.262624.646644.1a1a18.2a2c28.6af08a|B50,730,-550,950,770,550,0;C20,-350,980,-350,840,55,8,1;C20,-120,980,-120,840,55,8,2;C20,120,980,120,840,55,8,1;C20,350,980,350,840,55,8,3;Q4,-580,770,580,770,500,980,-500,980,80,920,4;B40,770,-620,120,1000,620,5;B65,900,-600,95,940,-540,6;B65,900,540,95,940,600,6;B460,770,-620,540,1000,620,5;B485,900,-600,515,940,-540,6;B485,900,540,515,940,600,6;B880,770,-620,960,1000,620,5;B905,900,-600,935,940,-540,6;B905,900,540,935,940,600,6;B150,0,-700,850,500,-630,7;B200,50,-720,400,450,-700,8;B200,80,-730,400,110,-700,5;B200,180,-730,400,210,-700,5;B200,280,-730,400,310,-700,5;B200,380,-730,400,410,-700,5;B550,150,-730,800,350,-700,9;B600,200,-740,640,240,-730,10,1,30;B150,0,630,850,500,700,7;B200,50,700,400,450,720,8;B200,80,700,400,110,730,5;B200,180,700,400,210,730,5;B200,280,700,400,310,730,5;B200,380,700,400,410,730,5;B550,150,700,800,350,730,9;B600,200,730,640,240,740,10,1,30","spikes":"7a4a2a.804d2c.8a8c86.262624.5f6140.6a6c48.46484a|B40,730,-680,960,860,680,0;B40,0,-720,960,860,-630,1;B40,0,630,960,860,720,1;P150,-400,50,860,1080,6,2;P150,-400,80,860,900,6,3;P150,0,50,860,1080,6,2;P150,0,80,860,900,6,3;P150,400,50,860,1080,6,2;P150,400,80,860,900,6,3;C150,-720,150,-920,450,40,6,2;C150,-720,150,-760,450,70,6,3;C150,720,150,920,450,40,6,2;C150,720,150,760,450,70,6,3;P380,-400,50,860,1080,6,2;P380,-400,80,860,900,6,3;P380,0,50,860,1080,6,2;P380,0,80,860,900,6,3;P380,400,50,860,1080,6,2;P380,400,80,860,900,6,3;C380,-720,380,-920,450,40,6,2;C380,-720,380,-760,450,70,6,3;C380,720,380,920,450,40,6,2;C380,720,380,760,450,70,6,3;P620,-400,50,860,1080,6,2;P620,-400,80,860,900,6,3;P620,0,50,860,1080,6,2;P620,0,80,860,900,6,3;P620,400,50,860,1080,6,2;P620,400,80,860,900,6,3;C620,-720,620,-920,450,40,6,2;C620,-720,620,-760,450,70,6,3;C620,720,620,920,450,40,6,2;C620,720,620,760,450,70,6,3;P850,-400,50,860,1080,6,2;P850,-400,80,860,900,6,3;P850,0,50,860,1080,6,2;P850,0,80,860,900,6,3;P850,400,50,860,1080,6,2;P850,400,80,860,900,6,3;C850,-720,850,-920,450,40,6,2;C850,-720,850,-760,450,70,6,3;C850,720,850,920,450,40,6,2;C850,720,850,760,450,70,6,3;B100,860,-300,300,880,0,4;B120,880,-280,140,900,-260,3;B400,860,-150,600,880,150,4;B420,880,-130,440,900,-110,3;B700,860,0,900,880,300,4;B720,880,20,740,900,40,3;B300,100,-740,550,350,-720,5;M50,860,-600,950,860,-600,25,6;B300,100,720,550,350,740,5;M50,860,600,950,860,600,25,6","carapace":"6d6f4d.515339.7d7f58.262624.757752.57593d.86885e|Q4,766,410,697,562,631,517,693,378,30,268,0;Q4,697,562,575,695,520,637,631,517,30,268,0;Q4,575,695,410,798,370,728,520,637,30,268,0;Q4,410,798,213,863,192,786,370,728,30,268,0;Q4,213,863,0,885,0,805,192,786,30,268,0;Q4,0,885,-213,863,-192,786,0,805,30,268,0;Q4,-213,863,-410,798,-370,728,-192,786,30,268,0;Q4,-410,798,-575,695,-520,637,-370,728,30,268,0;Q4,-575,695,-697,562,-631,517,-520,637,30,268,0;Q4,-697,562,-766,410,-693,378,-631,517,30,268,0;Q4,-764,300,-764,360,764,360,764,300,238,268,1;P130,0,50,865,955,8,2;B80,280,-780,110,320,-740,3;B80,280,740,110,320,780,3;Q4,796,414,724,572,657,529,721,385,218,456,4;Q4,724,572,597,710,541,653,657,529,218,456,4;Q4,597,710,425,817,385,748,541,653,218,456,4;Q4,425,817,221,884,199,807,385,748,218,456,4;Q4,221,884,0,908,0,828,199,807,218,456,4;Q4,0,908,-221,884,-199,807,0,828,218,456,4;Q4,-221,884,-425,817,-385,748,-199,807,218,456,4;Q4,-425,817,-597,710,-541,653,-385,748,218,456,4;Q4,-597,710,-724,572,-657,529,-541,653,218,456,4;Q4,-724,572,-796,414,-721,385,-657,529,218,456,4;Q4,-794,300,-794,360,794,360,794,300,426,456,5;P318,0,50,888,978,8,6;B268,280,-810,298,320,-770,3;B268,280,770,298,320,810,3;Q4,825,418,751,582,683,540,750,390,406,644,0;Q4,751,582,620,725,563,669,683,540,406,644,0;Q4,620,725,441,836,399,768,563,669,406,644,0;Q4,441,836,229,906,207,829,399,768,406,644,0;Q4,229,906,0,930,0,850,207,829,406,644,0;Q4,0,930,-229,906,-207,829,0,850,406,644,0;Q4,-229,906,-441,836,-399,768,-207,829,406,644,0;Q4,-441,836,-620,725,-563,669,-399,768,406,644,0;Q4,-620,725,-751,582,-683,540,-563,669,406,644,0;Q4,-751,582,-825,418,-750,390,-683,540,406,644,0;Q4,-823,300,-823,360,823,360,823,300,614,644,1;P506,0,50,910,1000,8,2;B456,280,-840,486,320,-800,3;B456,280,800,486,320,840,3;Q4,855,422,778,593,709,552,779,396,594,832,4;Q4,778,593,642,741,584,686,709,552,594,832,4;Q4,642,741,457,855,414,788,584,686,594,832,4;Q4,457,855,237,928,215,851,414,788,594,832,4;Q4,237,928,0,952,0,872,215,851,594,832,4;Q4,0,952,-237,928,-215,851,0,872,594,832,4;Q4,-237,928,-457,855,-414,788,-215,851,594,832,4;Q4,-457,855,-642,741,-584,686,-414,788,594,832,4;Q4,-642,741,-778,593,-709,552,-584,686,594,832,4;Q4,-778,593,-855,422,-779,396,-709,552,594,832,4;Q4,-853,300,-853,360,853,360,853,300,802,832,5;P694,0,50,932,1022,8,6;B644,280,-870,674,320,-830,3;B644,280,830,674,320,870,3;Q4,884,426,804,603,735,563,808,402,782,1020,0;Q4,804,603,664,756,605,702,735,563,782,1020,0;Q4,664,756,473,874,429,807,605,702,782,1020,0;Q4,473,874,246,949,222,873,429,807,782,1020,0;Q4,246,949,0,975,0,895,222,873,782,1020,0;Q4,0,975,-246,949,-222,873,0,895,782,1020,0;Q4,-246,949,-473,874,-429,807,-222,873,782,1020,0;Q4,-473,874,-664,756,-605,702,-429,807,782,1020,0;Q4,-664,756,-804,603,-735,563,-605,702,782,1020,0;Q4,-804,603,-884,426,-808,402,-735,563,782,1020,0;Q4,-882,300,-882,360,882,360,882,300,990,1020,1;P882,0,50,955,1045,8,2;B832,280,-900,862,320,-860,3;B832,280,860,862,320,900,3","hex":"2a2c28.5f6140.4c4d33.656745.505237.6c6e49.56583a.5d5f3f.636543.6a6c48|B30,720,-640,970,760,640,0;B30,-420,-660,970,760,-620,0;B30,-420,620,970,760,660,0;P80,-420,100,760,840,6,1;P80,-420,35,840,860,6,2;P80,-210,100,760,840,6,3;P80,-210,35,840,860,6,4;P80,0,100,760,840,6,5;P80,0,35,840,860,6,6;P80,210,100,760,840,6,1;P80,210,35,840,860,6,2;P80,420,100,760,840,6,3;P80,420,35,840,860,6,4;C80,-660,80,-730,-300,100,6,7;C80,-660,80,-730,-100,100,6,8;C80,-660,80,-730,100,100,6,9;C80,-660,80,-730,300,100,6,7;C80,-660,80,-730,500,100,6,8;C80,660,80,730,-300,100,6,7;C80,660,80,730,-100,100,6,8;C80,660,80,730,100,100,6,9;C80,660,80,730,300,100,6,7;C80,660,80,730,500,100,6,8;P200,-315,100,760,840,6,3;P200,-315,35,840,860,6,4;P200,-105,100,760,840,6,5;P200,-105,35,840,860,6,6;P200,105,100,760,840,6,1;P200,105,35,840,860,6,2;P200,315,100,760,840,6,3;P200,315,35,840,860,6,4;C200,-660,200,-730,-200,100,6,8;C200,-660,200,-730,0,100,6,9;C200,-660,200,-730,200,100,6,7;C200,-660,200,-730,400,100,6,8;C200,-660,200,-730,600,100,6,9;C200,660,200,730,-200,100,6,8;C200,660,200,730,0,100,6,9;C200,660,200,730,200,100,6,7;C200,660,200,730,400,100,6,8;C200,660,200,730,600,100,6,9;P320,-420,100,760,840,6,5;P320,-420,35,840,860,6,6;P320,-210,100,760,840,6,1;P320,-210,35,840,860,6,2;P320,0,100,760,840,6,3;P320,0,35,840,860,6,4;P320,210,100,760,840,6,5;P320,210,35,840,860,6,6;P320,420,100,760,840,6,1;P320,420,35,840,860,6,2;C320,-660,320,-730,-300,100,6,9;C320,-660,320,-730,-100,100,6,7;C320,-660,320,-730,100,100,6,8;C320,-660,320,-730,300,100,6,9;C320,-660,320,-730,500,100,6,7;C320,660,320,730,-300,100,6,9;C320,660,320,730,-100,100,6,7;C320,660,320,730,100,100,6,8;C320,660,320,730,300,100,6,9;C320,660,320,730,500,100,6,7;P440,-315,100,760,840,6,1;P440,-315,35,840,860,6,2;P440,-105,100,760,840,6,3;P440,-105,35,840,860,6,4;P440,105,100,760,840,6,5;P440,105,35,840,860,6,6;P440,315,100,760,840,6,1;P440,315,35,840,860,6,2;C440,-660,440,-730,-200,100,6,7;C440,-660,440,-730,0,100,6,8;C440,-660,440,-730,200,100,6,9;C440,-660,440,-730,400,100,6,7;C440,-660,440,-730,600,100,6,8;C440,660,440,730,-200,100,6,7;C440,660,440,730,0,100,6,8;C440,660,440,730,200,100,6,9;C440,660,440,730,400,100,6,7;C440,660,440,730,600,100,6,8;P560,-420,100,760,840,6,3;P560,-420,35,840,860,6,4;P560,-210,100,760,840,6,5;P560,-210,35,840,860,6,6;P560,0,100,760,840,6,1;P560,0,35,840,860,6,2;P560,210,100,760,840,6,3;P560,210,35,840,860,6,4;P560,420,100,760,840,6,5;P560,420,35,840,860,6,6;C560,-660,560,-730,-300,100,6,8;C560,-660,560,-730,-100,100,6,9;C560,-660,560,-730,100,100,6,7;C560,-660,560,-730,300,100,6,8;C560,-660,560,-730,500,100,6,9;C560,660,560,730,-300,100,6,8;C560,660,560,730,-100,100,6,9;C560,660,560,730,100,100,6,7;C560,660,560,730,300,100,6,8;C560,660,560,730,500,100,6,9;P680,-315,100,760,840,6,5;P680,-315,35,840,860,6,6;P680,-105,100,760,840,6,1;P680,-105,35,840,860,6,2;P680,105,100,760,840,6,3;P680,105,35,840,860,6,4;P680,315,100,760,840,6,5;P680,315,35,840,860,6,6;C680,-660,680,-730,-200,100,6,9;C680,-660,680,-730,0,100,6,7;C680,-660,680,-730,200,100,6,8;C680,-660,680,-730,400,100,6,9;C680,-660,680,-730,600,100,6,7;C680,660,680,730,-200,100,6,9;C680,660,680,730,0,100,6,7;C680,660,680,730,200,100,6,8;C680,660,680,730,400,100,6,9;C680,660,680,730,600,100,6,7;P800,-420,100,760,840,6,1;P800,-420,35,840,860,6,2;P800,-210,100,760,840,6,3;P800,-210,35,840,860,6,4;P800,0,100,760,840,6,5;P800,0,35,840,860,6,6;P800,210,100,760,840,6,1;P800,210,35,840,860,6,2;P800,420,100,760,840,6,3;P800,420,35,840,860,6,4;C800,-660,800,-730,-300,100,6,7;C800,-660,800,-730,-100,100,6,8;C800,-660,800,-730,100,100,6,9;C800,-660,800,-730,300,100,6,7;C800,-660,800,-730,500,100,6,8;C800,660,800,730,-300,100,6,7;C800,660,800,730,-100,100,6,8;C800,660,800,730,100,100,6,9;C800,660,800,730,300,100,6,7;C800,660,800,730,500,100,6,8;P920,-315,100,760,840,6,3;P920,-315,35,840,860,6,4;P920,-105,100,760,840,6,5;P920,-105,35,840,860,6,6;P920,105,100,760,840,6,1;P920,105,35,840,860,6,2;P920,315,100,760,840,6,3;P920,315,35,840,860,6,4;C920,-660,920,-730,-200,100,6,8;C920,-660,920,-730,0,100,6,9;C920,-660,920,-730,200,100,6,7;C920,-660,920,-730,400,100,6,8;C920,-660,920,-730,600,100,6,9;C920,660,920,730,-200,100,6,8;C920,660,920,730,0,100,6,9;C920,660,920,730,200,100,6,7;C920,660,920,730,400,100,6,8;C920,660,920,730,600,100,6,9","chain":"5a5c3c.46484a.8a8c86.262624|B30,740,-700,970,840,700,0;B30,620,-740,970,840,-660,0;M40,660,-760,960,660,-760,35,1;B40,510,-775,100,590,-765,2;B58,350,-800,82,430,-740,2;B40,190,-775,100,270,-765,2;B58,30,-800,82,110,-740,2;B40,-130,-775,100,-50,-765,2;B58,-290,-800,82,-210,-740,2;B40,-450,-775,100,-370,-765,2;B50,-560,-800,90,-500,-740,1;B126,510,-775,186,590,-765,2;B144,350,-800,168,430,-740,2;B126,190,-775,186,270,-765,2;B144,30,-800,168,110,-740,2;B126,-130,-775,186,-50,-765,2;B144,-290,-800,168,-210,-740,2;B126,-450,-775,186,-370,-765,2;B136,-560,-800,176,-500,-740,1;B212,510,-775,272,590,-765,2;B230,350,-800,254,430,-740,2;B212,190,-775,272,270,-765,2;B230,30,-800,254,110,-740,2;B212,-130,-775,272,-50,-765,2;B230,-290,-800,254,-210,-740,2;B212,-450,-775,272,-370,-765,2;B222,-560,-800,262,-500,-740,1;B298,510,-775,358,590,-765,2;B316,350,-800,340,430,-740,2;B298,190,-775,358,270,-765,2;B316,30,-800,340,110,-740,2;B298,-130,-775,358,-50,-765,2;B316,-290,-800,340,-210,-740,2;B298,-450,-775,358,-370,-765,2;B308,-560,-800,348,-500,-740,1;B384,510,-775,444,590,-765,2;B402,350,-800,426,430,-740,2;B384,190,-775,444,270,-765,2;B402,30,-800,426,110,-740,2;B384,-130,-775,444,-50,-765,2;B402,-290,-800,426,-210,-740,2;B384,-450,-775,444,-370,-765,2;B394,-560,-800,434,-500,-740,1;B470,510,-775,530,590,-765,2;B488,350,-800,512,430,-740,2;B470,190,-775,530,270,-765,2;B488,30,-800,512,110,-740,2;B470,-130,-775,530,-50,-765,2;B488,-290,-800,512,-210,-740,2;B470,-450,-775,530,-370,-765,2;B480,-560,-800,520,-500,-740,1;B556,510,-775,616,590,-765,2;B574,350,-800,598,430,-740,2;B556,190,-775,616,270,-765,2;B574,30,-800,598,110,-740,2;B556,-130,-775,616,-50,-765,2;B574,-290,-800,598,-210,-740,2;B556,-450,-775,616,-370,-765,2;B566,-560,-800,606,-500,-740,1;B642,510,-775,702,590,-765,2;B660,350,-800,684,430,-740,2;B642,190,-775,702,270,-765,2;B660,30,-800,684,110,-740,2;B642,-130,-775,702,-50,-765,2;B660,-290,-800,684,-210,-740,2;B642,-450,-775,702,-370,-765,2;B652,-560,-800,692,-500,-740,1;B728,510,-775,788,590,-765,2;B746,350,-800,770,430,-740,2;B728,190,-775,788,270,-765,2;B746,30,-800,770,110,-740,2;B728,-130,-775,788,-50,-765,2;B746,-290,-800,770,-210,-740,2;B728,-450,-775,788,-370,-765,2;B738,-560,-800,778,-500,-740,1;B814,510,-775,874,590,-765,2;B832,350,-800,856,430,-740,2;B814,190,-775,874,270,-765,2;B832,30,-800,856,110,-740,2;B814,-130,-775,874,-50,-765,2;B832,-290,-800,856,-210,-740,2;B814,-450,-775,874,-370,-765,2;B824,-560,-800,864,-500,-740,1;B900,510,-775,960,590,-765,2;B918,350,-800,942,430,-740,2;B900,190,-775,960,270,-765,2;B918,30,-800,942,110,-740,2;B900,-130,-775,960,-50,-765,2;B918,-290,-800,942,-210,-740,2;B900,-450,-775,960,-370,-765,2;B910,-560,-800,950,-500,-740,1;B30,620,660,970,840,740,0;M40,660,760,960,660,760,35,1;B40,510,765,100,590,775,2;B58,350,740,82,430,800,2;B40,190,765,100,270,775,2;B58,30,740,82,110,800,2;B40,-130,765,100,-50,775,2;B58,-290,740,82,-210,800,2;B40,-450,765,100,-370,775,2;B50,-560,740,90,-500,800,1;B126,510,765,186,590,775,2;B144,350,740,168,430,800,2;B126,190,765,186,270,775,2;B144,30,740,168,110,800,2;B126,-130,765,186,-50,775,2;B144,-290,740,168,-210,800,2;B126,-450,765,186,-370,775,2;B136,-560,740,176,-500,800,1;B212,510,765,272,590,775,2;B230,350,740,254,430,800,2;B212,190,765,272,270,775,2;B230,30,740,254,110,800,2;B212,-130,765,272,-50,775,2;B230,-290,740,254,-210,800,2;B212,-450,765,272,-370,775,2;B222,-560,740,262,-500,800,1;B298,510,765,358,590,775,2;B316,350,740,340,430,800,2;B298,190,765,358,270,775,2;B316,30,740,340,110,800,2;B298,-130,765,358,-50,775,2;B316,-290,740,340,-210,800,2;B298,-450,765,358,-370,775,2;B308,-560,740,348,-500,800,1;B384,510,765,444,590,775,2;B402,350,740,426,430,800,2;B384,190,765,444,270,775,2;B402,30,740,426,110,800,2;B384,-130,765,444,-50,775,2;B402,-290,740,426,-210,800,2;B384,-450,765,444,-370,775,2;B394,-560,740,434,-500,800,1;B470,510,765,530,590,775,2;B488,350,740,512,430,800,2;B470,190,765,530,270,775,2;B488,30,740,512,110,800,2;B470,-130,765,530,-50,775,2;B488,-290,740,512,-210,800,2;B470,-450,765,530,-370,775,2;B480,-560,740,520,-500,800,1;B556,510,765,616,590,775,2;B574,350,740,598,430,800,2;B556,190,765,616,270,775,2;B574,30,740,598,110,800,2;B556,-130,765,616,-50,775,2;B574,-290,740,598,-210,800,2;B556,-450,765,616,-370,775,2;B566,-560,740,606,-500,800,1;B642,510,765,702,590,775,2;B660,350,740,684,430,800,2;B642,190,765,702,270,775,2;B660,30,740,684,110,800,2;B642,-130,765,702,-50,775,2;B660,-290,740,684,-210,800,2;B642,-450,765,702,-370,775,2;B652,-560,740,692,-500,800,1;B728,510,765,788,590,775,2;B746,350,740,770,430,800,2;B728,190,765,788,270,775,2;B746,30,740,770,110,800,2;B728,-130,765,788,-50,775,2;B746,-290,740,770,-210,800,2;B728,-450,765,788,-370,775,2;B738,-560,740,778,-500,800,1;B814,510,765,874,590,775,2;B832,350,740,856,430,800,2;B814,190,765,874,270,775,2;B832,30,740,856,110,800,2;B814,-130,765,874,-50,775,2;B832,-290,740,856,-210,800,2;B814,-450,765,874,-370,775,2;B824,-560,740,864,-500,800,1;B900,510,765,960,590,775,2;B918,350,740,942,430,800,2;B900,190,765,960,270,775,2;B918,30,740,942,110,800,2;B900,-130,765,960,-50,775,2;B918,-290,740,942,-210,800,2;B900,-450,765,960,-370,775,2;B910,-560,740,950,-500,800,1;B120,840,-500,180,870,500,3;B470,840,-500,530,870,500,3;B820,840,-500,880,870,500,3","cloth":"b8a47a.a1906b.ae9b73.a5936d.3a2e22.8a8c86|Q4,-780,100,-720,620,-660,567,-701,89,40,960,0;Q4,-720,620,-420,880,-386,808,-660,567,40,960,0;Q4,-420,880,0,950,0,870,-386,808,40,960,0;Q4,0,950,420,880,386,808,0,870,40,960,0;Q4,420,880,720,620,660,567,386,808,40,960,0;Q4,720,620,780,100,701,89,660,567,40,960,0;Q4,-800,140,-740,640,-717,621,-770,135,120,170,1;Q4,-740,640,-430,900,-417,873,-717,621,120,170,1;Q4,-430,900,0,970,0,940,-417,873,120,170,1;Q4,0,970,430,900,417,873,0,940,120,170,1;Q4,430,900,740,640,717,621,417,873,120,170,1;Q4,740,640,800,140,770,135,717,621,120,170,1;Q4,-800,140,-740,640,-717,621,-770,135,310,360,1;Q4,-740,640,-430,900,-417,873,-717,621,310,360,1;Q4,-430,900,0,970,0,940,-417,873,310,360,1;Q4,0,970,430,900,417,873,0,940,310,360,1;Q4,430,900,740,640,717,621,417,873,310,360,1;Q4,740,640,800,140,770,135,717,621,310,360,1;Q4,-800,140,-740,640,-717,621,-770,135,500,550,1;Q4,-740,640,-430,900,-417,873,-717,621,500,550,1;Q4,-430,900,0,970,0,940,-417,873,500,550,1;Q4,0,970,430,900,417,873,0,940,500,550,1;Q4,430,900,740,640,717,621,417,873,500,550,1;Q4,740,640,800,140,770,135,717,621,500,550,1;Q4,-800,140,-740,640,-717,621,-770,135,690,740,1;Q4,-740,640,-430,900,-417,873,-717,621,690,740,1;Q4,-430,900,0,970,0,940,-417,873,690,740,1;Q4,0,970,430,900,417,873,0,940,690,740,1;Q4,430,900,740,640,717,621,417,873,690,740,1;Q4,740,640,800,140,770,135,717,621,690,740,1;Q4,-800,140,-740,640,-717,621,-770,135,880,930,1;Q4,-740,640,-430,900,-417,873,-717,621,880,930,1;Q4,-430,900,0,970,0,940,-417,873,880,930,1;Q4,0,970,430,900,417,873,0,940,880,930,1;Q4,430,900,740,640,717,621,417,873,880,930,1;Q4,740,640,800,140,770,135,717,621,880,930,1;B50,-300,-790,150,120,-720,2;B165,-360,-790,265,120,-720,3;B280,-300,-790,380,120,-720,2;B395,-360,-790,495,120,-720,3;B510,-300,-790,610,120,-720,2;B625,-360,-790,725,120,-720,3;B740,-300,-790,840,120,-720,2;B855,-360,-790,955,120,-720,3;B50,-300,720,150,120,790,2;B165,-360,720,265,120,790,3;B280,-300,720,380,120,790,2;B395,-360,720,495,120,790,3;B510,-300,720,610,120,790,2;B625,-360,720,725,120,790,3;B740,-300,720,840,120,790,2;B855,-360,720,955,120,790,3;Q4,-830,-100,-770,660,-748,640,-800,-98,165,235,4;Q4,-770,660,-450,930,-437,903,-748,640,165,235,4;Q4,-450,930,0,1000,0,970,-437,903,165,235,4;Q4,0,1000,450,930,437,903,0,970,165,235,4;Q4,450,930,770,660,748,640,437,903,165,235,4;Q4,770,660,830,-100,800,-98,748,640,165,235,4;B150,300,820,250,420,860,5;Q4,-830,-100,-770,660,-748,640,-800,-98,465,535,4;Q4,-770,660,-450,930,-437,903,-748,640,465,535,4;Q4,-450,930,0,1000,0,970,-437,903,465,535,4;Q4,0,1000,450,930,437,903,0,970,465,535,4;Q4,450,930,770,660,748,640,437,903,465,535,4;Q4,770,660,830,-100,800,-98,748,640,465,535,4;B450,300,820,550,420,860,5;Q4,-830,-100,-770,660,-748,640,-800,-98,765,835,4;Q4,-770,660,-450,930,-437,903,-748,640,765,835,4;Q4,-450,930,0,1000,0,970,-437,903,765,835,4;Q4,0,1000,450,930,437,903,0,970,765,835,4;Q4,450,930,770,660,748,640,437,903,765,835,4;Q4,770,660,830,-100,800,-98,748,640,765,835,4;B750,300,820,850,420,860,5","double":"5a5c3c.6c6e49.46484a.262624.d0a02a.72744d|B40,720,-660,960,800,660,0;B40,-300,-690,960,800,-630,0;Q4,-860,-420,-940,-420,-780,980,-700,980,60,940,1;B125,0,-860,175,60,-690,2;B125,600,-780,175,660,-690,2;B130,280,-880,170,320,-840,3;B475,0,-860,525,60,-690,2;B475,600,-780,525,660,-690,2;B480,280,-880,520,320,-840,3;B825,0,-860,875,60,-690,2;B825,600,-780,875,660,-690,2;B830,280,-880,870,320,-840,3;B60,900,-790,940,980,-700,4;B40,-300,630,960,800,690,0;Q4,860,-420,940,-420,780,980,700,980,60,940,1;B125,0,690,175,60,860,2;B125,600,690,175,660,780,2;B130,280,840,170,320,880,3;B475,0,690,525,60,860,2;B475,600,690,525,660,780,2;B480,280,840,520,320,880,3;B825,0,690,875,60,860,2;B825,600,690,875,660,780,2;B830,280,840,870,320,880,3;B60,900,700,940,980,790,4;Q4,-720,980,720,980,400,1120,-400,1120,60,940,5;B170,800,-40,230,980,40,2;B470,800,-40,530,980,40,2;B770,800,-40,830,980,40,2"}};
const GEARL={"TC":{"plate":"ボルト留めの平板","hinged":"ちょうつがいの分割板","ribbed":"波板のスカート","spaced":"空間装甲＋すのこ","rubber":"ゴムのたれ幕","boxes":"収納箱付き","era":"反応装甲タイル","heavy":"傾斜の重装甲"},"FA":{"facet":"角ばった多面の板","round":"丸い泥よけ＋泥たれ","boxy":"箱型＋工具箱","cage":"格子のガード","skirt":"横まで覆う重装甲","rally":"張り出し＋ライト","step":"段々の板","era":"反応装甲の箱"},"LA":{"lamellar":"重ね板（よろい）","box":"箱型の覆い","fin":"傾斜の屋根と背びれ","slat":"すのこの格子","era":"反応装甲タイル","shield":"大きな盾板","pipes":"配管の覆いと放熱板","spikes":"とげ付き・つぎはぎ","carapace":"カニの甲羅","hex":"六角形のタイル","chain":"鎖のすだれ","cloth":"砂よけの布","double":"傾斜の二重板"}};
const GEARP={};const gearOps=(g,k,e)=>{const n=g+k+(e||0);return GEARP[n]||(GEARP[n]=homeParse(g==='TC'?GEARC.TC[k][e?1:0]:GEARC[g][k]));};
// 履帯カバー：1区切りを並べ、前後の端に斜めの端を付ける
function tcParts(P,R,k){const U=R.units,s=R.s,tw=R.tw||CFG.tw;const xR=Math.min(...U.map(u=>u.idl.x-u.idl.r))-0.08,xF=Math.max(...U.map(u=>u.spr.x+u.spr.rp))+0.08;
  const w0=U[0].wheels[0],ytop=Math.max(...U.map(u=>u.top))+0.06,ybot=Math.max(0.12,w0.y+w0.r*0.15),zo=R.zc+s*(tw/2+0.05),H=ytop-ybot;
  const za=a=>a<0?zo+s*a*(tw+0.05):zo+s*a,yy=y=>y<=1?ybot+y*H:ytop+(y-1);
  const len=xF-xR,e=Math.min(0.9,len*0.2),M=len-2*e,n=Math.max(1,Math.round(M/1.2)),m=M/n;
  for(let q=0;q<n;q++){const x0=xR+e+q*m;endsDraw(gearOps('TC',k,0),P,(a,y,b)=>[x0+b*m,yy(y),za(a)],1);}
  endsDraw(gearOps('TC',k,1),P,(a,y,b)=>[xF-e+b*e,yy(y),za(a)],1);endsDraw(gearOps('TC',k,1),P,(a,y,b)=>[xR+e-b*e,yy(y),za(a)],1);}
// 泥よけ装甲：タイヤの中心が原点（外側が +z）。a＝0〜1 がタイヤの幅、マイナスは車体まで（gap）
const FAM={};function faMesh(k,R,w,gap){const fx=FRONT,key=k+R.toFixed(2)+w.toFixed(2)+gap.toFixed(2)+fx;if(FAM[key])return FAM[key];const P=[];
  endsDraw(gearOps('FA',k),P,(a,y,b)=>[b*R*fx,y*R,a>=0?-w/2+a*w:-w/2+a/0.35*Math.max(0.1,gap)],R);return FAM[key]=fillMesh(mkMesh(),P,{});}
// 脚装甲：節の向きに a、太さ w を1として y・b
// 節 i に付いている装甲。p.ls＝節ごと（[太もも,すね,足先,もう1つの節]）、p.la＝前の形（太ももとすねに同じ物。two＝太ももが2つに分かれた脚）
const laSeg=(p,i,two)=>{const k=Array.isArray(p.ls)?p.ls[i]:i<2||i===3&&two?p.la:'';return GEARC.LA[k]?k:null;};
const LAM={};function laMesh(k,i,len,w){const key=k+i+len.toFixed(2)+w.toFixed(2);if(LAM[key])return LAM[key];const P=[];
  endsDraw(gearOps('LA',k),P,(a,y,b)=>[a*len,y*w,b*w],w);return LAM[key]=fillMesh(mkMesh(),P,{});}
// 腕の装甲（js/arm-std.js の armGearP）。i＝0 上腕・1 前腕・-1 袖
function armLaMesh(k,i,len,w){if(!ARMSTD)return laMesh(k,i<0?1:i,len,w);const key='A'+(ARLITE?'軽':'')+k+i+len.toFixed(2)+w.toFixed(2);if(LAM[key])return LAM[key];const P=[];armGearP(P,k,len,w,i);return LAM[key]=fillMesh(mkMesh(),P,{});}
/* ==== GEAR-END ==== */
/* ==== ARMS-START：脚の組み立て（節ごとの部品・つま先）と腕（作者の希望 2026-12-15）。見た目だけの違いで、性能は変わらない ==== */
// 節の形：脚の太もも・すね・足先、腕の上腕・前腕で、節ごとに選ぶ（armor＝今までの装甲板の節）
const LSEG={armor:{n:'装甲板',sm:'角ばった板の重ね'},shell:{n:'甲殻',sm:'丸い殻の段々'},frame:{n:'骨組み',sm:'細い管と筋かい'},girder:{n:'穴あきの箱桁',sm:'軽い箱の梁'},tele:{n:'伸縮の筒',sm:'太い筒の段'},twin:{n:'重機の2枚板',sm:'2枚の板と油圧'}};
// 地面に着くつま先：std＝脚の形のまま（今まで）、ほかの5種類は新しい足先。fh＝足首から地面までの高さ（大きさ1倍のとき）
const LTOE={std:{n:'形のまま',sm:'脚の形の足先'},spike:{n:'とがった杭',sm:'カニの足先',fh:.34},snow:{n:'かんじき',sm:'広い板',fh:.16},hoof:{n:'ひづめ',sm:'スパイク付き',fh:.24},talon:{n:'4本の鉤爪',sm:'大きく開く',fh:.22},crawler:{n:'小さな履帯',sm:'足先の履帯',fh:.42}};
// 腕の先端（重火器・近接・作業）
const ARMK={gatling:{n:'回転機関砲',sm:'重火器'},cannon:{n:'大砲',sm:'重火器'},missile:{n:'ミサイルポッド',sm:'重火器'},claw:{n:'ハサミ',sm:'近接・はさむ'},sword:{n:'剣',sm:'近接・斬る'},saw:{n:'チェーンソー',sm:'近接・切る'},drill:{n:'ドリル',sm:'掘る'},crane:{n:'クレーン',sm:'つり上げる'}};
const ARMSZF=[0,.62,.95,1.4,2.0,2.8],ARMSZN=['','小','中','大','特大','超特大'],ARMLV=[0,1,3,5,6,7];
// 腕の構え（関節の角度の組み合わせ）：t＝肩の上下、e＝肘の上下、b＝肘の折り返し（前へ）、w＝手首
const ARMPOSE={crab:{n:'カニ',t:0,e:0,b:45,w:0},raise:{n:'振り上げる',t:30,e:90,b:30,w:20},thrust:{n:'前へ突き出す',t:-20,e:20,b:80,w:0},down:{n:'下へ向ける',t:0,e:-60,b:45,w:-10},high:{n:'高く掲げる',t:40,e:60,b:0,w:30},low:{n:'低く構える',t:-50,e:10,b:60,w:0}};
let AGPC='#a03020',AGPT='pc'; // 腕を塗る色と塗る所（脚・履帯・タイヤの GPC・GPT とは別）
let ARMSEL={k:'claw',sz:2,st:'armor',la:'',cs:'mud',l0:2,l1:2,nl:0,la1:'',las:'',lat:'',o:0,mh:0,fl:2,sl:1,csz:1,fz:0,fy:0},ARMSYM=true,ARMTV=2,ARMEDSYM=true;
// 節の長さ（上腕・前腕）と付け根の長さ（作者の希望 2026-12-15）
const ARMLN=['とても短い','短い','ふつう','長い','とても長い'],ARMLM=[.6,.8,1,1.3,1.7],ARMNN=['なし','少し','ふつう','長い','とても長い'],ARMNL=[0,.4,.8,1.4,2.2];   // ARMTV：先端の形の版（2＝作り直した形）
// 多角形の板を d の向きに押し出す（凸な形）
function lgExt(pts,d,col,opt){const A=pts,Bv=pts.map(p=>[p[0]+d[0],p[1]+d[1],p[2]+d[2]]),ref=[0,0,0];A.concat(Bv).forEach(p=>{ref[0]+=p[0];ref[1]+=p[1];ref[2]+=p[2];});for(let i=0;i<3;i++)ref[i]/=A.length*2;
  const f=[];for(let i=0;i<A.length;i++){const j=(i+1)%A.length;f.push(polyFace([A[i],A[j],Bv[j],Bv[i]],col,ref));}f.push(polyFace(A,col,ref),polyFace(Bv,col,ref));return partOf(f,opt);}
const lgXY=(pts,z0,z1,col,opt)=>lgExt(pts.map(([x,y])=>[x,y,z0]),[0,0,z1-z0],col,opt);
// 大きいほど増える細部（新しい節の形に共通）
function lgDet(P,len,w,col,lv){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o));
  if(lv>=2)for(const s of[-1,1])B(len*.42,-w*.14,s*w*.5,len*.58,w*.14,s*w*.545,shadeHex(col,.72));
  if(lv>=3){B(len*.84,w*.44,-w*.3,len*.9,w*.56,w*.3,LGC.yel);B(len*.3-w*.05,w*.5,-w*.05,len*.3+w*.05,w*.6,w*.05,LGC.lamp,{glow:1});}
  if(lv>=4)for(let i=0;i<4;i++){const x=len*(.2+i*.17);B(x-w*.06,-w*.4,-w*.66,x+w*.06,-w*.35,-w*.5,'#8a8a80');}
  if(lv>=6)for(let i=0;i<3;i++){const x=len*(.25+i*.25);B(x-w*.04,w*.52,w*.28,x+w*.04,w*.58,w*.34,LGC.lamp,{glow:1});}}
function lgSegStyle(P,st,len,w,col,lv,top){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o));
  if(st==='shell'){const n=3+Math.min(lv,3);P.push(lgCyl('x',0,0,0,w*.3,0,len,8,LGC.dark));
    for(let i=0;i<n;i++){const x0=len*i/n,x1=len*(i+1)/n+len*.02,r=w*(.56-.1*i/n),c=shadeHex(col,.92+.07*(i%2));
      P.push(lgCyl('x',0,w*.02,0,r,x0+len*.01,Math.min(len,x1),10,c));P.push(lgCyl('x',0,w*.02,0,r*1.07,Math.min(len,x1)-len*.045,Math.min(len,x1),10,shadeHex(c,.76)));
      B(x0+len*.3/n,w*.02+r*.9,-w*.05,x0+len*.62/n,w*.02+r*1.2,w*.05,shadeHex(c,1.15));
      if(lv>=1)for(const s of[-1,1])B(x0+len*.45/n-w*.03,-w*.03,s*r*.99-w*.03,x0+len*.45/n+w*.03,w*.03,s*r*.99+w*.03,LGC.bolt);}
    lgDet(P,len,w,col,lv);return;}
  if(st==='frame'){const r=w*.085,c=shadeHex(col,.95),k=2+Math.min(lv,3),m=len/k;
    for(const [y,z] of[[w*.32,w*.3],[w*.32,-w*.3],[-w*.3,w*.3],[-w*.3,-w*.3]])P.push(lgCyl('x',0,y,z,r,0,len,6,c));
    for(let i=0;i<=k;i++){const x=Math.min(len-w*.06,Math.max(w*.06,m*i));B(x-w*.05,-w*.38,-w*.38,x+w*.05,w*.4,w*.38,shadeHex(col,.8));}
    for(let i=0;i<k;i++){const x0=m*i,x1=m*(i+1),u=i%2?1:-1;for(const z of[w*.34,-w*.34])P.push(beamPart([x0,u*w*.3,z],[x1,-u*w*.3,z],w*.08,c));P.push(beamPart([x0,w*.36,u*w*.3],[x1,w*.36,-u*w*.3],w*.07,c));}
    P.push(lgCyl('x',0,0,0,w*.15,len*.08,len*.6,10,LGC.oil));P.push(lgCyl('x',0,0,0,w*.07,len*.55,len*.94,8,LGC.hyd));
    if(lv>=1)P.push(beamPart([len*.05,w*.12,w*.2],[len*.95,w*.12,w*.2],w*.05,'#1c1c1a'));
    lgDet(P,len,w*.8,col,lv);return;}
  if(st==='girder'){B(0,-w*.45,-w*.4,len,w*.45,w*.4,shadeHex(col,.95));B(len*.02,w*.45,-w*.5,len*.98,w*.53,w*.5,shadeHex(col,1.1));B(len*.02,-w*.53,-w*.5,len*.98,-w*.45,w*.5,shadeHex(col,.85));
    const n=2+Math.min(lv,3);for(let i=0;i<n;i++){const x=len*(i+.5)/n,r=Math.min(w*.27,len/n*.32);
      for(const s of[-1,1]){P.push(lgCyl('z',x,0,0,r*1.18,s>0?w*.4:-w*.43,s>0?w*.43:-w*.4,12,shadeHex(col,1.12)));P.push(lgCyl('z',x,0,0,r,s>0?w*.43:-w*.445,s>0?w*.445:-w*.43,12,'#1a1a18'));
        if(i)B(len*i/n-w*.02,-w*.45,s>0?w*.4:-w*.44,len*i/n+w*.02,w*.45,s>0?w*.44:-w*.4,shadeHex(col,.82));}
      for(const s of[-1,1])for(const y of[w*.53,-w*.53])B(x-w*.03,y-w*.01,s*w*.42-w*.03,x+w*.03,y+w*.02,s*w*.42+w*.03,LGC.bolt);}
    lgDet(P,len,w,col,lv);return;}
  if(st==='tele'){const rs=[w*.5,w*.42,w*.34];
    for(let i=0;i<3;i++){const x0=len*i/3,x1=Math.min(len,len*(i+1)/3+len*.04);P.push(lgCyl('x',0,0,0,rs[i],x0,x1,14,i?LGC.hyd:col));P.push(lgCyl('x',0,0,0,rs[i]*1.1,x0,x0+len*.05,14,shadeHex(col,.75)));}
    const nj=8+lv*2;for(let j=0;j<nj;j++){const a=j/nj*Math.PI*2;B(len*.06,Math.cos(a)*rs[0]*.98-w*.05,Math.sin(a)*rs[0]*.98-w*.05,len*.3,Math.cos(a)*rs[0]*.98+w*.05,Math.sin(a)*rs[0]*.98+w*.05,shadeHex(col,1.08));}
    for(const s of[-1,1]){P.push(lgCyl('x',0,0,s*w*.56,w*.06,len*.04,len*.82,8,LGC.oil));for(const x of[.2,.5,.78])B(len*x-w*.03,-w*.08,s>0?w*.48:-w*.62,len*x+w*.03,w*.08,s>0?w*.62:-w*.48,'#8a8a80');}
    lgDet(P,len,w,col,lv);return;}
  if(st==='twin'){for(const s of[-1,1]){const z0=s*w*.26,z1=s*w*.4;P.push(lgXY([[0,-w*.48],[len*.1,-w*.52],[len,-w*.34],[len,w*.34],[len*.1,w*.52],[0,w*.48]],Math.min(z0,z1),Math.max(z0,z1),col));
      P.push(lgXY([[len*.12,w*.44],[len*.96,w*.3],[len*.96,w*.36],[len*.12,w*.5]],s>0?w*.4:-w*.42,s>0?w*.42:-w*.4,shadeHex(col,1.15)));
      P.push(lgCyl('z',len*.5,0,0,w*.15,s>0?w*.4:-w*.415,s>0?w*.415:-w*.4,12,'#1a1a18'));
      for(let k=0;k<3+lv;k++){const x=len*(.15+.7*k/(2+lv));B(x-w*.025,-w*.4,s>0?w*.4:-w*.43,x+w*.025,-w*.35,s>0?w*.43:-w*.4,LGC.bolt);}}
    for(const x of[.06,.94])P.push(lgCyl('z',len*x,0,0,w*.12,-w*.48,w*.48,10,'#8a8a80'));
    P.push(lgCyl('x',0,w*.05,0,w*.14,len*.12,len*.62,10,LGC.oil));P.push(lgCyl('x',0,w*.05,0,w*.07,len*.58,len*.9,8,LGC.hyd));
    P.push(beamPart([len*.14,w*.22,w*.12],[len*.6,w*.24,w*.12],w*.05,'#1c1c1a'));
    lgDet(P,len,w,col,lv);return;}
  lgSeg(P,len,w,col,lv,top);}
// つま先（足首が原点、地面が -fh、x が外向き、z が車体の前後）
function lgToe(P,t,q,fh,col,lv){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o)),ST='#3a3a36',SB='#8a887a';
  if(t==='spike'){P.push(lgCyl('y',0,0,0,q*.55,-fh*.28,fh*.05,12,shadeHex(col,.85)));P.push(lgCyl('y',0,0,0,q*.6,-fh*.3,-fh*.22,12,'#5a5a52'));
    for(let i=0;i<5;i++){const y1=-fh*.28-fh*.72*i/5,y0=-fh*.28-fh*.72*(i+1)/5,r=q*.44*(1-i/5.4)+q*.03;P.push(lgCyl('y',0,y0,0,r,0,y1-y0,10,i>3?SB:ST));}
    P.push(beamPart([q*.2,-fh*.3,0],[q*.62,-fh*.78,0],q*.13,ST));P.push(beamPart([-q*.18,-fh*.3,0],[-q*.42,-fh*.86,0],q*.1,ST));
    if(lv>=2)for(let k=0;k<8;k++){const a=k/8*Math.PI*2;B(Math.cos(a)*q*.58-q*.03,-fh*.2,Math.sin(a)*q*.58-q*.03,Math.cos(a)*q*.58+q*.03,-fh*.14,Math.sin(a)*q*.58+q*.03,LGC.bolt);}
    if(lv>=3)P.push(lgCyl('y',0,0,0,q*.57,-fh*.05,0,12,LGC.yel));return;}
  if(t==='snow'){const e=[];for(let k=0;k<14;k++){const a=k/14*Math.PI*2;e.push([Math.cos(a)*q*.85,-fh,Math.sin(a)*q*1.5]);}P.push(lgExt(e,[0,fh*.28,0],ST));
    for(let k=-3;k<=3;k++)B(-q*.7*Math.sqrt(1-(k/3.6)**2),-fh*.72,k*q*.38-q*.04,q*.7*Math.sqrt(1-(k/3.6)**2),-fh*.62,k*q*.38+q*.04,'#5a5a52');
    B(-q*.3,-fh*.72,-q*.4,q*.3,-fh*.3,q*.4,shadeHex(col,.85));P.push(lgCyl('z',0,-fh*.25,0,q*.18,-q*.46,q*.46,10,LGC.iron));B(-q*.16,-fh*.3,-q*.16,q*.16,0,q*.16,LGC.dark);
    if(lv>=3)for(const z of[-1,1])B(-q*.5,-fh*.72,z*q*1.2-q*.08,q*.5,-fh*.66,z*q*1.2+q*.08,LGC.yel);return;}
  if(t==='hoof'){P.push(lgCyl('y',0,0,0,q*.64,-fh,-fh*.4,14,'#2e2e2a'));P.push(lgCyl('y',0,0,0,q*.52,-fh*.4,fh*.05,12,shadeHex(col,.85)));P.push(lgCyl('y',0,0,0,q*.68,-fh*.46,-fh*.38,14,'#5a5a52'));
    const n=8+lv*2;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;B(Math.cos(a)*q*.6-q*.05,-fh-q*.01,Math.sin(a)*q*.6-q*.05,Math.cos(a)*q*.6+q*.05,-fh*.8,Math.sin(a)*q*.6+q*.05,SB);}
    B(-q*.06,-fh*1.0,-q*.66,q*.06,-fh*.4,q*.66,'#1a1a18');if(lv>=3)P.push(lgCyl('y',0,0,0,q*.535,-fh*.2,-fh*.1,12,LGC.yel));return;}
  if(t==='talon'){B(-q*.36,-fh*.6,-q*.36,q*.36,fh*.05,q*.36,LGC.dark);P.push(lgCyl('y',0,0,0,q*.42,-fh*.7,-fh*.55,12,shadeHex(col,.85)));
    for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,dx=Math.cos(a),dz=Math.sin(a),p0=[dx*q*.3,-fh*.62,dz*q*.3],p1=[dx*q*.9,-fh*.6,dz*q*.9],p2=[dx*q*1.3,-fh*.96,dz*q*1.3];
      P.push(beamPart(p0,p1,q*.22,shadeHex(col,.8)));P.push(beamPart(p1,p2,q*.15,'#2a2826'));P.push(lgCyl('y',p1[0],p1[1],p1[2],q*.13,-q*.1,q*.1,8,LGC.iron));
      if(lv>=2)P.push(beamPart([p0[0],p0[1]+q*.12,p0[2]],[p1[0]*.9,p1[1]+q*.14,p1[2]*.9],q*.07,LGC.hyd));}return;}
  if(t==='crawler'){const Lz=q*1.5,r=fh*.4,yc=-fh+r;
    B(-q*.24,-fh*.62,-Lz*.42,q*.24,-fh*.34,Lz*.42,shadeHex(col,.85));
    for(const z of[-Lz/2,Lz/2])P.push(lgCyl('x',0,yc,z,r,-q*.34,q*.34,12,'#24221f'));
    B(-q*.34,-fh,-Lz/2,q*.34,-fh+r*.32,Lz/2,'#24221f');B(-q*.34,yc+r*.68,-Lz/2,q*.34,yc+r,Lz/2,'#24221f');
    for(const z of[-Lz*.25,0,Lz*.25])P.push(lgCyl('x',0,yc,z,r*.62,-q*.36,q*.36,10,'#4a4a46'));
    const ng=6+lv;for(let k=0;k<ng;k++){const z=-Lz/2+Lz*(k+.5)/ng;B(-q*.35,-fh-q*.02,z-q*.03,q*.35,-fh+q*.02,z+q*.03,'#141412');}
    P.push(lgCyl('x',0,-fh*.25,0,q*.18,-q*.4,q*.4,10,LGC.iron));B(-q*.14,-fh*.3,-q*.14,q*.14,0,q*.14,LGC.dark);
    if(lv>=3)B(-q*.36,-fh*.6,-Lz*.3,q*.36,-fh*.55,-Lz*.1,LGC.yel);return;}}
// ---- 脚：節の形とつま先を反映 ----
{const _lc=legCfg;legCfg=function(){const r=_lc(),g=CFG.legs||{};r.S=[0,1,2].map(i=>Array.isArray(g.S)&&LSEG[g.S[i]]?g.S[i]:'armor');r.toe=LTOE[g.toe]?g.toe:'std';return r;};}
{const _lg=legGeom;legGeom=function(){const G=_lg();if(G.c.toe!=='std'){const nf=LTOE[G.c.toe].fh*G.f;G.hip+=nf-G.fh;G.fh=nf;}return G;};}
{const _b=buildLegMeshes;buildLegMeshes=function(){const M=_b();if(M._lb)return M;const G=legGeom(),{T,len,w}=G,lv=G.c.sz,c=G.c;
  for(let i=0;i<3;i++){const st=c.S[i];if(st!=='armor'){freeMesh(M['s'+i]);const P=[];if(legNew()){if(i===2&&T.foot==='wheel'&&c.toe==='std')legForkP(P,len[2],w[2],G.fh,shadeHex(T.col,.94),st);else legSegP(P,st,len[i],w[i],i?shadeHex(T.col,.96):T.col,i,{nl:!M.nl,up:!T.mj&&T.ang[0]>0});}else lgSegStyle(P,st,len[i],w[i],i?shadeHex(T.col,i===1?.96:.9):T.col,i===2?Math.max(0,lv-1):lv,i<2);M['s'+i]=fillMesh(mkMesh(),P,{});}}
  if(c.toe!=='std'){freeMesh(M.foot);const P=[];lgToe(P,c.toe,w[2],G.fh,T.col,lv);M.foot=fillMesh(mkMesh(),P,{});}
  M._lb=1;return M;};}
// ---- 腕：車体のすぐ外のマスに付ける。カニの腕のように、上腕を上げて前腕を前へ折り返す ----
function armCfg(){const g=CFG.arms||{};return{P:Array.isArray(g.P)?armTurnFix(g.P.filter(p=>p&&isFinite(p.i)&&isFinite(p.j)&&ARMK[p.k]).map(p=>Object.assign({i:p.i|0,j:p.j|0,k:p.k,sz:clamp((p.sz|0)||2,1,5),st:LSEG[p.st]?p.st:'armor',a:clamp(Math.round(+p.a||0),-180,180),t:clamp(Math.round(+p.t||0),-180,180),e:clamp(Math.round(+p.e||0),-180,180),b:clamp(Math.round(p.b==null?45:+p.b),-180,180),w:clamp(Math.round(+p.w||0),-180,180),cp:clamp(Math.round(+p.cp||0),-180,180),cy:clamp(Math.round(+p.cy||0),-180,180),cr:clamp(Math.round(+p.cr||0),-180,180),l0:clamp(p.l0==null?2:p.l0|0,0,4),l1:clamp(p.l1==null?2:p.l1|0,0,4),nl:clamp(p.nl|0,0,4),o:clamp(Math.round((+p.o||0)*4)/4,0,4),mh:clamp(Math.round((+p.mh||0)*4)/4,-4,12),fl:clamp(p.fl==null?2:p.fl|0,0,4),sl:clamp(p.sl==null?1:p.sl|0,0,4),csz:clamp(Math.round((+p.csz||1)*20)/20,0.5,2)},GEARC.LA[p.la]?{la:p.la}:{},GEARC.LA[p.la1]||p.la1==='none'?{la1:p.la1}:{},GEARC.LA[p.las]||(typeof SLV!=='undefined'&&SLV[p.las])||p.las==='same'?{las:p.las}:{},GEARC.LA[p.lat]||(typeof SLV!=='undefined'&&SLV[p.lat])||p.lat==='same'?{lat:p.lat}:{},CLAWS[p.cs]?{cs:p.cs}:{},p.fz?{fz:1}:{},p.fy?{fy:1}:{},gearKeep({pc:p.pc,ac:p.ac,_0:p._0,fx:p.fx}),p.mv?{mv:1}:{})).slice(0,16)):[]};}
// 先端の水平回転（cy）と横回転（cr）は、反対側の腕では鏡写しに回す（作者の指示 2026-12-26）。前は左右とも同じ向きに回していたので、印（mv）のない前のデータは、反対側の腕の角度の正負を裏返して見た目を保つ。左右が同じ角度だった組は、鏡写しにするため裏返さない
function armTurnFix(P){if(P.every(p=>p.mv))return P;const C=P.map(p=>{if(p.mv)return null;const q=armPose(p);if(!q)return null;const m=P.find(o=>o!==p&&!o.mv&&o.i===p.i&&o.j===W-1-p.j),r={};for(const f of['cy','cr'])r[f]=q.ys<0&&!(m&&m[f]===p[f])?-p[f]||0:p[f];return r;});C.forEach((r,n)=>{if(r)Object.assign(P[n],r,{mv:1});});return P;}
// 外向き（腕の付く向き）：車体がどちらの隣にあるか。横を先に見る
const armFlipMsg=(q,k)=>q==='fz'&&(k==='claw'||k==='tubes'||k==='crane')?'。この先端は左右がほとんど同じ形なので、向きを変えたいときは「上下反転」を使ってください':k==='drill'?'。ドリルはどちらから見てもほとんど同じ形なので、見た目はあまり変わりません':''; // 先端の反転が目立たない形のとき
function armDir(i,j){if(hullAt(i,j))return null;if(hullAt(i,j-1))return[0,1];if(hullAt(i,j+1))return[0,-1];if(hullAt(i-1,j))return[1,0];if(hullAt(i+1,j))return[-1,0];return null;}
function armTool(P,k,F,col,lv,ph){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o)),out={},GUN='#3a3a36',STL='#b8bcc0',Y='#d0a02a';
  if(k==='gatling'){P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));B(F*.14,-F*.3,-F*.3,F*.8,F*.3,F*.3,col);B(F*.14,F*.3,-F*.26,F*.7,F*.36,F*.26,shadeHex(col,1.12));
    P.push(lgCyl('z',F*.45,-F*.36,0,F*.22,F*.3,F*.62,14,shadeHex(col,.8)));P.push(beamPart([F*.45,-F*.2,F*.5],[F*.6,-F*.05,F*.3],F*.08,'#7a6a3a'));
    if(lv>=2){B(F*.3,F*.36,-F*.08,F*.5,F*.5,F*.08,GUN);B(F*.46,F*.4,-F*.05,F*.5,F*.46,F*.05,'#6af08a',{em:1,glow:.4});}
    if(lv>=4)for(const s of[-1,1])P.push(lgXY([[F*.1,-F*.42],[F*.86,-F*.36],[F*.86,F*.4],[F*.1,F*.44]],s>0?F*.3:-F*.36,s>0?F*.36:-F*.3,shadeHex(col,.9)));
    const R=[];R.push(lgCyl('x',0,0,0,F*.08,F*.8,F*2.05,8,GUN));for(let b=0;b<6;b++){const a=b/6*Math.PI*2;R.push(lgCyl('x',0,Math.cos(a)*F*.14,Math.sin(a)*F*.14,F*.05,F*.8,F*2.0,8,GUN));}
    for(const x of[1.2,1.85])R.push(lgCyl('x',0,0,0,F*.23,F*x,F*(x+.1),12,LGC.iron));R.push(lgCyl('x',0,0,0,F*.25,F*.8,F*.95,12,shadeHex(col,.85)));out.rot=R;out.tip=F*2.05;return out;}
  if(k==='cannon'){P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));B(F*.14,-F*.32,-F*.3,F*.78,F*.32,F*.3,col);B(F*.7,-F*.26,-F*.26,F*.86,F*.26,F*.26,shadeHex(col,.85));
    P.push(lgCyl('x',0,0,0,F*.15,F*.86,F*1.4,12,GUN));P.push(lgCyl('x',0,0,0,F*.11,F*1.4,F*2.5,12,GUN));B(F*2.5,-F*.13,-F*.17,F*2.74,F*.13,F*.17,'#2a2a28');for(const x of[2.56,2.66])B(F*x,-F*.14,-F*.18,F*(x+.04),F*.14,F*.18,'#141412');
    for(const s of[-1,1])P.push(lgCyl('x',0,-F*.2,s*F*.1,F*.06,F*.86,F*1.3,8,LGC.hyd));
    if(lv>=3){P.push(lgCyl('x',0,0,0,F*.17,F*1.55,F*1.85,12,shadeHex(col,.9)));B(F*.3,F*.32,-F*.1,F*.52,F*.46,F*.1,GUN);}
    if(lv>=5){B(F*.2,F*.32,F*.18,F*.36,F*.42,F*.3,LGC.lamp,{glow:1});for(const s of[-1,1])B(F*.18,-F*.38,s*F*.3,F*.76,F*.38,s*F*.36,shadeHex(col,.92));}
    out.tip=F*2.74;return out;}
  if(k==='missile'){P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));const n=lv>=5?4:lv>=3?3:2,s=F*.82/n;B(F*.14,-F*.44,-F*.44,F*1.12,F*.44,F*.44,col);
    B(F*1.12,-F*.46,-F*.46,F*1.16,F*.46,F*.46,shadeHex(col,.75));
    for(let a=0;a<n;a++)for(let b=0;b<n;b++){const y=-F*.41+s*(a+.5),z=-F*.41+s*(b+.5);P.push(lgCyl('x',0,y,z,s*.38,F*1.16,F*1.18,10,'#141412'));P.push(lgCyl('x',0,y,z,s*.2,F*1.1,F*1.165,8,'#c83a26'));}
    for(const y of[-F*.44,F*.44])for(const z of[-F*.44,F*.44])B(F*.14,y-F*.03,z-F*.03,F*1.12,y+F*.03,z+F*.03,shadeHex(col,1.15));
    if(lv>=2)B(F*.4,F*.44,-F*.25,F*.9,F*.47,F*.25,'#e8e0c0');if(lv>=3)B(F*.2,F*.44,-F*.4,F*.3,F*.52,F*.4,Y);out.tip=F*1.18;return out;}
  if(k==='claw'){P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));
    P.push(lgXY([[F*.1,-F*.34],[F*.95,-F*.42],[F*1.2,-F*.24],[F*1.2,F*.2],[F*.6,F*.4],[F*.1,F*.32]],-F*.28,F*.28,col));
    P.push(lgXY([[F*1.12,-F*.4],[F*2.0,-F*.34],[F*2.16,-F*.24],[F*2.0,-F*.14],[F*1.12,-F*.02]],-F*.19,F*.19,shadeHex(col,.82)));
    for(let k2=0;k2<5;k2++){const x=F*(1.25+k2*.16);B(x,-F*.06-k2*F*.02,-F*.1,x+F*.07,F*.01-k2*F*.02,F*.1,'#d8d4c8');}
    if(lv>=2)for(const [x,y] of[[.4,.3],[.7,.28],[.55,-.1]])P.push(lgCyl('z',F*x,F*y,0,F*.07,F*.27,F*.31,8,shadeHex(col,1.15)));
    if(lv>=3){P.push(lgCyl('x',0,F*.42,0,F*.08,F*.2,F*.75,8,LGC.oil));P.push(lgCyl('x',0,F*.42,0,F*.04,F*.7,F*1.0,6,LGC.hyd));}
    if(lv>=5)for(const x of[.3,.6,.9])P.push(beamPart([F*x,F*.32,0],[F*(x+.06),F*.55,0],F*.06,'#8a8a80'));
    const J=[];J.push(lgXY([[0,-F*.12],[F*.95,-F*.06],[F*1.08,F*.04],[F*.9,F*.16],[0,F*.22]],-F*.18,F*.18,shadeHex(col,.9)));
    for(let k2=0;k2<5;k2++){const x=F*(.15+k2*.16);J.push(boxPart(x,-F*.17+k2*F*.012,-F*.09,x+F*.07,-F*.08,F*.09,'#d8d4c8'));}
    J.push(lgCyl('z',0,0,0,F*.12,-F*.3,F*.3,10,'#8a8a80'));out.jaw=J;out.jp=[F*1.1,F*.12];out.tip=F*2.16;return out;}
  if(k==='sword'){P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));B(F*.14,-F*.18,-F*.18,F*.36,F*.18,F*.18,col);B(F*.36,-F*.24,-F*.42,F*.5,F*.24,F*.42,shadeHex(col,.8));
    P.push(lgXY([[F*.5,-F*.16],[F*2.4,-F*.12],[F*2.9,F*.02],[F*2.4,F*.15],[F*.5,F*.17]],-F*.04,F*.04,STL));
    P.push(lgXY([[F*.5,-F*.2],[F*2.4,-F*.16],[F*2.93,F*.02],[F*2.4,-F*.11],[F*.5,-F*.15]],-F*.02,F*.02,lv>=5?'#ffb050':'#eef0f2',lv>=5?{em:1,glow:.6}:undefined));
    B(F*.6,-F*.02,-F*.045,F*2.2,F*.02,F*.045,'#6a6e72');
    if(lv>=2)for(let k2=0;k2<6;k2++){const x=F*(.8+k2*.25);P.push(lgXY([[x,F*.16],[x+F*.12,F*.16],[x+F*.06,F*.26]],-F*.035,F*.035,STL));}
    if(lv>=3)B(F*.4,F*.24,-F*.08,F*.46,F*.3,F*.08,LGC.yel);out.tip=F*2.9;return out;}
  if(k==='saw'){P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));B(F*.14,-F*.3,-F*.3,F*.66,F*.34,F*.3,col);B(F*.2,F*.34,-F*.2,F*.5,F*.42,F*.2,'#2a2a28');
    P.push(lgCyl('z',F*.4,-F*.05,0,F*.18,F*.3,F*.36,12,'#3a3a36'));P.push(lgCyl('x',0,F*.25,F*.2,F*.05,F*.2,F*.62,8,'#2a2a28'));
    P.push(lgXY([[F*.6,-F*.17],[F*2.2,-F*.13],[F*2.2,F*.13],[F*.6,F*.17]],-F*.04,F*.04,STL));P.push(lgCyl('z',F*2.2,0,0,F*.13,-F*.04,F*.04,12,STL));
    if(lv>=3)P.push(lgXY([[F*.62,F*.18],[F*1.2,F*.16],[F*1.2,F*.24],[F*.62,F*.28]],-F*.07,F*.07,Y));
    const mk=o=>{const C=[];const pt=F*.11,n=Math.floor(F*1.6/pt);for(let q=0;q<n;q++){const x=F*.62+(q+o)*pt;C.push(boxPart(x,F*.13+(x>F*2.2?0:(F*.17-F*.13)*(1-(x-F*.6)/(F*1.6))),-F*.055,x+pt*.5,F*.2+(F*.17-F*.13)*(1-(x-F*.6)/(F*1.6)),F*.055,q%2?'#2a2a28':'#c8c8c0'));C.push(boxPart(x,-F*.2-(F*.17-F*.13)*(1-(x-F*.6)/(F*1.6)),-F*.055,x+pt*.5,-F*.13-(F*.17-F*.13)*(1-(x-F*.6)/(F*1.6)),F*.055,q%2?'#c8c8c0':'#2a2a28'));}
      for(let q=0;q<6;q++){const a=-Math.PI/2+(q+o)/6*Math.PI;C.push(boxPart(F*2.2+Math.cos(a)*F*.15-F*.03,Math.sin(a)*F*.15-F*.03,-F*.055,F*2.2+Math.cos(a)*F*.15+F*.03,Math.sin(a)*F*.15+F*.03,F*.055,q%2?'#2a2a28':'#c8c8c0'));}return C;};
    out.chain=[mk(0),mk(.5)];out.tip=F*2.35;return out;}
  if(k==='drill'){P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));P.push(lgCyl('x',0,0,0,F*.36,F*.14,F*.55,14,col));P.push(lgCyl('x',0,0,0,F*.38,F*.5,F*.58,14,Y));
    if(lv>=3)for(let k2=0;k2<6;k2++){const a=k2/6*Math.PI*2;B(F*.2,Math.cos(a)*F*.36-F*.04,Math.sin(a)*F*.36-F*.04,F*.48,Math.cos(a)*F*.36+F*.04,Math.sin(a)*F*.36+F*.04,shadeHex(col,1.15));}
    const R=[];for(let i=0;i<7;i++){const r=F*.33*(1-i/7.6);R.push(lgCyl('x',0,0,0,r,F*(.58+i*.24),F*(.82+i*.24),12,i%2?'#6a6c6e':'#7a7c7e'));}
    R.push(lgCyl('x',0,0,0,F*.05,F*2.2,F*2.38,6,'#c8c8c0'));
    for(let i=0;i<36;i++){const u=i/36,x=F*(.6+u*1.6),r=F*.34*(1-u*.92),a=u*Math.PI*8;R.push(boxPart(x-F*.05,Math.cos(a)*r-F*.035,Math.sin(a)*r-F*.035,x+F*.05,Math.cos(a)*r+F*.035,Math.sin(a)*r+F*.035,'#c8c8c0'));}
    out.rot=R;out.tip=F*2.38;return out;}
  if(k==='crane'){const C2=Y;P.push(lgCyl('x',0,0,0,F*.3,0,F*.16,14,LGC.iron));B(F*.14,-F*.22,-F*.22,F*.4,F*.22,F*.22,col);
    const Lb=F*1.9;for(const [y,z] of[[F*.16,F*.16],[F*.16,-F*.16],[-F*.16,F*.16],[-F*.16,-F*.16]])P.push(beamPart([F*.4,y,z],[Lb,y*.6,z*.6],F*.06,C2));
    for(let i=0;i<5;i++){const x0=F*.4+(Lb-F*.4)*i/5,x1=F*.4+(Lb-F*.4)*(i+1)/5,s=1-.4*(i/5),s1=1-.4*((i+1)/5);for(const z of[F*.16,-F*.16])P.push(beamPart([x0,(i%2?1:-1)*F*.16*s,z*s],[x1,(i%2?-1:1)*F*.16*s1,z*s1],F*.04,C2));}
    for(const z of[-1,1])B(Lb-F*.05,-F*.12,z*F*.1-F*.02,Lb+F*.12,F*.12,z*F*.1+F*.02,C2);P.push(lgCyl('z',Lb+F*.05,0,0,F*.15,-F*.06,F*.06,12,'#3a3a36'));
    if(lv>=3)B(F*.14,F*.22,-F*.06,F*.4,F*.3,F*.06,LGC.lamp,{glow:1});
    const H=[],hl=F*1.1;H.push(beamPart([0,0,0],[0,-hl,0],F*.025,'#1c1c1a'));H.push(boxPart(-F*.12,-hl-F*.24,-F*.08,F*.12,-hl,F*.08,C2));
    H.push(beamPart([0,-hl-F*.24,0],[0,-hl-F*.42,0],F*.06,'#5a5a52'));H.push(beamPart([0,-hl-F*.42,0],[F*.12,-hl-F*.5,0],F*.06,'#5a5a52'));H.push(beamPart([F*.12,-hl-F*.5,0],[F*.18,-hl-F*.38,0],F*.05,'#5a5a52'));
    out.hook=H;out.tip=Lb+F*.05;return out;}
  return out;}
// 腕の先端（作り直し・作者の希望 2026-12-15）：実物の機械を手本に、継ぎ手・油圧・ボルト・配管・灯り・警告の帯などを足したメカらしい形。F＝大きさ、lv＝細部の段階
// ---- 腕のハサミ11種類（作者の希望 2026-12-15：実物のカニのハサミを手本に、メカらしく組み替えた形） ----
// 手のひら・指は面取りした八角形の断面をつないだ殻。継ぎ目の帯・ボルト・回る軸と六角ナット・油圧の筒・歯（刃）・とげ（装甲の鋲）で機械にする
const CLAWS={mud:{n:'鋭い歯のハサミ',sm:'ノコギリガザミ風'},box:{n:'平たいハサミ',sm:'細かい歯の板'},swim:{n:'泳ぐカニの細いハサミ',sm:'長い手首'},stone:{n:'黒い先の太いハサミ',sm:'イシガニ風'},
  king:{n:'丸く太いハサミ',sm:'タラバガニ風'},small:{n:'小さな丸いハサミ',sm:'なめらか'},crush:{n:'砕く太いハサミ',sm:'大きなかぎ爪'},joint:{n:'大きな関節のハサミ',sm:'太い手首付き'},
  comb:{n:'細長い櫛歯のハサミ',sm:'細かい歯'},stub:{n:'ずんぐりしたハサミ',sm:'短い指'},long:{n:'長い腕のハサミ',sm:'タカアシガニ風'},
  // 機械化したカニのハサミ（作者の写真 2026-12-23。形は js/claw-std.js の clawMech、m＝その中の名前）
  x_mud:{n:'機械のノコギリバサミ',sm:'鋭い歯・油圧',m:'mud'},x_box:{n:'機械の下向きバサミ',sm:'下へ折れた指',m:'box'},x_king:{n:'機械の丸太バサミ',sm:'太い指と大きな歯',m:'king'},x_crush:{n:'機械の砕きバサミ',sm:'油圧2本',m:'crush'},
  x_stone:{n:'機械の黒爪バサミ',sm:'太い下あご',m:'stone'},x_swim:{n:'機械の細長バサミ',sm:'長短の歯',m:'swim'},x_comb:{n:'機械の櫛歯バサミ',sm:'骨組みのかご',m:'comb'},x_long:{n:'機械の長腕バサミ',sm:'鋼の長い指先',m:'long'},
  x_small:{n:'機械の小バサミ',sm:'電動機つき',m:'small'},x_joint:{n:'機械の二節バサミ',sm:'大きなピンの節',m:'joint'},x_stub:{n:'機械の短バサミ',sm:'球の手首',m:'stub'}};
const CLAWGRP=[['ハサミの形',k=>!CLAWS[k].m],['機械化したカニのハサミ',k=>CLAWS[k].m]];
// 形の数値：palm＝手のひら（[x,y,上下の半分,厚みの半分]）、pre＝手首側の節、po＝下の固定指、da＝上の動く指（piv＝軸の位置、a＝向き、b＝曲がり、l＝長さ、w/h＝根元と先の太さ）
const CLAWD={
 mud:{palm:[[.28,0,.2,.17],[.45,.01,.33,.23],[.78,.03,.39,.26],[1.08,.01,.37,.25],[1.27,-.05,.29,.21]],po:{p:[1.24,-.15],a:-4,b:20,l:1.0,w:[.15,.025],h:[.13,.03]},da:{piv:[1.2,.17],a:0,b:-30,l:1.1,w:[.14,.022],h:[.12,.03]},teeth:'sharp',tex:'gran',tip:'ivory'},
 box:{palm:[[.28,0,.2,.1],[.48,.02,.35,.13],[.85,.05,.42,.14],[1.15,.01,.38,.13]],po:{p:[1.12,-.2],a:-14,b:30,l:.72,w:[.13,.02],h:[.1,.025]},da:{piv:[1.1,.17],a:6,b:-52,l:.8,w:[.12,.02],h:[.09,.025]},teeth:'comb',tex:'scale',crest:1,tip:'col'},
 swim:{pre:[[.16,0,.34,.34],[.9,0,.34,.34]],palm:[[.92,0,.34,.28],[1.25,.03,.4,.31],[1.65,.02,.38,.3],[1.9,-.02,.32,.26]],po:{p:[1.88,-.14],a:-4,b:12,l:1.7,w:[.15,.03],h:[.15,.035]},da:{piv:[1.84,.18],a:2,b:-18,l:1.78,w:[.15,.03],h:[.15,.035]},teeth:'fine',tex:'rib',tip:'ivory'},
 stone:{palm:[[.28,0,.22,.19],[.5,.03,.42,.26],[.85,.05,.5,.3],[1.15,0,.46,.28],[1.3,-.08,.36,.24]],po:{p:[1.28,-.24],a:6,b:18,l:.72,w:[.18,.04],h:[.15,.05]},da:{piv:[1.24,.2],a:-4,b:-36,l:.82,w:[.17,.035],h:[.14,.045]},teeth:'molar',tex:'gran2',tip:'black'},
 king:{palm:[[.28,0,.24,.22],[.5,.02,.44,.35],[.85,.05,.5,.4],[1.15,0,.44,.36],[1.32,-.05,.34,.28]],po:{p:[1.3,-.16],a:-12,b:12,l:.92,w:[.17,.05],h:[.15,.05]},da:{piv:[1.3,.2],a:8,b:-26,l:.96,w:[.16,.045],h:[.14,.045]},teeth:'molar',tex:'tuber',tip:'col',spine:1},
 small:{palm:[[.28,0,.18,.17],[.44,.02,.29,.23],[.74,.02,.31,.24],[.95,0,.27,.21]],po:{p:[.94,-.12],a:-22,b:28,l:.55,w:[.1,.03],h:[.09,.03]},da:{piv:[.92,.14],a:20,b:-58,l:.66,w:[.1,.025],h:[.09,.025]},teeth:'none',tex:'none',tip:'ivory'},
 crush:{palm:[[.28,0,.24,.22],[.42,0,.46,.33],[.9,.03,.52,.36],[1.16,0,.48,.34]],po:{p:[1.14,-.3],a:-6,b:12,l:.56,w:[.18,.08],h:[.15,.08]},da:{piv:[1.1,.32],a:8,b:-72,l:.88,w:[.17,.03],h:[.14,.035]},teeth:'crush',tex:'none',tip:'ivory'},
 joint:{pre:[[.16,0,.34,.34],[.36,0,.35,.31],[.68,.02,.37,.3],[.84,0,.29,.25]],palm:[[.86,0,.2,.17],[1.1,.03,.29,.21],[1.38,0,.26,.2]],po:{p:[1.37,-.12],a:-22,b:26,l:.62,w:[.1,.02],h:[.09,.025]},da:{piv:[1.35,.14],a:18,b:-56,l:.72,w:[.1,.02],h:[.09,.025]},teeth:'none',tex:'none',tip:'ivory'},
 comb:{pre:[[.16,0,.34,.34],[.6,0,.34,.34]],palm:[[.62,0,.3,.24],[1.0,.02,.34,.25],[1.45,.02,.34,.25],[1.8,0,.3,.23]],po:{p:[1.8,-.12],a:0,b:4,l:1.9,w:[.12,.035],h:[.12,.035]},da:{piv:[1.76,.15],a:-1,b:-7,l:1.95,w:[.12,.035],h:[.12,.035]},teeth:'comb',tex:'rib',tip:'col',bspine:1},
 stub:{palm:[[.28,0,.2,.19],[.36,.03,.3,.27],[.66,.02,.3,.25],[.84,0,.26,.21]],po:{p:[.83,-.1],a:-26,b:30,l:.46,w:[.1,.03],h:[.09,.03]},da:{piv:[.8,.12],a:24,b:-66,l:.56,w:[.1,.025],h:[.09,.025]},teeth:'none',tex:'none',tip:'ivory',knob:1},
 long:{pre:[[.16,0,.34,.34],[1.6,0,.34,.34]],palm:[[1.62,0,.36,.3],[1.95,.03,.46,.34],[2.35,.02,.44,.33],[2.65,-.04,.36,.28]],po:{p:[2.62,-.2],a:-6,b:12,l:1.4,w:[.2,.05],h:[.18,.05]},da:{piv:[2.58,.22],a:4,b:-20,l:1.48,w:[.2,.05],h:[.18,.05]},teeth:'bead',tex:'gran',tip:'col'}};
// ハサミ（指）の長さ fl と袖（手首からハサミまでの筒）の長さ sl（作者の希望 2026-12-15）
const CLAWFL=[.6,.8,1,1.3,1.7],CLAWSN=['短い','ふつう','長い','とても長い','いちばん長い'],CLAWSD=[-1,0,.5,1,1.8];
function clawBuild(P,J,cs,col,lv,P0,fl,sl){const D0=CLAWD[cs]||CLAWD.mud,D=Object.assign({},D0,{crest:0,spine:0,bspine:0,tex:D0.tex==='rib'?'rib':'none'}), // 外側のとげといぼは付けない（作者の指示）
  R=Math.PI/180,c8=.36,DK='#2a2a28',BK='#1c1c1a',IV='#e6e0cc',BL='#8a887a',pd=shadeHex(col,.78),pl=shadeHex(col,1.1);
  {const fm=CLAWFL[fl==null?2:fl]||1;D.po=Object.assign({},D.po,{l:D.po.l*fm});D.da=Object.assign({},D.da,{l:D.da.l*fm});
   const li=sl==null?1:sl;let ds=CLAWSD[li]||0;const sh=r=>[r[0]+ds].concat(r.slice(1));
   if(D.pre){const x0=D.pre[0][0],Lp=D.pre[D.pre.length-1][0]-x0;if(ds<0)ds=-Lp*.5;const k=(Lp+ds)/Lp;D.pre=D.pre.map(r=>[x0+(r[0]-x0)*k].concat(r.slice(1)));}
   else if(ds<0)ds=0;
   if(ds){D.palm=D.palm.map(sh);D.po=Object.assign({},D.po,{p:[D.po.p[0]+ds,D.po.p[1]]});D.da=Object.assign({},D.da,{piv:[D.da.piv[0]+ds,D.da.piv[1]]});}D.sleeve=D.pre?0:ds;}
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  // 断面のつながり：S＝[{c:[x,y,z],t:[接線],w,h,col}]
  const SQ=[...Array(12)].map((_,i)=>{const q=(i+.5)/12*Math.PI*2,c=Math.cos(q),s2=Math.sin(q);return[Math.sign(c)*Math.pow(Math.abs(c),.6),Math.sign(s2)*Math.pow(Math.abs(s2),.6)];});
  const sec=(s,k)=>{const n=[-s.t[1],s.t[0],0],u=SQ[k];return add(s.c,add(mul(n,u[0]*s.w*(s.su||1)),[0,0,u[1]*s.h*(s.su||1)]));};
  const loft=(L,S,cap0,cap1)=>{const f=[];for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1],ref=mul(add(a.c,b.c),.5),cl=a.col;for(let k=0;k<12;k++){const q=[sec(a,k),sec(a,(k+1)%12),sec(b,(k+1)%12),sec(b,k)];f.push(polyFace(q,cl,ref));}}
    const cp=(s,d)=>{const r=[];for(let k=0;k<12;k++)r.push(sec(s,k));f.push(polyFace(r,s.col,add(s.c,mul([s.t[0],s.t[1],0],-d*.05))));};
    if(cap0!==false)cp(S[0],-1);if(cap1!==false)cp(S[S.length-1],1);L.push(partOf(f));};
  const tang=pts=>pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const t=nrm([b[0]-a[0],b[1]-a[1],0]);return t;});
  const fromRows=(rows,cl)=>{const pts=rows.map(r=>[r[0],r[1],0]),T=tang(pts);return rows.map((r,i)=>({c:pts[i],t:T[i],w:r[2],h:r[3],col:cl}));};
  // 曲がった指：根元p、向きa（度）、曲がりb、長さl。先の色を分ける
  const finger=(p,F,tipc)=>{const N=10,S=[];let x=p[0],y=p[1];for(let i=0;i<=N;i++){const u=i/N,a=(F.a+F.b*u)*R;if(i){const ap=(F.a+F.b*(u-.5/N))*R;x+=Math.cos(ap)*F.l/N;y+=Math.sin(ap)*F.l/N;}
      const e=Math.pow(u,1.3),w=F.w[0]+(F.w[1]-F.w[0])*e,h=F.h[0]+(F.h[1]-F.h[0])*e;S.push({c:[x,y,0],t:[Math.cos(a),Math.sin(a),0],w:i===N?.004:w,h:i===N?.004:h,col:u>=.7&&tipc?tipc:shadeHex(col,1.06)});}return S;};
  const at=(S,u)=>{const f=u*(S.length-1),i=Math.min(S.length-2,Math.floor(f)),k=f-i,a=S[i],b=S[i+1];return{c:add(mul(a.c,1-k),mul(b.c,k)),t:nrm(add(mul(a.t,1-k),mul(b.t,k))),w:a.w*(1-k)+b.w*k,h:a.h*(1-k)+b.h*k};};
  const nOf=s=>[-s.t[1],s.t[0],0];
  // 円すい・筒（どの向きでも）
  const tube=(L,a,b,r0,r1,n,cl,o)=>{const d=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),up=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],e1=nrm(crs(d,up)),e2=crs(d,e1),f=[],ref=mul(add(a,b),.5),A=[],B=[];
    for(let i=0;i<n;i++){const q=i/n*Math.PI*2,v=add(mul(e1,Math.cos(q)),mul(e2,Math.sin(q)));A.push(add(a,mul(v,r0)));B.push(add(b,mul(v,Math.max(r1,.0005))));}
    for(let i=0;i<n;i++){const j=(i+1)%n;f.push(polyFace([A[i],A[j],B[j],B[i]],cl,ref));}f.push(polyFace(A.slice(),cl,ref));if(r1>.001)f.push(polyFace(B.slice(),cl,ref));L.push(partOf(f,o));};
  const hexz=(L,x,y,z0,z1,r,cl)=>L.push(lgCyl('z',x,y,0,r,z0,z1,6,cl));
  const band=(L,S,u,cl)=>{const a=at(S,u-.02),b=at(S,u+.02);loft(L,[Object.assign(a,{su:1.045,col:cl}),Object.assign(b,{su:1.045,col:cl})]);};
  // 歯：指の内側の縁に並べる。sd＝内側の向き（+1：上、-1：下）
  const teeth=(L,S,sd,type,u0,u1)=>{if(type==='none')return;const cnt=type==='fine'?16:type==='comb'?14:type==='sharp'?7:type==='bead'?11:type==='molar'?5:2;
    for(let i=0;i<cnt;i++){const u=u0+(u1-u0)*(i+.5)/cnt,s=at(S,u),n=mul(nOf(s),sd),base=add(s.c,mul(n,s.w*.82)),sz=s.w;
      if(type==='sharp'){const big=i%3===1?1.5:1;tube(L,base,add(base,add(mul(n,sz*.75*big),mul(s.t,-sz*.25))),sz*.32*big,.004,5,IV);}
      else if(type==='fine'||type==='comb'){tube(L,base,add(base,add(mul(n,sz*(type==='comb'?.7:.5)),mul(s.t,sz*.12))),sz*.2,.003,4,type==='comb'?'#d8d4c4':IV);}
      else if(type==='bead'){tube(L,add(base,mul(n,-.01)),add(base,mul(n,sz*.35)),sz*.24,sz*.16,8,IV);}
      else if(type==='molar'){tube(L,add(base,mul(n,-.01)),add(base,mul(n,sz*.3)),sz*.34,sz*.22,7,IV);}
      else if(type==='crush'){tube(L,add(base,mul(n,-.01)),add(base,mul(n,sz*.45)),sz*.55,sz*.38,8,IV);}}};
  // 手のひら（と手首側の節）
  let palm=fromRows(D.palm,col);
  let jx=0,sv=null;
  if(D.pre){const Q=P0||P,pre=fromRows(D.pre,pd);loft(Q,pre);band(Q,pre,.5,DK);const e=D.pre[D.pre.length-1];jx=e[0];sv=[D.pre[0][0],jx,Math.max(...D.pre.map(r=>Math.max(r[2],r[3])))*2];
    // ハサミの根元の関節（作者の希望）：筒の先の締め付けの輪と、ハサミ側の受けの輪
    Q.push(lgCyl('x',0,e[1],0,Math.max(e[2],e[3])*1.08,jx-.07,jx,14,DK));for(let k=0;k<10;k++){const a=k/10*Math.PI*2,r=Math.max(e[2],e[3])*1.1;Q.push(boxPart(jx-.06,e[1]+Math.cos(a)*r-.02,Math.sin(a)*r-.02,jx-.02,e[1]+Math.cos(a)*r+.02,Math.sin(a)*r+.02,BL));}
    P.push(lgCyl('x',0,e[1],0,Math.max(e[2],e[3])*1.02,jx,jx+.07,14,'#4a4c4e'));
    for(let k=0;k<3;k++){const s=at(pre,.2+k*.3);for(const z of[-1,1])hexz(Q,s.c[0],s.c[1],z*s.h*.98,z*(s.h+.025),.025,BL);}
    if(0){for(let k=0;k<26;k++){const s=at(pre,.04+k*.037),q=k*2.4,n=nOf(s),v=[0,0,1],p=add(s.c,add(mul(n,Math.cos(q)*s.w*.9),mul(v,Math.sin(q)*s.h*.9)));tube(P,p,add(p,add(mul(n,Math.cos(q)*.03),mul(v,Math.sin(q)*.03))),.018,.006,5,pl);}}
    if(0){const s=at(pre,.75),n=nOf(s),b=add(s.c,mul(n,s.w*.9));tube(P,b,add(b,add(mul(n,.16),mul(s.t,.08))),.035,.004,6,pl);}}
  // 手首側の節がないものは、付け根の太さ（手首と同じ）から手のひらへ太さをつなぐ
  if(!D.pre&&D.sleeve>0){sv=[.16,.16+D.sleeve,.68];}
  // 袖は手首側の部品に入れ、ハサミはその先で曲がる・大きさを変える（作者の希望 2026-12-16）
  if(!D.pre&&D.sleeve>0){const Q=P0||P,sv=fromRows([[.16,0,.34,.34],[.16+D.sleeve,0,.34,.34]],pd);loft(Q,sv);band(Q,sv,.5,DK);if(P0)jx=.16+D.sleeve;}
  if(!D.pre){const a=palm[1],sx=D.sleeve||0;loft(P,[{c:[.16+sx,0,0],t:[1,0,0],w:.34,h:.34,col},{c:[.31+sx,0,0],t:[1,0,0],w:.34,h:.34,col},{c:a.c,t:a.t,w:Math.max(a.w*.98,.05),h:Math.max(a.h*.98,.05),col}],true,false);}
  loft(P,palm);
  // 手のひらの横の装甲板（少し浮かせた明るい板）
  for(const [u0,u1] of[[.1,.46],[.54,.92]]){const S2=[];for(let k=0;k<=4;k++){const s=at(palm,u0+(u1-u0)*k/4);S2.push({c:s.c,t:s.t,w:s.w*.62,h:s.h*1.035+.008,col:pl});}loft(P,S2);}
  // 継ぎ目の帯とボルト
  for(const u of[.06,.5])band(P,palm,u,DK);
  for(const u of[.06,.5]){const s=at(palm,u),n=nOf(s);for(const k of[-.5,0,.5])for(const z of[-1,1])hexz(P,s.c[0]+.03,s.c[1]+n[1]*k*s.w,z*s.h*1.03,z*(s.h*1.03+.022),.022,BL);}
  // 手のひらの表面：うろこの鋲・つぶつぶ・いぼ・あばら
  const side=(fn,nu,nv,uu,vv)=>{for(let a=0;a<nu;a++)for(let b=0;b<nv;b++){const u=uu[0]+(uu[1]-uu[0])*(a+.5)/nu,s=at(palm,u),k=vv[0]+(vv[1]-vv[0])*(b+.5)/nv;fn(s,k,a,b);}};
  if(D.tex==='scale')side((s,k,a,b)=>{const n=nOf(s),y=s.c[1]+n[1]*k*s.w*(1-c8),x=s.c[0]+(b%2)*.025;for(const z of[-1,1])hexz(P,x,y,z*s.h*.98,z*(s.h+.016),.028,a%2?pl:shadeHex(col,1.2));},11,6,[.12,.92],[-.85,.85]);
  if(D.tex==='gran'||D.tex==='gran2')side((s,k)=>{const n=nOf(s),y=s.c[1]+n[1]*k*s.w*(1-c8);for(const z of[-1,1])tube(P,[s.c[0],y,z*s.h*.97],[s.c[0],y,z*(s.h+.02)],.017,.01,5,D.tex==='gran2'?shadeHex(col,.6):pl);},D.tex==='gran2'?9:7,D.tex==='gran2'?3:4,D.tex==='gran2'?[.5,.95]:[.1,.9],D.tex==='gran2'?[.3,.95]:[-.8,.8]);
  if(D.tex==='tuber'){side((s,k,a,b)=>{const n=nOf(s),y=s.c[1]+n[1]*k*s.w*(1-c8);for(const z of[-1,1]){const p=[s.c[0]+(a%2)*.04,y,z*s.h*.96],L2=(a+b)%3?.07:.11;tube(P,p,add(p,[0,n[1]*.01,z*L2]),.045,.006,6,(a+b)%3?pl:shadeHex(col,1.25));}},6,4,[.12,.9],[-.8,.8]);
    for(let a=0;a<6;a++){const s=at(palm,.12+a*.15),n=nOf(s);for(const sd of[1,-1]){const p=add(s.c,mul(n,sd*s.w*.95));tube(P,p,add(p,mul(n,sd*.1)),.045,.006,6,pl);}}}
  if(D.tex==='rib')for(const k of[-.55,0,.55])for(const z of[-1,1]){const a=at(palm,.08),b=at(palm,.92);P.push(beamPart([a.c[0],a.c[1]+nOf(a)[1]*k*a.w,z*a.h*1.0],[b.c[0],b.c[1]+nOf(b)[1]*k*b.w,z*b.h*1.0],.025,pd));}
  if(D.crest)for(let a=0;a<7;a++){const s=at(palm,.08+a*.13),n=nOf(s),p=add(s.c,mul(n,s.w*.92)),big=a===2||a===5?1.6:1;tube(P,p,add(p,add(mul(n,.11*big),mul(s.t,.05))),.04*big,.004,5,pl);}
  if(D.bspine){const s=at(palm,.15),n=nOf(s),p=add(s.c,mul(n,s.w*.9));tube(P,p,add(p,add(mul(n,.1),mul(s.t,-.04))),.03,.004,5,pl);}
  if(D.knob){const s=at(palm,.15);loft(P,[{c:add(s.c,[-.06,.04,0]),t:[1,0,0],w:.02,h:.02,col:pl},{c:add(s.c,[.0,.04,0]),t:[1,0,0],w:s.w*.95,h:s.h*1.05,col:pl},{c:add(s.c,[.12,.04,0]),t:[1,0,0],w:s.w*.8,h:s.h*.9,col:pl}]);}
  // 下の固定指
  const tc=D.tip==='black'?'#24221e':D.tip==='ivory'?'#d8d2bc':null,po=finger(D.po.p,D.po,tc);
  const pr=at(palm,.98);loft(P,[{c:pr.c,t:pr.t,w:pr.w*.85,h:pr.h*.9,col},{c:po[0].c,t:po[0].t,w:po[0].w*1.1,h:po[0].h*1.05,col}],false,false);
  loft(P,po);teeth(P,po,1,D.teeth,.08,.82);band(P,po,.12,DK);
  if(D.spine)for(let a=0;a<4;a++){const s=at(po,.15+a*.18),n=nOf(s),p=add(s.c,mul(n,-s.w*.9));tube(P,p,add(p,add(mul(n,-.07),mul(s.t,.03))),.03,.004,5,pl);}
  // 回る軸：太いピン・両側の六角ナット・座金
  const pv=D.da.piv,th=Math.max(D.da.h[0],.08)*1.25;P.push(lgCyl('z',pv[0],pv[1],0,.07,-th-.04,th+.04,12,'#4a4c4e'));
  for(const z of[-1,1]){P.push(lgCyl('z',pv[0],pv[1],0,.085,z*th,z*(th+.015),14,'#6a6c6a'));hexz(P,pv[0],pv[1],z*(th+.015),z*(th+.05),.05,'#8a8a80');}
  // 油圧の筒：手のひらの上で、動く指の後ろの腕木を押す
  const h0=at(palm,.18),h1=at(palm,.7),up0=add(h0.c,mul(nOf(h0),h0.w+.06)),up1=add(h1.c,mul(nOf(h1),h1.w+.06));
  tube(P,up0,up1,.055,.055,10,'#34322c');
  // 棒の先は、手のひらの前のてこの箱に入る（箱は動く指の軸の真上）
  const hz=at(palm,.92),hn=nOf(hz),hb=add(hz.c,mul(hn,hz.w+.05));tube(P,up1,hb,.03,.03,8,'#b9b7ae');
  {const f=[],q=[[-.055,-.09],[-.085,.0],[-.05,.05],[.04,.05],[.075,-.01],[.075,-.09]].map(([x,y])=>add(hb,add(mul(hz.t,x),mul(hn,y)))),z=.062;f.push(polyFace(q.map(v=>[v[0],v[1],z]),pd,hb),polyFace(q.map(v=>[v[0],v[1],-z]),pd,hb));q.forEach((a,i)=>{const b=q[(i+1)%q.length];f.push(polyFace([[a[0],a[1],z],[b[0],b[1],z],[b[0],b[1],-z],[a[0],a[1],-z]],pd,hb));});P.push(partOf(f));hexz(P,hb[0],hb[1],-z-.022,z+.022,.026,BL);}
  
  for(const p of[up0,up1])P.push(boxPart(p[0]-.04,p[1]-.07,-.05,p[0]+.04,p[1]-.02,.05,DK));
  tube(P,add(up0,[0,0,.07]),add(add(up1,[0,0,.07]),[.0,.02,0]),.014,.014,5,BK);
  if(lv>=3){const s=at(palm,.4),p=add(s.c,mul(nOf(s),s.w+.02));P.push(boxPart(p[0]-.04,p[1],-.04-s.h*.5,p[0]+.04,p[1]+.04,.04-s.h*.5,DK));P.push(boxPart(p[0]-.03,p[1]+.04,-.03-s.h*.5,p[0]+.03,p[1]+.07,.03-s.h*.5,LGC.lamp,{em:1,glow:.6}));}
  // 動く上の指（軸が原点）
  const da=finger([0,0],D.da,tc);da[0].w*=1.15;da[0].h*=1.1;
  loft(J,[{c:[-.16,-.02,0],t:[1,0,0],w:D.da.w[0]*.7,h:D.da.h[0]*.8,col:pd},{c:[0,0,0],t:da[0].t,w:D.da.w[0]*1.2,h:D.da.h[0]*1.1,col}],true,false);loft(J,da);teeth(J,da,-1,D.teeth,.08,.82);band(J,da,.14,DK);
  if(D.spine||D.crest)for(let a=0;a<4;a++){const s=at(da,.15+a*.18),n=nOf(s),p=add(s.c,mul(n,s.w*.9));tube(J,p,add(p,add(mul(n,.08),mul(s.t,.03))),.032,.004,5,pl);}
  if(D.tex==='gran2')for(let a=0;a<5;a++){const s=at(da,.1+a*.1),n=nOf(s),p=add(s.c,mul(n,s.w*.9));tube(J,p,add(p,mul(n,.025)),.02,.01,5,shadeHex(col,.6));}
  if(lv>=3)for(const z of[-1,1])for(let k=0;k<4;k++){const s=at(da,(cs==='stone'?.4:.22)+k*.04);J.push(boxPart(s.c[0]-.015,s.c[1]-s.w*.6,z>0?s.h*.98:-s.h*.98-.01,s.c[0]+.015,s.c[1]+s.w*.6,z>0?s.h*.98+.01:-s.h*.98,k%2?BK:LGC.yel));}
  hexz(J,0,0,-th-.06,th+.06,.04,'#8a8a80');
  // 細部の作り込み（作者の指示 2026-12-23「古い方もディティールアップして」。形・関節・大きさは変えない。js/claw-std.js）
  clawFine(P,J,P0||P,{cs,palm,po,da,sv,pre:D.pre,dx:D.sleeve||0,pv,th,up0,up1,at,nOf,teeth:D.teeth},col,lv);
  const tip=finger(D.po.p,D.po,null);return{jx,sv,jp:pv,palm:palm.map(q=>({c:q.c.slice(),t:q.t.slice(),w:q.w,h:q.h})),tip:Math.max(tip[tip.length-1].c[0],D.da.piv[0]+D.da.l*.95)};}
function clawScale(L,F){for(const p of L){for(const f of p.faces){f.v=f.v.map(v=>[v[0]*F,v[1]*F,v[2]*F]);f.fc=f.fc.map(v=>v*F);}p.cx*=F;p.cy*=F;p.cz*=F;}return L;}
function armTool2(P,k,F,col,lv,cs,fl,sl){const out={},GUN='#3a3a36',DK='#2a2a28',IR=LGC.iron,STL='#b8bcc0',Y=LGC.yel,BK='#1c1c1a',RB='#262624',pd=shadeHex(col,.8),pl=shadeHex(col,1.12),T=Math.PI*2;
  const bx=(L,x0,y0,z0,x1,y1,z1,c,o)=>L.push(boxPart(F*x0,F*y0,F*z0,F*x1,F*y1,F*z1,c,o)),B=(...a)=>bx(P,...a);
  const cx=(L,x0,x1,r,y,z,n,c)=>L.push(lgCyl('x',0,F*y,F*z,F*r,F*x0,F*x1,n||12,c));
  const cz=(L,x,y,r,z0,z1,n,c)=>L.push(lgCyl('z',F*x,F*y,0,F*r,F*z0,F*z1,n||12,c));
  const cy=(L,x,z,r,y0,y1,n,c)=>L.push(lgCyl('y',F*x,0,F*z,F*r,F*y0,F*y1,n||12,c));
  const cone=(L,x0,x1,r0,r1,y,z,n,c)=>{const f=[],ref=[F*(x0+x1)/2,F*y,F*z],R=(x,r,a)=>[F*x,F*(y+Math.cos(a)*r),F*(z+Math.sin(a)*r)],c0=[],c1=[];
    for(let i=0;i<n;i++){const a=i/n*T,b=(i+1)/n*T;f.push(polyFace(r1>1e-4?[R(x0,r0,a),R(x0,r0,b),R(x1,r1,b),R(x1,r1,a)]:[R(x0,r0,a),R(x0,r0,b),R(x1,0,0)],c,ref));c0.push(R(x0,r0,a));c1.push(R(x1,r1,a));}
    if(r0>1e-4)f.push(polyFace(c0,c,ref));if(r1>1e-4)f.push(polyFace(c1,c,ref));L.push(partOf(f));};
  const XY=(L,pts,z0,z1,c,o)=>L.push(lgXY(pts.map(([x,y])=>[F*x,F*y]),F*z0,F*z1,c,o));
  const bm=(L,a,b,w,c)=>L.push(beamPart(a.map(v=>v*F),b.map(v=>v*F),F*w,c));
  const ring=(L,x,r,n,y,z,s,c)=>{for(let i=0;i<n;i++){const a=i/n*T+.2,yy=y+Math.cos(a)*r,zz=z+Math.sin(a)*r;bx(L,x,yy-s,zz-s,x+s*1.3,yy+s,zz+s,c||LGC.bolt);}};
  const lamp=(L,x,y,z,s)=>{bx(L,x-s*1.3,y-s*1.3,z-s*1.3,x+s*1.3,y+s*.2,z+s*1.3,DK);bx(L,x-s,y,z-s,x+s,y+s*.9,z+s,LGC.lamp,{em:1,glow:.6});};
  const stripes=(L,x0,x1,y0,y1,z,n,th)=>{const w=(x1-x0)/n;for(let i=0;i<n;i++)bx(L,x0+i*w,y0,z,x0+(i+1)*w,y1,z+th,i%2?BK:Y);};
  const hose=(L,pts,w,c)=>{for(let i=0;i<pts.length-1;i++)bm(L,pts[i],pts[i+1],w,c||BK);};
  // 手首の継ぎ手：回る台座・締め付けボルト・油圧の継ぎ口
  cx(P,0,.1,.34,0,0,18,IR);cx(P,.1,.16,.4,0,0,18,pd);ring(P,.16,.33,12,0,0,.022);cx(P,.16,.3,.31,0,0,16,DK);
  for(const s of[-1,1]){cy(P,.24,s*.2,.045,.28,.4,8,Y);cy(P,.24,s*.2,.03,.4,.46,8,STL);}
  if(k==='gatling'){
    // 機関部：面取りの箱、上の駆動モーター、横の弾倉ドラムと給弾のシュート、照準器
    XY(P,[[.3,-.34],[1.02,-.34],[1.1,-.26],[1.1,.28],[1.02,.36],[.3,.36]],-.3,.3,col);B(.36,.36,-.24,.98,.4,.24,pl);
    for(let i=0;i<6;i++)B(.42+i*.09,.4,-.2,.46+i*.09,.44,.2,DK);ring(P,1.1,.24,8,0,0,.018);
    cx(P,.38,.72,.12,.5,.0,12,GUN);cx(P,.72,.78,.14,.5,0,12,IR);for(let i=0;i<4;i++)cx(P,.42+i*.07,.45+i*.07,.135,.5,0,12,DK);
    cz(P,.66,-.1,.36,-.36-.42,-.36,20,pd);cz(P,.66,-.1,.38,-.8,-.77,20,IR);cz(P,.66,-.1,.38,-.39,-.36,20,IR);
    for(let i=0;i<8;i++){const a=i/8*T;bx(P,.66+Math.cos(a)*.3-.02,-.1+Math.sin(a)*.3-.02,-.81,.66+Math.cos(a)*.3+.02,-.1+Math.sin(a)*.3+.02,-.79,LGC.bolt);}
    bx(P,.5,-.18,-.82,.82,-.02,-.8,Y);
    for(let i=0;i<4;i++){const a=.55+i*.1;bm(P,[a,-.38+i*.02,-.4],[a+.08,-.32,-.3],.07,GUN);}
    B(.4,.44,.14,.66,.58,.3,DK);B(.66,.46,.17,.7,.56,.27,'#5fe0e8',{em:1,glow:.5});
    if(lv>=3){lamp(P,.9,.44,-.22,.035);stripes(P,.32,.6,-.36,-.3,.3,5,.01);}
    if(lv>=5){for(const s of[-1,1])XY(P,[[.36,-.3],[1.0,-.3],[1.0,.3],[.36,.3]],s>0?.32:-.38,s>0?.38:-.32,shadeHex(col,.92));}
    // 回る部分：7本の砲身、2か所の留め具、先の消炎の輪
    const R=[];cx(R,1.1,1.24,.26,0,0,16,GUN);ring(R,1.24,.2,7,0,0,.02);
    for(let b=0;b<7;b++){const a=b/7*T,y=Math.cos(a)*.16,z=Math.sin(a)*.16;cx(R,1.24,2.4,.048,y,z,8,DK);cx(R,2.38,2.46,.056,y,z,8,BK);}
    cx(R,1.24,2.42,.07,0,0,8,GUN);for(const x of[1.55,2.0])cx(R,x,x+.08,.24,0,0,14,IR);cx(R,2.32,2.4,.25,0,0,14,pd);
    out.rot=R;out.tip=F*2.46;return out;}
  if(k==='cannon'){
    // 砲架と防盾：ボルト留めの装甲、後座の油圧、照準の窓、同軸の機関銃、段々の砲身、排煙器、穴あきの砲口制退器
    B(.3,-.36,-.34,.9,.34,.34,col);XY(P,[[.9,-.4],[1.14,-.3],[1.14,.3],[.9,.4]],-.38,.38,pl);
    for(const [y,z] of[[-.3,-.3],[-.3,.3],[.3,-.3],[.3,.3],[0,-.32],[0,.32]])B(1.13,y-.025,z-.025,1.16,y+.025,z+.025,LGC.bolt);
    B(.34,.34,-.3,.86,.42,.3,pd);for(let i=0;i<5;i++)B(.38+i*.1,.42,-.26,.42+i*.1,.46,.26,DK);
    for(const s of[-1,1]){cx(P,.5,1.3,.065,-.22,s*.14,10,LGC.oil);cx(P,1.3,1.62,.04,-.22,s*.14,8,LGC.hyd);}
    B(.4,.1,.36,.84,.3,.5,DK);B(.84,.14,.4,.88,.26,.48,'#3a8aff',{em:1,glow:.5});B(.84,.16,.4,.89,.2,.46,'#aee0ff',{em:1,glow:.7});
    cx(P,1.14,1.6,.035,.22,.26,8,BK);cx(P,1.14,1.24,.06,.22,.26,8,DK);
    cx(P,1.14,1.5,.17,0,0,14,GUN);cx(P,1.5,2.1,.135,0,0,14,DK);cx(P,2.1,2.35,.165,0,0,14,GUN);cx(P,2.35,3.0,.12,0,0,14,DK);
    for(const x of[1.7,1.9])cx(P,x,x+.03,.145,0,0,14,IR);
    B(3.0,-.16,-.2,3.3,.16,.2,BK);for(const x of[3.06,3.16])for(const s of[-1,1])B(x,-.1,s*.2-(s>0?0:.01),x+.06,.1,s*.2+(s>0?.01:0),'#5a5a56');B(3.3,-.17,-.21,3.32,.17,.21,GUN);
    if(lv>=3){lamp(P,.6,.46,.2,.035);stripes(P,.3,.86,-.36,-.3,.34,6,.01);B(.36,-.4,-.2,.8,-.36,.2,DK);}
    if(lv>=5){for(const s of[-1,1]){XY(P,[[.3,-.4],[.96,-.44],[1.08,-.3],[1.08,.3],[.96,.44],[.3,.4]],s>0?.38:-.46,s>0?.46:-.38,shadeHex(col,.9));for(const x of[.45,.7,.95])B(x,.3,s*.46-(s>0?0:.01),x+.04,.34,s*.46+(s>0?.01:0),LGC.bolt);}}
    out.tip=F*3.32;return out;}
  if(k==='missile'){
    // 箱型の発射機：骨組みの枠・6本（大きいほど9・12本）の筒とふた・後ろの排気口・上のレーダー・つり下げ金具・警告の札
    const n=lv>=5?4:3,m=lv>=3?3:2,h=.9,w=.84,sy=h/m,sz=w/n,x0=.32,x1=1.5;
    B(x0,-h/2,-w/2,x1,h/2,w/2,col);for(const [y,z] of[[-1,-1],[-1,1],[1,-1],[1,1]])B(x0-.02,y*h/2-.035,z*w/2-.035,x1+.02,y*h/2+.035,z*w/2+.035,pl);
    for(let i=0;i<4;i++){const x=x0+.1+i*(x1-x0-.2)/3;B(x,-h/2-.02,-w/2-.02,x+.05,h/2+.02,w/2+.02,pd);}
    for(let a=0;a<m;a++)for(let b=0;b<n;b++){const y=-h/2+sy*(a+.5),z=-w/2+sz*(b+.5),r=Math.min(sy,sz)*.38;B(x1,y-r*1.15,z-r*1.15,x1+.03,y+r*1.15,z+r*1.15,DK);
      if((a+b)%3===0){cx(P,x1-.04,x1+.02,r,y,z,10,BK);cone(P,x1-.02,x1+.06,r*.8,.001,y,z,10,'#c83a26');}else{cx(P,x1+.02,x1+.05,r*.95,y,z,10,'#8a8c80');B(x1+.05,y-r*.2,z-.01,x1+.06,y+r*.2,z+.01,Y);}}
    B(x0-.06,-h/2+.05,-w/2+.05,x0,h/2-.05,w/2-.05,DK);for(let i=0;i<5;i++)B(x0-.07,-h/2+.1+i*.16,-w/2+.08,x0-.05,-h/2+.14+i*.16,w/2-.08,'#5a5a56');
    B(.6,h/2,-.18,1.1,h/2+.08,.18,DK);cy(P,.85,0,.14,h/2+.08,h/2+.16,14,'#e8e4d4');
    for(const x of[.5,1.3])for(const s of[-1,1]){B(x-.03,h/2,s*.3-.03,x+.03,h/2+.1,s*.3+.03,IR);}
    B(.5,-.2,w/2,1.2,.1,w/2+.01,'#e8e0c0');B(.52,-.18,w/2+.01,.7,.08,w/2+.015,'#c83a26');stripes(P,.5,1.2,-.3,-.24,w/2,8,.012);
    if(lv>=3){lamp(P,1.35,h/2,.3,.035);for(const s of[-1,1])hose(P,[[.3,-.1,s*.2],[.4,-.3,s*.4],[.6,-.4,s*.43]],.03);}
    out.tip=F*(x1+.06);return out;}
  if(k==='claw'){const P2=[],J=[],B0=[],ck=CLAWS[cs]?cs:'mud',r=CLAWS[ck].m?clawMech(P2,J,CLAWS[ck].m,col,lv,B0,fl,sl):clawBuild(P2,J,ck,col,lv,B0,fl,sl);if(B0.length){out.base=P.splice(0).concat(clawScale(B0,F));out.jx=r.jx*F;}P.push(...clawScale(P2,F));out.jaw=clawScale(J,F);out.jp=[r.jp[0]*F,r.jp[1]*F];if(r.sv)out.sv={x0:r.sv[0]*F,x1:r.sv[1]*F,w:r.sv[2]*F,pre:!!B0.length};out.palm=r.palm.map(q=>({c:q.c.map(v=>v*F),t:q.t,w:q.w*F,h:q.h*F}));out.tip=r.tip*F;return out;}
  if(k==='claw0'){
    // 油圧のハサミ：ボルト留めの手の甲、太いピン、動かす油圧の筒、下の固定あご（歯とゴムのつかみ面）
    XY(P,[[.3,-.36],[.95,-.42],[1.22,-.26],[1.22,.22],[.9,.4],[.3,.34]],-.3,.3,col);XY(P,[[.36,.34],[.88,.38],[1.1,.24],[.4,.3]],-.24,.24,pl);
    for(const [x,y] of[[.45,.1],[.75,.1],[1.0,.05],[.45,-.2],[.75,-.24]])for(const s of[-1,1])B(x-.025,y-.025,s*.3-(s>0?0:.012),x+.025,y+.025,s*.3+(s>0?.012:0),LGC.bolt);
    cz(P,1.12,.12,.13,-.33,.33,14,IR);cz(P,1.12,.12,.08,-.36,.36,10,STL);
    cx(P,.42,.95,.075,.44,0,10,LGC.oil);cx(P,.95,1.16,.042,.44,0,8,LGC.hyd);cz(P,.42,.44,.06,-.1,.1,8,DK);
    // 下の固定あご
    XY(P,[[1.1,-.42],[1.9,-.36],[2.28,-.2],[2.12,-.12],[1.1,-.06]],-.2,.2,pd);XY(P,[[1.6,-.38],[2.0,-.32],[2.28,-.2],[1.9,-.22]],-.21,.21,shadeHex(col,.7));
    for(let i=0;i<6;i++){const x=1.2+i*.15;XY(P,[[x,-.07],[x+.09,-.07],[x+.045,.03]],-.11,.11,STL);}B(1.15,-.1,-.16,2.0,-.07,.16,RB);
    for(let i=0;i<4;i++)B(1.3+i*.18,-.44,-.12,1.36+i*.18,-.4,.12,DK);
    if(lv>=3){lamp(P,.6,.42,.22,.03);stripes(P,1.25,1.75,-.44,-.36,.2,6,.01);}
    if(lv>=5)for(const s of[-1,1])hose(P,[[.4,.3,s*.25],[.8,.48,s*.18],[1.1,.4,s*.12]],.035);
    // 動く上のあご（ピンの位置が原点）
    const J=[],jx=0;bx(J,-.06,-.12,-.2,1.0,.1,.2,shadeHex(col,.9));XY(J,[[0,.1],[.7,.14],[1.12,.04],[1.0,-.08],[0,-.12]],-.18,.18,col);XY(J,[[.7,.14],[1.16,.02],[1.0,-.06]],-.19,.19,shadeHex(col,.7));
    for(let i=0;i<6;i++){const x=.12+i*.15;XY(J,[[x,-.12],[x+.09,-.12],[x+.045,-.22]],-.1,.1,STL);}bx(J,.05,-.15,-.15,.9,-.12,.15,RB);
    for(const s of[-1,1])bx(J,.1,-.08,s*.2-(s>0?0:.01),.9,.06,s*.2+(s>0?.01:0),pd);cz(J,0,0,.14,-.22,.22,12,IR);
    out.jaw=J;out.jp=[F*1.12,F*.12];out.tip=F*2.28;return out;}
  if(k==='sword'){
    // 振動剣：鍔と動力の箱（光る帯）・面取りの刃・樋（みぞ）・根元の鋸歯・刃先が光る（大きいほど）
    B(.3,-.24,-.22,.62,.24,.22,col);B(.36,.24,-.16,.58,.3,.16,DK);for(let i=0;i<3;i++)B(.38+i*.07,.3,-.12,.42+i*.07,.32,.12,'#5fe0e8',{em:1,glow:.5});
    XY(P,[[.62,-.3],[.74,-.36],[.8,-.3],[.8,.3],[.74,.36],[.62,.3]],-.44,.44,pd);for(const s of[-1,1])B(.66,-.05,s*.44-(s>0?0:.02),.78,.05,s*.44+(s>0?.02:0),Y);
    cx(P,.8,.92,.14,0,0,12,IR);
    const EG=lv>=5?'#ffb050':'#eef2f4',eo=lv>=5?{em:1,glow:.6}:undefined;
    XY(P,[[.92,-.2],[2.8,-.14],[3.3,.0],[2.8,.17],[.92,.2]],-.035,.035,STL);XY(P,[[.92,-.2],[2.8,-.14],[3.3,0],[3.34,0],[2.82,-.17],[.92,-.24]],-.012,.012,EG,eo);
    for(const s of[-1,1])XY(P,[[1.0,-.11],[2.6,-.07],[2.6,.06],[1.0,.09]],s>0?.035:-.045,s>0?.045:-.035,'#7a7e82');
    for(let i=0;i<5;i++){const x=1.0+i*.14;XY(P,[[x,.2],[x+.12,.19],[x+.06,.28]],-.03,.03,STL);}
    for(const x of[1.1,1.5])for(const s of[-1,1])B(x-.02,-.02,s*.035-(s>0?0:.01),x+.02,.02,s*.035+(s>0?.01:0),LGC.bolt);
    if(lv>=3){lamp(P,.45,.3,.18,.025);stripes(P,.3,.6,-.24,-.18,.22,5,.01);}
    out.tip=F*3.34;return out;}
  if(k==='saw'){
    // チェーンソー：放熱ひれの付いた動力の箱・排気管・刃の板（リベット）・覆い・鎖の受け
    B(.3,-.32,-.3,.86,.34,.3,col);for(let i=0;i<7;i++)B(.34+i*.075,.34,-.26,.37+i*.075,.44,.26,pd);B(.3,-.32,.3,.86,.2,.34,DK);
    cx(P,.46,.86,.05,-.2,.36,8,GUN);cx(P,.86,.96,.07,-.2,.36,8,BK);
    cz(P,.98,0,.24,-.12,.12,16,pd);for(let i=0;i<6;i++){const a=i/6*T;B(.98+Math.cos(a)*.18-.02,Math.sin(a)*.18-.02,.12,.98+Math.cos(a)*.18+.02,Math.sin(a)*.18+.02,.135,LGC.bolt);}
    XY(P,[[.9,-.18],[2.5,-.14],[2.5,.14],[.9,.18]],-.035,.035,STL);cz(P,2.5,0,.14,-.035,.035,14,STL);
    for(let i=0;i<7;i++)for(const s of[-1,1])B(1.05+i*.2,-.02,s*.035-(s>0?0:.006),1.09+i*.2,.02,s*.035+(s>0?.006:0),'#6a6e72');
    B(.86,-.26,-.06,1.02,-.18,.06,DK);B(.9,.2,-.14,1.2,.3,.14,Y);
    if(lv>=3){lamp(P,.5,.44,.2,.03);stripes(P,.3,.8,-.32,-.26,.3,6,.01);}
    const mk=o=>{const C=[],pt=.11,n=Math.floor(1.6/pt);for(let q=0;q<n;q++){const x=.92+(q+o)*pt;for(const sg of[1,-1]){const y0=sg>0?.14:-.21,y1=sg>0?.21:-.14;bx(C,x,y0,-.05,x+pt*.55,y1,.05,q%2?BK:'#c8c8c0');if(q%2)bx(C,x+pt*.1,sg>0?y1:y0-.03,-.02,x+pt*.4,sg>0?y1+.03:y0,.02,'#e8e8e0');}}
      for(let q=0;q<7;q++){const a=-Math.PI/2+(q+o)/7*Math.PI,r=.17;bx(C,2.5+Math.cos(a)*r-.03,Math.sin(a)*r-.03,-.05,2.5+Math.cos(a)*r+.03,Math.sin(a)*r+.03,.05,q%2?BK:'#c8c8c0');}return C;};
    out.chain=[mk(0),mk(.5)];out.tip=F*2.68;return out;}
  if(k==='drill'){
    // 掘削ドリル：放熱ひれの付いたモーター・ボルト留めの減速機・継ぎ手の首・らせんの刃と先の超硬の歯（回る）
    cx(P,.3,.8,.4,0,0,18,col);for(let i=0;i<6;i++)cx(P,.36+i*.07,.39+i*.07,.44,0,0,18,pd);cx(P,.8,.9,.46,0,0,18,IR);ring(P,.9,.4,12,0,0,.025);
    cx(P,.9,1.0,.34,0,0,16,Y);cx(P,1.0,1.08,.28,0,0,16,DK);
    for(const s of[-1,1]){B(.4,s*.44-.06,-.08,.78,s*.44+.06,.08,DK);hose(P,[[.5,s*.5,0],[.7,s*.56,0],[.9,s*.42,0]],.04);}
    if(lv>=3){lamp(P,.55,.46,.2,.03);}
    const R=[];cone(R,1.08,2.7,.3,.04,0,0,14,'#6a6c6e');cx(R,1.08,1.2,.32,0,0,14,'#4a4c4e');
    for(let i=0;i<60;i++){const u=i/60,x=1.12+u*1.5,r=.33*(1-u*.88)+.04,a=u*T*4.5;for(const ph of[0,Math.PI]){const y=Math.cos(a+ph)*r,z=Math.sin(a+ph)*r;bx(R,x-.04,y-.035,z-.035,x+.04,y+.035,z+.035,i%5?'#a8aaac':'#d0d2d4');}}
    for(let i=0;i<4;i++){const a=i/4*T;bx(R,2.6,Math.cos(a)*.05-.02,Math.sin(a)*.05-.02,2.78,Math.cos(a)*.05+.02,Math.sin(a)*.05+.02,'#e8e4c8');}cone(R,2.7,2.86,.05,.001,0,0,8,'#e8e4c8');
    out.rot=R;out.tip=F*2.86;return out;}
  if(k==='crane'){
    // 伸縮クレーン：3段の箱の腕・伸ばす油圧・先の滑車・巻き上げの胴とワイヤー・フック（真下に下がる）
    B(.3,-.24,-.22,.7,.26,.22,col);cz(P,.5,.32,.14,-.2,.2,14,DK);cz(P,.5,.32,.15,-.12,.12,14,'#8a8a80');for(const s of[-1,1])cz(P,.5,.32,.16,s*.2-(s>0?0:.03),s*.2+(s>0?.03:0),14,IR);
    B(.7,-.18,-.17,1.5,.18,.17,Y);B(1.5,-.15,-.14,2.15,.15,.14,shadeHex(Y,.92));B(2.15,-.12,-.11,2.6,.12,.11,shadeHex(Y,.85));for(const x of[1.46,2.11])B(x,-.19,-.18,x+.06,.19,.18,DK);
    for(let i=0;i<5;i++)B(.8+i*.14,.18,-.1,.86+i*.14,.19,.1,BK);
    cx(P,.62,1.2,.06,-.26,0,10,LGC.oil);cx(P,1.2,1.7,.035,-.26,0,8,LGC.hyd);
    cz(P,2.62,0,.14,-.12,.12,14,DK);for(const s of[-1,1])XY(P,[[2.5,-.14],[2.78,-.1],[2.78,.12],[2.5,.16]],s>0?.11:-.14,s>0?.14:-.11,Y);
    hose(P,[[.5,.46,0],[1.6,.22,0],[2.62,.15,0]],.012,'#1c1c1a');
    if(lv>=3){lamp(P,2.4,.12,0,.03);stripes(P,2.2,2.6,-.12,-.08,.11,6,.008);}
    const H=[],hl=1.1;bm(H,[0,0,0],[0,-hl,0],.02,BK);bm(H,[-.04,0,0],[-.04,-hl,0],.02,BK);
    bx(H,-.14,-hl-.3,-.09,.14,-hl,.09,Y);cz(H,0,-hl-.08,.07,-.1,.1,10,DK);for(let i=0;i<4;i++)bx(H,-.145,-hl-.28+i*.07,-.09,.145,-hl-.25+i*.07,.09,i%2?BK:Y);
    bm(H,[0,-hl-.3,0],[0,-hl-.46,0],.07,'#5a5a52');bm(H,[0,-hl-.46,0],[.14,-hl-.56,0],.07,'#5a5a52');bm(H,[.14,-hl-.56,0],[.2,-hl-.42,0],.06,'#5a5a52');bm(H,[-.02,-hl-.36,0],[.12,-hl-.4,0],.02,'#c8c8c0');
    out.hook=H;out.tip=F*2.62;return out;}
  return out;}
const ARMMC={};let ARMSTD=true; // 腕を作り直した形（js/arm-std.js・arm-tips.js）で描く。false＝前の形（見比べる用）
// 特大・超特大の腕：上腕の背に通路と手すり、横にケーブルの束と点検ふた、両端に警告の帯（小物は元の大きさ）
function armBig(P,len,w,col,sz,seg){if(sz<4)return;const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o)),y=w*.5;
  for(const x of[len*.06,len*.9])for(let k=0;k<5;k++)B(x+k*w*.03,y*.3,-w*.56,x+k*w*.03+w*.015,y*.95,-w*.54,k%2?'#1c1c1a':LGC.yel);
  for(let k=0;k<3;k++){const zz=w*(.38+k*.05);P.push(lgCyl('x',0,-y*.2-k*.04,zz,.035,len*.12,len*.86,6,k===1?'#8a3020':'#1c1c1a'));}for(let k=0;k<4;k++){const x=len*(.18+k*.2);B(x,-y*.32,w*.36,x+.04,-y*.04,w*.5,'#5a5a50');}
  B(len*.3,-y*.55,-w*.56,len*.5,-y*.15,-w*.54,shadeHex(col,1.12));for(const [a,b] of[[.3,-.55],[.5,-.55],[.3,-.15],[.5,-.15]])B(len*a-.03,y*b-.03,-w*.57,len*a+.03,y*b+.03,-w*.555,LGC.bolt);
  if(seg===0&&sz>=5){const yt=w*.56;B(len*.12,yt,-w*.3,len*.82,yt+.05,w*.3,'#4a4a44');for(let k=0;k<12;k++)B(len*(.13+k*.058),yt+.05,-w*.28,len*(.13+k*.058)+.02,yt+.06,w*.28,'#2a2a28');
    for(const s of[-1,1]){for(let k=0;k<5;k++){const x=len*(.14+k*.17);B(x,yt,s*w*.3-.02,x+.04,yt+.9,s*w*.3+.02,'#c8a020');}B(len*.14,yt+.86,s*w*.3-.025,len*.82,yt+.92,s*w*.3+.025,'#c8a020');B(len*.14,yt+.45,s*w*.3-.015,len*.82,yt+.49,s*w*.3+.015,'#c8a020');}
    for(const x of[len*.14,len*.82])B(x-.05,yt+.92,-.05,x+.05,yt+1.0,.05,LGC.lamp,{glow:1});}
  if(sz>=5)for(let k=0;k<3;k++){const x=len*(.25+k*.25);B(x-.06,-y*.98,-.08,x+.06,-y*.9,.08,'#ffa040',{em:1,glow:.4});}}
// 腕の武装（回転機関砲・大砲・ミサイルポッド）の先にも、塗りの材質を重ねる（作者の指示 2026-12-18）。色・模様・汚れは描くときに付く
const ARMWK=new Set(['gatling','cannon','missile']);
function armMatOf(p){const v=p&&p.pc;return v&&typeof v==='object'&&ARMWK.has(p.k)&&v.m&&v.m!=='plain'&&MATS[v.m]?v.m:'';}
function armMatOn(P,m,col){if(!m)return;for(const q of P){if(!q||q.em||q.win||q.glass||!q.faces)continue;for(const f of q.faces){if(!Array.isArray(f.c))continue;const c=f.c.map(x=>x/255),mx=Math.max(...c),mn=Math.min(...c);
  if(mx>0.16&&(mx-mn)/mx>0.17&&lumA(f.c)<=0.72*255)f.pk=1;}matOnPart(q,m,col);}}
function armMeshes(p){const key=[p.k,p.sz,p.st,p.la||'',p.la1||'',p.l0,p.l1,p.nl,p.o||0,ARMTV,p.k==='claw'?(p.cs||'mud')+(p.fl==null?2:p.fl)+(p.sl==null?1:p.sl)+(p.las||''):p.lat||'',armMatOf(p),ARLITE?'軽':''].join('|');if(ARMMC[key])return ARMMC[key];
  const f=ARMSZF[p.sz],lv=ARMLV[p.sz],col='#6a6a52',len=[2.0*f*ARMLM[p.l0==null?2:p.l0],1.6*f*ARMLM[p.l1==null?2:p.l1]],w=[.62*f,.54*f],M={len,w,f,nl:ARMNL[p.nl|0]*f},mk=fn=>{const P=[];fn(P);return fillMesh(mkMesh(),P,{});};
  M.mount=mk(P=>{if(ARMSTD)return armMount(P,p,f,col);const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o));B(-.08*f,-.62*f,-.62*f,.1*f,.62*f,.62*f,shadeHex('#5e5c42',.88));
    for(const s of[-1,1])for(const t of[-1,1])B(.1*f,s*.5*f-.05*f,t*.5*f-.05*f,.14*f,s*.5*f+.05*f,t*.5*f+.05*f,LGC.bolt);
    P.push(lgCyl('x',0,0,0,.5*f,.1*f,.3*f,16,shadeHex(col,.82)));for(const ax of['x','y','z'])P.push(lgCyl(ax,ax==='x'?0:.42*f,0,0,.36*f,ax==='x'?.22*f:-.36*f,ax==='x'?.62*f:.36*f,14,LGC.iron));
    if(p.sz>=2){P.push(lgCyl('x',0,0,0,.52*f,.28*f,.32*f,16,LGC.yel));P.push(beamPart([.05*f,.4*f,.3*f],[.4*f,.3*f,.36*f],.06*f,'#1c1c1a'));}
    if(p.sz>=3){B(0,.52*f,-.7*f,.62*f,.62*f,.7*f,shadeHex(col,.9));for(const s of[-1,1])B(0,-.1*f,s*.62*f,.5*f,.62*f,s*.7*f,shadeHex(col,.86));B(.5*f,.62*f,-.08*f,.58*f,.7*f,.08*f,LGC.lamp,{glow:1});}
    if(p.sz>=4){const r=.62*f;for(let k=0;k<12;k++){const a=k/12*Math.PI*2;B(.1*f,Math.cos(a)*r*.82-.025*f,Math.sin(a)*r*.82-.025*f,.13*f,Math.cos(a)*r*.82+.025*f,Math.sin(a)*r*.82+.025*f,LGC.bolt);}
      for(const s of[-1,1]){P.push(lgCyl('x',0,-.45*f,s*.42*f,.1*f,-.05*f,.5*f,10,'#5a5c54'));B(-.02*f,-.62*f,s*.3*f-.06*f,.04*f,-.5*f,s*.3*f+.06*f,LGC.yel);}
      B(-.06*f,-.2*f,-.66*f,.08*f,.2*f,-.62*f,'#2a2a28');for(let k=0;k<4;k++)B(-.06*f,-.18*f+k*.1*f,-.665*f,.08*f,-.14*f+k*.1*f,-.66*f,LGC.yel);}
    if(p.sz>=5){for(const s of[-1,1])B(.5*f,.62*f,s*.6*f-.04*f,.56*f,.86*f,s*.6*f+.04*f,'#c8a020');B(.5*f,.84*f,-.62*f,.56*f,.88*f,.62*f,'#c8a020');
      for(const s of[-1,1])B(.2*f,-.66*f,s*.44*f-.06*f,.5*f,-.6*f,s*.44*f+.06*f,LGC.lamp,{glow:1});for(let k=0;k<5;k++)B(-.04*f,-.55*f+k*.12*f,.66*f,.12*f,-.53*f+k*.12*f,.7*f,'#8a8a80');}});
  M.s0=mk(P=>{if(ARMSTD)return armSeg(P,p.st,len[0],w[0],f,col,lv,p.sz,0,!!p.la);lgSegStyle(P,p.st,len[0],w[0],col,lv,true);armBig(P,len[0],w[0],col,p.sz,0);});M.s1=mk(P=>{if(ARMSTD)return armSeg(P,p.st,len[1],w[1],f,shadeHex(col,.95),lv,p.sz,1,p.la1!=='none'&&!!(p.la1||p.la));lgSegStyle(P,p.st,len[1],w[1],shadeHex(col,.95),lv,true);armBig(P,len[1],w[1],col,p.sz,1);});
  M.j1=mk(P=>(ARMSTD?arJoint:lgJoint)(P,w[0]*.46,w[0],ARMSTD?p.sz:lv,true,col));M.j2=mk(P=>(ARMSTD?arJoint:lgJoint)(P,w[1]*.4,w[1],ARMSTD?p.sz:lv,false,col));
  {const a0=p.la||'',a1=p.la1==='none'?'':p.la1||a0;if(a0||a1)M.la=[a0?armLaMesh(a0,0,len[0],w[0]):null,a1?armLaMesh(a1,1,len[1],w[1]):null];}
  // 車体から離して付けるときの支え（作者の希望）：車体に留めた台座・上下2本の箱桁・斜めの筋かい・点検の足場
  if(p.o>0)M.strut=mk(P=>{if(ARMSTD)return armStrut(P,p.o,f,col,p.sz);const o=p.o,B=(x0,y0,z0,x1,y1,z1,c,q)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,q)),h=.5*f,t=.13*f,dk=shadeHex('#5e5c42',.8);
    B(-o-.1*f,-.7*f,-.7*f,-o+.02*f,.7*f,.7*f,dk);for(const a of[-1,1])for(const b of[-1,1])B(-o+.02*f,a*.55*f-.05*f,b*.55*f-.05*f,-o+.07*f,a*.55*f+.05*f,b*.55*f+.05*f,LGC.bolt);
    for(const y of[-h,h])for(const z of[-.42*f,.42*f])B(-o,y-t,z-t,-.06*f,y+t,z+t,shadeHex('#6a6a52',.9));
    for(const z of[-.42*f,.42*f])P.push(beamPart([-o+.05*f,-h,z],[-.1*f,h,z],.09*f,LGC.dark));
    const n=Math.max(1,Math.round(o/(.6*f)));for(let k=0;k<=n;k++){const x=-o+(o-.06*f)*k/n;B(x-.05*f,-h,-.42*f,x+.05*f,h,.42*f,shadeHex('#6a6a52',.8));}
    for(let k=0;k<Math.max(2,Math.round(o/(.35*f)));k++){const x=-o+.1*f+k*.35*f;if(x>-.12*f)break;B(x,-h-t*1.2,-.12*f,x+.18*f,-h-t,.12*f,k%2?LGC.dark:LGC.yel);}
    if(p.sz>=2){for(const z of[-.42*f,.42*f])P.push(lgCyl('x',0,h+t+.05*f,z*.6,.04*f,-o,-.1*f,8,LGC.oil));B(-o*.5-.04*f,h+t,-.06*f,-o*.5+.04*f,h+t+.06*f,.06*f,LGC.lamp,{em:1,glow:.6});}});
  // 付け根を伸ばす筒（太い筒・継ぎ目の帯・油圧の配管）
  if(M.nl>0)M.neck=mk(P=>{if(ARMSTD)return armNeck(P,M.nl,f,col,p.sz);const L0=.3*f,L1=.42*f+M.nl,nb=Math.max(1,Math.ceil(M.nl/(.5*f)));P.push(lgCyl('x',0,0,0,.38*f,L0,L1,16,shadeHex(col,.88)));for(let k=0;k<=nb;k++){const x=L0+(L1-L0)*k/nb;P.push(lgCyl('x',0,0,0,.41*f,x-.03*f,x+.03*f,16,LGC.dark));}
    for(const s of[-1,1])P.push(lgCyl('x',0,.3*f,s*.24*f,.045*f,L0,L1,8,LGC.oil));P.push(boxPart(L0,.36*f,-.06*f,L1,.42*f,.06*f,LGC.yel));});
  const P=[],TF=ARMTV>=2?armTool2:armTool,o=TF(P,p.k,f*(p.k==='claw'&&ARMTV<2?1.45:1.2),col,lv,p.cs,p.fl,p.sl);armMatOn(P,armMatOf(p),col);M.tool=fillMesh(mkMesh(),P,{});M.tip=o.tip||f*2;
  // 袖（手首からハサミまでの筒）の装甲（作者の希望 2026-12-16）。'same'＝前腕と同じ
  {const a1=p.la1==='none'?'':p.la1||p.la||'',ks=p.las==='same'?a1:p.las||'';if(p.k==='claw'&&ks&&(GEARC.LA[ks]||SLV[ks])&&o.sv&&o.sv.x1-o.sv.x0>0.08){M.las=SLV[ks]?slvMesh(ks,o.sv.x1-o.sv.x0,o.sv.w):armLaMesh(ks,-1,o.sv.x1-o.sv.x0,o.sv.w);M.lasX=o.sv.x0;M.lasPre=o.sv.pre;}
   if(p.k==='claw'&&ks&&(GEARC.LA[ks]||SLV[ks])&&o.palm&&o.palm.length>1)M.lap=palmArmorMesh(ks,o.palm);
   // ハサミ以外の先端の装甲（作者の指示 2026-12-23）。形をかぶせる所は js/arm-tips.js の arPalm
   const kt=p.lat==='same'?a1:p.lat||'';if(p.k!=='claw'&&kt&&(GEARC.LA[kt]||SLV[kt])&&typeof armTipCover==='function')M.lap=armTipCover(p.k,kt,f*1.2);}
  M.jx=o.jx||0;if(o.base)M.base=fillMesh(mkMesh(),o.base,{});if(o.rot)M.rot=fillMesh(mkMesh(),o.rot,{});if(o.jaw){M.jaw=fillMesh(mkMesh(),o.jaw,{});M.jp=o.jp;}if(o.slide){M.slide=fillMesh(mkMesh(),o.slide,{});M.st=o.st;}if(o.chain)M.chain=o.chain.map(c=>fillMesh(mkMesh(),c,{}));if(o.hook)M.hook=fillMesh(mkMesh(),o.hook,{});
  M.barrel=mk(P=>P.push(lgCyl('x',0,0,0,.11*f,0,1,10,LGC.oil)));M.rod=mk(P=>P.push(lgCyl('x',0,0,0,.055*f,0,1,8,LGC.hyd)));if(ARMSTD)armRamMeshes(M,f,mk);
  return ARMMC[key]=M;}
function armPose(p){const d=armDir(p.i,p.j);if(!d)return null;const mx=d[0]>0?p.i-L/2:d[0]<0?p.i+1-L/2:p.i+.5-L/2,mz=d[1]>0?p.j-W/2:d[1]<0?p.j+1-W/2:p.j+.5-W/2;
  const th=Math.atan2(-d[1],d[0]),Zw=[Math.sin(th),0,Math.cos(th)],side=d[1]!==0,Tv=side?[FRONT,0,0]:[0,0,mz>=0?1:-1],ys=(Tv[0]*Zw[0]+Tv[2]*Zw[2])>0?-1:1;return{d,mx,mz,th,ys,es:side?ys:-ys};}
function drawArms(VM){const c=armCfg();if(!c.P.length)return;const y=effClear()+(FY-effClear())*.78;
  c.P.forEach((p,n)=>{const q=armPose(p);if(q)armDraw(VM,p,q,armMeshes(p),y,null,undefined,makeOn()?0:ARMRN[n]);});}
let ARMRN={};// 腕の番号 → ドリル・機関砲・刃の回り（攻撃の間だけ進める。js/melee.js）
// 腕1本を描く。y＝付け根の高さ、now＝ゆらす時計（敵の生き物だけ。車両の腕は null で、どの場面でも揺れず、ハサミも開け閉めしない。作者の指示 2026-12-27）、jw＝ハサミの開き（度。無ければ 15 で止める）、rn＝ドリル・機関砲・刃の回り（攻撃の間だけ進める）。戻り値はハサミの先の位置（敵の生き物 js/creature.js も使う）
function armDraw(VM,p,q,M,y,now,jw,rn){const sk=now==null?0:1;rn=rn==null?now||0:rn;const D=Math.PI/180;{const Zw=[Math.sin(q.th),0,Math.cos(q.th)],mr=q.d[1]!==0?Zw[0]*FRONT>0:Zw[2]*(q.mz>=0?1:-1)>0,dm=mr?(m,X,o)=>drawMesh(m,M4.mul(X,M4.mz()),o):drawMesh; // 反対側の腕は鏡に映した形にする
    const f=M.f,po={paint:pv(p.pc)},ao={paint:pv(p.ac)};
    const base=M4.mul(VM,M4.mul(M4.tr(q.mx,Math.max(.4,y+(p.mh||0)),q.mz),M4.mul(M4.ry(q.th),M4.tr(p.o||0,0,0))));dm(M.mount,base,po);if(M.strut)dm(M.strut,base,po);if(M.neck)dm(M.neck,base,po);
    const ph=p.i*1.7+p.j*.9,sw=sk*Math.sin(now*.6+ph)*3*D,nd=sk*Math.sin(now*.45+ph)*2*D,A0=(50+p.t)*D+nd;
    const Ms=M4.mul(base,M4.mul(M4.tr(.42*f+M.nl,0,0),M4.mul(M4.ry(q.ys*(p.a*D+sw)),M4.rz(A0))));dm(M.s0,Ms,po);dm(M.j1,Ms,po);
    const Me=M4.mul(Ms,M4.mul(M4.tr(M.len[0],0,0),M4.mul(M4.rz(-A0),M4.mul(M4.ry(q.es*p.b*D),M4.rz((p.e-20)*D-nd)))));dm(M.s1,Me,po);dm(M.j1,Me,po);
    if(M.la){if(M.la[0])dm(M.la[0],Ms,ao);if(M.la[1])dm(M.la[1],Me,ao);}
    const Mw0=M4.mul(Me,M4.mul(M4.tr(M.len[1],0,0),M4.rz((12+p.w)*D+nd)));dm(M.j2,Mw0,po);
    // ハサミの大きさ（csz）：袖もいっしょに、手首から大きくする（作者の希望 2026-12-16）
    const Mws=p.k==='claw'&&(p.csz||1)!==1?M4.mul(Mw0,mSc(0,0,0,p.csz)):Mw0;
    // 先端の左右反転（fz）・上下反転（fy）：角度はそのままで、手首から先の形だけを裏返す（作者の指示 2026-12-20）
    const FS=p.fz||p.fy?M4.id():null;if(FS){if(p.fy)FS[5]=-1;if(p.fz)FS[10]=-1;}const fl=X=>FS?M4.mul(X,FS):X,Mwf=fl(Mws);if(M.base)dm(M.base,Mwf,po);
    // 先端（ハサミ）の根元の関節：上下・左右・ねじり（左右とねじりは、反対側の腕では逆に回して鏡写しにする）
    const Mw=M4.mul(Mws,M4.mul(M4.tr(M.jx,0,0),M4.mul(M4.ry(q.ys*p.cy*D),M4.mul(M4.rx(q.ys*p.cr*D),M4.mul(M4.rz(p.cp*D),M4.mul(M4.tr(-M.jx,0,0),FS||M4.id()))))));const Mc=Mw;dm(M.tool,Mc,po);if(M.lap)dm(M.lap,Mc,ao);if(M.las)dm(M.las,M4.mul(M.lasPre?Mwf:Mw,M4.tr(M.lasX,0,0)),ao);
    if(M.rot)dm(M.rot,M4.mul(Mw,M4.rx(q.ys*(p.k==='drill'?rn*2.5:rn*.4))),po);
    if(M.jaw)dm(M.jaw,M4.mul(Mc,M4.mul(M4.tr(M.jp[0],M.jp[1],0),M4.rz((jw==null?(sk*Math.sin(now*.9+ph)*.5+.5)*30:jw)*D))),po);
    // 杭：打った瞬間（jw→0）に飛び出し、構えるとき（jw＞15）は少し引く。ふだんは収まっている
    if(M.slide){const e=jw==null?0:jw<15?1-jw/15:-(jw-15)/19*.12;dm(M.slide,M4.mul(Mw,M4.tr(M.st[0]+(M.st[1]-M.st[0])*e,0,0)),po);}
    if(M.chain)dm(M.chain[(rn*6|0)%2],Mw,po);
    if(M.hook){const tp=lgPt(Mw,[M.tip,-.15*f,0]),sg=makeOn()?0:Math.sin(ANIMT*1.3+ph)*.05;dm(M.hook,M4.mul(M4.tr(tp[0],tp[1],tp[2]),M4.mul(M4.rz(sg),p.fz?M4.mz():M4.id())),po);}
    if(ARMSTD){// 肩の油圧2本・肘の油圧1本と、肩・肘・手首をまたぐ管（js/arm-std.js）
      const g=mr?-1:1,w0=M.w[0],w1=M.w[1],L0=M.len[0],L1=M.len[1];for(const s of[-1,1])armRam(M,M.barrel2,lgPt(base,[.18*f,.5*f,s*.155*f]),lgPt(Ms,[L0*.6,w0*.62,s*w0*.25]));armRam(M,M.barrel,lgPt(Ms,[L0*.5,w0*.58,0]),lgPt(Me,[L1*.42,w1*.55,0]));
      if(!M.neck)armHose(M,lgPt(base,[.25*f,.46*f,g*.355*f]),lgPt(Ms,[.62*w0-.07*f,w0*.52,g*w0*.27]),lgPt(Ms,[0,0,0]));armHose(M,lgPt(Ms,[L0-.62*w0+.07*f,w0*.52,g*w0*.27]),lgPt(Me,[.62*w1-.07*f,w1*.52,g*w1*.27]),lgPt(Me,[0,0,0]));return lgPt(Mw,[M.tip,0,0]);}
    lgRam(M,lgPt(base,[.18*f,.5*f,0]),lgPt(Ms,[M.len[0]*.6,M.w[0]*.62,0]));
    lgRam(M,lgPt(Ms,[M.len[0]*.5,M.w[0]*.58,0]),lgPt(Me,[M.len[1]*.42,M.w[1]*.55,0]));return lgPt(Mw,[M.tip,0,0]);}}
// 部品の絵
const ARMIC={};
function armIcon(g,k){const key=g+k+ARMTV;if(ARMIC[key]!==undefined)return ARMIC[key];const P=[];
  try{if(g==='tool'||g==='claw'){const TF=ARMTV>=2?armTool2:armTool,kk=g==='claw'?'claw':k,cs=g==='claw'?k:undefined;TF(P,kk,1,'#6a6a52',3,cs);const o=TF([],kk,1,'#6a6a52',3,cs);if(o.rot)P.push(...o.rot);if(o.jaw){const J=o.jaw.map(x=>x);for(const pt of J){for(const fc of pt.faces){fc.v=fc.v.map(v=>[v[0]+o.jp[0],v[1]+o.jp[1],v[2]]);fc.fc=[fc.fc[0]+o.jp[0],fc.fc[1]+o.jp[1],fc.fc[2]];}P.push(pt);}}if(o.slide)P.push(...o.slide);if(o.chain)P.push(...o.chain[0]);}
    else if(g==='seg')lgSegStyle(P,k,2.4,.8,'#6e6c4c',3,true);
    else if(g==='toe')lgToe(P,k,.6,LTOE[k].fh*1.6,'#6e6c4c',3);
    return ARMIC[key]=thumbFromParts(P,0,0,0);}catch(e){return ARMIC[key]=null;}}
/* ==== ARMS-END ==== */
/* ================= 大型タイヤ（足回りの3つ目） ================= */
// 履帯・脚と並んで選べる足回り。形は voxel-tools の home_tire.py を手本にした6種類。見た目だけの違いで、性能は履帯と同じ
// CFG.tires={on,t,P:[{i,j,d,w}]}：真上の図のマス（i,j）に1本ずつ（車軸1本）。d＝直径、w＝幅。車体の下のマスなら下に、外のマスなら横に付く
const TIRET={
  mining:{n:'鉱山ダンプ',sm:'深いブロック',rim:'#c89a2a'},
  military:{n:'軍用装甲車',sm:'細かいブロック',rim:'#5a5c3e'},
  tractor:{n:'トラクター',sm:'V字の山',rim:'#b8402a'},
  desert:{n:'砂漠用バルーン',sm:'幅広・丸い肩',rim:'#8a8678'},
  chain:{n:'チェーン巻き',sm:'横と肩の鎖',rim:'#4a5a6a'},
  steel:{n:'鉄の車輪',sm:'スポーク・爪',rim:'#5a4e40'},
  paddle:{n:'砂漠のパドル',sm:'砂をかく羽根',rim:'#b8a47a'},
  slick:{n:'砂漠の溝なし',sm:'低圧・つるり',rim:'#c8b890'},
  dunedual:{n:'砂丘のダブル',sm:'幅広の2本並び',rim:'#b8a47a'},
  mud:{n:'泥用',sm:'回り込む肩',rim:'#2a2c28'},
  honeycomb:{n:'ハニカム',sm:'空気なし・六角',rim:'#8a8e90'},
  solid:{n:'ソリッドゴム',sm:'詰まったゴム',rim:'#d0a02a'},
  armored:{n:'装甲カバー付き',sm:'鉄の円盤',rim:'#5a5c3e'},
  lunar:{n:'金網',sm:'鋼線の網',rim:'#b0b4b8'},
};
// 大きさは脚と同じ7段階（直径）。幅は直径に対する割合で7段階。大きいほど細部が増える
const TIRED=[0.8,1.2,1.8,2.6,4.0,6.0,9.0],TIREDL=['小','','中','','特大','巨大','超巨大'],TIREWR=[0.2,0.28,0.36,0.45,0.55,0.7,0.9],TIREWL=['とても細い','細い','やや細い','ふつう','やや太い','太い','とても太い'];
let TIRESEL={d:3,w:3},TIRESYM=true;
const tireSelD=()=>TIRED[TIRESEL.d],tireSelW=()=>+(TIRED[TIRESEL.d]*TIREWR[TIRESEL.w]).toFixed(2);
const tireLv=d=>{let k=0;for(let i=0;i<TIRED.length;i++)if(d>=TIRED[i]*0.95)k=i;return k;};
function tireIcon(k){const d=TIRET[k],g=k==='steel';return `<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="${g?'#5a5248':'#2b2a28'}"/>${g?'':[...Array(12).keys()].map(i=>{const a=i/12*6.283;return `<rect x="14" y="0.5" width="2.4" height="3" fill="#1d1c1b" transform="rotate(${a*57.3} 15 15)"/>`;}).join('')}<circle cx="15" cy="15" r="${g?10:7}" fill="${g?'none':d.rim}" stroke="${g?'#463f36':'#222'}" stroke-width="${g?2:0.8}"/>${g?[...Array(8).keys()].map(i=>`<line x1="15" y1="15" x2="${15+Math.sin(i*0.785)*10}" y2="${15+Math.cos(i*0.785)*10}" stroke="#463f36" stroke-width="1.3"/>`).join(''):''}<circle cx="15" cy="15" r="2.2" fill="#8a8c86"/></svg>`;}
const tireMode=()=>!legMode()&&!!(CFG.tires&&CFG.tires.on);
function tireCfg(){const g=CFG.tires||{};return{t:TIRET[g.t]?g.t:'mining',lift:clamp(+g.lift||0,-4,6),P:Array.isArray(g.P)?g.P.filter(p=>p&&isFinite(p.i)&&isFinite(p.j)).map(p=>Object.assign({i:p.i|0,j:p.j|0,d:clamp(+p.d||2.6,0.6,10),w:clamp(+p.w||1,0.15,9)},gearKeep(p))).slice(0,24):null};}
function hullCol(i){const js=[];for(let j=0;j<W;j++)if(hullAt(i,j))js.push(j);return js;}
// 標準の配置：前と後ろ（長い車体は真ん中も）の左右、車体のすぐ外
// 幅1〜2マスの細い車体では、最初のタイヤを小さくする
function tireStdCells(){const r=[],n=L>=12?3:2,d=W>2?tireSelD():Math.min(tireSelD(),+Math.min(1.2,L*0.45).toFixed(2)),w=W>2?tireSelW():+(d*TIREWR[TIRESEL.w]).toFixed(2);
  for(let k=0;k<n;k++){const i=clamp(Math.round(L*(0.15+0.7*k/(n-1))-0.5),0,L-1),js=hullCol(i);if(!js.length)continue;
    r.push({i,j:js[0]-1,d,w});r.push({i,j:js[js.length-1]+1,d,w});}return r;}
// 1本ずつの位置：x,zc＝車軸の中心、s＝外向き（+1/-1）、under＝車体の下、edge＝つなぐ車体の横の面
function tirePts(){const c=tireCfg(),P=c.P||tireStdCells(),out=[];
  for(const p of P){if(p.m){out.push(cyPt(p));continue;}const x=p.i+0.5-L/2,R=p.d/2,w=p.w;
    if(hullAt(p.i,p.j)){const zc=p.j+0.5-W/2;out.push({x,zc,s:zc>=0?1:-1,R,w,under:true,p});continue;}
    const js=hullCol(p.i);if(!js.length)continue;
    if(p.j<js[0]){const e=js[0]-W/2;out.push({x,zc:(p.j===js[0]-1?e-0.25-w/2:Math.min(p.j+0.5-W/2,e-0.25-w/2))-(p.o||0),s:-1,R,w,under:false,edge:e,p});}
    else if(p.j>js[js.length-1]){const e=js[js.length-1]+1-W/2;out.push({x,zc:(p.j===js[js.length-1]+1?e+0.25+w/2:Math.max(p.j+0.5-W/2,e+0.25+w/2))+(p.o||0),s:1,R,w,under:false,edge:e,p});}}
  return out;}
// 車体の底の高さ：下のタイヤは上を通れるだけ、横のタイヤは車軸より少し上
function tireClear(){let c=ltFrame()?0.25:0.5;for(const q of tirePts())c=Math.max(c,q.mnt?cyClr(q):ltFrame()&&!q.under?q.R*0.75:q.under||q.s*(q.zc-q.s*q.w/2-q.edge)<-0.02?q.R*2+0.2:q.R+0.45);return Math.max(0.15,c+tireCfg().lift);}
function tireHalf(){let ex=L/2+0.3,ez=W/2+0.2;for(const q of tirePts()){ex=Math.max(ex,Math.abs(q.x)+q.R+0.1);ez=Math.max(ez,Math.abs(q.zc)+q.w/2+0.15);}return[ex,ez];}
/* ---- 形（車軸が z、中心が原点。外側の面が +z） ---- */
function tzPrism(prof,z0,z1,col){const f=[],n=prof.length,cx=prof.reduce((s,p)=>s+p[0],0)/n,cy=prof.reduce((s,p)=>s+p[1],0)/n,ref=[cx,cy,(z0+z1)/2];
  for(let i=0;i<n;i++){const a=prof[i],b=prof[(i+1)%n];f.push(polyFace([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],col,ref));}
  f.push(polyFace(prof.map(p=>[p[0],p[1],z0]),col,ref));f.push(polyFace(prof.map(p=>[p[0],p[1],z1]),col,ref));return partOf(f);}
const tPol=(t,r)=>[Math.sin(t)*r,Math.cos(t)*r];
function tLug(P,t,dt,r0,r1,z0,z1,col){P.push(tzPrism([tPol(t-dt/2,r0),tPol(t+dt/2,r0),tPol(t+dt/2,r1),tPol(t-dt/2,r1)],z0,z1,col));}
function tRing(P,r0,r1,z0,z1,col,n){for(let k=0;k<n;k++){const a=k/n*Math.PI*2,b=(k+1)/n*Math.PI*2+0.003;P.push(tzPrism([tPol(a,r0),tPol(b,r0),tPol(b,r1),tPol(a,r1)],z0,z1,col));}}
let tCyl=(P,r,z0,z1,col,n)=>P.push(lgCyl('z',0,0,0,r,z0,z1,n||28,col));
function tBolts(P,z,r,n,s,col,out){for(let k=0;k<n;k++){const t=k/n*Math.PI*2,[x,y]=tPol(t,r);P.push(lgCyl('z',x,y,0,s,z,z+(out||s*1.4),6,col||'#262624'));}}
const TRUB='#2b2a28',TRUB2='#353330',TRUBD='#1d1c1b';
// 外側のホイール：皿・ボルト・中心の蓋・軽め穴
function tHub(P,R,h,rimr,col,nb){tCyl(P,rimr,h-0.06,h+0.02,col,32);tCyl(P,rimr*0.92,h+0.02,h+0.05,shadeHex(col,0.85),32);tCyl(P,rimr*0.48,h+0.05,h+0.1,shadeHex(col,1.08),20);
  tBolts(P,h+0.1,rimr*0.36,nb,rimr*0.045);tCyl(P,rimr*0.22,h+0.1,h+0.17,shadeHex(col,0.7),14);tCyl(P,rimr*0.12,h+0.17,h+0.2,'#8a8c86',10);
  for(let k=0;k<6;k++){const [x,y]=tPol((k+0.5)/6*Math.PI*2,rimr*0.7);P.push(lgCyl('z',x,y,0,rimr*0.11,h+0.02,h+0.055,10,shadeHex(col,0.45)));}}
function tCarcass(P,R,h,steps){for(const [d,k] of steps)tCyl(P,R*k,-h+d,h-d,d>0?TRUB:TRUB2,36);
  for(const z of[-h-0.012,h-0.006])for(let k=0;k<24;k++){if(k%6===5)continue;const t=k/24*Math.PI*2;tLug(P,t,Math.PI*2/24*0.7,R*0.72,R*0.76,z,z+0.018,TRUB2);}}
function tireParts(t,R,w){const P=[],h=w/2,T2=Math.PI*2,rim=TIRET[t].rim;
  if(t==='mining'){tCarcass(P,R*0.93,h,[[0,0.9],[0.05,0.955],[0.11,0.975]]);const n=26,o=T2/n/2;
    for(let k=0;k<n;k++){const a=k/n*T2;tLug(P,a,T2/n*0.62,R*0.9,R,-h,-h+w*0.47,TRUB);tLug(P,a+o,T2/n*0.62,R*0.9,R,-h+w*0.53,h,TRUB);
      tLug(P,a,T2/n*0.5,R*0.86,R*0.97,-h-0.03,-h+0.02,TRUB2);tLug(P,a+o,T2/n*0.5,R*0.86,R*0.97,h-0.02,h+0.03,TRUB2);}
    tCyl(P,R*0.955,-w*0.05,w*0.05,TRUB,36);tHub(P,R,h,R*0.55,rim,12);tCyl(P,R*0.6,h-0.07,h-0.03,shadeHex(rim,0.8),36);tBolts(P,h-0.03,R*0.57,20,R*0.018);}
  else if(t==='military'){tCarcass(P,R*0.93,h,[[0,0.9],[0.04,0.955],[0.09,0.975]]);const n=30,rows=[[0,0.22],[0.26,0.48],[0.52,0.74],[0.78,1]];
    for(let k=0;k<n;k++)rows.forEach(([u0,u1],i)=>tLug(P,k/n*T2+(i%2?T2/n/2:0),T2/n*0.55,R*0.92,R,-h+w*u0,-h+w*u1,TRUB));
    const rr=R*0.58;tHub(P,R,h,rr,rim,8);tCyl(P,rr*1.06,h-0.08,h-0.02,shadeHex(rim,0.75),32);tBolts(P,h-0.02,rr*0.98,16,R*0.02);
    tCyl(P,rr*0.1,h+0.2,h+0.3,'#8a8c86',10);const [bx,by]=tPol(0.9,rr*0.85);
    P.push(lgCyl('z',bx,by,0,R*0.04,h+0.06,h+0.14,8,'#b8a040'));const L2=Math.hypot(bx,by),k2=Math.max(1,Math.round(L2/0.05));
    for(let q=0;q<k2;q++){const u=(q+0.5)/k2;P.push(boxPart(bx*u-R*0.02,by*u-R*0.02,h+0.26-0.14*u-R*0.02,bx*u+R*0.02,by*u+R*0.02,h+0.26-0.14*u+R*0.02,'#1a1a18'));}}
  else if(t==='tractor'){tCarcass(P,R*0.9,h,[[0,0.9],[0.05,0.955],[0.11,0.975]]);const n=20,sl=8;
    for(let k=0;k<n;k++)for(const sd of[0,1])for(let s=0;s<sl;s++){const u=s/sl,a0=sd===0?w*0.5*u:w-w*0.5*(u+1/sl),a1=a0+w*0.5/sl+0.004;
      tLug(P,k/n*T2+(1-u)*0.32+(sd?T2/n/2:0),T2/n*0.3,R*0.88,R,-h+a0,-h+a1,TRUB);}
    tHub(P,R,h,R*0.6,rim,8);for(let k=0;k<3;k++){const [x,y]=tPol(k/3*T2+0.5,R*0.33);P.push(lgCyl('z',x,y,0,R*0.12,h+0.1,h+0.16,14,shadeHex(rim,0.75)));}}
  else if(t==='desert'){tCarcass(P,R,h,[[0,0.8],[0.05*w,0.9],[0.12*w,0.955],[0.22*w,0.985],[0.35*w,1]]);const n=40;
    for(let k=0;k<n;k++){const a=k/n*T2;tLug(P,a,T2/n*0.12,R*0.985,R*1.006,-h+w*0.3,-h+w*0.7,TRUBD);
      tLug(P,a+T2/n/2,T2/n*0.1,R*0.97,R*0.992,-h+w*0.15,-h+w*0.3,TRUBD);tLug(P,a+T2/n/2,T2/n*0.1,R*0.97,R*0.992,-h+w*0.7,-h+w*0.85,TRUBD);}
    tCyl(P,R*1.004,-w*0.01,w*0.01,TRUBD,40);tHub(P,R,h,R*0.5,rim,8);}
  else if(t==='chain'){tCarcass(P,R*0.93,h,[[0,0.9],[0.05,0.955],[0.11,0.975]]);const n=24;
    for(let k=0;k<n;k++){const a=k/n*T2;tLug(P,a,T2/n*0.5,R*0.93,R*0.985,-h+0.03,-h+w*0.48,TRUB);tLug(P,a+T2/n/2,T2/n*0.5,R*0.93,R*0.985,-h+w*0.52,h-0.03,TRUB);}
    const CH='#8a8478',CHD='#6a6458',nc=12;
    for(let k=0;k<nc;k++){const a=k/nc*T2;for(let i=0;i<6;i++){const z0=-h-0.02+(w+0.04)*i/6,z1=z0+(w+0.04)/6*0.95;
        if(i%2===0)tLug(P,a,0.07,R*0.985,R*1.035,z0,z1,CH);else tLug(P,a,0.024,R*0.98,R*1.04,z0,z1,CHD);}
      for(const z0 of[-h-0.05,h+0.01])tLug(P,a+T2/nc/2,T2/nc+0.06,R*0.9,R*0.95,z0,z0+0.04,CH);}
    for(let k=0;k<3;k++){const [x,y]=tPol(k/3*T2+0.3,R*0.92);P.push(lgCyl('z',x,y,0,R*0.05,h+0.04,h+0.1,8,'#d0a02a'));}
    tHub(P,R,h,R*0.55,rim,10);}
  else if(t==='paddle'){tCarcass(P,R*0.95,h,[[0,0.82],[0.05*w,0.92],[0.12*w,0.97],[0.22*w,1]]);const n=14;
    for(let k=0;k<n;k++){const a=k/n*T2;tLug(P,a,0.07,R*0.93,R*1.1,-h+0.02,h-0.02,TRUB);tLug(P,a-0.06,0.05,R*0.93,R*1.02,-h+0.04,h-0.04,TRUB2);
      for(const z0 of[-h,h-0.05])tLug(P,a-0.03,0.08,R*0.93,R*1.06,z0,z0+0.05,TRUB);}
    tHub(P,R,h,R*0.52,rim,8);}
  else if(t==='slick'){tCarcass(P,R,h,[[0,0.78],[0.04*w,0.88],[0.1*w,0.94],[0.18*w,0.975],[0.28*w,0.993],[0.4*w,1]]);
    for(let k=0;k<36;k++){const a=k/36*T2;for(const u of[0.25,0.6])tLug(P,a,0.012,R*0.995,R*1.004,-h+w*u,-h+w*(u+0.15),TRUBD);}
    tHub(P,R,h,R*0.48,rim,6);const [x,y]=tPol(-0.5,R*0.55);P.push(lgCyl('z',x,y,0,R*0.035,h+0.02,h+0.16,8,'#c8a040'));}
  else if(t==='dunedual'){const w1=(w-0.12)/2;
    for(const z0 of[-h,-h+w1+0.12]){for(const [d,k] of[[0,0.8],[0.05*w1,0.9],[0.12*w1,0.955],[0.22*w1,0.985]])tCyl(P,R*k,z0+d,z0+w1-d,d>0?TRUB:TRUB2,36);
      const n=30;for(let k=0;k<n;k++){const a=k/n*T2;for(const s of[0,1]){const u0=z0+(s?w1*0.55:0.1*w1);tLug(P,a+(s?0.06:0),T2/n*0.35,R*0.975,R,u0,u0+w1*0.35,TRUB);}}}
    tCyl(P,R*0.62,-h+w1-0.02,-h+w1+0.14,'#8a7a5a',30);tHub(P,R,h,R*0.5,rim,10);}
  else if(t==='mud'){tCarcass(P,R*0.9,h,[[0,0.9],[0.05,0.955],[0.11,0.975]]);const n=18,o=T2/n/2;
    for(let k=0;k<n;k++){const a=k/n*T2;tLug(P,a,T2/n*0.45,R*0.88,R,-h-0.05,-h+w*0.42,TRUB);tLug(P,a+o,T2/n*0.45,R*0.88,R,-h+w*0.58,h+0.05,TRUB);
      tLug(P,a+o*0.5,T2/n*0.25,R*0.9,R*0.98,-h+w*0.35,-h+w*0.65,TRUB);tLug(P,a,T2/n*0.35,R*0.8,R*0.92,-h-0.08,-h-0.02,TRUB2);tLug(P,a+o,T2/n*0.35,R*0.8,R*0.92,h+0.02,h+0.08,TRUB2);}
    tHub(P,R,h,R*0.55,rim,8);}
  else if(t==='honeycomb'){tRing(P,R*0.86,R*0.95,-h,h,TRUB,40);const n=26;
    for(let k=0;k<n;k++){const a=k/n*T2;tLug(P,a,T2/n*0.5,R*0.95,R,-h+0.02,-h+w*0.48,TRUB);tLug(P,a+T2/n/2,T2/n*0.5,R*0.95,R,-h+w*0.52,h-0.02,TRUB);}
    tRing(P,R*0.42,R*0.47,-h,h,'#3a3a38',30);const m=16;
    for(let k=0;k<m;k++){const t0=k/m*T2,t1=t0+T2/m/2,t2=t0+T2/m;
      for(const [[ta,ra],[tb,rb]] of[[[t0,0.47],[t1,0.66]],[[t1,0.66],[t2,0.47]],[[t0,0.86],[t1,0.66]],[[t1,0.66],[t2,0.86]]]){const pa=tPol(ta,R*ra),pb=tPol(tb,R*rb),db=pb[0]-pa[0],dy=pb[1]-pa[1],Ln=Math.hypot(db,dy)||1,nb=-dy/Ln*R*0.02,ny=db/Ln*R*0.02;
        P.push(tzPrism([[pa[0]-nb,pa[1]-ny],[pb[0]-nb,pb[1]-ny],[pb[0]+nb,pb[1]+ny],[pa[0]+nb,pa[1]+ny]],-h+0.03,h-0.03,'#2e2d2b'));}}
    tCyl(P,R*0.42,-h-0.04,h+0.06,'#6a6e70',30);tHub(P,R,h,R*0.4,rim,8);}
  else if(t==='solid'){tCyl(P,R*0.98,-h,h,TRUB,40);tCyl(P,R,-h+0.03,h-0.03,TRUB,40);
    for(let k=0;k<40;k++)tLug(P,k/40*T2,0.03,R*0.985,R*1.005,-h+0.06,h-0.06,TRUBD);
    for(let k=0;k<12;k++){const [x,y]=tPol(k/12*T2,R*0.76);for(const z of[-h-0.01,h-0.04])P.push(lgCyl('z',x,y,0,R*0.07,z,z+0.05,12,'#111110'));}
    tHub(P,R,h,R*0.55,rim,10);}
  else if(t==='armored'){tCarcass(P,R*0.93,h,[[0,0.9],[0.04,0.955],[0.09,0.975]]);const n=28;
    for(let k=0;k<n;k++)[[0,0.3],[0.35,0.65],[0.7,1]].forEach(([u0,u1],i)=>tLug(P,k/n*T2+(i%2?T2/n/2:0),T2/n*0.55,R*0.92,R,-h+w*u0,-h+w*u1,TRUB));
    tCyl(P,R*0.86,h+0.02,h+0.1,rim,36);tCyl(P,R*0.6,h+0.1,h+0.14,shadeHex(rim,0.9),32);tBolts(P,h+0.1,R*0.78,18,R*0.025);
    for(let k=0;k<6;k++){const a=k/6*T2+0.26;P.push(tzPrism([tPol(a,R*0.64),tPol(a+0.3,R*0.64),tPol(a+0.3,R*0.72),tPol(a,R*0.72)],h+0.1,h+0.106,'#1a1a18'));}
    tCyl(P,R*0.18,h+0.14,h+0.24,shadeHex(rim,0.75),16);tBolts(P,h+0.24,R*0.12,6,R*0.02);P.push(boxPart(-R*0.15,-R*0.45,h+0.12,R*0.15,-R*0.33,h+0.15,'#c8c0a0'));}
  else if(t==='lunar'){const WI='#b8b8b0',WD='#8a8a84',TI='#c8c4b0';for(const z0 of[-h-0.02,h-0.04])tRing(P,R*0.5,R*0.56,z0,z0+0.06,WD,30);
    const n=48;for(let k=0;k<n;k++){const a=k/n*T2;for(const sg of[1,-1])for(let s=0;s<6;s++)tLug(P,a+sg*s*0.022,0.012,R*0.97,R*0.985,-h+w*s/6,-h+w*(s+1)/6+0.003,sg>0?WI:WD);}
    tRing(P,R*0.955,R*0.97,-h+0.02,h-0.02,'#4a4a46',40);
    for(let k=0;k<18;k++){const a=k/18*T2;for(let s=0;s<4;s++){const u=s/4,z0=w*0.5*u;tLug(P,a+u*0.12,0.05,R*0.985,R*1.02,-h+z0,-h+z0+w*0.125+0.003,TI);tLug(P,a+u*0.12,0.05,R*0.985,R*1.02,h-z0-w*0.125-0.003,h-z0,TI);}}
    for(let k=0;k<16;k++){const a=k/16*T2,[x0,y0]=tPol(a,R*0.56),[x1,y1]=tPol(a,R*0.95),q=R*0.006,dx=x1-x0,dy=y1-y0,ln=Math.hypot(dx,dy);
      for(const z of[-h+0.05,h-0.08])P.push(oboxPart(x0,y0,dx/ln,dy/ln,-dy/ln,dx/ln,0,ln,-q,q,z-q,z+q,WD));}
    tCyl(P,R*0.5,-h-0.02,h+0.04,'#7a7c7e',30);tHub(P,R,h,R*0.45,rim,6);}
  else{const IR='#5a5248',IRD='#463f36',RV='#2e2a24';tRing(P,R*0.86,R*0.95,-h,h,IR,36);tRing(P,R*0.8,R*0.87,-h+w*0.1,h-w*0.1,IRD,36);
    for(const z0 of[-h-0.04,h-0.02])tRing(P,R*0.82,R*0.97,z0,z0+0.06,shadeHex(IR,0.9),36);
    const n=18,sl=6;for(let k=0;k<n;k++){const a=k/n*T2;for(let s=0;s<sl;s++)tLug(P,a+s*0.03,T2/n*0.16,R*0.94,R*1.03,-h+w*s/sl,-h+w*(s+1)/sl+0.004,shadeHex(IR,1.1));
      for(const s of[1,sl-2]){const [x,y]=tPol(a+s*0.03,R*0.99),z=-h+w*(s+0.5)/sl;P.push(lgCyl('z',x,y,0,R*0.025,z-0.03,z+0.03,6,RV));}}
    tBolts(P,h,R*0.91,36,R*0.018,RV);const hr=R*0.22;tCyl(P,hr,-h-0.05,h+0.1,IR,20);tCyl(P,hr*0.7,h+0.1,h+0.2,IRD,16);tBolts(P,h+0.2,hr*0.45,6,R*0.025,RV);
    const ns=12;for(let k=0;k<ns;k++)for(const [z,o] of[[-h+w*0.22,0],[-h+w*0.78,T2/ns/2]]){const a=k/ns*T2+o,[x0,y0]=tPol(a,hr*0.9),[x1,y1]=tPol(a,R*0.86),q=R*0.03,dx=x1-x0,dy=y1-y0,ln=Math.hypot(dx,dy);
      P.push(oboxPart(x0,y0,dx/ln,dy/ln,-dy/ln,dx/ln,0,ln,-q,q,z-q,z+q,IRD));}}
  tSizeDet(P,R,h,tireLv(R*2),rim);
  return P;}
// 大きさの段階で増える細部（home_tire.py の size_detail）：2 空気口の金具 3 警告の縞 4 登る取っ手 5 ハブの足場と手すり・灯火 6 灯火の輪・点検ふた・空気圧の箱
function tSizeDet(P,R,h,lv,col){const B=(x0,y0,z0,x1,y1,z1,c,o)=>P.push(boxPart(x0,y0,z0,x1,y1,z1,c,o)),T2=Math.PI*2,ST='#8a8c86',YL='#d0a02a';
  if(lv>=2){const [x,y]=tPol(0.3,R*0.47);B(x-R*0.07,y-R*0.06,h+0.04,x+R*0.07,y+R*0.06,h+0.16,shadeHex(col,0.6));}
  if(lv>=3)for(let k=0;k<20;k++){const a=k/20*T2;P.push(tzPrism([tPol(a,R*0.5),tPol(a+T2/20*0.95,R*0.5),tPol(a+T2/20*0.95,R*0.6),tPol(a,R*0.6)],h+0.02,h+0.04,k%2?YL:'#1a1a18'));}
  if(lv>=4){for(let k=0;k<6;k++){const y=-R*0.5+k*R*0.085;B(-R*0.12,y-R*0.0125,h+0.11,R*0.12,y+R*0.0125,h+0.135,ST);for(const x of[-R*0.12,R*0.12])P.push(lgCyl('z',x,y,0,R*0.018,h+0.03,h+0.13,6,ST));}tBolts(P,h+0.05,R*0.3,16,R*0.014);}
  if(lv>=5){B(-R*0.2,-R*0.24,h+0.18,R*0.2,-R*0.2,h+0.42,'#3a3a36');for(let k=0;k<7;k++)B(-R*0.19+k*R*0.056,-R*0.2,h+0.18,-R*0.17+k*R*0.056,-R*0.19,h+0.42,'#1a1a18');
    for(const x of[-R*0.19,R*0.19])B(x-R*0.01,-R*0.2,h+0.39,x+R*0.01,-R*0.02,h+0.41,YL);B(-R*0.19,-R*0.03,h+0.39,R*0.19,-R*0.01,h+0.41,YL);
    for(const a of[0,Math.PI*0.5,Math.PI*1.5]){const [x,y]=tPol(a,R*0.2);P.push(lgCyl('z',x,y,0,R*0.035,h+0.17,h+0.24,8,'#ffb040'));P[P.length-1].em=true;}}
  if(lv>=6){for(let k=0;k<10;k++){const [x,y]=tPol(k/10*T2,R*0.64);P.push(lgCyl('z',x,y,0,R*0.03,h+0.02,h+0.07,8,'#ffd890'));P[P.length-1].em=true;}
    B(-R*0.14,R*0.25,h+0.04,R*0.14,R*0.44,h+0.09,shadeHex(col,0.8));for(const x of[-R*0.11,R*0.11])P.push(lgCyl('z',x,R*0.41,0,R*0.015,h+0.09,h+0.11,6,'#262624'));
    B(R*0.22,-R*0.46,h+0.04,R*0.36,-R*0.34,h+0.14,'#2a2c28');B(R*0.27,-R*0.42,h+0.14,R*0.31,-R*0.38,h+0.16,'#6af08a',{em:1});}}
// 動かない部品（泥よけ）：タイヤと同じ座標
function tireFenderParts(R,w){const P=[],h=w/2,c=shadeHex('#5e5c42',0.95);
  for(let k=0;k<10;k++){const a=-0.75+1.35*k/10,b=-0.75+1.35*(k+1)/10+0.004;P.push(tzPrism([tPol(a,R*1.08),tPol(b,R*1.08),tPol(b,R*1.12),tPol(a,R*1.12)],-h-0.12,h+0.1,c));
    P.push(tzPrism([tPol(a,R*1.08),tPol(b,R*1.08),tPol(b,R*1.17),tPol(a,R*1.17)],h+0.06,h+0.1,shadeHex(c,0.85)));}
  const [x,y]=tPol(-0.75,R*1.1);P.push(tzPrism([[x-0.02,y],[x+0.02,y],[x+0.02,y-R*0.35],[x-0.02,y-R*0.35]],-h-0.1,h+0.08,TRUBD));return P;}
let TIREM={};
function tireMesh(t,R,w){const k=t+':'+R.toFixed(2)+':'+w.toFixed(2);if(TIREM[k])return TIREM[k];
  const mk=P=>fillMesh(mkMesh(),P,{});const M={wheel:mk(tireParts(t,R,w)),fender:t==='steel'?null:mk(tireFenderParts(R,w))};M.wheel.nc=[TRUB,TRUB2].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));return TIREM[k]=M;}
let TIREU=null;
function tireUnit(){if(TIREU)return TIREU;const mk=P=>fillMesh(mkMesh(),P,{});
  return TIREU={box:mk([boxPart(0,-0.5,-0.5,1,0.5,0.5,'#2a2c28')]),iron:mk([boxPart(0,-0.5,-0.5,1,0.5,0.5,'#46484a')]),hull:mk([boxPart(0,-0.5,-0.5,1,0.5,0.5,'#4c4a36')]),
    cyl:mk([lgCyl('x',0,0,0,0.5,0,1,14,'#46484a')]),oil:mk([lgCyl('x',0,0,0,0.5,0,1,10,'#34322c')]),rod:mk([lgCyl('x',0,0,0,0.5,0,1,8,'#cfcbbf')]),
    spring:mk([...Array(7).keys()].map(k=>lgCyl('x',0,0,0,0.5,k/7+0.02,k/7+0.1,12,'#b8902a')))};}
// a→b の棒（太さ th、縦の太さ tv）
function tBeam(VM,m,a,b,th,tv){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Ln=Math.hypot(...d)||1e-3,x=d.map(v=>v/Ln);
  let u=Math.abs(x[1])<.9?[0,1,0]:[1,0,0];const z=norm([x[1]*u[2]-x[2]*u[1],x[2]*u[0]-x[0]*u[2],x[0]*u[1]-x[1]*u[0]]);u=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  const tvv=tv==null?th:tv;drawMesh(m,M4.mul(VM,new Float32Array([x[0]*Ln,x[1]*Ln,x[2]*Ln,0,u[0]*tvv,u[1]*tvv,u[2]*tvv,0,z[0]*th,z[1]*th,z[2]*th,0,a[0],a[1],a[2],1])));}
const tArmX=(x,R)=>x+R*0.5*FRONT;
// ふつうのタイヤの切れ角（作者の指示 2026-12-25 に合わせて足した）：いちばん後ろの車輪は切れず、前の車輪ほど大きく切れる。三角の履帯は左右の回り方の差で曲がるので切らない
function strMat(VM,q,P){if(typeof strAng!=='function'||q.under||mvTri())return VM;let a=strAng();if(Math.abs(a)<1e-3)return VM;/* 車体や隣の車輪に当たらない所まで */const m=clamp((Math.abs(q.zc-q.s*q.w/2-q.edge)+.12)/q.R,.14,.36);a=clamp(a,-m,m);let lo=1e9,hi=-1e9;for(const p of P){const X=p.x*FRONT;lo=Math.min(lo,X);hi=Math.max(hi,X);}const u=(q.x*FRONT-lo)/Math.max(.1,hi-lo);if(u<.5)return VM;
  return M4.mul(VM,M4.mul(M4.tr(q.x,0,q.zc),M4.mul(M4.ry(-a*u),M4.tr(-q.x,0,-q.zc))));}
function drawTires(VM){const c=tireCfg(),U=tireUnit(),cl=effClear();
  const TPS=tirePts(),LG=typeof mvLong==='function'?mvLong()/.75:0; // 長い腕の車輪は、越えられる凹凸の計算と同じ mvLong の分だけ余計に動く
  for(const q of TPS){const {x,zc,s,w}=q,sp=trvAt(zc)*FRONT,R=q.R,pp=q.p||{},tt=TIRET[pp.t]?pp.t:c.t,M=typeof cySymQ!=='undefined'&&cySymQ(q)?cySymMesh(tt,R,w,q):tireMesh(tt,R,w,pp.hb),po={paint:pv(pp.pc)};
    // 凹凸の追従：タイヤ1本ずつ、地面に合わせて上下する（上へ半径の0.4倍・下へ0.35倍まで。ばねのかたさで変わる）
    const dy=GGF?clamp(Math.max(GGF(x,zc-w*0.3),GGF(x,zc+w*0.3))-VT.bob,-R*0.35*suspK()-LG*.35,R*0.4*suspK()+LG*.4):0,Y=R+dy;
    const SM=q.mnt?cyMat(VM,q):bgOn()&&!q.under?bgMat(VM,q):strMat(VM,q,TPS),base=M4.mul(cyWM(SM,q),M4.mul(M4.tr(x,Y,zc),s<0?M4.mz():M4.id())); // 左側は鏡に映して描く（半回転だと灯りや模様が後ろを向く）
    if(M.tri)triDraw(VM,base,po,sp,R,w,{x,z:zc,w,R,k:suspK()});else drawMesh(M.wheel,M4.mul(base,M4.rz(-sp/R)),po);if(CBREC&&CBREC.length)CBREC[CBREC.length-1].gt={x,z:zc,w,R,k:suspK()};
    const fa=GEARC.FA[pp.fa]?pp.fa:null;if(fa&&fdOn(fa))fdDraw(VM,q,TPS,pv(pp.ac),dy);else if(fa){drawMesh(faMesh(fa,R,w,q.under?0.3:Math.abs(zc-s*w/2-q.edge)),base,{paint:pv(pp.ac)});if(CBREC&&CBREC.length)CBREC[CBREC.length-1].gt={x,z:zc,w,R,k:suspK()};}
    const zi=zc-s*w/2,ax=R*0.13+0.05;
    if(q.mnt){cyMount(VM,SM,U,q,Y);continue;}
    if(q.under){const zs=[zc-w/2-0.12,zc+w/2+0.12];
      tBeam(VM,U.cyl,[x,Y,zs[0]-0.05],[x,Y,zs[1]+0.05],ax*2);
      for(const z of zs){tBeam(VM,U.box,[x,Y-ax,z],[x,cl,z],R*0.35,0.12);tBeam(VM,U.iron,[x,Y,z],[x,Y,z+(z<zc?-0.08:0.08)],R*0.3);}
      tBeam(VM,U.iron,[x-R*0.35,cl-0.16,zs[0]-0.1],[x+R*0.35,cl-0.16,zs[0]-0.1],0.32,0.16);
      tBeam(VM,U.iron,[x-0.2,cl-0.12,zs[0]-0.1],[x-0.2,cl-0.12,zs[1]+0.1],0.24,0.12);
      for(const z of zs){const a=[x+R*0.55,cl-0.05,z],b=[x+R*0.12,Y+R*0.25,z],m=[a[0]+(b[0]-a[0])*0.55,a[1]+(b[1]-a[1])*0.55,z];tBeam(VM,U.oil,a,m,R*0.12+0.04);tBeam(VM,U.rod,m,b,R*0.06+0.02);}}
    else if(hshRV()){tBeam(VM,U.cyl,[x,Y,0],[x,Y,zi],ax*2);tBeam(VM,U.box,[x,Y,zi-s*0.12],[x,Y,zi+s*0.02],ax*3.2);} // 箱形RVの裾の中：車軸だけ（腕とばねは裾の裏）
    else if(bgOn())bgSide(VM,U,q,Y); // バギーの長い腕とばね（js/buggy.js）
    else if(cyFrame())cySide(VM,U,q,Y); // 骨組みの車台の横の車輪（js/cycle.js）
    else{const e=q.edge;
      tBeam(VM,U.cyl,[x,Y,e-s*0.05],[x,Y,zi],ax*2);tBeam(VM,U.box,[x,Y,zi-s*0.12],[x,Y,zi+s*0.02],ax*3.2);
      const py=Math.min(R+R*0.45,cl+0.6),pv=[x-R*0.85*FRONT,py,e+s*0.1];
      tBeam(VM,U.iron,[pv[0],pv[1],e-s*0.05],[pv[0],pv[1],e+s*0.2],R*0.32+0.1);if(py<cl-0.05){tBeam(VM,U.box,[pv[0],py,e+s*0.08],[pv[0],cl+0.1,e+s*0.08],R*0.3+0.12,0.22);tBeam(VM,U.box,[tArmX(x,R),py,e+s*0.08],[tArmX(x,R),cl+0.1,e+s*0.08],0.18,0.18);}
      tBeam(VM,U.box,pv,[x,Y,e+s*0.1],R*0.22+0.06,R*0.22+0.06);
      const a=[x+R*0.5*FRONT,Math.max(cl,py)+0.1,e+s*0.12],b=[x+R*0.12*FRONT,Y+R*0.12,e+s*0.12],m=[a[0]+(b[0]-a[0])*0.55,a[1]+(b[1]-a[1])*0.55,a[2]];
      tBeam(VM,U.iron,[a[0]-0.15,a[1],e-s*0.05],[a[0]+0.15,a[1],e+s*0.25],0.18);
      tBeam(VM,U.oil,a,m,R*0.12+0.05);tBeam(VM,U.rod,m,b,R*0.06+0.03);tBeam(VM,U.spring,a,m,R*0.22+0.08);
      if(M.fender&&!fa){drawMesh(M.fender,base,po);if(CBREC&&CBREC.length)CBREC[CBREC.length-1].gt={x,z:zc,w,R,k:suspK()};
        for(const t of[-0.6,0,0.5]){const fx=x+Math.sin(t)*R*1.1*(s<0?-1:1),fy=Y+Math.cos(t)*R*1.1;tBeam(VM,U.iron,[fx,fy,zi-s*0.1],[fx*0.9+x*0.1,Math.min(fy+0.3,Math.max(cl+0.3,fy)),e-s*0.02],R*0.06+0.03);}}}}}
function tireEdit(kind,i0,i1,j0,j1){if(!tireMode())return false;const c=tireCfg();let P=c.P?c.P.slice():tireStdCells();
  const inR=(i,j)=>i>=i0&&i<=i1&&j>=j0&&j<=j1,hit=p=>inR(p.i,p.j)||TIRESYM&&inR(p.i,W-1-p.j);
  const ok=(i,j)=>hullAt(i,j)||(hullCol(i).length>0&&i>=0&&i<L);
  const save=msg=>{CFG.tires={on:true,t:c.t,P,lift:c.lift,hb:c.hb};toast(msg);return true;};
  if(kind==='tireadd'){let n=0,bad=0,full=false;const has=new Set(P.map(p=>p.i+','+p.j));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const cs=[[i,j]];if(TIRESYM&&W-1-j!==j)cs.push([i,W-1-j]);
      for(const [a,b] of cs){if(!ok(a,b)){bad++;continue;}if(has.has(a+','+b))continue;if(P.length>=24){full=true;continue;}P.push({i:a,j:b,d:tireSelD(),w:tireSelW()});has.add(a+','+b);n++;}}
    if(!n){toast(full?'タイヤは24本までです':bad?'車体の下か、車体の横（車体がある列）のマスをタップしてください':'そこにはもうタイヤがあります');return false;}
    return save(`タイヤを${n}本置きました（全部で${P.length}本）`);}
  if(kind==='tiresize'){let n=0;for(const p of P)if(hit(p)){p.d=tireSelD();p.w=tireSelW();n++;}
    if(!n){toast('囲んだ所（タップした所）にタイヤがありません');return false;}return save(`タイヤ${n}本を大きさ${TIRESEL.d+1}（直径${tireSelD()}m）・幅${tireSelW()}mにしました`);}
  const before=P.length;P=P.filter(p=>!hit(p));
  if(P.length===before){toast('囲んだ所（タップした所）にタイヤがありません');return false;}
  return save(P.length?`タイヤを${before-P.length}本外しました（残り${P.length}本）`:'タイヤがすべて無くなりました。「タイヤを置く」で置いてください');}
// 履帯の列（車体の下に複数、または車体の横に左右1本ずつ）
const customTracks=()=>CFG.trackCustom===true&&Array.isArray(CFG.tracks);
const isUnder=()=>customTracks()?TK.anyUnder!==false:CFG.under;
function computeRows(){const tw=CFG.tw;if(!CFG.under){const zc=W/2+0.32+tw/2;return[{zc:-zc,s:-1,tw},{zc,s:1,tw}];}
  const hw=W/2+0.2,span=2*hw-0.1;const maxN=Math.max(W>2?2:1,Math.floor((span+0.2)/(tw+0.2)));const n=W<2?1:Math.min(clamp(CFG.rows|0,2,8),maxN);
  if(n<2)return[{zc:0,s:1,tw:Math.max(tw,0.9)}]; // 細い車体：真ん中に太い1本
  const rows=[];for(let r=0;r<n;r++){const zc=-span/2+tw/2+r*(span-tw)/(n-1);rows.push({zc,s:zc<0?-1:1,tw});}return rows;}
// 車高のいちばん低い所（作者の希望 2026-12-16 でさらに下げた）：横の履帯は地面から0.1m、車体の下の履帯は履帯の上の6割ほどが車体に隠れるまで
// 今までの車両は今までの高さのまま。下げるボタンで今までの下限より下げたときだけ CFG.clearLow が付く
const clrOld=()=>isUnder()&&TK.top?TK.top+0.1:0.3;
const clrMin=()=>isUnder()&&TK.top?Math.max(0.1,Math.round(TK.top*0.4*100)/100):0.1;
let effClear=()=>bldOn()?0:legMode()?legClear():tireMode()?tireClear():Math.max(CFG.clear,CFG.clearLow?clrMin():isUnder()&&TK.top?TK.top+0.1:0);
function buildUnit(xR,xF,Rw0){
  const T=trk(),th=TK.th,gh=TK.gh,p0=TK.p,yIn=gh+th,Rw=Rw0||CFG.wr;
  const nt=Math.max(T.nt||9,Math.round(2*Math.PI*Rw*1.09/p0)),rp=nt*p0/(2*Math.PI);
  const wy=yIn+Rw;
  const spr={x:xF,y:wy+Rw*(T.sh||1.45),r:rp-th/2,rp,nt};
  const idl={x:xR,y:wy+Rw*(T.ih||0.95),r:Rw*0.94};
  const sm=!T.wf&&CFG.wheel==='small',Rs=T.wf?Rw*T.wf:sm?Rw*0.6:Rw,Rx=T.wf?Rs:Rw;
  const wx0=xR+idl.r+Rx+0.18,wx1=xF-rp-Rx*0.9;
  const nW=Math.max(2,Math.floor((wx1-wx0)/(2*Rs+(T.wg!=null?T.wg:sm?0.06:0.2)))+1);
  const wheels=[];for(let k=0;k<nW;k++)wheels.push({x:nW>1?wx0+(wx1-wx0)*k/(nW-1):(wx0+wx1)/2,y:yIn+Rs,r:Rs,ph:k*0.7});
  const rr=Math.max(0.08,Rw*0.3);
  const yA=idl.y+idl.r,yB=spr.y+spr.r,nR=Math.max(1,Math.round((xF-xR)/3.5*(T.rf||1))),rollers=[];
  for(let k=0;k<nR;k++){const x=idl.x+(spr.x-idl.x)*(k+1)/(nR+1);const yl=yA+(yB-yA)*(x-idl.x)/(spr.x-idl.x);rollers.push({x,y:yl-rr+0.014,r:rr});}
  const pts=[];[...wheels,spr,idl,...rollers].forEach(c=>{const n=c.r>0.2?64:24;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push([c.x+Math.cos(a)*c.r,c.y+Math.sin(a)*c.r]);}});
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[],up=[];
  for(const q of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);}
  for(let i=pts.length-1;i>=0;i--){const q=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q);}
  lo.pop();up.pop();const hull=lo.concat(up);
  const n=hull.length,cl=[];
  for(let i=0;i<n;i++){const a=hull[(i-1+n)%n],b=hull[i],c=hull[(i+1)%n];
    const l1=Math.hypot(b[0]-a[0],b[1]-a[1])||1,l2=Math.hypot(c[0]-b[0],c[1]-b[1])||1;
    let nx=(b[1]-a[1])/l1+(c[1]-b[1])/l2,ny=-(b[0]-a[0])/l1-(c[0]-b[0])/l2;const nl=Math.hypot(nx,ny)||1;
    cl.push([b[0]+nx/nl*th/2,b[1]+ny/nl*th/2,ny/nl]);}
  const fine=[];
  for(let i=0;i<cl.length;i++){const a=cl[i],b=cl[(i+1)%cl.length];const d=Math.hypot(b[0]-a[0],b[1]-a[1]);const k=Math.max(1,Math.ceil(d/0.04));
    for(let j=0;j<k;j++)fine.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k,a[2]+(b[2]-a[2])*j/k]);}
  const sup=[idl.x,...rollers.map(r=>r.x),spr.x];
  for(const q of fine){if(q[2]<0.8||q[0]<=idl.x||q[0]>=spr.x)continue;
    for(let k=0;k<sup.length-1;k++)if(q[0]>=sup[k]&&q[0]<=sup[k+1]){const f=(q[0]-sup[k])/(sup[k+1]-sup[k]);q[1]-=Math.min(0.06,0.024*(sup[k+1]-sup[k]))*Math.sin(Math.PI*f);break;}}
  const cum=[0];for(let i=0;i<fine.length;i++){const a=fine[i],b=fine[(i+1)%fine.length];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
  const Lt=cum[fine.length],M=Math.ceil(Lt/0.01),UX=new Float32Array(M),UY=new Float32Array(M);
  let j=0;for(let m=0;m<M;m++){const sv=m*Lt/M;while(cum[j+1]<sv)j++;const a=fine[j],b=fine[(j+1)%fine.length];const f=(sv-cum[j])/((cum[j+1]-cum[j])||1);UX[m]=a[0]+(b[0]-a[0])*f;UY[m]=a[1]+(b[1]-a[1])*f;}
  const N=Math.round(Lt/p0);
  return{rw:Rw,wheels,spr,idl,rollers,UX,UY,M,Lt,N,pitch:Lt/N,top:Math.max(spr.y+rp,idl.y+idl.r)+th};
}
// 凹凸の追従：転輪1つずつの上下（ばねの伸び縮み）。上へは転輪の半径の0.7倍、下へは0.45倍まで（ばねのかたさで変わる）
function trkWheelOff(U,z,tw,kk,prev){const n=U.wheels.length,o=prev&&prev.length===n?prev:new Array(n).fill(0);if(!GGF){o.fill(0);o._gk=null;return o;}const k=kk||suspK();
  // 止まっているときは計算し直さない（軽くするため）。転輪1つにつき地面を1か所だけ調べる
  const key=GGF.key;if(key&&o._gk===key)return o;o._gk=key;
  // 転輪が多い履帯は1つおきに調べて、間は平均にする
  const st=n>10?2:1;for(let i=0;i<n;i+=st){const w=U.wheels[i];o[i]=clamp(GGF(w.x,z),-w.r*0.45*k,w.r*0.7*k);}
  if(st>1){if((n-1)%2){const w=U.wheels[n-1];o[n-1]=clamp(GGF(w.x,z),-w.r*0.45*k,w.r*0.7*k);}for(let i=1;i<n-1;i+=2)o[i]=(o[i-1]+o[i+1])/2;}return o;}
// 履帯の下側を転輪の上下に合わせて曲げる（誘導輪と起動輪のところは動かない）
function trkBend(U,q,wo){const W_=U.wheels,n=W_.length,x=q[0];if(x<=U.idl.x||x>=U.spr.x)return;
  let a=-1;for(let i=0;i<n;i++)if(W_[i].x<=x)a=i;
  const xa=a<0?U.idl.x:W_[a].x,oa=a<0?0:wo[a],xb=a+1<n?W_[a+1].x:U.spr.x,ob=a+1<n?wo[a+1]:0;
  const f=(x-xa)/((xb-xa)||1),d=oa+(ob-oa)*f,sl=(ob-oa)/((xb-xa)||1),w0=W_[0],wt=clamp((w0.y-q[1])/(w0.r*0.9),0,1);if(!wt)return;
  q[1]+=d*wt;q[3]+=sl*q[2]*wt;const l=Math.hypot(q[2],q[3])||1;q[2]/=l;q[3]/=l;}
// 履帯は車台を削っても、車体全体の長さで下に付ける
function rowSpan(R){return[-L/2,L/2];}
function rowSpanMask(R){const tw=CFG.tw;let js;
  if(!CFG.under){const h=Math.ceil(W/2);js=R.s<0?[...Array(h).keys()]:[...Array(h).keys()].map(q=>W-1-q);}
  else{const a=clamp(Math.floor(R.zc-tw/2+W/2),0,W-1),b=clamp(Math.floor(R.zc+tw/2+W/2-1e-6),0,W-1);js=[];for(let j=a;j<=b;j++)js.push(j);}
  const ok=i=>CFG.under?js.every(j=>HMASK[j*L+i]):js.some(j=>HMASK[j*L+i]);
  let best=null,st=-1;for(let i=0;i<=L;i++){if(i<L&&ok(i)){if(st<0)st=i;}else if(st>=0){if(!best||i-st>best[1]-best[0])best=[st,i];st=-1;}}
  return best?[best[0]-L/2,best[1]-L/2]:null;}
// 履帯1本を前後のユニットに分ける。T.cuts（分割する場所のx）があればそこで、無ければ T.u 等分
const TRK_MIN=2.6;
function trackGap(r){const Rw=r||CFG.wr,p=trk().p,nt=Math.max(trk().nt||9,Math.round(2*Math.PI*Rw*1.09/p)),rp=nt*p/(2*Math.PI);return(rp+0.045+TK.th)+(Rw*0.94+TK.th)+0.3;}
function trackSegs(T,gap){const xR=Math.min(T.x0,T.x1),xF=Math.max(T.x0,T.x1);
  if(Array.isArray(T.cuts)){const out=[];let a=xR;for(const c of T.cuts.slice().sort((p,q)=>p-q)){if(c-gap/2-a>=TRK_MIN&&xF-(c+gap/2)>=TRK_MIN){out.push([a,c-gap/2]);a=c+gap/2;}}out.push([a,xF]);return out;}
  let n=clamp(T.u|0||1,1,4);while(n>1&&(xF-xR-gap*(n-1))/n<TRK_MIN)n--;const span=(xF-xR-gap*(n-1))/n;const out=[];for(let u=0;u<n;u++){const a=xR+u*(span+gap);out.push([a,a+span]);}return out;}
function buildTrack(){
  if(legMode()){TK.rows=[];TK.units=[];TK.top=0.3;TK.anyUnder=true;TK.key='LEG|'+JSON.stringify(legCfg());return;}
  if(tireMode()){TK.rows=[];TK.units=[];TK.top=0.3;TK.anyUnder=true;TK.key='TIRE|'+JSON.stringify(tireCfg())+L+'x'+W;return;}
  const n0=clamp(CFG.units|0,1,4);TK.p=trk().p;
  // 前のユニットの起動輪と後ろのユニットの誘導輪が触れないだけの間隔
  const Rw=CFG.wr,nt=Math.max(trk().nt||9,Math.round(2*Math.PI*Rw*1.09/TK.p)),rp=nt*TK.p/(2*Math.PI);
  const gap=(rp+0.045+TK.th)+(Rw*0.94+TK.th)+0.3;
  const out=[];const cache=new Map();
  if(customTracks()){TK.anyUnder=false;for(const T of CFG.tracks){const zc=(T.z0+T.z1)/2,tw=clamp(T.z1-T.z0,0.4,T.mg?16:3.8),xR=Math.min(T.x0,T.x1),xF=Math.max(T.x0,T.x1);if(xF-xR<2)continue;
      const R={zc,s:zc<0?-1:1,tw,side:Math.abs(zc)-tw/2>W/2-0.1,T};if(!R.side)TK.anyUnder=true;const tr=T.r>0?clamp(T.r,0.15,0.75):0,segs=trackSegs(T,tr?trackGap(tr):gap);
      const ck=xR.toFixed(3)+':'+xF.toFixed(3)+':'+tr+':'+segs.map(g=>g[0].toFixed(2)).join('/');if(!cache.has(ck)){cache.set(ck,segs.map(g=>buildUnit(g[0],g[1],tr)));}R.units=cache.get(ck);out.push(R);}
    if(!out.length){TK.rows=[];TK.units=[];TK.top=CFG.wr*2+0.3;TK.key='C|none';TK.anyUnder=true;return;}
    TK.rows=out;TK.units=out.flatMap(R=>R.units);TK.top=Math.max(...TK.units.map(u=>u.top));
    TK.key=(CFG.trk||'std')+'C|'+out.map(R=>(R.T.cv||'')+R.zc.toFixed(2)+'/'+R.tw.toFixed(2)+':'+R.units.map(u=>u.idl.x.toFixed(2)+'/'+u.spr.x.toFixed(2)+'/'+u.rw).join(',')).join('|');return;}
  TK.anyUnder=undefined;const rows=computeRows();
  for(const R of rows){let r=rowSpan(R);if(!r||r[1]-r[0]<2){if(rows.length>2)continue;r=r||[-L/2,L/2];}
    const xR=r[0]-0.62,xF=r[1]+0.62;let n=n0;while(n>1&&(xF-xR-gap*(n-1))/n<2.6)n--;const span=(xF-xR-gap*(n-1))/n;
    const ck=xR.toFixed(3)+':'+n;if(!cache.has(ck)){const us=[];for(let u=0;u<n;u++){const a=xR+u*(span+gap);us.push(buildUnit(a,a+span));}cache.set(ck,us);}
    R.units=cache.get(ck);out.push(R);}
  if(!out.length){const R=rows[0];R.units=[buildUnit(-L/2-0.62,L/2+0.62)];out.push(R);}
  TK.rows=out;TK.units=out.flatMap(R=>R.units);TK.top=Math.max(...TK.units.map(u=>u.top));
  TK.key=(CFG.trk||'std')+out.map(R=>R.zc.toFixed(2)+'/'+R.tw.toFixed(2)+':'+R.units.map(u=>u.idl.x.toFixed(2)+'/'+u.spr.x.toFixed(2)).join(',')).join('|');
}
function trackAt(U,sv){
  const u=sv/U.Lt*U.M;let i0=Math.floor(u);const f=u-i0;i0=((i0%U.M)+U.M)%U.M;const i1=(i0+1)%U.M,i2=(i0+2)%U.M,im=(i0-1+U.M)%U.M;
  const x=U.UX[i0]+(U.UX[i1]-U.UX[i0])*f,y=U.UY[i0]+(U.UY[i1]-U.UY[i0])*f;
  let tx=U.UX[i2]-U.UX[im],ty=U.UY[i2]-U.UY[im];const l=Math.hypot(tx,ty)||1;return[x,y,tx/l,ty/l];
}
let INK=0.45;
function fillCam(C,fill,ink){
  let need=false;for(const c of C)if(c[2]<NEAR){need=true;break}
  if(need){C=clipNear(C);if(C.length<3)return;}
  ctx.beginPath();for(let i=0;i<C.length;i++){const q=proj(C[i]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);}ctx.closePath();
  ctx.fillStyle=fill;ctx.fill();
  if(ink){ctx.strokeStyle=ink;ctx.lineWidth=0.7;}else ctx.strokeStyle=fill;ctx.stroke();
}
function inkOf(c,s){const r=c[0]*s*LIGHT[0]*0.42,g=c[1]*s*LIGHT[1]*0.42,b=c[2]*s*LIGHT[2]*0.42;return'rgba('+(r|0)+','+(g|0)+','+(b|0)+','+INK+')'}
const OBF=[[[1,3,7,5],0],[[0,4,6,2],1],[[2,6,7,3],2],[[0,1,5,4],3],[[4,5,7,6],4],[[0,2,3,1],5]];
const _W=[],_C=[];for(let i=0;i<8;i++){_W.push([0,0,0]);_C.push(null);}
function obox(px,py,tx,ty,nx,ny,t0,t1,n0,n1,z0,z1,col){
  for(let i=0;i<8;i++){const a=i&1?t1:t0,b=i&2?n1:n0,z=i&4?z1:z0;const x=px+tx*a+nx*b,y=py+ty*a+ny*b;_W[i][0]=x;_W[i][1]=y;_W[i][2]=z;_C[i]=camPt(x,y,z);}
  const NS=[[tx,ty,0],[-tx,-ty,0],[nx,ny,0],[-nx,-ny,0],[0,0,1],[0,0,-1]];
  for(const [ix,ni] of OBF){const nn=NS[ni];
    const cx=(_W[ix[0]][0]+_W[ix[2]][0])/2,cy=(_W[ix[0]][1]+_W[ix[2]][1])/2,cz=(_W[ix[0]][2]+_W[ix[2]][2])/2;
    if((eye[0]-cx)*nn[0]+(eye[1]-cy)*nn[1]+(eye[2]-cz)*nn[2]<=0)continue;
    const sh=shadeOf(nn);fillCam([_C[ix[0]],_C[ix[1]],_C[ix[2]],_C[ix[3]]],colStr(col,sh,false,0),inkOf(col,sh));}
}
function drawFacesInk(faces){
  for(const f of faces){
    const fx=f.fc[0],fy=f.fc[1],fz=f.fc[2];
    if((eye[0]-fx)*f.n[0]+(eye[1]-fy)*f.n[1]+(eye[2]-fz)*f.n[2]<=0)continue;
    fillCam(f.v.map(v=>camPt(v[0],v[1],v[2])),colStr(f.c,f.s,false,0),f.noInk?null:inkOf(f.c,f.s));
  }
}
const TAU=Math.PI*2;
const circ=(cx,cy,r,z,n,a0)=>{const v=[];for(let i=0;i<n;i++){const t=a0+i/n*TAU;v.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r,z]);}return v};
function capFace(v,col,s,noInk){const z=v[0][2];const f=polyFace(v,col,[v[0][0],v[0][1],z-s]);f.noInk=noInk;return f}
function rimFaces(out,cx,cy,r,zA,zB,n,a0,col,noInk){const ref=[cx,cy,(zA+zB)/2];
  for(let i=0;i<n;i++){const t0=a0+i/n*TAU,t1=a0+(i+1)/n*TAU;
    out.push(polyFace([[cx+Math.cos(t0)*r,cy+Math.sin(t0)*r,zA],[cx+Math.cos(t1)*r,cy+Math.sin(t1)*r,zA],[cx+Math.cos(t1)*r,cy+Math.sin(t1)*r,zB],[cx+Math.cos(t0)*r,cy+Math.sin(t0)*r,zB]],col,ref));if(noInk)out[out.length-1].noInk=true;}}
const C_TIRE=hx('#2b2825'),C_DISC=hx('#7a7558'),C_DISH=hx('#625d48'),C_HUB=hx('#7d7962'),C_HOLE=hx('#141311'),C_STEEL=hx('#4c4841'),C_BOLT=hx('#9a957e');
// 転輪（ゴム付き）・誘導輪（鋼製）・上部転輪
function wheelFaces(out,x,y,R,zIn,zOut,s,ang,o){
  const n=o.n||20;
  rimFaces(out,x,y,R,Math.min(zIn,zOut),Math.max(zIn,zOut),n,ang,o.tire||C_TIRE,true);
  if(o.back)out.push(capFace(circ(x,y,R,zIn,n,ang),o.tire||C_TIRE,-s));
  out.push(capFace(circ(x,y,R,zOut,n,ang),o.tire||C_TIRE,s));
  if(o.style==='tire'){out.push(capFace(circ(x,y,R*0.6,zOut+s*0.003,n,ang),C_DISC,s));out.push(capFace(circ(x,y,R*0.42,zOut+s*0.006,n,ang),C_DISH,s));
    for(let k=0;k<8;k++){const t=ang+k/8*TAU;out.push(capFace(circ(x+Math.cos(t)*R*0.5,y+Math.sin(t)*R*0.5,0.025,zOut+s*0.008,6,t),C_BOLT,s,true));}
    for(let k=0;k<16;k++){const t=ang+k/16*TAU;out.push(capFace(circ(x+Math.cos(t)*R*0.82,y+Math.sin(t)*R*0.82,0.035,zOut+s*0.004,4,t),hx('#3a3632'),s,true));}
    const hz=zOut+s*0.07;rimFaces(out,x,y,0.12,Math.min(zOut,hz),Math.max(zOut,hz),8,ang,C_HUB);out.push(capFace(circ(x,y,0.12,hz,8,ang),C_HUB,s));return;}
  if(o.style==='holed'){out.push(capFace(circ(x,y,R-0.04,zOut+s*0.003,n,ang),C_DISC,s));
    for(let k=0;k<6;k++){const t=ang+k/6*TAU+0.5;out.push(capFace(circ(x+Math.cos(t)*R*0.55,y+Math.sin(t)*R*0.55,R*0.2,zOut+s*0.006,10,t),C_HOLE,s,true));}
    out.push(capFace(circ(x,y,R*0.26,zOut+s*0.007,10,ang),C_DISH,s));out.push(capFace(circ(x,y,R*0.12,zOut+s*0.01,8,ang),C_HUB,s));return;}
  if(o.lite){out.push(capFace(circ(x,y,R*0.72,zOut+s*0.003,10,ang),C_DISC,s,true));out.push(capFace(circ(x,y,R*0.28,zOut+s*0.006,8,ang),C_HUB,s));return;}
  out.push(capFace(circ(x,y,R-(o.steel?0.03:0.055),zOut+s*0.003,n,ang),C_DISC,s));
  out.push(capFace(circ(x,y,R*0.55,zOut+s*0.006,n,ang),C_DISH,s));
  const nh=o.holes||6;
  for(let k=0;k<nh;k++){const t=ang+k/nh*TAU;const hr=o.steel?R*0.13:0.055,rr=o.steel?R*0.42:R*0.76;out.push(capFace(circ(x+Math.cos(t)*rr,y+Math.sin(t)*rr,hr,zOut+s*(o.steel?0.007:0.004),8,t),C_HOLE,s,true));}
  // ハブ
  const hz=zOut+s*0.055;rimFaces(out,x,y,0.1,Math.min(zOut,hz),Math.max(zOut,hz),8,ang,C_HUB);
  out.push(capFace(circ(x,y,0.1,hz,8,ang),C_HUB,s));
  out.push(capFace(circ(x,y,0.045,hz+s*0.012,6,ang),C_DISH,s));
  for(let k=0;k<6;k++){const t=ang+k/6*TAU+0.3;const bx=x+Math.cos(t)*0.073,by=y+Math.sin(t)*0.073;out.push(capFace(circ(bx,by,0.013,hz+s*0.003,4,t),C_BOLT,s,true));}
}
// 起動輪（歯車）
function sprocketFaces(out,sp,zA,zB,s,ang,col){col=col||C_STEEL;
  const Rr=sp.rp-0.05,Rt=sp.rp+0.045,nt=sp.nt,hw=Math.PI/nt;
  const prof=[];
  for(let k=0;k<nt;k++){const b=ang+k*2*hw;
    prof.push([Rr*0.985,b-hw],[Rr,b-hw*0.62],[Rt,b-hw*0.26],[Rt,b+hw*0.26],[Rr,b+hw*0.62]);}
  const P=(z)=>prof.map(([r,t])=>[sp.x+Math.cos(t)*r,sp.y+Math.sin(t)*r,z]);
  const ref=[sp.x,sp.y,(zA+zB)/2];const pa=P(zA),pb=P(zB);
  for(let i=0;i<prof.length;i++){const j=(i+1)%prof.length;
    const f=polyFace([pa[i],pa[j],pb[j],pb[i]],col,ref);
    // 外向き法線（多角形の辺）
    const ex=pa[j][0]-pa[i][0],ey=pa[j][1]-pa[i][1],el=Math.hypot(ex,ey)||1;f.n=[ey/el,-ex/el,0];f.s=shadeOf(f.n);
    const mx=(pa[i][0]+pa[j][0])/2-sp.x,my=(pa[i][1]+pa[j][1])/2-sp.y;if(mx*f.n[0]+my*f.n[1]<0){f.n=[-f.n[0],-f.n[1],0];f.s=shadeOf(f.n);}
    out.push(f);}
  const outerZ=s>0?Math.max(zA,zB):Math.min(zA,zB);
  out.push(capFace(P(outerZ),col,s));
  for(let k=0;k<6;k++){const t=ang+k/6*TAU+0.26;out.push(capFace(circ(sp.x+Math.cos(t)*Rr*0.6,sp.y+Math.sin(t)*Rr*0.6,0.055,outerZ+s*0.004,8,t),C_HOLE,s,true));}
}
function hash(k){let x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const C_PLATE=hx('#4b4640'),C_RUST=hx('#6e4a34'),C_GROUSER=hx('#8a8477'),C_HORN=hx('#5c564d'),C_PIN=hx('#35322e');

// 履帯の裏側：骨組み・アーム・緩衝器・支柱（列ごと）と、車体側面の配管
function buildInner(){
  const out=[];TK.inner={all:out};
  const C_PIPE=hx('#6b6656'),C_PIPE2=hx('#7a4e36'),C_SHOCK=hx('#3e3c34'),C_ROD=hx('#a8a490'),C_SEAM=hx('#4a4738'),C_BOLTD=hx('#3a382e'),C_ST=hx(trk().st||'#5c5a48'),C_FR=hx(trk().fr||'#56533f');
  const cl=effClear();let hw=CFG.tw/2;
  const zr=(a,b)=>[Math.min(a,b),Math.max(a,b)];
  const B=(x0,y0,za,x1,y1,zb,c)=>{const [z0,z1]=zr(za,zb);out.push(...boxPart(x0,y0,z0,x1,y1,z1,c).faces);};
  if(maskFull()&&accOn('pipes'))for(const s of[-1,1]){const hullZ=s*(W/2+0.2),[ca,cb]=cutEnds(s),xa=-L/2+ca,xb=L/2-cb;   // 切った角の手前で止める
    for(let x=xa+0.5;x<xb;x+=1.5)B(x,cl+0.02,hullZ,x+0.05,FY-0.04,hullZ+s*0.012,C_SEAM);
    for(let x=xa+0.2;x<xb;x+=0.32)B(x,FY-0.06,hullZ,x+0.04,FY-0.02,hullZ+s*0.018,C_BOLTD);
    const py1=Math.min(FY-0.2,cl+0.3);
    const _p0=out.length;B(xa+0.1,py1-0.05,hullZ,xb+(cb?-0.05:0.2),py1,hullZ+s*0.045,C_PIPE);B(xa+0.6-ca*0.4,py1+0.03,hullZ,xb-0.4+cb*0.2,py1+0.07,hullZ+s*0.04,C_PIPE2);fpPipes(out,_p0,s);}
  const out0=out;TK.inner.rows=[];
  for(const R of TK.rows){const out=[];TK.inner.rows.push(out);R._st=[];const B=(x0,y0,za,x1,y1,zb,c)=>{const [z0,z1]=zr(za,zb);out.push(...boxPart(x0,y0,z0,x1,y1,z1,c).faces);};hw=(R.tw||CFG.tw)/2;const s=R.s,zI=R.zc-s*hw,zB=zI+s*0.01;
    for(const U of R.units){const sp=U.spr,id=U.idl;
      const yb1=U.top-0.12;trkFrame(out,R,U);const n1=out.length; // 側面の枠・腕・支え（js/track-std.js）
      // 車体の底までの支柱・筋かい・油圧シリンダー
      if(cl>yb1-0.05){const nS=Math.max(2,Math.round((sp.x-id.x)/(cl-yb1>1?2.2:3.2))),xs=[...Array(nS).keys()].map(k=>id.x+(sp.x-id.x)*(k+0.5)/nS);const zS0=zI-s*0.52,zS1=zB;if(cl-yb1>0.5){B(xs[0]-0.3,cl-0.04,zS0,xs[nS-1]+0.3,cl+0.14,zS1,C_SEAM);B(xs[0]-0.3,yb1-0.14,zS0,xs[nS-1]+0.3,yb1+0.02,zS1,C_SEAM);}
        for(const x of xs){B(x-0.24,yb1-0.1,zS0,x+0.24,cl+0.12,zS1,C_ST);B(x-0.3,yb1-0.14,zS0,x+0.3,yb1+0.04,zS1,C_SEAM);B(x-0.3,cl-0.02,zS0,x+0.3,cl+0.14,zS1,C_SEAM);
          const cz=zI-s*0.12;out.push(...prismY(x+0.42,cz,0.1,yb1,yb1+(cl-yb1)*0.55,10,C_SHOCK).faces);out.push(...prismY(x+0.42,cz,0.055,yb1+(cl-yb1)*0.5,cl,8,C_ROD).faces);}
        if(cl-yb1>0.5){const ay=yb1,by=cl;
          const br=(x0,x1,za,zb)=>{const dx=x1-x0,dy=by-ay,l=Math.hypot(dx,dy);out.push(...oboxPart(x0,ay,dx/l,dy/l,-dy/l,dx/l,0,l,-0.07,0.07,...zr(za,zb),C_ST).faces);};
          for(let k=0;k+1<xs.length;k++){br(xs[k]+0.24,xs[k+1]-0.24,zI-s*0.27,zI-s*0.17);br(xs[k+1]-0.24,xs[k]+0.24,zI-s*0.44,zI-s*0.34);}}}
      (R._st=R._st||[]).push(...out.slice(n1)); // 車体への支柱は、離れたとき用の枠にもそのまま入れる
    }
  }
}
/* ================= 大型ブロック：壁・屋根・ほかのブロックの面に、レゴのように貼る ================= */
// CFG.bk=[{s,o,n,t,a,b,h,f,c}]：o＝付け根の中心（x＋L/2、y−FY、z＋W/2）、n＝面の外向き、t＝ブロックの横の向き、a＝横、b＝縦、h＝厚み（外へ）、f＝裏返し、c＝色
// 形は 0〜1 の箱の中で決める（u＝横、v＝縦、w＝外向き）。P＝u-w の断面を v へ押し出す。Lo＝u-v の底と上をつなぐ
const BKC=n=>[...Array(n).keys()].map(k=>{const q=k/n*Math.PI*2;return[0.5+0.5*Math.cos(q),0.5+0.5*Math.sin(q)];});
const BKARC=(c0,c1,r,a0,a1,n)=>[...Array(n+1).keys()].map(k=>{const q=a0+(a1-a0)*k/n;return[c0+r*Math.cos(q),c1+r*Math.sin(q)];});
const BKSQ=[[0,0],[1,0],[1,1],[0,1]];
const BKRNG=(n,f)=>[...Array(n+1).keys()].map(k=>f(k/n));
// 輪をつないだ形：R＝輪の列（各輪は[u,v,w]の列）、c＝各輪の中心（向きをそろえる基準）
function bkRings(R,C,noCap){const F=[];for(let i=0;i+1<R.length;i++){const A=R[i],B2=R[i+1],n=A.length;for(let j=0;j<n;j++){const m=(j+1)%n;const q=[A[j],A[m],B2[m],B2[j]].filter((p,k,arr)=>k===0||Math.hypot(p[0]-arr[k-1][0],p[1]-arr[k-1][1],p[2]-arr[k-1][2])>1e-6);
    if(q.length>2&&Math.hypot(q[0][0]-q[q.length-1][0],q[0][1]-q[q.length-1][1],q[0][2]-q[q.length-1][2])<1e-6)q.pop();if(q.length>=3)F.push({q,r:C[i].map((x,k)=>(x+C[i+1][k])/2)});}}
  if(!noCap)for(const i of[0,R.length-1]){const Q=R[i].filter((p,k,arr)=>k===0||Math.hypot(p[0]-arr[k-1][0],p[1]-arr[k-1][1],p[2]-arr[k-1][2])>1e-6);if(Q.length>=3){const c=C[i],o=C[i===0?1:R.length-2];F.push({q:Q,r:c.map((x,k)=>x*0.8+o[k]*0.2)});}}
  return F;}
const BKSTAD=BKRNG(8,t=>{const q=-Math.PI/2+t*Math.PI;return[0.75+0.25*Math.cos(q),0.5+0.5*Math.sin(q)];}).concat(BKRNG(8,t=>{const q=Math.PI/2+t*Math.PI;return[0.25+0.25*Math.cos(q),0.5+0.5*Math.sin(q)];}));
// 円・扇・カーブ用：u-v を 0〜1 の箱に広げる
function bkFit(F){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const f of F)for(const p of f.q){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}
  const m=p=>[(p[0]-a)/((b-a)||1),(p[1]-c)/((d-c)||1),p[2]];return F.map(f=>({q:f.q.map(m),r:m(f.r)}));}
// 断面（r＝中心からの距離, w）を、角度 a0〜a1 で回して作る
function bkSweep(prof,a0,a1,N,closed){const R=[],C=[],pc=prof.reduce((s,q)=>[s[0]+q[0]/prof.length,s[1]+q[1]/prof.length],[0,0]);const n=closed?N:N+1;
  for(let i=0;i<n;i++){const a=(a0+(a1-a0)*i/N)*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);R.push(prof.map(([r,w])=>[r*c,r*sn,w]));C.push([pc[0]*c,pc[0]*sn,pc[1]]);}
  if(closed){R.push(R[0]);C.push(C[0]);}return bkFit(bkRings(R,C,closed));}
// 扇の形（底の形）：a0〜a1 の外の弧と、内の弧（rin＝0なら中心）
function bkSector(a0,a1,rin,N){const P=[];for(let i=0;i<=N;i++){const a=(a0+(a1-a0)*i/N)*Math.PI/180;P.push([Math.cos(a),Math.sin(a)]);}
  if(rin>0)for(let i=N;i>=0;i--){const a=(a0+(a1-a0)*i/N)*Math.PI/180;P.push([rin*Math.cos(a),rin*Math.sin(a)]);}else P.push([0,0]);
  let a=1e9,b=-1e9,c=1e9,d=-1e9;P.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);});return P.map(([x,y])=>[(x-a)/(b-a),(y-c)/(d-c)]);}
// 多角形の柱：n角形（とがった角が v の上）を、[w, 大きさ] の段でつなぐ
function bkPoly(n,prof){const base=[...Array(n).keys()].map(k=>{const q=Math.PI/2+k/n*Math.PI*2;return[Math.cos(q),Math.sin(q)];});
  let a=1e9,b=-1e9,c=1e9,d=-1e9;base.forEach(([x,y])=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);});const cu=(a+b)/2,cv=(c+d)/2,sc=1/Math.max(b-a,d-c);
  const R=[],C=[];for(const [w,s] of prof){R.push(base.map(([x,y])=>s<=0?[0.5,0.5,w]:[0.5+(x-cu)*sc*s,0.5+(y-cv)*sc*s,w]));C.push([0.5,0.5,w*0.9+0.05]);}
  const F=bkRings(R,C,true);const last=R.length-1;
  if(prof[0][1]>0)F.push({q:R[0].slice(),r:[0.5,0.5,0.2]});if(prof[last][1]>0)F.push({q:R[last].slice(),r:[0.5,0.5,prof[last][0]-0.2]});
  return F.filter(f=>f.q.length>=3);}
// 多角形の半切り（作者の希望）：とがった角を通る縦の線で半分に切り、切り口（u=0）を平らな面にする
function bkPolyHalf(n,prof){const P=[...Array(n).keys()].map(k=>{const q=Math.PI/2+k/n*Math.PI*2;return[Math.cos(q),Math.sin(q)];});
  const H=[];for(let i=0;i<n;i++){const A=P[i],B2=P[(i+1)%n];if(A[0]>=-1e-9)H.push([Math.max(0,A[0]),A[1]]);if((A[0]>1e-9&&B2[0]<-1e-9)||(A[0]<-1e-9&&B2[0]>1e-9)){const t=A[0]/(A[0]-B2[0]);H.push([0,A[1]+(B2[1]-A[1])*t]);}}
  const Q=H.filter((p,k)=>Math.hypot(p[0]-H[(k+H.length-1)%H.length][0],p[1]-H[(k+H.length-1)%H.length][1])>1e-6);
  let b=-1e9,c=1e9,d=-1e9;Q.forEach(([x,y])=>{b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);});const cv=(c+d)/2;
  const gx=Q.reduce((s,p)=>s+p[0],0)/Q.length/b,gy=Q.reduce((s,p)=>s+(p[1]-cv),0)/Q.length/(d-c);
  const R=[],C=[];for(const [w,sz] of prof){R.push(Q.map(([x,y])=>sz<=0?[0,0.5,w]:[x/b*sz,0.5+(y-cv)/(d-c)*sz,w]));C.push([Math.max(0.02,gx*sz),0.5+gy*sz,w*0.9+0.05]);}
  const F=bkRings(R,C,true);const last=R.length-1;
  if(prof[0][1]>0)F.push({q:R[0].slice(),r:[gx*prof[0][1],0.5,0.2]});if(prof[last][1]>0)F.push({q:R[last].slice(),r:[gx*prof[last][1],0.5,prof[last][0]-0.2]});
  return F.filter(f=>f.q.length>=3);}
const BKFAN=(a0,a1,rin)=>{const P=bkSector(a0,a1,rin,Math.max(4,Math.round((a1-a0)/10)));return[P,P];};
const BKT={
  // 基本
  box:{g:'基本',n:'直方体',Lo:[BKSQ,BKSQ]},
  cyl:{g:'基本',n:'円柱',Lo:[BKC(16),BKC(16)]},
  hex:{g:'基本',n:'六角柱',Lo:[BKC(6),BKC(6)]},
  oct:{g:'基本',n:'八角柱',Lo:[BKC(8),BKC(8)]},
  stad:{g:'基本',n:'角の丸い長板',Lo:[BKSTAD,BKSTAD]},
  cylx:{g:'基本',n:'横置きの円柱',P:BKC(16)},
  half:{g:'基本',n:'半円柱',P:BKARC(0.5,0,0.5,0,Math.PI,12).map(([u,w])=>[u,w*2])},
  frus:{g:'基本',n:'角すい台',Lo:[BKSQ,BKSQ.map(([u,v])=>[0.2+u*0.6,0.2+v*0.6])]},
  cone:{g:'基本',n:'円すい台',Lo:[BKC(16),BKC(16).map(([u,v])=>[0.25+u*0.5,0.25+v*0.5])]},
  pyr:{g:'基本',n:'四角すい',Lo:[BKSQ,[[0.5,0.5]]]},
  // 傾斜
  slope:{g:'傾斜',n:'傾斜',P:[[0,0],[1,0],[0,1]]},
  slope2:{g:'傾斜',n:'段付きの傾斜',P:[[0,0],[1,0],[1,0.4],[0,1]]},
  slope3:{g:'傾斜',n:'上が平らな傾斜',P:[[0,0],[1,0],[0.5,1],[0,1]]},
  roof:{g:'傾斜',n:'三角柱',P:[[0,0],[1,0],[0.5,1]]},
  trap:{g:'傾斜',n:'台形',P:[[0,0],[1,0],[0.75,1],[0.25,1]]},
  cham:{g:'傾斜',n:'角を落とした箱',P:[[0,0],[1,0],[1,0.55],[0.55,1],[0,1]]},
  bev:{g:'傾斜',n:'両角を落とした箱',P:[[0,0],[1,0],[1,0.6],[0.75,1],[0.25,1],[0,0.6]]},
  // 曲面・流線型
  quar:{g:'曲面・流線型',n:'四分円',P:[[0,0]].concat(BKARC(0,0,1,0,Math.PI/2,8))},
  conv:{g:'曲面・流線型',n:'ふくらんだ傾斜',P:[[0,0]].concat(BKRNG(8,t=>{const u=1-t;return[u,1-u*u];}))},
  conc:{g:'曲面・流線型',n:'へこんだ傾斜',P:[[0,0]].concat(BKRNG(8,t=>{const u=1-t;return[u,(1-u)*(1-u)];}))},
  ogee:{g:'曲面・流線型',n:'S字の傾斜',P:[[0,0]].concat(BKRNG(10,t=>{const u=1-t;return[u,1-(3*u*u-2*u*u*u)];}))},
  rbox:{g:'曲面・流線型',n:'角の丸い箱',P:[[0,0],[1,0]].concat(BKARC(0.65,0.65,0.35,0,Math.PI/2,5),BKARC(0.35,0.65,0.35,Math.PI/2,Math.PI,5))},
  dome:{g:'曲面・流線型',n:'ドーム',F:()=>{const N=10,R=[],C=[];for(let i=0;i<=N;i++){const ph=i/N*Math.PI/2,r=Math.cos(ph),w=Math.sin(ph);R.push(BKC(16).map(([u,v])=>[0.5+(u-0.5)*r,0.5+(v-0.5)*r,w]));C.push([0.5,0.5,w*0.5]);}return bkRings(R,C);}},
  ogive:{g:'曲面・流線型',n:'砲弾型',F:()=>{const N=10,R=[],C=[];for(let i=0;i<=N;i++){const w=i/N,r=Math.pow(Math.max(0,1-w*w),0.6);R.push(BKC(16).map(([u,v])=>[0.5+(u-0.5)*r,0.5+(v-0.5)*r,w]));C.push([0.5,0.5,Math.min(w,0.6)*0.6]);}return bkRings(R,C);}},
  nose:{g:'曲面・流線型',n:'流線型の先端',F:()=>{const N=10,R=[],C=[];for(let i=0;i<=N;i++){const v=i/N,sc=Math.pow(Math.max(0,1-v*v),0.55);R.push(BKRNG(10,t=>{const q=t*Math.PI;return[0.5+0.5*sc*Math.cos(q),v,sc*Math.sin(q)];}));C.push([0.5,Math.min(v,0.9),sc*0.4]);}return bkRings(R,C);}},
  tear:{g:'曲面・流線型',n:'涙型のポッド',F:()=>{const N=12,R=[],C=[];for(let i=0;i<=N;i++){const v=i/N,r=Math.pow(Math.sin(Math.PI*Math.pow(v,0.8)),0.7)*0.5;R.push(BKC(16).map(([u,w])=>[0.5+(u-0.5)*2*r,v,r+(w-0.5)*2*r]));C.push([0.5,v,r]);}return bkRings(R,C);}},
  // 出隅・入隅（角に当てる形）
  corner:{g:'出隅・入隅',n:'出隅の傾斜',Lo:[BKSQ,[[0,0]]]},
  qsph:{g:'出隅・入隅',n:'出隅の丸み（球の角）',F:()=>{const N=8,R=[],C=[];for(let i=0;i<=N;i++){const ph=i/N*Math.PI/2,r=Math.cos(ph),w=Math.sin(ph);R.push([[0,0,w]].concat(BKRNG(8,t=>{const q=t*Math.PI/2;return[r*Math.cos(q),r*Math.sin(q),w];})));C.push([0.25,0.25,w*0.4]);}return bkRings(R,C);}},
  qcol:{g:'出隅・入隅',n:'出隅の丸い柱',Lo:[[[0,0]].concat(BKARC(0,0,1,0,Math.PI/2,8)),[[0,0]].concat(BKARC(0,0,1,0,Math.PI/2,8))]},
  tcol:{g:'出隅・入隅',n:'出隅の三角柱',Lo:[[[0,0],[1,0],[0,1]],[[0,0],[1,0],[0,1]]]},
  icorner:{g:'出隅・入隅',n:'入隅の傾斜',F:()=>{const b=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],t1=[1,0,1],t2=[1,1,1],t3=[0,1,1],c=[0.65,0.65,0.4];return[[b[0],b[1],b[2],b[3]],[t1,t2,t3],[b[1],b[2],t2,t1],[b[2],b[3],t3,t2],[b[0],t1,t3],[b[0],b[1],t1],[b[0],t3,b[3]]].map(q=>({q,r:c}));}},
  ifil:{g:'出隅・入隅',n:'入隅の丸み',P:[[0,0],[1,0]].concat(BKRNG(8,t=>{const q=-Math.PI/2-t*Math.PI/2;return[1+Math.cos(q),1+Math.sin(q)];}).slice(1))},
  icol:{g:'出隅・入隅',n:'入隅の丸い柱',Lo:[[[0,0],[1,0]].concat(BKRNG(8,t=>{const q=-Math.PI/2-t*Math.PI/2;return[1+Math.cos(q),1+Math.sin(q)];}).slice(1)),[[0,0],[1,0]].concat(BKRNG(8,t=>{const q=-Math.PI/2-t*Math.PI/2;return[1+Math.cos(q),1+Math.sin(q)];}).slice(1))]},
  // 円・扇・カーブ
  ring:{g:'円・扇・カーブ',n:'輪（ドーナツの板）',F:()=>bkSweep([[0.6,0],[1,0],[1,1],[0.6,1]],0,360,32,true)},
  torus:{g:'円・扇・カーブ',n:'丸い輪（浮き輪）',F:()=>bkSweep(BKRNG(12,t=>{const q=t*Math.PI*2;return[0.78+0.22*Math.cos(q),0.5+0.5*Math.sin(q)];}).slice(0,12),0,360,32,true)},
  halfring:{g:'円・扇・カーブ',n:'半分の輪',Lo:BKFAN(0,180,0.6)},
  tier:{g:'円・扇・カーブ',n:'円の段々',F:()=>{const F=[];[[1,0,0.34],[0.72,0.34,0.67],[0.44,0.67,1]].forEach(([r,w0,w1])=>{const B=BKC(20).map(([u,v])=>[0.5+(u-0.5)*r,0.5+(v-0.5)*r]);for(let k=0;k<B.length;k++){const m=(k+1)%B.length;F.push({q:[[B[k][0],B[k][1],w0],[B[m][0],B[m][1],w0],[B[m][0],B[m][1],w1],[B[k][0],B[k][1],w1]],r:[0.5,0.5,(w0+w1)/2]});}
    F.push({q:B.map(([u,v])=>[u,v,w0]),r:[0.5,0.5,w0+0.05]},{q:B.map(([u,v])=>[u,v,w1]),r:[0.5,0.5,w1-0.05]});});return F;}},
  fan45:{g:'円・扇・カーブ',n:'扇（45°）',Lo:BKFAN(0,45,0)},
  fan60:{g:'円・扇・カーブ',n:'扇（60°）',Lo:BKFAN(0,60,0)},
  fan90:{g:'円・扇・カーブ',n:'扇（90°）',Lo:BKFAN(0,90,0)},
  fan120:{g:'円・扇・カーブ',n:'扇（120°）',Lo:BKFAN(0,120,0)},
  fan180:{g:'円・扇・カーブ',n:'扇（半円）',Lo:BKFAN(0,180,0)},
  fanr:{g:'円・扇・カーブ',n:'扇の輪（60°）',Lo:BKFAN(0,60,0.5)},
  cplate:{g:'円・扇・カーブ',n:'曲がった板（90°）',Lo:BKFAN(0,90,0.85)},
  cplate45:{g:'円・扇・カーブ',n:'曲がった板（45°）',Lo:BKFAN(0,45,0.85)},
  cbox:{g:'円・扇・カーブ',n:'曲がった箱（90°）',Lo:BKFAN(0,90,0.5)},
  cslope:{g:'円・扇・カーブ',n:'曲がった傾斜',F:()=>bkSweep([[0.5,0],[1,0],[0.5,1]],0,90,12)},
  cquar:{g:'円・扇・カーブ',n:'曲がった丸み',F:()=>bkSweep([[0.5,0]].concat(BKRNG(6,t=>{const q=t*Math.PI/2;return[0.5+0.5*Math.cos(q),Math.sin(q)];})),0,90,12)},
  chalf:{g:'円・扇・カーブ',n:'曲がった半円柱',F:()=>bkSweep(BKRNG(8,t=>{const q=t*Math.PI;return[0.75+0.25*Math.cos(q),Math.sin(q)];}),0,90,12)},
  cpipe:{g:'円・扇・カーブ',n:'曲がった管',F:()=>bkSweep(BKRNG(12,t=>{const q=t*Math.PI*2;return[0.75+0.25*Math.cos(q),0.5+0.5*Math.sin(q)];}).slice(0,12),0,90,12)},
  // SF・装甲（作者の希望。SFの車両を参考に）
  facet:{g:'SF・装甲',n:'面取りの多面ブロック',F:()=>{const ch=(k)=>[[k,0],[1-k,0],[1,k],[1,1-k],[1-k,1],[k,1],[0,1-k],[0,k]];const R=[],C=[];
    for(const [w,k,s] of[[0,0.12,1],[0.62,0.12,1],[1,0.2,0.7]]){const P=ch(k).map(([u,v])=>[0.5+(u-0.5)*s,0.5+(v-0.5)*s,w]);R.push(P);C.push([0.5,0.5,w*0.9]);}return bkRings(R,C);}},
  groove:{g:'SF・装甲',n:'溝付きの装甲ブロック',P:[[0,0],[1,0],[1,0.8],[0.92,1],[0.74,1],[0.7,0.84],[0.62,0.84],[0.58,1],[0.42,1],[0.38,0.84],[0.3,0.84],[0.26,1],[0.08,1],[0,0.8]]},
  shoulder:{g:'SF・装甲',n:'多面の肩当て',P:[[0,0],[1,0],[1,0.28],[0.86,0.72],[0.58,1],[0.24,0.96],[0.04,0.7],[0,0.4]]},
  intake:{g:'SF・装甲',n:'吸気口のポッド',F:()=>{const R=[],C=[];const sec=(v,s,w0)=>BKRNG(10,t=>{const q=t*Math.PI;return[0.5+0.5*s*Math.cos(q),v,w0+(1-w0)*s*Math.sin(q)];});
    for(const [v,s] of[[0,0.5],[0.16,0.92],[0.8,0.98],[0.84,1.08],[0.94,1.08],[0.97,0.98],[1,0.9]]){R.push(sec(v,s,0));C.push([0.5,v,s*0.3]);}return bkRings(R,C);}},
  nacelle:{g:'SF・装甲',n:'推進器のナセル',F:()=>{const R=[],C=[];const sec=(v,s)=>BKRNG(10,t=>{const q=t*Math.PI;return[0.5+0.5*s*Math.cos(q),v,s*Math.sin(q)];});
    for(const [v,s] of[[0,0.88],[0.05,0.84],[0.12,0.7],[0.16,0.9],[0.22,1],[0.72,1],[0.86,0.82],[1,0.4]]){R.push(sec(v,s));C.push([0.5,v,s*0.3]);}return bkRings(R,C);}},
  // 多角形（作者の希望で5種類。上下のある形なので、どれにも逆さがある）
  ptri:{g:'多角形',n:'三角すい台',F:()=>bkPoly(3,[[0,1],[1,0.5]])},
  ppent:{g:'多角形',n:'面取りの五角柱',F:()=>bkPoly(5,[[0,1],[0.72,1],[1,0.78]])},
  phex:{g:'多角形',n:'六角すい台',F:()=>bkPoly(6,[[0,1],[1,0.58]])},
  poct:{g:'多角形',n:'段付きの八角柱',F:()=>bkPoly(8,[[0,1],[0.5,1],[0.5,0.74],[1,0.74]])},
  ppyr:{g:'多角形',n:'五角すい',F:()=>bkPoly(5,[[0,1],[1,0]])},
  ptri_h:{g:'多角形',n:'三角すい台（半切り）',F:()=>bkPolyHalf(3,[[0,1],[1,0.5]])},
  ppent_h:{g:'多角形',n:'面取りの五角柱（半切り）',F:()=>bkPolyHalf(5,[[0,1],[0.72,1],[1,0.78]])},
  phex_h:{g:'多角形',n:'六角すい台（半切り）',F:()=>bkPolyHalf(6,[[0,1],[1,0.58]])},
  poct_h:{g:'多角形',n:'段付きの八角柱（半切り）',F:()=>bkPolyHalf(8,[[0,1],[0.5,1],[0.5,0.74],[1,0.74]])},
  ppyr_h:{g:'多角形',n:'五角すい（半切り）',F:()=>bkPolyHalf(5,[[0,1],[1,0]])},
};
// 上下逆さ（作者の希望）：厚みの向き（外へ出る向き）に上下のある形には、ひっくり返した形を、元の形のすぐ後ろに並べる。キーは「元の形_r」
{const key=F=>F.map(f=>f.q.map(p=>p.map(v=>Math.round(v*500)).join(',')).sort().join(';')).sort().join('|');
  const flip=F=>F.map(f=>({q:f.q.map(([u,v,w])=>[u,v,1-w]),r:[f.r[0],f.r[1],1-f.r[2]]}));
  const ent=Object.entries(BKT);for(const [k] of ent)delete BKT[k];
  for(const [k,T] of ent){BKT[k]=T;let F=null;try{F=bkLocal(k);}catch(e){}if(F&&!['torus','cpipe','cylx'].includes(k)&&key(F)!==key(flip(F)))BKT[k+'_r']={g:T.g,n:T.n+'（逆さ）',inv:k};}}
const BKGROUPS=['基本','多角形','傾斜','曲面・流線型','円・扇・カーブ','出隅・入隅','SF・装甲'];
const BKSZ=[0.25,0.5,0.75,1,1.5,2,3,4,6,8];
let BKS={s:'box',a:2,b:1,h:0.5,r:0,mir:true,c:null,k:'plain',d:[]};
// 形の面を 0〜1 の座標で作る
function bkLocal(s){const T=BKT[s]||BKT.box,F=[];
  if(T.inv)return bkLocal(T.inv).map(f=>({q:f.q.map(([u,v,w])=>[u,v,1-w]),r:[f.r[0],f.r[1],1-f.r[2]]}));
  const area=P=>{let A=0;for(let k=0;k<P.length;k++){const m=(k+1)%P.length;A+=P[k][0]*P[m][1]-P[m][0]*P[k][1];}return A>0?1:-1;};
  const out2=(P,k,sg)=>{const m=(k+1)%P.length,du=P[m][0]-P[k][0],dv=P[m][1]-P[k][1],l=Math.hypot(du,dv)||1;return[dv/l*sg,-du/l*sg,(P[k][0]+P[m][0])/2,(P[k][1]+P[m][1])/2];};
  if(T.F)return T.F();
  if(T.P){const P=T.P,n=P.length,sg=area(P);for(let k=0;k<n;k++){const m=(k+1)%n;const [nu,nw,cu,cw]=out2(P,k,sg);F.push({q:[[P[k][0],0,P[k][1]],[P[m][0],0,P[m][1]],[P[m][0],1,P[m][1]],[P[k][0],1,P[k][1]]],r:[cu-nu*0.05,0.5,cw-nw*0.05]});}
    const c=P.reduce((a,q)=>[a[0]+q[0]/n,a[1]+q[1]/n],[0,0]);F.push({q:P.map(([u,w])=>[u,0,w]),r:[c[0],0.3,c[1]]},{q:P.map(([u,w])=>[u,1,w]),r:[c[0],0.7,c[1]]});}
  else{const B=T.Lo[0],one=T.Lo[1].length===1,Tp=one?B.map(()=>T.Lo[1][0]):T.Lo[1],n=B.length,sg=area(B);
    for(let k=0;k<n;k++){const m=(k+1)%n;const q=[[B[k][0],B[k][1],0],[B[m][0],B[m][1],0],[Tp[m][0],Tp[m][1],1],[Tp[k][0],Tp[k][1],1]];if(one)q.pop();
      const [nu,nv]=out2(B,k,sg),c=q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length,a[2]+p[2]/q.length],[0,0,0]);F.push({q,r:[c[0]-nu*0.05,c[1]-nv*0.05,c[2]*0.9]});}
    const cb=B.reduce((a,q)=>[a[0]+q[0]/n,a[1]+q[1]/n],[0,0]);F.push({q:B.map(([u,v])=>[u,v,0]),r:[cb[0],cb[1],0.2]});if(!one){const ct=Tp.reduce((a,q)=>[a[0]+q[0]/n,a[1]+q[1]/n],[0,0]);F.push({q:Tp.map(([u,v])=>[u,v,1]),r:[ct[0],ct[1],0.8]});}}
  return F;}
const BKLOC={};
// ブロックの中の場所（0〜1）→ 車両の中の場所。変形もここで入れる
function bkMap(B){const n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t)),o=[B.o[0]-L/2,B.o[1]+FY,B.o[2]-W/2];
  const DF=bkDeformed(B),pc=B.pc||[0,0,0,0],cp=B.cp;
  return([u,vv,w])=>{let x=(u-0.5)*B.a,y=(vv-0.5)*B.b,z=w*B.h-0.02;
    // 自由な変形（形状の多様性）：先を細く・先をずらす・ねじる・先の角を引っぱる。裏返す前の向きで変形するので、左右対称の相手は鏡写しになる
    if(DF){const sx=1-(B.tu||0)*w,sy=1-(B.tv||0)*w;x=x*sx+(B.su||0)*w;y=y*sy+(B.sv||0)*w;
      if(B.tw){const a=B.tw*Math.PI/180*w,c=Math.cos(a),sn=Math.sin(a);const x2=x*c-y*sn;y=x*sn+y*c;x=x2;}
      const uu=clamp(u,0,1),vq=clamp(vv,0,1);z+=w*((pc[0]*(1-uu)+pc[1]*uu)*(1-vq)+(pc[3]*(1-uu)+pc[2]*uu)*vq);
      if(cp){const wq=clamp(w,0,1),K=[(1-uu)*(1-vq),uu*(1-vq),uu*vq,(1-uu)*vq];for(let q=0;q<8;q++){const c=cp[q];if(!c)continue;const k=K[q&3]*(q<4?wq:1-wq);x+=c[0]*k;y+=c[1]*k;z+=c[2]*k;}}}
    if(B.f)y=-y;return[o[0]+t[0]*x+v[0]*y+n[0]*z,o[1]+t[1]*x+v[1]*y+n[1]*z,o[2]+t[2]*x+v[2]*y+n[2]*z];};}
function bkFaces(B,col){const DF=bkDeformed(B),P=bkMap(B);
  let L0=(BKT[B.s]||{}).M?bkMesh(B):B.rr>0&&((BKT[B.s]||{}).P||(BKT[B.s]||{}).Lo)?bkLocalR(B):(BKLOC[B.s]||(BKLOC[B.s]=bkLocal(B.s)));
  if(B.re&&bkeOn(B))L0=bkeRound(L0,B); // 角ごとの丸み（js/bk-edge.js）
  // 面ごとの内側の点で外向きをそろえる（へこんだ形でも裏返らない）
  // ねじる・角を引っぱるときは、厚みの向きに面を細かく分けて、なめらかにねじれるようにする
  const L1=DF&&(B.tw||B.pc||B.cp||B.tu||B.tv)?L0.flatMap(f=>{const q=f.q;if(q.length!==4)return[f];const dw=(a,b)=>Math.abs(a[2]-b[2]);
      const n1=clamp(Math.ceil(Math.max(dw(q[0],q[1]),dw(q[3],q[2]))/0.17),1,8),n2=clamp(Math.ceil(Math.max(dw(q[1],q[2]),dw(q[0],q[3]))/0.17),1,8);if(n1*n2===1)return[f];
      const Q=(a,b)=>lerp3(lerp3(q[0],q[1],a),lerp3(q[3],q[2],a),b),o=[];for(let x=0;x<n1;x++)for(let y=0;y<n2;y++){const g=[Q(x/n1,y/n2),Q((x+1)/n1,y/n2),Q((x+1)/n1,(y+1)/n2),Q(x/n1,(y+1)/n2)];
        const c=lerp3(lerp3(q[0],q[1],(x+0.5)/n1),lerp3(q[3],q[2],(x+0.5)/n1),(y+0.5)/n2);o.push({c:f.c,k:f.k,fx:f.fx,ek:f.ek,gw:f.gw,q:g,r:[c[0]+(f.r[0]-(q[0][0]+q[2][0])/2),c[1]+(f.r[1]-(q[0][1]+q[2][1])/2),c[2]+(f.r[2]-(q[0][2]+q[2][2])/2)]});}return o;}):L0;
  return(DF&&(B.tw||B.pc||B.cp)?bkFlat(L1,P):L1).map(f=>{const g=polyFace(f.q.map(P),f.c||(f.k&&f.k!==1?shadeHex(col,f.k):col),P(f.r));if(f.fx)g.fx=1;if(f.ek)g.ek=f.ek;if(f.sm)g.sm=1;if(f.gw)g.gw=1;return g;});}
// ブロックの見た目（装甲の模様）：面ごとに、面の上へ板・タイル・格子を並べる
const BKK={plain:'無地',bolt:'ボルト留めの装甲板',era:'反応装甲のタイル',slat:'すのこの格子',rib:'波板',patch:'つぎはぎの鉄板',rivet:'リベットの継ぎ目',panel:'パネル',vent:'通気グリル',pipes:'配管',hex:'六角',checker:'滑り止めの縞鋼板',weld:'溶接の継ぎ目',perf:'穴あき板',wood:'木の板張り',rubber:'ゴムのマット',tile:'セラミックのタイル',tin:'トタンの重ね張り',tire:'古タイヤの張り合わせ',cage:'鉄筋かごの石積み',mech:'メカの多層装甲',fin:'放熱フィンと発光溝',bone:'むき出しの内部骨格'};
function obox(F,c,e1,e2,n,x0,x1,y0,y1,z0,z1,col){const P=(x,y,z)=>[c[0]+e1[0]*x+e2[0]*y+n[0]*z,c[1]+e1[1]*x+e2[1]*y+n[1]*z,c[2]+e1[2]*x+e2[2]*y+n[2]*z];
  const v=[P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0),P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],ref=P((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  for(const q of[[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])F.push(polyFace(q.map(i=>v[i]),col,ref));}
function inPoly(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
// 面のまとまり：となりの面との角度が40°より小さいと、ひと続きの面（曲面）として紙のように平らに開く。
// 見た目と細部は、開いた平面の上に並べてから面ごとに切り分けて貼るので、傾斜や丸みに沿って曲がる
function bkGroups(F0,B){const n0=norm(B.n),key=p=>p.map(v=>Math.round(v*400)).join(',');
  const fs=F0.filter(f=>f.v.length>=3&&v3.dot(f.n,n0)>=-0.9),E=new Map();
  fs.forEach((f,i)=>{for(let k=0;k<f.v.length;k++){const a=key(f.v[k]),b=key(f.v[(k+1)%f.v.length]);if(a===b)continue;const ek=a<b?a+'|'+b:b+'|'+a;if(!E.has(ek))E.set(ek,[]);E.get(ek).push(i);}});
  const ar=f=>{let s=[0,0,0];for(let k=1;k+1<f.v.length;k++)s=v3.add(s,v3.cross(v3.sub(f.v[k],f.v[0]),v3.sub(f.v[k+1],f.v[0])));return Math.hypot(...s)/2;};
  const A_=fs.map(ar),used=fs.map(()=>false),G=[],cs=Math.cos(40*Math.PI/180);
  const order=fs.map((f,i)=>i).sort((a,b)=>A_[b]-A_[a]);
  for(const s0 of order){if(used[s0]||A_[s0]<1e-5)continue;const f0=fs[s0],n=f0.n;
    const e2=Math.abs(n[1])<0.6?norm(v3.sub([0,1,0],v3.mul(n,n[1]))):norm(v3.sub(B.t,v3.mul(n,v3.dot(B.t,n)))),e1=norm(v3.cross(e2,n));
    const g={faces:[],inner:new Set()};
    const add=(i,A,d,s,a2,d2,p2)=>{const F=fs[i];used[i]=true;const P2=F.v.map(p=>{const r=v3.sub(p,A),u=v3.dot(r,d),w=v3.dot(r,s);return[a2[0]+d2[0]*u+p2[0]*w,a2[1]+d2[1]*u+p2[1]*w];});
      const o={f:F,i,P2,A,d,s,a2,d2,p2,ar:A_[i]};let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P2.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);});o.bb=[x0,x1,y0,y1];g.faces.push(o);return o;};
    const Q=[add(s0,f0.fc,e1,e2,[0,0],[1,0],[0,1])];
    while(Q.length){const cur=Q.shift(),F=cur.f,m=cur.P2.length,c2=cur.P2.reduce((a,p)=>[a[0]+p[0]/m,a[1]+p[1]/m],[0,0]);
      for(let k=0;k<m;k++){const a=key(F.v[k]),b=key(F.v[(k+1)%m]);const ek=a<b?a+'|'+b:b+'|'+a;
        for(const j of E.get(ek)||[]){if(j===cur.i)continue;const H=fs[j];if(v3.dot(H.n,F.n)<cs)continue;g.inner.add(cur.i+':'+k);if(used[j])continue;
          const A=F.v[k],Bv=F.v[(k+1)%m],len=Math.hypot(...v3.sub(Bv,A));if(len<1e-4)continue;const d=norm(v3.sub(Bv,A)),s=norm(v3.cross(H.n,d));
          const a2=cur.P2[k],b2=cur.P2[(k+1)%m],l2=Math.hypot(b2[0]-a2[0],b2[1]-a2[1])||1,d2=[(b2[0]-a2[0])/l2,(b2[1]-a2[1])/l2];let p2=[-d2[1],d2[0]];
          const ps=(c2[0]-a2[0])*p2[0]+(c2[1]-a2[1])*p2[1],hs=v3.dot(v3.sub(H.fc,A),s);if((ps>0)===(hs>0))p2=[-p2[0],-p2[1]];
          Q.push(add(j,A,d,s,a2,d2,p2));}}}
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,tot=0,vA=0,tA=0,ny=0;for(const o of g.faces){x0=Math.min(x0,o.bb[0]);x1=Math.max(x1,o.bb[1]);y0=Math.min(y0,o.bb[2]);y1=Math.max(y1,o.bb[3]);tot+=o.ar;if(Math.abs(o.f.n[1])<0.45)vA+=o.ar;if(o.f.n[1]>0.7)tA+=o.ar;}
    Object.assign(g,{x0,x1,y0,y1,W:x1-x0,H:y1-y0,tot,vert:vA>tot*0.55,top:tA>tot*0.55,flat:g.faces.every(o=>o.f.n[1]>0.95),curved:g.faces.length>1});G.push(g);}
  return G;}
// 開いた平面の多角形を、面ごとに切り分けて厚みを付けて貼る
function bkClip(P,poly){let out=P;const m=poly.length;let sg=0;for(let k=0;k<m;k++){const a=poly[k],b=poly[(k+1)%m];sg+=a[0]*b[1]-b[0]*a[1];}sg=sg>=0?1:-1;
  for(let k=0;k<m&&out.length;k++){const a=poly[k],b=poly[(k+1)%m],side=p=>sg*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));const inp=out;out=[];
    for(let q=0;q<inp.length;q++){const P1=inp[q],P2=inp[(q+1)%inp.length],s1=side(P1),s2=side(P2);if(s1>=0)out.push(P1);if((s1>=0)!==(s2>=0)){const t=s1/(s1-s2);out.push([P1[0]+(P2[0]-P1[0])*t,P1[1]+(P2[1]-P1[1])*t]);}}}
  return out;}
const bkArea=P=>{let A=0;for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];}return Math.abs(A)/2;};
function bkSurf(g,out){
  const to3=(o,q,z)=>{const r=[q[0]-o.a2[0],q[1]-o.a2[1]],u=r[0]*o.d2[0]+r[1]*o.d2[1],w=r[0]*o.p2[0]+r[1]*o.p2[1],n=o.f.n;return[o.A[0]+o.d[0]*u+o.s[0]*w+n[0]*z,o.A[1]+o.d[1]*u+o.s[1]*w+n[1]*z,o.A[2]+o.d[2]*u+o.s[2]*w+n[2]*z];};
  const pb=P=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);});return[x0,x1,y0,y1];};
  const hit=(o,b)=>!(b[1]<o.bb[0]-1e-6||b[0]>o.bb[1]+1e-6||b[3]<o.bb[2]-1e-6||b[2]>o.bb[3]+1e-6);
  // 多角形（開いた平面）を面ごとに切って、z0〜z1 の厚みで貼る
  const poly=(P,z0,z1,col)=>{const b=pb(P);for(const o of g.faces){if(!hit(o,b))continue;const C=bkClip(o.P2,P);if(C.length<3||bkArea(C)<1e-5)continue;
      const lo=C.map(q=>to3(o,q,z0)),hi=C.map(q=>to3(o,q,z1)),m=C.reduce((a,q)=>[a[0]+q[0]/C.length,a[1]+q[1]/C.length],[0,0]),ref=to3(o,m,(z0+z1)/2);
      out.push(polyFace(hi,col,ref));for(let k=0;k<C.length;k++){const j=(k+1)%C.length;out.push(polyFace([lo[k],lo[j],hi[j],hi[k]],col,ref));}}};
  const R=(x0,x1,y0,y1,z0,z1,col)=>poly([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,col);
  const cov=(x0,x1,y0,y1)=>{const P=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],A=(x1-x0)*(y1-y0);if(A<=0)return 0;let s=0;const b=[x0,x1,y0,y1];for(const o of g.faces)if(hit(o,b)){const C=bkClip(o.P2,P);if(C.length>=3)s+=bkArea(C);}return s/A;};
  const IN=(x,y)=>g.faces.some(o=>x>=o.bb[0]-1e-6&&x<=o.bb[1]+1e-6&&y>=o.bb[2]-1e-6&&y<=o.bb[3]+1e-6&&inPoly(o.P2,x,y));
  // 外まわりの辺（となりに続きの面がない辺）
  const rim=[];for(const o of g.faces){const m=o.P2.length,c=o.P2.reduce((a,q)=>[a[0]+q[0]/m,a[1]+q[1]/m],[0,0]);for(let k=0;k<m;k++){if(g.inner.has(o.i+':'+k))continue;const A=o.P2[k],Bq=o.P2[(k+1)%m],l=Math.hypot(Bq[0]-A[0],Bq[1]-A[1]);if(l<0.05)continue;
    const d=[(Bq[0]-A[0])/l,(Bq[1]-A[1])/l];let s=[-d[1],d[0]];if((c[0]-A[0])*s[0]+(c[1]-A[1])*s[1]<0)s=[-s[0],-s[1]];rim.push({A,B:Bq,l,d,s});}}
  return{poly,R,cov,IN,rim};}
// ブロックの見た目（装甲の模様）
function bkLook(F0,B,col,G){const K=B.k;if(!K||K==='plain')return[];const out=[];let seed=Math.floor((B.o[0]*73+B.o[1]*37+B.o[2]*19)*100)|0;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  const dk=shadeHex(col,0.78),lt=shadeHex(col,1.08),bolt='#4a4a44';let cnt=0;
  for(const g of G||bkGroups(F0,B)){const W_=g.W,H_=g.H,x0=g.x0,y0=g.y0;if(W_<0.08||H_<0.08)continue;const {R,cov,IN,poly,rim}=bkSurf(g,out);
    const mg=(a,b,c2,d,v,k)=>Math.min(v,(b-a)*k,(d-c2)*k);
    const fit=(a,b,c2,d)=>cov(a,b,c2,d)>0.4?[a,b,c2,d]:null,ins=(a,b,c2,d)=>cov(a,b,c2,d)>0.75;
    const grid=(sx,sy,fn)=>{const nx=Math.max(1,Math.round(W_/sx)),ny=Math.max(1,Math.round(H_/sy)),gx=W_/nx,gy=H_/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){if(cnt>1400)return;fn(x0+i*gx,x0+(i+1)*gx,y0+j*gy,y0+(j+1)*gy,i,j);}};
    if(K==='bolt'){grid(1.2,1.0,(a,b,c2,d)=>{const g2=mg(a,b,c2,d,0.03,0.08);if(!fit(a+g2,b-g2,c2+g2,d-g2))return;cnt++;R(a+g2,b-g2,c2+g2,d-g2,0,0.04,rnd()<0.3?dk:col);
      const m=mg(a,b,c2,d,0.09,0.25),r=Math.min(0.03,m*0.6);for(const [x,y] of[[a+m,c2+m],[b-m,c2+m],[a+m,d-m],[b-m,d-m]].concat(b-a>0.5?[[(a+b)/2,c2+m],[(a+b)/2,d-m]]:[]).concat(d-c2>0.6?[[a+m,(c2+d)/2],[b-m,(c2+d)/2]]:[]))if(IN(x,y))R(x-r,x+r,y-r,y+r,0.04,0.07,bolt);
      if(b-a>0.6&&d-c2>0.5&&rnd()<0.35){const cx=(a+b)/2,cy=(c2+d)/2;R(cx-0.1,cx+0.1,cy-0.03,cy+0.03,0.04,0.06,dk);}});}
    else if(K==='era'){grid(0.45,0.4,(a,b,c2,d,i,j)=>{const g2=mg(a,b,c2,d,0.035,0.1);if(!fit(a+g2,b-g2,c2+g2,d-g2))return;cnt++;R(a+g2,b-g2,c2+g2,d-g2,0,0.09,(i+j)%3===0?dk:rnd()<0.2?lt:col);
      R(a+g2+0.02,b-g2-0.02,c2+g2+0.02,d-g2-0.02,0.09,0.1,shadeHex(col,0.9));const cx=(a+b)/2,cy=(c2+d)/2;if(IN(cx,cy))R(cx-0.03,cx+0.03,cy-0.03,cy+0.03,0.1,0.12,bolt);});}
    else if(K==='rib'){grid(0.22,H_,(a,b,c2,d)=>{const m=(a+b)/2,w=Math.min(0.05,(b-a)*0.25),g2=Math.min(0.02,(d-c2)*0.1);cnt++;R(m-w,m+w,c2+g2,d-g2,0,0.05,dk);R(m-w*0.5,m+w*0.5,c2+g2,d-g2,0.05,0.065,lt);});
      for(const y of[y0+0.06,y0+H_-0.06])R(x0,x0+W_,y-0.035,y+0.035,0,0.03,shadeHex(col,0.85));}
    else if(K==='slat'){const st=0.14;grid(W_,0.24,(a,b,c2,d)=>{const m=(c2+d)/2,hh=Math.min(0.04,(d-c2)*0.3);cnt++;R(a+0.02,b-0.02,m-hh*0.9,m+hh*0.9,st,st+0.05,dk);});
      grid(1.0,H_,(a,b,c2,d)=>{const x=a+Math.min(0.08,(b-a)*0.3);R(x-0.03,x+0.03,c2+0.05,d-0.05,0,st+0.05,bolt);for(let y=c2+0.2;y<d-0.1;y+=0.5)if(IN(x,y))R(x-0.05,x+0.05,y-0.03,y+0.03,st+0.05,st+0.08,bolt);});}
    else if(K==='patch'){grid(0.9,0.8,(a,b,c2,d)=>{if(rnd()<0.35)return;const w=(b-a)*(0.5+rnd()*0.5),h=(d-c2)*(0.5+rnd()*0.5),xa=a+rnd()*(b-a-w),ya=c2+rnd()*(d-c2-h);if(!ins(xa,xa+w,ya,ya+h))return;cnt++;
      R(xa,xa+w,ya,ya+h,0,0.03,[dk,lt,shadeHex(col,0.9),'#7a5a3a'][Math.floor(rnd()*4)]);R(xa-0.015,xa+w+0.015,ya-0.015,ya+0.012,0,0.04,'#3e3c36');
      for(const [x,y] of[[xa+0.05,ya+0.05],[xa+w-0.05,ya+0.05],[xa+0.05,ya+h-0.05],[xa+w-0.05,ya+h-0.05]])if(IN(x,y))R(x-0.02,x+0.02,y-0.02,y+0.02,0.03,0.05,bolt);});}
    else if(K==='rivet'){grid(1.5,1.2,(a,b,c2,d)=>{for(const y of[c2,d]){cnt++;R(a,b,y-0.035,y+0.035,0,0.025,dk);for(let x=a+0.1;x<b-0.05;x+=0.2)if(IN(x,y))R(x-0.02,x+0.02,y-0.02,y+0.02,0.025,0.045,bolt);}
      for(const x of[a,b]){R(x-0.035,x+0.035,c2,d,0,0.025,dk);for(let y=c2+0.1;y<d-0.05;y+=0.2)if(IN(x,y))R(x-0.02,x+0.02,y-0.02,y+0.02,0.025,0.045,bolt);}});}
    // 材質の統一で足した10種類（作者が選択 2026-12-18）
    else if(K==='panel'){grid(1.0,0.85,(a,b,c2,d,i,j)=>{const g2=mg(a,b,c2,d,0.025,0.06);if(!fit(a+g2,b-g2,c2+g2,d-g2))return;cnt++;R(a+g2,b-g2,c2+g2,d-g2,0,0.02,(i*3+j)%4===0?shadeHex(col,0.93):(i+j*2)%5===0?lt:col);
      R(a+g2+0.06,b-g2-0.06,d-g2-0.05,d-g2-0.035,0.02,0.026,dk);});}
    else if(K==='vent'){grid(1.1,0.8,(a,b,c2,d)=>{const m=mg(a,b,c2,d,0.08,0.2);const xa=a+m,xb=b-m,ya=c2+m,yb=d-m;if(xb-xa<0.2||yb-ya<0.15||!ins(xa,xb,ya,yb))return;cnt++;
      R(xa-0.03,xb+0.03,ya-0.03,yb+0.03,0,0.02,dk);R(xa,xb,ya,yb,0,0.022,'#262622');for(let y=ya+0.04;y<yb-0.01;y+=0.07)R(xa+0.02,xb-0.02,y-0.014,y+0.014,0.02,0.06,shadeHex(col,0.85));});}
    else if(K==='pipes'){const rows=Math.max(1,Math.round(H_/0.7));for(let q=0;q<rows;q++){const y=y0+H_*(q+0.5)/rows;for(const [o,r,c] of[[0,0.05,'#6a6a62'],[0.13,0.035,'#8a5a3a']]){cnt++;R(x0+0.05,x0+W_-0.05,y+o-r,y+o+r,0.01,0.01+r*1.8,c);R(x0+0.05,x0+W_-0.05,y+o-r*0.35,y+o+r*0.35,0.01+r*1.8,0.012+r*2,shadeHex(c,1.25));}
      for(let x=x0+0.25;x<x0+W_-0.1;x+=0.8)if(IN(x,y))R(x-0.035,x+0.035,y-0.08,y+0.2,0,0.13,'#3a3a32');}}
    else if(K==='hex'){const r=0.12,dx=r*1.732,dy=r*1.5;for(let row=0,y=y0+r*0.5;y<y0+H_+r;y+=dy,row++)for(let x=x0+(row%2?dx/2:0);x<x0+W_+dx;x+=dx){if(cnt>1400)break;const P=[];for(let e=0;e<6;e++){const an=e/6*Math.PI*2+Math.PI/6;P.push([x+Math.cos(an)*r*0.9,y+Math.sin(an)*r*0.9]);}
      if(cov(x-r*0.8,x+r*0.8,y-r*0.8,y+r*0.8)<0.5)continue;cnt++;poly(P,0,0.025,(Math.round(x*7)+row)%5===0?dk:(Math.round(x*3)+row)%7===0?lt:col);}}
    else if(K==='checker'){const sp=0.15;let q=0;for(let y=y0+sp/2;y<y0+H_;y+=sp)for(let x=x0+sp/2;x<x0+W_;x+=sp,q++){if(cnt>1400)break;if(!IN(x,y))continue;cnt++;const o=(Math.round((x-x0)/sp)+Math.round((y-y0)/sp))%2,l=0.05,w=0.012;
      const P=o?[[x-l,y-l*0.4-w],[x+l,y+l*0.4-w],[x+l,y+l*0.4+w],[x-l,y-l*0.4+w]]:[[x-l,y+l*0.4-w],[x+l,y-l*0.4-w],[x+l,y-l*0.4+w],[x-l,y+l*0.4+w]];poly(P,0,0.014,lt);}}
    else if(K==='weld'){grid(1.4,1.0,(a,b,c2,d)=>{cnt++;for(const y of[c2,d]){R(a,b,y-0.05,y+0.05,0,0.004,shadeHex(col,0.82));R(a,b,y-0.016,y+0.016,0.004,0.022,'#5a5650');}
      for(const x of[a,b]){R(x-0.05,x+0.05,c2,d,0,0.004,shadeHex(col,0.82));R(x-0.016,x+0.016,c2,d,0.004,0.022,'#5a5650');}});}
    else if(K==='perf'){const sp=0.11,hw=0.024;R(x0,x0+W_,y0,y0+H_,0,0.012,shadeHex(col,0.96));for(let y=y0+0.1;y<y0+H_-0.06;y+=sp)for(let x=x0+0.1+((Math.round((y-y0)/sp))%2?sp/2:0);x<x0+W_-0.06;x+=sp){if(cnt>1400)break;if(!IN(x-hw,y-hw)||!IN(x+hw,y+hw))continue;cnt++;R(x-hw,x+hw,y-hw,y+hw,0.012,0.014,'#1c1c1a');}}
    else if(K==='wood'){const tones=['#7a5a38','#6e5030','#86623e','#735536'],ph=0.2;for(let y=y0,q=0;y<y0+H_-0.02;y+=ph,q++){let x=x0;while(x<x0+W_-0.02){if(cnt>1400)break;const len=Math.min(x0+W_-x,1.1+rnd()*1.4);cnt++;const tc=mixHex(tones[Math.floor(rnd()*4)],col,0.18);
      R(x+0.006,x+len-0.006,y+0.008,Math.min(y0+H_,y+ph)-0.008,0,0.03,tc);for(const nx of[x+0.06,x+len-0.06])if(IN(nx,y+ph/2))R(nx-0.012,nx+0.012,y+ph/2-0.012,y+ph/2+0.012,0.03,0.036,'#3a3a34');x+=len;}}}
    else if(K==='rubber'){R(x0,x0+W_,y0,y0+H_,0,0.01,'#2c2c2a');for(let y=y0+0.05;y<y0+H_-0.03;y+=0.08){if(cnt>1400)break;cnt++;R(x0+0.03,x0+W_-0.03,y-0.018,y+0.018,0.01,0.024,'#383836');}}
    else if(K==='tile'){const tc=mixHex(col,'#d8d4c6',0.55);grid(0.3,0.3,(a,b,c2,d,i,j)=>{const g2=0.009;if(!fit(a+g2,b-g2,c2+g2,d-g2))return;cnt++;R(a+g2,b-g2,c2+g2,d-g2,0,0.022,(i*7+j*3)%9===0?shadeHex(tc,0.9):(i+j)%2?tc:shadeHex(tc,1.04));});}}
  return out;}
// 細部（いくつでも重ねられる）
const BKDT={edge:'縁の補強',weld:'溶接の筋',hatch:'点検ふた',grip:'取っ手',lug:'吊り輪',stripe:'警告の縞',rust:'さびのたれ',vent:'通気口',lamp:'灯火',
  band:'補強の帯',boltrow:'縁のボルト',pipe:'配管',step:'足掛け',rail:'手すり',plate:'番号の札',seam:'パネルの継ぎ目'};
function bkDet(F0,B,col,G){const D=B.d;if(!Array.isArray(D)||!D.length)return[];const out=[],has=k=>D.includes(k);let seed=Math.floor((B.o[0]*31+B.o[1]*17+B.o[2]*7)*100)|0;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
  const dk=shadeHex(col,0.72),stl='#5a5a54',blk='#2e2e2a',z0=(B.k&&B.k!=='plain')?(B.k==='era'?0.1:B.k==='slat'?0.04:0.045):0;
  for(const g of G||bkGroups(F0,B)){const W_=g.W,H_=g.H,x0=g.x0,x1=g.x1,y0=g.y0,y1=g.y1;if(W_<0.3||H_<0.3)continue;const {R,cov,IN,poly,rim}=bkSurf(g,out);
    const vert=g.vert&&W_>0.8&&H_>0.55,top=g.top,B4=(a,b,c2,d)=>cov(a,b,c2,d)>0.97;
    const bx=(a,b,c2,d,h0,h1,cl)=>R(a,b,c2,d,z0+h0,z0+h1,cl);
    // 辺に沿った帯（内側へ w）
    const strip=(e,o0,w,h0,h1,cl,t0,t1)=>{const a=t0==null?0:t0,b=t1==null?e.l:t1,P=k=>[e.A[0]+e.d[0]*k,e.A[1]+e.d[1]*k];const p=P(a),q=P(b);poly([[p[0]+e.s[0]*o0,p[1]+e.s[1]*o0],[q[0]+e.s[0]*o0,q[1]+e.s[1]*o0],[q[0]+e.s[0]*(o0+w),q[1]+e.s[1]*(o0+w)],[p[0]+e.s[0]*(o0+w),p[1]+e.s[1]*(o0+w)]],z0+h0,z0+h1,cl);};
    if(has('edge'))for(const e of rim)if(e.l>0.2)strip(e,0,0.09,0,0.035,dk);
    if(has('boltrow'))for(const e of rim){if(e.l<0.25)continue;const n=Math.max(1,Math.round(e.l/0.22));for(let k=0;k<n;k++){const t=(k+0.5)*e.l/n,x=e.A[0]+e.d[0]*t+e.s[0]*0.06,y=e.A[1]+e.d[1]*t+e.s[1]*0.06;if(IN(x,y))bx(x-0.025,x+0.025,y-0.025,y+0.025,0.035,0.065,stl);}}
    if(has('weld')){for(let x=x0+1.0;x<x1-0.2;x+=1.0)bx(x-0.012,x+0.012,y0,y1,0,0.014,'#4a4842');for(let y=y0+1.0;y<y1-0.2;y+=1.0)bx(x0,x1,y-0.012,y+0.012,0,0.014,'#4a4842');}
    if(has('seam')){const sx=W_/Math.max(1,Math.round(W_/0.6)),sy=H_/Math.max(1,Math.round(H_/0.5));for(let x=x0+sx;x<x1-0.05;x+=sx)bx(x-0.008,x+0.008,y0,y1,0,0.006,blk);for(let y=y0+sy;y<y1-0.05;y+=sy)bx(x0,x1,y-0.008,y+0.008,0,0.006,blk);}
    if(has('band')&&(g.curved||H_>1.2)){const n=Math.max(1,Math.round(H_/1.1));for(let k=1;k<=n;k++){const y=y0+H_*k/(n+1);bx(x0,x1,y-0.06,y+0.06,0,0.045,dk);for(let x=x0+0.12;x<x1-0.05;x+=0.25)if(IN(x,y))bx(x-0.02,x+0.02,y-0.02,y+0.02,0.045,0.07,stl);}}
    if(has('hatch')&&W_>1.1&&H_>0.9){const w=Math.min(0.75,W_*0.4),h=Math.min(0.6,H_*0.4),cx=(x0+x1)/2+(W_>2.5?W_*0.2:0),cy=(y0+y1)/2;if(B4(cx-w/2,cx+w/2,cy-h/2,cy+h/2)){bx(cx-w/2-0.03,cx+w/2+0.03,cy-h/2-0.03,cy+h/2+0.03,0,0.012,blk);bx(cx-w/2,cx+w/2,cy-h/2,cy+h/2,0,0.03,shadeHex(col,0.9));
      for(const [x,y] of[[-1,-1],[1,-1],[-1,1],[1,1]])bx(cx+x*(w/2-0.06)-0.025,cx+x*(w/2-0.06)+0.025,cy+y*(h/2-0.06)-0.025,cy+y*(h/2-0.06)+0.025,0.03,0.055,stl);bx(cx-0.12,cx+0.12,cy-0.025,cy+0.025,0.03,0.07,blk);bx(cx-w/2-0.05,cx-w/2,cy-0.1,cy+0.1,0,0.06,stl);}}
    if(has('grip')&&vert){const y=y1-0.35;for(const x of[x0+0.35,x1-0.35])if(IN(x,y)&&IN(x,y-0.3)){bx(x-0.02,x+0.02,y-0.3,y,0.09,0.12,stl);bx(x-0.02,x+0.02,y-0.3,y-0.26,0,0.12,stl);bx(x-0.02,x+0.02,y-0.04,y,0,0.12,stl);}}
    if(has('step')&&vert&&H_>0.9){const x=x1-0.55;for(let y=y0+0.3;y<y1-0.2;y+=0.32)if(IN(x-0.15,y)&&IN(x+0.15,y)){bx(x-0.17,x+0.17,y-0.02,y+0.02,0.1,0.14,stl);bx(x-0.17,x-0.13,y-0.02,y+0.02,0,0.14,stl);bx(x+0.13,x+0.17,y-0.02,y+0.02,0,0.14,stl);}}
    if(has('lug')&&g.flat){for(const x of[x0+0.3,x1-0.3])if(IN(x,(y0+y1)/2)){const y=(y0+y1)/2;bx(x-0.08,x+0.08,y-0.05,y+0.05,0,0.04,stl);bx(x-0.07,x+0.07,y-0.02,y+0.02,0.04,0.2,stl);bx(x-0.07,x-0.03,y-0.02,y+0.02,0.04,0.2,stl);bx(x+0.03,x+0.07,y-0.02,y+0.02,0.04,0.2,stl);}}
    if(has('rail')&&g.flat&&W_>1&&H_>0.8){const a=x0+0.12,b=x1-0.12,c2=y0+0.12,d=y1-0.12;const post=(x,y)=>{if(IN(x,y))bx(x-0.025,x+0.025,y-0.025,y+0.025,0,0.48,stl);};
      for(let x=a;x<=b+0.01;x+=(b-a)/Math.max(1,Math.round((b-a)/0.7)))for(const y of[c2,d])post(x,y);for(let y=c2;y<=d+0.01;y+=(d-c2)/Math.max(1,Math.round((d-c2)/0.7)))for(const x of[a,b])post(x,y);
      for(const y of[c2,d])for(const h of[0.26,0.45])bx(a,b,y-0.018,y+0.018,h,h+0.035,'#c8a030');for(const x of[a,b])for(const h of[0.26,0.45])bx(x-0.018,x+0.018,c2,d,h,h+0.035,'#c8a030');}
    if(has('pipe')&&W_>1&&H_>0.5){for(const [y,r] of[[y0+H_*0.72,0.05],[y0+H_*0.72-0.14,0.035]]){bx(x0+0.15,x1-0.15,y-r,y+r,0.05,0.05+r*1.6,'#6a6a62');bx(x0+0.15,x1-0.15,y-r*0.4,y+r*0.4,0.05+r*1.6,0.06+r*1.8,'#8a8a80');}
      for(let x=x0+0.3;x<x1-0.2;x+=0.6){const y=y0+H_*0.72-0.07;if(IN(x,y))bx(x-0.04,x+0.04,y-0.14,y+0.1,0,0.06,stl);}}
    if(has('stripe')&&vert){const h=0.14,y=y0+0.12;let q=0;for(let x=x0+0.05;x+0.2<x1;x+=0.2,q++)if(B4(x,x+0.2,y,y+h))bx(x,x+0.2,y,y+h,0,0.012,q%2?'#d8b030':'#222220');}
    if(has('plate')&&vert&&W_>1.2){const cx=x0+0.5,cy=y1-0.5,w=0.52,h=0.24;if(B4(cx-w/2,cx+w/2,cy-h/2,cy+h/2)){bx(cx-w/2,cx+w/2,cy-h/2,cy+h/2,0,0.02,'#d8d2b8');for(let k=0;k<4;k++){const x=cx-w/2+0.08+k*0.11;bx(x,x+0.07,cy-0.07,cy+0.07,0.02,0.026,'#2a2a26');}for(const x of[cx-w/2+0.03,cx+w/2-0.03])bx(x-0.012,x+0.012,cy-0.012,cy+0.012,0.02,0.035,stl);}}
    if(has('rust')&&vert){for(let q=0;q<Math.min(8,Math.floor(W_*1.4));q++){const x=x0+0.15+rnd()*(W_-0.3),l=0.2+rnd()*Math.min(1.2,H_*0.6),y=y1-0.05;if(IN(x,y)&&IN(x,y-l))bx(x-0.018-rnd()*0.02,x+0.018,y-l,y,0,0.006,['#7a4a2a','#8a5a32','#6a3e22'][q%3]);}}
    if(has('vent')&&vert&&W_>0.9&&H_>0.7){const w=Math.min(0.9,W_*0.45),h=Math.min(0.5,H_*0.35),cx=(x0+x1)/2-(W_>2.5?W_*0.2:0),cy=(y0+y1)/2+H_*0.1;if(B4(cx-w/2,cx+w/2,cy-h/2,cy+h/2)){bx(cx-w/2,cx+w/2,cy-h/2,cy+h/2,0,0.02,blk);
      for(let y=cy-h/2+0.06;y<cy+h/2-0.03;y+=0.08)bx(cx-w/2+0.04,cx+w/2-0.04,y-0.012,y+0.012,0.02,0.07,stl);}}
    if(has('lamp')&&vert){for(const x of[x0+0.18,x1-0.18]){const y=y1-0.15;if(IN(x,y)){bx(x-0.07,x+0.07,y-0.05,y+0.05,0,0.05,blk);bx(x-0.05,x+0.05,y-0.035,y+0.035,0.05,0.075,'#ffb030');}}}}
  return out;}
function bkPart(B,k){const col=shadeHex(B.c||CAB,0.97);const F=bkFaces(B,col);const G=(B.k&&B.k!=='plain')||B.wr||(B.d&&B.d.length)?bkGroups(F,B):null;const p=partOf(F.concat(bkLook(F,B,col,G),bkDet(F,B,col,G)));p.bk=k;return p;}
// ブロックは車体とは別に描く（制作画面で透かして見るため）。部屋の中へ入りこんだ所は切り取って描かない（作者の希望）
function blocksAll(base){VS_BK=[];if(!Array.isArray(CFG.bk))return;ROOMBOX=roomBoxes();CFG.bk.forEach((B,k)=>{if(!BKT[B.s])return;const p=bkPart(B,k);bkClipPart(p);p.lvk=clamp(Math.floor((B.o[1]+0.05)/LH),-1,NLV-1);if(p.lvk>=0&&BKT[B.s].M&&Math.abs(B.n[1])<0.5){const y=B.o[1]-p.lvk*LH;if(y+B.b/2>1.05&&B.b>0.2)p.sd=Math.abs(B.n[0])>Math.abs(B.n[2])?(B.n[0]>0?1:2):(B.n[2]>0?3:4);}VS_BK.push(p);});}
let VS_BK=[],ROOMBOX=[];
/* ---- 大型ブロックの表面に付ける部品（作者の希望 2026-12-16）：壁の装甲・装甲板・灯り・装置を、ブロックの面に沿って付ける ----
   データ：CFG.bs=[{id:ブロックの番号, u,v,w:ブロックの中の位置（0〜1）, nl:ブロックの中での面の向き, e:道具の名前（EDGET のキー）, lc:灯りの色, hl:装甲板の高さ}]
   ブロックを動かす・大きさを変えると、付けた所から面をたどり直して付いていく */
let BKID=1;
function bkIds(){if(!Array.isArray(CFG.bk))return;const seen=new Set();for(const B of CFG.bk)if(B&&isFinite(B.id))BKID=Math.max(BKID,B.id+1);
  for(const B of CFG.bk){if(!B)continue;if(!isFinite(B.id)||seen.has(B.id))B.id=BKID++;seen.add(B.id);}}
const bsKindC=E=>{const k=bsKind(E);return k==='warm'?'warm:'+(WARM[E.warm].cat||'arm'):k;};
const bsKind=E=>!E?null:(E.warm!=null&&WARM[E.warm])?'warm':(E.layer==='arm'&&E.st&&!E.retune)?'arm':(E.layer==='att'&&E.st)?'att':null;
const bsEraseKind=E=>!E?null:(E.waErase&&E.cat)?'warm:'+E.cat:(E.layer==='arm'&&!E.st&&!E.retune)?'arm':(E.layer==='att'&&!E.st&&!E.recolor)?'att':null;
function bkAxes(B){const n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t)),o=[B.o[0]-L/2,B.o[1]+FY,B.o[2]-W/2];return{n,t,v,o};}
// 部品を局所の座標（x＝横、y＝上、z＝面の外）から、面の上へ移す
function xfPart(p,P,U,V,N,dz){const M=q=>[P[0]+U[0]*q[0]+V[0]*q[1]+N[0]*(q[2]+dz),P[1]+U[1]*q[0]+V[1]*q[1]+N[1]*(q[2]+dz),P[2]+U[2]*q[0]+V[2]*q[1]+N[2]*(q[2]+dz)],
  R=q=>[U[0]*q[0]+V[0]*q[1]+N[0]*q[2],U[1]*q[0]+V[1]*q[1]+N[1]*q[2],U[2]*q[0]+V[2]*q[1]+N[2]*q[2]];
  for(const f of p.faces||[]){f.v=f.v.map(M);f.n=R(f.n);f.fc=M(f.fc);f.s=shadeOf(f.n);}
  if(p.lines)for(const l of p.lines){if(l.n)l.n=R(l.n);if(l.c)l.c=M(l.c);l.segs=l.segs.map(s=>s.map(M));}
  if(p.beam)p.beam=R(p.beam);const c=M([p.cx,p.cy,p.cz]);p.cx=c[0];p.cy=c[1];p.cz=c[2];return p;}
// 付けた所の面：ブロックの中の位置から外へ出て、面に向かって当て直す
function bsSpot(s,B,part){const A=bkAxes(B),loc=(u,v,w)=>{const x=(u-0.5)*B.a,y=((B.f?1-v:v)-0.5)*B.b,z=w*B.h;return[A.o[0]+A.t[0]*x+A.v[0]*y+A.n[0]*z,A.o[1]+A.t[1]*x+A.v[1]*y+A.n[1]*z,A.o[2]+A.t[2]*x+A.v[2]*y+A.n[2]*z];};
  const nl=s.nl||[0,0,1],Nw=norm([A.t[0]*nl[0]+A.v[0]*nl[1]*(B.f?-1:1)+A.n[0]*nl[2],A.t[1]*nl[0]+A.v[1]*nl[1]*(B.f?-1:1)+A.n[1]*nl[2],A.t[2]*nl[0]+A.v[2]*nl[1]*(B.f?-1:1)+A.n[2]*nl[2]]);
  const p0=loc(s.u,s.v,s.w),far=Math.max(B.a,B.b,B.h)+1,O=[p0[0]+Nw[0]*far,p0[1]+Nw[1]*far,p0[2]+Nw[2]*far];
  const h=part?rayHit([part],O,Nw.map(x=>-x)):null;return h?{P:h.P,N:norm(h.n)}:{P:p0,N:Nw};}
function bsFrame(N,B){const up=[0,1,0];let U=v3.cross(up,N);if(Math.hypot(...U)<0.2)U=norm(bkAxes(B).t);else U=norm(U);const V=norm(v3.cross(N,U));return{U,V};}
// 1つの部品を作る
function bsBuild(s,P,N,B){const E=EDGET[s.e],kind=bsKind(E);if(!kind)return[];const {U,V}=bsFrame(N,B),out=[];
  const g={n:[0,0,1],a:[-0.5,0],b:[0.5,0]};
  if(kind==='warm'){const W0=WARM[E.warm];if(W0.full){for(let b=0;b<3;b++){const ya=(b-1.5)*WSBAND,yb=ya+WSBAND;W0.draw(WAC(out,g,[[0,ya],[0,yb]],ya,yb,0.004,b));}}else{const ya=-WSBAND/2,yb=WSBAND/2;W0.draw(WAC(out,g,[[0,ya],[0,yb]],ya,yb,0.004,1));}out.forEach(p=>xfPart(p,P,U,V,N,-WSO));}
  else if(kind==='arm'&&ARMSTYLES[E.st]&&ARMSTYLES[E.st].front&&E.st!=='ram'){/* 舳先：前は面に付けても何も描かれなかった。幅2mのくさびを、付けた面から突き出す */const h=WSBAND*((s.hl==null?1:s.hl)+1),_r=prowRun;prowRun=()=>[W/2-1,W/2];
    try{for(const z of[-1,0])prowPart(out,0,'0,0,0',{g:{n:[1,0,0],a:[0,z],b:[0,z+1]}},-h/2,h/2,E.st,1);}finally{prowRun=_r;}xfParts(out,[N[0],N[1],N[2],0,V[0],V[1],V[2],0,-U[0],-U[1],-U[2],0,P[0],P[1],P[2],1]);}
  else if(kind==='arm'){const h=WSBAND*((s.hl==null?1:s.hl)+1);ARMV={st:E.st,sz:s.sz||1};armorDesign(out,g,-h/2,h/2,0.14,E.st,(s.u*977+s.v*131)|0);ARMV=null;out.forEach(p=>xfPart(p,P,U,V,N,-0.14));}
  else{const S=mkFrame([0,0,0],[1,0,0],[0,1,0],[0,0,1]);let H=S;const Nh=[N[0],0,N[2]],l=Math.hypot(Nh[0],Nh[2]);
    if(l>0.3){const nh=[Nh[0]/l,0,Nh[2]/l],L3=q=>[v3.dot(q,U),v3.dot(q,V),v3.dot(q,N)],nL=L3(nh),uL=L3([0,1,0]),tL=norm(v3.cross(uL,nL));H=mkFrame([0,0,0],tL,uL,nL);}
    attBuild(out,E.st,S,H,s.lc);out.forEach(p=>xfPart(p,P,U,V,N,0.005));}
  for(const p of out)p.bs=1;return out;}
let BSW=[];  // 描いた部品の場所（外す・塗るときに使う）
function bsAll(){BSW=[];if(!Array.isArray(CFG.bs)||!CFG.bs.length||!Array.isArray(CFG.bk))return;const byId=new Map(),pt=new Map();CFG.bk.forEach((B,k)=>{if(B)byId.set(B.id,B);});
  for(const p of VS_BK)if(p.bk!=null&&CFG.bk[p.bk])pt.set(CFG.bk[p.bk].id,p);
  CFG.bs.forEach((s,q)=>{const B=byId.get(s.id);if(!B||!BKT[B.s])return;const {P,N}=bsSpot(s,B,pt.get(s.id));const ps=bsBuild(s,P,N,B);const lvk=clamp(Math.floor((B.o[1]+0.05)/LH),-1,NLV-1);
    for(const p of ps){p.lvk=lvk;p.bsq=q;VS_BK.push(p);}BSW.push({q,P,N:norm(N)});});}
{const _b=blocksAll;blocksAll=function(base){bkIds();_b(base);try{bsAll();}catch(e){console.warn(e);}};}
{const _p=bkPick;bkPick=function(sx,sy){const [O,D]=bkRay(sx,sy);let best=null;for(const p of VS_BK){if(p.bk==null)continue;const h=rayHit([p],O,D);if(h&&(!best||h.t<best.t)){best=h;best.k=p.bk;}}return best;};}
// ブロックの面をタップした所に付ける（左右対称なら反対側の面にも）
function bsAddAt(h,E){h=snapHit(h,bkFaceParts(h.k));const B=CFG.bk[h.k];if(!B)return false;bkIds();const A=bkAxes(B),d=v3.sub(h.P,A.o),x=v3.dot(d,A.t),y=v3.dot(d,A.v),z=v3.dot(d,A.n);
  const N=norm(h.n),nl=[v3.dot(N,A.t),v3.dot(N,A.v)*(B.f?-1:1),v3.dot(N,A.n)];let yy=y/B.b+0.5;if(B.f)yy=1-yy;
  const s={id:B.id,u:r3(x/B.a+0.5),v:r3(yy),w:r3(z/B.h),nl:nl.map(r3),e:tool};if(E.layer==='att'&&ATTS[E.st].light)s.lc=lampCol;if(E.layer==='arm'){s.hl=armHl;if(E.st==='sponson')s.sz=SPSZ;}
  CFG.bs=Array.isArray(CFG.bs)?CFG.bs:[];if(CFG.bs.length>=400){toast('ブロックの表面の部品は400までです');return false;}CFG.bs.push(s);return true;}
function bsMirrorHit(h){const O=[h.P[0]+0,h.P[1],-h.P[2]],N=[h.n[0],h.n[1],-h.n[2]],o=v3.add(O,v3.mul(N,0.6)),D=N.map(x=>-x);let best=null;
  for(const p of VS_BK){if(p.bk==null)continue;const r=rayHit([p],o,D);if(r&&(!best||r.t<best.t)){best=r;best.k=p.bk;}}return best&&best.t<1.2?best:null;}
function bsTap(sx,sy){const E=EDGET[tool],kind=bsKind(E),ek=bsEraseKind(E),rc=E&&E.layer==='att'&&E.recolor;if(!kind&&!ek&&!rc)return null;
  const h=bkPick(sx,sy);if(!h)return null;const xw=wallPick(sx,sy);if(xw&&xw.t<h.t-0.05)return null;
  const snap=snapshot();let ok=false;
  if(kind){ok=bsAddAt(h,E);const sym=BKS&&BKS.mir;if(ok&&sym&&Math.abs(h.P[2])>0.2){const m=bsMirrorHit(h);if(m)bsAddAt(m,E);}if(ok)toast(`ブロックの面に「${E.name}」を付けました${sym?'（左右対称）':''}`);}
  else{const near=[];const pts=[h.P];if(BKS&&BKS.mir)pts.push([h.P[0],h.P[1],-h.P[2]]);
    for(const w of BSW){const s=CFG.bs[w.q];if(!s)continue;const k2=bsKindC(EDGET[s.e]);if(rc?k2!=='att'||!(ATTS[EDGET[s.e].st]||{}).light:k2!==ek)continue;if(pts.some(p=>Math.hypot(p[0]-w.P[0],p[1]-w.P[1],p[2]-w.P[2])<0.75))near.push(w.q);}
    if(!near.length){toast(rc?'その近くに灯りがありません':'その近くに外せる部品がありません');return true;}
    if(rc){for(const q of near)CFG.bs[q].lc=lampCol;toast(`灯り${near.length}つの色を変えました`);}else{const S=new Set(near);CFG.bs=CFG.bs.filter((s,q)=>!S.has(q));toast(`ブロックの表面の部品を${near.length}つ外しました`);}ok=true;}
  if(ok){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);}return true;}
// 部屋の中の空間（壁の内側）の箱。となりが部屋なら、そちら側は詰めない
function roomBoxes(){const B=[],e=0.085;for(let k=0;k<NLV;k++){const y0=lvY(k)+0.01,y1=lvY(k)+CABH-0.01;
  for(let j=0;j<W;j++){let i=0;while(i<L){if(!isRoom(k,i,j)){i++;continue;}const zn=isRoom(k,i,j-1),zp=isRoom(k,i,j+1),hh=rhI(k,i,j);let i1=i;
    while(i1+1<L&&isRoom(k,i1+1,j)&&rhI(k,i1+1,j)===hh&&isRoom(k,i1+1,j-1)===zn&&isRoom(k,i1+1,j+1)===zp)i1++;
    B.push([i-L/2+(isRoom(k,i-1,j)?-0.02:e),y0,j-W/2+(zn?-0.02:e),i1+1-L/2-(isRoom(k,i1+1,j)?-0.02:e),hh?lvY(k)+RHS[hh]-0.01:y1,j+1-W/2-(zp?-0.02:e)]);i=i1+1;}}}return B;}
// 多角形から箱の中の部分を取り除く（箱の6つの面で順に切り分け、外側の切れ端だけ残す）
function bkSubBox(P,b){const out=[];let cur=P;
  for(const [ax,d,sg] of[[0,b[0],-1],[0,b[3],1],[1,b[1],-1],[1,b[4],1],[2,b[2],-1],[2,b[5],1]]){let mn=1e9,mx=-1e9;for(const p of cur){const f=sg*(p[ax]-d);mn=Math.min(mn,f);mx=Math.max(mx,f);}
    if(mn>=-1e-6){out.push(cur);return out;}if(mx<=1e-6)continue;
    const A=[],I=[];for(let i=0;i<cur.length;i++){const p=cur[i],q=cur[(i+1)%cur.length],fp=sg*(p[ax]-d),fq=sg*(q[ax]-d);if(fp>=0)A.push(p);if(fp<=0)I.push(p);
      if(fp>0&&fq<0||fp<0&&fq>0){const t=fp/(fp-fq),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];A.push(x);I.push(x);}}
    if(A.length>=3)out.push(A);if(I.length<3)return out;cur=I;}
  return out;}
function bkClipPart(p){if(!ROOMBOX.length)return;const F=[];let cut=false;
  for(const f of p.faces){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const v of f.v)for(let q=0;q<3;q++){a[q]=Math.min(a[q],v[q]);b[q]=Math.max(b[q],v[q]);}
    let ps=[f.v];for(const X of ROOMBOX){if(a[0]>=X[3]||b[0]<=X[0]||a[1]>=X[4]||b[1]<=X[1]||a[2]>=X[5]||b[2]<=X[2])continue;cut=true;ps=ps.flatMap(P=>bkSubBox(P,X));if(!ps.length)break;}
    if(ps.length===1&&ps[0]===f.v){F.push(f);continue;}
    for(const P of ps){const fc=[0,0,0];P.forEach(v=>{fc[0]+=v[0]/P.length;fc[1]+=v[1]/P.length;fc[2]+=v[2]/P.length;});F.push(Object.assign({},f,{v:P,fc,fi:0,lv:null}));}}
  if(cut){p.faces=F;}}
// 画面の点からの光線
// 画面の点から車両の中へ入る線。脚の車両は、止まると車体が下がる（VT.bob）。描く物と同じだけ、線もずらす（作者の指示 2026-12-26「どこを触っても操作できるように」）
function bkRay(sx,sy){setupCam();const dx=(sx-CW/2+SCX)/focal,dy=-(sy-CH/2)/focal;return[[eye[0],eye[1]-(DRIVE.on?0:VT.bob||0),eye[2]],norm([FW[0]+RT[0]*dx+UP[0]*dy,FW[1]+RT[1]*dx+UP[1]*dy,FW[2]+RT[2]*dx+UP[2]*dy])];}
function bkHit(sx,sy){const [O,D]=bkRay(sx,sy);const parts=VS.base.concat(VS.hpx||[],VS_BK);for(const g of VS.lv)parts.push(...g.nw,...g.wf,...g.pf);return rayHit(parts,O,D);}
function bkPick(sx,sy){const [O,D]=bkRay(sx,sy);let best=null;for(const p of VS_BK){const h=rayHit([p],O,D);if(h&&(!best||h.t<best.t)){best=h;best.k=p.bk;}}return best;}
const r3=x=>Math.round(x*1000)/1000;
function bkMake(P,n){n=norm(n);
  // 軸に沿った面なら 0.25 マスにそろえる
  const g=[P[0]+L/2,P[1]-FY,P[2]+W/2],stp=SNSTEP();/* 基準点（車両のマス目に合わせた0.25mごとの点）に置く。作者の指示 2026-12-18 */if(stp)for(let a=0;a<3;a++)if(Math.abs(n[a])<0.2)g[a]=Math.round(g[a]/stp)*stp;if(BKS.mir&&Math.abs(n[2])<0.2&&Math.abs(g[2]-W/2)<0.15)g[2]=W/2;
  for(let a=0;a<3;a++)if(Math.abs(n[a])>0.98)n[a]=Math.sign(n[a]);
  let t0=Math.abs(n[1])>0.7?[1,0,0]:norm(v3.cross([0,1,0],n));t0=norm(v3.sub(t0,v3.mul(n,v3.dot(t0,n))));
  const q=BKS.r*Math.PI/180,c=Math.cos(q),sn=Math.sin(q),cr=v3.cross(n,t0);const t=[0,1,2].map(a=>r3(t0[a]*c+cr[a]*sn));
  return{s:BKS.s,o:g.map(r3),n:n.map(r3),t,a:BKS.a,b:BKS.b,h:BKS.h,f:false,c:BKS.c||undefined,k:BKS.k!=='plain'?BKS.k:undefined,wr:BKS.wr&&BKS.wr.some(v=>v)?BKS.wr.slice():undefined,d:BKS.d.length?BKS.d.slice():undefined};}
function bkMirror(B){const M=JSON.parse(JSON.stringify(B));M.o[2]=r3(W-B.o[2]);M.n[2]=-B.n[2];M.t[2]=-B.t[2];M.f=!B.f;
  if(B._0){const Z=M._0;Z.o[2]=r3(W-B._0.o[2]);Z.n[2]=-B._0.n[2];Z.t[2]=-B._0.t[2];Z.f=!B._0.f;}return M;}
function bkSame(A,B){return A.s===B.s&&Math.hypot(A.o[0]-B.o[0],A.o[1]-B.o[1],A.o[2]-B.o[2])<0.05&&Math.hypot(A.n[0]-B.n[0],A.n[1]-B.n[1],A.n[2]-B.n[2])<0.05;}
function bkTap(x,y){if(!editable()){toast('改造は都市の中でだけできます');return;}
  if(tool==='blkAdd'){const h=bkHit(x,y);if(!h){toast('車両の壁・屋根・ブロックの面をタップしてください');return;}
    pushHist();if(!Array.isArray(CFG.bk))CFG.bk=[];const B=bkMake(h.P,h.n);CFG.bk.push(B);const fcx=typeof bgFaceSwap==='function'?bgFaceSwap(B):0;let two=false;
    if(BKS.mir){const M=bkMirror(B);if(!bkSame(M,B)){CFG.bk.push(M);two=true;}}
    if(CFG.bk.length>400)CFG.bk.splice(0,CFG.bk.length-400);changed(true);toast(`「${BKT[B.s].n}」を${two?'左右に':''}貼りました（横${B.a}×縦${B.b}×厚み${B.h}m）${fcx?`。同じ所にあった前の部品${fcx}個と入れ替えました（「戻す」で戻せます）`:''}`);return;}
  const h=bkPick(x,y);if(!h){toast('ブロックをタップしてください');return;}const B=CFG.bk[h.k];pushHist();
  const mi=BKS.mir?CFG.bk.findIndex((o,k)=>k!==h.k&&bkSame(o,bkMirror(B))):-1;const ks=[h.k].concat(mi>=0?[mi]:[]);
  if(tool==='blkDel'){CFG.bk=CFG.bk.filter((o,k)=>!ks.includes(k));toast('ブロックを外しました');}
  else if(tool==='blkColor'){const v=PTAB()?ptBrush():BKS.c;ks.forEach(k=>bkSetPaint(CFG.bk[k],v));toast(v?'ブロックを塗りました':'ブロックを元の色に戻しました');}
  else if(tool==='blkPaint'){ks.forEach(k=>{if(BKS.k!=='plain')CFG.bk[k].k=BKS.k;else delete CFG.bk[k].k;if(BKS.wr&&BKS.wr.some(v=>v))CFG.bk[k].wr=BKS.wr.slice();else delete CFG.bk[k].wr;if(BKS.d.length)CFG.bk[k].d=BKS.d.slice();else delete CFG.bk[k].d;});toast('ブロックの見た目・細部を変えました');}
  else if(tool==='blkSize'){ks.forEach(k=>Object.assign(CFG.bk[k],{s:BKS.s,a:BKS.a,b:BKS.b,h:BKS.h}));toast('選んでいる形と大きさに変えました');}
  changed(true);}
function drawVehBody(sky,t,main){
  // ---- 足回り ----
  PERF.cat='足回り';
  useMain(sky.light,false);
  // 運転中は、履帯も車体と一緒に地面の傾きに合わせる（凹凸の追従 2026-12-18）
  const GT=DRIVE.on&&!CBREC?M4.mul(M4.rz(VEH.pitch),M4.rx(VEH.roll)):MODEL_ID;const GTR=R=>{const X=fpTrackM(R);return X?M4.mul(GT,X):GT;}; // 1本ずつ自由に動かした履帯
  GGF=DRIVE.on&&!CBREC?ggMake(VEH,VEH.pitch,VEH.roll,typeof mudSink==='function'?mudSink():0):null;
  if(!legMode())drawMesh(GM.inner,GT);
  const SZ=k=>{const m=M4.id();m[10]=k;return m};
  TK.rows.forEach((R,k)=>{const T=R.T||{},GT=GTR(R);if(GM.innerR&&GM.innerR[k]&&!T.hid)drawMesh((!CBREC&&trkRowFar(R,k)?GM.innerF:GM.innerR)[k],GT,{paint:pv(T.pc)});if(GM.coverR&&GM.coverR[k])drawMesh(GM.coverR[k],GT,{paint:pv(T.ac)});});
  for(const R of TK.rows)if(!(R.T&&R.T.hid))for(const U of R.units){const GX=GTR(R),GTm=m=>GX===MODEL_ID?m:M4.mul(GX,m),ang=-trvAt(R.zc),lod=!CBREC&&trkLod(R),S=(x,y)=>(lod&&trkFar(x,y,R.zc)?'F':'')+R.s,z=R.zc,zs=SZ((R.tw||CFG.tw)/CFG.tw),po={paint:pv(R.T&&R.T.pc)};
    for(const r of U.rollers)drawMesh(GM['roller'+S(r.x,r.y)],GTm(M4.mul(M4.tr(r.x,r.y,z),M4.mul(zs,M4.rz(ang/r.r)))),po);
    // 左右の履帯で同じ転輪の組を使い回しているので、上下の量は履帯ごとに持つ
    const WO=R._wo||(R._wo=new Map()),wo=trkWheelOff(U,z,R.tw||CFG.tw,0,WO.get(U));WO.set(U,wo);
    U.wheels.forEach((w,k)=>{drawMesh(GM['wheel'+S(w.x,w.y)],GTm(M4.mul(M4.tr(w.x,w.y+wo[k],z),M4.mul(zs,M4.rz(ang/w.r+w.ph)))),po);if(CBREC&&CBREC.length)CBREC[CBREC.length-1].gw={R,U,k};});
    const id=U.idl;drawMesh(GM['idler'+S(id.x,id.y)],GTm(M4.mul(M4.tr(id.x,id.y,z),M4.mul(zs,M4.rz(ang/id.r)))),po);
  }
  // 履板
  const TKV=TK.rows.filter(R=>!(R.T&&R.T.hid));let NI=0;for(const R of TKV)for(const U of R.units)NI+=U.N;
  const inst=new Float32Array(NI*8),FI=[];let k8=0;const phases=[],LG=[]; // LG：同じ動かし方の履板のまとまり {X,o:始まり,n}
  for(const R of TKV)for(const U of R.units){const sp=U.spr;let sprPhase=null;const lod=!CBREC&&trkLod(R),k0=k8,X=fpTrackM(R);
    {const zc=R.zc,s=R.s,wo=GGF&&R._wo?R._wo.get(U):null;
      for(let k=0,tv=trvAt(zc);k<U.N;k++){let sv=(k*U.pitch-tv)%U.Lt;if(sv<0)sv+=U.Lt;const q=trackAt(U,sv);if(wo)trkBend(U,q,wo);
        if(lod&&trkFar(q[0],q[1],zc))FI.push(q[0],q[1],q[2],q[3],zc,s*(R.tw||CFG.tw)/CFG.tw,hash(k),hash(k+7)); // 遠い履板は軽い形で
        else{inst[k8++]=q[0];inst[k8++]=q[1];inst[k8++]=q[2];inst[k8++]=q[3];inst[k8++]=zc;inst[k8++]=s*(R.tw||CFG.tw)/CFG.tw;inst[k8++]=hash(k);inst[k8++]=hash(k+7);}
        if(sprPhase===null&&q[0]>sp.x+0.05){const dx=q[0]-sp.x,dy=q[1]-sp.y;if(Math.abs(Math.hypot(dx,dy)-sp.rp)<0.03)sprPhase=Math.atan2(dy,dx)+(U.pitch/2)/sp.rp;}}}
    {const n=(k8-k0)/8,g=LG[LG.length-1];if(!n);else if(g&&!g.X&&!X)g.n+=n;else LG.push({X,o:k0/8,n});}
    phases.push(sprPhase!==null?sprPhase:-trvAt(R.zc)/sp.rp);}
  gl.useProgram(PN.p);gl.uniformMatrix4fv(PN.u.uVP,false,GT===MODEL_ID?VPm:M4.mul(VPm,GT));gl.uniform3fv(PN.u.uLight,sky.light);gl.uniform3fv(PN.u.uLD,LDC);gl.uniform1f(PN.u.uFogOn,fogAmt(false));if(PN.u.uFogD)gl.uniform2fv(PN.u.uFogD,fogD());gl.uniform1f(PN.u.uAlpha,1);gl.uniform4fv(PN.u.uTint,[0,0,0,0]);
  gl.uniform3fv(PN.u.uRust,C_RUST.map(v=>v/255));gl.uniform1f(PN.u.uNight,NIGHT);gl.uniform3fv(PN.u.uGlass,GLASS.map(v=>v/255));gl.uniform3fv(PN.u.uEye,eye);gl.uniform3fv(PN.u.uFog,HAZE.map(v=>v/255));
  if(FI.length){inst.set(FI,k8);LG.push({X:null,o:k8/8,n:FI.length/8,F:true});}const LG1=LG;
  for(const g of LG1){const LM=g.F?GM.linkF:GM.link;gl.bindVertexArray(LM.vao);if(g.X)gl.uniformMatrix4fv(PN.u.uVP,false,M4.mul(VPm,M4.mul(GT,g.X)));else if(LG1.length>1)gl.uniformMatrix4fv(PN.u.uVP,false,GT===MODEL_ID?VPm:M4.mul(VPm,GT));
    gl.bindBuffer(gl.ARRAY_BUFFER,LM.ib);gl.bufferData(gl.ARRAY_BUFFER,LG1.length>1?inst.subarray(g.o*8,(g.o+g.n)*8):inst,gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,LM.count,g.n);}
  if(CBREC&&CBREC.length&&CBREC[CBREC.length-1].link)CBREC[CBREC.length-1].tk=TKV.flatMap(R=>R.units.map(U=>({R,U,z:R.zc,tw:R.tw||CFG.tw})));
  useMain(sky.light,false);
  {let ui=0;for(const R of TKV)for(const U of R.units){const GX=GTR(R),GTm=m=>GX===MODEL_ID?m:M4.mul(GX,m),sp=U.spr;drawMesh(GM['spr'+(!CBREC&&trkLod(R)&&trkFar(sp.x,sp.y,R.zc)?'F':'')+R.s],GTm(M4.mul(M4.tr(sp.x,sp.y,R.zc),M4.mul(SZ((R.tw||CFG.tw)/CFG.tw),M4.rz(phases[ui++])))),{paint:pv(R.T&&R.T.pc)});}}
  // ---- 車体 ----
  VT.on=true;VT.bob=driving?(Math.sin(t*9)*0.025+Math.sin(t*3.1)*0.02)*TN.drvH:0;if(legMode())VT.bob+=legOffUpdate();
  if(DRIVE.on){const q=rcTilt();VT.rx=STATS.roll+VEH.roll+q[1];VT.rz=STATS.pitch+VEH.pitch+bjNose()+q[0];}else if(mode==='out'&&editMode==='view'&&!legMode()){VT.rx=STATS.roll;VT.rz=STATS.pitch;}else{VT.rx=0;VT.rz=0;}
  if(legMode()&&GGF)GGF=ggMake(VEH,VT.rz,VT.rx,typeof mudSink==='function'?mudSink():0); // 荷の偏りの傾きも入れた面から測る
  const VM=vehMatrix();
  // 降着（作者の希望）：脚のときはエンジンなど車体の下の物も車体と一緒に上下させる
  if(legMode()){drawMesh(GM.inner,VM);drawLegs(VM);}
  if(tireMode())drawTires(VM);
  drawArms(VM);
  GHOSTA=baseOn()&&mode==='out'?0.28:1;
  PERF.cat='車体・部屋';
  inCut(VM,1,()=>drawMesh(GM.base,VM));
  const dyn=[];
  // 昇降機のかご
  for(const o of items){if(o.t!=='elevator')continue;const y=FY+(ELEVY.has(o.id)?ELEVY.get(o.id):o.lv*LH);if(mode==='in'&&y>lvY(curLv)+0.1)continue;const x0=o.i-L/2,z0=o.j-W/2;
    rmCar(dyn,x0,y,z0);}
  // クレーンのフック
  updRot(t);
  for(const c of CRANES){if(mode==='in'&&c.lv>curLv)continue;let tipX=c.tipX,tipZ=c.tipZ;if(c.rot&&c.piv){const q=rotPt([c.tipX,0,c.tipZ],c.piv[0],c.piv[2],c.rot.cur);tipX=q[0];tipZ=q[2];}
    if(mode==='out'&&editMode==='ext'&&!extTool()&&c.lv>curLv)continue;const sw=makeOn()?0:Math.sin(t*1.7+c.id)*(0.04+speedNow*0.012)+Math.sin(t*0.6)*0.02,Lc=c.Lc||2.1;/* 制作画面では、フックを揺らさない */const hxp=tipX+Math.sin(sw)*Lc,hyp=c.tipY-Math.cos(sw)*Lc,z=tipZ;
    const hn=dyn.length;hookParts(hxp,hyp,z,c.hs||1,[tipX-0.03,c.tipY,z],dyn);const hi=items.find(o=>o.id===c.id);if(hi&&hi.pc)ptTint(dyn.slice(hn),typeof hi.pc==='string'?hi.pc:hi.pc.c[0]);}
  if(mode==='in'){
    const vl=vehLight();
    for(let k=0;k<NLV;k++){if(k>curLv)break;useMain(k===curLv?vl:sky.light,false);drawMesh(GM.lv[k].nw,VM);if(k<curLv){drawMesh(GM.lv[k].wf,VM);drawMesh(GM.lv[k].pf,VM);}}
    useMain(vl,false);
    const ck=cutKeyNow();if(VS.cutKey!==ck)buildCutWalls(ck);if(GLwallKey!==VS.cutKey){GM.cut=fillMesh(GM.cut||mkMesh(),VS.cut,{});freePanels(GM.cutPan);panelMeshes(VS.cutPan);GM.cutPan=VS.cutPan;GLwallKey=VS.cutKey;}
    drawMesh(GM.cut,VM);
    PERF.cat='設置物・扉・窓';{const gls=[];useMain(sky.light,false);inCut(VM,1,()=>drawRot(VM,e=>e.lv<=curLv));drawPanels(VS.dpan,VM,P=>lvOfKey(P.key)<curLv,gls);useMain(vl,false);drawPanels(VS.cutPan,VM,null,gls);drawGlass(gls);}
    PERF.cat='乗組員・動く物';if(main)drawGrid(VM);
    const cp=[],mk=makeOn();/* 制作画面では人を描かない（作者の指示 2026-12-27） */crew.forEach(c=>{if(!mk&&Math.abs(c.wy-curLv*LH)<LH*0.75)crewParts(c,cp);else c._head=null;});cp.push(...dyn);drawMesh(dynMesh('crew',cp),VM);
    if(main)drawFloorEdit(VM);
  }else{
    // 外観編集で床を使う道具（部屋・装備・選択）のとき：編集中の階より上は半透明にして、マス目を出す
    const fe=editMode==='ext'&&!extTool()&&!CFG.tb,top=fe?curLv:NLV-1;
    for(let k=0;k<=top;k++){drawMesh(GM.lv[k].nw,VM);drawMesh(GM.lv[k].wf,VM);drawMesh(GM.lv[k].pf,VM);}
    PERF.cat='設置物・扉・窓';drawRot(VM,fe?e=>e.lv<=curLv:null);
    {const gls=[];drawPanels(VS.dpan,VM,fe?P=>lvOfKey(P.key)<=curLv:null,gls);drawGlass(gls);}
    GHOSTA=1;PERF.cat='乗組員・動く物';if(fe&&main){drawGrid(VM);drawFloorEdit(VM);}
    // 外観で装甲・窓を付けるときの印
    if(main&&extTool()&&!(typeof GHO!=='undefined'&&GHO.on)){const ws=extBox?boxTargets():[epaint&&epaint.last||hoverWall].filter(Boolean);const hp=[];for(const w of ws){const A=armGeo(w.k,w.i+','+w.j+','+w.d);if(A){const ok=edgeTargets(w).ok;const E=EDGET[tool];const col=ok?(E.st&&E.st!=='none'||E.paint||E.body||E.wshape!=null||E.warm?'#70e070':'#f0a040'):'#ff3020';const y0=lvY(w.k);
      const mk=toolMask();if(A.room&&mk.includes('r'))hp.push(edgeBox(A.g,0.15,0.2,y0,y0+CABH,col,{em:1}));if(A.deck&&mk.includes('d'))hp.push(edgeBox(A.g,0.01,0.06,y0,y0+1.05,col,{em:1}));if(A.hull&&mk.includes('h'))hp.push(edgeBox(A.g,A.hoff+0.01,A.hoff+0.06,effClear(),FY,col,{em:1}));}}
      if(hp.length){gl.depthMask(false);drawMesh(dynMesh('whl',hp),VM,{alpha:0.45,noLines:true});gl.depthMask(true);}}
    const mkc=makeOn();for(const c of crew){if(mkc){c._head=null;continue;}const [k,i,j]=decN(crewNode(c));
      if(c.pose==='climb'&&!c.path.length&&!c.final){const lk=items.find(o=>o.t==='lookout'&&o.lv===k&&o.i===i&&o.j===j);
        if(lk&&surf(k+1,i,j)===3){crewParts(Object.assign({},c,{px:lk.i+0.5,pz:lk.j+0.5,wy:(k+1)*LH+2.5,py:0,pose:'stand',face:[1,0]}),dyn);continue;}}
      if(k===0&&bgOn()||isOut(k,i,j)||c.path.length&&c.path[0][3]!=='walk')crewParts(c,dyn);else c._head=null;}
    drawMesh(dynMesh('extdyn',dyn),VM);
    if(fe&&top<NLV-1){gl.depthMask(false);for(let k=top+1;k<NLV;k++){drawMesh(GM.lv[k].nw,VM,{alpha:0.16,noLines:true});drawMesh(GM.lv[k].wf,VM,{alpha:0.16,noLines:true});}gl.depthMask(true);}
  }
  PERF.cat='大型ブロック';inCut(VM,0,()=>drawBlocks(VM));PERF.cat='';
}
/* ブロックの軽い形（作者の了承 2026-12-26。歩行戦車1が iPad で落ちるため）。形を3つに分ける：いつも描く面（m）・近くでだけ描く細かい面（m.fine）・遠くでだけ描く代わりの面（m.far）。
   細かい面＝ボルトの側面・座金・板のふちの面取りと、表面に付けた小さな部品。遠くでは、ボルトは頭だけ、板のふちは側面と面取りを1枚にした面（f.lv）で描く。印（f.fi・f.lv）は js/block-skin.js が付ける。
   m.fine は、近づくまで作らない（開いたときの記憶を減らす）。組み直したとき、遠ければ捨てる */
const BKFAR={on:false,D:11,box:[],small:.07};
function bkSplit(P){const C=[],F=[],G=[],eq=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<.3;
  for(const p of P){const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];let mk=false;for(const f of p.faces||[]){if(f.fi||f.lv)mk=true;for(const v of f.v)for(let q=0;q<3;q++){if(v[q]<a[q])a[q]=v[q];if(v[q]>b[q])b[q]=v[q];}}
    if(p.bsq!=null&&!p.em&&!p.lines&&Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])<BKFAR.small){F.push(p);continue;}
    if(!mk||p.sm){C.push(p);continue;}
    const c=[],d=[],g=[];for(const f of p.faces){if(f.lv){d.push(f);/* 形を動かしたあとに、代わりの面だけ古い場所に残っていないか */const ok=f.lv.length===f.v.length&&f.v.every((v,i)=>eq(v,f.lv[i]));g.push(ok?Object.assign({},f,{v:f.lv},f.lf&&{n:f.lf.n,s:f.lf.s},f.lc&&{c:f.lc}):f);}else(f.fi?d:c).push(f);}
    C.push(Object.assign({},p,{faces:c}));F.push(Object.assign({},p,{faces:d,lines:null}));if(g.length)G.push(Object.assign({},p,{faces:g,lines:null}));BKFAR.box.push([...a,...b]);}
  return[C,F,G];}
function bkFill(m,P,opt){if(m===GM.bk[0])BKFAR.box=[];const [C,F,G]=bkSplit(P);fillMesh(m,C,opt);m.src=F.length?F:null;m.fok=false;if(BKFAR.on&&m.fine){freeMesh(m.fine);m.fine=null;}
  if(G.length)m.far=fillMesh(m.far||mkMesh(),G,opt);else if(m.far){freeMesh(m.far);m.far=null;}return m;}
function bkNear(){let m=1e9;for(const b of BKFAR.box){let s=0;for(let q=0;q<3;q++){const d=Math.max(b[q]-eye[q],0,eye[q]-b[q+3]);s+=d*d;}if(s<m)m=s;}const r=BKFAR.D*(BKFAR.on?.96:1.04);BKFAR.on=m>r*r;}
function bkDraw(m,VM,o){drawMesh(m,VM,o);if(!m.src)return;if(BKFAR.on){if(m.far)drawMesh(m.far,VM,o);return;}if(!m.fok){m.fine=fillMesh(m.fine||mkMesh(),m.src,{});m.fok=true;}drawMesh(m.fine,VM,o);}
// 大型ブロック：制作画面では左の「ブロック」の滑りで透かせる（作者の希望）。車内の表示では今の階より上の階のブロックは描かない
let BKALPHA=1;try{const v=parseFloat(localStorage.getItem('crawlerBkAlpha'));if(v>=0&&v<=1)BKALPHA=v;}catch(e){}
function drawBlocks(VM){if(!GM.bk)return;const ws=!DRIVE.on&&!document.body.classList.contains('titling');let a=ws?BKALPHA:1;if(baseOn()&&mode==='out')a=Math.min(a,0.28);
  if(a<0.01)return; // 100%透過：ブロックを描かない（作者の希望 2026-12-16）
  const lim=mode==='in'?curLv:NLV-1;if(a<0.99)gl.depthMask(false);if(!CB.building&&GM.bk.some(m=>m&&m.src)||(GM.bkS||[]).some(q=>q.m.src))bkNear();
  for(let q=0;q<GM.bk.length;q++){if(q-1>lim||!GM.bk[q])continue;bkDraw(GM.bk[q],VM,{alpha:a,noLines:a<0.99&&a<0.5});}
  for(const q of GM.bkS||[]){if(q.k>lim)continue;if(mode==='in'&&(q.sd===1?eye[0]>L/2:q.sd===2?eye[0]<-L/2:q.sd===3?eye[2]>W/2:eye[2]<-W/2))continue;bkDraw(q.m,VM,{alpha:a,noLines:a<0.99&&a<0.5});}
  if(a<0.99)gl.depthMask(true);}
/* ---- 床の編集用：マス目・印・置く前の影 ---- */
function drawGrid(VM){
    GM.grid=GM.grid||mkMesh();if(GM.gridKey!==curLv+':'+FY+':'+VS.cutKey){const Lv=[];const c=[0.12,0.1,0.08,0.28];const y=lvY(curLv)+0.023;
      for(let j=0;j<W;j++)for(let i=0;i<L;i++){if(!surf(curLv,i,j)||HOLES.has(NID(curLv,i,j)))continue;const x0=i-L/2,z0=j-W/2;Lv.push(x0,y,z0,...c,x0+1,y,z0,...c,x0,y,z0,...c,x0,y,z0+1,...c);}
      if(curLv>0){const k=curLv-1,cc=[0.35,0.85,1.0,0.75],y2=y+0.004;
        for(let j=0;j<W;j++)for(let i=0;i<L;i++){if(surf(k,i,j)!==1)continue;for(const [dx,dz] of DIR4){if(surf(k,i+dx,j+dz)===1)continue;const g=edgeGeo(i,j,dx,dz);Lv.push(g.a[0],y2,g.a[1],...cc,g.b[0],y2,g.b[1],...cc);}}
        for(const o of items){if(o.lv!==k||!['stairs','elevator','hatch','ladder'].includes(o.t))continue;const [fw,fd]=fp(o);const x0=o.i-L/2,z0=o.j-W/2,c2=[1,0.85,0.3,0.9];
          Lv.push(x0,y2,z0,...c2,x0+fw,y2,z0+fd,...c2,x0+fw,y2,z0,...c2,x0,y2,z0+fd,...c2);}}
      gl.bindBuffer(gl.ARRAY_BUFFER,GM.grid.lin.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Lv),gl.STATIC_DRAW);GM.grid.lin.count=Lv.length/7;GM.gridKey=curLv+':'+FY+':'+VS.cutKey;}
    drawMesh(GM.grid,VM);
}
function drawFloorEdit(VM){GHOSTA=1;
    gl.depthMask(false);
    if(editMode==='ext'&&(planView||baseOn())&&isTrackTab(palTab.ext))drawPlaceGrid(VM);
    const marks=floorMarkParts();if(marks.length)drawMesh(dynMesh('marks',marks),VM,{alpha:0.35});
    if(PAINT[tool]&&PAINT[tool].track||gearView()&&!legMode()&&!tireMode()){const ps=[];TK.rows.forEach((R,n)=>{const us=R.units;const x0=Math.min(...us.map(u=>u.idl.x-u.idl.r)),x1=Math.max(...us.map(u=>u.spr.x+u.spr.rp));
        ps.push(boxPart(x0,FY+0.1,R.zc-R.tw/2,x1,FY+0.14,R.zc+R.tw/2,'#ffc040',{em:1}));for(let u=1;u<us.length;u++){const x=(us[u-1].spr.x+us[u].idl.x)/2;ps.push(boxPart(x-0.04,FY+0.12,R.zc-R.tw/2,x+0.04,FY+0.18,R.zc+R.tw/2,'#202020',{em:1}));}});
      if(ps.length){gl.disable(gl.DEPTH_TEST);drawMesh(dynMesh('trk',ps),VM,{alpha:0.45});gl.enable(gl.DEPTH_TEST);}}
    if((PAINT[tool]&&PAINT[tool].track||palTab.ext==='エンジン')&&editMode==='ext'&&mode!=='in'){const ps=engineOverlay();if(ps.length){gl.disable(gl.DEPTH_TEST);drawMesh(dynMesh('engov',ps),VM,{alpha:0.85});gl.enable(gl.DEPTH_TEST);}}
    if(paint&&PAINT[paint.tool]&&PAINT[paint.tool].track&&!(PAINT[paint.tool].eng&&PAINT[paint.tool].eng!=='del')){const r=paint,i0=Math.min(r.a[0],r.b[0]),i1=Math.max(r.a[0],r.b[0])+1,j0=Math.min(r.a[1],r.b[1]),j1=Math.max(r.a[1],r.b[1])+1;
      const col=paint.tool==='trackDel'||paint.tool==='legDel'||paint.tool==='tireDel'?'#ff4a30':paint.tool==='trackAdd'||paint.tool==='legAdd'||paint.tool==='tireAdd'?'#5aff6a':'#60d8ff';gl.disable(gl.DEPTH_TEST);drawMesh(dynMesh('trkpv',[boxPart(i0-L/2,FY+0.15,j0-W/2,i1-L/2,FY+0.2,j1-W/2,col,{em:1})]),VM,{alpha:0.45});gl.enable(gl.DEPTH_TEST);}
    if(paint&&PAINT[paint.tool]&&PAINT[paint.tool].hull){const r=paint,i0=Math.min(r.a[0],r.b[0]),i1=Math.max(r.a[0],r.b[0])+1,j0=Math.min(r.a[1],r.b[1]),j1=Math.max(r.a[1],r.b[1])+1;
      const col=paint.tool==='hullCut'?'#ff4a30':'#5aff6a';const p=boxPart(i0-L/2,effClear(),j0-W/2,i1-L/2,FY+0.06,j1-W/2,col,{em:1});drawMesh(dynMesh('hullpv',[p]),VM,{alpha:0.5});}
    {const pv=previewItem();const gp=[];
     if(pv&&inB(pv.i,pv.j)&&typeof GHO==='undefined'){/* 透けた姿は js/ghost.js */const sc=CRANES.slice();buildItemParts(pv,gp);CRANES.length=0;CRANES.push(...sc);}
     if(pending&&pending.kind==='tmpl'&&pending.i!=null){const tm=pending.tm,y=lvY(curLv);
       for(let yy=0;yy<tm.d;yy++)for(let xx=0;xx<tm.w;xx++){const c=tm.cells[yy*tm.w+xx];if(!c)continue;const x0=pending.i+xx-L/2,z0=pending.j+yy-W/2;gp.push(boxPart(x0+0.04,y,z0+0.04,x0+0.96,y+(c===1?0.9:0.3),z0+0.96,c===1?'#9ab8d0':'#8a9aa8'));}
       const sc=CRANES.slice();for(const o of tm.items)buildItemParts({id:-1,t:o.t,i:pending.i+o.i,j:pending.j+o.j,r:o.r,lv:curLv},gp);CRANES.length=0;CRANES.push(...sc);}
     if(gp.length)drawMesh(dynMesh('ghost',gp),VM,{alpha:0.5,noLines:true});}
    gl.depthMask(true);
}
// 履帯・脚・エンジンを置く真上の図：はっきりしたマス目、車体の輪郭（黄色）、脚の付け根の印
function drawPlaceGrid(VM){const y=FY+0.09,t=0.022,g=[],o=[],m=[],X=i=>i-L/2,Z=j=>j-W/2,i0=-2,i1=L+2,j0=-2,j1=W+2;
  for(let i=i0;i<=i1;i++)g.push(boxPart(X(i)-t,y,Z(j0),X(i)+t,y+0.02,Z(j1),'#ffffff',{em:1}));
  for(let j=j0;j<=j1;j++)g.push(boxPart(X(i0),y,Z(j)-t,X(i1),y+0.02,Z(j)+t,'#ffffff',{em:1}));
  const e=0.06;for(let j=0;j<W;j++)for(let i=0;i<L;i++){if(!hullAt(i,j))continue;
    if(!hullAt(i+1,j))o.push(boxPart(X(i+1)-e,y+0.01,Z(j)-e,X(i+1)+e,y+0.04,Z(j+1)+e,'#ffd040',{em:1}));if(!hullAt(i-1,j))o.push(boxPart(X(i)-e,y+0.01,Z(j)-e,X(i)+e,y+0.04,Z(j+1)+e,'#ffd040',{em:1}));
    if(!hullAt(i,j+1))o.push(boxPart(X(i)-e,y+0.01,Z(j+1)-e,X(i+1)+e,y+0.04,Z(j+1)+e,'#ffd040',{em:1}));if(!hullAt(i,j-1))o.push(boxPart(X(i)-e,y+0.01,Z(j)-e,X(i+1)+e,y+0.04,Z(j)+e,'#ffd040',{em:1}));}
  if(tireMode()&&isTrackTab(palTab.ext)&&palTab.ext!=='エンジン'){
    if(tool==='tireAdd')for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++)if(hullAt(i,j)||i>=0&&i<L&&hullCol(i).length)m.push(boxPart(X(i)+0.08,y,Z(j)+0.08,X(i+1)-0.08,y+0.01,Z(j+1)-0.08,'#5aff6a',{em:1}));
    for(const q of tirePts()){o.push(boxPart(q.x-q.R,y+0.03,q.zc-q.w/2,q.x+q.R,y+0.06,q.zc+q.w/2,'#ff7a20',{em:1}));o.push(boxPart(q.x-q.R*0.5,y+0.06,q.zc-q.w/2+0.06,q.x+q.R*0.5,y+0.08,q.zc+q.w/2-0.06,'#2a2c28',{em:1}));
      o.push(boxPart(X(q.p.i)+0.36,y+0.08,Z(q.p.j)+0.36,X(q.p.i+1)-0.36,y+0.1,Z(q.p.j+1)-0.36,'#ffffff',{em:1}));}}
  if(legMode()&&isTrackTab(palTab.ext)&&palTab.ext!=='エンジン'){const c=legCfg(),under=c.at==='under';
    if(tool==='legAdd')for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++)if(under?hullAt(i,j):legSideCell(i,j))m.push(boxPart(X(i)+0.08,y,Z(j)+0.08,X(i+1)-0.08,y+0.01,Z(j+1)-0.08,'#5aff6a',{em:1}));
    const P=c.P||legStdCells();for(const p of P){const s=under?(p.j+0.5-W/2>=0?1:-1):legSideCell(p.i,p.j)||1,an=(bipT()?90-(p.a||0):(p.a||0))*Math.PI/180,cx=X(p.i)+0.5,cz=Z(p.j)+0.5;
      for(let k=1;k<=6;k++){const d=0.16+k*0.17,px=cx+FRONT*Math.sin(an)*d,pz=cz+s*Math.cos(an)*d;o.push(boxPart(px-0.07,y+0.05,pz-0.07,px+0.07,y+0.08,pz+0.07,k===6?'#ffffff':'#ffb060',{em:1}));}
      o.push(boxPart(X(p.i)+0.14,y+0.03,Z(p.j)+0.14,X(p.i+1)-0.14,y+0.07,Z(p.j+1)-0.14,'#ff7a20',{em:1}));o.push(boxPart(X(p.i)+0.36,y+0.07,Z(p.j)+0.36,X(p.i+1)-0.36,y+0.09,Z(p.j+1)-0.36,'#2a2c28',{em:1}));}}
  gl.disable(gl.DEPTH_TEST);drawMesh(dynMesh('pgrid',g),VM,{alpha:0.5});if(m.length)drawMesh(dynMesh('pgridm',m),VM,{alpha:0.28});drawMesh(dynMesh('pgrido',o),VM,{alpha:0.95});gl.enable(gl.DEPTH_TEST);}
function previewItem(){
  if(pending&&pending.kind==='item'&&pending.i!=null)return preApply({t:pending.t,i:pending.i,j:pending.j,r:pending.r,lv:curLv,id:-1,sz:WEAPSZ,a:pending.a,tier:PRE.tier==null?undefined:PRE.tier});
  if(!pending&&hoverTile&&ITEMS[tool])return preApply({t:tool,i:hoverTile[0],j:hoverTile[1],r:rotNext,lv:curLv,id:-1,sz:WEAPSZ,tier:PRE.tier==null?undefined:PRE.tier});
  return null;}
function floorMarkParts(){
  const out=[];const fy=lvY(curLv);const q=(i0,j0,i1,j1,col)=>{out.push(boxPart(i0-L/2,fy+0.004,j0-W/2,i1-L/2,fy+0.03,j1-W/2,col,{em:1}));};
  if(grab&&grab.bad)grab.bad.forEach(([i,j,fw,fd])=>q(i,j,i+fw,j+fd,'#f05040'));
  for(const o of items)if(o.lv===curLv&&selSet.has(o.id)){const [fw,fd]=fp(o);q(o.i,o.j,o.i+fw,o.j+fd,'#ffd25a');}
  if(selRect&&!boxs)q(selRect.i0,selRect.j0,selRect.i1+1,selRect.j1+1,'#e8c050');
  const pv=previewItem();
  if(pv){const w=fitsWhy(pv,pv.i,pv.j,pv.r);const [fw,fd]=fp(pv);
    if(w.ok)q(pv.i,pv.j,pv.i+fw,pv.j+fd,'#70e070');
    else{q(Math.max(0,pv.i),Math.max(0,pv.j),Math.min(L,pv.i+fw),Math.min(W,pv.j+fd),'#f0a040');w.bad.forEach(([a,b])=>q(a,b,a+1,b+1,'#ff3020'));}}
  if(pending&&pending.kind==='tmpl'&&pending.i!=null)q(pending.i,pending.j,pending.i+pending.tm.w,pending.j+pending.tm.d,'#70c0f0');
  const R=(r,col)=>{const i0=Math.min(r.a[0],r.b[0]),i1=Math.max(r.a[0],r.b[0]),j0=Math.min(r.a[1],r.b[1]),j1=Math.max(r.a[1],r.b[1]);q(i0,j0,i1+1,j1+1,col);};
  {const e=epaint?epaint.last:hoverEdge;if(e&&EDGET[tool]){const pv=edgePreview(e);const col=pv.ok?(EDGET[tool].t||EDGET[tool].st?'#70e070':'#f05040'):'#ff3020';
    for(const [i,j,d] of pv.segs){const x0=i-L/2,z0=j-W/2;if(d===0)out.push(boxPart(x0+0.9,fy+0.004,z0+0.02,x0+1.1,fy+0.05,z0+0.98,col,{em:1}));else out.push(boxPart(x0+0.02,fy+0.004,z0+0.9,x0+0.98,fy+0.05,z0+1.1,col,{em:1}));}}}
  if(paint&&(PAINT[paint.tool].hull||PAINT[paint.tool].track)){}
  else if(paint)R(paint,(paint.tool==='paintErase'||paint.tool==='afloorErase')?'#f05040':PAINT[paint.tool].floor?'#f0d070':'#70c0f0');
  else if(boxs)R(boxs,'#ffe080');
  else if(hoverTile&&(PAINT[tool]||tool==='erase'))q(hoverTile[0],hoverTile[1],hoverTile[0]+1,hoverTile[1]+1,tool==='paintErase'||tool==='erase'?'#f05040':'#70c0f0');
  return out;
}
/* ---- 重ね描き（灯り・名札・警報） ---- */
function drawOverlay(){
  VT.on=true;
  if(mode==='in'){
    if(NIGHT>0.15){ctx.globalCompositeOperation='lighter';
      for(const p of VS.lv[curLv].nw.concat(VS.cut)){if(!p.glow)continue;const s=projPt(vtx([p.cx,p.cy,p.cz]));if(!s)continue;const c=camPt(p.cx,p.cy,p.cz);const r=(p.glow*2.6)*focal/Math.max(1,c[2]);
        const g=ctx.createRadialGradient(s[0],s[1],0,s[0],s[1],r);const gc=p.gc||'255,190,110';g.addColorStop(0,`rgba(${gc},${Math.min(1,0.3*TN.glwK*NIGHT*p.glow)})`);g.addColorStop(1,`rgba(${gc},0)`);ctx.fillStyle=g;ctx.fillRect(s[0]-r,s[1]-r,r*2,r*2);}
      ctx.globalCompositeOperation='source-over';}
    drawLabels();
  }else if(NIGHT>0.25&&!cineUse()){ // 映画の風景では、灯りは js/cine.js が奥行きを見て照らす
    ctx.globalCompositeOperation='lighter';
    for(const o of lampTop(8)){const a=projPt(vtx(o.p)),hb=Math.hypot(o.n[0],o.n[2]);if(!a||hb<.2)continue;let b=null;for(const d of[7,5,3.4,2.2]){const q=[o.p[0]+o.n[0]/hb*d,0,o.p[2]+o.n[2]/hb*d];if(camPt(...vtx(q))[2]>1.5){b=projPt(vtx(q));break;}}if(!b)continue;/* 照らす先がカメラの後ろなら、手前を照らす */const R=Math.max(8,Math.hypot(b[0]-a[0],b[1]-a[1])*.85),gc=o.c.join(',');// 灯りの部品の今の場所と向きから（js/lamp.js）
      const g=ctx.createRadialGradient(b[0],b[1],0,b[0],b[1],R);g.addColorStop(0,`rgba(${gc},${.2*o.w*TN.glwK*NIGHT})`);g.addColorStop(1,`rgba(${gc},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(b[0],b[1],R,0,7);ctx.fill();}
    // 近くの光はひとつにまとめる。計器や小さな灯りの多い操縦室では、1つずつ足すと重なって真っ白になり、部品が見えなかった。明るさは、その中で一番強い物に合わせる
    const GL=new Map();for(const p of VS.lv.flatMap(g=>g.wf.concat(g.nw)).concat(VS.base)){if(!p.win&&!p.glow)continue;const k=[p.cx,p.cy,p.cz].map(v=>Math.round(v/1.6)).join()+(p.win?'w':''),w=p.win?1:Math.min(1,p.glow),q=GL.get(k);if(!q)GL.set(k,{p,w,n:1,x:p.cx,y:p.cy,z:p.cz});else{q.x+=p.cx;q.y+=p.cy;q.z+=p.cz;q.n++;if(w>q.w){q.w=w;q.p=p;}}}
    const bay=BAYH.on()?.55:1; // 工房は作業灯で明るいので、控えめにする
    for(const {p,w,n,x,y,z} of GL.values()){const P=[x/n,y/n,z/n],s=projPt(vtx(P));if(!s)continue;const c=camPt(...P);const r=(p.win?1.4:2.0)*focal/Math.max(1,c[2]);
      const g=ctx.createRadialGradient(s[0],s[1],0,s[0],s[1],r);const gc=p.gc||'255,190,110';g.addColorStop(0,`rgba(${gc},${(p.att?0.2:0.18)*(.4+.6*w)*bay*TN.glwK*NIGHT})`);g.addColorStop(1,`rgba(${gc},0)`);ctx.fillStyle=g;ctx.fillRect(s[0]-r,s[1]-r,r*2,r*2);}
    ctx.globalCompositeOperation='source-over';
  }
  VT.on=false;
  if(extBox){const b=extBox;ctx.fillStyle='rgba(240,170,70,0.12)';ctx.strokeStyle='rgba(240,170,70,0.9)';ctx.lineWidth=1.5;ctx.setLineDash([6,4]);const x=Math.min(b.x0,b.x1),y=Math.min(b.y0,b.y1),w=Math.abs(b.x1-b.x0),h=Math.abs(b.y1-b.y0);ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);}
  if(battle){ctx.fillStyle=`rgba(220,30,20,${0.06+0.05*Math.sin(ANIMT*4)})`;ctx.fillRect(0,0,CW,CH);}
}
function drawLabels(){
  ctx.font='600 11px -apple-system,"Hiragino Sans",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const c of crew){if(!c._head)continue;const s=projPt(vtx(c._head));if(!s)continue;
    const z=c.pose==='sleep'?' 💤':'';const txt=c.name+z;const w=ctx.measureText(txt).width+10;
    ctx.fillStyle='rgba(20,18,16,0.7)';ctx.beginPath();ctx.roundRect?ctx.roundRect(s[0]-w/2,s[1]-18,w,16,8):ctx.rect(s[0]-w/2,s[1]-18,w,16);ctx.fill();
    ctx.fillStyle=c.col;ctx.fillRect(s[0]-w/2+4,s[1]-12,4,4);ctx.fillStyle='#f4ead8';ctx.fillText(txt,s[0]+2,s[1]-10);}
}

/* ================= 統計 ================= */
const armMul=v=>ARMHF[v.h==null?1:v.h]*ARMTH[v.t==null?1:v.t]*(v.sz?v.sz*v.sz:1);
let STATS={weight:0,pitch:0,roll:0};
function calcStats(){
  let wt=(SIZES[sizeKey]&&sizeKey!=='C'?SIZES[sizeKey].base:ltFrame()?L*W*0.04:Math.round(L*W*0.17)),wBase=wt,wRm=0,wDk=0,wIt=0,mx=0,mz=0,sup=2,dem=0,cf=0,beds=0,rooms=0,balc=0,floors=0;lampCount=0;
  const has={};
  for(let k=0;k<MAXLV;k++){let any=false;for(let j=0;j<W;j++)for(let i=0;i<L;i++){const c=LV[k][j*L+i];if(!c)continue;const w=g2w(i+0.5,j+0.5);const m=c===1?(k===0&&bgOn()?0.1:0.8):ltFrame()&&k===0?0.04:0.3;wt+=m;if(c===1)wRm+=m;else wDk+=m;mx+=m*w[0];mz+=m*w[1];if(c===1){rooms++;any=true;}else balc++;}if(any)floors++;}
  for(const o of items){const d=ITEMS[o.t];const zk=wszOf(o),c=l2g(o,d.w*zk/2,d.d*zk/2),w=g2w(c[0],c[1]);const iw=d.wt*cargoN(o)*zk*zk;wt+=iw;wIt+=iw;mx+=iw*w[0];mz+=iw*w[1];
    if(d.pw<0)sup+=-d.pw;else dem+=d.pw;cf+=d.cf;if(d.lamp&&o.lv===curLv)lampCount++;if(d.use&&d.use.kind==='sleep')beds+=d.use.slots.length;has[o.t]=(has[o.t]||0)+1;}
  ARM.forEach(m=>m.forEach((v,key)=>{const a=ARMSTYLES[v.st];if(!a)return;const [i,j,d]=parseKey(key);const x=(d===0?i+1:i+0.5)-L/2,z=(d===1?j+1:j+0.5)-W/2;const aw=a.wt*armMul(v);wt+=aw;mx+=aw*x;mz+=aw*z;}));
  // 装甲床（重いが防護になる）と防護力
  let armF=0;for(let k=0;k<MAXLV;k++)for(let j=0;j<W;j++)for(let i=0;i<L;i++){if(AFD[k][j*L+i]&&surf(k,i,j)){const f=[0.6,1,1.8][AFR[k][j*L+i]]||1;armF+=f;const w=g2w(i+0.5,j+0.5);wt+=0.6*f;mx+=0.6*f*w[0];mz+=0.6*f*w[1];}}
  let armW=0;ARM.forEach(m=>m.forEach(v=>{const a=ARMSTYLES[v.st];if(a)armW+=a.wt*armMul(v);}));
  // 外壁の形：中まで詰まった塊なので、出っぱりの量に合わせて重さと防護力が増える
  let wsW=0;SKIN.forEach(m=>m.forEach((v,key)=>{const w=wsMass(v.ws);if(!w)return;const [i,j,d]=parseKey(key);const x=(d===0?i+1:i+0.5)-L/2,z=(d===1?j+1:j+0.5)-W/2;wt+=w;mx+=w*x;mz+=w*z;wsW+=w;}));
  let waW=0;SKIN.forEach(m=>m.forEach((v,key)=>{const w=wsArmMass(v.wa);if(!w)return;const [i,j,d]=parseKey(key);const x=(d===0?i+1:i+0.5)-L/2,z=(d===1?j+1:j+0.5)-W/2;wt+=w;mx+=w*x;mz+=w*z;waW+=wsArmMass(v.wa,'arm');}));
  if(Array.isArray(CFG.bs))for(const s of CFG.bs){if(!isWpnS(s))continue;const d=ITEMS[EDGET[s.e].w],z=s.sz||1,w=d.wt*z*z,P=s.P||[0,0,0];wt+=w;wIt+=w;mx+=w*P[0];mz+=w*P[2];}   // 面に付けた武装の重さ
  const defense=Math.round(armW*10+armF*4+wsW*6+waW*10);
  const cx=mx/wt,cz=mz/wt;const nx=cx/(L/2),nz=cz/(W/2);
  // 行けない階
  const unreach=[];
  {let st=-1;for(let n=0;n<L*W;n++){const i=n%L,j=(n/L)|0;if(walkable(0,i,j)){st=NID(0,i,j);break;}}
   if(st>=0){const seen=new Uint8Array(NLV*L*W);const q=[st];seen[st]=1;
     while(q.length){const cur=q.pop();const [k,i,j]=decN(cur);for(const [dx,dz] of DIR4){const ni=i+dx,nj=j+dz;if(!inB(ni,nj)||!walkable(k,ni,nj)||!canStep(k,i,j,ni,nj))continue;const n=NID(k,ni,nj);if(!seen[n]){seen[n]=1;q.push(n);}}
       const vl=VLINK.get(cur);if(vl)for(const e of vl)if(!seen[e.to]){seen[e.to]=1;q.push(e.to);}}
     for(let k=0;k<NLV;k++){let has_=false,ok=false;for(let j=0;j<W;j++)for(let i=0;i<L;i++){if(!walkable(k,i,j))continue;if(k>0&&surf(k,i,j)===3&&!items.some(o=>o.lv===k))continue;has_=true;if(seen[NID(k,i,j)])ok=true;}
       if(has_&&!ok)unreach.push(k);}}}
  // 火器管制：火器は席がなくても撃てる。火器管制席は1席で2門まで受け持ち、遠くの命中率を保つ。席が多いほど補正が付く
  const WEAP=Object.keys(ITEMS).filter(k=>ITEMS[k].tab==='武装');let weapons=items.filter(o=>WEAP.includes(o.t)).length;ARM.forEach(m=>m.forEach(v=>{if(v.st==='sponson')weapons++;}));if(CFG.arms&&Array.isArray(CFG.arms.P))weapons+=CFG.arms.P.filter(p=>['gatling','cannon','missile'].includes(p.k)).length;if(Array.isArray(CFG.bs))weapons+=CFG.bs.filter(isWpnS).length;weapons+=bgGuns(CFG.bk).length;
  const seats=items.filter(o=>o.t==='gunner').length,ctrl=Math.min(weapons,seats*2);
  const fire={seats,weapons,ctrl,bonus:seats?Math.min(40,(seats-1)*10)+(weapons&&ctrl>=weapons?5:0)+Math.round(10*jobE('gunner')):0,rate:weapons?ctrl/weapons:0};
  // 積載：コンテナの数が積める量。大型（コンテナ級）はクレーンが無いと積めない
  const CR={crane:[20,1.0],kcrane:[8,1.2],tcrane:[15,1.0],gcrane:[6,1.4],pcrane:[30,0.8],dcrane:[10,1.7],tower:[25,1.0],derrick:[35,0.7],aframe:[40,0.6],luffer:[30,0.9],...CKLIFT};
  let big=0,small=0,bulk=0,liquid=0,radCap=0;for(const o of items){const d=ITEMS[o.t];if(d.cargo&&d.cargo.kind==='liquid')liquid+=(d.cargo.mul||(d.w>=3?CAPX.tank3:CAPX.tank2))*cargoN(o);else if(d.cargo&&d.cargo.kind==='bulk')bulk+=(d.cargo.mul||8)*cargoN(o);else if(d.cargo&&d.cargo.kind==='rad')radCap+=CAPX.rad*cargoN(o);else if(o.t==='hopper')bulk+=12;else if(d.cargo){const n=cargoN(o)*(d.cargo.h/0.96);if(o.t==='container'||o.t==='container2'||o.t==='cargo3'||d.cargo.look)big+=(d.cargo.mul||d.w/2)*n;else small+=d.w*d.d*n;}
    else if(o.t==='crates')small+=0.5;else if(o.t==='cargo')small+=2;}
  SKIN.forEach(m=>m.forEach(v=>{if(v.wa)for(const b of v.wa)if(b)for(const id of b)if(WARM[id]&&WARM[id].cat==='rack')small+=0.5;}));
  ARM.forEach(m=>m.forEach(v=>{if(v.st==='caserack'||v.st==='jerry')small+=0.5;else if(v.st==='overhang')small+=1;}));
  const sto=typeof stoAll==='function'?stoAll():null;if(sto){small+=sto.s/CAPX.small;liquid+=sto.lq;} // 箱・棚・袋・缶の部品（js/storage.js の表）
  let lift=0,rate=0,cranes=0;for(const o of items){const c=CR[o.t];if(!c)continue;const z=wszOf(o);cranes++;lift=Math.max(lift,c[0]*z*z);rate+=c[1]*z;}
  // 採掘：ドリル1基に6t/時。アウトリガーはドリル1基に2基が目安で、足りないと遅くなる（0基で半分）。2基以上でクレーンも安定する
  const drills=items.filter(o=>o.t==='drill').length,outr=items.filter(o=>o.t==='outrig').length,hoppers=items.filter(o=>o.t==='hopper').length;
  let arms=0,armDig=0;for(const o of items){const a=ITEMS[o.t].arm;if(a){arms++;armDig+=a[1];}}
  const mineRate=typeof PXF==='undefined'?[0,0,0]:[0,1,2].map(i=>Math.round(oreRate(i,true,true)*10)/10);if(outr>=2)lift=Math.round(lift*1.25);
  const bigLoad=cranes?big:0,full=(bigLoad*CAPX.box+small*CAPX.small+bulk+liquid*0.9+radCap);
  const cargo={radCap,bulk:Math.round(bulk*10)/10,liquid:Math.round(liquid*100)/100,drills,outr,hoppers,mineRate,arms,armDig,bag:ltFrame()?.2:1,big:Math.round(big*10)/10,small:Math.round(small*1000)/1000,cranes,lift,rate:Math.round(rate*10)/10,loadMin:(cranes?Math.round((big*4+small)/Math.max(0.5,rate)):Math.round(small*3))+Math.round(bulk*(hoppers?0.4:cranes?1.2:3)+liquid*3),fullWt:Math.round(full*10)/10};
  // 重心は上のもとの数字のまま。車両の重さは WTK の割合を掛けた物（細い骨組みの二輪・トライクは、もとから軽いのでそのまま）
  const K=WTK,szN=L*W*.5+rooms+balc*.3+(Array.isArray(CFG.bk)?CFG.bk.reduce((a,b)=>a+Math.abs((b.a||0)*(b.b||0)*(b.h||0)),0)*K.bk:0),wSz=ltFrame()?wBase+wRm+wDk:K.size*Math.pow(szN,K.pow),wReal=ltFrame()?wt+(bgOn()?bgBkT():0)/* バギーに付けた部品（js/buggy-parts.js） */:wSz+wIt*K.item+(wt-wBase-wRm-wDk-wIt)*K.arm;
  STATS={sto,cargo,fire,defense,armF,weight:wReal,wSz,szN,cx,cz,nx,nz,pitch:-nx*0.09,roll:nz*0.12,sup,dem,cf,beds,has,rooms,balc,floors,unreach};
}
const LVNAME=k=>k>=MAXLV?'屋上':(k+1)+'F';
let SIDETAB='概要';
function renderSide(){
  const s=STATS,el=document.getElementById('side');
  const bal=Math.max(Math.abs(s.nx),Math.abs(s.nz));
  const balTxt=bal<0.12?'<span class="ok">良好</span>':bal<0.28?'やや偏り':'<span class="warn" style="display:inline">偏りが大きい</span>';
  const pr=clamp(s.dem/Math.max(1,s.sup),0,1.5);
  const stars=clamp(Math.round(1+s.cf/2.5),1,5);
  const warns=[];
  if(!items.some(o=>isStation(o,'運転')))warns.push('操縦室（運転の持ち場）がありません');
  if(s.beds<crew.length)warns.push(`寝床が足りません（${s.beds}/${crew.length}）`);
  if(crew.length&&LIFE.foodDays<3)warns.push(`食べ物が残り少ない（約${Math.max(0,Math.floor(LIFE.foodDays))}日分）。都市で買うか、水耕栽培棚と栽培係を`);
  if(crew.length&&LIFE.waterDays<3)warns.push(`飲料水が残り少ない（約${Math.floor(LIFE.waterDays)}日分）。都市で買うか、くんだ水を浄水器で浄化しましょう`);
  {const ow=crew.reduce((a,c)=>a+c.owed,0),pay=crew.reduce((a,c)=>a+c.pay,0);if(ow>pay*3)warns.push(`給料の未払いが${Math.round(ow)}Crあります。都市の「人員」で払いましょう`);}
  for(const c of crew)if(c.mood<20)warns.push(`${c.name}の気分が悪く、辞めそうです`);
  if(typeof powWarn==='function'){const w=powWarn(s);if(w)warns.push(w);}else if(s.dem>s.sup)warns.push('電力が足りません。発電機を増やしましょう');
  if(!s.has.kitchen)warns.push('キッチンがありません');
  if(bal>=0.28)warns.push('重心が偏り、車体が傾いています');
  if(tireMode()&&!tirePts().length)warns.push('タイヤがありません（外観の「足回り」で置けます）');if(!TK.rows.length&&!legMode()&&!tireMode())warns.push('履帯がありません（外側の「足回り」で置けます）');
  if(s.cargo.big&&!s.cargo.cranes)warns.push('大型コンテナを積み下ろしするクレーンがありません（大型の荷は積めません）');
  if((s.cargo.drills||s.cargo.arms)&&!s.cargo.bulk)warns.push('鉱石箱がないので、袋に'+s.cargo.bag+'tしか積めません（「積荷」の鉱石箱か、「採掘」の鉱石ホッパーを置きましょう）');
  if(s.cargo.drills&&s.cargo.outr<2*s.cargo.drills)warns.push(`アウトリガーが足りず、掘る速さが落ちています（ドリル1基に2基が目安。いま${s.cargo.outr}基）`);
  if(s.cargo.bulk&&!s.cargo.hoppers&&!s.cargo.cranes)warns.push('鉱石を積み下ろしするコンベア（鉱石ホッパー）かクレーンがありません');
  if(s.fire.weapons&&!s.fire.ctrl)warns.push('火器管制席がないので、火器は撃てますが、遠くの相手への命中率が半分になります（席は「持ち場」のタブ）');
  else if(s.fire.ctrl<s.fire.weapons)warns.push(`火器管制席が受け持てるのは${s.fire.ctrl}門までです。残りの${s.fire.weapons-s.fire.ctrl}門も撃てますが、遠くの相手への命中率が半分になります`);
  for(const k of s.unreach)warns.push(`${LVNAME(k)}へ行く手段がありません（階段・昇降機・扉・ハッチ）`);
  const vis=VIS.v||0,spd=Math.round(vehSpeed());const E=s.eng||{n:0,hp:0,hpNow:0,gen:0,tow:0};
  if(!E.n)warns.push('エンジンがありません。外観の「エンジン」で車体の下に置けます');
  else{if(E.hp&&!E.hpNow)warns.push('エンジンの燃料が切れています（のろのろとしか動けません）。都市の交易で燃料を買いましょう');else if(E.hpNow<E.hp)warns.push('燃料の切れたエンジンがあります');
    if(typeof mvWarns==='function')warns.push(...mvWarns());
    if(fuelCap()&&(INV.fuel||0)<fuelCap()*0.15)warns.push(`燃料が残り少ない（${qtyS('fuel',INV.fuel||0)}）`);}
  if(items.some(o=>ITEMS[o.t].cockpit)&&vis<0.6)warns.push(`前が見えにくく、速度が落ちます（${VIS.why||'操縦窓が小さい'}）。操縦室を外に面した壁に向けるか、センサーマスト・見張り台で補えます`);
  if(bldOn())warns.splice(0,warns.length,...s.unreach.map(k=>`${LVNAME(k)}へ行く手段がありません（階段・昇降機・扉・ハッチ）`)); // 建物に、運転や燃料の知らせは出さない
  const SEC={'概要':`  <div class="row"><span>重量</span><b>${s.weight.toFixed(1)} t</b></div>
  <div class="row"><span>うち車体の大きさの分</span><b>${s.wSz.toFixed(1)} t（${Math.round(s.wSz/Math.max(.01,s.weight)*100)}%）</b></div>
  <div class="row"><span>防護力（装甲・装甲床・外壁）</span><b>${s.defense}</b></div>
  <div class="row"><span>部屋／バルコニー</span><b>${s.rooms}／${s.balc} マス</b></div>
  <div class="row"><span>最高速度の目安</span><b>${spd} km/h</b></div>
  <div class="row"><span>エンジン</span><b>${E.n}基・${E.hp}馬力（1tあたり${(E.hp/Math.max(1,s.weight)).toFixed(1)}）</b></div>
  <div class="row"><span>燃料</span><b>${qtyS('fuel',INV.fuel||0)} / ${qtyS('fuel',fuelCap())}${typeof fuelOver==='function'&&fuelOver()>.0005?`（うち積荷 ${qtyS('fuel',fuelOver())}）`:''}</b></div>
  <div class="row"><span>進む向き</span><b>${FRONT>0?'前向き':'後ろ向き（操縦室に合わせて逆走）'}</b></div>
  <div class="row"><span>視界</span><b>${Math.round(vis*100)}%${VIS.side?'（横向き）':''}</b></div><div class="bar"><i style="width:${Math.round(vis*100)}%;background:${vis<0.4?'#e05a4a':vis<0.7?'#f0a24a':'#6ac07a'}"></i></div>
  <div class="row"><span>火器管制</span><b>火器${s.fire.weapons}門・席の受け持ち ${s.fire.ctrl}門</b></div>${s.fire.weapons?`<div class="bar"><i style="width:${Math.round(s.fire.rate*100)}%;background:${s.fire.rate<1?'#f0a24a':'#6ac07a'}"></i></div>`:''}
  ${RCX.side(s)}
  <div class="row"><span>火器管制の補正</span><b>${s.fire.bonus?'+'+s.fire.bonus+'%':'なし'}</b></div>
  <div class="row"><span>重心</span><b>${balTxt}</b></div>
  <canvas id="com" width="420" height="${Math.round(420*W/L*0.9)+28}"></canvas>
  <div class="row"><span>電力</span><b>${s.dem} / ${s.sup}</b></div><div class="bar"><i style="width:${Math.min(100,pr*100)}%;background:${s.dem>s.sup?'#e05a4a':'#f0a24a'}"></i></div>
  <div class="row"><span>寝床</span><b>${s.beds} / ${crew.length}</b></div>
  <div class="row"><span>居心地</span><b>${'★'.repeat(stars)}${'☆'.repeat(5-stars)}</b></div>`,
  '走り':typeof mvSide==='function'?mvSide():'',
  '積荷':`  <div class="row"><span>積載（大型／小口）</span><b>${s.cargo.big}個（${Math.round(s.cargo.big*CAPX.box*10)/10}t）／${Math.round(s.cargo.small*CAPX.small*100)/100}t</b></div>
  <div class="row"><span>ばら積み（鉱石）／液体</span><b>${s.cargo.bulk} t／${qtyS("water",s.cargo.liquid)}</b></div>
  ${s.cargo.radCap?`<div class="row"><span>遮蔽コンテナ（放射性物質）</span><b>${s.cargo.radCap} t</b></div>`:''}
  ${Object.keys(INV).some(k=>INV[k]>=qtyMin(k))?`<div class="row"><span>積荷の中身</span><b>${Object.entries(INV).filter(([k,v])=>RES[k]&&v>=qtyMin(k)).map(([k,v])=>RES[k].name+' '+qtyS(k,v)).join('、')}</b></div><div class="row"><span>積荷の値打ち（ハルシャで）</span><b>${invValue('ハルシャ').toLocaleString()} Cr</b></div>`:''}
  ${s.cargo.drills||s.cargo.arms?`<div class="row"><span>採掘（地表／岩肌／地下）</span><b>${s.cargo.mineRate.join('／')} t/時</b></div>`:''}
  <div class="row"><span>クレーン</span><b>${s.cargo.cranes?s.cargo.cranes+'基・最大'+s.cargo.lift+'t':'なし（小口のみ）'}</b></div>
  <div class="row"><span>積み下ろしの目安</span><b>${s.cargo.loadMin}分</b></div>
  <div class="row"><span>満載時の速度</span><b>${Math.round(vehSpeed(s.cargo.fullWt))} km/h（+${s.cargo.fullWt}t）</b></div>`,
  '乗組員':`<div class="row"><span>食べ物</span><b>${Math.round(['food','veg','meat','jerky','dish'].reduce((a,k)=>a+(INV[k]||0),0))}食（約${LIFE.foodDays>99?'十分':Math.max(0,Math.floor(LIFE.foodDays))+'日'}）</b></div><div class="row"><span>飲料水</span><b>${Math.round((INV.drink||0)*10)/10}L（約${Math.floor(LIFE.waterDays||0)}日）</b></div><div class="row"><span>寝床</span><b>${s.beds} / ${crew.length}</b></div><div class="row"><span>給料の未払い</span><b>${Math.round(crew.reduce((a,c)=>a+c.owed,0))} Cr</b></div><div id="crewList" style="margin-top:6px"></div>`,
  '注意':warns.length?warns.map(w=>`<div class="warn">・${w}</div>`).join(''):'<div style="color:var(--dim)">いまは特にありません</div>'};
  if(!SEC[SIDETAB])SIDETAB='概要';
  el.innerHTML=`<h3>車両データ（${L}×${W}マス・${s.floors}階建て）</h3><div class="stabs">${Object.keys(SEC).map(k=>`<button data-st="${k}" class="${k===SIDETAB?'on':''}">${k}${k==='注意'&&warns.length?`<span class="bd">${warns.length}</span>`:''}</button>`).join('')}</div>${SEC[SIDETAB]}`;
  el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{SIDETAB=b.dataset.st;renderSide();});
  const c=document.getElementById('com');if(c){const g=c.getContext('2d');const pad=14,w=c.width-pad*2,h=c.height-pad*2;
  g.fillStyle='#3a3530';g.fillRect(pad,pad,w,h);g.strokeStyle='#8a8070';g.lineWidth=2;g.strokeRect(pad,pad,w,h);
  g.fillStyle='#6a6050';g.beginPath();if(FRONT>0){g.moveTo(pad+w,pad+4);g.lineTo(pad+w+12,pad+h/2);g.lineTo(pad+w,pad+h-4);}else{g.moveTo(pad,pad+4);g.lineTo(pad-12,pad+h/2);g.lineTo(pad,pad+h-4);}g.fill();
  const k=Math.min(curLv,NLV-1);
  for(let j=0;j<W;j++)for(let i=0;i<L;i++){const sf=surf(k,i,j);if(!sf)continue;g.fillStyle=sf===1?'#6f6a5e':sf===2?'#4a5a6a':'#4e4a3e';g.fillRect(pad+i/L*w,pad+j/W*h,w/L+0.5,h/W+0.5);}
  for(const o of items){if(o.lv!==k||ITEMS[o.t].walk&&o.t==='rug')continue;const [fw,fd]=fp(o);g.fillStyle=ITEMS[o.t].col;g.globalAlpha=0.7;g.fillRect(pad+o.i/L*w,pad+o.j/W*h,fw/L*w,fd/W*h);}
  g.globalAlpha=1;const dx=pad+(s.cx/L+0.5)*w,dy=pad+(s.cz/W+0.5)*h;g.fillStyle=bal<0.12?'#8f8':bal<0.28?'#fd6':'#f66';g.beginPath();g.arc(dx,dy,8,0,7);g.fill();g.strokeStyle='#111';g.stroke();
  g.fillStyle='#ccc';g.font='18px sans-serif';if(FRONT>0)g.fillText(LVNAME(k)+'　前→',pad+w-110,pad+20);else g.fillText('←前　'+LVNAME(k),pad+8,pad+20);
  }
  renderCrewList();
}
const PAINT={paintRoom:{name:'部屋',col:'#8a8678',v:1},paintBalc:{name:'バルコニー',col:'#5d6a7a',v:2},paintErase:{name:'ブロック撤去',col:'#c44',v:0}};
FLOORS.forEach((f,k)=>{PAINT['floor'+k]={name:f.name,col:f.col,v:k,floor:1};});
{const e=PAINT.paintErase;delete PAINT.paintErase;PAINT.paintDeck={name:'デッキ',col:'#7a6a4a',v:2,deck:1};PAINT.roomHt={name:'部屋の高さ',col:'#b09050',v:1,rh:1};PAINT.roomCut={name:'角を切る',col:'#c8a060',v:1,cut:1};PAINT.roofSh={name:'屋根の形',col:'#8a7a5a',v:1,roof:1};PAINT.roofFit={name:'屋根を合わせる',col:'#a08a60',v:1,rfit:1};PAINT.paintErase=e;}
PAINT.hullAdd={name:'車台を足す',col:'#8a8a70',v:1,hull:1,floor:1};PAINT.hullCorn={name:'車台の角を切る',col:'#c8a060',v:1,hull:1,floor:1,hc:1};PAINT.hullCut={name:'車台を削る',col:'#c44',v:0,hull:1,floor:1};
PAINT.afPaint={name:'装甲床を塗る',col:'#8a8a70',v:1,floor:1,paintAF:1};
PAINT.trackAdd={name:'履帯を置く',col:'#4a4640',v:1,floor:1,track:'add'};PAINT.trackDel={name:'履帯を消す',col:'#c44',v:0,floor:1,track:'del'};PAINT.trackUnits={name:'等分にする',col:'#6a6050',v:1,floor:1,track:'units'};PAINT.trackSize={name:'大きさを変える',col:'#6a6050',v:1,floor:1,track:'size'};PAINT.trackCut={name:'分割する',col:'#6a6050',v:1,floor:1,track:'cut'};PAINT.trackWidth={name:'幅を変える',col:'#6a6050',v:1,floor:1,track:'width'};
PAINT.gearPaint={name:'塗る',col:'#c08a20',v:1,floor:1,track:'gpaint'};PAINT.gearArm={name:'装甲を付ける',col:'#6a6c48',v:1,floor:1,track:'garm'};PAINT.gearArmDel={name:'装甲を外す',col:'#c44',v:0,floor:1,track:'garmdel'};PAINT.gearFar={name:'車体から離す',col:'#60d8ff',v:1,floor:1,track:'gfar'};PAINT.gearNear={name:'車体に近づける',col:'#60d8ff',v:1,floor:1,track:'gnear'};
PAINT.tireAdd={name:'タイヤを置く',col:'#2b2a28',v:1,floor:1,track:'tireadd'};PAINT.tireDel={name:'タイヤを外す',col:'#c44',v:0,floor:1,track:'tiredel'};PAINT.tireSize={name:'大きさを合わせる',col:'#60d8ff',v:1,floor:1,track:'tiresize'};
PAINT.legAdd={name:'脚を置く',col:'#c2541e',v:1,floor:1,track:'legadd'};PAINT.legDel={name:'脚を消す',col:'#c44',v:0,floor:1,track:'legdel'};PAINT.legAng={name:'脚の向き',col:'#60d8ff',v:1,floor:1,track:'legang'};PAINT.legTilt={name:'付け根の傾き',col:'#60d8ff',v:1,floor:1,track:'legtilt'};
PAINT.cargoFill={name:'積荷',col:'#c8433a',v:1,floor:1,cargo:1};
AFKEYS.forEach((st,n)=>{PAINT['afloor_'+st]={name:AFSTYLES[st],col:'#5a5a4c',v:n+1,afloor:1,floor:1};});PAINT.afloorErase={name:'装甲床の撤去',col:'#c44',v:0,afloor:1,floor:1};PAINT.afShape={name:'置き換え',col:'#8a8a70',v:-1,afloor:1,floor:1,shape:1};
// ==== 幌（作者の希望 2026-12-16）：布を張ったパーツ。装甲床のタブで、ドラッグで囲んだ範囲に張る。下に床がなくても置ける（見た目だけ）
// データ：CFG.horo=[{k:階,i0,j0,i1,j1,s:形,h:高さの段,t:見た目(0〜2),c:布の色(無ければ見た目ごとの色)}]
const HOROS={arch:'アーチの幌',tent:'三角のテント',lean:'片流れのひさし',flat:'平らな日よけ',dome:'丸屋根の幌'},HOROK=Object.keys(HOROS);
const HOROH=[1.4,1.9,2.5,3.2,4.2],HORON=['低い','ふつう','高い','とても高い','いちばん高い'],HOROT=['ありあわせ','ふつう','上等'];
let HOROSEL={h:1,t:1,hm:1.9,c:null};const HOROMIN=0.2,HOROMAX=6;
// 幌の高さ（m）。古いデータは段階（h）から
const horoHm=r=>clamp(r.hm!=null?+r.hm:HOROH[clamp(r.h==null?1:r.h|0,0,HOROH.length-1)],HOROMIN,HOROMAX);
// 幌の布の色（塗装タブ）
const HOROCOLS=[['#8f7d58','砂色'],['#6e6c4a','オリーブ'],['#5c6a52','深緑'],['#c9bfa4','生成り'],['#9a5a3a','赤茶'],['#56606a','青灰'],['#3a3834','黒'],['#c87a30','だいだい'],['#8a3030','えんじ'],['#e0dccc','白']];
function horoList(){return Array.isArray(CFG.horo)?CFG.horo.filter(r=>r&&HOROS[r.s]&&isFinite(r.i0)):[];}
function horoCanvasCol(r){return r.c||['#8f7d58','#6e6c4a','#5c6a52'][r.t|0];}
function horoParts(k,out){for(const r of horoList())if((r.k|0)===k)horoBuild(r,out);}
function horoBuild(r,out){
  const t=clamp(r.t|0,0,2),H=horoHm(r),cc=horoCanvasCol(r),R=rng((r.i0*31+r.j0*17+r.k*7+1)|0);
  const i0=Math.min(r.i0,r.i1),i1=Math.max(r.i0,r.i1)+1,j0=Math.min(r.j0,r.j1),j1=Math.max(r.j0,r.j1)+1,y0=r.k===0?lvY(0)+0.02:lvY(r.k);
  const alongX=(i1-i0)>=(j1-j0),Ls=alongX?i1-i0:j1-j0,Wu=alongX?j1-j0:i1-i0;
  // 長い向き s（0〜Ls）、短い向き u（0〜1）、高さ y（床から）→ 世界の座標
  const Wp=(s,u,y)=>alongX?[i0-L/2+s,y0+y,j0-W/2+u*Wu]:[i0-L/2+u*Wu,y0+y,j0-W/2+s];
  const He=r.s==='flat'?H:r.s==='lean'?H:H<1.5?H*0.5:Math.max(0.75,H*0.58),bay=Ls/Math.max(1,Math.round(Ls/1.2));
  const sag=(s,u)=>{const f=(s/bay)%1;return Math.sin(Math.PI*f)*(t===0?0.07:t===1?0.045:0.025);};
  // 布の面の形
  const Y=(s,u)=>{switch(r.s){
    case'arch':return He+(H-He)*Math.sin(Math.PI*u)-sag(s,u)*Math.sin(Math.PI*u);
    case'dome':{const e=Math.min(1,Math.min(s,Ls-s)/Math.min(1.2,Ls/2));return He+(H-He)*Math.sin(Math.PI*u)*(0.55+0.45*Math.sin(e*Math.PI/2))-sag(s,u)*0.5;}
    case'tent':return He+(H-He)*(1-Math.abs(2*u-1))-sag(s,u)*(1-Math.abs(2*u-1));
    case'lean':return H-(H-H*0.62)*u-(sag(s,u)+0.05)*Math.sin(Math.PI*u)*0.8;
    default:return H-0.16*Math.sin(Math.PI*s/Ls)*Math.sin(Math.PI*u)-sag(s,u)*0.6;}};
  const P=(s,u,dn)=>{const p=Wp(s,u,Y(s,u));if(!dn)return p;const n=Nm(s,u);return[p[0]+n[0]*dn,p[1]+n[1]*dn,p[2]+n[2]*dn];};
  const Nm=(s,u)=>{const e=0.02,a=Wp(s+e,u,Y(s+e,u)),b=Wp(s-e,u,Y(s-e,u)),c=Wp(s,u+e/Wu,Y(s,u+e/Wu)),d=Wp(s,u-e/Wu,Y(s,u-e/Wu));
    const ds=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],du=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let n=[ds[1]*du[2]-ds[2]*du[1],ds[2]*du[0]-ds[0]*du[2],ds[0]*du[1]-ds[1]*du[0]];if(n[1]<0)n=n.map(v=>-v);return norm(n);};
  const inC=shadeHex(cc,0.62);
  // 両面の三角形（外は布の色、内はかげ）
  const tri=(F,a,b,c,col,ic,ref)=>{const f=polyFace([a,b,c],col,ref||null);if(!ref&&f.n[1]<0){f.n=f.n.map(v=>-v);f.s=shadeOf(f.n);}F.push(f);
    const o=0.008,n=f.n,v=[a,b,c].map(p=>[p[0]-n[0]*o,p[1]-n[1]*o,p[2]-n[2]*o]).reverse();const g={v,n:n.map(x=>-x),c:hx(ic||inC),fc:f.fc};g.s=shadeOf(g.n);F.push(g);};
  const sheet=(s0,s1,u0,u1,col,ic,dn,ns,nu)=>{const F=[];ns=ns||Math.max(2,Math.ceil((s1-s0)/0.2));nu=nu||Math.max(2,Math.ceil((u1-u0)*Wu/0.2));
    for(let a=0;a<ns;a++)for(let b=0;b<nu;b++){const sa=s0+(s1-s0)*a/ns,sb=s0+(s1-s0)*(a+1)/ns,ua=u0+(u1-u0)*b/nu,ub=u0+(u1-u0)*(b+1)/nu;
      const p00=P(sa,ua,dn),p10=P(sb,ua,dn),p11=P(sb,ub,dn),p01=P(sa,ub,dn),rf=Wp((sa+sb)/2,0.5,0.3);tri(F,p00,p10,p11,col,ic,rf);tri(F,p00,p11,p01,col,ic,rf);}
    if(F.length)out.push(partOf(F));};
  // 布の色むら（日焼け）：区画ごとに少し明るさを変える
  const nb=Math.max(1,Math.round(Ls/bay));
  for(let q=0;q<nb;q++){const col=shadeHex(cc,t===2?1:0.94+R()*0.12);sheet(q*bay,(q+1)*bay,0,1,col,inC,0);}
  const pole=t===0?'#7a5a38':t===1?'#5a5a52':'#3e3e3a',rope=t===2?'#d8cca8':'#b8a47a',dark='#2a2824',trim=t===2?'#c8b070':shadeHex(cc,0.72);
  const beam=(a,b,w,col)=>out.push(beamPart(a,b,w,col)),B=(p,s,col)=>out.push(boxPart(p[0]-s,p[1]-s,p[2]-s,p[0]+s,p[1]+s,p[2]+s,col));
  const curve=(fn,n,w,col)=>{let a=fn(0);for(let q=1;q<=n;q++){const b=fn(q/n);beam(a,b,w,col);a=b;}};
  // 縫い目（区画の境に、少し浮かせた濃い帯）
  for(let q=1;q<nb;q++){const s=q*bay;curve(u=>P(s,u,0.012),12,0.035,shadeHex(cc,0.7));}
  // 骨組み：区画の境ごとに弓・柱
  for(let q=0;q<=nb;q++){const s=Math.min(Ls-0.04,Math.max(0.04,q*bay));
    if(r.s==='arch'||r.s==='dome'){curve(u=>P(s,u,-0.035),14,0.05,pole);for(const u of[0,1]){beam(Wp(s,u,0),P(s,u,-0.035),0.06,pole);}}
    else if(r.s==='tent'){if(q===0||q===nb){beam(Wp(s,0.5,0),P(s,0.5,-0.04),0.07,pole);}for(const u of[0,1])beam(Wp(s,u,0),P(s,u,-0.03),0.05,pole);curve(u=>P(s,u,-0.035),8,0.035,pole);}
    else if(r.s==='lean'){for(const u of[0,1])beam(Wp(s,u,0),P(s,u,-0.03),0.06,pole);curve(u=>P(s,u,-0.04),8,0.045,pole);}
    else{if(q===0||q===nb||q%2===0)for(const u of[0,1])beam(Wp(s,u,0),P(s,u,-0.03),0.06,pole);}}
  if(r.s==='tent')beam(P(0.02,0.5,-0.04),P(Ls-0.02,0.5,-0.04),0.06,pole);  // 棟の柱
  // 縁の補強と、縁のロープ・ハトメ
  for(const u of[0,1])curve(s=>P(s*Ls,u,0.01),Math.max(4,Math.round(Ls*4)),0.04,trim);
  for(const s of[0.01,Ls-0.01])curve(u=>P(s,u,0.01),12,0.04,trim);
  if(t>=1)for(const u of[0,1])for(let s=0.2;s<Ls;s+=0.4)B(P(s,u,0.02),0.022,t===2?'#c8a040':'#8a8a84');
  // アーチ・丸屋根：横の垂れ幕（下は巻き上げて縛る）と、荷台へ結ぶロープ
  if((r.s==='arch'||r.s==='dome')&&He>0.6){const yb=Math.min(He*0.6,t===0?0.55:0.4);
    for(const u of[0,1]){const F=[];const ns=Math.max(2,Math.ceil(Ls/0.25));for(let a=0;a<ns;a++){const sa=Ls*a/ns,sb=Ls*(a+1)/ns,w=(y,s)=>Wp(s,u,y);
        const c0=shadeHex(cc,0.9+((a*7)%3)*0.04),rf=Wp((sa+sb)/2,0.5,yb);tri(F,w(yb,sa),w(yb,sb),w(He-0.01,sb),c0,null,rf);tri(F,w(yb,sa),w(He-0.01,sb),w(He-0.01,sa),c0,null,rf);}out.push(partOf(F));
      const ax=alongX?'x':'z',p=Wp(0,u,yb);out.push(lgCyl(ax,alongX?0:p[0],p[1],alongX?p[2]:0,0.06,alongX?p[0]:p[2],(alongX?p[0]:p[2])+Ls,10,shadeHex(cc,0.82)));
      for(let s=0.35;s<Ls;s+=0.7){const a=Wp(s,u,yb),b=Wp(s,u,0.02);beam(a,b,0.018,rope);B(Wp(s,u,0.04),0.03,dark);
        if(t>=1){const s2=Wp(s,u,yb+0.08);beam([s2[0]-(alongX?0.05:0),s2[1],s2[2]-(alongX?0:0.05)],[s2[0]+(alongX?0.05:0),s2[1],s2[2]+(alongX?0:0.05)],0.03,'#3a3a36');}}}
    // 前後の口：巻き上げた布
    for(const s of[0.06,Ls-0.06]){const pts=[];for(let q=0;q<=10;q++)pts.push(P(s,q/10,0.03));for(let q=0;q<10;q++)beam(pts[q],pts[q+1],0.11,shadeHex(cc,0.85));
      for(const u of[0.3,0.7]){const a=P(s,u,0.05);beam(a,[a[0],a[1]-0.18,a[2]],0.02,rope);}}}
  // テント・ひさし・日よけ：張り綱と杭
  if(r.s!=='arch'&&r.s!=='dome'){const out_=r.s==='lean'?[1]:[0,1];
    for(const u of out_)for(let s=0;s<=Ls+0.01;s+=Math.max(bay,1.2)){const a=P(Math.min(Ls-0.02,Math.max(0.02,s)),u,0.02),d=u===0?-1:1,g=Wp(Math.min(Ls,Math.max(0,s)),u,0);
      const st=alongX?[g[0],y0+0.02,g[2]+d*0.55]:[g[0]+d*0.55,y0+0.02,g[2]];beam(a,st,0.016,rope);B(st,0.035,t===0?'#6a5a40':'#4a4a44');}
    // 縁の垂れ（ひさし・日よけ）：波形の飾り布
    if(r.s==='lean'||r.s==='flat'){const us=r.s==='lean'?[1]:[0,1];for(const u of us){const F=[];const n=Math.max(2,Math.round(Ls/0.3));
      for(let q=0;q<n;q++){const sa=Ls*q/n,sb=Ls*(q+1)/n,a=P(sa,u,0.005),b=P(sb,u,0.005),m=P((sa+sb)/2,u,0.005);const dp=t===0?0.12+R()*0.06:0.16;
        tri(F,a,b,[m[0],m[1]-dp,m[2]],t===2?trim:shadeHex(cc,0.88),null,Wp((sa+sb)/2,0.5,0.3));}out.push(partOf(F));}}}
  // ありあわせ：つぎはぎの布と、縫い目の点・結び目
  if(t===0){for(let q=0;q<Math.max(2,Math.round(Ls*1.2));q++){const s=0.2+R()*(Ls-0.6),u=0.12+R()*0.7,w=0.25+R()*0.25,h=0.18+R()*0.2/Wu;
      sheet(s,Math.min(Ls-0.05,s+w),u,Math.min(0.95,u+h),['#6d6a4a','#a08a62','#7a6a5a','#5a6a6a'][q%4],inC,0.01,2,2);
      for(let k=0;k<4;k++)B(P(s+w*k/3,u,0.018),0.012,dark);}
    for(let q=0;q<3;q++){const s=R()*Ls;B(P(s,0.5,0.03),0.04,rope);}}
  // 上等：上を渡る締め付けの帯と真ちゅうの金具、名前の札
  if(t===2){for(let q=0;q<nb;q++){const s=(q+0.5)*bay;curve(u=>P(s,u,0.016),12,0.05,'#3a3a34');for(const u of[0.04,0.96])B(P(s,u,0.03),0.04,'#c8a040');}
    const m=P(Ls/2,0.5,0.02);out.push(boxPart(m[0]-0.25,m[1],m[2]-0.25,m[0]+0.25,m[1]+0.01,m[2]+0.25,trim));}
}
// 幌を置く・外す・塗る（ドラッグで囲んだ範囲）
function horoEdit(P,k,i0,i1,j0,j1){let L0=horoList();const hit=r=>(r.k|0)===k&&!(Math.max(r.i0,r.i1)<i0||Math.min(r.i0,r.i1)>i1||Math.max(r.j0,r.j1)<j0||Math.min(r.j0,r.j1)>j1);
  if(P.v==='del'){const n=L0.length;L0=L0.filter(r=>!hit(r));if(L0.length===n){toast('囲んだ所に幌がありません');return false;}CFG.horo=L0;toast(`幌を${n-L0.length}つ外しました`);return true;}
  if(P.v==='fit'){let n=0;for(const r of L0)if(hit(r)){r.hm=HOROSEL.hm;delete r.h;r.t=HOROSEL.t;n++;}if(!n){toast('囲んだ所に幌がありません');return false;}CFG.horo=L0;toast(`幌${n}つを高さ${HOROSEL.hm}m・見た目「${HOROT[HOROSEL.t]}」にしました`);return true;}
  if(P.v==='paint'){let n=0;const pc=HOROSEL.c||paintCols[0];for(const r of L0)if(hit(r)){r.c=pc;if(PTAB()&&PB.d){if(PB.d>0)r.dd=PB.d;}else delete r.dd;if(PTAB()&&paintPat&&paintPat!=='solid')r.pp={c:paintCols.slice(),p:paintPat};else delete r.pp;n++;}if(!n){toast('囲んだ所に幌がありません');return false;}CFG.horo=L0;toast(`幌${n}つを塗りました`);return true;}
  if(P.v==='reset'){let n=0;for(const r of L0)if(hit(r)&&(r.c||r.pp||r.dd)){delete r.c;delete r.pp;delete r.dd;n++;}CFG.horo=L0;toast(n?`幌${n}つを元の色に戻しました`:'囲んだ所に塗った幌がありません');return n>0;}
  if(L0.length>=40){toast('幌は40までです');return false;}
  L0.push({k,i0,j0,i1,j1,s:P.v,hm:HOROSEL.hm,t:HOROSEL.t});CFG.horo=L0;toast(`「${HOROS[P.v]}」を張りました（${i1-i0+1}×${j1-j0+1}マス・高さ${HOROSEL.hm}m）。下に床がなくても張れます`);return true;}
HOROK.forEach(s=>{PAINT['horo_'+s]={name:HOROS[s],col:'#6e6c4a',v:s,horo:1,floor:1};});
PAINT.horoDel={name:'幌の撤去',col:'#c44',v:'del',horo:1,floor:1};PAINT.horoPaint={name:'幌を塗る',col:'#6e6c4a',v:'paint',horo:1,floor:1};PAINT.horoReset={name:'幌を元の色に',col:'#6e6c4a',v:'reset',horo:1,floor:1};PAINT.horoFit={name:'張った幌を合わせる',col:'#6e6c4a',v:'fit',horo:1,floor:1};
// マスの境に置く壁・扉・窓、外壁に付ける装甲
const EDGET={eWall:{name:'仕切り壁',t:'wall',tabs:['壁・扉']}};
Object.entries(DOORSTYLES).forEach(([st,n])=>{EDGET['eDoor_'+st]={name:n,t:'door',st,tabs:['壁・扉']};});
Object.entries(WALLSTYLES).forEach(([st,n])=>{EDGET['eWall_'+st]={name:n,t:'wall',st,tabs:['壁・扉']};});
EDGET.eErase={name:'壁・扉の撤去',t:null,tabs:['壁・扉']};
Object.entries(WINSTYLES).forEach(([st,n])=>{EDGET['eWin_'+st]={name:n,t:'window',st,tabs:['壁・扉','屋外'],ext:1};});
EDGET.eWinErase={name:'窓の撤去',t:null,tabs:['屋外'],ext:1,winOnly:1};
Object.entries(ARMSTYLES).forEach(([st,a])=>{EDGET['aArm_'+st]={name:a.name,layer:'arm',st,tabs:['屋外'],ext:1};});
EDGET.aRetune={name:'置き換え',layer:'arm',st:'_',retune:1,tabs:['屋外'],ext:1};
EDGET.aErase={name:'装甲の撤去',layer:'arm',st:null,tabs:['屋外'],ext:1};
Object.entries(BODYSTYLES).forEach(([b,n])=>{EDGET['sBody_'+b]={name:n,layer:'skin',body:b,tabs:['屋外'],ext:1};});
EDGET.sPaint={name:'塗る',layer:'skin',paint:1,tabs:['屋外'],ext:1};
Object.entries(WSHAPES).forEach(([w,n])=>{EDGET['wShape_'+w]={name:n,layer:'skin',wshape:w,tabs:['屋外'],ext:1};});
EDGET.wShapeLv={name:'出っぱりだけ',layer:'skin',wshape:'',wlvOnly:1,tabs:['屋外'],ext:1};
EDGET.wShapeErase={name:'形を外す',layer:'skin',wshape:null,wErase:1,tabs:['屋外'],ext:1};
Object.entries(WARM).forEach(([w,a])=>{if(a.hide)return;EDGET['wArm_'+w]={name:a.name,layer:'skin',warm:w,tabs:['屋外'],ext:1};});
EDGET.wArmErase={name:'装甲を外す',layer:'skin',warm:null,waErase:1,cat:'arm',tabs:['屋外'],ext:1};
EDGET.wPartErase={name:'パーツを外す',layer:'skin',warm:null,waErase:1,cat:'part',tabs:['屋外'],ext:1};
Object.assign(DOORSTYLES,WHDOORS);Object.entries(WHDOORS).forEach(([st,n])=>{EDGET['eDoor_'+st]={name:n,t:'door',st,tabs:['屋外'],ext:1,whDoor:1};});
EDGET.wHatchErase={name:'小さいハッチを外す',layer:'skin',warm:null,waErase:1,cat:'hatch',tabs:['屋外'],ext:1};
EDGET.wLiftErase={name:'昇降部を外す',layer:'skin',warm:null,waErase:1,cat:'lift',tabs:['屋外'],ext:1};
EDGET.wRackErase={name:'棚を外す',layer:'skin',warm:null,waErase:1,cat:'rack',tabs:['屋外'],ext:1};
EDGET.wAccErase={name:'付属品を外す',layer:'skin',warm:null,waErase:1,cat:'acc',tabs:['屋外'],ext:1};
for(const [id,P] of Object.entries(WPRESETS))EDGET['wPreset_'+id]={name:P.name,layer:'skin',wpreset:id,tabs:['屋外'],ext:1};EDGET.wPresetSave={name:'今の外壁を見本に保存',layer:'skin',wpsave:1,tabs:['屋外'],ext:1};wpReg();
Object.entries(DHSTYLES).forEach(([st,n])=>{EDGET['dh_'+st.slice(3)]={name:n,t:'door',st,dh:1,tabs:['屋外'],ext:1};});EDGET.dhErase={name:'ハッチの撤去',t:'door',dhErase:1,tabs:['屋外'],ext:1};
EDGET.sReset={name:'塗装を戻す',layer:'skin',reset:1,tabs:['屋外'],ext:1};
Object.entries(RAILSTYLES).forEach(([st,n])=>{EDGET['rRail_'+st]={name:n,layer:'rail',st,tabs:['屋外'],ext:1};});
EDGET.rRail_none={name:'柵なし',layer:'rail',st:'none',tabs:['屋外'],ext:1};
EDGET.rRailReset={name:'標準に戻す',layer:'rail',reset:1,tabs:['屋外'],ext:1};
let paintCols=['#4a5a3a','#3a2e22','#1e1e1c'],paintSlot=0,paintPat='woodland';
// 外観（車外の視点）で編集している道具か
const extTool=()=>mode==='out'&&EDGET[tool]&&EDGET[tool].ext&&editMode!=='view';
function edgeThumb(k){const E=EDGET[k];const parts=[];const g={n:[0,0,1],a:[-0.5,0],b:[0.5,0]};
  if(E.t==='wall'&&E.st)wallStyle(parts,g,0,CABH,E.st);
  else if(E.t==='wall')parts.push(edgeBox(g,-0.07,0.07,0,CABH,INWALL,{top:CUT},0));
  else if(E.t==='door'){const w=doorW;const gw={n:[0,0,1],a:[-w/2,0],b:[w/2,0]};doorDesign(parts,gw,0,E.st,'full');parts.push(edgeBox({n:[0,0,1],a:[-w/2-0.3,0],b:[-w/2,0]},-0.04,0.14,0,CABH,CAB,{top:CABT}));parts.push(edgeBox({n:[0,0,1],a:[w/2,0],b:[w/2+0.3,0]},-0.04,0.14,0,CABH,CAB,{top:CABT}));}
  else if(E.t==='window'){parts.push(edgeBox(g,-0.04,0.14,0,CABH,CAB,{top:CABT},0));winOuter(parts,g,0,E.st);}
  else if(E.layer==='arm'&&E.st){parts.push(edgeBox(g,-0.04,0.14,0,CABH,CAB,{top:CABT},0));armorDesign(parts,g,0.03,CABH-0.04,0.14,E.st,3);}
  else if(E.layer==='skin'&&E.warm){const g2={n:[0,0,1],a:[-0.5,0],b:[0.5,0]};parts.push(edgeBox(g2,-0.04,0.14,0,CABH,CAB,{top:CABT},0));wsDraw(parts,g2,0,null,null,null,[[E.warm],[E.warm],[E.warm]]);}
  else if(E.layer==='skin'&&E.body){const g2={n:[0,0,1],a:[-0.5,0],b:[0.5,0]};extWall(parts,-9,0,0,g2,rng(1),null,{body:E.body});return thumbFromParts(parts,0,FY+CABH/2,0);}
  else if(E.layer==='rail'&&E.st&&E.st!=='none'){parts.push(boxPart(-0.5,-0.05,-0.6,0.5,0,0,'#6a6a5a'));railing(parts,{n:[0,0,1],a:[-0.5,0],b:[0.5,0]},0,E.st);return thumbFromParts(parts,0,0.5,0);}
  else return null;
  return thumbFromParts(parts,0,CABH/2,0);}
let camGoal=null,editMode='int',palTab={ext:'形',int:'寝室'},redoStack=[],selSet=new Set(),selRect=null,pending=null,planView=false,rotLock=false,curView='iso';
let RECENT=[];try{RECENT=JSON.parse(localStorage.getItem('crawlerRecent')||'[]').filter(k=>ITEMS[k])}catch(e){}
/* ---- 家具の小さな立体アイコン ---- */
const THUMB={};
// 棚の絵の向き。家具は背中でなく正面を見せる（js/wall-face.js が決める）
let thumbR=()=>0;
function makeThumb(t){
  const d=ITEMS[t];const it={id:-9,t,i:0,j:0,r:thumbR(t,d),lv:0};const parts=[];const sc=CRANES.slice();buildItemParts(it,parts);CRANES.length=0;CRANES.push(...sc);
  const o=g2w(0,0);return thumbFromParts(parts,o[0]+d.w/2,FY,o[1]+d.d/2);}
// 描いた絵の空白を切り落として、小さな枠いっぱいに収める（iPadでもくっきり見えるよう2倍の細かさ）
function thumbCrop(cv){const W0=cv.width,H0=cv.height,d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W0,H0).data;let x0=W0,y0=H0,x1=-1,y1=-1;
  for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)if(d[(y*W0+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const o=THCO||(THCO=document.createElement('canvas'));o.width=184;o.height=128;if(x1<0)return o.toDataURL();const w=x1-x0+1,h=y1-y0+1,k=Math.min(172/w,116/h);
  const g=o.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(cv,x0,y0,w,h,(184-w*k)/2,(128-h*k)/2,w*k,h*k);return o.toDataURL();}
function thumbFromParts(parts,ox,oy,oz){const G=thumbGen(parts,ox,oy,oz);let r;do r=G.next();while(!r.done);return r.value;}
// 面を200枚描くごとに一息入れる（js/light.js が、画面を止めずに少しずつ進める）
let THCV=null,THCO=null;// 絵を描く下書きの紙。1枚ずつ作ると、iPad で紙の記憶がすぐ足りなくなるので使い回す
function*thumbGen(parts,ox,oy,oz){
  const V=norm([0.8,0.75,1]);const C=Math.cos(Math.PI/6),S=Math.sin(Math.PI/6);
  const P=v=>{const x=v[0]-ox,y=v[1]-oy,z=v[2]-oz;return[(x-z)*C,(x+z)*S*0.9-y]};
  const faces=[];for(const p of parts)for(const f of p.faces){if(f.n[0]*V[0]+f.n[1]*V[1]+f.n[2]*V[2]<=0.001)continue;faces.push(f);}
  faces.sort((a,b)=>(a.fc[0]*V[0]+a.fc[1]*V[1]+a.fc[2]*V[2])-(b.fc[0]*V[0]+b.fc[1]*V[1]+b.fc[2]*V[2]));
  let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;faces.forEach(f=>f.v.forEach(v=>{const q=P(v);mnx=Math.min(mnx,q[0]);mxx=Math.max(mxx,q[0]);mny=Math.min(mny,q[1]);mxy=Math.max(mxy,q[1]);}));
  const Wc=368,Hc=256,cv2=THCV||document.createElement('canvas');THCV=null;/* 描いている間は借りる。同時に2つ描くときだけ、もう1枚作る */cv2.width=Wc;cv2.height=Hc;const g=cv2.getContext('2d',{willReadFrequently:true});/* あとで読み取る絵なので、読み取りの速い置き方にする */
  const sc2=Math.min((Wc-8)/(mxx-mnx||1),(Hc-8)/(mxy-mny||1));const cx=(mnx+mxx)/2,cy=(mny+mxy)/2;
  if(parts.z){ // 大きな面の上に小さな面が重なる部品は、並べ替えでは前後を間違える。点ごとに奥行きを比べて描く
    const im=g.createImageData(Wc,Hc),A=im.data,Z=new Float32Array(Wc*Hc).fill(-1e9);let k=0;for(const f of faces){if(!(++k%200))yield;const c=f.c.map(v=>Math.min(255,v*f.s*1.08|0)),Q=f.v.map(v=>{const q=P(v);return[Wc/2+(q[0]-cx)*sc2,Hc/2+(q[1]-cy)*sc2,v[0]*V[0]+v[1]*V[1]+v[2]*V[2]];});
      for(let i=1;i<Q.length-1;i++){const a=Q[0],b=Q[i],d=Q[i+1],D=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(Math.abs(D)<1e-9)continue;const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(Wc-1,Math.ceil(Math.max(a[0],b[0],d[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(Hc-1,Math.ceil(Math.max(a[1],b[1],d[1])));
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((x-a[0])*(d[1]-a[1])-(y-a[1])*(d[0]-a[0]))/D,w=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/D;if(u<-.001||w<-.001||u+w>1.001)continue;const z=a[2]+(b[2]-a[2])*u+(d[2]-a[2])*w,n=y*Wc+x;if(z<=Z[n])continue;Z[n]=z;A[n*4]=c[0];A[n*4+1]=c[1];A[n*4+2]=c[2];A[n*4+3]=255;}}}
    g.putImageData(im,0,0);yield;const u=thumbCrop(cv2);THCV=cv2;return u;}
  let nf=0;for(const f of faces){if(!(++nf%200))yield;g.beginPath();f.v.forEach((v,k)=>{const q=P(v);const X=Wc/2+(q[0]-cx)*sc2,Y=Hc/2+(q[1]-cy)*sc2;k?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();
    const c=f.c.map(v=>Math.min(255,v*f.s*1.08|0));g.fillStyle=`rgb(${c})`;g.strokeStyle=f.ns?g.fillStyle:'rgba(0,0,0,0.25)';g.lineWidth=1.2;g.fill();g.stroke();}
  yield;const u=thumbCrop(cv2);THCV=cv2;return u;
}
/* ---- テンプレート（部屋の型） ---- */
let TEMPLATES=[];
function loadTemplates(){try{TEMPLATES=JSON.parse(localStorage.getItem('crawlerTemplates_v1')||'null')}catch(e){TEMPLATES=null}
  if(!TEMPLATES)TEMPLATES=[
    {name:'寝室セット',w:3,d:3,cells:Array(9).fill(1),fm:Array(9).fill(2),items:[{t:'bunk',i:0,j:0,r:0},{t:'bunk',i:1,j:0,r:0},{t:'locker',i:2,j:0,r:0},{t:'lamp',i:2,j:2,r:0},{t:'rug',i:0,j:2,r:0}].slice(0,4)},
    {name:'食堂セット',w:4,d:3,cells:Array(12).fill(1),fm:Array(12).fill(3),items:[{t:'kitchen',i:0,j:0,r:0},{t:'fridge',i:2,j:0,r:0},{t:'table',i:1,j:1,r:0},{t:'chair',i:1,j:2,r:0},{t:'chair',i:2,j:2,r:0},{t:'plant',i:3,j:2,r:0}]},
    {name:'作業場セット',w:4,d:2,cells:Array(8).fill(1),fm:Array(8).fill(1),items:[{t:'repair',i:0,j:0,r:2},{t:'shelf',i:2,j:0,r:2},{t:'locker',i:3,j:0,r:2},{t:'generator',i:3,j:1,r:0}]}];}
function saveTemplates(){try{localStorage.setItem('crawlerTemplates_v1',JSON.stringify(TEMPLATES))}catch(e){}}
function captureTemplate(name){
  let i0,j0,i1,j1;const lv=curLv;
  if(selRect){({i0,j0,i1,j1}=selRect);}else{const its=items.filter(o=>selSet.has(o.id));if(!its.length)return null;
    i0=Math.min(...its.map(o=>o.i));j0=Math.min(...its.map(o=>o.j));i1=Math.max(...its.map(o=>o.i+fp(o)[0]-1));j1=Math.max(...its.map(o=>o.j+fp(o)[1]-1));}
  const w=i1-i0+1,d=j1-j0+1,cells=[],fm=[];
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){cells.push(selRect&&lv<MAXLV?LV[lv][j*L+i]:0);fm.push(FM[lv][j*L+i]);}
  const its=items.filter(o=>o.lv===lv&&(selSet.size?selSet.has(o.id):true)&&o.i>=i0&&o.j>=j0&&o.i+fp(o)[0]-1<=i1&&o.j+fp(o)[1]-1<=j1).map(o=>(Object.assign({t:o.t,i:o.i-i0,j:o.j-j0,r:o.r},o.sz?{sz:o.sz}:{},o.a?{a:o.a}:{})));
  const edges=[];EDG[lv].forEach((v,key)=>{const [i,j,dd]=key.split(',').map(Number);const [[a,b],[c,e]]=edgeCells(i,j,dd);if(a>=i0&&c<=i1&&b>=j0&&e<=j1)edges.push([i-i0,j-j0,dd,v.t,v.st,v.w,v.m]);});
  return{name,w,d,cells,fm,items:its,edges};
}
function applyTemplate(tm,ai,aj){
  const k=curLv;let skip=0;
  for(let y=0;y<tm.d;y++)for(let x=0;x<tm.w;x++){const i=ai+x,j=aj+y;if(!inB(i,j))continue;const c=tm.cells[y*tm.w+x];
    if(c&&!(k>=MAXLV)&&!(k===0&&c===2))LV[k][j*L+i]=c;if(c||surf(k,i,j)===1||surf(k,i,j)===2)FM[k][j*L+i]=tm.fm[y*tm.w+x]||FM[k][j*L+i];}
  (tm.edges||[]).forEach(([x,y,dd,t,st,w,m])=>{const i=ai+x,j=aj+y;if(!edgeWhy(k,i,j,dd,t)){const v={t};if(st)v.st=st;if(w>1){v.w=w;v.m=m||0;}EDG[k].set(i+','+j+','+dd,v);}});
  rebuildOcc();
  for(const o of tm.items){const it={id:nextId,t:o.t,i:ai+o.i,j:aj+o.j,r:o.r,lv:k};if(o.sz)it.sz=o.sz;if(o.a)it.a=o.a;if(fits(it,it.i,it.j,it.r)){nextId++;items.push(it);rebuildOcc();}else skip++;}
  autoDoors(k);
  return skip;
}
/* ---- 扉の自動配置：外に出られない部屋の島に、外へ面した扉を1つ付ける ---- */
function autoDoors(k){
  if(k>=MAXLV)return 0;let added=0;rebuildOcc();
  const seen=new Uint8Array(L*W);
  for(let j0=0;j0<W;j0++)for(let i0=0;i0<L;i0++){if(seen[j0*L+i0]||surf(k,i0,j0)!==1)continue;
    const comp=[],q=[[i0,j0]];seen[j0*L+i0]=1;
    while(q.length){const [i,j]=q.pop();comp.push([i,j]);for(const [dx,dz] of DIR4){const a=i+dx,b=j+dz;if(inB(a,b)&&!seen[b*L+a]&&surf(k,a,b)===1){seen[b*L+a]=1;q.push([a,b]);}}}
    const bE=[];for(const [i,j] of comp)for(const [dx,dz] of DIR4)if(isOut(k,i+dx,j+dz)&&walkable(k,i+dx,j+dz)&&walkable(k,i,j))bE.push([i,j,i+dx,j+dz]);
    if(!bE.length)continue;
    if(bE.some(([i,j,a,b])=>{const e=edgeAt(k,i,j,a,b);return e&&e.t==='door'}))continue;
    const [i,j,a,b]=bE[Math.floor(bE.length/2)];EDG[k].set(ekey(i,j,a,b),{t:'door',st:'hinged'});rebuildOcc();added++;
  }
  if(added)toast(`外へ出られるよう、扉を ${added}か所 自動で付けました`);
  return added;
}
/* ---- パレット ---- */
const NOSEIC={slope:'◣',wedge:'◀',upright:'▐',plow:'⊂',bull:'◖',ship:'◁',twin:'⋘',step:'▙'},REARIC={grille:'▦',slope:'◢',flat:'▌',deck:'┳'};Object.assign(NOSEIC,NOSEICX);Object.assign(REARIC,REARICX);
const ACCS=[['lights','前照灯'],['grille','後部グリル'],['ant','後ろの柱'],['boxes','泥よけの荷物'],['pipes','側面の配管'],['marker','マーカー灯'],['glacis','前面の傾斜装甲']];
const ERASERS=['blkDel','gearArmDel','paintErase','afloorErase','wHatchErase','eErase','eWinErase','aErase','wShapeErase','wArmErase','wPartErase','wLiftErase','wRackErase','wAccErase','dhErase','trackDel','legDel','tireDel','engDel','tAttErase'];
const TABS={ext:['形','前後','履帯','ハッチ','小物','部屋','装甲','後付け','装甲床','窓','塗装','外壁','壁の形','壁の装甲','壁のパーツ','壁のハッチ','昇降部','ケースの棚','付属品','外壁の見本','柵','積荷','クレーン','採掘','武装','装備','支え','型'],int:['最近','床材','装甲床','構造','壁・扉','操縦室','施設','持ち場','寝室','台所・食事','水まわり','居間・仕事','設備','内装','照明','壁掛け','型']};
// 大分類→小分類
const PGROUPS={ext:[['🚚 車体',['形','前後','履帯','ハッチ','部屋','支え']],['🛡 装甲・外装',['壁の形','壁の装甲','壁のパーツ','壁のハッチ','昇降部','ケースの棚','付属品','外壁の見本','装甲','後付け','装甲床','窓','外壁','柵','小物','塗装']],['📦 積荷・作業',['積荷','クレーン','採掘']],['🔫 武装',['武装','装備']],['⭐ 型',['型']]],
  int:[['🕘 最近',['最近']],['🧱 間取り',['床材','構造','壁・扉','装甲床']],['🛏 暮らし',['寝室','台所・食事','水まわり','居間・仕事','内装','照明','壁掛け']],['⚙ 設備',['操縦室','設備','施設','持ち場']],['⭐ 型',['型']]]};
const PSUB={};const grpOf=(m,t)=>(PGROUPS[m]||[]).find(g=>g[1].includes(t));
function switchTab(n){const was=palTab[editMode];palTab[editMode]=n;const g=grpOf(editMode,n);if(g)PSUB[editMode+g[0]]=n;if(editMode==='ext'){if(isTrackTab(n)&&!isTrackTab(was))enterTrackView();else if(isTrackTab(was)&&!isTrackTab(n))leaveTrackView();if(isTrackTab(was)&&PAINT[tool]&&PAINT[tool].track){tool='select';paint=null;}}document.getElementById('pal').classList.remove('collapsed');buildPalette();}
const WSZN=['','小','中','大'];
// クレーン・建設機械の腕も武装と同じく小・中・大（作者の希望）。大きさのボタンは「⚙ 調整」の小窓に出る
const WSZBTN=()=>SEP('大きさ')+[1,2,3].map(s=>`<button class="it${WEAPSZ===s?' on':''}" data-wsz="${s}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${['▫','◻','⬜'][s-1]}</div>${WSZN[s]}<small>${2*s}×${2*s}マス</small></button>`).join('');   // 武装の大きさの呼び名（中身は sz＝1・2・3）
function itemBtn(k,d){if(d.hide)return'';if(!THUMB[k])THUMB[k]=makeThumb(k);const z=d.wsz?WEAPSZ:1;return`<button class="it" data-tool="${k}"><img src="${THUMB[k]}">${d.name}<small>${d.w*z}×${d.d*z}${d.wsz?'・'+WSZN[z]:''}</small></button>`;}
let shAf=h=>h,shInt=()=>'';// 分類の並べ替え（js/shelf-cat.js が入れる）
function buildPalette(){
  const pal=document.getElementById('pal');pal.classList.toggle('hidden',editMode==='view');
  let t=`<button class="it" data-tool="select"><div class="sw" style="background:#ddd"></div>見る<small>選択・移動</small></button>
    <button class="it" data-tool="boxsel"><div class="sw" style="background:transparent;border:2px dashed #ddd"></div>範囲選択<small>まとめて</small></button>
    <button class="it" id="bErase" data-tool="erase"><div class="sw" style="background:#c44"></div>撤去<small>家具</small></button>`;
  t+=editMode!=='view'?`<button class="it" id="bRot"><div style="font-size:14px;line-height:14px;margin-bottom:1px">${DIRS[rotNext]}</div>向き<small>↻回転</small></button>`:'<span></span>';
  t+=`<button id="bUndo" class="pb">↶ 戻す</button><button id="bRedo" class="pb">↷ やり直し</button><button id="bCol" class="pb pw">${pal.classList.contains('collapsed')?'▲ 開く':'▼ 畳む'}</button>`;
  document.getElementById('palTools').innerHTML=t;
  const tabs=TABS[editMode]||[];const cur=palTab[editMode];
  {const G=PGROUPS[editMode]||[];const cg=grpOf(editMode,cur)||G[0];
    const sb=cg?cg[1].filter(n=>tabShown(n)):[];document.getElementById('tabs').innerHTML=`<div class="tg">${G.map((g,q)=>`<button data-grp="${g[0]}" class="${g===cg?'on':''}">${editMode==='ext'&&q<Math.min(9,G.length-1)?`<i>${q+1}</i>`:''}${g[0].replace(/^(\S+) /,'<em>$1</em> ')}</button>`).join('')}</div><div class="tsr">`+(sb.length>1?`<div class="ts">${sb.map(n=>`<button data-tab="${n}" class="${n===cur?'on':''}">${TABL[n]||n}</button>`).join('')}</div>`:'')+'<div id="opts"></div></div>';}
  let h='';
  if(cur==='部屋'){for(const [k,d] of Object.entries(PAINT))if(!d.floor)h+=d.cut?CUTBTNS(k):`<button class="it" data-tool="${k}"><div class="sw" style="background:${d.col}"></div>${d.name}<small>${d.deck?'外へ広げられる':(d.rh||k==='paintRoom')?RHN[RHSEL]:d.cut?CUTN[CUTSEL]:d.roof?RFN[RFSEL]+(RFSEL?'・'+RFTN[RFTSEL]:''):d.rfit?'囲んだ屋根を今の設定に':'範囲'}</small></button>`;
    h+=SEP('屋根の形')+RFN.map((n,q)=>`<button class="it${RFSEL===q?' on':''}" data-rfs="${q}">${RFIC(q)}${n}</button>`).join('')
      +SEP('屋根の傾き')+RFTN.map((n,q)=>`<button class="it${RFTSEL===q?' on':''}" data-rft="${q}">${n}<small>${['約17°','約30°','約45°'][q]}</small></button>`).join('')
      +SEP('屋根の向き')+(RFSEL===1?RFDN:RFDN2).map((n,q)=>`<button class="it${RFDSEL===q?' on':''}" data-rfd="${q}">${n}</button>`).join('');
    h+=SEP('屋根の付属品（いくつでも）')+Object.entries(RFX).map(([k,n])=>`<button class="it${RFXSEL.includes(k)?' on':''}" data-rfx="${k}">${n}<small>${RFXSEL.includes(k)?'付ける':'付けない'}</small></button>`).join('');
    h+=SEP('部屋の高さ')+RHS.map((v,n)=>`<button class="it${RHSEL===n?' on':''}" data-rh="${n}"><div class="sw" style="background:#b09050;height:${Math.round(8+v*8)}px"></div>${n?v.toFixed(1)+'m':'ふつう'}<small>${['2.4m','少し低い','かがむ','かがむ','はう'][n]}</small></button>`).join('');
    h+='<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">左の「階」で編集する階を選び、床をドラッグして囲みます。上の階は半透明になります。<br>「角を斜めに切る」「角を丸める」は、外に出っぱった角のある部屋のマスを囲むと切れます（「角を元に戻す」で戻ります。「全部の角」でまとめて）。「屋根の形」は、真上が屋根の部屋を囲むと、その範囲に屋根（平ら・片流れ・切妻・かまぼこ・寄せ棟）を張ります。付属品（ひさし・雨どいなど）は自動では付かず、⚙で選びます。張った屋根は「屋根を合わせる」で囲むと、今の形・傾き・向き・付属品に変わります。<br>「形と色」で高さ（ふつう2.4・2.1・1.8・1.5・1.2m）を選んでから「部屋」で囲むと、その高さの部屋が一度にできます。今ある部屋の高さを変えるときは「部屋の高さ」で囲みます。上が屋根なら屋根ごと下がり、上に部屋があれば上の階はそのままで、すき間は車体で埋まります。乗組員は低いほどかがんで（1.2mははって）ゆっくり進みます。天井に入らない家具は置けません</div>';}
  else if(cur==='装甲床'){h+=shAf(AFTAB());}
  else if(cur==='床材'){for(const [k,d] of Object.entries(PAINT))if(d.floor&&!d.afloor&&!d.horo&&!d.cargo&&!d.hull&&!d.paintAF&&!d.track)h+=`<button class="it" data-tool="${k}"><div class="sw" style="background:${d.col}"></div>${d.name}<small>範囲</small></button>`;}
  else if(cur==='構造'){for(const [k,d] of Object.entries(ITEMS))if(d.cat==='構造')h+=itemBtn(k,d);}
  else if(cur==='壁・扉')h+=edgeBtns(cur)+shInt(cur);
  else if(cur==='型'){h+=TEMPLATES.map((tm,n)=>`<button class="it tm" data-tmpl="${n}"><div class="sw" style="background:#8a7a5a"></div>${tm.name}<small>${tm.w}×${tm.d}</small><span class="del" data-del="${n}">✕</span></button>`).join('')||'<div style="padding:10px;color:var(--dim);font-size:13px">「範囲選択」で選んでから「型に保存」を押すと、ここに並びます</div>';}
  else if(cur==='最近'){h+=RECENT.filter(k=>!['屋外','支え'].includes(ITEMS[k].cat)).map(k=>itemBtn(k,ITEMS[k])).join('')||'<div style="padding:10px;color:var(--dim);font-size:13px">使った家具がここに並びます</div>';}
  else if(EXTTABS[cur])h+=EXTTABS[cur]();
  else for(const [k,d] of Object.entries(ITEMS))if(d.cat===cur)h+=itemBtn(k,d);
  document.getElementById('items').innerHTML=h;
  // 撤去は外の「撤去」ボタン1つにまとめる：開いている小分類の撤去の道具があれば、それに切り替わる（タブの中には出さない）
  {const ex=document.getElementById('items'),hs=ERASERS.map(k=>ex.querySelector(`[data-tool="${k}"]`)).filter(Boolean),ek=hs.length?hs[0].dataset.tool:'erase';if(hs[0])hs[0].remove();
   const ob=document.getElementById('bErase');if(ob){ob.dataset.tool=ek;const nm=ek==='erase'?'家具・装備':ek==='engDel'?'エンジン':((PAINT[ek]||EDGET[ek]||{}).name||'').replace(/^(.*?)(の撤去|を外す|を消す|撤去|を削る)$/,'$1')||'外す';ob.innerHTML=`<div class="sw" style="background:#c44"></div>撤去<small>${nm}</small>`;}}
  pal.querySelectorAll('[data-tool]').forEach(b=>{b.onclick=()=>pickTool(b.dataset.tool);if(ITEMS[b.dataset.tool])b.addEventListener('pointerdown',e=>paletteDragStart(e,b.dataset.tool));});
  pal.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
  pal.querySelectorAll('[data-grp]').forEach(b=>b.onclick=()=>{const g=(PGROUPS[editMode]||[]).find(x=>x[0]===b.dataset.grp);if(!g)return;const n=PSUB[editMode+g[0]]||g[1][0];if(n===palTab[editMode]){if(UIL.bp)return;pal.classList.toggle('collapsed');buildPalette();return;}switchTab(n);});
  pal.querySelectorAll('[data-tmpl]').forEach(b=>b.onclick=e=>{if(e.target.dataset.del!=null){const n=+e.target.dataset.del;TEMPLATES.splice(n,1);saveTemplates();buildPalette();return;}
    tool='template';pending={kind:'tmpl',tm:TEMPLATES[+b.dataset.tmpl],i:null,j:null};updPal();toast('床をタップして「'+TEMPLATES[+b.dataset.tmpl].name+'」を置く場所を選びます');});
  const r=document.getElementById('bRot');if(r)r.onclick=()=>{rotNext=(rotNext+1)&3;if(pending&&pending.kind==='item')pendTurn(rotNext);buildPalette();};
  {const cg=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{f();if(tool!=='cargoFill')pickTool('cargoFill');buildPalette();};};
   cg('bCgSz',()=>{const ks=CARGOSZ;cargoSz=ks[(ks.indexOf(cargoSz)+1)%ks.length];cargoMax=Math.min(cargoMax,ITEMS[cargoSz].cargo.max);});
   cg('bCgN',()=>{cargoMax=cargoMax%ITEMS[cargoSz].cargo.max+1;});cg('bCgSh',()=>{cargoShape=(cargoShape+1)%3;});cg('bCgC',()=>{cargoCC=(cargoCC+1)%CARGOCOL.length;});}
  {const e=document.getElementById('bTrackAuto');if(e)e.onclick=()=>{if(!customTracks()){toast('いまは標準の配置です');return;}pushHist();CFG.tracks=[];CFG.trackCustom=false;changed(true);buildPalette();toast('履帯を標準の配置に戻しました（「⚙車体」の設定に従います）');};}
  pal.querySelectorAll('[data-cksz]').forEach(b=>b.onclick=()=>{CKSZ=+b.dataset.cksz;
    // 大きさを押したら、選んでいる操縦室（これから置く物・置いた物）にもすぐ反映する（作者の指摘 2026-12-18）
    const ck=k=>ITEMS[k]&&ITEMS[k].cockpit&&!ITEMS[k].cockpit.one&&ITEMS[k].cockpit,toK=k=>CKKEY(ck(k).st,CKSZ);let msg='';
    if(ck(tool))tool=toK(tool);
    if(pending&&pending.kind==='item'&&ck(pending.t)){pending.t=toK(pending.t);const [fw,fd]=fp({t:pending.t,r:pending.r});pending.i=clamp(pending.i,0,Math.max(0,L-fw));pending.j=clamp(pending.j,0,Math.max(0,W-fd));}
    const sel=items.filter(o=>selSet.has(o.id)&&ck(o.t)&&o.t!==toK(o.t));
    if(sel.length){if(!editable()){toast('改造は都市の中でだけできます');buildPalette();return;}let n=0,ng=0;pushHist();
      for(const o of sel){const t=Object.assign({},o,{t:toK(o.t)});if(fitsWhy(t,o.i,o.j,o.r,o.id,o.lv||0).ok){o.t=t.t;n++;}else ng++;}
      if(n)changed();else history.pop();msg=ng?`${n?`操縦室${n}個を${CKSZ}人用にしました。`:''}${ng}個は場所が足りず変えられません`:`操縦室を${CKSZ}人用にしました`;}
    buildPalette();if(msg)toast(msg);});
  pal.querySelectorAll('[data-spsz]').forEach(b=>b.onclick=()=>{SPSZ=+b.dataset.spsz;buildPalette();toast(`これから付ける側面の砲を「${WSZN[SPSZ]}」にします（付けてある砲は、同じ所にもう一度付けると大きさが変わります）`);});
  pal.querySelectorAll('[data-wsz]').forEach(b=>b.onclick=()=>{const s=+b.dataset.wsz;WEAPSZ=s;
    const sel=items.filter(o=>selSet.has(o.id)&&ITEMS[o.t].wsz);let n=0,ng=0;
    if(sel.length){pushHist();for(const o of sel){const t=Object.assign({},o,{sz:s});const w=fitsWhy(t,o.i,o.j,o.r,o.id,o.lv||0);if(w.ok){if(s>1)o.sz=s;else delete o.sz;n++;}else ng++;}changed();}
    if(pending&&pending.kind==='item'&&ITEMS[pending.t].wsz){const [fw,fd]=fp({t:pending.t,r:pending.r,sz:s});pending.i=clamp(pending.i,0,Math.max(0,L-fw));pending.j=clamp(pending.j,0,Math.max(0,W-fd));}
    buildPalette();toast(sel.length?`選んだ物${n}個を「${WSZN[s]}」にしました`+(ng?`（${ng}個は場所が足りず変えられません）`:''):`これから置く武装・クレーンを「${WSZN[s]}」にします`);});
  {const setLeg=(fn,msg)=>{pushHist();const g=legCfg();CFG.legs=Object.assign({on:legMode()},g);fn(CFG.legs);changed(true);buildPalette();if(msg)toast(msg);};
    pal.querySelectorAll('[data-gear]').forEach(b=>b.onclick=()=>{const gr=b.dataset.gear,cur=legMode()?'leg':tireMode()?'tire':'track';if(gr===cur)return;
      setLeg(g=>{g.on=gr==='leg';CFG.tires=Object.assign({},tireCfg(),{on:gr==='tire'});},gr==='leg'?'足回りを脚にしました。走ると脚で歩きます（見た目だけの違いで、性能は履帯と同じです）':gr==='tire'?'足回りを大型タイヤにしました。「タイヤを置く」で1本ずつ置けます（見た目だけの違いで、性能は履帯と同じです）':'足回りを履帯に戻しました');});
    const setTire=(fn,msg)=>{pushHist();CFG.tires=Object.assign({on:true},tireCfg());fn(CFG.tires);changed(true);buildPalette();if(msg)toast(msg);};
    pal.querySelectorAll('[data-tiret]').forEach(b=>b.onclick=()=>setTire(g=>{g.t=b.dataset.tiret;(g.P||[]).forEach(p=>{delete p.t;});}/* 前後で別にした種類も、そろえる */,`タイヤを「${TIRET[b.dataset.tiret].n}」にしました`));
    pal.querySelectorAll('[data-tired]').forEach(b=>b.onclick=()=>{TIRESEL.d=+b.dataset.tired;buildPalette();toast(`大きさ${TIRESEL.d+1}（直径${tireSelD()}m）：これから置くタイヤと「大きさを合わせる」に使います`);});
    pal.querySelectorAll('[data-tirew]').forEach(b=>b.onclick=()=>{TIRESEL.w=+b.dataset.tirew;buildPalette();toast(`幅「${TIREWL[TIRESEL.w]}」（${tireSelW()}m）：これから置くタイヤと「大きさを合わせる」に使います`);});
    pal.querySelectorAll('[data-tiresym]').forEach(b=>b.onclick=()=>{TIRESYM=b.dataset.tiresym==='1';buildPalette();toast(TIRESYM?'タイヤを左右対称に置き・外しします':'タイヤを1本ずつ置き・外しします');});
    pal.querySelectorAll('[data-tirestd]').forEach(b=>b.onclick=()=>setTire(g=>g.P=null,'タイヤを標準の配置に戻しました'));
    pal.querySelectorAll('[data-legt]').forEach(b=>b.onclick=()=>setLeg(g=>g.t=b.dataset.legt,`脚の形を「${LEGT[b.dataset.legt].n}」にしました`));
    pal.querySelectorAll('[data-legsz]').forEach(b=>b.onclick=()=>setLeg(g=>g.sz=+b.dataset.legsz,`脚の大きさを ${+b.dataset.legsz+1} にしました`));
    pal.querySelectorAll('[data-legangv]').forEach(b=>b.onclick=()=>{LEGANG=+b.dataset.legangv;if(tool!=='legAng')pickTool('legAng');buildPalette();toast(`付け根をタップすると、向きを「${legAngName(LEGANG)}」にします`);});
    pal.querySelectorAll('[data-legtiltv]').forEach(b=>b.onclick=()=>{LEGTILT=+b.dataset.legtiltv;if(tool!=='legTilt')pickTool('legTilt');buildPalette();toast(`付け根をタップすると、傾きを「${legTiltName(LEGTILT)}」にします`);});
    pal.querySelectorAll('[data-legtiltall]').forEach(b=>b.onclick=()=>setLeg(()=>{const c=legCfg();const P=(c.P||legStdCells()).map(p=>Object.assign({},p,{t:LEGTILT}));CFG.legs=Object.assign({on:true},c,{P});},`全部の脚の付け根の傾きを「${legTiltName(LEGTILT)}」にしました`));
    pal.querySelectorAll('[data-legpose]').forEach(b=>b.onclick=()=>setLeg(()=>legPose(+b.dataset.legpose),+b.dataset.legpose?'カニ・クモの姿勢にしました（前の脚ほど斜め前、後ろの脚ほど斜め後ろ）':'脚を全部まっすぐ横に向けました'));
    pal.querySelectorAll('[data-legsym]').forEach(b=>b.onclick=()=>{LEGSYM=b.dataset.legsym==='1';buildPalette();toast(LEGSYM?'脚を左右対称に置き・消しします':'脚を1本ずつ置き・消しします');});
    pal.querySelectorAll('[data-legstd]').forEach(b=>b.onclick=()=>setLeg(g=>g.P=null,'脚を標準の配置に戻しました（本数で並べます）'));
    pal.querySelectorAll('[data-legat]').forEach(b=>b.onclick=()=>setLeg(g=>{if(g.P)g.P=legConvert(g.P,b.dataset.legat);g.at=b.dataset.legat;},b.dataset.legat==='under'?'脚を車体の下に付けました（車体が少し高くなります）':'脚を車体の横に付けました'));
    pal.querySelectorAll('[data-legn]').forEach(b=>b.onclick=()=>setLeg(g=>{g.n=+b.dataset.legn;g.P=null;},`脚を ${b.dataset.legn}本にしました`));
    pal.querySelectorAll('[data-legl]').forEach(b=>b.onclick=()=>{const [i,k]=b.dataset.legl.split(':').map(Number);setLeg(g=>{g.L=g.L.slice();g.L[i]=k;},`${['太もも','すね','足先'][i]}を「${LEGLENL[k]}」にしました`);});}
  pal.querySelectorAll('[data-trk]').forEach(b=>b.onclick=()=>{if((CFG.trk||'std')===b.dataset.trk)return;pushHist();CFG.trk=b.dataset.trk;changed(true);buildPalette();toast(`履帯を「${TRK[CFG.trk].n}」の形にしました（見た目だけの違いです）`);});
  pal.querySelectorAll('[data-nose]').forEach(b=>b.onclick=()=>{pushHist();offClear('N');CFG.nose=b.dataset.nose;CFG.nb=1;const bgx=bgOn()?bgSwap('N'):bmSwapBk();changed(true);buildPalette();toast(`バンパーを「${NOSES[CFG.nose]}」にしました${bgx?`。重なる部品${bgx}個を外しました（「戻す」で戻せます）`:''}`);});
  pal.querySelectorAll('[data-cabf]').forEach(b=>b.onclick=()=>{CABFSEL=b.dataset.cabf;pickTool('cabfSet');buildPalette();toast(`「${CABFS[CABFSEL]}」を選びました。付けたい操縦室をタップしてください（操縦室ごとに別の形にできます）`);});
  pal.querySelectorAll('[data-cabfall]').forEach(b=>b.onclick=()=>{const cs=items.filter(o=>ITEMS[o.t]&&ITEMS[o.t].cockpit);pushHist();CFG.cabf=CABFSEL;cs.forEach(o=>delete o.cf);changed(true);buildPalette();toast(`すべての操縦室（${cs.length}室）の正面を「${CABFS[CABFSEL]}」にしました`);});
  pal.querySelectorAll('[data-rear]').forEach(b=>b.onclick=()=>{pushHist();CFG.rear=b.dataset.rear;const bgx=bgOn()?bgSwap('R'):0;if(!accOn('grille')){CFG.acc=Object.assign({},CFG.acc);CFG.acc.grille=true;}changed(true);buildPalette();toast(`後部を「${REARS[CFG.rear]}」にしました${bgx?`。重なる後ろの部品${bgx}個を外しました（「戻す」で戻せます）`:''}`);});
  {const e=document.getElementById('bDW2');if(e)e.onclick=()=>{doorW=doorW%3+1;buildPalette();toast(`降車ハッチの幅を ${doorW}マスにしました`);};}
  pal.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{pushHist();const k=b.dataset.acc;offClear({boxes:'X',pipes:'P',marker:'M',lights:'L',ant:'A'}[k]);if(k==='glacis')CFG.glacis=CFG.glacis!==true;else if(k==='marker')CFG.marker=CFG.marker===false;else{CFG.acc=Object.assign({},CFG.acc);CFG.acc[k]=!accOn(k);}
    syncCfgUI();changed(true);buildPalette();const n=ACCS.find(x=>x[0]===k)[1];const on=k==='glacis'?CFG.glacis===true:k==='marker'?CFG.marker!==false:accOn(k);toast(`「${n}」を${on?'付けました':'外しました'}`);});
  const rb=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{pushHist();f();syncCfgUI();changed(true);buildPalette();};};
  {const e=document.getElementById('bWpAll');if(e)e.onclick=()=>{wpAll=!wpAll;buildPalette();toast(wpAll?'見本を、全部の外壁にまとめて付けます':'見本を、タップした一面に付けます');};}
  {const e=document.getElementById('bWpDel');if(e)e.onclick=()=>{const E=EDGET[tool];if(!E||!E.wpreset||WPRESETS[E.wpreset]){toast('消したい自作の見本を先に選んでください');return;}const q=+E.wpreset.slice(1),u=WPUSER[q];if(!u||!confirm(`「${u.n}」を消しますか？`))return;WPUSER.splice(q,1);wpSave();wpReg();tool='select';buildPalette();toast(`「${u.n}」を消しました`);};}
  {const e=document.getElementById('bAccTier');if(e)e.onclick=()=>{accTier=(accTier+1)%3;buildPalette();toast(`付属品の見た目：${FTIERN[accTier]}`);};}
  {const e=document.getElementById('bWsBand');if(e)e.onclick=()=>{const o=['all',0,1,2];wsBand=o[(o.indexOf(wsBand)+1)%4];buildPalette();toast(`「${WSBANDN[wsBand]}」に付けます`);};}
  {const e=document.getElementById('bWsLv');if(e)e.onclick=()=>{wsLevel=(wsLevel+1)%WSLV.length;buildPalette();toast(`出っぱりを ${WSLV[wsLevel]}マスにしました。外壁をなぞると変わります`);};}
  {const e=document.getElementById('bWsSm');if(e)e.onclick=()=>{wsSmooth=wsSmooth?0:1;buildPalette();toast(wsSmooth?'なめらか：オン。なぞった外壁は、隣とならした曲面になります（平らな段だけ）':'なめらか：オフ');};}
  rb('bRailOn',()=>{const ks=Object.keys(RAILSTYLES);if(!CFG.railOn){CFG.railOn=true;CFG.railSt=ks[0];}else{const n=ks.indexOf(CFG.railSt)+1;if(n>=ks.length)CFG.railOn=false;else CFG.railSt=ks[n];}});
  pal.querySelectorAll('[data-pcol]').forEach(b=>b.onclick=()=>{paintCols[paintSlot]=b.dataset.pcol;paintSlot=(paintSlot+1)%3;pickTool('sPaint');buildPalette();});
  pal.querySelectorAll('[data-pslot]').forEach(b=>b.onclick=()=>{paintSlot=+b.dataset.pslot;buildPalette();});
  pal.querySelectorAll('[data-psch]').forEach(b=>b.onclick=()=>{const sc=SCHEMES[+b.dataset.psch];paintCols=[sc[1],sc[2],sc[3]];pickTool('sPaint');buildPalette();toast(`配色「${sc[0]}」にしました。模様を選んで、外壁をなぞるか「全体に塗る」で塗れます`);});
  const paintLevels=(lvs,all)=>{pushHist();let n=0,m=0;const sk={col:paintCols[0],cols:paintCols.slice(),pat:paintPat};
    for(const k of lvs)for(let j=-1;j<=W;j++)for(let i=-1;i<=L;i++)for(const d of[0,1]){const key=i+','+j+','+d;if(skinWhy(k,i,j,d))continue;const c=ptWallSet(Object.assign({},SKIN[k].get(key)||{},sk,{cols:sk.cols.slice()}));SKIN[k].set(key,c);n++;}
    for(const k of lvs){const gs=new Set();AFG[k].forEach((g,q)=>{if(AFD[k][q])gs.add(g);});gs.forEach(g=>{AFP.set(k+':'+g,Object.assign({col:sk.col,cols:sk.cols.slice(),pat:sk.pat},ptExtra(AFP.get(k+':'+g))));m++;});}
    if(all){CFG.col=paintCols[0];CFG.paint={col:sk.col,cols:sk.cols.slice(),pat:sk.pat};CFG.lvPaint={};}else{CFG.lvPaint=Object.assign({},CFG.lvPaint);for(const k of lvs)CFG.lvPaint[k]={col:sk.col,cols:sk.cols.slice(),pat:sk.pat};}
    syncCfgUI();changed(true);toast(`${all?'車体全体':LVNAME(lvs[0])}を「${PATTERNS[paintPat]}」で塗りました（外壁・車台 ${n}面、装甲床 ${m}塊。外壁の装甲も一緒に塗られます）`);};
  {const e=document.getElementById('bPaintAll');if(e)e.onclick=()=>paintLevels([...Array(NLV).keys()],true);}
  {const e=document.getElementById('bPaintLv');if(e)e.onclick=()=>paintLevels([curLv],false);}
  pal.querySelectorAll('[data-ppat]').forEach(b=>b.onclick=()=>{paintPat=b.dataset.ppat;pickTool('sPaint');buildPalette();});
  {const ci=document.getElementById('pColIn');if(ci)ci.onchange=()=>{paintCols[paintSlot]=ci.value;pickTool('sPaint');buildPalette();};}
  rb('bRailH',()=>{const hs=[0.6,0.8,1.0,1.3,1.6];CFG.railH=hs[(hs.findIndex(v=>v>CFG.railH+0.01)+hs.length)%hs.length];CFG.railOn=true;});
  const sa=document.getElementById('bSlopeA');if(sa)sa.onclick=()=>{const n=(SLOPEDEPS.findIndex(x=>x[0]===slopeDep)+1)%SLOPEDEPS.length;slopeDep=SLOPEDEPS[n][0];buildPalette();toast(`1マスの傾斜装甲の角度を「${SLOPEDEPS[n][1]}」にしました（これから付ける装甲に使われます）`);};
  const lv3=['低','中','高'],th3=['薄','中','厚'];
  {const e=document.getElementById('bArmW');if(e)e.onclick=()=>{armWl=(armWl+1)%ARMWIN.length;buildPalette();toast(`装甲の窓を「${ARMWIN[armWl]}」にしました（センサー・予備履帯・ケース・格子には付きません）。付けてある装甲は「置き換え」で変えられます`);};}
  {const e=document.getElementById('bArmH');if(e)e.onclick=()=>{armHl=(armHl+1)%3;buildPalette();toast(`装甲の高さを「${lv3[armHl]}」にしました（これから付ける装甲に使われます）`);};}
  {const e=document.getElementById('bArmT');if(e)e.onclick=()=>{armTl=(armTl+1)%3;buildPalette();toast(`装甲の厚さを「${th3[armTl]}」にしました（これから付ける装甲に使われます）`);};}
  {const e=document.getElementById('bExtBox');if(e)e.onclick=()=>{extBoxMode=!extBoxMode;buildPalette();toast(extBoxMode?'画面をドラッグして四角で囲むと、中の外壁・縁にまとめて付けます':'外壁や縁をなぞって付けます');};}
  pal.querySelectorAll('[data-horohm]').forEach(b=>b.onclick=()=>{const d=b.dataset.horohm;HOROSEL.hm=d==='min'?HOROMIN:clamp(Math.round((HOROSEL.hm+(+d))*10)/10,HOROMIN,HOROMAX);buildPalette();toast(`これから張る幌の高さを${HOROSEL.hm}mにします（張った幌は「張った幌を合わせる」で囲むと変わります）`);});
  pal.querySelectorAll('[data-horoc]').forEach(b=>b.onclick=()=>{HOROSEL.c=b.dataset.horoc||null;pickTool('horoPaint');buildPalette();toast(`幌の色「${b.textContent}」：塗りたい幌をドラッグで囲みます`);});
  pal.querySelectorAll('[data-horot]').forEach(b=>b.onclick=()=>{HOROSEL.t=+b.dataset.horot;buildPalette();toast(`これから張る幌の見た目を「${HOROT[HOROSEL.t]}」にします`);});
  pal.querySelectorAll('[data-cutall]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}const hull=b.dataset.cutall==='hullCorn',s0=snapshot();if(cutEdit(hull?0:curLv,0,L-1,0,W-1,hull)){history.push(s0);if(history.length>60)history.shift();redoStack=[];changed(true);}buildPalette();});
  pal.querySelectorAll('[data-cutt]').forEach(b=>b.onclick=()=>{CUTSEL=+b.dataset.cutt;const ht=palTab[editMode]==='形';pickTool(ht?'hullCorn':'roomCut');buildPalette();toast(CUTSEL?`角を「${CUTN[CUTSEL]}」に切ります：${ht?'車台':'部屋'}の角をドラッグで囲んでください（「全部の角」ならまとめて切れます）`:`切った角を元に戻します：${ht?'車台':'部屋'}の角のマスを囲んでください`);});
  pal.querySelectorAll('[data-rfx]').forEach(b=>b.onclick=()=>{const k=b.dataset.rfx;RFXSEL=RFXSEL.includes(k)?RFXSEL.filter(x=>x!==k):RFXSEL.concat(k);if(tool!=='roofSh'&&tool!=='roofFit')pickTool('roofFit');buildPalette();toast(`屋根の付属品：${RFXSEL.length?RFXSEL.map(k=>RFX[k]).join('・'):'なし'}。「屋根を合わせる」で張った屋根を囲むと付け直します`);});
  pal.querySelectorAll('[data-rfs],[data-rft],[data-rfd]').forEach(b=>b.onclick=()=>{if(b.dataset.rfs!=null){RFSEL=+b.dataset.rfs;if(RFDSEL>(RFSEL===1?3:1))RFDSEL=0;}if(b.dataset.rft!=null)RFTSEL=+b.dataset.rft;if(b.dataset.rfd!=null)RFDSEL=+b.dataset.rfd;if(tool!=='roofSh'&&tool!=='roofFit')pickTool('roofSh');buildPalette();toast(RFSEL?`屋根「${RFN[RFSEL]}・${RFTN[RFTSEL]}・${(RFSEL===1?RFDN:RFDN2)[RFDSEL]}」：部屋の階を選んで、部屋を囲んでください`:'屋根を平らに戻します：部屋を囲んでください');});
  pal.querySelectorAll('[data-rh]').forEach(b=>b.onclick=()=>{RHSEL=+b.dataset.rh;if(tool!=='roomHt'&&tool!=='paintRoom')pickTool('paintRoom');buildPalette();toast(tool==='roomHt'?`部屋の高さ「${RHN[RHSEL]}」：部屋をドラッグして囲むと、その高さになります`:`「部屋」で囲むと、${RHN[RHSEL]}の部屋ができます`);});
  pal.querySelectorAll('[data-afs]').forEach(b=>b.onclick=()=>{afShape=+b.dataset.afs;if(!PAINT[tool]||!PAINT[tool].afloor||!PAINT[tool].v)pickTool('afShape');buildPalette();toast(`形「${AFSHAPES[afShape]}」：これから敷く装甲床と「形を変える」で囲んだ所に使われます`);});
  {const e=document.getElementById('bAFN');if(e)e.onclick=()=>{afTeeth=(afTeeth+1)%AFTEETH.length;buildPalette();toast(`ギザギザの歯を「${AFTEETH[afTeeth]}」にしました（ギザギザの形で敷く・置き換えるときに使われます）`);};}
  {const e=document.getElementById('bAFR');if(e)e.onclick=()=>{afRise=(afRise+1)%3;buildPalette();toast(`装甲床の高さを「${['低','中','高'][afRise]}（いちばん高い所が床から${AFLV[afRise]}m）」にしました。天井より高くはなりません`);};}
  {const e=document.getElementById('bAFT');if(e)e.onclick=()=>{afThick=(afThick+1)%3;buildPalette();toast(`装甲床の厚さを「${['薄','中','厚'][afThick]}」にしました（これから敷く装甲床に使われます）`);};}
  const rz=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{const r=f();if(!r)return;const [nL,nW,di,dj]=r;if(nL<2||nL>40||nW<1||nW>16){toast(nL<2||nW<1?'これ以上は小さくできません':'これ以上は大きくできません');return;}
      pushHist();const lost=resizeHull(nL,nW,di,dj);changed(true);buildPalette();toast(`全長${L}×幅${W}マスにしました`+(lost?`（はみ出した家具 ${lost}個を撤去）`:''));};};
  rz('hzFp',()=>[L+1,W,FRONT>0?0:1,0]);rz('hzFm',()=>[L-1,W,FRONT>0?0:-1,0]);rz('hzBp',()=>[L+1,W,FRONT>0?1:0,0]);rz('hzBm',()=>[L-1,W,FRONT>0?-1:0,0]);rz('hzWp',()=>[L,W+2,0,1]);rz('hzWm',()=>[L,W-2,0,-1]);rz('hzW1p',()=>[L,W+1,0,0]);rz('hzW1m',()=>[L,W-1,0,0]);
  pal.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{pushHist();setSize(b.dataset.preset,false);svReset();preset();changed(true);buildPalette();toast(`見本「${SIZES[b.dataset.preset].name}」を読み込みました（「戻す」で元に戻せます）`);});
  const dw=document.getElementById('bDW');if(dw)dw.onclick=()=>{doorW=doorW%3+1;buildPalette();toast(`扉の幅を ${doorW}マスにしました`);};
  document.getElementById('bUndo').onclick=undo;document.getElementById('bRedo').onclick=redo;
  document.getElementById('bCol').onclick=()=>{pal.classList.toggle('collapsed');buildPalette();};
  updPal();
}
const EDGE_TABS=['壁・扉'];
function edgeBtns(tab){let h='';
  if(tab==='壁・扉')h+=`<button class="it" id="bDW"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${'▮'.repeat(doorW)}</div>扉の幅<small>${doorW}マス（切替）</small></button>`;
  h+=Object.entries(EDGET).filter(([k,E])=>E.tabs.includes(tab)).map(([k,E])=>{const tk=E.t==='door'?k+'@'+doorW:k;const er=(E.layer==='arm'||E.layer==='att')?!E.st:!E.t;if(!er&&!THUMB[tk])THUMB[tk]=edgeThumb(k);
    const sub=E.t==='door'?(doorW>1?`扉・${doorW}マス`:'扉'):E.t==='wall'?'境に置く':E.t==='window'?'壁に置く':E.layer==='arm'?(er?'外壁':'外壁・車台'):'境';
    return`<button class="it" data-tool="${k}">${!er?`<img src="${THUMB[tk]}">`:'<div class="sw" style="background:#c44"></div>'}${E.name}<small>${sub}</small></button>`;}).join('');
  return h;}
// 角を切る・丸める・元に戻す：車台（hullCorn）と部屋（roomCut）で同じ並び。囲んで選ぶか、「全部の角」でまとめて（作者の指示 2026-12-20）
const CUTBTNS=tl=>[1,2,0].map(q=>`<button class="it${tool===tl&&CUTSEL===q?' on':''}" data-tool="${tl}" data-cutt="${q}"><svg width="26" height="20" viewBox="0 0 26 20"><path d="${['M3 3H23V17H3Z','M9 3H23V17H3V9Z','M11 3H23V17H3V11A8 8 0 0 1 11 3Z'][q]}" fill="#8a8a70" stroke="#333"/></svg>${['角を元に戻す','角を斜めに切る','角を丸める'][q]}<small>角を囲む</small></button>`).join('')
  +`<button class="it" data-keep="1" data-cutall="${tl}"><svg width="26" height="20" viewBox="0 0 26 20"><path d="${['M3 3H23V17H3Z','M8 3H18L23 8V12L18 17H8L3 12V8Z','M8 3H18A5 5 0 0 1 23 8V12A5 5 0 0 1 18 17H8A5 5 0 0 1 3 12V8A5 5 0 0 1 8 3Z'][CUTSEL]}" fill="#8a8a70" stroke="#ffd25a"/></svg>全部の角<small>${['元に戻す','斜めに切る','丸める'][CUTSEL]}</small></button>`;
const RFIC=q=>`<svg width="30" height="20" viewBox="0 0 30 20"><rect x="5" y="12" width="20" height="7" fill="#8a8a70" stroke="#333"/><path d="${['M3 12H27','M3 12L27 4','M3 12L15 3L27 12','M3 12A12 9 0 0 1 27 12','M3 12L10 5H20L27 12'][q]}" fill="${q?'#a08a60':'none'}" stroke="#333" stroke-width="1.5"/></svg>`;
const SEP=t=>`<div style="flex:none;writing-mode:vertical-rl;font-size:12px;color:var(--ac);padding:2px 1px;border-left:1px solid rgba(255,255,255,.15);margin-left:3px">${t}</div>`;
function edgeBtn(k){const E=EDGET[k];if(E.retune)return`<button class="it" data-tool="${k}"><div class="sw" style="background:#8a8a70;font-size:13px;line-height:14px;text-align:center">⟲</div>置き換え<small>高さ厚さ角度窓</small></button>`;const er=E.layer==='att'?(!E.st&&!E.recolor):E.layer==='arm'?!E.st:E.layer==='skin'?E.reset:E.layer==='rail'?(E.reset||E.st==='none'):(!E.t||E.dhErase);
  if(E.warm!=null||E.waErase){let ic;if(E.waErase)ic='<div class="sw" style="background:#c44"></div>';else{if(!THUMB[k])THUMB[k]=edgeThumb(k);ic=`<img src="${THUMB[k]}">`;}return`<button class="it" data-tool="${k}">${ic}${E.name}<small>${E.waErase?WSBANDN[wsBand]:WARM[E.warm].cat==='part'?'外壁のパーツ':WARM[E.warm].cat==='hatch'?'見た目だけ':WARM[E.warm].cat==='lift'?(WARM[E.warm].climb?'上り下りできる':'見た目だけ'):WARM[E.warm].cat==='rack'?'積載+0.5t':WARM[E.warm].cat==='acc'?(WARM[E.warm].tiers?'見た目3段階':'見た目だけ'):'区切りに3つまで'}</small></button>`;}
  if(E.wpreset||E.wpsave){const P=WPRESETS[E.wpreset];return`<button class="it" data-tool="${k}"><div style="font-size:20px;line-height:22px;margin-bottom:1px">${E.wpsave?'💾':P?P.ic:'★'}</div>${E.name}<small>${E.wpsave?'タップした外壁を保存':P?'見本':'自作の見本'}</small></button>`;}
  if(E.wshape!=null||E.wErase){const ic=E.wErase?'<div class="sw" style="background:#c44"></div>':`<div style="font-size:20px;line-height:22px;margin-bottom:1px">${E.wlvOnly?'↔':WSICON[E.wshape]}</div>`;return`<button class="it" data-tool="${k}">${ic}${E.name}<small>${E.wErase?WSBANDN[wsBand]:E.wlvOnly?'形はそのまま':'外壁の形'}</small></button>`;}
  let ic;if(E.paint)ic=`<div class="sw" style="${patCss(paintPat,paintCols)}"></div>`;else if(er)ic=`<div class="sw" style="background:${E.st==='none'?'transparent;border:2px dashed #c88':'#c44'}"></div>`;else{if(!THUMB[k])THUMB[k]=edgeThumb(k);ic=`<img src="${THUMB[k]}">`;}
  const sub=E.layer==='att'?(E.recolor?'いまの色に':E.st?'付く高さ:'+ATTBANDS[ATTS[E.st].band]:'その辺の全部'):E.layer==='arm'?(isSlope(E.st)?'1マス傾斜':'外壁・縁'):E.layer==='skin'?(E.paint?(PATTERNS[paintPat]||''):'外壁・車台'):E.layer==='rail'?'甲板の縁':(E.dh||E.dhErase)?'1階の車体端':'外壁';
  return`<button class="it" data-tool="${k}">${ic}${E.name}<small>${sub}</small></button>`;}
const patCss=(p,c)=>{c=c||paintCols;const [a,b,d]=c;const M={
  solid:`background:${a}`,twotone:`background:linear-gradient(${a} 55%,${d} 55% 62%,${b} 62%)`,rv:`background:linear-gradient(${a} 30%,${d} 30% 42%,${a} 42% 66%,${b} 66%)`,
  belt:`background:linear-gradient(${a} 38%,${d} 38% 44%,${b} 44% 64%,${d} 64% 70%,${a} 70%)`,front:`background:linear-gradient(100deg,${a} 55%,${d} 55% 62%,${b} 62%)`,
  speed:`background:linear-gradient(115deg,${a} 40%,${b} 40% 52%,${d} 52% 58%,${b} 58% 68%,${a} 68%)`,level:`background:linear-gradient(${b} 45%,${d} 45% 52%,${a} 52%)`,
  woodland:`background:radial-gradient(circle at 25% 35%,${b} 0 22%,transparent 23%),radial-gradient(ellipse at 70% 65%,${d} 0 24%,transparent 25%),radial-gradient(circle at 80% 20%,${b} 0 14%,transparent 15%),${a}`,
  desert:`background:radial-gradient(ellipse 70% 40% at 40% 50%,${b} 0 60%,transparent 61%),radial-gradient(circle at 85% 80%,${d} 0 12%,transparent 13%),${a}`,
  digital:`background:conic-gradient(${b} 0 25%,${a} 0 50%,${d} 0 75%,${a} 0) 0 0/8px 8px`,
  splinter:`background:linear-gradient(35deg,${a} 30%,${b} 30% 55%,${a} 55% 70%,${d} 70% 82%,${a} 82%)`,
  tiger:`background:repeating-linear-gradient(65deg,${a} 0 5px,${b} 5px 7px,${a} 7px 11px,${d} 11px 12px)`,
  hazard:`background:linear-gradient(${a} 62%,transparent 62%),repeating-linear-gradient(45deg,${d} 0 4px,${b} 4px 8px)`,
  rust:`background:linear-gradient(90deg,transparent 30%,${b} 30% 36%,transparent 36% 70%,${d} 70% 74%,transparent 74%),${a}`};return M[p]||M.solid;};
// 屋外タブ：外観（装甲・窓・柵）と屋外の装備
// 装甲床：厚さの切替と、デザインごとの道具（立体アイコン）
function afThumb(st){const k='af_'+st;if(THUMB[k])return THUMB[k];const parts=[];parts.push(boxPart(-0.5,-0.05,-0.5,0.5,0,0.5,'#6f6a5e'));
  const sv=[L,W];afloorPart(parts,0,Math.floor(L/2),Math.floor(W/2),0,AFKEYS.indexOf(st)+1,afThick);return THUMB[k]=thumbFromParts(parts,(Math.floor(L/2)-L/2)+0.5,0.1,(Math.floor(W/2)-W/2)+0.5);}
function horoThumb(sh){const k='horo_'+sh;if(THUMB[k])return THUMB[k];const parts=[];horoBuild({k:0,i0:0,j0:0,i1:2,j1:1,s:sh,h:1,t:1},parts);return THUMB[k]=thumbFromParts(parts,0,0,0);}
function AFTAB(){let h='';
  const ic=["M3 14 H31 V18 H3Z","M3 18 L17 4 L31 18Z","M3 18 L11 6 H23 L31 18Z","M3 18 V14 L31 4 V18Z","M3 18 V4 L31 14 V18Z","M3 18 V14 L10 6 V14 L17 6 V14 L24 6 V14 L31 6 V18Z","M3 18 V6 L10 14 V6 L17 14 V6 L24 14 V6 L31 14 V18Z"];
  h+=AFSHAPES.map((n,q)=>`<button class="it" data-afs="${q}" style="${afShape===q?'outline:2px solid var(--ac)':''}"><svg width="34" height="20" viewBox="0 0 34 20"><path d="${ic[q]}" fill="${CFG.col}" stroke="#222"/></svg>${n}<small>形</small></button>`).join('');
  {const tp=[[0,14],[1,7],[2,5],[3,3.5]][afTeeth];let d='M2 18 ';for(let x=2;x<32;x+=tp[1]){d+=`L${Math.min(32,x+tp[1])} 6 L${Math.min(32,x+tp[1])} 18 `;}
   h+=`<button class="it" id="bAFN"><svg width="34" height="20" viewBox="0 0 34 20"><path d="${d}Z" fill="#8a8a70" stroke="#333"/></svg>歯の細かさ<small>${AFTEETH[afTeeth]}</small></button>`;}
  h+=`<button class="it" id="bAFR"><svg width="30" height="20" viewBox="0 0 30 20"><path d="M3 18 L15 ${18-[5,10,16][afRise]} L27 18Z" fill="#8a8a70" stroke="#333"/></svg>形の高さ<small>${['低','中','高'][afRise]} ${AFLV[afRise]}m（切替）</small></button>`;
  h+=`<button class="it" data-tool="afShape"><div class="sw" style="background:#8a8a70;font-size:13px;line-height:14px;text-align:center">⟲</div>置き換え<small>形・高さ・歯</small></button>`;
  for(const st of AFKEYS)h+=`<button class="it" data-tool="afloor_${st}"><img src="${afThumb(st)}">${AFSTYLES[st]}<small>歩けない</small></button>`;
  h+=`<button class="it" data-tool="afloorErase"><div class="sw" style="background:#c44"></div>装甲床の撤去<small>範囲</small></button>`;
  // 幌（作者の希望 2026-12-16）。形はタブに、高さと見た目は「⚙ 調整」の小窓に
  h+=SEP('幌');for(const s of HOROK)h+=`<button class="it" data-tool="horo_${s}"><img src="${horoThumb(s)}">${HOROS[s]}<small>床がなくても張れる</small></button>`;
  h+=`<button class="it" data-tool="horoDel"><div class="sw" style="background:#c44"></div>幌の撤去<small>範囲</small></button>`;
  h+=`<button class="it" data-tool="horoFit"><div style="font-size:15px;line-height:18px;margin-bottom:2px">⟲</div>張った幌を合わせる<small>今の高さ・見た目に</small></button>`;
  h+=SEP('幌の高さ')+[[-1,'⇊','1m'],[-0.1,'↓','0.1m']].map(([d,i,n])=>`<button class="it" data-horohm="${d}"><div style="font-size:15px;line-height:18px">${i}</div>下げる<small>${n}</small></button>`).join('')
    +`<button class="it" data-keep2 style="min-width:58px;pointer-events:none"><b style="font-size:15px">${HOROSEL.hm}m</b><small>${HOROSEL.hm<=HOROMIN?'床のすぐ上':'床から'}</small></button>`
    +[[0.1,'↑','0.1m'],[1,'⇈','1m']].map(([d,i,n])=>`<button class="it" data-horohm="${d}"><div style="font-size:15px;line-height:18px">${i}</div>上げる<small>${n}</small></button>`).join('')
    +`<button class="it" data-horohm="min">いちばん低く<small>${HOROMIN}m</small></button>`;
  h+=SEP('幌の見た目')+HOROT.map((n,q)=>`<button class="it" data-horot="${q}" style="${HOROSEL.t===q?'outline:2px solid var(--ac)':''}">${n}<small>見た目 ${q+1}</small></button>`).join('');
  return h;}
const boxBtn=()=>`<button class="it${extBoxMode?' on':''}" id="bExtBox"><div style="font-size:16px;line-height:18px;margin-bottom:2px">${extBoxMode?'⬚':'〰'}</div>${extBoxMode?'四角で囲む':'なぞる'}<small>付け方（切替）</small></button>`;
const EXTTABS={
  '装甲':()=>{let h=boxBtn();for(const k of Object.keys(EDGET))if(EDGET[k].layer==='arm'&&!EDGET[k].retune&&!ARM_MOVED.has(EDGET[k].st))h+=edgeBtn(k);
    h+=`<button class="it" id="bArmH"><svg width="30" height="20" viewBox="0 0 30 20"><rect x="4" y="${18-[7,12,16][armHl]}" width="8" height="${[7,12,16][armHl]}" fill="#b8b090" stroke="#333"/><rect x="16" y="2" width="10" height="16" fill="none" stroke="#777"/></svg>装甲の高さ<small>${['低','中','高'][armHl]}（切替）</small></button>
      <button class="it" id="bArmT"><svg width="30" height="20" viewBox="0 0 30 20"><rect x="4" y="2" width="${[3,6,10][armTl]}" height="16" fill="#b8b090" stroke="#333"/></svg>装甲の厚さ<small>${['薄','中','厚'][armTl]}（切替）</small></button>`;
    h+=SEP('側面の砲の大きさ')+[1,2,3].map(z=>`<button class="it${SPSZ===z?' on':''}" data-spsz="${z}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${['▫','◻','⬜'][z-1]}</div>${WSZN[z]}<small>${['ふつう','大きく張り出す','もっと大きい'][z-1]}</small></button>`).join('');
    const sd=SLOPEDEPS.find(x=>x[0]===slopeDep)||SLOPEDEPS[2];h+=`<button class="it" id="bSlopeA"><svg width="34" height="20" viewBox="0 0 34 20"><path d="M4 2 L4 18 L${4+28*sd[0]} 18 Z" fill="#b8b090" stroke="#333"/></svg>傾斜の角度<small>${sd[1]}（切替）</small></button>`;
    h+='<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">窓のある壁に装甲を付けると、装甲にも同じ種類の窓が同じ位置に開きます。荷物棚・予備履帯・はしごは「ケースの棚」「付属品」「昇降部」タブに移りました</div>';
    return h+edgeBtn('aRetune');},
  '窓':()=>{let h=boxBtn();for(const k of Object.keys(EDGET))if(EDGET[k].t==='window'||EDGET[k].winOnly)h+=edgeBtn(k);return h;},
  '塗装':()=>{let h=boxBtn()+edgeBtn('sPaint');
    h+=['主色','副色','差し色'].map((n,q)=>`<button class="it" data-pslot="${q}" style="min-width:46px${paintSlot===q?';outline:2px solid var(--ac)':''}"><div class="sw" style="background:${paintCols[q]};width:26px;height:18px"></div>${n}<small>${paintSlot===q?'選択中':'タップ'}</small></button>`).join('');
    h+=BODYCOLS.map(([c,n])=>`<button class="it" data-pcol="${c}" style="min-width:40px"><div class="sw" style="background:${c}"></div>${n}</button>`).join('');
    h+=`<label class="it" style="min-width:46px"><input type="color" id="pColIn" value="${paintCols[paintSlot]}" style="width:30px;height:20px;border:0;padding:0;background:none">ほか</label>`;
    h+=SEP('配色')+SCHEMES.map(([n,a,b,c],q)=>`<button class="it" data-psch="${q}" style="min-width:58px"><div class="sw" style="width:36px;background:linear-gradient(90deg,${a} 0 50%,${b} 50% 80%,${c} 80%)"></div>${n}</button>`).join('');
    h+=SEP('模様')+Object.entries(PATTERNS).map(([p,n])=>`<button class="it" data-ppat="${p}" style="min-width:62px${paintPat===p?';outline:2px solid var(--ac)':''}"><div class="sw" style="width:38px;${patCss(p)}"></div>${n}</button>`).join('');
    h+=`<button class="it" id="bPaintAll"><div class="sw" style="${patCss(paintPat)}"></div>全体に塗る<small>全部の階・装甲も</small></button>`;
    h+=`<button class="it" id="bPaintLv"><div class="sw" style="${patCss(paintPat)}"></div>${LVNAME(curLv)}だけ塗る<small>この階・装甲も</small></button>`;
    h+=SEP('幌の色')+HOROCOLS.map(([c,n])=>`<button class="it" data-horoc="${c}" style="min-width:40px${tool==='horoPaint'&&HOROSEL.c===c?';outline:2px solid var(--ac)':''}"><div class="sw" style="background:${c}"></div>${n}</button>`).join('')+`<button class="it" data-horoc="" style="${tool==='horoPaint'&&!HOROSEL.c?'outline:2px solid var(--ac)':''}"><div class="sw" style="background:${paintCols[0]}"></div>主色で<small>幌を塗る</small></button><button class="it" data-tool="horoReset"><div class="sw" style="background:#6e6c4a"></div>幌を元の色に<small>ドラッグで囲む</small></button>`;
    return h+edgeBtn('sReset');},
  '壁のハッチ':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+`<button class="it" id="bDW"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${'▮'.repeat(doorW)}</div>大きいハッチの幅<small>${doorW}マス（切替）</small></button>`;
    for(const k of Object.keys(EDGET))if(EDGET[k].whDoor)h+=edgeBtn(k);h+=edgeBtn('eErase');
    h+=B('bWsBand','☰',WSBANDN[wsBand],'小さい物の段（切替）');for(const k of Object.keys(EDGET)){const E=EDGET[k];if((E.warm!=null&&WARM[E.warm].cat==='hatch')||(E.waErase&&E.cat==='hatch'))h+=edgeBtn(k);}
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:280px">大きいハッチ（装甲扉・水密扉・積み込み口・シャッター）は、今の扉と同じく出入り口になります。小さいハッチ（丸い・点検口・脱出口・給油口）は見た目だけで、装甲・パーツと合わせて1つの区切りに3つまで</div>';},
  '外壁の見本':()=>{let h=boxBtn();h+=`<button class="it" id="bWpAll"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${wpAll?'▣':'▭'}</div>${wpAll?'全部の外壁':'一面ずつ'}<small>付ける範囲（切替）</small></button>`;for(const k of Object.keys(EDGET)){const E=EDGET[k];if(E.wpreset||E.wpsave)h+=edgeBtn(k);}
    if(WPUSER.length)h+='<button class="it" id="bWpDel"><div class="sw" style="background:#c44"></div>自作の見本を消す<small>選んでいる自作の見本</small></button>';
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:320px">見本を選んで部屋の外壁をタップすると、その一面（同じ階で同じ向きに並ぶ外壁）に、形と装甲がまとめて付きます。「付ける範囲」を「全部の外壁」にすると、1回のタップで車両の外壁すべてに付きます。前・横・後ろで形が変わります。窓・扉・ハッチ・パーツなどはそのまま残ります。「今の外壁を見本に保存」でタップした外壁の形と装甲を保存すると、ほかの車両でも使えます。「↶ 戻す」で元に戻せます</div>';},
  '付属品':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+B('bWsBand','☰',WSBANDN[wsBand],'付ける段（切替）')+B('bAccTier','✦','見た目 '+(accTier+1),FTIERN[accTier]+'（旗・看板・洗濯ひも・鉢植え）');for(const k of Object.keys(EDGET)){const E=EDGET[k];if((E.warm!=null&&WARM[E.warm].cat==='acc')||(E.waErase&&E.cat==='acc'))h+=edgeBtn(k);}
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:300px">外壁をなぞると、選んだ段に付きます。見た目だけで、重さが少し増えます。旗・看板・洗濯ひも・鉢植えは「見た目」で3段階を選べます（上等は都市の中で1つ100Cr。試験モードは無料）。同じ物をなぞり直すと見た目が変わります</div>';},
  'ケースの棚':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+B('bWsBand','☰',WSBANDN[wsBand],'付ける段（切替）');for(const k of Object.keys(EDGET)){const E=EDGET[k];if((E.warm!=null&&WARM[E.warm].cat==='rack')||(E.waErase&&E.cat==='rack'))h+=edgeBtn(k);}
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:300px">外壁をなぞると、選んだ段に棚が付きます。棚1つで、小さな積荷の積載量が0.5t増えます（重さも増えます）。装甲・パーツなどと合わせて区切りに3つまで</div>';},
  '昇降部':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+B('bWsBand','☰',WSBANDN[wsBand],'通路の段（切替）');for(const k of Object.keys(EDGET)){const E=EDGET[k];if((E.warm!=null&&WARM[E.warm].cat==='lift')||(E.waErase&&E.cat==='lift'))h+=edgeBtn(k);}
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:300px">外壁をなぞると、床から屋根まで付きます（通路だけは選んだ段）。はしご類（縦はしご・足掛けの段・縄ばしご・階段ばしご・伸縮ばしご）は、外が甲板やバルコニーのとき、乗組員がその上の階へ上り下りできます</div>';},
  '壁のパーツ':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+B('bWsBand','☰',WSBANDN[wsBand],'付ける段（切替）');for(const k of Object.keys(EDGET)){const E=EDGET[k];if((E.warm!=null&&WARM[E.warm].cat==='part')||(E.waErase&&E.cat==='part'))h+=edgeBtn(k);}
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">部屋の外壁をなぞると、選んだ段にパーツが付きます。装甲と合わせて1つの区切りに3つまで。傾いた壁では面に沿います。排気管は上の段に付けると屋根より上まで伸びます</div>';},
  '壁の装甲':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+B('bWsBand','☰',WSBANDN[wsBand],'付ける段（切替）');for(const k of Object.keys(EDGET)){const E=EDGET[k];if((E.warm!=null&&(WARM[E.warm].cat||'arm')==='arm')||(E.waErase&&E.cat==='arm'))h+=edgeBtn(k);}
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">部屋の外壁をなぞると、選んだ段に装甲が付きます。1つの区切りに違う装甲を3つまで重ねられ、傾いた壁や丸い壁では面に沿って傾きます。窓のある段には付きません</div>';},
  '壁の形':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+B('bWsBand','☰',WSBANDN[wsBand],'付ける段（切替）')+B('bWsLv','⇥',`出っぱり ${WSLV[wsLevel]}マス`,`${wsLevel+1}/5段階（切替）`)+B('bWsSm',wsSmooth?'◠':'▭',wsSmooth?'なめらか：オン':'なめらか：オフ','隣とならす（切替）');
    for(const k of Object.keys(EDGET))if(EDGET[k].wshape!=null||EDGET[k].wErase)h+=edgeBtn(k);
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">部屋の外壁をなぞると、選んだ段に形が付きます。出っぱりは外へはみ出し、中の広さは変わりません。窓のある段には形が付きません</div>';},
  '外壁':()=>{let h=boxBtn();for(const k of Object.keys(EDGET))if(EDGET[k].layer==='skin'&&EDGET[k].body)h+=edgeBtn(k);return h;},
  '柵':()=>{let h=boxBtn();for(const k of Object.keys(EDGET))if(EDGET[k].layer==='rail')h+=edgeBtn(k);
    return h+`<button class="it" id="bRailOn"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${CFG.railOn?'▥':'□'}</div>標準の柵<small>${CFG.railOn?RAILSTYLES[CFG.railSt]:'なし'}（切替）</small></button>
      <button class="it" id="bRailH"><div style="font-size:15px;line-height:18px;margin-bottom:2px">↕</div>${CFG.railH.toFixed(1)} m<small>柵の高さ</small></button>`;},
  '形':()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:16px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=`<div style="padding:4px 8px;font-size:13px;line-height:1.5;min-width:92px">全長 <b style="color:var(--ac)">${L}</b> マス<br>幅 <b style="color:var(--ac)">${W}</b> マス</div>`;
    h+=`<button class="it" data-tool="hullAdd"><svg width="30" height="20" viewBox="0 0 30 20"><rect x="3" y="5" width="16" height="12" fill="#8a8a70" stroke="#333"/><rect x="13" y="2" width="14" height="9" fill="#b8e0a0" stroke="#333" stroke-dasharray="2 1"/></svg>四角で足す<small>ドラッグで囲む</small></button>
      <button class="it" data-tool="hullCut"><svg width="30" height="20" viewBox="0 0 30 20"><rect x="3" y="3" width="24" height="14" fill="#8a8a70" stroke="#333"/><rect x="16" y="3" width="11" height="7" fill="#e07060" stroke="#333" stroke-dasharray="2 1"/></svg>四角で削る<small>ドラッグで囲む</small></button>
`+CUTBTNS('hullCorn');
    h+=B('hzFp','⇥','前を伸ばす','＋1マス')+B('hzFm','⇤','前を縮める','－1マス')+B('hzBp','⇤','後ろを伸ばす','＋1マス')+B('hzBm','⇥','後ろを縮める','－1マス')+B('hzWp','⇕','幅を広げる','両側＋1')+B('hzWm','⇳','幅を狭める','両側－1')+B('hzW1p','⇓','幅を1マス足す','片側＋1')+B('hzW1m','⇑','幅を1マス減らす','片側－1');
    h+=SEP('見本')+Object.entries(SIZES).filter(([k])=>k!=='C').map(([k,v])=>`<button class="it" data-preset="${k}"><div class="sw" style="background:#8a7a5a"></div>${v.name}<small>${v.L}×${v.W}</small></button>`).join('');
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">「四角で足す・削る」は地面や車台をドラッグして囲みます。伸ばすと車台の甲板が増え、縮めてはみ出した部屋や家具は消えます（「戻す」で元に戻せます）</div>';},
  '前後':()=>{let h='';
    const NB=(k,n)=>`<button class="it" data-nose="${k}"${(CFG.nose||'slope')===k?' style="outline:2px solid var(--ac)"':''}><div style="font-size:15px;line-height:18px;margin-bottom:2px">${NOSEIC[k]||'◣'}</div>${n}</button>`;
    {const cs=items.filter(o=>ITEMS[o.t]&&ITEMS[o.t].cockpit),sel=tool==='cabfSet'?CABFSEL:null;
     h+=SEP('正面操縦席（操縦室ごと）')+`<div style="padding:4px 8px;font-size:13px;line-height:1.5;max-width:150px">${bgOn()&&!cs.length?'形を押すと、バギーの正面に付きます':'形を選んで、操縦室をタップ<br>操縦室 '+cs.length+'室'}${cs.length?'：'+[...new Set(cs.map(o=>CABFS[o.cf!=null?o.cf:(CFG.cabf||'none')]||'なし'))].join('・'):''}</div>`+(sel?`<button class="it" data-cabfall="1"><div style="font-size:15px;line-height:18px;margin-bottom:2px">⇶</div>全部の操縦室に<small>「${CABFS[sel]}」</small></button>`:'');}
    h+=Object.entries(CABFS).map(([k,n])=>`<button class="it${(tool==='cabfSet'&&CABFSEL===k)?' on':''}" data-cabf="${k}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${CABFIC[k]}</div>${n}</button>`).join('');
    h+=SEP('バンパー（車台の正面）')+ENDSN.map(k=>NB(k,NOSES[k])).join('');
    h+=SEP('簡単な形（前からある物）')+Object.entries(NOSES).filter(([k])=>!ENDSC.N[k]&&!ENDSN.includes(k)).map(([k,n])=>NB(k,n)).join('');
    if(0)h+=SEP('正面の形')+Object.entries(NOSES).map(([k,n])=>`<button class="it" data-nose="${k}"${(CFG.nose||'slope')===k?' style="outline:2px solid var(--ac)"':''}><div style="font-size:15px;line-height:18px;margin-bottom:2px">${NOSEIC[k]}</div>${n}</button>`).join('');
    h+=SEP('後部の形')+Object.entries(REARS).map(([k,n])=>`<button class="it" data-rear="${k}"${(CFG.rear||'grille')===k?' style="outline:2px solid var(--ac)"':''}><div style="font-size:15px;line-height:18px;margin-bottom:2px">${REARIC[k]}</div>${n}</button>`).join('');
    return h;},
  '履帯':()=>{const ic=(t,n,sm,svg)=>`<button class="it" data-tool="${t}">${svg}${n}<small>${sm}</small></button>`;
    const gsel=SEP('足回り')+`<button class="it${legMode()||tireMode()?'':' on'}" data-gear="track"><div style="font-size:15px;line-height:18px;margin-bottom:2px">⛓</div>履帯<small>キャタピラ</small></button><button class="it${legMode()?' on':''}" data-gear="leg"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🦀</div>脚<small>多脚戦車</small></button><button class="it${tireMode()?' on':''}" data-gear="tire"><div style="font-size:15px;line-height:18px;margin-bottom:2px">⚙</div>大型タイヤ<small>1本ずつ置く</small></button>`;
    if(tireMode()){const c=tireCfg(),B=(a,v,on,n,sm)=>`<button class="it${on?' on':''}" data-${a}="${v}">${n}${sm?`<small>${sm}</small>`:''}</button>`;
      let h=gsel+SEP('タイヤの種類')+Object.entries(TIRET).map(([k,d])=>`<button class="it${c.t===k?' on':''}" data-tiret="${k}">${tireIcon(k)}${d.n}<small>${d.sm}</small></button>`).join('');
      h+=SEP('タイヤの置き場所')+`<div style="padding:4px 8px;font-size:13px;line-height:1.5;min-width:92px">${c.P?'<b style="color:var(--ac)">自由配置</b>':'標準の配置'}<br>タイヤ ${tirePts().length}本</div>`
        +'<button class="it" data-tool="tireAdd"><div style="font-size:15px;line-height:18px;margin-bottom:2px">＋</div>タイヤを置く<small>マスをタップ</small></button><button class="it" data-tool="tireDel"><div style="font-size:15px;line-height:18px;margin-bottom:2px">✕</div>タイヤを外す<small>タップ・囲む</small></button><button class="it" data-tool="tireSize"><div style="font-size:15px;line-height:18px;margin-bottom:2px">⇔</div>大きさを合わせる<small>タップで選んだ大きさに</small></button>'
        +B('tiresym',TIRESYM?0:1,TIRESYM,'左右対称',TIRESYM?'オン':'オフ')+(c.P?B('tirestd',1,false,'標準に戻す','前後の左右に'):'');
      h+=SEP('大きさ')+TIRED.map((v,k)=>B('tired',k,TIRESEL.d===k,String(k+1),(TIREDL[k]?TIREDL[k]+'・':'')+'直径'+v+'m')).join('')+SEP('幅')+TIREWR.map((v,k)=>B('tirew',k,TIRESEL.w===k,TIREWL[k],(TIRED[TIRESEL.d]*v).toFixed(1)+'m')).join('');
      return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">履帯の代わりに大型タイヤで走ります。「タイヤを置く」で真上の図のマスをタップすると、車軸1本ずつ好きな所に置けます（車体の下のマスなら下に、車体の外のマスなら横に付きます）。大きさ（1〜7、直径0.8〜9m。大きいほど警告の縞・取っ手・ハブの足場・灯火などの細部が増えます）と幅を選んでから置くか、「大きさを合わせる」で置いたタイヤをタップします。車高はタイヤに合わせて自動で決まります。見た目だけの違いで、性能は履帯と同じです</div>';}
    if(legMode()){const g=legCfg(),B=(a,v,on,n,sm)=>`<button class="it${on?' on':''}" data-${a}="${v}">${n}${sm?`<small>${sm}</small>`:''}</button>`;
      let h=gsel+SEP('脚の形')+Object.entries(LEGT).map(([k,d])=>B('legt',k,g.t===k,d.n,d.sm)).join('');
      h+=SEP('大きさ')+LEGSZ.map((v,k)=>B('legsz',k,g.sz===k,String(k+1),['小','','中','','特大','巨大','超巨大'][k])).join('');
      h+=SEP('本数')+[4,6,8].map(n=>B('legn',n,!g.P&&g.n===n,n+'本')).join('');
      h+=SEP('付け根')+B('legat','side',g.at==='side','車体の横','横の面に付ける')+B('legat','under',g.at==='under','車体の下','底から吊り下げる');
      h+=SEP('置き場所')+`<div style="padding:4px 8px;font-size:13px;line-height:1.5;min-width:92px">${g.P?'<b style="color:var(--ac)">自由配置</b>':'標準の配置'}<br>脚 ${legGeom().pts.length}本</div>`
        +'<button class="it" data-tool="legAdd"><div style="font-size:15px;line-height:18px;margin-bottom:2px">＋</div>脚を置く<small>マスをタップ</small></button><button class="it" data-tool="legDel"><div style="font-size:15px;line-height:18px;margin-bottom:2px">✕</div>脚を消す<small>タップ・囲む</small></button>'
        +B('legsym',LEGSYM?0:1,LEGSYM,'左右対称',LEGSYM?'オン':'オフ')+SEP('脚の向き')+'<button class="it" data-tool="legAng"><div style="font-size:15px;line-height:18px;margin-bottom:2px">↗</div>向きを変える<small>付け根をタップ</small></button>'+LEGANGS.map(a=>B('legangv',a,LEGANG===a,a===0?'横':a>0?'前'+a+'°':'後'+(-a)+'°')).join('')+B('legpose',40,false,'カニ・クモ','前脚を斜め前へ')+B('legpose',0,false,'まっすぐ','全部を横へ')+SEP('付け根の傾き（上下）')+'<button class="it" data-tool="legTilt"><div style="font-size:15px;line-height:18px;margin-bottom:2px">⤴</div>傾きを変える<small>付け根をタップ</small></button>'+LEGTILTS.map(t=>B('legtiltv',t,LEGTILT===t,t===0?'水平':t>0?'上'+t+'°':'下'+(-t)+'°')).join('')+B('legtiltall',1,false,'全部に','選んだ傾きで')+(g.P?B('legstd',1,false,'標準に戻す','本数で並べる'):'');
      ['太もも','すね','足先'].forEach((nm,i)=>{h+=SEP(nm)+LEGLENL.map((l,k)=>B('legl',i+':'+k,g.L[i]===k,l)).join('');});
      return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">履帯の代わりに脚で歩きます。「脚を置く」で真上の図のマスをタップすると、好きな所に付け根を置けます（黄色い線が車体の輪郭。横なら線のすぐ外、下なら線の内側）。足先が地面に着くよう、車高は自動で決まります。大きいほど装甲・ボルト・灯火・通路などの細部が増えます。走るときは付け根の玉の関節から脚を振って歩きます。見た目だけの違いで、性能は履帯と同じです</div>';}
    let h=gsel+`<div style="padding:4px 8px;font-size:13px;line-height:1.5;min-width:96px">${customTracks()?'<b style="color:var(--ac)">自由配置</b>':'標準の配置'}<br>履帯 ${TK.rows.length}本</div>`;
    h+=SEP('種類')+Object.entries(TRK).map(([k,d])=>`<button class="it${(CFG.trk||'std')===k?' on':''}" data-trk="${k}"><div class="sw" style="background:linear-gradient(180deg,${d.fr||'#56533f'} 0 45%,#2b2825 45%)"></div>${d.n}<small>${d.sm}</small></button>`).join('')+SEP('配置');
    h+=ic('trackAdd','履帯を置く','ドラッグで囲む','<svg width="30" height="20" viewBox="0 0 30 20"><rect x="2" y="6" width="26" height="8" rx="4" fill="#4a4640" stroke="#222"/><rect x="2" y="6" width="26" height="8" rx="4" fill="none" stroke="#7aff8a" stroke-dasharray="2 1"/></svg>');
    h+=ic('trackDel','履帯を消す','タップ・囲む','<svg width="30" height="20" viewBox="0 0 30 20"><rect x="2" y="6" width="26" height="8" rx="4" fill="#c44" stroke="#222"/></svg>');
    h+=ic('trackCut','分割する','分けたい所をタップ','<svg width="30" height="20" viewBox="0 0 30 20"><rect x="1" y="6" width="11" height="8" rx="4" fill="#4a4640" stroke="#222"/><rect x="18" y="6" width="11" height="8" rx="4" fill="#4a4640" stroke="#222"/><path d="M15 1v18" stroke="#ffc040" stroke-width="2" stroke-dasharray="2 2"/></svg>');
    h+=ic('trackUnits','等分にする','タップで1〜4','<svg width="30" height="20" viewBox="0 0 30 20"><rect x="1" y="6" width="13" height="8" rx="4" fill="#4a4640" stroke="#222"/><rect x="16" y="6" width="13" height="8" rx="4" fill="#4a4640" stroke="#222"/></svg>');
    h+=ic('trackSize','大きさを変える','転輪の大きさ・タップで切替','<svg width="30" height="20" viewBox="0 0 30 20"><rect x="2" y="4" width="26" height="12" rx="6" fill="#4a4640" stroke="#222"/><circle cx="9" cy="10" r="4" fill="#6a6050"/><circle cx="21" cy="10" r="4" fill="#6a6050"/></svg>');
    h+=ic('trackWidth','幅を変える','タップで切替','<svg width="30" height="20" viewBox="0 0 30 20"><rect x="2" y="3" width="26" height="14" rx="5" fill="#4a4640" stroke="#222"/></svg>');
    h+=`<button class="it" id="bTrackAuto"><div style="font-size:15px;line-height:18px;margin-bottom:2px">↺</div>標準に戻す<small>自動の配置</small></button>`;
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">真上の視点になります。車体の下や横の地面をドラッグして四角く囲むと、その長さ・幅の履帯が付きます。車体からはみ出して横に置くこともできます。「分割する」で分けたい所をタップするとそこで前後に分かれ、「大きさを変える」でその履帯だけ転輪の大きさ（高さ）が変わります（低い履帯は支柱で車体につながります）。履帯の位置・幅・本数・転輪の形は「⚙車体」の設定より優先されます</div>';},
  'ハッチ':()=>{let h='';
    h+=Object.keys(DHSTYLES).map(st=>edgeBtn('dh_'+st.slice(3))).join('')+`<button class="it" id="bDW2"><div style="font-size:15px;line-height:18px;margin-bottom:2px">↔</div>幅 ${doorW}マス<small>切替</small></button>`+edgeBtn('dhErase');
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:250px">1階の車体の端（甲板の縁や、部屋の外壁）をタップして付けます。付けた所の装甲や柵は外れます。「見る」でタップすると開け閉めできます</div>';},
  '小物':()=>{let h='';
    h+=ACCS.map(([k,n])=>{const on=k==='glacis'?CFG.glacis===true:k==='marker'?CFG.marker!==false:accOn(k);return`<button class="it" data-acc="${k}"${on?'':' style="opacity:.55"'}><div style="font-size:15px;line-height:18px;margin-bottom:2px">${on?'■':'□'}</div>${n}<small>${on?'あり（押すと選ぶ）':'なし（押すと付ける）'}</small></button>`;}).join('');
    return h;},
  '支え':()=>{let h='';for(const [k,d] of Object.entries(ITEMS))if(d.cat==='支え')h+=itemBtn(k,d);return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">床に置くと、真上の階の床の下まで自動で伸びて、上の部屋を支えます</div>';},
  '積荷':()=>{let h='';for(const [k,d] of Object.entries(ITEMS))if(d.tab==='積荷')h+=itemBtn(k,d);
    h+=SEP('範囲に積む')+`<button class="it" data-tool="cargoFill"><div class="sw" style="background:linear-gradient(90deg,#c8433a 0 33%,#3f68b8 33% 66%,#4f9a4a 66%)"></div>範囲に積む<small>ドラッグで囲む</small></button>`;
    const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`;
    h+=B('bCgSz','▭','積む箱',ITEMS[cargoSz].name)+B('bCgN','≡','最大の段数',cargoMax+'段')+B('bCgSh',['▬','◢◣','▲'][cargoShape],'積み方',CARGOSHAPES[cargoShape])+B('bCgC','◆','色',CARGOCOL[cargoCC][1]);
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">1個ずつ置くときは、同じ箱の上にもう一度置くと上に積めます。外壁に付ける荷物棚は「積荷・作業」の「棚・荷台」にあります</div>';},
  'クレーン':()=>{let h='';for(const [k,d] of Object.entries(ITEMS))if(d.tab==='クレーン')h+=itemBtn(k,d);h+=WSZBTN();return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">置いたあと、選んだときの窓で向き（15度刻み）と色を変えられます。「見る」で停車中はその向きを中心にゆっくり動きます</div>';},
  '採掘':()=>{let h='';for(const [k,d] of Object.entries(ITEMS))if(d.tab==='採掘')h+=itemBtn(k,d);h+=WSZBTN();return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">甲板や屋上に置き、選んだ窓の⟲⟳で外へ向けます。運転中、止まっているときに上の「⚙ 機能」から動かします（ドリルは柱を立てて掘り下げ、アウトリガーは脚を下ろし、コンベアは倒れて伸びます）。走り出すと先に格納します。液体タンクと鉱石箱は「積荷」のタブにあります</div>';},
  '武装':()=>{let h='';for(const [k,d] of Object.entries(ITEMS))if(d.tab==='武装')h+=itemBtn(k,d);h+=SEP('大きさ')+[1,2,3].map(s=>`<button class="it${WEAPSZ===s?' on':''}" data-wsz="${s}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${['▫','◻','⬜'][s-1]}</div>${WSZN[s]}<small>${s}×${s}／${2*s}×${2*s}マス</small></button>`).join('');return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">大きさ（小・中・大）は「形と色」で選んでから置きます。小・中・大で、1マスの武装は1×1・2×2・3×3、2マスの武装は2×2・4×4・6×6の広さになります。置いた武装を「見る」で選んでから大きさを押すと、その武装の大きさが変わります。大きいほど形が変わり、装甲や部品が増えます。</div>'+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">砲塔と銃座は、置いた向き（15度刻み）を中心に周りを見回します。側面の砲は「装甲」のタブにあります</div>';},
  '装備':()=>{let h='';for(const [k,d] of Object.entries(ITEMS))if((d.cat==='屋外'&&!d.tab)||d.ext)h+=itemBtn(k,d);return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:220px">左の「階」で置く階を選び、甲板やバルコニーをタップします</div>';},
};
function pickTool(k){tool=k;selSet.clear();selRect=null;pending=null;showSel();updPal();
  if(editMode==='ext'&&mode!=='out'){setMode('out',true);curView='iso';renderViewBar();}
  if(editMode==='ext'&&EDGET[k]&&EDGET[k].ext){const E=EDGET[k];if(E.retune){toast('付けてある装甲をなぞる（囲む）と、種類はそのままで、いま選んでいる高さ・厚さ・傾斜の角度・窓に置き換えます');return;}toast(E.layer==='att'?(E.recolor?'灯りの付いた辺をタップ（なぞる）すると、いま選んでいる色に変わります':E.st?'外壁・装甲・甲板の縁・車台の側面をタップすると付きます。傾いた装甲には面に沿って付き、灯りは水平を向きます':'外す辺をタップします（その辺の上・中・下の全部を外します）'):E.layer==='arm'?'車体の外壁や甲板の縁をタップすると装甲が付きます。なぞると続けて付き、角は自動でつながります':E.layer==='skin'?(E.paint?`外壁や車台の側面をなぞると「${PATTERNS[paintPat]}」で塗ります`:E.reset?'なぞった面を車体の標準の塗装に戻します':`なぞった外壁を「${E.name}」にします`):E.layer==='rail'?'甲板やバルコニーの縁をなぞると、その場所の柵が変わります':'外壁をタップすると窓を置けます');return;}
  if(editMode==='int'&&mode!=='in')setMode('in',true);
  if(PAINT[k]&&PAINT[k].eng){enterTrackView();toast(PAINT[k].eng==='move'?'エンジンの上から引っ張ると動かせます。タップすると向きが変わります':PAINT[k].eng==='del'?'エンジンをタップするか囲むと外します':'車台の下（履帯の間）をタップすると置きます。エンジンの上をタップすると載せ替えます');buildPalette();}
  else if(PAINT[k]&&/^tire/.test(PAINT[k].track||'')){enterTrackView();toast(PAINT[k].track==='tireadd'?'車体の下か、車体の横のマスをタップすると、選んだ大きさのタイヤを置きます'+(TIRESYM?'（左右対称に2本ずつ）':''):PAINT[k].track==='tiredel'?'タイヤをタップするか囲むと外します':'タイヤをタップすると、選んだ直径と幅に合わせます');}
  else if(PAINT[k]&&/^leg/.test(PAINT[k].track||'')){enterTrackView();toast(PAINT[k].track==='legadd'?(legCfg().at==='under'?'黄色い線の内側（車体の下）のマスをタップすると、そこに脚の付け根を置きます':'黄色い線のすぐ外側（車体の横）のマスをタップすると、そこに脚の付け根を置きます')+(LEGSYM?'。左右対称に2本ずつ置きます':''):PAINT[k].track==='legtilt'?`脚の付け根（オレンジの印）をタップするか囲むと、付け根の傾きを「${legTiltName(LEGTILT)}」にします`+(LEGSYM?'（左右対称）':''):PAINT[k].track==='legang'?`脚の付け根（オレンジの印）をタップするか囲むと、向きを「${legAngName(LEGANG)}」にします`+(LEGSYM?'（左右対称）':''):'脚の付け根（オレンジの印）をタップするか囲むと消します');}
  else if(PAINT[k]&&PAINT[k].track){enterTrackView();toast(PAINT[k].hint?PAINT[k].hint:PAINT[k].track==='add'?'地面をドラッグして囲むと、そこに履帯を置きます（前後2マス以上）':PAINT[k].track==='del'?'履帯をタップするか囲むと消します':PAINT[k].track==='units'?'履帯をタップすると、1〜4等分に切り替わります':PAINT[k].track==='size'?'履帯をタップすると、その履帯だけ転輪の大きさ（高さ）が変わります':PAINT[k].track==='cut'?'履帯の分けたい所をタップすると、そこで前後に分かれます。分かれ目をもう一度タップするとつながります':'履帯をタップすると、幅が変わります');}
  else if(PAINT[k]&&PAINT[k].paintAF)toast('装甲床をドラッグして囲むと、いま選んでいる3色と模様で塗ります（塊ごと）');
  else if(PAINT[k]&&PAINT[k].hull){if(curLv!==0)setLv(0);toast(PAINT[k].v?'地面や車台をドラッグして四角く囲むと、そこを車台にします。車体の外まで囲むと車体が広がります':'車台をドラッグして囲むと、そこを削ります。削った所の1階の部屋や家具は無くなります');}
  else if(PAINT[k]&&PAINT[k].cargo)toast(`甲板や屋上をドラッグして囲むと、${ITEMS[cargoSz].name}を最大${cargoMax}段（${CARGOSHAPES[cargoShape]}）で積みます`);
  else if(PAINT[k]&&PAINT[k].shape)toast(`敷いてある装甲床をドラッグで囲むと、いま選んでいる形「${AFSHAPES[afShape]}」と高さに置き換えます（デザインはそのまま）`);
  else if(PAINT[k]&&PAINT[k].horo)toast(PAINT[k].v==='del'?'ドラッグで囲んだ所の幌を外します':PAINT[k].v==='paint'?'ドラッグで囲んだ所の幌を主色で塗ります':PAINT[k].v==='reset'?'ドラッグで囲んだ所の幌を元の色に戻します':`床をドラッグして囲むと「${PAINT[k].name}」を張ります（下に床がなくても張れます。高さと見た目は「形と色」で）`);
  else if(PAINT[k])toast(PAINT[k].afloor?(PAINT[k].v?`床をドラッグして囲むと「${PAINT[k].name}」の装甲床を敷きます（歩けなくなります）`:'床をドラッグして囲んだ装甲床を外します'):'床をドラッグして範囲を選ぶと、'+PAINT[k].name+(PAINT[k].floor?'の床を貼ります':'を置きます'));
  if(k==='boxsel')toast(editMode==='ext'&&!catTmpl()?'引いて囲んだ部品を、まとめて選びます':'床を引いて囲んだ物を、まとめて選びます');
  if(EDGET[k]){const E=EDGET[k];toast(E.layer==='arm'?(E.st?'外壁や車台の縁をタップすると付けられます。なぞると続けて付きます':'外す装甲の辺をタップします'):E.t==='window'?'部屋の壁（境）をタップすると窓を置けます。外壁に置くと外からも見えます':E.t==='door'?`マスの境をタップすると幅${doorW}マスの扉を置けます`:E.t?'マスの境をタップすると置けます。境をなぞると続けて置けます':'消したい境をタップします');}}
function updPal(){document.querySelectorAll('#pal [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===tool&&(b.dataset.cutt==null||+b.dataset.cutt===CUTSEL)));}
function noteRecent(k){RECENT=[k,...RECENT.filter(x=>x!==k)].slice(0,10);try{localStorage.setItem('crawlerRecent',JSON.stringify(RECENT))}catch(e){}}
function setEditMode(m){if((m==='ext'||m==='int')&&!CFG.freeEdit&&!cityAt(VEH.x,VEH.z)){toast('改造は都市の中でだけできます（「≡」メニューの「どこでも改造」をオンにすると、どこでも改造できます）');return;}
  if(m!=='view'&&DRIVE.on)stopDrive();if(m!=='ext')leaveTrackView();editMode=m;document.querySelectorAll('#modeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  document.getElementById('bView').style.display=m==='view'?'':'none';
  if(m==='view'){tool='select';pending=null;selSet.clear();showSel();document.getElementById('side').classList.remove('hide');}
  else if(m==='ext'){if(mode!=='out')setMode('out',true);
    const E=EDGET[tool];if((PAINT[tool]&&PAINT[tool].floor&&!PAINT[tool].afloor&&!PAINT[tool].horo&&!PAINT[tool].cargo&&!PAINT[tool].hull&&!PAINT[tool].paintAF&&!PAINT[tool].track)||(ITEMS[tool]&&!['屋外','支え'].includes(ITEMS[tool].cat)&&!ITEMS[tool].ext)||(E&&!E.ext))tool='select';}
  else{if(mode!=='in')setMode('in',true);const E=EDGET[tool];if((PAINT[tool]&&!PAINT[tool].floor)||(ITEMS[tool]&&['屋外','支え'].includes(ITEMS[tool].cat))||(E&&!(E.tabs||[]).includes('壁・扉')))tool='select';}
  pending=null;buildPalette();renderLvBar();}
document.querySelectorAll('#modeSeg button').forEach(b=>b.onclick=()=>setEditMode(b.dataset.m));
/* ---- パレットから床へ引き出して置く ---- */
let pdrag=null;
function paletteDragStart(e,k){if(editMode==='view')return;pdrag={k,x:e.clientX,y:e.clientY,on:false,id:e.pointerId};}
addEventListener('pointermove',e=>{if(!pdrag||e.pointerId!==pdrag.id)return;const dy=e.clientY-pdrag.y,dx=e.clientX-pdrag.x;
  if(!pdrag.on){if(UIL.on?dx<-14&&Math.abs(dx)>Math.abs(dy):dy<-14&&Math.abs(dy)>Math.abs(dx)){pdrag.on=true;tool=pdrag.k;updPal();const di=document.getElementById('dragIcon');di.innerHTML=`<img src="${THUMB[pdrag.k]}">${ITEMS[pdrag.k].name}`;di.style.display='block';}else if(Math.abs(UIL.on?dy:dx)>14)pdrag=null;return;}
  const di=document.getElementById('dragIcon');di.style.left=e.clientX+'px';di.style.top=e.clientY+'px';hoverTile=pickTile(e.clientX,e.clientY);});
addEventListener('pointerup',e=>{if(!pdrag||e.pointerId!==pdrag.id)return;const p=pdrag;pdrag=null;document.getElementById('dragIcon').style.display='none';
  if(!p.on)return;const t=pickTile(e.clientX,e.clientY);hoverTile=null;if(!t)return;
  const it={id:nextId,t:p.k,i:t[0],j:t[1],r:rotNext,lv:curLv};if(ITEMS[p.k].turn&&rotNextA)it.a=rotNextA;const w=fitsWhy(it,it.i,it.j,it.r);
  // 引いて置いたときも、すぐには置かずに予告を出す（↻で回してから「✓ 置く」）
  pending={kind:'item',t:p.k,i:t[0],j:t[1],r:rotNext,a:ITEMS[p.k].turn?rotNextA:0};tool=p.k;updPal();});
/* ---- 置く前の確認 ---- */
function pendingInfo(){
  if(!pending||pending.i==null)return null;
  if(pending.kind==='item'){const it={id:-1,t:pending.t,i:pending.i,j:pending.j,r:pending.r,lv:curLv};if(pending.a)it.a=pending.a;if(ITEMS[pending.t].wsz&&WEAPSZ>1)it.sz=WEAPSZ;preApply(it);let w=fitsWhy(it,it.i,it.j,it.r);const [fw,fd]=fp(it);
    const st=stackTarget(it);if(st)w=cargoN(st)<ITEMS[st.t].cargo.max?{ok:true,why:'',bad:[],stack:st}:{ok:false,why:`${ITEMS[st.t].cargo.max}段までです`,bad:[]};
    return{it,w,cx:pending.i+fw/2,cz:pending.j+fd/2};}
  const tm=pending.tm;const ok=pending.i+tm.w<=L&&pending.j+tm.d<=W;return{w:{ok,why:ok?'':'車体の外にはみ出します',bad:[]},cx:pending.i+tm.w/2,cz:pending.j+tm.d/2};
}
function placePending(){const P=pendingInfo();if(!P||!P.w.ok)return;pushHist();
  if(pending.kind==='item'&&P.w.stack){const st=P.w.stack;st.n=cargoN(st)+1;pending=null;selSet=new Set([st.id]);selRect=null;changed();toast(`${cargoN(st)}段に積みました`);return;}
  if(pending.kind==='item'){P.it.id=nextId++;items.push(P.it);noteRecent(P.it.t);pending=null;selSet=new Set([P.it.id]);selRect=null;changed();if(PRE.tier!=null&&ITEMS[P.it.t].tiers&&PRE.tier!==tierOf(P.it))setTier(P.it,PRE.tier);}
  else{const skip=applyTemplate(pending.tm,pending.i,pending.j);pending=null;changed(true);if(skip)toast(`置けなかった家具が ${skip}個 ありました`);}}
document.getElementById('cfOk').onclick=placePending;
document.getElementById('cfRot').onclick=()=>{if(pending&&pending.kind==='item'){if(ITEMS[pending.t].turn){pending.a=((pending.a||0)+23)%24;rotNextA=pending.a;return;}pendTurn((pending.r+1)&3);rotNext=pending.r;buildPalette();}};
document.getElementById('cfRotL').onclick=()=>{if(pending&&pending.kind==='item'&&ITEMS[pending.t].turn){pending.a=((pending.a||0)+1)%24;rotNextA=pending.a;}};
document.getElementById('cfNo').onclick=()=>{pending=null;if(tool==='template')tool='select';updPal();};
// 選んだ家具のそばに、操作の窓をくっつける（置いた直後・移動中も）
function placeSelp(){const sp=document.getElementById('selp');if(sp.style.display==='none'||!selSet.size||(mode!=='in'&&editMode!=='ext'))return;
  const its=items.filter(o=>selSet.has(o.id));if(!its.length)return;let cx=0,cz=0;its.forEach(o=>{const [fw,fd]=fp(o);cx+=o.i+fw/2;cz+=o.j+fd/2;});cx/=its.length;cz/=its.length;
  const s=projPt(vtx([cx-L/2,lvY(curLv)+2.0,cz-W/2]));if(!s)return;const hw=Math.min(CW/2-8,(sp.offsetWidth||300)/2+8);
  sp.style.left=clamp(s[0],hw,CW-hw)+'px';sp.style.top=clamp(s[1],70+sp.offsetHeight,CH-170)+'px';sp.style.bottom='auto';sp.style.transform='translate(-50%,-100%)';}
function updateConfirm(){placeSelp();
  const el=document.getElementById('confirm');const P=pendingInfo();
  if(!P||(mode!=='in'&&editMode!=='ext')){el.style.display='none';return;}
  const s=projPt(vtx([P.cx-L/2,lvY(curLv)+1.2,P.cz-W/2]));if(!s){el.style.display='none';return;}
  el.style.display='flex';el.style.left=clamp(s[0],130,CW-130-(SCX?UIL.w:0))+'px';el.style.top=clamp(s[1],120,CH-90)+'px';
  document.getElementById('cfWhy').textContent=P.w.ok?'':P.w.why;document.getElementById('cfOk').disabled=!P.w.ok;
  const tn=pending.kind==='item'&&ITEMS[pending.t].turn;document.getElementById('cfRot').style.display=pending.kind==='item'?'':'none';document.getElementById('cfRot').textContent=tn?'⟳15°':'↻';document.getElementById('cfRotL').style.display=tn?'':'none';
}
const TIERPRICE={0:10,1:30,2:100,3:250};// 1マスあたりの値段（使い古し→ありあわせ、→ふつう、→上等、→特注）
function tierCost(o,from,to){const d=ITEMS[o.t];let c=0;for(let t=from+1;t<=to;t++)c+=TIERPRICE[t]*d.w*d.d;return c;}
function setTier(o,t){if(!o)return;const cur=tierOf(o);if(t===cur)return;
  if(t>cur&&!TESTMODE){const cost=tierCost(o,cur,t),city=cityAt(VEH.x,VEH.z);
    if(!city){toast(`見た目を上げられるのは都市の中だけです（${cost}Cr）。試験モードなら自由に選べます`);return;}
    if(CR<cost){toast(`お金が足りません（${cost}Cr 必要、手持ち ${Math.floor(CR)}Cr）`);return;}
    CR-=cost;saveCr();toast(`「${ITEMS[o.t].name}」を${FTIERN[t]}にしました（${city.name}で −${cost}Cr）`);}
  pushHist();o.tier=t;changed();}
function showSel(){const p=document.getElementById('selp');const its=items.filter(o=>selSet.has(o.id));
  if(!its.length||(mode!=='in'&&editMode!=='ext')||editMode==='view'){p.style.display='none';return}p.style.display='flex';
  const pl=document.getElementById('pal');p.style.bottom=((pl.classList.contains('hidden')?0:pl.offsetHeight*winK('pal'))+16)+'px';p.style.top='auto';p.style.transform='translateX(-50%)';placeSelp();
  const name=its.length===1?ITEMS[its[0].t].name:`${its.length}個を選択中`;
  const one=its.length===1?its[0]:null,od=one&&ITEMS[one.t];let ex='';
  if(one&&od.turn)ex+=`<button id="sRL">⟲</button><span style="min-width:34px;text-align:center">${(((one.a||0)*15)%360)}°</span><button id="sRR">⟳</button>`;else if(one)ex+='<button id="sRot">↻ 回転</button>';
  if(one&&one.t==='ladder')ex+=`<button id="sLid">ふた:${LIDS[one.lid||0][1]}</button>`;
  if(one&&(od.crane||od.tint))ex+=`<button id="sCol"><span style="display:inline-block;width:10px;height:10px;background:${colOf(one,od.col)};border:1px solid #222;margin-right:3px"></span>色</button>`;
  if(one&&od.lc)ex+=`<button id="sLC"><span style="display:inline-block;width:10px;height:10px;background:${lcHex(one.lc||od.lc)};border:1px solid #222;margin-right:3px"></span>灯り:${LCOLS[one.lc||od.lc][0]}</button>`;
  if(one&&od.cargo)ex+=`<button id="sNm">−</button><span>${cargoN(one)}段</span><button id="sNp">＋</button><button id="sCC">色:${CARGOCOL[one.cc||0][1]}</button>`;
  if(one&&od.tiers){const tc=tierOf(one);ex+=`<span style="font-size:12px;color:var(--dim);white-space:nowrap">見た目</span>`+FTIERS.map(t=>`<button id="sT${t}" class="${t===tc?'on':''}" title="${FTIERN[t]}">${t+2}</button>`).join('')+`<span style="min-width:52px;white-space:nowrap">${FTIERN[tc]}</span>`;}
  p.innerHTML=`<span style="white-space:nowrap">${name}</span>${ex}<button id="sCopy">複製</button><button id="sTmpl">型に保存</button><button id="sDel">撤去</button><button id="sX">✕</button>`;
  const r=document.getElementById('sRot');if(r)r.onclick=rotateSel;
  const sb=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{pushHist();f(one);changed();};};
  sb('sRL',o=>{o.a=((o.a||0)+1)%24;});sb('sRR',o=>{o.a=((o.a||0)+23)%24;});
  sb('sLC',o=>{const ks=Object.keys(LCOLS);o.lc=ks[(ks.indexOf(o.lc||ITEMS[o.t].lc)+1)%ks.length];lampCol=o.lc;});
  sb('sLid',o=>{o.lid=((o.lid||0)+1)%LIDS.length;});
  for(const t of FTIERS){const e=document.getElementById('sT'+t);if(e)e.onclick=()=>setTier(one,t);}
  sb('sCol',o=>{o.cc=((o.cc==null?-1:o.cc)+1)%CRANECOL.length;});
  sb('sNp',o=>{o.n=Math.min(ITEMS[o.t].cargo.max,cargoN(o)+1);});sb('sNm',o=>{o.n=Math.max(1,cargoN(o)-1);});sb('sCC',o=>{o.cc=((o.cc||0)+1)%CARGOCOL.length;});
  document.getElementById('sDel').onclick=()=>{pushHist();items=items.filter(o=>!selSet.has(o.id));selSet.clear();selRect=null;changed();};
  document.getElementById('sX').onclick=()=>{selSet.clear();selRect=null;showSel();};
  document.getElementById('sCopy').onclick=()=>{const tm=captureTemplate('複製');if(!tm)return;tm.cells=tm.cells.map(()=>0);tool='template';pending={kind:'tmpl',tm,i:null,j:null};selSet.clear();selRect=null;showSel();updPal();toast('床をタップして、複製を置く場所を選びます');};
  document.getElementById('sTmpl').onclick=()=>{const tm=captureTemplate('型'+(TEMPLATES.length+1));if(!tm)return;TEMPLATES.push(tm);saveTemplates();toast(`「${tm.name}」として保存しました（「型」のタブ）`);};
}
// 置く前の家具を回すときは、真ん中を軸に回す（角を軸にすると横へずれて見えるため）
function pendTurn(r){if(!pending||pending.kind!=='item'){return;}if(pending.i==null){pending.r=r;return;}const [w0,d0]=fp({t:pending.t,r:pending.r,sz:WEAPSZ}),[fw,fd]=fp({t:pending.t,r,sz:WEAPSZ});
  const C=pending._c;let cx,cz;if(C&&C[2]===pending.i&&C[3]===pending.j&&C[4]===pending.r){cx=C[0];cz=C[1];}else{cx=pending.i+w0/2;cz=pending.j+d0/2;}
  pending.i=clamp(Math.floor(cx-fw/2+.25),0,Math.max(0,L-fw));pending.j=clamp(Math.floor(cz-fd/2+.25),0,Math.max(0,W-fd));pending.r=r;pending._c=[cx,cz,pending.i,pending.j,r];}
// 選んだ物を90°ずつ回す（dir＝1で右回り、−1で左回り。いくつ選んでいても、それぞれの真ん中を軸に回す）
function rotateSelAll(dir){if(!editable()){toast('改造は都市の中でだけできます');return;}const its=items.filter(o=>selSet.has(o.id));if(!its.length)return;const snap=snapshot();let n=0,ng=0;
  let wng=0;for(const it of its){if(rotOne(it,dir))n++;else{ng++;const dd=ITEMS[it.t]||{};if(dd.mount==='wall'||dd.cat==='壁掛け')wng++;}}
  if(wng&&wng===ng){if(n){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed();}toast('壁付けの物は、背中に壁がある向きにしか回せません。このマスには、ほかに壁のある向きがありません（角のマスなら2方向に回せます）');return;}
  if(n){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed();}
  if(ng)toast(n?`${n}個を回しました。${ng}個は回す場所がありません`:'この向きに回す場所がありません。広い所へ動かしてから回してください');}
function rotOne(it,dir){const dd=ITEMS[it.t]||{};
  // 壁付けの照明・壁掛けは、同じマスのまま、次に壁がある向きへ回す（近くの別の壁へ飛ばさない）
  if(dd.mount==='wall'||dd.cat==='壁掛け'){for(let k=1;k<4;k++){const r=(it.r+(dir<0?4-k:k))&3;if(fits(it,it.i,it.j,r,it.id)){it.r=r;return true;}}return false;}
  const r=(it.r+(dir<0?3:1))&3,[w0,d0]=fp(it),[fw,fd]=fp({t:it.t,r,sz:it.sz}),ci=it.i+w0/2-fw/2,cj=it.j+d0/2-fd/2,C=[];
  for(let di=-3;di<=3;di++)for(let dj=-3;dj<=3;dj++){const ni=clamp(Math.round(ci+di),0,L-fw),nj=clamp(Math.round(cj+dj),0,W-fd);C.push([Math.hypot(ni-ci,nj-cj),ni,nj]);}
  C.sort((a,b)=>a[0]-b[0]);const ids=new Set(items.filter(o=>selSet.has(o.id)).map(o=>o.id));for(const[,ni,nj]of C)if(fits(it,ni,nj,r,it.id)){it.r=r;it.i=ni;it.j=nj;return true;}return false;}
function rotateSel(){const it=items.find(o=>selSet.has(o.id));if(!it)return;
  // いつも押した向き（右回りに90°）へ回す。入らないときに反対向きへ飛ばさない（作者の指示）。家具の真ん中を軸に回し、入らなければ近くへずらす
  const r=(it.r+1)&3,[w0,d0]=fp(it),[fw,fd]=fp({t:it.t,r,sz:it.sz}),ci=it.i+w0/2-fw/2,cj=it.j+d0/2-fd/2,C=[];
  for(let di=-3;di<=3;di++)for(let dj=-3;dj<=3;dj++){const ni=clamp(Math.round(ci+di),0,L-fw),nj=clamp(Math.round(cj+dj),0,W-fd);C.push([Math.hypot(ni-ci,nj-cj),ni,nj]);}
  C.sort((a,b)=>a[0]-b[0]);for(const[,ni,nj]of C)if(fits(it,ni,nj,r,it.id)){pushHist();it.r=r;it.i=ni;it.j=nj;changed();return}
  toast('この向きに回す場所がありません。広い所へ動かしてから回してください');}
/* ---- 履歴 ---- */
function snapshot(){return JSON.stringify({items:LATEIT.length?items.concat(LATEIT):items,sizeKey,L,W,LV:LV.map(a=>Array.from(a)),FM:FM.map(a=>Array.from(a)),E:EDG.map(m=>[...m]),A:ARM.map(m=>[...m]),R:RAIL.map(m=>[...m]),S:SKIN.map(m=>[...m]),T:ATT.map(m=>[...m]),RH:RHT.map(m=>[...m]),AD:AFD.map(a=>Array.from(a)),AT:AFT.map(a=>Array.from(a)),AS:AFS.map(a=>Array.from(a)),AR:AFR.map(a=>Array.from(a)),AG:AFG.map(a=>Array.from(a)),AP:[...AFP],HM:Array.from(HMASK),winV:3,fmV:2,CFG})}
function pushHist(){history.push(snapshot());if(history.length>60)history.shift();redoStack=[];}
// 車両を切り替えるときの履歴：車庫のどの車両を編集していたかも残す（「戻す」で自動の上書き先も戻る）
const snapSlot=()=>{const s=snapshot();return s.slice(0,-1)+',"__slot":'+JSON.stringify(curSlot||null)+'}';};
function pushHistSlot(){history.push(snapSlot());if(history.length>60)history.shift();redoStack=[];}
function restore(o){sizeKey=o.sizeKey||'C';if(o.L&&o.W){L=o.L;W=o.W;}else{L=SIZES[sizeKey].L;W=SIZES[sizeKey].W;}if(sizeKey==='C'||SIZES[sizeKey].L!==L||SIZES[sizeKey].W!==W){sizeKey='C';SIZES.C={name:'自由',L,W,base:Math.round(L*W*0.17)};}
  newLevels();if(o.LV)o.LV.forEach((a,k)=>{if(k<NLV)LV[k].set(a.slice(0,L*W))});if(o.FM)o.FM.forEach((a,k)=>{if(k<NLV)FM[k].set(a.slice(0,L*W))});if(o.AD)o.AD.forEach((a,k)=>{if(k<NLV)AFD[k].set(a.slice(0,L*W))});if(o.AT)o.AT.forEach((a,k)=>{if(k<NLV)AFT[k].set(a.slice(0,L*W))});if(o.AS)o.AS.forEach((a,k)=>{if(k<NLV)AFS[k].set(a.slice(0,L*W))});if(o.AR)o.AR.forEach((a,k)=>{if(k<NLV)AFR[k].set(a.slice(0,L*W))});if(o.AP)AFP=new Map(o.AP);if(o.HM&&o.HM.length===L*W)HMASK.set(o.HM);if(o.AG)o.AG.forEach((a,k)=>{if(k<NLV)AFG[k].set(a.slice(0,L*W))});else AFS.forEach((a,k)=>{for(let q=0;q<a.length;q++)AFG[k][q]=a[q]+1;});
  if(!(o.fmV>=2))FM.forEach((a,k)=>{for(let q=0;q<a.length;q++)if(a[q]===5){a[q]=0;AFD[k][q]=1;AFT[k][q]=1;}});if(o.E)o.E.forEach((a,k)=>{if(k<NLV)EDG[k]=new Map(a)});if(o.A)o.A.forEach((a,k)=>{if(k<NLV)ARM[k]=new Map(a)});if(o.R)o.R.forEach((a,k)=>{if(k<NLV)RAIL[k]=new Map(a)});if(o.S)o.S.forEach((a,k)=>{if(k<NLV)SKIN[k]=new Map(a)});if(o.T)o.T.forEach((a,k)=>{if(k<NLV)ATT[k]=new Map(a)});if(o.RH)o.RH.forEach((a,k)=>{if(k<NLV)RHT[k]=new Map(a)});items=o.items;if(o.CFG){cfgClear();Object.assign(CFG,o.CFG);if(!('legs' in o.CFG))CFG.legs=null;if(!('bk' in o.CFG))CFG.bk=null;for(const k of['arms','endc','cabf','paint','lvPaint','nose','rear','glacis','acc','engines'])if(!(k in o.CFG))delete CFG[k];if(!('tires' in o.CFG))CFG.tires=null;if(!('tracks' in o.CFG)){CFG.tracks=[];CFG.trackCustom=false;}}
  if(!(o.winV>=3))EDG.forEach(m=>{for(const [key,v] of [...m])if(v.t==='window')m.delete(key);});nextId=Math.max(0,...items.map(i=>i.id))+1;syncCfgUI();}
function undo(){const h=history.pop();if(!h){toast('戻せる操作がありません');return}const o=JSON.parse(h),sw='__slot' in o;asFlush();redoStack.push(sw?snapSlot():snapshot());restore(o);if(sw)setCurSlot(o.__slot);selSet.clear();changed(true);}
function redo(){const h=redoStack.pop();if(!h){toast('やり直せる操作がありません');return}const o=JSON.parse(h),sw='__slot' in o;asFlush();history.push(sw?snapSlot():snapshot());restore(o);if(sw)setCurSlot(o.__slot);selSet.clear();changed(true);}
function changed(quiet){
  rebuildOcc();migrateDoors();sanitizeEdges();rebuildOcc();const lost=sanitizeItems();if(lost){rebuildOcc();if(!quiet)toast(`床が無くなった家具 ${lost}個を撤去しました`);}
  for(const id of [...selSet])if(!items.some(o=>o.id===id))selSet.delete(id);
  buildVehicle();rebuildOcc();rescueCrew();calcStats();renderSide();save();asOnChange();redecideAll();showSel();renderLvBar();} /* 変えるたびにカメラを動かさない（作者の指示） */
/* ---- 表示・階・視点 ---- */
function setMode(m,keep){mode=m; // keep：カメラはそのまま（道具・タブ・画面の切り替えではカメラを動かさない。作者の指示）
  const b=document.getElementById('bView');b.textContent=m==='in'?'外を見る':'車内を見る';
  if(m==='out'){planView=false;curView='iso';}
  if(!keep){camGoal=null;cam.dist=m==='in'?L*1.35+3:L*1.7+8;cam.pitch=m==='in'?0.82:0.42;cam.tx=0;cam.tz=0;cam.ty=m==='in'?lvY(curLv):FY+LH;}showSel();hoverTile=null;renderLvBar();renderViewBar();}
/* 階を替えても視点は動かさない。視点の高さもその階へ移すのは、階のボタンを押したときだけ（go）（作者の指示 2026-12-26「視点が動いたり選択がずれる」） */
function setLv(k,go){curLv=k;selSet.clear();selRect=null;pending=null;showSel();if(palTab[editMode]==='塗装'||palTab[editMode]==='模様')setTimeout(buildPalette,0);if(mode!=='in'&&editMode!=='ext')setMode('in',true);if(go)cam.ty=lvY(curLv);calcStats();renderSide();renderLvBar();
  if(k===MAXLV&&PAINT[tool]&&!PAINT[tool].floor&&tool!=='paintErase')toast('屋上には部屋を作れません。4Fまでの階を選んでください');}
// 車体基礎：1Fの下。足回り（履帯・脚・タイヤ・エンジン）を真上の図で編集する
const baseOn=()=>{try{return editMode==='ext'&&isTrackTab(palTab.ext);}catch(e){return false;}};
function openBase(){if(editMode!=='ext')setEditMode('ext');if(editMode!=='ext')return;if(!isTrackTab(palTab.ext))switchTab('置き場所');enterTrackView(true);renderLvBar();
  toast('車体基礎：車体を半透明にして足回りを編集します。車体の外をドラッグか、左の「回す」で視点が回ります。「見る」で置いた履帯・脚・タイヤをつかんでドラッグすると動かせます');}
function renderLvBar(){const el=document.getElementById('lvbar');let h='<div class="gl">階</div>';
  for(let k=NLV-1;k>=0;k--){let n=0;for(let x=0;x<L*W;x++)if(LV[k][x])n++;const used=n>0||items.some(o=>o.lv===k);
    h+=`<button data-lv="${k}" class="${k===curLv&&(mode==='in'||editMode==='ext')&&!baseOn()?'on':''}" style="opacity:${used||k===0?1:0.6}">${LVNAME(k)}</button>`;}
  h+=`<button data-base="1" class="${baseOn()?'on':''}" style="font-size:12px;line-height:1.15;padding-top:3px;padding-bottom:3px">車体<br>基礎</button>`;
  h+=`<div class="gl" style="margin-top:4px">ブロック</div><input type="range" id="bkAlphaR" min="0" max="1" step="0.05" value="${BKALPHA}" title="大型ブロックの透け具合"><div class="gl" id="bkAlphaV">${BKALPHA>=0.99?'そのまま':BKALPHA<0.01?'100%透過（見えない）':Math.round((1-BKALPHA)*100)+'%透過'}</div>`;
  if(false)h+=`<div class="gl" style="margin-top:4px">そろえる</div><button data-snapt="1" class="${SNAP.on?'on':''}" style="font-size:12px;line-height:1.15;padding-top:3px;padding-bottom:3px" title="目盛りと、近くの物の高さ・位置にそろえる">🧲 ${SNAP.on?SNAP.step+'m':'オフ'}</button>`;
  if(window.DMG&&CFG.dmg&&(cbHasDmg(CFG.dmg)||(CFG.dmg.h&&CFG.dmg.h.length)))h+=`<div class="gl" style="margin-top:4px">傷み</div><button data-dmgv="1" class="${DMG.show?'on':''}" style="font-size:12px;line-height:1.15;padding-top:3px;padding-bottom:3px" title="傷・焦げ・煙を見せるか隠すか（運転中はいつも見えます）">${DMG.show?'💥 見る':'🚫 隠し中'}</button>`;
  el.innerHTML=h;{const r=el.querySelector('#bkAlphaR');if(r){r.oninput=()=>{BKALPHA=+r.value;const v=el.querySelector('#bkAlphaV');if(v)v.textContent=BKALPHA>=0.99?'そのまま':BKALPHA<0.01?'100%透過（見えない）':Math.round((1-BKALPHA)*100)+'%透過';try{localStorage.setItem('crawlerBkAlpha',String(BKALPHA));}catch(e){}};
    for(const ev of['pointerdown','touchstart','mousedown'])r.addEventListener(ev,e=>e.stopPropagation(),{passive:true});}}el.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{if(baseOn())switchTab('形');setLv(+b.dataset.lv,true);});
  el.querySelectorAll('[data-base]').forEach(b=>b.onclick=openBase);if(typeof snapBind==='function')snapBind(el);
  el.querySelectorAll('[data-dmgv]').forEach(b=>b.onclick=()=>{DMG.show=!DMG.show;try{localStorage.setItem('crawlerDmgShow',DMG.show?'1':'0');}catch(e){}if(!DMG.show)DMG.fx=[];renderLvBar();toast(DMG.show?'傷みを見せます':'傷みを隠しました（運転中は見えます）');});
  placeViewBar();}
function setView(v){camGoal=null;if(trackViewSave&&baseOn()&&(v==='plan'||v==='iso')){baseCam(v==='plan');return;}curView=v;planView=v==='plan';
  if(v==='under'){setMode('out');curView='under';cam.tx=FRONT*(L/2-1.9);cam.ty=0.7;cam.tz=W/2+0.7;cam.dist=6.2;cam.pitch=0.14;cam.yaw=0.28;document.getElementById('side').classList.add('hide');if(!driving)toast('「▶走行」を押すと、履帯と転輪が動きます');renderViewBar();return;}
  if(mode!=='in'&&v==='plan')setMode('in');
  if(v==='plan'){cam.pitch=1.553;cam.yaw=0;cam.dist=Math.max(L*1.05,W*1.6)+4;cam.tx=0;cam.tz=0;cam.ty=lvY(curLv);rotLock=true;}
  if(v==='iso'){cam.pitch=mode==='in'?0.82:0.42;cam.yaw=0.75;cam.dist=mode==='in'?L*1.35+3:L*1.7+8;cam.tx=0;cam.tz=0;rotLock=false;}
  if(v==='front'){cam.pitch=0.25;cam.yaw=FRONT*Math.PI/2;cam.dist=mode==='in'?L*0.9+4:L*1.2+8;cam.tx=0;cam.tz=0;rotLock=false;}
  VS.cutKey='';renderViewBar();}
// 視点の小窓の下のボタン：回す／動かす（ドラッグしなくても画面を動かせる。作者の指示 2026-12-19）
var VBPAN=false;
function renderViewBar(){const vb=document.getElementById('viewbar');
  vb.innerHTML='<div class="gl">視点</div>'+[['plan','真上'],['iso','斜め'],['front','正面'],['under','足回り']].map(([v,n])=>`<button data-v="${v}" class="${curView===v?'on':''}">${n}</button>`).join('')+`<button id="bLock" class="${rotLock?'on':''}">${rotLock?'回転：止めている':'回転：できる'}</button>`
    +`<div style="display:flex;gap:4px;margin-top:4px"><button data-vm="0" class="${VBPAN?'':'on'}" style="flex:1;padding:6px 0;font-size:12px">向き</button><button data-vm="1" class="${VBPAN?'on':''}" style="flex:1;padding:6px 0;font-size:12px">位置</button></div>`
    +(VBPAN?'<div style="display:flex;gap:4px"><button data-pan="-1,0" style="flex:1">←</button><button data-pan="1,0" style="flex:1">→</button></div><div style="display:flex;gap:4px"><button data-pan="0,-1" style="flex:1">↑</button><button data-pan="0,1" style="flex:1">↓</button></div>':'<div style="display:flex;gap:4px"><button data-rot="1" style="flex:1">⟲</button><button data-rot="-1" style="flex:1">⟳</button></div><div style="display:flex;gap:4px"><button data-tilt="1" style="flex:1">△</button><button data-tilt="-1" style="flex:1">▽</button></div>')
    +'<div style="display:flex;gap:4px"><button data-vz="-1" style="flex:1;padding:6px 0">寄る</button><button data-vz="1" style="flex:1;padding:6px 0">引く</button></div>';
  vb.querySelectorAll('[data-vm]').forEach(b=>b.onclick=()=>{VBPAN=b.dataset.vm==='1';renderViewBar();});
  vb.querySelectorAll('[data-pan]').forEach(b=>{const [x,y]=b.dataset.pan.split(',').map(Number);camHold(b,x?'x':'y',x||y);});
  vb.querySelectorAll('[data-vz]').forEach(b=>camHold(b,'z',+b.dataset.vz));
  vb.querySelectorAll('[data-rot]').forEach(b=>camHold(b,'r',+b.dataset.rot));
  vb.querySelectorAll('[data-tilt]').forEach(b=>camHold(b,'t',+b.dataset.tilt));
  vb.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>setView(b.dataset.v));
  document.getElementById('bLock').onclick=()=>{rotLock=!rotLock;renderViewBar();toast(rotLock?'回転を止めました。どこをドラッグしても画面が動きます':'車体の外をドラッグすると視点が回ります');};
  placeViewBar();}
document.getElementById('bView').onclick=()=>setMode(mode==='in'?'out':'in');
document.getElementById('bDrive').onclick=e=>{if(DRIVE.on){stopDrive();return;}
  if(!items.some(o=>isStation(o,'運転'))){toast('操縦室（運転席）がないので運転できません');return;}startDrive();
  const c0=crew.find(c=>c.job==='driver')||crew[0];if(c0){release(c0);c0.path=[];c0.final=null;c0.after=null;c0.timer=0;if(c0.pose!=='walk'){c0.pose='stand';c0.py=0;}}};
document.getElementById('bBattle').onclick=e=>{battle=!battle;e.target.classList.toggle('on',battle);e.target.textContent=battle?'⚠ 配置解除':'⚠ 戦闘配置';
  redecideAll();if(battle&&!items.some(o=>ITEMS[o.t].station))toast('持ち場の家具がありません');};let tsLast=1;
document.getElementById('bSpeed').onclick=()=>{if(!timeScale){setTS(tsLast);return;}const k=TSTEPS.indexOf(timeScale);setTS(TSTEPS[(k+1)%TSTEPS.length]);};
document.querySelectorAll('#tsRow [data-ts]').forEach(b=>b.onclick=()=>setTS(+b.dataset.ts));document.getElementById('bStop').onclick=()=>setTS(timeScale?0:tsLast||1);setTS(1);
document.getElementById('bStats').onclick=()=>document.getElementById('side').classList.toggle('hide');
document.getElementById('bHelp').onclick=()=>document.getElementById('help').style.display='flex';
function closeHelp(){document.getElementById('help').style.display='none';try{localStorage.setItem('crawlerHelpSeen','1')}catch(e){}}
document.getElementById('helpOk').onclick=closeHelp;document.getElementById('helpX').onclick=closeHelp;
document.getElementById('help').addEventListener('click',e=>{if(e.target.id==='help')closeHelp();});
for(const id of['keyp','garage'])document.getElementById(id).addEventListener('click',e=>{if(e.target.id===id){keyBinding=null;e.target.style.display='none';}});
addEventListener('keydown',e=>{if(e.key==='Escape'){const h=document.getElementById('help');if(h.style.display!=='none'){closeHelp();}const g=document.getElementById('garage');if(g.style.display==='flex'&&!keyBinding)g.style.display='none';}},true);
// 車体設定
// 古い「⚙ 車体の設定」の小窓はなくした（作者の指示 2026-12-18）。中身は各タブ（足回り・塗装・取り付けの柵など）にある
document.getElementById('bCfg').style.display='none';document.getElementById('bCfg').onclick=()=>{};
let cfgTimer=null,cfgSnap=null;
function syncCfgUI(){const set=(id,v,txt)=>{const e=document.getElementById(id);if(e){e.value=v;document.getElementById(id+'V').textContent=txt;}};
  set('cClear',CFG.clear,(CFG.under&&TK.top&&effClear()>CFG.clear?effClear().toFixed(2)+' m（履帯の高さまで）':CFG.clear.toFixed(2)+' m'));
  document.querySelectorAll('#cPos button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='under')===!!CFG.under));document.querySelectorAll('#cRows button').forEach(b=>b.classList.toggle('on',+b.dataset.v===CFG.rows));document.getElementById('cRowsL').style.display=CFG.under?'':'none';document.getElementById('cRows').style.display=CFG.under?'':'none';document.getElementById('cCol').value=CFG.col;
  document.querySelectorAll('#cSw button').forEach(b=>b.classList.toggle('on',b.dataset.c===CFG.col));document.querySelectorAll('#cFree button').forEach(b=>b.classList.toggle('on',b.dataset.v===(CFG.freeEdit?'1':'0')));document.querySelectorAll('#cWheel button').forEach(b=>b.classList.toggle('on',b.dataset.v===(CFG.wheel||'std')));document.querySelectorAll('#cSkirt button').forEach(b=>b.classList.toggle('on',b.dataset.v===(CFG.skirt||'none')));document.querySelectorAll('#cMarker button').forEach(b=>b.classList.toggle('on',b.dataset.v===(CFG.marker===false?'0':'1')));document.querySelectorAll('#cBody button').forEach(b=>b.classList.toggle('on',b.dataset.v===CFG.body));set('cTw',CFG.tw,CFG.tw.toFixed(2)+' m');set('cRailH',CFG.railH,CFG.railH.toFixed(2)+' m');document.querySelectorAll('#cRailOn button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===!!CFG.railOn));document.querySelectorAll('#cRail button').forEach(b=>b.classList.toggle('on',b.dataset.v===CFG.railSt));set('cWr',CFG.wr,(CFG.wr*2).toFixed(2)+' m');
  document.querySelectorAll('#cUnits button').forEach(b=>b.classList.toggle('on',+b.dataset.u===CFG.units));}
for(const [id,key] of [['cClear','clear'],['cTw','tw'],['cWr','wr'],['cRailH','railH']]){const e=document.getElementById(id);
  e.addEventListener('pointerdown',()=>{cfgSnap=snapshot();});
  e.addEventListener('input',()=>{if(!cfgSnap)cfgSnap=snapshot();CFG[key]=+e.value;syncCfgUI();clearTimeout(cfgTimer);cfgTimer=setTimeout(()=>{buildVehicle();rebuildOcc();},30);});
  e.addEventListener('change',()=>{if(cfgSnap){history.push(cfgSnap);cfgSnap=null;}changed(true);});}
document.querySelectorAll('#cUnits button').forEach(b=>b.onclick=()=>{pushHist();CFG.units=+b.dataset.u;syncCfgUI();changed(true);});

// 外装
const BODYCOLS=[['#77734f','オリーブ'],['#a8895a','砂漠'],['#6e7276','灰'],['#7a4e36','錆'],['#c8c4b4','白'],['#3e5a6e','紺'],['#4a5a3a','深緑'],['#2e2e2c','黒']];
document.getElementById('cSw').innerHTML=BODYCOLS.map(([c,n])=>`<button data-c="${c}" title="${n}" style="background:${c}"></button>`).join('');
document.querySelectorAll('#cSw button').forEach(b=>b.onclick=()=>{pushHist();CFG.col=b.dataset.c;syncCfgUI();changed(true);});
document.getElementById('cCol').addEventListener('change',e=>{pushHist();CFG.col=e.target.value;syncCfgUI();changed(true);});
document.getElementById('cBody').innerHTML=Object.entries(BODYSTYLES).map(([b,n])=>`<button data-v="${b}">${n}</button>`).join('');
document.querySelectorAll('#cBody button').forEach(b=>b.onclick=()=>{pushHist();CFG.body=b.dataset.v;syncCfgUI();changed(true);});

document.querySelectorAll('#cPos button').forEach(b=>b.onclick=()=>{pushHist();CFG.under=b.dataset.v==='under';changed(true);syncCfgUI();});
document.querySelectorAll('#cRows button').forEach(b=>b.onclick=()=>{pushHist();CFG.rows=+b.dataset.v;changed(true);syncCfgUI();if(TK.rows.length<CFG.rows)toast(`この幅には ${TK.rows.length}列までしか並びません。履帯の幅を細くすると増やせます`);});
document.querySelectorAll('#cRailOn button').forEach(b=>b.onclick=()=>{pushHist();CFG.railOn=b.dataset.v==='1';syncCfgUI();changed(true);});
document.querySelectorAll('#cRail button').forEach(b=>b.onclick=()=>{pushHist();CFG.railSt=b.dataset.v;CFG.railOn=true;syncCfgUI();changed(true);});
// 昼夜の固定
function syncDay(){const b=document.getElementById('bDay');b.textContent=LOCKN[dayLock];b.classList.toggle('on',dayLock>0);}
document.getElementById('bDay').onclick=()=>{dayLock=(dayLock+1)%LOCKN.length;try{localStorage.setItem('crawlerDayLock',dayLock)}catch(e){}syncDay();toast(dayLock?LOCKN[dayLock].replace(/^\S+\s/,'')+'にしました（時計と乗組員の一日はそのまま進みます）':'昼夜が時計どおりに変わります');};
syncDay();

document.querySelectorAll('#cWheel button').forEach(b=>b.onclick=()=>{pushHist();CFG.wheel=b.dataset.v;syncCfgUI();changed(true);});
document.querySelectorAll('#cSkirt button').forEach(b=>b.onclick=()=>{pushHist();CFG.skirt=b.dataset.v;syncCfgUI();changed(true);});
document.querySelectorAll('#cMarker button').forEach(b=>b.onclick=()=>{pushHist();CFG.marker=b.dataset.v==='1';syncCfgUI();changed(true);});

// 履帯のページでは真上の視点にし、ページを離れたら元の表示に戻す
let trackViewSave=null;
function enterTrackView(force){const first=!trackViewSave;if(!trackViewSave)trackViewSave={view:curView,lv:curLv,cam:{yaw:cam.yaw,pitch:cam.pitch,dist:cam.dist,tx:cam.tx,ty:cam.ty,tz:cam.tz},side:document.getElementById('side').classList.contains('hide')};
  if(!first)return;
  // 足回りの画面に入っても、カメラは動かさない（作者の指示）。階だけ1階にし、外観にする
  const ty=cam.ty;if(curLv!==0)setLv(0);if(mode!=='out')setMode('out',true);if(planView){planView=false;curView='iso';rotLock=false;}cam.ty=ty;VS.cutKey='';renderViewBar();}
function baseCam(top){if(mode!=='out')setMode('out');curView=top?'plan':'iso';planView=false;rotLock=false;camGoal=null;
  Object.assign(cam,{tx:0,tz:0,ty:Math.max(0.5,FY*0.6),dist:Math.max(L*1.15,W*1.8)+5,yaw:top?0:0.55,pitch:top?1.553:0.95});VS.cutKey='';renderViewBar();}
function leaveTrackView(){const s=trackViewSave;if(!s)return;trackViewSave=null;if(PAINT[tool]&&PAINT[tool].track){tool='select';pending=null;paint=null;}
  const ty=cam.ty;if(curLv!==s.lv&&s.lv<NLV)setLv(s.lv);cam.ty=ty;renderViewBar();updPal();} // 足回りの画面を出ても、カメラは動かさない

document.querySelectorAll('#cFree button').forEach(b=>b.onclick=()=>{CFG.freeEdit=b.dataset.v==='1';syncCfgUI();save();toast(CFG.freeEdit?'試作モード：どこでも改造できます':'改造は都市の中でだけできます');});
/* ================= エンジンブロック（車体の下に、真上の図で置く） ================= */
// low=粘り（坂と発進の力）、up=吹け上がり（加速の早さ）（走りの仕組み js/drive.js 2026-12-19）
// hp=出力（馬力）、gen=発電、fuel=燃料の種類（fuel=燃料 / oil=原油そのまま / rad=放射性物質 / none=不要）
// burn=1馬力を1時間使うのに要る量（L。放射性物質だけ t）、spin=空回しの分（全部の馬力の何割ぶんを、いつも燃やすか）。使い方は js/drive.js の M.burn、tank=内蔵タンク（kL。燃料だけ）、wt=重さ(t)、price=値段(Cr)
const ENGINES={
  apu:{name:'補助発電機',w:1,d:1,hp:0,gen:8,fuel:'fuel',burn:0,spin:0,idle:0.0004,tank:0.05,wt:0.3,price:300,h:0.5,kind:'apu',col:'#c8a030',desc:'走る力は無いが、小さくて電気を作れる'},
  i4:{name:'直列4気筒ディーゼル',w:2,d:1,hp:320,low:1,up:1.1,gen:6,fuel:'fuel',burn:0.18,spin:0.05,idle:0.0003,tank:0.2,wt:0.6,price:900,h:0.7,kind:'inline',cyl:4,col:'#4a6a8a',desc:'小さな車両向け。軽くて燃費が良い'},
  i6:{name:'直列6気筒ディーゼル',w:3,d:1,hp:520,low:1.25,up:1,gen:10,fuel:'fuel',burn:0.172,spin:0.05,idle:0.0004,tank:0.3,wt:0.9,price:1600,h:0.75,kind:'inline',cyl:6,col:'#4a7a5a',desc:'粘り強く、荷運びの標準。履帯の間に収めやすい'},
  boxer:{name:'水平対向8気筒',w:2,d:2,hp:600,low:0.95,up:1.25,gen:10,fuel:'fuel',burn:0.19,spin:0.06,idle:0.0005,tank:0.3,wt:1,price:2000,h:0.5,kind:'boxer',cyl:4,col:'#8a8a84',desc:'背が低く、加速が良い。車高の低い車両でも地面に当たらない'},
  v8:{name:'V型8気筒ディーゼル',w:3,d:2,hp:800,low:1.05,up:1.05,gen:20,fuel:'fuel',burn:0.18,spin:0.07,idle:0.0006,tank:0.4,wt:1.5,price:2800,h:0.8,kind:'vee',cyl:4,col:'#8a6a3a',desc:'何でもこなし、発電も多い中型車両の定番'},
  radial:{name:'星型9気筒',w:2,d:2,hp:700,low:0.9,up:1.4,gen:8,fuel:'fuel',burn:0.23,spin:0.08,idle:0.0006,tank:0.3,wt:0.9,price:2400,h:0.9,kind:'radial',cyl:9,col:'#7a5a4a',desc:'軽くて加速が鋭い。燃料をよく食う'},
  v12:{name:'V型12気筒ディーゼル',w:4,d:2,hp:1500,low:1.15,up:0.9,gen:30,fuel:'fuel',burn:0.165,spin:0.07,idle:0.0008,tank:0.8,wt:2.6,price:5200,h:0.85,kind:'vee',cyl:6,col:'#a04a3a',desc:'大型車両向け。重い荷の長旅で燃費が良い'},
  marine:{name:'重油2ストローク機関',w:5,d:2,hp:2200,low:1.6,up:0.5,gen:26,fuel:'heavy',burn:0.14,spin:0.04,idle:0.001,tank:0,wt:9,price:6000,h:1.0,kind:'marine',cyl:5,col:'#5a6a52',desc:'船の機関。とても重く出足が鈍いが、坂に最も強く燃費も良い。重油がなければ、掘った原油をそのまま燃やせる'},
  turbine:{name:'ガスタービン',w:4,d:1,hp:1800,low:0.8,up:0.8,gen:14,fuel:'fuel',burn:0.25,spin:0.25,idle:0.002,tank:0.6,wt:1.2,price:7000,h:0.6,kind:'turbine',col:'#b8bcc0',desc:'細くて軽く大出力。ただし、ゆっくり走っても燃料を大量に使う'},
  x24:{name:'X型24気筒',w:4,d:3,hp:3000,low:1.3,up:0.8,gen:40,fuel:'fuel',burn:0.175,spin:0.1,idle:0.0012,tank:1.2,wt:5.5,price:11000,h:0.95,kind:'vee',cyl:6,x4:1,col:'#3a3a40',desc:'巨大車両用。4列の気筒を持つ怪物。小さな車両では燃料の無駄が多い'},
  motor:{name:'蓄電モーター',w:2,d:1,hp:260,low:1.4,up:1.5,gen:-8,fuel:'none',burn:0,spin:0,idle:0,tank:0,wt:0.9,price:2200,h:0.55,kind:'motor',col:'#c87a3a',desc:'燃料が要らず、出足が鋭い。代わりに電力を8使い、足りない分だけ力が落ちる'},
  reactor:{name:'小型原子炉',w:4,d:3,hp:4000,low:1.2,up:0.8,gen:60,fuel:'rad',burn:3e-06,spin:0.05,idle:0.000017,tank:0,wt:12,price:30000,h:1.0,kind:'reactor',col:'#6a7a80',desc:'放射性物質をほんの少し使うだけで、莫大な力と電気を生む（遮蔽コンテナの放射性物質を使う）'}};
RES.fuel={name:'燃料',tier:1,unit:'kL',fuelres:1,col:'#d0a040'};PRICE.fuel=45;
Object.assign(CITYMUL['鉄塔市ヴァラ'],{fuel:0.85});Object.assign(CITYMUL['南の検問所'],{fuel:1.3});
if(INV.fuel==null)INV.fuel=.3;
const engList=()=>Array.isArray(CFG.engines)?CFG.engines:[];
const engFp=e=>{const d=ENGINES[e.t];return e.r?[d.d,d.w]:[d.w,d.d];};
const fuelCan=()=>{let n=0;ARM.forEach(m=>m.forEach(v=>{if(v.st==='jerry')n++;}));return n;}; // 燃料缶の棚
const fuelCap=()=>{const E=engList().reduce((a,e)=>a+ENGINES[e.t].tank,0);return Math.round((E+(E&&typeof PX!=='undefined'?fuelCan()*PX.refine.can+(STATS&&STATS.sto?STATS.sto.fu:0):0))*1000)/1000;};
// 重油の機関は、重油がなければ原油をそのまま燃やす
const engKey=e=>{const f=ENGINES[e.t].fuel;return f==='heavy'&&!((INV.heavy||0)>.0005)?'oil':f;};
const engFueled=e=>{const f=engKey(e);return BUILDMODE||f==='none'||(INV[f]||0)>0.0005;};
let motPow=()=>1; // 中身は js/fuel.js が入れる
const enginePower=()=>engList().reduce((a,e)=>a+(engFueled(e)?ENGINES[e.t].hp*(e.t==='motor'?motPow():1):0),0); // 蓄電モーターは、電気が足りない分だけ力が落ちる（js/fuel.js）
// 1時間に使う燃料(kL。放射性物質は t)：使った馬力＋空回しの分
const engBurn=(d,fr)=>(d.burn||0)*d.hp*(fr+d.spin)*(d.fuel==='rad'?1:.001);
const engineHpAll=()=>engList().reduce((a,e)=>a+ENGINES[e.t].hp,0);
// 速さ（km/h）：出力÷重さ。引ける重さ（出力×0.6t）を超えると半分
function vehSpeed(extra){const P=enginePower(),wt=STATS.weight+(extra||0);if(P<=0)return engList().length?3:0;
  let v=Math.min(90,5.2*P/(wt+60))*(0.5+0.5*(VIS.v||0));if(wt>P*0.6)v*=0.5;return Math.max(2,v);}
// 走った分と、止まっていても発電する分の燃料を使う
// fr＝全部の馬力のうち使っている割合、h＝走った時間（どちらも js/drive.js の mvBurn から）。hours＝発電の分の時間
function burnFuel(fr,h,hours){if(BUILDMODE){INV.fuel=Math.max(INV.fuel||0,.3,fuelCap()*.5);return;}/* 自由制作には燃料を買う所がないので、切れないようにする */for(const e of engList()){const d=ENGINES[e.t];if(d.fuel==='none'||!engFueled(e))continue;const k=engKey(e),a=(h?engBurn(d,fr)*h:0)+(k==='fuel'||!hours?0:d.idle*hours);/* 燃料のエンジンの発電の分は、使った電気から計算する（js/fuel.js） */if(a>0){INV[k]=Math.max(0,(INV[k]||0)-a);}}}
// 古い「機関室」は、その位置の床下のエンジンに置き換える。エンジンが1つも無い車両には標準の1基を付ける
function engineMigrate(){let ch=false;if(!Array.isArray(CFG.engines)){CFG.engines=[];ch=true;
    if(!items.some(o=>o.t==='engine')){const t=L>=20?'v12':L>=11?'v8':'i6',d=ENGINES[t];CFG.engines.push({t,i:Math.max(0,Math.floor(L*0.25-d.w/2)),j:Math.floor(W/2-d.d/2),r:0});}}
  for(let n=items.length-1;n>=0;n--){const o=items[n];if(o.t!=='engine')continue;const [fw,fd]=fp(o);CFG.engines.push({t:'v8',i:o.i,j:o.j,r:fw<fd?1:0});items.splice(n,1);ch=true;}
  return ch;}
ITEMS.engine.hide=1;
{const _cs=calcStats;calcStats=function(){const mig=engineMigrate();_cs();const E=engList();let wt=0,gen=0;for(const e of E){const d=ENGINES[e.t];wt+=d.wt;gen+=d.gen;}
    STATS.weight+=wt;if(gen>=0)STATS.sup+=gen;else STATS.dem+=-gen;for(const e of E)if(ENGINES[e.t].gen<0&&gen>=0){}
    STATS.eng={n:E.length,hp:engineHpAll(),hpNow:enginePower(),gen,wt,tow:Math.round(engineHpAll()*0.6),price:E.reduce((a,e)=>a+ENGINES[e.t].price,0)};
    if(mig){GLdirty=true;GLtrackKey='';}};}
{const _hf=hasFurn;hasFurn=job=>job==='mech'?(_hf(job)||engList().length>0):_hf(job);}
// 置けるか
function engWhy(e,skip){const [fw,fd]=engFp(e);for(let a=0;a<fw;a++)for(let b=0;b<fd;b++){if(!inB(e.i+a,e.j+b)||!hullAt(e.i+a,e.j+b))return'車台の下にだけ置けます';}
  for(const o of engList()){if(o===skip)continue;const [ow,od]=engFp(o);if(e.i<o.i+ow&&e.i+fw>o.i&&e.j<o.j+od&&e.j+fd>o.j)return'ほかのエンジンと重なっています';}
  const z0=e.j-W/2,z1=e.j+fd-W/2,x0=e.i-L/2,x1=e.i+fw-L/2;for(const R of TK.rows){const a=R.zc-R.tw/2,b=R.zc+R.tw/2;if(Math.abs(R.zc)>W/2)continue;const xs=R.units.map(u=>[u.idl.x,u.spr.x]).flat(),rx0=Math.min(...xs),rx1=Math.max(...xs);
    if(Math.min(z1,b)-Math.max(z0,a)>0.3&&Math.min(x1,rx1)-Math.max(x0,rx0)>0.3)return'履帯と重なっています（履帯の間に置きます）';}
  return'';}
const engAt=(i,j)=>engList().find(e=>{const [fw,fd]=engFp(e);return i>=e.i&&i<e.i+fw&&j>=e.j&&j<e.j+fd;});
function engEdit(P,p){setTimeout(()=>{if(palTab.ext==='エンジン')buildPalette();},0);engineMigrate();const E=CFG.engines;
  if(P.eng==='del'){const i0=Math.min(p.a[0],p.b[0]),i1=Math.max(p.a[0],p.b[0]),j0=Math.min(p.a[1],p.b[1]),j1=Math.max(p.a[1],p.b[1]);const n0=E.length;
    CFG.engines=E.filter(e=>{const [fw,fd]=engFp(e);return!(e.i<=i1&&e.i+fw>i0&&e.j<=j1&&e.j+fd>j0);});if(CFG.engines.length===n0){toast('そこにエンジンはありません');return false;}toast(`エンジンを${n0-CFG.engines.length}基外しました`);return true;}
  if(P.eng==='move'){const e=engAt(p.a[0],p.a[1]);if(!e){toast('動かすエンジンの上から引っ張ってください');return false;}const di=p.b[0]-p.a[0],dj=p.b[1]-p.a[1];
    if(!di&&!dj){e.r=e.r?0:1;const w=engWhy(e,e);if(w){e.r=e.r?0:1;toast('ここでは向きを変えられません：'+w);return false;}toast('エンジンの向きを変えました');return true;}
    const n={t:e.t,i:e.i+di,j:e.j+dj,r:e.r};const w=engWhy(n,e);if(w){toast(w);return false;}e.i=n.i;e.j=n.j;toast('エンジンを動かしました');return true;}
  const d=ENGINES[P.eng];const old=engAt(p.b[0],p.b[1]);const r=rotNext&1;const fw=r?d.d:d.w,fd=r?d.w:d.d;
  const n=old?{t:P.eng,i:old.i,j:old.j,r:old.r}:{t:P.eng,i:p.b[0]-Math.floor(fw/2),j:p.b[1]-Math.floor(fd/2),r};
  let w=engWhy(n,old);if(w&&old){n.i=p.b[0]-Math.floor(fw/2);n.j=p.b[1]-Math.floor(fd/2);n.r=r;w=engWhy(n,old);}if(w){toast(w);return false;}
  if(old)E.splice(E.indexOf(old),1);E.push(n);toast(old?`「${d.name}」に載せ替えました`:`「${d.name}」を置きました`);return true;}
// ---- 形（1基ずつの形は js/engine-std.js の egBuild・egShaft） ----
function engineFaces(out){const cl=effClear();const push=ps=>{for(const p of ps){/* 面だけを渡すので、なめらかな部品の印（egS）と、光る印（ek）は面に持たせる */const k=p.sm&&!p.em?++EGN:0;for(const f of p.faces){if(k)f.egS=k;if(p.em)f.ek=1;}out.push(...p.faces);}};
  for(const e of engList()){const d=ENGINES[e.t];const [fw,fd]=engFp(e);const xc=e.i+fw/2-L/2,zc=e.j+fd/2-W/2;
    // 車台の底より上（1階の側）へ出さない（作者の指示）
    const bg=bgOn()&&bgEng(e),yt=bg?bg.yt:cyFrame()?FY-0.03:cl-0.01,yb=bg?bg.yb:cyFrame()?Math.max(0.16,yt-d.h):Math.max(0.2,cl-d.h),y1=Math.max(yt,yb+0.2),dy=y1-yt;
    push(egBuild(e,d,xc,zc,yb-dy,yt));
    // 履帯へ力を伝える軸
    if(d.hp>0&&TK.rows.length){const ys=yb-dy+(y1-yb)*0.42;const zs=TK.rows.map(R=>R.zc).filter(z=>Math.abs(z)<=W/2+1.2);if(zs.length)push(egShaft(e.r?xc:xc-d.w/2-0.12,ys,zc,Math.min(...zs),Math.max(...zs),e.r?null:xc-d.w/2+0.08));}}}
// エンジンは外観に出さない（作者の希望 2026-12-16）。足回り・エンジンの画面（車体基礎）にいるときだけ描く
const engShow=()=>{try{return ltFrame()||editMode==='ext'&&isTrackTab(palTab.ext);}catch(e){return false;}};
{const _bi=buildInner;buildInner=function(){_bi();try{if(engShow())engineFaces(TK.inner.all);}catch(err){console.error(err);}};}
// ---- 編集の道具とタブ ----
for(const [k,d] of Object.entries(ENGINES))PAINT['eng_'+k]={name:d.name,col:d.col,v:1,floor:1,track:'eng',eng:k};
PAINT.engMove={name:'動かす',col:'#60d8ff',v:1,floor:1,track:'eng',eng:'move'};PAINT.engDel={name:'外す',col:'#c44',v:0,floor:1,track:'eng',eng:'del'};
PGROUPS.ext[0][1].splice(3,0,'エンジン');TABS.ext.splice(3,0,'エンジン');
const FUELN={fuel:'燃料',heavy:'重油（なければ原油）',oil:'原油',rad:'放射性物質',none:'不要'};
EXTTABS['エンジン']=()=>{const S=STATS.eng||{n:0,hp:0,gen:0,wt:0,tow:0};const cur=PAINT[tool]&&ENGINES[PAINT[tool].eng]?ENGINES[PAINT[tool].eng]:null;
  let h=`<div style="padding:4px 8px;font-size:13px;line-height:1.55;min-width:120px">エンジン <b style="color:var(--ac)">${S.n}基</b><br>出力 ${S.hp}馬力<br>発電 ${S.gen}・重さ ${Math.round(S.wt*10)/10}t</div>`;
  h+=`<button class="it" data-tool="engMove"><div style="font-size:15px;line-height:18px;margin-bottom:2px">✥</div>動かす<small>引く／タップで向き</small></button><button class="it" data-tool="engDel"><div class="sw" style="background:#c44"></div>外す<small>タップ・囲む</small></button>`;
  for(const [k,d] of Object.entries(ENGINES))if(d.kind!=='cy')h+=`<button class="it" data-tool="eng_${k}"><svg width="34" height="20" viewBox="0 0 34 20"><rect x="${17-d.w*3.6}" y="${10-d.d*2.6}" width="${d.w*7.2}" height="${d.d*5.2}" rx="1.5" fill="${d.col}" stroke="#111"/>${d.kind==='reactor'?'<circle cx="13" cy="10" r="4" fill="#9affea"/>':d.kind==='turbine'?'<circle cx="28" cy="10" r="2.4" fill="#222"/>':d.kind==='radial'?'<circle cx="17" cy="10" r="3.4" fill="none" stroke="#222"/>':''}</svg>${d.name}<small>${d.hp?d.hp+'馬力':'発電'+d.gen}・${d.w}×${d.d}</small></button>`;
  h+=`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:330px;line-height:1.5">${cur?`<b style="color:var(--tx)">${cur.name}</b>：${cur.desc}<br>出力${cur.hp}馬力${cur.hp?`（粘り×${cur.low}・吹け上がり×${cur.up}）`:''}・発電${cur.gen}・重さ${cur.wt}t・${cur.price.toLocaleString()}Cr<br>燃料：${FUELN[cur.fuel]}${cur.burn?`（全力で1時間に${cur.fuel==='rad'?Math.round(engBurn(cur,1)*1e6)+'g':qtyS('fuel',engBurn(cur,1))}）`:''}${cur.tank?`・内蔵タンク${qtyS('fuel',cur.tank)}`:''}`:
    '真上の視点になります。種類を選び、車台の下（履帯の間）をタップすると置けます。エンジンの上をタップすると載せ替え、「動かす」で引っ張ると移動、タップで向きが変わります。↻向き で置く向きを選べます'}</div>`;return h;};
const isTrackTab=n=>n==='腕'||n==='履帯'||n==='エンジン'||n==='脚の数・長さ'||n==='置き場所'||n==='足装甲'||n==='足回りの色';
// 真上の図に重ねて見せる
function engineOverlay(){const ps=[];const add=(e,c,y)=>{y=Math.min(y,0.1);const [fw,fd]=engFp(e);ps.push(boxPart(e.i-L/2+0.06,FY+y,e.j-W/2+0.06,e.i+fw-L/2-0.06,FY+y+0.012,e.j+fd-W/2-0.06,c,{em:1}));
    const xc=e.i+fw/2-L/2,zc=e.j+fd/2-W/2;if(e.r)ps.push(boxPart(xc-0.08,FY+y+0.05,e.j-W/2+0.2,xc+0.08,FY+y+0.08,e.j+fd-W/2-0.2,'#202020',{em:1}));else ps.push(boxPart(e.i-L/2+0.2,FY+y+0.05,zc-0.08,e.i+fw-L/2-0.2,FY+y+0.08,zc+0.08,'#202020',{em:1}));};
  for(const e of engList())add(e,ENGINES[e.t].col,0.2);
  if(paint&&PAINT[paint.tool]&&PAINT[paint.tool].eng){const P=PAINT[paint.tool],p=paint;
    if(P.eng==='move'){const e=engAt(p.a[0],p.a[1]);if(e){const n={t:e.t,i:e.i+p.b[0]-p.a[0],j:e.j+p.b[1]-p.a[1],r:e.r};add(n,engWhy(n,e)?'#ff4a30':'#5aff6a',0.32);}}
    else if(ENGINES[P.eng]){const d=ENGINES[P.eng],r=rotNext&1,fw=r?d.d:d.w,fd=r?d.w:d.d;const old=engAt(p.b[0],p.b[1]);const n=old?{t:P.eng,i:old.i,j:old.j,r:old.r}:{t:P.eng,i:p.b[0]-Math.floor(fw/2),j:p.b[1]-Math.floor(fd/2),r};add(n,engWhy(n,old)?'#ff4a30':'#5aff6a',0.32);}}
  return ps;}
// 積んでいる荷の重さ（t）
function invWeight(){let w=0;for(const [k,v] of Object.entries(INV)){const r=RES[k];if(!r||r.food)continue;w+=(cyKind()?r.fuelres?Math.min(v,fuelCap()):k==='water'?Math.min(v,.06):v:v)*(r.liquid||r.fuelres?0.9:1);}return w;}
/* ================= 照明・壁掛け・後付け装置の画面 ================= */
Object.entries(ATTS).forEach(([st,a])=>{EDGET['tAtt_'+st]={name:a.name,layer:'att',st,tabs:['屋外'],ext:1};});
EDGET.tAttColor={name:'灯りの色を変える',layer:'att',st:null,recolor:1,tabs:['屋外'],ext:1};
EDGET.tAttErase={name:'後付けの撤去',layer:'att',st:null,tabs:['屋外'],ext:1};
// 見本の絵：外壁に1つ付けたところ
{const _et=edgeThumb;edgeThumb=function(k){const E=EDGET[k];
  if(E&&E.layer==='att'&&E.st){const parts=[];const A=ATTS[E.st],y=1.2,o=[0,y,0.142];parts.push(boxPart(-0.5,y-0.4,0.06,0.5,y+0.4,0.142,CAB,{top:CABT}));const S=mkFrame(o,[1,0,0],[0,1,0],[0,0,1]);attBuild(parts,E.st,S,S,A.lc);
    return thumbFromParts(parts,0,y,0.2);}
  if(E&&E.layer==='att'&&E.recolor){const parts=[];parts.push(boxPart(-0.5,1.0,0.06,0.5,1.8,0.142,CAB,{top:CABT}));const S=mkFrame([0,1.6,0.142],[1,0,0],[0,1,0],[0,0,1]);attBuild(parts,'worklt',S,S,'grn');attBuild(parts,'marker',mkFrame([0,1.2,0.142],[1,0,0],[0,1,0],[0,0,1]),null,'red');return thumbFromParts(parts,0,1.4,0.2);}
  return _et(k);};}
// 色を選ぶ列
const lcRow=()=>SEP('灯りの色')+Object.entries(LCOLS).map(([k,[n,c]])=>`<button class="it" data-lc="${k}" style="min-width:44px${lampCol===k?';outline:2px solid var(--ac)':''}"><div class="sw" style="background:${c};box-shadow:0 0 8px ${c}"></div>${n}</button>`).join('');
EXTTABS['後付け']=()=>{let h=boxBtn();
  const grp=[['灯り',k=>ATTS[k].light],['装置',k=>!ATTS[k].light&&['camera','antenna','smoke','horn','mirror','handle','step'].includes(k)],['積み物',k=>!ATTS[k].light&&!['camera','antenna','smoke','horn','mirror','handle','step'].includes(k)]];
  for(const [n,f] of grp){h+=SEP(n);for(const k of Object.keys(ATTS))if(f(k))h+=edgeBtn('tAtt_'+k);}
  h+=lcRow()+edgeBtn('tAttColor')+edgeBtn('tAttErase');
  return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">装甲の形とは別に、上・中・下の3か所へ1つずつ付けられます。傾斜装甲には面に沿って付き、灯りは水平に前を照らします</div>';};
EXTTABS['照明']=()=>{let h='';
  for(const [n,m] of[['床置き','floor'],['壁付け','wall'],['天井','ceil']]){h+=SEP(n);for(const [k,d] of Object.entries(ITEMS))if(d.cat==='照明'&&(d.mount||'floor')===m)h+=itemBtn(k,d);}
  h+=lcRow();
  return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:260px">色を選んでから置きます。置いた灯りは、選んだときの「灯り」ボタンで色を変えられます。壁付けは奥側が壁に向くように置きます</div>';};
EXTTABS['操縦室']=()=>{let h=SEP('大きさ');for(const n of[1,2,3,4]){const c=CKDEF[CKKEY('bridge',n)];h+=`<button class="it${CKSZ===n?' on':''}" data-cksz="${n}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${'●'.repeat(n)}</div>${n}人用<small>${c.w}×${c.d}マス</small></button>`;}
  h+=SEP('種類');for(const st of Object.keys(CKSTY)){const k=CKKEY(st,CKSZ);h+=itemBtn(k,ITEMS[k]).replace(`${ITEMS[k].name}<small>`,`${CKSTY[st]}<small>`);}
  return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:250px">先に「大きさ」を選び、次に「種類」を選んで床に置きます。操作盤のある側を窓のある外壁に向けると、前がよく見えます。種類の違いは見た目だけです</div>';};
EXTTABS['壁掛け']=()=>{let h='';for(const [k,d] of Object.entries(ITEMS))if(d.cat==='壁掛け')h+=itemBtn(k,d);
  return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:240px">壁の前のマスに付けます。下の床は空いたままなので、机やベッドと重ねて置けます。↻で付ける壁を選びます</div>';};
{const _bp=buildPalette;buildPalette=function(){_bp();document.querySelectorAll('#pal [data-lc]').forEach(b=>b.onclick=()=>{lampCol=b.dataset.lc;
  const one=items.filter(o=>selSet.has(o.id));if(one.length===1&&ITEMS[one[0].t].lc&&one[0].lc!==lampCol){pushHist();one[0].lc=lampCol;changed();}
  buildPalette();toast(`灯りの色を「${LCOLS[lampCol][0]}」にしました`);});};}
// 新しく置いた灯りには、いま選んでいる色を付ける
{const _ch=changed;changed=function(q){for(const o of items){const d=ITEMS[o.t];if(d&&d.lc&&o.lc==null)o.lc=lampCol;}return _ch(q);};}
// 壁掛けの持ち場
{const add=(j,ks)=>{if(JOBS[j])ks.forEach(k=>{if(!JOBS[j].furn.includes(k))JOBS[j].furn.push(k);});};
  add('doc',['w_med']);add('mech',['w_pegs']);add('gunner',['w_gun','mortar','missile','gatling','railgun','w_mpod','w_lcannon','w_ciws','w_laser','w_twin']);add('scout',['w_radio','w_map']);add('cook',['w_spice']);add('look',['w_mon']);add('farm',['w_plant']);add('crane',['davit','hoist']);add('acct',['w_fold']);}
/* ================= 工房のタブ構成（作る順番の9分類）・設定の帯・部品の絵 ================= */
// 古いタブの中身を、区切り（SEP）ごとに切り出して、新しい小分類に配る
const SEPHEAD='<div style="flex:none;writing-mode:vertical-rl;';
function sepSplit(h){const ps=h.split(SEPHEAD),out=[['',ps[0]]];for(let q=1;q<ps.length;q++){const p=ps[q],a=p.indexOf('">')+2,b=p.indexOf('</div>');out.push([p.slice(a,b),SEPHEAD+p]);}return out;}
const sepPick=(h,labels,pre)=>sepSplit(h).filter(([n],q)=>q===0?pre:labels.includes(n)).map(x=>x[1]).join('');
{const OLD=EXTTABS['履帯'],OLDFB=EXTTABS['前後'],OLDSZ=EXTTABS['形'];
  // 足回り：履帯か脚かと、その種類（脚なら形と大きさ）
  EXTTABS['履帯']=()=>tireMode()?sepPick(OLD(),['足回り','タイヤの種類']):legMode()?sepPick(OLD(),['足回り','脚の形','大きさ']):sepPick(OLD(),['足回り','種類']);
  EXTTABS['脚の数・長さ']=()=>legMode()?sepPick(OLD(),['本数','付け根','太もも','すね','足先']):'';
  EXTTABS['置き場所']=()=>{const h=OLD();if(tireMode())return sepPick(h,['タイヤの置き場所','大きさ','幅']);if(legMode())return sepPick(h,['置き場所','脚の向き','付け根の傾き（上下）']);
    const ss=sepSplit(h),f=ss.find(x=>x[0]==='足回り');const st=f?f[1].slice(f[1].lastIndexOf('<div style="padding:4px 8px')):'';return st+sepPick(h,['配置']);};
  EXTTABS['正面操縦席']=()=>sepPick(OLDFB(),['正面操縦席（操縦室ごと）']);
  EXTTABS['バンパー']=()=>sepPick(OLDFB(),['バンパー（車台の正面）']);
  EXTTABS['簡単な形']=()=>sepPick(OLDFB(),['簡単な形（前からある物）']);
  const OLDPT=EXTTABS['塗装'],OLDAT=EXTTABS['後付け'];
  EXTTABS['塗装']=()=>sepPick(OLDPT(),['配色'],true);
  EXTTABS['模様']=()=>sepPick(OLDPT(),['模様']);
  EXTTABS['後付け']=()=>sepPick(OLDAT(),['灯り','灯りの色'],true);
  EXTTABS['後付けの装置']=()=>sepPick(OLDAT(),['装置','積み物'],true)+edgeBtn('tAttErase');
  // 壁の装甲・装甲板・後付けの灯り・後付けの装置を1つのタブに（作者の希望 2026-12-16）。外壁にも大型ブロックの面にも付く
  {const OLDWA=EXTTABS['壁の装甲'];EXTTABS['壁の装甲']=()=>{const B=(id,ic,n,sm)=>`<button class="it" id="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">${ic}</div>${n}<small>${sm}</small></button>`;
    let h=boxBtn()+B('bWsBand','☰',WSBANDN[wsBand],'付ける段（壁の装甲・灯り・装置）');
    h+=SEP('壁の装甲');for(const k of Object.keys(EDGET)){const E=EDGET[k];if((E.warm!=null&&(WARM[E.warm].cat||'arm')==='arm')||(E.waErase&&E.cat==='arm'))h+=edgeBtn(k);}
    h+=SEP('装甲板');for(const k of Object.keys(EDGET))if(EDGET[k].layer==='arm'&&!EDGET[k].retune&&!ARM_MOVED.has(EDGET[k].st))h+=edgeBtn(k);h+=edgeBtn('aRetune');
    const at=sepSplit(OLDAT()).filter(([n],q)=>q>0&&n!=='灯りの色').map(x=>x[1]).join('').replace(/<div style="padding:4px 10px;color:var\(--dim\)[^]*?<\/div>/g,'');h+=at+edgeBtn('tAttColor')+edgeBtn('tAttErase');
    const ar=EXTTABS['装甲']();const i0=ar.indexOf('<button class="it" id="bArmH"');const i1=ar.indexOf('<div style="padding:4px 10px');h+=SEP('装甲板の高さ・厚さ')+ar.slice(i0,i1>0?i1:undefined);
    h+=lcRow();
    return h+'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:280px">部屋の外壁・車台の縁か、大型ブロックの面をタップして付けます（ブロックでは面に沿って付き、ブロックを動かすと付いていきます）。壁の装甲・灯り・装置は「付ける段」（下・中・上）を選ぶと、段が重ならなければ同じ壁に同時に付けられます。「全部の段」では灯り・装置はそれぞれ決まった段に付きます</div>';};}
  EXTTABS['後部']=()=>sepPick(OLDFB(),['後部の形']);
  // 大きさ・形：見本の車両と白紙は車庫から
  EXTTABS['形']=()=>OLDSZ().replace(SEPHEAD,`<button class="it" id="bGarage2"><div style="font-size:18px;line-height:20px;margin-bottom:1px">🚚</div>見本の車両・白紙<small>車庫を開く</small></button>`+SEPHEAD);}
TABS.ext=['形','部屋','支え','履帯','置き場所','脚の数・長さ','足装甲','エンジン','正面操縦席','バンパー','簡単な形','後部','ハッチ','外壁の見本','壁の形','ブロック','外壁','窓','塗装','模様','ブロックの色','足回りの色','前後の色','設置物の色','壁の装甲','装甲','後付け','後付けの装置','装甲床','壁のパーツ','壁のハッチ','昇降部','ケースの棚','付属品','柵','小物','積荷','クレーン','採掘','武装','装備','型'];
PGROUPS.ext=[['🧱 車台',['形','部屋','支え']],['⛓ 足回り',['履帯','置き場所','脚の数・長さ','足装甲','エンジン']],['🚚 前後',['正面操縦席','バンパー','簡単な形','後部','ハッチ']],
  ['🏠 外壁',['ブロック','外壁','窓']],['🎨 塗装',['塗装','模様','ブロックの色','足回りの色','前後の色','設置物の色']],['🛡 装甲',['壁の装甲','装甲床']],['🔧 取り付け',['壁のパーツ','壁のハッチ','昇降部','ケースの棚','付属品','柵','小物']],
  ['📦 積荷・作業',['積荷','クレーン','採掘']],['🔫 武装',['武装','装備']],['⭐ 型',['型']]];
const TABL={'壁の装甲':'装甲・灯り・装置','ブロック':'大型ブロック','足装甲':'装甲','ブロックの色':'大型ブロック','足回りの色':'足回り','前後の色':'前後','設置物の色':'設置物','簡単な形':'簡単なバンパー','後付け':'後付けの灯り','後付けの装置':'後付けの装置','模様':'模様・塗る','塗装':'塗装','形':'大きさ・形','履帯':'履帯・脚','置き場所':'置き場所・向き','ハッチ':'降車ハッチ','外壁':'外壁の材質','装甲':'装甲板','壁のパーツ':'パーツ','壁のハッチ':'ハッチ','小物':'車体の小物'};
/* ---- 足回りの塗装・装甲・車体からの距離（工房の道具） ---- */
// 工房の道具：塗る・装甲を付ける／外す・車体から離す／近づける。tap した所（囲んだ所）の履帯・タイヤ・脚に
const GEARCOLS=[['#6a6c48','オリーブ'],['#4a5a3a','深緑'],['#8a7a50','砂'],['#c8b48a','砂漠'],['#5a6470','灰青'],['#3a3c3e','黒鉄'],['#7a4a2a','さび'],['#a03020','赤'],['#c08a20','黄土'],['#d8b030','黄'],['#2a5a8a','青'],['#4a7a6a','青緑'],['#e0ddd0','白']];
let GPC='#a03020',GPT='pc',GSEL={TC:'plate',FA:'facet',LA:'lamellar'};
const gearKind=()=>tireMode()?'tire':legMode()?'leg':'track',GARMG={tire:'FA',leg:'LA',track:'TC'},GARMK={tire:'fa',leg:'la',track:'cv'};
function gearEdit(kind,i0,i1,j0,j1){const md=gearKind(),ak=GARMK[md],g=GARMG[md];let n=0,skip=0;
  const inR=(i,j)=>i>=i0&&i<=i1&&j>=j0&&j<=j1;
  const apply=o=>{if(kind==='gpaint'){if(GPC)o[GPT]=ptKeep(GPC,o[GPT]);else delete o[GPT];}else if(kind==='garm'){o[ak]=GSEL[g];if(md==='track'&&typeof cvApply==='function')cvApply(o);}else if(kind==='garmdel'){if(!o[ak])return false;delete o[ak];}return true;};
  if(md==='track'){tracksToCustom();const X0=i0-L/2,X1=i1+1-L/2,Z0=j0-W/2,Z1=j1+1-W/2;const hit=T=>Math.min(T.x0,T.x1)<X1&&Math.max(T.x0,T.x1)>X0&&T.z0<Z1&&T.z1>Z0;
    for(const T of CFG.tracks){if(!hit(T))continue;
      if(kind==='gfar'||kind==='gnear'){const s=(T.z0+T.z1)/2>=0?1:-1,d=(kind==='gfar'?0.25:-0.25)*s,N={z0:T.z0+d,z1:T.z1+d};
        if(kind==='gnear'&&(s>0?N.z0<W/2+0.05&&T.z0>=W/2+0.05:N.z1>-W/2-0.05&&T.z1<=-W/2-0.05)){skip++;continue;}
        if(Math.abs((N.z0+N.z1)/2)>W/2+6||CFG.tracks.some(U=>U!==T&&Math.min(U.x0,U.x1)<Math.max(T.x0,T.x1)&&Math.max(U.x0,U.x1)>Math.min(T.x0,T.x1)&&U.z0<N.z1&&U.z1>N.z0)){skip++;continue;}
        T.z0=N.z0;T.z1=N.z1;n++;}
      else if(apply(T))n++;}}
  else if(md==='tire'){const c=tireCfg(),P=c.P?c.P.slice():tireStdCells();const hit=p=>inR(p.i,p.j)||TIRESYM&&inR(p.i,W-1-p.j);
    for(const p of P){if(!hit(p))continue;
      if(kind==='gfar'||kind==='gnear'){if(hullAt(p.i,p.j)){skip++;continue;}const o=clamp((p.o||0)+(kind==='gfar'?0.25:-0.25),tireOMin(p),4);if(o===(p.o||0)){skip++;continue;}if(o)p.o=o;else delete p.o;n++;}
      else if(apply(p))n++;}
    if(n)CFG.tires={on:true,t:c.t,P,lift:c.lift,hb:c.hb};}
  else{const c=legCfg(),P=c.P?c.P.slice():legStdCells();const hit=p=>inR(p.i,p.j)||LEGSYM&&inR(p.i,W-1-p.j);
    if(kind==='gfar'||kind==='gnear'){toast('脚は「置く・動かす」で付け根を置き直してください');return false;}
    for(const p of P)if(hit(p)&&apply(p))n++;if(n)CFG.legs=Object.assign({on:true},c,{P});}
  const what={track:'履帯',tire:'タイヤ',leg:'脚'}[md];
  if(!n){toast(kind==='garmdel'?`そこに装甲の付いた${what}がありません`:(kind==='gfar'||kind==='gnear')?(skip?(md==='tire'?'車体の下のタイヤは動かせません。横のタイヤは0〜4mの間で動かせます':'それ以上は動かせません（車体やほかの履帯に当たります）'):`そこに${what}がありません`):`そこに${what}がありません（タップか、囲んでください）`);return false;}
  toast(kind==='gpaint'?`${what}${n}つの${GPT==='ac'?'装甲':'本体'}を${GPC?'「'+(GEARCOLS.find(c=>c[0]===GPC)||[0,'選んだ色'])[1]+'」に塗りました':'元の色に戻しました'}`:kind==='garm'?`${what}${n}つに「${GEARL[g][GSEL[g]]}」を付けました`:kind==='garmdel'?`${what}${n}つの装甲を外しました`:`${what}${n}つを車体から${kind==='gfar'?'離しました':'近づけました'}（0.25mずつ）`);
  return true;}
EXTTABS['足回りの色']=()=>{const md=gearKind(),what={track:'履帯',tire:'タイヤ',leg:'脚'}[md];
  const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,T=(t,ic,n,sm)=>`<button class="it" data-tool="${t}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`;
  let h=SEP(what+'を塗る')+T('gearPaint','🖌','塗る','タップ・囲む')+B('gpt','pc',GPT==='pc','本体を塗る',what+'そのもの')+B('gpt','ac',GPT==='ac','装甲を塗る','付けた装甲')
    +GEARCOLS.map(([c,n])=>`<button class="it${GPC===c?' on':''}" data-gpc="${c}" style="min-width:44px"><div class="sw" style="background:${c}"></div>${n}</button>`).join('')+B('gpc','',!GPC,'元の色','塗装を消す','<div class="sw" style="background:linear-gradient(135deg,#6a6c48 50%,#c89a2a 50%)"></div>')+B('gpall',1,false,'全部に塗る',`全部の${what}`);
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">色を選んで「塗る」で${what}をタップ（囲む）と、その${what}だけ塗れます。「本体を塗る／装甲を塗る」で塗る所を切り替えます。左右対称がオンなら反対側も一緒です。どの足回り（履帯・脚・タイヤ）を塗るかは「⛓ 足回り」の「種類」で選んでいる物です</div>`;};
EXTTABS['前後の色']=()=>{const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`;
  const e=CFG.endc||{},cur=EPC,sw=c=>`<div class="sw" style="background:${c||'linear-gradient(135deg,#6a6c48 50%,#c89a2a 50%)'}"></div>`;
  let h=SEP('色を選ぶ')+GEARCOLS.map(([c,n])=>`<button class="it${cur===c?' on':''}" data-epc="${c}" style="min-width:44px">${sw(c)}${n}</button>`).join('')+B('epc','',!cur,'元の色','塗装を消す',sw(null));
  h+=SEP('塗る所')+B('epaint','N',false,'バンパー',e.N?'塗装済み':'元の色',sw(e.N))+B('epaint','C',false,'正面操縦席','全部の操縦室',sw(e.C))+B('epaint','R',false,'後部',e.R?'塗装済み':'元の色',sw(e.R))+B('epaint','all',false,'全部に塗る','前と後ろ')
    +`<button class="it${tool==='cabPaint'?' on':''}" data-tool="cabPaint"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🖌</div>操縦席を1つ<small>タップで塗る</small></button>`;
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">色を選んでから「バンパー」「正面操縦席」「後部」を押すと、その部品の色の付いた部分が塗り替わります（黒い金属やゴムはそのまま）。「操縦席を1つ」では、タップした操縦室の正面操縦席だけを塗れます。「元の色」を選んで押すと塗装が消えます</div>`;};
let EPC='#a03020';
EXTTABS['設置物の色']=()=>{const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`;
  const cur=EPC,sw=c=>`<div class="sw" style="background:${c||'linear-gradient(135deg,#6a6c48 50%,#c89a2a 50%)'}"></div>`;
  let h=SEP('色を選ぶ')+GEARCOLS.map(([c,n])=>`<button class="it${cur===c?' on':''}" data-epc="${c}" style="min-width:44px">${sw(c)}${n}</button>`).join('')+B('epc','',!cur,'元の色','塗装を消す',sw(null));
  h+=SEP('1つずつ')+`<button class="it${tool==='itemPaint'?' on':''}" data-tool="itemPaint"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🖌</div>塗る<small>タップした物</small></button>`;
  h+=SEP('まとめて')+B('ipall','arm',false,'武装','砲塔・銃座・装置')+B('ipall','crane',false,'クレーン・採掘','クレーン・腕・ドリル')+B('ipall','cargo',false,'積荷','コンテナなど')+B('ipall','all',false,'全部の設置物','家具も含む');
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">色を選んでから「塗る」で設置物（砲塔・クレーン・家具など）をタップすると、その1つだけ塗れます。「まとめて」のボタンは、その種類の設置物を全部同じ色にします。色の付いた部分だけが塗り替わり、黒い金属やゴム、灯りはそのまま。「元の色」で塗装を消します。車体そのものの色は「車体の色」で塗ります</div>`;};
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
  pal.querySelectorAll('[data-epc]').forEach(b=>b.onclick=()=>{EPC=b.dataset.epc||null;buildPalette();});
  pal.querySelectorAll('[data-ipall]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}const g=b.dataset.ipall,G=IPAINTG[g];let n=0;pushHist();
    for(const it of items){const d=ITEMS[it.t];if(!d||G&&!G.includes(d.tab))continue;if(EPC)it.pc=ptKeep(EPC,it.pc);else delete it.pc;n++;}
    if(g==='arm'||g==='all')n+=wpnPaintAll(EPC);
    if(!n){toast('その種類の設置物がありません');return;}changed(true);buildPalette();toast(`${n}個を${EPC?'塗りました':'元の色に戻しました'}`);});
  pal.querySelectorAll('[data-epaint]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const g=b.dataset.epaint;CFG.endc=Object.assign({},CFG.endc||{});
    for(const k of g==='all'?['N','C','R']:[g])CFG.endc[k]=ptKeep(EPC,CFG.endc[k])||null;
    if(g==='C'||g==='all')for(const it of items)if(it.cpc)delete it.cpc;
    changed(true);buildPalette();toast(EPC?'塗りました':'元の色に戻しました');});};}
// 装甲の絵（見本の形を小さく描く）
function gearIcon(g,k){const ops=g==='TC'?gearOps('TC',k,0):gearOps(g,k);const P=[];
  if(g==='TC')endsDraw(ops,P,(a,y,b)=>[b*1.6,y*0.9,a<0?a*0.6:a],1);else if(g==='FA')endsDraw(ops,P,(a,y,b)=>[b,y,a*0.8],1);else endsDraw(ops,P,(a,y,b)=>[a*1.8,y*0.6,b*0.6],0.6);
  try{return thumbFromParts(P,g==='TC'?0.8:0,g==='FA'?0.7:0.5,0)}catch(e){return null;}}
EXTTABS['足装甲']=()=>{const md=gearKind(),g=GARMG[md],what={track:'履帯',tire:'タイヤ',leg:'脚'}[md];
  const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,T=(t,ic,n,sm)=>`<button class="it" data-tool="${t}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`;
  let h='';
  h+=SEP(md==='track'?'履帯カバー装甲':md==='tire'?'泥よけ装甲':'脚装甲')+Object.keys(GEARC[g]).map(k=>{const u=gearIcon(g,k);return B('garm',k,tool==='gearArm'&&GSEL[g]===k,GEARL[g][k],'',u?`<img src="${u}" style="width:44px;height:30px;object-fit:contain;display:block;margin:0 auto 2px">`:'');}).join('')
    +B('garmall',1,false,'全部に付ける',`「${GEARL[g][GSEL[g]]}」`)+T('gearArmDel','✕','装甲を外す','タップ・囲む');
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">色は「🎨 塗装」の「足回り」で塗ります。装甲は種類を選んでから${what}をタップすると付き、「装甲を外す」（左の撤去）で外れます。左右対称がオンなら反対側も一緒です。見た目だけで、性能は変わりません</div>`;};
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
  const all=k=>{pushHist();if(gearEdit(k,-30,L+30,-30,W+30))changed(true);buildPalette();};
  pal.querySelectorAll('[data-gpc]').forEach(b=>b.onclick=()=>{GPC=b.dataset.gpc||null;pickTool('gearPaint');buildPalette();});
  pal.querySelectorAll('[data-gpt]').forEach(b=>b.onclick=()=>{GPT=b.dataset.gpt;pickTool('gearPaint');buildPalette();});
  pal.querySelectorAll('[data-gpall]').forEach(b=>b.onclick=()=>all('gpaint'));
  pal.querySelectorAll('[data-garm]').forEach(b=>b.onclick=()=>{GSEL[GARMG[gearKind()]]=b.dataset.garm;pickTool('gearArm');buildPalette();});
  pal.querySelectorAll('[data-garmall]').forEach(b=>b.onclick=()=>all('garm'));
  pal.querySelectorAll('[data-gdist]').forEach(b=>b.onclick=()=>all(b.dataset.gdist));};}
// 置き場所・向き：車体からの距離（履帯とタイヤ）
// 「離す・近づける」は棚に出さない（作者の指示 2026-12-26）。離れた距離の値（o）は、保存した車両のためにそのまま使う
{const _o=EXTTABS['脚の数・長さ'];EXTTABS['脚の数・長さ']=()=>{if(!legMode())return '';const g=legCfg(),B=(a,v,on,n,sm)=>`<button class="it${on?' on':''}" data-${a}="${v}">${n}${sm?`<small>${sm}</small>`:''}</button>`;
  return _o()+SEP('歩くときの高さ')+[-2,-1,0,1,2].map(v=>B('legwh',v,g.wh===v,['低い','やや低い','ふつう','やや高い','高い'][v+2],v?(v>0?'+':'')+v*12+'%':'標準')).join('')
    +SEP('止まったとき')+B('legfold',0,!g.fold,'そのまま','脚で立ったまま')+B('legfold',1,g.fold,'降着する','脚をたたんで下げる')+(g.fold?[1,2,3,4,5].map(v=>B('leglh',v,g.lh===v,['少し','やや','半分','深く','腹ばい'][v-1],v*20+'%下げる')).join(''):'')
    +'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:250px">「降着する」にすると、止まっている間は脚を折りたたんで車体を下げ、走り出すと立ち上がります。「歩くときの高さ」は走るときの車高です。ボタンを押すと、その姿勢を数秒見せます</div>';};}
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
  const set=(fn,msg,k)=>{pushHist();const g=legCfg();CFG.legs=Object.assign({on:legMode()},g);fn(CFG.legs);LEGST.pv={k};changed(true);buildPalette();toast(msg);};
  pal.querySelectorAll('[data-legwh]').forEach(b=>b.onclick=()=>set(g=>g.wh=+b.dataset.legwh,'歩くときの高さを変えました','walk'));
  pal.querySelectorAll('[data-legfold]').forEach(b=>b.onclick=()=>set(g=>g.fold=b.dataset.legfold==='1',b.dataset.legfold==='1'?'止まると脚をたたんで車体を下げます':'止まっても脚で立ったままにします','land'));
  pal.querySelectorAll('[data-leglh]').forEach(b=>b.onclick=()=>set(g=>g.lh=+b.dataset.leglh,'降着の深さを変えました','land'));
  pal.querySelectorAll('[data-legroot]').forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.legroot.split(':'),lim={rh:[-3,6],rl:[0,4],ro:[0,4]}[k],nm={rh:'付け根の高さ',rl:'付け根の長さ',ro:'胴体との距離'}[k];
    set(g=>{g[k]=d==='z'?0:clamp(Math.round(((+g[k]||0)+(+d))*4)/4,lim[0],lim[1]);},nm+'を変えました','walk');});};}
// ---- 足回りの作り直し（作者の希望）：種類／置く・動かす／大きさ・車高／塗装・装甲／エンジン。車高もここで変える ----
{const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,
   T=(t,ic,n,sm)=>`<button class="it" data-tool="${t}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`,
   HELP=t=>`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">${t}</div>`,
   DEL=()=>T(tireMode()?'tireDel':legMode()?'legDel':'trackDel','✕',tireMode()?'タイヤを外す':legMode()?'脚を消す':'履帯を消す','タップ・囲む'),
   ST=(a,b)=>`<div data-keep="1" style="padding:4px 8px;font-size:13px;line-height:1.5;min-width:92px">${a}<br>${b}</div>`,
   GSEL=()=>SEP('足回り')+B('gear','track',!legMode()&&!tireMode(),'履帯','キャタピラ','<div style="font-size:15px;line-height:18px;margin-bottom:2px">⛓</div>')+B('gear','leg',legMode(),'脚','多脚戦車','<div style="font-size:15px;line-height:18px;margin-bottom:2px">🦀</div>')+B('gear','tire',tireMode(),'大型タイヤ','1本ずつ置く','<div style="font-size:15px;line-height:18px;margin-bottom:2px">⚙</div>');
 // 1 種類
 EXTTABS['履帯']=()=>{let h=GSEL();
   if(tireMode()){const c=tireCfg();h+=SEP('タイヤの種類')+Object.entries(TIRET).map(([k,d])=>`<button class="it${c.t===k?' on':''}" data-tiret="${k}">${tireIcon(k)}${d.n}<small>${d.sm}</small></button>`).join('');}
   else if(legMode()){const g=legCfg();h+=SEP('脚の形')+Object.entries(LEGT).map(([k,d])=>B('legt',k,g.t===k,d.n,d.sm)).join('');}
   else h+=SEP('履帯の種類')+Object.entries(TRK).map(([k,d])=>`<button class="it${(CFG.trk||'std')===k?' on':''}" data-trk="${k}"><div class="sw" style="background:#56533f"></div>${d.n}<small>${d.sm}</small></button>`).join('');
   return h+DEL()+HELP('まず「履帯・脚・大型タイヤ」から足回りを選び、その種類を選びます。置く場所は「置く・動かす」、大きさと車高は「大きさ・車高」、色と装甲は「塗装・装甲」で変えます。見た目だけの違いで、性能は同じです');};
 // 2 置く・動かす
 EXTTABS['置き場所']=()=>{let h='';
   if(tireMode()){const c=tireCfg();
     h+=SEP('置く')+ST(c.P?'<b style="color:var(--ac)">自由配置</b>':'標準の配置','タイヤ '+tirePts().length+'本')+T('tireAdd','＋','タイヤを置く','マスをタップ')+DEL()+B('tiresym',TIRESYM?0:1,TIRESYM,'左右対称',TIRESYM?'オン':'オフ')+(c.P?B('tirestd',1,false,'標準に戻す','前後の左右に'):'');
     return h+HELP('「タイヤを置く」で真上の図のマスをタップすると、車軸1本ずつ置けます（車体の下のマスなら下に、車体の外のマスなら横に付きます）。置く大きさは「大きさ・車高」で選びます。「見る」で置いたタイヤをつかんでドラッグすると動かせます。');}
   if(legMode()){const g=legCfg();
     h+=SEP('置く')+ST(g.P?'<b style="color:var(--ac)">自由配置</b>':'標準の配置','脚 '+legGeom().pts.length+'本')+T('legAdd','＋','脚を置く','マスをタップ')+DEL()+B('legsym',LEGSYM?0:1,LEGSYM,'左右対称',LEGSYM?'オン':'オフ')+(g.P?B('legstd',1,false,'標準に戻す','本数で並べる'):'');
     h+=SEP('標準の配置')+[4,6,8].map(n=>B('legn',n,!g.P&&g.n===n,n+'本','並べ直す')).join('');
     h+=SEP('付け根')+B('legat','side',g.at==='side','車体の横','横の面に付ける')+B('legat','under',g.at==='under','車体の下','底から吊り下げる');
     h+=SEP('脚の向き')+T('legAng','↗','向きを変える','付け根をタップ')+LEGANGS.map(a=>B('legangv',a,LEGANG===a,bipT()?(a===0?'前':a>0?'外'+a+'°':'内'+(-a)+'°'):a===0?'横':a>0?'前'+a+'°':'後'+(-a)+'°')).join('')+(bipT()?'':B('legpose',40,false,'カニ・クモ','前脚を斜め前へ')+B('legpose',0,false,'まっすぐ','全部を横へ'));
     h+=SEP(bipT()?'付け根の傾き（太ももの前後）':'付け根の傾き（上下）')+T('legTilt','⤴','傾きを変える','付け根をタップ')+LEGTILTS.map(t=>B('legtiltv',t,LEGTILT===t,bipT()?(t===0?'最初':t>0?'前'+t+'°':'後'+(-t)+'°'):t===0?'水平':t>0?'上'+t+'°':'下'+(-t)+'°')).join('')+B('legtiltall',1,false,'全部に','選んだ傾きで');
     return h+HELP('「脚を置く」で真上の図のマスをタップすると、付け根を置けます（横なら黄色い線のすぐ外、下なら線の内側。置けるマスは緑）。「見る」で付け根をつかんでドラッグすると動かせます。向き・傾きは値を選んでから付け根をタップします');}
   h+=SEP('置く')+ST(customTracks()?'<b style="color:var(--ac)">自由配置</b>':'標準の配置','履帯 '+TK.rows.length+'本')+T('trackAdd','＋','履帯を置く','ドラッグで囲む')+DEL()+T('trackCut','✂','分割する','分けたい所をタップ')+T('trackUnits','≡','等分にする','タップで1〜4');
   h+=SEP('標準の配置')+`<button class="it" id="bTrackAuto"><div style="font-size:15px;line-height:18px;margin-bottom:2px">↺</div>標準に戻す<small>自動の配置</small></button>`+B('trpos','under',!customTracks()&&CFG.under,'車体の下','標準の配置で')+B('trpos','side',!customTracks()&&!CFG.under,'車体の横','標準の配置で')
     +(!customTracks()&&CFG.under?[2,3,4,6].map(n=>B('trrows',n,CFG.rows===n,n+'列','車体の下')).join(''):'');
   return h+HELP('「履帯を置く」で地面をドラッグして四角く囲むと、その長さ・幅の履帯が付きます。「見る」で置いた履帯をつかんでドラッグすると動かせます。「分割する」は分けたい所をタップ、分かれ目をもう一度タップでつながります。「標準の配置」は車体の大きさに合わせて自動で並べます');};
 // 凹凸の追従のばね（作者が2Bを選択 2026-12-18）：自動の上で、柔らかい・ふつう・固いを選ぶ
 const SUSPH=(B,SEP,ST)=>{const cur=SUSP[CFG.susp]?CFG.susp:'std';let h=SEP('ばね（凹凸での伸び縮み）')+ST(SUSP[cur].n,'大きさに合わせて自動＋かたさ')
     +Object.keys(SUSP).map(k=>B('susp',k,cur===k,SUSP[k].n,k==='soft'?'よく沈む・ゆれる':k==='hard'?'あまり動かない':'標準')).join('');
   if(legMode()){const v=lwSlope();h+=ST('水平でいられる坂','前後 約'+v[0]+'°・左右 約'+v[1]+'°（重いほど、荷が偏るほど小さい）');}return h;};
 // 3 大きさ・車高
 EXTTABS['脚の数・長さ']=()=>EXTSIZE();
 const EXTSIZE=()=>{let h='';
   if(tireMode()){const c=tireCfg();
     h+=SEP('車高')+ST('車高 '+effClear().toFixed(2)+'m',c.lift?'自動'+(c.lift>0?'＋':'−')+Math.abs(c.lift)+'m':'タイヤに合わせて自動')+[-3,-2,-1.5,-1,-0.5,-0.25].map(v=>B('tlift',v,c.lift===v,'−'+(-v)+'m','下げる')).join('')+[0,0.25,0.5,1,1.5,2,3,4].map(v=>B('tlift',v,c.lift===v,v?'＋'+v+'m':'自動',v?'持ち上げる':'タイヤに合わせる')).join('');
     h+=SEP('大きさ（直径）')+T('tireSize','⇔','大きさを合わせる','タップで選んだ大きさに')+TIRED.map((v,k)=>B('tired',k,TIRESEL.d===k,String(k+1),'直径'+v+'m')).join('')+B('tireall',1,false,'全部のタイヤに','選んだ大きさ・幅');
     h+=SEP('幅')+TIREWR.map((v,k)=>B('tirew',k,TIRESEL.w===k,TIREWL[k],(TIRED[TIRESEL.d]*v).toFixed(1)+'m')).join('');
     h+=SUSPH(B,SEP,ST);return h+DEL()+HELP('車高はタイヤの大きさに合わせて自動で決まり、「＋」で車体をさらに持ち上げられます（下のタイヤの支柱と横のタイヤの腕が伸びます）。大きさと幅を選んでから「大きさを合わせる」で置いたタイヤをタップするか、「全部のタイヤに」でまとめて変えます。これから置くタイヤもこの大きさになります');}
   if(legMode()){const g=legCfg();
     h+=SEP('車高')+ST('止まっているとき '+effClear().toFixed(2)+'m','脚の大きさ・長さで決まる')+SEP('歩くときの高さ')+[-2,-1,0,1,2].map(v=>B('legwh',v,g.wh===v,['低い','やや低い','ふつう','やや高い','高い'][v+2],v?(v>0?'+':'')+v*12+'%':'標準')).join('');
     h+=SEP('止まったとき')+B('legfold',0,!g.fold,'そのまま','脚で立ったまま')+B('legfold',1,g.fold,'降着する','脚をたたんで下げる')+(g.fold?[1,2,3,4,5].map(v=>B('leglh',v,g.lh===v,['少し','やや','半分','深く','腹ばい'][v-1],v*20+'%下げる')).join(''):'');
     h+=SEP('脚の大きさ')+LEGSZ.map((v,k)=>B('legsz',k,g.sz===k,String(k+1),['小','','中','','特大','巨大','超巨大'][k])).join('');
     ['太もも','すね','足先'].forEach((nm,i)=>{h+=SEP(nm+'の長さ')+LEGLENL.map((l,k)=>B('legl',i+':'+k,g.L[i]===k,l)).join('');});
     {const R=(k,lab,v,unit,steps)=>SEP(lab)+ST(v.toFixed(2)+'m',unit)+steps.map(([d,n,sm])=>B('legroot',k+':'+d,false,n,sm)).join('');
      h+=R('rh','付け根の高さ',g.rh,'ふつう＝0m（上げると車体が低くなる）',[[-1,'−1m','下げる'],[-0.25,'−0.25m','少し下げる'],[0.25,'＋0.25m','少し上げる'],[1,'＋1m','上げる'],['z','ふつう','0m']]);
      h+=R('rl','付け根の長さ',g.rl,'首の筒（0〜4m）',[[-0.25,'−0.25m','短く'],[0.25,'＋0.25m','長く'],[1,'＋1m','長く'],['z','なし','0m']]);
      h+=R('ro','胴体との距離',g.ro,'箱桁でつなぐ（0〜4m）',[[-0.25,'−0.25m','内へ'],[0.25,'＋0.25m','外へ'],[1,'＋1m','外へ'],['z','くっつける','0m']]);}
     h+=SUSPH(B,SEP,ST);return h+DEL()+HELP('脚の車高は、脚の大きさ・長さ・付け根の傾きで自動で決まり、「歩くときの高さ」で上げ下げできます。「降着する」にすると、止まっている間は脚をたたんで車体を下げます。ボタンを押すと、その姿勢を数秒見せます');}
   const ec=effClear(),mn=clrMin();
   h+=SEP('車高')+ST('車高 '+ec.toFixed(2)+'m','いちばん低く '+mn.toFixed(2)+'m')+B('clrset',-1,ec<=mn+0.005,'いちばん低く',mn.toFixed(2)+'m')+B('clr',-0.5,false,'−0.5m','下げる')+B('clr',-0.1,false,'−0.1m','少し下げる')+B('clr',0.1,false,'＋0.1m','少し上げる')+B('clr',0.5,false,'＋0.5m','上げる')
     +[0.25,0.5,1,1.5,2,3,4].map(v=>B('clrset',v,Math.abs(CFG.clear-v)<0.01,v+'m','車台の底')).join('');
   h+=SEP('転輪の大きさ（全部の履帯）')+T('trackSize','◎','1本ずつ変える','タップで切替')+[0.2,0.28,0.36,0.45,0.55,0.65,0.75,1,1.5].map(v=>B('trkrall',v,!customTracks()&&Math.abs(CFG.wr-v)<0.01,'直径'+(v*2).toFixed(1)+'m')).join('');
   h+=SEP('履帯の幅（全部の履帯）')+T('trackWidth','↔','1本ずつ変える','タップで切替')+TRW.concat([]).map(v=>B('trkwall',v,!customTracks()&&Math.abs(CFG.tw-v)<0.01,v+'m')).join('');
   h+=SUSPH(B,SEP,ST);return h+DEL()+HELP('車高は車台の底の高さです。横の履帯は地面から0.1mまで、車体の下の履帯は履帯の上の部分が車体に隠れるところまで下げられます。転輪の大きさと履帯の幅は、全部の履帯をまとめて変えるか、「1本ずつ変える」で履帯をタップします（低い履帯は支柱で車体の底につながります）');};
 TABL['履帯']='種類';TABL['置き場所']='置く・動かす';TABL['脚の数・長さ']='大きさ・車高';
 const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
   const go=(fn,msg)=>{pushHist();fn();changed(true);buildPalette();if(msg)toast(msg);};
   pal.querySelectorAll('[data-susp]').forEach(b=>b.onclick=()=>go(()=>{const k=b.dataset.susp;if(k==='std')delete CFG.susp;else CFG.susp=k;},`ばねを「${SUSP[b.dataset.susp].n}」にしました`+(b.dataset.susp==='soft'?'（凹凸で大きく沈み、車体がゆっくり傾きます）':b.dataset.susp==='hard'?'（足回りはあまり動かず、車体がすぐ傾きます）':'')));
   pal.querySelectorAll('[data-clr]').forEach(b=>b.onclick=()=>go(()=>{const mn=clrMin(),cur=effClear();CFG.clear=Math.round(clamp(cur+(+b.dataset.clr),mn,9)*100)/100;if(CFG.clear<clrOld()-0.005)CFG.clearLow=true;else delete CFG.clearLow;},null));
   pal.querySelectorAll('[data-clrset]').forEach(b=>b.onclick=()=>go(()=>{CFG.clear=+b.dataset.clrset<0?clrMin():+b.dataset.clrset;if(CFG.clear<clrOld()-0.005)CFG.clearLow=true;else delete CFG.clearLow;},null));
   pal.querySelectorAll('[data-clr],[data-clrset]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{const mn=clrMin();toast(`車高を ${effClear().toFixed(2)}m にしました`+(CFG.clear<mn-0.005?`（これより低くはできません：${mn.toFixed(2)}m）`:''));},60)));
   pal.querySelectorAll('[data-tlift]').forEach(b=>b.onclick=()=>go(()=>{CFG.tires=Object.assign({},tireCfg(),{on:true,lift:+b.dataset.tlift});},+b.dataset.tlift>0?`車体をタイヤの上から ${b.dataset.tlift}m 持ち上げました`:+b.dataset.tlift<0?`車体を ${-b.dataset.tlift}m 下げました（タイヤの上の部分が車体に隠れます。地面から0.15mより低くはなりません）`:'車高をタイヤに合わせた高さに戻しました'));
   pal.querySelectorAll('[data-tireall]').forEach(b=>b.onclick=()=>go(()=>{const c=tireCfg(),P=(c.P||tireStdCells()).map(p=>Object.assign({},p,{d:tireSelD(),w:tireSelW()}));CFG.tires=Object.assign({},c,{on:true,P});},`全部のタイヤを大きさ${TIRESEL.d+1}（直径${tireSelD()}m）にしました`));
   pal.querySelectorAll('[data-trpos]').forEach(b=>b.onclick=()=>go(()=>{CFG.trackCustom=false;CFG.tracks=[];CFG.under=b.dataset.trpos==='under';},b.dataset.trpos==='under'?'履帯を標準の配置で車体の下に並べました':'履帯を標準の配置で車体の横に付けました'));
   pal.querySelectorAll('[data-trrows]').forEach(b=>b.onclick=()=>go(()=>{CFG.rows=+b.dataset.trrows;},`車体の下の履帯を ${b.dataset.trrows}列にしました（幅が足りないときは少なくなります）`));
   pal.querySelectorAll('[data-trkrall]').forEach(b=>b.onclick=()=>go(()=>{const v=+b.dataset.trkrall;CFG.wr=v;if(customTracks())CFG.tracks.forEach(T=>delete T.r);},`全部の履帯の転輪を 直径${(+b.dataset.trkrall*2).toFixed(1)}m にしました`));
   pal.querySelectorAll('[data-trkwall]').forEach(b=>b.onclick=()=>{const v=+b.dataset.trkwall;let skip=0;go(()=>{CFG.tw=v;if(customTracks()){for(const T of CFG.tracks){const c=(T.z0+T.z1)/2,side=Math.abs(c)>W/2,o={z0:T.z0,z1:T.z1};
       if(side){if(c<0){T.z0=T.z1-v;}else{T.z1=T.z0+v;}}else{T.z0=c-v/2;T.z1=c+v/2;}
       if(CFG.tracks.some(U=>U!==T&&Math.min(U.x0,U.x1)<Math.max(T.x0,T.x1)&&Math.max(U.x0,U.x1)>Math.min(T.x0,T.x1)&&U.z0<T.z1&&U.z1>T.z0)){T.z0=o.z0;T.z1=o.z1;skip++;}}}},null);
     toast(`全部の履帯の幅を ${v}m にしました`+(skip?`（${skip}本は隣の履帯に当たるのでそのまま）`:''));});};}
// ---- 大型ブロックのタブ ----
const BKICON={};function bkIcon(k){if(BKICON[k]!==undefined)return BKICON[k];const IT={qcol:[0,0,1],tcol:[0,0,1],qsph:[0,0,1],ifil:[0,0,1],icol:[0,0,-1],icorner:[0,0,-1]};const cg=BKT[k]&&BKT[k].g==='円・扇・カーブ';const B={s:k,o:[L/2,-FY,W/2],n:[0,1,0],t:cg?[0,0,1]:(IT[k.replace(/_r$/,'').replace(/_h$/,'')]||[1,0,0]),a:1,b:1,h:cg?0.4:1,f:false};let u=null;
  try{u=thumbFromParts([partOf(bkFaces(B,'#9a9470'))],0,cg?0.3:0.5,0);}catch(e){}return BKICON[k]=u;}
EXTTABS['ブロック']=()=>{const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,T=(t,ic,n,sm)=>`<button class="it" data-tool="${t}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`;
  const Z=(k,n)=>SV(n,BKS[k]+'m')+`<button class="it" data-bkz="${k},-1">−<small>小さく</small></button><button class="it" data-bkz="${k},1">＋<small>大きく</small></button>`;
  let h='';for(const g of BKGROUPS)h+=SEP(g)+Object.keys(BKT).filter(k=>BKT[k].g===g).map(k=>{const u=bkIcon(k);return B('bks',k,tool==='blkAdd'&&BKS.s===k,BKT[k].n,'',u?`<img src="${u}" style="width:40px;height:30px;object-fit:contain;display:block;margin:0 auto 2px">`:'');}).join('');
  h+=SEP('大きさ')+Z('a','横')+Z('b','縦')+Z('h','厚み')+SEP('水平に回す（左右）')+SV('水平',(BKS.yr||0)+'°')+`<button class="it" data-bkyr="-45">⟲<small>45°</small></button><button class="it" data-bkyr="-15">↶<small>15°</small></button><button class="it" data-bkyr="15">↷<small>15°</small></button><button class="it" data-bkyr="45">⟳<small>45°</small></button>`
    +SEP('垂直に回す（起こす・倒す）')+SV('垂直',(BKS.xr||0)+'°')+`<button class="it" data-bkxr="-45">⇡<small>45°</small></button><button class="it" data-bkxr="-15">↑<small>15°</small></button><button class="it" data-bkxr="15">↓<small>15°</small></button><button class="it" data-bkxr="45">⇣<small>45°</small></button>`
    +SEP('面の上でひねる')+SV('ひねり',BKS.r+'°')+`<button class="it" data-bkr="-45">⟲<small>45°</small></button><button class="it" data-bkr="45">⟳<small>45°</small></button><button class="it" data-bkr0="1">↺<small>回すのを元に</small></button>`
    +B('bkmir',1,BKS.mir,'左右対称',BKS.mir?'反対側にも貼る':'片側だけ')+SNAPBTNS();
  h+=SEP('見た目')+Object.keys(BKK).map(k=>B('bkk',k,BKS.k===k,BKK[k],'',bkkIc(k))).join('');
  h+=SEP('細部（いくつでも）')+Object.keys(BKDT).map(k=>B('bkdt',k,BKS.d.includes(k),BKDT[k],BKS.d.includes(k)?'付ける':'なし')).join('')+B('bkdt','',false,'細部を外す','全部なし');
  h+=SEP('貼った物を変える')+T('blkPaint','🖌','塗り直す','見た目・細部')+T('blkSize','⤢','形を合わせる','今の形・大きさに')+T('blkDel','✕','外す','タップ');
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">形を選んで、車両の壁・屋根・貼ったブロックの面をタップすると、そこに貼り付きます（面に沿って外へ厚みが出ます）。大きさ・向き・見た目は「形と色」の小窓で選びます。色は「塗装」で、付けた部品の分類を選んで塗ります。外すのは「撤去」です</div>`;};
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
  pal.querySelectorAll('[data-bks]').forEach(b=>b.onclick=()=>{bkPickShape(b.dataset.bks);pickTool('blkAdd');buildPalette();});
  pal.querySelectorAll('[data-bkz]').forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.bkz.split(',');let i=BKSZ.indexOf(BKS[k]);if(i<0){const S=+d>0?BKSZ.filter(v=>v>BKS[k]):BKSZ.filter(v=>v<BKS[k]).reverse();if(S.length)BKS[k]=S[0];}else BKS[k]=BKSZ[clamp(i+(+d),0,BKSZ.length-1)];if(!['blkSize'].includes(tool))pickTool('blkAdd');buildPalette();});
  pal.querySelectorAll('[data-bkr]').forEach(b=>b.onclick=()=>{BKS.r=((BKS.r+(+b.dataset.bkr))%360+360)%360;pickTool('blkAdd');buildPalette();});
  const W2=a=>((a+180)%360+360)%360-180;
  pal.querySelectorAll('[data-bkyr]').forEach(b=>b.onclick=()=>{BKS.yr=W2((BKS.yr||0)+(+b.dataset.bkyr));pickTool('blkAdd');buildPalette();});
  pal.querySelectorAll('[data-bkxr]').forEach(b=>b.onclick=()=>{BKS.xr=W2((BKS.xr||0)+(+b.dataset.bkxr));pickTool('blkAdd');buildPalette();});
  pal.querySelectorAll('[data-bkr0]').forEach(b=>b.onclick=()=>{BKS.r=0;BKS.yr=0;BKS.xr=0;pickTool('blkAdd');buildPalette();});
  pal.querySelectorAll('[data-bkmir]').forEach(b=>b.onclick=()=>{BKS.mir=!BKS.mir;buildPalette();});
  pal.querySelectorAll('[data-bkk]').forEach(b=>b.onclick=()=>{BKS.k=b.dataset.bkk;buildPalette();});
  pal.querySelectorAll('[data-bkdt]').forEach(b=>b.onclick=()=>{const k=b.dataset.bkdt;if(!k)BKS.d=[];else if(BKS.d.includes(k))BKS.d=BKS.d.filter(x=>x!==k);else BKS.d.push(k);buildPalette();});
  pal.querySelectorAll('[data-bkc]').forEach(b=>b.onclick=()=>{BKS.c=b.dataset.bkc||null;buildPalette();});};}
EXTTABS['ブロックの色']=()=>{const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`;
  return SEP('ブロックの色')+GEARCOLS.map(([c,n])=>`<button class="it${BKS.c===c?' on':''}" data-bkc="${c}" style="min-width:44px"><div class="sw" style="background:${c}"></div>${n}</button>`).join('')+B('bkc','',!BKS.c,'外壁の色','車体と同じ','<div class="sw" style="background:linear-gradient(135deg,#9a9470 50%,#6a6c48 50%)"></div>')
    +`<button class="it" data-tool="blkColor"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🖌</div>ブロックを塗る<small>タップ</small></button><button class="it" data-bkcall="1">全部に塗る<small>貼った全部のブロック</small></button>`
    +`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">色を選んで「ブロックを塗る」で貼ったブロックをタップすると、その色になります（左右対称がオンなら反対側も）。選んだ色は、これから貼るブロックにも使います。「外壁の色」は車体と同じ色です</div>`;};
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal||editMode!=='ext'||palTab.ext!=='ブロックの色')return;
  pal.querySelectorAll('[data-bkc]').forEach(b=>b.onclick=()=>{BKS.c=b.dataset.bkc||null;const ks=BKLAST&&Array.isArray(CFG.bk)?BKLAST.ks.filter(k=>CFG.bk[k]):[];
    if(ks.length){pushHist();for(const k of ks){if(BKS.c)CFG.bk[k].c=BKS.c;else delete CFG.bk[k].c;}changed(true);}pickTool('blkColor');buildPalette();});
  pal.querySelectorAll('[data-bkcall]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}if(!Array.isArray(CFG.bk)||!CFG.bk.length){toast('貼ったブロックがありません');return;}
    pushHist();for(const o of CFG.bk){if(BKS.c)o.c=BKS.c;else delete o.c;}changed(true);toast(`ブロック${CFG.bk.length}個を塗りました`);});};}
const tabShown=n=>true;
{const _st=switchTab;switchTab=function(n){_st(n);renderLvBar();};}
// 古いセーブや前の画面の小分類の名前を、新しい名前に直す
{const MOVED={'前後':'バンパー','壁の形':'ブロック','外壁の見本':'ブロック'};for(const m of['ext','int'])if(MOVED[palTab[m]])palTab[m]=MOVED[palTab[m]];}
// 部品の絵（ゲームの部品そのものを描く）
{const _et=edgeThumb;edgeThumb=function(k){const E=EDGET[k];if(!E)return _et(k);
  const g={n:[0,0,1],a:[-0.5,0],b:[0.5,0]},wall=parts=>parts.push(edgeBox(g,-0.04,0.14,0,CABH,CAB,{top:CABT},0));
  try{
    // 外壁の取り付け部品：2マス分の壁に付けたところ
    if(E.layer==='skin'&&E.warm){const W0=WARM[E.warm]||{},full=W0.cat==='lift';const parts=[];const y0=full?0:CABH/3-0.02,y1=full?CABH:CABH*2/3+0.02;
      for(const x of(full?[0]:[-1,0])){const g2={n:[0,0,1],a:[x-(full?0.5:0),0],b:[x+(full?0.5:1),0]};const ps=[];wsDraw(ps,g2,0,null,null,null,full?[[E.warm],[E.warm],[E.warm]]:[[],[E.warm],[]]);
        parts.push(edgeBox(g2,-0.04,0.12,y0,y1,'#a8a294',{top:CABT},0));for(const p of ps){const f=p.faces.filter(f=>f.fc[1]>y0-0.6&&f.fc[1]<y1+(full?3:1.5));if(f.length)parts.push({faces:f});}}
      return thumbFromParts(parts,0,CABH/2,0);}
    // 壁の形：3段とも同じ形・出っぱり1マス
    if(E.wshape!=null&&!E.wlvOnly){const parts=[];wall(parts);wsDraw(parts,g,0,{s:[E.wshape,E.wshape,E.wshape],l:[3,3,3],sm:0},null,null,[[],[],[]]);return thumbFromParts(parts,0,CABH/2,0);}
    // 外壁の見本：前の面に付けたところ
    if(E.wpreset&&WPRESETS[E.wpreset]){const P=WPRESETS[E.wpreset].f('front',0),parts=[];wall(parts);wsDraw(parts,g,0,{s:P.s,l:P.l,sm:P.sm},null,null,P.a);return thumbFromParts(parts,0,CABH/2,0);}
  }catch(err){console.error(err);}
  return _et(k);};}
// バンパー・後部・正面操縦席の絵
function endsThumb(gk,st){const key='ends2_'+gk+st;if(THUMB[key])return THUMB[key];const parts=[];
  // 正面操縦席とバンパーは、外側の面（窓や飾り）が手前に見える向きで描く（作者の指摘 2026-12-16）
  try{if(gk==='C'){parts.push(boxPart(0,0,-1,0.1,CABH,1,CAB));endsDraw(endsOps('C',st),parts,(a,y,b)=>[-b,y,1-endsA(a,2)],0.8);}
    else{const N=gk==='N';parts.push(boxPart(1.4,0.3,-1.6,0,1.05,1.6,CAB));endsDraw(endsOps(gk,st),parts,(a,y,b)=>[-b,y<0.5?Math.max(0.02,y*0.6/0.5):0.6+(y-0.5),N?1.6-endsA(a,3.2):endsA(a,3.2)-1.6],0.9);}
    return THUMB[key]=thumbFromParts(parts,0,0.6,0);}catch(err){console.error(err);return null;}}
{const _bp=buildPalette;buildPalette=function(){if(editMode==='ext'&&!tabShown(palTab.ext))palTab.ext='履帯';
  // 操作のたびにパレットを作り直しても、見ていた位置（部品の段・小窓・小分類の列）がずれないようにする
  const key=editMode+':'+palTab[editMode],q=id=>document.getElementById(id),its=q('items'),ab=q('adjBody'),ts=document.querySelector('#tabs .ts'),tg=document.querySelector('#tabs .tg');
  const same=PALSCR.key===key,sv=same?{i:its?its.scrollTop:0,a:ab?ab.scrollTop:0,t:ts?ts.scrollLeft:0,g:tg?tg.scrollLeft:0}:null;
  _bp();if(editMode==='ext'&&!tabShown(palTab.ext))return;palPost();PALSCR.key=editMode+':'+palTab[editMode];
  if(sv&&PALSCR.key===key){const its2=q('items'),ab2=q('adjBody'),ts2=document.querySelector('#tabs .ts'),tg2=document.querySelector('#tabs .tg');if(its2)its2.scrollTop=sv.i;if(ab2)ab2.scrollTop=sv.a;if(ts2)ts2.scrollLeft=sv.t;if(tg2)tg2.scrollLeft=sv.g;itScrollUpd();}
  else{const its2=q('items');if(its2)its2.scrollTop=0;itScrollUpd();}};}
const PALSCR={key:''};
// ---- 置く前に回す：大型ブロックは貼った直後に小さな吹き出しが出て、45°ずつ回してから決める（✕で取り消し）。左の「向き」でも次に貼る向きを回せる ----
let BKLAST=null;
{const _bt=bkTap;bkTap=function(x,y){if(tool!=='blkAdd'){BKLAST=null;return _bt(x,y);}
  const h=editable()?bkHit(x,y):null,n0=Array.isArray(CFG.bk)?CFG.bk.length:0;_bt(x,y);const n1=Array.isArray(CFG.bk)?CFG.bk.length:0;
  BKLAST=h&&n1>n0?{P:h.P,n:h.n,ks:[...Array(n1-n0).keys()].map(k=>n0+k)}:null;};}
// 見た目・色・細部を選んだとき、貼ったばかりのブロック（向きを決める前）にもすぐ反映する。そうでなければ「塗り直す」を案内する
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal||editMode!=='ext'||palTab.ext!=='ブロック')return;
  pal.querySelectorAll('[data-bkk],[data-bkdt],[data-bkwr]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{
    const ks=BKLAST&&Array.isArray(CFG.bk)?BKLAST.ks.filter(k=>CFG.bk[k]):[];
    if(ks.length){pushHist();for(const k of ks){const B=CFG.bk[k];B.k=BKS.k;if(BKS.wr&&BKS.wr.some(v=>v))B.wr=BKS.wr.slice();else delete B.wr;if(BKS.d&&BKS.d.length)B.d=BKS.d.slice();else delete B.d;delete B._0;bk0(B);}changed(true);toast('貼ったブロックに反映しました');}
    else if(tool!=='blkPaint')toast('これから貼るブロックに使います。貼ってあるブロックを変えるときは「塗り直す」でタップしてください');},0)));};}
function bkTurn(d){BKS.r=((BKS.r+d)%360+360)%360;if(BKLAST&&CFG.bk&&CFG.bk[BKLAST.ks[0]]){const B=CFG.bk[BKLAST.ks[0]];B.t=bkMake(BKLAST.P,BKLAST.n).t;
    if(BKLAST.ks[1]!=null&&CFG.bk[BKLAST.ks[1]])CFG.bk[BKLAST.ks[1]].t=bkMirror(B).t;for(const k of BKLAST.ks)if(CFG.bk[k]){delete CFG.bk[k]._0;bk0(CFG.bk[k]);}changed(true);}
  if(palTab.ext==='ブロック')buildPalette();toast(`向き ${BKS.r}°`);}
{const el=document.createElement('div');el.id='bkConf';el.className='panel';el.innerHTML='<div class="why">向きを決めてください</div><div class="row2"><button data-bt="-45">⟲45°</button><button data-bt="45">⟳45°</button><button class="ok" data-bt="ok">✓ 決定</button><button data-bt="no">✕</button></div>';document.body.appendChild(el);
  el.querySelectorAll('[data-bt]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.bt;
    if(v==='ok'){BKLAST=null;}else if(v==='no'){if(BKLAST&&CFG.bk){pushHist();CFG.bk=CFG.bk.filter((o,k)=>!BKLAST.ks.includes(k));changed(true);toast('貼ったブロックを取り消しました');}BKLAST=null;}else bkTurn(+v);});}
{const _uc=updateConfirm;updateConfirm=function(){_uc();const el=document.getElementById('bkConf');if(!el)return;
  if(!BKLAST||tool!=='blkAdd'||editMode!=='ext'||!CFG.bk||!CFG.bk[BKLAST.ks[0]]){el.style.display='none';return;}
  const o=CFG.bk[BKLAST.ks[0]].o,sp=projPt(vtx([o[0]-L/2,o[1]+FY+0.8,o[2]-W/2]));if(!sp){el.style.display='none';return;}
  el.style.display='flex';el.style.left=clamp(sp[0],130,CW-130-(SCX?UIL.w:0))+'px';el.style.top=clamp(sp[1],120,CH-90)+'px';};}
// 調整の小窓：パレットの上に浮かぶ。見出しを引くと動かせる。開け閉めと場所は覚えておく
const ADJ={open:true,dx:0,dy:0};try{Object.assign(ADJ,JSON.parse(localStorage.getItem(UIL.on?'crawlerAdjWinL':'crawlerAdjWin')||'{}'));}catch(e){}
function adjSave(){try{localStorage.setItem(UIL.on?'crawlerAdjWinL':'crawlerAdjWin',JSON.stringify(ADJ));}catch(e){}}
// 場所のずれ（ADJ.dx・dy）は画面のドット。縮めたメニューの中では、その分だけ割る
function adjPos(){const w=document.getElementById('adjWin');if(w)w.style.transform=`translate(${ADJ.dx/winK('pal')}px,${ADJ.dy/winK('pal')}px)`;}
function adjWinEnsure(){let w=document.getElementById('adjWin');if(w)return w;const pal=document.getElementById('pal');
  w=document.createElement('div');w.id='adjWin';w.innerHTML='<div class="ah"><span class="ag">⠿</span><b class="at">⚙ 調整</b><button class="ax">✕</button></div><div id="adjBody"></div>';pal.appendChild(w);
  w.querySelector('.ax').onclick=e=>{e.stopPropagation();ADJ.open=false;adjSave();buildPalette();};
  const pos=adjPos;pos();
  let dr=null;const hd=w.querySelector('.ah');
  hd.addEventListener('pointerdown',w._grab=e=>{if(e.target.closest('.ax'))return;const f=!w.dataset.lay&&PD.fix.adjWin;if(f){ADJ.dx+=f[0];ADJ.dy+=f[1];delete PD.fix.adjWin;pdApply();pos();}dr={x:e.clientX,y:e.clientY,dx:ADJ.dx,dy:ADJ.dy,id:e.pointerId,r:w.getBoundingClientRect(),tap:!!e.target.closest('.ah')};hd.setPointerCapture(e.pointerId);e.preventDefault();});
  hd.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;if(!dr.mv){if(Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<PDTAP)return;dr.mv=true;}if(w.dataset.lay)return;/* 配置の画面で置いた物は、引いても動かさない */const p=UIL.on?{top:innerHeight+2,bottom:0}:pal.getBoundingClientRect(),r=dr.r,up=UIL.on||r.bottom<=p.top+2;/* 画面の中で、パレットに重ならない所まで */ADJ.dx=dr.dx+clamp(e.clientX-dr.x,Math.min(0,WM_-r.left),Math.max(0,innerWidth-WM_-r.right));ADJ.dy=dr.dy+clamp(e.clientY-dr.y,Math.min(0,(up?WM_:p.bottom+8)-r.top),Math.max(0,(up?p.top-8:innerHeight-WM_)-r.bottom));pos();});
  const end=e=>{if(dr&&e.pointerId===dr.id){const tap=dr.tap&&!dr.mv&&e.type==='pointerup';dr=null;if(tap){adjSave();winTap('adjWin',e);return;}if(UIL.on&&Math.abs(ADJ.dx)<30&&Math.abs(ADJ.dy)<30){ADJ.dx=ADJ.dy=0;pos();}adjSave();}};hd.addEventListener('pointerup',end);hd.addEventListener('pointercancel',end);
  return w;}
function palPost(){const pal=document.getElementById('pal'),its=document.getElementById('items'),op=document.getElementById('opts'),hb=document.getElementById('palHelp');if(!its||!op)return;
  // 各種の調整（大きさ・段・色・切り替えなど）は、タブの中ではなく「調整」の小窓へ。部品を選ぶボタンだけがタブに残る
  const aw=adjWinEnsure(),ab=document.getElementById('adjBody');ab.innerHTML='';
  {const KEEP='[data-tool],[data-nose],[data-rear],[data-cabf],[data-trk],[data-legt],[data-tiret],[data-bks],[data-preset],[data-tmpl],[data-garm],[data-gear],[data-acc],[data-keep],#bGarage2';
   const isSep=e=>/vertical-rl/.test(e.getAttribute('style')||''),isHelp=e=>e.tagName==='DIV'&&/max-width/.test(e.getAttribute('style')||'')&&/var\(--dim\)/.test(e.getAttribute('style')||'');
   let sep=null,sepCopied=false;
   const PAINTT=editMode==='int'&&palTab.int==='塗装'||editMode==='ext'&&['塗装','模様','ブロックの色','足回りの色','前後の色','設置物の色','床・幌の色','装甲の色'].includes(palTab.ext);
   for(const e of [...its.children]){if(isSep(e)){sep=e;sepCopied=false;continue;}if(isHelp(e))continue;
     if((UIL.bp?e.matches('[data-tool]')&&PAINTT:PAINTT)||e.matches(KEEP)&&!(e.dataset.tool==='afShape'))continue;
     if(sep&&!sepCopied){const h=document.createElement('div');h.className='ahd';h.textContent=sep.textContent;ab.appendChild(h);sepCopied=true;}
     ab.appendChild(e);}
   // 中身がなくなった区切りは消す
   const ch=[...its.children];ch.forEach((e,q)=>{if(!isSep(e))return;let k=q+1;while(k<ch.length&&!isSep(ch[k])&&isHelp(ch[k]))k++;if(k>=ch.length||isSep(ch[k]))e.remove();});
   if(!its.querySelector(':scope>:not(div)')){const m=document.createElement('div');m.className='amsg';m.textContent=UIL.bp?(palTab[editMode]==='最近'?'使った家具が、ここに並びます':'ここは「形と色」のボタンで変えます'):'このタブは「形と色」の小窓で設定します';its.prepend(m);}}
  const nAdj=ab.querySelectorAll('button,label,input').length;
  // 部品がなく調整だけのタブ（大きさ・車高など）に移ったときは、小窓を自動で開く
  if(nAdj&&PALSCR.key!==editMode+':'+palTab[editMode]&&(UIL.bp?!its.querySelector('button,label'):!its.querySelector(':scope>button:not([data-tool]),:scope>label')))ADJ.auto=!ADJ.open||!!ADJ.auto,ADJ.open=true;
  else if(UIL.bp&&ADJ.auto&&PALSCR.key!==editMode+':'+palTab[editMode])ADJ.open=ADJ.auto=false;// 組み立て画面：棚に部品のない分類だけ自動で開き、ほかの分類へ移ったら閉じる（自分で開いた物は閉じない）
  if(nAdj){const t=document.createElement('button');t.className='it qa'+(ADJ.open?' on':'');t.innerHTML=`⚙ 調整<small>${ADJ.open?'小窓を閉じる':'小窓を開く'}</small>`;t.onclick=e=>{e.stopPropagation();ADJ.open=!ADJ.open;adjSave();buildPalette();};op.appendChild(t);}
  aw.querySelector('.at').textContent='⚙ 調整：'+((TABL[palTab[editMode]]||palTab[editMode])||'');
  aw.style.display=nAdj&&ADJ.open&&!pal.classList.contains('hidden')?'flex':'none';
  {const op2=op.querySelectorAll('.qa');if(op2.length>1)for(let q=0;q<op2.length-1;q++)op2[q].remove();}
  // 説明の文は「？ 使い方」で開く
  const hs=[...its.querySelectorAll(':scope>div')].filter(d=>/max-width/.test(d.getAttribute('style')||'')&&/var\(--dim\)/.test(d.getAttribute('style')||''));
  const txt=hs.length?hs.map(d=>d.innerHTML).join('<br>'):(hb.dataset.keep||'');hs.forEach(d=>d.remove());hb.dataset.keep=txt;
  hb.classList.remove('show');hb.innerHTML=txt;
  op.querySelectorAll('.qh').forEach(x=>x.remove());if(txt){const q=document.createElement('button');q.className='it qh';q.innerHTML='？<small>使い方</small>';q.onclick=e=>{e.stopPropagation();hb.classList.toggle('show');};op.appendChild(q);}
  // 部品の絵を付ける（バンパー・後部・正面操縦席）
  its.querySelectorAll('[data-nose],[data-rear],[data-cabf]').forEach(b=>{const gk=b.dataset.nose!=null?'N':b.dataset.rear!=null?'R':'C',st=b.dataset.nose||b.dataset.rear||b.dataset.cabf;
    if(!ENDSC[gk][st]&&!(typeof ENX==='object'&&ENX[gk]&&ENX[gk][st]))return;const u=endsThumb(gk,st);const ic=b.querySelector('div');if(u&&ic)ic.outerHTML=`<img src="${u}">`;});
  // 脚の形と履帯の種類の絵（横から見た形）
  its.querySelectorAll('[data-legt]').forEach(b=>{const T=LEGT[b.dataset.legt];if(!T||b.querySelector('svg'))return;let a=0,x=0,y=0;const pts=[[0,0]];T.ang.forEach((d,q)=>{a+=d;x+=Math.cos(a*Math.PI/180)*T.len[q];y+=Math.sin(a*Math.PI/180)*T.len[q];pts.push([x,y]);});
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mnx=Math.min(...xs,-0.6),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys,0.4),k=Math.min(46/(mxx-mnx),30/(mxy-mny));
    const P=p=>[(8+(p[0]-mnx)*k).toFixed(1),(5+(mxy-p[1])*k).toFixed(1)];let sv=`<rect x="${P([-0.6,0.4])[0]-6}" y="${P([0,0.4])[1]-2}" width="${0.9*k+6}" height="${0.8*k}" rx="2" fill="#5a5848" stroke="#222"/>`;
    for(let q=0;q<3;q++){const [x1,y1]=P(pts[q]),[x2,y2]=P(pts[q+1]);sv+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="${(T.w[q]*7+2).toFixed(1)}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${T.col}" stroke-width="${(T.w[q]*7).toFixed(1)}" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="${(T.w[q]*3).toFixed(1)}" fill="#3a3a32"/>`;}
    const [fx,fy]=P(pts[3]);sv+=T.foot==='wheel'?`<circle cx="${fx}" cy="${fy}" r="5" fill="#2a2826" stroke="#888"/>`:T.foot==='pad'?`<rect x="${fx-6}" y="${fy-2}" width="12" height="4" fill="#3a3a32"/>`:`<path d="M${fx-5} ${fy+1} L${fx} ${fy-3} L${fx+6} ${fy+2}" stroke="#2a2826" stroke-width="2.5" fill="none"/>`;
    b.insertAdjacentHTML('afterbegin',`<svg width="62" height="40" viewBox="0 0 62 40">${sv}</svg>`);});
  its.querySelectorAll('[data-trk]').forEach(b=>{const d=TRK[b.dataset.trk];if(!d)return;const wf=d.wf||1,sh=d.sh||1,n=Math.max(3,Math.round(5/wf)),r=Math.min(6.5,3.2*wf+1.2),fr=d.fr||'#56533f',top=sh>1.2?6:12,ih=d.ih?Math.max(18,34-d.ih*12):26;
    let sv=`<path d="M6 ${ih} Q4 33 12 34 H50 Q58 33 56 ${top+6} Q54 ${top-2} 46 ${top} H16 Q7 ${top+2} 6 ${ih}Z" fill="#2b2825" stroke="#111" stroke-width="1.2"/><rect x="12" y="${top+5}" width="38" height="6" fill="${fr}"/>`;
    for(let q=0;q<n;q++)sv+=`<circle cx="${(14+q*(34/(n-1))).toFixed(1)}" cy="${(33-r).toFixed(1)}" r="${r.toFixed(1)}" fill="#5a574a" stroke="#1a1816"/>`;
    sv+=`<circle cx="51" cy="${top+6}" r="5" fill="${fr}" stroke="#111"/>`;if(d.n==='ゴム履帯')sv=sv.replace('#2b2825','#1a1a1a');
    const sw=b.querySelector('.sw');if(sw)sw.outerHTML=`<svg width="62" height="40" viewBox="0 0 62 40">${sv}</svg>`;});
  // 部品が2段に収まらないときは、右に「▲▼」を出して1段ずつ送る（指で上へ引くと家具を床へ運べるので、上下のスクロールは指では行わない）
  {let sc=document.getElementById('itScroll');if(!sc){sc=document.createElement('div');sc.id='itScroll';sc.innerHTML='<button data-sd="-1">▲</button><span></span><button data-sd="1">▼</button>';document.getElementById('palR').appendChild(sc);
     sc.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{const i=document.getElementById('items');const R=itRows(i),d=+b.dataset.sd,t=d>0?R.find(y=>y>i.scrollTop+6):[...R].reverse().find(y=>y<i.scrollTop-6);i.scrollTo({top:t==null?(d>0?i.scrollHeight:0):t,behavior:'smooth'});setTimeout(itScrollUpd,350);});
     its.addEventListener('scroll',()=>itScrollUpd(),{passive:true});}
   itScrollUpd();}
  // 壁の形と外壁の見本も、記号の代わりに絵にする
  its.querySelectorAll('[data-tool^="wShape_"],[data-tool^="wPreset_"]').forEach(b=>{const k=b.dataset.tool,E=EDGET[k];if(!E||(E.wshape==null&&!WPRESETS[E.wpreset]))return;if(!THUMB[k])THUMB[k]=edgeThumb(k);const ic=b.querySelector('div');if(THUMB[k]&&ic)ic.outerHTML=`<img src="${THUMB[k]}">`;});
  if(editMode==='ext'&&(palTab.ext==='ブロック'||tool==='blkAdd')){const r=document.getElementById('bRot');if(r){r.innerHTML=`<div style="font-size:14px;line-height:14px;margin-bottom:1px">⟳</div>向き<small>${BKS.r}°</small>`;r.onclick=()=>bkTurn(45);}}
  {const g=document.getElementById('bGarage2');if(g)g.onclick=()=>openGarage('new');}
  placeViewBar();}
// 部品の列の、段ごとの上の位置（段の高さは部品の名前の長さで変わる）
function itRows(i){const y0=i.firstElementChild?i.firstElementChild.offsetTop:0,S=new Set();for(const e of i.children)if(e.tagName!=='DIV')S.add(e.offsetTop-y0);return[...S].sort((a,b)=>a-b);}
function itScrollUpd(){const i=document.getElementById('items'),sc=document.getElementById('itScroll');if(!i||!sc)return;const over=i.scrollHeight>i.clientHeight+4&&!document.getElementById('pal').classList.contains('collapsed');sc.style.display=over?'flex':'none';document.getElementById('palR').classList.toggle('ovf',over);
  if(over){const R=itRows(i),mx=i.scrollHeight-i.clientHeight,n=R.filter(y=>y<mx-6).length+1,pg=i.scrollTop>mx-6?n:R.filter(y=>y<=i.scrollTop+6).length||1;sc.querySelector('span').textContent=Math.min(pg,n)+'/'+n;}}
// 階と視点のボタンが、下のパレットに重なるときは横に並べる
function placeViewBar(){const el=document.getElementById('lvbar'),vb=document.getElementById('viewbar'),pal=document.getElementById('pal');if(!el||!vb)return;
  const ek=winK('lvbar');vb.style.left='';vb.style.top=(el.offsetTop+el.offsetHeight*ek+6)+'px';
  const pt=!UIL.on&&pal&&!pal.classList.contains('hidden')&&getComputedStyle(pal).display!=='none'&&getComputedStyle(pal).visibility!=='hidden'?pal.getBoundingClientRect().top:innerHeight;
  if(vb.getBoundingClientRect().bottom>pt-12){vb.style.top=el.offsetTop+'px';vb.style.left=(el.offsetLeft+el.offsetWidth*ek+6)+'px';}}
addEventListener('resize',()=>setTimeout(placeViewBar,50));
document.addEventListener('pointerdown',e=>{const hb=document.getElementById('palHelp');if(hb&&hb.classList.contains('show')&&!hb.contains(e.target)&&!(e.target.closest&&e.target.closest('.qh')))hb.classList.remove('show');},true);
/* ---- 「見る」で選んだ物を小窓で調整する（作者の指示。家具・装備・武装・積荷・大型ブロック・足回り）：1マスずつ・細かく動かす、回す、倍率、形 ---- */
// 家具・装備の細かい位置と倍率（見た目だけ。置いたマスはそのまま）：o.ox・o.oz（前後・左右 m）、o.oy（高さ m）、o.sc（倍率）
// 倍率の行（0.1〜5倍。1%・5%・25%ずつ。作者の指示 2026-12-20）。id：'zs' 面の部品とブロック・'sc' 家具と設備・'fs' 自由に動かす物・'psc' 置く前
function SCROW(id,s){return'<div class="ahd">大きさ（倍率）</div>'+SV('倍率','×'+r3(s||1))+[-.25,-.05,-.01,.01,.05,.25].map(d=>SB(id+':'+d,d<0?'－':'＋',d<0?'小さく':'大きく',Math.round(Math.abs(d)*100)+'%')).join('')+SB(id==='fs'?'f0:s':id+':r','↺','元の大きさ','×1');}
const SELSC=[0.5,0.6,0.75,0.9,1,1.1,1.25,1.5,1.75,2,2.5,3],SELSTEP0=0.125;let SELSTEP=0.25;   // 細かく動かす刻み（作者の指示 2026-12-18：細かく。0.05m・0.25m を選べる）
function itemXf(o){return{ox:o.ox||0,oy:o.oy||0,oz:o.oz||0,sc:o.sc||1,ry:o.ry||0,tf:o.tf||0,ts:o.ts||0};}
// 見た目の回転：水平の向き ry・前後に傾ける tf（前へ＋）・左右に傾ける ts（右へ＋）。床の真ん中を軸に回す
function itemRotM(X){if(!X.ry&&!X.tf&&!X.ts)return null;const D=Math.PI/180;let M=X.ry?M4.ry(X.ry*D):M4.id();if(X.tf)M=M4.mul(M4.rz(-FRONT*X.tf*D),M);if(X.ts)M=M4.mul(M4.rx(FRONT*X.ts*D),M);return M;}
function xfPt(p,c,s,d){return[c[0]+(p[0]-c[0])*s+d[0],c[1]+(p[1]-c[1])*s+d[1],c[2]+(p[2]-c[2])*s+d[2]];}
{const _b=buildItemParts;buildItemParts=function(it,out){const n0=out.length,r0=ROTSINK?ROTSINK.length:0,c0=CRANES.length;_b(it,out);
  if(it.pc){const P=out.slice(n0);if(ROTSINK)for(let q=r0;q<ROTSINK.length;q++)if(ROTSINK[q].parts)P.push(...ROTSINK[q].parts);paintApply(P,it.pc,{furn:!itemMachine(it)});}
  // 低い部屋：上の階へ上る階段・梯子は、上りきった所が下がった屋根なら、そのぶん縮める。下がった屋根の上の物・低い天井の灯りは下げる
  if(it.t==='stairs'||it.t==='ladder'||it.t==='elevator'){const td=rhTopDrop(it);if(td>0)ySquash(out,n0,lvY(it.lv||0),LH-td,LH);}
  if(it.id!==-9&&rhFlex(it)&&RHT[it.lv||0]&&RHT[it.lv||0].size){const lim=ceilLim(it.lv||0,tilesOf(it));if(lim<LH-CEILGAP-1e-6){const h0=itemH0(it)*(it.sc||1)+Math.max(0,it.oy||0),y0=lvY(it.lv||0);
    if(h0>lim){ySquash(out,n0,y0,lim,h0);if(ROTSINK)for(let q=r0;q<ROTSINK.length;q++){const e=ROTSINK[q];if(e.parts)ySquash(e.parts,0,y0,lim,h0);if(e.pivot)e.pivot=[e.pivot[0],y0+(e.pivot[1]-y0)*lim/h0,e.pivot[2]];}}}}
  const _dr=itemDrop(it);
  const X=itemXf(it);if(!X.ox&&!X.oy&&!X.oz&&X.sc===1&&!X.ry&&!X.tf&&!X.ts&&!_dr)return;const [fw,fd]=fp(it),c=[it.i+fw/2-L/2,lvY(it.lv||0),it.j+fd/2-W/2],d=[X.ox,X.oy-_dr,X.oz],s=X.sc;
  // 見た目の向き（作者の希望 2026-12-16）：真ん中を軸に ry 度だけ回す（置いたマスは同じ）
  const RY=itemRotM(X),rv=q=>RY?[RY[0]*q[0]+RY[4]*q[1]+RY[8]*q[2],RY[1]*q[0]+RY[5]*q[1]+RY[9]*q[2],RY[2]*q[0]+RY[6]*q[1]+RY[10]*q[2]]:q;
  const T=p=>{if(!RY)return xfPt(p,c,s,d);const q=rv([p[0]-c[0],p[1]-c[1],p[2]-c[2]]);return xfPt([q[0]+c[0],q[1]+c[1],q[2]+c[2]],c,s,d);};
  // 操縦室は、細かい位置・高さ・倍率を正面の外装（正面操縦席）だけにかける。中の座席・画面は動かさない（作者の希望 2026-12-16）
  const ck=!!(ITEMS[it.t]&&ITEMS[it.t].cockpit);
  for(let q=n0;q<out.length;q++){const p=out[q];if(ck&&!p.cabf)continue;for(const f of p.faces){f.v=f.v.map(T);if(f.fc)f.fc=T(f.fc);if(RY&&f.n){f.n=rv(f.n);f.s=shadeOf(f.n);}}const m=T([p.cx,p.cy,p.cz]);p.cx=m[0];p.cy=m[1];p.cz=m[2];
    if(p.lines)for(const g of p.lines){g.segs=g.segs.map(([u,v])=>[T(u),T(v)]);if(g.c)g.c=T(g.c);if(RY&&g.n)g.n=rv(g.n);}if(RY&&p.beam)p.beam=rv(p.beam);}
  // 回る砲塔・動く腕など（外の設置物）も、細かい位置と倍率をかける（作者の指示 2026-12-15）
  if(ROTSINK){const XM=M4.mul(M4.tr(c[0]+d[0],c[1]+d[1],c[2]+d[2]),M4.mul(mSc(0,0,0,s),M4.mul(RY||M4.id(),M4.tr(-c[0],-c[1],-c[2]))));for(let q=r0;q<ROTSINK.length;q++){const e=ROTSINK[q];e.xf=e.xf?M4.mul(XM,e.xf):XM;}}
  for(let q=c0;q<CRANES.length;q++){const e=CRANES[q];const w=T([e.tipX,e.tipY,e.tipZ]);e.tipX=w[0];e.tipY=w[1];e.tipZ=w[2];if(e.piv)e.piv=T(e.piv);if(e.Lc)e.Lc*=s;}
  if(!ck&&X.oy>0.06&&riserOK(it))riserParts(it,c[0]+X.ox,c[1]-_dr,c[2]+X.oz,X.oy,fw*s,fd*s,out);};}
// 低い部屋の天井の灯りと、下がった屋根の上の物を下げる量（m）
function itemDrop(it){if(!it||it.id===-9||!RHT.some(m=>m.size))return 0;const d=ITEMS[it.t];if(!d)return 0;const T=tilesOf(it),k=it.lv||0;
  if(d.mount==='ceil'){let h=CABH;for(const [a,b] of T)if(isRoom(k,a,b))h=Math.min(h,roomH(k,a,b));return CABH-h;}
  let m=Infinity;for(const [a,b] of T){m=Math.min(m,surf(k,a,b)===3?roofDrop(k,a,b):0);}return isFinite(m)?m:0;}
// 階段・梯子・昇降機の上りきった所が下がった屋根なら、その量
function rhTopDrop(it){if(!RHT.some(m=>m.size)||it.id===-9)return 0;const k=(it.lv||0)+1;if(k>=NLV)return 0;
  if(it.t==='stairs'){try{const s_=stairInfo(it);return roofDrop(k,s_.xi,s_.xj);}catch(e){return 0;}}return roofDrop(k,it.i,it.j);}
// 操縦室と持ち場は、低い部屋では天井に合わせて縦に縮めて置ける（作者の希望 2026-12-18）
function rhFlex(o){const d=ITEMS[o.t];return !!d&&!d.ext&&d.cat!=='屋外'&&!!(d.cockpit||d.station||d.cat==='持ち場');}
// 天井の高さの上限（床から m）：ふつうは今までどおり、低い部屋は天井の少し下まで
function ceilLim(k,T){let lim=LH-CEILGAP;for(const [a,b] of T)if(isRoom(k,a,b)&&rhI(k,a,b))lim=Math.min(lim,roomH(k,a,b)-0.05);return lim;}
// 設置物の塗装（作者の希望）：色の付いた部分だけ塗り替える（黒・灰色の金属やゴム、灯り・ガラスはそのまま）
function itemTint(P,pc){const C={};for(const p of P){if(!p||p.em||p.win||!p.faces)continue;for(const f of p.faces){if(!Array.isArray(f.c))continue;const k=f.c.join();
  if(!(k in C)){const h='#'+f.c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),t=endsTintHex(h,pc);C[k]=t===h?null:hx(t);}if(C[k])f.c=C[k];}}}
const IPAINTG={arm:['武装','装備'],crane:['クレーン','採掘'],cargo:['積荷']};
// 武装・クレーン・建設機械の腕を「高く」すると、足元に台座（かさ上げの基部）を作って、実際に高い所へ載せる（作者の希望）
// 高さの上限：外の設置物（武装・クレーン・採掘・装置・屋外の物）は12mまで、部屋の中の家具は4mまで
function oyMax(o){const d=ITEMS[o.t];return d&&(riserOK(o)||d.ext||d.cat==='屋外')?12:4;}
function riserOK(it){const d=ITEMS[it.t];return!!d&&(d.tab==='武装'||d.tab==='クレーン'||d.tab==='採掘'&&!!d.turn||!!d.wsz);}
function riserParts(it,x,y0,z,h,fw,fd,out){const P=p=>{p.item=it.id;out.push(p);};const st=mixHex(CAB,'#55523e',0.55),sd=shadeHex(st,0.8),sl=mixHex(st,'#ffffff',0.12),dk='#2a2a26',y1=y0+h;
  const wx=Math.max(0.5,fw-0.18),wz=Math.max(0.5,fd-0.18),cw=Math.min(wx,wz),big=cw>1.6;
  // 柱（大きい物は角を落とした箱、小さい物は角柱）
  const ch=Math.min(0.25,cw*0.15),q=[[-wx/2+ch,-wz/2],[wx/2-ch,-wz/2],[wx/2,-wz/2+ch],[wx/2,wz/2-ch],[wx/2-ch,wz/2],[-wx/2+ch,wz/2],[-wx/2,wz/2-ch],[-wx/2,-wz/2+ch]];
  const ref=[x,(y0+y1)/2,z],f=[];for(let k=0;k<8;k++){const a=q[k],b=q[(k+1)%8];f.push(polyFace([[x+a[0],y0,z+a[1]],[x+b[0],y0,z+b[1]],[x+b[0],y1,z+b[1]],[x+a[0],y1,z+a[1]]],st,ref));}
  P(partOf(f));
  // 上と下のつば（ボルト付き）
  for(const [ya,yb] of[[y0,y0+Math.min(0.08,h*0.3)],[y1-Math.min(0.08,h*0.3),y1]]){P(boxPart(x-wx/2-0.05,ya,z-wz/2-0.05,x+wx/2+0.05,yb,z+wz/2+0.05,sd,{top:sl}));
    const n=Math.max(2,Math.round(wx/0.3));for(let k=0;k<=n;k++)for(const sz of[-1,1]){const xx=x-wx/2+k*wx/n;P(boxPart(xx-0.018,yb,z+sz*(wz/2+0.02)-0.018,xx+0.018,yb+0.02,z+sz*(wz/2+0.02)+0.018,'#2e2d28'));}}
  // 補強の板（各面に2枚）
  if(h>0.3)for(const [ax,sg] of[[0,-1],[0,1],[1,-1],[1,1]])for(const t of[-0.3,0.3]){const hw=ax?wz:wx;const o=t*hw;const e=(ax?wx:wz)/2;
    if(ax===0)P(boxPart(x+o-0.025,y0+0.05,z+sg*e,x+o+0.025,y1-0.05,z+sg*(e+0.08),sd));else P(boxPart(x+sg*e,y0+0.05,z+o-0.025,x+sg*(e+0.08),y1-0.05,z+o+0.025,sd));}
  // 上の縁の警告の縞
  if(h>0.25){const n=Math.max(4,Math.round(wx/0.18));for(let k=0;k<n;k++){const xa=x-wx/2+k*wx/n,xb=xa+wx/n;P(boxPart(xa,y1-0.16,z-wz/2-0.012,xb,y1-0.1,z-wz/2,k%2?KC.blk:KC.yel));}}
  // 点検口と取っ手（実寸）、配線の管
  if(h>0.7){const hh=Math.min(0.9,h-0.35),hw=Math.min(0.55,wz*0.5);P(boxPart(x+wx/2,y0+0.15,z-hw/2,x+wx/2+0.02,y0+0.15+hh,z+hw/2,sl));P(boxPart(x+wx/2+0.02,y0+0.15+hh*0.5-0.05,z+hw/2-0.1,x+wx/2+0.05,y0+0.15+hh*0.5+0.05,z+hw/2-0.06,KC.chrome));
    P(prismY(x-wx/2-0.06,z+wz*0.3,0.04,y0,y1,6,dk));P(boxPart(x-wx/2-0.1,y1-0.45,z+wz*0.3-0.1,x-wx/2-0.02,y1-0.25,z+wz*0.3+0.1,'#4a5a6a'));}
  // 高い台座には、はしごと灯火（実寸）
  if(h>1.2){const lx=x-wx/2*0.2,lz=z+wz/2+0.1;for(const dx of[-0.2,0.2])P(boxPart(lx+dx-0.02,y0,lz,lx+dx+0.02,y1+0.6,lz+0.04,KC.ladder));for(let yy=y0+0.3;yy<y1;yy+=0.3)P(boxPart(lx-0.2,yy-0.015,lz+0.005,lx+0.2,yy+0.015,lz+0.035,KC.ladder));
    P(boxPart(x+wx/2-0.12,y1-0.1,z-wz/2-0.12,x+wx/2-0.02,y1+0.02,z-wz/2-0.02,'#ffa040',{em:1,glow:0.3}));}
  if(big&&h>0.5)for(const sx of[-1,1])P(boxPart(x+sx*wx*0.25-0.25,y0,z-wz/2-0.02,x+sx*wx*0.25+0.25,y0+0.12,z-wz/2,'#3a3a34'));}
// 選ぶときの当たり判定も、動かした位置・倍率に合わせる。いちばん近い物までの距離を残す（ブロックと比べる）
let PIRT=1e9;
// 本当の形に当てる：置いたマスからはみ出した砲身・胴体・腕・動かした物も、見えている所を押せば選べる（作者の指示 2026-12-19「絶対にこういうことを起こすな」）
const rayBox=(b,O,D)=>{let t0=0,t1=1e9;for(let a=0;a<3;a++){if(Math.abs(D[a])<1e-9){if(O[a]<b[a]||O[a]>b[a+3])return false;continue;}let p=(b[a]-O[a])/D[a],q=(b[a+3]-O[a])/D[a];if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1+1e-6)return false;}return t0+1e-9;};
// 動く部分の行列の逆へ、線を移す（長さの比はそのままなので、距離はそのまま比べられる）
function rayInv(M,O,D){const a=M[0],b=M[4],c=M[8],d=M[1],e=M[5],f=M[9],g=M[2],h=M[6],i=M[10],A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,k=1/(a*A+b*B+c*C),I=[A,c*h-b*i,b*f-c*e,B,a*i-c*g,c*d-a*f,C,b*g-a*h,a*e-b*d],m=v=>[0,3,6].map(q=>(I[q]*v[0]+I[q+1]*v[1]+I[q+2]*v[2])*k);return[m([O[0]-M[12],O[1]-M[13],O[2]-M[14]]),m(D)];}
function itemGeoT(o,O,D){const G=ITG.get(o.id);let bt=1e9;const hit=(A,H,O,D)=>{if(!H.b)H.b=fpBox(A)||[0,0,0,0,0,0];if(!rayBox(H.b,O,D))return;const h=rayHit(A,O,D);if(h&&h.t<bt)bt=h.t;};if(G&&G.a.length)hit(G.a,G,O,D);return bt;}
pickItemRay=function(sx,sy){setupCam();const ey=[eye[0],eye[1]-(DRIVE.on?0:VT.bob||0),eye[2]];const dx=(sx-CW/2+SCX)/focal,dy=-(sy-CH/2)/focal;const d=norm([FW[0]+RT[0]*dx+UP[0]*dy,FW[1]+RT[1]*dx+UP[1]*dy,FW[2]+RT[2]*dx+UP[2]*dy]);
  // 形のある物は、見えている形だけで選ぶ。置いたマスの箱は使わない（作者の指示 2026-12-26「実際にどこにあるかではなく、見た目で今ある場所にタップして選択する」）。箱で選ぶのは、描く形のない物だけ
  const shp=new Set((VS&&VS.rot||[]).filter(e=>e.parts&&e.parts.length).map(e=>e.id));
  let best=null,bt=1e9,far=1e9;for(const o of items){if(mode==='in'&&o.lv>curLv||shp.has(o.id)||((ITG.get(o.id)||{}).a||[]).length)continue;const [fw,fd]=fp(o),X=ITEMS[o.t]&&ITEMS[o.t].cockpit?{ox:0,oy:0,oz:0,sc:1}:itemXf(o);const x0=o.i-L/2,z0=o.j-W/2,y0=lvY(o.lv),c=[x0+fw/2,y0,z0+fd/2],dd=[X.ox,X.oy,X.oz];
    const lo=xfPt([x0,y0,z0],c,X.sc,dd),hi=xfPt([x0+fw,y0+itemHeight(o),z0+fd],c,X.sc,dd);
    let t0=0,t1=1e9,ok=true;for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-9){if(ey[a]<lo[a]||ey[a]>hi[a]){ok=false;break;}continue;}let ta=(lo[a]-ey[a])/d[a],tb=(hi[a]-ey[a])/d[a];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break;}}
    if(ok&&t0<bt){bt=t0;far=t1;best=o;}}
  bt=best?far:1e9;   // 箱にだけ当たったときは、箱の向こう側までの距離にする（箱の中に見えているほかの物を先に選べるように）
  // 見えている形に当たれば、そちらを選ぶ（当たらなければ、今までどおりだいたいの箱で選ぶ）
  {let g=null,gt=1e9;const D=d,by=new Map(items.map(o=>[o.id,o]));for(const o of items){if(mode==='in'&&o.lv>curLv)continue;const t=itemGeoT(o,ey,D);if(t<gt){gt=t;g=o;}}
    for(const e of VS&&VS.rot||[]){const o=by.get(e.id);if(!o||!e.parts||mode==='in'&&o.lv>curLv)continue;const [O2,D2]=rayInv(rotMat(e),ey,D);if(!e.pb)e.pb=fpBox(e.parts)||[0,0,0,0,0,0];if(!rayBox(e.pb,O2,D2))continue;const h=rayHit(e.parts,O2,D2);if(h&&h.t<gt){gt=h.t;g=o;}}
    if(g){best=g;bt=gt;}}
  PIRT=bt;return best;};
// 今いる階の物を、見えている形で選ぶ。ちょうど当たらないときは、指の太さの分（14ドットまで）まわりを探す
function itemSee(x,y){for(const R of[0,7,14])for(let a=0;a<(R?8:1);a++){const o=pickItemRay(x+Math.cos(a*Math.PI/4)*R,y+Math.sin(a*Math.PI/4)*R);if(o&&(mode==='out'||(o.lv||0)===curLv))return o;}return null;}
// 選んだ大型ブロック（左右対称の相手もいっしょに変える）
let SELB=null;
function selbB(){return SELB&&Array.isArray(CFG.bk)?CFG.bk[SELB.k]:null;}
function selbPick(k){const B=CFG.bk[k];if(B)bk0(B);const m=CFG.bk.findIndex((o,q)=>q!==k&&bkSame(o,bkMirror(B)));SELB={k,m:m>=0?m:null};}
// 最初の状態（全ての編集に個別の「最初に戻す」。作者の指示 2026-12-18）：置いたとき（古いブロックは初めて選んだとき）の形・大きさ・向き・位置・見た目を _0 に残す
function bk0(B){if(!B._0)B._0={s:B.s,f:!!B.f,a:B.a,b:B.b,h:B.h,o:B.o.slice(),n:B.n.slice(),t:B.t.slice(),k:B.k||null};return B._0;}
function bkReset0(B,w){if((BKT[B.s]||{}).bg&&(w==='h'||w==='z')){const Z=bk0(B);B.h=Z.h;if(w==='z'){B.a=Z.a;B.b=Z.b;delete B.zr;}return;}/* バギーの部品は、貼った面から離さない */const Z=bk0(B),cen=(o,n,h)=>[0,1,2].map(i=>o[i]+norm(n)[i]*(h||0)/2);
  if(w==='s'){B.s=Z.s;if(Z.f)B.f=true;else delete B.f;}
  else if(w==='a'||w==='b'||w==='h'){const c=cen(B.o,B.n,B.h);B[w]=Z[w];if(w==='h'){const n=norm(B.n);B.o=[0,1,2].map(i=>r3(c[i]-n[i]*B.h/2));}}
  else if(w==='z'){const c=cen(B.o,B.n,B.h);B.a=Z.a;B.b=Z.b;B.h=Z.h;const n=norm(B.n);B.o=[0,1,2].map(i=>r3(c[i]-n[i]*B.h/2));}
  else if(w==='r'){const c=cen(B.o,B.n,B.h);B.n=Z.n.slice();B.t=Z.t.slice();const n=norm(B.n);B.o=[0,1,2].map(i=>r3(c[i]-n[i]*B.h/2));}
  else if(w==='o'){const c=cen(Z.o,Z.n,Z.h),n=norm(B.n);B.o=[0,1,2].map(i=>r3(c[i]-n[i]*B.h/2));}
  else if(w==='k'){if(Z.k)B.k=Z.k;else delete B.k;}}
function selbEdit(fn,msg){if(!editable()){toast('改造は都市の中でだけできます');return;}const B=selbB();if(!B)return;bk0(B);pushHist();fn(B);
  if(SELB.m!=null&&CFG.bk[SELB.m]){const M=bkMirror(B);CFG.bk[SELB.m]=M;}changed(true);if(msg)toast(msg);}
// 見るでタップ：ブロックと家具・装備のうち、手前にある方を選ぶ
{const _t=tap;tap=function(x,y,type){
  if(editMode==='ext'&&tool==='select'&&gearView()&&typeof SELG!=='undefined'&&SELG)return;
  if(editMode==='ext'&&tool==='select'&&!gearView()&&Array.isArray(CFG.bk)&&CFG.bk.length){const h=bkPick(x,y);
    if(h){const o=(mode==='out'||mode==='in')?pickItemRay(x,y):null;if(!o||h.t<PIRT){selSet.clear();selRect=null;selbPick(h.k);showSel();return;}}}
  if(SELB){SELB=null;}
  return _t(x,y,type);};}
// 選んだブロックの印（黄色く光らせる）
{const _f=floorMarkParts;floorMarkParts=function(){const out=_f();const B=selbB();if(B&&BKT[B.s]){
    for(const k of[SELB.k,SELB.m]){const b=k!=null&&CFG.bk[k];if(!b)continue;const E=Object.assign({},b,{a:b.a+0.06,b:b.b+0.06,h:b.h+0.04});try{out.push(partOf(bkFaces(E,'#ffd25a'),{em:1}));}catch(e){}}}
  return out;};}
// ---- 小窓の中身 ----
// ---- 大型ブロックの自由な変形（形状の多様性 2026-12-18。作者が 1C を選択） ----
// データ：CFG.bk の tu・tv（先を細く。0.1ずつ、−0.5〜0.9）、su・sv（先をずらす m）、tw（ねじる 度）、pc（先の面の4つの角を外へ引っぱった長さ m。2026-12-26 からは cp に入れ直す）、cp（8つの角［先の4つ・根元の4つ］を横・縦・厚みへ引っぱった長さ m。js/bk-wear.js）、rr（角の丸み m。柱の形だけ）
function bkDeformed(B){return !!(B.tu||B.tv||B.su||B.sv||B.tw||B.cp||(B.pc&&B.pc.some(v=>v)));}
const BKRR=[0,0.1,0.25,0.5,1];
// 角の丸み：断面（横×厚み）の多角形の角を、決まった半径の円弧にする
function bkFillet(P,sx,sy,r0,seg){const Q=P.map(([u,v])=>[u*sx,v*sy]),n=Q.length,out=[];
  for(let k=0;k<n;k++){const p0=Q[(k+n-1)%n],p1=Q[k],p2=Q[(k+1)%n];const d1=[p0[0]-p1[0],p0[1]-p1[1]],d2=[p2[0]-p1[0],p2[1]-p1[1]],l1=Math.hypot(...d1),l2=Math.hypot(...d2);
    const rep=()=>{for(let q=0;q<=seg;q++)out.push(p1.slice());};if(l1<1e-6||l2<1e-6){rep();continue;}
    const e1=[d1[0]/l1,d1[1]/l1],e2=[d2[0]/l2,d2[1]/l2],ang=Math.acos(clamp(e1[0]*e2[0]+e1[1]*e2[1],-1,1));if(ang>Math.PI-0.05||ang<0.05){rep();continue;}
    const tn=Math.tan(ang/2),r=Math.min(r0,Math.min(l1,l2)*0.48*tn),dd=r/tn,A=[p1[0]+e1[0]*dd,p1[1]+e1[1]*dd],C=[p1[0]+e2[0]*dd,p1[1]+e2[1]*dd];
    const bis=[e1[0]+e2[0],e1[1]+e2[1]],bl=Math.hypot(...bis)||1,cd=r/Math.sin(ang/2),O=[p1[0]+bis[0]/bl*cd,p1[1]+bis[1]/bl*cd];
    const a0=Math.atan2(A[1]-O[1],A[0]-O[0]);let da=Math.atan2(C[1]-O[1],C[0]-O[0])-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
    for(let q=0;q<=seg;q++){const t_=a0+da*q/seg;out.push([O[0]+Math.cos(t_)*r,O[1]+Math.sin(t_)*r]);}}
  return out.map(([x,y])=>[x/sx,y/sy]);}
// 角の丸み：柱の形は断面（横×厚み）の角を、そのほかの形は底と先の面（横×縦）の角を、決まった半径の円弧にする
function bkLocalR(B){const T=BKT[B.s];let R;
  if(T.P)R={P:bkFillet(T.P,B.a,B.h,B.rr,5)};
  else if(T.Lo){const one=T.Lo[1].length===1;R={Lo:[bkFillet(T.Lo[0],B.a,B.b,B.rr,5),one?T.Lo[1]:bkFillet(T.Lo[1],B.a,B.b,B.rr,5)]};}
  else return BKLOC[B.s]||(BKLOC[B.s]=bkLocal(B.s));
  BKT.__rr=R;try{return bkLocal('__rr');}finally{delete BKT.__rr;}}
function bkDeform(B,p,sgn){const st=sgn==='+'?1:-1,r2=v=>Math.round(v*1000)/1000;
  if(p==='reset'){for(const k of['tu','tv','su','sv','tw','pc','cp','rr'])delete B[k];return;}
  if(p.startsWith('z_')){delete B[p.slice(2)];return;}
  if(p==='tu'||p==='tv'){B[p]=r2(clamp((B[p]||0)+0.1*st,-0.5,0.9));if(!B[p])delete B[p];return;}
  if(p==='su'||p==='sv'){B[p]=r2(clamp((B[p]||0)+0.25*st,-4,4));if(!B[p])delete B[p];return;}
  if(p==='dr'){const T=BKT[B.s];B.dr=r2(clamp((B.dr==null?T.dr||0:B.dr)+0.02*st,0,Math.max(0,B.h-0.04)));return;}
  if(p==='tw'){B.tw=clamp((B.tw||0)+15*st,-180,180);if(!B.tw)delete B.tw;return;}
  if(p.startsWith('rr')){const v=+p.slice(2);if(v)B.rr=v;else delete B.rr;}}
function bkDeformHtml(B){const pc=B.pc||[0,0,0,0],P=(id,n,sm)=>SB('df:'+id,'',n,sm);
  let h='<div class="ahd">自由な変形（先＝外へ向いた面）</div>';
  const Z=(k)=>P('z_'+k+':+','↺ 最初に',null);
  if((BKT[B.s]||{}).M&&/^v_(glass|brow|panel|grille|head)/.test(B.s))h+=SV('上の縁を奥へ',fmtm(B.dr==null?BKT[B.s].dr||0:B.dr))+P('dr:-','手前へ',null)+P('dr:+','奥へ',null)+Z('dr');
  h+=SV('先の横幅',`${100-Math.round((B.tu||0)*100)}%`)+P('tu:+','◁ 細く',null)+P('tu:-','太く ▷',null)+Z('tu');
  h+=SV('先の縦幅',`${100-Math.round((B.tv||0)*100)}%`)+P('tv:+','◁ 細く',null)+P('tv:-','太く ▷',null)+Z('tv');
  h+=SV('先を横へ',fmtm(B.su||0))+P('su:-','←',null)+P('su:+','→',null)+Z('su');
  h+=SV('先を縦へ',fmtm(B.sv||0))+P('sv:-','↓',null)+P('sv:+','↑',null)+Z('sv');
  h+=SV('ねじる',(B.tw||0)+'°')+P('tw:-','⟲ 15°',null)+P('tw:+','⟳ 15°',null)+Z('tw');
  h+=cpHtml(B);
  const rok=!!((BKT[B.s]||{}).P||(BKT[B.s]||{}).Lo);h+='<div class="ahd">角の丸み'+(rok?'':'（この形は角を丸められません）')+'</div>'+(rok?BKRR.map(v=>SB('df:rr'+v+':+','',v?v+'m':'なし',null,(B.rr||0)===v)).join(''):'');
  h+=P('reset:+','↺ 変形を全部戻す',null);return h;}
const SB=(id,ic,n,sm,on)=>`<button class="it${on?' on':''}" data-sx="${id}">${ic?`<div style="font-size:15px;line-height:18px;margin-bottom:1px">${ic}</div>`:''}${n}${sm!=null?`<small>${sm}</small>`:''}</button>`;
// 値の表示。行の頭に置き、動かすボタンはその右に並べる（作者の指示 2026-12-18）
const SV=(n,v)=>`<div style="flex-basis:100%;height:0"></div><button class="it on sv" style="min-width:62px;pointer-events:none">${n}<small>${String(v).replace(/\d+\.\d\d+(?=°)/g,x=>Math.round(x*10)/10)}</small></button>`;
const fmtm=v=>(v>0?'+':'')+(Math.round(v*1000)/1000)+'m';
function selActive(){return !!selbB()||(selSet.size>0&&(mode==='in'||editMode==='ext')&&editMode!=='view');}
function selWinHtml(){const B=selbB();let h='';
  if(B){const bt=BKT[B.s]||{n:'ブロック'};
    h+=`<div class="ahd">形（いま：${bt.n}）</div><select data-sxs="1" style="font-size:14px;padding:6px;border-radius:8px;background:#2a2622;color:#eee;border:1px solid var(--bd);min-height:40px;max-width:100%">`
      +BKGROUPS.map(g=>`<optgroup label="${g}">`+Object.keys(BKT).filter(k=>BKT[k].g===g).map(k=>`<option value="${k}"${k===B.s?' selected':''}>${BKT[k].n}</option>`).join('')+'</optgroup>').join('')+'</select>'
      +SB('flip','⇅','裏返す',B.f?'裏':'表')+SB('b0s','↺','最初の形',null);
    h+='<div class="ahd">大きさ</div>'+['a','b','h'].map(k=>SV({a:'横',b:'縦',h:'厚み'}[k],B[k]+'m')+SB('z-'+k,'','−',null)+SB('z+'+k,'','＋',null)+SB('b0'+k,'↺','最初に',null)).join('');
    h+='<div class="ahd">倍率（横・縦・厚みをまとめて）</div>'+[0.5,0.8,1.25,1.5,2].map(v=>SB('zx'+v,'','×'+v,v<1?'小さく':'大きく')).join('')+SB('b0z','↺','最初の大きさ',null);
    h+='<div class="ahd">水平に回す（上から見て左右）</div>'+SB('ry-90','⤺','左へ','90°')+SB('ry-45','⟲','左へ','45°')+SB('ry-15','↶','左へ','15°')+SB('ry15','↷','右へ','15°')+SB('ry45','⟳','右へ','45°')+SB('ry90','⤻','右へ','90°')+SB('b0r','↺','最初の向き',null);
    h+='<div class="ahd">垂直に回す（起こす・倒す）</div>'+SB('rx-90','⤒','起こす','90°')+SB('rx-45','⇡','起こす','45°')+SB('rx-15','↑','起こす','15°')+SB('rx15','↓','倒す','15°')+SB('rx45','⇣','倒す','45°')+SB('rx90','⤓','倒す','90°')+SB('b0r','↺','最初の向き',null);
    h+='<div class="ahd">面の上でひねる</div>'+SB('r-45','⟲','左へ','45°')+SB('r-15','↶','左へ','15°')+SB('r+15','↷','右へ','15°')+SB('r+45','⟳','右へ','45°')+SB('b0r','↺','最初の向き',null);
    h+=SNAPBTNS(true)+'<div class="ahd">動かす（面に沿って0.25mずつ。ブロックをつかんでドラッグすると面に沿って動く）</div>'+SB('mt-','←','横へ','−0.25m')+SB('mt+','→','横へ','+0.25m')+SB('mv+','↑','上へ','+0.25m')+SB('mv-','↓','下へ','−0.25m')+SB('mn+','⇱','浮かす','外へ')+SB('mn-','⇲','沈める','内へ')+SB('b0o','↺','最初の位置',null);
    h+=bkDeformHtml(B);
    h+='<div class="ahd">見た目</div>'+Object.keys(BKK).map(k=>SB('k:'+k,bkkIc(k),BKK[k],null,(B.k||'plain')===k)).join('')+SB('b0k','↺','最初の見た目',null);
    h+='<div class="ahd">そのほか</div>'+SB('bdup','⧉','複製','横にずらして')+SB('bdel','✕','外す',SELB.m!=null?'左右とも':'')+SB('bx','','選ぶのをやめる',null);
    return h;}
  const its=items.filter(o=>selSet.has(o.id));if(!its.length)return '';const one=its.length===1?its[0]:null;
  h+=`<div class="ahd">${one?ITEMS[one.t].name:its.length+'個を選択中'}</div><div id="selpIn" style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;flex-basis:100%"></div>`;
  h+='<div class="ahd">1マスずつ動かす</div>'+SB('g:1,0','⬆','前へ','1マス')+SB('g:-1,0','⬇','後ろへ','1マス')+SB('g:0,-1','⬅','左へ','1マス')+SB('g:0,1','➡','右へ','1マス')+SB('gu','⤒','上の階へ',null)+SB('gd','⤓','下の階へ',null)+SB('g0','↺','最初の場所',null);
  if(one){const X=itemXf(one);
    const CK=ITEMS[one.t]&&ITEMS[one.t].cockpit?'・正面の外装だけ動く':'';
    h+=STEPROW()+`<div class="ahd">細かく動かす（${SELSTEP}mずつ・見た目だけ${CK}）</div>`+SV('前後',fmtm(X.ox*FRONT)||'0m')+SB('f:1,0,0','↑','前へ',null)+SB('f:-1,0,0','↓','後ろへ',null)+SB('fx0','↺','最初に',null)
      +SV('左右',fmtm(X.oz*FRONT)||'0m')+SB('f:0,0,-1','←','左へ',null)+SB('f:0,0,1','→','右へ',null)+SB('fz0','↺','最初に',null)
      +(CK?'<div class="ahd">高さ（正面の外装だけ動く）</div>':'<div class="ahd">高さ（上げると台座の柱が伸びて支える）</div>')+SV('高さ',fmtm(X.oy)||'0m')+SB('hy:-1','⇊','下げる','1m')+SB('hy:-'+SELSTEP,'↓','下げる',SELSTEP+'m')+SB('hy:'+SELSTEP,'↑','上げる',SELSTEP+'m')+SB('hy:1','⇈','上げる','1m')+SB('hy0','↺','最初に',null)
      +TILTROWS(X);
    h+=SCROW('sc',X.sc);
    if(!ITEMS[one.t].turn)h+=ROTROWS(X.ry);
    // 向き・大きさ・砲身や腕の先の角度（作者の希望 2026-12-15）
    const od=ITEMS[one.t];
    if(od.turn)h+=`<div class="ahd">向き（いま ${((one.a||0)*15)%360}°）</div>`+SB('ya:1','⟲','左へ','15°')+SB('ya:23','⟳','右へ','15°')+SB('ya:6','⤺','左へ','90°')+SB('ya:18','⤻','右へ','90°')+SB('ya0','↺','元の向き','0°');
    if(od.cockpit)h+=CKUI.rows(one);   // 大きさ・席の数・正面の大きさ・塗装（js/cab-ui.js）
    if(od.wsz)h+='<div class="ahd">大きさ</div>'+[1,2,3].map(z=>SB('wz:'+z,['▫','◻','⬜'][z-1],WSZN[z],null,(one.sz||1)===z)).join('')+RCX.sel(one);
    if(elevOK(one)){const e=+one.el||0;h+=`<div class="ahd">${od.turn.fn?'腕の先の角度':'砲身の角度'}（上げ下げ）</div>`+SV('角度',(e>0?'+':'')+e+'°')+SB('el:5','▲','上げる','5°')+SB('el:-5','▼','下げる','5°')+SB('el0','↺','元の角度','0°');}}
  else h+=STEPROW()+`<div class="ahd">細かく動かす（${SELSTEP}mずつ・見た目だけ）</div>`+SB('f:1,0,0','↑','前へ',null)+SB('f:-1,0,0','↓','後ろへ',null)+SB('f:0,0,-1','←','左へ',null)+SB('f:0,0,1','→','右へ',null)+SB('f:0,1,0','⤒','高く',null)+SB('f:0,-1,0','⤓','低く',null)+SB('f0','↺','位置を戻す',null)
    +SCROW('sc',its[0].sc)+ROTROWS(null);
  return h;}
// 回す（作者の希望 2026-12-16）：90°ずつ置き直す回転と、見た目だけの細かい向き（15°ずつ）
function ROTROWS(ry){return'<div class="ahd">回す（90°ずつ・置くマスも回る）</div>'+SB('rot:-1','⟲','左へ','90°')+SB('rot:1','⟳','右へ','90°')+SB('rot0','↺','最初の向き',null)
  +'<div class="ahd">細かい向き（水平に回す・見た目だけ）</div>'+(ry!=null?SV('向き',(ry<0?'+':'')+(-ry||0)+'°'):'')+SB('ry:45','⤺','左へ','45°')+SB('ry:15','⟲','左へ','15°')+SB('ry:5','↶','左へ','5°')+SB('ry:1','↶','左へ','1°')+SB('ry:-1','↷','右へ','1°')+SB('ry:-5','↷','右へ','5°')+SB('ry:-15','⟳','右へ','15°')+SB('ry:-45','⤻','右へ','45°')+SB('ry0','↺','最初に',null);}
// 細かく動かす刻み（0.05m・0.25m）
function STEPROW(){return'<div class="ahd">動かす刻み</div>'+[0.01,0.05,0.25,1].map(v=>SB('st:'+v,'',v+'m',v===0.01?'とても細かく':v===0.05?'細かく':v===1?'とても大きく':'大きく',SELSTEP===v)).join('');}
// 傾ける（見た目だけ。作者の指示 2026-12-18：全角度で）。前後に傾ける tf・左右に傾ける ts
function TILTROWS(X){const r=(f,n,a,b)=>`<div class="ahd">${n}（見た目だけ）</div>`+SV('角度',((X[f]>0?'+':'')+(X[f]||0))+'°')+[-45,-15,-5,-1].map(d=>SB(f+':'+d,'',a,(-d)+'°')).join('')+[1,5,15,45].map(d=>SB(f+':'+d,'',b,d+'°')).join('')+SB(f+'0','↺','最初に',null);
  return r('tf','前後に傾ける','後ろへ','前へ')+r('ts','左右に傾ける','左へ','右へ');}
// 家具・設備の最初の場所と向き（初めて1マス動かす・回す前の i・j・階・向きを _0 に残す。作者の指示 2026-12-18）
function it0(its){for(const o of its)if(!o._0)o._0={i:o.i,j:o.j,lv:o.lv||0,r:o.r||0};}
function itReset0(its,rot){if(!editable()){toast('改造は都市の中でだけできます');return;}const ids=new Set(its.map(o=>o.id));const snap=snapshot();let n=0,ng=0;
  for(const o of its){const Z=o._0;if(!Z){continue;}const r=rot?Z.r:(o.r||0),i=rot?o.i:Z.i,j=rot?o.j:Z.j,lv=rot?(o.lv||0):Z.lv;
    let w=fitsWhy(Object.assign({},o,{r}),i,j,r,ids,lv);let I=i,J=j,LV=lv;if(!w.ok&&rot){w=fitsWhy(Object.assign({},o,{r}),Z.i,Z.j,r,ids,Z.lv);I=Z.i;J=Z.j;LV=Z.lv;}
    if(!w.ok){ng++;continue;}o.i=I;o.j=J;o.r=r;o.lv=LV;n++;}
  if(n){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);}
  toast(ng?'ほかの物があって最初の'+(rot?'向き':'場所')+'に戻せない物があります':n?'最初の'+(rot?'向き':'場所')+'に戻しました':'まだ動かしていません（最初のままです）');}
function selMove(di,dj,dl){const its=items.filter(o=>selSet.has(o.id));if(!its.length)return;if(!editable()){toast('改造は都市の中でだけできます');return;}const ms=symMates(its),all=its.concat(ms),sj=n=>n<its.length?dj:-dj;it0(all);
  const ids=new Set(all.map(o=>o.id));let ok=true,why='';for(const [n,o] of all.entries()){const nl=(o.lv||0)+dl;if(nl<0||nl>=NLV){ok=false;why=dl>0?'それより上の階はありません':'それより下の階はありません';break;}
    const w=fitsWhy(o,o.i+di,o.j+sj(n),o.r,ids,nl);if(!w.ok){ok=false;why=(n<its.length?'':'反対側の同じ物が動かせません：')+(w.why||'そこには置けません');break;}}
  if(ok&&symClash(all.map((o,n)=>[o,o.i+di,o.j+sj(n),o.r,(o.lv||0)+dl]),its.length)){ok=false;why='反対側の同じ物とぶつかります';}
  if(!ok){toast(why||'そこには置けません');return;}pushHist();all.forEach((o,n)=>{o.i+=di;o.j+=sj(n);o.lv=(o.lv||0)+dl;});if(dl)setLvKeep(its[0].lv);changed();}
function setLvKeep(k){const keep=new Set(selSet);curLv=k;selSet=keep;renderLvBar();}
function selWinBind(ab){const q=s=>ab.querySelectorAll(s);
  const sel=q('[data-sxs]')[0];if(sel)sel.onchange=()=>selbEdit(B=>{B.s=sel.value;},`形を「${BKT[sel.value].n}」にしました`);
  q('[data-sx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx,B=selbB();
    if(B){if(v.startsWith('b0')){selbEdit(B=>bkReset0(B,v.slice(2)),'最初に戻しました');return;}
      if(v.startsWith('df:')){const [,p_,s_]=v.split(':');selbEdit(B=>bkDeform(B,p_,s_));return;}
      if(v==='flip')selbEdit(B=>{B.f=!B.f;});
      else if(v.startsWith('z')&&v[1]!=='x'){const k=v[2];selbEdit(B=>{if((BKT[B.s]||{}).bg){B[k]=r3(clamp(B[k]*(v[1]==='+'?1.1:1/1.1),.02,8));return;}/* バギーの部品は薄い物が多いので、1割ずつ */let i=BKSZ.indexOf(B[k]);if(i<0)i=BKSZ.findIndex(s=>s>=B[k]);if(i<0)i=BKSZ.length-1;B[k]=BKSZ[clamp(i+(v[1]==='+'?1:-1),0,BKSZ.length-1)];});}
      else if(v.startsWith('zx')){const f=+v.slice(2);selbEdit(B=>{for(const k of['a','b','h'])B[k]=(BKT[B.s]||{}).bg?r3(clamp(B[k]*f,.02,8)):Math.round(clamp(B[k]*f,0.25,8)*100)/100;},`大きさを ×${f} にしました`);}
      else if(v.startsWith('ry')||v.startsWith('rx')){const d=+v.slice(2);selbEdit(B=>bkRot2(B,v[1],d));}
      else if(v[0]==='r'){const a=+v.slice(1)*Math.PI/180;selbEdit(B=>{const n=norm(B.n),t=norm(B.t),c=v3.cross(n,t),cs=Math.cos(a),sn=Math.sin(a);B.t=[0,1,2].map(i=>r3(t[i]*cs+c[i]*sn));});}
      else if(v[0]==='m'){const ax=v[1],am=v.includes(':')?+v.split(':')[1]:0.25,sg=v[2]==='+'?am:-am;selbEdit(B=>{const n=norm(B.n),t=norm(B.t),vv=norm(v3.cross(n,t));const D=ax==='t'?t:ax==='v'?(B.f?vv.map(x=>-x):vv):n;B.o=B.o.map((x,i)=>r3(x+D[i]*sg));});}
      else if(v.startsWith('k:')){const k=v.slice(2);selbEdit(B=>{if(k==='plain')delete B.k;else B.k=k;});}
      else if(v==='bdup'){if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const t=norm(B.t),C=JSON.parse(JSON.stringify(B));delete C._0;C.o=C.o.map((x,i)=>r3(x+t[i]*B.a));CFG.bk.push(C);let m=null;
        if(SELB.m!=null){CFG.bk.push(bkMirror(C));m=CFG.bk.length-1;}SELB={k:CFG.bk.indexOf(C),m};changed(true);toast('複製しました（横にずらして置きました）');}
      else if(v==='bdel'){if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const ks=[SELB.k,SELB.m].filter(k=>k!=null);CFG.bk=CFG.bk.filter((o,k)=>!ks.includes(k));SELB=null;changed(true);toast('ブロックを外しました');}
      else if(v==='bx'){SELB=null;showSel();}
      return;}
    const its=items.filter(o=>selSet.has(o.id));if(!its.length)return;
    if(v.startsWith('rot:')){it0(its);rotateSelAll(+v.slice(4));return;}
    if(v==='g0'||v==='rot0'){itReset0(its,v==='rot0');return;}
    if(v.startsWith('ry')){if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();for(const o of its){if(ITEMS[o.t].turn)continue;let a=v==='ry0'?0:(o.ry||0)+ +v.slice(3);a=((a+180)%360+360)%360-180;if(a)o.ry=a;else delete o.ry;}changed(true);return;}
    if(v.startsWith('ya')){if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();for(const o of its)if(ITEMS[o.t].turn){if(v==='ya0')delete o.a;else{o.a=((o.a||0)+ +v.slice(3))%24;if(!o.a)delete o.a;}}changed(true);return;}
    if(/^c(k|f|z0?):/.test(v)){CKUI.edit(v,its);return;}
    if(v.startsWith('wz:')){if(!editable()){toast('改造は都市の中でだけできます');return;}const z=+v.slice(3);let n=0,ng=0;pushHist();for(const o of its){if(!ITEMS[o.t].wsz)continue;const t=Object.assign({},o,{sz:z});if(fitsWhy(t,o.i,o.j,o.r,o.id,o.lv||0).ok){if(z>1)o.sz=z;else delete o.sz;n++;}else ng++;}
      changed(true);toast(ng?`場所が足りず「${WSZN[z]}」にできません`:`「${WSZN[z]}」にしました`);return;}
    if(v.startsWith('el')){if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();for(const o of its)if(elevOK(o)){const e=v==='el0'?0:clamp((+o.el||0)+ +v.slice(3),-30,60);if(e)o.el=e;else delete o.el;}changed(true);return;}
    if(v.startsWith('g:')){const [a,c]=v.slice(2).split(',').map(Number);const di=a*FRONT,dj=c*FRONT;selMove(di,dj,0);}
    else if(v==='gu')selMove(0,0,1);else if(v==='gd')selMove(0,0,-1);
    else if(v.startsWith('f:')){const [a,y,c]=v.slice(2).split(',').map(Number);pushHist();for(const o of its){const ck=ITEMS[o.t]&&ITEMS[o.t].cockpit,m=ck?12:2/* 操縦室は正面の外装だけが動く */,nx=clamp((o.ox||0)+a*FRONT*SELSTEP,-m,m),ny=clamp((o.oy||0)+y*SELSTEP,ck?-4:-1,oyMax(o)),nz=clamp((o.oz||0)+c*FRONT*SELSTEP,-m,m);
        if(nx)o.ox=r3(nx);else delete o.ox;if(ny)o.oy=r3(ny);else delete o.oy;if(nz)o.oz=r3(nz);else delete o.oz;}changed(true);}
    else if(v.startsWith('hy:')||v==='hy0'){const dy=v==='hy0'?null:+v.slice(3);pushHist();const h0=its.map(o=>[o.oy||0,o.sc||1]);for(const o of its){const ny=dy==null?0:clamp(r3((o.oy||0)+dy),ITEMS[o.t]&&ITEMS[o.t].cockpit?-4:-1,oyMax(o));if(ny)o.oy=ny;else delete o.oy;}changed(true);if(dy&&its.every((o,n)=>((o.oy||0)-h0[n][0])*dy<=1e-6)){history.pop();itBack(its,h0);toast(dy>0?'天井に当たるので、これより上げられません':'これより下げられません');}}
    else if(v==='f0'){pushHist();for(const o of its){delete o.ox;delete o.oy;delete o.oz;}changed(true);}
    else if(v==='fx0'||v==='fz0'){pushHist();for(const o of its)delete o[v==='fx0'?'ox':'oz'];changed(true);}
    else if(v.startsWith('tf')||v.startsWith('ts')){if(!editable()){toast('改造は都市の中でだけできます');return;}const f=v.slice(0,2);pushHist();for(const o of its){let a=v.endsWith('0')&&v.length===3?0:(o[f]||0)+ +v.slice(3);a=clamp(a,-180,180);if(a)o[f]=a;else delete o[f];}changed(true);}
    else if(v.startsWith('st:')){SELSTEP=+v.slice(3);selWinRender();}
    else if(v==='s+'||v==='s-'){pushHist();for(const o of its){let i=SELSC.indexOf(o.sc||1);if(i<0)i=4;const s=SELSC[clamp(i+(v==='s+'?1:-1),0,SELSC.length-1)];if(s===1)delete o.sc;else o.sc=s;}changed(true);}
    else if(v.startsWith('sc:')){if(!editable()){toast('改造は都市の中でだけできます');return;}const d=v==='sc:r'?null:+v.slice(3);pushHist();const s0=its.map(o=>[o.oy||0,o.sc||1]);for(const o of its){const s=d==null?1:r3(clamp((o.sc||1)+d,.1,5));if(s===1)delete o.sc;else o.sc=s;}changed(true);if(d&&its.every((o,n)=>((o.sc||1)-s0[n][1])*d<=1e-6)){history.pop();itBack(its,s0);toast(d>0?'天井に当たるか、いちばん大きいので、これより大きくできません':'これより小さくできません');}}
    else if(v==='s1'){pushHist();for(const o of its)delete o.sc;changed(true);}});}
// 選んだ物があるときは、小窓に選んだ物の調整だけを出す（下の帯の吹き出しの中身も小窓へ移す）
function selWinRender(){const pal=document.getElementById('pal');if(!pal)return;const aw=adjWinEnsure(),ab=document.getElementById('adjBody');if(!ab)return;
  let box=document.getElementById('adjSel');const on=selActive()&&!pal.classList.contains('hidden');
  if(!on){if(box)box.remove();ab.classList.remove('selm');aw.classList.remove('selw');
    const nAdj=ab.querySelectorAll('button,label,input').length;aw.style.display=nAdj&&ADJ.open&&!pal.classList.contains('hidden')?'flex':'none';
    aw.querySelector('.at').textContent='⚙ 調整：'+((TABL[palTab[editMode]]||palTab[editMode])||'');return;}
  if(!box){box=document.createElement('div');box.id='adjSel';ab.prepend(box);}
  const st=box.innerHTML?ab.scrollTop:0;box.innerHTML=selWinHtml();ab.classList.add('selm');aw.classList.add('selw');aw.style.display='flex';
  const B=selbB();aw.querySelector('.at').textContent='⚙ 選んだ物：'+(B?(BKT[B.s]||{n:'ブロック'}).n+((BKT[B.s]||{}).dk?'（飾り）':''):(()=>{const its=items.filter(o=>selSet.has(o.id));return its.length===1?ITEMS[its[0].t].name:its.length+'個';})());
  const sp=document.getElementById('selp'),pin=document.getElementById('selpIn');if(sp&&pin&&sp.style.display!=='none'){[...sp.children].forEach(c=>{if(c.tagName==='SPAN'&&c===sp.firstElementChild)return;pin.appendChild(c);});sp.style.display='none';}
  selWinBind(box);ab.scrollTop=st;}
{const _s=showSel;showSel=function(){_s();if(document.getElementById('adjBody'))selWinRender();};}
// 見た目の段階のボタン：作り直した小窓で手が付いていないときも効くように（2026-12-22。2回目の押しが効かなかった）
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[id^="sT"]');if(!b||b.onclick||!/^sT-?\d$/.test(b.id))return;const its=items.filter(o=>selSet.has(o.id));if(its.length===1&&ITEMS[its[0].t].tiers)setTier(its[0],+b.id.slice(2));});
{const _p=palPost;palPost=function(){_p();selWinRender();};}
// 小窓の✕：選んでいるときは選ぶのをやめる
{const w=adjWinEnsure();w.querySelector('.ax').onclick=e=>{e.stopPropagation();if(selActive()){SELB=null;SELW=null;selSet.clear();selRect=null;showSel();return;}ADJ.open=false;adjSave();buildPalette();};}
// 別の道具・タブに替えたら、ブロックの選択は外す
{const _pt=pickTool;pickTool=function(k){if(k!=='select'&&SELB){SELB=null;}return _pt(k);};}
{const _sw=switchTab;switchTab=function(n){if(SELB)SELB=null;return _sw(n);};}
// ---- 足回り（履帯・タイヤ・脚）も「見る」でタップすると選べる。小窓で動かす・大きさ・向き ----
let SELG=null;// {kind:'tire'|'leg',i,j} または {kind:'track',k}
{const _gs=gearGrabStart;gearGrabStart=function(x,y){const r=_gs(x,y);if(!r&&SELG){SELG=null;showSel();}return r;};}
{const _ge=gearGrabEnd;gearGrabEnd=function(){const g=ggrab,mv=_ge();if(g){
    if(g.kind==='track')SELG={kind:'track',k:g.k};else{const p=g.P[g.k];const P=mv?((g.kind==='tire'?tireCfg():legCfg()).P||[]):g.P;const q=mv?P[g.k]:p;SELG=q?{kind:g.kind,i:q.i,j:q.j}:null;}
    selSet.clear();SELB=null;showSel();}return mv;};}
function selgP(){if(!SELG||SELG.kind==='track')return null;const c=SELG.kind==='tire'?tireCfg():legCfg();const P=(c.P||(SELG.kind==='tire'?tireStdCells():legStdCells())).map(p=>Object.assign({},p));
  const k=P.findIndex(p=>p.i===SELG.i&&p.j===SELG.j);if(k<0)return null;const sym=SELG.kind==='tire'?TIRESYM:LEGSYM;const m=sym?P.findIndex((p,n)=>n!==k&&p.i===P[k].i&&p.j===W-1-P[k].j):-1;return{c,P,k,m};}
function selgT(){return SELG&&SELG.kind==='track'&&customTracks()&&CFG.tracks?CFG.tracks[SELG.k]:null;}
function selgOn(){return editMode==='ext'&&gearView()&&!!(selgT()||selgP());}
function selgSave(kind,P){if(kind==='tire')CFG.tires=Object.assign({},tireCfg(),{on:true,P});else CFG.legs=Object.assign({on:true},legCfg(),{P});}
function selgEdit(fn,msg){if(!editable()){toast('改造は都市の中でだけできます');return;}const snap=snapshot();const r=fn();if(r===false)return;history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);buildPalette();if(msg)toast(msg);}
function selgMove(di,dj){if(SELG.kind==='track'){const T=selgT();if(!T)return;selgEdit(()=>{const N=Object.assign({},T,{x0:T.x0+di,x1:T.x1+di,z0:T.z0+dj,z1:T.z1+dj});if(Array.isArray(T.cuts))N.cuts=T.cuts.map(c=>c+di);
      if(CFG.tracks.some((U,n)=>n!==SELG.k&&Math.min(U.x0,U.x1)<Math.max(N.x0,N.x1)&&Math.max(U.x0,U.x1)>Math.min(N.x0,N.x1)&&U.z0<N.z1&&U.z1>N.z0)){toast('ほかの履帯に当たるので動かせません');return false;}
      if(Math.abs((N.z0+N.z1)/2)>W/2+6||Math.max(N.x0,N.x1)>L/2+6||Math.min(N.x0,N.x1)<-L/2-6){toast('それ以上は動かせません');return false;}CFG.tracks[SELG.k]=N;});return;}
  const S=selgP();if(!S)return;const {P,k,m}=S;const ok=SELG.kind==='tire'?(i,j)=>hullAt(i,j)||(i>=0&&i<L&&hullCol(i).length>0):legCfg().at==='under'?(i,j)=>hullAt(i,j):(i,j)=>!!legSideCell(i,j);
  selgEdit(()=>{P[k].i+=di;P[k].j+=dj;if(m>=0){P[m].i+=di;P[m].j-=dj;}if([k,m].filter(n=>n>=0).some(n=>!cyOk(P[n])&&!ok(P[n].i,P[n].j))){toast(SELG.kind==='tire'?'車体の下か、車体の横（車体がある列）にだけ置けます':'そこには脚を付けられません');return false;}
    const key=new Set();for(const p of P){const q=p.i+','+p.j;if(key.has(q)){toast('そこにはもう置いてあります');return false;}key.add(q);}selgSave(SELG.kind,P);SELG.i=P[k].i;SELG.j=P[k].j;});}
function selgSet(fn,msg){const S=selgP();if(!S)return;selgEdit(()=>{for(const n of[S.k,S.m])if(n>=0)if(fn(S.P[n],n===S.m)===false)return false;selgSave(SELG.kind,S.P);},msg);}
const TRRS=()=>[...TRR,1,1.5];
function selgHtml(){let h='';const mvb='<div class="ahd">1マスずつ動かす</div>'+SB('gm:1,0','⬆','前へ','1マス')+SB('gm:-1,0','⬇','後ろへ','1マス')+SB('gm:0,-1','⬅','左へ','1マス')+SB('gm:0,1','➡','右へ','1マス')+SB('g0m','↺','最初の場所',null);
  if(SELG.kind==='track'){const T=selgT(),r=T.r>0?T.r:CFG.wr,w=+(T.z1-T.z0).toFixed(2),len=+Math.abs(T.x1-T.x0).toFixed(2);
    h+=mvb+'<div class="ahd">大きさ</div>'+SV('転輪の直径',(r*2).toFixed(1)+'m')+SB('tr-','','−',null)+SB('tr+','','＋',null)+SB('g0r','↺','最初に',null)+SV('幅',w+'m')+SB('tw-','','−',null)+SB('tw+','','＋',null)+SB('g0w','↺','最初に',null)+SV('長さ',len+'m')+SB('tl-','','−',null)+SB('tl+','','＋',null)+SB('g0l','↺','最初に',null);
    h+='<div class="ahd">そのほか</div>'+SB('gdel','✕','この履帯を消す',null)+SB('gx','','選ぶのをやめる',null);return h;}
  const S=selgP();const p=S.P[S.k];
  if(SELG.kind==='tire'){const di=Math.max(0,TIRED.findIndex(v=>Math.abs(v-(p.d||tireSelD()))<0.01)),wr=(p.w||tireSelW())/(p.d||tireSelD());
    h+=mvb+'<div class="ahd">大きさ</div>'+SV('直径',(p.d||tireSelD())+'m')+SB('td-','','−',null)+SB('td+','','＋',null)+SB('g0d','↺','最初に',null)+SV('幅',(p.w||tireSelW())+'m')+SB('tw-','','−',null)+SB('tw+','','＋',null)+SB('g0w','↺','最初に',null);
    if(!hullAt(p.i,p.j))h+='<div class="ahd">車体からの距離</div>'+SV('距離',(p.o||0)+'m')+SB('tomin','⇥▮','車体の下へ','いちばん奥')+SB('to-','⇥⇤','近づける','0.25m')+SB('to+','⇤⇥','離す','0.25m')+SB('to0','▮⇤','車体の横に','0m')+SB('g0o','↺','最初に',null);
    h+='<div class="ahd">そのほか</div>'+SB('gdel','✕','このタイヤを外す',S.m>=0?'左右とも':'')+SB('gx','','選ぶのをやめる',null);return h;}
  h+=mvb+'<div class="ahd">向き・傾き</div>'+SV('向き',legAngName(p.a||0))+SB('la-','↶',bipT()?'内へ':'後ろへ','15°')+SB('la+','↷',bipT()?'外へ':'前へ','15°')+SB('g0a','↺','最初に',null)+SV('傾き',legTiltName(p.t||0))+SB('lt-','⤵',bipT()?'後ろへ':'下へ','10°')+SB('lt+','⤴',bipT()?'前へ':'上へ','10°')+SB('g0t','↺','最初に',null);
  h+='<div class="ahd">そのほか</div>'+SB('gdel','✕','この脚を消す',S.m>=0?'左右とも':'')+SB('gx','','選ぶのをやめる',null);return h;}
// 足回りの最初の状態（初めて変える前の値を _0 に残す。作者の指示 2026-12-18）
function selg0(){if(SELG.kind==='track'){const T=selgT();if(T&&!T._0)T._0={x0:T.x0,x1:T.x1,z0:T.z0,z1:T.z1,r:T.r||0,cuts:Array.isArray(T.cuts)?T.cuts.slice():null};return;}
  const S=selgP();if(!S)return;let nw=false;for(const n of[S.k,S.m])if(n>=0&&!S.P[n]._0){const q=S.P[n];q._0={i:q.i,j:q.j,d:q.d||0,w:q.w||0,o:q.o||0,a:q.a||0,t:q.t||0};nw=true;}if(nw)selgSave(SELG.kind,S.P);}
function selgReset0(v){const w=v.slice(2);
  if(SELG.kind==='track'){const T=selgT();if(!T||!T._0)return;const Z=T._0,o={x0:T.x0,x1:T.x1,z0:T.z0,z1:T.z1,r:T.r,cuts:T.cuts};
    const hit=()=>CFG.tracks.some((U,n)=>n!==SELG.k&&Math.min(U.x0,U.x1)<Math.max(T.x0,T.x1)&&Math.max(U.x0,U.x1)>Math.min(T.x0,T.x1)&&U.z0<T.z1&&U.z1>T.z0);
    selgEdit(()=>{if(w==='m'){const dx=(Z.x0+Z.x1-T.x0-T.x1)/2,dz=(Z.z0+Z.z1-T.z0-T.z1)/2;T.x0+=dx;T.x1+=dx;T.z0+=dz;T.z1+=dz;if(Array.isArray(T.cuts))T.cuts=T.cuts.map(c=>c+dx);}
      else if(w==='r'){if(Z.r)T.r=Z.r;else delete T.r;}
      else if(w==='w'){const c=(T.z0+T.z1)/2,w0=Z.z1-Z.z0;if(Math.abs(c)>W/2){if(c<0)T.z0=T.z1-w0;else T.z1=T.z0+w0;}else{T.z0=c-w0/2;T.z1=c+w0/2;}}
      else if(w==='l'){const c=(T.x0+T.x1)/2,h0=Math.abs(Z.x1-Z.x0)/2,sg=T.x0<=T.x1?1:-1;T.x0=c-sg*h0;T.x1=c+sg*h0;if(Array.isArray(T.cuts))T.cuts=T.cuts.filter(q=>q>Math.min(T.x0,T.x1)+1.3&&q<Math.max(T.x0,T.x1)-1.3);}
      if(hit()){Object.assign(T,o);toast('ほかの履帯に当たるので戻せません');return false;}},'最初に戻しました');return;}
  const S=selgP();if(!S)return;const Z=S.P[S.k]._0;if(!Z)return;
  if(w==='m'){selgMove((Z.i-S.P[S.k].i),(Z.j-S.P[S.k].j));return;}
  selgSet(p=>{const z=p._0;if(!z)return;if(w==='d'){if(z.d)p.d=z.d;else delete p.d;if(z.w)p.w=z.w;else delete p.w;}else if(w==='w'){if(z.w)p.w=z.w;else delete p.w;}
    else{const f={o:'o',a:'a',t:'t'}[w];if(z[f])p[f]=z[f];else delete p[f];}},'最初に戻しました');}
function selgBind(box){box.querySelectorAll('[data-sx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx;
  if(v==='gx'){SELG=null;showSel();return;}
  if(v!=='gdel')selg0();
  if(v.startsWith('g0')){selgReset0(v);return;}
  if(v.startsWith('gm:')){const [a,c]=v.slice(3).split(',').map(Number);selgMove(a*FRONT,c*FRONT);return;}
  if(SELG.kind==='track'){const T=selgT();if(!T)return;
    if(v==='gdel'){selgEdit(()=>{CFG.tracks.splice(SELG.k,1);SELG=null;},'履帯を消しました');return;}
    if(v==='tr+'||v==='tr-'){const L0=TRRS(),r=T.r>0?T.r:CFG.wr;let i=L0.findIndex(x=>Math.abs(x-r)<0.01);if(i<0)i=L0.findIndex(x=>x>r);if(i<0)i=L0.length-1;const n=L0[clamp(i+(v==='tr+'?1:-1),0,L0.length-1)];selgEdit(()=>{T.r=n;},`転輪の直径を ${(n*2).toFixed(1)}m にしました`);return;}
    if(v==='tw+'||v==='tw-'){const c=(T.z0+T.z1)/2,w=clamp(+(T.z1-T.z0).toFixed(2)+(v==='tw+'?0.2:-0.2),0.4,3.8),side=Math.abs(c)>W/2,o={z0:T.z0,z1:T.z1};
      selgEdit(()=>{if(side){if(c<0)T.z0=T.z1-w;else T.z1=T.z0+w;}else{T.z0=c-w/2;T.z1=c+w/2;}if(CFG.tracks.some((U,n)=>n!==SELG.k&&Math.min(U.x0,U.x1)<Math.max(T.x0,T.x1)&&Math.max(U.x0,U.x1)>Math.min(T.x0,T.x1)&&U.z0<T.z1&&U.z1>T.z0)){T.z0=o.z0;T.z1=o.z1;toast('隣の履帯に当たります');return false;}},`履帯の幅を ${w.toFixed(1)}m にしました`);return;}
    if(v==='tl+'||v==='tl-'){const d=v==='tl+'?0.5:-0.5,a=Math.min(T.x0,T.x1),b=Math.max(T.x0,T.x1);if(b-a+2*d<2.6&&d<0){toast('それより短くはできません（2.6m以上）');return;}
      selgEdit(()=>{const o={x0:T.x0,x1:T.x1};if(T.x0<=T.x1){T.x0-=d;T.x1+=d;}else{T.x1-=d;T.x0+=d;}if(Array.isArray(T.cuts))T.cuts=T.cuts.filter(c=>c>Math.min(T.x0,T.x1)+1.3&&c<Math.max(T.x0,T.x1)-1.3);
        if(CFG.tracks.some((U,n)=>n!==SELG.k&&Math.min(U.x0,U.x1)<Math.max(T.x0,T.x1)&&Math.max(U.x0,U.x1)>Math.min(T.x0,T.x1)&&U.z0<T.z1&&U.z1>T.z0)){Object.assign(T,o);toast('ほかの履帯に当たります');return false;}},'履帯の長さを変えました');return;}
    return;}
  if(v==='gdel'){const S=selgP();if(!S)return;selgEdit(()=>{const P=S.P.filter((p,n)=>n!==S.k&&n!==S.m);selgSave(SELG.kind,P);SELG=null;},'外しました');return;}
  if(v==='td+'||v==='td-')selgSet(p=>{const d=p.d||tireSelD(),wr=(p.w||tireSelW())/d;if(p.m||W<3&&d<1.6){/* 二輪・トライクと細い車体は、5cmずつ */p.d=+clamp(d+(v==='td+'?.05:-.05),.5,1.6).toFixed(2);p.w=+(p.d*wr).toFixed(2);return;}let i=TIRED.findIndex(x=>Math.abs(x-d)<0.01);if(i<0)i=2;const nd=TIRED[clamp(i+(v==='td+'?1:-1),0,TIRED.length-1)];p.d=nd;p.w=+(nd*wr).toFixed(2);},'タイヤの大きさを変えました');
  else if(v==='tw+'||v==='tw-')selgSet(p=>{const d=p.d||tireSelD(),wr=(p.w||tireSelW())/d;if(p.m||W<3&&d<1.6){p.d=d;p.w=+clamp(d*wr+(v==='tw+'?.02:-.02),.08,.9).toFixed(2);return;}let i=TIREWR.findIndex(x=>x>=wr-0.005);if(i<0)i=TIREWR.length-1;p.d=d;p.w=+(d*TIREWR[clamp(i+(v==='tw+'?1:-1),0,TIREWR.length-1)]).toFixed(2);},'タイヤの幅を変えました');
  else if(v==='tomin'||v==='to0')selgSet(p=>{if(hullAt(p.i,p.j))return;const o=v==='to0'?0:tireOMin(p);if(o)p.o=o;else delete p.o;},v==='to0'?'車体の横に戻しました':'車体の下へいちばん奥まで寄せました');
  else if(v==='to+'||v==='to-')selgSet(p=>{if(hullAt(p.i,p.j))return;const o=clamp((p.o||0)+(v==='to+'?0.25:-0.25),tireOMin(p),4);if(o)p.o=o;else delete p.o;},'車体からの距離を変えました（マイナスは車体の下へ入った分）');
  else if(v==='la+'||v==='la-')selgSet((p,mir)=>{const a=clamp((p.a||0)+(v==='la+'?15:-15),-60,60);if(a)p.a=a;else delete p.a;},'脚の向きを変えました');
  else if(v==='lt+'||v==='lt-')selgSet(p=>{const t=clamp((p.t||0)+(v==='lt+'?10:-10),-30,30);if(t)p.t=t;else delete p.t;},'付け根の傾きを変えました');});}
// 小窓に出す（ブロック・家具と同じ小窓）
{const _a=selActive;selActive=function(){return selgOn()||_a();};}
{const _h=selWinHtml;selWinHtml=function(){return selgOn()?selgHtml():_h();};}
{const _b=selWinBind;selWinBind=function(box){if(selgOn())return selgBind(box);return _b(box);};}
{const _r=selWinRender;selWinRender=function(){_r();if(selgOn()){const aw=document.getElementById('adjWin');aw.querySelector('.at').textContent='⚙ 選んだ物：'+({tire:'タイヤ',leg:'脚',track:'履帯'})[SELG.kind];}};}
// 選んだ足回りの印
{const _f=floorMarkParts;floorMarkParts=function(){const out=_f();if(!selgOn())return out;const y=FY+0.16,C='#ffd25a';
  if(SELG.kind==='track'){const T=selgT();const a=Math.min(T.x0,T.x1),b=Math.max(T.x0,T.x1);for(const [x0,z0,x1,z1] of[[a,T.z0,b,T.z0+0.12],[a,T.z1-0.12,b,T.z1],[a,T.z0,a+0.12,T.z1],[b-0.12,T.z0,b,T.z1]])out.push(boxPart(x0,y,z0,x1,y+0.05,z1,C,{em:1}));}
  else{const S=selgP();for(const n of[S.k,S.m])if(n>=0){const p=S.P[n],x=p.i-L/2,z=p.j-W/2;out.push(boxPart(x-0.05,y,z-0.05,x+1.05,y+0.05,z+1.05,C,{em:1}));}}
  return out;};}
{const _pt=pickTool;pickTool=function(k){if(k!=='select'&&SELG)SELG=null;return _pt(k);};}
{const _sw=switchTab;switchTab=function(n){if(SELG)SELG=null;return _sw(n);};}
/* ==== ARMS-UI-START：脚の組み立てと腕の工房（「⛓ 足回り」の「種類」と「腕」、「🎨 塗装」の「足回り」、「見る」で選んだ腕の小窓） ==== */
PAINT.armAdd={name:'腕を置く',col:'#c2541e',v:1,floor:1,track:'armadd'};PAINT.armDel={name:'腕を外す',col:'#c44',v:0,floor:1,track:'armdel'};PAINT.armPaint={name:'腕を塗る',col:'#c08a20',v:1,floor:1,track:'armpaint'};
ERASERS.push('armDel');
TABS.ext.splice(TABS.ext.indexOf('足装甲')+1,0,'腕');
{const g=PGROUPS.ext.find(x=>x[0]==='⛓ 足回り');if(g)g[1].splice(g[1].indexOf('足装甲')+1,0,'腕');}
function armEdit(kind,i0,i1,j0,j1){const P=armCfg().P;const inR=(i,j)=>i>=i0&&i<=i1&&j>=j0&&j<=j1,hit=p=>inR(p.i,p.j)||ARMSYM&&inR(p.i,W-1-p.j);
  if(kind==='armadd'){let n=0,bad=0,full=false;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const cs=[[i,j]];if(ARMSYM&&W-1-j!==j)cs.push([i,W-1-j]);
      for(const [a,b] of cs){const d=armDir(a,b);if(!d){bad++;continue;}const e=P.find(p=>p.i===a&&p.j===b);
        if(e){e.k=ARMSEL.k;e.sz=ARMSEL.sz;e.st=ARMSEL.st;e.l0=ARMSEL.l0;e.l1=ARMSEL.l1;e.nl=ARMSEL.nl;e.o=ARMSEL.o;e.mh=ARMSEL.mh;e.fl=ARMSEL.fl;e.sl=ARMSEL.sl;e.csz=ARMSEL.csz;for(const q of['fz','fy'])if(ARMSEL[q])e[q]=1;else delete e[q];if(ARMSEL.la1)e.la1=ARMSEL.la1;else delete e.la1;if(ARMSEL.las)e.las=ARMSEL.las;else delete e.las;if(ARMSEL.lat)e.lat=ARMSEL.lat;else delete e.lat;if(ARMSEL.k==='claw')e.cs=ARMSEL.cs;if(ARMSEL.la)e.la=ARMSEL.la;else delete e.la;n++;continue;}
        if(P.length>=16){full=true;continue;}P.push(Object.assign({i:a,j:b,mv:1,k:ARMSEL.k,sz:ARMSEL.sz,st:ARMSEL.st,a:d[1]?30:20,t:0,l0:ARMSEL.l0,l1:ARMSEL.l1,nl:ARMSEL.nl,o:ARMSEL.o,mh:ARMSEL.mh,csz:ARMSEL.csz,fl:ARMSEL.fl,sl:ARMSEL.sl},ARMSEL.la?{la:ARMSEL.la}:{},ARMSEL.la1?{la1:ARMSEL.la1}:{},ARMSEL.las?{las:ARMSEL.las}:{},ARMSEL.lat?{lat:ARMSEL.lat}:{},ARMSEL.k==='claw'?{cs:ARMSEL.cs}:{},ARMSEL.fz?{fz:1}:{},ARMSEL.fy?{fy:1}:{}));n++;}}
    if(!n){toast(full?'腕は16本までです':'車体のすぐ外側のマス（黄色い線のすぐ外）をタップしてください');return false;}
    CFG.arms={P};toast(`「${ARMK[ARMSEL.k].n}」の腕を付けました（腕は全部で${P.length}本）`);return true;}
  if(kind==='armdel'){const N=P.filter(p=>!hit(p));if(N.length===P.length){toast('そこに腕がありません');return false;}CFG.arms={P:N};toast(`腕を${P.length-N.length}本外しました`);return true;}
  if(kind==='armpaint'){let n=0;for(const p of P)if(hit(p)){if(AGPC)p[AGPT]=ptKeep(AGPC,p[AGPT]);else delete p[AGPT];n++;}if(!n){toast('そこに腕がありません');return false;}CFG.arms={P};toast(`腕${n}本の${AGPT==='ac'?'装甲':'本体'}を${AGPC?'塗りました':'元の色に戻しました'}`);return true;}
  return false;}
{const _te=trackEdit;trackEdit=function(kind,i0,i1,j0,j1){if(/^arm/.test(kind)){setTimeout(()=>{if(isTrackTab(palTab.ext))buildPalette();},0);return armEdit(kind,i0,i1,j0,j1);}return _te(kind,i0,i1,j0,j1);};}
{const _pt=pickTool;pickTool=function(k){const r=_pt(k);if(PAINT[k]&&/^arm/.test(PAINT[k].track||''))toast(k==='armAdd'?`黄色い線のすぐ外側（車体の横・前・後ろ）のマスをタップすると、「${ARMK[ARMSEL.k].n}」の腕を付けます`+(ARMSYM?'（左右対称に2本ずつ）':''):k==='armDel'?'腕の付け根（紫の印）をタップするか囲むと外します':'腕の付け根（紫の印）をタップするか囲むと塗ります');return r;};}
// 真上の図：腕の付け根（紫）と向きの線。「腕を置く」のときは置けるマスを緑に
{const _d=drawPlaceGrid;drawPlaceGrid=function(VM){_d(VM);if(!isTrackTab(palTab.ext)||palTab.ext==='エンジン')return;const y=FY+0.1,o=[],m=[],X=i=>i-L/2,Z=j=>j-W/2,P=armCfg().P;
  if(tool==='armAdd')for(let j=-2;j<W+2;j++)for(let i=-2;i<L+2;i++)if(armDir(i,j))m.push(boxPart(X(i)+0.08,y,Z(j)+0.08,X(i+1)-0.08,y+0.01,Z(j+1)-0.08,'#5aff6a',{em:1}));
  for(const p of P){const q=armPose(p);if(!q)continue;const an=q.th-q.ys*p.a*Math.PI/180,cx=X(p.i)+0.5,cz=Z(p.j)+0.5;
    for(let k=1;k<=6;k++){const d=0.16+k*0.17,px=cx+Math.cos(an)*d,pz=cz-Math.sin(an)*d;o.push(boxPart(px-0.07,y+0.05,pz-0.07,px+0.07,y+0.08,pz+0.07,k===6?'#ffffff':'#d8a0ff',{em:1}));}
    o.push(boxPart(X(p.i)+0.14,y+0.03,Z(p.j)+0.14,X(p.i+1)-0.14,y+0.07,Z(p.j+1)-0.14,'#a050e0',{em:1}));o.push(boxPart(X(p.i)+0.36,y+0.07,Z(p.j)+0.36,X(p.i+1)-0.36,y+0.09,Z(p.j+1)-0.36,'#2a2c28',{em:1}));}
  gl.disable(gl.DEPTH_TEST);if(m.length)drawMesh(dynMesh('pgridam',m),VM,{alpha:0.28});if(o.length)drawMesh(dynMesh('pgridao',o),VM,{alpha:0.95});gl.enable(gl.DEPTH_TEST);};}
// ---- 工房のタブ ----
{const B=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,
   K=(a,v,on,n,sm,ic)=>`<button class="it${on?' on':''}" data-${a}="${v}" data-keep="1">${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,
   T=(t,ic,n,sm)=>`<button class="it${tool===t?' on':''}" data-tool="${t}"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic}</div>${n}<small>${sm}</small></button>`,
   IMG=u=>u?`<img src="${u}" style="width:44px;height:30px;object-fit:contain;display:block;margin:0 auto 2px">`:'<div style="font-size:15px;line-height:18px;margin-bottom:2px">◆</div>',
   HELP=t=>`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:270px">${t}</div>`;
 // 種類（脚のとき）：節ごとの形とつま先
 const _o=EXTTABS['履帯'];EXTTABS['履帯']=()=>{let h=_o();if(!legMode())return h;const g=legCfg();
   ['太ももの形','すねの形','足先の形'].forEach((nm,i)=>{h+=SEP(nm)+Object.entries(LSEG).map(([k,d])=>K('lseg',i+':'+k,g.S[i]===k,d.n,k==='armor'?'今までの節':d.sm,IMG(armIcon('seg',k)))).join('');});
   h+=SEP('つま先')+Object.entries(LTOE).map(([k,d])=>K('ltoe',k,g.toe===k,d.n,d.sm,k==='std'?'<div style="font-size:15px;line-height:18px;margin-bottom:2px">🦶</div>':IMG(armIcon('toe',k)))).join('');
   return h+HELP('脚は「太もも・すね・足先」の節ごとに形を選べます（「装甲板」が今までの節）。つま先は地面に着く足の形で、「形のまま」は脚の形に合わせた足先です。腕は「腕」のタブで付けます');};
 // 腕
 EXTTABS['腕']=()=>{const P=armCfg().P;let h=SEP('腕の先端')+Object.entries(ARMK).map(([k,d])=>K('armk',k,ARMSEL.k===k,d.n,d.sm,IMG(armIcon('tool',k)))).join('');
   if(ARMSEL.k==='claw')h+=CLAWGRP.map(([t,f])=>SEP(t)+Object.entries(CLAWS).filter(([k])=>f(k)).map(([k,d])=>K('armcs',k,ARMSEL.cs===k,d.n,d.sm,IMG(armIcon('claw',k)))).join('')).join('');
   h+=SEP('付ける')+`<div data-keep="1" style="padding:4px 8px;font-size:13px;line-height:1.5;min-width:92px">腕 ${P.length}本<br>${ARMSZN[ARMSEL.sz]}・${LSEG[ARMSEL.st].n}</div>`+T('armAdd','＋','腕を付ける','マスをタップ')+T('armDel','✕','腕を外す','タップ・囲む');
   h+=SEP('先端の反転')+B('armfz',ARMSEL.fz?0:1,!!ARMSEL.fz,'左右反転',ARMSEL.fz?'オン':'オフ','⇋')+B('armfy',ARMSEL.fy?0:1,!!ARMSEL.fy,'上下反転',ARMSEL.fy?'オン':'オフ','⇅');
   h+=SEP('先端')+Object.entries(ARMK).map(([k,d])=>B('armk',k,ARMSEL.k===k,d.n,d.sm)).join('');   // 「⚙ 調整」の小窓でも先端を選べる（作者の希望）
   if(ARMSEL.k==='claw')h+=CLAWGRP.map(([t,f])=>SEP(t+' ')+Object.entries(CLAWS).filter(([k])=>f(k)).map(([k,d])=>B('armcs',k,ARMSEL.cs===k,d.n,d.sm)).join('')).join('')+SEP('ハサミの大きさ')+`<div class="it" style="min-width:230px;display:flex;flex-direction:column;align-items:stretch;gap:2px"><input type="range" min="0.5" max="2" step="0.05" value="${ARMSEL.csz||1}" data-cszr="pre" style="width:210px"><small data-cszv="pre">×${(+(ARMSEL.csz||1)).toFixed(2)}（0.5〜2倍）</small></div>`+SEP('ハサミの長さ')+ARMLN.map((n,k)=>B('armfl',k,ARMSEL.fl===k,n)).join('')+SEP('袖の長さ')+CLAWSN.map((n,k)=>B('armsl',k,ARMSEL.sl===k,n)).join('');
   h+=SEP('大きさ')+[1,2,3,4,5].map(s=>B('armsz',s,ARMSEL.sz===s,ARMSZN[s],['','腕の長さ2.5m','3.5m','5m','7m','10m'][s])).join('');
   h+=SEP('節の形')+Object.entries(LSEG).map(([k,d])=>B('armst',k,ARMSEL.st===k,d.n,d.sm)).join('');
   h+=SEP('上腕の長さ')+ARMLN.map((n,k)=>B('armln','0:'+k,ARMSEL.l0===k,n)).join('')+SEP('前腕の長さ')+ARMLN.map((n,k)=>B('armln','1:'+k,ARMSEL.l1===k,n)).join('')+SEP('付け根の長さ')+ARMNN.map((n,k)=>B('armnl',k,ARMSEL.nl===k,n)).join('')+SEP('車体からの距離')+[0,.5,1,1.5,2,3,4].map(v=>B('armo',v,ARMSEL.o===v,v?v+'m':'車体に付ける')).join('')+SEP('付け根の高さ')+[-1,0,1,2,3,5,8].map(v=>B('armmh',v,ARMSEL.mh===v,v?(v>0?'+':'')+v+'m':'ふつう')).join('');
   h+=SEP('上腕の装甲')+B('armla','',!ARMSEL.la,'なし','装甲なし')+Object.keys(GEARC.LA).map(k=>B('armla',k,ARMSEL.la===k,GEARL.LA[k])).join('');
   h+=SEP('前腕の装甲')+B('armla1','',!ARMSEL.la1,'上腕と同じ')+B('armla1','none',ARMSEL.la1==='none','なし','装甲なし')+Object.keys(GEARC.LA).map(k=>B('armla1',k,ARMSEL.la1===k,GEARL.LA[k])).join('');
   if(ARMSEL.k==='claw')h+=SEP('袖の装甲（手首からハサミまでの筒）')+B('armlas','',!ARMSEL.las,'なし','装甲なし')+B('armlas','same',ARMSEL.las==='same','前腕と同じ')+Object.keys(GEARC.LA).map(k=>B('armlas',k,ARMSEL.las===k,GEARL.LA[k])).join('')+SEP('袖だけの装甲')+Object.entries(SLV).map(([k,d])=>B('armlas',k,ARMSEL.las===k,d.n,d.sm)).join('');
   else h+=SEP('先端の装甲')+B('armlat','',!ARMSEL.lat,'なし','装甲なし')+B('armlat','same',ARMSEL.lat==='same','前腕と同じ')+Object.keys(GEARC.LA).map(k=>B('armlat',k,ARMSEL.lat===k,GEARL.LA[k])).join('')+SEP('袖と先端だけの装甲')+Object.entries(SLV).map(([k,d])=>B('armlat',k,ARMSEL.lat===k,d.n,d.sm)).join('');
   h+=SEP('左右対称')+B('armsym',ARMSYM?0:1,ARMSYM,'左右対称',ARMSYM?'オン':'オフ');
   return h+HELP('先端を選んでから「腕を付ける」で、黄色い線のすぐ外側（車体の横・前・後ろ）のマスをタップします。横の腕はカニのように上腕を上げ、前腕を前へ折り返します。大きさ（小・中・大）・節の形・装甲は「形と色」で選んでから付けます（大きいほど警告の帯・灯火・装甲・油圧などが増えます）。付けた腕は「見る」でタップすると、先端・大きさ・向きなどを変えられます。色は「🎨 塗装」の「足回り」で塗ります。履帯・脚・タイヤのどれにも付けられます。見た目だけで、性能は変わりません');};
 // 塗装：腕も塗る
 // 腕の塗装は脚と同じ並び（塗る・本体／装甲・色・元の色・全部に塗る）にし、色と塗る所は脚とは別に覚える（作者の指示 2026-12-16）
 const _c=EXTTABS['足回りの色'];EXTTABS['足回りの色']=()=>_c()+SEP('腕を塗る')+`<button class="it${tool==='armPaint'?' on':''}" data-tool="armPaint"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🖌</div>塗る<small>タップ・囲む</small></button>`+B('agpt','pc',AGPT==='pc','本体を塗る','腕そのもの')+B('agpt','ac',AGPT==='ac','装甲を塗る','腕・袖・先端の装甲')
   +GEARCOLS.map(([c,n])=>`<button class="it${AGPC===c?' on':''}" data-agpc="${c}" style="min-width:44px"><div class="sw" style="background:${c}"></div>${n}</button>`).join('')+B('agpc','',!AGPC,'元の色','塗装を消す','<div class="sw" style="background:linear-gradient(135deg,#6a6c48 50%,#c89a2a 50%)"></div>')+B('arpall',1,false,'全部に塗る','全部の腕');
 const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal)return;
   const setLeg=(fn,msg)=>{if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const g=legCfg();CFG.legs=Object.assign({on:legMode()},g);fn(CFG.legs);changed(true);buildPalette();toast(msg);};
   pal.querySelectorAll('[data-lseg]').forEach(b=>b.onclick=()=>{const [i,k]=b.dataset.lseg.split(':');setLeg(g=>{g.S=(g.S||['armor','armor','armor']).slice();g.S[+i]=k;},`${['太もも','すね','足先'][+i]}を「${LSEG[k].n}」の形にしました`);});
   pal.querySelectorAll('[data-ltoe]').forEach(b=>b.onclick=()=>setLeg(g=>g.toe=b.dataset.ltoe,`つま先を「${LTOE[b.dataset.ltoe].n}」にしました`));
   for(const [q,n] of[['fz','左右反転'],['fy','上下反転']])pal.querySelectorAll('[data-arm'+q+']').forEach(b=>b.onclick=()=>{ARMSEL[q]=ARMSEL[q]?0:1;buildPalette();toast(`これから付ける腕の先端の${n}を${ARMSEL[q]?'オンにしました'+armFlipMsg(q,ARMSEL.k):'オフにしました'}`);});
   pal.querySelectorAll('[data-armk]').forEach(b=>b.onclick=()=>{ARMSEL.k=b.dataset.armk;pickTool('armAdd');buildPalette();});
   pal.querySelectorAll('[data-armcs]').forEach(b=>b.onclick=()=>{ARMSEL.k='claw';ARMSEL.cs=b.dataset.armcs;pickTool('armAdd');buildPalette();toast(`「${CLAWS[ARMSEL.cs].n}」を付けます。黄色い線のすぐ外側のマスをタップしてください`);});
   pal.querySelectorAll('[data-armsz]').forEach(b=>b.onclick=()=>{ARMSEL.sz=+b.dataset.armsz;buildPalette();toast(`これから付ける腕を「${ARMSZN[ARMSEL.sz]}」にします`);});
   pal.querySelectorAll('[data-armst]').forEach(b=>b.onclick=()=>{ARMSEL.st=b.dataset.armst;buildPalette();toast(`これから付ける腕の節を「${LSEG[ARMSEL.st].n}」にします`);});
   pal.querySelectorAll('[data-armln]').forEach(b=>b.onclick=()=>{const [g,k]=b.dataset.armln.split(':').map(Number);ARMSEL['l'+g]=k;buildPalette();toast(`これから付ける腕の${g?'前腕':'上腕'}を「${ARMLN[k]}」にします`);});
   pal.querySelectorAll('[data-armfl]').forEach(b=>b.onclick=()=>{ARMSEL.fl=+b.dataset.armfl;buildPalette();toast(`これから付けるハサミの長さを「${ARMLN[ARMSEL.fl]}」にします`);});
   pal.querySelectorAll('[data-armsl]').forEach(b=>b.onclick=()=>{ARMSEL.sl=+b.dataset.armsl;buildPalette();toast(`これから付けるハサミの袖を「${CLAWSN[ARMSEL.sl]}」にします`);});
   pal.querySelectorAll('[data-armmh]').forEach(b=>b.onclick=()=>{ARMSEL.mh=+b.dataset.armmh;buildPalette();toast(ARMSEL.mh?`これから付ける腕の付け根を${ARMSEL.mh>0?ARMSEL.mh+'m上げ':-ARMSEL.mh+'m下げ'}て付けます`:'これから付ける腕は、ふつうの高さに付けます');});
   pal.querySelectorAll('[data-armo]').forEach(b=>b.onclick=()=>{ARMSEL.o=+b.dataset.armo;buildPalette();toast(ARMSEL.o?`これから付ける腕を、車体から${ARMSEL.o}m離して付けます（支えの梁でつなぎます）`:'これから付ける腕は車体に直接付けます');});
   pal.querySelectorAll('[data-armnl]').forEach(b=>b.onclick=()=>{ARMSEL.nl=+b.dataset.armnl;buildPalette();toast(`これから付ける腕の付け根の長さを「${ARMNN[ARMSEL.nl]}」にします`);});
   pal.querySelectorAll('[data-armla1]').forEach(b=>b.onclick=()=>{ARMSEL.la1=b.dataset.armla1;buildPalette();toast('これから付ける腕の前腕の装甲を変えます');});
   pal.querySelectorAll('[data-armlas]').forEach(b=>b.onclick=()=>{ARMSEL.las=b.dataset.armlas;buildPalette();toast('これから付けるハサミの袖の装甲を変えます');});
   pal.querySelectorAll('[data-armlat]').forEach(b=>b.onclick=()=>{ARMSEL.lat=b.dataset.armlat;buildPalette();toast('これから付ける先端の装甲を変えます');});
   pal.querySelectorAll('[data-armla]').forEach(b=>b.onclick=()=>{ARMSEL.la=b.dataset.armla;buildPalette();toast(ARMSEL.la?`これから付ける腕に「${GEARL.LA[ARMSEL.la]}」を付けます`:'これから付ける腕は装甲なしにします');});
   pal.querySelectorAll('[data-armsym]').forEach(b=>b.onclick=()=>{ARMSYM=b.dataset.armsym==='1';buildPalette();toast(ARMSYM?'腕を左右対称に付け外しします':'腕を1本ずつ付け外しします');});
   pal.querySelectorAll('[data-arpall]').forEach(b=>b.onclick=()=>{pushHist();if(armEdit('armpaint',-30,L+30,-30,W+30))changed(true);buildPalette();});
   pal.querySelectorAll('[data-agpc]').forEach(b=>b.onclick=()=>{AGPC=b.dataset.agpc||null;pickTool('armPaint');buildPalette();});
   pal.querySelectorAll('[data-agpt]').forEach(b=>b.onclick=()=>{AGPT=b.dataset.agpt;pickTool('armPaint');buildPalette();});};}
// ---- 「見る」で腕をタップして選び、小窓で変える（ドラッグで動かす） ----
function armSelP(){if(!SELG||SELG.kind!=='arm')return null;const P=armCfg().P.map(p=>Object.assign({},p)),k=P.findIndex(p=>p.i===SELG.i&&p.j===SELG.j);if(k<0)return null;
  const m=ARMSYM&&ARMEDSYM?P.findIndex((p,n)=>n!==k&&p.i===P[k].i&&p.j===W-1-P[k].j):-1;return{c:{P},P,k,m};}
{const _p=selgP;selgP=function(){return SELG&&SELG.kind==='arm'?armSelP():_p();};}
{const _s=selgSave;selgSave=function(kind,P){if(kind==='arm'){CFG.arms={P};return;}return _s(kind,P);};}
{const _o=selgOn;selgOn=function(){return SELG&&SELG.kind==='arm'?editMode==='ext'&&gearView()&&!!armSelP():_o();};}
{const _m=selgMove;selgMove=function(di,dj){if(!SELG||SELG.kind!=='arm')return _m(di,dj);const S=armSelP();if(!S)return;const {P,k,m}=S;
  selgEdit(()=>{P[k].i+=di;P[k].j+=dj;if(m>=0){P[m].i+=di;P[m].j-=dj;}if([k,m].filter(n=>n>=0).some(n=>!armDir(P[n].i,P[n].j))){toast('腕は車体のすぐ外側のマスにだけ付けられます');return false;}
    const key=new Set();for(const p of P){const q=p.i+','+p.j;if(key.has(q)){toast('そこにはもう腕があります');return false;}key.add(q);}CFG.arms={P};SELG.i=P[k].i;SELG.j=P[k].j;});};}
{const _h=selgHtml;selgHtml=function(){if(!SELG||SELG.kind!=='arm')return _h();const S=armSelP(),p=S.P[S.k];
  let h='<div class="ahd">1マスずつ動かす</div>'+SB('gm:1,0','⬆','前へ','1マス')+SB('gm:-1,0','⬇','後ろへ','1マス')+SB('gm:0,-1','⬅','左へ','1マス')+SB('gm:0,1','➡','右へ','1マス')+SB('g0m','↺','最初の場所',null);
  h+='<div class="ahd">先端の反転</div>'+SB('tf:fz','⇋','左右反転',p.fz?'オン':'オフ',!!p.fz)+SB('tf:fy','⇅','上下反転',p.fy?'オン':'オフ',!!p.fy)+SB('tf:0','↺','最初に','');
  h+='<div class="ahd">先端</div>'+Object.entries(ARMK).map(([k,d])=>SB('ak:'+k,'',d.n,d.sm,p.k===k)).join('');
  if(p.k==='claw')h+=CLAWGRP.map(([t,f])=>'<div class="ahd">'+t+'</div>'+Object.entries(CLAWS).filter(([k])=>f(k)).map(([k,d])=>SB('acs:'+k,'',d.n,d.sm,(p.cs||'mud')===k)).join('')).join('')
    +'<div class="ahd">ハサミの大きさ</div>'+`<div class="it" style="min-width:230px;display:flex;flex-direction:column;align-items:stretch;gap:2px"><input type="range" min="0.5" max="2" step="0.05" value="${p.csz||1}" data-cszr="sel" style="width:210px"><small data-cszv="sel">×${(+(p.csz||1)).toFixed(2)}（0.5〜2倍）</small></div>`+'<div class="ahd">ハサミの長さ</div>'+ARMLN.map((n,k)=>SB('cfl:'+k,'',n,null,p.fl===k)).join('')+'<div class="ahd">袖の長さ（手首からハサミまで）</div>'+CLAWSN.map((n,k)=>SB('csl:'+k,'',n,null,p.sl===k)).join('');
  h+='<div class="ahd">大きさ</div>'+[1,2,3,4,5].map(s=>SB('as:'+s,'',ARMSZN[s],null,p.sz===s)).join('');
  const sg=v=>(v>0?'+':'')+v+'°';
  h+='<div class="ahd">構え（まとめて）</div>'+Object.entries(ARMPOSE).map(([k,d])=>SB('ap:'+k,'',d.n,null,p.t===d.t&&p.e===d.e&&p.b===d.b&&p.w===d.w)).join('');
  const JN=[['a','付け根の向き（左右）','↶','↷'],['t','肩（上下）','⤵','⤴'],['e','肘（上下）','⤵','⤴'],['b','肘の折り返し（前へ）','↶','↷'],['w','手首（上下）','⤵','⤴'],['cp','先端の角度（上下）','⤵','⤴'],['cy','先端の角度（左右）','↶','↷'],['cr','先端のねじり','↶','↷']];
  h='<div class="ahd">編集する腕</div>'+SB('aes:1','⇔','左右いっしょ','両方の腕',ARMEDSYM)+SB('aes:0','◧','この腕だけ','片方だけ',!ARMEDSYM)+h;
  for(const [f,n,i1,i2] of JN)h+=`<div class="ahd">${n}</div>`+SV('角度',f==='b'?p.b+'°':sg(p[f]))+SB('aj:'+f+':-90',i1,'とても','90°')+SB('aj:'+f+':-45',i1,'大きく','45°')+SB('aj:'+f+':-15',i1,'少し','15°')+SB('aj:'+f+':15',i2,'少し','15°')+SB('aj:'+f+':45',i2,'大きく','45°')+SB('aj:'+f+':90',i2,'とても','90°')+SB('aj:'+f+':0','⟲','元に','');
  h+='<div class="ahd">節の形</div>'+Object.entries(LSEG).map(([k,d])=>SB('ast:'+k,'',d.n,null,p.st===k)).join('');
  h+='<div class="ahd">上腕の長さ</div>'+ARMLN.map((n,k)=>SB('lu:'+k,'',n,null,p.l0===k)).join('')+'<div class="ahd">前腕の長さ</div>'+ARMLN.map((n,k)=>SB('lf:'+k,'',n,null,p.l1===k)).join('')+'<div class="ahd">付け根の長さ</div>'+ARMNN.map((n,k)=>SB('nk:'+k,'',n,null,p.nl===k)).join('')
    +'<div class="ahd">車体からの距離</div>'+SV('距離',(p.o||0)+'m')+SB('ao:-1','⇤','近づける','1m')+SB('ao:-0.25','←','近づける','0.25m')+SB('ao:0.25','→','離す','0.25m')+SB('ao:1','⇥','離す','1m')+SB('ao:0','⟲','車体に付ける','')
    +'<div class="ahd">付け根の高さ</div>'+SV('高さ',((p.mh||0)>0?'+':'')+(p.mh||0)+'m')+SB('ah:-1','⇊','下げる','1m')+SB('ah:-0.25','↓','下げる','0.25m')+SB('ah:0.25','↑','上げる','0.25m')+SB('ah:1','⇈','上げる','1m')+SB('ah:0','⟲','ふつう','');
  h+='<div class="ahd">上腕の装甲</div>'+SB('al:','','なし',null,!p.la)+Object.keys(GEARC.LA).map(k=>SB('al:'+k,'',GEARL.LA[k],null,p.la===k)).join('');
  h+='<div class="ahd">前腕の装甲</div>'+SB('af:','','上腕と同じ',null,!p.la1)+SB('af:none','','なし',null,p.la1==='none')+Object.keys(GEARC.LA).map(k=>SB('af:'+k,'',GEARL.LA[k],null,p.la1===k)).join('');
  if(p.k==='claw')h+='<div class="ahd">袖の装甲（手首からハサミまでの筒）</div>'+SB('asv:','','なし',null,!p.las)+SB('asv:same','','前腕と同じ',null,p.las==='same')+Object.keys(GEARC.LA).map(k=>SB('asv:'+k,'',GEARL.LA[k],null,p.las===k)).join('')+'<div class="ahd">袖だけの装甲</div>'+Object.entries(SLV).map(([k,d])=>SB('asv:'+k,'',d.n,d.sm,p.las===k)).join('');
  else h+='<div class="ahd">先端の装甲</div>'+SB('atv:','','なし',null,!p.lat)+SB('atv:same','','前腕と同じ',null,p.lat==='same')+Object.keys(GEARC.LA).map(k=>SB('atv:'+k,'',GEARL.LA[k],null,p.lat===k)).join('')+'<div class="ahd">袖と先端だけの装甲</div>'+Object.entries(SLV).map(([k,d])=>SB('atv:'+k,'',d.n,d.sm,p.lat===k)).join('');
  h+='<div class="ahd">そのほか</div>'+SB('gdel','✕','この腕を外す',S.m>=0?'左右とも':'')+SB('gx','','選ぶのをやめる',null);return h;};}
{const _b=selgBind;selgBind=function(box){if(!SELG||SELG.kind!=='arm')return _b(box);box.querySelectorAll('[data-sx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx;
  if(v==='gx'){SELG=null;showSel();return;}
  if(v.startsWith('gm:')||v==='g0m'){const S=armSelP();if(!S)return;let nw=false;for(const n of[S.k,S.m])if(n>=0&&!S.P[n]._0){S.P[n]._0={i:S.P[n].i,j:S.P[n].j};nw=true;}if(nw)selgSave('arm',S.P);
    if(v==='g0m'){const Z=S.P[S.k]._0;if(Z.i===S.P[S.k].i&&Z.j===S.P[S.k].j){toast('まだ動かしていません（最初の場所です）');return;}selgMove(Z.i-S.P[S.k].i,Z.j-S.P[S.k].j);return;}
    const [a,c]=v.slice(3).split(',').map(Number);selgMove(a*FRONT,c*FRONT);return;}
  if(v==='gdel'){const S=armSelP();if(!S)return;selgEdit(()=>{CFG.arms={P:S.P.filter((p,n)=>n!==S.k&&n!==S.m)};SELG=null;},'腕を外しました');return;}
  const set=(fn,msg)=>selgSet(p=>{fn(p);},msg);
  if(v.startsWith('tf:')){const q=v.slice(3),S=armSelP();if(!S)return;const on=q!=='0'&&!S.P[S.k][q];set(p=>{if(q==='0'){delete p.fz;delete p.fy;}else if(on)p[q]=1;else delete p[q];},q==='0'?'先端の反転を最初に戻しました':`先端の${q==='fz'?'左右':'上下'}反転を${on?'オンにしました'+armFlipMsg(q,S.P[S.k].k):'オフにしました'}`);}
  else if(v.startsWith('ak:'))set(p=>p.k=v.slice(3),`先端を「${ARMK[v.slice(3)].n}」にしました`);
  else if(v.startsWith('acs:'))set(p=>p.cs=v.slice(4),`ハサミを「${CLAWS[v.slice(4)].n}」にしました`);
  else if(v.startsWith('as:'))set(p=>p.sz=+v.slice(3),`腕を「${ARMSZN[+v.slice(3)]}」にしました`);
  else if(v.startsWith('ast:'))set(p=>p.st=v.slice(4),`節を「${LSEG[v.slice(4)].n}」の形にしました`);
  else if(v.startsWith('al:'))set(p=>{if(v.length>3)p.la=v.slice(3);else delete p.la;},v.length>3?`腕に「${GEARL.LA[v.slice(3)]}」を付けました`:'腕の装甲を外しました');
  else if(v==='aa+'||v==='aa-')set(p=>p.a=clamp((p.a||0)+(v==='aa+'?15:-15),-180,180),'腕の向きを変えました');
  else if(v==='at+'||v==='at-')set(p=>p.t=clamp((p.t||0)+(v==='at+'?15:-15),-180,180),'肩の角度を変えました');
  else if(v==='ae+'||v==='ae-')set(p=>p.e=clamp((p.e||0)+(v==='ae+'?15:-15),-180,180),'肘の角度を変えました');
  else if(v==='ab+'||v==='ab-')set(p=>p.b=clamp((p.b==null?45:p.b)+(v==='ab+'?15:-15),-180,180),'肘の折り返しを変えました');
  else if(v==='aw+'||v==='aw-')set(p=>p.w=clamp((p.w||0)+(v==='aw+'?15:-15),-180,180),'手首の角度を変えました');
  else if(v.startsWith('aes:')){ARMEDSYM=v==='aes:1';showSel();toast(ARMEDSYM?'左右の腕をいっしょに変えます':'選んだ腕だけを変えます（反対側はそのまま）');}
  else if(v.startsWith('lu:')||v.startsWith('lf:')){const k=+v.slice(3),g=v[1]==='u'?'l0':'l1';set(p=>p[g]=k,`${g==='l0'?'上腕':'前腕'}を「${ARMLN[k]}」にしました`);}
  else if(v.startsWith('cfl:'))set(p=>p.fl=+v.slice(4),`ハサミの長さを「${ARMLN[+v.slice(4)]}」にしました`);
  else if(v.startsWith('csl:'))set(p=>p.sl=+v.slice(4),`袖の長さを「${CLAWSN[+v.slice(4)]}」にしました`);
  else if(v.startsWith('ah:')){const d=+v.slice(3);set(p=>p.mh=d===0?0:clamp(Math.round(((p.mh||0)+d)*4)/4,-4,12),'腕の付け根の高さを変えました');}
  else if(v.startsWith('ao:')){const d=+v.slice(3);set(p=>p.o=d===0?0:clamp(Math.round(((p.o||0)+d)*4)/4,0,4),'腕を車体から離す距離を変えました');}
  else if(v.startsWith('nk:'))set(p=>p.nl=+v.slice(3),`付け根の長さを「${ARMNN[+v.slice(3)]}」にしました`);
  else if(v.startsWith('asv:'))set(p=>{if(v.length>4)p.las=v.slice(4);else delete p.las;},'袖の装甲を変えました');
  else if(v.startsWith('atv:'))set(p=>{if(v.length>4)p.lat=v.slice(4);else delete p.lat;},v.length>4?'先端の装甲を付けました':'先端の装甲を外しました');
  else if(v.startsWith('af:'))set(p=>{if(v.length>3)p.la1=v.slice(3);else delete p.la1;},'前腕の装甲を変えました');
  else if(v.startsWith('aj:')){const [,f,dv]=v.split(':'),d=+dv,df=f==='b'?45:0;set(p=>{p[f]=d===0?df:clamp(((p[f]==null?df:p[f])+d),-180,180);},'腕の角度を変えました');}
  else if(v.startsWith('ap:')){const d=ARMPOSE[v.slice(3)];set(p=>{p.t=d.t;p.e=d.e;p.b=d.b;p.w=d.w;},`腕を「${d.n}」の構えにしました`);}});};}
{const _r=selWinRender;selWinRender=function(){_r();if(selgOn()&&SELG&&SELG.kind==='arm'){const aw=document.getElementById('adjWin');aw.querySelector('.at').textContent='⚙ 選んだ物：腕（'+ARMK[(armSelP().P[armSelP().k]).k].n+'）';}};}
// つかんで動かす
{const _gs=gearGrabStart;gearGrabStart=function(x,y){const r=_gs(x,y);if(r)return r;if(!gearView())return false;const t=pickTrackTile(x,y);if(!t)return false;
  const P=armCfg().P,k=P.findIndex(p=>p.i===t[0]&&p.j===t[1]);if(k<0)return false;const m=ARMSYM?P.findIndex((p,n)=>n!==k&&p.i===P[k].i&&p.j===W-1-P[k].j):-1;
  ggrab={kind:'arm',P,k,m,o:P.map(p=>[p.i,p.j]),t0:t,snap:snapshot(),moved:false};return true;};}
{const _gm=gearGrabMove;gearGrabMove=function(x,y){const g=ggrab;if(!g||g.kind!=='arm')return _gm(x,y);const t=pickTrackTile(x,y);if(!t)return;const di=t[0]-g.t0[0],dj=t[1]-g.t0[1];if(g.di===di&&g.dj===dj)return;
  const P=g.P.map((p,n)=>Object.assign({},p,{i:g.o[n][0],j:g.o[n][1]}));P[g.k].i+=di;P[g.k].j+=dj;if(g.m>=0){P[g.m].i+=di;P[g.m].j-=dj;}
  if([g.k,g.m].filter(n=>n>=0).some(n=>!armDir(P[n].i,P[n].j)))return;const key=new Set();for(const p of P){const q=p.i+','+p.j;if(key.has(q))return;key.add(q);}
  CFG.arms={P};g.di=di;g.dj=dj;g.moved=true;changed(true);};}
{const _ge=gearGrabEnd;gearGrabEnd=function(){const g=ggrab;if(!g||g.kind!=='arm')return _ge();ggrab=null;
  if(g.moved){history.push(g.snap);if(history.length>60)history.shift();redoStack=[];changed(true);buildPalette();toast('腕を動かしました');}
  const p=g.moved?armCfg().P[g.k]:g.P[g.k];SELG=p?{kind:'arm',i:p.i,j:p.j}:null;selSet.clear();SELB=null;showSel();return g.moved;};}
/* ==== ARMS-UI-END ==== */
/* ================= 入力 ================= */
const ptrs=new Map();let drag=null,pinch=null,grab=null,paint=null,boxs=null;
function pickFloor(sx,sy){
  setupCam();const dx=(sx-CW/2+SCX)/focal,dy=-(sy-CH/2)/focal;
  const d=norm([FW[0]+RT[0]*dx+UP[0]*dy,FW[1]+RT[1]*dx+UP[1]*dy,FW[2]+RT[2]*dx+UP[2]*dy]);
  if(Math.abs(d[1])<1e-4)return null;const t=(lvY(curLv)+(DRIVE.on?0:VT.bob||0)-eye[1])/d[1];if(t<0)return null;return[eye[0]+d[0]*t+L/2,eye[2]+d[2]*t+W/2];
}
function pickTile(sx,sy){const g=pickFloor(sx,sy);if(!g)return null;const i=Math.floor(g[0]),j=Math.floor(g[1]);if(!inB(i,j))return null;return[i,j];}
const clampTile=g=>[clamp(Math.floor(g[0]),0,L-1),clamp(Math.floor(g[1]),0,W-1)];
// 部屋の高さを変える。天井に入らない家具がある部屋のマスは変えずに知らせる
function roomHEdit(k,i0,i1,j0,j1,quiet){if(k>=MAXLV){toast('屋上には部屋がありません');return false;}const v=RHSEL,h=RHS[v];let n=0,nr=0;const bad=new Set();
  for(const o of items){if(o.lv!==k)continue;const d=ITEMS[o.t];if(!d||d.mount==='ceil'||rhFlex(o)||!(d.cockpit||ceilOn(o)))continue;const T=tilesOf(o).filter(([a,b])=>a>=i0&&a<=i1&&b>=j0&&b<=j1&&isRoom(k,a,b));if(!T.length)continue;
    const hh=itemH0(o)*(o.sc||1)+Math.max(0,o.oy||0);if(v&&hh>h-0.05+1e-6)bad.add(d.name);if(v&&hh>h-0.05+1e-6)for(const [a,b] of tilesOf(o))RHBLOCK.add(a+','+b);}
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!isRoom(k,i,j))continue;nr++;if(RHBLOCK.has(i+','+j))continue;const key=i+','+j+',0',cur=rhI(k,i,j);if(cur===v)continue;if(v)RHT[k].set(key,v);else RHT[k].delete(key);n++;}
  RHBLOCK.clear();
  if(quiet&&!bad.size)return n>0;
  if(!nr){toast('部屋のマスを囲んでください（デッキ・バルコニーは高さを変えられません）');return false;}
  if(bad.size)toast(`天井に入らない家具（${[...bad].slice(0,3).join('・')}${bad.size>3?' ほか':''}）がある所は${RHN[v]}にできません。先に動かすか外してください`);
  else if(n)toast(`部屋の高さを${RHN[v]}にしました（${n}マス）`);else toast(`もう${RHN[v]}です`);return n>0;}
const RHBLOCK=new Set();
// 壁の区切り（'i,j,d'）の高さ：両側のうち部屋の方の天井（2つとも部屋なら高い方）
function edgeRH(k,key){if(!(k===0&&bgOn()))if(!RHT[k]||!RHT[k].size)return CABH;const [i,j,d]=String(key).split(',').map(Number);let h=0;for(const [a,b] of[[i,j],d===0?[i+1,j]:[i,j+1]])if(isRoom(k,a,b))h=Math.max(h,roomH(k,a,b));return h||CABH;}
function rhClean(){RHT.forEach((m,k)=>{for(const key of [...m.keys()]){const [i,j,d]=key.split(',').map(Number);if(d>=6?!(k===0&&hullAt(i,j)):!isRoom(k,i,j))m.delete(key);}});}
{const _c=changed;changed=function(q){rhClean();return _c(q);};}
function paintRect(){
  const p=paint;if(!p)return false;const P=PAINT[p.tool];const k=p.lv;
  const i0=Math.min(p.a[0],p.b[0]),i1=Math.max(p.a[0],p.b[0]),j0=Math.min(p.a[1],p.b[1]),j1=Math.max(p.a[1],p.b[1]);
  if(P.paintAF){const sk={col:paintCols[0],cols:paintCols.slice(),pat:paintPat};const gs=new Set();for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=j*L+i;if(inB(i,j)&&AFD[k][q])gs.add(AFG[k][q]);}
    gs.forEach(g=>AFP.set(k+':'+g,Object.assign({col:sk.col,cols:sk.cols.slice(),pat:sk.pat},ptExtra(AFP.get(k+':'+g)))));if(!gs.size)toast('囲んだ所に装甲床がありません');else toast(`装甲床 ${gs.size}塊を「${PATTERNS[paintPat]}」で塗りました`);return gs.size>0;}
  if(P.cargo)return cargoFill(k,i0,i1,j0,j1);
  if(P.hc)return cutEdit(0,i0,i1,j0,j1,true);
  if(P.hull)return hullEdit(i0,i1,j0,j1,P.v);
  if(P.deck)return deckEdit(k,i0,i1,j0,j1);
  if(P.rh)return roomHEdit(k,i0,i1,j0,j1);
  if(P.cut)return cutEdit(k,i0,i1,j0,j1,false);
  if(P.roof)return roofEdit(k,i0,i1,j0,j1);
  if(P.rfit)return roofFit(k,i0,i1,j0,j1);
  if(P.eng)return engEdit(P,p);
  if(P.track)return trackEdit(P.track,i0,i1,j0,j1);
  if(P.horo)return horoEdit(P,k,i0,i1,j0,j1);
  if(P.afloor){let n=0;let g=1;AFG.forEach(a=>{for(const v of a)if(v>=g)g=v+1;});for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!surf(k,i,j))continue;const idx=j*L+i;if(P.shape){if(AFD[k][idx]){AFS[k][idx]=afShape;AFT[k][idx]=afTeeth;AFR[k][idx]=afRise;AFG[k][idx]=g;n++;}}else if(P.v===0){if(AFD[k][idx]){AFD[k][idx]=0;AFS[k][idx]=0;n++;}}else{AFD[k][idx]=P.v;AFT[k][idx]=afTeeth;AFS[k][idx]=afShape;AFR[k][idx]=afRise;AFG[k][idx]=g;n++;}}if(!n)toast(P.shape?'囲んだ範囲に装甲床がありません':P.v?'床のある場所に敷けます':'外す装甲床がありません');return n>0;}
  if(P.floor){let n=0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const s_=surf(k,i,j);if(s_){FM[k][j*L+i]=P.v;n++;}}if(!n)toast('床のある場所に貼れます');return n>0;}
  if(k>=MAXLV){toast('屋上には部屋を作れません');return false;}
  if(k===0&&P.v===2){toast('1階の外側は車台の甲板です。車台の外へ広げるときは「デッキ」を使います');return false;}
  let ch=false;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const idx=j*L+i;if(k===0&&!HMASK[idx]&&P.v===1)continue;if(LV[k][idx]!==P.v){LV[k][idx]=P.v;ch=true;}}
  if(ch&&P.v===0)trimGrid();
  // 部屋を作るときは、⚙ 調整で選んだ高さの部屋になる（作者の希望 2026-12-18）
  if(P.v===1&&roomHEdit(k,i0,i1,j0,j1,true))ch=true;
  return ch;
}
const editable=()=>editMode!=='view'&&(mode==='in'||editMode==='ext');
let hoverEdge=null,epaint=null;
function pickEdge(sx,sy){const g=pickFloor(sx,sy);if(!g)return null;const rx=Math.round(g[0]),rz=Math.round(g[1]);const ddx=Math.abs(g[0]-rx),ddz=Math.abs(g[1]-rz);
  if(ddx<ddz){const i=rx-1,j=Math.floor(g[1]);if(j<0||j>=W||i<-1||i>L-1)return null;return{i,j,d:0,dist:ddx};}
  const i=Math.floor(g[0]),j=rz-1;if(i<0||i>=L||j<-1||j>W-1)return null;return{i,j,d:1,dist:ddz};}
let rotNextA=0,cargoSz='container',cargoMax=2,cargoShape=0,cargoCC=0;const CARGOSZ=['container','cargo1','cargo3','cargoflat','ltank','ltank2','shieldbox'],CARGOSHAPES=['平らに','ひな壇','ピラミッド'];
let armWl=0,afThick=1,afTeeth=1,afShape=0,afRise=1,doorW=1,hoverWall=null,slopeDep=1,armHl=1,armTl=1,extBoxMode=false,extBox=null;const SLOPEDEPS=[[0.2,'急'],[0.55,'中'],[1,'緩']];
// 外観の視点：視線が当たった外壁（装甲・窓を付ける辺）を探す
function pickWall(sx,sy,mask){mask=mask||'rdh';setupCam();const ddx=(sx-CW/2+SCX)/focal,ddy=-(sy-CH/2)/focal;
  const d=norm([FW[0]+RT[0]*ddx+UP[0]*ddy,FW[1]+RT[1]*ddx+UP[1]*ddy,FW[2]+RT[2]*ddx+UP[2]*ddy]);const e=[eye[0],eye[1]-(VT.bob||0),eye[2]];let best=null;const cl=effClear();
  const test=(k,i,j,dx,dz,off,ya,yb)=>{const g=edgeGeo(i,j,dx,dz);const [nx,,nz]=g.n;if(d[0]*nx+d[2]*nz>=0)return;
    const t=nx?(g.a[0]+nx*off-e[0])/d[0]:(g.a[1]+nz*off-e[2])/d[2];if(!(t>0)||(best&&t>=best.t))return;
    const py=e[1]+d[1]*t;if(py<ya||py>yb)return;const u=nx?e[2]+d[2]*t:e[0]+d[0]*t,lo=nx?Math.min(g.a[1],g.b[1]):Math.min(g.a[0],g.b[0]);if(u<lo||u>lo+1)return;
    const [a,b,dd]=parseKey(ekey(i,j,i+dx,j+dz));best={t,k,i:a,j:b,d:dd,py,ya,yb};};
  for(let k=0;k<NLV;k++){const y0=lvY(k);for(let j=0;j<W;j++)for(let i=0;i<L;i++){const s_=surf(k,i,j);if(!s_)continue;
    for(const [dx,dz] of DIR4){const ns=surf(k,i+dx,j+dz);
      if(s_===1&&ns!==1){if(mask.includes('r'))test(k,i,j,dx,dz,0.14,y0,y0+CABH);}
      else if(mask.includes('d')&&s_>=2&&!ns&&!HOLES.has(NID(k,i,j)))test(k,i,j,dx,dz,0,y0,y0+1.05);
      if(mask.includes('h')&&k===0&&!inB(i+dx,j+dz)&&dx!==FRONT)test(0,i,j,dx,dz,dz?0.2:(dx*FRONT<0?0.62:0.25),cl,FY);}}}
  return best;}
const toolMask=()=>{const E=EDGET[tool]||{};if(E.dh||E.dhErase)return'rd';return(E.layer==='arm'||E.layer==='att')?'rdh':E.layer==='skin'?'rh':E.layer==='rail'?'d':'r'};
const wallPick=(x,y)=>pickWall(x,y,toolMask());
// 四角で囲んだ範囲にある、こちらを向いた外壁・縁
function boxTargets(){if(!extBox)return[];setupCam();const x0=Math.min(extBox.x0,extBox.x1),x1=Math.max(extBox.x0,extBox.x1),y0_=Math.min(extBox.y0,extBox.y1),y1_=Math.max(extBox.y0,extBox.y1);
  const mask=toolMask(),res=[],seen=new Set(),cl=effClear(),bob=VT.bob||0;
  const add=(k,i,j,dx,dz,off,ya,yb)=>{const g=edgeGeo(i,j,dx,dz);const [nx,,nz]=g.n;const c=[(g.a[0]+g.b[0])/2+nx*off,(ya+yb)/2+bob,(g.a[1]+g.b[1])/2+nz*off];
    if((eye[0]-c[0])*nx+(eye[2]-c[2])*nz<=0)return;const q=projPt(c);if(!q||q[0]<x0||q[0]>x1||q[1]<y0_||q[1]>y1_)return;
    const [a,b,dd]=parseKey(ekey(i,j,i+dx,j+dz));const id=k+'|'+a+','+b+','+dd;if(seen.has(id))return;seen.add(id);res.push({k,i:a,j:b,d:dd});};
  for(let k=0;k<NLV;k++){const y0=lvY(k);for(let j=0;j<W;j++)for(let i=0;i<L;i++){const s_=surf(k,i,j);if(!s_)continue;
    for(const [dx,dz] of DIR4){const ns=surf(k,i+dx,j+dz);
      if(s_===1&&ns!==1){if(mask.includes('r'))add(k,i,j,dx,dz,0.14,y0,y0+CABH);}
      else if(mask.includes('d')&&s_>=2&&!ns&&!HOLES.has(NID(k,i,j)))add(k,i,j,dx,dz,0,y0,y0+1.05);
      if(mask.includes('h')&&k===0&&!inB(i+dx,j+dz)&&dx!==FRONT)add(0,i,j,dx,dz,dz?0.2:(dx*FRONT<0?0.62:0.25),cl,FY);}}}
  return res;}
function applyBox(){const b=extBox;extBox=null;if(!b)return;
  const small=Math.hypot(b.x1-b.x0,b.y1-b.y0)<10;const list=small?[wallPick(b.x1,b.y1)].filter(Boolean):(extBox=b,boxTargets());extBox=null;
  if(!list.length)return;epaint={snap:snapshot(),done:new Set(),changed:false,last:null,warned:1};for(const e of list)edgeApply(e);
  const ep=epaint;epaint=null;if(ep.changed){history.push(ep.snap);if(history.length>60)history.shift();redoStack=[];changed(true);toast(small?'付けました':`${list.length}か所に適用しました`);}else if(!small)toast('囲んだ範囲に、付けられる場所がありませんでした');}
// いまの道具で、その境に何が置かれる（消える）か
function edgeTargets(e){const E=EDGET[tool],k=e.k!=null?e.k:curLv;const key=e.i+','+e.j+','+e.d;const one=[[e.i,e.j,e.d]];
  if(E.layer==='arm'){if(!E.st||E.retune)return{ok:ARM[k].has(key)||(!E.retune&&isGlacisEdge(k,e.i,e.j,e.d)),why:'',segs:one};const why=armWhy(k,e.i,e.j,e.d,E.st);return{ok:!why,why,segs:one};}
  if(E.layer==='att'){if(E.recolor){const v=ATT[k].get(key);return{ok:!!v&&Object.values(v).some(a=>a&&ATTS[a.t]&&ATTS[a.t].light),why:'',segs:one};}if(!E.st)return{ok:ATT[k].has(key),why:'',segs:one};const why=attWhy(k,e.i,e.j,e.d);return{ok:!why,why,segs:one};}
  if(E.layer==='rail'){if(E.reset)return{ok:RAIL[k].has(key),why:'',segs:one};const why=railWhy(k,e.i,e.j,e.d);return{ok:!why,why,segs:one};}
  if(E.layer==='skin'&&(E.wpreset||E.wpsave)){const f=wpFace(k,e.i,e.j,e.d);const why=!f?'見本は、部屋の外壁に付けます':(E.wpsave?wsWhy(k,e.i,e.j,e.d):'');return{ok:!why,why,segs:one};}
  if(E.layer==='skin'&&(E.warm!=null||E.waErase)){const v=SKIN[k].get(key);if(E.waErase)return{ok:!!(v&&v.wa&&v.wa.some(b=>b&&b.some(id=>(WARM[id]&&WARM[id].cat||'arm')===E.cat))),why:'',segs:one};let why=wsWhy(k,e.i,e.j,e.d);if(!why&&v&&v.wa){const bs=wsBand==='all'||WARM[E.warm].full?[0,1,2]:[+wsBand];if((WARM[E.warm].full?bs.some:bs.every).call(bs,b=>v.wa[b]&&v.wa[b].length>=3&&!v.wa[b].some(id=>(WARM[id]&&WARM[id].base||id)===E.warm)))why='1つの区切りに付けられる物は3つまでです（装甲・パーツなどを合わせて）';}return{ok:!why,why,segs:one};}
  if(E.layer==='skin'&&(E.wshape!=null||E.wErase)){if(E.wErase){const v=SKIN[k].get(key);return{ok:!!(v&&v.ws),why:'',segs:one};}const why=wsWhy(k,e.i,e.j,e.d);return{ok:!why,why,segs:one};}
  if(E.layer==='skin'){if(E.reset)return{ok:SKIN[k].has(key),why:'',segs:one};const why=skinWhy(k,e.i,e.j,e.d);return{ok:!why,why,segs:one};}
  if(!E.t){const v=EDG[k].get(key);if(v&&v.t==='door'&&v.w>1){const m=v.m||0;return{ok:true,why:'',segs:doorMembers(e.d===1?e.i-m:e.i,e.d===0?e.j-m:e.j,e.d,v.w)};}return{ok:!!v,why:'',segs:one};}
  if(E.dhErase){const v=EDG[k].get(key);if(v&&v.t==='door'&&String(v.st).startsWith('dh_')){const m=v.m||0;return{ok:true,why:'',segs:v.w>1?doorMembers(e.d===1?e.i-m:e.i,e.d===0?e.j-m:e.j,e.d,v.w):one};}return{ok:false,why:'',segs:one};}
  if(E.t==='door'&&E.dh){const why=dhWhy(k,e.i,e.j,e.d,doorW);return{ok:!why,why,segs:doorMembers(e.i,e.j,e.d,doorW)};}
  if(E.t==='door'&&E.whDoor){const why=whWhy(k,e.i,e.j,e.d,doorW);return{ok:!why,why,segs:doorMembers(e.i,e.j,e.d,doorW)};}
  if(E.t==='door'){const why=doorWhy(k,e.i,e.j,e.d,doorW);return{ok:!why,why,segs:doorMembers(e.i,e.j,e.d,doorW)};}
  const why=edgeWhy(k,e.i,e.j,e.d,E.t);return{ok:!why,why,segs:one};}
const edgePreview=edgeTargets;
function edgeApply(e){if(!e||!epaint)return;const key=e.i+','+e.j+','+e.d;const k=e.k!=null?e.k:curLv;const dk=k+'|'+key;if(epaint.done.has(dk))return;epaint.last=e;
  const E=EDGET[tool];const T=edgeTargets(e);const warn=w=>{if(!epaint.warned){toast(w);epaint.warned=1;}};
  if(E.layer==='arm'){epaint.done.add(dk);if(E.retune){const c=ARM[k].get(key);if(c){const nv={st:c.st};if(isSlope(c.st)){if(slopeDep!==1)nv.dep=slopeDep;}else{if(armHl!==1)nv.h=armHl;if(armTl!==1)nv.t=armTl;}if(armWl&&ARMWIN_OK(c.st))nv.win=armWl;if(c.st==='sponson'&&SPSZ>1)nv.sz=SPSZ;if(JSON.stringify(c)!==JSON.stringify(nv)){ARM[k].set(key,nv);epaint.changed=true;}}}
    else if(!E.st){if(ARM[k].delete(key))epaint.changed=true;else{const [a,b,d]=parseKey(key);if(isGlacisEdge(k,a,b,d)){CFG.glacis=false;epaint.changed=true;toast('1階前面の自動の傾斜装甲を外しました（「前後」の「バンパー」で戻せます）');}}}
    else{if(!T.ok){warn(T.why);return;}const c=ARM[k].get(key);const nv={st:E.st};if(isSlope(E.st)){if(slopeDep!==1)nv.dep=slopeDep;}else{if(armHl!==1)nv.h=armHl;if(armTl!==1)nv.t=armTl;}if(armWl&&ARMWIN_OK(E.st))nv.win=armWl;if(E.st==='sponson'&&SPSZ>1)nv.sz=SPSZ;if(JSON.stringify(c)!==JSON.stringify(nv)){ARM[k].set(key,nv);epaint.changed=true;}}}
  else if(E.layer==='att'){epaint.done.add(dk);if(E.recolor){const v=ATT[k].get(key);if(v){const nv={};let ch=false;for(const [bd,a] of Object.entries(v)){nv[bd]=a&&ATTS[a.t]&&ATTS[a.t].light&&a.lc!==lampCol?(ch=true,Object.assign({},a,{lc:lampCol})):a;}if(ch){ATT[k].set(key,nv);epaint.changed=true;}}}
    else if(!E.st){if(ATT[k].delete(key))epaint.changed=true;}else{if(!T.ok){warn(T.why);return;}const c=Object.assign({},ATT[k].get(key)||{});const A=ATTS[E.st];const bd=wsBand==='all'?A.band:['low','mid','top'][+wsBand];const nv={t:E.st};if(A.light)nv.lc=lampCol;if(JSON.stringify(c[bd])!==JSON.stringify(nv)){c[bd]=nv;ATT[k].set(key,c);epaint.changed=true;}}}
  else if(E.layer==='rail'){epaint.done.add(dk);if(E.reset){if(RAIL[k].delete(key))epaint.changed=true;}else{if(!T.ok){warn(T.why);return;}const c=RAIL[k].get(key);if(!c||c.st!==E.st){RAIL[k].set(key,{st:E.st});epaint.changed=true;}}}
  else if(E.layer==='skin'&&(E.wpreset||E.wpsave)){epaint.done.add(dk);if(!T.ok){warn(T.why);return;}if(E.wpsave){epaint.done.add('wpsave');if(epaint.saved)return;epaint.saved=1;setTimeout(()=>wpSaveFrom(k,e.i,e.j,e.d),0);return;}const fk='wpf'+k+','+e.d+','+(e.d===0?e.i:e.j)+','+(wpFace(k,e.i,e.j,e.d)||{}).out;if(epaint.done.has(fk))return;epaint.done.add(fk);if(wpAll){if(epaint.done.has('wpall'))return;epaint.done.add('wpall');if(wpApplyAll(E.wpreset))epaint.changed=true;return;}if(wpApply(E.wpreset,k,e.i,e.j,e.d))epaint.changed=true;}
  else if(E.layer==='skin'&&(E.warm!=null||E.waErase)){epaint.done.add(dk);if(!T.ok){if(!E.waErase)warn(T.why);return;}const c=Object.assign({},SKIN[k].get(key)||{});const before=JSON.stringify(c);
    const wa=c.wa?c.wa.map(b=>(b||[]).slice()):[[],[],[]];const bs=wsBand==='all'?[0,1,2]:[+wsBand];
    const wid=E.warm&&WARM[E.warm].tiers&&accTier!==1?E.warm+'_'+accTier:E.warm,bse=id=>WARM[id]&&WARM[id].base||id;let paid=0;
    const bs2=E.warm&&WARM[E.warm].full?[0,1,2]:bs;for(const b of bs2){if(E.waErase)wa[b]=wa[b].filter(id=>(WARM[id]&&WARM[id].cat||'arm')!==E.cat);else if(wa[b].length<3){const i0=wa[b].findIndex(id=>bse(id)===E.warm);if(i0>=0&&wa[b][i0]===wid)continue;
      if(accTier===2&&!TESTMODE&&WARM[E.warm].tiers&&!(i0>=0&&wa[b][i0]===E.warm+'_2')){const city=cityAt(VEH.x,VEH.z);if(!city){warn('上等の見た目は都市の中でだけ付けられます（1つ100Cr）。試験モードなら自由です');continue;}if(CR<100){warn(`お金が足りません（100Cr 必要、手持ち ${Math.floor(CR)}Cr）`);continue;}CR-=100;paid+=100;}
      if(i0>=0)wa[b][i0]=wid;else wa[b].push(wid);}}if(paid){saveCr();toast(`上等の見た目にしました（−${paid}Cr）`);}
    if(wa.every(b=>!b.length))delete c.wa;else c.wa=wa;if(Object.keys(c).length)SKIN[k].set(key,c);else SKIN[k].delete(key);if(before!==JSON.stringify(c))epaint.changed=true;}
  else if(E.layer==='skin'&&(E.wshape!=null||E.wErase)){epaint.done.add(dk);if(!T.ok){if(!E.wErase)warn(T.why);return;}const c=Object.assign({},SKIN[k].get(key)||{});
    const ws=c.ws?{s:c.ws.s.slice(),l:c.ws.l.slice(),sm:c.ws.sm}:{s:['','',''],l:[0,0,0],sm:0};const bs=wsBand==='all'?[0,1,2]:[+wsBand];
    for(const b of bs){if(E.wErase){ws.s[b]='';ws.l[b]=0;}else{if(!E.wlvOnly)ws.s[b]=E.wshape;ws.l[b]=wsLevel;}}if(!E.wErase)ws.sm=wsSmooth;
    if(ws.s.every(x=>!x)&&ws.l.every(x=>!x))delete c.ws;else c.ws=ws;const before=JSON.stringify(SKIN[k].get(key)||{});
    if(Object.keys(c).length)SKIN[k].set(key,c);else SKIN[k].delete(key);if(before!==JSON.stringify(c))epaint.changed=true;}
  else if(E.layer==='skin'){epaint.done.add(dk);if(E.reset){if(SKIN[k].delete(key))epaint.changed=true;}else{if(!T.ok){warn(T.why);return;}const c=Object.assign({},SKIN[k].get(key)||{});if(E.paint){c.col=paintCols[0];c.cols=paintCols.slice();c.pat=paintPat;ptWallSet(c);}else c.body=E.body;SKIN[k].set(key,c);epaint.changed=true;}}
  else if(!E.t){epaint.done.add(dk);if(T.ok){removeEdgeGroup(k,key);epaint.changed=true;}}
  else if(E.dhErase){epaint.done.add(dk);if(T.ok){removeEdgeGroup(k,key);epaint.changed=true;}}
  else{if(!T.ok){epaint.done.add(dk);warn(T.why);return;}
    if(E.t==='wall'){const [[a,b],[c,d2]]=edgeCells(e.i,e.j,e.d);if(items.some(o=>o.lv===k&&tilesOf(o).some(([x,y])=>x===a&&y===b)&&tilesOf(o).some(([x,y])=>x===c&&y===d2))){epaint.done.add(dk);warn('家具がまたいでいる境には置けません');return;}}
    if(E.t==='door'){const cur=EDG[k].get(key);
      if(!(cur&&cur.t==='door'&&cur.st===E.st&&(cur.w||1)===doorW&&!cur.m)){for(const [a,b,dd] of T.segs){const kk=a+','+b+','+dd;removeEdgeGroup(k,kk);ARM[k].delete(kk);}
        T.segs.forEach(([a,b,dd],m)=>EDG[k].set(a+','+b+','+dd,doorW>1?{t:'door',st:E.st,w:doorW,m}:{t:'door',st:E.st}));epaint.changed=true;}
      T.segs.forEach(q=>epaint.done.add(k+'|'+q.join(',')));}
    else{epaint.done.add(dk);const cur=EDG[k].get(key);if(cur&&cur.t===E.t&&cur.st===E.st)return;removeEdgeGroup(k,key);
      EDG[k].set(key,E.st?{t:E.t,st:E.st}:{t:E.t});epaint.changed=true;}}
  if(epaint.changed){rebuildOcc();buildVehicle();rebuildOcc();}}
// 扉をタップして開け閉め
function tapDoor(x,y){const e=pickEdge(x,y);if(!e||e.dist>0.24)return false;const v=EDG[curLv]&&EDG[curLv].get(e.i+','+e.j+','+e.d);if(!v||v.t!=='door')return false;
  const m=v.m||0;const dk=curLv+':'+(e.d===1?e.i-m:e.i)+','+(e.d===0?e.j-m:e.j)+','+e.d;const o=DOPEN.get(dk)||{v:0,hold:false};o.hold=!o.hold;if(!timeScale)o.v=o.hold?1:0;DOPEN.set(dk,o);
  toast(o.hold?'扉を開けておきます（もう一度タップで閉めます）':'扉を閉めます');return true;}

// 車体基礎（足回りの編集）で、置いた履帯・脚・タイヤを「見る」でつかんでドラッグして動かす
let ggrab=null;
const gearView=()=>{try{return editMode==='ext'&&isTrackTab(palTab.ext)&&palTab.ext!=='エンジン';}catch(e){return false;}};
function gearGrabStart(x,y){if(!gearView())return false;const t=pickTrackTile(x,y);if(!t)return false;const [ti,tj]=t,cx=ti+0.5-L/2,cz=tj+0.5-W/2;
  if(tireMode()){const c=tireCfg();const P=c.P?c.P.map(p=>Object.assign({},p)):tireStdCells();let k=P.findIndex(p=>p.i===ti&&p.j===tj);
    if(k<0){const q=tirePts().find(q=>Math.abs(cx-q.x)<=q.R+0.1&&Math.abs(cz-q.zc)<=q.w/2+0.2);if(q)k=P.findIndex(p=>p.i===q.p.i&&p.j===q.p.j);}
    if(k<0)return false;const m=TIRESYM?P.findIndex((p,n)=>n!==k&&p.i===P[k].i&&p.j===W-1-P[k].j):-1;
    ggrab={kind:'tire',P,k,m,o:P.map(p=>[p.i,p.j]),t0:t,snap:snapshot(),moved:false};return true;}
  if(legMode()){const c=legCfg();const P=(c.P||legStdCells()).map(p=>Object.assign({},p));const k=P.findIndex(p=>p.i===ti&&p.j===tj);if(k<0)return false;
    const m=LEGSYM?P.findIndex((p,n)=>n!==k&&p.i===P[k].i&&p.j===W-1-P[k].j):-1;ggrab={kind:'leg',P,k,m,o:P.map(p=>[p.i,p.j]),t0:t,snap:snapshot(),moved:false};return true;}
  const snap=snapshot();tracksToCustom();const k=CFG.tracks.findIndex(T=>cx>=Math.min(T.x0,T.x1)-0.3&&cx<=Math.max(T.x0,T.x1)+0.3&&cz>=T.z0-0.3&&cz<=T.z1+0.3);
  if(k<0)return false;ggrab={kind:'track',k,o:Object.assign({},CFG.tracks[k],{cuts:CFG.tracks[k].cuts&&CFG.tracks[k].cuts.slice()}),t0:t,snap,moved:false};return true;}
function gearGrabMove(x,y){const g=ggrab,t=pickTrackTile(x,y);if(!t)return;const di=t[0]-g.t0[0],dj=t[1]-g.t0[1];if(g.di===di&&g.dj===dj)return;
  if(g.kind==='track'){const o=g.o,T=Object.assign({},o,{x0:o.x0+di,x1:o.x1+di,z0:o.z0+dj,z1:o.z1+dj});if(Array.isArray(o.cuts))T.cuts=o.cuts.map(c=>c+di);
    if(CFG.tracks.some((U,n)=>n!==g.k&&Math.min(U.x0,U.x1)<Math.max(T.x0,T.x1)&&Math.max(U.x0,U.x1)>Math.min(T.x0,T.x1)&&U.z0<T.z1&&U.z1>T.z0))return;CFG.tracks[g.k]=T;}
  else{const ok=g.kind==='tire'?(i,j)=>hullAt(i,j)||(i>=0&&i<L&&hullCol(i).length>0):legCfg().at==='under'?(i,j)=>hullAt(i,j):(i,j)=>!!legSideCell(i,j);
    const P=g.P.map((p,n)=>Object.assign({},p,{i:g.o[n][0],j:g.o[n][1]})),a=P[g.k];a.i+=di;a.j+=dj;if(g.m>=0){P[g.m].i+=di;P[g.m].j-=dj;}
    const mv=[g.k,g.m].filter(n=>n>=0);if(mv.some(n=>!cyOk(P[n])&&!ok(P[n].i,P[n].j)))return;
    const key=new Set();for(const p of P){const q=p.i+','+p.j;if(key.has(q))return;key.add(q);}
    if(g.kind==='tire')CFG.tires=Object.assign({},tireCfg(),{on:true,P});else CFG.legs=Object.assign({on:true},legCfg(),{P});}
  g.di=di;g.dj=dj;g.moved=true;changed(true);}
/* ---- 外壁・ブロック・装甲床の表面に付けた部品を、「見る」でつかんで1つずつドラッグで動かす（作者の指示 2026-12-18） ----
   外壁の部品（装甲・パーツ・小さなハッチ・昇降部・ケースの棚・付属品＝SKIN の wa、後付けの灯り・装置＝ATT、装甲板＝ARM）は、ほかの外壁の区切り・段へ移す。
   ブロック・装甲床の面の部品（CFG.bs）は、指の下の面へ移す（ほかのブロック・装甲床へも）。左右対称の相手は動かさない（1つずつ） */
let sgrab=null;
const SBANDN=['low','mid','top'];
function sgBand(h){if(!h||h.py==null||!(h.yb>h.ya))return 1;return clamp(Math.floor(3*(h.py-h.ya)/(h.yb-h.ya)),0,2);}
function sgRay(x,y){const [O,D]=bkRay(x,y);let best=null;for(const p of VS_BK){if(p.bsq==null)continue;const h=rayHit([p],O,D);if(h&&(!best||h.t<best.t)){best=h;best.q=p.bsq;}}return best;}
// 外壁の区切りの、その段にある物（いちばん外側の1つ）
function sgWallItem(k,key,b){const v=SKIN[k]&&SKIN[k].get(key);
  const wa=v&&v.wa,inB=bb=>wa&&wa[bb]&&wa[bb].length?wa[bb][wa[bb].length-1]:null;
  const att=ATT[k]&&ATT[k].get(key);const arm=ARM[k]&&ARM[k].get(key);
  const tryB=bb=>{const id=inB(bb);if(id){const full=WARM[id]&&WARM[id].full||[0,1,2].every(c=>wa[c]&&wa[c].includes(id));return{kind:'wa',id,b:bb,full:!!full};}
    if(att&&att[SBANDN[bb]])return{kind:'att',bd:SBANDN[bb],v:att[SBANDN[bb]]};return null;};
  let r=tryB(b);if(r)return r;if(arm)return{kind:'arm',v:arm};for(const bb of[1,0,2]){r=tryB(bb);if(r)return r;}return null;}
const sgName=w=>w.kind==='wa'?((WARM[w.id]||{}).name||(WARM[(WARM[w.id]||{}).base]||{}).name||'部品'):w.kind==='att'?((ATTS[w.v.t]||{}).name||'灯り・装置'):'装甲板';
// 外壁の区切りの物 w を、表面 bh2 に付いた部品に変えて、つかんだ状態にする
function sgConv(w,bh2){
  {const ek=sgEdgeKey(w.c);if(bh2&&ek){const snap=snapshot();const k=w.h.k,key=w.key,c=w.c;
    if(c.kind==='wa'){const v=Object.assign({},SKIN[k].get(key)||{}),wa=(v.wa||[[],[],[]]).map(b=>(b||[]).slice());for(const b of(c.full?[0,1,2]:[c.b])){const n=wa[b].lastIndexOf(c.id);if(n>=0)wa[b].splice(n,1);}if(wa.every(b=>!b.length))delete v.wa;else v.wa=wa;if(Object.keys(v).length)SKIN[k].set(key,v);else SKIN[k].delete(key);}
    else if(c.kind==='att'){const v=Object.assign({},ATT[k].get(key)||{});delete v[c.bd];if(Object.keys(v).length)ATT[k].set(key,v);else ATT[k].delete(key);}
    else ARM[k].delete(key);
    const keep={e:ek};if(c.kind==='att'&&c.v.lc)keep.lc=c.v.lc;if(c.kind==='arm'){keep.hl=c.v.h!=null?c.v.h:armHl;if(c.v.sz)keep.sz=c.v.sz;}const pc=wpcFor(k,key,wcIsArm(c));if(pc){keep.pc=pc;if(!apHas(k,key))delete CFG.wpc[k+'|'+key];}
    CFG.bs=Array.isArray(CFG.bs)?CFG.bs:[];CFG.bs.push(wlNew(bh2,null,keep));let mq=null;
    {const mk=mirKey(key),c2=mk!==key&&SKIN[k]?sgWallItem(k,mk,c.kind==='wa'?c.b:SBANDN.indexOf(c.bd)):null;
      const same2=c2&&c2.kind===c.kind&&(c.kind==='wa'?c2.id===c.id&&c2.b===c.b:c.kind==='att'?c2.bd===c.bd&&c2.v.t===c.v.t:c2.v.st===c.v.st);const mh=same2&&wlMirrorHit(bh2);
      if(mh){if(c.kind==='wa'){const v=Object.assign({},SKIN[k].get(mk)||{}),wa=(v.wa||[[],[],[]]).map(b=>(b||[]).slice());for(const b of(c2.full?[0,1,2]:[c2.b])){const n=wa[b].lastIndexOf(c2.id);if(n>=0)wa[b].splice(n,1);}if(wa.every(b=>!b.length))delete v.wa;else v.wa=wa;if(Object.keys(v).length)SKIN[k].set(mk,v);else SKIN[k].delete(mk);}
        else if(c.kind==='att'){const v=Object.assign({},ATT[k].get(mk)||{});delete v[c2.bd];if(Object.keys(v).length)ATT[k].set(mk,v);else ATT[k].delete(mk);}else ARM[k].delete(mk);
        const k2=Object.assign({},keep);delete k2.pc;const pc2=wpcFor(k,mk,wcIsArm(c));if(pc2){k2.pc=pc2;if(!apHas(k,mk))delete CFG.wpc[k+'|'+mk];}CFG.bs.push(wlNew(mh,null,k2));mq=CFG.bs.length-1;}}
    sgrab={kind:'bs',q:CFG.bs.length-1-(mq!=null?1:0),mq,snap,moved:false,conv:1};changed(true);toast(`「${sgName(c)}」をつかみました。動かしたい所までドラッグします`);return true;}}
  return false;}
function sgrabStart(x,y){if(mode!=='out'||editMode!=='ext'||gearView())return false;
  const it=typeof pickItemRay==='function'?pickItemRay(x,y):null,itT=it?PIRT:1e9;
  const bh=sgRay(x,y);const wh=pickWall(x,y,'rdh');const bk=bkPick(x,y);
  let w=null;if(wh){const key=wh.i+','+wh.j+','+wh.d;const c=sgWallItem(wh.k,key,sgBand(wh));if(c)w={h:wh,key,c};}
  const tb=bh?bh.t:1e9,tw=w?w.h.t:1e9;if(tb>=1e9&&tw>=1e9)return bk&&bk.t<itT+0.05?bkGrabStart(bk):false;
  if(Math.min(tb,tw)>itT+0.05)return false;
  if(bk&&bk.t<Math.min(tb,tw)-0.08&&bk.t<itT+0.05)return bkGrabStart(bk);
  if(tb<=tw){if(bk&&bk.t<tb-0.08)return false;const s0=CFG.bs[bh.q];if(!s0)return false;sgrab={kind:'bs',q:bh.q,mq:bsMate(bh.q),snap:snapshot(),moved:false};toast(`「${(EDGET[s0.e]||{}).name||'部品'}」をつかみました。動かしたい所までドラッグします`);return true;}
  if(bk&&bk.t<tw-0.08)return false;
  if(sgConv(w,bodyHit(x,y)))return true;
  sgrab={kind:'wall',k:w.h.k,key:w.key,c:w.c,snap:snapshot(),moved:false};toast(`「${sgName(w.c)}」をつかみました。ほかの外壁までドラッグします`);return true;}
function bsEntry(typ,h,keep){if(typ==='bk'){const B=CFG.bk[h.k];if(!B)return null;bkIds();const A=bkAxes(B),d=v3.sub(h.P,A.o),N=norm(h.n);let yy=v3.dot(d,A.v)/B.b+0.5;if(B.f)yy=1-yy;
    return Object.assign({id:B.id,u:r3(v3.dot(d,A.t)/B.a+0.5),v:r3(yy),w:r3(v3.dot(d,A.n)/B.h),nl:[v3.dot(N,A.t),v3.dot(N,A.v)*(B.f?-1:1),v3.dot(N,A.n)].map(r3)},keep);}
  if(typ==='wl')return wlNew(h,null,keep);return Object.assign({af:1,k:h.k,P:h.P.map(r3),N:norm(h.n).map(r3)},keep);}
// 左右対称の相手（反対側の同じ所にある同じ部品）
function bsMate(q){const w=BSW.find(x=>x.q===q),s0=CFG.bs[q];if(!w||!s0||Math.abs(w.P[2])<0.12)return null;let best=null,bd=0.2;
  for(const x of BSW){if(x.q===q)continue;const s1=CFG.bs[x.q];if(!s1||s1.e!==s0.e)continue;const d=Math.hypot(x.P[0]-w.P[0],x.P[1]-w.P[1],x.P[2]+w.P[2]);if(d<bd){bd=d;best=x.q;}}return best;}
const mirKey=key=>{const [i,j,d]=parseKey(key);return d===0?i+','+(W-1-j)+',0':i+','+(W-2-j)+',1';};
function sgEdgeKey(c){const ks=Object.keys(EDGET);if(c.kind==='wa'){const base=(WARM[c.id]||{}).base;return ks.find(k=>EDGET[k].warm===c.id&&!EDGET[k].waErase)||(base&&ks.find(k=>EDGET[k].warm===base))||null;}
  if(c.kind==='att')return ks.find(k=>EDGET[k].layer==='att'&&EDGET[k].st===c.v.t&&!EDGET[k].recolor)||null;
  return ks.find(k=>EDGET[k].layer==='arm'&&EDGET[k].st===c.v.st&&!EDGET[k].retune)||null;}
// 外壁の部品を、ある区切りから別の区切りへ移す（移せないときは理由を返す）
function sgWallMove(g,k2,key2,b2){const c=g.c,[i2,j2,d2]=parseKey(key2);
  if(c.kind==='wa'){if(wsWhy(k2,i2,j2,d2))return'外壁の部品は、部屋の外壁にだけ動かせます';
    const same=k2===g.k&&key2===g.key;
    const v1=Object.assign({},SKIN[g.k].get(g.key)||{}),wa1=(v1.wa||[[],[],[]]).map(b=>(b||[]).slice());
    const v2=same?v1:Object.assign({},SKIN[k2].get(key2)||{}),wa2=same?wa1:(v2.wa?v2.wa.map(b=>(b||[]).slice()):[[],[],[]]);const bs=c.full?[0,1,2]:[b2];
    const base=id=>WARM[id]&&WARM[id].base||id;for(const b of bs){if(wa2[b].length>=3)return'1つの区切りに付けられる物は3つまでです';if(wa2[b].some(id=>base(id)===base(c.id)))return'そこには同じ物が付いています';}
    for(const b of(c.full?[0,1,2]:[c.b])){const n=wa1[b].lastIndexOf(c.id);if(n>=0)wa1[b].splice(n,1);}
    if(!same){if(wa1.every(b=>!b.length))delete v1.wa;else v1.wa=wa1;if(Object.keys(v1).length)SKIN[g.k].set(g.key,v1);else SKIN[g.k].delete(g.key);}
    for(const b of bs)wa2[b].push(c.id);v2.wa=wa2;SKIN[k2].set(key2,v2);c.b=b2;}
  else if(c.kind==='att'){const why=attWhy(k2,i2,j2,d2);if(why)return why;const bd=SBANDN[b2],same=k2===g.k&&key2===g.key,v1=Object.assign({},ATT[g.k].get(g.key)||{}),v2=same?v1:Object.assign({},ATT[k2].get(key2)||{});if(v2[bd])return'そこの段には、もう灯り・装置があります';
    delete v1[c.bd];if(!same){if(Object.keys(v1).length)ATT[g.k].set(g.key,v1);else ATT[g.k].delete(g.key);}v2[bd]=c.v;ATT[k2].set(key2,v2);c.bd=bd;}
  else{const why=armWhy(k2,i2,j2,d2,c.v.st);if(why)return why;if(ARM[k2].has(key2))return'そこには、もう装甲板があります';ARM[g.k].delete(g.key);ARM[k2].set(key2,c.v);}
  // 塗った色も一緒に移す
  if(CFG.wpc){const a=g.k+'|'+g.key,b=k2+'|'+key2;if(CFG.wpc[a]&&!CFG.wpc[b]){CFG.wpc[b]=CFG.wpc[a];if(!apHas(g.k,g.key))delete CFG.wpc[a];}}
  if(CFG.wpt){const a=g.k+'|'+g.key,b=k2+'|'+key2;if(a in CFG.wpt&&!(b in CFG.wpt)){CFG.wpt[b]=CFG.wpt[a];if(!apHas(g.k,g.key))delete CFG.wpt[a];}}
  g.k=k2;g.key=key2;return'';}
function sgrabMove(x,y){const g=sgrab;if(!g)return;
  if(g.kind==='bk')return bkGrabMove(x,y);
  if(g.kind==='bs'){const s0=CFG.bs[g.q];if(!s0)return;const bh=bkPick(x,y),ah=afPick(x,y),wh0=bodyHit(x,y);let h0=bh&&(!ah||bh.t<=ah.t)?bh:ah;if(wh0&&(!h0||wh0.t<h0.t-0.02))h0=wh0;if(!h0)return;const h=snapHit(h0,h0===bh?bkFaceParts(h0.k):h0===wh0?bodyParts():afFaceParts(h0.k));
    const keep={e:s0.e};for(const f of['lc','hl','sz','pc','a','el','_0'])if(s0[f]!=null)keep[f]=s0[f];let ns=null;
    const typ=h0===bh?'bk':h0===wh0?'wl':'af';ns=bsEntry(typ,h,keep);if(!ns)return;
    if(g.last&&Math.hypot(...v3.sub(h.P,g.last))<0.12)return;g.last=h.P.slice();CFG.bs[g.q]=ns;
    // 左右対称の相手も、反対側の同じ所へ（作者の指示 2026-12-18）
    if(g.mq!=null&&CFG.bs[g.mq]&&Math.abs(h.P[2])>0.12){const s1=CFG.bs[g.mq],k1={e:s1.e};for(const f of['lc','hl','sz','pc','a','el','_0'])if(s1[f]!=null)k1[f]=s1[f];
      const cand=[['bk',bsMirrorHit(h)],['af',afMirrorHit(h)],['wl',wlMirrorHit(h)]].filter(c=>c[1]);cand.sort((a,b)=>(a[0]===typ?-1:0)-(b[0]===typ?-1:0)||a[1].t-b[1].t);
      if(cand.length){const m=cand[0][1];const mh={P:[h.P[0],h.P[1],-h.P[2]],n:m.n,k:m.k,t:m.t};const e2=bsEntry(cand[0][0],cand[0][0]==='wl'?Object.assign({},mh,{n:[h.n[0],h.n[1],-h.n[2]]}):mh,k1);if(e2)CFG.bs[g.mq]=e2;}
      else CFG.bs[g.mq]=wlNew({P:[h.P[0],h.P[1],-h.P[2]],n:[h.n[0],h.n[1],-h.n[2]]},null,k1);}
    g.moved=true;changed(true);return;}
  const wh=pickWall(x,y,'rdh');if(!wh)return;const key=wh.i+','+wh.j+','+wh.d,b=sgBand(wh);
  const same=wh.k===g.k&&key===g.key;if(same&&(g.c.kind==='arm'||g.c.full||(g.c.kind==='wa'?g.c.b===b:g.c.bd===SBANDN[b])))return;
  const tag=wh.k+'|'+key+'|'+b;if(g.bad===tag)return;const why=sgWallMove(g,wh.k,key,b);if(why){g.bad=tag;if(g.warn!==why){g.warn=why;toast(why);}return;}g.bad=null;g.moved=true;changed(true);}
function sgrabEnd(){const g=sgrab;sgrab=null;SGUIDE=[];if(!g)return false;if(g.conv&&!g.moved){restore(JSON.parse(g.snap));changed(true);return false;}if(g.kind==='bk'&&g.moved){history.push(g.snap);if(history.length>60)history.shift();redoStack=[];changed(true);showSel();toast('ブロックを動かしました（「↶ 戻す」で元に戻せます）');return true;}if(g.moved){history.push(g.snap);if(history.length>60)history.shift();redoStack=[];changed(true);toast('動かしました（「↶ 戻す」で元に戻せます）');}return g.moved;}
/* ---- 配置の基準（作者が D・B・B を選択 2026-12-18）：目盛りに吸い付き、近くの物と高さ・位置がそろうとそちらを優先して線を出す ----
   対象は表面のパーツ（ブロック・装甲床の面）と大型ブロック（貼るとき・ドラッグ）。オン・オフは左の階の列、目盛り（0.1・0.25・0.5・1m）は ⚙ 調整。端末に覚える：crawlerSnap */
const SNAPSTEPS=[0.1,0.25,0.5,1];
// 作者の指示 2026-12-18：「表示の意味が分からない。表面を移動するようにだけして」→ そろえる・線・ボタンは出さない（仕組みは残して止めておく）
let SNAP={on:false,step:0.25};
function snapSave(){try{localStorage.setItem('crawlerSnap',JSON.stringify(SNAP));}catch(e){}}
let SGUIDE=[],SGT=0;
const SNAPTHR=()=>Math.max(0.08,Math.min(0.2,SNAP.step*0.45));
function SNAPBTNS(inWin){return '';return (inWin?'<div class="ahd">そろえる（目盛りと近くの物）</div>':SEP('そろえる（目盛りと近くの物）'))+`<button class="it${SNAP.on?' on':''}" data-snapt="1"><div style="font-size:15px;line-height:18px;margin-bottom:1px">🧲</div>${SNAP.on?'そろえる：オン':'そろえる：オフ'}<small>切り替え</small></button>`
  +SNAPSTEPS.map(v=>`<button class="it${SNAP.step===v?' on':''}" data-snst="${v}">目盛り<small>${v}m</small></button>`).join('');}
function snapBind(root){root.querySelectorAll('[data-snapt]').forEach(b=>b.onclick=e=>{e.stopPropagation();SNAP.on=!SNAP.on;snapSave();toast(SNAP.on?`そろえる：オン（目盛り ${SNAP.step}m と、近くの物の高さ・位置にそろいます）`:'そろえる：オフ（自由な位置に置けます）');buildPalette();renderLvBar();if(typeof selWinRender==='function'&&selActive())selWinRender();});
  root.querySelectorAll('[data-snst]').forEach(b=>b.onclick=e=>{e.stopPropagation();SNAP.step=+b.dataset.snst;SNAP.on=true;snapSave();toast(`目盛りを ${SNAP.step}m にしました`);buildPalette();renderLvBar();if(typeof selWinRender==='function'&&selActive())selWinRender();});}
// 面の上の点 P を、面の中の2つの向き（U・V）で目盛りにそろえ、近くの点と高さ・位置がそろえばそちらを優先する
function snapPlane(P,U,V,org,others,guides){if(!SNAP.on)return P;let Q=P.slice();const thr=SNAPTHR();
  for(const A of[U,V]){const s=v3.dot(v3.sub(Q,org),A),s2=Math.round(s/SNAP.step)*SNAP.step;Q=v3.add(Q,v3.mul(A,s2-s));}
  for(const A of[U,V]){let c=0;for(let q=1;q<3;q++)if(Math.abs(A[q])>Math.abs(A[c]))c=q;if(Math.abs(A[c])<0.7)continue;
    let best=null;for(const o of others){const d=o[c]-Q[c];if(Math.abs(d)<thr&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,o};}
    if(best){Q=v3.add(Q,v3.mul(A,best.d/A[c]));guides.push([Q.slice(),best.o.slice()]);}}
  return Q;}
// 表面のパーツ：ブロックの面なら面の角から、装甲床ならマス目から目盛りをとる
function snapSurf(h,B,q){SGUIDE=[];if(!SNAP.on)return h.P;const N=norm(h.n);let org,U,V;
  if(B){const A=bkAxes(B);org=v3.sub(v3.sub(A.o,v3.mul(A.t,B.a/2)),v3.mul(A.v,B.b/2));({U,V}=bsFrame(N,B));}
  else{org=[-L/2,FY,-W/2];({U,V}=bsFrame(N,null));}
  const others=BSW.filter(w=>w.q!==q).map(w=>w.P);const g=[];const P=snapPlane(h.P,U,V,org,others,g);SGUIDE=g;SGT=performance.now();return P;}
// ブロックの箱の、世界の向きごとの 最小・中心・最大（B.o の座標）
function bkSpan(B,o){const n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t)),c=[];for(const sa of[-1,1])for(const sb of[-1,1])for(const sh of[0,1])c.push([0,1,2].map(i=>o[i]+t[i]*sa*B.a/2+v[i]*sb*B.b/2+n[i]*sh*B.h));
  return[0,1,2].map(i=>{const xs=c.map(p=>p[i]),a=Math.min(...xs),b=Math.max(...xs);return[a,(a+b)/2,b];});}
const bkW=p=>[p[0]-L/2,p[1]+FY,p[2]-W/2];
// ブロックの位置 o を、面に沿った2つの向きで目盛りと近くのブロックにそろえる（skip：自分と左右対称の相手）
function bkSnapO(B,o,skip,guides){if(!SNAP.on)return o;const n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t));let Q=o.slice();const thr=SNAPTHR();
  for(const A of[t,v]){const s=v3.dot(Q,A),s2=Math.round(s/SNAP.step)*SNAP.step;Q=v3.add(Q,v3.mul(A,s2-s));}
  for(const A of[t,v]){let c=0;for(let q=1;q<3;q++)if(Math.abs(A[q])>Math.abs(A[c]))c=q;if(Math.abs(A[c])<0.7)continue;
    const me=bkSpan(B,Q)[c];let best=null;
    (CFG.bk||[]).forEach((O,k)=>{if(!O||skip.has(k)||!BKT[O.s])return;const sp=bkSpan(O,O.o);for(const m of me)for(const y of sp[c]){const d=y-m;if(Math.abs(d)<thr&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,O,y};}});
    if(best){Q=v3.add(Q,v3.mul(A,best.d/A[c]));const a=bkSpan(B,Q).map(x=>x[1]),b=bkSpan(best.O,best.O.o).map(x=>x[1]);a[c]=best.y;b[c]=best.y;guides.push([bkW(a),bkW(b)]);}}
  return Q.map(r3);}
// 「見る」でブロックをつかんでドラッグ：付いている面と平行に動く（左右対称の相手も一緒）
function bkGrabStart(h){const B=CFG.bk[h.k];if(!B||!editable())return false;selSet.clear();selRect=null;selbPick(h.k);bk0(B);
  const mm=bkMirror(B),m=CFG.bk.findIndex((o,k)=>k!==h.k&&o&&bkSame(o,mm));
  sgrab={kind:'bk',k:h.k,m:m>=0?m:null,H0:h.P.slice(),o0:B.o.slice(),snap:snapshot(),moved:false};return true;}
// 指の下の車両の表面（自分と左右対称の相手、面に付けたパーツを除く）に沿って動く。表面が無い所では止まる（作者の報告 2026-12-18「掴んだ後どこかに消える」）
function bkSurfHit(x,y,skip){const [O,D]=bkRay(x,y);const parts=VS.base.concat(VS.hpx||[],VS_BK.filter(p=>p.bsq==null&&!(p.bk!=null&&skip.has(p.bk))));for(const g of VS.lv)parts.push(...g.nw,...g.wf,...g.pf);return rayHit(parts,O,D);}
function bkGrabMove(x,y){const g=sgrab,B=CFG.bk[g.k];if(!B)return;const skip=new Set([g.k]);if(g.m!=null)skip.add(g.m);
  const h=bkSurfHit(x,y,skip);if(!h)return;let n=norm(h.n);const P=[h.P[0]+L/2,h.P[1]-FY,h.P[2]+W/2];
  for(let a=0;a<3;a++){if(Math.abs(n[a])>0.985){n=[0,0,0];n[a]=Math.sign(h.n[a]);break;}}
  const n0=norm(B.n),same=v3.dot(n,n0)>0.985;let no,nt=B.t;
  if(same){if(!g.off){g.off=v3.sub(g.o0,P);g.off=v3.sub(g.off,v3.mul(n0,v3.dot(g.off,n0)));}no=v3.add(P,g.off);}
  else{let t=norm(B.t);t=v3.sub(t,v3.mul(n,v3.dot(t,n)));if(Math.hypot(...t)<0.2){t=Math.abs(n[1])>0.9?[1,0,0]:[0,1,0];t=v3.sub(t,v3.mul(n,v3.dot(t,n)));}nt=norm(t).map(r3);no=P;g.off=[0,0,0];g.o0=P.slice();}
  {const G=v=>Math.round(v/SNSTEP())*SNSTEP(),p0=no.slice();let dir;if(Math.abs(n[1])<0.7){const l=Math.hypot(n[0],n[2]);dir=[n[0]/l,0,n[2]/l];no[1]=G(no[1]);const a=Math.abs(dir[0])<Math.abs(dir[2])?0:2;no[a]=G(no[a]);}else{no[0]=G(no[0]);no[2]=G(no[2]);dir=[0,Math.sign(n[1]),0];}
    const dn=v3.dot(dir,n);if(Math.abs(dn)>0.2){const t=v3.dot(v3.sub(p0,no),n)/dn;no=v3.add(no,v3.mul(dir,t));}}
  if(typeof bkEdgeO==='function')no=bkEdgeO(Object.assign({},B,{n,t:nt}),no,skip);
  if(B.o.every((v,i)=>Math.abs(v-no[i])<0.002)&&same)return;
  B.o=no.map(r3);if(!same){B.n=n.map(r3);B.t=nt;}if(g.m!=null&&CFG.bk[g.m]){const id=CFG.bk[g.m].id;CFG.bk[g.m]=bkMirror(B);CFG.bk[g.m].id=id;}g.moved=true;changed(true);}
// 貼ったとき：近くのブロックとそろえる
{const _m=bkMake;bkMake=function(P,n){const B=_m(P,n);if(SNAP.on&&Array.isArray(CFG.bk)&&CFG.bk.length){const gd=[];B.o=bkSnapO(B,B.o,new Set(),gd);if(gd.length){SGUIDE=gd;SGT=performance.now();setTimeout(()=>{if(!sgrab&&performance.now()-SGT>1400){SGUIDE=[];}},1500);}if(B._0){delete B._0;bk0(B);}}return B;};}
// そろった線を描く（向きごとの細い棒をつなぐ）
function sguideParts(){const out=[];const w=0.03,col='#5ae0ff';
  for(const [a,b] of SGUIDE){let p=a.slice();for(const c of[0,1,2]){const q=p.slice();q[c]=b[c];if(Math.abs(q[c]-p[c])>0.01){const lo=p.map((x,i)=>Math.min(x,q[i])-w),hi=p.map((x,i)=>Math.max(x,q[i])+w);out.push(boxPart(lo[0],lo[1],lo[2],hi[0],hi[1],hi[2],col,{em:1}));}p=q;}
    for(const e of[a,b])out.push(boxPart(e[0]-0.08,e[1]-0.08,e[2]-0.08,e[0]+0.08,e[1]+0.08,e[2]+0.08,col,{em:1}));}
  return out;}
// 線は部品やブロックに隠れないよう、最後に手前へ描く
{const _v=drawVehBody;drawVehBody=function(sky,t,main){_v(sky,t,main);if(!main||!SGUIDE.length||DRIVE.on||mode!=='out')return;
  try{GHOSTA=1;gl.disable(gl.DEPTH_TEST);drawMesh(dynMesh('sguide',sguideParts()),vehMatrix(),{alpha:0.9});}catch(e){console.warn(e);}finally{gl.enable(gl.DEPTH_TEST);}};}
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(pal)snapBind(pal);const aw=document.getElementById('adjWin');if(aw)snapBind(aw);};}
{const _w=EXTTABS['壁の装甲'];if(_w)EXTTABS['壁の装甲']=()=>_w()+SNAPBTNS();}
{const _r=selWinRender;selWinRender=function(){_r();const aw=document.getElementById('adjWin');if(aw)snapBind(aw);};}
function gearGrabEnd(){const g=ggrab;ggrab=null;if(!g)return false;if(g.moved){history.push(g.snap);if(history.length>60)history.shift();redoStack=[];changed(true);buildPalette();toast(g.kind==='track'?'履帯を動かしました':g.kind==='tire'?'タイヤを動かしました':'脚を動かしました');}return g.moved;}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1){const xw=extTool()?wallPick(e.clientX,e.clientY):null;drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false,type:e.pointerType,btn:e.button,outside:extTool()?!xw:!pickTile(e.clientX,e.clientY)};
    if(e.button===1||e.button===2)return;
    if(!editable())return;
    if(extTool()&&bsTap(e.clientX,e.clientY)){}
    else if(extTool()&&extBoxMode){extBox={x0:e.clientX,y0:e.clientY,x1:e.clientX,y1:e.clientY};}
    else if(extTool()){if(xw){epaint={snap:snapshot(),done:new Set(),changed:false,last:null};edgeApply(xw);}}
    else if(EDGET[tool]){epaint={snap:snapshot(),done:new Set(),changed:false,last:null};edgeApply(pickEdge(e.clientX,e.clientY));}
    else if(PAINT[tool]&&PAINT[tool].track){const t=pickTrackTile(e.clientX,e.clientY);if(t)paint={lv:0,tool,snap:snapshot(),a:t,b:t};}
    else if(PAINT[tool]&&PAINT[tool].hull){const t=pickHullTile(e.clientX,e.clientY);if(t)paint={lv:0,tool,snap:snapshot(),a:t,b:t};}
    else if(PAINT[tool]&&PAINT[tool].deck){const t=pickDeckTile(e.clientX,e.clientY,curLv);if(t)paint={lv:curLv,tool,snap:snapshot(),a:t,b:t};}
    else if(PAINT[tool]){const t=pickTile(e.clientX,e.clientY);if(t)paint={lv:curLv,tool,snap:snapshot(),a:t,b:t};}
    else if(tool==='boxsel'){if(!MSEL.start(e.clientX,e.clientY)){let t=pickTile(e.clientX,e.clientY);if(!t){const g=pickFloor(e.clientX,e.clientY);t=g&&clampTile(g);}/* 車両の外から引き始めてもよい */if(t)boxs={a:t,b:t};}}
    else if(tool==='select'&&gearGrabStart(e.clientX,e.clientY)){}
    else if(tool==='select'&&sgrabStart(e.clientX,e.clientY)){}
    else if(tool==='select'){const io=mode==='in'?pickItemRay(e.clientX,e.clientY):null,iv=io&&(io.lv||0)===curLv?ftItem(io):null;let t=pickTile(e.clientX,e.clientY);if(!t&&iv){const g=pickFloor(e.clientX,e.clientY);t=g&&clampTile(g);}const it=t&&(iv||ftItem(itemSee(e.clientX,e.clientY)));/* 車内でも、見えている形で選ぶ */
      if(it){if(!selSet.has(it.id)){selSet=new Set([it.id]);selRect=null;}
        const own=items.filter(o=>selSet.has(o.id)),group=own.concat(symMates(own));grab={group,n0:own.length,orig:group.map(o=>[o.i,o.j]),t0:t,snap:snapshot(),moved:false,bad:null};showSel();}}}
  else if(ptrs.size===2){if(sgrab){if(sgrab.moved){restore(JSON.parse(sgrab.snap));changed(true);}sgrab=null;}if(ggrab){if(ggrab.moved){restore(JSON.parse(ggrab.snap));changed(true);}ggrab=null;}grab=null;paint=null;boxs=null;MSEL.cancel();extBox=null;if(epaint&&epaint.changed){restore(JSON.parse(epaint.snap));changed(true);}epaint=null;const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,dist:cam.dist,ang:Math.atan2(b.y-a.y,b.x-a.x)};drag=null;}});
cv.addEventListener('pointermove',e=>{
  if(!ptrs.has(e.pointerId)){if(e.pointerType==='mouse')hoverWall=extTool()?wallPick(e.clientX,e.clientY):null;if(e.pointerType==='mouse'&&editable()&&!extTool())hoverEdge=EDGET[tool]?pickEdge(e.clientX,e.clientY):null;if(e.pointerType==='mouse'&&editable())hoverTile=(ITEMS[tool]||tool==='erase'||PAINT[tool]||tool==='template')?pickTile(e.clientX,e.clientY):null;return;}
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size>=2&&DRIVE.on){const [a,b]=[...ptrs.values()],d=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;camZoom(pinch.d/d);camPan(mx-pinch.mx,my-pinch.my);pinch.d=d;pinch.mx=mx;pinch.my=my;return;}
  if(pinch&&ptrs.size>=2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);cam.dist=clamp(pinch.dist*pinch.d/Math.max(20,d),4,140);
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;panBy(mx-pinch.mx,my-pinch.my);pinch.mx=mx;pinch.my=my;
    const an=Math.atan2(b.y-a.y,b.x-a.x);let da=an-pinch.ang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;cam.yaw-=da;camGoal=null;pinch.ang=an;return;}
  if(extBox){extBox.x1=e.clientX;extBox.y1=e.clientY;return;}
  if(epaint){edgeApply(extTool()?wallPick(e.clientX,e.clientY):pickEdge(e.clientX,e.clientY));return;}
  if(paint&&PAINT[paint.tool].track){const t=pickTrackTile(e.clientX,e.clientY);if(t)paint.b=t;return;}
  if(paint&&PAINT[paint.tool].hull){const t=pickHullTile(e.clientX,e.clientY);if(t)paint.b=t;return;}
  if(paint&&PAINT[paint.tool].deck){const t=pickDeckTile(e.clientX,e.clientY,paint.lv);if(t)paint.b=t;return;}
  if(paint){const g=pickFloor(e.clientX,e.clientY);if(g)paint.b=clampTile(g);return;}
  if(BOXR){MSEL.move(e.clientX,e.clientY);return;}
  if(boxs){const g=pickFloor(e.clientX,e.clientY);if(g)boxs.b=clampTile(g);return;}
  if(ggrab&&drag){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;if(drag.moved)gearGrabMove(e.clientX,e.clientY);return;}
  if(sgrab&&drag){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;if(drag.moved)sgrabMove(e.clientX,e.clientY);return;}
  if(grab&&drag){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;if(!drag.moved)return;if(window.grabHalf&&grabHalf(e.clientX,e.clientY))return;
    const g=pickFloor(e.clientX,e.clientY);if(!g)return;const c=clampTile(g);const di=c[0]-grab.t0[0],dj=c[1]-grab.t0[1];
    const ids=new Set(grab.group.map(o=>o.id));let ok=true,bad=[];
    grab.group.forEach((o,k)=>{const sj=k<grab.n0?dj:-dj,w=fitsWhy(o,grab.orig[k][0]+di,grab.orig[k][1]+sj,o.r,ids);if(!w.ok){ok=false;const [fw,fd]=fp(o);bad.push([grab.orig[k][0]+di,grab.orig[k][1]+sj,fw,fd]);}});
    if(ok&&symClash(grab.group.map((o,k)=>[o,grab.orig[k][0]+di,grab.orig[k][1]+(k<grab.n0?dj:-dj),o.r,o.lv||0]),grab.n0))ok=false;
    if(ok&&grab.moved&&!grab.bad&&grab.group.every((o,k)=>o.i===grab.orig[k][0]+di&&o.j===grab.orig[k][1]+(k<grab.n0?dj:-dj)))return;/* 同じマスの中で動かしている間は組み直さない */
    if(ok){grab.group.forEach((o,k)=>{o.i=grab.orig[k][0]+di;o.j=grab.orig[k][1]+(k<grab.n0?dj:-dj);});grab.moved=true;grab.bad=null;if(!LITEH.grab(grab)){rebuildOcc();buildVehicle();rebuildOcc();}}
    else grab.bad=bad;return;}
  if(drag&&DRIVE.on){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7)drag.moved=true;if(!drag.moved)return;
    if(drag.btn===2||(e.shiftKey&&drag.btn!==1))camPan(dx,dy);else camTurn(-dx*0.007*TN.camR,dy*0.005*TN.camR);return;}
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7)drag.moved=true;
    if(drag.moved){camGoal=null;const rot=!rotLock&&drag.btn!==2&&(drag.outside||drag.btn===1||e.shiftKey);if(!rot)panBy(dx,dy);else{cam.yaw-=dx*0.007*TN.camR;cam.pitch=clamp(cam.pitch+dy*0.005*TN.camR,camPMin(),1.45);if(curView==='plan'){curView='iso';planView=false;VS.cutKey='';renderViewBar();}}}
    drag.x=e.clientX;drag.y=e.clientY;
    if(e.pointerType==='mouse'&&editable())hoverTile=(ITEMS[tool]||tool==='erase'||PAINT[tool]||tool==='template')?pickTile(e.clientX,e.clientY):null;}
});
function finishGrab(){const g=grab;grab=null;if(!g)return;if(g.moved){history.push(g.snap);if(history.length>60)history.shift();redoStack=[];changed();}}
function finishPaint(){const p=paint;if(!p)return;const ch=paintRect();paint=null;if(ch){history.push(p.snap);if(history.length>60)history.shift();redoStack=[];if(!PAINT[p.tool].floor){rebuildOcc();autoDoors(p.lv);}changed();}}
function finishBox(){const b=boxs;boxs=null;if(!b)return;const i0=Math.min(b.a[0],b.b[0]),i1=Math.max(b.a[0],b.b[0]),j0=Math.min(b.a[1],b.b[1]),j1=Math.max(b.a[1],b.b[1]);
  selSet=new Set(items.filter(o=>ftItem(o)&&o.lv===curLv&&o.i>=i0&&o.j>=j0&&o.i+fp(o)[0]-1<=i1&&o.j+fp(o)[1]-1<=j1).map(o=>o.id));selRect={i0,j0,i1,j1};
  if(!selSet.size)toast(catTmpl()?'囲んだ所の部屋と家具を「型に保存」できます':'範囲の中に、この分類の物がありません。「型に保存」は部屋の形だけでも保存できます');
  if(selSet.size&&!catTmpl()){const S=new Set(selSet),R=selRect;pickTool('select');selSet=S;selRect=R;}/* すぐに動かしたり、ほかの物を押したりできるように */
  showSelRect();}
function showSelRect(){showSel();if(!selSet.size&&selRect){const p=document.getElementById('selp');p.style.display='flex';const pl=document.getElementById('pal');p.style.bottom=(pl.offsetHeight*winK('pal')+16)+'px';p.style.top='auto';p.style.transform='translateX(-50%)';p.innerHTML=`<span>範囲 ${selRect.i1-selRect.i0+1}×${selRect.j1-selRect.j0+1}</span><button id="sTmpl2">型に保存</button><button id="sX2">✕</button>`;
  document.getElementById('sTmpl2').onclick=()=>{const tm=captureTemplate('型'+(TEMPLATES.length+1));TEMPLATES.push(tm);saveTemplates();toast(`「${tm.name}」として保存しました（建築→型）`);};
  document.getElementById('sX2').onclick=()=>{selRect=null;showSel();};}}
function endPtr(e){const was=drag;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;
  if(extBox){applyBox();if(ptrs.size===0)drag=null;return;}
  if(epaint){const ep=epaint;epaint=null;if(ep.changed){history.push(ep.snap);if(history.length>60)history.shift();redoStack=[];changed(true);edPlaced(ep);}if(ptrs.size===0)drag=null;return;}
  if(paint){finishPaint();if(ptrs.size===0)drag=null;return;}
  if(BOXR){MSEL.end();if(ptrs.size===0)drag=null;return;}
  if(boxs){finishBox();if(ptrs.size===0)drag=null;return;}
  if(ggrab){const moved=gearGrabEnd();if(ptrs.size===0)drag=null;if(moved||(was&&was.moved))return;}
  if(sgrab){const moved=sgrabEnd();if(ptrs.size===0)drag=null;if(moved||(was&&was.moved))return;}
  if(grab){const moved=grab.moved;finishGrab();if(ptrs.size===0)drag=null;if(moved||(was&&was.moved))return;}
  if(was&&ptrs.size===0&&!was.moved&&was.btn===1){drag=null;if(DRIVE.on)setDriveCam();return;}
  if(was&&ptrs.size===0&&!was.moved)tap(e.clientX,e.clientY,was.type);if(ptrs.size===0)drag=null;}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);if(sgrab&&sgrab.moved){restore(JSON.parse(sgrab.snap));changed(true);}sgrab=null;if(ggrab&&ggrab.moved){restore(JSON.parse(ggrab.snap));changed(true);}ggrab=null;grab=null;paint=null;boxs=null;MSEL.cancel();drag=null;pinch=null;});
// ホイール（作者の指示 2026-12-22「マウスホイールで視点移動」）：回すと寄る・離れる、押したまま動かすと視点が回る（工房も同じ）、運転中に押して離すだけなら車両の後ろへ戻る
cv.addEventListener('wheel',e=>{e.preventDefault();camZoom(Math.exp(clamp(e.deltaY*(e.deltaMode?30:1)*(e.ctrlKey?6:1),-240,240)*0.0012*TN.camW));},{passive:false});
cv.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault();}); // ブラウザの自動スクロールを出さない
function panBy(dx,dy){const s=cam.dist/focal,X=DRIVE.on?L+6:L,Z=DRIVE.on?L+6:W*1.5;
  if(cam.pitch>1.3){cam.tx=clamp(cam.tx-dx*s*Math.cos(cam.yaw)-dy*s*Math.sin(cam.yaw),-X,X);cam.tz=clamp(cam.tz+dx*s*Math.sin(cam.yaw)-dy*s*Math.cos(cam.yaw),-Z,Z);return;}
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw);const rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  cam.tx=clamp(cam.tx-dx*s*rx+dy*s*fx/Math.max(0.3,Math.sin(cam.pitch)),-X,X);cam.tz=clamp(cam.tz-dx*s*rz+dy*s*fz/Math.max(0.3,Math.sin(cam.pitch)),-Z,Z);}
function tap(x,y,type){
  if(extTool())return;
  if(editMode==='ext'&&(tool==='blkAdd'||tool==='blkDel'||tool==='blkPaint'||tool==='blkSize'||tool==='blkColor')){bkTap(x,y);return;}
  // 設置物の色：タップした物を塗る
  if(tool==='itemPaint'&&editMode==='ext'){if(!editable()){toast('改造は都市の中でだけできます');return;}const o=pickItemRay(x,y),ot=pickItemRay.t;
    // 面に付けた武装・側面の砲も、タップで塗る（作者の指示 2026-12-18：すべての場所の武装に塗装を）。左右対称の相手も
    {const w=wpnPaintHit(x,y);if(w&&(!o||w.t<ot)){pushHist();const Q=[w.q],m=bsMate(w.q);if(m!=null&&(BKS&&BKS.mir))Q.push(m);for(const q of Q){if(EPC)CFG.bs[q].pc=ptKeep(EPC,CFG.bs[q].pc);else delete CFG.bs[q].pc;}
      changed(true);buildPalette();const nm=(EDGET[CFG.bs[w.q].e]||{}).name||'武装';toast(`「${nm}」${Q.length>1?'（左右とも）':''}を${EPC?'塗りました':'元の色に戻しました'}`);return;}}
    if(!o){toast('塗りたい設置物をタップしてください');return;}
    pushHist();if(EPC)o.pc=ptKeep(EPC,o.pc);else delete o.pc;changed(true);buildPalette();toast(`「${ITEMS[o.t].name}」を${EPC?'塗りました':'元の色に戻しました'}`);return;}
  // 前後の色：タップした操縦室の正面操縦席だけを塗る
  if(tool==='cabPaint'&&editMode==='ext'){if(!editable()){toast('改造は都市の中でだけできます');return;}const o=pickItemRay(x,y);if(!o||!ITEMS[o.t].cockpit){toast('操縦室をタップしてください');return;}
    pushHist();if(EPC)o.cpc=ptKeep(EPC,o.cpc);else delete o.cpc;changed(true);buildPalette();toast(EPC?'この操縦室の正面操縦席を塗りました':'この操縦室の正面操縦席を元の色に戻しました');return;}
  // 正面操縦席：選んだ形をタップした操縦室に付ける
  if(tool==='cabfSet'&&editMode==='ext'){if(!editable()){toast('改造は都市の中でだけできます');return;}const o=pickItemRay(x,y);if(!o||!ITEMS[o.t].cockpit){toast('操縦室をタップしてください');return;}
    pushHist();o.cf=CABFSEL;changed(true);buildPalette();toast(`この操縦室（${LVNAME(o.lv)}）の正面を「${CABFS[CABFSEL]}」にしました`+(CABFSEL!=='none'?'。前が外に面していないときは付きません':''));return;}
  if(mode!=='in'&&editMode!=='ext'){if(editMode==='view')tapDoor(x,y);return}
  if((editMode==='view'||tool==='select')&&tapDoor(x,y))return;
  // 外観では、ほかの階の家具や屋外の装備もタップで選んだり撤去したりできる
  if((tool==='select'||tool==='erase')&&(mode==='out'||mode==='in')){const o=pickItemRay(x,y);if(o&&(mode==='out'||o.lv!==curLv||editMode!=='view')){
      if(tool==='erase'){pushHist();items.splice(items.indexOf(o),1);changed();toast(`${LVNAME(o.lv)}の「${ITEMS[o.t].name}」を撤去しました`);return;}
      if(o.lv!==curLv)setLv(o.lv);selSet=new Set([o.id]);selRect=null;showSel();return;}}
  const t=pickTile(x,y);
  if(editMode==='view'){return}
  if(!t){selSet.clear();selRect=null;showSel();return}
  const [i,j]=t;
  if(tool==='select'){const it=ftItem(itemSee(x,y));selSet=it?new Set([it.id]):new Set();selRect=null;showSel();return}
  if(tool==='erase'){const it=ftItem(itemSee(x,y));if(!it)return;pushHist();items.splice(items.indexOf(it),1);changed();return}
  if(tool==='template'&&pending){pending.i=clamp(i,0,Math.max(0,L-pending.tm.w));pending.j=clamp(j,0,Math.max(0,W-pending.tm.d));return}
  if(ITEMS[tool]){
    if(type==='mouse'){const it={id:nextId,t:tool,i,j,r:rotNext,lv:curLv};if(ITEMS[tool].turn&&rotNextA)it.a=rotNextA;if(ITEMS[tool].wsz&&WEAPSZ>1)it.sz=WEAPSZ;const w=fitsWhy(it,i,j,rotNext);
      const st=stackTarget(it);if(st){if(cargoN(st)<ITEMS[st.t].cargo.max){pushHist();st.n=cargoN(st)+1;selSet=new Set([st.id]);changed();}else toast(ITEMS[st.t].cargo.max+'段までです');return;}
      if(w.ok){pushHist();preApply(it);nextId++;items.push(it);noteRecent(tool);selSet=new Set([it.id]);selRect=null;changed();if(PRE.tier!=null&&ITEMS[it.t].tiers&&PRE.tier!==tierOf(it))setTier(it,PRE.tier);}else toast(w.why);return;}
    selSet.clear();showSel();const [fw,fd]=fp({t:tool,r:rotNext,sz:WEAPSZ});pending={kind:'item',t:tool,i:clamp(i,0,L-fw),j:clamp(j,0,W-fd),r:rotNext,a:ITEMS[tool].turn?rotNextA:0};
    const st=stackTarget({t:tool,i,j,r:rotNext,lv:curLv});if(st){pending.i=st.i;pending.j=st.j;pending.r=st.r;}hoverTile=null;}
}


cv.addEventListener('contextmenu',e=>e.preventDefault());

// 範囲に積荷を積む（平ら・ひな壇・ピラミッド）
function cargoFill(k,i0,i1,j0,j1){const d=ITEMS[cargoSz];const r=(i1-i0)>=(j1-j0)?0:1;const [fw,fd]=r?[d.d,d.w]:[d.w,d.d];
  const nx=Math.floor((i1-i0+1)/fw),nz=Math.floor((j1-j0+1)/fd);if(!nx||!nz){toast('囲んだ範囲が箱より小さいです');return false;}
  let n=0;for(let b=0;b<nz;b++)for(let a=0;a<nx;a++){const i=i0+a*fw,j=j0+b*fd;const it={id:nextId,t:cargoSz,i,j,r,lv:k};
    if(!fits(it,i,j,r))continue;
    const ea=Math.min(a,nx-1-a),eb=Math.min(b,nz-1-b);let h=cargoMax;
    if(cargoShape===1)h=Math.min(cargoMax,1+(nx>=nz?eb:ea));else if(cargoShape===2)h=Math.min(cargoMax,1+Math.min(ea,eb));
    it.n=h;it.cc=cargoCC;nextId++;items.push(it);rebuildOcc();n++;}
  if(!n)toast('甲板や屋上の空いている所に積めます');else toast(`${d.name}を${n}個積みました`);return n>0;}

// 車台の形：1階の床の高さで、車体の外も含めてマスを拾う（広げられる範囲まで）
function pickHullTile(sx,sy){setupCam();const dx=(sx-CW/2+SCX)/focal,dy=-(sy-CH/2)/focal;
  const d=norm([FW[0]+RT[0]*dx+UP[0]*dy,FW[1]+RT[1]*dx+UP[1]*dy,FW[2]+RT[2]*dx+UP[2]*dy]);if(Math.abs(d[1])<1e-4)return null;const t=(FY+(DRIVE.on?0:VT.bob||0)-eye[1])/d[1];if(t<0)return null;
  const i=Math.floor(eye[0]+d[0]*t+L/2),j=Math.floor(eye[2]+d[2]*t+W/2);return[clamp(i,-(40-L),L-1+(40-L)),clamp(j,-(16-W),W-1+(16-W))];}
// デッキ：その階の床の高さで、マス目の外も含めて拾う
function pickDeckTile(sx,sy,k){setupCam();const dx=(sx-CW/2+SCX)/focal,dy=-(sy-CH/2)/focal;
  const d=norm([FW[0]+RT[0]*dx+UP[0]*dy,FW[1]+RT[1]*dx+UP[1]*dy,FW[2]+RT[2]*dx+UP[2]*dy]);if(Math.abs(d[1])<1e-4)return null;const t=(lvY(k)+(DRIVE.on?0:VT.bob||0)-eye[1])/d[1];if(t<0)return null;
  const i=Math.floor(eye[0]+d[0]*t+L/2),j=Math.floor(eye[2]+d[2]*t+W/2);return[clamp(i,-(40-L),L-1+(40-L)),clamp(j,-(16-W),W-1+(16-W))];}
// 囲んだ四角を車台に足す（外へ広げる）／削る（空いた外周は詰める）
function hullEdit(i0,i1,j0,j1,v){
  if(v){const a0=Math.min(0,i0),a1=Math.max(L-1,i1),b0=Math.min(0,j0),b1=Math.max(W-1,j1);const nL=a1-a0+1,nW=b1-b0+1;
    if(nL>40||nW>16){toast('車体は全長40×幅16マスまでです');return false;}
    if(a0<0||b0<0||nL!==L||nW!==W){resizeHull(nL,nW,-a0,-b0,0);i0-=a0;i1-=a0;j0-=b0;j1-=b0;}
    let n=0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!HMASK[j*L+i]){HMASK[j*L+i]=1;if(LV[0][j*L+i]===2)LV[0][j*L+i]=0;n++;}}
    if(!n){toast('囲んだ所はもう車台です');return false;}toast(`車台を${n}マス足しました（全長${L}×幅${W}）`);return true;}
  i0=Math.max(0,i0);j0=Math.max(0,j0);i1=Math.min(L-1,i1);j1=Math.min(W-1,j1);if(i0>i1||j0>j1){toast('車台の上を囲んでください');return false;}
  const keep=Array.from(HMASK);let n=0;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(HMASK[j*L+i]){HMASK[j*L+i]=0;n++;}
  if(!n){toast('囲んだ所に車台がありません');return false;}
  // 残る車台が小さすぎる・離れ離れになるときは削らない
  const cells=[];for(let q=0;q<L*W;q++)if(HMASK[q])cells.push(q);
  const seen=new Set();if(cells.length){const st=[cells[0]];seen.add(cells[0]);while(st.length){const q=st.pop(),i=q%L,j=(q/L)|0;for(const [dx,dz] of DIR4){const a=i+dx,b=j+dz;if(a<0||b<0||a>=L||b>=W)continue;const r=b*L+a;if(HMASK[r]&&!seen.has(r)){seen.add(r);st.push(r);}}}}
  let c0=L,c1=-1,r0=W,r1=-1;for(const q of cells){const i=q%L,j=(q/L)|0;c0=Math.min(c0,i);c1=Math.max(c1,i);r0=Math.min(r0,j);r1=Math.max(r1,j);}
  if(!cells.length||seen.size!==cells.length||c1-c0+1<2){HMASK.set(keep);toast(!cells.length||c1-c0+1<2?'車台は全長2×幅1マスより小さくできません':'車台が離れ離れになるので削れません');return false;}
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=j*L+i;if(HMASK[q])continue;LV[0][q]=0;FM[0][q]=0;AFD[0][q]=0;}
  for(let q=0;q<L*W;q++)if(LV.some(a=>a[q])){const i=q%L,j=(q/L)|0;c0=Math.min(c0,i);c1=Math.max(c1,i);r0=Math.min(r0,j);r1=Math.max(r1,j);} // デッキは残す
  if(c0>0||r0>0||c1<L-1||r1<W-1)resizeHull(c1-c0+1,r1-r0+1,-c0,-r0,0);
  toast(`車台を${n}マス削りました（全長${L}×幅${W}）`);return true;}

// 画面のタップから、見えている家具・装備を探す（すべての階）
function itemHeight(o){const d=ITEMS[o.t];if(d.cargo)return cargoN(o)*d.cargo.h;if(d.special==='support')return Math.max(0.5,supportTop(o)-lvY(o.lv));
  if(d.crane||o.t==='pcrane')return 2.6;if(['shipmast','mast'].includes(o.t))return 3.5;if(o.t==='bridgetower')return 2.3;if(o.t==='radar')return 2.0;return d.h||1.3;}
function pickItemRay(sx,sy){setupCam();const dx=(sx-CW/2+SCX)/focal,dy=-(sy-CH/2)/focal;const d=norm([FW[0]+RT[0]*dx+UP[0]*dy,FW[1]+RT[1]*dx+UP[1]*dy,FW[2]+RT[2]*dx+UP[2]*dy]);
  let best=null,bt=1e9;for(const o of items){if(mode==='in'&&o.lv>curLv)continue;const [fw,fd]=fp(o);const x0=o.i-L/2,z0=o.j-W/2,y0=lvY(o.lv),lo=[x0,y0,z0],hi=[x0+fw,y0+itemHeight(o),z0+fd];
    let t0=0,t1=1e9,ok=true;for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-9){if(eye[a]<lo[a]||eye[a]>hi[a]){ok=false;break;}continue;}let ta=(lo[a]-eye[a])/d[a],tb=(hi[a]-eye[a])/d[a];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break;}}
    if(ok&&t0<bt){bt=t0;best=o;}}
  pickItemRay.t=bt;return best;}
/* ================= 保存・見本 ================= */
const SAVEKEY='crawlerFortress_v2';
function save(){try{localStorage.setItem(SAVEKEY,snapshot())}catch(e){saveWarn('今の車両を保存できませんでした（端末の保存容量がいっぱいです。車庫の古い車両を削除してください）');}}
let saveWarnT=0;function saveWarn(m){const n=Date.now();if(n-saveWarnT<20000)return;saveWarnT=n;toast(m);}
// 起動のとき、start.js より後のファイルで足す部品（大型コンテナ・絵からの砲塔・パワードスーツなど）は、まだ ITEMS に無い。捨てずに LATEIT に取っておき、全部読み終えてから戻す（start.js）。戻すまでの保存にも入れる（snapshot）
let LATEIT=[];
function lateBack(){const a=LATEIT.filter(it=>ITEMS[it.t]);LATEIT=[];items=items.concat(a);return a.length;}
function load(){try{const s=localStorage.getItem(SAVEKEY);if(!s)return false;const o=JSON.parse(s);if(!o||!(SIZES[o.sizeKey]||o.L)||!Array.isArray(o.items)||!o.LV)return false;
  restore(o);items.forEach(it=>{if(it.lv==null)it.lv=0});LATEIT=items.filter(it=>!ITEMS[it.t]);items=items.filter(it=>ITEMS[it.t]);return true}catch(e){return false}}
function rect(k,i0,j0,i1,j1,v){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(inB(i,j))LV[k][j*L+i]=v;}
function frect(k,i0,j0,i1,j1,m){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(inB(i,j))FM[k][j*L+i]=m;}
function add(t,i,j,r,lv){const it={id:nextId++,t,i,j,r:r||0,lv:lv||0};if(fits(it,i,j,it.r)){items.push(it);rebuildOcc();}}
/* ---- 見本の車両（車庫の「見本の車両」から選ぶ）：大きさの見本を土台に、足回り・外壁・装備を作り込む ---- */
function svReset(){cfgClear();vehUiReset();Object.assign(CFG,{clear:0.5,clearLow:false,tw:0.72,wr:0.36,units:1,under:true,rows:2,col:'#77734f',body:'armor',wheel:'std',skirt:'none',marker:true,trk:'std',legs:null,tires:null,trackCustom:false,tracks:[],engines:undefined,bk:null});
  // 新しい車両は前の車両の部品を引き継がない（作者の指示）：腕・前後の塗装・正面操縦席・塗り分け・バンパー・後部・小物
  for(const k of['arms','endc','cabf','paint','lvPaint','nose','rear','glacis','acc','horo','bs'])delete CFG[k];}
// 外壁（部屋の外壁）を面ごとに集める
function svEdges(face){const r=[];for(let k=0;k<NLV;k++)for(let j=-1;j<=W;j++)for(let i=-1;i<=L;i++)for(const d of[0,1]){const f=wpFace(k,i,j,d);if(f&&(!face||face.includes(f.face)))r.push({k,i,j,d,f});}return r;}
// 外壁に取り付け部品を付ける（every 個おき、bands＝段）
function svWall(id,{face,bands,every,lv,off}={}){let n=0;const A=WARM[id];if(!A)return 0;const base=A.base||id;
  svEdges(face).filter(e=>lv==null||(Array.isArray(lv)?lv.includes(e.k):e.k===lv)).forEach((e,q)=>{if(((q+(off||0))%(every||1))||wsWhy(e.k,e.i,e.j,e.d))return;const key=e.i+','+e.j+','+e.d;
    const c=Object.assign({},SKIN[e.k].get(key)||{}),wa=c.wa?c.wa.map(b=>(b||[]).slice()):[[],[],[]];let ch=false;
    for(const b of(A.full?[0,1,2]:(bands||[1])))if(wa[b].length<3&&!wa[b].some(x=>(WARM[x]&&WARM[x].base||x)===base)){wa[b].push(id);ch=true;}
    if(ch){c.wa=wa;SKIN[e.k].set(key,c);n++;}});return n;}
// 置ける所を探して置く（候補を順に試す）
function svAdd(t,cands,lv){for(const [i,j,r] of cands){const n=items.length;add(t,i,j,r||0,lv||0);if(items.length>n)return true;}return false;}
// 強いエンジンを、置ける所へ n 基まで載せ替える
function svEngines(t,n){buildTrack();const list=[];CFG.engines=list;for(let i=0;i<L&&list.length<n;i++)for(let j=0;j<W;j++){const e={t,i,j,r:0};if(!engWhy(e)){list.push(e);i+=ENGINES[t].w;break;}}}
function svClear(lv,i0,j0,i1,j1,keep){items=items.filter(it=>!(it.lv===lv&&it.i>=i0&&it.i<=i1&&it.j>=j0&&it.j<=j1&&!(keep||[]).includes(it.t)));rebuildOcc();}
const SAMPLEV={
  minirv:{n:'ミニRV',sm:'8×4・6輪の白いキャンピングカー',f(){setSize('S',false);svReset();restore(JSON.parse(MINIRV));rebuildOcc();}},
  ...OWNSV, // 作者の自作車両12台（js/sample-own.js）
  guard:{n:'重装の二脚車両',sm:'3×2・ドゥルガルの警備と同じ姿',f:null}, // 組み立ては js/guard-legs.js が入れる
  rv6wd:{n:'6輪オフロードRV',sm:'11×4・鉄板と守りの格子の6輪の家',f(){setSize('S',false);svReset();restore(JSON.parse(RV6WD));rebuildOcc();}},
  tk4x4:{n:'4輪の居住トラック',sm:'11×4・装甲の運転台と居住の箱',f(){setSize('S',false);svReset();restore(JSON.parse(TK4X4));rebuildOcc();}},
  moto:{n:'荷台付きの二輪',sm:'2×1・1人乗り・単気筒',f(){cySample('moto');}},
  moto2:{n:'二人乗りの大型二輪',sm:'3×1・V型2気筒',f(){cySample('moto2');}},
  ...Object.fromEntries([['b1','くさびの尾の低い二輪'],['b2','生き物のような丸い二輪'],['b3','二つ目と浮いた箱の二輪'],['b4','長い泥よけの流れる二輪'],['b5','丸いタンクと荷台の二輪'],['b6','背の高い塔と赤銅の二輪']].map(([k,n])=>['bd_'+k,{n,sm:'2×1・1人乗り・絵から作った車体',f(){cySample('bd_'+k);}}])),
  trike:{n:'荷台付きトライク',sm:'4×1・前1輪と後ろ2輪',f(){cySample('trike');}},
  bug1:{n:'一人乗りのバギー',sm:'4×1・競走の型・低い羽根',f(){bgSample('bug1');}},
  bug2:{n:'レーシングバギー',sm:'5×2・競走の型・高い羽根',f(){bgSample('bug2');}},
  bug3:{n:'サンドバギー',sm:'5×2・砂丘の型・管だけの車体',f(){bgSample('bug3');}},
  bug4:{n:'四人乗りのバギー',sm:'7×2・大柄の型・屋根の荷台',f(){bgSample('bug4');}},
  bug5:{n:'荒れ地のバギー',sm:'5×3・幅広で背の高い安定型',f(){bgSample('bug5');}},
  bug6:{n:'桶形のバギー',sm:'4×2・泥よけ一体の短い車体',f(){bgSample('bug6');}},
  bug7:{n:'長旅の大きなバギー',sm:'8×3・大柄の型・後ろの荷台',f(){bgSample('bug7');}},
  // 絵の形のバギー10台（作者の絵 2026-12-25）
  bgp1:{n:'装甲の甲羅のバギー',sm:'4×2・全体をおおう装甲と二段の塔',f(){bgSample('bgp1');}},
  bgp2:{n:'背負いの機械の農夫バギー',sm:'3×1・高く丸い鼻と背の高い機械',f(){bgSample('bgp2');}},
  bgp4:{n:'甲虫のバギー',sm:'3×1・丸い鼻と一つ目の灯り',f(){bgSample('bgp4');}},
  bgp5:{n:'流線の競走バギー',sm:'3×1・流れる殻と太い排気管',f(){bgSample('bgp5');}},
  bgp6:{n:'天蓋の探検バギー',sm:'3×2・蛙の口の鼻と大きな屋根',f(){bgSample('bgp6');}},
  bgp7:{n:'箱形の運び屋バギー',sm:'3×2・高い角の鼻と深い荷箱',f(){bgSample('bgp7');}},
  bgp8:{n:'はしごの棚のバギー',sm:'4×2・まっすぐな箱の長い車体',f(){bgSample('bgp8');}},
  bgp9:{n:'高い枠のバギー',sm:'3×2・切り立った鼻と高いロールバー',f(){bgSample('bgp9');}},
  bgp10:{n:'一つ目の重いバギー',sm:'3×2・段の装甲とくり抜いた座席',f(){bgSample('bgp10');}},
  bgp11:{n:'積み箱の荷台バギー',sm:'3×2・重ねた箱の鼻と手すりの荷台',f(){bgSample('bgp11');}},
  trikeR:{n:'前二輪のトライク',sm:'3×1・前2輪と後ろ1輪・モーター',f(){cySample('trikeR');}},
  microbus:{n:'マイクロバス',sm:'10×3・ブロックで組んだ車体と座席',f(){setSize('S',false);svReset();restore(JSON.parse(MICROBUS));rebuildOcc();}},
  // マイクロバスのアレンジ3台（作者の指示 2026-12-25）。形と組み方は js/bus-arr.js
  busc:{n:'隊商のマイクロバス',sm:'10×3・荷籠と板張りの乗合バス',f(){baSample('c');}},
  busg:{n:'護送のマイクロバス',sm:'10×3・角ばった鉄板と排土板のバス',f(){baSample('g');}},
  busx:{n:'遠征のマイクロバス',sm:'10×3・大きな送風機と水タンクの住めるバス',f(){baSample('x');}},
  // 敵の生き物を、自分の車両として使う（作者の指示 2026-12-23「自分の車庫の新規のところにも出るようにして」）。形は敵と同じ js/creature-data.js の CRD
  hamagani:{n:'機械のハマガニ',sm:'6×5・脚8本と丸太バサミ2本・敵の生き物と同じ形',f(){const o=JSON.parse(CRD.hamagani);delete o.CFG.freeEdit;setSize('S',false);svReset();restore(o);rebuildOcc();}},
  hauler:{n:'小型運搬車',sm:'8×4・色とりどりのコンテナ',f(){setSize('S',false);svReset();preset();CFG.trk='excavator';CFG.col='#a8883a';CFG.skirt='plate';
    wpApplyAll('p_wedge');svWall('r_colorful',{face:['side'],bands:[0],every:2});svWall('p_lights',{face:['front'],bands:[2]});svWall('x_cable',{face:['back'],bands:[0]});
    items=items.filter(i=>!['crates','container'].includes(i.t));rebuildOcc();svAdd('kcrane',[[0,1,0],[0,0,0]]);svAdd('container',[[2,2,0],[2,0,0]],1);svAdd('container2',[[4,2,0],[4,0,0]],1);svAdd('container',[[2,0,0],[4,0,0]],1);}},
  spider:{n:'多脚戦車',sm:'12×6・クモ型の脚6本',f(){setSize('M',false);svReset();preset();CFG.legs={on:true,t:'spider',sz:3,n:6,L:[2,2,2]};CFG.col='#5a5a44';
    wpApplyAll('p_wedge');svWall('era',{face:['front'],bands:[1]});svWall('p_beacon',{face:['side'],bands:[2],every:4});svWall('p_antenna',{face:['back'],bands:[2]});svWall('x_net',{face:['side'],bands:[0],every:3});}},
  fortress:{n:'重装甲の移動要塞',sm:'32×14・4階建て',f(){setSize('X',false);svReset();preset();CFG.trk='tank';CFG.col='#4f5238';CFG.skirt='panels';CFG.rows=4;CFG.wr=0.55;CFG.tw=1.4;
    wpApplyAll('p_heavy');svWall('l_cage',{face:['side'],every:9});svWall('p_beacon',{face:['front'],bands:[2],every:4});svWall('r_ammo',{face:['back'],bands:[0],every:2});svWall('x_flag',{face:['front'],bands:[2],lv:3});svEngines('x24',3);}},
  camper:{n:'段々のキャンピング車',sm:'16×8・暮らしの車',f(){setSize('L',false);svReset();preset();CFG.col='#8a6a4a';CFG.trk='std';CFG.wheel='tire';
    wpApplyAll('p_step');svWall('x_laundry',{face:['side'],bands:[2],every:4,lv:1});svWall('x_plant',{face:['side'],bands:[1],every:3,lv:[0,2]});svWall('x_flag',{face:['front'],bands:[2],lv:2});
    svWall('r_crates',{face:['back'],bands:[0]});svWall('x_sign',{face:['front'],bands:[0]});svWall('l_rope',{face:['side'],every:11});svEngines('v12',1);}},
};
function newSample(id){const S=SAMPLEV[id];if(!S)return;asBeforeSwitch();S.f();setCurSlot(null);curLv=0;changed(true);setMode(mode);buildPalette();closeGarage();toast(`見本の車両「${S.n}」を作りました。気に入ったら車庫で名前を付けて保存できます`);}
function preset(){presetInner();rebuildOcc();migrateDoors();presetExtras();rebuildOcc();}
// 窓・増加装甲・屋外の装備（イラストの要素）
function presetExtras(){const k=sizeKey;
  const A=(lv,i,j,ni,nj,st)=>{const key=ekey(i,j,ni,nj);const [a,b,d]=parseKey(key);if(!armWhy(lv,a,b,d,st))ARM[lv].set(key,{st});};
  const side=(lv,i0,i1,sts)=>{for(let i=i0;i<=i1;i++){A(lv,i,0,i,-1,sts[i%sts.length]);A(lv,i,W-1,i,W,sts[(i+2)%sts.length]);}};
  const rear=(lv,st)=>{for(let j=0;j<W;j++)A(lv,0,j,-1,j,st);};
  if(k==='S'){side(0,0,6,['plate','cases','plate','spare','block','plate','sensor']);rear(0,'spare');add('crates',1,0,0,0);add('rws',1,3,0,0);}
  else if(k==='M'){side(0,0,10,['plate','block','plate','cases','plate','spare','plate','block','cases','sensor','wedge']);side(1,0,5,['slope','plate','wedge','plate','slat','sensor']);rear(0,'spare');for(let i=6;i<=8;i++)A(1,i,0,i,-1,'plate');
    add('crates',9,0,0,1);add('crates',9,1,0,1);add('rws',11,2,0,1);add('mast',11,4,0,1);add('cannon',3,0,0,2);add('searchlight',5,5,0,2);}
  else if(k==='L'){side(0,0,14,['plate','block','wedge','cases','plate','spare','plate','block','cases','plate','sensor','wedge','plate','block','cases']);side(1,0,9,['slat','plate','wedge','cases','plate','sensor','slat','plate','block','wedge']);rear(0,'spare');
    add('rws',15,2,0,1);add('mast',15,4,0,1);add('kcrane',12,6,0,1);add('crates',13,0,0,1);add('cannon',3,3,0,3);}
  else{side(0,0,29,['plate','block','wedge','cases','plate','spare','block','plate','cases','sensor']);side(1,0,21,['slat','plate','wedge','cases','plate','block','sensor']);rear(0,'spare');
    add('cannon',28,2,0,1);add('rws',31,2,0,1);add('kcrane',23,7,0,1);add('mast',31,10,0,1);add('crates',25,10,0,1);add('crates',25,11,0,1);add('searchlight',31,4,0,1);add('cannon',4,6,0,3);}
}
function presetInner(){
  items=[];newLevels();const k=sizeKey;
  if(k==='S'){
    rect(0,2,0,7,3,1);frect(0,2,0,3,3,2);frect(0,6,0,7,3,1);rebuildOcc();
    add('bunk',2,0,0);add('bunk',3,0,0);add('kitchen',2,3,0);add('door',2,2);add('repair',4,0,2);add('sofa',4,3,0);add('lamp',6,3);
    add('bridge',6,0,1);add('gunner',5,1,1);add('lookout',7,3,0);
    add('generator',0,0,0);add('tank',0,3,0);add('container',0,1,1);
  }else if(k==='M'){
    rect(0,0,0,11,5,1);rect(1,0,0,5,5,1);frect(1,0,0,5,5,2);frect(0,3,0,5,3,3);frect(0,6,3,7,5,4);frect(0,10,0,11,5,1);rebuildOcc();
    add('bridge',10,1,1);add('gunner',10,0,1);add('lookout',11,5,0);add('lamp',11,0);add('repair',8,0,2);add('cargo',8,2,0);add('fridge',3,0,0);add('radio',9,5,2);add('sink',3,5,0);
    add('kitchen',4,0,0);add('table',4,2,0);add('chair',4,3,0);add('chair',5,3,0);add('chair',4,1,2);add('rug',6,3,0);add('sofa',6,5,0);add('lamp',8,5);add('plant',5,5);
    add('tank',0,5);add('shelf',1,5,2);add('generator',2,5,2);add('shelf',0,4,3);add('stairs',1,2,1);
    add('bunk',3,0,0,1);add('bunk',4,0,0,1);add('lamp',5,0,0,1);add('plant',5,1,0,1);add('door',5,3,0,1);add('hatch',0,0,0,1);add('sofa',1,5,0,1);add('lamp',3,5,0,1);add('locker',0,5,1,1);add('bookshelf',4,5,2,1);add('desk',1,0,0,1);
    add('container',7,0,0,1);add('container2',7,1,0,1);add('crane',9,3,0,1);add('bench',7,4,0,1);add('generator',10,5,0,1);
    add('container',2,3,0,2);
    EDG[0].set('3,0,0',{t:'wall'});EDG[0].set('3,1,0',{t:'wall'});EDG[0].set('3,3,0',{t:'wall'});EDG[0].set('3,5,0',{t:'wall'});EDG[0].set('3,4,0',{t:'door',st:'sliding'});
  }else if(k==='L'){
    rect(0,0,0,15,7,1);rect(1,0,0,9,7,1);rect(2,0,1,5,6,1);rect(2,6,1,7,6,2);frect(1,0,0,9,7,2);frect(0,4,0,8,3,3);frect(0,9,4,12,7,4);frect(0,13,0,15,7,1);frect(2,0,1,5,6,4);rebuildOcc();
    add('tank',0,7);add('tank',1,7);add('generator',2,7,2);add('generator',3,7,2);add('shelf',0,6,3);
    add('kitchen',5,0,0);add('kitchen',7,0,0);add('table',5,2,0);add('table',7,2,0);add('chair',5,3,0);add('chair',6,3,0);add('chair',7,3,0);add('chair',8,3,0);
    add('rug',9,4,0);add('sofa',9,7,0);add('sofa',11,7,0);add('plant',8,7);add('lamp',11,6);add('lamp',6,6);
    add('repair',10,0,2);add('repair',12,0,2);add('cargo',12,4,0);add('gunner',14,0,1);add('gunner',14,7,1);add('bridge',14,2,1);add('lookout',15,6,0);add('lamp',15,0);add('fridge',4,0,0);add('radio',13,7,2);add('armory',12,6,2);
    add('stairs',1,3,1);add('elevator',4,5);
    add('bed',0,0,0,1);add('bed',1,0,0,1);add('bunk',2,0,0,1);add('bunk',3,0,0,1);add('lamp',4,0,0,1);add('shower',0,7,0,1);add('sink',1,7,0,1);add('rack',5,7,0,1);add('desk',6,0,0,1);add('door',9,3,0,1);add('stairs',6,6,1,1);add('plant',9,0,0,1);
    add('container',11,0,0,1);add('container2',11,1,0,1);add('crane',12,3,0,1);add('generator',10,0,0,1);add('bench',10,6,0,1);
    add('plant',0,1,0,2);add('sofa',1,6,0,2);add('lamp',0,6,0,2);add('door',5,3,0,2);add('hatch',0,3,0,2);add('bench',6,1,1,2);
    add('container',1,2,0,3);
  }else{
    rect(0,0,0,31,13,1);rect(1,0,0,21,13,1);rect(2,0,2,13,11,1);rect(2,0,0,13,1,2);rect(2,0,12,13,13,2);rect(3,2,4,9,9,1);frect(1,0,0,21,13,2);frect(0,15,0,20,5,3);frect(0,24,0,31,13,1);frect(2,0,2,13,11,4);frect(3,2,4,9,9,2);rebuildOcc();
    add('bridge',30,5,1);add('gunner',30,0,1);add('gunner',30,13,1);add('lookout',31,12,0);add('lamp',31,0);add('engine',6,9,0);add('medbay',22,0,0);add('armory',28,10,2);add('radio',29,4,1);add('fridge',15,0,0);
    add('repair',26,0,2);add('repair',28,0,2);add('cargo',26,4,0);add('cargo',26,8,0);add('cargo',28,4,0);
    add('kitchen',16,0,0);add('kitchen',18,0,0);add('table',16,3,0);add('table',18,3,0);add('chair',16,4,0);add('chair',17,4,0);add('chair',18,4,0);add('chair',19,4,0);
    add('rug',20,8,0);add('sofa',20,13,0);add('sofa',22,13,0);add('lamp',24,13);add('plant',19,13);
    add('tank',0,13);add('tank',1,13);add('generator',2,13,2);add('generator',3,13,2);add('generator',4,13,2);add('shelf',0,12,3);add('shelf',5,13,2);
    add('stairs',1,6,1);add('elevator',12,7);
    for(let i=2;i<10;i++)add('bunk',i,0,0,1);add('lamp',10,0,0,1);add('door',21,6,0,1);add('stairs',6,6,1,1);add('sofa',2,13,0,1);add('plant',4,13,0,1);
    add('container',23,0,0,1);add('container2',23,1,0,1);add('container2',25,1,0,1);add('crane',26,6,0,1);add('bench',23,11,0,1);add('container',28,12,1,1);
    add('sofa',3,11,0,2);add('plant',2,2,0,2);add('rack',6,11,0,2);add('bookshelf',2,10,1,2);add('desk',8,2,0,2);add('shower',12,2,0,2);add('sink',12,3,1,2);add('lamp',2,11,0,2);add('door',13,6,0,2);add('door',5,2,0,2);add('door',5,11,0,2);add('stairs',10,6,1,2);add('bench',6,0,0,2);add('bench',8,13,0,2);
    add('chair',4,5,0,3);add('plant',8,4,0,3);add('lamp',3,9,0,3);add('hatch',2,4,0,3);
    add('container',4,5,0,4);
  }
}

/* ================= 車庫：複数の車両を保存・読み込み（作者が選択 2026-12-18：絵のカード・保存したときに自動で撮る・タブ4つ・端末のブラウザの大きい保存場所） ================= */
const GKEY='crawlerGarage';let curSlot=null;
// 車庫は IndexedDB crawlerVault の garage に置き、画面ではこの写しを使う（今までの localStorage の車庫は開いたときに移す）
// 車庫は旅用と自由に車両を作る画面用に分ける（作者が1Cを選択 2026-12-18）。記録の mode で見分け、画面にはその画面の車両だけを出す
const GMODE=BUILDMODE?'build':'trip',GKEYM=BUILDMODE?'crawlerGarageBuild':GKEY;
const GAR={list:[],ready:false,fallback:false};
function garageList(){return GAR.list.map(v=>Object.assign({},v));}
function garageSave(list){const old=new Map(GAR.list.map(v=>[v.id,v]));GAR.list=list.map(v=>Object.assign({},v,{mode:GMODE}));
  if(GAR.fallback){try{localStorage.setItem(GKEYM,JSON.stringify(GAR.list));return true}catch(e){toast('保存できませんでした（端末の保存容量がいっぱいです。古い車両を削除してください）');return false}}
  const put=GAR.list.filter(v=>{const o=old.get(v.id);return !o||o.t!==v.t||o.name!==v.name||o.data!==v.data||o.img!==v.img;});
  const del=[...old.keys()].filter(id=>!GAR.list.some(v=>v.id===id));if(!put.length&&!del.length)return true;
  gDB().then(d=>new Promise((res,rej)=>{const tx=d.transaction('garage','readwrite'),st=tx.objectStore('garage');put.forEach(v=>st.put(v));del.forEach(id=>st.delete(id));tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);}))
    .catch(()=>saveWarn('車庫に保存できませんでした（端末の保存場所が使えないか、いっぱいです。車庫の古い車両を削除してください）'));
  return true;}
async function garageLoad(){
  try{const d=await gDB();let a=await asReq(d.transaction('garage','readonly').objectStore('garage').getAll());
    // 小さい保存場所（localStorage）に残っている車両を移す。分ける前の車庫と、大きい保存場所が開けなかった間に保存した分（端末が重いと起きる。移さないと車庫から消えて見える）
    for(const K of[GKEY,'crawlerGarageBuild']){let old=null;try{old=JSON.parse(localStorage.getItem(K)||'null');}catch(e){}
      if(Array.isArray(old)&&old.length){const have=new Set(a.map(v=>v.id));const add=old.filter(v=>v&&v.id&&v.data&&!have.has(v.id));if(K!==GKEY)add.forEach(v=>v.mode='build');
        if(add.length){await new Promise((res,rej)=>{const tx=d.transaction('garage','readwrite');add.forEach(v=>tx.objectStore('garage').put(v));tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});a=a.concat(add);}
        try{localStorage.removeItem(K);}catch(e){}if(add.length)toast(`車庫の車両${add.length}台を、端末の大きい保存場所に移しました`);}}
    // 分ける前の車両（mode なし）は、旅の車庫に残し、同じ物を自由に作る画面の車庫にも写す（番号の後ろに _b。何度行っても同じ結果）
    const un=a.filter(v=>!v.mode);
    if(un.length){const cp=un.map(v=>Object.assign({},v,{id:v.id+'_b',mode:'build'}));un.forEach(v=>v.mode='trip');
      await new Promise((res,rej)=>{const tx=d.transaction('garage','readwrite');un.concat(cp).forEach(v=>tx.objectStore('garage').put(v));tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});
      a=a.filter(v=>v.mode).concat(cp.filter(c=>!a.some(v=>v.id===c.id)));a=a.filter((v,i)=>a.findIndex(w=>w.id===v.id)===i);
      toast(`車庫を旅用と自由に車両を作る画面用に分けました（今までの${un.length}台は両方の車庫に入っています）`);}
    GAR.list=a.filter(v=>v.mode===GMODE);GAR.fallback=false;
    if(curSlot&&!GAR.list.some(v=>v.id===curSlot)&&GAR.list.some(v=>v.id===curSlot+'_b'))setCurSlot(curSlot+'_b');}
  catch(e){try{GAR.list=JSON.parse(localStorage.getItem(GKEYM)||'[]');}catch(_){GAR.list=[];}
    if(!GAR.fallback)saveWarn('端末の大きい保存場所が使えないので、車庫は今までの保存場所（小さい）を使います');GAR.fallback=true;}
  GAR.ready=true;vnUpdate();if(document.getElementById('garage').style.display==='flex')renderGarage();}
try{curSlot=localStorage.getItem('crawlerCurSlot')}catch(e){}
function setCurSlot(id){curSlot=id;try{id?localStorage.setItem('crawlerCurSlot',id):localStorage.removeItem('crawlerCurSlot')}catch(e){}vnUpdate();}
// 今の車両名を制作画面の上に出す（作者の希望 2026-12-18）。押すと車庫を開く。運転中は出さない
function vnUpdate(){const el=document.getElementById('vehName');if(!el)return;let dr=false;try{dr=DRIVE.on;}catch(e){}if(dr){el.style.display='none';return;}
  const v=curSlot&&garageList().find(x=>x.id===curSlot);el.style.display='block';
  el.innerHTML=v?`${v.name.replace(/</g,'&lt;')}`:'名前のない車両 <small>（車庫に未保存）</small>';}
function vehSummary(o){let lv=0;try{(o.LV||[]).forEach((a,k)=>{if(a.some(v=>v===1||v===2))lv=k+1;});}catch(e){}return`${o.L||'?'}×${o.W||'?'}マス・${Math.max(1,lv)}階・家具${(o.items||[]).length}`;}
const fmtT=t=>{const d=new Date(t);return`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
// 車両の絵：決まった斜め前の角度から、地面なしで車両だけを撮る（画面のカメラは動かさない。撮ったあとすぐ元に戻す）
let THUMBING=false;
function vehThumb(){if(!gl||typeof glFrame!=='function')return null;
  const sv={cam:Object.assign({},cam),mode,editMode,curLv,BK:BKALPHA,dr:DRIVE.on,N:NIGHT,sel:[...selSet],pn:PERF.on};let url=null;
  try{THUMBING=true;mode='out';editMode='view';BKALPHA=1;DRIVE.on=false;NIGHT=0;selSet.clear();PERF.on=false;
    let top=0;LV.forEach((a,k)=>{if(a.some(v=>v===1||v===2))top=k;});const H=lvY(top+1);
    Object.assign(cam,{yaw:FRONT*0.95,pitch:0.42,dist:Math.max(L,W*1.6,H*2.2)*1.35+8,tx:0,ty:H*0.45,tz:0});setupCam();
    glFrame(skyAt(13));
    const w=glc.width,h=glc.height,k=Math.min(1,700/Math.max(w,h)),sw=Math.max(1,Math.round(w*k)),sh=Math.max(1,Math.round(h*k));
    const t=document.createElement('canvas');t.width=sw;t.height=sh;const tg=t.getContext('2d');tg.drawImage(glc,0,0,sw,sh);
    const d=tg.getImageData(0,0,sw,sh).data;let x0=sw,y0=sh,x1=-1,y1=-1;
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(d[(y*sw+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    if(x1>=0){const OW=320,OH=200,bw=x1-x0+1,bh=y1-y0+1,s2=Math.min((OW-16)/bw,(OH-14)/bh);
      const o=document.createElement('canvas');o.width=OW;o.height=OH;const g=o.getContext('2d');
      const gr=g.createLinearGradient(0,0,0,OH);gr.addColorStop(0,'#6f7f8c');gr.addColorStop(0.62,'#c9b08a');gr.addColorStop(1,'#8a6e4c');g.fillStyle=gr;g.fillRect(0,0,OW,OH);
      g.imageSmoothingQuality='high';g.drawImage(t,x0,y0,bw,bh,(OW-bw*s2)/2,(OH-bh*s2)/2+3,bw*s2,bh*s2);url=o.toDataURL('image/jpeg',0.82);}
  }catch(e){url=null;}
  finally{THUMBING=false;Object.assign(cam,sv.cam);mode=sv.mode;editMode=sv.editMode;curLv=sv.curLv;BKALPHA=sv.BK;DRIVE.on=sv.dr;NIGHT=sv.N;sv.sel.forEach(x=>selSet.add(x));PERF.on=sv.pn;try{frame(0);}catch(e){try{setupCam();}catch(_){}}}
  return url;}
function saveAsNew(name){const list=garageList();const id='v'+Date.now();name=(name||'').trim()||('車両'+(list.length+1));list.push({id,name,t:Date.now(),data:snapshot(),img:vehThumb()});if(garageSave(list)){setCurSlot(id);renderGarage();toast(`「${name}」として車庫に保存しました`);}}
function overwrite(id){const list=garageList();const v=list.find(x=>x.id===id);if(!v)return;v.data=snapshot();v.img=vehThumb()||v.img;v.t=Date.now();if(garageSave(list)){setCurSlot(id);renderGarage();toast(`「${v.name}」に上書き保存しました`);}}
function quickSave(){const list=garageList();if(curSlot&&list.some(x=>x.id===curSlot))overwrite(curSlot);else{openGarage('car');toast('名前を付けて保存してください');}}
function loadSlot(id){const v=garageList().find(x=>x.id===id);if(!v)return;try{const o=JSON.parse(v.data);asBeforeSwitch();vehUiReset();restore(o);items=items.filter(it=>ITEMS[it.t]);selSet.clear();pending=null;setCurSlot(id);
    curLv=0;changed(true);setMode(mode);buildPalette();closeGarage();toast(`「${v.name}」を読み込みました${v.bp?`（📐 設計図。組み立て 約${v.bp.cost.toLocaleString()}Cr。出発するときに、今までの車両を下取りに出して払います）`:'（「戻す」で前の車両に戻せます）'}`);}catch(e){toast('読み込めませんでした');}}
let gTab='car';
function gSetTab(t){gTab=t;document.querySelectorAll('#gTabs [data-gt]').forEach(b=>b.classList.toggle('on',b.dataset.gt===t));document.querySelectorAll('#garage [data-gp]').forEach(p=>p.style.display=p.dataset.gp===t?'':'none');
  if(t==='keep')asRenderKeeps();if(t==='file')gStoreInfo();if(t==='share')shRender();}
document.querySelectorAll('#gTabs [data-gt]').forEach(b=>b.onclick=()=>gSetTab(b.dataset.gt));
function gStoreInfo(){const el=document.getElementById('gStore');if(!el)return;const n=GAR.list.length,kb=Math.round(GAR.list.reduce((a,v)=>a+(v.data||'').length+(v.img||'').length,0)/1024);
  const tx=el.textContent=`車庫：${n}台・約${kb>=1024?(kb/1024).toFixed(1)+'MB':kb+'KB'}（${GAR.fallback?'今までの小さい保存場所':'端末のブラウザの大きい保存場所'}）`;
  if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(e=>{if(e&&e.quota)el.textContent=tx+`。この端末で使える量の目安：${(e.usage/1048576).toFixed(1)}MB／${Math.round(e.quota/1048576)}MB`;}).catch(()=>{});}
function openGarage(t){document.getElementById('garage').style.display='flex';document.querySelector('#garage .ghd h2').textContent=BUILDMODE?'車庫（自由に作る）':'車庫（旅）';gSetTab(typeof t==='string'?t:gTab);renderGarage();garageLoad();}
function closeGarage(){document.getElementById('garage').style.display='none';}
const escH=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function gImgCSS(img){return img?` style="background-image:url('${img}')"`:'';}
function renderGarage(){vnUpdate();const list=garageList().sort((a,b)=>b.t-a.t);const el=document.getElementById('gList');
  const cur=list.find(x=>x.id===curSlot);document.getElementById('gCur').textContent=cur?`いま編集中：「${cur.name}」（車庫の車両は「上書き」かCtrl＋Sで更新。変えた途中は自動保存の控えに残ります）`:'いま編集中：（まだ車庫に保存していない車両。変えた途中は自動保存の控えに残ります）';
  el.innerHTML=!GAR.ready?'<div style="color:var(--dim);padding:10px">読み込み中…</div>':list.length?list.map(v=>{let s='';try{s=vehSummary(JSON.parse(v.data))}catch(e){}const kb=Math.round(v.data.length/1024);
    return`<div class="gc${v.id===curSlot?' cur':''}"><div class="gi"${gImgCSS(v.img)}>${v.img?'':'絵なし<br>（上書きすると付きます）'}</div>
      <div class="gt" data-gnm="${v.id}">${escH(v.name)}${v.id===curSlot?'<span class="gtag">編集中</span>':''}${v.bp?'<span class="gtag bp">📐 設計図</span>':''}</div><small>${s}<br>${fmtT(v.t)} 保存・${kb}KB${v.bp?`<br>組み立て 約${v.bp.cost.toLocaleString()}Cr`:''}</small>
      <div class="gcb"><button data-gl="${v.id}" class="on">読み込む</button><button data-go="${v.id}">上書き</button><button data-gd="${v.id}" class="alert">削除</button><button data-gr="${v.id}">名前</button><button data-gx="${v.id}">複製</button><button data-ge="${v.id}">書き出す</button></div></div>`;}).join(''):'<div style="color:var(--dim);padding:10px">まだ保存した車両はありません。上の欄に名前を入れて「今の車両を保存」を押してください。</div>';
  el.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>loadSlot(b.dataset.gl));
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const v=garageList().find(x=>x.id===b.dataset.go);if(v&&confirmBtn(b,'もう一度'))overwrite(v.id);});
  // 名前：カードの名前の所が入力欄になる
  el.querySelectorAll('[data-gr]').forEach(b=>b.onclick=()=>{const id=b.dataset.gr,nm=el.querySelector(`[data-gnm="${id}"]`),v=garageList().find(x=>x.id===id);if(!nm||!v)return;
    nm.innerHTML=`<span style="display:flex;gap:4px"><input value="${escH(v.name)}" style="flex:1;min-width:0;padding:4px 6px;border-radius:6px;border:1px solid var(--bd);background:#151310;color:#eee"><button class="on" style="padding:4px 8px">決める</button></span>`;
    const inp=nm.querySelector('input'),ok=()=>{const n=inp.value.trim();if(!n){toast('名前を入れてください');return;}const list=garageList();const w=list.find(x=>x.id===id);if(!w)return;w.name=n;garageSave(list);renderGarage();toast(`名前を「${n}」にしました`);};
    nm.querySelector('button').onclick=ok;inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok();};inp.focus();inp.select();});
  // 書き出す：カードの名前の所に受け渡しのフォルダを選ぶ欄が出る
  el.querySelectorAll('[data-ge]').forEach(b=>b.onclick=async()=>{const id=b.dataset.ge,nm=el.querySelector(`[data-gnm="${id}"]`);if(!nm)return;let fs;try{fs=await shFolders();}catch(e){toast('この端末では受け渡しのフォルダが使えません');return;}
    nm.innerHTML=`<span class="gpick" style="flex-wrap:wrap"><select style="min-width:90px">${fs.map(f=>`<option value="${f.id}"${f.id===SH.cur?' selected':''}>📁 ${escH(f.name)}</option>`).join('')}</select><button class="on">入れる</button><button data-gf>ファイルに保存</button></span>`;
    nm.querySelector('button').onclick=()=>{const v=garageList().find(x=>x.id===id);if(v)shPutVeh(nm.querySelector('select').value,v.name,v.data,v.img,v.bp).then(()=>renderGarage());};
    nm.querySelector('[data-gf]').onclick=()=>{const v=garageList().find(x=>x.id===id);if(v)gSaveFile(`荒野キャンパー_${v.name}.json`,{kind:'crawlerGarage',v:1,from:GMODE,list:[v]}).then(r=>{renderGarage();if(r)toast(`「${v.name}」を${GSV[r]}`);});};});
  el.querySelectorAll('[data-gx]').forEach(b=>b.onclick=()=>{const list=garageList();const v=list.find(x=>x.id===b.dataset.gx);if(!v)return;list.push({id:'v'+Date.now(),name:v.name+'のコピー',t:Date.now(),data:v.data,img:v.img,bp:v.bp});garageSave(list);renderGarage();});
  el.querySelectorAll('[data-gd]').forEach(b=>b.onclick=()=>{if(!confirmBtn(b,'もう一度'))return;const list=garageList().filter(x=>x.id!==b.dataset.gd);garageSave(list);if(curSlot===b.dataset.gd)setCurSlot(null);renderGarage();toast('車庫から削除しました');});
  if(gTab==='keep')asRenderKeeps();if(gTab==='file')gStoreInfo();if(gTab==='share')shRender();}
// ボタンを2回押して確定（1回目は文字が変わる）
function confirmBtn(b,msg){if(b.dataset.armed){return true;}b.dataset.armed='1';const t=b.textContent;b.textContent=msg;setTimeout(()=>{if(b.isConnected){b.textContent=t;delete b.dataset.armed;}},2500);return false;}
document.getElementById('gSave').onclick=()=>{const i=document.getElementById('gName');saveAsNew(i.value);i.value='';};
document.getElementById('gClose').onclick=closeGarage;
document.getElementById('bGarage').onclick=()=>openGarage();
document.getElementById('vehName').onclick=()=>openGarage('car');vnUpdate();
document.getElementById('gSamples').innerHTML=Object.entries(SAMPLEV).map(([k,v])=>`<button data-gsam="${k}" style="text-align:left;line-height:1.3">${v.n}<br><small style="opacity:.75">${v.sm}</small></button>`).join('');
document.querySelectorAll('[data-gsam]').forEach(b=>b.onclick=()=>{if(!confirmBtn(b,'もう一度押す（今の車両は控えに残ります）'))return;newSample(b.dataset.gsam);});
{const r=document.getElementById('gBlankRow');if(r&&!BUILDMODE)r.style.display='none';}
document.querySelectorAll('[data-gblank]').forEach(b=>b.onclick=()=>{if(!confirmBtn(b,'もう一度押す（今の車両は控えに残ります）'))return;asBeforeSwitch();{const m=/^(\d+)x(\d+)$/.exec(b.dataset.gblank);if(m)SIZES.C={name:'自由',L:+m[1],W:+m[2],base:Math.round(m[1]*m[2]*0.17)};setSize(m?'C':b.dataset.gblank,false);}svReset();items=[];newLevels();CFG.engines=[];CFG.cabf=null;CFG.nose='slope';CFG.rear='flat';CFG.railOn=false;CFG.marker=false;CFG.acc={ant:false,boxes:false,grille:false,lights:false,pipes:false};
  rebuildOcc();setCurSlot(null);curLv=0;changed(true);setMode(mode);buildPalette();closeGarage();toast(`白紙の車台（${L}×${W}）にしました。外観の「部屋」で部屋を作り、「形」で車台の形を変えられます`);});
document.querySelectorAll('[data-gnew]').forEach(b=>b.onclick=()=>{if(!confirmBtn(b,'もう一度押す（今の車両は控えに残ります）'))return;asBeforeSwitch();setSize(b.dataset.gnew,false);svReset();preset();setCurSlot(null);curLv=0;changed(true);setMode(mode);buildPalette();closeGarage();toast(`新しい車両（${SIZES[b.dataset.gnew].name}の見本）を作りました`);});
/* ---- ファイルの書き出し（作者の指示 2026-12-26「Androidでも書き出すと車両が保存されるように」）----
   Android では、押しただけの書き出しは保存されたか分からず、アプリの中の画面では何も起きない。そこで保存のしかたを選ぶ小窓を出し、
   保存先を選ぶ方法では書いた物を読み返して確かめる。ほかの端末は今までどおり、押すとすぐ保存。返り値は 'dl'（始めた）・'ok'（確かめた）・'share'・'copy'・null（やめた） */
// Android のタブレットは「PC版サイト」が初めから入っていて Linux と名乗るので、指の画面の Linux も含める
const GANDR=/Android/i.test(navigator.userAgent)||(/Linux/i.test(navigator.userAgent)&&navigator.maxTouchPoints>0),GWV=/; wv\)/.test(navigator.userAgent);
// Android のファイル選びは .json を選べなくすることがあるので、種類で絞らない（中身は読むときに確かめる）
if(GANDR)for(const i of['gFile','shFile'])document.getElementById(i).removeAttribute('accept');
function gDl(name,txt){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),600000);}
function gSaveFile(name,o){name=name.replace(/[\\/:*?"<>|]/g,'_');const txt=JSON.stringify(o);if(!GANDR){gDl(name,txt);return Promise.resolve('dl');}
  try{if(navigator.storage&&navigator.storage.persist&&window.chrome)navigator.storage.persist().catch(()=>{});}catch(e){}
  return gSaveAsk(name,txt,o);}
function gSaveAsk(name,txt,o){return new Promise(res=>{document.getElementById('gOut')?.remove();const w=document.createElement('div');w.id='gOut';w.className='modal';w.style.cssText='display:flex;z-index:960';
  const veh=/^crawler(All|Garage|Share)$/.test(o.kind),pick=!GWV&&!!window.showSaveFilePicker,sf=()=>new File([txt],name.replace(/\.json$/,'.txt'),{type:'text/plain'});let sh=false;try{sh=!!(navigator.canShare&&navigator.canShare({files:[sf()]}));}catch(e){}
  const L_=[pick&&['pick','保存する場所を選ぶ'],!GWV&&['dl','ダウンロードに保存'],sh&&['share','ほかのアプリへ送る'],veh&&['copy','文字にしてコピー']].filter(Boolean);
  w.innerHTML=`<div class="box" role="dialog" aria-label="書き出す"><h2>書き出す</h2><p style="margin:0 0 10px;font-size:13px;overflow-wrap:anywhere;color:var(--dim)">${escH(name)}</p>${GWV?'<p style="margin:0 0 10px">この画面からはファイルを保存できません。文字にしてコピーし、Chrome で開いたこのゲームの「文字から読み込む」に貼り付けてください。</p>':''}<div style="display:grid;gap:8px">${L_.map(([k,t],i)=>`<button data-o="${k}"${i?'':' class="on"'} style="min-height:44px;font-size:15px">${t}</button>`).join('')}</div><p data-r role="status" style="margin:10px 0;min-height:3em;line-height:1.6"></p><button data-o="x" style="min-height:44px;width:100%;font-size:15px">閉じる</button></div>`;
  document.body.appendChild(w);let done=null;const say=t=>w.querySelector('[data-r]').textContent=t;
  const act={x(){w.remove();res(done);},
    async pick(){let h;try{h=await window.showSaveFilePicker({suggestedName:name,types:[{description:'車両のデータ',accept:{'application/json':['.json']}}]});const q=await h.createWritable();await q.write(txt);await q.close();const t=await(await h.getFile()).text();if(t!==txt)throw new Error('mismatch');done='ok';say('保存しました。書いた中身も読み返して確かめました。');}
      catch(e){say(e&&e.name==='AbortError'?'保存していません。うまく選べないときは「ダウンロードに保存」を押してください。':'ここには保存できませんでした。「ダウンロードに保存」を押してください。');}},
    dl(){gDl(name,txt);done=done||'dl';say('ダウンロードを始めました。「ファイル」アプリの「ダウンロード」に入ります。入っていないときは、ほかの方法を使ってください。');},
    async share(){try{await navigator.share({files:[sf()],title:name});done=done||'share';say('送り先のアプリへ渡しました。このファイルも、そのまま読み込めます。');}catch(e){say(e&&e.name==='AbortError'?'送っていません。':'この端末では送れませんでした。ほかの方法を使ってください。');}},
    async copy(){say('文字にしています…');let t;try{t=await gPack(o);}catch(e){say('文字にできませんでした。ほかの方法を使ってください。');return;}
      if(t.length>400000){say('車両が多くて、コピーするには長すぎます。車庫のカードの「書き出す」で1台ずつ書き出してください。');return;}
      if(await gClip(t)){done=done||'copy';say('コピーしました。メモなどに貼り付けて残せます。読み込むときは「文字から読み込む」に貼り付けます。');}else say('コピーできませんでした。ほかの方法を使ってください。');}};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(b)act[b.dataset.o]();});});}
async function gClip(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy');}catch(x){}a.remove();return ok;}}
// 文字での受け渡し：絵を抜いて縮めた物。頭に印を付ける
const GPK='CRAWLER1:';
async function gPack(o){const j=JSON.stringify(o,(k,v)=>k==='img'?undefined:v);if(!window.CompressionStream)return j;
  const u=new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let b='';for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode(...u.subarray(i,i+8192));return GPK+btoa(b);}
async function gUnpack(t){t=t.trim();if(!t.startsWith(GPK))return t;const b=atob(t.slice(GPK.length).replace(/\s+/g,'')),u=Uint8Array.from(b,c=>c.charCodeAt(0));return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();}
const GSV={ok:'ファイルに保存しました',dl:'ファイルに書き出しました',share:'ほかのアプリへ送りました',copy:'文字にしてコピーしました'};
document.getElementById('gExport').onclick=async()=>{const r=await gSaveFile(BUILDMODE?'移動要塞_車庫_自由に作る.json':'移動要塞_車庫_旅.json',{kind:'crawlerGarage',v:1,from:GMODE,list:garageList()});gRes(r?`<b>この車庫の${garageList().length}台を${GSV[r]}。</b>`:'書き出していません。');};
/* ---- 全ての車両を書き出す・追加で読み込む（作者の指示 2026-12-20）----
   書き出すのは、旅の車庫・自由に作る画面の車庫・受け渡しの全部のフォルダと、車庫に入れていない「今の車両」（旅・自由に作る画面・控えの旅）。
   読み込みは足すだけ。今ある記録は書き換えない（新しい番号を付け、入れ物へは put ではなく add で入れる）。 */
const GPL={trip:'車庫（旅）',build:'車庫（自由に作る）'};
// localStorage を名前でじかに読む（自由に作る画面では getItem の名前が読み替わるので、旅の分はこうしないと読めない）
function gRaw(k){try{const v=localStorage[k];return typeof v==='string'?v:null;}catch(e){return null;}}
async function gAllGarages(){if(GAR.fallback){const r=k=>{try{const a=JSON.parse(gRaw(k)||'[]');return Array.isArray(a)?a:[];}catch(e){return[];}};return{trip:r(GKEY),build:r('crawlerGarageBuild')};}
  const a=await asReq((await gDB()).transaction('garage','readonly').objectStore('garage').getAll());return{trip:a.filter(v=>v.mode!=='build'),build:a.filter(v=>v.mode==='build')};}
async function gAllData(){asFlush();if(!driving)save();await garageLoad();const g=await gAllGarages(),pick=v=>({name:v.name,t:v.t,data:v.data,img:v.img,bp:v.bp,from:v.from});
  const o={kind:'crawlerAll',v:1,t:Date.now(),garages:{trip:g.trip.filter(v=>v.data).map(pick),build:g.build.filter(v=>v.data).map(pick)},folders:[]};
  let old=null;try{old=JSON.parse(gRaw('crawlerOldTrip')||'null');}catch(e){}const od=(old&&old.d)||{};
  for(const [m,data,slot,w] of [['trip',gRaw('crawlerFortress_v2'),gRaw('crawlerCurSlot'),'編集中'],['build',gRaw('crawlerBuild_crawlerFortress_v2'),gRaw('crawlerBuild_crawlerCurSlot'),'編集中'],['trip',od.crawlerFortress_v2,od.crawlerCurSlot,'控えの旅']]){
    if(!data||!gVehOK(data)||o.garages[m].some(v=>v.data===data))continue;const v=g[m].find(x=>x.id===slot);
    o.garages[m].push({name:(v?v.name:'名前のない車両')+`（${w}）`,t:Date.now(),data,img:m===GMODE&&w==='編集中'?vehThumb()||undefined:undefined});}
  let a=[];try{a=await shAll();}catch(e){o.noShare=1;}
  o.folders=a.filter(x=>x.kind==='f').sort((p,q)=>p.t-q.t).map(f=>({name:f.name,t:f.t,list:a.filter(x=>x.kind==='v'&&x.folder===f.id&&x.data).map(pick)}));return o;}
function gVehOK(d){try{const o=JSON.parse(d);return!!(o&&(o.L||SIZES[o.sizeKey])&&Array.isArray(o.items)&&Array.isArray(o.LV));}catch(e){return false;}}
function gRes(h){document.getElementById('gResult').innerHTML=h;}
document.getElementById('gExportAll').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{const o=await gAllData(),nt=o.garages.trip.length,nb=o.garages.build.length,ns=o.folders.reduce((a,f)=>a+f.list.length,0),n=nt+nb+ns;
    if(!n){gRes('書き出す車両がありません。');return;}
    const d=new Date(),z=x=>String(x).padStart(2,'0');gSaveFile(`荒野キャンパー_全ての車両_${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.json`,o).then(r=>{if(!r){gRes('書き出していません。');return;}
    gRes(`<b>${n}台を1つにまとめて${GSV[r]}。</b><br>車庫（旅）${nt}台・車庫（自由に作る）${nb}台・受け渡しのフォルダ${ns}台${o.noShare?'<br>受け渡しのフォルダは、この端末では開けなかったので入っていません。':''}`);});}
  catch(err){gRes('書き出せませんでした。端末の保存場所を開けません。ページを読み込み直して、もう一度押してください。');}finally{b.disabled=false;}};
const gImgOK=x=>typeof x==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(x)?x:undefined;
// ファイルの中身を「どこへ・どの車両」の一覧にする。at は 'trip'・'build'・{folder:名前}
function gParse(txt,fname){const o=JSON.parse(txt),L_=[];
  const put=(at,v,from)=>{if(!v||!v.data){L_.push(null);return;}const data=typeof v.data==='string'?v.data:JSON.stringify(v.data);if(!gVehOK(data)){L_.push(null);return;}
    const c=v.bp&&+v.bp.cost,bp=isFinite(c)&&v.bp?{cost:c,t:+v.bp.t||Date.now()}:undefined;
    L_.push({at,name:String(v.name||'読み込んだ車両').slice(0,80),t:+v.t||Date.now(),data,img:gImgOK(v.img),from:from==='build'||from==='trip'?from:undefined,bp});};
  if(o&&o.kind==='crawlerAll'){const g=o.garages||{};for(const m of['trip','build'])for(const v of Array.isArray(g[m])?g[m]:[])put(m,v);
    const F=Array.isArray(o.folders)?o.folders:[];for(const f of F)for(const v of Array.isArray(f.list)?f.list:[])put({folder:String(f.name||'受け渡し')},v,v&&v.from);}
  else if(o&&(o.kind==='crawlerGarage'||o.kind==='crawlerShare')&&Array.isArray(o.list)){for(const v of o.list){const fr=(v&&v.from)||o.from;put(GMODE,v,fr);const r=L_[L_.length-1];if(r)r.bp=bpMark(fr,r.data,r.bp);}}
  else if(o&&o.LV&&o.items)put(GMODE,{name:fname.replace(/\.(json|txt)$/i,''),data:txt});
  else return null;return L_;}
// 追加で読み込む。same＝今ある車両とまったく同じ物（名前も中身も同じ）も入れる
async function gAddAll(L_,same){const bad=L_.filter(r=>!r).length,g=await gAllGarages(),R=[],cnt={trip:0,build:0,share:0};let dup=0,a=[];
  const shr=L_.some(r=>r&&r.at.folder);if(shr)a=await shAll();
  const fs=a.filter(x=>x.kind==='f'),newF=[],have=at=>at.folder?a.filter(x=>x.kind==='v'&&fs.some(f=>f.id===x.folder&&f.name===at.folder)):g[at];
  const names=new Map(),G_=[],S_=[];let i=0;
  for(const r of L_){if(!r)continue;const key=r.at.folder?'f:'+r.at.folder:r.at,ex=have(r.at);if(!names.has(key))names.set(key,new Set(ex.map(v=>v.name)));const ns=names.get(key);
    if(!same&&ex.some(v=>v.data===r.data&&v.name===r.name)){dup++;R.push(r);continue;}
    let n=r.name;for(let k=2;ns.has(n);k++)n=`${r.name}（${k}）`;ns.add(n);const u=(i++)+'_'+Math.random().toString(36).slice(2,8);
    if(r.at.folder){let f=fs.find(x=>x.name===r.at.folder);if(!f){f={id:shId('f')+u,kind:'f',name:r.at.folder,t:Date.now()+newF.length};fs.push(f);newF.push(f);}
      S_.push({id:shId('s')+u,kind:'v',folder:f.id,name:n,t:r.t,data:r.data,img:r.img,from:r.from,bp:r.bp});cnt.share++;}
    else{G_.push({id:'v'+Date.now()+'_'+u,mode:r.at,name:n,t:r.t,data:r.data,img:r.img,bp:r.at==='trip'?r.bp:undefined});cnt[r.at]++;}}
  if(G_.length){if(GAR.fallback){for(const m of['trip','build']){const q=G_.filter(v=>v.mode===m);if(q.length)localStorage.setItem(m==='trip'?GKEY:'crawlerGarageBuild',JSON.stringify(g[m].concat(q)));}}
    else await gAddTx(await gDB(),'garage',G_);}
  if(S_.length)try{await gAddTx(await shDB(),'share',newF.concat(S_));}catch(e){cnt.shareErr=cnt.share;cnt.share=0;}
  await garageLoad();return{cnt,dup,bad,rest:R};}
// 足すだけの書き込み（同じ番号があれば全部取り消しになり、今ある物は変わらない）
function gAddTx(d,st,list){return new Promise((res,rej)=>{const tx=d.transaction(st,'readwrite');for(const v of list)tx.objectStore(st).add(v);tx.oncomplete=res;tx.onerror=tx.onabort=()=>rej(tx.error);});}
async function gTake(L_,same){try{const {cnt,dup,bad,rest}=await gAddAll(L_,same),n=cnt.trip+cnt.build+cnt.share,at=[['trip',GPL.trip],['build',GPL.build],['share','受け渡しのフォルダ']].filter(k=>cnt[k[0]]).map(k=>`${k[1]} ${cnt[k[0]]}台`).join('・');
    gStoreInfo();
    gRes(`<b>${n?`${n}台を追加しました。`:'追加した車両はありません。'}</b>${n?`今までの車両はそのまま残っています。<br>${at}`:''}`
      +(cnt[GMODE==='trip'?'build':'trip']?`<br>${GMODE==='trip'?'車庫（自由に作る）の車両は、タイトルの「自由に車両を作る」で開くと使えます。':'車庫（旅）の車両は、旅の車庫で使えます。'}`:'')
      +(dup?`<br>名前も中身も同じ車両が${dup}台あったので、入れていません。`:'')+(bad?`<br>${bad}台は、中身が読めないので入れていません。`:'')+(cnt.shareErr?`<br>受け渡しのフォルダの${cnt.shareErr}台は、入れられませんでした。`:'')
      +`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${cnt[GMODE]?'<button data-a="car" class="on">車庫を見る</button>':''}${dup?'<button data-a="dup">同じ車両も追加する</button>':''}</div>`);
    const q=a=>document.querySelector(`#gResult [data-a="${a}"]`);if(q('car'))q('car').onclick=()=>gSetTab('car');if(q('dup'))q('dup').onclick=()=>gTake(rest,true);}
  catch(e){gRes('追加できませんでした。端末の保存場所が使えないか、いっぱいです。今までの車両は変わっていません。');}}
document.getElementById('gImport').onclick=()=>document.getElementById('gFile').click();
document.getElementById('gPaste').onclick=()=>{gRes('<textarea rows="5" aria-label="コピーした文字" placeholder="「文字にしてコピー」した文字を、ここに貼り付けてください" style="width:100%;box-sizing:border-box;font-size:16px;background:#151310;color:#eee;border:1px solid var(--bd);border-radius:8px;padding:8px"></textarea><button class="on" style="margin-top:6px;min-height:40px">追加する</button>');const e=document.getElementById('gResult'),a=e.querySelector('textarea');a.onkeydown=k=>k.stopPropagation();a.focus();
  e.querySelector('button').onclick=async()=>{let L_=null;try{L_=gParse(await gUnpack(a.value),'読み込んだ車両');}catch(x){}if(!L_){toast('この文字は読み込めません。始めから終わりまで全部貼り付けてください');return;}await gTake(L_);};};
document.getElementById('gFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';let L_=null;gRes('読み込み中…');try{L_=gParse(await f.text(),f.name);}catch(err){}
  if(!L_){gRes('このファイルは読み込めません。車両を書き出したファイルを選んでください。');return;}await gTake(L_);};
/* ================= 受け渡しのフォルダ（作者が選択 2026-12-18：1C 車庫は旅用と自由に作る画面用に分け、その間で受け渡す・2B 名前を付けたフォルダをいくつも（入れ子なし）・3B 自由に作った車両は旅では「設計図」の印） ================= */
// 端末のブラウザの大きい保存場所 IndexedDB の crawlerShareDB（share）。旅と自由に作る画面で共通。記録は フォルダ {id:'f…',kind:'f',name,t} と 車両 {id:'s…',kind:'v',folder,name,t,data,img,from,bp}
const SH={db:null,cur:null,list:[]};try{SH.cur=sessionStorage.getItem('crawlerShareCur');}catch(e){}
function shDB(){if(SH.db)return SH.db;SH.db=new Promise((res,rej)=>{try{const q=indexedDB.open('crawlerShareDB');setTimeout(()=>setTimeout(()=>rej(new Error('timeout')),1500),5000);
  q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('share'))d.createObjectStore('share',{keyPath:'id'});};
  q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();SH.db=null;};res(d);};q.onerror=()=>rej(q.error);q.onblocked=()=>rej(new Error('blocked'));}catch(e){rej(e);}});SH.db.catch(()=>{SH.db=null;});return SH.db;}
async function shAll(){const d=await shDB();SH.list=await asReq(d.transaction('share','readonly').objectStore('share').getAll());return SH.list;}
async function shWrite(put,del){const d=await shDB();await new Promise((res,rej)=>{const tx=d.transaction('share','readwrite'),st=tx.objectStore('share');(put||[]).forEach(v=>st.put(v));(del||[]).forEach(id=>st.delete(id));tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});}
const shId=p=>p+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
// フォルダの一覧（1つもなければ「受け渡し」を作る）
async function shFolders(){let a=await shAll();let fs=a.filter(x=>x.kind==='f');
  if(!fs.length){const f={id:shId('f'),kind:'f',name:'受け渡し',t:Date.now()};await shWrite([f]);a=await shAll();fs=a.filter(x=>x.kind==='f');}
  fs.sort((p,q)=>p.t-q.t);if(!fs.some(f=>f.id===SH.cur))shSetCur(fs[0].id);return fs;}
function shSetCur(id){SH.cur=id;try{sessionStorage.setItem('crawlerShareCur',id);}catch(e){}}
// 設計図の印：自由に作る画面の車両を旅の車庫に入れるときに付ける。組み立ての値段は仮の目安（段階4「仕事とお金と腕前」で決め直す）
function bpCost(data){try{const o=JSON.parse(data);let cells=0;(o.LV||[]).forEach(a=>{for(const v of a)if(v===1||v===2)cells++;});
  const C=o.CFG||{},eng=(C.engines||[]).reduce((s,e)=>s+((ENGINES[e.t]||{}).price||0),0);
  return Math.round(((o.L||8)*(o.W||4)*20+cells*40+(o.items||[]).length*30+(C.bk||[]).length*15+eng)/10)*10;}catch(e){return 0;}}
function bpMark(from,data,old){if(BUILDMODE)return undefined;if(from==='build')return{cost:bpCost(data),t:Date.now()};return old&&old.cost!=null?old:undefined;}
async function shPutVeh(folder,name,data,img,bp){try{const fs=await shFolders();const f=fs.find(x=>x.id===folder)||fs[0];
    await shWrite([{id:shId('s'),kind:'v',folder:f.id,name,t:Date.now(),data,img,from:GMODE,bp}]);toast(`「${name}」をフォルダ「${f.name}」に書き出しました`);}
  catch(e){toast('書き出せませんでした（端末の保存場所が使えないか、いっぱいです）');}}
const SHFROM={trip:'旅から',build:'自由に作る画面から'};
async function shRender(){const fe=document.getElementById('shFolders'),bar=document.getElementById('shBar'),el=document.getElementById('shList'),info=document.getElementById('shInfo');if(!el)return;
  let fs;try{fs=await shFolders();}catch(e){info.textContent='この端末では受け渡しのフォルダが使えません（端末のブラウザの大きい保存場所が使えないため）';fe.innerHTML=bar.innerHTML=el.innerHTML='';return;}
  info.textContent=BUILDMODE?'旅の車庫と、この画面の車庫の間で車両を受け渡す場所です。ここに入れた車両は、書き出したときの姿のまま残ります。':'この旅の車庫と、自由に車両を作る画面の車庫の間で車両を受け渡す場所です。自由に作る画面から来た車両は、旅の車庫に入れると「📐 設計図」の印が付きます（組み立ての値段は仮。今は払わずに使えます）。';
  const vs=SH.list.filter(x=>x.kind==='v'),cur=fs.find(f=>f.id===SH.cur);
  fe.innerHTML=fs.map(f=>`<button data-sf="${f.id}"${f.id===SH.cur?' class="on"':''}>📁 ${escH(f.name)}<small>${vs.filter(v=>v.folder===f.id).length}</small></button>`).join('')+`<button data-sfn>＋ 新しいフォルダ</button>`;
  fe.querySelectorAll('[data-sf]').forEach(b=>b.onclick=()=>{shSetCur(b.dataset.sf);shRender();});
  const nameBox=(val,ok)=>{bar.innerHTML=`<input value="${escH(val)}" placeholder="フォルダの名前" style="flex:1;min-width:0;padding:7px 8px;border-radius:8px;border:1px solid var(--bd);background:#151310;color:#eee"><button class="on">決める</button><button>やめる</button>`;
    const inp=bar.querySelector('input'),go=()=>{const n=inp.value.trim();if(!n){toast('名前を入れてください');return;}ok(n);};bar.querySelectorAll('button')[0].onclick=go;bar.querySelectorAll('button')[1].onclick=()=>shRender();inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')go();};inp.focus();inp.select();};
  fe.querySelector('[data-sfn]').onclick=()=>nameBox('新しいフォルダ',async n=>{const f={id:shId('f'),kind:'f',name:n,t:Date.now()};await shWrite([f]).catch(()=>toast('作れませんでした'));shSetCur(f.id);shRender();toast(`フォルダ「${n}」を作りました`);});
  const inF=vs.filter(v=>v.folder===SH.cur).sort((p,q)=>q.t-p.t);
  bar.innerHTML=`<button id="shNow" class="on">今の車両をこのフォルダへ</button><button id="shRen">フォルダの名前</button><button id="shDel" class="alert">フォルダを削除</button><button id="shOut">このフォルダをファイルに書き出す</button><button id="shIn">ファイルからこのフォルダへ</button>`;
  bar.querySelector('#shNow').onclick=()=>{const v=curSlot&&garageList().find(x=>x.id===curSlot);let data;try{data=snapshot();}catch(e){return;}shPutVeh(SH.cur,v?v.name:'名前のない車両',data,vehThumb(),v&&v.bp).then(shRender);};
  bar.querySelector('#shRen').onclick=()=>nameBox(cur.name,async n=>{await shWrite([Object.assign({},cur,{name:n})]).catch(()=>{});shRender();toast(`フォルダの名前を「${n}」にしました`);});
  bar.querySelector('#shDel').onclick=async e=>{if(!confirmBtn(e.currentTarget,inF.length?`もう一度（中の${inF.length}台も消えます）`:'もう一度押すと削除'))return;await shWrite([],[cur.id,...inF.map(v=>v.id)]).catch(()=>{});SH.cur=null;shRender();toast(`フォルダ「${cur.name}」を削除しました`);};
  bar.querySelector('#shOut').onclick=()=>{const list=inF.map(v=>({name:v.name,t:v.t,data:v.data,img:v.img,from:v.from,bp:v.bp}));
    gSaveFile(`移動要塞_フォルダ_${cur.name}.json`,{kind:'crawlerShare',v:1,folder:cur.name,list}).then(r=>{if(r)toast(`フォルダ「${cur.name}」を${GSV[r]}`);});};
  bar.querySelector('#shIn').onclick=()=>document.getElementById('shFile').click();
  el.innerHTML=inF.length?inF.map(v=>{let s='';try{s=vehSummary(JSON.parse(v.data))}catch(e){}const toBp=!BUILDMODE&&v.from==='build';
    return`<div class="gc"><div class="gi"${gImgCSS(v.img)}>${v.img?'':'絵なし'}</div><div class="gt" data-snm="${v.id}">${escH(v.name)}${v.bp||toBp?'<span class="gtag bp">📐 設計図</span>':''}</div>
      <small>${s}<br>${fmtT(v.t)}・${SHFROM[v.from]||''}・${Math.round(v.data.length/1024)}KB${toBp?'<br>車庫に入れると設計図になります':''}</small>
      <div class="gcb"><button data-sg="${v.id}" class="on">車庫に入れる</button><button data-sd="${v.id}" class="alert">削除</button><button data-sr="${v.id}">名前</button><button data-sm="${v.id}">移す</button><button data-sx="${v.id}">複製</button></div></div>`;}).join('')
    :`<div style="color:var(--dim);padding:10px;font-size:13px">このフォルダはまだ空です。上の「今の車両をこのフォルダへ」か、車庫のカードの「書き出す」で入れられます。</div>`;
  const byId=id=>SH.list.find(x=>x.id===id);
  el.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const v=byId(b.dataset.sg);if(!v)return;const list=garageList();const bp=bpMark(v.from,v.data,v.bp);
    list.push({id:'v'+Date.now(),name:v.name,t:Date.now(),data:v.data,img:v.img,bp});if(garageSave(list)){renderGarage();toast(`「${v.name}」を車庫に入れました${bp?'（📐 設計図）':''}。車庫のタブで「読み込む」と使えます`);}});
  el.querySelectorAll('[data-sr]').forEach(b=>b.onclick=()=>{const v=byId(b.dataset.sr),nm=el.querySelector(`[data-snm="${v.id}"]`);
    nm.innerHTML=`<span class="gpick"><input value="${escH(v.name)}" style="flex:1;min-width:0;padding:4px 6px;border-radius:6px;border:1px solid var(--bd);background:#151310;color:#eee"><button class="on">決める</button></span>`;
    const inp=nm.querySelector('input'),ok=async()=>{const n=inp.value.trim();if(!n){toast('名前を入れてください');return;}await shWrite([Object.assign({},v,{name:n})]).catch(()=>{});shRender();};
    nm.querySelector('button').onclick=ok;inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok();};inp.focus();inp.select();});
  el.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{const v=byId(b.dataset.sm),nm=el.querySelector(`[data-snm="${v.id}"]`),others=fs.filter(f=>f.id!==v.folder);
    if(!others.length){toast('ほかのフォルダがありません。上の「＋ 新しいフォルダ」で作れます');return;}
    nm.innerHTML=`<span class="gpick"><select>${others.map(f=>`<option value="${f.id}">📁 ${escH(f.name)}</option>`).join('')}</select><button class="on">移す</button></span>`;
    nm.querySelector('button').onclick=async()=>{const to=nm.querySelector('select').value;await shWrite([Object.assign({},v,{folder:to})]).catch(()=>{});shRender();toast(`「${v.name}」を移しました`);};});
  el.querySelectorAll('[data-sx]').forEach(b=>b.onclick=async()=>{const v=byId(b.dataset.sx);await shWrite([Object.assign({},v,{id:shId('s'),name:v.name+'のコピー',t:Date.now()})]).catch(()=>{});shRender();});
  el.querySelectorAll('[data-sd]').forEach(b=>b.onclick=async()=>{if(!confirmBtn(b,'もう一度'))return;await shWrite([],[b.dataset.sd]).catch(()=>{});shRender();toast('フォルダから削除しました');});}
document.getElementById('shFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{try{const o=JSON.parse(r.result);let add=[];
    if(o&&o.kind==='crawlerAll'){const g=o.garages||{};add=[...(g.trip||[]).map(v=>Object.assign({},v,{from:'trip'})),...(g.build||[]).map(v=>Object.assign({},v,{from:'build'})),...(o.folders||[]).flatMap(q=>q.list||[])];}
    else if(o&&(o.kind==='crawlerShare'||o.kind==='crawlerGarage')&&Array.isArray(o.list))add=o.list.map(v=>Object.assign({from:o.from},v));else if(o&&o.LV&&o.items)add=[{name:f.name.replace(/\.json$/,''),data:r.result}];
    const put=add.filter(v=>v&&v.data).map(v=>({id:shId('s'),kind:'v',folder:SH.cur,name:v.name||'読み込んだ車両',t:v.t||Date.now(),data:typeof v.data==='string'?v.data:JSON.stringify(v.data),img:typeof v.img==='string'&&v.img.startsWith('data:image/')?v.img:undefined,from:v.from==='build'||v.from==='trip'?v.from:undefined,bp:v.bp&&v.bp.cost!=null?v.bp:undefined}));
    await shWrite(put);shRender();toast(`${put.length}台をこのフォルダに入れました`);}catch(err){toast('このファイルは読み込めません');}};r.readAsText(f);e.target.value='';};
/* ================= 車両の自動保存（作者が選択 2026-12-18：名前の車両へは自動で上書きしない・切り替える前と10分ごとの控えを20個・控えは端末のブラウザの大きい保存場所 IndexedDB） ================= */
var AS=null;
AS={timer:null,slot:null,dirty:false,last:'',lastT:Date.now(),MAX:20,EVERY:10*60*1000,db:null,mode:BUILDMODE?'build':'trip'};
const ASWHY={sw:'切り替える前',tm:'10分ごと',rs:'控えに戻す前'};
function asDB(){if(AS.db)return AS.db;AS.db=new Promise((res,rej)=>{try{const q=indexedDB.open('crawlerVault');setTimeout(()=>setTimeout(()=>rej(new Error('timeout')),1500),5000);
  q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('keeps')){const s=d.createObjectStore('keeps',{keyPath:'id',autoIncrement:true});s.createIndex('mode','mode');}};
  q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();AS.db=null;};res(d);};q.onerror=()=>rej(q.error);q.onblocked=()=>rej(new Error('blocked'));}catch(e){rej(e);}});AS.db.catch(()=>{AS.db=null;});return AS.db;}
// 車庫の置き場所（端末のブラウザの大きい保存場所。古いページが開いていても版の上げ下げで止まらないよう、控えとは別の入れ物 crawlerGarageDB にする）
let GDB=null;
function gDB(){if(GDB)return GDB;GDB=new Promise((res,rej)=>{try{const q=indexedDB.open('crawlerGarageDB');setTimeout(()=>setTimeout(()=>rej(new Error('timeout')),1500),5000);
  q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('garage'))d.createObjectStore('garage',{keyPath:'id'});};
  q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();GDB=null;};res(d);};q.onerror=()=>rej(q.error);q.onblocked=()=>rej(new Error('blocked'));}catch(e){rej(e);}});GDB.catch(()=>{GDB=null;});return GDB;}
const asReq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
async function asList(){const d=await asDB();const st=d.transaction('keeps','readonly').objectStore('keeps');const a=await asReq(st.index('mode').getAll(AS.mode));return a.sort((p,q)=>q.t-p.t);}
async function asGet(id){const d=await asDB();return asReq(d.transaction('keeps','readonly').objectStore('keeps').get(id));}
async function asDel(id){const d=await asDB();return asReq(d.transaction('keeps','readwrite').objectStore('keeps').delete(id));}
// 今の車両を控えに残す（同じ中身なら残さない）
async function asKeep(why){let data;try{data=snapshot();}catch(e){return;}if(data===AS.last)return;
  const v=curSlot&&garageList().find(x=>x.id===curSlot);let sum='';try{sum=vehSummary({L,W,LV,items});}catch(e){}
  const rec={mode:AS.mode,t:Date.now(),why,name:v?v.name:'名前のない車両',slot:curSlot||null,sum,data,img:vehThumb()};
  try{const d=await asDB();await asReq(d.transaction('keeps','readwrite').objectStore('keeps').add(rec));AS.last=data;AS.lastT=rec.t;AS.dirty=false;
    const all=await asList();for(const o of all.slice(AS.MAX))await asDel(o.id);
    if(document.getElementById('garage').style.display==='flex')asRenderKeeps();}
  catch(e){saveWarn('自動保存の控えを残せませんでした（端末の保存場所が使えないか、いっぱいです）');}}
// 名前を付けた車両へ自動で上書き（変えてから2秒後にまとめて）
function asSlotWrite(id){if(!id||id!==curSlot)return;const list=garageList();const v=list.find(x=>x.id===id);if(!v)return;let data;try{data=snapshot();}catch(e){return;}if(v.data===data)return;
  v.data=data;v.t=Date.now();if(!garageSave(list))return;
  if(document.getElementById('garage').style.display==='flex')renderGarage();}
function asFlush(){if(AS&&AS.timer){clearTimeout(AS.timer);AS.timer=null;asSlotWrite(AS.slot);}}
// 車庫の車両は自分で上書きしたときだけ変わる（作者が1Bを選択 2026-12-18）。今の車両は変えるたびに保存（save）し、控えに残す
function asOnChange(){if(!AS)return;AS.dirty=true;}
// 別の車両に切り替える前：上書きを済ませ、今の車両を控えに残し、「戻す」で車庫の名前ごと戻れるようにする
function asBeforeSwitch(){asFlush();asKeep('sw');pushHistSlot();}
setInterval(()=>{if(AS.dirty&&Date.now()-AS.lastT>=AS.EVERY)asKeep('tm');},60000);
garageLoad();
addEventListener('pagehide',asFlush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')asFlush();});
// 車庫の画面の「自動保存の控え」
function asRenderKeeps(){const el=document.getElementById('gKeeps');if(!el)return;
  asList().then(list=>{el.innerHTML=list.length?list.map(o=>`<div class="gc"><div class="gi"${gImgCSS(o.img)}>${o.img?'':'絵なし'}</div><div class="gt">${escH(o.name)}</div><small>${o.sum||''}<br>${fmtT(o.t)}・${ASWHY[o.why]||''}・${Math.round(o.data.length/1024)}KB</small>
      <div class="gcb k2"><button data-kl="${o.id}" class="on">この控えに戻す</button><button data-ks="${o.id}">車庫に入れる</button></div></div>`).join(''):'<div style="color:var(--dim);padding:6px 10px;font-size:13px">まだ控えはありません。車両を切り替える前と、変えている間は10分ごとに自動で残ります</div>';
    el.querySelectorAll('[data-kl]').forEach(b=>b.onclick=async()=>{const o=await asGet(+b.dataset.kl).catch(()=>null);if(!o)return;let v;try{v=JSON.parse(o.data);}catch(e){toast('この控えは読み込めません');return;}
      asFlush();await asKeep('rs');pushHistSlot();vehUiReset();restore(v);items=items.filter(it=>ITEMS[it.t]);selSet.clear();pending=null;setCurSlot(null);AS.last=o.data;
      curLv=0;changed(true);setMode(mode);buildPalette();closeGarage();toast(`${fmtT(o.t)}の控えに戻しました。車庫の車両は変わりません（残すときは車庫で名前を付けて保存。「戻す」で前の車両に戻せます）`);});
    el.querySelectorAll('[data-ks]').forEach(b=>b.onclick=async()=>{const o=await asGet(+b.dataset.ks).catch(()=>null);if(!o)return;const list=garageList();const n=`${o.name}（控え ${fmtT(o.t)}）`;
      list.push({id:'v'+Date.now(),name:n,t:Date.now(),data:o.data,img:o.img});if(garageSave(list)){renderGarage();toast(`「${n}」として車庫に入れました`);}});
  }).catch(()=>{el.innerHTML='<div style="color:var(--dim);padding:6px 10px;font-size:13px">この端末では控えの保存場所が使えません</div>';});}
// ---- 凹凸の追従（製造面の更新リストの7つ目 2026-12-18。作者が1B・2B・3Bを選択）----
// GGF(x,z)：足回りの面（車体と一緒に傾いた地面の面）から見た、車両の中の位置 x,z の地面の高さ。運転中でなければ null
let bodyFit=()=>{}; // 車体の高さと傾きを地面に合わせる（js/drive.js が入れる）
let GGF=null,bjNose=()=>0,rcTilt=()=>[0,0];const RCX={opp:()=>[0,0],step(){},sel:()=>'',side:()=>''}; // rcTilt・RCX＝砲の反動の揺れと案内（中身は js/recoil.js が入れる）。 bjNose＝二脚が跳ぶときの、車体の前の上げ下げ（js/biped-jump.js が入れる）
const SUSP={soft:{n:'柔らかい',k:1.45,r:2.4},std:{n:'ふつう',k:1,r:4},hard:{n:'固い',k:0.6,r:6.5}};
function suspK(){return(SUSP[CFG.susp]||SUSP.std).k;}
function suspR(){return(SUSP[CFG.susp]||SUSP.std).r;}
// 車両（位置 V＝{x,z,y,h}、傾き pt・rl）の足回りの面から、地面までの高さを返す関数を作る
function ggMake(V,pt,rl,sink){const ex=Math.cos(V.h),ez=Math.sin(V.h),G=M4.mul(M4.rz(pt),M4.rx(rl)),cs=Math.cos(pt)*Math.cos(rl)||1;
  const f=(x,z)=>{const wx=V.x+ex*x-ez*z,wz=V.z+ez*x+ex*z;return(groundH(wx,wz)-sink-V.y-(G[1]*x+G[9]*z))*cs;};
  f.key=[V.x,V.z,V.y,V.h,pt,rl,sink].map(v=>v.toFixed(3)).join(',');return f;}
// 脚で胴体をなるべく水平に保つ割合（0〜0.9）。重さとバランスで制約がある（作者の指示 2026-12-18）
function legLevel(){if(!legMode())return 0;try{const G=legGeom(),n=Math.max(1,G.pts.length),load=(STATS.weight||40)/n,cap=30*G.f*G.f*(n>=6?1.1:1);
  let lv=0.9-0.55*clamp(load/cap-0.4,0,1);lv-=Math.min(0.35,(Math.abs(STATS.pitch||0)+Math.abs(STATS.roll||0))*4);return clamp(lv,0.15,0.9);}catch(e){return 0.5;}}
// 脚が上下に届く量（足先の上げ下げの限界）
function legReachY(){try{const G=legGeom();return(G.len[1]*0.55+G.len[0]*0.25)*suspK();}catch(e){return 1;}}
// ---- 乗り越える力・スタック・転倒（作者の指示 2026-12-18）----
// 乗り越えられるかは足回りの種類・バランス・車体の長さで決まる。履帯はある程度まで、脚は急な坂や段差にも合わせられ、
// タイヤは転倒やスタックしやすい。その分、平らな所の速さと荒れた所での速さに差を付ける（数字は仮）
const MOB={track:{n:'履帯',slope:32,tip:38,flat:1.0,rough:0.35},leg:{n:'脚',slope:48,tip:50,flat:0.85,rough:0.1},tire:{n:'タイヤ',slope:24,tip:28,flat:1.2,rough:0.7}};
function mobKind(){return legMode()?'leg':tireMode()?'tire':'track';}
// 越えられる段差の高さ（m）：履帯は転輪の大きさと車体の長さ、タイヤは直径、脚は届く量
function mobStepCap(){const k=mobKind();if(k==='leg')return legReachY()*0.9+0.2;
  if(k==='tire'){let r=0.4;for(const q of tirePts())r=Math.max(r,q.R);return r*0.5;}
  let r=CFG.wr||0.4;try{for(const R of TK.rows)for(const U of R.units)r=Math.max(r,U.rw||r);}catch(e){}return r*1.3+0.1+Math.min(0.6,L*0.02);}
// 倒れやすさに使う幅の半分（m）。車体の幅と、足回りが実際に着いている幅の広い方（2026-12-21。前からの車両が今より倒れやすくなることはない）
// 着いている所を囲んだ形の、重心から横のふちまでの近い方。前後どちらかが1輪のトライクでは、1輪の側へ重さが寄るほど小さい
function mobFeet(){const P=[];try{if(legMode()){const G=legGeom();for(const q of G.pts)P.push([q.x,q.z+(bipT()?0.3*q.s:q.s*G.reach)]);}
  else if(tireMode())for(const q of tirePts())P.push([q.x,q.zc-q.w/2],[q.x,q.zc+q.w/2]);
  else for(const R of TK.rows)for(const u of R.units)for(const x of[u.idl.x,u.spr.x])P.push([x,R.zc-R.tw/2],[x,R.zc+R.tw/2]);}catch(e){}return P;}
function feetHalf(P,cx,cz){let lo=Infinity,hi=-Infinity;if(P.length<3)return 0;const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0]));cx=clamp(cx,x0,x1);
  for(const a of P)for(const b of P){if(a[0]>cx||b[0]<cx)continue;const t=b[0]-a[0]<1e-6?0:(cx-a[0])/(b[0]-a[0]),z=a[1]+(b[1]-a[1])*t;lo=Math.min(lo,z);hi=Math.max(hi,z);}
  return Math.max(0.05,Math.min(hi-cz,cz-lo));}
// 幅1〜2マスの小さい車両の重心の高さ：足回り・エンジン・車台・部屋・載せた物の重さから
function smallCG(){const cl=effClear();let w=0,m=0;const add=(t,y)=>{w+=t;m+=t*y;};const g=STATS.gear;if(g)add(g.wt,legMode()?cl*0.8:tireMode()?Math.max(0.2,...tirePts().map(q=>q.R)):TK.top*0.5);
  const K=ltFrame()?{base:1,room:1,deck:1,item:1}:WTK;for(const e of engList())add(ENGINES[e.t].wt,cl);add(L*W*0.35*K.base,(cl+FY)/2);for(let k=0;k<MAXLV;k++)for(const v of LV[k])if(v)add(v===1?(k===0&&bgOn()?.1:0.8)*K.room:0.3*K.deck,lvY(k)+(v===1?1:0));
  for(const o of items)add(ITEMS[o.t].wt*K.item*cargoN(o)*wszOf(o)**2+(/^(saddle|pillion)/.test(o.t)?0.1:0),lvY(o.lv)+(o.oy||0)+0.5);return w>0?m/w:1;}
let MHC=null;function mobHalf(){if(MHC&&MHC.st===STATS&&MHC.W===W)return MHC.v;const f=feetHalf(mobFeet(),STATS.cx||0,STATS.cz||0),v=typeof cyKind==='function'&&cyKind()==='three'?f:Math.max(W*0.5,f);MHC={st:STATS,W,v};return v;}
// 重心の高さと幅・長さから、どこまで傾いても倒れないか（度）と、登れる坂（度）
function mobLimits(){const M=MOB[mobKind()];let hc=FY+LH*0.6;try{const me=W<3?null:cbMe();hc=me?(me.FY+me.H)/2*0.85:W<3?smallCG():hc;}catch(e){}
  const D=180/Math.PI,stab=Math.atan(mobHalf()/Math.max(0.5,hc))*D,lean=Math.abs(STATS.roll||0)*D,leanP=Math.abs(STATS.pitch||0)*D;
  const tip=M.tip*clamp(stab/45,0.6,1.3)-lean,slope=M.slope*clamp(Math.atan(L*0.5/Math.max(0.5,hc))*D/60,0.7,1.15)-leanP*0.5;return{tip:Math.max(8,tip),slope:Math.max(6,slope),M};}
// 荒れ具合：車体の下の地面が、平らな面からどれだけ外れているか（m）
function mobRough(){const ex=Math.cos(VEH.h),ez=Math.sin(VEH.h),hl=L/2,hw=W/2;let mx=0;const g0=groundH(VEH.x,VEH.z);
  const f=groundH(VEH.x+ex*hl,VEH.z+ez*hl),b=groundH(VEH.x-ex*hl,VEH.z-ez*hl);
  for(const [a,c] of[[0.5,0],[-0.5,0],[0,0.5],[0,-0.5],[0.25,0],[-0.25,0]]){const x=a*L,z=c*W,h=groundH(VEH.x+ex*x-ez*z,VEH.z+ez*x+ex*z),pl=g0+(f-b)*x/L;mx=Math.max(mx,Math.abs(h-pl));}return mx;}
// 進む先を調べる：段差が高すぎる・坂が急すぎるとスタック
function mobBlock(nx,nz,dir){if(!dir)return null;const ex=Math.cos(VEH.h)*dir,ez=Math.sin(VEH.h)*dir,hl=L/2+0.3,d=0.6;
  const a=groundH(nx+ex*hl,nz+ez*hl),b=groundH(nx+ex*(hl-d),nz+ez*(hl-d)),back=groundH(nx-ex*(L/2),nz-ez*(L/2));
  const grade=Math.atan((a-back)/(L+0.3))*180/Math.PI,step=(a-b)-d*Math.tan(Math.max(0,grade)*Math.PI/180),lim=mobLimits();
  if(TC.loc&&TC.kind==='mud'&&tcIn(nx,nz)&&mobKind()==='tire'&&grade>lim.slope*0.6)return{k:'mud',grade};
  if(step>mobStepCap())return{k:'step',step};if(grade>lim.slope)return{k:'slope',grade};return null;}
// 自分の車両に傷みを足す（場所 z、量 a）
function mobHurt(z,a){if(a<=0)return;try{const me=cbMe(),D=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),Q=me&&me.zones[z];if(!Q)return;D.z[z]=Math.min(Q.hp,(D.z[z]||0)+a);CB.ver=(CB.ver||0)+1;changed(false);}catch(e){}}
function mobStuck(b,spd,dir){const now=performance.now();VEH.stuck={k:b.k,t:now};
  if(b.k==='step'&&spd>2.5){const a=(spd-2.5)*5;mobHurt(dir>0===(FRONT>0)?'F':'B',a);mobHurt('GL',a*0.6);mobHurt('GR',a*0.6);if(now-(MOBT.hit||0)>1500){MOBT.hit=now;toast(`段差にぶつかりました（前と足回りが傷みました）`);}}
  if(now-(MOBT.msg||0)>3000){MOBT.msg=now;toast(b.k==='step'?`段差が高すぎて越えられません（${MOB[mobKind()].n}で越えられるのは約${mobStepCap().toFixed(1)}mまで）`:b.k==='mud'?'タイヤが泥にはまって登れません':`坂が急すぎて登れません（約${Math.round(b.grade)}°。${MOB[mobKind()].n}で登れるのは約${Math.round(mobLimits().slope)}°まで）`);}}
const MOBT={};
// 転倒：傾きが限界を超えると横倒しになり、動けない。「起こす」で起こす（傷みが増える）
function mobTipCheck(){if(VEH.tip||!DRIVE.on||performance.now()<(MOBT.grace||0))return;const lim=mobLimits(),r=Math.abs(VEH.roll+(STATS.roll||0))*180/Math.PI,p=Math.abs(VEH.pitch)*180/Math.PI;
  if(r>lim.tip||p>lim.slope+22){const sd=Math.sign(VEH.roll)||1;VEH.tip={s:sd,ax:r>lim.tip?'r':'p'};VEH.v=0;mobHurt(sd>0?'L':'R',30);mobHurt('T',15);toast('車両が転倒しました！ 運転中の「⚠ 転倒」の「起こす」で起こせます');}
  else if(r>lim.tip*0.8&&performance.now()-(MOBT.warn||0)>4000){MOBT.warn=performance.now();toast('傾きすぎです。転倒の危険があります');}}
function mobRight(){if(!VEH.tip)return;VEH.tip=null;VEH.roll*=0.3;VEH.pitch*=0.3;mobHurt('T',5);
  // 横に傾いた所のままだとまた倒れるので、坂の上り下りの向きにそろえて起こす
  const d=2,gx=(groundH(VEH.x+d,VEH.z)-groundH(VEH.x-d,VEH.z))/(2*d),gz=(groundH(VEH.x,VEH.z+d)-groundH(VEH.x,VEH.z-d))/(2*d);let turned=false;
  if(Math.atan(Math.hypot(gx,gz))*180/Math.PI>mobLimits().tip*0.6){const a=Math.atan2(-gz,-gx),c=[a,a+Math.PI];VEH.h=c.reduce((p,q)=>Math.abs(Math.sin((q-VEH.h)/2))<Math.abs(Math.sin((p-VEH.h)/2))?q:p);VEH.roll=0;turned=true;}
  MOBT.grace=performance.now()+2500;toast(turned?'車両を起こし、坂の向きにそろえました':'車両を起こしました');}
function mobHud(){if(VEH.tip)return`<span style="color:#ff8060">⚠ 転倒して動けません</span> <button id="bRight" style="margin-left:6px;pointer-events:auto">起こす</button>`;
  if(VEH.stuck&&performance.now()-VEH.stuck.t<1500)return`<span style="color:#f0c060">⚠ スタック：${VEH.stuck.k==='step'?'段差が高すぎる':VEH.stuck.k==='mud'?'泥にはまった':'坂が急すぎる'}</span>`;return'';}

/* ================= 塗装とテクスチャの統一（作者が選択 2026-12-18） =================
   「塗り」＝色3つ（主・副・差し）＋模様＋材質＋汚れ。どの部品にも同じ塗りを塗れる。
   データ：今までの色の場所（設置物の pc、前後の CFG.endc、足回りの pc・ac、装甲の CFG.wpc・CFG.bs の pc）は、色だけなら今までどおりの色の文字、
   模様・材質・汚れがあるときは {c:[主,副,差し],p:模様,m:材質,d:汚れ} を入れる。外壁は SKIN に m（材質）と d（汚れ）、ブロックは k（材質）と pp（3色と模様）と dd（汚れ）、
   装甲床は AFP に m と d、幌は dd を足す。家具には材質と模様を付けない（作者が選択）。 */
var DIRTYV=0.5,DIRTYT=0;function DIRTY(){const t=performance.now();if(t-DIRTYT>700){DIRTYT=t;try{DIRTYV=effClear();}catch(e){}}return DIRTYV;}
// 色の一覧は1つ（今までの車体の色・足回りなどの色・幌の色を合わせた物）
const PCOLS=(()=>{const L0=[].concat(BODYCOLS,GEARCOLS,HOROCOLS),seen=new Set(),o=[];for(const [c,n] of L0){const k=c.toLowerCase();if(seen.has(k))continue;seen.add(k);o.push([c,n]);}return o;})();
// 材質17種類（外壁の材質とブロックの見た目を合わせ、6種類を足した）
const MATS={plain:'平板',rib:'波板',rivet:'リベット',panel:'パネル',vent:'通気グリル',pipes:'配管',hex:'六角',bolt:'ボルト留めの装甲板',era:'反応装甲',slat:'すのこ',patch:'つぎはぎ',checker:'縞鋼板',weld:'溶接の継ぎ目',perf:'穴あき板',wood:'木の板張り',rubber:'ゴムのマット',tile:'セラミックのタイル',tin:'トタン',tire:'古タイヤ',cage:'鉄筋かごの石積み',mech:'メカの多層装甲',fin:'放熱フィンと発光溝',bone:'内部骨格'};
const MATNEW=new Set(['tin','tire','cage','mech','fin','bone']);
const WALLNAT={plain:'plain',rib:'ribbed',rivet:'rivet',panel:'panel',vent:'vent',pipes:'pipes',hex:'hex'};   // 外壁に元からある形
const DIRTN=['きれい','使い込み','さびだらけ'];
const PTGT={wall:['外壁','部屋の壁・車台'],bk:['ブロック','貼った大型ブロック'],ap:['装甲・灯り・装置','付けた物'],gear:['足回り','履帯・脚・タイヤ'],arm:['腕','脚の一種の腕'],ends:['前後','バンパー・操縦席・後部'],item:['設置物','武装・クレーン・家具'],af:['装甲床・幌','囲んで塗る']};
// m が 'keep'・d が -1 のときは「今のまま」：塗る物ごとに、今付いている材質・汚れを残して色と模様だけを変える（作者の指示 2026-12-20）
var PB={m:'keep',d:-1,erase:false,tgt:'wall'};
function PTAB(){return editMode==='ext'&&palTab.ext==='塗装';}
function ptHex(v){if(!v)return null;if(typeof v==='string')return v;return v.c&&v.c[0]||null;}
// いま選んでいる塗り（模様・材質・汚れが無ければ、今までどおり色の文字）
function ptBrush(){if(PB.erase)return null;const solid=!paintPat||paintPat==='solid';if(solid&&PB.m==='plain'&&!PB.d)return paintCols[0];return{c:paintCols.slice(),p:paintPat||'solid',m:PB.m,d:PB.d|0};}
// 「今のまま」の塗りを、塗る物に今付いている塗り（old）で決める。新しく塗る所を作るときは、必ずこれを通す
function ptKeep(v,old){if(!v||typeof v!=='object'||(v.m!=='keep'&&!(v.d<0)))return v;const o=old&&typeof old==='object'?old:{},m=v.m==='keep'?o.m||'plain':v.m,d=v.d<0?o.d|0:v.d|0;
  return(!v.p||v.p==='solid')&&m==='plain'&&!d?v.c[0]:{c:v.c.slice(),p:v.p||'solid',m,d};}
function ptExtra(old){if(!PTAB())return{};const o={},s=old||{};if(PB.d<0){if(s.d)o.d=s.d;}else if(PB.d)o.d=PB.d;if(PB.m==='keep'){if(s.m)o.m=s.m;}else if(PB.m&&PB.m!=='plain'&&!WALLNAT[PB.m])o.m=PB.m;return o;}
// 外壁の塗りに、材質と汚れを入れる（塗装の画面のときだけ）
function ptWallSet(c){if(!PTAB())return c;const m=PB.m||'plain';if(m==='keep');else if(WALLNAT[m]){c.body=WALLNAT[m];delete c.m;}else{c.body='plain';c.m=m;}if(PB.d<0);else if(PB.d)c.d=PB.d;else delete c.d;return c;}
function bkSetPaint(B,v){if(!B)return;if(!v){delete B.c;delete B.pp;delete B.dd;return;}v=ptKeep(v,{m:B.k,d:B.dd});if(typeof v==='string'){B.c=v;delete B.pp;delete B.dd;if(PTAB())delete B.k;return;}
  B.c=v.c[0];if(v.p&&v.p!=='solid')B.pp={c:v.c.slice(),p:v.p};else delete B.pp;if(v.m&&v.m!=='plain')B.k=v.m;else delete B.k;if(v.d)B.dd=v.d;else delete B.dd;}
function itemMachine(it){const d=ITEMS[it.t];return!!d&&(['武装','装備','クレーン','採掘','積荷'].includes(d.tab)||!!d.ext);}
// 色の付いた面だけを塗る（今までの決まり）。塗った面には明るさの比 pk を覚える（模様を塗るため）
function ptTint(P,pc){const p0=hx(pc),C={};for(const p of P){if(!p||p.em||p.win||p.glass||!p.faces)continue;for(const f of p.faces){if(!Array.isArray(f.c))continue;const key=f.c.join();
  let k=C[key];if(k===undefined){const c=f.c.map(v=>v/255),mx=Math.max(...c),mn=Math.min(...c);k=0;if(mx>0.16&&(mx-mn)/mx>0.17){const l=c[0]*0.3+c[1]*0.59+c[2]*0.11;if(l<=0.72)k=clamp(l/0.4,0.35,1.7);}C[key]=k;}
  if(k){f.pk=k;f.c=p0.map(x=>clamp(x*k,0,255));}}}}
const lumA=c=>c[0]*0.3+c[1]*0.59+c[2]*0.11;
// 材質の形を部品の面に重ねる（大型ブロックの見た目と同じ作り方）
function matOnPart(p,m,col,all){if(!p||p.em||p.win||p.glass||!p.faces||!MATS[m]||m==='plain')return;const F=p.faces.filter(f=>f.v&&f.v.length>=3&&f.fc&&(all||f.pk));if(!F.length)return;
  const B={n:[0,1,0],t:[1,0,0],o:[p.cx||0,p.cy||0,p.cz||0],k:m};let G;try{G=bkGroups(F,B).filter(g=>g.W>0.3&&g.H>0.25);}catch(e){return;}if(!G.length)return;
  const out=bkLook(F,B,col,G),lc=lumA(hx(col))||1;for(const f of out){const r=lumA(f.c)/lc;if(r>0.6&&r<1.4)f.pk=r;}for(const f of out)p.faces.push(f);}
const PATBAND=new Set(['twotone','rv','belt','level','hazard','front','speed']);
// 模様：面の向きで座標を選んで（上の面・前後の面・横の面）、外壁と同じ模様の作り方で塗る。塗った面（pk）だけ
function patOver(P,v,fine){const pat=PAT_ALIAS[v.p]||v.p;if(!pat||pat==='solid'||!v.c)return;const sk={cols:v.c.slice(0,3),pat},band=PATBAND.has(pat);
  const co=(q,n)=>{const ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);if(ay>=ax&&ay>=az)return band?[q[0],q[1]]:[q[0],q[2]+q[1]*0.35];if(az>=ax)return[q[0],q[1]];return[q[2],q[1]];};
  let ua=1e9,ub=-1e9,ya=1e9,yb=-1e9,any=false;for(const p of P)if(p&&p.faces)for(const f of p.faces)if(f.pk)for(const q of f.v){const [u,y]=co(q,f.n);ua=Math.min(ua,u);ub=Math.max(ub,u);ya=Math.min(ya,y);yb=Math.max(yb,y);any=true;}
  if(!any)return;let smp;try{smp=makeSampler(sk,true,0,1,ua-0.5,ub+0.5,ya-0.5,yb+0.5);}catch(e){return;}
  for(const p of P){if(!p||!p.faces)continue;const nf=[];for(const f of p.faces){if(!f.pk){nf.push(f);continue;}const k=f.pk;
    if(f.v.length>14){f.c=hx(v.c[0]).map(x=>clamp(x*k,0,255));nf.push(f);continue;}patSplit(f,nf,k,(c,n)=>{const q=co(c,n);return smp(q[0],q[1]);},fine);}p.faces=nf;}}
// 部品に塗りをかける（色・材質・模様・汚れ）。opt.furn＝家具（色と汚れだけ）
function paintApply(P,v,opt){if(!v||!P)return;opt=opt||{};const h=ptHex(v);if(!h)return;ptTint(P,h);if(typeof v!=='object')return;
  if(!opt.furn){if(v.m&&v.m!=='plain')for(const p of P)matOnPart(p,v.m,h);if(v.p&&v.p!=='solid')patOver(P,v);}
  if(v.d)for(const p of P)if(p&&!p.em&&!p.win&&!p.glass)p.dirt=v.d;}
function endsPost(g,out,n0,v){if(v===undefined)v=endsPc(g);if(v&&out.length>n0)paintApply(out.slice(n0),v);}
// 外壁：元から無い材質は、壁の外の面に重ねる。汚れは壁と、その壁の装甲に付ける
function wallMatAt(out,k,g,s){const m=s.m;if(!m||!MATS[m]||WALLNAT[m])return;const y0=lvY(k),[nx,,nz]=g.n,o=0.142;const P=(t,y)=>[g.a[0]+(g.b[0]-g.a[0])*t+nx*o,y,g.a[1]+(g.b[1]-g.a[1])*t+nz*o];
  const col=(s.cols&&s.cols[0])||s.col||CFG.col,c=P(0.5,y0+CABH/2),F=[polyFace([P(0,y0),P(1,y0),P(1,y0+CABH),P(0,y0+CABH)],col,[c[0]-nx,c[1],c[2]-nz])];
  const B={n:[nx,0,nz],t:[0,1,0],o:c,k:m};let faces;try{faces=bkLook(F,B,col,bkGroups(F,B));}catch(e){return;}if(!faces.length)return;const p=partOf(faces);
  const pat=PAT_ALIAS[s.pat]||s.pat;if(pat&&pat!=='solid'&&m!=='wood'&&m!=='rubber')recolorParts([p],s,col,wallOri(g),true);out.push(p);}
{const _e=extWall;extWall=function(out,i,j,k,g,R,wst,sk){const n0=out.length;const r=_e(out,i,j,k,g,R,wst,sk);const s=sk||(k>=0&&basePaint(k))||null;
  if(s&&k>=0){if(s.m&&!wst)wallMatAt(out,k,g,s);if(s.d)for(let q=n0;q<out.length;q++)out[q].dirt=s.d;}return r;};}
{const _a=armorAt;armorAt=function(k,key,v,wf,nw,base,cutNear){const n=[wf.length,nw?nw.length:0,base?base.length:0];_a(k,key,v,wf,nw,base,cutNear);
  const s=SKIN[k]&&SKIN[k].get(key)||basePaint(k);const d=s&&s.d;if(!d)return;for(const [a,i0] of[[wf,n[0]],[nw,n[1]],[base,n[2]]])if(a)for(let q=i0;q<a.length;q++)if(!a[q].dirt)a[q].dirt=d;};}
// 装甲床：材質と汚れ
{const _pm=paintMass;paintMass=function(parts,k,gr,d){const sk=AFP.get(k+':'+gr)||basePaint(k);if(sk&&sk.m&&sk.m!=='plain'){const col=(sk.cols&&sk.cols[0])||sk.col||CFG.col;for(const p of parts)matOnPart(p,sk.m,col,true);}
  _pm(parts,k,gr,d);if(sk&&sk.d)for(const p of parts)p.dirt=sk.d;};}
// ブロック：3色の模様と汚れ（材質は今までの見た目 k）
const relMark=(F,ref)=>{const r=hx(ref),rl=lumA(r)||1;for(const f of F){if(!Array.isArray(f.c))continue;const c=f.c,q=[c[0]/(r[0]+1),c[1]/(r[1]+1),c[2]/(r[2]+1)],mm=(q[0]+q[1]+q[2])/3;if(Math.max(Math.abs(q[0]-mm),Math.abs(q[1]-mm),Math.abs(q[2]-mm))<0.06*Math.max(1,mm))f.pk=lumA(c)/rl;}};
{const _b=bkPart;bkPart=function(B,k){const p=_b(B,k);if(B.pp&&B.pp.p&&B.pp.p!=='solid'&&B.pp.c){relMark(p.faces,shadeHex(B.c||CAB,0.97));patOver([p],B.pp,!!B.re);}if(B.dd)p.dirt=B.dd;return p;};}
// 壁の形（出っぱり）にも、外壁の模様を塗る（作者の希望 2026-12-18：迷彩などをすべての部品に）
{const _w=wallShapeAt;wallShapeAt=function(out,k,i,j,dx,dz,g,sk){const n0=out.length;_w(out,k,i,j,dx,dz,g,sk);
  if(sk&&out.length>n0){const pat=PAT_ALIAS[sk.pat]||sk.pat;if(pat&&pat!=='solid')try{recolorParts(out.slice(n0),sk,sk.col||CFG.col,wallOri(g),false);}catch(e){}if(sk.d)for(let q=n0;q<out.length;q++)if(!out[q].em&&!out[q].win&&!out[q].glass)out[q].dirt=sk.d;}};}
// 幌：汚れ
{const _h=horoBuild;horoBuild=function(r,out){const n0=out.length;_h(r,out);if(r&&r.dd)for(let q=n0;q<out.length;q++)out[q].dirt=r.dd;
  // 幌の模様：布の色の面（色味が布と同じ面）に、迷彩などを塗る（作者の希望 2026-12-18）
  if(r&&r.pp&&r.pp.p&&r.pp.p!=='solid'&&out.length>n0){let ref;try{ref=hx(horoCanvasCol(r));}catch(e){return;}const P=out.slice(n0);
    for(const p of P){if(!p||!p.faces||p.em||p.win||p.glass)continue;for(const f of p.faces){if(!Array.isArray(f.c))continue;const q=[f.c[0]/(ref[0]+1),f.c[1]/(ref[1]+1),f.c[2]/(ref[2]+1)],m=(q[0]+q[1]+q[2])/3;
      if(m>0.3&&Math.max(Math.abs(q[0]-m),Math.abs(q[1]-m),Math.abs(q[2]-m))<0.06*Math.max(1,m))f.pk=m;}}
    patOver(P,{c:r.pp.c,p:r.pp.p});}};}

/* ---- 塗装の画面（1つにまとめた。作者が選択 2026-12-18） ---- */
{const g=PGROUPS.ext.find(x=>x[0]==='🎨 塗装');if(g)g[1]=['塗装'];}
const PTOLD=new Set(['模様','ブロックの色','足回りの色','前後の色','設置物の色','床・幌の色','装甲の色']);
{const _s=switchTab;switchTab=function(n){if(editMode==='ext'&&PTOLD.has(n))n='塗装';const was=palTab[editMode];if(was==='塗装'&&n!=='塗装'&&PB.trk){PB.trk=false;leaveTrackView();}const r=_s(n);if(n==='塗装'&&editMode==='ext'){ptSync();}return r;};}
// 何に塗るかで使う道具。足回り・腕は真上の図（足回りの画面）で塗る
function ptTool(){const t=PB.tgt;return t==='wall'?(PB.erase?'sReset':'sPaint'):t==='bk'?'blkColor':t==='ap'?'apPaint':t==='gear'?'gearPaint':t==='arm'?'armPaint':t==='ends'?'cabPaint':t==='item'?'itemPaint':(PB.erase?'afReset':'afPaint');}
function ptSync(){const v=ptBrush();EPC=v;GPC=v;AGPC=v;APC=v;AFC.c=null;AFC.pat=paintPat||'solid';HOROSEL.c=null;
  const trk=PB.tgt==='gear'||PB.tgt==='arm';if(trk&&!PB.trk){PB.trk=true;enterTrackView();}else if(!trk&&PB.trk){PB.trk=false;leaveTrackView();}}
const bkkIc=k=>{const u=ptIcon(k);return u?`<img src="${u}" style="width:34px;height:34px;display:block;margin:0 auto 2px;border-radius:4px">`:'';};
// 材質のアイコン：1.2m四方の板を正面から少し斜めに見た絵
const ptIcon=m=>{const k='mat2_'+m;if(THUMB[k])return THUMB[k];try{const col='#8a8466',F=[polyFace([[-0.6,0,0],[0.6,0,0],[0.6,1.2,0],[-0.6,1.2,0]],col,[0,0.6,-1])];const B={n:[0,0,1],t:[0,1,0],o:[0,0.6,0],k:m,ic:1};
  const faces=F.concat(m==='plain'?[]:bkLook(F,B,col,bkGroups(F,B))).filter(f=>f.n[2]>0.01||Math.abs(f.n[2])<=0.01&&(f.n[0]<0||f.n[1]>0));
  const S=64,c2=document.createElement('canvas');c2.width=c2.height=S;const g=c2.getContext('2d',{willReadFrequently:true}),sc=S/1.3,P=v=>[S/2+(v[0]-v[2]*0.35)*sc,S-4-(v[1]+v[2]*0.3)*sc],Ld=norm([-0.4,0.5,1]);
  faces.sort((a,b)=>a.fc[2]-b.fc[2]);for(const f of faces){const sh=0.55+0.45*Math.max(0,f.n[0]*Ld[0]+f.n[1]*Ld[1]+f.n[2]*Ld[2]);g.fillStyle=`rgb(${f.c.map(x=>Math.round(clamp(x*sh,0,255))).join(',')})`;
    g.beginPath();f.v.forEach((v,i)=>{const q=P(v);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.closePath();g.fill();}
  return THUMB[k]=c2.toDataURL();}catch(e){return null;}};
const DIRTCSS=['background:linear-gradient(135deg,#8a8466,#9a9478)','background:radial-gradient(circle at 70% 80%,#4a3e30 0 30%,transparent 31%),linear-gradient(#9a9478 40%,#5e5444)','background:radial-gradient(circle at 30% 40%,#7a3e1c 0 22%,transparent 23%),radial-gradient(circle at 75% 70%,#6a3418 0 26%,transparent 27%),linear-gradient(#8a7a5e 30%,#4a3a2a)'];
EXTTABS['塗装']=()=>{const B=(attr,v,on,n,sm,ic,st)=>`<button class="it${on?' on':''}" data-${attr}="${v}"${st?` style="${st}"`:''}>${ic||''}${n}${sm?`<small>${sm}</small>`:''}</button>`,sw=(c,w)=>`<div class="sw" style="background:${c}${w?';width:'+w+'px':''}"></div>`;
  const furn=PB.tgt==='item',gearish=PB.tgt==='gear'||PB.tgt==='arm';
  let h=SEP('① 塗り')+['主色','副色','差し色'].map((n,q)=>B('pslot',q,paintSlot===q,n,paintSlot===q?'選択中':'タップ',sw(paintCols[q],26),'min-width:46px')).join('');
  // 色の一覧は小さなます目にまとめる（名前は指を置くと出る）
  h+=`<div class="it" style="display:grid;grid-template-columns:repeat(15,20px);grid-auto-rows:20px;gap:2px;padding:4px;cursor:default;width:auto;max-width:none;min-width:0">`+PCOLS.map(([c,n])=>`<button data-pcol="${c}" title="${n}" style="width:20px;height:20px;min-width:0;min-height:0;padding:0;border-radius:4px;background:${c};border:${paintCols[paintSlot]===c?'2px solid #ffd36a':'1px solid rgba(0,0,0,.45)'}"></button>`).join('')+`</div>`;
  h+=`<label class="it" style="min-width:46px"><input type="color" id="pColIn" value="${paintCols[paintSlot]}" style="width:30px;height:20px;border:0;padding:0;background:none">ほか</label>`;
  h+=SEP('配色')+SCHEMES.map(([n,a,b,c],q)=>B('psch',q,false,n,'',`<div class="sw" style="width:36px;background:linear-gradient(90deg,${a} 0 50%,${b} 50% 80%,${c} 80%)"></div>`,'min-width:58px')).join('');
  h+=SEP('模様')+Object.entries(PATTERNS).map(([p,n])=>B('ppat',p,(paintPat||'solid')===p,n,'',`<div class="sw" style="width:38px;${patCss(p)}"></div>`,'min-width:62px')).join('');
  h+=SEP('材質')+B('pmat','keep',PB.m==='keep','今のまま','質感を変えない','<div style="font-size:18px;line-height:24px">🔒</div>')+Object.entries(MATS).map(([m,n])=>{const ic=ptIcon(m);return B('pmat',m,PB.m===m,n,MATNEW.has(m)?'新しい':'',ic?`<img src="${ic}">`:'');}).join('');
  h+=SEP('汚れ')+B('pdirt',-1,PB.d<0,'今のまま','','<div style="font-size:16px;line-height:20px">🔒</div>','min-width:54px')+DIRTN.map((n,q)=>B('pdirt',q,(PB.d|0)===q,n,'',`<div class="sw" style="width:34px;${DIRTCSS[q]}"></div>`,'min-width:54px')).join('');
  h+=SEP('② 何に塗る')+Object.entries(PTGT).map(([k,[n,sm]])=>B('ptgt',k,PB.tgt===k,n,sm)).join('');
  const T=(n,sm,ic)=>`<button class="it${tool===ptTool()?' on':''}" data-ptdo="1"><div style="font-size:15px;line-height:18px;margin-bottom:2px">${ic||'🖌'}</div>${n}<small>${sm}</small></button>`;
  const ER=B('perase',1,PB.erase,'元の色','塗りを消す','<div class="sw" style="background:linear-gradient(135deg,#6a6c48 50%,#c89a2a 50%)"></div>');
  h+=SEP('③ 塗る');const t=PB.tgt;
  if(t==='wall')h+=boxBtn()+T(PB.erase?'元の色に戻す':'なぞって塗る','外壁・車台の側面')+`<button class="it" id="bPaintAll"><div class="sw" style="${patCss(paintPat)}"></div>全体に塗る<small>全部の階・装甲床も</small></button><button class="it" id="bPaintLv"><div class="sw" style="${patCss(paintPat)}"></div>${LVNAME(curLv)}だけ<small>この階・装甲床も</small></button>`+ER;
  else if(t==='bk')h+=T('塗る','ブロックをタップ')+B('pall','bk',false,'全部に塗る','貼った全部のブロック')+ER;
  else if(t==='ap')h+=T('塗る','壁はなぞる・ほかはタップ')+B('apall','all',false,'全部に塗る','壁・ブロック・装甲床の物')+ER;
  else if(t==='gear'){const what={track:'履帯',tire:'タイヤ',leg:'脚'}[gearKind()];h+=T('塗る',what+'をタップ・囲む')+B('gpt','pc',GPT==='pc','本体を塗る',what+'そのもの')+B('gpt','ac',GPT==='ac','装甲を塗る','付けた装甲')+B('gpall',1,false,'全部に塗る','全部の'+what)+ER;}
  else if(t==='arm')h+=T('塗る','腕をタップ・囲む')+B('agpt','pc',AGPT==='pc','本体を塗る','腕そのもの')+B('agpt','ac',AGPT==='ac','装甲を塗る','付けた装甲')+B('pall','arm',false,'全部に塗る','全部の腕')+ER;
  else if(t==='ends')h+=B('epaint','N',false,'バンパー','前')+B('epaint','C',false,'正面操縦席','全部の操縦室')+B('epaint','R',false,'後部','後ろ')+B('epaint','all',false,'全部に塗る','前と後ろ')+T('操縦席を1つ','タップした操縦室')+ER;
  else if(t==='item')h+=T('塗る','タップした物')+B('ipall','arm',false,'武装','砲塔・銃座・装置')+B('ipall','crane',false,'クレーン・採掘','クレーン・腕・ドリル')+B('ipall','cargo',false,'積荷','コンテナなど')+B('ipall','all',false,'全部の設置物','家具も含む')+ER;
  else h+=T(PB.erase?'装甲床を元に':'装甲床を塗る','ドラッグで囲む')+`<button class="it${tool==='horoPaint'?' on':''}" data-phoro="1"><div class="sw" style="${patCss('solid')}"></div>${PB.erase?'幌を元に':'幌を塗る'}<small>ドラッグで囲む</small></button>`+ER;
  h+=SEP('まとめて')+`<button class="it" data-pwhole="1"><div style="font-size:15px;line-height:18px;margin-bottom:2px">🚚</div>車両の外側を全部<small>家具は塗らない</small></button>`;
  const note=furn?'家具は色と汚れだけ塗れます（材質と模様は、武装・クレーン・採掘・積荷だけ）。':gearish?'足回りと腕は、色・模様・汚れを塗れます（材質は腕の武装（回転機関砲・大砲・ミサイルポッド）の先だけに付きます）。':(PB.tgt==='af'?'幌は布なので、材質と模様は付かず、主色と汚れになります。':'');
  return h+`<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:300px">①で色・模様・材質・汚れを選び、②で塗る物を選んで、③で塗ります。「今のまま」なら、材質と汚れは変わりません。${note}黒・灰色の金属やゴム、ガラス、灯りは塗りません。</div>`;};
{const _bp=buildPalette;buildPalette=function(){_bp();const pal=document.getElementById('pal');if(!pal||!PTAB())return;
  const re=(fn)=>{fn();PB.erase=false;ptSync();const tl=ptTool();if(tool!==tl&&!['horoPaint','horoReset'].includes(tool))pickTool(tl);buildPalette();};
  pal.querySelectorAll('[data-pcol]').forEach(b=>b.onclick=()=>re(()=>{paintCols[paintSlot]=b.dataset.pcol;paintSlot=(paintSlot+1)%3;}));
  pal.querySelectorAll('[data-pslot]').forEach(b=>b.onclick=()=>{paintSlot=+b.dataset.pslot;buildPalette();});
  pal.querySelectorAll('[data-psch]').forEach(b=>b.onclick=()=>re(()=>{const sc=SCHEMES[+b.dataset.psch];paintCols=[sc[1],sc[2],sc[3]];toast(`配色「${sc[0]}」にしました`);}));
  pal.querySelectorAll('[data-ppat]').forEach(b=>b.onclick=()=>re(()=>{paintPat=b.dataset.ppat;}));
  pal.querySelectorAll('[data-pmat]').forEach(b=>b.onclick=()=>re(()=>{PB.m=b.dataset.pmat;if(PB.m==='keep'){PB.d=-1;toast('今の材質と汚れを残したまま、色と模様だけを塗ります');}else if(PB.tgt==='item')toast('家具には材質は付きません（武装・クレーン・採掘・積荷に付きます）');else if(PB.tgt==='arm')toast('腕は、武装（回転機関砲・大砲・ミサイルポッド）の先だけに材質が付きます');else if(PB.tgt==='gear'||PB.tgt==='af')toast('いま選んでいる塗る物には材質は付きません');}));
  pal.querySelectorAll('[data-pdirt]').forEach(b=>b.onclick=()=>re(()=>{PB.d=+b.dataset.pdirt;}));
  {const ci=document.getElementById('pColIn');if(ci)ci.onchange=()=>re(()=>{paintCols[paintSlot]=ci.value;});}
  pal.querySelectorAll('[data-ptgt]').forEach(b=>b.onclick=()=>{PB.tgt=b.dataset.ptgt;ptSync();pickTool(ptTool());buildPalette();});
  pal.querySelectorAll('[data-ptdo]').forEach(b=>b.onclick=()=>{ptSync();pickTool(ptTool());buildPalette();});
  pal.querySelectorAll('[data-perase]').forEach(b=>b.onclick=()=>{PB.erase=!PB.erase;ptSync();pickTool(ptTool());buildPalette();toast(PB.erase?'塗った物をタップ（なぞる・囲む）すると、元の色に戻します':'塗りに戻しました');});
  pal.querySelectorAll('[data-phoro]').forEach(b=>b.onclick=()=>{ptSync();pickTool(PB.erase?'horoReset':'horoPaint');HOROSEL.c=PB.erase?null:paintCols[0];buildPalette();toast(PB.erase?'幌をドラッグで囲むと元の色に戻します':'幌をドラッグで囲むと、主色で塗ります');});
  pal.querySelectorAll('[data-gpt]').forEach(b=>b.onclick=()=>{GPT=b.dataset.gpt;ptSync();pickTool('gearPaint');buildPalette();});
  pal.querySelectorAll('[data-agpt]').forEach(b=>b.onclick=()=>{AGPT=b.dataset.agpt;ptSync();pickTool('armPaint');buildPalette();});
  // まとめて塗る（ブロック・腕）。ほかは今までのボタンの働き（色は ptSync で合わせてある）
  pal.querySelectorAll('[data-pall]').forEach(b=>b.onclick=()=>{if(!editable()){toast('改造は都市の中でだけできます');return;}ptSync();const w=b.dataset.pall;
    if(w==='bk'){if(!Array.isArray(CFG.bk)||!CFG.bk.length){toast('貼ったブロックがありません');return;}pushHist();const v=ptBrush();for(const o of CFG.bk)bkSetPaint(o,v);changed(true);toast(`ブロック${CFG.bk.length}個を${v?'塗りました':'元の色に戻しました'}`);}
    else if(w==='arm'){pushHist();if(armEdit('armpaint',-30,L+30,-30,W+30)){changed(true);toast('全部の腕を塗りました');}else toast('腕がありません');}buildPalette();});
  pal.querySelectorAll('[data-pwhole]').forEach(b=>b.onclick=()=>ptWhole());
  for(const id of['bPaintAll','bPaintLv']){const e=document.getElementById(id);if(e&&e.onclick){const f=e.onclick;e.onclick=()=>{ptSync();f();};}}
  pal.querySelectorAll('[data-epaint],[data-ipall],[data-gpall],[data-apall]').forEach(b=>{const f=b.onclick;if(f)b.onclick=()=>{ptSync();f();};});};}
// 足回り（履帯・タイヤ・脚）と腕を、本体も装甲も全部塗る（作者の指摘 2026-12-18：手足の装甲が全部で塗れなかった）
function ptGearAll(v){const set=o=>{for(const k of['pc','ac']){if(v)o[k]=ptKeep(v,o[k]);else delete o[k];}};
  if(gearKind()==='track'){tracksToCustom();if(Array.isArray(CFG.tracks))CFG.tracks.forEach(set);}
  if(tireMode()){const c=tireCfg(),P=c.P?c.P.slice():tireStdCells();P.forEach(set);CFG.tires={on:true,t:c.t,P,lift:c.lift,hb:c.hb};}
  if(legMode()){const c=legCfg(),P=c.P?c.P.slice():legStdCells();P.forEach(set);CFG.legs=Object.assign({on:true},c,{P});}
  if(CFG.arms&&Array.isArray(CFG.arms.P))CFG.arms.P.forEach(set);}
// 車両の外側を全部（外壁・装甲床・ブロック・付けた物・前後・機械の設置物・腕・いまの足回り）を、いまの塗りで塗る。家具は塗らない
function ptWhole(){if(!editable()){toast('改造は都市の中でだけできます');return;}if(!confirm('車両の外側を全部、いまの塗りで塗りますか？（「↶ 戻す」で元に戻せます）'))return;ptSync();
  const e=document.getElementById('bPaintAll');const v=ptBrush();if(PB.tgt==='wall'&&e&&e.onclick)e.onclick();else{const t0=PB.tgt;PB.tgt='wall';ptSync();buildPalette();const e2=document.getElementById('bPaintAll');if(e2&&e2.onclick)e2.onclick();PB.tgt=t0;ptSync();}
  if(Array.isArray(CFG.bk))for(const o of CFG.bk)bkSetPaint(o,v);
  if(Array.isArray(CFG.bs))for(const s of CFG.bs){if(v)s.pc=ptKeep(v,s.pc);else delete s.pc;}
  if(CFG.wpc||ARM){const w={},w0=CFG.wpc||{};for(const M of[ARM,ATT])M.forEach((m,k)=>m.forEach((x,key)=>{const q=k+'|'+key;w[q]=ptKeep(v,w0[q]);}));CFG.wpc=v?w:{};}
  const e0=CFG.endc||{};CFG.endc={};for(const K of['N','C','R'])CFG.endc[K]=ptKeep(v,e0[K])||null;for(const it of items)if(it.cpc){const n=v&&typeof v==='object'&&(v.m==='keep'||v.d<0)?ptKeep(v,it.cpc):null;if(n)it.cpc=n;else delete it.cpc;}
  for(const it of items){if(!itemMachine(it))continue;if(v)it.pc=ptKeep(v,it.pc);else delete it.pc;}
  ptGearAll(v);
  if(Array.isArray(CFG.horo))for(const r of CFG.horo){if(!v){delete r.c;delete r.dd;delete r.pp;continue;}r.c=ptHex(v);if(PB.d>0)r.dd=PB.d;else if(!PB.d)delete r.dd;if(typeof v==='object'&&v.p&&v.p!=='solid')r.pp={c:v.c.slice(),p:v.p};else delete r.pp;}
  changed(true);buildPalette();toast('車両の外側を全部塗りました（家具はそのまま）');}
function preApply(it){const d=ITEMS[it.t];if(!d)return it;
  if(PRE.ox)it.ox=PRE.ox;if(PRE.oz)it.oz=PRE.oz;if(PRE.oy){const y=clamp(PRE.oy,-1,oyMax(it));if(y)it.oy=y;}if(PRE.sc!==1)it.sc=PRE.sc;
  if(PRE.ry&&!d.turn)it.ry=PRE.ry;if(PRE.el&&elevOK(it))it.el=PRE.el;return it;}
function preHtml(){const k=pending&&pending.kind==='item'?pending.t:tool,d=ITEMS[k];if(!d)return'';const r=pending&&pending.kind==='item'?pending.r:rotNext,a=pending&&pending.kind==='item'?pending.a||0:rotNextA||0;
  let h=`<div class="ahd" style="color:var(--ac)">置く前の調整：${d.name}（これから置く物に使います）</div>`;
  if(d.turn)h+=`<div class="ahd">向き（いま ${(a*15)%360}°）</div>`+SB('pa:1','⟲','左へ','15°')+SB('pa:23','⟳','右へ','15°')+SB('pa:6','⤺','左へ','90°')+SB('pa:18','⤻','右へ','90°')+SB('pa0','↺','元の向き','0°');
  else h+=`<div class="ahd">回す（90°ずつ・置くマスも回る）</div>`+SV('向き',['前','右','後ろ','左'][r&3])+SB('pr:-1','⟲','左へ','90°')+SB('pr:1','⟳','右へ','90°')+SB('pr0','↺','最初の向き','前')
    +'<div class="ahd">細かい向き（見た目だけ）</div>'+SV('向き',(PRE.ry<0?'+':'')+(-PRE.ry||0)+'°')+SB('pry:45','⤺','左へ','45°')+SB('pry:15','⟲','左へ','15°')+SB('pry:-15','⟳','右へ','15°')+SB('pry:-45','⤻','右へ','45°')+SB('pry0','↺','最初に','0°');
  if(d.wsz&&!document.querySelector('#adjBody [data-wsz]'))h+='<div class="ahd">大きさ</div>'+[1,2,3].map(z=>SB('pwz:'+z,['▫','◻','⬜'][z-1],WSZN[z],null,WEAPSZ===z)).join('');
  if(elevOK({t:k}))h+=`<div class="ahd">${d.turn&&d.turn.fn?'腕の先の角度':'砲身の角度'}（上げ下げ）</div>`+SV('角度',(PRE.el>0?'+':'')+PRE.el+'°')+SB('pel:5','▲','上げる','5°')+SB('pel:-5','▼','下げる','5°')+SB('pel0','↺','最初に','0°');
  h+=`<div class="ahd">細かく動かす（${SELSTEP}mずつ・見た目だけ）</div>`+SB('pf:1,0','↑','前へ',fmtm(PRE.ox*FRONT))+SB('pf:-1,0','↓','後ろへ',null)+SB('pf:0,-1','←','左へ',fmtm(-PRE.oz*FRONT))+SB('pf:0,1','→','右へ',null)+SB('pf0','↺','最初に',null);
  const ymax=oyMax({t:k});h+=`<div class="ahd">高さ（−1〜＋${ymax}m）</div>`+SV('高さ',fmtm(PRE.oy)||'0m')+SB('py:-1','⇊','下げる','1m')+SB('py:-0.125','↓','下げる','0.125m')+SB('py:0.125','↑','上げる','0.125m')+SB('py:1','⇈','上げる','1m')+SB('py0','↺','最初に','0m');
  h+=SCROW('psc',PRE.sc);
  if(d.tiers)h+='<div class="ahd">見た目</div>'+FTIERS.map(t=>SB('pt:'+t,'',(t+2)+' '+FTIERN[t],null,(PRE.tier==null?1:PRE.tier)===t)).join('');
  if(d.lc)h+='<div class="ahd">灯りの色</div>'+Object.entries(LCOLS).map(([q,[n]])=>SB('plc:'+q,'',n,null,lampCol===q)).join('');
  return h+'<div class="ahd">　</div>'+SB('p0','↺','全部を元に','向き・位置・高さ・倍率');}
function preClick(v){const d=ITEMS[pending&&pending.kind==='item'?pending.t:tool];if(!d)return;
  if(v==='pr0'){rotNext=0;if(pending&&pending.kind==='item')pendTurn(0);}
  else if(v==='pry0')PRE.ry=0;else if(v==='pel0')PRE.el=0;else if(v==='pf0'){PRE.ox=0;PRE.oz=0;}else if(v==='py0')PRE.oy=0;else if(v==='ps1')PRE.sc=1;
  else if(v.startsWith('pr:')){const n=+v.slice(3);rotNext=(rotNext+(n<0?3:1))&3;if(pending&&pending.kind==='item')pendTurn((pending.r+(n<0?3:1))&3);}
  else if(v.startsWith('pa')){if(v==='pa0')rotNextA=0;else rotNextA=((rotNextA||0)+ +v.slice(3))%24;if(pending&&pending.kind==='item')pending.a=rotNextA;}
  else if(v.startsWith('pry:')){let a=PRE.ry+ +v.slice(4);a=((a+180)%360+360)%360-180;PRE.ry=a;}
  else if(v.startsWith('pwz:')){WEAPSZ=+v.slice(4);if(pending&&pending.kind==='item'){const [fw,fd]=fp({t:pending.t,r:pending.r,sz:WEAPSZ});pending.i=clamp(pending.i,0,Math.max(0,L-fw));pending.j=clamp(pending.j,0,Math.max(0,W-fd));}}
  else if(v.startsWith('pel:'))PRE.el=clamp(PRE.el+ +v.slice(4),-30,60);
  else if(v.startsWith('pf:')){const [a,c]=v.slice(3).split(',').map(Number);PRE.ox=r3(clamp(PRE.ox+a*FRONT*SELSTEP,-2,2));PRE.oz=r3(clamp(PRE.oz+c*FRONT*SELSTEP,-2,2));}
  else if(v.startsWith('py:'))PRE.oy=clamp(Math.round((PRE.oy+ +v.slice(3))*8)/8,-1,12);
  else if(v.startsWith('psc:'))PRE.sc=v==='psc:r'?1:r3(clamp((PRE.sc||1)+ +v.slice(4),.1,5));
  else if(v==='ps+'||v==='ps-'){let i=SELSC.indexOf(PRE.sc);if(i<0)i=4;PRE.sc=SELSC[clamp(i+(v==='ps+'?1:-1),0,SELSC.length-1)];}
  else if(v.startsWith('pt:'))PRE.tier=+v.slice(3);
  else if(v.startsWith('plc:'))lampCol=v.slice(4);
  else if(v==='p0'){Object.assign(PRE,{ox:0,oy:0,oz:0,sc:1,ry:0,el:0});rotNextA=0;if(pending&&pending.kind==='item')pending.a=0;}
  buildPalette();}
function bkRotV(v,k,a){const c=Math.cos(a),s=Math.sin(a),d=v3.dot(k,v),x=v3.cross(k,v);return[0,1,2].map(i=>v[i]*c+x[i]*s+k[i]*d*(1-c));}
// 垂直に回す軸：横の面なら面に沿った水平の線、屋根・底の面ならブロックの横の向きを水平にした線
function bkTiltAx(B){const n=norm(B.n);if(Math.abs(n[1])<0.9)return norm(v3.cross([0,1,0],n));const t=norm(B.t);const h=[t[0],0,t[2]];return Math.hypot(h[0],h[2])>0.1?norm(h):[1,0,0];}
// ax：'y'＝水平（上から見て左右に回す）、'x'＝垂直（起こす・倒す）。ブロックの真ん中を軸に回す
function bkRot2(B,ax,deg){const a=deg*Math.PI/180,k=ax==='y'?[0,1,0]:bkTiltAx(B),n=norm(B.n),h=(B.h||0)/2;
  const c=[0,1,2].map(i=>B.o[i]+n[i]*h);const n2=norm(bkRotV(n,k,a)),t2=norm(bkRotV(norm(B.t),k,a));
  B.n=n2.map(r3);B.t=t2.map(r3);B.o=[0,1,2].map(i=>r3(c[i]-n2[i]*h));}

/* ---- 部屋の中の物は天井を突き抜けない（作者の希望 2026-12-16）：高さ・倍率を天井の下に収まるまで自動で下げる ---- */

function itemH0(o){const k=[o.t,o.tier,o.sz,o.el,o.n].join('|');if(H0C[k]!=null)return H0C[k];
  const P=[],sc=CRANES.slice(),rl=ROTSINK?ROTSINK.length:0;let h=0;
  try{buildItemParts({id:-9,t:o.t,i:0,j:0,r:0,lv:0,tier:o.tier,sz:o.sz,el:o.el,n:o.n},P);let my=-1e9;for(const p of P)if(p.faces)for(const f of p.faces)for(const v of f.v)my=Math.max(my,v[1]);h=Math.max(0,my-lvY(0));}catch(e){}
  CRANES.length=0;CRANES.push(...sc);if(ROTSINK)ROTSINK.length=rl;return H0C[k]=h;}
// 天井に当たるなら、まず上げた高さを下げ、それでも当たれば倍率を下げる。変えたら true
// 上げる・大きくするのを天井が止めたとき、押す前の高さと倍率に戻す（高さだけ下がって残らないように）
function itBack(its,A){its.forEach((o,n)=>{const[y,z]=A[n];if(y)o.oy=y;else delete o.oy;if(z!==1)o.sc=z;else delete o.sc;});changed(true);}
function fitCeil(o){if(!ceilOn(o))return false;if(rhFlex(o)&&ceilLim(o.lv||0,tilesOf(o))<LH-CEILGAP-1e-6)return false;const h0=itemH0(o);if(h0<=0.05)return false;const lim=ceilLim(o.lv||0,tilesOf(o)),sc=o.sc||1;let oy=o.oy||0;
  if(oy+h0*sc<=lim+1e-6)return false;
  if(oy>0)oy=Math.max(0,Math.floor((lim-h0*sc)*8)/8);
  let s=sc;if(oy+h0*s>lim+1e-6){const f=(lim-oy)/h0,ok=SELSC.filter(v=>v<=f+1e-6);s=ok.length?ok[ok.length-1]:Math.max(0.25,Math.floor(f*20)/20);}
  if(oy)o.oy=oy;else delete o.oy;if(Math.abs(s-1)>1e-6)o.sc=s;else delete o.sc;return true;}

// 車両を切り替えたときの画面の状態（選んだ物・置く前の調整・向き・道具・貼ったばかりのブロックなど）も初めに戻す
function vehUiReset(){try{selSet.clear();selRect=null;SELB=null;if(typeof SELG!=='undefined')SELG=null;pending=null;paint=null;hoverTile=null;BKLAST=null;
  Object.assign(PRE,{ox:0,oy:0,oz:0,sc:1,ry:0,el:0,tier:null});rotNext=0;rotNextA=0;WEAPSZ=1;BKS.r=0;BKS.yr=0;BKS.xr=0;tool='select';
  for(const k of Object.keys(H0C))delete H0C[k];if(typeof showSel==='function')showSel();}catch(e){console.error(e);}}
function afPick(sx,sy){const [O,D]=bkRay(sx,sy);let best=null;for(const p of AFPARTS){const h=rayHit([p],O,D);if(h&&(!best||h.t<best.t)){best=h;best.k=p.af;}}return best;}
// 付けた所に装甲床がまだあるか、面をたどり直す（無ければ描かない）
function afSpot(s){const N=norm(s.N),o=[s.P[0]+N[0]*0.5,s.P[1]+N[1]*0.5,s.P[2]+N[2]*0.5],D=N.map(x=>-x);let best=null;
  for(const p of AFPARTS){if(p.af!==s.k)continue;const h=rayHit([p],o,D);if(h&&(!best||h.t<best.t))best=h;}return best&&best.t<0.8?{P:best.P,N:norm(best.n)}:null;}
function afsAll(){if(!Array.isArray(CFG.bs))return;CFG.bs.forEach((s,q)=>{if(!s.af)return;const sp=afSpot(s);if(!sp)return;const ps=bsBuild(s,sp.P,sp.N,null);for(const p of ps){p.lvk=s.k;p.bsq=q;VS_BK.push(p);}BSW.push({q,P:sp.P,N:norm(sp.N)});});}
function snapHit(h,parts){if(!h)return h;const N=norm(h.n),H=[h.P[0]+L/2,h.P[1]-FY,h.P[2]+W/2],G=v=>Math.round(v/SNSTEP())*SNSTEP();let dir;
  // 壁のように立った面（斜めの面も）：高さを必ず基準点にそろえ、横はより面に沿った向きをそろえて、水平に面へ当て直す
  if(Math.abs(N[1])<0.7){const l=Math.hypot(N[0],N[2]),Nh=[N[0]/l,0,N[2]/l];H[1]=G(H[1]);const a=Math.abs(Nh[0])<Math.abs(Nh[2])?0:2;H[a]=G(H[a]);dir=Nh;}
  // 屋根や上の面のように寝た面：前後・左右をそろえて、上下に面へ当て直す
  else{H[0]=G(H[0]);H[2]=G(H[2]);dir=[0,Math.sign(N[1]),0];}
  const Q=[H[0]-L/2,H[1]+FY,H[2]-W/2],O=v3.add(Q,v3.mul(dir,0.5)),r=parts&&parts.length?rayHit(parts,O,dir.map(x=>-x)):null;
  if(r&&r.t<1.0)return Object.assign({},h,{P:r.P,n:r.n});
  const dn=v3.dot(dir,N);if(Math.abs(dn)<0.2)return h;const t=v3.dot(v3.sub(h.P,Q),N)/dn;return Object.assign({},h,{P:v3.add(Q,v3.mul(dir,t))});}
function bodyParts(){const ps=VS.base.concat(VS.hpx||[]);for(const g of VS.lv)ps.push(...g.nw,...g.wf,...g.pf);return ps;}
function bodyHit(sx,sy){const [O,D]=bkRay(sx,sy);return rayHit(bodyParts(),O,D);}
function wlLv(P){return clamp(Math.floor((P[1]-FY+0.05)/LH),-1,NLV-1);}
function wlNew(h,E,keep){const s=Object.assign({wl:1,P:h.P.map(r3),N:norm(h.n).map(r3),e:keep&&keep.e||tool},keep||{});if(!keep){if(E.layer==='att'&&ATTS[E.st].light)s.lc=lampCol;if(E.layer==='arm'){s.hl=armHl;if(E.st==='sponson')s.sz=SPSZ;}}return s;}
function wlAddAt(h,E){h=snapHit(h,bodyParts());CFG.bs=Array.isArray(CFG.bs)?CFG.bs:[];if(CFG.bs.length>=400){toast('表面の部品は400までです');return false;}CFG.bs.push(wlNew(h,E));return true;}
function wlMirrorHit(h){const O=[h.P[0],h.P[1],-h.P[2]],N=[h.n[0],h.n[1],-h.n[2]],o=v3.add(O,v3.mul(N,0.6)),D=N.map(x=>-x);const r=rayHit(bodyParts(),o,D);return r&&r.t<1.2?r:null;}
function wlsAll(){if(!Array.isArray(CFG.bs))return;CFG.bs.forEach((s,q)=>{if(!s.wl||!s.P||!s.N)return;const ps=bsBuild(s,s.P,norm(s.N),null);const lvk=wlLv(s.P);for(const p of ps){p.lvk=lvk;p.bsq=q;VS_BK.push(p);}BSW.push({q,P:s.P,N:norm(s.N)});});}
function afAddAt(h,E){h=snapHit(h,afFaceParts(h.k));const s={af:1,k:h.k,P:h.P.map(r3),N:norm(h.n).map(r3),e:tool};if(E.layer==='att'&&ATTS[E.st].light)s.lc=lampCol;if(E.layer==='arm'){s.hl=armHl;if(E.st==='sponson')s.sz=SPSZ;}
  CFG.bs=Array.isArray(CFG.bs)?CFG.bs:[];if(CFG.bs.length>=400){toast('表面の部品は400までです');return false;}CFG.bs.push(s);return true;}
function afMirrorHit(h){const O=[h.P[0],h.P[1],-h.P[2]],N=[h.n[0],h.n[1],-h.n[2]],o=v3.add(O,v3.mul(N,0.6)),D=N.map(x=>-x);let best=null;
  for(const p of AFPARTS){const r=rayHit([p],o,D);if(r&&(!best||r.t<best.t)){best=r;best.k=p.af;}}return best&&best.t<1.2?best:null;}
function apAll(g){if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();let n=0;
  if(g!=='bs'){CFG.wpc=Object.assign({},CFG.wpc||{});for(let k=0;k<NLV;k++){const keys=new Set([...(ARM[k]||new Map()).keys(),...(ATT[k]||new Map()).keys(),...(SKIN[k]||new Map()).keys()]);for(const key of keys){if(!apHas(k,key))continue;if(APC)CFG.wpc[k+'|'+key]=ptKeep(APC,CFG.wpc[k+'|'+key]);else delete CFG.wpc[k+'|'+key];n++;}}}
  if(g!=='wall'&&Array.isArray(CFG.bs))for(const s of CFG.bs){if(APC)s.pc=ptKeep(APC,s.pc);else delete s.pc;n++;}
  if(!n){toast('装甲・灯り・装置がありません');return;}changed(true);buildPalette();toast(`${n}か所を${APC?'塗りました':'元の色に戻しました'}`);}
// 車内を見るとき、部屋の手前と上にかぶる物を、手前の壁と同じ高さで切り取る（作者の指示 2026-12-26）。st＝1：部屋の中にある物は残す（回る部品・車体の前後）。選ぶときの当たりは js/in-cut.js
function inCut(VM,st,f){if(mode!=='in'||CBREC||curLv>=MAXLV){f();return;}limbClip(VM,true,st?3:2);try{f();}finally{limbClip(VM,false);}}
function limbClip(VM,on,kind){if(!gl||!PM)return;
  if(!on){for(const P of[PM,PL])if(P&&P.u.uClip){gl.useProgram(P.p);gl.uniform1f(P.u.uClip,0);}return;}
  const w=L+2,h=(W+2)*NLV,d=new Uint8Array(w*h);for(let k=0;k<NLV;k++)for(let j=0;j<W;j++)for(let i=0;i<L;i++)if(isRoom(k,i,j))d[(k*(W+2)+j+1)*w+i+1]=Math.round(255*roomH(k,i,j)/CABH);
  if(!ROOMTEX)ROOMTEX=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,ROOMTEX);
  // 部屋の形が変わったときだけ送る。前は脚と腕を描くたびに毎コマ作り直していて、iPad で外側の編集を開いたままにすると落ちる原因になりえた（作者の報告 2026-12-27）
  if(ROOMW!==w||!ROOMD||ROOMD.length!==d.length||d.some((v,i)=>v!==ROOMD[i])){ROOMW=w;ROOMD=d;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);}
  gl.activeTexture(gl.TEXTURE0);
  // 車体の行列（回転＋移動）の逆
  const m=VM,I=M4.id();for(let r=0;r<3;r++)for(let c=0;c<3;c++)I[c*4+r]=m[r*4+c];for(let r=0;r<3;r++)I[12+r]=-(I[r]*m[12]+I[4+r]*m[13]+I[8+r]*m[14]);
  for(const P of[PM,PL]){const u=P&&P.u;if(!u||!u.uClip)continue;gl.useProgram(P.p);gl.uniform1i(u.uRoom,3);gl.uniformMatrix4fv(u.uVInv,false,I);gl.uniform4fv(u.uRG,[L,W,NLV,FY]);gl.uniform2fv(u.uRH,[LH,CABH]);gl.uniform1f(u.uClip,kind||1);if(u.uCE)gl.uniform4f(u.uCE,I[0]*eye[0]+I[4]*eye[1]+I[8]*eye[2]+I[12],I[1]*eye[0]+I[5]*eye[1]+I[9]*eye[2]+I[13],I[2]*eye[0]+I[6]*eye[1]+I[10]*eye[2]+I[14],curLv);}}

// ---- 脚の付け根：首の筒の長さ・胴体からの箱桁（作者の希望 2026-12-16） ----
function lgSx(l){const m=M4.id();m[0]=l;return m;}
// a→b へ伸ばす角材（太さ th×tw）
function lgBeamM(a,b,th,tw){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],Ln=Math.hypot(...d)||1e-3,x=d.map(v=>v/Ln);let u=Math.abs(x[1])<.9?[0,1,0]:[1,0,0];
  const z=norm([x[1]*u[2]-x[2]*u[1],x[2]*u[0]-x[0]*u[2],x[0]*u[1]-x[1]*u[0]]);u=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  return new Float32Array([x[0]*Ln,x[1]*Ln,x[2]*Ln,0,u[0]*th,u[1]*th,u[2]*th,0,z[0]*tw,z[1]*tw,z[2]*tw,0,a[0],a[1],a[2],1]);}
function legStrut(VM,G,M,x,y,q,s,po){const f=G.f,h=.42*f,y0=G.under?y+G.drop-.05:y,y1=y0+G.rh,z0=q.z,z1=q.z+s*(G.ro+(G.under?0:G.out*.3)),P=p=>lgPt(VM,p);
  // 胴体に留めた板
  drawMesh(M.pad,M4.mul(VM,M4.mul(M4.tr(x,y0,z0+s*.02),M4.ry(s>0?0:Math.PI))),po);
  for(const dx of[-.45*f,.45*f])for(const dy of[-h,h]){drawMesh(M.beam,lgBeamM(P([x+dx,y0+dy,z0]),P([x+dx,y1+dy,z1]),.16*f,.16*f),po);}
  // 斜めの筋かいと警告の縞
  drawMesh(M.beam,lgBeamM(P([x,y0-h,z0]),P([x,y1+h,z1]),.12*f,.12*f),po);
  if(G.ro>0.6)drawMesh(M.stripe,lgBeamM(P([x-.5*f,y0+h+.09*f,z0]),P([x-.5*f,y1+h+.09*f,z1]),.03*f,.06*f),po);}
// 筒のまわりに置く板（x0〜x1、半径 ra〜rb は根元・先で変えられる、角度 ang、幅 hw）
function slvPlate(P,x0,x1,ra0,rb0,ra1,rb1,ang,hw0,hw1,col){const c=Math.cos(ang),s=Math.sin(ang),pt=(x,rad,t)=>[x,rad*c-t*s,rad*s+t*c];
  const V=[pt(x0,ra0,-hw0),pt(x0,ra0,hw0),pt(x0,rb0,hw0),pt(x0,rb0,-hw0),pt(x1,ra1,-hw1),pt(x1,ra1,hw1),pt(x1,rb1,hw1),pt(x1,rb1,-hw1)];
  const ref=[(x0+x1)/2,((ra0+rb0+ra1+rb1)/4)*c,((ra0+rb0+ra1+rb1)/4)*s],F=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[1,5,6,2],[0,3,7,4]];
  P.push(partOf(F.map(q=>polyFace(q.map(i=>V[i]),col,ref))));}
function slvRing(P,x0,x1,r0,r1,n,col){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,hw=Math.tan(Math.PI/n)*r1*1.02;slvPlate(P,x0,x1,r0,r1,r0,r1,a,hw*r0/r1,hw*r0/r1,col);}}function slvMesh(k,len,w){const key=k+len.toFixed(2)+w.toFixed(2)+ARMSTD+ARLITE;if(SLVM[key])return SLVM[key];const P=[];if(ARMSTD&&arSlv[k])armSlvP(P,k,len,w/2);else SLV[k].f(P,len,w/2,SLVC);return SLVM[key]=fillMesh(mkMesh(),P,{});}

// ---- ハサミの根元のふくらみ（手のひら）にも、袖の装甲と同じ種類の装甲を沿わせて付ける（作者の指示 2026-12-16） ----
// まっすぐな筒の形で作ってから、手のひらの断面（中心・向き・幅・厚み）に合わせて曲げる
function palmArmorMesh(ks,palm,out){const N=palm.length,seg=[0];for(let i=1;i<N;i++)seg.push(seg[i-1]+Math.hypot(palm[i].c[0]-palm[i-1].c[0],palm[i].c[1]-palm[i-1].c[1]));
  const Lp=Math.max(0.05,seg[N-1]),R=palm.reduce((a,q)=>a+Math.max(q.w,q.h),0)/N,P=[];
  if(ARMSTD&&arSlv[ks])armSlvP(P,ks,Lp,R);else if(ARMSTD&&arGear[ks])armGearP(P,ks,Lp,2*R,-1);else if(SLV[ks])SLV[ks].f(P,Lp,R,SLVC);else endsDraw(gearOps('LA',ks),P,(a,y,b)=>[a*Lp,y*2*R,b*2*R],2*R);
  const at=x=>{const d=clamp(x,0,1)*Lp*0.94+Lp*0.03;let i=0;while(i<N-2&&seg[i+1]<d)i++;const k=clamp((d-seg[i])/((seg[i+1]-seg[i])||1),0,1),a=palm[i],b=palm[i+1],L=(u,v)=>u*(1-k)+v*k;
    const t=norm([L(a.t[0],b.t[0]),L(a.t[1],b.t[1]),0]);return{c:[L(a.c[0],b.c[0]),L(a.c[1],b.c[1]),0],t,n:[-t[1],t[0],0],w:L(a.w,b.w),h:L(a.h,b.h)};};
  // 手のひらより一回り大きく（1.18倍）付け、筒より外へ出る分は6割にする（作者の指示 2026-12-16：本体より大きく）
  const map=v=>{const s=at(v[0]/Lp),rho=Math.hypot(v[1],v[2])/R,q=rho>1?(1+(rho-1)*0.6)/rho:1,fy=s.w*1.18/R*q,fz=s.h*1.18/R*q;return[s.c[0]+s.n[0]*v[1]*fy,s.c[1]+s.n[1]*v[1]*fy,v[2]*fz];};
  // 長い板は、手のひらの曲がりに沿うように、曲げる前に長さの向きで切り分ける（切らないと、板だけ真っすぐで鋲が浮く）
  if(ARMSTD){const K=9,cut=(v,x,s)=>{const o=[];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],da=(a[0]-x)*s,db=(b[0]-x)*s;if(da>=0)o.push(a);if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);o.push([x,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}return o;};
    for(const p of P)p.faces=p.faces.flatMap(f=>{let x0=1e9,x1=-1e9;for(const v of f.v){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);}if(x1-x0<Lp*.14)return[f];const o=[];for(let k=Math.floor(x0/Lp*K);k<x1/Lp*K;k++){const v=cut(cut(f.v,k*Lp/K,1),(k+1)*Lp/K,-1);if(v.length<3)continue;const fc=[0,1,2].map(q=>v.reduce((a,b)=>a+b[q],0)/v.length);o.push(Object.assign({},f,{v,fc}));}return o.length?o:[f];});
    // ハサミ以外の先端は胴が太いので、広い板を縦・横にも切り分ける（板の中ほどの鋲や留め具が浮かないように）
    if(out)for(const ax of[1,2]){const st=R*.45,ct=(v,x,s)=>{const o=[];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],da=(a[ax]-x)*s,db=(b[ax]-x)*s;if(da>=0)o.push(a);if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);o.push([0,1,2].map(q=>a[q]+(b[q]-a[q])*t));}}return o;};
      for(const p of P)p.faces=p.faces.flatMap(f=>{let x0=1e9,x1=-1e9;for(const v of f.v){x0=Math.min(x0,v[ax]);x1=Math.max(x1,v[ax]);}if(x1-x0<st*1.4)return[f];const o=[];for(let k=Math.floor(x0/st);k<x1/st;k++){const v=ct(ct(f.v,k*st,1),(k+1)*st,-1);if(v.length<3)continue;const fc=[0,1,2].map(q=>v.reduce((a,b)=>a+b[q],0)/v.length);o.push(Object.assign({},f,{v,fc}));}return o.length?o:[f];});}}
  for(const p of P){p.faces=p.faces.map(f=>{const s=at(f.fc[0]/Lp),v=f.v.map(map);let n=[0,0,0];
      for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);}n=norm(n);
      const g=[s.t[0]*f.n[0]+s.n[0]*f.n[1],s.t[1]*f.n[0]+s.n[1]*f.n[1],f.n[2]];if(n[0]*g[0]+n[1]*g[1]+n[2]*g[2]<0)n=[-n[0],-n[1],-n[2]];
      const fc=[0,0,0];v.forEach(q=>{fc[0]+=q[0]/v.length;fc[1]+=q[1]/v.length;fc[2]+=q[2]/v.length;});return Object.assign({},f,{v,n,fc,s:shadeOf(n)});});
    let cx=0,cy=0,cz=0;p.faces.forEach(f=>{cx+=f.fc[0];cy+=f.fc[1];cz+=f.fc[2];});const k=p.faces.length||1;p.cx=cx/k;p.cy=cy/k;p.cz=cz/k;}
  if(out){out.push(...P);return null;}return fillMesh(mkMesh(),P,{});}
function tcLoc(){if(TC.loc)return TC.loc;const c0=MAPS/2;let best=null;
  for(let r=0;r<12&&!best;r++)for(let a=0;a<Math.max(1,r*8)&&!best;a++){const t=a/Math.max(1,r*8)*Math.PI*2,x=c0+Math.cos(t)*r*1400,z=c0+Math.sin(t)*r*1400;
    if(x<600||z<600||x>MAPS-600||z>MAPS-600)continue;if(crtR(x,z)<CRT.zone+1500||crtR(x,z)>CRT.foot-1500)continue;if(MAP.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+700))continue;if(sitesNear(x,z,500).length)continue;best={x0:x-TC.LEN/2,z0:z-TC.WID/2};}
  TC.loc=best||{x0:c0-TC.LEN/2,z0:c0-TC.WID/2};TC.hb=rawH(TC.loc.x0+TC.LEN/2,TC.loc.z0+TC.WID/2);return TC.loc;}
// 試験場の中の高さ（u,v は試験場の角からの位置 m）
function tcH(u,v){const k=TC.kind,e=smooth01(Math.min(u,v,TC.LEN-u,TC.WID-v)/TC.E); // 端の12mは平らにして、反対の端へ戻っても段差がない
  if(k==='flat')return 0;
  if(k==='fine')return e*(fbm(u/2.2,v/2.2,81,2)*0.28+fbm(u/0.9,v/0.9,83,1)*0.1);
  if(k==='steep'){const tri=(x,a,deg,top)=>{const r=top/Math.tan(deg*Math.PI/180),fl=7;return x<a||x>a+r+fl+22?0:x<a+r?(x-a)/r*top:x<a+r+fl?top:top*(1-(x-a-r-fl)/(22-0));};return Math.min(1,e*2)*(tri(u,TC.E+6,25,6)+tri(u,TC.E+56,35,7)+tri(u,TC.E+102,45,7));}
  if(k==='mud')return e*(fbm(u/6,v/6,85,2)*0.25-0.15);
  if(k==='slope'){ // 横に並ぶ山：10°・20°・30°の上り坂と下り坂（頂上は平ら）
    const hill=(x,a,deg,top)=>{const run=top/Math.tan(deg*Math.PI/180),fl=6;if(x<a||x>a+run*2+fl)return 0;if(x<a+run)return (x-a)/run*top;if(x<a+run+fl)return top;return top*(1-(x-a-run-fl)/run);};
    return e*(hill(u,TC.E+4,10,3)+hill(u,TC.E+50,20,4)+hill(u,TC.E+86,30,4.5));}
  if(k==='big'){let h=0;const R=rng(4242);for(let q=0;q<70;q++){const cx=TC.E+R()*(TC.LEN-TC.E*2),cz=TC.E+R()*(TC.WID-TC.E*2),r=2.5+R()*4.5,hh=(R()<0.25?-1:1)*(0.6+R()*1.9),d=Math.hypot(u-cx,v-cz);
      if(d<r)h+=hh*(0.5+0.5*Math.cos(d/r*Math.PI));}return e*h;}
  return 0;}
function tcIn(x,z){if(!TC.loc||!BUILDMODE)return false;const u=x-TC.loc.x0,v=z-TC.loc.z0;return u>=0&&v>=0&&u<=TC.LEN&&v<=TC.WID;}
function mudSink(){return TC.kind==='mud'&&tcIn(VEH.x,VEH.z)?0.55+0.15*Math.sin(ANIMT/0.7):0;}
// 試験場の細かい地面（0.8m間隔）。外周に黄色と黒の縞、泥地は濡れた茶色
function courseArrays(){const L0=TC.loc,S=0.8,x0=L0.x0-TC.M,z0=L0.z0-TC.M,NX=Math.round((TC.LEN+TC.M*2)/S),NZ=Math.round((TC.WID+TC.M*2)/S);
  const H=new Float32Array((NX+1)*(NZ+1));for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)H[j*(NX+1)+i]=groundH(x0+i*S,z0+j*S)+0.02;
  const T=new Float32Array(NX*NZ*6*STRIDE);let o=0;const mud=TC.kind==='mud';
  const col=(x,z,ny)=>{const u=x-L0.x0,v=z-L0.z0;let c=[176,138,98];
    if(u>=0&&v>=0&&u<=TC.LEN&&v<=TC.WID){c=mud?[92+vnoise(u*0.4,v*0.4,9)*10,70,48]:[184,148,106];if(!mud&&(Math.round(u)%10===0||Math.round(v)%10===0))c=[168,134,96];
      if(u<1||v<1||u>TC.LEN-1||v>TC.WID-1)c=Math.floor((u+v)/3)%2?[220,180,40]:[40,38,34];}
    const sh=0.78+0.22*ny;return c.map(q=>q/255*sh);};
  const put=(i,j,n)=>{const q=j*(NX+1)+i,x=x0+i*S,z=z0+j*S,c=col(x,z,n[1]);T[o++]=x;T[o++]=H[q];T[o++]=z;T[o++]=n[0];T[o++]=n[1];T[o++]=n[2];T[o++]=c[0];T[o++]=c[1];T[o++]=c[2];T[o++]=0;T[o++]=0;T[o++]=0;};
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const h00=H[j*(NX+1)+i],h10=H[j*(NX+1)+i+1],h01=H[(j+1)*(NX+1)+i],h11=H[(j+1)*(NX+1)+i+1];
    let n1=norm([-(h10-h00)/S,1,-(h01-h00)/S]),n2=norm([-(h11-h01)/S,1,-(h11-h10)/S]);put(i,j,n1);put(i+1,j,n1);put(i+1,j+1,n1);put(i,j,n2);put(i+1,j+1,n2);put(i,j+1,n2);}
  return T;}
function courseDraw(WM){if(!BUILDMODE||!TC.loc)return;const L0=TC.loc;if(Math.hypot(VEH.x-(L0.x0+TC.LEN/2),VEH.z-(L0.z0+TC.WID/2))>900)return;
  if(!GM.course||GM.courseK!==TC.kind){const T=courseArrays();GM.course=GM.course||mkMesh();GM.courseK=TC.kind;gl.bindBuffer(gl.ARRAY_BUFFER,GM.course.tri.buf);gl.bufferData(gl.ARRAY_BUFFER,T,gl.STATIC_DRAW);GM.course.tri.count=T.length/STRIDE;}
  drawMesh(GM.course,WM);}
// すぐ回復（作者の指示 2026-12-26）：自分の車両の傷みと横倒しだけを、その場で元に戻す。相手はそのまま
function tcHeal(){CFG.dmg={z:{},c:{}};VEH.tip=null;VEH.stuck=null;try{save();}catch(e){}CB.ver=(CB.ver||0)+1;cbLog('自分の車両が回復しました');toast('自分の車両が、すっかり直りました');if(CB.on)cbPanelUpd();}
function tcPanel(){let el=document.getElementById('tcPanel');if(!TC.on){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='tcPanel';el.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:40;background:rgba(28,24,20,0.92);border:1px solid #6a5a40;border-radius:10px;padding:8px 10px;color:#f0e6d2;font-size:14px;max-width:96vw';document.body.appendChild(el);}
  const B=(a,v,on,n)=>`<button data-${a}="${v}" style="margin:2px;padding:7px 10px;border-radius:7px;border:1px solid #7a6a4a;background:${on?'#e8a23a':'#3a3228'};color:${on?'#201810':'#f0e6d2'};font-size:14px;touch-action:manipulation">${n}</button>`;
  el.innerHTML=`<div style="margin-bottom:3px"><b>走行試験</b>　地面を選ぶ</div>`+Object.entries(TCK).map(([k,n])=>B('tck',k,TC.kind===k,n)).join('')
    +`<div style="margin:5px 0 3px"><b>自動で動かす</b>（手を離しても動き続けます）</div>`+Object.entries(TCM).map(([k,[n]])=>B('tcm',k,TC.mv===k,n)).join('')+B('tcm','',!TC.mv,'■ 止める')+B('tcx',1,false,'✕ 組み立てへ戻る')+`<button data-tch style="margin:2px;padding:7px 12px;border-radius:7px;border:1px solid #9fd08a;background:#3f7a3a;color:#fff;font-size:14px;font-weight:700;touch-action:manipulation">❤ すぐ回復</button>`;
  el.querySelector('[data-tch]').onclick=()=>tcHeal();
  el.querySelectorAll('[data-tck]').forEach(b=>b.onclick=()=>{TC.kind=b.dataset.tck;tcStart();});
  el.querySelectorAll('[data-tcm]').forEach(b=>b.onclick=()=>{TC.mv=b.dataset.tcm||null;tcPanel();});
  el.querySelector('[data-tcx]').onclick=()=>tcEnd();}
function tcStart(){if(!BUILDMODE)return;tcLoc();if(DRIVE.on){TC.on=false;stopDrive();}const L0=TC.loc;
  VEH.x=L0.x0+(TC.kind==='slope'?TC.E-1:TC.LEN/2);VEH.z=L0.z0+TC.WID/2;VEH.h=FRONT>0?0:Math.PI;VEH.v=0;VEH.pitch=0;VEH.roll=0;VEH.tip=null;VEH.stuck=null;TC.mv=null;TER.dirty=true;
  startDrive();TC.on=true;tcPanel();
  toast(`試験場「${TCK[TC.kind]}」に着きました。左下の扇で運転できます。「自動で動かす」を押すと、手を離しても動き続けます`);}
function tcEnd(){TC.on=false;TC.mv=null;tcPanel();const d=document.getElementById('dpad');if(d)d.style.display='';if(DRIVE.on)stopDrive();}
// ---- 今の車両（大域の値）を調べて、5か所の装甲・耐久と武装・部品の一覧を作る ----
function cbAnalyze(){
  let top=0;for(let k=0;k<NLV;k++)if(LV[k].some(v=>v===1||v===2))top=k;
  const cl=effClear(),H=top===0&&bgOn()?bgDim().top+0.1:lvY(top)+LH*0.95;/* バギーは籠の高さまで（空の所に弾が当たらない） */let hw=W/2+0.1;for(const R of (TK.rows||[]))hw=Math.max(hw,Math.abs(R.zc||0)+(R.tw||CFG.tw||0.7)/2);
  if(tireMode&&tireMode())hw=Math.max(hw,W/2+1.2);if(legMode&&legMode())hw=Math.max(hw,W/2+1.5);
  const hl=L/2+0.5,Hb=Math.max(1,H-cl),fr=FRONT;
  const Z={};const area={F:2*hw*Hb,L:2*hl*Hb,R:2*hl*Hb,B:2*hw*Hb,T:4*hl*hw,GL:2*hl*Math.max(0.6,FY),GR:2*hl*Math.max(0.6,FY)};
  for(const z of ZK)Z[z]={area:area[z],mass:0,arm:0,slope:0,cov:0,mm:0,base:z[0]==='G'?15:8,hp:0};
  const zoneOf=(x,y,z)=>{if(y<FY-0.1)return'G'+cbSide(z,fr);const nx=Math.abs(x)/hl,nz=Math.abs(z)/hw;if(Math.max(nx,nz)<0.55)return'T';return nx>=nz?(Math.sign(x)*fr>0?'F':'B'):cbSide(z,fr);};
  const edgeZ=(i,j,d)=>{const x=(d===0?i+1:i+0.5)-L/2,z=(d===1?j+1:j+0.5)-W/2;return d===0?(Math.sign(x)*fr>0?'F':'B'):cbSide(z,fr);};
  const add=(z,m,a,sl)=>{const Q=Z[z];Q.mass+=m;Q.arm+=a;Q.slope+=m*(sl||0);};
  const SLOPED=new Set(['wedge','slope','slopeDown','slopeBoth','glacis','prow','prow2']);
  ARM.forEach((m,k)=>m.forEach((v,key)=>{const a=ARMSTYLES[v.st];if(!a||a.cargo||v.st==='sponson')return;const [i,j,d]=parseKey(key);
    add(edgeZ(i,j,d),a.wt*armMul(v),LH*Math.min(1,ARMHF[v.h==null?1:v.h]||1),SLOPED.has(v.st)||/傾斜|くの字|裾/.test(a.name)?1:0);}));
  SKIN.forEach(m=>m.forEach((v,key)=>{const [i,j,d]=parseKey(key);const z=edgeZ(i,j,d);
    let wa=0;try{wa=wsArmMass(v.wa,'arm')||0;}catch(e){}if(wa){const n=(v.wa||[]).filter(b=>b&&b.length).length||1;add(z,wa,LH*Math.min(1,n/3),(v.wa||[]).some(b=>b&&b.some(id=>/slope|wedge/.test(id)))?0.6:0);}
    let ws=0;try{ws=wsMass(v.ws)||0;}catch(e){}if(ws)add(z,ws,LH*0.6,0.5);}));
  for(let k=0;k<MAXLV;k++)for(let j=0;j<W;j++)for(let i=0;i<L;i++)if(AFD[k]&&AFD[k][j*L+i]&&surf(k,i,j)){const f=[0.6,1,1.8][AFR[k][j*L+i]]||1;add('T',0.6*f,1,0);}
  const BKARM=new Set(['bolt','bolted','era','slat','patch','hex','tile','tire','cage','mech']);
  if(Array.isArray(CFG.bk))for(const b of CFG.bk){if(!b||!BKARM.has(b.k)||!b.n)continue;const n=b.n,a=Math.abs((b.a||1)*(b.b||1));let z;
    if(Math.abs(n[1])>0.7)z=n[1]>0?'T':'G'+cbSide(n[2],fr);else z=Math.abs(n[0])>=Math.abs(n[2])?(Math.sign(n[0])*fr>0?'F':'B'):cbSide(n[2],fr);add(z,a*0.2,a,0.3);}
  if(CFG.glacis)add('F',0.8,2*hw*0.8,1);if(CFG.nose&&/wedge|slope|prow|plow|glacis/.test(CFG.nose))Z.F.slope+=Z.F.mass*0.3+0.2;
  {let n=0,c=0;for(const R of (TK.rows||[]))if(R.T){n++;if(R.T.cv)c++;}const T=(CFG.tracks||[]);T.forEach(t=>{n++;if(t.cv)c++;});
    const tp=CFG.tires&&CFG.tires.P;if(Array.isArray(tp))tp.forEach(t=>{n++;if(t.fa)c++;});const lp=CFG.legs&&CFG.legs.P;if(Array.isArray(lp))lp.forEach(t=>{n++;if(t.la)c++;});
    if(n&&c)for(const g of['GL','GR']){Z[g].cov=c/n;Z[g].mm=30;Z[g].slope=0;}}
  for(const z of ZK){const Q=Z[z];if(z[0]!=='G'||!Q.mm){if(Q.arm>0){Q.cov=Math.min(1,Q.arm/Q.area);Q.mm=Q.base+127*Q.mass/Q.arm;Q.slope=Math.min(1,Q.slope/Math.max(0.01,Q.mass));}else{Q.cov=0;Q.mm=Q.base;Q.slope=0;}}
    Q.hp=Math.round(60+6*Q.area+25*Q.mass);}
  // 部品：武装・エンジン・操縦室・火器管制席
  const comps=[],weaps=[];const rot=new Map((VS.rot||[]).map(e=>[e.id,e]));
  const mk=(key,name,kind,pos,hp,x)=>{const c=Object.assign({key,name,kind,pos,hp,zone:zoneOf(pos[0],pos[1],pos[2])},x||{});comps.push(c);return c;};
  for(const o of items){const d=ITEMS[o.t];if(!d)continue;
    if(WSTAT[o.t]){const sk=wszOf(o)||1,e=rot.get(o.id);let pos;
      if(e)pos=[e.pivot[0],e.pivot[1]+0.45*sk,e.pivot[2]];else{const w0=l2g(o,d.w*sk/2,d.d*sk/2),w=g2w(w0[0],w0[1]);pos=[w[0],lvY(o.lv||0)+0.6,w[1]];}
      const base=rotVec([1,0,0],yawOf(o));const c=mk('i'+o.id,d.name,'weap',pos,Math.round(40*sk*sk));
      weaps.push(Object.assign(c,{st:WSTAT[o.t],sk,base,rotId:e?o.id:null,reach:d.w*sk*0.7,arc:Math.PI}));}
    else if(isStation(o,'運転'))mk('i'+o.id,d.name||'操縦室','cab',(()=>{const w=g2w(o.i+0.5,o.j+0.5);return[w[0],lvY(o.lv||0)+1,w[1]];})(),60);
    else if(o.t==='gunner')mk('i'+o.id,'火器管制席','seat',(()=>{const w=g2w(o.i+0.5,o.j+0.5);return[w[0],lvY(o.lv||0)+1,w[1]];})(),40);}
  ARM.forEach((m,k)=>m.forEach((v,key)=>{if(v.st!=='sponson')return;const [i,j,d]=parseKey(key);const x=(d===0?i+1:i+0.5)-L/2,z=(d===1?j+1:j+0.5)-W/2;
    const sk=v.sz||1,face=d===0?[Math.sign(x)||1,0,0]:[0,0,Math.sign(z)||1];const c=mk('sp'+k+':'+key,'側面の砲','weap',[x+face[0]*0.4,lvY(k)+1.2,z+face[2]*0.4],Math.round(40*sk*sk));
    weaps.push(Object.assign(c,{st:WSTAT.sponson,sk,base:face,rotId:null,reach:0.6*sk,arc:Math.PI/3}));}));
  const ap=CFG.arms&&CFG.arms.P;if(Array.isArray(ap))ap.forEach((p,n)=>{const st=WSTAT['arm_'+p.k];if(!st)return;const w=g2w(p.i+0.5,p.j+0.5),sk=1+(p.sz||0)*0.5;
    const c=mk('a'+n,(ARMK[p.k]||{}).n||'腕の武装','weap',[w[0],FY+1+(p.mh||0),w[1]],Math.round(40*sk*sk));weaps.push(Object.assign(c,{st,sk,base:[fr,0,0],rotId:null,reach:1,arc:Math.PI}));});
  engList().forEach((e,n)=>mk('e'+n,(ENGINES[e.t]||{}).name||'エンジン','eng',[0,Math.max(0.3,FY-0.4),0],80));
  for(const c of comps)if(c.kind==='eng')c.zone='G'; // エンジンは左右どちらの足回りに当たっても巻き込まれる
  const seats=comps.filter(c=>c.kind==='seat').length;
  let spd=0;try{spd=(_cbVehSpeed||vehSpeed)(0)/3.6*3*DRIVE_TEST;}catch(e){}
  return{L,W,FY,hl,hw,H,cl,front:fr,zones:Z,comps,weaps,seats,spd,maxR:weaps.reduce((a,w)=>Math.max(a,w.st.r),0)};}
function cbSpeedMul(V,D){if(!D)return 1;if(cbWreck(V,D))return 0;const g=Math.min(cbZf(V,D,'GL'),cbZf(V,D,'GR'));if(g<=0)return 0;let m=0.25+0.75*g;
  const E=V.comps.filter(c=>c.kind==='eng');if(E.length){const b=E.filter(c=>cbBroken(D,c)).length;m*=b>=E.length?0.15:1-0.6*b/E.length;}
  const C=V.comps.filter(c=>c.kind==='cab');if(C.length&&C.every(c=>cbBroken(D,c)))m*=0.5;return m;}
function cbHasDmg(D){if(!D)return false;return Object.values(D.z||{}).some(v=>v>0.01)||Object.values(D.c||{}).some(v=>v>0.01);}
// 今の車両の調べた結果（車両を作り直すたびに調べ直す）
function cbMe(){if(CB.meVer!==CB.ver||!CB.me){try{CB.me=cbAnalyze();}catch(e){CB.me=null;}CB.meVer=CB.ver;}return CB.me;}
// 火器管制：武装は、席も人もなしで全部撃てる（作者の指示 2026-12-25）。壊れていない火器管制席1つで2門まで、強い武装から受け持つ（man）。
// 受け持つ席のない武装は、遠い相手への命中率が下がる：CBFAR[0] m までは同じ、そこから下がって CBFAR[1] m より遠くでは半分（数字は仮）
const CBFAR=[30,60],cbFarK=d=>1-.5*clamp((d-CBFAR[0])/(CBFAR[1]-CBFAR[0]),0,1);
function cbCtrl(V,D,bonusIn){const seats=V.comps.filter(c=>c.kind==='seat'&&!cbBroken(D,c)).length;const ok=V.weaps.filter(w=>!cbBroken(D,w));
  const srt=ok.slice().sort((a,b)=>cbW(b).d*cbW(b).f-cbW(a).d*cbW(a).f);const n=Math.min(srt.length,seats*2);
  const bonus=bonusIn!=null?bonusIn:(seats?Math.min(40,(seats-1)*10)+(n>=srt.length&&n?5:0):0);return{seats,list:srt,man:srt.slice(0,n),all:V.weaps.length,alive:ok.length,bonus};}
function cbFreeOpp(o){if(!o||!o.GM)return;const seen=new Set();const fr=m=>{if(m&&m.tri&&m.lin&&!seen.has(m)){seen.add(m);freeMesh(m);}};
  const walk=v=>{if(!v||typeof v!=='object')return;if(v.tri&&v.lin){fr(v);return;}if(v instanceof Map){v.forEach(walk);return;}if(Array.isArray(v))v.forEach(walk);else for(const k in v)if(k!=='parts')walk(v[k]);};
  walk(o.GM);if(o.VS){freePanels(o.VS.dpan);for(const e of o.VS.rot||[])fr(e.mesh);}if(o.LEGM)walk(o.LEGM);o.GM=null;o.ops=[];o.frames=null;}
function cbBuildOpp(src){
  const pSnap=snapshot(),keep={},pVS=VS,pLEGM=LEGM,pMode=mode,pEdit=editMode,pLv=curLv,pFront=FRONT,pUi=typeof vehUiReset==='function'?vehUiReset:null;
  for(const k of Object.keys(GM)){keep[k]=GM[k];delete GM[k];}LEGM=null;CB.building=true;let R=null,err=null;
  try{
    if(pUi)vehUiReset=()=>{};
    if(src.sample)SAMPLEV[src.sample].f();else restore(JSON.parse(src.data));
    rebuildOcc();try{migrateDoors();sanitizeEdges();rebuildOcc();sanitizeItems();rebuildOcc();}catch(e){}
    buildVehicle();calcStats();
    buildRunningGear();GM.base=fillMesh(mkMesh(),VS.base,{});GM.bk=[];for(let q=0;q<=NLV;q++)GM.bk[q]=fillMesh(mkMesh(),(VS.bk||[]).filter(p=>p.lvk+1===q).map(bkStill),{});
    GM.lv=[];for(let k=0;k<NLV;k++){GM.lv[k]={nw:fillMesh(mkMesh(),VS.lv[k].nw,{}),wf:fillMesh(mkMesh(),VS.lv[k].wf,{}),pf:fillMesh(mkMesh(),VS.lv[k].pf,{})};}
    panelMeshes(VS.dpan);GM.dpan=VS.dpan;for(const e of VS.rot||[])e.mesh=fillMesh(mkMesh(),e.parts,{});GM.rot=VS.rot||[];
    mode='out';editMode='view';
    R=cbAnalyze();R.wt=STATS.weight;R.name=src.name;R.dmg={z:{},c:{}};
    // 履帯・タイヤ・脚が動いて見えるよう、動きの途中を何コマか記録しておき、相手が進んだ分だけコマを進めて描く（作者の指示 2026-12-18）
    const pVP=VPm;if(!VPm)VPm=M4.id();if(!MODEL_ID)MODEL_ID=M4.id();
    const lg=legMode(),tr=!lg&&tireMode(),N=12,sTr=travel,sLS=Object.assign({},LEGST),sDr=driving;let P=TK.p||0.19,cyc=1;
    if(tr){let d=9;for(const q of (tireCfg().P||[]))d=Math.min(d,q.d||d);P=Math.PI*Math.min(d,9);}
    if(lg){try{const G=legGeom();cyc=Math.max(.5,2*(22*Math.PI/180)*Math.max(1,G.reach+W*.25)/.5);}catch(e){}}
    const frames=[];if(src.cr)R.cr=crRec(src.cr,R);
    else try{for(let k=0;k<=N;k++){const idle=k===N;travel=idle?0:k*P/N;driving=!idle;
        if(lg){LEGST.ph=idle?0:k/N;LEGST.amp=idle?0:1;LEGST.tr=travel;LEGST.t=ANIMT;LEGST.ot=performance.now()/1000;LEGST.off=null;LEGST.h=null;LEGST.dir=1;}
        const ops=[];CBREC=ops;try{drawVehBody(CB.sky||skyAt(13),ANIMT,false);}finally{CBREC=null;}frames.push(ops);}}
    finally{VPm=pVP;travel=sTr;driving=sDr;Object.assign(LEGST,sLS);}
    R.frames=R.cr?null:frames;R.ops=R.cr?R.cr.sets.idle[0]:frames[lg?N:0];R.lev=legLevel();R.ry=legReachY();R.sr=suspR();R.sk=suspK();R.N=N;R.P=P;R.cyc=cyc;R.lg=lg;R.trav=0;R.ph=0;R.still=0;R.GM=Object.assign({},GM);R.VS=VS;R.LEGM=LEGM;
  }catch(e){err=e;console.error(e);}
  finally{
    for(const k of Object.keys(GM))delete GM[k];Object.assign(GM,keep);VS=pVS;LEGM=pLEGM;if(pUi)vehUiReset=pUi;
    restore(JSON.parse(pSnap));rebuildOcc();buildVehicle();calcStats();GLdirty=true;GLtrackKey='';mode=pMode;editMode=pEdit;curLv=pLv;CB.building=false;
    try{renderSide();}catch(e){}}
  if(err){if(R)cbFreeOpp(R);toast('相手を組み立てられませんでした');return null;}
  return R;}
// 相手を出す：自分の前方60mあたり（試験場の中）に置く
function cbSetOpp(src){const R=cbBuildOpp(src);if(!R)return;if(CB.opp)cbFreeOpp(CB.opp);CB.opp=R;CB.shots=[];CB.fx=[];CB.txt=[];if(R.cr)crStart(R);
  const L0=TC.loc,[fx,fz]=fwdW();let x=VEH.x+fx*60,z=VEH.z+fz*60;if(L0){x=clamp(x,L0.x0+20,L0.x0+TC.LEN-20);z=clamp(z,L0.z0+20,L0.z0+TC.WID-20);if(Math.hypot(x-VEH.x,z-VEH.z)<35){x=L0.x0+TC.LEN-x+L0.x0;z=L0.z0+TC.WID-z+L0.z0;}}
  R.x=x;R.z=z;R.y=groundH(x,z);R.v=0;R.h=Math.atan2((VEH.z-z)*R.front,(VEH.x-x)*R.front);R.wst={};R.orbit=Math.random()<0.5?1:-1;
  if(R.cr){cbLog(`${R.name}が現れました。近づくとハサミで殴ってきます`);cbPanel();return;}
  cbLog(`相手「${R.name}」を出しました（武装${R.weaps.length}門・火器管制席${R.seats}）`);
  if(!R.weaps.length)cbLog('相手には武装がないので、撃ち返しません');
  cbPanel();}
function cbClear(){if(CB.opp)cbFreeOpp(CB.opp);CB.opp=null;CB.shots=[];CB.fx=[];CB.txt=[];cbFire(false);}
function cbLog(s){CB.log.unshift(s);if(CB.log.length>6)CB.log.length=6;CB.uiT=0;}


// 自動でかわしながら撃つ（作者の指示 2026-12-18）：相手との距離を武装の射程の半分ほどに保ち、相手のまわりを回る。ときどき回る向きを変え、前後にもゆさぶる。
// 試験場の端に近づくと真ん中へ戻る。大破や足回りが壊れて動けないときは止まる。戻り値は driveInput と同じ [前後, 左右]
function cbDodgeInput(){const O=CB.opp;if(!CB.on||!CB.dodge||!O||!DRIVE.on)return null;const me=cbMe();if(!me)return null;
  const D=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}));if(cbSpeedMul(me,D)<=0)return[0,0];
  const now=ANIMT,G=CB.dg;if(now>G.t){G.t=now+3+Math.random()*4;if(Math.random()<0.55)G.side=-G.side;G.surge=Math.random()<0.5?(Math.random()<0.5?-1:1):0;}
  const dx=O.x-VEH.x,dz=O.z-VEH.z,dist=Math.hypot(dx,dz)||1,ux=dx/dist,uz=dz/dist;
  const want=clamp(0.5*(me.maxR||200),30,70);let mx=-uz*G.side,mz=ux*G.side;
  const k=clamp((dist-want)/20,-1,1)+(G.surge||0)*0.35;mx+=ux*k;mz+=uz*k;
  const L0=TC.loc;if(L0){const cx=L0.x0+TC.LEN/2,cz=L0.z0+TC.WID/2,e=Math.max(Math.abs(VEH.x-cx)/(TC.LEN/2),Math.abs(VEH.z-cz)/(TC.WID/2));if(e>0.7){const w=(e-0.7)*6;mx+=(cx-VEH.x)/(TC.LEN/2)*w;mz+=(cz-VEH.z)/(TC.WID/2)*w;}}
  const [fx,fz]=fwdW();const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;
  // 前へ進むか、後ろ向きのまま下がるか：近い方
  const dotF=fx*mx+fz*mz,crs=fx*mz-fz*mx;if(G.back){if(dotF>0.3)G.back=false;}else if(dotF<-0.5)G.back=true;const back=!!G.back;const err=back?Math.atan2(-crs,-dotF):Math.atan2(crs,dotF);
  const st=clamp(err*CB_STEER*1.6,-1,1),th=Math.abs(err)>1.1&&mvPivot()?0:(back?-1:1);return[th,st];}
function cbStep(dt){const O=CB.opp;if(!O||!DRIVE.on)return;const me=cbMe();if(!me)return;const MD=cbD(CFG.dmg||(CFG.dmg={z:{},c:{}}));
  // 相手の動き：武装の射程の半分ほどの距離を保ち、まわりを回る
  const OD=O.dmg,om=cbSpeedMul(O,OD),dx=VEH.x-O.x,dz=VEH.z-O.z,dist=Math.hypot(dx,dz)||1;
  if(O.cr)crStep(O,dt,me,MD,om);else if(!O.an){/* an＝狩りの獲物。動きは js/hunt.js */
  if(om>0&&O.spd>0){const des=clamp(0.5*(O.maxR||200),30,65);let mx,mz;const ux=dx/dist,uz=dz/dist;
    if(dist>des+8){mx=ux;mz=uz;}else if(dist<des-8){mx=-ux;mz=-uz;}else{mx=-uz*O.orbit;mz=ux*O.orbit;}
    const L0=TC.loc;if(L0){const cx=L0.x0+TC.LEN/2,cz=L0.z0+TC.WID/2,e=Math.max(Math.abs(O.x-cx),Math.abs(O.z-cz))/(TC.LEN/2);if(e>0.7){mx+=(cx-O.x)/TC.LEN*4*(e-0.7)*3;mz+=(cz-O.z)/TC.LEN*4*(e-0.7)*3;}}
    const hd=Math.atan2(mz*O.front,mx*O.front),dh=cbWrap(hd-O.h);O.h+=clamp(dh,-0.5*dt,0.5*dt);
    const tv=Math.min(O.spd,9)*om*(Math.abs(dh)<0.6?1:0.3);O.v+=clamp(tv-O.v,-3*dt,1.5*dt);}else O.v+=clamp(-O.v,-4*dt,4*dt);
  O.x+=O.front*Math.cos(O.h)*O.v*dt;O.z+=O.front*Math.sin(O.h)*O.v*dt;
  if(O.frames){const dh=O._h0==null?0:cbWrap(O.h-O._h0);O._h0=O.h;const mv=O.v*dt,turn=Math.abs(dh)*O.W*0.5;O.trav+=mv*O.front;
    if(O.lg){O.ph+=(Math.abs(mv)+turn)/O.cyc*(mv<-1e-4?-1:1);O.still=Math.abs(mv)+turn>1e-3*dt*60?0:O.still+dt;}
    const k=O.lg?(O.still>0.4?O.N:Math.floor(((O.ph%1)+1)%1*O.N)%O.N):Math.floor((((O.trav/O.P)%1)+1)%1*O.N)%O.N;O.ops=O.frames[k];}
  if(TC.loc){const L0=TC.loc;O.x=clamp(O.x,L0.x0+6,L0.x0+TC.LEN-6);O.z=clamp(O.z,L0.z0+6,L0.z0+TC.WID-6);}
  rmTouch(O,dt); // 車両どうしの当たり・体当たりの傷み（js/ram.js）
  O.y+=(groundH(O.x,O.z)-O.y)*Math.min(1,dt*6);
  {const ex=Math.cos(O.h),ez=Math.sin(O.h),hl=O.hl||2,hw=O.hw||1,f=groundH(O.x+ex*hl,O.z+ez*hl),b=groundH(O.x-ex*hl,O.z-ez*hl),zp=groundH(O.x-ez*hw,O.z+ex*hw),zn=groundH(O.x+ez*hw,O.z-ex*hw);
    let pt=Math.atan((f-b)/(2*hl)),rl=-Math.atan((zp-zn)/(2*hw));
    if(O.lg){const lv=O.lev||0,ry=O.ry||1,mp=Math.max(0,Math.abs(pt)-Math.atan(ry/hl)),mr=Math.max(0,Math.abs(rl)-Math.atan(ry/hw));pt=Math.sign(pt)*Math.max(Math.abs(pt)*(1-lv),mp);rl=Math.sign(rl)*Math.max(Math.abs(rl)*(1-lv),mr);}
    const k=Math.min(1,dt*(O.sr||4));O.pt=(O.pt||0)+(pt-(O.pt||0))*k;O.rl=(O.rl||0)+(rl-(O.rl||0))*k;}
  RCX.step(O,dt);}
  // 撃つ
  const OS={x:O.x,y:O.y,z:O.z,h:O.h},MS=cbMeS();
  if(CB.fire)cbShoot(me,MD,MS,CB.yaw,O,OD,OS,dt,true,STATS.fire&&STATS.fire.bonus);
  else for(const k in CB.yaw)CB.yaw[k]*=Math.max(0,1-dt*1.5);
  if(CB.back&&!O.cr&&!cbWreck(O,OD))cbShoot(O,OD,OS,O.wst,me,MD,MS,dt,false,null);
  // 弾
  const nxt=[];for(const s of CB.shots){if(cbShotStep(s,dt))nxt.push(s);}CB.shots=nxt;
  for(const f of CB.fx){f.life-=dt;f.y+=(f.vy||0)*dt;f.r+=(f.gr||0)*dt;}CB.fx=CB.fx.filter(f=>f.life>0);if(CB.fx.length>500)CB.fx.splice(0,CB.fx.length-500);
  for(const t of CB.txt)t.life-=dt;CB.txt=CB.txt.filter(t=>t.life>0).slice(-5);
  const now=performance.now();if(now-CB.uiT>350){CB.uiT=now;cbPanelUpd();}
  if(now-CB.saveT>4000&&cbHasDmg(CFG.dmg)){CB.saveT=now;try{save();}catch(e){}}}
function cbShoot(V,D,S,yaw,TV,TD,TS,dt,mine,bonusIn){const C=cbCtrl(V,D,bonusIn);if(cbWreck(V,D))return;
  const tc=cbToW(TS,[0,(TV.H+TV.cl)/2,0]),sp=Math.hypot(VEH.v||0,0);
  for(const w of V.weaps){const k=w.key;if(yaw[k]==null)yaw[k]=0;if(!C.list.includes(w)){continue;}
    const W_=cbW(w),mw=cbToW(S,w.pos),dW=[tc[0]-mw[0],tc[1]-mw[1],tc[2]-mw[2]],dist=Math.hypot(dW[0],dW[2]);
    const dl=cbDirL(S,dW);let al=cbWrap(cbAng(dl)-cbAng(w.base));if(w.nrm){const n_=cbNorm(dl);if(Math.abs(w.nrm[1])<0.97&&v3.dot(n_,w.nrm)<-0.05)continue;al=Math.atan2(-v3.dot(n_,w.zax),v3.dot(n_,w.fwd));}
    if(w.arc<Math.PI&&Math.abs(al)>w.arc){continue;}if(w.blk&&w.blk[cbBin(cbAng(dl))]){continue;}
    if(w.rotId!=null){const dy=cbWrap(al-yaw[k]);yaw[k]+=clamp(dy,-1.6*dt,1.6*dt);}else yaw[k]=al;
    const st=(w._st=w._st||{cd:Math.random()/W_.f});st.cd-=dt;
    if(dist>W_.r||Math.abs(cbWrap(al-yaw[k]))>0.12||st.cd>0)continue;
    st.cd=1/W_.f*(0.85+0.3*Math.random());const mn=C.man.includes(w);cbFireShot(w,W_,V,S,yaw[k],TV,TS,mine,mn?C.bonus:0,dist,!mn&&Math.random()>cbFarK(dist));}}
function cbAimPt(TV,TD,mode){const r=()=>Math.random()*2-1;
  if(mode==='gear')return[r()*TV.hl*0.8,cbRnd(0.3,Math.max(0.4,TV.FY-0.2)),(Math.random()<0.5?-1:1)*TV.hw*0.9];
  if(mode==='weap'){const a=(TV.cr?TV.comps:TV.weaps).filter(w=>!cbBroken(TD,w));if(a.length){const p=a[(Math.random()*a.length)|0].pos;return[p[0]+r()*0.5,p[1]+r()*0.3,p[2]+r()*0.5];}}
  return[r()*TV.hl*0.7,cbRnd(Math.max(0.4,TV.cl*0.6),TV.H*0.85),r()*TV.hw*0.7];}
function cbFireShot(w,W_,V,S,yw,TV,TS,mine,bonus,dist,off){ // off＝席のない武装の遠くの撃ち損じ：相手の横の地面へそれる
  const dir0=w.nrm?[w.fwd[0]*Math.cos(yw)-w.zax[0]*Math.sin(yw),w.fwd[1]*Math.cos(yw)-w.zax[1]*Math.sin(yw),w.fwd[2]*Math.cos(yw)-w.zax[2]*Math.sin(yw)]:rotVec(w.base,yw),muzL=[w.pos[0]+dir0[0]*w.reach,w.pos[1]+(w.nrm?dir0[1]*w.reach:0),w.pos[2]+dir0[2]*w.reach],mu=cbToW(S,muzL);
  const TD=mine?CB.opp.dmg:CFG.dmg;let aim=cbToW(TS,cbAimPt(TV,TD,mine?CB.aim:'auto'));
  const tvel=mine?[CB.opp.front*Math.cos(CB.opp.h)*CB.opp.v,0,CB.opp.front*Math.sin(CB.opp.h)*CB.opp.v]:(()=>{const f=fwdW();return[f[0]*VEH.v,0,f[1]*VEH.v];})();
  if(W_.v>0&&W_.k!=='mortar'){const tf=dist/W_.v;aim=[aim[0]+tvel[0]*tf,aim[1],aim[2]+tvel[2]*tf];}
  if(off){const r=(Math.hypot(TV.hl,TV.hw)+1.2+Math.random()*2)*(Math.random()<.5?-1:1),dx=TS.x-mu[0],dz=TS.z-mu[2],l=Math.hypot(dx,dz)||1,tf=W_.v>0&&W_.k!=='mortar'?dist/W_.v:0;aim=[TS.x+tvel[0]*tf-dz/l*r,TS.y+.3,TS.z+tvel[2]*tf+dx/l*r];}
  let d=cbNorm([aim[0]-mu[0],aim[1]-mu[1],aim[2]-mu[2]]);
  const moving=Math.abs(mine?VEH.v:(CB.opp.v||0))>0.5?1.6:1,spr=W_.s*(1-(bonus||0)/100)*moving;
  if(spr>0){const u=cbNorm([-d[2],0,d[0]]);const a=cbG()*spr*2,b=cbG()*spr*2;d=cbNorm([d[0]+u[0]*a,d[1]+b,d[2]+u[2]*a]);}
  CB.fx.push({x:mu[0],y:mu[1],z:mu[2],r:0.35*Math.sqrt(w.sk),col:W_.k==='laser'?[0.5,0.8,1]:[1,0.8,0.4],a:1,life:0.08,max:0.08,add:1});
  const s={x:mu[0],y:mu[1],z:mu[2],w,W:W_,mine,from:V,to:TV,life:W_.r/Math.max(1,W_.v||1)*1.4+0.5,sm:0};
  if(W_.k==='laser'){const hit=cbRay(s,[mu[0]+d[0]*W_.r,mu[1]+d[1]*W_.r,mu[2]+d[2]*W_.r]);if(hit)cbResolve(s,hit);const e=hit?hit.p:[mu[0]+d[0]*W_.r,mu[1]+d[1]*W_.r,mu[2]+d[2]*W_.r];
    CB.fx.push({beam:[mu,e],col:[0.45,0.8,1],a:1,life:0.14,max:0.14,add:1,r:0.12*Math.sqrt(w.sk)});return;}
  if(W_.k==='mortar'){const g=9.8,tf=1.4+dist/70;s.vx=(aim[0]-mu[0])/tf+cbG()*spr*20;s.vz=(aim[2]-mu[2])/tf+cbG()*spr*20;s.vy=(aim[1]-mu[1]+0.5*g*tf*tf)/tf;s.g=g;s.life=tf+2;}
  else if(W_.k==='missile'){const up=cbNorm([d[0],d[1]+0.5,d[2]]);s.vx=up[0]*W_.v*0.6;s.vy=up[1]*W_.v*0.6;s.vz=up[2]*W_.v*0.6;s.home=1;s.tgt=off?aim:null;}
  else{s.vx=d[0]*W_.v;s.vy=d[1]*W_.v;s.vz=d[2]*W_.v;}
  CB.shots.push(s);if(CB.shots.length>400)CB.shots.shift();}
// 線分と相手の車両の箱：入った面と位置を返す
function cbRay(s,p1){const T=s.to,TS=T===CB.opp?{x:T.x,y:T.y,z:T.z,h:T.h}:cbMeS();const a=cbToL(TS,[s.x,s.y,s.z]),b=cbToL(TS,p1);
  const lo=[-T.hl,0.15,-T.hw],hi=[T.hl,T.H,T.hw];let t0=0,t1=1,ax=-1;
  for(let i=0;i<3;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-9){if(a[i]<lo[i]||a[i]>hi[i])return null;continue;}
    let u=(lo[i]-a[i])/d,v=(hi[i]-a[i])/d;if(u>v){const q=u;u=v;v=q;}if(u>t0){t0=u;ax=i;}t1=Math.min(t1,v);if(t0>t1)return null;}
  if(ax<0)ax=1;const pl=[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0,a[2]+(b[2]-a[2])*t0];const dl=cbNorm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
  return{pl,ax,dl,p:cbToW(TS,pl),TS};}
function cbShotStep(s,dt){s.life-=dt;if(s.life<=0)return false;const W_=s.W;
  if(s.home){const T=s.to,TS=T===CB.opp?{x:T.x,y:T.y,z:T.z,h:T.h}:cbMeS(),c=s.tgt||cbToW(TS,[0,(T.H+T.cl)/2,0]);const v=Math.hypot(s.vx,s.vy,s.vz)||1,want=cbNorm([c[0]-s.x,c[1]-s.y,c[2]-s.z]);
    const cur=[s.vx/v,s.vy/v,s.vz/v],k=Math.min(1,dt*Math.max(1.6,3*v/Math.max(1,Math.hypot(c[0]-s.x,c[1]-s.y,c[2]-s.z)))),nd=cbNorm([cur[0]+(want[0]-cur[0])*k,cur[1]+(want[1]-cur[1])*k,cur[2]+(want[2]-cur[2])*k]),nv=Math.min(W_.v,v+W_.v*dt);
    s.vx=nd[0]*nv;s.vy=nd[1]*nv;s.vz=nd[2]*nv;s.sm-=dt;if(s.sm<=0){s.sm=0.04;CB.fx.push({x:s.x,y:s.y,z:s.z,r:0.35,gr:1.2,col:[0.72,0.7,0.66],a:0.55,life:1.2,max:1.2,vy:0.4});}}
  if(s.g)s.vy-=s.g*dt;
  const p1=[s.x+s.vx*dt,s.y+s.vy*dt,s.z+s.vz*dt];const hit=cbRay(s,p1);
  if(hit){cbResolve(s,hit);return false;}
  s.x=p1[0];s.y=p1[1];s.z=p1[2];
  if(s.y<groundH(s.x,s.z)){const he=/he|mortar|missile/.test(W_.k);CB.fx.push({x:s.x,y:s.y+0.2,z:s.z,r:he?1.2:0.35,gr:he?2.5:0.8,col:[0.7,0.6,0.45],a:0.7,life:he?1.4:0.6,max:he?1.4:0.6,vy:0.6});return false;}
  return true;}
// 当たったとき：当たった場所の装甲と傾き、武装の貫く力で結果を決める（3C）
function cbResolve(s,hit){const T=s.to,TD=T===CB.opp?T.dmg:cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),W_=s.W;
  let z;const pl=hit.pl;const gs='G'+cbSide(pl[2],T.front);if(W_.k==='mortar'||hit.ax===1)z=pl[1]<T.FY-0.1?gs:'T';else if(pl[1]<T.FY-0.1)z=gs;else if(hit.ax===0)z=Math.sign(pl[0])*T.front>0?'F':'B';else z=cbSide(pl[2],T.front);
  const Q=T.zones[z],cov=Math.random()<Q.cov,mm=cov?Q.mm:Q.base,sl=cov?Q.slope:0;
  const cosI=W_.k==='mortar'?1:Math.max(0.05,Math.abs(hit.dl[hit.ax]));const eff=mm/Math.max(0.3,cosI)*(1+0.3*sl);
  const ang=Math.acos(Math.min(1,cosI))*180/Math.PI;let res,dmg=0,comp=null;
  if(W_.k!=='laser'&&W_.k!=='mortar'&&ang>70-sl*15&&W_.p<eff*2){res='はじいた';}
  else if(W_.p>=eff){res='貫通';dmg=W_.d;if(Math.random()<0.45){const cs=T.comps.filter(c=>(c.zone===z||(c.zone==='G'&&z[0]==='G'))&&!cbBroken(TD,c));if(cs.length){comp=cs[(Math.random()*cs.length)|0];}}}
  else if(W_.p>=eff*0.6){res='傷めた';dmg=W_.d*0.35;}
  else{res=/he|missile/.test(W_.k)?'装甲で止まった（爆風）':'装甲で止まった';dmg=W_.d*(/he|missile/.test(W_.k)?0.12:0.04);}
  const wasW=cbWreck(T,TD);TD.z[z]=Math.min(Q.hp,(TD.z[z]||0)+dmg);
  if(comp){const was=cbBroken(TD,comp);TD.c[comp.key]=Math.min(comp.hp,(TD.c[comp.key]||0)+W_.d*0.8);if(!was&&cbBroken(TD,comp)){cbLog(`${T===CB.opp?'相手':'自分'}の${comp.name}が壊れた`);dmgBurst(cbToW(hit.TS,comp.pos),1);}}
  try{dmgAddHit(TD,hit,W_,res,z,T);}catch(e){}
  const he=/he|mortar|missile/.test(W_.k),P=hit.p;
  CB.fx.push({x:P[0],y:P[1],z:P[2],r:res==='はじいた'?0.4:he?1.4:0.6,gr:he?3:1.2,col:res==='はじいた'?[1,0.95,0.7]:[1,0.55,0.2],a:1,life:he?0.5:0.25,max:he?0.5:0.25,add:1});
  if(he||res==='貫通')CB.fx.push({x:P[0],y:P[1],z:P[2],r:0.8,gr:2,col:[0.3,0.28,0.26],a:0.6,life:2,max:2,vy:1.2});
  if(W_.d>=10||res!=='はじいた'||Math.random()<0.2)CB.txt.push({p:P,s:res==='貫通'?`${ZN[z]} 貫通 −${Math.round(dmg)}`:res==='傷めた'?`${ZN[z]} −${Math.round(dmg)}`:res,c:res==='貫通'?'#ff7050':res==='はじいた'?'#fff0b0':'#ffc080',life:1.3});
  if(W_.d>=20||comp)cbLog(`${s.mine?'自分':'相手'}の${s.w.name}→${s.mine?'相手':'自分'}の${ZN[z]}：${res}${dmg>=1?' −'+Math.round(dmg):''}${comp?'（'+comp.name+'に被害）':''}`);
  if(!wasW&&!T.an&&cbWreck(T,TD)){cbLog(T.cr?`${T.name}を倒しました`:T===CB.opp?'相手は大破しました（動けず、撃てません）':'自分の車両が大破しました（動けず、撃てません）');toast(T.cr?`${T.name}を倒しました`:T===CB.opp?'相手を大破させました':'自分の車両が大破しました。「全部直す」で直せます');}}

// ---- 描く：相手の車両・弾・火花・煙 ----
function cbDraw(sky){const O=CB.opp;if(!O||!O.ops)return;const WM=worldMatrix();
  const OM=M4.mul(WM,M4.mul(M4.tr(O.x,O.y,O.z),M4.mul(M4.ry(-O.h),M4.mul(M4.rz((O.pt||0)+(O.cr?O.cr.px:0)+RCX.opp(O)[0]),M4.rx((O.rl||0)+RCX.opp(O)[1])))));
  setMainCommon(sky);useMain(sky.light,true);GHOSTA=1;const gls=[];const dOn=dmgSet(O,cbD(O.dmg),OM);
  // 凹凸の追従：相手の転輪・履帯の下側・タイヤも地面に沿わせる
  const pGG=GGF,gg=ggMake(O,O.pt||0,O.rl||0,0);GGF=gg;
  for(const op of O.ops)if(op.tk)for(const t of op.tk){const WO=t.R._wo||(t.R._wo=new Map());WO.set(t.U,trkWheelOff(t.U,t.z,t.tw,O.sk||1,WO.get(t.U)));}
  GGF=pGG;
  const gyM=op=>{if(op.gw&&op.gw.R&&op.gw.R._wo){const wo=op.gw.R._wo.get(op.gw.U);return M4.mul(M4.tr(0,wo&&wo[op.gw.k]||0,0),op.M||MODEL_ID);}if(op.gt){const t=op.gt,dy=clamp(Math.max(gg(t.x,t.z-t.w*0.3),gg(t.x,t.z+t.w*0.3)),-t.R*0.35*t.k,t.R*0.4*t.k);return M4.mul(M4.tr(0,dy,0),op.M||MODEL_ID);}return op.M||MODEL_ID;};
  for(const op of O.ops){
    if(op.rot){const e=op.rot;if(!e.mesh)continue;const w=O.weaps.find(q=>q.rotId===e.id),yw=w&&O.wst[w.key]!=null?O.wst[w.key]:op.cur;
      const [px,py,pz]=e.pivot;let R=M4.mul(M4.tr(px,py,pz),M4.mul(M4.ry(yw),M4.tr(-px,-py,-pz)));if(e.mf)R=rotMat(e);else if(e.xf)R=M4.mul(e.xf,R);if(dOn)R=dmgTilt(e,R,O,O.dmg);drawMesh(e.mesh,M4.mul(OM,M4.mul(op.VM,R)));continue;}
    if(op.link){if(!op.inst||!op.link||!op.link.vao)continue;gl.useProgram(PN.p);gl.uniformMatrix4fv(PN.u.uVP,false,M4.mul(VPm,OM));gl.uniform3fv(PN.u.uLight,sky.light);gl.uniform3fv(PN.u.uLD,LDC);gl.uniform1f(PN.u.uFogOn,fogAmt(true));if(PN.u.uFogD)gl.uniform2fv(PN.u.uFogD,fogD());gl.uniform1f(PN.u.uAlpha,1);gl.uniform4fv(PN.u.uTint,[0,0,0,0]);
      gl.uniform3fv(PN.u.uRust,C_RUST.map(v=>v/255));gl.uniform1f(PN.u.uNight,NIGHT);gl.uniform3fv(PN.u.uGlass,GLASS.map(v=>v/255));gl.uniform3fv(PN.u.uEye,eye);gl.uniform3fv(PN.u.uFog,HAZE.map(v=>v/255));
      let ins=op.inst;if(op.tk){ins=op.inst.slice();let o=0;const q=[0,0,0,0];for(const t of op.tk){const U=t.U;const wo=t.R._wo&&t.R._wo.get(U);for(let k=0;k<U.N;k++,o+=8){if(!wo)continue;q[0]=ins[o];q[1]=ins[o+1];q[2]=ins[o+2];q[3]=ins[o+3];trkBend(U,q,wo);ins[o+1]=q[1];ins[o+2]=q[2];ins[o+3]=q[3];}}}
      gl.bindBuffer(gl.ARRAY_BUFFER,op.link.ib);gl.bufferData(gl.ARRAY_BUFFER,ins,gl.DYNAMIC_DRAW);gl.bindVertexArray(op.link.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,op.c,op.n);useMain(sky.light,true);continue;}
    if(op.o&&op.o.alpha!=null&&op.o.alpha<1){gls.push(op);continue;}
    drawMesh(op.m,M4.mul(OM,gyM(op)),op.o);}
  if(O.cr)crArms(O,OM);
  if(gls.length){gl.depthMask(false);for(const op of gls)drawMesh(op.m,M4.mul(OM,op.M||MODEL_ID),op.o);gl.depthMask(true);}
  dmgOff();if(dOn)try{dmgEmit(O,O.dmg,{x:O.x,y:O.y,z:O.z,h:O.h},DMG.dt);}catch(e){console.error(e);}
  // 大破した相手は煙を上げる
  if(timeScale&&cbWreck(O,O.dmg)&&Math.random()<0.3){const p=cbToW({x:O.x,y:O.y,z:O.z,h:O.h},[cbRnd(-O.hl,O.hl)*0.5,O.H,cbRnd(-O.hw,O.hw)*0.5]);CB.fx.push({x:p[0],y:p[1],z:p[2],r:1,gr:1.5,col:[0.2,0.19,0.18],a:0.5,life:3,max:3,vy:1.6});}
  cbSprites(WM);}
function cbSprites(WM,SH,FX){if(penHold(()=>cbSprites(WM,SH,FX)))return;SH=SH||CB.shots;FX=FX||CB.fx;const A=[],B=[];const P=p=>{const x=p[0],y=p[1],z=p[2];return[WM[0]*x+WM[4]*y+WM[8]*z+WM[12],WM[1]*x+WM[5]*y+WM[9]*z+WM[13],WM[2]*x+WM[6]*y+WM[10]*z+WM[14]];};
  const put=(arr,p,col,a,r)=>{const q=P(p);for(const [u,v] of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])arr.push(q[0],q[1],q[2],u,v,col[0],col[1],col[2],a,r);};
  for(const s of SH){const k=s.W.k,v=Math.hypot(s.vx,s.vy,s.vz)||1,d=[s.vx/v,s.vy/v,s.vz/v];
    const col=k==='rail'?[0.5,0.8,1]:k==='mg'?[1,0.75,0.3]:k==='mortar'?[0.35,0.33,0.3]:[1,0.9,0.6],len=k==='rail'?6:k==='mg'?2:k==='mortar'?0.1:1.2,n=k==='mortar'?1:4,r=k==='mg'?0.07:k==='mortar'?0.18:0.12;
    for(let q=0;q<n;q++){const t=q/n*len;put(k==='mortar'?B:A,[s.x-d[0]*t,s.y-d[1]*t,s.z-d[2]*t],col,1-q/n*0.7,r*(1-q/n*0.5));}
    if(k==='missile')put(A,[s.x,s.y,s.z],[1,0.6,0.2],1,0.3);}
  for(const f of FX){const a=f.a*clamp(f.life/f.max,0,1);if(f.beam){const [p,q]=f.beam,n=Math.max(2,Math.min(80,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/1.2)));
      for(let i=0;i<=n;i++){const t=i/n;put(A,[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],f.col,a,f.r);}continue;}
    put(f.add?A:B,[f.x,f.y,f.z],f.col,a,f.r);}
  if(!A.length&&!B.length)return;
  if(!cbSprV){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    for(const [nm,sz,off] of[['aPos',3,0],['aCorner',2,3],['aCol',4,5],['aSize',1,9]]){const l=PS.a[nm];if(l==null||l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,40,off*4);}gl.bindVertexArray(null);cbSprV={vao,buf};}
  gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uVP,false,VPm);gl.uniform3fv(PS.u.uR,RT);gl.uniform3fv(PS.u.uU,UP);gl.depthMask(false);gl.bindVertexArray(cbSprV.vao);gl.bindBuffer(gl.ARRAY_BUFFER,cbSprV.buf);
  if(B.length){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(B),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,B.length/10);}
  if(A.length){gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,A.length/10);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}
  gl.depthMask(true);gl.bindVertexArray(null);}
function cbFixPick(V,D){let best=null,bf=2;for(const z of ZK){const f=cbZf(V,D,z);if((D.z[z]||0)>0.01&&f<bf){bf=f;best={z};}}if(best)return best;
  const c=V.comps.find(c=>(D.c[c.key]||0)>0.01);return c?{c}:null;}
function cbFixAmt(V,D,hp){let left=hp;for(let n=0;n<40&&left>0.001;n++){const t=cbFixPick(V,D);if(!t)break;const k=t.z?'z':'c',id=t.z||t.c.key,v=D[k][id];const a=Math.min(v,left);D[k][id]=v-a;if(D[k][id]<0.01)delete D[k][id];left-=a;}return hp-left;}
function cbRepairStep(dt){if(!cbHasDmg(CFG.dmg)||timeScale<=0)return;const V=cbMe();if(!V)return;const D=cbD(CFG.dmg);
  if(!items.some(o=>CB_FIXT.includes(o.t)))return;const e=jobE('mech');if(e<=0)return;
  if((INV.spare||0)<0.01){const now=performance.now();if(now-cbFixWarn>20000){cbFixWarn=now;toast('予備部品が無いので、走りながらの修理ができません（都市の交易で買えます）');}return;}
  const hp=Math.min(0.6*e*dt,(INV.spare||0)*100);const got=cbFixAmt(V,D,hp);INV.spare=Math.max(0,(INV.spare||0)-got/100);
  if(!cbHasDmg(D)){toast('走りながらの修理が終わりました');try{save();saveInv();}catch(e){}}}
function cbLost(V,D){let hp=0,nb=0;for(const z of ZK)hp+=D.z[z]||0;for(const c of V.comps){hp+=Math.min(c.hp,D.c[c.key]||0);if(cbBroken(D,c))nb++;}return{hp,nb,cost:Math.ceil(hp*PX.fix.hp+nb*PX.fix.part)};}
function cbFixAll(){CFG.dmg={z:{},c:{}};if(CB.opp)CB.opp.dmg={z:{},c:{}};try{save();}catch(e){}cbLog('全部直しました');cbPanelUpd();}
function dmgAddHit(D,hit,W_,res,z,T){D.h=D.h||[];const ty=DMGT[res]!=null?DMGT[res]:1,he=/he|mortar|missile/.test(W_.k);
  const s=clamp(0.22+W_.d/45,0.22,2.4)*(he?1.35:1),d=hit.dl,r2=v=>Math.round(v*100)/100;let p=hit.pl;
  // 当たった箱は履帯などを含む大きめの箱なので、車体の箱まで弾の向きに進めた所を跡の位置にする（車体に当たらないときはそのまま）
  if(T&&z[0]!=='G'){const lo=[-T.L/2,T.cl,-T.W/2],hi=[T.L/2,T.H,T.W/2];let t0=0,t1=4,ok=true;
    for(let i=0;i<3&&ok;i++){if(Math.abs(d[i])<1e-6){if(p[i]<lo[i]||p[i]>hi[i])ok=false;continue;}let u=(lo[i]-p[i])/d[i],v=(hi[i]-p[i])/d[i];if(u>v){const q=u;u=v;v=q;}t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)ok=false;}
    if(ok)p=[p[0]+d[0]*t0,p[1]+d[1]*t0,p[2]+d[2]*t0];}
  for(const q of D.h)if(q[6]===ty&&Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<0.12){q[7]=r2(Math.min(2.6,Math.max(q[7],s)+0.03));return;}
  D.h.push([r2(p[0]),r2(p[1]),r2(p[2]),r2(d[0]),r2(d[1]),r2(d[2]),ty,r2(s),ZK.indexOf(z)]);
  while(D.h.length>24){const n=D.h.findIndex(q=>q[6]<2);D.h.splice(n>=0?n:0,1);}}
function dmgLoc(P){if(!P._dl){const g=n=>gl.getUniformLocation(P.p,n);P._dl={on:g('uDOn'),n:g('uDN'),fr:g('uDFr'),z:g('uDZ'),h:g('uDH'),b:g('uDB'),inv:g('uDInv')};}return P._dl;}
function dmgInv(m){const I=M4.id();for(let r=0;r<3;r++)for(let c=0;c<3;c++)I[c*4+r]=m[r*4+c];for(let r=0;r<3;r++)I[12+r]=-(I[r]*m[12]+I[4+r]*m[13]+I[8+r]*m[14]);return I;}
// シェーダーに傷みを渡す。M＝車両を描く行列（車両の中の位置→描く位置）
function dmgSet(V,D,M){if(!gl||!PM||!dmgVis()||!dmgAny(V,D)){dmgOff();return false;}D=cbD(D);
  for(let k=0;k<7;k++)DMG.Z[k]=1-cbZf(V,D,ZK[k]);
  const H=DMG.H;H.fill(0);let n=0;const put=(x,y,z,ty,dx,dy,dz,s)=>{if(n>=24)return;const o=n*8;H[o]=x;H[o+1]=y;H[o+2]=z;H[o+3]=ty;H[o+4]=dx;H[o+5]=dy;H[o+6]=dz;H[o+7]=s;n++;};
  for(const c of V.comps)if(cbBroken(D,c)&&c.kind!=='eng')put(c.pos[0],c.pos[1],c.pos[2],c.kind==='cab'?4:3,0,0,0,c.kind==='weap'?1.1*Math.sqrt(c.sk||1):1.2);
  const hs=D.h||[];for(let i=hs.length-1;i>=0&&n<24;i--){const q=hs[i];put(q[0],q[1],q[2],q[6],q[3],q[4],q[5],q[7]);}
  const inv=dmgInv(M);
  for(const P of[PM,PN]){if(!P)continue;const u=dmgLoc(P);if(!u.on)continue;gl.useProgram(P.p);gl.uniform1f(u.on,1);gl.uniform1f(u.n,n);gl.uniform1f(u.fr,V.front||1);
    gl.uniform1fv(u.z,DMG.Z);gl.uniform4fv(u.h,H);gl.uniform4f(u.b,V.L/2,V.W/2,V.FY,V.H-0.35);gl.uniformMatrix4fv(u.inv,false,P===PN?M4.mul(dmgInv(M),M):inv);}
  gl.useProgram(PM.p);return true;}
function dmgOff(){if(!gl)return;for(const P of[PM,PN]){if(!P)continue;const u=dmgLoc(P);if(!u.on)continue;gl.useProgram(P.p);gl.uniform1f(u.on,0);}if(PM)gl.useProgram(PM.p);}
// 壊れた回る武装：砲身の向きへ下げて斜めに止まる（2B）
function dmgTilt(e,R,V,D){const w=V.weaps.find(q=>q.rotId===e.id);if(!w||!cbBroken(D,w))return R;
  const d0=w.base,dx=R[0]*d0[0]+R[8]*d0[2],dz=R[2]*d0[0]+R[10]*d0[2],l=Math.hypot(dx,dz)||1,kx=dz/l,kz=-dx/l;
  const a=(0.16+0.06*Math.sin(e.id*7.1))*1,c=Math.cos(a),s=Math.sin(a),t=1-c,T=M4.id();
  T[0]=t*kx*kx+c;T[1]=s*kz;T[2]=t*kx*kz;T[4]=-s*kz;T[5]=c;T[6]=s*kx;T[8]=t*kx*kz;T[9]=-s*kx;T[10]=t*kz*kz+c;
  const [px,py,pz]=e.pivot;return M4.mul(M4.tr(px,py-0.04,pz),M4.mul(T,M4.mul(M4.ry(0.05*Math.sin(e.id*3.3)),M4.mul(M4.tr(-px,-py,-pz),R))));}
function dmgSparks(p,n,sp){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,u=Math.random()*0.9+0.2,v=(sp||4)*(0.5+Math.random());
  dfx({x:p[0],y:p[1],z:p[2],vx:Math.cos(a)*v*0.8,vy:u*v,vz:Math.sin(a)*v*0.8,g:9.8,r:0.05+Math.random()*0.04,gr:-0.05,col:[1,0.85,0.4],a:1,life:0.35+Math.random()*0.35,max:0.7,add:1});}}
function dmgBurst(p,big){const k=big?1.5:1;
  dfx({x:p[0],y:p[1],z:p[2],r:0.6*k,gr:4*k,col:[1,0.6,0.2],a:1,life:0.28,max:0.28,add:1});
  dfx({x:p[0],y:p[1]+0.2,z:p[2],r:0.5*k,gr:1.6,col:[0.16,0.15,0.14],a:0.7,life:2.4,max:2.4,vy:1.3});dmgSparks(p,big?16:9,big?6:4);}
function dmgZonePt(V,z){const fr=V.front||1,j=()=>(Math.random()-0.5),ex=V.L/2+0.3,ez=V.W/2+0.3,ym=V.FY+(V.H-V.FY)*(0.45+j()*0.4);
  switch(z){case'F':return[fr*ex,ym,j()*V.W*0.8];case'B':return[-fr*ex,ym,j()*V.W*0.8];
    case'R':return[j()*V.L*0.8,ym,fr*ez];case'L':return[j()*V.L*0.8,ym,-fr*ez];
    case'T':return[j()*V.L*0.8,V.H+0.2,j()*V.W*0.8];case'GR':return[j()*V.hl*1.2,V.FY*0.5,fr*V.hw*0.9];default:return[j()*V.hl*1.2,V.FY*0.5,-fr*V.hw*0.9];}}
function dmgEmit(V,D,S,dt){if(!dt||!V||!D||mode==='in')return;if(!DRIVE.on)dt*=0.5;/* 工房では半分の量 */D=cbD(D);const W_=p=>(cbToW(S,p)),wreck=cbWreck(V,D);
  const hs=D.h||[];
  ZK.forEach((z,zi)=>{const d=1-cbZf(V,D,z);if(d<0.3)return;
    const pens=hs.filter(q=>q[8]===zi&&q[6]===2).slice(-3),fix=(V._dzp=V._dzp||{})[z]||(V._dzp[z]=dmgZonePt(V,z)),pt=()=>{if(pens.length){const q=pens[(Math.random()*pens.length)|0];return[q[0]-q[3]*0.3,q[1]-q[4]*0.3,q[2]-q[5]*0.3];}return fix;};
    if(d>0.5)for(let i=dmgRate((d-0.45)*5,dt);i-->0;){const p=W_(pt()),g=0.45-d*0.3;dfx({x:p[0],y:p[1],z:p[2],r:0.18,gr:0.45+d*0.35,col:[g,g*0.97,g*0.93],a:0.28+d*0.14,life:2.2,max:2.2,vy:1+d*0.6});}
    if(d>0.75||wreck&&z[0]!=='G')for(let i=dmgRate(wreck?26:20,dt);i-->0;){const p=W_(pt());dfx({x:p[0]+(Math.random()-0.5)*0.3,y:p[1],z:p[2]+(Math.random()-0.5)*0.3,r:0.3+Math.random()*0.2,gr:-0.3,col:[1,0.45+Math.random()*0.25,0.12],a:0.9,life:0.45,max:0.45,vy:1.8,add:1});}
    if(Math.random()<dt*0.5*d)dmgSparks(W_(pt()),5,3.5);
    if(d>0.7&&Math.random()<dt*0.07)dmgBurst(W_(pt()),false);
    if(z[0]==='G'&&d>0.35)for(let i=dmgRate(1.5*d,dt);i-->0;){const p=W_(dmgZonePt(V,z));dfx({x:p[0],y:p[1],z:p[2],vy:-0.3,g:6,r:0.05,gr:0,col:[0.08,0.06,0.04],a:0.95,life:0.35,max:0.35});}});
  for(const c of V.comps){if(!cbBroken(D,c))continue;const p=W_(c.kind==='eng'?[c.pos[0]+(Math.random()-0.5)*V.hl,0.4,c.pos[2]+(Math.random()-0.5)*V.hw]:c.pos);
    if(c.kind==='eng'){for(let i=dmgRate(2,dt);i-->0;)dfx({x:p[0],y:p[1],z:p[2],vy:-0.3,g:6,r:0.06,gr:0,col:[0.07,0.05,0.03],a:0.95,life:0.3,max:0.3});
      for(let i=dmgRate(1.2,dt);i-->0;)dfx({x:p[0],y:p[1],z:p[2],r:0.3,gr:1.1,col:[0.2,0.19,0.18],a:0.5,life:2,max:2,vy:1.2});continue;}
    for(let i=dmgRate(2.2,dt);i-->0;)dfx({x:p[0]+(Math.random()-0.5)*0.4,y:p[1]+0.3,z:p[2]+(Math.random()-0.5)*0.4,r:0.16,gr:0.55,col:[0.15,0.14,0.13],a:0.45,life:2.4,max:2.4,vy:1.1});
    if(c.kind==='weap')for(let i=dmgRate(3,dt);i-->0;)dfx({x:p[0],y:p[1]+0.2,z:p[2],r:0.15,gr:-0.1,col:[1,0.5,0.15],a:0.85,life:0.4,max:0.4,vy:1.5,add:1});}
  if(wreck)for(let i=dmgRate(2.5,dt);i-->0;){const p=W_([(Math.random()-0.5)*V.hl,V.H,(Math.random()-0.5)*V.hw]);dfx({x:p[0],y:p[1],z:p[2],r:0.4,gr:0.8,col:[0.12,0.115,0.11],a:0.42,life:3.2,max:3.2,vy:2});}}
function dmgFxStep(dt){if(!dt)return;for(const f of DMG.fx){f.life-=dt;if(f.g)f.vy=(f.vy||0)-f.g*dt;f.x+=(f.vx||0)*dt;f.y+=(f.vy||0)*dt;f.z+=(f.vz||0)*dt;f.r=Math.max(0.01,f.r+(f.gr||0)*dt);}
  DMG.fx=DMG.fx.filter(f=>f.life>0);}

// ---- 試験場の小窓：相手を選ぶ・撃つ／止める・撃ち返す・狙う所・全部直す ----
const CBFOE=[]; // 試験場で選べる敵の生き物（js/wild.js が足す）：{g,name,sm,img,src}
function cbBarsHTML(V,D,title){const C=cbCtrl(V,D,V===cbMe()&&STATS.fire?STATS.fire.bonus:null),sm=cbSpeedMul(V,D),wr=cbWreck(V,D);
  const bar=z=>{const f=cbZf(V,D,z),Q=V.zones[z];const col=f>0.6?'#7ac070':f>0.3?'#e0b040':'#e05a40';
    return`<div style="display:flex;align-items:center;gap:5px;font-size:12px"><span style="width:4.6em;white-space:nowrap">${V.cr&&V.cr.K.zn[z]||V.an&&V.K.zn&&V.K.zn[z]||ZN[z]}</span><span style="flex:1;height:7px;background:#3a332a;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round(f*100)}%;background:${col}"></i></span><span style="width:8.4em;text-align:right;opacity:.85;white-space:nowrap;font-size:12px" title="耐久 ${Math.round(f*Q.hp)}/${Q.hp}・装甲 ${Math.round(Q.mm)}mm（覆う所 ${Math.round(Q.cov*100)}%）">${Math.round(f*100)}%・装甲${Math.round(Q.mm)}mm</span></div>`;};
  const br=V.comps.filter(c=>cbBroken(D,c)).map(c=>c.name);
  return`<div style="margin:4px 0 2px"><b>${title}</b>${wr?' <span style="color:#ff7050">大破</span>':sm<=0?' <span style="color:#ff7050">動けない</span>':sm<0.99?` <span style="color:#e0b040">速さ${Math.round(sm*100)}%</span>`:''}</div>${ZK.map(bar).join('')}
    <div style="font-size:12px;opacity:.85;margin-top:2px">${V.cr?crLine(V,D):V.an?'弱ると動きがにぶります':`火器管制席 ${C.seats}・撃てる火器 ${C.list.length}/${C.all}門・席の受け持ち ${C.man.length}門${C.bonus?'・命中の補正+'+C.bonus+'%':''}`}${br.length?'<br><span style="color:#ff9070">壊れた部品：'+br.join('・')+'</span>':''}</div>`;}
function cbPanel(){let el=document.getElementById('cbPanel');if(!CB.on||!TC.on){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='cbPanel';el.style.cssText='position:fixed;left:8px;top:150px;z-index:41;width:min(320px,48vw);max-height:calc(100vh - 400px);overflow:auto;background:rgba(28,24,20,0.92);border:1px solid #6a5a40;border-radius:10px;padding:7px 9px;color:#f0e6d2;font-size:13px;touch-action:manipulation';document.body.appendChild(el);}
  const B=(k,on,n,x)=>`<button data-cb="${k}" style="margin:2px;padding:6px 8px;border-radius:7px;border:1px solid #7a6a4a;background:${on?'#e8a23a':'#3a3228'};color:${on?'#201810':'#f0e6d2'};font-size:13px;touch-action:manipulation" ${x||''}>${n}</button>`;
  const O=CB.opp;
  el.innerHTML=`<div style="display:flex;align-items:center"><b style="flex:1">⚔ 射撃の試験</b>${B('min',CB.min,CB.min?'▸ 広げる':'▾ 小さく')}${B('x',false,'✕')}</div>
    <div>${B('pick',!O,O?'相手を替える':'相手を選ぶ')}${O?B('rm',false,'相手を下げる'):''}</div>
    <div>${B('fire',CB.fire,CB.fire?'■ 撃つのを止める':'▶ 撃つ',O?'':'disabled')}${B('back',CB.back,O&&(O.cr||O.an)?(CB.back?'襲ってくる：する':'襲ってくる：しない'):CB.back?'撃ち返す：する':'撃ち返す：しない')}</div>
    <div>${B('dodge',CB.dodge,CB.dodge?'🌀 かわす：自動で動く':'かわす：しない（下の「動き」で動かす）')}</div>
    <div style="margin-top:2px">狙う所 ${B('aim:auto',CB.aim==='auto','おまかせ')}${B('aim:gear',CB.aim==='gear',O&&(O.cr||O.an)?'脚':'足回り')}${B('aim:weap',CB.aim==='weap',O&&(O.cr||O.an)?'ハサミ':'武装')}</div>
    <div>${B('fix',false,'🔧 自分も相手も直す')}</div><div id="cbStat" style="${CB.min?'display:none':''}"></div>`;
  el.querySelectorAll('[data-cb]').forEach(b=>b.onclick=()=>{const k=b.dataset.cb;
    if(k==='x'){CB.on=false;cbClear();cbPanel();tcPanel();return;}if(k==='min'){CB.min=!CB.min;cbPanel();return;}
    if(k==='pick'){cbPick();return;}if(k==='rm'){cbClear();cbPanel();return;}
    if(k==='fire'){cbFire(!CB.fire);cbPanel();return;}if(k==='dodge'){CB.dodge=!CB.dodge;cbPanel();return;}if(k==='back'){CB.back=!CB.back;cbPanel();return;}
    if(k.startsWith('aim:')){CB.aim=k.slice(4);cbPanel();return;}if(k==='fix'){cbFixAll();return;}});
  cbPanelUpd();}
function cbPanelUpd(){const el=document.getElementById('cbStat');if(!el)return;const me=cbMe();if(!me){el.innerHTML='';return;}
  const Q=HU.tc?HU.tc.reduce((a,b)=>a+b[1],0):0;let h=(Q>1||HU.wait?`<div style="margin-top:3px;font-size:15px"><b>${HU.wait?`用意しています ${HU.L.length}／${Q}頭`:`残り ${HU.L.filter(O=>!O.dead).length}／${Q}頭`}</b></div>`:'')+cbBarsHTML(me,cbD(CFG.dmg||(CFG.dmg={z:{},c:{}})),'自分');
  if(CB.opp){const d=Math.round(Math.hypot(CB.opp.x-VEH.x,CB.opp.z-VEH.z));h+=cbBarsHTML(CB.opp,CB.opp.dmg,`相手「${CB.opp.name.replace(/</g,'&lt;')}」 ${d}m`);}
  h+=`<div style="margin-top:4px;font-size:12px;line-height:1.45;opacity:.9">${CB.log.map(s=>'・'+s.replace(/</g,'&lt;')).join('<br>')}</div>`;el.innerHTML=h;}
function cbFire(on){if(on===CB.fire)return;CB.fire=on;if(on){CB.bat0=battle;if(!battle){battle=true;try{redecideAll();}catch(e){}}}else if(!CB.bat0&&battle){battle=false;try{redecideAll();}catch(e){}}
  const b=document.getElementById('bBattle');if(b){b.classList.toggle('on',battle);b.textContent=battle?'⚠ 配置解除':'⚠ 戦闘配置';}if(document.getElementById('cbPanel'))cbPanel();}
/* 敵の生き物の組（配置案1「絵を押して足す」。作者が選択 2026-12-26）：絵を押すと1頭ふえ、下の帯の「出す」で、選んだ組が一度に出る。選んだ組は端末に覚える（crawlerFoe） */
function cbFoeUI(box,close){const el=box.querySelector('#cbFoe');if(!el||!CBFOE.length)return;let N={};try{N=JSON.parse(localStorage.getItem('crawlerFoe'))||{};}catch(e){}const K=CBFOE.map(x=>x.src.wl),F={};for(const k of K){const n=Math.min(N[k]|0,wldFmax(k),WLDFM.all-Object.values(F).reduce((a,b)=>a+b,0));if(n>0)F[k]=n;}
  const sb='width:44px;height:44px;min-height:44px;padding:0;margin:0;font-size:22px;border-radius:8px;border:1px solid #7a6a4a;background:#4a4032;color:#f0e6d2;flex:none;touch-action:manipulation';
  el.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:8px;margin:8px 0">${CBFOE.map(x=>{const k=x.src.wl;return`<div data-fc="${k}" style="border:2px solid #6a5a40;border-radius:8px;background:#3a3228;padding:4px;min-width:0"><button data-fa="${k}" title="${x.sm}" style="display:block;width:100%;margin:0;padding:0;border:0;background:none;color:#f0e6d2;white-space:normal;touch-action:manipulation"><img src="${x.img}" alt="" style="display:block;width:100%;aspect-ratio:8/5;object-fit:cover;border-radius:5px"><span style="display:block;font-size:14px;font-weight:700;line-height:1.3;margin-top:4px">${x.name}</span><small style="display:block;font-size:12px;line-height:1.3;opacity:.75">${x.sm}</small></button><div style="display:flex;align-items:center;justify-content:space-between;height:44px;margin-top:4px"><button data-fm="${k}" aria-label="${x.name}を1頭へらす" style="${sb}">−</button><b data-fn="${k}" style="font-size:20px"></b><button data-fp="${k}" aria-label="${x.name}を1頭ふやす" style="${sb}">＋</button></div></div>`;}).join('')}</div>`;
  const ft=document.createElement('div');ft.id='cbFoeB';ft.style.cssText='position:sticky;bottom:-10px;z-index:2;display:flex;align-items:center;gap:8px;margin:0 -10px;padding:8px 10px;background:#1a1510;border-top:1px solid #6a5a40;border-bottom:1px solid #6a5a40;min-height:64px;box-sizing:border-box';ft.innerHTML='<div data-fl style="flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:2px 6px;align-items:center;font-size:14px"></div><button data-fz style="min-height:44px;margin:0;font-size:14px;flex:none">空にする</button><button data-fg style="min-height:48px;min-width:112px;margin:0;font-size:16px;font-weight:700;flex:none"></button>';el.after(ft);
  const all=()=>Object.values(F).reduce((a,b)=>a+b,0),up=()=>{const T=all();for(const k of K){const n=F[k]||0,c=el.querySelector(`[data-fc="${k}"]`);c.style.borderColor=n?'#e8a23a':'#6a5a40';el.querySelector(`[data-fn="${k}"]`).textContent=n||'';el.querySelector(`[data-fm="${k}"]`).style.visibility=n?'':'hidden';const p=el.querySelector(`[data-fp="${k}"]`);p.disabled=n>=wldFmax(k)||T>=WLDFM.all;p.style.opacity=p.disabled?.35:1;}
    ft.querySelector('[data-fl]').innerHTML=T?CBFOE.filter(x=>F[x.src.wl]).map(x=>`<span style="display:inline-flex;align-items:center;gap:4px"><img src="${x.img}" alt="${x.name}" style="width:32px;height:24px;object-fit:cover;border-radius:3px"><b>×${F[x.src.wl]}</b></span>`).join('')+(T>=WLDFM.all?`<span style="font-size:12px;color:#e8a23a">全部で${WLDFM.all}頭まで</span>`:''):'<span style="opacity:.8">絵を押すと、1頭ふえます</span>';
    const g=ft.querySelector('[data-fg]');g.textContent=T?`${T}頭を出す`:'出す';g.disabled=!T;g.style.background=T?'#e8a23a':'#3a3228';g.style.color=T?'#201810':'#a09078';ft.querySelector('[data-fz]').style.visibility=T?'':'hidden';try{localStorage.setItem('crawlerFoe',JSON.stringify(F));}catch(e){}};
  const add=(k,d)=>{const n=(F[k]||0)+d;if(d>0&&(n>wldFmax(k)||all()>=WLDFM.all)){toast(n>wldFmax(k)?`${WLDK[k].n}は${wldFmax(k)}頭までです`:`全部で${WLDFM.all}頭までです`);return;}if(n>0)F[k]=n;else delete F[k];up();};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.fa)add(d.fa,1);else if(d.fp)add(d.fp,1);else if(d.fm)add(d.fm,-1);};ft.querySelector('[data-fz]').onclick=()=>{for(const k in F)delete F[k];up();};
  ft.querySelector('[data-fg]').onclick=()=>{if(!all())return;const L=K.filter(k=>F[k]).map(k=>[k,F[k]]);close();toast('相手を用意しています…');setTimeout(()=>cbSetOpp({wl:L}),30);};up();}
async function cbPick(){let ov=document.getElementById('cbPick');if(ov)ov.remove();ov=document.createElement('div');ov.id='cbPick';
  ov.style.cssText='position:fixed;inset:0;z-index:80;background:rgba(10,8,6,0.6);display:flex;align-items:center;justify-content:center';document.body.appendChild(ov);
  const box=document.createElement('div');box.style.cssText='background:#241e18;border:1px solid #6a5a40;border-radius:12px;padding:10px;color:#f0e6d2;width:min(560px,94vw);max-height:84vh;overflow:auto';ov.appendChild(box);
  box.innerHTML='<div style="display:flex"><b style="flex:1;font-size:16px;align-self:center">相手を選ぶ</b><button data-c="x" style="min-width:44px;min-height:44px">✕</button></div><div id="cbFoe"></div><div id="cbPickL">読み込み中…</div>';
  box.querySelector('[data-c="x"]').onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove();};
  const L_=[];for(const [k,v] of Object.entries(CRK))L_.push({g:'敵の生き物',name:v.n,sm:v.sm,img:v.img,src:{data:CRD[k],name:v.n,cr:k}});cbFoeUI(box,()=>ov.remove());
  for(const [k,v] of Object.entries(SAMPLEV))if(!CRK[k])L_.push({g:'見本の車両',name:v.n,sm:v.sm,src:{sample:k,name:v.n}});
  for(const v of garageList())if(v.data)L_.push({g:'車庫',name:v.name,img:v.img,sm:(()=>{try{return vehSummary(JSON.parse(v.data));}catch(e){return'';}})(),src:{data:v.data,name:v.name}});
  try{const a=await shAll();const fs=a.filter(x=>x.kind==='f');for(const v of a)if(v.kind==='v'&&v.data){const f=fs.find(x=>x.id===v.folder);L_.push({g:'受け渡し'+(f?'「'+f.name+'」':''),name:v.name,img:v.img,sm:SHFROM[v.from]||'',src:{data:v.data,name:v.name}});}}catch(e){}
  const el=box.querySelector('#cbPickL');let h='',g0='';L_.forEach((x,n)=>{if(x.g!==g0){g0=x.g;h+=`<div style="margin:8px 0 3px;font-weight:700">${x.g.replace(/</g,'&lt;')}</div>`;}
    h+=`<button data-n="${n}" style="display:inline-flex;flex-direction:column;align-items:center;width:156px;margin:3px;padding:5px;white-space:normal;border-radius:8px;border:1px solid #6a5a40;background:#3a3228;color:#f0e6d2;vertical-align:top">${x.img?`<img src="${x.img}" style="width:136px;height:85px;object-fit:cover;border-radius:5px">`:'<div style="width:136px;height:85px;display:flex;align-items:center;justify-content:center;opacity:.6;font-size:12px">絵なし</div>'}<span style="font-size:13px;margin-top:3px">${x.name.replace(/</g,'&lt;')}</span><small style="opacity:.7;font-size:12px">${(x.sm||'').replace(/</g,'&lt;')}</small></button>`;});
  el.innerHTML=h||'車両がありません';el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const x=L_[+b.dataset.n];ov.remove();toast(x.src.cr||x.src.wl?'相手を用意しています…':'相手の車両を組み立てています…');setTimeout(()=>cbSetOpp(x.src),30);});}
function isWpnS(s){return !!(s&&typeof s.e==='string'&&s.e.startsWith('wpn_')&&EDGET[s.e]);}
function xfPartM(p,M){for(const f of p.faces||[]){f.v=f.v.map(q=>m4pt(M,q));if(f.fc)f.fc=m4pt(M,f.fc);if(f.n){f.n=norm(m4dir(M,f.n));f.s=shadeOf(f.n);}}
  if(p.cx!=null){const m=m4pt(M,[p.cx,p.cy,p.cz]);p.cx=m[0];p.cy=m[1];p.cz=m[2];}
  if(p.lines)for(const g of p.lines){g.segs=g.segs.map(([u,v])=>[m4pt(M,u),m4pt(M,v)]);if(g.c)g.c=m4pt(M,g.c);if(g.n)g.n=m4dir(M,g.n);}if(p.beam)p.beam=m4dir(M,p.beam);}
// 面に対する置き方：武装の「上」を面の向きにそろえる。前（砲身の向き）は車両の前を面に写した向き（前後の面では面に沿った上向き）。a で面の上で回す
function wpnFrame(P,N,s){const d=ITEMS[EDGET[s.e].w],sz=clamp(s.sz||1,1,3),fw=d.w*sz,fd=d.d*sz,r=Math.max(fw,fd)/2;N=norm(N);
  const prj=v=>{const k=v3.dot(v,N);return[v[0]-N[0]*k,v[1]-N[1]*k,v[2]-N[2]*k];};let f=prj([FRONT>0?1:-1,0,0]);if(Math.hypot(...f)<0.3)f=prj([0,1,0]);if(Math.hypot(...f)<0.3)f=prj([0,0,1]);f=norm(f);
  const a=(s.a||0)*Math.PI/180,Z0=norm(v3.cross(f,N));f=norm([f[0]*Math.cos(a)-Z0[0]*Math.sin(a),f[1]*Math.cos(a)-Z0[1]*Math.sin(a),f[2]*Math.cos(a)-Z0[2]*Math.sin(a)]);const Z=norm(v3.cross(f,N));
  const top=N[1]>0.97;return{top,N,f,Z,Q:P.slice(),r,fw,fd,sz};}
// 1つの武装を作る（静かな部品は out、回る部分は WPNROT へ）
function wpnBuild(s,P,N,q){const E=EDGET[s.e],k=E&&E.w,d=ITEMS[k];if(!d)return[];const F=wpnFrame(P,N,s);if(!F)return[];
  const it={id:WPNID0-q,t:k,i:-60,j:-60,lv:0,r:0};if(F.sz>1)it.sz=F.sz;if(s.el)it.el=s.el;if(s.pc)it.pc=s.pc;
  const out=[],RS=[],old=ROTSINK;ROTSINK=RS;try{buildItemParts(it,out);}finally{ROTSINK=old;}
  const c=[it.i+F.fw/2-L/2,lvY(0),it.j+F.fd/2-W/2],RF=M4.id();RF[0]=F.f[0];RF[1]=F.f[1];RF[2]=F.f[2];RF[4]=F.N[0];RF[5]=F.N[1];RF[6]=F.N[2];RF[8]=F.Z[0];RF[9]=F.Z[1];RF[10]=F.Z[2];
  const XM=M4.mul(M4.tr(F.Q[0],F.Q[1],F.Q[2]),M4.mul(RF,M4.tr(-c[0],-c[1],-c[2])));
  for(const p of out)xfPartM(p,XM);const lvk=Math.max(0,wlLv(F.Q));
  let ht=0.5*F.sz;for(const e of RS){let y=-1e9;for(const p of e.parts||[])for(const f of p.faces||[])for(const v of f.v||[])if(v[1]>y)y=v[1];if(y>-1e8)ht=Math.max(ht,y-c[1]);e.xf=e.xf?M4.mul(XM,e.xf):XM;e.lv=lvk;e.wq=q;WPNROT.push(e);}
  const mh=0.8*ht,pos=[F.Q[0]+F.N[0]*mh,F.Q[1]+F.N[1]*mh,F.Q[2]+F.N[2]*mh];
  WPNINFO.push({q,k,id:it.id,sz:F.sz,top:F.top,N:F.N,f:F.f,Z:F.Z,ht,pos,reach:d.w*F.sz*0.7,hasRot:RS.length>0,Q:F.Q});
  for(const p of out)p.item=it.id;return out;}
function wpnBB(p){if(p._bb)return p._bb;const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const f of p.faces||[])for(const v of f.v||[])for(let i=0;i<3;i++){if(v[i]<b[i])b[i]=v[i];if(v[i]>b[i+3])b[i+3]=v[i];}return p._bb=b;}
// 撃つ高さ：回る部分のいちばん上と付け根の間（8割の高さ）。低い柵の上から撃てる
function wpnMuzzleY(w){if(w.surf)return w.pos[1];const e=w.rotId!=null&&(VS.rot||[]).find(x=>x.id===w.rotId);if(!e||!e.pivot)return w.pos[1]+0.05;let y=-1e9;for(const p of e.parts||[])for(const f of p.faces||[])for(const v of f.v||[])if(v[1]>y)y=v[1];
  const M=e.xf||M4.id(),b=m4pt(M,e.pivot)[1],t=m4pt(M,[e.pivot[0],y,e.pivot[2]])[1];return t>b?b+0.8*(t-b):w.pos[1]+0.05;}   // 撃つ高さ＋0.6mより低い物は、砲身を上げて越えて撃てる
function wpnOcclude(V){const parts=(VS.base||[]).concat(VS.hpx||[]);for(const g of VS.lv||[])parts.push(...g.nw,...g.wf,...g.pf);parts.push(...(VS.bk||[]));
  for(const w of V.weaps){if(w.key[0]==='a'||w.key.startsWith('sp')||w.st.k==='mortar'||w.st.k==='missile'){w.blk=null;continue;}
    const O=[w.pos[0],wpnMuzzleY(w),w.pos[2]],own=w.pid,ownQ=w.bq;
    const cand=parts.filter(p=>{if(p.rail||(own!=null&&p.item===own))return false;if(ownQ!=null&&p.bsq===ownQ)return false;const b=wpnBB(p);return b[1]-0.01<=O[1]&&b[4]>=O[1]+WLOW&&b[0]<O[0]+30&&b[3]>O[0]-30&&b[2]<O[2]+30&&b[5]>O[2]-30;});
    const blk=new Array(WBIN).fill(false);
    for(let n=0;n<WBIN;n++){const a=(n+0.5)/WBIN*Math.PI*2,D=[Math.cos(a),0,-Math.sin(a)];
      for(const p of cand){const b=p._bb;let t0=0,t1=30;for(const i of[0,2]){if(Math.abs(D[i])<1e-9){if(O[i]<b[i]||O[i]>b[i+3]){t0=2;t1=1;break;}continue;}let ta=(b[i]-O[i])/D[i],tb=(b[i+3]-O[i])/D[i];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);}
        if(t0>t1)continue;const h=rayHit([p],O,D);if(h&&h.t>0.15&&h.t<30){blk[n]=true;break;}}}
    w.blk=blk;}}
// 撃てる向きの広さ（度）：面の外側の範囲で、さえぎられていない所
function wpnOpenDeg(w){let n=0;for(let b=0;b<WBIN;b++){const a=(b+0.5)/WBIN*Math.PI*2;const al=cbWrap(a-cbAng(w.base));if(w.nrm){if(Math.cos(a)*w.nrm[0]-Math.sin(a)*w.nrm[2]<-0.05&&Math.abs(w.nrm[1])<0.97)continue;}else if(w.arc<Math.PI&&Math.abs(al)>w.arc)continue;if(w.blk&&w.blk[b])continue;n++;}return Math.round(n*360/WBIN);}

/* ---- 置く：武装を選んで、横の壁・ブロック・装甲床をタップ（屋根・甲板の上向きの面は今までどおりマスに置く） ---- */
function bkPickB(x,y){const [O,D]=bkRay(x,y);let best=null;for(const p of VS_BK){if(p.bk==null)continue;const h=rayHit([p],O,D);if(h&&(!best||h.t<best.t)){best=h;best.k=p.bk;}}return best;}
function wpnSurfHit(x,y){const bh=bkPickB(x,y),ah=afPick(x,y),wh=bodyHit(x,y);let typ=null,h=null;
  for(const [t,v] of[['bk',bh],['af',ah],['wl',wh]])if(v&&(!h||v.t<h.t-0.02)){h=v;typ=t;}return h?{typ,h}:null;}
function wpnMirror(typ,h){const m=typ==='bk'?bsMirrorHit(h):typ==='af'?afMirrorHit(h):wlMirrorHit(h);if(m)return{typ,h:m};
  for(const [t,f] of[['bk',bsMirrorHit],['af',afMirrorHit],['wl',wlMirrorHit]]){const r=f(h);if(r)return{typ:t,h:r};}return null;}
function wpnPlace(x,y){const S=wpnSurfHit(x,y);if(!S)return false;const it=pickItemRay(x,y);if(it&&PIRT<S.h.t-0.05)return false;
  const N=norm(S.h.n);if(S.typ==='wl'&&N[1]>0.97&&!CFG.tb/* 街の建物（js/town-mod.js）は床のマスがないので、屋根にも面に沿って付ける */)return false;   // 平らな屋根・甲板はマスに置く（今までどおり）。傾いた面・横・下の面は面に沿って付ける
  if(!editable()){toast('改造は都市の中でだけできます');return true;}
  CFG.bs=Array.isArray(CFG.bs)?CFG.bs:[];if(CFG.bs.length>=399){toast('表面の部品は400までです');return true;}
  const keep={e:WPN_PRE+tool};if(ITEMS[tool].wsz&&WEAPSZ>1)keep.sz=WEAPSZ;if(PRE&&PRE.el)keep.el=PRE.el;
  const h=snapHit(S.h,wpnParts(S.typ,S.h)),e1=bsEntry(S.typ,h,Object.assign({},keep));if(!e1)return true;
  e1._0={sz:e1.sz||1,a:0,el:e1.el||0};pushHist();CFG.bs.push(e1);const q=CFG.bs.length-1;let sym=false;
  if(BKS&&BKS.mir&&Math.abs(h.P[2])>0.2){const M=wpnMirror(S.typ,h);let e2=null;
    if(M){const mh=snapHit(Object.assign({},M.h,{P:[h.P[0],h.P[1],-h.P[2]]}),wpnParts(M.typ,M.h));e2=bsEntry(M.typ,mh,Object.assign({},keep));}
    else e2=wlNew({P:[h.P[0],h.P[1],-h.P[2]],n:[h.n[0],h.n[1],-h.n[2]]},null,Object.assign({},keep));
    if(e2){e2._0=Object.assign({},e1._0);CFG.bs.push(e2);sym=true;}}
  changed(true);SELW={q};selSet.clear();selRect=null;SELB=null;showSel();
  toast(`「${ITEMS[tool].name}」を${S.typ==='bk'?'ブロックの面':S.typ==='af'?'装甲床':'側面'}に付けました${sym?'（左右対称）':''}`);return true;}
// 面に付けた武装をタップで探す
function wpnBoxHit(x,y){const [O,D]=bkRay(x,y);let best=null;
  for(const I of WPNINFO){if(!isWpnS(CFG.bs&&CFG.bs[I.q]))continue;const r0=I.sz*Math.max(ITEMS[I.k].w,ITEMS[I.k].d)/2,R=Math.max(r0,I.ht/2+0.1),C=[I.Q[0]+I.N[0]*I.ht/2,I.Q[1]+I.N[1]*I.ht/2,I.Q[2]+I.N[2]*I.ht/2],lo=C.map(v=>v-R),hi=C.map(v=>v+R);
    let t0=0,t1=1e9,ok=true;for(let a=0;a<3;a++){if(Math.abs(D[a])<1e-9){if(O[a]<lo[a]||O[a]>hi[a]){ok=false;break;}continue;}let ta=(lo[a]-O[a])/D[a],tb=(hi[a]-O[a])/D[a];if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>t1){ok=false;break;}}
    if(ok&&(!best||t0<best.t))best={t:t0,q:I.q};}return best;}
function wpnPaintHit(x,y){let h=sgRay(x,y);if(h&&!isWpnAny(CFG.bs[h.q]))h=null;const b=wpnBoxHit(x,y);if(b&&(!h||b.t<h.t))h=b;return h;}
// 「武装」「全部の設置物」でまとめて塗る：面に付けた武装・側面の砲（壁にも面にも）・腕の武装
function wpnPaintAll(v){let n=0;if(Array.isArray(CFG.bs))for(const s of CFG.bs){if(!isWpnAny(s))continue;if(v)s.pc=ptKeep(v,s.pc);else delete s.pc;n++;}
  ARM.forEach((m,k)=>m.forEach((x,key)=>{if(x.st!=='sponson')return;CFG.wpc=Object.assign({},CFG.wpc||{});if(v)CFG.wpc[k+'|'+key]=ptKeep(v,CFG.wpc[k+'|'+key]);else delete CFG.wpc[k+'|'+key];n++;}));
  if(CFG.arms&&Array.isArray(CFG.arms.P))for(const a of CFG.arms.P){if(!ARMWK.has(a.k))continue;if(v)a.pc=ptKeep(v,a.pc);else delete a.pc;n++;}return n;}
function wpnRay(x,y){let h=sgRay(x,y);if(h&&!isWpnS(CFG.bs[h.q]))h=null;const b=wpnBoxHit(x,y);if(b&&(!h||b.t<h.t))h=b;return h;}
function wpnMateQ(q){return bsMate(q);}
function wpnErase(q){const m=BKS&&BKS.mir?wpnMateQ(q):null;const S=new Set([q]);if(m!=null)S.add(m);pushHist();CFG.bs=CFG.bs.filter((s,i)=>!S.has(i));SELW=null;changed(true);showSel();toast(`面に付けた武装を${S.size}つ外しました`);}
function selwEdit(fn,msg){if(!editable()){toast('改造は都市の中でだけできます');return;}const s=selwS();if(!s)return;const m=wpnMateQ(SELW.q);pushHist();
  if(!s._0)s._0={sz:s.sz||1,a:s.a||0,el:s.el||0};fn(s,1);if(m!=null&&isWpnS(CFG.bs[m])){const t=CFG.bs[m];if(!t._0)t._0=Object.assign({},s._0,{a:-(s._0.a||0)});fn(t,-1);bsMir(s,t);}changed(true);if(msg)toast(msg);}
function wpnSet(s,f,v){if(v)s[f]=v;else delete s[f];}

/* ---- 面に付けた物（武装・装甲・パーツ・灯り・装置など）を細かく・全角度で動かす（作者の指示 2026-12-18）----
   置くときとドラッグは今までどおり0.25mの基準点に吸い付き、小窓で動かした分は「基準点からのずれ」として別に覚える。ドラッグし直すとずれは0に戻る（作者が選択）。
   データ：CFG.bs の fo=[面の縦,面の横,浮かす]（m）、rt=[ひねる,縦に傾ける,横に傾ける]（度。武装のひねりは今までの a）。見た目だけで、重さ・当たりは変わらない */
function bsAxes(N){N=norm(N);const a1=Math.abs(N[1])<0.97?norm(v3.sub([0,1,0],v3.mul(N,N[1]))):norm(v3.sub([FRONT,0,0],v3.mul(N,N[0]*FRONT)));return{N,a1,a2:norm(v3.cross(N,a1))};}
function m4ax(k,t){const [x,y,z]=norm(k),c=Math.cos(t),s=Math.sin(t),C=1-c,m=M4.id();
  m[0]=c+x*x*C;m[1]=y*x*C+z*s;m[2]=z*x*C-y*s;m[4]=x*y*C-z*s;m[5]=c+y*y*C;m[6]=z*y*C+x*s;m[8]=x*z*C+y*s;m[9]=y*z*C-x*s;m[10]=c+z*z*C;return m;}
function bsFineM(s,P,N){const fo=s.fo||[0,0,0],rt=s.rt||[0,0,0];const sc=s.sc||1;if(!fo.some(v=>v)&&!rt.some(v=>v)&&sc===1)return null;const A=bsAxes(N),D=Math.PI/180;
  let R=M4.id();if(rt[0]&&!isWpnS(s))R=m4ax(A.N,rt[0]*D);if(rt[2])R=M4.mul(m4ax(A.a1,rt[2]*D),R);if(rt[1])R=M4.mul(m4ax(A.a2,rt[1]*D),R);if(sc!==1){const Z=M4.id();Z[0]=Z[5]=Z[10]=sc;R=M4.mul(R,Z);}
  const o=v3.add(v3.add(v3.mul(A.a1,fo[0]),v3.mul(A.a2,fo[1])),v3.mul(A.N,fo[2]));
  return M4.mul(M4.tr(P[0]+o[0],P[1]+o[1],P[2]+o[2]),M4.mul(R,M4.tr(-P[0],-P[1],-P[2])));}
// 外壁の区切りの物を、表面の部品に変える（つかんで動かすときと同じ作り方）
// 選んだときの面の位置（SELS.wall.h）を使うので、選んだあとにカメラを動かしても変えられる（作者の指示 2026-12-19「ドラッグでだけ動かせるものはないようにする」）
// 「もうここにありません」のような知らせは出さない（作者の指摘 2026-12-19）。もう無い物を選んだままなら、選ぶのを静かにやめる。面の位置が分からないときは、付いている区切りから求める
function segFace(k,key,c){const [i,j,d]=parseKey(key),[[a,b],[e,f]]=edgeCells(i,j,d),r=(x,y)=>surf(k,x,y),s=r(a,b)===1&&r(e,f)!==1||(r(e,f)!==1&&r(a,b)&&!r(e,f))?1:-1,bd=!c||c.full?1:c.kind==='wa'?c.b:c.kind==='att'?SBANDN.indexOf(c.bd):1,y=lvY(k)+CABH*(bd+.5)/3;return d===0?{P:[i+1-L/2+s*0.14,y,j+.5-W/2],n:[s,0,0],t:0}:{P:[i+.5-L/2,y,j+1-W/2+s*0.14],n:[0,0,s],t:0};}
function selsConvert(){if(!SELS||!SELS.wall)return true;const w=SELS.wall,snap0=snapshot();sgrab=null;if(w.c&&rmSegHas(w.k,w.key,w.c)){if(!w.h||!w.h.P||!w.h.n)w.h=segFace(w.k,w.key,w.c);try{sgConv({h:{k:w.k},key:w.key,c:w.c},w.h);}catch(e){console.warn(e);}}const g=sgrab;sgrab=null;
  if(!g||g.kind!=='bs'){if(snapshot()!==snap0){restore(JSON.parse(snap0));changed(true);}SELS=null;showSel();return false;}
  if(w.cf){const {C,n,flat}=w.cf;let P=v3.add(C,v3.mul(n,WSO)),N=n;{const B=bodyParts(),D=v3.mul(n,-1),cast=dy=>{const h=rayHit(B,v3.add(v3.add(C,[0,dy,0]),v3.mul(n,2.5)),D);return h&&h.t<3&&v3.dot(h.n,n)>.4?h:null;},h=cast(0);if(h&&!flat){P=h.P;N=norm(h.n);}else for(const dy of[-.36,-.2,0,.2,.36]){const g=cast(dy);if(g)P=v3.add(C,v3.mul(n,Math.max(v3.dot(v3.sub(P,C),n),2.5-g.t)));}}   // 付いていた場所のまま（手前へ飛び出さない）
    const s=CFG.bs[g.q];s.P=P.map(r3);s.N=N.map(r3);}
  // 相手は、いつも選んだ方の鏡写しの場所に置く。左右で当たる面が少し違うと場所がずれ、組と見なされなくなって、そのあと1つしか動かなくなるため（作者の指摘 2026-12-26）
  {const s=CFG.bs[g.q],m=g.mq!=null&&CFG.bs[g.mq];if(m&&s.P&&s.N){m.P=[s.P[0],s.P[1],-s.P[2]];m.N=[s.N[0],s.N[1],-s.N[2]];}if(w.cf||m)changed(true);}
  history.push(g.snap);if(history.length>60)history.shift();redoStack=[];SELS={q:g.q,mq0:g.mq};return true;}
// 左右対称の相手：ずれの「横」・ひねる・横に傾けるは向きが逆になる
function bsFineEdit(q,fn,msg){if(!editable()){toast('改造は都市の中でだけできます');return;}if(SELS&&SELS.wall){if(!selsConvert())return;q=SELS.q;}else pushHist();
  const s=CFG.bs[q];if(!s)return;let m=bsMate(q);if(m==null&&SELS&&SELS.mq0!=null)m=SELS.mq0;if(SELS)delete SELS.mq0;fn(s,1);if(m!=null&&CFG.bs[m]){fn(CFG.bs[m],-1);bsMir(s,CFG.bs[m]);}
  for(const t of[s,m!=null&&CFG.bs[m]])if(t){if(t.fo&&!t.fo.some(v=>v))delete t.fo;if(t.rt&&!t.rt.some(v=>v))delete t.rt;}changed(true);if(msg)toast(msg);}
function bsFineSet(s,sg,f,i,dv,abs){const a=(s[f]||[0,0,0]).slice(),k=sg<0?MIRS[f][i]:1;a[i]=abs?0:r3(a[i]+dv*k);if(f==='rt'){a[i]=((a[i]+180)%360+360)%360-180;}else a[i]=clamp(a[i],i===2?-3:-20,20);s[f]=a;}
// 小窓の行（値を先頭、動かすボタンを右にまとめ、項目ごとに「↺ 最初に」）
function bsFineHtml(s,isW){const fo=(s&&s.fo)||[0,0,0],rt=(s&&s.rt)||[0,0,0],B=(id,ic,n,sm)=>`<button class="it" data-fx="${id}">${ic?`<div style="font-size:15px;line-height:18px;margin-bottom:1px">${ic}</div>`:''}${n}${sm!=null?`<small>${sm}</small>`:''}</button>`;
  const w=SELS&&SELS.q!=null?BSW.find(x=>x.q===SELS.q):SELW?BSW.find(x=>x.q===SELW.q):null;let N=w&&w.N;if(!N&&s&&s.N)N=s.N;if(!N)N=[0,0,1];const A=bsAxes(N),wall=Math.abs(A.N[1])<0.97;
  const dirN=v=>Math.abs(v[0])>=Math.abs(v[2])?(v[0]*FRONT>0?'前へ':'後ろへ'):(v[2]*FRONT>0?'右へ':'左へ'),opp={'前へ':'後ろへ','後ろへ':'前へ','右へ':'左へ','左へ':'右へ'};
  const u1=wall?'上へ':dirN(A.a1),d1=wall?'下へ':opp[u1],u2=dirN(A.a2),d2=opp[u2],st=SELSTEP,fm=v=>(v>0?'+':'')+r3(v)+'m',dg=v=>(v>0?'+':'')+Math.round(v*10)/10+'°';
  let h=STEPROW().replace(/data-sx="st:/g,'data-fx="st:');
  h+=`<div class="ahd">細かく動かす（基準点からのずれ・${st}mずつ）</div>`;
  h+=SV(wall?'上下':'前後',fm(fo[0]))+B('fo0:-','',d1,st+'m')+B('fo0:+','',u1,st+'m')+B('fo0:r','↺','最初に',null);
  h+=SV(wall?'面の横':'左右',fm(fo[1]))+B('fo1:-','',d2,st+'m')+B('fo1:+','',u2,st+'m')+B('fo1:r','↺','最初に',null);
  h+=SV('浮かす',fm(fo[2]))+B('fo2:-','',  '沈める',st+'m')+B('fo2:+','','浮かす',st+'m')+B('fo2:r','↺','最初に',null);
  const row=(i,n,a,b)=>`<div class="ahd">${n}（見た目だけ）</div>`+SV('角度',dg(rt[i]))+[-45,-15,-5].map(d=>B('rt'+i+':'+d,'',a,(-d)+'°')).join('')+[5,15,45].map(d=>B('rt'+i+':'+d,'',b,d+'°')).join('')+B('rt'+i+':r','↺','最初に',null);
  if(!isW)h+=row(0,'面の上でひねる','左へ','右へ');
  h+=row(1,wall?'上下に傾ける（上を外へ・内へ）':'前後に傾ける','内へ','外へ')+row(2,wall?'横に傾ける':'左右に傾ける','左へ','右へ');
  return h;}
function bsFineBind(ab,getQ){ab.querySelectorAll('[data-fx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.fx;
  if(v.startsWith('st:')){SELSTEP=+v.slice(3);selWinRender();return;}
  const [k,a]=v.split(':'),f=k.slice(0,2),i=+k[2];const q=getQ();if(q==null&&!(SELS&&SELS.wall))return;
  bsFineEdit(q,(s,sg)=>bsFineSet(s,sg,f,i,a==='+'?SELSTEP:a==='-'?-SELSTEP:+a,a==='r'),a==='r'?'最初に戻しました':null);});}

/* ---- 左右対称に置いた家具・設備・武装は、細かい移動・回転も反対側が鏡写しで一緒に動く（作者の指示 2026-12-18） ---- */
function itMate(o){const [fw,fd]=fp(o),j2=W-o.j-fd;if(j2===o.j)return null;return items.find(x=>x!==o&&x.t===o.t&&(x.lv||0)===(o.lv||0)&&x.i===o.i&&x.j===j2&&fp(x)[0]===fw)||null;}

/* ---- 「前後」のタブでは、正面操縦席（操縦室）・ボンネット・バンパー・後部・降車ハッチだけを触れるようにする（作者の指示 2026-12-19） ----
   ほかの家具・設備・武装・ほかの分類の大型ブロック・面の部品・外壁の部品・ふつうの扉は、タップしてもつかんでも反応しない。ほかのタブに移れば元どおり。
   物を探す関数を、このタブのときだけ何も見つけないようにしている（包むのは全部のファイルを読み終えてから） */
function frontTab(){if(editMode!=='ext'||DRIVE.on)return false;const g=grpOf('ext',palTab.ext);return !!g&&g[1].includes('バンパー');}
function ftItem(o){return o&&catItem(o)?o:null;}   // 開いている分類の物だけ（下の「分類ごと」の節）
afterLoad(()=>{
  {const _p=pickItemRay;pickItemRay=function(){if(!frontTab())return _p.apply(this,arguments);const all=items;items=all.filter(o=>ftItem(o));try{return _p.apply(this,arguments);}finally{items=all;}};}
  const off=f=>function(){return frontTab()?null:f.apply(this,arguments);};
  {const own=f=>function(){if(!frontTab()||tool==='blkAdd'||!Array.isArray(CFG.bk))return f.apply(this,arguments);const all=VS_BK;VS_BK=all.filter(p=>p.bk!=null&&CFG.bk[p.bk]&&catBlkT(CFG.bk[p.bk]));try{return f.apply(this,arguments);}finally{VS_BK=all;}};bkPick=own(bkPick);bkPickB=own(bkPickB);/* 貼る部品のうち、前後の分類に並ぶ物（バンパー・鼻・正面・後ろの板）は触れる */}sgRay=off(sgRay);wpnBoxHit=off(wpnBoxHit);sgWallItem=off(sgWallItem);
  {const _d=tapDoor;tapDoor=function(x,y){if(frontTab()){const e=pickEdge(x,y),v=e&&EDG[curLv]&&EDG[curLv].get(e.i+','+e.j+','+e.d);if(!v||!String(v.st||'').startsWith('dh'))return false;}return _d(x,y);};}
  // このタブに入ったとき、選んでいた関係のない物は選ぶのをやめる
  {const _s=switchTab;switchTab=function(){const r=_s.apply(this,arguments);if(frontTab()){const n=selSet.size;for(const o of items)if(selSet.has(o.id)&&!ftItem(o))selSet.delete(o.id);if(SELB&&!catBlkT(CFG.bk&&CFG.bk[SELB.k])||n!==selSet.size){SELB=null;selRect=null;showSel();buildPalette();}}return r;};}
  if(CFG.bon)buildVehicle();
});

/* ==== すべてのパーツを自由に動かす（作者の指示 2026-12-19「ボンネットなどすべてのパーツを左右前後すべての角度に移動回転できるように。以後のパーツもすべてそうする」） ====
   1つの物の動かし方は fx＝{o:[前後x,高さy,左右z]（m）, r:[水平の向き,前後の傾き,左右の傾き]（度。どれも±180°）, s:倍率}。見た目だけ。
   物の名前 K と fx の置き場所：
     N バンパー・R 後部・B ボンネット・S 車体を包む殻・G 前面の傾斜装甲・X± 車体の横の箱・M± 縁の灯り・P± 側面の配管 … CFG.endT[K]（±は右が＋・左が−）
     h番号 幌・荷台・荷物など … CFG.horo の fx ／ r階,i,j 形のある屋根 … RHT の屋根の fx ／ c番号 載せた車両 … CFG.carry の fx ／ e番号 エンジン … CFG.engines の fx
     履帯・タイヤ・脚・腕 … CFG.tracks・tires.P・legs.P・arms.P の fx（足回りの画面の小窓に行が足される）
   新しい部品を足すとき：家具・面の部品・大型ブロックの仕組みに入れるなら何もしなくてよい。それ以外の形は、作った部品に fpK＝名前 を付け（左右にある物は fpTag）、
   FPN に名前を足せば、選ぶ・つかむ・動かす・回す・最初に戻す・左右対称が全部付く ==== */
const FPN={N:'バンパー',R:'後部',B:'ボンネット',S:'車体を包む殻',G:'前面の傾斜装甲',X:'車体の横の箱',M:'縁の灯り',P:'側面の配管',L:'前照灯',A:'後ろの柱'};
const FPX={piv:{},pipes:{},build:false,grab:false};
const fpFront=K=>/^[NRBS]$/.test(K);
function fpHold(K){const c=K[0],n=K.slice(1);
  if(c==='h')return Array.isArray(CFG.horo)?CFG.horo[+n]:null;
  if(c==='e')return engList()[+n]||null;
  if(c==='c')return carryList().find(q=>String(q.id)===n)||null;
  if(c==='f'||c==='a'||c==='w')return fpHold2(c,n);
  if(c==='r'){const [k,i,j]=n.split(',');const q=RHT[+k]&&RHT[+k].get(i+','+j+',5');return q&&q.s?q:null;}
  return null;}
const fpOwn=K=>/^[hecrfaw]/.test(K);
function fpAlive(K){if(fpOwn(K))return !!fpHold(K);return K==='B'?!!CFG.bon:K==='S'?!!CFG.hsh:K==='G'?CFG.glacis===true:K[0]==='M'?!!CFG.marker:K[0]==='X'?accOn('boxes'):K[0]==='P'?accOn('pipes'):K[0]==='L'?accOn('lights'):K[0]==='A'?accOn('ant'):true;}
function fpT(K){if(fpOwn(K)){const o=fpHold(K);return o&&o.fx||null;}return CFG.endT&&CFG.endT[K]||null;}
// 片側だけ撤去した印（endT の off）を消す。もう一度付けたときに両側とも出るように
function offClear(c){if(!c||!CFG.endT)return;for(const K of Object.keys(CFG.endT))if(K[0]===c&&CFG.endT[K]&&CFG.endT[K].off)delete CFG.endT[K];}
function fpClean(T){if(T.o&&!T.o.some(v=>v))delete T.o;if(T.r&&!T.r.some(v=>v))delete T.r;if(T.s===1)delete T.s;return Object.keys(T).length?T:null;}
function fpSet(K,T0){const T=fpClean(T0);if(/^[faw]/.test(K)){fpSet2(K,T);return;}if(fpOwn(K)){const o=fpHold(K);if(!o)return;if(T)o.fx=T;else delete o.fx;return;}
  CFG.endT=CFG.endT||{};if(T)CFG.endT[K]=T;else delete CFG.endT[K];}
function fpName(K){const o=fpOwn(K)?fpHold(K):null;if(K[0]==='h')return String((HOROS[o&&o.s]||{}).n||(typeof HOROS[o&&o.s]==='string'?HOROS[o.s]:'')||'幌・荷台').replace(/<.*$/,'');
  if(K[0]==='e')return'エンジン'+(o&&ENGINES[o.t]?'：'+String(ENGINES[o.t].name||ENGINES[o.t].n||''):'');if(K[0]==='c')return o&&!o.v?(o.h?'格納庫（空）':'搭載スペース（空）'):'載せた車両：'+(o&&o.v&&o.v.name||'');if(K[0]==='f')return(RAILSTYLES[o&&o.st]||'')+'の柵';if(K[0]==='a')return'装甲床';if(K[0]==='w')return o&&o.s&&o.s!=='flat'?'外壁の'+WSHAPES[o.s]:'外壁の出っぱり';if(K[0]==='r')return'屋根';
  return (FPN[K]||FPN[K[0]]||'部品')+(K[1]==='+'?'（右）':K[1]==='-'?'（左）':'');}
// 左右対称の相手（反対側の同じ所にある同じ物）
function fpMate(K){if(K[1]==='+'||K[1]==='-'){if(!fpOwn(K))return K[0]+(K[1]==='+'?'-':'+');}const o=fpOwn(K)?fpHold(K):null;if(!o)return null;if(/^[faw]/.test(K))return fpMate2(K,o);
  const box=(A,c,id)=>{const n=A.findIndex(q=>q&&q!==o&&q.k===o.k&&(q.s||0)===(o.s||0)&&q.i0===o.i0&&q.i1===o.i1&&q.j0===W-1-o.j1&&q.j1===W-1-o.j0&&(c!=='c'||(q.v&&q.v.name||'')===(o.v&&o.v.name||'')));return n<0?null:c+(id?A[n].id:n);};
  if(K[0]==='h')return box(CFG.horo,'h');if(K[0]==='c')return box(carryList(),'c',1);
  if(K[0]==='e'){const j=W-o.j-engFp(o)[1];if(j===o.j)return null;const n=engList().findIndex(q=>q!==o&&q.t===o.t&&q.i===o.i&&q.j===j&&(q.r|0)===(o.r|0));return n<0?null:'e'+n;}
  if(K[0]==='r'){const [k,i,j]=K.slice(1).split(',').map(Number),j2=W-j-o.h;if(j2===j)return null;const M='r'+k+','+i+','+j2,q=fpHold(M);return q&&q.s===o.s&&q.w===o.w&&q.h===o.h&&!q.a&&!q.b?M:null;}
  return null;}
// 動かす行列（piv を軸に、回してから動かす）
function fpM(T,piv){if(!T)return null;const o=T.o||[0,0,0],r=T.r||[0,0,0],s=T.s||1,D=Math.PI/180;if(!o.some(v=>v)&&!r.some(v=>v)&&s===1)return null;
  let M=M4.ry(r[0]*D);if(r[1])M=M4.mul(M4.rz(-FRONT*r[1]*D),M);if(r[2])M=M4.mul(M4.rx(FRONT*r[2]*D),M);
  if(s!==1){const S=M4.id();S[0]=S[5]=S[10]=s;M=M4.mul(M,S);}
  return M4.mul(M4.tr(piv[0]+o[0],piv[1]+o[1],piv[2]+o[2]),M4.mul(M,M4.tr(-piv[0],-piv[1],-piv[2])));}
function fpBox(parts){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const p of parts)for(const f of p.faces||[])for(const v of f.v||[])for(let i=0;i<3;i++){if(v[i]<b[i])b[i]=v[i];if(v[i]>b[i+3])b[i+3]=v[i];}return b[0]>b[3]?null:b;}
const fpMid=b=>[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2];
// 車両を組み立てた最後に、印（fpK）の付いた部品をまとめて動かす
function fpApply(base,lv){const G=new Map();const scan=A=>{for(const p of A)if(p.fpK){let g=G.get(p.fpK);if(!g)G.set(p.fpK,g=[]);if(!g.includes(p))g.push(p);p.endK=p.fpK;}};
  scan(base);for(const l of lv){scan(l.nw);scan(l.wf);scan(l.pf);}
  for(const [K,P] of G){const T=fpT(K);if(!T)continue;if(T.off){const S=new Set(P);const cut=A=>{for(let n=A.length-1;n>=0;n--)if(S.has(A[n]))A.splice(n,1);};cut(base);for(const l of lv){cut(l.nw);cut(l.wf);cut(l.pf);}continue;}const b=fpBox(P);if(!b)continue;const M=fpM(T,fpMid(b));if(M)xfParts(P,M);}}
// 車体の側面の配管（足回りの形に入っている）
function fpPipes(out,n0,s){const K=s>0?'P+':'P-';if((fpT(K)||{}).off){out.length=n0;FPX.pipes[K]=[];return;}const F=out.slice(n0),P=[partOf(F)];const b=fpBox(P),M=b&&fpM(fpT(K),fpMid(b));if(M)xfParts(P,M);FPX.pipes[K]=P;}
// 履帯1本の動かし方（撮った絵で動く相手・載せた車両では使わない）
function fpTrackM(R){const T=R.T&&R.T.fx;if(!T||CBREC)return null;const U=R.units,x0=Math.min(...U.map(u=>u.idl.x)),x1=Math.max(...U.map(u=>u.spr.x));return fpM(T,[(x0+x1)/2,Math.max(...U.map(u=>u.top))/2,R.zc]);}
function fpWithTrack(base,n0,R){if(CB.building)return;const M=fpTrackM(R);if(M)xfParts(base.slice(n0),M);}
/* ---- 小窓の行（選んだ物・足回りで同じ） ---- */
function fpRows(T,size){T=T||{};const o=T.o||[0,0,0],r=T.r||[0,0,0],s=T.s||1,st=SELSTEP,dg=v=>(v>0?'+':'')+Math.round(v*10)/10+'°',mv=(a,n,sg,A,B,C,D)=>SV(n,fmtm(o[a]*sg)||'0m')+SB('ff:'+a+',-1,1',C,A,'1m')+SB('ff:'+a+',-1',C,A,st+'m')+SB('ff:'+a+',1',D,B,st+'m')+SB('ff:'+a+',1,1',D,B,'1m')+SB('f0:o'+a,'↺','最初に'),
    rt=(a,n,v,A,B,C,D)=>SV(n,dg(v))+[-45,-15,-5,-1,1,5,15,45].map(d=>SB('fr:'+a+','+d,d<0?C:D,d<0?A:B,Math.abs(d)+'°')).join('')+SB('f0:r'+a,'↺','最初に');
  return STEPROW()+'<div class="ahd">動かす</div>'+mv(0,'前後',FRONT,'後ろへ','前へ','↓','↑')+mv(2,'左右',FRONT,'左へ','右へ','←','→')+mv(1,'高さ',1,'下げる','上げる','⇊','⇈')
    +'<div class="ahd">回す・傾ける（どの向きにも1周できます）</div>'+rt(0,'水平の向き',-r[0]||0,'左へ','右へ','⟲','⟳')+rt(1,'前後に傾ける',r[1],'後ろへ','前へ','⤴','⤵')+rt(2,'左右に傾ける',r[2],'左へ','右へ','↙','↘')
    +(size?SCROW('fs',s):'')
    +'<div class="ahd">まとめて</div>'+SB('f0:all','↺','全部を最初に');}
const fpWrap=a=>{a=((a+180)%360+360)%360-180;return a===-180?180:a;};
// ボタンの内容を fx に反映する（mir＝左右対称の相手。左右・水平の向き・左右の傾きが鏡写し）
function fpCode(v,T,mir){const O=()=>(T.o||[0,0,0]).slice(),Rr=()=>(T.r||[0,0,0]).slice(),q=v.slice(3);
  if(v.startsWith('ff:')){const [a,d,one]=q.split(',').map(Number),o=O();o[a]=r3(clamp(o[a]+d*(one?1:SELSTEP)*(a===1?1:FRONT)*(a===2&&mir?-1:1),-12,12));T.o=o;}
  else if(v.startsWith('fr:')){const [a,d]=q.split(',').map(Number),r=Rr();r[a]=fpWrap(r[a]+d*(a===0?-1:1)*(a!==1&&mir?-1:1));T.r=r;}
  else if(v.startsWith('fs:'))T.s=r3(clamp((T.s||1)+ +q,.1,5));
  else if(v.startsWith('f0:')){if(q==='all'){delete T.o;delete T.r;delete T.s;}else if(q==='s')delete T.s;else{const A=q[0]==='o'?O():Rr();A[+q[1]]=0;if(q[0]==='o')T.o=A;else T.r=A;}}
  return T;}
const fpIs=v=>/^(ff|fr|fs|f0|fa):/.test(v);
function fpEdit(v){if(!SELE)return;if(!editable()){toast('改造は都市の中でだけできます');return;}const K=SELE.K,m=fpMate(K);pushHist();
  for(const k of[K,m])if(k)fpSet(k,fpCode(v,JSON.parse(JSON.stringify(fpT(k)||{})),k===m));
  changed(true);if(v.startsWith('f0:'))toast('最初に戻しました');selWinRender();}
afterLoad(()=>{
  // 組み立てるときだけ印を付ける（部品の絵を描くときは動かさない）
  {const _b=buildVehicle0;buildVehicle0=function(){FPX.build=true;const pk=JSON.stringify(['P+','P-'].map(fpT));if(FPX.pk!==pk){FPX.pk=pk;GLtrackKey='';}try{return _b.apply(this,arguments);}finally{FPX.build=false;}};}
  const tag=(P,K)=>{for(const p of P)p.fpK=K;};
  {const _b=bonParts;bonParts=function(base){const n0=base.length,r=_b.apply(this,arguments);if(FPX.build)tag(base.slice(n0),'B');return r;};}
  {const _b=hshBuild;hshBuild=function(out){const n0=out.length,r=_b.apply(this,arguments);if(FPX.build)tag(out.slice(n0),'S');return r;};}
  // 左右対称の左側（mx）は、自分の場所の真ん中で左右に裏返す
  {const _b=horoBuild;horoBuild=function(o,out){const n0=out.length,r=_b.apply(this,arguments);if(o&&o.mx)mirParts(out.slice(n0),(o.j0+o.j1+1)/2-W/2);return r;};}
  {const _b=horoBuild;horoBuild=function(o,out){const n0=out.length,r=_b.apply(this,arguments);if(FPX.build){const k=Array.isArray(CFG.horo)?CFG.horo.indexOf(o):-1;if(k>=0)tag(out.slice(n0),'h'+k);}return r;};}
  // バンパー・後部：車台を作るときは前を＋xに向けて作り、逆向きの車両ではあとで前後を裏返すので、その分を直す
  endM=function(K,piv){const T=fpT(K);if(!T)return null;if(FRONT>0)return fpM(T,piv);const M=fpM(T,[-piv[0],piv[1],piv[2]]);if(!M)return null;const X=M4.id();X[0]=-1;return M4.mul(X,M4.mul(M,X));};
  // エンジン：1台ずつ作って動かす。1階の床より上には出さない
  {const _e=engineFaces;engineFaces=function(out){const E=engList();FPX.eng=[];const keep=CFG.engines;
    try{E.forEach((e,n)=>{CFG.engines=[e];const f=[];_e(f);const P=[partOf(f)];if(e.mx)mirParts(P,e.j+engFp(e)[1]/2-W/2);const b=fpBox(P),M=b&&fpM(e.fx,fpMid(b));if(M){xfParts(P,M);const t=fpBox(P)[4]-(FY-0.02);if(t>0)xfParts(P,M4.tr(0,-t,0));}FPX.eng[n]=P;for(const q of f)out.push(q);});}finally{CFG.engines=keep;}};}
  // 載せた車両
  {const _c=carryPlace;carryPlace=function(c){const M=_c(c);if(!c.fx)return M;const A=carryArea(c),X=fpM(c.fx,[A.cx,A.y+((c.d&&c.d.top)||2)/2,A.cz]);return X?M4.mul(X,M):M;};}
  const carBox=c=>{const d=c.d;if(!d)return[];const p=boxPart(d.x0,0.05,d.z0,d.x1,d.top||2,d.z1,'#888888');xfParts([p],carryPlace(c));return[p];};
  const partsOf=K=>K[0]==='c'&&(fpHold(K)||{}).v?carBox(fpHold(K)):K[0]==='e'?(FPX.eng&&FPX.eng[+K.slice(1)]||[]):K[0]==='P'?(FPX.pipes[K]||[]):bodyParts().filter(p=>p.endK===K);
  /* ---- 選ぶ・つかむ ---- */
  const engTab=()=>editMode==='ext'&&palTab.ext==='エンジン';
  endHit=function(x,y){if(!VS||gearView())return null;const [O,D]=bkRay(x,y),ft=frontTab();let best=null;const hit=(P,K)=>{const h=rayHit(P,O,D);if(h&&(!best||h.t<best.t)){best=h;best.K=K;}};
    const ok=K=>(!CATG.on||catFx(K))&&(!ft||fpFront(K))&&(!FPX.grab||fpFront(K)&&K!=='S'||SELE&&SELE.K===K);
    if(engTab()){engList().forEach((e,n)=>{const K='e'+n;if(ok(K))hit(partsOf(K),K);});}
    else{const B=bodyParts();for(const p of B)if(p.endK&&ok(p.endK))hit([p],p.endK);
      if(maskFull()&&accOn('pipes'))for(const K of['P+','P-'])if(ok(K))hit(partsOf(K),K);
      for(const c of carryList())if(c.v&&ok('c'+c.id))hit(carBox(c),'c'+c.id);
      // 手前に車体があるときは選ばない（「前後」のタブでは奥の物も選べる）
      if(best&&!ft){const w=rayHit(B.filter(p=>p.endK!==best.K),O,D);if(w&&w.t<best.t-0.06)best=null;}}
    if(best)ENDN[best.K]=fpName(best.K);return best;};
  {const _s=sgrabStart;sgrabStart=function(x,y){FPX.grab=true;let r;try{r=_s(x,y);}finally{FPX.grab=false;}
    if(r&&sgrab&&sgrab.kind==='end'){sgrab.o0=((fpT(sgrab.K)||{}).o||[0,0,0]).slice();sgrab.m=fpMate(sgrab.K);}return r;};}
  {const _m=sgrabMove;sgrabMove=function(x,y){const g=sgrab;if(!g||g.kind!=='end')return _m(x,y);const [O,D]=bkRay(x,y);if(Math.abs(D[1])<1e-4)return;const t=(g.y-O[1])/D[1];if(!(t>0))return;
    const P=v3.add(O,v3.mul(D,t)),st=SNSTEP(),G=v=>r3(clamp(Math.round(v/st)*st,-12,12)),o=[G(g.o0[0]+P[0]-g.P0[0]),g.o0[1],G(g.o0[2]+P[2]-g.P0[2])],c=(fpT(g.K)||{}).o||[0,0,0];if(c[0]===o[0]&&c[2]===o[2])return;
    for(const k of[g.K,g.m])if(k){const T=Object.assign({},fpT(k)||{}),b=(T.o||[0,0,0])[1];T.o=k===g.K?o.slice():[o[0],b,-o[2]];fpSet(k,T);}g.moved=true;changed(true);};}
  {const _t=tap;tap=function(x,y,type){if(SELE&&!fpAlive(SELE.K))SELE=null;return _t(x,y,type);};}
  /* ---- 小窓 ---- */
  {const _a=selActive;selActive=function(){if(SELE&&!fpAlive(SELE.K))SELE=null;return _a();};}
  {const _h=selWinHtml;selWinHtml=function(){if(!SELE)return _h();ENDN[SELE.K]=fpName(SELE.K);const K=SELE.K,tb=K==='B'||K==='S'?'ボンネット':'';
    return `<div class="ahd">${fpName(K)}（見た目だけ${fpMate(K)?'・左右いっしょに動きます':''}）</div>`+fpRows(fpT(K),true)+(tb?SB('fk:'+tb,'⚙','形と長さを選ぶ'):'')
      +'<div style="flex-basis:100%;font-size:12px;opacity:.8;margin:2px 0">つかんでドラッグすると水平に動きます（基準点に吸い付きます）。</div>';};}
  {const _b=selWinBind;selWinBind=function(ab){if(!SELE)return _b(ab);ab.querySelectorAll('[data-sx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx;
    if(v.startsWith('st:')){SELSTEP=+v.slice(3);selWinRender();return;}
    if(v.startsWith('fk:')){const t=v.slice(3);SELE=null;showSel();ADJ.open=true;adjSave();if(palTab.ext!==t)switchTab(t);else buildPalette();return;}
    if(fpIs(v))fpEdit(v);});};}
  {const _f=floorMarkParts;floorMarkParts=function(){const out=_f();if(!SELE||!FRM.on()||(VS&&VS.base||[]).some(p=>p.endK===SELE.K))return out;const b=fpBox(partsOf(SELE.K));if(!b)return out;const c='#ffd84a',w=0.04,[x0,y0,z0,x1,y1,z1]=b,B=(...a)=>out.push(boxPart(...a,c,{em:1}));
    for(const y of[y0,y1]){for(const z of[z0,z1])B(x0,y-w,z-w,x1,y+w,z+w);for(const x of[x0,x1])B(x-w,y-w,z0,x+w,y+w,z1);}for(const x of[x0,x1])for(const z of[z0,z1])B(x-w,y0,z-w,x+w,y1,z+w);return out;};}
  /* ---- 足回り（履帯・タイヤ・脚・腕）：小窓に同じ行を足し、1本ずつ動かして描く ---- */
  const gearT=()=>{if(SELG.kind==='track')return(selgT()||{}).fx;const S=selgP();return S&&S.P[S.k].fx;};
  {const _h=selgHtml;selgHtml=function(){const h=_h.apply(this,arguments);return h+'<div class="ahd" style="color:var(--ac)">自由に動かす・回す（見た目だけ）</div>'+fpRows(gearT(),true);};}
  {const _b=selgBind;selgBind=function(box){_b(box);box.querySelectorAll('[data-sx]').forEach(b=>{const v=b.dataset.sx;if(v.startsWith('st:')){b.onclick=e=>{e.stopPropagation();SELSTEP=+v.slice(3);selWinRender();};return;}if(!fpIs(v))return;
    b.onclick=e=>{e.stopPropagation();const one=(p,mir)=>{const T=fpClean(fpCode(v,JSON.parse(JSON.stringify(p.fx||{})),mir));if(T)p.fx=T;else delete p.fx;};
      if(SELG.kind==='track'){const T=selgT(),m=T&&trkMate(T);if(T)selgEdit(()=>{one(T,false);if(m)one(m,true);},v.startsWith('f0:')?'最初に戻しました':'');}
      else selgSet((p,mir)=>one(p,mir),v.startsWith('f0:')?'最初に戻しました':'');};});};}
  // 動かした物があるときは、動かしていない物をまとめて描いてから、動かした物を1つずつ、動かした行列で描く
  let F=null;const only=A=>F?A.filter(q=>F(q)):A;
  {const _p=tirePts;tirePts=function(){return only(_p.apply(this,arguments));};}
  {const _e=effClear;effClear=function(){const f=F;if(!f)return _e.apply(this,arguments);F=null;try{return _e.apply(this,arguments);}finally{F=f;}};}
  {const _g=legGeom;legGeom=function(){const G=_g.apply(this,arguments);if(F&&G.pts)G.pts=only(G.pts);return G;};}
  {const _c=armCfg;armCfg=function(){const c=_c.apply(this,arguments);if(F)c.P=only(c.P);return c;};}
  const split=(draw,VM,list,fx,piv)=>{const L0=list();if(!L0.some(fx))return draw(VM);
    const run=(f,M)=>{F=f;try{draw(M);}finally{F=null;}};run(q=>!fx(q),VM);
    for(const q0 of L0){const T=fx(q0);if(!T)continue;const key=(q0.p||q0);run(q=>{const k=q.p||q;return k.i===key.i&&k.j===key.j;},M4.mul(VM,fpM(T,piv(q0))||MODEL_ID));}};
  const pfx=q=>(q.p||q).fx;
  {const _d=drawTires;drawTires=function(VM){return split(_d,VM,tirePts,pfx,q=>[q.x,q.R,q.zc]);};}
  {const _d=drawLegs;drawLegs=function(VM){return split(_d,VM,()=>legGeom().pts,pfx,q=>[q.x,legClear(),q.z]);};}
  {const _d=drawArms;drawArms=function(VM){return split(_d,VM,()=>armCfg().P,pfx,p=>{const q=armPose(p);return q?[q.mx,effClear()+(FY-effClear())*.78+(p.mh||0),q.mz]:[0,0,0];});};}
  buildVehicle();
});

/* ==== 左右対称に置くか置かないかを、すべての物で選べるようにする（作者の指示 2026-12-19「左右対称に置くか置かないか選べる機能をすべてに付ける」） ====
   右の細い帯の「左右対称」ボタン1つ。覚える値は3つ（端末に覚える SNP）：
     外側の物（足回り・腕・外壁・窓・塗装・装甲・取り付け・積荷・武装）＝BKS.mir（最初はオン。LEGSYM・TIRESYM・ARMSYM もこれに合わせる）
     部屋・車台・支え・外観の型＝SNP.mirB（最初はオフ） ／ 車内の物＝SNP.mirI（最初はオフ）
   symOn()＝今開いているタブでオンか。新しい置き方を足すときは、囲む物は paintRect、外壁・境の物は edgeApply、マスに置く物は items に入れれば、ここで反対側にも付く。 ==== */
const symKey=()=>{if(editMode==='int')return'mirI';if(editMode!=='ext')return null;const g=grpOf('ext',palTab.ext);return g&&/車台|型/.test(g[0])?'mirB':'mir';};
const symOn=()=>{const k=symKey();return k==='mir'?!!BKS.mir:k?!!SNP[k]:false;};
// 1つしか付かない物（バンパー・後部など）のタブには出さない
const symTabOk=()=>{const k=symKey();return!!k&&!(k!=='mirI'&&['バンパー','簡単な形','後部','ボンネット','小物'].includes(palTab.ext));};
function symSet(v){const k=symKey();if(k==='mir')BKS.mir=v;else if(k)SNP[k]=v;snpSave();toast(v?'左右対称：オン。反対側にも一緒に置きます':'左右対称：オフ。押した側だけに置きます');buildPalette();}
// f を動かし、その間に出た知らせを集める
function symHush(f){const t=toast,m=[];toast=s=>{m.push(String(s));};toast._t=t._t;let r;try{r=f();}finally{toast=t;}return{r,m:m[m.length-1]||''};}
// マス目を外へ広げると場所がずれるので、ずれた量を足しておく
const SYMSH={i:0,j:0};
// 境（壁・扉・外壁）の反対側。扉は幅の分だけずらす
function symEdge(e){const E=EDGET[tool]||{},w=E.t==='door'&&E.st?doorW:1,j=e.d===0?W-e.j-w:W-2-e.j;return Object.assign({},e,{j});}
// 囲む道具の分け方：own＝自分で左右に付ける／obj＝1つの物ができる（真ん中にかかるときは1つだけ）／cell＝マスごと（真ん中にかかるときは範囲を左右にそろえる）
function symKind(P){const t=P.track;if(P.eng)return'eng';if(P.carry)return P.v==='add'?'obj':P.v==='load'?'own':'cell';if(P.cargo)return'cargo';
  if(t){if(/^(leg|tire|arm)/.test(t)||/^(merge|unmerge|cgroup|ceach|cnone)$/.test(t)||/^g/.test(t)&&gearKind()!=='track')return'own';return t==='add'?'obj':'trk';}
  if(P.horo)return/^(del|fit|paint|reset)$/.test(P.v)?'cell':'obj';if(P.roof)return'obj';return'cell';}
const symRect=p=>({j0:Math.min(p.a[1],p.b[1]),j1:Math.max(p.a[1],p.b[1])});
// 反対側にも置く（置いた物 o の鏡写し）。戻り値：2＝両側、1＝真ん中、文字＝置けない訳
function symPut(o){const m=symOf(o);if(!m)return 1;if(o.on!=null){const b=items.find(x=>x.id===o.on),bm=b&&itMate(b);if(bm)m.on=bm.id;else delete m.on;}
  const tr=m.tier;delete m.tier;m.id=-1;const st=stackTarget(m);if(st)return'ほかの積荷があります';const w=fitsWhy(m,m.i,m.j,m.r);if(!w.ok)return w.why||'場所がありません';
  m.id=nextId++;items.push(m);rebuildOcc();if(tr!=null&&tr!==1){if(tr>1&&!TESTMODE){const n=history[history.length-1];setTier(m,tr);if(history[history.length-1]!==n)history.pop();}else m.tier=tr;}return 2;}
afterLoad(()=>{
  {const _r=resizeHull;resizeHull=function(nL,nW,di,dj,f){SYMSH.i+=di||0;SYMSH.j+=dj||0;return _r(nL,nW,di,dj,f);};}
  // マスに置く物（車内の家具・設備、外の設置物、積荷の段）
  symAdd=function(o){if(!symOn())return;const nm=ITEMS[o.t].name,r=symPut(o);if(r===2)changed();toast(r===2?`「${nm}」を左右対称に2つ置きました`:r===1?`「${nm}」を置きました（真ん中なので1つだけ）`:`「${nm}」を片側だけ置きました。反対側は置けません：${r}`);};
  const put=(f,ext)=>function(){if(!symOn())return f.apply(this,arguments);const B=new Map(items.map(o=>[o.id,o.n]));const r=f.apply(this,arguments);const n=items.filter(o=>!B.has(o.id));
    if(n.length===1&&!ext())symAdd(n[0]);
    else if(!n.length){const s=items.find(o=>B.get(o.id)!==o.n&&ITEMS[o.t]&&ITEMS[o.t].cargo),m=s&&itMate(s);if(m&&cargoN(m)<cargoN(s)){m.n=cargoN(m)+1;changed();toast(`左右対称に${cargoN(s)}段目を積みました`);}}return r;};
  {const _t=tap,it=put(_t,()=>editMode==='ext');tap=function(x,y,type){
    if(ITEMS[tool]&&!pending)return it.apply(this,arguments);if(!symOn())return _t.apply(this,arguments);
    // 撤去：反対側の同じ物も一緒に
    if(tool==='erase'){const B=items.slice(),r=_t.apply(this,arguments);const g=B.filter(o=>!items.includes(o));if(g.length===1){const m=itMate(g[0]);if(m){items=items.filter(o=>o!==m);changed();toast(`「${ITEMS[m.t].name}」を左右とも撤去しました`);}}return r;}
    // 操縦室の前・設置物の色
    const K={cabfSet:['cf'],cabPaint:['cpc'],itemPaint:['pc']}[tool];if(K){const o=pickItemRay(x,y),h=history[history.length-1],r=_t.apply(this,arguments);const m=o&&history[history.length-1]!==h&&itMate(o);if(m&&K.some(k=>m[k]!==o[k])){for(const k of K)if(tool!=='cabfSet'&&EPC)m[k]=ptKeep(EPC,m[k]);else if(o[k]!=null)m[k]=JSON.parse(JSON.stringify(o[k]));else delete m[k];changed(true);}return r;}
    return _t.apply(this,arguments);};}
  {const _p=placePending,it=put(_p,()=>editMode==='ext');placePending=function(){return pending&&pending.kind==='item'?it():_p();};document.getElementById('cfOk').onclick=()=>placePending();}
  // 型：部屋・家具・扉をまとめて鏡写しに
  {const _a=applyTemplate;applyTemplate=function(tm,ai,aj){const s=_a(tm,ai,aj);if(!pending||pending.kind!=='tmpl'||!symOn())return s;const bj=W-aj-tm.d;if(bj===aj)return s;
    if(Math.abs(bj-aj)<tm.d){setTimeout(()=>toast('真ん中にかかるので、型は1つだけ置きました'),0);return s;}
    const flip=a=>{const r=[];for(let y=tm.d-1;y>=0;y--)for(let x=0;x<tm.w;x++)r.push(a[y*tm.w+x]);return r;};
    return s+_a(Object.assign({},tm,{cells:flip(tm.cells),fm:flip(tm.fm),edges:(tm.edges||[]).map(([x,y,d,t,st,w,m])=>[x,d===0?tm.d-1-y:tm.d-2-y,d,t,st,w,w>1&&d===0?w-1-(m||0):m]),
      items:tm.items.map(o=>Object.assign({},o,{j:tm.d-o.j-fp(o)[1],r:mirR(o.t,o.r),mx:o.mx?0:1},o.a?{a:(24-o.a)%24}:{}))}),ai,bj);};}
  // 壁・窓・扉・ハッチ・柵・外壁の材質と塗装・装甲
  {const _e=edgeApply;edgeApply=function(e){if(!e||!epaint||!symOn())return _e(e);const E=EDGET[tool]||{},ep=epaint,k=e.k!=null?e.k:curLv,id=q=>k+'|'+q.i+','+q.j+','+q.d,was=ep.done.has(id(e)),ok=!was&&edgeTargets(e).ok;
    _e(e);if(was||!ok||E.wpsave)return;const m=symEdge(e);if(m.j===e.j||ep.done.has(id(m)))return;
    const w=E.t==='door'&&E.st?doorW:1;if(e.d===0&&Math.abs(m.j-e.j)<w)return;
    const T=edgeTargets(m);if(!T.ok){ep.done.add(id(m));if(T.why&&!ep.warned){toast('片側だけ付けました。反対側は付けられません：'+T.why);ep.warned=1;}return;}
    _e(m);ep.last=e;};}
  // 囲んで置く物
  {const _p=paintRect;paintRect=function(){const p=paint,P=p&&PAINT[p.tool];if(!P||!symOn())return _p();const kd=symKind(P),W0=W;if(kd==='own')return _p();
    const r=symRect(p),mj=j=>W0-1-j,same=r.j0===mj(r.j1),cross=!same&&r.j0<=mj(r.j0)&&r.j1>=mj(r.j1);
    if(same&&kd!=='cargo'&&kd!=='eng')return _p();
    const run=(a,b)=>{const q=paint;paint=Object.assign({},q,{a,b});try{return symHush(_p);}finally{paint=q;}};
    // 1つ目と2つ目の結果をまとめて知らせる
    const tell=(A,B)=>{if(A.r&&B.r){const t=P.deck||P.hull?B.m:A.m;toast(t?t+'。反対側も同じにしました':'左右対称に、反対側も同じにしました');}else if(A.r)toast((A.m||'片側だけ変えました')+(B.m?'。反対側はそのままです：'+B.m:''));else if(B.m||A.m)toast(B.r?B.m:A.m||B.m);return!!(A.r||B.r);};
    if(kd==='cargo'){const B=new Set(items.map(o=>o.id)),A=symHush(_p),N=items.filter(o=>!B.has(o.id));if(!A.r||!N.length){if(A.m)toast(A.m);return A.r;}let n=0,ng='';rebuildOcc();for(const o of N){if(itMate(o))continue;const s=symPut(o);if(s===2)n++;else if(s!==1)ng=s;}
      toast(A.m+(n?`。反対側にも${n}個積みました`:ng?'。反対側は積めません：'+ng:''));return true;}
    if(kd==='eng'){const [a,b]=[p.a,p.b],e0=engAt(a[0],a[1]),m0=engAt(a[0],mj(a[1]));
      if(P.eng==='move'){const A=symHush(_p);if(!A.r||!m0||m0===e0||m0.t!==e0.t){if(A.m)toast(A.m);return A.r;}return tell(A,run([a[0],mj(a[1])],[b[0],mj(b[1])]));}
      if(P.eng==='del'){const A=symHush(_p),B=run([a[0],mj(a[1])],[b[0],mj(b[1])]);return tell(A,B.r?B:{r:false,m:''});}
      const n0=CFG.engines?CFG.engines.slice():[],A=symHush(_p);if(!A.r){toast(A.m);return false;}const N=CFG.engines.find(e=>!n0.includes(e)),fd=engFp(N)[1],j=W-N.j-fd;if(j===N.j){toast(A.m);return true;}
      if(Math.abs(j-N.j)<fd){toast(A.m+'（真ん中にかかるので1つだけ）');return true;}const M=Object.assign({},N,{j}),old=CFG.engines.find(e=>e!==N&&e.i===M.i&&e.j===M.j),w=engWhy(M,old);if(w)return tell(A,{r:false,m:w});
      if(old)CFG.engines.splice(CFG.engines.indexOf(old),1);CFG.engines.push(M);return tell(A,{r:true});}
    if(cross&&kd==='obj'){const A=symHush(_p);toast(A.m+(A.r?'（真ん中にかかるので1つだけ）':''));return A.r;}
    if(cross&&kd==='cell'){const j0=Math.min(r.j0,mj(r.j1)),j1=W0-1-j0,A=run([p.a[0],j0],[p.b[0],j1]);if(A.m)toast(A.m);return A.r;}
    if(kd==='trk'){tracksToCustom();const hit=(j0,j1)=>{const x0=Math.min(p.a[0],p.b[0])-L/2,x1=Math.max(p.a[0],p.b[0])+1-L/2;return CFG.tracks.filter(T=>Math.min(T.x0,T.x1)<x1&&Math.max(T.x0,T.x1)>x0&&T.z0<j1+1-W/2&&T.z1>j0-W/2);};const h=hit(r.j0,r.j1),m=hit(mj(r.j1),mj(r.j0));if(!m.length||m.some(T=>h.includes(T)))return _p();}
    SYMSH.i=SYMSH.j=0;const A=symHush(_p);if(!A.r&&kd!=='cell'){toast(A.m);return false;}
    const si=SYMSH.i,sj=SYMSH.j,d0=RFDSEL;if(P.roof&&RFSEL===1&&d0>1)RFDSEL=5-d0;rebuildOcc();
    let B;try{B=run([p.a[0]+si,mj(r.j1)+sj],[p.b[0]+si,mj(r.j0)+sj]);}finally{RFDSEL=d0;}return tell(A,B);};}
  // 載せる車両：反対側の同じ広さの場所が空いていれば、同じ車両を載せる
  {const _c=carryLoad;carryLoad=function(id,src){_c(id,src);const c=carryList().find(q=>q.id===id);if(!c||!c.v||!symOn())return;const m=carryList().find(q=>q!==c&&(q.k|0)===(c.k|0)&&q.i0===c.i0&&q.i1===c.i1&&q.j0===W-1-c.j1);if(!m||m.v)return;
    const n=history[history.length-1],q=symHush(()=>_c(m.id,src));if(history[history.length-1]!==n)history.pop();if((carryList().find(x=>x.id===m.id)||{}).v)toast(`「${src.name}」を左右対称に2台載せました`);else if(q.m)toast('片側だけ載せました。反対側：'+q.m);};}
  // 置く前の印を反対側にも
  {const _f=floorMarkParts;floorMarkParts=function(){const on=symOn(),s=BKS.mir;if(editMode==='ext')BKS.mir=on;let out;try{out=_f();}finally{BKS.mir=s;}if(!on)return out;const y=lvY(curLv);
    const bx=(i0,j0,i1,j1,yy,c)=>out.push(boxPart(i0-L/2,yy+0.004,j0-W/2,i1-L/2,yy+0.03,j1-W/2,c,{em:1}));
    if(editMode==='int'){const pv=previewItem(),m=pv&&symOf(pv);if(m){const [fw,fd]=fp(m);bx(m.i,m.j,m.i+fw,m.j+fd,y,fitsWhy(m,m.i,m.j,m.r).ok?'#70e070':'#f0a040');}}
    if(pending&&pending.kind==='tmpl'&&pending.i!=null){const j=W-pending.j-pending.tm.d;if(Math.abs(j-pending.j)>=pending.tm.d)bx(pending.i,j,pending.i+pending.tm.w,j+pending.tm.d,y,'#70c0f0');}
    const e=epaint?epaint.last:hoverEdge;if(e&&EDGET[tool]&&!extTool()){const m=symEdge(e);if(m.j!==e.j){const pv=edgePreview(m),c=pv.ok?(EDGET[tool].t||EDGET[tool].st?'#70e070':'#f05040'):'#ff3020';for(const [i,j,d] of pv.segs)if(d===0)bx(i+0.9,j+0.02,i+1.1,j+0.98,y,c);else bx(i+0.02,j+0.9,i+0.98,j+1.1,y,c);}}
    if(paint&&PAINT[paint.tool]){const P=PAINT[paint.tool];if(P.carry&&P.v==='load'||P.eng)return out;const r=symRect(paint),j0=W-1-r.j1,j1=W-1-r.j0;if(j0!==r.j0&&!(symKind(P)==='obj'&&r.j0<=j1&&r.j1>=j0))bx(Math.min(paint.a[0],paint.b[0]),j0,Math.max(paint.a[0],paint.b[0])+1,j1+1,P.track?FY+0.15:y,P.v===0||P.v==='del'?'#f05040':'#70c0f0');}
    return out;};}
  // ボタン
  {const _b=buildPalette;buildPalette=function(){LEGSYM=TIRESYM=ARMSYM=!!BKS.mir;_b();const op=document.getElementById('opts');if(!op)return;op.querySelectorAll('[data-snp="mir"]').forEach(b=>b.remove());
    document.querySelectorAll('[data-legsym],[data-tiresym],[data-armsym],[data-bkmir]').forEach(b=>b.onclick=()=>symSet(!symOn()));
    if(!symTabOk())return;const on=symOn(),b=document.createElement('button');b.className='it snp'+(on?' on':'');b.dataset.snp='mir';b.innerHTML=`左右対称<small>${on?'オン（両側に）':'オフ（片側だけ）'}</small>`;b.onclick=e=>{e.stopPropagation();symSet(!symOn());};
    const f=op.querySelector('[data-snp]');if(f)op.insertBefore(b,f);else op.prepend(b);};}
  buildPalette();
});

/* ==== ボタンでの細かい移動と、中央にそろえるボタン（作者の指示 2026-12-19「全てのものを掴んで動かす以外に細かく移動できるように。設置物を左右前後それぞれの中央に揃えられるように」） ====
   中央にそろえる：「見る」で選んだ物の小窓に「左右の中央」「前後の中央」。基準は車両（左右はマス目の真ん中、前後は車台の真ん中）。家具・設備と窓・扉は、部屋（外なら続いた床）の中央にもそろえられる。
     左右の中央は、選んだ1つだけが動く（反対側の相手は残る）。前後の中央は、反対側の相手も一緒に動く。
     新しい種類の物を選べるようにしたら cenKind と cenDo に足す（fpK を付けた物・家具・面の部品・大型ブロックなら何もしなくてよい）。
   窓・扉・大きいハッチ・降車ハッチ・仕切り壁も「見る」でタップすると選べる（SELD＝{k:階,key:左端のマスの境}）。1マスずつ動かせ、窓は0.05m・0.25mずつもずらせる（EDG の値の ox＝壁に沿って・oy＝高さ。見た目だけ） */
let SELD=null;
const CEN={box:null};
const cenHullX=()=>{let a=1e9,b=-1;for(let i=0;i<L;i++)if(hullCol(i).length){a=Math.min(a,i);b=Math.max(b,i);}return b<0?L/2:(a+b+1)/2;};
// 車両の中央（世界の座標）
const cenW=ax=>ax==='z'?0:cenHullX()-L/2;
const CENN=ax=>ax==='z'?'左右':'前後';
// 部屋（仕切り・外壁で囲まれた所）か、続いた外の床の範囲 [i0,i1,j0,j1]
function cenRegion(k,i,j){const s=surf(k,i,j);if(!s)return null;const rm=s===1,S=new Set([i+','+j]),Q=[[i,j]],b=[i,i,j,j];
  while(Q.length){const [a,c]=Q.pop();b[0]=Math.min(b[0],a);b[1]=Math.max(b[1],a);b[2]=Math.min(b[2],c);b[3]=Math.max(b[3],c);
    for(const [dx,dz] of DIR4){const x=a+dx,z=c+dz,q=x+','+z,t=surf(k,x,z);if(!t||S.has(q)||(t===1)!==rm||rm&&edgeAt(k,a,c,x,z))continue;S.add(q);Q.push([x,z]);}}
  return b;}
function cenKind(){if(SELE&&fpAlive(SELE.K))return'fx';if(selgOn())return'gear';if(selwS()||selsOn())return'bs';if(selbB())return'bk';if(seldV())return'edge';return selSet.size&&items.some(o=>selSet.has(o.id))?'item':'';}
function cenHtml(){const k=cenKind();if(!k)return'';const b=(id,ic,n,sm)=>`<button class="it" data-cen="${id}"><div style="font-size:15px;line-height:18px;margin-bottom:1px">${ic}</div>${n}<small>${sm}</small></button>`;let rm='';
  if(k==='item'){const o=items.find(q=>selSet.has(q.id));rm=surf(o.lv||0,o.i,o.j)===1?'この部屋の':'この床の';}else if(k==='edge')rm='この部屋の';
  let N=null;if(k==='bs'){const q=SELW?SELW.q:SELS.q;N=q!=null&&CFG.bs[q]?cenBsN(q):SELS&&SELS.wall&&SELS.wall.cf?SELS.wall.cf.n:null;}const sub=a=>N&&Math.abs(N[a])>.9?'屋根の上へ':'車両の';
  const d=k==='edge'?parseKey(SELD.key)[2]:-1,z=d!==1,x=d!==0;   // 窓・扉は、壁に沿った向きだけ
  return'<div class="ahd">中央にそろえる</div>'+(z?b('z','⇔','左右の中央',sub(2)):'')+(x?b('x','⇕','前後の中央',sub(0)):'')+(rm&&z?b('rz','⇔','左右の中央',rm):'')+(rm&&x?b('rx','⇕','前後の中央',rm):'');}
// 目標のずれ D（マス）を、置くマスの動き（整数）と残りの細かいずれに分ける。近い順
const cenSplit=D=>{const f=Math.floor(D+1e-6),C=Math.abs(D-Math.round(D))<1e-6?[Math.round(D)]:[f,f+1];for(const d of[Math.round(D)-1,Math.round(D)+1])if(!C.includes(d)&&Math.abs(D-d)<=1.001)C.push(d);return C.sort((a,b)=>Math.abs(D-a)-Math.abs(D-b));};
function cenCommit(snap,msg){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed(true);toast(msg);}
function cenItems(ax,room){const its=items.filter(o=>selSet.has(o.id)),z=ax==='z',f=z?'oz':'ox';if(!its.length)return;
  let T;if(room){const r=cenRegion(its[0].lv||0,its[0].i,its[0].j);if(!r){toast('ここは床がないので、中央を決められません');return;}T=z?(r[2]+r[3]+1)/2:(r[0]+r[1]+1)/2;}else T=z?W/2:cenHullX();
  let a=1e9,b=-1e9;for(const o of its){const q=fp(o)[z?1:0],p=z?o.j:o.i;a=Math.min(a,p);b=Math.max(b,p+q);}
  const mean=its.reduce((s,o)=>s+(o[f]||0),0)/its.length,D=T-(a+b)/2,ms=z?[]:its.map(itMate).filter(m=>m&&!selSet.has(m.id)),all=its.concat(ms),ids=new Set(all.map(o=>o.id));
  // 人が通る物・操縦室・壁掛け（壁に直角の向き）は、半端なずれを付けない
  const hard=its.some(o=>{const d=ITEMS[o.t];return d.cockpit||d.place||d.mount==='wall'&&((o.r||0)%2===0)===z;});
  let best=null,why='';for(const d of cenSplit(D)){let ok=true;for(const o of all){const w=fitsWhy(o,o.i+(z?0:d),o.j+(z?d:0),o.r,ids,o.lv||0);if(!w.ok){ok=false;why=why||w.why;break;}}if(ok){best=d;break;}}
  const nm=its.length===1?`「${ITEMS[its[0].t].name}」`:its.length+'個',where=(room?(surf(its[0].lv||0,its[0].i,its[0].j)===1?'部屋の':'床の'):'')+CENN(ax)+'の中央';
  if(best==null){toast(`${where}には置けません：${why||'場所がありません'}`);return;}
  const rest=hard?0:D-best;if(!best&&Math.abs(rest-(hard?0:mean))<0.001){toast(hard&&Math.abs(D)>0.01?`いま${where}にいちばん近い所です`:`もう${where}です`);return;}
  const snap=snapshot();it0(all);for(const o of all){if(z)o.j+=best;else o.i+=best;if(!hard){const v=r3((o[f]||0)+rest-mean);if(Math.abs(v)>0.0005)o[f]=v;else delete o[f];}}
  cenCommit(snap,`${nm}を${where}にそろえました${hard&&Math.abs(D-best)>0.01?'（マスの都合で0.5mずれています）':''}${z&&!room&&its.length===1&&CEN.mate?'（この1つだけ）':''}`);}
// 表面に付けた物：付いている面に沿って動かし、面へ当て直す
function cenBs(ax){if(SELS&&SELS.wall&&!selsConvert())return;const isW=!!selwS(),q=isW?SELW.q:SELS.q,A=ax==='z'?2:0,m=ax==='z'?null:bsMate(q),out=[];let h1=null;const conv=SELS&&SELS.mq0!==undefined;
  for(const n of[q,m])if(n!=null&&CFG.bs[n]){const s=CFG.bs[n],w=BSW.find(x=>x.q===n);if(!w)return;let N=cenBsN(n);
const up=Math.abs(N[A])>0.9;   // 横（前後）を向いた面では、その面に中央がないので、真上の屋根・甲板の中央へ移す
    const X=bsAxes(N),fo=s.fo||[0,0,0],off=X.a1[A]*fo[0]+X.a2[A]*fo[1]+N[A]*fo[2],P=w.P.slice();P[A]=cenW(ax)-(up?0:off);const D=N.slice();D[A]=0;const dir=up?[0,-1,0]:norm(D).map(v=>-v);let hit=null;
    for(const st of up?[14]:[0.6,3]){const O=v3.add(P,v3.mul(dir,-st)),C=[];let h=rayHit(bodyParts(),O,dir);if(h)C.push(['wl',h]);for(const p of VS_BK)if(p.bk!=null&&(h=rayHit([p],O,dir))){h.k=p.bk;C.push(['bk',h]);}for(const p of AFPARTS)if(h=rayHit([p],O,dir)){h.k=p.af;C.push(['af',h]);}
      const G=C.filter(c=>c[1].t<st*2+0.6&&(!up||c[1].n[1]>.5)).sort((a,b)=>Math.abs(a[1].t-b[1].t)>0.02?a[1].t-b[1].t:(a[0]==='wl')-(b[0]==='wl'));if(G.length){hit=G[0];break;}}
    if(!hit)hit=['wl',{P,n:N,t:0}];   // 中央に面がないときは、今の高さのまま中央へ
    // 相手が別の面に当たったときは、選んだ方の鏡写しの場所に置く（組が外れないように）
    if(n===q)h1=hit[1];else if(h1){const M=[h1.P[0],h1.P[1],-h1.P[2]],V=norm([h1.n[0],h1.n[1],-h1.n[2]]);if(Math.hypot(...v3.sub(hit[1].P,M))>.02||v3.dot(norm(hit[1].n),V)<.999)hit=['wl',{P:M,n:V,t:h1.t}];}
    const keep=JSON.parse(JSON.stringify(s));for(const k of['id','u','v','w','nl','af','k','P','N','wl'])delete keep[k];const n0=norm(hit[1].n),h=Object.assign({},hit[1],{n:up?(hit[1].t?n0:N):v3.dot(n0,N)>0.97||v3.dot(n0,N)<0.3?N:n0});if(up)delete keep.fo;const e=bsEntry(hit[0],h,keep);if(!e)return;out.push([n,e]);}
  const cenUp=Math.abs(cenBsN(q)[A])>.9;if(!conv)pushHist();for(const [n,e] of out)CFG.bs[n]=e;if(SELS)delete SELS.mq0;changed(true);toast(`${CENN(ax)}の中央にそろえました${cenUp?'（壁には中央がないので、屋根の上へ移しました）':''}`);}
// 面の部品の、いまの面の向き
function cenBsN(q){const s=CFG.bs[q];if(s.wl)return norm(s.N);if(s.af){const sp=afSpot(s);return norm(sp?sp.N:s.N);}const k=CFG.bk.findIndex(B=>B&&B.id===s.id),B=CFG.bk[k],sp=B&&bsSpot(s,B,VS_BK.find(p=>p.bk===k));return norm(sp?sp.N:[0,1,0]);}
function cenBlk(ax){const A=ax==='z'?2:0,b=fpBox([partOf(bkFaces(selbB(),'#ffffff'))]);if(!b)return;const d=cenW(ax)-(b[A]+b[A+3])/2;if(Math.abs(d)<0.001){toast(`もう${CENN(ax)}の中央です`);return;}
  const snap=snapshot(),two=SELB.m!=null;if(ax==='z')SELB.m=null;const k=SELB.k;selbEdit(B=>{B.o=B.o.slice();B.o[A]=r3(B.o[A]+d);});
  const p=VS_BK.find(q=>q.bk===k);if(!p||!p.faces.length){history.pop();restore(JSON.parse(snap));changed(true);selbPick(k);showSel();toast(`${CENN(ax)}の中央は部屋の中なので、ブロックが隠れてしまいます。動かしませんでした`);return;}
  toast(`ブロックを${CENN(ax)}の中央にそろえました${ax==='z'&&two?'（この1つだけ）':''}`);}
// 幌・荷台・ボンネット・バンパー・載せた車両・エンジンなど（fx で動かす物）の、いまの箱
function cenBox(K){const c=K[0];if(c==='e')return fpBox(FPX.eng&&FPX.eng[+K.slice(1)]||[]);if(c==='P')return fpBox(FPX.pipes[K]||[]);
  if(c==='c'&&(fpHold(K)||{}).d){const o=fpHold(K),d=o.d;const p=boxPart(d.x0,0.05,d.z0,d.x1,d.top||2,d.z1,'#888888');xfParts([p],carryPlace(o));return fpBox([p]);}return fpBox(bodyParts().filter(p=>p.endK===K));}
function cenFx(ax){const K=SELE.K,A=ax==='z'?2:0;
  if(runOn(K)){const F=fenceRun(K),B=F.map(cenBox).filter(Boolean);if(!B.length)return;const d=cenW(ax)-(Math.min(...B.map(b=>b[A]))+Math.max(...B.map(b=>b[A+3])))/2;if(Math.abs(d)<0.001){toast(`もう${CENN(ax)}の中央です`);return;}
    const S=new Set(F);if(ax!=='z')for(const k of F){const m=fpMate(k);if(m)S.add(m);}pushHist();for(const k of S){const T=Object.assign({},fpT(k)||{}),o=(T.o||[0,0,0]).slice();o[A]=r3(clamp(o[A]+d,-24,24));T.o=o;fpSet(k,T);}changed(true);toast(`並びの${K[0]==='f'?'柵':'物'}を${CENN(ax)}の中央にそろえました`);return;}
  const b=cenBox(K),m=ax==='z'?null:fpMate(K);if(!b){toast('この部品は、中央を決められません');return;}const d=cenW(ax)-(b[A]+b[A+3])/2;if(Math.abs(d)<0.001){toast(`もう${CENN(ax)}の中央です`);return;}
  pushHist();for(const k of[K,m])if(k){const T=Object.assign({},fpT(k)||{}),o=(T.o||[0,0,0]).slice();o[A]=r3(clamp(o[A]+d,-24,24));T.o=o;fpSet(k,T);}changed(true);toast(`「${fpName(K)}」を${CENN(ax)}の中央にそろえました`);}
// 足回り：置くマスを動かし、残りの半端は「自由に動かす」のずれで合わせる
function cenGear(ax){const A=ax==='z'?2:0,T0=cenW(ax),done=`${CENN(ax)}の中央にそろえました`;
  const setO=(p,v)=>{const T=Object.assign({},p.fx||{}),o=(T.o||[0,0,0]).slice();o[A]=r3(v);T.o=o;const c=fpClean(T);if(c)p.fx=c;else delete p.fx;};
  if(SELG.kind==='track'){const T=selgT(),m=ax==='z'?null:trkMate(T);selgEdit(()=>{const mv=[T,m].filter(Boolean),old=mv.map(t=>Object.assign({},t));
      for(const t of mv){const d=ax==='z'?-(t.z0+t.z1)/2:T0-(t.x0+t.x1)/2;if(ax==='z'){t.z0=r3(t.z0+d);t.z1=r3(t.z1+d);}else{t.x0=r3(t.x0+d);t.x1=r3(t.x1+d);if(Array.isArray(t.cuts))t.cuts=t.cuts.map(c=>r3(c+d));}}
      const hit=mv.some(t=>CFG.tracks.some(U=>!mv.includes(U)&&Math.min(U.x0,U.x1)<Math.max(t.x0,t.x1)-0.001&&Math.max(U.x0,U.x1)>Math.min(t.x0,t.x1)+0.001&&U.z0<t.z1-0.001&&U.z1>t.z0+0.001));
      if(hit){mv.forEach((t,n)=>{for(const k of['x0','x1','z0','z1','cuts'])if(old[n][k]!==undefined)t[k]=old[n][k];});toast('ほかの履帯に当たるので、中央にそろえられません');return false;}for(const t of mv)setO(t,0);},done);return;}
  const S=SELG.kind==='arm'?armSelP():selgP();if(!S)return;const {P,k}=S,kd=SELG.kind,m=ax==='z'?-1:P.findIndex((q,n)=>n!==k&&q.i===P[k].i&&q.j===W-1-P[k].j);
  const ok=kd==='tire'?(i,j)=>hullAt(i,j)||(i>=0&&i<L&&hullCol(i).length>0):kd==='arm'?(i,j)=>!!armDir(i,j):legCfg().at==='under'?(i,j)=>hullAt(i,j):(i,j)=>!!legSideCell(i,j);
  const D=ax==='z'?W/2-(P[k].j+0.5):cenHullX()-(P[k].i+0.5),mv=[k,m].filter(n=>n>=0);let c=null;
  for(const d of cenSplit(D))if(mv.every(n=>{const i=P[n].i+(A?0:d),j=P[n].j+(A?d:0);return ok(i,j)&&!P.some((q,x)=>!mv.includes(x)&&q.i===i&&q.j===j);})){c=d;break;}
  if(c==null){toast(`${CENN(ax)}の中央には、この${{tire:'タイヤ',leg:'脚',arm:'腕'}[kd]}を付けられる所がありません`);return;}
  selgEdit(()=>{for(const n of mv){if(A)P[n].j+=c;else P[n].i+=c;setO(P[n],D-c);}selgSave(kd,P);SELG.i=P[k].i;SELG.j=P[k].j;},done);}

/* ---- 窓・扉・ハッチ・仕切り壁を選ぶ ---- */
const seldV=()=>SELD&&EDG[SELD.k]?EDG[SELD.k].get(SELD.key)||null:null;
const seldW=v=>v&&v.t==='door'&&v.w>1?v.w:1;
const seldName=v=>{const E=Object.values(EDGET).find(q=>q.t===v.t&&q.st===v.st&&q.st!=null);return E?String(E.name).replace(/<.*$/,''):{window:'窓',door:'扉',wall:'仕切り壁'}[v.t];};
// 左右対称の相手（反対側の同じ窓・扉）
function seldMate(k,key){const v=EDG[k].get(key);if(!v)return null;const [i,j,d]=parseKey(key),w=seldW(v),j2=d===0?W-j-w:W-2-j;if(j2===j)return null;const q=i+','+j2+','+d,m=EDG[k].get(q);return m&&m.t===v.t&&m.st===v.st&&seldW(m)===w&&!m.m?q:null;}
// 扉の、描いている形（枠と、開け閉めする板）。車両を組み立てるたびに覚え直す。外から押すときは、この形に当たった扉を選ぶ（はね上がった板・動かした扉も、見えている所で選べる）
let DOORP=new Map();
{const _b=buildVehicle0;buildVehicle0=function(){DOORP=new Map();return _b.apply(this,arguments);};}
function doorSee(O,D,ok){let best=null;for(const [K,E] of DOORP){const n=K.indexOf(':'),k=+K.slice(0,n),key=K.slice(n+1),v=EDG[k]&&EDG[k].get(key);if(!v||v.t!=='door'||ok&&!ok(v))continue;const hit=(P,o,d)=>{const h=P.length&&rayHit(P,o,d);if(h&&(!best||h.t<best.t))best={t:h.t,k,key};};
    hit(E.P,O,D);for(const p of E.pan){const q=DOPEN.get(p.key),M0=panelMat(p,q?q.v:0);hit((p.parts||[]).concat(p.gparts||[]),...rayBack(p.xf?M4.mul(p.xf,M0):M0,O,D));}}return best;}
// 形を置いた行列の逆：車両の中の向きを、形の中の向きへ直す計算を返す
function dirBack(M){const a=M[0],b=M[4],c=M[8],d=M[1],e=M[5],f=M[9],g=M[2],h=M[6],i=M[10],det=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);if(Math.abs(det)<1e-9)return null;
  const I=[(e*i-f*h)/det,(c*h-b*i)/det,(b*f-c*e)/det,(f*g-d*i)/det,(a*i-c*g)/det,(c*d-a*f)/det,(d*h-e*g)/det,(b*g-a*h)/det,(a*e-b*d)/det];return v=>[I[0]*v[0]+I[1]*v[1]+I[2]*v[2],I[3]*v[0]+I[4]*v[1]+I[5]*v[2],I[6]*v[0]+I[7]*v[1]+I[8]*v[2]];}
// 押した線を、動かした物の動かす前の場所へ戻す（長さの比べ方は変わらない）
function rayBack(M,O,D){const f=dirBack(M);return f?[f([O[0]-M[12],O[1]-M[13],O[2]-M[14]]),f(D)]:[O,D];}
// 画面の点にある窓・扉・仕切り壁
function seldPick(x,y){const [O0,D0]=bkRay(x,y);let O=O0,D=D0,best=mode==='out'?doorSee(O0,D0,v=>!CATG.on||catEdge(v)):null;
  EDG.forEach((M,k)=>{if(mode==='in'&&k!==curLv)return;const y0=lvY(k);for(const [key,v] of M){if(!v||!/^(window|door|wall)$/.test(v.t)||CATG.on&&!catEdge(v)||mode==='out'&&v.t==='door'&&DOORP.size)continue;const [i,j,d]=parseKey(key),c=d===0?0:2,hv=v.m?M.get((d===1?i-v.m:i)+','+(d===0?j-v.m:j)+','+d):v,fo=[0,0,0],pl=d===0?i+1-L/2:j+1-W/2;let mv=null;O=O0;D=D0;
    // 動かした・回した・大きさを変えた扉と仕切り壁：見えている所で選ぶため、押した線の方を、動かす前の場所へ戻して調べる
    if(hv&&hv.fx&&v.t!=='window'){const w=seldW(hv),i0=v.m&&d===1?i-v.m:i,j0=v.m&&d===0?j-v.m:j;mv=fpM(hv.fx,[d===0?pl:i0+w/2-L/2,y0+CABH/2,d===0?j0+w/2-W/2:pl]);if(mv)[O,D]=rayBack(mv,O0,D0);}
    if(Math.abs(D[c])<1e-6)continue;
    const [[a,b],[e,f]]=edgeCells(i,j,d),r1=surf(k,a,b)===1,r2=surf(k,e,f)===1,ow=r1!==r2?(r1?1:-1):0;if(mode==='out'&&!ow)continue;const off=ow*0.14,t=(pl+off-O[c])/D[c];if(!(t>0)||best&&t>=best.t)continue;const front=ow&&D[c]*ow<0;if(mode==='out'&&!front&&!mv)continue;
    const py=O[1]+D[1]*t-y0-fo[1],u=O[2-c]+D[2-c]*t-(d===0?j-W/2:i-L/2)-fo[2-c];let hi=CABH;if(mode==='in'&&(planView||front))hi=LOWW;if((py<0||py>hi)&&!(v.t==='window'&&mode==='out'))continue;
    if(v.t==='window'&&mode==='out'){const R=wsWinRect(v.st);if(!R)continue;const U=u-(v.ox||0),Y=py-(v.oy||0);if(U<R.t[0]-0.12||U>R.t[1]+0.12||Y<R.y[0]-0.12||Y>R.y[1]+0.12)continue;}
    else if(u<0||u>1)continue;
    const m=v.m||0;best={t,k,key:v.t==='door'?(d===1?i-m:i)+','+(d===0?j-m:j)+','+d:key};}});
  return best;}
// di・dj・dk だけ動かす（相手も一緒に）。動かせないときは訳を返す
function seldShift(di,dj,dk,mate){const k=SELD.k,k2=k+dk;if(k2<0||k2>=NLV)return dk>0?'それより上の階はありません':'それより下の階はありません';const mv=[[SELD.key,1]];if(mate){const m=seldMate(k,SELD.key);if(m)mv.push([m,-1]);}
  const E=EDG[k],got=[];for(const [key] of mv){const v=E.get(key),[i,j,d]=parseKey(key);got.push(doorMembers(i,j,d,seldW(v)).map(q=>q.join(',')).map(q=>[q,E.get(q)]));}
  for(const g of got)for(const [q] of g)E.delete(q);const back=w=>{for(const g of got)for(const [q,v] of g)if(v)E.set(q,v);return w;};const add=[];
  for(let n=0;n<mv.length;n++){const sg=mv[n][1],v0=got[n][0][1],[i,j,d]=parseKey(mv[n][0]),w=seldW(v0),a=i+di,b=j+dj*sg,st=String(v0.st||'');
    const why=v0.t!=='door'?edgeWhy(k2,a,b,d,v0.t):st.startsWith('dh_')?dhWhy(k2,a,b,d,w):st.startsWith('wh_')?whWhy(k2,a,b,d,w):doorWhy(k2,a,b,d,w);if(why)return back(why);
    for(const [x,y,z] of doorMembers(a,b,d,w)){const q=x+','+y+','+z;if(EDG[k2].get(q)||add.some(r=>r[0]===q))return back('そこにはもう、ほかの窓・扉・壁があります');if(v0.t==='door'&&ARM[k2].has(q))return back('そこには装甲があります');
      const [[p,r],[s,t]]=edgeCells(x,y,z);if(items.some(o=>(o.lv||0)===k2&&tilesOf(o).some(c=>c[0]===p&&c[1]===r)&&tilesOf(o).some(c=>c[0]===s&&c[1]===t)))return back('家具がまたいでいます');}
    doorMembers(a,b,d,w).forEach((q,x)=>add.push([q.join(','),got[n][x]&&got[n][x][1]||v0]));if(!n)SELD={k:k2,key:a+','+b+','+d};}
  for(const [q,v] of add)EDG[k2].set(q,v);return'';}
function seldDo(fn,msg){if(!editable()){toast('改造は都市の中でだけできます');return;}const snap=snapshot(),S0=Object.assign({},SELD),why=fn();if(why){const mv=SELD.k!==S0.k||SELD.key!==S0.key;if(mv){restore(JSON.parse(snap));changed(true);}SELD=S0;if(mv)showSel();toast(why);return;}history.push(snap);if(history.length>60)history.shift();redoStack=[];rebuildOcc();changed(true);if(msg)toast(msg);}
// ずらした窓が隣のマスにかかるとき、隣も空いた壁かどうか
function seldRoom(k,key,ox){const v=EDG[k].get(key),R=v&&v.t==='window'&&wsWinRect(v.st);if(!R||!ox)return'';const s=R.t[1]+ox>1.001?1:R.t[0]+ox<-0.001?-1:0;if(!s)return'';const [i,j,d]=parseKey(key),a=i+(d===1?s:0),b=j+(d===0?s:0);
  return edgeWhy(k,a,b,d,'window')||EDG[k].has(a+','+b+','+d)?'隣のマスの扉・窓・壁の端にかかります':'';}
const seldOy=v=>{const R=wsWinRect(v.st)||{y:[0.8,2]};return[0.06-R.y[0],CABH-0.06-R.y[1]].map(r3);};
function seldFine(f,dv){const v=seldV(),d=parseKey(SELD.key)[2];seldDo(()=>{const mk=seldMate(SELD.k,SELD.key),set=(q,val)=>{const o=Object.assign({},EDG[SELD.k].get(q));if(val)o[f]=r3(val);else delete o[f];EDG[SELD.k].set(q,o);};let a=dv==null?0:r3((v[f]||0)+dv);
    if(f==='on')a=clamp(a,-0.3,3);else if(f==='oy'){const [lo,hi]=seldOy(v);a=clamp(a,lo,hi);}
    else if(Math.abs(a)>0.5){const s=Math.sign(a),w=seldShift(d===1?s:0,d===0?s:0,0,!!mk);if(w)a=s*0.5;else{a=r3(a-s);const r=seldRoom(SELD.k,SELD.key,a);if(r)a=0;const q2=mk&&seldMate(SELD.k,SELD.key);set(SELD.key,a);if(q2)set(q2,d===0?-a:a);return'';}}
    if(f==='ox'&&Math.abs(a)>Math.abs(v.ox||0)){const r=seldRoom(SELD.k,SELD.key,a);if(r)return r;}
    set(SELD.key,a);if(mk)set(mk,f==='ox'&&d===0?-a:a);return'';},dv==null?'最初に戻しました':'');}
function cenEdge(ax,room){const v=seldV(),[i,j,d]=parseKey(SELD.key),w=seldW(v),z=ax==='z',A=z?2:0;if((d===0)!==z){toast(`この壁の向きでは、${CENN(ax)}の中央へは動かせません（${CENN(z?'x':'z')}の中央ならできます）`);return;}
  let T=z?W/2:cenHullX();if(room){const C=edgeCells(i,j,d).find(([a,b])=>surf(SELD.k,a,b)===1),r=C&&cenRegion(SELD.k,C[0],C[1]);if(!r)return;T=z?(r[2]+r[3]+1)/2:(r[0]+r[1]+1)/2;}
  const D=T-((z?j:i)+w/2),win=v.t==='window',where=(room?'部屋の':'')+CENN(ax)+'の中央',fxo=q=>((EDG[SELD.k].get(q)||{}).fx||{}).o||[0,0,0];if(Math.abs(D-(win?v.ox||0:fxo(SELD.key)[A]))<0.001){toast(`もう${where}です`);return;}
  const put=f=>{for(const q of[SELD.key,z?null:seldMate(SELD.k,SELD.key)])if(q){const n=Object.assign({},EDG[SELD.k].get(q));f(n);EDG[SELD.k].set(q,n);}};
  // 扉・ハッチの半端は、見た目のずれ（fx）で合わせる
  const shift=a=>put(n=>{const X=JSON.parse(JSON.stringify(n.fx||{})),o=(X.o||[0,0,0]).slice();o[A]=r3(a);X.o=o;const f=fpClean(X);if(f)n.fx=f;else delete n.fx;});let done=null;
  seldDo(()=>{let why='';for(const c of cenSplit(D)){if(Math.abs(D-c)>0.501)continue;const r=c?seldShift(z?0:c,z?c:0,0,!z&&!!seldMate(SELD.k,SELD.key)):'';if(r){why=why||r;continue;}
      if(win){const o=r3(D-c),r2=seldRoom(SELD.k,SELD.key,o);if(r2)return`${where}には置けません：${r2}`;put(n=>{if(o)n.ox=o;else delete n.ox;});}else shift(D-c);done='';return'';}
    if(win)return`${where}には置けません：${why}`;shift(D);done='（そのマスには置けないので、見た目だけ動かしました。人の通り道は元の所です）';return'';},'');
  if(done!=null)toast(`「${seldName(v)}」を${where}にそろえました${done}`);}
function seldHtml(){const v=seldV(),d=parseKey(SELD.key)[2],M=seldMate(SELD.k,SELD.key),st=SELSTEP;let h=`<div class="ahd">${seldName(v)}${M?'（左右いっしょに動きます）':''}</div>`;
  const one='<div class="ahd">1マスずつ動かす</div>'+SB('d:1,0','⬆','前へ','1マス')+SB('d:-1,0','⬇','後ろへ','1マス')+SB('d:0,-1','⬅','左へ','1マス')+SB('d:0,1','➡','右へ','1マス')+SB('du','⤒','上の階へ',null)+SB('dd','⤓','下の階へ',null);
  if(v.t==='window'){const n=d===0?['左右','左へ','右へ','←','→']:['前後','後ろへ','前へ','↓','↑'];h+=STEPROW()+'<div class="ahd">細かく動かす（見た目だけ）</div>'+SV(n[0],fmtm((v.ox||0)*FRONT)||'0m')+SB('do:-1',n[3],n[1],st+'m')+SB('do:1',n[4],n[2],st+'m')+SB('do0','↺','最初に')
      +SV('高さ',fmtm(v.oy||0)||'0m')+SB('dy:-1','↓','下げる',st+'m')+SB('dy:1','↑','上げる',st+'m')+SB('dy0','↺','最初に')+SV('浮かす',fmtm(v.on||0)||'0m')+SB('dn:-1','⇲','沈める',st+'m')+SB('dn:1','⇱','浮かす',st+'m')+SB('dn0','↺','最初に');}
  else h+='<div class="ahd" style="color:var(--ac)">細かく動かす・回す（見た目だけ。人の通り道は、下の「1マスずつ」で動きます）</div>'+fpRows(v.fx,true);
  h+=one;
  if(v.t==='door')h+='<div class="ahd">そのほか</div>'+SB('dopen','🚪','開ける・閉める',null);return h;}
afterLoad(()=>{
  /* ---- ずらした窓を描く ---- */
  const winV=(g,y0)=>{if(!CEN.win)return null;let k=-1;for(let q=0;q<NLV;q++)if(Math.abs(lvY(q)-y0)<0.01)k=q;if(k<0)return null;const d=g.n[0]?0:1,mx=(g.a[0]+g.b[0])/2,mz=(g.a[1]+g.b[1])/2;
    for(const o of[0,0.45]){const key=d===0?Math.round(mx-g.n[0]*o+L/2-1)+','+Math.floor(mz+W/2)+',0':Math.floor(mx+L/2)+','+Math.round(mz-g.n[2]*o+W/2-1)+',1',v=EDG[k]&&EDG[k].get(key);if(v&&v.t==='window')return v.ox||v.oy||v.on?v:null;}return null;};
  const shG=(g,v,out)=>{const a=g.n[0]?1:0,q=p=>{const r=p.slice();r[a]+=v.ox||0;if(out&&v.on){r[0]+=g.n[0]*v.on;r[1]+=g.n[2]*v.on;}return r;};return Object.assign({},g,{a:q(g.a),b:q(g.b)});};
  const orig={};const wrap=(f,ot)=>function(out,g,y0,st){const v=winV(g,y0);if(!v)return f.apply(this,arguments);const A=[...arguments],cur=WSHAPE[st];A[1]=shG(g,v,ot);A[2]=y0+(v.oy||0);if(orig[st])WSHAPE[st]=orig[st];try{return f.apply(this,A);}finally{WSHAPE[st]=cur;}};
  winOuter=wrap(winOuter,true);winInner=wrap(winInner);
  // 外壁の飾り・塗りの段は、ずらした窓の所をよける
  {const _e=extWall;extWall=function(out,i,j,k,g,R,wst,sk){const v=wst&&wst!=='glacis'&&WSHAPE[wst]&&k>=0?winV(g,lvY(k)):null;if(!v)return _e.apply(this,arguments);const w=WSHAPE[wst],r=wsWinRect(wst);orig[wst]=w;
    WSHAPE[wst]=Object.assign({},w,{t:r.t.map(x=>x+(v.ox||0)),y:r.y.map(x=>x+(v.oy||0))});try{return _e.apply(this,arguments);}finally{WSHAPE[wst]=w;delete orig[wst];}};}
  {const _b=buildVehicle0;buildVehicle0=function(){CEN.win=EDG.some(M=>{for(const v of M.values())if(v&&(v.ox||v.oy||v.on))return true;return false;});return _b.apply(this,arguments);};}
  /* ---- 選ぶ ---- */
  const off=()=>{if(SELD){SELD=null;return true;}return false;};
  {const _t=tap;tap=function(x,y,type){off();
    if(tool!=='select'||DRIVE.on||editMode==='view'||!(mode==='in'||mode==='out'&&editMode==='ext')||gearView()||pending)return _t.apply(this,arguments);
    let e=seldPick(x,y);if(mode==='in'&&!e){const q=pickEdge(x,y),v=q&&q.dist<=0.24&&EDG[curLv]&&EDG[curLv].get(q.i+','+q.j+','+q.d);if(v&&v.t==='door'&&catEdge(v)){const m=v.m||0;e={t:1e8,k:curLv,key:(q.d===1?q.i-m:q.i)+','+(q.d===0?q.j-m:q.j)+','+q.d,fl:1};}}
    if(!e)return _t.apply(this,arguments);
    const it=pickItemRay(x,y),near=t=>t!=null&&t<e.t-0.05;if(!e.fl&&it&&near(PIRT))return _t.apply(this,arguments);
    if(mode==='out'){const w=pickWall(x,y,'rd'),a=bkPickB(x,y),b=sgRay(x,y),c=wpnBoxHit(x,y),f=endHit(x,y);if([w,a,b,c].some(q=>q&&near(q.t))||f&&f.t<e.t+0.02)return _t.apply(this,arguments);}
    else if(e.fl||EDG[e.k].get(e.key).t==='door')tapDoor(x,y);
    SELE=null;SELS=null;SELW=null;SELB=null;selSet.clear();selRect=null;SELD={k:e.k,key:e.key};showSel();};}
  {const _p=pickTool;pickTool=function(k){if(k!=='select')off();return _p.apply(this,arguments);};}
  {const _s=switchTab;switchTab=function(){off();return _s.apply(this,arguments);};}
  {const _s=setEditMode;setEditMode=function(){off();return _s.apply(this,arguments);};}
  {const _s=setLv;setLv=function(){off();return _s.apply(this,arguments);};}
  {const _g=sgrabStart;sgrabStart=function(){const r=_g.apply(this,arguments);if(r&&off())showSel();return r;};}
  {const ax=adjWinEnsure().querySelector('.ax'),f=ax.onclick;ax.onclick=e=>{if(seldV()){e.stopPropagation();off();showSel();return;}f(e);};}
  {const _a=selActive;selActive=function(){if(SELD&&!seldV())SELD=null;return !!(SELD&&editMode!=='view'&&(mode==='in'||editMode==='ext'))||_a();};}
  {const _i=rmInfo;rmInfo=function(){const v=seldV();if(!v)return _i();const k=SELD.k,key=SELD.key,m=seldMate(k,key);return{n:seldName(v),one:()=>removeEdgeGroup(k,key),both:m?()=>{removeEdgeGroup(k,key);removeEdgeGroup(k,m);}:null};};}
  {const _c=rmClear;rmClear=function(){off();_c();};}
  {const _r=selWinRender;selWinRender=function(){_r();const v=seldV(),t=v&&document.querySelector('#adjWin .at');if(t)t.textContent='⚙ 選んだ物：'+seldName(v);};}
  // 黄色い枠
  {const _f=floorMarkParts;floorMarkParts=function(){const out=_f(),v=seldV();if(!v||DRIVE.on)return out;const y0=lvY(SELD.k),low=mode==='in'&&planView;
    for(const q of[SELD.key,seldMate(SELD.k,SELD.key)])if(q){const o=EDG[SELD.k].get(q),[i,j,d]=parseKey(q),R=o.t==='window'?wsWinRect(o.st):null,ox=o.ox||0,oy=o.oy||0,u0=R?R.t[0]-0.08+ox:0,u1=R?R.t[1]+0.08+ox:seldW(o),a=y0+(R&&!low?R.y[0]-0.08+oy:0.02),b=y0+(low?LOWW:R?R.y[1]+0.08+oy:CABH-0.04),e=0.2,w=0.03,c='#ffd25a';
      const B=(p0,y1,p1,y2)=>{for(const s of[-1,1]){const n0=s*e-w,n1=s*e+w;if(d===0)out.push(boxPart(i+1-L/2+n0,y1,j-W/2+p0,i+1-L/2+n1,y2,j-W/2+p1,c,{em:1}));else out.push(boxPart(i-L/2+p0,y1,j+1-W/2+n0,i-L/2+p1,y2,j+1-W/2+n1,c,{em:1}));}};
      const _n=out.length;B(u0,a,u1,a+w*2);B(u0,b-w*2,u1,b);B(u0,a,u0+w*2,b);B(u1-w*2,a,u1,b);if(o.fx){const h=seldW(o)/2,M=fpM(o.fx,d===0?[i+1-L/2,y0+CABH/2,j-W/2+h]:[i-L/2+h,y0+CABH/2,j+1-W/2]);if(M)xfParts(out.slice(_n),M);}}
    return out;};}
  /* ---- 小窓 ---- */
  {const _h=selWinHtml;selWinHtml=function(){return(seldV()&&cenKind()==='edge'?seldHtml():_h())+cenHtml();};}
  {const _b=selWinBind;selWinBind=function(ab){const ed=cenKind()==='edge';if(!ed)_b(ab);
    ab.querySelectorAll('[data-cen]').forEach(b=>b.onclick=e=>{e.stopPropagation();cenDo(b.dataset.cen);});
    if(ed)ab.querySelectorAll('[data-sx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.sx;if(v.startsWith('st:')){SELSTEP=+v.slice(3);selWinRender();return;}
      if(v.startsWith('d:')){const [a,c]=v.slice(2).split(',').map(Number);seldDo(()=>seldShift(a*FRONT,c*FRONT,0,true));}
      else if(v==='du'||v==='dd')seldDo(()=>seldShift(0,0,v==='du'?1:-1,true));
      else if(v.startsWith('do:'))seldFine('ox',+v.slice(3)*FRONT*SELSTEP);else if(v==='do0')seldFine('ox',null);
      else if(v.startsWith('dy:'))seldFine('oy',+v.slice(3)*SELSTEP);else if(v==='dy0')seldFine('oy',null);else if(v.startsWith('dn:'))seldFine('on',+v.slice(3)*SELSTEP);else if(v==='dn0')seldFine('on',null);else if(fpIs(v))seldFx(v);
      else if(v==='dopen'){const dk=SELD.k+':'+SELD.key,o=DOPEN.get(dk)||{v:0,hold:false};o.hold=!o.hold;if(!timeScale)o.v=o.hold?1:0;DOPEN.set(dk,o);toast(o.hold?'扉を開けておきます':'扉を閉めます');}});};}
  buildVehicle();
});
// 一緒に動く左右対称の相手がいるか。ほかの操作（前後の中央・垂直・十字など）と同じ相手を見る＝「左右対称」のボタンがオフでも、相手のいる物はいつも一緒。
// 組は中央をはさんで並んでいるので、片方だけを左右の中央へ動かすと対称が外れ、そのあとは1つしか動かなくなる（作者の指摘 2026-12-26）
function cenPair(k){if(k==='item')return symMates(items.filter(o=>selSet.has(o.id))).length>0;if(k==='gear'){if(SELG.kind==='track')return!!trkMate(selgT());const S=SELG.kind==='arm'?armSelP():selgP();return!!S&&S.m>=0;}
  const R=rmInfo();return!!(R&&R.both)&&!(k==='fx'&&(fpT(fpMate(SELE.K))||{}).off);}
function cenDo(id){if(!editable()){toast('改造は都市の中でだけできます');return;}const room=id[0]==='r',ax=room?id[1]:id,k=cenKind();if(ax==='z'&&cenPair(k)){toast('左右対称の2つは、もう左右の中央をはさんで並んでいます。1つだけを中央に置くときは、先に反対側を撤去してください');return;}
  if(k==='item'){const its=items.filter(o=>selSet.has(o.id));CEN.mate=its.some(o=>{const m=itMate(o);return m&&!selSet.has(m.id);});cenItems(ax,room);}
  else if(k==='fx')cenFx(ax);else if(k==='gear')cenGear(ax);else if(k==='bs')cenBs(ax);else if(k==='bk')cenBlk(ax);else if(k==='edge')cenEdge(ax,room);}

/* ==== 分類ごと：開いている大分類の物だけを、選ぶ・つかむ・撤去できる（作者の指示 2026-12-19「全ての設置物は、振り分けられているカテゴリのウインドウを開いているときだけ動かせるように」） ====
   下の段の大分類（🛡 装甲・🔫 武装・🛏 暮らし など）が、物の振り分け先と同じときだけ反応する。ほかの分類の物は素通りして、奥にあるこの分類の物を選べる。
   「塗装」「型」では何も動かせない（「型」の範囲選択は「型に保存」だけ）。「最近」は、そこに並んでいる種類の物だけ。足回りは今までどおり足回りの画面で。
   新しい種類の物を選べるようにしたら、振り分け先のタブの名前を返す関数（catItemT・catBsT・catEdgeT・catFxT）に足す ==== */
const CATG={on:0};
const catMode=()=>!window.CATOFF&&!DRIVE.on&&(editMode==='ext'||editMode==='int');
const catTmpl=()=>catMode()&&palTab[editMode]==='型';
// いまの大分類に、そのタブが入っているか（T＝{ext:[タブ],int:[タブ]}）
const catIn=T=>{if(!catMode())return true;const g=grpOf(editMode,palTab[editMode]);return !!g&&(T[editMode]||[]).some(t=>g[1].includes(t));};
function catItemT(o){const d=ITEMS[o.t];if(!d)return{};if(d.cockpit)return{ext:['正面操縦席'],int:['操縦室']};if(d.shop)return{ext:[d.tab],int:[d.tab]};if(d.tab)return{ext:[d.tab]};
  if(d.cat==='屋外'||d.cat==='装備')return{ext:['装備']};if(d.cat==='支え')return{ext:['支え']};return{ext:d.ext?['装備']:[],int:[d.cat||'構造']};}
const CATW={arm:'壁の装甲',part:'壁のパーツ',hatch:'壁のハッチ',lift:'昇降部',rack:'ケースの棚',acc:'付属品'};
let catWarmT=id=>{const w=WARM[id]||{},b=WARM[w.base]||{};return{ext:[CATW[w.cat||b.cat||'arm']||'壁の装甲']};};
const catAttT0=st=>{if(/^rm_/.test(st))return{ext:['武装']};/* ラム（js/ram.js） */const r=spParse(st);return{ext:[r&&r.g&&SPG[r.g]?SPG[r.g].tab:r&&r.g&&r.g.tab||'壁の装甲']};};
let catAttT=catAttT0;
function catBsT(s){if(isWpnS(s))return{ext:['武装']};const E=EDGET[s.e]||{};return E.warm!=null?catWarmT(E.warm):E.layer==='att'?catAttT(E.st):{ext:['壁の装甲']};}
let catWallT=c=>c.kind==='wa'?catWarmT(c.id):c.kind==='att'?catAttT(c.v.t):{ext:['壁の装甲']};
function catEdgeT(v){const st=String(v.st||'');if(v.t==='window')return{ext:['窓'],int:['壁・扉']};return{ext:st.startsWith('dh')?['ハッチ']:st.startsWith('wh_')?['壁のハッチ']:[],int:['壁・扉']};}
function catFxT(K){const c=K[0];if(c==='S')return{ext:['胴体']};if(c==='B')return{ext:['ボンネット']};if(/[NGL]/.test(c))return{ext:['バンパー']};if(/[RA]/.test(c))return{ext:['後部']};if(/[XMP]/.test(c))return{ext:['小物']};if(c==='e')return{ext:['エンジン']};if(c==='c')return{ext:['積荷']};if(c==='f')return{ext:['柵']};if(c==='a')return{ext:['装甲床'],int:['装甲床']};if(c==='w')return{ext:['ブロック','付属品']};if(c==='r')return{ext:['部屋']};
  const o=fpHold(K);return{ext:[o&&String(o.s).includes('_')?'付属品':'装甲床']};}
const catItem=o=>{if(!catMode())return true;if(palTab[editMode]==='最近')return RECENT.includes(o.t);return catIn(catItemT(o));};
const CFXM={s:'',m:{}};
const catBs=s=>!!s&&catIn(catBsT(s)),catEdge=v=>catIn(catEdgeT(v)),catFx=K=>{const c=K[0];if(c!=='w'&&c!=='f'&&c!=='a')return catIn(catFxT(K));const s=editMode+palTab[editMode]+catMode();if(CFXM.s!==s){CFXM.s=s;CFXM.m={};}return c in CFXM.m?CFXM.m[c]:(CFXM.m[c]=catIn(catFxT(K)));},catBlkT=B=>catIn({ext:['ブロック',bkHome(B)].concat(bgOn()?['形']:[])})/* 貼った物は、大型ブロックの画面と、その部品が並ぶ画面で選べる。バギーは車台の画面でも */,catBlk=()=>catMode()&&Array.isArray(CFG.bk)&&CFG.bk.some(B=>B&&catBlkT(B))||!catMode();
// 貼った物が並ぶ分類（js/block-cat.js が入れる）
let bkHome=()=>'ブロック';

/* ==== 左右対称に動かすときのねじれをなくす（作者の指示 2026-12-19「左右対称に動かすときは角度や回転を反転して、ねじれないように」） ====
   家具・設備・武装：1マスずつ・ドラッグ・90°回す・最初の場所／向きも、「左右対称」がオンなら反対側の同じ物が鏡写しで動く。両方を選んで回すときは、片方を逆向きに回す。
   面の部品：相手の角度・ずれは、いつも選んだ方の鏡写しにそろえる（bsMir）。形そのものが左右で違う物（配管の曲がり・灯り・旗・ひさし・屋根に置いた装甲など）は、
     左側を右側の鏡写しの形で描く（CFG.bs の mx:1。左右の組ができたとき自動で付く）。文字のある看板と、回る武装は形を裏返さない（向きの角度だけ反転） ==== */
// 反対側の同じ物（選んでいない物だけ）。「左右対称」がオフなら空
function symMates(its){if(!symOn())return[];const S=new Set(its.map(o=>o.id)),R=[];for(const o of its){const m=itMate(o);if(m&&!S.has(m.id)&&!R.includes(m))R.push(m);}return R;}
// 動かしたあとに、選んだ物（前の n0 個）と相手が重なるか。A＝[[物,i,j,向き,階]]
function symClash(A,n0){const B=A.map(([o,i,j,r,lv])=>{const [w,d]=fp(Object.assign({},o,{r}));return[i,j,i+w,j+d,lv];});
  for(let a=0;a<n0;a++)for(let b=n0;b<B.length;b++){const p=B[a],q=B[b];if(p[4]===q[4]&&p[0]<q[2]&&q[0]<p[2]&&p[1]<q[3]&&q[1]<p[3])return true;}return false;}
// 選んだ物の中の左右の組。戻り値：後ろの物 → 前の物
function symPairs(its){const M=new Map();if(!symOn())return M;const U=new Set();for(const o of its){if(U.has(o))continue;const m=itMate(o);if(m&&its.includes(m)&&!U.has(m)){M.set(m,o);U.add(o);U.add(m);}}return M;}
rotateSelAll=function(dir){if(!editable()){toast('改造は都市の中でだけできます');return;}const its=items.filter(o=>selSet.has(o.id));if(!its.length)return;const snap=snapshot(),P=symPairs(its),back=new Map([...P].map(([m,o])=>[o,m]));let n=0,ng=0,wng=0,mng=0;
  const ks=['i','j','r'],sv=o=>ks.map(k=>o[k]),ld=(o,v)=>ks.forEach((k,q)=>{o[k]=v[q];});
  for(const it of its){if(P.has(it))continue;const m=back.get(it)||(symOn()?itMate(it):null),a=sv(it),b=m&&sv(m);if(m)it0([m]);rebuildOcc();
    if(!rotOne(it,dir)){ng++;const d=ITEMS[it.t]||{};if(d.mount==='wall'||d.cat==='壁掛け')wng++;continue;}
    if(m){const r=((m.r||0)-((it.r||0)-(a[2]||0))+8)&3,j=W-it.j-fp(it)[1];rebuildOcc();const w=fitsWhy(m,it.i,j,r,m.id,m.lv||0);if(!w.ok||symClash([[it,it.i,it.j,it.r,it.lv||0],[m,it.i,j,r,m.lv||0]],1)){ld(it,a);ld(m,b);ng++;mng++;continue;}m.i=it.i;m.j=j;m.r=r;n++;}
    n++;}
  rebuildOcc();if(n){history.push(snap);if(history.length>60)history.shift();redoStack=[];changed();}
  if(wng&&wng===ng)toast('壁付けの物は、背中に壁がある向きにしか回せません。このマスには、ほかに壁のある向きがありません（角のマスなら2方向に回せます）');
  else if(mng)toast('反対側の同じ物を回す場所がないので、回しませんでした。「左右対称」をオフにすると片方だけ回せます');
  else if(ng)toast(n?`${n}個を回しました。${ng}個は回す場所がありません`:'この向きに回す場所がありません。広い所へ動かしてから回してください');};
// 最初の場所・向きに戻す：反対側の物は、戻した物の鏡写しの所へ
{const _r=itReset0;itReset0=function(its,rot){const A=its.map(o=>[o,itMate(o)]).filter(([o,m])=>symOn()&&m&&(!its.includes(m)||its.indexOf(m)>its.indexOf(o))),own=its.filter(o=>!A.some(q=>q[1]===o)),old=A.map(([o])=>o.r||0),h=history.length,t=history[h-1];
  const R=symHush(()=>_r(own,rot));if(history[history.length-1]===t){if(R.m)toast(R.m);return;}rebuildOcc();let bad='';
  A.forEach(([o,m],n)=>{const r=((m.r||0)-((o.r||0)-old[n])+8)&3,j=W-o.j-fp(o)[1],lv=o.lv||0;if(bad)return;const w=fitsWhy(m,o.i,j,r,m.id,lv);if(!w.ok||symClash([[o,o.i,o.j,o.r,lv],[m,o.i,j,r,lv]],1)){bad=w.why||'ぶつかります';return;}m.i=o.i;m.j=j;m.r=r;m.lv=lv;rebuildOcc();});
  if(bad){const keep=new Set(selSet);restore(JSON.parse(history.pop()));selSet=keep;changed(true);showSel();toast('反対側の同じ物を戻せないので、戻しませんでした：'+bad);return;}
  changed(true);if(R.m)toast(R.m);};}
rotateSel=function(){if(selSet.size)rotateSelAll(1);};
// 面の部品：t を s の鏡写しの角度・ずれにする
function bsMir(s,t){for(const f of['fo','rt'])if(Array.isArray(s[f]))t[f]=s[f].map((v,i)=>v?v*MIRS[f][i]:0);else delete t[f];if(s.sc)t.sc=s.sc;else delete t.sc;if(isWpnS(s)){if(s.a)t.a=s.a===180?180:-s.a;else delete t.a;if(s.el)t.el=s.el;else delete t.el;}}
const BSNOMX=/sign/;
const bsMx=s=>!BSNOMX.test(String(s.e));
// 部品を左右に裏返す（z の向き）
function mirParts(A,zc=0){const V=p=>[p[0],p[1],-p[2]],Q=zc?p=>[p[0],p[1],2*zc-p[2]]:V;for(const p of A){for(const f of p.faces||[]){f.v=f.v.map(Q).reverse();if(f.lv)f.lv=f.lv.map(Q).reverse();f.n=V(f.n);if(f.fc)f.fc=Q(f.fc);f.s=shadeOf(f.n);}
  for(const l of p.lines||[]){l.segs=l.segs.map(q=>q.map(Q));if(l.n)l.n=V(l.n);if(l.c)l.c=Q(l.c);}if(Array.isArray(p.beam))p.beam=V(p.beam);if(isFinite(p.cz))p.cz=2*zc-p.cz;}return A;}
/* ---- 設置物の形の裏返し（作者の指示 2026-12-19「パイプなど方向性があるものは左右で反転させて、移動や回転などはすべて左右で線対称で動く」） ----
   左右の組の片方に mx:1 を付ける（置いたとき symOf、前からある組は buildVehicle のときに itMxFix）。mx の武装・クレーン・積荷は、向きを逆にして作ってから、その物の真ん中で左右に裏返す */
const itMirOK=o=>!!ITEMS[o.t];
{const _b=buildItemParts;buildItemParts=function(it,out){const d=ITEMS[it.t];if(!it.mx||!d||!mirWhole(d,it.t))return _b.apply(this,arguments);
  const n0=out.length,r0=ROTSINK?ROTSINK.length:0,c0=CRANES.length,q=Object.assign({},it,{r:mirR(it.t,it.r)});delete q.mx;if(it.a)q.a=(24-it.a)%24;for(const k of['oz','ry','ts'])if(it[k])q[k]=-it[k];
  const r=_b.call(this,q,out),zc=it.j+fp(it)[1]/2-W/2,S=M4.mul(M4.tr(0,0,2*zc),M4.mz()),sw=M=>M4.mul(S,M4.mul(M,S));
  mirParts(out.slice(n0),zc);for(let i=c0;i<CRANES.length;i++){const c=CRANES[i];c.tipZ=2*zc-c.tipZ;if(c.piv)c.piv=[c.piv[0],c.piv[1],2*zc-c.piv[2]];}
  if(ROTSINK)for(let i=r0;i<ROTSINK.length;i++){const e=ROTSINK[i];mirParts(e.parts||[],zc);if(e.pivot)e.pivot=[e.pivot[0],e.pivot[1],2*zc-e.pivot[2]];if(e.xf)e.xf=sw(e.xf);if(e.yaw)e.yaw=-e.yaw;if(e.mf){const f=e.mf;e.mf=function(){return sw(f.apply(this,arguments));};}}
  return r;};}
// 前からある左右の組（向きも鏡写しの物）の左側に mx を付ける
function itMxFix(){const by=new Map();for(const o of items){const d=ITEMS[o.t];if(!d||!itMirOK(o))continue;const k=o.t+'|'+(o.lv||0)+'|'+o.i+'|'+o.j;by.set(k,o);}
  for(const o of items){const d=ITEMS[o.t];if(!d||!itMirOK(o))continue;const fd=fp(o)[1],j=W-o.j-fd;if(j<=o.j)continue;const m=by.get(o.t+'|'+(o.lv||0)+'|'+o.i+'|'+j);if(!m||m===o||!!m.mx!==!!o.mx||(m.r&3)!==mirR(o.t,o.r)||(m.a||0)!==(24-(o.a||0))%24||fp(m)[1]!==fd)continue;
    if(o.mx)delete o.mx;else o.mx=1;}
  // 幌・屋根の荷台など、エンジン
  const two=(A,eq,mid)=>{for(const o of A)if(o&&mid(o)<-.01){const m=A.find(q=>q&&q!==o&&eq(o,q));if(m&&!m.mx===!o.mx){if(m.mx)delete m.mx;else o.mx=1;}}};
  if(Array.isArray(CFG.horo))two(CFG.horo,(o,q)=>(o.k|0)===(q.k|0)&&o.s===q.s&&o.i0===q.i0&&o.i1===q.i1&&q.j0===W-1-o.j1&&q.j1===W-1-o.j0,o=>(o.j0+o.j1+1)/2-W/2);
  if(Array.isArray(CFG.engines))two(CFG.engines,(o,q)=>o.t===q.t&&o.i===q.i&&(o.r|0)===(q.r|0)&&q.j===W-o.j-engFp(o)[1],o=>o.j+engFp(o)[1]/2-W/2);}
// 左右の組の、左側（z が負の方）に mx を付ける。変わったら true
function bsMxFix(){if(!Array.isArray(CFG.bs)||!CFG.bs.length)return false;const by=new Map();let ch=false;for(const w of BSW){const s=CFG.bs[w.q];if(!s||!bsMx(s)||Math.abs(w.P[2])<0.12)continue;let g=by.get(s.e);if(!g)by.set(s.e,g=[[],[]]);g[w.P[2]<0?0:1].push([w,s]);}
  for(const [A,B] of by.values())for(const [w,s] of A){let best=null,bd=0.2;for(const [x,t] of B){const d=Math.hypot(x.P[0]-w.P[0],x.P[1]-w.P[1],x.P[2]+w.P[2]);if(d<bd){bd=d;best=t;}}
    if(best&&!!s.mx===!!best.mx){s.mx=1;delete best.mx;ch=true;}}return ch;}
afterLoad(()=>{
  /* ---- 分類ごと ---- */
  const gated=f=>function(){const on=(tool==='select'||tool==='erase'||tool==='boxsel')&&catMode();if(on)CATG.on++;try{return f.apply(this,arguments);}finally{if(on)CATG.on--;}};
  {const _p=pickItemRay;pickItemRay=function(){if(!CATG.on)return _p.apply(this,arguments);const all=items;items=all.filter(catItem);try{return _p.apply(this,arguments);}finally{items=all;}};}
  const only=(f,ok)=>function(){return CATG.on&&!ok()?null:f.apply(this,arguments);};
  {const only1=f=>function(){if(!CATG.on||!Array.isArray(CFG.bk))return f.apply(this,arguments);const all=VS_BK,ok=CFG.bk.map(B=>!!B&&catBlkT(B));VS_BK=all.filter(p=>p.bk!=null&&ok[p.bk]);try{return f.apply(this,arguments);}finally{VS_BK=all;}};bkPick=only1(bkPick);bkPickB=only1(bkPickB);}wpnBoxHit=only(wpnBoxHit,()=>catIn({ext:['武装']}));
  {const _s=sgRay;sgRay=function(){if(!CATG.on||!Array.isArray(CFG.bs))return _s.apply(this,arguments);const all=VS_BK,ok=new Map();VS_BK=all.filter(p=>{if(p.bsq==null)return false;let v=ok.get(p.bsq);if(v===undefined)ok.set(p.bsq,v=catBs(CFG.bs[p.bsq]));return v;});try{return _s.apply(this,arguments);}finally{VS_BK=all;}};}
  // 外壁の区切り：重なった物のうち、この分類の物だけから選ぶ
  {const _s=sgWallItem,known=c=>c&&sgEdgeKey(c)?c:null;/* 今はない種類（見えない）は選ばない */sgWallItem=function(k,key,b){if(!CATG.on)return known(_s.apply(this,arguments));const M=SKIN[k],v=M&&M.get(key),A=ATT[k],a=A&&A.get(key);
    if(v&&v.wa)M.set(key,Object.assign({},v,{wa:v.wa.map(q=>(q||[]).filter(id=>WARM[id]&&catIn(catWarmT(id))))}));
    if(a){const n={};for(const q in a)if(!SBANDN.includes(q)||a[q]&&catIn(catAttT(a[q].t)))n[q]=a[q];A.set(key,n);}
    try{const r=_s.apply(this,arguments);return r&&r.kind==='arm'&&!catIn(catWallT(r))?null:known(r);}finally{if(v&&v.wa)M.set(key,v);if(a)A.set(key,a);}};}
  sgrabStart=gated(sgrabStart);
  // 別の分類の物は、押しても選ばず、知らせも出さない（作者の指示 2026-12-19）
  tap=gated(tap);
  // 分類を切り替えたら、関係のない物を選ぶのをやめる
  const sweep=()=>{if(!catMode())return;const n=selSet.size;for(const o of items)if(selSet.has(o.id)&&!catItem(o))selSet.delete(o.id);
    const s=selwS()||selsS(),v=seldV();let ch=n!==selSet.size;if(SELB&&!catBlkT(CFG.bk&&CFG.bk[SELB.k])||s&&!catBs(s)||SELS&&SELS.wall&&SELS.wall.c&&!catIn(catWallT(SELS.wall.c))||SELE&&!catFx(SELE.K)||v&&!catEdge(v)){const keep=new Set(selSet);rmClear();selSet=keep;ch=true;}
    if(ch){selRect=null;showSel();buildPalette();}};
  {const _s=switchTab;switchTab=function(){const r=_s.apply(this,arguments);sweep();return r;};}
  {const _s=setEditMode;setEditMode=function(){const r=_s.apply(this,arguments);sweep();return r;};}

  /* ---- 左右対称 ---- */
  {const _b=bsBuild;bsBuild=function(s,P,N,B){if(!s||!s.mx||!bsMx(s))return _b.apply(this,arguments);const q=Object.assign({},s);bsMir(s,q);delete q.mx;const wp=isWpnS(s),r0=WPNROT.length,i0=WPNINFO.length;if(wp)q._q=CFG.bs.indexOf(s);
    const o=_b.call(this,q,[P[0],P[1],-P[2]],[N[0],N[1],-N[2]],B?bkMirror(B):B);
    // 面に付けた武装：回る部分と、狙いの向きも裏返す
    if(wp){const S=M4.mz(),V=v=>[v[0],v[1],-v[2]],U=[];for(let i=r0;i<WPNROT.length;i++){const e=WPNROT[i];mirParts((e.parts||[]).filter(p=>!U.includes(p)&&U.push(p)));if(e.pivot)e.pivot=V(e.pivot);if(e.xf)e.xf=M4.mul(S,M4.mul(e.xf,S));}
      for(let i=i0;i<WPNINFO.length;i++){const I=WPNINFO[i];for(const k of['Q','pos','N','f'])if(I[k])I[k]=V(I[k]);if(I.Z)I.Z=V(I.Z).map(v=>-v);}}
    return mirParts(o);};}
  // 大型ブロック：裏返し（f）の物は、見た目（つぎはぎ・配管・木目など）と細部も鏡写しにする
  {const _b=bkPart;bkPart=function(B,k){return B&&B.f?mirParts([_b(bkMirror(B),k)])[0]:_b.apply(this,arguments);};}
  {const _b=buildVehicle;buildVehicle=function(){itMxFix();const r=_b.apply(this,arguments);if(VS&&bsMxFix())return _b.apply(this,arguments);return r;};}
  // ドラッグ：鏡写しの形の印を残し、相手の角度を鏡写しにそろえる
  {const _m=sgrabMove;sgrabMove=function(){const g=sgrab,K=g&&g.kind==='bs'?[g.q,g.mq].filter(q=>q!=null&&CFG.bs[q]).map(q=>[q,CFG.bs[q].mx,CFG.bs[q]]):[];const r=_m.apply(this,arguments);let ch=false;
    for(const [q,mx,s0] of K){const s=CFG.bs[q];if(!s||s===s0)continue;if(mx&&!s.mx){s.mx=1;ch=true;}}
    if(g&&g.kind==='bs'&&g.mq!=null){const s=CFG.bs[g.q],t=CFG.bs[g.mq];if(s&&t&&K.length&&s!==K[0][2]){const a=JSON.stringify([t.fo,t.rt,t.a,t.el]);bsMir(s,t);if(a!==JSON.stringify([t.fo,t.rt,t.a,t.el]))ch=true;}}
    if(ch)changed(true);return r;};}
  // 左右の両方を選んで、細かい向き・砲塔の向き・左右の傾きを変えるとき：片方は逆向きに
  {const _b=selWinBind;selWinBind=function(ab){_b(ab);if(cenKind()!=='item')return;ab.querySelectorAll('[data-sx]').forEach(b=>{const f=b.onclick,v=b.dataset.sx;if(!f||!/^(ry|ya|ts)[:0]/.test(v)||v==='ry0'||v==='ya0'||v==='ts0')return;b.onclick=e=>{
    const P=symPairs(items.filter(o=>selSet.has(o.id))),pre=[...P.keys()].map(o=>[o,o.ry||0,o.a||0,o.ts||0]);f(e);let ch=false;
    for(const [o,ry,a,ts] of pre){const put=(k,x)=>{if(x)o[k]=x;else delete o[k];},w=x=>((x+180)%360+360)%360-180;if((o.ry||0)!==ry){put('ry',w(2*ry-(o.ry||0)));ch=true;}if((o.a||0)!==a){put('a',((2*a-(o.a||0))%24+24)%24);ch=true;}if((o.ts||0)!==ts){put('ts',clamp(2*ts-(o.ts||0),-180,180));ch=true;}}
    if(ch){changed(true);selWinRender();}};});};}
  // 履帯：場所・大きさを変えると、反対側の履帯も鏡写しに
  const trkHitAny=t=>CFG.tracks.some(U=>U!==t&&Math.min(U.x0,U.x1)<Math.max(t.x0,t.x1)-0.001&&Math.max(U.x0,U.x1)>Math.min(t.x0,t.x1)+0.001&&U.z0<t.z1-0.001&&U.z1>t.z0+0.001);
  const trkSync=(T,m)=>{if(!T||!m||!CFG.tracks.includes(m)||Math.abs(T.z0+T.z1)<0.1)return true;const o=Object.assign({},m);m.x0=T.x0;m.x1=T.x1;m.z0=r3(-T.z1);m.z1=r3(-T.z0);if(T.r)m.r=T.r;else delete m.r;if(Array.isArray(T.cuts))m.cuts=T.cuts.slice();else delete m.cuts;
    if(T._0&&!m._0)m._0=Object.assign({},T._0,{z0:-T._0.z1,z1:-T._0.z0});if(!trkHitAny(m))return true;for(const k of['x0','x1','z0','z1','r','cuts'])if(o[k]!==undefined)m[k]=o[k];else delete m[k];return false;};
  {const _e=selgEdit;selgEdit=function(fn,msg){const T=symOn()&&SELG&&SELG.kind==='track'?selgT():null,m=T&&trkMate(T);if(!m)return _e.apply(this,arguments);const T0=Object.assign({},T,T.cuts?{cuts:T.cuts.slice()}:{});
    return _e.call(this,()=>{const r=fn();if(r===false)return r;const N=SELG&&selgT();if(N&&!trkSync(N,m)){CFG.tracks[SELG.k]=T0;toast('反対側の履帯が、ほかの履帯に当たるので変えられません');return false;}return r;},msg);};}
  {const _m=gearGrabMove;gearGrabMove=function(){const g=ggrab;if(!g||g.kind!=='track'||!symOn())return _m.apply(this,arguments);const A=CFG.tracks[g.k],a=g.di,b=g.dj;if(g.mt===undefined)g.mt=trkMate(A);const r=_m.apply(this,arguments),N=CFG.tracks[g.k];if(!g.mt||N===A)return r;
    if(!trkSync(N,g.mt)){CFG.tracks[g.k]=A;g.di=a;g.dj=b;}changed(true);return r;};}
  if(CFG.bs&&CFG.bs.length)buildVehicle();
});

/* ==== ドラッグでだけ動かせる物をなくす（作者の指示 2026-12-19）====
   面に付けた物（装甲・パーツ・灯り・装置・武装）に「面に沿って動かす」ボタンを付ける。ドラッグと同じ動き方（基準点に止まり、角では隣の面へ回る）を、画面の位置ではなく部品の場所から調べて行う */
let RAYX=null;
afterLoad(()=>{
  {const _r=bkRay;bkRay=function(){return RAYX||_r.apply(this,arguments);};}
  const selQ=()=>selwS()?SELW.q:selsOn()?SELS.q:null;
  window.bsWalk=function(a,sg,st){if(!editable()){toast('改造は都市の中でだけできます');return false;}
    const snap=snapshot(),sel0=SELS&&Object.assign({},SELS);let mq0;if(SELS&&SELS.wall){if(!selsConvert())return false;mq0=SELS.mq0;history.pop();changed(true);}
    const q=selQ(),s=CFG.bs[q],w=BSW.find(x=>x.q===q);if(!s||!w)return false;const N=norm(w.N||s.N||[0,0,1]),A=bsAxes(N),d=v3.mul(a===0?A.a1:A.a2,sg),fo=s.fo||[0,0,0],P=v3.add(w.P,v3.add(v3.mul(A.a1,fo[0]),v3.mul(A.a2,fo[1])));
    let mq=bsMate(q);if(mq==null&&mq0!=null)mq=mq0;sgrab={kind:'bs',q,mq,snap,moved:false};const key=()=>JSON.stringify(CFG.bs[q]),k0=key();
    const hit=(O,D)=>{let b=null;RAYX=[O,D];try{for(const h of[bkPick(0,0),afPick(0,0),bodyHit(0,0)])if(h&&(!b||h.t<b.t))b=h;}finally{RAYX=null;}return b;},go=(O,D)=>{RAYX=[O,D];try{sgrabMove(0,0);}finally{RAYX=null;}return key()!==k0;};
    const near=h=>Math.hypot(...v3.sub(h.P,P))<st+.9;   // 離れた面へ飛ばない
    const D1=v3.mul(N,-1),dt=(h,v)=>h?v3.dot(norm(h.n),v):-1,side=v3.cross(N,d);let ok=false;
    const wall=hit(v3.add(P,v3.mul(N,.4)),d);if(wall&&wall.t<st+.02&&dt(wall,d)<-.5)ok=go(v3.add(P,v3.mul(N,.4)),d);            // 行く手に高さ0.4m以上の立った面があれば、その面へ（ボルトや枠は越える）
    for(const up of[.3,1,2.4])for(const e of[0,.06,.12,-.06]){if(ok)break;const O=v3.add(v3.add(P,v3.mul(d,st+e)),v3.mul(N,up)),h=hit(O,D1);if(h&&h.t<up+.5&&near(h)&&dt(h,N)>.6)ok=go(O,D1);} // 同じ向きの面
    for(const dn of[.3,.6,1,.15])for(const e of[0,.1,-.1]){if(ok)break;const O=v3.add(v3.add(v3.add(P,v3.mul(d,3)),v3.mul(N,-dn)),v3.mul(side,e)),D2=v3.mul(d,-1),h=hit(O,D2);if(h&&h.t<3.3&&near(h)&&dt(h,d)>.6)ok=go(O,D2);} // 端では、角を回って隣の面へ
    if(!ok){sgrab=null;if(snapshot()!==snap){restore(JSON.parse(snap));changed(true);if(mq0!==undefined)SELS=sel0;}toast('この先には、付けられる面がありません（5cmずつなら、面から外れても動かせます）');showSel();return false;}
    if(SELS)SELS={q};sgrabEnd();showSel();return true;};
  {const _h=selWinHtml;selWinHtml=function(){const h=_h();if(!selwS()&&!selsOn())return h;const q=selQ(),s=q!=null&&CFG.bs[q],w=s&&BSW.find(x=>x.q===q);
    let N=s&&s.N||w&&w.N;if(!N&&SELS&&SELS.wall&&SELS.wall.h)N=SELS.wall.h.n;if(!N)N=[0,0,1];const A=bsAxes(N),wl=Math.abs(A.N[1])<.97,nm=v=>Math.abs(v[0])>=Math.abs(v[2])?(v[0]*FRONT>0?'前へ':'後ろへ'):(v[2]*FRONT>0?'右へ':'左へ'),neg=v=>v.map(x=>-x);
    const B=(id,n,sm)=>`<button class="it" data-bw="${id}">${n}<small>${sm}</small></button>`,row=(a,p,m)=>B(a+',1,0.25',p,'0.25m')+B(a+',1,1',p,'1m')+B(a+',-1,0.25',m,'0.25m')+B(a+',-1,1',m,'1m');
    const add='<div class="ahd">面に沿って動かす（端では隣の面へ回ります）</div>'+row(0,wl?'上へ':nm(A.a1),wl?'下へ':nm(neg(A.a1)))+row(1,nm(A.a2),nm(neg(A.a2)));
    const i=h.indexOf('<div class="ahd">動かす刻み</div>');return i<0?h+add:h.slice(0,i)+add+h.slice(i);};}
  {const _b=selWinBind;selWinBind=function(ab){const r=_b.apply(this,arguments);ab.querySelectorAll('[data-bw]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [a,g,t]=b.dataset.bw.split(',').map(Number);bsWalk(a,g,t);});return r;};}
});

/* ---- 大きさ・種類・見た目の段階・灯りの色なども、左右の組を一緒に変える（作者の指示 2026-12-19「移動や回転などはすべて左右で線対称で動く」） ----
   変える前（pushHist）に選んだ物と反対側の同じ物を覚え、変えたあと（changed）で違いを反対側へ写す。置けないときは両方とも元に戻す */
let SYMPRE=null;
afterLoad(()=>{const KS=['t','sz','lc','cc','tier'],val=o=>KS.map(k=>o[k]);let busy=false;
  {const _p=pushHist;pushHist=function(){const r=_p.apply(this,arguments);if(!busy){SYMPRE=null;if(selSet.size&&symOn()){const A=[];for(const o of items)if(selSet.has(o.id)){const m=itMate(o);if(m&&!selSet.has(m.id))A.push([o,m,val(o)]);}if(A.length)SYMPRE=A;}}return r;};}
  {const _c=changed;changed=function(){const P=SYMPRE;SYMPRE=null;if(P&&!busy){busy=true;try{let bad='';const D=P.filter(([o,m,v])=>items.includes(o)&&items.includes(m)&&val(o).some((x,n)=>x!==v[n]));
      for(const [o,m] of D){const q=symOf(o);if(!q){bad='反対側とぶつかります';break;}if(o.t!==m.t||o.sz!==m.sz){rebuildOcc();const w=fitsWhy(Object.assign({},m,{t:o.t,sz:o.sz}),o.i,q.j,m.r,m.id,m.lv||0);if(!w.ok){bad=w.why||'場所がありません';break;}m.t=o.t;m.i=o.i;m.j=q.j;}
        for(const k of['sz','lc','cc'])if(o[k]!=null)m[k]=o[k];else delete m[k];
        if(o.tier!==m.tier){const h=history.length;if(o.tier>1&&!TESTMODE)setTier(m,o.tier);else if(o.tier!=null)m.tier=o.tier;else delete m.tier;while(history.length>h)history.pop();}}
      if(bad){const keep=new Set(selSet);restore(JSON.parse(history.pop()));selSet=keep;_c.call(this,true);showSel();setTimeout(()=>toast('反対側の同じ物を変えられないので、変えませんでした：'+bad+'（片方だけ変えるときは「左右対称」をオフに）'),0);return;}}catch(e){console.warn(e);}finally{busy=false;}}
    return _c.apply(this,arguments);};}
});

/* ==== 取り付けの物も含めて、すべてボタンで細かく動かす（作者の指示 2026-12-19「取付物も含めすべて細かくボタン移動できるようにしろ」） ====
   柵（f階,i,j,向き）・装甲床のひと塊（a階,塊の番号）・空の搭載スペース（c番号）を、ボンネットなどと同じ「自由に動かす」の仕組み（fx）に入れた。見た目だけで、歩ける所は変わらない。
   データ：柵は RAIL の値の fx（標準の柵は、動かしたときにその柵だけ RAIL に入る）、装甲床は CFG.afx{'階,塊':fx}、ハッチ・扉・仕切り壁は EDG の値の fx、窓は on（浮かす m） */
// 壁の形（見本の車両や前のセーブの外壁に付いている、ひさし・箱の張り出しなど）の1段ぶん：'階,i,j,向き,段'
const wsOf=n=>{const q=n.split(','),b=+q[4];return{k:+q[0],key:q.slice(1,4).join(','),b};};
function fpHold2(c,n){if(c==='w'){const {k,key,b}=wsOf(n),v=SKIN[k]&&SKIN[k].get(key),ws=v&&v.ws;return ws&&(ws.s[b]||ws.l[b])?{s:ws.s[b]||'',l:ws.l[b]||0,fx:ws.fx&&ws.fx[b]||null}:null;}
  if(c==='f'){const q=n.split(','),k=+q[0],key=q.slice(1).join(',');if(!RAIL[k]||railWhy(k,...q.slice(1).map(Number)))return null;const v=RAIL[k].get(key);
    if(v)return v.st&&v.st!=='none'?v:null;const st=CFG.railOn?CFG.railSt||'pipe':'none';return st==='none'?null:{st};}
  const [k,g]=n.split(',').map(Number);if(!AFD[k]||!AFD[k].some((v,q)=>v&&AFG[k][q]===g))return null;return{k,g,fx:CFG.afx&&CFG.afx[n]||null};}
function wsPut(n,f){const {k,key,b}=wsOf(n),v=Object.assign({},SKIN[k].get(key)||{});if(!v.ws)return;const ws=JSON.parse(JSON.stringify(v.ws));f(ws,b);if(ws.fx&&!Object.keys(ws.fx).length)delete ws.fx;if(ws.s.some(x=>x)||ws.l.some(x=>x))v.ws=ws;else delete v.ws;if(Object.keys(v).length)SKIN[k].set(key,v);else SKIN[k].delete(key);}
function fpSet2(K,T){const n=K.slice(1);if(K[0]==='w'){wsPut(n,(ws,b)=>{ws.fx=ws.fx||{};if(T)ws.fx[b]=T;else delete ws.fx[b];});return;}
  if(K[0]==='f'){const o=fpHold2('f',n);if(!o)return;const q=n.split(','),key=q.slice(1).join(','),v=Object.assign({},o);if(T)v.fx=T;else delete v.fx;RAIL[+q[0]].set(key,v);return;}
  // 装甲床：上に付けた部品も一緒に動かす
  const piv=FPX.apiv&&FPX.apiv[K];if(piv&&Array.isArray(CFG.bs)){const M0=fpM(fpT(K),piv),M1=fpM(T,piv),I=M0&&m4inv(M0),mv=(p,w)=>{for(const M of[I,M1])if(M)p=[0,1,2].map(i=>M[i]*p[0]+M[4+i]*p[1]+M[8+i]*p[2]+w*M[12+i]);return p;};
    for(const s of CFG.bs)if((s.af||s.wl)&&afOn(s)===K){s.P=mv(s.P,1).map(v=>Math.round(v*1e5)/1e5);s.N=norm(mv(s.N,0));}}
  CFG.afx=Object.assign({},CFG.afx||{});if(T)CFG.afx[n]=T;else delete CFG.afx[n];if(!Object.keys(CFG.afx).length)delete CFG.afx;}
// 回転・同じ倍率・移動だけの行列の逆
function m4inv(M){const s2=M[0]*M[0]+M[1]*M[1]+M[2]*M[2],R=M4.id();for(let a=0;a<3;a++)for(let b=0;b<3;b++)R[4*a+b]=M[4*b+a]/s2;for(let i=0;i<3;i++)R[12+i]=-(R[i]*M[12]+R[4+i]*M[13]+R[8+i]*M[14]);return R;}
// 部品がどの装甲床に付いているか
function afOn(s){const N=norm(s.N),o=v3.add(s.P,v3.mul(N,.5)),D=v3.mul(N,-1);let b=null;for(const p of AFPARTS){if(s.af&&p.af!==s.k)continue;const h=rayHit([p],o,D);if(h&&(!b||h.t<b.t)){b=h;b.K=p.fpK;}}return b&&Math.abs(b.t-.5)<(s.af?.3:.1)?b.K:null;}
const afCells=(k,g,m)=>{const A=[];AFD[k].forEach((v,q)=>{if(v&&AFG[k][q]===g){const i=q%L,j=(q-i)/L;A.push(i+','+(m?W-1-j:j));}});return A.sort().join(';');};
function fpMate2(K,o){const n=K.slice(1);if(K[0]==='w'){const {k,key,b}=wsOf(n),mk=mirKey(key);if(mk===key)return null;const M='w'+k+','+mk+','+b,r=fpHold(M);return r&&r.s===o.s&&r.l===o.l?M:null;}
  if(K[0]==='f'){const q=n.split(','),key=q.slice(1).join(','),mk=mirKey(key);if(mk===key)return null;const M='f'+q[0]+','+mk,r=fpHold2('f',M.slice(1));return r&&r.st===o.st?M:null;}
  const me=afCells(o.k,o.g,true);if(me===afCells(o.k,o.g))return null;for(const g of new Set(AFG[o.k]))if(g!==o.g&&AFD[o.k].some((v,q)=>v&&AFG[o.k][q]===g)&&afCells(o.k,g)===me)return'a'+o.k+','+g;return null;}
// 柵：同じ並び（まっすぐ続く、同じ種類）。FRUN がオンなら全部一緒に動かす
let FRUN=false,WRUN=true;const runOn=K=>K[0]==='f'?FRUN:K[0]==='w'?WRUN:false;
function fenceRun(K){const q=K.slice(1).split(',').map(Number),[k,i,j,d]=q,o=fpHold(K),R=[K],c=K[0],e=c==='w'?','+q[4]:'';if(!o)return R;for(const s of[-1,1])for(let n=1;n<60;n++){const M=c+k+','+(d===1?i+s*n:i)+','+(d===0?j+s*n:j)+','+d+e,r=fpHold(M);if(!r||(c==='w'?r.s!==o.s||r.l!==o.l:r.st!==o.st))break;R.push(M);}return R;}
// 扉・ハッチ・仕切り壁を動かす。反対側の同じ物は鏡写し
function seldFx(v){const mk=seldMate(SELD.k,SELD.key);seldDo(()=>{for(const q of[SELD.key,mk])if(q){const o=Object.assign({},EDG[SELD.k].get(q)),T=fpClean(fpCode(v,JSON.parse(JSON.stringify(o.fx||{})),q===mk));if(T)o.fx=T;else delete o.fx;EDG[SELD.k].set(q,o);}return'';},v.startsWith('f0:')?'最初に戻しました':'');}
// 付けた直後に、その物を選んで小窓を出す
let PLQ=null;
function edPlaced(ep){if(mode!=='out'||editMode!=='ext')return;const E=EDGET[tool];if(!E||!ep.last)return;const e=ep.last,k=e.k!=null?e.k:curLv,key=e.i+','+e.j+','+e.d,f=[...ep.done][0];if(f!==k+'|'+key)return;
  if(E.layer==='rail'&&!E.reset){if(!fpHold('f'+k+','+key))return;rmClear();SELE={K:'f'+k+','+key};showSel();}
  else if((E.t==='window'||E.t==='door')&&!E.dhErase){const v=EDG[k].get(key);if(!v||v.t!==E.t)return;const m=v.m||0;rmClear();SELD={k,key:(e.d===1?e.i-m:e.i)+','+(e.d===0?e.j-m:e.j)+','+e.d};showSel();}}
afterLoad(()=>{
  // 装甲床の真ん中（動かす前）を覚える。無くなった塊の分は消す
  {const _f=fpApply;fpApply=function(base,lv){FPX.apiv={};const B={};for(const l of lv)for(const p of l.nw)if(p.fpK&&p.fpK[0]==='a')(B[p.fpK]=B[p.fpK]||[]).push(p);for(const K in B){const b=fpBox(B[K]);if(b)FPX.apiv[K]=fpMid(b);}
    if(CFG.afx&&!CB.building)for(const n of Object.keys(CFG.afx))if(!fpHold2('a',n))delete CFG.afx[n];return _f.apply(this,arguments);};}
  {const _c=carryParts;carryParts=function(c,out){const n0=out.length,r=_c.apply(this,arguments);if(FPX.build&&!c.v)for(let q=n0;q<out.length;q++)out[q].fpK='c'+c.id;return r;};}
  // 扉・ハッチ：動かした分だけ、枠と動く板を移す
  {const _d=doorDesign;doorDesign=function(out,g,y0,st,md,T,pan,key){const m=/^(\d+):(-?\d+,-?\d+,\d)$/.exec(key||''),v=m&&EDG[+m[1]]&&EDG[+m[1]].get(m[2]);if(!v||!v.fx)return _d.apply(this,arguments);
    const n0=out.length,p0=pan?pan.length:0,r=_d.apply(this,arguments),M=edgeFx(out,n0,g,y0,v.fx);if(M&&pan)for(let q=p0;q<pan.length;q++)pan[q].xf=M;return r;};}
  {const _d=doorDesign;doorDesign=function(out,g,y0,st,md,T,pan,key){const n0=out.length,p0=pan?pan.length:0,r=_d.apply(this,arguments);if(key&&pan&&md!=='low'&&!CB.building)DOORP.set(key,{P:out.slice(n0),pan:pan.slice(p0)});return r;};}
  // 柵：並び全部を一緒に
  {const _e=fpEdit;fpEdit=function(v){if(!SELE||!runOn(SELE.K))return _e(v);if(!editable()){toast('改造は都市の中でだけできます');return;}const A=fenceRun(SELE.K),S=new Set(A),B=A.map(fpMate).filter(K=>K&&!S.has(K));pushHist();
    for(const K of A)fpSet(K,fpCode(v,JSON.parse(JSON.stringify(fpT(K)||{})),false));for(const K of new Set(B))fpSet(K,fpCode(v,JSON.parse(JSON.stringify(fpT(K)||{})),true));changed(true);if(v.startsWith('f0:'))toast('最初に戻しました');selWinRender();};}
  {const _h=selWinHtml;selWinHtml=function(){const h=_h();if(!SELE||!/^[fw]/.test(SELE.K))return h;const n=fenceRun(SELE.K).length,on=runOn(SELE.K);return'<div class="ahd">'+(SELE.K[0]==='f'?'動かす柵':'動かす・撤去する範囲')+'</div>'+SB('fn:0','▯','この1枚',null,!on)+SB('fn:1','▥','並び全部',n+'枚',on)+h;};}
  {const _b=selWinBind;selWinBind=function(ab){_b(ab);ab.querySelectorAll('[data-sx^="fn:"]').forEach(b=>b.onclick=e=>{e.stopPropagation();const on=b.dataset.sx==='fn:1';if(SELE&&SELE.K[0]==='w')WRUN=on;else FRUN=on;selWinRender();});};}
  // 撤去
  {const _r=rmInfo;rmInfo=function(){const K=SELE&&SELE.K,c=K&&K[0];if(!K||seldV()||!(c==='f'||c==='a'||c==='w'||c==='c'&&!(fpHold(K)||{}).v))return _r();const M=fpMate(K);
    const del=q=>{if(c==='w'){for(const x of WRUN?fenceRun(q):[q])wsPut(x.slice(1),(ws,b)=>{ws.s[b]='';ws.l[b]=0;if(ws.fx)delete ws.fx[b];});}
      else if(c==='f'){for(const x of FRUN?fenceRun(q):[q]){const p=x.slice(1).split(',');RAIL[+p[0]].set(p.slice(1).join(','),{st:'none'});}}
      else if(c==='a'){const o=fpHold(q);if(o)AFD[o.k].forEach((v,n)=>{if(v&&AFG[o.k][n]===o.g)AFD[o.k][n]=0;});}else{const o=fpHold(q);CFG.carry=CFG.carry.filter(x=>x!==o);}};
    return{n:fpName(K),one:()=>del(K),both:M&&!(runOn(K)&&fenceRun(K).includes(M))?()=>{del(K);del(M);}:null};};}
  // 「柵」のタブ：棒の間を押しても、その柵を選べる（板として当てる）
  {const _e=endHit;endHit=function(x,y){const e=_e.apply(this,arguments);if(e||editMode!=='ext'||palTab.ext!=='柵'||!VS||gearView())return e;const G=new Map(),B=bodyParts(),[O,D]=bkRay(x,y);for(const p of B)if(p.endK&&p.endK[0]==='f'){if(!G.has(p.endK))G.set(p.endK,[]);G.get(p.endK).push(p);}
    let best=null;for(const [K,P] of G){const b=fpBox(P),h=b&&rayHit([boxPart(b[0],b[1],b[2],b[3],b[4],b[5],'#888888')],O,D);if(h&&(!best||h.t<best.t)){best=h;best.K=K;}}if(!best)return null;const w=rayHit(B.filter(p=>!(p.endK&&p.endK[0]==='f')),O,D);return w&&w.t<best.t-.06?null:best;};}
  // 囲んで作る物（幌・屋根の荷台・収納箱・装甲床・搭載スペース）も、作った直後に選ぶ
  {const _f=finishPaint;finishPaint=function(){const p=paint,P=p&&PAINT[p.tool],L0=new Set(CFG.horo||[]),C0=new Set(carryList()),g0=new Set(AFG.flatMap((a,k)=>[...new Set(a.filter((g,q)=>AFD[k][q]))].map(g=>k+','+g))),r=_f.apply(this,arguments);if(!P||mode!=='out'||editMode!=='ext')return r;
    const h=(CFG.horo||[]).findIndex(o=>!L0.has(o)),c=carryList().find(o=>!C0.has(o)&&!o.v);let K=P.horo&&h>=0&&(CFG.horo.length>L0.size)?'h'+h:P.carry&&c?'c'+c.id:null;
    if(P.afloor&&P.v&&!P.shape){const k=p.lv;for(const g of new Set(AFG[k]))if(!g0.has(k+','+g)&&fpHold2('a',k+','+g)){K='a'+k+','+g;break;}}if(K&&fpAlive(K)){rmClear();SELE={K};showSel();}return r;};}
  // 面の部品・面の武装は、付けた直後（指を離したとき）に選ぶ
  {const _b=bsTap;bsTap=function(){const n0=(CFG.bs||[]).length,r=_b.apply(this,arguments);PLQ=r&&(CFG.bs||[]).length>n0?n0:null;return r;};}
  {const _t=tap;tap=function(x,y,type){let p=PLQ;PLQ=null;const n0=(CFG.bs||[]).length,r=_t.apply(this,arguments);if(tool!=='select'&&(CFG.bs||[]).length>n0)p=n0;
    const ok=()=>mode==='out'&&editMode==='ext'&&!DRIVE.on;if(p!=null&&CFG.bs[p]&&ok()){rmClear();if(isWpnS(CFG.bs[p]))SELW={q:p};else SELS={q:p};showSel();return r;}
    // 細い部品：ちょうど当たらなかったときは、すぐ近く（15ドットまで）を探す
    if(tool==='select'&&ok()&&!gearView()&&!cenKind()&&!catTmpl())for(const R of[7,15])for(let a=0;a<8;a++){_t.call(this,x+Math.cos(a*Math.PI/4)*R,y+Math.sin(a*Math.PI/4)*R,type);if(cenKind())return r;}
    return r;};}
  buildVehicle();
});
