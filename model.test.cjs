"use strict";
const assert=require("node:assert/strict"),{simulate,summary}=require("./model.js");
const b={speed:.75,distance:1.2,delay:.5,pause:0,power:true,internal:true,sensor:true,base:false,network:true,delivery:true,incident:"none"};
assert.deepEqual(summary(),{total:432,pass:416});
const s=(x)=>simulate({...b,...x});
assert.equal(s({}).lit,true);
assert.equal(s({pause:30}).lit,true);
assert.equal(s({pause:60}).lit,false);
assert.equal(s({pause:60,base:true}).lit,true);
assert.equal(s({distance:.5,speed:1.2,delay:1.2}).lit,false);
assert.equal(s({internal:false}).lit,false);
assert.equal(s({sensor:false}).lit,false);
assert.equal(s({incident:"inside",network:false}).bell,true);
assert.equal(s({incident:"inside",network:false}).requested,false);
assert.equal(s({incident:"inside",delivery:false}).received,false);
assert.equal(s({incident:"inside",power:false}).bell,false);
assert.equal(s({incident:"inside",internal:false}).bell,false);
assert.equal(s({incident:"outside"}).bell,false);
assert.equal(s({incident:"miss"}).bell,false);
assert.equal(s({incident:"false"}).bell,true);
const advance = {speed:1,distance:.5,delay:.5,pause:0};
assert.equal(s({...advance,distance:.499999}).boost,false);
assert.equal(s(advance).boost,true);
assert.equal(s({...advance,pause:45}).boost,true);
assert.equal(s({...advance,pause:45.000001}).boost,false);
assert.equal(s({power:false,base:true,incident:"inside"}).lit,false);
assert.equal(s({internal:false,base:true,incident:"inside"}).lit,true);
assert.equal(s({network:false,incident:"inside",pause:60}).lit,false);
assert.equal(s({network:false,incident:"inside",pause:60}).cue,true);
assert.equal(s({incident:"inside",delivery:false}).requested,true);
assert.equal(s({sensor:false,incident:"inside"}).bell,true);

// Optional independently powered radar: older callers omit both flags and retain prior results.
assert.equal(s({incident:"inside",radarInstalled:false}).bell,false);
assert.equal(s({incident:"false",radarPower:false}).bell,false);
assert.equal(s({incident:"inside",radarInstalled:true,radarPower:true}).received,true);
assert.equal(s({incident:"inside",radarInstalled:false}).lit,true);

// Counts from the original lighting CSV, checking only the 45-second model.
const pauses = [0,5,10,30,60,120], counts = [92,108,108,108,0,0];
for (const [i,pause] of pauses.entries()) {
  for (const base of [false,true]) {
    let total=0,lit=0;
    for (const speed of [.35,.75,1.2]) for (const distance of [.5,1.2,2]) for (const delay of [.15,.5,1.2]) {
      for (const dir of ["forward","back"]) for (const layout of ["near","overlap"]) {
        total++;
        if (s({speed,distance,delay,pause,base,dir,layout}).lit) lit++;
      }
    }
    assert.equal(total,108);
    assert.equal(lit,base?108:counts[i]);
  }
}
console.log("Model assertions passed, including 1,296 labeled lighting cases.");
