'use strict';
/* ==== 撃てる範囲を見せる（作者が配置案1「車両のまわりに扇を出す」を選択 2026-12-28） ====
   ・工房で武器を選んでいる間、車両の足元に扇を出す。だいだい＝撃てる、斜線＝死角（向けられない側・自分の車体がじゃま・近すぎて下を向けられない）
   ・上下の角度は、砲から2本の線で出す。字は、角度と「何mから届くか」だけ
   ・扇の大きさは車両に合わせる。届き始める距離が扇より遠いときは、ふちの近くに寄せて描き、本当の距離を字で出す
   ・計算は、撃つときと同じ決まり（js/weapon-aim.js の waSpec・waDown、w.blk）を使う。だから見えた範囲と本当に撃てる範囲は同じになる */
const WFN={k:'',vs:null,ver:-1,t:0,M:null,T:[],on:false,ms:0,H:1.9}; // H＝近い側を決める相手の背の高さm（人くらい）
{
 // いま選んでいる武器の名前（cbAnalyze の key）
 const key=()=>{if(DRIVE.on||mode!=='out'||editMode!=='ext'||CB.building||typeof BU!=='undefined'&&BU.on)return'';if(selwS())return'w'+SELW.q;if(SELS&&SELS.wall){const q=SELS.wall,a=ARM[q.k]&&ARM[q.k].get(q.key);return a&&a.st==='sponson'?'sp'+q.k+':'+q.key:'';}if(SELE||SELS)return'';
   if(selbB()){const B=selbB();return BGWN[B.s]||cwBg(B)?'bg'+(B.id!=null?B.id:'k'+(300000+SELB.k)):'';}if(SELG)return SELG.kind==='arm'?'a'+((CFG.arms&&CFG.arms.P)||[]).findIndex(p=>p.i===SELG.i&&p.j===SELG.j):'';if(selSet.size!==1)return'';const id=[...selSet][0],o=items.find(q=>q.id===id);return(o&&ITEMS[o.t].cockpit?'cf':'i')+id;};
 const D=Math.PI/180;
 // 向き a で届き始める距離。Infinity＝その向きには撃てない
 function near(V,w,a){const d=[Math.cos(a),0,-Math.sin(a)],k=w.st.k;if(w.nrm){if(Math.abs(w.nrm[1])<.97&&v3.dot(d,w.nrm)<-.05)return Infinity;}else if(w.arc<Math.PI&&Math.abs(cbWrap(a-cbAng(w.base)))>w.arc)return Infinity;
   if(k==='mortar')return WAX.near;if(k==='missile')return 0;if(w.blk&&w.blk[cbBin(a)])return Infinity;const h=w.pos[1]-WFN.H;if(h<=0)return 0;const lo=waSpec(w)[0];if(lo>=0)return Infinity;let e=Math.max(lo,-80);while(e<-3&&waDown(V,w,a,e))e+=3;return h/Math.tan(-Math.min(e,-1)*D);}
 /* 重い車両では、自分の車体に当たるかを調べるのに時間がかかる。1コマに少しずつ調べ、済むまでは前の扇のまま（画面を止めない） */
 let J=null;function start(k){const V=cbMe(),w=V&&V.weaps.find(q=>q.key===k);J=null;if(!w){WFN.on=false;WFN.T=[];return;}if(WFN.sk!==k)WFN.on=false;WFN.sk=k;J={V,w,B:[],ms:0,t:performance.now()};}
 function work(){const t0=performance.now(),lim=clamp((t0-J.t)*.15,5,30);do J.B.push(near(J.V,J.w,(J.B.length+.5)/WBIN*Math.PI*2));while(J.B.length<WBIN&&performance.now()-t0<lim);J.t=t0;WFN.ms=Math.max(J.ms,performance.now()-t0);J.ms=WFN.ms;if(J.B.length===WBIN){const j=J;J=null;make(j);}}
 function make({V,w,B}){WFN.T=[];const t0=performance.now(),P=[],o=w.pos,Y=.05;
   const R=Math.max(7,...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>Math.hypot(a*V.hl-o[0],b*V.hw-o[2])+4)),rr=d=>d<=R*.78?d:R*(.78+.14*Math.min(1,(d-R*.78)/80));
   const at=(a,r,y)=>[o[0]+Math.cos(a)*r,y||Y,o[2]-Math.sin(a)*r],cell=(a,b,r,s,c,y)=>{const q=[at(a,r,y),at(b,r,y),at(b,s,y),at(a,s,y)];P.push([q,c]);};
   const N=144,da=Math.PI*2/N,st=Math.max(.7,R/13),dead=(x,z)=>{const d=Math.hypot(x,z),q=B[cbBin(Math.atan2(-z,x))];return d<R&&d<(q===Infinity?R:rr(q));};
   for(let i=0;i<N;i++){const a=i*da,b=a+da,n=B[Math.floor(i/N*WBIN)],r=n===Infinity?R:rr(n);if(r<R)cell(a,b,r,R,'#f0962e');if(r>.01){cell(a,b,0,r,'#a89c8a');}
     cell(a,b,R,R+.12,'#241c15');if(r<R&&r>.01)cell(a,b,r-.06,r+.06,'#241c15',Y+.02);}
   // 斜線：同じ向きの平行な線で、死角の中だけに引く
  for(let c=-R+st/2,h=st*.17,u=Math.SQRT1_2,e=R/60;c<R;c+=st){let s0=null;for(let t=-R;t<=R+e;t+=e){const on=t<=R&&dead((t-c)*u,(t+c)*u);if(on&&s0==null)s0=t;else if(!on&&s0!=null){const p=(t,c)=>[o[0]+(t-c)*u,Y+.015,o[2]+(t+c)*u];P.push([[p(s0,c-h),p(t,c-h),p(t,c+h),p(s0,c+h)],'#241c15']);s0=null;}}}
  const F=P.map(([v,c])=>({v,n:[0,1,0],c:hx(c),s:1,fc:v[0].map((x,i)=>(x+v[2][i])/2)})),G=[Object.assign(partOf(F),{em:1})];
   // 上下の線と字
   const f=w.nrm?w.fwd:w.base,fa=Math.abs(f[0])+Math.abs(f[2])>.1&&!(w.nrm&&Math.abs(w.nrm[1])<.5)?cbAng(f):w.nrm&&Math.hypot(w.nrm[0],w.nrm[2])>.1?cbAng(w.nrm):cbAng(w.base),s=waSpec(w),y0=w.my!=null?w.my:o[1];
   if(w.st.k!=='mortar'&&w.st.k!=='missile')for(const[e,n]of[[s[1],'上 '+Math.round(s[1])+'°'],[s[0],'下 '+Math.round(-s[0])+'°']]){const l=Math.min(R*.95,e<0?(y0-.1)/Math.sin(-e*D):1e9),c=Math.cos(e*D)*l,q=[o[0]+Math.cos(fa)*c,y0+Math.sin(e*D)*l,o[2]-Math.sin(fa)*c],p=beamPart([o[0],y0,o[2]],q,Math.max(.05,R/180),'#fff1d2');p.em=1;G.push(p);WFN.T.push([q,n]);}
   // 届き始める距離：正面に近い、撃てる向きに出す
   let best=null;for(let b=0;b<WBIN;b++){const a=(b+.5)/WBIN*Math.PI*2,g=Math.abs(cbWrap(a-fa-.5));if(B[b]<Infinity&&(!best||g<best.g))best={g,a,n:B[b]};}
   if(!best)WFN.T.push([at(fa,R*.6),'どこにも撃てない']);else if(best.n>V.hw+1)WFN.T.push([at(best.a,(rr(best.n)+R)/2),Math.round(best.n)+'mから届く']);
   WFN.M=fillMesh(WFN.M||mkMesh(),G,{});WFN.on=true;WFN.near=B;WFN.R=R;WFN.mk=performance.now()-t0;}
 function tick(){const k=key(),t=performance.now();if(!k){WFN.on=false;WFN.k='';J=null;return;}if(k===WFN.k&&WFN.vs===VS&&WFN.ver===CB.ver){if(J)try{work();}catch(e){J=null;WFN.on=false;console.warn('撃てる範囲',e);}return;}if(k===WFN.k&&(t-WFN.t<250||typeof sgrab!=='undefined'&&sgrab))return;/* 動かしている間は、作り直しを待つ */WFN.k=k;WFN.vs=VS;WFN.ver=CB.ver;WFN.t=t;try{start(k);}catch(e){WFN.on=false;console.warn('撃てる範囲',e);}}
 /* ---- 字 ---- 実物の上に置く。棚や小窓の下に回り、押すのをじゃましない */
 const box=document.createElement('div');box.id='wfT';box.setAttribute('aria-hidden','true');document.body.append(box);const st=document.createElement('style');st.textContent='#wfT{position:fixed;inset:0;z-index:2;pointer-events:none;overflow:hidden}#wfT b{position:absolute;left:0;top:0;padding:2px 8px;border-radius:4px;background:#1b1410;color:#fff1d2;font-size:15px;line-height:21px;font-weight:700;white-space:nowrap}';document.head.append(st);
 const toS=p=>{const d=v3.sub([p[0],p[1]+(VT.bob||0),p[2]],eye),z=v3.dot(d,FW);return z<.1?null:[CW/2-SCX+focal*v3.dot(d,RT)/z,CH/2-focal*v3.dot(d,UP)/z];};
 function label(){const n=WFN.on?WFN.T.length:0;while(box.children.length<n)box.append(document.createElement('b'));const used=[],PR=n?['pal','bpE'].map(i=>document.getElementById(i)).filter(Boolean).map(e=>e.getBoundingClientRect()):[];[...box.children].forEach((e,i)=>{const q=i<n&&toS(WFN.T[i][0]);if(!q||q[0]<0||q[0]>CW||q[1]<0||q[1]>CH){if(e.style.display!=='none')e.style.display='none';return;}
   if(e.textContent!==WFN.T[i][1])e.textContent=WFN.T[i][1];e.style.display='';const w=e.textContent.length*13+18;let x=clamp(q[0]+6,4,CW-w-4),y=clamp(q[1]-12,4,CH-30);for(const u of used)if(Math.abs(u[0]-x)<Math.max(w,u[2])&&Math.abs(u[1]-y)<27)y=u[1]+27;for(const p of PR)if(p.width&&p.left>CW/3&&x+w>p.left&&x<p.right&&y+24>p.top&&y<p.bottom)x=p.left-w-6;else if(p.width>CW*.6&&y+24>p.top&&y<p.bottom)y=p.top-30-27*used.length;/* 棚と小窓には重ねない */used.push([x,y,w]);e.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;});}
 {const _d=drawVehBody;drawVehBody=function(sky,t,main){const r=_d.apply(this,arguments);if(main&&!CBREC&&!THUMBING&&WFN.on&&!DRIVE.on)drawMesh(WFN.M,MODEL_ID,{alpha:.72,noLines:true});return r;};
  const _f=frame;frame=function(){if(!THUMBING)tick();const r=_f.apply(this,arguments);if(!THUMBING)label();return r;};}
}
