'use strict';
/* ==== 車両の名前のとなりの「保存」（作者が配置案1を選択 2027-01-02） ====
   前は「≡」→車庫→…と6回押した。いまは、車庫に入れてある車両なら1回で上書き、まだなら名前の小窓が出て、もう1回で保存できる。
   名前を押すと車庫が開くのは今までどおり。建物・街の建物・運転中は出さない */
afterLoad(()=>{
  const b=document.getElementById('bSave');if(!b)return;const w=document.createElement('div');w.id='svW';w.setAttribute('role','dialog');w.setAttribute('aria-label','名前を付けて保存');
  w.innerHTML='<label>車両の名前<input maxlength="30" autocomplete="off"></label><div><button data-s="x">やめる</button><button data-s="ok" class="on">保存する</button></div>';document.body.append(w);
  const i=w.querySelector('input'),close=()=>{w.style.display='none';b.setAttribute('aria-expanded','false');},has=()=>!!curSlot&&garageList().some(v=>v.id===curSlot);
  const ok=()=>{const n=i.value;close();saveAsNew(n);};
  b.onclick=e=>{e.stopPropagation();if(w.style.display==='block'){close();return;}if(!GAR.ready){toast('車庫を読み込んでいます。少し待ってから押してください');return;}if(has()){overwrite(curSlot);return;}
    i.value='車両'+(garageList().length+1);w.style.display='block';b.setAttribute('aria-expanded','true');const r=b.getBoundingClientRect();w.style.left=Math.max(8,Math.min(r.left,innerWidth-w.offsetWidth-8))+'px';w.style.top=r.bottom+8+'px';};
  w.querySelector('[data-s=x]').onclick=close;w.querySelector('[data-s=ok]').onclick=ok;i.onfocus=()=>i.select();i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok();if(e.key==='Escape')close();};
  addEventListener('pointerdown',e=>{if(w.style.display==='block'&&!w.contains(e.target)&&!b.contains(e.target))close();},true);addEventListener('resize',close);
  {const _d=startDrive;startDrive=function(){close();return _d.apply(this,arguments);};}
  const s=document.createElement('style');s.textContent=`#bSave{display:none}body.bpt:not(.tmod):not(.titling) #top #bSave{display:block;order:1;min-width:60px;padding:0 12px;flex:none}
body.short.bpt #top #modeSeg button{min-width:64px;padding:0 8px}/* スマホの横向き：「部品一覧」の札の分を空ける */
#svW{display:none;position:fixed;z-index:40;width:min(300px,calc(100vw - 16px));box-sizing:border-box;padding:14px;background:#1e1b18;border:1px solid #5b5145;border-radius:8px}#svW label{display:block;font-size:14px;line-height:1.5}#svW input{display:block;box-sizing:border-box;width:100%;height:44px;margin-top:4px;padding:0 10px;font-size:16px;background:#12100e;color:#f3e6c8;border:1px solid #6b6053;border-radius:6px}#svW>div{display:flex;gap:8px;margin-top:12px}#svW button{flex:1;min-height:44px;font-size:15px}`;document.head.append(s);
});
