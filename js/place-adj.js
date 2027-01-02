/* ==== 家具・設備は、置いてから透けた姿のまま、場所と向きを直して決める（作者の指示 2026-12-30「家具類の置いてから透過で場所と回転で調整する機能を戻す」） ====
   ・室内で床を押すと、まだ置かずに透けた姿が残る。指でもマウスでも同じ（前は、マウスだとすぐ置かれていた）
   ・透けた姿を引く、ほかの床を押す、十字のボタン：場所。↻・「回転」の十字：向き。「置く」で決まり、「やめる」で消える
   ・置く前なので、動かしても車両は組み直さない。組み直すのは「置く」の1回だけ
   ・「置く」の小窓は、棚・一覧・十字のボタンと透けた姿に重ならない所へ出す */
const PADJ={on:()=>!!pending&&pending.kind==='item'&&pending.i!=null,st:1,g:null};
afterLoad(()=>{
  const C=cv,shp=()=>{const o={id:-1,t:pending.t,r:pending.r,lv:curLv,i:pending.i,j:pending.j};if(WEAPSZ>1&&ITEMS[pending.t].wsz)o.sz=WEAPSZ;return o;};
  const mid=()=>{const o=shp(),[w,d]=fp(o),A=pending.aim;if(A&&A.t===o.t&&A.c&&Math.abs(A.c[0]-w/2-o.i)<=1&&Math.abs(A.c[1]-d/2-o.j)<=1)return A.c.slice();return[o.i+w/2,o.j+d/2];};
  // 真ん中を (x,z) へ。半マスで置けないときは、近いマスぴったりへ（置けない所なら赤く出て、訳が出る）
  function put(x,z){const wl=mountOf(ITEMS[pending.t])==='wall';if(wl&&wfOk(pending.t)&&!WFC.man&&rotNext===WFC.set){const r=wfBest(pending.t,[x,z],curLv,pending.r);if(r!=null)pending.r=rotNext=WFC.set=r;}
    const o=shp(),[w,d]=fp(o);x=clamp(x,w/2,Math.max(w/2,L-w/2));z=clamp(z,d/2,Math.max(d/2,W-d/2));let c=null;if(CELLA.free(o.t)){c=CELLA.fit(o,x,z);if(c.why!=null)c=null;}
    if(!c){const e=.001;c={i:Math.round(x-w/2-e),j:Math.round(z-d/2-e),ox:0,oz:0};c.i=clamp(c.i,0,Math.max(0,L-w));c.j=clamp(c.j,0,Math.max(0,W-d));}
    pending.i=c.i;pending.j=c.j;delete pending._c;pending.aim={t:o.t,i:c.i,j:c.j,ox:c.ox,oz:c.oz,c:[c.i+w/2+c.ox,c.j+d/2+c.oz]};}
  PADJ.step=()=>CELLA.free(pending.t)?PADJ.st:1;
  PADJ.move=(a,s)=>{const c=mid(),v=PADJ.step();c[a===0?0:1]+=s*FRONT*v;put(c[0],c[1]);};
  PADJ.turn=n=>{if(ITEMS[pending.t].turn){pending.a=((pending.a||0)+(n>0?23:1))%24;rotNextA=pending.a;}else{pendTurn((pending.r+(n>0?1:3))&3);rotNext=pending.r;}buildPalette();};
  // 中間に置いた物と重なるときも、置けないと知らせる
  {const _p=pendingInfo;pendingInfo=function(){const P=_p.apply(this,arguments);if(P&&PADJ.on()&&P.w.ok&&!P.w.stack&&CELLA.free(pending.t)){const c=mid(),w=CELLA.fit(shp(),c[0],c[1]);if(w.why!=null)P.w={ok:false,why:w.why,bad:[]};}return P;};}
  // マウスで押したときも、まず透けた姿で。付いている物の上を押したときは、今までどおりそれを選ぶ
  {const _t=tap;tap=function(x,y,type){if(type!=='mouse'||editMode!=='int'||mode!=='in'||!ITEMS[tool]||window.TAPSCAN)return _t.apply(this,arguments);const was=pending,r=_t.call(this,x,y,'touch');
    if(!was&&PADJ.on()){const w=pendingInfo().w;if(!w.ok&&itemSee(x,y)){pending=null;toast(w.why);}}return r;};}

  /* ---- 透けた姿を引いて動かす ---- */
  const box=()=>{const o=shp(),[w,d]=fp(o),c=mid(),y=lvY(curLv);return[c[0]-w/2-L/2,y,c[1]-d/2-W/2,c[0]+w/2-L/2,y+1.1,c[1]+d/2-W/2];};
  const hit=(x,y)=>{const [O,D]=bkRay(x,y),b=box();let a=0,z=1e9;for(let k=0;k<3;k++){if(Math.abs(D[k])<1e-9){if(O[k]<b[k]||O[k]>b[k+3])return false;continue;}let u=(b[k]-O[k])/D[k],v=(b[k+3]-O[k])/D[k];if(u>v)[u,v]=[v,u];a=Math.max(a,u);z=Math.min(z,v);}return a<=z;};
  const end=()=>{PADJ.g=null;};
  C.addEventListener('pointerdown',e=>{const g=PADJ.g;if(g){/* 2本目の指：元の場所へ戻して、カメラを動かす */if(PADJ.on())put(g.c[0],g.c[1]);ptrs.set(g.id,{x:g.x,y:g.y});end();return;}
    if(e.button||!e.isPrimary||ptrs.size||!PADJ.on()||DRIVE.on||!hit(e.clientX,e.clientY))return;const f=pickFloor(e.clientX,e.clientY);if(!f)return;
    e.stopImmediatePropagation();try{C.setPointerCapture(e.pointerId);}catch(_){}PADJ.g={id:e.pointerId,f,c:mid(),x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,mv:false};},true);
  C.addEventListener('pointermove',e=>{const g=PADJ.g;if(!g){if(PADJ.on()&&e.pointerType==='mouse'&&!ptrs.size){hoverTile=null;e.stopImmediatePropagation();C.style.cursor=hit(e.clientX,e.clientY)?'move':'';PADJ.cu=1;}else if(PADJ.cu){PADJ.cu=0;C.style.cursor='';}return;}
    if(e.pointerId!==g.id)return;e.stopImmediatePropagation();g.x=e.clientX;g.y=e.clientY;if(!PADJ.on()){end();return;}if(!g.mv&&Math.hypot(g.x-g.sx,g.y-g.sy)<6)return;g.mv=true;
    const f=pickFloor(g.x,g.y);if(!f)return;const [w,d]=fp(shp()),x=g.c[0]+f[0]-g.f[0],z=g.c[1]+f[1]-g.f[1],fr=CELLA.free(pending.t),s=(v,n)=>fr?CELLA.stops(v,n)[0]:Math.round(v-n/2)+n/2,q=[s(x,w),s(z,d)],k=q.join();if(k===g.k)return;g.k=k;put(q[0],q[1]);},true);
  C.addEventListener('pointerup',e=>{if(PADJ.g&&e.pointerId===PADJ.g.id){e.stopImmediatePropagation();end();}},true);
  C.addEventListener('pointercancel',e=>{if(PADJ.g&&e.pointerId===PADJ.g.id)end();},true);

  /* ---- 「置く」の小窓の場所 ---- */
  let key='',at=null,R=[],rt=0;const el=document.getElementById('confirm');
  {const _u=updateConfirm;updateConfirm=function(){const r=_u.apply(this,arguments);if(!PADJ.on()||el.style.display==='none'){key='';return r;}
    const now=performance.now();if(now-rt>400){rt=now;R=['pal','plW','vpW','bpL','bpE','bpS','bpR','top','side','lvbar','viewbar','adjWin','bpFw'].flatMap(i=>{const e=document.getElementById(i);if(!e||getComputedStyle(e).display==='none')return[];return(/^bp[LERS]$/.test(i)?[...e.querySelectorAll('button,#bpH')]:[e]).map(q=>q.getBoundingClientRect()).filter(q=>q.width&&q.height).map(q=>({left:q.left,right:q.right,top:q.top,bottom:q.bottom,k:i==='plW'||i==='vpW'?.2:6}));/* 狭い画面では、一覧の上になら重ねてよい */});key='';}
    const b=box(),P=[];for(let n=0;n<8;n++){const p=projPt(vtx([b[n&1?3:0],b[n&2?4:1],b[n&4?5:2]]));if(p)P.push(p);}if(!P.length)return r;const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1]));
    const k=[x0,x1,y0,y1].map(Math.round)+el.innerText;if(k!==key){key=k;const q=el.getBoundingClientRect(),w=q.width,h=q.height,O=R.concat([{left:x0,right:x1,top:y0,bottom:y1}]),cx=(x0+x1)/2-w/2,cy=(y0+y1)/2-h/2;let B=null;
      const go=(x,y)=>{const X=clamp(x,8,Math.max(8,innerWidth-w-8)),Y=clamp(y,8,Math.max(8,innerHeight-h-8));let v=Math.hypot(X-cx,Y-cy);for(const o of O)v+=Math.max(0,Math.min(X+w+4,o.right)-Math.max(X-4,o.left))*Math.max(0,Math.min(Y+h+4,o.bottom)-Math.max(Y-4,o.top))*(o.k||1);if(!B||v<B[0]-.5)B=[v,X,Y];};
      go(cx,y0-h-10);go(cx,y1+10);go(x0-w-10,cy);go(x1+10,cy);for(let x=8;x<innerWidth-w;x+=36)for(let y=8;y<innerHeight-h;y+=28)go(x,y);at=[B[1]+w/2,B[2]+h*1.3,B[1],B[2]];
      el.style.left=at[0]+'px';el.style.top=at[1]+'px';const n=el.getBoundingClientRect();at[0]+=at[2]-n.left;at[1]+=at[3]-n.top;}
    if(at){el.style.left=at[0]+'px';el.style.top=at[1]+'px';}return r;};}
});
