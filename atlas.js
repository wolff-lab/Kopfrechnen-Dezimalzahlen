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
 islands:[20,-35,'Schwebende Inseln'],bot:[21,31,'Roboteranlage'],tower:[28,-11.5,'Reaktorturm'],core:[16,-2,'NEXUS-Kern'],secret:[31,21,'Geheimversteck'],home:[-25,30,'Landekapsel']
};
export const count=s=>+!!s.lab + +!!s.islands + +!!s.tower;
// Plan paths on the same banks and around the same buildings as the movement code.
const banks=[[-25,8,2.05],[-25,33,2.05],[-27,-41,3.8],[17,4,2.05],[16,-5,2.8],[21,35,2.4],[28,-16,3.65],[31,19,1.15]];
export function blocked(x,z,pad=0){
 for(const [a,b,r] of banks)if((x-a)**2+(z-b)**2<(r+pad)**2)return true;
 return false
}
const graphs=new Map();
function pathTo(id,pos){
 const [x,z,name]=locations[id],goal={x,z,name};
 const west=x<0;
 const inside=p=>west&&Math.abs(p.x+25)<6.1&&Math.abs(p.z+21)<5.2;
 if(inside(pos)){
   const exit={x:-25,z:-14.8,name:'Ausgang der Station'};
   return Math.abs(pos.x+25)>1.1&&pos.z<-17?[{x:-25,z:-18.5,name:'Zur Mitte der Station'},exit,goal]:[exit,goal]
 }
 function clear(a,b){
   const dx=b.x-a.x,dz=b.z-a.z,steps=Math.ceil(Math.hypot(dx,dz)*3);
   for(let j=1;j<=steps;j++){
     const px=a.x+dx*j/steps,pz=a.z+dz*j/steps,pad=Math.min(.36,j*.032);
     if(blocked(px,pz,pad)||west&&Math.abs(px+25)<6.1+pad&&Math.abs(pz+21)<5.2+pad)return false
   }return true
 }
 if(clear(pos,goal))return [goal];
 if(!graphs.has(id)){
   const points=[goal];
   if(west)for(const a of [-32.5,-17.5])for(const b of [-27.5,-14.5])points.push({x:a,z:b,name:'Um die Station herum'});
   for(const [a,b,r] of banks)if((a<0)===west)for(let k=0;k<8;k++){
     const p={x:a+(r+1.25)*Math.sin(k*Math.PI/4),z:b+(r+1.25)*Math.cos(k*Math.PI/4),name:'Weg zum Ziel'};
     if(!inside(p)&&!blocked(p.x,p.z,.4))points.push(p)
   }
   goal.cost=0;const todo=new Set(points);
   while(todo.size){
     let best;for(const p of todo)if(p.cost!=null&&(!best||p.cost<best.cost))best=p;
     if(!best)break;todo.delete(best);
     for(const p of todo){
       const cost=best.cost+Math.hypot(p.x-best.x,p.z-best.z);
       if((p.cost==null||cost<p.cost)&&clear(p,best)){p.cost=cost;p.after=best}
     }
   }
   graphs.set(id,points.filter(p=>p.after))
 }
 const options=graphs.get(id).map(p=>[p,Math.hypot(p.x-pos.x,p.z-pos.z)]).sort(([a,u],[b,v])=>a.cost+u-b.cost-v);
 let first=options.find(([p,d])=>d>.35&&clear(pos,p))?.[0];
 const route=[];while(first){route.push(first);first=first.after}
 return route.length?route:[goal]
}
export function navigation(s,pos,requested){
 const e=pos.x>0,g=s.owned;
 function dest(id,hint,item){
   const [x,z,name]=locations[id],route=pathTo(id,pos),next=route[0];
   return {id,name,x,z,next,hint,item,route,via:route.length>1,distance:Math.hypot(next.x-pos.x,next.z-pos.z)};
 }
 function make(item){return dest(e?'east':'rep','Stelle am Replikator '+({key:'den Schlüssel',blade:'das Energieschwert',jet:'das Jetpack',nova:'den NOVA-Scanner',shield:'den Schutzschild',cell:'eine Energiezelle'})[item]+' her. Löse dafür drei Aufgaben.',item);}
 if(requested&&gear[requested]&&!g[requested])return make(requested);
 if(s.finished&&s.secret)return null;
 if((s.bonusRoute||s.finished)&&!s.secret){
   if(!e&&!g.jet)return make('jet');
   if(!g.nova)return make('nova');
   if(!e)return dest('launch','Fliege zum Ostufer, um den Stern für NOVA zu finden.');
   return dest('secret','Scanne die Kiste mit NOVA. Der goldene Stern fängt bei der Flucht einen zusätzlichen Treffer ab.');
 }
 if(!e){
   if(!s.lab&&!g.key)return make('key');
   if(!s.lab)return dest('lab','Öffne die Station am Südeingang und rekonstruiere das Signal.');
   if(!s.cave&&!g.blade)return make('blade');
   if(!s.cave&&!g.shield)return make('shield');
   if(!s.cave)return dest('cave','Gehe östlich um die Station herum zum violetten Höhleneingang. Tippe unten zuerst auf den Schild, dann auf das Schwert.');
   if(!g.jet)return make('jet');
   return dest('launch','Gehe zum leuchtenden Kreis direkt östlich der Forschungsstation. Wähle dort „Jetpack starten“.');
 }
 if(!s.islands)return dest('islands','Starte am Inselhafen im Norden. Steuere beim Absprung gegen den Wind.');
 if(!s.bot&&!g.nova&&!g.blade)return make('nova');
 if(!s.bot)return dest('bot','Deaktiviere den Wächter im Süden. Nutze das Schwert oder NOVAs Scanner.');
 if(!s.lab||!s.cave)return dest('return','Fliege zum Westufer zurück. Dort fehlen dir noch Forschungsdaten oder der Kristall.');
 if(!s.tower&&!g.cell)return make('cell');
 if(!s.tower)return dest('tower','Setze die Zelle am Turm ein und verbinde die drei Leitungen.');
 if(!g.nova)return make('nova');
 if(!s.finished)return dest('core','Alle drei Module sind bereit. Gehe zum goldenen Ring am Ostufer und starte das Finale.');
 return dest('secret','Freiwilliger Fund nach dem Sieg. Lass NOVA den Behälter öffnen.');
}
export function drawExpeditionMap(c,pos,heading,nav,s){
 const ctx=c.getContext('2d'), w=c.width,h=c.height;
 ctx.save();ctx.scale(w/400,h/430);ctx.fillStyle='#102933';ctx.fillRect(0,0,400,430);
 const x=v=>198+v*3.65,y=v=>215+v*3.6;
 const line=(a,b,d,f,color,width=2)=>{ctx.beginPath();ctx.moveTo(x(a),y(b));ctx.lineTo(x(d),y(f));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
 for(let i=0;i<2;i++){let left=i?9:-50;ctx.fillStyle=i?'#244647':'#254a41';ctx.fillRect(x(left),y(-55),42*3.65,396)}
 for(let j=-50;j<=50;j+=10){line(-50,j,50,j,'#78c9be19',1);line(j,-55,j,55,'#78c9be19',1)}
 for(const a of [[-25,33,-25,-14],[-25,-14,-11,-16],[-16,-14,-16,-35],[-16,-35,-27,-36],[12,-16,20,-35],[12,-16,28,-12],[16,-16,17,7],[17,7,21,31]])line(...a,'#729897',4);
 ctx.setLineDash([4,4]);line(-11,-16,12,-16,'#7beeff');
 if(nav){let prev=pos;for(const p of nav.route){line(prev.x,prev.z,p.x,p.z,'#ffde84');prev=p}}
 ctx.setLineDash([]);ctx.font='bold 12px system-ui';ctx.textAlign='center';
 function label(t,a,b,color='#d1eaec'){ctx.strokeStyle='#08202b';ctx.lineWidth=4;ctx.strokeText(t,a,b);ctx.fillStyle=color;ctx.fillText(t,a,b)}
 label('WEST',88,34);label('OST',305,34);label('↑ N',375,19);
 ctx.save();ctx.translate(198,288);ctx.rotate(-Math.PI/2);label('ENERGIESCHLUCHT',0,4,'#86d7ed');ctx.restore();
 const offsets={rep:[0,20],lab:[-16,-23],launch:[3,24],return:[-1,-19],tower:[30,18],east:[23,21],islands:[30,-16],bot:[15,22],cave:[0,-16],core:[34,17],secret:[18,-14],home:[0,20]};
 for(const [id,[a,b,n]] of Object.entries(locations)){
   const active=id===nav?.id,px=x(a),py=y(b),[dx,dy]=offsets[id],color=active?'#ffe285':s[id]===true?'#7bffb5':'#d7f0f3';
   ctx.beginPath();ctx.arc(px,py,active?10:4,0,7);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#112930';ctx.lineWidth=2;ctx.stroke();
   label(id==='launch'?'START':id==='secret'?'★ Versteck':n,px+dx,py+dy,color);
 }
 ctx.translate(x(pos.x),y(pos.z));ctx.rotate(-heading);ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,7);ctx.lineTo(0,4);ctx.lineTo(-7,7);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();ctx.stroke();ctx.restore()
}
