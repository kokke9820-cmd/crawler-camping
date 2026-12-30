'use strict';
/* ==== ルーメで核融合炉を建造する画面 ==== 作者の決定 2026-12-30「炉の部品は集めてルーメで完全な形に建造できます。」。配置案1「組み上がっていく炉を見る」を作者が選択（決まり/UI_RULES.md の決定の記録）
   ・遺跡の部品（INV.reacP、js/ruin-reac.js）を少しずつ預ける。預けた量は ECO.rcb（t）。そろってお金を払うと、超小型核融合炉（INV.reacS）が1基、積荷に入る
   ・要る量とお金は js/price.js の PX.reac（仮の数）
   ・真ん中の炉は、車両に載せる物と同じ形を、台・容器・発電の胴・放熱の板の4つに分けた物。まだの所はうすく見せる */
const RCB={el:null,M:null,f:null,at:null,an:0,done:0,ask:0,towns:['ルーメ']},rcbN=4;
const rcbHas=()=>ECO&&ECO.rcb||0,rcbT=v=>(Math.round(v*10)/10)+'t',rcbStep=v=>Math.min(rcbN,Math.floor(v/PX.reac.t*rcbN+1e-6));
function rcbMesh(){if(RCB.M)return RCB.M;const D=ENGINES.reactorS,G=[[],[],[],[]],l=D.w/2-.08,w=D.d/2-.05;EGX.reactorS(ckOn(p=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],f=v=>{for(let i=0;i<3;i++){b[i]=Math.min(b[i],v[i]);b[i+3]=Math.max(b[i+3],v[i]);}};for(const q of p.faces)if(q.v)q.v.forEach(f);
  const x=(b[0]+b[3])/2,z=(b[2]+b[5])/2;G[b[4]<.12||Math.abs(x)>l-.08&&Math.abs(z)>w-.09?0:x<.0?1:x<.52?2:3].push(p);return 0;},p=>p,1),{l,w,H:D.h},D);return RCB.M=G.map(P=>fillMesh(mkMesh(),P,{}));}
/* ---- 炉の絵 ---- 画面の外の枠に描いて、絵として写す（やり方は js/suit-ui.js の suShot と同じ） */
function rcbShot(cv,n,drop){const w=cv.width,h=cv.height,V=RCB.f||(RCB.f={rb:[]}),M=rcbMesh(),fb0=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),cc=gl.getParameter(gl.COLOR_CLEAR_VALUE),df=gl.getParameter(gl.DEPTH_FUNC),sv=[];
 if(V.w!==w||V.h!==h){for(const q of['f0','f1'])if(V[q])gl.deleteFramebuffer(V[q]);V.rb.splice(0).forEach(r=>gl.deleteRenderbuffer(r));const rb=(fm,ms)=>{const r=gl.createRenderbuffer();V.rb.push(r);gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,fm,w,h);return r;},fb=ms=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb(gl.RGBA8,ms));if(ms)gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb(gl.DEPTH_COMPONENT24,ms));return f;};V.f0=fb(4);V.f1=fb(0);V.w=w;V.h=h;}
 for(const q of['uVP','uLand','uFogOn','uLight','uEye','uClip','uLD','uNight'])if(PM.u[q])sv.push([q,gl.getUniform(PM.p,PM.u[q])]);
 const f=.3,asp=w/h,t=1/Math.tan(f/2),d=Math.max(.68,1.14/asp)*t,Y=.33,p=.3,e=[0,Y+d*Math.sin(p),d*Math.cos(p)],c=Math.cos(p),s=Math.sin(p),zn=.5,zf=d+4;
 const VW=new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,-(e[1]*c-e[2]*s),-(e[1]*s+e[2]*c),1]),PR=new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(zf+zn)/(zn-zf),-1, 0,0,2*zf*zn/(zn-zf),0]);
 gl.bindFramebuffer(gl.FRAMEBUFFER,V.f0);gl.viewport(0,0,w,h);gl.clearColor(.243,.224,.2,1);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const set=(q,...v)=>{if(PM.u[q])gl['uniform'+v.length+'f'](PM.u[q],...v);};gl.useProgram(PM.p);gl.uniformMatrix4fv(PM.u.uVP,false,M4.mul(PR,VW));set('uLight',1.25,1.22,1.16);set('uEye',...e);set('uLD',.35,.7,.62);set('uLand',0);set('uFogOn',0);set('uClip',0);set('uNight',0);
 const R=M4.ry(-.42);for(let i=0;i<n;i++)drawMesh(M[i],i===n-1&&drop?M4.mul(M4.tr(0,drop,0),R):R,{noLines:1,alpha:1});
 for(let i=n;i<rcbN;i++){gl.colorMask(false,false,false,false);drawMesh(M[i],R,{noLines:1,alpha:1});gl.colorMask(true,true,true,true);drawMesh(M[i],R,{noLines:1,alpha:.2,tint:[.82,.76,.66,.75]});}
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,V.f0);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,V.f1);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,V.f1);const px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb0);gl.viewport(...vp);gl.clearColor(...cc);gl.depthFunc(df);gl.useProgram(PM.p);for(const[q,v]of sv){const u=PM.u[q];if(q==='uVP')gl.uniformMatrix4fv(u,false,v);else if(v.length===3)gl.uniform3fv(u,v);else if(v.length==null)gl.uniform1f(u,v);}
 for(let i=3;i<px.length;i+=4)px[i]=255;const g=cv.getContext('2d'),im=g.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(px.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);g.putImageData(im,0,0);}
function rcbPic(drop){const cv=RCB.el.querySelector('canvas'),b=cv.parentElement.getBoundingClientRect(),q=Math.min(1.5,devicePixelRatio||1),w=Math.round(b.width*q),h=Math.round(b.height*q);if(w<20||h<20||!gl)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}rcbShot(cv,RCB.done?rcbN:rcbStep(rcbHas()),drop||0);}
/* ---- 画面 ---- */
function rcbCss(){const s=document.createElement('style');s.textContent=`
#rcbw{position:fixed;inset:0;z-index:56;display:none;background:#3e3933;color:#f4ead6;font-size:16px;line-height:1.5}
#rcbw .bd{height:100%;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(120px,1fr) auto auto;box-sizing:border-box}
#rcbw .hd{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:10px 20px;background:#2c241d;border-bottom:3px solid #14100c}#rcbw .hd b{font-size:20px}#rcbw .hd span b{color:#ffe08a;font-size:18px}
#rcbw .pi{position:relative;min-height:0;overflow:hidden}#rcbw canvas{position:absolute;inset:0;width:100%;height:100%}
#rcbw .mi{padding:4px 20px 12px;text-align:center}#rcbw .ba{display:grid;grid-template-columns:repeat(${rcbN},1fr);gap:8px;max-width:520px;margin:0 auto 8px}#rcbw .ba i{height:16px;background:linear-gradient(90deg,#f0a83c var(--v),#1c1712 var(--v));border:2px solid #14100c}
#rcbw .mi b{font-size:19px}#rcbw .tx{min-height:50px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap}#rcbw .wh{min-height:24px;color:#e0cfb2}
#rcbw .fo{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);gap:12px;padding:12px 20px max(14px,env(safe-area-inset-bottom));background:#2c241d;border-top:3px solid #14100c}
#rcbw button{font-family:inherit;color:inherit;margin:0;border-radius:0;touch-action:manipulation;min-height:52px;padding:6px 16px;border:3px solid #14100c;background:#4a3f34;font-size:17px;font-weight:700;line-height:1.3}#rcbw button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}
#rcbw button.go{background:#f0a83c;color:#1c1712}#rcbw button:disabled{background:repeating-linear-gradient(135deg,#352d25 0 6px,#2c241d 6px 12px);color:#b3a68f}#rcbw button small{display:block;font-size:13px;font-weight:400}#rcbw .bk{min-height:44px;font-size:15px;padding:4px 14px;margin-left:12px;font-weight:400}
@media(max-width:560px){#rcbw .hd{padding:10px 12px;white-space:nowrap;font-size:14px}#rcbw .hd b,#rcbw .hd span b{font-size:15px}#rcbw .fo{grid-template-columns:1fr 1fr;padding:10px 12px}#rcbw .fo .bu{grid-column:1/3;grid-row:1}}`;document.head.appendChild(s);}
function rcbDraw(drop){const E=RCB.el,$=q=>E.querySelector(q),P=PX.reac,h=RCB.done?P.t:rcbHas(),mine=INV.reacP||0,left=P.t-h,full=left<1e-6,room=capLeft('reacS')>=1,one=P.t/rcbN,no=!full?'':CR<P.cr?'お金が足りません':!room?`鉱石箱・ホッパーに、${ENGINES.reactorS.wt}tの空きが要ります`:'';
 $('.hd').innerHTML=`<b>${CITYUI.city.name}　核融合炉の建造</b><span>所持金 <b>${Math.floor(CR).toLocaleString()}</b> Cr</span>`;
 $('.ba').innerHTML=Array.from({length:rcbN},(_,i)=>`<i style="--v:${Math.round(clamp(h/one-i,0,1)*100)}%"></i>`).join('');
 $('.tx').innerHTML=RCB.done?'<b>超小型核融合炉ができました</b>':`<b>部品 ${rcbT(h)} ／ ${rcbT(P.t)}</b>${full?'':`　あと${Math.ceil(left/RUR.part-1e-6)}か所分`}${h>.001?'<button class="bk">引き取る</button>':''}`;
 $('.wh').textContent=RCB.done?'積荷に入れました。工房の「エンジン」で車両に載せるか、街の「交易」で売れます':no||(full?'部品がそろいました':mine>.001?`積んでいる部品 ${rcbT(mine)}`:'部品は、炉の跡がある遺跡で見つかります');
 const a=$('.pu'),b=$('.bu');a.disabled=!(mine>.001)||full&&!RCB.done;a.className='pu'+(a.disabled?'':' go');a.innerHTML='部品を預ける';
 b.disabled=RCB.done||!full||!!no;b.className='bu'+(b.disabled?'':' go');b.innerHTML=RCB.ask&&!b.disabled?`もう一度押すと建造<small>${P.cr.toLocaleString()} Cr 払います</small>`:`建造する<small>${P.cr.toLocaleString()} Cr</small>`;
 const k=$('.bk');if(k)k.onclick=rcbBack;rcbPic(drop);}
function rcbPut(){const P=PX.reac;if(RCB.done)RCB.done=0;const h=rcbHas(),n=Math.min(INV.reacP||0,P.t-h);if(!(n>1e-6))return;const s=rcbStep(h);INV.reacP-=n;if(INV.reacP<.001)delete INV.reacP;ECO.rcb=h+n;RCB.ask=0;saveInv();ecSave();
 if(rcbStep(ECO.rcb)>s){clearTimeout(RCB.an);const t0=performance.now(),f=()=>{const p=(performance.now()-t0)/450;if(RCB.el.style.display==='none')return;if(p<1){rcbPic(.5*(1-p)*(1-p));RCB.an=setTimeout(f,30);}else rcbPic();};rcbDraw(.5);RCB.an=setTimeout(f,30);}else rcbDraw();}
// 預けた部品を、積める分だけ引き取る
function rcbBack(){const n=Math.min(rcbHas(),Math.max(0,capLeft('reacP')));if(!(n>1e-6)){toast('鉱石箱・ホッパーに空きがありません');return;}clearTimeout(RCB.an);INV.reacP=(INV.reacP||0)+n;ECO.rcb-=n;if(ECO.rcb<.001)delete ECO.rcb;RCB.ask=0;saveInv();ecSave();rcbDraw();}
function rcbMake(){const P=PX.reac;if(RCB.done||rcbHas()<P.t-1e-6||CR<P.cr||capLeft('reacS')<1)return;if(!RCB.ask){RCB.ask=1;rcbDraw();return;}clearTimeout(RCB.an);RCB.ask=0;CR-=P.cr;delete ECO.rcb;INV.reacS=(INV.reacS||0)+1;RCB.done=1;saveCr();saveInv();ecSave();rcbDraw();}
function rcbOpen(){if(!RCB.el){rcbCss();const e=RCB.el=document.createElement('div');e.id='rcbw';e.innerHTML='<div class="bd"><div class="hd"></div><div class="pi"><canvas role="img" aria-label="組み立て中の核融合炉"></canvas></div><div class="mi"><div class="ba"></div><div class="tx"></div><div class="wh"></div></div><div class="fo"><button class="cl">◀ 戻る</button><button class="pu"></button><button class="bu"></button></div></div>';document.body.appendChild(e);
  e.querySelector('.cl').onclick=rcbClose;e.querySelector('.pu').onclick=rcbPut;e.querySelector('.bu').onclick=rcbMake;addEventListener('resize',()=>{if(RCB.el.style.display==='block')rcbPic();});}
 RCB.done=RCB.ask=0;RCB.el.style.display='block';rcbDraw();}
function rcbClose(){clearTimeout(RCB.an);RCB.el.style.display='none';RCB.done=RCB.ask=0;renderCity();}
/* ---- 街の画面に入口を足す ---- */
{const _r=renderCity;renderCity=function(){const r=_r.apply(this,arguments);if(CITYUI.page!=='top'||BUILDMODE||!RCB.towns.includes(CITYUI.city.name))return r;const m=document.querySelector('#cyBody .cmenu');if(!m||m.querySelector('[data-rcb]'))return r;const b=document.createElement('button');b.dataset.rcb=1;b.innerHTML='<svg width="18" height="18" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path d="M1 26H31V29H1ZM3 12Q3 9 6 9H7V5H12V9H13Q16 9 16 12V25H3ZM17 13H23V25H17ZM24 8H25.5V25H24ZM27 8H28.5V25H27ZM30 8H31.5V25H30Z"/></svg> 核融合炉の建造<small>遺跡の部品から炉を作る</small>';b.onclick=rcbOpen;m.appendChild(b);return r;};}
