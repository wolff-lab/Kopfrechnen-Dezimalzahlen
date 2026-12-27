import {gear,count,navigation,locations} from './atlas.js?v=ridge1';
const action=(id,label)=>'<button class="primary" id="'+id+'">'+label+' <span>→</span></button>';
// Independent activities share a checkpoint and can be retried without losing equipment.
export function expedition(api){
 const {$,panel,play,save,toast,beginQuiz,launch,travel,finish,fx,goMap,sceneUpdate,get}=api;
 const S=()=>get().state;
 function modal(title,body,init){
  panel('<div class="eyebrow">NEXUS / EXPEDITION</div><h2>'+title+'</h2>'+body+'<button class="close" id="leave">Zurück zur Spielwelt</button>','activity');
  $('leave').onclick=play;init?.()
 }
 function need(id){modal(gear[id][0]+' fehlt','<p>'+gear[id][2]+' Du kannst die Ausrüstung an beiden Replikatoren herstellen.</p>'+action('locate','Karte öffnen'),()=>{$('locate').onclick=()=>goMap(id)})}
 function reward(id,desc){
  const s=S();s[id]=true;if(id==='tower'){s.spent=true}save();sceneUpdate();
  const title={lab:'Modul des Wissens',islands:'Modul des Himmels',tower:'Modul der Energie',bot:'Wächter deaktiviert',cave:'Kristall gesichert',secret:'Goldener Stern gefunden'}[id];
  const next=navigation(s,get().pos);panel('<div class="eyebrow">ERFOLG · '+count(s)+' / 3 MODULE</div><div class="gem">◆</div><h2>'+title+'</h2><p>'+desc+'</p>'+(next?'<p class="feedback">Weiter zu '+next.name+'</p>':'')+action('proceed','Weiter erkunden')+(id==='secret'&&s.finished?action('replay','Neuen Flug freischalten'):''),'reward');api.celebrate(id);$('proceed').onclick=play;if(id==='secret'&&s.finished)$('replay').onclick=api.replay;
 }
 function sequence(title,intro,code,done){
  let index=0,seen=true;
  const symbols=['◉','▲','◆','✦'];
  modal(title,'<p>'+intro+'</p><div id="pattern" class="pattern"></div><div class="pads">'+symbols.map((v,i)=>'<button data-pad="'+i+'">'+v+'</button>').join('')+'</div><p id="signal" role="status">Präge dir die Zeichen ein. Beim ersten Tippen verschwinden sie.</p><button id="review">Noch einmal ansehen</button>',()=>{
   function draw(){ $('pattern').innerHTML=code.map((v,i)=>'<b class="'+(i<index?'lit':'')+'">'+(seen||i<index?symbols[v]:'·')+'</b>').join('') }
   draw();$('review').onclick=()=>{seen=true;draw()};
   document.querySelectorAll('[data-pad]').forEach(b=>b.onclick=()=>{
    if(+b.dataset.pad!==code[index]){seen=true;$('signal').textContent='Schau dir das nächste Zeichen noch einmal an. Dein Fortschritt bleibt erhalten.';fx(false)}
    else{index++;seen=false;fx(true);$('signal').textContent='Signal '+index+' von '+code.length;if(index===code.length)return done()}draw()
   })
  })
 }
 function pulse(title,desc,done){
   let hits=0,attempt=0;
   modal(title,'<p>'+desc+' Tippe dreimal, wenn der weiße Strich im grünen Feld ist.</p><div class="track"><div id="zone"></div><i id="needle"></i></div>'+action('pulse','Jetzt!')+'<p id="hits" role="status">0 von 3 Treffern</p>',()=>{
     const needle=$('needle'),zone=$('zone'),start=performance.now();let p=0;
     function tick(now){if($('needle')!==needle||!needle.isConnected)return;p=50+47*Math.sin((now-start)/820);needle.style.left=p+'%';requestAnimationFrame(tick)}
     requestAnimationFrame(tick);$('pulse').onclick=()=>{
      if(Math.abs(p-50)<=16+attempt*4){hits++;fx(true);if(hits===3)return done();$('hits').textContent=hits+' von 3 Treffern';$('pulse').disabled=true;const btn=$('pulse');setTimeout(()=>btn.disabled=false,650)}
      else{fx(false);attempt=Math.min(7,attempt+1);zone.style.inset='0 '+(34-attempt*4)+'%';$('hits').textContent='Noch einmal! Das grüne Feld wird größer.'}
     }
   })
 }
 function circuit(title,desc,done){
  let a=[1,3,2];const angles=['↑','→','↓','←'];
  modal(title,'<p>'+desc+' Drehe die drei Pfeile so, dass der Strom von links nach rechts fließt.</p><div class="circuit">+ '+a.map((v,i)=>'<button data-turn="'+i+'">'+angles[v]+'</button>').join('')+' −</div>'+action('link','Strom einschalten')+'<p id="linkMsg" role="status"></p>',()=>{
    document.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{const i=+b.dataset.turn;a[i]=(a[i]+1)%4;b.textContent=angles[a[i]]});
    $('link').onclick=()=>{if(a.every(v=>v===1))return done();$('linkMsg').textContent='Die Verbindung ist noch offen. Jeder Pfeil soll nach rechts zeigen.';fx(false)}
  })
 }
 function equipment(){
  const s=S(),next=navigation(s,get().pos);
  panel('<div class="eyebrow">REPLIKATOR</div><h2>Ausrüstung</h2><p>Drei richtige Lösungen pro Gegenstand. Wähle frei.</p><div class="gear-grid">'+Object.entries(gear).map(([k,[name,icon,desc]])=>'<button class="item '+(next?.item===k?'priority':'')+'" data-item="'+k+'" '+(s.owned[k]?'disabled':'')+'><b>'+icon+'</b><span>'+name+(s.owned[k]?' ✓':next?.item===k?' · Tipp':'')+'<small>'+((k==='cell'&&s.spent)?'Im Turm eingebaut':desc)+'</small></span></button>').join('')+'</div><button id="closeRep" class="close">Zurück zur Spielwelt</button>','rep');
  $('closeRep').onclick=play;
  document.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const k=b.dataset.item;if(s.owned[k])return;beginQuiz(gear[k][0],'Aktiviere den Replikator.',()=>{s.owned[k]=true;play();toast(gear[k][0]+' erhalten! Tippe am Einsatzort unten auf das leuchtende Symbol.')})})
 }
 let armed=false;
 function options(id){
   const s=S();
   if(s[id]===true)return [];
   if(id==='core'&&(s.finished||count(s)<3))return [];
   if(id==='tower'&&(!s.bot||!s.cave))return [];
   return ({lab:['key'],cave:[armed?'blade':'shield'],bot:['nova','blade'],tower:['cell'],secret:['nova'],core:['nova'],launch:['jet'],return:['jet'],islands:['jet']})[id]||[]
 }
 function label(id,item){
   return ({lab:'Schlüssel einsetzen',cave:armed?'Gitter mit Schwert öffnen':'Schutzschild aktivieren',bot:item==='nova'?'Wächter scannen':'Schwert einsetzen',tower:'Energiezelle einsetzen',secret:'Versteck scannen',core:'Kern mit NOVA scannen',launch:'Jetpack starten',return:'Mit Jetpack zurückfliegen',islands:'Inselflug mit Jetpack starten'})[id]
 }
 function use(id,item){
  const s=S(),g=s.owned;
  if(id==='rep'||id==='east')return equipment();
  if(id==='home')return toast('Hier ist unsere Landekapsel. NOVA kennt das nächste Ziel.');
  if(id==='core'&&s.finished)return api.end();
  if(id==='core'&&count(s)<3)return modal('NEXUS-Kern','<p>Finde alle drei Energiemodule. Du hast '+count(s)+' von 3.</p>'+action('mapNext','Nächstes Ziel zeigen'),()=>{$('mapNext').onclick=()=>goMap()});
  if(id==='secret'&&s.secret)return modal('NOVAs goldener Stern','<p>Die Kiste ist offen. Der Stern schwebt über NOVA. Er verstärkt den Schild bei der Flucht von zwei auf drei Treffer.</p>'+(s.finished?action('replay','Neuen Flug freischalten'):''),()=>{if(s.finished)$('replay').onclick=api.replay});
  if(s[id]===true)return toast('Bereits abgeschlossen. Öffne die Karte für dein nächstes Ziel.');
  if(id==='tower'&&(!s.bot||!s.cave))return toast(!s.bot?'Deaktiviere zuerst den Wächter in der Roboteranlage.':'Du brauchst den Kristall aus der Höhle am Westufer.');
  const available=options(id);
  if(!item){
    if(available.length===1&&!g[available[0]]&&id!=='secret')return need(available[0]);
    const tips={
     lab:'Die Tür ist verriegelt. Benutze den Schlüssel, um die Daten der Station abzurufen.',
     cave:armed?'Der Schild hält. Durchtrenne jetzt das Gitter.':'Die Höhle steht unter Strom. Schalte erst den Schild ein und durchtrenne dann mit dem Schwert das Gitter.',
     bot:'Wähle, wie du die Patrouille überwindest.',
     secret:'Die erste Expedition hat hier einen goldenen Stern für NOVA versteckt. Scanne die Kiste und löse den Zeichencode. Dein Schild hält bei der Flucht dann drei statt zwei Treffer aus. Dieser Fund ist freiwillig.',
     core:'Die drei Module sind bereit. Lass NOVA den Funkspruch entschlüsseln.',
     tower:'Der Turm braucht Strom. Setze die Zelle ein und schließe danach die Leitungen an.',
     islands:'Starte mit dem Jetpack. Achte beim Flug auf die Windrichtung.',
     launch:'Fliege mit dem Jetpack ans Ostufer.',return:'Fliege mit dem Jetpack ans Westufer.'
    };
    return modal(locations[id][2],'<p>'+tips[id]+'</p>'+available.map(k=>action('use-'+k,g[k]?label(id,k):gear[k][0]+' besorgen')).join(''),()=>{
      for(const k of available)$('use-'+k).onclick=()=>use(id,k)
    })
  }
  if(!available.includes(item))return;
  if(!g[item])return need(item);
  if(id==='launch'||id==='return'){play();return launch(id==='launch'?1:-1)}
  api.animate(id,item,()=>{
   if(id==='lab')return sequence('Das verschlüsselte Signal','Der Schlüssel passt. Wiederhole die Zeichen von links nach rechts.',[0,2,1,3],()=>reward(id,'Die Aufzeichnung zeigt eine Samenbank im NEXUS-Kern. Die Kristallhöhle liefert die Energie für ihren Sender.'));
   if(id==='cave'){
    if(item==='shield'){armed=true;play();return toast('Schild aktiv! Tippe unten auf das Schwert.')}
    return pulse('Energieschwert','Trenne die drei Verbindungen des Gitters.',()=>{armed=false;reward(id,'Der Kristall lädt den Sender auf. Die Höhle ist jetzt sicher.')})
   }
   if(id==='islands')return travel(()=>reward(id,'Du hast das Himmelsmodul von der höchsten Insel geborgen.'));
   if(id==='bot'){
    const won=()=>reward(id,'Der Wächter hat den Reaktorturm freigegeben.'+(s.secret?'':' NOVA ortet nordöstlich von hier ein Geheimversteck. Der goldene Stern darin verstärkt deinen Schild. Die Karte zeigt dir den Weg.'));
    return item==='nova'?sequence('Sicherheitsprotokoll','NOVA zeigt dir den Zugangscode.',[3,1,2,0,1],won):pulse('Lasersperre','Lenke die Impulse im richtigen Moment ab.',won)
   }
   if(id==='tower')return circuit('Reaktorturm','Die Zelle sitzt.',()=>reward(id,'Die Zelle wurde eingebaut. Der Reaktor ist wieder online.'));
   if(id==='secret')return sequence('Geheimversteck · Bonus','Wiederhole den Code, um NOVAs goldenen Stern aus der Kiste zu holen.',[2,3,0],()=>api.animate(id,'star',()=>reward(id,'Der goldene Stern schwebt jetzt über NOVA. Ein voller Schild hält bei der Flucht drei statt zwei Treffer aus.')));
   if(id==='core')return modal('Der letzte Funkspruch','<p>Das Signal stammt von einer alten Samenbank. Mit deinen drei Modulen kann sie den Planeten wieder begrünen. NOVA hat die Fluchtroute gefunden.</p><p>'+(s.secret?'NOVAs Stern schenkt dir einen zusätzlichen Schildtreffer.':'Optional kannst du im Geheimversteck einen zusätzlichen Schildtreffer bekommen.')+'</p>'+action('final','Finale starten')+(s.secret?'':action('detour','Erst zum Geheimversteck')),()=>{
     $('final').onclick=()=>sequence('NOVA · Sicherheitscode','Wiederhole den Code, um die Module einzusetzen.',[2,0,3,1],finish);
     if(!s.secret)$('detour').onclick=api.detour
   })
  })
 }
 return {use,equipment,options,leaveCave(){armed=false},get armed(){return armed}};
}
