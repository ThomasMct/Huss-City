// Huss City V3 — 5 animations de refus (fonctions du temps écoulé depuis le verdict)
const REFUSAL_MAX_MS=4400;
const REFUSAL_NAMES=['','Tampon géant','OVNI','Demi-tour dérapage','Voiture en kit','Grue'];
const REFUSALS=[null];
const lerp=(a,b,k)=>a+(b-a)*k;
function puff(x,y,z,size,a,col){if(a>.02)cubeAt([x,y,z],size,col||'#eef0f2',ROT(x*3,y,z),a)}
function stars(cx,cy,cz,t,n,r){for(let i=0;i<n;i++){let a=t*6+i*Math.PI*2/n;cubeAt([cx+Math.cos(a)*r,cy+Math.sin(a*2)*.1,cz+Math.sin(a)*r*.6],.28,'#ffe36a',ROT(a,a,0))}}
function ball(y0,vy,floor,t){let y=y0,v=vy,tt=t;for(let k=0;k<4;k++){let disc=v*v+19.6*(y-floor),s=(v+Math.sqrt(Math.max(0,disc)))/9.8;if(tt<=s)return y+v*tt-4.9*tt*tt;tt-=s;v=(v-9.8*s)*-.38;y=floor;if(Math.abs(v)<.6)return floor}return floor}

// 1 — Tampon géant : le tampon écrase la voiture, qui s'envole comme une feuille de papier
REFUSALS[1]=Object.assign((c,age)=>{
  let t=age/1000,p=basePose(c),zc=c.fate.z0+1.5,x=c.fate.x0;p.x=x;p.z=zc;
  let yb,sq=1;
  if(t<.6){yb=lerp(15,1.85,easeIn(t/.6));p.bubble=t>.2?'EH ?!':null}
  else if(t<2.0){yb=lerp(1.85,.2,easeOut(clamp((t-.6)/.08,0,1)));sq=1-.88*easeOut(clamp((t-.6)/.08,0,1));p.bubble='TAMPONNÉ !';p.bubbleCol='#d4202c'}
  else if(t<2.5){let k=easeOut((t-2)/.5);yb=lerp(.2,15,k);sq=.12}
  else{yb=99;sq=.12}
  p.S=[1+(1-sq)*.28,sq,1+(1-sq)*.22];
  if(t>=2.5){ // la voiture-papier s'envole en tourbillonnant
    let k=clamp((t-2.5)/1.9,0,1);p.x=x-easeIn(k)*5.5;p.z=zc+easeIn(k)*16;p.y=.15+Math.sin(k*Math.PI*3)*.9*k+k*1.2;p.yaw=k*14;p.rol=Math.sin(k*18)*.6;p.a=1-clamp((k-.7)/.3,0,1);p.labelA=p.a;
    p.bubble=k<.45?'JE SUIS PLATE…':null;
  }
  p.anchorY=(t<2.0?Math.min(yb+2.6,4.6):p.y+1.6);p.anchorX=p.x;
  p.fx2=()=>{
    if(yb>=60)return;
    let bz=zc,w=3.4,d=3.5;
    drawParts([{c:[0,.25,0],s:[w,.5,d],col:'#c1272d'},{c:[0,.62,0],s:[w-.5,.25,d-.5],col:'#a31d24'},{c:[0,1.5,0],s:[.7,1.5,.7],col:'#7a4a2a'},{c:[0,2.4,0],s:[1.3,.35,.55],col:'#8d5a36'}],{p:[x,yb,bz],R:ROT(),a:1});
    let fp=proj(x,yb+.28,bz-d/2-.02),sc=1200/(bz-d/2+13);ctx.save();ctx.font=`900 ${.62*sc}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.lineWidth=1.5;ctx.fillText('REFUSÉ',fp[0],fp[1]);ctx.restore();
    if(t>=2.0&&t<3.6)stars(x,.9,zc,t,5,1.1);
    if(t>=.6&&t<1.1){let k=(t-.6)/.5;for(let i=0;i<8;i++){let a=i*.8;puff(x+Math.cos(a)*(1.5+k*2.2),.3+k*.5,zc+Math.sin(a)*(1.8+k*2),.45,1-k)}}
  };
  return p;
},{dur:4400});

// 2 — OVNI : un rayon enlève la voiture
REFUSALS[2]=Object.assign((c,age)=>{
  let t=age/1000,p=basePose(c),zc=c.fate.z0+1.5,x=c.fate.x0;p.x=x;p.z=zc;
  let ux,uy,uz;
  if(t<.9){let k=easeOut(t/.9);ux=lerp(x+9,x,k);uy=lerp(11,4.9,k);uz=zc+lerp(6,0,k)}
  else if(t<3.4){ux=x+Math.sin(t*3)*.15;uy=4.9+Math.sin(t*5)*.1;uz=zc}
  else{let k=easeIn((t-3.4)/1);ux=x-k*3;uy=4.9+k*10;uz=zc+k*55}
  let beam=t>.9&&t<3.2,lift=clamp((t-1.1)/1.7,0,1);
  if(beam){p.y=easeIn(lift)*2.5;p.yaw=lift*lift*9;p.pit=Math.sin(t*9)*.08*lift;p.rol=Math.sin(t*7)*.1*lift;p.bubble=t<2.6?'ENLEVÉ !':null;p.bubbleCol='#2a8f4a'}
  if(t>=3.2){p.y=2.5;p.noCar=true}
  if(t>=2.6&&t<3.2){let s=Math.max(.001,1-(t-2.6)/.6);p.S=[s,s,s]}
  p.anchorY=p.y+2.3;p.noLabel=t>3.2;p.bubbleDx=-105;p.bubbleDy=18;
  if(t>=3.2)p.a=0;
  p.fx=()=>{
    if(!beam)return;
    let g=ctx.createLinearGradient(0,proj(0,uy,uz)[1],0,proj(0,0,uz)[1]);g.addColorStop(0,'rgba(255,245,150,.75)');g.addColorStop(1,'rgba(255,245,150,.25)');
    let a=proj(ux-.8,uy-.3,uz),b=proj(ux+.8,uy-.3,uz),cc=proj(x+1.9,0,uz),d=proj(x-1.9,0,uz);
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...cc);ctx.lineTo(...d);ctx.closePath();ctx.fillStyle=g;ctx.fill();
    for(let i=0;i<7;i++){let k=((t*1.4+i/7)%1);puff(x+Math.sin(i*5)*.9,k*5.5,zc,.18,.8*(1-k),'#fff7b0')}
  };
  p.fx2=()=>{
    let col=['#ff6b6b','#ffe66b','#6bff9c','#6bc1ff'];
    drawParts([{c:[0,0,0],s:[3.8,.34,3.8],col:'#9aa3b5'},{c:[0,.3,0],s:[2.6,.3,2.6],col:'#b9c2d3'},{c:[0,.68,0],s:[1.5,.5,1.5],col:'#7fdcff'},{c:[0,-.25,0],s:[1.2,.22,1.2],col:'#6c748a'}].concat([0,1,2,3,4,5,6,7].map(i=>({c:[Math.cos(i*.785)*1.75,0,Math.sin(i*.785)*1.75],s:[.3,.2,.3],col:col[(i+Math.floor(t*5))%4]}))),{p:[ux,uy,uz],R:ROT(t*2),a:1});
    if(t>3.4&&t<3.9)stars(ux,uy,uz,t,4,2);
  };
  return p;
},{dur:4400});

// 3 — Demi-tour en dérapage
function driftXYZ(c,t){let zc=c.fate.z0+1.5,x=c.fate.x0,k=clamp((t-.5)/1.0,0,1);let X=lerp(x,x-2.3,easeOut(k)),Z=zc-1.1*Math.sin(k*Math.PI)+(t>1.9?easeIn(clamp((t-1.9)/2.3,0,1))*40:0);return [X,Z,k]}
REFUSALS[3]=Object.assign((c,age)=>{
  let t=age/1000,p=basePose(c),[X,Z,k]=driftXYZ(c,t);p.x=X;p.z=Z;
  p.yaw=Math.PI*easeOut(k);p.rol=.18*Math.sin(k*Math.PI)*-1;
  if(t<.5)p.x+=Math.sin(t*90)*.03;
  if(t>1.9){p.pit=-.05;p.a=1-clamp((t-3.9)/.5,0,1);p.labelA=1-clamp((t-3.2)/.9,0,1)}
  p.bubble=t>.15&&t<2.6?(t<.6?'NON ?!':'DEMI-TOUR !'):null;
  p.fx=()=>{
    for(let i=0;i<14;i++){let te=.5+i*.09;if(t<te||te>2.3)continue;let [X2,Z2]=driftXYZ(c,te),a=clamp(1-(t-te)/1.2,0,1)*.9,s=.45+(t-te)*1.1;
      puff(X2+(i%2?-.7:.7),.3+(t-te)*.5,Z2+(i%3-1)*.6,s,a,'#d5d7db')}
  };
  return p;
},{dur:4400});

// 4 — Voiture en kit : les pièces se détachent, puis POUF
const KIT_V={body:[0,2.2,.4],cab:[0,5.5,-1.2],roof:[1.2,8,1.6],w1:[-4,3.6,-2.2],w2:[4,3.2,-1.8],w3:[-3.2,3,2.6],w4:[3.4,3.8,3]};
REFUSALS[4]=Object.assign((c,age)=>{
  let t=age/1000,p=basePose(c),zc=c.fate.z0+1.5,x=c.fate.x0;p.x=x;p.z=zc;p.anchorY=2.7;p.anchorZ=zc;p.anchorX=x;
  if(t<.55){p.x+=Math.sin(t*80)*.04;p.y+=Math.abs(Math.sin(t*30))*.05;p.bubble=t>.1?'HMM…':null}
  else{
    let tt=t-.55,parts=carParts(c.col).map((q,i)=>{
      let id=q.n||'det'+i,v=KIT_V[id]||[(i%3-1)*3,2.5+(i%4),(i%5-2)];
      let s=q.s.slice(),k=clamp((t-3.1-i*.03)/.55,0,1);
      let fl=Math.max(.001,1-easeIn(k));
      let cc=[q.c[0]+v[0]*tt*(id==='body'?.15:1),ball(q.c[1],v[1],q.s[1]/2,tt),q.c[2]+v[2]*tt*(id==='body'?.15:1)];
      let nq=Object.assign({},q,{c:cc,s:s.map(z=>z*fl),host:null,rp:id==='body'?[0,0]:id==='cab'?[tt*.9,tt*.6]:id==='roof'?[tt*1.8,tt*1.2]:/^w/.test(id)?[tt*v[0]*1.4,0]:[tt*(i%3+1)*1.5,tt*1.1]});
      return nq;
    });
    p.parts=parts;p.bubble=t<3.0?'LIVRÉE EN KIT !':null;p.bubbleCol='#e07a10';
    if(t>3.2){p.fx2=()=>{let k=clamp((t-3.2)/.8,0,1);for(let i=0;i<10;i++){let a=i*.63;puff(x+Math.cos(a)*(.5+k*2.5),.4+k*1.4*(1+(i%3)*.3),zc+Math.sin(a)*(.5+k*2),.5+k*.4,1-k)}}}
    p.labelA=1-clamp((t-3.3)/.7,0,1);
  }
  return p;
},{dur:4300});

// 5 — Grue : soulève le véhicule et l'emporte hors cadre.
REFUSALS[5]=Object.assign((c,age)=>{
  let t=age/1000,p=basePose(c),z=c.fate.z0+1.5,x=c.fate.x0;
  let approach=easeIO(clamp(t/.8,0,1)),lift=easeIO(clamp((t-.8)/1.15,0,1)),exit=easeIn(clamp((t-2.0)/2.15,0,1));
  p.x=x-10*exit;p.z=z;p.y=5.1*lift;p.rol=.08*Math.sin(t*5)*lift;p.a=1-clamp((t-3.85)/.55,0,1);p.labelA=p.a;
  p.bubble=t>.85&&t<2.8?'EN FOURRIÈRE !':null;
  p.fx2=()=>{
    const base=x-5.8-10*exit, hookX=x-5.8*(1-approach)-10*exit, hookY=2.0+5.1*lift;
    if(p.a<=0)return;ctx.save();ctx.globalAlpha=p.a;
    cube(base-.4,0,z-.4,.8,8.5,.8,'#e1ad29');cube(base-.6,8.1,z-.55,6.6,.45,1.1,'#e9b935');cube(base-1.6,7.8,z-.7,1.6,.85,1.4,'#59616b');
    let a=proj(hookX,8.15,z),b=proj(hookX,hookY,z);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineWidth=5;ctx.strokeStyle='#4b4d55';ctx.stroke();
    let l=proj(p.x-.7,p.y+1.65,z),r=proj(p.x+.7,p.y+1.65,z);if(t>.8){ctx.beginPath();ctx.moveTo(...l);ctx.lineTo(...b);ctx.lineTo(...r);ctx.stroke()}
    cube(hookX-.18,hookY-.12,z-.16,.36,.25,.32,'#555b62');ctx.restore();
  };return p;
},{dur:4400});
