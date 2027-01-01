'use strict';
/* ==== 塗装を、右の棚の中で選ぶ（作者が配置案1を選択 2027-01-02「塗装も、同じ右の棚の中で選びます」） ====
   前は「細かく」の窓に全部入っていて、棚は空だった。塗装だけは、中身（#adjBody）を棚へ移す。ほかの分類の設定は「細かく」のまま。
   ・「何を塗る」は目次の場所（#shT）に出す＝ほかの分類の「種類を選ぶ所」と同じ場所
   ・残りは見出しの帯で開く・畳む。最初は色と塗るだけを開く。畳んだ帯には、いま選んでいる物の名前を出す。開け閉めは crawlerShelfFold に覚える
   棚を作り直す間は、build-pad.js の catHome(1) が #adjBody を元の小窓へ戻す（ほかのファイルがボタンに働きを付けるため）。
   build-pad.js の前に読む */
const PSH={key:n=>'塗装の帯|'+n,
  on(){const b=document.getElementById('adjBody');return !!b&&b.parentElement===document.getElementById('items');},
  // 開いているか。覚えがないときは、①②③の付いた見出しだけ開く
  open(n){const v=SHF.F[PSH.key(n)];return v==null?/^[①②③]/.test(n):v===2;},
  out(b){if(b.parentElement!==document.getElementById('items'))return false;b.classList.remove('psh');const t=document.getElementById('shT');if(t&&t.dataset.ps){delete t.dataset.ps;delete t.dataset.k;PSH.y=[t.scrollTop,t.scrollLeft];t.replaceChildren();}return true;},
  y:[0,0],
  put(paint){const b=document.getElementById('adjBody'),I=document.getElementById('items');if(!paint||!b||!I||b.parentElement===I)return;
    for(const e of I.querySelectorAll(':scope>.amsg'))e.remove();I.prepend(b);b.classList.add('psh');
    const t=shkBox();t.replaceChildren();t.dataset.ps='1';t.style.display='';let g=null;const G=[];
    for(const e of [...b.children]){if(e.id==='adjSel')continue;if(e.matches('.ahd')){g={h:e,n:e.textContent.trim(),E:[]};G.push(g);}else if(e.classList.contains('bphow'))e.style.display='none';else if(g)g.E.push(e);}
    G.forEach((g,i)=>{if(!i&&/何を塗る/.test(g.n)){for(const e of g.E)t.append(e);g.h.remove();return;}
      if(!g.E.some(e=>e.matches('button,label,input')||e.querySelector('button,input')))return;
      const h=document.createElement('button');h.type='button';h.className='psb';h.innerHTML='<i></i><span></span><small></small>';h.children[1].textContent=g.n.replace(/^[①②③]\s*/,'');g.h.replaceWith(h);
      const cur=g.E.find(e=>e.matches('button.on')),nm=cur?(cur.firstChild&&[...cur.childNodes].filter(c=>c.nodeType===3||c.tagName==='B').map(c=>c.textContent.trim()).join('')||''):'';
      const draw=()=>{const o=PSH.open(g.n);h.setAttribute('aria-expanded',o);h.children[0].textContent=o?'▾':'▸';h.children[2].textContent=o?'':nm;for(const e of g.E)e.classList.toggle('pshx',!o);};
      h.onclick=e=>{e.stopPropagation();SHF.F[PSH.key(g.n)]=PSH.open(g.n)?1:2;shfSave();draw();if(typeof itScrollUpd==='function')itScrollUpd();};draw();});
    t.scrollTop=PSH.y[0];t.scrollLeft=PSH.y[1];if(!t.firstChild)t.style.display='none';shkRow(!!t.firstChild);}};
{const s=document.createElement('style');s.textContent=`#items>#adjBody.psh{grid-column:1/-1;display:flex!important;flex-wrap:wrap;gap:6px;padding:0;max-height:none;overflow:visible;flex:1 0 100%;min-width:0;align-content:flex-start}#adjBody .pshx{display:none!important}#adjBody.psh.selm>:not(#adjSel):not(.pshx):not(.bphow){display:flex!important}#adjBody.psh>#adjSel{display:none!important}
#adjBody.psh>.psb{flex:1 0 100%;display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;min-height:44px;padding:4px 10px;background:#1b1816;border:1px solid #4a4138;border-radius:6px;color:#f0e6d6;font-size:14px;font-weight:600;line-height:1.2;text-align:left;touch-action:pan-y}.psb i{font-style:normal;font-size:12px;width:12px}.psb span{flex:1;min-width:0}.psb small{flex-basis:100%;padding-left:18px;font-size:12px;font-weight:400;color:#d9ccb6}.psb small:empty{display:none}
#adjBody.psh>.it{flex:1 1 58px;min-width:0!important;max-width:none;min-height:48px;padding:4px 3px;font-size:13px!important;line-height:1.2;touch-action:pan-y}#adjBody.psh>.it small{display:block;font-size:12px}
body.bp #adjBody.psh [style*="repeat(15"]{flex:1 0 100%!important;grid-template-columns:repeat(auto-fill,minmax(40px,1fr))!important;grid-auto-rows:42px!important;gap:3px!important;padding:0;border:0;background:none}
#shT>.it{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0!important;max-width:none;min-height:48px!important;padding:3px!important;font-size:13px!important;line-height:1.15;border-radius:6px;overflow-wrap:anywhere}#shT>.it small{display:none}`;document.head.append(s);}
