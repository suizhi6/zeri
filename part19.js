
(function(){
function g(id){return document.getElementById(id);}
function v(id){var e=g(id); return e?e.value:'';}
function n(id){var x=v(id); return x===''?0:parseInt(x,10);}
function set(id,val){var e=g(id); if(e) e.value=val;}
function fillNow(){
  var d=new Date();
  set('zfY',d.getFullYear()); set('zfM',d.getMonth()+1); set('zfD',d.getDate());
  set('zfH',d.getHours()); set('zfMi',d.getMinutes());
}
function collect(){
  var y=n('zfY'),m=n('zfM'),d=n('zfD'),h=n('zfH'),mi=n('zfMi');
  return {y:y,m:m,d:d,h:h,mi:mi, sex:(g('zfSex')?g('zfSex').value:'M'),
    by:n('zfBY'),bm:n('zfBM'),bd:n('zfBD'),bh:n('zfBH'),
    iy:y,im:m,id:d,ih:h,               /* 发病/失物：默认同所填时间 */
    lostY:y,lostM:m,lostD:d,lostH:h};
}
function shortTitle(t){ return t.replace(/^[一二三四五六七八九十]+、/,''); }
function paint(S,onlyKw){
  var out=g('zfOut'); if(!out) return;
  var sec=null;
  if(onlyKw) S.forEach(function(x){ if(x.t.indexOf(onlyKw)>=0) sec=x; });
  if(onlyKw && !sec){
    var miss=[];
    S.forEach(function(x){ if(x.t.indexOf('未推算')>=0) x.rows.forEach(function(r){ if(r.indexOf(onlyKw)>=0) miss.push(r.replace(/^⊙ /,'')); }); });
    var msg=miss.length?miss[0]:'该掌暂无法推算，请核对时间。';
    out.innerHTML='<div class="zf-sec"><div class="zf-h">'+onlyKw+'</div><div class="zf-l">⊙ '+msg+'</div></div>';
    window._zfText=[{t:onlyKw,rows:['⊙ '+msg]}];
  }else{
    var list=onlyKw?[sec]:S;
    out.innerHTML=list.map(function(s){
      var h=shortTitle(s.t);
      return '<div class="zf-sec"><div class="zf-h">'+h+'</div>'+
        s.rows.map(function(r){return '<div class="zf-l">'+r+'</div>';}).join('')+'</div>';
    }).join('');
    window._zfText=list;
  }
  var bar=g('zfBar'); if(bar) bar.style.display='block';
  var o=g('zfOut'); if(o) o.scrollIntoView({behavior:'smooth',block:'start'});
}
function run(kw){
  var inp=collect();
  if(!inp.y||!inp.m||!inp.d){ alert('请先填写年月日，或点「用当前时间」'); return; }
  paint(ZF.calc(inp),kw);
}
function boot(){
  if(!v('zfY')) fillNow();
  var chips=document.querySelectorAll('.zf-chip');
  for(var i=0;i<chips.length;i++){(function(c){
    if(c._zf)return; c._zf=1;
    c.addEventListener('click',function(){ run(c.getAttribute('data-sec')||null); });
  })(chips[i]);}
  var now=g('zfNow'); if(now&&!now._zf){now._zf=1; now.addEventListener('click',function(){ fillNow(); run(null); });}
  var cb=g('zfCopyBtn'); if(cb&&!cb._zf){cb._zf=1; cb.addEventListener('click',function(){
    if(!window._zfText) return alert('请先点一个掌');
    var t=ZF.toText(window._zfText);
    if(navigator.clipboard) navigator.clipboard.writeText(t).then(function(){alert('已复制');},function(){alert('复制失败');});
    else alert('复制失败');
  });}
  var sb=g('zfSaveBtn'); if(sb&&!sb._zf){sb._zf=1; sb.addEventListener('click',function(){
    if(!window._zfText) return alert('请先点一个掌');
    var t=ZF.toText(window._zfText)+'\n\n（民俗参考，不作决策定数）\n舒清东';
    var b=new Blob([t],{type:'text/plain;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='择日掌法.txt'; a.click();
  });}
  var pb=g('zfPrintBtn'); if(pb&&!pb._zf){pb._zf=1; pb.addEventListener('click',function(){
    if(!window._zfText) return alert('请先点一个掌');
    var w=window.open('','_blank');
    w.document.write('<meta charset="utf-8"><title>择日掌法</title><style>body{font-family:serif;padding:16px;line-height:1.8}.zf-h{font-weight:700;margin:12px 0 4px}</style>'+g('zfOut').innerHTML);
    w.document.close(); w.print();
  });}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();

