
window.ZF=(function(){
var G10='甲乙丙丁戊己庚辛壬癸', Z12='子丑寅卯辰巳午未申酉戌亥', SX='鼠牛虎兔龙蛇马羊猴鸡狗猪';
var LT=window.NL_LUNAR||[];
function jdn(y,m,d){var a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;
  return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045;}
function s2l(y,m,d){
  var t=jdn(y,m,d);
  for(var i=0;i<LT.length;i++){
    var sp=LT[i][1].split('-'), j0=jdn(+sp[0],+sp[1],+sp[2]);
    var sp2=(i+1<LT.length)?LT[i+1][1].split('-'):null, j1=sp2?jdn(+sp2[0],+sp2[1],+sp2[2]):99999999;
    if(t>=j0&&t<j1){
      var ms=LT[i][2].split('|'), off=t-j0, acc=0;
      for(var k=0;k<ms.length;k++){
        var a=ms[k].split(':'), len=+a[2];
        if(off<acc+len) return {y:+LT[i][0],m:+a[0],d:off-acc+1,leap:+a[1],len:len};
        acc+=len;
      }
    }
  }
  return null;
}
function gzYear(ly){var i=((ly-1984)%60+60)%60; return G10[i%10]+Z12[i%12];}
function gzDay(y,m,d){var i=((jdn(y,m,d)+49)%60+60)%60; return G10[i%10]+Z12[i%12];}
function yuanYear(ly){ if(ly>=1864&&ly<=1923) return '上元'; if(ly>=1924&&ly<=1983) return '中元'; if(ly>=1984&&ly<=2043) return '下元'; return ly>=2044?'上元':'下元'; }
function shiIdx(hh){ return Math.floor(((hh+1)%24)/2); }
var SHI_NAME=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
function pad(n){return (n<10?'0':'')+n;}

/* ---------- 各掌 ---------- */
var SANBAO=['一保（吉）：夫妻白头六十老','二保（半吉）：夫妻半吉凶','三保（凶）：夫妻不苦后也穷'];
function sanBao(zhi,day){
  var grp='子午卯酉'.indexOf(zhi)>=0?1:('辰戌丑未'.indexOf(zhi)>=0?2:3);
  var start=grp; /* 丑1 寅2 卯3 */
  var pos=(start+day-1)%12, bao=(pos%3);
  return {start:Z12[start],pos:Z12[pos],txt:SANBAO[bao===0?2:(bao===1?0:1)],bao:bao};
}
var DQ=['龙凤（吉）','河海（吉）','断桥（凶）','断路（凶）'];
function duanQiao(yuan,day){
  var off={'上元':0,'中元':1,'下元':2}[yuan];
  var p=(off+day-1)%4;
  return {pos:DQ[p],txt:DQ[p]};
}
var TGP=[['踏公','吉，主得公婆扶持'],['踏婆','吉，主家宅和顺'],['踏姑','平，防小姑口舌'],['踏路','凶，主奔走劳碌、婚多阻'],['踏门','凶，民俗谓防克夫'],['踏甘','凶，主食禄败耗']];
function taGongPo(yuan,day){
  var start={'上元':0,'中元':1,'下元':2}[yuan];
  var p=(start+day-1)%6;
  return {pos:TGP[p][0],txt:TGP[p][0]+'（'+TGP[p][1]+'）'};
}
var TX7=['天星（吉）','王具大赫（吉）','猪狗相见（平）','包头念（平）','飞马（吉，主速成）','双鹅入门（吉）','贵人（吉，本程序补位）'];
function tianXing(m,day){
  var M={1:0,2:1,9:1,3:2,10:2,4:3,11:3,5:4,12:4,6:5};
  var start=(M[m]===undefined?0:M[m]);
  var p=(start+day-1)%7;
  return {pos:TX7[p],txt:TX7[p]};
}
var GH=['大吉（上元）：嫁娶和顺','男孤寒（中元）：男命孤寡，嫁娶忌','男破寡（下元）：破败孤寡，嫁娶忌'];
function guHan(yuan,day){
  var start={'上元':0,'中元':1,'下元':2}[yuan];
  var p=(start+day-1)%3;
  return {pos:GH[p]};
}
var LF=['王龙（吉）','龙凤（吉）','塞桥（凶）','抱头（凶）','马头斗出（凶）'];
function longFeng(m,day){
  var p=(((m-1)%5)+day-1)%5;
  return {pos:LF[p],txt:LF[p]};
}
/* 嫁娶周堂图：夫 姑 堂 翁 第 灶 妇 厨（大月夫起顺行，小月妇起逆行，数至本日） */
var ZT=['夫','姑','堂','翁','第','灶','妇','厨'], ZT_JI=['堂','第','灶','厨'], ZT_XIONG=['翁','姑'];
function zhouTang(mLen,day){
  var big=mLen>=30;
  var start=big?0:6, step=big?1:-1;
  var i=((start+(day-1)*step)%8+8)%8;
  var p=ZT[i];
  var jie=ZT_JI.indexOf(p)>=0?'吉':(ZT_XIONG.indexOf(p)>=0?'凶':'平');
  return {pos:p,big:big,jie:jie};
}
/* 小六壬 */
var L6=[
 ['大安','吉','事事安稳，求谋顺遂，病者平稳，官司和解，出行平安，家宅安宁。'],
 ['留连','半凶','拖延纠缠，事多迟滞，反复难成，寻人不见，病多缠绵，诸事不宜急进。'],
 ['速喜','吉','喜事将至，消息来得快，求财易得，谋望立成，行人即至。'],
 ['赤口','凶','口舌是非，争吵官非，破财损耗，谨防小人，诸事多波折。'],
 ['小吉','半吉','小利可得，谋事可成，行人归来，家宅祥和，宜小事不宜大事。'],
 ['空亡','大凶','谋望落空，徒劳无功，财物损耗，寻人不见，病多难愈。']
];
function liuRen(lm,ld,shi){
  var a=(lm-1)%6, b=(a+ld-1)%6, c=(b+shi)%6;
  return {m:L6[a],d:L6[b],s:L6[c],idx:c};
}
/* 禄马生死掌 */
var BG=[
 ['乾','天上','天上，人不死，病可救，虽重有转机'],
 ['坎','地下','地下，人不死，虽重可救，逢医可安'],
 ['艮','地网','地网，缠绵留连，时好时坏，久病难速愈'],
 ['震','五墓','五墓，命难保，病势沉重，多凶兆'],
 ['巽','天罗','天罗，缠绵留连，病反复拖延'],
 ['离','三坵','三坵，命难保，病情危重凶险'],
 ['坤','禄绝','禄绝，马倒禄绝丧黄泉，大凶'],
 ['兑','马倒','马倒，马倒禄绝丧黄泉，大凶']
];
function luma(sex,bY,bM,bD,bH,iY,iM,iD,iH){
  var dir = sex==='M'?1:-1, start = sex==='M'?0:6;
  var p=start;
  [bY,bM,bD,bH+1].forEach(function(v){ p=((p+dir*((v-1)%8))%8+8)%8; });
  var p1=p;
  [iY,iM,iD,iH+1].forEach(function(v){ p=((p+dir*((v-1)%8))%8+8)%8; });
  var p2=p;
  return {ming:BG[p1],bing:BG[p2]};
}
/* 生死诀 */
function shengSi(id,age,im,idd){
  if(id){
    var tot=age+im+idd, mul=tot*3, div=Math.floor(mul/9), rem=mul%9;
    var res = rem===0?'无余数，有救':(rem%2===1?'余数'+rem+'（奇数），有望治好':'余数'+rem+'（偶数），难治凶险');
    return {expr:age+'＋'+im+'＋'+idd+'＝'+tot+'；'+tot+'×3÷9＝'+div+'……'+rem,res:res,rem:rem,kind:'小儿'};
  }
  return null;
}
function shengSiAdult(xu,bm,bd,im,idd){
  var tot=xu+bm+bd+im+idd, mul=tot*3, div=Math.floor(mul/9), rem=mul%9, yu=(rem===0?9:rem);
  var res = yu===3?'余数3，病情较轻':(yu===6?'余数6，病情危重':(yu===9?'余数9（或整除），性命难保':'余数'+yu+'，按奇异论，宜重察'));
  return {expr:'（'+xu+'＋'+bm+'＋'+bd+'＋'+im+'＋'+idd+'）×3÷9＝'+div+'……'+rem+'（按'+yu+'论）',res:res,yu:yu,kind:'成人'};
}
var SW=[
 ['大安','大吉','失物去不远，多在家中或近处，物品完好，容易找回。','近处、家中原位附近','细翻旧处、柜角箱底，不必远寻'],
 ['留连','半凶','失物纠缠阻滞，或被人收着，拖延难回。','南方','熟人拿取，须再三催讨，防口舌'],
 ['速喜','吉','失物可寻回，很快有音讯。','南方、午未申方','路上得信，逢人打听，行人知情'],
 ['赤口','凶','多为外人取去，有口舌损耗，迟则难回。','西方','防小人，寻时易生争执'],
 ['小吉','半吉','失物可回，多由妇女、阴人送信。','西南方','托女性亲友打听，路上留意'],
 ['空亡','大凶','失物难回，多已损毁变卖。','无定方','不必再耗心力，可报失登记']
];

/* ---------- 主流程 ---------- */
function calc(inp){
  var S=[], warn=[];
  var ly=s2l(inp.y,inp.m,inp.d);
  var zhi='', year='';
  if(ly){ year=gzYear(ly.y); zhi=year[1]; }
  var shi=shiIdx(inp.h||0);
  var day=ly?ly.d:inp.d;
  var base=[];
  if(ly){
    base.push('公历：'+inp.y+'年'+pad(inp.m)+'月'+pad(inp.d)+'日 '+(inp.h||0)+'时'+(inp.mi||0)+'分');
    base.push('农历：'+(ly.leap?'闰':'')+ly.m+'月'+ly.d+'日 '+SHI_NAME[shi]+'时');
    base.push('年干支：'+year+'（属'+SX[Z12.indexOf(zhi)]+'）　日干支：'+gzDay(inp.y,inp.m,inp.d));
    base.push('三元：'+yuanYear(ly.y)+'　本月'+(ly.len>=30?'大（30天）':'小（29天）'));
  }
  S.push({t:'一、基础信息',rows:base});
  /* 二、行嫁忌日 */
  var gd=gzDay(inp.y,inp.m,inp.d);
  var BEN=['己未','乙未','甲申','癸丑','壬寅'];
  var LS=['癸丑','壬寅','己巳','乙巳','辛巳','戊午','壬午','己酉','乙酉','庚戌'];
  var WL=['庚申','辛酉','壬辰','丙午','丙戌','丙申','己卯','己酉','己亥','壬子'];
  var jr=[];
  jr.push('⊙ 当日干支：'+gd+(BEN.indexOf(gd)>=0?'（犯行嫁本命忌日，民俗谓不利于女身）':'（不犯行嫁本命忌日）'));
  jr.push('⊙ 林伤忌日：'+(LS.indexOf(gd)>=0?'犯，宜另择':'不犯'));
  jr.push('⊙ 五离忌日：'+(WL.indexOf(gd)>=0?'犯，民俗谓不宜成亲':'不犯'));
  jr.push('⊙ 说明：荒芜、月厌大祸、六绝月、五离月、重丧、天狗等逐月神煞表请对照《择日掌法》原表，本程序先算可精算的忌日三类。');
  S.push({t:'二、行嫁神煞忌日',rows:jr});
  /* 三~八 */
  var sb=sanBao(zhi,day);
  S.push({t:'三、三保掌',rows:['⊙ 起法：'+(zhi?'年支属'+zhi+'，':'' )+'（子午卯酉年丑起、辰戌丑未年寅起、寅申巳亥年卯起），自初一日顺行十二支。',
    '⊙ 初一落宫：'+sb.start+'　今日落宫：'+sb.pos,'⊙ 断：'+sb.txt,'⊙ 评：'+({0:'三保主凶，宜另择',1:'一保主吉，可嫁娶',2:'二保半吉，宜补吉气'})[sb.bao]]});
  var dq=duanQiao(yuanYear(ly?ly.y:inp.y),day);
  S.push({t:'四、四宫断桥掌',rows:['⊙ 三元：'+yuanYear(ly?ly.y:inp.y)+'，按元起数，一日一宫顺行。','⊙ 今日落宫：'+dq.txt,
    '⊙ 评：'+(dq.txt.indexOf('吉')>=0?'吉宫，成婚顺遂':'凶宫，民俗忌嫁娶')]});
  var tg=taGongPo(yuanYear(ly?ly.y:inp.y),day);
  S.push({t:'五、踏公婆掌',rows:['⊙ 今日落宫：'+tg.txt,'⊙ 评：'+(tg.pos.indexOf('踏公')>=0||tg.pos.indexOf('踏婆')>=0?'吉，然家中若有公婆须先避讳':(tg.pos.indexOf('踏姑')>=0?'平，防小姑口舌':'凶，民俗忌嫁娶'))]});
  var tx=tianXing(ly?ly.m:inp.m,day);
  S.push({t:'六、七宫天星掌',rows:['⊙ 起法：正月天星、二九月王具大赫、三十月猪狗相见、四十一月包头念、五十二月飞马、六月双鹅入门，自初一顺行七宫。','⊙ 今日落宫：'+tx.txt,'⊙ 评：'+(tx.txt.indexOf('凶')>=0?'不宜':(tx.txt.indexOf('平')>=0?'可用，宜补吉':'吉'))]});
  var gh=guHan(yuanYear(ly?ly.y:inp.y),day);
  S.push({t:'七、六宫孤寒掌',rows:['⊙ 今日落宫：'+gh.pos,'⊙ 评：'+(gh.pos.indexOf('大吉')>=0?'吉':(gh.pos.indexOf('孤寒')>=0?'忌，民俗谓主夫妻冷落':'忌，民俗谓破败孤寡'))]});
  var lf=longFeng(ly?ly.m:inp.m,day);
  S.push({t:'八、五宫龙凤掌（男用）',rows:['⊙ 今日落宫：'+lf.txt,'⊙ 评：'+(lf.txt.indexOf('凶')>=0?'不吉，宜另择':'吉')+'（此掌原为男命所用，女命仅作参考）']});
  /* 九、周堂 */
  var zt=zhouTang(ly?ly.len:30,ly?ly.d:inp.d);
  S.push({t:'九、嫁娶周堂图',rows:['⊙ 起法：大月自“夫”顺数、小月自“妇”逆数，数至本日，只看月份大小不看节气。',
    '⊙ 本月为'+(ly&&ly.len>=30?'大月':'小月')+'，落宫：'+zt.pos+'（'+zt.jie+'）',
    '⊙ 评：'+({吉:'吉，可嫁娶',凶:'凶，民俗忌嫁娶；若家中无翁姑，值翁姑之日亦可用',平:'平，须再合其他吉法'})[zt.jie]]});
  /* 十、小六壬 */
  var lr=liuRen(ly?ly.m:inp.m,day,shi);
  S.push({t:'十、小六壬掌',rows:['⊙ 农历'+(ly?ly.m:inp.m)+'月落宫：'+lr.m[0]+'【'+lr.m[1]+'】：'+lr.m[2],
    '⊙ 农历'+day+'日落宫：'+lr.d[0]+'【'+lr.d[1]+'】：'+lr.d[2],
    '⊙ '+SHI_NAME[shi]+'时落宫：'+lr.s[0]+'【'+lr.s[1]+'】：'+lr.s[2],
    '⊙ 总断：以'+lr.s[0]+'为用，'+lr.s[1]]});
  /* 十一、禄马生死掌 */
  var hasBirth=inp.by&&inp.bm&&inp.bd;
  var hasIll=inp.iy&&inp.im&&inp.id;
  if(hasBirth&&hasIll){
    var r=luma(inp.sex||'M',inp.by,inp.bm,inp.bd,shiIdx(inp.bh||0),inp.iy,inp.im,inp.id,shiIdx(inp.ih||0));
    S.push({t:'十一、禄马生死掌（断病重病轻）',rows:['⊙ 起法：'+(inp.sex==='F'?'女命自坤宫起子逆行':'男命自乾宫起子顺行')+'，先数生年月日时得本命宫，再数发病年月日时得病宫（年月日时以所填数值计，传统按农历，填农历更合古法）。',
      '⊙ 本命宫：'+r.ming[0]+'·'+r.ming[1]+'　→　'+r.ming[2],
      '⊙ 病宫：'+r.bing[0]+'·'+r.bing[1]+'　→　'+r.bing[2],
      '⊙ 断：'+r.bing[2]+'。（民俗口诀，务必就医）']});
  } else { warn.push('禄马生死掌：请展开「福主出生年月日时」填好出生时间，再点此掌。'); }
  /* 十二、生死诀 */
  if(hasBirth&&hasIll){
    var bl2=s2l(inp.by,inp.bm,inp.bd), il2=s2l(inp.iy,inp.im,inp.id);
    var xu = ((il2?il2.y:inp.iy)-(bl2?bl2.y:inp.by))+1;
    var zs = (inp.iy-inp.by) - ((inp.im<inp.bm||(inp.im===inp.bm&&inp.id<inp.bd))?1:0);
    var rows=[];
    if(zs<=14&&zs>=0){
      var s1=shengSi(true,zs,inp.im,inp.id);
      rows.push('⊙ 小儿诀（周岁'+zs+'）：'+s1.expr,'⊙ 断：'+s1.res);
    }else{
      var s2=shengSiAdult(xu,inp.bm,inp.bd,inp.im,inp.id);
      rows.push('⊙ 成人诀（虚岁'+xu+'）：'+s2.expr,'⊙ 断：'+s2.res);
    }
    rows.push('⊙ 说明：月日以所填数值计，传统按农历，填农历更合古法。');
    rows.push('⊙ 望诊参考（民俗）：手电照指尖，桃红色生机尚在；脉象紊乱、指尖不见血色主凶险。');
    rows.push('⊙ ⚠此为民俗口诀，绝不代替医学诊断，有病务必及时就医，不可据此放弃治疗。');
    S.push({t:'十二、病人生死诀',rows:rows});
  } else { warn.push('病人生死诀：请展开「福主出生年月日时」填好出生时间，再点此掌。'); }
  /* 十三、失物 */
  if(inp.lostY&&inp.lostM&&inp.lostD){
    var ll=s2l(inp.lostY,inp.lostM,inp.lostD);
    var lres=liuRen(ll?ll.m:inp.lostM,ll?ll.d:inp.lostD,shiIdx(inp.lostH||0));
    var it=SW[lres.idx];
    S.push({t:'十三、失物得失掌',rows:['⊙ 起法：以失物时农历月、日、时起小六壬，取末宫论。','⊙ 落宫：'+it[0]+'【'+it[1]+'】'+it[2],
      '⊙ 方位：'+it[3],'⊙ 线索：'+it[4],'⊙ 注：民俗掌诀参考，物品丢失先行实地查找、必要时报警。']});
  } else { warn.push('失物得失掌：填写“失物时间”方可推算。'); }
  /* 十四、生死盾论掌（十二节掌） */
  {
    var SD_N=['天乾','天罗','地网','泰山','五庙','百鬼','家先','喜东','带杠','禄尽','马倒','地坤'];
    var SD_D=[
      ['长生','吉','天乾长生之地，根基牢，病轻可愈，诸事平稳'],
      ['病缠','凶','天罗缠绕，病势缠绵反复，久病拖尾难速愈'],
      ['病缠','凶','地网缠身，病久反复，时好时坏，宜静养'],
      ['凶险','凶','泰山压顶，阻力重重，大事勿用，防阴煞'],
      ['五庙','凶','五庙神煞作祟，阴气犯主，宜祭解祈福'],
      ['百鬼','凶','百鬼侵扰，阴气偏重，宜化纸钱、行善解厄'],
      ['家先','凶','家先不安、亡人未妥，宜追荐超度'],
      ['丧车','凶','喜东（丧车）临门，灾病加重，凶'],
      ['重病','凶','带杠压身，病痛缠身，凶，宜速解'],
      ['禄绝','大凶','禄尽气绝，生机将尽，大凶'],
      ['马倒','大凶','马倒人翻，禄绝马倒入黄泉，大凶'],
      ['长生','吉','地坤长生之地，厚德载物，虽病可救']
    ];
    var SD_KJ='天乾地坤是长生，天罗地网病缠绵。泰山五庙多凶险，百鬼家先欠纸钱。喜东带杠灾病重，禄尽马倒入黄泉。';
    function sdIdx(x){ return ((x%12)+12)%12; }
    var dir=(inp.sex==='F')?-1:1, base=(inp.sex==='F')?11:0;
    var yz=sdIdx(inp.y-4), shi=shiIdx(inp.h==null?0:inp.h);
    var yi=sdIdx(base+dir*yz);
    var mi=sdIdx(yi+dir*(inp.m-1));
    var di=sdIdx(mi+dir*(inp.d-1));
    var hi2=sdIdx(di+dir*shi);
    var marks={}, order=[['年',yi],['月',mi],['日',di],['时',hi2]];
    order.forEach(function(o){ (marks[o[1]]=marks[o[1]]||[]).push(o[0]); });
    var dup=[];
    Object.keys(marks).forEach(function(k){ if(marks[k].length>1) dup.push(SD_N[k]+'（'+marks[k].join('、')+'交重）'); });
    var key=dup.length?parseInt(Object.keys(marks).filter(function(k){return marks[k].length>1;})[0],10):hi2;
    var d0=SD_D[key];
    var rows=[];
    rows.push('⊙ 起法：年上起月，月上起日，日上起时；'+(inp.sex==='F'?'女自地坤逆行':'男自天乾顺行')+'。');
    rows.push('⊙ 年支：'+ZHI[yz]+'　年落【'+SD_N[yi]+'】　月落【'+SD_N[mi]+'】　日落【'+SD_N[di]+'】　时落【'+SD_N[hi2]+'】');
    rows.push('⊙ 交重：'+(dup.length?dup.join('；'):'年月日时四位不相交重，则取所局之时临节断之（时宫【'+SD_N[hi2]+'】）'));
    rows.push('⊙ 断：'+d0[0]+'【'+d0[1]+'】'+d0[2]+'。');
    /* 掌图：四指三节，列＝食指·中指·无名指·小指 */
    var colT=['食','中','无','小'];
    var CL={年:'#2b5cb8',月:'#1f6b4f',日:'#b06a00',时:'#a5321c'};
    var pal='<div style="max-width:380px;margin:6px 0 2px">'+
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;font-size:11px;color:#8a7a5e;text-align:center;margin-bottom:3px">'+
      colT.map(function(t){return '<div>'+t+'指</div>';}).join('')+'</div>'+
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">';
    for(var r=0;r<3;r++){
      for(var c=0;c<4;c++){
        var i=c*3+r, mk=marks[i];
        var bg='#fffdf6', bc='#e2d6c0', tc='#5a5348', tag='';
        if(mk&&mk.length===1){ bg='#f6f1e2'; bc=CL[mk[0]]; tc=CL[mk[0]]; }
        else if(mk&&mk.length>1){ bg='#a5321c'; bc='#a5321c'; tc='#fff3e0'; }
        pal+='<div style="border:1.5px solid '+bc+';border-radius:6px;background:'+bg+';color:'+tc+';padding:6px 2px;text-align:center;font-size:12px;line-height:1.45">'
          +'<b>'+SD_N[i]+'</b>'+(mk?'<div style="font-size:10px;opacity:.85">'+mk.join('·')+'</div>':'<div style="font-size:10px;opacity:.5">·</div>')+'</div>';
      }
    }
    pal+='</div></div>';
    rows.push('⊙ 掌上落点（红底＝交重宫）：<br>'+pal);
    rows.push('⊙ 歌诀：'+SD_KJ);
    rows.push('⊙ 十二宫：天乾长生、天罗地网病缠、泰山五庙凶险、百鬼家先欠纸钱、喜东带杠灾重、禄尽马倒入黄泉。');
    rows.push('⊙ 民俗掌诀参考，不作医疗判断；有病务必及时就医，不可据此延误诊治。');
    S.push({t:'十四、生死盾论掌',rows:rows});
  }
  if(warn.length) S.push({t:'未推算项（缺输入）',rows:warn.map(function(w){return '⊙ '+w;})});
  S.push({t:'总备注',rows:['⊙ 本页全部为传统民间掌诀民俗参考，不作现实婚嫁、医疗、寻物决策依据。','⊙ 各地手抄本起法与宫名略有差异，本程序起法已在各节注明。']});
  return S;
}
function toText(S){
  return S.map(function(sec){ return '--'+sec.t+'\n'+sec.rows.join('\n'); }).join('\n\n');
}
return {calc:calc,toText:toText,s2l:s2l,gzDay:gzDay,gzYear:gzYear};
})();

