'use strict';
/* ==== 酒場の中の絵（作者の指示 2027-01-02「各種の酒場も描く」） ====
   ・酒場のページを開いている間だけ、街の絵の所に店の中の絵を出す。ほかのページへ移ると街の絵に戻る
   ・絵は img/bar（昼の絵と _n＝夜の絵。どちらも1枚の完成した絵で、時刻で重ねて替える）。名前は街の絵（js/game.js の CARTK）と同じ
   ・人は描かない。椅子・机・灯り・台は街ごとに違う形（作者の指示）
   ・読み終わるまでと、絵が無い街では、街の絵のまま。覚えておくのは今の街の2枚だけ（iPad の記憶を使いすぎない） */
let BARART=null;
function barArtLoad(c){const k=CARTK[c.name];if(!k)return null;if(BARART&&BARART.k===k[0])return BARART;const o=BARART={k:k[0],n:0,bad:false};
  const one=s=>{const im=new Image();im.onload=()=>{if(++o.n===2&&BARART===o&&CITYUI.open)paintCity();};im.onerror=()=>{o.bad=true;};im.src='img/bar/'+k[0]+s+'.webp';return im;};o.a=one('');o.b=one('_n');return o;}
function paintBar(o){const cv=document.getElementById('citycv'),pr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,g=cv.getContext('2d');if(!w||!h)return;cv.width=w*pr;cv.height=h*pr;g.imageSmoothingQuality='high';
  // 右の（細い画面では下の）メニューに隠れない所へ、店の台のあたり（上から約4割）が来るように置く
  const tall=w<=760,vw=tall?w:w-Math.min(430,w*.46)-14,vh=tall?h*.42:h,W=o.a.width,H=o.a.height,s=Math.max(vw/W,vh/H),iw=W*s,ih=H*s,x0=(vw-iw)/2,y0=tall?Math.min(0,h*.13-ih*.42):clamp((vh-ih)/2,vh-ih,0); // 細い画面は、上の4分の1ほどしか見えない
  const hr=hour(),n=Math.max(smooth01((hr-17.6)/1.6),1-smooth01((hr-4.8)/1.5));
  const q=document.createElement('canvas'),mix=(G,x,y,a,b)=>{G.globalAlpha=1;G.drawImage(o.a,x,y,a,b);if(n>.01){G.globalAlpha=n;G.drawImage(o.b,x,y,a,b);G.globalAlpha=1;}};
  // 絵が届かないメニューの後ろは、折り返した絵をぼかしてしく
  if(x0+iw<w-1||y0+ih<h-1){q.width=Math.ceil(w/24);q.height=Math.ceil(h/24);const G=q.getContext('2d');for(let a=0;x0+a*iw<w;a++)for(let b=0;y0+b*ih<h;b++){const X=x0+a*iw,Y=y0+b*ih;G.setTransform((a&1?-1:1)/24,0,0,(b&1?-1:1)/24,(a&1?X+iw:X)/24,(b&1?Y+ih:Y)/24);mix(G,0,0,iw,ih);}
    g.drawImage(q,0,0,q.width,q.height,0,0,q.width*24*pr,q.height*24*pr);}
  g.scale(pr,pr);mix(g,x0,y0,iw,ih);
  // 絵のふちと、ぼかした所のつなぎ目を暗くなじませる
  const E=(a,b,c,d,x,y,ww,hh)=>{const r=g.createLinearGradient(a,b,c,d);r.addColorStop(0,'rgba(14,11,9,0)');r.addColorStop(.5,'rgba(14,11,9,.62)');r.addColorStop(1,'rgba(14,11,9,.34)');g.fillStyle=r;g.fillRect(x,y,ww,hh);};
  if(x0+iw<w-1)E(x0+iw-60,0,x0+iw+60,0,x0+iw-60,0,w,h);if(y0+ih<h-1)E(0,y0+ih-40,0,y0+ih+40,0,y0+ih-40,w,h);
  g.setTransform(1,0,0,1,0,0);}
{const p0=paintCity;paintCity=function(){if(CITYUI.page==='bar'&&!BUILDMODE){const o=barArtLoad(CITYUI.city);if(o&&!o.bad&&o.n===2){paintBar(o);CITYUI.barArt=1;return;}}CITYUI.barArt=0;return p0.apply(this,arguments);};
 const r0=renderCity;renderCity=function(){const r=r0.apply(this,arguments);if(CITYUI.open){if((CITYUI.page==='bar')!==!!CITYUI.barArt)paintCity();}return r;};}
