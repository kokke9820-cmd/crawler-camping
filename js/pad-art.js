'use strict';
/* ==== 移動リモコン（左下の十字キー）の見た目（作者の指示 2026-12-22「移動のリモコンのUIを実際の車両デザインの雰囲気に近づける」） ====
   車両に付いている操縦箱の姿：車体と同じ色の鉄板・六角ボルト・溶接・黄と黒の縞・履帯の板の形をした4つのキー・真ん中は起動輪（走ると回る）。
   絵は canvas に描く。台・押していないキー・押したキーの3枚を作り置きして、押した所だけ差し替える。押す所の仕組み（js/game.js の「十字キー」）は変えない。
   鉄板の色は CFG.col（車体の色）。車両を替えたり塗ったりすると、次に見えたとき描き直す */
const PADA={sig:'',B:null,U:null,D:null,on:'',rot:null};
(function(){const pad=document.getElementById('dpad');if(!pad)return;
  const mk=(c,s)=>{const e=document.createElement('canvas');e.className=c;e.setAttribute('aria-hidden','true');pad.prepend(e);return e;},hub=mk('dph'),cvs=mk('dpc');
  const H=c=>hx(c).map(v=>clamp(Math.round(v),0,255)),C=(c,k,a)=>{const[r,g,b]=(typeof c==='string'?H(c):c).map(v=>clamp(Math.round(k>1?v+(255-v)*(k-1):v*k),0,255));return`rgba(${r},${g},${b},${a==null?1:a})`;};
  const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  const cut=(g,x,y,w,h,q)=>{g.beginPath();g.moveTo(x+q,y);g.lineTo(x+w-q,y);g.lineTo(x+w,y+q);g.lineTo(x+w,y+h-q);g.lineTo(x+w-q,y+h);g.lineTo(x+q,y+h);g.lineTo(x,y+h-q);g.lineTo(x,y+q);g.closePath();};
  // 六角ボルトと座金
  function bolt(g,x,y,r,a){g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(.5,1.2,r*1.5,0,7);g.fill();let q=g.createLinearGradient(0,-r*1.4,0,r*1.4);q.addColorStop(0,'#8d8a80');q.addColorStop(1,'#4a4842');g.fillStyle=q;g.beginPath();g.arc(0,0,r*1.35,0,7);g.fill();
    g.rotate(a);g.beginPath();for(let i=0;i<6;i++)g.lineTo(Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r);g.closePath();g.fillStyle='#6f6c63';g.fill();g.lineWidth=.8;g.strokeStyle='#2a2925';g.stroke();g.rotate(-a);
    q=g.createRadialGradient(-r*.3,-r*.4,0,0,0,r);q.addColorStop(0,'rgba(255,250,235,.55)');q.addColorStop(1,'rgba(255,250,235,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r*.8,0,7);g.fill();g.restore();}
  // 塗装のはげ・すり傷・砂ぼこり（形の中だけ）
  function wear(g,R,x,y,w,h,n,col){for(let i=0;i<n;i++){const e=R()<.62,sx=e?(R()<.5?x+R()*3:x+w-R()*3):x+R()*w,sy=e?y+R()*h:(R()<.6?(R()<.5?y+R()*3:y+h-R()*3):y+R()*h),s=.5+R()*R()*3.2;g.fillStyle=R()<.35?'rgba(122,66,34,.75)':col;g.beginPath();for(let k=0;k<6;k++){const a=k*1.047,q=s*(.5+R()*.8);g.lineTo(sx+Math.cos(a)*q,sy+Math.sin(a)*q*.8);}g.fill();}
    g.lineWidth=.6;for(let i=0;i<n*.35;i++){const sx=x+R()*w,sy=y+R()*h,l=3+R()*11,a=-.5+R();g.strokeStyle=`rgba(235,225,200,${.08+R()*.16})`;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a)*l,sy+Math.sin(a)*l);g.stroke();}}
  function grain(g,R,x,y,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=R()<.5?`rgba(0,0,0,${a})`:`rgba(255,245,220,${a*.8})`;g.fillRect(x+R()*w,y+R()*h,1,1);}}
  // 履帯の板1枚＝キー。t＝向き、dn＝押したとき
  // bare＝矢印なし（前進・後退を押している間は、矢印だけ別に描いて、すべらせた側へずらす）
  function arrow(g,s,t,dn,side,R){const a={u:-Math.PI/2,d:Math.PI/2,l:Math.PI,r:0,sl:Math.PI,sr:0}[t],A=s*(side?.17:.215);g.save();if(side)g.translate(0,-s*.1);g.rotate(a);const ar=()=>{g.beginPath();g.moveTo(A*1.08,0);g.lineTo(-A*.62,-A*1.06);g.lineTo(-A*.62,A*1.06);g.closePath();};
    g.lineJoin='round';g.lineWidth=s*.05;ar();g.strokeStyle='rgba(12,11,9,.85)';g.stroke();if(dn){g.shadowColor='#ffae42';g.shadowBlur=s*.28;}ar();g.fillStyle=dn?'#ffd38a':'#e6a13c';g.strokeStyle=g.fillStyle;g.lineWidth=s*.025;g.fill();g.stroke();g.shadowBlur=0;
    if(side){g.fillRect(-A*1.05,-A*1.05,A*.26,A*2.1);}
    if(!dn){g.save();ar();g.clip();wear(g,R,-A,-A,A*2,A*2,9,'rgba(74,68,54,.75)');g.restore();}g.restore();}
  // 前進・後退のキーの左右の小さな山形：押したまま左右へすべらせられる印
  function chev(g,s,e,al,c){g.strokeStyle=c;g.globalAlpha=al;g.lineWidth=s*.045;g.lineCap='round';g.lineJoin='round';const x=e*s*.335,q=s*.062;g.beginPath();g.moveTo(x,-q*1.35);g.lineTo(x+e*q,0);g.lineTo(x,q*1.35);g.stroke();g.globalAlpha=1;}
  function shoe(g,R,x,y,s,t,dn,side,bare){const v=t==='l'||t==='r';g.save();g.translate(x+s/2,y+s/2);if(dn){g.translate(0,1.6);g.scale(.965,.965);}const h=s/2-2;
    if(!dn){g.fillStyle='rgba(0,0,0,.55)';cut(g,-h,-h+3.5,h*2,h*2,s*.13);g.fill();}
    let q=g.createLinearGradient(0,-h,0,h);if(dn){q.addColorStop(0,'#24231f');q.addColorStop(1,'#3a3832');}else{q.addColorStop(0,'#66635a');q.addColorStop(.16,'#4c4a43');q.addColorStop(.85,'#34332e');q.addColorStop(1,'#232220');}
    cut(g,-h,-h,h*2,h*2,s*.13);g.fillStyle=q;g.fill();g.save();g.clip();grain(g,R,-h,-h,h*2,h*2,s*5,.13);
    // 地面をかむ2本の山（進む向きに直角）
    g.save();if(v)g.rotate(Math.PI/2);for(const e of[-1,1]){const yy=e*h*.76,b=h*.13;q=g.createLinearGradient(0,yy-b,0,yy+b);q.addColorStop(0,dn?'#5a574e':'#98948a');q.addColorStop(.35,dn?'#45433c':'#68655c');q.addColorStop(1,'#1f1e1b');g.fillStyle=q;g.fillRect(-h*.62,yy-b,h*1.24,b*2);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(-h*.62,yy+b,h*1.24,1.2);
      g.fillStyle='rgba(214,205,182,.55)';for(let i=0;i<5;i++)g.fillRect(-h*.6+R()*h*1.1,yy-b,2+R()*6,.9);}g.restore();
    wear(g,R,-h,-h,h*2,h*2,s*.22,'rgba(190,182,162,.5)');g.restore();
    cut(g,-h+.6,-h+.6,h*2-1.2,h*2-1.2,s*.125);g.lineWidth=1.2;g.strokeStyle=dn?'rgba(255,176,72,.9)':'rgba(226,216,190,.34)';g.stroke();
    // 矢印：板に打ち込んだ形へ塗料を流した印。押すと灯る
    if(!bare)arrow(g,s,t,dn,side,R);if(!bare&&(t==='u'||t==='d'))for(const e of[-1,1])chev(g,s,e,.75,'#d9a04a');
    if(side){g.font=`700 ${Math.max(12,s*.2)}px "Hiragino Sans","Noto Sans JP",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=dn?'#ffd38a':'#eadfc6';g.fillText('横へ',0,s*.2);}
    g.restore();}
  function build(){const st=getComputedStyle(pad),cell=parseFloat(st.gridTemplateColumns)||64,gap=parseFloat(st.columnGap)||4,m=parseFloat(st.getPropertyValue('--pm'))||10,W=cell*3+gap*2,S=W+m*2,k=Math.min(3,Math.max(2,devicePixelRatio||1)),side=!!pad.querySelector('[data-dp="sl"]')&&pad.querySelector('[data-dp="sl"]').style.display!=='none';
    Object.assign(PADA,{cell,gap,m,S,k,side});const lay=()=>{const e=document.createElement('canvas');e.width=e.height=Math.round(S*k);const g=e.getContext('2d');g.scale(k,k);return[e,g];},col=CFG.col||'#77734f',at=i=>m+i*(cell+gap);
    // 台
    {const[e,g]=lay(),R=rng(77),q0=S*.075;g.fillStyle='rgba(0,0,0,.42)';cut(g,1.5,4,S-3,S-4.5,q0);g.fill();
      cut(g,1,1,S-2,S-4,q0);let q=g.createLinearGradient(0,0,S*.35,S);q.addColorStop(0,C(col,1.16));q.addColorStop(.45,C(col,.96));q.addColorStop(1,C(col,.62));g.fillStyle=q;g.fill();g.save();g.clip();grain(g,R,0,0,S,S,S*22,.07);
      // 雨の筋と、下にたまった砂
      for(let i=0;i<16;i++){const x=R()*S,l=S*(.1+R()*.35),y=R()*S*.5;q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,`rgba(40,28,16,${.05+R()*.12})`);q.addColorStop(1,'rgba(40,28,16,0)');g.fillStyle=q;g.fillRect(x,y,1+R()*3,l);}
      q=g.createLinearGradient(0,S*.72,0,S);q.addColorStop(0,'rgba(196,140,92,0)');q.addColorStop(1,'rgba(196,140,92,.34)');g.fillStyle=q;g.fillRect(0,0,S,S);wear(g,R,1,1,S-2,S-5,S*.42,'rgba(176,168,148,.7)');g.restore();
      cut(g,2,2,S-4,S-6.5,q0*.97);g.lineWidth=1.3;g.strokeStyle=C(col,1.42,.6);g.stroke();cut(g,1,1,S-2,S-4,q0);g.lineWidth=1.2;g.strokeStyle=C(col,.28);g.stroke();
      // 十字のくぼみ
      const p=Math.min(4,m*.4),a=at(1)-p,b=at(1)+cell+p,c=m-p+1,d=S-m+p-1,cross=()=>{g.beginPath();for(const[x,y]of[[a,c],[b,c],[b,a],[d,a],[d,b],[b,b],[b,d],[a,d],[a,b],[c,b],[c,a],[a,a]])g.lineTo(x,y);g.closePath();};
      cross();g.lineJoin='round';g.lineWidth=5;g.strokeStyle=C(col,.5);g.stroke();cross();g.fillStyle='#161512';g.fill();g.lineWidth=1.4;g.strokeStyle='rgba(0,0,0,.8)';g.stroke();
      g.save();cross();g.clip();q=g.createLinearGradient(0,c,0,d);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(.1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,S,S);g.restore();
      // 角の板：上は溶接した当て板とランプ、下は縞の板（横歩きのキーがあるときは、その受け）
      const z=cell-p-6;for(const[i,j]of[[0,0],[2,0],[0,2],[2,2]]){const x=(i?S-m-z+1:m-1),y=(j?S-m-z-1:m-1);if(j&&side){cut(g,at(i)-3,at(j)-3,cell+6,cell+6,cell*.15);g.fillStyle='#161512';g.fill();g.lineWidth=1.2;g.strokeStyle=C(col,.4);g.stroke();continue;}
        cut(g,x,y,z,z,z*.14);g.fillStyle=C(col,.86);g.fill();g.save();g.clip();if(j){for(let u=-z;u<z*2;u+=z*.42){g.fillStyle='#d79a2c';g.fillRect(x,y,0,0);g.beginPath();g.moveTo(x+u,y+z);g.lineTo(x+u+z*.21,y+z);g.lineTo(x+u+z*.21+z*.5,y+z*.5);g.lineTo(x+u+z*.5,y+z*.5);g.fill();g.fillStyle='#1d1b17';g.beginPath();g.moveTo(x+u+z*.21,y+z);g.lineTo(x+u+z*.42,y+z);g.lineTo(x+u+z*.92,y+z*.5);g.lineTo(x+u+z*.71,y+z*.5);g.fill();}g.fillStyle=C(col,.5);g.fillRect(x,y+z*.5-1.4,z,1.6);}
        g.fillStyle='rgba(30,26,18,.2)';if(j)g.fillRect(x,y+z*.5,z,z*.5);grain(g,R,x,y,z,z,z*5,.08);wear(g,R,x,y,z,z,z*.28,'rgba(170,162,142,.45)');g.restore();cut(g,x,y,z,z,z*.14);g.lineWidth=1.1;g.strokeStyle=C(col,1.3,.5);g.stroke();
        g.strokeStyle=C(col,.42,.6);g.lineWidth=1.8;g.setLineDash([1.6,1.5]);cut(g,x-1.6,y-1.6,z+3.2,z+3.2,z*.16);g.stroke();g.setLineDash([]);
        const bx=[x+z*.17,x+z*.83],by=j?[y+z*.2]:[y+z*.17,y+z*.83],r=Math.max(2,z*.062);for(const X of bx)for(const Y of by)bolt(g,X,Y,r,R()*3);}
      if(!0){const z2=z,lx=[m-1+z2/2,S-m+1-z2/2],ly=m-1+z2/2,r=z*.15;PADA.L=lx.map(x=>[x,ly,r]);for(const x of lx){g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.arc(x,ly+1.5,r*1.6,0,7);g.fill();q=g.createLinearGradient(0,ly-r*1.5,0,ly+r*1.5);q.addColorStop(0,'#a39f92');q.addColorStop(1,'#3d3b35');g.fillStyle=q;g.beginPath();g.arc(x,ly,r*1.5,0,7);g.fill();}}
      // 真ん中の軸受け
      const o=S/2,h=cell*.47;q=g.createRadialGradient(o,o-h*.3,h*.2,o,o,h);q.addColorStop(0,'#4a4740');q.addColorStop(1,'#191815');g.fillStyle=q;g.beginPath();g.arc(o,o,h,0,7);g.fill();g.lineWidth=1.4;g.strokeStyle='rgba(210,200,176,.28)';g.stroke();PADA.B=e;}
    for(const dn of[0,1]){const[e,g]=lay(),R=rng(31);for(const[t,i,j]of[['u',1,0],['l',0,1],['r',2,1],['d',1,2]])shoe(g,R,at(i),at(j),cell,t,dn);if(side){shoe(g,R,at(0),at(2),cell,'sl',dn,1);shoe(g,R,at(2),at(2),cell,'sr',dn,1);}PADA[dn?'D':'U']=e;}
    {const[e,g]=lay(),R=rng(31);for(const[t,i,j]of[['u',1,0],['d',1,2]])shoe(g,R,at(i),at(j),cell,t,1,0,1);PADA.N=e;}
    // 起動輪（別の canvas。走ると回す）
    {const D=cell*.86;hub.width=hub.height=Math.round(D*k);hub.style.width=hub.style.height=D+'px';const g=hub.getContext('2d');g.scale(k,k);g.translate(D/2,D/2);const r=D/2-1,n=12;g.beginPath();for(let i=0;i<n;i++){const a=i*2*Math.PI/n,s=Math.PI/n;for(const[f,l]of[[-.62,.8],[-.3,1],[.3,1],[.62,.8]])g.lineTo(Math.cos(a+f*s)*r*l,Math.sin(a+f*s)*r*l);}g.closePath();
      let q=g.createRadialGradient(0,0,r*.2,0,0,r);q.addColorStop(0,'#5d5a51');q.addColorStop(.78,'#4a4840');q.addColorStop(1,'#8b877b');g.fillStyle=q;g.fill();g.lineWidth=1;g.strokeStyle='#191815';g.stroke();
      g.fillStyle=C(col,.8);g.beginPath();g.arc(0,0,r*.68,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.6)';g.stroke();for(let i=0;i<6;i++){const a=i*Math.PI/3;g.fillStyle='#191815';g.beginPath();g.arc(Math.cos(a)*r*.46,Math.sin(a)*r*.46,r*.115,0,7);g.fill();}
      g.fillStyle='#4f4c44';g.beginPath();g.arc(0,0,r*.27,0,7);g.fill();g.stroke();for(let i=0;i<3;i++)bolt(g,Math.cos(i*2.094)*r*.15,Math.sin(i*2.094)*r*.15,r*.05,i);}
    cvs.width=cvs.height=Math.round(S*k);cvs.style.width=cvs.style.height=S+'px';PADA.on=null;}
  // 押しているキーだけ、押した絵に替える
  function paint(){const b=[...pad.querySelectorAll('[data-dp].on')].map(e=>e.dataset.dp),sv=DPS==null?null:Math.round(DPS*16)/16,s=b.join()+'|'+sv;if(s===PADA.on||!PADA.B)return;PADA.on=s;const{cell,gap,m,k,S}=PADA,g=cvs.getContext('2d'),n=cvs.width;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n,n);g.drawImage(PADA.B,0,0);g.drawImage(PADA.U,0,0);
    for(const t of b){const[i,j]={u:[1,0],l:[0,1],r:[2,1],d:[1,2],sl:[0,2],sr:[2,2]}[t],e=gap/2,x=(m+i*(cell+gap)-e)*k,y=(m+j*(cell+gap)-e)*k,w=(cell+gap)*k;g.clearRect(x,y,w,w);g.drawImage(PADA.B,x,y,w,w,x,y,w,w);g.drawImage(sv!=null&&(t==='u'||t==='d')?PADA.N:PADA.D,x,y,w,w,x,y,w,w);}
    // すべらせた分だけ、矢印が横へずれ、曲がる側のキーが灯る
    if(sv!=null){const t=b.includes('d')?'d':'u',e=gap/2,w=(cell+gap)*k;if(sv){const i=sv>0?2:0,x=(m+i*(cell+gap)-e)*k,y=(m+cell+gap-e)*k;g.globalAlpha=Math.min(1,Math.abs(sv)*1.1);g.drawImage(PADA.D,x,y,w,w,x,y,w,w);g.globalAlpha=1;}
      g.setTransform(k,0,0,k,0,0);g.translate(m+cell+gap+cell/2,m+(t==='u'?0:2*(cell+gap))+cell/2+1.6);for(const e2 of[-1,1])chev(g,cell,e2,Math.sign(sv)===e2?1:.4,Math.sign(sv)===e2?'#ffe0a0':'#d9a04a');g.translate(sv*cell*.13,0);g.scale(.965,.965);arrow(g,cell,t,1,0,rng(5));}
    g.setTransform(k,0,0,k,0,0);PADA.L.forEach(([x,y,r],i)=>{const on=i?b.length>0:true,c=i?'255,160,50':'96,214,200';let q=g.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);q.addColorStop(0,on?'#fff6dc':'#7a5a34');q.addColorStop(.5,on?`rgb(${c})`:'#54391c');q.addColorStop(1,on?`rgba(${c},.75)`:'#2c1d0e');g.fillStyle=q;if(on){g.shadowColor=`rgb(${c})`;g.shadowBlur=r*2.2*k;}g.beginPath();g.arc(x,y,r,0,7);g.fill();g.shadowBlur=0;});}
  // 計器盤（js/drive-ui.js）の板：操縦箱と同じ鉄板に、くぼんだ黒い窓。下の14は箱の後ろに隠れる
  PADA.panel=(W,H,lid)=>{const k=PADA.k,e=document.createElement('canvas');e.width=Math.round(W*k);e.height=Math.round(H*k);const g=e.getContext('2d'),R=rng(19),col=CFG.col||'#77734f';g.scale(k,k);const q0=9,sh=()=>{g.beginPath();g.moveTo(5+q0,1);g.lineTo(W-5-q0,1);g.lineTo(W-5,1+q0);g.lineTo(W-5,H);g.lineTo(5,H);g.lineTo(5,1+q0);g.closePath();};
    sh();let q=g.createLinearGradient(0,0,W*.3,H);q.addColorStop(0,C(col,1.18));q.addColorStop(.5,C(col,.95));q.addColorStop(1,C(col,.7));g.fillStyle=q;g.fill();g.save();g.clip();grain(g,R,0,0,W,H,W*9,.07);wear(g,R,5,1,W-10,H-2,W*.13,'rgba(176,168,148,.65)');g.restore();sh();g.lineWidth=1.3;g.strokeStyle=C(col,1.4,.6);g.stroke();
    if(PADA.lid){rr(g,24,4,W-48,21,5);g.fillStyle='#171511';g.fill();g.lineWidth=1.2;g.strokeStyle=C(col,.4);g.stroke();for(const x of[14,W-14])bolt(g,x,14,2.4,R()*3);return e;}
    g.fillStyle='#e8a040';rr(g,W/2-22,6,44,4,2);g.fill();for(const x of[14,W-14])bolt(g,x,8,2.3,R()*3);
    rr(g,10,14,W-20,H-14-17,6);g.fillStyle='#141310';g.fill();g.save();g.clip();q=g.createLinearGradient(0,14,0,H-17);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(.18,'rgba(60,54,42,.28)');q.addColorStop(1,'rgba(60,54,42,.08)');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,240,205,.045)';g.beginPath();g.moveTo(W*.18,14);g.lineTo(W*.42,14);g.lineTo(W*.26,H);g.lineTo(W*.02,H);g.fill();g.restore();
    rr(g,10,14,W-20,H-14-17,6);g.lineWidth=1.6;g.strokeStyle=C(col,.38);g.stroke();g.fillStyle='rgba(222,206,170,.18)';g.fillRect(Math.round(W*(W<210?.45:.5))-2,20,1,H-14-17-12);return e;};
  const sig=()=>{const s=getComputedStyle(pad);return[CFG.col,s.gridTemplateColumns,s.getPropertyValue('--pm'),devicePixelRatio,pad.querySelector('[data-dp="sl"]').style.display].join();};
  let chk=0;function tick(now){if(DRIVE.on&&pad.style.display!=='none'&&!CITYUI.open){if(now-chk>400){chk=now;const s=sig();if(s!==PADA.sig){PADA.sig=s;try{build();}catch(e){console.warn('リモコンの絵',e);}}}paint();
      const a=Math.round(travel*9)%360;if(a!==PADA.rot){PADA.rot=a;hub.style.transform=`rotate(${a}deg)`;}}else chk=0;requestAnimationFrame(tick);}
  afterLoad(()=>requestAnimationFrame(tick));PADA.build=()=>{PADA.sig='';chk=0;};
  const st=document.createElement('style');st.textContent=`
#dpad{--pm:12px;isolation:isolate}
#dpad .dpc{position:absolute;left:calc(-1*var(--pm));top:calc(-1*var(--pm));pointer-events:none;z-index:-2;filter:drop-shadow(0 3px 5px rgba(0,0,0,.4))}
#dpad .dph{position:absolute;left:0;right:0;top:0;bottom:0;margin:auto;pointer-events:none;z-index:-1}
#dpad button,#dpad button.on{background:none;border-color:transparent;color:transparent;font-size:0}#dpad small{display:none}#dpad .dc{background:none}
#dpad button:focus-visible{outline:3px solid #ffd24a;outline-offset:-3px}
body.short #dpad{--pm:8px;left:16px;bottom:14px}
@media (max-width:560px){body.drv #dpad{--pm:8px;left:14px;bottom:16px}}`;document.head.appendChild(st);})();
