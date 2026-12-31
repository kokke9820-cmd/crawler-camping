'use strict';
/* ==== 案内：拠点作り・街の店・移動販売（作者の依頼 2026-12-27「店の開業、拠点制作のチュートリアルを作ってください」。配置案1「その場で、次に押す物を指す」を選択） ====
   ・自分の旅を進めながら、次に押す所を1つだけ囲み、短い文を添える。やり終えると次へ移る。お金と建材は渡さない＝足りなければ何が要るかを伝え、そろったら続きから
   ・進み具合は、ゲームの今の様子（建っている物・倉庫の荷・店番など）から毎回読む。だから、途中で閉じても、順番を飛ばしても、食い違わない
   ・始まり：初めて旗の印・街の「物件」・工房の「店の設備」を開いたとき。「あとで」で止まり、「旅の手帳」→「やり方の案内」から続き、または最初から見られる
   ・手順を足すとき：GDS の表に {n:名前, s:見直すときの文, ok:済んだか, at:今の場面で指す物と文} を足す。at が null を返す場面では何も出さない
   base-crew.js・town-prop-ui.js・shop-van.js・drive-menu.js のあとに読む */
const GDE=(()=>{
 if(BUILDMODE||TOURMODE)return null;
 const $=q=>document.querySelector(q),KEY='crawlerGuide',NAME={base:'拠点を作る',shop:'街に店を開く',van:'移動販売をする'};
 let D={done:{},on:{}};try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.done&&o.on)D=o;}catch(e){}
 const save=()=>{if(!TESTMODE)try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){}};
 const T=(t,q,b)=>({t,q:typeof q==='string'?$(q):q||null,b}),t1=v=>Math.round(v*10)/10,side=()=>{const e=$('#baCrew');return!!e&&e.style.display==='block';};
 /* ---- 今の場面 ---- */
 let still=0;
 function scene(){const C=document.body.classList;if(TESTMODE||C.contains('titling')||C.contains('touring')||C.contains('dmed')||C.contains('tst'))return'';if(BU.on)return BU.step==='town'?'town':'base';if(CITYUI.open)return'city';
  if(DRIVE.on){if(Math.abs(VEH.v||0)>.3){still=0;return'';}if(!still)still=performance.now();return performance.now()-still>700?'drive':'';}return C.contains('bpt')?'work':'';}
 // 街で建材を買う所
 function matAt(n){if(CITYUI.page!=='trade')return T(`建材があと${t1(n)}t要ります`,'#cyBody [data-p="trade"]');const has=TRD.d.mat||0,b=$('#cyBody .tdR[data-k="mat"] [data-t="1"]');if(has>0&&(has>=n-.05||b&&b.disabled))return T('「決める」を押すと、お金を払って積みます','#tdGo');return!b||b.disabled?T('今は買えません。お金か、積む場所が足りません',b&&b.closest('.tdR')):T(`＋ で建材を増やします。あと${t1(n-Math.max(0,has))}t`,b);}
 /* ---- 拠点 ---- */
 const bNow=()=>BU.on&&BU.step==='draw'?BU.b:BA.L[BA.L.length-1]||null,all=b=>!b?[]:BU.on&&BU.b===b?BU.D.concat(b.A):(b.D||[]).concat(b.A),bedOf=b=>all(b).filter(s=>s.k==='house'&&s.b&&(s.b.startsWith('u_')||bwBeds(s.b)>0)).sort((x,y)=>(y.p||0)-(x.p||0))[0],inD=s=>BU.D.includes(s);
 const pt=s=>{const p=BU.scr(s.x,s.z);return p&&{x:p[0]-26,y:p[1]-26,w:52,h:52,pt:1};},flag=t=>{const f=$('#baFlag');return f&&f.style.display!=='none'?T(t||'旗を押して、続きをします',f):null;};
 const dig=(()=>{let k=0,v=false;return b=>{const n=performance.now();if(n>k){k=n+1500;v=baDig(b);}return v;};})();
 const base=[
  {n:'場所を決める',hard:1,s:'街から離れた所で止まると、旗の印が出ます。旗を押して、基地の場所を決めます',ok:()=>!!bNow(),
   at:c=>c==='drive'?flag('旗を押すと、基地の場所を決められます')||T('街から離れた所で止まると、旗の印が出ます',null):c!=='base'?null:BU.why?T('ここには作れません。旗を引っぱって動かします',pt(BU)):T('旗の所に基地を作ります。旗は引っぱって動かせます',BU.go)},
  {n:'土地をならす',s:'「敷地」で地面を囲み、「ならす」を押すと平らになります。掘る部品を付けた車両が要ります。平らな所なら、しなくても建てられます',ok:()=>{const b=bNow();return!!b&&(b.A.some(s=>s.k==='area')||all(b).some(s=>s.k==='house')||!dig(b));},
   at:c=>c==='drive'?flag():c!=='base'?null:BU.D.some(s=>s.k==='area')?T('赤い所を切り、青い所へ盛ります。押すと平らになります',BU.go):BU.tool!=='area'?T('まず、建てる土地を平らにします','#baBar [data-t="area"]'):T('地面を指でぐるっと囲みます',null)},
  {n:'建物を選ぶ',hard:1,s:'「建物」で場所を囲み、下の列から選びます。寝床のある建物があると、人を残せます',ok:()=>!!bedOf(bNow()),
   at:c=>{if(c==='drive')return flag();if(c!=='base')return null;const s=BU.sel,h=s&&s.k==='house'&&inD(s)&&!fwIs(s);if(h)return T('天幕がいちばん安く、2人寝られます','#baPick [data-b="s_tent"]');if(BU.tool!=='house')return T('寝床のある建物を建てます','#baBar [data-t="house"]');const e=BU.D.find(s=>s.k==='house'&&!s.b);return e?T('囲んだ所を押して選びます',pt(e)):T(bNow().A.some(s=>s.k==='area')?'平らにした所を、指で小さく囲みます':'平らな所を、指で小さく囲みます',null);}},
  {n:'建材を運んで建てる',hard:1,s:'建材は街の交易で買い、車両で運びます。「建てる」を押すと使われ、近くに止まっている間に建ちます',ok:()=>{const s=bedOf(bNow());return!!s&&(s.p||0)>=1;},
   at:c=>{const b=bNow(),s=bedOf(b);if(!s)return null;const n=Math.max(0,bahNeed(s.b)-(s.m||0)),v=baHaul(b);if(c==='city'){const w=n-v;return w>.05?matAt(w):n>.05?T('建材がそろいました。基地へ戻って建てます',CITYUI.page==='top'?'#cyFoot [data-p="leave"]':null):null;}
    if(c==='drive')return n<.05?null:v>.05?flag('建材があります。旗を押して建てます'):null;if(c!=='base')return null;
    if(n<.001)return T(`できるまで、近くに止まって待ちます`,pt(s));if(v<=.001)return T(`建材が${t1(n)}t要ります。街の交易で買って来ます。線は予定として残ります`,'#baBack');if(BU.D.some(s=>s.k!=='house'))return T('先に、引いた土地をならします',BU.go);
    return BU.sel!==s&&!inD(s)?T('この建物を押して選びます',pt(s)):T('押すと、建材を使って建て始めます',BU.go);}},
  {n:'荷を倉庫へ入れる',s:'「人と荷」のつまみを右へ動かすと、車両から倉庫へ移ります。残す人の食べ物と飲み水を入れます',ok:()=>{const b=bNow();return!!b&&(bwHas(b,'food')+bwHas(b,'jerky')+bwHas(b,'veg')>0&&bwHas(b,'drink')>0);},
   at:c=>{if(c==='drive')return flag('旗を押して、荷を下ろします');if(c!=='base')return null;if(!side())return T('ここで、人と荷を分けます','#baMen');const b=bNow(),k=bwHas(b,'food')+bwHas(b,'jerky')+bwHas(b,'veg')>0?'drink':'food';return(INV[k]||0)>0?T(k==='food'?'残す人の食べ物です。つまみを右へ動かします':'飲み水も入れます。つまみを右へ動かします',`#baCrew input[data-k="${k}"]`):T((k==='food'?'保存食':'飲料水')+'がありません。街で買って来ます',null);}},
  {n:'人を残して仕事を決める',s:'「残す」を押すと、その人が基地で働きます。数字の小さい仕事から先にします。主人公は残れません',ack:1,ok:g=>{const b=bNow();return!!b&&(b.C||[]).length>0&&!!g.ack;},
   at:c=>{if(c==='drive')return flag('旗を押して、人を残します');if(c!=='base')return null;if(!side())return T('ここで、残す人を決めます','#baMen');const b=bNow();if((b.C||[]).length)return T('数字の小さい仕事から先にします。押すと数字が変わります','#baCrew .r [data-p]','わかった');
    const e=$('#baCrew [data-s]:not([disabled])');return e?T('この人が基地に残って働きます',e):T('残せる人がいません。街の「人員」で雇って来ます',null);}}];
 /* ---- 街の店 ---- */
 const shopOk=p=>tpDone(p)?tpShop(p)>0:!!PX.prop.size[p.n][5]/* 直している間は、家の大きさで見る */,pNow=()=>BU.on&&BU.tp&&shopOk(BU.tp)?BU.tp:BA.T.filter(shopOk).pop()||null,own=(p,t)=>BU.tp!==p?T(t||'自分の店へ移ります','#tpTo'):null,towns=PX.prop.towns;
 const toTown=(c,t)=>{if(c==='city')return towns.includes(CITYUI.city.name)?CITYUI.page==='top'?T(t||'店の続きは「物件」でします','#cyBody [data-prop]'):null:T(`店を出せる家は、${towns.join('・')}にあります`,null);return null;};
 const low=k=>RES[k].food||['water','fuel','drink'].includes(k)?1:0;/* 旅で使う物は後まわし */
 const canSell=p=>Object.keys(INV).filter(k=>RES[k]&&k!=='mat'&&bwCan(k)&&(INV[k]||0)>=qtyMin(k)&&sellPrice(p.c,k)>0).sort((a,b)=>low(a)-low(b)||INV[b]*sellPrice(p.c,b)-INV[a]*sellPrice(p.c,a)),menu=(p,t)=>own(p)||(side()?null:T(t,'#baMen'));
 const shop=[
  {n:'「物件」を開く',s:`${towns.join('・')}に入ると、「物件」で家を買えます`,ok:()=>BU.on&&BU.step==='town'||!!pNow(),at:c=>c==='drive'?T(`${towns.join('・')}に入ると、店を出せる家を買えます`,null):toTown(c,'ここで、店にする家を買います')},
  {n:'店を出せる家を買う',hard:1,s:'店を出せるのは「中」と「大」の家です。廃屋は安いかわりに、建材で直します',ok:()=>{const p=pNow();return!!p&&tpDone(p);},
   at:c=>{const p=pNow();if(c==='city'){if(p&&towns.includes(CITYUI.city.name)){const w=bahNeed(p.b)-(p.m||0)-(p.st||0)-(INV.mat||0);if(w>.05)return matAt(w);}return toTown(c);}if(c!=='town'||BU.T.U.busy)return null;const s=BU.T.U.sel;
    if(p){const n=bahNeed(p.b)-(p.m||0);return own(p)||(n<.001?T('直るまで、街に止まって待ちます',null):BU.go.disabled?T(`建材が${t1(n)}t要ります。街の交易で買って来ます`,'#baBack'):T('建材を入れると、直り始めます',BU.go));}
    if(!s)return T('売り家を、安い順に見ていきます','#tpInfo [data-n]');if(!PX.prop.size[s.n][5])return T('小さな家には店を出せません。「中」が出るまで送ります','#tpInfo [data-n]');
    if(CR<s.price)return T(`お金があと${Math.ceil(s.price-CR).toLocaleString()}Cr要ります。たまったら、続きから始まります`,'#tpInfo');return T(s.r?'廃屋は安いかわりに、建材で直します':'すぐ店を出せる家です',BU.go);}},
  {n:'売る荷を倉庫へ入れる',s:'「物件と荷」のつまみを右へ動かすと、車両から倉庫へ移ります',ok:()=>{const p=pNow();return!!p&&(p.C.length>0||Object.keys(p.S||{}).some(k=>RES[k]&&bwHas(p,k)>1e-6&&sellPrice(p.c,k)>0));},
   at:c=>{if(c==='city')return toTown(c);if(c!=='town')return null;const p=pNow(),m=menu(p,'ここで、荷を入れて店番を決めます');if(m)return m;const k=canSell(p)[0];return k?T(`${RES[k].name}を倉庫へ入れます。つまみを右へ動かします`,`#baCrew input[data-k="${k}"]`):T('売れる荷がありません。よその街や荒野で仕入れて来ます',null);}},
  {n:'店番を任せる',s:'「任せる」を押すと、その人が店番になります。車両には1人残します',ok:()=>{const p=pNow();return!!p&&p.C.length>0;},
   at:c=>{if(c==='city')return toTown(c);if(c!=='town')return null;const m=menu(pNow(),'ここで、店番を決めます');if(m)return m;const e=$('#baCrew [data-s]:not([disabled])');return e?T('この人が店番になります',e):T('任せられる人がいません。街の「人員」で雇って来ます',null);}},
  {n:'売る物を選ぶ',s:'売る物の名前を押すと、売り始めます。橙色の物を売ります',ok:()=>{const p=pNow();return!!p&&Object.keys(p.sl||{}).some(k=>p.sl[k]);},
   at:c=>{if(c==='city')return toTown(c);if(c!=='town')return null;const m=menu(pNow(),'ここで、売る物を選びます');if(m)return m;const e=$('#baCrew [data-t^="sl:"]');return e?T('押すと、この品を売り始めます',e):T('倉庫に荷を入れると、売る物を選べます',null);}},
  {n:'売り上げを受け取る',ack:1,s:'売り上げは店にたまり、次に街へ入ったときに受け取ります。売れる量は、街が満額で買う分までです',ok:g=>!!g.ack,at:c=>c==='town'||c==='city'||c==='drive'?T('時間がたつと売れます。次に街へ入ったときに、売り上げを受け取ります',null,'わかった'):null}];
 /* ---- 移動販売 ---- */
 const vis=e=>{if(!e||!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden';},byT=t=>[...document.querySelectorAll('button')].find(b=>vis(b)&&b.textContent.replace(/\s/g,'').endsWith(t)&&b.textContent.length<t.length+5);
 const shelf=(L,t)=>{for(const k of L){const e=document.querySelector(`[data-tool="${k}"]`);if(e&&typeof shfShow==='function')shfShow(e);if(vis(e))return T(t,e);}const e=byT('店の設備')||byT('積荷・作業')||byT('外側');return T(e?t:'棚の「積荷・作業」の「店の設備」にあります',e);};
 const KS=()=>Object.keys(vanKinds()).flatMap(s=>VANG[s]),GOODS=Object.keys(SHPK).filter(k=>SHPK[k]!=='all');
 const van=[
  {n:'店の設備を載せる',hard:1,s:'街の「改造」で、品物の設備と会計台を1つずつ載せます。棚の「積荷・作業」の「店の設備」にあります',ok:()=>Object.keys(vanKinds()).length>0&&vanDesk(),
   at:c=>c==='work'?Object.keys(vanKinds()).length?shelf(['shp_cash','shp_talk','shp_pass'],'お金を受け取る会計台も載せます'):shelf(GOODS,'売りたい品の設備を選んで、車両に置きます'):c==='city'?CITYUI.page==='top'?T('工房で、店の設備を載せます','#cyBody [data-p="mod"]'):null:c==='drive'?T('街の「改造」で、店の設備を載せます',null):null},
  {n:'売る荷を積む',s:'設備に合う品を積みます。安い街で仕入れて、よその街で売ります。乗組員の食べ物と水は残ります',ok:()=>KS().some(k=>vanHave(k)>=qtyMin(k)),
   at:c=>{if(c==='work')return T('できたら、走らせて荷を積みに行きます','#bDrive');if(c==='city'){if(CITYUI.page==='top')return T('設備に合う品を仕入れます','#cyBody [data-p="trade"]');if(CITYUI.page!=='trade')return null;if(KS().some(k=>TRD.d[k]>0))return T('「決める」を押すと、お金を払って積みます','#tdGo');const e=KS().map(k=>$(`#cyBody .tdR[data-k="${k}"] [data-t="1"]:not([disabled])`)).find(e=>e);return e?T(`${RES[e.closest('.tdR').dataset.k].name}なら、この設備で売れます`,e):T(`この設備で売れるのは、${KS().slice(0,3).map(k=>RES[k].name).join('・')}などです。ここでは買えません`,null);}return null;}},
  {n:'売る物を選ぶ',s:'街に入って「交易」を開き、いちばん上の「移動販売」で売る物を押します',ok:()=>Object.keys(vanSl()).length>0,
   at:c=>{if(c==='work')return T('できたら、走らせて街へ行きます','#bDrive');if(c!=='city')return null;if(CITYUI.page==='top')return T('移動販売は「交易」の中です','#cyBody [data-p="trade"]');if(CITYUI.page!=='trade')return null;const e=$('#vanBx [data-van]');return e?T('押すと、この品を売り始めます。買い取りより高く売れます',e):T('この街で売れる荷がありません。よその街へ行きます',null);}},
  {n:'街に止まって売る',ack:1,s:'街に止まっている間、少しずつ売れます。設備は電気を使います',ok:g=>!!g.ack,at:c=>{if(c!=='city'&&c!=='drive')return null;const w=vanWhy();return w?T(w,c==='city'?'#vanBx':null,'わかった'):T('街に止まっている間、少しずつ売れます。設備は電気を使います',c==='city'?'#vanBx':null,'わかった');}}];
 const GDS={base,shop,van};
 /* ---- 始める・止める・進める ---- */
 let t0=0,say='';
 function start(k){const o=D.on[k];if(o&&!o.off)return;if(o)o.off=0;else D.on[k]={i:0,r:D.done[k]?1:0};t0=performance.now();save();}
 function stop(k){if(D.on[k])D.on[k].off=1;save();}
 function next(k){const g=D.on[k];if(!g)return;g.i++;g.ack=0;g.w=null;if(g.i>=GDS[k].length){delete D.on[k];D.done[k]=1;toast('案内はここまでです。「旅の手帳」から、もう一度見られます');}save();}
 function step(k){const S=GDS[k];for(let n=0;n<9;n++){const g=D.on[k];if(!g||g.off)return null;
   if(!g.r)for(let j=0;j<g.i;j++)if(S[j].hard&&!S[j].ok(g)){g.i=j;g.ack=0;save();break;}
   const s=S[g.i],ok=s.ok(g);if(g.r){if(g.w==null){g.w=ok||s.ack?1:0;save();}if(g.w)return{g,s,read:1};}if(!ok)return{g,s};next(k);}return null;}
 function auto(c){for(const[k,f]of[['base',()=>c==='base'&&BU.step==='look'&&!BA.L.length],['shop',()=>c==='town'&&!BA.T.length],['van',()=>c==='work'&&vis($('[data-tool^="shp_"]'))]])if(!D.done[k]&&!D.on[k]&&f())start(k);}
 /* ---- 描く ---- */
 document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#gdR,#gdB{position:fixed;display:none;box-sizing:border-box;pointer-events:none;z-index:60}
#gdR{border:5px solid #f4ead6;outline:3px solid #1c1712;box-shadow:inset 0 0 0 3px #1c1712;border-radius:4px}
#gdB{width:min(350px,calc(100vw - 20px));background:#f4ead6;color:#1c1712;border:3px solid #1c1712;border-radius:4px;padding:10px 12px 6px;font-size:16px;line-height:1.45;font-weight:600;user-select:none;-webkit-user-select:none}
#gdB .f{display:flex;align-items:center;gap:6px;margin-top:4px}#gdB .f i{width:11px;height:11px;border:2px solid #1c1712;border-radius:50%;box-sizing:border-box;flex:none}#gdB .f i.d{background:#1c1712}#gdB .f span{flex:1}
#gdB button{pointer-events:auto;min-width:64px;min-height:44px;margin:0;padding:0 10px;border:0;border-radius:4px;background:none;color:#1c1712;font:inherit;font-size:15px;text-decoration:underline;text-underline-offset:4px;cursor:pointer;touch-action:manipulation}#gdB button.m{background:#1c1712;color:#f4ead6;text-decoration:none;padding:0 16px}#gdB button:focus-visible{outline:3px solid #d64828}
#gdT{position:absolute;width:0;height:0;border:13px solid transparent}#gdT.u{bottom:-26px;border-top-color:#1c1712}#gdT.d{top:-26px;border-bottom-color:#1c1712}#gdT.l{right:-26px;border-left-color:#1c1712}#gdT.r{left:-26px;border-right-color:#1c1712}
@media(max-width:600px){#gdB{font-size:15px;padding:8px 10px 4px;width:min(320px,calc(100vw - 20px))}}`}));
 const R=document.createElement('div'),B=document.createElement('div');R.id='gdR';B.id='gdB';B.setAttribute('role','status');R.setAttribute('aria-hidden','true');document.body.append(R,B);
 let cur='',key='',at='';
 const hide=()=>{if(at){at='';key='';R.style.display=B.style.display='none';}};
 // 吹き出しの下に隠したくない物。指す物の上・下・左・右のうち、いちばん重ならない所へ出す
 const AV=['#suMark','#smMark','#oreMark','#omPin','#baBack','#baLay','#baMen','#baBar','#baPick','#baGo','#baH','#baMs','#baCrew','#tpInfo','#tpTo','#tpCr','#cityui .panel','#pal','#cyBody','#cyFoot','#bpS','#bpE','#bpM','#bpX','#bpH','#bpMi','#plW','#top','#hudCards'];
 function place(q,p0){B.style.maxWidth='';const pn=p0&&p0.closest('#baCrew,#pal')||(CITYUI.open&&!BU.on?$('#cyBody').parentElement:null);if(pn){const x=pn.getBoundingClientRect().x-24;if(x>=230)B.style.maxWidth=x+'px';}
  const W=innerWidth,H=innerHeight,w=B.offsetWidth,h=B.offsetHeight,L=[],A=(DRIVE.on&&!BU.on?AV.concat(Object.keys(DMENU.L).map(i=>'#'+i)):AV).map($).filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.width*r.height<W*H*.7),ov=(x,y)=>A.reduce((a,r)=>a+Math.max(0,Math.min(x+w,r.right)-Math.max(x,r.left))*Math.max(0,Math.min(y+h,r.bottom)-Math.max(y,r.top)),0),cl=(v,a,b)=>Math.max(a,Math.min(v,b));
  if(q){const cx=q.x+q.w/2,cy=q.y+q.h/2,g=28;L.push(['u',cl(cx-w/2,10,W-w-10),q.y-h-g],['d',cl(cx-w/2,10,W-w-10),q.y+q.h+g],['l',q.x-w-g,cl(cy-h/2,10,H-h-10)],['r',q.x+q.w+g,cl(cy-h/2,10,H-h-10)]);
   const Y0=BU.on?side()&&p0&&p0.closest('#baCrew'):CITYUI.open?$('#cyBody').parentElement:p0&&p0.closest('#pal');/* 街の画面・右の表・工房の棚では、中の字を隠さないよう、その左か上の外へ */
   if(Y0){const r=Y0.getBoundingClientRect(),x=r.x-w-14,y=r.y-h-14;if(x>=10)return{d:'',x,y:cl(cy-h/2,10,H-h-10)};if(y>=60)return{d:'',x:cl(cx-w/2,10,W-w-10),y};}
   let b=null;for(const[d,x,y]of L){const out=Math.max(0,10-x,x+w-W+10)+Math.max(0,10-y,y+h-H+10),X=cl(x,10,W-w-10),Y=cl(y,10,H-h-10),c=out*4000+ov(X,Y);if(!b||c<b.c-200)b={c,d:out>1?'':d,x:X,y:Y};}return b;}
  for(const y of[84,140,200,H*.35,H*.5,H*.6])for(const x of[(W-w)/2,10,W-w-10])L.push(['',x,cl(y,10,H-h-10)]);let b=null;for(const[d,x,y]of L){const c=ov(x,y);if(!b||c<b.c-200)b={c,d,x,y};}return b;}
 function draw(k,p,g){const n=GDS[k].length,i=g.i,id=k+i+p.t+(p.b||'');if(id!==cur){cur=id;key='';const e=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
   B.innerHTML=`<div>${e(p.t)}</div><div class="f">${GDS[k].map((s,j)=>`<i class="${j<=i?'d':''}"></i>`).join('')}<span></span>${p.b?`<button type="button" class="m" data-g="ok">${p.b}</button>`:''}<button type="button" data-g="off">あとで</button></div><b id="gdT"></b>`;B.setAttribute('aria-label',`${NAME[k]} ${i+1}／${n}`);
   B.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;ev.stopPropagation();if(b.dataset.g==='off'){stop(k);toast('「旅の手帳」の「やり方の案内」から、続きを見られます');}else if(p.read)next(k);else{g.ack=1;save();}tick();};if(p.q instanceof Element)p.q.scrollIntoView({block:p.q.closest('#cyBody,#baCrew')?'center':'nearest',inline:'nearest'});}
  let q=p.q;if(q instanceof Element){const r=q.getBoundingClientRect();let a=r.x,b=r.y,c=r.right,d=r.bottom;for(let e=p.q.parentElement;e&&e!==document.body;e=e.parentElement)if(/auto|scroll/.test(getComputedStyle(e).overflow)){const o=e.getBoundingClientRect();a=Math.max(a,o.x);b=Math.max(b,o.y);c=Math.min(c,o.right);d=Math.min(d,o.bottom);break;}q={x:a,y:b,w:c-a,h:d-b};}/* 棚からはみ出した分は囲まない */
  if(q&&q.pt&&(q.x<0||q.y<0||q.x+q.w>innerWidth||q.y+q.h>innerHeight))q=null;
  R.style.display=q?'block':'none';B.style.display='block';const z=q?[q.x,q.y,q.w,q.h].map(Math.round).join():'',K=id+z+innerWidth+','+innerHeight+(BU.on&&side());if(K===key)return;key=K;at=id;
  if(q)Object.assign(R.style,{left:q.x-7+'px',top:q.y-7+'px',width:q.w+14+'px',height:q.h+14+'px'});const o=place(q,p.q instanceof Element?p.q:null);B.style.left=Math.round(o.x)+'px';B.style.top=Math.round(o.y)+'px';const t=$('#gdT');t.className=q?o.d:'';t.style.cssText=!q||!o.d?'display:none':o.d==='u'||o.d==='d'?`left:${clamp(q.x+q.w/2-o.x-16,6,B.offsetWidth-38)}px`:`top:${clamp(q.y+q.h/2-o.y-16,6,B.offsetHeight-38)}px`;}
 // 指す物がほかの画面の下に隠れているときは出さない
 const seen=e=>{if(!vis(e))return false;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return!!h&&(e===h||e.contains(h)||h.contains(e)||!!h.closest('#gdB'));};
 let once='',last='';const clip=e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)return true;for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p);if(/auto|scroll|hidden/.test(o.overflowX+o.overflowY)){const q=p.getBoundingClientRect();if(x<q.left||x>q.right||y<q.top||y>q.bottom)return true;}}return false;};
 function tick(){let c='';try{c=scene();if(!c)return hide();auto(c);
   for(const k of Object.keys(D.on).sort((a,b)=>(D.on[a].off?1:0)-(D.on[b].off?1:0))){const o=step(k);if(!o)continue;const fresh=performance.now()-t0<9000;let p=null;
    if(o.read)p={t:o.s.s,q:null,b:'つぎへ',read:1};else{p=o.s.at(c);if(p&&c==='drive'&&!p.q&&!p.b&&!fresh)p=null;/* 走る途中で止まるたびには出さない */if(!p&&fresh&&(c==='drive'||c==='work'))p={t:o.s.s,q:null};}
    if(!p)continue;const id=k+o.g.i+p.t+(p.q instanceof Element?p.q.textContent.slice(0,12):'');if(id!==last){last=id;once='';}
    if(p.q instanceof Element&&!seen(p.q)){if(vis(p.q)&&clip(p.q)&&once!==id){once=id;p.q.scrollIntoView({block:'center',inline:'center'});}if(!seen(p.q)){if(!vis(p.q)||!clip(p.q))continue;p.q=null;/* 自分で送って見えなくしたときは、囲みを消して文だけ残す */}}
    if(!p.q&&c==='drive'){const h=document.elementFromPoint(innerWidth/2,innerHeight*.5);if(h&&!h.closest('canvas,#gdB,#drivehud'))continue;}
    return draw(k,p,o.g);}
   hide();}catch(e){if(!say){say='x';console.warn('案内',c,e);}hide();}}
 setInterval(()=>{if(!document.hidden)tick();},200);
 /* ---- 旅の手帳の行 ---- */
 {const r0=DMR.diNote;DMR.diNote=function(){const L=r0.apply(this,arguments);L.push({k:'gd',n:'やり方の案内',v:'',s:Object.keys(GDS).map(k=>{const g=D.on[k],on=g&&!g.off;return[NAME[k],on?'案内中':g?`続き ${g.i+1}／${GDS[k].length}`:D.done[k]?'もう一度':'始める',0,()=>{if(on)return;start(k);if(DMENU.open)dmToggle(DMENU.open);tick();}];})});return L;};}
 return{D,GDS,start,stop,next,tick,scene,step};
})();
