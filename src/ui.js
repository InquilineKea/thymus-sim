// ---------- app shell ----------
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');
let tab='lobule',view={s:1,x:0,y:0},fitS=1,cw=0,ch=0,dpr=1,clock=0;
function resize(){const r=cv.parentElement.getBoundingClientRect();dpr=window.devicePixelRatio||1;cw=r.width;ch=r.height;cv.width=cw*dpr;cv.height=ch*dpr;fit()}
function fit(){fitS=Math.min(cw/W,ch/H);view.s=fitS;view.x=(cw-W*fitS)/2;view.y=(ch-H*fitS)/2}
function toWorld(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left-view.x)/view.s,(e.clientY-r.top-view.y)/view.s]}
function zoomAt(px,py,f){const ns=Math.max(fitS*0.8,Math.min(fitS*14,view.s*f));view.x=px-(px-view.x)*ns/view.s;view.y=py-(py-view.y)*ns/view.s;view.s=ns}
cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,e.deltaY<0?1.15:1/1.15)},{passive:false});
let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y,moved:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;if(drag.moved){view.x=drag.vx+dx;view.y=drag.vy+dy}}
  if(tab==='organ'){const[wx,wy]=toWorld(e);const i=wx>=0&&wy>=0&&wx<W&&wy<H?ORG.idmap[(wy|0)*W+(wx|0)]:-1;hoverLobule=i;cv.style.cursor=i>=0?'pointer':'grab'}});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.moved)return;const[wx,wy]=toWorld(e);
  if(tab==='organ'){if(hoverLobule>=0)setTab('lobule');return}if(tab==='lobule')pick(wx,wy);if(tab==='ftu'){ftuPick(wx,wy);updateF()}});
cv.addEventListener('dblclick',fit);
$('zin').onclick=()=>zoomAt(cw/2,ch/2,1.4);$('zout').onclick=()=>zoomAt(cw/2,ch/2,1/1.4);$('zfit').onclick=fit;

const STROMA_INFO={cTEC:['Cortical epithelial cell','Part of the cortical sponge. Presents self peptides on MHC for positive selection.'],mTEC:['Medullary epithelial cell','Displays a random handful of tissue-restricted self antigens for negative selection.'],DC:['Dendritic cell','Professional antigen presenter. Shows common self peptides plus antigens borrowed from nearby medullary epithelial cells.'],mac:['Macrophage','Eats apoptotic thymocytes.'],hass:["Hassall's corpuscle",'Whorl of terminally differentiated medullary epithelial cells.'],nurse:['Thymic nurse cell','Large cortical epithelial cell enclosing many thymocytes.']};
const ZONE_INFO={outside:['Outside the lobule','Connective tissue and, with age, fat.'],capsule:['Capsule','Collagen shell. Sends septa inward that carry vessels and divide the gland into lobules.'],septum:['Septum (trabecula)','Connective tissue corridor carrying an artery in, and a vein and efferent lymphatic out.'],scz:['Subcapsular zone','Where DN3 cells sit beta-selection and the survivors proliferate.'],cortex:['Cortex','Dense with double-positive thymocytes being positively selected on the epithelial meshwork.'],cmj:['Cortico-medullary junction','Rich in vessels. Progenitors enter and mature T cells leave here.'],medulla:['Medulla','Where single-positive cells are tested against the body\'s own antigens for four to five days.']};
function pick(x,y){let best=null,bd=9*9;for(const c of S.cells){const d=(c.x-x)**2+(c.y-y)**2;if(d<bd){bd=d;best=c}}
  if(best){selected=best;return}
  const near=(arr,r)=>arr.find(o=>Math.hypot(o.x-x,o.y-y)<r);let o;
  if(o=near(HASSALL,20))selected={info:STROMA_INFO.hass,x:o.x,y:o.y};
  else if(o=near(MACS,9))selected={info:STROMA_INFO.mac,x:o.x,y:o.y};
  else if(o=near(DC,10))selected={info:STROMA_INFO.DC,extra:o.tras.length+' borrowed tissue antigens on display',x:o.x,y:o.y};
  else if(o=near(MTEC,9))selected={info:STROMA_INFO.mTEC,extra:(o.aire?(o.lic>0?'AIRE+, licensed by a recent CD4 cell visit':'AIRE+ but not licensed: no CD4 single-positive cell has visited lately, so its tissue antigens are switched off'):'AIRE-')+'. Showing: '+o.tras.slice(0,5).map(traName).join(', ')+(o.tras.length>5?' and '+(o.tras.length-5)+' more':''),x:o.x,y:o.y};
  else if(o=near(NURSE,21))selected={info:STROMA_INFO.nurse,x:o.x,y:o.y};
  else if(o=near(CTEC,8))selected={info:STROMA_INFO.cTEC,x:o.x,y:o.y};
  else{polar(x,y);selected={info:ZONE_INFO[zone(P_rho,P_th)]}}}
function bits(v){let s='';for(let i=NB-1;i>=0;i--)s+=(v>>i)&1?'1':'0';return s}
function inspectorHTML(){const c=selected;if(!c)return'<span class="dim">Click any cell, vessel zone or structure in the lobule to inspect it.</span>';
  if(c.info)return'<b>'+c.info[0]+'</b><br>'+c.info[1]+(c.extra?'<br><span class="dim">'+c.extra+'</span>':'');
  let h='<b>Thymocyte #'+c.id+': '+STAGE_INFO[c.st][0]+'</b><br>';
  if(c.dead&&!c.apop)return h+'<span class="ok">Graduated and left the thymus.</span>';
  if(c.apop)h+='<span class="bad">Dying: '+CAUSES[c.cause]+'.</span><br>';else h+=STAGE_INFO[c.st][1]+'<br>';
  h+='<span class="dim">Age in thymus: '+((S.t-c.born)/24).toFixed(1)+' days</span>';
  if(c.hits){const best=c.maxT>c.aU?traName(c.maxTi):'common self peptide #'+c.aUi;
    h+='<br>Receptor: <code>'+bits(c.tcr)+'</code><br>MHC class '+c.cls+' restricted. Grip on common self peptides: <b>'+c.aU+'</b>/20; on tissue antigens: <b>'+c.maxT+'</b>/20 (strongest match: '+best+').';
    if(Math.max(c.aU,c.maxT)>=P.thNeg&&c.st!=='Treg'&&!c.apop)h+='<br><span class="bad">Self-reactive: must be caught in the medulla.</span>'}
  return h}

function setTab(t){tab=t;selected=null;for(const b of document.querySelectorAll('.tab'))b.classList.toggle('on',b.dataset.t===t);
  $('stage').style.display=t==='units'?'none':'flex';$('units').style.display=t==='units'?'block':'none';
  $('sideL').style.display=t==='lobule'?'block':'none';$('sideO').style.display=t==='organ'?'block':'none';$('sideP').style.display=t==='periph'?'block':'none';$('sideF').style.display=t==='ftu'?'block':'none';if(t==='ftu'){$('fage').value=P.age;ftuRefresh()}if(t!=='units')fit();$('tools').style.display=t==='lobule'?'flex':'none';
  if(t!=='units'){resize()}}
for(const b of document.querySelectorAll('.tab'))b.onclick=()=>setTab(b.dataset.t);

// distribution of receptor grip on common self peptides, from 6000 random receptors
const AFFD=new Array(21).fill(0);(function(){const r=mulberry32(3);for(let n=0;n<6000;n++){const t=(r()*MASK)|0;let m=0;for(const p of UBIQ)m=Math.max(m,aff(t,p));AFFD[m]++}})();
function drawAffHist(){const c=$('affh').getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,300,100);const mx=Math.max(...AFFD);let pass=0;
  for(let k=11;k<=20;k++){const h=AFFD[k]/mx*70,x=(k-11)*29+6;const sel=k>=P.thPos&&k<P.thNeg;if(sel)pass+=AFFD[k];c.fillStyle=k<P.thPos?'#6b7080':sel?'#5fe08a':'#ff5066';c.fillRect(x,82-h,24,h);c.fillStyle='#aab';c.font='9.5px system-ui';c.fillText(k,x+7,94)}
  $('affT').textContent=(pass/60).toFixed(1)+'% of new receptors fall in the survival window (green). Grey: too weak, dies of neglect. Red: too strong, deleted.'}
function bind(id,key,fmt,after){const el=$(id),out=$(id+'V');const f=()=>{P[key]=+el.value;out.textContent=fmt(P[key]);if(after)after()};el.oninput=f;f()}
bind('speed','speed',v=>v+'x');bind('seed','seed',v=>v+' / day');bind('age','age',v=>v<2?'infant':v+' years',()=>buildStatic());
bind('stress','stress',v=>v==0?'none':Math.round(v*100)+'%');bind('thPos','thPos',v=>v+' / 20',drawAffHist);bind('thNeg','thNeg',v=>v+' / 20',drawAffHist);
$('aire').onchange=e=>{P.aire=e.target.checked;buildStatic()};
$('pause').onclick=()=>{P.paused=!P.paused;$('pause').textContent=P.paused?'Resume':'Pause'};
$('restart').onclick=()=>{resetSim();selected=null};
$('warm').onclick=()=>{for(let i=0;i<30*24*4;i++)step(0.25)};
for(const k of Object.keys(LAYERS)){const el=$('L_'+k);el.checked=LAYERS[k];el.onchange=()=>{LAYERS[k]=el.checked;buildStatic()}}
$('colorMode').onchange=e=>{colorMode=e.target.value;legend()};
function legend(){const items=colorMode==='stage'?STAGES.map(s=>[COL[s],STAGE_INFO[s][0]]).concat([[COL.dying,'Apoptotic (dying)']]):colorMode==='mhc'?[['#52d6ff','MHC class II restricted (CD4 fate)'],['#ff9f43','MHC class I restricted (CD8 fate)'],['#5c6170','No receptor yet']]:[[AFFCOL[1],'Grip on self 11 or less'],[AFFCOL[4],'14'],[AFFCOL[6],'16'],[AFFCOL[7],'17'],[AFFCOL[9],'19 or more'],['#5c6170','No receptor yet']];
  $('legend').innerHTML=items.map(i=>'<span><i style="background:'+i[0]+'"></i>'+i[1]+'</span>').join('')+'<span><i style="background:#fff;box-shadow:0 0 0 2px #ffd34d inset"></i>White ring: mature naive T cell, ready to leave</span><span><i style="background:#b6ff9a"></i>Dendritic cell arrived from the body</span><span><i style="background:#a892f0"></i>Cortical epithelium</span><span><i style="background:#ffaacd"></i>Medullary epithelium (yellow dot: AIRE+ and licensed)</span><span><i style="background:#78ebff"></i>Dendritic cell</span><span><i style="background:#ff963c"></i>Macrophage</span><span><i style="background:#ff66c4"></i>B cell</span><span><i style="background:#ff4b4b"></i>Artery / capillary</span><span><i style="background:#4f8dff"></i>Venule / vein</span><span><i style="background:#6fdc8c"></i>Lymphatic</span><span><i style="background:#fae8aa"></i>Fat (involution)</span>'}
function drawChart(){const c=$('chart').getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,300,110);const h=S.hist;if(h.length<2)return;
  const ser=[['#4a9cff',o=>o.ETP+o.DN2+o.DN3+o.DN4],[COL.DP,o=>o.DP],[COL.SP4,o=>o.SP4+o.SP8+o.Treg],[COL.dying,o=>o.dying]];let mx=10;for(const o of h)for(const s of ser)mx=Math.max(mx,s[1](o));
  c.strokeStyle='#2a3040';c.lineWidth=1;c.beginPath();c.moveTo(28,4);c.lineTo(28,96);c.lineTo(298,96);c.stroke();c.fillStyle='#8a90a0';c.font='9px system-ui';c.fillText(mx,2,10);c.fillText('0',18,98);
  c.fillText('day '+(h[0].t/24).toFixed(0),30,108);c.fillText('day '+(h[h.length-1].t/24).toFixed(0),262,108);
  for(const s of ser){c.strokeStyle=s[0];c.lineWidth=1.5;c.beginPath();h.forEach((o,i)=>{const x=28+270*i/239,y=96-92*s[1](o)/mx;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}}
function row(l,v,cls){return'<div class="r '+(cls||'')+'"><span>'+l+'</span><b>'+v+'</b></div>'}
function updateSide(){const cs=census(),st=S.stats,tot=S.cells.length||1;
  $('day').textContent='Day '+(S.t/24).toFixed(1);
  $('census').innerHTML=STAGES.map(s=>'<div class="bar"><span>'+s+'</span><div><i style="width:'+(100*cs[s]/tot).toFixed(1)+'%;background:'+COL[s]+'"></i></div><b>'+cs[s]+'</b></div>').join('')+'<div class="bar"><span>naive</span><div><i style="width:'+(100*cs.naive/tot).toFixed(1)+'%;background:#fff"></i></div><b>'+cs.naive+'</b></div><div class="bar"><span>dying</span><div><i style="width:'+(100*cs.dying/tot).toFixed(1)+'%;background:'+COL.dying+'"></i></div><b>'+cs.dying+'</b></div>';
  const grads=st.emCD4+st.emCD8+st.emTreg,dead=st.beta+st.neglect+st.negCortex+st.negMed+st.stress,done=grads+dead;
  $('funnel').innerHTML=row('Progenitors enrolled',st.entered)+row('Exam 1 failed: no working beta chain',st.beta,'bad')+row('Receptors built (double positives)',st.dpMade)+row('Exam 2 failed: died of neglect',st.neglect,'bad')+row('Killed for gripping self too hard, cortex',st.negCortex,'bad')+row('Exam 3 failed: killed in medulla',st.negMed,'bad')+(st.stress?row('Killed by stress hormone',st.stress,'bad'):'')+row('of those, caught by dendritic cells from the body',S.migKills)+row('Graduates: naive CD4 (future helpers)',st.emCD4,'ok')+row('Graduates: naive CD8 (future killers)',st.emCD8,'ok')+row('Graduates: regulatory',st.emTreg,'ok')+row('of which self-reactive escapees',st.emAuto,st.emAuto?'bad':'')+row('Survival so far',done?(100*grads/done).toFixed(1)+'%':'n/a');
  $('insp').innerHTML=inspectorHTML();
  $('log').innerHTML=S.log.slice(0,6).map(l=>'<div class="'+l.cls+'">Day '+(l.t/24).toFixed(1)+': '+l.msg+'</div>').join('')||'<span class="dim">Nothing notable yet.</span>';
  drawChart()}

let last=performance.now(),acc=0,sideAcc=1,pacc=0;
const fmtN=v=>v>=1e6?(v/1e6).toFixed(2)+' million':v>=1e3?(v/1e3).toFixed(1)+' thousand':v.toFixed(0);
function ftuRows(v){const n=ftuNumbers(v),e=v.c+v.m+v.h;return row('Epithelial tissue volume',e.toFixed(3)+' mm³')+row('Cortex : medulla (by volume)',v.m>0?(v.c/v.m).toFixed(1)+' : 1':'no medulla')+row('Fat',(100*v.f/(e+v.f||1)).toFixed(0)+'%')+row('Cortical epithelial cells',fmtN(n.tc))+row('Medullary epithelial cells',fmtN(n.tm))+row('Thymocytes housed',fmtN(n.thy))}
function updateF(){const s=FT.stats;if(!s)return;const p=s.per[FT.sel];$('fsel').innerHTML=p?ftuRows(p)+(p.edge?'<p class="dim">This FTU is cut by the edge of the stack, so its totals are partial.</p>':''):'<p class="dim">Click a lobule in the image.</p>';
  $('fall').innerHTML=row('Complete FTUs in the stack',s.nWhole)+row('FTUs touched by the stack',Object.keys(s.per).length)+ftuRows(s.tot)}
let fT=0;function ftuRefresh(){FT.dirty=true;$('fzV').textContent=FT.z.toFixed(0)+' µm';$('fageV').textContent=P.age<2?'infant':P.age+' years';clearTimeout(fT);fT=setTimeout(()=>{ftuVolumes();updateF()},120)}
$('fz').oninput=e=>{FT.z=+e.target.value;FT.dirty=true;$('fzV').textContent=FT.z.toFixed(0)+' µm'};
$('fage').oninput=e=>{P.age=+e.target.value;$('age').value=P.age;$('age').oninput();ftuRefresh()};
$('fout').onchange=e=>{FT.outline=e.target.checked;FT.dirty=true};$('fplay').onclick=()=>{FT.play=!FT.play;$('fplay').textContent=FT.play?'Stop scan':'Scan through z'};$('fopen').onclick=()=>setTab('lobule');
$('ftab').innerHTML=[['Field 3.51 × 3.51 mm, 2.57 mm deep, 1,035 sections 2.48 µm apart','HuBMAP HBM675.SDNC.963, human thymus, 1-year-old, Zeiss Z.1 light sheet','data'],['Lobule is the FTU; pitch 1 mm','Human Reference Atlas FTU list; histology range 0.5-2 mm','data'],['1.5 million epithelial cells per 130 µl thymus; equal cortical and medullary counts','Hirakawa 2018 Sci Rep (light sheet + histology, mouse)','data'],['About 61 thymocytes per epithelial cell overall, cortex about 5 times medulla','Hirakawa 2018','data'],['Epithelial nuclei sparse in cortex, dense under the capsule and in medulla','Kousa 2024 Nat Immunol (light sheet, mouse)','qualitative'],['Medulla one connected body when young, isolated islets plus high-density epithelial clusters when old','Kousa 2024','qualitative'],['Exact lobule shapes, cortex thickness, fat fraction by age','generated','not data']].map(r=>'<tr><td style="padding:3px 4px;border-bottom:1px solid #1a1f2d">'+r[0]+'</td><td style="padding:3px 4px;border-bottom:1px solid #1a1f2d;color:#8a90a0">'+r[1]+'</td><td style="padding:3px 4px;border-bottom:1px solid #1a1f2d" class="'+(r[2]==='data'?'ok':r[2]==='not data'?'bad':'')+'">'+r[2]+'</td></tr>').join('');
$('infA').onclick=()=>infect(0);$('infB').onclick=()=>infect(1);$('pReset').onclick=resetPeriph;
$('plegend').innerHTML=[[PCOL.naive4,'Naive CD4 cell: mature, never activated (future helper)'],[PCOL.naive8,'Naive CD8 cell: mature, never activated (future killer)'],[PCOL.act,'Activated, dividing clone (white ring)'],[PCOL.effH,'Effector helper T cell (CD4)'],[PCOL.effK,'Effector killer T cell (CD8)'],[PCOL.mem,'Memory T cell (white ring)'],['#78ebff','Dendritic cell (centre coloured when carrying pathogen)'],['#ff66c4','B cell / antibody']].map(i=>'<span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:'+i[0]+'"></i>'+i[1]+'</span>').join('');
function updateP(){const o=pcount();$('day').textContent='Day '+(PV.t/24).toFixed(1);$('pmsg').textContent=PV.msg;
  $('pstats').innerHTML=row('Naive CD4',o.naive4)+row('Naive CD8',o.naive8)+row('Activated, dividing',o.act)+row('Effector helpers',o.effH)+row('Effector killers',o.effK)+row('Memory',o.mem)+row('Pathogen load',PV.kind>=0?Math.round(PV.bugs)+' ('+PNAME[PV.kind]+')':'none')+row('Antibody vs A / B',PV.ab[0].toFixed(1)+' / '+PV.ab[1].toFixed(1))+row('Couriers returned to thymus',PV.back);
  const c=$('pchart').getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,300,110);const h=PV.hist;if(h.length<2)return;
  c.strokeStyle='#2a3040';c.beginPath();c.moveTo(4,96);c.lineTo(298,96);c.stroke();c.fillStyle='#8a90a0';c.font='9px system-ui';c.fillText('day '+(h[0].t/24).toFixed(0),4,108);c.fillText('day '+(h[h.length-1].t/24).toFixed(0),262,108);
  for(const s of[['#ff4d6d','bugs'],['#4dd2ff','eff'],['#c9a0ff','mem'],['#ff9ad8','ab']]){let mx=1;for(const q of h)mx=Math.max(mx,q[s[1]]);c.strokeStyle=s[0];c.lineWidth=1.5;c.beginPath();h.forEach((q,i)=>{const x=4+294*i/239,y=96-90*q[s[1]]/mx;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}}
function frame(now){const rdt=Math.min(0.05,(now-last)/1000);last=now;clock+=rdt;
  if(tab==='units'){drawUnits(clock)}
  else{
    if(tab==='lobule'&&!P.paused){acc+=rdt*12*P.speed;let n=0;while(acc>=0.25&&n++<24){step(0.25);acc-=0.25}if(n>=24)acc=0;moveParticles(BLOOD,rdt*Math.min(2,P.speed))}
    if(tab==='organ')moveParticles(ORG.parts,rdt);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0c0e14';ctx.fillRect(0,0,cw,ch);ctx.translate(view.x,view.y);ctx.scale(view.s,view.s);
    if(tab==='periph'&&!P.paused){pacc+=rdt*12*P.speed;let n=0;while(pacc>=0.25&&n++<24){stepP(0.25);pacc-=0.25}if(n>=24)pacc=0}
    if(tab==='lobule')drawLobule(ctx,view.s,clock);else if(tab==='periph')drawPeriph(ctx,clock);else if(tab==='ftu'){if(FT.play){FT.z=(FT.z+rdt*400)%LS.depth;FT.dirty=true;$('fz').value=FT.z;$('fzV').textContent=FT.z.toFixed(0)+' µm'}drawFTU(ctx)}else drawOrgan(ctx);
    if(sideAcc>0.3&&tab==='periph'){sideAcc=0;updateP()}
    sideAcc+=rdt;if(sideAcc>0.3&&tab==='lobule'){sideAcc=0;updateSide()}}
  requestAnimationFrame(frame)}
window.addEventListener('resize',()=>{if(tab!=='units')resize()});
buildUnits($('ugrid'));buildStatic();legend();drawAffHist();
for(let i=0;i<24*24*4;i++)step(0.25); // start with a populated, three-week-old steady state
setTab('organ');requestAnimationFrame(frame);
