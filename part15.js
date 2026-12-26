
window.MSM=(function(){
  var D=window.MSMD.chs, JN=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
  var GROUPS=[['甲乙','甲'],['丙丁','丙'],['戊己','戊'],['庚辛','庚'],['壬癸','壬']];
  function find(pred){ for(var i=0;i<D.length;i++) if(pred(D[i])) return D[i]; return null; }
  function byTitle(name){ return find(function(a){ return a.t===name; }); }
  function cut(s,n){ s=s.replace(/^\s+/,''); return s.length>n? s.slice(0,n)+'…':s; }
  function block(f,key){
    if(!f) return '';
    var t=f.x, re=new RegExp(key+'日','g'), ms=[], m;
    while((m=re.exec(t))) ms.push(m.index);
    return t;
  }
  function monthDay(c){
    var f=byTitle('论十二月支得日干吉凶'); if(!f) return '';
    var raw=f.x, z=c.p.zhis[1], dg=c.dg, marks=[], re=/([子丑寅卯辰巳午未申酉戌亥])月(甲乙|丙丁|戊己|庚辛|壬癸)日/g, m;
    while((m=re.exec(raw))) marks.push([m.index,m[1],m[2]]);
    var block='';
    for(var i=0;i<marks.length;i++){ if(marks[i][1]===z){ block=raw.slice(marks[i][0], i+1<marks.length?marks[i+1][0]:raw.length); break; } }
    if(!block) return '';
    var g='壬癸';
    for(var j=0;j<GROUPS.length;j++){ if(GROUPS[j][1].indexOf(dg)>=0){ g=GROUPS[j][0]; break; } }
    var gre=/([甲乙丙丁戊己庚辛壬癸]{2})日/g, gm, gpos=[];
    while((gm=gre.exec(block))) gpos.push([gm.index,gm[1]]);
    for(var k=0;k<gpos.length;k++){
      if(gpos[k][1]===g){
        var end=k+1<gpos.length?gpos[k+1][0]:block.length;
        return {mz:z,dg:dg,txt:block.slice(gpos[k][0],end).replace(/[△\s]+$/,'')};
      }
    }
    return null;
  }
  function match(c){
    var rows=[];
    var md=monthDay(c);
    if(md&&md.txt) rows.push('【卷四·月令日干｜'+md.mz+'月'+md.dg+'日】'+md.txt);
    var CANG=window.MZ.CANG, ben=(CANG[c.p.zhis[1]]||[])[0], ss=window.MING.SS_NAME(c.dg,ben);
    var mp={'正官':'论正官','七杀':'论偏官','正财':'论正财','偏财':'论偏财','正印':'论印绶','偏印':'论印绶','食神':'论食神','伤官':'论伤官','比肩':'论建禄','劫财':'论建禄'};
    if(mp[ss]){
      var f=byTitle(mp[ss]);
      if(f) rows.push('【卷'+JN[f.v]+'·'+f.t+'｜月令'+ss+'】'+cut(f.x,520));
    }
    var tp='六'+c.dg+'日'+c.p.gans[3]+c.p.zhis[3]+'时断';
    var tf=find(function(a){ return a.t.indexOf(tp)===0; });
    if(tf) rows.push('【卷'+JN[tf.v]+'·'+tf.t+'】'+cut(tf.x,420));
    if(c.inp&&c.inp.sex==='F'){ var nv=byTitle('论女命'); if(nv) rows.push('【卷七·论女命】'+cut(nv.x,520)); }
    var kf=byTitle('看命口诀');
    if(kf){
      var i=kf.x.indexOf('凡正官一位'), j2=kf.x.indexOf('凡印不论');
      if(i>0&&j2>i) rows.push('【卷十·看命口诀｜十神多寡】'+kf.x.slice(i,j2+ (kf.x.slice(j2).indexOf('。')+1)));
    }
    rows.push('以上为《三命通会》原文节录（明·万民英），传统命理参考，非科学结论；全篇可在「三命通会」页签检索阅读，各家取用略有差异，宜请先生复核。');
    return rows;
  }
  function fmt(x){
    var out=[], buf='', s=x.replace(/\s+/g,'');
    var parts=s.split('。');
    for(var i=0;i<parts.length;i++){
      if(!parts[i]) continue;
      buf+=parts[i]+'。';
      if(buf.length>60){ out.push(buf); buf=''; }
    }
    if(buf) out.push(buf);
    return out.map(function(p){ return '<p style="margin:0 0 8px;line-height:2;text-indent:0">'+p+'</p>'; }).join('');
  }
  function init(){
    var box=document.getElementById('smList'); if(!box||box.dataset.done) return; box.dataset.done='1';
    function volList(v){
      return D.map(function(a,i){ return {a:a,i:i}; }).filter(function(o){ return o.a.v===v; });
    }
    function render(q){
      q=(q||'').trim();
      var html='';
      if(q){
        var hits=[];
        D.forEach(function(a,i){ if(a.t.indexOf(q)>=0||a.x.indexOf(q)>=0) hits.push({a:a,i:i}); });
        html='<p class="mg-line" style="margin:6px 0 10px">检索“'+q+'”，命中 '+hits.length+' 篇：</p>'+hits.map(function(o){
          return '<div class="sm-item" data-i="'+o.i+'"><b>卷'+JN[o.a.v]+'·'+o.a.t+'</b><span class="sm-sub">'+o.a.x.replace(/\s+/g,'').slice(0,40)+'…</span></div>';
        }).join('')||'<p class="mg-line">未检索到。</p>';
      } else {
        for(var v=1;v<=12;v++){
          var ls=volList(v); if(!ls.length) continue;
          html+='<details class="sm-vol"><summary><b>卷'+JN[v]+'</b><span class="sm-cnt">'+ls.length+' 篇</span></summary>'+
            ls.map(function(o){ return '<div class="sm-item" data-i="'+o.i+'">'+o.a.t+'</div>'; }).join('')+'</details>';
        }
      }
      box.innerHTML=html;
    }
    render('');
    box.addEventListener('click',function(e){
      var it=e.target.closest('.sm-item'); if(!it) return;
      var a=D[+it.dataset.i]; var r=document.getElementById('smReader');
      r.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="color:#7a5a1e">卷'+JN[a.v]+'·'+a.t+'</b><span id="smClose" style="color:#96762c;font-size:13px;cursor:pointer">收起</span></div>'+fmt(a.x);
      r.style.display='block';
      r.scrollIntoView({behavior:'smooth',block:'start'});
      var cl=document.getElementById('smClose'); if(cl) cl.onclick=function(){ r.style.display='none'; };
    });
    var inp=document.getElementById('smSearch');
    if(inp) inp.addEventListener('input',function(){ render(inp.value); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  return {match:match,init:init};
})();


