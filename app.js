"use strict";
const el=(id)=>document.getElementById(id);
const lang=document.documentElement.lang==="en"?"en":"vi";
const EN={
 "Sáng kịp": "Lit in time",
 "Đủ sáng nền": "Adequate base light",
 "Chưa đủ sáng": "Insufficient light",
 " · Có đèn cảnh báo riêng": " · Separate alert lighting",
 "Chuông reo": "Bell ringing",
 "Không reo": "Silent",
 "Đã nhận (giả lập)": "Received (simulated)",
 "Đã yêu cầu gửi · chưa nhận": "Send requested · not received",
 "Không gửi": "Not sent",
 "Mất điện": "Power outage",
 "Mất liên lạc": "Internal link down",
 "Mất mạng": "Internet offline",
 "Có điện · có mạng": "Power and Internet available",
 "Tới góc sau ": "Corner reached after ",
 " giây tính từ lúc vào vùng cảm biến giả định.": " seconds from the assumed sensor zone.",
 "Mất điện: ba đèn và chuông không hoạt động.": "Power outage: all three lamps and the bell are off.",
 "Mất liên lạc: Đèn Lối phía vào có thể sáng cục bộ; Đèn Góc giữ mức nền, tín hiệu radar không tới Đèn Góc.": "Internal link down: the entry path light can brighten locally; the corner light stays at base level and the radar signal cannot reach it.",
 " Cảm biến bỏ sót chuyển động; đèn không tăng sáng, ": " Motion was missed; the lights do not brighten, ",
 "nền vẫn đủ.": "but base light is adequate.",
 "nền yếu.": "and base light is weak.",
 " Đèn chưa kịp tăng sáng.": " The corner light has not brightened yet.",
 " Đã hết thời gian giữ sáng 45 giây; sáng nền chưa đủ.": " The 45-second hold has expired; base light is insufficient.",
 " Không lắp radar tùy chọn.": " Optional radar is not installed.",
 " Radar mất nguồn riêng.": " Radar has lost its independent power.",
 " Chuông báo tại chỗ, tin nhắn không gửi qua mạng.": " The local bell rings; no Internet message is sent.",
 " Tin nhắn đã được yêu cầu gửi nhưng kênh giao tin không hoạt động.": " Sending was requested, but the delivery channel is unavailable.",
 " Tình huống nằm ngoài vùng quét giả định.": " The event is outside the assumed scan zone.",
 " Đây là ca ép bỏ sót tín hiệu radar.": " This is a forced radar miss.",
 " Đây là ca ép báo nhầm.": " This is a forced false alert.",
 "Không lắp radar": "Radar not installed",
 "Radar không có điện": "Radar unpowered",
 "Radar chờ tình huống": "Radar awaiting event",
 "Radar có tín hiệu nghi té": "Radar: possible fall signal",
 "Radar có tín hiệu · mất liên lạc": "Radar signal · internal link down",
 "Bỏ sót tín hiệu (ép ca)": "Missed signal (forced)",
 "Ngoài vùng quét giả định": "Outside assumed scan zone",
 "Không có cảnh báo": "No alert",
 "Chưa tới vùng cảm biến": "Not yet in sensor zone",
 "Chuyển động bị bỏ sót": "Motion missed",
 "Phía ra nhận · chờ độ trễ": "Exit sensor triggered · waiting",
 "Đèn Lối phía ra tăng sáng": "Exit path light brightens",
 "Đã nhận · chờ độ trễ": "Motion detected · waiting",
 "Hết 45 giây giữ sáng": "45-second hold expired",
 "Đèn Lối vào + Đèn Góc sáng": "Entry and corner lights bright",
 "Đèn Lối phía vào sáng cục bộ": "Entry path light bright locally",
 "Không truyền tới Đèn Góc": "No signal reaches corner",
 "Chưa có sự kiện": "No event yet",
 "Sự kiện nghi té tại góc": "Possible fall at corner",
 "Sự kiện té giả định · radar bỏ sót": "Assumed fall · radar missed",
 "Sự kiện ngoài vùng quét (điểm riêng giả định)": "Separate assumed event outside scan zone",
 "Ca báo nhầm · người vẫn đi": "False alert · person keeps walking",
 " · Thay đổi áp dụng khi bấm Chạy mô phỏng.": " · Changes apply when you run again.",
 "Tiến tới góc": "Approaching corner",
 "Dừng trước góc": "Paused before corner",
 "Đi tiếp tới góc": "Continuing to corner",
 "Kết thúc lượt ": "Run complete ",
 "Qua góc": "Passing corner",
 " giây từ vùng phát hiện · ": " seconds from sensor zone · ",
 "Trước vùng phát hiện · ": "Before sensor zone · ",
 "Góc tăng sáng": "Corner bright",
 "Góc đủ sáng nền": "Corner base light adequate",
 "Góc nền yếu": "Corner base light weak",
 " · Đèn cảnh báo trắng/đèn dẫn vàng": " · White alert / amber guide lights",
 " giây giả lập": " simulated seconds",
 "Kết quả hiện khi tới góc.": "Results appear on reaching the corner.",
 "Chờ tới góc": "Awaiting corner",
 "Lượt ": "Run ",
 " · Đang chạy": " · Running",
 " · Đã hoàn tất": " · Complete",
 "Bắt đầu": "Start",
 "Sẵn sàng": "Ready",
 "Chọn kịch bản và chạy.": "Choose a scenario and run.",
 "Chờ chạy": "Awaiting run",
 "Bấm Chạy mô phỏng để xem kết quả.": "Run the simulation to see results.",
 "Radar chờ chạy": "Radar ready",
 "Sẵn sàng chạy": "Ready to run",
 "Chạy lại lượt trước": "Replay last run",
 " · Đang xem theo thanh thời gian": " · Scrubbing playback"
};
const EN_KEYS=Object.keys(EN).sort((a,b)=>b.length-a.length);
const tr=s=>lang==="en"?EN_KEYS.reduce((out,key)=>out.replaceAll(key,EN[key]),String(s)):s;

const checks=["power","internal","network","sensor","base","delivery","radarInstalled","radarPower"];
const nums=["speed","distance","pause","delay"];
const defaults={dir:"forward",speed:.75,distance:1.2,pause:0,delay:.5,incident:"none",power:true,internal:true,network:true,sensor:true,base:false,delivery:true,radarInstalled:true,radarPower:true};
const presets={normal:{},wait:{pause:30},long:{pause:60},offline:{network:false,incident:"inside"},blackout:{power:false,incident:"inside"}};
const outcomeIds=["light","bell","message","mode"];
const format=new Intl.NumberFormat(lang==="en"?"en-US":"vi-VN",{maximumFractionDigits:2});
function readControls(){
 const x={dir:el("dir").value,incident:el("incident").value};
 for(const i of nums)x[i]=Number(el(i).value);
 for(const i of checks)x[i]=el(i).checked;
 return x;
}
function renderResult(x,r){
 el("light").textContent=tr((r.boost?"Sáng kịp":r.base?"Đủ sáng nền":"Chưa đủ sáng")+(r.cue?" · Có đèn cảnh báo riêng":""));
 el("bell").textContent=tr(r.bell?"Chuông reo":"Không reo");
 el("message").textContent=tr(r.received?"Đã nhận (giả lập)":r.requested?"Đã yêu cầu gửi · chưa nhận":"Không gửi");
 el("mode").textContent=tr(!x.power?"Mất điện":!x.internal?"Mất liên lạc":!x.network?"Mất mạng":"Có điện · có mạng");
 let note="Tới góc sau "+format.format(r.arrival)+" giây tính từ lúc vào vùng cảm biến giả định.";
 if(!x.power)note="Mất điện: ba đèn và chuông không hoạt động.";
 else if(!x.internal)note="Mất liên lạc: Đèn Lối phía vào có thể sáng cục bộ; Đèn Góc giữ mức nền, tín hiệu radar không tới Đèn Góc.";
 else if(!x.sensor)note+=" Cảm biến bỏ sót chuyển động; đèn không tăng sáng, "+(r.base?"nền vẫn đủ.":"nền yếu.");
 else if(!r.lit&&r.arrival<x.delay)note+=" Đèn chưa kịp tăng sáng.";
 else if(!r.lit)note+=" Đã hết thời gian giữ sáng 45 giây; sáng nền chưa đủ.";
 if(!x.radarInstalled)note+=" Không lắp radar tùy chọn.";
 else if(!x.radarPower&&x.power)note+=" Radar mất nguồn riêng.";
 if(r.bell&&!x.network)note+=" Chuông báo tại chỗ, tin nhắn không gửi qua mạng.";
 else if(r.requested&&!r.received)note+=" Tin nhắn đã được yêu cầu gửi nhưng kênh giao tin không hoạt động.";
 if(x.power&&x.incident==="outside")note+=" Tình huống nằm ngoài vùng quét giả định.";
 if(x.power&&x.incident==="miss")note+=" Đây là ca ép bỏ sót tín hiệu radar.";
 if(x.power&&x.incident==="false")note+=" Đây là ca ép báo nhầm.";
 el("detail").textContent=tr(note);
}
let runNumber=0, movement=0, lastRun=null, scene=null;
const scrub=el("scrub");
const route=el("walk-path"), routeLength=route.getTotalLength();
const marker=el("person"), actor=el("actor");
const cornerBeam=el("beam-corner")||el("beam"), alarm=el("cue-light")||el("corner-light");
const approachBeams=[el("beam-left"),el("beam-right")], pauseMarker=el("pause-marker");
const cornerDistance=327;
function pose(distance, back){
 const point=route.getPointAtLength(distance);
 const a=route.getPointAtLength(Math.max(0,distance-.5));
 const b=route.getPointAtLength(Math.min(routeLength,distance+.5));
 const heading=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+(back?180:0);
 if(actor)actor.setAttribute("transform","translate("+point.x+" "+point.y+") rotate("+heading+")");
 marker.setAttribute("cx",point.x);marker.setAttribute("cy",point.y);
 return point;
}
function sceneLights(model,x={},t=0,arrived=false,atEntry=false,farElapsed=null){
 // Lighting is illustrative. The original timing result still grades only the corner.
 const live=x.power===true, base=live?(model.base?.52:.17):0;
 const entryLocal=live&&atEntry&&x.sensor&&t>=x.delay&&t<=x.delay+LoiSang.HOLD;
 const farLocal=live&&x.sensor&&farElapsed!==null&&farElapsed>=x.delay&&farElapsed<=x.delay+LoiSang.HOLD;
 const levels=[base,model.boost?1:base,base];
 if(entryLocal)levels[x.dir==="back"?2:0]=1;
 if(farLocal)levels[x.dir==="back"?0:2]=1;
 const cue=!!model.cue;
 if(cue){levels[0]=levels[2]=1;} // Amber guide lamps are independent of normal illumination.
 function body(level){return level===1?"#ffe5a4":level>=.5?"#c8a269":level>0?"#74684b":"#48594f";}
 approachBeams[0].style.opacity=String(levels[0]);approachBeams[1].style.opacity=String(levels[2]);
 approachBeams.forEach(beam=>beam.setAttribute("fill",cue?"url(#guide-pool)":"url(#pool)"));
 cornerBeam.style.opacity=String(levels[1]);
 el("beam").style.opacity=cue?".40":base>=.5?".08":"0"; // No full-route boost before the far sensor.
 alarm.style.opacity=cue?"1":"0";
 el("lamp-left").setAttribute("fill",cue?"#ffb642":body(levels[0]));
 el("lamp-right").setAttribute("fill",cue?"#ffb642":body(levels[2]));
 el("lamp-corner").setAttribute("fill",cue?"#ffffff":body(levels[1]));
 el("bell-beacon").style.opacity=cue?"1":"0";
 const installed=x.radarInstalled===true, radarOn=installed&&live&&x.radarPower!==false;
 el("radar-module").style.opacity=installed?"1":"0";
 el("radar-led").setAttribute("fill",radarOn?"#5eead4":"#4b5c59");
 el("radar-fan").style.opacity=radarOn?".7":"0";
 el("radar-waves").style.opacity=radarOn?"1":"0";
 el("radar-status").textContent=tr(!installed?"Không lắp radar":!radarOn?"Radar không có điện":!arrived?"Radar chờ tình huống":x.incident==="inside"||x.incident==="false"?(x.internal?"Radar có tín hiệu nghi té":"Radar có tín hiệu · mất liên lạc"):x.incident==="miss"?"Bỏ sót tín hiệu (ép ca)":x.incident==="outside"?"Ngoài vùng quét giả định":"Không có cảnh báo");
 el("sensor-left").setAttribute("fill",live&&x.sensor&&(x.dir==="back"?farElapsed!==null:atEntry)?"#5eead4":"#50665c");
 el("sensor-right").setAttribute("fill",live&&x.sensor&&(x.dir==="back"?atEntry:farElapsed!==null)?"#5eead4":"#50665c");
 el("motion-status").textContent=tr(!live?"Mất điện":!atEntry?"Chưa tới vùng cảm biến":!x.sensor?"Chuyển động bị bỏ sót":farElapsed!==null?(farLocal?"Đèn Lối phía ra tăng sáng":"Phía ra nhận · chờ độ trễ"):t<x.delay?"Đã nhận · chờ độ trễ":t>x.delay+LoiSang.HOLD?"Hết 45 giây giữ sáng":model.boost?"Đèn Lối vào + Đèn Góc sáng":entryLocal?"Đèn Lối phía vào sáng cục bộ":"Không truyền tới Đèn Góc");
}
function showIncident(x,arrived){
 const event=el("fall-event"),outside=x.incident==="outside";
 const shown=arrived&&(x.incident==="inside"||x.incident==="miss"||outside);
 event.style.opacity=shown?"1":"0";
 if(shown)event.setAttribute("transform",outside?"translate(86 241)":"translate(397 241)");
 el("event-label").textContent=tr(!arrived||x.incident==="none"?"Chưa có sự kiện":x.incident==="inside"?"Sự kiện nghi té tại góc":x.incident==="miss"?"Sự kiện té giả định · radar bỏ sót":outside?"Sự kiện ngoài vùng quét (điểm riêng giả định)":"Ca báo nhầm · người vẫn đi");
}
function showPause(point){
 if(!pauseMarker)return;
 pauseMarker.style.opacity=point?"1":"0";
 if(point)pauseMarker.setAttribute("transform","translate("+point.x+" "+point.y+")");
}
function showRunLabel(status){
 const pending=lastRun&&JSON.stringify(lastRun)!==JSON.stringify(readControls());
 el("run-label").textContent=tr(status+(pending?" · Thay đổi áp dụng khi bấm Chạy mô phỏng.":""));
}
function prepare(x){
 lastRun=Object.freeze(x);
 el("replay").disabled=false;
 const id=++runNumber, result=LoiSang.simulate(x);
 const back=x.dir==="back", reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const travel=x.distance/x.speed, pre=700, approach=1900, pause=x.pause?2600:0, exit=1600, total=pre+approach+pause+exit;
 const bend=back?(routeLength-cornerDistance)/routeLength:cornerDistance/routeLength;
 const entry=(back?36:48)/routeLength, farZone=.55; // schematic, not sensor range or measured metres
 const stage=el("play-stage"), time=el("play-time"), bar=el("play-progress");
 let last="",rendered=false;
 function paint(e){
  const atEntry=e>=pre, fromEntry=Math.max(0,e-pre), progress=Math.min(1,fromEntry/approach), arrived=fromEntry>=approach+pause;
  let t,p,label,farElapsed=null;
  const approachPos=q=>entry+q*(bend-entry);
  if(!atEntry){t=0;p=entry*e/pre;label="Chưa tới vùng cảm biến";}
  else if(fromEntry<approach*.75){t=progress*travel;p=approachPos(progress);label="Tiến tới góc";}
  else if(fromEntry<approach*.75+pause){t=.75*travel+(fromEntry-approach*.75)/pause*x.pause;p=approachPos(.75);label="Dừng trước góc";}
  else if(!arrived){const q=(fromEntry-pause)/approach;t=q*travel+x.pause;p=approachPos(q);label="Đi tiếp tới góc";}
  else{
   const q=(fromEntry-approach-pause)/exit, stopped=x.incident==="inside"||x.incident==="miss";
   t=travel+x.pause+q*2;p=stopped?bend:bend+q*(1-bend);
   if(!stopped&&q>=farZone)farElapsed=(q-farZone)*2;
   label=q===1?"Kết thúc lượt "+id:stopped?"Sự kiện nghi té tại góc":"Qua góc";
  }
  if(arrived!==rendered){
   rendered=arrived;
   if(arrived)renderResult(x,result);
   else pendingResult();
  }
  const model=LoiSang.simulate({...x,sensor:atEntry&&x.sensor,pause:t-travel,incident:arrived?x.incident:"none"});
  const distance=routeLength*(back?1-p:p);
  const point=pose(distance,back);
  actor.style.opacity=arrived&&(x.incident==="inside"||x.incident==="miss")?"0":"1";
  showIncident(x,arrived);
  showPause(label==="Dừng trước góc"?point:null);

  time.textContent=tr((atEntry?format.format(t)+" giây từ vùng phát hiện · ":"Trước vùng phát hiện · ")+((!x.power?"Mất điện":model.boost?"Góc tăng sáng":model.base?"Góc đủ sáng nền":"Góc nền yếu")+(model.cue?" · Đèn cảnh báo trắng/đèn dẫn vàng":"")));
  bar.value=e/total;
  scrub.value=Math.round(1000*e/total);
  scrub.setAttribute("aria-valuetext",tr(label+" · "+format.format(t)+" giây giả lập"));
  sceneLights(model,x,t,arrived,atEntry,farElapsed);
  if(label!==last){stage.textContent=tr(label);last=label;}
 }
 return {id,total,reduced,paint};
}
function pendingResult(){
 el("detail").textContent=tr("Kết quả hiện khi tới góc.");
 for(const key of outcomeIds)el(key).textContent=tr("Chờ tới góc");
}
function stop(){
 cancelAnimationFrame(movement);
 movement=0;
}
function play(x){
 stop();
 const current=scene=prepare(x);
 el("diagram").focus({preventScroll:true});
 el("diagram").scrollIntoView({block:"start",behavior:current.reduced?"instant":"smooth"});
 showRunLabel("Lượt "+current.id+" · Đang chạy");
 pendingResult();
 const start=performance.now();
 function frame(now){
  const e=current.reduced?current.total:Math.min(current.total,Math.max(0,now-start));
  current.paint(e);
  if(e<current.total)movement=requestAnimationFrame(frame);
  else {stop();showRunLabel("Lượt "+current.id+" · Đã hoàn tất");}
 }
 frame(start);
}
function setState(key){
 stop(); scene=null; scrub.value=0; scrub.setAttribute("aria-valuetext",tr("Bắt đầu"));
 el("play-stage").textContent=tr("Sẵn sàng"); el("play-time").textContent=tr("Chọn kịch bản và chạy."); el("play-progress").value=0;
 const x={...defaults,...(presets[key]||{})};
 for(const k of ["dir","incident",...nums])el(k).value=String(x[k]);
 for(const k of checks)el(k).checked=x[k];
 document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===key)));
 for(const id of outcomeIds)el(id).textContent=tr("Chờ chạy");
 el("detail").textContent=tr("Bấm Chạy mô phỏng để xem kết quả.");
 sceneLights({base:x.power&&x.base},x,0,false,false,null);
 // At ready, show the configured radar but keep lamp demonstration idle till playback.
 el("motion-status").textContent=tr("Chờ chạy");el("radar-status").textContent=tr(x.radarInstalled?"Radar chờ chạy":"Không lắp radar");
 showIncident(x,false);actor.style.opacity="1";
 showPause(null);
 pose(0,false);
 showRunLabel("Sẵn sàng chạy");
}
el("controls").addEventListener("submit",e=>{e.preventDefault();play(readControls())});
el("controls").addEventListener("change",()=>{
 document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed","false"));
 if(!movement)scene=null;
 showRunLabel(movement?"Lượt "+runNumber+" · Đang chạy":"Sẵn sàng chạy");
});
document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>setState(b.dataset.preset)));
el("reset").addEventListener("click",()=>setState("normal"));
el("replay").disabled=true;
el("replay").textContent=tr("Chạy lại lượt trước");
el("replay").addEventListener("click",()=>{if(lastRun)play(lastRun)});
setState("normal");
scrub.addEventListener("input",()=>{
 const fraction=Number(scrub.value)/1000;
 stop();
 if(!scene){scene=prepare(readControls());pendingResult();}
 scene.paint(fraction*scene.total);
 showRunLabel("Lượt "+scene.id+" · Đang xem theo thanh thời gian");
});
