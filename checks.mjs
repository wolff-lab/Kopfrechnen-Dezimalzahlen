import {generate, OPS, freshProfile,updateProfile} from './decimal.js';
import {navigation, blocked} from './atlas.js';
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
   assert(!blocked(p.x,p.z)&&!(Math.abs(p.x+25)<6.1&&Math.abs(p.z+21)<5.2),'blocked '+id+' '+JSON.stringify(p));
 }
 throw Error('Stuck at '+JSON.stringify(p)+' towards '+id)
}
walk('rep');s.owned.key=true;walk('lab');s.lab=true;walk('rep');s.owned.blade=s.owned.shield=true;walk('cave');s.cave=true;walk('rep');s.owned.jet=true;walk('launch');
p.x=13;p.z=-16;walk('islands');s.islands=true;walk('bot');s.bot=true;walk('east');s.owned.cell=true;walk('tower');s.tower=true;walk('east');s.owned.nova=true;walk('core');s.finished=true;walk('secret');s.secret=true;assert.equal(navigation(s,p),null);
console.log('20,000 tasks, adaptation and walking routes OK');
const bonus={owned:{},bonusRoute:true};
const west={x:-25,z:5},east={x:20,z:0};
assert.equal(navigation(bonus,west).item,'jet');
bonus.owned.jet=true;
assert.equal(navigation(bonus,west).item,'nova');
bonus.owned.nova=true;
assert.equal(navigation(bonus,west).id,'launch');
assert.equal(navigation(bonus,east).id,'secret');
bonus.secret=true;
assert.equal(navigation(bonus,east).id,'islands');
