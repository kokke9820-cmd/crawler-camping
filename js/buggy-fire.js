'use strict';
/* ==== バギーの大砲と機銃の後半：回る部分を分ける所と、戦いに加える所。説明と武器の表は js/buggy-gun.js ==== */
{const _b=blocksAll;blocksAll=function(){const r=_b.apply(this,arguments);WPNROT=WPNROT.filter(e=>!e.bgw);
  for(const p of VS_BK){const B=p.bk!=null&&CFG.bk[p.bk];if(!B||!BGWN[B.s])continue;const g=(bkMesh(B).guns||[])[0],mv=[],st=[];for(const f of p.faces)(f.gw?mv:st).push(f);if(!g||!g.m||!mv.length)continue;
    if(!(p.gst&&p.gst.faces.length===st.length&&st.every((f,i)=>f===p.gst.faces[i]))){p.gst=null;p.gst=Object.assign({},p,{faces:st});delete p.gst._bb;delete p.gst.gst;}/* 使い回した部品では、前に分けた物をそのまま使う（前は組むたびに1段ずつ重なってたまっていた。2026-12-30） */const q=Object.assign({},p,{faces:mv});delete q._bb;delete q.gst;const P=bgGunW(B,g.p);
    WPNROT.push({id:-300000-p.bk,lv:Math.max(0,p.lvk),parts:[q],pivot:P,anim:BGWN[B.s][1]==='rws'?'rws':'turret',ph:p.bk*1.37%6.28,cur:0,bgw:{B,P,M:bgGunW(B,g.m)}});}
  return r;};}
/* ---- 戦い ---- */
afterLoad(()=>{const _a=cbAnalyze;cbAnalyze=function(){const V=_a.apply(this,arguments),N=[];
  for(const e of VS.rot||[]){if(!e.bgw)continue;const {B,P,M}=e.bgw,[nm,k]=BGWN[B.s],dx=M[0]-P[0],dz=M[2]-P[2],l=Math.hypot(dx,dz)||1;
    const nx=Math.abs(P[0])/V.hl,nz=Math.abs(P[2])/V.hw,c={key:'bg'+(B.id!=null?B.id:'k'+-e.id),name:nm,kind:'weap',pos:[P[0],M[1],P[2]],hp:40,zone:Math.max(nx,nz)<.55?'T':nx>=nz?(Math.sign(P[0])*V.front>0?'F':'B'):cbSide(P[2],V.front),
      st:WSTAT[k],sk:wefK(1,B.zr),base:[dx/l,0,dz/l],rotId:e.id,reach:l,arc:BGWN[B.s][2]||Math.PI,surf:1};
    V.comps.push(c);V.weaps.push(c);N.push(c);V.maxR=Math.max(V.maxR,c.st.r);}
  if(N.length){const S=VS;try{VS=Object.assign({},S,{bk:(S.bk||[]).map(bkStill)});wpnOcclude({weaps:N});}catch(e){console.warn(e);}finally{VS=S;}}
  return V;};});
