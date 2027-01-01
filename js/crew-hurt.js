'use strict';
/* ==== 乗組員のけが（作者の了承 2027-01-01「２，お願いします」。火事は、同じときに作者が「採用しない」と決めた） ====
   ・旅の中だけ：操縦室が壊れると運転手 −30、火器管制席が壊れるとその席の砲手 −30、車両が大破すると車内の全員 −15（数字は INJ。仮）
   ・車内では死なない：体調は INJ.low より下がらない。20なら運転はできるので、荒野で動けなくならない
   ・着ているスーツの守り1ごとに15%軽い（外で襲われたときと同じ。js/out-arm.js の oaBite）。外にいる人はけがをしない
   ・走行試験・戦闘試験・自由制作・観光・大空洞（やり直しのある戦い）では起きない
   ・壊れた原因（弾・面の大破・引火・ぶつかった）によらず、壊れた瞬間に1度だけ。もう数えた物は CFG.dmg.ij に残し、直ると消す。この決まりの前から壊れていた物は数えない（CFG.ijv）
   働きへの影響と治り方は、前からの決まりのまま（js/game.js の workMul・lifeTick・宿） */
const INJ={cab:30,seat:30,wreck:15,low:20};
// 体調を下げる。戻り値＝下がった量
function crHurt(c,a){const s=suOf(c),g=s&&suE(s)>0?suP(s).g||0:0,h0=c.health==null?100:c.health,h=Math.min(h0,Math.max(INJ.low,h0-a*Math.max(0,1-.15*g)));c.health=h;return h0-h;}
// 席の砲手：砲手は1人1席。前から n 番目の席には n 番目の砲手が座る。砲手より席が多い分は空席で、だれもけがをしない
const crGunner=(c,C)=>{const g=crew.filter(q=>q.job==='gunner')[C.filter(q=>q.kind==='seat').indexOf(c)];return g&&!suOut(g)?g:null;};
function crHurtTick(){const deep=TC.on&&TC.kind==='deep';if(BUILDMODE||TESTMODE||TOURMODE||TC.on&&!deep||AR.on||CB.building||!CFG.dmg){if(!CFG.dmg&&!CB.building)CFG.ijv=1;return;}const D=CFG.dmg,V=cbMe();if(!V||!D.c)return;
  const C=V.comps.filter(c=>c.kind==='cab'||c.kind==='seat'),now=new Set(C.filter(c=>cbBroken(D,c)).map(c=>c.key)),dead=cbWreck(V,D);if(dead)now.add('W');if(CFG.ijv!==1||deep/* 大空洞で壊れた分は、外へ出ても数えない */){CFG.ijv=1;D.ij=[...now];return;}
  const old=D.ij||[],nw=[...now].filter(k=>!old.includes(k));if(!nw.length){if(old.length!==now.size)D.ij=[...now];return;}D.ij=[...now];
  const H=new Map(),hit=(c,a)=>{const v=crHurt(c,a);if(v>0)H.set(c,(H.get(c)||0)+v);};
  for(const k of nw){const c=C.find(q=>q.key===k);if(!c)continue;
    if(c.kind==='cab'){if(C.some(q=>q.kind==='cab'&&!now.has(q.key)))continue;/* 運転は、まだ使える操縦室でしている */const d=crew.find(q=>drvMan(q)&&!suOut(q));if(d)hit(d,INJ.cab);}
    else{const g=crGunner(c,C);if(g)hit(g,INJ.seat);}}
  if(nw.includes('W'))for(const c of crew)if(!suOut(c))hit(c,INJ.wreck);
  if(!H.size)return;const L=[...H].map(([c,v])=>`${c.name}（体調 −${Math.round(v)}）`);toast(`けが：${L.slice(0,4).join('・')}${L.length>4?`ほか${L.length-4}人`:''}。街の宿で治ります。医者や医務室があると早く戻ります`);crewSave();}
{const _d=driveUpdate;driveUpdate=function(){const r=_d.apply(this,arguments);try{crHurtTick();}catch(e){if(!INJ.er){INJ.er=1;console.error('乗組員のけが',e);}}return r;};}
