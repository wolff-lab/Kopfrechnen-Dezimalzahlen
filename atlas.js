import {blocked,solids} from './terrain.js?v=ridge1';
export const gear={
 key:['Schlüssel','◇','Öffnet die Forschungsstation.'],
 blade:['Energieschwert','⚡','Durchtrennt das Gitter der Kristallhöhle.'],
 shield:['Schutzschild','⬡','Schützt vor Strahlung und Energiewellen.'],
 jet:['Jetpack','⇈','Für die Schlucht und die schwebenden Inseln.'],
 nova:['NOVA-Scanner','◉','Scannt den Wächter, den Kern und das Geheimversteck.'],
 cell:['Energiezelle','▥','Versorgt den Reaktorturm. Wird beim Einbau verbraucht.']
};
export const locations={
 rep:[-25,11,'Replikator West'],lab:[-25,-15,'Forschungsstation'],cave:[-27,-36,'Kristallhöhle'],
 launch:[-11,-16,'Startplattform'],return:[12,-16,'Rückflug'],east:[17,7,'Replikator Ost'],
 islands:[20,-35,'Schwebende Inseln'],bot:[21,31,'Roboteranlage'],tower:[28,-11,'Reaktorturm'],core:[16,-1.25,'NEXUS-Kern'],secret:[31,21,'Geheimversteck'],home:[-25,30,'Landekapsel']
};
export const count=s=>+!!s.lab + +!!s.islands + +!!s.tower;
// Flood from the destination on a half-metre grid, then remove unnecessary turns.
const fields=new Map(),W=85,H=213;
function sight(a,b,s,margin){
 const x=b.x-a.x,z=b.z-a.z,n=Math.ceil(Math.hypot(x,z)*7);
 for(let i=1;i<=n;i++)if(blocked(a.x+x*i/n,a.z+z*i/n,Math.min(margin,i*.019),s))return false;
 return true
}
export function pathTo(id,pos,s){
 const [x,z,name]=sitePoint(id,s),goal={x,z,name};
 if(sight(pos,goal,s,.12))return [goal];
 const ox=x<0?-49:9,key=id+":"+z+":"+Number(!!s.lab)+Number(!!s.cave);
 const at=(i,j)=>j*W+i;
 const ix=p=>Math.round((p.x-ox)*2),iz=p=>Math.round((p.z+53)*2);
 const point=k=>({x:ox+(k%W)*.5,z:Math.floor(k/W)*.5-53,name:'Weg zum Ziel'});
 if(!fields.has(key)){
  const prev=new Int32Array(W*H).fill(-1),q=new Int32Array(W*H);
  for(let k=0;k<prev.length;k++){
   const p=point(k);if(blocked(p.x,p.z,.12,s))prev[k]=-2
  }
  let read=0,end=1;
  q[0]=at(ix(goal),iz(goal));prev[q[0]]=q[0];
  const dirs=[1,-1,W,-W,W-1,W+1,1-W,-1-W];
  while(read<end){
   const src=q[read++];
   for(const step of dirs){
    const dst=src+step;
    if(prev[dst]!==-1||Math.abs(src%W-dst%W)>1)continue;
    if(Math.abs(step)!==1&&Math.abs(step)!==W){
     const u=point(src),v=point(dst);
     if(blocked((u.x+v.x)/2,(u.z+v.z)/2,.12,s))continue
    }
    prev[dst]=src;q[end++]=dst
   }
  }
  if(fields.size>=6)fields.delete(fields.keys().next().value);
  fields.set(key,prev)
 }
 const prev=fields.get(key);
 let k=-1;
 for(let r=0;r<=10&&k<0;r++)for(let j=-r;j<=r&&k<0;j++)for(let i=-r;i<=r;i++){
  if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
  const t=at(ix(pos)+i,iz(pos)+j);
  if(prev[t]>=0&&sight(pos,point(t),s,.005)){k=t;break}
 }
 if(k<0)return [goal];
 const turns=[];
 while(prev[k]!==k){turns.push(point(k));k=prev[k]}
 turns.push(goal);
 const route=[];let from=pos;
 for(let i=0;i<turns.length;){
  let j=i;
  while(j+1<turns.length&&sight(from,turns[j+1],s,.075))j++;
  from=turns[j];route.push(from);i=j+1
 }
 return route
}
export const starterGear=['key','shield'];
export const findAt={lab:'blade',cave:'jet',islands:'nova',bot:'cell'};
export const sources={
 key:'Am Replikator findest du den Schlüssel.',
 shield:'Am Replikator findest du den Schutzschild.',
 blade:'Das Energieschwert wartet im Inneren der Forschungsstation.',
 jet:'Das Jetpack liegt hinter dem Gitter der Kristallhöhle.',
 nova:'Der NOVA-Scanner wartet auf der höchsten schwebenden Insel.',
 cell:'Die Energiezelle bekommst du beim Roboterwächter. Löse dort das Lichträtsel.'
};
export function pickup(id,s){
 const k=findAt[id];
 return k&&s[id]&&!s.owned[k]&&(k!=='cell'||s.gridWon)?k:null
}
export function sitePoint(id,s){
 const item=s.owned&&pickup(id,s);
 if(item==='blade')return [-25,-21.5,gear[item][0]];
 if(item==='jet')return [-27,-41,gear[item][0]];
 if(item)return [...locations[id].slice(0,2),gear[item][0]];
 return locations[id]
}
export function navigation(s,pos,requested){
 const e=pos.x>0,g=s.owned;
 function dest(id,hint,item){
   const [x,z,name]=sitePoint(id,s),route=pathTo(id,pos,s),next=route[0];
   return {id,name,x,z,next,hint,item,route,via:route.length>1,distance:Math.hypot(next.x-pos.x,next.z-pos.z)};
 }
 function supply(k){
  return dest(e?'east':'rep','Wähle am Replikator „'+gear[k][0]+'“ und löse drei Aufgaben.',k)
 }
 const across=()=>dest('launch','Gehe zum leuchtenden Kreis östlich der Forschungsstation. Starte dort mit dem Jetpack zum Ostufer.');
 const back=()=>dest('return','Fliege zum Westufer zurück. Dort fehlt dir noch ein Fund.');
 function sword(){
  if(!s.lab&&!g.key)return supply('key');
  if(e)return back();
  if(!s.lab)return dest('lab','Öffne die Forschungsstation am Südeingang mit dem Schlüssel und löse den Zeichencode.');
  return dest('lab','Gehe durch die offene Tür zum leuchtenden Schwert vor dem Pult. Tippe auf „Energieschwert finden“.','blade')
 }
 function jetpack(){
  if(!s.cave&&!g.shield)return supply('shield');
  if(!s.cave&&!g.blade)return sword();
  if(e)return back();
  if(!s.cave)return dest('cave','Gehe zum violetten Höhleneingang. Aktiviere erst den Schild und durchtrenne dann mit dem Schwert das Gitter.');
  return dest('cave','Gehe in die Höhle zum goldenen Ring. Dort kannst du das Jetpack aktivieren.','jet')
 }
 function scanner(){
  if(!g.jet)return jetpack();
  if(!e)return across();
  if(!s.islands)return dest('islands','Starte am Inselhafen im Norden und steuere gegen den Wind. Auf der höchsten Insel findest du den NOVA-Scanner.');
  return dest('islands','NOVA hat deinen Scanner zum Inselhafen gebracht. Aktiviere ihn am Leuchtring.','nova')
 }
 function battery(){
  if(!g.nova)return scanner();
  if(!e)return g.jet?across():jetpack();
  if(pickup('bot',s))return dest('bot','Die Sperre ist offen. Lade die Energiezelle vor dem Wächter mit drei richtigen Lösungen auf.','cell');
  return dest('bot',s.guardAccess||s.bot?'Öffne das Schaltfeld beim Wächter. Bringe alle neun Felder zum Leuchten.':'Scanne den Wächter im Süden oder nutze dein Schwert. Löse dann sein Lichträtsel für die Energiezelle.')
 }
 if(requested&&gear[requested]&&!g[requested]){
  if(starterGear.includes(requested))return supply(requested);
  return ({blade:sword,jet:jetpack,nova:scanner,cell:battery})[requested]()
 }
 if(s.finished&&s.secret)return null;
 if((s.bonusRoute||s.finished)&&!s.secret){
  if(!g.nova)return scanner();
  if(!e)return g.jet?across():jetpack();
  return dest('secret','Scanne die Kiste mit NOVA. Der goldene Stern fängt bei der Flucht einen zusätzlichen Treffer ab.')
 }
 if(!s.lab&&!g.key)return supply('key');
 if(!s.cave&&!g.shield)return supply('shield');
 if(!s.lab||!g.blade&&!s.cave)return sword();
 if(!s.cave||!g.jet)return jetpack();
 if(!e)return across();
 if(!s.islands||!g.nova)return scanner();
 if(!s.bot||(!g.cell&&!s.tower))return battery();
 if(!s.tower)return dest('tower','Setze die Zelle am Turm ein und verbinde die drei Leitungen.');
 return dest('core','Alle drei Module sind bereit. Gehe zum goldenen Ring am Ostufer und starte das Finale.')
}
export function drawExpeditionMap(c,pos,heading,nav,s){
 const ctx=c.getContext('2d'), w=c.width,h=c.height;
 ctx.save();ctx.scale(w/400,h/430);ctx.fillStyle='#102933';ctx.fillRect(0,0,400,430);
 const x=v=>198+v*3.65,y=v=>215+v*3.6;
 const line=(a,b,d,f,color,width=2)=>{ctx.beginPath();ctx.moveTo(x(a),y(b));ctx.lineTo(x(d),y(f));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
 for(let i=0;i<2;i++){let left=i?9:-50;ctx.fillStyle=i?'#244647':'#254a41';ctx.fillRect(x(left),y(-55),42*3.65,396)}
 for(const o of solids){
  if(o.gate&&s[o.gate])continue;
  ctx.fillStyle=o.h>4?'#0c292bb8':'#122e32a6';
  if(o.r){ctx.beginPath();ctx.arc(x(o.x),y(o.z),o.r*3.65,0,Math.PI*2);ctx.fill()}
  else ctx.fillRect(x(o.x-o.w),y(o.z-o.d),7.3*o.w,7.2*o.d)
 }
 for(let j=-50;j<=50;j+=10){line(-50,j,50,j,'#78c9be19',1);line(j,-55,j,55,'#78c9be19',1)}
 for(const a of [[-25,33,-25,-14],[-25,-14,-11,-16],[-16,-14,-16,-35],[-16,-35,-27,-36],[12,-16,20,-35],[12,-16,28,-12],[16,-16,17,7],[17,7,21,31]])line(...a,'#729897',4);
 ctx.setLineDash([4,4]);line(-11,-16,12,-16,'#7beeff');
 if(nav){let prev=pos;for(const p of nav.route){line(prev.x,prev.z,p.x,p.z,'#ffde84');prev=p}}
 ctx.setLineDash([]);ctx.font='bold 12px system-ui';ctx.textAlign='center';
 function label(t,a,b,color='#d1eaec'){ctx.strokeStyle='#08202b';ctx.lineWidth=4;ctx.strokeText(t,a,b);ctx.fillStyle=color;ctx.fillText(t,a,b)}
 label('WEST',88,34);label('OST',305,34);label('↑ N',375,19);
 ctx.save();ctx.translate(198,288);ctx.rotate(-Math.PI/2);label('ENERGIESCHLUCHT',0,4,'#86d7ed');ctx.restore();
 const offsets={rep:[0,20],lab:[-16,-23],launch:[3,24],return:[-1,-19],tower:[30,18],east:[23,21],islands:[30,-16],bot:[15,22],cave:[0,-16],core:[34,17],secret:[18,-14],home:[0,20]};
 for(const id of Object.keys(locations)){
   const [a,b,n]=sitePoint(id,s);
   const active=id===nav?.id,px=x(a),py=y(b),[dx,dy]=offsets[id],color=active?'#ffe285':pickup(id,s)?'#ffa84e':s[id]===true?'#7bffb5':'#d7f0f3';
   ctx.beginPath();ctx.arc(px,py,active?10:4,0,7);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#112930';ctx.lineWidth=2;ctx.stroke();
   label(id==='launch'?'START':id==='secret'?'★ Versteck':n,px+dx,py+dy,color);
 }
 ctx.translate(x(pos.x),y(pos.z));ctx.rotate(-heading);ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,7);ctx.lineTo(0,4);ctx.lineTo(-7,7);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();ctx.stroke();ctx.restore()
}
