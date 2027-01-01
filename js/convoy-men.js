'use strict';
/* ==== 隊に入れる・外す・乗る人を決める・買う（作者の決定 2027-01-01） ==== 画面を持たない働きだけ。画面は別のファイル
   ・どれも、できたら '' を、できなければ理由の短い文を返す
   ・消えない順番：車両の中身を入れ物（crawlerBaseB）に書き終えてから、旅の保存（crawlerBase と crawlerCrew）を pvCommit でまとめて書く。途中で失敗したら全部元へ戻す
   ・隊を組めるのは、街か、自分の基地の近く。車両には操縦者が1人要る。主人公は、自分の車両に残る
   ・街の整備所では、どの街でも買える。隊から外した車両は、基地なら空いている枠へ、街ならその街に預ける（CVY.L の c＝街の名前。預かり賃はなし）
   読む順番：js/convoy.js の後 */
const CVNG='保存できませんでした（端末の保存場所がいっぱいです）';
// 隊を組める場所：{c:街} か {b:基地}。なければ null
function cvHere(){if(BUILDMODE||TOURMODE||TC.on)return null;const c=CITYUI.open&&CITYUI.city||cityAt(VEH.x,VEH.z);if(c)return{c:c.name};const b=BA.L.find(b=>Math.hypot(b.x-VEH.x,b.z-VEH.z)<BA.reach);return b?{b}:null;}
// 車両に乗れる人数：席と寝床の多い方
const CVSEAT=new Map();
function cvSeats(r){if(!r)return 0;if(CVSEAT.has(r.id))return CVSEAT.get(r.id);let a=0,b=0;try{for(const o of JSON.parse(r.d).items||[]){const u=ITEMS[o.t]&&ITEMS[o.t].use;if(!u||!u.slots)continue;if(u.kind==='sleep')b+=u.slots.length;else a+=u.slots.length;}}catch(e){}const n=Math.max(1,a,b);CVSEAT.set(r.id,n);return n;}
const cvRec=e=>{const B=BAB.U.get(e.id);return B&&B.r;};
// その人を、主人公の車両から出せない理由
function cvManWhy(c){if(c.hero)return'主人公は、自分の車両に残ります';if(crew.length<2)return'主人公の車両に、1人は要ります';if(dnIs(c))return'倒れています';if(typeof SUJ!=='undefined'&&SUJ&&SUJ.P.some(p=>p.c===c))return'外で作業中です';return'';}
// 今の場所で、その車両の人や役割を変えられるか
function cvEdWhy(e){if(e.rl==='w'&&e.p&&Math.hypot(e.p[0]-VEH.x,e.p[1]-VEH.z)>600)return'離れた所で待っています';if(e.c){const h=cvHere();if(!h||h.c!==e.c)return e.c+'に預けてあります';}return'';}
/* まとめて書く。f＝変える働き。失敗したら、一覧と名簿を前の姿に戻す */
function cvWrite(f,undo){const L0=CVY.L,E0=CVY.L.map(e=>Object.assign({},e)),C0=CVY.C,K0=crew.slice(),M0=crew.concat(CVY.C).map(c=>[c,c.cv,c.cd]);CVY.L=L0.slice();CVY.C=C0.slice();
  const go=()=>{f();bwCrewOk();const j=baJson();localStorage.setItem('crawlerBase',j);go.want={crawlerBase:j};};
  const ok=pvCommit(go,()=>{CVY.L=L0;L0.forEach((e,i)=>{for(const k of Object.keys(e))delete e[k];Object.assign(e,E0[i]);});CVY.C=C0;crew.length=0;crew.push(...K0);for(const[c,a,b]of M0){if(a)c.cv=a;else delete c.cv;if(b)c.cd=b;else delete c.cd;}if(undo)undo();});
  cvSync();LAND.dirty=1;redecideAll();return ok?'':CVNG;}
const cvOff=(c,id,cd)=>{const i=crew.indexOf(c);if(i>=0){release(c);crew.splice(i,1);}if(!CVY.C.includes(c))CVY.C.push(c);c.cv=id;if(cd)c.cd=1;else delete c.cd;},cvOn2=c=>{CVY.C=CVY.C.filter(x=>x!==c);delete c.cv;delete c.cd;if(!crew.includes(c))crew.push(crewMotion(c,crew.length));};
/* ---------- 入れる ---------- v＝基地か街の土地に停めた車両（b と s はその場所）、または街に預けた車両の e */
function cvJoin(o,c,rl,sd){const n=cvIn().length+2;if(n>CVY.max)return`隊は、主人公の車両を入れて${CVY.max}台までです`;if(!c||!crew.includes(c)&&!CVY.C.includes(c))return'操縦者を選びましょう';if(c.cd)return`${c.name}は、ほかの車両を操縦しています`;const y=crew.includes(c)?cvManWhy(c):'';if(y)return y;
  if(o.e){const e=o.e,w=cvEdWhy(e);if(w)return w;if(!cvRec(e))return'この車両を読み込めません';return cvWrite(()=>{delete e.c;e.rl=rl||e.rl||'f';delete e.p;if(sd)e.sd=sd;else delete e.sd;cvOff(c,e.id,1);});}
  const{s,v}=o,r=pvR(v);if(!r||typeof r.d!=='string')return'この車両を読み込めません';const s0=s.v,q={};for(const k of['fuel','heavy','oil','coal'])if(r.inv&&r.inv[k]>0)q[k]=r.inv[k];
  return cvWrite(()=>{s.v=s.v.filter(x=>x!==v);CVY.L.push(Object.assign({id:v.id,n:v.n||r.name||'車両',rl:rl||'f',q},sd?{sd}:{}));cvOff(c,v.id,1);},()=>{s.v=s0;});}
/* ---------- 外す ---------- 人は主人公の車両へ戻る。燃料の残りは、車両の中身に書いてから */
async function cvLeave(e){if(BAV.busy||CVY.busy)return'準備中です。もう一度押してください';const w=cvEdWhy(e);if(w)return w;const h=cvHere();if(!h)return'隊から外せるのは、街か自分の基地です';const r=cvRec(e);if(!r)return'この車両を読み込めません';let S=null,f=null;
  if(h.b){if(pvAll(h.b).length>=BAV.max)return`1つの基地に${BAV.max}台までです`;let y='停める枠がありません';for(const s of h.b.A)if(baPk(s)){f=pvFit(s,r.box);if(typeof f!=='string'){S=s;break;}y=f;}if(!S)return y;}
  BAV.busy=true;try{const i0=r.inv;r.inv=Object.assign({},r.inv);if(e.q)for(const k of['fuel','heavy','oil','coal'])if(e.q[k]>1e-6)r.inv[k]=e.q[k];else delete r.inv[k];try{await pvPut(r);}catch(x){r.inv=i0;return CVNG;}
   const s0=S&&S.v;return cvWrite(()=>{for(const c of cvMan(e.id))cvOn2(c);if(S){CVY.L=CVY.L.filter(x=>x!==e);S.v=(S.v||[]).concat({id:e.id,u:f.u,al:f.al,n:e.n});}else{e.c=h.c;delete e.p;}},()=>{if(S)S.v=s0;});}finally{BAV.busy=false;}}
// 荒野で乗り移れるのは、両方が止まって近くに並んでいるときだけ
function cvBoardWhy(e){if(cvHere())return'';const U=CVY.U.find(U=>U.e===e);return Math.abs(VEH.v||0)>1||!U||U.hid||Math.abs(U.v)>2||Math.hypot(U.x-VEH.x,U.z-VEH.z)>70?'車両を止めて、近くに並んでから乗り移れます':'';}
/* ---------- 乗る人 ---------- to＝隊の車両（null＝主人公の車両）、drv＝操縦者にする */
function cvMove(c,to,drv){const fr=c.cv?cvE(c.cv):null;if(!fr){const y=cvManWhy(c);if(y&&to)return y;}else{const w=cvEdWhy(fr);if(w)return w;}if(to){const w=cvEdWhy(to);if(w)return w;if(to.c)return'預けてある車両には乗れません';}
  if(fr===to&&!(drv&&!c.cd))return'';for(const q of[fr,to])if(q&&fr!==to){const w=cvBoardWhy(q);if(w)return w;}if(fr&&fr!==to&&c.cd&&cvMan(fr.id).length<2)return`${fr.n}の操縦者がいなくなります。先に、代わりの人を選びましょう`;
  if(to&&fr!==to&&cvMan(to.id).length>=cvSeats(cvRec(to))){/* 満員のとき、操縦者を替えるなら入れ替える */if(!drv)return`${to.n}は、${cvSeats(cvRec(to))}人までです`;const d=cvDrv(to.id);return cvWrite(()=>{if(fr){const k=c.cd;cvOff(d,fr.id,k);}else cvOn2(d);cvOff(c,to.id,1);});}
  return cvWrite(()=>{if(fr&&fr!==to&&c.cd){const n=cvMan(fr.id).filter(x=>x!==c).sort((a,b)=>skillLv(b,'driver')-skillLv(a,'driver'))[0];n.cd=1;}if(!to){cvOn2(c);return;}if(drv){const d=cvDrv(to.id);if(d)delete d.cd;}cvOff(c,to.id,drv);});}
function cvRole(e,rl,sd){if(!CVR[rl])return'';const w=cvEdWhy(e);if(w)return w;if(e.rl===rl&&(e.sd||0)===(sd||0))return'';const U=CVY.U.find(U=>U.e===e);return cvWrite(()=>{e.rl=rl;if(sd)e.sd=sd;else delete e.sd;if(rl==='w'){if(U&&!U.hid)e.p=[U.x,U.z,U.front>0?U.h:cbWrap(U.h+Math.PI)];else delete e.p;}else delete e.p;});}
/* ---------- 買う ---------- 車庫の車両を、街の整備所で組み立ててもらう。c＝操縦者。いなければ、その街に預ける */
async function cvBuy(id,c,rl){const h=cvHere();if(!h||!h.c)return'買えるのは、街の整備所です';if(BAV.busy)return'';const q=pvQuote(id);if(!q)return'この車両は組み立てられませんでした';if(CR<q.price)return`あと${ecCr(q.price-Math.floor(CR))}足りません`;if(c){if(!crew.includes(c)&&!CVY.C.includes(c))return'操縦者を選びましょう';if(cvIn().length+2>CVY.max)return`隊は、主人公の車両を入れて${CVY.max}台までです`;const y=c.cd?`${c.name}は、ほかの車両を操縦しています`:crew.includes(c)?cvManWhy(c):'';if(y)return y;}
  BAV.busy=true;try{const r={id:pvId(),k:'v',t:Date.now(),d:q.d,eco:{base:q.base,guild:null},ev:q.d,inv:Object.assign({},q.inv),name:q.name,img:q.img,slot:id,g:q.g,sg:q.sg,box:q.box,L:q.L,W:q.W,cap:q.cap,fr:q.fr};try{await pvPut(r);}catch(e){return CVNG;}
   BAB.U.set(r.id,{r,m:[]});const c0=CR;return cvWrite(()=>{const e={id:r.id,n:r.name,rl:rl||'f',q:Object.assign({},q.inv)};if(!c)e.c=h.c;CVY.L.push(e);if(c)cvOff(c,r.id,1);CR-=q.price;saveCr();},()=>{CR=c0;});}finally{BAV.busy=false;}}
/* ---------- 街で燃料を入れる ---------- [入る量 kL, 代金] */
function cvTank(e){const h=cvHere(),f=cvFk(e);if(!h||!h.c||!f)return null;const p=buyPrice(h.c,f[0]);if(p==null)return null;const n=Math.max(0,f[1]-f[2]);return[n,Math.ceil(n*p),f[0]];}
function cvFill(e){const t=cvTank(e);if(!t||t[0]<.001)return'';const k=Math.min(1,Math.floor(CR)/Math.max(1,t[1]));if(k<.02)return'お金が足りません';e.q=e.q||{};e.q[t[2]]=(e.q[t[2]]||0)+t[0]*k;CR-=Math.min(CR,t[1]*k);const U=CVY.U.find(U=>U.e===e);if(U)U.dry=0;saveCr();baSave();return'';}
/* ---------- 操縦者が降りた・いなくなった ---------- 乗っている人の中から替わりを出す。だれもいなければ、街に預ける */
cvLost=()=>{let ch=0;for(const e of cvIn()){if(cvDrv(e.id))continue;const n=cvMan(e.id).sort((a,b)=>skillLv(b,'driver')-skillLv(a,'driver'))[0];ch=1;if(n){n.cd=1;toast(`${e.n}の操縦者は、${n.name}に替わりました`);continue;}const h=cvHere(),c=h&&h.c||MAP.cities.slice().sort((a,b)=>Math.hypot(a.x-VEH.x,a.z-VEH.z)-Math.hypot(b.x-VEH.x,b.z-VEH.z))[0].name;e.c=c;delete e.p;toast(`操縦者がいないので、${e.n}を${c}に預けました`);}if(ch){crewSave();baSave();cvSync();}};
/* ---------- 人員の画面 ---------- 隊の全員を出す。押したときも、全員の名簿で受ける */
if(!BUILDMODE&&!TOURMODE){const r0=renderCrewP;renderCrewP=function(){const A=arguments;return cvAll(()=>r0.apply(this,A));};
 afterLoad(()=>{const B=document.getElementById('crewBox');for(const t of['click','change'])B.addEventListener(t,()=>{if(CVY.all||!CVY.C.length)return;const n=CVY.C.slice();CVY.all=1;crew.push(...n);setTimeout(()=>cvApart(n),0);},true);
  if(cvIn().length)cvLost();});}
