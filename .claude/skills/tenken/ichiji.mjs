// 点検用のブラウザの一時ファイルの置き場所。Cドライブが2度いっぱいになったため、Dドライブに作り、終わったら消す（作者が了承 2026-12-26）。
//   import {tmpRoot,newProf,endProf} from './ichiji.mjs'
import fs from 'fs';import os from 'os';import path from 'path';import {spawnSync} from 'child_process';
const WORK='D:/Documents/crawler-camping/work';
export const tmpRoot=()=>{const d=process.env.CRAWLER_TMP||(fs.existsSync(WORK)?WORK+'/ichiji':path.join(os.tmpdir(),'crawler-ichiji'));fs.mkdirSync(d,{recursive:true});return path.resolve(d);};
// 新しい置き場所を1つ作る。途中で止まって消し残った物（この仕組みが作った p- で始まる物で、半日より古い）も片付ける
export const newProf=name=>{const R=tmpRoot();for(const n of fs.readdirSync(R))if(n.startsWith('p-'))try{const f=path.join(R,n);if(Date.now()-fs.statSync(f).mtimeMs>432e5)fs.rmSync(f,{recursive:true,force:true});}catch{}
 return fs.mkdtempSync(path.join(R,'p-'+name+'-'));};
// 自分が始めたブラウザを閉じきってから消す（閉じる前に消すと、使用中で残る）。消えたら true
export const endProf=(prof,ch)=>{if(path.dirname(path.resolve(prof))!==tmpRoot()||!path.basename(prof).startsWith('p-'))throw new Error('この仕組みが作った場所ではない：'+prof);
 if(ch&&ch.exitCode===null&&ch.pid)spawnSync('taskkill',['/F','/T','/PID',String(ch.pid)],{stdio:'ignore',timeout:8000});
 // 閉じた直後は、Windows がまだ中のファイルをつかんでいて消せないことがある。少し待って、最長15秒やり直す
 const t=Date.now();while(fs.existsSync(prof)&&Date.now()-t<15000){try{fs.rmSync(prof,{recursive:true,force:true});}catch(e){endProf.why=e.code+' '+e.path;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500);}}
 return !fs.existsSync(prof);};
