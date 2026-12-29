'use strict';
/* ==== バスとバギーのバンパーを、ふつうのバンパーと同じ物にする（作者の指示 2026-12-26「勝手に作られた貼るバンパーと前の守りとかいうカテゴリを消して全て通常のバンパーと同じ機能にしろ」） ====
   前は、別の見出しに分けて、押した所に貼る部品にしていた。いまは「バンパー」の一覧で押すと、ほかのバンパーと同じように車体の前に付き、付いていた物と入れ替わる。
   動かす・回す・大きさ・塗装・撤去・最初に戻すは、CFG.nose を使う今までの仕組みがそのまま効く。形は貼る部品の物（BKT）を使う。
   前に貼って付けた物は、消さずに残す（選ぶ・動かすもできる）。バンパーを選び直すと、前に貼ってあるバンパーと入れ替わる */
const BMKEY=['hs_bump','v_bump','v_bump_c','v_bump_g','v_bump_x','bg_bar','bg_hoop','bg_bull','bg_b_roll','bg_b_claw','bg_b_cage','bg_winch','bg_skid'].filter(k=>BKT[k]),BMSET=new Set(BMKEY);
for(const k of BMKEY){const T=BKT[k],id='bp_'+k;
  const f=(K,w,c)=>{const [A,b,h]=T.def,q=clamp(w*2*(A<.8?.62:.98)/A,.6,A<.8?1.9:2.1),a=A<1?A:w*2*.98/q,M=bkMesh({s:k,a,b,h}),Y=k==='bg_skid'?.72:1.0,x0=k[0]==='v'?-.34*q:.02/* バスの物は奥行きが深いので、後ろを車台へ入れる */,G=new Map();
    // 受け：車台の前の梁と、部品の付け根の板
    if(k!=='v_bump_g'){const r=Math.max(.12,Math.min(.3,b*q*.36));K.cbox(-.03,Y-r,-w+.04,.05,Y+r,w-.04,.02,c.D);}
    for(const u of M){const n=u.pi+(u.ek?'e':'');if(!G.has(n))G.set(n,{ek:u.ek,sm:0,F:[]});const g=G.get(n),P=v=>K.T([v[2]*h*q+x0,Y+(v[1]-.5)*b*q,(.5-v[0])*a*q]);if(u.sm)g.sm=1;g.F.push(polyFace(u.q.map(P),u.fx?(Array.isArray(u.c)?rgbHex(u.c):u.c):shadeHex(c.M,(u.k||1)*1.1),P(u.r)));}
    for(const g of G.values()){const p=partOf(g.F,g.ek?{em:1}:undefined);if(g.sm)p.sm=1;K.P.push(p);}};
  ENX.N[id]=f;ENDSN.push(id);NOSES[id]=T.n;NOSEIC[id]='▬';
  NOSEX[id]=c=>{const st=c.wide?id:'slope',n0=c.base.length;let ok=false;try{ok=enEnd('N',st,c);}catch(e){console.error(e);}if(!ok){c.base.length=n0;return NOSEX.slope(c);}enGlass(c.base,n0);endsPost('N',c.base,n0);};}
// バンパーを選んだとき、車体の前に貼ってあるバンパーを外す（重なるため。「戻す」で戻る）。バギーは、前からの bgSwap が受け持つ
function bmSwapBk(){const fr=v3.mul([1,0,0],FRONT),O=(CFG.bk||[]).filter(B=>B&&BMSET.has(B.s)&&v3.dot(norm(B.n),fr)>.5);if(!O.length)return 0;const S=new Set(O.map(B=>B.id));CFG.bk=CFG.bk.filter(B=>!O.includes(B));if(Array.isArray(CFG.bs))CFG.bs=CFG.bs.filter(s=>s.id==null||!S.has(s.id));return O.length;}
