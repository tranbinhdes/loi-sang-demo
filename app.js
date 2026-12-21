"use strict";
const el=(id)=>document.getElementById(id);
const checks=["power","internal","network","sensor","base","delivery"];
const nums=["speed","distance","pause","delay"];
const defaults={dir:"forward",speed:.75,distance:1.2,pause:0,delay:.5,incident:"none",power:true,internal:true,network:true,sensor:true,base:false,delivery:true};
const presets={normal:{},wait:{pause:30},long:{pause:60},offline:{network:false,incident:"inside"},blackout:{power:false,incident:"inside"}};
const outcomeIds=["light","bell","message","mode"];
const format=new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2});
function readControls(){
 const x={dir:el("dir").value,incident:el("incident").value};
 for(const i of nums)x[i]=Number(el(i).value);
 for(const i of checks)x[i]=el(i).checked;
 return x;
}
function renderResult(x,r){
 el("light").textContent=(r.boost?"Sáng kịp":r.base?"Đủ sáng nền":"Chưa đủ sáng")+(r.cue?" · Chỉ vùng cảnh báo":"");
 el("bell").textContent=r.bell?"Chuông reo":"Không reo";
 el("message").textContent=r.received?"Đã nhận (giả lập)":r.requested?"Đã yêu cầu gửi · chưa nhận":"Không gửi";
 el("mode").textContent=!x.power?"Mất điện":!x.internal?"Mất liên lạc":!x.network?"Mất mạng":"Có điện · có mạng";
 let note="Tới góc sau "+format.format(r.arrival)+" giây tính từ thời điểm nhận chuyển động giả định.";
 if(!x.power)note="Mất điện: ba đèn và chuông không hoạt động.";
 else if(!x.internal)note="Mất liên lạc: đèn có thể giữ sáng nền; tín hiệu radar không tới Đèn Góc.";
 else if(!x.sensor&&!r.base)note="Cảm biến bỏ sót chuyển động; đèn không tăng sáng.";
 else if(!r.lit&&r.arrival<x.delay)note+=" Đèn chưa kịp tăng sáng.";
 else if(!r.lit)note+=" Đã hết thời gian giữ sáng 45 giây; sáng nền chưa đủ.";
 if(r.bell&&!x.network)note+=" Chuông báo tại chỗ, tin nhắn không gửi qua mạng.";
 else if(r.requested&&!r.received)note+=" Tin nhắn đã được yêu cầu gửi nhưng kênh giao tin không hoạt động.";
 if(x.power&&x.incident==="outside")note+=" Tình huống nằm ngoài vùng quét giả định.";
 if(x.power&&x.incident==="miss")note+=" Đây là ca ép bỏ sót tín hiệu radar.";
 if(x.power&&x.incident==="false")note+=" Đây là ca ép báo nhầm.";
 el("detail").textContent=note;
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
function sceneLights(model, distance=0){
 cornerBeam.style.opacity=model.boost?"1":model.base?".38":"0";
 alarm.style.opacity=model.cue?"1":"0";
 approachBeams.forEach((beam,i)=>{
  if(beam)beam.style.opacity=model.base&&(i===0?distance<cornerDistance:distance>cornerDistance+150)?".45":"0";
 });
}
function showPause(point){
 if(!pauseMarker)return;
 pauseMarker.style.opacity=point?"1":"0";
 if(point)pauseMarker.setAttribute("transform","translate("+point.x+" "+point.y+")");
}
function showRunLabel(status){
 const pending=lastRun&&JSON.stringify(lastRun)!==JSON.stringify(readControls());
 el("run-label").textContent=status+(pending?" · Thay đổi áp dụng khi bấm Chạy mô phỏng.":"");
}
function prepare(x){
 lastRun=Object.freeze(x);
 el("replay").disabled=false;
 const id=++runNumber, result=LoiSang.simulate(x);
 const back=x.dir==="back", reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const travel=x.distance/x.speed, approach=1900, pause=x.pause?2600:0, exit=1600, total=approach+pause+exit;
 const bend=back?(routeLength-cornerDistance)/routeLength:cornerDistance/routeLength;
 const stage=el("play-stage"), time=el("play-time"), bar=el("play-progress");
 let last="",rendered=false;
 function paint(e){
  const a=Math.min(1,e/approach), arrived=e>=approach+pause;
  let t, p, label;
  if(e<approach*.75){t=a*travel;p=a*bend;label="Tiến tới góc";}
  else if(e<approach*.75+pause){t=.75*travel+(e-approach*.75)/pause*x.pause;p=.75*bend;label="Dừng trước góc";}
  else if(!arrived){const q=(e-pause)/approach;t=q*travel+x.pause;p=q*bend;label="Đi tiếp tới góc";}
  else{const q=(e-approach-pause)/exit;t=travel+x.pause+q*2;p=bend+q*(1-bend);label=q===1?"Kết thúc lượt "+id:"Qua góc";}
  if(arrived!==rendered){
   rendered=arrived;
   if(arrived)renderResult(x,result);
   else pendingResult();
  }
  const model=LoiSang.simulate({...x,pause:t-travel,incident:arrived?x.incident:"none"});
  const distance=routeLength*(back?1-p:p);
  const point=pose(distance,back);
  showPause(label==="Dừng trước góc"?point:null);

  time.textContent=format.format(t)+" giây giả lập · "+((model.boost?"Tăng sáng":model.base?"Sáng nền":"Góc tối")+(model.cue?" · Chỉ vùng cảnh báo":""));
  bar.value=e/total;
  scrub.value=Math.round(1000*e/total);
  scrub.setAttribute("aria-valuetext",label+" · "+format.format(t)+" giây giả lập");
  sceneLights(model,distance);
  if(label!==last){stage.textContent=label;last=label;}
 }
 return {id,total,reduced,paint};
}
function pendingResult(){
 el("detail").textContent="Kết quả hiện khi tới góc.";
 for(const key of outcomeIds)el(key).textContent="Chờ tới góc";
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
 stop(); scene=null; scrub.value=0; scrub.setAttribute("aria-valuetext","Bắt đầu");
 el("play-stage").textContent="Sẵn sàng"; el("play-time").textContent="Chọn kịch bản và chạy."; el("play-progress").value=0;
 const x={...defaults,...(presets[key]||{})};
 for(const k of ["dir","incident",...nums])el(k).value=String(x[k]);
 for(const k of checks)el(k).checked=x[k];
 document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===key)));
 for(const id of outcomeIds)el(id).textContent="Chờ chạy";
 el("detail").textContent="Bấm Chạy mô phỏng để xem kết quả.";
 sceneLights({});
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
el("replay").textContent="Chạy lại lượt trước";
el("replay").addEventListener("click",()=>{if(lastRun)play(lastRun)});
setState("normal");
scrub.addEventListener("input",()=>{
 const fraction=Number(scrub.value)/1000;
 stop();
 if(!scene){scene=prepare(readControls());pendingResult();}
 scene.paint(fraction*scene.total);
 showRunLabel("Lượt "+scene.id+" · Đang xem theo thanh thời gian");
});
