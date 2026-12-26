// 点検用のブラウザの一時ファイルの置き場所（作者が了承 2026-12-27）。
// ブラウザの分（newProf）はCドライブに作り、終わるたびに消す。Dドライブは回る円盤で、いくつもの点検が重なると読み書きの順番待ちになり、1個のファイルに約2.7秒かかった（Cは約0.04秒）。
// Cドライブは前に2度いっぱいになったので、空きが30GBを切ったらDドライブに作る。ほかの一時ファイル（tmpRoot）はDドライブのまま
//   import {tmpRoot,profRoot,newProf,endProf} from './ichiji.mjs'
import fs from 'fs';import os from 'os';import path from 'path';import {spawnSync} from 'child_process';
const WORK='D:/Documents/crawler-camping/work';
export const tmpRoot=()=>{const d=process.env.CRAWLER_TMP||(fs.existsSync(WORK)?WORK+'/ichiji':path.join(os.tmpdir(),'crawler-ichiji'));fs.mkdirSync(d,{recursive:true});return path.resolve(d);};
const CROOT=process.env.LOCALAPPDATA?path.join(process.env.LOCALAPPDATA,'Temp','crawler-ichiji'):null,MINFREE=30*2**30;
export const profRoot=()=>{if(CROOT&&!process.env.CRAWLER_TMP)try{fs.mkdirSync(CROOT,{recursive:true});const f=fs.statfsSync(CROOT);if(f.bavail*f.bsize>=MINFREE)return path.resolve(CROOT);}catch{}return tmpRoot();};
// 新しい置き場所を1つ作る。途中で止まって消し残った物（この仕組みが作った p- で始まる物で、半日より古い）も片付ける
export const newProf=name=>{for(const R of new Set([tmpRoot(),profRoot()]))for(const n of fs.readdirSync(R))if(n.startsWith('p-'))try{const f=path.join(R,n);if(Date.now()-fs.statSync(f).mtimeMs>432e5)fs.rmSync(f,{recursive:true,force:true});}catch{}
 return fs.mkdtempSync(path.join(profRoot(),'p-'+name+'-'));};
// 自分が始めたブラウザを閉じきってから消す（閉じる前に消すと、使用中で残る）。消えたら true
export const endProf=(prof,ch)=>{if(![tmpRoot(),CROOT&&path.resolve(CROOT)].includes(path.dirname(path.resolve(prof)))||!path.basename(prof).startsWith('p-'))throw new Error('この仕組みが作った場所ではない：'+prof);
 if(ch&&ch.exitCode===null&&ch.pid)spawnSync('taskkill',['/F','/T','/PID',String(ch.pid)],{stdio:'ignore',timeout:8000});
 // 閉じた直後は、Windows がまだ中のファイルをつかんでいて消せないことがある。少し待って、最長15秒やり直す
 const t=Date.now();while(fs.existsSync(prof)&&Date.now()-t<15000){try{fs.rmSync(prof,{recursive:true,force:true});}catch(e){endProf.why=e.code+' '+e.path;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500);}}
 return !fs.existsSync(prof);};
