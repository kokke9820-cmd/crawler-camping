// 速さの見比べ表：見本の車両を全部組み立て、地面ごとの最高の速さ・形と高さで遅くなる分・加速・燃料を並べる。
// 前に記録した数字（hayasa.json）と比べ、1割より大きく変わった車両と、約束（四輪90km/h以上・二輪100km/h以上）に届かない車両に印を付ける。
//   node .claude/skills/tenken/hayasa.mjs          見比べるだけ
//   node .claude/skills/tenken/hayasa.mjs --save   今の数字を記録する（作者が了承した速さになったとき）
import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';import {spawn} from 'child_process';
const HERE=path.dirname(path.resolve(process.argv[1])),ROOT=path.resolve(HERE,'../../..'),prof=fs.mkdtempSync(path.join(os.tmpdir(),'hayasa-')),REC=path.join(HERE,'hayasa.json');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.wav':'audio/wav'};
const sv=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.resolve(ROOT,'.'+(u==='/'?'/index.html':u));if(!f.startsWith(ROOT)||!fs.existsSync(f)||!fs.statSync(f).isFile()){a.statusCode=404;return a.end();}a.setHeader('Content-Type',MT[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(a);});
await new Promise(r=>sv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+sv.address().port;
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--mute-audio','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:['ignore','ignore','pipe']});
const url=await new Promise(r=>{let b='';ch.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m)r(m[0]);});});
const ws=new WebSocket(url);await new Promise(r=>ws.onopen=r);let id=0;const P=new Map();let load;const err=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=P.get(m.id);P.delete(m.id);m.error?p[1](new Error(m.error.message)):p[0](m.result);}else{if(m.method==='Page.loadEventFired'&&load)load();if(m.method==='Runtime.exceptionThrown')err.push(m.params.exceptionDetails.exception?.description?.slice(0,300));}};
const send=(method,params={},sessionId)=>new Promise((a,b)=>{P.set(++id,[a,b]);ws.send(JSON.stringify({id,method,params,sessionId}));});
const {targetId}=await send('Target.createTarget',{url:'about:blank',newWindow:true}),{sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
await send('Page.enable',{},s);await send('Runtime.enable',{},s);await send('Emulation.setDeviceMetricsOverride',{width:1180,height:820,deviceScaleFactor:1,mobile:false},s);
const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true},s);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description?.slice(0,600)||'err');return r.result.value;};
const go=async()=>{const l=new Promise(r=>load=r);await send('Page.navigate',{url:base+'/'},s);await l;};
const sleep=t=>new Promise(r=>setTimeout(r,t));const T0=Date.now(),log=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
let bad=0;try{await go();await sleep(1200);await ev(`(document.getElementById('tBuild')||[...document.querySelectorAll('button')].find(b=>/自由|作る/.test(b.textContent))).click()`);
  let ok=0;for(let i=0;i<120&&!ok;i++){await sleep(400);ok=await ev(`typeof mvState==='function'&&typeof shpNow==='function'&&!document.body.classList.contains('titling')`).catch(()=>0);}if(!ok)throw new Error('ゲームが開きません');await sleep(800);
  const old=fs.existsSync(REC)?JSON.parse(fs.readFileSync(REC,'utf8')):{},now={};log('車両 | 道・固・岩・砂・泥・固い地面の0.3mのでこぼこ(km/h) | 風で 高さで | 1tの馬力 | 95%まで(秒) | 燃料L/km | 前の固い地面');
  for(const v of await ev(`Object.keys(SAMPLEV)`)){const r=await ev(`(()=>{timeScale=0;newSample('${v}');for(const k in INV)delete INV[k];for(const e of engList()){const f=ENGINES[e.t].fuel;if(f&&RES[f])INV[f]=.05;}buildVehicle();calcStats();SHP.M.set(VS,{v:shpNow()});MVC=null;const M=mvState(0),n=x=>Math.round(x);return{n:SAMPLEV['${v}'].n,k:M.k,tall:M.tall,v:[0,1,2,3,4].map(c=>n(M.v(c))).concat(n(M.v(1,0,.3))),a:n(M.v(1,0,0,1,1)-M.v(1,0,0,1,2)),b:n(M.v(1,0,0,1,2)-M.v(1)),p:n(M.hp/M.w),s:+M.acc.toFixed(1),f:+M.perKm(1).toFixed(2)}})()`);
    now[v]=r.v;const o=old[v],w=[];if((r.k==='tire'&&r.v[1]<90)||(r.k==='two'&&r.tall===1&&r.v[1]<100))w.push('約束より遅い');if(!o)w.push('新しい車両');else if(r.v.some((x,i)=>o[i]!=null&&Math.abs(x-o[i])>Math.max(3,o[i]*.1)))w.push('前と大きく違う '+o.join('・'));if(w.length)bad++;
    log(`${r.n} | ${r.v.join('・')} | −${r.a} −${r.b} | ${r.p} | ${r.s} | ${r.f} | ${o?o[1]:'なし'}${w.length?'  ← '+w.join('、'):''}`);}
  if(process.argv.includes('--save')){fs.writeFileSync(REC,'{\n'+Object.entries(now).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');log('記録しました');}
}catch(e){console.log('NG',e.message);bad++;}
console.log(bad||err.length?`見てほしい車両 ${bad}台、ページの間違い ${err.length}件 ${[...new Set(err)].slice(0,3)}`:'印の付いた車両はありません');ch.kill();sv.close();await sleep(500);try{fs.rmSync(prof,{recursive:true,force:true});}catch(e){}process.exit(0);
