// 公開の前の自動点検。ゲームのフォルダは読むだけ。使い方は同じフォルダの SKILL.md
import http from 'http';import fs from 'fs';import path from 'path';import {spawn,spawnSync} from 'child_process';import {fileURLToPath} from 'url';import {tmpRoot} from './ichiji.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),A=process.argv.slice(2),flag=n=>A.includes('--'+n);
const ROOT=path.resolve(A.find(a=>!a.startsWith('--'))||path.join(HERE,'../../..'));
const RESCUE=process.env.CRAWLER_BACKUP||'D:/Documents/voxel-tools/rescue_20261220/crawler_backup.json';
const LIST=path.join(HERE,'order-known.json'),LIMIT=1000*(+(A.find(a=>a.startsWith('--limit='))||'').slice(8)||55),ONLY=(A.find(a=>a.startsWith('--only='))||'').slice(7),T0=Date.now(),R=[];
const ok=(n,b,d='')=>R.push([b?'OK':'NG',n,d]);

// ---- 1. ファイルの点検（1秒ほど）
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const src=[...html.replace(/document\.write\([^\n]*/g,'').matchAll(/<script src="(js\/[^"?]+)(?:\?v=([^"]+))?"/g)].map(m=>({f:m[1].slice(3),v:m[2]}));
// タイトル画面（title.js）がいちばん先に動き、ほかは <template id="gameFiles"> の中の順に読む
{const i=src.findIndex(s=>s.f==='title.js'),box=(html.match(/<template id="gameFiles">[\s\S]*?<\/template>/)||[''])[0],out=src.filter(s=>s.f!=='title.js'&&!box.includes('js/'+s.f+'?'));ok('部品がタイトル画面より先に動かない',i>=0&&!!box&&!out.length,out.map(s=>s.f).join(','));if(i>0)src.unshift(...src.splice(i,1));}
const vs=[...new Set(src.map(s=>s.v))];ok('読み込みの印（?v=）が1つにそろっている',vs.length===1&&!!vs[0],vs.join(','));
{const i=src.findIndex(s=>s.f==='debug.js');if(i>=0)src.splice(i,1);} // 調整パネルは ?debug=1 のときだけ
const lost=src.filter(s=>!fs.existsSync(path.join(ROOT,'js',s.f))).map(s=>s.f);ok('読み込むファイルが全部ある',src.length>0&&!lost.length,src.length+'個 '+lost.join(','));
const names=new Set(src.map(s=>s.f)),orphan=fs.readdirSync(path.join(ROOT,'js')).filter(f=>f.endsWith('.js')&&f!=='debug.js'&&!names.has(f));
ok('読み込まれていないファイルがない',!orphan.length,orphan.join(','));
// 起動（start.js）より前のファイルが、後のファイルの物を使っていないか。前から有る物は order-known.json に覚えてある
const at=src.findIndex(s=>s.f==='start.js'),txt=s=>fs.readFileSync(path.join(ROOT,'js',s.f),'utf8'),late=new Map(),now=[];
if(at<0||lost.length)ok('起動の順番',false,'調べられない');else{
 const decl=t=>[...t.matchAll(/^(?:async )?function\*? ?([\w$]+)|^(?:const|let|var) ([\w$]+)/gm)].map(m=>m[1]||m[2]);
 const early=new Set(src.slice(0,at+1).flatMap(s=>decl(txt(s))));
 for(const s of src.slice(at+1))for(const n of decl(txt(s)))if(!early.has(n))late.set(n,s.f);
 for(const s of src.slice(0,at+1)){const t=txt(s).replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|\s)\/\/.*$/gm,' ');
  for(const w of new Set(t.match(/(?<![.\w$'"])[A-Za-z_$][\w$]*/g)||[]))if(late.has(w))now.push(s.f+' → '+w+'（'+late.get(w)+'）');}
 now.sort();if(flag('learn')){fs.writeFileSync(LIST,JSON.stringify(now,null,1)+'\n');console.log('覚えた：'+now.length+'個');process.exit(0);}
 const known=new Set(JSON.parse(fs.readFileSync(LIST,'utf8'))),neu=now.filter(x=>!known.has(x));
 ok('起動より前のファイルが、後のファイルの物を新しく使っていない',!neu.length,neu.length?neu.length+'個：'+neu.slice(0,6).join('、'):'前から有る'+now.length+'個だけ');}

// 値段の検査（js/price.js の PXF.check。食べ物の運搬がもうかる・同じ街の売り買いでもうからない など）
try{const L=new Function('localStorage',fs.readFileSync(path.join(ROOT,'js/price.js'),'utf8')+';return PXF.check();')({getItem:()=>null}),b=L.filter(x=>!x[0]);ok('値段の検査',L.length>0&&!b.length,b.length?b.map(x=>x[1]).join('、'):L.length+'件とも ok');}catch(e){ok('値段の検査',false,e.message);}

// ---- 2. 開く点検（ブラウザ）
if(!flag('files'))await browser();
for(const r of R)console.log(r.join('  '));
const ng=R.filter(r=>r[0]==='NG').length;console.log((ng?'不合格 '+ng+'件':'合格')+'  '+((Date.now()-T0)/1000).toFixed(0)+'秒');process.exit(ng?1:0);

async function browser(){
 const CH=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p=>p&&fs.existsSync(p));
 if(!CH)return ok('開く点検',false,'Chrome が見つからない');if(!fs.existsSync(RESCUE))return ok('開く点検',false,'作者の保存データの写しが見つからない：'+RESCUE);
 // 描く準備の覚えを使い回すため、作業用のプロフィールを残す。同時に動いたときは別の番号を使う
 let prof,lock;for(let i=0;i<6&&!lock;i++){prof=path.join(tmpRoot(),'crawler-tenken-'+i);fs.mkdirSync(prof,{recursive:true});const L=path.join(prof,'tenken.pid');
  try{const p=+fs.readFileSync(L,'utf8');try{process.kill(p,0);continue;}catch{fs.unlinkSync(L);}}catch{}
  try{fs.writeFileSync(L,String(process.pid),{flag:'wx'});lock=L;}catch{}}
 if(!lock)return ok('開く点検',false,'ほかの点検が動いている');
 const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.wav':'audio/wav'};
 const serve=()=>new Promise(r=>{const s=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]);a.setHeader('Cache-Control','no-store');
   if(u==='/__blank'){a.setHeader('Content-Type','text/html');return a.end('<html></html>');}if(u==='/favicon.ico'){a.statusCode=204;return a.end();}
   const f=path.resolve(ROOT,'.'+(u==='/'?'/index.html':u));if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){a.statusCode=404;return a.end();}
   a.setHeader('Content-Type',MT[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(a);}).listen(0,'127.0.0.1',()=>r(s));});
 let ch;const start=()=>spawn(CH,['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--no-default-browser-check','--mute-audio','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:['ignore','ignore','pipe']});
 const S=[];let bye=null;try{
  // 前の Chrome が終わりきっていないと、始まってもすぐ閉じる。そのときは少し待ってやり直す
  let url=null;for(let k=0;k<8&&!url;k++){ch=start();url=await new Promise(r=>{let b='';ch.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)r(m[0]);});ch.once('exit',()=>r(null));setTimeout(()=>r(null),12000);});if(!url){ch.kill();await new Promise(r=>setTimeout(r,1500));}}
  if(!url)throw new Error('Chrome が始まらない');
  const ws=new WebSocket(url);await new Promise(r=>ws.onopen=r);let id=0;const P=new Map(),EV=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=P.get(m.id);P.delete(m.id);m.error?p[1](new Error(m.error.message)):p[0](m.result);}else EV.forEach(f=>f(m));};
  const send=(method,params={},sessionId)=>new Promise((a,b)=>{P.set(++id,[a,b]);ws.send(JSON.stringify({id,method,params,sessionId}));});
  const tab=(name,o)=>{const t=Date.now();let step='始め',tid;const run=(async()=>{
    const sv=await serve();S.push(sv);const base='http://127.0.0.1:'+sv.address().port;
    const {targetId}=await send('Target.createTarget',{url:'about:blank',newWindow:true}),{sessionId:s}=await send('Target.attachToTarget',{targetId:tid=targetId,flatten:true});
    const err=[];let load;EV.push(m=>{if(m.sessionId!==s)return;const p=m.params;
     if(m.method==='Page.loadEventFired')load&&load();
     if(m.method==='Runtime.exceptionThrown')err.push(p.exceptionDetails.exception?.description?.split('\n')[0]||p.exceptionDetails.text);
     if(m.method==='Runtime.consoleAPICalled'&&(p.type==='error'||p.type==='warning'))err.push(p.args.map(a=>a.description?.split('\n')[0]||a.value).join(' '));
     if(m.method==='Network.responseReceived'&&p.response.status>=400)err.push('読めない '+p.response.url.replace(base,''));});
    await send('Page.enable',{},s);await send('Runtime.enable',{},s);await send('Network.enable',{},s);await send('Emulation.setDeviceMetricsOverride',{width:1024,height:768,deviceScaleFactor:1,mobile:false},s);
    const go=async u=>{const l=new Promise(r=>load=r);await send('Page.navigate',{url:base+u},s);await l;if(u==='/__blank')return;
     // タイトルの間に部品が動いていないかを見てから「旅を続ける」を押し、遊べるようになるまで待つ
     if(!await ev("typeof GAMEREADY!=='undefined'"))throw new Error('タイトル画面（title.js）が動いていない');
     if(await ev("sessionStorage.getItem('crawlerNoTitle')!=='1'")){if(await ev("typeof BOOTERR!=='undefined'"))throw new Error('タイトルの間に部品が動いている');await ev("document.getElementById('tPlay').click()");}
     await ev('GAMEREADY.then(()=>1)');};
    const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true},s);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description?.split('\n')[0]||'式の間違い');return r.result.value;};
    // 裏の画面では requestAnimationFrame が来ないので、描く関数 frame() をじかに呼ぶ
    const SIG='JSON.stringify([items.length,(CFG.bs||[]).length,(CFG.bk||[]).length,(CFG.bs||[]).map(s=>s.e).sort().join()])',frames='(async()=>{for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,60));frame(.016);}})()';
    step='保存データを入れる';await go('/__blank');await ev("localStorage.clear();sessionStorage.clear()"); // 入口の番号が前の点検と重なると、前の保存データが残っている
    if(o.seed){await ev(`(()=>{const d=${JSON.stringify(o.seed)};for(const k in d)localStorage.setItem(k,d[k]);})()`);}
    step='開く';await go('/');await ev(frames);let sig=null;
    if(o.act){step='車両を替える';await ev(o.act);sig=await ev(SIG);await ev(frames);step='読み込み直す';await go('/');await ev(frames);}
    step='調べる';const st=JSON.parse(await ev(`JSON.stringify({boot:BOOTERR&&String(BOOTERR),stuck:Object.keys(localStorage).filter(k=>k.includes('crawlerStuck_')).length,n:items.length,b:(CFG.bs||[]).length})`));
    const sg=await ev(SIG),same=sig===null||sig===sg,bad=[];if(st.boot)bad.push('起動の間違い '+st.boot);if(st.stuck)bad.push('開けない車両として残された');if(o.test){const m=await ev(o.test).catch(e=>e.message);if(m)bad.push(m);}if(!same)bad.push('保存の前後で部品が違う');if(err.length)bad.push('記録の間違い'+err.length+'件：'+[...new Set(err)].slice(0,3).join(' | '));
    if(flag('shot')){const im=await send('Page.captureScreenshot',{format:'jpeg',quality:75},s);const f=path.join(tmpRoot(),'tenken_'+o.k+'.jpg');fs.writeFileSync(f,Buffer.from(im.data,'base64'));bad.shot=f;}
    ok(name,!bad.length,(bad.join('、')||'家具・設備'+st.n+'個、表面の部品'+st.b+'個')+' '+((Date.now()-t)/1000).toFixed(0)+'秒'+(bad.shot?' '+bad.shot:''));
   })();
   return Promise.race([run,new Promise((_,b)=>setTimeout(()=>b(new Error('時間切れ（'+step+'の途中）')),LIMIT))]).catch(e=>ok(name,false,e.message)).then(()=>tid&&send('Target.closeTarget',{targetId:tid}).catch(()=>{}));};
  const seed=Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(RESCUE,'utf8'))).filter(([k])=>k.startsWith('crawler')));
  const lift="(()=>{newSample('minirv');const L=['l_simple','l_fold','l_spiral','l_front'].map(k=>'wArm_'+k),q=(CFG.bs||[]).filter(s=>/^wArm_/.test(s.e)).slice(0,4);if(!q.length)throw new Error('ミニRVに替えられる部品がない');q.forEach((s,i)=>s.e=L[i]);changed(true);})()";
  // 本当に描かれているかを、描く関数が呼ばれた数で見る（描く所の間違いは、ゲームが黙って飛ばすことがある）
  const drawn="(()=>{let n=0;const f=ladDraw;ladDraw=function(){n++;return f.apply(this,arguments);};const q=LITEH.part;LITEH.part=0;/* 前に作った形の使い回し（js/light.js）を止めて、本当に作らせる */try{buildVehicle();}finally{ladDraw=f;LITEH.part=q;}return n?'':'昇降の部品が描かれていない';})()";
  // 全種類の部品（ITEMS）を1つずつ置き、読み込み直したあと、今の車両と保存データの両方に残っているかを見る（start.js より後のファイルで足す部品が消えた不具合 2026-12-24）
  const every=q=>"(()=>{newSample('hauler');setSize('L',false);svReset();preset();changed(true);const S=[],NO=[];for(let k=0;k<NLV;k++)for(let j=0;j<W;j++)for(let i=0;i<L;i++)S.push([k,i,j]);let n=0;const KS=Object.keys(ITEMS).filter((t,i)=>!['door','engine'].includes(t)&&i%6==="+q+");for(const t of KS){const o={id:nextId++,t,i:0,j:0,r:0,lv:0},p=S.find(([k,i,j])=>{o.lv=k;o.i=i;o.j=j;return tilesOf(o).every(([a,b])=>inB(a,b)&&surf(k,a,b));});if(p){items.push(o);n++;}else NO.push(t);}save();sessionStorage.setItem('tenkenAll',JSON.stringify(items.map(o=>o.t==='floorhatch'?'ladder':o.t).sort()));if(NO.length)throw new Error('置けない部品 '+NO.length+'：'+NO);})()";
  const kept="(()=>{const A=JSON.parse(sessionStorage.getItem('tenkenAll')),f=l=>A.filter(t=>!l.includes(t)),a=f(items.map(o=>o.t));save();const b=f(JSON.parse(localStorage.getItem(SAVEKEY)||localStorage.getItem('crawlerBuild_'+SAVEKEY)).items.map(o=>o.t));return a.length||b.length?'消えた部品 '+a.length+'・保存から消えた部品 '+b.length+'：'+a.slice(0,3):'';})()";
  const J=[['まっさらで開く',{k:'new'}],['作者の保存データの写しで開く',{k:'rescue',seed}],['ミニRV（そのまま）を保存して読み込み直す',{k:'minirv',act:"newSample('minirv')"}],['ミニRV（昇降の部品付き）を保存して読み込み直す',{k:'lift',act:lift,test:drawn}],...[0,1,2,3,4,5].map(q=>['全種類の部品を置いて読み込み直す（'+(q+1)+'/6）',{k:'every'+(q+1),act:every(q),test:kept}])];
  bye=()=>send('Browser.close');for(const j of J)if((ONLY||'new,rescue,lift').split(',').some(k=>k===j[1].k||k==='every'&&j[1].k.startsWith('every')))await tab(...j);   // 同時に開くと描く処理が取り合いになって進まないので、1つずつ
 }catch(e){ok('開く点検',false,e.message);}finally{if(ch){const dead=new Promise(r=>ch.exitCode!==null?r():ch.once('exit',r));if(bye)bye().catch(()=>{});await Promise.race([dead,new Promise(r=>setTimeout(r,4000))]);if(ch.exitCode===null){spawnSync('taskkill',['/F','/T','/PID',String(ch.pid)],{stdio:'ignore',timeout:8000});ch.kill();}}S.forEach(s=>{s.closeAllConnections();s.close();});try{fs.unlinkSync(lock);}catch{}}
}
