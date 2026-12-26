
window.MINGUI=(function(){
var D=window.MZ, M=window.MING;
var SHENORDER=['太岁','太阳','丧门','太阴','官符','死符','岁破','月德','白虎','福德','吊客','病符'];
var YAOORDER=['罗睺','土星','水星','金星','太阳','火星','计都','太阴','木星'];
var SEASON_BY=['冬','春','春','春','夏','夏','夏','秋','秋','秋','冬','冬'];
var LIN='初春木旺，寒气未尽；仲春木盛，喜火暖局；暮春土旺，喜金水相滋；初夏火旺，喜水润泽；仲夏火烈，喜水济火；季夏土燥，喜水润土；初秋金旺，喜火炼金；仲秋金锐，喜水淬金；季秋土旺，喜木疏土；初冬水寒，喜火暖身；仲冬水寒，雨露化为霜雪；季冬土冻，寒气未解。';
var LINGARR=LIN.split('；');
var SEQ=['命宫','财帛','兄弟','田宅','男女','奴仆','夫妻','疾厄','迁移','官禄','福德','相貌'];
var LUNM=['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'];
var LUND=[];
(function(){var a=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];LUND=a;})();

function join(a){ return a.join('，'); }

function calc(inp){
  var r=M.fullReport(inp);
  if(!r) return null;
  var p=r.p, g=r.g, D2=r;
  var dg=p.gans[2], dz=p.zhis[2], hz=p.zhis[3], yz=p.zhis[0], mz=p.zhis[1];
  var xk=M.xunKong(p.gz[2]);
  var ny=p.gz.map(function(s){ return M.NAYIN[s]||''; });
  var ss=r.ss;
  /* 十神 */
  var shishen=p.gans.map(function(s){ return M.SS_NAME(dg,s); });
  /* 藏干十神 */
  var cang=p.zhis.map(function(z){ return (D.CANG[z]||[]).map(function(c){ return c+M.SS_NAME(dg,c); }); });
  /* 调候 */
  var th=(D.TIAOHOU[dg]||{})[mz]||'';
  var thPh=th.split('').map(function(c){ return c+M.GWX[c]+(D.TH_X[c]||''); });
  var wx=r.wx;
  var ny0=(ny[0]||''), nyWX=(ny0.match(/(金|木|水|火|土)/)||[])[1]||'';
  /* 年命 */
  var sxName=M.SX[M.Z12.indexOf(yz)];
  var nianTxt = (p.gz[0]==='丙午'? '丙午年生：路行之马。一生清闲，初年有财难聚，无主意，兄弟各自成家，后运旺财发家；女命清正手巧持家。'
      : (D.SX_SAY[sxName]||'')+' '+(D.WX_SAY[nyWX]||'')+' '+(D.TAIL[inp.sex==='M'?'男':'女']||''));
  var yueTxt=D.YUE[inp.cal==='nongli'? inp.m : (r.lun?r.lun.m:inp.m)]||'';
  var riTxt=D.RI[inp.cal==='nongli'? inp.d : (r.lun?r.lun.d:inp.d)]||'';
  var shiTxt=D.SHI[hz]||'';
  /* 称骨 */
  var mm = inp.cal==='nongli'? inp.m : (r.lun?r.lun.m:inp.m);
  var dd = inp.cal==='nongli'? inp.d : (r.lun?r.lun.d:inp.d);
  var ywv=D.YW[p.yi], ymv=D.YM[(mm-1+12)%12], ydv=D.YD[(dd-1+30)%30], yhv=D.YH[M.Z12.indexOf(hz)];
  var total=ywv+ymv+ydv+yhv;
  var tkey=total.toFixed(1);
  var cg=D.CG[tkey]||'（此骨重歌诀以通行本推算，宜请先生复核。）';
  var liang=Math.floor(total), qian=Math.round((total-liang)*10);
  /* 演禽 */
  var QORD=['凤凰','鸿雁','白鸽','金鸡','孔雀','双雁','朱雀','燕子','白鹿','仙鹤','鸳鸯','狮子'];
  var qinName=QORD[(M.Z12.indexOf(hz)+2)%12]||'';
  var qin=D.QIN[qinName]||{};
  /* 北斗 */
  var bd=(D.BEIDOU[yz]||[]);
  /* 四季皇帝 */
  var season=SEASON_BY[M.Z12.indexOf(mz)];
  var siji=(D.SEASON[season]||'').replace('%s', hz);
  /* 时辰论命 */
  var seg = inp.mi<20?'初':(inp.mi<40?'中':'末');
  /* 六道 */
  var gidx=(M.Z12.indexOf(mz)+3)%12;
  var gong=M.Z12[gidx], gstar=D.GONGSTAR[gidx];
  var daoKey=['天','人','修罗','畜','饿鬼','地狱'][gidx%6];
  var dao=D.LIUDAO[daoKey]||'';
  /* 骨骼/禄位 */
  var gugu=D.GUGU[G10WX(dg)]||''; 
  var feixing=D.WUYIN[M.ZWX[hz]]||'';
  /* 建除 */
  var jcIdx=((M.Z12.indexOf(dz)-M.Z12.indexOf(mz))+12)%12;
  var jc=D.JIANCHU[jcIdx], jcT=D.JIANCHU_T[jc]||'', jcS=D.SHOUYI[jc]||'';
  var xuetang=D.XUETANG[hz]||'';
  /* 长生宫 */
  var csMain=M.csOf(dg,dz);
  var csNian=M.csOf(dg,yz), csYue=M.csOf(dg,mz), csShi=M.csOf(dg,hz);
  function cat(k,csKey){ var lv=D.LV[csKey]; return D.CAT_S[k][lv]; }
  /* 小儿关煞 */
  var guan=[];
  D.XE.forEach(function(x){
    var trig=(x.q[season]||[]);
    var hitR=trig.indexOf(dz)>=0, hitS=trig.indexOf(hz)>=0;
    if(hitR||hitS) guan.push({n:x.n, at:(hitR?'日支'+dz:'')+(hitR&&hitS?'、':'')+(hitS?'时支'+hz:''), d:x.duan, j:x.jie});
  });
  /* 流年 */
  var liu=[];
  var base=M.Z12.indexOf(yz), baseG=M.G10.indexOf(p.gans[0]);
  for(var age=1;age<=81;age++){
    var gz=M.G10[(baseG+age-1)%10]+M.Z12[(base+age-1)%12];
    var shen=SHENORDER[(age-1)%12], yao=YAOORDER[(age-1)%9];
    liu.push({age:age, gz:gz, yy:g.y+age-1, shen:shen, yao:yao});
  }
  return {inp:inp, r:r, p:p, g:g, dg:dg, dz:dz, hz:hz, yz:yz, mz:mz, xk:xk, ny:ny, ss:ss, shishen:shishen, cang:cang,
    th:th, thPh:thPh, wx:wx, nyWX:nyWX, sxName:sxName, nianTxt:nianTxt, yueTxt:yueTxt, riTxt:riTxt, shiTxt:shiTxt,
    total:total, tkey:tkey, cg:cg, liang:liang, qian:qian, ywv:ywv, ymv:ymv, ydv:ydv, yhv:yhv,
    qinName:qinName, qin:qin, bd:bd, season:season, siji:siji, seg:seg, gong:gong, gstar:gstar, daoKey:daoKey, dao:dao,
    gugu:gugu, feixing:feixing, jc:jc, jcT:jcT, jcS:jcS, xuetang:xuetang, csMain:csMain, csNian:csNian, csYue:csYue, csShi:csShi,
    cat:cat, guan:guan, liu:liu, ming:r.ming, tai:r.tai, xiu:r.xiu, xz:r.xz, gua:r.gua, dy:r.dy, nowAge:inp.nowY?inp.nowY-g.y+1:null};
}
function G10WX(g){ return M.GWX[g]; }

function sections(c){
  var S=[]; var p=c.p;
  S.push({t:'一、命造排盘', tb:'pan', rows:[
    '命主姓名：'+c.inp.name+'　　性别：'+(c.inp.sex==='M'?'乾造（男）':'坤造（女）')+(c.inp.place?'　　出生地：'+c.inp.place:''),
    '出生公历：'+c.g.y+'年'+c.g.m+'月'+c.g.d+'日 '+pad(c.inp.hh)+'时'+pad(c.inp.mi)+'分（北京时间）',
    '出生农历：'+(c.r.lun? (c.r.lun.y+'年 '+LUNM[c.r.lun.m-1]+(c.r.lun.leap?'（闰）':'')+LUND[c.r.lun.d-1]+' ') : '')+c.hz+'时',
    '乾造　'+p.gans.map(function(g,i){ return g+'　'; }).join('')+'（日空'+c.xk[0]+'、'+c.xk[1]+'）',
    '　　　'+p.zhis.map(function(z){ return z+'　'; }).join(''),
    '十神　'+c.shishen.map(function(s,i){ return (i===2?'日元':s)+'　'; }).join(''),
    '藏干　'+c.cang.map(function(a){ return a.join(' ')+'　'; }).join(''),
    '纳音　'+c.ny.map(function(x){ return x+'　'; }).join(''),
    '日主：'+c.dg+'（'+M.GWX[c.dg]+'）　日支：'+c.dz+'　生肖：'+c.sxName+'　星座：'+c.xz+'　二十八宿：'+c.xiu+'宿'
  ]});
  var dy=c.dy;
  S.push({t:'二、大运排盘', tb:'dayun', rows:[
    '起大运：'+dy.yrs+'岁'+dy.months+'个月'+dy.days+'天，交运 '+dy.startY+'年'+dy.startM+'月'+dy.startD+'日（'+(dy.forward?'顺行':'逆行')+'）',
    '大运：'+dy.rows.map(function(x){ return x.gz; }).join('　'),
    '长生：'+dy.rows.map(function(x){ return x.cs; }).join('　'),
    '岁数：'+dy.rows.map(function(x){ return x.age; }).join('　'),
    '年份：'+dy.rows.map(function(x){ return x.yy; }).join('　'),
    '胎元：'+c.tai+'（'+c.r.taiNy+'）　命宫：'+c.ming+'（'+c.r.mingNy+'）',
    '命卦（福元）：'+c.gua.gua+'宫，属'+(c.gua.dong?'东四命':'西四命')+'（各家起法不一，宜请先生复核）'
  ]});
  var ssLines=[];
  ['年柱','月柱','日柱','时柱'].forEach(function(k,i){
    ssLines.push(k+'：'+(c.ss[i].length? c.ss[i].join(' '):'（无）'));
  });
  var tz=c.r.tz;
  S.push({t:'三、吉神凶煞', rows:ssLines.concat([
    '童子命：'+(tz.is? ('【犯童子】'+tz.hit.join('；')+'（'+(tz.real?'真童子':'假童子·影身童子')+'）') : '不犯童子命')
  ])});
  if(tz.is){
    S.push({t:'三之二、童子命专论', rows:[
      '断法：春秋寅子贵，冬夏卯未辰；金木马卯合，水火鸡犬多，土命逢辰巳。本命'+tz.season+'月生（'+c.mz+'月），年命纳音属'+tz.nwx+'，'+tz.hit.join('；')+'，故判为'+(tz.real?'真童子':'假童子')+'。',
      '常见特征（民俗说法）：幼年体弱多病、婚恋多波折、心事重、与佛道有缘、六亲缘薄、常有莫名阻滞。',
      '化解建议（民俗）：可请寺院道观做「送替身／还童子」科仪；平时多行善、少杀生、忌口舌；婚配宜择命局相合之人；不宜过度迷信，遇病以就医为先。'
    ]});
  }
  S.push({t:'四、调候用神与命局喜忌', rows:[
    '调候用神：'+c.dg+M.GWX[c.dg]+'生于'+c.mz+'月（'+c.th+'）：'+c.thPh.join('、')+'。',
    LINGARR[(M.Z12.indexOf(c.mz)-2+12)%12]+'，故需以'+c.th.charAt(0)+'为调候用神；调和得宜可解其偏，再得其余调候之干生助，则阴阳相济、开运发达。',
    '注：日主生于亥子丑月，若八字中火已偏旺，则不需调候，按正格旺衰论断。',
    '命局旺衰：同类（印比）力 '+c.wx.same.toFixed(1)+'，异类（食伤财官）力 '+c.wx.other.toFixed(1)+'，判为'+(c.wx.strong?'身强':'身弱')+'，宜'+(c.wx.strong?'泄耗':'生扶')+'。',
    '命局用神：喜 '+c.wx.like.join('、')+'，忌 '+c.wx.anti.join('、')+'。',
    '五行统计：'+['木','火','土','金','水'].map(function(k){ return k+c.wx.w[k].toFixed(1); }).join('　')
  ]});
  S.push({t:'五、推年月日时', rows:[
    '★'+c.nianTxt,
    '●'+c.yueTxt,
    '●'+c.riTxt,
    '●'+c.shiTxt
  ]});
  S.push({t:'六、八字称骨（袁天罡）', rows:[
    '骨重：'+c.liang+'两'+c.qian+'钱　（年'+c.ywv.toFixed(1)+'两、月'+c.ymv.toFixed(1)+'两、日'+c.ydv.toFixed(1)+'两、时'+c.yhv.toFixed(1)+'两）',
    '袁天罡断：'+c.cg
  ]});
  var q=c.qin;
  S.push({t:'七、推三世吉凶（三世演禽）', rows:[
    '本命禽星：'+c.qinName,
    '禽星诗诀：'+(q.poem||''),
    '形貌体态：'+(q.shape||''),
    '性格秉性：'+(q['char']||''),
    '祖业根基：'+(q.zuye||'')+'　兄弟手足：'+(q.xd||''),
    '夫妻婚姻：'+(q.hy||'')+'　子息后代：'+(q.zx||''),
    '禄米衣食：'+(q.lumi||'')+'　受生钱：'+(q.ss||''),
    '寿元参考：'+(q.syr||''),
    '早年运（1-25岁）：'+(q.zn||''),
    '中年运（26-50岁）：'+(q.zh||''),
    '晚年运（51岁以后）：'+(q.wn||''),
    '前世今生（民俗推演）：'+c.season+'月生人，前世多修善缘，今生性直多情，命运一浮一沉；如能修善积福、怜孤恤寡，则可转祸为福。',
    '化解科仪（民俗）：可备五土钱、脱难钱各百二，元宝香烛表文，诵脱难保运经三日后，每日烧化脱难钱三十张，以祈逢凶化吉。'
  ]});
  S.push({t:'八、推北斗坐命', rows:[''+c.bd[0]+'：'+(c.bd[1]||'')]});
  S.push({t:'九、推四季皇帝', rows:[c.siji]});
  S.push({t:'十、时辰论命', rows:['（生于'+c.hz+'时'+c.seg+'段）'+c.shiTxt]});
  S.push({t:'十一、推所值星辰', rows:[D.STAR[c.hz]]});
  S.push({t:'十二、推人命形状', rows:[''+c.qinName+'：'+(q.poem||'')+' '+(q.shape||'')+' '+(q['char']||'')]});
  S.push({t:'十三、推六道神数', rows:[
    c.gong+'宫'+c.gstar+'星，六道属'+c.daoKey+'道。'+c.dao,
    '天破星主财业聚散，祖业希微，作事浮浪，为事不实；若得权星则为上命之人，若重犯则作事虚浮、了无真实。'
  ]});
  S.push({t:'十四、推所属骨骼', rows:[c.gugu]});
  S.push({t:'十五、推飞星禄位', rows:[c.feixing]});
  S.push({t:'十六、推一生衣禄', rows:[''+c.jc+'禄：'+c.jcT]});
  S.push({t:'十七、推有无手艺', rows:[c.jcS]});
  S.push({t:'十八、推有无学堂', rows:[c.xuetang]});
  S.push({t:'十九、推有无屋宅／田地／牛猪／蚕桑／刑克', rows:[
    '屋宅（'+c.csNian+'宫）：'+c.cat('wz',c.csNian),
    '田地（'+c.csYue+'宫）：'+c.cat('td',c.csYue),
    '牛猪（'+c.csShi+'宫）：'+c.cat('np',c.csShi),
    '蚕桑（'+c.csMain+'宫）：'+c.cat('cc',c.csMain),
    '刑克（'+c.csNian+'宫）：'+c.cat('xk',c.csNian)
  ]});
  S.push({t:'二十、推六亲与寿终', rows:[
    '兄弟关系（'+c.csMain+'宫）：'+c.cat('xd',c.csMain)+'　'+D.CS[c.csMain],
    '夫妇和睦（'+c.csMain+'宫）：'+c.cat('fc',c.csMain),
    '子女命数（'+c.csMain+'宫）：'+c.cat('zn',c.csMain),
    '子息多少：'+(c.inp.sex==='F'?'女命以食伤为子息，'+c.wx.meSheng+'气 '+(c.wx.w[c.wx.meSheng]).toFixed(1)+'，'+(c.wx.w[c.wx.meSheng]>1.2?'子女缘厚，宜早生子女':'子女缘中平，宜积德调养') : '男命以官杀为子息，'+c.wx.meKe+'气 '+(c.wx.w[c.wx.meKe]).toFixed(1)+'，'+(c.wx.w[c.wx.meKe]>1.2?'子息有靠':'子息需早教养')),
    '命终寿（'+c.csMain+'宫）：'+c.cat('st',c.csMain),
    '寿数参考：'+(D.LV[c.csMain]==='吉'?'七十三至八十五岁，善终可期':(D.LV[c.csMain]==='凶'?'六十五至七十五岁，宜早行善积德以延寿':'七十岁上下，注意起居调养')),
    '死后终身（'+c.csMain+'宫）：'+c.cat('sh',c.csMain),
    '青龙性情：'+(D.QLBH[c.hz]||''),
    '白虎性情：'+M.GWX[c.dg]+'命生在虎'+(['子','丑','寅','卯'].indexOf(c.hz)>=0?'前爪':(['辰','巳','午','未'].indexOf(c.hz)>=0?'腰间':(['申','酉','戌','亥'].indexOf(c.hz)>=0?'尾端':'后足')))+'，心柔性直耳仔软；中年衣禄自然贵，风云际会乐满园。'
  ]});
  if(c.guan.length){
    var gl=c.guan.map(function(x){ return x.n+'（'+x.at+'）：'+x.d+' 化解：'+x.j; });
    S.push({t:'二十一、小儿关煞', rows:['本命犯关煞 '+c.guan.length+' 项（以生月定季，见日支或时支为犯；各派断法略有出入，宜请先生复核）：'].concat(gl)});
  }else{
    S.push({t:'二十一、小儿关煞', rows:['本命不犯常见小儿关煞（以生月定季，见日支或时支为犯；各派断法略有出入）。']});
  }
  if(window.MGX){
    var hits=window.MGX.match(c);
    if(hits.length){
      S.push({t:'二十二、命局征象断语（1-160条命中项）', rows:['按本命十神、宫位、神煞、旺衰逐条比对，共命中 '+hits.length+' 条（未命中者不列）：'].concat(
        hits.map(function(h){ return '【'+h.id+'】'+h.txt; })
      ).concat(['以上征象为传统命理民俗说法，仅供参考，不构成对健康、婚姻、事业的判断；有病请就医，遇事请依现实条件决断。'])});
    } else {
      S.push({t:'二十二、命局征象断语（1-160条命中项）', rows:['本命与常见征象条目不吻合，按正格旺衰参断即可。']});
    }
    var sk=window.MGX.shengKe(c), skRows=[];
    if(sk.sheng.length){
      skRows.push('◆ 吉局（相生有力）');
      sk.sheng.forEach(function(x){ skRows.push('·'+x.n+'：'+x.t); });
    }
    if(sk.ke.length){
      skRows.push('◆ 凶局（相克受制）');
      sk.ke.forEach(function(x){ skRows.push('·'+x.n+'：'+x.t); });
    }
    if(!skRows.length) skRows.push('本命十神生克制化不显，按正格旺衰论断。');
    skRows.push('注：同为食伤克官杀，伤官见官为祸，食神制杀反为权贵，须分别看；命局有劫财、七杀时，食伤生财之论另作加减。');
    S.push({t:'二十三、十神生克总诀', rows:skRows});
  }
  if(window.MSM){
    var smRows=window.MSM.match(c);
    S.push({t:'二十四、三命通会·月令日干与十神原文', rows:smRows});
  }
  var liuRows=[];
  c.liu.forEach(function(x){
    var s=D.SHEN12[x.shen]||[], y=D.YAO9[x.yao]||[];
    liuRows.push('【'+x.age+'岁流年：'+x.gz+x.yy+'年】'+s[0]+s[1]+' 行年值'+x.yao+'：'+y[0]+y[1]);
  });
  liuRows.unshift('◇色标：绿底＝流年干支入本命喜用（顺运）　红底＝流年入忌神或冲日支（多防）　金底＝干支不入喜忌（平年）');
  S.push({t:'二十五、流年神煞与九星（1-81岁）', rows:liuRows});
  S.push({t:'二十六、总评', rows:[
    '日主'+c.dg+'（'+M.GWX[c.dg]+'）生于'+c.mz+'月，'+(c.wx.strong?'身强，宜泄耗':'身弱，宜生扶')+'；八字喜 '+c.wx.like.join('、')+'，忌 '+c.wx.anti.join('、')+'。',
    '大运'+(c.dy.forward?'顺行':'逆行')+'，'+c.dy.yrs+'岁起运，'+(c.dy.rows[0]?('首运'+c.dy.rows[0].gz):'')+'，宜顺着喜用五行择业、择居、择配。',
    '民俗提示：以上批语出自传统命理体系（四柱、演禽、称骨、神煞、关煞等），仅供文化参考与自我省察，不构成任何科学结论；重要决策请以现实条件与专业人士意见为准。',
    '软件制作者／版权人：舒清东'
  ]});
  return S;
}
function pad(n){ return (n<10?'0':'')+n; }

function toText(c){
  var S=sections(c), out=[];
  out.push('════════ 八字详批 · 三世演禽合参 ════════');
  out.push('');
  S.forEach(function(sec){
    out.push('【'+sec.t+'】');
    sec.rows.forEach(function(r){ out.push('  '+r); });
    out.push('');
  });
  out.push('（民俗参考，非科学结论　软件制作者／版权人：舒清东）');
  return out.join('\n');
}
function panTable(c){
  var H=['年柱','月柱','日柱','时柱'];
  var rows=[];
  rows.push('<tr><th></th>'+H.map(function(x){return '<th>'+x+'</th>';}).join('')+'</tr>');
  rows.push('<tr><td class="k">十神</td>'+c.shishen.map(function(x,i){return '<td>'+(i===2?'<b>日元</b>':x)+'</td>';}).join('')+'</tr>');
  rows.push('<tr><td class="k">干支</td>'+c.p.gz.map(function(x){return '<td class="mg-gz">'+x+'</td>';}).join('')+'</tr>');
  rows.push('<tr><td class="k">藏干</td>'+c.cang.map(function(a){return '<td>'+a.join('<br>')+'</td>';}).join('')+'</tr>');
  rows.push('<tr><td class="k">纳音</td>'+c.ny.map(function(x){return '<td>'+x+'</td>';}).join('')+'</tr>');
  return '<table class="mg-tb">'+rows.join('')+'</table>';
}
function dayunTable(c){
  var dy=c.dy, rows=[];
  rows.push('<tr><th>大运</th>'+dy.rows.map(function(x){return '<th class="mg-gz">'+x.gz+'</th>';}).join('')+'</tr>');
  rows.push('<tr><td class="k">长生</td>'+dy.rows.map(function(x){return '<td>'+x.cs+'</td>';}).join('')+'</tr>');
  rows.push('<tr><td class="k">岁数</td>'+dy.rows.map(function(x){return '<td>'+x.age+'</td>';}).join('')+'</tr>');
  rows.push('<tr><td class="k">年份</td>'+dy.rows.map(function(x){return '<td>'+x.yy+'</td>';}).join('')+'</tr>');
  return '<table class="mg-tb mg-tb-s">'+rows.join('')+'</table>';
}
var LY_GWX={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
var LY_ZWX={'子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'};
var LY_CH={子:'午',丑:'未',寅:'申',卯:'酉',辰:'戌',巳:'亥',午:'子',未:'丑',申:'寅',酉:'卯',戌:'辰',亥:'巳'};
var LY_HE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
var LY_HAI={子:'未',未:'子',丑:'午',午:'丑',寅:'巳',巳:'寅',卯:'辰',辰:'卯',申:'亥',亥:'申',酉:'戌',戌:'酉'};
function toHtml(c){
  var S=sections(c);
  var h='<div class="mg-rep">';
  h+='<div class="mg-rep-h">八字详批 · 三世演禽合参</div>';
  h+='<div class="mg-lybar"><b>流年查询</b>'
    +'<input class="mg-lyin" type="number" id="mgLyY" inputmode="numeric" placeholder="如2050" onkeydown="if(event.key===&#39;Enter&#39;)mgLyShow()"> 年'
    +'<button class="gold" onclick="mgLyShow()">只看此年</button>'
    +'<button onclick="mgLyAll()">展开全部</button>'
    +'<span style="font-size:12px;color:#8a8377;flex-basis:100%">输入年份只显示该年一条流年断语，其余年份隐藏；点「展开全部」可看 1—81 岁全部。</span></div>';
  S.forEach(function(sec){
    h+='<div class="mg-sec"><div class="mg-sec-t">'+esc(sec.t)+'</div>';
    var tbhtml = sec.tb==='pan'? panTable(c) : (sec.tb==='dayun'? dayunTable(c) : '');
    var isLY = sec.t.indexOf('二十五、流年')===0;
    if(isLY) h+='<div id="mgLyBox"><div class="mg-line" style="color:#8a8377;font-size:12.5px" id="mgLyTip">（流年断语默认隐藏：在上面「流年查询」填入年份后点「只看此年」即只显示该年；点「展开全部」可看 1—81 岁全部。）</div>';
    if(tbhtml){
      sec.rows.forEach(function(r){
        if(r.indexOf('乾造')===0||r.indexOf('\u3000\u3000\u3000')===0||r.indexOf('十神')===0||r.indexOf('藏干')===0||r.indexOf('纳音')===0||r.indexOf('大运：')===0||r.indexOf('长生：')===0||r.indexOf('岁数：')===0||r.indexOf('年份：')===0) return;
        h+='<div class="mg-line">'+esc(r)+'</div>';
      });
      h+=tbhtml;
    } else {
      sec.rows.forEach(function(r){
        var cls='mg-line', extra='';
        if(r.indexOf('童子命：')===0 && r.indexOf('【')>0) cls+=' mg-warn';
        if(r.indexOf('◇色标：')===0){ h+='<div class="mg-legend">'+esc(r)+'</div>'; return; }
        var m=/^【(\d+)岁流年：(.)(.)(\d{4})年】([\s\S]*)$/.exec(r);
        if(m){
          var gg=m[2], zz=m[3], rest=m[5];
          var lk=(c.wx&&c.wx.like)||[], an=(c.wx&&c.wx.anti)||[];
          var gw=LY_GWX[gg]||'', zw=LY_ZWX[zz]||'';
          var sc=(lk.indexOf(gw)>=0?1:(an.indexOf(gw)>=0?-1:0))+(lk.indexOf(zw)>=0?1:(an.indexOf(zw)>=0?-1:0));
          var CH=LY_CH, HE=LY_HE, HA=LY_HAI;
          var pz=((c.p&&c.p.zhis)||[]), dz2=pz[2]||'', yz2=pz[0]||'';
          var tags='';
          var isChong=(dz2&&CH[dz2]===zz);
          if(isChong){ cls+=' lyX'; tags+='<span class="mg-tag">冲日支'+dz2+'</span>'; }
          if(yz2&&zz===yz2) tags+='<span class="mg-tag">值太岁·伏吟</span>';
          if(dz2&&HE[dz2]===zz) tags+='<span class="mg-tag g">合日支</span>';
          if(dz2&&HA[dz2]===zz) tags+='<span class="mg-tag">害日支</span>';
          if(!isChong) cls += sc>0? ' lyJ' : (sc<0? ' lyX' : ' lyM');
          h+='<div class="'+cls+' lyrow" data-y="'+m[4]+'" data-age="'+m[1]+'" style="display:none">'+esc('【'+m[1]+'岁流年：'+gg+zz+m[4]+'年】')+tags+esc(rest)+'</div>';
          return;
        }
        h+='<div class="'+cls+'">'+esc(r)+'</div>';
      });
    }
    if(isLY) h+='</div>';
    h+='</div>';
  });
  h+='<div class="mg-foot">以上批语出自传统命理体系，仅供民俗文化参考，不构成科学结论。软件制作者／版权人：舒清东</div></div>';
  return h;
}
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
return {calc:calc, sections:sections, toText:toText, toHtml:toHtml};
})();



