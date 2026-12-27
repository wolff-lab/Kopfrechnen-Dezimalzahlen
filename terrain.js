// Coordinates are in metres. The same layout drives rendering, routing and walking.
export const solids=[], flora=[], crystals=[], posts=[];
const terrainCells=new Map(), bodyRadius=.47;
function register(x,z,r,w,d,h,gate=''){
 const shape={x,z,r,w,d,h,gate};solids.push(shape);
 for(let i=Math.floor((x-w-1)/4);i<=Math.floor((x+w+1)/4);i++)
  for(let j=Math.floor((z-d-1)/4);j<=Math.floor((z+d+1)/4);j++){
   const k=i*128+j;if(!terrainCells.has(k))terrainCells.set(k,[]);
   terrainCells.get(k).push(shape)
  }
}
function disk(x,z,r,h){register(x,z,r,r,r,h)}
function rect(x,z,w,d,h,gate){register(x,z,0,w/2,d/2,h,gate)}
for(const [x,z] of [[-25,8],[17,4]]){
 disk(x,z,2.2,3.2);rect(x,z+1.79,1.26,.55,1.6)
}
disk(-25,33,1.72,4.2);
for(let i=0;i<3;i++)disk(-25+Math.sin(i*2.094)*1.99,33+Math.cos(i*2.094)*1.99,.38,1.2);
disk(28,-16,4.16,7);disk(16,-5,2.98,7);
rect(31,19,2,1.6,1.3);
rect(21,34,3.64,2.55,4);
for(const side of [-1,1]){
 rect(21+side*5,36,1.1,6.35,6);
 rect(-25+side*5.7,-21,.6,10,5);
 rect(-25+side*3.75,-16.25,4.5,.6,5);
 rect(-27+side*5.9,-41,4.3,6.9,5);
 for(const z of [18,1,-11]){
  const x=-25+side*3.1;posts.push([x,z]);disk(x,z,.155,1)
 }
}
rect(-25,-25.75,12,.6,5);rect(-25,-16.28,3,.44,4,'lab');
rect(-25,-23.8,3,1.2,1.4);
for(let i=0;i<3;i++)rect(-20.7,-23+2*i,1.1,1.4,2);
rect(-27,-39,7.8,.12,4,'cave');
rect(-27,-45.1,10.6,2.4,6);
rect(-49,-40,8,5,12);
// The first floating island hangs down to the valley floor.
disk(26,-40,2.65,4);
function gem(x,z,r,h){crystals.push({x,z,r,h});disk(x,z,r+.06,h)}
for(const sign of [-1,1])for(let i=0;i<6;i++)gem(-27+sign*(3.25+.75*(i%3)),-40+Math.floor(i/3)*3.2+.33*(i%3),.52,2.8+1.25*Math.sin(i*2+1));
for(const x of [18.4,19.5,20.45,21.6])gem(x,-37,.42,2+Math.cos(x*3)*.65);
let seed=1009;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function plant(type,x,z,s){
 const r=type==='tree'?.12+s*.026:s;
 const h=type==='tree'?s:s*(1.15+.62*rnd());
 if(solids.some(a=>Math.hypot(Math.max(0,Math.abs(a.x-x)-a.w),Math.max(0,Math.abs(a.z-z)-a.d))<r+.25))return;
 flora.push({type,x,z,r,h});disk(x,z,r,h)
}
for(const side of [-1,1]){
 for(let i=0;i<115;i++){
  const x=side*(36+rnd()*14),z=rnd()*105-52.5;
  if(i%8===0)gem(x,z,.31,1+rnd()*1.75);
  else if(i%3)plant('tree',x,z,3+rnd()*7);
  else plant('rock',x,z,.48+rnd()*2.2)
 }
 for(let i=0;i<35;i++){
  const x=side*(9.4+rnd()*2.1),z=rnd()*103-51;
  if(Math.abs(z+16)>6)plant('rock',x,z,.38+rnd()*.95)
 }
}
// Small stands of trees frame the route without concealing the terminals.
for(const [x,z] of [[-32.5,17],[-16,22],[-33,3],[-15,-4],[-34,-30],[-16,-37],[-20,43],[31,2],[24,12],[13,22],[33,31],[15,46],[33,-30],[14,-46]]){
 plant('tree',x,z,5+rnd()*3);
 plant('tree',x-1.6,z+1.7,3.5+rnd()*2);
 plant('rock',x+1.2,z+1.1,.84+rnd()*.5);
 plant('rock',x-.9,z-.85,.6);
}
const empty=[];
function obstacle(x,z,pad,state,y=0){
 const list=terrainCells.get(Math.floor(x/4)*128+Math.floor(z/4))||empty;
 for(const o of list){
  if(o.h+relief(o.x,o.z)<y||o.gate&&state?.[o.gate])continue;
  const dx=Math.abs(x-o.x),dz=Math.abs(z-o.z);
  if(dx>=o.w+pad||dz>=o.d+pad)continue;
  if(o.r?dx*dx+dz*dz<(o.r+pad)**2:Math.max(0,dx-o.w)**2+Math.max(0,dz-o.d)**2<pad*pad)return o
 }
}
export function cameraHit(x,z,y,state){return !!obstacle(x,z,.19,state,y)}
export function blocked(x,z,pad=0,state){
 return z< -53||z>53||x< -48.5||x>49||x> -8.8&&x<9.8||!!obstacle(x,z,bodyRadius+pad,state)
}
export function moveBody(p,dx,dz,state){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.095)),x=p.x,z=p.z;
 dx/=steps;dz/=steps;
 for(let k=0;k<steps;k++){
  let a=dx,b=dz;
  const o=obstacle(p.x+a,p.z+b,bodyRadius,state);
  if(o){
   let u=p.x-o.x,v=p.z-o.z;
   if(!o.r){u-=Math.max(-o.w,Math.min(o.w,u));v-=Math.max(-o.d,Math.min(o.d,v))}
   const q=Math.min(0,(a*u+b*v)/(u*u+v*v||1));
   a-=q*u;b-=q*v
  }
  if(!blocked(p.x+a,p.z+b,0,state)){p.x+=a;p.z+=b}
  else if(!blocked(p.x+dx,p.z,0,state))p.x+=dx;
  else if(!blocked(p.x,p.z+dz,0,state))p.z+=dz
 }
 return Math.hypot(p.x-x,p.z-z)>.0001
}
// Repair older checkpoints that were saved inside newly solid objects.
export function safePlace(p,state){
 if(!state.lab&&Math.abs(p.x+25)<5.45&&Math.abs(p.z+21)<4.8){
  p.x=-25;p.z=-15
 }
 if(!blocked(p.x,p.z,0,state))return;
 for(let i=1;i<110;i++)for(let j=0;j<8*i;j++){
  const a=j*Math.PI/(4*i),x=p.x+.18*i*Math.cos(a),z=p.z+.18*i*Math.sin(a);
  if(!blocked(x,z,.08,state)&&(state.lab||Math.abs(x+25)>5.45||Math.abs(z+21)>4.8)){p.x=x;p.z=z;return}
 }
 p.x=p.x<0?-25:13;p.z=p.x<0?24:-16
}
export function relief(x,z){
 const t=Math.max(0,Math.min(1,(Math.abs(x)-34)*.075));
 return t*t*(3-2*t)*(1.26+.54*Math.sin(z*.39)+.46*Math.cos(z*.29+x*.65)+.31*Math.sin(z*.91-x*.38))
}
export function floorAt(x,z,fallback=false){
 if(Math.abs(x+25)<6&&Math.abs(z+21)<5)return .24;
 if(Math.abs(x-21)<6.5&&Math.abs(z-36)<4.5)return .2;
 if(Math.hypot(x+25,z-33)<4.3)return Math.abs(x+25)<.78&&z<31.75?.28:.16;
 if(Math.hypot(x-20,z+35)<1.66)return .135;
 for(const a of [-11,12]){const r=Math.hypot(x-a,z+16);if(r<2.4)return r<1.9?.26:.2}
 return fallback?0:relief(x,z)
}
