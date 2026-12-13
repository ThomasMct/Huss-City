// Huss City V3 — mini moteur de boîtes 3D (rotation, échelle, transparence)
// Utilise proj(), poly(), shade() et ctx définis dans index.html.
const SHIFT=150, EYE=[0,9,-13];
const rotX=a=>{let c=Math.cos(a),s=Math.sin(a);return [[1,0,0],[0,c,-s],[0,s,c]]};
const rotY=a=>{let c=Math.cos(a),s=Math.sin(a);return [[c,0,s],[0,1,0],[-s,0,c]]};
const rotZ=a=>{let c=Math.cos(a),s=Math.sin(a);return [[c,-s,0],[s,c,0],[0,0,1]]};
const mmul=(A,B)=>A.map((r,i)=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const mvec=(M,v)=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const ROT=(yaw=0,pit=0,rol=0)=>mmul(rotY(yaw),mmul(rotX(pit),rotZ(rol)));
const FACES=[
 {n:[0,0,-1],v:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]]},
 {n:[0,0,1],v:[[1,-1,1],[-1,-1,1],[-1,1,1],[1,1,1]]},
 {n:[-1,0,0],v:[[-1,-1,1],[-1,-1,-1],[-1,1,-1],[-1,1,1]]},
 {n:[1,0,0],v:[[1,-1,-1],[1,-1,1],[1,1,1],[1,1,-1]]},
 {n:[0,1,0],v:[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]}
];
// xf = {p:[x,y,z], R:3x3, S:[sx,sy,sz], a:alpha}
// part = {c:[x,y,z], s:[w,h,d], col, host?:[nx,ny,nz], rp?:[pitch,roll], hide?}
function toWorld(xf,part,u){
  let S=xf.S||[1,1,1],sz=part.s,v=[u[0]*sz[0]/2,u[1]*sz[1]/2,u[2]*sz[2]/2];
  if(part.rp)v=mvec(mmul(rotX(part.rp[0]||0),rotZ(part.rp[1]||0)),v);
  v=[(v[0]+part.c[0])*S[0],(v[1]+part.c[1])*S[1],(v[2]+part.c[2])*S[2]];
  v=mvec(xf.R,v);return [v[0]+xf.p[0],v[1]+xf.p[1],v[2]+xf.p[2]];
}
function partCenter(xf,part){return toWorld(xf,{c:part.c,s:[0,0,0]},[0,0,0])}
function drawParts(parts,xf){
  let host=(xf.p&&xf.R)?null:null;
  let list=parts.filter(p=>!p.hide).map(p=>{let c=partCenter(xf,p);return {p,c,d:Math.hypot(c[0]-EYE[0],c[1]-EYE[1],c[2]-EYE[2])+(p.detail?-.4:0)}}).sort((a,b)=>b.d-a.d);
  let prev=ctx.globalAlpha;ctx.globalAlpha=prev*(xf.a==null?1:xf.a);
  for(let it of list){
    let p=it.p;
    if(p.host){let hn=mvec(xf.R,p.host),w=[EYE[0]-xf.p[0],EYE[1]-xf.p[1],EYE[2]-xf.p[2]];if(hn[0]*w[0]+hn[1]*w[1]+hn[2]*w[2]<=0)continue}
    for(let f of FACES){
      let pts=f.v.map(u=>toWorld(xf,p,u));
      if(pts.some(q=>q[2]+13<.4))continue;
      let n=mvec(xf.R,f.n);if(p.rp)n=mvec(mmul(rotX(p.rp[0]||0),rotZ(p.rp[1]||0)),f.n),n=mvec(xf.R,n);
      let o=pts[0];if(n[0]*(EYE[0]-o[0])+n[1]*(EYE[1]-o[1])+n[2]*(EYE[2]-o[2])<=0)continue;
      let br=Math.max(.55,Math.min(1.25,.7+.3*(-n[2])+.52*Math.max(0,n[1])-.25*Math.max(0,-n[1])));
      poly(pts.map(q=>proj(q[0],q[1],q[2])),shade(p.col,br),p.edge||null);
    }
  }
  ctx.globalAlpha=prev;
}
// Modèle de voiture (centre au sol, avant = -z, côté caméra)
function carParts(col){
  let W='#2c2833',L='#fff3ad',T='#e5323c';
  return [
    {c:[0,.58,0],s:[1.65,.62,3],col,n:'body'},
    {c:[0,1.28,-.06],s:[1.26,.78,1.48],col:'#a4d8ea',n:'cab'},
    {c:[0,1.735,-.06],s:[1.38,.13,1.58],col:shade(col,1.16),n:'roof'},
    {c:[-.68,.23,-1.05],s:[.31,.4,.45],col:W,n:'w1'},{c:[.68,.23,-1.05],s:[.31,.4,.45],col:W,n:'w2'},
    {c:[-.68,.23,1.0],s:[.31,.4,.45],col:W,n:'w3'},{c:[.68,.23,1.0],s:[.31,.4,.45],col:W,n:'w4'},
    {c:[-.52,.55,-1.51],s:[.38,.2,.04],col:L,detail:1,host:[0,0,-1]},{c:[.52,.55,-1.51],s:[.38,.2,.04],col:L,detail:1,host:[0,0,-1]},
    {c:[0,.46,-1.51],s:[.42,.18,.04],col:'#d7dce4',detail:1,host:[0,0,-1]},
    {c:[-.52,.55,1.51],s:[.38,.2,.04],col:T,detail:1,host:[0,0,1]},{c:[.52,.55,1.51],s:[.38,.2,.04],col:T,detail:1,host:[0,0,1]},
    {c:[0,.46,1.51],s:[.42,.18,.04],col:'#d7dce4',detail:1,host:[0,0,1]}
  ];
}
const CAR_COLORS=['#a741cb','#36a7cc','#e2b445','#5e9fdb','#e8604c','#58b866','#ef8fb7','#8b8f99'];
// Dessine un cube « simple » (particule) avec transformation
function cubeAt(p,size,col,rot,a){drawParts([{c:[0,0,0],s:[size,size,size],col}],{p,R:rot||ROT(),a:a==null?1:a})}
// Bulle de BD en coordonnées écran (tient compte du décalage de scène)
function bubble(x,y,text,col,size){
  ctx.save();ctx.font=`900 ${size||30}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';
  let w=ctx.measureText(text).width+34,h=(size||30)+22;x=Math.max(w/2+8,Math.min(720-w/2-8,x));
  ctx.lineWidth=6;ctx.strokeStyle='#19151b';ctx.fillStyle='#fff';
  ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,h/2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x-12,y+h/2-2);ctx.lineTo(x,y+h/2+16);ctx.lineTo(x+12,y+h/2-2);ctx.fillStyle='#fff';ctx.fill();
  ctx.fillStyle=col||'#19151b';ctx.fillText(text,x,y+2);ctx.restore();
}
