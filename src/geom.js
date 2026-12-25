'use strict';
// ---------- lobule geometry (polar coordinates around the medulla centre) ----------
const W=1000,H=760,CX=500,CY=385,EX=1.28,TAU=Math.PI*2;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const grand=mulberry32(11);
function Rout(th){return 318*(1+0.05*Math.sin(3*th+0.5)+0.035*Math.sin(5*th+1.7)+0.02*Math.sin(8*th))}
function mf(th){return 0.42*(1+0.10*Math.sin(4*th+1)+0.07*Math.sin(7*th+2))}
let P_th=0,P_rho=0;
function polar(x,y){const u=(x-CX)/EX,v=y-CY;P_th=Math.atan2(v,u);P_rho=Math.hypot(u,v)/Rout(P_th)}
function xy(rho,th){const r=rho*Rout(th);return [CX+EX*r*Math.cos(th),CY+r*Math.sin(th)]}
const SEPTA=[-2.35,-0.55,1.35];
function angd(a,b){let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d}
function septW(rho,s){const e=mf(s)+0.09;return rho<e?-1:0.016+0.034*(rho-e)/(1-e)}
function inSeptum(rho,th){for(const s of SEPTA){if(Math.abs(angd(th,s))<septW(rho,s))return true}return false}
function zone(rho,th){const m=mf(th);if(rho>1.05)return'outside';if(rho>1)return'capsule';if(inSeptum(rho,th))return'septum';if(rho>0.9)return'scz';if(rho>m+0.06)return'cortex';if(rho>m)return'cmj';return'medulla'}
function scatter(n,minD,test){const out=[];let tries=0;while(out.length<n&&tries++<n*600){const x=grand()*W,y=grand()*H;polar(x,y);if(!test(P_rho,P_th))continue;let ok=true;for(const o of out)if((o.x-x)**2+(o.y-y)**2<minD*minD){ok=false;break}if(ok)out.push({x,y,rho:P_rho,th:P_th})}return out}

// ---------- paths ----------
function mkPath(pts,type){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,L,len:L[L.length-1],type}}
function pathAt(p,s){const d=s*p.len;let i=1;while(i<p.L.length-1&&p.L[i]<d)i++;const f=(d-p.L[i-1])/((p.L[i]-p.L[i-1])||1);return[p.pts[i-1][0]+f*(p.pts[i][0]-p.pts[i-1][0]),p.pts[i-1][1]+f*(p.pts[i][1]-p.pts[i-1][1])]}
const VSPEED={artery:70,arteriole:40,capillary:16,medcap:18,venule:26,vein:48,lymph:7};
function mkParticles(paths){const out=[];for(const p of paths){const n=Math.max(2,Math.round(p.len/(p.type==='capillary'||p.type==='medcap'?16:11)));for(let i=0;i<n;i++)out.push({p,s:(i+grand())/n})}return out}
function moveParticles(parts,dt){for(const b of parts){b.s+=VSPEED[b.p.type]*dt/b.p.len;if(b.s>=1)b.s-=1}}

// ---------- vessels of the lobule ----------
const VESSELS=[],PORTALS=[];
(function(){
  const a=[],v=[];
  for(let i=0;i<=160;i++){const th=-Math.PI+TAU*i/160;a.push(xy(mf(th)+0.05,th));v.push(xy(mf(th)-0.025,th))}
  VESSELS.push(mkPath(a,'arteriole'),mkPath(v,'venule'));
  for(const s of SEPTA){
    const pa=[],pv=[],pl=[];
    for(let k=0;k<=24;k++){const f=k/24;
      pa.push(xy(1.16-f*(1.16-mf(s)-0.05),s-0.012-0.01*(1-f)));
      pv.push(xy(mf(s)-0.025+f*(1.16-mf(s)+0.025),s+0.012+0.01*f));
      pl.push(xy(0.62+f*0.54,s+0.004*Math.sin(f*12)))}
    VESSELS.push(mkPath(pa,'artery'),mkPath(pv,'vein'),mkPath(pl,'lymph'));
  }
  for(let i=0;i<32;i++){
    const th0=-Math.PI+TAU*(i+0.5)/32+(grand()-.5)*0.04,th1=th0+0.11;
    if(SEPTA.some(s=>Math.abs(angd(th0,s))<0.09||Math.abs(angd(th1,s))<0.09))continue;
    const top=0.80+grand()*0.14,ph=grand()*6,pts=[];
    for(let k=0;k<=14;k++){const f=k/14;pts.push(xy(mf(th0)+0.05+f*(top-mf(th0)-0.05),th0+0.012*Math.sin(f*9+ph)*Math.sin(f*Math.PI)))}
    for(let k=1;k<5;k++)pts.push(xy(top+0.014*Math.sin(k/5*Math.PI),th0+0.11*k/5));
    for(let k=0;k<=14;k++){const f=1-k/14;pts.push(xy(mf(th1)-0.025+f*(top-mf(th1)+0.025),th1+0.012*Math.sin(f*9+ph+2)*Math.sin(f*Math.PI)))}
    VESSELS.push(mkPath(pts,'capillary'));
  }
  for(let i=0;i<7;i++){
    const t0=-Math.PI+TAU*i/7+grand()*0.3,t1=t0+1.6+grand()*1.4;
    const A=xy(mf(t0)+0.05,t0),B=xy(mf(t1)-0.025,t1),C=xy(0.12*grand(),grand()*TAU),pts=[];
    for(let k=0;k<=18;k++){const f=k/18,g=1-f;pts.push([g*g*A[0]+2*g*f*C[0]+f*f*B[0],g*g*A[1]+2*g*f*C[1]+f*f*B[1]])}
    VESSELS.push(mkPath(pts,'medcap'));
  }
  for(let i=0;i<16;i++){const th=-Math.PI+TAU*(i+0.5)/16+(grand()-.5)*0.1;const p=xy(mf(th)-0.025,th);PORTALS.push({x:p[0],y:p[1],th})}
})();
const BLOOD=mkParticles(VESSELS);

// ---------- stroma ----------
const CTEC=scatter(175,25,(r,t)=>r>mf(t)+0.07&&r<0.975&&!inSeptum(r,t));
for(const c of CTEC){c.nb=CTEC.filter(o=>o!==c).map(o=>[(o.x-c.x)**2+(o.y-c.y)**2,o]).sort((a,b)=>a[0]-b[0]).slice(0,3).filter(a=>a[0]<55*55).map(a=>a[1])}
const NURSE=scatter(7,70,(r,t)=>r>0.72&&r<0.86&&!inSeptum(r,t)&&!inSeptum(r,t+0.07)&&!inSeptum(r,t-0.07));
const HASSALL=scatter(4,75,(r,t)=>r<mf(t)*0.62).map(h=>(h.r=13+grand()*9,h));
const MTEC=scatter(95,19,(r,t)=>r<mf(t)-0.03).filter(m=>!HASSALL.some(h=>Math.hypot(h.x-m.x,h.y-m.y)<h.r+8));
const DC=scatter(34,24,(r,t)=>r<mf(t)+0.05&&(r>mf(t)-0.12||grand()<0.25));
const BCELL=scatter(9,30,(r,t)=>r<mf(t)-0.05);
const FIBRO=[];for(let i=0;i<70;i++){const th=grand()*TAU;const p=xy(1.025,th);FIBRO.push({x:p[0],y:p[1],th})}
const ADIPO=[];for(let i=0;i<150;i++){const th=grand()*TAU,inS=i%3===0;const s=SEPTA[i%3];const rho=inS?0.7+grand()*0.4:1.06+grand()*0.07;const p=xy(rho,inS?s+(grand()-.5)*0.05:th);ADIPO.push({x:p[0],y:p[1],r:5+grand()*5,rank:grand()})}
const MACS=scatter(46,34,(r,t)=>r>mf(t)-0.05&&r<0.95&&!inSeptum(r,t)).map(m=>(m.hx=m.x,m.hy=m.y,m.full=0,m.tg=null,m));
