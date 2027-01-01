'use strict';
/* ==== 働きを失ったら大破（作者の決定 2026-12-31「案1で」。同じ日の「ゲーム本体にも適応してください」で、旅の中にも広げた。数字は仮） ====
   車両は、大破した面の数ではなく、残った働きで勝ち負けが決まる。どれかになったら大破：
   ①走れず、撃つ物も殴る腕もない  ②操縦する所が全部（操縦室と、車内の予備の操縦）壊れた
   ③全体の7割を失った（js/damage.js の DMW）
   ・走れない＝左右どちらかの足回りが大破（片側に車輪や脚が3本以上ある車両は、左右の両方が大破。js/limp.js）。戦闘試験では、エンジンが全部壊れたときも（旅の中では、燃料切れと同じ時速3kmで走れる。js/eng-bat.js。街へたどり着けるように）。走れなくても、武器が残っていればその場で戦う
   ・大破した面（足回りを除く）に当たった弾は、車内まで抜けて、エンジン・火器管制席・操縦室・予備の操縦のどれかを傷める（余った傷みの半分。もう半分は、前と同じく弱い面へ抜ける）
   ・撃つ物も殴る腕もラムも失って、まだ走れる車両は、壁まで逃げて戦いから抜ける（戦い方に「体当たり」を選んだ車両と、初めから武器のない車両は、逃げずにぶつかりに行く）
   ・生き物とハマガニは前のまま（顔か、3か所）
   決まり：前の面だけの大破では負けない（作者の決定 2026-12-30）。前が大破すると予備の操縦に替わり、そこを壊されて初めて動かなくなる */
const FLS={on:1/* 0 で、前の決まり（7か所のうち3か所）に戻る */,bk:1/* 予備の操縦の丈夫さ＝面の耐久（装甲を除く）の平均の何倍か */,out:.88/* 壁までのこの割合より外へ出たら、抜けたとする */,still:30/* 両方とも動けず、この秒のあいだ傷みがなければ引き分け */};
const flAr=V=>typeof AR!=='undefined'&&AR.on&&!!V.car;
const flOn=V=>FLS.on&&!cbLive(V)&&!!V.comps&&!!V.weaps&&!!V.zones;
const flK=V=>V._fl||(V._fl={eng:V.comps.filter(c=>c.kind==='eng'&&!c.nohp),cab:V.comps.filter(c=>c.kind==='cab'),seat:V.comps.filter(c=>c.kind==='seat'),arm:V.comps.filter(c=>c.kind==='claw'),bk:Math.round(ZK.reduce((a,z)=>a+V.zones[z].hp-(V.zones[z].ar||0),0)/ZK.length*FLS.bk)});
const flGo=(V,D)=>{const E=flK(V).eng;return cbGearF(V,D)>0&&!(flAr(V)&&E.length&&E.every(c=>cbBroken(D,c)));};
const flHit=(V,D)=>V.weaps.some(w=>!cbBroken(D,w))||flK(V).arm.some(c=>!cbBroken(D,c));
const flCab=(V,D)=>{const C=flK(V).cab;return C.length?C.some(c=>!cbBroken(D,c)):cbZf0(V,D,'F')>0;};
const flCtl=(V,D)=>flCab(V,D)||(D.bk||0)<flK(V).bk;
{const _w=cbWreck;cbWreck=(V,D)=>flOn(V)?dmLost(V,D)>=DMW.lim||!flCtl(V,D)||!flGo(V,D)&&!flHit(V,D):_w(V,D);
 const _l=cbLife;cbLife=(V,D)=>{if(!flOn(V))return _l(V,D);const Q=flK(V),f=c=>clamp(1-((D.c||{})[c.key]||0)/c.hp,0,1),A=V.weaps.concat(Q.arm),go=flGo(V,D)?Math.max(Math.min(cbZf0(V,D,'GL'),cbZf0(V,D,'GR')),cbGearK(V)):0,at=A.length?A.reduce((a,c)=>a+f(c),0)/A.length:0;
   return Math.min(1-dmLost(V,D)/DMW.lim,(go+at)/(A.length?2:1),flCab(V,D)?1:clamp(1-(D.bk||0)/Q.bk,0,1));};
 const _s=cbSpeedMul;cbSpeedMul=function(V,D){return D&&flOn(V)&&!flGo(V,D)?0:_s(V,D);};}
// 大破した面から車内へ抜けた傷み。戻り値＝受けた量
cbInside=function(V,D,z,a){if(!flOn(V))return 0;const Q=flK(V),E=engHit(V,z)?Q.eng:[]/* 後ろと左右だけ。足回りからは車内へ届かない */,L=(z[0]==='G'?E:E.concat(Q.seat,Q.cab)).filter(c=>!cbBroken(D,c)),bk=z[0]!=='G'&&!flCab(V,D)&&(D.bk||0)<Q.bk;if(!L.length&&!bk)return 0;
  const n=bk&&(z==='F'||Math.random()*(L.length+1)<1);let c=null;if(!n||Math.random()>=CBCAB.k){c=cbPickC(L);if(!c)return 0;/* 操縦席をそれて、車内を抜けた */}if(!c){D.bk=Math.min(Q.bk,(D.bk||0)+a);return a;}
  D.c[c.key]=Math.min(c.hp,(D.c[c.key]||0)+a);if(cbBroken(D,c))cbLog(`${V.name}の${c.name}が、車内まで抜けた弾で壊れた`);return a;};
// 武器を全部失った車両は、敵から遠い壁へ逃げる
function flRun(U,T,mel){if(!flOn(U)||!flAr(U)||U.sty==='ram'||U.guns||mel.length||!(U.weaps.length||U.mel.length)||U.rams&&U.rams.length&&rmLive(U,U.dmg).length)return null;
  const[u,v]=arC(U);if(arOct(u,v)[0]>ARE.R*FLS.out&&(!T||arD(U,T)>T.hl+U.hl+4)){U.gone=true;U.v=0;U.T=null;cbLog(`${U.name}は武器を失い、戦いから抜けました`);return{mx:0,mz:0,sp:0,nr:false,ram:false,face:null};}
  if(!((U.flT=(U.flT||0)-AR.dt)>0)||!U.fl){U.flT=1.5;const E=arAll().filter(q=>q.side===3-U.side&&arLive(q));let b=1e9;for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a),z=Math.sin(a);let k=1;while(k<60&&arOct(u+x*k*7,v+z*k*7)[0]<ARE.R*.93)k++;let c=k*7;for(const q of E){const[p,r]=arC(q),t=clamp((p-u)*x+(r-v)*z,0,k*7),d=Math.hypot(u+x*t-p,v+z*t-r);c+=Math.max(0,60-d)*2;}if(U.fl&&U.fl[0]*x+U.fl[1]*z>.9)c-=25;if(c<b){b=c;U.fl2=[x,z];}}U.fl=U.fl2;}
  return{mx:U.fl[0]*2.2/* 壁の手前で中へ戻す力に勝つ */,mz:U.fl[1]*2.2,sp:Math.min(U.spd,30),nr:false,ram:false,face:null};}
{const _m=aiMove;aiMove=function(U,T,mel,dt){return flRun(U,T,mel)||_m.apply(this,arguments);};
 const _t=arTick;arTick=function(dt){AR.dt=dt;_t.apply(this,arguments);if(AR.win)return;
   if((AR.flT=(AR.flT||0)-dt)>0)return;AR.flT=1;let s=0,mv=!AR.n0||!AR.n0[1]||!AR.n0[2]||HU.L.length>0;for(const U of AR.U){for(const z of ZK)s+=U.dmg.z[z]||0;s+=U.dmg.bk||0;if(arLive(U)&&(U.cr||U.spd>0&&flGo(U,U.dmg)))mv=true;}
   if(mv||s!==AR.flS){AR.flS=s;AR.flN=0;}else if(++AR.flN>=FLS.still){AR.win='draw';AR.winT=AR.t;cbLog('どちらも動けず、弾も届かないので引き分けです');arUi();}};
 const _h=arHeal;arHeal=function(){for(const U of AR.U)if(U.gone){U.gone=false;U.fl=null;U.y=groundH(U.x,U.z);}return _h.apply(this,arguments);};}
// 「耐久」の小窓に出す、残った働き
const flRows=(V,D)=>{const Q=flK(V),n=V.weaps.concat(Q.arm),k=n.filter(c=>!cbBroken(D,c)).length;const all=Math.max(0,1-dmLost(V,D));return[['全体',all,Math.ceil(all*100)+'%'],['走る',flGo(V,D)?1:0,flGo(V,D)?Math.min(cbZf0(V,D,'GL'),cbZf0(V,D,'GR'))>0?'走れる':'遅く走れる':'走れない'],['武器と腕',n.length?k/n.length:0,`${k}／${n.length}`],['操縦',flCab(V,D)?1:clamp(1-(D.bk||0)/Q.bk,0,1),flCab(V,D)?'働く':flCtl(V,D)?'予備で働く':'壊れた']];};
// 予備の操縦の傷みは、車体を直すと一緒に直る（別の値段は取らない）。ほかに傷みがなければ消す
{const _f=cbFixAmt;cbFixAmt=function(V,D,hp){const g=_f.apply(this,arguments);if(D.bk){D.bk=Math.max(0,D.bk-g);if(!D.bk||!cbHasDmg(D))delete D.bk;}return g;};}
// 修理の画面などの一覧の題の下に、全体の残りを出す
{const _b=cbBarsHTML;cbBarsHTML=function(V,D){const h=_b.apply(this,arguments);return flOn(V)?h.replace('</div>',`</div><div style="font-size:12px">${dmLeft(V,D)}</div>`):h;};}
