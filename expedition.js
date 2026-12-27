import {landscape} from './landscape.js?v=ridge1';
import {cameraHit,moveBody,safePlace,floorAt} from './terrain.js?v=ridge1';
import {retryTitle,chargeTitle,flightStatus,earnFlight,takeOff,ignite,flightStep} from './finale.js?v=ridge1';
import * as T from './vendor/three.module.js';
import {OPS,fmt,freshProfile,generate,updateProfile,abandon} from './decimal.js';
import {SoftwareRenderer} from './lite.js';
import {gear,count,navigation,drawExpeditionMap,locations,starterGear,findAt,pickup,sitePoint} from './atlas.js?v=loot1';
import {expedition} from './story.js?v=loot1';
import {novaAdvice} from './companion.js?v=loot1';
const $=id=>document.getElementById(id), canvas=$('world'), scene=new T.Scene();
let renderer;try{const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 unavailable');renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;}catch(e){renderer=new SoftwareRenderer(canvas);console.info('NEXUS: vereinfachter Grafikmodus aktiv');}
scene.background=new T.Color(0x7197a0);scene.fog=new T.FogExp2(0x73999e,.0085);
const camera=new T.PerspectiveCamera(54,1,.1,420);scene.add(new T.HemisphereLight(0xc8f4ff,0x405447,2.0));const sun=new T.DirectionalLight(0xffddaa,3.1);sun.position.set(-45,65,-32);scene.add(sun);
let seed=1123;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}const rr=(a,b)=>a+rand()*(b-a), clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const mat=(color,metalness=0,roughness=.7,emissive=0,emissiveIntensity=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity});
const dark=mat(0x222e39,.65,.38), shell=mat(0x9cafb5,.65,.4), black=mat(0x111f2a,.7,.35), cyan=mat(0x5cdcee,.25,.3,0x24c5ff,2.8), amber=mat(0xffbb65,.2,.3,0xff8420,1.8), rockMats=[mat(0x536662),mat(0x566967),mat(0x344c50),mat(0x81918e)], leaf=mat(0x375b4c), leaf2=mat(0x557c66), trunk=mat(0x394843);
const boxG=new T.BoxGeometry(1,1,1),cylG=new T.CylinderGeometry(1,1,1,12),sphereG=new T.SphereGeometry(1,16,12),rockG=new T.DodecahedronGeometry(1,0);function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}const box=(m,x,y,z,a,b,c,p)=>mesh(boxG,m,x,y,z,a,b,c,p), cyl=(m,x,y,z,a,b,c,p)=>mesh(cylG,m,x,y,z,a,b,c,p), sphere=(m,x,y,z,a,b,c,p)=>mesh(sphereG,m,x,y,z,a,b,c,p);function group(x=0,y=0,z=0,parent=scene){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
let dusk=false;
const sunsetColor=0xffe6be;
sun.color.setHex(sunsetColor);
// Ocean winding through the ravine, animated translucent surface.
const waterM=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;uniform float time;void main(){float w=sin(v.x*1.6+time*1.2+sin(v.y*.25))*sin(v.y*.65-time*.7);float f=pow(max(0.,w),7.);vec3 c=mix(vec3(.035,.22,.28),vec3(.30,.75,.80),.18+f*.42);gl_FragColor=vec4(c,1.);}`});let water=mesh(new T.PlaneGeometry(19,116),waterM,0,-3.3,0);water.rotation.x=-Math.PI/2;water.renderOrder=-3;
const crystal=mat(0x55bbcb,.3,.2,0x238fba,.65);
// Space capsule on landing pad.
const capsule=group(-25,0,33);cyl(dark,0,.08,0,4.3,.16,4.3,capsule);cyl(shell,0,1.8,0,1.65,3,1.65,capsule);sphere(shell,0,3.15,0,1.65,1.0,1.65,capsule);sphere(black,0,2.7,-1.16,1.05,.72,.55,capsule);for(let i=0;i<3;i++){let a=i*2.094;box(dark,Math.sin(a)*1.8,.6,Math.cos(a)*1.8,.42,1.1,.42,capsule);cyl(cyan,Math.sin(a)*2.1,.38,Math.cos(a)*2.1,.25,.13,.25,capsule);}box(shell,0,.13,-2.4,1.5,.3,2.3,capsule);const door=box(dark,0,1.2,-1.57,1.02,1.6,.18,capsule);
// Replikator: glass chamber, levitating energy crystal, lit pad.
const rep=group(-25,0,8);cyl(dark,0,.22,0,2.2,.42,2.2,rep);cyl(shell,0,.5,0,1.55,.18,1.55,rep);const ring=mesh(new T.TorusGeometry(1.3,.065,8,48),cyan,0,.65,0,1,1,1,rep);ring.rotation.x=Math.PI/2;for(let i=0;i<3;i++){let a=i*2.094;box(shell,Math.cos(a)*1.4,1.75,Math.sin(a)*1.4,.15,2.4,.15,rep);}cyl(dark,0,3,0,1.55,.33,1.55,rep);let glass=new T.MeshPhysicalMaterial({color:0x84e7ee,transparent:true,opacity:.14,roughness:.2,metalness:.1,depthWrite:false,side:T.DoubleSide});cyl(glass,0,1.7,0,1.28,2.2,1.28,rep);const repCore=mesh(new T.OctahedronGeometry(.65),cyan,0,1.7,0,1,1.35,1,rep);box(dark,0,.95,1.78,1.25,1.2,.48,rep);box(cyan,0,1.34,2.04,.85,.39,.04,rep);
// Accessible research building, open interior after door goes up.
const station=group(-25,0,-21);box(dark,0,.12,0,12,.24,10,station);box(shell,-5.7,2.5,0,.6,5,10,station);box(shell,5.7,2.5,0,.6,5,10,station);box(shell,0,2.5,-4.75,12,5,.6,station);box(dark,0,5,0,12.5,.55,10.5,station);box(shell,-3.75,2.5,4.75,4.5,5,.6,station);box(shell,3.75,2.5,4.75,4.5,5,.6,station);box(shell,0,4.5,4.75,3.1,1,.65,station);const labDoor=box(black,0,2,4.72,3,4,.42,station);for(let i=0;i<5;i++){box(cyan,-4.5+i*2.25,5.34,4.5,.8,.08,.2,station);}box(cyan,-1.7,2.4,5.1,.12,2.7,.1,station);box(cyan,1.7,2.4,5.1,.12,2.7,.1,station);box(black,0,.65,-2.8,3,1.3,1.2,station);box(cyan,0,1.35,-2.8,2.5,.08,.8,station);const holo=mesh(new T.IcosahedronGeometry(.55),cyan,0,2.1,-2.8,1,1,1,station);for(let i=0;i<3;i++){box(dark,4.3,1,-2+i*2,1.1,2,1.4,station);box(cyan,3.72,1.4,-2+i*2,.03,.35,.9,station);}
// Launch and landing pads with pulsing strips.
for(const x of [-11,12]){cyl(dark,x,.1,-16,2.4,.2,2.4);cyl(shell,x,.22,-16,1.7,.08,1.7);const o=mesh(new T.TorusGeometry(1.85,.06,8,50),cyan,x,.25,-16);o.rotation.x=Math.PI/2;}
const tower=group(28,0,-16);cyl(dark,0,.2,0,4.2,.4,4.2,tower);cyl(shell,0,3,0,1.8,5.5,1.8,tower);cyl(dark,0,5.8,0,2.25,.4,2.25,tower);for(let i=0;i<4;i++){const a=i*Math.PI/2;box(dark,Math.sin(a)*1.9,3,Math.cos(a)*1.9,.45,5.5,.45,tower);box(cyan,Math.sin(a)*2.12,3,Math.cos(a)*2.12,.12,3,.12,tower);}const energy=mesh(new T.OctahedronGeometry(.8),amber,0,6.8,0,1,1.45,1,tower);const beamM=new T.MeshBasicMaterial({color:0x7bfaff,transparent:true,opacity:.28,depthWrite:false});const beam=cyl(beamM,0,30,0,.55,48,.55,tower);beam.visible=false;const chest=group(31,0,19);box(dark,0,.55,0,2,1.1,1.5,chest);box(amber,0,1.1,0,1.7,.12,1.25,chest);box(cyan,0,.65,.77,.3,.25,.06,chest);
// Waterfall behind western ridge (animated strips).
const fallGroup=group(-49,0,-40);box(rockMats[2],0,5.3,0,8,10.6,5,fallGroup);
for(let i=0;i<9;i++)mesh(rockG,rockMats[i%4],-3+i*.75,7,0,1.45,4.6+Math.sin(i)*.45,2.81,fallGroup);const fallMat=new T.MeshBasicMaterial({color:0xb9f9ff,transparent:true,opacity:.52,depthWrite:false});const fall=[];
for(let i=0;i<19;i++){
 const x=-2.3+i*.25;
 box(fallMat,x,5.45,2.67,.27,10.9,.13,fallGroup);
 const o=box(fallMat,x,rr(2,10),2.81,rr(.08,.2),rr(.7,3),.08,fallGroup);fall.push(o)
}
// Articulated explorer: constraints, independent legs and arms, suit choice.
const player=group(-25,0,24);const suitMat=mat(0x8dd1d3,.25,.5),white=mat(0xc4d3d5,.2,.65),visor=mat(0x254759,.8,.15),boot=mat(0x22343a,.3,.7);
const body=group(0,1.07,0,player);box(suitMat,0,.27,0,.57,.67,.34,body);box(dark,0,.13,.225,.48,.54,.24,body);box(cyan,0,.19,.36,.15,.28,.028,body);box(white,0,-.12,0,.53,.18,.36,body);sphere(white,0,.78,.025,.32,.315,.275,body);let legs=[],arms=[];for(let side of [-1,1]){let l=group(side*.16,.98,0,player);box(suitMat,0,-.27,0,.24,.53,.26,l);let shin=group(0,-.53,0,l);box(white,0,-.17,0,.23,.38,.23,shin);box(boot,0,-.39,-.07,.26,.18,.4,shin);legs.push({l,shin});let ar=group(side*.36,1.61,0,player);box(suitMat,0,-.21,0,.22,.43,.24,ar);box(white,0,-.49,0,.19,.25,.19,ar);sphere(boot,0,-.65,0,.12,.13,.12,ar);arms.push(ar);}
const pack=group(0,1.31,.36,player);for(let s of [-1,1]){cyl(shell,s*.28,0,0,.14,.67,.14,pack);cyl(cyan,s*.28,-.35,0,.13,.09,.13,pack);}pack.visible=false;const flames=group(0,.68,.39,player);for(let s of [-1,1]){let o=mesh(new T.ConeGeometry(.15,.55,9),cyan,s*.28,-.3,0,1,1,1,flames);o.rotation.x=Math.PI;}flames.visible=false;
const nova=group(-23.5,1.65,24);sphere(shell,0,0,0,.43,.36,.43,nova);sphere(black,0,0,-.29,.34,.20,.18,nova);sphere(cyan,0,.015,-.465,.156,.095,.048,nova);for(const side of [-1,1]){sphere(dark,side*.4,-.01,0,.12,.24,.21,nova);sphere(cyan,side*.49,-.02,0,.035,.13,.12,nova);}const novaRing=mesh(new T.TorusGeometry(.24,.025,6,24),cyan,0,-.33,0,1,1,1,nova);novaRing.rotation.x=Math.PI/2;nova.visible=true;
// The sky and planet stay behind the terrain, even when the camera orbits.
const skyCanvas=document.createElement('canvas');skyCanvas.width=1600;skyCanvas.height=1000;
const skyTexture=new T.CanvasTexture(skyCanvas);skyTexture.colorSpace=T.SRGBColorSpace;
function sky(sunset=false){dusk=sunset;
 const c=skyCanvas.getContext('2d'),g=c.createLinearGradient(0,0,0,660);
 g.addColorStop(0,sunset?'#39274d':'#103257');g.addColorStop(.4,sunset?'#ed715a':'#438aa8');g.addColorStop(.75,sunset?'#ffcd79':'#f6c59a');g.addColorStop(1,'#efe8cb');
 c.fillStyle=g;c.fillRect(0,0,1600,1000);
 for(let i=0;i<500;i++){c.fillStyle='rgba(255,255,255,'+rr(.12,.9)+')';c.fillRect(rr(0,1600),rr(0,230),rr(.6,2.4),1.6)}
 const glow=c.createRadialGradient(1130,240,15,1130,240,250);glow.addColorStop(0,'#fffada');glow.addColorStop(.18,'#ffecb299');glow.addColorStop(1,'#ffbc7700');c.fillStyle=glow;c.fillRect(800,0,650,600);
 c.fillStyle='#fffee3';c.beginPath();c.arc(1130,240,sunset?52:24,0,7);c.fill();
 const moon=c.createRadialGradient(265,64,5,320,110,147);moon.addColorStop(0,'#285b8088');moon.addColorStop(.9,'#b3d3cc99');moon.addColorStop(1,'#fff0c8ce');c.fillStyle=moon;c.beginPath();c.arc(320,110,142,0,7);c.fill();
 c.strokeStyle='#f9efd999';c.lineWidth=6;c.beginPath();c.ellipse(320,110,236,36,-.32,0,7);c.stroke();
 for(let i=0;i<45;i++){let x=rr(0,1600),y=rr(180,420);c.fillStyle='#fff9df12';c.beginPath();c.ellipse(x,y,rr(35,230),rr(2,10),0,0,7);c.fill()}
 skyTexture.needsUpdate=true;scene.background=skyTexture;renderer.sky=skyCanvas;
}
sky();
scene.fog.density=.013;
const violet=mat(0x875ad6,.4,.3,0x7937db,1.3),rose=mat(0xff654b,.24,.25,0xfe4427,1.5);
const arch=group(-27,0,-41);
for(let i=0;i<11;i++){let a=i*Math.PI/10;let r=mesh(rockG,rockMats[i%3],6*Math.cos(a),6*Math.sin(a),0,2.2,2.5,4,arch);r.rotation.z=a;}
const cavern=mat(0x24373c);
box(cavern,0,2.7,-4.1,10.6,5.6,2.4,arch);
for(let i=0;i<9;i++){
 const x=(i-4)*1.12;
 mesh(rockG,rockMats[i%3],x,4.7+Math.sin(i*1.65),-3.85,1.67,1.95,1.3,arch);
 mesh(new T.OctahedronGeometry(1),i%2?crystal:violet,x,1.08,-2.98,.24,.64+Math.sin(i*3)*.51,.3,arch)
}
const grille=group(0,0,2,arch);for(let i=-3;i<=3;i++)box(violet,i,2,0,.07,4,.09,grille);
const eastRep=rep.clone(),eastGem=eastRep.children[rep.children.indexOf(repCore)];eastRep.position.set(17,0,4);scene.add(eastRep);
const foundry=group(21,0,36);box(dark,0,.1,0,13,.2,9,foundry);
for(let s of [-1,1]){box(shell,5*s,3,0,1.1,6,6,foundry);for(let i=0;i<4;i++)box(amber,5*s,1+i, -3.1,.8,.18,.12,foundry)}
box(dark,0,6,0,12,1,6,foundry);const robot=group(0,0,-2,foundry);
box(dark,0,2,0,1.8,1.9,1,robot);sphere(shell,0,3.36,0,1,.75,.7,robot);
const eye=box(rose,0,3.34,-.65,1.2,.23,.15,robot);
for(let s of [-1,1]){box(shell,s*.59,.7,0,.58,1.4,.75,robot);sphere(dark,s*1.35,2.6,0,.54,.52,.52,robot);box(shell,s*1.4,1.9,0,.5,1.2,.5,robot)}
const islands=[];
for(const [x,y,z] of [[20,0,-35],[26,4,-40],[17,7.8,-46],[27,10,-52]]){
 const q=group(x,y,z);islands.push(q);let rock=mesh(new T.ConeGeometry(4,5,8),rockMats[2],0,-2.62,0,1,1,1,q);rock.rotation.z=Math.PI;
 cyl(leaf2,0,-.12,0,4,.3,4,q);cyl(dark,0,.06,0,1.6,.15,1.6,q);mesh(new T.TorusGeometry(1.6,.07,6,28),cyan,0,.18,0,1,1,1,q).rotation.x=Math.PI/2;
 if(y>0)for(let i=0;i<4;i++)mesh(new T.OctahedronGeometry(1),crystal,rr(-2,2),1,-2,.45,rr(1,2),.48,q)
}
const core=group(16,0,-5);
cyl(dark,0,.17,0,3,.34,3,core);const rings=[];
for(let i=0;i<3;i++){const o=mesh(new T.TorusGeometry(3.8-i*.66,.14,8,50),i===1?cyan:amber,0,4,0,1,1,1,core);rings.push(o)}
const seedCore=mesh(new T.IcosahedronGeometry(1),amber,0,4,0,1,1,1,core);
for(let i=0;i<3;i++){let o=mesh(new T.OctahedronGeometry(.4),cyan,Math.sin(i*2.094)*2,4+Math.cos(i*2.094)*2,.1,1,1,1,core);o.visible=false}
function medal(){
 const shape=new T.Shape();
 for(let i=0;i<10;i++){
   const a=i*Math.PI/5,r=i%2?.103:.23;
   shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
 }
 shape.closePath();return new T.ExtrudeGeometry(shape,{depth:.045,bevelSegments:1,bevelThickness:.014,bevelSize:.014})
}
const star=mesh(medal(),amber,0,.65,0,1,1,1,nova);
const lid=chest.children[1];
const shield=sphere(new T.MeshBasicMaterial({color:0x68ffff,transparent:true,opacity:.18,depthWrite:false}),0,1.15,0,1.15,1.48,1.15,player);shield.visible=false;
const blob=document.createElement('canvas');blob.width=blob.height=128;
const bc=blob.getContext('2d'),bg=bc.createRadialGradient(64,64,5,64,64,64);
bg.addColorStop(0,'#071b21be');bg.addColorStop(.47,'#071b216f');bg.addColorStop(1,'#071b2100');
bc.fillStyle=bg;bc.fillRect(0,0,128,128);
const shadow=mesh(new T.PlaneGeometry(1.72,1.42),new T.MeshBasicMaterial({map:new T.CanvasTexture(blob),transparent:true,depthWrite:false,color:renderer.fallback?0x233434:0xffffff,opacity:renderer.fallback?.38:.93}),0,.05,0);
shadow.rotation.x=-Math.PI*.5;
if(renderer.fallback)shadow.geometry=new T.CircleGeometry(.65,10);
const routeMarkers=[];
for(const [id,[x,z]] of Object.entries(locations)){
 if(id==='home')continue;
 const m=mesh(new T.OctahedronGeometry(.32),amber,x,2.8,z,.85,1.6,.85);
 routeMarkers.push({id,m})
}
const colorSkin=mat(0xb1704a),hairMat=mat(0x412111);
const backHair=sphere(hairMat,0,.76,.19,.29,.26,.23,body);
const pony=sphere(hairMat,0,.57,.37,.11,.25,.12,body);
const face=sphere(colorSkin,0,.751,-.169,.282,.258,.234,body);
// Open helmet with a visible fringe, face and earpieces.
sphere(hairMat,0,.94,-.115,.306,.17,.265,body);
for(const side of [-1,1]){
 sphere(hairMat,side*.243,.859,-.195,.059,.128,.088,body);
 sphere(black,side*.103,.765,-.375,.027,.039,.017,body);
 sphere(white,side*.103+.006,.777,-.39,.008,.01,.006,body)
}
const smile=mesh(new T.TorusGeometry(.058,.008,4,12,1.8),boot,0,.688,-.389,1,.57,1,body);smile.rotation.z=-2.47;
const fringe=sphere(hairMat,.125,.917,-.305,.146,.069,.079,body);fringe.rotation.z=-.42;
const braid=group(0,0,0,body);
for(let i=0;i<4;i++)sphere(hairMat,-.23+.01*i,.68-i*.1,-.209-i*.012,.082,.09,.078,braid);
sphere(amber,-.19,.293,-.253,.053,.054,.05,braid);
box(dark,0,.292,-.184,.352,.183,.043,body);
box(cyan,0,.318,-.21,.244,.042,.024,body);
for(let i=0;i<3;i++)box(i===0?amber:white,-.1+.1*i,.25,-.21,.047,.03,.021,body);
const scarf=mesh(new T.TorusGeometry(.24,.074,6,20),amber,0,.526,0,1,1,1,body);scarf.rotation.x=Math.PI/2;
for(const side of [-1,1]){
 sphere(suitMat,side*.353,.52,0,.165,.155,.205,body);
 sphere(shell,side*.295,.81,0,.07,.131,.13,body);
 box(amber,side*.295,.81,.07,.052,.09,.19,body)
}
const runway=group(0,0,0);runway.visible=false;
box(dark,0,-.26,0,9,.5,107,runway);
for(let i=-1;i<=1;i++)box(shell,i*2.6,-.035,0,2.42,.09,106,runway);
for(let i=-1;i<=1;i+=2)box(cyan,i*4.25,.06,0,.17,.14,106,runway);
const gates=[];
for(let i=0;i<9;i++){
 const safe=[1,0,-1,0,1,0,-1,0,1][i],z=33-i*9;
 const unit=group(0,0,z,runway);gates.push({safe,z,unit});
 for(let k=-1;k<=1;k++){
   box(dark,k*2.6-1.26,1.35,0,.1,2.7,.1,unit);
   if(k!==safe)for(let j=0;j<4;j++)box(rose,k*2.6,.49+j*.55,0,2.45,.16,.12,unit);
   else mesh(new T.TorusGeometry(1.12,.068,5,23),cyan,k*2.6,1.26,0,1,1,1,unit)
 }
}
const ship=group(0,0,-51);ship.visible=false;
sphere(shell,0,1,0,1.62,1.25,4,ship);sphere(visor,0,1.8,-1.34,1.29,.89,2,ship);
for(let side of [-1,1]){
 const wing=box(shell,side*2.62,.98,.85,4.2,.22,2.3,ship);wing.rotation.y=-side*.33;
 const turbine=cyl(dark,side*2.15,1,1.65,.67,3,.67,ship);turbine.rotation.x=Math.PI/2;
 sphere(cyan,side*2.15,1,3.2,.52,.52,.22,ship);
}
const trail=group(0,0,0,ship);for(let s of [-1,1])sphere(cyan,s*2.15,1,4.9,.37,.37,1.9,trail);
const bits=[];for(let i=0;i<25;i++){let bit=mesh(rockG,rockMats[i%4],rr(-25,25),rr(-3,4),rr(-52,50),rr(.2,.8),.5,.55,runway);bit.userData.origin=bit.position.clone();bits.push(bit)}
// Floor markings, shadows and low vegetation. Batch the smaller plants in GPU mode.
const shade=new T.MeshBasicMaterial({color:0x142932,transparent:true,opacity:.26,depthWrite:false});
if(renderer.fallback)for(const [x,z,r] of [[-25,8,2.4],[17,4,2.4],[-25,33,4.4],[28,-16,4.7],[16,-5,3.2],[21,34,2], [31,19,1.35]]){
 cyl(shade,x+.43,.043,z+.3,r*1.14,.005,r)
}
for(const side of [-1,1]){
 for(let k=0;k<8;k++){
   const x=-25+side*2.35,z=27-5.8*k;
   box(dark,x,.057,z,.13,.05,4.3);
   box(cyan,x,.087,z-1.6,.09,.014,.77)
 }
 for(const z of [18,1,-11]){
   const x=-25+side*3.1;
   cyl(dark,x,.41,z,.112,.82,.112);
   cyl(amber,x,.78,z,.12,.17,.12);
   cyl(shell,x,.92,z,.145,.12,.145);
 }
 for(const offset of [0,.16])box(dark,side*.16,-.19+offset,.01,.25,.06,.24,legs[side===1?0:1].shin);
 box(white,side*.166,.34,.18,.198,.064,.043,body);
}
// Sealed window panels, reinforcement ribs and the rooftop radio array.
const windowM=mat(0x23596a,.36,.19,0x184758,.22);
for(const side of [-1,1]){
 const xx=side*3.79;
 box(dark,xx,2.85,5.08,3.8,1.58,.12,station);
 box(windowM,xx,2.86,5.152,3.48,1.28,.06,station);
 for(const offset of [-.85,.85])box(shell,xx+offset,2.86,5.21,.085,1.4,.11,station);
 box(dark,xx,.48,5.08,4.4,.68,.12,station);
 box(dark,side*5.79,2.69,5.14,.42,4.8,.26,station);
 for(let i=0;i<4;i++){
  const z=-3.74+i*2.5;
  box(dark,side*6.02,2.63,z,.1,1.52,2.3,station);
  box(windowM,side*6.09,2.63,z,.06,1.23,2,station)
 }
 for(let i=0;i<3;i++)box(dark,side*3,5.37,-2+i*1.32,3.55,.18,.98,station);
 for(const dz of [-1.4,1.4])cyl(shell,side*1.66,1.8,dz,.085,2.42,.085,tower)
}
box(dark,0,4.13,5.28,3.65,.18,.67,station);
box(cyan,0,4.06,5.42,2.7,.063,.17,station);
cyl(dark,-4.6,6.8,-1,.081,3,.081,station);
sphere(amber,-4.6,8.35,-1,.102,.102,.102,station);
for(let i=0;i<3;i++)box(shell,-4.6,7.88-i*.34,-1,1.3+i*.3,.06,.12,station);
for(const island of islands.slice(1)){
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  mesh(rockG,rockMats[i%4],Math.cos(a)*2.87,-.85,Math.sin(a)*2.87,1.26,.9+rr(0,1.38),1.25,island)
 }
}
for(const p of [rep,eastRep]){
 for(const y of [.57,2.88])cyl(dark,0,y,0,1.6,.135,1.6,p);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const band=box(i%2?shell:amber,Math.cos(a)*1.48,3.04,Math.sin(a)*1.48,.26,.16,.29,p);
  band.rotation.y=-a
 }
}

const horizon=landscape({renderer,scene,sun,mesh,box,cyl,rockMats,trunk,leaf,crystal,violet,waterM});
if(!renderer.fallback){
 for(const prop of [station,arch,foundry,chest,tower,rep,eastRep,core,fallGroup,...islands]){
  prop.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=o!==labDoor&&o.parent!==grille;o.receiveShadow=true}})
 }
 for(const o of [body,...legs.map(q=>q.l),capsule,nova])o.traverse(m=>{if(m.isMesh)m.receiveShadow=true});
}

const seeds=group(0,0,0);
for(let i=0;i<95;i++){
 const a=i*2.4,r=rr(1.6,14);
 const spark=mesh(new T.OctahedronGeometry(.073),i%4?amber:cyan,r*Math.cos(a),rr(0,12),r*Math.sin(a),1,1.6,1,seeds);
 spark.userData.start=spark.position.y
}
seeds.visible=false;
function scenery(dt){
 displayLoot();
 seeds.visible=mode==='cinema'||mode==='play'&&state.finished;
 if(seeds.visible){
   seeds.position.set(mode==='cinema'?0:16,0,mode==='cinema'?-51:-5);seeds.rotation.y+=dt*.15;
   for(const spark of seeds.children)spark.position.y=(spark.userData.start+time*1.65)%12
 }
 grille.visible=!state.cave;star.visible=!!state.secret;star.rotation.y=Math.sin(time*2)*.75;
 if(mode!=='tool')lid.rotation.x=state.secret?-1.5:0;eye.material=state.bot?cyan:rose;
 beam.visible=!!state.tower;robot.rotation.y=Math.sin(time*1.15)*.64;robot.position.y=state.bot?-2:Math.sin(time*2)*.1;
 rings[1].rotation.y=time*.8;rings[2].rotation.x=time*1.1;seedCore.rotation.y=time;
 for(let i=0;i<3;i++)core.children[5+i].visible=i<count(state);
 eastGem.rotation.y=time;eastGem.position.y=repCore.position.y;
 for(let i=1;i<4;i++)islands[i].position.y=[0,4,7.8,10][i]+Math.sin(time+i)*.22;
 const target=mode==='play'&&!flight?navigation(state,player.position,requested):null;
 for(const {id,m} of routeMarkers){m.visible=mode==='play'&&!flight&&Math.hypot(player.position.x-m.position.x,player.position.z-m.position.z)>2.35&&!state[id]&&(!guideActive||target?.id===id);m.position.y=2.8+.16*Math.sin(time*2);m.rotation.y=time;m.material=id===target?.id?amber:cyan}
 shadow.position.set(player.position.x,floorAt(player.position.x,player.position.z,renderer.fallback)+.037,player.position.z);shadow.visible=mode==='play'&&!flight;
}
const suits={cyan:0x50c7df,orange:0xef8242,violet:0xa588eb};
const SAVE='nexus-expedition-1';let state,mode='menu',quiz=null,near=null,yaw=0,pitch=.32,walk=0,velY=0,flight=null,cinema=null,toastTimer,opOrder=[],soundOn=false;let requested=null,guideActive=false,novaPlayCount=0,novaQuizCount=0,novaLastTarget=null,novaTimer=null,novaUtterance=null;const keys=new Set();let joy={x:0,y:0},viewDrag=null;
function fresh(){return {name:'Explorer',suit:'cyan',avatar:'a',profile:freshProfile(),owned:{},unlocked:false,lab:false,secret:false,finished:false,x:-25,z:24};}state=fresh();const stored=()=>{try{let s=JSON.parse(localStorage.getItem(SAVE));return s?.profile&&s?.owned?s:null;}catch{return null;}};function save(){try{if(!flight&&!trip&&!summit&&mode!=='race'&&mode!=='cinema'){state.x=player.position.x;state.z=player.position.z;}localStorage.setItem(SAVE,JSON.stringify(state));}catch{}}if(stored())$('continueBtn').hidden=false;
function applyState(){suitMat.color.set(suits[state.suit]||0x8dd1d3);body.scale.x=state.avatar==='a'?.91:1.07;pack.visible=!!state.owned.jet;nova.visible=true;novaRing.material=state.owned.nova?amber:cyan;door.position.y=state.unlocked?3:1.2;labDoor.position.y=state.lab?6:2;beam.visible=!!state.tower;
colorSkin.color.set(state.skin||'#a06043');hairMat.color.set(state.hair||'#42231f');
braid.visible=pony.visible=state.avatar==='a';$('inventory').innerHTML=Object.entries(items).map(([k,i])=>`<button type="button" data-gear="${k}" aria-label="${i.name} ${state.owned[k]?'einsetzen':'finden'}" class="slot ${state.owned[k]?'':'locked'}" title="${i.name}"><b>${i.icon}</b>${k==='key'?'Schlüssel':k==='nova'?'Scanner':k==='blade'?'Schwert':k==='shield'?((state.flightUsed??state.finished)&&!state.shieldReady?'Leer':'Schild'):k==='cell'&&state.spent?'Verbaut':k==='cell'?'Zelle':i.name}</button>`).join('');for(const btn of $('inventory').children)btn.onclick=()=>tapItem(btn.dataset.gear);updateObjective();}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500);}
function panel(html,kind='dialog'){closeNova();$('toast').classList.remove('show');$('music').volume=kind==='quiz'?.09:.21;$('start').hidden=true;$('dialog').hidden=false;$('dialog').innerHTML=html;$('dialog').classList.toggle('map-panel',kind==='help');$('dialog').scrollTop=0;mode=kind;keys.clear();joy={x:0,y:0};$('stick').style.transform='';$('hud').hidden=true;$('controls').hidden=true;$('interact').hidden=true;$('guide').hidden=true;}
function play(){if(!['play','reward','claim'].includes(mode))closeNova();if(state.secret)state.bonusRoute=false;if(state.owned[requested])requested=null;mode='play';$('music').volume=.27;$('dialog').hidden=true;$('start').hidden=true;$('hud').hidden=false;$('controls').hidden=false;applyState();save();updateGuide();}
function toggleSound(){soundOn=!soundOn;state.muted=!soundOn;$('sound').textContent=soundOn?'♫':'♩';$('sound').setAttribute('aria-pressed',String(soundOn));if(soundOn){$('music').volume=.30;$('music').play().catch(()=>toast('Musik konnte nicht geladen werden.'));}else{$('music').pause();stopNovaSpeech();}}
$('sound').onclick=toggleSound;let audioContext;function sfx(ok){if(!soundOn)return;try{audioContext??=new (window.AudioContext||window.webkitAudioContext)();audioContext.resume();const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.setValueAtTime(ok?420:190,audioContext.currentTime);o.frequency.exponentialRampToValueAtTime(ok?780:160,audioContext.currentTime+.19);g.gain.setValueAtTime(.035,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.22);o.connect(g).connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+.23);}catch{}}
// A short rising spark and a soft burst of air, following the game's SFX switch.
function successSound(){
 if(!soundOn)return;
 try{
  const c=audioContext??=new (window.AudioContext||window.webkitAudioContext)();c.resume();
  const t=c.currentTime,air=c.createBuffer(1,Math.floor(c.sampleRate*.54),c.sampleRate),samples=air.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const src=c.createBufferSource(),bp=c.createBiquadFilter(),env=c.createGain();
  src.buffer=air;bp.type='bandpass';bp.frequency.setValueAtTime(720,t);bp.frequency.exponentialRampToValueAtTime(5500,t+.43);
  env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(.11,t+.12);env.gain.exponentialRampToValueAtTime(.001,t+.53);
  src.connect(bp).connect(env).connect(c.destination);src.start(t);
  for(const [offset,from,to,volume] of [[0,360,1220,.065],[.155,680,1680,.053],[.28,1400,2650,.021]]){
   const o=c.createOscillator(),gain=c.createGain(),a=t+offset;
   o.frequency.setValueAtTime(from,a);o.frequency.exponentialRampToValueAtTime(to,a+.12);
   gain.gain.setValueAtTime(.001,a);gain.gain.linearRampToValueAtTime(volume,a+.026);gain.gain.exponentialRampToValueAtTime(.0001,a+.43);
   o.connect(gain).connect(c.destination);o.start(a);o.stop(a+.45)
  }
 }catch{}
}
const cheers={
 lab:'Du hast den Code geknackt! Das Wissensmodul gehört uns!',
 cave:'Was für ein Timing! Du hast den Kristall gesichert!',
 tower:'Du hast den Strom zurückgebracht! Schau, der Turm leuchtet!',
 bot:'Du hast den Wächter überlistet! Was für ein Team wir sind!',
 islands:'Toll gesteuert! Du bist gegen den Wind bis zur letzten Insel geflogen!',
 secret:'Ein Stern für mich! Danke, du hast unseren Schild verstärkt!',
 core:'Alle drei Module sind drin! Du hast den Kern aktiviert!',
 finish:'Du hast es geschafft! Die Samenbank ist gerettet. Ich bin so stolz auf dich!',
 Landekapsel:'Drei richtige Lösungen! Mit dir gehe ich gern auf Entdeckungsreise!',
 Schlüssel:'Du hast den Schlüssel freigeschaltet! Jetzt kommen wir in die Forschungsstation.',
 Energieschwert:'Drei Treffer beim Rechnen! Mit dem Schwert schaffst du es durch das Gitter.',
 Schutzschild:'Sehr gut gerechnet! Mit dem Schild bist du in der Höhle sicher.',
 Jetpack:'Du hast dir das Jetpack verdient! Auf zur Schlucht!',
 'NOVA-Scanner':'Du hast meinen Scanner aktiviert! Jetzt kann ich geheime Signale aufspüren.',
 Energiezelle:'Du hast die Zelle geladen! Jetzt haben wir Strom für den Turm.',
 [retryTitle]:'Du bist drangeblieben! Wir können wieder starten!',
 [chargeTitle]:'Super gerechnet! Dein Schild ist wieder voll!'
};
function celebrate(id){
 const name=state.name||'Explorer',line=cheers[id]||'Klasse gerechnet! '+id+' ist bereit!';
 const intro=({lab:'Genial',cave:'Bravo',tower:'Wahnsinn',bot:'Stark',islands:'Juhu',secret:'Wie cool',core:'Großartig',finish:'Hurra',Landekapsel:'Klasse',Schlüssel:'Gut gemacht',Jetpack:'Juhu','NOVA-Scanner':'Danke',Schutzschild:'Perfekt',[retryTitle]:'Weiter so',[chargeTitle]:'Volltreffer'})[id]||'Stark';
 const text=intro+', '+name+'! '+line;
 const badge=document.createElement('div');badge.className='novaCheer';badge.setAttribute('role','status');
 badge.innerHTML=`<svg viewBox="0 0 124 102" aria-hidden="true">
   <defs>
   <radialGradient id="novaMetal" cx=".35" cy=".2" r=".8"><stop stop-color="#fff"/><stop offset=".46" stop-color="#ddecef"/><stop offset="1" stop-color="#7797ac"/></radialGradient>
   <linearGradient id="novaGlass" x2="0" y2="1"><stop stop-color="#163752"/><stop offset="1" stop-color="#020e20"/></linearGradient>
   </defs>
   <ellipse cx="62" cy="93" rx="23" ry="3" fill="#77e9ed" opacity=".22"/>
   <g class="cheerBot">
    <g fill="#203849" stroke="#a2e8ef" stroke-width="2"><rect x="17" y="39" width="16" height="27" rx="8"/><rect x="91" y="39" width="16" height="27" rx="8"/></g>
    <ellipse cx="62" cy="76" rx="18" ry="6" fill="none" stroke="#ffca70" stroke-width="4"/>
    <rect x="24" y="21" width="76" height="58" rx="28" fill="url(#novaMetal)"/>
    <rect x="29" y="33" width="66" height="38" rx="18" fill="url(#novaGlass)"/>
    <path d="M41 51q6-12 12 0 M71 51q6-12 12 0 M54 57q8 11 16 0" fill="none" stroke="#7cfaff" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M36 56h9m34 0h9" stroke="#ff9b94" stroke-width="3" stroke-linecap="round"/>
   </g>
   <g class="glints" fill="#ffda83"><path d="M18 10l3 9 10 3-10 3-3 10-3-10-10-3 10-3zM100 4l3 10 10 3-10 3-3 9-3-9-9-3 9-3zM108 68l2 7 8 2-8 2-2 7-2-7-7-2 7-2z"/></g>
  </svg><div><b>NOVA</b><div class="praise"></div></div>`;
 badge.querySelector('.praise').textContent=text;
 const dialog=$('dialog'),gem=dialog.querySelector('.gem');
 if(gem)gem.remove();
 const place=dialog.querySelector('h2');
 place.after(badge);dialog.scrollTop=0;successSound();speakNova(text,true)
}
function nextOp(){if(!opOrder.length){opOrder=[...OPS];for(let i=3;i>0;i--){let j=Math.floor(Math.random()*(i+1));[opOrder[i],opOrder[j]]=[opOrder[j],opOrder[i]];}}return opOrder.pop();}
function beginQuiz(title,desc,done,cancel=openRep){quiz={title,desc,done,cancel,count:state.partial?.[title]||0,tries:0};newQuestion();}
function newQuestion(){const op=nextOp();quiz.q=generate(op,state.profile[op].level);quiz.tries=0;quiz.since=performance.now();quiz.message='';quiz.disabled=[];renderQuiz();}
function renderQuiz(){const q=quiz.q;panel(`<div class="eyebrow">ENERGIE-AKTIVIERUNG</div><h2>${quiz.title}</h2><p>${quiz.desc}</p><div class="dots">${[1,2,3].map(n=>`<div class="dot ${n<=quiz.count?'done':''}">${n<=quiz.count?'✓':n}</div>`).join('')}</div><div class="question">${fmt(q.a)} ${q.op} ${fmt(q.b)} = ?</div><div class="choices">${q.opts.map((v,i)=>`<button data-index="${i}" ${quiz.disabled.includes(i)?'disabled class="wrong"':''}>${fmt(v)}</button>`).join('')}</div><div class="feedback" role="status">${quiz.message||'Wähle die richtige Lösung.'}</div><div class="nova-quiz"><button id="novaQuiz" aria-label="NOVA um Ermutigung bitten"><span class="nova-eye" aria-hidden="true"></span> NOVA fragen</button><span id="novaQuizText" aria-live="polite">${!state.unlocked?'Ich bin NOVA. Ich bin von Anfang an für dich da!':'Du hast Zeit. Ich bin an deiner Seite.'}</span></div>${state.unlocked?'<button class="close" id="cancelQuiz">Abbrechen</button>':''}`,'quiz');document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.index)));$('novaQuiz').onclick=()=>talkNova(true);if($('cancelQuiz'))$('cancelQuiz').onclick=()=>{const cancel=quiz.cancel;quiz=null;cancel();};}
function answer(i){if(!quiz||mode!=='quiz'||quiz.disabled.includes(i))return;let q=quiz.q;let correct=q.opts[i]===q.c;if(!correct||quiz.count!==2)sfx(correct);updateProfile(state.profile,q.op,correct,(performance.now()-quiz.since)/1000,quiz.tries>0);if(correct){quiz.count++;state.partial??={};state.partial[quiz.title]=quiz.count%3;if(quiz.count===3){let done=quiz.done,title=quiz.title;state.pending=title;save();quiz=null;panel(`<div class="eyebrow">ENERGIE VOLLSTÄNDIG</div><h2>${title===chargeTitle?'Schild aufgeladen!':title===retryTitle?'Flug freigeschaltet!':title+' bereit!'}</h2><p>Drei Aufgaben richtig gelöst.</p><div class="dots"><div class="dot done">✓</div><div class="dot done">✓</div><div class="dot done">✓</div></div><button class="primary" id="claim">Aktivieren →</button>`,'claim');celebrate(title);$('claim').onclick=()=>{if(mode==='claim'){delete state.pending;done()}};return;}newQuestion();quiz.message='Richtig! Energieeinheit aktiviert.';renderQuiz();}else{quiz.tries++;if(quiz.tries===2){abandon(state.profile,q.op);newQuestion();quiz.message='Neue Aufgabe – du behältst deine bisherigen Erfolge.';renderQuiz();}else{quiz.disabled.push(i);quiz.message=q.hint;renderQuiz();}}save();}
function interact(){if(mode==='play'&&!flight&&near)near.action();}
$('interact').onclick=interact;$('action').onclick=interact;
function launch(dir){if(!state.owned.jet)return toast('Ein Jetpack ist erforderlich.');if(flight)return;flight={t:0,from:player.position.clone(),to:new T.Vector3(dir===1?13:-12,0,-16)};yaw=dir===1?-Math.PI/2:Math.PI/2;player.rotation.y=dir===1?-Math.PI/2:Math.PI/2;flames.visible=true;toast('Jetpack aktiviert!');}
function jump(){if(mode==='play'&&player.position.y<=floorAt(player.position.x,player.position.z,renderer.fallback)+.01&&!flight)velY=5.1;}$('jump').onclick=jump;
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&mode==='play')e.preventDefault();if(mode==='help'&&!e.repeat&&['KeyH','KeyM','Escape'].includes(e.code)){e.preventDefault();play();return;}if(mode==='play'){keys.add(e.code);if(!e.repeat&&['KeyH','KeyM'].includes(e.code)){e.preventDefault();openHelp();return;}if(!e.repeat&&e.code==='KeyN'){e.preventDefault();talkNova();return;}if(!e.repeat&&e.code==='KeyE')interact();if(!e.repeat&&e.code==='Space')jump();if(!e.repeat&&e.code==='Escape')$('pause').click();}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();joy={x:0,y:0};});
const joyEl=$('joystick');function updateJoy(e){let r=joyEl.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,range=r.width*.34,d=Math.hypot(x,y);if(d>range){x*=range/d;y*=range/d;}joy={x:x/range,y:y/range};$('stick').style.transform=`translate(${x}px,${y}px)`;}joyEl.onpointerdown=e=>{joyEl.setPointerCapture(e.pointerId);updateJoy(e);};joyEl.onpointermove=e=>{if(joyEl.hasPointerCapture(e.pointerId))updateJoy(e);};function stopJoy(){joy={x:0,y:0};$('stick').style.transform='';}joyEl.onpointerup=joyEl.onpointercancel=stopJoy;
const novaPicker=new T.Raycaster(),novaPointer=new T.Vector2(),novaScreen=new T.Vector3();
function isNovaTap(x,y){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return false;camera.updateMatrixWorld(true);nova.updateMatrixWorld(true);novaPointer.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1);novaPicker.setFromCamera(novaPointer,camera);if(novaPicker.intersectObject(nova,true).length)return true; novaScreen.copy(nova.position).project(camera);if(novaScreen.z<-1||novaScreen.z>1||Math.abs(novaScreen.x)>1||Math.abs(novaScreen.y)>1)return false;return Math.hypot(x-(r.left+(novaScreen.x+1)*r.width/2),y-(r.top+(1-novaScreen.y)*r.height/2))<(matchMedia('(pointer:coarse)').matches?38:24);}
canvas.onpointerdown=e=>{if(mode!=='play')return;canvas.setPointerCapture(e.pointerId);viewDrag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};};canvas.onpointermove=e=>{if(viewDrag?.id===e.pointerId){if(Math.hypot(e.clientX-viewDrag.startX,e.clientY-viewDrag.startY)>8)viewDrag.moved=true;if(viewDrag.moved){yaw-= (e.clientX-viewDrag.x)*.006;pitch=clamp(pitch+(e.clientY-viewDrag.y)*.003,.12,.65);}viewDrag.x=e.clientX;viewDrag.y=e.clientY;}};canvas.onpointerup=e=>{if(viewDrag?.id===e.pointerId&&!viewDrag.moved&&Math.hypot(e.clientX-viewDrag.startX,e.clientY-viewDrag.startY)<=8&&mode==='play'&&!flight&&isNovaTap(e.clientX,e.clientY))talkNova();viewDrag=null;};canvas.onpointercancel=()=>viewDrag=null;
const clock=new T.Clock(),camTarget=new T.Vector3(),desired=new T.Vector3(),look=new T.Vector3(),tmp=new T.Vector3();camera.position.set(-25,7,43);let autosave=0;
const items=Object.fromEntries(Object.entries(gear).map(([k,[name,icon,desc]])=>[k,{name,icon,desc}]));
const points=Object.entries(locations).map(([id,[x,z,name]])=>({id,x,z,r:id==='tower'?4.8:3.35,label:({launch:'Jetpack starten',return:'Zurückfliegen',rep:'Replikator öffnen',east:'Replikator öffnen',core:'NEXUS-Kern aktivieren',islands:'Inselflug starten'})[id]||name,action:()=>mission.use(id)}));
// Short in-world actions. The player chooses a tool before each shot.
let useShot=null;
const tool=group(0,0,0),wheel=group(0,0,0,tool),blade=group(0,0,0,tool),battery=group(0,0,0,tool);
tool.visible=false;
mesh(new T.TorusGeometry(.23,.067,8,24),amber,-.35,0,0,1,1,1,wheel);
box(amber,.24,0,0,.8,.108,.13,wheel);
for(const x of [.32,.55])box(amber,x,-.13,0,.105,.23,.12,wheel);
cyl(dark,0,.12,0,.079,.46,.079,blade);
cyl(amber,0,.34,0,.132,.082,.132,blade);
cyl(cyan,0,1.12,0,.07,1.56,.07,blade);
cyl(amber,0,0,0,.35,.76,.35,battery);
for(const y of [-.42,.42])cyl(dark,0,y,0,.39,.17,.39,battery);
for(const y of [-.22,0,.22])cyl(cyan,0,y,0,.36,.065,.36,battery);
const scan=mesh(new T.TorusGeometry(1,.035,6,40),cyan,0,0,0,1,1,1,tool);
const beamLine=cyl(cyan,0,0,0,.026,1,.026,tool);
const prize=star.clone();tool.add(prize);
// Holograms share the silhouettes of the equipment used in the action shots.
const lootModels={};
for(const [id,k] of Object.entries(findAt)){
 const beacon=group(),item=group(0,0,0,beacon);
 const halo=mesh(new T.TorusGeometry(.74,.045,7,40),amber,0,.12,0,1,1,1,beacon);
 halo.rotation.x=Math.PI/2;
 const inner=mesh(new T.TorusGeometry(.55,.02,6,36),cyan,0,.115,0,1,1,1,beacon);inner.rotation.x=Math.PI/2;
 for(let j=0;j<5;j++)mesh(new T.OctahedronGeometry(.049),amber,Math.cos(j*1.257)*.69,.2,Math.sin(j*1.257)*.69,1,1.8,1,beacon);
 if(k==='blade'){
  const sword=blade.clone();sword.position.set(.35,-.67,0);sword.rotation.z=.45;sword.scale.setScalar(.81);item.add(sword)
 }else if(k==='cell')item.add(battery.clone());
 else if(k==='nova'){
  sphere(shell,0,0,0,.48,.41,.25,item);sphere(black,0,0,.14,.42,.33,.2,item);
  mesh(new T.TorusGeometry(.22,.047,8,36),cyan,0,0,.32,1,1,1,item);
  sphere(cyan,0,0,.32,.11,.11,.08,item);
  box(dark,0,-.48,0,.19,.4,.15,item)
 }else{
  box(dark,0,.07,0,.71,.83,.4,item);box(cyan,0,.15,.22,.33,.24,.05,item);
  for(const sign of [-1,1]){
    cyl(shell,sign*.43,0,0,.18,1.09,.18,item);cyl(amber,sign*.43,.49,0,.19,.15,.19,item);
    cyl(dark,sign*.43,-.45,0,.2,.26,.2,item);cyl(cyan,sign*.43,-.61,0,.17,.1,.17,item)
  }
 }
 beacon.visible=false;lootModels[id]={beacon,item}
}
function displayLoot(){
 for(const [id,{beacon,item}] of Object.entries(lootModels)){
  const high=id==='islands'&&mode==='soar'&&!state.islands;
  beacon.visible=(mode==='play'&&!flight&&!!pickup(id,state))||high;
  if(!beacon.visible)continue;
  if(high)beacon.position.copy(islands[3].position).add(tmp.set(-1.24,.15,.52));
  else{
   const [x,z]=sitePoint(id,state);beacon.position.set(x,floorAt(x,z,renderer.fallback),z)
  }
  item.position.y=1.19+Math.sin(time*2.7)*.12;item.rotation.y=id==='islands'?Math.sin(time)*.56:time*1.25;
  for(let i=3;i<beacon.children.length;i++)beacon.children[i].position.y=.2+((time*.61+(i-3)*.39)%1.75)
 }
}
const titles={key:'Schlüssel dreht sich im Schloss',shield:'Schutzschild fährt hoch',blade:'Energieschwert aktiviert',nova:'NOVA scannt das Signal',cell:'Energiezelle rastet ein',jet:'Jetpack zündet',star:'Goldener Stern für NOVA'};
function animate(id,item,done){
 hideUI();mode='tool';sfx(true);
 const [x,z]=locations[id],sign=id==='bot'?-1:1;
 const target={lab:[-25,1.65,-15.86],cave:[-27,1.5,-38.7],bot:[21,2.4,33],tower:[28,1.65,-13.95],secret:[31,1.05,19.86],core:[16,3.8,-5],islands:[20,1,-35]}[id];
 const at=new T.Vector3(...target);
 useShot={id,item,done,at,sign,t:0,origin:player.position.clone(),facing:player.rotation.y};
 player.position.set(x-.72*sign,0,at.z+sign*(item==='blade'?2.15:3.1));
 safePlace(player.position,state);player.position.y=floorAt(player.position.x,player.position.z,renderer.fallback);player.rotation.y=sign===1?0:Math.PI;
 nova.position.set(x+sign*(camera.aspect<.7?1.27:2.05),item==='star'?1.56:2.15,at.z+sign*1.55);
 nova.rotation.y=item==='nova'?Math.atan2(nova.position.x-at.x,nova.position.z-at.z):sign===1?Math.PI:0;
 tool.visible=true;for(const m of tool.children)m.visible=false;
 $('using').textContent=titles[item];$('using').hidden=false;
}
function toolFrame(dt){
 const shot=useShot,{id,item,done,at,sign,origin,facing}=shot;
 const f=Math.min(1,(shot.t+=dt)/(item==='jet'?1.1:2.05)),s=f*f*(3-2*f);
 const hand=player.position.clone().add(new T.Vector3(.37*sign,1.42,-.8*sign));
 const length=camera.aspect<.7?Math.max(9,4.85/camera.aspect):6.25;
 camera.position.set(at.x+sign*length*(camera.aspect<.7?.25:.44),3.2,at.z+sign*length);
 camTarget.set(at.x,Math.max(1.34,at.y*.72),at.z+sign*1.78);
 if(['key','cell','blade'].includes(item))arms[1].rotation.x=1.42*Math.min(1,f*6);
 if(item==='shield'){
  shield.visible=true;shield.scale.setScalar(Math.min(1,f*2.4)+.04*Math.sin(f*19));
  shield.material.opacity=.27+.14*Math.sin(f*14)
 }
 if(item==='key'||item==='cell'){
  let o=item==='key'?wheel:battery;o.visible=true;
  o.position.lerpVectors(hand,at,Math.min(1,s*1.7));o.position.y+=Math.sin(Math.PI*Math.min(1,s*1.7))*.55;
  o.rotation.z=item==='key'?Math.max(0,s-.58)*7.5:0;
  if(item==='key')labDoor.position.y=2+Math.max(0,s-.77)*16
 }
 if(item==='blade'){
  blade.visible=true;blade.position.copy(hand);blade.rotation.z=sign*(1.12-s*2.36);
  blade.scale.y=Math.min(1,f*5);blade.position.z-=sign*.16*s;blade.rotation.x=-sign*.34;
  if(id==='cave')grille.position.y=-Math.max(0,s-.44)*8
 }
 if(item==='jet'){
  flames.visible=true;player.position.y=s*.9
 }
 if(item==='nova'){
  scan.visible=beamLine.visible=true;
  scan.position.copy(at);scan.position.y+=Math.sin(f*6.28)*.65;scan.scale.setScalar(.32+Math.sin(f*Math.PI)*.78);
  const delta=scan.position.clone().sub(nova.position);
  beamLine.position.copy(nova.position).lerp(scan.position,.5);
  beamLine.scale.y=delta.length();beamLine.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 }
 if(item==='star'){
  chest.children[1].rotation.x=-Math.min(1,s*4)*1.5;
  prize.visible=true;prize.position.lerpVectors(at,nova.position.clone().add(new T.Vector3(0,.66,0)),s);
  prize.position.y+=Math.sin(s*Math.PI)*1.35;prize.rotation.y=Math.sin(f*6.28)*.88;
  prize.scale.setScalar(1+Math.sin(f*Math.PI)*1.6)
 }
 if(f===1){
  useShot=null;tool.visible=flames.visible=false;$('using').hidden=true;
  shield.scale.setScalar(1);shield.material.opacity=.18;shield.visible=false;
  player.position.copy(origin);player.rotation.y=facing;grille.position.y=0;labDoor.position.y=state.lab?6:2;
  done()
 }
}
function tapItem(k){
 if(mode!=='play'||flight)return;
 if(k==='cell'&&state.spent)return toast('Die Energiezelle versorgt bereits den Reaktorturm.');
 if(k==='shield'&&(state.flightUsed??state.finished)&&!state.shieldReady)return toast('Für den nächsten Flug kannst du den Schild am NEXUS-Kern mit drei Lösungen aufladen.');
 if(!state.owned[k]){
   if(starterGear.includes(k)&&['rep','east'].includes(near?.id))return openRep();
   if(near&&pickup(near.id,state)===k)return mission.use(near.id);
   return openHelp(k)
 }
 if(mission.options(near?.id).includes(k))return mission.use(near.id,k);
 if(near?.id==='cave'&&k==='blade'&&!state.cave)return toast('Schalte zuerst den Schutzschild ein.');
 if(near?.id==='tower'&&k==='cell')return mission.use('tower');
 if(near?.id==='core'&&k==='nova')return mission.use('core');
 toast(gear[k][0]+' · '+gear[k][2]+' Am richtigen Ort leuchtet das Symbol.')
}
function highlight(){
 const id=near?.id;
 if(id!=='cave'&&mission.armed)mission.leaveCave();
 shield.visible=id==='cave'&&mission.armed;
 const active=flight?[]:mission.options(id);
 for(const slot of $('inventory').children){
  const k=slot.dataset.gear;
  slot.classList.toggle('ready',!flight&&(pickup(id,state)===k||!!state.owned[k]&&active.includes(k)));
  slot.classList.toggle('active',k==='shield'&&shield.visible)
 }
}
function detour(){state.bonusRoute=true;requested=null;guideActive=true;play();toast('Folge dem Pfeil zu NOVAs Stern. Über die Karte kannst du den Abstecher beenden.')}
const mission=expedition({celebrate,speak:speakNova,animate,detour,replay:showRunIntro,$,panel,play,save,toast,beginQuiz,launch,travel,finish,fx:sfx,goMap:k=>{play();openHelp(k)},sceneUpdate:applyState,get:()=>({state,pos:player.position}),end:showEnd});
function openRep(){mission.equipment()}
function updateObjective(){
 const nav=navigation(state,player.position,requested);
 $('objective').textContent=state.finished?(state.secret?'Hauptmission und Bonus ✓':'Bonus · NOVAs Stern'):!state.unlocked?'Öffne die Landekapsel':nav.item?(starterGear.includes(nav.item)?'Herstellen · ':'Finden · ')+gear[nav.item][0]:'Ziel · '+nav.name;
 $('progress').textContent='◆ '+count(state)+' / 3 Module  ·  '+Object.keys(state.owned).length+' / 6 Ausrüstung'+(state.secret?' · ★ +1':'');
}
function updatePoints(){
 for(const p of points){
  const [x,z]=sitePoint(p.id,state);
  p.x=x;p.z=z;
  p.r=pickup(p.id,state)?2.4:p.id==='tower'?4.8:3.35
 }
}
function regionMap(c,short=false){
 const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
 const nav=navigation(state,player.position,requested);
 if(!short)return drawExpeditionMap(c,player.position,player.rotation.y,nav,state);
 ctx.fillStyle='#183f3b';ctx.fillRect(0,0,130,130);ctx.fillStyle='#14577c';ctx.fillRect(56,0,19,130);
 const X=v=>65+v*1.08,Z=v=>65+v*1.05;
 for(const p of points){ctx.fillStyle=nav?.id===p.id?'#ffd36a':state[p.id]?'#69b897':'#92d8e6';ctx.beginPath();ctx.arc(X(p.x),Z(p.z),nav?.id===p.id?5:3,0,7);ctx.fill()}
 ctx.save();ctx.translate(X(player.position.x),Z(player.position.z));ctx.rotate(-yaw);ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(-5,5);ctx.closePath();ctx.fillStyle='white';ctx.fill();ctx.restore()
}
function drawMap(){regionMap($('map'),true)}
let trip,run,finalTime=0,summit=false;
function travel(done){
 save();const places=[1,2,3],path=['links','rechts','links'];let hop=0;
 function choose(){
  const right=path[hop]==='rechts';
  panel('<div class="eyebrow">JETPACK / INSEL '+(hop+1)+' VON 3</div><h2>Im Aufwind</h2><p>Der Wind drückt dich nach '+path[hop]+'. Steuere beim Absprung in die Gegenrichtung.</p><div class="wind">'+(right?'→ → →':'← ← ←')+'</div><div class="choices"><button id="left">← Links</button><button id="right">Rechts →</button></div><p class="feedback" id="windTip">NOVA hält die Höhe für dich.</p><button class="close" id="land">Zurück zum Hafen</button>','island');
  $('land').onclick=()=>{player.position.set(20,0,-33);flames.visible=false;play()};
  for(const key of ['left','right'])$(key).onclick=()=>{
    if((key==='left')!==right){$('windTip').textContent='Der Wind trägt dich ab. Versuch die andere Richtung!';sfx(false);return}
    const dest=islands[places[hop++]].position.clone();
    trip={from:player.position.clone(),to:dest,t:0,done:()=>{
      if(hop<3)return choose();
      // Keep the checkpoint at the harbour while the scanner is activated in the air.
      summit=true;flames.visible=false;
      done(()=>{
       save();summit=false;mode='soar';$('dialog').hidden=true;flames.visible=true;
       trip={from:dest,to:new T.Vector3(20,0,-32),t:0,done:()=>{flames.visible=false;play()}}
      })
    }};
    mode='soar';$('dialog').hidden=true;flames.visible=true;sfx(true)
  }
 }
 choose()
}
function hideUI(){closeNova();keys.clear();stopJoy();$('toast').classList.remove('show');for(const id of ['dialog','hud','controls','start','interact','guide','race','skip'])$(id).hidden=true}
function track(name){for(const id of ['music','score']){let el=$(id);if(id!==name||!soundOn)el.pause();else{el.volume=id==='score'?.56:.27;el.play().catch(()=>{})}}}
function finish(){
 save();hideUI();showRunIntro();
 if(mode==='brief')celebrate('core')
}
function training(title){
 const charging=title===chargeTitle;
 beginQuiz(title,charging?'Drei richtige Lösungen laden deinen Schild für den nächsten Flug auf.':'Drei richtige Lösungen schalten den nächsten Flug frei.',()=>{
  earnFlight(state,title);save();showRunIntro()
 },showRunIntro)
}
function retryScreen(reason){
 const n=state.partial?.[retryTitle]||0;
 panel(`<div class="eyebrow">FINALE · NEUER VERSUCH</div><h2>${reason||'Noch ein Flug?'}</h2>
 <p>${reason==='Zeit abgelaufen!'?'Zünde den Turbo früher oder wähle den Flug mit mehr Zeit.':reason?'Wechsle die Spur, bevor du den Ring erreichst.':'Dein bisheriger Erfolg bleibt gespeichert.'}</p>
 <p>Alle Module bleiben erhalten. Löse drei Aufgaben für den nächsten Flug. Danach kannst du den Schild mit drei weiteren Lösungen aufladen oder ohne Schild fliegen.</p>
 <button class="primary" id="retry">Flug freischalten · ${n}/3 →</button>
 <button id="backCore" class="secondary">Zurück zum Kern</button>${state.finished?'<button class="close" id="results">Zur Auswertung</button>':''}`,'retry');
 $('retry').onclick=()=>training(retryTitle);$('backCore').onclick=play;
 if($('results'))$('results').onclick=()=>showEnd()
}
function showRunIntro(){
 const {locked,capacity}=flightStatus(state);
 if(locked)return retryScreen();
 const n=state.partial?.[chargeTitle]||0;
 panel(`<div class="eyebrow">FINALE · 3 / 3 MODULE</div><h2>Die Brücke zerfällt!</h2>
 <p>Fliege durch neun blaue Ringe. Wechsle mit den Pfeilen oder A und D die Spur. Das Jetpack fliegt von selbst vorwärts.</p>
 <div class="launchTip"><b>⚡ Einmal Turbo für 3 Sekunden</b><br>Tippe auf „Turbo“ oder drücke die Leertaste. Beim schnellen Flug brauchst du den Schub, um das Schiff rechtzeitig zu erreichen.</div>
 <div class="chargeLine">${capacity?(state.secret?'★ NOVAs Stern aktiv · ':'')+'Schild bereit · '+capacity+' Treffer':'Schild leer · Ohne Schutz beendet der erste Treffer den Flug.'}</div>
 ${capacity?'':'<button id="recharge" class="secondary">Schild aufladen · '+n+'/3 Aufgaben</button>'}
 <button class="primary" id="raceGo">Schnell${capacity?'':' ohne Schild'} <span>13 s →</span></button>
 <button class="secondary" id="slow">Mehr Zeit${capacity?'':' ohne Schild'} · 18 s</button>
 <button class="close" id="wait">Zurück zum Kern</button>`,'brief');
 if(!capacity)$('recharge').onclick=()=>training(chargeTitle);
 $('raceGo').onclick=()=>startRun(false);$('slow').onclick=()=>startRun(true);$('wait').onclick=play;
}
function prepareShip(){
 for(const gate of gates)gate.unit.visible=true;
 runway.visible=ship.visible=true;trail.visible=false;ship.position.set(0,0,-51);ship.rotation.set(0,0,0);
 player.visible=nova.visible=true;player.rotation.y=0;flames.visible=true;camera.position.set(0,4,51)
}
function startRun(slow){
 if(mode!=='brief')return;
 const attempt=takeOff(state,slow);
 if(!attempt)return retryScreen();
 save();hideUI();mode='race';run=attempt;prepareShip();
 player.position.set(0,.35,45);shield.visible=!!run.capacity;
 $('race').hidden=false;$('boost').disabled=false;$('boost').textContent='⚡ Turbo';
 $('boost').classList.remove('firing');clock.getDelta();raceText()
}
function raceText(){
 const g=gates[run.gate],remaining=Math.max(0,run.limit-run.elapsed);
 $('raceText').textContent=g?'Ring '+(run.gate+1)+' / 9  ·  '+['Links','Mitte','Rechts'][g.safe+1]+'  ·  '+(run.capacity?'Schild '+(run.capacity-run.hits)+'/'+run.capacity:'Ohne Schild'):'Zum Schiff!';
 $('seconds').textContent=(Math.ceil(remaining*10)/10).toFixed(1).replace('.',',')+' s';
 $('timeLeft').style.transform='scaleX('+remaining/run.limit+')';
 $('countdown').classList.toggle('urgent',remaining<=4);
 if(run.turbo!==null){
   const t=Math.max(0,3-(run.elapsed-run.turbo));
   $('boost').classList.toggle('firing',t>0);$('boost').textContent=t?'⚡ '+t.toFixed(1).replace('.',',')+' s':'Verbraucht';
   flames.scale.y=t?2.45:1
 }
}
function turbo(){if(mode==='race'&&ignite(run)){$('boost').disabled=true;sfx(true);raceText()}}
$('boost').onclick=turbo;
function lane(d){if(mode==='race')run.lane=clamp(run.lane+d,-1,1)}
$('moveL').onclick=()=>lane(-1);$('moveR').onclick=()=>lane(1);
window.addEventListener('keydown',e=>{if(mode!=='race'||e.repeat)return;if(e.code==='Space'){e.preventDefault();turbo()}if(['KeyA','ArrowLeft'].includes(e.code))lane(-1);if(['KeyD','ArrowRight'].includes(e.code))lane(1)});
function resetRun(){
 runway.visible=ship.visible=flames.visible=shield.visible=false;flames.scale.y=1;player.visible=nova.visible=true;player.position.set(16,0,-1);yaw=0;velY=0;$('race').hidden=true
}
function failRun(reason){resetRun();mode='retry';save();retryScreen(reason)}
let filmVictory=false;
function startFilm(won){
 filmVictory=won;
 hideUI();mode='cinema';finalTime=0;flames.scale.y=1;
 if(won){state.finished=true;save()}else{
   prepareShip();for(const gate of gates)gate.unit.visible=false;
   player.position.set(0,.35,-46);nova.position.set(1,1.8,-46)
 }
 sky(true);$('skip').hidden=false;$('score').currentTime=0;track('score');shield.visible=false
}
function runFrame(dt){
 const p=player.position;
 // Physics and timer advance together even on slower devices.
 while(dt>0&&mode==='race'){
   const step=Math.min(dt,.04);dt-=step;
   p.z-=flightStep(run,step);p.x+=(run.lane*2.6-p.x)*(1-Math.exp(-14*step));
   const g=gates[run.gate];
   if(g&&p.z<=g.z){
    if(Math.abs(p.x-2.6*g.safe)>1.24){
      run.hits++;sfx(false);
      if(run.hits>run.capacity)return failRun('Barriere getroffen!')
    }else sfx(true);
    g.unit.visible=false;run.gate++
   }
   if(p.z<=-46)return startFilm(true);
   if(run.elapsed>=run.limit){sfx(false);return failRun('Zeit abgelaufen!')}
 }
 raceText();p.y=.3+.08*Math.sin(time*7);shield.visible=run.hits<run.capacity;
 for(const bit of bits){bit.position.copy(bit.userData.origin);bit.position.y-=Math.max(0,bit.position.z-p.z)*.65;bit.rotation.x+=.025}
 camera.position.set(p.x*.43,4.1,p.z+7);camTarget.set(p.x*.42,1,p.z-6)
}
document.addEventListener('visibilitychange',()=>clock.getDelta());
function film(dt){
 const t=finalTime+=dt;
 if(t<3){player.position.lerp(new T.Vector3(0,1,-50),dt*2);nova.position.lerp(ship.position,dt*2);camera.position.set(7-t,3.5,-44-t);camTarget.set(0,1,-50)}
 else{
  player.visible=nova.visible=false;trail.visible=true;const u=t-3;
  ship.position.set(Math.sin(u*.35)*4,Math.min(32,u*3.2),-51-u*u*.36);ship.rotation.z=Math.sin(u*.6)*.18;ship.rotation.x=Math.min(.36,u*.06);
  const a=Math.min(1,u/7),zoom=clamp(1.05/camera.aspect,1,2.25);camera.position.set(11*zoom*Math.cos(a*1.5),4+Math.min(30,u*3),-48-u*u*.36+12*zoom*a+Math.max(0,u-8)*3);camTarget.copy(ship.position);camTarget.y+=1;
  for(let i=0;i<bits.length;i++){const b=bits[i];b.position.y-=dt*(1+i%6);b.rotation.z+=dt}
  if(t>9)runway.visible=false;
 }
 if(t>=20)showEnd(filmVictory)
}
$('skip').onclick=()=>{if(mode==='cinema')showEnd(filmVictory);else if(mode==='intro')startGate()};
function showEnd(won=false){
 hideUI();resetRun();sky(true);track('music');
 const stats=OPS.map(op=>'<span>'+({'+':'Addition','−':'Subtraktion','·':'Multiplikation',':':'Division'}[op])+'</span><strong>'+state.profile[op].right+' richtig</strong>').join('');
 const total=OPS.reduce((a,k)=>a+state.profile[k].right,0);
 panel('<div class="eyebrow">ENDE DER HAUPTMISSION · 3 / 3 MODULE</div><div class="gem">✦</div><h2>Mission erfolgreich!</h2><p id="salute"></p><strong>'+total+' Aufgaben gelöst</strong><div class="stats">'+stats+'</div><p>'+(state.secret?'★ NOVAs Stern verstärkt einen geladenen Schild auf drei Treffer.':'Im freiwilligen Geheimversteck wartet ein Stern für NOVA. Mit ihm hält ein voller Schild drei statt zwei Treffer aus.')+'</p><button class="primary" id="homeEnd">Zum Startbildschirm →</button><button class="secondary" id="explore">'+(state.secret?'Freiwillig weiter erkunden':'Zum freiwilligen Geheimversteck')+'</button>'+'<button class="secondary" id="raceAgain">Flucht wiederholen</button>'+'<button class="close" id="againFilm">Abflug noch einmal ansehen</button>','end');
 if(won){celebrate('finish');$('salute').hidden=true}
 $('salute').textContent='Geschafft, '+state.name+'! Die Samenbank ist gerettet. Du und NOVA seid sicher entkommen.';
 $('raceAgain').onclick=()=>{sky();showRunIntro()};$('homeEnd').onclick=homeScreen;$('explore').onclick=()=>{sky();guideActive=true;play()};$('againFilm').onclick=()=>startFilm(false)
}
function homeScreen(){hideUI();mode='menu';sky();$('start').hidden=false;$('continueBtn').hidden=!stored();$('cover').hidden=false;track('');fillStudio(stored())}
let introTime=0;
function startGate(){hideUI();capsule.position.y=0;player.visible=nova.visible=true;beginQuiz('Landekapsel','Löse drei Aufgaben und öffne die Luke.',()=>{state.unlocked=true;play();toast('Hol dir Schlüssel und Schild am Replikator. Tippe für Tipps auf NOVA.')})}
function begin(resume=false){
 const prev=resume?stored():null;
 hideUI();$('cover').hidden=true;state=prev||fresh();summit=false;if(state.muted)soundOn=false;requested=null;mission.leaveCave();near=null;shield.visible=false;guideActive=true;flight=null;velY=0;opOrder=[];novaPlayCount=novaQuizCount=0;novaLastTarget=null;
 {state.name=$('playerName').value.trim()||'Explorer';state.suit=$('suit').value;state.avatar=$('avatar').value;state.hair=$('hair').value;state.skin=$('skin').value}
 player.position.set(state.x,0,state.z);nova.position.set(state.x+1.5,1.65,state.z);safePlace(player.position,state);player.position.y=floorAt(player.position.x,player.position.z,renderer.fallback);yaw=0;pitch=.32;applyState();save();if(!soundOn&&!state.muted)toggleSound();else track('music');$('sound').textContent=soundOn?'♫':'♩';$('sound').setAttribute('aria-pressed',String(soundOn));
 if(state.pending){
   if(earnFlight(state,state.pending)){delete state.pending;save();return showRunIntro()}
   if(state.pending==='Landekapsel')state.unlocked=true;
   else for(const [k,[name]] of Object.entries(gear))if(name===state.pending)state.owned[k]=true;
   delete state.pending
 }
 if(state.launchReady)return showRunIntro();if(state.finished)return showEnd();if(state.unlocked)return play();
 introTime=0;mode='intro';$('skip').hidden=false;player.visible=nova.visible=false;capsule.position.y=18;
}
$('startBtn').onclick=()=>{if(stored()&&!confirm('Eine neue Expedition ersetzt deinen Spielstand der Vollversion. Neu beginnen?'))return;begin()};$('continueBtn').onclick=()=>begin(true);
$('pause').onclick=()=>{if(flight)return;save();panel('<h2>Pause</h2><p>Bewege dich mit WASD oder dem Joystick. Ziehe über die Landschaft, um die Kamera zu drehen. E oder ◎ aktiviert Objekte.</p><button class="primary" id="resume">Weiterspielen →</button><button id="home">Zum Startbildschirm</button>','pause');$('resume').onclick=play;$('home').onclick=homeScreen};
function openHelp(item){if(mode!=='play')return;if(flight){toast('Du bist gerade im Flug. Die Karte ist nach der Landung wieder verfügbar.');return;}if(typeof item==='string'&&gear[item]){requested=item;guideActive=true;}
const nav=navigation(state,player.position,requested);
panel(`<div class="help-heading"><div><div class="eyebrow">NEXUS / NAVIGATION</div><h2>Übersichtskarte</h2></div><button id="closeHelp" class="map-close" aria-label="Karte schließen">×</button></div><div class="map-layout"><div><canvas id="largeMap" width="800" height="860" aria-label="Karte der gesamten Spielwelt. ${nav?'Nächstes Ziel: '+nav.name+'. ':''}Die Schlucht liegt zwischen West- und Ostufer. Die Jetpack-Plattformen sind am nördlichen Abschnitt markiert."></canvas><div class="map-legend"><span><i class="legend-player">▲</i> Du</span><span><i class="legend-target">●</i> Ziel</span><span><i class="legend-flight">┄</i> Flugstrecke</span></div></div><div class="map-instruction"><div class="eyebrow">DEIN NÄCHSTES ZIEL</div><h3>${nav?nav.name:'Mission abgeschlossen'}</h3><p>${nav?nav.hint:'Du kannst die Welt weiterhin frei erkunden.'}</p>${nav?.via?'<p class="map-via">Zwischenziel: ${nav?.next?.name}</p>':''}<p class="map-note">Die Karte ist nach Norden ausgerichtet. Die weiße Spitze zeigt deine Blickrichtung. Folge der gelben Linie.</p><div class="bonus">★ ${state.secret?'Stern gefunden · 3 Treffer mit vollem Schild':'Geheimversteck · freiwillig'}${state.secret?'':'<p>Scanne die Kiste nordöstlich des Wächters. NOVAs Stern schützt dich bei der Flucht vor einem weiteren Treffer.</p>'}${state.secret||state.finished?'':'<button id="bonusNav">'+(state.bonusRoute?'Zurück zur Hauptmission':'Weg zum Stern anzeigen')+'</button>'}</div></div></div>${nav?`<button id="guideToggle" class="primary">${guideActive?'Wegweiser ausschalten':'Wegweiser einschalten'} <span>${guideActive?'×':'↑'}</span></button>`:''}<button id="backHelp" class="secondary">Zurück zum Spiel</button>`,'help');drawExpeditionMap($('largeMap'),player.position,yaw,nav,state);$('closeHelp').onclick=$('backHelp').onclick=play;if($('bonusNav'))$('bonusNav').onclick=()=>{if(!state.bonusRoute)return detour();state.bonusRoute=false;requested=null;guideActive=true;play()};if(nav)$('guideToggle').onclick=()=>{guideActive=!guideActive;play();toast(guideActive?'Wegweiser aktiviert. Er zeigt das nächste Ziel.':'Wegweiser ausgeschaltet.');};}
$('help').onclick=openHelp;$('openMap').onclick=openHelp;
function stopNovaSpeech(){if(novaUtterance){try{window.speechSynthesis?.cancel();}catch{}novaUtterance=null;}}
function speakNova(text,joy=false){stopNovaSpeech();if(!soundOn||!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=='function')return;try{const voices=window.speechSynthesis.getVoices();const german=voices.find(v=>v.lang.toLowerCase()==='de-de'&&v.localService)||voices.find(v=>v.lang.toLowerCase().startsWith('de'));const u=new window.SpeechSynthesisUtterance(text);u.lang='de-DE';if(german)u.voice=german;u.rate=joy?1.06:.98;u.pitch=joy?1.29:1.14;u.volume=.88;novaUtterance=u;u.onend=u.onerror=()=>{if(novaUtterance===u)novaUtterance=null;};window.speechSynthesis.speak(u);}catch{novaUtterance=null;}}
function closeNova(){clearTimeout(novaTimer);const bubble=$('novaBubble');if(bubble)bubble.hidden=true;stopNovaSpeech();}
function talkNova(inQuiz=false){if(inQuiz){if(mode!=='quiz')return;const advice=novaAdvice({phase:'quiz',index:novaQuizCount++});$('novaQuizText').textContent=advice.text;speakNova(advice.text);return;}if(mode!=='play'||flight)return;const nav=navigation(state,player.position,requested);let index=novaPlayCount++;if(index>0&&novaLastTarget!==null&&nav?.id!==novaLastTarget)index=3;novaLastTarget=nav?.id||null;const advice=!state.secret&&state.owned.nova&&(near?.id==='secret'||nav?.id==='secret'||(state.bot&&state.owned.cell&&index%3===1))?{text:'Im Geheimversteck liegt ein Stern für mich! Scanne die Kiste. Dann hält dein Schild bei der Flucht drei statt zwei Treffer aus. Die Karte zeigt dir den Weg.',map:true}:index%3===0&&index>0&&nav?{text:nav.hint+' Die Karte zeigt dir den Weg.',map:true}:novaAdvice({phase:'play',target:nav?.id,finished:state.finished,index});clearTimeout(novaTimer);$('novaMessage').textContent=advice.text;$('novaMap').hidden=!advice.map;$('novaBubble').hidden=false;speakNova(advice.text);novaTimer=setTimeout(()=>{$('novaBubble').hidden=true;},14000);}
$('novaTalk').onclick=()=>talkNova();$('novaClose').onclick=closeNova;$('novaMap').onclick=openHelp;
function updateGuide(){const g=$('guide');if(!g)return;const nav=guideActive&&mode==='play'&&!flight?navigation(state,player.position,requested):null;g.hidden=!nav;if(!nav)return;const dx=nav.next.x-player.position.x,dz=nav.next.z-player.position.z,dist=nav.distance;$('guideArrow').style.transform=`rotate(${Math.atan2(dx,-dz)+yaw}rad)`;$('guideName').textContent=nav.next.name;$('guideDistance').textContent=near?.id===nav.id?'Du bist am Ziel · Aktion drücken':`${Math.round(dist)} m · Richtung des Pfeils`;}
let time=0;function frame(){requestAnimationFrame(frame);const elapsed=clock.getDelta();let dt=Math.min(.09,elapsed);if(mode==='menu'||document.hidden)return;time+=dt;waterM.uniforms.time.value=time;repCore.rotation.y+=dt;repCore.position.y=1.75+Math.sin(time*2)*.13;holo.rotation.y+=dt*.7;energy.rotation.y+=dt;energy.position.y=6.8+Math.sin(time*1.6)*.18;for(let o of fall){o.position.y-=dt*4;if(o.position.y<.5)o.position.y=11;}
scenery(dt);let moving=false;if(mode==='play'){if(flight){flight.t+=dt/2.5;const t=clamp(flight.t,0,1),s=t*t*(3-2*t);player.position.lerpVectors(flight.from,flight.to,s);player.position.y=Math.sin(t*Math.PI)*4.8;flames.visible=true;if(t>=1){flight=null;flames.visible=false;player.position.y=0;updateObjective();save();}}else{let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x,z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y;let len=Math.hypot(x,z);if(len>.08){if(len>1){x/=len;z/=len;}let dx=x*Math.cos(yaw)+z*Math.sin(yaw),dz=-x*Math.sin(yaw)+z*Math.cos(yaw),speed=keys.has('ShiftLeft')?8.6:5.8;moving=moveBody(player.position,dx*dt*speed,dz*dt*speed,state);let angle=Math.atan2(-dx,-dz);player.rotation.y+=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y))*Math.min(1,dt*12);}
const floor=floorAt(player.position.x,player.position.z,renderer.fallback);
velY-=dt*12;player.position.y=Math.max(floor,player.position.y+velY*dt);
if(player.position.y===floor)velY=0;}
near=null;updatePoints();for(let p of points){if(Math.hypot(player.position.x-p.x,player.position.z-p.z)<p.r){near=p;break;}}highlight();$('interact').hidden=!near||!!flight;if(near){const found=pickup(near.id,state);
 let label=found?gear[found][0]+' finden':near.id==='bot'&&(state.guardAccess||state.bot&&!state.owned.cell&&!state.gridWon&&!state.tower)?'Lichtschloss öffnen':near.id==='secret'?(state.secret?'Stern ansehen':'★ Geheimversteck · Bonus'):mission.options(near.id).length?locations[near.id][2]+' · Item wählen':near.label;$('interact').textContent=label+(matchMedia('(pointer:coarse)').matches?'':' · E');}drawMap();updateGuide();autosave+=dt;if(autosave>5&&!flight){save();autosave=0;}}
walk+=dt*(moving?10.6:2);for(let i=0;i<2;i++){let s=i===0?1:-1;legs[i].l.rotation.x=T.MathUtils.lerp(legs[i].l.rotation.x,moving?s*Math.sin(walk)*.55:0,dt*11);legs[i].shin.rotation.x=T.MathUtils.lerp(legs[i].shin.rotation.x,moving?Math.max(0,-s*Math.sin(walk))*.58:0,dt*11);arms[i].rotation.x=T.MathUtils.lerp(arms[i].rotation.x,moving?-s*Math.sin(walk)*.45:0,dt*11);}body.position.y=1.07+(moving?Math.abs(Math.sin(walk))*.045:Math.sin(time*2)*.012);
if(nova.visible&&mode!=='cinema'&&mode!=='tool'){const gap=camera.aspect<.61?1.03:1.45;tmp.set(player.position.x+gap*Math.cos(yaw)-.25*Math.sin(yaw),player.position.y+1.72+Math.sin(time*3)*.14,player.position.z-gap*Math.sin(yaw)-.25*Math.cos(yaw));nova.position.lerp(tmp,Math.min(1,dt*7));const face=Math.atan2(nova.position.x-camera.position.x,nova.position.z-camera.position.z);nova.rotation.y+=Math.atan2(Math.sin(face-nova.rotation.y),Math.cos(face-nova.rotation.y))*Math.min(1,dt*8);}
if(mode==='menu'){return}
else if(mode==='tool')toolFrame(dt);
else if(mode==='intro'){
 introTime+=dt;const v=Math.min(1,introTime/4.5);capsule.position.y=18*(1-v)**2;camera.position.set(-15-5*v,7+capsule.position.y*.5,20);camTarget.set(-25,capsule.position.y+2,33);if(v===1)startGate()
}else if(mode==='race')runFrame(elapsed);
else if(mode==='cinema')film(dt);
else if(mode==='soar'&&trip){
 const t=Math.min(1,trip.t+=dt/2.5),p=player.position;
 p.lerpVectors(trip.from,trip.to,t*t*(3-2*t));p.y+=3*Math.sin(t*Math.PI);
 camera.position.lerp(desired.set(p.x+5,p.y+5,p.z+9),dt*4);camTarget.lerp(p,dt*6);
 if(t>=1){const done=trip.done;trip=null;done()}
}
else{const inside=player.position.z<-16&&player.position.z>-26&&Math.abs(player.position.x+25)<5.5;
station.children[4].visible=!inside;
let d=inside?2.45:6.7;
if(mode==='play'&&!flight){
 for(let u=.2;u<d;u+=.17){
   const x=player.position.x+Math.sin(yaw)*u,z=player.position.z+Math.cos(yaw)*u;
   if(cameraHit(x,z,1.5+u*.20,state)){d=Math.max(.31,u-.26);break}
 }
}
desired.set(player.position.x+Math.sin(yaw)*d,player.position.y+(inside?2.25:2.22+pitch*3.1),player.position.z+Math.cos(yaw)*d);look.set(player.position.x-Math.sin(yaw)*1.3,player.position.y+1.54,player.position.z-Math.cos(yaw)*1.3);if(d<3.5){
 const blend=1-d/3.5;
 desired.y+=blend*(inside?1.39:2.05);
 look.y-=blend*.55

}
const tight=d<2.6||cameraHit(camera.position.x,camera.position.z,camera.position.y,state)
 ||d<6.7&&Math.hypot(camera.position.x-player.position.x,camera.position.z-player.position.z)>d;
camera.position.lerp(desired,tight?1:Math.min(1,dt*7));
camTarget.lerp(look,tight?1:Math.min(1,dt*9));}camera.lookAt(camTarget);horizon(camera,dusk);
if(['play','tool','race','soar','intro','cinema'].includes(mode)||!$('dialog').hidden&&mode==='quiz'&&time%0.35<dt||mode==='end'&&time%1<dt)renderer.render(scene,camera);}
// Display the actual expedition model in a small, independent studio.
function initStudio(){
 const cv=$('portrait'),studio=new T.Scene(),lens=new T.PerspectiveCamera(32,1,.05,30);
 let brush;
 if(!renderer.fallback){
   const gl=cv.getContext('webgl2',{alpha:true,antialias:true});
   if(gl)brush=new T.WebGLRenderer({canvas:cv,context:gl,alpha:true,antialias:true});
 }
 brush??=new SoftwareRenderer(cv);
 const keyLight=new T.DirectionalLight(0xffeccd,2.4);keyLight.position.set(-3,4,5);
 const rim=new T.DirectionalLight(0x75eaff,3);rim.position.set(1,2,-3);
 studio.add(keyLight,rim,new T.HemisphereLight(0xdfedff,0xb6b8bf,1.9));
 const model=player.clone(true);model.position.set(0,0,0);
 const torso=model.children[player.children.indexOf(body)];
 const tail=torso.children[body.children.indexOf(pony)];
 studio.add(model);
 const base=cyl(dark,0,-.075,0,.78,.095,.78,studio);
 const ring=mesh(new T.TorusGeometry(.74,.017,6,40),cyan,0,-.019,0,1,1,1,studio);
 ring.rotation.x=Math.PI/2;
 let angle=.32;
 function refresh(){
   const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
   brush.setSize(w*2,h*2,false);lens.aspect=w/h;lens.updateProjectionMatrix();
   lens.position.set(0,1.52,Math.max(4.5,3.0/lens.aspect));lens.lookAt(0,1.04,0);
   model.rotation.y=Math.PI+angle;
   const a=$('avatar').value==='a';torso.children[body.children.indexOf(braid)].visible=tail.visible=a;torso.scale.x=a?.91:1.07;
   suitMat.color.set(suits[$('suit').value]);hairMat.color.set($('hair').value);colorSkin.color.set($('skin').value);
   $('callSign').textContent=$('playerName').value.trim()||'Explorer';
   brush.last=0;brush.render(studio,lens)
 }
 for(const id of ['suit','hair','skin','avatar','playerName'])$(id).oninput=$(id).onchange=refresh;
 $('turn').onclick=()=>{angle+=Math.PI/2;refresh()};
 let drag=null;
 cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.021;drag=e.clientX;refresh()}};
 cv.onlostpointercapture=()=>drag=null;
 const observer=new ResizeObserver(()=>{if(mode==='menu')refresh()});observer.observe(cv);
 return ()=>{angle=.32;refresh()}
}
function fillStudio(s){
 if(s){
   for(const k of ['avatar','suit','hair','skin'])if(s[k])$(k).value=s[k];
   $('playerName').value=s.name||''
 }
 refreshStudio()
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false);}window.addEventListener('resize',resize);resize();applyState();const refreshStudio=initStudio();fillStudio(stored());frame();
