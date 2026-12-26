
/* ============ 现代生活工具 ============ */
/* 倒数日 / 真太阳时 / 日出日落 / 时区 / 笔记 / 主题 */

var LT_KEY_LS='zeri_lt_events', LT_KEY_NT='zeri_lt_notes';

function ltLoad(k,def){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):def; }catch(e){ return def; } }
function ltSave(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }

function ltDays(a,b){
  var d1=Date.UTC(a.getFullYear(),a.getMonth(),a.getDate());
  var d2=Date.UTC(b.getFullYear(),b.getMonth(),b.getDate());
  return Math.round((d2-d1)/86400000);
}
function ltRender(){
  var box=document.getElementById('ltList'); if(!box) return;
  var arr=ltLoad(LT_KEY_LS,[]), today=new Date();
  if(!arr.length){ box.innerHTML='<div class="lt-item"><span style="color:#8a7a60">还没有添加事项。</span></div>'; return; }
  arr.sort(function(x,y){ return x.d<y.d?-1:1; });
  box.innerHTML=arr.map(function(o,i){
    var d=new Date(o.d+'T00:00:00'), n=ltDays(today,d);
    var txt = n===0 ? '<b>今天</b>' : (n>0 ? '还有 <b>'+n+'</b> 天' : '已过 <b>'+Math.abs(n)+'</b> 天');
    return '<div class="lt-item"><span>'+o.n+'　'+o.d+'</span><span>'+txt+' <span class="lt-x" data-i="'+i+'">删</span></span></div>';
  }).join('');
  box.querySelectorAll('.lt-x').forEach(function(e){
    e.onclick=function(){
      var arr=ltLoad(LT_KEY_LS,[]); var name=e.parentNode.parentNode.firstChild.textContent;
      var i=arr.findIndex(function(o){ return name.indexOf(o.n)===0 && name.indexOf(o.d)>0; });
      if(i>=0){ arr.splice(i,1); ltSave(LT_KEY_LS,arr); ltRender(); }
    };
  });
}
function ltAdd(){
  var n=(document.getElementById('ltName').value||'').trim();
  var d=document.getElementById('ltDate').value;
  if(!n||!d){ alert('请填事项名称和日期'); return; }
  var arr=ltLoad(LT_KEY_LS,[]); arr.push({n:n,d:d}); ltSave(LT_KEY_LS,arr);
  document.getElementById('ltName').value='';
  ltRender();
}
function ltNoteRender(){
  var box=document.getElementById('ltNotes'); if(!box) return;
  var arr=ltLoad(LT_KEY_NT,[]);
  if(!arr.length){ box.innerHTML='<div class="lt-item"><span style="color:#8a7a60">还没有笔记。</span></div>'; return; }
  box.innerHTML=arr.map(function(o,i){
    return '<div class="lt-item" style="display:block"><div style="display:flex;justify-content:space-between"><b>'+o.t+'</b><span class="lt-x" data-i="'+i+'">删</span></div>'+
      '<div style="white-space:pre-wrap;color:#4a3a1a;margin-top:4px">'+o.b+'</div>'+
      '<div style="font-size:11.5px;color:#a3937a;margin-top:4px">'+o.tm+'</div></div>';
  }).join('');
  box.querySelectorAll('.lt-x').forEach(function(e){
    e.onclick=function(){ var i=+e.dataset.i, arr=ltLoad(LT_KEY_NT,[]); arr.splice(i,1); ltSave(LT_KEY_NT,arr); ltNoteRender(); };
  });
}
function ltNoteAdd(){
  var t=(document.getElementById('ltNoteT').value||'').trim();
  var b=(document.getElementById('ltNoteB').value||'').trim();
  if(!t||!b){ alert('请填标题与内容'); return; }
  var arr=ltLoad(LT_KEY_NT,[]);
  var now=new Date(); var p=function(x){return (x<10?'0':'')+x;};
  arr.unshift({t:t,b:b,tm:now.getFullYear()+'-'+p(now.getMonth()+1)+'-'+p(now.getDate())+' '+p(now.getHours())+':'+p(now.getMinutes())});
  ltSave(LT_KEY_NT,arr);
  document.getElementById('ltNoteT').value=''; document.getElementById('ltNoteB').value='';
  ltNoteRender();
}
function ltExport(){
  var ev=ltLoad(LT_KEY_LS,[]), nt=ltLoad(LT_KEY_NT,[]);
  var lines=['择日通书 · 本机记录导出　'+new Date().toLocaleString(),''];
  if(ev.length){ lines.push('【倒数日 / 纪念日】');
    ev.forEach(function(o){ var n=ltDays(new Date(),new Date(o.d+'T00:00:00')); lines.push(o.d+'　'+o.n+'　（'+(n===0?'今天':(n>0?'还有'+n+'天':'已过'+Math.abs(n)+'天'))+'）'); });
    lines.push('');
  }
  if(nt.length){ lines.push('【收藏笔记】');
    nt.forEach(function(o){ lines.push('■ '+o.t+'　'+o.tm); lines.push(o.b); lines.push(''); });
  }
  if(!ev.length&&!nt.length){ lines.push('（暂无记录）'); }
  var txt=lines.join('\n');
  try{
    var blob=new Blob([txt],{type:'text/plain;charset=utf-8'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='择日通书-记录-'+new Date().toISOString().slice(0,10)+'.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500);
  }catch(e){
    var w=window.open('','_blank'); if(w){ w.document.write('<pre>'+txt.replace(/</g,'&lt;')+'</pre>'); }
  }
}
function ltClearAll(){
  if(!confirm('确定清空本机的倒数日与笔记？此操作不可撤销，建议先导出。')) return;
  localStorage.removeItem(LT_KEY_LS); localStorage.removeItem(LT_KEY_NT);
  ltRender(); ltNoteRender(); alert('已清空');
}

/* ---------- 真太阳时 / 日出日落 ---------- */
function ltEoT(d){ /* 均时差，分钟，近似式 */
  var n=Math.floor((d-Date.UTC(d.getFullYear(),0,0))/86400000);
  var B=2*Math.PI*(n-81)/364;
  return 9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B);
}
function ltSolar(){
  var out=document.getElementById('ltSolarOut'); if(!out) return;
  var lng=+document.getElementById('ltLng').value, lat=+document.getElementById('ltLat').value;
  var wv=document.getElementById('ltWhen').value;
  var d=wv?new Date(wv):new Date();
  if(isNaN(d.getTime())){ out.innerHTML='<span style="color:#9c2c2c">时间格式不对</span>'; return; }
  var off=(lng-120)*4, eot=ltEoT(d);
  var trueMin=d.getHours()*60+d.getMinutes()+off+eot;
  var hh=Math.floor(trueMin/60), mm=Math.round(trueMin%60);
  if(mm===60){ mm=0; hh++; }
  hh=(hh%24+24)%24;
  var p=function(x){return (x<10?'0':'')+x;};
  /* 日出日落：NOAA 简化 */
  var n=Math.floor((d-Date.UTC(d.getFullYear(),0,0))/86400000);
  var decl=23.44*Math.sin(2*Math.PI*(284+n)/365)*Math.PI/180;
  var latR=lat*Math.PI/180;
  var cosH=(Math.sin(-0.833*Math.PI/180)-Math.sin(latR)*Math.sin(decl))/(Math.cos(latR)*Math.cos(decl));
  var sunInfo='';
  if(cosH>1) sunInfo='此日该纬度极夜（无日出）';
  else if(cosH<-1) sunInfo='此日该纬度极昼（无日落）';
  else{
    var H=Math.acos(cosH)*180/Math.PI, noon=12-off/60-eot/60;
    var sr=noon-H/15, ss=noon+H/15;
    var fmt=function(v){ v=(v+24)%24; var h=Math.floor(v), m=Math.round((v-h)*60); if(m===60){m=0;h++;} return p(h%24)+':'+p(m); };
    sunInfo='日出（北京时）约 '+fmt(sr)+'　日落约 '+fmt(ss)+'　昼长约 '+(H/7.5).toFixed(2)+' 小时';
  }
  out.innerHTML='<b>真太阳时：</b>'+p(hh)+':'+p(mm)+
    '　（北京时间 '+p(d.getHours())+':'+p(d.getMinutes())+'，经度修正 '+(off>0?'+':'')+off.toFixed(1)+' 分，均时差 '+(eot>0?'+':'')+eot.toFixed(1)+' 分）<br>'+
    '<b>'+sunInfo+'</b>';
}

/* ---------- 时区 ---------- */
var LT_TZ=[
 ['中国·北京','Asia/Shanghai'],['中国·乌鲁木齐','Asia/Urumqi'],['香港','Asia/Hong_Kong'],
 ['日本·东京','Asia/Tokyo'],['韩国·首尔','Asia/Seoul'],['新加坡','Asia/Singapore'],
 ['泰国·曼谷','Asia/Bangkok'],['迪拜','Asia/Dubai'],['印度·新德里','Asia/Kolkata'],
 ['英国·伦敦','Europe/London'],['法国·巴黎','Europe/Paris'],['德国·柏林','Europe/Berlin'],
 ['俄罗斯·莫斯科','Europe/Moscow'],['美国·纽约','America/New_York'],['美国·芝加哥','America/Chicago'],
 ['美国·洛杉矶','America/Los_Angeles'],['加拿大·温哥华','America/Vancouver'],
 ['巴西·圣保罗','America/Sao_Paulo'],['澳大利亚·悉尼','Australia/Sydney'],['新西兰·奥克兰','Pacific/Auckland']
];
function ltTzInit(){
  var f=document.getElementById('ltTzFrom'), t=document.getElementById('ltTzTo');
  if(!f||f.options.length) return;
  var s='';
  LT_TZ.forEach(function(z,i){ s+='<option value="'+z[1]+'">'+z[0]+'</option>'; });
  f.innerHTML=s; t.innerHTML=s;
  f.value='Asia/Shanghai'; t.value='Asia/New_York' in {}?'Asia/Shanghai':'America/New_York';
}
function ltTz(){
  var out=document.getElementById('ltTzOut'); if(!out) return;
  var wv=document.getElementById('ltTzTime').value;
  var from=document.getElementById('ltTzFrom').value, to=document.getElementById('ltTzTo').value;
  if(!wv){ out.innerHTML='<span style="color:#9c2c2c">请先选时间</span>'; return; }
  /* 把用户输入的“当地时间”按 from 时区解释 */
  var parts=wv.split('T'), y=+parts[0].slice(0,4), mo=+parts[0].slice(5,7), dd=+parts[0].slice(8,10);
  var hh=+parts[1].slice(0,2), mi=+parts[1].slice(3,5);
  var guess=Date.UTC(y,mo-1,dd,hh,mi);
  var fmtIn=function(tz,ms){
    try{
      return new Intl.DateTimeFormat('zh-CN',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms));
    }catch(e){ return new Date(ms).toLocaleString(); }
  };
  /* 迭代求该时区的真实 UTC */
  var ms=guess, i;
  for(i=0;i<3;i++){
    var show=fmtIn(from,ms);
    var m2=show.match(/(\d{4})\/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})/);
    if(!m2) break;
    var wanted=Date.UTC(y,mo-1,dd,hh,mi);
    var got=Date.UTC(+m2[1],+m2[2]-1,+m2[3],+m2[4],+m2[5]);
    ms=ms+(wanted-got);
  }
  var nm=LT_TZ.filter(function(z){return z[1]===to;})[0];
  var of=LT_TZ.filter(function(z){return z[1]===from;})[0];
  out.innerHTML='<b>'+(of?of[0]:from)+'</b> '+fmtIn(from,ms)+'　→　<b>'+(nm?nm[0]:to)+'</b> '+fmtIn(to,ms);
}

/* ---------- 主题 ---------- */
function ltSetTheme(){
  var v=document.getElementById('ltTheme').value;
  document.documentElement.dataset.theme=v;
  try{ localStorage.setItem('zeri_theme',v); }catch(e){}
}
function ltBoot(){
  var t=null; try{ t=localStorage.getItem('zeri_theme'); }catch(e){}
  if(t){ document.documentElement.dataset.theme=t; var sel=document.getElementById('ltTheme'); if(sel) sel.value=t; }
  var w=document.getElementById('ltWhen');
  if(w&&!w.value){ var d=new Date(), p=function(x){return (x<10?'0':'')+x;};
    w.value=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes()); }
  var dt=document.getElementById('ltDate');
  if(dt&&!dt.value){ var t2=new Date(Date.now()+86400000*30); var q=function(x){return (x<10?'0':'')+x;};
    dt.value=t2.getFullYear()+'-'+q(t2.getMonth()+1)+'-'+q(t2.getDate()); }
  var t3=document.getElementById('ltTzTime');
  if(t3&&!t3.value){ t3.value=w?w.value:''; }
  ltTzInit(); ltRender(); ltNoteRender();
}
document.addEventListener('DOMContentLoaded',function(){ try{ ltBoot(); }catch(e){} });

