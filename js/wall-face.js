/* 置くときの向き：家具・設備は、近くの壁に背中を付け、正面を部屋の内側へ向ける（作者の了承 2026-12-27）
   ・前は、いつも同じ向き（rotNext）で出していたので、反対側の壁ぎわでは正面が壁を向いた
   ・壁のない所では、今までの向きのまま。置く前に自分で回したら、その部品を持っている間はその向きを守る
   ・もう置いてある物・動かしている物は変えない。操縦室・運転席・階段・扉・天井の灯り・敷物・屋外の物は対象外 */
const WFC={k:'',man:false,set:null,base:0};
/* 操作盤が手前（b＝0）にあり、椅子が奥にある持ち場。操作盤の側を壁に付けて、座る側を部屋へ向ける */
const WFDESK=new Set(['gunner','radarcon','enginemon','weather','cctv','navtable','commseat','craneseat','mineseat']);
const wfOk=k=>{const d=ITEMS[k];return !!d&&k!=='driver'&&!d.cockpit&&!d.place&&!d.turn&&!d.ride&&!d.bgs&&mountOf(d)!=='walk'&&mountOf(d)!=='ceil'&&!outItem(k);};
thumbR=(t,d)=>wfOk(t)&&d.cat!=='屋外'&&!WFDESK.has(t)?2:0;
// 部屋のマス (i,j) の、となり (ni,nj) との境が壁か（窓も壁。扉は壁に数えない）
function wfWall(lv,i,j,ni,nj){const e=edgeAt(lv,i,j,ni,nj);if(e)return e.t!=='door';return surf(lv,ni,nj)!==1;}
// その向きで置いたとき、辺が壁に付いている割合。sd：b＝背中、f＝正面、l・r＝左右
function wfTouch(it,sd){const d=ITEMS[it.t],k=wszOf(it),w=d.w*k,q=d.d*k,n=sd==='b'||sd==='f'?w:q;let c=0;for(let a=0;a<n;a++){const A=sd==='b'?[a+.5,q-.5,a+.5,q+.5]:sd==='f'?[a+.5,.5,a+.5,-.5]:sd==='l'?[.5,a+.5,-.5,a+.5]:[w-.5,a+.5,w+.5,a+.5];
  const o=l2g(it,A[0],A[1]),m=l2g(it,A[2],A[3]);if(wfWall(it.lv,...o.map(Math.floor),...m.map(Math.floor)))c++;}return c/n;}
/* 指した所 g（マスの数字）にいちばん合う向き。壁がなければ null。
   奥に長い寝台は、横の壁に沿わせる（背中＝枕の側だけを壁に付けると、通路をふさぐため） */
function wfBest(k,g,lv,base){if(surf(lv,Math.floor(g[0]),Math.floor(g[1]))!==1)return null;const d=ITEMS[k],wl=mountOf(d)==='wall',long=d.d>d.w&&!wl;let B=null;
  for(let n=0;n<4;n++){const r=(base+n)&3,o={id:-1,t:k,r,lv,i:0,j:0};if(WEAPSZ>1&&d.wsz)o.sz=WEAPSZ;const [fw,fd]=fp(o);
    for(const a of wl?[0]:[-1,0,1])for(const b of wl?[0]:[-1,0,1]){o.i=wl?Math.floor(g[0]):Math.round(g[0]-fw/2)+a;o.j=wl?Math.floor(g[1]):Math.round(g[1]-fd/2)+b;/* 壁掛けは、指したマスにだけ付く */const e=Math.hypot(o.i+fw/2-g[0],o.j+fd/2-g[1]);if(e>1.05||!fitsWhy(o,o.i,o.j,r).ok)continue;
      const fl=WFDESK.has(k),bk=wfTouch(o,fl?'f':'b');let s;if(long){const sd=Math.max(wfTouch(o,'l'),wfTouch(o,'r'));if(sd<.99&&bk<.99)continue;s=sd*2+bk*.6;}else{if(bk<.5)continue;s=bk*2-wfTouch(o,fl?'b':'f')*.5;}
      s-=e*.9+n*.01;if(!B||s>B.s)B={s,r};}}
  return B&&B.r;}
{const _p=pickTile;pickTile=function(x,y){const k=tool;if(ITEMS[k]&&!(editMode==='view')&&wfOk(k)){
    if(WFC.k!==k){if(WFC.set==null||rotNext!==WFC.set)WFC.base=rotNext;WFC.k=k;WFC.man=false;}
    else if(WFC.set!=null&&rotNext!==WFC.set){WFC.man=true;WFC.base=rotNext;}
    if(!WFC.man){const g=pickFloor(x,y),t=g&&inB(Math.floor(g[0]),Math.floor(g[1])),r=t?wfBest(k,g,curLv,WFC.base):null;rotNext=WFC.set=r==null?WFC.base:r;}}
  return _p.apply(this,arguments);};}
// 部品を持ち替えたら、壁に合わせた向きは残さない（自分で回した向きは、壁のない所の初めの向きとして残る）
{const _p=pickTool;pickTool=function(k){if(k!==WFC.k&&WFC.k){if(WFC.set!=null&&rotNext===WFC.set)rotNext=WFC.base;WFC.k='';WFC.set=null;WFC.man=false;}return _p.apply(this,arguments);};}
