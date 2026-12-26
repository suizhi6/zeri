window.MING=(function(){
var G10='甲乙丙丁戊己庚辛壬癸', Z12='子丑寅卯辰巳午未申酉戌亥';
var SX='鼠牛虎兔龙蛇马羊猴鸡狗猪';
var GWX={甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
var ZWX={子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'};
var CANG={"子":["癸"],"丑":["己","癸","辛"],"寅":["甲","丙","戊"],"卯":["乙"],"辰":["戊","乙","癸"],"巳":["丙","庚","戊"],"午":["丁","己"],"未":["己","丁","乙"],"申":["庚","壬","戊"],"酉":["辛"],"戌":["戊","辛","丁"],"亥":["壬","甲"]};
var NAYIN=window.NL_NAYIN||{}, LUNAR=window.NL_LUNAR||[];
var CS12=['长生','沐浴','冠带','临官','帝旺','衰','病','死','墓','绝','胎','养'];
var CS_START={甲:'亥',丙:'寅',戊:'寅',庚:'巳',壬:'申',乙:'午',丁:'酉',己:'酉',辛:'子',癸:'卯'};


function pad2(n){return (n<10?'0':'')+n;}
function termMs(y,n){
  // Existing date arithmetic treats Beijing wall time as UTC components.
  const at=JIEQI[y]&&JIEQI[y][HL_JQ24[n]];
  if(at)return Date.parse(y+'-'+at.replace(' ','T')+':00Z');
  const t=Astronomy.SearchSunLongitude((285+15*n)%360,new Date(Date.UTC(y,Math.floor(n/2),1)-28800000),32);
  return t.date.getTime()+28800000;
}
function termDay(y,n){return bookTermDay(y,n);}

function jdn(y,m,d){ var a=Math.floor((14-m)/12), yy=y+4800-a, mm=m+12*a-3;
  return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045; }

/* 农历 -> 公历 */
function lunarRow(y){ for(var i=0;i<LUNAR.length;i++){ if(LUNAR[i][0]===y) return LUNAR[i]; } return null; }
function lunarToSolar(y,m,d,leap){
  var row=lunarRow(y); if(!row) return null;
  var sp=row[1].split('-'); var y0=+sp[0], m0=+sp[1], d0=+sp[2];
  var ms=row[2].split('|'); var acc=0, found=false;
  for(var i=0;i<ms.length;i++){
    var a=ms[i].split(':'); var mm=+a[0], lp=+a[1], len=+a[2];
    if(mm===m && (lp?1:0)===(leap?1:0)){ if(!Number.isInteger(d)||d<1||d>len)return null; found=true; break; }
    acc+=len;
  }
  if(!found) return null;
  var dt=new Date(Date.UTC(y0,m0-1,d0));
  dt.setUTCDate(dt.getUTCDate()+acc+(d-1));
  return {y:dt.getUTCFullYear(), m:dt.getUTCMonth()+1, d:dt.getUTCDate()};
}
function solarToLunar(y,m,d){
  var target=jdn(y,m,d), row=null, accBase=null;
  for(var i=0;i<LUNAR.length;i++){
    var sp=LUNAR[i][1].split('-');
    var j0=jdn(+sp[0],+sp[1],+sp[2]);
    var sp2=(i+1<LUNAR.length)?LUNAR[i+1][1].split('-'):null;
    var j1=sp2?jdn(+sp2[0],+sp2[1],+sp2[2]):99999999;
    if(target>=j0 && target<j1){ row=LUNAR[i]; accBase=j0; break; }
  }
  if(!row) return null;
  var ms=row[2].split('|'), off=target-accBase, acc=0, res=null;
  for(var k=0;k<ms.length;k++){
    var a=ms[k].split(':'); var len=+a[2];
    if(off<acc+len){ res={y:+row[0], m:+a[0], leap:(+a[1])?1:0, d:off-acc+1}; break; }
    acc+=len;
  }
  return res;
}

function fourPillars(y,m,d,hi){
  var lc=termDay(y,2);
  var gy=(m<2||(m===2&&d<lc))?y-1:y;
  var jie=termDay(y,(m-1)*2);
  var mb=(d>=jie)?(m%12):((m-1)%12);
  var yIdx=((gy-1984)%60+60)%60, yg=yIdx%10, yz=yIdx%12;
  var mg=((yg%5)*2+2+((mb-2+12)%12))%10;
  var dIdx=((jdn(y,m,d)+49)%60+60)%60, dg=dIdx%10, dz=dIdx%12;
  var hg=(((dg%5)*2)+hi)%10;
  return {yi:yIdx, gans:[G10[yg],G10[mg],G10[dg],G10[hg]], zhis:[Z12[yz],Z12[mb],Z12[dz],Z12[hi]],
    gz:[G10[yg]+Z12[yz],G10[mg]+Z12[mb],G10[dg]+Z12[dz],G10[hg]+Z12[hi]], dgIdx:dg, dzIdx:dz};
}
function elG(g){return GWX[g];} function elZ(z){return ZWX[z];}
function isYang(g){ return G10.indexOf(g)%2===0; }
function SS_NAME(day,other){
  var a=GWX[day], b=GWX[other];
  var sameIsYang = isYang(day)===isYang(other);
  var gen={木:'火',火:'土',土:'金',金:'水',水:'木'}, ke={木:'土',土:'水',水:'火',火:'金',金:'木'};
  if(a===b) return sameIsYang?'比肩':'劫财';
  if(gen[a]===b) return sameIsYang?'食神':'伤官';
  if(ke[a]===b) return sameIsYang?'偏财':'正财';
  if(ke[b]===a) return sameIsYang?'七杀':'正官';
  if(gen[b]===a) return sameIsYang?'偏印':'正印';
  return '';
}
function csOf(gan,zhi){
  var st=CS_START[gan]; var i0=Z12.indexOf(st), i1=Z12.indexOf(zhi);
  var k = isYang(gan) ? ((i1-i0+12)%12) : ((i0-i1+12)%12);
  return CS12[k];
}
/* 神煞表 */
var TAO={申:'酉',子:'酉',辰:'酉',寅:'卯',午:'卯',戌:'卯',巳:'午',酉:'午',丑:'午',亥:'子',卯:'子',未:'子'};
var YIMA={申:'寅',子:'寅',辰:'寅',寅:'申',午:'申',戌:'申',巳:'亥',酉:'亥',丑:'亥',亥:'巳',卯:'巳',未:'巳'};
var HGAI={申:'辰',子:'辰',辰:'辰',寅:'戌',午:'戌',戌:'戌',巳:'丑',酉:'丑',丑:'丑',亥:'未',卯:'未',未:'未'};
var JIANG={申:'子',子:'子',辰:'子',寅:'午',午:'午',戌:'午',巳:'酉',酉:'酉',丑:'酉',亥:'卯',卯:'卯',未:'卯'};
var JIE={申:'巳',子:'巳',辰:'巳',寅:'亥',午:'亥',戌:'亥',巳:'寅',酉:'寅',丑:'寅',亥:'申',卯:'申',未:'申'};
var ZAI={申:'午',子:'午',辰:'午',寅:'子',午:'子',戌:'子',巳:'卯',酉:'卯',丑:'卯',亥:'酉',卯:'酉',未:'酉'};
var WANG={申:'亥',子:'亥',辰:'亥',寅:'巳',午:'巳',戌:'巳',巳:'申',酉:'申',丑:'申',亥:'寅',卯:'寅',未:'寅'};
var LU={甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'};
var REN={甲:'卯',乙:'寅',丙:'午',丁:'巳',戊:'午',己:'巳',庚:'酉',辛:'申',壬:'子',癸:'亥'};
var TY={甲:['丑','未'],戊:['丑','未'],庚:['丑','未'],乙:['子','申'],己:['子','申'],丙:['亥','酉'],丁:['亥','酉'],壬:['卯','巳'],癸:['卯','巳'],辛:['午','寅']};
var TJ={甲:['子','午'],乙:['子','午'],丙:['卯','酉'],丁:['卯','酉'],戊:['辰','戌','丑','未'],己:['辰','戌','丑','未'],庚:['寅','亥'],辛:['寅','亥'],壬:['巳','申'],癸:['巳','申']};
var TD={'寅':'丁','卯':'申','辰':'壬','巳':'辛','午':'亥','未':'甲','申':'癸','酉':'寅','戌':'丙','亥':'乙','子':'巳','丑':'庚'};
var GU_LUAN=['乙巳','丁巳','辛亥','戊申','壬寅','戊午','壬子','丙午'];
var YIN_YANG=['丙子','丁丑','戊寅','辛卯','壬辰','癸巳','丙午','丁未','戊申','辛酉','壬戌','癸亥'];
var SHI_E=['甲辰','乙巳','丙申','丁亥','戊戌','己丑','庚辰','辛巳','壬申','癸亥'];
function xunKong(gz){
  var gi=G10.indexOf(gz[0]), zi=Z12.indexOf(gz[1]);
  var head=(zi-gi+12)%12; /* 旬首支 */
  var k1=(head+10)%12, k2=(head+11)%12;
  return [Z12[k1],Z12[k2]];
}
function shenshaOf(p,yueZhi){
  var res=[[],[],[],[]];
  var dg=p.gans[2];
  var refs=[p.zhis[0],p.zhis[2]]; /* 以年支、日支查三合 */
  for(var i=0;i<4;i++){
    var z=p.zhis[i], arr=res[i];
    refs.forEach(function(r){
      if(z===TAO[r]) arr.push('桃花');
      if(z===YIMA[r]) arr.push('驿马');
      if(z===HGAI[r]) arr.push('华盖');
      if(z===JIANG[r]) arr.push('将星');
      if(z===JIE[r]) arr.push('劫煞');
      if(z===ZAI[r]) arr.push('灾煞');
      if(z===WANG[r]) arr.push('亡神');
    });
    if(z===LU[dg]) arr.push('禄神');
    if(z===REN[dg]) arr.push('羊刃');
    if(TY[dg].indexOf(z)>=0) arr.push('天乙贵人');
    if(TJ[dg].indexOf(z)>=0) arr.push('太极贵人');
    if(TD[yueZhi]===z) arr.push('天德贵人');
    if(Z12[(Z12.indexOf(yueZhi)+11)%12]===z) arr.push('天医');
    if(z==='辰'||z==='巳') arr.push('地网');
    if(z==='戌'||z==='亥') arr.push('天罗');
    if(xunKong(p.gz[2]).indexOf(z)>=0 && i!==2) arr.push('空亡');
    var gz=p.gz[i];
    if(i===2){
      if(GU_LUAN.indexOf(gz)>=0) arr.push('孤鸾');
      if(YIN_YANG.indexOf(gz)>=0) arr.push('阴阳差错');
      if(SHI_E.indexOf(gz)>=0) arr.push('十恶大败');
    }
  }
  return res.map(function(a){ var u=[]; a.forEach(function(x){ if(u.indexOf(x)<0) u.push(x); }); return u; });
}
/* 童子命 */
function tongziOf(p){
  var yue=p.zhis[1], ri=p.zhis[2], shi=p.zhis[3];
  var season = ['寅','卯','辰'].indexOf(yue)>=0?'春':(['巳','午','未'].indexOf(yue)>=0?'夏':(['申','酉','戌'].indexOf(yue)>=0?'秋':'冬'));
  var hit=[], way=[];
  if((season==='春'||season==='秋') && (['寅','子'].indexOf(ri)>=0||['寅','子'].indexOf(shi)>=0)){
    hit.push('春秋生人见寅子'); way.push('春秋寅子贵');
  }
  if((season==='冬'||season==='夏') && (['卯','未','辰'].indexOf(ri)>=0||['卯','未','辰'].indexOf(shi)>=0)){
    hit.push('冬夏生人见卯未辰'); way.push('冬夏卯未辰');
  }
  var ny=NAYIN[p.gz[0]]||''; var nwx=(ny.match(/(金|木|水|火|土)/)||[])[1]||'';
  if((nwx==='金'||nwx==='木') && (ri==='午'||ri==='卯'||shi==='午'||shi==='卯')){ hit.push('金木命见午卯'); way.push('金木马卯合'); }
  if((nwx==='水'||nwx==='火') && (ri==='酉'||ri==='戌'||shi==='酉'||shi==='戌')){ hit.push('水火命见酉戌'); way.push('水火鸡犬多'); }
  if(nwx==='土' && (ri==='辰'||ri==='巳'||shi==='辰'||shi==='巳')){ hit.push('土命见辰巳'); way.push('土命逢辰巳'); }
  var cnt=0;
  if(hit.length){
    if((['寅','子'].indexOf(ri)>=0)&&(['寅','子'].indexOf(shi)>=0)) cnt+=1;
    cnt+=hit.length;
  }
  var isTZ = hit.length>0;
  return {is:isTZ, way:way, hit:hit, real:(hit.length>=2), season:season, nwx:nwx};
}
/* 大运 */
function jieIndexPrevNext(y,m,d,h,mi){
  /* 返回上节 与 下节 的 ms 与 index */
  var cur=[], prev=null, next=null;
  for(var i=0;i<24;i+=2){
    var ms=termMs(y,i), dt=new Date(ms);
    var ymd=[dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate(),dt.getUTCHours(),dt.getUTCMinutes()];
    cur.push({n:i,ms:ms});
  }
  var bms=Date.UTC(y,m-1,d,h||0,mi||0);
  for(var k=0;k<cur.length;k++){ if(cur[k].ms<bms) prev=cur[k]; else { next=cur[k]; break; } }
  if(!next){ var nms=termMs(y+1,0); next={n:0,ms:nms}; }
  if(!prev){ prev={n:22,ms:termMs(y-1,22)}; }
  return {prev:prev,next:next};
}
function daYun(p, birth, sex){
  var yang=isYang(p.gans[0]);
  var forward = (yang && sex==='M') || (!yang && sex==='F');
  var jn=jieIndexPrevNext(birth.y,birth.m,birth.d,birth.hi,birth.mi);
  var bms=Date.UTC(birth.y,birth.m-1,birth.d,birth.hi,birth.mi);
  var tms= forward? jn.next.ms : jn.prev.ms;
  var days=Math.abs(tms-bms)/86400000;
  var yrs=Math.floor(days/3);
  var remD=days-yrs*3;
  var m4=remD*4;
  var months=Math.round(m4);
  if(months>=4){ months=3; }
  var remD2=Math.round(Math.abs(m4-months)*30);
  if(remD2>=30){ months+=1; remD2-=30; }
  var start=new Date(Date.UTC(birth.y,birth.m-1,birth.d));
  start.setUTCFullYear(start.getUTCFullYear()+yrs);
  start.setUTCMonth(start.getUTCMonth()+months);
  start.setUTCDate(start.getUTCDate()+remD2);
  var rows=[], gi=G10.indexOf(p.gans[1]), zi=Z12.indexOf(p.zhis[1]);
  for(var i=0;i<8;i++){
    gi=(gi+(forward?1:-1)+10)%10; zi=(zi+(forward?1:-1)+12)%12;
    rows.push({gz:G10[gi]+Z12[zi], cs:csOf(p.gans[2],Z12[zi]), age:(start.getUTCFullYear()-birth.y)+1+i*10,
      yy: start.getUTCFullYear()+i*10 });
  }
  return {forward:forward, yrs:yrs, months:months, days:remD2, startY:start.getUTCFullYear(), startM:start.getUTCMonth()+1, startD:start.getUTCDate(), rows:rows};
}
/* 二十八宿 */
var XIU=['角','亢','氐','房','心','尾','箕','斗','牛','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸'];
/* 命卦 */
function mingGua(y,sex){
  var yy=y%100, r;
  if(sex==='M'){ r=(99-yy)%9; if(r===0) r=9; } else { r=(yy-4)%9; if(r<=0) r+=9; }
  var guaMap={1:'坎',2:'坤',3:'震',4:'巽',5:(sex==='M'?'坤':'艮'),6:'乾',7:'兑',8:'艮',9:'离'};
  var gua=guaMap[r];
  var dong={坎:1,震:1,巽:1,离:1};
  return {gua:gua, r:r, dong: dong[gua]?true:false};
}
/* 五行统计 */
function wxStat(p){
  var w={木:0,火:0,土:0,金:0,水:0};
  var gw=[0.8,1.0,1.2,0.9], zw=[0.9,2.4,1.2,1.0];
  p.gans.forEach(function(g,i){ w[GWX[g]]+=gw[i]; });
  p.zhis.forEach(function(z,i){ w[ZWX[z]]+=zw[i];
    (CANG[z]||[]).forEach(function(c){ w[GWX[c]]+=0.22; }); });
  var me=GWX[p.gans[2]];
  var gen={木:'火',火:'土',土:'金',金:'水',水:'木'}, ke={木:'土',土:'水',水:'火',火:'金',金:'木'};
  var shengMe=null, keMe=null;
  Object.keys(gen).forEach(function(k){ if(gen[k]===me) shengMe=k; if(ke[k]===me) keMe=k; });
  var meSheng=gen[me], meKe=ke[me];
  var same=w[me]+w[shengMe], other=w[meSheng]+w[meKe]+w[keMe];
  var strong=same>=other*0.95;
  var like, anti;
  if(strong){ like=[meSheng,meKe]; anti=[me,shengMe]; } else { like=[shengMe,me]; anti=[meKe,keMe]; }
  return {w:w, me:me, same:same, other:other, strong:strong, like:like, anti:anti,
    shengMe:shengMe, meSheng:meSheng, meKe:meKe, keMe:keMe};
}
/* ---------- 报告 ---------- */
function chineseAge(y1,y2){ return y2-y1+1; }
function fullReport(inp){
  if(!Number.isInteger(inp.y)||inp.y<1900||inp.y>2100)return null;
  if(inp.cal!=='nongli'&&!validCivil(inp.y,inp.m,inp.d))return null;
  if(!Number.isInteger(inp.hh)||inp.hh<0||inp.hh>23||!Number.isInteger(inp.mi)||inp.mi<0||inp.mi>59)return null;
  var g = inp.cal==='nongli' ? lunarToSolar(inp.y,inp.m,inp.d,inp.leap) : {y:inp.y,m:inp.m,d:inp.d};
  if(!g) return null;
  var hi = Math.floor((inp.hh+1)/2)%12;
  var p=fourPillars(g.y,g.m,g.d,hi);
  var lun = inp.cal==='nongli' ? {y:inp.y,m:inp.m,leap:inp.leap,d:inp.d} : solarToLunar(g.y,g.m,g.d);
  var ss=shenshaOf(p,p.zhis[1]);
  var tz=tongziOf(p);
  var dy=daYun(p,{y:g.y,m:g.m,d:g.d,hi:inp.hh,mi:inp.mi},inp.sex);
  var wx=wxStat(p);
  var gua=mingGua(g.y,inp.sex);
  var taiGan=G10[(G10.indexOf(p.gans[1])+1)%10], taiZhi=Z12[(Z12.indexOf(p.zhis[1])+3)%12];
  var mingIdx=14-((Z12.indexOf(p.zhis[1])-2+12)%12+1)-((hi-2+12)%12+1);
  if(mingIdx<0) mingIdx+=12; if(mingIdx===0) mingIdx=12;
  var mingZhi=Z12[(mingIdx-1+2+12)%12];
  /* 命宫天干：年干起五虎遁 */
  var ygIdx=G10.indexOf(p.gans[0]), yinGan=(ygIdx%5)*2+2;
  var off=(Z12.indexOf(mingZhi)-2+12)%12;
  var mingGan=G10[(yinGan+off)%10];
  var days=jdn(g.y,g.m,g.d);
  var xiuIdx=(days+0)%28;
  /* 校准：以 2026-12-15 值 尾 为锚（结验） */
  var anchor=jdn(2026,12,15), anchorXiu=5;
  var xiu = XIU[((days-anchor+anchorXiu)%28+28)%28];
  var age=inp.nowY? (inp.nowY-g.y+1) : null;
  return {g:g, hi:hi, p:p, lun:lun, ss:ss, tz:tz, dy:dy, wx:wx, gua:gua,
    tai:taiGan+taiZhi, taiNy:NAYIN[taiGan+taiZhi]||'', ming:mingGan+mingZhi, mingNy:NAYIN[mingGan+mingZhi]||'',
    xiu:xiu, xz:xingZuo(g.m,g.d)};
}
function xingZuo(m,d){
  var cut=[20,19,21,20,21,22,23,23,23,24,23,22];
  var name=['摩羯','宝瓶','双鱼','白羊','金牛','双子','巨蟹','狮子','室女','天秤','天蝎','人马','摩羯'];
  var i=(d<cut[m-1])? m-1 : m;
  return name[i]+'座';
}
return {fullReport:fullReport, lunarToSolar:lunarToSolar, solarToLunar:solarToLunar,
  fourPillars:fourPillars, shenshaOf:shenshaOf, tongziOf:tongziOf, daYun:daYun, wxStat:wxStat,
  mingGua:mingGua, csOf:csOf, xunKong:xunKong, isYang:isYang, SS_NAME:SS_NAME, G10:G10, Z12:Z12, SX:SX, GWX:GWX, ZWX:ZWX, NAYIN:NAYIN, CS12:CS12, XIU:XIU};
})();
