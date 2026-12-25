// ---------- functional tissue units: virtual light-sheet stack of a block of thymus ----------
// Acquisition geometry copies the HuBMAP human thymus light-sheet dataset HBM675.SDNC.963 (field, depth, z-step).
const LS={fov:3511.61,depth:2567,dz:2.48,slices:1035,opt:4.9,N:300,
  tecPerMm3:1.5e6/130.3, // Hirakawa 2018: ~1.5e6 TEC in a 130.3 ul thymus (mouse, 4 weeks)
  tiC:102,tiM:20,        // thymocytes per TEC: whole-organ ~61, cortex ~5x medulla, cTEC:mTEC ~1 (Hirakawa 2018)
  lobule:1000};          // FTU pitch in um; human lobules are 0.5-2 mm across
const FT={z:1283,sel:-1,outline:true,dirty:true,stats:null,play:false,seeds:[],img:null,id:new Int16Array(LS.N*LS.N),cls:new Uint8Array(LS.N*LS.N)};
(function(){const r=mulberry32(909),s=LS.lobule;for(let k=-1;k<=3;k++)for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const top=j<2;FT.seeds.push([(i+.5+(j%2)*.5)*s*0.88+(r()-.5)*350,top?330+j*560+(r()-.5)*260:LS.fov-330-(3-j)*560+(r()-.5)*260,(k+.5)*s*0.86+(r()-.5)*350])}})();
function h3(i,j,k){let n=(i*374761393+j*668265263+k*1274126177)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967296}
function vnoise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  const a=(p,q,t)=>p+(q-p)*t;return a(a(a(h3(i,j,k),h3(i+1,j,k),u),a(h3(i,j+1,k),h3(i+1,j+1,k),u),v),a(a(h3(i,j,k+1),h3(i+1,j,k+1),u),a(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)}
// classify a point (um): 0 outside, 1 fat/perivascular space, 2 cortex, 3 medulla, 4 high-density TEC cluster, 5 septum, 6 subcapsular
let F_id=0;
function ftuClass(x,y,z,inv){const capT=260+170*vnoise(x/900,z/900,3.3),capB=LS.fov-260-170*vnoise(x/900,z/900,9.1);
  if(y<capT||y>capB)return 0;const depth=Math.min(y-capT,capB-y);
  let d1=1e18,d2=1e18,id=0;const S=FT.seeds;for(let n=0;n<S.length;n++){const s=S[n],dx=x-s[0],dy=(y-s[1])*0.8,dz=z-s[2],d=dx*dx+dy*dy+dz*dz;if(d<d1){d2=d1;d1=d;id=n}else if(d<d2)d2=d}
  F_id=id;d1=Math.sqrt(d1);d2=Math.sqrt(d2);const ds=(d2-d1)/2+Math.max(0,depth-850)*0.9,old=1-inv;
  if(ds<9&&depth<850)return 5;const dd=Math.min(depth,ds),n1=vnoise(x/260,y/260,z/260)-.5,n2=vnoise(x/120+40,y/120,z/120);
  if(dd<old*240*(0.6+n2))return 1;
  if(dd>330+old*330+n1*(110+old*520))return 3;
  if(old>0.35&&dd>250+old*250+n1*(110+old*520)&&n2>1.05-old*0.45)return 4;
  return dd<35+old*240*(0.6+n2)?6:2}
function ftuSlice(){const N=LS.N,px=LS.fov/N,inv=involution();if(!FT.img){FT.cv=document.createElement('canvas');FT.cv.width=FT.cv.height=N;FT.cx=FT.cv.getContext('2d');FT.img=FT.cx.createImageData(N,N)}
  const D=FT.img.data,vox=px*px*LS.opt*1e-9,pc=LS.tecPerMm3*0.5/0.78*vox,pm=LS.tecPerMm3*0.5/0.22*vox,zi=Math.round(FT.z/LS.dz);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,c=ftuClass((i+.5)*px,(j+.5)*px,FT.z,inv);FT.cls[q]=c;FT.id[q]=c?F_id:-1}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,c=FT.cls[q],o=q*4,h=h3(i,j,zi),g=0.75+0.5*h3(i+7,j+3,zi);let R=4,G=5,B=8;
    if(c===1){R=14;G=13;B=10}else if(c===5){R=30;G=16;B=22}
    else if(c===2||c===6){R=62*g;G=10;B=34*g;if(h<pc*(c===6?3:1)){R=120;G=255;B=140}}
    else if(c===3){R=190*g;G=30;B=170*g;if(h<pm){R=150;G=255;B=160}}
    else if(c===4){R=40;G=150*g;B=190*g;if(h<0.45){R=120;G=255;B=255}}
    if(c>1&&c!==5){const id=FT.id[q];if(FT.outline&&c!==3&&((i<N-1&&FT.id[q+1]!==id&&FT.cls[q+1]>1)||(j<N-1&&FT.id[q+N]!==id&&FT.cls[q+N]>1))){R=255;G=220;B=90}
      if(id===FT.sel){R=Math.min(255,R+50);G=Math.min(255,G+45);B=Math.min(255,B+10)}}
    D[o]=R;D[o+1]=G;D[o+2]=B;D[o+3]=255}
  FT.cx.putImageData(FT.img,0,0);FT.dirty=false}
// volumes per FTU integrated over the whole stack on a coarse grid
function ftuVolumes(){const n=54,nz=40,inv=involution(),dv=(LS.fov/n)**2*(LS.depth/nz)*1e-9,per={},tot={c:0,m:0,f:0,h:0};
  for(let k=0;k<nz;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const c=ftuClass((i+.5)*LS.fov/n,(j+.5)*LS.fov/n,(k+.5)*LS.depth/nz,inv);if(c<1||c===5)continue;
    const p=per[F_id]||(per[F_id]={c:0,m:0,f:0,h:0,edge:false});const key=c===1?'f':c===3?'m':c===4?'h':'c';p[key]+=dv;tot[key]+=dv;if(i===0||i===n-1||k===0||k===nz-1)p.edge=true}
  FT.stats={per,tot,nWhole:Object.values(per).filter(p=>!p.edge&&p.c>0.05).length}}
function ftuNumbers(v){const tc=v.c*LS.tecPerMm3*0.5/0.78,tm=v.m*LS.tecPerMm3*0.5/0.22;return{tc,tm,thy:tc*LS.tiC+tm*LS.tiM}}
function drawFTU(c){if(FT.dirty)ftuSlice();const x0=140,y0=20,s=720;c.imageSmoothingEnabled=false;c.drawImage(FT.cv,x0,y0,s,s);c.strokeStyle='#39405a';c.lineWidth=1;c.strokeRect(x0,y0,s,s);
  const bar=500/LS.fov*s;c.fillStyle='#fff';c.fillRect(x0+s-bar-16,y0+s-22,bar,4);c.font='12px system-ui';c.fillText('500 µm',x0+s-bar-16,y0+s-28);
  c.fillStyle='#aab';c.fillText('z = '+FT.z.toFixed(0)+' µm   (optical section '+(Math.round(FT.z/LS.dz)+1)+' of '+LS.slices+')',x0+8,y0+18);
  c.fillStyle='#8a90a0';c.fillText('Simulated light-sheet section, not a real image',x0+8,y0+s-10);
  // z-position indicator
  c.strokeStyle='#39405a';c.strokeRect(60,y0+60,26,420);c.fillStyle='#ffd34d';c.fillRect(56,y0+60+420*FT.z/LS.depth-1.5,34,3);c.fillStyle='#8a90a0';c.fillText('z',68,y0+50);c.fillText('2.57 mm',46,y0+498)}
function ftuPick(wx,wy){const i=Math.floor((wx-140)/720*LS.N),j=Math.floor((wy-20)/720*LS.N);if(i<0||j<0||i>=LS.N||j>=LS.N)return;const id=FT.id[j*LS.N+i];FT.sel=id<0?-1:id;FT.dirty=true}
