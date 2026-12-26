
window.MGX=(function(){
var M=window.MING, D=window.MZ;
var GUASU={子:'戌',丑:'戌',亥:'戌',寅:'丑',卯:'丑',辰:'丑',巳:'辰',午:'辰',未:'辰',申:'未',酉:'未',戌:'未'};
var GUOYIN={甲:'戌',乙:'亥',丙:'丑',丁:'寅',戊:'丑',己:'寅',庚:'辰',辛:'巳',壬:'未',癸:'申'};
var G10='甲乙丙丁戊己庚辛壬癸';
function ctx(c){
  var p=c.p, dg=c.dg, sex=c.inp.sex, strong=c.wx.strong;
  var H={sex:sex,strong:strong,p:p,dg:dg,zhi:p.zhis,gan:p.gans,ss:c.shishen,cs:c};
  H.n=function(ss){ var k=0; c.shishen.forEach(function(x){ if(x===ss) k++; });
    p.zhis.forEach(function(z){ (D.CANG[z]||[]).forEach(function(g){ if(M.SS_NAME(dg,g)===ss) k++; }); }); return k; };
  H.g=function(ss){ return c.shishen.filter(function(x){ return x===ss; }).length; };
  H.z=function(ss){ var k=0; p.zhis.forEach(function(zz){ (D.CANG[zz]||[]).forEach(function(g){ if(M.SS_NAME(dg,g)===ss) k++; }); }); return k; };
  H.wx=function(e){ return c.wx.w[e]; };
  H.has=function(z){ return p.zhis.indexOf(z)>=0; };
  H.clash=function(a,b){ return Math.abs(M.Z12.indexOf(a)-M.Z12.indexOf(b))===6; };
  H.anyClash=function(){ for(var i=0;i<4;i++) for(var j=i+1;j<4;j++) if(H.clash(p.zhis[i],p.zhis[j])) return true; return false; };
  H.pairClash=function(i,j){ return H.clash(p.zhis[i],p.zhis[j]); };
  H.shen=function(name){ for(var i=0;i<4;i++){ if(c.ss[i].indexOf(name)>=0) return i; } return -1; };
  H.hasShen=function(name){ return H.shen(name)>=0; };
  H.benqi=function(i){ var z=p.zhis[i], g=(D.CANG[z]||[])[0]; return g?M.SS_NAME(dg,g):''; };
  H.monthSS=H.benqi(1); H.daySS=H.benqi(2);
  H.guan=function(){ return H.n('正官')+H.n('七杀'); };
  H.yin=function(){ return H.n('正印')+H.n('偏印'); };
  H.cai=function(){ return H.n('正财')+H.n('偏财'); };
  H.bijie=function(){ return H.n('比肩')+H.n('劫财'); };
  H.shishang=function(){ return H.n('食神')+H.n('伤官'); };
  H.season=c.season;
  return H;
}
var R=[];
function add(id,cond,txt){ R.push({id:id,cond:cond,txt:txt}); }
/* 1-40 */
add(1,function(H){return H.sex==='F'&&H.daySS==='七杀';},'女命日坐七杀：民俗认为易有妇科方面问题，夫妻关系亦多紧张。（民俗参考，身体不适务必及时就医）');
add(2,function(H){return H.yin()===0;},'缺印星之人，常被人说少些温情体贴，其实重情只是不善表达。');
add(3,function(H){return H.yin()<=1;},'八字无印或印弱，凡事靠自己，白手起家，难得长辈现成庇荫。');
add(4,function(H){return H.wx('火')>=3&&H.wx('水')<1.2;},'火旺无制，性急易躁、思虑焦煎，民俗谓精神易出状况，宜养静勿熬夜。');
add(5,function(H){return H.wx('水')<0.3;},'八字无水，民俗认为生育能力偏弱，宜调养肾气起居。（民俗参考）');
add(6,function(H){return H.hasShen('华盖')&&H.hasShen('太极贵人');},'华盖加太极贵人：宗教缘分深，直觉灵敏，易入迷、易钻牛角尖。');
add(7,function(H){return H.guan()>=3&&H.cai()>=3;},'官多不贵，财多不富：官杀混杂、财过旺，反主劳碌受制、守不住。');
add(8,function(H){for(var i=0;i<4;i++){ if(H.cs.ss[i].indexOf('桃花')>=0){ var g=H.gan[i]; if(['比肩','劫财'].indexOf(M.SS_NAME(H.dg,g))>=0) return true; var z=H.zhi[i], bq=(D.CANG[z]||[])[0]; if(bq&&['比肩','劫财'].indexOf(M.SS_NAME(H.dg,bq))>=0) return true; } } return false;},'比劫坐桃花，谈恋爱易破财、倒贴钱，择偶宜慢不宜急。');
add(9,function(H){return H.hasShen('天德贵人')||H.hasShen('月德贵人')||H.hasShen('天乙贵人');},'天德、月德为先天贵人（祖上余荫、逢凶化吉）；天乙贵人为后天贵人（人际扶持）。');
add(10,function(H){return H.pairClash(0,1)||H.clash(H.gan[0],H.gan[1]);},'年柱与月柱相冲，根基不稳，主福薄、早年多折腾，家宅难安。');
add(11,function(H){return H.pairClash(2,3);},'日支与时支相冲，主晚年不安、寿元有损，宜防意外与劳损。');
add(12,function(H){return H.ss[0]==='七杀';},'年干七杀：童年家教严厉或有险事，早年多惊，少年易离家自立。');
add(13,function(H){return ['比肩','劫财','偏印','正印'].indexOf(H.ss[0])>=0;},'年干比劫、枭印，早年家中经济不宽，多靠长辈勉力支撑。');
add(14,function(H){return H.n('食神')>=4;},'八字见四个食神，婚迟，婚恋亦多不顺，宜晚婚。');
add(15,function(H){return H.shishang()>=3;},'食伤重，想法多、执念重，宜学一门手艺把心落下来。');
add(16,function(H){return H.bijie()>=2&&H.strong;},'带比劫而身强，心高气傲，不肯服人，宜多听人言。');
add(17,function(H){return H.g('比肩')>=1||H.n('比肩')>=2;},'比肩破财，多为零零碎碎之耗（人情、借贷、小损），不至倾家。');
add(18,function(H){return H.sex==='F'&&H.monthSS==='偏印';},'女命偏印格，性情清冷独立，婚姻多波折，难得如意的伴侣。');
add(19,function(H){return H.sex==='F'&&H.monthSS==='偏印';},'偏印格女命，于生养小孩之事多无耐心，宜请长辈分担。');
add(20,function(H){return H.monthSS==='正印'&&H.sex==='F';},'正印格女命，心慈而不擅带孩子，教养宜借他人之力。');
add(21,function(H){return H.sex==='M'&&H.monthSS==='七杀';},'七杀格男性好打抱不平、爱管闲事，义气用事宜防惹是非。');
add(22,function(H){return H.sex==='F'&&H.daySS==='七杀';},'女命日元坐杀，对伴侣易疑神疑鬼，宜多沟通少猜疑。');
add(23,function(H){return H.n('食神')>=1;},'食神所在之柱，主该宫位丰厚：年主家世口福，月主事业体面，日主自身福厚，时主晚运与子女。');
add(24,function(H){return H.g('食神')>=1;},'天干食神，代表外在性情：温和有礼、口福好、爱美食。');
add(25,function(H){return H.z('食神')>=1;},'地支藏干食神，代表内在性情：安静享受、心思绵软。');
add(26,function(H){return H.sex==='F'&&H.yin()>=3;},'正印偏印过多，女命于情事上偏冷淡，重精神交流。');
add(27,function(H){return H.gan.indexOf('丁')>=0||H.has('午')&&H.has('未');},'八字带丁火，喜熬夜，夜间精神反好，宜强制早睡以养身。');
add(28,function(H){return H.cai()===0;},'八字无财，把钱看得淡，重情义轻利益，宜学理财。');
add(29,function(H){return H.n('伤官')>=2;},'伤官求财，靠自己辛苦努力，一分一分挣，来得慢却实在。');
add(30,function(H){return H.n('食神')>=2;},'食神求财，靠人脉与饭局人情，来钱轻松，宜守信用。');
add(31,function(H){return H.sex==='F'&&(H.gan.indexOf('正官')>=0||H.n('正官')>=1);},'女命以正官为夫，喜被尊重捧场，宜择稳重顾家之人。');
add(32,function(H){return H.sex==='F'&&(H.n('七杀')>=1);},'女命以七杀为夫，喜被人管着、有依靠感，亦易遇强势之人。');
add(33,function(H){return H.n('七杀')>=2&&H.n('食神')===0&&H.yin()===0;},'七杀无制，民俗谓或病或官司，宜守法、忌冒险、忌借贷担保。');
add(34,function(H){return H.guan()===0;},'完全不见官杀，行事少约束，挣钱路子较野，宜立规矩自律。');
add(35,function(H){return H.n('伤官')>=3;},'伤官旺，争强好胜，与天斗与地斗，不甘居人下。');
add(36,function(H){return H.n('伤官')>=2&&H.yin()===0;},'伤官无制，易狂妄自大、目中无人，招口舌官非，宜收敛锋芒。');
add(37,function(H){return H.n('七杀')>=1;},'身带七杀，有闯劲、做事积极，压力大反而出成绩。');
add(38,function(H){return H.n('七杀')>=3;},'七杀过旺，过度自信、独断专行，事情做了再说，宜三思。');
add(39,function(H){return H.n('劫财')>=2;},'劫财旺，交际能力强、情商高，能喝酒能办事。');
add(40,function(H){return H.ss[0]==='七杀';},'年干七杀，从小父亲家教严厉，或家有威权长辈。');
/* 41-80 */
add(41,function(H){return H.ss[0]==='七杀';},'年干七杀，少年易离家、早年即出外谋生。');
add(42,function(H){return H.has('子');},'地支带子，家中多供神像或伟人像，重香火传承。');
add(43,function(H){return H.has('子')&&H.has('未');},'命局见子未：男性防前列腺之患，女性防子宫肌瘤、妇科之疾。（民俗参考，宜定期体检）');
add(44,function(H){return H.sex==='F'&&H.n('伤官')>=2;},'伤官旺的女命，多为女强人，事业心重、手脚利落。');
add(45,function(H){return !(H.has('辰')||H.has('戌')||H.has('丑')||H.has('未'));},'本命无墓库，钱财进出不定，存不住，宜置业定存。');
add(46,function(H){return H.n('偏印')>=2;},'偏印多，直觉极准，第六感常应验，亦多思多疑。');
add(47,function(H){return H.sex==='F'&&H.wx('水')<0.3;},'女命八字缺水，民俗认为易患妇科疾患，宜调养。（民俗参考）');
add(48,function(H){return H.monthSS==='正财'||H.monthSS==='偏财';},'财星司令（月令为财），另一半（妻）较强势，能当家。');
add(49,function(H){return H.bijie()>=3;},'比劫太重，求财辛苦，财来财去，不易存住钱。');
add(50,function(H){return H.n('偏印')>=2&&H.n('食神')>=1;},'枭神夺食，心情常不畅，严重者抑郁，宜多与人交往、少闭门。');
add(51,function(H){return H.sex==='F'&&H.daySS==='正印';},'女性日支坐正印，情事偏淡，重安稳与家庭责任。');
add(52,function(H){return H.has('子')&&H.has('午');},'子午相冲，忌侥幸投机，赌博、抵押、短线冒进皆不宜。');
add(53,function(H){return H.n('偏印')>=3;},'枭印过多，心思细腻敏感，民俗谓易见不净之物、多梦易惊。');
add(54,function(H){return H.sex==='F'&&H.g('正官')===0&&H.n('正官')>=1&&(H.has('辰')||H.has('戌')||H.has('丑')||H.has('未'));},'女命官星藏于墓库之中，夫星受困，主克夫或婚姻多阻。');
add(55,function(H){return H.sex==='F'&&H.n('比肩')>=2;},'女命比肩重重，争夫之象，感情上易有第三者介入。');
add(56,function(H){return H.sex==='F'&&H.guan()>=2;},'女命官星以一位为佳，多见则感情多风波、选择困难。');
add(57,function(H){return H.sex==='F'&&H.g('正官')>=1&&H.g('七杀')>=1;},'官杀混杂且天干双透，主感情多头，易有二夫之象。');
add(58,function(H){return H.daySS==='七杀'||(H.n('七杀')>=2&&H.n('食神')===0&&H.yin()===0);},'日支七杀或七杀旺而无制，夫妻多不合，口角频繁。');
add(59,function(H){return H.n('正官')>=2;},'正官出现争合，男（女）友或配偶易被人争夺，宜早定名分。');
add(60,function(H){return (function(){var yin=0,yang=0; H.gan.forEach(function(g){ if(G10.indexOf(g)%2===0) yang++; else yin++; }); H.zhi.forEach(function(z){ if(M.Z12.indexOf(z)%2===0) yang++; else yin++; }); return yin===8||yang===8;})();},'八字纯阴或纯阳，性孤寡，亲友缘薄，六亲助力有限。');
add(61,function(H){return H.g('食神')>=1&&(H.ss[0]==='食神'&&H.ss[3]==='食神');},'食神两头挂（年时），吃喝遍天下，口福厚、人缘好。');
add(62,function(H){return H.ss[0]==='伤官'&&H.ss[3]==='伤官';},'伤官两头挂，伤亲近、好骂人，言语直伤人。');
add(63,function(H){return ['正印','偏印'].indexOf(H.ss[0])>=0&&['正印','偏印'].indexOf(H.ss[3])>=0;},'印枭两头挂，慈悲而孤独，好心少人领。');
add(64,function(H){return ['正财','偏财'].indexOf(H.ss[0])>=0&&['正财','偏财'].indexOf(H.ss[3])>=0;},'财星两头挂，慷慨而离家人，多在远方谋生。');
add(65,function(H){return ['比肩','劫财'].indexOf(H.ss[0])>=0&&['比肩','劫财'].indexOf(H.ss[3])>=0;},'比劫两头挂，损财是非来，忌合伙投资。');
add(66,function(H){return (['食神','伤官'].indexOf(H.ss[1])>=0)||(['食神','伤官'].indexOf(H.ss[3])>=0);},'食伤贴身（月干或时干），非常聪明、口才好，爱自由不受管。');
add(67,function(H){return H.guan()===0;},'原局不见官杀，适合相对自由的工作：技术、创作、自由职业。');
add(68,function(H){return H.monthSS==='伤官';},'伤官格，适合咨询、服务、解说、直播、教学等出口才之业。');
add(69,function(H){return H.sex==='F'&&H.cai()>=2;},'女命财星亦代表情欲，对感情渴望强烈，宜节欲守礼。');
add(70,function(H){return H.n('七杀')>=1&&H.hasShen('驿马');},'七杀加驿马，极勤奋，宜跑动之业，越忙越有成绩。');
add(71,function(H){return H.n('七杀')>=1;},'七杀命多从事偏门或压力大之业；杀多伤身，亦为劳累之命。');
add(72,function(H){return H.yin()===0;},'八字缺印，身体根基偏弱，宜早睡、节制、定期体检。');
add(73,function(H){return H.strong&&H.bijie()>=2;},'身旺加比劫，好强固执，认死理，宜学会转弯。');
add(74,function(H){return H.wx('水')<0.3&&H.shishang()===0;},'命中缺水且食伤不显，民俗认为易有妇科方面之疾。（民俗参考）');
add(75,function(H){return H.monthSS==='偏印';},'偏印格，适合偏门专业：玄学、宗教、心理、研究、冷门技艺。');
add(76,function(H){return H.bijie()>=2&&H.g('食神')>=1;},'比劫旺而食神透出，适合自由职业、独立接单。');
add(77,function(H){return H.bijie()>=3;},'比劫旺，易被朋友连累，合作求财多不成，宜独立经营。');
add(78,function(H){return H.g('食神')>=1;},'食神透出，待人温和有礼，不与人争一时之气。');
add(79,function(H){return H.pairClash(0,1)||H.pairClash(0,2)||H.pairClash(0,3);},'年月相冲，家宅不安，多搬家，祖业不吉，宜离乡发展。');
add(80,function(H){return H.g('食神')>=1&&H.strong;},'食神高透，泄秀有情，聪明且有财运，宜技艺与经营并进。');
/* 81-120 */
add(81,function(H){return H.bijie()>=3;},'比劫太重，性格强势、易冲动，宜修脾气。');
add(82,function(H){return H.cs.ss[2].indexOf('羊刃')>=0;},'日坐阳刃，易有手术、血光之灾，忌利器、忌高空、忌剧烈竞技。');
add(83,function(H){return H.wx('木')<0.3;},'八字缺木，民俗认为易有肝胆之疾，宜少熬夜少饮酒。（民俗参考）');
add(84,function(H){return H.pairClash(0,2)&&(H.zhi[0]==='子'||H.zhi[2]==='子');},'水被冲克，民俗认为易有妇科、泌尿系统之疾，宜多饮水、忌久坐。（民俗参考）');
add(85,function(H){return H.g('偏财')>=1;},'天干透偏财，口才好、为人出手大方，善交际。');
add(86,function(H){return H.strong&&H.yin()===0;},'身旺无印，无依靠，白手起家，全凭自己一双手。');
add(87,function(H){return !H.strong&&H.cai()>=3;},'身弱财旺，劳累之命，求财辛苦，宜借力合作、忌独扛。');
add(88,function(H){return !H.strong&&H.cai()>=2;},'日元无根而身弱财旺，易为情所困，亦易被财拖累。');
add(89,function(H){return H.z('食神')>=1&&H.g('食神')===0;},'食神藏于地支不透，多代表技术、手艺，宜专精一门。');
add(90,function(H){return H.g('食神')>=1;},'食神透天干为才华，宜写作、讲说、厨艺、艺术。');
add(91,function(H){return H.n('食神')>=1&&H.cai()>=1;},'食神合财，欲望点落在钱财上，重实惠、会算账。');
add(92,function(H){return H.cai()>=3&&H.yin()>=1;},'财星过旺坏印，贪玩不爱学习，宜早立志。');
add(93,function(H){return H.bijie()>=3;},'比劫过重，一生多体力劳动，辛苦但实在。');
add(94,function(H){return H.sex==='F'&&H.g('七杀')>=1&&H.z('正官')>=1;},'女命透杀藏官，婚姻易有桃花纠葛，宜守分寸。');
add(95,function(H){var like=H.cs.wx.like; var a=M.GWX[H.gan[0]], b=M.ZWX[H.zhi[0]]; return like.indexOf(a)>=0&&like.indexOf(b)>=0;},'用神集中在年柱：祖上发达，能得祖上余荫扶助。');
add(96,function(H){return H.hasShen('羊刃')&&H.bijie()>=2;},'阳刃旺比劫多，性格好强，不利婚姻，宜择性情温和之人。');
add(97,function(H){return H.sex==='F'&&H.n('伤官')>=2;},'伤官旺之人专注事业、忽略婚姻，易婚姻失败，宜留时间给家人。');
add(98,function(H){return H.sex==='F'&&H.guan()>=2;},'女命官杀混杂，感情上易有二心，宜专一守分。');
add(99,function(H){return ['正财','偏财'].indexOf(H.ss[0])>=0;},'财在年柱为远方之财，适合外出、异乡求财。');
add(100,function(H){return H.wx('木')>=1.2&&H.wx('火')>=2&&H.wx('水')<2.5;},'木火通明，有气质、有文化、口才好，宜文教与创作。');
add(101,function(H){return H.n('伤官')>=2;},'伤官包身，不利婚姻，易怒气，宜修口德。');
add(102,function(H){return ['七杀'].indexOf(H.ss[1])>=0||['七杀'].indexOf(H.ss[3])>=0;},'七杀贴身（月干或时干），睡眠不好、常熬夜，宜早息。');
add(103,function(H){return H.n('伤官')>=2;},'伤官重，适合外出求财、异地发展。');
add(104,function(H){return H.sex==='F'&&H.n('伤官')>=1&&H.n('正官')>=1;},'女命伤官见官，对另一半常不满意，易犯桃花，宜多包容。');
add(105,function(H){return H.n('伤官')>=1&&H.n('偏财')>=1;},'伤官加偏财，宜防因贪心而遭重大损失，投资须留余地。');
add(106,function(H){return H.cai()===0&&H.n('伤官')>=1;},'八字不见财星，以伤官为财，靠技艺与口才生财。');
add(107,function(H){return H.sex==='F'&&H.guan()===0;},'女命官星不显，婚姻迟；食伤旺则恋爱波折多。');
add(108,function(H){return H.hasShen('驿马')&&H.yin()>=1;},'印加驿马，有搬家、迁居、异地置产之象。');
add(109,function(H){return H.yin()>=3&&H.shishang()<=1;},'印旺食伤弱，读书吸收多而输出少，易被思维框住，宜多实践。');
add(110,function(H){return H.wx('土')>=3;},'土多之人稳重而略不机灵，不宜纯投机之商，宜实业。');
add(111,function(H){return H.n('偏印')>=2&&H.cai()<=1;},'偏印多而财弱，学业易受阻，宜择专精一途。');
add(112,function(H){return ['七杀'].indexOf(H.ss[1])>=0||['七杀'].indexOf(H.ss[0])>=0;},'七杀高透，代表名声与压力并存，宜借势立名。');
add(113,function(H){return (function(){var k=0;['年','月','日','时'].forEach(function(_,i){ if(H.cs.ss[i].indexOf('驿马')>=0) k++; }); return k>=2;})();},'驿马重，勤快讲效率，坐不住，宜跑动之业。');
add(114,function(H){return H.n('七杀')>=3;},'七杀多，做事极端，走极端易伤己，宜留退路。');
add(115,function(H){return H.sex==='F'&&(function(){var k=0;[0,1,2,3].forEach(function(i){ if(H.cs.ss[i].indexOf('驿马')>=0) k++; }); return k>=2;})();},'女性驿马太多，易三心二意、心不在一处。');
add(116,function(H){return H.monthSS==='偏财';},'偏财格，不喜稳定上班，宜做生意、自由经营。');
add(117,function(H){return H.cai()>=3;},'财星过旺，不爱学习、易厌学，宜以实用目标牵引。');
add(118,function(H){return (H.has('寅')&&H.has('申'))||(H.has('卯')&&H.has('酉'));},'金木相冲，多主筋骨之疾、四肢不利，忌剧烈运动与跌撞。（民俗参考）');
add(119,function(H){return H.hasShen('羊刃')&&H.anyClash();},'阳刃逢冲，或正印坐刃，身体易有伤，宜慎行车与手术之事。');
add(120,function(H){return H.monthSS==='正财'||H.monthSS==='偏财';},'月柱财星当令，妻当家，妻性强势，家中财权在彼。');
/* 121-160 */
add(121,function(H){return H.n('伤官')>=2&&H.hasShen('羊刃');},'年月伤官加阳刃，祖上不吉，长辈有凶，宜敬而远之是非。');
add(122,function(H){return H.hasShen('阴阳差错')&&H.daySS==='比肩';},'日主阴差阳错又日坐比肩忌神，易错失良缘，宜主动争取。');
add(123,function(H){return H.hasShen('驿马')&&H.cai()>=1;},'财加驿马，有远方之财、外地之财，宜外出求财。');
add(124,function(H){return H.cai()>=1&&(function(){var gs=GUASU[H.zhi[0]]; return gs&&H.has(gs);})();},'财星加寡宿，婚姻较迟，宜晚婚方稳。');
add(125,function(H){return H.hasShen('羊刃')&&H.hasShen('阴阳差错');},'日坐阳刃又阴差阳错，感情多挫折，宜慢择。');
add(126,function(H){return ['正财','偏财'].indexOf(H.ss[0])>=0||['正财','偏财'].indexOf(H.ss[1])>=0;},'财星外透，易显虚荣、出手慷慨，宜量入为出。');
add(127,function(H){return H.hasShen('禄神')&&H.hasShen('驿马');},'禄神加驿马，婚姻与工作易变动，一生多迁。');
add(128,function(H){return H.hasShen('正官')&&(function(){return H.has(GUOYIN[H.dg]);})();},'正官加国印，工作上有掌权机会，宜公职、管理。');
add(129,function(H){return H.hasShen('劫煞')&&H.hasShen('正官');},'劫煞加正官，工作上口舌多，宜守口、勿争功。');
add(130,function(H){return H.cai()>=1&&H.hasShen('驿马');},'财坐驿马，走动求财，也有快财机会，忌贪快。');
add(131,function(H){return H.cs.ss[3].indexOf('空亡')>=0;},'时柱空亡，子女迟或第一胎不顺，宜早调养。');
add(132,function(H){return H.n('偏印')>=1&&H.n('正印')>=1;},'偏印正印同见，会有多个文凭或多次进修，宜择一专精。');
add(133,function(H){return (['食神','伤官'].indexOf(H.ss[1])>=0)||(['食神','伤官'].indexOf(H.ss[3])>=0);},'食伤贴身，适合做教育、当老师、做培训。');
add(134,function(H){return H.sex==='M'&&H.daySS==='食神';},'男命日坐食神，妻身丰满，性情温厚，家庭口福好。');
add(135,function(H){return H.daySS==='偏印';},'日坐偏印，性格固执孤僻，夫妻常闹别扭，宜多体谅。');
add(136,function(H){return (function(){var e=M.ZWX[H.zhi[2]]; var me=M.GWX[H.dg]; var gen={木:'火',火:'土',土:'金',金:'水',水:'木'}; return gen[e]===me;})();},'夫妻宫生助日主，另一半支持你，宜同心经营。');
add(137,function(H){return H.hasShen('偏印')&&H.hasShen('太极贵人')?false:(H.z('偏印')>=1&&H.anyClash());},'偏印被冲，信仰动摇，不信宗教，宜自寻定心之法。');
add(138,function(H){return H.n('七杀')===0&&H.shishang()===0;},'没有七杀与食伤，胆子偏小，宜多历练胆识。');
add(139,function(H){return H.sex==='M'&&H.daySS==='七杀';},'男命日坐七杀，妻性强势不讲理，亦防下半身之病或动刀。（民俗参考）');
add(140,function(H){return H.shishang()>=3;},'食伤旺，嘴快爱说，守不住秘密，宜慎言。');
add(141,function(H){return H.yin()>=3;},'印多之人古板不灵活，忠诚但缺创造，宜多交新朋友。');
add(142,function(H){return ['正印','偏印'].indexOf(H.benqi(0))>=0&&H.cs.ss[0].indexOf('桃花')>=0;},'年支印临桃花，母亲容貌出众。');
add(143,function(H){return ['正财','偏财'].indexOf(H.benqi(2))>=0&&H.cs.ss[2].indexOf('桃花')>=0;},'日支财临桃花，妻子容貌出众，亦防桃花是非。');
add(144,function(H){return M.GWX[H.gan[0]]==='水'&&M.ZWX[H.zhi[0]]==='水';},'年柱天地皆水，命主眼目易不适或近视，宜护眼。');
add(145,function(H){return M.GWX[H.gan[0]]==='土'&&M.ZWX[H.zhi[0]]==='土';},'年柱天地皆土，命主耳力偏弱或有耳疾，宜定期检查。');
add(146,function(H){return M.GWX[H.gan[0]]==='金'&&M.ZWX[H.zhi[0]]==='金';},'年柱天地皆金，命主头发偏稀，宜早护发养生。');
add(147,function(H){return H.n('七杀')>=1;},'七杀所在之柱，该部位易有病痛：年主头颈，月主胸腹，日主腰腹下盘，时主下肢足部。（民俗参考）');
add(148,function(H){return H.n('偏印')>=1;},'偏印所在之柱，该部位经络易淤堵，宜常按摩、活动、忌久坐。');
add(149,function(H){return H.sex==='F'&&H.daySS==='伤官';},'女命日坐伤官，言语刻薄、易骂夫，宜修口德。');
add(150,function(H){return H.z('伤官')>=1&&H.g('伤官')===0;},'伤官藏于地支不透，一辈子多劳累辛苦，宜学一技立身。');
add(151,function(H){return H.monthSS==='偏印'||H.benqi(1)==='偏印';},'月支偏印，必有一技之长，宜专精冷门专业。');
add(152,function(H){return H.n('伤官')>=1||H.n('七杀')>=1||H.n('劫财')>=1;},'聪明不过伤官，伶俐不过七杀，圆滑不过劫财：三者愈显，愈善机变。');
add(153,function(H){return false;},'');
/* 160 食伤生财总诀在专章另列 */
/* ---- 十神生克 ---- */
var SHENG=[
['食伤生财','食伤生财才大吉：得财，一辈子财源不断，财富有根，挣钱有门道，会经商，头脑灵活，临场发挥强。食伤为财根，财旺而食伤弱或不见食伤，即使身强也不易发财，因财富无根。食伤就是商人，没有食伤便不会经商，亦不善言辞、临场发挥差（若命局有劫财与七杀另论）。',
 function(H){ return H.shishang()>=1&&H.cai()>=1; }],
['官杀生印枭','官杀生印枭：有智慧、有才华、有能力，当官的都能帮你，有学问也有名分，事业心强，有贵气。',
 function(H){ return H.guan()>=1&&H.yin()>=1; }],
['比劫生食伤','比劫生食伤：得朋友帮助，宜合伙做生意，客户多，能得兄弟朋友支持。',
 function(H){ return H.bijie()>=1&&H.shishang()>=1; }],
['财才生官杀','财才生官杀：会为人处世、会送礼，把钱送到当官的那里，对金钱不吝啬，人品好。',
 function(H){ return H.cai()>=1&&H.guan()>=1; }],
['印枭生比劫','印枭生比劫：内心善良，喜欢帮助别人、喜欢交朋友，朋友满天下；工作多帮别人做事、给人打工。',
 function(H){ return H.yin()>=1&&H.bijie()>=1; }]
];
var KE=[
['财才克印枭','财才克印枭：印为贵人，一辈子少贵人相助；印被克则不爱学习、显笨、不尊重长辈，眼里只有钱、六亲不认。',
 function(H){ return H.cai()>=1&&H.yin()>=1; }],
['比劫克财才','比劫克财才：主破财，到处被骗，熟人朋友借钱不还，兄弟朋友不能帮你反连累你；挣钱不轻松很累，一辈子靠自己，合伙做生意须防被骗。',
 function(H){ return H.bijie()>=1&&H.cai()>=1; }],
['印枭克食伤','印枭克食伤：印为吸收，食伤为发泄；印过旺而食伤弱被克，便是书呆子——学了不会运用、不善表达，思想易钻牛角，也不会做生意。此类人孝顺听话不反抗。食伤为智慧属外求，印星为学问属内求。',
 function(H){ return H.yin()>=2&&H.shishang()<=1; }],
['官杀克比劫','官杀克比劫：上班或有一官半职，有领导能力；不宜做生意，比劫为客户，客户被克则没了；亦克兄弟朋友，常无意伤害朋友。',
 function(H){ return H.guan()>=1&&H.bijie()>=1; }],
['食伤克官杀','食伤克官杀：伤官见官为祸百端，一生官非是非多，常与规则法律对着干；食神制杀则能压倒坏人、管住恶势力，为权为贵。二者须分论。',
 function(H){ return H.shishang()>=1&&H.guan()>=1; }]
];
function match(c){
  var H=ctx(c), out=[];
  R.forEach(function(r){ if(!r.txt) return; try{ if(r.cond(H)) out.push(r); }catch(e){} });
  return out;
}
function shengKe(c){
  var H=ctx(c), g=[], x=[];
  SHENG.forEach(function(a){ if(a[2](H)) g.push({n:a[0],t:a[1]}); });
  KE.forEach(function(a){ if(a[2](H)) x.push({n:a[0],t:a[1]}); });
  return {sheng:g, ke:x};
}
return {match:match, shengKe:shengKe, ctx:ctx};
})();



