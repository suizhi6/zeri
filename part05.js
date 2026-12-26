
/* ===== 数字吉凶（手机号 / 车牌号 / 楼层号） ===== */
var NUM_JI={
  daJi:[1,3,5,7,8,11,13,15,16,17,18,21,23,24,25,31,32,33,35,37,39,41,45,47,48,52,57,61,63,65,67,68,81],
  ji:[6,27,29,30,36,38,40,42,43,49,50,51,55,58,62,71,73,75,77,78,80],
  xiong:[2,4,9,10,12,14,19,20,22,26,28,34,44,46,53,54,56,59,60,64,66,69,70,72,74,76,79]
};
function numEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function numGrade(n){
  if(NUM_JI.daJi.indexOf(n)>-1)return['大吉','#8e2a1c'];
  if(NUM_JI.ji.indexOf(n)>-1)return['吉','#b8860b'];
  if(NUM_JI.xiong.indexOf(n)>-1)return['凶','#555'];
  return['半吉','#7a6a3f'];
}
function numWuXing(n){
  var map={1:'水',6:'水',2:'火',7:'火',3:'木',8:'木',4:'金',9:'金',5:'土',10:'土'};
  var t=((n-1)%10)+1; return map[t]||'土';
}
function numMod80(v){v=v%80;return v===0?80:v;}
function numCalc(){
  var type=document.querySelector('input[name=numType]:checked').value;
  var raw=document.getElementById('numInput').value.trim();
  var out=document.getElementById('numOut');
  if(!raw){out.innerHTML='<div class="zt-note">请先输入号码或楼层号。</div>';return;}
  var n,label=type==='phone'?'手机号':type==='plate'?'车牌号':'楼层号';
  if(type==='floor'){
    if(!/^\d+$/.test(raw)){out.innerHTML='<div class="zt-note">楼层号请填整数。</div>';return;}
    n=numMod80(parseInt(raw,10));
  }else{
    var digits=String(raw).replace(/\D/g,'');
    if(!digits){out.innerHTML='<div class="zt-note">未识别到数字，请重新输入。</div>';return;}
    n=numMod80(parseInt(digits.slice(-4),10));
  }
  var g=numGrade(n),wx=numWuXing(n);
  var dict={大吉:'数理大吉，根基稳固，财源顺遂，百事可为。',吉:'数理平和，运势平稳，稳中求进，亦有所成。',半吉:'数理吉凶参半，宜守宜稳，谨慎经营，可保平安。',凶:'数理偏凶，不宜倚重；如已选用，宜审慎行事并配合他法化解。'};
  out.innerHTML='<div class="lt-out" style="margin-top:10px;line-height:1.9">'
    +'<div>所测：<b>'+label+'</b>　'+numEsc(raw)+'</div>'
    +'<div>数理数：<b style="color:'+g[1]+'">'+n+'</b>　吉凶：<b style="color:'+g[1]+'">'+g[0]+'</b>　五行：'+wx+'</div>'
    +'<div class="zt-note">'+dict[g[0]]+'</div></div>';
}
function numTypeSync(){
  var type=document.querySelector('input[name=numType]:checked').value;
  var inp=document.getElementById('numInput');
  if(type==='phone'){inp.maxLength=11;inp.placeholder='输入 11 位手机号';inp.setAttribute('inputmode','numeric');}
  else if(type==='plate'){inp.maxLength=12;inp.placeholder='输入车牌号（含字母数字）';inp.setAttribute('inputmode','text');}
  else{inp.maxLength=4;inp.placeholder='输入楼层号（整数）';inp.setAttribute('inputmode','numeric');}
}
document.querySelectorAll('input[name=numType]').forEach(function(r){r.onchange=function(){numTypeSync();document.getElementById('numOut').innerHTML='';};});
numTypeSync();
