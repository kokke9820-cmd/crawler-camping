'use strict';
/* ==== 部品を、使い道の合う分類へ並べ替える（作者の了承 2026-12-26「進めてください」。点検の一覧の「おすすめの場所」） ====
   前は、灯りが6か所・鏡やアンテナが4か所・配管が5か所に散らばり、「武装→装備」に風呂や荷箱、「装甲」に工具や幌が入っていた。
   SHX（外側）・SHI（車内）が、分類 → [[見出し, [部品の道具の名前]]] の表。ここに書いた部品は、元の分類の棚から消え、書いた分類に出る。
   棚の並びと「どの分類を開いていると選べるか」（catItemT・catWarmT・catAttT・catBsT・catFxT）は、どちらもこの表を見るので、食い違わない。
   新しい部品を足すとき：元の作り方の分類でよければ何もしない。別の分類に出すなら、この表に1行足す。
   貼る部品（v_・bg_）の分類は js/block-cat.js の BKH。保存の中身と部品の名前は変えていない */
const SHA=(p,s)=>s.split(' ').map(k=>p+k);
const SHX={
  '灯り':[['壁や面に付ける灯り',SHA('tAtt_','flood flood2 search ledbar beacon worklt marker rhead rsearch rfog rquad')],
    ['守った前照灯・尾灯',SHA('tAtt_sp_','cl_cage cl_pair cl_slot ib_lamps ib_eyes tl_stack tl_round tl_guard uh_lamp')],['灯りの台',['wArm_p_lights','wArm_p_beacon','aArm_sensor']],
    ['甲板や屋上に置く灯り',['searchlight','ir_lamp6','ir_pole']],['車体に付く小さな灯り',['acc:lights','acc:marker']]],
  '鏡・アンテナ・見張り':[['鏡',['tAtt_mirror',...SHA('tAtt_sp_','mr_tall mr_round mr_twin')]],['アンテナ',['tAtt_antenna','wArm_p_antenna',...SHA('tAtt_sp_','an_whip an_hoop an_fork'),'acc:ant']],
    ['カメラと見張り',['tAtt_camera','tAtt_horn',...SHA('tAtt_sp_','cb_one cb_two cb_bar pr_tube pr_stack pr_twin dt_disc dt_twin')]],
    ['甲板や屋上に置く物',SHA('','mast radar shipmast d_dish dv_lens ir_scope ir_peri ir_lens ir_cam ir_tele')]],
  '配管・排気':[['配管',[...SHA('tAtt_pp_','pipe bundle hose lag duct cable'),'wArm_p_pipes','wArm_p_cables',...SHA('tAtt_sp_','mc_pipe mc_rib bh_loop'),'acc:pipes']],
    ['排気・吸気・通気',['wArm_p_exhaust','wArm_p_intake','wArm_p_louver',...SHA('tAtt_sp_','gv_slant gv_grid gv_slot'),'exhaust']]],
  'くくる荷物':[['壁や面にくくる物',['tAtt_tools','tAtt_spare','tAtt_net','tAtt_jerry','tAtt_box','tAtt_rope',...SHA('wArm_x_','track tools net cable'),'tAtt_sp_cn_rail','aArm_toolrack','acc:boxes']]],
  'ケースの棚':[['張り出した荷台とケース',['aArm_overhang','aArm_cases']],['甲板や屋上に置く荷物',SHA('','ir_roll ir_case ir_can ir_trio dv_tubes')]],
  '昇降部':[['手すり・足掛け・取っ手',['tAtt_handle','tAtt_step',...SHA('tAtt_sp_','hr_grip hr_eye hr_fold ib_truss')]],['甲板や屋上に置く物',['ladder','roofhatch','floorhatch']]],
  '屋外の設備':[['くつろぐ・風呂',['bench','tub_out','drumbath']],['機械',SHA('','dv_pump dv_drums dv_pod dv_box dv_tower dv_claw ir_cube d_dronepad d_jammer')],['塔',['bridgetower']]],
  '武装':[['車体の横や面に付ける武器',['aArm_sponson','tAtt_smoke','tAtt_sp_gr_ten']]]};
const SHI={
  '壁・扉':[['床に置く仕切り',['wall']]],
  '居間・仕事':[['本棚',['bookshelf','book_low','book_tall','book_wide','book_wall']]],
  '照明':[['卓上・つり下げ',['lamp','paperlamp']]],
  '座席':[['椅子・ソファ',SHA('','chair stool sofa armchair recliner beanbag hamchair tkben')],['車の座席',SHA('','bsseat1 bsseat2 bsseat2w bsrear bspole')]],
  '収納':[['棚',SHA('','shelf rack1 rack2 rack3 partsshelf tkent')],['天井ぎわの棚',['tkcab','bsrack']],['箱',['cargo']]],
  '水と食料':[['水',SHA('','watertank tank tanks purifier watercooler')],['冷やして保存',['freezer','tkfri']],['育てる',SHA('','rack hydro1 hydro2 hydro3 garden_s garden_l coop')]],
  '仕事場':[['作業台と道具',SHA('','workbench toolchest ckf_tool welder compressor')],['通信と地図',SHA('','commdesk radio ckf_map ckf_chart')]],
  '設備':[['火を消す物',['fireext','ckf_ext','w_ext','wf_fire']]]};
const SHTAB={ext:{},int:{}};
for(const [m,T] of [['ext',SHX],['int',SHI]])for(const [t,S] of Object.entries(T))for(const [h,A] of S)for(let i=A.length-1;i>=0;i--){const k=A[i];if(!(k.startsWith('acc:')||ITEMS[k]||EDGET[k]||/^tAtt_sp_/.test(k)&&SPN[k.slice(8)])){console.warn('分類の表にない部品：'+k);A.splice(i,1);continue;}SHTAB[m][k]=t;}
// 大きさや曲がり方の印が後ろに付いた名前（tAtt_rfog_m など）も、元の部品と同じ分類にする
const shExt=k=>{for(let s=String(k||'');s;){if(SHTAB.ext[s])return SHTAB.ext[s];const i=s.lastIndexOf('_');if(i<3)return null;s=s.slice(0,i);}return null;};

/* ---- 分類の並び ---- */
{const E=PGROUPS.ext,g=n=>E.find(x=>x[0].endsWith(n)),no=(G,...A)=>{G[1]=G[1].filter(t=>!A.includes(t));};
  no(g('足回り'),'エンジン','腕');E.splice(E.indexOf(g('足回り'))+1,0,['⚙ エンジン',['エンジン']]);no(g('前後'),'簡単な形');
  g('取り付け')[1]=['灯り','鏡・アンテナ・見張り','配管・排気','壁のパーツ','壁のハッチ','昇降部','付属品','柵','屋外の設備'];
  g('積荷・作業')[1]=['積荷','くくる荷物','ケースの棚','クレーン','採掘','腕'];g('武装')[1]=['武装'];
  const I=PGROUPS.int,h=n=>I.find(x=>x[0].endsWith(n));h('暮らし')[1]=['寝室','台所・食事','水まわり','居間・仕事','座席','内装','照明','壁掛け'];
  h('設備')[1]=['操縦室','仕事場','収納','水と食料','設備','施設','持ち場'];
  for(const [m,T] of [['ext',SHX],['int',SHI]])for(const t in T)if(!TABS[m].includes(t))TABS[m].push(t);
  for(const t of['装備','小物','簡単な形'])TABS.ext.splice(TABS.ext.indexOf(t),1);
  Object.assign(TABL,{'壁の装甲':'装甲','鏡・アンテナ・見張り':'鏡・アンテナ','ケースの棚':'棚・荷台','居間・仕事':'居間','壁のパーツ':'機械のパーツ','設備':'電気・そのほか'});
  ATTAB.push('灯り','鏡・アンテナ・見張り','配管・排気','くくる荷物');
  ATHELPT['ケースの棚']='<br><b>屋根の荷台・収納箱・布の荷物</b><br>押すのではなく、屋根や甲板を指で囲んで付けます。';ATHELPT['付属品']='<br><b>ロールバー</b><br>押すのではなく、屋根や甲板を指で囲んで付けます。';}

/* ---- どの分類を開いていると選べるか ---- */
{const _i=catItemT;catItemT=function(o){const e=SHTAB.ext[o.t],n=SHTAB.int[o.t];if(!e&&!n)return _i.apply(this,arguments);const T=Object.assign({},_i.apply(this,arguments));if(e)T.ext=[e];if(n)T.int=[n];return T;};
  const _w=catWarmT;catWarmT=id=>{const t=shExt('wArm_'+id)||shExt('wArm_'+((WARM[id]||{}).base||id));return t?{ext:[t]}:_w(id);};
  const _a=catAttT;catAttT=st=>{const t=shExt('tAtt_'+st);return t?{ext:[t]}:_a(st);};
  const _b=catBsT;catBsT=function(s){const w=isWpnS(s)&&String(s.e).slice(WPN_PRE.length),t=w?SHTAB.ext[w]:shExt(s.e);return t?{ext:[t]}:_b.apply(this,arguments);};
  const _c=catWallT;catWallT=c=>{const t=c.kind==='arm'?shExt('aArm_'+c.v.st):null;return t?{ext:[t]}:_c(c);};
  const FX={L:'灯り',M:'灯り',A:'鏡・アンテナ・見張り',P:'配管・排気',X:'くくる荷物'},_f=catFxT;
  catFxT=function(K){const c=K[0];if(FX[c])return{ext:[FX[c]]};if(c==='h'){const s=String((fpHold(K)||{}).s||'');return isRk({s})||/^(sb|lg)_/.test(s)?{ext:['ケースの棚']}:/_/.test(s)?{ext:['付属品']}:{ext:['屋根'],int:['装甲床']};}return _f.apply(this,arguments);};}

/* ---- 棚に並べるボタン ---- */
{const E=EXTTABS,O=Object.assign({},E),BT=/<button class="it[^>]*?data-(tool|acc)="([^"]*)"[^]*?<\/button>/g;
  const drop=(h,m)=>h.replace(BT,(b,a,k)=>SHTAB[m][a==='acc'?'acc:'+k:k]?'':b),acc=()=>{const A={};O['小物']().replace(BT,(b,a,k)=>{if(a==='acc')A[k]=b;return b;});return A;};
  const spzRow=g=>SEP(SPG[g].n+'の大きさ')+Object.entries(SPZN).map(([z,n])=>`<button class="it${SPSEL[g]===z?' on':''}" data-spz="${g}:${z}">${n}<small>${spSz(g,z)}</small></button>`).join('')+`<button class="it" data-spz="${g}:m"><div style="font-size:15px;line-height:18px;margin-bottom:2px">↺</div>最初に<small>中</small></button>`;
  const btn=(k,A)=>k.startsWith('acc:')?A[k.slice(4)]||'':ITEMS[k]?itemBtn(k,ITEMS[k]):/^tAtt_sp_/.test(k)?`<button class="it" data-tool="${k}"><img src="${spThumb(k.slice(8))}">${SPN[k.slice(8)]}<small>面に付ける</small></button>`:edgeBtn(k).replace(/<small>[^<]*<\/small>(?=<\/button>)/,'<small>面に付ける</small>');
  // 表の部品を見出しごとに並べる。大きさの設定は、その部品の群れの物だけ
  const rows=(m,t)=>{const S=(m==='ext'?SHX:SHI)[t]||[],A=S.some(s=>s[1].some(k=>k.startsWith('acc:')))?acc():null,G=new Set();let h='';for(const [n,K] of S){const b=K.map(k=>btn(k,A)).join('');if(b)h+=(n?SEP(n):'')+b;for(const k of K)if(/^tAtt_sp_/.test(k))G.add(SPOF[k.slice(8)]);}
    return h+[...G].filter(g=>t!=='武装'||(spParse((EDGET[tool]||{}).st)||{}).g===g).map(spzRow).join('');};
  const seg=(h,re)=>sepSplit(h).filter(([n],q)=>q>0&&re.test(n)).map(x=>x[1]).join(''),tail=(h,a)=>{const i=h.lastIndexOf('<div style="padding:4px 10px');return i>0?h.slice(0,i)+a+h.slice(i):h+a;};
  const band=()=>boxBtn()+`<button class="it" id="bWsBand"><div style="font-size:15px;line-height:18px;margin-bottom:2px;font-weight:700">☰</div>${WSBANDN[wsBand]}<small>付ける段（切替）</small></button>`;
  const HOLD=/^(屋根の荷台|屋根の収納箱|布の荷物)/;
  // 元の分類：移した部品と、その設定を出さない
  for(const t of['壁のパーツ','昇降部'])E[t]=function(){return tail(drop(O[t].apply(this,arguments),'ext'),rows('ext',t));};
  E['壁の装甲']=function(){const h=drop(O['壁の装甲'].apply(this,arguments),'ext').replace(/<button class="it[^>]*?data-tool="tAtt(?:Color|Erase)"[^]*?<\/button>/g,'');return sepSplit(h).filter(([n])=>!/^(灯り|装置|積み物|配管|灯りの色|丸いライトの大きさ|配管の形|守った前照灯|レンズの箱カメラ|十連の擲弾箱)/.test(n)).map(x=>x[1]).join('');};
  E['付属品']=function(){return sepSplit(drop(O['付属品'].apply(this,arguments),'ext')).filter(([n])=>!HOLD.test(n)).map(x=>x[1]).join('');};
  E['ケースの棚']=function(){return tail(drop(O['ケースの棚'].apply(this,arguments),'ext'),rows('ext','ケースの棚')+seg(O['付属品'](),HOLD));};
  // 新しい分類
  E['灯り']=function(){return band()+rows('ext','灯り')+edgeBtn('tAttColor')+edgeBtn('tAttErase')+lcRow()+rlRow()+O['灯り'].apply(this,arguments);};
  E['鏡・アンテナ・見張り']=function(){return band()+rows('ext','鏡・アンテナ・見張り')+O['鏡・アンテナ・見張り'].apply(this,arguments);};
  E['配管・排気']=function(){return band()+rows('ext','配管・排気')+ppAdj()+O['配管・排気'].apply(this,arguments);};
  E['くくる荷物']=function(){return band()+rows('ext','くくる荷物')+O['くくる荷物'].apply(this,arguments);};
  for(const t of['屋外の設備'])E[t]=()=>rows(editMode==='int'?'int':'ext',t)+(editMode==='ext'?'<div style="padding:4px 10px;color:var(--dim);font-size:12px;max-width:220px">左の「階」で置く階を選び、甲板やバルコニーをタップします</div>':'');
  E['武装']=function(){const h=O['武装'].apply(this,arguments),i=h.indexOf(SEP('大きさ')),a=rows('ext','武装')+(tool==='aArm_sponson'?SEP('側面の砲の大きさ')+[1,2,3].map(z=>`<button class="it${SPSZ===z?' on':''}" data-spsz="${z}">${WSZN[z]}<small>${['ふつう','大きく張り出す','もっと大きい'][z-1]}</small></button>`).join(''):'');return i<0?h+a:h.slice(0,i)+a+h.slice(i);};
  E['バンパー']=function(){const h=O['バンパー'].apply(this,arguments);return h+O['簡単な形'].apply(this,arguments);};
  const af=()=>seg(AFTAB(),/^幌/);E['屋根']=function(){const h=O['屋根'].apply(this,arguments);return h+af();};
  shAf=h=>editMode==='int'?h:sepSplit(h).filter(([n])=>!/^幌/.test(n)).map(x=>x[1]).join('');
  // 車内：家具は、表にある物はその分類、ほかは今までの分類
  shInt=t=>rows('int',t);
  for(const t of['座席','収納','水と食料','仕事場'])E[t]=()=>rows('int',t);
  for(const t of['寝室','台所・食事','水まわり','居間・仕事','内装','設備'])E[t]=()=>Object.entries(ITEMS).filter(([k,d])=>d.cat===t&&!SHTAB.int[k]).map(([k,d])=>itemBtn(k,d)).join('')+rows('int',t);
  for(const t of['照明','壁掛け'])E[t]=function(){return drop(O[t].apply(this,arguments),'int')+rows('int',t);};}

/* ---- 同じ名前の見出しを1つにまとめる ---- 貼る部品（data-bks）や小物を、前からある見出しの中へ入れる（作者の了承 2026-12-26「直してください。」。前は「貼る〇〇」「〇〇に付く小物」の見出しを別に作っていた）。
   見出しのない分類（窓）は、はじめの並びへ入れる。バギーのときは、合う物が先に見えるよう前に出す */
function shMerge(h){const S=sepSplit(h).map(x=>x.slice()),at=new Map(),B='</button>';let P=null;
  const own=x=>!/data-bks=/.test(x[1]),add=(x,b)=>{const i=bgOn()?x[1].indexOf('<button'):x[1].lastIndexOf(B);x[1]=i<0?x[1]+b:bgOn()?x[1].slice(0,i)+b+x[1].slice(i):x[1].slice(0,i+B.length)+b+x[1].slice(i+B.length);};
  S.forEach((x,q)=>{if(x[0]&&(!at.has(x[0])||!own(at.get(x[0]))&&own(x)))at.set(x[0],x);if(!q&&!x[0]&&x[1].includes('<button'))P=x;});if(P&&!at.has('窓'))at.set('窓',P);else if(P&&at.has('窓')&&!own(at.get('窓')))at.set('窓',P);
  return S.filter(x=>{const t=x[0]&&at.get(x[0]);if(!t||t===x)return true;add(t,(x[1].match(/<button[^]*?<\/button>/g)||[]).join(''));return false;}).map(x=>x[1]).join('');}
for(const t of['正面操縦席','ボンネット','バンパー','後部','窓','灯り','鏡・アンテナ・見張り','武装']){const _e=EXTTABS[t];EXTTABS[t]=function(){const h=shMerge(_e.apply(this,arguments));return t==='窓'?h.replace(SEP('窓'),''):h;};}

/* ---- 塗装の分け方も合わせる ---- 屋外の設備は「屋外の設備・階段」。灯り・鏡・配管は「取り付け」 */
{Object.assign(PCBK,{'灯り':'at','鏡・アンテナ・見張り':'at','配管・排気':'at','くくる荷物':'cargo'});
  const n=(k,a,b)=>{for(const T of[PCAT,PTGT])if(T[k])T[k]=[a,b];};n('ap','装甲','壁やブロックに付けた装甲');n('at','取り付け','灯り・鏡・配管・ハッチ・棚・付属品');n('out','屋外の設備・階段','屋上の物・二輪の席・昇降機');}
buildPalette();
