// Each bit is one light. A press flips the centre and orthogonal neighbours.
export const allOn=511;
const switches=Array.from({length:9},(_,i)=>{
 let mask=1<<i;
 if(i%3)mask|=1<<(i-1);
 if(i%3!==2)mask|=1<<(i+1);
 if(i>=3)mask|=1<<(i-3);
 if(i<6)mask|=1<<(i+3);
 return mask
});
export function toggleLights(board,i){return board^switches[i]}
// Work backwards from the goal. The hint is valid even after arbitrary moves.
const solution=new Map([[allOn,{depth:0}]]),pending=[allOn],starts=[];
for(const board of pending){
 const depth=solution.get(board).depth;
 if(depth===5&&litCount(board)>=3&&litCount(board)<=6)starts.push(board);
 for(let i=0;i<9;i++){
  const next=toggleLights(board,i);
  if(!solution.has(next)){solution.set(next,{depth:depth+1,press:i});pending.push(next)}
 }
}
function litCount(n){return n.toString(2).split('1').length-1}
export function lightHint(board){return solution.get(board)}
export function startBoard(){return starts[Math.floor(Math.random()*starts.length)]}
export function guardianGrid({state,modal,save,fx,done,$,speak}){
 const grid=state.grid??={start:startBoard(),moves:[]};
 const cells=Array.from({length:9},(_,i)=>'<button type="button" class="lamp" data-lamp="'+i+'"><span></span><small>'+(i+1)+'</small></button>').join('');
 modal('Das Lichtschloss','<div class="lock"><p>Bringe alle <b>9 Felder</b> zum Leuchten. Tippe auf ein Feld. Es wechselt zusammen mit den Feldern direkt darüber, darunter, links und rechts.</p>'+
 '<div class="lightCount"><strong id="lit"></strong><span id="moves"></span></div>'+
 '<div class="lampGrid" role="group" aria-label="Schaltfeld des Wächters">'+cells+'</div>'+
 '<div class="lockTools"><button id="undoMove">↶ Ein Zug</button><button id="resetGrid">Neu setzen</button><button id="botHelp">NOVA-Tipp</button></div>'+
 '<div id="botMsg" role="status">Die Energiezelle ist gesichert. Du hast beliebig viele Züge.</div></div>',()=>{
  const keys=Array.from(document.querySelectorAll('[data-lamp]'));
  let hint=-1;
  const read=()=>grid.moves.reduce(toggleLights,grid.start);
  function paint(msg){
   const board=read();
   $('lit').textContent=litCount(board)+' / 9 an';
   $('moves').textContent='Züge · '+grid.moves.length;
   $('undoMove').disabled=$('resetGrid').disabled=!grid.moves.length;
   if(msg)$('botMsg').textContent=msg;
   keys.forEach((b,i)=>{
    const on=!!(board&(1<<i));
    b.classList.toggle('hint',i===hint);
    b.setAttribute('aria-pressed',String(on));
    b.setAttribute('aria-label','Feld '+(i+1)+(on?' leuchtet':' ist aus'));
    b.firstElementChild.textContent=on?'✦':'○'
   })
  }
  keys.forEach((b,i)=>b.onclick=()=>{
   hint=-1;grid.moves.push(i);
   if(read()===allOn){
    state.gridWon=true;delete state.grid;delete state.guardAccess;
    return done()
   }
   save();fx(true);
   paint(litCount(read())===8?'Fast geschafft! Auch leuchtende Felder darfst du antippen.':'Manchmal musst du ein Licht ausschalten, damit am Ende alle leuchten.')
  });
  $('undoMove').onclick=()=>{hint=-1;grid.moves.pop();save();paint('Letzter Zug zurückgenommen.')};
  $('resetGrid').onclick=()=>{hint=-1;grid.moves=[];save();paint('Gleiche Startaufstellung. Versuch einen neuen Weg!')};
  $('botHelp').onclick=()=>{
   const step=lightHint(read());hint=step.press;
   const msg='Tippe auf Feld '+(hint+1)+'. '+(step.depth===1?'Das ist der letzte Zug!':'Von hier aus reichen '+step.depth+' Züge.');
   paint('NOVA · '+msg);speak(msg)
  };
  paint();save()
 })
}
