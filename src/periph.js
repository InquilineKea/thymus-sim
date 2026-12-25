// ---------- periphery: what graduates do next (lymph node, infection, memory, feedback to the thymus) ----------
const fr2=mulberry32(77),prn=mulberry32(4242);
const FOREIGN=[0,1].map(()=>Array.from({length:6},()=>(fr2()*MASK)|0)),PNAME=['virus A','bacterium B'],PCOLB=['#ff4d6d','#ffa23e'];
const TZ={x:470,y:425,r:108},TIS={x0:795,y0:205,x1:975,y1:600};
const PP={thy:mkPath([[150,175],[190,300],[240,365],[300,395]],'vein'),
 loop:mkPath([[470,575],[470,660],[330,712],[150,680],[95,520],[170,420],[300,395]],'vein'),
 toTis:mkPath([[470,575],[470,660],[620,715],[840,700],[885,600]],'artery'),
 fromTis:mkPath([[885,600],[840,700],[620,715],[330,712],[150,680],[95,520],[170,420],[300,395]],'vein'),
 aff:mkPath([[795,400],[730,385],[668,400],[560,420]],'lymph'),
 back:mkPath([[880,205],[760,110],[480,62],[250,78],[185,112]],'lymph')};
const PCOL={naive4:'#ffd34d',naive8:'#ff8b4a',act:'#ff5ad6',effH:'#4dd2ff',effK:'#ff3b5c',mem:'#c9a0ff'};
let PV;
function resetPeriph(){PV={t:0,T:[],dcs:[],bugs:0,kind:-1,peak:0,ab:[0,0],floor:[0,0],supply:0,back:0,backAcc:0,hist:[],histAcc:0,msg:'No infection. Naive cells are patrolling.',inf:[0,0]};
 for(let i=0;i<10;i++)PV.dcs.push(newPDC());for(let i=0;i<260;i++){const c=newPT();if(prn()<0.6){c.loc='node';c.x=TZ.x+(prn()-.5)*150;c.y=TZ.y+(prn()-.5)*150;c.timer=prn()*20}else{c.path=PP.loop;c.s=prn()}PV.T.push(c)}}
function newPDC(){return{x:TIS.x0+prn()*(TIS.x1-TIS.x0),y:TIS.y0+prn()*(TIS.y1-TIS.y0),loc:'tis',loaded:-1,timer:0,s:0,path:null}}
function newPT(){const tcr=(prn()*MASK)|0;const spec=FOREIGN.map(F=>F.some(p=>aff(tcr,p)>=15));return{x:150,y:175,cls:prn()<0.62?'II':'I',st:'naive',spec,loc:'path',path:PP.thy,s:0,timer:0,div:0,k:-1,wasMem:false,fate:null,dead:false}}
function infect(k){if(PV.kind>=0)return;PV.kind=k;PV.bugs=8;PV.peak=8;PV.inf[k]++;PV.t0=PV.t;PV.msg=(PV.inf[k]>1?'Re-infection with ':'First infection with ')+PNAME[k]+'. Dendritic cells in the tissue are picking up pieces of it.'}
function stepP(dt){PV.t+=dt;const T=PV.T,born=[];
  PV.supply+=20*involution()*dt/24;while(PV.supply>=1){PV.supply--;if(T.length<1500)T.push(newPT())}
  let nK=0,nH=0,nTfh=0;for(const c of T){if(c.k!==PV.kind)continue;if(c.loc==='tis'){if(c.st==='effK')nK++;else if(c.st==='effH')nH++}else if(c.loc==='node'&&c.st==='effH')nTfh++}
  // pathogen dynamics in the tissue
  if(PV.kind>=0){const k=PV.kind,b=PV.bugs;PV.bugs=Math.max(0,b+dt*(0.09*b*(1-b/220)-b*nK*0.0007*(1+0.1*Math.min(nH,15))-0.012*PV.ab[k]*b));PV.peak=Math.max(PV.peak,PV.bugs);
    PV.ab[k]=Math.min(8,PV.ab[k]+dt*0.0005*nTfh);PV.floor[k]=Math.max(PV.floor[k],0.2*PV.ab[k]);
    if(nK>0&&PV.msg.indexOf('Effector')<0)PV.msg='Effector killers have reached the tissue; helpers are driving B cells to make antibody.';
    if(PV.bugs<0.5){PV.msg=PNAME[k]+' cleared in '+((PV.t-PV.t0)/24).toFixed(1)+' days. Most effectors now die; a few stay as memory cells.';PV.bugs=0;PV.kind=-1;for(const d of PV.dcs)d.loaded=-1;for(const c of T)if(c.st==='effH'||c.st==='effK'||c.st==='act'){c.fate=prn()<0.1?'mem':'die';c.timer=10+prn()*70}}}
  for(let k=0;k<2;k++)if(k!==PV.kind)PV.ab[k]-=dt*0.004*(PV.ab[k]-PV.floor[k]);
  // dendritic cells
  PV.backAcc+=dt;
  for(const d of PV.dcs){
    if(d.loc==='tis'){d.x=Math.max(TIS.x0+6,Math.min(TIS.x1-6,d.x+(prn()-.5)*6*Math.sqrt(dt)));d.y=Math.max(TIS.y0+6,Math.min(TIS.y1-6,d.y+(prn()-.5)*6*Math.sqrt(dt)));
      if(PV.kind>=0&&PV.bugs>1&&prn()<0.06*dt){d.loaded=PV.kind;d.loc='path';d.path=PP.aff;d.s=0}
      else if(PV.backAcc>9){PV.backAcc=0;d.loc='path';d.path=PP.back;d.s=0}}
    else if(d.loc==='path'){d.s+=40*dt/d.path.len;const q=pathAt(d.path,Math.min(1,d.s));d.x=q[0];d.y=q[1];
      if(d.s>=1){if(d.path===PP.back){PV.back++;Object.assign(d,newPDC())}else{d.loc='node';d.timer=90;d.x=TZ.x+(prn()-.5)*120;d.y=TZ.y+(prn()-.5)*120}}}
    else{d.timer-=dt;if(d.timer<=0)Object.assign(d,newPDC())}}
  // T cells
  for(const c of T){
    if((c.st==='naive'&&prn()<dt/400)){c.dead=true;continue}
    if(c.fate){c.timer-=dt;if(c.timer<=0){if(c.fate==='die'){c.dead=true;continue}c.st='mem';c.wasMem=true;c.fate=null;if(c.loc==='tis'){c.loc='path';c.path=PP.fromTis;c.s=0}else c.timer=5}}
    if(c.loc==='path'){c.s+=110*dt/c.path.len;const q=pathAt(c.path,Math.min(1,c.s));c.x=q[0];c.y=q[1];
      if(c.s>=1){if(c.path===PP.toTis){if(c.st==='mem'){c.path=PP.fromTis;c.s=0}else c.loc='tis'}else if(c.path===PP.back){c.dead=true;PV.back++}else{c.loc='node';c.timer=16+prn()*20}}}
    else if(c.loc==='tis'){c.x=Math.max(TIS.x0+5,Math.min(TIS.x1-5,c.x+(prn()-.5)*14*Math.sqrt(dt)));c.y=Math.max(TIS.y0+5,Math.min(TIS.y1-5,c.y+(prn()-.5)*14*Math.sqrt(dt)-(c.y>TIS.y0+60?1.5*dt:0)))}
    else{ // in the T-cell zone of the lymph node
      let nx=c.x+(prn()-.5)*12*Math.sqrt(dt),ny=c.y+(prn()-.5)*12*Math.sqrt(dt);const tzx=c.st==='effH'?TZ.x:TZ.x,tzy=c.st==='effH'?TZ.y-95:TZ.y,rr=c.st==='effH'?45:TZ.r,d=Math.hypot(nx-tzx,ny-tzy);
      if(d>rr){nx+=(tzx-nx)/d*40*dt;ny+=(tzy-ny)/d*40*dt}c.x=nx;c.y=ny;
      if(c.st==='naive'||c.st==='mem'){
        for(const dc of PV.dcs)if(dc.loc==='node'&&dc.loaded>=0&&c.spec[dc.loaded]&&(dc.x-c.x)**2+(dc.y-c.y)**2<1600){c.wasMem=c.st==='mem';c.st='act';c.k=dc.loaded;c.div=4;c.timer=0;c.fate=null;if(PV.msg.indexOf('picking')>=0)PV.msg='A matching '+(c.wasMem?'memory':'naive')+' T cell met its antigen on a dendritic cell and is cloning itself.';break}
        if(c.st!=='act'){c.timer-=dt;if(c.timer<=0){c.loc='path';c.s=0;c.path=(c.st==='mem'&&prn()<0.01)?PP.back:PP.loop;if(c.path===PP.back){c.s=0.3}}}}
      else if(c.st==='act'&&!c.fate){c.timer+=dt;if(c.timer>=(c.wasMem?5:8)){c.timer=0;if(c.div>0){c.div--;if(T.length+born.length<1500)born.push(Object.assign({},c,{x:c.x+(prn()-.5)*10,y:c.y+(prn()-.5)*10,spec:c.spec}))}
        else{c.st=c.cls==='II'?'effH':'effK';if(c.st==='effK'||prn()<0.6){c.loc='path';c.path=PP.toTis;c.s=0}}}}}
  }
  for(const b of born)T.push(b);let w=0;for(const c of T)if(!c.dead)T[w++]=c;T.length=w;
  PV.histAcc+=dt;if(PV.histAcc>=4){PV.histAcc=0;const o=pcount();PV.hist.push({t:PV.t,bugs:PV.bugs,eff:o.effH+o.effK+o.act,mem:o.mem,ab:PV.ab[0]+PV.ab[1]});if(PV.hist.length>240)PV.hist.shift()}
}
function pcount(){const o={naive4:0,naive8:0,act:0,effH:0,effK:0,mem:0};for(const c of PV.T){if(c.st==='naive')o[c.cls==='II'?'naive4':'naive8']++;else o[c.st]++}return o}
function plabel(c,n,txt,x,y){c.font='11.5px system-ui,sans-serif';c.textBaseline='middle';const lines=txt.split('\n');let w=0;for(const l of lines)w=Math.max(w,c.measureText(l).width);c.fillStyle='rgba(10,12,18,0.8)';c.fillRect(x-4,y-10,w+30,lines.length*15+6);c.beginPath();c.arc(x+8,y+1,8,0,TAU);c.fillStyle='#e6e8ee';c.fill();c.fillStyle='#0c0e14';c.font='bold 11px system-ui';c.fillText(n,x+5,y+1.5);c.font='11.5px system-ui,sans-serif';c.fillStyle='#e6e8ee';lines.forEach((l,i)=>c.fillText(l,x+22,y+1+i*15))}
function arrowOn(c,p,s){const a=pathAt(p,s),b=pathAt(p,Math.min(1,s+0.02)),an=Math.atan2(b[1]-a[1],b[0]-a[0]);c.beginPath();c.moveTo(a[0]+7*Math.cos(an),a[1]+7*Math.sin(an));c.lineTo(a[0]+6*Math.cos(an+2.5),a[1]+6*Math.sin(an+2.5));c.lineTo(a[0]+6*Math.cos(an-2.5),a[1]+6*Math.sin(an-2.5));c.closePath();c.fill()}
function drawPeriph(c,time){c.lineCap='round';c.lineJoin='round';
  // vessels
  const vs=[[PP.thy,'#5b8cff',5],[PP.loop,'#5b8cff',5],[PP.fromTis,'#5b8cff',5],[PP.toTis,'#ff5d5d',5],[PP.aff,'#6fdc8c',4],[PP.back,'#d9dbe6',2.5]];
  for(const v of vs){c.strokeStyle=v[1];c.lineWidth=v[2];c.globalAlpha=0.55;if(v[0]===PP.back||v[0]===PP.aff)c.setLineDash([7,5]);strokePath(c,v[0]);c.setLineDash([]);c.globalAlpha=1;c.fillStyle=v[1];arrowOn(c,v[0],0.5);arrowOn(c,v[0],0.85)}
  // thymus
  for(const sx of[-1,1]){blob(c,120+sx*34,120,46,20,sx+2,0.12);c.fillStyle='#4a3690';c.fill();c.strokeStyle='#b48f68';c.lineWidth=3;c.stroke();blob(c,120+sx*30,124,22,14,sx,0.15);c.fillStyle='#c48cb4';c.fill()}
  // lymph node
  c.beginPath();c.ellipse(470,410,205,172,0,0,TAU);c.fillStyle='#232a44';c.fill();c.strokeStyle='#b48f68';c.lineWidth=5;c.stroke();
  c.beginPath();c.arc(TZ.x,TZ.y,TZ.r+8,0,TAU);c.fillStyle='#34305e';c.fill();
  const glow=Math.min(1,(PV.ab[0]+PV.ab[1])/6);for(let i=0;i<4;i++){const x=350+i*80,y=292-18*Math.sin(i/3*Math.PI);c.beginPath();c.arc(x,y,31,0,TAU);c.fillStyle='rgba(255,102,196,'+(0.25+0.5*glow)+')';c.fill();c.strokeStyle='#ff9ad8';c.lineWidth=1;c.stroke();for(let j=0;j<9;j++){const a=j*2.4+i,r=6+((j*13)%20);c.beginPath();c.arc(x+r*Math.cos(a),y+r*Math.sin(a),2.6,0,TAU);c.fillStyle='#ff66c4';c.fill()}}
  c.beginPath();c.arc(300,395,9,0,TAU);c.fillStyle='#8fb6ff';c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();
  // tissue
  c.fillStyle='#2b2230';c.fillRect(TIS.x0,TIS.y0,TIS.x1-TIS.x0,TIS.y1-TIS.y0);const infl=Math.min(1,PV.bugs/150);
  for(let j=0;j<11;j++)for(let i=0;i<5;i++){const x=TIS.x0+4+i*36,y=TIS.y0+4+j*36,h=((i*7+j*13)%10)/10;c.fillStyle=h<infl?'rgba(255,90,90,0.45)':'rgba(240,190,170,0.22)';c.fillRect(x,y,32,32);c.beginPath();c.arc(x+16,y+16,5,0,TAU);c.fillStyle='rgba(0,0,0,0.25)';c.fill()}
  c.strokeStyle='#b48f68';c.lineWidth=2;c.strokeRect(TIS.x0,TIS.y0,TIS.x1-TIS.x0,TIS.y1-TIS.y0);
  if(PV.kind>=0){c.fillStyle=PCOLB[PV.kind];const n=Math.round(PV.bugs);for(let i=0;i<n;i++){const x=TIS.x0+8+((i*97.3)%164),y=TIS.y0+8+((i*61.7+Math.sin(time+i)*3)%380);c.beginPath();if(PV.kind===0){for(let k=0;k<6;k++){const a=k*TAU/6+i;c.moveTo(x,y);c.lineTo(x+5*Math.cos(a),y+5*Math.sin(a))}c.strokeStyle=PCOLB[0];c.lineWidth=1;c.stroke();c.beginPath();c.arc(x,y,2.6,0,TAU)}else c.ellipse(x,y,5,2.4,i,0,TAU);c.fill()}}
  // antibodies drifting to the tissue
  const abn=Math.round((PV.ab[0]+PV.ab[1])*3);c.strokeStyle='#ff9ad8';c.lineWidth=1.3;c.beginPath();for(let i=0;i<abn;i++){const s=fr(time*0.05+i/abn),q=pathAt(PP.toTis,s),o=(i%5-2)*3;c.moveTo(q[0]+o,q[1]+4);c.lineTo(q[0]+o,q[1]);c.lineTo(q[0]+o-3,q[1]-3);c.moveTo(q[0]+o,q[1]);c.lineTo(q[0]+o+3,q[1]-3)}c.stroke();
  // dendritic cells
  for(const d of PV.dcs){const col=d.loaded>=0?PCOLB[d.loaded]:'#78ebff';c.strokeStyle='#78ebff';c.lineWidth=1.5;c.beginPath();star(c,d.x,d.y,13,6,d.x*0.1);c.stroke();c.beginPath();c.arc(d.x,d.y,4.5,0,TAU);c.fillStyle=col;c.fill()}
  // T cells
  const B={};for(const t of PV.T){const k=t.st==='naive'?(t.cls==='II'?'naive4':'naive8'):t.st;(B[k]||(B[k]=[])).push(t)}
  for(const k in B){const r=k==='act'?5:k.startsWith('eff')?3.8:3;c.fillStyle=PCOL[k];c.beginPath();for(const t of B[k]){c.moveTo(t.x+r,t.y);c.arc(t.x,t.y,r,0,TAU)}c.fill();
    if(k==='mem'||k==='act'){c.strokeStyle='#fff';c.lineWidth=1;c.beginPath();for(const t of B[k]){c.moveTo(t.x+r+2,t.y);c.arc(t.x,t.y,r+2,0,TAU)}c.stroke()}}
  // labels
  plabel(c,'1','Thymus: graduates leave as naive T cells\n(never yet met their antigen)',20,196+26);
  plabel(c,'2','Patrol: naive and memory cells loop\nblood, lymph node, lymph, blood',16,560);
  plabel(c,'3','Alarm: dendritic cells carry pieces of the\npathogen from the tissue to the node',560,340);
  plabel(c,'4','Activation: the rare naive cell whose receptor\nfits is switched on and clones itself',330,470+60);
  plabel(c,'5','Effectors: helpers (CD4) coach B cells and\nkillers (CD8) travel to the infected tissue',520,738-30);
  plabel(c,'6','B-cell follicles: with T-cell help they make antibody',300,232);
  plabel(c,'7','Feedback: dendritic cells and a few memory cells return to the thymus.\nNew thymocytes that react to what they carry are deleted or become regulatory.',300,22);
  c.font='12px system-ui';c.fillStyle='#e6e8ee';c.fillText('Tissue (skin, gut, lung ...)',TIS.x0,TIS.y0-12);c.fillText('Lymph node',250,250);c.fillText('T-cell zone',440,TZ.y-70);
}
resetPeriph();
