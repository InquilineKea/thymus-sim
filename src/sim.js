// ---------- self-peptide universe and T-cell receptors ----------
const NB=20,MASK=(1<<NB)-1;
function pop(v){v=v-((v>>1)&0x55555555);v=(v&0x33333333)+((v>>2)&0x33333333);return(((v+(v>>4))&0xF0F0F0F)*0x1010101)>>>24}
const prng=mulberry32(99);
const UBIQ=Array.from({length:24},()=>(prng()*MASK)|0),TRA=Array.from({length:140},()=>(prng()*MASK)|0);
const TRA_NAMES=['insulin (pancreas)','thyroglobulin (thyroid)','myelin protein (brain)','retinal IRBP (eye)','casein (mammary gland)','salivary protein (salivary gland)','H/K ATPase (stomach)','tyrosinase (skin)','21-hydroxylase (adrenal)','collagen II (cartilage)','albumin (liver)','crystallin (lens)','mucin (gut)','GAD67 (islets / brain)','surfactant protein (lung)','uromodulin (kidney)'];
function traName(i){return i>=120?'antigen #'+(i-119)+' carried in from the body by a dendritic cell':TRA_NAMES[i]||('tissue-restricted antigen #'+i)}
const MIG=[]; // dendritic cells that migrated in from the periphery
const aff=(tcr,p)=>NB-pop((tcr^p)&MASK);
const rng=mulberry32(2024);
// each medullary epithelial cell shows a small random subset of tissue antigens (mosaic expression)
for(const m of MTEC){m.aire=grand()<0.38;m.tras=[];if(m.aire){for(let i=0;i<10;i++)m.tras.push((grand()*100)|0);m.tras.push(100+((grand()*20)|0))}else{m.tras.push(100+((grand()*20)|0),100+((grand()*20)|0))}}
for(const d of DC){d.tras=[];for(const m of MTEC)if(Math.hypot(m.x-d.x,m.y-d.y)<85)for(const t of m.tras)if(grand()<0.7)d.tras.push(t)}
// spatial lookup of antigen-presenting stroma
const G2=40,GC=Math.ceil(W/G2),GR=Math.ceil(H/G2),APC=Array.from({length:GC*GR},()=>[]);
function addAPC(o,kind){o.kind=kind;APC[((o.y/G2)|0)*GC+((o.x/G2)|0)].push(o)}
CTEC.forEach(o=>addAPC(o,'cTEC'));MTEC.forEach(o=>addAPC(o,'mTEC'));DC.forEach(o=>addAPC(o,'DC'));
function nearAPC(x,y,r,cortical){let best=null,bd=r*r;const gx=(x/G2)|0,gy=(y/G2)|0;for(let j=gy-1;j<=gy+1;j++)for(let i=gx-1;i<=gx+1;i++){if(i<0||j<0||i>=GC||j>=GR)continue;for(const o of APC[j*GC+i]){if((o.kind==='cTEC')!==cortical)continue;const d=(o.x-x)**2+(o.y-y)**2;if(d<bd){bd=d;best=o}}}return best}

const P={speed:1,seed:50,age:1,stress:0,aire:true,thPos:16,thNeg:17,paused:false};
const STAGES=['ETP','DN2','DN3','DN4','DP','SP4','SP8','Treg'];
const STAGE_INFO={
 ETP:['Early thymic progenitor (DN1)','Fresh from the bone marrow. Entered through a venule at the cortico-medullary junction; not yet committed to being a T cell.'],
 DN2:['Double negative 2','Committed to the T lineage, crawling outward through the cortex and starting to rearrange receptor genes.'],
 DN3:['Double negative 3','Under the capsule, sitting the first exam: did the randomly assembled receptor beta chain come out functional?'],
 DN4:['Double negative 4 (dividing)','Passed beta-selection. Rewarded with a burst of cell divisions in the subcapsular zone.'],
 DP:['Double positive (CD4+ CD8+)','Has a complete, unique T-cell receptor. Scanning cortical epithelial cells: recognise self-MHC within a few days or die of neglect.'],
 SP4:['CD4 single positive (helper lineage)','Positively selected on MHC class II. In the medulla it is shown the body\'s own proteins; a strong reaction means death.'],
 SP8:['CD8 single positive (killer lineage)','Positively selected on MHC class I. In the medulla it is shown the body\'s own proteins; a strong reaction means death.'],
 Treg:['Regulatory T cell','Reacted to self just strongly enough to be diverted into a peacekeeper instead of being killed.']};
const CAUSES={beta:'failed beta-selection (no working receptor chain)',neglect:'death by neglect (could not recognise self-MHC)',negCortex:'negative selection in the cortex (bound common self peptides too strongly)',negMed:'negative selection in the medulla (bound a self antigen too strongly)',stress:'glucocorticoid-induced death'};
let S;
function resetSim(){S={t:0,cells:[],nextId:1,seedAcc:0,histAcc:0,hist:[],log:[],grads:0,
 stats:{entered:0,betaTested:0,beta:0,dpMade:0,neglect:0,negCortex:0,negMed:0,stress:0,posSel:0,emCD4:0,emCD8:0,emTreg:0,emAuto:0}};
 for(const m of MACS){m.x=m.hx;m.y=m.hy;m.full=0;m.tg=null}MIG.length=0;S.migAcc=0;S.migKills=0;for(const m of MTEC)m.lic=0}
function involution(){return Math.exp(-0.035*Math.max(0,P.age-1))}
function logEv(msg,cls){S.log.unshift({t:S.t,msg,cls});if(S.log.length>40)S.log.pop()}
function makeTCR(c){c.tcr=(rng()*MASK)|0;c.cls=rng()<0.62?'II':'I';c.aU=0;c.aUi=0;for(let i=0;i<UBIQ.length;i++){const a=aff(c.tcr,UBIQ[i]);if(a>c.aU){c.aU=a;c.aUi=i}}
 c.hits=[];c.maxT=0;c.maxTi=0;for(let i=0;i<TRA.length;i++){const a=aff(c.tcr,TRA[i]);if(a>c.maxT){c.maxT=a;c.maxTi=i}if(a>=15)c.hits.push(i,a)}}
function newCell(x,y,st){return{id:S.nextId++,x,y,st,age:0,born:S.t,dwell:0,timer:0,div:4,sig:0,chk:rng(),med:0,inMed:false,mature:false,apop:0,cause:null,dead:false,tcr:0,cls:null,aU:0,hits:null,maxT:0}}
function kill(c,cause){if(c.apop>0)return;c.apop=0.01;c.cause=cause;S.stats[cause]++}
const DG=12,DC_=Math.ceil(W/DG),DR=Math.ceil(H/DG),DENS=new Uint16Array(DC_*DR);

function step(dt){
  S.t+=dt;const cells=S.cells,st=S.stats;
  // progenitors arrive from the blood at the cortico-medullary junction
  S.seedAcc+=P.seed*involution()*dt/24;
  while(S.seedAcc>=1){S.seedAcc--;const p=PORTALS[(rng()*PORTALS.length)|0];cells.push(newCell(p.x+(rng()-.5)*6,p.y+(rng()-.5)*6,'ETP'));st.entered++}
  S.migAcc+=5*dt/24;while(S.migAcc>=1){S.migAcc--;const p=PORTALS[(rng()*PORTALS.length)|0];const d={x:p.x,y:p.y,life:120,tras:[]};for(let i=0;i<5;i++)d.tras.push(120+((rng()*20)|0));MIG.push(d)}
  for(let i=MIG.length-1;i>=0;i--){const d=MIG[i];d.life-=dt;if(d.life<=0){MIG.splice(i,1);continue}const nx=d.x+(rng()-.5)*9*Math.sqrt(dt)-(d.x-CX)*0.004*dt,ny=d.y+(rng()-.5)*9*Math.sqrt(dt)-(d.y-CY)*0.004*dt;polar(nx,ny);if(P_rho<mf(P_th)-0.02){d.x=nx;d.y=ny}}
  for(const m of MTEC)if(m.lic>0)m.lic-=dt;
  DENS.fill(0);for(const c of cells)if(!c.apop)DENS[((c.y/DG)|0)*DC_+((c.x/DG)|0)]++;
  const apo=[],born=[],sq=Math.sqrt(dt)*1.7;
  for(let n=0;n<cells.length;n++){
    const c=cells[n];
    if(c.apop>0){c.apop+=dt;if(c.apop>18)c.dead=true;else apo.push(c);continue}
    c.age+=dt;polar(c.x,c.y);const rho=P_rho,th=P_th,m=mf(th);
    let ox=c.x-CX,oy=c.y-CY;const on=Math.hypot(ox,oy)||1;ox/=on;oy/=on;
    let drift=0,jit=2.2,tx=0,ty=0;
    switch(c.st){
      case'ETP':drift=0.5;if(c.age>48){c.st='DN2';c.age=0}break;
      case'DN2':drift=2.3;if(rho>0.62||c.age>72){c.st='DN3';c.age=0}break;
      case'DN3':if(rho<0.92&&c.age<170)drift=2.3;else{c.dwell+=dt;if(c.dwell>24){st.betaTested++;if(rng()<0.55){c.st='DN4';c.age=0;c.timer=0}else kill(c,'beta')}}break;
      case'DN4':c.timer+=dt;if(c.timer>=9){c.timer=0;if(c.div>0){c.div--;const d=newCell(c.x+(rng()-.5)*8,c.y+(rng()-.5)*8,'DN4');d.div=c.div;d.timer=rng()*3;born.push(d)}else{c.st='DP';c.age=0;makeTCR(c);st.dpMade++}}break;
      case'DP':drift=-1.25;jit=2.6;
        if(P.stress>0&&rng()<P.stress*0.03*dt){kill(c,'stress');break}
        if(c.age>84){kill(c,'neglect');break}
        c.chk+=dt;if(c.chk>=1){c.chk=0;if(nearAPC(c.x,c.y,26,true)){
          if(c.aU>=P.thNeg){if(rng()<0.35)kill(c,'negCortex')}
          else if(c.aU>=P.thPos&&++c.sig>=4){c.st=c.cls==='II'?'SP4':'SP8';c.age=0;st.posSel++}}}
        break;
      default: // SP4, SP8, Treg
        if(c.mature){let bd=1e9,bp=null;for(const p of PORTALS){const d=(p.x-c.x)**2+(p.y-c.y)**2;if(d<bd){bd=d;bp=p}}
          const d=Math.sqrt(bd)||1;tx=(bp.x-c.x)/d*5;ty=(bp.y-c.y)/d*5;jit=1.5;
          if(d<7){emigrate(c);continue}}
        else if(!c.inMed){drift=-3.6;if(rho<m-0.035)c.inMed=true}
        else{jit=7;c.med+=dt;if(c.med>108){c.mature=true}
          c.chk+=dt;if(c.chk>=1&&c.st!=='Treg'){c.chk=0;const a=nearAPC(c.x,c.y,32,false);let hit=0,h2=c.hits;for(const d of MIG){if((d.x-c.x)**2+(d.y-c.y)**2<900)for(let i=0;i<h2.length;i+=2)if(h2[i]>=120&&h2[i+1]>=P.thNeg&&d.tras.indexOf(h2[i])>=0){hit=h2[i+1];S.migKills++}}
            if(a){if(a.kind==='mTEC'&&c.st==='SP4')a.lic=168;
            const set=a.tras,h=c.hits;for(let i=0;i<h.length;i+=2){if(h[i+1]>=P.thNeg&&h[i+1]>hit&&set.indexOf(h[i])>=0&&(h[i]>=100||(P.aire&&(a.kind==='DC'||(a.aire&&a.lic>0)))))hit=h[i+1]}
            if(a.kind==='DC'&&c.aU>=P.thNeg&&c.aU>hit)hit=c.aU;
            }if(hit){if(c.st==='SP4'&&hit===P.thNeg&&rng()<0.6){c.st='Treg';logEv('A CD4 cell reacted mildly to self and was retrained as a regulatory T cell','treg')}else kill(c,'negMed')}}}
    }
    if(c.apop>0)continue;
    // crowding: slide down the local density gradient
    const gi=((c.y/DG)|0)*DC_+((c.x/DG)|0);
    const gx=(DENS[gi+1]||0)-(DENS[gi-1]||0),gy=(DENS[gi+DC_]||0)-(DENS[gi-DC_]||0);
    const nx=c.x+(drift*ox+tx-0.35*gx)*dt+(rng()-.5)*jit*sq,ny=c.y+(drift*oy+ty-0.35*gy)*dt+(rng()-.5)*jit*sq;
    polar(nx,ny);const r2=P_rho,t2=P_th,m2=mf(t2);let ok=r2<0.985&&!inSeptum(r2,t2);
    if(ok){if(c.st==='DP')ok=r2>m2+0.02;else if(c.st==='DN4')ok=r2>0.86;else if(c.inMed&&!c.mature)ok=r2<m2-0.012;else if(c.st==='DN3'||c.st==='DN2')ok=r2>m2-0.03}
    if(ok||(c.st==='DN4'&&r2>rho&&r2<0.985)){c.x=nx;c.y=ny}
  }
  for(const b of born)cells.push(b);
  // macrophages clear the dead
  for(const mc of MACS){if(mc.full>0)mc.full-=dt;
    if(mc.tg&&(mc.tg.dead||!mc.tg.apop))mc.tg=null;
    if(!mc.tg&&mc.full<=0){let bd=95*95;for(const a of apo){if(a.claimed)continue;const d=(a.x-mc.x)**2+(a.y-mc.y)**2;if(d<bd){bd=d;mc.tg=a}}if(mc.tg)mc.tg.claimed=true}
    const gx=mc.tg?mc.tg.x:mc.hx,gy=mc.tg?mc.tg.y:mc.hy,d=Math.hypot(gx-mc.x,gy-mc.y);
    if(mc.tg&&d<6){mc.tg.dead=true;mc.tg=null;mc.full=5}
    else if(d>1){const v=Math.min(d,(mc.tg?8:2)*dt);mc.x+=(gx-mc.x)/d*v;mc.y+=(gy-mc.y)/d*v}}
  let w=0;for(let n=0;n<cells.length;n++){const c=cells[n];if(!c.dead)cells[w++]=c}cells.length=w;
  S.histAcc+=dt;if(S.histAcc>=6){S.histAcc=0;S.hist.push(census());if(S.hist.length>240)S.hist.shift()}
}
function emigrate(c){c.dead=true;const st=S.stats;let best=c.aU,name='a common self peptide';if(c.maxT>best){best=c.maxT;name=traName(c.maxTi)}
  if(c.st==='Treg'){st.emTreg++;return}
  if(c.st==='SP4')st.emCD4++;else st.emCD8++;
  if(best>=P.thNeg){st.emAuto++;logEv('Self-reactive '+(c.st==='SP4'?'CD4':'CD8')+' cell escaped: it never met '+name+' in the medulla','bad')}
  else if(++S.grads%12===0)logEv('Graduate: a naive '+(c.st==='SP4'?'CD4 helper':'CD8 killer')+' T cell left through a venule','ok')}
function census(){const o={t:S.t,ETP:0,DN2:0,DN3:0,DN4:0,DP:0,SP4:0,SP8:0,Treg:0,dying:0,naive:0};for(const c of S.cells){if(c.apop)o.dying++;else{o[c.st]++;if(c.mature)o.naive++}}return o}
resetSim();
