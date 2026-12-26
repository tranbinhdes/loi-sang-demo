"use strict";
(function(root){
 const HOLD=45;
 function simulate(x) {
   const arrival=x.distance/x.speed+x.pause;
   const boost=x.power&&x.internal&&x.sensor&&arrival>=x.delay&&arrival<=x.delay+HOLD;
   const base=x.power&&x.base;
   const radarAvailable=x.power&&x.radarInstalled!==false&&x.radarPower!==false;
   const trigger=radarAvailable&&(x.incident==="inside"||x.incident==="false");
   const bell=trigger&&x.internal;
   return {arrival,boost,base,lit:boost||base,bell,cue:bell,requested:bell&&x.network,received:bell&&x.network&&x.delivery};
 }
 function summary(){
   let total=0,pass=0;
   for(const speed of [.35,.75,1.2]) for(const distance of [.5,1.2,2]) for(const pause of [0,5,10,30]) for(const delay of [.15,.5,1.2]){
     ++total;if(simulate({power:true,internal:true,sensor:true,base:false,speed,distance,pause,delay}).lit)++pass;
   }
   // Two direction labels and two sensor layouts share the same timing calculation.
   return {total:total*4,pass:pass*4};
 }
 const api={HOLD,simulate,summary};
 if(typeof module!=="undefined")module.exports=api;else root.LoiSang=api;
})(globalThis);