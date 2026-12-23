'use strict';
/* ==== 制作の画面を軽くする（作者の指示 2026-12-23「制作の画面がとても重い。可能な限り軽量化したい」） ====
   1. 描く回数：さわっていない間は1秒に約30回、時間を止めている間は約5回だけ描く。さわっている間・視点が動いている間は毎回描く。
   2. 細かさ：視点を動かしている間に描くのが追いつかない端末だけ、描く細かさを自動で下げる。手を止めるとすぐ元の細かさで描き直す。
   3. 部品の絵のボタン：一覧を開いたときは空の枠を先に出し、見えている物から1つずつ描いて入れる（前は全部描き終わるまで画面が止まった）。
   運転中と、重さを測っている間は、1と2は働かない。 */
{const S={in:0,cam:'',mv:0,dr:0,rt:0,iv:[],lv:0,ok:0,lock:0},LV=[1,.8,.62];
  const wake=()=>{S.in=performance.now();};
  for(const e of['pointerdown','pointermove','pointerup','pointercancel','wheel','keydown','keyup','click','input','change','resize','visibilitychange'])addEventListener(e,wake,{capture:true,passive:true});
  LITEH.skip=now=>{const gap=now-S.rt;S.rt=now;
    if(DRIVE.on||PERF.on||document.body.classList.contains('titling')){LITEH.k=1;S.cam='';return false;}
    const c=[cam.yaw,cam.pitch,cam.dist,cam.tx,cam.ty,cam.tz].join(),t=performance.now(),mv=c!==S.cam;
    if(mv){if(S.cam&&t-S.mv<120&&gap<150){ // 続けて動いている間だけ、間隔を測る（組み直しで止まった分は数えない）
        S.iv.push(gap);if(S.iv.length>=10){const a=S.iv.reduce((x,y)=>x+y)/S.iv.length;S.iv=[];
          if(a>26){S.ok=0;if(S.lv<LV.length-1){S.lv++;if(S.up){S.lock=1;S.up=0;}}}
          else if(a<18.5&&S.lv&&!S.lock&&++S.ok>9){S.ok=0;S.lv--;S.up=1;}else if(S.up&&++S.ok>9)S.up=0;}}
      S.cam=c;S.mv=t;}
    const moving=t-S.mv<160;LITEH.k=moving?Math.min(1,Math.max(LV[S.lv],1/DPR)):1;
    const sharp=!moving&&S.k!==LITEH.k; // 手を止めた直後の1回は、必ず元の細かさで描く
    const busy=mv||moving||sharp||GLdirty||t-S.in<600||camGoal||CAMHOLD||HELD.size||ptrs.size;
    if(!busy&&now-S.dr<(timeScale?30:190))return true;
    S.dr=now;S.k=LITEH.k;return false;};
  {const _v=vehThumb;vehThumb=function(){LITEH.k=1;return _v.apply(this,arguments);};}// 車庫の小さな絵は、いつも元の細かさで撮る
  LITEH.S=S;}

/* ---- 部品の絵のボタン ----
   形を作るのも後回しにできる物は lazy で包む。ほかの絵は、形はすぐ作り、絵を描く所（thumbFromParts）だけを後回しにする。
   仮の印（url）を絵の代わりに返し、描き終えたら、覚えている所（THUMB・BKICON）と画面の絵を本物に差し替える */
{const J=new Map(),D=new Map(),IMG="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='184' height='128'/%3E#lt";let on=0,n=0,tm=0,cur=null;
  const add=o=>{o.url=IMG+(n++)+'.';J.set(o.url,o);kick();return o.url;};
  const lazy=(name,f,has)=>{const M=new Map();return function(){const a=[...arguments];if(!on||cur||has&&!has.apply(null,a))return f.apply(this,a);
    const id=name+'|'+a.join('|')+(name==='e'?'|'+doorW:'');let j=M.get(id);if(j&&j.done)return j.r||f.apply(this,a);
    if(!j)M.set(id,j={id,dw:doorW,run:()=>f.apply(null,a)});if(!j.url)add(j);else kick();return j.url;};};
  makeThumb=lazy('i',makeThumb,t=>!(ITEMS[t]&&ITEMS[t].suit)); // パワードスーツは、自分で後から絵を入れる
  edgeThumb=lazy('e',edgeThumb,k=>{const E=EDGET[k];return!!E&&!(E.layer==='rail'&&(!E.st||E.st==='none'));});
  endsThumb=lazy('n',endsThumb);bonThumb=lazy('b',bonThumb);spThumb=lazy('s',spThumb);afThumb=lazy('a',afThumb);cyIcon=lazy('c',cyIcon);bkIcon=lazy('k',bkIcon);gearIcon=lazy('g',gearIcon);cvIcon=lazy('v',cvIcon);
  {const _t=thumbFromParts;thumbFromParts=function(P,x,y,z){if(cur){cur.g=thumbGen(P,x,y,z);return cur.url;}return on?add({id:'絵',g:thumbGen(P,x,y,z)}):_t(P,x,y,z);};}
  {const _b=buildPalette;buildPalette=function(){on++;try{return _b.apply(this,arguments);}finally{on--;for(const q of imgs()){const r=D.get(q.getAttribute('src'));if(r)q.src=r;}}};}
  const imgs=()=>document.querySelectorAll('img[src*="#lt"]'),kick=()=>{if(!tm)tm=setTimeout(step,30);};
  function end(j,r){const u=j.url;j.done=1;j.r=r;j.g=null;J.delete(u);if(r)D.set(u,r);
    for(const T of[THUMB,BKICON])for(const k in T)if(T[k]===u){if(r)T[k]=r;else delete T[k];}
    for(const q of imgs())if(q.getAttribute('src')===u){if(r)q.src=r;else q.removeAttribute('src');}}
  let now=null;// 描きかけの物
  function step(){tm=0;if(ptrs.size||pinch){tm=setTimeout(step,120);return;}// 車両を回している間は待つ
    if(!now){const L=[...imgs()].filter(q=>J.has(q.getAttribute('src')));if(!L.length)return;// 今の一覧に出ている物だけ描く。ほかは、その一覧を開いたとき
      const B=document.getElementById('items').getBoundingClientRect(),e=L.find(q=>{const r=q.getBoundingClientRect();return r.bottom>B.top&&r.top<B.bottom&&r.right>B.left&&r.left<B.right;})||L[0];now=J.get(e.getAttribute('src'));}
    const j=now,t=performance.now();try{
      if(!j.g){const dw=doorW;cur=j;let r;try{doorW=j.dw;r=j.run();}finally{doorW=dw;cur=null;}if(!j.g||r!==j.url){now=null;end(j,r);}}
      else{let r;do r=j.g.next();while(!r.done&&performance.now()-t<8);if(r.done){now=null;end(j,r.value);}}
    }catch(x){console.warn('部品の絵を描けません：'+j.id,x);now=null;end(j,null);}
    tm=setTimeout(step,8);}
  LITEH.thumbs=J;}
