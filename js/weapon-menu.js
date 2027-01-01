/* ==== 武器のアイコン（作者の指示 2026-12-25「武器ごとに打つかどうかの射撃許可不許可を選ぶ武器アイコンを作る」。配置案2を作者が選択） ====
   ・運転画面のアイコンの5つ目（js/drive-menu.js の dmAdd）。押すと、上から見た車両が開く。前が上
   ・武器の印は、付いている場所に置く。押すたびに「撃つ」（だいだいの面に黒い絵）と「撃たない」（暗い面・点線の枠・斜めの線）が替わる
   ・印どうしが重なる所は、いちばん近い空きへずらし、線で元の場所とつなぐ。壊れた武器は赤い×で、押せない
   ・撃たない武器の記憶は js/recoil.js の wpSet（CFG.wpnOff）。別の車両に替えると消える */
{ // 名前は wm で始める（ここの function は外からも見えるので、ほかのファイルの名前と重ねない）
 const S=44,GAP=4,BW=222,PAD=10;let sig='',P=[],last='';
// 上から見た武器の絵（48×48。砲が上。塗りだけ）
const G={he:'<path d="M21 3h6v20h-6zM20 2h8v5h-8zM12 21h24l3 7-3 13H12L9 28z"/>',rail:'<path d="M18 2h4v22h-4zM26 2h4v22h-4zM22 9h4v3h-4zM22 16h4v3h-4zM13 23h22v18H13z"/>',mg:'<path d="M18 6h3v18h-3zM27 6h3v18h-3zM14 22h20v12H14zM20 34h8v8h-8zM34 25h6v7h-6z"/>',ac:'<path d="M16 5h4v18h-4zM28 5h4v18h-4zM15 5h6v5h-6zM27 5h6v5h-6zM11 22h26v18H11z"/>',
 mortar:'<path d="M17 8h14v18H17zM15 7h18v5H15zM10 28h28v5H10zM14 34h20v6H14z"/>',missile:'<path d="M12 14l4-9 4 9v20h-8zM28 14l4-9 4 9v20h-8zM9 36h30v6H9z"/>',laser:'<path d="M21 4h6v6h-6zM18 11h12v5H18zM20 17h8v5h-8zM12 23h24v18H12z"/>'};
// 今は撃てない理由の印（20×20。丸の中に描く。作者が案1を選択 2026-12-28）
const WMY={hill:'<path d="M1 16L7 6l4 5 2-3 6 8z"/>',lost:'<path d="M7 7a3.200 3.200 0 1 1 4.500 3Q10.200 10.600 10.200 12.600M10.200 15.200v1.600" fill="none" stroke="#1c140c" stroke-width="2.600"/>',up:'<path d="M10 2l6 7h-4v8H8V9H4z"/>',down:'<path d="M10 18l6-7h-4V3H8v8H4z"/>',
 near:'<path d="M1 8h4V5l4 5-4 5v-3H1zM19 8h-4V5l-4 5 4 5v-3h4z"/>',far:'<path d="M1 10l6-5v3h6V5l6 5-6 5v-3H7v3z"/>',side:'<path d="M16 15A7 7 0 1 0 5 15" fill="none" stroke="#1c140c" stroke-width="2.600"/><path d="M1 12l8 0-4 6z"/>',body:'<path d="M3 5h14v10H3z"/><path d="M1 18L19 2" stroke="#fff" stroke-width="2.400"/>',bat:'<path d="M3 6h3V4h3v2h2V4h3v2h3v10H3z" fill="none" stroke="#1c140c" stroke-width="2"/><path d="M6 11h8" stroke="#1c140c" stroke-width="2"/>'/* 電池切れ。js/eng-bat.js */},wmWhy=w=>CB.fire&&CB.opp&&ANIMT-(w._wt||-9)<1&&WMY[w._why]?w._why:'';
const wmMe=()=>{try{return cbMe();}catch(e){return null;}},wmDmg=()=>CFG.dmg&&cbHasDmg(CFG.dmg)?cbD(CFG.dmg):{z:{},c:{}};
const wmKey=V=>V?V.weaps.map(w=>w.key+w.st.k).join()+'|'+L+'|'+W+'|'+FRONT:'';
// 車体と足回りを上から見た輪郭
function wmBody(X,Y,k){const R=(x0,x1,z0,z1,c,r)=>`<rect class="${c}" x="${Math.min(X(z0),X(z1)).toFixed(1)}" y="${Math.min(Y(x0),Y(x1)).toFixed(1)}" width="${(Math.abs(z1-z0)*k).toFixed(1)}" height="${(Math.abs(x1-x0)*k).toFixed(1)}" rx="${r||0}"/>`;let h='';
  try{if(tireMode()){const T=tirePts();for(const q of T)h+=R(q.x-.09,q.x+.09,Math.min(0,q.zc),Math.max(0,q.zc),'g')+R(q.x-q.R,q.x+q.R,q.zc-q.w/2,q.zc+q.w/2,'g',3);
      if(bgOn()&&T.length){const d=bgDim(),x1=Math.max(...T.map(q=>q.x)),x0=Math.min(...T.map(q=>q.x)),A=[[x1+.3,.45],[d.xc1,1],[d.xc0,1],[x0-.3,.6]],p=[...A.map(q=>[q[0],q[1]*d.hb]),...A.reverse().map(q=>[q[0],-q[1]*d.hb])];return h+`<path class="b" d="M${p.map(q=>X(q[1]).toFixed(1)+' '+Y(q[0]).toFixed(1)).join('L')}z"/>`;}}
    else if(legMode())for(const p of mobFeet())h+=`<circle class="g" cx="${X(p[1]).toFixed(1)}" cy="${Y(p[0]).toFixed(1)}" r="5"/>`;
    else for(const r of TK.rows||[]){const w=r.tw||CFG.tw||.7;for(const u of r.units)h+=R(Math.min(u.spr.x,u.idl.x)-.4,Math.max(u.spr.x,u.idl.x)+.4,r.zc-w/2,r.zc+w/2,'g',4);}}catch(e){}
  let any=false;for(let j=0;j<W;j++){let a=-1;for(let i=0;i<=L;i++){let on=false;if(i<L)for(let l=0;l<NLV;l++)if(LV[l][j*L+i])on=true;if(on&&a<0)a=i;if(!on&&a>=0){h+=R(a-L/2-.03,i-L/2+.03,j-W/2-.03,j+1-W/2+.03,'b');a=-1;any=true;}}}
  if(!any)h+=R(-L/2,L/2,-W/2,W/2,'b');return h;}
function wmMake(box){const V=wmMe();sig=wmKey(V);P=[];last='';if(!V||!V.weaps.length){box.innerHTML='<div class="wpT">武装なし</div>';return;}
  let ex=V.hl,ez=V.hw;for(const w of V.weaps){ex=Math.max(ex,Math.abs(w.pos[0]));ez=Math.max(ez,Math.abs(w.pos[2]));}
  const k=Math.min((BW-20)/(2*ez),190/(2*ex)),H0=Math.max(110,2*ex*k),X=z=>BW/2+z*FRONT*k,Y=x=>PAD+8+H0/2-x*FRONT*k;let H=H0+PAD*2+8;
  // 印の場所：前にある物から順に、付いている所にいちばん近い空きへ
  const C=V.weaps.map(w=>({w,x:X(w.pos[2]),y:Y(w.pos[0])})).sort((a,b)=>a.y-b.y||a.x-b.x);
  for(const c of C){let best=null;const top=S/2+PAD+6;for(let y=top;y<=Math.max(H,top)+S*2+C.length*12;y+=4)for(let x=S/2;x<=BW-S/2;x+=3){const d=Math.hypot(x-c.x,y-c.y)+(y>H-S/2?40:0);if(best&&d>=best.d)continue;if(P.some(p=>Math.abs(p.px-x)<S+GAP&&Math.abs(p.py-y)<S+GAP))continue;best={x,y,d};}
    c.px=best.x;c.py=best.y;P.push(c);H=Math.max(H,best.y+S/2+4);}
  let sv=`<path class="f" d="M${BW/2-7} 11l7-9 7 9z"/>`+wmBody(X,Y,k);for(const c of P)if(Math.hypot(c.px-c.x,c.py-c.y)>12)sv+=`<path class="l" d="M${c.x.toFixed(1)} ${c.y.toFixed(1)}L${c.px} ${c.py}"/><circle class="p" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.500"/>`;
  box.innerHTML=`<div class="wpM" style="height:${Math.ceil(H)}px"><svg class="bd" viewBox="0 0 ${BW} ${Math.ceil(H)}" aria-hidden="true">${sv}</svg>${P.map((c,n)=>`<button type="button" class="wpB" data-n="${n}" style="left:${c.px-S/2}px;top:${c.py-S/2}px"><svg viewBox="0 0 48 48" aria-hidden="true"><g class="i">${G[c.w.st.k]||G.he}</g><path class="x" d="M6 42L42 6"/><path class="z" d="M9 9L39 39M39 9L9 39"/></svg><i class="y"></i></button>`).join('')}</div><div class="wpT" aria-live="polite"></div>`;
  box.querySelectorAll('.wpB').forEach(b=>b.onclick=()=>{const w=P[+b.dataset.n].w;last=w.key;if(!cbBroken(wmDmg(),w))wpSet(w,wpOff(w));wmDraw(box);});wmDraw(box);}
function wmDraw(box){const D=wmDmg();let n=0,no=0;box.querySelectorAll('.wpB').forEach(b=>{const w=P[+b.dataset.n].w,br=cbBroken(D,w),off=wpOff(w),y=br||off?'':wmWhy(w),c='wpB'+(br?' br':off?' off':y?' no':'');if(!br&&!off)n++;if(y)no++;if(y&&b.dataset.y!==y){b.dataset.y=y;b.querySelector('.y').innerHTML=`<svg viewBox="0 0 20 20">${WMY[y]}</svg>`;}if(b.className!==c)b.className=c;const t=w.name+(br?'：壊れている':off?'：撃たない':y?'：'+WAT[y]:'：撃つ');if(b.title!==t){b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-pressed',String(!br&&!off));}});
  const T=box.querySelector('.wpT'),q=last&&P.find(c=>c.w.key===last),s=q?q.w.name+(cbBroken(D,q.w)?'：壊れている':wpOff(q.w)?'：撃たない':wmWhy(q.w)?'：'+WAT[wmWhy(q.w)]:'：撃つ'):no?`今撃てる ${n-no} ／ ${P.length}門`:`撃つ ${n} ／ ${P.length}門`;if(T&&P.length&&T.textContent!==s)T.textContent=s;}
function wmTick(box){if(wmKey(wmMe())!==sig){wmMake(box);dmFit();}else if(P.length)wmDraw(box);}
const wmSt=document.createElement('style');wmSt.textContent=`.wpM{position:relative;width:${BW}px;margin:0 auto}.wpM .bd{position:absolute;inset:0;width:100%;height:100%}.wpM .b{fill:#6a5e50}.wpM .g{fill:#40382f}.wpM .f{fill:#ffd99a}.wpM .l{stroke:#ffd99a;stroke-width:2}.wpM .p{fill:#ffd99a}
.wpB{position:absolute;width:${S}px;height:${S}px;min-height:0;padding:0;margin:0;border:2px solid #221a12;border-radius:6px;background:#ffb24a;cursor:pointer}.wpB svg{display:block;width:100%;height:100%}.wpB .i{fill:#1c140c}.wpB .x,.wpB .z{display:none;fill:none;stroke-width:5;stroke-linecap:round}
.wpB.off{background:#1b1714;border:2px dashed #b3a48e}.wpB.off .i{fill:#8d8171}.wpB.off .x{display:block;stroke:#f6e8cf}.wpB.br{background:#1b1714;border-color:#ff7a4a}.wpB.br .i{fill:#6b5f52}.wpB.br .z{display:block;stroke:#ff7a4a}.wpB .y{display:none;position:absolute;right:-5px;top:-5px;width:22px;height:22px;box-sizing:border-box;padding:2px;border-radius:50%;background:#fff1d2;border:2px solid #221a12}.wpB .y svg{fill:#1c140c}.wpB.no{background:#4a4036}.wpB.no .i{fill:#b8aa95}.wpB.no .y{display:block}.wpB:focus-visible{outline:3px solid #fff;outline-offset:1px}
.wpT{min-height:22px;margin-top:6px;text-align:center;font-size:15px;line-height:22px}`;document.head.appendChild(wmSt);
dmAdd({id:'diWeap',name:'武器',svg:'<path d="M6 33h34l-4 9H10zM10 22h20l4 9H8zM14 14h12l3 6H13zM30 22h15v5H32z"/>',view:{w:BW+18,make:wmMake,tick:wmTick}});}
