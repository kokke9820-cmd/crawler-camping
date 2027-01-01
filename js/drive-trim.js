'use strict';
/* ==== 運転中だけ、車両の外から見えない面を描かない（作者の了承 2027-01-01「お願いします」） ====
   車両の三角形の約4〜6割は、ほかの部品に隠れて外から1度も見えない。運転中はそこを省いて描く。形の元（点の並び）は消さず、描く三角形の番号の表（m.tx）だけを足すので、記憶は元の形の約1割しか増えない。
   決め方：車体に固定された形（部屋・面の部品・大型ブロック・足回りの台）だけを、まわり54方向から「三角形の番号を色にした絵」に描き、1度でも写った面と、並びの前後8枚（同じ部品の面）を残す（細いすき間の面は写りにくい。3枚だと、移動要塞の甲板の板のすき間が黒い線になった）。
   - 脚・車輪・履帯・腕・砲塔・扉・窓ガラスは、隠す側に数えない（動くと、その後ろが見えるため）。それらの動く物は省かずに全部描く。
   - 制作の画面・車内・運転手の視点・カメラが車両の中に入ったとき・透かして描くときは、全部描く。
   - 調べるのは運転を始めてから、2コマに1枚ほど（170〜330枚。1枚の手間は約5ミリ秒）。終わるまでは全部描く。形を作り直したら（部品が壊れた・外した など）、その形は番号の表を捨てて、調べ直す。 */
const DTR={use:true,on:0,J:null,key:'',wait:0,P:null,err:0,Q:1024,done:0,nb:8,pn:3000,
  // 調べる向き：[上下の角度, 何方向, ずらし]
  D:(()=>{const D=[[0,1.5],[0,-1.5]];for(const[e,n,o]of[[-.55,6,.1],[-.22,8,.35],[.06,12,0],[.3,10,.2],[.6,9,.05],[1,7,.3]])for(let i=0;i<n;i++)D.push([o+i/n*Math.PI*2,e]);return D;})(),
  drop(m){const x=m&&m.tx;if(!x)return;m.tx=null;gl.deleteBuffer(x.ib);gl.deleteVertexArray(x.vao);},
  // 車体に固定された形の一覧（遠くでだけ出る代わりの形 m.far は入れない）
  list(){const L=[],add=m=>{if(m&&m.tri&&m.tri.count&&!m.tri.ib&&!m.rg&&m.bb&&!L.includes(m))L.push(m);};add(GM.base);add(GM.inner);for(const q of GM.lv||[]){add(q.nw);add(q.wf);add(q.pf);}for(const m of GM.bk||[])if(m){add(m);if(m.fok)add(m.fine);}for(const q of GM.bkS||[]){add(q.m);if(q.m.fok)add(q.m.fine);}return L;},
  keyOf:L=>L.map(m=>(m.fv||0)+'.'+m.tri.count).join(),
  prog(){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec3 aPos;uniform mat3 uR;uniform vec3 uC;uniform vec4 uO;uniform int uB;flat out highp int vI;void main(){vec3 q=uR*(aPos-uC);gl_Position=vec4((q.xy-uO.xy)/uO.z,q.z/uO.w,1.);vI=uB+gl_VertexID/3+1;}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;precision highp int;flat in highp int vI;out vec4 o;void main(){o=vec4(float(vI&255),float((vI>>8)&255),float((vI>>16)&255),255.)/255.;}'));
    gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('見えない面を調べる描き方を作れません');const u={};for(const n of['uR','uC','uO','uB'])u[n]=gl.getUniformLocation(p,n);return{p,u};},
  start(L,key){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];let tot=0;const M=L.map(m=>{for(let k=0;k<3;k++){b[k]=Math.min(b[k],m.bb[k]);b[k+3]=Math.max(b[k+3],m.bb[k+3]);}const q={m,at:tot,n:m.tri.count/3,buf:m.tri.buf};tot+=q.n;return q;});
    const c=[0,1,2].map(k=>(b[k]+b[k+3])/2),h=[0,1,2].map(k=>(b[k+3]-b[k])/2+.02),r=Math.hypot(...h),px=Math.max(.007,r*2/DTR.pn),S=px*DTR.Q/2,T=[];
    for(const[y,e]of DTR.D){const f=[Math.cos(y)*Math.cos(e),Math.sin(e),Math.sin(y)*Math.cos(e)],x=[-Math.sin(y),0,Math.cos(y)],w=[f[1]*x[2]-f[2]*x[1],f[2]*x[0]-f[0]*x[2],f[0]*x[1]-f[1]*x[0]],ex=v=>Math.abs(v[0])*h[0]+Math.abs(v[1])*h[1]+Math.abs(v[2])*h[2],nx=Math.ceil(ex(x)/S),ny=Math.ceil(ex(w)/S),R=new Float32Array([x[0],w[0],-f[0],x[1],w[1],-f[1],x[2],w[2],-f[2]]);
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)T.push([R,(2*i-nx+1)*S,(2*j-ny+1)*S]);}
    DTR.J={key,M,tot,c,r:r+1,S,T,i:0,seen:new Uint8Array(tot+2),b,Q:[],k:0};},
  // 1枚描いて、読み取りを頼む（待たない）
  shot(J){const G=gl,Q=DTR.Q;if(!DTR.P)DTR.P=DTR.prog();const F0=G.getParameter(G.FRAMEBUFFER_BINDING),vp=G.getParameter(G.VIEWPORT),cc=G.getParameter(G.COLOR_CLEAR_VALUE),en=[G.BLEND,G.CULL_FACE,G.POLYGON_OFFSET_FILL,G.SCISSOR_TEST,G.DEPTH_TEST].map(k=>[k,G.isEnabled(k)]);
    if(!J.fb){J.fb=G.createFramebuffer();J.rb=[G.createRenderbuffer(),G.createRenderbuffer()];G.bindFramebuffer(G.FRAMEBUFFER,J.fb);[G.RGBA8,G.DEPTH_COMPONENT24].forEach((f,i)=>{G.bindRenderbuffer(G.RENDERBUFFER,J.rb[i]);G.renderbufferStorage(G.RENDERBUFFER,f,Q,Q);G.framebufferRenderbuffer(G.FRAMEBUFFER,i?G.DEPTH_ATTACHMENT:G.COLOR_ATTACHMENT0,G.RENDERBUFFER,J.rb[i]);});
      J.va=J.M.map(q=>{const v=G.createVertexArray();G.bindVertexArray(v);G.bindBuffer(G.ARRAY_BUFFER,q.buf);G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,STRIDE*4,0);return v;});J.pb=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,J.pb);G.bufferData(G.PIXEL_PACK_BUFFER,Q*Q*4,G.STREAM_READ);J.px=new Uint32Array(Q*Q);}
    G.bindFramebuffer(G.FRAMEBUFFER,J.fb);const good=G.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;
    if(good){const[R,ox,oy]=J.T[J.i],u=DTR.P.u;G.viewport(0,0,Q,Q);for(const[k]of en)if(k!==G.DEPTH_TEST)G.disable(k);G.enable(G.DEPTH_TEST);G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);G.useProgram(DTR.P.p);G.uniformMatrix3fv(u.uR,false,R);G.uniform3fv(u.uC,J.c);G.uniform4f(u.uO,ox,oy,J.S,J.r);
      J.M.forEach((q,i)=>{G.uniform1i(u.uB,q.at);G.bindVertexArray(J.va[i]);G.drawArrays(G.TRIANGLES,0,q.n*3);});G.bindVertexArray(null);G.bindBuffer(G.PIXEL_PACK_BUFFER,J.pb);G.readPixels(0,0,Q,Q,G.RGBA,G.UNSIGNED_BYTE,0);J.fc=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);G.flush();}
    G.bindBuffer(G.PIXEL_PACK_BUFFER,null);G.bindFramebuffer(G.FRAMEBUFFER,F0);G.viewport(...vp);G.clearColor(...cc);for(const[k,v]of en)v?G.enable(k):G.disable(k);G.useProgram(PM.p);if(!good)throw new Error('見えない面を調べる絵を作れません');},
  read(J){const s=gl.clientWaitSync(J.fc,0,0);if(s===gl.TIMEOUT_EXPIRED)return false;gl.deleteSync(J.fc);J.fc=null;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,J.pb);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,J.px);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    const P=J.px,S=J.seen,n=J.tot;let l=0;for(let i=0;i<P.length;i++){const v=P[i]&0xffffff;if(v!==l){l=v;if(v<=n)S[v]=1;}}J.i++;return true;},
  free(){const J=DTR.J;if(!J)return;DTR.J=null;if(J.fc)gl.deleteSync(J.fc);if(J.fb){gl.deleteFramebuffer(J.fb);J.rb.forEach(q=>gl.deleteRenderbuffer(q));J.va.forEach(v=>gl.deleteVertexArray(v));gl.deleteBuffer(J.pb);}},
  // 1つの形の、番号の表を作る
  make(J,q){const m=q.m,S=J.seen,I=new Uint32Array(q.n*3);let n=0;for(let i=0;i<q.n;i++){let k=Math.max(0,i-DTR.nb);const e=Math.min(q.n-1,i+DTR.nb);while(k<=e&&!S[q.at+k+1])k++;if(k<=e){I[n++]=i*3;I[n++]=i*3+1;I[n++]=i*3+2;}}DTR.drop(m);if(n>q.n*3*.92)return;
    const v=mkVAO(PM,LAY_MAIN,STRIDE);gl.deleteBuffer(v.buf);gl.bindVertexArray(v.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.tri.buf);for(const[name,size,off]of LAY_MAIN){const a=PM.a[name];if(a==null||a<0)continue;gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,STRIDE*4,off*4);}
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I.subarray(0,n),gl.STATIC_DRAW);gl.bindVertexArray(null);m.tx={vao:v.vao,ib,it:gl.UNSIGNED_INT,count:n,b:m.tri.buf,n:m.tri.count};},
  // 描く形を選ぶ（js/game.js の drawMesh から）
  of(m){if(DTR.on===1)DTR.on=DTR.keyOf(DTR.list())===DTR.key?2:0;/* 1つでも作り直した形があれば、隠す側が変わったかもしれないので、調べ直すまで全部描く */return DTR.on&&GHOSTA>=1&&m.tx.b===m.tri.buf&&m.tx.n===m.tri.count?m.tx:m.tri;},
  step(){DTR.n=(DTR.n||0)+1;const J=DTR.J;if(J){if(J.fc&&!DTR.read(J))return;const L=DTR.list();if(DTR.keyOf(L)!==J.key){DTR.free();DTR.wait=performance.now()+1500;return;}
      if(J.i<J.T.length){DTR.shot(J);return;}if(J.k<J.M.length){DTR.make(J,J.M[J.k++]);return;}DTR.key=J.key;DTR.done++;DTR.bb=J.b;DTR.free();return;}
    if(DTR.n%15||performance.now()<DTR.wait||GLdirty)return;const L=DTR.list(),k=DTR.keyOf(L);if(!L.length||k===DTR.key)return;DTR.start(L,k);},
  // このコマで省いてよいか
  ok(){if(!DTR.use||!DRIVE.on||mode!=='out'||THUMBING||CBREC||CB.building||window.EYV&&EYV.on)return false;const b=DTR.bb,e=.6;return!(b&&eye[0]>b[0]-e&&eye[0]<b[3]+e&&eye[1]>b[1]-e&&eye[1]<b[4]+e&&eye[2]>b[2]-e&&eye[2]<b[5]+e);}};
{const _g=glFrame;glFrame=function(){if(GLDRV/* 運転の画面の準備が終わってから調べ始める。同時にすると、初めて開いたときの待ちが延びる */&&!DTR.err&&DTR.use&&gl&&DRIVE.on&&!THUMBING&&!CBREC&&!CB.building&&!document.hidden)try{DTR.step();}catch(e){DTR.err=1;DTR.use=false;DTR.free();console.warn('見えない面を省けません',e);}
    DTR.on=DTR.ok()?1:0;try{return _g.apply(this,arguments);}finally{DTR.on=0;}};
  const _s=stopDrive;stopDrive=function(){const r=_s.apply(this,arguments);if(!DRIVE.on)DTR.free();return r;};}
Object.assign(meshTrim,{of:DTR.of,drop:DTR.drop});
