// ---------- whole-organ view: both lobes, lobules, vasculature ----------
const ORG={lobules:[],paths:[],parts:[],img:null,idmap:null,spines:[],hass:[]};
(function(){
  const r=mulberry32(5);
  for(const side of[-1,1]){
    const xc=500+side*165,spine=[];
    for(let k=0;k<=20;k++){const t=k/20;spine.push([xc-side*38*(1-t)*(1-t)+side*12*Math.sin(t*3),118+t*520])}
    ORG.spines.push({side,pts:spine});
    for(let row=0;row<7;row++){const t=(row+0.5)/7,p=spine[Math.round(t*20)],w=42+92*Math.pow(Math.sin(Math.PI*Math.min(1,0.12+t*0.9)),0.8);
      for(const s2 of[-1,1]){ORG.lobules.push({x:p[0]+s2*w*0.52+(r()-.5)*10,y:p[1]+(r()-.5)*14+s2*side*8,r:Math.max(w*0.62,46),side,sp:p,ph:r()*6})}}
    const top=spine[0];ORG.lobules.push({x:top[0],y:top[1]-28,r:40,side,sp:top,ph:r()*6});
    const bot=spine[20];ORG.lobules.push({x:bot[0],y:bot[1]+22,r:52,side,sp:bot,ph:r()*6});
  }
  function segD(px,py,a,b){const vx=b[0]-a[0],vy=b[1]-a[1];let t=((px-a[0])*vx+(py-a[1])*vy)/(vx*vx+vy*vy||1);t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*vx,py-a[1]-t*vy)}
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),im=c.createImageData(W,H),id=new Int8Array(W*H).fill(-1),L=ORG.lobules;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let q1=9,q2=9,i1=-1;
    for(let i=0;i<L.length;i++){const l=L[i],dx=x-l.x,dy=y-l.y;if(Math.abs(dx)>l.r*1.3||Math.abs(dy)>l.r*1.3)continue;const a=Math.atan2(dy,dx);const q=Math.hypot(dx,dy)/(l.r*(1+0.07*Math.sin(3*a+l.ph)+0.04*Math.sin(7*a+2*l.ph)));if(q<q1){q2=q1;q1=q;i1=i}else if(q<q2)q2=q}
    if(q1>=1){let d=1e9;for(const s of ORG.spines)for(let k=0;k<20;k+=2)d=Math.min(d,segD(x,y,s.pts[k],s.pts[k+2]));if(d<14){const o=(y*W+x)*4;im.data[o]=180;im.data[o+1]=120;im.data[o+2]=166;im.data[o+3]=255}continue}const l=L[i1],o=(y*W+x)*4;id[y*W+x]=i1;
    const sp=ORG.spines[l.side<0?0:1].pts;let ds=1e9;for(let k=0;k<20;k+=2)ds=Math.min(ds,segD(x,y,sp[k],sp[k+2]));
    const dm=Math.min(ds-15,segD(x,y,l.sp,[l.x,l.y])-11,Math.hypot(x-l.x,y-l.y)-l.r*0.44);
    const n=((x*73856093^y*19349663)>>>0)%100/100;let R,G,B;
    if(q1>0.94||(q2-q1<0.07&&dm>9)){R=206;G=170;B=128}
    else if(dm<0){R=188-18*n;G=126-14*n;B=170-10*n}
    else if(dm<5){R=132;G=84;B=140}
    else{R=78-26*n;G=54-18*n;B=138-30*n}
    im.data[o]=R;im.data[o+1]=G;im.data[o+2]=B;im.data[o+3]=255}
  c.putImageData(im,0,0);ORG.img=cv;ORG.idmap=id;
  for(const l of L)if(r()<0.7)ORG.hass.push([l.x+(r()-.5)*l.r*0.4,l.y+(r()-.5)*l.r*0.4,2.5+r()*2.5]);
  // vessels: arteries follow the septa to the cortico-medullary junction, veins and lymphatics leave the same way
  for(const s of ORG.spines){const sd=s.side,sp=s.pts;
    ORG.paths.push(mkPath(sp.map(p=>[p[0]-3,p[1]]).reverse(),'artery'));
    ORG.paths.push(mkPath([...sp.map(p=>[p[0]+3,p[1]]).reverse(),[sp[0][0]+3,74],[500+sd*60,52]],'vein'));
    const xl=500+sd*445;ORG.paths.push(mkPath([[xl,40],[xl,700]],'artery'));
    for(const k of[5,11,17]){ORG.paths.push(mkPath([[xl,sp[k][1]-30],[xl-sd*60,sp[k][1]-18],[sp[k][0]+sd*90,sp[k][1]-6],[sp[k][0]-3,sp[k][1]]],'arteriole'))}
    ORG.paths.push(mkPath([sp[10],[sp[10][0]+sd*120,sp[10][1]+40],[500+sd*330,sp[10][1]+70]],'lymph'));
    ORG.paths.push(mkPath([sp[3],[sp[3][0]+sd*70,sp[3][1]-50],[500+sd*300,110]],'lymph'));
  }
  for(const l of L){const j=[l.sp[0]+(l.x-l.sp[0])*0.55,l.sp[1]+(l.y-l.sp[1])*0.55];ORG.paths.push(mkPath([l.sp,j],'arteriole'));
    for(let k=0;k<5;k++){const a=l.ph+TAU*k/5;const e=[l.x+l.r*0.8*Math.cos(a),l.y+l.r*0.8*Math.sin(a)];ORG.paths.push(mkPath([j,[(j[0]+e[0])/2+6*Math.sin(a*3),(j[1]+e[1])/2+6*Math.cos(a*2)],e],'capillary'))}}
  ORG.parts=mkParticles(ORG.paths);
})();
let hoverLobule=-1;
function olabel(c,txt,ax,ay,bx,by){c.font='12px system-ui,sans-serif';c.textBaseline='middle';const w=c.measureText(txt).width;let tx=bx<ax?bx-w-4:bx+4;tx=Math.max(6,Math.min(W-w-6,tx));c.strokeStyle='rgba(255,255,255,0.55)';c.lineWidth=1;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();c.fillStyle='rgba(10,12,18,0.78)';c.fillRect(tx-3,by-9,w+6,18);c.fillStyle='#f2f3f7';c.fillText(txt,tx,by)}
function drawOrgan(c){
  c.lineCap='round';c.lineJoin='round';
  // context: brachiocephalic vein above, pericardium below
  c.strokeStyle='rgba(63,120,240,0.55)';c.lineWidth=22;c.beginPath();c.moveTo(250,34);c.quadraticCurveTo(500,70,760,30);c.stroke();
  c.strokeStyle='rgba(200,120,120,0.35)';c.lineWidth=3;c.beginPath();c.ellipse(500,930,330,250,0,Math.PI*1.12,Math.PI*1.88);c.stroke();
  c.drawImage(ORG.img,0,0);
  for(const h of ORG.hass){c.beginPath();c.arc(h[0],h[1],h[2],0,TAU);c.fillStyle='#f6a9bd';c.fill();c.strokeStyle='#a04566';c.lineWidth=0.7;c.stroke()}
  if(hoverLobule>=0){const l=ORG.lobules[hoverLobule];c.strokeStyle='#fff';c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.arc(l.x,l.y,l.r*1.02,0,TAU);c.stroke();c.setLineDash([])}
  for(const p of ORG.paths){if(p.type==='lymph')c.setLineDash([5,4]);c.strokeStyle=VCOL[p.type];c.lineWidth=p.type==='capillary'?0.9:p.type==='arteriole'?2:p.type==='lymph'?2:3.5;c.globalAlpha=p.type==='capillary'?0.6:0.9;strokePath(c,p);c.setLineDash([])}
  c.globalAlpha=1;c.fillStyle='#fff';c.beginPath();for(const b of ORG.parts){if(b.p.type==='capillary')continue;const q=pathAt(b.p,b.s);c.moveTo(q[0]+1.3,q[1]);c.arc(q[0],q[1],1.3,0,TAU)}c.fill();
  for(const sd of[-1,1]){for(const p of[[500+sd*330,ORG.spines[0].pts[10][1]+70],[500+sd*300,110]]){c.beginPath();c.ellipse(p[0],p[1],11,7,0.4,0,TAU);c.fillStyle='#3f9c5c';c.fill();c.strokeStyle='#bff5cf';c.lineWidth=1;c.stroke()}}
  const L=ORG.lobules,a=L[4],b=L[21],s0=ORG.spines[0].pts,s1=ORG.spines[1].pts;
  olabel(c,'Right lobe',s0[1][0]-30,s0[1][1]-20,s0[1][0]-90,70);olabel(c,'Left lobe',s1[1][0]+30,s1[1][1]-20,s1[1][0]+90,70);
  olabel(c,'Left brachiocephalic vein (thymic veins drain here)',500,50,540,14);
  olabel(c,'Internal thoracic artery',55,150,62,128);
  olabel(c,'Thymic artery entering along a septum',115,s0[11][1]-48,30,s0[11][1]-78);
  olabel(c,'Capsule',a.x-a.r*0.97,a.y,a.x-a.r-18,a.y-34);
  olabel(c,'Cortex',a.x-a.r*0.7,a.y+10,a.x-a.r-18,a.y+44);
  olabel(c,'Medulla (continuous core)',s1[12][0],s1[12][1],850,s1[12][1]+40);
  olabel(c,'Lobule',b.x+b.r*0.5,b.y-b.r*0.5,b.x+b.r+30,b.y-b.r);
  olabel(c,'Septum',(L[18].x+L[20].x)/2+34,(L[18].y+L[20].y)/2,870,(L[18].y+L[20].y)/2+30);
  olabel(c,'Efferent lymphatic and node',830,s0[10][1]+70,846,s0[10][1]+128);
  const hh=ORG.hass.filter(h=>h[0]>500).sort((p,q)=>q[1]-p[1])[1];olabel(c,"Hassall's corpuscle",hh[0],hh[1],820,hh[1]+50);
  olabel(c,'Pericardium / heart',500,700,560,735);
}
