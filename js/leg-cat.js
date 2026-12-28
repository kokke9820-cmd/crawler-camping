'use strict';
/* ==== 足回りの棚：履帯・二脚・多脚・大型タイヤ（作者の指示 2026-12-28「二脚を多脚とは違うカテゴリーにして中の二脚を移動。タブを整理。」。配置案1を作者が選択） ====
   ・「種類」の棚のいちばん上に4つを並べ、選んだ物の形だけを下に出す。タブの並び（種類／置く・動かす／大きさ・車高／装甲）は前のまま
   ・「脚を付ける所」（車体の下・車体の横）も棚の上に出す（作者の指示 2026-12-28）。前は「形と色」の小窓の中に隠れていた。同じボタンを2か所に置かない
   ・二脚か多脚かは、脚の形で決まる（LEG2）。脚の本数や保存の中身では決めない＝前に保存した車両もそのまま開ける
   ・元の絵ごとの見出しは、二脚・多脚のどちらでも出さない。新しい二脚の形を足したら、LEG2 に名前を足す
   leg-part-ui.js のあとに読む ==== */
const LEG2=new Set(['bip_k','bip_d','bip_l','bip_t','gd_guard','bt_pod','bt_patch','bt_cara']);
const leg2=t=>LEG2.has(t||legCfg().t),gearCat=()=>legMode()?leg2()?'leg2':'leg':tireMode()?'tire':'track';
{const row=(a,A,on)=>`<div class="lgrow" data-keep="1">${A.map(([v,n])=>`<button class="it${on===v?' on':''}" data-${a}="${v}">${n}</button>`).join('')}</div>`,
   LB=/<button class="it[^"]*" data-legt="([^"]+)"[^]*?<\/button>/g;
 const _k=EXTTABS['履帯'];EXTTABS['履帯']=function(){let h=_k.apply(this,arguments);
   const top=SEP('足回り')+row('gearc',[['track','履帯'],['leg2','二脚'],['leg','多脚'],['tire','大型<wbr>タイヤ']],gearCat());
   h=h.replace(SEP('足回り'),'').replace(/<button class="it[^"]*" data-gear="[^]*?<\/button>/g,'');
   if(legMode()){const two=leg2(),B=[...h.matchAll(LB)],s=h.indexOf(SEP('脚の形'));
     if(B.length&&s>=0){const z=B[B.length-1],e=z.index+z[0].length;
       h=h.slice(0,s)+SEP('脚を付ける所')+row('legatc',[['under','車体の<wbr>下'],['side','車体の<wbr>横']],legCfg().at)+SEP(two?'二脚の形':'多脚の形')+B.filter(m=>LEG2.has(m[1])===two).map(m=>m[0]).join('')+h.slice(e);}}
   return top+h.replace('履帯・脚・大型タイヤ','履帯・二脚・多脚・大型タイヤ');};
 const _p=EXTTABS['置き場所'];EXTTABS['置き場所']=function(){let h=_p.apply(this,arguments);if(legMode())h=h.replace(SEP('付け根'),'').replace(/<button class="it[^"]*" data-legat="[^]*?<\/button>/g,'');return h;};
 // 足回りの種類を替える。二脚と多脚の間では、脚の場所と本数が合わないので、標準の配置から始める（「戻す」で元に戻せる）
 const pick=c=>{const now=gearCat();if(c===now)return;if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const g=legCfg(),lg=c==='leg'||c==='leg2',N=Object.assign({on:legMode()},CFG.legs||{},g);N.on=lg;
   if(lg&&leg2(g.t)!==(c==='leg2')){N.t=c==='leg2'?'bip_k':'spider';N.n=c==='leg2'?2:6;N.P=null;for(const k of['mj','kb','sw','hb'])delete N[k];}
   CFG.legs=N;CFG.tires=Object.assign({},tireCfg(),{on:c==='tire'});SELG=null;changed(true);buildPalette();
   toast({leg2:'足回りを二脚にしました。2本の脚で歩きます',leg:'足回りを多脚にしました。走ると脚で歩きます',tire:'足回りを大型タイヤにしました。「置く・動かす」で1本ずつ置けます',track:'足回りを履帯にしました'}[c]);};
 // 脚を付ける所を替える。今と同じ所を押したときは何もしない（もう一度マスを移すと、脚が消えるため）
 const at=v=>{const g=legCfg();if(g.at===v)return;if(!editable()){toast('改造は都市の中でだけできます');return;}pushHist();const N=Object.assign({on:true},CFG.legs||{},g),a=g.P?g.P.length:0;if(g.P)N.P=legConvert(g.P,v);N.at=v;const less=g.P?a-N.P.length:0;
   if(g.P&&a&&!N.P.length)N.P=null;CFG.legs=N;SELG=null;changed(true);buildPalette();
   toast((v==='under'?'脚を車体の下に付けました（車体が高くなります）':'脚を車体の横に付けました（車体が低くなります）')+(g.P&&a&&!N.P?'。付けられるマスがないので、標準の配置に並べました':less>0?`。同じ場所に重なる${less}本は外れました（「戻す」で元に戻せます）`:''));};
 const _b=buildPalette;buildPalette=function(){const r=_b.apply(this,arguments);
   document.querySelectorAll('[data-gearc]').forEach(b=>b.onclick=e=>{e.stopPropagation();pick(b.dataset.gearc);});
   document.querySelectorAll('[data-legatc]').forEach(b=>b.onclick=e=>{e.stopPropagation();at(b.dataset.legatc);});return r;};
 document.head.insertAdjacentHTML('beforeend','<style>.lgrow{display:grid;grid-template-columns:1fr 1fr;gap:6px;min-width:0}.lgrow>.it{min-width:0;max-width:none;width:auto;min-height:48px;padding:4px 1px;border-radius:6px;font-size:14px;line-height:1.2;justify-content:center;word-break:keep-all}body:not(.land) .lgrow{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:1fr;flex:1 1 calc(100% - 60px);max-width:calc(100% - 52px)}</style>');}
