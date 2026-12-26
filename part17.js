
/* 八字页扩展：流年单查 + 推三世吉凶 */
(function(){
function $(id){return document.getElementById(id);}
var Z12='子丑寅卯辰巳午未申酉戌亥', G10='甲乙丙丁戊己庚辛壬癸';
var GANWX={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
var ZHIWX={'子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'};
var CHONG={子:'午',丑:'未',寅:'申',卯:'酉',辰:'戌',巳:'亥',午:'子',未:'丑',申:'寅',酉:'卯',戌:'辰',亥:'巳'};
var HE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
var HAI={子:'未',未:'子',丑:'午',午:'丑',寅:'巳',巳:'寅',卯:'辰',辰:'卯',申:'亥',亥:'申',酉:'戌',戌:'酉'};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function L(t){return '<div class="mg-line">'+t+'</div>';}
function H(t){return '<div class="mg-gt2">'+t+'</div>';}

/* ========== 一、流年单查 ========== */
/* ========== 流年查询（只显示指定年份） ========== */
window.mgLyShow=function(){
  var box=$('mgLyBox'); if(!box) return;
  var el=$('mgLyY'); var y=Number((el||{}).value||0);
  var rows=box.querySelectorAll('.lyrow');
  if(!y){ alert('请先填写要查的公历年份，例如 2050'); return; }
  var hit=0, minY=null, maxY=null;
  Array.prototype.forEach.call(rows,function(d){
    var yy=Number(d.getAttribute('data-y'));
    if(minY===null||yy<minY) minY=yy;
    if(maxY===null||yy>maxY) maxY=yy;
  });
  if(minY!==null && (y<minY||y>maxY)){ alert('该年份不在本命流年范围内（'+minY+'—'+maxY+' 年，即 1—81 岁）。'); return; }
  Array.prototype.forEach.call(rows,function(d){
    if(Number(d.getAttribute('data-y'))===y){ d.style.display=''; hit++; }
    else d.style.display='none';
  });
  var sec=box.parentNode;
  var t=sec.querySelector('.mg-sec-t');
  if(t && hit){
    var age=rows.length? (function(){ var a=''; Array.prototype.forEach.call(rows,function(d){ if(Number(d.getAttribute('data-y'))===y) a=d.getAttribute('data-age'); }); return a; })() : '';
    t.textContent='二十五、流年神煞与九星（'+y+' 年·虚岁 '+age+' 岁）';
  } else if(t){ t.textContent='二十五、流年神煞与九星（1-81岁）'; }
  if(hit) box.scrollIntoView({behavior:'smooth',block:'center'});
};
window.mgLyAll=function(){
  var box=$('mgLyBox'); if(!box) return;
  Array.prototype.forEach.call(box.querySelectorAll('.lyrow'),function(d){ d.style.display=''; });
  var sec=box.parentNode, t=sec.querySelector('.mg-sec-t');
  if(t) t.textContent='二十五、流年神煞与九星（1-81岁·全部）';
  box.scrollIntoView({behavior:'smooth',block:'start'});
};

window.mgLN=function(){
  var c=window.__MGCTX, box=$('mgLnOut');
  if(!box)return;
  if(!c){box.innerHTML=L('请先在下方「生辰输入」排盘，再查流年。');return;}
  var y=Number(($('mgLnY')||{}).value||0);
  if(!y||y<1900||y>2100){box.innerHTML=L('请填写 1900—2100 之间的公历年份。');return;}
  var by=c.inp?c.inp.y:0;
  if(!by){box.innerHTML=L('未取到出生年，请重新排盘。');return;}
  var age=y-by+1;
  if(age<1){box.innerHTML=L('该年份早于出生年（出生年 '+by+' 年）。');return;}
  if(age>81){box.innerHTML=L('虚岁 '+age+'，超出本工具流年表 1—81 岁范围（'+by+'—'+(by+80)+' 年）。');return;}
  var x=null;
  (c.liu||[]).forEach(function(a){ if(!x&&Number(a.age)===age) x=a; });
  if(!x){box.innerHTML=L('未取到 '+y+' 年流年数据。');return;}
  var M=window.MING, D=window.MZ;
  var gz=x.gz||'', gg=gz.charAt(0), zz=gz.charAt(1);
  var shenTxt=(D.SHEN12||{})[x.shen]||[];
  var yaoTxt=(D.YAO9||{})[x.yao]||[];
  var rows=[];
  rows.push(H('流年：'+y+' 年（虚岁 '+age+'）'));
  rows.push(L('<b>流年干支：</b>'+esc(gz)+'（'+esc(M.NAYIN[gz]||'')+'）　值年神煞：'+esc(x.shen||'')+'　行年九星：'+esc(x.yao||'')));
  var ss=M.SS_NAME?M.SS_NAME(c.dg,gg):'';
  rows.push(L('<b>流年天干十神：</b>'+esc(gg)+' 为日主 '+esc(c.dg)+' 之'+esc(ss)));
  var like=(c.wx&&c.wx.like)||[], anti=(c.wx&&c.wx.anti)||[];
  var gw=GANWX[gg]||'', zw=ZHIWX[zz]||'';
  var good=[], bad=[];
  if(like.indexOf(gw)>=0) good.push('天干'+gw+'为喜用'); else if(anti.indexOf(gw)>=0) bad.push('天干'+gw+'为忌神');
  if(like.indexOf(zw)>=0) good.push('地支'+zw+'为喜用'); else if(anti.indexOf(zw)>=0) bad.push('地支'+zw+'为忌神');
  rows.push(L('<b>喜忌：</b>本命喜 '+esc(like.join('、'))+'，忌 '+esc(anti.join('、'))+'；本年'+(good.length?'【'+good.join('，')+'】':'')+(bad.length?'【'+bad.join('，')+'】':'')+((good.length+bad.length)?'。':'干支五行未入喜忌，按中和论。')));
  var chong='';
  [['日支',(c.zhis||[])[2]],['年支',(c.zhis||[])[0]],['月支',(c.zhis||[])[1]]].forEach(function(p){
    if(!p[1])return;
    if(CHONG[p[1]]===zz) chong+=p[0]+'（'+p[1]+'）与流年 '+zz+' 相冲；';
  });
  var he='';
  [['日支',(c.zhis||[])[2]],['年支',(c.zhis||[])[0]]].forEach(function(p){
    if(!p[1])return;
    if(HE[p[1]]===zz) he+=p[0]+'（'+p[1]+'）与流年 '+zz+' 六合；';
    if(HAI[p[1]]===zz) he+=p[0]+'（'+p[1]+'）与流年 '+zz+' 相害；';
  });
  var ch = (chong||'')+(he||'');
  rows.push(L('<b>冲合刑害：</b>'+(ch?esc(ch):'流年支与命局四支无冲无合，平稳之象。')));
  if(shenTxt.length) rows.push(L('<b>值年神煞断：</b>'+esc(shenTxt.join(''))));
  if(yaoTxt.length) rows.push(L('<b>行年九星断：</b>'+esc(yaoTxt.join(''))));
  var tip=[];
  if(good.length&&!bad.length) tip.push('本年干支入喜用，宜进取、宜谋事、宜置业');
  else if(bad.length&&!good.length) tip.push('本年干支属忌神，宜守成、宜静养，忌争讼、忌大额投入');
  else tip.push('本年喜忌交半，凡事量力而行');
  if(chong) tip.push('逢冲之年宜防变动、远行、动土与口舌');
  rows.push(L('<b>本年提示：</b>'+esc(tip.join('；'))+'。'));
  rows.push('<div class="mg-line" style="color:#8a8377;font-size:12.5px">注：流年断语依传统四柱神煞与行年九星，仅供民俗文化参考。</div>');
  box.innerHTML=rows.join('');
};

/* ========== 二、推三世吉凶 ========== */
var TSSH={
 1:{m:'正月',t:'四月',pre:'从「天宫」来此，本姓赵，曾为官断事不公，屈人入罪。',now:'注定少年多病、口舌是非相缠，夫妻初合后离，今生命运先扬后抑，为人刚直而寡合，易受人累。',nxt:'如今生修善积福，后往杭州为人，生在沈家，衣食丰足，夫妻偕老，儿孙满堂。',hua:'本命前世屈人入罪，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 2:{m:'二月',t:'五月',pre:'从「南海」来此，本姓钱，曾以贱价夺人田产。',now:'注定财来财去、田宅不宁，夫妻多口舌，为人精于算计而失人和，一生劳碌。',nxt:'如今生修善积福，后往苏州为人，生在顾家，手艺兴家，晚景安闲。',hua:'本命前世夺人田产，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 3:{m:'三月',t:'六月',pre:'从「西天」来此，本姓孙，曾拆人庙宇、毁人经典。',now:'注定目疾耳疾相缠，功名难就，为人聪敏而无恒心，多情反被情累。',nxt:'如今生修善积福，后往扬州为人，生在许家，文名远播，夫妻和顺。',hua:'本命前世毁人经典，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 4:{m:'四月',t:'七月',pre:'从「蓬莱」来此，本姓李，曾放火烧人屋舍。',now:'注定火气偏盛、疮疾血光，家宅屡有惊扰，为人急暴而心软，财易得亦易散。',nxt:'如今生修善积福，后往徽州为人，生在胡家，经商致富，子孙繁衍。',hua:'本命前世放火烧屋，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 5:{m:'五月',t:'八月',pre:'从「天竺」来此，本姓周，曾溺杀婴孩。',now:'注定子息艰难、暗疾缠身，夫妻有刑克之象，为人慈软而少决断，常代人受过。',nxt:'如今生修善积福，后往福州为人，生在林家，儿女双全，福寿康宁。',hua:'本命前世溺杀婴孩，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 6:{m:'六月',t:'九月',pre:'从「北斗」来此，本姓吴，曾盗人财物、欺人孤寡。',now:'注定破财口舌、孤寡相侵，为人机变而失信，朋友反目，晚运方安。',nxt:'如今生修善积福，后往成都为人，生在唐家，田产丰厚，夫妻偕老。',hua:'本命前世盗人财物，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 7:{m:'七月',t:'十月',pre:'从「东海」来此，本姓郑，曾以药误人、庸医杀人。',now:'注定病苦难脱、药石无功，为人多疑而寡断，家宅常有忧疑。',nxt:'如今生修善积福，后往长沙为人，生在罗家，医名远著，子孙昌盛。',hua:'本命前世庸医误人，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 8:{m:'八月',t:'十一月',pre:'从「昆仑」来此，本姓冯，曾破人斋戒、以酒肉诱僧。',now:'注定暗疾相缠、清名受损，为人豪爽而无节制，财来财去。',nxt:'如今生修善积福，后往洛阳为人，生在程家，名扬乡里，家道兴隆。',hua:'本命前世破人斋戒，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 9:{m:'九月',t:'十二月',pre:'从「紫府」来此，本姓陈，曾妒人成功、说人是非。',now:'注定人缘寡合、口舌官非，为人巧言而多怨，夫妻难为。',nxt:'如今生修善积福，后往泉州为人，生在黄家，织造兴家，儿孙安乐。',hua:'本命前世妒人成功，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 10:{m:'十月',t:'正月',pre:'从「瑶池」来此，本姓张，曾夺人妻室、坏人名节。',now:'注定情债牵连、夫妻反目，为人多情而寡信，一生为情所累。',nxt:'如今生修善积福，后往广州为人，生在梁家，贸易丰盈，家室和睦。',hua:'本命前世夺人妻室，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 11:{m:'十一月',t:'二月',pre:'从佛国来此，本姓袁，曾将酒肉破人斋戒。',now:'注定今生暗疾相缠，夫妻难为，实有欺侮，今生命运一浮一沉，为人有勇无谋，多情受累。',nxt:'如今生修善积福，后往温州为人，生在王家，名扬四海，夫妻调和，儿女安乐。',hua:'本命前世欺人欺神，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'},
 12:{m:'十二月',t:'三月',pre:'从「灵山」来此，本姓施，曾以斗秤欺人、短人分毫。',now:'注定营谋多阻、财帛虚耗，为人勤俭而多疑，亲友借贷成累。',nxt:'如今生修善积福，后往宁波为人，生在邵家，舟运致富，子孙贤良。',hua:'本命前世斗秤欺人，切宜解之，用五土钱百二，脱难钱百二，大金百二，元宝香烛表文，念脱难保运经三天后，每日烧化脱难钱三十张，自然逢凶化吉。'}
};
window.mgSS=function(){
  var box=$('mgSsOut'); if(!box) return;
  var sel=$('mgSsM'); var k=Number(sel&&sel.value)||11;
  var d=TSSH[k]; if(!d){box.innerHTML=L('无此月份数据。');return;}
  var isOrig=(k===11);
  var rows=[];
  rows.push(H(d.m+'生人 · '+d.t+'受胎'+(isOrig?'（原稿照录）':'（体例推演）')));
  rows.push(L('<b>前世：</b>'+esc(d.pre)));
  rows.push(L('<b>今生：</b>'+esc(d.now)));
  rows.push(L('<b>来世：</b>'+esc(d.nxt)));
  rows.push(L('<b>化解：</b>'+esc(d.hua)));
  rows.push('<div class="mg-line" style="color:#8a8377;font-size:12.5px">注：三世吉凶属民间因果劝善之说，原稿仅存「十一月生人」一例，其余月份依同一体例推演，仅供文化参考。</div>');
  box.innerHTML=rows.join('');
};
/* 默认填当前流年 */
(function(){
  function boot(){
    var el=document.getElementById('mgLnY');
    if(el&&!el.value){ var n=new Date(); el.value=n.getFullYear(); }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
/* 排版联动：排盘后用出生月自动带出月份 */
window.mgSsSync=function(){
  var m=null;
  if(window.__MGCTX&&window.__MGCTX.inp){
    var i=window.__MGCTX.inp;
    m=i.cal==='nongli'? i.m : (window.__MGCTX.lun? window.__MGCTX.lun.m : i.m);
  }
  var sel=$('mgSsM');
  if(sel&&m&&m>=1&&m<=12) sel.value=m;
};
})();

