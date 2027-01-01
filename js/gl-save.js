'use strict';
/* ==== 描く命令のむだを省く（作者の指摘 2027-01-01「製造の画面、戦闘試験の画面がカクつくことが増えました」） ====
   部品を1つ描くたびに、色・濃さ・光・霧などの値を全部送り直していた。10台の戦いでは1コマに約4万回になり、1コマの時間の大半を使っていた。
   ここで前に送った値を覚え、同じ値なら送らない。絵は1点も変わらない。
   決まり：描く命令は、かならず gl.〇〇 の形で呼ぶ（WebGL2RenderingContext.prototype から直に呼ぶと、覚えている値とずれる）。
   js/game.js より前に読み、game.js が描く画面を作ったすぐ後に glSave(gl) を呼ぶ（値の置き場所を1つでも先に調べると、覚えが2つに分かれるため） */
const GLSV={on:true,n:0,skip:0};
function glSave(gl){const o={},B=k=>o[k]=gl[k].bind(gl),L=new WeakMap();for(const k of['getUniformLocation','useProgram','deleteProgram','linkProgram','enable','disable','bindVertexArray','deleteVertexArray'])B(k);
  // 同じ名前の置き場所は、いつも同じ物を返す（2つに分かれると、片方で送った値をもう片方が知らないため）。「x」と「x[0]」も同じ
  gl.getUniformLocation=(p,n)=>{let M=L.get(p);if(!M)L.set(p,M=new Map());const k=String(n).replace(/\[0\]$/,'');let u=M.get(k);if(u===undefined){u=o.getUniformLocation(p,n);if(u)M.set(k,u);}return u;};
  gl.linkProgram=p=>{L.delete(p);return o.linkProgram(p);};
  let P;gl.useProgram=p=>{if(GLSV.on&&p===P)return;P=p;o.useProgram(p);};gl.deleteProgram=p=>{if(p===P)P=undefined;o.deleteProgram(p);};
  let V;gl.bindVertexArray=v=>{if(GLSV.on&&v===V)return;V=v;o.bindVertexArray(v);};gl.deleteVertexArray=v=>{if(v===V)V=undefined;o.deleteVertexArray(v);};
  const C=new Map();gl.enable=c=>{if(GLSV.on&&C.get(c)===1)return;C.set(c,1);o.enable(c);};gl.disable=c=>{if(GLSV.on&&C.get(c)===0)return;C.set(c,0);o.disable(c);};
  // 1つの値
  for(const k of['uniform1f','uniform1i']){const f=B(k);gl[k]=(u,x)=>{if(!u)return;if(GLSV.on&&u._s===x)return;u._s=x;f(u,x);};}
  // いくつかの値を並べて送る物
  for(const[k,n]of[['uniform2f',2],['uniform3f',3],['uniform4f',4]]){const f=B(k);gl[k]=(u,a,b,c,d)=>{if(!u)return;const v=u._v;if(v&&GLSV.on&&v.length===n&&v[0]===a&&v[1]===b&&(n<3||v[2]===c)&&(n<4||v[3]===d))return;u._v=n===2?[a,b]:n===3?[a,b,c]:[a,b,c,d];n===2?f(u,a,b):n===3?f(u,a,b,c):f(u,a,b,c,d);};}
  {const f=B('uniform1fv');gl.uniform1fv=(u,...r)=>{if(!u)return;u._s=undefined;f(u,...r);};}
  const same=(v,a,n)=>{if(!v||v.length!==n)return false;for(let i=0;i<n;i++)if(v[i]!==a[i])return false;return true;},put=(u,a,n)=>{let v=u._v;if(!v||v.length!==n)v=u._v=new Array(n);for(let i=0;i<n;i++)v[i]=a[i];};
  for(const[k,n]of[['uniform2fv',2],['uniform3fv',3],['uniform4fv',4]]){const f=B(k);gl[k]=(u,a,...r)=>{if(!u)return;if(r.length||a.length!==n){u._v=null;return f(u,a,...r);}if(GLSV.on&&same(u._v,a,n))return;put(u,a,n);f(u,a);};}
  for(const[k,n]of[['uniformMatrix3fv',9],['uniformMatrix4fv',16]]){const f=B(k);gl[k]=(u,t,a,...r)=>{if(!u)return;if(r.length||t||a.length!==n){u._v=null;return f(u,t,a,...r);}if(GLSV.on&&same(u._v,a,n))return;put(u,a,n);f(u,t,a);};}
}
