'use strict';
/* ==== ボタンとタブの字を、枠の中に収める（作者の指示 2026-12-26「ボタンやタブから文字がはみ出るのを修整」） ====
   ・字の太さと幅は端末で違い、画面の配置で枠を細くすることもできる。枠からはみ出したときだけ、その字を収まる大きさまで縮める（12まで）。まだ入らなければ折り返し、それでもだめなら10まで縮める。収まっている字には触らない
   ・見るのは、新しくできた・字が変わった・大きさが変わったボタンだけ。画面全体を何度も調べない
   ・ふだんの字の大きさ（12以上）で収まるように作るのが先。ここは、最後の守り */
const FITT={n:0,S:'button,.it,summary,[role=tab]'};
{
  const Q=new Set(),at=new WeakMap(),PAD=2;let t=0;
  const texts=b=>{const R=[],w=document.createTreeWalker(b,4);let n;while(n=w.nextNode())if(n.data.trim()&&!n.parentElement.closest('select,textarea,style,svg')&&n.parentElement.closest(FITT.S)===b)R.push(n);return R;};
  FITT.fit=b=>{for(const e of [b,...b.querySelectorAll('[data-fit]')])if(e.dataset.fit!=null){e.style.fontSize=e.dataset.fit;delete e.dataset.fit;}if(b.dataset.fitw){b.style.whiteSpace=b.style.overflowWrap='';delete b.dataset.fitw;}
    const T=Math.min(1,+getComputedStyle(b).getPropertyValue('--ft')||1);/* 文字を小さくした人は、その分だけ下の限りも下げる（js/ui-scale.js） */
    for(let g=0;g<6;g++){const lo=(g<2?12:10)*T;if(g===2){b.dataset.fitw=1;b.style.whiteSpace='normal';b.style.overflowWrap='anywhere';}const r=b.getBoundingClientRect();if(r.width<16||r.height<16)return;const k=r.width/(b.offsetWidth||r.width),l=r.left+PAD*k,o=r.right-PAD*k,W=o-l;const bad=new Map();
      for(const n of texts(b)){const q=document.createRange();q.selectNodeContents(n);let a=1e9,z=-1e9,u=1e9,v=-1e9;for(const c of q.getClientRects())if(c.width){a=Math.min(a,c.left);z=Math.max(z,c.right);u=Math.min(u,c.top);v=Math.max(v,c.bottom);}if(z<a)continue;
        const s=getComputedStyle(n.parentElement);if(s.textOverflow==='ellipsis'&&n.parentElement!==b)continue;const f=parseFloat(s.fontSize),sp=Math.max(0,(v-u)/k-f*1.05)/2*k;let m=1;if(z>o+.5||a<l-.5)m=Math.min(z-a>W?W/(z-a):.94,.98);if(v-sp>r.bottom+1||u+sp<r.top-1)m=Math.min(m,.93);if(m<1&&(f>lo||g<2))bad.set(n.parentElement,Math.max(Math.min(f,lo),Math.floor(f*m*2)/2));}
      if(!bad.size)return;FITT.n++;for(const [e,f] of bad){if(e.dataset.fit==null)e.dataset.fit=e.style.fontSize;e.style.setProperty('font-size',f+'px',T<1?'important':'');}}};
  const run=()=>{t=0;for(const b of Q){Q.delete(b);if(!b.isConnected||!b.offsetWidth)continue;at.set(b,performance.now());try{FITT.fit(b);}catch(e){}}},add=b=>{Q.add(b);if(!t)t=setTimeout(run,60);};
  FITT.again=e=>{for(const b of e.querySelectorAll(FITT.S))add(b);};
  const ro=new ResizeObserver(L=>{for(const e of L)if(performance.now()-(at.get(e.target)||-1e4)>250)add(e.target);});
  const see=e=>{if(e.nodeType!==1)return;if(e.matches(FITT.S))ro.observe(e);for(const b of e.querySelectorAll(FITT.S))ro.observe(b);};
  afterLoad(()=>{see(document.body);new MutationObserver(L=>{for(const m of L){const e=m.target.nodeType===1?m.target:m.target.parentElement,b=e&&e.closest(FITT.S);if(b)add(b);for(const n of m.addedNodes)see(n);}}).observe(document.body,{childList:true,subtree:true,characterData:true});});
}
