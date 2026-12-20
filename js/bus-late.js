'use strict';
/* ==== バスの部品の続き（vehicle-late.js・rv-truck.js のあとに読む） ====
   ・新しいブロック「車の外装」の色の決まった面を、塗り・模様・汚れから外す包み（vehicle-late.js が bkPart を包み直すので、もう一度外側から包む）
   ・車台だけ細くする選び方（「前後」→「ボンネット」の「車体を包む殻」。CFG.hsh の t＝'slim'）：タイヤを車体の内に入れる。殻は付かない
   ・操縦室のタブに「ゆったり2座席」を並べる */
bkFixWrap();
{const _h=hshBuild;hshBuild=function(out,Rc,h){return h&&h.t==='slim'?undefined:_h.apply(this,arguments);};}
const slimBtn=on=>`<button class="it" data-keep data-hs="slim"${on?' style="outline:2px solid var(--ac)"':''}><img src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 28"><path d="M4 4h32v8H4z" fill="#8b867c"/><path d="M13 12h14v6H13z" fill="#33373b"/><path d="M6 12h6v13H6zM28 12h6v13h-6z" fill="#1c1e20"/></svg>')}">車台だけ細く<small>殻なし・タイヤを内へ</small></button>`;
{const _c=EXTTABS['操縦室'];EXTTABS['操縦室']=function(){return _c.apply(this,arguments)+SEP('4マス2座席（大きさはこれだけ）')+itemBtn('bridge_bus2',ITEMS.bridge_bus2);};}
