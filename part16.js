(function(){
function $(id){ return document.getElementById(id); }
function pad(n){ return (n<10?'0':'')+n; }
window.__MGTXT='';
window.mgCal=function(){
  var cal=$('mgCal').value, box=$('mgLunarBox'), g=$('mgSolarBox');
  if(box) box.style.display = cal==='nongli'?'':'none';
  if(g) g.style.display = cal==='nongli'?'none':'';
};
window.mgDemo=function(){
  if(!$('mgName')) return;
  $('mgName').value='某人'; $('mgSex').value='M'; $('mgCal').value='gongli'; window.mgCal();
  $('mgY').value=2026; $('mgM').value=12; $('mgD').value=15;
  $('mgHour').value=9; $('mgMin').value=13; $('mgPlace').value='贵州省-剑河';
  var now=new Date(); $('mgNow').value=now.getFullYear();
  window.mgRun();
};
window.mgRead=function(){
  var cal=$('mgCal').value;
  var hh=Number($('mgHour').value), mi=Number($('mgMin').value);
  var y,m,d,leap=false;
  if(cal==='nongli'){ y=Number($('mgLy').value); m=Number($('mgLm').value); d=Number($('mgLd').value); leap=$('mgLeap').checked; }
  else { y=Number($('mgY').value); m=Number($('mgM').value); d=Number($('mgD').value); }
  return {name:($('mgName').value.trim()||'某人'), sex:$('mgSex').value, cal:cal, y:y, m:m, d:d, leap:leap,
    hh:hh, mi:mi, place:$('mgPlace')?$('mgPlace').value.trim():'', nowY:Number($('mgNow').value)||0};
};
window.mgRun=function(){
  var inp=window.mgRead();
  window.__MGCTX=null;window.__MGTXT='';$('mgOut').textContent='';$('mgBar').style.display='none';
  if(!$('mgHour').value||!$('mgMin').value||!Number.isInteger(inp.hh)||inp.hh<0||inp.hh>23||!Number.isInteger(inp.mi)||inp.mi<0||inp.mi>59){alert('请输入 0–23 时、0–59 分的整数');return;}
  if(!inp.y||!inp.m||!inp.d){ alert('请填写完整的出生年月日'); return; }
  if(inp.y<1900||inp.y>2100){ alert('年份需在 1900—2100 之间'); return; }
  var c=window.MINGUI.calc(inp);
  if(!c){ alert('日期有误或农历月日不存在（如三十日而该月只有廿九日），请核对'); return; }
  window.__MGCTX=c;
  window.__MGTXT=window.MINGUI.toText(c);
  $('mgOut').innerHTML=window.MINGUI.toHtml(c);
  $('mgBar').style.display='';
  var t=$('mgTitle'); if(t) t.innerText=inp.name+'　八字详批';
  try{ $('mgOut').scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){}
};
window.mgCopy=function(){
  if(!window.__MGTXT){ alert('请先排盘'); return; }
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(window.__MGTXT).then(function(){alert('已复制全文');},function(){ window.mgCopyFallback(); }); }
  else window.mgCopyFallback();
};
window.mgCopyFallback=function(){
  var ta=document.createElement('textarea'); ta.value=window.__MGTXT; ta.style.position='fixed'; ta.style.opacity='0';
  document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); alert('已复制全文');}catch(e){alert('复制失败，请长按选择文字');} document.body.removeChild(ta);
};
window.mgSave=function(){
  if(!window.__MGTXT){ alert('请先排盘'); return; }
  var name=(window.__MGCTX&&window.__MGCTX.inp.name)||'命造';
  var blob=new Blob([window.__MGTXT],{type:'text/plain;charset=utf-8'});
  var url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=name+'-八字详批.txt'; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(url); document.body.removeChild(a); },1200);
};
window.mgInit=function(){
  if(!$('mgRunBtn')) return;
  $('mgCal').addEventListener('change',window.mgCal);
  $('mgLy').addEventListener('change',function(){
    var y=Number($('mgLy').value);
    var rows=(window.NL_LUNAR||[]).filter(function(r){ return r[0]===y; });
    var note=$('mgLunarNote'), leapRow=$('mgLeapRow');
    if(rows.length){
      var ms=rows[0][2].split('|'), hasLeap=false, lens={};
      ms.forEach(function(x){ var a=x.split(':'); if(+a[1]) hasLeap=true; });
      if(note) note.innerText = (hasLeap?'该年有闰月':'该年无闰月')+'（选闰月请勾选）';
      if(leapRow) leapRow.style.display = hasLeap?'':'none';
      if(!hasLeap) $('mgLeap').checked=false;
    }
  });
  window.mgCal();
};
})();
