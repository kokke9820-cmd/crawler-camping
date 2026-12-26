'use strict';
/* ==== 着ていないスーツを車内に置く（作者の決定 2026-12-26「今のままで、もし設置したいなら設置する」「装備していないスーツがある時だけ選択肢に出す」） ====
   ・置かなくても持てる。数・重さ・値段は、置いても変わらない（置くのは見た目だけ）
   ・棚の「収納」に、着ても置いてもいないスーツが1着ずつ出る。無いときは何も出ない
   ・部品は番号ごとの psuit1〜11。スーツは su（持ち物の番号 u）で結ぶ。着ている間は台だけが残り、脱ぐと戻る。手放した・失ったときも、台だけが残る
   ・スーツの形は、台の中に隠した4つの小さな箱（目印）の位置から向きと大きさを決めて、部品の細かい動かし方・回し方・倍率にそのまま付いていく */
const SRK={key:'',M:new Map()},srK=t=>{const m=/^psuit(\d+)$/.exec(t||'');return m?+m[1]:0;};
for(const k of Object.keys(PX.suit)){const t='psuit'+k,e='#3b3e3f',g='#55595a',r='#8c6a3c';FDOFF.add(t);
  ITEMS[t]={name:PX.suit[k].n,cat:'収納',w:1,d:1,col:SUCOL,wt:0,pw:0,cf:0,hide:1,psuit:+k,build(B,P,C,M){
    for(const [a,y,b] of[[.5,.02,.5],[.7,.02,.5],[.5,.02,.3],[.5,.32,.9]])B(a-.004,y-.004,b-.004,a+.004,y+.004,b+.004,e);
    B(.1,0,.12,.9,.045,.96,e);B(.16,.045,.18,.84,.055,.82,g);for(const a of[.1,.86])B(a,.045,.12,a+.04,.07,.96,r);
    for(const a of[.3,.64])B(a,.045,.87,a+.06,1.72,.93,e);for(const y of[.5,1.02,1.62])B(.3,y,.88,.7,y+.06,.92,g);
    B(.22,1.5,.86,.78,1.55,.9,r);for(const a of[.22,.74])B(a,1.5,.72,a+.04,1.55,.88,r);
    B(.43,.72,.84,.57,.96,.9,g);B(.46,.86,.832,.5,.9,.842,'#d9a83a');M(.5,.74,.86,.62,.05,.9,.025,'#26282a');}};}
/* ---- どの台に、どのスーツがあるか ---- 結んだスーツが持ち物に無いときは、同じ種類の空いている1着を置き直す */
function srMap(){const R=new Map(),D=suD(),I=items.filter(o=>srK(o.t));if(!I.length||!D)return R;const U=new Set(),un=[];
  for(const o of I){const s=o.su!=null&&D.L.find(q=>q.u===o.su&&q.k===srK(o.t));if(s&&!U.has(s)){U.add(s);R.set(o.id,s);}else un.push(o);}
  for(const o of un){const s=D.L.find(q=>q.k===srK(o.t)&&q.w==null&&!U.has(q));if(s){U.add(s);o.su=s.u;R.set(o.id,s);}}return R;}
const srFree=()=>{const D=suD();if(!D||!D.L.length)return[];const U=new Set(srMap().values());return D.L.filter(s=>s.w==null&&!U.has(s));};
{const _f=fitsWhy;fitsWhy=function(it,i,j,r,ig){const k=srK(it.t);if(k&&!items.some(o=>o===it||o.id===it.id&&it.id>0)&&!srFree().some(s=>s.k===k))return{ok:false,why:'着ていない「'+PX.suit[k].n+'」は、もうありません',bad:[[i,j]]};return _f.apply(this,arguments);};}
/* ---- 棚 ---- */
{const _e=EXTTABS['収納'],pic=k=>`img/suit/s${String(k).padStart(2,'0')}.webp?v=${SUVER}`;
 EXTTABS['収納']=function(){const N={};for(const s of srFree())N[s.k]=(N[s.k]||0)+1;return Object.keys(N).map(k=>`<button class="it" data-tool="psuit${k}"><img src="${pic(k)}" style="object-fit:contain">${PX.suit[k].n}<small>スーツ${N[k]>1?'・'+N[k]+'着':''}</small></button>`).join('')+_e.apply(this,arguments);};}
function srShelf(){const F=srFree(),key=F.map(s=>s.k).join();if(key===SRK.key)return;SRK.key=key;const k=srK(tool);if(k&&!F.some(s=>s.k===k)){tool='select';pending=null;hoverTile=null;}if(editMode==='int')buildPalette();}
{const _c=changed;changed=function(){srMap();const r=_c.apply(this,arguments);srShelf();return r;};const _w=suwClose;suwClose=function(){const r=_w.apply(this,arguments);srShelf();return r;};}
/* ---- 描く ---- */
function srMat(it){const key=JSON.stringify(it)+FY+'|'+L+'|'+W,c=SRK.M.get(it.id);if(c&&c.key===key)return c.m;const P=[];buildItemParts(it,P);
  const q=P.slice(0,4).map(p=>{const s=[0,0,0];let n=0;for(const f of p.faces)for(const v of f.v){n++;for(let i=0;i<3;i++)s[i]+=v[i];}return s.map(v=>v/n);}),d=(a,b)=>a.map((v,i)=>v-b[i]),[O,A,F,T]=q,f=d(F,O),y=d(T,O).map((v,i)=>(v+2*f[i])/.3),x=f.map(v=>v/.2),z0=d(A,O),z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...z)||1,w=Math.hypot(...z0)/.2;
  const m=M4.id();for(let i=0;i<3;i++){m[i]=x[i]*SUSC;m[4+i]=y[i]*SUSC;m[8+i]=z[i]/l*w*SUSC;m[12+i]=O[i]+y[i]*.035;}SRK.M.set(it.id,{key,m});return m;}
const srPut=(it,s,out)=>{if(suGot(s.k))out.push([s.k,suColsOf(s),srMat(it),SRK.po||(SRK.po=suPose(s.k,{kind:'stand'}))]);};
// 運転中、壁の中のスーツは外からほとんど見えないので、屋根のない所か、すぐそばから見るときだけ描く（1着で約1万2千〜4万5千の三角形）
const srSee=o=>{const [x,z]=g2w(o.i+.5,o.j+.5);return o.lv===0&&bgOn()||isOut(o.lv||0,o.i,o.j)||Math.hypot(eye[0]-x,eye[1]-lvY(o.lv||0)-1,eye[2]-z)<9;};
let srList=function(top){const R=[];if(!items.some(o=>srK(o.t)))return R;const m=srMap();for(const o of items){const s=m.get(o.id);if(s&&s.w==null&&(o.lv||0)<=top&&(!DRIVE.on||mode==='in'||srSee(o)))srPut(o,s,R);}return R;};
{const _d=dynMesh;dynMesh=function(name,parts){if(name==='crew'||name==='extdyn'){const L=srList(name==='crew'||editMode==='ext'&&!extTool()&&!CFG.tb&&!DRIVE.on?curLv:NLV);if(L.length)parts._suits=(parts._suits||[]).concat(L);}return _d.apply(this,arguments);};}
// 置く前の透けた姿にも、スーツを出す
{const _v=drawVehBody;drawVehBody=function(sky,t,main){const r=_v.apply(this,arguments);if(main&&!DRIVE.on&&GHO.on&&GHO.kind==='item'){const p=previewItem(),k=p&&srK(p.t);if(k){const s=srFree().find(q=>q.k===k)||srMap().get(p.id);if(s){const R=[];srPut(p,s,R);useMain(sky.light,false);suDrawGL(R,vehMatrix(),{alpha:.6,tint:GHO.ok?[.45,1,.72,.42]:[1,.12,.06,.62]});}}}return r;};}
