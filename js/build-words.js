'use strict';
/* ==== 組み立て画面の言葉をそろえる（作者の指示 2026-12-26「移動や大きさに関わる言葉の表現を統一しておきたい」） ====
   部品のファイルはそれぞれの言い方で書いてあるので、画面に出す直前に、ここ1か所でそろえる（build-pad.js が呼ぶ）。
   ・動かす＝前・後ろ・左・右・上・下 ／ 回転＝横回転（左回り・右回り）と縦回転（前・後ろ・左・右）。向きは、部品のある所から見た車両の前後左右（作者の指示 2026-12-26）
   ・全体の大きさ＝大きく・小さく。幅＝広く・狭く、高さ＝高く・低く、長さ（前後）＝長く・短く、厚み＝厚く・薄く
   ・「浮かせる・沈める」「離す・近づける」は使わない（動かすで同じことができる。作者の指示 2026-12-26） ／ 初めの形に＝最初に戻す（「戻す」は1つ前に戻るときだけ） ／ 取り外す＝撤去 ／ まん中＝中央
   新しい部品の設定は、初めからこの言葉で書く。決まりは 決まり/画面と操作と車庫.md */
const BWORD=(()=>{
  // 見出し・名前・お知らせ（文の中でもよい言い換え）
  const T=[[/真ん中/g,'中央'],[/元の(場所|大きさ|向き)/g,'最初の$1'],[/倍率/g,'大きさ'],[/水平に回す|左右に回す/g,'横回転する'],[/垂直に回す|(前後|左右)に(倒す|傾ける)/g,'縦回転する'],[/大きさ（大きさ）/g,'大きさ'],[/左右いっしょ/g,'左右対称'],[/変形を全部戻す/g,'変形を最初に戻す']];
  // 部品を取り外す言い方は「撤去」。「付け外し」「選択を外す」など、部品を取り除くのではない物はそのまま
  const OFF=s=>/外[しすせ]/.test(s)?(s.trim()==='外す'?s.replace('外す','撤去'):s.replace(/(付け|取り|選択を|対称を|手から)?外(して|した|しま|せる|せま|せな|す)/g,(m,a,b)=>a&&a!=='取り'?m:'撤去'+({して:'して',した:'した',しま:'しま',せる:'できる',せま:'できま',せな:'できな',す:'する'})[b])):s;
  const text=s=>OFF(T.reduce((a,[x,y])=>a.replace(x,y),s));
  const HD=[[/^横回転する/,'横回転'],[/^縦回転する/,'縦回転'],[/^先端のねじり$/,'先端の縦回転（左・右へ）'],[/^肘の折り返し.*$/,'肘の横回転'],[/^砲身の角度$/,'砲身の縦回転'],[/^(.+)の(角度|向き)（上下）$/,'$1の縦回転'],[/^(.+)の(角度|向き)（左右）$/,'$1の横回転'],[/^(肩|肘|手首)（上下）$/,'$1の縦回転'],[/^向き・傾き$/,'脚の回転'],[/（縦・横・出っぱりを別々に）/,'（幅・高さ・長さを別々に）'],[/^大きさ（.*$/,'大きさ']];
  // 値の名前：この名前で、下のボタンの言葉が決まる
  const LB=[[/^横の幅$|^横$/,'幅'],[/^(奥行き|出っぱり|張り出し|縦)$/,'長さ'],[/^先の横幅$/,'先の幅'],[/^先の縦幅$/,'先の長さ'],[/^角度$/,'今の角度'],[/^ねじる$/,'ねじり']];
  const PAIR=[[/幅$/,'狭く','広く'],[/高さ$/,'低く','高く'],[/長さ$/,'短く','長く'],[/厚み$/,'薄く','厚く'],[/^(直径|丸み)$/,'小さく','大きく']];
  const WM='せまく|狭く|低く|短く|薄く|浅く|細く|小さく',WP='広く|高く|長く|厚く|深く|太く|大きく';
  const RM=new RegExp(`^[－−◁\\s]*(${WM})?[▷\\s]*$`),RP=new RegExp(`^[＋+◁\\s]*(${WP})?[▷\\s]*$`);
  const BT=[[/^([↺⟲]?\s*)(最初に|元に|最初の見た目|元の場所へ|最初の場所へ)$/,'$1最初に戻す'],[/^([↺⟲]?\s*)(.+)を(最初に|元に)$/,'$1$2を最初に戻す'],[/^([^\p{L}]*)(前|後ろ|左|右|上|下|外|内)へ$/u,'$1$2'],[/^([^\p{L}]*)上げる$/u,'$1上'],[/^([^\p{L}]*)下げる$/u,'$1下'],[/せまく/,'狭く']];
  const node=e=>{for(const n of e.childNodes)if(n.nodeType===3&&n.data.trim())return n;return null;},set=(n,t)=>{if(n&&t!==n.data)n.data=t;};
  // 小窓の中身（見出し .ahd、値 .sv、ボタンの順に並ぶ物）をそろえる
  function rows(b){let hd='',lb='';for(const e of b.querySelectorAll('.ahd,.sv,button')){const n=node(e);
      if(e.classList.contains('ahd')){if(n)set(n,HD.reduce((a,[x,y])=>a.replace(x,y),text(n.data)));hd=e.textContent;lb='';continue;}
      if(e.classList.contains('sv')){lb='';if(n){const t=n.data.trim();const r=LB.find(q=>q[0].test(t));if(r)set(n,r[1]);else if(hd==='脚の回転')set(n,t==='向き'?'横回転':t==='傾き'?'縦回転':t);lb=n.data.trim();}continue;}
      if(!n)continue;let t=n.data.trim();{const m=e.querySelector('small'),q=m&&m.firstChild;if(q&&q.data==='最初に')set(q,'最初に戻す');}
      // 絵（－・↶ など）が別の行にあるボタンは、絵を足した形で見分けて、言葉だけを替える
      const d=e.firstElementChild,g0=d&&d.tagName==='DIV'&&!d.firstElementChild?d.textContent.trim():'',sy=/^[－−＋+↶↷⤺⤻⟲⟳⤵⤴]$/.test(g0)&&!t.startsWith(g0)?g0:'',put=v=>set(n,sy?v.replace(/^[^\p{L}]+/u,''):v);t=sy+t;const p=PAIR.find(q=>q[0].test(lb));
      if(p&&t&&(RM.test(t)||RP.test(t))){const m=/^[－−◁]/.test(t)&&!/▷/.test(t)&&!new RegExp(WP).test(t)||new RegExp(WM).test(t);const g=lb.startsWith('先の')?new RegExp(WM).test(t):m;put(g?'－ '+p[1]:'＋ '+p[2]);continue;}
      if(/^付け根の高さ/.test(hd)&&/(上げる|下げる)$/.test(t)){put(t.replace('上げる','高く').replace('下げる','低く'));continue;}
      const turn=/回転/.test(hd);
      if(/^[↶⤺⟲]\s*(左へ|少し|大きく|とても)?$/.test(t)&&(turn||lb==='ねじり')){put('↶ 左回り');continue;}if(/^[↷⤻⟳]\s*(右へ|少し|大きく|とても)?$/.test(t)&&(turn||lb==='ねじり')){put('↷ 右回り');continue;}
      if(/^⤵\s*(少し|大きく|とても)$/.test(t)){put('⤵ 下');continue;}if(/^⤴\s*(少し|大きく|とても)$/.test(t)){put('⤴ 上');continue;}
      const r=BT.reduce((a,[x,y])=>a.replace(x,y),text(t));if(r!==t)put(r);}}
  return{text,rows};})();
