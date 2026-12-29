'use strict';
/* ==== ハルシャの軽車両：最初に借りる小型運搬車（作者の指示 2026-12-29「最初に借りる見本車両を徹底的にブラッシュアップ」→「イラストから作らせた車両のデザインと造形を参照して…徹底的に作り直して」） ====
   外側の12種類の部品（hs_〇〇）の形は js/town-form.js、登録は js/town-walkers.js。ここは色と組み立てだけ。1つずつ貼る部品で組み、専用の胴体は作らない */
const HSC={EA:'#b39d6e',BL:'#6f8890',TE:'#8a6a55',WH:'#cfcabb',CL:'#c2b48c',ST:'#56738a',SH:'#5c6472',DK:'#22262b'};
/* ================= 最初に借りる車両（SAMPLEV.hauler。js/vehicle.js が呼ぶ） =================
   車台は前と同じ 8×4。部屋・持ち場・家具・足回りの働きは前と同じ物を残し、外側と並べ方を替える。
   履帯は車体の横へ出して床を低くする（前は履帯の上に車体が載り、背の高い箱に見えた） */
const hsPc=(a,b,c)=>({c:[a,b,c],p:'solid'}),HSP={rws:hsPc('#8f8059','#4b5357','#b39d6e'),lookout:hsPc('#b39d6e','#4b5357','#8f8059'),container2:hsPc('#6f8890','#56696f','#b39d6e'),generator:hsPc('#8f8059','#4b5357','#b39d6e'),tank:hsPc('#a89a78','#4b5357','#8f8059'),
  sofa:hsPc('#7d9bb0','#d8cdb0','#b5877a'),rug:hsPc('#56738a','#d8cdb0','#a87d69'),bed:hsPc('#d8cdb0','#7d9bb0','#a87d69'),kitchen:hsPc('#d5c8a6','#8badc2','#a87d69')};
function hsHauler(){setSize('S',false);svReset();items=[];newLevels();rect(0,2,0,7,3,1);frect(0,2,0,7,3,2);rebuildOcc();
  Object.assign(CFG,{trk:'rubber',under:false,clear:.45,tw:.66,wr:.38,col:HSC.EA,body:'plain',nose:'none',rear:'flat',railOn:false,marker:false,acc:{ant:false,boxes:false,grille:false,lights:false,pipes:false},paint:{col:HSC.EA}});CFG['endT']={N:{off:1},R:{off:1}}; // 前と後ろの標準の形は出さず、下の部品で組む
  add('bed',2,0,0);add('kitchen',2,3,0);add('door',2,2);add('repair',4,0,2);add('sofa',4,3,0);add('lamp',6,3);add('bridge',6,0,1);add('gunner',5,1,1);add('lookout',7,3,0);add('rug',3,1);
  add('generator',0,0,0);add('tank',0,3,0);
  add('container2',0,1,0);
  add('rws',7,1,0,1);
  for(const o of items)if(HSP[o.t])o.pc=JSON.parse(JSON.stringify(HSP[o.t]));
  for(const [i,j] of[[6,-1],[7,-1],[5,3],[7,3]])EDG[0].set(i+','+j+',1',{t:'window',st:'tall'});
  const B=[];for(const k of['hs_nose','hs_cab','hs_bump','hs_tarp','hs_gate','hs_load'])twSet(B,k,2,1);for(const s of[1,-1])for(const k of['hs_nich','hs_side','hs_rim','hs_skir'])twSet(B,k,2,s);twAt(B,'hs_fin',2,1);twAt(B,'hs_pipe',2,1);
  // 装甲：外側の鉄板の裏に、薄い装甲板を入れる（外の形は変えずに、前の車両と同じくらいの防護力にする。貼った部品だけでは防護力にならない）。奥の見えるくぼみと、荷台側の壁には入れない
  for(let j=-1;j<=W;j++)for(let i=-1;i<=L;i++)for(const d of[0,1]){const w=wpFace(0,i,j,d);if(w&&w.face!=='back'&&(w.face==='front'||EDG[0].has(i+','+j+',1')||d===1&&(i===3||i===4)))SKIN[0].set(i+','+j+','+d,Object.assign({},SKIN[0].get(i+','+j+','+d),{wa:[0,1,2].map(()=>w.face==='front'?['plates','scrap','ledp']:['plates','scrap'])}));}
  CFG.bk=B;rebuildOcc();buildTrack();tracksToCustom();for(const u of CFG.tracks)u.pc=hsPc('#6a665a','#454746','#8f8059');}
