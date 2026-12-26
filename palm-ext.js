
(function(){
  var N=['天乾','天罗','地网','泰山','五庙','百鬼','家先','喜东','带杠','禄尽','马倒','地坤'];
  var D=[
    ['长生','吉','天乾长生之地，根基牢，病轻可愈，诸事平稳。'],
    ['病缠','凶','天罗缠绕，病势缠绵反复，久病拖尾难速愈。'],
    ['病缠','凶','地网缠身，病久反复，时好时坏，宜静养。'],
    ['凶险','凶','泰山压顶，阻力重重，大事勿用，防阴煞。'],
    ['五庙','凶','五庙神煞作祟，阴气犯主，宜祭解祈福。'],
    ['百鬼','凶','百鬼侵扰，阴气偏重，宜化纸钱、行善解厄。'],
    ['家先','凶','家先不安、亡人未妥，宜追荐超度。'],
    ['丧车','凶','喜东（丧车）临门，灾病加重，凶。'],
    ['重病','凶','带杠压身，病痛缠身，凶，宜速解。'],
    ['禄绝','大凶','禄尽气绝，生机将尽，大凶。'],
    ['马倒','大凶','马倒人翻，禄绝马倒入黄泉，大凶。'],
    ['长生','吉','地坤长生之地，厚德载物，虽病可救。']
  ];
  var ZHI=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var COLS=['食','中','无','小'];
  var CL={年:'#2b5cb8',月:'#1f6b4f',日:'#b06a00',时:'#a5321c'};
  var palmEl=document.getElementById('sdPalm'), outEl=document.getElementById('sdOut');
  if(!palmEl||!outEl) return;
  var marks={}, locked=false, lastMode='manual';

  /* 时辰下拉 */
  var hs=document.getElementById('sdH');
  if(hs){ hs.innerHTML=ZHI.map(function(z,i){return '<option value="'+i+'">'+z+'时（'+String((23+i*2)%24).padStart(2,'0')+'-'+String((1+i*2)%24).padStart(2,'0')+'点）</option>';}).join(''); }

  function idx(x){ return ((x%12)+12)%12; }
  function drawPalm(){
    var h='<div style="max-width:380px">'+
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;font-size:11px;color:#8a7a5e;text-align:center;margin-bottom:3px">'+
      COLS.map(function(t){return '<div>'+t+'指</div>';}).join('')+'</div>'+
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">';
    for(var r=0;r<3;r++){
      for(var c=0;c<4;c++){
        var i=c*3+r, mk=marks[i];
        var bg='#fffdf6', bc='#e2d6c0', tc='#5a5348';
        if(mk&&mk.length===1){ bg='#f6f1e2'; bc=CL[mk[0]]; tc=CL[mk[0]]; }
        else if(mk&&mk.length>1){ bg='#a5321c'; bc='#a5321c'; tc='#fff3e0'; }
        h+='<div class="sd-cell" data-i="'+i+'" style="border:1.5px solid '+bc+';border-radius:6px;background:'+bg+';color:'+tc+';padding:8px 2px;text-align:center;font-size:13px;line-height:1.45;cursor:pointer">'
          +'<b>'+N[i]+'</b><div style="font-size:10px;opacity:.8;min-height:13px">'+(mk?mk.join('·'):'&nbsp;')+'</div></div>';
      }
    }
    h+='</div></div>';
    palmEl.innerHTML=h;
    [].forEach.call(palmEl.querySelectorAll('.sd-cell'),function(c){
      c.onclick=function(){ showOne(Number(c.dataset.i)); };
    });
  }
  function showOne(i){
    var d=D[i];
    outEl.innerHTML='<div class="zf-sec"><div class="zf-h">'+N[i]+'【'+d[0]+'·'+d[1]+'】</div>'+
      '<div class="zf-l">⊙ 断：'+d[2]+'</div>'+
      '<div class="zf-l">⊙ 点别的宫位可换断；点上方「生辰／发病自动推算」可按年月日时自动落宫。</div></div>';
    outEl.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function auto(){
    var g=function(id){ var e=document.getElementById(id); return e?e.value:''; };
    var y=Number(g('sdY')), m=Number(g('sdM')), d=Number(g('sdD')), shi=Number(g('sdH')||0), sex=g('sdSex');
    if(!y||!m||!d){ alert('请填农历年、月、日'); return; }
    var dir=(sex==='F')?-1:1, base=(sex==='F')?11:0;
    var yz=idx(y-4);
    var yi=idx(base+dir*yz), mi=idx(yi+dir*(m-1)), di=idx(mi+dir*(d-1)), hi=idx(di+dir*shi);
    marks={}; [['年',yi],['月',mi],['日',di],['时',hi]].forEach(function(o){ (marks[o[1]]=marks[o[1]]||[]).push(o[0]); });
    var dups=[];
    Object.keys(marks).forEach(function(k){ if(marks[k].length>1) dups.push(N[k]+'（'+marks[k].join('、')+'交重）'); });
    var key=dups.length?Number(Object.keys(marks).filter(function(k){return marks[k].length>1;})[0]):hi;
    drawPalm();
    outEl.innerHTML='<div class="zf-sec"><div class="zf-h">推算结果</div>'+
      '<div class="zf-l">⊙ 起法：年上起月，月上起日，日上起时；'+(sex==='F'?'女自地坤逆行':'男自天乾顺行')+'。</div>'+
      '<div class="zf-l">⊙ 年支：'+ZHI[yz]+'　年落【'+N[yi]+'】　月落【'+N[mi]+'】　日落【'+N[di]+'】　时落【'+N[hi]+'】</div>'+
      '<div class="zf-l">⊙ 交重：'+(dups.length?dups.join('；'):'四位不相交重，取所局之时临节断之（时宫【'+N[hi]+'】）')+'</div>'+
      '<div class="zf-l">⊙ 断：'+N[key]+'【'+D[key][0]+'·'+D[key][1]+'】'+D[key][2]+'</div></div>';
    outEl.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  [].forEach.call(document.querySelectorAll('.sd-tab'),function(b){
    b.onclick=function(){
      var m=b.dataset.m; lastMode=m;
      [].forEach.call(document.querySelectorAll('.sd-tab'),function(x){ x.classList.remove('on'); x.style.background=''; });
      b.classList.add('on'); b.style.background='#f6efd8';
      document.getElementById('sdAuto').style.display = (m==='auto'?'block':'none');
      if(m==='manual'){ marks={}; drawPalm(); outEl.innerHTML=''; }
    };
  });
  var runBtn=document.getElementById('sdRun'); if(runBtn) runBtn.onclick=auto;
  var nowBtn=document.getElementById('sdFillNow'); if(nowBtn) nowBtn.onclick=function(){
    var n=new Date();
    document.getElementById('sdY').value=n.getFullYear();
    document.getElementById('sdM').value=n.getMonth()+1;
    document.getElementById('sdD').value=n.getDate();
    document.getElementById('sdH').value=Math.floor((n.getHours()+1)/2)%12;
  };
  drawPalm();
})();
