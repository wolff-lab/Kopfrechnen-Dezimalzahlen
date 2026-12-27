// The equipment itself is permanent. A flight consumes one launch and one
// shield charge. Recording this before take-off prevents a reload giving a free run.
export const retryTitle='Neuer Flug',chargeTitle='Schild aufladen';
export function flightStatus(s){
 const used=s.flightUsed??!!s.finished;
 return {locked:used&&!s.launchReady,capacity:(!used||s.shieldReady)?(s.secret?3:2):0}
}
export function earnFlight(s,title){
 if(title===retryTitle)s.launchReady=true;
 else if(title===chargeTitle)s.shieldReady=true;
 else return false;
 return true
}
export function takeOff(s,practice){
 const status=flightStatus(s);
 if(status.locked)return null;
 s.flightUsed=true;s.launchReady=false;s.shieldReady=false;
 return {capacity:status.capacity,speed:practice?5.2:6.5,limit:practice?18:13,lane:0,hits:0,gate:0,elapsed:0,turbo:null}
}
export function ignite(run){
 if(run.turbo!==null)return false;
 run.turbo=run.elapsed;return true
}
export function flightStep(run,dt){
 const before=run.elapsed;
 run.elapsed=Math.min(run.limit,before+dt);
 const boostTime=run.turbo===null?0:Math.max(0,Math.min(run.elapsed,run.turbo+3)-before);
 return run.speed*(run.elapsed-before+.7*boostTime)
}
