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
let runNumber=0, movement=0, lastRun=null;
function showRunLabel(status){
 const pending=lastRun&&JSON.stringify(lastRun)!==JSON.stringify(readControls());
 el("run-label").textContent=status+(pending?" · Thay đổi áp dụng khi bấm Chạy mô phỏng.":"");
}
function play(x){
 cancelAnimationFrame(movement);
 lastRun=Object.freeze(x);
 el("replay").disabled=false;
 const id=++runNumber, result=LoiSang.simulate(x);
 const back=x.dir==="back", reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const travel=x.distance/x.speed, approach=1900, pause=x.pause?2600:0, exit=1600, total=approach+pause+exit;
 const route=el("walk-path"), length=route.getTotalLength(), bend=back?(length-327)/length:327/length;
 const stage=el("play-stage"), time=el("play-time"), bar=el("play-progress");
 el("diagram").focus({preventScroll:true});
 el("diagram").scrollIntoView({block:"start",behavior:reduced?"instant":"smooth"});
 let start,last="",rendered=false;
 function frame(now){
  start??=now;
  const e=reduced?total:Math.min(total,Math.max(0,now-start)), a=Math.min(1,e/approach), arrived=e>=approach+pause;
  let t, p, label;
  if(e<approach*.75){t=a*travel;p=a*bend;label="Tiến tới góc";}
  else if(e<approach*.75+pause){t=.75*travel+(e-approach*.75)/pause*x.pause;p=.75*bend;label="Dừng trước góc";}
  else if(!arrived){const q=(e-pause)/approach;t=q*travel+x.pause;p=q*bend;label="Đi tiếp tới góc";}
  else{const q=(e-approach-pause)/exit;t=travel+x.pause+q*2;p=bend+q*(1-bend);label=q===1?"Kết thúc lượt "+id:"Qua góc";}
  if(arrived&&!rendered){rendered=true;renderResult(x,result);}
  {
   const model=LoiSang.simulate({...x,pause:t-travel,incident:arrived?x.incident:"none"});
   const point=route.getPointAtLength(length*(back?1-p:p));
   el("person").setAttribute("cx",point.x);el("person").setAttribute("cy",point.y);

  time.textContent=format.format(t)+" giây giả lập · "+((model.boost?"Tăng sáng":model.base?"Sáng nền":"Góc tối")+(model.cue?" · Chỉ vùng cảnh báo":""));
  bar.value=e/total;
  el("beam").setAttribute("opacity",model.boost?".55":model.base?".22":".035");
  el("beam").setAttribute("stroke","#eab778");
  el("corner-light").style.opacity=model.cue?"1":model.boost?".82":model.base?".3":"0";
  }
  if(label!==last){stage.textContent=label;last=label;}
  if(e<total)movement=requestAnimationFrame(frame);
  else {movement=0; showRunLabel("Lượt "+id+" · Đã hoàn tất");}
 }
 showRunLabel("Lượt "+id+" · Đang chạy");
 el("detail").textContent="Kết quả hiện khi tới góc.";
 for(const key of outcomeIds)el(key).textContent="Chờ tới góc";
 frame(performance.now());
}
function setState(key){
 cancelAnimationFrame(movement); el("play-stage").textContent="Sẵn sàng"; el("play-time").textContent="Chọn kịch bản và chạy."; el("play-progress").value=0; el("corner-light").style.opacity=0;
 movement=0;
 const x={...defaults,...(presets[key]||{})};
 for(const k of ["dir","incident",...nums])el(k).value=String(x[k]);
 for(const k of checks)el(k).checked=x[k];
 document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===key)));
 for(const id of outcomeIds)el(id).textContent="Chờ chạy";
 el("detail").textContent="Bấm Chạy mô phỏng để xem kết quả.";
 el("beam").setAttribute("opacity",".035");
 el("person").setAttribute("cx","70");
 el("person").setAttribute("cy","241");
 showRunLabel("Sẵn sàng chạy");
}
el("controls").addEventListener("submit",e=>{e.preventDefault();play(readControls())});
el("controls").addEventListener("change",()=>{
 document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed","false"));
 showRunLabel(movement?"Lượt "+runNumber+" · Đang chạy":"Sẵn sàng chạy");
});
document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>setState(b.dataset.preset)));
el("reset").addEventListener("click",()=>setState("normal"));
el("replay").disabled=true;
el("replay").textContent="Chạy lại lượt trước";
el("replay").addEventListener("click",()=>{if(lastRun)play(lastRun)});
setState("normal");
