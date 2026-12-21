"use strict";
const el=(id)=>document.getElementById(id);
const checks=["power","internal","network","sensor","base","delivery"];
const nums=["speed","distance","pause","delay"];
const defaults={dir:"forward",speed:.75,distance:1.2,pause:0,delay:.5,incident:"none",power:true,internal:true,network:true,sensor:true,base:false,delivery:true};
const presets={normal:{},wait:{pause:30},long:{pause:60},offline:{network:false,incident:"inside"},blackout:{power:false,incident:"inside"}};
const format=new Intl.NumberFormat("vi-VN",{maximumFractionDigits:2});
function run(){
 const x={dir:el("dir").value,incident:el("incident").value};
 for(const i of nums)x[i]=Number(el(i).value);
 for(const i of checks)x[i]=el(i).checked;
 const r=LoiSang.simulate(x);
 el("light").textContent=r.cue?"Dẫn lối cảnh báo":r.boost?"Sáng kịp":r.base?"Đủ sáng nền":"Chưa đủ sáng";
 el("bell").textContent=r.bell?"Chuông reo":"Không reo";
 el("message").textContent=r.received?"Đã nhận (giả lập)":r.requested?"Gửi không tới":"Không gửi";
 el("mode").textContent=!x.power?"Mất điện":!x.internal?"Mất liên lạc":!x.network?"Mất mạng":"Có điện · có mạng";
 el("beam").setAttribute("opacity",r.cue?".7":r.lit?".55":".06");
 el("beam").setAttribute("stroke",r.cue?"#f1a754":r.lit?"#eab778":"#d4dac8");
 el("person").setAttribute("cx",x.dir==="back"?"397":"365");
 el("person").setAttribute("cy",x.dir==="back"?"208":"241");
 let note="Tới góc sau "+format.format(r.arrival)+" giây tính từ thời điểm nhận chuyển động giả định.";
 if(!x.power)note="Mất điện: ba đèn và chuông không hoạt động.";
 else if(!x.internal)note="Mất liên lạc: đèn có thể giữ sáng nền; tín hiệu radar không tới Đèn Góc.";
 else if(!x.sensor&&!r.base)note="Cảm biến bỏ sót chuyển động; đèn không tăng sáng.";
 else if(!r.lit&&r.arrival<x.delay)note+=" Đèn chưa kịp tăng sáng.";
 else if(!r.lit)note+=" Đã hết thời gian giữ sáng 45 giây; sáng nền chưa đủ.";
 if(r.bell&&!x.network)note+=" Chuông báo tại chỗ, tin nhắn không gửi qua mạng.";
 if(x.power&&x.incident==="outside")note+=" Tình huống nằm ngoài vùng quét giả định.";
 if(x.power&&x.incident==="miss")note+=" Đây là ca ép bỏ sót tín hiệu radar.";
 if(x.power&&x.incident==="false")note+=" Đây là ca ép báo nhầm.";
 el("detail").textContent=note;
}
let lượt=0, movement=0;
function play(){
 cancelAnimationFrame(movement);
 const id=++lượt, x={incident:el("incident").value};
 for(const i of nums)x[i]=Number(el(i).value);
 for(const i of checks)x[i]=el(i).checked;
 const back=el("dir").value==="back", reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const travel=x.distance/x.speed, approach=1900, pause=x.pause?2600:0, exit=1600, total=approach+pause+exit;
 const route=el("walk-path"), length=route.getTotalLength(), bend=back?(length-327)/length:327/length;
 const stage=el("play-stage"), time=el("play-time"), bar=el("play-progress");
 el("diagram").focus({preventScroll:true});
 el("diagram").scrollIntoView({block:"start",behavior:reduced?"instant":"smooth"});
 let start,last="";
 function frame(now){
  start??=now;
  const e=Math.min(total,now-start), a=Math.min(1,e/approach), arrived=e>=approach+pause;
  let t, p, label;
  if(e<approach*.75){t=a*travel;p=a*bend;label="Tiến tới góc";}
  else if(e<approach*.75+pause){t=.75*travel+(e-approach*.75)/pause*x.pause;p=.75*bend;label="Dừng trước góc";}
  else if(!arrived){const q=(e-pause)/approach;t=q*travel+x.pause;p=q*bend;label="Đi tiếp tới góc";}
  else{const q=(e-approach-pause)/exit;t=travel+x.pause+q*2;p=bend+q*(1-bend);label=q===1?"Kết thúc lượt "+id:"Qua góc";}
  const model=LoiSang.simulate({...x,pause:t-travel,incident:arrived?x.incident:"none"});
  if(arrived&&last!=="Qua góc"&&!last.startsWith("Kết thúc"))run();
  if(label!==last){stage.textContent=label;last=label;}
  if(!reduced||label!==time.dataset.stage||e===total){
   const point=route.getPointAtLength(length*(back?1-p:p));
   el("person").setAttribute("cx",point.x);el("person").setAttribute("cy",point.y);
  }
  time.dataset.stage=label;
  time.textContent=format.format(t)+" giây giả lập · "+(model.cue?"Đèn chỉ vùng cảnh báo":model.boost?"Tăng sáng":model.base?"Sáng nền":"Góc tối");
  bar.value=e/total;
  el("beam").setAttribute("opacity",model.cue?".7":model.boost?".55":model.base?".22":".035");
  el("beam").setAttribute("stroke",model.cue?"#f1a754":"#eab778");
  el("corner-light").style.opacity=model.cue?"1":model.boost?".82":model.base?".3":"0";
  if(e<total)movement=requestAnimationFrame(frame);
  else el("run-label").textContent="Lượt "+id+" · Đã hoàn tất";
 }
 el("run-label").textContent="Lượt "+id+" · Đang chạy";
 for(const key of ["light","bell","message"])el(key).textContent="Chờ tới góc";
 frame(performance.now());
}
function setState(key){
 cancelAnimationFrame(movement); el("play-stage").textContent="Sẵn sàng"; el("play-time").textContent="Chọn kịch bản và chạy."; el("play-progress").value=0; el("corner-light").style.opacity=0;
 el("run-label").textContent="Sẵn sàng chạy";
 const x={...defaults,...(presets[key]||{})};
 for(const k of ["dir","incident",...nums])el(k).value=String(x[k]);
 for(const k of checks)el(k).checked=x[k];
 document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.preset===key)));
 run();
}
el("controls").addEventListener("submit",e=>{e.preventDefault();play()});
el("controls").addEventListener("change",()=>document.querySelectorAll("[data-preset]").forEach(b=>b.setAttribute("aria-pressed","false")));
document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>setState(b.dataset.preset)));
el("reset").addEventListener("click",()=>setState("normal"));
setState("normal");
el("replay").addEventListener("click",()=>el("controls").requestSubmit());
