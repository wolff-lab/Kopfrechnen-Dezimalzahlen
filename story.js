import {gear,count,navigation,locations} from './atlas.js';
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
  const s=S();s[id]=true;if(id==='tower'){s.spent=true}save();sceneUpdate();fx(true);
  const title={lab:'Modul des Wissens',islands:'Modul des Himmels',tower:'Modul der Energie',bot:'Wächter deaktiviert',cave:'Kristall gesichert',secret:'Geheimnis entdeckt'}[id];
  const next=navigation(s,get().pos);panel('<div class="eyebrow">ERFOLG · '+count(s)+' / 3 MODULE</div><div class="gem">◆</div><h2>'+title+'</h2><p>'+desc+'</p>'+(next?'<p class="feedback">Weiter zu '+next.name+'</p>':'')+action('proceed','Weiter erkunden'),'reward');$('proceed').onclick=play;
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
  document.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const k=b.dataset.item;if(s.owned[k])return;beginQuiz(gear[k][0],'Aktiviere den Replikator.',()=>{s.owned[k]=true;play();toast(gear[k][0]+' erhalten!')})})
 }
 function use(id){
  const s=S(),g=s.owned;if(id==='rep'||id==='east')return equipment();
  if(id==='home')return toast('Hier ist unsere Landekapsel. NOVA kennt das nächste Ziel.');
  if(id==='launch'||id==='return')return g.jet?launch(id==='launch'?1:-1):need('jet');
  if(id==='core'){
    if(s.finished)return api.end();
    if(count(s)<3)return modal('NEXUS-Kern','<p>Finde alle drei Energiemodule. Du hast '+count(s)+' von 3.</p>'+action('mapNext','Nächstes Ziel zeigen'),()=>{$('mapNext').onclick=()=>goMap()});
    if(!g.nova)return need('nova');
    return modal('Der letzte Funkspruch','<p>Das Signal stammt von einer alten Samenbank. Mit deinen drei Modulen kann sie den Planeten wieder begrünen. NOVA entschlüsselt die Fluchtroute.</p><p>Aktiviere den Kern. Danach musst du mit dem Jetpack den Energiebarrieren ausweichen. Dein Schutzschild fängt zwei Treffer ab.</p>'+action('final','Finale starten'),()=>{$('final').onclick=()=>sequence('NOVA · Sicherheitscode','Wiederhole den Code, um die Module einzusetzen.',[2,0,3,1],finish)})
  }
  if(s[id])return toast('Bereits abgeschlossen. Öffne die Karte für dein nächstes Ziel.');
  if(id==='lab')return !g.key?need('key'):sequence('Das verschlüsselte Signal','Der Schlüssel passt. Wiederhole die Zeichen von links nach rechts.',[0,2,1,3],()=>reward(id,'Die Aufzeichnung zeigt eine Samenbank im NEXUS-Kern. Die Kristallhöhle liefert die Energie für ihren Sender.'));
  if(id==='cave'){
    if(!g.blade)return need('blade');if(!g.shield)return need('shield');
    return modal('Kristallhöhle','<p>Das Gitter ist mit Strom geladen. Der Schild schützt dich, während du das Gitter durchtrennst.</p>'+action('cut','Energieschwert einsetzen'),()=>{$('cut').onclick=()=>pulse('Schutzschild synchronisieren','Finde den Rhythmus der Strahlung.',()=>reward(id,'Der Kristall lädt den Sender auf. Die Höhle ist jetzt sicher.'))})
  }
  if(id==='islands')return !g.jet?need('jet'):travel(()=>reward(id,'Du hast das Himmelsmodul von der höchsten Insel geborgen.'));
  if(id==='bot'){
    const won=()=>reward(id,'Der Wächter hat den Reaktorturm freigegeben.');
    return modal('Der Wächter','<p>Wie willst du an der Patrouille vorbeikommen?</p>'+action('scan','NOVA-Scanner verwenden')+action('sword','Mit dem Schwert abwehren'),()=>{
      $('scan').onclick=()=>g.nova?sequence('Sicherheitsprotokoll','NOVA zeigt dir den Zugangscode.',[3,1,2,0,1],won):need('nova');
      $('sword').onclick=()=>g.blade?pulse('Lasersperre','Lenke die Impulse im richtigen Moment ab.',won):need('blade')
    })
  }
  if(id==='tower'){
    if(!s.bot||!s.cave)return toast(!s.bot?'Deaktiviere zuerst den Wächter in der Roboteranlage.':'Du brauchst den Kristall aus der Höhle am Westufer.');
    return g.cell?circuit('Reaktorturm','Die Energiezelle ist bereit.',()=>reward(id,'Die Zelle wurde eingebaut. Der Reaktor ist wieder online.')):need('cell')
  }
  if(id==='secret')return g.nova?sequence('Optional · Archiv','Entschlüssle mit NOVA die letzte Nachricht.',[2,3,0],()=>reward(id,'Ein Geschenk der ersten Expedition! NOVA trägt jetzt einen goldenen Stern.')):need('nova');
 }
 return {use,equipment};
}
