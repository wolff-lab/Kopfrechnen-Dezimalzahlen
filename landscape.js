import * as T from './vendor/three.module.js';
import {flora,crystals,solids,blocked,relief} from './terrain.js?v=ridge1';
// All surfaces are generated locally so the single-file edition works offline too.
let rng=5777;
const random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
const values=Float32Array.from({length:65536},random);
function noise(x,z){
 const u=Math.floor(x),v=Math.floor(z),k=(v&255)*256;
 let a=x-u,b=z-v;a=a*a*(3-2*a);b=b*b*(3-2*b);
 const i=k+(u&255),j=k+(u+1&255);
 return (values[i]*(1-a)+values[j]*a)*(1-b)+(values[i+256&65535]*(1-a)+values[j+256&65535]*a)*b
}
function fb(x,z){return .52*noise(x,z)+.27*noise(x*2.15,z*2.15)+.14*noise(x*4.3,z*4.3)+.07*noise(x*9,z*9)}
function sat(x){return Math.max(0,Math.min(1,x))}
function surface(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas.getContext('2d')
}
function textureOf(ctx){
 const tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const trails=[
 [[-25,33],[-25,-15],[-11,-16]],
 [[-18,-15],[-16,-24],[-20,-30],[-27,-36]],
 [[12,-16],[19,-22],[20,-35]],
 [[12,-16],[21,-12],[28,-11]],
 [[21,-12],[21,-4],[17,0],[20.7,5],[17,8],[18,17],[21,31]],
 [[19,17],[24,20],[31,21]]
];
const edges=trails.flatMap(a=>a.slice(1).map(([x,z],i)=>{
 const [u,v]=a[i],dx=x-u,dz=z-v;return {u,v,dx,dz,inv:1/(dx*dx+dz*dz)}
}));
function trackDist(x,z){
 let d=99;
 for(const e of edges){
  if(e.u*x<0)continue;
  const a=x-e.u,b=z-e.v,f=sat((a*e.dx+b*e.dz)*e.inv);
  d=Math.min(d,(a-f*e.dx)**2+(b-f*e.dz)**2)
 }
 return Math.sqrt(d)
}
function soil(center){
 const w=640,h=1600,ctx=surface(w,h),pixels=ctx.createImageData(w,h),p=pixels.data;
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
  const x=center-21+i*42/w,z=-56.5+j*113/h;
  const patch=fb(x*.25,z*.25),fine=noise(x*3.1,z*3.1),grain=(random()-.5)*29;
  const dirt=sat(2.4-trackDist(x,z)*1.32+(patch-.5)*2+(fine-.5)*.8);
  const t=(patch-.5)*95+(fine-.5)*26+grain;
  const lichen=sat((noise(x*.58,z*.58)-.6)*2.8);
  p[k++]=81+t+lichen*36+dirt*85;
  p[k++]=111+t+lichen*18+dirt*34;
  p[k++]=78+t*.69+lichen*8+dirt*34;
  p[k++]=255
 }
 ctx.putImageData(pixels,0,0);
 // A soft contact shadow under each prop complements the longer directional shadows.
 ctx.scale(w/42,h/113);ctx.translate(21-center,56.5);
 for(const o of solids){
  if(o.gate||o.x*center<0)continue;
  ctx.save();ctx.translate(o.x,o.z);ctx.scale(o.w+.8,o.d+.8);
  const g=ctx.createRadialGradient(0,0,0,0,0,1.22);
  g.addColorStop(0,'#101d23dc');g.addColorStop(.58,'#14252784');g.addColorStop(1,'#19303a00');
  ctx.fillStyle=g;ctx.fillRect(-1.3,-1.3,2.6,2.6);ctx.restore()
 }
 return textureOf(ctx)
}
function geometry(vertices,colors){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 return geo
}
function pine(){
 const v=[],colors=[];
 // Drooping branch fans, with a bright growing tip and a shaded, denser centre.
 for(let level=0;level<11;level++){
  const y=.28+level*.068,spread=(1.03-y)*(.255+.075*random());
  for(let b=0;b<8;b++){
   const a=b*.785+level*2.39+random()*.24,r=spread*(.64+.48*random());
   const tone=new T.Color(random()>.6?0x527859:0x32594e).multiplyScalar(.56+y*.55);
   const vert=(angle,d,h,light)=>{
    v.push(Math.cos(angle)*d,h,Math.sin(angle)*d);colors.push(tone.r*light,tone.g*light,tone.b*light)
   };
   for(let j=-1;j<=1;j++){
    const u=a+j*.23,l=r*(1-.09*Math.abs(j))*(.84+.22*random()),drop=y-l*.33;
    vert(a,.009,y+.045,.4);vert(u-.21,l*.79,drop+.028,.72);vert(u,l,drop,1.58);
    vert(a,.009,y+.045,.4);vert(u,l,drop,1.58);vert(u+.21,l*.81,drop+.018,.93)
   }
  }
 }
 return geometry(v,colors)
}
function ridges(scene){
 const v=[],colors=[],n=442,steps=16;
 for(let band=0;band<3;band++){
  const pts=[];
  for(let i=0;i<n;i++){
   const a=i/n*6.283185,c=Math.cos(a),s=Math.sin(a);
   const peak=(10+band*6)*( .61+fb(c*5+band*20,s*5)*.84);
   const row=[];
   for(let j=0;j<=steps;j++){
    const f=j/steps,l=fb(c*21+band*5+f*.9,s*21-f*2),detail=noise(c*85+f*7,s*85+f*14);
    const r=62+band*25+f*20+7*l+Math.abs(s)*9+detail*2;
    const h=-6+peak*f*(.62+l*.65+detail*.125)*(s<0?.66+.34*sat(Math.abs(c)*4):1);
    const color=new T.Color(band===0?0x395b59:0x536677).multiplyScalar(.56+l*.82);
    color.lerp(new T.Color(0xd8e6e5),sat((h-13-band*1.4+detail*6-3)*.34));
    row.push([r*c,h,r*s,color.r,color.g,color.b])
   }
   pts.push(row)
  }
  for(let i=0;i<n;i++)for(let j=0;j<steps;j++){
   const a=pts[i],b=pts[(i+1)%n];
   for(const p of [a[j],a[j+1],b[j],b[j],a[j+1],b[j+1]]){
    v.push(p[0],p[1],p[2]);colors.push(p[3],p[4],p[5])
   }
  }
 }
 const g=geometry(v,colors);const hills=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 scene.add(hills)
}
function climate(scene){
 const ctx=surface(768,512),im=ctx.createImageData(768,512);
 for(let i=0;i<768*512;i++){
  const x=i%768/65,z=Math.floor(i/768)/30;
  const u=sat((x-9.85)/1.96),v=sat((z-14)/3.03);
  const a=fb(x,z)*(1-u)+fb(x-768/65,z)*u,b=fb(x,z-512/30)*(1-u)+fb(x-768/65,z-512/30)*u;
  im.data[i*4]=255*(a*(1-v)+b*v);im.data[i*4+1]=255*noise(x*7,z*7);im.data[i*4+2]=255*random();im.data[i*4+3]=255
 }
 ctx.putImageData(im,0,0);
 const clouds=new T.CanvasTexture(ctx.canvas);clouds.wrapS=clouds.wrapT=T.RepeatWrapping;
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{clouds:{value:clouds},evening:{value:0}},
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D clouds;uniform float evening;varying vec3 dir;
 void main(){
  vec3 d=normalize(dir);float h=max(.0,d.y);
  vec3 sun=normalize(vec3(-.46,.265,-1.));float a=length(d-sun);
  vec3 horizon=mix(vec3(1.,.817,.62),vec3(1.,.61,.32),evening);
  vec3 zenith=mix(vec3(.095,.33,.49),vec3(.18,.06,.22),evening);
  vec3 col=mix(horizon,zenith,1.-exp(-h*7.8));
  vec3 axis=normalize(vec3(.49,.248,-1.));
  vec3 right=normalize(cross(axis,vec3(0,1,0)));
  vec2 p=vec2(dot(d,right),dot(d,cross(right,axis)))/.107;
  p=mat2(.96,-.28,.28,.96)*p;
  float r=length(p);
  if(dot(axis,d)>.8){
    float ring=length(p*vec2(1.,4.7));
    if(r<1.){
      float z=sqrt(1.-r*r);
      float band=texture2D(clouds,vec2(p.x*.08,p.y*.68+.055*z)).r;
      float shade=clamp(.24-p.x*.59+.33*p.y+z*.18+band*.36,.0,1.);
      col=mix(col,mix(vec3(.04,.16,.29),vec3(.83,.88,.79),shade),.78);
      col+=vec3(.38,.57,.58)*pow(r,12.)*.64;
    }
    if(ring>1.25&&ring<1.88&&(r>1.||p.y<0.)){
      float b=.36+.14*sin(ring*99.)+.17*cos(ring*47.);
      col=mix(col,vec3(1.,.93,.79),b*smoothstep(.0,.06,abs(ring-1.68)));
    }
  }
  vec2 uv=d.xz/(max(.03,h)+.09)*.15;
  float q=texture2D(clouds,uv).r*.73+texture2D(clouds,uv*2.53).r*.2+texture2D(clouds,uv*7.4).r*.07;
  float cover=smoothstep(.50,.73,q)*smoothstep(.0,.22,h);
  col=mix(col,mix(horizon*.72,vec3(1.,.99,.91),smoothstep(.50,.7,q)),cover*.85);
  col+=vec3(1.,.7,.35)*(.39*exp(-a*4.)+.64*exp(-a*16.));
  col=mix(col,vec3(1.,1.,.91),1.-smoothstep(.023,.026,a));
  gl_FragColor=vec4(col,1.);
 }`});
 const sky=new T.Mesh(new T.SphereGeometry(290,48,32),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
 return (camera,sunset)=>{sky.position.copy(camera.position);skyMat.uniforms.evening.value=sunset?1:0;scene.background=null}
}
function waterSurface(material){
 material.fragmentShader=`varying vec3 v;uniform float time;
 float hash(vec2 p){return fract(sin(dot(mod(p,200.),vec2(41.3,289.1)))*43758.54);}
 float rip(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
 }
 void main(){
  vec2 p=v.xy;
  float n=rip(p*vec2(1.6,3.8)+vec2(time*.23,time*.88));
  float m=rip(p*vec2(.68,1.7)+vec2(n*.53,time*.44));
  float shore=abs(p.x-.5)+m*.78+n*.42;
  vec3 c=mix(vec3(.025,.23,.31),vec3(.10,.62,.65),.37*m+smoothstep(5.,9.,shore)*.74);
  c+=vec3(.52,.77,.8)*(smoothstep(8.27,8.94,shore)*n+smoothstep(.79,.95,n*m));
  gl_FragColor=vec4(c,1.);
 }`;material.needsUpdate=true
}

function meadow(scene){
 const g=new T.BufferGeometry(),v=[],colors=[];
 for(let i=0;i<18000;i++){
  const x=(random()<.5?-1:1)*(9.3+random()*39),z=random()*108-54;
  const bush=noise(x*.73,z*.73);
  if(trackDist(x,z)<1.9||blocked(x,z)||bush<.26||Math.abs(x+25)<6&&Math.abs(z+21)<5||Math.abs(x-21)<7&&Math.abs(z-36)<5||Math.hypot(x+25,z-33)<4.5||Math.hypot(x-20,z+35)<4)continue;
  const size=(.07+random()*.38)*(.3+bush),flower=random()>.962;
  const y=relief(x,z)-.014;const tint=new T.Color(flower?0xf9b754:bush>.7?0x9cba61:0x79a263);
  for(let j=0;j<5;j++){
   const a=random()*6.28,dx=Math.sin(a),dz=Math.cos(a),r=random()*.25,h=size*(.35+random()*.71);
   const u=x+dx*r,t=z+dz*r,w=.018+h*.083;
   v.push(u-dz*w,y,t+dx*w,u+dz*w,y,t-dx*w,u+dx*h*.43,h+y,t+dz*h*.43);
   colors.push(.03,.095,.044,.04,.13,.06,tint.r,tint.g,tint.b)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const grass=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));scene.add(grass)
}
export function landscape({renderer,scene,sun,mesh,box,cyl,rockMats,trunk,leaf,crystal,violet,waterM}){
 const gpu=!renderer.fallback;
 if(gpu){
  scene.fog=new T.FogExp2(0xf6d9bb,.0082);
  sun.position.set(-35,33,-75);sun.intensity=3.45;const fill=new T.DirectionalLight(0xffeed9,1.34);fill.position.set(6,7,4);scene.add(fill);
  scene.children.find(l=>l.isHemisphereLight).intensity=2.21;
  renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-74,right:74,bottom:-45,top:45,near:.5,far:190});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.043;sun.shadow.bias=-.00023;
  ridges(scene);waterSurface(waterM);
 }else{
  for(let i=0;i<48;i++){
   const a=i/48*Math.PI*2;
   mesh(new T.DodecahedronGeometry(1),rockMats[i%4],Math.cos(a)*92,-6,Math.sin(a)*92,14+random()*12,12+random()*23,18).renderOrder=-4
  }
 }
 for(const x of [-29,30]){
  const m=new T.MeshStandardMaterial({color:gpu?0xffffff:0x678368,roughness:.98});
  if(gpu){
   const map=soil(x);m.map=m.bumpMap=map;m.bumpScale=.16;
   const geo=new T.PlaneGeometry(42,113,55,142);geo.rotateX(-Math.PI*.5);
   const p=geo.attributes.position;
   for(let j=0;j<p.count;j++)p.setY(j,relief(x+p.getX(j),p.getZ(j)));
   geo.computeVertexNormals();
   const bed=mesh(geo,m,x,0,0);bed.receiveShadow=true
  }else box(m,x,-.13,0,42,.25,113).renderOrder=-1;
  box(rockMats[2],x,-3.01,0,42,6,113).renderOrder=-2
 }
 if(!gpu){
  const m=new T.MeshLambertMaterial({color:0x948f76});
  for(const a of edges){
   const road=box(m,a.u+a.dx/2,.01,a.v+a.dz/2,3.8,.025,1/Math.sqrt(a.inv));
   road.rotation.y=Math.atan2(a.dx,a.dz);road.renderOrder=-.5
  }
 }
 const boulders=Array.from({length:5},()=>{
  const geo=new T.IcosahedronGeometry(1,gpu?1:0),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=.78+noise(x*3+y*2,z*4+y)*.22;
   p.setXYZ(i,x*s,y*s,z*s)
  }
  geo.computeVertexNormals();return geo
 });
 const crown=gpu?pine():null,needles=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const bark=new T.CylinderGeometry(.42,1,1,8);
 const trees=flora.filter(p=>p.type==='tree');
 const batch=gpu?new T.InstancedMesh(crown,needles,trees.length):null;
 if(batch){batch.castShadow=true;scene.add(batch)}
 const dummy=new T.Object3D();
 trees.forEach(({x,z,r,h},i)=>{
  const y=gpu?relief(x,z):0;
  const stem=mesh(bark,trunk,x,y+h*.45-.1,z,r,h*.90+.2,r);stem.castShadow=true;
  if(gpu){
   dummy.position.set(x,y,z);dummy.scale.setScalar(h);dummy.rotation.y=random()*6;dummy.updateMatrix();
   batch.setMatrixAt(i,dummy.matrix);
   batch.setColorAt(i,new T.Color().setRGB(.74+random()*.6,.68+random()*.45,.67+random()*.3))
  }else for(let j=0;j<4;j++)mesh(new T.ConeGeometry(1,1,7),leaf,x,h*(.38+j*.16),z,h*(.21-j*.034),h*.38,h*(.21-j*.034))
 });
 let n=0;
 function stone(x,y,z,r,h,d){
  const o=mesh(boulders[n++%5],rockMats[n%4],x,y,z,r,h,d);
  o.rotation.y=random()*6;o.castShadow=o.receiveShadow=true
 }
 for(const {x,z,r,h,type} of flora)if(type==='rock')stone(x,(gpu?relief(x,z):0)+h*.32,z,r,h*.77,r);
 const gemGeo=new T.OctahedronGeometry(1);
 for(const {x,z,r,h} of crystals){
  const o=mesh(gemGeo,z< -34&&x<0&&x> -36&&n++%2?violet:crystal,x,(gpu?relief(x,z):0)+h*.39,z,r,h*.61,r);
  o.castShadow=true
 }
 if(gpu){
  for(const side of [-1,1])for(let i=0;i<62;i++){
   const z=-55+i*1.8;
   const width=1.04+random()*1.7;
   stone(side<0?-8.42:9.42,-2.46,z+.28*random(),width,2.1+random()*.56,1.48+random()*1.25);
   if(i%3===0)stone(side<0?-6.65:7.65,-3.15,z,1.1,.56+random(),1.42)
  }
  meadow(scene)
 }
 // Batch static trunks and cliff faces; retain separate scene nodes for animated props.
 if(gpu){
  const groups=new Map();
  for(const item of scene.children){
   if(!item.isMesh||(!boulders.includes(item.geometry)&&item.geometry!==bark&&item.geometry.type!=='OctahedronGeometry'))continue;
   if(item.material!==crystal&&item.material!==violet&&item.geometry.type==='OctahedronGeometry')continue;
   const key=item.geometry.id+'-'+item.material.id;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(item)
  }
  for(const items of groups.values()){
   if(items.length<2)continue;
   const first=items[0],parts=new T.InstancedMesh(first.geometry,first.material,items.length);
   parts.receiveShadow=parts.castShadow=true;
   items.forEach((o,i)=>{o.updateMatrix();parts.setMatrixAt(i,o.matrix);scene.remove(o)});
   scene.add(parts)
  }
 }
 return gpu?climate(scene):()=>{}
}
