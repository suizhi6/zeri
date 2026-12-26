
    (function(){
      var bar=document.getElementById('newsFilter');
      if(!bar) return;
      bar.addEventListener('click',function(e){
        var b=e.target.closest?e.target.closest('.nf'):null;
        if(!b) return;
        var t=b.getAttribute('data-nf');
        bar.querySelectorAll('.nf').forEach(function(x){x.classList.remove('on');});
        b.classList.add('on');
        document.querySelectorAll('#newsList p').forEach(function(p){
          p.style.display=(t==='all'||p.getAttribute('data-tag')===t)?'':'none';
        });
      });
    })();
    