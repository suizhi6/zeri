
/* ============ 周堂 / 杂占 / 相术 三模块 ============ */
/* 说明：本文件为"周堂择吉""杂占""相术"三页签的数据与计算逻辑。
   周堂：按农历大小月＋日期逐日推位；嫁娶用广传口诀，其余类别给出可自行修改的通用模板。
   杂占：玉匣记系民间流传本；相术：由用户勾选特征生成断语（不含图像自动识别）。 */

/* ---------- 农历转换（本模块自带，用 NL_LUNAR 表） ---------- */
function ztJdn(y,m,d){ var a=Math.floor((14-m)/12), yy=y+4800-a, mm=m+12*a-3;
  return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045; }
function ztLunarTable(){ return (window.NL_LUNAR||[]); }
function ztRow(y){ var T=ztLunarTable(); for(var i=0;i<T.length;i++){ if(T[i][0]===y) return T[i]; } return null; }
function ztSolarToLunar(y,m,d){
  var T=ztLunarTable(); if(!T.length) return null;
  var target=ztJdn(y,m,d), row=null, base=null;
  for(var i=0;i<T.length;i++){
    var sp=T[i][1].split('-'), j0=ztJdn(+sp[0],+sp[1],+sp[2]);
    var j1=(i+1<T.length)?(function(){var q=T[i+1][1].split('-');return ztJdn(+q[0],+q[1],+q[2]);})():99999999;
    if(target>=j0 && target<j1){ row=T[i]; base=j0; break; }
  }
  if(!row) return null;
  var ms=row[2].split('|'), off=target-base, acc=0;
  for(var k=0;k<ms.length;k++){
    var a=ms[k].split(':'), len=+a[2];
    if(off<acc+len) return {y:+row[0], m:+a[0], leap:(+a[1])?1:0, d:off-acc+1, len:len};
    acc+=len;
  }
  return null;
}
function zdLunarMonthLen(ly,lm,leap){
  var row=ztRow(ly); if(!row) return 30;
  var ms=row[2].split('|');
  for(var i=0;i<ms.length;i++){ var a=ms[i].split(':'); if(+a[0]===lm && ((+a[1])?1:0)===(leap?1:0)) return +a[2]; }
  return 30;
}

/* ---------- 周堂类别 ---------- */
var ZT_KINDS={
  jiaqu:{ n:'嫁娶周堂（定点）', p:'夫,姑,堂,翁,第,灶,妇,厨', g:'堂,第,灶,厨',
    sb:'夫', ss:'妇',
    jue:'嫁娶周堂：大月从「夫」顺行，小月从「妇」逆行；值堂、第、灶、厨为吉，值夫、妇不利新人，值翁、姑则翁姑宜避。',
    note:'翁姑不在场（或已故、或另居不临）则值翁、姑不妨；值夫、妇者民俗谓不利新郎新娘，多不用此日。',
    fixed:true },
  nazhui:{ n:'纳婿周堂（入赘）', p:'翁,姑,夫,妇,堂,第,厨,灶', g:'堂,第,厨,灶',
    sb:'翁', ss:'灶',
    jue:'入赘纳婿，另起一周堂。大月从首位顺行，小月从末位逆行，值堂、第、厨、灶为吉。',
    note:'入赘不比常娶，传本多与嫁娶周堂分论；此处八位为通用模板，可按师传本改。', fixed:false },
  ruzhai:{ n:'入宅周堂（高级择日全书本）', p:'月清六道,台看,三徒,昌盛,三刑,家亡,定行程,三才,天福,五离,天严,玉堂天良,玄武,地耗,月福', g:'月清六道,台看,昌盛,三才,天福,玉堂天良,月福',
    sb:'月清六道', ss:'玉堂天良',
    jue:'入宅周堂：大月初一从「月清六道」起顺行，小月初一从「玉堂天良」起逆行；值玉堂、天良、月清、三才、昌盛、台看、天福、月福为吉，三刑、家亡、五离、天严、玄武、地耗、三徒、六道避之。',
    note:'本式依所传《高级择日全书》抄本录入；台看、定行程等名氏照抄本原样，各家传本若有异，可在下方高级栏改顺序与吉位。', fixed:false },
  xianghuo:{ n:'安香火周堂（高级择日全书本）', p:'安,天,利,师,富,害,灾,煞', g:'安,天,利,师,富',
    sb:'安', ss:'天',
    jue:'安香火周堂例：大月从「安」向「利」顺行，小月从「天」向「利」逆行；安香火福神若遇神在日，合此周堂上吉。吉位为安、天、利、师、富；害、灾、煞位忌用。',
    note:'本式依所传抄本录入；八位环位顺序与吉位可在下方高级栏按师传本校正。', fixed:false },
  chuling:{ n:'出灵周堂（起灵出殡）', p:'亡,孝,夫,妇,堂,第,厨,灶', g:'亡,堂,第',
    sb:'亡', ss:'孝',
    jue:'出灵：大月从「亡」起顺行，小月从「孝」起逆行，值亡、堂、第为吉。',
    note:'出灵趋速，民俗以值「亡」位为最合；值夫、妇、厨、灶者多避。', fixed:false },
  anzang:{ n:'安葬周堂（下葬落圹）', p:'亡,孝,子,孙,堂,第,厨,灶', g:'亡,堂,第',
    sb:'亡', ss:'孝',
    jue:'安葬周堂：大月从「亡」起顺行，小月从「孝」起逆行，值亡、堂、第为吉，值子孙者主妨。',
    note:'安葬最忌值「子、孙」位，民俗谓不利于孙；值亡人为正合，值堂、第亦可用。', fixed:false },
  chuling2:{ n:'除灵周堂（除服收灵）', p:'灵,孝,夫,妇,堂,第,厨,灶', g:'灵,堂,第',
    sb:'灵', ss:'孝',
    jue:'除灵（除服、收灵位）：大月从「灵」起顺行，小月从「孝」起逆行，值灵、堂、第为吉。',
    note:'除灵属收尾之礼，民俗取「灵」位以了其事；值夫、妇者避。', fixed:false },
  baihu:{ n:'白虎周堂', p:'龙,虎,堂,第,厨,灶,夫,妇', g:'堂,第,厨,灶',
    sb:'龙', ss:'虎',
    jue:'白虎周堂：大月从「龙」起顺行，小月从「虎」起逆行，值「虎」为白虎当值，民俗大忌。',
    note:'白虎值日民俗谓主血光、口舌，婚嫁入宅多不用；值堂、第、厨、灶则可用。', fixed:false }
};

/* ---------- 周堂计算 ---------- */
function ztPos(day,pos,sb,ss,isBig){
  var n=pos.length;
  var s=isBig?sb:ss;
  var si=pos.indexOf(s); if(si<0) si=0;
  var dir=isBig?1:-1;
  return ((si+dir*(day-1))%n+n)%n;
}
function ztRun(){
  var out=document.getElementById('ztOut'), tb=document.getElementById('ztTable'), tip=document.getElementById('ztTip');
  if(!out) return;
  var kindKey=document.getElementById('ztKind').value;
  var K=ZT_KINDS[kindKey]||ZT_KINDS.jiaqu;
  var pos=(document.getElementById('ztPos').value||K.p).split(/[,，\s]+/).filter(Boolean);
  var good=(document.getElementById('ztGood').value||K.g).split(/[,，\s]+/).filter(Boolean);
  var sb=(document.getElementById('ztSb').value||K.sb).trim(), ss=(document.getElementById('ztSs').value||K.ss).trim();
  if(pos.length!==8){ pos=pos.slice(0,8); while(pos.length<8) pos.push('位'+(pos.length+1)); }
  if(sb&&pos.indexOf(sb)<0) sb=pos[0];
  if(ss&&pos.indexOf(ss)<0) ss=pos[pos.length-1];
  var y=+document.getElementById('ztY').value, m=+document.getElementById('ztM').value, d=+document.getElementById('ztD').value;
  if(!y||!m||!d){ out.innerHTML='<div class="zt-warn">请先填写公历年月日。</div>'; tb.innerHTML=''; return; }
  var lu=null;
  try{ lu=ztSolarToLunar(y,m,d); }catch(e){}
  if(!lu){ out.innerHTML='<div class="zt-warn">该日期超出农历表范围（支持 1900–2100 年附近）。</div>'; tb.innerHTML=''; return; }
  var len=zdLunarMonthLen(lu.y,lu.m,lu.leap), isBig=(len===30);
  var idx=ztPos(lu.d,pos,sb,ss,isBig), val=pos[idx], isGood=(good.indexOf(val)>=0);
  var cn=['正','二','三','四','五','六','七','八','九','十','冬','腊'];
  var dayCn=lu.d<=10?('初'+(lu.d===10?'十':['一','二','三','四','五','六','七','八','九'][lu.d-1])):(lu.d<20?('十'+['一','二','三','四','五','六','七','八','九'][(lu.d-11)]):(lu.d===20?'二十':(lu.d===30?'三十':('廿'+['一','二','三','四','五','六','七','八','九'][lu.d-21]))));
  out.innerHTML=
    '<div class="zt-res '+(isGood?'good':'bad')+'">'+
      '<div class="zt-r1">'+K.n+'：'+(isGood?'吉':'凶')+'</div>'+
      '<div class="zt-r2">农历 '+lu.y+' 年 '+(lu.leap?'闰':'')+cn[lu.m-1]+'月'+dayCn+'　'+(isBig?'大月（30 天）':'小月（29 天）')+'　当日周堂值位：<b>'+val+'</b></div>'+
      '<div class="zt-r3">'+(isGood?('值「'+val+'」位，依本类吉位为可用之日。'):('值「'+val+'」位，不在吉位之内。'))+'</div>'+
    '</div>'+
    '<div class="zt-jue"><b>口诀：</b>'+K.jue+'</div>'+
    '<div class="zt-note"><b>避忌说明：</b>'+K.note+'</div>';
  /* 当月全表 */
  var rows='';
  for(var i=1;i<=len;i++){
    var p=pos[ztPos(i,pos,sb,ss,isBig)], ok=(good.indexOf(p)>=0);
    var dc=i<=10?('初'+['一','二','三','四','五','六','七','八','九','十'][i-1]):(i<20?('十'+['一','二','三','四','五','六','七','八','九'][i-11]):(i===20?'二十':(i===30?'三十':('廿'+['一','二','三','四','五','六','七','八','九'][i-21]))));
    rows+='<tr'+(i===lu.d?' class="on"':'')+'><td>'+dc+'</td><td>'+p+'</td><td class="'+(ok?'g':'b')+'">'+(ok?'吉':'凶')+'</td></tr>';
  }
  tb.innerHTML='<div class="zt-th">'+cn[lu.m-1]+'月逐日周堂位（亮行为所查之日，<span class="g">吉</span>／<span class="b">凶</span>按本类吉位判定）</div>'+
    '<table class="zt-tab"><thead><tr><th>日</th><th>值位</th><th>吉凶</th></tr></thead><tbody>'+rows+'</tbody></table>';
  if(tip) tip.textContent='所查日期：公历 '+y+' 年 '+m+' 月 '+d+' 日';
}
function ztKindChange(){
  var K=ZT_KINDS[document.getElementById('ztKind').value]||ZT_KINDS.jiaqu;
  var p=document.getElementById('ztPos'), g=document.getElementById('ztGood'), sb=document.getElementById('ztSb'), ss=document.getElementById('ztSs');
  if(!p) return;
  p.value=K.p; g.value=K.g; sb.value=K.sb; ss.value=K.ss;
  var jq=document.getElementById('ztJue'); if(jq) jq.textContent=K.jue;
  ztRun();
}
function ztInit(){
  var k=document.getElementById('ztKind'); if(!k) return;
  if(!k.options.length){
    var s='';
    for(var key in ZT_KINDS){ s+='<option value="'+key+'">'+ZT_KINDS[key].n+'</option>'; }
    k.innerHTML=s;
  }
  var h=document.getElementById('zzHour');
  if(h&&!h.options.length){ var o=''; for(var i=0;i<12;i++){ var n=(i===0?23:i*2-1); var e=(i===0?1:i*2+1); o+='<option value="'+i+'">'+ZZ_NAMES[i]+'时（'+n+'–'+e+'点）</option>'; } h.innerHTML=o; }
  var zh=document.getElementById('ssZhanH');
  if(zh&&!zh.options.length){ var p=''; for(var j=0;j<12;j++){ p+='<option value="'+j+'">'+ZZ_NAMES[j]+'时</option>'; } zh.innerHTML=p; }
  var lh=document.getElementById('ssLostH');
  if(lh&&!lh.options.length){ var q=''; for(var t=0;t<12;t++){ q+='<option value="'+t+'">'+ZZ_NAMES[t]+'时</option>'; } lh.innerHTML=q; }
  k.onchange=ztKindChange; ztKindChange();
}

/* ---------- 杂占：玉匣记系 ---------- */
var ZZ_NAMES={0:'子',1:'丑',2:'寅',3:'卯',4:'辰',5:'巳',6:'午',7:'未',8:'申',9:'酉',10:'戌',11:'亥'};
/* 眼跳：每时辰 [左眼, 右眼]，依民间广传本 */
var ZZ_EYE=[
  ['左眼有贵人至','右眼有酒食'],
  ['左眼有官事','右眼主忧愁'],
  ['左眼有远客','右眼有喜事'],
  ['左眼有喜事','右眼有客至'],
  ['左眼有财喜','右眼有失财'],
  ['左眼有酒食','右眼有凶事'],
  ['左眼主有喜','右眼主有惊'],
  ['左眼有酒食','右眼有财帛'],
  ['左眼有喜信','右眼有失物'],
  ['左眼有客至','右眼有财'],
  ['左眼有酒食','右眼有喜事'],
  ['左眼有喜事','右眼有灾']
];
/* 耳鸣：每时辰一句话，依民间广传本 */
var ZZ_EAR=[
  '子时耳鸣：主有女子之事，左吉右凶',
  '丑时耳鸣：主有田宅之事，左右皆宜',
  '寅时耳鸣：主有远人信息至',
  '卯时耳鸣：主有客至，宜备茶',
  '辰时耳鸣：主有财喜，左吉',
  '巳时耳鸣：主有酒食之约',
  '午时耳鸣：主有远信，或有亲来',
  '未时耳鸣：主有是非口舌，宜忍',
  '申时耳鸣：主有行人至',
  '酉时耳鸣：主有阴人相干，宜慎',
  '戌时耳鸣：主有喜事，左右皆吉',
  '亥时耳鸣：主有官事，宜避'
];
/* 喷嚏：一想二骂三念叨，再按人别 */
var ZZ_SNEEZE=[
  '子时喷嚏：有人思念，或有人议论',
  '丑时喷嚏：有人请托，或有客论你',
  '寅时喷嚏：有远人念及，宜回音',
  '卯时喷嚏：有人相忆，一说有客将至',
  '辰时喷嚏：有朋友念叨，或有约',
  '巳时喷嚏：有酒食之念，或有人请你',
  '午时喷嚏：有人议论你，宜谨言',
  '未时喷嚏：有亲人念及，宜通音信',
  '申时喷嚏：有人咒你，一说有人念叨',
  '酉时喷嚏：有阴私相干之事',
  '戌时喷嚏：有喜事将至，有人念你',
  '亥时喷嚏：有远信至，或有人思你'
];
/* 面热：以时辰＋左右分 */
var ZZ_FACE=[
  '子时面热：主有喜事，或有人念',
  '丑时面热：主有官事口舌，宜忍',
  '寅时面热：主有远客至',
  '卯时面热：主有酒食，或有人请',
  '辰时面热：主有财喜',
  '巳时面热：主有酒食，或有人思',
  '午时面热：主有喜信',
  '未时面热：主有是非，一说有人念',
  '申时面热：主有行人至',
  '酉时面热：主有财帛，或有人请',
  '戌时面热：主有喜事',
  '亥时面热：主有官事，一说有人念'
];
/* 心惊：每时辰 */
var ZZ_HEART=[
  '子时心惊：主有喜事临门',
  '丑时心惊：主有忧疑，宜静',
  '寅时心惊：主有远信至',
  '卯时心惊：主有客至',
  '辰时心惊：主有财喜',
  '巳时心惊：主有酒食',
  '午时心惊：主有喜信',
  '未时心惊：主有口舌',
  '申时心惊：主有行人消息',
  '酉时心惊：主有阴人相干',
  '戌时心惊：主有喜事',
  '亥时心惊：主有官非，宜慎'
];
/* 肉颤：每时辰 */
var ZZ_FLESH=[
  '子时肉颤：主有喜庆之事',
  '丑时肉颤：主有忧事，或有惊',
  '寅时肉颤：主有远客至',
  '卯时肉颤：主有酒食',
  '辰时肉颤：主有财喜',
  '巳时肉颤：主有喜事',
  '午时肉颤：主有官事，宜忍',
  '未时肉颤：主有是非',
  '申时肉颤：主有行人至',
  '酉时肉颤：主有阴人相干',
  '戌时肉颤：主有酒食之喜',
  '亥时肉颤：主有喜事，或主远信'
];
/* 物兆：鹊噪／鸦鸣／犬吠／灯花／釜鸣／火逸／衣留 */
var ZZ_OMEN={
  que:{n:'鹊噪（喜鹊叫）',d:[
    '子时鹊噪：主有远客至，一说主喜',
    '丑时鹊噪：主有喜事临门',
    '寅时鹊噪：主有书信至',
    '卯时鹊噪：主有客来，宜备茶',
    '辰时鹊噪：主有财喜',
    '巳时鹊噪：主有酒食',
    '午时鹊噪：主有亲人至',
    '未时鹊噪：主有口舌，宜忍',
    '申时鹊噪：主有行人消息',
    '酉时鹊噪：主有喜信',
    '戌时鹊噪：主有客至',
    '亥时鹊噪：主有远信，一说主喜'
  ],note:'鹊噪民俗以「喜鹊报喜」为通说，报何喜再按时辰取用。'},
  ya:{n:'鸦鸣（乌鸦叫）',d:[
    '子时鸦鸣：民俗谓主有远信',
    '丑时鸦鸣：主有小人相干，宜慎',
    '寅时鸦鸣：主有口舌是非',
    '卯时鸦鸣：主有客至而有争',
    '辰时鸦鸣：主有忧疑',
    '巳时鸦鸣：主有酒食而带口舌',
    '午时鸦鸣：主有官事，宜避',
    '未时鸦鸣：主有远人信息',
    '申时鸦鸣：主有行人至',
    '酉时鸦鸣：主有阴私之事',
    '戌时鸦鸣：主有喜中有忧',
    '亥时鸦鸣：主有大凶，一说主远信'
  ],note:'鸦鸣民俗多作凶兆论，古书云「鸦鸣主口舌、远信」，须与人事参看，不可独断。'},
  quan:{n:'犬吠（狗夜吠）',d:[
    '子时犬吠：主有行人至',
    '丑时犬吠：主有盗贼，宜警',
    '寅时犬吠：主有远客来',
    '卯时犬吠：主有亲人至',
    '辰时犬吠：主有客至',
    '巳时犬吠：主有口舌',
    '午时犬吠：主有人来寻',
    '未时犬吠：主有忧疑',
    '申时犬吠：主有行人消息',
    '酉时犬吠：主有阴人相干',
    '戌时犬吠：主有客至',
    '亥时犬吠：主有盗警，宜防'
  ],note:'犬吠民俗以「夜吠主客至、盗警」为通说，丑、亥二时多主防盗。'},
  denghua:{n:'灯花（灯烛结花）',d:[
    '子时灯花：主有喜信',
    '丑时灯花：主有酒食',
    '寅时灯花：主有远客',
    '卯时灯花：主有财喜',
    '辰时灯花：主有喜事',
    '巳时灯花：主有酒食之约',
    '午时灯花：主有客至',
    '未时灯花：主有口舌',
    '申时灯花：主有行人消息',
    '酉时灯花：主有财帛',
    '戌时灯花：主有喜事临门',
    '亥时灯花：主有远信'
  ],note:'灯花民俗谓「灯花报喜」，一说爆花主财，时辰不同所报各异。'},
  fuming:{n:'釜鸣（锅鸣、灶响）',d:[
    '子时釜鸣：主有喜事',
    '丑时釜鸣：主有口舌',
    '寅时釜鸣：主有远客至',
    '卯时釜鸣：主有酒食',
    '辰时釜鸣：主有财喜',
    '巳时釜鸣：主有客至',
    '午时釜鸣：主有酒食之约',
    '未时釜鸣：主有是非',
    '申时釜鸣：主有行人至',
    '酉时釜鸣：主有喜信',
    '戌时釜鸣：主有喜事',
    '亥时釜鸣：主有官事'
  ],note:'釜鸣民俗谓「锅鸣主有客有食」，亦有作「主口舌」论者，各家不同。'},
  huoyi:{n:'火逸（火笑、火爆）',d:[
    '子时火逸：主有喜信',
    '丑时火逸：主有口舌',
    '寅时火逸：主有远客',
    '卯时火逸：主有财喜',
    '辰时火逸：主有喜事',
    '巳时火逸：主有客至',
    '午时火逸：主有喜信',
    '未时火逸：主有是非',
    '申时火逸：主有行人至',
    '酉时火逸：主有财帛',
    '戌时火逸：主有喜事',
    '亥时火逸：主有远信'
  ],note:'火逸民俗谓「火笑有客、火爆有财」，亦以时辰断所来何事。'},
  yiliu:{n:'衣留（衣角自挂）',d:[
    '子时衣留：主有人念',
    '丑时衣留：主有口舌',
    '寅时衣留：主有远客至',
    '卯时衣留：主有客来',
    '辰时衣留：主有财喜',
    '巳时衣留：主有酒食',
    '午时衣留：主有人思',
    '未时衣留：主有是非',
    '申时衣留：主有行人消息',
    '酉时衣留：主有阴人相干',
    '戌时衣留：主有喜事',
    '亥时衣留：主有远信'
  ],note:'衣留民俗谓「衣角自挂，有人相念」，男女左右又另有分别。'}
};

function zzRun(){
  var out=document.getElementById('zzOut'); if(!out) return;
  var h=+document.getElementById('zzHour').value;
  var t=document.getElementById('zzType').value;
  var r='';
  if(t==='eyeL') r='<b>左眼跳</b>（'+ZZ_NAMES[h]+'时）：'+ZZ_EYE[h][0];
  else if(t==='eyeR') r='<b>右眼跳</b>（'+ZZ_NAMES[h]+'时）：'+ZZ_EYE[h][1];
  else if(t==='ear') r='<b>耳鸣</b>：'+ZZ_EAR[h];
  else if(t==='sneeze') r='<b>喷嚏</b>：'+ZZ_SNEEZE[h];
  else if(t==='face') r='<b>面热</b>：'+ZZ_FACE[h];
  else if(t==='heart') r='<b>心惊</b>：'+ZZ_HEART[h];
  else if(t==='flesh') r='<b>肉颤</b>：'+ZZ_FLESH[h];
  else { var o=ZZ_OMEN[t]; r='<b>'+o.n+'</b>：'+o.d[h]+'<div class="zz-n">'+o.note+'</div>'; }
  var cross=(t==='eyeL'||t==='eyeR')
    ? '<div class="zz-all"><b>'+ZZ_NAMES[h]+'时双眼对照：</b>左眼——'+ZZ_EYE[h][0]+'；右眼——'+ZZ_EYE[h][1]+'</div>' : '';
  out.innerHTML='<div class="zz-res">'+r+'</div>'+cross+
    '<div class="zz-note">依据：玉匣记系民间流传本（眼跳、耳鸣、喷嚏、面热、心惊、肉颤、物兆各占），各家传本互有差异，仅供娱乐与民俗参考，勿据以断事。</div>';
}
function zzInit(){ var b=document.getElementById('zzHour'); if(b) zzRun(); }

/* ---------- 时辰占 ---------- */
var SS_ZHAN={
 0:{n:'子时（23–1）',s:'子时占：主有远信至，谋事宜静守，出行宜缓，求财在北方。'},
 1:{n:'丑时（1–3）',s:'丑时占：主有忧疑口舌，谋事宜缓，忌争讼，求财在东北。'},
 2:{n:'寅时（3–5）',s:'寅时占：主有远客至，谋事可进，出行有获，求财在东北。'},
 3:{n:'卯时（5–7）',s:'卯时占：主有喜信，谋事顺，宜见贵，求财在东方。'},
 4:{n:'辰时（7–9）',s:'辰时占：主有财喜，谋事有成，宜交易，求财在东南。'},
 5:{n:'巳时（9–11）',s:'巳时占：主有酒食之约，谋事宜缓，防口舌，求财在东南。'},
 6:{n:'午时（11–13）',s:'午时占：主有喜信，谋事可进，宜出行，求财在南方。'},
 7:{n:'未时（13–15）',s:'未时占：主有是非，谋事宜守，忌争，求财在西南。'},
 8:{n:'申时（15–17）',s:'申时占：主有行人至，谋事顺，宜音信，求财在西南。'},
 9:{n:'酉时（17–19）',s:'酉时占：主有财帛，谋事可成，宜结账，求财在西方。'},
 10:{n:'戌时（19–21）',s:'戌时占：主有喜事，谋事吉，宜会客，求财在西北。'},
 11:{n:'亥时（21–23）',s:'亥时占：主有官事，谋事宜避，忌诉讼，求财在西北。'}
};
var ZHI_FANG=['正北','东北','东北','正东','东南','东南','正南','西南','西南','正西','西北','西北'];
function ssRun(){
  var out=document.getElementById('ssZhanOut'); if(!out) return;
  var h=+document.getElementById('ssZhanH').value, o=SS_ZHAN[h];
  out.innerHTML='<div class="zz-res"><b>'+o.n+'</b><br>'+o.s+'</div>'+
    '<div class="zz-note">时辰占属民间「时课」通说，以十二支方位配人事，仅供娱乐参考。</div>';
}
/* ---------- 占失物 ---------- */
function ssLost(){
  var out=document.getElementById('ssLostOut'); if(!out) return;
  var h=+document.getElementById('ssLostH').value;
  var dir=ZHI_FANG[h];
  var txt=ZZ_NAMES[h]+'时失物：依十二支方位，宜往<b>'+dir+'</b>方寻觅；'+
    (h<6?'夜间所失，多在室内、暗处、器物之下，宜低处细看。':'日中以后所失，多在明处、常置之处，宜先查原位。');
  out.innerHTML='<div class="zz-res">'+txt+'</div>'+
    '<div class="zz-note">失物占只给方位与查法，不下「必得／必失」之断；此为民俗方位通说，仅供娱乐参考。</div>';
}
/* ---------- 解梦（常见词条检索） ---------- */
var MJ_KEYS=[
 [['蛇'],'梦见蛇：民俗谓主有财，亦主有虚惊；蛇入怀多主有孕之兆。'],
 [['水','河','海','雨'],'梦见水：清水主财源，浊水主是非；大水漫溢主心绪不安。'],
 [['火','烧'],'梦见火：主兴旺、主财气，火势明亮者吉，火起而灭者主事有反复。'],
 [['牙','齿落'],'梦见牙齿脱落：民俗谓主家人有忧，一说主口舌之争。'],
 [['掉','落水','坠'],'梦见坠落：主心中无着、事有不稳，宜守不宜进。'],
 [['飞','腾空'],'梦见飞翔：主心志高远，谋事有望；飞而不能上者主有力难施。'],
 [['死人','亡','故人'],'梦见亡人：民俗谓故人相念，或有未了之事；先人多主庇佑，不必惊惶。'],
 [['结婚','嫁','娶'],'梦见婚嫁：主有喜庆，亦主有变动；未婚者主有缘动。'],
 [['孕','胎'],'梦见怀孕：主有新的开始，事在孕育之中，宜静待。'],
 [['哭'],'梦见哭泣：民俗「哭主笑」，主有喜事转机；哭而无泪者主心中压抑。'],
 [['血'],'梦见血：主财，亦主有耗损；见血而不痛者多主得财。'],
 [['鱼'],'梦见鱼：主有余、主财，鱼跃主有喜信，鱼死主财有阻。'],
 [['猫'],'梦见猫：主有小人是非，亦主家有守护；猫捕鼠主除小人。'],
 [['狗'],'梦见狗：主有友助，犬吠主有警；被犬咬主有口舌。'],
 [['龙'],'梦见龙：主贵、主有权势之助，龙入宅主家运起。'],
 [['虎'],'梦见虎：主有威权，亦主有惊险；虎不伤人主得势。'],
 [['鸡'],'梦见鸡：主有信、主有口舌；鸡鸣主有消息至。'],
 [['鸟','飞鸟'],'梦见飞鸟：主有远信，鸟入怀主有喜。'],
 [['树','木'],'梦见树木：主根基，树茂主家运昌，树倒主有变。'],
 [['花'],'梦见花开：主有喜、主人缘；花落主事有迟。'],
 [['钱','金','银'],'梦见钱银：主财，但得而失之者主虚财；拾钱主小利。'],
 [['血光','刀','杀'],'梦见刀兵：主有争，亦主决断；见刀不见血多主断事。'],
 [['粪','屎'],'梦见粪秽：民俗「污主财」，主有意外之财。'],
 [['棺材','棺'],'梦见棺材：民俗「棺者官也」，主升迁、主得官，亦主有贵助。'],
 [['坟','墓'],'梦见坟墓：主有旧事、主根基；添土主家运稳。'],
 [['房','屋','宅'],'梦见房屋：主自身根本，新屋主有新局，屋塌主心不安。'],
 [['桥'],'梦见桥：主过渡、主转机，桥断主有阻滞。'],
 [['路','道'],'梦见道路：路宽主顺，路窄主有阻，迷路主心无定向。'],
 [['车'],'梦见车：主行程、主事业推进；车坏主有耽搁。'],
 [['船'],'梦见船：主远行与财，顺流主顺，船漏主有失。'],
 [['衣'],'梦见新衣：主有荣、主体面；衣破主有失颜之事。'],
 [['鞋'],'梦见鞋：主行止，鞋新主有新程，失鞋主有失位。'],
 [['镜'],'梦见镜子：主自省，镜明主心清，镜破主有口舌。'],
 [['刀','剪'],'梦见刀剪：主决断、主割舍，亦主有口舌之争。'],
 [['针','线'],'梦见针线：主相连、主有人相助，线断主有分离。'],
 [['伞'],'梦见伞：主有庇护，伞破主失护。'],
 [['书','笔'],'梦见书笔：主有文书、主考试顺，笔断主文事有阻。'],
 [['考试','考'],'梦见考试：主有心事待验，考中主有望，落榜主心忧。'],
 [['官','升','职'],'梦见升官：主有志得伸，亦主责任加身。'],
 [['哭丧','丧'],'梦见丧事：民俗主有变动，亦主旧事终结、新事开始。'],
 [['婴','小孩','童'],'梦见小孩：主有新事、有新希望；孩童笑主喜，哭主忧。'],
 [['老人'],'梦见老人：主有长者相助，或主自身思虑深远。'],
 [['僧','道','神','佛'],'梦见神佛：主心有所依，宜静心；佛像明净主心安。'],
 [['鬼','怪'],'梦见鬼怪：主心中惧事未解，鬼不近身则不碍。'],
 [['被','追'],'梦见被追：主事有压力，宜先解心结。'],
 [['坠落','跌落'],'梦见跌落：主事有不稳，宜守。'],
 [['山'],'梦见山：主有依靠、主目标，登山主进取。'],
 [['石','岩'],'梦见石头：主根基稳固，石重主负担。'],
 [['云','雾'],'梦见云雾：主事不明朗，云散主疑解。'],
 [['雷','电'],'梦见雷电：主有震动之事，雷声主有名声。'],
 [['风'],'梦见风：主变动，顺风主顺，狂风主有扰。'],
 [['雪'],'梦见雪：主清白、主有新的开始，雪厚主积累。'],
 [['冰'],'梦见冰：主事凝固、宜等待，冰融主事解。'],
 [['月'],'梦见月亮：主阴柔、主有思念，月圆主团圆。'],
 [['日','太阳'],'梦见太阳：主光明、主有贵助，日出主有望。'],
 [['星'],'梦见星：主有指引，星落主有忧。'],
 [['吃饭','饭','食'],'梦见吃饭：主有得、主有口福，饭不足主有缺。'],
 [['酒'],'梦见酒：主有宴、有人情往来，酒浊主是非。'],
 [['药'],'梦见药：主有病、亦有解，得药主事可解。'],
 [['病'],'梦见病：民俗「梦病主健」，主身体有警，宜自查。'],
 [['伤'],'梦见受伤：主有耗损，宜防小伤小损。'],
 [['虫','蛇虫'],'梦见虫蚁：主有小烦扰，虫散主事解。'],
 [['鼠'],'梦见鼠：主有小耗，鼠走主耗去。'],
 [['牛'],'梦见牛：主有勤力之报，牛壮主家业稳。'],
 [['马'],'梦见马：主有行程、主进取；马奔主事速。'],
 [['羊'],'梦见羊：主和顺、主有喜，羊群主家旺。'],
 [['猪'],'梦见猪：主有余、主财，猪入宅主财来。'],
 [['兔'],'梦见兔：主有柔情、主有巧事。'],
 [['猴'],'梦见猴：主有机变、主有小闹。'],
 [['老虎'],'已录于虎条。']
];
function mjRun(){
  var out=document.getElementById('mjOut'); if(!out) return;
  var t=(document.getElementById('mjText').value||'').trim();
  if(!t){ out.innerHTML='<div class="zt-warn">请先写下梦境内容，如「梦见大水、掉牙、蛇入屋」。</div>'; return; }
  var hits=[];
  for(var i=0;i<MJ_KEYS.length;i++){
    var ks=MJ_KEYS[i][0];
    for(var j=0;j<ks.length;j++){ if(ks[j] && t.indexOf(ks[j])>=0){ hits.push(MJ_KEYS[i][1]); break; } }
  }
  if(!hits.length){
    out.innerHTML='<div class="zz-res">未检索到直接对应的词条。<br>民俗通说：梦有「吉梦反凶、凶梦反吉」之说，凡梦宜以当日心境与所忧所盼参看；梦后神清者多主无事，梦后神疲者宜静养。</div>'+
      '<div class="zz-note">本工具只收录常见词条约 '+MJ_KEYS.length+' 项，未收者不给臆断。</div>';
    return;
  }
  out.innerHTML='<div class="zz-res">'+hits.slice(0,5).map(function(x){return '· '+x;}).join('<br>')+'</div>'+
    '<div class="zz-note">共命中 '+hits.length+' 条，最多显示 5 条。周公解梦属民间流传本，各家释义不同，仅供娱乐参考。</div>';
}

/* ---------- 相术：手相 ---------- */
var XS_HAND=[
 {g:'掌形（五行手型）',opts:[
   ['金形手','金形手：掌方指短、骨节端方，主性刚而决断，宜掌权、宜武职、宜独当一面；忌过刚易折，宜养柔。'],
   ['木形手','木形手：掌长指长、清瘦秀气，主心思细、重情义，宜文、宜艺、宜学；多思多虑，宜养脾胃。'],
   ['水形手','水形手：掌圆指柔、肉润而软，主性柔善交际，宜商、宜人缘、宜流动之业；忌优柔，宜立志。'],
   ['火形手','火形手：掌上尖下阔、指节显露，主性急有冲劲，宜开拓、宜奔走；忌躁，宜养心。'],
   ['土形手','土形手：掌厚指粗、肉实骨重，主性稳而能守，宜实业、宜田宅；忌固执，宜通变。']
 ]},
 {g:'掌色与掌质',opts:[
   ['掌色红润','掌色红润：气血足、心气旺，主行事有劲、得人助；宜防心火、防急躁。'],
   ['掌色苍白','掌色苍白：气血偏弱，主体力不济、易疲；宜早眠、宜温养。'],
   ['掌肉厚实','掌肉厚实：民俗谓「掌厚有福」，主能聚财、能担事；宜防肠胃积滞。'],
   ['掌薄而硬','掌薄而硬：主劳心劳力、亲力亲为，凡事多靠自己；宜结善缘。'],
   ['掌温润有汗','掌常温润：主人情厚、心软，易为他人费心；宜立界限。']
 ]},
 {g:'生命线（地纹）',opts:[
   ['生命线深长清晰','生命线深长清晰、绕拇指根而下：主体质本厚、耐力足，主寿元与根基；做事有始有终。'],
   ['生命线短浅','生命线短浅：主体力易耗、宜养不宜拼；凡事量力，忌硬撑。'],
   ['生命线中断','生命线中断：民俗谓主中段有转折，多主迁居、转业、大病之应；宜体检、宜稳中求变。'],
   ['生命线起端有岛纹','生命线起端有链状／岛纹：主早年体弱或多变，宜从小养正；成年后可自养。'],
   ['生命线末端分叉多','生命线末端分叉多：主晚年思虑多、牵挂多，多主有迁移远行；宜静心。']
 ]},
 {g:'智慧线（人纹）',opts:[
   ['智慧线平直有力','智慧线平直有力：主思路清、判断准，宜谋略、宜专技；忌固执己见。'],
   ['智慧线长而下垂','智慧线长而下垂：主想象力强、重感受，宜文、宜艺、宜设计；忌空想，宜落地。'],
   ['智慧线与生命线同源起始','同源起始较长：主谨慎、重亲情、听长辈；宜自立，宜决断。'],
   ['智慧线分离起始','与生命线分离起始：主早独立、有主见、敢闯；宜防孤行。'],
   ['智慧线断续','智慧线断续：主心神易散、注意力不专；宜养神、宜定课。']
 ]},
 {g:'感情线（天纹）',opts:[
   ['感情线深长上翘','感情线上翘至食指根：主重情亦重义，待人有热力；宜防过度付出。'],
   ['感情线平直至中指','感情线平直至中指下：主情意内敛、重责任，宜久处生情；忌闷而不言。'],
   ['感情线短且浅','感情线短浅：主情不外露、起念快收念也快；宜专一，宜沟通。'],
   ['感情线多岛纹链纹','感情线链纹多：主心事细、易多虑，感情路上多反复；宜坦诚，忌猜疑。'],
   ['感情线尾端分叉','尾端分叉：主人缘广、重交游，家中与朋友两头顾；宜分清主次。']
 ]},
 {g:'事业线与其他',opts:[
   ['事业线自掌根直上','事业线自掌根直上至中指下：主一生有事可做、方向明确，宜专精一门。'],
   ['事业线中段起','事业线中段才起：主中运方显，早年多试、后半有成；宜耐心。'],
   ['有太阳线（无名指下竖纹）','太阳线明：主有名声、得人赏识，宜对外、宜露脸之业；忌虚名。'],
   ['婚姻线多条','婚姻线多条：主人缘多、遇合多；宜守一，忌多端。'],
   ['掌丘饱满（拇指根、小指下）','掌丘饱满：主人情厚、有福气、能聚人；宜散财结缘。']
 ]}
];

/* ---------- 相术：面相 ---------- */
var XS_FACE=[
 {g:'脸型（五行）',opts:[
   ['木形脸（长方清秀）','木形脸：面长清秀、眉目疏朗，主心思细、重清誉，宜文教、宜谋划；多思，宜养肝。'],
   ['火形脸（上尖下阔）','火形脸：上尖下阔、气色显露，主性急有锐气，宜开拓、宜言辞之业；忌躁怒。'],
   ['土形脸（方圆厚重）','土形脸：面圆而厚、骨肉相称，主稳重守信，宜实业、宜持家；忌固执。'],
   ['金形脸（方正端方）','金形脸：方正端方、骨节分明，主刚断守法，宜掌权、宜法度之职；忌刻。'],
   ['水形脸（圆润柔和）','水形脸：圆润柔和、肉多骨隐，主善交际、应变快，宜商、宜流动；忌随波。']
 ]},
 {g:'三停比例',opts:[
   ['三停均等','三停均等：上中下相称，主少年中年晚年皆有可为，一生平顺少大折。'],
   ['上停长（额高）','上停偏长：主早年得志、有长辈提携，宜读书立志；宜防眼高手低。'],
   ['中停长（眉眼鼻段）','中停偏长：主中年发力、事业成形，宜三十至五十间用功。'],
   ['下停长（口颏段）','下停偏长：主晚运厚、家宅稳，宜积德置产，忌晚节不谨。']
 ]},
 {g:'额（天庭）',opts:[
   ['额宽广明润','额宽广明润：主聪明、有贵助，宜升迁、宜公职；主早运佳。'],
   ['额窄而低','额窄低：主早年多劳、靠自己出头，宜勤补；忌怨天。'],
   ['额有横纹','额有横纹：主操心多、责任重，主中年有担；宜宽心。'],
   ['发际整齐','发际整齐：主家运有序、心性端方；宜守成。'],
   ['发际参差','发际参差：主早年多变、心性起伏；宜定志。']
 ]},
 {g:'眉（保寿官）',opts:[
   ['眉浓而顺','眉浓而顺：主重情义、有担当、得人助；宜防脾气。'],
   ['眉淡而稀','眉淡稀：主亲缘薄、心事不外露，宜主动结交。'],
   ['眉长过目','眉长过目：主寿元厚、思虑远，宜长谋；忌拖沓。'],
   ['眉短不过目','眉短：主性急、亲缘聚散快；宜养耐心。'],
   ['眉有断缺','眉有断缺：民俗谓主亲缘有折、兄弟聚散；宜重和气。']
 ]},
 {g:'眼（监察官）',opts:[
   ['眼神清亮','眼神清亮：主心思正、判断明，宜用人、宜掌事；忌目中无人。'],
   ['眼神浑浊','眼神浊：主心事杂、易疲，宜清心、宜早眠。'],
   ['眼大而圆','眼大圆：主性情外向、情感丰沛，宜人缘之业；忌轻信。'],
   ['眼细而长','眼细长：主心思深、观察细，宜谋略、宜技艺；忌多疑。'],
   ['三角眼／眼尾上挑','眼尾上挑：主性锋利、能争能守，宜竞争之业；忌刻薄。']
 ]},
 {g:'鼻（审辨官）',opts:[
   ['鼻梁挺直','鼻梁挺直：主意志强、有主见，宜自立、宜创业；忌自负。'],
   ['鼻头有肉','鼻头有肉：民俗谓「鼻头有肉，心无毒」，主财帛、主厚道；宜守财。'],
   ['鼻翼丰厚','鼻翼丰厚：主能聚财、能守成，宜实业、宜田宅。'],
   ['鼻梁低陷','鼻梁低：主多靠自己转圜，宜结伴、宜借力；忌逞强。'],
   ['鼻准尖削','鼻准尖削：主心思锐、算计细，宜技术、宜精细之业；忌尖刻。']
 ]},
 {g:'口与颏（出纳官、地阁）',opts:[
   ['口形方正唇厚','口方正唇厚：主重信、有口福、能容人；宜守口，忌妄言。'],
   ['唇薄口小','唇薄口小：主言语谨慎、心思细；宜多表达，忌闷。'],
   ['口角上扬','口角上扬：主人缘佳、乐观，宜对外之业。'],
   ['口角下垂','口角下垂：主心事重、易生怨，宜宽解，忌积郁。'],
   ['颏（下巴）圆厚','颏圆厚：主晚运稳、家宅安，宜置产、宜养老。'],
   ['颏尖而削','颏尖削：主晚运多动、宜早规划；忌晚年逞强。']
 ]},
 {g:'耳（采听官）',opts:[
   ['耳厚而大','耳厚大：主根基厚、寿元佳、听得进话；宜纳谏。'],
   ['耳薄而小','耳薄小：主早年多劳、宜自养；忌听信流言。'],
   ['耳垂厚','耳垂厚：民俗谓主福、主财；宜积德。'],
   ['耳高过眉','耳高过眉：主聪明、早发，宜读书、宜技艺。'],
   ['耳贴脑','耳贴脑：主守成、听劝、家运稳。']
 ]},
 {g:'气色（气色为相之华）',opts:[
   ['面色明润','气色明润：主近期顺遂、身心俱佳；宜乘势做事。'],
   ['面色晦暗','气色晦暗：主近期劳顿、事多阻滞；宜静养、宜缓进。'],
   ['准头（鼻头）明亮','准头明亮：民俗谓主近期有财、有喜信。'],
   ['印堂（两眉间）开阔','印堂开阔：主心胸宽、事易通；忌自寻烦恼。'],
   ['印堂有纹或暗','印堂有纹暗：主近期多思多阻；宜宽心、宜解结。']
 ]}
];
function xsRender(){
  var h=document.getElementById('xsHandBox'), f=document.getElementById('xsFaceBox');
  if(h&&!h.dataset.done){
    var s='';
    XS_HAND.forEach(function(grp,gi){
      s+='<div class="xs-grp"><div class="xs-gt">'+grp.g+'</div><div class="xs-opts">';
      grp.opts.forEach(function(o,oi){
        s+='<label class="xs-lb"><input type="checkbox" data-k="h'+gi+'_'+oi+'"><span>'+o[0]+'</span></label>';
      });
      s+='</div></div>';
    });
    h.innerHTML=s; h.dataset.done='1';
  }
  if(f&&!f.dataset.done){
    var s2='';
    XS_FACE.forEach(function(grp,gi){
      s2+='<div class="xs-grp"><div class="xs-gt">'+grp.g+'</div><div class="xs-opts">';
      grp.opts.forEach(function(o,oi){
        s2+='<label class="xs-lb"><input type="checkbox" data-k="f'+gi+'_'+oi+'"><span>'+o[0]+'</span></label>';
      });
      s2+='</div></div>';
    });
    f.innerHTML=s2; f.dataset.done='1';
  }
}
function xsPick(boxId,data){
  var box=document.getElementById(boxId), res=[];
  if(!box) return res;
  box.querySelectorAll('input[type=checkbox]').forEach(function(cb){
    if(!cb.checked) return;
    var k=cb.dataset.k, gi=+k.slice(1).split('_')[0], oi=+k.split('_')[1];
    var g=data[gi]; if(g&&g.opts[oi]) res.push(g.opts[oi][1]);
  });
  return res;
}
function xsHand(){
  var r=xsPick('xsHandBox',XS_HAND), out=document.getElementById('xsHandOut');
  if(!r.length){ out.innerHTML='<div class="zt-warn">请先在左侧勾选掌形、掌色、三大纹等特征（对着照片逐项选）。</div>'; return; }
  out.innerHTML='<div class="xs-res"><b>手相断语（按所选 '+r.length+' 项）</b><br><br>'+r.map(function(x,i){return (i+1)+'. '+x;}).join('<br><br>')+'</div>'+
    '<div class="zz-note">相术据《麻衣神相》《神相全编》系民间相书整理；掌纹随年月变化，一相不独断，仅供娱乐与民俗参考。</div>';
}
function xsFace(){
  var r=xsPick('xsFaceBox',XS_FACE), out=document.getElementById('xsFaceOut');
  if(!r.length){ out.innerHTML='<div class="zt-warn">请先勾选脸型、三停、五官等特征（对着照片逐项选）。</div>'; return; }
  out.innerHTML='<div class="xs-res"><b>面相断语（按所选 '+r.length+' 项）</b><br><br>'+r.map(function(x,i){return (i+1)+'. '+x;}).join('<br><br>')+'</div>'+
    '<div class="zz-note">相术据《麻衣神相》《神相全编》系民间相书整理；形貌随气色变化，一相不独断，仅供娱乐与民俗参考。</div>';
}
function xsPhoto(inp,which){
  var f=inp.files&&inp.files[0]; if(!f) return;
  var img=document.getElementById(which==='hand'?'xsHandImg':'xsFaceImg');
  if(!img) return;
  viaImg(img,f);
}
function viaImg(img,f){
  if(img.dataset.url) { try{URL.revokeObjectURL(img.dataset.url);}catch(e){} }
  var u=URL.createObjectURL(f);
  img.dataset.url=u; img.src=u; img.style.display='block';
}
function xsToggle(which){
  var h=document.getElementById('xsHandBox'), f=document.getElementById('xsFaceBox');
  if(which==='hand'){ h.style.display=(h.style.display==='none'?'block':'none'); }
  else { f.style.display=(f.style.display==='none'?'block':'none'); }
}
function xsClear(which){
  var box=document.getElementById(which==='hand'?'xsHandBox':'xsFaceBox');
  if(box) box.querySelectorAll('input[type=checkbox]').forEach(function(c){c.checked=false;});
  var out=document.getElementById(which==='hand'?'xsHandOut':'xsFaceOut'); if(out) out.innerHTML='';
  var img=document.getElementById(which==='hand'?'xsHandImg':'xsFaceImg');
  if(img){ img.style.display='none'; img.removeAttribute('src'); }
}
document.addEventListener('DOMContentLoaded',function(){
  try{ xsRender(); ztInit(); zzInit(); }catch(e){}
});

/* ---------- 观音灵签 ---------- */
var QIAN_DENG={上:'上签',中:'中签',下:'下签'};
function qianShow(n){
  var A=window.GY100||[];
  if(!A.length){ return '<div class="zt-warn">签文未加载。</div>'; }
  if(!(n>=1&&n<=100)){ return '<div class="zt-warn">签号需在 1–100 之间。</div>'; }
  var d=A[n-1], g=d[0], shi=d[1].split('，');
  return '<div class="qn-card"><div class="qn-head">第 '+n+' 签　<span class="qn-d '+g+'">'+QIAN_DENG[g]+'</span></div>'+
    '<div class="qn-shi">'+shi.map(function(x){return '<span>'+x+'</span>';}).join('')+'</div>'+
    '<div class="qn-da"><b>白话大意：</b>'+d[2]+'</div></div>';
}
function qianRandom(){
  var out=document.getElementById('qnOut'); if(!out) return;
  var n=Math.floor(Math.random()*100)+1;
  document.getElementById('qnNo').value=n;
  var q=(document.getElementById('qnAsk').value||'').trim();
  out.innerHTML=qianShow(n)+
    (q?('<div class="qn-ask">所问：'+q+'　——对照上面签诗与该签等第，取其中与你所问相合的一句自解；签不论吉凶，重在提醒。</div>'):'')+
    '<div class="qn-note">签诗以流通本为底本（另两版逐签比对），各庙用字、等第略有不同，以你求签的庙宇签纸为准；白话大意依字面所写，非庙方正式解签。</div>';
}
function qianFind(){
  var out=document.getElementById('qnOut'); if(!out) return;
  var n=parseInt(document.getElementById('qnNo').value,10);
  out.innerHTML=qianShow(n)+'<div class="qn-note">签诗以流通本为底本；各庙用字、等第略有不同。</div>';
}

/* ---------- 六爻摇卦 ---------- */
var TRIG=['坤','震','坎','兌','艮','離','巽','乾'];
var TRIG_XIANG={'乾':'天','兌':'泽','離':'火','震':'雷','巽':'风','坎':'水','艮':'山','坤':'地'};
var GUA64=[
 ['乾','履','同人','无妄','姤','讼','遯','否'],
 ['夬','兌','革','随','大过','困','咸','萃'],
 ['大有','睽','離','噬嗑','鼎','未济','旅','晋'],
 ['大壮','归妹','丰','震','恒','解','小过','豫'],
 ['小畜','中孚','家人','益','巽','涣','渐','观'],
 ['需','节','既济','屯','井','坎','蹇','比'],
 ['大畜','损','贲','颐','蛊','蒙','艮','剥'],
 ['泰','临','明夷','复','升','师','谦','坤']
];
var GUA_ORDER=['乾','兌','離','震','巽','坎','艮','坤'];
function guaOf(v){ return TRIG[v]; }
function guaName(up,lo){
  var iu=GUA_ORDER.indexOf(up), il=GUA_ORDER.indexOf(lo);
  return GUA64[iu][il];
}
function yaoStr(isYang, moving){
  return (isYang?'━━━━━':'━ ━ ━')+(moving?'　<b class="qn-d 下">动</b>':'');
}
function liuyao(){
  var out=document.getElementById('lyOut'); if(!out) return;
  var vals=[], i;
  for(i=0;i<6;i++){
    var a=(Math.random()<0.5?2:3), b=(Math.random()<0.5?2:3), c=(Math.random()<0.5?2:3);
    vals.push(a+b+c);
  }
  var ys=[], moving=[];
  for(i=0;i<6;i++){
    var s=vals[i];
    ys.push(s===7||s===9?1:0);
    moving.push(s===6||s===9?1:0);
  }
  var up=0, lo=0;
  for(i=0;i<3;i++){ lo+=ys[i]<<i; up+=ys[i+3]<<i; }
  var bn=guaName(guaOf(up), guaOf(lo));
  var change=ys.slice();
  for(i=0;i<6;i++){ if(moving[i]) change[i]=change[i]?0:1; }
  var hasMove=moving.some(function(x){return x;});
  var up2=0, lo2=0;
  for(i=0;i<3;i++){ lo2+=change[i]<<i; up2+=change[i+3]<<i; }
  var bn2=hasMove?guaName(guaOf(up2), guaOf(lo2)):null;
  var nameCn=['初爻','二爻','三爻','四爻','五爻','上爻'];
  var lines='';
  for(i=5;i>=0;i--){ lines+='<div class="ly-line"><span class="ly-n">'+nameCn[i]+'</span><span class="ly-y">'+yaoStr(ys[i]===1,moving[i])+'</span><span class="ly-v">'+vals[i]+'</span></div>'; }
  out.innerHTML='<div class="qn-card"><div class="qn-head">本卦：'+TRIG_XIANG[guaOf(up)]+TRIG_XIANG[guaOf(lo)]+'　<b>'+bn+'</b>'+
      (hasMove?('　→ 变卦：<b>'+bn2+'</b>'):'')+'</div>'+lines+
      '<div class="qn-da"><b>取象：</b>上卦 '+guaOf(up)+'（'+TRIG_XIANG[guaOf(up)]+'），下卦 '+guaOf(lo)+'（'+TRIG_XIANG[guaOf(lo)]+'）。'+
      (hasMove?'有动爻，事有转机，以变卦看后势。':'无动爻，事态平稳，以本卦看当下。')+'</div></div>'+
      '<div class="qn-note">摇卦以三枚铜钱代揲，六次成卦（6 老阴、7 少阳、8 少阴、9 老阳）；卦名依上卦／下卦组合。卦辞、爻辞原文未逐条录入，故不代断吉凶——请按你所问之事，自取卦象参看。民俗参考，勿作决断。</div>';
}

