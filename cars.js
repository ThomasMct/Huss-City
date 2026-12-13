// Huss City V3 — voitures liées aux commentateurs, file, passage accepté
const cars=new Map(), SLOT0=6.0, SLOTGAP=5.0, LANE_X=-.9;
let lastVerdict=0, lastRefusal=0;
const slotZ=i=>SLOT0+i*SLOTGAP;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const easeIn=t=>t*t, easeOut=t=>1-(1-t)*(1-t), easeIO=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function pickRefusal(){
  let sel=Number((document.getElementById('refuse')||{}).value)||0;
  if(sel)return sel;
  let n;do{n=1+Math.floor(Math.random()*5)}while(n===lastRefusal);
  return lastRefusal=n;
}
function gateTarget(){
  if(state.mode==='yes'&&state.verdictAt&&Date.now()-state.verdictAt<3300)return 1;
  return 0;
}
function newCar(id,name,z){
  let h=(id*2654435761)>>>0;
  return {id,name,col:CAR_COLORS[h%CAR_COLORS.length],jit:((h>>>8)%100)/100*.3-.15,z,tz:z,fate:null,moving:0,seen:true};
}
function updateCars(dt){
  let want=[];
  if(state.curId&&state.mode!=='idle'&&(!state.verdictAt||Date.now()-state.verdictAt<(state.mode==='yes'?ACCEPT_MS:(REFUSALS[state.variant]||REFUSALS[1]).dur)))want.push({id:state.curId,name:state.who,slot:0});
  (state.waiting||[]).slice(0,3).forEach((p,i)=>{if(p.id)want.push({id:p.id,name:p.name,slot:i+1})});
  for(let c of cars.values())c.seen=false;
  for(let w of want){
    let c=cars.get(w.id);
    if(!c){c=newCar(w.id,w.name,w.slot===0?24:44);cars.set(w.id,c)}
    c.seen=true;c.name=w.name;c.tz=slotZ(w.slot);c.slot=w.slot;
  }
  // nouveau verdict -> destin de la voiture courante
  if(state.verdictAt&&state.verdictAt!==lastVerdict){
    lastVerdict=state.verdictAt;
    let c=cars.get(state.curId);
    if(c&&Date.now()-state.verdictAt<REFUSAL_MAX_MS+500)c.fate={type:state.mode==='yes'?'yes':'no',variant:state.variant||1,t0:state.verdictAt,z0:c.z,x0:LANE_X+c.jit};
  }
  for(let [id,c] of cars){
    if(c.fate){
      let dur=c.fate.type==='yes'?ACCEPT_MS:(REFUSALS[c.fate.variant]||REFUSALS[1]).dur;
      if(Date.now()-c.fate.t0>dur)cars.delete(id);
      continue;
    }
    if(!c.seen){cars.delete(id);continue}
    let d=c.tz-c.z,step=clamp(d*2.8*dt/1000,-16*dt/1000,16*dt/1000);
    c.moving=Math.abs(step)>.002?1:0;c.z+=step;
  }
}
const ACCEPT_MS=3600;
// pose = {x,y,z,yaw,pit,rol,S,a,bubble,fx,parts,noCar,anchor}
function basePose(c){return {x:LANE_X+c.jit,y:c.moving?Math.abs(Math.sin(c.z*5))*.035:0,z:c.z+1.5,yaw:0,pit:0,rol:0,S:[1,1,1],a:1}}
function acceptPose(c,age){
  let p=basePose(c),z0=c.fate.z0+1.5,t=age/1000;
  p.x=c.fate.x0;
  if(t<.45){p.y=Math.abs(Math.sin(t*14))*.12;p.bubble='POUET !'}
  else{
    let k=clamp((t-.45)/2.1,0,1);p.z=z0-easeIn(k)*(z0+13);
    p.y=Math.abs(Math.sin(t*11))*.05*(1-k);p.pit=-.04*Math.sin(Math.min(1,k*3)*Math.PI);
    if(t<1.2)p.bubble='MERCI !';
    p.fx=(pass)=>{ // petits nuages de gaz derrière
      for(let i=0;i<6;i++){let lag=i*.07,kk=clamp((t-.45-lag)/2.1,0,1);if(kk<=0||kk>=.85)continue;
        let zz=z0-easeIn(kk)*(z0+13)+1.7+i*.05,a=.55*(1-i/6)*(1-kk);
        cubeAt([p.x-.35+((i*37)%7)/10,.35+i*.06,zz],.35+i*.08,'#eceff1',ROT(i,0,i),a)}
    };
  }
  return p;
}
function carPose(c){
  if(!c.fate)return basePose(c);
  let age=Date.now()-c.fate.t0;
  return c.fate.type==='yes'?acceptPose(c,age):REFUSALS[c.fate.variant](c,age);
}
function drawOneCar(c,pose,t){
  if(pose.noCar)return;
  let R=ROT(pose.yaw,pose.pit,pose.rol);
  drawParts(pose.parts||carParts(c.col),{p:[pose.x,pose.y,pose.z],R,S:pose.S,a:pose.a});
}
function drawCars(t,near){
  let list=[];
  for(let c of cars.values()){let pose=carPose(c);c.pose=pose;let zf=pose.z-1.5;if((zf<5.4)===near||pose.forceFar&&!near)list.push([c,pose])}
  list.sort((a,b)=>b[1].z-a[1].z);
  for(let [c,pose] of list){
    if(pose.fx)pose.fx(near,t);
    drawOneCar(c,pose,t);
    if(pose.fx2)pose.fx2(near,t);
  }
}
// Pseudos (et bulles) dessinés en écran par-dessus la scène
function drawLabels(t){
  if(state.showLabels===false)return;let used=[];
  let list=[...cars.values()].filter(c=>c.pose&&c.pose.a>.05&&!c.pose.noLabel);
  list.sort((a,b)=>b.pose.z-a.pose.z);
  for(let c of list){
    let p=c.pose,top=p.anchorY!=null?p.anchorY:2.45*(p.S?p.S[1]:1)+p.y+.45,az=p.anchorZ!=null?p.anchorZ:p.z;
    let ax=p.anchorX!=null?p.anchorX:p.x;
    if(az+13<1)continue;
    let [sx,sy]=proj(ax,top,az);sy-=SHIFT;
    let scale=1200/(az+13),fs=Math.round(clamp(.42*scale,19,28)),name='@'+String(c.name).replace(/^@/,'');
    if(name.length>15)name=name.slice(0,14)+'…';
    ctx.save();ctx.globalAlpha=p.labelA==null?1:p.labelA;ctx.font=`900 ${fs}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';
    let w=ctx.measureText(name).width+fs*.9,h=fs*1.45;let pos=labelPosition(sx,sy,w,h,used);if(!pos){ctx.restore();continue} [sx,sy]=pos;
    ctx.fillStyle='#fffdf4';ctx.strokeStyle=c.col;ctx.lineWidth=Math.max(4,fs*.2);
    ctx.beginPath();ctx.roundRect(sx-w/2,sy-h/2,w,h,h/2);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#19151b';ctx.lineWidth=2.5;ctx.stroke();
    ctx.fillStyle='#19151b';ctx.fillText(name,sx,sy+1);ctx.restore();
    if(p.bubble){let by=sy-h/2-34+(p.bubbleDy||0),bx=sx+(p.bubbleDx||0);let q=labelPosition(bx,by,Math.min(360,p.bubble.length*(fs+4)*.65+34),fs+45,used);if(q)bubble(q[0],q[1],p.bubble,p.bubbleCol,fs+4);}
  }
}
