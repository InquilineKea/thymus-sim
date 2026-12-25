// ---------- lobule renderer ----------
const SS=2,staticCv=document.createElement('canvas');staticCv.width=W*SS;staticCv.height=H*SS;
const LAYERS={vessels:true,stroma:true,cells:true,chemo:false,labels:true};
let colorMode='stage',selected=null;
const COL={ETP:'#ffffff',DN2:'#9ad1ff',DN3:'#4a9cff',DN4:'#2fe0c4',DP:'#b48cff',SP4:'#ffd34d',SP8:'#ff8b4a',Treg:'#63ff7c',dying:'#8a8f98'};
const VCOL={artery:'#ff4b4b',arteriole:'#ff5d5d',capillary:'#ff7a6b',medcap:'#ff7a6b',venule:'#4f8dff',vein:'#3f78f0',lymph:'#6fdc8c'};
const VW={artery:6,arteriole:3,capillary:1.8,medcap:1.8,venule:4,vein:6.5,lymph:2.5};
function ringPath(c,f){c.beginPath();for(let i=0;i<=240;i++){const th=-Math.PI+TAU*i/240,p=xy(f(th),th);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.closePath()}
function strokePath(c,p){c.beginPath();p.pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()}
function blob(c,x,y,r,n,seed,amp){c.beginPath();for(let i=0;i<=n;i++){const a=TAU*i/n,rr=r*(1+amp*Math.sin(a*3+seed)+amp*0.6*Math.sin(a*5+seed*2));const px=x+rr*Math.cos(a),py=y+rr*Math.sin(a);i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath()}
function star(c,x,y,r,k,seed){for(let i=0;i<k;i++){const a=seed+TAU*i/k;c.moveTo(x,y);c.quadraticCurveTo(x+r*0.6*Math.cos(a+0.3),y+r*0.6*Math.sin(a+0.3),x+r*Math.cos(a),y+r*Math.sin(a))}}
function buildStatic(){
  const c=staticCv.getContext('2d');c.setTransform(SS,0,0,SS,0,0);c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';
  ringPath(c,()=>1.05);c.fillStyle='#b48f68';c.fill();
  ringPath(c,()=>1);c.fillStyle='#3f2f6b';c.fill();
  ringPath(c,()=>0.9);c.fillStyle='#33265a';c.fill();
  ringPath(c,th=>mf(th)+0.06);c.fillStyle='#5a3c6c';c.fill();
  ringPath(c,th=>mf(th));c.fillStyle='#7b4d76';c.fill();
  for(const s of SEPTA){const e=mf(s)+0.09;c.beginPath();for(let k=0;k<=20;k++){const r=e+(1.03-e)*k/20,p=xy(r,s-septW(r,s));k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}for(let k=20;k>=0;k--){const r=e+(1.03-e)*k/20,p=xy(r,s+septW(r,s));c.lineTo(p[0],p[1])}c.closePath();c.fillStyle='#b48f68';c.fill()}
  if(LAYERS.chemo){const cw=250,ch=190,t=document.createElement('canvas');t.width=cw;t.height=ch;const tc=t.getContext('2d'),im=tc.createImageData(cw,ch);
    for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){polar(i*4+2,j*4+2);if(P_rho>=1||inSeptum(P_rho,P_th))continue;const m=mf(P_th),o=(j*cw+i)*4;
      if(P_rho>m){const g=(P_rho-m)/(1-m);im.data[o]=40;im.data[o+1]=230;im.data[o+2]=170;im.data[o+3]=150*g*g}else{const g=1-P_rho/m*0.7;im.data[o]=255;im.data[o+1]=165;im.data[o+2]=50;im.data[o+3]=150*g}}
    tc.putImageData(im,0,0);c.imageSmoothingEnabled=true;c.drawImage(t,0,0,W,H)}
  const fat=1-involution();
  for(const a of ADIPO){if(a.rank>fat*1.15)continue;c.beginPath();c.arc(a.x,a.y,a.r*(0.8+fat),0,TAU);c.fillStyle='rgba(250,232,170,0.85)';c.fill();c.strokeStyle='#caa24a';c.lineWidth=0.8;c.stroke()}
  c.strokeStyle='#7a5a3c';c.lineWidth=1.4;c.beginPath();for(const f of FIBRO){const dx=-Math.sin(f.th)*EX,dy=Math.cos(f.th);c.moveTo(f.x-dx*6,f.y-dy*6);c.lineTo(f.x+dx*6,f.y+dy*6)}c.stroke();
  if(LAYERS.stroma){
    c.strokeStyle='rgba(160,140,235,0.38)';c.lineWidth=1.3;c.beginPath();for(const t of CTEC)for(const o of t.nb){c.moveTo(t.x,t.y);c.quadraticCurveTo((t.x+o.x)/2+(t.y-o.y)*0.12,(t.y+o.y)/2+(o.x-t.x)*0.12,o.x,o.y)}c.stroke();
    c.fillStyle='rgba(176,158,245,0.75)';for(const t of CTEC){blob(c,t.x,t.y,4.2,10,t.x,0.25);c.fill()}
    for(const n of NURSE){blob(c,n.x,n.y,21,24,n.x,0.07);c.fillStyle='rgba(176,158,245,0.20)';c.fill();c.strokeStyle='rgba(205,190,255,0.9)';c.lineWidth=1.6;c.stroke();c.beginPath();c.arc(n.x+9,n.y-8,5,0,TAU);c.fillStyle='rgba(205,190,255,0.7)';c.fill()}
    for(const m of MTEC){blob(c,m.x,m.y,7.5,10,m.y,0.18);c.fillStyle=m.aire?'rgba(255,170,205,0.62)':'rgba(226,150,190,0.36)';c.fill();c.strokeStyle='rgba(255,200,225,0.5)';c.lineWidth=0.7;c.stroke();if(m.aire){c.beginPath();c.arc(m.x,m.y,2.6,0,TAU);c.fillStyle='#6b5a66';c.fill()}}
    for(const h of HASSALL){for(let k=5;k>=1;k--){blob(c,h.x,h.y,h.r*k/5,22,h.x+k,0.06);c.fillStyle=k%2?'#f3a3b8':'#d9728f';c.fill();c.strokeStyle='#8f3d5a';c.lineWidth=0.7;c.stroke()}}
    for(const d of DC){c.strokeStyle='rgba(120,235,255,0.8)';c.lineWidth=1.2;c.beginPath();star(c,d.x,d.y,11,6,d.x);c.stroke();c.beginPath();c.arc(d.x,d.y,3.4,0,TAU);c.fillStyle='#78ebff';c.fill()}
    for(const b of BCELL){c.beginPath();c.arc(b.x,b.y,3.4,0,TAU);c.fillStyle='#ff66c4';c.fill();c.strokeStyle='#fff';c.lineWidth=0.6;c.stroke()}
  }
  if(LAYERS.vessels){
    for(const p of PORTALS){const g=c.createRadialGradient(p.x,p.y,2,p.x,p.y,17);g.addColorStop(0,'rgba(120,200,255,0.55)');g.addColorStop(1,'rgba(120,200,255,0)');c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,17,0,TAU);c.fill()}
    for(const v of VESSELS){if(v.type==='capillary'){c.strokeStyle='rgba(235,222,180,0.55)';c.lineWidth=5;strokePath(c,v)}
      if(v.type==='lymph')c.setLineDash([5,4]);c.strokeStyle=VCOL[v.type];c.lineWidth=VW[v.type];c.globalAlpha=0.9;strokePath(c,v);c.globalAlpha=1;c.setLineDash([])}
    for(const p of PORTALS){c.beginPath();c.arc(p.x,p.y,4.6,0,TAU);c.fillStyle='#8fb6ff';c.fill();c.strokeStyle='#e8f0ff';c.lineWidth=1;c.stroke()}
  }
}
const LABELS=[['Capsule',1.03,-1.5,1.2],['Septum (trabecula) with artery, vein, lymphatic',0.86,SEPTA[1],1.17],['Subcapsular zone',0.95,-1.05,1.17],['Outer cortex',0.78,2.5,1.2],['Inner cortex',0.58,0.35,1.2],['Cortico-medullary junction',0.47,2.05,1.2],['Medulla',0.14,-2.0,0],["Hassall's corpuscle",0,0,-1],['Cortical capillary loop (blood-thymus barrier)',0.8,-1.9,1.19],['Post-capillary venule (entry and exit)',0,0,-2],['Thymic nurse cell',0,0,-3]];
function drawLabels(c,sc){c.font=(11.5/sc)+'px system-ui,sans-serif';c.lineWidth=1/sc;c.textBaseline='middle';
  for(const L of LABELS){let a,b;
    if(L[3]===-1){const h=HASSALL[0];if(!h)continue;a=[h.x,h.y];b=[h.x+26,h.y+30]}
    else if(L[3]===-2){const p=PORTALS[14];a=[p.x,p.y];b=[p.x-70,p.y+52]}
    else if(L[3]===-3){const n=NURSE[0];if(!n)continue;a=[n.x,n.y];b=[n.x+34,n.y+34]}
    else if(L[3]===0){a=b=xy(L[1],L[2])}
    else{a=xy(L[1],L[2]);b=xy(L[3],L[2])}
    const w=c.measureText(L[0]).width,left=b[0]<CX&&L[3]>0;let tx=left?b[0]-w-4/sc:b[0]+4/sc;tx=Math.max(4/sc,Math.min(W-w-4/sc,tx));
    c.strokeStyle='rgba(255,255,255,0.6)';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
    c.fillStyle='rgba(10,12,18,0.72)';c.fillRect(tx-3/sc,b[1]-8/sc,w+6/sc,16/sc);c.fillStyle='#f2f3f7';c.fillText(L[0],tx,b[1])}}
const AFFCOL=['#3d6fd9','#3d6fd9','#4d8be0','#58a8d8','#63c2b4','#7ed07a','#c9d14e','#ffb23e','#ff6a3a','#ff2d4a','#ff2d4a'];
function cellColor(c){if(c.apop)return COL.dying;if(colorMode==='stage')return COL[c.st];if(!c.hits)return'#5c6170';
  if(colorMode==='mhc')return c.cls==='I'?'#ff9f43':'#52d6ff';return AFFCOL[Math.max(0,Math.min(10,Math.max(c.aU,c.maxT)-10))]}
function drawLobule(c,sc,time){
  c.drawImage(staticCv,0,0,W,H);
  if(LAYERS.vessels){c.fillStyle='#ffd0d0';c.beginPath();for(const b of BLOOD){if(b.p.type==='lymph')continue;const q=pathAt(b.p,b.s);c.moveTo(q[0]+1.2,q[1]);c.arc(q[0],q[1],1.2,0,TAU)}c.fill();
    c.fillStyle='#d8ffe2';c.beginPath();for(const b of BLOOD){if(b.p.type!=='lymph')continue;const q=pathAt(b.p,b.s);c.moveTo(q[0]+1.3,q[1]);c.arc(q[0],q[1],1.3,0,TAU)}c.fill()}
  if(LAYERS.cells){const buckets={};for(const t of S.cells){const k=cellColor(t);(buckets[k]||(buckets[k]=[])).push(t)}
    for(const k in buckets){c.fillStyle=k;c.beginPath();for(const t of buckets[k]){const r=t.apop?Math.max(0.8,2.6-t.apop*0.1):(t.st==='DN4'?3.4:t.st==='DP'?2.7:3.1);c.moveTo(t.x+r,t.y);c.arc(t.x,t.y,r,0,TAU)}c.fill()}
    c.strokeStyle='#ff4060';c.lineWidth=0.9;c.beginPath();for(const t of S.cells)if(t.apop&&t.apop<10){c.moveTo(t.x-2.6,t.y-2.6);c.lineTo(t.x+2.6,t.y+2.6);c.moveTo(t.x+2.6,t.y-2.6);c.lineTo(t.x-2.6,t.y+2.6)}c.stroke();
    c.strokeStyle='#0b0d12';c.lineWidth=0.8;c.beginPath();for(const t of S.cells)if(t.mature&&!t.apop){c.moveTo(t.x+4.4,t.y);c.arc(t.x,t.y,4.4,0,TAU)}c.strokeStyle='#ffffff';c.stroke()}
  if(LAYERS.stroma){if(P.aire){c.fillStyle='#ffe95c';c.beginPath();for(const m of MTEC)if(m.aire&&m.lic>0){c.moveTo(m.x+2.8,m.y);c.arc(m.x,m.y,2.8,0,TAU)}c.fill()}
    for(const d of MIG){c.strokeStyle='#b6ff9a';c.lineWidth=1.4;c.beginPath();star(c,d.x,d.y,12,6,d.life*0.05);c.stroke();c.beginPath();c.arc(d.x,d.y,3.6,0,TAU);c.fillStyle='#b6ff9a';c.fill()}}
  if(LAYERS.stroma)for(const m of MACS){blob(c,m.x,m.y,m.full>0?8.5:6.5,12,time*1.5+m.hx,0.2);c.fillStyle='rgba(255,150,60,0.8)';c.fill();c.strokeStyle='#ffd3a8';c.lineWidth=0.8;c.stroke();if(m.full>0){c.fillStyle='#5b3a1e';c.beginPath();c.arc(m.x-2,m.y+1,1.8,0,TAU);c.arc(m.x+2.4,m.y-1.5,1.4,0,TAU);c.fill()}}
  if(LAYERS.labels)drawLabels(c,sc);
  if(selected&&selected.x!==undefined&&!selected.dead){c.strokeStyle='#fff';c.lineWidth=2/sc;c.beginPath();c.arc(selected.x,selected.y,10,0,TAU);c.stroke()}
}
