'use strict';
/* ==== 絵のキャラクター（js/human-hair.js のすぐ後に読む） ====
   2026-12-20 作者の指示「キャラクターのイラストから、再現してください。」。
   2026-12-22 作者の三面図（正面・横・後ろ）と頭の絵に合わせて作り直した。色と線は三面図から面へ写してある。
   見た目の編集の「キャラクター」で選ぶと、体と服がまるごと替わる。体の骨と動き（歩く・座る・眠る）は js/human.js と同じ物を使う。
   形は img/human/ch_night.bin（細かい形）・_l.bin（車内の形）、色と線は ch_night.webp。作る道具は voxel-tools/chara2（bake.mjs・out.mjs）。色の塗り方は js/human-gl.js（−10＝絵・−11＝輪郭の線） */
const CHVER='20261222d',CHNAME=['自分で作る','赤い髪の流れ者'],CHFILE=[null,'ch_night'],CHRS={};
const CHSOLE=.05,CHH=170; // 靴底の厚み・頭のてっぺんまでの高さ（cm）
function chLoad(id){let c=CHRS[id];if(c)return c;c=CHRS[id]={st:0};const g=f=>fetch('img/human/'+CHFILE[id]+f+'.bin?v='+CHVER).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();});
 const im=new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ng(new Error('絵'));i.src='img/human/'+CHFILE[id]+'.webp?v='+CHVER;});
 Promise.all([g(''),g('_l'),im]).then(([a,b,i])=>{c.g=[chMesh(a),chMesh(b)];const t=c.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);const old=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,3);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindTexture(gl.TEXTURE_2D,old);gl.activeTexture(gl.TEXTURE0);
  c.st=2;document.querySelectorAll('canvas').forEach(v=>v._hmR&&v._hmR());}).catch(e=>{console.warn('キャラクターの形を読めませんでした',e);c.st=3;setTimeout(()=>{delete CHRS[id];},8000);});return c;}
function chMesh(buf){const [n,nt]=new Uint32Array(buf,0,2);let o=8;const t=(A,k)=>{const a=new A(buf,o,k);o+=a.byteLength+3&~3;return a;};return{n,nt,v:t(Int16Array,n*3),uv:t(Uint16Array,n*2),nr:t(Int8Array,n*3),hn:t(Int8Array,n*3),c:t(Uint8Array,n*4),bi:t(Uint8Array,n*4),bw:t(Uint8Array,n*4),t:t(Uint32Array,nt*3)};}
/* 腕を絵の長さに伸ばす（肩から手首まで1.18倍。道具の fit.mjs の longArm と同じ） */
function chArm(b,P,k=.18){for(const e of['L','R']){const S=b.J(P,'upperarm01.'+e),w=b.J(P,'wrist.'+e),d=w.map((v,i)=>v-S[i]),l=d.reduce((a,v)=>a+v*v,0),n=b.n,re=new RegExp('^(upperarm|lowerarm|wrist|finger).*\\.'+e+'$'),nm=b.bones.map(x=>re.test(x[0])),mv=(i,q)=>{const f=Math.max(0,Math.min(1,[0,1,2].reduce((a,c)=>a+(P[i*3+c]-S[c])*d[c],0)/l));for(let c=0;c<3;c++)P[i*3+c]+=d[c]*k*f*q;};
 for(let i=0;i<n;i++){let q=0;for(let c=0;c<4;c++)if(nm[b.wi[i*4+c]])q+=b.ww[i*4+c]/255;if(q>0)mv(i,q);}for(let j=0;j<nm.length;j++)if(nm[j])mv(n+j,1);}return P;}
const chReady=L=>!!(L.chara&&CHFILE[L.chara]&&chLoad(L.chara).st===2);
/* 1人ぶんの形。身長のスライダーで全体の大きさが変わる */
function chMake(L,fine){const b=HM.b,m=CHRS[L.chara].g[fine?0:1],S=hmSet('female'),k=L.ht/CHH,P=chArm(b,b.shape('female',165,-.3)),G=hmGeo();for(let i=0;i<P.length;i++)P[i]*=k;G.uv=[];
 const V=P.slice(0,b.n*3);for(let i=0;i<b.n;i++){/* 座る・眠るときの厚みは、上着を着た太さで測る */const y=S.h[i*4+1];if(S.h[i*4+3]<.2&&y>3&&y<5.6){V[i*3]*=1.18;V[i*3+2]*=1.22;}}
 const put=(i,w,d)=>{for(let c=0;c<3;c++){G.v.push((m.v[i*3+c]/16000+m.hn[i*3+c]/127*d)*k);G.n.push(m.nr[i*3+c]/127);G.c.push(m.c[i*4+c]/255);}G.h.push(0,0,0,w);G.em.push(0);const t=w>-10.5&&m.uv[i*2]<65535;G.uv.push(t?m.uv[i*2]/65000:0,t?m.uv[i*2+1]/65000:0);for(let c=0;c<4;c++){G.bi.push(m.bi[i*4+c]);G.bw.push(m.bw[i*4+c]);}};
 for(let i=0;i<m.n;i++)put(i,-10,0);const ix=new Int32Array(m.n).fill(-1);let q=m.n;for(let i=0;i<m.n;i++)if(m.c[i*4+3]){ix[i]=q++;put(i,-11,.0016);}
 for(let i=0;i<m.t.length;i++)G.t.push(m.t[i]);for(let i=0;i<m.t.length;i+=3)if(ix[m.t[i]]>=0)G.t.push(ix[m.t[i]],ix[m.t[i+1]],ix[m.t[i+2]]);
 return{G,P,V,nv:b.n,sex:'female',S,lod:0,wt:0,lift:CHSOLE*k,ch:L.chara,ab:.16,tex:CHRS[L.chara].tex};}
/* 絵と同じ立ち姿 */
function chPose(r,p){const br=p.br||0,f=(k,o)=>hmLimb(r,k,Object.assign({sh:-3+br*.5,cu:34,ua:[43,-140,-14],ft:-10,fo:0},o));f('R',{fa:[-11,-117,6],th:[-8,-165,-13],sn:[4,-180,-14]});f('L',{fa:[-11,-117,6],th:[4,-165,-13],sn:[6,-180,-14]});r['foot.R']={abs:[0,-17,0]};r['foot.L']={abs:[0,17,0]};if(p.P){/* 手：指先を下へ、手のひらを太ももへ */const b=HM.b;for(const e of['L','R']){const m=e==='L'?1:-1,w=b.J(p.P,'wrist.'+e),g=q=>b.J(p.P,'finger'+q+'-1.'+e).map((v,i)=>v-w[i]);r['wrist.'+e]={mat:hmMat(hmBasis([-.03*m,-1,.10],[-m,0,.05]),hmBasis(g(3),hvX(g(5),g(2)).map(v=>v*m)))};}}r.neck01=[-7,0,0];r.head=[6,p.hy||0,0];if(br)r.spine02=[-br*.7,0,0];}
/* 見た目の編集：いちばん上に「姿」の欄を出す。キャラクターを選んでいる間は、効かない欄（髪・服・顔など）をうすくする */
{const O=Object.assign({},LOOKOPT);for(const k in O)delete LOOKOPT[k];LOOKOPT.chara=CHNAME;Object.assign(LOOKOPT,O);LOOKN.chara='姿';}
{const _r=randomLook;randomLook=function(){const L=_r.apply(this,arguments);L.chara=0;return L;};}
{const _p=lookPortrait;lookPortrait=function(cv,cr){const r=_p.apply(this,arguments),on=!!lookOf(cr).chara,done=new Set();document.querySelectorAll('#crewBox [data-lk]').forEach(e=>{const w=e.parentElement;if(done.has(w))return;done.add(w);w.style.opacity=on&&!/^(chara|suit|suitw)$/.test(e.dataset.lk)?.35:1;});const t=document.querySelector('#crewBox [data-hm="wt"]'),f=document.querySelector('#crewBox [data-hmf]');if(t)t.style.opacity=on?.35:1;if(f)f.style.opacity=on?.35:1;
 const b=document.querySelector('#crewBox [data-lk="chara"]');if(b&&!document.querySelector('[data-chn]'))b.parentElement.insertAdjacentHTML('afterend','<div data-chn="1" style="display:flex;font-size:12px;color:var(--dim);margin:-2px 0 6px 0"><span>「'+CHNAME[1]+'」にすると、体と服がまるごと替わります（身長だけ変えられます）</span></div>');return r;};}
{const _l=lookOf;lookOf=function(){const L=_l.apply(this,arguments);if(L.chara==null||!CHNAME[L.chara])L.chara=0;return L;};}
/* ==== ハルシャのギルドの受付（作者の指示 2026-12-22「ハルシャのギルド受付の固有NPCにします。」） ====
   受付のリタの姿は「赤い髪の流れ者」。ひとりだけの人なので、見た目の編集では選べない（前に選んだ乗組員はそのまま）。
   ギルドの会話・最初の配送の無線・ハルシャの「依頼」の画面に顔が出る。絵はゲームの形から1度だけ撮る */
const NPCR={id:-901,name:'受付のリタ',job:'cook',look:{chara:1}};let NPCRI='',NPCRT=0;
function npcRita(){if(NPCRI)return NPCRI;if(!gl)return'';if(!NPCR.look.sex){NPCR.look=Object.assign(randomLook(7),{chara:1,sex:1,ht:170,wt:0,suit:0,face:{}});}
 if(HM.st!==2||!chReady(NPCR.look)){hmLoad();if(!NPCRT)NPCRT=setInterval(()=>{if(HM.st===2&&chReady(NPCR.look)){clearInterval(NPCRT);NPCRT=0;npcRita();document.querySelectorAll('img[data-rita]').forEach(e=>{e.src=NPCRI;e.style.visibility='';});}},300);return'';}
 const t=HMTAB,y=HMYAW,c=document.createElement('canvas');c.width=c.height=520;try{HMTAB=1;HMYAW=-.38;hmShot(NPCR,c);NPCRI=c.toDataURL('image/jpeg',.9);}catch(e){console.warn('受付の絵を撮れませんでした',e);}HMTAB=t;HMYAW=y;return NPCRI;}
const npcImg=(w,st)=>{const u=npcRita();return`<img data-rita="1" alt="${NPCR.name}" ${u?`src="${u}"`:''} style="width:${w}px;height:${w}px;flex:none;border-radius:10px;border:1px solid rgba(240,162,74,.55);object-fit:cover;${u?'':'visibility:hidden;'}${st||''}">`;};
{const _r=renderCity;renderCity=function(){const r=_r.apply(this,arguments),pg=CITYUI.page,b=document.getElementById('cyBody');if(!b||!CITYUI.city)return r;
 if(pg==='guild'||pg==='tutdone'){const w=innerWidth<600?104:150,y=b.scrollTop,d=document.createElement('div');d.style.cssText='display:flex;gap:12px;align-items:flex-start';d.innerHTML=npcImg(w,'position:sticky;top:0;');const m=document.createElement('div');m.style.cssText='flex:1;min-width:0';while(b.firstChild)m.appendChild(b.firstChild);d.appendChild(m);b.appendChild(d);b.scrollTop=pg==='guild'?1e9:y;}
 return r;};}
{const _g=guildBox;guildBox=function(c){const h=_g.apply(this,arguments);if(c.name!=='ハルシャ')return h;const n=(crew.find(x=>x.hero)||{}).name||'あんた',k=guildRank();
 return`<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">${npcImg(84)}<div style="line-height:1.6"><span style="color:var(--ac);font-weight:700">${NPCR.name}</span><br>${JOBST.loan>0?`「おかえり、${n}。借金の返済もここで受け付けてるよ。仕事は下の掲示板から選びな」`:typeof smRate==='function'&&!smRate()?`「おかえり、${n}。借金なしなら、次は自前の炉だね。掘った物を旅の途中で溶かせるようになれば、一人前さ」`:k>=3?`「${GRANK[k]}の${n}か。頼りにしてるよ。いい仕事を取っておいた」`:`「おかえり、${n}。仕事は下の掲示板から選びな」`}</div></div>`+h;};}
{const o=new MutationObserver(()=>{const d=document.getElementById('tutHint');if(!d||d.style.display==='none'||d.querySelector('[data-rita]')||!d.innerHTML)return;o.disconnect();d.style.display='block';d.innerHTML=`<div style="display:flex;gap:10px;align-items:center">${npcImg(52)}<div>${d.innerHTML}</div></div>`;w();}),w=()=>{const d=document.getElementById('tutHint');if(d)o.observe(d,{childList:true});};w();}
{const _p=lookPortrait;lookPortrait=function(cv,cr){const r=_p.apply(this,arguments);if(!lookOf(cr).chara){const e=document.querySelector('#crewBox [data-lk="chara"]'),n=document.querySelector('#crewBox [data-chn]');if(e)e.parentElement.style.display='none';if(n)n.style.display='none';}return r;};}
