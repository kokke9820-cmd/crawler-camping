/* 複製（作者の指示 2026-12-26「選択や撤去が並ぶところに複製を追加」）：選んでいる部品を、色・大きさ・向きもそのまま写して、すぐ隣の付けられる所に置く。
   写した方を選んだ状態にするので、そのまま十字で動かせる。左右の相手が付いている物は、相手も一緒に写す。
   付けられる所がないときは、何も変えずに理由を出す。1台に1つだけの部品（正面・バンパー・二輪の部品など）は、写せないと伝える。
   build-pad.js のボタン（#bpDup）が dupSel を呼ぶ。新しい種類の部品を足すときは、KIND に1つ足す */
const DUP=(()=>{
  const C=o=>JSON.parse(JSON.stringify(o)),fresh=o=>{o=C(o);for(const k of['_0','o0'])delete o[k];return o;};
  // 近い順の、前後・左右のずらし方（車両の後ろの側を先に見る）
  const steps=(a,b)=>{const R=[];for(let i=-L;i<=L;i++)for(let j=-W;j<=W;j++)if(i||j)R.push([i,j]);const c=([i,j])=>Math.abs(i)*a+Math.abs(j)*b+(i&&j?3:0)+(i*FRONT>0?.1:0);return R.sort((p,q)=>c(p)-c(q));};
  const undoTo=(S,H,R)=>{restore(JSON.parse(S));history=H;redoStack=R;};
  const KIND={
    item(){const its=items.filter(o=>selSet.has(o.id)),src=its.concat(symMates(its)),lv=its[0].lv||0,S0=items.slice();
      const w=Math.max(...src.map(o=>fp(o)[0]));
      for(const [di,dj] of steps(1,1.2)){const made=[];let ok=true;
        for(let n=0;n<src.length&&ok;n++){const o=src[n],m=fresh(o),sj=n<its.length?dj:-dj;m.id=-1;m.i+=di;m.j+=sj;const [a,b]=fp(m);
          if(m.i<0||m.j<0||m.i+a>L||m.j+b>W||surf(m.lv||0,m.i,m.j)!==surf(o.lv||0,o.i,o.j)||!fitsWhy(m,m.i,m.j,m.r).ok){ok=false;break;}
          if(m.on!=null){const b=made.find(x=>x[2]===m.on);if(b)m.on=b[0].id;else{ok=false;break;}}
          const tr=m.tier;delete m.tier;m.id=nextId++;items.push(m);made.push([m,tr,o.id]);rebuildOcc();}
        if(ok){for(const [m,tr] of made)if(tr!=null&&tr!==1){if(tr>1&&!TESTMODE){const n=history[history.length-1];setTier(m,tr);if(history[history.length-1]!==n)history.pop();}else m.tier=tr;}
          return()=>{selSet=new Set(made.slice(0,its.length).map(x=>x[0].id));};}
        items=S0.slice();rebuildOcc();}
      return'同じ階に、同じ大きさの空いている場所がありません';},
    bs(){const S=snapshot(),H=history.slice(),R=redoStack.slice();let A,B,box,dn;
      // 付いている面から離した形にしてから写し、元の部品は元のままに戻す
      try{const r=symHush(()=>freeMove(0,0));const q=selwS()?SELW.q:selsS()?SELS.q:null;if(!r.r||q==null)return r.m||'この部品は写せません';const m=bsMate(q);A=fresh(CFG.bs[q]);if(m!=null)B=fresh(CFG.bs[m]);box=fpBox(VS_BK.filter(p=>p.bsq===q));}
      finally{undoTo(S,H,R);buildVehicle();}
      if((CFG.bs||[]).length+(B?2:1)>400)return'表面の部品は400までです';
      const N=norm(A.N),sz=n=>Math.max(.25,Math.ceil(((box?box[n+3]-box[n]:.5)+.05)*20)/20),out=Math.sign(A.P[2])||1,D=Math.abs(N[0])>.7?[[2,out],[2,-out],[1,1],[1,-1]]:Math.abs(N[2])>.7?[[0,-FRONT],[0,FRONT],[1,1],[1,-1]]:[[0,-FRONT],[0,FRONT],[2,out],[2,-out]];
      const at=(d,n)=>{const P=A.P.slice();P[d[0]]=r3(P[d[0]]+d[1]*sz(d[0])*n);return P;},near=P=>[wlMirrorHit,bsMirrorHit,afMirrorHit].some(f=>{try{return!!f({P:[P[0],P[1],-P[2]],n:[N[0],N[1],-N[2]]});}catch(e){return false;}});
      const cross=(P,d)=>B&&d[0]===2&&Math.abs(P[2])<sz(2)/2,used=P=>BSW.some(w=>Math.hypot(...v3.sub(w.P,P))<.12);let P=null;
      for(const n of[1,2,3,4,6,8]){for(const d of D){const p=at(d,n);if(!cross(p,d)&&!used(p)&&near(p)){P=p;break;}}if(P)break;}
      const air=!P;if(!P)P=at(D[0],1);
      A.P=P;if(!Array.isArray(CFG.bs))CFG.bs=[];CFG.bs.push(A);const q=CFG.bs.length-1;if(B){B.P=[P[0],P[1],r3(-P[2])];CFG.bs.push(B);}const w=isWpnS(A);
      return Object.assign(()=>{if(w)SELW={q};else SELS={q};},{say:air?'隣に付く面がないので、宙に置きました。動かして、面に付けてください':''});},
    gear(){const kd=SELG.kind;
      if(kd==='track'){tracksToCustom();const T=CFG.tracks[SELG.k];if(!T)return'この履帯は写せません';const m=trkMate(T),len=Math.abs(T.x1-T.x0),w=T.z1-T.z0,c=(T.z0+T.z1)/2,xs=[0],U=CFG.tracks;
        for(const [dx,dz] of[[0,-Math.sign(c)*(w+.1)],[0,(Math.sign(c)||1)*(w+.1)],[-FRONT*(len+.2),0],[FRONT*(len+.2),0]]){const mk=(t,s)=>{const o=fresh(t);o.x0+=dx;o.x1+=dx;o.z0+=dz*s;o.z1+=dz*s;if(Array.isArray(o.cuts))o.cuts=o.cuts.map(x=>x+dx);return o;},N=[mk(T,1)];if(m)N.push(mk(m,-1));
          const z=(N[0].z0+N[0].z1)/2,x=(N[0].x0+N[0].x1)/2;if(Math.abs(z)>W/2+w/2+.6||Math.abs(x)>L/2||N.some(a=>U.some(b=>trkHit(a,b)))||N[1]&&trkHit(N[0],N[1]))continue;
          CFG.tracks=U.concat(N);const k=U.length;return()=>{SELG={kind:'track',k};};}
        return'隣に、履帯を置ける場所がありません。先に、履帯を短くするか細くしてください';}
      const S=kd==='arm'?armSelP():selgP();if(!S)return'この部品は写せません';const p=S.P[S.k],nm={tire:'タイヤ',leg:'脚',arm:'腕'}[kd],max=kd==='tire'?24:16,m=S.P.findIndex((q,n)=>n!==S.k&&q.i===p.i&&q.j===W-1-p.j);
      if(S.P.length+(m>=0?2:1)>max)return`${nm}は${max}本までです`;
      const ok=(i,j)=>kd==='tire'?hullAt(i,j)||hullCol(i).length>0&&i>=0&&i<L:kd==='leg'?(legCfg().at==='under'?hullAt(i,j):!!legSideCell(i,j)):!!armDir(i,j),dir=kd==='arm'?String(armDir(p.i,p.j)):'';
      const gap=kd==='tire'?Math.ceil(p.d||1):2;
      for(const g of gap>1?[gap,1]:[1])for(const [di,dj] of steps(1,2)){const i=p.i+di,j=p.j+dj,j2=W-1-j;if(!ok(i,j)||m>=0&&(j2===j||!ok(i,j2)))continue;if(kd==='arm'&&String(armDir(i,j))!==dir)continue;
        const hit=(a,b)=>S.P.some(q=>q.j===b&&Math.abs(q.i-a)<g||q.i===a&&q.j===b);if(hit(i,j)||m>=0&&hit(i,j2))continue;
        const add=(q,b)=>{const o=fresh(q);o.i=i;o.j=b;S.P.push(o);};add(p,j);if(m>=0)add(S.P[m],j2);selgSave(kd,S.P);return()=>{SELG={kind:kd,i,j};};}
      return`${nm}を置ける場所が、もうありません`;},
    fx(){const K=SELE.K,c=K[0];if(c==='y')return cwDup(K);
      if(c==='e'){const e=fpHold(K);if(!e)return'この部品は写せません';for(const [di,dj] of steps(1,1)){const n=fresh(e);n.i+=di;n.j+=dj;if(engWhy(n))continue;CFG.engines.push(n);const k='e'+(CFG.engines.length-1);return()=>{SELE={K:k};};}return'車台の下に、もう1基置ける場所がありません';}
      if(c==='h'){const r=fpHold(K);if(!r)return'この部品は写せません';const U=horoList(),M=fpMate(K),r2=M&&fpHold(M);if(U.length+(r2?2:1)>40)return'幌は40までです';const a=Math.abs(r.i1-r.i0)+1,b=Math.abs(r.j1-r.j0)+1,B=o=>[Math.min(o.i0,o.i1),Math.max(o.i0,o.i1),Math.min(o.j0,o.j1),Math.max(o.j0,o.j1)];
        for(const [di,dj] of[[-FRONT*a,0],[FRONT*a,0],[0,b],[0,-b]]){const mk=(o,s)=>{const n=fresh(o);n.i0+=di;n.i1+=di;n.j0+=dj*s;n.j1+=dj*s;return n;},N=[mk(r,1)];if(r2)N.push(mk(r2,-1));
          if(N.some(n=>{const q=B(n);return q[0]<0||q[1]>=L||q[2]<0||q[3]>=W||U.concat(N).some(o=>{if(o===n||(o.k|0)!==(n.k|0))return false;const t=B(o);return q[0]<=t[1]&&q[1]>=t[0]&&q[2]<=t[3]&&q[3]>=t[2];});}))continue;
          CFG.horo=U.concat(N);const k='h'+U.length;return()=>{SELE={K:k};};}
        return'隣に、同じ大きさの幌を張れる場所がありません';}
      return/^[rcfaw]$/.test(c)?`「${fpName(K)}」は、棚から選んで、付けたい所を押すと増やせます`:`「${fpName(K).replace(/（[右左]）$/,'')}」は、1台に1つだけの部品です。複製はできません`;},
    edge(){const k=SELD.k,E=EDG[k],v=E.get(SELD.key),[i,j,d]=parseKey(SELD.key),w=seldW(v),S0=Object.assign({},SELD),mk=symOn()?seldMate(k,SELD.key):null,old=[],ref=new Set();
      for(const q of[SELD.key,mk])if(q){const [a,b,c]=parseKey(q);for(const t of doorMembers(a,b,c,w)){const s=t.join(','),o=E.get(s);if(o){old.push([s,o]);ref.add(o);}}}
      let why='';for(let n=w;n<Math.max(L,W);n++)for(const s of[-1,1]){const u=n*s*(d===1?FRONT:1);SELD=Object.assign({},S0);const r=seldShift(d===1?u:0,d===1?0:u,0,!!mk);if(r){why=why||r;continue;}
        // seldShift は「動かす」ので、動いた先の物を写しに替え、元の場所へ元の物を戻す。左右の相手の元の場所に重なるときは、やめて次を探す
        const T=Object.assign({},SELD),mv=[...E].filter(([,o])=>ref.has(o)),bad=mv.some(([q])=>old.some(o=>o[0]===q));for(const [q,o] of mv)if(bad)E.delete(q);else E.set(q,C(o));for(const [q,o] of old)E.set(q,o);
        if(!bad)return()=>{SELD=T;};}
      SELD=S0;return'同じ壁に、付けられる場所がありません'+(why?'（'+why+'）':'');}
  };
  function sel(){if(MSEL.on()){toast('複製は、部品を1つずつ選んで使います');return false;}const k=cenKind();if(!k){toast('複製したい部品を、先に押して選んでください');return false;}
    if(!editable()){toast('改造は都市の中でだけできます');return false;}
    const nm=(rmInfo()||{}).n||'部品';
    if(k==='bk'){const b=document.querySelector('#adjSel [data-sx="bdup"]');if(b){b.click();return true;}}
    const S=snapshot(),H=history.slice(),R=redoStack.slice();let r;try{r=KIND[k]?KIND[k]():'この部品は複製できません';}catch(e){console.error(e);r='この部品は複製できませんでした';}
    if(typeof r!=='function'){const keep=[SELE,SELG,SELD,SELW,SELS,new Set(selSet)];if(snapshot()!==S){undoTo(S,H,R);[SELE,SELG,SELD,SELW,SELS]=keep;selSet=keep[5];changed(true);}showSel();toast(r);return false;}
    history=H;history.push(S);if(history.length>60)history.shift();redoStack=[];rebuildOcc();changed(true);rmClear();SELD=null;r();showSel();buildPalette();toast(`「${nm}」を複製しました。${r.say||'十字で動かせます'}`);return true;}
  return{sel,KIND};
})();
