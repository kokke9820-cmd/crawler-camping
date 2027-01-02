'use strict';
/* ==== 弾薬庫の置き場所を選ぶ画面（作者の選択 2026-12-31：配置案1「車両の上の印を押して選ぶ」） ====
   ・入口は「エンジン」のタブのボタン（作者の指示 2026-12-31）。同じタブの「細かく」の一覧からも開ける。一覧に出すのは js/build-pad.js の catList、枠の中身はここの ammoBox
   ・開いている間、車両の上に置き場所の印が出る。押すと、いちばん多い所から弾薬庫が1つそこへ移る。もう移す物が無いときは、そこの説明だけを見せる
   ・押した所の「弾が入る面」を、車両の上に赤く重ねて見せる
   ・部品の形は変わらないので、車両を組み立て直さない（CB.ver だけ進める）
   感覚重視：何度も触る組み立て画面なので、飾らない */
const AMU={box:null,k:'top',mk:null,s:'',n:null};
const AMUT={top:[3,1,'上の武器を失う','正面のほかから当たる'],rear:[2,2,'傷みと、エンジンの故障','後ろと、横の後ろ寄りから当たる'],mid:[2,2,'傷みと、上下の持ち場の故障','横の、階の境の高さで当たる'],low:[1,3,'全部をここに積むと大破','横の低い所から当たる']};
const ammoMenu=()=>{if(editMode!=='ext'||palTab.ext!=='エンジン'||CFG.tb||CFG.bldg||BASEM_())return false;const V=cbMe();return!!V&&!!V.am&&ammoNum(V)>0;},BASEM_=()=>document.body.classList.contains('basing');
const ammoShown=()=>!!AMU.box&&AMU.box.isConnected&&document.body.classList.contains('bp')&&!DRIVE.on&&AMU.box.getClientRects().length>0;
const AMSH='<svg viewBox="-12 -20 24 42" aria-hidden="true"><path d="M-7 14V-4C-7-11-3-16 0-19C3-16 7-11 7-4V14ZM-8 17H8V21H-8Z"/></svg>';
// エンジンのタブのボタン。押すと、選んでいる物を外して、置き場所の画面を開く
ammoBtn=()=>{if(CFG.tb||CFG.bldg)return'';const V=cbMe(),n=V&&V.am?ammoNum(V):0;return`<button class="it" data-keep="1" data-ammo="1"${n?'':' disabled style="opacity:.5"'}><svg width="20" height="26" viewBox="-12 -20 24 42"><path fill="currentColor" d="M-7 14V-4C-7-11-3-16 0-19C3-16 7-11 7-4V14ZM-8 17H8V21H-8Z"/></svg>弾薬庫<small>${n?`${n}つ・置き場所`:'弾を撃つ武器を積むと選べる'}</small></button>`;};
function ammoOpen(){if(tool!=='select')pickTool('select');selSet.clear();selRect=null;switchTab('エンジン');showSel();BPAD.cf='am';ADJ.open=true;ADJ.auto=false;adjSave();buildPalette();}
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-ammo]')){e.stopPropagation();ammoOpen();}},true);
// 押した所へ、いちばん多い所から1つ移す
function ammoMove(k){const V=cbMe();if(!V)return;AMU.k=k;const o=ammoSet(V),N=ammoNum(V);if(o[k]<N){if(!editable()){toast('改造は都市の中でだけできます');ammoDraw();return;}
    const f=Object.keys(o).filter(q=>q!==k&&o[q]>0).sort((a,b)=>o[b]-o[a]||(a===AMMO.def?-1:b===AMMO.def?1:0))[0];pushHist();o[f]--;o[k]++;const A=[];for(const q in o)for(let i=0;i<o[q];i++)A.push(q);
    if(A.every(q=>q===AMMO.def))delete CFG.ammo;else CFG.ammo=A;CB.ver=(CB.ver||0)+1;save();}
  ammoDraw();}
function ammoBox(){if(!AMU.box){const d=AMU.box=document.createElement('div');d.id='amBox';}
  const V=cbMe(),o=ammoSet(V);if(!AMU.op){AMU.op=1;AMU.k=Object.keys(o).sort((a,b)=>o[b]-o[a])[0];}AMU.s='';setTimeout(ammoDraw,0);return AMU.box;}
function ammoDraw(){const d=AMU.box;if(!d)return;const V=cbMe();if(!V)return;const o=ammoSet(V),N=ammoNum(V),s=JSON.stringify([o,AMU.k,V.am.fl.length]);if(s===AMU.s)return;AMU.s=s;if(!ammoCan(V,AMU.k))AMU.k=AMMO.def;const t=AMUT[AMU.k],br=n=>`<i>${[0,1,2].map(i=>`<u class="${i<n?'f':''}"></u>`).join('')}</i>`;
  d.innerHTML=`<p>${N>1?'車両の印を押すと、弾薬庫が1つ移ります':'車両の印を押すと、弾薬庫が移ります'}</p><b>${AMMO.P[AMU.k].n}<em>${o[AMU.k]}／${N}</em></b><div><span>当たりやすさ</span>${br(t[0])}<span>爆発</span>${br(t[1])}</div><p>${t[2]}<br><span class="r">赤い所</span>：${t[3]}</p>`;
  for(const k in AMMO.P){const b=AMU.mk[k];b.querySelector('em').textContent=o[k];b.classList.toggle('has',o[k]>0);b.classList.toggle('sel',k===AMU.k);b.setAttribute('aria-label',`${AMMO.P[k].n}に弾薬庫を移す。今は${o[k]}`);}
  ammoPlace();}
// 印の元の場所（車両の中の座標）
const ammoAt=(V,k)=>{const f=V.front;return k==='top'?[-.4*V.hl*f,V.H+.2,0]:k==='rear'?[-V.hl*f,(V.FY+V.H)/2,0]:k==='mid'?[.45*V.hl*f,V.am.fl[0],0]:[0,V.FY+.2,0];};
// 弾が入る面：[4つの角, 外向き]
function ammoFaces(V,k){const f=V.front,h=V.hl,w=V.hw,L=[],side=(x0,x1,y0,y1)=>{for(const s of[-1,1])L.push([[[x0,y0,s*w],[x1,y0,s*w],[x1,y1,s*w],[x0,y1,s*w]],[0,0,s]]);},back=()=>L.push([[[-h*f,V.FY,-w],[-h*f,V.FY,w],[-h*f,V.H,w],[-h*f,V.H,-w]],[-f,0,0]]);
  if(k==='top'){L.push([[[-h,V.H,-w],[h,V.H,-w],[h,V.H,w],[-h,V.H,w]],[0,1,0]]);side(-h,h,V.FY,V.H);back();}
  else if(k==='rear'){back();side(-h*f,h*f*(-1+2*AMMO.tail),V.FY,V.H);}
  else if(k==='mid')for(const y of V.am.fl)side(-h,h,Math.max(V.FY,y-AMMO.band),Math.min(V.H,y+AMMO.band));
  else side(-.6*h,.6*h,V.lgs?V.FY:.15,V.FY+(V.H-V.FY)*.5);return L;}
function ammoPlace(){const on=ammoShown(),B=AMU.mk;if(!B)return;document.body.classList.toggle('amO',on);if(!on){AMU.op=0;for(const k in B)B[k].style.display='none';return;}
  const V=cbMe();if(!V)return;const R=q=>{const e=typeof q==='string'?document.getElementById(q):q;const c=e&&e.getClientRects().length?e.getBoundingClientRect():null;return c&&c.width>4&&getComputedStyle(e).visibility!=='hidden'?c:null;};
  const fw=R('bpFw'),pal=R('pal'),land=document.body.classList.contains('land')||document.body.classList.contains('short'),M=[];
  const x0=((R('bpS')||{right:0}).right<innerWidth/2?(R('bpS')||{right:0}).right:0)+34,x1=(land&&pal&&pal.width<innerWidth*.7&&pal.left>innerWidth/3?pal.left:innerWidth)-40,y0=(R('top')||{bottom:56}).bottom+32,y1=innerHeight-(land?40:Math.max(40,innerHeight-(R('bpM')||{top:innerHeight}).top+60));
  const hit=['bpFw','bpX','bpU','bpM','bpMi','bpH','bpE','bpR','plW','vpW','toast'].map(R).filter(Boolean);
  for(const k in B){if(!ammoCan(V,k)){B[k].style.display='none';continue;}const s=projPt(vtx(ammoAt(V,k)));if(!s){B[k].style.display='none';continue;}M.push({k,ax:s[0],ay:s[1]});}
  for(const m of M){m.x=clamp(m.ax,x0,x1);m.y=clamp(m.ay,y0,y1);}
  // 印どうし・ほかの小窓に重ならない所まで離す（印は 60×72）
  const W=68,H=76,bad=(x,y,m)=>hit.some(q=>x+W/2>q.left&&x-W/2<q.right&&y+H-28>q.top&&y-28<q.bottom)||M.some(q=>q.ok&&q!==m&&Math.abs(q.x-x)<W&&Math.abs(q.y-y)<H);
  for(const m of M){let b=null;for(let d=0;d<700&&!b;d+=12)for(let a=0;a<(d?16:1);a++){const x=m.x+Math.cos(a*Math.PI/8)*d,y=m.y+Math.sin(a*Math.PI/8)*d;if(x<x0||x>x1||y<y0||y>y1||bad(x,y,m))continue;b=[x,y];break;}if(b){m.x=b[0];m.y=b[1];}m.ok=1;const e=B[m.k];e.style.display='flex';e.style.transform=`translate(${Math.round(m.x-30)}px,${Math.round(m.y-26)}px)`;}
  AMU.M=M;}
// 車台だけの場面なので、車体の大きさと階の境を線で見せる
function ammoWire(V){const h=V.hl,w=V.hw,ys=[V.FY,...V.am.fl,V.H],q=(a,b)=>{const p=projPt(vtx(a)),r=projPt(vtx(b));if(!p||!r)return;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...r);ctx.stroke();};ctx.lineWidth=1.5;ctx.strokeStyle='rgba(241,230,212,.45)';
  for(const y of ys){const P=[[-h,y,-w],[h,y,-w],[h,y,w],[-h,y,w]];P.forEach((p,i)=>q(p,P[(i+1)%4]));}for(const x of[-h,h])for(const z of[-w,w])q([x,V.FY,z],[x,V.H,z]);}
function ammoRed(){if(!ammoShown())return;const V=cbMe();if(!V||!V.am)return;ctx.save();ammoWire(V);for(const[P,n]of ammoFaces(V,AMU.k)){const c=[0,1,2].map(i=>(P[0][i]+P[2][i])/2),v=vtx(c);if((eye[0]-v[0])*n[0]+(eye[1]-v[1])*n[1]+(eye[2]-v[2])*n[2]<=0)continue;const S=P.map(p=>projPt(vtx(p)));if(S.some(s=>!s))continue;
    ctx.beginPath();S.forEach((s,i)=>i?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1]));ctx.closePath();ctx.fillStyle='rgba(255,70,40,.24)';ctx.fill();ctx.lineWidth=2;ctx.setLineDash([8,6]);ctx.strokeStyle='rgba(255,110,80,.9)';ctx.stroke();}
  ctx.setLineDash([]);for(const m of AMU.M||[]){if(Math.hypot(m.x-m.ax,m.y-m.ay)<24)continue;const p=[m.x,m.y],q=[m.ax,m.ay];for(const[c,w]of[['#12100e',5],['#f1e6d4',2]]){ctx.strokeStyle=ctx.fillStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();ctx.beginPath();ctx.arc(q[0],q[1],w+2,0,7);ctx.fill();}}
  ctx.restore();}
{const _o=drawOverlay;drawOverlay=function(){const r=_o.apply(this,arguments);if(AMU.mk)try{if(ammoShown()||AMU.op){ammoDraw();ammoPlace();ammoRed();}}catch(e){if(!AMU.er){AMU.er=1;console.error('弾薬庫の印',e);}}return r;};}
afterLoad(()=>{const st=document.createElement('style');st.textContent=`
.amM{display:none;position:fixed;left:0;top:0;z-index:4;width:60px;flex-direction:column;align-items:center;gap:2px;padding:0;border:0;background:none;color:#f1e6d4;font:700 13px/1.25 inherit;font-family:inherit;touch-action:manipulation;cursor:pointer}
.amM i{position:relative;box-sizing:border-box;width:52px;height:52px;border-radius:50%;background:#1e1b18;border:2px solid #8a7c68;display:flex;align-items:center;justify-content:center}.amM svg{width:17px;height:30px;fill:none;stroke:#b8aa94;stroke-width:2}.amM.has i{border-color:#f1e6d4}.amM.has svg{fill:#f1e6d4;stroke:none}.amM.sel i{background:var(--ac);border-color:#2a1a08}.amM.sel svg{stroke:#2a1a08}.amM.sel.has svg{fill:#2a1a08}
.amM em{position:absolute;right:-7px;top:-5px;min-width:22px;height:22px;box-sizing:border-box;padding:0 4px;border-radius:11px;background:#f1e6d4;color:#1b1917;font:700 14px/22px inherit;font-family:inherit;font-style:normal;text-align:center}.amM:not(.has) em{display:none}.amM span{background:#1e1b18;border-radius:4px;padding:1px 5px;white-space:nowrap}
#amBox{font-size:14px;line-height:1.5;padding:2px 4px}#amBox p{margin:0}#amBox>b{display:flex;justify-content:space-between;font-size:17px;margin:3px 0 0}#amBox>b em{font-style:normal}#amBox>div{display:flex;align-items:center;gap:8px;min-height:24px}#amBox>div i+span{margin-left:8px}#amBox i{display:flex;gap:4px}#amBox u{display:block;width:18px;height:12px;border:1px solid #8a7c68;background:#0f0e0c}#amBox u.f{background:#f1e6d4;border-color:#f1e6d4}#amBox .r{color:#ff8a6c}#amBox>div span{white-space:nowrap}
/* スマホ：車両が見えるように、開いている間だけ、使わない十字と部品一覧を隠す */
@media (max-height:500px){#amBox>div{gap:5px!important}#amBox>div i+span{margin-left:2px!important}#amBox u{width:12px}#amBox i{gap:2px}}
@media (max-width:560px),(max-height:500px){body.amO.bp #plW{display:none!important}body.amO.bp #bpP,body.amO.bp #bpT,body.amO.bp #bpT *,body.amO.bp #bpR{visibility:hidden!important}}`;document.head.append(st);
  AMU.mk={};for(const k in AMMO.P){const b=document.createElement('button');b.type='button';b.className='amM';b.innerHTML=`<i>${AMSH}<em></em></i><span>${AMMO.P[k].n}</span>`;b.onclick=e=>{e.stopPropagation();ammoMove(k);};document.body.append(b);AMU.mk[k]=b;}
  setInterval(()=>{if(AMU.op&&!ammoShown())ammoPlace();},200);});
