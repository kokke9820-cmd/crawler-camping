'use strict';
/* ==== 音（作者の選択 2026-12-20「A ログインなしで始める」） ====
   エンジン・履帯・風・砂の音は、録音のファイル（snd/）を繰り返し鳴らす。ここで計算して作る音は、ファイルが読めないときの控え。ボタンの音は SNDUI（今は計算で作った仮の音）。
   ・音は、画面を一度押すまで鳴らせない決まり（iPadのSafariなど）なので、最初に押したときに始める（sndWake）
   ・sndBuild は音の元と通り道を作る。sndMix は今の車両と天気から、それぞれの大きさと高さを決める
   ・入り切りと音量は端末に覚える（crawlerSound）。車両には入れない（旅でも自由に作る画面でも同じ）
   ・時間を速くしても音は速くしない。「⏸ 停止」では、ボタンの音のほかは止まる
   いちばん最後に読む */
const SND={on:true,vol:{all:.7,eng:.7,env:.7,ui:.6},ac:null,N:null,t:0,d0:null};
try{const q=JSON.parse(localStorage.getItem('crawlerSound')||'null');if(q){SND.on=q.on!==false;for(const k in SND.vol)if(q.vol&&isFinite(q.vol[k]))SND.vol[k]=clamp(+q.vol[k],0,1);}}catch(e){}
const sndSave=()=>{try{localStorage.setItem('crawlerSound',JSON.stringify({on:SND.on,vol:SND.vol}));}catch(e){}};
/* ---- 音の元（つなぎ目が分からないよう、終わりの響きを頭へ回す） ---- */
const SNDR=24000;
function sndArr(sec,fill){const n=Math.round(sec*SNDR),d=new Float32Array(n);fill(d,n);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));if(m>0)for(let i=0;i<n;i++)d[i]*=.9/m;return d;}
const sndBuf=(ac,a)=>{const b=ac.createBuffer(1,a.length,SNDR);b.getChannelData(0).set(a);return b;};
// 響きを1つ足す：f＝高さ、a＝大きさ、dc＝消えるまで(秒)
function sndRing(d,n,at,f,a,dc){const len=Math.min(n,Math.round(dc*7*SNDR)),s=Math.round(at*SNDR),w=6.28318*f/SNDR,k=1/(dc*SNDR);for(let i=0;i<len;i++)d[(s+i)%n]+=Math.sin(w*i)*a*Math.exp(-i*k)*Math.min(1,i/24);}
function sndHiss(d,n,at,a,dc,R,lp){const len=Math.min(n,Math.round(dc*7*SNDR)),s=Math.round(at*SNDR),k=1/(dc*SNDR);let y=0;for(let i=0;i<len;i++){y+=(R()*2-1-y)*lp;d[(s+i)%n]+=y*a*Math.exp(-i*k);}}
// ディーゼル：2秒で60回の爆発（6気筒が10回り）。気筒ごとに少しちがうので、どろどろと聞こえる
function sndEngine(d,n){const R=rng(71),C=[1,.82,.95,.74,1.06,.86],T=[0,.0015,-.001,.002,0,-.0015];for(let q=0;q<60;q++){const c=q%6,g=C[c]*(.93+R()*.14),t=q/30+T[c]+.004;
  for(const [f,a,dc] of [[58,.8,.03],[97,.8,.024],[171,.75,.017],[318,.62,.011],[610,.34,.006]])sndRing(d,n,t,f*(.97+c*.012),a*g,dc);sndHiss(d,n,t,.5*g,.005,R,.55);}}
// 履帯：2秒で16枚の履板。鉄の当たる音と、ところどころのきしみ
function sndTrack(d,n){const R=rng(913);for(let q=0;q<16;q++){const t=q/8+(R()-.5)*.02+.01,g=.6+R()*.4;for(const f of [420,733,1180,1910,2870])sndRing(d,n,t,f*(.95+R()*.1),g*.3*Math.pow(420/f,.55),.018+R()*.02);sndRing(d,n,t,95+R()*20,g*.5,.025);sndHiss(d,n,t,g*.5,.014,R,.35);}
  for(const [t,f] of [[.33,1240],[1.38,1410]]){const s=Math.round(t*SNDR),len=Math.round(.2*SNDR);let p=0;for(let i=0;i<len;i++){const u=i/len;p+=6.28318*(f+90*Math.sin(u*5))/SNDR;d[(s+i)%n]+=(Math.sin(p)+.4*Math.sin(p*2))*.055*Math.sin(3.14159*u);}}}
// ざわめき：風・砂・地面の元。頭と終わりを重ねてつなぐ
function sndNoise(d,n){const R=rng(4242),x=Math.round(.5*SNDR);let a=0,b=0,c=0;const o=new Float32Array(n+x);for(let i=0;i<n+x;i++){const w=R()*2-1;a=.997*a+w*.06;b=.96*b+w*.16;c=.6*c+w*.3;o[i]=a+b+c+w*.1;}
  for(let i=0;i<n;i++){const u=i<x?i/x:1;d[i]=i<x?o[i]*Math.sqrt(u)+o[n+i]*Math.sqrt(1-u):o[i];}}
// 脚の足音
function sndStep(d,n){const R=rng(55);sndRing(d,n,0,52,1,.05);sndRing(d,n,0,88,.7,.035);for(const f of [310,540,905])sndRing(d,n,.006,f,.16,.035);sndHiss(d,n,0,.6,.035,R,.2);const k=Math.round(.02*SNDR);for(let i=0;i<k;i++)d[n-1-i]*=i/k;}
/* 音の元は、ゲームが引っかからないよう、裏（Worker）で先に作っておく。使えない端末ではその場で作る */
const SNDSRC={eng:[2,sndEngine],trk:[2,sndTrack],nz:[7,sndNoise],step:[.4,sndStep]};let SNDA=null;
function sndMake(){return new Promise(ok=>{const here=()=>{const o={};for(const k in SNDSRC)o[k]=sndArr(...SNDSRC[k]);ok(o);};
  try{const src='const SNDR='+SNDR+';'+[rng,sndArr,sndRing,sndHiss].map(f=>f.toString()).join(';')+';const o={};'+Object.entries(SNDSRC).map(([k,[sec,f]])=>'o.'+k+'=sndArr('+sec+','+f.toString()+');').join('')+'postMessage(o)';
    const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),w=new Worker(u);let dn=false;w.onmessage=e=>{dn=true;w.terminate();URL.revokeObjectURL(u);ok(e.data);};w.onerror=()=>{if(!dn){dn=true;w.terminate();here();}};}catch(e){here();}});}
/* ---- 通り道 ---- */
function sndBuild(ac){const G=(to,v)=>{const g=ac.createGain();g.gain.value=v||0;g.connect(to);return g;},F=(to,ty,f,q)=>{const b=ac.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q||.7;b.connect(to);return b;},
  L=(buf,to,off)=>{const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.connect(to);s.start(0,off||0);return s;};
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-12;cp.ratio.value=6;cp.connect(ac.destination);
  const N={ac,all:G(cp),B:{step:sndBuf(ac,SNDA.step)}};N.eng=G(N.all);N.env=G(N.all);N.ui=G(N.all);
  const nz=sndBuf(ac,SNDA.nz);
  N.dG=G(N.eng);N.dF=F(N.dG,'lowpass',500);N.dS=L(sndBuf(ac,SNDA.eng),N.dF);                       // エンジン
  N.wG=G(N.eng);const wf=F(N.wG,'lowpass',2600);N.wO=[1,1.503].map((k,i)=>{const o=ac.createOscillator();o.type=i?'sine':'triangle';o.frequency.value=200*k;o.connect(wf);o.start();return o;}); // 電気・ガスタービンのうなり
  N.tG=G(N.eng);N.tF=F(N.tG,'lowpass',3000);N.tS=L(sndBuf(ac,SNDA.trk),N.tF);                        // 履帯
  N.rG=G(N.eng);N.rF=F(N.rG,'lowpass',500);L(nz,N.rF,1.3);                                            // 地面をふむ音
  N.vG=G(N.env);N.vF=F(N.vG,'bandpass',320,.6);N.vS=L(nz,N.vF,3.1);                                        // 風の低い所
  N.hG=G(N.env);N.hF=F(N.hG,'bandpass',760,5);N.hS=L(nz,N.hF,5.2);                                         // 風のひゅうひゅう
  N.sG=G(N.env);const sh=F(N.sG,'lowpass',8200);N.sS=L(nz,F(sh,'highpass',2600),.4);                       // 砂の流れる音
  N.L=L;N.rec={};
  return N;}
/* ---- 録音の音に差し替える：読めた物から順に。読めない物は計算の音のまま ---- */
const SNDLOOP=['engine','track','wind','sand'],SNDK={engine:1.6,track:.95,wind:.43,sand:.41}; // SNDK：計算の音と大きさをそろえる倍率
function sndSwap(N){for(const k of SNDLOOP){const b=SNDB[k];if(N.rec[k]||!(b instanceof AudioBuffer))continue;N.rec[k]=true;
  if(k==='engine'){N.dS.stop();N.dS=N.L(b,N.dF);}else if(k==='track'){N.tS.stop();N.tS=N.L(b,N.tF);}
  else if(k==='wind'){N.vS.stop();N.hS.stop();N.vF.type='lowpass';N.vS=N.L(b,N.vF);}else{N.sS.stop();N.sS=N.L(b,N.sG);}}}
const sndTo=(p,v,s,t)=>p.setTargetAtTime(v,t,s);
/* ---- 今の様子 → 音の大きさと高さ ----
   S：on 運転中・run エンジンが回る・sp 時速・ld 踏みこみ(0〜1)・kn 足回り・sf 地面・hp 馬力・el 電気の割合・k 砂・wd 中心・inn 車内・stop 停止・t 時計 */
function sndMix(N,S,at){const T=at==null?N.ac.currentTime:at,V=SND.vol,sq=v=>v*v,go=(p,v,s)=>sndTo(p,v,s||.12,T);
  go(N.all.gain,SND.on?sq(V.all)*1.5:0,.05);go(N.eng.gain,S.stop||!S.on?0:sq(V.eng)*2,.15);go(N.env.gain,S.stop?0:sq(V.env)*2,.3);go(N.ui.gain,sq(V.ui)*2,.03);
  // エンジン：大きいほど低い。速さと踏みこみで回転が上がる
  const v=Math.abs(S.sp),u=Math.min(1,v/Math.max(8,S.top)),rev=.62+.75*Math.pow(u,.7)+.28*S.ld,big=clamp(1.18-.075*Math.log2(1+S.hp/300),.68,1.18),run=S.run?1:0;
  go(N.dS.playbackRate,(N.rec.engine?.9+(rev-.62)*.6:rev)*big*TN.auEp,.22);go(N.dF.frequency,560+900*S.ld+900*u,.15);go(N.dG.gain,run*(1-S.el)*(.34+.22*S.ld+.14*u)*(N.rec.engine?SNDK.engine:1),.2);
  const wh=(90+330*u+70*S.ld)*big*TN.auEp;N.wO.forEach((o,i)=>go(o.frequency,wh*[1,1.503][i],.3));go(N.wG.gain,run*S.el*(.035+.05*u+.03*S.ld),.25);
  // 足回りと地面
  const trk=S.kn==='track'||S.kn==='tri'||S.kn==='bipedT',leg=S.kn==='leg'||S.kn==='lwalk'||S.kn==='biped',mv=Math.min(1,v/2.5),soft=S.sf===3||S.sf===4;
  go(N.tS.playbackRate,N.rec.track?clamp(.8+v/60,.8,1.3):clamp(.55+v/22,.5,1.7),.15);go(N.tF.frequency,(soft?1100:S.sf===0?3600:2600)+v*40,.2);go(N.tG.gain,trk?mv*(.1+.16*Math.min(1,v/25))*(soft?.6:1)*TN.auTr*(N.rec.track?SNDK.track:1):0,.12);
  go(N.rF.frequency,(S.sf===2?1300:S.sf===1?850:S.sf===0?600:420)+v*14,.2);go(N.rG.gain,(leg?.25:1)*mv*(.1+.3*Math.min(1,v/30))*(S.sf===2?1.3:1),.15);
  // 風と砂：ゆっくり強くなったり弱くなったりする。車内では小さくこもる
  const t=S.t,g=.5+.26*Math.sin(t*.43)+.16*Math.sin(t*1.07+1.3)+.08*Math.sin(t*2.3+.4),st=Math.max(S.k,S.wd*.7),q=S.inn?.35:1;
  go(N.vF.frequency,N.rec.wind?(1600+1800*g+3000*st)*(S.inn?.25:1):(210+170*g+260*st)*(S.inn?.6:1),.3);go(N.vG.gain,q*(.2+.26*g+.5*st*(.6+.6*g)+.1*u)*TN.auWn*(N.rec.wind?SNDK.wind:1),.3);
  go(N.hF.frequency,480+520*g+300*st,.35);go(N.hG.gain,q*(.05+.2*g*g+.45*st*g)*TN.auWn,.3);
  go(N.sG.gain,(S.inn?.12:1)*(S.k*(.2+.5*g)+(S.on&&S.sf===3?.035*g:0))*TN.auSa*(N.rec.sand?SNDK.sand:1),.25);}
/* ---- 毎コマ：様子を読む（1秒に約12回） ---- */
function sndState(){const on=DRIVE.on&&!CITYUI.open,S={on,run:false,sp:0,ld:0,kn:'track',sf:1,hp:300,top:20,el:0,k:WX.k,wd:WX.wd,inn:!DRIVE.on&&mode==='in',stop:!timeScale,t:performance.now()/1000};
  if(CITYUI.open){S.k*=.4;S.inn=true;}if(!on)return S;
  let hp=0,el=0;for(const e of engList()){const d=ENGINES[e.t];if(!d||d.bat||!engFueled(e))continue;const p=d.hp||20;hp+=p;if(SNDEL.test(d.kind))el+=p;}
  const M=mvState();S.run=hp>0;S.hp=Math.max(60,hp);S.el=hp?el/hp:0;S.kn=M.k;S.top=Math.max(6,M.v(1));S.sp=speedNow/MVW;S.sf=mvSurf(surfAt(VEH.x,VEH.z)).c;
  const [a,b]=driveInput(),q=lwInput(),busy=DEP.busy||VEH.tip;S.ld=busy?0:clamp(Math.max(Math.abs(a),Math.abs(b)*.6,Math.abs(q)*.7)*(.45+.45*(1-Math.min(1,S.sp/S.top)))+Math.max(0,(VEH._mv?VEH._mv.d:0)/30)*.5*(S.sp>.3?1:0),0,1);return S;}
const SNDEL=/^(motor|turbine|reactorS?)$/; // 爆発の音でなく、うなる音の機関
function sndHit(b,to,v,r){const N=SND.N,s=N.ac.createBufferSource(),g=N.ac.createGain();s.buffer=b;s.playbackRate.value=r||1;g.gain.value=v;s.connect(g);g.connect(to);s.start();}
let sndLeg=0;
function sndTick(now){const N=SND.N;if(!N||N.ac.state!=='running'||now-SND.t<80)return;const dt=Math.min(.3,(now-SND.t)/1000);SND.t=now;try{sndSwap(N);const S=sndState();sndMix(N,S);
    // 脚の足音：進んだ分だけ踏む（速くても1秒に5回まで）
    if(S.on&&!S.stop&&(S.kn==='leg'||S.kn==='lwalk'||S.kn==='biped')&&S.sp>.3&&!gaDust(1)/* 足が着いた瞬間に鳴らすのは js/gear-fx.js */){sndLeg+=dt*Math.min(5,1+S.sp*.22);if(sndLeg>=1){sndLeg%=1;const soft=S.sf>=3;sndHit(N.B.step,N.eng,(soft?.3:.45)*(.85+Math.random()*.3),clamp(1.15-.05*Math.log2(1+(STATS.weight||10)/10),.6,1.1)*(.95+Math.random()*.1));}}
  }catch(e){if(!SND.err){SND.err=e;console.error('音',e);}}}
/* ---- 始める：最初に押したとき。ほかの画面へ移ったら止める ---- */
function sndWake(){if(!SND.on)return;try{if(!SND.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;SND.ac=new A();}if(!SND.N&&SNDA)SND.N=sndBuild(SND.ac);if(SND.ac.state!=='running'&&!document.hidden)SND.ac.resume().catch(()=>{});}catch(e){SND.err=e;}}
for(const ev of ['pointerup','touchend','keydown','click'])addEventListener(ev,sndWake,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{const a=SND.ac;if(!a)return;if(document.hidden)a.suspend().catch(()=>{});else if(SND.on)a.resume().catch(()=>{});});
/* ---- ボタンの音 ---- 種類：tap 押す・ok 決める・back 閉じる・on／off 切り替え */
const SNDUI={tap:[[1500,.5,.012],[2600,.2,.006]],ok:[[880,.4,.05],[1320,.35,.08,.06]],back:[[760,.4,.04],[520,.35,.06,.04]]};
function sndUi(k){const N=SND.N;if(!SND.on||!N||N.ac.state!=='running')return;if(sndFx('click',N.ui,k==='tap'?.5:.6,k==='ok'?.86:k==='back'?1.18:1))return;const b=N.B['ui_'+k]||(N.B['ui_'+k]=sndBuf(N.ac,sndArr(.5,(d,n)=>{for(const [f,a,dc,at] of SNDUI[k])sndRing(d,n,at||0,f,a,dc);const R=rng(9);sndHiss(d,n,0,.25,.003,R,.8);})));sndHit(b,N.ui,k==='tap'?.28:.3);}
// 押しつづけるボタン（十字キー・カメラ）では鳴らさない
addEventListener('click',e=>{if(!e.isTrusted)return;const b=e.target.closest&&e.target.closest('button,.it');if(!b||b.disabled||b.closest('#dpad,#camFine,#viewbar'))return;const s=b.textContent.trim();sndUi(/^✕|閉じる|やめる|戻る/.test(s)?'back':/入る$|始め|出発|受ける|買う|売る|つくる|決める/.test(s)?'ok':'tap');});
/* ---- 音の小窓（≡ →「🔊 音」） ---- */
function sndPanel(show){let w=document.getElementById('sndBox');if(!w){w=document.createElement('div');w.id='sndBox';w.className='panel';w.style.cssText='position:fixed;top:58px;left:50%;margin-left:-160px;width:320px;max-width:94vw;z-index:61;padding:18px 16px 14px;display:none;font-size:14px';
    w.innerHTML='<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b style="flex:1;font-size:16px">🔊 音</b><button data-s="on" style="min-height:40px;min-width:92px"></button><button data-s="x" style="min-height:40px;min-width:44px">✕</button></div>'
      +[['all','全体の音量'],['eng','エンジン・足回り・射撃'],['env','風・砂・雷'],['ui','ボタンと扉']].map(([k,n])=>`<label style="display:block;margin-top:8px"><span style="display:flex"><span style="flex:1">${n}</span><b data-n="${k}"></b></span><input type="range" min="0" max="100" step="5" data-v="${k}" aria-label="${n}" style="width:100%;height:36px;margin:0;accent-color:#e8a040;touch-action:none"></label>`).join('')
      +'<div style="margin-top:8px;font-size:12px;color:var(--dim);line-height:1.5">音が出ないときは、iPad本体の音量と消音も見てください。</div>';
    document.body.appendChild(w);w.addEventListener('pointerdown',e=>e.stopPropagation());
    w.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;if(b.dataset.s==='x')sndPanel(false);else sndOn(!SND.on);});
    w.addEventListener('input',e=>{const k=e.target.dataset.v;if(!k)return;SND.vol[k]=e.target.value/100;sndSave();sndShow();});w.addEventListener('change',e=>{if(e.target.dataset.v==='ui'||e.target.dataset.v==='all')sndUi('ok');});}
  w.style.display=show?'block':'none';if(show)sndShow();}
function sndShow(){const w=document.getElementById('sndBox');if(w){const b=w.querySelector('[data-s=on]');b.textContent=SND.on?'音：オン':'音：オフ';b.classList.toggle('on',SND.on);for(const k in SND.vol){w.querySelector(`[data-v=${k}]`).value=Math.round(SND.vol[k]*100);w.querySelector(`[data-n=${k}]`).textContent=Math.round(SND.vol[k]*100)+'%';}}
  const m=document.getElementById('bSnd');if(m)m.textContent='🔊 音：'+(SND.on?'オン':'オフ')+'（音量）';}
function sndOn(v){SND.on=v;sndSave();sndShow();if(v)sndWake();else if(SND.ac)SND.ac.suspend().catch(()=>{});}
{WINS.push('sndBox');EDGEW.push('sndBox');WNAME.sndBox='音';const m=document.getElementById('topMenu'),b=document.createElement('button');b.id='bSnd';b.onclick=()=>sndPanel(true);m.insertBefore(b,m.lastElementChild);sndShow();
  const _w=wxTick;wxTick=function(){const r=_w.apply(this,arguments);sndTick(performance.now());return r;};}
afterLoad(()=>sndMake().then(o=>{SNDA=o;if(SND.ac&&!SND.N){try{SND.N=sndBuild(SND.ac);}catch(e){SND.err=e;}}}));

/* ---- 録ったような音（snd/）：Mirli の Stable Audio 3.0 SFX で作った（2026-12-22）。作った音は自分の物（Stability AI Community License IV(c)(iii)）。
   雷・射撃・扉の開け閉め・ボタン。エンジン・履帯・風・砂は Freesound の録音（CC0。決まり/旅と仕事と乗組員と音.md）。読めないときは鳴らさない（ボタンは計算の音に戻る）。 ---- */
const SNDB={},SNDFV='20261223';
function sndFLoad(ac){for(const k of ['click','thunder1','thunder2','cannon','hatch',...SNDLOOP]){if(SNDB[k])continue;SNDB[k]=1;
  fetch('snd/'+k+'.wav?v='+SNDFV).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(a=>new Promise((ok,ng)=>ac.decodeAudioData(a,ok,ng))).then(b=>{SNDB[k]=b;}).catch(e=>{SNDB[k]=-1;console.warn('音のファイル',k,e);});}}
// k の音を bus へ。v 大きさ・r 速さ（高さ）・t 遅れ（秒）・lp こもらせる高さ（Hz）。鳴らせたら true
function sndFx(k,bus,v,r,t,lp){const N=SND.N,b=SNDB[k];if(!SND.on||!N||N.ac.state!=='running'||!(b instanceof AudioBuffer))return false;
  const ac=N.ac,s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=r||1;g.gain.value=v;let o=s;
  if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f);o=f;}o.connect(g);g.connect(bus);s.start(ac.currentTime+(t||0));return true;}
for(const ev of ['pointerup','touchend','keydown','click'])addEventListener(ev,()=>{if(SND.ac)sndFLoad(SND.ac);},{capture:true,passive:true});
const sndOut=()=>{try{return DRIVE.on&&!(typeof CITYUI!=='undefined'&&CITYUI&&CITYUI.open);}catch(e){return false;}};
// 雷：光ってから、遠いほど遅れて小さく、こもって届く（本当の遅れは長すぎるので約3分の1）
{const _b=wxBolts;wxBolts=function(){const r=_b.apply(this,arguments);try{if(SND.N&&sndOut())for(const b of WX.B){if(b._snd)continue;b._snd=1;
    const e=Math.hypot(b.x-VEH.x,b.z-VEH.z),cl=!b.L.length,near=e<2600;
    const v=clamp(1.15-e/9500,.07,1)*(cl?.45:.9)*TN.auTh,lp=near?0:Math.max(260,7000*Math.exp(-e/2600));
    sndFx(near?'thunder2':'thunder1',SND.N.env,v,(cl?.8:1)*(.88+Math.random()*.2),Math.max(0,b.t-ANIMT)+Math.min(7,e/343*.33),lp);}}catch(e){}return r;};}
// 射撃（射撃の試験）：弾の種類で高さを変える。速い機関銃は鳴らしすぎない
{const SH={mg:[2.5,.35,.07],ac:[1.8,.45,.09],he:[1,.6,.15],rail:[1.35,.55,.15],missile:[.8,.5,.2],mortar:[.85,.55,.2]},last={};
  const _f=cbFireShot;cbFireShot=function(w,W_){const r=_f.apply(this,arguments);try{const k=W_&&W_.k;if(k!=='laser'&&SND.N){const h=SH[k]||SH.he,now=performance.now(),id=k+(arguments[7]?1:0);
      if(!last[id]||now-last[id]>h[2]*1000){last[id]=now;const sz=Math.pow(w.sk||1,.25);sndFx('cannon',SND.N.eng,h[1]*(arguments[7]?1:.65)*TN.auSh,clamp(h[0]/sz,.5,3)*(.95+Math.random()*.1),0,arguments[7]?0:5000);}}}catch(e){}return r;};}
// 扉・ハッチを押して開け閉めしたとき（乗組員が通るときの自動の開け閉めでは鳴らさない）
{const _t=tapDoor;tapDoor=function(){const b=new Map();for(const [k,o] of DOPEN)b.set(k,o.hold);const r=_t.apply(this,arguments);
    try{for(const [k,o] of DOPEN)if(b.get(k)!==o.hold&&(b.has(k)||o.hold)){sndFx('hatch',SND.N.ui,.55*TN.auDr,o.hold?1:.9);break;}}catch(e){}return r;};}
