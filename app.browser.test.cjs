"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),{spawn}=require("node:child_process"),{pathToFileURL}=require("node:url");
const chrome=process.env.CHROME_BIN||"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const qa=process.env.LOISANG_QA_DIR;
if(!qa)throw Error("Set LOISANG_QA_DIR to an isolated test output directory");
fs.mkdirSync(qa,{recursive:true});const profile=fs.mkdtempSync(path.join(qa,"chrome-"));
const cp=spawn(chrome,["--headless=new","--disable-background-networking","--disable-default-apps","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--user-data-dir="+profile,"--window-size=1440,1000","about:blank"],{stdio:"ignore",windowsHide:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 let ws,port;
 try{
  for(let i=0;i<100;i++){const f=path.join(profile,"DevToolsActivePort");if(fs.existsSync(f)){port=fs.readFileSync(f,"utf8").split(/\r?\n/)[0];break;}await sleep(100);}
  assert.ok(port,"Chrome debugging port");
  let pages=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  ws=new WebSocket(pages.find(x=>x.type==="page").webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true});});
  let id=0,pending=new Map(),exceptions=[];
  ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.method==="Runtime.exceptionThrown")exceptions.push(m.params);if(m.id&&pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(JSON.stringify(m.error))):r(m.result);}});
  const cdp=(method,params={})=>new Promise((r,j)=>{const i=++id;pending.set(i,[r,j]);ws.send(JSON.stringify({id:i,method,params}));});
  const ev=async expression=>{let v=await cdp("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(JSON.stringify(v.exceptionDetails));return v.result.value;};
  await cdp("Runtime.enable");await cdp("Page.enable");await cdp("Page.navigate",{url:pathToFileURL(path.join(__dirname,"index.html")).href});
  for(let i=0;i<100;i++){if(await ev("document.readyState==='complete' && typeof prepare==='function'"))break;await sleep(50);}
  await ev("document.getElementById('diagram').scrollIntoView({block:'start'})");
  const geometry=await ev("(()=>{const fan=el('radar-fan'),w=fan.querySelector('path'),clip=el('walk-mask').querySelector('path'),inside=(x,y)=>w.isPointInFill(new DOMPoint(x,y))&&clip.isPointInFill(new DOMPoint(x,y));return {angle:fan.dataset.angle,apex:fan.dataset.apex,clipped:fan.parentElement.getAttribute('clip-path'),corner:inside(397,241),left:inside(300,245),up:inside(397,130),outside:inside(86,241),wall:inside(350,180),east:w.isPointInFill(new DOMPoint(440,260)),south:w.isPointInFill(new DOMPoint(420,285))}})()");
  assert.deepEqual(geometry,{angle:"90",apex:"430,275",clipped:"url(#walk-mask)",corner:true,left:true,up:true,outside:false,wall:false,east:false,south:false},"90-degree illustrative fan");
  console.log("90-degree SVG geometry verified",JSON.stringify(geometry));

  const test=async (name,over,f,expected,cue=false,shot=false)=>{
   const actual=await ev("(()=>{setState('normal');const vals="+JSON.stringify(over)+";for(const [k,v] of Object.entries(vals)){let e=el(k);if(typeof v==='boolean')e.checked=v;else e.value=String(v)};scrub.value="+f+";scrub.dispatchEvent(new Event('input'));return {pools:['beam-left','beam-corner','beam-right'].map(id=>getComputedStyle(el(id)).opacity),route:getComputedStyle(el('beam')).opacity,cue:getComputedStyle(el('cue-light')).opacity,bell:getComputedStyle(el('bell-beacon')).opacity,radar:getComputedStyle(el('radar-fan')).opacity,module:getComputedStyle(el('radar-module')).opacity,radarWaves:getComputedStyle(el('radar-waves')).opacity,actorOpacity:getComputedStyle(el('actor')).opacity,event:getComputedStyle(el('fall-event')).opacity,eventTransform:el('fall-event').getAttribute('transform'),lamps:['lamp-left','lamp-corner','lamp-right'].map(id=>el(id).getAttribute('fill')),leftSensor:el('sensor-left').getAttribute('fill'),rightSensor:el('sensor-right').getAttribute('fill'),time:el('play-time').textContent,actor:el('actor').getAttribute('transform'),result:el('light').textContent,msg:el('message').textContent,radarStatus:el('radar-status').textContent,motion:el('motion-status').textContent,detail:el('detail').textContent,stage:el('play-stage').textContent,eventLabel:el('event-label').textContent,mode:el('mode').textContent,runLabel:el('run-label').textContent,aria:scrub.getAttribute('aria-valuetext'),bellText:el('bell').textContent};})()");
   assert.deepEqual(actual.pools,expected,name+" pools");
   assert.equal(actual.route,cue?"0.4":over.power!==false&&over.base?"0.08":"0",name+" whole-route state");
   assert.equal(actual.cue,cue?"1":"0",name+" cue");assert.equal(actual.bell,actual.cue,name+" bell");
   assert.equal(actual.radar,over.power===false||over.radarInstalled===false||over.radarPower===false?"0":"0.7",name+" radar fan");
   assert.equal(actual.module,over.radarInstalled===false?"0":"1",name+" radar module");
   assert.equal(actual.radarWaves,actual.radar==="0"?"0":"1",name+" radar waves");
   const body=v=>v==="1"?"#ffe5a4":v==="0.52"?"#c8a269":v==="0.17"?"#74684b":"#48594f";
   assert.deepEqual(actual.lamps,cue?["#ffb642","#ffffff","#ffb642"]:expected.map(body),name+" lamps");
   if(shot){const rect=await ev("(()=>{const r=el('plan').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height,scale:1}})()");const s=await cdp("Page.captureScreenshot",{format:"png",clip:rect,captureBeyondViewport:true});fs.writeFileSync(path.join(qa,name+".png"),Buffer.from(s.data,"base64"));}
   console.log(name,JSON.stringify(actual));return actual;
  };
  const boost=["1","1","1"],inbound=["1","1","0.17"],reverseInbound=["0.17","1","1"],weak=["0.17","0.17","0.17"],base=["0.52","0.52","0.52"],off=["0","0","0"],guide=["1","0.17","1"];
  const before=await test("before-detection",{},100,weak,false,true);assert.match(before.motion,/Chưa tới vùng/);
  const delay=await test("pre-delay",{},200,weak,false,true);assert.match(delay.motion,/chờ độ trễ/);
  await test("normal",{},400,inbound,false,true);
  assert.equal((await test("normal-at-corner",{},630,inbound,false,true)).result,"Sáng kịp");
  const farWait=await test("far-detection-delay",{},900,inbound,false,true);assert.match(farWait.motion,/Phía ra nhận/);
  await test("far-lamp-lit",{},1000,boost,false,true);
  const late=await test("arrival-too-early",{distance:.5,speed:1.2,delay:1.2},1000,inbound);assert.equal(late.result,"Chưa đủ sáng");assert.match(late.time,/Góc tăng sáng/);
  await test("hold-30",{pause:30},790,inbound);
  await test("hold-expired",{pause:60},790,weak,false,true);
  await test("hold-expired-base",{pause:60,base:true},790,base);
  await test("blackout",{power:false,base:true,incident:"inside"},1000,off,false,true);
  await test("internal-lost",{internal:false,incident:"inside"},1000,["1","0.17","0.17"],false,true);
  await test("internal-lost-reverse",{internal:false,dir:"back"},630,["0.17","0.17","1"]);
  await test("internal-base",{internal:false,base:true,incident:"inside"},1000,["1","0.52","0.52"]);
  await test("sensor-missed",{sensor:false},630,weak);
  await test("sensor-base",{sensor:false,base:true},630,base);
  const fall=await test("cue-only",{pause:60,network:false,incident:"inside"},1000,guide,true,true);assert.equal(fall.actorOpacity,"0");assert.equal(fall.event,"1");assert.equal(fall.msg,"Không gửi");assert.equal(fall.eventTransform,"translate(397 241)");
  const delivery=await test("delivery-failure",{incident:"inside",delivery:false},1000,boost,true);assert.match(delivery.msg,/chưa nhận/);
  const falseAlarm=await test("false-alert",{incident:"false"},1000,boost,true);assert.equal(falseAlarm.actorOpacity,"1");assert.equal(falseAlarm.event,"0");
  const missed=await test("radar-missed",{incident:"miss"},1000,inbound,false,true);assert.equal(missed.actorOpacity,"0");assert.equal(missed.event,"1");
  const outside=await test("outside",{incident:"outside"},1000,boost,false,true);assert.equal(outside.event,"1");assert.equal(outside.eventTransform,"translate(86 241)");assert.equal(outside.actorOpacity,"1");
  await test("radar-uninstalled",{radarInstalled:false,incident:"inside"},1000,inbound,false,true);
  await test("radar-power-loss",{radarPower:false,incident:"inside"},1000,inbound,false,true);
  const rev=await test("reverse",{dir:"back"},400,reverseInbound,false,true);assert.match(rev.actor,/rotate\(90\)/);
  await test("reverse-far-lamp",{dir:"back"},1000,boost,false,true);
  // Existing run scrubbing reverses event/cue and clears arrival result; replay reuses exact original controls.
  const rewind=await ev("(()=>{setState('normal');el('incident').value='inside';scrub.value=1000;scrub.dispatchEvent(new Event('input'));scrub.value=0;scrub.dispatchEvent(new Event('input'));return [el('cue-light').style.opacity,el('fall-event').style.opacity,el('actor').style.opacity,el('light').textContent]})()");
  assert.deepEqual(rewind,["0","0","1","Chờ tới góc"],"rewind clears event");
  const replay=await ev("(()=>{setState('normal');el('incident').value='inside';scrub.value=1000;scrub.dispatchEvent(new Event('input'));el('incident').value='none';el('replay').click();stop();scene.paint(scene.total);return [el('cue-light').style.opacity,el('fall-event').style.opacity,el('actor').style.opacity]})()");
  assert.deepEqual(replay,["1","1","0"],"replay immutable scenario");
  const viControls=await ev("Array.from(document.querySelectorAll('#controls input,#controls select')).map(x=>[x.id,x.type,Array.from(x.options||[]).map(o=>o.value)])");
  assert.equal(await ev("document.querySelector('nav a[hreflang=en]').getAttribute('href')"),"./en/#play");
  await cdp("Page.navigate",{url:pathToFileURL(path.join(__dirname,"en","index.html")).href});
  for(let i=0;i<100;i++){if(await ev("document.readyState==='complete'&&document.documentElement.lang==='en'&&typeof prepare==='function'"))break;await sleep(50);}
  assert.equal(await ev("document.documentElement.lang"),"en");
  assert.deepEqual(await ev("Array.from(document.querySelectorAll('#controls input,#controls select')).map(x=>[x.id,x.type,Array.from(x.options||[]).map(o=>o.value)])"),viControls,"same control IDs/values");
  assert.equal(await ev("document.querySelector('nav a[hreflang=vi]').getAttribute('href')"),"../#play");
  assert.equal(await ev("Array.from(document.querySelectorAll('nav a')).find(a=>a.getAttribute('href')==='./tieu-chi.html').textContent"),"Criteria");
  assert.equal(await ev("Array.from(document.querySelectorAll('nav a')).find(a=>a.getAttribute('href')==='./bao-cao.html').textContent"),"Report");
  const noVi=x=>{for(const k of ["time","result","msg","radarStatus","motion","detail","stage","eventLabel","mode","runLabel","aria","bellText"])assert.ok(!/[À-ỹ]/.test(x[k]),"Untranslated "+k+": "+x[k]);};
  const en=(name,over,f,expected,cue=false,shot=false)=>test("en-"+name,over,f,expected,cue,shot).then(x=>{noVi(x);return x});
  await ev("document.getElementById('diagram').scrollIntoView({block:'start'})");
  assert.equal((await en("before",{},100,weak,false,true)).motion,"Not yet in sensor zone");
  assert.equal((await en("delay",{},200,weak)).motion,"Motion detected · waiting");
  await en("normal",{},400,inbound,false,true);
  assert.equal((await en("arrival",{},630,inbound)).result,"Lit in time");
  await en("far",{},1000,boost,false,true);
  await en("reverse",{dir:"back"},400,reverseInbound,false,true);
  assert.equal((await en("alert",{pause:60,network:false,incident:"inside"},1000,guide,true,true)).msg,"Not sent");
  assert.match((await en("delivery",{incident:"inside",delivery:false},1000,boost,true)).msg,/not received/);
  await en("false",{incident:"false"},1000,boost,true);
  await en("miss",{incident:"miss"},1000,inbound);
  await en("outside",{incident:"outside"},1000,boost);
  await en("blackout",{power:false,base:true,incident:"inside"},1000,off,false,true);
  await en("internal",{internal:false,incident:"inside"},1000,["1","0.17","0.17"]);
  await en("sensor",{sensor:false},630,weak);
  await en("uninstalled",{radarInstalled:false,incident:"inside"},1000,inbound);
  await en("radar-off",{radarPower:false,incident:"inside"},1000,inbound);
  await en("base",{pause:60,base:true},790,base);
  console.log("17 English scenarios + same controls/nav passed");
  assert.equal(exceptions.length,0,"browser JS exceptions");
  console.log("27 Vietnamese + 17 English actual Chrome entrypoint scenarios passed.");
  await cdp("Browser.close").catch(()=>{});
 } finally{if(ws&&ws.readyState===1)ws.close();if(cp.exitCode===null)cp.kill();}
}
main().catch(e=>{console.error(e);process.exitCode=1});
