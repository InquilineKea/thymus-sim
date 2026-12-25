// ---------- microunits: animated close-ups ----------
function ci(c,x,y,r,f,s,lw){c.beginPath();c.arc(x,y,r,0,TAU);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw||1;c.stroke()}}
function tx(c,s,x,y,col,sz){c.font=(sz||10.5)+'px system-ui,sans-serif';c.fillStyle=col||'#e8eaf0';c.fillText(s,x,y)}
function lead(c,ax,ay,bx,by,s){c.strokeStyle='rgba(255,255,255,0.5)';c.lineWidth=0.8;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();tx(c,s,bx+3,by+3.5)}
function tcell(c,x,y,r,col,nuc){ci(c,x,y,r,col,'rgba(0,0,0,0.5)',0.8);ci(c,x-r*0.1,y-r*0.1,r*0.62,nuc||'rgba(0,0,0,0.28)')}
const fr=x=>x-Math.floor(x);
const UNITS=[
{title:'Blood-thymus barrier',where:'Cortical capillary',
 text:'Cortical capillaries are wrapped in five layers so that stray antigens in the blood cannot reach thymocytes while they are being tested. Anything that leaks into the perivascular space is eaten by a resident macrophage. The medulla has no such barrier.',
 draw(c,t){const X=97,Y=115;
  ci(c,X,Y,96,'#2c2150');for(let i=0;i<16;i++){const a=i*0.4+0.1,r=84+8*Math.sin(i*2.1);tcell(c,X+r*Math.cos(a),Y+r*Math.sin(a),7,COL.DP)}
  ci(c,X,Y,72,'#a892f0','#d5c8ff',1.5);ci(c,X,Y,63,'#f1e6c8','#8b6f3a',1.5);
  ci(c,X,Y,46,null,'#8b6f3a',1.5);ci(c,X,Y,44,'#ff9aa0');for(let i=0;i<7;i++){const a=i*TAU/7;c.strokeStyle='#7a2030';c.lineWidth=1.5;c.beginPath();c.moveTo(X+37*Math.cos(a),Y+37*Math.sin(a));c.lineTo(X+44*Math.cos(a),Y+44*Math.sin(a));c.stroke()}
  ci(c,X,Y,37,'#b3202c');for(let i=0;i<6;i++){const a=t*0.8+i*TAU/6,r=14+10*Math.sin(i*1.7+t);c.beginPath();c.ellipse(X+r*Math.cos(a),Y+r*Math.sin(a),6,3.5,a,0,TAU);c.fillStyle='#ff5a5a';c.fill()}
  const ma=0.6+0.25*Math.sin(t*0.5),mx=X+54.5*Math.cos(ma),my=Y+54.5*Math.sin(ma);blob(c,mx,my,8,12,t,0.2);c.fillStyle='#ff963c';c.fill();
  for(let i=0;i<5;i++){const p=fr(t*0.12+i/5),a=i*1.3+2.2;let r=p<0.5?10+p*50:p<0.7?35+(p-0.5)*100:55;let px=X+r*Math.cos(a),py=Y+r*Math.sin(a);if(p>=0.7){const f=(p-0.7)/0.3;px+=(mx-px)*f;py+=(my-py)*f}c.fillStyle='#7dff9a';c.fillRect(px-2,py-2,4,4)}
  c.font='9.5px system-ui';const l2=(ax,ay,by,s)=>{c.strokeStyle='rgba(255,255,255,0.5)';c.lineWidth=0.8;c.beginPath();c.moveTo(ax,ay);c.lineTo(198,by);c.stroke();tx(c,s,201,by+3,'#e8eaf0',9.5)};
  l2(X+20,Y-20,24,'lumen (blood, antigens)');l2(X+41,Y-8,54,'1 tight-junction endothelium');l2(X+46,Y+2,84,'2 endothelial basal lamina');l2(X+52,Y+18,114,'3 perivascular space');l2(mx,my,144,'   macrophage on patrol');l2(X+62,Y+12,174,'4 epithelial basal lamina');l2(X+62,Y+30,204,'5 epithelial cell sheath')}},
{title:'Post-capillary venule',where:'Cortico-medullary junction',
 text:'The door of the thymus. Bone-marrow progenitors leave the blood here, and three weeks later the few graduates return here, following sphingosine-1-phosphate (S1P), which is high in blood and low in tissue.',
 draw(c,t){c.fillStyle='#33265a';c.fillRect(0,0,340,92);c.fillStyle='#7b4d76';c.fillRect(0,138,340,92);c.fillStyle='#e9dfc4';c.fillRect(0,84,340,62);c.fillStyle='#2d57c4';c.fillRect(0,98,340,34);
  for(let i=0;i<12;i++){c.fillStyle='#8fb6ff';c.fillRect(i*29+2,93,25,6);c.fillRect(i*29+14,131,25,6)}
  for(let i=0;i<9;i++){const x=fr(t*0.1+i/9)*360-10;c.beginPath();c.ellipse(x,108+12*fr(i*0.37),6,3.5,0,0,TAU);c.fillStyle='#ff5a5a';c.fill()}
  const p=fr(t*0.09);let x=60+p*110,y=115;if(p>0.45){const f=Math.min(1,(p-0.45)/0.4);x=110;y=115-f*75}tcell(c,x,y,7.5,COL.ETP);
  const q=fr(t*0.09+0.5);let x2=230,y2=205-Math.min(1,q/0.5)*90;if(q>0.5){x2=230+(q-0.5)*260;y2=115}tcell(c,x2,y2,7.5,COL.SP4);ci(c,x2,y2,10,null,'#fff',1);
  tx(c,'cortex',6,14,'#cfc6ff');tx(c,'medulla',6,224,'#ffd9ee');tx(c,'perivascular space',212,93,'#3a3120',9.5);tx(c,'progenitor in',122,40);tx(c,'graduate out (S1P receptor on)',70,180);tx(c,'S1P high',276,119,'#cfe0ff',9.5)}},
{title:'Thymic nurse cell',where:'Outer cortex',
 text:'A giant cortical epithelial cell that wraps dozens of double-positive thymocytes inside pockets of its own membrane, feeding them survival signals and showing them self-MHC at point-blank range.',
 draw(c,t){blob(c,170,115,92,40,1,0.05);c.fillStyle='rgba(176,158,245,0.28)';c.fill();c.strokeStyle='#d5c8ff';c.lineWidth=2.5;c.stroke();ci(c,222,62,17,'rgba(213,200,255,0.75)');tx(c,'epithelial nucleus',246,50);
  for(let i=0;i<17;i++){const a=i*2.4,r=18+((i*37)%55),x=162+r*Math.cos(a)+3*Math.sin(t*1.3+i),y=120+r*0.85*Math.sin(a)+3*Math.cos(t*1.1+i*2);ci(c,x,y,13,null,'rgba(213,200,255,0.5)',1);tcell(c,x,y,9.5,i%6===0?COL.SP4:COL.DP)}
  const p=fr(t*0.07);tcell(c,255+p*70,150+p*30,9.5,COL.SP8);tx(c,'released after selection',204,214)}},
{title:'Cortical epithelial reticulum: positive selection',where:'Cortex',
 text:'Star-shaped epithelial cells form a three-dimensional sponge. They cut self proteins with enzymes found nowhere else (thymoproteasome, cathepsin L) and present them on MHC. A thymocyte whose receptor cannot grip any of it gets no survival signal.',
 draw(c,t){const N=[[60,60],[170,40],[285,70],[110,150],[235,160],[40,205],[320,200]];c.strokeStyle='rgba(176,158,245,0.6)';c.lineWidth=5;c.beginPath();[[0,1],[1,2],[0,3],[1,3],[1,4],[2,4],[3,4],[3,5],[4,6]].forEach(e=>{c.moveTo(N[e[0]][0],N[e[0]][1]);c.lineTo(N[e[1]][0],N[e[1]][1])});c.stroke();
  for(const n of N){blob(c,n[0],n[1],15,12,n[0],0.2);c.fillStyle='#a892f0';c.fill();ci(c,n[0],n[1],6,'#5d48b0')}
  const ph=Math.floor(t*0.25)%3,f=fr(t*0.25),x=140+18*Math.sin(f*6),y=95;
  const col=ph===0?(f>0.6?COL.dying:COL.DP):ph===1?(f>0.5?COL.SP4:COL.DP):(f>0.5?COL.dying:COL.DP);
  if(ph===1&&f>0.3)ci(c,x,y,17+3*Math.sin(t*8),null,'#7dff9a',2);if(ph===2&&f>0.3)ci(c,x,y,17,null,'#ff4060',2);
  tcell(c,x,y,(ph!==1&&f>0.6)?12-(f-0.6)*15:12,col);c.strokeStyle='#ffe95c';c.lineWidth=2;c.beginPath();c.moveTo(x+5,y-10);c.lineTo(x+11,y-22);c.stroke();
  tx(c,['Grip too weak: no signal, dies of neglect (most cells)','Moderate grip: survival signal, becomes CD4 or CD8','Grip too strong: killed on the spot'][ph],8,225,['#b8bcc8','#7dff9a','#ff7a8c'][ph],11)}},
{title:'Subcapsular zone: beta-selection',where:'Under the capsule',
 text:'The first exam. Each DN3 cell has shuffled gene segments to build a receptor beta chain; about half the time the result is unreadable and the cell dies. Winners divide many times, so one good beta chain is paired with many different alpha chains.',
 draw(c,t){c.fillStyle='#b48f68';c.fillRect(0,0,340,26);c.fillStyle='#a892f0';for(let i=0;i<8;i++)c.fillRect(i*44+1,26,41,9);c.fillStyle='#3f2f6b';c.fillRect(0,35,340,195);tx(c,'capsule (collagen, fibroblasts)',8,17,'#2b1f10');tx(c,'subcapsular epithelium',8,48,'#d5c8ff',9.5);
  const f=fr(t*0.12),k=Math.floor(t*0.12)%2;
  if(k===0){const gen=Math.min(4,Math.floor(f*6)),n=1<<gen;for(let i=0;i<n;i++){const a=i*2.399,r=gen?8+6*Math.sqrt(i)*1.9:0;tcell(c,110+r*Math.cos(a),120+r*Math.sin(a),8,gen?COL.DN4:COL.DN3)}tx(c,'beta chain works: divide x16',36,214,'#7dff9a',11)}
  else{const r=f<0.4?8:Math.max(1.5,8-(f-0.4)*12);tcell(c,110,120,r,f<0.4?COL.DN3:COL.dying);if(f>0.4){c.strokeStyle='#ff4060';c.lineWidth=1.5;c.beginPath();c.moveTo(102,112);c.lineTo(118,128);c.moveTo(118,112);c.lineTo(102,128);c.stroke()}tx(c,'beta chain is junk: apoptosis',36,214,'#ff7a8c',11)}
  for(let i=0;i<6;i++){const s=fr(t*0.05+i/6);tcell(c,230+i*18-40*s*0+((i*31)%20),200-s*150,6.5,s>0.75?COL.DN3:COL.DN2)}tx(c,'DN2 cells crawl outward',200,60)}},
{title:'AIRE+ medullary epithelial cell',where:'Medulla',
 text:'The strangest cell in the body. Using the AIRE protein it switches on genes that belong to other organs (insulin, thyroid, eye, brain) and displays the fragments, each cell showing a different handful. Dendritic cells pick up the leftovers and show them too.',
 draw(c,t){blob(c,110,118,58,8,2,0.08);c.fillStyle='rgba(255,170,205,0.55)';c.fill();c.strokeStyle='#ffd0e6';c.lineWidth=2;c.stroke();ci(c,110,118,24,'#b0577f');tx(c,'AIRE',96,122,'#ffe95c',12);
  const cols=['#ffe95c','#7dff9a','#52d6ff','#ff8b4a','#ff66c4','#ffffff','#b48cff','#9ad1ff'],names=['insulin','thyroglobulin','myelin','retina','casein','H/K ATPase','tyrosinase','collagen II'];
  for(let i=0;i<8;i++){const a=i*TAU/8+0.3,x=110+60*Math.cos(a),y=118+60*Math.sin(a),k=(i+Math.floor(t*0.3+i*0.37))%8;c.strokeStyle='#ffd0e6';c.lineWidth=2;c.beginPath();c.moveTo(110+52*Math.cos(a),118+52*Math.sin(a));c.lineTo(x,y);c.stroke();c.fillStyle=cols[k];c.fillRect(x-4,y-4,8,8);if(i===0)tx(c,names[k],x+10,y+4,cols[k])}
  c.strokeStyle='#78ebff';c.lineWidth=2;c.beginPath();star(c,262,170,34,7,t*0.2);c.stroke();ci(c,262,170,10,'#78ebff');tx(c,'dendritic cell',228,222);
  const f=fr(t*0.2);c.fillStyle=cols[2];c.fillRect(170+f*80-3,140+f*26-3,6,6);
  const g=fr(t*0.1),x=250-g*60,y=40+g*30;tcell(c,x,y,10,g>0.8?COL.dying:COL.SP8);if(g>0.8)ci(c,x,y,15,null,'#ff4060',2);tx(c,'thymocyte: reacts = dies',196,22)}},
{title:"Hassall's corpuscle",where:'Medulla',
 text:'Onion-like whorls of flattened, keratinising medullary epithelial cells at the end of their life, found only in the thymus. In humans they release TSLP, which conditions nearby dendritic cells to turn mildly self-reactive CD4 cells into regulatory T cells.',
 draw(c,t){c.fillStyle='#7b4d76';c.fillRect(0,0,340,230);for(let k=7;k>=1;k--){blob(c,115,115,k*11,30,k*1.7+Math.sin(t*0.3)*0.2,0.05);c.fillStyle=k%2?'#f3a3b8':'#d9728f';c.fill();c.strokeStyle='#8f3d5a';c.lineWidth=1;c.stroke();if(k>2){const a=k*1.3;c.beginPath();c.ellipse(115+(k*11-5)*Math.cos(a),115+(k*11-5)*Math.sin(a),5,2,a+1.57,0,TAU);c.fillStyle='#6b2a48';c.fill()}}
  ci(c,115,115,8,'#ffd9e2');c.strokeStyle='#78ebff';c.lineWidth=2;c.beginPath();star(c,258,90,28,7,1);c.stroke();ci(c,258,90,9,'#78ebff');
  for(let i=0;i<5;i++){const f=fr(t*0.25+i/5);ci(c,190+f*55,105-f*12+4*Math.sin(i*3),2,'#ffe95c')}tx(c,'TSLP',204,84,'#ffe95c');
  const g=fr(t*0.1);tcell(c,280+10*Math.sin(t),150+g*40,10,g>0.5?COL.Treg:COL.SP4);tx(c,g>0.5?'regulatory T cell':'CD4 cell',228,214,g>0.5?COL.Treg:COL.SP4,11);tx(c,'keratinised core',20,220)}},
{title:'Macrophage clearing the dead',where:'Cortex and junction',
 text:'More than nine in ten thymocytes die here, tens of millions a day in a young thymus, yet the tissue stays clean: macrophages swallow each apoptotic cell within hours, quietly, without inflammation. Under the microscope they look stuffed with dark debris.',
 draw(c,t){c.fillStyle='#33265a';c.fillRect(0,0,340,230);for(let i=0;i<26;i++){const x=(i*53)%340,y=(i*97)%230;if(Math.hypot(x-170,y-115)>80)tcell(c,x,y,8,COL.DP)}
  const f=fr(t*0.12),a=Math.floor(t*0.12)*2.4,dx=Math.cos(a),dy=Math.sin(a),d=95-f*75;
  c.beginPath();for(let i=0;i<=48;i++){const b=TAU*i/48,al=Math.cos(b-a),r=48*(1+0.1*Math.sin(b*4+t))+(al>0.8?(al-0.8)*5*Math.min(40,Math.max(0,90-d)):0);const x=170+r*Math.cos(b),y=115+r*Math.sin(b);i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fillStyle='rgba(255,150,60,0.82)';c.fill();c.strokeStyle='#ffd3a8';c.lineWidth=1.5;c.stroke();
  ci(c,160,120,13,'#b05a1c');[[188,100,6],[178,138,5],[150,96,4],[196,124,4]].forEach(p=>ci(c,p[0],p[1],p[2],'#4a2c14'));
  const x=170+d*dx,y=115+d*dy;ci(c,x,y,6,COL.dying);ci(c,x+6,y-4,2.5,COL.dying);ci(c,x-5,y+5,2,COL.dying);tx(c,'apoptotic thymocyte',8,16);tx(c,'digested remains (tingible bodies)',150,222)}}
];
function buildUnits(root){for(const u of UNITS){const d=document.createElement('div');d.className='unit';d.innerHTML='<canvas width="680" height="460"></canvas><div class="uh"><b>'+u.title+'</b><span>'+u.where+'</span></div><p>'+u.text+'</p>';root.appendChild(d);u.ctx=d.querySelector('canvas').getContext('2d');u.ctx.scale(2,2)}}
function drawUnits(t){for(const u of UNITS){const c=u.ctx;c.fillStyle='#161a24';c.fillRect(0,0,340,230);c.save();u.draw(c,t);c.restore()}}
