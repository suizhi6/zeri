
(function(){
var S24='壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥';
var ALL=[];for(var i=0;i<24;i++)ALL.push(S24.charAt(i)+'山'+S24.charAt((i+12)%24)+'向');
function g(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function normName(v){
  v=String(v||'').replace(/[^\u4e00-\u9fa5]/g,'').replace(/戍/g,'戌').replace(/異/g,'巽').replace(/已/g,'巳');
  var m=v.match(/([壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥])山([壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥])向/);
  if(!m)return null;
  var a=m[1],b=m[2];
  if((((S24.indexOf(b)-S24.indexOf(a))%24)+24)%24!==12) return '__BAD__';
  return a+'山'+b+'向';
}
function isPan(p){
  if(/[│↑┴⊙├└┼]/.test(p)) return true;
  var sp=(p.match(/ /g)||[]).length;
  if(p.length<=60 && sp>=3 && sp/p.length>=0.32) return true;   /* 空格占位为主＝竖排盘式 */
  if(p.length<=30 && /^(外|内|盘)\s+/.test(p)) return true;
  return false;
}
/* 仅对原稿中本就独立成行的章节名做加粗，不增删改任何文字 */
function isHead(p){
  return p.length<=16 && /^(九星水法|断水|断山|长生水法|杨公云|杨公断水|刘公说|刘公水法|金井|九星点穴|点穴|穿山七十二龙|透地六十龙|先生曰|订证|订正|路断法|五子气|五丑气|认奇龙怪穴法|阳宅山分金断|阳宅坐山分金断|坐山分金断|开门|黄泉|八杀|八煞|白虎|长生山|长生水法[:：]?)/.test(p);
}
/* 原稿盘式：一个汉字占两格、一个半角空格占一格；按字符格位重排，保证列位不歪 */
function panRow(line){
  var o='',i=0,n=line.length;
  while(i<n){
    var ch=line.charAt(i);
    if(ch===' '){var k=0;while(i<n&&line.charAt(i)===' '){k++;i++;}o+='<span class="pn" style="width:'+(k*0.5)+'em"></span>';continue;}
    if(/[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffef]/.test(ch)){o+='<span class="pu">'+esc(ch)+'</span>';}
    else{o+='<span class="pn">'+esc(ch)+'</span>';}
    i++;
  }
  return '<div class="pr">'+o+'</div>';
}
function lines(arr){
  var out=[],buf=[];
  function flush(){if(buf.length){out.push('<div class="fs-pan2">'+buf.map(panRow).join('')+'</div>');buf=[];}}
  for(var i=0;i<arr.length;i++){
    var p=arr[i];
    if(isPan(p)){buf.push(p);}
    else{flush();out.push(isHead(p)?('<div class="fs-l fs-h2">'+esc(p)+'</div>'):('<div class="fs-l">'+esc(p)+'</div>'));}
  }
  flush();return out.join('');
}
function docHtml(name){
  var D0=window.FS24DOC||{};var d=(D0.docs||D0)[name];if(!d)return '';
  var h='<div class="fs-sech">◆ 坐向总论 · 分金宿度 · 开门放水 · 黄泉八煞 · 八方砂峰</div>'+lines(d.pre);
  h+='<div class="fs-sech">◆ 十二水口（逐条点开，含原稿内外盘文字盘式）</div>';
  for(var k=0;k<d.outlets.length;k++){
    var o=d.outlets[k],f=(o.body[0]||''),brief=f.length>38?f.slice(0,38)+'…':f;
    h+='<details class="fs-oc"'+(k===0?' open':'')+' data-n="'+name+'" data-i="'+k+'"><summary><b>'+esc(o.pos)+'</b><span class="fs-ocb">'+esc(brief)+'</span></summary><div class="fs-ocbody'+(k===0?'':' lazy')+'">'+(k===0?lines(o.body):'')+'</div></details>';
  }
  if(d.tail&&d.tail.length){
    h+='<div class="fs-sech">◆ 九星水法 · 断水断山 · 杨刘二公口诀 · 金井点穴 · 穿山透地（原稿续录）</div>'+lines(d.tail);
  }
  return h;
}
function docText(name){
  var D0=window.FS24DOC||{};var d=(D0.docs||D0)[name];if(!d)return '';
  var t=['《手抄底稿原版》'+name];
  t=t.concat(d.pre);
  d.outlets.forEach(function(o){t.push('【水出'+o.pos+'】');t=t.concat(o.body);});
  if(d.tail&&d.tail.length)t=t.concat(d.tail);
  return t.join('\n');
}
function appendixHtml(){
  var A=window.FS24DOC&&window.FS24DOC.appendix;
  if(!A||!A.length)return '';
  return '<div class="fs-doch"><span class="fs-tag">全书附录 · 原稿照录</span>三合风水四大局 · 九宫水法 · 龙局拨砂 · 罗盘用法等</div>'+lines(A);
}
function pad(){var w=g('fsIn');return w?String(w.value||'').trim():'';}

function showDoc(name,withFaq){
  var box=g('fsDoc');if(!box)return;
  var D1=window.FS24DOC||{};var have=(D1.docs||D1)[name];
  var html='';
  if(have){
    html='<div class="fs-doch"><span class="fs-tag">手抄底稿原版 · 原文照录未改</span>'+esc(name)+'</div>'+docHtml(name);
  }else{
    html='<div class="fs-doch"><span class="fs-tag">未收原稿</span>'+esc(name)+'</div><div class="fs-l">此山向暂无手抄底稿，下方为通行三合推算结果。</div>';
  }
  box.innerHTML=html;
  box.style.display='block';
  var bar=g('fsBar');if(bar)bar.style.display='block';
  box.scrollIntoView({behavior:'smooth',block:'start'});
}
function run(v,noScroll){
  var name=normName(v);
  if(!name){alert('请输入坐向，如：壬山丙向');return;}
  if(name==='__BAD__'){alert('坐向不合：向必须是坐山的对宫，例：壬山丙向、甲山庚向');return;}
  var r=FS24.query(v);
  var out=g('fsOut');
  var gen='';
  if(r.err){
    gen='<div class="zf-sec"><div class="zf-h">--通行推算</div><div class="zf-l">⊙ '+esc(r.err)+'</div></div>';
    window._fsText=[{t:'查无此局',rows:['⊙ '+r.err]}];
  }else{
    gen=r.secs.map(function(s){
      return '<div class="zf-sec"><div class="zf-h">--'+s.t+'</div>'+s.rows.map(function(x){return '<div class="zf-l">'+x+'</div>';}).join('')+'</div>';
    }).join('');
    window._fsText=r.secs;
  }
  if(out) out.innerHTML='<div class="zf-h" style="cursor:pointer" id="fsGenT">--通行三合推算（对照参考，默认收起，点击展开）</div><div id="fsGenBody" style="display:none">'+gen+'</div>';
  var t=g('fsGenT');if(t)t.addEventListener('click',function(){var b=g('fsGenBody');b.style.display=b.style.display==='none'?'block':'none';});
  window._fsName=name;
  showDoc(name,true);
  if(!noScroll){var dd=g('fsDoc');if(dd)dd.scrollIntoView({behavior:'smooth',block:'start'});}
}

var open=false;
function buildGrid(){
  var gr=g('fsGrid');if(!gr||gr._b)return;gr._b=1;
  var h='';
  for(var i=0;i<ALL.length;i++){
    var n=ALL[i];
    h+='<button class="fs-gb" data-n="'+n+'"><span class="fs-gn">'+(i+1)+'</span>'+n+'</button>';
  }
  gr.innerHTML=h;
  gr.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.fs-gb'):null;
    if(!b)return;
    var n=b.getAttribute('data-n');
    if(g('fsIn'))g('fsIn').value=n;
    run(n);
  });
}
function buildAll(){
  var box=g('fsAll');if(!box)return;
  if(box._loaded){box.style.display=box.style.display==='none'?'block':'none';return;}
  box._loaded=1;
  var h='';
  for(var i=0;i<ALL.length;i++){
    var n=ALL[i];
    h+='<section class="fs-block" id="fsb'+i+'"><div class="fs-bh"><span class="fs-tag2">二十四山 第'+(i+1)+'</span>'+esc(n)+'</div><div class="fs-bbody">'+docHtml(n)+'</div></section>';
  }
  box.innerHTML=h;box.style.display='block';
}
function boot(){
  buildGrid();
  (function(){
    var inp=g('fsIn'), dp=g('fsDrop');
    if(inp&&dp&&!dp._b){
      dp._b=1;
      var h='';
      for(var i=0;i<ALL.length;i++){
        h+='<div class="fs-dit" data-n="'+ALL[i]+'"><b>'+(i+1)+'. '+ALL[i]+'</b><span>点此查看 ▾</span></div>';
      }
      dp.innerHTML=h;
      inp.addEventListener('click',function(e){e.stopPropagation();dp.classList.toggle('on');});
      dp.addEventListener('click',function(e){
        var it=e.target.closest?e.target.closest('.fs-dit'):null; if(!it)return;
        var n=it.getAttribute('data-n');
        inp.value=n; dp.classList.remove('on'); run(n);
      });
      document.addEventListener('click',function(){dp.classList.remove('on');});
    }
  })();
  var btn=g('fsRunBtn');
  if(btn&&!btn._fs){btn._fs=1;btn.addEventListener('click',function(){run(pad());});}
  var ab=g('fsAllBtn');if(ab&&!ab._fs){ab._fs=1;ab.addEventListener('click',function(){buildAll();});}
  var ap=g('fsAppBtn');if(ap&&!ap._fs){ap._fs=1;ap.addEventListener('click',function(){
    var box=g('fsApp');if(!box)return;
    if(box._loaded){box.style.display=box.style.display==='none'?'block':'none';return;}
    box._loaded=1;box.innerHTML=appendixHtml();box.style.display='block';
    box.scrollIntoView({behavior:'smooth',block:'start'});
  });}
  var cb=g('fsCopy');if(cb&&!cb._fs){cb._fs=1;cb.addEventListener('click',function(){
    var t=docText(window._fsName);
    if(!t)return alert('请先查询');
    if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){alert('已复制底稿原文');},function(){alert('复制失败');});
    else alert('复制失败');
  });}
  var sb=g('fsSave');if(sb&&!sb._fs){sb._fs=1;sb.addEventListener('click',function(){
    var t=docText(window._fsName);
    if(!t)return alert('请先查询');
    t+='\n\n（传统民俗地理资料，仅供学习参考）\n舒清东';
    var b=new Blob([t],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download='二十四山_'+(window._fsName||'')+'.txt';a.click();
  });}
  var pb=g('fsPrint');if(pb&&!pb._fs){pb._fs=1;pb.addEventListener('click',function(){
    if(!window._fsName)return alert('请先查询');
    var w=window.open('','_blank');
    w.document.write('<meta charset="utf-8"><title>'+window._fsName+'</title><style>body{font-family:serif;padding:16px;line-height:1.9}.fs-pan2{background:#f9f4e4;border:1px dashed #dfcda0;border-radius:6px;padding:8px;margin:8px 0;overflow-x:auto}.pr{font-size:11.5px;line-height:1.5;white-space:nowrap}.pu{display:inline-block;width:1em;text-align:center;vertical-align:top}.pn{display:inline-block;width:.5em;text-align:center;vertical-align:top}.fs-sech{font-weight:700;margin:14px 0 6px;color:#7a5a1e}.fs-l{margin:2px 0}.fs-oc{margin:8px 0}.fs-oc b{color:#8b5a00}</style>'+g('fsDoc').innerHTML);
    w.document.close();w.print();
  });}
  /* 水口正文按需渲染，点开时才生成盘式 */
  function lazyFill(container){
    if(!container||container._lz)return;container._lz=1;
    container.addEventListener('click',function(e){
      var sm=e.target.closest?e.target.closest('summary'):null;
      if(!sm)return;
      var det=sm.parentNode;if(!det||!det.getAttribute('data-n'))return;
      var body=det.querySelector('.fs-ocbody');if(!body||!body.classList.contains('lazy'))return;
      var D=window.FS24DOC||{},nm=det.getAttribute('data-n'),idx=+det.getAttribute('data-i');
      var d0=(D.docs||D)[nm];if(!d0||!d0.outlets[idx])return;
      body.classList.remove('lazy');body.innerHTML=lines(d0.outlets[idx].body);
    });
  }
  lazyFill(g('fsDoc'));lazyFill(g('fsAll'));
  var demo=document.querySelectorAll('.fs-demo');
  for(var i=0;i<demo.length;i++){(function(c){c.addEventListener('click',function(){if(g('fsIn'))g('fsIn').value=c.textContent.trim();run(c.textContent.trim());});})(demo[i]);}
  if(g('fsIn')&&!g('fsIn').value)g('fsIn').value='壬山丙向';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.FS24UI={run:run,showDoc:showDoc,docText:docText,appendixHtml:appendixHtml,ALL:ALL};
})();

