'use strict';
/* ==== バギーの部品に付いた大砲と機銃を、撃てる武器にする（作者の指示 2026-12-25「大砲と機銃を武器にする。」） ====
   この前半は js/buggy-parts.js のすぐ後（起動の組み立てより前）、撃つ側の後半 js/buggy-fire.js は js/buggy-wheel.js のすぐ後に読む。
   ・BGWN＝武器の付いた部品：[武器の名前, 強さと値段の手本（WSTAT と ITEMS の名前）]。強さも値段も、同じ種類の武装と同じ
   ・動く部分の印 gw を、部品（p.gw）か面（f.gw）に付ける。機銃は描く所（js/buggy-detail3.js の X.gun）、塔は下の BGGT で付ける
     ブロックの形そのもの（VS_BK）には動く部分も残し、選ぶ・寸法・浮きの調べは今までどおり。絵にするときだけ、止まった部分（bkStill）と回る部分（WPNROT）に分ける
   ・バギーの中は火器管制席を置けないので、この武器だけは運転席から2門まで撃てる（w.drv。js/vehicle.js の cbCtrl）。ほかの武装の「1席で2門」は変えない */
const BGWN={bg_b_hull:['塔の大砲','cannon'],bg_fc_snout:['鼻の上の機銃','rws'],bg_b_farm:['背負いの上の機銃','rws']};
const bgGuns=bk=>(Array.isArray(bk)?bk:[]).filter(B=>B&&BGWN[B.s]),bkStill=p=>p.gst||p;
// 絵1の塔：車体の上面より上で、塔の広さの中にある面と、前へ長く出る砲身
const BGGT={b_hull(D,P){const U=D.U,yd=Math.max(U*1.5,D.hp+.06),xj=D.xA-.33,b=D.rx-D.rR-.06,a=Math.min(D.rx+D.rR+.2,xj-.4),tx=lerp(a,xj,.42),w=Math.max(D.fo-.02,D.hb+.18);let far=null;
  for(const p of P)for(const f of p.faces||[]){let y0=1e9,y1=-1e9,x=0,z=0;for(const v of f.v){y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);x+=v[0]/f.v.length;z+=Math.abs(v[2])/f.v.length;}
    if(y0<yd-.04||y1<yd+.03||!(x>tx-U*1.12&&x<tx+U*.86&&z<w*.74||x>=tx+U*.86&&y0>yd+.1&&z<.3))continue;f.gw=1;if(z<.2)for(const v of f.v)if(!far||v[0]>far[0])far=[v[0],(y0+y1)/2,0];}
  return[{p:[tx-U*.03,yd,0],m:far}];}};
function bgGunTag(k,D,P){if(BGGT[k])P.guns=BGGT[k](D,P);}
// 部品の中の割合の座標 → 車両の中の座標（js/vehicle.js の bkFaces と同じ写し方）
function bgGunW(B,q){const n=norm(B.n),t=norm(B.t),v=norm(v3.cross(n,t)),x=(q[0]-.5)*B.a,y=(q[1]-.5)*B.b*(B.f?-1:1),z=q[2]*B.h-.02,o=[B.o[0]-L/2,B.o[1]+FY,B.o[2]-W/2];return o.map((c,i)=>c+t[i]*x+v[i]*y+n[i]*z);}
