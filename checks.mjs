import {generate, OPS, freshProfile,updateProfile} from './decimal.js';
import {blocked} from './terrain.js?v=ridge1';
import {navigation, pathTo, pickup, starterGear, sitePoint} from './atlas.js';
import assert from 'node:assert/strict';
for(const op of OPS) for(let level=1;level<=5;level++)for(let i=0;i<1000;i++){
 const {a,b,c,opts}=generate(op,level);
 assert.equal(new Set(opts).size,4);
 assert(opts.includes(c));
 assert(Math.abs(c-({'+':a+b,'−':a-b,'·':a*b,':':a/b})[op])<1e-8);
 assert(!Number.isInteger(a)||!Number.isInteger(b));
}
const profile=freshProfile();
for(let i=0;i<4;i++)updateProfile(profile,'+',true,2);
assert.equal(profile['+'].level,2);assert.equal(profile[':'].level,1);
for(let i=0;i<2;i++){updateProfile(profile,'+',false,7);updateProfile(profile,'+',true,9,true)}
assert.equal(profile['+'].level,1);
const s={owned:{}},p={x:-25,z:24};
function walk(id){
 for(let i=0;i<650;i++){
   const nav=navigation(s,p);assert.equal(nav.id,id);
   if(Math.hypot(p.x-nav.x,p.z-nav.z)<2.5)return;
   const d=Math.min(.18,nav.distance)/nav.distance;
   p.x+=(nav.next.x-p.x)*d;p.z+=(nav.next.z-p.z)*d;
   assert(!blocked(p.x,p.z,0,s),'blocked '+id+' '+JSON.stringify(p));
 }
 throw Error('Stuck at '+JSON.stringify(p)+' towards '+id)
}
assert.deepEqual(starterGear,['key','shield']);
for(const id of ['lab','cave','islands','bot'])assert(!pickup(id,s));
walk('rep');s.owned.key=true;walk('rep');s.owned.shield=true;
walk('lab');s.lab=true;assert.equal(pickup('lab',s),'blade');walk('lab');s.owned.blade=true;
walk('cave');s.cave=true;assert.equal(pickup('cave',s),'jet');walk('cave');s.owned.jet=true;walk('launch');
p.x=13;p.z=-16;walk('islands');s.islands=true;assert.equal(pickup('islands',s),'nova');
walk('islands');s.owned.nova=true;walk('bot');s.guardAccess=true;assert(!pickup('bot',s));
s.bot=true;assert(!pickup('bot',s));s.gridWon=true;assert.equal(pickup('bot',s),'cell');walk('bot');
s.owned.cell=true;assert(!pickup('bot',s));walk('tower');s.tower=true;walk('core');s.finished=true;walk('secret');s.secret=true;
assert.equal(navigation(s,p),null);
console.log('20,000 tasks, adaptation and walking routes OK');
const bonus={owned:{},bonusRoute:true};
const west={x:-25,z:5},east={x:20,z:0};
assert.equal(navigation(bonus,west).item,'shield');
bonus.owned.jet=true;
assert.equal(navigation(bonus,west).id,'launch');
assert.equal(navigation(bonus,east).id,'islands');
bonus.owned.nova=true;
assert.equal(navigation(bonus,east).id,'secret');
bonus.secret=true;
assert.equal(navigation(bonus,east).id,'east');
const old={owned:{key:true,shield:true,blade:true,jet:true,nova:true},lab:true,cave:true,islands:true,bot:true};
assert.equal(navigation(old,east).id,'bot');
assert.equal(navigation({owned:{}},west,'cell').id,'rep');
assert.equal(navigation({lab:true,owned:{key:true,shield:true}},west,'blade').z,-21.5);
assert.equal(navigation({lab:true,cave:true,owned:{key:true,shield:true,blade:true}},west,'jet').z,-41);
import {allOn,toggleLights,lightHint,startBoard} from './guardian.js';
assert.equal(toggleLights(0,0),11);assert.equal(toggleLights(0,4),186);
for(let start=0;start<512;start++){
 let board=start;
 for(let n=lightHint(start).depth;n>0;n--){
  board=toggleLights(board,lightHint(board).press);
  assert.equal(lightHint(board).depth,n-1)
 }
 assert.equal(board,allOn);
 assert.equal(lightHint(startBoard()).depth,5)
}
console.log('Guardian puzzle hints verified for all 512 patterns');
import {retryTitle,chargeTitle,flightStatus,earnFlight,takeOff,ignite,flightStep} from './finale.js';
for(const secret of [true,false]){
 const f={secret};
 const first=takeOff(f,false);
 assert.equal(first.capacity,secret?3:2);
 assert(flightStep(first,13)<91);
 assert.equal(flightStep(first,1),0);
 assert.equal(takeOff(JSON.parse(JSON.stringify(f)),true),null);
 earnFlight(f,retryTitle);
 const bare=takeOff(f,true);
 assert.equal(bare.capacity,0);
 assert(flightStep(bare,18)>=91);
 earnFlight(f,retryTitle);
 earnFlight(f,chargeTitle);
 const charged=takeOff(f,false);
 assert.equal(charged.capacity,secret?3:2);
 const start=flightStep(charged,5);
 assert(ignite(charged));
 assert(!ignite(charged));
 assert(start+flightStep(charged,8)>91);
 assert.equal(takeOff(f,false),null);
}
assert(flightStatus({finished:true}).locked);
assert.equal(flightStatus({finished:true,secret:true}).capacity,0);

import {moveBody, safePlace, solids, posts, flora, crystals} from './terrain.js?v=ridge1';
import {locations} from './atlas.js';
for(const o of solids)assert(blocked(o.x,o.z),'Missing collision at '+JSON.stringify(o));
for(const [x,z] of posts)assert(blocked(x,z));
for(const prop of [...flora,...crystals])assert(blocked(prop.x,prop.z));
for(const [x,z] of Object.values(locations))assert(!blocked(x,z,.12));
function approach(x,z,dx,dz,flags={}){
 const p={x,z};assert(!blocked(x,z,0,flags));
 moveBody(p,dx,dz,flags);assert(!blocked(p.x,p.z,0,flags));return p
}
assert(approach(-25,24,0,-24).z>10.6);
assert(approach(-25,-14,0,-10).z> -16);
assert(approach(-25,-14,0,-12,{lab:true}).z< -22);
assert(approach(-25,-14,0,-12,{lab:true}).z> -23);
assert(approach(-27,-36,0,-7).z> -39);
assert(approach(-27,-36,0,-7,{cave:true}).z< -41);
assert(approach(-28.1,21,0,-8).z>18);
assert(approach(-32.5,20,0,-7).z>17);
assert(approach(31,22,0,-6).z>20);
assert(approach(-11,-16,33,0).x< -8);
let routeCount=0;
for(const flags of [{},{lab:true,cave:true}]){
 for(const [id,[x,z]] of Object.entries(locations)){
  if(x>0&&flags.lab)continue;
  for(const [a,b] of [...Object.values(locations),[-24,-22],[-32,-32],[-42,33],[-14,-35],[32,26],[28,-30],[23,7],[15,11]]){
   if(a*x<=0)continue;
   const player={x:a,z:b};safePlace(player,flags);routeCount++;
   for(let i=0;i<850&&Math.hypot(player.x-x,player.z-z)>=.45;i++){
    const pt=pathTo(id,player,flags)[0],dx=pt.x-player.x,dz=pt.z-player.z;
    const r=Math.min(1,.21/Math.hypot(dx,dz));
    assert(moveBody(player,dx*r,dz*r,flags),'Stuck on route to '+id+' '+JSON.stringify(player));
    assert(!blocked(player.x,player.z,0,flags))
   }
   assert(Math.hypot(player.x-x,player.z-z)<.45,'Unreachable '+id)
  }
 }
}
console.log(routeCount+' paths, gates and collision checks OK');
