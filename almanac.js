


const GAN='甲乙丙丁戊己庚辛壬癸', ZHI='子丑寅卯辰巳午未申酉戌亥', ZOO=['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
const SHEN=['青龙','明堂','天刑','朱雀','金匮','天德','白虎','玉堂','天牢','玄武','司命','勾陈'];
const HUANG=new Set([0,1,4,5,7,10]);
/* 日支起青龙（御定星历考原）：寅申起子、卯酉起寅、辰戌起辰、巳亥起午、子午起申、丑未起戌 */
const QING=[8,10,0,2,4,6,8,10,0,2,4,6];
function shenOf(dz,hi){ const idx=((hi-QING[dz])+12)%12; return {idx, s:SHEN[idx], good:HUANG.has(idx)}; }
const SU_JI_OK = d => d[8].indexOf('·吉')>-1;
const HOURS=[['子','23-01'],['丑','01-03'],['寅','03-05'],['卯','05-07'],['辰','07-09'],['巳','09-11'],
             ['午','11-13'],['未','13-15'],['申','15-17'],['酉','17-19'],['戌','19-21'],['亥','21-23']];

const byDate={}; DATA.forEach((d,i)=>{byDate[d[0]]=i;});
const BOOK_YEARS=Array.from({length:75},(_,i)=>String(2026+i));

const $=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;};

function wdOf(ds){const d=new Date(ds+'T00:00:00'); return '星期'+'日一二三四五六'[d.getDay()];}

function rate(d){
  const bad=[];
  if(!d[7]) bad.push('黑道');
  if(!SU_JI_OK(d)) bad.push('凶宿');
  if(d[11].indexOf('犯年')>-1 || d[11].indexOf('犯月')>-1) bad.push('三煞');
  if(d[12]) bad.push('岁破');
  if(d[13]) bad.push('五黄');
  if(d[5]==='破日'||d[5]==='危日') bad.push('破危');
  if(bad.length===0) return {lv:'you',txt:'优',detail:'黄道 · 吉宿 · 无煞'};
  if(bad.length<=2) return {lv:'liang',txt:'良',detail:bad.join('、')};
  return {lv:'shen',txt:'慎',detail:bad.join('、')};
}


/* ---------- 每日神煞与方位 ---------- */
const DIR={子:'正北',丑:'东北',寅:'东北',卯:'正东',辰:'东南',巳:'东南',午:'正南',未:'西南',申:'西南',酉:'正西',戌:'西北',亥:'西北'};
const GAN_DIR={
  xi:['','东北','西北','西南','正南','东南','东北','西北','西南','正南','东南'],
  cai:['','东北','西南','正西','正西','正北','正北','正东','正东','正南','正南'],
  fu:['','正北','西南','西北','东南','东北','正北','西南','西北','东南','东北'],
  yang:['','西南','西南','正西','西北','东北','正北','东北','东北','正东','东南'],
  yin:['','东北','正北','西北','正西','西南','西南','西南','正南','东南','正东']
};
const TAI_TG=['','门','碓磨','厨灶','仓库','房床','门','碓磨','厨灶','仓库','房床'];
const TAI_DZ=['碓','厕','炉','门','栖','床','碓','厕','炉','门','栖','床'];
function taiDirection(idx){
  if(idx<=1)return '外东南';
  if(idx<=6)return '外正南';
  if(idx<=13)return '外西南';
  if(idx<=15)return '外正南';
  if(idx<=17)return '外正西';
  if(idx<=23)return '外西北';
  if(idx<=28)return '外正北';
  if(idx<=33)return '房内北';
  if(idx<=39)return '房内南';
  if(idx<=44)return '房内东';
  if(idx<=50)return '外东北';
  if(idx<=54)return '外正东';
  return '外东南';
}
/* ===== 金符经九星值日（按农历月分孟仲季，日干支） ===== */
const JF_STAR_ORDER=['妖星','惑星','禾刀','煞贡','直星','卜木','角己','人专','立早'];
const JF_GROUP={1:[1,4,7,10],2:[2,5,8,11],3:[3,6,9,12]};
const JF_GOOD={
 1:{煞贡:['丁卯','丙子','乙酉','甲午','癸卯','壬子','辛酉'],直星:['戊辰','丁丑','丙戌','乙未','甲辰','癸丑','壬戌'],人专:['辛未','庚辰','己丑','戊戌','丁未','丙辰']},
 2:{煞贡:['丙寅','乙亥','甲申','癸巳','壬寅','辛亥','庚申'],直星:['丁卯','丙子','乙酉','甲午','癸卯','壬子','辛酉'],人专:['庚午','己卯','戊子','丁酉','丙午','乙卯']},
 3:{煞贡:['己丑','甲戌','癸未','壬辰','辛丑','庚戌','己未'],直星:['丙寅','乙亥','甲申','癸巳','壬寅','辛卯','庚申'],人专:['己巳','戊寅','己亥','丙申','乙巳','甲寅','癸亥']}
};
const JF_START={1:0,2:1,3:2}; // 孟甲子起妖星，仲起惑星，季起禾刀
function jfGroup(lm){for(const g of [1,2,3])if(JF_GROUP[g].includes(lm))return g;return 0;}
function gzIndex60(gz){const g=GAN.indexOf(gz[0]),z=ZHI.indexOf(gz[1]);if(g<0||z<0)return -1;for(let i=0;i<60;i++)if(i%10===g&&i%12===z)return i;return -1;}
function jfHit(lm,gz){
  const grp=jfGroup(lm);
  const good={煞贡:false,直星:false,人专:false};
  if(grp&&JF_GOOD[grp]){['煞贡','直星','人专'].forEach(k=>{good[k]=JF_GOOD[grp][k].includes(gz);});}
  const gi=gzIndex60(gz);
  let cycle='';
  if(grp&&gi>=0){cycle=JF_STAR_ORDER[(JF_START[grp]+gi)%9];}
  const hasGood=good.煞贡||good.直星||good.人专;
  // 金符六凶（妖星、惑星、禾刀、卜木、角己、立早）：无三吉命中且值日循环为六凶之一时，进当日凶神栏；完整九项断语仍见金符九星弹窗
  const JF_XIONG=['妖星','惑星','禾刀','卜木','角己','立早'];
  const badStar=(!hasGood&&JF_XIONG.indexOf(cycle)>=0)?cycle:'';
  const conflict=hasGood&&!!cycle&&!(cycle==='煞贡'||cycle==='直星'||cycle==='人专');
  return {grp,cycle,good,badStar,conflict};
}
/* 日九星吉凶断：据《玉匣记·九星值日吉凶》及《金符经》通行文本整理。
   lv 吉凶等级；use 适用事项；time 应验时间；text 原文断语（古籍旧俗表述照录，仅作民俗参考，不作现代评价）。 */
const JF_DETAIL={
 '妖星':{lv:'凶',use:'上官、嫁娶、起造、开店、移徙、入宅',time:'一年之内',text:'凡上官、嫁娶、起造、开店、移徙、入宅，犯此，一年之内，人口灾凶，官司，失盗，田宅退败，定损长男；或有口舌自东方、南方来。'},
 '惑星':{lv:'凶',use:'造作、嫁娶、移徙、上官、开店、葬埋',time:'一年之内',text:'凡造作、嫁娶、移徙、上官、开店、葬埋，犯此，一年之内，百事衰败，六畜死伤，生子不肖，妇人淫乱，官司，失盗，被人欺骗，小口有灾。'},
 '禾刀':{lv:'凶',use:'上官、造作、起盖、嫁娶、移徙、开店',time:'一年之内',text:'凡上官、造作、起盖、嫁娶、移徙、开店，犯此，一年之内，主疾病、孝服、虎伤、杀人之事，血光之灾，妨仆不利。'},
 '煞贡':{lv:'吉',use:'造作、起盖、嫁娶、移徙、上官、造桥、葬埋',time:'三年之内',text:'凡造作、起盖、嫁娶、移徙、上官、造桥、葬埋，遇此，三年之内，有官者禄位高迁，无官者田宅进益，主有贵子，父慈子孝，奴仆成行，所为多吉。'},
 '直星':{lv:'吉',use:'上官、嫁娶、开店、修造、葬埋',time:'三年之内',text:'凡上官、嫁娶、开店、修造、葬埋，遇此，三年之内，有吉庆事；居官者加官进禄，庶人百事称心，生财致富。若遇金神七煞日，必凶。'},
 '卜木':{lv:'凶',use:'造作、嫁娶、移徙、开店、葬埋',time:'三年之内',text:'凡造作、嫁娶、移徙、开店、葬埋，遇此，三年之内，出疯疾之人，又主大惊、哀哭、官司、口舌、兄弟不和、财物耗散、六畜不胜、百事衰败。'},
 '角己':{lv:'凶',use:'造作、嫁娶、移徙、开店、葬埋、上官',time:'二年之内',text:'凡造作、嫁娶、移徙、开店、葬埋、上官，犯此，二年之内，主有腹疾、枷杻、失盗之厄，家业退败之祸。'},
 '人专':{lv:'吉',use:'造作、嫁娶、移徙、上官、入宅、开店、葬埋',time:'一年之内、三年之内',text:'凡造作、嫁娶、移徙、上官、入宅、开店、葬埋，遇此，一年之内，主有贵子；三年之内，有官者升官，无官者所为吉庆，大发财谷，得外人力；僧道用之俱吉。'},
 '立早':{lv:'凶',use:'造作、嫁娶、开店、上官、赴任、修造',time:'一年之内',text:'凡造作、嫁娶、开店、上官、赴任、修造，犯此，一年之内，人口散失，所为不利，家宅破亡；竖柱上梁，主匠人有血光之灾，阴人有口舌之祸。'}
};
/* 紧凑释义（当日 chip 悬浮提示等用） */
const JF_MEAN={
 '煞贡':'大吉。煞贡值日，百事宜，可解一般凶星；民俗称不能解金神七煞。',
 '直星':'行事可人心，宜办事、出行、修造、见贵；若遇金神七煞日，必凶。',
 '人专':'诸事清宁，宜嫁娶、祈福、安床、和合；僧道用之俱吉。',
 '妖星':'凶。一年内主人口灾凶、官司失盗、田宅退败、定损长男，口舌自东方、南方来。',
 '惑星':'凶。一年内百事衰败、六畜死伤、生子不肖、官司失盗、小口有灾。',
 '禾刀':'凶。一年内主疾病、孝服、血光、虎伤等，妨仆不利。',
 '卜木':'凶。三年内主疯疾、大惊哀哭、官司口舌、兄弟不和、财物耗散。',
 '角己':'凶。二年内主腹疾、枷杻、失盗、家业退败。',
 '立早':'凶。一年内人口散失、家宅破亡；竖柱上梁主匠人血光、阴人口舌。'
};
/* 吉神固定排序（用户2026-12-25确认）：天德·月德·天德合·月德合·天财·月财·地财·天喜·母仓，其余按原通书顺序/等级；金符三吉煞贡·直星·人专混排于后 */
const GOOD_FIXED=['天德','月德','天德合','月德合','天财','月财','地财','天喜','母仓','天贵','不将','煞贡','直星','人专'];
const BAD_FIXED=['五离','重日','复日','赤口','月破','阴阳差错','十恶大败','妖星','禾刀'];
function fixedIdx(arr,v){for(let i=0;i<arr.length;i++){const k=arr[i];if(v===k||v.indexOf(k+'·')===0)return i;}return -1;}
function godSort(a,b,arr,oldRank,def){
  const ia=fixedIdx(arr,a),ib=fixedIdx(arr,b);
  if(ia>=0&&ib>=0)return ia-ib;
  if(ia>=0)return -1;
  if(ib>=0)return 1;
  return oldRank(a)-oldRank(b);
}
/* 二十八宿权威等级归类 */
function xiuBucket(ch){
  const x=XIU28[ch];if(!x||!x.luck)return '';
  const l=x.luck;
  if(l==='大吉'||l==='吉'||l==='吉多凶小')return 'good';
  if(l==='半吉')return 'half';
  if(l==='凶'||l==='吉小凶多')return 'bad';
  return '';
}
function xiuNorm(su){
  if(!su)return su;
  const p=String(su).split('·');
  const ch=(p[0]||'').replace('宿','');
  const x=XIU28[ch];
  if(x&&x.luck){p[2]=x.luck;}
  return p.join('·');
}
/* ================= 吉神：月神天宝 / 天保 / 天宝偷修（三套独立，不混写） =================
   月神天宝：正月起辰，顺行六阳辰（辰午申戌子寅），按农历月+日支。
   天保：正七午、二八丑、三九巳、四十卯、五十一月辰、六十二月寅，按农历月+日支。
   天宝偷修：八日干支（壬子癸丑丙辰丁巳戊午己未庚申辛酉），按六十甲子日，不按月轮。
   缺可靠古籍断语/方位处明确标“待补/待纸本复核”，不擅自扩写、不猜字。 */
const TB_MONTH_ZHI=['辰','午','申','戌','子','寅'];
const TB_BAO_MAP={1:'午',2:'丑',3:'巳',4:'卯',5:'辰',6:'寅',7:'午',8:'丑',9:'巳',10:'卯',11:'辰',12:'寅'};
const TB_BAO_KOUJUE='正七马朝坪，二八牛耕春。三九蛇当路，四十兔出林。五十一月龙坐殿，六十二月虎上山。';
const TB_XIUXIU_GZ=['壬子','癸丑','丙辰','丁巳','戊午','己未','庚申','辛酉'];
/* 修方总说·逐日宜修方位（识典古籍《通书》修方总说，甲子—癸巳；OCR 讹字照录，疑字另列待纸本复核）。
   甲午—癸亥段未取得可核原文，标待补，不据他本拼合。 */
const TB_XIUFANG=[
 ['甲子·乙丑·丙寅','宜修乾亥壬子癸丑艮寅方',''],
 ['丁卯·戊辰·己巳（OCR作“巳巳”）','宜修内午丁未坤申庚酉辛戍方','“巳巳”疑为己巳；“内午”疑为丙午；“辛戍”疑为辛戌，均待纸本确认'],
 ['庚午（OCR作“庚牛”）·辛未·壬申','宜修乾亥壬子癸丑恨寅甲卯乙方','“庚牛”疑为庚午；“恨”疑为艮，待纸本确认'],
 ['癸酉','宜修甲卯乙辰巽巳丙午方',''],
 ['甲戌（OCR作“甲戍”）·乙亥','宜修中官八方二十四向皆吉，诸神朝天','“甲戍”疑为甲戌；“中官”疑为中宫，待纸本确认'],
 ['丙子·丁丑·戊寅','宜修坤申庚酉辛戍乾亥方','“辛戍”疑为辛戌，待纸本确认'],
 ['己卯（OCR作“巳卯”）·庚辰·辛巳','宜修坤申庚酉辛戍乾亥方','“巳卯”疑为己卯；“辛戍”疑为辛戌，待纸本确认'],
 ['壬午·癸未·甲申','宜修丙午丁未坤方',''],
 ['乙酉·丙戌（OCR作“丙戍”）·丁亥（OCR作“𠃌亥”）','宜修巽巳丙午丁未坤方','“丙戍”疑为丙戌；“𠃌亥”疑为丁亥，待纸本确认'],
 ['戊子·己丑（OCR作“巳丑”）·庚寅','宜修乾亥壬子癸丑方','“巳丑”疑为己丑，待纸本确认'],
 ['辛卯·壬辰·癸巳','宜修丙午丁未坤申庚酉方','']
];
function tbMonthBranch(lm){return (lm>=1&&lm<=12)?TB_MONTH_ZHI[(lm-1)%6]:null;}
function tbBaoBranch(lm){return (lm>=1&&lm<=12)?TB_BAO_MAP[lm]:null;}

function openTBModal(kind){
  let mask=document.getElementById('tbMask');
  if(!mask){
    mask=document.createElement('div');mask.id='tbMask';mask.className='xs-mask';
    mask.innerHTML='<div class="xs-box" role="dialog" aria-modal="true"><div class="xs-title">天宝 · 天保 · 天宝偷修（吉神）</div><div id="tbBody"></div><button class="xs-close" type="button">关 闭</button></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click',function(e){if(e.target===mask||e.target.classList.contains('xs-close'))mask.classList.remove('show');});
  }
  const hitMonth=window.__TB_HIT&&window.__TB_HIT.month;
  const hitBao=window.__TB_HIT&&window.__TB_HIT.bao;
  const hitXiu=window.__TB_HIT&&window.__TB_HIT.xiu;
  const sec=(id,title,hit,inner)=>'<div class="xs-sec tb-sec" id="'+id+'" style="'+(hit?'border:1px solid #2e7d5b;background:#f1faf4;border-radius:10px;padding:8px':'')+'"><div class="xs-h">'+title+(hit?'　<span class="jf-lv jf-g">本日命中</span>':'')+'</div>'+inner+'</div>';
  const monthHtml=
    '<div class="xs-shen">起例：正月起辰，顺行六阳辰——正月辰、二月午、三月申、四月戌、五月子、六月寅，七月循环（按农历月与日支）。</div>'
    +'<div class="xs-shen">本月（农历'+(window.__TB_LM||'—')+'月）所值日支：<b>'+(tbMonthBranch(window.__TB_LM)||'待核')+'</b>；本日支：<b>'+(window.__TB_DZ||'—')+'</b>。</div>'
    +'<div class="xs-h" style="margin-top:8px">吉式 / 宜</div><div class="xs-shen">修宫室、缮城郭、纳亲礼、进人口。</div>'
    +'<div class="xs-h" style="margin-top:8px">原文 / 出处</div><div class="xs-note">月内明星、月神吉神，属天黄道一类。出处：《枢要历》《历例》，《御定星历考原》卷三。具体原文条目待纸本复核。</div>';
  const baoHtml=
    '<div class="xs-shen">起例（按农历月与日支，不按天干）：正、七月午日；二、八月丑日；三、九月巳日；四、十月卯日；五、十一月辰日；六、十二月寅日。</div>'
    +'<div class="xs-shen">本月（农历'+(window.__TB_LM||'—')+'月）所值日支：<b>'+(tbBaoBranch(window.__TB_LM)||'待核')+'</b>；本日支：<b>'+(window.__TB_DZ||'—')+'</b>。</div>'
    +'<div class="xs-h" style="margin-top:8px">口诀（用户口述最终版）</div><div class="xs-verse jf-text">'+TB_BAO_KOUJUE+'</div>'
    +'<div class="xs-note">备注：用户口述末句曾作“六十二月寅时”，结合口诀“虎上山”，本版按<b>日支寅</b>录入；若纸本复核为“寅时”，再行调整。</div>'
    +'<div class="xs-h" style="margin-top:8px">吉凶（用户择日实践口径）</div><div class="xs-shen"><b>吉日</b>。用户日常择日实践中称天保为吉日。</div>'
    +'<div class="xs-h" style="margin-top:8px">宜（用户提供）</div><div class="xs-shen">动工、满月、结婚等；用户未限定为仅修造。</div>'
    +'<div class="xs-note">说明：以上为用户提供的地方口诀与实践用法，<b>古籍宜忌原文尚待补、待纸本复核</b>；本栏不扩写为“百事大吉”，亦不添加用户未提供的禁忌。</div>'
    +'<div class="xs-h" style="margin-top:8px">出处</div><div class="xs-note">用户口述起例、口诀与实践宜忌；古籍出处待补。</div>';
  let xiuRows='';
  TB_XIUFANG.forEach(function(r){
    xiuRows+='<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+(r[2]?'<span class="tb-yi">'+r[2]+'</span>':'—')+'</td></tr>';
  });
  const xiuHtml=
    '<div class="xs-shen">偷修吉日（按六十甲子日，不按月轮）：<b>'+TB_XIUXIU_GZ.join('、')+'</b>。</div>'
    +'<div class="xs-h" style="margin-top:8px">吉式 / 宜</div><div class="xs-shen">古本称“凶神朝天，八方俱吉”；可并工修造、补旧换新，宜小可修整。口诀：“壬子癸丑共丙辰，丁巳戊午己未行，庚申辛酉八日内，诸位凶神去天庭。兴工连夜及修造，补旧换新吉可成。”</div>'
    +'<div class="xs-h" style="margin-top:8px">限制 / 忌（务必注意）</div><div class="xs-note" style="color:#a5321c">只宜<b>小可修整</b>；若年月家不利、动土，仍属凶；大煞、雷霆、白虎等古方仍忌。<b>不得视为百事大吉，亦不能替代正式起造、动土、安葬等择日。</b></div>'
    +'<div class="xs-h" style="margin-top:8px">附：《通书》修方总说·逐日宜修方位（甲子—癸巳，识典 OCR）</div>'
    +'<div class="tb-scroll"><table class="tb-table"><thead><tr><th>日干支</th><th>宜修方位（原文照录）</th><th>疑似讹字（待纸本复核，未擅改）</th></tr></thead><tbody>'+xiuRows+'</tbody></table></div>'
    +'<div class="xs-note">甲午—癸亥段未取得可核原文，暂标“待补”，不据他本拼合。修方方位为“修方总说”逐日所宜方向，与偷修八日“八方俱吉”的小可修整边界不同，使用时须分别看待。</div>'
    +'<div class="xs-h" style="margin-top:8px">原文 / 出处</div><div class="xs-note">《董公择日要览》“九天玄女劫寨三奇”（“天宝偷修乃轩辕黄帝亲授九天玄女……”）；《永宁通书》“大偷修”；识典古籍《通书》修方总说（mid-page/7524820772221681673）。“大偷修”与“小偷修”有别，小偷修仍须避当日忌方。</div>';
  document.getElementById('tbBody').innerHTML=
    sec('tb-month','一、月神天宝（普通吉神）',hitMonth,monthHtml)
    +sec('tb-bao','二、天保（吉日·独立吉神，非天宝异写）',hitBao,baoHtml)
    +sec('tb-xiu','三、天宝偷修（修方吉神）',hitXiu,xiuHtml);
  mask.classList.add('show');
  if(kind){
    const map={'天宝':'tb-month','天保':'tb-bao','天宝偷修':'tb-xiu'};
    const el=document.getElementById(map[kind]);
    if(el)setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'});},60);
  }
}
function buildTBBlock(gi){
  const lm=gi.lm, dzChar=ZHI[gi.dz]||'—';
  window.__TB_LM=lm; window.__TB_DZ=dzChar;
  const hitMonth=gi.goodAll.indexOf('天宝')>=0;
  const hitBao=gi.goodAll.indexOf('天保')>=0;
  const hitXiu=gi.goodAll.indexOf('天宝偷修')>=0;
  window.__TB_HIT={month:hitMonth,bao:hitBao,xiu:hitXiu};
  const row=(name,hit,extra,hitLabel)=>'<span class="tb-pill '+(hit?'hit':'')+'" data-tb="'+name+'" title="点击查看'+name+'起例、宜忌、原文与出处">'+name+(hit?(hitLabel||'·命中'):'')+'</span>'+(extra?'<span class="gd">'+extra+'</span>':'');
  const p=el('div','panel block');p.style.marginTop='10px';
  p.append(el('h3',null,'天宝 / 天保 / 天宝偷修（吉神）'));
  const w=el('div','tb-rows');
  w.innerHTML=
    row('天宝',hitMonth,'正月起辰顺行六阳辰；本月值支 '+(tbMonthBranch(lm)||'待核'))
    +row('天保',hitBao,'正七午·二八丑·三九巳·四十卯·五、十一月辰·六十二月寅；宜动工、满月、结婚等（用户实践口径）；本月值支 '+(tbBaoBranch(lm)||'待核'),'·吉')
    +row('天宝偷修',hitXiu,'八日：壬子癸丑丙辰丁巳戊午己未庚申辛酉；仅宜小可修整')
    +'<div class="gd" style="margin-top:6px"><span data-tb="天宝" style="cursor:pointer;color:#1f6b4f;text-decoration:underline;font-weight:700">查看三套吉神完整断语、起例、修方方位与出处</span></div>'
    +'<div class="gd tb-note">天保与月神天宝为两套独立神煞，名称不合并；偷修有“只宜小可修整、动土仍凶”等限制。</div>';
  p.append(w);
  return p;
}
document.addEventListener('click',function(e){
  const t=e.target.closest('[data-tb]');
  if(t)openTBModal(t.dataset.tb);
});

/* ===== 九曜 / 剑锋 / 天宝天保 通用样式（注入） ===== */
(function(){
 if(document.getElementById('jyJfCss'))return;
 var s=document.createElement('style');s.id='jyJfCss';
 s.textContent=[
 '.jy-sub{border:1px solid #e6d3a3;border-radius:10px;padding:10px;margin:10px 0;background:#fffdf6;}',
 '.jy-sub-h{font-weight:800;color:#7a4f10;margin-bottom:6px;font-size:15px;}',
 '.jy-big{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0;font-size:18px;font-weight:800;color:#5a3a08;}',
 '.jy-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid #d8c48a;border-radius:999px;padding:3px 10px;margin:3px;background:#fbf6e7;color:#5a3a08;font-size:13px;cursor:pointer;}',
 '.jy-chip .lv{font-style:normal;font-size:11px;padding:0 5px;border-radius:999px;}',
 '.jy-chip.g .lv{background:#e3f3e8;color:#1f6b4f;}',
 '.jy-chip.b .lv{background:#fbe3dc;color:#a5321c;}',
 '.jy-chip.m .lv{background:#f0e8d4;color:#8a6a2a;}',
 '.jy-chip.active{outline:2px solid #c9962f;background:#fff3d6;}',
 '.jy-grid{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0;}',
 '.jy-xn{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0;}',
 '.jy-xn select,.jy-xn input{padding:5px 8px;border:1px solid #d8c48a;border-radius:6px;font-size:14px;}',
 '.jy-xn button{padding:6px 14px;border:1px solid #c9962f;background:linear-gradient(#f3d98b,#e3bd5e);color:#5a3a08;border-radius:6px;font-weight:700;cursor:pointer;}',
 '.jy-rule{background:#faf3df;border-radius:8px;padding:6px 10px;margin-top:6px;}',
 '.jy-wait{color:#9a6a12;font-weight:700;}',
 '.jf-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0;}',
 '.jf-row select{padding:6px 10px;border:1px solid #d8c48a;border-radius:6px;font-size:15px;background:#fffdf6;}',
 '.jf-status{margin:8px 0;}',
 '.jf-line{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0;}',
 '.jf-pill{display:inline-block;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:700;cursor:pointer;border:1px solid;}',
 '.jf-hit{background:#fbe3dc;color:#a5321c;border-color:#e0a493;}',
 '.jf-no{background:#f4f1ea;color:#9a9078;border-color:#ddd5c2;}',
 '.jf-wait{background:#fdf3d8;color:#8a5a12;border-color:#e3c879;}',
 '.jf-actions{margin:8px 0;}',
 '.jf-link{color:#1f6b4f;text-decoration:underline;cursor:pointer;font-weight:700;}',
 '.jf-tbl{width:100%;border-collapse:collapse;margin:6px 0;font-size:12.5px;table-layout:fixed;word-break:break-word;}',
 '.jf-tbl td{border:1px solid #e0d2ac;padding:6px 8px;text-align:left;vertical-align:top;}',
 '.jf-tbl tr:first-child td{background:#f6ecd2;font-weight:700;}',
 '.tb-rows{display:flex;flex-direction:column;gap:6px;}',
 '.tb-pill{display:inline-block;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:700;cursor:pointer;border:1px solid #d8c48a;background:#fbf6e7;color:#5a3a08;}',
 '.tb-pill.hit{background:#e5f4e9;color:#1f6b4f;border-color:#8fc7a6;outline:2px solid #2e7d5b;}',
 '.tb-note{margin-top:6px;color:#7a6a4a;}',
 '@media(max-width:480px){.jf-tbl{font-size:11.5px;}.jy-big{font-size:16px;}}'
 ].join('\n');
 document.head.appendChild(s);
})();
/* ================= 九曜九星：七曜直日/年值 · 罗星值日/年值 · 行年九曜 =================
   口径：七曜与罗星为两套独立体系，年、日分别推算，互不替代；
   行年九曜按男女周岁另算，不是年值/日值。缺月朔、截法、排山局等锚点处标“待纸本复核”，不硬算。 */
const JY_QY=[
 {k:'太阳',alt:'日曜·太阳（日精）',lv:'吉',lvNote:'通行判为诸吉之首；然宿曜经同时列有忌事，属“宜忌并存”，非纯吉。',
  yi:['策命拜官、受职见大人','观兵习战、教旗斗战申威','持真言、行医药','放群牧、远行','造福设斋祈神、合药','内仓库、入学、论官'],
  ji:['诤竞、作誓、行奸（必败）','对阵不得先起'],
  raw:'日精日，太阳直日，宜策命拜官、观兵习战、持真言、行医药、放群牧、远行、造福设斋祈神、合药、内仓库、入学、论官并吉。不宜诤竞、作誓、行奸，对阵不得先起。若人此曜直日生者，法合足智策、端政美貌、孝顺短命。若五月五日得此曜者，则其岁万物丰熟；若有亏蚀地动者，则万物莫实，不千日为殃。',
  src:'《宿曜经》卷上《七曜直日品第四》（CBETA T1299）。卷二另有“造宅种树、捉获逃走、不宜买奴婢”等异文。'},
 {k:'太阴',alt:'月曜·太阴（月精）',lv:'吉',lvNote:'宜修造、买卖、安床等；忌婚嫁、入宅、远行、杀生，属宜忌并存。',
  yi:['造功德成就、作喜乐','教女人、裁衣服','造家具、安床','穿渠、修井灶','买卖财物、仓库内财','洗头割甲、著新衣'],
  ji:['婚嫁、入宅、结交、私行','出行（大凶）','杀生、入阵','奴婢逃走难捉、囚系者出迟'],
  raw:'月精日，大阴直日，宜造功德成就、作喜乐、僚教女人、裁衣服、造家具、安床、穿渠、修井灶、买卖财物、仓库内财、洗头割甲、著新衣并吉。不宜婚嫁、入宅、结交、私精出行大凶。奴婢逃走难捉得，囚系者出迟。不宜杀生及入阵并凶。此日生人合多智策美貌、乐福田好布施、孝顺。若五月五日得此曜者，岁多疾病、秋足霜冷；若有亏蚀地动者，则岁中饶疾死。',
  src:'《宿曜经》卷上《七曜直日品第四》（CBETA T1299）。'},
 {k:'荧惑',alt:'火曜·荧惑（火精）',lv:'凶',lvNote:'主争讼、兵革、灾伤；然经中亦列决罚、合药、种莳、结婚等宜事，属宜忌并存。',
  yi:['决罚罪人、取盗贼','作欺诳事、买金宝牛羊','动甲兵、修戎具教旗','克贼必胜、诉讼先起','合药、种莳、割甲、结婚'],
  ji:['出财征债（不得）','禁者难出、病者必死'],
  raw:'火精日，荧惑直日，宜决罚罪人、国取盗贼、作欺诳事、买金宝牛羊、动甲兵、修戎具教旗，克贼必胜、诉讼先起，合药、种莳、割甲、结婚。不得出财征债，禁者难出、病者必死。若此直日生人，法合丑陋恶性、妨亲害族、便弓马多嗔。若五月五日得此曜者，则岁中多诤竞；若亏蚀地动者，则岁中多有兵马损伤。',
  src:'《宿曜经》卷上《七曜直日品第四》（CBETA T1299）。'},
 {k:'辰星',alt:'水曜·辰星（水精）',lv:'中',lvNote:'宜入学、学艺、举债、出行；忌修造宅舍、斗敌、妄语，属宜忌并存。',
  yi:['入学事师长','学工巧伎能、攻城','举债、出行','怨敌伏仇、得财'],
  ji:['修造宅舍','对战斗敌','作贼妄语（并凶）','被囚者后有阴谋说动当时'],
  raw:'水精日，辰星直日，宜入学事师长、学工巧伎能、攻城，又宜举债出行、怨敌伏仇得财。唯不宜修造宅舍、对战斗敌、作贼妄语并凶。被囚者即后必有阴谋说动当时。若五月五日得此曜者，则岁中有水灾；亏蚀地动则百物不熟、人多瘴疠耳。',
  src:'《宿曜经》卷上《七曜直日品第四》（CBETA T1299）。'},
 {k:'岁星',alt:'木曜·岁星（木精）',lv:'吉',lvNote:'宜嫁娶、修福、结交、入宅等吉事；若为凶事则大凶。',
  yi:['策命使王、求善知识','学问、礼拜修福、布施','嫁娶、作诸吉事、请谒','结交、入宅、著新衣、沐发','种菜木、调伏象马、买奴婢'],
  ji:['若为凶事则大凶'],
  raw:'木精日，岁星直日，宜策命使王及求善知识，并学问、礼拜修福、布施、嫁娶，作诸吉事、请谒，及结交、入宅、著新衣、沐发、种菜木、调伏象马、买奴婢并吉。若为凶事则大凶。若人此日生者，法合贵重荣禄。若五月五日得此曜者，岁中丰熟；若有亏蚀地动，则公王必死。',
  src:'《宿曜经》卷上《七曜直日品第四》（CBETA T1299）。'},
 {k:'太白',alt:'金曜·太白（金精）',lv:'吉',lvNote:'宜见贵、婚娶、冠带；忌畋猎、战阵。罗星体系中金星亦列为吉。',
  yi:['见大人官长','沐浴冠带','求亲结婚','良友、入官（入宫）'],
  ji:['逃亡难得','畋猎、并战（不吉）'],
  raw:'金精日，太白直日，宜见大人官长、沐浴冠带、求亲结婚，良友罪馔宜入宫至并吉。逃亡难得、畋猎并战不吉。若人此直日生者，法合短命好善、人皆钦慕。若五月五日得此直日者，则下田不牧、岁中惊扰之事；若亏蚀地动者，则六畜多损伤耳。',
  src:'《宿曜经》卷上《七曜直日品第四》（CBETA T1299）。'},
 {k:'镇星',alt:'土曜·镇星（土精）',lv:'中',lvNote:'宜园圃、田宅、井灶、合药；忌结婚冠带、远行。',
  yi:['修园圃、买卖田地弓马','合药、伏怨','放火、立精舍、作井灶'],
  ji:['结婚、冠带','出行'],
  raw:'土精日，镇星直日，宜修园圃、买卖田地弓马、合药、伏怨、放火、立精舍、作井灶吉。唯不宜结婚冠带及出行。若人此日生者，法合少病、足声名、少孝顺、信朋友。若五月五日得此直者，则合岁中多土功；若亏蚀地动者，则国中人民不安泰。',
  src:'《宿曜经》卷上《七曜直日品第四》（CBETA T1299）。'}
];

/* 罗星九曜：吉凶据《类编历法通书大全》卷二十二可核文本；值日逐项宜忌与完整星序待纸本。 */
const JY_LX_ORDER=['太阳','太阴','木星','金星','水星','火星','土星','罗睺','计都'];
const JY_LX_LV={太阳:'吉',太阴:'吉',木星:'吉',金星:'吉',水星:'吉',火星:'凶',土星:'凶',罗睺:'凶',计都:'凶'};
const JY_LX_RULE={
  day:'罗星值日例：以月朔干支入“截法图”，再以当日干支加“排山局”，按日干阴阳顺逆数至本日，定值日星。可核排山局九宫位：一坎水星、二坤太阴、三震木星、四巽计都、五中土星、六乾·七兑金星、八艮太阳、九离火星。日干顺逆：甲、己、丁、壬、戊、癸为阳顺；乙、庚、辛、丙为阴逆。完整截法图、罗睺起首、星序与逐月例需纸本《类编历法通书大全》卷二十二复核。',
  year:'罗星年月例（年龙月兔）：年家以“年龙月兔”起例，甲、己、丁、壬、戊、癸阳顺，乙、庚、辛、丙阴逆；以辰（龙）、卯（兔）加壬子，顺逆数至太岁宫，自该宫起罗睺，再依序布九曜。年值的完整宫位、起首与异文需纸本复核。'
};

/* 行年九曜（按男女周岁，九年一周）。此为“行年”，非年值、非日值。 */
const JY_XN=[
 {k:'太阳',alias:'日宫太阳帝子星君',lv:'吉',poem:'行年值太阳，终岁得安康。男子重重喜，女人有灾殃。',
  desc:'名曰太阳星，光辉天下，无处不明朗。主远行有财，大人见喜，添人进口，万事和合；惟女子不喜此星，宜禳解方吉。',
  lower:'每月二十七日下界。黄纸牌位写“日宫太阳帝子星君”，灯十二盏，正西祭之。'},
 {k:'太阴',alias:'月宫太阴皇后星君',lv:'吉',poem:'行年值太阴，诸事遂其心。求名并求利，前程宜远行。',
  desc:'名曰注阳星。宜见官、有理，男子出入凡事遂心；女人有疾厄、产患之危。',
  lower:'每月二十六日下界。黄纸牌位写“月宫太阴皇后星君”，灯七盏，正西祭之。'},
 {k:'木星',alias:'东方甲乙木德星君',lv:'中',poem:'行年值木星，不利是阴人。虽见微小疾，未为岁月迍。',
  desc:'名曰朝元星。其年男子有眼目之疾，阴人有血光之灾；不妨婚姻和合、人口平安。',
  lower:'每月二十五日下界。青纸牌位写“东方甲乙木德星君”，灯二十盏，正西祭之。'},
 {k:'火星',alias:'南方丙丁火德星君',lv:'凶',poem:'行年值火星，守旧且潜身。女人多灾厄，男命不离刑。',
  desc:'名曰灾星。主疮疾，女人产难、血光；男从官灾不利，人口不安，六畜不旺，自宜谨慎。',
  lower:'每月二十九日下界。红纸牌位写“南方丙丁火德星君”，灯十五盏，正西祭之。'},
 {k:'土星',alias:'中央戊己土德星君',lv:'凶',poem:'行年值土星，官事来相侵。出入多不顺，提防小人惊。',
  desc:'名曰厄星。此年见灾不安，家宅啾唧，夜多怪梦，六畜不利，不宜远行，防小人暗害。',
  lower:'每月十九日下界。黄纸牌位写“中央戊己土德星君”，灯五盏，正西祭之。'},
 {k:'水星',alias:'北方壬癸水德星君',lv:'吉',poem:'行年值水星，财喜主重兴。男子福禄至，女子口舌侵。',
  desc:'名曰福禄星。大人见喜，远行有财，添人进口；女人不利，无灾难，不宜渡河。',
  lower:'每月二十一日下界。皂纸牌位写“北方壬癸水德星君”，灯七盏，正西祭之。'},
 {k:'金星',alias:'西方庚辛金德星君',lv:'中',poem:'行年值金星，凡事不遂心。男子忧还可，大忌是女人。',
  desc:'名曰朝阳星。贵人见喜，添人进口，婚姻娶嫁，总有肚腹之灾，出入提防小人不是。',
  lower:'每月十五下界。白纸牌位写“西方庚辛金德星君”，灯八盏，正西祭之。'},
 {k:'罗睺',alias:'天宫神首罗睺星君',lv:'凶',poem:'行年值罗睺，主人百事忧。男子官灾至，女人也闷愁。',
  desc:'名曰口舌星。主见官非、口舌、眼目之疾，女人见血光、产鬼之厄。',
  lower:'每月初八日下界。黄纸牌位写“天宫神首罗睺星君”，灯九盏，正北祭之。'},
 {k:'计都',alias:'天尾官分计都星君',lv:'凶',poem:'行年值计都，灾害不时无。阴人防口舌，犹可是丈夫。',
  desc:'名曰凶星。大人不喜，六畜不利，阴人主口舌是非；宜出人，远行有财，在家亦有暗昧不明之事。',
  lower:'每月十八日下界。黄纸牌位写“天尾官分计都星君”，灯二十盏，正西祭之。'}
];
/* 属命一览：自十一岁起，男、女各按九年循环（据《许真君增补玉匣记》通行本）。 */
const JY_XN_MALE=['土星','水星','金星','太阳','火星','计都','太阴','木星','罗睺'];
const JY_XN_FEMALE=['火星','木星','太阴','土星','罗睺','太阳','金星','水星','计都'];

function jyStemYang(stem){return ['甲','丙','戊','庚','壬'].indexOf(stem)>=0;}
function jyWeekKey(ds){
  const wd=new Date(ds+'T00:00:00').getDay(); /* 0日 1一 … 6六 */
  return ['太阳','太阴','荧惑','辰星','岁星','太白','镇星'][wd];
}
function jyXingnian(sex,age){
  if(!age||age<11)return {ok:false,msg:'属命一览自十一岁起；十岁以下行年待纸本复核。'};
  const base=sex==='f'?JY_XN_FEMALE:JY_XN_MALE;
  const k=base[(age-11)%9];
  return {ok:true,k:k};
}

function jyChip(kind,k,lv,active,title){
  const cls=lv==='吉'?'g':(lv==='凶'?'b':'m');
  return '<span class="jy-chip '+cls+(active?' active':'')+'" data-jy="'+kind+'" data-jyk="'+k+'" title="'+(title||'点击查看断语')+'">'+k+'<i class="lv">'+lv+'</i></span>';
}

function openJYModal(kind,key){
  let mask=document.getElementById('jyMask');
  if(!mask){
    mask=document.createElement('div');mask.id='jyMask';mask.className='xs-mask';
    mask.innerHTML='<div class="xs-box" role="dialog" aria-modal="true"><div class="xs-title">九曜九星</div><div id="jyBody"></div><button class="xs-close" type="button">关 闭</button></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click',function(e){if(e.target===mask||e.target.classList.contains('xs-close'))mask.classList.remove('show');});
  }
  const sec=(h,arr)=>{if(!arr||!arr.length)return '';return '<div class="xs-sec"><div class="xs-h">'+h+'</div><div class="xs-shen">'+arr.map(x=>'· '+x).join('<br>')+'</div></div>';};
  let html='';
  if(kind==='qy'){
    const o=JY_QY.find(x=>x.k===key);if(!o)return;
    html='<div class="xs-sec"><div class="xs-h">'+o.alt+'　<span class="jf-lv '+(o.lv==='吉'?'jf-g':'jf-b')+'">'+o.lv+'</span></div>'
      +'<div class="xs-note">'+o.lvNote+'</div></div>'
      +sec('吉式 / 宜',o.yi)
      +sec('凶文 / 忌',o.ji)
      +'<div class="xs-sec"><div class="xs-h">原文断语</div><div class="xs-verse jf-text">'+o.raw+'</div></div>'
      +'<div class="xs-sec"><div class="xs-h">起例口径 / 出处</div><div class="xs-note">七曜直日“一日一易、七日一周”。本栏按公历星期配曜（日=太阳、一=太阴、二=荧惑、三=辰星、四=岁星、五=太白、六=镇星），仅作通行参考；《宿曜经》原法以月朔及卷末历算推求，具体值日曜待历算/纸本复核。'+o.src+'</div></div>';
  }else if(kind==='lx'){
    const lv=JY_LX_LV[key]||'—';
    const xn=JY_XN.find(x=>x.k===key);
    html='<div class="xs-sec"><div class="xs-h">罗星九曜 · '+key+'　<span class="jf-lv '+(lv==='吉'?'jf-g':'jf-b')+'">'+lv+'</span></div>'
      +'<div class="xs-note">《类编历法通书大全》卷二十二可核文本：太阴、太阳、木、金、水五星为吉；火、土、罗睺、计都为凶。该卷可核残文仅载吉凶、排山局位与日干顺逆，未列逐星值日宜忌明细，值日宜忌待纸本补录，不据行年断语顶替。</div></div>'
      +'<div class="xs-sec"><div class="xs-h">吉式 / 宜（值日）</div><div class="xs-note">待纸本《类编历法通书大全》卷二十二补录。</div></div>'
      +'<div class="xs-sec"><div class="xs-h">凶文 / 忌（值日）</div><div class="xs-note">待纸本补录。</div></div>'
      +(xn?'<div class="xs-sec"><div class="xs-h">行年九曜参考（非值日，仅供民俗参考）</div><div class="xs-verse jf-text">'+xn.poem+'</div><div class="xs-note">'+xn.desc+'<br>'+xn.lower+'</div></div>':'')
      +'<div class="xs-sec"><div class="xs-h">起例口径 / 出处</div><div class="xs-note">'+JY_LX_RULE.day+'<br><br>'+JY_LX_RULE.year+'<br>出处：《类编历法通书大全》卷二十二“罗星值日例 / 罗星年月”（识典古籍 CADAL02094403）。罗睺、计都清代有互调异说，待纸本复核。</div></div>';
  }else{
    const o=JY_XN.find(x=>x.k===key);if(!o)return;
    html='<div class="xs-sec"><div class="xs-h">行年九曜 · '+o.k+'（'+o.alias+'）　<span class="jf-lv '+(o.lv==='吉'?'jf-g':'jf-b')+'">'+o.lv+'</span></div></div>'
      +'<div class="xs-sec"><div class="xs-h">行年歌诀</div><div class="xs-verse jf-text">'+o.poem+'</div></div>'
      +'<div class="xs-sec"><div class="xs-h">断语</div><div class="xs-note">'+o.desc+'</div></div>'
      +'<div class="xs-sec"><div class="xs-h">下界日 / 祭灯</div><div class="xs-note">'+o.lower+'</div></div>'
      +'<div class="xs-sec"><div class="xs-h">口径 / 出处</div><div class="xs-note">此为“行年九曜”，按男女周岁、九年循环，属人命行年祭禳之法，<b>不是年值星，也不是日值星</b>，不得与七曜直日、罗星值日混用。出处：《许真君增补玉匣记》“属命一览 / 九星运程”通行本；个别传抄条目（如六十二岁等）待纸本复核。</div></div>';
  }
  document.getElementById('jyBody').innerHTML=html;
  mask.classList.add('show');
}
document.addEventListener('click',function(e){
  const t=e.target.closest('[data-jy]');
  if(t)openJYModal(t.dataset.jy,t.dataset.jyk);
});

function buildJYPanel(ds,bazi,tg){
  const yearP=(bazi||'').split(' ')[0]||'';
  const dayP=(bazi||'').split(' ')[2]||'';
  const yearStem=yearP.charAt(0), dayStem=tg||dayP.charAt(0);
  const qyKey=jyWeekKey(ds);
  const qyLv=(JY_QY.find(x=>x.k===qyKey)||{}).lv||'中';
  const yearYang=jyStemYang(yearStem), dayYang=jyStemYang(dayStem);

  const qyGrid=JY_QY.map(o=>jyChip('qy',o.k,o.lv,o.k===qyKey,'点击查看'+o.k+'宜忌、原文与起例')).join('');
  const lxGrid=JY_LX_ORDER.map(k=>jyChip('lx',k,JY_LX_LV[k],false,'罗星值日/年值待校；点击查看吉凶、起例与行年参考')).join('');
  const xnGrid=JY_XN.map(o=>jyChip('xn',o.k,o.lv,false,'行年九曜；点击查看歌诀、断语与祭灯')).join('');

  const p=el('div','panel block');p.id='jyPanel';
  p.innerHTML=
    '<h3>九曜九星（七曜直日 · 罗星值日/年值 · 行年）</h3>'
    +'<div class="gd">七曜与罗星为两套独立体系，年、日分别推算，不互相替代；行年九曜按男女周岁另算，非年值/日值。缺月朔、截法、排山局等锚点处标“待纸本复核”，不硬算。</div>'

    +'<div class="jy-sub">'
    +'<div class="jy-sub-h">一、七曜直日（《宿曜经》）</div>'
    +'<div class="jy-big"><span data-jy="qy" data-jyk="'+qyKey+'" style="cursor:pointer;text-decoration:underline" title="点击查看'+qyKey+'宜忌原文">'+qyKey+'</span>'
    +'<span class="jy-chip '+(qyLv==='吉'?'g':(qyLv==='凶'?'b':'m'))+'" style="cursor:default"><i class="lv">'+qyLv+'</i></span>'
    +'<span class="gd">日值（星期配曜·参考，原法待历算复核）</span></div>'
    +'<div class="jy-grid">'+qyGrid+'</div>'
    +'<div class="gd">年七曜：<span class="jy-wait">年起例待纸本/历算复核，暂不推算本年值曜</span>；可点上方各星查看宜忌原文。</div>'
    +'</div>'

    +'<div class="jy-sub">'
    +'<div class="jy-sub-h">二、罗星九曜（《类编历法通书大全》）</div>'
    +'<div class="gd">日值：<span class="jy-wait">待校</span>（需月朔干支、截法图、排山局及罗睺起首，不硬算）。本日天干 <b>'+dayStem+'</b>（'+(dayYang?'阳':'阴')+'）→ 按例阳顺/阴逆（仅日干顺逆，非完整值日）。</div>'
    +'<div class="jy-grid">'+lxGrid+'</div>'
    +'<div class="gd">年值：本年 <b>'+yearP+'</b>，年干 <b>'+yearStem+'</b>（'+(yearYang?'阳':'阴')+'）；“年龙月兔”、太岁宫起罗睺等完整年例待纸本复核，暂不硬算。</div>'
    +'<details class="jy-rule" style="margin-top:6px"><summary style="cursor:pointer;color:#6b4a12;font-weight:700">罗星年/日起例原文与排山局九宫位（待校）</summary>'
    +'<div style="margin-top:6px">'+JY_LX_RULE.day+'<br><br>'+JY_LX_RULE.year+'</div></details>'
    +'</div>'

    +'<div class="jy-sub">'
    +'<div class="jy-sub-h">三、行年九曜（按男女周岁，独立查询）</div>'
    +'<div class="jy-xn">'
    +'<label>性别 <select id="jyXnSex"><option value="m">男</option><option value="f">女</option></select></label>'
    +'<label>周岁 <input id="jyXnAge" type="number" min="1" max="120" placeholder="如 30"></label>'
    +'<button id="jyXnGo" type="button">查行年</button>'
    +'<span id="jyXnOut" class="gd"></span></div>'
    +'<div class="jy-grid" id="jyXnGrid">'+xnGrid+'</div>'
    +'<div class="gd">行年自十一岁起、九年一周；罗睺、计都清代有互调异说。此为行年祭禳，不参与当日择日评级。</div>'
    +'</div>';

  const out=p.querySelector('#jyXnOut'), grid=p.querySelector('#jyXnGrid');
  function paint(active){
    grid.querySelectorAll('.jy-chip').forEach(c=>c.classList.toggle('active',c.dataset.jyk===active));
  }
  p.querySelector('#jyXnGo').addEventListener('click',function(){
    const sex=p.querySelector('#jyXnSex').value;
    const age=parseInt(p.querySelector('#jyXnAge').value,10);
    const r=jyXingnian(sex,age);
    if(!r.ok){out.innerHTML='<span class="jy-wait">'+r.msg+'</span>';paint(null);return;}
    const o=JY_XN.find(x=>x.k===r.k);
    out.innerHTML='<b>'+(sex==='f'?'女':'男')+'命 '+age+' 周岁 → 行年值 <span data-jy="xn" data-jyk="'+r.k+'" style="cursor:pointer;text-decoration:underline;color:#8a5a12">'+r.k+'</span>（'+o.lv+'）</b>';
    paint(r.k);
  });
  return p;
}
/* ================= 剑锋煞专项：月剑锋 / 日重丧 / 年月双全 =================
   独立模块，不改动金符九星、二十八宿、值神、五行、七曜/罗星、天宝/天保等。
   三套口径分开：月剑锋（月建）、日重丧（天干逐月）、年月双全（年支+月支同犯）。
   坤、巽年月双全及逐山断语缺可靠原文处，一律标“待纸本/原文复核”，不硬编。 */
const JF_LM=['正','二','三','四','五','六','七','八','九','十','十一','十二'];
const JF_SHAN24=['壬','子','癸','丑','艮','寅','甲','卯','乙','辰','巽','巳','丙','午','丁','未','坤','申','庚','酉','辛','戌','乾','亥'];
/* 天干八山：月剑锋月支（=月建）与年月双全的年支、月支。
   甲申寅、乙酉卯、丙亥巳、丁子午、庚寅申、辛卯酉、壬巳亥、癸午子。 */
const JF_TG={
 甲:{m:'寅',y:'申'},乙:{m:'卯',y:'酉'},丙:{m:'巳',y:'亥'},丁:{m:'午',y:'子'},
 庚:{m:'申',y:'寅'},辛:{m:'酉',y:'卯'},壬:{m:'亥',y:'巳'},癸:{m:'子',y:'午'}
};
/* 四维：月剑锋（月建）——巽三月辰、坤六月未、乾九月戌、艮十二月丑。
   年月冲（双全）已明确：乾辰年戌月、艮未年丑月；坤、巽年支待纸本。 */
const JF_SW={
 乾:{m:'戌',y:'辰',yNote:'辰年戌月（年月相冲）'},
 艮:{m:'丑',y:'未',yNote:'未年丑月（年月相冲）'},
 坤:{m:'未',y:null,yNote:'年月双全年支/月支待纸本复核；月剑锋为六月（未）'},
 巽:{m:'辰',y:null,yNote:'年月双全年支/月支待纸本复核；月剑锋为三月（辰）'}
};
/* 日重丧（天干逐月表，版本可能有差异，待纸本复核）：
   正月甲、二月乙、三月戊、四月丙、五月丁、六月己、七月庚、八月辛、九月戊、十月壬、十一月癸、十二月己。
   注意：此为“日犯重丧”的逐月天干表，不同于既有“每月辰日重丧/复日重丧”，不得合并。 */
const JF_CSB={1:'甲',2:'乙',3:'戊',4:'丙',5:'丁',6:'己',7:'庚',8:'辛',9:'戊',10:'壬',11:'癸',12:'己'};

function jfType(s){
  if(['甲','乙','丙','丁','庚','辛','壬','癸'].indexOf(s)>=0)return 'tg';
  if(['乾','艮','坤','巽'].indexOf(s)>=0)return 'sw';
  return 'dz';
}
function jfMonthBranch(lm){return ZHI[((Number(lm)||1)-1+2)%12];} /* 正月建寅 */
function jfEval(shan,lm,yb,ds){
  const mb=jfMonthBranch(lm);
  const r={shan:shan,lm:lm,mb:mb,yb:yb||'',ds:ds||'',type:jfType(shan),
    month:false,year:false,yearUnknown:false,cs:false,
    monthTxt:'',yearTxt:'',csTxt:''};
  if(r.type==='tg'){
    const o=JF_TG[shan];
    r.month=(mb===o.m);
    r.year=(yb===o.y&&mb===o.m);
    r.monthTxt=o.m+'月（'+JF_LM[(lm||1)-1]+'月）';
    r.yearTxt=o.y+'年'+o.m+'月（年支、月支同犯）';
  }else if(r.type==='sw'){
    const o=JF_SW[shan];
    r.month=(mb===o.m);
    r.monthTxt=o.m+'月（'+JF_LM[(lm||1)-1]+'月）';
    if(o.y){r.year=(yb===o.y&&mb===o.m);r.yearTxt=o.y+'年'+o.m+'月（年月相冲）';}
    else{r.yearUnknown=true;r.yearTxt=o.yNote;}
  }
  r.cs=(ds&&JF_CSB[lm]===ds);
  r.csTxt=JF_CSB[lm]+'日（'+JF_LM[(lm||1)-1]+'月）';
  return r;
}

function jfChip(label,state,dataShan,title){
  /* state: hit / no / wait */
  const cls=state==='hit'?'jf-hit':(state==='wait'?'jf-wait':'jf-no');
  return '<span class="jf-pill '+cls+'" data-jfshan="'+dataShan+'" title="'+(title||'点击查看剑锋煞起例、制化与流派说明')+'">'+label+'</span>';
}

function openJFModal(shan,ctx){
  let mask=document.getElementById('jfMask');
  if(!mask){
    mask=document.createElement('div');mask.id='jfMask';mask.className='xs-mask';
    mask.innerHTML='<div class="xs-box" role="dialog" aria-modal="true"><div class="xs-title">剑锋煞专项</div><div id="jfBody"></div><button class="xs-close" type="button">关 闭</button></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click',function(e){if(e.target===mask||e.target.classList.contains('xs-close'))mask.classList.remove('show');});
  }
  const sec=(h,inner)=>'<div class="xs-sec"><div class="xs-h">'+h+'</div><div class="xs-shen">'+inner+'</div></div>';
  const tbl=(rows)=>'<table class="jf-tbl"><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  let hitNow='';
  if(ctx){
    const lines=[];
    if(ctx.type==='tg'||ctx.type==='sw'){
      lines.push('月剑锋：'+(ctx.month?'<b style="color:#a5321c">命中</b>':'未犯')+'（'+ctx.monthTxt+'）');
      if(ctx.yearUnknown)lines.push('年月双全：<span style="color:#8a5a12">待纸本复核</span>（'+ctx.yearTxt+'）');
      else lines.push('年月双全：'+(ctx.year?'<b style="color:#a5321c">命中</b>':'未犯')+'（'+ctx.yearTxt+'）');
    }else{
      lines.push('地支山（子丑寅卯辰巳午未申酉戌亥）：本起例表未列月剑锋/年月双全，待补。');
    }
    lines.push('日重丧（天干逐月）：'+(ctx.cs?'<b style="color:#a5321c">命中</b>':'未犯')+'（'+ctx.csTxt+'）');
    hitNow=sec('当前判定（坐山 '+shan+'）',lines.join('<br>'));
  }
  const tgRows=[['坐山','月剑锋（月建）','年月双全（年支+月支）']]
    .concat(Object.keys(JF_TG).map(k=>[k+'山',JF_TG[k].m+'月（'+JF_LM[['甲','乙','丙','丁','庚','辛','壬','癸'].indexOf(k)]+'月）',JF_TG[k].y+'年'+JF_TG[k].m+'月']));
  const swRows=[['四维山','月剑锋（月建）','年月双全（年月冲）']]
    .concat(['乾','艮','坤','巽'].map(k=>[k+'山',JF_SW[k].m+'月（'+JF_LM[['乾','艮','坤','巽'].indexOf(k)]+'月）',JF_SW[k].y?(JF_SW[k].y+'年'+JF_SW[k].m+'月'):'待纸本复核']));
  const csRows=[['农历月','重丧日天干'], ...Object.keys(JF_CSB).map(m=>[JF_LM[m-1]+'月',JF_CSB[m]+'日'])];

  const html=
    '<div class="xs-sec"><div class="xs-h">坐山：'+shan+'　<span class="jf-lv jf-b">剑锋煞 / 重丧（民俗凶煞）</span></div>'
    +'<div class="xs-note">剑锋煞、日重丧等属传统择日民俗神煞，多主安葬、修坟等事；以下为用户提供的常见流派起例整理，逐山断语与坤、巽年月双全尚待纸本/原文补录，不臆造吉凶细节。</div></div>'
    +hitNow
    +sec('一、月剑锋（按坐山对应月份，月建）',tbl(tgRows)+'<br>'+tbl(swRows)+'<div class="xs-note">天干八山月剑锋：甲正月、乙二月、丙四月、丁五月、庚七月、辛八月、壬十月、癸十一月。四维：巽三月、坤六月、乾九月、艮十二月。此为“月犯剑锋”的月建口径。</div>')
    +sec('二、年月双全（天干山需年月同成；四维按对应年月）',tbl(tgRows.map(r=>[r[0],'—',r[2]]))+'<br>'+tbl(swRows.map(r=>[r[0],'—',r[2]]))
      +'<div class="xs-note">天干：甲申年寅月、乙酉年卯月、丙亥年巳月、丁子年午月、庚寅年申月、辛卯年酉月、壬巳年亥月、癸午年子月。四维已明确：乾忌辰年戌月、艮忌未年丑月；坤、巽的年支/月支组合资料有差异，<b>待纸本或用户纸本复核</b>，不与“月剑锋”混为同一表。</div>')
    +sec('三、日重丧（按农历月与日干，独立于坐山）',tbl(csRows)
      +'<div class="xs-note">正月甲、二月乙、三月戊、四月丙、五月丁、六月己、七月庚、八月辛、九月戊、十月壬、十一月癸、十二月己。不同版本可能有差异，待纸本复核。<b>此“天干逐月重丧”与既有“每月辰日重丧”“复日重丧”为不同起例，不合并。</b></div>')
    +sec('四、制化（民俗参考，非“一定可解”）',
      '太阳照临、天德、月德可化；天德合、月德合、禄马贵人为辅助压伏。<br><b>若属年月双全、重丧等重煞，仍优先避用；吉神只作民俗制化参考，不能写成“一定可解”。</b>')
    +sec('五、适用事项与流派差异',
      '传统多主安葬、修坟；部分流派认为竖造不忌。安葬/修坟与竖造须分别看待，是否取用依所从流派及用户纸本为准。')
    +sec('六、起例口径 / 出处 / 待复核',
      '起例据用户提供的常见流派口径整理（月剑锋、年月双全、日重丧三表分列）。具体古籍出处、坤/巽年月双全、逐山吉凶断语及制化原文，待《通书》类纸本或用户原文复核；在补齐前不硬编断语。');
  document.getElementById('jfBody').innerHTML=html;
  mask.classList.add('show');
}

function buildJFPanel(gi,bazi,tg){
  const lm=gi.lm;
  const yp=(bazi||'').split(' ')[0]||'';
  const yb=yp.charAt(1);
  const ds=tg||((bazi||'').split(' ')[2]||'').charAt(0);
  const p=el('div','panel block');p.id='jfPanel';
  p.innerHTML=
    '<h3>剑锋煞 · 月剑锋 / 日重丧 / 年月双全（专项）</h3>'
    +'<div class="gd">本栏为坐山剑锋煞与日重丧专项，与金符九星、值神、二十八宿、七曜/罗星、天宝/天保等模块相互独立。日重丧（天干逐月表）不同于既有“辰日重丧/复日重丧”。</div>'
    +'<div class="jf-row"><label>坐山 <select id="jfShan">'+JF_SHAN24.map(s=>'<option>'+s+'</option>').join('')+'</select></label>'
    +'<span class="gd">农历'+(lm||'?')+'月 · 月支'+jfMonthBranch(lm)+' · 年柱'+(yp||'—')+' · 日干'+(ds||'—')+'</span></div>'
    +'<div id="jfStatus" class="jf-status"></div>'
    +'<div class="jf-actions"><span class="jf-link" id="jfOpen">查看剑锋煞完整起例、制化、适用与流派说明</span></div>';
  const status=p.querySelector('#jfStatus');
  const sel=p.querySelector('#jfShan');
  function paint(){
    const shan=sel.value;
    const ctx=jfEval(shan,lm,yb,ds);
    let html='';
    if(ctx.type==='tg'||ctx.type==='sw'){
      html+='<div class="jf-line">月剑锋：'+jfChip(ctx.month?'hit':'no',shan,ctx.month?'本月犯月剑锋，点击查看':'本月未犯',ctx.monthTxt)+' <span class="gd">'+ctx.monthTxt+'</span></div>';
      if(ctx.yearUnknown){
        html+='<div class="jf-line">年月双全：'+jfChip('wait',shan,'坤/巽年月双全待纸本复核',ctx.yearTxt)+' <span class="gd">'+ctx.yearTxt+'</span></div>';
      }else{
        html+='<div class="jf-line">年月双全：'+jfChip(ctx.year?'hit':'no',shan,ctx.year?'年、月同犯，点击查看':'本年未同犯',ctx.yearTxt)+' <span class="gd">'+ctx.yearTxt+'</span></div>';
      }
    }else{
      html+='<div class="jf-line"><span class="gd">地支山（子丑寅卯辰巳午未申酉戌亥）：本起例表未列月剑锋/年月双全，可点下方查看说明。</span></div>';
    }
    html+='<div class="jf-line">日重丧（天干逐月，与坐山无关）：'+jfChip(ctx.cs?'hit':'no',shan,ctx.cs?'本日犯日重丧，点击查看':'本日未犯',ctx.csTxt)+' <span class="gd">'+ctx.csTxt+'</span></div>';
    status.innerHTML=html;
  }
  sel.addEventListener('change',paint);
  p.querySelector('#jfOpen').addEventListener('click',function(){
    openJFModal(sel.value,jfEval(sel.value,lm,yb,ds));
  });
  /* 面板内所有命中/待核标签点击：统一用当前选中坐山与当日上下文 */
  p.addEventListener('click',function(e){
    const t=e.target.closest('[data-jfshan]');
    if(t)openJFModal(sel.value,jfEval(sel.value,lm,yb,ds));
  });
  paint();
  return p;
}

/* ================= 凶煞制化统一专区：五黄·三煞·阴府·剑锋 =================
   仅做查询/弹窗与民俗制化参考，不改动金符、值神、二十八宿、七曜/罗星、
   天宝/天保/偷修、剑锋专项等既有计算。年/月/时五黄、斗首正傍活死阴府、
   月日三煞等缺可靠自动排盘处，一律标“待纸本/原文复核”，不硬编、不写绝对可解。 */
(function(){
  if(document.getElementById('xshaStyle'))return;
  const s=document.createElement('style');s.id='xshaStyle';
  s.textContent=`
  .xsha-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px;}
  .xsha-tab{padding:7px 14px;border-radius:20px;border:1px solid #c9a227;background:#fdf6e3;color:#7a4a08;font-weight:700;font-size:14px;cursor:pointer;}
  .xsha-tab.on{background:linear-gradient(180deg,#e8c873,#d3a94e);color:#4a2405;border-color:#a87c1e;box-shadow:0 2px 8px rgba(120,80,10,.25);}
  .xsha-row{display:flex;align-items:center;gap:10px;padding:11px 12px;margin:8px 0;border:1px solid #e3d2a4;border-radius:10px;background:#fffdf6;cursor:pointer;}
  .xsha-row:active{background:#f7eecf;}
  .xsha-name{font-weight:800;color:#5e1616;font-size:15px;min-width:64px;}
  .xsha-st{flex:1;font-size:13px;color:#6b5a35;line-height:1.5;}
  .xsha-go{color:#9a6b12;font-weight:700;font-size:13px;white-space:nowrap;}
  .xsha-sec{border-top:1px dashed #e0cf9f;padding:10px 2px;}
  .xsha-sec:first-child{border-top:0;}
  .xsha-h{font-weight:800;color:#7a2a12;font-size:14px;margin-bottom:5px;}
  .xsha-shen{font-size:13.5px;line-height:1.75;color:#3d3320;}
  .xsha-note{margin-top:8px;padding:8px 10px;border-left:3px solid #c9a227;background:#fbf3da;border-radius:0 8px 8px 0;font-size:12.5px;color:#7a5a1e;line-height:1.7;}
  .xsha-warn{margin-top:8px;padding:8px 10px;border-left:3px solid #b03a2e;background:#fbeae6;border-radius:0 8px 8px 0;font-size:12.5px;color:#8a2a1c;line-height:1.7;}
  .xsha-table{width:100%;border-collapse:collapse;margin:6px 0;font-size:12.5px;}
  .xsha-table th,.xsha-table td{border:1px solid #e0cf9f;padding:6px 8px;text-align:center;}
  .xsha-table th{background:#f3e6c2;color:#5e3a08;}
  .xsha-table tr.cur td{background:#fdf0c8;font-weight:700;}
  .xsha-pill{display:inline-block;padding:2px 10px;border-radius:12px;font-size:12.5px;font-weight:700;margin:2px 4px 2px 0;}
  .xsha-pill.hit{background:#fbeae6;color:#a5321c;border:1px solid #d98a78;}
  .xsha-pill.no{background:#eef4ec;color:#3f7a52;border:1px solid #b9d6c1;}
  .xsha-pill.wait{background:#f4f0e4;color:#8a7a4e;border:1px solid #d6c99a;}
  .xsha-sel{padding:6px 10px;border:1px solid #c9a227;border-radius:8px;background:#fffdf6;font-size:14px;}
  .xsha-link{display:inline-block;margin-top:8px;color:#1f6b4f;font-weight:700;text-decoration:underline;cursor:pointer;}
  #xshaBody{max-height:62vh;overflow-y:auto;padding-right:4px;}
  @media(max-width:480px){.xsha-name{min-width:54px;font-size:14px;}.xsha-st{font-size:12.5px;}.xsha-table{font-size:11.5px;}#xshaBody{max-height:58vh;}}
  `;
  document.head.appendChild(s);
})();

const XSHA_SS=[
  {tri:'申子辰',jie:'巳',zai:'午',sui:'未',dir:'南方 · 巳午未'},
  {tri:'寅午戌',jie:'亥',zai:'子',sui:'丑',dir:'北方 · 亥子丑'},
  {tri:'巳酉丑',jie:'寅',zai:'卯',sui:'辰',dir:'东方 · 寅卯辰'},
  {tri:'亥卯未',jie:'申',zai:'酉',sui:'戌',dir:'西方 · 申酉戌'}
];
let XS={tab:'wuhuang',shan:'甲'};

function xshaSec(h,inner){return '<div class="xsha-sec"><div class="xsha-h">'+h+'</div><div class="xsha-shen">'+inner+'</div></div>';}
function xshaPill(state,txt){const cls=state==='hit'?'hit':(state==='wait'?'wait':'no');return '<span class="xsha-pill '+cls+'">'+txt+'</span>';}

function xsWuhuang(){
  const ctx=window.__XS||{};const d=ctx.d||[];
  const wu=d[13],wdir=d[10];
  let h='';
  h+=xshaSec('当前日五黄（本页数据）',
    '日五黄：'+(wu?'<b style="color:#a5321c">是（五黄入中）</b>':'否')
    +'　五黄方位：<b>'+(wdir||'—')+'</b>。<br>'
    +'说明：本页 DATA 仅提供日紫白五黄及方位；<b>年五黄、月五黄、时五黄及到山/到向/到方的完整飞星盘尚未自动排算</b>，需按年、月、日、时紫白飞星另排，待纸本/古籍复核。');
  h+=xshaSec('起例 / 查法',
    '五黄为紫白九星中的廉贞大煞。年五黄以年星入中顺飞，月、日、时各依其法；到山、到向、到方须看飞星落宫与坐向、修方的关系。具体年/月/时起例、节气换月与飞布口诀，待《协纪辨方书》《御定星历考原》等纸本复核。');
  h+=xshaSec('命中类型与严重程度',
    '区分：年/月/日/时五黄；到山、到向、到方；单犯与叠犯（如年月日时同到、二五交加等）。一般而言叠犯、到山到向且动土修造者更重。');
  h+=xshaSec('传统宜忌',
    '传统多主“五黄宜静不宜动”，动土、修造、安葬、竖造等大事遇五黄到方/到山常主忌。现有通书古籍检索原文：新屋座山犯五黄等不宜入宅、动土；五黄关煞方不动则祸不见，遇克则稍轻、助生则更重，叠凶更大（原文照录，可在“古籍检索”按“五黄”复核）。');
  h+=xshaSec('可制化说法（民俗参考）',
    '民俗有太阳照临、天德、月德等吉神，以及五行克泄、纳音等制化说法。<b>但五黄为大煞，“可化”不可绝对</b>；叠犯、到山到向且兴工动土者，仍优先避用，不能因有吉神即断可解。具体制化力度与方法待纸本复核。');
  h+='<div class="xsha-warn">边界：吉神制化仅为民俗参考，不替代正式择日；五黄叠犯或与三煞、阴府、重丧等并见时，优先避用并请专业复核。</div>';
  h+='<div class="xsha-note">出处/待核：本页日五黄取自现有 DATA；年/月/时五黄、到山到向与制化原文待纸本《协纪辨方书》等复核。</div>';
  return h;
}

function xsSansha(){
  const ctx=window.__XS||{};const d=ctx.d||[];const san=d[11]||'';
  const bazi=(ctx.bazi||'');const yp=bazi.split(' ')[0]||'';const yb=yp.charAt(1);
  const hitY=/犯年|年三煞|年煞/.test(san),hitM=/犯月|月三煞|月煞/.test(san),hitD=/犯日|日三煞|日煞/.test(san);
  let h='';
  h+=xshaSec('当前三煞（本页数据）',
    '年/月/日标记：'
    +xshaPill(hitY?'hit':'no',hitY?'年犯':'年未明确')
    +xshaPill(hitM?'hit':'no',hitM?'月犯':'月未明确')
    +xshaPill(hitD?'hit':'no',hitD?'日犯':'日未明确')
    +'<br>原始字段：<span style="word-break:break-all">'+(san||'—')+'</span><br>'
    +'说明：若字段未出现“犯年/犯月/犯日”字样，以原始文本为准，不擅自推断。');
  h+=xshaSec('起例 / 查法（通行三合局）',
    '三煞通常指劫煞、灾煞、岁煞，按年（月/日）支三合局查：申子辰劫巳、灾午、岁未；寅午戌劫亥、灾子、岁丑；巳酉丑劫寅、灾卯、岁辰；亥卯未劫申、灾酉、岁戌。'
    +'下表按年支'+(yb?('（'+yb+'）'):'（未取到）')+'高亮：');
  h+='<table class="xsha-table"><tr><th>三合局</th><th>劫煞</th><th>灾煞</th><th>岁煞</th><th>三煞方</th></tr>';
  XSHA_SS.forEach(g=>{
    const cur=yb&&g.tri.indexOf(yb)>=0;
    h+='<tr'+(cur?' class="cur"':'')+'><td>'+g.tri+'</td><td>'+g.jie+'</td><td>'+g.zai+'</td><td>'+g.sui+'</td><td>'+g.dir+'</td></tr>';
  });
  h+='</table>';
  h+=xshaSec('到山 / 到向 / 到方',
    '到山：坐山支落入三煞方；到向：向首落入；到方：修造、动土、安葬所取方位落入。三煞在方、在向、在山的处理不同：到方多为兴工方位之忌；到向、到山部分流派认为可借制化斟酌，但更重、更需谨慎。');
  h+=xshaSec('传统宜忌',
    '三煞方传统忌动土、修造、安葬、竖造等；年、月、日三煞叠犯，或到山到向者尤忌。');
  h+=xshaSec('可制化说法（分流派）',
    '①三合制：以三合局合制、牵制三煞（各流派用法不一）；②纳音制：取纳音生克；③吉神压伏：天德、月德、天德合、月德合、禄马贵人等作辅助。<b>在方、在向、在山不可一概而论</b>：部分流派认为到方尚可借合制/吉神斟酌，到向、到山则“可制但不易制”；叠犯或与岁破、五黄、阴府等并见时仍宜避用。');
  h+='<div class="xsha-warn">边界：吉神压伏、三合/纳音制化均非“必解”；三煞到山到向且叠犯时优先避用。月三煞、日三煞的具体起例与各流派差异待纸本复核。</div>';
  h+='<div class="xsha-note">出处/待核：三合劫灾岁为通行口径；月/日三煞起例、制化口诀与“在山/向/方”轻重，待《协纪辨方书》《造命千金歌》等纸本复核。</div>';
  return h;
}

function xsYinfu(){
  const ctx=window.__XS||{};const bazi=ctx.bazi||'';
  const yp=bazi.split(' ')[0]||'';const yg=yp.charAt(0),yb=yp.charAt(1);
  const shan=XS.shan;
  const yf=yg?YINFU[yg]:'';
  const isTg=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'].indexOf(shan)>=0;
  const hit=isTg&&yf&&shan===yf;
  let h='';
  h+=xshaSec('选坐山（年干对应口径）',
    '<label>坐山 <select id="xsShan" class="xsha-sel">'+JF_SHAN24.map(s=>'<option'+(s===shan?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'
    +'　年柱：<b>'+(yp||'—')+'</b>（年干'+(yg||'—')+'、年支'+(yb||'—')+'）。');
  h+=xshaSec('现有年阴府判定（年干→天干山）',
    '本页现有多流派模块以“年干对应阴府干”判年阴府：'+(yg?('年干'+yg+' 对应阴府干 <b>'+yf+'</b>'):'未取到年干')+'。'
    +'当前选山 <b>'+shan+'</b>：'
    +(isTg?(hit?xshaPill('hit','命中年阴府（现有口径）'):xshaPill('no','未命中（仅年干→天干山）'))
      :xshaPill('wait','地支/四维山：此表为天干对应，需另按斗首论'))
    +'<br><span class="gd">注意：此为现有“年阴府”简化口径，不等于完整的正/傍、活/死阴府排盘。</span>');
  h+=xshaSec('起例 / 查法（正·傍·活·死）',
    '阴府分正阴府、傍阴府（又有活阴府、死阴府之别）。传统以坐山斗首五行（元辰）与四柱天干化气论：正阴府多为天干化气克斗首元辰（或克山），傍阴府为旁干、合化等情形；并分单干、双干及合化条件。<b>月、日、时阴府及斗首元辰、合化条件，本页尚未形成完整自动排盘，待纸本/古籍原文复核。</b>');
  h+=xshaSec('命中类型与严重程度',
    '区分正/傍、活/死、单干/双干、年/月/日/时。现有古籍检索简易计算器按所录原文区分“双干全忌”与“单干（亦忌/权用）”；双干、正阴府、死阴府一般更重。');
  h+=xshaSec('可制化说法（分流派）',
    '斗首五行制化（生扶元辰、制化克我之干）与天德、月德等吉神仅作辅助。<b>有吉神不等于阴府可解</b>：正阴府到山、双干全犯、死阴府等情形，部分流派认为不可轻制，应优先避用或请专业复核。');
  h+='<div class="xsha-warn">边界：不可因出现天德、月德等吉神即断阴府可解；正阴府、双干、死阴府等重情形优先避用。可在“古籍检索·简易校验计算器”按坐山与四柱查阴府双干/单干原文。</div>';
  h+='<div class="xsha-note">出处/待核：年干对应表为现有模块数据；斗首元辰、正傍活死、月日时阴府、合化与制化原文待《协纪辨方书》《通书》及用户提供纸本复核。</div>';
  return h;
}

function xsJianfeng(){
  const ctx=window.__XS||{};const gi=ctx.gi||{};const bazi=ctx.bazi||'';const tg=ctx.tg;
  const yp=bazi.split(' ')[0]||'';const yb=yp.charAt(1);
  const ds=tg||((bazi.split(' ')[2]||'').charAt(0));
  const shan=XS.shan;
  const r=jfEval(shan,gi.lm,yb,ds);
  let h='';
  h+=xshaSec('选坐山（与剑锋专项同一套起例）',
    '<label>坐山 <select id="xsShan" class="xsha-sel">'+JF_SHAN24.map(s=>'<option'+(s===shan?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'
    +'　农历'+(gi.lm||'?')+'月 · 月支'+jfMonthBranch(gi.lm)+' · 年支'+(yb||'—')+' · 日干'+(ds||'—')+'。');
  h+=xshaSec('命中类型',
    (r.type==='tg'||r.type==='sw')
      ? ('月剑锋：'+xshaPill(r.month?'hit':'no',r.month?'本月犯':'未犯')+' <span class="gd">'+r.monthTxt+'</span><br>'
        +'年月双全：'+(r.yearUnknown?xshaPill('wait','待纸本复核'):xshaPill(r.year?'hit':'no',r.year?'年、月同犯':'本年未同犯'))
        +' <span class="gd">'+r.yearTxt+'</span>')
      : '<span class="gd">地支山（子丑寅卯辰巳午未申酉戌亥）：本起例表未列月剑锋/年月双全。</span>'
    +'<br>日重丧（天干逐月，与坐山无关）：'+xshaPill(r.cs?'hit':'no',r.cs?'本日犯日重丧':'未犯')+' <span class="gd">'+r.csTxt+'</span>');
  h+=xshaSec('制化与适用边界',
    '太阳照临、天德、月德可作传统制化；天德合、月德合、禄马贵人作辅助压伏。<b>若属年月双全、日重丧等重煞，仍优先避用，吉神只作民俗参考，不能写成“一定可解”。</b>'
    +'适用范围：传统多主安葬、修坟；部分流派认为竖造不忌，须按流派区分。');
  h+='<span class="xsha-link" id="xsJfFull">打开剑锋煞完整专项弹窗（含逐月表、流派与待核说明）</span>';
  h+='<div class="xsha-note">出处/待核：天干月剑锋、年月双全、日重丧逐月表与四维坤/巽组合，均按已核实口径录入；版本差异与坤、巽年支待纸本复核。</div>';
  return h;
}

function xshaBody(){
  if(XS.tab==='wuhuang')return xsWuhuang();
  if(XS.tab==='sansha')return xsSansha();
  if(XS.tab==='yinfu')return xsYinfu();
  return xsJianfeng();
}

function openXShaModal(tab){
  XS.tab=tab||'wuhuang';
  let mask=document.getElementById('xshaMask');
  if(!mask){
    mask=document.createElement('div');mask.id='xshaMask';mask.className='xs-mask';
    mask.innerHTML='<div class="xs-box" role="dialog" aria-modal="true"><div class="xs-title">凶煞制化专区</div>'
      +'<div class="xsha-tabs" id="xshaTabs">'
      +'<span class="xsha-tab" data-xstab="wuhuang">五黄</span>'
      +'<span class="xsha-tab" data-xstab="sansha">三煞</span>'
      +'<span class="xsha-tab" data-xstab="yinfu">阴府</span>'
      +'<span class="xsha-tab" data-xstab="jianfeng">剑锋</span></div>'
      +'<div id="xshaBody"></div>'
      +'<button class="xs-close" type="button">关 闭</button></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click',function(e){if(e.target===mask)mask.style.display='none';});
    mask.querySelector('.xs-close').addEventListener('click',function(){mask.style.display='none';});
    mask.querySelector('#xshaTabs').addEventListener('click',function(e){
      const t=e.target.closest('[data-xstab]');if(!t)return;
      XS.tab=t.dataset.xstab;xshaRender();
    });
  }
  mask.style.display='flex';
  xshaRender();
}
function xshaRender(){
  const mask=document.getElementById('xshaMask');if(!mask)return;
  mask.querySelectorAll('.xsha-tab').forEach(t=>t.classList.toggle('on',t.dataset.xstab===XS.tab));
  const body=mask.querySelector('#xshaBody');body.innerHTML=xshaBody();
  const sel=body.querySelector('#xsShan');
  if(sel)sel.addEventListener('change',function(){XS.shan=sel.value;xshaRender();});
  const jf=body.querySelector('#xsJfFull');
  if(jf)jf.addEventListener('click',function(){
    const ctx=window.__XS||{};const gi=ctx.gi||{};const bazi=ctx.bazi||'';const tg=ctx.tg;
    const yp=bazi.split(' ')[0]||'';const yb=yp.charAt(1);
    const ds=tg||((bazi.split(' ')[2]||'').charAt(0));
    openJFModal(XS.shan,jfEval(XS.shan,gi.lm,yb,ds));
  });
}

function buildXShaPanel(gi,bazi,tg,d){
  window.__XS={gi:gi,bazi:bazi,tg:tg,d:d};
  const wdir=d[10],san=d[11],wu=d[13];
  const p=el('div','panel block');p.id='xshaPanel';
  const ssShort=(san||'').replace(/\s+/g,' ').slice(0,46);
  p.innerHTML=
    '<h3>凶煞制化专区（五黄 · 三煞 · 阴府 · 剑锋）</h3>'
    +'<div class="gd">统一查询与制化参考。点条目查看起例、命中类型、宜忌、分流派制化与待核说明。制化仅为民俗参考：年月双全、日重丧、双干阴府、五黄/三煞叠犯等重煞仍优先避用，不写“一定可解”。</div>'
    +'<div class="xsha-row" data-xsha="wuhuang"><span class="xsha-name">五黄</span><span class="xsha-st">'+(wu?('日五黄命中，方位：'+(wdir||'—')):'本日未标日五黄；年/月/时与到山到向待排')+'</span><span class="xsha-go">查看 ›</span></div>'
    +'<div class="xsha-row" data-xsha="sansha"><span class="xsha-name">三煞</span><span class="xsha-st">'+(ssShort||'年/月/日三煞见原始字段')+'</span><span class="xsha-go">查看 ›</span></div>'
    +'<div class="xsha-row" data-xsha="yinfu"><span class="xsha-name">阴府</span><span class="xsha-st">选坐山查年阴府（正/傍/活/死、月日时待补）</span><span class="xsha-go">查看 ›</span></div>'
    +'<div class="xsha-row" data-xsha="jianfeng"><span class="xsha-name">剑锋</span><span class="xsha-st">月剑锋 / 日重丧 / 年月双全（与专项同一口径）</span><span class="xsha-go">查看 ›</span></div>';
  return p;
}
document.addEventListener('click',function(e){
  const t=e.target.closest('[data-xsha]');
  if(t){openXShaModal(t.dataset.xsha);}
});

/* ===== 普通吉神/凶神通用详情弹窗：起例/断语/出处；无可靠原文一律标待核，不编造 ===== */
const GOD_QILI={
 '五离':'五离日（HJ_WULI）：甲申、乙酉、丙申、丁酉、戊申、己酉、壬申、癸酉。',
 '复日':'复日按逐月天干判定（正甲、二乙、三戊、四丙、五丁、六己、七庚、八辛、九戊、十壬、十一癸、十二己），日干同该干即犯；原文待纸本复核。',
 '重日':'重日按逐月日干（正庚、二辛、三己、四壬、五戊、六癸、七甲、八乙、九己、十壬、十一癸、十二己）；版本差异待纸本复核。',
 '河魁':'河魁按日支逐月（正亥、二午、三丑、四申、五卯、六戌、七巳、八子、九未、十寅、十一酉、十二辰）。',
 '天德':'天德按农历月支取（正月丁、二月申、三月壬、四月辛、五月亥、六月甲、七月癸、八月寅、九月丙、十月乙、十一月巳、十二月庚）；白话起例待纸本复核。',
 '月德':'月德按三合局取（申子辰月壬、巳酉丑月庚、寅午戌月丙、亥卯未月甲）；逐月：正丙、二丁、三庚、四己、五戊、六辛、七壬、八癸、九庚、十甲、十一乙、十二辛。',
 '天德合':'天德合为天德位之五合干/六合支，按天德合化；计算已接入，白话原文待补。',
 '月德合':'月德合为月德干之五合（甲己、乙庚、丙辛、丁壬、戊癸）；计算已接入，白话原文待补。',
 '天财':'天财按日支逐月（正辰、二午、三申、四戌、五子、六寅、七辰、八午、九申、十戌、十一子、十二寅）。',
 '地财':'地财按日支逐月（正巳、二未、三酉、四亥、五丑、六卯、七巳、八未、九酉、十亥、十一丑、十二卯）；白话起例原文待纸本复核。',
 '四绝':'四绝日：立春、立夏、立秋、立冬前一日（次日为四立节气）；本程序按次日节气判定，原文出处待纸本/古籍复核。',
 '岁破':'岁破：日支冲太岁（日冲太岁），即太岁所冲之辰；本程序按日冲太岁判定，原文出处待纸本/古籍复核。'
};
const GOD_DUAN={
 '河魁':'河魁主刑狱、盗贼、病讼；忌破面尖射。（十二将星义，出处待核）',
 '重日':'重日：红喜事吉，凶事、葬事凶；巳亥日古歌亦列为忌。（版本待纸本复核）',
 '复日':'复日多主重复、重丧之事，葬事尤忌；具体断语以原书为准。',
 '四绝':'日值四绝，宜事不取。',
 '岁破':'日值岁破，大事不宜。'
};
function godQili(name){
  if(typeof HJ_FANG!=='undefined'&&HJ_FANG&&HJ_FANG[name])return HJ_FANG[name];
  if(GOD_QILI[name])return GOD_QILI[name];
  return '起例原文待补/待纸本或古籍复核（本程序已按现有通书数据计算命中）。';
}
function openGodModal(name,isGood){
  let mask=document.getElementById('godMask');
  if(!mask){
    mask=document.createElement('div');mask.id='godMask';
    mask.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(40,28,10,.55);display:none;align-items:center;justify-content:center;padding:18px;';
    mask.innerHTML='<div style="max-width:560px;width:100%;max-height:82vh;overflow:auto;background:#fffdf6;border:1px solid #d8c389;border-radius:14px;padding:20px 22px;box-shadow:0 12px 40px rgba(0,0,0,.3);"><div id="godBody"></div><button type="button" id="godClose" style="margin-top:14px;padding:7px 18px;border:1px solid #b8860b;background:#f6e7bd;border-radius:8px;cursor:pointer;">关 闭</button></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click',function(e){if(e.target===mask||e.target.id==='godClose')mask.style.display='none';});
  }
  const lv=isGood?'吉':'凶',color=isGood?'#1f6b4f':'#a5321c';
  document.getElementById('godBody').innerHTML=
    '<h3 style="margin:0 0 10px;color:'+color+';font-size:19px;">'+name+'　<span style="font-size:13px;border:1px solid currentColor;border-radius:10px;padding:1px 10px;">'+lv+'</span></h3>'
    +'<div style="border-top:1px dashed #e0cf9f;padding:10px 0;"><div style="font-weight:800;color:#7a2a12;margin-bottom:4px;">起例 / 查法</div><div style="font-size:13.5px;line-height:1.75;color:#3d3320;">'+godQili(name)+'</div></div>'
    +'<div style="border-top:1px dashed #e0cf9f;padding:10px 0;"><div style="font-weight:800;color:#7a2a12;margin-bottom:4px;">断语 / 宜忌</div><div style="font-size:13.5px;line-height:1.75;color:#3d3320;">'+(GOD_DUAN[name]||'断语原文待补/待纸本复核，暂不扩写。')+'</div></div>'
    +'<div style="border-top:1px dashed #e0cf9f;padding:10px 0;"><div style="font-weight:800;color:#7a2a12;margin-bottom:4px;">出处</div><div style="font-size:12.5px;line-height:1.7;color:#8a6a2a;">待纸本/古籍原文复核；本栏据现有通书数据整理，仅作民俗参考。</div></div>';
  mask.style.display='flex';
}
/* 日历浮层神煞 chip：金符九星/天宝/偷修/三煞五黄走专项弹窗，其余走通用弹窗 */
function hlGodChip(v,good){
  const JF=['妖星','惑星','禾刀','煞贡','直星','卜木','角己','人专','立早'];
  let attr='',title='点击查看';
  if(JF.indexOf(v)>=0){attr='data-jf="1"';title='点击查看金符九星完整断语';}
  else if(v==='天宝'||v==='天保'||v==='天宝偷修'){attr='data-tb="'+v+'"';title='点击查看'+v+'起例、宜忌、原文与出处';}
  else if(v==='三煞'){attr='data-xsha="sansha"';title='点击查看三煞起例、制化与边界';}
  else if(v==='五黄'){attr='data-xsha="wuhuang"';title='点击查看五黄起例、宜忌与制化边界';}
  else {attr='data-god="'+v+'" data-god-good="'+(good?1:0)+'"';title='点击查看'+v+'起例、断语与出处';}
  const bg=good?'#e5f4e9':'#fbeae6',col=good?'#1f6b4f':'#a5321c';
  return '<span class="chip" '+attr+' style="background:'+bg+';color:'+col+';cursor:pointer;title="'+title+'">'+(v==='天保'?'天保·吉':v)+'</span>';
}
document.addEventListener('click',function(e){
  const g=e.target.closest('[data-god]');
  if(g){openGodModal(g.dataset.god,g.dataset.godGood==='1');}
});

function godInfo(d){
  const [date,yn,sx,lun,jq,jc,zs,hd,su,nine,wdir,san,suipo,wu,bazi,rz,yi,ji,chong,dz,tg,sj,sxBad]=d;
  const mbz=ZHI.indexOf(bazi.split(' ')[1][1]);
  const gz=bazi.split(' ')[2];
  const season=mbz>=2&&mbz<=4?0:(mbz>=5&&mbz<=7?1:(mbz>=8&&mbz<=10?2:3));
  const good=(sj||'').split('、').filter(Boolean);
  const bad=(sxBad||'').split('、').filter(Boolean);
  const lm=evLunarMonth(lun);
  const jf=jfHit(lm,gz);
  if(lm&&typeof hjBjjCheck==='function'&&hjBjjCheck(lm,gz))good.push('不将');
  if(jf.good['煞贡'])good.push('煞贡');
  if(jf.good['直星'])good.push('直星');
  if(jf.good['人专'])good.push('人专');
  if(jf.badStar)bad.push(jf.badStar);
  if(typeof HJ_WULI!=='undefined'&&HJ_WULI.includes(gz))bad.push('五离');
  if(lm&&typeof FU_GAN!=='undefined'&&FU_GAN[lm]===GAN[tg])bad.push('复日');
  if(typeof HJ_YINCHA!=='undefined'&&HJ_YINCHA.includes(gz))bad.push('阴阳差错');
  if(typeof SHI_E!=='undefined'&&SHI_E.includes(gz))bad.push('十恶大败');
  if(d[26]==='赤口')bad.push('赤口');
  // 天赦
  if(['戊寅','甲午','戊申','甲子'].includes(gz)) good.push('天赦');
  // 月神天宝：正月起辰，顺行六阳辰（辰午申戌子寅），按农历月+日支
  if(lm&&lm>=1&&lm<=12){
    if(ZHI[dz]===TB_MONTH_ZHI[(lm-1)%6]) good.push('天宝');
    // 天保：正七午、二八丑、三九巳、四十卯、五十一月辰、六十二月寅（用户实践为吉日）
    if(ZHI[dz]===TB_BAO_MAP[lm]) good.push('天保');
  }
  // 天宝偷修：八日（六十甲子日），不按月轮
  if(TB_XIUXIU_GZ.indexOf(gz)>=0) good.push('天宝偷修');
  // 三合、六合
  const sanHe={2:[6,10],5:[9,1],8:[0,4],11:[3,7],0:[4,8],3:[7,11],6:[10,2],9:[1,5],4:[8,0],7:[11,3],10:[2,6],1:[5,9]};
  if(sanHe[mbz].includes(dz)) good.push('三合');
  const liuHe={0:1,1:0,2:11,11:2,3:10,10:3,4:9,9:4,5:8,8:5,6:7,7:6};
  if(liuHe[mbz]===dz) good.push('六合');
  // 天喜：春戌夏丑秋辰冬未
  const tianXi=[10,1,4,7][season];
  if(dz===tianXi) good.push('天喜');
  // 驿马
  const ma={8:2,0:2,4:2,2:8,6:8,10:8,5:11,9:11,1:11,11:5,3:5,7:5};
  if(dz===ma[mbz]) good.push('驿马');
  // 解神
  const jie=[8,8,10,10,0,0,2,2,4,4,6,6];
  if(dz===jie[mbz]) good.push('解神');
  // 要安
  const yao=[2,8,3,9,4,10,5,11,6,0,7,1];
  if(dz===yao[mbz]) good.push('要安');
  // 母仓
  const muCang=[11,0,1,2,3,4,5,6,7,8,9,10];
  if([11,0,1,2,3,4,5,6,7,8,9,10].includes(mbz) && [11,0,1,2,3,4,5,6,7,8,9,10].includes(dz) && (season===0?[11,0]:season===1?[2,3]:season===2?[4,5,6,7]:[8,9]).includes(dz)) good.push('母仓');
  // 月恩
  const yueEn=['丙','丁','戊','己','庚','辛','壬','癸','甲','乙','丙','丁'];
  if(GAN[tg]===yueEn[mbz]) good.push('月恩');
  // 四相
  const siXiang=[['丙','丁'],['戊','己'],['壬','癸'],['甲','乙']][season];
  if(siXiang.includes(GAN[tg])) good.push('四相');
  // 王日
  const wang=[[2,5],[5,8],[8,11],[11,2]][season];
  if(wang.includes(dz)) good.push('王日');
  // 天德、月德、月空、天贵（当日德贵吉神；月支序：子丑寅卯辰巳午未申酉戌亥）
  const TD=[['巳'],['庚'],['丁'],['申'],['壬'],['辛'],['亥'],['甲'],['癸'],['寅'],['丙'],['乙']];
  const YD=[8,6,2,0,8,6,2,0,8,6,2,0]; // 壬8 庚6 丙2 甲0：申子辰壬、巳酉丑庚、寅午戌丙、亥卯未甲
  const _td=TD[mbz][0];
  if(_td.length===1?GAN[tg]===_td:ZHI[dz]===_td) good.push('天德');
  if(YD[mbz]===tg) good.push('月德');
  // 月德合：月德干之五合（甲己、乙庚、丙辛、丁壬、戊癸）；与通用干支表 GB_GAN_JX 互证
  if(YD[mbz]!==undefined){const _ydHe=(YD[mbz]+5)%10;if(_ydHe===tg)good.push('月德合');}
  const yueKong={2:8,6:8,10:8, 8:2,0:2,4:2, 11:6,3:6,7:6, 5:0,9:0,1:0};
  if(yueKong[mbz]===tg) good.push('月空');
  const tianGui=[['甲','乙'],['丙','丁'],['庚','辛'],['壬','癸']][season];
  if(tianGui.includes(GAN[tg])) good.push('天贵');
  const tianCai={2:4,8:4, 3:6,9:6, 4:8,10:8, 5:10,11:10, 6:0,0:0, 1:2,7:2};
  const diCai={2:5,8:5, 3:7,9:7, 4:9,10:9, 5:11,11:11, 6:1,0:1, 1:3,7:3};
  if(tianCai[mbz]===dz) good.push('天财');
  if(diCai[mbz]===dz) good.push('地财');
  // 逐月吉星总局：按日支对月定吉（《高级择日全书》）
  const gbLm=(mbz-2+12)%12;
  GB_JX.forEach(r=>{if(r[2]==='zhi'&&r[1][gbLm]!==undefined&&r[1][gbLm]===ZHI[dz]) good.push(r[0]);});
  // 天德合（天德位五合干 / 六合支）
  const _tdHe=_td.length===1?GB_WUHE[_td]:GB_LIUHE[_td];
  if(_td.length===1?GAN[tg]===_tdHe:ZHI[dz]===_tdHe) good.push('天德合');
  // 日干吉
  for(const [nm,vals] of Object.entries(GB_GAN_JX)){const v=vals[gbLm];if(v&&(v.length===1?GAN[tg]===v:v.includes(GAN[tg])))good.push(nm);}
  // 四季干吉
  for(const [nm,arr] of Object.entries(GB_SEASON_GAN_JX)){if(arr[season].includes(GAN[tg]))good.push(nm);}
  // 四季支吉
  for(const [nm,arr] of Object.entries(GB_SEASON_ZHI_JX)){if(arr[season].includes(ZHI[dz]))good.push(nm);}
  // 四季五行吉
  for(const [nm,arr] of Object.entries(GB_SEASON_WX_JX)){if(arr[season][0]===GB_WX[GAN[tg]])good.push(nm);}
  // 通用值日吉
  if(hd===1) good.push('黄道·'+d[6]);
  if(['除','危','定','执','成','开'].includes(jc)) good.push('建除吉·'+jc);
  const xiuCh=(su||'').split('·')[0].replace('宿','');
  const xb=xiuBucket(xiuCh);
  if(xb==='good')good.push('吉宿·'+xiuCh);
  else if(xb==='half')good.push('半吉宿·'+xiuCh);
  const dayStar=(nine.split('·')[2]||'');
  if(/[一六八九]白|九紫/.test(dayStar)) good.push('九星吉·'+dayStar);

  // 凶煞补充
  if(suipo) bad.push('岁破');
  // 四绝（四立前一日）入凶神栏；与宜栏红条同源，不重复造起例
  if(isSiJue(date)) bad.push('四绝');
  const chongZhi=(dz+6)%12;
  if(chongZhi===mbz) bad.push('月破');
  if(/犯[年月日]三煞/.test(san||'')) bad.push('三煞');
  if(wu) bad.push('五黄');
  const yueYa=[10,9,8,7,6,5,4,3,2,1,0,11];
  if(dz===yueYa[mbz]) bad.push('月厌');
  const wangWang=[2,5,8,11,3,6,9,0,4,7,10,1];
  if(dz===wangWang[mbz]) bad.push('往亡');
  const siFei=[['庚申','辛酉'],['壬子','癸亥'],['甲寅','乙卯'],['丙午','丁巳']][season];
  if(siFei.includes(gz)) bad.push('四废');
  const tianZei=[4,9,2,7,0,5,8,3,10,1,6,11];
  if(dz===tianZei[mbz]) bad.push('天贼');
  const shouSi=[10,4,11,5,0,6,7,2,8,3,9,1];
  if(dz===shouSi[mbz]) bad.push('受死');
  const hongSha=[5,9,1,5,9,1,8,0,4,8,0,4];
  if(dz===hongSha[mbz]) bad.push('红沙');
  const xing={2:[5],5:[8],8:[2],11:[8],8:[11],1:[5],3:[0],0:[3],4:[4],6:[6],9:[9],10:[10]};
  if((xing[mbz]||[]).includes(dz)) bad.push('月刑');
  const hai={2:[3],3:[4],1:[6],6:[1],0:[7],7:[0],11:[9],9:[11],4:[5],5:[4],8:[10],10:[8]};
  if(hai[mbz]===dz) bad.push('月害');
  if(hd===0) bad.push('黑道·'+d[6]);
  // 逐月凶星总局：按日支对月定忌（《高级择日全书》）
  GB_XX.forEach(r=>{if(r[2]==='zhi'&&r[1][gbLm]!==undefined&&r[1][gbLm]===ZHI[dz]) bad.push(r[0]);});
  // 日干凶
  for(const [nm,vals] of Object.entries(GB_GAN_XX)){const v=vals[gbLm];if(v&&(v.length===1?GAN[tg]===v:v.includes(GAN[tg])))bad.push(nm);}
  // 四季干凶
  for(const [nm,arr] of Object.entries(GB_SEASON_GAN_XX)){if(arr[season].includes(GAN[tg]))bad.push(nm);}
  // 四季支凶
  for(const [nm,arr] of Object.entries(GB_SEASON_ZHI_XX)){if(arr[season].includes(ZHI[dz]))bad.push(nm);}
  // 干支凶
  for(const [nm,arr] of Object.entries(GB_GZ_XX)){if(arr.includes(gz))bad.push(nm);}
  if(['建','满','平','收','闭','破'].includes(jc)) bad.push('建除凶·'+jc);
  if(xb==='bad')bad.push('凶宿·'+xiuCh);

  const uniq=a=>[...new Set(a)];
  const goodAll=uniq(good).sort((a,b)=>godSort(a,b,GOOD_FIXED,(x)=>gbRankOf(x,GB_GOOD_RANK,5),5));
  const badAll=uniq(bad).sort((a,b)=>godSort(a,b,BAD_FIXED,(x)=>gbRankOf(x,GB_BAD_RANK,3),3));
  const good5=goodAll.slice(0,5);
  const bad4=badAll.slice(0,4);
  const ganName=GAN[tg];
  const taiLoc=TAI_TG[tg+1]+TAI_DZ[dz];
  const taiIdx=tg*12+dz;
  return {
    good:good5, bad:bad4, goodAll:goodAll, badAll:badAll, jf:jf, lm:lm,
    pos:[
      ['喜神',GAN_DIR.xi[tg+1]],
      ['财神',GAN_DIR.cai[tg+1]],
      ['福神',GAN_DIR.fu[tg+1]],
      ['阳贵神',GAN_DIR.yang[tg+1]],
      ['阴贵神',GAN_DIR.yin[tg+1]],
      ['胎神',taiLoc+'　'+taiDirection(taiIdx)]
    ]
  };
}

/* ---------- 逐月吉星/凶星总局（《高级择日全书》） ----------
   kind: zhi=按日支(月支)对 | gan=按日干 | season=按四季 | mix=干支/日辰混合，仅作参考
   月序：正月—十二月；lm=(mbz-2+12)%12，mbz 为月支序(子0..亥11) */
const GB_JX=[
 ['天德',['丁','申','壬','辛','亥','甲','癸','寅','丙','乙','巳','庚'],'mix'],
 ['天德合',['壬','巳','丁','丙','寅','己','戊','亥','辛','庚','申','乙'],'mix'],
 ['喜神',['戌','亥','子','丑','寅','卯','辰','巳','午','未','申','酉'],'zhi'],
 ['天贵',['春','甲','乙','夏','丙','丁','秋','庚','辛','冬','壬','癸'],'season'],
 ['天福',['春','戊','己','夏','庚','壬','辛','癸','秋','甲','乙','冬','丙','丁'],'mix'],
 ['天官',['戌','子','寅','辰','午','申','戌','子','寅','辰','午','申'],'zhi'],
 ['天马',['午','申','戌','子','寅','辰','午','申','戌','子','寅','辰'],'zhi'],
 ['地财',['巳','未','酉','亥','丑','卯','巳','未','酉','亥','丑','卯'],'zhi'],
 ['月恩',['丙','丁','庚','己','戊','辛','壬','癸','庚','乙','甲','辛'],'gan'],
 ['母仓',['春','亥','子','夏','寅','卯','秋','辰','丑','戌','未','冬','申','酉'],'mix'],
 ['圣心',['亥','巳','子','午','丑','未','寅','申','卯','酉','辰','戌'],'zhi'],
 ['禄库',['辰','巳','午','未','申','酉','戌','亥','子','丑','寅','卯'],'zhi'],
 ['福厚',['春','寅','夏','巳','秋','申','冬','亥'],'season'],
 ['阴德',['酉','未','巳','卯','丑','亥','酉','未','巳','卯','丑','亥'],'zhi'],
 ['解神',['申','申','戌','戌','子','子','寅','寅','辰','辰','午','午'],'zhi'],
 ['普护',['申','寅','酉','卯','戌','辰','亥','巳','午','丑','未','子'],'zhi'],
 ['续世',['丑','未','寅','申','卯','酉','辰','戌','巳','亥','寅','亥'],'zhi'],
 ['驿马',['申','巳','寅','亥','申','巳','寅','亥','申','巳','寅','亥'],'zhi'],
 ['民日',['春','午','夏','酉','秋','子','冬','卯'],'season'],
 ['旺日',['春','木','夏','火','秋','金','冬','水'],'season'],
 ['三合',['午','戌','未','亥','申','子','酉','丑','戌','寅','亥','卯','子','辰','丑','巳','寅','午','卯','未','辰','申','巳','酉'],'mix'],
 ['大红纱',['春','戌','子','夏','辰','巳','秋','未','冬','申','戌'],'mix'],
 ['天富',['辰','巳','午','未','申','酉','戌','亥','子','丑','寅','卯'],'zhi'],
 ['月德',['丙','甲','壬','庚','丙','甲','壬','庚','丙','甲','壬','庚'],'gan'],
 ['月德合',['辛','己','丁','乙','辛','己','丁','乙','辛','己','丁','乙'],'gan'],
 ['天医',['丑','寅','卯','辰','巳','午','未','申','酉','戌','亥','子'],'zhi'],
 ['天财',['辰','午','申','戌','子','寅','辰','午','申','戌','子','寅'],'zhi'],
 ['月财',['午','巳','巳','未','酉','亥','午','巳','巳','未','酉','亥'],'zhi'],
 ['月空',['壬','庚','丙','甲','壬','庚','丙','甲','壬','庚','丙','甲'],'gan'],
 ['明星',['申','戌','子','寅','午','申','戌','子','寅','辰','午','申'],'zhi'],
 ['五富',['亥','寅','巳','申','亥','寅','巳','申','亥','寅','巳','申'],'zhi'],
 ['福星',['酉','卯','戌','辰','亥','巳','子','午','丑','未','寅','申'],'zhi'],
 ['吉庆',['酉','寅','亥','辰','丑','未','卯','申','巳','戌','未','子'],'zhi'],
 ['活曜',['巳','戌','未','子','酉','寅','亥','辰','丑','午','卯','申'],'zhi'],
 ['生气',['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],'zhi'],
 ['益后',['子','午','丑','未','寅','申','卯','酉','辰','戌','巳','亥'],'zhi'],
 ['要安',['寅','申','卯','酉','辰','戌','巳','亥','午','子','未','丑'],'zhi'],
 ['官日',['春','卯','夏','午','秋','酉','冬','子'],'season'],
 ['守日',['春','酉','夏','子','秋','卯','冬','午'],'season'],
 ['相日',['春','巳','午','夏','土','秋','亥','子','冬','寅','卯'],'mix'],
 ['六合',['亥','戌','酉','申','未','午','巳','辰','卯','寅','丑','子'],'zhi']
];
const GB_XX=[
 ['天罡',['巳','子','未','寅','酉','辰','亥','午','丑','申','卯','戌'],'zhi'],
 ['天瘟',['未','戌','辰','寅','午','子','酉','申','巳','亥','丑','卯'],'zhi'],
 ['天吏',['酉','午','卯','子','酉','午','卯','子','酉','午','卯','子'],'zhi'],
 ['天狱',['子','卯','午','酉','子','卯','午','酉','子','卯','午','酉'],'zhi'],
 ['天棒',['午','申','戌','子','寅','辰','午','申','戌','子','寅','辰'],'zhi'],
 ['天狗日时',['子','亥','丑','子','寅','丑','寅','卯','辰','卯','巳','辰','午','巳','未','午','申','未','酉','申','戌','酉','亥','戌'],'mix'],
 ['天地转',['春','乙','辛','卯','夏','丙','戊','午','秋','辛','癸','酉','冬','壬','丙','子'],'mix'],
 ['天贼',['辰','酉','寅','未','子','巳','戌','卯','申','丑','午','亥'],'zhi'],
 ['天火',['子','卯','午','酉','子','卯','午','酉','子','卯','午','寅'],'zhi'],
 ['月火',['巳','辰','卯','寅','丑','子','亥','戌','酉','申','未','午'],'zhi'],
 ['月破',['申','酉','戌','亥','子','丑','寅','卯','辰','巳','午','未'],'zhi'],
 ['荒芜',['春','巳','酉','丑','夏','申','子','辰','秋','亥','卯','未','冬','寅','午','戌'],'mix'],
 ['死符',['午','未','申','酉','戌','亥','子','丑','寅','卯','辰','巳'],'zhi'],
 ['旁废',['春','庚','辛','夏','壬','癸','秋','甲','乙','冬','丙','丁'],'season'],
 ['黄砂',['午','寅','子','午','寅','子','午','寅','子','午','寅','子'],'zhi'],
 ['大耗',['午','未','申','酉','戌','亥','子','丑','寅','卯','辰','巳'],'zhi'],
 ['神隔',['巳','卯','丑','亥','酉','未','巳','卯','丑','亥','酉','未'],'zhi'],
 ['朱雀',['卯','巳','未','酉','亥','丑','卯','巳','未','酉','亥','丑'],'zhi'],
 ['玄武',['酉','亥','丑','卯','巳','未','酉','亥','丑','卯','巳','未'],'zhi'],
 ['鲁班',['春','子','夏','卯','秋','午','冬','酉'],'season'],
 ['木马',['巳','未','酉','申','戌','子','亥','丑','丑','寅','辰','午'],'zhi'],
 ['披麻',['子','酉','午','卯','子','酉','午','卯','子','酉','午','卯'],'zhi'],
 ['破败',['申','戌','子','寅','辰','午','申','戌','子','寅','辰','午'],'zhi'],
 ['天地转(二)',['春','癸','卯','夏','丙','午','秋','丁','酉','冬','庚','子'],'mix'],
 ['月转',['春','卯','夏','午','秋','酉','冬','子'],'season'],
 ['地贼',['丑','子','亥','戌','酉','申','未','午','巳','辰','卯','寅'],'zhi'],
 ['地火',['戌','酉','申','未','午','巳','辰','卯','寅','丑','子','亥'],'zhi'],
 ['月厌',['戌','酉','申','未','午','巳','辰','卯','寅','丑','子','亥'],'zhi'],
 ['月杀',['丑','戌','辰','未','丑','戌','辰','未','丑','戌','辰','未'],'zhi'],
 ['受死',['戌','辰','亥','巳','午','丑','未','寅','申','卯','酉'],'zhi'],
 ['四废',['春','庚申','辛','夏','壬子','癸','亥','秋','甲寅','乙','冬','丙午','丁','巳'],'mix'],
 ['小红砂',['巳','酉','丑','巳','酉','丑','巳','酉','丑','巳','酉','丑'],'zhi'],
 ['不成',['寅','午','戌','巳','酉','丑','申','子','辰','亥','卯','未'],'zhi'],
 ['小耗',['巳','午','未','申','酉','戌','亥','子','丑','寅','卯','辰'],'zhi'],
 ['人隔',['酉','未','巳','卯','丑','亥','酉','未','巳','卯','丑','亥'],'zhi'],
 ['白虎',['午','申','戌','子','寅','辰','午','申','戌','子','寅','辰'],'zhi'],
 ['勾陈',['亥','丑','卯','巳','未','酉','亥','丑','卯','巳','未','酉'],'zhi'],
 ['斧杀',['春','辰','夏','未','秋','酉','冬','子'],'season'],
 ['刀砧',['春','亥','子','夏','寅','卯','秋','巳','午','冬','申','酉'],'mix'],
 ['五鬼',['午','寅','辰','酉','卯','申','丑','巳','子','亥','未','戌'],'zhi'],
 ['殃败',['卯','寅','丑','子','亥','戌','酉','申','未','午','巳','辰'],'zhi'],
 ['勾绞',['亥','午','丑','申','卯','戌','巳','子','未','寅','酉','辰'],'zhi'],
 ['临日',['午','亥','申','丑','戌','卯','巳','寅','未','辰','酉'],'zhi'],
 ['河魁',['亥','午','丑','申','卯','戌','巳','子','未','寅','酉','辰'],'zhi'],
 ['阴错',['庚戌','辛酉','庚申','丁未','丙午','丁巳','甲辰','乙卯','甲寅','癸丑','壬子','癸亥'],'mix'],
 ['往亡',['寅','巳','申','亥','卯','午','酉','子','辰','未','戌','丑'],'zhi'],
 ['八座',['亥','子','丑','寅','卯','辰','巳','午','未','申','酉','戌'],'zhi'],
 ['血支',['丑','寅','卯','辰','巳','午','未','申','酉','戌','亥','子'],'zhi'],
 ['重日',['庚','辛','己','壬','戊','癸','甲','乙','己','壬','癸','己'],'gan'],
 ['阳错',['甲寅','乙卯','甲辰','丁巳','丙午','丁未','庚申','辛酉','庚戌','癸亥','壬子','癸丑'],'mix'],
 ['土禁',['春','亥','夏','寅','秋','巳','冬','申'],'season'],
 ['土瘟',['辰','巳','午','未','申','酉','戌','亥','子','丑','寅','卯'],'zhi'],
 ['土忌(日辰)',['初六','廿三','十二','初八','十六','廿六','初四','初九','廿七','初四','二十','初六'],'mix'],
 ['雷公',['寅','亥','巳','申','寅','亥','巳','申','寅','亥','巳','申'],'zhi'],
 ['瓦碎',['巳','子','丑','申','卯','戌','亥','午','未','寅','酉','辰'],'zhi'],
 ['飞廉',['戌','巳','午','未','寅','卯','辰','亥','子','丑','申','酉'],'zhi'],
 ['枯焦',['辰','丑','戌','未','卯','子','酉','午','寅','亥','巳','申'],'zhi'],
 ['重丧',['甲','乙','戊己','丙','丁','己','庚','辛','戊己','壬','癸','己'],'gan'],
 ['血忌',['丑','未','寅','申','卯','酉','辰','戌','巳','亥','午','子'],'zhi'],
 ['四大墓',['春','乙','未','夏','丙','戌','秋','辛','丑','冬','壬','辰'],'mix'],
 ['土府',['寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'],'zhi'],
 ['土忌(日支)',['寅','巳','申','亥','卯','午','子','酉','辰','未','戌','丑'],'zhi']
];
/* 非日支起例（《高级择日全书》逐月表）：日干 / 四季干 / 四季支 / 四季五行 / 干支 */
const GB_GAN_JX={
  '月恩':['丙','丁','庚','己','戊','辛','壬','癸','庚','乙','甲','辛'],
  '月德':['丙','甲','壬','庚','丙','甲','壬','庚','丙','甲','壬','庚'],
  '月德合':['辛','己','丁','乙','辛','己','丁','乙','辛','己','丁','乙'],
  '月空':['壬','庚','丙','甲','壬','庚','丙','甲','壬','庚','丙','甲']
};
const GB_GAN_XX={
  '重日':['庚','辛','己','壬','戊','癸','甲','乙','己','壬','癸','己'],
  '重丧':['甲','乙','戊己','丙','丁','己','庚','辛','戊己','壬','癸','己']
};
const GB_SEASON_GAN_JX={'天贵':[['甲','乙'],['丙','丁'],['庚','辛'],['壬','癸']]};
const GB_SEASON_GAN_XX={'旁废':[['庚','辛'],['壬','癸'],['甲','乙'],['丙','丁']]};
const GB_SEASON_ZHI_JX={
  '福厚':[['寅'],['巳'],['申'],['亥']],
  '民日':[['午'],['酉'],['子'],['卯']],
  '官日':[['卯'],['午'],['酉'],['子']],
  '守日':[['酉'],['子'],['卯'],['午']],
  '大红纱':[['戌','子'],['辰','巳'],['未'],['申','戌']]
};
const GB_SEASON_ZHI_XX={
  '荒芜':[['巳','酉','丑'],['申','子','辰'],['亥','卯','未'],['寅','午','戌']],
  '斧杀':[['辰'],['未'],['酉'],['子']],
  '刀砧':[['亥','子'],['寅','卯'],['巳','午'],['申','酉']],
  '土禁':[['亥'],['寅'],['巳'],['申']],
  '月转':[['卯'],['午'],['酉'],['子']]
};
const GB_SEASON_WX_JX={'旺日':[['木'],['火'],['金'],['水']]};
const GB_GZ_XX={
  '阴错':['庚戌','辛酉','庚申','丁未','丙午','丁巳','甲辰','乙卯','甲寅','癸丑','壬子','癸亥'],
  '阳错':['甲寅','乙卯','甲辰','丁巳','丙午','丁未','庚申','辛酉','庚戌','癸亥','壬子','癸丑']
};
const GB_WX={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
const GB_WUHE={甲:'己',己:'甲',乙:'庚',庚:'乙',丙:'辛',辛:'丙',丁:'壬',壬:'丁',戊:'癸',癸:'戊'};
const GB_LIUHE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
/* 优先级：吉星 德→贵→财→福喜→其余；凶星 大凶→中凶→小凶 */
const GB_GOOD_RANK={
  '天德':1,'月德':1,'天德合':1,'月德合':1,'月空':1,'天赦':1,
  '天贵':2,'天官':2,'天医':2,'福星':2,
  '天财':3,'地财':3,'月财':3,'禄库':3,'五富':3,'天富':3,
  '喜神':4,'圣心':4,'福厚':4,'阴德':4,'吉庆':4,'生气':4,'益后':4,'母仓':4,'续世':4,
  '三合':5,'六合':5,'天喜':5,'驿马':5,'解神':5,'要安':5,'普护':5,'天马':5,'明星':5,'活曜':5,'民日':5,'旺日':5,'官日':5,'守日':5,'相日':5,'月恩':5,'四相':5,'王日':5
};
const GB_BAD_RANK={
  '月破':1,'岁破':1,'四绝':1,'大耗':1,'天罡':1,'天狗':1,'天贼':1,'四废':1,'重日':1,'阳错':1,'阴错':1,'河魁':1,'往亡':1,'三煞':1,'五黄':1,
  '月厌':2,'月刑':2,'月害':2,'天狱':2,'天棒':2,'天火':2,'月火':2,'荒芜':2,'死符':2,'白虎':2,'披麻':2,'飞廉':2,'血忌':2,'血支':2,'旁废':2,'天瘟':2,'月杀':2,'不成':2,'小耗':2,'人隔':2,'五鬼':2,'殃败':2,'勾绞':2,'勾陈':2,'临日':2,'土府':2,'土瘟':2,'天吏':2,'神隔':2,'朱雀':2,'玄武':2,'受死':2,'黄砂':2,'小红砂':2,'木马':2,'破败':2,'地贼':2,'地火':2,'雷公':2,'瓦碎':2,'枯焦':2,'重丧':2,'斧杀':2,'刀砧':2,'土忌(日支)':2,'八座':2,'土禁':2,'月转':2
};
function gbRankOf(name,map,def){for(const k in map){if(name===k||name.indexOf(k+'·')===0)return map[k];}return def;}
function gbMatchOk(kind,val,dz,tg,season){
  if(kind==='zhi') return ZHI[dz]===val;
  if(kind==='gan') return GAN[tg]===val;
  return false;
}
function gbBookRender(){
  const box=document.getElementById('gbBookBody'); if(!box) return;
  const mk=(rows,cls,title)=>{
    let h='<div style="font-weight:600;margin:6px 0 8px;color:'+(cls==='g'?'var(--green)':'var(--red)')+'">'+title+'</div>';
    h+='<table class="gj-tb" style="font-size:12px"><thead><tr><th>神煞</th>'+['正','二','三','四','五','六','七','八','九','十','十一','十二'].map(m=>'<th>'+m+'</th>').join('')+'</tr></thead><tbody>';
    rows.forEach(r=>{
      const vals=r[1];
      let cells='';
      for(let i=0;i<12;i++){ cells+='<td>'+(vals[i]||'—')+'</td>'; }
      h+='<tr><td style="color:'+(cls==='g'?'var(--green)':'var(--red)')+';width:72px;white-space:nowrap">'+r[0]+'</td>'+cells+'</tr>';
    });
    h+='</tbody></table>'; return h;
  };
  box.innerHTML=mk(GB_JX,'g','逐月吉星总局（吉位）')+mk(GB_XX,'x','逐月凶星总局（忌位）');
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',gbBookRender); else gbBookRender();

/* ---------- 黄历版式 ---------- */
function bookDate(ds){return ds<'2026-01-01'?'2026-01-01':ds>'2100-12-31'?'2100-12-31':ds;}
function validCivil(y,m,d){
 return Number.isInteger(y)&&y>=1900&&y<=2100&&Number.isInteger(m)&&m>=1&&m<=12&&Number.isInteger(d)&&d>=1&&d<=new Date(Date.UTC(y,m,0)).getUTCDate();
}
let hlDate=bookDate(todayMD()), hlY=+hlDate.slice(0,4), hlM=+hlDate.slice(5,7), hlCityIdx=Number(getRecord('place')||0);
$('#jump').value=hlDate; $('#evDate').value=hlDate;
let __autoDate=todayMD();

/* [名称, 纬度, 经度, 县城海拔(米)] */
const CITIES=[['凯里',26.58,107.98,690],['剑河县',26.66,108.44,570],['天柱县',26.91,109.21,380],['黄平县',26.90,107.90,700],['锦屏县',26.68,109.20,410],['镇远县',27.05,108.42,460],['贵阳',26.65,106.63,1100],['上海',31.23,121.47,4],['北京',39.90,116.40,44],['广州',23.13,113.26,20],['成都',30.57,104.07,500]];
function nowInfo(){const n=new Date();const ss=String(n.getSeconds()).padStart(2,'0');return {hi:Math.floor((n.getHours()+1)/2)%12,h:n.getHours(),m:n.getMinutes(),s:n.getSeconds(),hm:String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'),hms:String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')+':'+ss,ds:n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};}
function fmtHM(x){if(x==null||!isFinite(x))return '--:--';let m=Math.round(x);m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+'时'+String(m%60).padStart(2,'0')+'分';}
function sunTimes(ds,lat,lon){
 const dt=new Date(ds+'T12:00:00+08:00');
 const N=Math.floor((dt-new Date(dt.getFullYear(),0,0))/864e5);
 const g=2*Math.PI/365*(N-1+(12-12)/24);
 const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
 const decl=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
 const noon=720-4*lon-eq+480;
 function ev(zen){
  const cosH=(Math.cos(zen*Math.PI/180)-Math.sin(lat*Math.PI/180)*Math.sin(decl))/(Math.cos(lat*Math.PI/180)*Math.cos(decl));
  if(cosH>1||cosH<-1)return null;
  const H=Math.acos(cosH)*180/Math.PI/15*60;
  return {rise:noon-H,set:noon+H};
 }
 const r=ev(90.833), dawn=ev(96);
 return {dawn:dawn&&dawn.rise, sunrise:r&&r.rise, noon, sunset:r&&r.set, dusk:dawn&&dawn.set, len:r?(r.set-r.rise):null};
}
function moonInfo(lun,ds,lat,lon){
 const n=evLunarDayNum(lun);
 const name=!n?'未知':n===1?'朔月':n<=6?'蛾眉月':n<=8?'上弦月':n<=14?'盈凸月':n<=16?'满月':n<=22?'亏凸月':n<=24?'下弦月':'残月';
 const result={name,rise:null,set:null};
 if(!ds||!Number.isFinite(lat)||!Number.isFinite(lon))return result;
 const start=new Date(ds+'T00:00:00+08:00'), obs=new Astronomy.Observer(lat,lon,0);
 function minutes(dir){
   const t=Astronomy.SearchRiseSet('Moon',obs,dir,start,1);
   if(!t)return null;
   const diff=(t.date-start)/60000;
   return diff>=0&&diff<1440?Math.floor(diff):null;
 }
 result.rise=minutes(1);result.set=minutes(-1);return result;
}














function shortLun(s){
 const m=s.match(/^闰?[正二三四五六七八九十冬腊]+月(.*)$/);
 if(!m)return s;
 if(m[1]==='初一'||m[1]==='闰初一')return (s.includes('闰')?'闰':'')+s.replace('闰','').split('月')[0]+'月';
 return m[1];
}
/* ---------- 黄历 1900–2100：无宜忌库年份的农历/节气兜底 ---------- */
const HL_MON=['正','二','三','四','五','六','七','八','九','十','冬','腊'];
const HL_DAY=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
const HL_JQ24=['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'];
window.HL_JQMAP={};
/* 太阳视黄经（Meeus 低精度式），节气时刻按东八区取日 */
function hlSunLon(jd){
  const T=(jd-2451545.0)/36525;
  const L0=280.46646+36000.76983*T+0.0003032*T*T;
  const M=(357.52911+35999.05029*T-0.0001537*T*T)*Math.PI/180;
  const C=(1.914602-0.004817*T-0.000014*T*T)*Math.sin(M)+(0.019993-0.000101*T)*Math.sin(2*M)+0.000289*Math.sin(3*M);
  const Om=(125.04-1934.136*T)*Math.PI/180;
  return (((L0+C-0.00569-0.00478*Math.sin(Om))%360)+360)%360;
}
const BOOK_TERMS=Object.create(null);
for(const row of DATA){
 if(!row[4])continue;
 const [y,m,d]=row[0].split('-').map(Number);
 (BOOK_TERMS[y]||(BOOK_TERMS[y]={}))[row[4]]=d;
}
function bookTermDay(y,n){
 const table=BOOK_TERMS[y]; if(table)return table[HL_JQ24[n]];
 const map=hlJqMap(y);
 return +Object.keys(map).find(key=>map[key]===HL_JQ24[n]).split('-')[1];
}
function hlJqMap(y){
 if(window.HL_JQMAP[y])return window.HL_JQMAP[y];
 const o={};
 for(let n=0;n<24;n++){
   const m=1+Math.floor(n/2), name=HL_JQ24[n];
   let day=BOOK_TERMS[y]&&BOOK_TERMS[y][name];
   if(!day){
     const t=Astronomy.SearchSunLongitude((285+15*n)%360,new Date(Date.UTC(y,m-1,1)-28800000),32);
     day=new Date(t.date.getTime()+28800000).getUTCDate();
   }
   o[m+'-'+day]=name;
 }
 return window.HL_JQMAP[y]=o;
}



















function hlJqOf(ds){
  try{ const y=+ds.slice(0,4),m=+ds.slice(5,7),d=+ds.slice(8,10); return hlJqMap(y)[m+'-'+d]||''; }catch(e){ return ''; }
}






















function hlJDN(y,m,d){ const a=Math.floor((14-m)/12), yy=y+4800-a, mm=m+12*a-3;
  return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045; }
function hlYearGZ(y){ const n=((y-1864)%60+60)%60; return GAN[n%10]+ZHI[n%12]; }
function hlDayGZ(y,m,d){ const n=((hlJDN(y,m,d)+49)%60+60)%60; return GAN[n%10]+ZHI[n%12]; }
function hlLunParts(ds){
  try{
    const y=+ds.slice(0,4),m=+ds.slice(5,7),d=+ds.slice(8,10);
    const o=ztSolarToLunar(y,m,d);
    if(!o){
      /* 农历表自 1900-01-31 起，1900 年 1 月 1—30 日为 1899 年腊月 */
      if(y===1900&&m===1&&d<=30) return {mn:'腊月', dn:HL_DAY[d-1]||'', ly:1899};
      return null;
    }
    return {mn:(o.leap?'闰':'')+HL_MON[o.m-1]+'月', dn:HL_DAY[o.d-1]||'', ly:o.y};
  }catch(e){ return null; }
}
function hlLunShort(ds){
  const p=hlLunParts(ds); if(!p)return '';
  return p.dn==='初一'?p.mn:p.dn;
}
function hlLunFull(ds){
  const p=hlLunParts(ds); if(!p)return '';
  return p.mn+p.dn+'（'+hlYearGZ(p.ly)+'年）';
}
function hlRenderBase(ds){
  const box=$('#hlDetail'); if(!box)return;
  const y=+ds.slice(0,4), m=+ds.slice(5,7), d=+ds.slice(8,10);
  const wd=wdOf(ds), lun=hlLunFull(ds)||'—', jq=hlJqOf(ds), gz=hlDayGZ(y,m,d);
  box.innerHTML=`
  <div class="hl-top">
    <div class="ymd">${ds.slice(0,4)}年${m}月${d}日</div>
    <div class="wd">${wd}</div>
    <div class="lun">农历${lun}${jq?'　节气：'+jq:''}<br>日柱：${gz}</div>
  </div>
  <div class="hl-body">
    <div class="hl-line">本节仅列公历、星期、农历（含闰月）、二十四节气与日柱。</div>
    <div class="hl-line" style="color:#9a6a12">宜忌、神煞、值神、董公择日等数据仅收录 <b>2026—2100</b> 年；${y} 年不在库内，故不列，属正常。</div>
  </div>`;
}
function drawHuangCal(){
 loadStoredWeather();
 const now=new Date(), todayStr=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 $('#hlTitle').textContent=hlY+'年'+hlM+'月';
 const first=new Date(hlY,hlM-1,1), off=first.getDay(), days=new Date(hlY,hlM,0).getDate();
 const box=$('#hlCal'); box.innerHTML='';
 for(let i=0;i<off;i++){const c=el('div','hl-cell off');box.append(c);}
 for(let day=1;day<=days;day++){
  const ds=hlY+'-'+String(hlM).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  const d=byDate[ds]!=null?DATA[byDate[ds]]:null;
  const wd=(off+day-1)%7;
  const c=el('div','hl-cell'+(wd===0||wd===6?' we':'')+(ds===hlDate?' sel':'')+(ds===todayStr?' today':''));
  const lunT=d?shortLun(d[3]):hlLunShort(ds), termT=d?(d[4]||''):hlJqOf(ds);
  const wxt=(typeof wxCellHtml==='function')?wxCellHtml(ds):'';
  c.innerHTML='<div class="n">'+day+'</div><div class="l">'+lunT+'</div>'+(termT?'<div class="l term">'+termT+'</div>':'')
    +(wxt?'<div class="wx" title="本地保存的天气预报">'+wxt+'</div>':'');
  c.onclick=()=>{__manualPick=true;setBookDay(ds);};
  box.append(c);
 }
}
let CUR_DAY=null;
/* ---------- 日冲详解：正冲（六冲）/ 旁冲（刑·害·破） ---------- */
const PX_REL={0:{x:3,h:7,p:9},1:{x:10,h:6,p:4},2:{x:5,h:5,p:11},3:{x:0,h:4,p:6},4:{x:4,h:3,p:1},5:{x:8,h:2,p:8},6:{x:6,h:1,p:3},7:{x:1,h:0,p:10},8:{x:2,h:11,p:5},9:{x:9,h:10,p:0},10:{x:7,h:9,p:7},11:{x:11,h:8,p:2}};
function chongDetail(tg,dz){
  const zn=(dz+6)%12, rel=PX_REL[dz];
  const zheng=GAN[(tg+6)%10]+ZHI[zn]+'（'+ZHI[dz]+ZHI[zn]+'六冲·正冲）';
  const pang=[];
  pang.push(ZHI[rel.x]+(rel.x===dz?'（自刑）':'（刑）'));
  pang.push(ZHI[rel.h]+'（害）');
  pang.push(ZHI[rel.p]+'（破）');
  return {zn:zn, zheng:zheng, pang:pang.join('、')};
}
/* 冲柱：对宫支上各干，凡与日干相克（天克地冲）或同干（天比地冲）者，
   即为原书所标“冲某辰、某辰”的实冲之柱；相生者不列（如壬戌日只列丙辰、壬辰、戊辰） */
const GAN_EL=[0,0,1,1,2,2,3,3,4,4]; /* 甲乙木 丙丁火 戊己土 庚辛金 壬癸水 */
const KE_EL=[2,3,4,0,1];             /* 木克土 火克金 土克水 金克木 水克火 */
function chongPillars(tg,dz){
  const zn=(dz+6)%12, de=GAN_EL[tg], out=[];
  for(let g=(zn%2);g<10;g+=2){
    if(((g%2)!==(zn%2))) continue;
    const ce=GAN_EL[g];
    let kind=null;
    if(g===tg) kind='天比地冲';
    else if(KE_EL[de]===ce || KE_EL[ce]===de) kind='天克地冲';
    if(kind) out.push({gz:GAN[g]+ZHI[zn], kind:kind});
  }
  return out;
}
/* 日干长生宫：甲亥 乙午 丙寅 丁卯 戊寅 己酉 庚巳 辛子 壬申 癸卯 */
const CHANGSHENG={0:'亥',1:'午',2:'寅',3:'酉',4:'寅',5:'酉',6:'巳',7:'子',8:'申',9:'卯'};
/* 生干：我生者（食伤）；生柱＝长生支＋此干 */
const SHENG_GAN={0:'丁',1:'丙',2:'己',3:'戊',4:'辛',5:'辛',6:'癸',7:'壬',8:'乙',9:'甲'};
function shengPillar(tg){ return SHENG_GAN[tg]+CHANGSHENG[tg]; }
function hourGz(tg,hi){return GAN[(tg*2+hi)%10]+ZHI[hi];}
/* 紫白九星：日星起子时，顺布九宫（时紫白） */
const BAI_NAME={1:'一白',2:'二黑',3:'三碧',4:'四绿',5:'五黄',6:'六白',7:'七赤',8:'八白',9:'九紫'};
const BAI_NUM={'一白':1,'二黑':2,'三碧':3,'四绿':4,'五黄':5,'六白':6,'七赤':7,'八白':8,'九紫':9};
function dayBaiNum(nineStr){ if(!nineStr) return 1; const seg=String(nineStr).match(/日([一二三四五六七八九][白黑碧绿黄赤紫])/); if(!seg) return 1; return BAI_NUM[seg[1]]||1; }
function hourBai(dayStar,hi){ return ((dayStar-1+hi)%9)+1; }
/* 给定日干与被冲地支，列冲柱干支（天比地冲/天克地冲，相生者不列）；
   排序按例：我克者(财) → 比和 → 克我者(官) */
function chongPillarsOf(tg,zn){
  const de=GAN_EL[tg], out=[];
  for(let g=(zn%2);g<10;g+=2){
    const ce=GAN_EL[g]; let rel=null;
    if(g===tg) rel='比';
    else if(KE_EL[de]===ce) rel='财';
    else if(KE_EL[ce]===de) rel='官';
    if(rel) out.push({gz:GAN[g]+ZHI[zn], rel:rel});
  }
  const ord={财:0,官:1,比:2};
  out.sort((a,b)=>ord[a.rel]-ord[b.rel]);
  return out;
}
/* 生支：取本支三合局之中神（巳→酉、丑→酉、亥→卯…）；中神即本支（子午卯酉）时，
   取三会局首支（子→亥、午→巳、卯→寅、酉→申） */
const SHENG_ZHI={0:11,1:9,2:6,3:2,4:9,5:9,6:5,7:3,8:0,9:8,10:6,11:3};
/* 一张时辰卡的「生·冲」文案：生＝时干之食伤干＋时支三合中神之支（每时辰各不相同）；
   冲＝时辰支对冲，按时干列同干／克我／我克三柱 */
function hourShengChong(tg,hgi,hi){
  const shengZhi=SHENG_ZHI[hi];
  const shengGz=SHENG_GAN[hgi]+ZHI[shengZhi];
  const clashHi=(hi+6)%12, chong=chongPillarsOf(hgi,clashHi);
  const zoo=ZOO[clashHi];
  return {mid:ZHI[shengZhi], shengGz:shengGz, chong:chong, zoo:zoo, clashHi:clashHi};
}
function chongLines(tg,dz){
  const c=chongDetail(tg,dz), zs=chongPillars(tg,dz), zn=c.zn;
  const zt=zs.map(o=>ZHI[dz]+'日见'+o.gz+'（'+o.kind+'）').join('、');
  const words=zs.map(o=>'“'+o.gz+'”').join('、');
  return '<div class="hl-line"><span class="red">日冲</span>：<b>'+c.zheng+'</b>　'+
    '<span style="color:#8a8377">正冲对宫，命局带'+ZHI[zn]+'者忌用</span></div>'+
    '<div class="hl-line"><span class="red">冲柱</span>：<b>'+words+'</b>　'+
    '<span style="color:#8a8377">'+zt+'</span></div>'+
    '<div class="hl-line"><span class="red">旁冲</span>：<b>'+c.pang+'</b>　'+
    '<span style="color:#8a8377">刑害破为旁冲，命局带者慎用；有贵人、三六合可解</span></div>'+
    '<div class="hl-line"><span class="red">生年忌</span>：<b>属'+ZOO[zn]+'（'+ZHI[zn]+'）年生人，大事勿用</b>　'+
    '<span style="color:#8a8377">'+ZHI[dz]+'日冲'+ZHI[zn]+'，直冲其生年支</span></div>';
}
/* ===== 日家九星（一白太乙等）与二十八宿宜忌弹窗 ===== */
const XING9={
'一':{name:'太乙',wx:'水',luck:'吉神',verse:'门中太乙明，星官号贪狼，赌彩财喜旺，婚姻大吉昌。\n出入无阻挡，参谒见贤良，此行三五里，黑衣别阴阳。'},
'二':{name:'摄提',wx:'土',luck:'凶神',verse:'远行遭羁绊，耕地损牛犁，相生又问可，相克见灾危。\n死门并相见，老妇哭悲啼，求财并嫁娶，万事不相宜。\n主隐匿藏道，言动则伤身。'},
'三':{name:'轩辕',wx:'木',luck:'平',verse:'出入遇轩辕，作事必牵缠，相生灾侵慢，相克必忧煎。\n远行逢迍邅，博奕定输钱，九天玄女法，句句不虚传。'},
'四':{name:'招摇',wx:'木',luck:'平',verse:'招摇号木星，当门百事成，相克行人阻，阴人口舌迎。\n怪梦多惊恐，屋响釜自鸣，阴阳消息用，作事不容情。'},
'五':{name:'天符',wx:'土',luck:'凶神',verse:'五鬼是天符，当门阴女谋，相克无好事，言客在程迟。\n走失难得见，吊客惹成孤，此星当门值，切忌有灾途。'},
'六':{name:'青龙',wx:'金',luck:'吉神',verse:'门内见青龙，求财喜重重，每逢茶酒食，博奕定见赢。\n相生钱财旺，休言克破刑，接贵安营寨，万事喜和同。'},
'七':{name:'咸池',wx:'金',luck:'凶神',verse:'五将号咸池，当门事不宜，相生皆无破，相克有灾危。\n博奕相输脱，求财空手归，神仙真妙诀，愚人要与知。'},
'八':{name:'太阴',wx:'土',luck:'吉神',verse:'当门见太阴，百祸不能侵，方行六七里，知交有觅寻。\n妙法牢收取，回军引马前，有伏兵截路，慎不可轻行。'},
'九':{name:'天乙',wx:'火',luck:'吉神',verse:'门迎天乙星，相生百事成，动用皆和顺，茶酒自相迎。\n求婚行嫁娶，相会天自成，出军交兵阵，一见定胜赢。'}
};
const XIU_QUAD={角:'东方',亢:'东方',氐:'东方',房:'东方',心:'东方',尾:'东方',箕:'东方',
斗:'北方',牛:'北方',女:'北方',虚:'北方',危:'北方',室:'北方',壁:'北方',
奎:'西方',娄:'西方',胃:'西方',昴:'西方',毕:'西方',觜:'西方',参:'西方',
井:'南方',鬼:'南方',柳:'南方',星:'南方',张:'南方',翼:'南方',轸:'南方'};
/* 七曜＋禽名（角木蛟…）；星神（配二十八宿神将）按实图逐宿补录，未录留空 */
const XIU_YAO={角:'木蛟',亢:'金龙',氐:'土貉',房:'日兔',心:'月狐',尾:'火虎',箕:'水豹',
斗:'木獬',牛:'金牛',女:'土蝠',虚:'日鼠',危:'月燕',室:'火猪',壁:'水貐',
奎:'木狼',娄:'金狗',胃:'土雉',昴:'日鸡',毕:'月乌',觜:'火猴',参:'水猿',
井:'木犴',鬼:'金羊',柳:'土獐',星:'日马',张:'月鹿',翼:'火蛇',轸:'水蚓'};
/* 二十八宿星神（市面通行《二十八宿值日吉凶歌》配东汉云台名将，与角宿书页同源；异文取正字） */
const XIU_SHEN={角:'邓禹',亢:'吴汉',氐:'贾复',房:'耿弇',心:'寇恂',尾:'岑彭',箕:'冯异',
斗:'朱祐',牛:'祭遵',女:'景丹',虚:'盖延',危:'坚镡',室:'耿纯',壁:'臧宫',
奎:'马武',娄:'刘隆',胃:'马成',昴:'王梁',毕:'陈俊',觜:'傅俊',参:'杜茂',
井:'铫期',鬼:'王霸',柳:'任光',星:'李忠',张:'万修',翼:'邳彤',轸:'刘植'};
const XIU28={
角:{yao:'木蛟',shen:'邓禹',luck:'半吉',verse:'角星造作主荣昌，外进田财及女郎。\n嫁娶婚姻生贵子，文人及第见君王。\n惟有埋葬不可用，三年之内主瘟疾。\n起工修筑坟墓地，堂前立见主人亡。',img:'images/1aa2c2d91f2c0f6a.jpeg'},
亢:{luck:'凶',verse:'亢星造作长房当，十日之中主有殃。\n田地消磨官失职，投军定是虎狼伤。\n嫁娶婚姻用此日，儿孙新妇守空房。\n埋葬若是用此日，常时灾祸主重丧。'},
氐:{luck:'凶',verse:'氐星造作主灾凶，费尽田园仓库空。\n埋葬不可用此日，悬绳吊颈祸重重。\n若是婚姻离别散，夜招浪子入房中。\n行船必定遭沉没，更生聋哑子孙穷。'},
房:{luck:'大吉',verse:'房星造作田园进，血财牛马遍山岗。\n更招外处田和宅，荣华富贵子孙康。\n埋葬若然用此日，高官进职拜君王。\n嫁娶嫦娥归月殿，三年抱子主朝堂。'},
心:{luck:'凶',verse:'心星造作大为凶，更遭刑讼狱囚中。\n将逆官非田宅退，埋葬暴卒死相从。\n婚姻若是逢此日，子死犯亡泪满腮。\n三年之内逢遭祸，事事教君没始终。'},
尾:{luck:'大吉',verse:'尾星造作得大恩，富贵荣华福寿宁。\n进财进宝招田地，婚姻和合贵子孙。\n若然埋葬逢此日，男清女正子孙兴。\n开门放水招田宅，代代公侯远播名。'},
箕:{luck:'大吉',verse:'箕星造作最高强，岁岁年年大吉昌。\n埋葬修墙大吉利，田蚕牛马遍山岗。\n开门放水招财谷，箧满金银谷满仓。\n福荫高官增禄位，六亲丰禄足安康。'},
斗:{luck:'大吉',verse:'斗星造作主招财，文武官员位鼎台。\n田宅钱财千万进，坟茔修筑富贵来。\n开门放水招牛马，男女旺财主和偕。\n遇此吉星来照护，时时福庆永无灾。'},
牛:{luck:'凶',verse:'牛星造作主灾危，九横三灾不可推。\n家宅不安人口退，田蚕不利主人衰。\n嫁娶婚姻皆自损，金银财谷渐不来。\n若是开门井放水，牛猪羊马亦伤悲。'},
女:{luck:'凶',verse:'女星造作损婆娘，兄弟相嫌似虎狼。\n埋葬生灾逢鬼怪，颠邪疾病更瘟疾。\n为事遭官财失散，泻利留连不可当。\n开门放水逢此日，全家散财主离乡。'},
虚:{luck:'凶',verse:'虚星造作主凶殃，男女孤眠不一双。\n内乱风声无血泪，儿孙媳妇伴人床。\n开门放水招灾祸，虎咬蛇伤人卒亡。\n三年五载连疾病，家破人亡不可当。'},
危:{luck:'凶',verse:'危星不可造高堂，自吊遭刑见血光。\n三岁孩儿遭水厄，后生出外不还乡。\n埋葬若还逢此日，周年百日卧高床。\n开门放水遭刑杖，三年五载一悲伤。'},
室:{luck:'大吉',verse:'室星修造进田牛，代代儿孙近王侯。\n富贵荣华天上至，寿如彭祖八百秋。\n开门放水招财帛，和合婚姻生贵儿。\n埋葬若能逢此日，门庭兴旺福无休。'},
壁:{luck:'大吉',verse:'壁星造作进庄田，丝蚕大熟福滔天。\n奴婢自来人口进，开门放水出英贤。\n埋葬招财官品进，家中诸事乐陶然。\n婚姻吉利生贵子，早播声名看祖业。'},
奎:{luck:'半吉',verse:'奎星造作得祯祥，家下荣利大吉昌。\n若是埋葬阴卒死，当年定主两三丧。\n且看军令刑伤到，重重官事主瘟疾。\n开门放水招灾祸，三年两次弃儿郎。'},
娄:{luck:'大吉',verse:'娄星竖造起门庭，门旺家和事事兴。\n外来钱财百日进，一家兄弟远播名。\n婚姻进益生贵子，玉帛金银箱满盈。\n放水开门皆吉利，男荣女贵千万春。',note:'娄星造作则可使家业兴旺，财源广进，兄弟和睦有名望。行婚礼则早生贵子，要是开门放水则身体健康而长寿，经济很好。'},
胃:{luck:'大吉',verse:'胃星造作事如何，富贵荣华喜气多。\n埋葬贵临官禄位，三灾九祸不逢他。\n婚姻遇此家富贵，夫妇齐眉永保和。\n从此门庭吉庆好，儿孙代代拜金坡。'},
昴:{luck:'吉小凶多',verse:'昴星造作进田牛，埋葬官灾不得休。\n重丧二日三人死，卖尽田园不记丘。\n开门放水招灾害，三岁孙儿白了头。\n婚姻不可逢此日，死别生离实可忧。'},
毕:{luck:'大吉',verse:'毕星造作主光前，买得田园有粟钱。\n埋葬此日添官职，田蚕大熟永丰年。\n开门放水须吉庆，合家人口得安然。\n婚姻若还逢此日，生得孙儿福寿全。'},
觜:{luck:'凶',verse:'觜星造作主徙刑，三年必定主伶仃。\n埋葬卒死却因此，取定寅年便杀人。\n三丧不止皆因此，一人药毒二人身。\n家门田地皆退散，仓库金银化作尘。'},
参:{luck:'半吉',verse:'参星造作旺人家，文章照曜大光华。\n只因造作田财进，埋葬招疾丧黄沙。\n关门放水加官职，房屋儿孙见田加。\n婚姻许定相刑克，男女朝开暮落花。'},
井:{luck:'吉多凶小',verse:'井星造作旺蚕田，金榜题名第一先。\n埋葬须防惊子死，忽招风疾入黄泉。\n开门放水招田宅，牛马猪羊旺莫言。\n寡妇田蚕入宅来，儿孙兴旺有余钱。'},
鬼:{luck:'吉小凶多',verse:'鬼屋起造卒人亡，堂前不见主人郎。\n埋葬此日官禄至，儿孙代代近帝王。\n开门放水须伤死，嫁女夫妻不久长。\n修筑墙垣伤产女，手扶双女泪汪汪。'},
柳:{luck:'凶',verse:'柳星造作主遭官，昼夜偷闲不暂安。\n埋葬瘟疾多病死，田园退尽守孤寒。\n开门放水遭聋瞎，腰跎背屈似弓弯。\n更有棒刑宜谨慎，妇人随客走盘晚。'},
星:{luck:'半吉',verse:'星宿只好造新房，进职加官近帝王。\n不可埋葬并放水，凶星临位女人亡。\n生离死别无人恋，自要归休别嫁郎。\n孩子九曲珠难度，放水开沟夭寿伤。'},
张:{luck:'大吉',verse:'张星只好造亭轩，年年造屋进庄田。\n埋葬不久升官职，代代为官近帝王。\n开门放水招财帛，婚姻和合福绵绵。\n田希大利仓库满，百般称意自安然。'},
翼:{luck:'凶',verse:'翼星不利造高堂，三年两载见瘟疾。\n埋葬若逢用此日，子孙必定走他乡。\n婚姻此日且不利，归家定是不相当。\n开门放水家须破，少女贪淫恋外郎。'},
轸:{luck:'大吉',verse:'轸星临水造龙宫，代代为官受敕封。\n富贵荣华增福禄，食盈库满自昌隆。\n埋葬吉星来照助，家宅安稳且无凶。\n更有为官招帝宠，婚姻龙子出龙宫。'}
};
const XIU_VARIANT={角:'“三年之内主瘟疾”，一作“三年之后主瘟癀”（异文，待纸本复核）。'};

/* ===== 二十八宿完整分类释义（据通行《二十八宿值日吉凶》歌诀整理；未明言项用通例，不臆断） ===== */
const XIU_YI={
角:{t:'角宿为东方苍龙第一宿，半吉。造作可进田财、利求名，嫁娶歌称生贵子；惟安葬、修坟大忌，须特别留意。',
 m:'歌诀称“嫁娶婚姻生贵子”，然宿性半吉，宜配合当日不将、天喜等吉神与男女命局，不可单凭宿名。',
 b:'歌诀明言“惟有埋葬不可用”，主三年之内瘟疾；起工修筑坟墓地，恐堂前立见主人亡，安葬、修坟均忌。',
 z:'造作主荣昌、外进田财及女郎，利阳宅兴造；但修坟、筑墓属大忌，不可混用。',
 q:'利于田宅、财帛、外财进益，歌诀有“外进田财”之象。',
 o:'文人及第、求名有利；忌修坟、安葬。'},
亢:{t:'亢宿为东方苍龙第二宿，凶。造作易招灾殃、田宅消磨，嫁娶、安葬皆不利，武职远行尤须防伤。',
 m:'歌诀谓“嫁娶婚姻用此日，儿孙新妇守空房”，婚姻嫁娶忌用。',
 b:'歌诀谓“埋葬若是用此日，常时灾祸主重丧”，安葬忌。',
 z:'造作主长房当灾、十日之中有殃，田地消磨、官失职，兴工修造宜避。',
 x:'歌诀有“投军定是虎狼伤”，远行、从军、涉险宜慎，防损伤。',
 q:'田财消磨、求财不利。',
 o:'官非失职、武职凶险。'},
氐:{t:'氐宿为东方苍龙第三宿，凶。主灾凶、仓库空虚，婚姻离散、安葬大凶，行船防沉没。',
 m:'歌诀谓“若是婚姻离别散，夜招浪子入房中”，嫁娶忌，主离散、招非。',
 b:'歌诀谓“埋葬不可用此日，悬绳吊颈祸重重”，安葬大忌，防自缢等凶祸。',
 z:'造作主灾凶、费尽田园仓库空，兴工宜避。',
 x:'歌诀谓“行船必定遭沉没”，水行、舟船、远行大忌。',
 q:'破财、仓库空虚，交易求财不利。',
 o:'主聋哑、子孙穷乏。'},
房:{t:'房宿为东方苍龙第四宿，大吉。造作进田宅、旺畜产，婚姻和美、安葬贵显，为上吉之宿。',
 m:'歌诀谓“嫁娶嫦娥归月殿，三年抱子主朝堂”，婚姻大吉，主早得贵子、家宅和美。',
 b:'歌诀谓“埋葬若然用此日，高官进职拜君王”，安葬吉，主荫佑、贵显。',
 z:'造作田园进、血财牛马遍山岗，招外处田宅，兴工、置产皆利。',
 q:'利于田宅、畜产、外财。',
 o:'子孙康泰、求名贵显。'},
心:{t:'心宿为东方苍龙第五宿，凶。主刑讼、官非、田宅退败，婚姻、安葬皆有凶象，三年之内多灾。',
 m:'歌诀谓“婚姻若是逢此日，子死犯亡泪满腮”，嫁娶忌。',
 b:'歌诀谓“埋葬暴卒死相从”，安葬忌，防暴卒。',
 z:'造作大为凶，更遭刑讼狱囚、将逆官非、田宅退，兴工宜避。',
 q:'田宅退败、求财不利。',
 o:'刑讼牢狱、灾祸连绵。'},
尾:{t:'尾宿为东方苍龙第六宿，大吉。主富贵福寿、进财招田，婚姻和合、安葬子孙兴，开门放水亦利。',
 m:'歌诀谓“婚姻和合贵子孙”，嫁娶吉。',
 b:'歌诀谓“若然埋葬逢此日，男清女正子孙兴”，安葬吉。',
 z:'造作得大恩，开门放水招田宅，兴工、修造、开渠皆利。',
 q:'进财进宝、招田地，求财交易吉。',
 o:'福寿康宁、代代公侯。'},
箕:{t:'箕宿为东方苍龙第七宿，大吉。主财谷丰登、田蚕牛马兴旺，修墙、安葬、开门放水俱利。',
 m:'歌诀未专言嫁娶，宿性大吉，仍宜配合当日宜嫁娶之神煞与命局。',
 b:'歌诀谓“埋葬修墙大吉利”，安葬、修坟吉。',
 z:'修墙、开门放水、兴造皆利，田蚕牛马遍山岗。',
 q:'招财谷、金银满仓，交易、农桑、畜产得利。',
 o:'福荫高官、六亲丰足。'},
斗:{t:'斗宿为北方玄武第一宿，大吉。主招财进宝、田宅兴旺、坟茔修筑得富贵，文武贵显。',
 m:'歌诀谓“男女旺财主和偕”，婚姻宜，主家和、财旺。',
 b:'歌诀谓“坟茔修筑富贵来”，安葬、修坟吉。',
 z:'田宅钱财千万进，开门放水招牛马，兴工、置产、修坟皆利。',
 q:'招财、田宅、畜产，交易求财吉。',
 o:'文武官员位鼎台，遇吉星照护无灾。'},
牛:{t:'牛宿为北方玄武第二宿，凶。主灾危、家宅不安、人口退、田蚕不利，嫁娶、开门放水皆有损。',
 m:'歌诀谓“嫁娶婚姻皆自损”，嫁娶忌。',
 z:'造作主灾危、九横三灾，家宅不安、人口退、田蚕不利，兴工宜避。',
 q:'金银财谷渐不来，求财交易不利。',
 o:'开门放水则牛猪羊马亦伤悲，畜产有损。'},
女:{t:'女宿为北方玄武第三宿，凶。主损妇、兄弟不和、疾病官非、财散离乡，安葬尤防鬼怪瘟疾。',
 m:'歌诀谓“女星造作损婆娘，兄弟相嫌似虎狼”，嫁娶、家宅宜慎。',
 b:'歌诀谓“埋葬生灾逢鬼怪，颠邪疾病更瘟疾”，安葬忌。',
 z:'造作损婆娘、为事遭官财失散，兴工宜避。',
 q:'财失散、交易不利。',
 o:'疾病、官非、离乡。'},
虚:{t:'虚宿为北方玄武第四宿，凶。主孤眠不和、内乱、灾祸伤病，开门放水防虎蛇伤人，家宅不宁。',
 m:'歌诀谓“男女孤眠不一双，内乱风声无血泪”，嫁娶忌，主不和、孤克。',
 z:'造作主凶殃，开门放水招灾祸，兴工宜避。',
 x:'歌诀有“虎咬蛇伤人卒亡”，远行、涉水、入山宜防凶险。',
 q:'破财、家破，求财不利。',
 o:'三年五载连疾病，防伤亡。'},
危:{t:'危宿为北方玄武第五宿，凶。忌造高堂，防自吊刑伤、血光、水厄；安葬主久病，远行不还乡。',
 b:'歌诀谓“埋葬若还逢此日，周年百日卧高床”，安葬忌，主久病。',
 z:'歌诀谓“危星不可造高堂，自吊遭刑见血光”，忌起高楼、兴大工。',
 x:'歌诀谓“后生出外不还乡”，远行、迁居、涉险宜慎，防水厄。',
 o:'刑杖、血光、小儿水厄。'},
室:{t:'室宿为北方玄武第六宿，大吉。主进田牛、富贵长寿、婚姻生贵儿，安葬门庭兴旺，开门放水招财帛。',
 m:'歌诀谓“和合婚姻生贵儿”，嫁娶吉。',
 b:'歌诀谓“埋葬若能逢此日，门庭兴旺福无休”，安葬吉。',
 z:'室星修造进田牛，开门放水招财帛，兴工、修造、开渠皆利。',
 q:'招财帛、田产，交易求财吉。',
 o:'寿如彭祖、代代近王侯。'},
壁:{t:'壁宿为北方玄武第七宿，大吉。主进庄田、丝蚕大熟、人口来归，婚姻生贵子，安葬招财官进。',
 m:'歌诀谓“婚姻吉利生贵子”，嫁娶吉。',
 b:'歌诀谓“埋葬招财官品进”，安葬吉。',
 z:'壁星造作进庄田，开门放水出英贤，兴工、置产、开渠利。',
 q:'丝蚕、庄田、奴婢人口，财利丰。',
 o:'出英贤、官品进。'},
奎:{t:'奎宿为西方白虎第一宿，半吉。造作可致家下荣利，但安葬主丧亡、官非瘟疾，开门放水招灾，须分事取舍。',
 b:'歌诀谓“若是埋葬阴卒死，当年定主两三丧”，安葬忌。',
 z:'造作得祯祥、家下荣利；然开门放水招灾祸，兴工须避放水、修坟。',
 x:'歌诀有“重重官事”“军令刑伤”，远行、赴任宜防官非刑伤。',
 q:'家下荣利，但须防官事牵连。',
 o:'官非、瘟疾、弃儿。'},
娄:{t:'娄宿为西方白虎第二宿，大吉。主门旺家和、外来钱财、婚姻进益，开门放水皆吉，男荣女贵。',
 m:'歌诀谓“婚姻进益生贵子”，嫁娶吉。',
 z:'娄星竖造起门庭，开门放水皆吉利，兴工、起造、开渠利。',
 q:'外来钱财百日进、玉帛金银箱满盈，交易求财吉。',
 o:'兄弟远播名、健康长寿。'},
胃:{t:'胃宿为西方白虎第三宿，大吉。主富贵喜气、婚姻齐眉、安葬临官禄，门庭吉庆、三灾不逢。',
 m:'歌诀谓“婚姻遇此家富贵，夫妇齐眉永保和”，嫁娶吉。',
 b:'歌诀谓“埋葬贵临官禄位，三灾九祸不逢他”，安葬吉。',
 z:'造作富贵荣华喜气多，兴工、置产吉。',
 q:'富贵吉庆，交易求财宜。',
 o:'官禄、儿孙拜爵。'},
昴:{t:'昴宿为西方白虎第四宿，吉小凶多。虽进田牛，然安葬主重丧官灾、婚姻主死别生离、开门放水招害，大事多忌。',
 m:'歌诀谓“婚姻不可逢此日，死别生离实可忧”，嫁娶忌。',
 b:'歌诀谓“埋葬官灾不得休，重丧二日三人死”，安葬大忌。',
 z:'虽“昴星造作进田牛”，但开门放水招灾害，兴工、开渠须慎。',
 q:'歌诀有“卖尽田园不记丘”，交易、置产不利。',
 o:'小儿早夭、官灾。'},
毕:{t:'毕宿为西方白虎第五宿，大吉。主光前裕后、田园粟钱、田蚕丰熟，婚姻福寿、安葬添官职，开门放水吉庆。',
 m:'歌诀谓“婚姻若还逢此日，生得孙儿福寿全”，嫁娶吉。',
 b:'歌诀谓“埋葬此日添官职”，安葬吉。',
 z:'买得田园有粟钱，开门放水须吉庆，兴工、置产、开渠利。',
 q:'田园、粟钱、田蚕大熟，求财交易吉。',
 o:'合家安然、福寿绵长。'},
觜:{t:'觜宿为西方白虎第六宿，凶。主徙刑伶仃、安葬卒死三丧、田宅退散、金银化尘，诸事宜避。',
 b:'歌诀谓“埋葬卒死却因此”“三丧不止”，安葬大忌。',
 z:'觜星造作主徙刑，家门田地皆退散，兴工宜避。',
 q:'仓库金银化作尘，交易、求财大破耗。',
 o:'刑伤、药毒、丧亡。'},
参:{t:'参宿为西方白虎第七宿，半吉。文章、田财、官职可取，但安葬招疾、婚姻带刑克，开门放水亦有忌，须分事。',
 m:'歌诀谓“婚姻许定相刑克，男女朝开暮落花”，嫁娶带刑克，宜慎择。',
 b:'歌诀谓“埋葬招疾丧黄沙”，安葬忌。',
 z:'参星造作旺人家、文章照曜，田财进、加官职；惟放水、安葬有忌。',
 q:'造作田财进，交易可酌。',
 o:'文章光华、官禄；婚姻刑克。'},
井:{t:'井宿为南方朱雀第一宿，吉多凶小。旺蚕田、利科名、招田宅畜产；惟安葬防惊子风疾，大事仍须择吉。',
 b:'歌诀谓“埋葬须防惊子死，忽招风疾入黄泉”，安葬须防小儿惊疾，不宜轻用。',
 z:'井星造作旺蚕田，开门放水招田宅，兴工、农桑、畜产利。',
 q:'牛马猪羊旺、儿孙有余钱，交易、农桑吉。',
 o:'金榜题名；防小儿风疾。'},
鬼:{t:'鬼宿为南方朱雀第二宿，吉小凶多。安葬虽主官禄，然起造主亡、嫁女不久、修墙伤产，凶象明显，宜慎。',
 m:'歌诀谓“嫁女夫妻不久长”，嫁娶、嫁女忌。',
 b:'歌诀谓“埋葬此日官禄至”，安葬有官禄之象，但同宿有“起造卒人亡”等凶，须配吉日。',
 z:'歌诀谓“鬼屋起造卒人亡”“修筑墙垣伤产女”，兴工、修墙忌。',
 o:'官禄与伤产、丧亡并存。'},
柳:{t:'柳宿为南方朱雀第三宿，凶。主官非、瘟疾、田园退尽、残疾刑杖，婚姻亦有淫逸不和之象。',
 m:'歌诀谓“妇人随客走盘晚”，婚姻、嫁娶宜慎，主不和、不贞之讥。',
 b:'歌诀谓“埋葬瘟疾多病死”，安葬忌。',
 z:'柳星造作主遭官，田园退尽，开门放水遭聋瞎，兴工宜避。',
 q:'田园退尽、求财不利。',
 o:'刑杖、聋瞎驼背、官非。'},
星:{t:'星宿为南方朱雀第四宿，半吉。宜造新房、进职加官；忌安葬、放水开沟，婚姻主生离、女人亡，须分事。',
 m:'歌诀谓“生离死别无人恋，自要归休别嫁郎”，嫁娶带离克，宜慎。',
 b:'歌诀谓“不可埋葬并放水”，安葬忌。',
 z:'星宿只好造新房、进职加官近帝王；忌放水、开沟。',
 o:'凶星临位女人亡、小儿夭寿。'},
张:{t:'张宿为南方朱雀第五宿，大吉。宜造亭轩屋宇、招财帛，婚姻和合、安葬升官职，仓库满、百事称意。',
 m:'歌诀谓“婚姻和合福绵绵”，嫁娶吉。',
 b:'歌诀谓“埋葬不久升官职”，安葬吉。',
 z:'张星只好造亭轩，年年造屋进庄田，开门放水招财帛，兴工吉。',
 q:'招财帛、仓库满、大利，交易求财吉。',
 o:'代代为官、百般称意。'},
翼:{t:'翼宿为南方朱雀第六宿，凶。不利造高堂、主瘟疾，安葬主子孙他乡，婚姻不利、开门放水家破。',
 m:'歌诀谓“婚姻此日且不利，归家定是不相当”，嫁娶忌。',
 b:'歌诀谓“埋葬若逢用此日，子孙必定走他乡”，安葬忌。',
 z:'翼星不利造高堂，开门放水家须破，兴工宜避。',
 x:'歌诀有“子孙必定走他乡”，远行、迁居宜慎。',
 o:'瘟疾、少女贪淫、家破。'},
轸:{t:'轸宿为南方朱雀第七宿，大吉。临水造屋、富贵福禄，安葬吉星照助、家宅安稳，婚姻主龙子、为官受封。',
 m:'歌诀谓“婚姻龙子出龙宫”，嫁娶吉，主贵子。',
 b:'歌诀谓“埋葬吉星来照助，家宅安稳且无凶”，安葬吉。',
 z:'轸星临水造龙宫，富贵荣华增福禄，兴工、临水营建利。',
 q:'食盈库满、福禄增，交易求财吉。',
 o:'代代为官受敕封、招帝宠。'}
};
/* 未在歌诀中明言的事项，按宿性给通行参考（明确标注“通例”，不冒充歌诀原文） */
function xiuGeneric(k,luck){
  const good=(luck==='大吉'||luck==='吉');
  const bad=(luck==='凶');
  const mix=!good&&!bad;
  if(k==='m'){
    if(good)return '通例：吉宿值日，嫁娶、订婚可酌，仍须合当日宜嫁娶、不将、天喜等神煞及男女命局。';
    if(bad)return '通例：凶宿不宜嫁娶、订婚；如不得已，须另择吉日吉时并合命局，不可仅凭宿名。';
    return '通例：宿性吉凶相杂，嫁娶宜慎择吉日吉时、配合命局，不可仅凭宿名。';
  }
  if(k==='b'){
    if(good)return '通例：吉宿安葬、修坟可酌，仍须避重丧、岁破、三煞及当日冲克。';
    if(bad)return '通例：凶宿忌安葬、动土修坟，恐招灾病；须另择吉日。';
    return '通例：宿性吉凶相杂，安葬、修坟宜择吉日并避凶煞，不可仅凭宿名。';
  }
  if(k==='z'){
    if(good)return '通例：吉宿修造、动土、竖造可酌，仍须避土符、岁破、三煞等。';
    if(bad)return '通例：凶宿忌兴工修造、动土，恐损人口、退田宅；宜另择吉日。';
    return '通例：宿性吉凶相杂，修造动土宜择吉日吉时，不可仅凭宿名。';
  }
  if(k==='x'){
    if(good)return '通例：吉宿值日，远行、出行可酌，仍须避日冲、三煞与凶时。';
    if(bad)return '通例：凶宿不宜远行、涉水、赴险；如必须出行，宜择吉日吉时并防意外。';
    return '通例：宿性吉凶相杂，出行宜择吉时、避冲煞，不可仅凭宿名。';
  }
  if(k==='j'){
    if(good)return '通例：吉宿值日，祭祀、祈福、谢神可酌，仍须避当日凶煞、冲克与忌日。';
    if(bad)return '通例：凶宿不宜擅行祭祀、祈福等大事；如必须，宜另择吉日吉时并依礼而行。';
    return '通例：宿性吉凶相杂，祭祀宜择吉时、避凶煞，不可仅凭宿名。';
  }
  if(k==='q'){
    if(good)return '通例：吉宿利于交易、求财、开市，仍须配合当日宜项、干支与冲克。';
    if(bad)return '通例：凶宿不利交易、求财、开市，易有损耗，宜缓。';
    return '通例：宿性吉凶相杂，交易求财宜择吉日、审慎为之。';
  }
  return '本宿歌诀未专列此项，宜结合当日干支、神煞与所择事项酌定，不凭宿名独断。';
}
function xiuYiHtml(ch,luck){
  const y=XIU_YI[ch];
  if(!y)return '';
  const labs=[['m','婚姻'],['b','安葬'],['z','修造'],['x','出行'],['j','祭祀'],['q','交易·求财'],['o','其他']];
  let rows='';
  labs.forEach(function(pair){
    const k=pair[0],name=pair[1];
    let v=y[k];
    if(!v)v=xiuGeneric(k,luck);
    rows+='<div style="display:flex;gap:8px;padding:5px 0;border-bottom:1px dashed #e0c98a;font-size:14px;line-height:1.85">'
      +'<span style="flex:0 0 66px;color:#8a5a12;font-weight:700">'+name+'</span>'
      +'<span style="flex:1;color:#3a2a10">'+v+'</span></div>';
  });
  return '<div style="margin:10px 0 4px;font-weight:700;color:#7a4e0e;font-size:15px">完整释义（据通行《二十八宿值日吉凶》歌诀整理）</div>'
    +'<div style="margin:4px 0 8px;padding:8px 10px;background:rgba(255,250,235,.75);border-radius:8px;color:#5a3d10;font-size:14px;line-height:1.85">'+(y.t||'')+'</div>'
    +'<div style="border:1px solid #d9b95a;border-radius:10px;padding:4px 10px 6px;background:rgba(255,252,240,.6)">'+rows+'</div>'
    +'<div class="xs-note" style="margin-top:6px">注：标“通例”者为按宿性吉凶的通行参考，非本宿歌诀原文；歌诀未明言的事项不臆断，仍须结合当日干支、神煞与所择事项。</div>';
}
/* 相邻同宿值日：直接用现有日历 DATA 逐日匹配，不手写日期 */
function xiuOccur(ch,ds){
  if(typeof byDate==='undefined'||typeof DATA==='undefined'||!ds||byDate[ds]==null)return null;
  const i=byDate[ds];
  const norm=function(k){const p=String(DATA[k][8]||'').split('·');return (p[0]||'').replace('宿','');};
  const curMatch=norm(i)===ch;
  let prev=null,next=null;
  for(let k=i-1;k>=0;k--){if(norm(k)===ch){prev=k;break;}}
  for(let k=i+1;k<DATA.length;k++){if(norm(k)===ch){next=k;break;}}
  return {i:i,curMatch:curMatch,prev:prev,next:next,
    gapP:prev==null?null:i-prev,
    gapN:next==null?null:next-i,
    span:(prev!=null&&next!=null)?next-prev:null};
}
function xiuBrief(k){
  const r=DATA[k];
  return {ds:r[0],wd:(typeof wdOf==='function'?wdOf(r[0]):''),lun:r[3],gz:String(r[14]||'').replace(/\s+/g,' ')};
}
function xiuTimeHtml(ch,ds){
  const useDs=ds||(typeof CUR_DAY!=='undefined'?CUR_DAY:null);
  let cur=null;
  if(useDs&&typeof byDate!=='undefined'&&byDate[useDs]!=null){cur=xiuBrief(byDate[useDs]);}
  const occ=xiuOccur(ch,useDs);
  const rng=(typeof DATA!=='undefined'&&DATA&&DATA.length)?(DATA[0][0]+'—'+DATA[DATA.length-1][0]):'现有日历范围';
  const cell=function(b,label,dist,nonCur){
    const lab=nonCur?('<span class="xt-lab" style="color:#a5321c">'+label+'</span>'):('<span class="xt-lab" style="color:#8a5a12">'+label+'</span>');
    if(!b)return '<tr'+(nonCur?' style="background:rgba(165,50,28,.06)"':'')+'><td style="padding:6px 5px">'+lab+'</td><td colspan="4" style="padding:6px 5px;color:#a5321c">现有日历范围内未检索到同宿值日（待核）</td></tr>';
    return '<tr'+(nonCur?' style="background:rgba(165,50,28,.06)"':'')+'><td style="padding:6px 5px">'+lab+'</td>'
      +'<td style="padding:6px 5px">'+b.ds+'<br><span style="color:#8a6a2a;font-size:11.5px">'+b.wd+'</span></td>'
      +'<td style="padding:6px 5px">'+b.lun+'</td>'
      +'<td style="padding:6px 5px">'+b.gz+'</td>'
      +'<td style="padding:6px 5px">'+dist+'</td></tr>';
  };
  let cycle;
  if(!occ){
    cycle='二十八宿按日顺次轮转，同一宿通常每 28 日值日一次。因当前日期或日历范围不足，相邻值日未能完整推算（待核）。';
  }else if(occ.curMatch){
    if(occ.gapP===28&&occ.gapN===28){
      cycle='二十八宿按日顺次轮转，同一宿通常每 28 日值日一次。按现有日历实测，前、后相邻值日均相隔 28 日。';
    }else{
      cycle='二十八宿按日顺次轮转，同一宿通常每 28 日值日一次。按现有日历实测，前、后相邻值日间隔为前 '+occ.gapP+' 日、后 '+occ.gapN+' 日，与固定 28 日不符，可能因历表宿度口径或置闰差异，待纸本复核。';
    }
  }else{
    if(occ.span===28){
      cycle='所选日并非本宿值日。二十八宿按日顺次轮转，同一宿通常每 28 日值日一次；按现有日历实测，前后两次本宿值日相隔 28 日。';
    }else if(occ.span!=null){
      cycle='所选日并非本宿值日。前后两次本宿值日相隔 '+occ.span+' 日，与固定 28 日不符，可能因历表宿度口径或置闰差异，待纸本复核。';
    }else{
      cycle='所选日并非本宿值日，且日历范围内未能同时取得前后两次本宿值日（待核）。';
    }
  }
  const head='<tr style="background:#f0dfa6;color:#5a3d10">'
    +'<th>次序</th><th>公历·星期</th>'
    +'<th>农历</th><th>干支</th>'
    +'<th>间隔</th></tr>';
  let rows;
  if(occ&&occ.curMatch){
    rows=cell(occ.prev!=null?xiuBrief(occ.prev):null,'前一次',occ.gapP!=null?('前 '+occ.gapP+' 日'):'—')
      +cell(cur,'当日','今日')
      +cell(occ.next!=null?xiuBrief(occ.next):null,'后一次',occ.gapN!=null?('后 '+occ.gapN+' 日'):'—');
  }else{
    rows=cell(occ&&occ.prev!=null?xiuBrief(occ.prev):null,'前一次（已过）',occ&&occ.gapP!=null?('距所选日 '+occ.gapP+' 日'):'—')
      +cell(cur,'所选日（非本宿）','非本宿值日',true)
      +cell(occ&&occ.next!=null?xiuBrief(occ.next):null,'后一次（将到）',occ&&occ.gapN!=null?('距所选日 '+occ.gapN+' 日'):'—');
  }
  const curLine=cur?('公历：'+cur.ds+'　'+cur.wd+'<br>农历：'+cur.lun+'<br>干支：'+cur.gz):'未取得当前所选日期（请在日历中选择日期后再查看）。';
  return '<div style="margin:10px 0 4px;font-weight:700;color:#7a4e0e;font-size:15px">值日时间与相邻值日</div>'
    +'<div style="padding:8px 10px;background:rgba(255,250,235,.75);border-radius:8px;font-size:14px;line-height:1.9;color:#3a2a10">'+curLine+'</div>'
    +'<div class="xs-note" style="margin:6px 0">周期说明：'+cycle+'</div>'
    +'<div class="xiu-time-wrap"><table class="xiu-time-table"><colgroup><col style="width:16%"><col style="width:27%"><col style="width:15%"><col style="width:26%"><col style="width:16%"></colgroup>'+head+rows+'</table></div>'
    +'<div class="xs-note" style="margin-top:6px">相邻日期由现有日历 DATA 逐日匹配同宿名推算，未手写猜测；若所选日期超出现有日历（'+rng+'）范围或缺少锚点，标注“待核”。七元甲子（七曜配日）的独立起算锚点当前未提供，暂不臆推，待接入七元表后补算。</div>';
}
function openXingSu(nineStr,zsStr,ds){
  let starHtml='';
  const m=(nineStr||'').match(/日([一二三四五六七八九])/);
  if(m&&XING9[m[1]]){
    const x=XING9[m[1]];
    starHtml='<div class="xs-sec"><div class="xs-h">九星：'+m[1]+'白-'+x.name+'星（'+x.wx+'）-'+x.luck+'</div><div class="xs-verse">'+x.verse+'</div></div>';
  }
  let xiuHtml='';
  if(zsStr){
    const p=zsStr.split('·');
    const ch=(p[0]||'').replace('宿','');
    const x=XIU28[ch];
    const yao=(x&&x.yao)||XIU_YAO[ch]||'';
    let full=p[1]||ch;
    if(full===ch&&yao)full=ch+yao;
    const luck=(x&&x.luck)||p[2]||'';
    const shen=(x&&x.shen)||XIU_SHEN[ch]||'';
    if(x){
      const qy=(yao||'').charAt(0);
      const wx=qy==='日'?'火（太阳）':qy==='月'?'水（太阴）':qy;
      const variant=XIU_VARIANT[ch]||'';
      const yiHtml=xiuYiHtml(ch,luck);
      const timeHtml=xiuTimeHtml(ch,ds);
      xiuHtml='<div class="xs-sec"><div class="xs-h">宿名：'+full+'-'+luck+'（'+(XIU_QUAD[ch]||'')+'）</div>'
        +'<div class="xs-shen">七曜：'+qy+'　五行：'+wx+(shen?'　星神：'+shen:'')+'</div>'
        +'<div class="xs-verse">'+x.verse+'</div>'
        +yiHtml
        +timeHtml
        +(x.img?'<img class="xs-img" src="'+x.img+'" alt="'+full+'星像">':'')
        +(x.note?'<div class="xs-note">旧注：'+x.note+'</div>':'')
        +(variant?'<div class="xs-note">校记：'+variant+'</div>':'')+'</div>';
    }else{
      xiuHtml='<div class="xs-sec"><div class="xs-h">宿名：'+zsStr+'</div></div>';
    }
  }
  if(!starHtml&&!xiuHtml)return;
  let mask=document.getElementById('xsMask');
  if(!mask){
    mask=document.createElement('div');mask.id='xsMask';mask.className='xs-mask';
    mask.innerHTML='<div class="xs-box" role="dialog" aria-modal="true"><div class="xs-title">是日星宿宜忌</div><div id="xsBody"></div><button class="xs-close" type="button">关 闭</button></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click',function(e){if(e.target===mask||e.target.classList.contains('xs-close'))mask.classList.remove('show');});
  }
  document.getElementById('xsBody').innerHTML=starHtml+xiuHtml;
  mask.classList.add('show');
}
document.addEventListener('click',function(e){
  const t=e.target.closest('.xs-link');
  if(t)openXingSu(t.dataset.nine||'',t.dataset.zs||'',t.dataset.ds||'');
});

function openJfModal(){
  const jf=window.__CUR_JF; if(!jf)return;
  let mask=document.getElementById('jfMask');
  if(!mask){
    mask=document.createElement('div');mask.id='jfMask';mask.className='xs-mask';
    mask.innerHTML='<div class="xs-box" role="dialog" aria-modal="true"><div class="xs-title">日九星吉凶断 · 金符九星</div><div id="jfBody"></div><button class="xs-close" type="button">关 闭</button></div>';
    document.body.appendChild(mask);
    mask.addEventListener('click',function(e){if(e.target===mask||e.target.classList.contains('xs-close'))mask.classList.remove('show');});
  }
  const grpName={1:'四孟（正四七十）',2:'四仲（二五八冬）',3:'四季（三六九腊）'}[jf.grp]||'—';
  const goodSet=['煞贡','直星','人专'];
  let rows='';
  JF_STAR_ORDER.forEach(k=>{
    const d=JF_DETAIL[k]||{};
    const isCycle=(k===jf.cycle);
    const isGood=goodSet.indexOf(k)>=0&&!!jf.good[k];
    const active=isCycle||isGood;
    const good=goodSet.indexOf(k)>=0;
    const lv=d.lv||(good?'吉':'凶');
    let tag='';
    if(isCycle&&isGood)tag='<span class="jf-tag jf-tag-g">本日值日·吉表命中</span>';
    else if(isCycle)tag='<span class="jf-tag jf-tag-w">本日值日</span>';
    else if(isGood)tag='<span class="jf-tag jf-tag-g">吉表命中</span>';
    const border=active?(good?'#2e7d5b':'#b07a1e'):'#e3d3a8';
    const bg=active?(good?'#eef8f1':'#fff7e6'):'rgba(255,255,255,.45)';
    rows+='<div class="jf-card" style="border-color:'+border+';background:'+bg+'">'
      +'<div class="jf-head"><b>'+k+'</b><span class="jf-lv '+(good?'jf-g':'jf-b')+'">'+lv+'</span>'+tag+'</div>'
      +'<div class="kv"><span>适用事项</span><span>'+(d.use||'—')+'</span></div>'
      +'<div class="kv"><span>应验时间</span><span>'+(d.time||'—')+'</span></div>'
      +'<div class="xs-verse jf-text">'+(d.text||'原文待补。')+'</div>'
      +'</div>';
  });
  const goodHit=goodSet.filter(k=>jf.good[k]).join('、')||'无';
  document.getElementById('jfBody').innerHTML=
    '<div class="xs-sec"><div class="xs-h">农历月：'+grpName+'　值日九星：'+(jf.cycle||'—')+'</div>'
    +'<div class="xs-shen">三吉命中：'+goodHit+'</div>'
    +(jf.conflict?'<div class="xs-note">注：吉表与循环推算在该日存在差异，已按您提供的吉表优先；季月己丑、辛卯、庚申、己亥等干支待纸本《金符经》复核。</div>':'')
    +rows
    +'<div class="xs-note jf-zong">总断：惟煞贡、直星、人专三星能解诸凶，百事大吉；但不能解金神七煞。</div>'
    +'<div class="xs-note">说明：妖星、惑星、禾刀、卜木、角己、立早为六凶，值日命中时入当日凶神栏；煞贡、直星、人专为三吉，入吉神栏。完整九项断语均在本表。古籍旧俗表述照录，仅作民俗参考，不作现代评价。</div></div>';
  mask.classList.add('show');
}
document.addEventListener('click',function(e){
  if(e.target.closest('[data-jf]'))openJfModal();
});

/* 次日节气名（复用 DATA/byDate，不另造历法） */
function nextJieqiName(date){
  try{
    const nd=new Date(date+'T00:00:00Z');nd.setUTCDate(nd.getUTCDate()+1);
    const nds=nd.toISOString().slice(0,10);
    const ni=(typeof byDate!=='undefined')?byDate[nds]:null;
    return ni!=null?String(DATA[ni][4]||'').trim():'';
  }catch(e){return '';}
}
/* 四绝＝次日为立春/立夏/立秋/立冬（四立前一日）；四离＝二分二至前一日（仅识别，未给断语不展示） */
function isSiJue(date){return ['立春','立夏','立秋','立冬'].indexOf(nextJieqiName(date))>=0;}
function isSiLi(date){return ['春分','秋分','夏至','冬至'].indexOf(nextJieqiName(date))>=0;}

/* 宜栏强禁忌提示（用户2026-12-25确认）：
   四绝＝次日为立春/立夏/立秋/立冬；岁破＝日冲太岁（复用 DATA 岁破字段）。
   四离单独命中暂无用户确认文案，不臆造；若四离四绝同现，仍只显示四绝文案。 */
function dayStrongYiWarn(date,suipo){
  const out=[];
  if(isSiJue(date))out.push('日值四绝，宜事不取。');
  if(suipo)out.push('日值岁破，大事不宜。');
  return out;
}

function renderHuang(ds){
 const i=byDate[ds]; if(i==null){hlRenderBase(ds);return;}
 const d=DATA[i], gi=godInfo(d), hlC=CITIES[hlCityIdx]||CITIES[0], sun=sunTimes(ds,hlC[1],hlC[2]), mo=moonInfo(d[3],ds,hlC[1],hlC[2]);
 const [date,yn,sx,lun,jq,jc,zs,hd,su,nine,wdir,san,suipo,wu,bazi,rz,yi,ji,chong,dz,tg,sj,sxBad,nayin,peng,hou,roku,lu]=d;
 const gz=bazi.split(' ')[2];
 const wd=wdOf(ds);
 const sanShort=san.split('｜')[0]||san;
 /* 日值生冲：生取日干长生宫，冲天比地冲/天克地冲之年命干支 */
 const daySheng=shengPillar(tg);
 const dayChongArr=chongPillarsOf(tg,(dz+6)%12);
 const dayVal=gz+'日值：生'+daySheng+'日辰。冲：'+(dayChongArr.length?dayChongArr.map(o=>o.gz).join('！')+'！':'—')+ZOO[(dz+6)%12]+'年生人大事勿用！';
 $('#hlDetail').innerHTML=`
  <div class="hl-top">
    <div class="ymd">${date.slice(0,4)}年${Number(date.slice(5,7))}月${Number(date.slice(8,10))}日</div>
    <div class="wd">${wd}${jq?'　'+jq:''}</div>
    <div class="lun">农历${lun}　${yn}年（${sx}）<br>${bazi.split(' ').join('　')}　${jc}</div>
    <div class="hou">本日物候：${hou}</div>
  </div>
  <div class="hl-body">
    <div class="hl-line"><span class="red">岁煞</span>：${sanShort.replace(/^年/,'岁煞')}</div>
    <div class="hl-line"><b>${dayVal}</b></div>
    ${chongLines(tg,dz)}
    <div class="hl-line"><span class="red">日时相冲</span>：${ZHI[(dz+6)%12]}时冲${ZOO[dz]}（${ZHI[dz]}日冲${ZHI[(dz+6)%12]}${ZOO[(dz+6)%12]}）</div>
    <div class="hl-line">九星：<b class="xs-link" data-nine="${nine}">${nine}</b></div>
    <div class="hl-line">宿名：<b class="xs-link" data-ds="${ds}" data-zs="${su}" title="查看星宿解义">${su}</b>　六曜：<b>${roku}</b></div>
    <div class="hl-line">值神：<b>${zs}</b>（<span class="${hd?'hd-yes':'hd-no'}">${hd?'黄道':'黑道'}</span>）　五行：<b>${nayin}</b></div>
    <div class="hl-line hl-yg">${ygHit(lun)?'杨公忌日：<b>'+ygHit(lun)+'</b>　忌起造兴工、嫁娶出行、开张入宅':'<span class="yg-none">杨公忌日：否</span>　'+ygMonHint(lun)}</div>
    <div class="hl-line">彭祖百忌：<b>${peng}</b></div>
    <div class="hl-line hl-dg">董公择日：${dgDaily(ds,gz,jc)}</div>
    <div class="hl-yiji">
      <div class="box yi"><h4>宜</h4>${dayStrongYiWarn(ds,suipo).map(t=>'<div class="yi-warn">'+t+'</div>').join('')}${yi}</div>
      <div class="box ji"><h4>忌</h4>${ji}</div>
    </div>
    <div class="service-note hlWeatherNote" hidden></div><div class="hl-sun">
      <div class="city">城市：<select id="hlCity">${CITIES.map((c,k)=>`<option value="${k}" ${k===hlCityIdx?'selected':''}>${c[0]}</option>`).join('')}</select><span id="hlCoord"></span></div>
      <div>◇天亮：${fmtHM(sun.dawn)}</div><div>◇天黑：${fmtHM(sun.dusk)}</div>
      <div>◇日出：${fmtHM(sun.sunrise)}</div><div>◇日落：${fmtHM(sun.sunset)}</div>
      <div>◇日中：${fmtHM(sun.noon)}</div><div>◇昼长：${sun.len?Math.floor(sun.len/60)+'时'+Math.round(sun.len%60)+'分':'--'}</div>
    </div>
    <div class="hl-moon"><div><div class="ph">月相（农历估算）：${mo.name}</div><div class="times">月出：${fmtHM(mo.rise)}<br>月落：${fmtHM(mo.set)}</div></div><div style="font-size:42px">🌙</div></div>
    <div class="hl-gods">
      <div class="hl-godbox g"><h5>吉神（${gi.goodAll.length}位）</h5><div class="chips">${gi.goodAll.length?gi.goodAll.map(v=>hlGodChip(v,true)).join(''):'<span class="gd">本日无命中吉神</span>'}</div></div>
      <div class="hl-godbox x"><h5>凶神（${gi.badAll.length}位）</h5><div class="chips">${gi.badAll.length?gi.badAll.map(v=>hlGodChip(v,false)).join(''):'<span class="gd">本日无命中凶神</span>'}</div></div>
    </div>
    <div class="hl-line" style="margin-top:10px">喜神：<b>${gi.pos[0][1]}</b>　福神：<b>${gi.pos[2][1]}</b>　财神：<b>${gi.pos[1][1]}</b>　阳贵：<b>${gi.pos[3][1]}</b>　阴贵：<b>${gi.pos[4][1]}</b>　胎神：<b>${gi.pos[5][1]}</b></div>
    <div class="hl-line hl-cx">${cxDayWarn(lun)?'出行方向：<b>'+evEsc(lun)+'</b>　'+cxDayWarn(lun):'<span class="yg-none">出行方向：本日不忌</span>'}</div>
  </div>`;
 const citySel=$('#hlCity');
 if(citySel){citySel.onchange=()=>{hlCityIdx=Number(citySel.value);setRecord('place',hlCityIdx);loadStoredWeather();renderHuang(ds);drawHuangCal();};}
 $('#hlCoord').textContent=hlC[0]+'　东经 '+hlC[2].toFixed(2)+'°　北纬 '+hlC[1].toFixed(2)+'°';
 const hh=$('#hlHours'); hh.dataset.ds=ds; hh.dataset.tg=tg; hh.dataset.dz=dz; hh.dataset.dayStar=dayBaiNum(nine);
 paintHlHours();
 ensureHlHourly(ds);markStoredWeather();
 const NIX=nowInfo();
 const ny=NIX.ds===ds?('　<span class="hl-nowline" id="hlNowLine">现在 '+NIX.hms+'　'+ZHI[NIX.hi]+'时　'+GAN[(tg*2+NIX.hi)%10]+ZHI[NIX.hi]+'时</span>'):'';
 $('#hlLu').innerHTML=`是日命禄：<b>${lu}禄</b>（${gz}日）　时辰黄黑道以日支起青龙顺排；日出日落为近似天文计算，仅供参考。${ny}`;
 if(typeof histRender==='function'){ histRender(ds); }
 if(typeof renderBurial==='function'){ renderBurial(ds); }
}

/* 只重画十二时辰卡（不触碰页面其他内容，避免滚动跳动） */
/* 逐时辰天气：符号＋度数。按黄历所选城市与日期取 Open-Meteo 逐小时（未来预报/历史归档） */
let __hlHourReq={};
function hlHourWx(ds,hi){
  try{
    const c=CITIES[hlCityIdx]||CITIES[0]; if(!c)return '';
    const key=c[1].toFixed(2)+','+c[2].toFixed(2);
    const day=window.__hlHourCache&&window.__hlHourCache[key]&&window.__hlHourCache[key][ds];
    if(!day)return '';
    const o=day[hi*2]; /* 子取0点、丑取2点……亥取22点（时辰中点） */
    if(!o||o.t==null)return '';
    const ic=(typeof WMO_ICON!=='undefined'&&WMO_ICON[o.c])||'🌡️';
    return '<span class="hw" title="天气缓存">'+ic+' '+Math.round(o.t)+'°</span>';
  }catch(e){return '';}
}
function ensureHlHourly(ds){
 const city=CITIES[hlCityIdx]; if(!city)return;
 const k=city[1].toFixed(2)+','+city[2].toFixed(2);
 window.__hlHourCache=window.__hlHourCache||{};
 if(!window.__hlHourCache[k])window.__hlHourCache[k]=getRecord('hours:'+city[0])||{};
}
/* 黄历十二时辰卡（三栏分组，每卡列生·冲） */
function hlHourCard(tg,dz,hi,NI,ds,dayStar){
  const hgi=(tg*2+hi)%10, gz=GAN[hgi]+ZHI[hi];
  const so=shenOf(dz,hi), s=so.s, good=so.good;
  const isClash=hi===((dz+6)%12), isNow=(ds===NI.ds&&hi===NI.hi);
  const sc=hourShengChong(tg,hgi,hi);
  const chongTxt=sc.chong.length?sc.chong.map(o=>'<b class="cz">'+o.gz+'</b>').join('！')+'！':'无明显冲柱';
  const hz=ZHI[hi], span=HOURS[hi][1];
  const bai=BAI_NAME[hourBai(Number(dayStar)||1,hi)];
  const kh=keKekHtml(hz,'col');
  return '<div class="hl-hour '+(good?'good':'bad')+(isClash?' clash':'')+(isNow?' now':'')+'">'
    +'<div class="lh">'
    +'<div class="z">'+gz+'时'+(isNow?'<span class="now-badge" id="hlNowClock">现在 '+NI.hms+'</span>':'')+'</div>'
    +'<div class="hzn-inline">'+span+'点</div>'
    +'<div class="bai">'+bai+hlHourWx(ds,hi)+'</div><div class="s">'+s+'</div>'
    +'<div class="ch"><span class="ch-lab">冲：</span>'+chongTxt+'</div>'
    +'<div class="wx">'+sc.zoo+'年生人大事勿用'+(isClash?' · 日时相冲':'')+'！</div>'
    +'</div>'+kh+'</div>';
}
function paintHlHours(){
 const hh=$('#hlHours'); if(!hh.dataset.ds) return;
 const ds=hh.dataset.ds, tg=Number(hh.dataset.tg), dz=Number(hh.dataset.dz), dayStar=Number(hh.dataset.dayStar)||1, NI=nowInfo();
 const groups=[[0,1,2,3],[4,5,6,7],[8,9,10,11]];
 const gl=['子 · 丑 · 寅 · 卯','辰 · 巳 · 午 · 未','申 · 酉 · 戌 · 亥'];
 let f=groups.map((g,gi)=>{
  const cards=g.map(hi=>hlHourCard(tg,dz,hi,NI,ds,dayStar)).join('');
  return '<div class="hour-group"><div class="ghrs">'+cards+'</div></div>';
 }).join('');
 hh.innerHTML=f;
}
/* 现在时辰：每秒刷新分秒 */
if(!window.__hlClockTimer){ window.__hlClockTimer=setInterval(function(){
  const n=nowInfo();
  const c=document.getElementById('hlNowClock'); if(c) c.textContent='现在 '+n.hms;
  const l=document.getElementById('hlNowLine'); if(l) l.textContent=l.textContent.replace(/现在 \d{2}:\d{2}:\d{2}/,'现在 '+n.hms);
},1000); }
function paintDayHours(){
 const box=$('#hrs'); if(!box.dataset.ds) return;
 const ds=box.dataset.ds, tg=Number(box.dataset.tg), dz=Number(box.dataset.dz), NI=nowInfo();
 const dayStar=dayBaiNum((DATA[byDate[ds]]||[])[9]||'');
 let f='';
 HOURS.forEach(([hz,span],hi)=>{
  const hgi=(tg*2+hi)%10, gz=GAN[hgi]+ZHI[hi];
  const so=shenOf(dz,hi), s=so.s, good=so.good;
  const isClash=hi===((dz+6)%12), isNow=(ds===NI.ds&&hi===NI.hi);
  const sc=hourShengChong(tg,hgi,hi);
  const chongTxt=sc.chong.length?sc.chong.map(o=>o.gz).join('！')+'！':'无明显冲柱';
  const bai=BAI_NAME[hourBai(dayStar,hi)];
  const kh=keKekHtml(hz);
  f+='<div class="hr '+(good?'good':'bad')+(isClash?' clash':'')+(isNow?' now':'')+'">'
    +'<div class="n">'+gz+'时'+(isNow?'<span class="now-badge">现在</span>':'')+'</div>'
    +'<div class="s">'+hz+'时 '+span+'点</div><div class="bai">'+bai+'</div><div class="g">'+s+(good?' 吉':' 凶')+'</div>'
    +'<div class="ch"><span class="ch-lab">冲：</span>'+chongTxt+'　'+sc.zoo+'年生人大事勿用'+(isClash?' · 日时相冲':'')+'！</div>'+kh+'</div>';
 });
 box.innerHTML=f;
}

/* ---------- 查日 ---------- */
function renderDay(ds){

  const i=byDate[ds];
  if(i==null){toast('本表只收 2026—2100 年');return;}
  CUR_DAY=ds; $('#jump').value=ds; calY=+ds.slice(0,4); calM=+ds.slice(5,7);
  const d=DATA[i];
  const [date,yn,sx,lun,jq,jc,zs,hd,su,nine,wdir,san,suipo,wu,bazi,rz,yi,ji,chong,dz,tg,shenJi,shenXiong]=d;
  const gi=godInfo(d);

  hero.innerHTML='';
  hero.append(el('div','datebar',
    '<span class="gd">'+date+'　'+wdOf(date)+(jq?'　节气：'+jq:'')+'</span>'));
  hero.append(el('div','gbig','农历<i>'+lun+'</i>　'+yn+'年（'+sx+'）'));
  hero.append(el('div','lunbar','干支：<b>'+bazi.split(' ').join('　')+'</b>　日主：<b>'+rz+'</b>'));
  const bd=el('div','badges');
  bd.append(el('span','badge '+(hd?'h':'b'),'值神 '+zs+'（<span class="'+(hd?'hd-yes':'hd-no')+'">'+(hd?'黄道':'黑道')+'</span>）'));
  bd.append(el('span','badge ji',jc));
  const _xb=el('span','badge xs-link',xiuNorm(su));
  _xb.dataset.zs=su;_xb.dataset.ds=ds;_xb.title='点击查看宿名、七曜五行、星神、吉凶、歌诀与星象图';
  bd.append(_xb);
  bd.append(el('span','badge',hd?'吉日':'平日'));
  if(suipo) bd.append(el('span','badge w','岁破'));
  if(wu) bd.append(el('span','badge w','五黄日'));
  if(san.indexOf('犯年')>-1||san.indexOf('犯月')>-1) bd.append(el('span','badge w','犯三煞'));
  if(gi.good.length) bd.append(el('span','badge h','吉星 '+gi.good.slice(0,3).join('、')));
  if(gi.bad.length) bd.append(el('span','badge w','凶煞 '+gi.bad.slice(0,3).join('、')));
  hero.append(bd);
  hero.append(el('div','gd','九星：'+nine+'　　五黄方位：'+wdir+'　　日冲：'+chongDetail(tg,dz).zheng));
  hero.append(el('div','gd','冲柱：'+chongPillars(tg,dz).map(o=>o.gz+'（'+o.kind+'）').join('、')));
  hero.append(el('div','gd','旁冲：'+chongDetail(tg,dz).pang+'　　生年忌：属'+ZOO[chongDetail(tg,dz).zn]+'年生人，大事勿用'));

  yiji.innerHTML='';
  const y=el('div','yi'); y.append(el('h4',null,'宜'));
  dayStrongYiWarn(date,suipo).forEach(t=>y.append(el('div','yi-warn',t)));
  y.append(chips(yi));
  const j=el('div','ji'); j.append(el('h4',null,'忌')); j.append(chips(ji));
  yiji.append(y,j);

  hrs.dataset.ds=ds; hrs.dataset.tg=tg; hrs.dataset.dz=dz;
  paintDayHours();

  detail.innerHTML='';
  const b0=el('div','panel block'); b0.append(el('h3',null,'每日吉神方位（按日干）'));
  const pg=el('div','chipwrap');
  gi.pos.forEach(([k,v])=>{const c=el('span','chip',k+' '+v); c.style.background='#eef6f0';c.style.color='#1f6b4f';pg.append(c);});
  b0.append(pg);
  window.__CUR_JF=gi.jf; window.__CUR_LM=gi.lm;
  const bg=el('div','panel block'); bg.append(el('h3',null,'当日吉神（固定次序）'));
  const ggrid=el('div','chipwrap');
  if(!gi.goodAll.length)ggrid.append(el('span','gd','本日无命中吉神'));
  gi.goodAll.forEach(v=>{
    const c=el('span','chip',v);c.style.background='#e5f4e9';c.style.color='#1f6b4f';
    if(['煞贡','直星','人专'].some(k=>v===k||v.indexOf(k+'·')===0)){c.dataset.jf='1';c.style.cursor='pointer';c.title='点击查看金符九星完整断语';}
    else if(v==='天宝'||v==='天保'||v==='天宝偷修'){
      c.dataset.tb=v;c.style.cursor='pointer';c.title='点击查看'+v+'起例、宜忌、原文与出处';
      if(v==='天保')c.textContent='天保·吉';
    }
    else {c.dataset.god=v;c.dataset.godGood='1';c.style.cursor='pointer';c.title='点击查看'+v+'起例、断语与出处';}
    ggrid.append(c);
  });
  bg.append(ggrid);
  bg.append(el('div','gd','固定次序：天德·月德·天贵·天喜·不将·煞贡·直星·人专；其后为其余吉神。未命中不占位。'));
  bg.append(el('h3',null,'当日凶神（固定次序）'));
  const bgrid=el('div','chipwrap');
  if(!gi.badAll.length)bgrid.append(el('span','gd','本日无命中凶神'));
  gi.badAll.forEach(v=>{
    const c=el('span','chip',v);c.style.background='#fbeae6';c.style.color='#a5321c';
    if(['妖星','惑星','禾刀','卜木','角己','立早'].indexOf(v)>=0){c.dataset.jf='1';c.style.cursor='pointer';c.title='点击查看金符九星完整断语（适用事项·应验时间·原文）';}
    else if(v==='三煞'){c.dataset.xsha='sansha';c.style.cursor='pointer';c.title='点击查看三煞起例、到山到向到方、制化与边界';}
    else if(v==='五黄'){c.dataset.xsha='wuhuang';c.style.cursor='pointer';c.title='点击查看五黄起例、宜忌与制化边界';}
    else {c.dataset.god=v;c.dataset.godGood='0';c.style.cursor='pointer';c.title='点击查看'+v+'起例、断语与出处';}
    bgrid.append(c);
  });
  bg.append(bgrid);
  bg.append(el('div','gd','固定次序：五离·重日·复日·赤口·月破·阴阳差错·十恶大败；金符六凶（妖星·惑星·禾刀·卜木·角己·立早）值日命中时入凶神栏，完整九项断语见金符九星弹窗。'));
  if(gi.jf){
    const jp=el('div','panel block');jp.style.marginTop='10px';
    jp.append(el('h3',null,'金符九星值日（农历'+(gi.lm?gi.lm+'月':'—')+'）'));
    const jf=gi.jf;
    const hits=[];
    if(jf.good['煞贡'])hits.push('煞贡（大吉）');
    if(jf.good['直星'])hits.push('直星（行事可人心）');
    if(jf.good['人专'])hits.push('人专（诸事清宁）');
    const cycHtml=jf.cycle?('<b data-jf="1" style="cursor:pointer;color:#8a5a12;text-decoration:underline" title="点击查看该星日九星吉凶断">'+jf.cycle+'</b>'):'—';
    jp.append(el('div','gd','值日九星：'+cycHtml+'　三吉命中：'+(hits.join('、')||'无（按吉表）')));
    const jb=el('div','chipwrap');
    if(jf.cycle&&['煞贡','直星','人专'].indexOf(jf.cycle)<0){
      const cc=el('span','chip',jf.cycle);cc.style.cursor='pointer';cc.dataset.jf='1';
      cc.title='本日值日星，点击查看日九星吉凶断';
      cc.style.background='#fff7e6';cc.style.color='#8a5a12';cc.style.outline='2px solid #d9a441';
      jb.append(cc);
    }
    ['煞贡','直星','人专'].forEach(k=>{
      const c=el('span','chip',k);c.style.cursor='pointer';c.dataset.jf='1';c.title='点击查看日九星吉凶断（适用事项·应验时间·原文）';
      if(jf.good[k]){c.style.background='#e5f4e9';c.style.color='#1f6b4f';c.style.outline='2px solid #2e7d5b';}
      else{c.style.background='#f4f1ea';c.style.color='#a99f8d';c.style.opacity='.55';}
      jb.append(c);
    });
    jp.append(jb);
    jp.append(el('div','gd','<span data-jf="1" style="cursor:pointer;color:#1f6b4f;text-decoration:underline;font-weight:700">查看《日九星吉凶断》完整九星表（吉凶等级·适用事项·应验时间·原文断语）</span>'));
    jp.append(el('div','gd','民俗：煞贡、直星、人专可解一般凶星，但不能解金神七煞。点击星名查看完整断语。'));
    if(jf.conflict)jp.append(el('div','gd','<span style="color:#a5321c">注：季月个别干支，吉表与九星循环推算不一致；已按您提供的吉表优先，待纸本《金符经》复核。</span>'));
    bg.append(jp);
  }
  bg.append(buildTBBlock(gi));
  const jyPanel=buildJYPanel(ds,bazi,tg);
  const jfPanel=buildJFPanel(gi,bazi,tg);
  const xshaPanel=buildXShaPanel(gi,bazi,tg,d);
  const b1=el('div','panel block'); b1.append(el('h3',null,'方位与煞气'));
  [['三煞（年·月·日）',san,'sansha'],['五黄方位',wdir,'wuhuang'],['日冲',chong,null],['岁破',suipo?'是（日冲太岁）':'否',null],['五黄日',wu?'是（五黄入中）':'否','wuhuang']]
    .forEach(([k,v,xs])=>{const r=el('div','kv','<span>'+k+'</span><span>'+v+'</span>');
      if(xs){r.dataset.xsha=xs;r.style.cursor='pointer';r.title='点击查看'+(xs==='sansha'?'三煞':'五黄')+'起例、制化与边界';}
      b1.append(r);});
  const b2=el('div','panel block'); b2.append(el('h3',null,'星命参照'));
  [['二十八宿',xiuNorm(su)],['九星（年·月·日）',nine],['建除十二值',jc],['日主（日干五行）',rz],['年柱',bazi.split(' ')[0]]]
    .forEach(([k,v])=>{const r=el('div','kv','<span>'+k+'</span><span>'+v+'</span>'); b2.append(r);});
  const b3=el('div','panel block'); b3.append(el('h3',null,'四大神煞明细（年·月·日·时）'));
  const ssw=el('div','ss-wrap'); ssw.innerHTML=ssPanel(d,Number(date.slice(0,4)));
  b3.append(ssw);
  detail.append(...[b0,bg,jyPanel,jfPanel,xshaPanel,b1,b2,b3].filter(Boolean));
}
function chips(txt){
  const w=el('div','chipwrap');
  txt.split('、').forEach(t=>{if(t.trim())w.append(el('span','chip',t.replace('（余事不宜）',''))) ;});
  return w;
}

/* ---------- 择日 ---------- */
function fillYears(){
  if(!document.getElementById('fYear'))return;
  const ys=BOOK_YEARS;
  $('#fYear').innerHTML=ys.map(y=>'<option>'+y+'</option>').join('');
  const ms=['<option value="all">全年</option>'];
  for(let m=1;m<=12;m++) ms.push('<option value="'+m+'">'+m+' 月</option>');
  $('#fMonth').innerHTML=ms.join('');
}
function pick(){
  if(!document.getElementById('fYear'))return;
  const y=$('#fYear').value, m=$('#fMonth').value, ev=$('#fEvent').value, lv=$('#fRate').value;
  let res=DATA.filter(d=>d[0].slice(0,4)===y && (m==='all'||Number(d[0].slice(5,7))===Number(m)))
    .map(d=>({d,r:rate(d)}))
    .filter(o=>o.d[16].indexOf(ev)>-1 && o.d[17].indexOf(ev)===-1);
  if(lv==='you') res=res.filter(o=>o.r.lv==='you');
  if(lv==='youliang') res=res.filter(o=>o.r.lv!=='shen');
  const rank=o=>o.r.lv==='you'?0:o.r.lv==='liang'?1:2;
  res.sort((a,b)=>rank(a)-rank(b)||(a.d[0]<b.d[0]?-1:1));
  const c={you:0,liang:0,shen:0}; res.forEach(o=>c[o.r.lv]++);
  $('#pickStat').innerHTML='<span>共 '+res.length+' 天</span><span>优 '+c.you+'</span><span>良 '+c.liang+'</span><span>慎 '+c.shen+'</span>';
  const list=$('#pickList'); list.innerHTML='';
  if(!res.length){list.append(el('div','empty','该月没有合条件的日子，放宽到「优+良」或换个月份试试。'));return;}
  res.forEach(o=>{
    const d=o.d, it=el('div','item '+(o.r.lv==='you'?'you':o.r.lv==='shen'?'shen':''));
    it.innerHTML='<div class="d">'+d[0]+'　<span style="font-size:13px;font-weight:400;color:#5a5348">'+wdOf(d[0])+'</span></div>'+
      '<div class="l">'+d[1]+'年 '+d[3]+'　'+d[14].split(' ')[2]+'日</div>'+
      '<div class="r"><span class="tag">'+d[5]+'</span><span class="tag">'+d[6]+'</span><span class="tag">'+d[8]+'</span>'+
      '<span class="tag" style="background:'+(o.r.lv==='you'?'#e5f4e9':'#f6efe2')+';color:'+(o.r.lv==='you'?'#1f6b4f':'#7a6a4c')+'">'+o.r.txt+(o.r.lv!=='you'?'（'+o.r.detail+'）':'')+'</span></div>';
    const gi2=godInfo(d);
    if(gi2.good.length) it.querySelector('.r').insertAdjacentHTML('beforeend','<span class="tag" style="background:#e5f4e9;color:#1f6b4f">'+gi2.good.slice(0,2).join('、')+'</span>');
    if(gi2.bad.length) it.querySelector('.r').insertAdjacentHTML('beforeend','<span class="tag" style="background:#fbeae6;color:#a5321c">'+gi2.bad.slice(0,2).join('、')+'</span>');
    it.onclick=()=>{switchView('day'); setBookDay(d[0]); window.scrollTo({top:0,behavior:'smooth'});};
    list.append(it);
  });
}

/* ---------- 月历 ---------- */
let calY=hlY, calM=hlM;
const HIST=[["01-01","1912","中华民国临时政府成立，孙中山就任临时大总统"],["01-01","1999","欧元正式启用"],["01-02","1959","苏联发射月球1号，人类首个飞离地球的探测器"],["01-03","1521","教皇利奥十世将马丁·路德开除教籍"],["01-04","1643","牛顿出生"],["01-06","1838","莫尔斯首次公开演示电报机"],["01-07","1610","伽利略发现木星的四颗卫星"],["01-08","1642","伽利略逝世"],["01-09","2007","乔布斯发布第一代iPhone"],["01-10","1863","世界第一条地铁——伦敦地铁开通"],["01-12","2010","海地发生7.0级地震，首都太子港受重创"],["01-13","1898","左拉发表《我控诉》，为德雷福斯鸣冤"],["01-15","1929","马丁·路德·金出生"],["01-16","1991","海湾战争\"沙漠风暴\"行动开始"],["01-17","1706","富兰克林出生"],["01-19","1736","瓦特出生，蒸汽机改良者"],["01-20","2009","奥巴马就任美国总统"],["01-21","1924","列宁逝世"],["01-22","1901","英国维多利亚女王逝世"],["01-23","1849","布莱克韦尔成为美国第一位女医生"],["01-24","1848","美国加州发现金矿，淘金热开始"],["01-25","1924","第一届冬季奥运会开幕"],["01-26","1788","英国第一舰队抵达悉尼湾，澳大利亚国庆日"],["01-27","1945","苏联红军解放奥斯维辛集中营"],["01-29","1886","本茨获得世界上第一辆汽车专利"],["01-30","1948","甘地遇刺身亡"],["01-31","1958","美国发射探险者1号，发现范艾伦辐射带"],["02-01","2003","哥伦比亚号航天飞机返回时解体"],["02-02","1943","斯大林格勒战役结束，德军投降"],["02-03","1966","苏联月球9号首次实现月面软着陆"],["02-04","1945","雅尔塔会议开幕"],["02-06","1952","伊丽莎白二世即位"],["02-07","1992","《马斯特里赫特条约》签署，欧盟由此奠基"],["02-08","1904","日俄战争爆发"],["02-10","1840","维多利亚女王与阿尔伯特亲王成婚"],["02-11","1990","曼德拉获释出狱"],["02-12","1809","达尔文与林肯同日出生"],["02-13","1945","德累斯顿遭大规模轰炸"],["02-14","1876","贝尔提交电话专利申请"],["02-15","1564","伽利略出生"],["02-17","1600","布鲁诺因坚持日心说被烧死"],["02-18","1930","汤博发现冥王星"],["02-19","1473","哥白尼出生"],["02-20","1962","约翰·格伦成为首位绕地球飞行的美国人"],["02-21","1848","《共产党宣言》在伦敦发表"],["02-22","1732","华盛顿出生"],["02-23","1455","古腾堡印出西方第一部活字印刷书"],["02-24","1582","教皇格里高利十三世颁布新历法"],["02-25","1956","赫鲁晓夫在苏共二十大作秘密报告"],["02-26","1802","雨果出生"],["02-27","1933","德国国会纵火案"],["02-28","1953","沃森与克里克发现DNA双螺旋结构"],["02-29","1940","哈蒂·麦克丹尼尔成为首位获奥斯卡的非裔演员"],["03-02","1969","协和式超音速客机首飞"],["03-03","1861","俄国废除农奴制"],["03-04","1789","美国宪法正式生效"],["03-05","1946","丘吉尔发表\"铁幕演说\""],["03-06","1475","米开朗基罗出生"],["03-07","1876","贝尔获得电话专利"],["03-08","1917","彼得格勒女工罢工，俄国二月革命爆发"],["03-09","1959","芭比娃娃首次亮相纽约玩具展"],["03-10","1876","贝尔打通人类第一个电话"],["03-11","2011","日本东北9.0级地震引发海啸与核事故"],["03-12","1925","孙中山逝世"],["03-13","1781","赫歇尔发现天王星"],["03-14","1879","爱因斯坦出生"],["03-15","前44","凯撒在罗马元老院遇刺"],["03-16","1926","戈达德发射世界第一枚液体燃料火箭"],["03-17","1861","意大利王国成立"],["03-18","1871","巴黎公社成立"],["03-20","2003","伊拉克战争爆发"],["03-21","1960","南非沙佩维尔惨案，国际消除种族歧视日由此而来"],["03-22","1832","歌德逝世"],["03-24","1882","科赫宣布发现结核杆菌"],["03-25","1957","《罗马条约》签署，欧洲共同体奠基"],["03-26","1971","孟加拉国宣布独立"],["03-27","1968","加加林坠机罹难"],["03-28","1979","美国三里岛核电站发生事故"],["03-30","1853","梵高出生"],["03-31","1889","埃菲尔铁塔落成"],["04-01","1976","苹果公司成立"],["04-02","1805","安徒生出生"],["04-04","1968","马丁·路德·金遇刺"],["04-06","1896","第一届现代奥林匹克运动会在雅典开幕"],["04-07","1994","卢旺达大屠杀开始"],["04-08","1820","米洛的维纳斯雕像被发现"],["04-09","1865","美国南北战争结束，李将军投降"],["04-10","1912","泰坦尼克号从南安普敦启航"],["04-11","1970","阿波罗13号发射"],["04-12","1961","加加林乘东方1号进入太空，人类首次"],["04-12","1981","第一架航天飞机哥伦比亚号升空"],["04-13","1970","阿波罗13号氧舱爆炸，被迫折返"],["04-14","1865","林肯遇刺"],["04-15","1912","泰坦尼克号沉没"],["04-16","1889","卓别林出生"],["04-17","1895","《马关条约》签订"],["04-18","1906","旧金山大地震"],["04-18","1955","爱因斯坦逝世"],["04-19","1775","美国独立战争打响"],["04-21","1926","伊丽莎白二世出生"],["04-22","1970","第一个世界地球日"],["04-23","1616","莎士比亚逝世"],["04-24","1970","中国第一颗人造卫星\"东方红一号\"发射成功"],["04-25","1953","DNA双螺旋结构论文在《自然》发表"],["04-26","1986","切尔诺贝利核电站爆炸"],["04-30","1945","希特勒自杀"],["04-30","1975","越南战争结束，西贡解放"],["05-01","1886","芝加哥工人大罢工，国际劳动节由此而来"],["05-02","1519","达·芬奇逝世"],["05-04","1919","五四运动爆发"],["05-05","1818","马克思出生"],["05-06","1937","兴登堡号飞艇在美国失火坠毁"],["05-07","1915","卢西塔尼亚号被德国潜艇击沉"],["05-08","1945","欧洲战场胜利日"],["05-08","1980","世界卫生大会宣布天花已被消灭"],["05-09","1945","苏联卫国战争胜利日"],["05-10","1869","美国第一条横贯大陆铁路建成"],["05-11","1997","\"深蓝\"计算机战胜国际象棋世界冠军卡斯帕罗夫"],["05-12","2008","四川汶川发生8.0级地震"],["05-13","1888","巴西废除奴隶制"],["05-14","1948","以色列宣布建国"],["05-17","1792","纽约证券交易所成立"],["05-18","1980","美国圣海伦斯火山大爆发"],["05-19","1890","胡志明出生"],["05-21","1927","林白完成人类首次单人不着陆飞越大西洋"],["05-22","1859","柯南·道尔出生"],["05-23","1949","联邦德国成立"],["05-24","1844","摩尔斯从华盛顿发出世界第一份电报"],["05-25","1961","肯尼迪宣布十年内实现载人登月"],["05-27","1937","旧金山金门大桥开通"],["05-29","1953","希拉里与丹增首次登上珠穆朗玛峰"],["05-30","1431","圣女贞德被处以火刑"],["05-31","1859","伦敦大本钟启用报时"],["06-02","1946","意大利公投废除君主制，成立共和国"],["06-03","1839","林则徐在虎门开始销毁鸦片"],["06-05","1972","联合国首次举办世界环境日"],["06-06","1944","盟军在诺曼底登陆"],["06-07","1929","梵蒂冈城国成立"],["06-11","1898","戊戌变法开始"],["06-14","1776","美国正式确定星条旗为国旗"],["06-16","1963","捷列什科娃成为人类第一位女航天员"],["06-17","1972","美国水门事件发生"],["06-18","1815","滑铁卢战役，拿破仑最终战败"],["06-20","1837","维多利亚女王即位"],["06-22","1941","苏德战争爆发"],["06-23","1894","国际奥林匹克委员会成立"],["06-25","1950","朝鲜战争爆发"],["06-26","1945","《联合国宪章》在旧金山签署"],["06-27","1954","世界第一座核电站在苏联并网发电"],["06-28","1914","萨拉热窝事件，第一次世界大战导火索"],["06-30","1908","西伯利亚通古斯大爆炸"],["07-01","1921","中国共产党成立纪念日"],["07-01","1997","中国恢复对香港行使主权"],["07-02","1961","海明威去世"],["07-03","1883","卡夫卡出生"],["07-04","1776","美国《独立宣言》发表"],["07-06","1885","巴斯德首次为人接种狂犬病疫苗"],["07-07","1937","七七事变，全民族抗战开始"],["07-08","1497","达·伽马率船队自里斯本启航赴印度"],["07-09","1877","首届温布尔登网球锦标赛开赛"],["07-10","1856","特斯拉出生"],["07-11","1405","郑和率船队第一次下西洋"],["07-12","1817","梭罗出生"],["07-13","1985","\"Live Aid\"全球义演举行"],["07-14","1789","巴黎民众攻占巴士底狱"],["07-15","1799","法军发现罗塞塔石碑"],["07-16","1945","美国在新墨西哥首次核试验"],["07-16","1969","阿波罗11号发射升空"],["07-17","1918","俄国末代沙皇尼古拉二世一家被处决"],["07-18","1918","曼德拉出生"],["07-20","1969","阿波罗11号登月，人类首次踏上月球"],["07-24","1911","马丘比丘遗址被发现"],["07-25","1894","甲午战争丰岛海战爆发"],["07-27","1953","朝鲜停战协定在板门店签订"],["07-28","1976","河北唐山发生7.8级大地震"],["07-29","1836","巴黎凯旋门落成"],["07-30","1863","亨利·福特出生"],["08-01","1927","南昌起义"],["08-02","1990","伊拉克入侵科威特"],["08-03","1492","哥伦布率船队自西班牙启航"],["08-05","1962","玛丽莲·梦露去世"],["08-06","1945","美国在广岛投下原子弹"],["08-08","1967","东南亚国家联盟成立"],["08-09","1945","美国在长崎投下原子弹"],["08-10","1793","卢浮宫作为博物馆向公众开放"],["08-13","1961","柏林墙开始修建"],["08-14","1945","日本宣布接受《波茨坦公告》"],["08-15","1945","日本宣布无条件投降"],["08-17","1945","印度尼西亚宣布独立"],["08-18","1868","天文学家在日食光谱中发现氦元素"],["08-20","1940","托洛茨基在墨西哥遇刺"],["08-21","1911","《蒙娜丽莎》在卢浮宫失窃"],["08-23","1939","苏德签订互不侵犯条约"],["08-24","79","维苏威火山爆发，庞贝城被埋"],["08-25","1944","巴黎解放"],["08-26","1789","法国《人权宣言》通过"],["08-27","1883","印尼喀拉喀托火山大爆发"],["08-28","1963","马丁·路德·金发表《我有一个梦想》演讲"],["08-29","1949","苏联首次核试验成功"],["08-31","1997","戴安娜王妃在巴黎车祸身亡"],["09-01","1939","德国入侵波兰，第二次世界大战爆发"],["09-02","1945","日本在密苏里号战舰上签署投降书"],["09-03","1945","中国人民抗日战争胜利纪念日"],["09-04","1998","谷歌公司成立"],["09-09","1976","毛泽东逝世"],["09-10","1985","中国第一个教师节"],["09-11","2001","美国\"9·11\"恐怖袭击事件"],["09-14","1321","但丁逝世"],["09-16","1963","马来西亚联邦成立"],["09-17","1787","美国宪法在费城签署"],["09-18","1931","九一八事变"],["09-21","1949","中国人民政治协商会议第一届全体会议开幕"],["09-22","1862","林肯发布《解放黑人奴隶宣言》预告"],["09-23","1846","海王星被推算并发现"],["09-26","1959","松基三井出油，大庆油田被发现"],["09-27","1825","世界第一条铁路——斯托克顿至达灵顿铁路通车"],["09-29","1972","中日邦交正常化"],["09-30","1949","人民英雄纪念碑奠基"],["10-01","1949","中华人民共和国成立"],["10-02","1869","甘地出生"],["10-03","1990","两德统一"],["10-04","1957","苏联发射世界第一颗人造卫星"],["10-05","1962","首部007电影《诺博士》上映"],["10-06","1927","世界第一部有声电影《爵士歌手》上映"],["10-07","2001","美国对阿富汗发动军事打击"],["10-09","1967","切·格瓦拉在玻利维亚遇害"],["10-10","1911","武昌起义爆发"],["10-11","1968","阿波罗7号发射，首次载人绕地飞行"],["10-12","1492","哥伦布抵达美洲"],["10-13","1884","国际子午线会议确定格林尼治为零度经线"],["10-14","1947","耶格尔驾机首次突破音障"],["10-15","2003","神舟五号载人飞船发射，杨利伟进入太空"],["10-16","1964","中国第一颗原子弹爆炸成功"],["10-17","1849","肖邦逝世"],["10-18","1860","英法联军火烧圆明园"],["10-19","1936","鲁迅逝世"],["10-20","1973","悉尼歌剧院落成"],["10-21","1879","爱迪生白炽灯持续点亮成功"],["10-22","1962","古巴导弹危机公开化"],["10-24","1945","联合国正式成立"],["10-25","1971","联合国大会恢复中华人民共和国的合法席位"],["10-27","1904","纽约地铁开通"],["10-28","1886","自由女神像在纽约揭幕"],["10-29","1929","美国股市\"黑色星期二\"大崩盘"],["10-30","1938","广播剧《世界大战》引发听众恐慌"],["10-31","1517","马丁·路德张贴《九十五条论纲》"],["11-01","1949","中国科学院成立"],["11-02","1917","英国发表《贝尔福宣言》"],["11-03","1918","奥匈帝国向协约国投降"],["11-04","1922","考古学家发现图坦卡蒙陵墓"],["11-07","1917","俄国十月革命爆发"],["11-08","1923","希特勒发动啤酒馆政变"],["11-09","1989","柏林墙开放"],["11-10","1924","孙中山发表《北上宣言》"],["11-11","1918","第一次世界大战停战"],["11-12","1866","孙中山出生"],["11-17","1869","苏伊士运河正式通航"],["11-18","1928","米老鼠首次在《汽船威利》中亮相"],["11-19","1863","林肯发表葛底斯堡演说"],["11-20","1985","微软发布Windows 1.0"],["11-21","1783","人类首次载人热气球飞行"],["11-22","1963","肯尼迪遇刺"],["11-24","1859","达尔文《物种起源》出版"],["11-27","1895","诺贝尔立下遗嘱设立诺贝尔奖"],["11-28","1520","麦哲伦船队穿过麦哲伦海峡"],["11-29","1947","联合国通过巴勒斯坦分治决议"],["11-30","1835","马克·吐温出生"],["12-01","1886","朱德出生"],["12-02","1804","拿破仑在巴黎圣母院加冕称帝"],["12-03","1984","印度博帕尔发生毒气泄漏惨案"],["12-04","1982","五届全国人大五次会议通过现行宪法"],["12-05","1901","沃尔特·迪士尼出生"],["12-06","1917","芬兰宣布独立"],["12-07","1941","日本偷袭珍珠港，太平洋战争爆发"],["12-08","1980","约翰·列侬在纽约遇刺"],["12-09","1935","一二·九运动爆发"],["12-10","1901","首届诺贝尔奖颁发"],["12-11","1936","英国国王爱德华八世为婚事退位"],["12-12","1936","西安事变"],["12-13","1937","南京沦陷，日军开始大屠杀"],["12-14","1900","普朗克提出能量量子假设，量子论诞生"],["12-14","1911","阿蒙森探险队首次抵达南极点"],["12-14","2013","嫦娥三号成功落月，中国首次月面软着陆"],["12-15","1791","美国《权利法案》生效"],["12-16","1949","毛泽东首次访问苏联"],["12-17","1903","莱特兄弟完成人类首次动力飞行"],["12-18","1978","中共十一届三中全会开幕"],["12-19","1984","中英签署关于香港问题的联合声明"],["12-20","1999","澳门回归祖国"],["12-21","1620","\"五月花号\"移民在普利茅斯登岸"],["12-22","1978","中共十一届三中全会闭幕，改革开放启动"],["12-23","1913","美国联邦储备系统成立"],["12-24","1818","歌曲《平安夜》首次演唱"],["12-25","1991","戈尔巴乔夫辞职，苏联解体"],["12-26","1893","毛泽东出生"],["12-27","1831","达尔文乘\"小猎犬号\"启航环球考察"],["12-28","1895","卢米埃尔兄弟在巴黎首次售票放映电影"],["12-29","1911","孙中山当选中华民国临时大总统"],["12-30","1922","苏维埃社会主义共和国联盟成立"],["12-31","1879","爱迪生首次公开演示白炽灯照明"]]
const HISTMAP={};
HIST.forEach(r=>{(HISTMAP[r[0]]=HISTMAP[r[0]]||[]).push([r[1],r[2]]);});
const BORN=[["01-03","1892","托尔金","作家，《魔戒》作者"],["01-04","1643","牛顿","物理学家、数学家"],["01-08","1935","埃尔维斯·普雷斯利","美国摇滚歌手，\"猫王\""],["01-09","1913","尼克松","美国第37任总统"],["01-12","1876","杰克·伦敦","美国作家"],["01-14","1875","施韦泽","医生、哲学家，诺贝尔和平奖得主"],["01-15","1929","马丁·路德·金","美国民权运动领袖"],["01-17","1706","富兰克林","美国政治家、科学家"],["01-18","1689","孟德斯鸠","法国启蒙思想家"],["01-19","1736","瓦特","蒸汽机改良者"],["01-19","1809","爱伦·坡","美国作家"],["01-22","1788","拜伦","英国诗人"],["01-23","1832","马奈","法国画家"],["01-25","1759","彭斯","苏格兰诗人"],["01-27","1756","莫扎特","奥地利作曲家"],["01-29","1860","契诃夫","俄国作家"],["01-30","1882","罗斯福","美国第32任总统"],["01-31","1797","舒伯特","奥地利作曲家"],["02-03","1809","门德尔松","德国作曲家"],["02-07","1812","狄更斯","英国作家"],["02-08","1828","儒勒·凡尔纳","法国科幻小说家"],["02-10","1898","布莱希特","德国戏剧家"],["02-11","1847","爱迪生","美国发明家"],["02-12","1809","达尔文","进化论创立者"],["02-12","1809","林肯","美国第16任总统"],["02-15","1564","伽利略","意大利物理学家、天文学家"],["02-19","1473","哥白尼","日心说创立者"],["02-22","1732","华盛顿","美国首任总统"],["02-23","1685","亨德尔","德国作曲家"],["02-24","1786","威廉·格林","德国童话搜集家"],["02-26","1802","雨果","法国作家"],["02-27","1807","朗费罗","美国诗人"],["02-28","1901","鲍林","化学家，两获诺贝尔奖"],["03-01","1810","肖邦","波兰作曲家"],["03-03","1847","贝尔","电话发明者"],["03-04","1678","维瓦尔第","意大利作曲家"],["03-06","1475","米开朗基罗","意大利雕塑家、画家"],["03-14","1879","爱因斯坦","物理学家，相对论创立者"],["03-15","1767","安德鲁·杰克逊","美国第7任总统"],["03-18","1837","格罗弗·克利夫兰","美国第22、24任总统"],["03-21","1685","巴赫","德国作曲家"],["03-25","1867","托斯卡尼尼","意大利指挥家"],["03-27","1845","伦琴","德国物理学家，X射线发现者"],["03-28","1868","高尔基","俄国作家"],["03-30","1853","梵高","荷兰画家"],["03-31","1596","笛卡尔","法国哲学家、数学家"],["03-31","1732","海顿","奥地利作曲家"],["04-01","1815","俾斯麦","德国\"铁血宰相\""],["04-02","1805","安徒生","丹麦童话作家"],["04-05","1588","霍布斯","英国哲学家"],["04-06","1483","拉斐尔","意大利画家"],["04-13","1743","杰斐逊","美国第3任总统"],["04-15","1452","达·芬奇","意大利画家、科学家"],["04-16","1889","卓别林","英国喜剧电影大师"],["04-20","1808","拿破仑三世","法兰西第二帝国皇帝"],["04-21","1926","伊丽莎白二世","英国女王"],["04-22","1724","康德","德国哲学家"],["04-23","1564","莎士比亚","英国剧作家"],["04-25","1874","马可尼","意大利无线电发明者"],["04-27","1791","摩尔斯","电报发明者"],["05-02","1729","叶卡捷琳娜二世","俄国女皇"],["05-03","1469","马基雅维利","意大利政治思想家"],["05-05","1818","马克思","思想家，《资本论》作者"],["05-06","1856","弗洛伊德","奥地利心理学家，精神分析创立者"],["05-07","1840","柴可夫斯基","俄国作曲家"],["05-11","1904","达利","西班牙超现实主义画家"],["05-12","1820","南丁格尔","现代护理创始人"],["05-18","1872","罗素","英国哲学家、数学家"],["05-19","1890","胡志明","越南民主共和国缔造者"],["05-20","1799","巴尔扎克","法国作家"],["05-21","1471","丢勒","德国画家"],["05-22","1859","柯南·道尔","英国侦探小说家"],["05-23","1707","林奈","瑞典植物学家，生物分类学奠基人"],["05-24","1819","维多利亚","英国女王"],["05-25","1803","爱默生","美国思想家、作家"],["05-31","1819","惠特曼","美国诗人"],["06-01","1926","玛丽莲·梦露","美国影星"],["06-04","1738","乔治三世","英国国王"],["06-06","1799","普希金","俄国诗人"],["06-07","1848","高更","法国画家"],["06-08","1810","舒曼","德国作曲家"],["06-09","1781","斯蒂芬森","蒸汽机车发明者"],["06-12","1924","老布什","美国第41任总统"],["06-13","1831","麦克斯韦","电磁理论创立者"],["06-19","1623","帕斯卡","法国数学家、物理学家"],["06-21","1905","萨特","法国哲学家、作家"],["06-22","1767","洪堡","德国自然科学家"],["06-25","1852","高迪","西班牙建筑家"],["06-28","1712","卢梭","法国启蒙思想家"],["07-02","1877","黑塞","德国作家"],["07-03","1883","卡夫卡","奥地利作家"],["07-04","1804","霍桑","美国作家"],["07-06","1907","弗里达·卡罗","墨西哥画家"],["07-07","1860","马勒","奥地利作曲家"],["07-08","1839","洛克菲勒","美国石油大王"],["07-10","1856","特斯拉","塞尔维亚裔发明家"],["07-11","1767","约翰·昆西·亚当斯","美国第6任总统"],["07-12","1817","梭罗","美国作家，《瓦尔登湖》作者"],["07-15","1606","伦勃朗","荷兰画家"],["07-19","1834","德加","法国画家"],["07-18","1918","曼德拉","南非前总统"],["07-21","1899","海明威","美国作家"],["07-24","1802","大仲马","法国作家"],["07-26","1856","萧伯纳","爱尔兰剧作家"],["07-30","1863","亨利·福特","美国汽车工业先驱"],["07-31","1912","弗里德曼","美国经济学家"],["08-01","1819","梅尔维尔","美国作家，《白鲸》作者"],["08-04","1792","雪莱","英国诗人"],["08-05","1850","莫泊桑","法国作家"],["08-10","1874","胡佛","美国第31任总统"],["08-12","1887","薛定谔","奥地利物理学家，量子力学奠基人"],["08-13","1899","希区柯克","英国电影导演"],["08-15","1769","拿破仑","法兰西第一帝国皇帝"],["08-19","1871","奥维尔·莱特","飞机发明者之一"],["08-22","1862","德彪西","法国作曲家"],["08-23","1754","路易十六","法国国王"],["08-24","1899","博尔赫斯","阿根廷作家"],["08-26","1743","拉瓦锡","法国化学家，\"现代化学之父\""],["08-27","1871","德莱塞","美国作家"],["08-29","1632","洛克","英国哲学家"],["08-30","1797","玛丽·雪莱","英国作家，《弗兰肯斯坦》作者"],["09-05","1946","弗雷迪·墨丘里","英国摇滚乐队皇后主唱"],["09-08","1841","德沃夏克","捷克作曲家"],["09-09","1828","托尔斯泰","俄国作家"],["09-15","1890","阿加莎·克里斯蒂","英国侦探小说女王"],["09-21","1866","威尔斯","英国科幻作家"],["09-22","1791","法拉第","英国物理学家、化学家"],["09-24","1896","菲茨杰拉德","美国作家，《了不起的盖茨比》作者"],["09-25","1897","福克纳","美国作家"],["09-26","1888","艾略特","英国诗人"],["09-29","1547","塞万提斯","西班牙作家，《堂吉诃德》作者"],["10-02","1869","甘地","印度民族解放运动领袖"],["10-05","1936","哈维尔","捷克前总统"],["10-07","1885","玻尔","丹麦物理学家，量子力学奠基人"],["10-09","1940","约翰·列侬","英国摇滚乐队披头士成员"],["10-10","1813","威尔第","意大利歌剧作曲家"],["10-16","1854","王尔德","爱尔兰作家"],["10-18","1859","柏格森","法国哲学家，诺贝尔文学奖得主"],["10-21","1833","诺贝尔","瑞典化学家，诺贝尔奖创立者"],["10-22","1811","李斯特","匈牙利作曲家"],["10-27","1728","库克","英国航海家"],["10-30","1735","约翰·亚当斯","美国第2任总统"],["10-31","1795","济慈","英国诗人"],["11-07","1867","居里夫人","波兰裔物理学家、化学家，两获诺贝尔奖"],["11-10","1759","席勒","德国诗人、剧作家"],["11-11","1821","陀思妥耶夫斯基","俄国作家"],["11-12","1840","罗丹","法国雕塑家"],["11-13","1850","斯蒂文森","英国作家"],["11-14","1840","莫奈","法国印象派画家"],["11-20","1889","哈勃","美国天文学家"],["11-21","1694","伏尔泰","法国启蒙思想家"],["11-22","1819","乔治·艾略特","英国作家"],["11-25","1835","卡内基","美国钢铁大王"],["11-28","1820","恩格斯","思想家，马克思主义共同创立者"],["11-30","1835","马克·吐温","美国作家"],["11-30","1874","丘吉尔","英国首相"],["12-01","1886","朱德","中国人民解放军主要创建者之一"],["12-02","1859","乔治·修拉","法国点彩派画家"],["12-03","1857","康拉德","英国小说家"],["12-04","1875","里尔克","奥地利诗人"],["12-05","1901","沃尔特·迪士尼","美国动画电影先驱"],["12-08","1542","玛丽·斯图亚特","苏格兰女王"],["12-09","1608","弥尔顿","英国诗人，《失乐园》作者"],["12-10","1830","狄金森","美国女诗人"],["12-11","1803","柏辽兹","法国作曲家"],["12-12","1821","福楼拜","法国作家"],["12-13","1797","海涅","德国诗人"],["12-14","1503","诺查丹玛斯","法国预言家"],["12-15","1832","埃菲尔","法国工程师，埃菲尔铁塔设计者"],["12-17","1770","贝多芬","德国作曲家"],["12-18","1856","约瑟夫·汤姆孙","英国物理学家，电子发现者"],["12-21","1804","迪斯雷利","英国首相"],["12-26","1893","毛泽东","中华人民共和国主要缔造者"],["12-27","1571","开普勒","德国天文学家，行星运动三定律提出者"],["12-28","1856","伍德罗·威尔逊","美国第28任总统"],["12-29","1808","安德鲁·约翰逊","美国第17任总统"],["12-30","1865","吉卜林","英国作家"],["12-31","1869","马蒂斯","法国画家"]]
const BORNMAP={};
BORN.forEach(r=>{(BORNMAP[r[0]]=BORNMAP[r[0]]||[]).push([r[1],r[2],r[3]]);});
function bornRender(ds){
  const ymd=ds||hlDate||todayMD();
  const mmd=ymd.slice(5,7)+'-'+ymd.slice(8,10);
  const l=BORNMAP[mmd]||[];
  if(!$('#bornTitle')) return;
  $('#bornTitle').textContent='这一天诞生的名人 · '+(+ymd.slice(5,7))+' 月 '+(+ymd.slice(8,10))+' 日';
  $('#bornList').innerHTML=l.length?l.map(x=>'<div class="born-row"><span class="born-y">'+fy(x[0])+'</span><span class="born-n">'+x[1]+'</span><span class="born-j">'+x[2]+'</span></div>').join(''):'<div class="born-row"><span class="born-j">本日诞辰暂未收录。</span></div>';
}
function fy(y){y=String(y); if(y.charAt(0)==='前') return '公元前'+y.slice(1)+'年'; return y+'年';}
const BURIAL=[["甲子","凶","甲子日葬亏长房，男女受病不离床，死尽六畜重伤损，三六九年少年亡。",""],["乙丑","大吉","乙丑日葬百般强，后代儿孙大吉昌，葬下七年横财进，玉盏金灯满家堂。",""],["丙寅","大凶","丙寅丁卯莫葬坟，人病贼盗祸非常，从此葬下三年内，退败家业火烧房。",""],["丁卯","大凶","丙寅丁卯莫葬坟，人病贼盗祸非常，从此葬下三年内，退败家业火烧房。",""],["戊辰","凶","戊辰己巳葬日凶，家中人丁永无踪，安葬七年败逃散，退败田庄见贫穷。",""],["己巳","凶","戊辰己巳葬日凶，家中人丁永无踪，安葬七年败逃散，退败田庄见贫穷。","复日、重丧，忌"],["庚午","大凶","庚午安葬是大凶，郭公葬者见贫穷，三年两载人逃散，却是先苦后来凶。",""],["辛未","大吉","辛未安葬大吉昌，秦王葬者百般强，三六九年横财进，男女富贵买田庄。",""],["壬申","吉","壬申安葬旺人丁，儿孙荣华有金银，孟子葬者年年旺，猪羊牛马满栏存。",""],["癸酉","吉","癸酉安葬日千般，横财有进又加官，此日安葬多富贵，子孙兴旺有千般。",""],["甲戌","大凶","甲戌乙亥有大凶，一人死了五人亡，失物凶事疾病到，葬下三年永无踪。",""],["乙亥","大凶","甲戌乙亥有大凶，一人死了五人亡，失物凶事疾病到，葬下三年永无踪。","复日、重丧，忌"],["丙子","凶","丙子安葬鬼来侵，一年两度哭儿孙，刘贵埋葬三年败，子孙代代受孤贫。",""],["丁丑","大吉","丁丑安葬大吉昌，子孙富贵置田庄，孟子葬母六年发，猪羊牛马满山岗。",""],["戊寅","大凶","戊寅安葬是大凶，范郎葬者祸临门，安葬母亲行为客，行凶为客泪淋淋。",""],["己卯","平","己卯安葬不分明，官高富贵不安宁。宋王葬者六年发，长子小房出颠人。",""],["庚辰","大凶","庚辰辛巳两日凶，灭门大祸受贫穷。官非盗贼重重至，合家大小记无踪。",""],["辛巳","大凶","庚辰辛巳两日凶，灭门大祸受贫穷。官非盗贼重重至，合家大小记无踪。","复日、重丧，忌"],["壬午","吉","壬午安葬富贵强，横财牛马满栏枋。经绛安量安壬午，合家人丁大吉昌。",""],["癸未","凶","癸未安葬大难当，钱财耗尽败人亡。三六九年遭横事，子孙代代走他乡。",""],["甲申","吉","甲申安葬佑朝端，金鸡埋葬发千般。三六九年家兴旺，子孙代代做高官。",""],["乙酉","吉","乙酉安葬发儿郎，一年半载百事强，赵公葬者牛马旺，儿孙富贵有钱粮。",""],["丙戌","凶","丙戌安葬百事凶，卖身安葬见贫穷。二四八年多疾病，后代儿孙奔他乡。",""],["丁亥","吉","丁亥安葬出官人，三年财禄自然兴，古人葬者家富贵，横财广进置田庄。","复日、重丧，忌"],["戊子","凶","戊子己丑不可求，一年两载死耕牛，龙王葬者无儿女，百年富贵尽周消。",""],["己丑","凶","戊子己丑不可求，一年两载死耕牛，龙王葬者无儿女，百年富贵尽周消。",""],["庚寅","凶","庚寅辛卯不可做，家财又被盗贼偷，通全葬者七年败，贫谋做贼不回头。",""],["辛卯","凶","庚寅辛卯不可做，家财又被盗贼偷，通全葬者七年败，贫谋做贼不回头。",""],["壬辰","吉","壬辰安葬富贵强，礼民葬者进田庄，男女团圆共同房，牛马满栏库满仓。",""],["癸巳","凶","癸巳葬者不周全，后代儿孙转见愁，三年公婆埋儿媳，三六九年退田庄。","复日、重丧，忌"],["甲午","大凶","甲午安葬父子凶，家中人绝生无踪。陈公安葬亲生母，求财百事不能兴。",""],["乙未","吉","乙未安葬旺人丁，子孙代代人聪明。当初秦王葬此日，荣华富贵有金银。",""],["丙申","吉","丙申丁酉两日旺，六畜大旺子孙功。当初杨公葬此日，进朝得做大将军。",""],["丁酉","吉","丙申丁酉两日旺，六畜大旺子孙功。当初杨公葬此日，进朝得做大将军。",""],["戊戌","凶","戊戌己亥草葬败，家败人丁走他乡。富胜葬父遭横祸，男女受病不离身。",""],["己亥","凶","戊戌己亥草葬败，家败人丁走他乡。富胜葬父遭横祸，男女受病不离身。","复日、重丧，忌"],["庚子","凶","庚子辛丑莫安葬，子孙代代受贫穷。三六九年人病死，寡母单身主悲声。",""],["辛丑","凶","庚子辛丑莫安葬，子孙代代受贫穷。三六九年人病死，寡母单身主悲声。",""],["壬寅","吉","壬寅葬者发千般，三六九年更加官。葬下三年人丁旺。富贵荣华满家欢。",""],["癸卯","凶","癸卯安葬福未均，几子先吉后来凶。三年六九人逃走，出人代代受贫穷。",""],["甲辰","吉","甲辰乙巳两日强，儿孙代代买田庄。葬后一三五年发。富贵荣华坐朝堂。",""],["乙巳","吉","甲辰乙巳两日强，儿孙代代买田庄。葬后一三五年发。富贵荣华坐朝堂。","复日、重丧，忌"],["丙午","吉","丙午丁未好葬坟，刘公葬者进金银。三六九年多兴旺，子孙富贵又聪明。",""],["丁未","吉","丙午丁未好葬坟，刘公葬者进金银。三六九年多兴旺，子孙富贵又聪明。",""],["戊申","凶","戊申己酉是大凶，财来财去见贫穷。项王葬者家也败，后代子孙永无踪。",""],["己酉","凶","戊申己酉是大凶，财来财去见贫穷。项王葬者家也败，后代子孙永无踪。",""],["庚戌","凶","庚戌辛亥莫葬坟，人死疾病不安宁。当初古人葬此日，人死聋哑出颠人。",""],["辛亥","凶","庚戌辛亥莫葬坟，人死疾病不安宁。当初古人葬此日，人死聋哑出颠人。","复日、重丧，忌"],["壬子","大凶","壬子癸丑不能强，两日葬下一人亡。秦王葬下遇此日，人财两散见人亡。",""],["癸丑","大凶","壬子癸丑不能强，两日葬下一人亡。秦王葬下遇此日，人财两散见人亡。",""],["甲寅","吉","甲寅埋葬最高强，张公安葬进钱粮。葬下三年人丁旺，子孙代代富贵官。",""],["乙卯","凶","乙卯之日莫葬坟，三年六九死了人。退尽田庄人不旺，年年黄病不离床。",""],["丙辰","吉","丙辰丁巳子荣华，三九年中出官人。罗衣秀才逢此日，后代富贵发千般。",""],["丁巳","吉","丙辰丁巳子荣华，三九年中出官人。罗衣秀才逢此日，后代富贵发千般。","复日、重丧，忌"],["戊午","大凶","戊午安葬是大凶，年月口舌不离门。家钱财化成灰尽，人死丁退永无踪。",""],["己未","大吉","己未安葬百事强，儿孙富贵置田庄。秀才葬下三年发，百代文武在朝中。",""],["庚申","吉","庚申埋葬永无忧，三年六九出公候。唐王葬亲百年旺，儿孙代代出公候。",""],["辛酉","吉","辛酉安葬子孙荣，二八年中家业兴。安葬龙穴年年旺，猪羊牛马满家庭。",""],["壬戌","大凶","壬戌葬者百事凶，三六九年家道空。壬戌葬者人丁灭，家财退败永无踪。",""],["癸亥","凶","癸亥安葬是凶神，六年九年跑人丁。赵公葬下不吉利，儿孙代代受孤贫。","复日、重丧，忌"]]
const BURMAP={};
BURIAL.forEach(r=>{BURMAP[r[0]]=[r[1],r[2],r[3]];});
const BUR_LV={'大吉':[1,'lv-1'],'吉':[2,'lv-2'],'平':[3,'lv-3'],'凶':[4,'lv-4'],'大凶':[5,'lv-5']};
function dayGZ(ds){const i=byDate[ds]; if(i==null) return ''; return DATA[i][14].split(' ')[2];}
function burLevel(gz){const r=BURMAP[gz]; return r?r[0]:'';}
function renderBurial(ds){
  const gz=dayGZ(ds||hlDate); const r=BURMAP[gz];
  const box=$('#burBody'); if(!box) return;
  if(!r){box.innerHTML='<div class="bur-gz">本日（'+gz+'）暂未收录。</div>';return;}
  const cls=BUR_LV[r[0]][1];
  box.innerHTML='<div class="bur-gz">本日日柱：<i>'+gz+'日</i><span class="bur-lv '+cls+'">'+r[0]+'</span></div>'
    +'<div class="bur-text">'+r[1]+'</div>'
    +(r[2]?'<div class="bur-note">⚠ '+r[2]+'</div>':'');
}
function renderBurialSum(){
  const box=$('#burSumBody'); if(!box) return;
  const mp=String(calM).padStart(2,'0'), days=new Date(calY,calM,0).getDate();
  const buckets={大吉:[],吉:[],平:[],凶:[],大凶:[]};
  for(let n=1;n<=days;n++){
    const ds=calY+'-'+mp+'-'+String(n).padStart(2,'0');
    if(byDate[ds]==null) continue;
    const gz=dayGZ(ds), lv=burLevel(gz);
    if(lv&&buckets[lv]) buckets[lv].push({d:n,ds:ds,gz:gz,note:BURMAP[gz][2]});
  }
  if($('#burSumTitle')) $('#burSumTitle').textContent='本月安葬吉凶一览 · '+calY+' 年 '+calM+' 月';
  let h='';
  ['大吉','吉','平','凶','大凶'].forEach(lv=>{
    const arr=buckets[lv];
    h+='<div class="row"><span class="tag '+BUR_LV[lv][1]+'">'+lv+' '+arr.length+'天</span>'+
      (arr.length?arr.map(x=>'<button class="hb" data-bd="'+x.ds+'" title="'+x.gz+'日'+(x.note?'（复日重丧）':'')+'">'+x.d+'日<span style="font-size:10px;opacity:.65"> '+x.gz+'</span></button>').join(''):'<span class="bur-tip" style="margin:0">本月无</span>')+'</div>';
  });
  box.innerHTML=h;
  box.querySelectorAll('[data-bd]').forEach(b=>b.onclick=()=>{
    setBookDay(b.dataset.bd);switchView('huang');window.scrollTo({top:0,behavior:'smooth'});


  });
}
function histRender(ds){
  const ymd=ds||hlDate||todayMD();
  const mmd=ymd.slice(5,7)+'-'+ymd.slice(8,10);
  const list=HISTMAP[mmd]||[];
  $('#histTitle').textContent='历史上的今天 · '+(+ymd.slice(5,7))+' 月 '+(+ymd.slice(8,10))+' 日';
  $('#histList').innerHTML=list.length?list.map(x=>'<div class="hist-row"><span class="hist-y">'+fy(x[0])+'</span><span class="hist-t">'+x[1]+'</span></div>').join(''):'<div class="hist-row"><span class="hist-t">本日条目暂未收录。</span></div>';
  bornRender(ymd);
}
function todayMD(){const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');}
function histMoreRender(){
  const mp=String(calM).padStart(2,'0');
  const days=Object.keys(HISTMAP).filter(k=>k.slice(0,2)===mp).sort();
  $('#histMore').innerHTML=days.length?('<i>本月其他日子：</i>'+days.map(k=>'<button class="hb" data-d="'+k+'">'+(+k.slice(3))+'日</button>').join('')):'<i>本月暂未收录其他条目。</i>';
  $('#histMore').querySelectorAll('.hb').forEach(b=>b.onclick=()=>{
    const ds=calY+'-'+b.dataset.d;
    if(byDate[ds]!=null){switchView('day'); setBookDay(ds); window.scrollTo({top:0,behavior:'smooth'});}
    else toast('本日超出通书收录年份');
  });
}
/* 日历格内：当日天气（取自实时预报缓存） */
function wxCellHtml(ds){
  const map=window.__wxDaily||{};
  const o=map[ds];
  if(!o) return '';
  const ic=({0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌦️',56:'🌧️',57:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',66:'❄️',67:'❄️',71:'🌨️',73:'🌨️',75:'❄️',77:'🌨️',80:'🌦️',81:'🌧️',82:'⛈️',85:'🌨️',86:'🌨️',95:'⛈️',96:'⛈️',99:'⛈️'})[o.c]||'⛅';
  const hi=(o.h==null||isNaN(o.h))?'—':Math.round(o.h)+'°';
  const lo=(o.l==null||isNaN(o.l))?'—':Math.round(o.l)+'°';
  return '<span class="ic">'+ic+'</span><span class="hi">'+hi+'</span><span class="lo">'+lo+'</span>';
}
/* 日历格内：十二时辰刻吉凶统计（共用 HOURKE 一套数据） */
var __kjStat=null;
function kjStat(){
  if(__kjStat) return __kjStat;
  if(typeof HOURKE==='undefined') return {g:0,p:0,b:0};
  let g=0,p=0,b=0;
  Object.keys(HOURKE).forEach(n=>{HOURKE[n].k.forEach(a=>{ if(a[0]==='吉')g++; else if(a[0]==='平')p++; else b++; });});
  __kjStat={g:g,p:p,b:b};
  return __kjStat;
}
function kjCellHtml(){
  var st=kjStat();
  if(!st.g&&!st.b) return '';
  return '<span>刻</span><span class="gg">'+st.g+'</span><span class="mid">·</span><span class="bb">'+st.b+'</span>';
}
function drawCal(){
  $('#calYM').textContent=calY+' 年 '+calM+' 月';
  const cal=$('#cal'); cal.innerHTML='';
  ['一','二','三','四','五','六','日'].forEach(w=>cal.append(el('div','dow','周'+w)));
  const first=new Date(calY,calM-1,1);
  const off=(first.getDay()+6)%7;          // 周一为首
  const days=new Date(calY,calM,0).getDate();
  for(let i=0;i<off;i++) cal.append(el('div','cell wk'));
  const today=todayMD();
  for(let n=1;n<=days;n++){
    const ds=calY+'-'+String(calM).padStart(2,'0')+'-'+String(n).padStart(2,'0');
    if(byDate[ds]==null){cal.append(el('div','cell wk'));continue;}
    const d=DATA[byDate[ds]];
    const c=el('div','cell'+(ds===today?' today':''));
    const bad=(d[11].indexOf('犯年')>-1||d[11].indexOf('犯月')>-1)||d[12]||d[13];
    c.innerHTML='<div class="num">'+n+'</div><div class="lu">'+(d[3].length>4?d[3]:d[3])+'</div>'+
      '<div class="wx">'+wxCellHtml(ds)+'</div>'+
      '<div class="kj" title="吉刻·凶刻（十二时辰共九十六刻，取自本工具刻吉凶表）">'+kjCellHtml()+'</div>'+
      '<span class="zs '+(d[7]?'h':'b')+'">'+d[6]+'</span>'+
      '<span class="dot '+(bad?'sha':'')+'">'+(bad?'✕':(SU_JI_OK(d)?'●':'·'))+'</span>';
    c.onclick=()=>{switchView('day'); setBookDay(ds); window.scrollTo({top:0,behavior:'smooth'});};
    cal.append(c);
  }
  if(typeof histMoreRender==='function') histMoreRender();
  if(typeof renderBurialSum==='function') renderBurialSum();
}

/* ---------- 交互 ---------- */
function switchView(v){
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.dataset.v===v));
  document.querySelectorAll('.view').forEach(x=>x.classList.remove('on'));
  $('#v-'+v).classList.add('on');
  document.dispatchEvent(new CustomEvent('desk:view',{detail:v}));
  const tab=document.querySelector('.tab.on');if(tab)$('#tabCur').textContent=tab.textContent.trim();
}
let toastTimer;
function toast(t){const x=$('#toast'); x.textContent=t; x.classList.add('on'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>x.classList.remove('on'),1800);}

document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{
  switchView(t.dataset.v);
  if(t.dataset.v==='eventday') evRender();
  if(t.dataset.v==='cal') drawCal();
  if(t.dataset.v==='huang'){drawHuangCal();renderHuang(hlDate);}
  if(t.dataset.v==='lps'){try{var __op=document.querySelector('#v-lps>.panel');if(__op)__op.style.setProperty('display','none','important');var __lh=document.getElementById('lpNewHost');if(__lh)__lh.style.display='flex';}catch(e){}if(typeof window.lpsBuild==='function'){try{window.lpsBuild();}catch(e){}} }
  if(t.dataset.v==='syhun'){ if(typeof window.__syhunRender==='function') window.__syhunRender(); }
});
const _muBtn=document.getElementById('muBtn');
if(_muBtn) _muBtn.onclick=()=>{const t=document.querySelector('[data-v="music"]'); if(t) t.click(); setTimeout(()=>{ if(!__muOn) muToggle(); },120);};
/* 一个入口同步黄历、日期框、月历和当日详情。旧年份只更新基础黄历。 */
function setBookDay(ds){
  const [year,month,day]=ds.split('-').map(Number);
  if(!validCivil(year,month,day))return;
  hlDate=ds; hlY=year; hlM=month;$('#jump').value=ds;
  $('#hlY').value=year; $('#hlM').value=month;
  if(byDate[ds]!=null)renderDay(ds);
  drawHuangCal();renderHuang(ds);
}
function changeHuangMonth(){
  const year=+$('#hlY').value,month=+$('#hlM').value;
  const day=Math.min(+hlDate.slice(8),new Date(year,month,0).getDate());
  __manualPick=true;
  setBookDay([year,month,day].map(n=>String(n).padStart(2,'0')).join('-'));
}
function jumpToDay(){
  const ds=$('#jump').value;
  if(!validCivil(...ds.split('-').map(Number)))return;
  __manualPick=true;setBookDay(ds);switchView('huang');
}
$('#jumpBtn').onclick=jumpToDay;
$('#jump').onchange=jumpToDay;


$('#prevM').onclick=()=>{calM--; if(calM<1){calM=12;calY--;} if(calY<2026){calY=2026;calM=1;} drawCal();};
$('#nextM').onclick=()=>{calM++; if(calM>12){calM=1;calY++;} if(calY>2100){calY=2100;calM=12;} drawCal();};


/* 黄历版式初始化 */
(function(){
 const ys=(()=>{const a=[];for(let y=1900;y<=2100;y++)a.push(String(y));return a;})();
 $('#hlY').innerHTML=ys.map(y=>`<option ${y===String(hlY)?'selected':''}>${y}</option>`).join('');
 $('#hlM').innerHTML=Array.from({length:12},(_,i)=>`<option value="${i+1}" ${i+1===hlM?'selected':''}>${i+1}</option>`).join('');
 const lat=document.createElement('input');lat.type='hidden';lat.id='hlLat';lat.value='31.23';
 const lon=document.createElement('input');lon.type='hidden';lon.id='hlLon';lon.value='121.47';
 document.body.appendChild(lat);document.body.appendChild(lon);
 $('#hlY').onchange=$('#hlM').onchange=changeHuangMonth;

})();


/* ===== 二十四山全文查询 ===== */
const ES_SECTIONS = [{"id":"intro","name":"使用说明","text":"二十四山择吉天机"},{"id":"s01","name":"壬山丙向","text":"壬山丙向。正五行属水，其居于北方亥子之间，生于申旺于子库为辰，双山与子同宫，三合申辰会局，壬禄到亥，子为羊刃，甲为福德，卯巳为天乙贵人，辰为福星贵人，丁为正财，己为正官，辛为正印。喜亥子夹辅，忌巳午暗冲。选课宜四亥、四巳、四卯、与申子辰水局。\n壬山丙向兼亥巳分金。分金线为：丁亥丁巳线。坐室宿二度，向翌宿三度吉。课宜：亥卯未木局、申子辰水局吉。\n壬山丙向兼子午分金。分金线为：辛亥辛巳线。坐二十八宿中危宿十三度向张宿十五度吉。课宜：申子辰水局补旺山吉。巳酉丑金局生扶山也吉。\n天帝，大雪到山，芒种到向；太阳，立春到山，立秋到向。\n壬山避忌-----天罡四煞:巳酉丑仙命忌辰年、月、日、时。 亥卯未仙命忌戌年、月、日、时。 马前炙退:巳酉丑年. 罗天大退:甲年. 六十年空:申寅年. 巡山罗睺:亥年. 古墓煞;子丑月,午亥月.\n1.克山运\n甲已年：山运为甲戌火，忌日课四柱纳音水克。\n乙庚年：山运为丙戌土，忌日课四柱纳音木克。\n丙辛年：山运为戊戌木，忌日课四柱纳音金克。\n丁壬年：山运为庚戌金，忌日课四柱纳音火克。\n戊癸年：山运为壬戌水，忌日课四柱纳音土克。\n2.冲山 : 壬山丙向兼亥巳分金：忌巳年、月、日、时。 壬山丙向兼子午分金：忌午年、月、日、时。\n3.山家三煞 : 壬山(含兼针)：山家座北，山家三煞在南，忌寅午戌年、月、日、时。\n4.阴府 : 壬山傍阴府有两组：丁壬与乙庚。日课中如同时出现一组两干丁壬或乙庚全均忌，单干有制权用。\n5.山方煞 : 忌乙卯、丁巳日， 乙卯、丁巳时小忌。\n6.星曜煞 : 忌戊辰、戊戌、己丑、己未日(时)。\n7.冲丁煞 : 壬山兼亥，忌丁巳日(时);壬山兼子，忌辛巳日(时)。\n8.弓箭煞 : 忌子午二支全，单支不忌。\n9.剑锋煞 : 忌亥月。\n10.日流太岁 : 忌戊子旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 兼亥，忌甲子旬的空亡日； 兼子，忌甲寅旬的空亡的日。\n12.天地燥火 : 天燥火忌寅申时，地燥火忌巳亥时。\n壬山造葬流年吉凶定局\n甲子年:利。忌开山立向，犯浮天空亡。\n乙丑年:不利。犯傍阴府。有制权用。\n丙寅年:不利。犯三煞。\n丁卯年:不利。犯傍阴府。有制权用。\n戊辰年:不利。犯阳八煞。\n己巳年:利。\n庚午年:不利。犯三煞，傍阴府。\n辛未年:大利。\n壬申年:不利。犯傍阴府。\n癸酉年:利。\n甲戌年:不利。犯三煞，浮天空亡。\n乙亥年:不利。犯傍阴府，巡山罗喉。有制权用。\n丙子年:利。忌刀砧煞。\n丁丑年:不利。犯傍阴府。\n戊寅年:不利。犯三煞，年克。\n己卯年:利。\n庚辰年:不利。犯傍阴府。有制权用。\n辛巳年:利。\n壬午年:不利。犯三煞，傍阴府。\n癸未年:大利。\n甲申年:权用。犯年克。\n乙酉年:不利。犯傍阴府。有制权用。\n丙戌年:不利。犯三煞，刀砧煞。\n丁亥年:不利。犯傍阴府，巡山罗喉。\n戊子年:利。忌刀砧煞。\n己丑年:不利。犯阴八煞。\n庚寅年:不利。犯三煞，傍阴府，年克。\n辛卯年:大利。\n壬辰年:不利。犯傍阴府。\n癸巳年:大利。\n甲午年:不利。犯三煞，浮天空亡。\n乙未年:不利。犯傍阴府。\n丙申年:利。忌血刃。\n丁酉年:不利。犯傍阴府，年克。\n戊戌年:不利。犯阳八煞，三煞，刀砧煞。\n己亥年:利。忌立向，犯巡山罗喉。\n庚子年:不利。犯傍阴府。\n辛丑年:利\n壬寅年:不利。犯三煞，傍阴府。\n癸卯年:大利。\n甲辰年:利。忌开山立向，犯浮天空亡。\n乙巳年:不利。犯傍阴府，血刃。\n丙午年:不利。犯三煞。\n丁未年:不利。犯傍阴府。\n戊申年:利。\n己酉年:利\n庚戌年:不利。犯三煞。\n辛亥年:利。忌刀砧煞。\n壬子年:不利。犯傍阴府。\n癸丑年:利。\n甲寅年:不利。犯三煞，年克，浮天空亡。\n乙卯年:不利。犯傍阴府。\n丙辰年:利。\n丁巳年:不利。犯傍阴府。\n戊午年:不利。犯三煞。\n己未年:不利。犯阴八煞。\n庚申年:不利。犯傍阴府。\n辛酉年:利。\n壬戌年:不利。犯三煞，傍阴府。\n癸亥年:大利。\n壬山建造流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 甲申、戊申、己亥、辛亥、辛丑、癸丑、辛未、癸未。\n三月 吉 丙子、甲申、丙申、己巳、癸巳。\n四月 吉 丙子、己卯、辛卯、癸卯、癸丑。\n五月 凶 犯山家三煞。\n六月 吉 甲申、丙申、辛亥、辛未。\n七月 吉 丙子、辛未、甲申、丙申。\n八月 吉 己巳、辛巳、癸丑、甲辰、丙辰、壬辰。\n九月 凶 犯山家三煞。\n十月 吉 丙子、壬子、辛未、癸未、己酉、辛酉、癸酉。\n十一月吉 甲辰、丙辰、甲申、丙申、辛丑、癸丑、己亥、辛亥、癸未。\n十二月吉 己巳、癸巳、甲申、丙申、戊申、丁亥、辛亥。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n壬山安葬流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 甲申、戊申、丙申、癸巳、辛未、癸未。\n三月 吉 甲申、丙申、丙子、辛酉、癸酉。\n四月 吉 癸卯、甲辰、己酉、癸酉、辛丑、癸丑、己卯、辛卯。\n五月 凶 犯山家三煞。\n六月 吉 甲申、丙申、辛卯、癸卯、辛酉、癸酉。\n七月 吉 丙申、戊申、丙子、己酉、辛酉、癸酉、丙辰、甲辰。\n八月 吉 甲申、丙申、甲辰、丙辰、癸丑、己酉 。\n九月 凶 犯山家三煞。\n十月 凶 犯剑锋煞\n十一月吉 甲申、甲辰、丙辰、辛卯、癸卯、辛酉、癸酉、辛亥、癸未。\n十二月吉 甲申、丙申、辛酉、癸酉、丙子、辛卯、癸卯。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s02","name":"子山午向","text":"子山午向。正五行属水，位于坎卦正中，地支正北, 生于申旺于子库为辰，与申辰三合一家。天干壬癸，地支亥丑，皆为拱夹，寅为马星，甲为福德(食神)，己为官星，丙丁为财星辛为印星。选课宜用申子辰水局补(旺)山上吉。生旺时而不以向煞论；亥卯未木局为食神格，也吉。\n子山午向兼壬丙分金。分金线为：丙子丙午线。坐危宿三度，向张宿五度吉。课宜：申子辰水局吉;己酉丑金局本应吉，因犯炙退勿用；亥卯未木局次吉。\n子山午向兼癸丁分金。分金线为：庚子庚午线。坐虚宿六度向张宿一度吉。课宜：申子辰水局，亥卯未木局。\n天帝，冬至到山，夏至到向；太阳，大寒到山，大暑到向。\n子山避忌---马前炙退:巳酉丑年. 罗天大退:甲年. 太岁堆黄:庚子年. 穿山罗睺:兼壬申酉年; 兼癸戊癸年. 八座方:卯年卯月. 戊都天乙.庚年; 白虎方:辰年辰月;\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山 : 子山午向兼壬丙分金：忌午年、月、日、时。 子山午向兼癸丁分金：忌午年、月、日、时。\n3.山家三煞 : 子山(含兼针)：山家座北，忌寅午戌年、月、日、时。\n4.阴府 : 子山居坎的正中，坎的阴府即为子山阴府，子山的正阴府为丙辛二干，所以日课中切忌丙辛二干全，单干生旺无制也切忌。\n5.山方煞 : 忌乙卯、丁巳日， 乙卯、丁巳时小忌。\n6.星曜煞 : 忌戊辰、戊戌、己丑、己未日(时)。\n7.冲丁煞 : 子山兼壬，忌丙午日(时); 子山兼癸，忌庚午日(时)。\n8.弓箭煞 : 地支山没有弓剑。民间俗忌壬丙二干全，单支不忌。\n9.剑锋煞 : 地支山不论，民间俗忌戊年子月或戊子月。\n10.日流太岁 : 忌戊子旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 忌甲寅旬空亡日。\n12.天地燥火天 : 燥火忌申寅时，地燥火忌巳亥时。\n子山造葬流年吉凶定局\n甲子年:权用。犯年克，岁坐，打头火。\n乙丑年:权用。犯炙退。\n丙寅年:不利。犯三煞，正阴府。\n丁卯年:利。\n戊辰年:不利。犯阳八煞。\n己巳年:权用。犯炙退，忌开山，立向\n庚午年:不利。犯三煞，岁破。\n辛未年:不利。犯正阴府。\n壬申年:权用。犯向煞，地官符。\n癸酉年:权用。犯炙退，金神。\n甲戌年:不利。犯三煞。\n乙亥年:大利。\n丙子年:不利。犯正阴府，岁坐，金神，血刃。\n丁丑年:权用。犯炙退，年克。\n戊寅年:不利。犯三煞，流财.\n己卯年:利。忌独火，流财\n庚辰年:权用。犯流财。\n辛巳年:不利。犯正阴府，岁坐，金神，血刃。\n壬午年:不利。犯三煞，岁破。\n癸未年:权用。犯年克，金神。\n甲申年:利。忌流财，打头火。\n乙酉年:权用。犯炙退。\n丙戌年:不利。犯正阴府，三煞。\n丁亥年:大利。\n戊子年:权用。犯岁坐，打头火。\n己丑年:权用。犯炙退。\n庚寅年:不利。犯三煞，流财，血刃。\n辛卯年:不利。犯正阴府，独火。\n壬辰年:权用。犯年克，流财。\n癸巳年:权用。犯炙退。\n甲午年:不利。犯三煞，岁破。\n乙未年:利。\n丙申年:不利。犯正阴府，流财，打头火，金神，血刃。\n丁酉年:权用。犯炙退。\n戊戌年:不利。犯阳八煞。\n己亥年:大利。\n庚子年:权用。犯向煞，打头火，坐岁。\n辛丑年:不利。犯正阴府，炙退。\n壬寅年:不利。犯三煞，流财。\n癸卯年:权用。犯金神，流财，独火。\n甲辰年:权用。犯打头火。\n乙巳年:权用。犯炙退，年克。\n丙午年:不利。犯三煞，正阴府，金神、血刃。\n丁未年:权用。犯年克。。\n戊申年:权用。犯金神，官符。\n己酉年:权用。犯炙退。\n庚戌年:不利。犯三煞。\n辛亥年:不利。犯正阴府，年克。\n壬子年:权用。犯向煞、打头火。\n癸丑年:权用。年克，金神，炙退，。\n甲寅年:不利。犯三煞。\n乙卯年:权用。犯独火、流财。\n丙辰年:不利。犯正阴府、年克、金神、流财。\n丁巳年:权用。犯炙退。\n戊午年:不利。犯三煞，岁破、金神。\n己未年:不利。犯阴八煞。\n庚申年:不利。犯官符、打头火、流财。\n辛酉年:不利。犯正阴府，炙退。\n壬戌年:不利。犯三煞，年克。\n癸亥年:大利。\n子山建造流月吉凶与吉日定局\n[月份 ] [ 吉凶 ] [吉日定局]\n正月 凶 犯山家三煞。\n二月 吉 甲申、戊申、乙亥、丁亥、己亥、丁未、癸未。\n三月 吉 甲子、庚子、壬子、甲申、戊申。\n四月 吉 甲子、庚子、丁卯、辛卯、癸卯。\n五月 凶 犯山家三煞。\n六月 吉 甲申、庚申、壬申、丁卯、癸卯、庚子、壬子。\n七月 吉 甲申、戊申、壬子、壬辰、乙未、丁未、癸卯,丁卯。\n八月 吉 甲申、庚申、壬申、庚辰。\n九月 凶 犯山家三煞。\n十月 吉 甲子、庚子、丁未、癸未、乙未、丁卯、癸卯。\n十一月吉 甲申、戊申、庚申、壬申、甲辰、庚辰。\n十二月吉 甲申、庚申、壬申、丁巳、丁卯。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3 每逢土符、土府、地囊，忌动土。\n子山安葬流月吉凶与吉日定局\n[月份 ] [ 吉凶 ] [吉日定局]\n正月 凶 犯山家三煞。\n二月 吉 甲申、庚申、壬申、丁未、癸未、丙寅。\n三月 吉 甲子、壬子、庚申、甲申、。\n四月 吉 甲子、庚子、丁卯、癸卯、己卯、癸丑。\n五月 凶 犯山家三煞。\n六月 吉 甲申、庚申、壬申、丁卯、己卯、癸卯、庚子、壬子。\n七月 吉 壬子、壬申、戊申、壬辰、丁未、癸卯、丁卯。\n八月 吉 甲申、庚申、壬申、庚辰。\n九月 凶 犯山家三煞。\n十月 吉 乙未、丁未、己卯、癸卯、甲子、庚子。\n十一月 吉 壬申、甲申、戊申、庚申、甲辰、壬辰。\n十二月 吉 庚申、壬申、甲申、丁酉、辛酉、癸酉。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3 逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s03","name":"癸山丁向","text":"癸山丁向。正五行属水，其居于子丑之间，兼子则从子，喜水；兼丑则从丑，喜金。子为禄神，巳卯为贵人，乙为食神，丙为正财，戊为正官，庚为正印，丑为羊刃忌多见。喜子丑且夹扶，忌午未暗冲。喜四子、四卯、四巳和巳酉丑金局；忌四丑。\n癸山丁向兼子午分金。分金线为：丙子丙午线。坐女宿八度，向柳宿十度吉。课宜：巳酉丑金局、申子辰水局吉。\n癸山丁向兼丑未分金。分金线为：庚子庚午线。坐女宿二度向柳宿五度吉。课宜：巳酉丑金局吉。\n天帝，小寒到山，小暑到向；太阳，小寒到山，小暑到向。\n癸山避忌-----天罡四煞:巳酉丑仙命忌辰年、月、日、时。 亥卯未仙命忌戌年、月、日、时。 马前炙退:巳酉丑年. 罗天大退:甲年. 巡山罗睺:子年. 戊都天乙.庚年; 消灭煞:庚午.戊辰日. 古墓煞巳午未月. 六十年空:卯酉年\n1.克山运甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山:癸山丁向兼子午分金：忌午年、月、日、时 . 癸山丁向兼丑未分金：忌未年、月、日、时。\n3.山家三煞 : 癸山(含兼针)：山家座北，忌寅午戌年、月、日、时。\n4.阴府 : 癸山的傍阴府为丙辛二干。双干忌用，单干有制权用。\n5.山方煞 : 忌乙卯、丁巳日， 乙卯、丁巳时小忌。\n6.星曜煞 : 忌戊辰、戊戌、己丑、己未日(时)。\n7.冲丁煞 : 癸山兼子，忌丙午日(时);癸山兼丑，忌庚午日(时)。\n8.弓箭煞 : 忌丑未二支全，单支不忌。\n9.剑锋煞 : 忌子月。\n10.日流太岁 : 忌戊子旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 忌甲寅旬空日。\n12.天地燥火 : 天燥火忌巳亥时，地燥火忌寅申时。\n癸山造葬流年吉凶定局\n甲子年:权用。犯年克，刀砧煞。\n乙丑年:利。忌开山立向，犯浮天空亡。\n丙寅年:不利。犯三煞，傍阴府。\n丁卯年:大利。\n戊辰年:不利。犯阳八煞，星曜煞。\n己巳年:利。\n庚午年:不利。犯三煞。\n辛未年:不利。犯傍阴府、年克。\n壬申年:利。忌刀砧煞。\n癸酉年:大利。\n甲戌年:不利。犯三煞。\n乙亥年:权用。犯年克，忌开山立向，犯浮天空亡。\n丙子年:不利。犯阴府，刀砧煞。。\n丁丑年:权用。犯年克。\n戊寅年:不利。犯三煞。\n己卯年:大利。\n庚辰年:利。\n辛巳年:不利。犯傍阴府。\n壬午年:不利。犯三煞。\n癸未年:权用。犯年克。\n甲申年:利。\n乙酉年:利。犯浮天空亡。\n丙戌年:不利。犯傍阴府、三煞、年克。\n丁亥年:大利。\n戊子年:利。\n己丑年:不利。犯阴八煞。\n庚寅年:不利。犯三煞。\n辛卯年:不利。犯傍阴府。\n壬辰年:权用。犯年克。\n癸巳年:大利。\n甲午年:不利。犯三煞，年克。\n乙未年:利。忌开山立向，犯浮天空亡。\n丙申年:不利。犯阴府。\n丁酉年:大利。\n戊戌年:不利。犯阳八煞、年克。\n己亥年:大利。忌刀砧煞。\n庚子年:利。\n辛丑年:不利。犯傍阴府。\n壬寅年:不利。犯三煞。\n癸卯年:大利。\n甲辰年:利。\n乙巳年:权用。犯浮天空亡、年克。\n丙午年:不利。犯三煞、傍阴府。\n丁未年:权用。犯年克。\n戊申年:利。\n己酉年:利。\n庚戌年:不利。犯三煞。\n辛亥年:不利。犯傍阴府、刀砧煞。\n壬子年:利。\n癸丑年:权用。犯年克。\n甲寅年:不利。犯三煞、流财煞。\n乙卯年:利。忌开山立向，犯浮天空亡。\n丙辰年:不利。犯傍阴府。\n丁巳年:利。\n戊午年:不利。犯三煞。\n己未年:不利。犯阴八煞。\n庚申年:利。\n辛酉年:不利。犯傍阴府。\n壬戌年:不利。犯三煞。\n癸亥年:大利。\n癸山建造流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 乙丑、丁丑、癸丑、丁未、癸亥。\n三月 吉 乙巳、己巳、癸巳、甲申、甲子、庚子、壬子。\n四月 吉 丁丑、癸丑、甲子、庚子、甲午、庚午。\n五月 凶 犯山家三煞。\n六月 吉 乙亥、丁亥、甲申、庚申、丁未。\n七月 吉 丁未、丁卯、甲子、壬子、庚子。\n八月 吉 乙丑、丁丑、癸丑、癸巳、壬辰、庚辰。\n九月 凶 犯山家三煞。\n十月吉 乙酉、丁酉、己酉、癸酉、乙未、丁未、甲子、壬子、庚子、戊子、甲午、庚午。\n十一月吉 甲申、戊申、庚申、壬申、甲辰、庚辰、壬辰。\n十二月吉 乙巳、己巳、癸巳、甲申、庚申、乙亥、己亥。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中\n定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、\n土府、地囊，忌动土。\n癸山安葬流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 丁未、癸未、甲申、戊申、壬申、丁丑、丁卯。\n三月 吉 乙酉、丁酉、癸酉、甲子、壬子、甲申、壬申。\n四月 吉 乙丑、丁丑、癸丑、乙酉、丁酉、癸酉。\n五月 凶 犯山家三煞。\n六月 吉 乙酉、丁酉、癸酉、丁卯、癸卯、己卯。\n七月 吉 乙酉、丁酉、癸酉、丁卯、癸卯、己卯。\n八月 吉 丁丑、癸丑、甲申、壬申、戊申、庚申、壬辰。\n九月 凶 犯山家三煞。\n十月 吉 乙未、丁未、癸未、丁卯、癸卯、甲子、己酉。\n十一月吉 甲申、戊申、庚申、壬申、甲辰、庚辰、 壬辰。\n十二月吉 乙酉、丁酉、癸酉、甲申、壬申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局\n吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日\n忌安葬但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s04","name":"丑山未向","text":"丑山未向。正五行属土，其居于地支子寅之间，生于巳旺于酉，虽为地支阴土，却由于为金之库位，与巳酉同家，应作金论，喜子寅夹辅，忌戌未刑冲，甲戊庚三奇为进贵，忌多见癸字，课宜：巳酉丑三合金局补山吉，亥卯未三合木局补向次之。\n丑山未向兼癸丁分金。分金线为：丁丑丁未线。坐斗宿二十二度向井宿二十九度吉。课宜：巳酉丑金局吉，亥卯未木局亦吉。\n丑山未向兼艮坤分金。分金线为：辛丑辛未线。坐斗宿十八度向井宿二十三度吉。课宜：巳酉丑金局吉，亥卯未木局亦吉。\n天帝，大寒到山，大暑到向；太阳，冬至到山，夏至到向。\n丑山避忌--- 罗天大退:丙.丁年. 太岁堆黄:乙丑年. 八座方:辰年辰月. 己都天:乙.庚年; 白虎方:巳年巳月; 消灭煞:兼艮癸酉.乙卯日. 兼癸庚午日.\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山 : 丑山未向兼癸丁分金：忌未年、月、日、时。 丑山未向兼艮坤分金：忌未年、月、日、时。\n3.山家三煞 : 丑山(含兼针)：山家座北，忌寅午戌年、月、日、时。\n4.阴府 : 丑山为兑卦纳甲三合之一，故丑山的傍阴府为乙庚二干。双干忌全，单干有制权用。\n5.山方煞 : 忌壬午、庚申日，壬午、庚申时小忌。\n6.星曜煞 : 忌甲寅、乙卯日(时)。\n7.冲丁煞 : 丑山兼癸，忌丁未日(时);丑山兼艮，忌辛未日(时)。\n8.弓箭煞 : 因地支山四维皆无箭，故没有弓煎煞所忌。\n9.剑锋煞 : 己丑月。\n10.日流太岁 : 忌戊寅旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 忌甲寅旬空日。\n12.天地燥火 : 天燥火忌巳亥时，地燥火忌寅申时。\n丑山造葬流年吉凶定局\n甲子年:权用。犯向煞，年克。\n乙丑年:不利。犯傍阴府，坐岁。\n丙寅年:不利。犯三煞，金神，流财、血刃。\n丁卯年:大利。忌流财煞\n戊辰年:权用。犯向煞、金神，年克、流财。\n己巳年:大利。\n庚午年:不利。犯三煞，傍阴府。\n辛未年:不利。犯岁破，年克，冲山。\n壬申年:权用。犯向煞，流财。\n癸酉年:利。忌官符，金神。\n甲戌年:不利。犯三煞。\n乙亥年:不利。犯傍阴府，年克。\n丙子年:权用。犯向煞，金神。\n丁丑年:不利。犯年克，坐岁。\n戊寅年:不利。犯三煞，流财，血刃。\n己卯年:利。忌流财\n庚辰年:不利。犯傍阴府，流财，向煞。\n辛巳年:利。忌金神。\n壬午年:不利。犯三煞。\n癸未年:不利。犯岁破，冲山，年克，金神，血壬。\n甲申年:权用。犯向煞，流财。\n乙酉年:不利。犯傍阴府，金神。\n丙戌年:不利。犯三煞，年克，金神。\n丁亥年:大利。\n戊子年:权用。犯向煞，金神。\n己丑年:大利。忌向。\n庚寅年:不利。犯三煞，傍阴府。\n辛卯年:利。忌金神，流财煞。\n壬辰年:权用。犯年克，流财。\n癸巳年:利。忌金神。\n甲午年:不利。犯三煞，年克。\n乙未年:不利。犯岁破，傍阴府。\n丙申年:权用。犯向煞，流财，金神。\n丁酉年:利。忌官符。\n戊戌年:不利。犯三煞，年克、金神。\n己亥年:大利。\n庚子年:不利。犯傍阴府。\n辛丑年:不利。犯年克、坐岁。\n壬寅年:不利。犯三煞。\n癸卯年:大利。忌金神，流财。\n甲辰年:利。忌向煞，流财。\n乙巳年:不利。犯傍阴府，年克。\n丙午年:不利。犯三煞，金神。\n丁未年:不利。犯岁破，年克、血刃。\n戊申年:权用。犯金神，流财。\n己酉年:利。忌官符。\n庚戌年:不利。犯三煞，傍阴府。\n辛亥年:大利。忌金神。\n壬子年:利。忌向煞。\n癸丑年:权用。犯坐岁，金神。\n甲寅年:不利。犯阳八煞，三煞。\n乙卯年:不利。犯阴八煞。\n丙辰年:权用。犯年克、向煞、金神。\n丁巳年:大利。\n戊午年:不利。犯三煞，金神。\n己未年:不利。犯岁破。\n庚申年:不利。犯傍阴府，流财。\n辛酉年:权用。犯官符，金神。。\n壬戌年:不利。犯三煞，年克。\n癸亥年:大利。忌金神。\n丑山建造流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 丁丑、己丑、癸丑、丁亥、己亥、癸亥。\n三月 吉 己巳、癸巳、甲申、丙申、甲子、丙子。\n四月 吉 丁丑、己丑、癸丑、丁卯、癸卯、甲午、庚午。\n五月 凶 犯山家三煞。\n六月 凶 犯冲山煞\n七月 平 丁卯、癸卯。\n八月 吉 丁丑、己丑、癸丑、丙辰、壬辰、庚辰。\n九月 凶 犯山家三煞。\n十月 吉 丁酉、辛酉、癸酉、甲子、丙子、戊子。\n十一月平 无吉日可取\n十二月吉 己巳、癸巳、甲申、丙申、庚申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n丑山安葬流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 丁卯、甲申、丙申、戊申、壬申。\n三月 吉 丁酉、辛酉、癸酉、丁卯、辛卯、癸卯。\n四月 吉 丁酉、己酉、辛酉、癸酉、丁丑、己丑、辛丑、癸丑。\n五月 凶 犯山家三煞。\n六月 凶 犯冲山煞\n七月 平 丁酉、己酉、辛酉、癸酉、丁卯、己卯、辛卯、癸卯。\n八月 吉 丁酉、己酉、辛酉、癸酉、丁丑、己丑、辛丑、癸丑。\n九月 凶 犯山家三煞。\n十月 吉 丁卯、己卯、辛卯、癸卯。\n十一月平 无吉日可取\n十二月吉 丁酉、己酉、辛酉、癸酉、甲申、丙申、壬申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s05","name":"艮山坤向","text":"艮山坤向。正五行属土，八卦中的阳土，居东北地，介于丑寅之间，兼丑则以北论，山家三煞为寅午戌；兼寅则以东论，山家三煞为巳酉丑。艮山喜丑寅夹辅，忌未申暗冲。乙为正官，丁为正印，癸为正财，丙纳气，壬趋于艮。课宜：四丙、四壬、四癸与寅午戌火局吉。\n艮山坤向兼丑未分金。分金线为：丁丑丁未线。坐斗宿九度向井宿十三度吉。课宜：巳酉丑金局吉与亥卯未木局吉。\n艮山坤向兼寅申分金。分金线为：辛丑辛未线。坐斗宿一度向井宿六度吉。课宜：寅午戌火局吉或亥卯未木局吉。\n天帝，立春到山，立春到向；太阳，大雪到山，芒种到向。\n艮山避忌---六十年空:丑未年. 罗天大退:丙丁年.巡山罗睺:丑未年. 戊都天乙.庚年; 消灭煞:乙卯日.癸酉日\n1.克山运\n甲已年：山运为辛未土，忌日课四柱纳音木克。\n乙庚年：山运为癸未木，忌日课四柱纳音金克。\n丙辛年：山运为乙未金，忌日课四柱纳音火克。\n丁壬年：山运为丁未水，忌日课四柱纳音土克。\n戊癸年：山运为己未火，忌日课四柱纳音水克。\n2.冲山 : 艮山坤向兼丑未分金：忌未年、月、日、时。 艮山坤向兼寅申分金：忌申年、月、日、时。\n3.山家三煞　：艮山坤向兼丑未分金：山家三煞忌寅午戌年、月、日、时；　艮山坤向兼寅申分金：山家三煞忌己酉丑年、月、日、时。\n4.阴府 : 艮山的正阴府为甲、己二干，单干应忌，双干全切忌。\n5.山方煞 : 忌庚申、壬午日， 庚申、壬午时小忌。\n6.星曜煞 : 忌甲寅、乙卯日(时)。\n7.冲丁煞 : 艮山兼丑，忌丁未日(时); 艮山兼寅，忌辛未日(时)。\n8.弓箭煞 : 地支山没有弓箭煞。\n9.剑锋煞 : 忌未年丑月。\n10.日流太岁 : 忌戊寅旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 兼丑，忌甲寅旬空日； 兼寅，忌甲辰旬空日。\n12.天地燥火 : 天燥火忌卯酉时， 地燥火忌子午时。\n13.消灭煞 : 忌乙卯、癸酉日\n艮山造葬流年吉凶定局\n甲子年:不利。犯正阴府，独火。\n乙丑年:利。忌开山立向，犯巡山罗喉。兼寅：不利。犯三煞。\n丙寅年:权用。犯年克。。\n丁卯年:利。\n戊辰年:利。\n己巳年:不利。犯正阴府，年克。\n庚午年:利。兼丑：不利。犯三煞。\n辛未年:利。兼丑：不利。\n壬申年:不利。兼丑：利。。\n癸酉年:利。兼寅：不利。犯三煞。\n甲戌年:不利。犯正阴府。\n乙亥年:大利。\n丙子年:利。\n丁丑年:利。忌开山立向，犯巡山罗喉。兼寅：不利。犯三煞。\n戊寅年:利。兼丑：不利。犯三煞。\n己卯年:不利。犯正阴府。\n庚辰年:权用。犯年克。\n辛巳年:利。兼寅：不利。犯三煞。\n壬午年:大利。兼丑：不利。犯三煞。\n癸未年:利。\n甲申年:不利。犯正阴府。\n乙酉年:利。兼寅：不利。犯三煞。。\n丙戌年:权用。犯官符、年克、金神。兼丑：不利。犯三煞。\n丁亥年:权用。犯官符、金神。\n戊子年:利。忌独火。\n己丑年:不利。犯正阴府，巡山罗喉。\n庚寅年:利。兼丑：不利。犯三煞。\n辛卯年:利。\n壬辰年:利。\n癸巳年:权用。犯年克。兼寅：不利。犯三煞。\n甲午年:不利。犯正阴府。\n乙未年:权用。犯年克。\n丙申年:权用。犯年克。。\n丁酉年:大利。兼寅：不利。犯三煞。\n戊戌年:利。兼丑：不利。犯三煞。\n己亥年:不利。犯正阴府。\n庚子年:利。忌独火。\n辛丑年:利。忌开山立向，犯巡山罗喉。兼寅：不利。犯三煞。\n壬寅年:权用。犯金神。兼丑：不利。犯三煞。\n癸卯年:利。忌官符。\n甲辰年:不利。犯正阴府。\n乙巳年:权用。犯年克、血刃。兼寅：不利。犯三煞。\n丙午年:利。兼丑：不利。犯三煞。\n丁未年:权用。犯年克、金神。\n戊申年:权用。兼寅：不利。犯岁破。\n己酉年:不利。犯正阴府。\n庚戌年:利。兼丑：不利。犯三煞。\n辛亥年:利。忌官符、金神。兼丑或兼寅均大利。\n壬子年:利。忌独火。\n癸丑年:利。忌开山立向，犯巡山罗喉。兼寅：不利。犯三煞。\n甲寅年:不利。犯正阴府、阳八煞。\n乙卯年:不利。犯阴八煞。\n丙辰年:利。\n丁巳年:利。兼寅：不利。犯三煞。\n戊午年:利。兼丑：不利。犯三煞。\n己未年:不利。犯正阴府。\n庚申年:权用。兼寅：不利。犯岁破。\n辛酉年:利。兼寅：不利。犯三煞。\n壬戌年:利。兼丑：不利。犯三煞。\n癸亥年:大利.\n艮山兼丑建造流月吉凶与吉日定局\n正月 凶 犯兼山山家三煞。\n二月 吉 丁丑、癸丑、乙亥、丁亥、辛亥、癸亥。\n三月 吉 乙巳、癸巳、辛巳、丙申。\n四月 吉 丁丑、癸丑、丁卯、辛卯、癸卯、\n五月 凶 犯兼山山家三煞。\n六月 凶 犯冲兼山煞\n七月 吉 乙丑、辛丑、戊子、庚子。\n八月 吉 乙丑、丁丑、癸丑、丁巳、癸巳。\n九月 凶 犯兼山山家三煞。\n十月 吉 丁酉、辛酉、癸酉。\n十一月吉 丙辰、戊辰、庚辰。\n十二月吉 乙巳、癸巳。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n艮山兼丑安葬流月吉凶与吉日定局\n正月 凶 犯兼山山家三煞。\n二月 吉 丁丑、癸丑。\n三月 吉 丁酉、癸酉。\n四月 吉 丁酉、辛酉、癸酉、乙丑、丁丑、癸丑。\n五月 凶 犯兼山山家三煞。\n六月 凶 犯冲兼山煞。\n七月 吉 乙丑、辛丑。\n八月 吉 乙丑、丁丑、癸丑、丁巳、癸巳。\n九月 凶 犯兼山山家三煞。\n十月 吉 丁酉、辛酉、癸酉、乙酉。\n十一月吉 丙辰、戊辰、庚辰、壬辰、丙申、戊申、壬申。\n十二月凶 犯剑锋煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n艮山兼寅建造流月吉凶与吉日定局\n正月 吉 丙午、戊午、庚午、丙寅、庚寅、壬寅。\n二月 吉 丙寅、戊寅、庚寅、壬寅。\n三月 吉 丙子、戊子、庚子、壬子。\n四月 凶 犯兼山山家三煞。\n五月 吉 戊戌、庚戌、壬戌、丙辰、壬辰。\n六月 吉 丙寅、壬寅、丙午。\n七月 凶 犯冲兼山煞。\n八月 凶 犯兼山山家三煞。\n九月 吉 丙午、戊午、庚午、戊戌、庚戌、壬戌。\n十月 吉 庚午、丙子、戊子、庚子、壬子。\n十一月吉 丙戌、戊戌、庚戌、壬戌、丙寅、庚寅、壬寅。\n十二月凶 犯兼山山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n艮山兼寅安葬流月吉凶与吉日定局\n正月 吉 丙午、丙寅、壬寅。\n二月 吉 丙寅、庚寅、壬寅、丙午。\n三月 吉 丙午、庚午、丙子、庚子。\n四月 凶 犯兼山山家三煞。\n五月 吉 丙寅、庚寅、壬寅。\n六月 吉 丙寅、庚寅、壬寅。\n七月 凶 犯冲兼山煞。\n八月 凶 犯兼山山家三煞。\n九月 吉 丙午、庚午、丙寅、庚寅、壬寅。\n十月 吉 戊午、庚午、戊子、庚子。\n十一月吉 丙寅、庚寅、壬寅、丙申、戊申、壬申。\n十二月凶 犯兼山山家三煞和犯剑锋煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s06","name":"寅山申向","text":"寅山申向。正五行属木，为天干五行火的长生位，属东北之隅，界于丑卯夹辅之中，与午戌二支三合一家。宜以火论。喜甲进禄，辛进贵，壬为印星，忌巳为刑，申为马为冲克不利。四甲、四辛、四壬及寅午戌三合火局。\n寅山申向兼艮坤分金。分金线为：丙寅丙申线。坐箕宿一度向参宿六度吉。课宜：寅午戌火局吉，亥卯未木局亦吉。\n寅山申向兼甲庚分金。分金线为：庚寅庚申线。坐尾宿十三度向觜宿半度吉。课宜：亥卯未木局吉，寅午戌火局也吉。\n天帝，雨水到山，处暑到向；太阳，小雪到山，小满到向\n寅山避忌--- 罗天大退:丙丁年. 太岁堆黄:庚寅年. 穿山罗睺:戊癸年. 八座方:巳年巳月. 戊都天:乙.庚年; 白虎方:午年午月;曜煞:丙寅日. 消灭煞:兼艮-乙卯日.辛丑; 兼甲-癸酉.辛未日\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山 : 寅山申向兼艮坤分金：忌本寅山的对冲申年、月、日、时。 寅山申向兼甲庚分金：忌本寅山的对冲申年、月、日、时。\n3.山家三煞 : 寅山(含兼针)：山家三煞在巳酉丑年、月、日、时。\n4.阴府 : 寅山傍阴府为丁、壬。忌二干全，单干有制权用。\n5.山方煞 : 忌庚申、壬午日， 庚申、壬午时小忌。\n6.星曜煞 : 忌庚申、辛酉日(时)。\n7.冲丁煞 : 寅山兼艮，忌丙申日(时); 寅山兼甲，忌庚申日(时)。\n8.弓箭煞 : 地支山没弓箭煞。\n9.剑锋煞 ;戊寅月\n10.日流太岁 : 忌戊寅旬克山日 (即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 忌甲辰旬空日\n12.天地燥火 : 天燥火忌辰戌时， 地燥火忌丑未时。\n13. 戊己都天 : 忌乙庚二干年。\n寅山造葬流年吉凶定局\n甲子年:权用。犯年克、血刃。\n乙丑年:不利。犯三煞。\n丙寅年:大利。忌金神。\n丁卯年:不利。犯傍阴府。\n戊辰年:权用。犯年克。\n己巳年:不利。犯三煞。\n庚午年:大利。忌血刃。\n辛未年:权用。犯年克、金神、官符。\n壬申年:不利。犯傍阴府、岁破。\n癸酉年:不利。犯三煞。\n甲戌年:利。忌血刃、金神。\n乙亥年:权用。犯年克。修造：不利。犯戊己都天 。\n丙子年:利。忌血刃。\n丁丑年:不利。犯傍阴府、三煞，年克，金神。\n戊寅年:大利。忌血刃。\n己卯年:利。忌官符。\n庚辰年:修造：不利。犯戊己都天 。安葬：利。忌血刃。\n辛巳年:不利。犯三煞。\n壬午年:不利。犯傍阴府，有制权用。\n癸未年:权用。犯年克。\n甲申年:不利。犯年克、岁破。\n乙酉年:不利。犯三煞，戊己都天 。\n丙戌年:利。\n丁亥年:不利。犯傍阴府，有制权用。\n戊子年:利。忌独火。\n己丑年:不利。犯三煞。\n庚寅年:修造：不利。犯戊己都天 。安葬：利。\n辛卯年:利。\n壬辰年:不利。犯傍阴府，金神。有制权用。\n癸巳年:不利。犯三煞。\n甲午年:大利。\n乙未年:权用。犯官符、血刃。修造：不利。犯戊己都天 。\n丙申年:不利。犯岁破。\n丁酉年:不利。犯傍阴府、金神、三煞。\n戊戌年:权用。年克、金神。\n己亥年:利。\n庚子年:利。忌独火。\n辛丑年:不利。犯三煞。\n壬寅年:不利。犯傍阴府。\n癸卯年:大利。\n甲辰年:利。\n乙巳年:不利。犯三煞，戊己都天。\n丙午年:利。\n丁未年:不利。犯傍阴府、年克，金神。\n戊申年:不利。犯岁破。\n己酉年:不利。犯三煞。\n庚戌年:修造：不利。犯戊己都天 。安葬：利。\n辛亥年:利。忌官符、金神。\n壬子年:不利。犯傍阴府，有制权用。\n癸丑年:不利。犯三煞。\n甲寅年:不利。犯阳八煞。\n乙卯年:不利。犯阴八煞。\n丙辰年:利。\n丁巳年:不利。犯三煞、傍阴府。\n戊午年:利。\n己未年:利。\n庚申年:不利。犯岁破。\n辛酉年:不利。犯三煞。\n壬戌年:利。\n癸亥年:利。\n寅山建造流月吉凶与吉日定局\n正月 吉 甲午、丙午、戊午、庚午、乙酉、己酉、辛酉。\n二月 吉 丙寅、庚寅、乙亥、己亥、辛亥。\n三月 吉 甲子、丙子、戊子、庚子。\n四月 凶 犯山家三煞。\n五月 吉 甲戌、丙戌、戊戌、庚戌、丙寅、庚寅。\n六月 吉 丙寅、庚寅、乙亥、辛亥。\n七月 凶 犯冲山煞。\n八月 凶 犯山家三煞。\n九月 吉 甲午、丙午、戊午、庚午、甲戌、丙戌、戊戌、庚戌。\n十月 吉 甲午、 庚午、甲子、戊子、庚子。\n十一月吉 甲戌、丙戌、戊戌、庚戌。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n寅山安葬流月吉凶与吉日定局\n正月 吉 丙午、庚午、辛卯、癸卯、丙寅、壬寅。\n二月 吉 丙寅、庚寅、戊寅。\n三月 吉 甲午、丙午、庚午、甲子、丙子、庚子。\n四月 凶 犯山家三煞。\n五月 吉 丙寅、庚寅、戊寅。\n六月 吉 丙寅、庚寅、辛卯、癸卯。\n七月 凶 犯冲山煞。\n八月 凶 犯山家三煞。\n九月 吉 甲午、丙午、庚午、甲寅、丙寅、庚寅。\n十月 吉 辛卯、乙未、丁未、辛未、戊午、庚午。\n十一月 吉 丙寅、庚寅、壬寅、丙辰、庚辰。\n十二月 凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s07","name":"甲山庚向","text":"甲山庚向。正五行属木，天干之首，为阳木，居于东方，介于寅卯之间，生于亥。旺于卯、库在未。双山与卯同宫。与亥未三合，禄神在寅，卯为刃，丙为福德，巳为食神，丑未为贵人，己为正财，辛为正官，癸为正印。喜卯寅拱夹；忌申、酉暗冲。课宜：四巳、四寅、四亥吉；忌四卯，带刃凶格也。\n甲山庚向兼寅申分金。分金线为：丙寅丙申线。坐尾宿四度向毕宿十二度吉。 课宜：寅午戌火局，亥卯未木局均吉。\n甲山庚向兼卯酉分金。分金线为：庚寅庚申线。坐心宿三度向毕宿三度吉。 课宜：亥卯未木局吉和申子辰水局吉。\n天帝，惊蛰到山，白露到向；太阳，立冬到山，立夏到向。\n甲山避忌-----天罡四煞:申子辰仙命忌未年、月、日、时。 寅午戌仙命忌丑年、月、日、时。马前炙退:申子辰年. 罗天大退:乙年. 巡山罗睺:寅年. 夹都天:乙.庚年; 六十年空:巳亥年. 消灭煞:辛丑.辛未日.\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山 : 甲山庚向兼寅申分金：忌申年、月、日、时。 甲山庚向兼卯酉分金：忌酉年、月、日、时。\n3.山家三煞 : 甲山(含兼针)：山家三煞忌巳酉丑年、月、日、时。\n4.阴府 : 甲山的傍阴府有乙庚与丁壬两组。日课中如同时出现一组两干丁壬或乙庚全均忌，单干有制可用。\n5.山方煞 : 忌己亥、丙寅日， 己亥、丙寅时小忌。\n6.星曜煞 : 忌庚申、辛酉日(时)，与八煞相同。\n7.冲丁煞 : 甲山庚向兼寅申分金：忌丙申日； 甲山庚向兼卯酉分金：忌庚申日。\n8.弓箭煞 : 忌卯酉二支全，单支不忌。\n9.剑锋煞 : 安葬(修坟)忌寅月，建造则不忌。\n10.日流太岁 : 忌己卯旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 忌甲辰旬空日。\n12.天地燥火 : 天燥火忌寅申时，地燥火忌巳亥时。\n13.消灭煞 : 忌辛丑、辛未日。\n14. 浮天空亡 : 忌壬年。\n甲山造葬流年吉凶定局\n甲子年:权用。犯年克。\n乙丑年:不利。犯三煞，傍阴府。\n丙寅年:大利。忌金神。立向与修方忌，犯巡山罗喉。\n丁卯年:不利。犯傍阴府。有制权用。\n戊辰年:权用。犯年克。\n己巳年:不利。犯三煞。\n庚午年:不利。犯傍阴府。\n辛未年:权用。犯年克，金神，刀砧煞。\n壬申年:不利。犯傍阴府，浮天空亡，有制权用。\n癸酉年:不利。犯三煞。\n甲戌年:大利。\n乙亥年:不利。犯傍阴府，年克，血刃。\n丙子年:大利。忌金神。\n丁丑年:不利。犯三煞，傍阴府。\n戊寅年:大利。忌立向与修方，犯巡山罗喉。\n己卯年:利。忌刀砧煞。\n庚辰年:不利。犯傍阴府。\n辛巳年:不利。犯三煞。\n壬午年:不利。犯傍阴府，浮天空亡，有制权用。\n癸未年:权用。犯年克。\n甲申年:利。\n乙酉年:不利。犯三煞，傍阴府。\n丙戌年:权用。犯年克。\n丁亥年:不利。犯傍阴府，刀砧煞，有制权用。\n戊子年:利。\n己丑年:不利。犯三煞，刀砧煞。\n庚寅年:不利。犯傍阴府，巡山罗喉。\n辛卯年:利。忌金神。\n壬辰年:不利。犯傍阴府，年克，浮天空亡，有制权用。\n癸巳年:不利。犯三煞。\n甲午年:权用。犯年克，刀砧煞。\n乙未年:不利。犯傍阴府。\n丙申年:利。忌金神。\n丁酉年:不利。犯三煞，傍阴府。\n戊戌年:权用。犯年克。\n己亥年:利。\n庚子年:不利。犯傍阴府。\n辛丑年:不利。犯三煞，年克。\n壬寅年:不利。犯傍阴府，巡山罗喉，浮天空亡，有制权用。\n癸卯年:利。\n甲辰年:大利。\n乙巳年:不利。犯三煞，傍阴府。\n丙午年:大利。忌金神。\n丁未年:不利。犯傍阴府，年克，有制权用。\n戊申年:利。\n己酉年:不利。犯三煞。\n庚戌年:不利。犯傍阴府。\n辛亥年:利。\n壬子年:不利。犯傍阴府，浮天空亡，有制权用。\n癸丑年:不利。犯三煞，年克。\n甲寅年:大利。忌立向与修方，犯巡山罗喉。\n乙卯年:不利。犯傍阴府。\n丙辰年:权用。犯年克、金神。\n丁巳年:不利。犯三煞，傍阴府。\n戊午年:大利。\n己未年:利。\n庚申年:不利。犯阳八煞，傍阴府。\n辛酉年:不利。犯阴八煞，三煞，金神。\n壬戌年:不利。犯傍阴府，年克，浮天空亡，有制权用。\n癸亥年:利。\n甲山建造流月吉凶与吉日定局\n正月 吉 甲午、丙午、戊午、壬午。\n二月 吉 己未、辛未、甲寅、戊寅。\n三月 吉 甲子、丙子、戊子、甲申、丙申。\n四月 凶 犯山家三煞。\n五月 吉 己未、癸未、甲戌、戊戌、丙辰、辛亥。\n六月 吉 甲寅、辛亥、甲申、丙申。\n七月 吉 甲子、丙子、戊子、甲申、丙申。\n八月 凶 犯山家三煞。\n九月 吉 甲午、丙午、戊午、乙亥、辛亥、癸卯。\n十月 吉 甲午、丙辰、戊辰、丙子、甲子、戊子。\n十一月吉 甲戌、丙戌、丙辰、戊辰。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n甲山安葬流月吉凶与吉日定局\n正月 凶 犯剑锋煞。\n二月 吉 己未、癸未、甲寅、戊寅、甲申、丙申、戊申。\n三月 吉 甲申、丙申、甲子、丙子、甲午、丙午。\n四月 凶 犯山家三煞。\n五月 吉 甲寅、戊寅、甲申、丙申、戊申。\n六月 吉 甲寅、癸卯、甲申、丙申、辛卯。\n七月 吉 戊申、丙子、戊子、丙辰、戊辰、甲辰。\n八月 凶 犯山家三煞。\n九月 吉 甲午、丙午、甲寅、辛卯、癸卯。\n十月 吉 己未、癸未、癸卯、甲午、戊午、甲子、丙子、戊子。\n十一月吉 戊寅、甲辰、丙辰、戊辰、丙申、壬申。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s08","name":"卯山酉向","text":"卯山酉向。正五行属木，位于正东方，居于甲乙之间，生于亥旺于本山卯、墓于未，与亥未三合一家。天干甲乙与地支寅辰皆为拱夹。喜多见壬，因壬为进贵，乙为进禄，马星为巳，课宜：亥卯未木局，丁壬化合、甲乙比肩格，最喜寅卯辰三顺地支全，为东方秀气格。忌多见甲，因甲多卯为刃不吉。\n卯山酉向兼甲庚分金。分金线为：丁卯丁酉线。坐房宿一度向昂宿四度吉。 课宜：亥卯未木局及申子辰水局。\n卯山酉向兼乙辛分金。分金线为：辛卯辛酉线。坐氏宿八度向胃宿十三度吉。 课宜：亥卯未木局吉及申子辰水局。\n天帝，春分到山，秋分到向；太阳，霜降到山，谷雨到向。\n卯山避忌---马前炙退:申子辰年. 罗天大退:乙年. 巡山罗睺:寅年. 己都天:乙.庚年; 六十年空:巳亥年. 消灭煞:辛丑.辛未日. 太岁堆黄:乙卯年. 坐巡山罗睺:寅年. 八座方:午年月. 白虎方:未年未月; 消灭煞:丁卯,丁酉日.\n1.克山运\n甲已年：山运为辛未土，忌日课四柱纳音木克。\n乙庚年：山运为癸未木，忌日课四柱纳音金克。\n丙辛年：山运为乙未金，忌日课四柱纳音火克。\n丁壬年：山运为丁未水，忌日课四柱纳音土克。\n戊癸年：山运为己未火，忌日课四柱纳音水克。\n2.冲山　:　卯山酉向(含兼针)：忌酉年、月、日、时。\n3.山家三煞　：卯山酉向(含兼针)，山家三煞在巳酉丑年、月、日、时。\n4.阴府　：由于卯山为震卦之正位，故震山的正阴府戊癸二干即是卯山的正阴府。日课中切忌双干全；单干有制权用，一般不用。\n5.山方煞　：忌己亥、丙寅日， 己亥、丙寅时小忌。\n6.星曜煞 ：与八煞相同，忌庚申、辛酉日(时)。\n7.冲丁煞　：卯山兼甲，忌丁酉日(时);卯山兼乙，忌辛酉日(时)。\n8.弓箭煞　：卯为地支山没弓箭煞。\n9.剑锋煞　：己卯月。\n10.日流太岁　：忌己卯旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　；忌甲辰旬空日。\n12.天地燥火　：天燥火忌辰戌时，地燥火忌丑未时。\n13.戊己都天　：忌乙庚二干年。\n14.消灭煞　：忌丁卯、丁酉日\n卯山造葬流年吉凶定局\n甲子年:权用。犯岁刑。\n乙丑年:不利。犯三煞，年克，戊己都天。\n丙寅年:权用。犯年克，金神。\n丁卯年:利。\n戊辰年:不利。犯正阴府。\n己巳年:不利。犯三煞。\n庚午年:坚造，不利。犯戊己都天。安葬。利。\n辛未年:利。忌打火头。\n壬申年:利。忌金神。\n癸酉年:不利。犯三煞，冲山，岁破。\n甲戌年:大利。\n乙亥年:建造，不利。犯戊己都天，打火头；安葬。利。\n丙子年:利。忌金神。\n丁丑年:不利。犯三煞，金神。\n戊寅年:不利。犯正阴府。\n己卯年:大利。忌打火头。\n庚辰年:不利。犯戊己都天，年克。\n辛巳年:不利。犯三煞。\n壬午年:利。忌金神。\n癸未年:不利。犯正阴府，打头火。\n甲申年:利。\n乙酉年:不利。犯三煞，冲山，岁破，戊己都天。\n丙戌年:利。忌金神。\n丁亥年:不利。犯年克，官符，金神，打火头。\n戊子年:不利。犯正阴府。\n己丑年:不利。犯三煞，独火。\n庚寅年:建造，不利。犯戊己都天；安葬。利。\n辛卯年:利。忌金神，打火头。\n壬辰年:利。忌金神。\n癸巳年:不利。犯三煞，正阴府。\n甲午年:利。忌刀砧煞。\n乙未年:建造，不利。犯年克，戊己都天，打火头；安葬。权用。\n丙申年:权用。犯年克。\n丁酉年:不利。犯三煞，冲山，岁破。\n戊戌年:不利。犯正阴府。\n己亥年:不利。犯年克，官符，打火头。\n庚子年:建造，不利。犯戊己都天；安葬。权用。。\n辛丑年:不利。犯三煞，金神，独火。\n壬寅年:权用。犯金神，独火。\n癸卯年:不利。犯正阴府，打火头。\n甲辰年:利。\n乙巳年:不利。犯三煞，戊己都天。\n丙午年:大利。忌金神。\n丁未年:权用。犯打头火，金神。\n戊申年:不利。犯正阴府。\n己酉年:不利。犯三煞，冲山，岁破。\n庚戌年:建造，不利。犯年克，戊己都天，打火头；安葬，权用，年克。\n辛亥年:权用。犯官符，金神，打火头。\n壬子年:利。忌金神。\n癸丑年:不利。犯正阴府,三煞，独火。\n甲寅年:利。忌独火。\n乙卯年:权用。犯戊己都天，打火头。\n丙辰年:利。忌金神。\n丁巳年:不利。犯三煞，年克，金神。\n戊午年:不利。犯正阴府。\n己未年:权用。犯打头火。\n庚申年:不利。犯阳八煞，戊己都天。\n辛酉年:不利。犯阴八煞，三煞，金神，岁破。。\n壬戌年:利。忌金神。\n癸亥年:不利。犯正阴府，年克，打火头。\n卯山竖造流月吉凶与吉日定局\n正月 吉 甲午、丙午、壬午、庚午、丁未。\n二月 吉 丁未、己未、乙亥、丁亥、辛亥、甲寅、丙寅。\n三月 吉 甲子、丙子、庚子、壬子、甲申，丙申。\n四月 凶 犯山家三煞。\n五月 吉 乙未、辛未、丁未、甲午、庚午、壬午、辛亥、乙亥、丁亥、甲戌、庚戌。\n六月 吉 乙亥、辛亥、丁亥、甲寅、壬寅。\n七月 吉 乙未、辛未、甲子、丙子、庚子、壬子。\n八月 凶 犯山家三煞。\n九月 吉 乙亥、丁亥、辛亥、甲午、丙午、庚午、壬午、甲戌、丙戌、壬戌。\n十月 吉 乙未、丁未、辛未、甲午、庚午、壬午。\n十一月吉 庚寅、壬寅、丙申、壬申、丙辰、壬辰、庚辰。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n卯山安葬流月吉凶与吉日定局\n正月 吉 丁卯、辛卯、丙午、壬午、乙卯。\n二月 吉 丁未、己未、庚寅、壬寅、甲寅。\n三月 吉 甲午、丙午、庚午、壬午、乙卯、辛卯。\n四月 凶 犯山家三煞。\n五月 吉 甲寅、庚寅、壬寅。\n六月 吉 甲寅、庚寅、壬寅、甲午、庚午、乙卯、丁卯、辛卯。\n七月 吉 己未、丙申、壬申、壬子、丙辰、壬辰。\n八月 凶 犯山家三煞。\n九月 吉 甲午、丙午、庚午、壬午、庚寅、壬寅。\n十月 吉 乙未、己未、丁未、辛未、甲午、庚午。\n十一月吉 庚寅、丙辰、壬辰、甲寅、壬寅。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s09","name":"乙山辛向","text":"乙山辛向。正五行属木，为阴木，其居卯辰之间，兼卯则喜木；兼辰则喜水。双山以辰同宫，双山应宜作水论。乙喜卯辰挟辅，忌戌酉暗冲；喜卯堆禄，忌辰带刃。丁为福德，午为食神，戊为正财，庚为正官，壬为正印，申子为贵人。课宜：四庚、四壬、 四午吉，忌四辰带刃不吉。\n乙山辛向兼卯酉分金。分金线为：丁卯丁酉线。坐氏宿三度向胃宿五度吉。　课宜：申子辰水局、亥卯未木局吉。\n乙山辛向兼辰戌分金。分金线为：辛卯辛酉线。坐亢宿六度向娄宿十六度吉。　课宜：申子辰水局、亥卯未木局吉。\n天帝，清明到山，寒露到向；太阳，寒露到山，清明到向。\n乙山避忌-----天罡四煞:申子辰仙命忌未年、月、日、时。 寅午戌仙命忌丑年、月、日、时。 马前炙退:申子辰年. 罗天大退:乙年. 巡山罗睺:卯年. 六十年空:子午年. 消灭煞:庚子.庚午日\n1.克山运\n甲已年：山运为甲戌火，忌日课四柱纳音水克。\n乙庚年：山运为丙戌土，忌日课四柱纳音木克。\n丙辛年：山运为戊戌木，忌日课四柱纳音金克。\n丁壬年：山运为庚戌金，忌日课四柱纳音火克。\n戊癸年：山运为壬戌水，忌日课四柱纳音土克。\n2.冲山　：乙山辛向兼卯酉分金：忌酉年、月、日、时。　乙山辛向兼辰戌分金：忌戌年、月、日、时。\n3.山家三煞　：乙山(含兼针)：山家三煞忌巳酉丑年、月、日、时。\n4.阴府　：壬山傍阴府有两组：戊癸与丙辛。日课中如同时出现一组两干戊癸或丙辛全均忌，单干有制可用。\n5.山方煞　；忌己亥、丙寅日，己亥、丙寅时小忌。\n6.星曜煞　： 忌庚申、辛酉日，庚申、辛酉时小忌。\n7.冲丁煞　：乙山兼卯，忌丁酉日(时);乙山兼辰，忌辛酉日(时)。\n8.弓箭煞　；忌辰戌二支全，单支不忌。\n9.剑锋煞　：安葬(修坟)忌酉年卯月，坚造则不忌。\n10.日流太岁　：忌己卯旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　；兼卯，忌甲辰旬空日；兼辰，忌甲午旬空日。\n12.天地燥火　；天燥火忌丑未时，　地燥火忌辰戌时。\n13.消灭煞　：忌庚子、庚午日。\n乙山造葬流年吉凶定局\n甲子年:大利。\n乙丑年:不利。犯三煞。\n丙寅年:不利。犯傍阴府。\n丁卯年:权用。犯年克、忌开山立向，巡山罗喉。\n戊辰年:不利。犯傍阴府，有制权用。\n己巳年:不利。犯三煞。\n庚午年:利。\n辛未年:不利。犯傍阴府，年克。\n壬申年:大利。\n癸酉年:不利。犯三煞，傍阴府。\n甲戌年:大利。\n乙亥年:利。\n丙子年:不利。犯傍阴府。\n丁丑年:不利。犯三煞。\n戊寅年:不利。犯傍阴府，年克。\n己卯年:利。忌开山立向，巡山罗喉。\n庚辰年:大利。\n辛巳年:不利。犯三煞，傍阴府，年克。\n壬午年:利。\n癸未年:不利。犯傍阴府，刀砧煞。有制权用。\n甲申年:权用。犯年克。\n乙酉年:不利。犯三煞。\n丙戌年:不利。犯傍阴府。\n丁亥年:利。\n戊子年:不利。犯傍阴府。\n己丑年:不利。犯三煞。\n庚寅年:权用。犯年克。\n辛卯年:不利。犯傍阴府，巡山罗喉。，刀砧煞。\n壬辰年:大利。\n癸巳年:不利。犯三煞，傍阴府。\n甲午年:不利。\n乙未年:利。\n丙申年:不利。犯傍阴府。\n丁酉年:不利。犯三煞，年克。\n戊戌年:不利。犯傍阴府。\n己亥年:利。\n庚子年:大利。\n辛丑年:不利。犯三煞。\n壬寅年:大利。\n癸卯年:利。忌开山立向，巡山罗喉。\n甲辰年:大利。\n乙巳年:不利。犯三煞。\n丙午年:不利。犯傍阴府。\n丁未年:利。\n戊申年:不利。犯傍阴府。\n己酉年:不利。犯三煞。\n庚戌年:大利。\n辛亥年:不利。犯傍阴府，年克。\n壬子年:利。\n癸丑年:不利。犯三煞，傍阴府。\n甲寅年:权用。犯年克。\n乙卯年:利。忌开山立向，巡山罗喉。\n丙辰年:不利。犯傍阴府。\n丁巳年:不利。犯三煞。\n戊午年:大利。\n己未年:不利。犯三煞。\n庚申年:大利。\n辛酉年:不利。犯傍阴府，年克。\n壬戌年:利。\n癸亥年:不利。犯三煞。\n乙山竖造流月吉凶与吉日定局\n正月 吉 壬午、丙寅、乙未、丁未。\n二月 吉 甲申、壬申、乙未、甲寅、壬寅、乙亥。\n三月 吉 甲子、壬子、甲申、壬申。\n四月 凶 犯山家三煞。\n五月 吉 甲戌、庚戌、壬戌、丁未、壬辰\n六月 吉 甲申、甲寅、壬寅。\n七月 吉 甲子、壬子、甲申。\n八月 凶 犯山家三煞。\n九月 吉 壬午、甲戌、庚戌、壬戌、乙亥、辛亥、甲申。\n十月 吉 甲子、庚子、壬子、甲寅、庚寅、乙卯、辛卯、丁未、癸未。\n十一月吉 庚辰、壬辰、壬申、甲申。\n十二月 凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n乙山安葬流月吉凶与吉日定局\n正月 吉 甲子、壬子、壬午、乙未、壬寅。\n二月 凶 犯剑锋煞。\n三月 吉 甲申、壬申、甲子、壬子、庚午。\n四月 凶 犯山家三煞。\n五月 吉 甲申、壬申、甲寅、壬寅。甲戌、壬戌。\n六月 吉 甲申、甲寅、壬寅。\n七月 吉 壬子、壬辰、壬申、己未、壬午、乙卯。\n八月 凶 犯山家三煞。\n九月 吉 甲寅、壬午、壬寅、甲子、壬子。\n十月 吉 甲子、乙未、丁未、乙卯、丁卯、庚戌。\n十一月吉 甲申、壬申、庚辰、壬辰、甲寅、壬寅。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s10","name":"辰山戌向","text":"辰山戌向。正五行属土，是水的墓库位，生于申，旺于子，与申子三合，三合以水论。喜卯巳夹辅，忌戌未刑冲；课宜：壬癸辛三奇包拱和申子辰三合水局补山进财吉。\n辰山戌向兼乙辛分金。分金线为：丙辰丙戌线。坐角宿十度，向娄宿一度吉。课宜：申子辰三合水局，寅午戌三合火局。\n辰山戌向兼巽乾分金。分金线为：庚辰庚戌线。坐角宿四度向奎宿十四度吉。课宜：申子辰三合水局，寅午戌三合火局亦吉。\n天帝，谷雨到山，霜降到向；太阳，秋分到山，春分到向。\n辰山避忌----- 罗天大退:庚辛年. 太岁堆黄:甲辰年. 穿山罗睺:丁壬年. 八座方:未年未月. 戊己都天:甲己年; 白虎方:申年申月; 消灭煞:庚子庚午日,丙子丙午日. 曜煞:辛酉日.\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山　：辰山(含兼针)：忌戌年、月、日、时。\n3.山家三煞　：辰山(含兼针)：山家三煞忌巳酉丑年、月、日、时。\n4.阴府　：辰山的傍阴府为：丙辛二干。忌双干全，单干有制不忌。\n5.山方煞　：忌丁巳、乙卯日，丁巳、乙卯时小忌。\n6.星曜煞 ：忌甲寅、乙卯日(时)。\n7.冲丁煞　：辰山戌向兼乙辛分金：忌丙戌日(时)。　辰山戌向兼巽乾分金：忌庚戌日(时)。\n8.弓箭煞　：由于为地支山没有弓箭煞。\n9.剑锋煞　：戊辰月\n10.日流太岁　：忌戊辰旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　：忌甲午旬空日。\n12.天地燥火　：天燥火忌巳亥时，地燥火忌寅申时。\n13.戊己都天　：忌甲己两年。\n辰山造葬流年吉凶定局\n甲子年:不利。犯年克、戊己都天、官符。\n乙丑年:不利。犯三煞、金神、血刃。\n丙寅年:不利。犯傍阴府。\n丁卯年:利。\n戊辰年:权用。犯年克、坐岁。\n己巳年:不利。犯三煞、戊己都天。\n庚午年:利。忌金神、血刃。\n辛未年:权用。犯年克。\n壬申年:大利。\n癸酉年:不利。犯三煞。\n甲戌年:不利，犯岁破、金神、血刃。\n乙亥年:权用。犯年克、金神、血刃。\n丙子年:不利。犯傍阴府、官符。\n丁丑年:不利。犯三煞，年克。\n戊寅年:利。\n己卯年:坚造：忌犯戊己都天 。安葬：不忌。\n庚辰年:不利。犯坐岁、年克。\n辛巳年:不利。犯三煞、傍阴府。\n壬午年:利。\n癸未年:权用。犯年克。\n甲申年:大利。\n乙酉年:不利。犯三煞、金神。\n丙戌年:不利。犯傍阴府，岁破、年克。\n丁亥年:利。忌血刃。\n戊子年:利。\n己丑年:不利。犯三煞。\n庚寅年:权用。忌金神。\n辛卯年:不利。犯傍阴府\n壬辰年:不利。犯太岁、年克。\n癸巳年:不利。犯三煞。\n甲午年:坚造：忌犯戊己都天 。安葬：不忌。\n乙未年:不利。犯岁刑。\n丙申年:不利。犯傍阴府。\n丁酉年:不利。犯三煞。\n戊戌年:不利。犯岁破、年克。\n己亥年:坚造：忌犯戊己都天 。安葬：利。\n庚子年:权用。犯官符、金神、血刃。\n辛丑年:不利。犯傍阴府、三煞、年克、血刃。\n壬寅年:利。\n癸卯年:利。\n甲辰年:利。忌修造，犯戊己都天 。\n乙巳年:不利。犯三煞，金神。\n丙午年:不利。犯傍阴府、血刃。\n丁未年:权用。犯年克。\n戊申年:大利。\n己酉年:不利。犯三煞、戊己都天 。\n庚戌年:不利。犯岁破，金神。\n辛亥年:不利。犯傍阴府、血刃。\n壬子年:利。\n癸丑年:不利。犯三煞、年克、血刃。\n甲寅年:坚造：忌犯戊己都天 。安葬：利。\n乙卯年:权用。犯金神。\n丙辰年:不利。犯傍阴府、坐岁。\n丁巳年:不利。犯三煞。\n戊午年:利。忌血刃。\n己未年:坚造：忌犯戊己都天 。安葬：利。\n庚申年:利。忌金神。\n辛酉年:不利。犯傍阴府、三煞。\n壬戌年:不利。犯岁破、年克。\n癸亥年:利。忌血刃。\n辰山建造流月吉凶与吉日定局\n正月 吉 戊午、庚午、壬午、丁未。\n二月 吉 甲申、戊申、戊寅、庚寅、壬寅。\n三月 吉 甲子、戊子、庚子、壬子、甲申、丁卯。\n四月 凶 犯山家三煞。\n五月 吉 甲辰、乙亥、己亥、乙未、己未。\n六月 吉 甲申、戊寅、壬寅、\n七月 吉 甲申、壬申、甲子、戊子、庚子、壬子。\n八月 凶 犯山家三煞。\n九月 凶 犯山家冲山煞。\n十月 吉 甲子、戊子、庚子、壬子、庚午。\n十一月吉 甲辰、壬辰、甲申、戊申、壬申。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n辰山安葬流月吉凶与吉日定局\n正月 吉 壬寅、壬午、丁卯、癸卯。\n二月 吉 甲申、壬申、庚寅、壬寅。\n三月 吉 甲申、壬申、庚子、壬子。\n四月 凶 犯山家三煞。\n五月 吉 甲申、壬申、戊申、庚寅、壬寅、戊寅。\n六月 吉 甲申、庚申、壬申、庚寅、壬寅。\n七月 吉 戊申、壬申、壬辰、壬子、丁卯、癸卯。\n八月 凶 犯山家三煞。\n九月 凶 犯山家冲山煞。\n十月 吉 甲子、庚午、壬午、戊子、庚子。\n十一月吉 甲申、戊申、壬申、甲辰、庚辰、壬辰。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s11","name":"巽山乾向","text":"巽山乾向。正五行属木，八卦中的阴木，居东南之隅，介于辰巳之间，兼辰则以东论，山家三煞为巳酉丑金局；兼巳则以南论，山家三煞为申子辰水局；双山与巳同宫，三合与酉丑会金局，应作金论。喜辰巳夹拱，忌戌亥暗冲。庚为正官，辰为正印，戌为正财，辛纳气。课宜：四辛、四壬及巳酉丑金局吉。\n巽山乾向兼辰戌分金。分金线为：丙辰丙戌线。坐轸宿十三度向奎宿六度吉。课宜：申子辰水局。\n巽山乾向兼巳亥分金。分金线为：庚辰庚戌线。坐轸宿七度向壁宿八度吉。课宜：巳酉丑金局吉，亥卯未木局也吉。\n天帝，立夏到山，立冬到向；太阳，白露到向，惊蛰到向。\n巽山避忌----- 罗天大退:庚辛年. 巡坐山罗睺:辰戌年. 夹都天:甲己年; 六十年空:辰戌年. 消灭煞:丙子.丙午日.\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山　：巽山乾向兼辰戌分金：忌戌年、月、日、时。　巽山乾向兼巳亥分金：忌亥年、月、日、时。\n3.山家三煞　：巽山乾向兼辰戌分金：山家三煞忌巳酉丑年、月、日、时。　巽山乾向兼巳亥分金：山家三煞忌申子辰年、月、日、时。\n4.阴府　：巽山的正阴府为：甲己二干。丁壬与乙庚。日课中如出现双干切忌；单干要双制方可用，如不制，大凶，不可用。\n5.山方煞　：忌乙卯`丁巳日， 乙卯`丁巳时小忌。\n6.星曜煞　： 忌庚申、辛酉日(时)。\n7.冲丁煞　：巽山兼辰，忌丙戌日(时);　巽山兼巳，忌庚戌日(时)。\n8.弓箭煞　：因四维无箭，因此没有弓箭煞。\n9.剑锋煞　：忌戌年辰月。\n10.日流太岁　＂忌戊辰旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　：忌甲午旬空日。\n12.天地燥火　：天燥火忌巳亥时，　地燥火忌寅申时。\n13.消灭煞　：忌丙子、丙午日。\n巽山造葬流年吉凶定局\n甲子年:不利。犯正阴府，年克。\n乙丑年:大利。兼辰：不利。犯三煞。\n丙寅年:利。忌年克。\n丁卯年:大利。\n戊辰年:利。兼巳：不利。犯三煞。造葬均忌立向和修方，犯巡山罗喉。\n己巳年:不利。犯正阴府，\n庚午年:利。\n辛未年:权用。犯年克。\n壬申年:利。兼辰：利。兼巳：不利。犯三煞。\n癸酉年:大利。兼巳：利。兼辰；不利。犯三煞。\n甲戌年:不利。犯正阴府。\n乙亥年:权用。犯年克。\n丙子年:大利。兼辰：利。兼巳：不利。犯三煞。\n丁丑年:权用。犯年克。兼辰；不利。犯三煞。\n戊寅年:大利。\n己卯年:不利。犯正阴府。\n庚辰年:大利。兼巳：不利，犯三煞，巡山罗喉。\n辛巳年:利。兼巳：利。兼辰：不利。犯三煞。\n壬午年:利。\n癸未年:权用。犯年克。\n甲申年:不利。犯正阴府。\n乙酉年:大利。兼巳：利。兼辰：不利。犯三煞。。\n丙戌年:权用。犯年克。\n丁亥年:利。\n戊子年:利。兼辰：利。兼巳：不利。犯三煞。\n己丑年:不利。犯正阴府。\n庚寅年:利。\n辛卯年:大利。\n壬辰年:权用。犯年克，巡山罗喉。\n癸巳年:大利。兼巳：利。兼辰：不利。犯三煞。\n甲午年:不利。犯正阴府。\n乙未年:大利。\n丙申年:利。兼辰：利。兼巳：不利。犯三煞。\n丁酉年:大利。兼巳：利。兼辰：不利。犯三煞。\n戊戌年:权用。犯年克。\n己亥年:不利。犯正阴府。\n庚子年:利。兼辰：利。兼巳：不利。犯三煞。\n辛丑年:权用。犯年克。兼辰：不利。犯三煞。\n壬寅年:利。\n癸卯年:大利。\n甲辰年:不利。犯正阴府，血刃，巡山罗喉。。\n乙巳年:权用。犯年克。兼巳：利。兼辰：不利。犯三煞。\n丙午年:利。\n丁未年:权用。犯年克。\n戊申年:利。兼辰：利。兼巳：不利。犯三煞。\n己酉年:不利。犯正阴府。\n庚戌年:利。\n辛亥年:利。\n壬子年:利。\n癸丑年:权用。犯年克。兼巳：利。兼辰：不利。犯三煞。\n甲寅年:不利。犯正阴府。\n乙卯年:大利。\n丙辰年:权用。犯年克，巡山罗喉。\n丁巳年:利。兼巳：利。兼辰：不利。犯三煞。\n戊午年:利。\n己未年:不利。犯正阴府。\n庚申年:利。兼辰：利。兼巳：不利。犯三煞。\n辛酉年:利。兼巳：利。兼辰：不利。犯三煞。\n壬戌年:权用。犯年克。\n癸亥年:利。\n巽山兼辰建造流月吉凶与吉日定局\n正月 吉 戊午、壬午、丁卯、癸酉、丁未、辛未。\n二月 吉 丙寅、戊寅、庚寅、壬寅、戊申、丙申。\n三月 吉 戊子、庚子、壬子、丙辰。\n四月 凶 犯山家三煞。\n五月 吉 丙辰、壬辰、庚辰、乙未、癸未、丁未、辛未。\n六月 吉 丙申、乙亥、丁亥、辛亥、丙寅、戊寅、庚寅、壬寅。\n七月 吉 戊子、庚子、壬子、丙申、乙未、丁未、辛未、癸未、丁卯。\n八月 凶 犯山家三煞。\n九月 凶 犯冲兼山煞。\n十月 吉 甲子、戊子、壬子、庚子、乙未、辛未、庚午、壬午。\n十一月吉 甲申、丙申、戊申、丙辰、庚辰、壬辰\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n巽山兼辰安葬流月吉凶与吉日定局\n正月 吉 壬午、丁卯、癸卯、辛卯、戊午。\n二月 吉 丙申、壬申、戊申、丙寅、壬寅、戊寅。\n三月 凶 犯剑锋煞。\n四月 凶 犯山家三煞。\n五月 吉 丙申、壬申、戊申、丙寅、壬寅、戊寅。\n六月 吉 丙申、壬申、丙寅、庚寅、壬寅、庚午、壬午。\n七月 吉 壬子、壬申、丙申、戊申、丙辰、壬辰。\n八月 凶 犯山家三煞。\n九月 凶 犯冲兼山煞。\n十月 吉 戊午、庚午、庚子、戊子。\n十一月吉 丙辰、壬辰、丙申、壬申、戊申、丙寅、戊寅、壬寅。\n十二月凶 犯山家三煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n巽山兼巳建造流月吉凶与吉日定局\n正月 吉 丁卯、癸酉、乙酉、丁酉、丁未、辛未。\n二月 吉 乙丑、丁丑、辛丑、癸丑、丁未、辛未。\n三月 凶 犯兼山山家三煞。\n四月 吉 丁卯、辛卯、癸卯、丁丑、癸丑。\n五月 吉 乙未、丁未、辛未、癸未。\n六月 吉 丙寅、戊寅、庚寅、壬寅、丁卯、辛卯、癸卯、丁未、辛未、癸未。\n七月 凶 犯兼山山家三煞。\n八月 吉 丁巳、癸巳、乙丑、丁丑、癸丑、戊寅、庚寅、壬寅。\n九月 吉 庚寅、壬寅、辛卯、癸卯、壬午。\n十月 凶 犯冲兼山煞。\n十一月凶 犯兼山山家三煞。\n十二月吉 乙巳、癸巳、丙寅、戊寅、壬寅。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n巽山兼巳安葬流月吉凶与吉日定局\n正月 吉 丁酉、癸酉、丁卯、辛卯、癸卯。\n二月 吉 丁未、癸未、丙寅、戊寅、庚寅、壬寅。\n三月 凶 犯兼山山家三煞和剑锋煞。\n四月 吉 乙酉、丁酉、癸酉、乙丑、丁丑、癸丑。\n五月 吉 乙丑、癸丑、丙戌、戊戌、壬戌。\n六月 吉 乙酉、丁酉、癸酉、丁卯、癸卯。\n七月 凶 犯兼山山家三煞。\n八月 吉 丁丑、癸丑、丁酉、癸酉、丙寅、庚寅、壬寅。\n九月 吉 丙寅、戊寅、庚寅、壬寅、壬午、庚午。\n十月 凶 犯冲兼山煞。\n十一月凶 犯兼山山家三煞。\n十二月吉 乙酉、丁酉、癸酉、丁卯、辛卯、癸卯。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s12","name":"巳山亥向","text":"巳山亥向。正五行属火，居东南之隅，为金长生之之位，辰午之界，与酉丑三合，三合宜从金论,丙戊为进禄，壬癸为进贵，亥为马，酉丑三会金局，辰午拱夹，忌寅为刑，亥为冲不吉。课宜：四丙、四戊、\n四壬、四癸及巳酉丑三合金局吉。\n巳山亥向兼巽乾分金。分金线为：丁巳丁亥线。坐翌宿十九度向室宿十八度吉。课宜：巳酉丑金局与亥卯未木局。\n巳山亥向兼丙壬分金。分金线为：辛巳辛亥线。坐翌宿十三度向室宿十度吉。课宜：巳酉丑金局吉，亥卯未木局\n天帝，小满到山，小雪到向；太阳，处暑到向，雨水到向\n巳山避忌----- 罗天大退:庚辛年. 太岁堆黄:己巳年. 己都天:甲己年; 白虎方:酉年酉月; 消灭煞:乙卯日.癸酉.丙子.丙午日. 曜煞:辛酉日.八座方:酉年月.\n1.克山运\n甲已年：山运为辛未土，忌日课四柱纳音木克。\n乙庚年：山运为癸未木，忌日课四柱纳音金克。\n丙辛年：山运为乙未金，忌日课四柱纳音火克。\n丁壬年：山运为丁未水，忌日课四柱纳音土克。\n戊癸年：山运为己未火，忌日课四柱纳音水克。\n2.冲山: 巳山(含兼针)忌亥年、月、日、时。\n3.山家三煞: 巳山(含兼针)：山家三煞忌申子辰年、月、日、时。\n4.阴府: 巳山的傍阴府为乙庚二干。日课中如有双干全时忌，单干有制不忌。\n5.山方煞板: 忌乙卯`丁巳日， 乙卯`丁巳时小忌。\n6.星曜煞 : 忌壬子、癸亥日(时)。\n7.冲丁煞 : 巳山兼巽，忌丁亥日(时);巳山兼丙，忌辛亥日(时)。\n8.弓箭煞 : 地支山无弓箭煞。\n9.剑锋煞 : 己巳月\n10.日流太岁 : 忌戊辰旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞 : 忌甲午旬空日。\n12.天地燥火 : 天燥火忌巳亥时， 地燥火忌寅申时。\n13.戊己都天忌甲己年。\n巳山造葬流年吉凶定局\n甲子年:不利。犯三煞、戊己都天 。\n乙丑年:不利。犯傍阴府、年克，官符。\n丙寅年:权用。犯年克、官符。\n丁卯年:大利。\n戊辰年:不利。犯三煞、血刃。\n己巳年:权用。犯年克。坚造：不利。犯戊己都天 。\n庚午年:不利。犯傍阴府、官符。\n辛未年:大利。\n壬申年:不利。犯三煞。\n癸酉年:利。忌血刃。\n甲戌年:权用。犯官符、坚造：不利。犯戊己都天 。\n乙亥年:不利。犯傍阴府、岁破。\n丙子年:不利。犯三煞，刀砧煞。\n丁丑年:利。忌官符。\n戊寅年:权用。犯官符、血刃。\n己卯年:坚造：不利。犯戊己都天 。安葬：利。\n庚辰年:不利。犯三煞、傍阴府。\n辛巳年:大利。\n壬午年:利。忌官符。\n癸未年:大利。\n甲申年:不利。犯三煞，戊己都天。\n乙酉年:不利。犯傍阴府，金神、血刃。\n丙戌年:利。\n丁亥年:不利。犯岁破、年克。\n戊子年:不利。犯三煞、血刃。\n己丑年:坚造：不利。犯戊己都天 。安葬：利。\n庚寅年:不利。犯傍阴府，官符、金神。\n辛卯年:大利。\n壬辰年:不利。犯三煞。\n癸巳年:权用。年克、太岁。\n甲午年:坚造：不利。犯戊己都天 。安葬：利。\n乙未年:不利。犯傍阴府、金神、年克。\n丙申年:不利。犯三煞、年克。\n丁酉年:利。忌血刃。\n戊戌年:权用。犯官符、血刃。\n己亥年:不利。犯岁破、年克、戊己都天 。\n庚子年:不利。犯三煞、傍阴府、金神。\n辛丑年:利。忌官符。\n壬寅年:利。忌官符。\n癸卯年:大利。忌血刃。\n甲辰年:不利。犯三煞、戊己都天 、血刃。\n乙巳年:权用。年克、坐岁。\n丙午年:权用。犯官符。\n丁未年:大利。\n戊申年:不利。犯三煞、血刃。\n己酉年:坚造：不利。犯戊己都天 。安葬：利。\n庚戌年:不利。犯傍阴府、金神、年克。\n辛亥年:不利。犯岁破。\n壬子年:不利。犯三煞。\n癸丑年:利。\n甲寅年:权用。犯官符。坚造：不利。犯戊己都天 。\n乙卯年:不利。犯傍阴府、金神。\n丙辰年:不利。犯三煞、血刃。\n丁巳年:权用。年克、太岁。\n戊午年:权用。犯官符、血刃。\n己未年:坚造：不利。犯戊己都天 。安葬：大利。\n庚申年:不利。犯阳八煞。\n辛酉年:不利。犯阴八煞。\n壬戌年:权用。犯官符。\n癸亥年:不利。犯岁破、年克。\n巳山建造流月吉凶与吉日定局\n正月 吉 丁酉、己酉、癸酉、丁未、辛未。\n二月 吉 丁丑、己丑、辛丑、癸丑、丁未、己未、辛未、癸未。\n三月 凶 犯山家三煞。\n四月 吉 丁丑、己丑、癸丑、辛巳、癸巳、辛卯、癸卯。\n五月 吉 丁未、辛未、癸未、己未、癸巳。\n六月 吉 丁亥、辛亥、辛卯、癸卯。\n七月 凶 犯山家三煞。\n八月 吉 丁丑、己丑、癸丑、癸巳、甲寅、丙寅、壬寅。\n九月 吉 丁卯、己卯、辛卯、癸卯。\n十月 凶 犯冲山煞。\n十一月 凶 犯山家三煞。\n十二月 吉 己巳、癸巳、甲寅、戊寅、壬寅。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n巳山安葬流月吉凶与吉日定局\n正月 吉 丁酉、己酉、癸酉、己卯、丁卯、辛卯、癸卯。\n二月 吉 丁卯、己卯、辛卯、癸卯、丁未、乙未、癸未。\n三月 凶 犯山家三煞。\n四月 吉 丁酉、己酉、癸酉、丁丑、己丑、辛丑、癸丑。\n五月 吉 乙丑、癸丑、辛丑、丙戌、戊戌。\n六月 吉 丁酉、癸酉、丁卯、辛卯、癸卯。\n七月 凶 犯山家三煞。\n八月 吉 丁丑、己丑、癸丑、丁酉、己酉、癸酉。\n九月 吉 丁酉、癸酉、丁卯、辛卯、癸卯。\n十月 凶 犯冲山煞。\n十一月 凶 犯山家三煞。\n十二月 吉 丁酉、癸酉、丙寅、壬寅、丙午、壬午。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s13","name":"丙山壬向","text":"丙山壬向。正五行属火，居于巳午之中的阳火，生于寅，旺于午，戌为库，双山与午同宫，与寅戌三合。巳为禄星，午为羊刃，戌为福德，酉为贵人，辛为正财，癸为正官，乙为正印，喜巳午夹辅，忌亥子暗冲。课宜：四巳、四酉、四亥、四辛吉，忌四午带刃为凶。\n丙山壬向兼巳亥分金。分金线为：丁巳丁亥线。坐翌宿三度向室宿二度吉。课宜：巳酉丑金局与寅午戌火局吉。\n丙山壬向兼午子分金。分金线为：辛巳辛亥线。坐张宿十五度向危宿十二度吉。课宜：寅午戌火局与亥卯未木局吉。\n天帝，芒种到山，大雪到向；太阳，立秋到山，立春到向。\n丙山避忌-----天罡四煞:巳酉丑仙命忌辰年、月、日、时。 亥卯未仙命忌戌年、月、日、时。 马前炙退:亥卯未年. 巡山罗睺:巳年. = 六十年空:申寅年. 消灭煞:乙卯.癸酉日 曜煞:己亥日.\n1.克山运\n甲已年：山运为甲戌火，忌日课四柱纳音水克。\n乙庚年：山运为丙戌土，忌日课四柱纳音木克。\n丙辛年：山运为戊戌木，忌日课四柱纳音金克。\n丁壬年：山运为庚戌金，忌日课四柱纳音火克。\n戊癸年：山运为壬戌水，忌日课四柱纳音土克。\n2.冲山：　丙山壬向兼巳亥分金：忌亥年、月、日、时。丙山壬向兼午子分金：忌子年、月、日、时。\n3.山家三煞：　丙山(含兼针)：山家三煞为申子辰年、月、日、时。\n4.阴府：　丙山的傍阴府为甲己二干。忌二干全，单干有制可用。\n5.山方煞：　忌壬午、庚申日(时)。\n6.星曜煞：　忌壬子、癸亥日(时)。\n7.冲丁煞：　丙山兼巳，忌丁亥日(时);　丙山兼午，忌辛亥日(时)。\n8.弓箭煞：　忌子午二地支全。\n9.剑锋煞：　忌亥年巳月。\n10.日流太岁：　忌戊午旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞：　兼巳，忌甲午旬空日；　兼午，忌甲申旬空日。\n12.天地燥火：　天燥火忌子午时，　地燥火忌卯酉时。\n13. 消灭煞：　忌乙卯、癸酉日。\n14.巡山罗喉：　忌巳年。\n丙山造葬流年吉凶定局\n甲子年:不利。犯三煞，傍阴府。\n乙丑年:大利。\n丙寅年:利。\n丁卯年:大利。\n戊辰年:不利。犯三煞。\n己巳年:不利。犯傍阴府，巡山罗喉。\n庚午年:利。\n辛未年:利。忌开山立向，犯浮天空亡。\n壬申年:不利。犯三煞。\n癸酉年:大利。\n甲戌年:不利。犯傍阴府。\n乙亥年:利。\n丙子年:不利。犯三煞。\n丁丑年:大利。\n戊寅年:权用。犯年克。\n己卯年:不利。犯傍阴府。\n庚辰年:不利。犯三煞。\n辛巳年:权用。犯年克。忌立向与修方，犯巡山罗喉。\n壬午年:利。\n癸未年:利。\n甲申年:不利。犯三煞，傍阴府。\n乙酉年:利。\n丙戌年:利。\n丁亥年:利。\n戊子年:不利。犯三煞。\n己丑年:不利。犯傍阴府。\n庚寅年:权用。犯年克、刀砧煞。\n辛卯年:利。忌开山立向，犯浮天空亡。\n壬辰年:不利。犯三煞。\n癸巳年:利。忌立向与修方，犯巡山罗喉。\n甲午年:不利。犯傍阴府。\n乙未年:大利。\n丙申年:不利。犯三煞，刀砧煞。\n丁酉年:利。\n戊戌年:利。\n己亥年:不利。犯傍阴府。\n庚子年:不利。犯三煞。\n辛丑年:利。忌开山立向，犯浮天空亡。\n壬寅年:利。\n癸卯年:大利。\n甲辰年:不利。犯三煞，傍阴府。\n乙巳年:利。忌立向与修方，犯巡山罗喉。\n丙午年:利。\n丁未年:大利。\n戊申年:不利。犯三煞。\n己酉年:不利。犯傍阴府。\n庚戌年:利。\n辛亥年:利。忌开山立向，犯浮天空亡。\n壬子年:不利。犯三煞，阳八煞。\n癸丑年:大利。\n甲寅年:不利。犯傍阴府。\n乙卯年:大利\n丙辰年:不利。犯三煞。\n丁巳年:利。忌立向与修方，犯巡山罗喉。\n戊午年:利。\n己未年:不利。犯傍阴府。\n庚申年:不利。犯三煞。\n辛酉年:利。忌开山立向，犯浮天空亡。\n壬戌年:利。\n癸亥年:不利。犯阴八煞。\n丙山建造流月吉凶与吉日定局\n正月 吉 丙午、庚午、丁卯。\n二月 吉 丙寅、戊寅、庚寅、壬寅、乙未、辛未、丁未。\n三月 凶 犯山家三煞。\n四月 吉 丙午、庚午、丁丑、癸丑。\n五月 吉 戊戌、戌庚、丁未、辛未、癸未。\n六月 吉 戊寅、壬寅、丙寅。\n七月 凶 犯山家三煞。\n八月 吉 乙丑、丁丑、癸丑、丁巳、癸巳、戊寅、壬寅、庚寅。\n九月 吉 丙午、庚午、乙未、丁未。\n十月 吉 庚午、丁酉、辛酉、丁未、乙未、辛未。\n十一月凶 犯山家三煞。\n十二月吉 丙寅、戊寅、壬寅、乙巳、癸巳。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n丙山安葬流月吉凶与吉日定局\n正月 吉 丙午、丁酉、辛酉.\n二月 吉 丙寅、庚寅、壬寅、癸未、丁未。\n三月 凶 犯山家三煞。\n四月 凶 犯剑锋煞。\n五月 吉 庚寅、丙寅、壬寅。\n六月 吉 丁卯、辛卯、癸卯、丁酉、辛酉、丙午。\n七月 凶 犯山家三煞。\n八月 吉 戊寅、庚寅、壬寅、乙丑、丁丑、癸丑。\n九月 吉 庚午、丙午、丙寅、庚寅、丁酉。\n十月 吉 庚午、丁卯、辛卯、癸卯、乙未、丁未、辛未、癸未。\n十一月 凶 犯山家三煞。\n十二月 吉 丙寅、庚寅、壬寅、丙午、庚午、丁酉、辛酉。\n注：1.选日只论节气。不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s14","name":"午山子向","text":"午山子向。正五行属火，居离卦正中，长生于寅，旺于午，库在戌。天干丙丁、地支巳未皆为拱辅，丁为进禄，辛为进贵，喜与未为六合，与寅戌为三合，申为马星，忌午为刑。乙为正印，戊为食神，辛为正财，癸为正官。课宜：寅午戌火局。\n午山子向兼丙壬分金。分金线为：丙午丙子线。坐张宿六度向危宿三度吉。课宜：寅午戌火局与巳酉丑金局。\n午山子向兼丁癸分金。分金线为：庚午庚子线。坐星宿六度向虚宿六度吉。课宜：寅午戌火局与亥卯未木局吉。\n天帝，夏至到山，冬至到向；太阳，大暑到山，大寒到向。\n午山避忌----- 马前炙退:亥卯未年. 太岁堆黄:戊午年. 穿坐山罗睺:卯丙辛年; 八座方:酉年月. 戊都天:戊癸年; 白虎方:戌年月; 消灭煞:乙卯.癸酉.甲辰.壬戌日. 曜煞:己亥日.\n1.克山运\n甲已年：山运为甲戌火，忌日课四柱纳音水克。\n乙庚年：山运为丙戌土，忌日课四柱纳音木克。\n丙辛年：山运为戊戌木，忌日课四柱纳音金克。\n丁壬年：山运为庚戌金，忌日课四柱纳音火克。\n戊癸年：山运为壬戌水，忌日课四柱纳音土克。\n2.冲山　：午山子向兼丙壬分金：忌子年、月、日、时。　午山子向兼丁癸分金：忌癸年、月、日、时。\n3.山家三煞　：午山(含兼针)：山家三煞忌申子辰年、月、日、时。\n4.阴府　：因午山为离卦的正位，因此离卦的阴府既为午山的阴府，所以午山的正阴府为：丁壬二干。日课中双干全切忌，单干要三制方可用。\n5.山方煞　：忌壬午、庚申日(时)。\n6.星曜煞　： 忌壬子、癸亥日(时)。\n7.冲丁煞　：午山兼丙，忌丙子日(时);午山兼丁，忌庚午日(时)。\n8.弓箭煞　：地支山没弓箭煞。\n9.剑锋煞　：戊午月\n10.日流太岁　：忌戊午旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　；忌甲申旬空日。\n12.天地燥火　：天燥火忌子午时，　地燥火忌卯酉时。\n13. 戊己都天　：忌戊癸年。\n午山造葬流年吉凶定局\n甲子年:不利。犯三煞、岁破、金神。\n乙丑年:大利。\n丙寅年:权用。犯官符、金神、打头火。\n丁卯年:不利。犯正阴府、年克。\n戊辰年:不利。犯三煞、戊己都天 。\n己巳年:利。忌金神。\n庚午年:利。忌打头火。\n辛未年:权用。犯金神。\n壬申年:不利。犯正阴府、三煞、独火。\n癸酉年:坚造：不利。犯戊己都天 。安葬：利。\n甲戌年:权用。犯金神、打头火。\n乙亥年:利。\n丙子年:不利。犯三煞、岁破。\n丁丑年:不利。犯正阴府。\n戊寅年:不利。犯官符、打头火、年克、戊己都天 。\n己卯年:权用。犯金神。\n庚辰年:不利。犯三煞。\n辛巳年:权用。犯年克、金神。\n壬午年:不利。犯正阴府，打头火。\n癸未年:坚造：不利。犯戊己都天 。安葬：权用。\n甲申年:不利。犯三煞、年克，独火、金神。\n乙酉年:利。\n丙戌年:利。忌金神。\n丁亥年:不利。犯正阴府。\n戊子年:不利。犯三煞、戊己都天 。\n己丑年:利。忌金神。\n庚寅年:权用。犯年克、金神。\n辛卯年:利。忌金神。\n壬辰年:不利。犯三煞。\n癸巳年:坚造：不利。犯戊己都天 。安葬：利。\n甲午年:权用。犯金神、打头火、坐岁。\n乙未年:利。忌独火。\n丙申年:不利。犯三煞、金神。\n丁酉年:不利。犯正阴府、年克。\n戊戌年:坚造：不利。犯戊己都天 。安葬：权用、犯打头火。\n己亥年:权用。犯金神。\n庚子年:不利。犯三煞。\n辛丑年:利。忌金神。\n壬寅年:不利。犯正阴府、金神、打头火。\n癸卯年:坚造：不利。犯戊己都天 。安葬：利。\n甲辰年:不利。犯三煞、金神。\n乙巳年:大利\n丙午年:权用。犯打头火、金神。\n丁未年:不利。犯正阴府、独火。\n戊申年:不利。犯三煞、年克、戊己都天、独火。\n己酉年:大利。忌金神。\n庚戌年:利。\n辛亥年:权用。犯年克、金神。\n壬子年:不利。犯正阴府、阳八煞、三煞、岁破。\n癸丑年:坚造：不利。犯戊己都天 。安葬：利。\n甲寅年:权用。犯年克、官符。\n乙卯年:利。\n丙辰年:不利。犯三煞、金神。\n丁巳年:不利。犯正阴府。\n戊午年:坚造：不利。犯戊己都天 。安葬：利。\n己未年:权用。犯金神、独火。\n庚申年:不利。犯三煞、年克，独火。\n辛酉年:利。忌金神。\n壬戌年:不利。犯正阴府。\n癸亥年:不利。犯阴八煞。\n午山建造流月吉凶与吉日定局\n正月 吉 甲午、丙午、庚午、己酉、癸酉、乙酉。\n二月 吉 甲寅、丙寅、戊寅、庚寅、乙丑、癸丑、辛巳、辛未。\n三月 凶 犯山家三煞。\n四月 吉 甲午、丙午、庚午、乙丑、癸丑。\n五月 吉 甲戌、戊戌、庚戌、乙未、丁未、癸未。\n六月 吉 甲寅、丙寅、戊寅、壬寅、乙亥、丁亥。\n七月 凶 犯山家三煞。\n八月 吉 乙丑、己丑、癸丑、乙巳、己巳、癸巳。\n九月 吉 甲午、庚午、丙午、甲戌、丙戌、戊戌、壬戌。\n十月 吉 甲午、庚午、乙酉、辛酉、己酉、癸酉。\n十一月凶 犯山家三煞。\n十二月吉 甲寅、丙寅、戊寅、壬寅、乙巳、己巳、癸巳。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n午山安葬流月吉凶与吉日定局\n正月 吉 甲午、乙酉、己酉、辛酉、癸酉、丙寅、壬寅、庚寅、戊寅。\n二月 吉 丙寅、庚寅、辛未、癸未、己未。\n三月 凶 犯山家三煞。\n四月 吉 甲午、丙午、庚午、乙酉、辛酉、癸酉。\n五月 吉 甲寅、丙寅、戊寅、庚寅、乙丑、己丑、癸丑\n六月 吉 甲寅、丙寅、戊寅、庚寅、乙酉、辛酉、癸酉。\n七月 凶 犯山家三煞。\n八月 吉 甲寅、丙寅、戊寅、庚寅、己丑、癸丑、己酉、癸酉。\n九月 吉 甲午、庚午、丙午、甲寅、丙寅、庚寅、乙酉、辛酉、癸酉。\n十月 吉 甲午、庚午、乙亥、辛卯、癸卯、己卯。\n十一月凶 犯山家三煞。\n十二月吉 甲午、丙午、庚午、丙寅、庚寅、乙酉、辛酉、癸酉。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s15","name":"丁山癸向","text":"丁山癸向。正五行属火，双山与未同宫，居于午未之界，兼午则属南，喜火；兼未则属西南，喜木。喜午未夹辅，忌子丑暗冲，甲为正印，己为食神，壬为正官。庚为正财，酉、亥为贵人。课宜：四壬、四己、四酉、四亥吉。\n丁山癸向兼午子分金。分金线为：丙午丙子线。坐柳宿十一度向女宿八度吉。课宜：寅午戌火局和亥卯未木局吉。\n丁山癸向兼未丑分金。分金线为：庚午庚子线。坐柳宿四度向女宿一度吉。课宜：亥卯未木局，寅午戌火局亦吉。\n天帝，小暑到山，小寒到向。太阳，小暑到山，小寒到向。\n丁山避忌-----天罡四煞:巳酉丑仙命忌辰年、月、日、时。 亥卯未仙命忌戌年、月、日、时。 马前炙退:亥卯未年. 巡山罗睺:午年; 夹都天:戊癸年; 六十年空:卯酉年. 消灭煞甲辰.壬戌日 古墓煞;辰巳月, 曜煞:己亥日.\n1.克山运\n甲已年：冬至前山运为乙丑金，忌日课四柱纳音火克。\n冬至后山运为丁丑水，忌日课四柱纳音土克。\n乙庚年：冬至前山运为丁丑水，忌日课四柱纳音土克。\n冬至后山运为己丑火，忌日课四柱纳音水克。\n丙辛年：冬至前山运为己丑火，忌日课四柱纳音水克。\n冬至后山运为辛丑土，忌日课四柱纳音木克。\n丁壬年：冬至前山运为辛丑土，忌日课四柱纳音木克。\n冬至后山运为癸丑木，忌日课四柱纳音金克。\n戊癸年：冬至前山运为癸丑木，忌日课四柱纳音金克。\n冬至后山运为乙丑金，忌日课四柱纳音火克。\n2.冲山　：丁山癸向兼午子分金：忌子年、月、日、时。　丁山癸向兼未丑分金：忌丑年、月、日、时。\n3.山家三煞　：丁山(含兼针)：山家三煞忌申子辰年、月、日、时。\n4.阴府　：丁山傍阴府为乙庚二干。忌二干全，单干有制可用。\n5.山方煞　：忌壬午、庚申日(时)。\n6.星曜煞　： 忌壬子、癸亥日(时)。\n7.冲丁煞　：丁山兼午，忌丙子日(时);丁山兼未，忌庚子日(时)。\n8.弓箭煞　：忌丑未二支全。\n9.剑锋煞　：忌子年午月。\n10.日流太岁　：忌戊午旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　：忌甲申旬空日日。\n12.天地燥火　：天燥火忌卯酉时，　地燥火忌子午时。\n13.消灭煞　：忌甲辰、壬戌日。\n14.巡山罗喉　：忌午年。\n15.浮天空亡　：忌庚年。\n丁山造葬流年吉凶定局\n甲子年:不利。犯三煞、刀砧煞。\n乙丑年:不利。犯傍阴府。\n丙寅年:利。\n丁卯年:大利\n戊辰年:不利。犯三煞。\n己巳年:利。\n庚午年:不利。犯傍阴府、巡山罗喉、浮天空亡。\n辛未年:大利。\n壬申年:不利。犯三煞、年克，刀砧煞。\n癸酉年:权用。犯年克。\n甲戌年:权用。犯年克。\n乙亥年:不利。犯傍阴府。\n丙子年:不利。犯三煞，年克。\n丁丑年:利。\n戊寅年:利。\n己卯年:大利。\n庚辰年:不利。犯傍阴府，三煞、浮天空亡。\n辛巳年:利。\n壬午年:权用。犯年克。\n癸未年:利。\n甲申年:不利。犯三煞。\n乙酉年:不利。犯傍阴府。\n丙戌年:利。\n丁亥年:利。\n戊子年:不利。犯三煞。\n己丑年:权用。犯年克。\n庚寅年:不利。犯傍阴府，浮天空亡。\n辛卯年:大利。\n壬辰年:不利。犯三煞。\n癸巳年:利。\n甲午年:利。忌立向与修方，犯巡山罗喉。\n乙未年:不利。犯傍阴府。\n丙申年:不利。犯三煞。\n丁酉年:利。\n戊戌年:利。\n己亥年:大利。\n庚子年:不利。犯傍阴府、年克，浮天空亡。\n辛丑年:利。\n壬寅年:利。\n癸卯年:权用。犯年克。\n甲辰年:不利。犯三煞。\n乙巳年:不利。犯傍阴府。\n丙午年:权用。犯年克。忌立向与修方，犯巡山罗喉。\n丁未年:利。\n戊申年:不利。犯三煞。\n己酉年:利。\n庚戌年:不利。犯傍阴府、浮天空亡。\n辛亥年:大利。\n壬子年:不利。犯三煞、阳八煞。\n癸丑年:利。\n甲寅年:利。\n乙卯年:不利。犯傍阴府。\n丙辰年:不利。犯三煞。\n丁巳年:利。\n戊午年:利。忌立向与修方，犯巡山罗喉；开山不忌。\n己未年:利。\n庚申年:不利。犯傍阴府、浮天空亡。\n辛酉年:利。\n壬戌年:利。\n癸亥年:不利。犯阴八煞。\n丁山建造流月吉凶与吉日定局\n正月 吉 丁卯、丙午、癸酉、己酉、丁酉。\n二月 吉 丁未、己未、癸未、丁亥、辛亥。\n三月 凶 犯山家三煞。\n四月 吉 丁卯、辛卯、己卯、癸卯、丁丑、辛丑、己丑、癸丑。\n五月 吉 丁未、己未、辛未、癸未、丙戌、戊戌。\n六月 吉 丁亥、辛亥、甲寅、丙寅、戊寅、壬寅。\n七月 凶 犯山家三煞。\n八月 吉 丁丑、己丑、癸丑、己巳、癸巳、丁巳。\n九月 吉 丁亥、辛亥、甲戌、丙戌、丙午。\n十月 吉 丁未、辛未、丁酉、辛酉、癸酉、甲午。\n十一月凶 犯山家三煞。\n十二月吉 甲寅、丙寅、戊寅、壬寅、己巳、癸巳。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n丁山安葬流月吉凶与吉日定局\n正月 吉 丁卯、辛卯、癸卯、丁酉、辛酉、癸酉、丙午。\n二月 吉 丁未、己未、癸未、甲寅、丙寅、戊寅、壬寅。\n三月 凶 犯山家三煞。\n四月 吉 丁丑、己丑、癸丑、丁酉、己酉、癸酉、甲午、丙午。\n五月 凶 犯剑锋煞。\n六月 吉 甲午、甲寅、丙寅、壬寅、丁酉、辛酉、癸酉。\n七月 凶 犯山家三煞。\n八月 吉 丁丑、己丑、癸丑、丙辰、戊辰、壬辰、丙寅、戊寅、壬寅。\n九月 吉 甲午、甲寅、丙寅、壬寅、丁卯、辛卯、癸卯。\n十月 吉 丁未、己未、辛未、癸未、丁卯、辛卯、癸卯。\n十一月凶 犯山家三煞。\n十二月吉 丁酉、辛酉、癸酉、甲午、丙午、丁卯、辛卯、癸卯。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s16","name":"未山丑向","text":"未山丑向。正五行属土，居于午申之间，为木的库位，与亥卯三合，以三合作木论。甲为官星，丁为正印，辛为食神，壬为财星。喜午申夹辅，忌子相害，戌刑而丑冲；喜甲戊庚为三奇贵格，但忌巳为刃。课宜：四丁、四壬、及亥卯未三合木局吉，忌四巳为刃凶。\n未山丑向兼丁癸分金。分金线为：丁未丁丑线，坐井宿二十八度向斗宿二十三度吉。课宜：亥卯未木局吉。\n未山丑向兼坤艮分金。分金线为：辛未辛丑线，坐井宿二十一度向斗宿十七度吉。课宜：亥卯未木局吉，巳酉丑金局次吉。\n天帝，大暑到山，大寒到向；太阳，夏至到山，冬至到向。\n未山避忌---- 罗天大退:己戊年. 太岁堆黄:癸未年. 八座方:戌年月. 己都天:戊癸年; 白虎方:亥年月; 消灭煞:甲辰.壬戌.庚子.庚午日. 曜煞:乙卯日.\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山　：未山丑向(含兼针)的冲山煞为丑，即忌丑年、月、日、时。\n3.山家三煞　：未山(含兼针)：山家三煞忌申子辰年、月、日、时。\n4.阴府　：未山的傍阴府为戊癸二干。忌日课中二干全，单干有制不忌。\n5.山方煞　；忌辛酉、戊辰日(时)。\n6.星曜煞　： 忌甲寅、乙卯日(时)。\n7.冲丁煞 : 未山丑向兼丁癸：忌丁丑日(时)。未山丑向兼坤艮：忌辛丑日(时)。\n8.弓箭煞 : 地支山没有弓箭煞。\n9.剑锋煞 : 地支山没有剑锋煞。\n10.日流太岁 : 忌己未旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞忌甲申旬空日。\n12.天地燥火 : 天燥火忌巳亥时，地燥火忌寅申时。\n13. 戊己都天 :　忌戊癸年。\n未山造葬流年吉凶定局\n甲子年:不利。犯三煞。\n乙丑年:不利。犯岁破。\n丙寅年:利。\n丁卯年:利。\n戊辰年:不利。犯三煞，傍阴府、戊己都天 。\n己巳年:利。\n庚午年:利。\n辛未年:权用。犯年克。\n壬申年:不利。犯三煞。\n癸酉年:不利。犯傍阴府，戊己都天 。\n甲戌年:利。\n乙亥年:权用。犯年克、流财、血刃。\n丙子年:不利。犯三煞。\n丁丑年:不利。犯岁破、年克，流财。\n戊寅年:不利。犯傍阴府、戊己都天 。\n己卯年:利。\n庚辰年:不利。犯三煞。\n辛巳年:利。忌金神。\n壬午年:利。\n癸未年:不利。犯傍阴府、戊己都天、年克。\n甲申年:不利。犯三煞。\n乙酉年:大利。\n丙戌年:权用。犯年克、流财、金神。\n丁亥年:大利。\n戊子年:不利。犯三煞，傍阴府、戊己都天 。\n己丑年:不利。犯岁破、金神，流财。\n庚寅年:大利\n辛卯年:利。忌官符、金神。\n壬辰年:不利。犯三煞、年克。\n癸巳年:不利。犯傍阴府、戊己都天。\n甲午年:权用。犯年克、金神。\n乙未年:大利。\n丙申年:不利。犯三煞，金神。\n丁酉年:大利。\n戊戌年:不利。犯傍阴府、年克、戊己都天。\n己亥年:大利。\n庚子年:不利。犯三煞。\n辛丑年:不利。犯年克、岁破、金神。\n壬寅年:利。\n癸卯年:不利。犯傍阴府、戊己都天。\n甲辰年:不利。犯三煞。\n乙巳年:权用。犯年克。\n丙午年:权用。犯官符。\n丁未年:权用。犯年克。\n戊申年:不利。犯三煞，傍阴府、戊己都天 。\n己酉年:大利。\n庚戌年:利。\n辛亥年:利。\n壬子年:不利。犯三煞。\n癸丑年:不利。犯岁破，傍阴府、戊己都天 。\n甲寅年:不利。犯阳八煞。\n乙卯年:不利。犯阴八煞。\n丙辰年:不利。犯三煞、年克、金神。\n丁巳年:大利。\n戊午年:不利。犯傍阴府、戊己都天。\n己未年:大利。\n庚申年:不利。犯三煞。\n辛酉年:权用。犯金神、流财。\n壬戌年:权用。犯年克、流财。\n癸亥年:不利。犯傍阴府、戊己都天、流财。\n未山建造流月吉凶与吉日定局\n正月 吉 丁卯、甲午、丙午、庚午、乙酉、丁酉、己酉。\n二月 吉 丁未、己未、乙亥、丁亥、辛亥。\n三月 凶 犯山家三煞。\n四月 吉 丁卯、辛卯、己卯、甲午、丙午、庚午、壬午。\n五月 吉 乙未、丁未、己未、辛未。\n六月 吉 乙亥、丁亥、己亥、辛亥、丙寅、庚寅。\n七月 凶 犯山家三煞。\n八月 吉 丁巳、己巳、乙巳、辛巳、乙亥、丁亥、己亥、辛亥。\n九月 吉 乙亥、丁亥、己亥、辛亥、甲午、丙午、庚午、壬午。\n十月 吉 乙未、丁未、辛未、乙酉、丁酉、己酉。\n十一月凶 犯山家三煞。\n十二月凶 犯冲山煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n未山安葬流月吉凶与吉日定局\n正月 吉 辛卯、丁卯、乙酉、丁酉、己酉。\n二月 吉 丁未、丁卯。\n三月 凶 犯山家三煞。\n四月 吉 乙酉、丁酉、己酉、甲午、庚午。\n五月 吉 丙寅、庚寅、壬寅、甲戌、丙戌、庚戌、壬戌。\n六月 吉 辛卯、丁卯、乙酉、丁酉。\n七月 凶 犯山家三煞。\n八月 吉 丁酉、己酉、壬申、丙寅、庚寅、壬寅。\n九月 吉 乙酉、丁酉、丙寅、庚寅、壬寅。\n十月 吉 乙未、丁未、辛未、丁卯、己卯、辛卯。\n十一月凶 犯山家三煞。\n十二月凶 犯冲山煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s17","name":"坤山艮向","text":"坤山艮向。正五行属土，居于西南之隅，介于未申之间，兼未则属南，兼申则属西，双山与申同宫，与子辰三合。喜未申拱夹，忌丑寅暗冲。甲为正官，丙为正印，壬为正财，乙癸纳气。课宜：四乙、四癸、四巳及申子辰水局。\n坤山艮向兼未丑分金。分金线为：丁未丁丑线。坐井宿十三度向斗宿九度吉。课宜：亥卯未三合木局补山吉。\n坤山艮向兼申寅分金。分金线为：辛未辛丑线。坐井宿六度向斗宿一度吉。课宜：申子辰三合水局吉。\n天帝，立秋到山，立春到向。太阳，芒种到山，大雪到向。\n坤山避忌---- 罗天大退:己戊年. 坐巡山罗睺:巳午未年. 六十年空:丑未年. 消灭煞:庚子.各个地区之间午日. 曜煞:乙卯日.\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山　：坤山艮向兼未丑分金：忌丑年、月、日、时。　坤山艮向兼申寅分金：忌寅年、月、日、时。\n3.山家三煞　：坤山艮向兼未丑分金：山家三煞忌申子辰年、月、日、时。　坤山艮向兼申寅分金：山家三煞忌亥卯未年、月、日、时。\n4.阴府　：坤山正阴府有两组：丙辛与戊癸。丙辛组单干、双干均忌，　戊癸二干全．忌，单干有制可用。\n5.山方煞　：忌辛酉、戊辰日(时)。\n6.星曜煞　： 坤山(含兼针)忌甲寅、乙卯日(时)。\n7.冲丁煞　：坤山艮向兼未丑分金：忌丁丑日(时)；　坤山艮向兼申寅分金：忌辛丑日(时)。\n8.弓箭煞　：四维之山没弓箭煞。\n9.剑锋煞　：忌丑年未月。\n10.日流太岁　：忌己未旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　：坤山艮向兼未丑分金：忌甲申旬空日；　坤山艮向兼申寅分金：忌甲戌旬空日。\n12.天地燥火　：天燥火忌巳亥时，　地燥火忌寅申时。\n13.巡山罗堠　：忌未年.\n14.消灭煞　：忌庚子、庚午日。\n15.浮天空亡　：忌戊年。\n坤山造葬流年吉凶定局\n甲子年:权用。犯年克。兼申：利。兼未：不利。犯三煞。\n乙丑年:利。兼未不利。冲未。\n丙寅年:不利。犯正阴府。\n丁卯年:利。兼未：大利。兼申：不利，犯三煞。\n戊辰年:不利。犯正阴府、年克、浮天空亡。兼未：忌用，犯\n三煞。兼申：权用。\n己巳年:利。\n庚午年:利。\n辛未年:不利。犯正阴府，年克，巡山罗喉。\n壬申年:大利。兼申：利。兼未：不利。犯三煞。\n癸酉年:不利。犯正阴府。兼未、申：权用(有制)。\n甲戌年:利。\n乙亥年:权用。犯年克。兼未：利。兼申：不利，犯三煞。\n丙子年:不利。犯正阴府。\n丁丑年:权用。犯年克。兼未：不利。丑未相冲。\n戊寅年:不利。犯正阴府，浮天空亡，有制可用。\n己卯年:利。兼未：大利。兼申：不利、犯三煞。\n庚辰年:利。兼未：不利，犯三煞。兼申：大利。\n辛巳年:不利。犯三煞。\n壬午年:利。\n癸未年:不利。犯正阴府、年克、巡山罗喉。\n甲申年:大利。兼未：不利，犯三煞。兼申：利。\n乙酉年:利。\n丙戌年:不利。犯正阴府。\n丁亥年:大利。兼未：利。兼申：不利。犯三煞。\n戊子年:不利。犯正阴府。兼未：忌用，犯三煞。兼申：利。忌\n立向与修方，犯浮天空亡。\n己丑年:利。兼未：不利。丑未相冲。兼申：大利。\n庚寅年:利。兼申：不利。寅申相冲。\n辛卯年:不利。犯正阴府。\n壬辰年:权用。犯年克。\n癸巳年:利。\n甲午年:权用。犯年克。\n乙未年:利。总忌立向与修方，犯巡山罗喉。兼未：大利。兼\n申；不利。犯三煞。\n丙申年:不利。犯正阴府。\n丁酉年:利。\n戊戌年:不利。犯正阴府，年克，浮天空亡。\n己亥年:利。\n庚子年:大利。兼未：不利。犯三煞。兼申：大利。\n辛丑年:不利。犯正阴府。\n壬寅年:利。兼申：不利。寅申相冲。\n癸卯年:不利。犯正阴府。\n甲辰年:利。兼未：不利，犯三煞。兼申：大利。\n乙巳年:大利。\n丙午年:不利。犯正阴府。\n丁未年:权用。犯年克。忌立向与修方，犯巡山罗喉。\n戊申年:不利。犯正阴府，浮天空亡。\n己酉年:利。\n庚戌年:利。\n辛亥年:不利。犯正阴府。\n壬子年:利。兼未：不利。犯三煞。兼申：大利。\n癸丑年:不利。犯正阴府，年克。\n甲寅年:不利。犯阳八煞。\n乙卯年:不利。犯阴八煞。\n丙辰年:不利。犯正阴府。\n丁巳年:大利。\n戊午年:不利。犯正阴府，浮天空亡。\n己未年:利。忌立向与修方，犯巡山罗喉。\n庚申年:利。兼未：不利，犯三煞。兼申：利。\n辛酉年:不利。犯正阴府。\n壬戌年:权用。犯年克。\n癸亥年:不利。犯正阴府。有制权用。\n坤山兼未建造流月吉凶与吉日定局\n正月 吉 丁卯、丁未、庚午、乙酉、丁酉、己酉。\n二月 吉 丁未、丁亥、乙亥、己亥、乙丑、丁丑、己丑。\n三月 凶 犯兼山山家三煞。\n四月 吉 丁丑、己丑、乙酉、丁酉、己酉、甲午、壬午。\n五月 吉 乙未、丁未、己亥。\n六月 吉 乙亥、丁亥、壬寅、庚寅。\n七月 凶 犯兼山山家三煞。\n八月 吉 丁巳、己巳、庚寅、壬寅。\n九月 吉 丁卯、己卯、乙亥、丁亥、庚午、壬午。\n十月 吉 乙未、丁未、乙酉、丁酉、己酉、甲午、壬寅。\n十一月凶 犯兼山山家三煞。\n十二月凶 犯冲兼山煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n坤山兼未安葬流月吉凶与吉日定局\n正月 吉 丁卯、己卯、庚午、乙酉、丁酉、己酉。\n二月 吉 丁未、庚寅、壬寅、甲戌、庚戌、壬戌。\n三月 凶 犯兼山山家三煞。\n四月 吉 乙酉、丁酉、己酉、甲午。\n五月 吉 庚寅、戊寅、壬寅\n六月 凶 犯剑锋煞。\n七月 凶 犯兼山山家三煞。\n八月 吉 庚寅、壬寅、壬辰。\n九月 吉 乙酉、丁酉、癸酉、丁卯、甲午、壬午。\n十月 吉 丁未、乙酉、丁酉、己酉、丁卯、己卯、甲午。\n十一月凶 犯兼山山家三煞。\n十二月凶 犯冲兼山煞。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n坤山兼申建造流月吉凶与吉日定局\n正月 凶 犯冲兼山煞。\n二月 凶 犯兼山山家三煞。\n三月 吉 甲子、壬子、甲申、壬午、乙巳、己巳。\n四月 吉 甲子、壬子、甲午、壬午。\n五月 吉 甲戌、庚戌、壬戌、甲辰、壬辰。\n六月 凶 犯兼山山家三煞。\n七月 吉 甲子、壬子、壬辰。\n八月 吉 庚子、壬子、壬辰。\n九月 吉 庚子、壬子、甲午、壬午。\n十月 凶 犯兼山山家三煞。\n十一月吉 甲申、庚申、壬申、甲辰、壬辰、甲戌、庚戌、壬戌。\n十二月吉 甲申、庚申、壬申、甲辰、壬辰、丁酉。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n坤山兼申安葬流月吉凶与吉日定局\n正月 凶 犯冲兼山煞。\n二月 凶 犯兼山山家三煞。\n三月 吉 壬子、甲午、壬午、乙酉、丁酉。\n四月 吉 甲午、壬午、乙丑、丁丑、己丑。\n五月 吉 甲申、庚申、壬申、甲戌、庚戌。\n六月 凶 犯兼山山家三煞。\n七月 吉 壬申、壬子、壬辰、乙酉、丁酉、己酉。\n八月 吉 甲申、庚申、壬申、壬辰。\n九月 吉 庚申、壬申、丁酉、甲午、壬午。\n十月 凶 犯兼山山家三煞。\n十一月吉 甲申、庚申、壬申、甲辰、壬辰、庚戌、壬戌。\n十二月吉 丁酉、乙酉、甲子、壬子、甲申、庚申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s18","name":"申山寅向","text":"申山寅向。正五行属金，居在西南之隅，与子辰三合，庚为进禄，乙己为进贵，寅为马星，与亥、巳相刑，喜酉未夹辅，与子辰三合一家。课宜：四庚、四乙、四己及申子辰水局吉。\n申山寅向兼坤艮分金。分金线为：丙申丙寅线。坐参宿七度向箕宿二度吉。课宜：申子辰水局及己酉丑金局吉。\n申山寅向兼庚甲分金。分金线为：庚申庚寅线。坐觜宿半度向尾宿三度吉。课宜：申子辰水局及己酉丑金局吉。\n天帝，处暑到山，雨水到向；太阳，小满到山，小雪到向。\n申山避忌---- 罗天大退:己戊年. 太岁堆黄:壬申年. 穿山罗睺:乙庚年; 兼癸戊癸年. 八座方:亥年月. 戊都天:丁壬年; 白虎方:子年月; 消灭煞:丁卯.丁酉.庚子.庚午日 曜煞:乙卯日.\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山　：申山(含兼针)的冲山煞为：寅。即忌寅年、月、日、时。\n3.山家三煞　：申山(含兼针)：山家三煞忌亥卯未年、月、日、时。\n4.阴府　：申山傍阴府为丙辛二干，忌日课中二干全，单干有制可用。\n5.山方煞　：忌辛酉、戊辰日(时)。\n6.星曜煞　： 忌丙午、丁巳日(时)。\n7.冲丁煞　：申山兼坤，忌丙寅日(时);申山兼庚，忌庚寅日(时)。\n8.弓箭煞　：地支山没有弓箭煞。\n9.剑锋煞　：戊申月\n10.日流太岁　；忌己未旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　：忌甲戌旬空日。\n12.天地燥火　：天燥火忌寅申时，地燥火忌巳亥时。\n13.戊己都天　：忌丁壬年。\n申山造葬流年吉凶定局\n甲子年:权用。犯年克、金神、血刃。\n乙丑年:权用。犯流财，官符。\n丙寅年:不利。犯傍阴府、岁破。\n丁卯年:不利。犯三煞、戊己都天。\n戊辰年:权用。犯年克。\n己巳年:权用。犯官符、金神、血刃。\n庚午年:利。\n辛未年:不利。犯三煞，傍阴府、年克。\n壬申年:利。坚造：忌犯戊己都天 。安葬：利。\n癸酉年:权用。犯官符、金神。\n甲戌年:权用。犯金神、血刃、流财。\n乙亥年:不利。犯三煞，年克。\n丙子年:不利。犯傍阴府。\n丁丑年:坚造：不利。犯戊己都天、年克、流财、血壬。\n安葬：权用。\n戊寅年:不利。岁破、金神。\n己卯年:不利。犯三煞、金神、血刃。\n庚辰年:利。\n辛巳年:不利。犯傍阴府。\n壬午年:大利。坚造：不利。犯戊己都天。\n癸未年:不利。犯三煞。\n甲申年:利。\n乙酉年:利。忌流财、官符。\n丙戌年:不利。犯傍阴府。\n丁亥年:不利。犯三煞、戊己都天、流财。\n戊子年:大利。\n己丑年:不利。犯官符、金神、血刃、流财。\n庚寅年:不利。犯岁破。\n辛卯年:不利。犯三煞、傍阴府。\n壬辰年:坚造：忌犯戊己都天 。安葬：权用。犯年克。\n癸巳年:权用。犯官符、金神\n甲午年:权用。犯年克、金神、血刃。\n乙未年:不利。犯三煞。\n丙申年:不利。犯傍阴府。\n丁酉年:坚造：不利。犯戊己都天。安葬：权用。犯官符、流财。\n戊戌年:不利。犯年克、金神。\n己亥年:不利。犯三煞、金神、血刃、流财。\n庚子年:大利。\n辛丑年:不利。犯傍阴府、官符、年克。\n壬寅年:不利。犯岁破、戊己都天。\n癸卯年:不利。犯三煞、金神。\n甲辰年:权用。犯官符、金神、血刃。\n乙巳年:不利。犯年克、官符。\n丙午年:不利。犯傍阴府。\n丁未年:不利。犯三煞、年克、戊己都天 。\n戊申年:利。\n己酉年:不利。犯官符、金神、血刃、流财。\n庚戌年:大利。\n辛亥年:不利。犯傍阴府、三煞、流财。\n壬子年:利。坚造：不利。犯戊己都天。\n癸丑年:权用。犯年克、官符、金神。\n甲寅年:不利。犯阳八煞，岁破、官符。\n乙卯年:不利。犯阴八煞、三煞。\n丙辰年:不利。犯傍阴府、年克、金神。\n丁巳年:坚造：不利。犯戊己都天、官符 。安葬：利。\n戊午年:利。\n己未年:不利。犯三煞、金神。\n庚申年:大利。\n辛酉年:不利。犯傍阴府、官符、流财。\n壬戌年:坚造：不利。犯戊己都天。安葬：权用。犯流财。\n癸亥年:不利。犯三煞、金神、血刃、流财。\n申山建造流月吉凶与吉日定局\n正月 凶 犯冲山煞。\n二月 凶 犯山家三煞。\n三月 吉 甲子、戊子、庚子、壬子、甲申、乙巳、癸巳、己巳。\n四月 吉 甲子、戊子、壬子、甲午、戊午、庚午。\n五月 吉 戊戌、庚戌、甲辰、壬辰。\n六月 凶 犯山家三煞。\n七月 吉 甲子、庚子、戊子、壬子、甲申、庚申。\n八月 吉 庚辰、壬辰、乙巳、丁巳、己巳、癸巳。\n九月 吉 甲午、戊午、壬午。\n十月 凶 犯山家三煞。\n十一月吉 甲辰、戊辰、庚辰、戊戌、庚戌、壬戌。\n十二月吉 甲申、庚申、丁巳、己巳。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n申山安葬流月吉凶与吉日定局\n正月 凶 犯冲山煞。\n二月 凶 犯山家三煞。\n三月 吉 甲子、庚子、壬子、甲申、庚申、壬申、乙酉、丁酉。\n四月 吉 甲子、戊子、庚子、甲午、戊午、庚午。\n五月 吉 甲申、庚申、壬申、戊申、壬辰、庚寅、戊寅。\n六月 凶 犯山家三煞。\n七月 吉 甲子、戊子、壬子、甲申、壬申、壬辰、乙酉、癸酉。\n八月 吉 甲申、庚申、庚辰、壬辰、戊申。\n九月 吉 甲午、庚午、壬午、乙酉、丁酉、癸酉。\n十月 凶 犯山家三煞。\n十一月吉 甲辰、戊辰、庚辰、壬辰、甲申、庚申、壬申、戊申。\n十二月吉 甲申、庚申、壬申、丁酉、甲午、庚午、壬午。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s19","name":"庚山甲向","text":"庚山甲向。正五行属金，居于西方的辛酉之间，其生于巳旺于酉，墓库为丑。双山与酉同宫，与巳丑三合，申为禄，酉为羊刃，壬为福德，亥为食禄，丑与未为贵人，乙为正财，丁为正官，喜申酉拱夹，忌卯辰暗冲。课宜：四庚、四乙、四壬、四甲、四亥及巳酉丑三合金局吉，忌四酉羊刃凶。\n庚山甲向兼申寅分金。分金线为：丙申丙寅线。坐毕宿十一度向尾宿五度吉。课宜：巳酉丑金局及申子辰水局吉。\n庚山甲向兼酉卯分金。分金线为：庚申庚寅线。坐毕宿三度向心宿五度吉。课宜：巳酉丑金局吉。\n天帝，白露到山，惊蛰到向；太阳，立夏到山，立冬到向。\n庚山避忌-----天罡四煞:仙命寅午戌忌丑年、月、日、时。 仙命申子辰忌未年、月、日、时。 马前炙退:寅午戌年. 罗天大退:壬癸年. 巡山罗睺:申年. 夹都天:丁壬年; 消灭煞:丁卯.丁酉日. 古墓煞辰戌卯酉申月. 六十年空:己亥年. 曜煞:丁巳日\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山:　庚山甲向兼申寅分金：忌寅年、月、日、时。 庚山甲向兼酉卯分金：忌卯年、月、日、时\n3.山家三煞:　庚山甲向(含兼针)：山家三煞忌亥卯未年、月、日、时。\n4.阴府:　庚山的傍阴府为戊癸二干。日课中忌双干同现，单干有制不忌。\n5.山方煞:　忌戊辰、辛酉(时)。\n6.星曜煞:　忌丙午、丁巳日(时)。\n7.冲丁煞:　庚山兼申，忌丙寅日(时);庚山兼酉，忌庚寅日(时)。\n8.弓箭煞:　忌酉卯二支全。\n9.剑锋煞:　忌寅年申月。\n10.日流太岁:　忌己酉旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞:　忌甲戌旬空日。\n12.天地燥火:　忌辰戌时，地燥火忌丑未时。\n13.消灭煞:　忌丁卯、丁酉日(时)。\n14.浮天空亡:　忌丁年。\n15.巡山罗喉:　忌申年。\n庚山造葬流年吉凶定局\n甲子年:权用。犯年克。\n乙丑年:利。\n丙寅年:利。\n丁卯年:不利。犯三煞、浮天空亡。\n戊辰年:不利。犯傍阴府、年克。\n己巳年:大利。忌刀砧煞。\n庚午年:利。\n辛未年:不利。犯三煞、年克。\n壬申年:大利。忌立向与修方，犯巡山罗喉。\n癸酉年:不利。犯傍阴府。\n甲戌年:大利。\n乙亥年:不利。犯三煞、年克。\n丙子年:大利。\n丁丑年:权用。犯年克、忌开山立向、犯浮天空亡。\n戊寅年:不利。犯傍阴府，有制权用。\n己卯年:不利。犯三煞。\n庚辰年:大利。\n辛巳年:大利。\n壬午年:利。\n癸未年:不利。犯三煞，傍阴府、年克。\n甲申年:利。忌立向与修方，犯巡山罗喉。\n乙酉年:大利。\n丙戌年:权用。犯年克。\n丁亥年:不利。犯三煞、浮天空亡。\n戊子年:不利。犯傍阴府，有制权用。\n己丑年:利。\n庚寅年:利。\n辛卯年:不利。犯三煞。\n壬辰年:权用。犯年克。\n癸巳年:不利。犯傍阴府，有制权用。\n甲午年:权用。犯年克。\n乙未年:不利。犯三煞。\n丙申年:利。忌立向与修方，犯巡山罗喉。\n丁酉年:利。忌开山立向、犯浮天空亡。\n戊戌年:不利。犯傍阴府、年克。\n己亥年:不利。犯三煞。\n庚子年:大利。\n辛丑年:权用。犯年克。\n壬寅年:利。\n癸卯年:不利。犯三煞，傍阴府。\n甲辰年:大利。\n乙巳年:权用。犯年克、刀砧煞。\n丙午年:不利。犯阳八煞。\n丁未年:不利。犯三煞、浮天空亡。\n戊申年:不利。犯傍阴府，巡山罗喉，有制权用。\n己酉年:大利。\n庚戌年:利。\n辛亥年:不利。犯三煞。\n壬子年:利。\n癸丑年:不利。犯傍阴府，年克。\n甲寅年:大利。\n乙卯年:不利。犯三煞。\n丙辰年:权用。犯年克。\n丁巳年:不利。犯阴八煞。\n戊午年:不利。犯傍阴府，有制权用。\n己未年:不利。犯三煞。\n庚申年:大利。忌立向与修方，犯巡山罗喉。\n辛酉年:大利。\n壬戌年:权用。犯年克。\n癸亥年:不利。犯三煞，傍阴府。\n庚山建造流月吉凶与吉日定局\n[月份 ] [ 吉凶 ] [吉日定局]\n正月 吉 乙酉、丙午、庚午、壬午。\n二月 凶 犯山家三煞。\n三月 吉 甲子、丙子、庚子、壬子、乙酉、甲申、丙申、乙巳、己巳。\n四月 吉 丁丑、己丑、乙酉、甲子、丙子、庚子。\n五月 吉 甲辰、丙辰、壬辰、壬戌、庚戌。\n六月 凶 犯山家三煞。\n七月 吉 甲子、丙子、庚子、甲申、丙申、庚申、壬申。\n八月 吉 乙巳、乙丑、丁丑、己丑、甲寅、丙寅、庚寅，壬寅。\n九月 吉 甲午、丙午、庚午、壬午。\n十月 凶 犯山家三煞。\n十一月吉 甲辰、丙辰、庚辰、甲寅、丙寅、庚寅、甲申、丙申、庚申。\n十二月吉 乙酉、乙巳、己巳、甲申、丙申、甲寅、丙寅、壬寅。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n庚山安葬流月吉凶与吉日定局\n[月份 ] [ 吉凶 ] [吉日定局]\n正月 吉 乙酉、丙戌、壬戌、丙寅、壬寅。\n二月 凶 犯山家三煞。\n三月 吉 乙酉、甲申、丙申、庚申、壬申、壬子、庚子、壬午、庚午。\n四月 吉 乙酉、乙丑、丁丑、己丑、甲午、庚午、庚子。\n五月 吉 甲申、丙申、庚申、壬申、甲寅、丙寅、庚寅。\n六月 凶 犯山家三煞。\n七月 凶 犯剑锋煞。\n八月 吉 乙丑、丁丑、己丑、己巳、甲寅、丙寅、庚寅、壬寅。\n九月 吉 乙酉、丁酉、甲寅、丙寅、庚寅、甲午、庚午、甲子、丙子。\n十月 凶 犯山家三煞。\n十一月吉 甲辰、丙辰、庚辰、甲寅、丙寅、庚寅、甲申、丙申、庚申。\n十二月吉 乙酉、甲申、丙申、壬申、甲寅、丙寅、壬寅、甲子、丙子、壬子。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s20","name":"酉山卯向","text":"酉山卯向。正五行属金，居于正西，为兑卦之正位，生于巳，旺于酉，库于丑，天干庚辛、地支申戌皆为夹辅，甲为正财，戊为正印，癸为食神。喜辛为禄星，丙丁为进贵，与巳丑三合；忌庚为羊刃，卯木相冲，酉本身相刑；乙庚化金，旺极又为正阴府，切忌；课宜：巳酉丑三合金局吉。尤其全巳酉为金神格，地支申酉戌全为秀气格上吉。\n酉山卯向兼庚甲分金。分金线为：丁酉丁卯线。坐昂宿四度向房宿一度吉。课宜：巳酉丑金局吉。\n酉山卯向兼辛乙分金。分金线为：辛酉辛卯线。坐胃宿十三度向氏宿十二度吉。课宜：巳酉丑金局吉。\n天帝，秋分到山，春分到向；太阳，谷雨到山，霜降到向。\n酉山避忌-----马前炙退:寅午戌年. 太岁堆黄:丁酉年. 罗天大退:壬癸年. 穿山罗睺:辰年. 八座方:子年月. 己都天:丁壬年; 白虎方:丑年月. 消灭煞:甲辰.壬戌日. 曜煞:丁巳日\n1.克山运\n甲已年：冬至前山运为乙丑金，忌日课四柱纳音火克。 冬至后山运为丁丑水，忌日课四柱纳音土克。\n乙庚年：冬至前山运为丁丑水，忌日课四柱纳音土克。 冬至后山运为己丑火，忌日课四柱纳音水克。\n丙辛年：冬至前山运为己丑火，忌日课四柱纳音水克。 冬至后山运为辛丑土，忌日课四柱纳音木克。\n丁壬年：冬至前山运为辛丑土，忌日课四柱纳音木克。 冬至后山运为癸丑木，忌日课四柱纳音金克。\n戊癸年：冬至前山运为癸丑木，忌日课四柱纳音金克。 冬至后山运为乙丑金，忌日课四柱纳音火克。\n2.冲山　：酉山卯向兼庚甲分金：忌甲年、月、日、时。 酉山卯向兼辛乙分金：忌乙年、月、日、时。\n3.山家三煞　：壬山(含兼针)：山家三煞忌亥卯未年、月、日、时。\n4.阴府　：酉山，因属兑卦的正位，故兑卦的阴府即为酉山的阴府，所以，酉山的正阴府为乙庚二干。双干忌；单干也忌，有制可权用。\n5.山方煞　： 忌戊辰、辛酉日(时)。\n6.星曜煞　； 忌丙午、丁巳日(时)。\n7.冲丁煞　；酉山兼庚，忌丁卯日(时);酉山兼辛，忌辛卯日(时)。\n8.弓箭煞　：地支山没有弓箭煞。\n9.剑锋煞　：己酉月\n10.日流太岁　：忌己酉旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　；忌甲戌旬空日。\n12.天地燥火　：天燥火忌寅申时，　地燥火忌巳亥时。\n13.消灭煞　：忌甲辰、壬戌日。\n14.戊己都天　：忌丁、壬年。\n15.马前炙退　；忌寅、午、戌年。\n酉山造葬流年吉凶定局\n甲子年:利。忌金神。\n乙丑年:不利。犯正阴府，打头火。\n丙寅年:利。犯炙退(俗忌)。\n丁卯年:不利。犯三煞、岁破、戊己都天 。\n戊辰年:利。忌金神。\n己巳年:不利。犯官符、打头火、金神。\n庚午年:不利。犯正阴府、年克，炙退、独火。\n辛未年:不利。犯三煞。\n壬申年:大利。\n癸酉年:利。\n甲戌年:权用。犯年克，炙退、金神。\n乙亥年:不利。犯三煞、正阴府。\n丙子年:权用。犯年克。\n丁丑年:坚造：不利。犯戊己都天、打头火 。安葬：大利。\n戊寅年:利。犯炙退、金神。\n己卯年:不利。犯三煞、岁破、金神。\n庚辰年:不利。犯正阴府。\n辛巳年:权用。犯官符、打头火。\n壬午年:不利。犯戊己都天、年克，独火、炙退。\n癸未年:不利。犯三煞、金神。\n甲申年:大利。\n乙酉年:不利。犯正阴府，打头火。\n丙戌年:利。忌炙退。\n丁亥年:不利。犯三煞、戊己都天。\n戊子年:利。忌金神。\n己丑年:权用。犯年克、金神。\n庚寅年:不利。犯正阴府、炙退。\n辛卯年:不利。犯三煞、岁破。\n壬辰年:坚造：不利。犯戊己都天 。安葬：利。\n癸巳年:权用。犯官符、打头火。\n甲午年:权用。犯金神、炙退。\n乙未年:不利。犯三煞、正阴府。\n丙申年:大利。\n丁酉年:坚造：不利。犯戊己都天、打头火 。安葬：利。\n戊戌年:权用。犯金神、炙退。\n己亥年:不利。犯三煞。\n庚子年:不利。犯正阴府、年克。\n辛丑年:利。忌打头火。\n壬寅年:坚造：不利。犯戊己都天、炙退。\n癸卯年:不利。犯三煞、岁破。\n甲辰年:权用。犯年克、金神。\n乙巳年:不利。犯正阴府、官符、打头火。\n丙午年:不利。犯阳八煞、年克、炙退。\n丁未年:不利。犯三煞、戊己都天。\n戊申年:大利。\n己酉年:利。忌打头火、金神。\n庚戌年:不利。犯正阴府、炙退。\n辛亥年:不利。犯三煞。\n壬子年:权用。犯年克、戊己都天 。\n癸丑年:利。忌打头火、金神。\n甲寅年:利。忌金神、炙退。\n乙卯年:不利。犯正阴府、岁破。\n丙辰年:大利。\n丁巳年:不利。犯阴八煞、官符、打头火。\n戊午年:不利。犯年克，独火、金神、炙退。\n己未年:不利。犯三煞、年克、金神。\n庚申年:不利。犯正阴府。\n辛酉年:大利。\n壬戌年:坚造：不利。犯戊己都天、年克，炙退 。安葬：利。\n癸亥年:不利。犯三煞、金神。\n酉山建造流月吉凶与吉日定局\n正月 吉 癸酉、己巳、癸巳、甲午、戊午、丙寅、壬寅。\n二月 凶 犯山家三煞。\n三月 吉 己巳、癸巳、甲子、戊子、壬子、甲申、丙申。\n四月 吉 丁丑、乙丑、甲子、丙子、戊子、癸丑。\n五月 吉 丙辰、壬辰、丙寅、壬寅、甲戌、丙戌。\n六月 凶 犯山家三煞。\n七月 吉 甲子、丙子、戊子、甲申、丙申、壬申。\n八月 吉 己巳、丁丑、癸丑、丙辰、壬辰、癸巳。\n九月 吉 己巳、癸巳、甲午、戊午、壬午、丙戌。\n十月 凶 犯山家三煞。\n十一月吉 丙辰、壬辰、丙戌。\n十二月吉 己巳、癸巳、甲申、丙申、乙丑、辛丑、甲子、甲午、壬午。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n酉山安葬流月吉凶与吉日定局\n正月 吉 丁酉、癸酉、丁丑、己丑、丙寅、壬寅。\n二月 凶 犯山家三煞。\n三月 吉 癸酉、甲申、丙申、壬申、甲子、丙子、壬子。\n四月 吉 丁酉、癸酉、丁丑、己丑、辛丑、癸丑。\n五月 吉 甲申、丙申、壬申、甲戌、甲寅、丙寅、壬寅。\n六月 凶 犯山家三煞。\n七月 吉 丁酉、癸酉、丙申、戊申、壬申、戊午。\n八月 吉 丁丑、己丑、丙辰、壬辰、甲申、戊申、壬申、\n九月 吉 丁酉、癸酉、甲子、丙子、壬子、甲申、丙申、壬申。\n十月 凶 犯山家三煞。\n十一月吉 甲申、丙申、戊申、壬申、丙辰、壬辰。\n十二月吉 癸巳、甲申、丙申、壬申、丙子、壬子。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s21","name":"辛山乙向","text":"辛山乙向。正五行属金，属于酉戌之间。兼酉则从酉，喜金；兼戌则从戌，喜火。双山与戌同宫，与寅午三合火局。喜戌夹辅，忌卯辰暗冲。酉为辛之禄神，寅午为辛之贵人，癸为食神，戊为正印，甲为正财，丙为官星；戌为羊刃，不宜多见。课宜：四丙、四戊、四癸、四酉及巳酉丑金局吉；忌四戌羊刃凶。\n辛山乙向兼酉卯分金。分金线为：丁酉丁卯线。坐胃宿五度向氏宿三度吉。课宜：申子辰水局及巳酉丑金局吉。\n辛山乙向兼戌辰分金。分金线为：辛酉辛卯线。坐娄宿六度向亢宿六度吉。课宜：寅午戌火局吉；申子辰水局次吉。\n天帝，寒露到山，清明到向；太阳，清明到山，寒露到向。\n辛山避忌 -----天罡四煞:申子辰仙命忌未年、月、日、时。 寅午戌仙命忌丑年、月、日、时。马前炙退:寅午戌年. 罗天大退:壬癸年. 六十年空:子午年. 巡山罗睺:酉年. 古墓煞;寅月.消灭煞:丙子.丙午日. 曜煞:丁巳日\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山　：辛山乙向兼酉卯分金：忌卯年、月、日、时。 辛山乙向兼戌辰分金：忌辰年、月、日、时。\n3.山家三煞　：辛山(含兼针)：山家三煞忌亥卯未年、 月、日、时。\n4.阴府　；辛山傍阴府为甲、己二干。忌二干全，单干有制不忌。\n5.山方煞　； 忌戊辰、辛酉日(时)。\n6.星曜煞　； 忌丙午、丁巳日(时)。\n7.冲丁煞　；辛山乙向兼酉卯分金：忌丁卯日(时); 辛山乙向兼戌辰分金：忌辛卯日(时)。\n8.弓箭煞　：忌辰戌二支全。\n9.剑锋煞　；忌卯年酉月。\n10.日流太岁 ；忌己酉旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　；辛山乙向兼酉卯分金：忌甲戌旬空日； 辛山乙向兼戌辰分金：忌甲子旬空日。\n12.天地燥火　；天燥火忌巳亥时，　地燥火忌寅申时。\n13.巡山罗喉　；忌酉年。\n14.浮天空亡忌丙年。\n15.消灭煞　；忌丙子、丙午日。\n辛山造葬流年吉凶定局\n甲子年:不利。犯三煞、年克、流财。\n乙丑年:利。忌刀砧煞。\n丙寅年:利。忌开山立向，犯浮天空亡。\n丁卯年:不利。犯三煞。\n戊辰年:权用。犯年克。\n己巳年:不利。犯傍阴府。\n庚午年:利。\n辛未年:不利。犯三煞。\n壬申年:大利。\n癸酉年:利。忌立向与修方，犯巡山罗喉。\n甲戌年:不利。犯三煞。\n乙亥年:不利。犯三煞，年克。\n丙子年:大利。忌开山立向，犯浮天空亡。\n丁丑年:权用。犯年克。\n戊寅年:利。\n己卯年:不利。犯傍阴府，三煞。\n庚辰年:大利。\n辛巳年:利。\n壬午年:大利。\n癸未年:不利。犯三煞。\n甲申年:不利。犯傍阴府。\n乙酉年:利。忌立向与修方，犯巡山罗喉。\n丙戌年:权用。犯年克、浮天空亡。\n丁亥年:不利。犯三煞。\n戊子年:利。\n己丑年:不利。犯傍阴府。\n庚寅年:利。忌血刃。\n辛卯年:不利。犯三煞。\n壬辰年:权用。犯年克。\n癸巳年:利。\n甲午年:不利。犯傍阴府、年克。\n乙未年:不利。犯三煞。\n丙申年:利。忌开山立向，犯浮天空亡。\n丁酉年:利。忌立向与修方，犯巡山罗喉。\n戊戌年:权用。犯年克。\n己亥年:不利。犯三煞、傍阴府。\n庚子年:利。\n辛丑年:权用。犯年克。\n壬寅年:利。\n癸卯年:不利。犯三煞。\n甲辰年:不利。犯傍阴府。\n乙巳年:权用。犯年克。\n丙午年:不利。犯阳八煞、浮天空亡。\n丁未年:不利。犯三煞，年克。\n戊申年:利。\n己酉年:不利。犯傍阴府、巡山罗喉、血刃。\n庚戌年:利。\n辛亥年:不利。犯三煞。\n壬子年:大利。\n癸丑年:权用。犯年克。\n甲寅年:不利。犯傍阴府。\n乙卯年:不利。犯三煞。\n丙辰年:权用。犯年克、忌开山立向，犯浮天空亡。\n丁巳年:利。\n戊午年:利。忌立向与修方，犯；开山不忌。\n己未年:不利。犯阴八煞。\n庚申年:利。\n辛酉年:利。忌立向与修方，犯巡山罗喉。\n壬戌年:权用。犯年克。\n癸亥年:不利。犯三煞。\n辛山建造流月吉凶与吉日定局\n正月 吉 戊午、庚午、壬午、乙酉、丁酉、癸酉。\n二月 凶 犯山家三煞。\n三月 吉 戊子、庚子、壬子、丙申、乙巳、癸巳、己巳、乙酉、癸酉。\n四月 吉 戊午、庚午、丁丑、癸丑、戊子、庚子。\n五月 吉 戊戌、庚戌、壬戌、庚辰、壬辰。\n六月 凶 犯山家三煞。\n七月 吉 戊子、庚子、壬子、丙申、庚申、壬申、壬辰。\n八月 吉 戊寅、庚寅、壬寅、丙辰、庚辰、壬辰。\n九月 吉 戊午、庚午、壬午、庚戌、壬戌。\n十月 凶 犯山家三煞。\n十一月吉 丙寅、戊寅、壬寅、丙辰、庚辰、壬辰。\n十二月吉 丙寅、庚寅、戊寅、壬寅、己巳、丙申、庚申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n辛山安葬流月吉凶与吉日定局\n正月 吉 乙酉、丁酉、癸酉、壬午、戊午。\n二月 凶 犯山家三煞。\n三月 吉 庚午、壬午、丙申、庚申、壬申、庚子、壬子、乙酉、丁酉、癸酉。\n四月 吉 庚午、戊午、乙酉、丁酉、癸酉。\n五月 吉 丙寅、庚寅、戊寅、壬寅、丙申、庚申、壬申。\n六月 凶 犯山家三煞。\n七月 吉 壬子、壬辰、乙酉、丁酉、癸酉、戊申、壬申、丙辰。\n八月 吉 戊寅、庚寅、壬寅、丙辰、庚辰、壬辰。\n九月 吉 庚午、壬午、丙寅、庚寅、壬寅、乙酉、丁酉、癸酉。\n十月 凶 犯山家三煞。\n十一月吉 丙寅、戊寅、庚寅、壬寅、丙辰、庚辰、壬辰、丙申、戊申、庚申、壬申。\n十二月吉 丁酉、丙寅、庚寅、壬寅、丙申、庚申、壬申、壬子、壬午。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s22","name":"戌山辰向","text":"戌山辰向。正五行属土。与寅午三合一家，合火局，火生于寅，旺于午，墓库在戌，即戌为火库。喜酉亥拱辅，忌丑刑，辰冲，与卯六合，辛为羊刃不宜多见。乙为官星，庚为食神，丁为印星，申为马星不宜冲。课宜：寅午戌三合火局补旺山吉。\n戌山辰向兼辛乙分金。分金线为：丙戌丙辰线。坐娄宿八度向角宿十二度吉。课宜：寅午戌火局及巳酉丑金局吉。\n戌山辰向兼乾巽分金。分金线为：庚戌庚辰线。坐奎宿十四度向角宿四度吉。课宜：寅午戌火局及巳酉丑金局吉。\n天帝，霜降到山，谷雨到向；太阳，春分到山，秋分到向。\n戌山避忌----- 太岁堆黄:丙戌年. 六十年空:申寅年. 穿山罗睺:甲己年. 八座方:丑年月. 戊都天:丙辛年; 白虎方:寅年月. 消灭煞:庚午.戊辰日. 古墓煞巳午未月. 曜煞:壬午日\n1.克山运\n甲已年：山运为戊辰木，忌日课四柱纳音金克。\n乙庚年：山运为庚辰金，忌日课四柱纳音火克。\n丙辛年：山运为壬辰水，忌日课四柱纳音土克。\n丁壬年：山运为甲辰火，忌日课四柱纳音水克。\n戊癸年：山运为丙辰土，忌日课四柱纳音木克。\n2.冲山　：戌山(含兼针)忌辰年、月、日、时。\n3.山家三煞　：戌山山家三煞为亥卯未，因此忌亥卯未年、月、日、时。\n4.阴府　：戌山傍阴府为丁壬二干。忌日课中二干全， 单干有制不忌。\n5.山方煞　： 忌丙寅、己亥日(时)。\n6.星曜煞　： 忌甲寅、乙卯日(时)。\n7.冲丁煞　：戌山辰向兼辛乙分金： 忌丙辰日(时); 戌山辰向兼乾巽分金： 忌庚辰日(时)。\n8.弓箭煞　；地支山没有弓箭煞。\n9.剑锋煞　：戊戌月\n10.日流太岁　： 忌戊戌旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　；忌甲子旬空日。\n12.天地燥火　：天燥火忌丑未时，　地燥火忌辰戌时。\n13.戊己都天　；忌丙辛年。\n戌山造葬流年吉凶定局\n甲子年:不利。犯年克、流财。\n乙丑年:利。\n丙寅年:修造：不利。犯戊己都天 。安葬：利。\n丁卯年:不利。犯傍阴府、三煞。\n戊辰年:不利，犯岁破、年克。\n己巳年:利。忌流财煞。\n庚午年:权用。犯官符、流财。\n辛未年:不利。犯三煞、戊己都天、年克、流财。\n壬申年:不利。犯傍阴府、金神。\n癸酉年:大利。\n甲戌年:利。\n乙亥年:不利。犯三煞，年克。\n丙子年:修造：不利。犯戊己都天、流财。安葬：不利。\n丁丑年:不利。犯傍阴府、年克。\n戊寅年:大利。\n己卯年:不利。犯三煞。\n庚辰年:不利。犯岁破。\n辛巳年:修造：不利。犯戊己都天、流财。安葬：利。\n壬午年:不利。犯傍阴府、官符、金神、流财。\n癸未年:不利。犯三煞、年克、流财。\n甲申年:利。\n乙酉年:利。\n丙戌年:权用。犯年克。修造：不利。犯戊己都天。\n丁亥年:不利。犯三煞、傍阴府、金神。\n戊子年:利。忌流财。\n己丑年:利。\n庚寅年:利。\n辛卯年:不利。犯三煞、戊己都天。\n壬辰年:不利。犯傍阴府、岁破、金神。\n癸巳年:利。忌流财。\n甲午年:权用。犯年克、官符。\n乙未年:不利。犯三煞、流财。\n丙申年:修造：不利。犯戊己都天 。安葬：利。\n丁酉年:不利。犯傍阴府、金神。\n戊戌年:权用。犯年克。\n己亥年:不利。犯三煞。\n庚子年:大利。忌流财。\n辛丑年:权用。犯年克。修造：不利。犯戊己都天。\n壬寅年:不利。犯傍阴府、金神。\n癸卯年:不利。犯三煞。\n甲辰年:不利。犯岁破。\n乙巳年:权用。犯年克、流财。\n丙午年:不利。犯阳八煞、官符、戊己都天。\n丁未年:不利。犯三煞、傍阴府、年克、金神、流财。\n戊申年:利。\n己酉年:利。\n庚戌年:大利。\n辛亥年:不利。犯三煞、戊己都天。\n壬子年:不利。犯傍阴府、金神、流财。\n癸丑年:权用。犯年克。\n甲寅年:大利。\n乙卯年:不利。犯三煞。\n丙辰年:不利。犯岁破、戊己都天、年克。\n丁巳年:不利。犯阴八煞、傍阴府、金神、流财。\n戊午年:利。忌官符、流财。\n己未年:不利。犯三煞、流财。\n庚申年:大利。\n辛酉年:修造：不利。犯戊己都天、血刃 。安葬：利。\n壬戌年:不利。犯岁破、傍阴府、年克、金神。\n癸亥年:不利。犯三煞。\n戌山建造流月吉凶与吉日定局\n正月 吉 甲午、丙午、戊午、庚午、己酉、癸酉、丁酉。\n二月 凶 犯山家三煞。\n三月 凶 犯冲山煞。\n四月 吉 甲午、丙午、戊午、庚午、丙子、戊子、庚子。\n五月 吉 甲戌、庚戌、庚寅、戊寅。\n六月 凶 犯山家三煞。\n七月 吉 丙子、戊子、庚子、甲申、丙申、庚申。\n八月 吉 戊寅、庚寅、乙丑、己丑、癸丑、己巳、癸巳。\n九月 吉 甲午、庚午、丙午、戊午。\n十月 凶 犯山家三煞。\n十一月吉 戊寅、庚寅、甲戌、戊戌、庚戌。\n十二月吉 甲寅、庚寅、戊寅、甲申、丙申、庚申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n戌山安葬流月吉凶与吉日定局\n正月 吉 丙午、戊午、庚午、乙酉、己酉、辛酉、戊寅。\n二月 凶 犯山家三煞。\n三月 凶 犯冲山煞。\n四月 吉 甲午、丙午、戊午、庚午。\n五月 吉 甲戌、庚戌、庚寅、戊寅、甲申、丙申、戊申、庚申。\n六月 凶 犯山家三煞。\n七月 吉 丙子、甲申、丙申、乙酉、己酉、辛酉。\n八月 吉 乙丑、己丑、癸丑、戊寅、庚寅、甲申、丙申、戊申。\n九月 吉 甲午、丙午、庚午、甲戌、丙戌、庚戌。\n十月 凶 犯山家三煞。\n十一月 吉 丙寅、庚寅、甲申、丙申、戊申、庚申。\n十二月 吉 丙寅、庚寅、甲申、丙申、辛酉、甲午、丙午、庚午、丙子、戊子、庚子。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s23","name":"乾山巽向","text":"乾山巽向。正五行属金，居于西北戌亥之间，兼戌，则属于西，山家三煞为亥卯未；兼亥，则属北，山家三煞为寅午戌。双山五行与亥同宫，与卯未三合。喜戌亥夹辅，忌辰巳暗冲。己为正印，丁为正官，壬为食神。甲壬为乾的纳甲之气。课宜：四甲、四壬及亥卯未木局吉。\n乾山巽向兼戌辰分金。分金线为：丙戌丙辰线。坐奎宿六度向轸宿十二度吉。课宜；寅午戌火局及巳酉丑金局吉。\n乾山巽向兼亥巳分金。分金线为：庚戌庚辰线。坐壁宿八度向轸宿七度吉。课宜；亥卯未木局和申子辰水局吉。\n天帝，立冬到山，立夏到向；太阳，惊蛰到山，白露到向。\n乾山避忌----- 坐山罗睺:亥子戌年 . 夹都天:丙辛年; 白虎方:年月. 消灭煞:庚午.戊辰日. 曜煞:壬午日. 六十年空:辰戌年\n1.克山运\n甲已年：冬至前山运为乙丑金，忌日课四柱纳音火克。 冬至后山运为丁丑水，忌日课四柱纳音土克。\n乙庚年：冬至前山运为丁丑水，忌日课四柱纳音土克。 冬至后山运为己丑火，忌日课四柱纳音水克。\n丙辛年：冬至前山运为己丑火，忌日课四柱纳音水克。 冬至后山运为辛丑土，忌日课四柱纳音木克。\n丁壬年：冬至前山运为辛丑土，忌日课四柱纳音木克。 冬至后山运为癸丑木，忌日课四柱纳音金克。\n戊癸年：冬至前山运为癸丑木，忌日课四柱纳音金克。 冬至后山运为乙丑金，忌日课四柱纳音火克\n2.冲山　：乾山巽向兼戌辰分金：忌辰年、月、日、时。 乾山巽向兼亥巳分金：忌巳年、月、日、时。\n3.山家三煞　； 乾山巽向兼戌辰分金，山家三煞忌亥卯未年、月、日、时； 乾山巽向兼亥巳分金，山家三煞忌寅午戌年、月、日、时。\n4.阴府　；乾山傍阴府有两组：乙庚与丁壬。日课中如同时出现一组两干乙庚或丁壬全均忌，单干亦忌。\n5.山方煞　； 忌丙寅、己亥日(时)。\n6.星曜煞　： 忌丙午、丁巳日(时)。\n7.冲丁煞　；乾山巽向兼戌辰分金：忌丙辰日(时); 乾山巽向兼亥巳分金：忌庚辰日(时)。\n8.弓箭煞　：四维山没有弓箭煞。\n9.剑锋煞　：忌辰年戌月。\n10.日流太岁　； 忌戊戌旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　：忌甲子旬空日。\n12.天地燥火　；天燥火忌丑未时，　地燥火忌辰戌时。\n13.消灭煞　；忌辛丑、辛未日(时)。\n14.巡山罗喉　；忌戌年。\n15.浮天空亡　：忌己、壬年。\n乾山造葬流年吉凶定局\n甲子年:利。\n乙丑年:不利。犯正阴府。\n丙寅年:兼戌：修造，不利；安葬，利。兼亥：不利。犯三煞。\n丁卯年:不利。犯正阴府。\n戊辰年:利。\n己巳年:利。忌开山立向、犯浮天空亡。\n庚午年:不利。犯正阴府、年克、流财。\n辛未年:兼亥：利。兼戌：不利。犯三煞。\n壬申年:不利。犯正阴府，浮天空亡。\n癸酉年:权用。犯年克。\n甲戌年:权用。犯年克。忌立向与修方，犯巡山罗喉、忌独火。\n兼戌：利。兼亥：不利。犯三煞。\n乙亥年:不利。犯正阴府，独火。\n丙子年:权用。犯年克、流财。\n丁丑年:不利。犯正阴府。\n戊寅年:利。兼戌：利。兼亥：不利。犯三煞。\n己卯年:权用。犯年克。忌开山立向、犯浮天空亡，兼戌：不利。\n犯三煞。\n庚辰年:不利。犯正阴府。\n辛巳年:利。\n壬午年:不利。犯正阴府，浮天空亡，年克、流财。\n癸未年:利。兼亥：利。兼戌：不利。犯三煞。\n甲申年:利。\n乙酉年:不利。犯正阴府。\n丙戌年:利。忌立向与修方，犯巡山罗喉、兼亥：不利。犯三煞。\n丁亥年:不利。犯正阴府。\n戊子年:利。\n己丑年:权用。犯年克。忌开山立向、犯浮天空亡。\n庚寅年:不利。犯正阴府。\n辛卯年:权用。兼亥：利。兼戌：不利。犯三煞。\n壬辰年:利。忌开山立向、犯浮天空亡。\n癸巳年:利。忌流财。\n甲午年:利。忌流财。\n乙未年:不利。犯正阴府，流财。\n丙申年:利。\n丁酉年:不利。犯正阴府。\n戊戌年:利。忌立向与修方，犯巡山罗喉、兼亥：不利。犯三煞。\n己亥年:利。忌开山立向、犯浮天空亡。兼戌：不利。犯三煞。\n庚子年:不利。犯正阴府、年克、流财。\n辛丑年:利。\n壬寅年:不利。犯正阴府，浮天空亡。\n癸卯年:权用。犯年克。兼戌：不利。犯三煞。\n甲辰年:权用。犯年克。\n乙巳年:不利。犯正阴府，流财。\n丙午年:不利。犯阳八煞，年克，流财。\n丁未年:不利。犯正阴府。\n戊申年:利。\n己酉年:利。忌开山立向、犯浮天空亡。\n庚戌年:不利。犯正阴府，巡山罗喉、独火。\n辛亥年:利。兼戌：不利。犯三煞。\n壬子年:权用。犯年克，忌开山立向、犯浮天空亡、流财。\n癸丑年:大利。\n甲寅年:利。兼亥：不利。犯三煞。\n乙卯年:不利。犯正阴府。\n丙辰年:利。\n丁巳年:不利。犯正阴府、阴八煞、流财。\n戊午年:利。忌流财。兼亥：不利。犯三煞。\n己未年:权用。犯年克。忌开山立向、犯浮天空亡、流财。\n庚申年:不利。犯正阴府。\n辛酉年:利。兼戌：不利。犯三煞。兼亥：利。\n壬戌年:不利。犯正阴府，巡山罗喉。\n癸亥年:大利。\n乾山兼戌建造流月吉凶与吉日定局\n[月份 ] [ 吉凶 ] [吉日定局]\n正月 吉 甲午、戊午、甲寅、戊寅、己酉。\n二月 凶 犯兼山山家三煞。\n三月 凶 犯冲兼山煞。\n四月 吉 甲午、丙子、戊子。\n五月 吉 甲戌、甲寅、戊寅、乙丑、癸丑。\n六月 凶 犯兼山山家三煞。\n七月 吉 丙子、戊子、甲申、丙申。\n八月 吉 戊寅、己巳、癸巳。\n九月 吉 甲午、丙午、戊午、甲戌、丙戌。\n十月 凶 犯兼山山家三煞。\n十一月吉 甲寅、戊寅、甲戌、丙戌。\n十二月吉 甲寅、戊寅、甲申、丙申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n乾山兼戌安葬流月吉凶与吉日定局\n正月 吉 甲午、戊午、己酉、癸酉、戊寅。\n二月 凶 犯兼山山家三煞。\n三月 凶 犯兼山冲山煞。\n四月 吉 甲午、己酉、癸酉、戊子。\n五月 吉 甲寅、戊寅、甲申、甲戌、丙戌。\n六月 凶 犯兼山山家三煞。\n七月 吉 丙子、丙申、戊申、己酉、癸酉。\n八月 吉 甲申、丙申、戊申、甲寅、戊寅。\n九月 凶 犯剑锋煞。\n十月 凶 犯兼山山家三煞。\n十一月吉 甲寅、戊寅、甲申、丙申、戊申。\n十二月吉 甲寅、甲午、丙子、甲申、丙申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n乾山兼亥建造流月吉凶与吉日定局\n正月 凶 犯兼山山家三煞。\n二月 吉 癸未、己未、甲申、丙申、癸丑、己丑。\n三月 吉 丙子、戊子、甲申、丙申。\n四月 凶 犯兼山冲山煞。\n五月 凶 犯兼山山家三煞。\n六月 吉 甲申、丙申、辛亥、己未。\n七月 吉 丙子、癸卯、辛卯、庚申、戊申。\n八月 吉 己丑、癸丑、甲辰、丙辰、戊辰。\n九月 凶 犯兼山山家三煞。\n十月 吉 己酉、辛酉、癸酉、丙子、戊子。\n十一月 吉 甲辰、丙辰、戊辰、甲申、丙申、戊申。\n十二月 吉 乙巳、甲申、丙申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n乾山安葬流月吉凶与吉日定局\n正月 凶 犯兼山山家三煞。\n二月 吉 己未、甲申、丙申、戊申。\n三月 吉 己卯、辛卯、丙子、戊子，\n四月 凶 犯兼山冲山煞。\n五月 凶 犯兼山山家三煞。\n六月 吉 辛酉、癸酉、辛卯、癸卯、丙申、戊申。\n七月 吉 己酉、辛酉、癸酉、己未、癸未。\n八月 吉 己酉、癸酉、甲申、丙申、戊申、丙辰。\n九月 凶 犯兼山山家三煞。\n十月 吉 己未、癸未、己卯、癸卯、辛卯。\n十一月吉 甲辰、丙辰、戊辰、甲申、丙申、戊申。\n十二月吉 辛酉、癸酉、甲申、丙申、戊申、辛卯、癸卯。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"},{"id":"s24","name":"亥山巳向","text":"亥山巳向。正五行属水，居于西北之隅，在戌子间，为木的长生之地，与卯未三合，逢三合宜以木论。丙为正财，又为进贵；丁为偏财，又为进贵，乙为食神，辛为正印。喜戌子拱辅，忌巳相冲。课宜：四丙、四丁、四亥及亥卯未木局吉。\n亥山巳向兼乾巽分金。分金线为：丁亥丁巳线。坐室宿十七度向翼宿十九度吉。课宜：亥卯未木局及申子辰水局吉。\n亥山巳向兼壬丙分金。分金线为：辛亥辛巳线。坐室宿十一度向翼宿十二度吉。课宜：申子辰水局及亥卯未木局吉。\n天帝，小雪到山，小满到向；太阳，雨水到山，处暑到向。\n亥山避忌----- 太岁堆黄:辛亥年. 八座方:寅年月. 己都天:丙辛年; 白虎方:卯年月. 消灭煞:庚午.戊辰日. 曜煞:壬午日\n1.克山运\n甲已年：冬至前山运为乙丑金，忌日课四柱纳音火克。 冬至后山运为丁丑水，忌日课四柱纳音土克。\n乙庚年：冬至前山运为丁丑水，忌日课四柱纳音土克。 冬至后山运为己丑火，忌日课四柱纳音水克。\n丙辛年：冬至前山运为己丑火，忌日课四柱纳音水克。 冬至后山运为辛丑土，忌日课四柱纳音木克。\n丁壬年：冬至前山运为辛丑土，忌日课四柱纳音木克。 冬至后山运为癸丑木，忌日课四柱纳音金克。\n戊癸年：冬至前山运为癸丑木，忌日课四柱纳音金克。 冬至后山运为乙丑金，忌日课四柱纳音火克\n2.冲山　；亥山(含兼针)忌：巳年、月、日、时。\n3.山家三煞　；山(含兼针　)亥山山家三煞忌寅午戌年、月、日、时。\n4.阴府　；亥山的傍阴府为戊癸二干，日课中二干全忌，单干有制不忌。\n5.山方煞　： 忌丙寅、乙亥日(时)。\n6.星曜煞　； 忌戊辰`戊戌`己丑`己未日(时)。\n7.冲丁煞　；亥山兼乾，忌丁巳日(时);亥山兼壬，忌辛巳日(时)。\n8.弓箭煞　；地支山没有弓箭煞。\n9.剑锋煞　；己亥月\n10.日流太岁　；忌戊戌旬克山日(即忌选用干支纳音克山运的日子)。\n11.文曲煞　；忌甲子旬空日。\n12.天地燥火　；天燥火忌子午时，　地燥火忌卯酉时。\n13.戊己都天川：忌丙辛年。\n亥山造葬流年吉凶定局\n甲子年:权用。犯官符。\n乙丑年:大利。\n丙寅年:不利。犯三煞、戊己都天。\n丁卯年:权用。犯金神、血刃。\n戊辰年:不利。犯傍阴府。\n己巳年:不利。犯岁破。\n庚午年:不利。犯三煞，年克。\n辛未年:坚造与修宅：不利，犯戊己都天 。安葬：利。\n壬申年:权用。犯金神、官符、血刃。\n癸酉年:不利。犯傍阴府。\n甲戌年:不利。犯三煞，年克。\n乙亥年:大利。\n丙子年:权用。犯年克、戊己都天、官符。\n丁丑年:利。忌金神、血刃。\n戊寅年:不利。犯三煞、傍阴府。\n己卯年:利。忌血刃。\n庚辰年:利。忌官符。\n辛巳年:不利。犯岁破、戊己都天 。\n壬午年:不利。犯三煞，官符、年克。\n癸未年:不利。犯傍阴府，官符。\n甲申年:权用。犯官符、血刃。\n乙酉年:大利。\n丙戌年:不利。犯三煞，戊己都天。\n丁亥年:利。忌金神。\n戊子年:不利。犯傍阴府。\n己丑年:大利。\n庚寅年:不利。犯三煞。\n辛卯年:坚造：不利。犯戊己都天 。安葬：利。\n壬辰年:权用。犯金神、官符、血刃。\n癸巳年:不利。犯岁破、傍阴府。\n甲午年:不利。犯三煞。\n乙未年:利。忌官符。\n丙申年:权用。犯官符。坚造：不利。犯戊己都天 。\n丁酉年:权用。犯金神、血刃。\n戊戌年:不利。犯三煞、傍阴府。\n己亥年:大利。\n庚子年:权用。犯年克、官符。\n辛丑年:大利。坚造：不利。犯戊己都天 。\n壬寅年:不利。犯三煞。\n癸卯年:不利。犯傍阴府、年克。\n甲辰年:权用。犯年克、官符。\n乙巳年:不利。犯岁破。\n丙午年:不利。犯三煞，戊己都天，年克。\n丁未年:权用。犯金神、官符、血刃。\n戊申年:不利。犯傍阴府，官符。\n己酉年:大利。\n庚戌年:不利。犯三煞。\n辛亥年:坚造：不利。犯戊己都天 。安葬：利。\n壬子年:权用。犯年克、官符、金神。\n癸丑年:不利。犯傍阴府。\n甲寅年:不利。犯三煞。\n乙卯年:利。忌血刃。\n丙辰年:权用。犯官符。坚造：不利。犯戊己都天 。\n丁巳年:不利。犯阴八煞，流财。\n戊午年:不利。犯傍阴府。\n己未年:权用。犯年克、官符。\n庚申年:权用。犯官符、血刃。\n辛酉年:坚造：不利。犯戊己都天 。安葬：大利。\n壬戌年:不利。犯三煞。\n癸亥年:不利。犯傍阴府。\n亥山建造流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 乙未、丁未、辛未、丁亥、辛亥。\n三月 吉 甲申、丙申、丙子、庚子、壬子。\n四月 凶 犯冲山煞。\n五月 凶 犯山家三煞。\n六月 吉 丁亥、辛亥、甲申、丙申、庚申、丁未、辛未。\n七月 吉 丙子、庚子、壬子、 乙未、丁未、辛未。\n八月 吉 乙丑、丁丑、癸丑、丙辰、庚辰。\n九月 凶 犯山家三煞。\n十月 吉 乙未、丁未、辛未、乙酉、丁酉、辛酉、壬子、壬申。\n十一月吉 甲辰、丙辰、庚辰、丁亥、乙未、丁未。\n十二月吉 甲申、丙申、庚申、乙丑。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.每逢土符、土府、地囊，忌动土。\n亥山安葬流月吉凶与吉日定局\n正月 凶 犯山家三煞。\n二月 吉 丁未、甲申、丙申、壬申、庚申。\n三月 吉 乙酉、丁酉、辛酉、甲申、丙申、壬申、庚申、丙子、庚子、壬子。\n四月 凶 犯冲山煞。\n五月 凶 犯山家三煞。\n六月 吉 乙酉、丁酉、辛酉、乙卯、丁卯、辛卯、甲申、丙申、壬申。\n七月 吉 乙酉、丁酉、辛酉、乙卯、丁卯、辛卯、癸卯。\n八月 吉 丁酉、己酉、丁丑、丙辰、壬辰、甲申、丙申。\n九月 凶 犯山家三煞。\n十月 吉 乙未、丁未、乙卯、丁卯、己卯。\n十一月吉 甲申、丙申、庚申、丙辰、壬辰、戊辰、甲辰。\n十二月吉 乙酉、辛酉、乙卯、丁卯、辛卯、甲申、丙申、庚申、壬申。\n注：1.选日只论节气，不论月份；2.以上表中吉日为精选之日，除表中定局吉日外的其他吉日均要考虑制煞及其他因素综合选用。3.逢十二建星中开日忌安葬，但不忌破土。\n杨公风水立向择日大吉时\n甲已日、吉时：子、丑、午、未、酉、戌时大吉大利。\n乙庚日、吉时：子、巳、午、申、酉时大吉大利。\n丙辛日、吉时：丑、寅、巳、辰、戌、亥时大吉大利。\n丁壬日、吉时：丑、寅、未、申、戌、亥时大吉大利。\n戊癸日、吉时：寅、卯、巳、午、亥时大吉大利。"}];
let esCurrent='intro', esKeyword='', esInited=false;
function es$(id){return document.getElementById(id);}
function esEsc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function esHighlight(text,kw){
 let out=esEsc(text);
 if(kw){const k=esEsc(kw).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');out=out.replace(new RegExp(k,'gi'),m=>'<mark>'+m+'</mark>');}
 return out;
}
function esCurrentSection(){return ES_SECTIONS.find(s=>s.id===esCurrent)||ES_SECTIONS[0];}
function esRenderSide(){
 es$('esSide').innerHTML=ES_SECTIONS.map(s=>`<button class="es-shan ${s.id===esCurrent?'on':''}" data-id="${s.id}">${s.name}</button>`).join('');
 es$('esSide').querySelectorAll('.es-shan').forEach(b=>b.onclick=()=>{
   esCurrent=b.dataset.id; esKeyword=''; es$('esQ').value=''; esRender();
 });
}
function esRender(){
 esRenderSide();
 const s=esCurrentSection();
 es$('esTitle').textContent=s.name;
 es$('esResults').hidden=true;
 es$('esContent').style.display='block';
 const lines=s.text.split('\n');
 es$('esCount').textContent=`共 ${lines.length} 行`;
 es$('esContent').innerHTML=lines.map(line=>`<div class="es-line ${esKeyword&&line.toLowerCase().includes(esKeyword.toLowerCase())?'hit':''}">${esHighlight(line,esKeyword)||'&nbsp;'}</div>`).join('');
}
function esSnippet(text,kw){
 const i=text.toLowerCase().indexOf(kw.toLowerCase());
 if(i<0)return text.slice(0,120);
 const a=Math.max(0,i-35), b=Math.min(text.length,i+kw.length+75);
 return (a>0?'…':'')+text.slice(a,b)+(b<text.length?'…':'');
}
function esSearch(){
 esKeyword=es$('esQ').value.trim();
 const kw=esKeyword;
 if(!kw){esRender();return;}
 const hits=[];
 ES_SECTIONS.forEach(s=>{
  const matched=s.text.split('\n').filter(x=>x.toLowerCase().includes(kw.toLowerCase()));
  if(matched.length)hits.push({s,matched});
 });
 es$('esContent').style.display='none';
 es$('esResults').hidden=false;
 es$('esTitle').textContent=`搜索：${kw}`;
 const total=hits.reduce((n,x)=>n+x.matched.length,0);
 es$('esCount').textContent=`${total} 处 / ${hits.length} 山`;
 if(!hits.length){es$('esResults').innerHTML='<div class="es-empty">没有找到相关内容。可换关键词，如“三煞”“阴府”“庚午”“安葬”。</div>';return;}
 es$('esResults').innerHTML=hits.map(h=>`<button class="es-result" data-id="${h.s.id}"><div class="rt">${h.s.name} · ${h.matched.length}处</div><div class="rs">${esHighlight(esSnippet(h.matched[0],kw),kw)}</div></button>`).join('');
 es$('esResults').querySelectorAll('.es-result').forEach(b=>b.onclick=()=>{
   esCurrent=b.dataset.id; esRender(); window.scrollTo({top:0,behavior:'smooth'});
 });
}

/* ===== 二十四山简易计算器 ===== */
const ES_ZHI='子丑寅卯辰巳午未申酉戌亥';
const ES_TERM_BRANCH={立春:'寅',惊蛰:'卯',清明:'辰',立夏:'巳',芒种:'午',小暑:'未',立秋:'申',白露:'酉',寒露:'戌',立冬:'亥',大雪:'子',小寒:'丑'};
const ES_HOURS=[['子','23:00-01:00'],['丑','01:00-03:00'],['寅','03:00-05:00'],['卯','05:00-07:00'],['辰','07:00-09:00'],['巳','09:00-11:00'],['午','11:00-13:00'],['未','13:00-15:00'],['申','15:00-17:00'],['酉','17:00-19:00'],['戌','19:00-21:00'],['亥','21:00-23:00']];
function esCalcMonthBranch(date){
 const rows=DATA.filter(d=>d[0]<=date && ES_TERM_BRANCH[d[4]]);
 if(!rows.length)return null;
 return ES_TERM_BRANCH[rows[rows.length-1][4]];
}
function esCalcMonthStem(yearStem,monthBranch){
 const start={甲:'丙',己:'丙',乙:'戊',庚:'戊',丙:'庚',辛:'庚',丁:'壬',壬:'壬',戊:'甲',癸:'甲'}[yearStem];
 const si=ES_ZHI.indexOf('寅'), mi=ES_ZHI.indexOf(monthBranch);
 return GAN[(GAN.indexOf(start)+(mi-si+12)%12)%10];
}
function esCalcPillars(date,hourBranch){
 const row=DATA.find(d=>d[0]===date);
 if(!row)return null;
 const bz=String(row[14]||'').split(/\s+/).filter(Boolean);
 const year=row[1]||bz[0]||'';
 const month=bz[1]||'';
 const day=bz[2]||'';
 if(!day)return null;
 const hi=ES_ZHI.indexOf(hourBranch);
 const hour=GAN[(GAN.indexOf(day[0])*2+hi)%10]+hourBranch;
 return {year,month,day,hour,date};
}
function esCalcBlock(text,start,end){
 const a=text.indexOf(start); if(a<0)return '';
 let b=text.indexOf(end,a+start.length); if(b<0)b=text.length;
 return text.slice(a,b);
}
function esCalcSentences(block){
 return block.split(/(?<=。)/).map(x=>x.trim()).filter(Boolean);
}
function esCalcPickSentences(sentences,fenjin){
 if(!fenjin||fenjin==='all')return sentences;
 const first=fenjin.slice(0,1);
 return sentences.filter(x=>x.includes(fenjin)||x.includes('兼'+first));
}
function esCalcBranchesFromChong(sentences){
 const out=[];
 sentences.forEach(x=>{
  const m=x.match(/忌[^年。；]*?([甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥])年/);
  if(m)out.push(m[1]);
  const m2=x.match(/冲山煞为([甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥])/);
  if(m2)out.push(m2[1]);
 });
 return [...new Set(out)];
}
function esCalcTriples(sentences){
 const out=[];
 sentences.forEach(x=>{
  ['寅午戌','申子辰','巳酉丑','亥卯未'].forEach(t=>{if(x.includes(t))out.push(t);});
 });
 return [...new Set(out)];
}
function esCalcGanzhiTokens(sentences){
 const out=[];
 sentences.forEach(x=>{
  const ms=x.match(/[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/g)||[];
  out.push(...ms);
 });
 return [...new Set(out)];
}
function esCalcDayHourHits(pillars,tokens){
 const labels={day:'日柱',hour:'时柱'};
 return ['day','hour'].filter(n=>tokens.includes(pillars[n])).map(n=>`${labels[n]} ${pillars[n]}`);
}
function esCalcYinPairs(block){
 const pairs=[['甲','己'],['乙','庚'],['丙','辛'],['丁','壬'],['戊','癸']];
 const sentences=esCalcSentences(block);
 return pairs.map(([a,b])=>{
  const related=sentences.filter(x=>(x.includes(a+b)||x.includes(b+a)));
  if(!related.length)return null;
  const text=related.join(' ');
  let type='原文并列';
  if(related.some(x=>x.includes('正阴府')))type='正阴府';
  else if(related.some(x=>x.includes('傍阴府')||x.includes('旁阴府')))type='傍阴府';
  let single='原文未明确单干制化';
  if(/单干[^。；]*(均忌|切忌|应忌|也忌)/.test(text))single='单干亦忌（原文称无制/均忌）';
  else if(/单干[^。；]*(有制|权用|可用)/.test(text))single='单干有制可权用';
  return {a,b,type,single,text:related.join(' ')};
 }).filter(Boolean);
}
function esCalcHitPillars(pillars,chars,kind){
 const names=['year','month','day','hour'], labels={year:'年柱',month:'月柱',day:'日柱',hour:'时柱'};
 const hits=[];
 names.forEach(n=>{
  const p=pillars[n]; if(!p)return;
  const vals=kind==='branch'?[p[1]]:[p[0],p[1]];
  if(vals.some(v=>chars.includes(v)))hits.push(`${labels[n]} ${p}`);
 });
 return hits;
}

const ES_NAYIN={
甲子:'海中金',乙丑:'海中金',丙寅:'炉中火',丁卯:'炉中火',戊辰:'大林木',己巳:'大林木',
庚午:'路旁土',辛未:'路旁土',壬申:'剑锋金',癸酉:'剑锋金',甲戌:'山头火',乙亥:'山头火',
丙子:'涧下水',丁丑:'涧下水',戊寅:'城头土',己卯:'城头土',庚辰:'白蜡金',辛巳:'白蜡金',
壬午:'杨柳木',癸未:'杨柳木',甲申:'泉中水',乙酉:'泉中水',丙戌:'屋上土',丁亥:'屋上土',
戊子:'霹雳火',己丑:'霹雳火',庚寅:'松柏木',辛卯:'松柏木',壬辰:'长流水',癸巳:'长流水',
甲午:'沙中金',乙未:'沙中金',丙申:'山下火',丁酉:'山下火',戊戌:'平地木',己亥:'平地木',
庚子:'壁上土',辛丑:'壁上土',壬寅:'金箔金',癸卯:'金箔金',甲辰:'覆灯火',乙巳:'覆灯火',
丙午:'天河水',丁未:'天河水',戊申:'大驿土',己酉:'大驿土',庚戌:'钗钏金',辛亥:'钗钏金',
壬子:'桑柘木',癸丑:'桑柘木',甲寅:'大溪水',乙卯:'大溪水',丙辰:'沙中土',丁巳:'沙中土',
戊午:'天上火',己未:'天上火',庚申:'石榴木',辛酉:'石榴木',壬戌:'大海水',癸亥:'大海水'
};
function esNayin(gz){return ES_NAYIN[gz]||'';}

/* ================= 舒氏河洛风水吉凶鉴定 ================= */
(function(){
const HL_DIR=['北','东北','东','东南','南','西南','西','西北'];
const HL_GUA_BY_DIR={'北':'坎','东北':'艮','东':'震','东南':'巽','南':'离','西南':'坤','西':'兑','西北':'乾'};
const HL_DIR_BY_GUA={'坎':'北','艮':'东北','震':'东','巽':'东南','离':'南','坤':'西南','兑':'西','乾':'西北'};
const HL_ZHI_DIR={'子':'北','丑':'东北','寅':'东北','卯':'东','辰':'东南','巳':'东南','午':'南','未':'西南','申':'西南','酉':'西','戌':'西北','亥':'西北'};
const HL_FOUR={坎:'东四',震:'东四',巽:'东四',离:'东四',坤:'西四',乾:'西四',兑:'西四',艮:'西四'};
/* 大游年：宅卦 -> 八方(方位名)配九星 */
const HL_YOUNIAN={
 坎:{东南:'生气',西南:'天医',南:'延年',北:'伏位',西:'绝命',东北:'五鬼',西北:'六煞',东:'祸害'},
 离:{东:'生气',东北:'天医',北:'延年',南:'伏位',西北:'绝命',西南:'五鬼',东南:'六煞',西:'祸害'},
 震:{东南:'生气',南:'天医',西北:'延年',东:'伏位',西南:'绝命',西:'五鬼',北:'六煞',东北:'祸害'},
 巽:{东:'生气',北:'天医',西南:'延年',东南:'伏位',东北:'绝命',西北:'五鬼',南:'六煞',西:'祸害'},
 乾:{南:'生气',西:'天医',东:'延年',西北:'伏位',北:'绝命',东南:'五鬼',西南:'六煞',东北:'祸害'},
 兑:{东北:'生气',西北:'天医',东南:'延年',西:'伏位',南:'绝命',东:'五鬼',北:'六煞',西南:'祸害'},
 艮:{西:'生气',东南:'天医',西北:'延年',东北:'伏位',南:'绝命',北:'五鬼',东:'六煞',西南:'祸害'},
 坤:{北:'生气',东:'天医',东南:'延年',西南:'伏位',东北:'绝命',南:'五鬼',西:'六煞',西北:'祸害'}
};
const HL_JI=['生气','天医','延年','伏位'];
const HL_STAR_CI={
 生气:'吉星，主丁财两旺、子孙兴旺',
 天医:'吉星，主健康、贵人相助、福禄绵长',
 延年:'吉星，主夫妻和睦、寿元安康、贵人提携',
 伏位:'吉星，主安稳平顺、家宅安宁',
 绝命:'凶星，主损伤人丁、破财口舌，宜坐凶向吉',
 五鬼:'凶星，主是非口舌、灾祸官非，宜静不宜动',
 六煞:'凶星，主感情不和、口舌退财',
 祸害:'凶星，主是非小人口舌、病气缠绵'
};
const HL_SHENG={
 1:'1数：主出聪明之子，妻贤子孝，广置田庄，易生男丁；忠良辈出之大吉数，可作催丁之用。',
 2:'2数：多近官贵，忠厚长寿，妇女勤俭持家，生意顺利，事业发达；六畜兴旺，财源广进。阴宅得星峰或水逆朝，若大运临之则大富大贵。此数为财星之数。大吉之数。',
 3:'3数：主绝嗣无后或男丁稀少，多生女孩。夫妻不能白头到老，子女生离死别。易发生车祸，痨症、癌症、自缢，产亡等血光之灾。是大凶之数。',
 4:'4数：主赌博、淫乱，虚伪多讹，不务正业，欠债，胡思乱想，事业难成，易出骗子，疯狂，聋哑痴呆，手足不全或瘫痪之症，易被蛇咬、犬伤、水厄、火灾。亦出教师、医生、理发师、歌唱家等技艺之人和三教九流之辈，若配合得当，在文学、艺术和科研上大有作为。为吉凶参半之数。',
 5:'5数：主是非不息，灾祸频临，疾病缠身，服药或火灾而亡身，又出叛逆无礼之子，无贵人护持，常受旁人攻击欺负，冷眼对待，忍气吞声。为大凶之数。',
 6:'6数：主富贵双全。延年益寿，获得众信，贵人多助。家中儿女多才多艺，显亲扬名，子孙代代富贵，出端庄俊秀之人，办事、工作、经营、生产顺利，可升官晋职，主贵。为上吉之数。',
 7:'7数：主是非官讼，六亲不和，易出吸毒，赌博、盗贼、抢劫之辈。子孙忤逆，夫妻父母子女之间常发生口角之争，出贪心之人，挥霍无度，不务正业，事业无成，为败家退财之凶数。',
 8:'8数：主官贵，儿子孝顺，忠厚诚实，事业有成，衣食不缺，乃君之师，君之宰辅，大吉之数。',
 9:'9数：主官贵，儿子孝顺，忠厚诚实，事业有成，衣食不缺，乃君之师，君之宰辅，大吉之数。'
};
const HL_LAI={
 丑:'丑水为禄存，入局不吉祥，子孙瘟疫受灾殃，不死九十九，只出少年亡，禄存水去大吉昌，子孙后代寿元长。',
 甲:'甲水是文曲，若是流入堂，官非口舌子孙当，壬癸生人善水死，甲乙生人药亡，盗贼牵连连祸难当，男女淫乱入帐房。',
 辰:'辰水为武曲，入局大吉昌，做官必定进朝堂，科甲及第近君王，世代富贵丁财旺。若是流去必绝宗，子孙寡妇守贫穷。',
 丙:'丙水为破军，若是流入堂，官非口舌子孙当，雷打火烧投河死，盗贼牵连祸难当。此水流去大吉昌，出人富贵禄衣裳。',
 未:'未水为廉贞，朝堂不吉祥，长房受灾殃，男人出外遭祸死，女人在家守空房，子孙必定吐血亡，此水流去最为良，富贵荣华大吉昌。',
 庚:'庚水是辅星，来朝最为强，招得美妻带财来，双生贵子人丁旺，富贵登科进朝堂，房房富贵福寿长，三房先发福，丁财富贵全，此水流去败财产，男女凶亡。',
 戌:'戌水为贪狼，贪狼水来发众房，子孙富贵进田塘，作后三年生贵子，军官进取好才郎，长房先发，后发众房，贪狼水去永不吉，子孙败绝长晚房，过得三年应两贱，如霜如雪家运寒。',
 壬:'壬水是巨门，巨门水来聚明堂，生意入门进田庄，亥卯未年生贵子，儿孙富贵发他乡。巨门水去永不吉，子孙退败散中房，必损少年与官郎，男女孤寡守空房。'
};
const HL_KAN_MEN={
 坎:'伏位宅、水若重逢妻子难！',
 艮:'东北方（艮灶）犯五鬼，水土相克，中男不利，小口死亡，大凶。',
 震:'正东方（震灶）为天乙，初年发福好善，久则在妻伤子，纯阳故也。',
 巽:'东南方（巽灶）为生气，福禄寿齐全，名五子登科灶，大吉大利。',
 离:'正南方（离灶）为延年，生四子，次吉。',
 坤:'西南方（坤灶）为绝命，土水相克，中男不利。',
 兑:'正西方（兑灶）为祸害，金水相生，名泄气，少妇夭亡。',
 乾:'西北方（乾灶）为六煞，纯阳克妻伤子，犯天门落水出淫狂。'
};
const HL_NOTE=[
 '1、凡新屋座山犯三煞、五黄煞、太岁、岁破者，此年不宜入宅，安神位，否则必有凶事发生。',
 '2、已居之住宅座向犯三煞、五黄煞、太岁、岁破者，此年不可动土，翻修，修造，装潢，施工等，否则必发凶无疑。',
 '3、凡居家宅外（居家住宅四周）犯三煞、五黄煞、太岁、岁破者，此年亦会带来同样凶灾。',
 '4、五黄关煞方，不动则祸不见，不动则祸不烈，遇克则祸稍轻，助生则祸又不小，叠凶更大灾大冤，不测祸殃凭空而降；如关方又是杀方，又是岁杀加临，又是年月五黄到方，断不可犯，否则灾祸立至，不可不慎；大门在关方，泄出地下之杀气，大吉，但外屏墙不可高逼，唯恐反朴天上之杀气入内也。',
 '5、以上犯煞者，必须加以制化，否则必发凶无疑。',
 '6、四吉星当令时加吉、失令时则减吉。四凶星当令时则最凶、失令时则减凶。',
 '7、炉灶以“坐凶向吉”为宜，布置厨房时，应以此为原则。',
 '8、阳宅吉凶应验期，是指该宅命人居住时才会产生吉凶应验，否则失去效应。',
 '9、假如丈夫东四命，而妻是西四命，非如父子兄弟可分各院居。则若住北房，夫居中间，而妻居西间，坤其所宜。若住东房，则夫居南间、中间，而妻居北间，艮其所宜。大抵夫妇福德不同，则以丈夫为主。',
 '10、假如丈夫西四命，而妻是东四命，则若住北房，夫居两间，而妻居中间，坎其所宜。若住东房，则夫居北间，而妻居中间，南间，震、巽皆宜。若住西房，则夫居中间，而妻居南间、北间，其安床大端首向东南则可。'
];
function hlYearMingGua(y,sex){
  const yy=y%100; let n;
  if(y>=2000){ n=(sex==='m'?(99-yy):(yy+6))%9; }
  else{ n=(sex==='m'?(100-yy):(yy-4))%9; }
  n=((n%9)+9)%9; if(n===0)n=9; return n;
}
const HL_GUA_INFO={1:['坎水','一白','东四'],2:['坤土','二黑','西四'],3:['震木','三碧','东四'],4:['巽木','四绿','东四'],6:['乾金','六白','西四'],7:['兑金','七赤','西四'],8:['艮土','八白','西四'],9:['离火','九紫','东四']};
function hlGuaName(n,sex){ if(n===5) return sex==='m'?['坤土','二黑','西四']:['艮土','八白','西四']; return HL_GUA_INFO[n]; }
function hlMonthZhiIdx(m){ const map=[1,1,2,3,4,5,6,7,8,9,10,11]; return map[(m-1+12)%12]; }
function hlMonthGZ(y,monthGZdayM){
  const yG=hlYearGZ(y); const gi=GAN.indexOf(yG[0]);
  const zi=hlMonthZhiIdx(monthGZdayM);
  const yinGan=((gi%5)*2+2)%10;
  const gan=GAN[(yinGan+zi-2)%10];
  return gan+ZHI[zi];
}
function hlHourIdx(h){ return Math.floor(((h+1)%24)/2); }
function hlPeach(zhi){ const g={'申子辰':'酉','寅午戌':'卯','巳酉丑':'午','亥卯未':'子'}; const dir={'酉':'正西','卯':'正东','午':'正南','子':'正北'}; return dir[g[Object.keys({'申子辰':1,'寅午戌':1,'巳酉丑':1,'亥卯未':1}).find(k=>k.includes(zhi))]||'']||''; }
function hlMa(zhi){ const g={'申子辰':'寅','寅午戌':'申','巳酉丑':'亥','亥卯未':'巳'}; const dir={'寅':'东北方','申':'西南方','亥':'西北方','巳':'东南方'}; const k=Object.keys(g).find(k=>k.includes(zhi)); return k?dir[g[k]]:''; }
const HL_WEN={'甲':'巳','乙':'午','丙':'申','丁':'酉','戊':'申','己':'酉','庚':'亥','辛':'子','壬':'寅','癸':'卯'};
const HL_WEN_DIR={'巳':'东南方','午':'正南方','申':'西南方','酉':'正西方','亥':'西北方','子':'正北方','寅':'东北方','卯':'正东方'};
function hlSanSha(zhi){ const g={'寅午戌':'北方','申子辰':'南方','巳酉丑':'东方','亥卯未':'西方'}; const k=Object.keys(g).find(k=>k.includes(zhi)); return k?g[k]:''; }
const HL_FLY=['中','西北','西','东北','南','北','西南','东','东南'];
const HL_FLY_DIR={'中':'中宫','西北':'西北方','西':'正西方','东北':'东北方','南':'正南方','北':'正北方','西南':'西南方','东':'正东方','东南':'东南方'};
function hlFlyPos(star,y){ const N=((9-((y-2000)%9))%9+9)%9; const nn=N===0?9:N; const d=((star-nn)%9+9)%9; return HL_FLY_DIR[HL_FLY[d]]; }
function hlSection(shan){ const s=ES_SECTIONS.find(x=>x.name===shan); return s||null; }
const HL_FENJIN={"壬":{xiang:"丙",lines:[["兼亥", "丁亥", "土", "观卦五爻吉", "340.5", "343.5"], ["正线", "己亥", "木", "比卦五、六爻间线吉", "343.5", "346.5"], ["兼子", "辛亥", "金", "比卦二、三爻间线吉", "346.5", "349.5"]],duan:"兼亥二房发，兼子小房差（第四子）。"},"子":{xiang:"午",lines:[["兼壬", "丙子", "水", "坤卦三爻吉", "355.5", "358.5"], ["正线", "戊子", "火", "坤卦/复卦二爻吉", "358.5", "1.5"], ["兼癸", "庚子", "土", "复卦二、三，五、六爻间线吉", "1.5", "4.5"]],duan:"子山午向小房大向,发小房."},"癸":{xiang:"丁",lines:[["兼子", "丙子", "水", "屯卦初爻吉", "10.5", "13.5"], ["正线", "戊子", "火", "屯卦三爻吉", "13.5", "16.5"], ["兼丑", "庚子", "土", "益卦四、五爻间线吉", "16.5", "19.5"]],duan:"兼子小房差,兼丑二房好发."},"丑":{xiang:"未",lines:[["兼癸", "丁丑", "水", "震卦初、二爻间线吉", "25.5", "28.5"], ["正线", "己丑", "火", "嗑卦初、二爻间线吉", "28.5", "31.5"], ["兼艮", "辛丑", "土", "嗑卦四、五爻间线吉", "31.5", "34.5"]],duan:"亥峰：为正马砂。土星，长房附马"},"艮":{xiang:"坤",lines:[["兼丑", "丁丑", "水", "妄卦二爻吉", "40.5", "43.5"], ["正线", "己丑", "火", "妄卦/明卦五爻吉", "43.5", "46.5"], ["兼寅", "辛丑", "土", "明卦四爻吉", "46.5", "49.5"]],duan:"甲庚水，主火盗，二房凶。辰水：阳主冲军，阴主翻棺"},"寅":{xiang:"申",lines:[["兼艮", "丙寅", "火", "既卦四、五爻间线吉", "55.5", "58.5"], ["正线", "戊寅", "土", "既卦初、二爻间线吉", "58.5", "61.5"], ["兼甲", "庚寅", "木", "家卦初、二爻间线吉", "61.5", "64.5"]],duan:"兼艮小房差，兼甲房房发三房优。"},"甲":{xiang:"庚",lines:[["兼寅", "丙寅", "火", "丰卦四、五爻间线吉", "70.5", "73.5"], ["正线", "戊寅", "土", "离卦上爻吉", "73.5", "76.5"], ["兼卯", "庚寅", "木", "离卦三爻吉", "76.5", "79.5"]],duan:""},"卯":{xiang:"酉",lines:[["兼甲", "丁卯", "火", "同卦二、三爻间线吉", "85.5", "88.5"], ["正线", "己卯", "土", "同卦/临卦初、二爻间线吉", "88.5", "91.5"], ["兼乙", "辛卯", "木", "临卦三爻吉", "91.5", "94.5"]],duan:"庚峰：二房富。丙峰：为赦文砂。"},"乙":{xiang:"辛",lines:[["兼卯", "丁卯", "火", "节卦二、三爻间线吉", "100.5", "103.5"], ["正线", "己卯", "土", "节卦五、六爻间线吉", "103.5", "106.5"], ["兼辰", "辛卯", "木", "中孚卦五、六爻间线吉", "106.5", "109.5"]],duan:"兼卯小房差，兼辰地房优房房发"},"辰":{xiang:"戌",lines:[["兼乙", "丙辰", "土", "归卦二、三爻间线吉", "115.5", "118.5"], ["正线", "戊辰", "木", "睽卦四爻吉", "118.5", "121.5"], ["兼巽", "庚辰", "金", "睽卦五爻吉", "121.5", "124.5"]],duan:"辰峰：五房贵"},"巽":{xiang:"乾",lines:[["兼辰", "丙辰", "土", "履卦四、五，初、二爻间线吉", "130.5", "133.5"], ["正线", "戊辰", "木", "履卦/泰卦四、五爻间线吉", "133.5", "136.5"], ["兼巳", "庚辰", "金", "泰卦三爻吉", "136.5", "139.5"]],duan:"兼辰长房差，兼巳小房优（第四的）"},"巳":{xiang:"亥",lines:[["兼巽", "丁巳", "土", "需卦五爻吉", "145.5", "148.5"], ["正线", "己巳", "木", "需卦二爻吉", "148.5", "151.5"], ["兼丙", "辛巳", "金", "小畜卦二、三爻间线吉", "151.5", "154.5"]],duan:"兼巽三房差，兼丙二房大向。"},"丙":{xiang:"壬",lines:[["兼巳", "丁巳", "土", "壮卦上爻吉", "160.5", "163.5"], ["正线", "己巳", "木", "有卦五、六爻间线吉", "163.5", "166.5"], ["兼午", "辛巳", "金", "有卦二、三爻间线吉", "166.5", "169.5"]],duan:"兼巳二房差，兼午（压六子）长房大向。"},"午":{xiang:"子",lines:[["兼丙", "丙午", "水", "乾卦三爻吉", "175.5", "178.5"], ["正线", "戊午", "火", "乾卦/后卦二、三爻间线吉", "178.5", "181.5"], ["兼丁", "庚午", "土", "后卦四爻吉", "181.5", "184.5"]],duan:"本局墓前出水口吉方：衰位癸（三房吉）、壬（房房富贵）、庚（大吉）、乙、辛（长、三房富贵）。因天干轻清，地支重浊，水流出地支，太岁冲动之年必应其灾。"},"丁":{xiang:"癸",lines:[["兼午", "丙午", "水", "鼎卦三爻吉", "190.5", "193.5"], ["正线", "戊午", "火", "鼎卦上爻吉", "193.5", "196.5"], ["兼未", "庚午", "土", "恒卦上爻吉", "196.5", "199.5"]],duan:"本局墓前出水口吉方：病位壬（房房吉）、乾、艮、丙、癸（房房大吉）、庚（大吉）、辛（巨富）、坤（次吉）。因天干轻清，地支重浊，水流出地支，太岁冲动之年必应其灾。"},"未":{xiang:"丑",lines:[["兼丁", "丁未", "水", "巽卦初、二爻间线吉", "205.5", "208.5"], ["正线", "己未", "火", "井卦初、二爻间线吉", "208.5", "211.5"], ["兼坤", "辛未", "土", "井卦四、五爻间线吉", "211.5", "214.5"]],duan:"兼丁二房好，兼坤艮一图水切不可做。水房艮左水倒右小房差，可水倒左房房差。"},"坤":{xiang:"艮",lines:[["兼未", "丁未", "水", "升卦四爻吉", "220.5", "223.5"], ["正线", "己未", "火", "升卦/讼卦五爻吉", "223.5", "226.5"], ["兼申", "辛未", "土", "讼卦四爻吉", "226.5", "229.5"]],duan:"兼未丑小房大向房房发，兼申寅长房差。"},"申":{xiang:"寅",lines:[["兼坤", "丙申", "火", "未卦四、五爻间线吉", "235.5", "238.5"], ["正线", "戊申", "土", "未卦初、二爻间线吉", "238.5", "241.5"], ["兼庚", "庚申", "木", "解卦三爻吉", "241.5", "244.5"]],duan:""},"庚":{xiang:"甲",lines:[["兼申", "丙申", "火", "涣卦四、五爻间线吉", "250.5", "253.5"], ["正线", "戊申", "土", "坎卦上爻吉", "253.5", "256.5"], ["兼酉", "庚申", "木", "坎卦三爻吉", "256.5", "259.5"]],duan:"兼申长房优，兼酉小房差（第三房）。"},"酉":{xiang:"卯",lines:[["兼庚", "丁酉", "火", "师卦二、三爻间线吉", "265.5", "268.5"], ["正线", "己酉", "土", "师卦初、二爻间线吉", "268.5", "271.5"], ["兼辛", "辛酉", "木", "遁卦三爻吉", "271.5", "274.5"]],duan:"兼庚小房好（第四的）兼辛长房差。"},"辛":{xiang:"乙",lines:[["兼酉", "丁酉", "火", "旅卦二、三爻间线吉", "280.5", "283.5"], ["正线", "己酉", "土", "旅卦五、六爻间线吉", "283.5", "286.5"], ["兼戌", "辛酉", "木", "小过卦五爻", "286.5", "289.5"]],duan:"甲卯乙丑艮寅六峰二房富贵公卿王候宰相姓名扬。"},"戌":{xiang:"辰",lines:[["兼辛", "丙戌", "土", "渐卦二爻吉", "295.5", "298.5"], ["正线", "戊戌", "木", "蹇卦初爻吉", "298.5", "301.5"], ["兼乾", "庚戌", "金", "蹇卦五爻吉", "301.5", "304.5"]],duan:"兼辛二房好，兼乾小房差（四房）"},"乾":{xiang:"巽",lines:[["兼戌", "丙戌", "土", "谦卦三爻吉", "310.5", "313.5"], ["正线", "戊戌", "木", "谦卦/否卦四、五爻间线吉", "313.5", "316.5"], ["兼亥", "庚戌", "金", "否卦三爻吉", "316.5", "319.5"]],duan:"兼戌小房好（第四的）兼亥长房差。"},"亥":{xiang:"巳",lines:[["兼乾", "丁亥", "土", "晋卦五爻吉", "325.5", "328.5"], ["正线", "己亥", "木", "晋卦四爻吉", "328.5", "331.5"], ["兼壬", "辛亥", "金", "豫卦二、三爻间线吉", "331.5", "334.5"]],duan:""}};
const HL_SANSHAN={"北":["壬","子","癸"],"东北":["丑","艮","寅"],"东":["甲","卯","乙"],"东南":["辰","巽","巳"],"南":["丙","午","丁"],"西南":["未","坤","申"],"西":["庚","酉","辛"],"西北":["戌","乾","亥"]};
function hlShanName(k){ const f=HL_FENJIN[k]; return f?k+'山'+f.xiang+'向':k+'山'; }
function hlJinOptions(shan){
  const f=HL_FENJIN[shan]; const out=[];
  if(f&&f.lines) f.lines.forEach(l=>out.push(`${l[0]}　${l[1]}${l[2]}分金　${l[3]}　坐度：${l[4]}—${l[5]}度`));
  if(!out.length) out.push('（分金以实际山向为准，先生复核）');
  return out;
}
function hlFillShan(){
  const dir=document.getElementById('hlZuo').value;
  const list=(HL_SANSHAN[dir]||[]).filter(k=>HL_FENJIN[k]);
  document.getElementById('hlShan').innerHTML=list.map(k=>`<option value="${k}">${hlShanName(k)}</option>`).join('');
  hlFillJin();
}
function hlFillDays(){
  const y=+document.getElementById('hlBornY').value, m=+document.getElementById('hlBornM').value;
  const n=new Date(y,m,0).getDate();
  document.getElementById('hlBornD').innerHTML=Array.from({length:n},(_,i)=>`<option>${i+1}</option>`).join('');
}
function hlInit(){
  const ys=[]; for(let y=1900;y<=2100;y++)ys.push(y);
  const yEl=document.getElementById('hlBornY'); yEl.innerHTML=ys.map(y=>`<option ${y===2026?'selected':''}>${y}</option>`).join('');
  const mEl=document.getElementById('hlBornM'); mEl.innerHTML=Array.from({length:12},(_,i)=>`<option>${i+1}</option>`).join('');
  hlFillDays();
  const hEl=document.getElementById('hlH'); hEl.innerHTML=Array.from({length:12},(_,i)=>`<option value="${i*2}">${ZHI[i]}时（${i*2}—${(i*2+2)%24}时）</option>`).join('');
  document.getElementById('hlZuo').innerHTML=HL_DIR.map(d=>`<option value="${d}" ${d==='北'?'selected':''}>坐${d}向${HL_DIR[(HL_DIR.indexOf(d)+4)%8]}（${(HL_SANSHAN[d]||[]).join('')}三山）</option>`).join('');
  hlFillShan();
  ['hlMen','hlZhu','hlZao'].forEach(id=>{ document.getElementById(id).innerHTML=HL_DIR.map(d=>`<option value="${d}">${d}方</option>`).join(''); });
  document.getElementById('hlZuo').addEventListener('change',hlFillShan);
  document.getElementById('hlBornY').addEventListener('change',hlFillDays);
  document.getElementById('hlBornM').addEventListener('change',hlFillDays);
  window.hlFillShan=hlFillShan;
}
function hlFillJin(){
  const shan=document.getElementById('hlShan').value;
  const opt=hlJinOptions(shan);
  const sel=document.getElementById('hlJin');
  sel.innerHTML=opt.map(o=>`<option>${o}</option>`).join('');
  if(sel.options.length>1) sel.selectedIndex=1;
}
function hlRun(){
  const v=id=>document.getElementById(id).value;
  const name=document.getElementById('hlName').value.trim()||'事主';
  const sex=v('hlSex'), born=document.getElementById('hlBorn').value.trim();
  const y=+v('hlBornY'),m=+v('hlBornM'),d=+v('hlBornD'),hh=+v('hlH');
  const zuo=v('hlZuo'), shan=v('hlShan'), gua=v('hlGua'), jin=v('hlJin');
  const men=v('hlMen'), zhu=v('hlZhu'), zao=v('hlZao');
  const ds=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const yGZ=hlYearGZ(y), mGZ=hlMonthGZ(y,m), dGZ=hlDayGZ(y,m,d);
  const hi=hlHourIdx(hh), hGZ=gjTimeGZ(GAN.indexOf(dGZ[0]),hi);
  const bazi=`${yGZ}年 ${mGZ}月 ${dGZ}日 ${hGZ}时`;
  const ny=esNayin(yGZ);
  const mN=hlYearMingGua(y,sex), mi=hlGuaName(mN,sex);
  const mingGua=mi[0], bai=mi[1], si=mi[2];
  const zuoGua=HL_GUA_BY_DIR[zuo];
  const pei=(HL_FOUR[mingGua[0]]===HL_FOUR[zuoGua]);
  const zhi=yGZ[1], dzhi=dGZ[1], gan=yGZ[0], dgan=dGZ[0];
  const peach=hlPeach(zhi), dPeach=hlPeach(dzhi), ma=hlMa(zhi), wen=HL_WEN_DIR[HL_WEN[gan]]||'';
  const cai=GAN_DIR.cai[GAN.indexOf(dgan)+1]||'';
  const sansha=hlSanSha(zhi), taishou=HL_ZHI_DIR[zhi], suipo=HL_DIR[(HL_DIR.indexOf(taishou)+4)%8];
  const wuHuang=hlFlyPos(5,y), erHei=hlFlyPos(2,y);
  const nStar=((9-((y-2000)%9))%9+9)%9; const nnStar=nStar===0?9:nStar;
  const baiName={1:'一白',2:'二黑',3:'三碧',4:'四绿',5:'五黄',6:'六白',7:'七赤',8:'八白',9:'九紫'}[nnStar];
  // 门主灶
  const yn=HL_YOUNIAN[zuoGua]||{};
  const mk=dir=>{ const s=yn[dir]||''; return s?`<span class="${HL_JI.includes(s)?'hl-ji':'hl-xiong'}">${s}</span>（${HL_STAR_CI[s]}）`:'—'; };
  // 分金断：本山兼左右与正线三分金
  const f=HL_FENJIN[shan]; let jinDuan='';
  if(f&&f.lines){
    const pick=jin||'';
    jinDuan+=`<div class="hl-l" style="font-weight:700">${hlShanName(shan)}　本山三线分金（一卦管三山：${(HL_SANSHAN[HL_DIR[HL_DIR.indexOf(zuo)]]||[]).join('')}）</div>`;
    f.lines.forEach((l,i)=>{
      const on=pick.indexOf(l[1])>=0;
      jinDuan+=`<div class="hl-l" style="${on?'background:#fdf6e3;font-weight:700':''}${i===1&&!on?';color:#8a6a24':''}">${l[0]}　${l[1]}${l[2]}分金　${l[3]}　坐度：${l[4]}—${l[5]}度${on?'　◀ 所选':''}</div>`;
    });
    if(f.duan) jinDuan+=`<div class="hl-l"><span class="hl-xiong">房分断语：</span>${f.duan}</div>`;
    jinDuan+=`<div class="hl-note">三线各占三度，合计九度；左右为兼针，中间为正线。取用须以罗盘实测度数为准，并与仙命、造葬条件复核。</div>`;
  }
  const lun=hlLunFull(ds);
  let h='';
  h+=`<div class="hl-sec"><div class="hl-h">一、基本信息</div>`;
  h+=`<div class="hl-l">姓名：${name}　性别：${sex==='m'?'男':'女'}${born?`　出生地：${born}`:''}</div>`;
  h+=`<div class="hl-l">公历：${y}年 ${m}月 ${d}日 ${hh}时</div>`;
  h+=`<div class="hl-l">农历：${lun||'以万年历为准'}</div>`;
  h+=`<div class="hl-l">八字：${bazi}　生年纳音（${ny}）</div>`;
  h+=`<div class="hl-l">命卦：${mingGua}、${bai}、${si}命　此宅：${zuoGua}宅（${shan}）与命主福元<span class="${pei?'hl-ji':'hl-xiong'}">${pei?'相配':'不相配'}</span>，${pei?'吉利':'宜请先生复核'}</div>`;
  h+=`</div>`;
  h+=`<div class="hl-sec"><div class="hl-h">二、太岁曜煞与方位</div>`;
  h+=`<div class="hl-l">本命太岁在 ${taishou}　${suipo}方及${taishou}位不可坐！</div>`;
  h+=`<div class="hl-l">${zuoGua}宅曜煞：${zuoGua==='坎'?'辰、卯、巳':'以先生所传口诀为准'}，忌开门及宅外形煞！</div>`;
  h+=`<div class="hl-l">宅坐分金：${hlShanName(shan)}（${zuoGua}卦）　所选：${jin||'—'}</div>`;
  h+=`</div>`;
  h+=`<div class="hl-sec"><div class="hl-h">三、吉神方位</div>`;
  h+=`<div class="hl-l">命主财神位：${cai||'以先生复核'}　文昌位：${wen||'以先生复核'}　年桃花：${peach||'—'}　日桃花：${dPeach||'—'}　驿马位：${ma||'—'}</div>`;
  h+=`<div class="hl-l">适宜居住楼层末位数：${'按命卦五行与楼层相生比和，由先生复核定夺'}</div>`;
  h+=`</div>`;
  h+=`<div class="hl-sec"><div class="hl-h">四、坐山分金断</div>${jinDuan||'<div class="hl-l">以实际山向分金为准，先生复核。</div>'}</div>`;
  h+=`<div class="hl-sec"><div class="hl-h">五、门 · 主 · 灶 配卦（${zuoGua}宅）</div>`;
  h+=`<div class="hl-l">大门（门位）：${men}方 —— ${mk(men)}</div>`;
  h+=`<div class="hl-l">主卧（主）：${zhu}方 —— ${mk(zhu)}</div>`;
  h+=`<div class="hl-l">灶位：${zao}方 —— ${mk(zao)}</div>`;
  if(zuoGua==='坎'){ h+=`<div class="hl-l" style="margin-top:6px">坎门门主灶细断：${HL_KAN_MEN[HL_GUA_BY_DIR[zao]]||HL_KAN_MEN['坎']}</div>`; }
  h+=`<div class="hl-note">注：“门”指宅大门，“主”指主卧房或高大楼房，“灶”指厨房位置。</div></div>`;
  h+=`<div class="hl-sec"><div class="hl-h">六、${y}年（${yGZ}）流年凶煞方位</div>`;
  h+=`<div class="hl-l">值年九星：${baiName}</div>`;
  h+=`<div class="hl-l">三煞：${sansha||'—'}（极凶）；门口犯流年三煞，主家人容易受伤及多病。化解：择吉日在此方位摆放三个瑞兽麒麟，转祸为祥。</div>`;
  h+=`<div class="hl-l">五黄：${wuHuang}（极凶）；五黄到方留意眼部疾患、心脏问题及血光、金属所伤；五黄到门破财多病，五黄到灶家人多病、子女学业退步。化解：择吉日在五黄所到方位摆放一对铜貔貅。</div>`;
  h+=`<div class="hl-l">太岁：${taishou}（极凶）；太岁飞到大门，当年易招惹是非、官灾。化解：择吉日在大门上挂一个八卦。</div>`;
  h+=`<div class="hl-l">岁破：${suipo}（极凶）；宜静不宜动，由先生复核制化。</div>`;
  h+=`<div class="hl-l">二黑：${erHei}；此年注意头部、脑中风之疾病。化解：择吉日在此方位摆放五帝钱、铜风铃、摆动的时钟。</div>`;
  h+=`</div>`;
  h+=`<div class="hl-sec"><div class="hl-h">七、河洛神数断（一至九）</div>`+Object.values(HL_SHENG).map(t=>`<div class="hl-l">${t}</div>`).join('')+`</div>`;
  h+=`<div class="hl-sec"><div class="hl-h">八、赖布衣九星水法断</div>`+Object.values(HL_LAI).map(t=>`<div class="hl-l">${t}</div>`).join('')+`</div>`;
  h+=`<div class="hl-sec"><div class="hl-h">附：河洛星盘七层说明</div>
    <div class="hl-l">第一层为坐山。</div>
    <div class="hl-l">第二层为洛书数，用来推算龙穴砂水之吉凶。</div>
    <div class="hl-l">第三层后天八卦，用来推算阳宅的开门放水、收纳星峰。</div>
    <div class="hl-l">第四层为二十四山，立向，定龙穴砂水的字位。</div>
    <div class="hl-l">第五层为室内布局的河洛神数，用于鉴定阳宅开门放水的吉凶。</div>
    <div class="hl-l">第六层神数，主要看室外的水法，如公路、流水。</div>
    <div class="hl-l">第七层神数，用于鉴定室外前后左右的大楼星峰所应的二十四山方位，用所得洛书数断吉凶。</div>
  </div>`;
  h+=`<div class="hl-sec"><div class="hl-h">附注</div>`+HL_NOTE.map(t=>`<div class="hl-l">${t}</div>`).join('')+`</div>`;
  h+=`<div class="hl-note">民俗传统资料，仅供文化研究与参考；阳宅布局、分金放水仍需结合实际山向并请专业先生复核。　舒清东</div>`;
  document.getElementById('hlOut').innerHTML=h;
}
function hlReset(){ ['hlName','hlBorn'].forEach(id=>document.getElementById(id).value=''); document.getElementById('hlOut').innerHTML=''; }
hlInit();
document.getElementById('hlShan').addEventListener('change',hlFillJin);
document.getElementById('hlRun').onclick=hlRun;
document.getElementById('hlReset').onclick=hlReset;
window.hlRun=hlRun; window.hlReset=hlReset; window.hlFillJin=hlFillJin; window.hlInit=hlInit;
window.__HLFEN=HL_FENJIN;
})();
function esExtractGZ(text){return (text.match(/[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/g)||[]);}
function esCalcKeyun(block,yearStem,pillars){
 const text=block.replace(/已/g,'己');
 const group=(yearStem==='甲'||yearStem==='己')?'甲己':(yearStem==='乙'||yearStem==='庚')?'乙庚':(yearStem==='丙'||yearStem==='辛')?'丙辛':(yearStem==='丁'||yearStem==='壬')?'丁壬':'戊癸';
 const lines=text.split('\n').map(x=>x.trim()).filter(x=>x.includes(group+'年')||x.includes(group+'：')||x.includes(group+':'));
 const source=lines.join(' ');
 const yunM=source.match(/山运为[^，。；]*?([金木水火土])/);
 const keM=source.match(/纳音([金木水火土])克/);
 if(!yunM||!keM)return {hits:[],source:source||'未解析到克山运规则'};
 const ke=keM[1], labels={year:'年柱',month:'月柱',day:'日柱',hour:'时柱'};
 const hits=[];
 ['year','month','day','hour'].forEach(n=>{
  const gz=pillars[n], ny=esNayin(gz);
  if(ny&&ny.includes(ke))hits.push(`${labels[n]} ${gz}（${ny}）`);
 });
 return {hits,yun:yunM[1],ke,source};
}
function esParseDayHour(block){
 const day=[],hour=[];
 esCalcSentences(block).forEach(sentence=>{
  if(!sentence.includes('日'))return;
  const all=esExtractGZ(sentence);
  if(/日\s*[（(]\s*时\s*[)）]/.test(sentence)){
   day.push(...all); hour.push(...all); return;
  }
  const idx=sentence.indexOf('日');
  const before=sentence.slice(0,idx), after=sentence.slice(idx);
  day.push(...esExtractGZ(before));
  if(after.includes('时'))hour.push(...esExtractGZ(after));
 });
 return {day:[...new Set(day)],hour:[...new Set(hour)]};
}
function esDayHourHits(pillars,tokens){
 const labels={day:'日柱',hour:'时柱'};
 return ['day','hour'].filter(n=>tokens.includes(pillars[n])).map(n=>`${labels[n]} ${pillars[n]}`);
}

function esRunCalc(){
 const date=es$('esCalcDate').value, hour=es$('esCalcHour').value, sid=es$('esCalcMountain').value, fj=es$('esCalcFenjin').value;
 const box=es$('esCalcResult');
 if(!date||!hour||!sid){box.innerHTML='<div class="es-empty">请选择日期、时辰和坐山。</div>';return;}
 const pillars=esCalcPillars(date,hour);
 if(!pillars){box.innerHTML='<div class="es-empty">该日期不在当前 2026—2100 年数据范围内。</div>';return;}
 const sec=ES_SECTIONS.find(x=>x.id===sid);
 const keyunAll=esCalcBlock(sec.text,'1.克山运','2.冲山');
 const chongAll=esCalcBlock(sec.text,'2.冲山','3.山家三煞');
 const shaAll=esCalcBlock(sec.text,'3.山家三煞','4.阴府');
 const yinAll=esCalcBlock(sec.text,'4.阴府','5.');
 const shanfangAll=esCalcBlock(sec.text,'5.山方煞','6.星曜煞');
 const xingyaoAll=esCalcBlock(sec.text,'6.星曜煞','7.冲丁煞');
 const dingAll=esCalcBlock(sec.text,'7.冲丁煞','8.弓箭煞');
 const chongS=esCalcPickSentences(esCalcSentences(chongAll),fj);
 const shaS=esCalcPickSentences(esCalcSentences(shaAll),fj);
 const dingS=esCalcPickSentences(esCalcSentences(dingAll),fj);
 const chongChars=esCalcBranchesFromChong(chongS);
 const triples=esCalcTriples(shaS);
 const shaChars=[...new Set(triples.join('').split(''))];
 const dingTokens=esCalcGanzhiTokens(dingS);
 const yinPairs=esCalcYinPairs(yinAll);
 const keyun=esCalcKeyun(keyunAll,pillars.year[0],pillars);
 const shanfang=esParseDayHour(shanfangAll);
 const xingyao=esParseDayHour(xingyaoAll);
 const chongHits=esCalcHitPillars(pillars,chongChars,'stembranch');
 const shaHits=esCalcHitPillars(pillars,shaChars,'branch');
 const dingHits=esDayHourHits(pillars,dingTokens);
 const sfDayHits=esDayHourHits(pillars,shanfang.day);
 const sfHourHits=esDayHourHits(pillars,shanfang.hour);
 const xyHits=esDayHourHits(pillars,[...new Set([...xingyao.day,...xingyao.hour])]);
 const stems=[pillars.year[0],pillars.month[0],pillars.day[0],pillars.hour[0]];
 const yinRows=yinPairs.map(pair=>{
  const hasA=stems.includes(pair.a), hasB=stems.includes(pair.b);
  let level='ok', title='未现该组双干/单干', detail='四柱天干未见 '+pair.a+pair.b+' 组合。';
  if(hasA&&hasB){level='bad';title=`${pair.a}${pair.b}双干全`;detail=`${pair.type}：原文称双干全忌；${pair.single}。`;}
  else if(hasA||hasB){
   const one=hasA?pair.a:pair.b;
   if(pair.single.includes('亦忌')){level='bad';title=`单见${one}（${pair.type}）`;detail=pair.single+'；需结合制化与专业复核。';}
   else if(pair.single.includes('权用')){level='warn';title=`单见${one}（${pair.type}）`;detail=pair.single+'；不可直接当作可用。';}
   else {level='warn';title=`单见${one}（${pair.type}）`;detail=pair.single+'；需结合制化与专业复核。';}
  }
  return {level,title,detail,source:pair.text};
 });
 const badYin=yinRows.filter(x=>x.level==='bad');
 const warnYin=yinRows.filter(x=>x.level==='warn');
 const hardHits=[...new Set([...shaHits,...chongHits,...dingHits,...keyun.hits,...xyHits,...sfDayHits])];
 const warnHits=[...new Set(sfHourHits)];
 const badCount=hardHits.length+badYin.length;
 const warnCount=warnHits.length+warnYin.length;
 let summaryClass='ok', summaryText='按本计算器规则，未检出三煞、冲山、冲丁、克山运、山方日煞、星曜煞或阴府双干全。仍需结合分金、制化、山运及其他神煞综合判断。';
 if(badCount){summaryClass='bad';summaryText=`检出 ${badCount} 项原文高风险匹配：${hardHits.join('、')}${badYin.map(x=>x.title).join('、')}。不宜直接取用，须专业复核。`;}
 else if(warnCount){summaryClass='warn';summaryText=`未检出硬性凶煞，但有 ${warnCount} 项时辰小忌、阴府单干或需制化情形；原文多为“有制权用”，不能直接判定可用。`;}
 const card=(level,title,hits,source,extra)=>`<div class="es-card ${level}"><h4>${title}</h4>${hits.length?hits.map(x=>`<div class="hit">${x}</div>`).join(''):'<div class="sub">未检出。</div>'}${extra||''}${source?`<div class="es-source">${esEsc(source)}</div>`:''}</div>`;
 const sfExtra=(sfDayHits.length||sfHourHits.length)?`<div class="sub">${sfDayHits.length?'日煞：忌；':'日煞：未犯。'} ${sfHourHits.length?'时煞：小忌。':'时煞：未犯。'}</div>`:'';
 box.innerHTML=`
  <div class="es-pillars">
   <span class="es-pillar">年柱<b>${pillars.year}</b></span>
   <span class="es-pillar">月柱<b>${pillars.month||'待节气'}</b></span>
   <span class="es-pillar">日柱<b>${pillars.day}</b></span>
   <span class="es-pillar">时柱<b>${pillars.hour}</b></span>
  </div>
  <div class="es-summary ${summaryClass}">${summaryText}</div>
  <div class="es-result-grid">
   ${card(shaHits.length?'bad':'ok','山家三煞',shaHits,shaS.join(' '))}
   ${card(chongHits.length?'bad':'ok','冲山',chongHits,chongS.join(' '))}
   ${card(dingHits.length?'bad':'ok','冲丁煞',dingHits,dingS.join(' '))}
   ${card(keyun.hits.length?'bad':'ok','克山运',keyun.hits,keyun.source)}
   ${card(sfDayHits.length?'bad':sfHourHits.length?'warn':'ok','山方煞',[...sfDayHits,...sfHourHits],shanfangAll,sfExtra)}
   ${card(xyHits.length?'bad':'ok','星曜煞',xyHits,xingyaoAll)}
   <div class="es-card ${badYin.length?'bad':warnYin.length?'warn':'ok'}">
     <h4>阴府</h4>
     ${yinRows.map(x=>`<div class="${x.level==='bad'?'hit':'sub'}">${x.title}：${esEsc(x.detail)}</div>`).join('')}
     <div class="es-source">${esEsc(yinAll.slice(0,500))}</div>
   </div>
  </div>`;
}
function esInitCalc(){
 const date=es$('esCalcDate'), hour=es$('esCalcHour'), mountain=es$('esCalcMountain'), fj=es$('esCalcFenjin');
 if(!date||!hour||!mountain)return;
 date.value=bookDate(hlDate);
 hour.innerHTML=ES_HOURS.map(([z,t])=>`<option value="${z}">${z}时 ${t}</option>`).join('');
 mountain.innerHTML=ES_SECTIONS.filter(x=>x.id!=='intro').map(x=>`<option value="${x.id}">${x.name}</option>`).join('');
 function fillFenjin(){
  const sec=ES_SECTIONS.find(x=>x.id===mountain.value);
  const labels=[...sec.text.matchAll(/兼([^兼。；\n]+?)分金/g)].map(m=>m[1]);
  fj.innerHTML='<option value="all">全部兼向 / 含兼针</option>'+[...new Set(labels)].map(x=>`<option value="${x}">兼${x}分金</option>`).join('');
 }
 mountain.onchange=fillFenjin; fillFenjin();
 es$('esCalcBtn').onclick=esRunCalc;
 date.onchange=()=>{if(date.value)esRunCalc();};
 hour.onchange=esRunCalc; fj.onchange=esRunCalc;
 const hlBtn=es$('hlToEs');
 if(hlBtn)hlBtn.onclick=()=>{
  if(byDate[hlDate]==null){toast('二十四山校验仅支持 2026—2100 年');return;}date.value=hlDate;
  document.querySelector('[data-v="ershan"]').click();
  setTimeout(esRunCalc,30);
 };
}

function esInit(){
 if(esInited)return; esInited=true;
 esInitCalc();
 es$('esSearchBtn').onclick=esSearch;
 es$('esQ').addEventListener('keydown',e=>{if(e.key==='Enter')esSearch();});
 es$('esPrintBtn').onclick=()=>window.print();
 es$('esChips').querySelectorAll('.es-chip').forEach(c=>c.onclick=()=>{
   es$('esChips').querySelectorAll('.es-chip').forEach(x=>x.classList.remove('on'));
   c.classList.add('on'); es$('esQ').value=c.dataset.k; esSearch();
 });
 esRender();
}
esInit();


(function(){
 /* Desktop navigation is bound after the book loads. */
})();


































/* ===== 六十仙命年份查询 ===== */
const XM_SOURCE_DATA=[{"name":"甲子","years":"1924—1984","nayin":"海中金","yi":"巽、坤、酉、戌、乾五山","fenjin":["丑山，丁丑水分金，与仙命相生扶，珠宝吉穴。","艮山，辛丑土分金，与仙命相生扶，珠宝吉穴。","艮山，丁丑水分金，与仙命相生扶，富贵吉穴。","寅山，庚寅木分金，仙命克分金，主得财，富贵穴。","辰山，丙辰土分金，与仙命相生扶，珠宝吉穴。","辰山，庚辰土分金，与仙命相比和，富贵穴。","巽山，丙辰土分金，与仙命相生扶，富贵穴。","酉山，辛酉木，仙命克分金，主得财，富贵穴。","坤山，辛未土分金，与仙命相生扶，珠宝吉穴。","戌山，丙戌土分金，与仙命相生扶，珠宝吉穴。","乾山，庚戌金分金，与仙命相生扶，珠宝吉穴。"],"ji":["命坐子山，埋儿煞大凶勿用。","命刑卯山，制化可用。","命冲午山，大凶勿用。","命害未山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空寅山、戌山!","丧坑癸山，凶葬最忌，吉葬可用。","丧窟壬山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、辰山，凶葬大凶，吉葬权用。"]},{"name":"乙丑","years":"1925—1985","nayin":"海中金","yi":"巽、庚、辛四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","巽山，庚辰金，分金与仙命相比和，珠宝穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。（化命忌山）","庚山，庚申木，仙命克分金，主得财，珠宝穴。","酉山，辛酉木，仙命克分金，主得财，珠宝穴。","辛山，辛酉木，仙命克分金，主得财，珠宝穴。","乾山，庚戌金，分金与仙命相比和，珠宝穴。","亥山，丁亥土，分金与仙命相生，珠宝穴。","亥山，辛亥金，分金与仙命相比和，富贵穴。"],"ji":["命坐丑山，埋儿煞大凶勿用。","命刑未山、戌山，制化可用。","命冲未山，大凶勿用。","命害午山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空亥山、卯山!","丧坑艮山，凶葬最忌，吉葬可用。","丧窟癸山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山、酉山，凶葬大凶，吉葬权用。"]},{"name":"丙寅","years":"1926—1986","nayin":"炉中火","yi":"卯、乙、辰、丁、乾五山","fenjin":["卯山，丁卯火，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，仙命克分金，主得财，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","巽山，庚辰金，仙命克分金，主得财，珠宝穴。","丙山，丁巳土，分金与仙命相生扶，富贵穴。","丙山，辛巳金，仙命克分金，主得财，珠宝穴。","酉山，丁酉火，分金与仙命相比和，珠宝穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。"],"ji":["命坐寅山，埋儿煞大凶勿用。","命刑申山、巳山，制化可用。","命冲申山，大凶勿用。","命害巳山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空申山、子山!","丧坑甲山，凶葬最忌，吉葬可用。","丧窟艮山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山午山、戌山，凶葬大凶，吉葬权用。"]},{"name":"丁卯","years":"1927—1987","nayin":"炉中火","yi":"丑、艮、坤、乾四山","fenjin":["艮山，辛丑土，分金与仙命相生扶，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，仙命克分金，主得财，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","巽山，庚辰金，仙命克分金，主得财。","巳山，丁巳土，分金与仙命相生扶，珠宝穴。","乾山，庚戌金，仙命克分金，主得财，珠宝穴。"],"ji":["命坐卯山，埋儿煞大凶勿用。","命刑子山，制化可用。","命冲酉山，大凶勿用。","命害辰山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空酉山、丑山!","丧坑乙山，凶葬最忌，吉葬可用。","丧窟甲山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山、未山，凶葬大凶，吉葬权用。"]},{"name":"戊辰","years":"1928—1988","nayin":"大林木","yi":"癸、申二山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","癸山，丙子水，分金与仙命相生扶，富贵穴。","癸山，庚子土，仙命克分金，主得财，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","艮山，辛丑土，仙命克分金，主得财，珠宝穴。","寅山，丙寅火，分金与仙命相生扶，珠宝穴。","寅山，庚寅木，分金与仙命相比和，富贵穴。","坤山，辛未土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐辰山，埋儿煞大凶勿用。","命刑辰山，制化可用。","命冲戌山，大凶勿用。","命害卯山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空","丧坑巽山，凶葬最忌，吉葬可用。","丧窟乙山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、子山，凶葬大凶，吉葬权用。"]},{"name":"己巳","years":"1929—1989","nayin":"大林木","yi":"艮、丁、末、坤四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，珠宝穴。","午山，丙午水，分金与仙命相生扶，富贵穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。","坤山，辛亥土，仙命克分金，主得财，珠宝穴。","戌山，丙戌土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐巳山，埋儿煞大凶勿用。","命刑寅山、申山，制化可用。","命冲亥山，大凶勿用。","命害申山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空","丧坑丙山，凶葬最忌，吉葬可用。","丧窟巽山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山酉山、丑山，凶葬大凶，吉葬权用。"]},{"name":"庚午","years":"1920—1990","nayin":"路旁土","yi":"辰、乾三山","fenjin":["艮山，辛丑土，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相比和，珠宝穴。","辰山，庚辰金，分金与仙命相生扶，富贵穴。","未山，丁未水，仙命克分金，主得财，珠宝穴。","坤山，辛未土，分金与仙命相比和，珠宝穴。（化命忌山）","申山，丙申火，分金与仙命相生扶，珠宝穴。","酉山，丁酉火，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相比和，珠宝穴。"],"ji":["命坐午山，埋儿煞大凶勿用。","命刑午山，制化可用。","命冲子山，大凶勿用。","命害丑山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空辰山、申山!","丧坑丁山，凶葬最忌，吉葬可用。","丧窟丙山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、戌山，凶葬大凶，吉葬权用。"]},{"name":"辛未","years":"1931—1991","nayin":"路旁土","yi":"壬、癸、艮、乾四山","fenjin":["子山，丙子水，仙命克分金，主得财，珠宝穴。","艮山，辛丑土，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相比和，珠宝穴。","辰山，庚辰金，分金与仙命相生扶，富贵穴。","巳山，丁巳土，分金与仙命相比和，珠宝穴。","午山，丙午水，仙命克分金，主得财，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。","亥山，丁亥土，分金与仙命相比和，珠宝穴。","亥山，辛亥金，分金与仙命相生扶，富贵穴。"],"ji":["命坐未山，埋儿煞大凶勿用。","命刑丑山、戌山，制化可用。","命冲丑山，大凶勿用。","命害子山，纳音五行相生可用。","命退巽山，月令旺相，三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空巳山，酉山。","丧坑寅山，凶葬最忌，吉葬可用。","丧窟丁山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山，卯山，凶葬大凶，吉葬权用。"]},{"name":"壬申","years":"1932—1992","nayin":"剑锋金","yi":"壬、癸、巽、酉、辛、戌、乾七山","fenjin":["壬山，辛亥金，分金与仙命相比和，珠宝穴。","子山，丙子水，分金与仙命相生扶，珠宝穴。","癸山，丙子水，分金与仙命相生扶，富贵穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，分金与仙命相比和，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","酉山，辛酉木，仙命克分金，主得财，富贵穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。","乾山，庚戌金，分金与仙命相比和，珠宝穴。"],"ji":["命坐申山，埋儿煞大凶勿用。","命刑寅山，巳山，制化可用。","命冲寅山，大凶勿用。","命害亥山，纳音五行相生可用。","命退艮山，月令旺相，三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空寅山，午山。","丧坑庚山，凶葬最忌，吉葬可用。","丧窟坤山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山子山，辰山，凶葬大凶，吉葬权用。"]},{"name":"癸酉","years":"1933—1993","nayin":"剑锋金","yi":"艮、巽、未、坤四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","巽山，庚辰金，分金与仙命相比和，珠宝穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。","乾山，庚戌金，分金与仙命相比和，珠宝穴。","亥山，丁亥土，分金与仙命相生扶，珠宝穴。","亥山，辛亥金，分金与仙命相比和，富贵穴。"],"ji":["命坐酉山，埋儿煞大凶勿用。","命刑酉山，制化可用。","命冲卯山，大凶勿用。","命害戌山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空未山，卯山。","丧坑辛山，凶葬最忌，吉葬可用。","丧窟庚山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山，丑山，凶葬大凶，吉葬权用。"]},{"name":"甲戌","years":"1934—1994","nayin":"山头火","yi":"艮、甲、卯、乙、巽、丙、丁七山","fenjin":["艮山，辛丑土，分金与仙命相生扶，珠宝吉穴。","寅山，丙寅火，分金和仙命比和，珠宝穴。","寅山，庚寅木，分金和仙命相生扶，富贵穴。","卯山，丁卯火，分金和仙命比和，珠宝穴。","巽山，庚辰金，仙命克分金，主得财，珠宝穴。","丙山，丁巳土，分金和仙命相生扶，富贵穴。","丙山，辛巳金，仙命克分金，主得财，珠宝穴。","丁山，庚午土，分金和仙命相生扶，珠宝穴。","坤山，辛未土，分金和仙命相生扶，珠宝穴。","申山，丙申火，分金和仙命相比和，珠宝穴。","酉山，丁酉火，分金和仙命相比和，珠宝穴。","酉山，辛酉木，分金和仙命相生扶，富贵穴。"],"ji":["命坐戌山，埋儿煞大凶勿用。","命刑丑山、未山，制化可用。","命冲辰山，大凶勿用。","命害酉山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空","丧坑乾山，凶葬最忌，吉葬可用。","丧窟辛山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、午山，凶葬大凶，吉葬权用。"]},{"name":"乙亥","years":"1935—1995","nayin":"山头火","yi":"丑、艮、甲、乙、坤五山","fenjin":["艮山，辛丑土，分金与仙命相生扶，珠宝穴。","甲山，庚寅木，分金与仙命相生扶，珠宝穴。","卯山，丁卯火，分金与仙命相比和，珠宝穴。","乙山，丁卯火，分金与仙命相比和，富贵穴。","乙山，辛卯木，分金与仙命相生扶，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，仙命克分金，主得财，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","申山，丙申火，分金与仙命相比和，珠宝穴。"],"ji":["命坐亥山，埋儿煞大凶勿用。","命刑亥山，制化可用。","命冲巳山，大凶勿用。","命害申山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空","丧坑壬山，凶葬最忌，吉葬可用。","丧窟乾山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山卯山、未山，凶葬大凶，吉葬权用。"]},{"name":"丙子","years":"1936—1996","nayin":"涧下水","yi":"庚、酉、辛、乾五山","fenjin":["寅山，丙寅火，仙命克分金，主得财，珠宝穴。","寅山，庚寅木，分金与仙命相生扶，珠宝穴。","申山，丙申火，仙命克分金，主得财，珠宝穴。","酉山，丁酉火，仙命克分金，主得财，珠宝穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。"],"ji":["命坐子山，埋儿煞大凶勿用。","命刑卯山，制化可用。","命冲午山，大凶勿用。","命害未山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空戌山、寅山!","丧坑癸山，凶葬最忌，吉葬可用。","丧窟壬山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、辰山，凶葬大凶，吉葬权用。"]},{"name":"丁丑","years":"1937—1997","nayin":"涧下水","yi":"巽、丙、丁、庚、辛五山","fenjin":["子山，丙子水，分金与仙命相比和，珠宝穴。","巽山，庚辰金，分金与仙命相生扶，珠宝穴。","午山，丙午水，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。","庚山，丙申火，仙命克分金，主得财，富贵穴。","庚山，庚申木，分金与仙命相生扶，珠宝穴。","辛山，丁酉火，仙命克分金，主得财，富贵穴。"],"ji":["命坐丑山，埋儿煞大凶勿用。","命刑未山、戌山，制化可用。","命冲未山，大凶勿用。","命害午山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空亥山、卯山!","丧坑艮山，凶葬最忌，吉葬可用。","丧窟癸山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山、酉山，凶葬大凶，吉葬权用。"]},{"name":"戊寅","years":"1938—1998","nayin":"城头土","yi":"辰、丙、丁三山","fenjin":["辰山，丙辰土，分金与仙命相比和，珠宝穴。","丙山，辛巳金，分金与仙命相生扶，珠宝穴。","午山，丙午水，仙命克分金，主得财，珠宝穴。","丁山，丙午水，仙命克分金，主得财，富贵穴。","丁山，庚午土，分金与仙命相比和，珠宝穴。","酉山，丁酉火，分金与仙命相生扶，珠宝穴。","未山，丁未水，仙命克分金，主得财，珠宝穴。","戌山，丙戌土，分金与仙命相比和，珠宝穴。"],"ji":["命坐寅山，埋儿煞大凶勿用。","命刑申山、巳山，制化可用。","命冲申山，大凶勿用。","命害巳山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空申山、子山!","丧坑甲山，凶葬最忌，吉葬可用。","丧窟艮山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山午山、戌山，凶葬大凶，吉葬权用。"]},{"name":"己卯","years":"1939—1999","nayin":"城头土","yi":"壬、癸、丑、艮、坤、乾六山；清洁吉祥","fenjin":["子山，丙子水，犯命刑，仙命克分金，主得财，从权取用。","丑山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，丁丑水，仙命克分金，主得财，富贵穴。","艮山，辛丑土，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相比和，珠宝穴。","辰山，庚辰金，分金与仙命相生扶，富贵穴。","巳山，丁巳土，分金与仙命相比和，珠宝穴。","午山，丙午水，仙命克分金，主得财，珠宝穴。","未山，丁未水，仙命克分金，主得财，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。","亥山，丁亥土，分金与仙命相比和，珠宝穴。","亥山，辛亥金，分金与仙命相生扶，富贵穴。"],"ji":["命坐卯山，埋儿煞大凶勿用。","命刑子山，制化可用。","命冲酉山，大凶勿用。","命害辰山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空丑山、酉山!","丧坑乙山，凶葬最忌，吉葬可用。","丧窟甲山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山、未山，凶葬大凶，吉葬权用。"]},{"name":"庚辰","years":"1940—2000","nayin":"白腊金","yi":"壬、庚、酉、辛、乾五山","fenjin":["壬山，辛亥金，分金与仙命相比和，珠宝穴。","子山，丙子水，分金与仙命相生扶，珠宝穴。","癸山，丙子水，分金与仙命相生扶，富贵穴。","癸山，庚子土，分金与仙命相生扶，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","艮山，辛丑土，分金与仙命相生扶，珠宝穴。","寅山，庚寅木，仙命克分金，主得财，富贵穴。","酉山，辛酉木，仙命克分金，主得财，富贵穴。","乾山，庚戌金，分金与仙命相比和，珠宝穴。"],"ji":["命坐辰山，埋儿煞大凶勿用。","命刑辰山，制化可用。","命冲戌山，大凶勿用。","命害卯山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空","丧坑丙山，凶葬最忌，吉葬可用。","丧窟巽山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山，子山，凶葬大凶，吉葬权用。"]},{"name":"辛巳","years":"1941—2001","nayin":"白腊金","yi":"艮、未、坤、庚、辛五山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","庚山，庚申木，仙命克分金，主得财，珠宝穴。","酉山，辛酉木，仙命克分金，主得财，富贵穴。","辛山，辛酉木，仙命克分金，主得财，珠宝穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。"],"ji":["命坐巳山，埋儿煞大凶勿用。","命刑寅山、申山，制化可用。","命冲亥山，大凶勿用。","命害寅山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空","丧坑丙山，凶葬最忌，吉葬可用。","丧窟巽山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山酉山、丑山，凶葬大凶，吉葬权用。"]},{"name":"壬午","years":"1942—2002","nayin":"杨柳木","yi":"艮、卯、辰、巽四山","fenjin":["艮山，辛丑土，仙命克分金，主得财，珠宝穴。","寅山，丙寅火，分金与仙命相生扶，珠宝穴。","寅山，庚寅木，分金与仙命相比和，富贵穴。","卯山，丁卯火，分金与仙命相生扶，珠宝穴。","辰山，丙辰土，仙命克分金，主得财，珠宝穴。","巽山，丙辰土，仙命克分金，主得财，富贵穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。","坤山，辛未土，仙命克分金，主得财，珠宝穴。","戌山，丙戌土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐午山，埋儿煞大凶勿用。","命刑午山，制化可用。","命冲子山，大凶勿用。","命害丑山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空辰山，申山。","丧坑丁山，凶葬最忌，吉葬可用。","丧窟丙山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、戌山，凶葬大凶，吉葬权用。"]},{"name":"癸未","years":"1943—2003","nayin":"杨柳木","yi":"癸、艮、甲、乙四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","艮山，辛丑土，仙命克分金，主得财，珠宝穴。","甲山，庚寅木，分金与仙命相比和，珠宝穴。","卯山，丁卯火，分金与仙命相生扶，珠宝穴。","乙山，丁卯火，分金与仙命相生扶，富贵穴。","乙山，辛卯木，分金与仙命相比和，珠宝穴。","辰山，丙辰土，仙命克分金，主得财，珠宝穴。","巽山，丙辰土，仙命克分金，主得财，富贵穴。","巳山，丁巳土，仙命克分金，主得财，珠宝穴。","午山，丙午水，分金与仙命相生扶，珠宝穴。","亥山，丁亥土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐未山，埋儿煞大凶勿用。","命刑戌山，丑山，制化可用。","命冲丑山，大凶勿用。","命退巽山，月令旺相、三合扶补有气可用。","命害子山，纳音五行相生可用。","官符寅山，阳贵赦化可用。","旬空巳山，酉山。","丧坑寅山，凶葬最忌，吉葬可用。","丧窟丁山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山，卯山，凶葬大凶，吉葬权用。"]},{"name":"甲申","years":"1944—2004","nayin":"泉中水","yi":"","fenjin":["子山，丙子水，分金和仙命相比和，珠宝穴。","癸山，丙子水，分金和仙命相比和，富贵穴。","卯山，丁卯火，仙命克分金，主得财，珠宝穴。","酉山，丁酉火，仙命克分金，主得财，珠宝穴。","乾山，庚戌金，仙命克分金，主得财，珠宝穴。","壬、癸、巽、酉、乾五山，清洁吉祥"],"ji":["命坐申山，埋儿煞大凶勿用。","命刑寅山、巳山，制化可用。","命冲寅山，大凶勿用。","命害亥山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空寅山、午山!","丧坑庚山，凶葬最忌，吉葬可用。","丧窟坤山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山子山、辰山，凶葬大凶，吉葬权用。"]},{"name":"乙酉","years":"1945—2005","nayin":"泉中水","yi":"巽、丙、午、丁四山","fenjin":["子山，丙子水，分金与仙命相比和，珠宝穴。","巽山，庚辰金，分金与仙命相生扶，珠宝穴。","午山，丙午水，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。","亥山，辛亥金，分金与仙命相生扶，富贵穴。"],"ji":["命坐酉山，埋儿煞大凶勿用。","命刑酉山，制化可用。","命冲卯山，大凶勿用。","命害戌山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空未山、卯山!","丧坑辛山，凶葬最忌，吉葬可用。","丧窟庚山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山、丑山，凶葬大凶，吉葬权用。"]},{"name":"丙戌","years":"1946—2006","nayin":"屋上土","yi":"艮、丁二山","fenjin":["艮山，辛丑土，分金与仙命相比和，珠宝穴。","丙山，丁巳土，分金与仙命相比和，富贵穴。","丙山，辛巳金，分金与仙命相生扶，珠宝穴。","午山，丙午水，仙命克分金，主得财，珠宝穴。","丁山，丙午水，仙命克分金，主得财，富贵穴。","丁山，庚午土，分金与仙命相比和，珠宝穴。","坤山，辛未土，分金与仙命相比和，珠宝穴。","申山，丙申火，分金与仙命相生扶，珠宝穴。"],"ji":["命坐戌山，埋儿煞大凶勿用。","命刑丑山、未山，制化可用。","命冲辰山，大凶勿用。","命害酉山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空","丧坑乾山，凶葬最忌，吉葬可用。","丧窟辛山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、午山，凶葬大凶，吉葬权用。"]},{"name":"丁亥","years":"1947—2007","nayin":"屋上土","yi":"子、癸、丑、艮、坤五山","fenjin":["子山，丙子水，仙命克分金，主得财，珠宝穴。","丑山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，丁丑水，仙命克分金，主得财，富贵穴。","艮山，辛丑土，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相比和，珠宝穴。","辰山，庚辰金，分金与仙命相生扶，富贵穴。","午山，丙午水，仙命克分金，主得财，珠宝穴。","未山，丁未水，仙命克分金，主得财，珠宝穴。"],"ji":["命坐亥山，埋儿煞大凶勿用。","命刑亥山，制化可用。","命冲巳山，大凶勿用。","命害申山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空","丧坑壬山，凶葬最忌，吉葬可用。","丧窟乾山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山卯山、未山，凶葬大凶，吉葬权用。"]},{"name":"戊子","years":"1948—2008","nayin":"霹雳火","yi":"","fenjin":["艮山，辛丑土，分金与仙命相生扶，珠宝穴。","寅山，丙寅火，分金与仙命相比和，珠宝穴。","寅山，庚寅木，分金与仙命相生扶，富贵穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，仙命克分金，主得财，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","酉山，丁酉火，分金与仙命相比和，珠宝穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","申山，丙申火，分金与仙命相比和，珠宝穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。","巽、坤、庚、酉、辛、戌、六山，清洁吉祥。"],"ji":["命坐子山，埋儿煞大凶勿用。","命刑卯山，制化可用。","命冲午山，大凶勿用。","命害未山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空戌山、寅山!","丧坑癸山，凶葬最忌，吉葬可用。","丧窟壬山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、辰山，凶葬大凶，吉葬权用。"]},{"name":"己丑","years":"1949—2009","nayin":"霹雳火","yi":"巽、丙、丁、坤、辛五山","fenjin":["巽山，庚辰金，仙命克分金，主得财，珠宝穴。","巳山，丁巳土，分金与仙命相生扶，珠宝穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","庚山，丙申火，分金与仙命相比和，富贵穴。","庚山，庚申木，分金与仙命相生扶，珠宝穴。","酉山，丁酉火，分金与仙命相比和，富贵穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","辛山，丁酉火，分金与仙命相比和，富贵穴。","辛山，辛酉木，分金与仙命相生扶，珠宝穴。","乾山，庚戌金，仙命克分金，主得财，珠宝穴。"],"ji":["命坐丑山，埋儿煞大凶勿用。","命刑未山、戌山，制化可用。","命冲未山，大凶勿用。","命害午山，纳音五行相生可用。","命退乾山，月令旺相，三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空亥山，卯山。","丧坑艮山，凶葬最忌，吉葬可用。","丧窟癸山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山，酉山，凶葬大凶，吉葬权用。"]},{"name":"庚寅","years":"1950—2010","nayin":"松柏木","yi":"卯、乙、辰、巽、丙、丁六山","fenjin":["卯山，丁卯火，分金与仙命相）生扶，珠宝穴。","辰山，丙辰土，仙命克分金，主得财，珠宝穴。","巽山，丙辰土，仙命克分金，主得财，珠宝穴。","丙山，丁巳土，仙命克分金，主得财，富贵穴。","午山，丙午水，分金与仙命相生扶，珠宝穴。","丁山，丙午水，分金与仙命相生扶，富贵穴。","丁山，庚午土，仙命克分金，主得财，珠宝穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐寅山，埋儿煞大凶勿用。","命刑申山，巳山，制化可用。","命冲申山，大凶勿用。","命害巳山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空申山、子山!","丧坑甲山，凶葬最忌，吉葬可用。","丧窟艮山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山午山，戌山，凶葬大凶，吉葬权用。"]},{"name":"辛卯","years":"1951—2011","nayin":"松柏木","yi":"壬、癸、丑、艮、坤五山","fenjin":["丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","艮山，辛丑土，仙命克分金，主得财，珠宝穴。","辰山，辛丑土，仙命克分金，主得财，珠宝穴。","巽山，丙辰土，仙命克分金，主得财，富贵穴。","巳山，丁巳土，仙命克分金，主得财，珠宝穴。","午山，丙午水，分金与仙命相生扶，珠宝穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。","亥山，丁亥土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐卯山，埋儿煞大凶勿用。","命刑子山，制化可用。","命冲酉山，大凶勿用。","命害辰山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空酉山、丑山!","丧坑乙山，凶葬最忌，吉葬可用。","丧窟甲山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山、未山，凶葬大凶，吉葬权用。"]},{"name":"壬辰","years":"1952—2012","nayin":"长流水","yi":"壬、癸、庚、酉、辛、乾六山","fenjin":["壬山，辛亥金，分金与仙命相生扶，珠宝穴。","子山，丙子水，分金与仙命相比和，珠宝穴。","癸山，丙子水，分金与仙命相比和，富贵穴。","寅山，丙寅火，仙命克分金，主得财，珠宝穴。","卯山，丁卯火，仙命克分金，主得财，珠宝穴。","寅山，庚寅木，分金与仙命相生扶，富贵穴。","申山，丙申火，仙命克分金，主得财，珠宝穴。","酉山，丁酉火，仙命克分金，主得财，珠宝穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。"],"ji":["命坐辰山，埋儿煞大凶勿用。","命刑辰山，制化可用。","命冲戌山，大凶勿用。","命害卯山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空","丧坑巽山，凶葬最忌，吉葬可用。","丧窟乙山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山，子山，凶葬大凶，吉葬权用。"]},{"name":"癸巳","years":"1953—2013","nayin":"长流水","yi":"午、丁、庚、辛四山","fenjin":["子山，丙子水，分金与仙命相比和，珠宝穴。","午山，丙午水，分金与仙命相比和，珠宝穴。","庚山，丙申火，仙命克分金，主得财，富贵穴。","庚山，庚申木，分金与仙命相生扶，珠宝穴。","酉山，丁酉火，仙命克分金，主得财，珠宝穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","辛山，丁酉火，仙命克分金，主得财，珠宝穴。","辛山，辛酉木，分金与仙命相生扶，珠宝穴。"],"ji":["命坐巳山，埋儿煞大凶勿用。","命刑寅山，申山，制化可用。","命冲亥山，大凶勿用。","命害寅山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空","丧坑丙山，凶葬最忌，吉葬可用。","丧窟巽山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山酉山，丑山，凶葬大凶，吉葬权用。"]},{"name":"甲午","years":"1954—2014","nayin":"沙中金","yi":"艮、甲、卯、乙、辰、巽、乾七山","fenjin":["寅山，庚寅木，仙命克分金，主得财，富贵穴。","辰山，丙辰土，分金和仙命相生扶，珠宝穴。","辰山，庚辰金，分金和仙命比和，珠宝穴。","巽山，丙辰土，分金和仙命相生扶，富贵穴。","巽山，庚辰金，分金和仙命相比和，珠宝穴。","未山，丁未水，分金和仙命相生扶，珠宝穴。","坤山，辛未土，分金和仙命相生扶，珠宝穴。","戌山，丙戌土，分金和仙命相生扶，珠宝穴。"],"ji":["命坐午山，埋儿煞大凶勿用。","命刑午山，制化可用。","命冲子山，大凶勿用。","命害丑山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空辰山、申山!","丧坑丁山，凶葬最忌，吉葬可用。","丧窟丙山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、戌山，凶葬大凶，吉葬权用。"]},{"name":"乙未","years":"1955—2015","nayin":"沙中金","yi":"壬、甲、乙、乾四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","艮山，辛丑土，分金与仙命相生扶，珠宝穴。","甲山，庚寅木，仙命克分金，主得财，珠宝穴。","乙山，辛卯木，仙命克分金，主得财，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，分金与仙命相比和，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","巽山，庚辰金，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相比和，珠宝穴。","亥山，丁亥土，分金与仙命相生扶，珠宝穴。","亥山，辛亥金，分金与仙命相比和，富贵穴。"],"ji":["命坐未山，埋儿煞大凶勿用。","命刑丑山、戌山，制化可用。","命冲丑山，大凶勿用。","命害子山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空巳山、酉山!","丧坑坤山，凶葬最忌，吉葬可用。","丧窟丁山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山、卯山，凶葬大凶，吉葬权用。"]},{"name":"丙申","years":"","nayin":"山下火","yi":"酉、辛、戌、乾四川山","fenjin":["卯山，丁卯火，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，仙命克分金，主得财，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。"],"ji":["命坐申山，埋儿煞大凶勿用。","命刑寅山、巳山，制化可用。","命冲寅山，大凶勿用。","命害亥山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空午山、寅山!","丧坑庚山，凶葬最忌，吉葬可用。","丧窟坤山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山子山、辰山，凶葬大凶，吉葬权用。"]},{"name":"丁酉","years":"1957—2017","nayin":"山下火","yi":"艮、巽、丙、午、丁、未、坤七山","fenjin":["巳山，丁巳土，分金与仙命相生扶，珠宝穴。","巽山，庚辰金，仙命克分金，主得财，珠宝穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。","乾山，庚戌金，仙命克分金，主得财，珠宝穴。"],"ji":["命坐酉山，埋儿煞大凶勿用。","命刑酉山，制化可用。","命冲卯山，大凶勿用。","命害戌山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空未山、卯山!","丧坑辛山，凶葬最忌，吉葬可用。","丧窟庚山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山、丑山，凶葬大凶，吉葬权用。"]},{"name":"戊戌","years":"1958—2018","nayin":"平地木","yi":"艮、甲、卯、乙、巽、丙、丁七山","fenjin":["艮山，辛丑土，仙命克分金，主得财，珠宝穴。","寅山，丙寅火，分金与仙命相生扶，珠宝穴。","寅山，庚寅木，分金与仙命相比和，富贵穴。","卯山，丁卯火，分金与仙命相生扶，珠宝穴。","丙山，丁巳土，仙命克分金，主得财，富贵穴。","午山，丙午水，分金与仙命相生扶，珠宝穴。","丁山，丙午水，分金与仙命相生扶，富贵穴。","丁山，庚午土，仙命克分金，主得财，珠宝穴。","未山，丁未水，犯命刑，从权取用，或不用。","坤山，辛未土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐戌山，埋儿煞大凶勿用。","命刑丑山、未山，制化可用。","命冲辰山，大凶勿用。","命害酉山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空","丧坑乾山，凶葬最忌，吉葬可用。","丧窟辛山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、午山，凶葬大凶，吉葬权用。"]},{"name":"己亥","years":"1959—2019","nayin":"平地木","yi":"子、癸、丑、艮、甲、乙、坤七山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","艮山，辛丑土，仙命克分金，主得财，珠宝穴。","甲山，庚寅木，分金与仙命相比和，珠宝穴。","卯山，丁卯火，分金与仙命相生扶，富贵穴。","乙山，丁卯火，分金与仙命相生扶，珠宝穴。","乙山，辛卯木，分金与仙命相比和，珠宝穴。","辰山，丙辰土，仙命克分金，主得财，珠宝穴。","巽山，丙辰土，仙命克分金，主得财，珠宝穴。","午山，丙午水，分金与仙命相生扶，珠宝穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。"],"ji":["命坐亥山，埋儿煞大凶勿用。","命刑亥山，制化可用。","命冲巳山，大凶勿用。","命害申山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空","丧坑壬山，凶葬最忌，吉葬可用。","丧窟乾山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山卯山，未山，凶葬大凶，吉葬权用。"]},{"name":"庚子","years":"1960—2020","nayin":"壁上土","yi":"庚、酉、辛、戌、乾五山","fenjin":["丑山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，辛丑土，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相比和，珠宝穴。","辰山，庚辰金，分金与仙命相生扶，富贵穴。","坤山，辛未土，分金与仙命相比和，珠宝穴。","申山，丙申火，分金与仙命相生扶，珠宝穴。","酉山，丁酉火，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。"],"ji":["命坐子山，埋儿煞大凶勿用。","命刑卯山，制化可用。","命冲午山，大凶勿用。","命害未山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空戌山、寅山!","丧坑癸山，凶葬最忌，吉葬可用。","丧窟壬山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、辰山，凶葬大凶，吉葬权用。"]},{"name":"辛丑","years":"1961—2021","nayin":"壁上土","yi":"丁、坤、庚、辛四山","fenjin":["子山，丙子水，仙命克分金，主得财，珠宝穴。","巳山，丁巳土，分金与仙命相比和，珠宝穴。","午山，丙午水，仙命克分金，主得财，珠宝穴。","坤山，辛未土，分金与仙命相比和，珠宝穴。","庚山，丙申火，分金与仙命相生扶，富贵穴。","酉山，丁酉火，分金与仙命相生扶，珠宝穴。","辛山，丁酉火，分金与仙命相生扶，富贵穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。","亥山，丁亥土，分金与仙命相比和，珠宝穴。","亥山，辛亥金，分金与仙命相生扶。"],"ji":["命坐子山，埋儿煞大凶勿用。","命刑卯山，制化可用。","命冲午山，大凶勿用。","命害未山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空戌山、寅山!","丧坑癸山，凶葬最忌，吉葬可用。","丧窟壬山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、辰山，凶葬大凶，吉葬权用。"]},{"name":"壬寅","years":"1962—2022","nayin":"金箔金","yi":"卯、辰、巽、乾四山","fenjin":["辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，分金与仙命相比和，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","巽山，庚辰金，分金与仙命相比和，珠宝穴。","酉山，辛酉木，仙命克分金，主得财，富贵穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。"],"ji":["命坐寅山，埋儿煞大凶勿用。","命刑申山，巳山，制化可用。","命冲申山，大凶勿用。","命害巳山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空申山、子山!","丧坑甲山，凶葬最忌，吉葬可用。","丧窟艮山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山午山、戌山，凶葬大凶，吉葬权用。"]},{"name":"癸卯","years":"1963—2023","nayin":"金箔金","yi":"癸、丑、艮、坤四山","fenjin":["丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","艮山，辛丑土，分金与仙命相生扶，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，分金与仙命相比和，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","巽山，庚辰金，分金与仙命相比和，珠宝穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。","乾山，庚戌金，分金与仙命相比和，珠宝穴。","亥山，丁亥土，分金与仙命相生扶，珠宝穴。","亥山，辛亥金，分金与仙命相比和，富贵穴。"],"ji":["命坐卯山，埋儿煞大凶勿用。","命刑子山，制化可用。","命冲酉山，大凶勿用。","命害辰山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空丑山，酉山。","丧坑乙山，凶葬最忌，吉葬可用。","丧窟甲山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山，未山，凶葬大凶，吉葬权用。"]},{"name":"甲辰","years":"1964—2024","nayin":"佛灯火","yi":"坤、酉、乾三山","fenjin":["艮山，辛丑土，仙命与分金相生，珠宝穴。","寅山，丙寅火，分金和仙命比和，珠宝穴。","寅山，庚寅木，分金和仙命相生，富贵穴。","卯山，丁卯火，分金和仙命相比和，珠宝穴。","坤山，辛未土，分金和仙命相生，珠宝穴。","申山，丙申火，分金和仙命比和，珠宝穴。","酉山，辛酉木，分金和仙命相生，富贵穴。","乾山，庚戌分金，仙命克分金，主得财，富贵穴。"],"ji":["命坐辰山，埋儿煞大凶勿用。","命刑辰山，制化可用。","命冲戌山，大凶勿用。","命害卯山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空","丧坑巽山，凶葬最忌，吉葬可用。","丧窟乙山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、子山，凶葬大凶，吉葬权用。"]},{"name":"乙巳","years":"1965—2025","nayin":"佛灯火","yi":"午、丁、未、庚、辛五山","fenjin":["坤山，辛未土，分金与仙命相生扶，珠宝穴。","庚山，丙申火，分金与仙命相比和，富贵穴。","庚山，庚申木，分金与仙命相生扶，珠宝穴。","酉山，丁酉火，分金与仙命相比和，珠宝穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","辛山，丁酉火，分金与仙命相比和，富贵穴。","辛山，辛酉木，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。"],"ji":["命坐巳山，埋儿煞大凶勿用。","命刑寅山、申山，制化可用。","命冲亥山，大凶勿用。","命害寅山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空","丧坑丙山，凶葬最忌，吉葬可用。","丧窟巽山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山酉山、丑山，凶葬大凶，吉葬权用。"]},{"name":"丙午","years":"1966—2026","nayin":"天河水","yi":"甲、卯、乙、乾四山","fenjin":["寅山，丙寅火，仙命克分金，主得财，珠宝穴。","寅山，庚寅木，分金与仙命相生扶，富贵穴。","卯山，丁卯火，仙命克分金，主得财，富贵穴。","巽山，庚辰金，分金与仙命相生扶，珠宝穴。","申山，丙申火，仙命克分金，主得财，珠宝穴。","酉山，丁酉火，仙命克分金，主得财，珠宝穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。"],"ji":["命坐午山，埋儿煞大凶勿用。","命刑午山，制化可用。","命冲子山，大凶勿用。","命害丑山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空辰山、申山!","丧坑丁山，凶葬最忌，吉葬可用。","丧窟丙山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、戌山，凶葬大凶，吉葬权用。"]},{"name":"丁未","years":"1967—2027","nayin":"天河水","yi":"壬、癸、乾三山","fenjin":["子山，丙子水，分金与仙命相比和，珠宝穴。","甲山，庚寅木，分金与仙命相生扶，珠宝穴。","卯山，丁卯火，仙命克分金，主得财，珠宝穴。","乙山，丁卯火，仙命克分金，主得财，富贵穴。","巽山，庚辰金，分金与仙命相生扶，珠宝穴。","午山，丙午水，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。"],"ji":["命坐未山，埋儿煞大凶勿用。","命刑丑山、戌山，制化可用。","命冲丑山，大凶勿用。","命害子山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空巳山、酉山!","丧坑坤山，凶葬最忌，吉葬可用。","丧窟丁山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山、卯山，凶葬大凶，吉葬权用。"]},{"name":"戊申","years":"1968—2028","nayin":"大驿土","yi":"癸、酉、辛、戌四山","fenjin":["壬山，辛亥金，分金与仙命相生扶，珠宝穴。","子山，丙子水，仙命克分金，主得财，富贵穴。","癸山，丙子水，仙命克分金，主得财，富贵穴。","癸山，庚子土，分金与仙命相比和，珠宝穴。","丑山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，丁丑水，仙命克分金，主得财，富贵穴。","辰山，丙辰土，分金与仙命相比和，珠宝穴。","辰山，庚辰金，分金与仙命相生扶，富贵穴。","酉山，丁酉火，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。"],"ji":["命坐申山，埋儿煞大凶勿用。","命刑寅山、巳山，制化可用。","命冲寅山，大凶勿用。","命害亥山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空寅山、午山!","丧坑庚山，凶葬最忌，吉葬可用。","丧窟坤山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山子山、辰山，凶葬大凶，吉葬权用。"]},{"name":"己酉","years":"1969—2029","nayin":"大驿土","yi":"艮、丙、丁、未、坤五山","fenjin":["子山，丙子水，仙命克分金，主得财，珠宝穴。","丑山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，丁丑水，仙命克分金，主得财，珠宝穴。","巳山，丁巳土，分金与仙命相比和，珠宝穴。","午山，丙午水，仙命克分金，主得财，珠宝穴。","未山，丁未水，仙命克分金，主得财，珠宝穴。","坤山，辛未土，分金与仙命相比和，珠宝穴。","戌山，丙戌土，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。","亥山，丁亥土，分金与仙命相比和，珠宝穴。","亥山，辛亥金，分金与仙命相生扶，富贵穴。"],"ji":["命坐酉山，埋儿煞大凶勿用。","命刑酉山，制化可用。","命冲卯山，大凶勿用。","命害戌山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空未山，卯山。","丧坑辛山，凶葬最忌，吉葬可用。","丧窟庚山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山，丑山，凶葬大凶，吉葬权用。"]},{"name":"庚戌","years":"1970—2030","nayin":"钗钏金","yi":"甲、卯、乙、巽四山","fenjin":["艮山，辛丑土，分金与仙命相生扶，珠宝穴。","寅山，庚寅木，分金与仙命相生扶，富贵穴。","巽山，庚辰金，分金与仙命相比和，珠宝穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","酉山，辛酉木，仙命克分金，主得财，富贵穴。"],"ji":["命坐戌山，埋儿煞大凶勿用。","命刑丑山，未山，制化可用。","命冲辰山，大凶勿用。","命害酉山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空","丧坑乾山，凶葬最忌，吉葬可用。","丧窟辛山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山，午山，凶葬大凶，吉葬权用。"]},{"name":"辛亥","years":"1971—2031","nayin":"钗钏金","yi":"子、癸、丑、艮、甲、乙、坤七山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","艮山，辛丑土，分金与仙命相生扶，珠宝穴。","甲山，庚寅木，仙命克分金，主得财，珠宝穴。","乙山，辛卯木，仙命克分金，主得财，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，分金与仙命相比和，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","未山，丁未水，分金与仙命相生扶，珠宝穴。"],"ji":["命坐亥山，埋儿煞大凶勿用。","命刑亥山，制化可用。","命冲巳山，大凶勿用。","命害申山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空","丧坑壬山，凶葬最忌，吉葬可用。","丧窟乾山，凶葬最忌，吉葬可用。","刺害煞火山头五行，大凶勿用。","刺穴煞火分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山卯山、未山，凶葬大凶，吉葬权用。"]},{"name":"壬子","years":"1972—2032","nayin":"桑柘木","yi":"巽、坤、戌三山","fenjin":["丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","寅山，丙寅火，分金与仙命相生扶，珠宝穴。","寅山，庚寅木，分金与仙命相比和，富贵穴。","卯山，丁卯火，与仙命相刑，从权取用。","辰山，丙辰土，仙命克分金，主得财，珠宝穴。","巽山，丙辰土，仙命克分金，主得财，富贵穴。","坤山，辛未土，仙命克分金，主得财，珠宝穴。","戌山，丙戌土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐子山，埋儿煞大凶勿用。","命刑卯山，制化可用。","命冲午山，大凶勿用。","命害未山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空戌山、寅山!","丧坑癸山，凶葬最忌，吉葬可用。","丧窟壬山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、辰山，凶葬大凶，吉葬权用。"]},{"name":"癸丑","years":"1973—2033","nayin":"桑柘木","yi":"巽、丙、丁、坤四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","巳山，丁巳土，仙命克分金，主得财，富贵穴。","午山，丙午水，分金与仙命相生扶，珠宝穴。","坤山，辛未土，仙命克分金，主得财，珠宝穴。","亥山，丁亥土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐丑山，埋儿煞大凶勿用。","命刑未山，戌山，制化可用。","命冲未山，大凶勿用。","命害午山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空亥山，卯山。","丧坑艮山，凶葬最忌，吉葬可用。","丧窟癸山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山亥山，未山，凶葬大凶，吉葬权用。"]},{"name":"甲寅","years":"1974—2034","nayin":"大溪水","yi":"卯、乙、巽、丙、丁、乾六山","fenjin":["卯山，丁卯火，仙命克分金，主得财，珠宝穴。","巽山，庚辰金，与仙命相生扶，珠宝穴。","午山，丙午水分金，与仙命相比和，珠宝穴。","丁山，丙午水分金，与仙命相比和，珠宝穴。","酉山，丁酉火，仙命克分金，主得财，珠宝穴。","酉山，辛酉木，与仙命相生扶，富贵穴。"],"ji":["命坐寅山，埋儿煞大凶勿用。","命刑申山、巳山，制化可用。","命冲申山，大凶勿用。","命害巳山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空申山、子山!","丧坑甲山，凶葬最忌，吉葬可用。","丧窟艮山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山午山、戌山，凶葬大凶，吉葬权用。"]},{"name":"乙卯","years":"1975—2035","nayin":"大溪水","yi":"壬、乾二山","fenjin":["子山，丙子水，分金犯命刑，从权取用，或不用。","巽山，庚辰金，分金与仙命相生扶，珠宝穴。","午山，丙午水，分金与仙命相比和，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。","亥山，辛亥金，分金与仙命相生扶，富贵穴。"],"ji":["命坐卯山，埋儿煞大凶勿用。","命刑子山，制化可用。","命冲酉山，大凶勿用。","命害辰山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空酉山、丑山!","丧坑乙山，凶葬最忌，吉葬可用。","丧窟甲山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山、未山，凶葬大凶，吉葬权用。"]},{"name":"丙辰","years":"1976—2036","nayin":"沙中土","yi":"壬、癸、坤、庚、酉、辛、乾七山","fenjin":["壬山，辛亥金，分金与仙命相生扶，珠宝穴。","子山，丙子水，仙命克分金，主得财，珠宝穴。","癸山，丙子水，仙命克分金，主得财，珠宝穴。","癸山，庚子土，分金与仙命相比和，珠宝穴。","丑山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，辛丑土，分金与仙命相比和，珠宝穴。","坤山，辛未土，分金与仙命相比和，珠宝穴。","酉山，丁酉火，分金与仙命相生扶，珠宝穴。","乾山，庚戌金，分金与仙命相生扶，珠宝穴。"],"ji":["命坐辰山，埋儿煞大凶勿用。","命刑辰山，制化可用。","命冲戌山，大凶勿用。","命害卯山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空","丧坑巽山，凶葬最忌，吉葬可用。","丧窟乙山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山申山、子山，凶葬大凶，吉葬权用。"]},{"name":"丁巳","years":"1977—2037","nayin":"沙中土","yi":"艮、午、丁、未、坤、庚、辛七山","fenjin":["子山，丙子水，仙命克分金，主得财，珠宝穴。","丑山，丁丑水，仙命克分金，主得财，珠宝穴。","艮山，丁丑水，仙命克分金，主得财，富贵穴。","庚山，丙申火，分金与仙命相生扶，富贵穴。","酉山，丁酉火，分金与仙命相生扶，珠宝穴。","辛山，丁酉火，分金与仙命相生扶，富贵穴。","未山，丁未水，仙命克分金，主得财，珠宝穴。","坤山，辛未土，分金与仙命相比和，珠宝穴。","戌山，丙戌土，分金与仙命相比和，珠宝穴。"],"ji":["命坐巳山，埋儿煞大凶勿用。","命刑寅山、申山，制化可用。","命冲亥山，大凶勿用。","命害寅山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空","丧坑丙山，凶葬最忌，吉葬可用。","丧窟巽山，凶葬最忌，吉葬可用。","刺害煞木山头五行，大凶勿用。","刺穴煞木分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山酉山、丑山，凶葬大凶，吉葬权用。"]},{"name":"戊午","years":"1978—2038","nayin":"天上火","yi":"艮、甲、卯、乙、辰、巽六山","fenjin":["艮山，辛丑土，分金与仙命相生扶，珠宝穴。","卯山，丁卯火，分金与仙命相比和，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，仙命克分金，主得财，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","巽山，庚辰金，仙命克分金，主得财，珠宝穴。","酉山，丁酉火，分金与仙命相比和，珠宝穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。","坤山，辛未土，分金与仙命相生扶，珠宝穴。","戌山，丙戌土，分金与仙命相生扶，珠宝穴。"],"ji":["命坐午山，埋儿煞大凶勿用。","命刑午山，制化可用。","命冲子山，大凶勿用。","命害丑山，纳音五行相生可用。","命退坤山，月令旺相、三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空辰山、申山!","丧坑丁山，凶葬最忌，吉葬可用。","丧窟丙山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山、戌山，凶葬大凶，吉葬权用。"]},{"name":"己未","years":"1979—2039","nayin":"天上火","yi":"艮、甲、乙、乾四山","fenjin":["艮山，辛丑土，分金与仙命相生扶，珠宝穴。","甲山，庚寅木，分金与仙命相生扶，珠宝穴。","卯山，丁卯火，分金与仙命相比和，珠宝穴。","乙山，丁卯火，分金与仙命相比和，富贵穴。","乙山，辛卯木，分金与仙命相生扶，珠宝穴。","辰山，丙辰土，分金与仙命相生扶，珠宝穴。","辰山，庚辰金，仙命克分金，主得财，富贵穴。","巽山，丙辰土，分金与仙命相生扶，富贵穴。","巽山，庚辰金，仙命克分金，主得财，珠宝穴。","乾山，庚戌金，仙命克分金，主得财，珠宝穴。"],"ji":["命坐未山，埋儿煞大凶勿用。","命刑丑山、戌山，制化可用。","命冲丑山，大凶勿用。","命害子山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空巳山、酉山!","丧坑坤山，凶葬最忌，吉葬可用。","丧窟丁山，凶葬最忌，吉葬可用。","刺害煞水山头五行，大凶勿用。","刺穴煞水分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山亥山、卯山，凶葬大凶，吉葬权用。"]},{"name":"庚申","years":"1980—2040","nayin":"石榴木","yi":"壬、癸、巽、戌四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","癸山，丙子水，分金与仙命相生扶，珠宝穴。","癸山，庚子土，仙命克分金，主得财，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","卯山，丁卯火，分金与仙命相生扶，珠宝穴。","辰山，丙辰土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐申山，埋儿煞大凶勿用。","命刑寅山，巳山，制化可用。","命冲寅山，大凶勿用。","命害亥山，纳音五行相生可用。","命退艮山，月令旺相、三合扶补有气可用。","官符亥山，阳贵赦化可用。","旬空寅山，戌山。","丧坑庚山，凶葬最忌，吉葬可用。","丧窟坤山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞未山，大凶勿用。","仙命煞丙午丁巳山，大凶勿用。","三合山子山，辰山，凶葬大凶，吉葬权用。"]},{"name":"辛酉","years":"1981—2041","nayin":"石榴木","yi":"艮、午、丁、未、坤五山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","丑山，丁丑水，分金与仙命相生扶，珠宝穴。","艮山，丁丑水，分金与仙命相生扶，富贵穴。","巳山，丁巳土，仙命克分金，主得财，珠宝穴。","午山，丙午水，分金与仙命相生扶，珠宝穴。","坤山，辛未土，仙命克分金，主得财，珠宝穴。","戌山，丙戌土，仙命克分金，主得财，珠宝穴。","亥山，丁亥土，仙命克分金，主得财，珠宝穴。"],"ji":["命坐酉山，埋儿煞大凶勿用。","命刑酉山，制化可用。","命冲卯山，大凶勿用。","命害戌山，纳音五行相生可用。","命退乾山，月令旺相、三合扶补有气可用。","官符申山，阳贵赦化可用。","旬空未山，卯山。","丧坑辛山，凶葬最忌，吉葬可用。","丧窟庚山，凶葬最忌，吉葬可用。","刺害煞金山头五行，大凶勿用。","刺穴煞金分金，大凶勿用。","正三煞辰山，大凶勿用。","仙命煞甲卯乙寅山，大凶勿用。","三合山巳山、丑山，凶葬大凶，吉葬权用。"]},{"name":"壬戌","years":"1982—2042","nayin":"大海水","yi":"卯、巽、丙、丁四山","fenjin":["寅山，丙寅火，仙命克分金，主得财，珠宝穴。","寅山，庚寅木，分金与仙命相生扶，富贵穴。","卯山，丁卯火，仙命克分金，主得财，珠宝穴。","巽山，庚辰金，分金与仙命相生扶，珠宝穴。","丙山，辛巳金，分金与仙命相生扶，珠宝穴。","午山，丙午水，分金与仙命相比和，珠宝穴。","丁山，丙午水，分金与仙命相比和，富贵穴。","申山，丙申火，仙命克分金，主得财，珠宝穴。","酉山，丁酉火，仙命克分金，主得财，富贵穴。","酉山，辛酉木，分金与仙命相生扶，富贵穴。"],"ji":["命坐戌山，埋儿煞大凶勿用。","命刑未山，丑山，制化可用。","命冲辰山，大凶勿用。","命害酉山，纳音五行相生可用。","命退坤山，月令旺相，三合扶补有气可用。","官符巳山，阳贵赦化可用。","旬空","丧坑乾山，凶葬最忌，吉葬可用。","丧窟辛山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞丑山，大凶勿用。","仙命煞壬子癸亥山，大凶勿用。","三合山寅山，午山，凶葬大凶，吉葬权用。"]},{"name":"癸亥","years":"1983—2043","nayin":"大海水","yi":"子、癸、甲、乙四山","fenjin":["子山，丙子水，分金与仙命相生扶，珠宝穴。","甲山，庚寅木，分金与仙命相生扶，珠宝穴。","卯山，丁卯火，仙命克分金，主得财，珠宝穴。","乙山，丁卯火，仙命克分金，主得财，富贵穴。","乙山，辛卯木，分金与仙命相生扶，珠宝穴。","午山，丙午水，分金与仙命相比和，珠宝穴。"],"ji":["命坐亥山，埋儿煞大凶勿用。","命刑亥山，制化可用。","命冲巳山，大凶勿用。","命害申山，纳音五行相生可用。","命退巽山，月令旺相、三合扶补有气可用。","官符寅山，阳贵赦化可用。","旬空","丧坑壬山，凶葬最忌，吉葬可用。","丧窟乾山，凶葬最忌，吉葬可用。","刺害煞土山头五行，大凶勿用。","刺穴煞土分金，大凶勿用。","正三煞戌山，大凶勿用。","仙命煞庚酉辛申山，大凶勿用。","三合山卯山，未山，凶葬大凶，吉葬权用。"]}];
function xmEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function xmYearToIndex(year){return ((year-4)%60+60)%60;}
function xmParseMountains(text){return [...new Set(String(text||'').match(/[子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬]/g)||[])];}
function xmSplitJi(line){
  const idx=line.search(/[，,]/);
  return {
    head:(idx>=0?line.slice(0,idx):line).replace(/山$/,''),
    condition:idx>=0?line.slice(idx+1).replace(/[。！!]\s*$/,''):''
  };
}
/* ===== 三合八穴（天败人鬼地生绝龙）推算；断语后台留存，页面不展示 ===== */
const XM_MT_ORDER=["坤","申","庚","酉","辛","戌","乾","亥","壬","子","癸","丑","艮","寅","甲","卯","乙","辰","巽","巳","丙","午","丁","未"];
const XM_XUE_CYCLE=["天穴","败穴","人穴","鬼穴","地穴","生穴","绝穴","龙穴"];
const XM_XUE_START={"亥,卯,未":["坤"],"巳,酉,丑":["艮","丙","辛"],"寅,午,戌":["乾","甲","丁"],"申,子,辰":["巽","庚","癸"]};
const XM_XUE_JI={天穴:1,人穴:1,生穴:1,龙穴:1};
const XM_XUE_XIONG={败穴:1,鬼穴:1,绝穴:1};
const XM_XUE_DUANYU={
  "天穴":"天穴之中是贪狼，儿孙代代长富门。田庄牛马连连是，为官小高中，人生性巧置田庄。",
  "败穴":"败穴之中是廉贞，儿孙不发家不兴。长中两房人不顺，官非口舌不离门。人口年年招祸事，女人不静好邪淫。",
  "人穴":"人穴之中武曲星，子孙代代艺通神。田庄万顷人美貌，仓库金银家业兴。",
  "鬼穴":"鬼穴之中是禄存，儿孙代代有贼人。猪马六畜成灾损，后代儿孙不安宁。",
  "地穴":"地穴之中巨门星，行人提值千金。葬在儿孙多兴旺，钱财六畜满成群。生圆辅廉为官职，富贵荣华必有兴。",
  "生穴":"生穴之中左弼星，儿孙代代长富门。田庄牛马年年盛，资财广进旺人丁。",
  "绝穴":"绝穴之中是破军，儿孙长病损其身。少亡短命家破败，卖尽田园少人丁。",
  "龙穴":"龙穴之中左辅星，子孙个个入朝门。为人代代多富贵，资财牛马满成群。"
};
function xmXueOf(zhi){
  const out={}; let key=null;
  for(const k of Object.keys(XM_XUE_START)){ if(k.split(',').includes(zhi)){key=k;break;} }
  if(!key) return out;
  for(const start of XM_XUE_START[key]){
    const idx=XM_MT_ORDER.indexOf(start); if(idx<0) continue;
    for(let i=0;i<24;i++){
      const mt=XM_MT_ORDER[(idx+i)%24];
      if(!(mt in out)) out[mt]=XM_XUE_CYCLE[i%8];
    }
  }
  return out;
}
function xmXueDuanYu(name){return XM_XUE_DUANYU[name]||'';}
function xmRender(){
  const input=document.getElementById('xmYear'), box=document.getElementById('xmResult');
  if(!input||!box)return;
  const raw=input.value.trim();
  if(!/^\d{4}$/.test(raw)){
    box.innerHTML='<div class="xm-head"><div class="xm-title">请输入四位年份</div><div class="xm-meta">例如：1924、1935、1984</div></div>';
    return;
  }
  const year=Number(raw), i=xmYearToIndex(year), src=XM_SOURCE_DATA[i]||{};
  const yi=xmParseMountains(src.yi);
  const hard=[], conditional=[];
  (src.ji||[]).forEach(line=>{
    const item=xmSplitJi(line);
    if(/大凶勿用/.test(line)&&!/吉葬可用|权用/.test(line))hard.push(item);
    else conditional.push(item);
  });
  const chip=m=>'<span class="xm-chip">'+xmEsc(m)+'</span>';
  const rule=x=>'<div class="xm-rule"><b>'+xmEsc(x.head)+'</b><span>'+xmEsc(x.condition||'原文未注明附加条件')+'</span></div>';
  const fenjin=(src.fenjin||[]).map(x=>'<li>'+xmEsc(x)+'</li>').join('');
  const xmZhi=ZHI[i%12];
  const xmGan=GAN[i%10];
  const xmNaYin=(/[金木水火土]/.exec(src.nayin||'')||[''])[0];
  const xueMap=xmXueOf(xmZhi);
  const xueGrid=XM_MT_ORDER.map(mt=>{
    const xue=xueMap[mt]||'—';
    const cls=XM_XUE_JI[xue]?'xm-xue ji':(XM_XUE_XIONG[xue]?'xm-xue xiong':'xm-xue ping');
    return '<span class="'+cls+'">'+xmEsc(mt)+'山·'+xmEsc(xue)+'</span>';
  }).join('');
  const xueDuanList=XM_XUE_CYCLE.map(xue=>{
    const cls=XM_XUE_JI[xue]?'ji':(XM_XUE_XIONG[xue]?'xiong':'ping');
    return '<details class="xm-xue-dy"><summary><span class="xm-xue '+cls+'">'+xmEsc(xue)+'</span><span class="xm-xue-dy-tit">断语（点开查看）</span></summary><span class="xm-xue-dy-txt">'+xmEsc(XM_XUE_DUANYU[xue]||'')+'</span></details>';
  }).join('');
  /* 手抄忌煞：按二十四山遍历，按煞名聚合本命所忌山 */
  const btBy={};
  if(typeof checkBurialTaboo==='function'&&typeof burialTaboo!=='undefined'){
    XM_MT_ORDER.forEach(mt=>{
      checkBurialTaboo(xmGan,xmZhi,'','',mt,burialTaboo,xmNaYin).forEach(h=>{
        if(!btBy[h.name]) btBy[h.name]={note:h.note, mountains:new Set()};
        normalizeMountain(h.mountain).split('').forEach(c=>{
          if(/[子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬]/.test(c)) btBy[h.name].mountains.add(c);
        });
      });
    });
  }
  const btEntries=Object.keys(btBy).map(name=>{
    const mts=[...btBy[name].mountains].join('、');
    return '<div class="xm-rule"><b>'+xmEsc(name)+'</b><span><span class="no">忌 '+xmEsc(mts)+' 山</span>'+(btBy[name].note?'｜'+xmEsc(btBy[name].note):'')+'</span></div>';
  }).join('');
  box.innerHTML=`
    <div class="xm-head">
      <div class="xm-title">${xmEsc(src.name||'')}仙命</div>
      <div class="xm-meta">${year}年｜纳音：${xmEsc(src.nayin||'')}${src.years?'｜原文年份：'+xmEsc(src.years):''}<br>按六十甲子循环推算；“可用、权用、制化”等条件均保留，不把条件项误作绝对凶。</div>
    </div>
    <div class="xm-grid">
      <div class="xm-box good"><h3>适合坐山（${yi.length}）</h3><div class="xm-chips">${yi.length?yi.map(chip).join(''):'<span class="xm-meta">原文未单列</span>'}</div></div>
      <div class="xm-box bad"><h3>重点忌用（${hard.length}）</h3><div class="xm-rules">${hard.length?hard.map(rule).join(''):'<div class="xm-rule"><b>未列绝对大凶项</b></div>'}</div></div>
    </div>
    <div class="xm-grid" style="margin-top:12px">
      <div class="xm-box cond" style="grid-column:1/-1"><h3>需制化或按葬法区分（${conditional.length}）</h3><div class="xm-rules">${conditional.map(rule).join('')}</div></div>
    </div>
    <div class="xm-grid" style="margin-top:12px">
      <div class="xm-box bad" style="grid-column:1/-1"><h3>手抄忌煞（${Object.keys(btBy).length}条·本命所忌山）</h3><div class="xm-rules">${btEntries.length?btEntries:'<div class="xm-rule"><b>未录入犯忌</b></div>'}</div></div>
    </div>
    <div class="xm-grid" style="margin-top:12px">
      <div class="xm-box" style="grid-column:1/-1"><h3>二十四山八穴（${xmEsc(src.name||'')} ${xmEsc(xmZhi)}命）</h3><div class="xm-xue-grid">${xueGrid}</div><div class="xm-meta" style="margin-top:6px">天、人、生、龙为吉穴（绿）；败、鬼、绝为凶穴（红）；地穴为平穴（黄）。</div><div class="xm-xue-dys">${xueDuanList}</div></div>
    </div>
    <details class="xm-details"><summary>查看宜坐分金原文（${(src.fenjin||[]).length}条）</summary><ul class="xm-fenjin">${fenjin}</ul></details>`;
}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='xmYear')xmRender();});
xmRender();


/* ===== 事项择日：上官赴任 / 安床 / 安葬 / 破土 ===== */
const EVENT_RULES = {"dinghun": {"label": "订婚", "title": "订婚吉日", "desc": "订盟、纳吉、请期等婚嫁前的订定用事。", "fixed": ["丙寅", "戊寅", "庚寅", "壬寅", "丁卯", "己卯", "癸卯", "丙子", "戊子", "丙戌", "戊戌", "乙巳"], "monthly": {"1": ["丙子", "戊子", "庚子", "丙午", "戊午", "庚午", "乙未", "丁未", "辛未", "癸未"], "2": ["甲寅", "丙寅", "庚寅", "乙丑", "丁丑", "辛丑", "癸丑", "甲戌", "丙戌", "乙未", "辛未", "癸未"], "3": ["丙寅", "戊寅", "庚寅", "丙子", "戊子", "庚子"], "4": ["甲子", "戊子", "庚子", "乙丑", "癸丑", "甲戌", "丙戌", "戊戌"], "5": ["甲寅", "戊寅", "庚寅", "甲辰", "丙辰", "乙未", "辛未", "丁未", "甲戌", "丙戌"], "6": ["甲寅", "戊寅", "庚寅", "乙卯", "乙亥", "己亥", "辛亥", "癸亥"], "7": ["戊子", "壬子", "丁卯", "己卯", "辛卯", "癸卯", "甲辰", "丙辰", "庚辰", "壬辰", "丙午", "庚午", "丁未", "癸未"], "8": ["丙寅", "戊寅", "庚寅", "乙丑", "丁丑", "辛丑", "癸丑", "戊辰", "壬辰", "丁巳", "己巳", "癸巳"], "9": ["甲午", "丙午", "庚午", "壬午", "丁卯", "辛卯", "癸卯", "己巳"], "10": ["丙子", "乙卯", "丁卯", "辛卯", "癸卯", "庚午", "壬午", "戊辰"], "11": ["戊寅", "庚寅", "乙丑", "丁丑", "己丑", "癸丑", "乙未", "丁未", "己未"], "12": ["乙卯", "丁卯", "己卯", "癸卯", "辛巳", "癸巳", "乙亥", "己亥", "辛亥"]}, "yi": ["天德", "月德", "天德合", "月德合", "天赦", "天愿", "天恩", "月恩", "时德", "三合", "天喜", "五合", "六合"], "ji": ["三煞", "月破", "月建", "月刑", "月厌", "四废", "四穷", "八专", "满日", "平日", "收日", "闭日"], "note": "原书注：需要避开与男女福主不好的日。"}, "gouche": {"label": "购车提车", "title": "购车提车吉日", "desc": "购车择日主要指提车出车的日子；买车则与交易合同等择日通用，大件物件同看。", "fixed": ["甲子", "庚子", "己丑", "乙卯", "壬寅", "戊寅", "辛未", "癸未", "辛卯", "癸卯", "庚申", "辛酉", "甲戌", "乙亥"], "monthly": {}, "yi": ["天月二德（合）", "三合", "六合", "五合", "五富日", "开日", "除日", "定日", "执日", "成日"], "ji": ["丧车日", "五不归日", "岁破", "月破", "月忌日", "受死日", "车主三煞", "天罡四杀", "回头贡煞"], "badMonthly": {"1": ["庚申", "辛酉"], "2": ["庚申", "辛酉"], "3": ["庚申", "辛酉"], "4": ["壬子", "癸亥"], "5": ["壬子", "癸亥"], "6": ["壬子", "癸亥"], "7": ["甲寅", "乙卯"], "8": ["甲寅", "乙卯"], "9": ["甲寅", "乙卯"], "10": ["丙午", "丁巳"], "11": ["丙午", "丁巳"], "12": ["丙午", "丁巳"]}, "extra": ["己卯", "己酉", "辛巳", "辛亥", "丙辰", "丙戌", "壬子", "壬辰", "丙申"], "extraTitle": "五不归日", "note": "核心以车主年命、八字喜用为主；提车不能冲车主年命、刑克车主，忌车主三煞、天罡四杀、回头贡煞；出车后不宜往岁三煞方向行驶。原书注：需要避开与车主不好的日。"}, "chuxingqc": {"label": "出行求财", "title": "出行求财吉日", "desc": "远行、外出做工、做生意、求财、办事的择日。", "fixed": ["甲子", "乙丑", "丙寅", "丁卯", "戊辰", "辛未", "甲戌", "乙亥", "己卯", "甲申", "己丑", "庚寅", "甲午", "乙未", "庚子", "辛丑", "壬寅", "癸卯", "丁未", "己酉", "壬子", "甲寅", "乙卯", "庚申", "辛酉", "壬戌"], "monthly": {"1": ["甲子", "丙子", "庚子", "壬子", "甲午", "丙午", "壬午", "丁酉", "癸酉"], "2": ["乙卯", "丁卯", "辛卯", "癸卯", "乙丑", "丁丑", "辛丑", "癸丑", "甲戌", "丙戌"], "3": ["甲子", "丙子", "壬子", "丙辰", "壬辰", "丙午", "丁卯", "丁酉", "庚午"], "4": ["甲子", "丙子", "庚子", "壬子", "乙卯", "丁卯", "辛卯", "癸卯", "戊辰", "戊午", "己酉"], "5": ["甲寅", "丙寅", "庚寅", "壬寅", "乙丑", "丁丑", "丁未", "辛未", "壬辰", "甲申", "庚申", "乙亥"], "6": ["甲寅", "丙寅", "庚寅", "乙卯", "辛卯", "癸卯", "乙未", "辛未", "癸未"], "7": ["甲子", "丙子", "庚子", "壬子", "甲午", "丙午", "庚午", "壬午", "甲申", "庚申", "癸卯"], "8": ["乙丑", "丁丑", "癸丑", "壬辰", "壬寅", "乙亥", "乙酉", "丁酉", "辛酉", "癸酉"], "9": ["甲戌", "丙戌", "庚戌", "壬戌", "丙午", "庚午", "壬午", "甲子", "丙子", "庚子", "壬子"], "10": ["乙丑", "丁丑", "癸丑", "壬辰", "乙亥", "壬寅", "乙酉", "丁酉", "辛酉", "癸酉"], "11": ["甲寅", "丙寅", "庚寅", "壬寅", "乙丑", "丁丑", "乙未", "甲申", "乙亥"], "12": ["甲寅", "丙寅", "庚寅", "壬寅", "乙卯", "辛卯", "甲申", "甲午"]}, "yi": ["天德", "月德", "天德合", "月德合", "天恩日", "月恩日", "满日", "成日", "开日"], "ji": ["赤口", "咸池", "空亡（大小）", "三煞", "月刑", "月害", "月厌", "四废", "四穷日", "破日", "收日", "闭日", "十五日", "戊己日"], "note": "原书页末附：其他日子与福主相合、福主贵人禄马日、有利福主等日俱可。"}, "qiufu": {"label": "求福", "title": "求福祈福吉日", "desc": "向祖先、社坛、神庙祈求平安之福；祈福、祷告、许愿、求嗣、求福、祭祀等通用。", "fixed": ["丁卯", "壬申", "癸酉", "甲戌", "乙亥", "庚辰", "丙午", "己酉", "辛亥"], "monthly": {"1": ["甲子", "丙子", "己丑", "癸丑", "乙酉", "丁酉", "癸酉"], "2": ["乙未", "己未", "癸未", "乙亥", "丁亥", "辛亥", "甲戌"], "3": ["甲子", "乙巳", "丁酉", "癸酉", "乙卯", "癸卯", "甲申"], "4": ["甲子", "乙卯", "己卯", "丁丑", "己丑", "癸丑", "丙辰", "庚辰", "丙午", "庚午"], "5": ["甲寅", "丙辰", "甲戌", "辛未"], "6": ["乙卯", "己卯", "癸卯", "丁亥", "辛亥", "甲申"], "7": ["甲子", "丙子", "戊子", "庚子", "壬子", "甲辰", "庚辰", "壬辰"], "8": ["丁丑", "己丑", "癸丑", "甲辰", "庚辰", "壬辰", "庚申"], "9": ["辛卯", "癸卯", "丙午", "庚午", "丁酉", "辛酉", "癸酉", "庚申"], "10": ["甲午", "丙午", "庚午", "乙酉", "乙未", "丁未", "己未", "辛未", "癸未"], "11": ["甲辰", "丙辰", "戊辰", "庚辰", "壬辰", "甲申", "庚申", "壬申"], "12": ["甲申", "丙申", "庚申", "乙亥", "丁亥", "辛卯", "甲寅"]}, "yi": ["天德", "月德", "天德合", "月德合", "天赦", "天愿", "天恩", "月恩", "时德", "圣心", "益后", "续世", "除日", "成日", "开日", "黄道吉日"], "ji": ["天狗寅日"], "note": "原书“祈福总则”：九轮月破是凶神，帝酷之期祸最频，福号妙得逢天喜，受死原同四废辰；天狗下食明星现，六戊截空时勿亲，更有灭没兼游祸，暗天赋例此中遵。原书页末：其他日子与福主相合、福主贵人禄马日、有利福主等日俱可。"}, "kaiye": {"label": "开业开市", "title": "开业（开张·开市）吉日", "desc": "开业、开张、开市同看。", "fixed": [], "monthly": {"1": ["己卯", "癸卯", "壬午", "丙午", "丁卯", "丁酉", "癸酉"], "2": ["己巳", "乙未", "己未", "辛未", "癸未", "己亥", "乙巳", "辛巳", "丁未", "乙亥", "辛亥", "癸亥"], "3": ["丙子", "庚子", "己卯", "辛卯", "癸卯", "壬午", "戊子", "丁卯", "丙申", "壬申"], "4": ["乙丑", "己卯", "辛卯", "癸卯", "庚午", "壬午", "丁丑", "癸丑", "己丑"], "5": ["丙辰", "己未", "辛未", "甲辰", "戊辰", "庚辰", "壬辰"], "6": ["己卯", "辛卯", "癸卯", "乙亥", "己亥", "丁卯", "辛亥"], "7": ["乙卯", "癸卯", "丙辰", "丁卯", "戊辰", "庚辰", "壬辰"], "8": ["乙丑", "己巳", "庚申", "甲戌", "乙亥", "己亥", "丁丑", "己丑", "癸丑", "乙巳", "辛巳", "壬戌"], "9": ["丙午", "庚午", "壬午", "辛酉"], "10": ["甲子", "丙子", "庚子", "壬午", "戊子", "丁酉", "癸酉"], "11": ["乙丑", "丁丑", "甲戌", "乙亥", "癸丑", "己丑"], "12": ["乙卯", "辛卯", "癸卯", "庚申", "丙申", "戊申", "壬申"]}, "yi": [], "ji": ["建日", "破日", "收日", "平日", "执日", "天贼", "地贼", "受死", "月破", "月忌", "岁破", "五虚"], "note": "原书注：以上吉日不犯建、破、收、平、执、天贼、地贼、受死、月破、月忌、岁破、五虚；吉日只作参考，具体选日要避开对福主不利日。"}, "jiaqu": {"label": "嫁娶", "title": "嫁娶吉日", "desc": "原书每月嫁娶吉日（正月～四月页未在已收到书页内，待补；五～十二月已录入）。", "fixed": [], "monthly": {"5": ["甲戌", "丙戌", "戊戌", "甲申", "丙申", "乙未", "癸未"], "6": ["甲申", "甲戌", "戊戌", "壬戌", "乙未", "癸未", "乙酉", "癸酉"], "7": ["甲午", "戊午", "壬午", "乙未", "甲申", "壬申", "癸巳"], "8": ["甲申", "甲午", "戊午", "壬午", "甲辰", "壬辰"], "9": ["戊午", "庚午", "壬午", "辛未", "癸未", "辛卯", "癸卯", "癸巳"], "10": ["庚寅", "壬寅", "庚辰", "壬辰", "庚午", "壬午", "己卯", "辛卯", "癸卯"], "11": ["庚辰", "壬辰", "丁丑", "己丑", "辛丑"], "12": ["丙寅", "庚寅", "丁卯", "己卯", "辛卯", "丙辰", "庚辰"]}, "yi": [], "ji": [], "note": "本表正月～四月尚未取得原书页，暂缺；已录五～十二月。原图为“巳”字印作“已”，已按干支校为“巳”。"}, "xiaoli": {"label": "嫁娶小利日", "title": "嫁娶小利日", "desc": "原书“嫁娶小利日”：正日之外的小利之期，可与嫁娶吉日参照。", "fixed": [], "monthly": {"1": ["戊午", "壬子", "丙午", "壬午", "乙未", "辛未", "乙卯", "癸卯"], "2": ["戊子", "乙未", "癸丑"], "3": ["甲寅", "戊寅", "壬寅", "乙卯", "丁卯", "己卯", "丙午", "庚午"], "4": ["乙卯", "丁卯", "己卯", "辛卯", "癸卯"], "5": ["乙丑", "丁丑", "己丑", "辛丑", "癸丑", "己未"], "6": ["戊寅", "庚寅", "乙卯", "丁卯", "己卯", "辛卯", "癸卯", "己未"], "7": ["丙子", "壬子", "丙辰", "己未"], "8": ["乙丑", "丁丑", "己丑", "癸丑", "乙巳", "己巳", "戊戌"], "9": ["己卯", "己巳", "丙午", "己未"], "10": ["乙卯", "丁卯", "戊辰", "丁未", "辛未"], "11": ["甲辰", "丙辰", "戊辰"], "12": ["甲寅", "戊寅", "壬寅", "戊辰", "己巳", "癸巳", "乙卯"]}, "yi": [], "ji": [], "note": "原图“乙已、己已”按干支校为“乙巳、己巳”。"}, "liquan": {"label": "立券交易", "title": "立券交易吉日", "desc": "立契、签约、交易、买卖成交的择日。", "fixed": [], "monthly": {"1": ["丙子", "庚子", "壬子", "乙卯", "丁卯", "辛卯", "癸卯"], "2": ["甲寅", "丙寅", "庚寅", "壬寅", "丁未", "癸未", "乙亥", "丁亥", "辛亥", "癸亥"], "3": ["甲子", "丙子", "庚子", "壬子", "乙卯", "丁卯", "辛卯", "癸卯", "甲申", "壬午"], "4": ["丙子", "庚子", "乙卯", "丁卯", "辛卯", "癸卯", "乙丑", "丁丑", "辛丑", "癸丑", "甲辰", "丙辰", "庚辰", "壬辰", "庚午"], "5": ["甲寅", "丙寅", "庚寅", "壬寅", "丁丑", "壬辰", "壬午", "丁未", "辛未", "癸未"], "6": ["乙卯", "丁卯", "辛卯", "癸卯", "甲寅", "丙寅", "庚寅", "壬寅", "甲申", "辛酉"], "7": ["丙子", "庚子", "壬子", "乙卯", "丁卯", "辛卯", "癸卯", "甲辰", "丙辰", "庚辰", "壬午", "丁未", "辛未", "癸未"], "8": ["丁丑", "癸丑", "甲辰", "丙辰", "庚辰", "壬辰", "甲申", "乙亥", "乙巳", "丁巳", "辛巳", "癸巳"], "9": ["丙子", "庚子", "壬子", "壬午", "辛酉"], "10": ["甲子", "丙子", "庚子", "壬子", "壬午", "乙未", "癸未", "辛未", "辛酉"], "11": ["乙丑", "丁丑", "辛丑", "癸丑", "甲寅", "丙寅", "庚寅", "壬寅", "壬辰", "乙未", "丁未", "辛未"], "12": ["甲子", "丙子", "庚子", "壬子", "甲寅", "丙寅", "庚寅", "壬寅", "乙卯", "辛卯", "甲申", "丙申", "庚申", "壬申"]}, "yi": [], "ji": [], "note": "原书页首注：需要避开与福主不好的日；页末附：其他日子与福主相合、福主贵人禄马日、有利福主等日俱可。"}, "ruxue": {"label": "入学拜师", "title": "入学拜师吉日", "desc": "学生求师学艺，或晚辈、后学者向师傅拜受教育和接收新知识等用事。", "fixed": ["甲戌", "乙亥", "丙子", "癸未", "甲申", "丁亥", "乙卯", "辛卯", "癸卯", "己未", "丙申", "甲辰", "丙辰", "壬辰", "乙巳", "丙午", "丁未", "甲寅", "庚寅", "庚申", "辛酉"], "monthly": {"1": ["丙午", "庚午", "丁未", "癸未", "丁酉", "癸酉", "乙卯", "甲子", "丙子", "庚子", "壬子"], "2": ["甲寅", "壬寅", "乙未", "丁未", "辛未", "癸未", "丁丑", "癸丑", "甲戌", "乙亥", "辛亥"], "3": ["甲申", "丁酉", "己酉", "癸酉"], "4": ["甲子", "丙子", "丁丑", "癸丑", "甲戌", "庚午", "乙卯", "丁卯", "己卯", "癸卯"], "5": ["戊寅", "庚寅", "壬寅", "丙辰", "壬辰", "甲戌", "乙亥", "己未"], "6": ["甲寅", "庚寅", "壬寅", "甲申", "庚申", "乙亥", "乙卯", "丁卯", "癸卯"], "7": ["丙子", "庚子", "壬子", "甲午", "丙午", "壬午", "丙辰", "壬辰", "丁未", "癸未"], "8": ["庚寅", "壬寅", "丙辰", "壬辰", "丁巳", "癸巳", "丁丑"], "9": ["庚子", "辛卯", "癸卯"], "10": ["甲子", "庚子", "辛卯", "癸卯", "壬辰", "乙未", "丁未", "辛未", "乙酉", "丁酉", "辛酉", "癸酉"], "11": ["甲戌", "丙戌", "庚戌", "壬辰", "甲申", "戊申", "庚申", "甲寅", "丙寅", "戊寅", "壬寅", "丙辰"], "12": ["甲寅", "戊寅", "庚寅", "壬寅", "乙卯", "辛卯", "甲申", "庚申", "甲午", "乙亥"]}, "yi": ["天德", "月德二德（合）", "六合", "要安", "黄道", "益后", "续世", "成日", "开日"], "ji": ["学生相冲日", "相刑日", "三煞日", "赤口", "四正废", "受死", "大败", "破日", "平日", "收日", "闭日"], "note": "原书注：如是机构或国家规定入学的则无忌日，可用吉时。原书注：需要避开与学生的日；寅申巳亥四长生日为大吉。"}, "xiuchufang": {"label": "修厨房", "title": "修厨房吉日", "desc": "原书「每月修厨房吉日」表：厨灶间修整、重砌、改造可参考。", "fixed": [], "monthly": {"1": ["甲午", "丙午", "庚午", "乙酉", "丁酉", "辛未"], "2": ["甲寅", "丙寅", "戊寅", "甲申", "乙丑", "丁丑", "己丑", "癸丑", "辛未", "癸未", "丁未"], "3": ["甲申", "丙申", "乙巳", "己巳", "癸巳", "丙子", "戊子", "壬子"], "4": ["丙子", "戊子", "丁卯", "己卯", "丁丑", "癸丑", "戊申", "庚申", "丙午", "壬午", "己丑"], "5": ["甲寅", "丙寅", "戊寅", "庚寅", "壬寅", "丁未", "癸未", "甲戌", "戊戌", "乙亥"], "6": ["甲寅", "丙寅", "戊寅", "丙申", "庚申", "壬申", "乙亥", "辛亥"], "7": ["丙子", "戊子", "壬子", "丙辰", "辛未", "乙未", "丁未", "丁卯"], "8": ["丙寅", "戊寅", "庚寅", "壬寅", "丁丑", "癸丑", "己巳", "癸巳", "甲辰", "丙辰", "乙亥"], "9": ["甲午", "丙午", "庚午", "辛卯", "癸卯", "乙亥", "丁亥", "辛亥"], "10": ["丙子", "戊子", "壬子", "甲午", "庚午", "乙未", "辛未", "丁未", "乙酉", "癸酉"], "11": ["甲寅", "丙寅", "庚寅", "壬寅", "甲辰", "丙辰", "壬辰", "甲申", "甲戌", "丙戌", "庚戌"], "12": ["甲寅", "丙寅", "壬寅", "戊寅", "乙巳", "癸巳", "甲申", "丙申", "庚申"]}, "yi": [], "ji": [], "note": "原书表：正月、二月两列干支顺序按原文照录；修厨灶另宜避与仙命、福主相冲及三煞。"}, "dongtu": {"label": "动土", "title": "动土吉日", "desc": "原书「每月动土吉日」表：动土、开挖、修造起基可参考。", "fixed": [], "monthly": {"1": ["甲子", "丙子", "壬子", "己未", "辛未", "癸未", "丁未", "丙午", "壬午", "辛卯"], "2": ["乙丑", "丁丑", "壬寅", "庚寅", "丁未", "辛未", "癸未", "甲申", "丙寅"], "3": ["甲子", "丙子", "壬子", "丁卯", "癸巳", "丁酉", "丁巳", "甲申", "庚子", "庚午"], "4": ["甲子", "丙子", "戊子", "庚子", "乙丑", "辛丑", "癸丑", "甲戌", "壬戌"], "5": ["乙丑", "己丑", "甲寅", "丙寅", "庚寅", "辛未", "乙亥", "辛亥", "丙辰", "壬辰"], "6": ["乙亥", "辛亥", "乙卯", "甲申", "甲寅", "丙寅", "庚申", "辛亥", "丁卯"], "7": ["甲子", "丙子", "庚子", "壬子", "庚午", "辛未", "丁未", "壬辰", "丙辰", "丁酉"], "8": ["乙丑", "丁丑", "丙子", "壬寅", "庚寅", "癸巳", "己巳", "丙辰", "壬辰", "癸丑"], "9": ["丁卯", "己卯", "辛卯", "癸卯", "庚午", "丙午", "丙辰", "壬辰", "丁酉", "癸酉"], "10": ["甲子", "癸酉", "辛酉", "壬午", "庚午", "甲戌", "壬子"], "11": ["丁未", "辛未", "甲寅", "丙寅", "庚寅", "壬辰", "丙辰", "乙亥", "辛亥", "癸巳"], "12": ["甲寅", "丙寅", "庚寅", "甲申", "庚申", "癸巳", "己巳", "甲午", "丙午", "壬午"]}, "yi": [], "ji": [], "note": "原书页首注：需要避开与福主不好的日；页末附：其他日子与福主相合、福主贵人禄马日、有利福主等日俱可。"}, "shuzao": {"label": "竖造上梁", "title": "竖造（建造·修造·上梁）吉日", "desc": "原书「每月竖造吉日」表：起屋、竖柱上梁、修造动土可参考。", "fixed": [], "monthly": {"1": ["甲子", "丙子", "戊子", "壬子", "乙酉", "丁酉", "癸酉", "丁未", "辛未"], "2": ["乙丑", "丁丑", "己丑", "辛丑", "癸丑", "丁未", "己未", "癸未", "甲申", "戊申"], "3": ["乙巳", "己巳", "癸巳", "甲申", "丙申", "庚申", "戊申"], "4": ["甲子", "丙子", "戊子", "庚子", "丁丑", "癸丑", "乙卯", "己卯", "丁卯", "辛卯"], "5": ["乙未", "丁未", "辛未", "癸未", "甲戌", "丙戌", "庚戌", "壬戌"], "6": ["甲寅", "丙寅", "壬寅", "丙申", "戊申", "庚申", "丁亥", "辛亥"], "7": ["甲子", "丙子", "戊子", "庚子", "壬子", "乙未", "丁未", "辛未", "丁卯"], "8": ["乙丑", "丁丑", "辛丑", "癸丑", "丙寅", "庚寅", "壬寅", "丙辰", "庚辰", "壬辰"], "9": ["辛卯", "癸卯", "甲午", "丙午", "戊午", "庚午", "壬午", "乙亥", "丁亥", "辛亥"], "10": ["甲子", "丙子", "戊子", "庚子", "庚午", "壬午", "丁未", "己未", "辛未"], "11": ["甲寅", "丙寅", "庚寅", "壬寅", "甲戌", "丙戌", "庚戌", "壬戌", "戊戌"], "12": ["甲寅", "丙寅", "壬寅", "乙巳", "己巳", "癸巳", "甲申", "丙申", "庚申"]}, "yi": [], "ji": [], "note": "原书页末附：其他日子与福主相合、福主贵人禄马日、有利福主等日俱可。竖造动土宜避与仙命、福主相冲及三煞、岁破。"}, "ruzhi": {"label": "入宅归火", "title": "入宅（移徙·归火）吉日", "desc": "原书［逐月入宅吉日］移徙同居处同看：入宅、移徙、归火（入火）共用此表。", "fixed": [], "monthly": {"1": ["丙午", "丁酉", "癸酉", "癸卯"], "2": ["乙丑", "己未", "丁未", "辛未", "癸未", "丙申", "丁亥", "己亥"], "3": ["己巳", "乙巳", "丁酉"], "4": ["甲子", "庚子", "甲午", "丙午", "丙子", "癸卯", "乙卯", "辛卯"], "5": ["壬辰", "丙辰", "乙巳", "己巳", "癸未", "辛未", "丁未", "己未", "丙申", "戊申", "己亥", "丁亥", "甲戌"], "6": ["戊寅", "甲寅", "丙申", "癸酉"], "7": ["甲子", "丙子", "壬子", "庚子", "癸卯", "辛未", "丁未"], "8": ["乙丑", "壬辰", "庚辰", "丙辰", "乙巳", "己巳", "甲戌", "己亥"], "9": ["辛卯", "癸卯", "丁亥", "甲午", "丙午", "戊午", "庚午", "壬午"], "10": ["庚子", "壬子", "庚午", "甲午"], "11": ["乙丑", "壬辰", "丙辰", "辛未", "癸未", "壬申", "丙申", "戊申", "辛巳"], "12": ["甲寅", "戊寅", "乙巳", "己巳", "甲午", "丙申"]}, "yi": [], "ji": [], "note": "九月末位「五午日」即五个午日：甲午、丙午、戊午、庚午、壬午；入宅另需避与仙命、福主相冲之日。"}, "shangguan": {"label": "上官赴任", "title": "上官赴任择日", "desc": "古代指接受任命、奔赴新岗位任职；现在升职、入职、面试、外地新工作等可参考。", "fixed": ["甲子", "丙子", "戊子", "庚子", "壬子", "丁卯", "戊辰", "乙亥", "辛亥", "己卯", "丙午", "壬午", "甲申", "庚申", "丙戌", "丙寅", "壬寅", "癸丑", "辛酉"], "monthly": {"1": ["乙卯", "丁卯", "己卯", "辛卯", "癸卯", "丁未", "辛未", "癸未", "丙辰"], "2": ["乙丑", "丁丑", "己丑", "辛丑", "癸丑", "乙未", "丁未", "癸未", "甲戌", "丙戌", "庚戌", "乙亥"], "3": ["丙寅", "庚寅", "壬寅", "庚子", "壬子", "丁巳", "己巳", "癸巳"], "4": ["甲子", "丙子", "庚子", "甲午", "丙午", "戊午", "庚午", "乙酉", "丁酉", "甲戌"], "5": ["甲寅", "丙寅", "戊寅", "庚寅", "壬寅", "丙辰", "壬辰", "丙戌", "乙亥"], "6": ["甲子", "丙子", "庚子", "壬子", "甲寅", "丙寅", "庚寅", "壬寅", "甲申", "丙申", "庚申", "壬申", "丁巳", "己巳", "乙亥", "丁亥", "辛亥"], "7": ["甲子", "丙子", "庚子", "壬子", "丙辰", "壬辰", "乙未", "辛未", "癸未"], "8": ["丙寅", "庚寅", "壬寅", "甲申", "乙丑", "丁丑", "癸丑", "壬戌", "乙亥"], "9": ["甲申", "丙申", "庚申", "戊申", "乙亥", "丁亥", "己亥", "辛亥", "乙卯", "丁卯", "辛卯", "癸卯", "丙午", "庚午"], "10": ["甲子", "丙子", "庚子", "壬子", "己卯", "癸卯", "乙酉", "丁酉", "辛酉", "癸酉"], "11": ["甲寅", "丙寅", "庚寅", "戊寅", "壬寅", "壬辰"], "12": ["甲寅", "丙寅", "壬寅", "甲午", "丙午", "戊午", "庚午", "辛卯", "乙巳", "丁巳", "甲申", "庚申"]}, "yi": ["天德", "月德", "天德合", "月德合", "天赦", "天愿", "天恩", "月恩", "四相", "时德", "吉期日", "官日", "建日", "开日"], "ji": ["三煞", "月刑", "月厌", "四废", "往亡", "破日", "平日", "收日", "满日", "闭日"], "note": "其他日子与福主相合、福主禄马日、有利福主等日俱可。"}, "anchuang": {"label": "安床", "title": "安床吉日", "desc": "按原书每月安床吉日表查询。", "fixed": [], "monthly": {"1": ["乙卯", "丁酉", "癸酉", "乙丑", "丁丑", "癸丑", "己卯", "辛卯"], "2": ["寅", "丙寅", "壬寅", "乙未", "丁未", "己未", "乙亥", "丁亥"], "3": ["甲子", "丙子", "庚子", "壬子", "癸卯", "乙卯", "己卯", "辛卯", "乙巳", "丁巳"], "4": ["甲子", "丙子", "庚子", "丁丑", "乙卯", "辛卯", "庚午", "甲辰", "丙辰", "丙午"], "5": ["甲寅", "丙寅", "庚寅", "壬寅", "壬辰", "甲辰", "丙辰", "丑未"], "6": ["甲寅", "丙寅", "壬寅", "乙亥", "丁亥", "癸丑", "丑卯"], "7": ["甲子", "丙子", "壬子", "庚子", "丙辰", "庚辰"], "8": ["乙丑", "丁丑", "辛丑", "癸丑", "己丑", "甲辰", "丙辰", "壬辰", "庚辰"], "9": ["甲午", "庚午", "丙午", "辛卯", "辛酉", "丁酉", "癸酉", "乙亥", "丁亥"], "10": ["甲子", "丙子", "庚子", "乙未", "辛未"], "11": ["甲寅", "丙寅", "庚寅", "乙巳", "己巳", "辛未", "乙亥", "丁亥"], "12": ["甲子", "丙子", "壬子", "甲寅", "丙寅"]}, "yi": [], "ji": [], "note": "上述吉日还需参合本命造，能相合相生，不冲不克而不乱。原图“丑未”“丑卯”等字形按原图保留，建议结合原书复核。"}, "anzang": {"label": "安葬", "title": "安葬吉日", "desc": "按原书每月安葬吉日表查询；安葬还需遵守当地殡葬法规。", "fixed": [], "extra": ["庚午", "壬辰", "甲辰", "己巳", "甲寅", "丙辰", "庚寅"], "monthly": {"1": ["乙卯", "丁卯", "辛卯", "癸卯", "丙午", "戊午", "壬午", "乙酉", "癸酉"], "2": ["甲寅", "丙寅", "庚寅", "壬寅", "丁未", "己未", "癸未", "甲申", "丙申", "壬申"], "3": ["甲子", "丙子", "庚子", "壬子", "乙酉", "丁酉", "辛酉", "癸酉", "甲午", "丙午", "庚午", "壬午", "乙卯", "丁卯", "辛卯", "癸卯"], "4": ["甲午", "庚午", "戊午", "乙丑", "丁丑", "辛丑", "癸丑", "庚子", "庚午", "辛酉", "癸酉"], "5": ["甲寅", "丙寅", "庚寅", "甲申", "丙申", "庚申", "壬申", "戊申"], "6": ["甲寅", "丙寅", "庚寅", "壬寅", "乙卯", "丁卯", "辛卯", "癸卯", "甲申", "丙申", "庚申", "壬申"], "7": ["丙子", "壬子", "丙辰", "壬辰", "乙卯", "丁卯", "辛卯", "乙酉", "丁酉", "己酉", "癸酉"], "8": ["甲寅", "丙寅", "戊寅", "庚寅", "壬寅", "丁丑", "癸丑", "丙辰", "壬辰", "甲申", "丙申", "戊申", "庚申", "壬申"], "9": ["庚子", "壬子", "乙卯", "丁卯", "辛卯", "癸卯", "甲寅", "丙寅", "庚寅", "壬寅", "甲午", "庚午", "乙酉", "丁酉"], "10": ["甲子", "庚子", "乙卯", "丁卯", "辛卯", "癸卯", "乙未", "丁未", "辛未", "癸未", "甲午", "壬午"], "11": ["甲寅", "丙寅", "庚寅", "甲辰", "丙辰", "壬辰", "甲申", "丙申", "庚申", "壬申"], "12": ["甲寅", "丙寅", "庚寅", "壬寅", "乙卯", "丁卯", "辛卯", "甲午", "丙午", "庚午", "壬午"]}, "yi": [], "ji": [], "note": "需要避开与仙命、福主不好的日。原图页首另见“次吉日”：庚午、壬辰、甲辰、己巳、甲寅、丙辰、庚寅；因标题和前文有裁切，未作为主吉日判定。"}, "potu": {"label": "破土", "title": "破土吉日", "desc": "按原书每月破土吉日表查询。", "fixed": [], "monthly": {"1": ["乙卯", "丁卯", "己卯", "辛卯", "癸卯", "丙午", "壬午", "乙酉", "丁酉", "己酉", "辛酉", "癸酉"], "2": ["甲寅", "丙寅", "戊寅", "庚寅", "壬寅", "甲午", "丙午", "庚午", "壬午", "甲申", "丙申", "戊申", "庚申", "壬申"], "3": ["丙子", "庚子", "壬子", "丙午", "庚午", "壬午", "甲申", "丙申", "庚申", "壬申"], "4": ["甲子", "庚子", "乙丑", "癸丑", "甲辰", "戊辰", "庚辰", "甲午", "庚午", "壬午"], "5": ["甲申", "丙申", "庚申", "壬申", "乙丑", "甲寅", "丙寅", "庚寅", "壬寅"], "6": ["甲寅", "丙寅", "庚寅", "壬寅", "乙卯", "丁卯", "辛卯", "癸卯", "甲申", "丙申", "庚申", "壬申"], "7": ["丙子", "壬子", "丙辰", "戊辰", "壬辰", "乙酉", "丁酉", "己酉", "辛酉", "癸酉"], "8": ["甲寅", "丙寅", "戊寅", "庚寅", "壬寅", "癸丑", "甲辰", "丙辰", "戊辰", "壬辰", "甲申", "丙申", "戊申", "庚申", "壬申"], "9": ["丙寅", "庚寅", "壬寅", "乙卯", "丁卯", "辛卯", "癸卯", "甲午", "丙午", "壬午", "乙酉", "丁酉", "辛酉", "癸酉"], "10": ["甲子", "乙卯", "丁卯", "己卯", "辛卯", "癸卯", "甲午", "庚午", "乙未", "丁未", "己未"], "11": ["甲寅", "丙寅", "庚寅", "甲辰", "丙辰", "戊辰", "壬辰", "甲申", "丙申", "庚申", "壬申", "乙未", "己未"], "12": ["甲寅", "丙寅", "庚寅", "壬寅", "甲申", "丙申", "庚申", "壬申", "乙酉", "丁酉", "辛酉", "癸酉", "甲午", "丙午", "庚午", "壬午"]}, "yi": [], "ji": [], "note": "需要避开与仙命、福主不好的日。"}};
const EV_MONTH_CN=['正','二','三','四','五','六','七','八','九','十','冬','腊'];
let evCurrent='ruzhi';
function evEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function evLunarMonth(text){
  const t=String(text||'');
  if(t.includes('正月'))return 1;
  if(t.includes('二月'))return 2;
  if(t.includes('三月'))return 3;
  if(t.includes('四月'))return 4;
  if(t.includes('五月'))return 5;
  if(t.includes('六月'))return 6;
  if(t.includes('七月'))return 7;
  if(t.includes('八月'))return 8;
  if(t.includes('九月'))return 9;
  if(t.includes('十月'))return 10;
  if(t.includes('冬月'))return 11;
  if(t.includes('腊月'))return 12;
  const m=t.match(/([一二三四五六七八九十]+)月/);
  if(!m)return null;
  const map={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10};
  return map[m[1]]||null;
}
function evDayInfo(dateStr){
  const idx=byDate[dateStr];
  if(idx!=null){
    const d=DATA[idx];
    return {gz:String(d[14]||'').split(/\s+/)[2]||'',lunar:d[3]||'',jian:d[5]||'',row:d};
  }
  return {gz:'',lunar:'',jian:'',row:null};
}
function requireBookDate(ds,box){
 if(byDate[ds]!=null)return true;
 document.getElementById(box).textContent='该功能只收录 2026-01-01 至 2100-12-31，请重新选日。';return false;
}












function evPillarMatch(entry,gz){
  if(!entry||!gz)return false;
  if(entry===gz)return true;
  return entry.length===1 && gz.length===2 && gz.charAt(1)===entry;
}
function evYearBranch(year){
  if(!/^\d{4}$/.test(String(year||'')))return '';
  const i=((Number(year)-4)%60+60)%60;
  return ZHI[i%12];
}
function evClash(a,b){
  const map={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
  return map[a]===b;
}
const GEN_RULES={
  jiehun:{label:'结婚',kw:['结婚','嫁娶'],desc:'按万年历宜忌（嫁娶）筛选，评级看黄道、吉宿、三煞、岁破、五黄、破危。'},
  kaishi:{label:'开市',kw:['开市'],desc:'按万年历宜忌（开市）筛选，评级同上。'},
  chuxing:{label:'出行',kw:['出行'],desc:'按万年历宜忌（出行）筛选，评级同上。'},
};
let evMode='day';
let evCalMode='g';
function evRule(key){return GEN_RULES[key]||EVENT_RULES[key];}
/* ---- 红嘴朱雀民俗忌（初一不嫁娶、初九不上梁、十七不安葬、廿五不搬家） ---- */
function evLunarDayNum(lunar){
  if(!lunar) return null;
  const DIG='一二三四五六七八九';
  let t=String(lunar);
  const mi=t.lastIndexOf('月'); if(mi>-1) t=t.slice(mi+1);
  t=t.replace(/^闰/,'').trim();
  if(t==='三十')return 30;
  if(t==='初十')return 10;
  const m1=t.match(/^初([一二三四五六七八九])$/); if(m1)return DIG.indexOf(m1[1])+1;
  if(t==='十')return 10;
  const m2=t.match(/^十([一二三四五六七八九])$/); if(m2)return 10+DIG.indexOf(m2[1])+1;
  if(t==='二十'||t==='廿')return 20;
  const m3=t.match(/^廿([一二三四五六七八九])$/); if(m3)return 20+DIG.indexOf(m3[1])+1;
  const m4=t.match(/^(2[0-9]|[1-9])$/); if(m4)return Number(m4[1]);
  return null;
}
const CZRULES={1:'嫁娶',9:'上梁',17:'安葬',25:'搬家'};
const CZMEMO='民俗红嘴朱雀：农历初一不嫁娶，初九不上梁，十七不安葬，廿五不搬家。';
const CZCAT={jiaqu:'嫁娶',jiehun:'嫁娶',xiaoli:'嫁娶',dinghun:'嫁娶',anzang:'安葬',shuzao:'上梁',ruzhi:'搬家'};
function evCzCheck(key,row){
  const day=evLunarDayNum(row?row[3]:'');
  if(day==null) return [];
  const dayWord=['','初一','初二','初三','初四','初五','初六','初七','初八','初九','初十'][day]||'';
  const hitDay=day in CZRULES;
  const item=CZCAT[key]||'';
  const out=[];
  if(hitDay) out.push('农历'+ (day<=10?dayWord:day===17?'十七':day===25?'廿五':day+'日') +'：民俗忌'+CZRULES[day]+'（红嘴朱雀）。');
  if(hitDay && item && CZRULES[day]!==item) out.push('本事项为「'+item+'」，与当日民俗忌事项不同，仅提醒不作全禁。');
  return out;
}

function evIsGen(key){return !!GEN_RULES[key];}
function evDayPillar(d){return String(d[14]||'').split(/\s+/)[2]||'';}
function evGenHit(d,rule){
  const yi=String(d[16]||''), ji=String(d[17]||'');
  const allIn=rule.kw.every(k=>yi.indexOf(k)>-1) && rule.kw.every(k=>ji.indexOf(k)===-1);
  const anyIn=rule.kw.some(k=>yi.indexOf(k)>-1) && rule.kw.every(k=>ji.indexOf(k)===-1);
  return rule.kw.length>1?(allIn||anyIn):anyIn;
}
function evGroupOf(k){ return (typeof window.__czGroup==='function')?window.__czGroup(k):'其他事项'; }
function evRenderCats(){
  const box=document.getElementById('evCats');
  const all=Object.assign({},EVENT_RULES,GEN_RULES);
  const ORDER=['ruzhi','shuzao','dongtu','xiuchufang','dinghun','jiehun','jiaqu','xiaoli','ruxue','liquan','kaiye','chuxingqc','qiufu','gouche','shangguan','anchuang','anzang','potu','kaishi','chuxing'];
  const keys=ORDER.filter(k=>all[k]).concat(Object.keys(all).filter(k=>ORDER.indexOf(k)<0));
  const sel=document.getElementById('evGroup');
  const g=sel?sel.value:'';
  const groups=(window.__czGroups||['其他事项']);
  const shown=g?keys.filter(k=>evGroupOf(k)===g):keys;
  const byG={};
  shown.forEach(k=>{ const gg=evGroupOf(k); (byG[gg]=byG[gg]||[]).push(k); });
  const order=groups.filter(x=>byG[x]).concat(Object.keys(byG).filter(x=>groups.indexOf(x)<0));
  let html='';
  order.forEach(gg=>{
    if(!g) html+='<div class="ev-gsep">'+evEsc(gg)+'</div>';
    html+=byG[gg].map(k=>'<button type="button" class="ev-cat'+(k===evCurrent?' on':'')+'" data-k="'+k+'">'+evEsc(all[k].label)+'</button>').join('');
  });
  box.innerHTML=html||'<div class="ev-gsep">该分组暂无事项</div>';
  box.querySelectorAll('.ev-cat').forEach(b=>b.onclick=()=>{evCurrent=b.dataset.k;evRenderCats();evRender();});
}
function evRenderMonthOptions(selected){
  const sel=document.getElementById('evMonth');
  if(!sel) return;
  sel.innerHTML=EV_MONTH_CN.map((m,i)=>'<option value="'+(i+1)+'"'+(selected===i+1?' selected':'')+'>'+m+'月</option>').join('');
}
/* ================= 择日格局集锦 · 时辰自动配格 ================= */
const GJ_LU={甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'};
const GJ_ZHI_EX={子:0,丑:1,寅:2,卯:3,辰:4,巳:5,午:6,未:7,申:8,酉:9,戌:10,亥:11};
const GJ_SHEN=['青龙','明堂','天刑','朱雀','金匮','天德','白虎','玉堂','天牢','玄武','司命','勾陈'];
const GJ_SHEN_GOOD=['青龙','明堂','金匮','天德','玉堂','司命'];
/* 青龙起例：按日支定起时支 */
const GJ_START={寅:0,申:0,卯:2,酉:2,辰:4,戌:4,巳:6,亥:6,子:8,午:8,丑:10,未:10};
function gjCtx(gz,mz,yg,lm){
  const dg=gz[0]||'', dz=gz[1]||'';
  return {gz,dg,dz,mz,lm,yg};
}
function gjTimeGZ(tg,hi){return GAN[(tg*2+hi)%10]+ZHI[hi];}
/* 规则：fn(ctx, hg, hz, hgz) */
const GJ_RULES=[
    ['日禄归时（青云得路）',(c,h,hz)=>GJ_LU[c.dg]===hz],
 ['六甲趋乾',(c,h,hz)=>c.dg==='甲'&&hz==='亥'],
 ['日出扶桑',(c,h,hz)=>c.dg==='甲'&&['寅','卯'].includes(hz)],
 ['玉兔望月（兔入月宫）',(c,h,hz)=>c.dz==='卯'&&hz==='未'],
 ['拱禄拱贵',(c,h,hz)=>c.gz==='甲寅'&&hz==='子'],
 ['三德开花',(c,h,hz)=>(c.dz==='寅'&&['丙','丁'].includes(h))||(c.dg==='乙'&&hz==='卯')],
 ['荣华高迁',(c,h,hz)=>['甲','乙'].includes(c.dg)&&['寅','卯','辰'].includes(c.mz)&&['寅','卯'].includes(hz)],
 ['龙虎排衙',(c,h,hz)=>(c.dz==='寅'&&hz==='辰')||(c.dz==='辰'&&hz==='寅')],
  ['金马嘶凤',(c,h,hz)=>['甲午','庚午'].includes(c.gz)&&hz==='巳'],
 ['龙虎朝天',(c,h,hz)=>['寅','辰'].includes(c.dz)&&hz==='亥'],
 ['重印逢财',(c,h,hz,hgz)=>c.gz==='甲辰'&&hgz==='壬申'],
 ['日贵居时',(c,h,hz)=>(c.dg==='甲'&&['丑','未'].includes(hz))||(c.dg==='乙'&&hz==='申')],
 ['六乙鼠贵',(c,h,hz)=>c.dg==='乙'&&hz==='子'],
 ['罗纹交贵',(c,h,hz,hgz)=>(c.gz==='甲子'&&hgz==='乙丑')||(c.gz==='己巳'&&hgz==='壬申')],
 ['胞胎逢印（禄享千钟）',(c,h,hz,hgz)=>(c.dg==='甲'&&hgz==='癸酉')||(c.dg==='庚'&&hgz==='己卯')||(c.gz==='己巳'&&hgz==='壬申')],
 ['纳粟秦名',(c,h,hz,hgz)=>c.gz==='己丑'&&hgz==='乙丑'],
 ['虎卧凤阁',(c,h,hz)=>(c.dz==='寅'&&hz==='酉')||(c.dz==='酉'&&hz==='寅')],
 ['日出中天',(c,h,hz)=>c.dg==='丙'&&hz==='午'],
 ['风月双清',(c,h,hz)=>(c.dz==='巳'&&hz==='未')||(c.dz==='未'&&hz==='巳')],
 ['日月齐明',(c,h,hz)=>c.dz==='午'&&hz==='未'],
 ['水通天河',(c,h,hz)=>['丙午','丁未'].includes(c.gz)&&['壬','癸'].includes(h)],
 ['二德开花',(c,h,hz,hgz)=>c.dg==='丙'&&hgz==='丁卯'],
 ['宫过长生',(c,h,hz,hgz)=>c.dg==='丁'&&hgz==='壬申'],
 ['财遇长生',(c,h,hz)=>c.dg==='丙'&&hz==='寅'],
 ['真武当权',(c,h,hz)=>c.dz==='午'&&['壬','癸'].includes(h)],
 ['日丽天门',(c,h,hz)=>c.dg==='丙'&&hz==='亥'],
 ['禄马同乡',(c,h,hz)=>(c.gz==='丁卯'&&hz==='巳')||(c.gz==='壬午'&&hz==='辰')],
 ['日照龙门',(c,h,hz)=>c.dg==='丙'&&hz==='辰'],
 ['蛇入龙宫',(c,h,hz)=>(c.dz==='巳'&&hz==='辰')||(c.dz==='辰'&&hz==='巳')],
 ['禄元临宫',(c,h,hz)=>c.dg==='丙'&&hz==='巳'],
 ['龙蛇聚会',(c,h,hz)=>c.dz==='辰'&&hz==='巳'],
 ['龙马负图',(c,h,hz)=>c.dz==='辰'&&hz==='午'],
 ['龙吟凤阁（龙飞凤格）',(c,h,hz)=>c.dz==='辰'&&hz==='酉'],
 ['飞龙在天（龙跃天门）',(c,h,hz)=>c.dz==='辰'&&hz==='亥'],
 ['天开地辟',(c,h,hz)=>(c.dz==='丑'&&hz==='子')||(c.dz==='子'&&hz==='丑')],
 ['日照寒潭',(c,h,hz)=>c.gz==='己未'&&['申','酉'].includes(hz)],
  ['龙吟虎啸',(c,h,hz)=>c.dz==='辰'&&hz==='寅'],
 ['库合同情',(c,h,hz)=>c.dg==='庚'&&hz==='丑'],
 ['忠臣入庙',(c,h,hz,hgz)=>c.gz==='庚戌'&&hgz==='丁丑'],
 ['六阴朝阳',(c,h,hz)=>c.dg==='辛'&&['戌','子'].includes(hz)],
 ['贵人逢印',(c,h,hz)=>['申','酉'].includes(c.dz)&&['戌','亥'].includes(hz)],
 ['金凤嘶风',(c,h,hz)=>c.dz==='酉'&&hz==='巳'],
 ['金鸡唱马／金凤朝阳',(c,h,hz)=>c.dz==='酉'&&hz==='午'],
 ['龙凤双飞',(c,h,hz)=>c.dz==='酉'&&hz==='辰'],
 ['西方提瑞',(c,h,hz)=>c.dz==='酉'&&hz==='酉'],
 ['门充驿马',(c,h,hz,hgz)=>c.gz==='庚子'&&hgz==='丁丑'],
  ['剑冲牛斗',(c,h,hz,hgz)=>c.gz==='壬申'&&hgz==='辛丑'],
 ['步上青云',(c,h,hz)=>['壬','癸'].includes(c.dg)&&c.mz==='子'&&['申','辰','亥','子','丑'].includes(hz)],
 ['双龙聚会',(c,h,hz)=>c.gz==='壬辰'&&hz==='辰'],
 ['禄贵支驰',(c,h,hz)=>c.gz==='癸卯'&&hz==='卯'],
  ['圣人配齐',(c,h,hz)=>['壬午','癸丑'].includes(c.gz)&&['丙','癸'].includes(h)],
 ['花红柳绿',(c,h,hz,hgz)=>c.gz==='壬午'&&hgz==='癸未'&&['寅','卯','辰'].includes(c.mz)],
 ['魁罡指南',(c,h,hz)=>c.gz==='癸丑'&&['巳','午'].includes(hz)],
 ['花柳逢春',(c,h,hz)=>['壬午','癸未'].includes(c.gz)&&hz==='申'],
 ['天清地宝',(c,h,hz,hgz)=>c.gz==='壬申'&&hgz==='辛亥'],
 ['富贵到从',(c,h,hz)=>c.gz==='壬寅'&&hz==='卯'],
 ['拔茅莲茹',(c,h,hz)=>c.dg==='壬'&&h==='乙'||c.dg==='癸'&&h==='甲'],
 ['时带日贵',(c,h,hz)=>['丑','未'].includes(c.dz)&&['甲','戊','庚'].includes(h)],
 ['高官显爵',(c,h,hz,hgz)=>c.gz==='甲寅'&&hgz==='辛未'],
     ];

const GJ_DAY=[
 ['岁德吉日',(c)=>(['甲','己'].includes(c.yg)&&c.dg==='甲')||(['乙','庚'].includes(c.yg)&&c.dg==='乙')||(['丙','辛'].includes(c.yg)&&c.dg==='丙')||(['丁','壬'].includes(c.yg)&&c.dg==='丁')||(['戊','癸'].includes(c.yg)&&c.dg==='戊')],
 ['岁德合日',(c)=>(['甲','己'].includes(c.yg)&&c.dg==='己')||(['乙','庚'].includes(c.yg)&&c.dg==='庚')||(['丙','辛'].includes(c.yg)&&c.dg==='辛')||(['丁','壬'].includes(c.yg)&&c.dg==='壬')||(['戊','癸'].includes(c.yg)&&c.dg==='癸')],
 ['曲直仁寿',(c)=>['甲','乙'].includes(c.dg)&&['寅','卯','辰','亥','未'].includes(c.dz)],
 ['天地合日',(c)=>c.gz==='甲寅'||c.gz==='乙卯'],
 ['人民吉日',(c)=>['戊寅','己卯'].includes(c.gz)],
 ['润下智临',(c)=>['壬','癸'].includes(c.dg)&&['申','子','辰'].includes(c.mz)],
 ['财官双美',(c)=>c.gz==='癸巳'],
 ['焰上有礼',(c)=>['巳','午','未'].includes(c.dz)&&['寅','午','戌'].includes(c.mz)],
 ['从革主义',(c)=>['庚','辛'].includes(c.dg)&&['巳','酉','丑'].includes(c.mz)],
 ['南域显达',(c)=>['丙','丁'].includes(c.dg)&&['巳','午','未'].includes(c.dz)],
 ['信全稼穑',(c)=>['戊','己'].includes(c.dg)&&['辰','戌','丑','未'].includes(c.dz)],
 ['岁德合（乙庚年庚日）',(c)=>(['乙','庚'].includes(c.yg)&&c.dg==='庚')]
];
function gjHourInfo(info){
  const gz=info.gz||'', row=info.row;
  if(!gz||gz.length<2) return null;
  const tg=row?Number(row[20]):(GAN.indexOf(gz[0]));
  const yearGZ=row?String(row[14]||'').split(' ')[0]:'';
  const monthGZ=row?String(row[14]||'').split(' ')[1]||'':'';
  const ctx=gjCtx(gz, monthGZ?monthGZ[1]:'', yearGZ?yearGZ[0]:'', info.lm||0);
  const start=GJ_START[gz[1]]!=null?GJ_START[gz[1]]:0;
  const rows=[];
  for(let hi=0;hi<12;hi++){
    const hg=GAN[(tg*2+hi)%10], hz=ZHI[hi], hgz=hg+hz;
    const shen=GJ_SHEN[((hi-start)%12+12)%12];
    const good=GJ_SHEN_GOOD.includes(shen);
    const hits=GJ_RULES.filter(r=>{try{return r[1](ctx,hg,hz,hgz,hi);}catch(e){return false;}}).map(r=>r[0]);
    rows.push({hi,hg,hz,hgz,shen,good,hits});
  }
  const dayHits=GJ_DAY.filter(r=>{try{return r[1](ctx);}catch(e){return false;}}).map(r=>r[0]);
  return {ctx,rows,dayHits};
}

function gjRowBrief(d){
  const gz=evDayPillar(d);
  const o=gjHourInfo({gz,row:d,lm:evLunarMonth(d[3])||0});
  if(!o) return '';
  const best=o.rows.filter(r=>r.hits.length);
  if(!best.length) return o.dayHits.length?'｜成格 '+o.dayHits[0]:'';
  return '｜成格 '+best.slice(0,3).map(r=>r.hgz+'（'+r.hits[0]+'）').join('、')+(best.length>3?'等'+best.length+'时':'');
}
/* 当日可用吉时：先取黄道六神吉时（青龙/明堂/金匮/天德/玉堂/司命），无则取成格时辰 */
function evGoodHours(d){
  const gz=evDayPillar(d);
  const o=gjHourInfo({gz,row:d,lm:evLunarMonth(d[3])||0});
  if(!o) return [];
  const good=o.rows.filter(r=>r.good).map(r=>r.hz+'时');
  if(good.length) return good;
  return o.rows.filter(r=>r.hits.length).map(r=>r.hz+'时');
}
/* 统一清单行：事项，公历YYYY-MM-DD，农历<农历日><日干支>，子时，辰时，巳时 */
function evLineText(rule,d){
  const hours=evGoodHours(d);
  const gz=evDayPillar(d);
  const label=rule.label||rule.title||'';
  return label+'，公历'+d[0]+'，农历'+d[3]+gz+'，'+(hours.length?hours.join('，'):'当日无通书吉时');
}
function gjHourBlock(info){
  const o=gjHourInfo(info);
  if(!o) return '';
  const best=o.rows.filter(r=>r.hits.length);
  const listHtml=o.rows.map(r=>{
    const cls=r.hits.length?' style="background:#fff6e2"':'';
    return `<tr${cls}><td style="white-space:nowrap">${r.hgz}时</td><td style="white-space:nowrap;color:${r.good?'#207539':'#8a8a8a'}">${r.shen}${r.good?'·吉':'·凶'}</td><td style="font-size:12.5px;color:#7a3b12">${r.hits.length?evEsc(r.hits.join('、')):'—'}</td></tr>`;
  }).join('');
  const dayLine=o.dayHits.length?'日柱本身成格：'+o.dayHits.join('、')+'。':'';
  const sum=dayLine+(best.length?`共 ${best.length} 个时辰成格：`+best.map(r=>r.hgz+'时→'+r.hits.join('/')).join('；'):'十二时辰未见时柱格局');
  return `<div class="ev-section" style="margin-top:12px">
  <h4>当日十二时辰 · 自动配格局</h4>
  <div class="ev-note">${evEsc(sum)}</div>
  <table class="ev-table" style="margin-top:6px;width:100%;font-size:13px"><tbody>${listHtml}</tbody></table>
  <div class="ev-note">时辰按日干起时（甲己起甲子）自动排出；格局依《克择讲议注解（下）》所录条目判定，仅取日柱与时柱可定者，需四柱齐全的格局（三奇、天干三朋、地支一气等）未列入。民俗文化参考。</div>
  </div>`;
}

function evInfoCard(rule,scope,ctx){
  const yi=(rule.yi||[]).map(x=>'<span class="ev-pip good">'+evEsc(x)+'</span>').join('');
  const ji=(rule.ji||[]).map(x=>'<span class="ev-pip bad">'+evEsc(x)+'</span>').join('');
  return `
    <div class="ev-status neutral">
      <h3 class="ev-title">${evEsc(rule.title||rule.label)}</h3>
      <div class="ev-meta">${ctx?evEsc(ctx):''}${ctx?'<br>':''}${evEsc(rule.group||'')}｜${scope?evEsc(scope)+' 年':''}原书逐月吉日表待补书页</div>
      <div class="ev-big">本事项已收录，逐月吉日干支表待补</div>
      ${rule.desc?'<div class="ev-meta" style="margin-top:8px">'+evEsc(rule.desc)+'</div>':''}
      ${rule.ref?'<div class="ev-meta" style="margin-top:6px;padding:6px 8px;border-left:3px solid #c9a85a;background:#fbf6e8;border-radius:0 6px 6px 0;line-height:1.8"><b style="color:#7a5a18">原书断语：</b>'+evEsc(rule.ref)+'</div>':''}
    </div>
    ${yi?`<div class="ev-section"><h4>原书宜选</h4><div class="ev-pills">${yi}</div></div>`:''}
    ${ji?`<div class="ev-section"><h4>原书所忌</h4><div class="ev-pills">${ji}</div></div>`:''}
    ${rule.ref?'':`<div class="ev-note">该事项的原书逐月吉日（干支）表尚未取得对应书页，先录入事项、宜忌神煞与断语口径；书页到位后即补表，可自动出全年／逐月吉日清单并导出打印。民俗资料，仅供查阅。</div>`}`;
}
function evRender(){
  if(evMode==='year'||evMode==='month'){evRangeRender();return;}
  const rule=evRule(evCurrent);
  const gen=evIsGen(evCurrent);
  const date=document.getElementById('evDate').value;
  if(!requireBookDate(date,'evResult'))return;
  const info=evDayInfo(date);
  const month=evLunarMonth(info.lunar)||1;
  const gz=info.gz;
  const warnings=[];
  const xmYear=document.getElementById('evXmYear').value.trim();
  const fuYear=document.getElementById('evFuYear').value.trim();
  [['仙命',xmYear],['福主',fuYear]].forEach(([label,y])=>{
    const branch=evYearBranch(y);
    if(branch&&gz&&evClash(gz.charAt(1),branch)){
      warnings.push(label+'年份 '+y+' 的地支为「'+branch+'」，当日日支「'+gz.charAt(1)+'」与之六冲；原书口径建议避开或请专业先生结合完整命局复核。');
    }
  });
  if(gen){
    const monthList=rule.kw, row=info.row;
    const yi=row?String(row[16]||''):'', ji=row?String(row[17]||''):'';
    const hitRow=row?evGenHit(row,rule):false;
    let statusClass='neutral', statusTitle='当日宜忌未列此事项';
    if(hitRow){statusClass='good';statusTitle='当日宜「'+rule.label+'」';}
    else if(ji.indexOf(rule.kw[0])>-1){statusClass='bad';statusTitle='当日忌「'+rule.label+'」';}
    if(hitRow&&row&&rate(row).lv==='shen'){statusClass='warn';statusTitle='宜「'+rule.label+'」，但当日煞重';}
    evCzCheck(evCurrent,row).forEach(w=>warnings.push(w));
    if(warnings.length) statusClass=statusClass==='good'?'warn':statusClass;
    const pills=rule.kw.map(k=>'<span class="ev-pill'+(yi.indexOf(k)>-1?' hit':'')+'">'+evEsc(k)+'</span>').join('');
    document.getElementById('evResult').innerHTML=`
    <div class="ev-status ${statusClass}">
      <h3 class="ev-title">${evEsc(rule.label)}</h3>
      <div class="ev-meta">${evEsc(date)}｜农历：${evEsc(info.lunar||'—')}<br>当日干支：<b>${evEsc(gz||'未算出')}</b>${info.jian?'｜建除：'+evEsc(info.jian):''}${row?'｜评级：'+evEsc(rate(row).txt+'（'+rate(row).detail+'）'):''}</div>
      <div class="ev-big">${evEsc(statusTitle)}</div>
      ${warnings.length?'<div class="ev-list">'+warnings.map(w=>'<li>'+evEsc(w)+'</li>').join('')+'</div>':''}
      <div class="ev-meta" style="margin-top:8px">${evEsc(rule.desc||'')}</div>
    </div>
    <div class="ev-section"><h4>当年宜忌原文</h4>
      <div class="ev-list"><li><b>宜：</b>${evEsc(yi||'—')}</li><li><b>忌：</b>${evEsc(ji||'—')}</li></div>
    </div>
    <div class="ev-section"><h4>本事项判定依据</h4><div class="ev-pills">${pills}</div></div>
    <div class="ev-note">民俗红嘴朱雀：农历初一不嫁娶，初九不上梁，十七不安葬，廿五不搬家。万年历宜忌为通书通用套语，实际择日仍需结合当事人命局与山向复核。</div>`;
    document.getElementById('evResult').innerHTML+=gjHourBlock(info);
    return;
  }
  if(rule&&rule.info){
    document.getElementById('evResult').innerHTML=evInfoCard(rule,'',date+'｜农历：'+(info.lunar||'—')+'｜当日干支：'+(gz||'未算出'));
    return;
  }
  const monthList=(rule.monthly&&rule.monthly[month])||[];
  const fixedList=rule.fixed||[];
  const inMonth=monthList.some(x=>evPillarMatch(x,gz));
  const inFixed=fixedList.some(x=>evPillarMatch(x,gz));
  const badList=(rule.badMonthly&&rule.badMonthly[month])||[];
  const inBad=badList.some(x=>evPillarMatch(x,gz));
  let statusClass='neutral',statusTitle='未列入当前收录吉日';
  if(inBad){statusClass='bad';statusTitle='本月忌用日（'+(rule.badTitle||'原书忌日')+'）';}
  else if(inMonth){statusClass='good';statusTitle='本月收录吉日';}
  else if(inFixed){statusClass='good';statusTitle='原书列示大吉日';}
  if(evCurrent==='shangguan'&&['破日','平日','收日','满日','闭日'].includes(info.jian)){
    warnings.push('建除十二值为「'+info.jian+'」，原书上官赴任忌选破、平、收、满、闭日；若月表另列，仍建议结合完整日课复核。');
  }
  evCzCheck(evCurrent,info.row).forEach(w=>warnings.push(w));
  if(warnings.length){statusClass=statusClass==='good'?'warn':'bad';}
  const pills=monthList.map(x=>'<span class="ev-pill'+(evPillarMatch(x,gz)?' hit':'')+'">'+evEsc(x)+'</span>').join('');
  const fixedPills=fixedList.map(x=>'<span class="ev-pill'+(evPillarMatch(x,gz)?' hit':'')+'">'+evEsc(x)+'</span>').join('');
  const yiPips=(rule.yi||[]).map(x=>'<span class="ev-pip good">'+evEsc(x)+'</span>').join('');
  const jiPips=(rule.ji||[]).map(x=>'<span class="ev-pip bad">'+evEsc(x)+'</span>').join('');
  const allRows=Object.entries(rule.monthly||{}).map(([m,arr])=>'<tr><th>'+EV_MONTH_CN[Number(m)-1]+'月</th><td>'+arr.map(evEsc).join('、')+'</td></tr>').join('');
  const extra=(rule.extra||[]).length?'<div class="ev-note">'+(rule.extraTitle||'原书另列')+'：'+rule.extra.map(evEsc).join('、')+'。因前文有裁切，未作为主吉日判定。</div>':'';
  document.getElementById('evResult').innerHTML=`
    <div class="ev-status ${statusClass}">
      <h3 class="ev-title">${evEsc(rule.title)}</h3>
      <div class="ev-meta">${evEsc(date)}｜农历：${evEsc(info.lunar||'需手动选择月份')}｜${evEsc(EV_MONTH_CN[month-1]||'')}月<br>当日干支：<b>${evEsc(gz||'未算出')}</b>${info.jian?'｜建除：'+evEsc(info.jian):''}</div>
      <div class="ev-big">${evEsc(statusTitle)}</div>
      ${warnings.length?'<div class="ev-list">'+warnings.map(w=>'<li>'+evEsc(w)+'</li>').join('')+'</div>':''}
      ${rule.desc?'<div class="ev-meta" style="margin-top:8px">'+evEsc(rule.desc)+'</div>':''}
    </div>
    <div class="ev-section">
      <h4>${EV_MONTH_CN[month-1]||''}月收录吉日（${monthList.length}）</h4>
      <div class="ev-pills">${pills||'<span class="ev-meta">本月未录入条目</span>'}</div>
    </div>
    ${fixedList.length?`<div class="ev-section"><h4>原书大吉日（${fixedList.length}）</h4><div class="ev-pills">${fixedPills}</div></div>`:''}
    ${badList.length?`<div class="ev-section"><h4>本月忌用（${badList.length}）</h4><div class="ev-pills">${badList.map(x=>'<span class="ev-pill '+(evPillarMatch(x,gz)?'bad':'')+'">'+evEsc(x)+'</span>').join('')}</div></div>`:''}
    ${yiPips?`<div class="ev-section"><h4>原书宜选</h4><div class="ev-pills">${yiPips}</div></div>`:''}
    ${jiPips?`<div class="ev-section"><h4>原书忌选</h4><div class="ev-pills">${jiPips}</div></div>`:''}
    ${extra}
    ${rule.note?'<div class="ev-note">'+evEsc(rule.note)+'</div>':''}
    <details class="ev-details"><summary>查看全年每月原表</summary><table class="ev-table">${allRows}</table></details>
    <div class="ev-note">民俗择吉资料仅供传统文化查阅；是否适合实际事项，仍需结合当事人完整命局、日课及专业先生复核。</div>`;
  if(evCurrent==='anzang'||evCurrent==='potu'){document.getElementById('evResult').innerHTML+=anzPanel(date,info);}
  if(evCurrent==='jiaqu'||evCurrent==='jiehun'||evCurrent==='xiaoli'||evCurrent==='dinghun'){document.getElementById('evResult').innerHTML+=hjPanel(date,info);hjRenderDays();hjRenderChosen();}
  document.getElementById('evResult').innerHTML+=gjHourBlock(info);
}
/* ================= 造葬择日 · 安葬专项校验 ================= */
let __anz={shan:'子',xm:'',xz:'',item:'安葬'};
function anzSet(k,v){__anz[k]=v;evRender();}
const ANZ_ITEMS=['安葬','破土','启攒','修墓'];
/* 六十甲子纳音 */
const NY60=(function(){
  const t=['甲子','乙丑','海中金','丙寅','丁卯','炉中火','戊辰','己巳','大林木','庚午','辛未','路旁土','壬申','癸酉','剑锋金','甲戌','乙亥','山头火','丙子','丁丑','涧下水','戊寅','己卯','城头土','庚辰','辛巳','白蜡金','壬午','癸未','杨柳木','甲申','乙酉','泉中水','丙戌','丁亥','屋上土','戊子','己丑','霹雳火','庚寅','辛卯','松柏木','壬辰','癸巳','长流水','甲午','乙未','沙中金','丙申','丁酉','山下火','戊戌','己亥','平地木','庚子','辛丑','壁上土','壬寅','癸卯','金箔金','甲辰','乙巳','覆灯火','丙午','丁未','天河水','戊申','己酉','大驿土','庚戌','辛亥','钗钏金','壬子','癸丑','桑柘木','甲寅','乙卯','大溪水','丙辰','丁巳','沙中土','戊午','己未','天上火','庚申','辛酉','石榴木','壬戌','癸亥','大海水'];
  const m={};
  for(let i=0;i<t.length;i+=3){m[t[i]]=t[i+2];m[t[i+1]]=t[i+2];}
  return m;
})();
function anzElem(ny){return String(ny||'').slice(-1);}
function anzKe(a,b){const R={金:'木',木:'土',土:'水',水:'火',火:'金'};return R[a]===b;}
/* 六十甲子安葬古断（民俗） */
const ANZ_POEM={
'甲子':'甲子日葬亏长房，男女受病不离床，死尽六畜重伤损，三六九年少年亡。',
'乙丑':'乙丑日葬百般强，后代儿孙大吉昌，葬下七年横财进，玉盏金灯满家堂。',
'丙寅':'丙寅丁卯莫葬坟，人病贼盗祸非常，从此葬下三年内，退败家业火烧房。',
'丁卯':'丙寅丁卯莫葬坟，人病贼盗祸非常，从此葬下三年内，退败家业火烧房。',
'戊辰':'戊辰己巳葬日凶，家中人丁永无踪，安葬七年败逃散，退败田庄见贫穷。',
'己巳':'戊辰己巳葬日凶，家中人丁永无踪，安葬七年败逃散，退败田庄见贫穷。',
'庚午':'庚午安葬是大凶，郭公葬者见贫穷，三年两载人逃散，却是先苦后来凶。',
'辛未':'辛未安葬大吉昌，秦王葬者百般强，三六九年横财进，男女富贵买田庄。',
'壬申':'壬申安葬旺人丁，儿孙荣华有金银，孟子葬者年年旺，猪羊牛马满栏存。',
'癸酉':'癸酉安葬日千般，横财有进又加官，此日安葬多富贵，子孙兴旺有千般。',
'甲戌':'甲戌乙亥有大凶，一人死了五人亡，失物凶事疾病到，葬下三年永无踪。',
'乙亥':'甲戌乙亥有大凶，一人死了五人亡，失物凶事疾病到，葬下三年永无踪。',
'丙子':'丙子安葬鬼来侵，一年两度哭儿孙，刘贵埋葬三年败，子孙代代受孤贫。',
'丁丑':'丁丑安葬大吉昌，子孙富贵置田庄，孟子葬母六年发，猪羊牛马满山岗。',
'戊寅':'戊寅安葬是大凶，范郎葬者祸临门，安葬母亲行为客，行凶为客泪淋淋。',
'己卯':'己卯安葬不分明，官高富贵不安宁。宋王葬者六年发，长子小房出颠人。',
'庚辰':'庚辰辛巳两日凶，灭门大祸受贫穷。官非盗贼重重至，合家大小记无踪。',
'辛巳':'庚辰辛巳两日凶，灭门大祸受贫穷。官非盗贼重重至，合家大小记无踪。',
'壬午':'壬午安葬富贵强，横财牛马满栏枋。经绛安量安壬午，合家人丁大吉昌。',
'癸未':'癸未安葬大难当，钱财耗尽败人亡。三六九年遭横事，子孙代代走他乡。',
'甲申':'甲申安葬佑朝端，金鸡埋葬发千般。三六九年家兴旺，子孙代代做高官。',
'乙酉':'乙酉安葬发儿郎，一年半载百事强，赵公葬者牛马旺，儿孙富贵有钱粮。',
'丙戌':'丙戌安葬百事凶，卖身安葬见贫穷。二四八年多疾病，后代儿孙奔他乡。',
'丁亥':'丁亥安葬出官人，三年财禄自然兴，古人葬者家富贵，横财广进置田庄。复日凶。',
'戊子':'戊子己丑不可求，一年两载死耕牛，龙王葬者无儿女，百年富贵尽周消。',
'己丑':'戊子己丑不可求，一年两载死耕牛，龙王葬者无儿女，百年富贵尽周消。',
'庚寅':'庚寅辛卯不可做，家财又被盗贼偷，通全葬者七年败，贫谋做贼不回头。',
'辛卯':'庚寅辛卯不可做，家财又被盗贼偷，通全葬者七年败，贫谋做贼不回头。',
'壬辰':'壬辰安葬富贵强，礼民葬者进田庄，男女团圆共同房，牛马满栏库满仓。',
'癸巳':'癸巳葬者不周全，后代儿孙转见愁，三年公婆埋儿媳，三六九年退田庄。',
'甲午':'甲午安葬父子凶，家中人绝生无踪。陈公安葬亲生母，求财百事不能兴。',
'乙未':'乙未安葬旺人丁，子孙代代人聪明。当初秦王葬此日，荣华富贵有金银。',
'丙申':'丙申丁酉两日旺，六畜大旺子孙功。当初杨公葬此日，进朝得做大将军。',
'丁酉':'丙申丁酉两日旺，六畜大旺子孙功。当初杨公葬此日，进朝得做大将军。',
'戊戌':'戊戌己亥草葬败，家败人丁走他乡。富胜葬父遭横祸，男女受病不离身。',
'己亥':'戊戌己亥草葬败，家败人丁走他乡。富胜葬父遭横祸，男女受病不离身。',
'庚子':'庚子辛丑莫安葬，子孙代代受贫穷。三六九年人病死，寡母单身主悲声。',
'辛丑':'庚子辛丑莫安葬，子孙代代受贫穷。三六九年人病死，寡母单身主悲声。',
'壬寅':'壬寅葬者发千般，三六九年更加官。葬下三年人丁旺。富贵荣华满家欢。',
'癸卯':'癸卯安葬福未均，几子先吉后来凶。三年六九人逃走，出人代代受贫穷。',
'甲辰':'甲辰乙巳两日强，儿孙代代买田庄。葬后一三五年发。富贵荣华坐朝堂。',
'乙巳':'甲辰乙巳两日强，儿孙代代买田庄。葬后一三五年发。富贵荣华坐朝堂。',
'丙午':'丙午丁未好葬坟，刘公葬者进金银。三六九年多兴旺，子孙富贵又聪明。',
'丁未':'丙午丁未好葬坟，刘公葬者进金银。三六九年多兴旺，子孙富贵又聪明。',
'戊申':'戊申己酉是大凶，财来财去见贫穷。项王葬者家也败，后代子孙永无踪。',
'己酉':'戊申己酉是大凶，财来财去见贫穷。项王葬者家也败，后代子孙永无踪。',
'庚戌':'庚戌辛亥莫葬坟，人死疾病不安宁。当初古人葬此日，人死聋哑出颠人。',
'辛亥':'庚戌辛亥莫葬坟，人死疾病不安宁。当初古人葬此日，人死聋哑出颠人。',
'壬子':'壬子癸丑不能强，两日葬下一人亡。秦王葬下遇此日，人财两散见人亡。',
'癸丑':'壬子癸丑不能强，两日葬下一人亡。秦王葬下遇此日，人财两散见人亡。',
'甲寅':'甲寅埋葬最高强，张公安葬进钱粮。葬下三年人丁旺，子孙代代富贵官。',
'乙卯':'乙卯之日莫葬坟，三年六九死了人。退尽田庄人不旺，年年黄病不离床。',
'丙辰':'丙辰丁巳子荣华，三九年中出官人。罗衣秀才逢此日，后代富贵发千般。',
'丁巳':'丙辰丁巳子荣华，三九年中出官人。罗衣秀才逢此日，后代富贵发千般。',
'戊午':'戊午安葬是大凶，年月口舌不离门。家钱财化成灰尽，人死丁退永无踪。',
'己未':'己未安葬百事强，儿孙富贵置田庄。秀才葬下三年发，百代文武在朝中。',
'庚申':'庚申埋葬永无忧，三年六九出公候。唐王葬亲百年旺，儿孙代代出公候。',
'辛酉':'辛酉安葬子孙荣，二八年中家业兴。安葬龙穴年年旺，猪羊牛马满家庭。',
'壬戌':'壬戌葬者百事凶，三六九年家道空。壬戌葬者人丁灭，家财退败永无踪。',
'癸亥':'癸亥安葬是凶神，六年九年跑人丁。赵公葬下不吉利，儿孙代代受孤贫。'
};
const ANZ_GOOD={
  dazang:['壬申','癸酉','壬午','甲申','乙酉','丙申','丁酉','壬寅','丙午','己酉','庚申','辛酉'],
  mingfei:['庚午','壬申','癸酉','壬午','甲申','乙酉','己酉','丙申','丁酉','壬寅','丙午','庚寅','庚申','辛酉'],
  xiaozang:['庚午','壬辰','甲辰','乙巳','甲寅','丙辰','庚寅'],
  mfd:['丙寅','丁卯','丙子','辛卯','甲午','庚子','癸卯','壬子','甲寅','乙卯'],
  tenfull:['己巳','辛未','戊申','己酉','壬子','乙卯','庚申'],
  tugu:['己酉','壬寅','乙酉','癸巳','丁巳','辛丑','甲午','戊午','庚戌']
};
/* 绝烟火日：按农历月 */
function anzJueYan(m,lunarDay,pillar){
  const map=[[1,5,9,'丁卯'],[2,6,10,'甲子'],[3,7,11,'癸酉'],[4,8,12,'庚午']];
  for(const [a,b,c,p] of map){ if((m>=a&&m<=c)&&(m-a)%4===0||[a,b,c].includes(m)){ if(pillar===p) return true; } }
  return false;
}
/* 复日：月-日干 */
const FU_GAN={1:'甲',2:'乙',3:'戊',4:'丙',5:'丁',6:'己',7:'庚',8:'辛',9:'戊',10:'壬',11:'癸',12:'己'};
/* 三合吉日 中神 */
const SANHE={寅:['午','戌'],卯:['亥','未'],辰:['申','子'],巳:['酉','丑'],午:['寅','戌'],未:['亥','卯'],申:['子','辰'],酉:['巳','丑'],戌:['寅','午'],亥:['卯','未'],子:['申','辰'],丑:['巳','酉']};
/* 天罡四煞 */
function anzTiangang(mingZhi,shan,dayZhi){
  const g1=['寅','午','戌'],g2=['申','子','辰'],g3=['巳','酉','丑'],g4=['亥','卯','未'];
  if(g1.includes(mingZhi)) return {sha:'丑',shan:['甲','乙','庚','辛']};
  if(g2.includes(mingZhi)) return {sha:'未',shan:['甲','乙','庚','辛']};
  if(g3.includes(mingZhi)) return {sha:'辰',shan:['丙','丁','壬','癸']};
  if(g4.includes(mingZhi)) return {sha:'戌',shan:['丙','丁','壬','癸']};
  return null;
}
/* 山家禄位 */
const LU={甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'};
/* 支山透地天干 */
const TOUDI={子:['癸'],丑:['己','癸','辛'],寅:['甲'],卯:['乙'],辰:['戊','癸','乙'],巳:['丙','戊'],午:['丁','己'],未:['丁','己','乙'],申:['庚'],酉:['辛'],戌:['戊','丁','辛'],亥:['甲','壬']};
/* 天帝到山节气 */
const TIANDI={子:'冬至',癸:'小寒',丑:'大寒',艮:'立春',寅:'雨水',甲:'惊蛰',卯:'春分',乙:'清明',辰:'谷雨',巽:'立夏',巳:'小满',丙:'芒种',午:'夏至',丁:'小暑',未:'大暑',坤:'立秋',申:'处暑',庚:'白露',酉:'秋分',辛:'寒露',戌:'霜降',乾:'立冬',亥:'小雪',壬:'大雪'};
/* 找某年某节气日期 */
function anzJq(year,name){
  for(const d of DATA){ if(d[0].slice(0,4)===String(year) && String(d[4]||'').trim()===name) return d[0]; }
  return null;
}
function anzDayDiff(a,b){
  return Math.round((new Date(b+'T00:00:00Z')-new Date(a+'T00:00:00Z'))/86400000);
}
function anzPanel(date,info){
  const row=info.row;
  const gz=info.gz||'';
  const tgCol=row?row[20]:null, dzCol=row?row[19]:null;
  const gan=gz?gz[0]:'', zhi=gz?gz[1]:'';
  const yi=row?String(row[16]||''):'';
  const ji=row?String(row[17]||''):'';
  const good=[],soft=[],bad=[],notes=[];
  const lunar=info.lunar||'';
  const lm=evLunarMonth(lunar)||0;
  const ld=evLunarDayNum(lunar);
  const year=date.slice(0,4);
  const item=__anz.item||'安葬';
  /* 吉日 */
  if(ANZ_GOOD.dazang.includes(gz)) good.push('大葬日（最宜埋葬，利亡灵安稳）');
  if(ANZ_GOOD.mingfei.includes(gz)) good.push('鸣吠日（特宜埋葬）');
  if(ANZ_GOOD.xiaozang.includes(gz)) good.push('小葬日'+(item==='安葬'&&['壬辰','甲辰','乙巳','丙辰'].includes(gz)?'（辰巳日属重葬日，安葬先人骸骨则不忌）':''));
  if(ANZ_GOOD.mfd.includes(gz)) good.push('鸣吠对日（宜安葬、启攒）');
  if(ANZ_GOOD.tenfull.includes(gz)) good.push('十全富贵大吉大利日（造葬特别吉）');
  if(SANHE[ZHI[(lm+1)%12]]&&SANHE[ZHI[(lm+1)%12]].includes(zhi)) good.push('三合吉日（以中神为最吉）');
  if(/天德|月德|天赦|六合|天愿/.test(String(row?row[21]:''))) good.push('德神临日（'+(row[21])+'）');
  /* 山家 */
  const shan=__anz.shan||'子';
  const shanGan=/[甲乙丙丁戊己庚辛壬癸]/.test(shan)?shan:'';
  const shanZhi=/[子丑寅卯辰巳午未申酉戌亥]/.test(shan)?shan:'';
  if(shanGan&&LU[shanGan]===zhi) good.push('日禄到山：'+shan+'山用'+gz+'日，'+zhi+'为'+shanGan+'禄，最吉');
  if(shanZhi&&TOUDI[shanZhi]&&TOUDI[shanZhi].includes(gan)) good.push(shan+'山透地生根（'+TOUDI[shanZhi].join('')+'日可通天出头）');
  const tjq=TIANDI[shan];
  if(tjq){
    const jd=anzJq(year,tjq);
    if(jd){const diff=Math.abs(anzDayDiff(jd,date)); if(diff<=7) good.push('天帝到山：'+shan+'山当令于'+tjq+'前后七天半（距'+diff+'天）');}
  }
  /* 值神黑道 */
  const shenAll=[String(row?row[6]:''),String(row?row[8]:'')].join('|');
  if(/勾陈/.test(shenAll)) bad.push('勾陈黑道日：起造安葬犯此绝嗣，忌用');
  if(/白虎/.test(shenAll)) soft.push('白虎黑道日：忌埋葬');
  if(/玄武|元武/.test(shenAll)) soft.push('玄武黑道日：忌埋葬');
  if(/司命/.test(shenAll)) notes.push('司命黄道：从寅至申时用事大吉，酉至丑时（夜间）不利');
  if(/玉堂/.test(shenAll)) good.push('玉堂黄道，利安葬');
  if(/青龙/.test(shenAll)) soft.push('青龙黄道：作安葬取用宜慎（原文列青龙黄道凶）');
  /* 日课凶煞 */
  if(anzJueYan(lm,ld,gz)) bad.push('绝烟火日（大时将军之象，造葬移徙皆忌）');
  const nx=byDate; let nextGz='',nextJq='';
  const nd=new Date(date+'T00:00:00Z'); nd.setUTCDate(nd.getUTCDate()+1);
  const nds=nd.toISOString().slice(0,10); const ni=byDate[nds]; if(ni!=null) nextJq=String(DATA[ni][4]||'').trim();
  if(['立春','立夏','立秋','立冬'].includes(nextJq)) bad.push('四绝日（次日'+nextJq+'，一切用事皆忌）');
  if(['春分','秋分','夏至','冬至'].includes(nextJq)) bad.push('四离日（次日'+nextJq+'，忌）');
  const ygh=ygHit(lunar); if(ygh) bad.push('杨公忌日（'+ygh+'）');
  if([5,14,23].includes(ld)) soft.push('月忌日：农历初五、十四、二十三（老君炉里不炼丹）');
  if(zhi==='辰') bad.push('重丧日（每月辰日，特忌埋葬）');
  const season=lm>=1&&lm<=3?'春':lm>=4&&lm<=6?'夏':lm>=7&&lm<=9?'秋':'冬';
  if((season==='春'&&zhi==='辰')||(season==='秋'&&zhi==='戌')||(season==='夏'&&zhi==='未')||(season==='冬'&&zhi==='丑')) bad.push('三丧日（'+season+'季'+zhi+'日，特忌埋葬）');
  if(FU_GAN[lm]===gan) soft.push('复日（红喜事吉，凶事葬事凶；安葬祖先骸骨可作喜事论，酌情）');
  if(zhi==='巳'||zhi==='亥') soft.push('重日（红喜事吉，凶事葬事凶；巳亥日，古歌亦列为忌）');
  if(ANZ_GOOD.tugu.includes(gz)) bad.push('六甲土鬼直日：万般逢着皆凶险');
  /* 仙命 */
  const xm=(__anz.xm||'').trim();
  if(/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(xm)){
    const mg=xm[0], mz=xm[1];
    const CHONG={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
    if(CHONG[mz]===zhi) bad.push('仙命六冲：仙命'+xm+'，用'+gz+'日，'+zhi+'冲'+mz+'，大凶勿用');
    const SAN={寅:'丑',午:'丑',戌:'丑',巳:'辰',酉:'辰',丑:'辰',申:'未',子:'未',辰:'未',亥:'戌',卯:'戌',未:'戌'};
    if(SAN[mz]===zhi) bad.push('仙命三煞：'+xm+'命不可用'+zhi+'日（三煞勿用）');
    const XING={申:'寅',寅:'巳',巳:'申',子:'卯',卯:'子',丑:'戌',戌:'未',未:'戌'};
    if(XING[gz[1]]===mz||XING[mz]===zhi) notes.push('仙命三刑：'+xm+'命遇'+gz+'日，犯刑；原文“如用之应取贵人六合化之”（六合：子丑、寅亥、卯戌、辰酉、巳申、午未）');
    if(/^辰|^午|^酉/.test(xm)&&mz===zhi) notes.push('仙命自刑：'+xm+'命'+zhi+'日自刑，宜避');
    /* 空亡（旬空） */
    const idx=((GAN.indexOf(mg)*6 - ZHI.indexOf(mz)*5)%60+60)%60;
    const xunStart=idx-(idx%10);
    const kong1=ZHI[(xunStart+10)%12], kong2=ZHI[(xunStart+11)%12];
    if(kong1===zhi||kong2===zhi) bad.push('仙命空亡：'+xm+'命属'+ZHI[xunStart%12]+'旬，空'+kong1+kong2+'，勿择'+zhi+'日');
    /* 入地空亡 */
    const RK={甲:'庚午',己:'庚午',乙:'庚辰',庚:'庚辰',丙:'庚寅',辛:'庚寅',丁:'庚戌',壬:'庚戌',戊:'庚申',癸:'庚申'};
    if(RK[mg]===gz) bad.push('仙命入地空亡：'+mg+'命忌'+RK[mg]+'日（冷退，遇吉不能化）');
    /* 寸土无光 */
    const nyM=NY60[xm], nyD=row?String(row[23]||''):'';
    if(nyM&&nyD&&anzKe(anzElem(nyD),anzElem(nyM))&&CHONG[mz]===zhi) bad.push('仙命寸土无光：仙命'+xm+'纳音'+nyM+'，'+gz+'日纳音'+nyD+'克之且相冲，亡人受害子孙穷');
    /* 天罡四煞 */
    const tg4=anzTiangang(mz,shan,zhi);
    if(tg4&&tg4.sha===zhi&&tg4.shan.includes(shanGan||'')) bad.push('仙命天罡四煞：'+xm+'命煞'+tg4.sha+'，忌葬'+tg4.shan.join('')+'等山，本日'+zhi+'日不宜葬'+shan+'山');
  } else if(xm){ notes.push('仙命请输入完整干支（如甲子）。'); }
  /* 孝子 */
  const xz=(__anz.xz||'').trim();
  if(/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(xz)){
    const CHONG={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
    if(CHONG[xz[1]]===zhi) bad.push('冲孝子命：孝子'+xz+'，'+gz+'日冲其'+xz[1]+'，凶上加凶，不可用');
  }
  /* 杀师损师 */
  if((season==='春'&&zhi==='酉')||(season==='夏'&&zhi==='午')||(season==='秋'&&zhi==='卯')||(season==='冬'&&zhi==='子')) notes.push('杀师日（地师忌到现场）');
  if((lm===1&&['戌','亥'].includes(zhi))||(lm===2&&zhi==='申')||([4,5].includes(lm)&&['午','酉'].includes(zhi))||(lm===6&&zhi==='卯')||(lm===7&&zhi==='寅')||(lm===10&&zhi==='亥')||(lm===11&&zhi==='申')) notes.push('损师日（地师忌到现场）');
  /* 红嘴朱雀 */
  if(ld===17) bad.push('民俗红嘴朱雀：十七不安葬（十七不出灵，十八不安葬，十七安葬重安葬）');
  if(ld===1) soft.push('民俗：初一不嫁娶（对安葬不适用，仅提示）');
  /* 从权 */
  const qm=anzJq(year,'清明'), dh=anzJq(year,'大寒'), lc=anzJq(year,'立春');
  if(qm){
    const dd=anzDayDiff(qm,date);
    if(dd>=-2&&dd<=3) notes.push('清明寒食之间修墓从权：加土、种树、砌祭台、修整可不论山向及年月日时（仍避重丧三丧）');
  }
  if(dh&&lc&&date>=dh&&date<=lc){
    notes.push('大寒后立春前从权：先择日破土、再择日安葬，可不忌开山立向及年月诸凶煞；须立春前谢墓或次年清明节加土谢墓');
  }
  /* 汇总 */
  const poem=ANZ_POEM[gz]||'';
  const cls=bad.length?'bad':(good.length?'good':(soft.length?'warn':'neutral'));
  const esc=evEsc;
  return `
  <div class="ev-section" style="margin-top:14px">
    <h4>造葬择日 · 安葬专项（古法）</h4>
    <div class="anz-in">
      <label>山向<select onchange="anzSet('shan',this.value)">${SHAN24.map(s=>'<option'+(s===shan?' selected':'')+'>'+s+'</option>').join('')}</select></label>
      <label>仙命<input id="anzXm" placeholder="如甲子" value="${esc(__anz.xm)}" oninput="__anz.xm=this.value" onchange="anzSet('xm',this.value)"></label>
      <label>孝子<input id="anzXz" placeholder="如丙午" value="${esc(__anz.xz)}" oninput="__anz.xz=this.value" onchange="anzSet('xz',this.value)"></label>
      <label>事项<select onchange="anzSet('item',this.value)">${ANZ_ITEMS.map(s=>'<option'+(s===item?' selected':'')+'>'+s+'</option>').join('')}</select></label>
    </div>
    <div class="ev-status ${cls}" style="margin-top:10px">
      <div class="ev-meta">${esc(date)}｜${esc(lunar||'农历未取到')}｜${esc(gz)}日｜山向：${esc(shan)}｜事项：${esc(item)}</div>
      <div class="ev-big">${bad.length?'不宜取用（见下列重点忌）':good.length?'古法列吉':'未见明显吉凶标注'}</div>
    </div>
    ${good.length?'<div class="ev-list"><li><b>吉：</b>'+good.map(esc).join('；')+'</li></div>':''}
    ${soft.length?'<div class="ev-list"><li><b>民俗忌（可酌情）：</b>'+soft.map(esc).join('；')+'</li></div>':''}
    ${bad.length?'<div class="ev-list bad"><li><b>重点忌：</b>'+bad.map(esc).join('；')+'</li></div>':''}
    ${notes.length?'<div class="ev-note">'+notes.map(esc).join('<br>')+'</div>':''}
    <div class="ev-section" style="margin-top:10px"><h4>六十甲子安葬古断（${esc(gz)}日）</h4>
      <div class="ev-note" style="color:#7a3b12">${esc(poem||'此日古断未收录')}</div></div>
    <div class="ev-note">亡人、孝子若是子相，忌午日；寅相忌申日，余仿此。年贵人冬至后用阳贵、夏至后用阴贵；时贵人昼用阳贵、夜用阴贵。</div>
    <div class="ev-note" style="color:#8a2b12;font-weight:600">【免责】以上为传统民俗择吉文化内容，仅作文化研究参考，无科学依据，不可作为安葬、动土的实际决策依据。</div>
  </div>`;
}

/* ================= 嫁娶择日 · 古法专项 ================= */
let __hj={nv:'子',nan:'',nvYear:1984,nanYear:1984,hour:'',kek:0,nvM:5,nvD:6,nvH:9,nvMin:30,nanM:1,nanD:1,nanH:12,nanMin:0};
function hjSet(k,v){__hj[k]=v;evRender();}
const HK_KCN=['一','二','三','四','五','六','七','八'];
function hjKekInfo(){
  const z=__hj.hour, k=Number(__hj.kek)||0;
  if(!z||!k) return '';
  if(typeof HOURKE==='undefined'||!HOURKE[z]) return '';
  const a=HOURKE[z].k[k-1]||['平'];
  const t=a[0]==='吉'?'吉':(a[0]==='平'?'平':'凶');
  const note=a.length>1?('·'+a[1]):'';
  const idx=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'].indexOf(z);
  const sh=((idx*2+23)%24), oh=(k<=4?0:1), mm=((k-1)%4)*15;
  const H=((sh+oh)%24), min=mm, endMin=mm+15;
  const eh=(endMin>=60?((H+1)%24):H), em=(endMin%60);
  const p=n=>('0'+n).slice(-2);
  return z+'时'+HK_KCN[k-1]+'刻（'+p(H)+':'+p(min)+'–'+p(eh)+':'+p(em)+'）'+t+note;
}
function hjYearGZ(y){y=Number(y)||1984;return GAN[(y-1984)%10]+ZHI[(y-1984)%12];}
function hjBirthIndex(y){return ((Number(y)-1984)%60+60)%60;}
function hjSetBirth(kind,y){
  y=Number(y);
  if(kind==='nv'){__hj.nvYear=y;__hj.nv=hjYearGZ(y)[1];}
  else {__hj.nanYear=y;__hj.nan=hjYearGZ(y)[1];}
  evRender();
}
function hjHourZhiIdx(h){ h=Number(h)||0; return Math.floor(((h+1)%24)/2); }
function hjFmtBirth(y,m,d,h,mi){
  var hi=hjHourZhiIdx(h), bz='', ZI='子丑寅卯辰巳午未申酉戌亥';
  var p2=function(n){return ('0'+(Number(n)||0)).slice(-2);};
  try{ var ec=Solar.fromYmdHms(Number(y),Number(m),Number(d),Number(h)||0,Number(mi)||0,0).getLunar().getEightChar();
       bz=ec.getYear()+' '+ec.getMonth()+' '+ec.getDay()+' '+ec.getTime(); }catch(e){ bz=''; }
  return '公历 '+y+'年'+m+'月'+d+'日 '+p2(h)+':'+p2(mi)+'（'+ZI[hi]+'时）　八字 '+bz;
}
function hjWuxing(g){return {甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'}[g]||'';}
function hjKe(a,b){const w={木:'土',土:'水',水:'火',火:'金',金:'木'};return w[hjWuxing(a)]===hjWuxing(b);}
function hjTianKeDiChong(gz1,gz2){return gz1[1]===CHONG_MAP[gz2[1]]&&hjKe(gz1[0],gz2[0]);}
function hjFull(y){return HJ_STARS[hjBirthIndex(y)]||[];}
function hjYearShen(nv,yearZhi){
  const out=[];
  if(HJ_TG[nv]&&HJ_TG[nv][yearZhi]) out.push('天狗占'+HJ_TG[nv][yearZhi]+'日（'+yearZhi+'年）');
  if(HJ_BH[nv]&&HJ_BH[nv][yearZhi]) out.push('白虎占'+HJ_BH[nv][yearZhi]+'日（'+yearZhi+'年）');
  return out;
}
function hjStarChecks(gz,full){
  const labels=['夫星','天嗣','胎元','命宫','男女宫','夫妻宫'];
  const out=[];
  full.forEach((star,i)=>{
    const lab=labels[i]; if(!star)return;
    if(gz===star) out.push({t:'bad',x:'与'+lab+'同柱（'+star+'），民俗大忌'});
    else if(hjTianKeDiChong(gz,star)) out.push({t:'bad',x:'天克地冲'+lab+'（'+gz+'冲'+star+'），正冲/真冲，民俗忌'});
    else if(gz[1]===CHONG_MAP[star[1]]) out.push({t:'soft',x:'日支冲'+lab+'（'+gz[1]+'冲'+star[1]+'，'+star+'）；若有贵人、三六合或帝后救护，可酌用'});
  });
  return out;
}
function hjDaySpecial(nv,lm,zhi,full){
  const idx=hjBirthIndex(__hj.nvYear), d3=HJ_DAY3[idx]||[];
  const out=[];
  if(d3[0]&&zhi===d3[0]) out.push({t:'bad',x:'灭子胎日（'+d3[0]+'日），原书称大凶不用'});
  if(d3[1]&&zhi===d3[1]) out.push({t:'bad',x:'冲母腹日（'+d3[1]+'日），原书称大凶不用'});
  if(d3[2]&&zhi===d3[2]) out.push({t:'bad',x:'犯三煞日（'+d3[2]+'日）；原书称虽有贵人解亦多不用'});
  if(zhi==='亥') out.push({t:'bad',x:'亥日彭祖忌，原书称勿嫁娶'});
  const jue=HJ_JUE[nv];
  if(jue&&lm===Number(jue[0])){
    out.push({t:'bad',x:jue[0]+'月绝房煞，原书称忌'});
    if(__hj.hour===jue[1]) out.push({t:'bad',x:jue[1]+'时埋儿煞，原书称忌'});
    if(__hj.hour===jue[2]) out.push({t:'soft',x:jue[2]+'时犯相冲，民俗慎用'});
    if(__hj.hour===jue[3]) out.push({t:'soft',x:jue[3]+'时犯红艳，需结合命局制化'});
  }
  return out;
}
function hjMiscNotes(nv){
  const m=HJ_MISC[nv]; if(!m)return [];
  const a=[];
  if(m.gu.length)a.push('孤辰寡宿：忌'+m.gu.join('、')+'二字全；不全可用。');
  if(m.jian.length)a.push('箭刃：忌'+m.jian.join('、')+'二字全；不全可用。');
  if(m.fan&&m.fan.length)a.push('反目煞：忌'+m.fan.join('、')+'二字全；不全可用。');
  if(m.fu.length)a.push('夫星死墓绝：忌'+m.fu.join('、')+'三字全；不全可用。');
  if(m.si.length)a.push('天嗣死墓绝：忌'+m.si.join('、')+'三字全；不全可用。');
  return a;
}
function hjBookHtml(){
  const years=Object.keys(HJ_XD).map(m=>'<tr><td>'+m+'月</td><td>'+HJ_XD[m].map(evEsc).join('、')+'</td></tr>').join('');
  const fang=Object.keys(HJ_FANG).map(k=>'<div style="margin:5px 0"><b>'+k+'：</b>'+evEsc(HJ_FANG[k])+'</div>').join('');
  return `<details style="margin-top:10px;border:1px solid #e4d7bd;border-radius:8px;padding:8px 10px;background:#fffdf6">
<summary style="cursor:pointer;font-weight:700;color:#5c3c24">古籍下定吉日、方位神煞与通用嫁娶诸表（点开）</summary>
<div style="margin-top:8px;font-size:13px;line-height:1.7">
<table style="width:100%;border-collapse:collapse"><tbody>${years}</tbody></table>
<div class="ev-note" style="margin:6px 0">原文“五未/五子/五卯/五寅/五辰”疑为“乙未/戊子/乙卯/甲寅/丙辰”，“午子”疑为“戊子”；此处保留原文并加疑注，使用前请核原书。</div>
${fang}
${HJ_MORE.map(x=>'<div style="margin:6px 0">'+evEsc(x)+'</div>').join('')}
</div></details>`;
}
const HJ_MONTH={
  子:[6,12,1,7,2,8,3,9,4,10,5,11],午:[6,12,1,7,2,8,3,9,4,10,5,11],
  丑:[5,11,4,10,3,9,2,8,1,7,6,12],未:[5,11,4,10,3,9,2,8,1,7,6,12],
  寅:[2,8,3,9,4,10,5,11,6,12,1,7],申:[2,8,3,9,4,10,5,11,6,12,1,7],
  卯:[1,7,6,12,5,11,4,10,3,9,2,8],酉:[1,7,6,12,5,11,4,10,3,9,2,8],
  辰:[4,10,5,11,6,12,1,7,2,8,3,9],戌:[4,10,5,11,6,12,1,7,2,8,3,9],
  巳:[3,9,2,8,1,7,6,12,5,11,4,10],亥:[3,9,2,8,1,7,6,12,5,11,4,10]
};
const HJ_MONTH_NAME=['大利月','大利月','小利月','小利月','妨翁姑月','妨翁姑月','妨女方父母月','妨女方父母月','妨夫月','妨夫月','妨女自身月','妨女自身月'];
/* 禁婚年：年支→忌属相 */
const HJ_M_NAN={子:'未',丑:'申',寅:'酉',卯:'戌',辰:'亥',巳:'子',午:'丑',未:'寅',申:'卯',酉:'辰',戌:'巳',亥:'午'};
const HJ_M_NV={子:'兔',丑:'虎',寅:'牛',卯:'鼠',辰:'猪',巳:'狗',午:'鸡',未:'猴',申:'羊',酉:'马',戌:'蛇',亥:'龙'};
/* ===== 女命逐柱完整命局（1984甲子—2043癸亥）=====
   每项：夫星、天嗣、胎元、命宫、男女宫、夫妻宫；另列灭子胎/冲母腹/三煞日支 */
const HJ_STARS=[
['辛未','丙寅','丙午','寅','戌','申'],['庚辰','丁亥','丁卯','卯','亥','酉'],['癸巳','戊戌','戊子','巳','丑','亥'],['壬寅','己酉','己酉','午','寅','子'],['乙卯','庚申','庚午','巳','丑','亥'],['甲戌','辛未','辛卯','午','寅','子'],
['丁亥','壬午','壬子','申','辰','寅'],['丙申','癸巳','癸酉','酉','巳','卯'],['己酉','甲辰','甲午','亥','未','巳'],['戊午','乙卯','乙卯','子','申','午'],['辛未','丙寅','丙子','寅','戌','申'],['庚辰','丁亥','丁酉','卯','亥','酉'],
['癸巳','戊戌','戊午','巳','丑','亥'],['壬寅','己酉','己卯','午','寅','子'],['乙卯','庚申','庚子','巳','丑','亥'],['甲戌','辛未','辛酉','午','寅','子'],['丁亥','壬午','壬午','申','辰','寅'],['丙寅','癸巳','癸卯','酉','巳','卯'],
['己酉','甲辰','甲子','亥','未','巳'],['戊午','乙卯','乙酉','子','申','午'],['辛未','丙寅','丙午','寅','戌','申'],['庚辰','丁亥','丁卯','卯','亥','酉'],['癸巳','戊戌','戊子','巳','丑','亥'],['壬寅','己酉','己酉','午','寅','子'],
['乙卯','庚申','庚午','巳','丑','亥'],['甲戌','辛未','辛卯','午','寅','子'],['丁亥','壬午','壬子','申','辰','寅'],['丙寅','癸巳','癸酉','酉','巳','卯'],['己酉','甲辰','甲午','亥','未','巳'],['戊午','乙卯','乙卯','子','申','午'],
['辛未','丙寅','丙子','寅','戌','申'],['庚辰','丁亥','丁酉','卯','亥','酉'],['癸巳','戊戌','戊午','巳','丑','亥'],['壬寅','己酉','己卯','午','寅','子'],['乙卯','庚申','庚子','巳','丑','亥'],['甲戌','辛未','辛酉','午','寅','子'],
['丁亥','壬午','壬午','申','辰','寅'],['丙申','癸巳','癸卯','酉','巳','卯'],['己酉','甲辰','甲子','亥','未','巳'],['戊午','乙卯','乙酉','子','申','午'],['辛未','丙寅','丙午','寅','戌','申'],['庚辰','丁亥','丁卯','卯','亥','酉'],
['癸巳','戊戌','戊子','巳','丑','亥'],['壬寅','己酉','己酉','午','寅','子'],['乙卯','庚申','庚午','巳','丑','亥'],['甲戌','辛未','辛卯','午','寅','子'],['丁亥','壬午','壬子','申','辰','寅'],['丙申','癸巳','癸酉','酉','巳','卯'],
['己酉','甲辰','甲午','亥','未','巳'],['戊午','乙卯','乙卯','子','申','午'],['辛未','丙寅','丙子','寅','戌','申'],['庚辰','丁亥','丁酉','卯','亥','酉'],['癸巳','戊戌','戊午','巳','丑','亥'],['壬寅','己酉','己卯','午','寅','子'],
['乙卯','庚申','庚子','巳','丑','亥'],['甲戌','辛未','辛酉','午','寅','子'],['丁亥','壬午','壬午','申','辰','寅'],['丙申','癸巳','癸卯','酉','巳','卯'],['己酉','甲辰','甲子','亥','未','巳'],['戊午','乙卯','乙酉','子','申','午']
];
const HJ_DAY3=[
['辰','午','未'],['巳','未','辰'],['未','申','丑'],['申','酉','戌'],['未','戌','丑'],['申','','辰'],
['戌','子','丑'],['','丑','戌'],['丑','寅','未'],['寅','卯','辰'],['','辰','丑'],['','巳','戌'],
['未','午','丑'],['申','未','辰'],['未','申','丑'],['','酉','戌'],['','戌',''],['','','辰'],
['丑','子',''],['寅','丑','戌'],['辰','寅','未'],['巳','卯','辰'],['未','辰','丑'],['申','巳','戌'],
['未','午','未'],['申','未','辰'],['戌','申','丑'],['','酉','戌'],['丑','戌','未'],['寅','','辰'],
['辰','子','丑'],['巳','丑','戌'],['未','寅',''],['申','卯','辰'],['未','辰','丑'],['申','巳','戌'],
['戌','午','未'],['','未','辰'],['丑','申',''],['寅','酉','戌'],['辰','戌','未'],['巳','','辰'],
['未','子',''],['','丑','戌'],['未','寅',''],['申','卯','辰'],['','辰','丑'],['','巳','戌'],
['丑','午','未'],['寅','未','辰'],['辰','申','丑'],['巳','酉','戌'],['','戌',''],['未','子',''],
['申','丑','戌'],['','寅','未'],['','卯','辰'],['丑','辰','未'],['寅','','戌']
];
/* 天狗、白虎占年（女命生年支→流年支→所占日支） */
const HJ_TG={
子:{辰:'寅',子:'戌',戌:'申'},丑:{巳:'卯',丑:'亥',亥:'酉'},寅:{未:'巳',卯:'丑',丑:'亥'},卯:{申:'午',辰:'寅',寅:'子'},
辰:{未:'巳',卯:'丑',丑:'亥'},巳:{申:'午',辰:'寅',寅:'子'},午:{戌:'申',午:'辰',辰:'寅'},未:{亥:'酉',未:'巳',巳:'卯'},
申:{丑:'亥',酉:'未',未:'巳'},酉:{寅:'子',戌:'申',申:'午'},戌:{辰:'寅',子:'戌',戌:'申'},亥:{巳:'卯',丑:'亥',亥:'酉'}};
const HJ_BH={
子:{午:'寅',寅:'戌',子:'申'},丑:{未:'卯',卯:'卯',丑:'酉'},寅:{酉:'巳',巳:'丑',卯:'亥'},卯:{戌:'午',午:'寅',辰:'子'},
辰:{酉:'巳',巳:'丑',卯:'亥'},巳:{戌:'午',午:'寅',辰:'子'},午:{子:'申',申:'辰',午:'寅'},未:{丑:'寅',酉:'巳',巳:'卯'},
申:{卯:'亥',亥:'未',酉:'巳'},酉:{辰:'子',子:'申',戌:'午'},戌:{午:'寅',寅:'戌',子:'申'},亥:{未:'卯',卯:'亥',丑:'酉'}};
/* 绝房煞月、埋儿煞时、相冲时、红艳时 */
const HJ_JUE={
子:['丑','丑','午','午'],丑:['卯','卯','未','未'],寅:['申','申','寅','寅'],卯:['丑','丑','酉','未'],
辰:['卯','卯','戌','辰'],巳:['申','申','亥','辰'],午:['丑','丑','子','戌'],未:['卯','卯','丑','未'],
申:['申','申','寅','子'],酉:['丑','丑','卯','申'],戌:['卯','卯','辰','午'],亥:['申','申','巳','未']};
/* 孤辰寡宿、箭刃、反目、夫星死墓绝、天嗣死墓绝 */
const HJ_MISC={
子:{gu:['寅','戌'],jian:['卯','酉'],fan:[],fu:['卯','辰','巳'],si:['酉','戌','亥']},
丑:{gu:['寅','戌'],jian:['辰','戌'],fan:[],fu:['寅','丑','子'],si:['寅','丑','子']},
寅:{gu:['巳','丑'],jian:['子','午'],fan:['巳','亥'],fu:['申','未','午'],si:['酉','戌','亥']},
卯:{gu:['巳','丑'],jian:['丑','未'],fan:['子','午'],fu:['卯','辰','巳'],si:['寅','丑','子']},
辰:{gu:['巳','丑'],jian:['午','子'],fan:['丑','未'],fu:['亥','丑','酉'],si:['寅','丑','子']},
巳:{gu:['申','辰'],jian:['丑','未'],fan:['寅','申'],fu:['午','未','申'],si:['巳','辰','卯']},
午:{gu:['申','辰'],jian:['卯','酉'],fan:['卯','酉'],fu:['寅','丑','子'],si:['巳','辰','卯']},
未:{gu:['申','辰'],jian:['辰','戌'],fan:['辰','戌'],fu:['酉','戌','亥'],si:['申','未','午']},
申:{gu:['亥','未'],jian:['子','午'],fan:['巳','亥'],fu:['寅','丑','子'],si:['申','未','午']},
酉:{gu:['亥','未'],jian:['丑','未'],fan:['子','午'],fu:['申','酉','戌'],si:['亥','戌','酉']},
戌:{gu:['亥','未'],jian:['卯','酉'],fan:['丑','未'],fu:['巳','辰','卯'],si:['亥','戌','酉']},
亥:{gu:['寅','戌'],jian:['辰','戌'],fan:['寅','申'],fu:['子','丑','寅'],si:['子','丑','寅']}
};
/* 下定每月吉日（按原文录入；“五X”疑为“乙X”、“午子”疑为“戊子”，保留原文） */
const HJ_XD={
1:['甲子','丙子','丙午','戊午','辛酉','己酉'],2:['五未日','丁亥','己亥','辛亥','丙戌'],3:['五子日','戊寅','丙子','戊申','庚申'],
4:['五卯日','己丑','癸丑','甲子','丙子','丙戌'],5:['五寅日','五辰日','丙戌'],6:['五寅日','五卯日','乙亥','丁亥','辛亥'],
7:['五辰日','丙子','午子'],8:['乙丑','丁丑','癸丑','壬辰','庚辰','丙辰'],9:['庚午','丙午','壬午','辛卯','己卯'],
10:['五未日','乙卯','丁卯','壬午','庚午'],11:['戊辰','壬辰','壬申','甲申','庚申','丁丑','乙丑'],12:['甲寅','丙寅','戊寅','己巳','辛卯','癸卯']};
const HJ_FANG={
喜神:'甲己在艮，乙庚在乾，丙辛在坤，丁壬在离，戊癸在巽。喜怒：甲己端坐，乙庚睡，丙辛怒，丁壬醉，戊癸笑。',
福神:'甲乙东南，丙丁正东，戊北，己南，庚辛坤，壬乾，癸西。',
财神:'甲乙东北，丙丁西南，戊己正北，庚辛正东，壬癸正南。',
破败五鬼:'甲己东南，乙庚艮，丙辛正北，丁壬西北，戊癸西南。',
天喜:'正戌、二亥、三子、四丑、五寅、六卯、七辰、八巳、九午、十未、十一申、十二酉。',
天富:'正辰、二巳、三午、四未、五申、六酉、七戌、八亥、九子、十丑、十一寅、十二卯。',
天贵:'春甲乙、夏丙丁、秋庚辛、冬壬癸。',
天成:'正未、二丁、三亥、四丑、五卯、六巳、七未、八酉、九亥、十丑、十一卯、十二巳。',
月财:'正午、二辰、三巳、四未、五酉、六亥、七午、八辰、九巳、十未、十一酉、十二亥。',
月恩:'正亥、二寅、三巳、四申、五亥、六寅、七巳、八申、九亥、十寅、十一巳、十二申。',
月德:'正丙、二丁、三庚、四己、五戊、六辛、七壬、八癸、九庚、十甲、十一乙、十二辛。',
母仓:'春亥子、夏寅卯、秋辰戌丑未、冬申酉。',
大红沙:'春戊子、夏辰巳、秋戊未、冬甲戌（百事吉）。',
小红沙:'正四七十月逢巳，二五八冬逢酉，三六九腊逢丑。',
黄沙:'正四七十逢午，二五八冬逢寅，三六九腊逢子。',
天保:'正七马朝坪，二八牛耕春，三九蛇当路，四十兔出林，五十一月龙坐殿，六十二月虎上山。'
};
const HJ_MORE=[
'男女禁婚年（本页新表）：男命子年忌未、丑忌申、寅忌酉、卯忌戌、辰忌亥、巳忌子、午忌丑、未忌寅、申忌卯、酉忌辰、戌忌巳、亥忌午；女命子忌卯、丑忌寅、寅忌丑、卯忌子、辰忌亥（原文另列辰年丑、戌，存疑待核）、巳忌戌、午忌酉、未忌申、申忌未、酉忌午、戌忌巳、亥忌辰。',
'无春之年（当年无立春，俗称寡年）、本命年，民俗多不嫁娶。',
'大利月口诀：正七迎鸡兔，二八虎和猴，三九蛇与猪，四十龙狗行，五十一月牛羊出，六十一月鼠马同。小利月：正七迎龙狗，二八牛羊行，三九鼠马走，四十鸡兔迎，五十一月虎猴出，六十二月蛇猪同。',
'当梁勾绞：子忌卯酉、丑忌辰戌、寅忌巳亥、卯忌子午、辰忌丑未、巳忌寅申、午忌卯酉、未忌辰戌、申忌巳亥、酉忌子午、戌忌丑未、亥忌寅申。',
'娶送女客忌三相：申子辰年忌蛇鸡牛，巳酉丑年忌虎马狗，寅午戌年忌猪兔羊，亥卯未年忌龙鼠猴。',
'上下车轿方：寅卯辰女面向西，巳午未女面向北，申酉戌女面向东，亥子丑女面向南；宜背本年，遇五鬼、死门在北，或迎喜神亦可。',
'安床坐帐方：寅卯辰女北房西间、南房东间，坐丙向壬；巳午未女东房北间、西房南间，坐庚向甲；申酉戌女北房西间、南房东间，坐壬向丙；亥子丑女东房北间、西房南间，坐甲向庚。',
'嫁娶周堂：大月从夫向姑顺数，小月从妇向灶逆数；夫、姑、堂、翁、弟、厨、灶、妇。纳婿周堂：大月从夫向姑顺行，小月从户向厨逆行，遇公、姑、夫、弟不用。',
'女命空亡：子丑年忌十三、十四、二十三；寅年忌初十、十三；卯年忌十四、初七；辰年忌十一、十七；巳年忌十四、初七；午年忌十五、二十六；未年忌初十、十三；申年忌初十、十三；酉年忌初七、十四；戌年忌十七、二十三；亥年忌十六、二十二。',
'红嘴朱雀：壬申、辛巳、庚寅、己亥、戊申、丁巳。孤鸾杀：甲戌、戊申、乙巳、辛亥、丁巳、壬午。横天朱雀：每月初一不嫁娶。三娘煞：初三、十三、二十三、二十七（原文又列初七、十八、廿二，各派不同）。',
'大杀白虎入中宫：戊辰、丁丑、丙戌、乙未、甲辰、癸丑、壬戌。女命和尚公：寅卯生人忌巳酉丑年月日时，巳午未生人忌申子辰，申酉戌生人忌亥卯未，亥子丑生人忌寅午戌；年月单支不忌，日时忌。',
'嫁娶值宿：角、房、室、壁、胃、毕、井、张、轸、斗、娄等民俗称吉；亢、氐、心、尾、危、虚、女、奎、鬼、嘴、参、星、翼、昴等民俗称凶，仅作民俗记录。',
'破家凶杀：子午卯酉生人忌卯酉时，辰戌丑未生人忌子午时，寅申巳亥生人忌亥丑时；子午卯酉月忌酉日，辰戌丑未月忌未日，寅申巳亥月忌子午时。',
'天地相去日：戊辰、庚辰、乙未。生离日：丑亥不相逢，春子、夏卯、秋午、冬酉。嫁娶看天地：定、成、平、满、除、开、危、合为传统取用范围。',
'内三堂：按女命纳音五行及生月，查翁、姑、夫（男命查岳、母、妻）所忌五行；原文为寅卯木、巳午火、辰戌丑未土、申酉金、亥子水五组，具体以原书逐月表为准。',
'男女合婚：东四宫（一三四九）与西四宫（二六七八）宜同宫；生气、天医为上婚，游魂为中，五鬼为下；男五宫寄坤二、女五宫寄艮八。此为传统命理学说法。',
'玉历碎金赋要诀：先定女命利期，次配男命；帝后、不将、三合、五合、六合、二德三奇可解；周堂值夫值妇、横天朱雀、四离四绝、受死往亡、月厌、厌对、自缢、伏断、空亡、亥不行嫁、箭刃、天狗白虎朱雀、夫星天嗣被冲、胎元胎元日、埋儿、流霞、红艳、夫星嗣星死墓绝等，均需结合全局与贵人制化。'
];

const ZHI_ZOO={子:'鼠',丑:'牛',寅:'虎',卯:'兔',辰:'龙',巳:'蛇',午:'马',未:'羊',申:'猴',酉:'鸡',戌:'狗',亥:'猪'};
/* ===== 六十甲子嫁娶命局结构化库（以完整干支为键，对齐择吉 JSON 字段；值由原书命局表程序化映射） ===== */
const HJ60=(function(){
  const OUT={};
  const Z12=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  for(let i=0;i<60;i++){
    const gz=GAN[i%10]+ZHI[i%12], z=ZHI[i%12];
    const stars=HJ_STARS[i]||[];
    const d3=HJ_DAY3[i]||[];
    const misc=HJ_MISC[z]||{gu:[],jian:[],fan:[],fu:[],si:[]};
    const jue=HJ_JUE[z]||[];
    const hm=HJ_MONTH[z]||[];
    const dayJi={};
    Z12.forEach(dz=>{
      let txt='（中）无重忌，结合全局与贵人制化参用。';
      if(d3[0]&&dz===d3[0]) txt='（凶）灭子胎日（'+d3[0]+'日），原书称大凶不用。';
      else if(d3[1]&&dz===d3[1]) txt='（凶）冲母腹日（'+d3[1]+'日），原书称大凶不用。';
      else if(d3[2]&&dz===d3[2]) txt='（凶）犯三煞日（'+d3[2]+'日），原书称虽有贵人解亦多不用。';
      if(dz==='亥') txt='（凶）亥日彭祖忌，原书称勿嫁娶。';
      dayJi[dz]=txt;
    });
    OUT[gz]={
      ganzhi:gz, animal:ZHI_ZOO[z],
      female:{
        marryMonth:{big:hm.slice(0,2),small:hm.slice(2,4),wenggu:hm.slice(4,6),parents:hm.slice(6,8),husbandBad:hm.slice(8,10),wifeBad:hm.slice(10,12)},
        marryMonthName:HJ_MONTH_NAME,
        guChenGuaXiu:misc.gu.length?('忌'+misc.gu.join('、')+'二字全，不全可用。'):'原书未录',
        jianRen:misc.jian.length?('忌'+misc.jian.join('、')+'二字全，不全可用。'):'原书未录',
        fanMuSha:misc.fan.length?('忌'+misc.fan.join('、')+'二字全，不全可用。'):'原书未录',
        fuXingSiMuJue:misc.fu.length?('忌'+misc.fu.join('、')+'三字全，不全可用。'):'原书未录',
        tianSiSiMuJue:misc.si.length?('忌'+misc.si.join('、')+'三字全，不全可用。'):'原书未录',
        zhenFuXing:stars[0]||'', zhenTianSi:stars[1]||'',
        taiYuan:stars[2]||'', mingGong:stars[3]||'', nanNvGong:stars[4]||'', fuQiGong:stars[5]||'',
        dayJi,
        timeJi:{
          jueFangMonth:jue[0]?jue[0]+'月绝房煞':'原书未录',
          maiErBad:jue[1]?jue[1]+'时埋儿煞，原书称忌':'原书未录',
          chongBad:jue[2]?jue[2]+'时犯相冲，民俗慎用':'原书未录',
          hongYan:jue[3]?jue[3]+'时犯红艳，需结合命局制化':'原书未录'
        }
      },
      male:{
        jianRen:misc.jian.length?('忌'+misc.jian.join('、')+'二字全，三合贵可化。'):'原书未录',
        zhenQiXing:'', zhenTianGuan:'', chongQiXing:'', chongTianGuan:''
      }
    };
  }
  return OUT;
})();
function hj60Get(gz){return HJ60[gz]||null;}
/* 当梁、勾绞（女命支→忌日支两个） */
const HJ_DANGLIANG={子:['卯','酉'],丑:['辰','戌'],寅:['巳','亥'],卯:['子','午'],辰:['丑','未'],巳:['寅','申'],午:['卯','酉'],未:['辰','戌'],申:['巳','亥'],酉:['子','午'],戌:['丑','未'],亥:['寅','申']};
const HJ_YINCHA=['辛卯','壬辰','癸巳','丙午','丁未','戊申','辛酉','壬戌','癸亥','丙子','丁丑','戊寅'];
const HJ_WULI=['甲申','乙酉','丙申','丁酉','戊申','己酉','壬申','癸酉'];
const HJ_BAZHUAN=['丁未','己未','庚申','甲寅','癸丑'];
const HJ_SIJI={春:'甲子',夏:'丙子',秋:'庚子',冬:'壬子'};
const HJ_SANN={3:'',7:'',13:'',18:'',22:'',27:''};
/* 周堂：大月从夫顺行，小月从妇逆行（顺行环位：夫 姑 堂 翁 第 灶 妇 厨） */
const ZT_ORDER=['夫','姑','堂','翁','第','灶','妇','厨'];
const ZT_GOOD=['堂','第','灶','厨'];
const CHONG_MAP={子:'午',午:'子',丑:'未',未:'丑',寅:'申',申:'寅',卯:'酉',酉:'卯',辰:'戌',戌:'辰',巳:'亥',亥:'巳'};
const LIUHE={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
const SANHE_SET={申:['子','辰'],子:['申','辰'],辰:['申','子'],巳:['酉','丑'],酉:['巳','丑'],丑:['巳','酉'],寅:['午','戌'],午:['寅','戌'],戌:['寅','午'],亥:['卯','未'],卯:['亥','未'],未:['亥','卯']};
function hjBjjCheck(lm,gz){
  const txt=BJJ[lm]||'';
  const arr=txt.split(/\s+/).filter(Boolean);
  return arr.includes(gz);
}
function hjPanel(date,info){
  const row=info.row, gz=info.gz||'', gan=gz[0]||'', zhi=gz[1]||'';
  const lunar=info.lunar||'';
  const lm=evLunarMonth(lunar)||0, ld=evLunarDayNum(lunar);
  const yearGZ=row?String(row[1]||''):'';
  const yearZhi=yearGZ?yearGZ[1]:'';
  const nv=__hj.nv||'子', nan=__hj.nan||'';
  const good=[],soft=[],bad=[],notes=[];
  /* 择年 */
  if(yearZhi){
    if(nv&&HJ_M_NV[nv]===yearZhi) bad.push('女命禁婚年：'+yearZhi+'年忌'+ZHI_ZOO[yearZhi]+'（女命'+nv+'，原书称不宜出闺）');
    if(nan&&HJ_M_NAN[nan]===yearZhi) bad.push('男命禁婚年：'+yearZhi+'年忌'+ZHI_ZOO[yearZhi]+'（男命'+nan+'，原书称不宜娶亲）');
  }
  /* 择月 */
  const hm=HJ_MONTH[nv]||[];
  if(lm){
    const idx=hm.indexOf(lm);
    if(idx<4) good.push('女命'+nv+'相：'+EV_MONTH_CN[lm-1]+'月为'+HJ_MONTH_NAME[idx]+'（嫁娶首选）');
    else bad.push('女命'+nv+'相：'+EV_MONTH_CN[lm-1]+'月为'+HJ_MONTH_NAME[idx]+'，民俗不宜嫁娶');
    notes.push('女命'+nv+'相 大利月：'+hm[0]+'、'+hm[1]+'月；小利月：'+hm[2]+'、'+hm[3]+'月');
  }
  /* 择日 */
  if(ld!=null&&HJ_SANN[ld]!==undefined) bad.push('三娘煞日（每月初三、初七、十三、十八、廿二、廿七）');
  if(HJ_YINCHA.includes(gz)) bad.push('阴差阳错日（'+gz+'）');
  if(HJ_WULI.includes(gz)) bad.push('五离日（'+gz+'）');
  if(HJ_BAZHUAN.includes(gz)) soft.push('八专日（忌嫁娶，信息吉者可慎用）');
  const season=lm>=1&&lm<=3?'春':lm>=4&&lm<=6?'夏':lm>=7&&lm<=9?'秋':'冬';
  if(HJ_SIJI[season]===gz) soft.push('四忌日（'+season+'季'+gz+'，忌嫁娶）');
  /* 红沙 */
  const hsMap={1:'酉',4:'酉',7:'酉',10:'酉',2:'巳',5:'巳',8:'巳',11:'巳',3:'丑',6:'丑',9:'丑',12:'丑'};
  if(lm&&hsMap[lm]===zhi) bad.push('红沙日（'+EV_MONTH_CN[lm-1]+'月忌'+hsMap[lm]+'日，嫁娶犯红沙民俗大忌）');
  /* 月忌 */
  if([5,14,23].includes(ld)) soft.push('月忌日（初五、十四、二十三）');
  /* 杨公忌 */
  const yg=ygHit(lunar); if(yg) bad.push('杨公忌日（'+yg+'）');
  /* 横天朱雀 初一 */
  if(ld===1) bad.push('横天朱雀：初一嫁娶民俗忌（初一行嫁主再嫁）');
  /* 四离四绝 */
  const nd=new Date(date+'T00:00:00Z'); nd.setUTCDate(nd.getUTCDate()+1);
  const nds=nd.toISOString().slice(0,10), ni=byDate[nds];
  const nxJq=ni!=null?String(DATA[ni][4]||'').trim():'';
  if(['立春','立夏','立秋','立冬'].includes(nxJq)) bad.push('四绝日（次日'+nxJq+'，嫁娶忌）');
  if(['春分','秋分','夏至','冬至'].includes(nxJq)) bad.push('四离日（次日'+nxJq+'，嫁娶忌）');
  /* 不将 */
  if(lm&&hjBjjCheck(lm,gz)) good.push('阴阳不将日（嫁娶最宜）');
  /* 当梁勾绞 */
  if(HJ_DANGLIANG[nv]&&HJ_DANGLIANG[nv].includes(zhi)) bad.push('女命'+nv+'相当梁勾绞日：忌'+HJ_DANGLIANG[nv].join('、')+'日');
  /* 周堂（按农历实际大小月，大月30天、小月29天） */
  if(ld){
    var ztLu=null; try{ var dp=date.split('-'); ztLu=ztSolarToLunar(+dp[0],+dp[1],+dp[2]); }catch(e){}
    var big=ztLu? ztLu.len===30 : true;
    var start=big?0:6; /* 大月夫起，小月妇起（妇在顺环第7位） */
    var step=big?1:-1;
    var pos=((start+(ld-1)*step)%8+8)%8;
    var zt=ZT_ORDER[pos];
    if(ZT_GOOD.includes(zt)) good.push('嫁娶周堂值「'+zt+'」，吉');
    else soft.push('嫁娶周堂值「'+zt+'」，民俗不吉'+(/翁|姑/.test(zt)?'（若本人无翁姑可酌用）':''));
  }
  /* 命局 */
  const full=hjFull(__hj.nvYear);
  const h60nv=hj60Get(hjYearGZ(__hj.nvYear));
  const h60nan=hj60Get(hjYearGZ(__hj.nanYear));
  hjYearShen(nv,yearZhi).forEach(x=>bad.push(x));
  hjStarChecks(gz,full).forEach(o=>{ if(o.t==='bad')bad.push(o.x); else soft.push(o.x); });
  hjDaySpecial(nv,lm,zhi,full).forEach(o=>{ if(o.t==='bad')bad.push(o.x); else soft.push(o.x); });
  hjMiscNotes(nv).forEach(x=>notes.push(x));
  if(CHONG_MAP[nv]===zhi) bad.push('日支冲女命：'+nv+'相遇'+zhi+'日，六冲忌用');
  if(nan&&CHONG_MAP[nan]===zhi) bad.push('日支冲男命：'+nan+'相遇'+zhi+'日，六冲忌用');
  if(LIUHE[nv]===zhi) good.push('六合日（'+nv+'与'+zhi+'六合）');
  if(SANHE_SET[nv]&&SANHE_SET[nv].includes(zhi)) good.push('三合日（'+nv+'与'+zhi+'三合）');
  if(/天德|月德|天赦|天愿|母仓|月恩/.test(String(row?row[21]:''))) good.push('德神临日（'+(row[21])+'）');
  /* 值神 */
  const shenAll=[String(row?row[6]:''),String(row?row[8]:'')].join('|');
  if(/勾陈/.test(shenAll)) soft.push('勾陈黑道日');
  if(/白虎/.test(shenAll)) soft.push('白虎黑道日（民俗可用麒麟符制化）');
  if(/朱雀/.test(shenAll)) soft.push('朱雀黑道日（民俗忌嫁娶，可用凤凰符制化）');
  if(/司命|玉堂|青龙|明堂|金匮/.test(shenAll)) good.push('黄道日（'+(row[6]&&/司命|玉堂|青龙|明堂|金匮/.test(row[6])?row[6]:row[8])+'）');
  /* 民俗附加 */
  if([3,7,9].includes(lm)) notes.push('民俗：农历三、七、九月多视为不宜办喜事（三月清明、七月盂兰、九月重阳），建议核对');
  const cls=bad.length?'bad':(good.length?'good':(soft.length?'warn':'neutral'));
  const __kekHtml=(function(){var s2=(typeof hjKekInfo==='function')?hjKekInfo():'';return s2?'<div class="ev-note" style="color:#8a2b12;font-weight:600;margin:2px 0 8px">择时辰刻：'+evEsc(s2)+'</div>':'';})();
  return `
  <div class="ev-section" style="margin-top:14px">
    <h4>嫁娶择日 · 古法专项</h4>
    <div class="anz-in">
      <label>女方出生年<select onchange="hjSetBirth('nv',this.value)">${Array.from({length:60},(_,i)=>1984+i).map(y=>'<option value="'+y+'"'+(y===__hj.nvYear?' selected':'')+'>'+y+'年（'+hjYearGZ(y)+'）</option>').join('')}</select></label>
      <label>女方地支<input value="${evEsc(nv)}" maxlength="1" onchange="hjSet('nv',this.value.trim()||'子')" placeholder="如子"></label>
      <label>月<select onchange="hjSet('nvM',Number(this.value))">${Array.from({length:12},(_,i)=>i+1).map(m=>'<option value="'+m+'"'+(m===Number(__hj.nvM)?' selected':'')+'>'+m+'月</option>').join('')}</select></label>
      <label>日<select onchange="hjSet('nvD',Number(this.value))">${Array.from({length:31},(_,i)=>i+1).map(m=>'<option value="'+m+'"'+(m===Number(__hj.nvD)?' selected':'')+'>'+m+'日</option>').join('')}</select></label>
      <label>时<select onchange="hjSet('nvH',Number(this.value))">${Array.from({length:24},(_,i)=>i).map(h=>'<option value="'+h+'"'+(h===Number(__hj.nvH)?' selected':'')+'>'+('0'+h).slice(-2)+'时</option>').join('')}</select></label>
      <label>分<select onchange="hjSet('nvMin',Number(this.value))">${Array.from({length:12},(_,i)=>i*5).map(m=>'<option value="'+m+'"'+(m===Number(__hj.nvMin)?' selected':'')+'>'+('0'+m).slice(-2)+'分</option>').join('')}</select></label>
    </div>
    <div class="ev-note" style="margin:2px 0 8px">女命出生：<b>${evEsc(hjFmtBirth(__hj.nvYear,__hj.nvM,__hj.nvD,__hj.nvH,__hj.nvMin))}</b></div>
    <div class="anz-in">
      <label>男方出生年<select onchange="hjSetBirth('nan',this.value)">${Array.from({length:60},(_,i)=>1984+i).map(y=>'<option value="'+y+'"'+(y===__hj.nanYear?' selected':'')+'>'+y+'年（'+hjYearGZ(y)+'）</option>').join('')}</select></label>
      <label>男方地支<input value="${evEsc(nan)}" maxlength="1" onchange="hjSet('nan',this.value.trim())" placeholder="可不填"></label>
      <label>月<select onchange="hjSet('nanM',Number(this.value))">${Array.from({length:12},(_,i)=>i+1).map(m=>'<option value="'+m+'"'+(m===Number(__hj.nanM)?' selected':'')+'>'+m+'月</option>').join('')}</select></label>
      <label>日<select onchange="hjSet('nanD',Number(this.value))">${Array.from({length:31},(_,i)=>i+1).map(m=>'<option value="'+m+'"'+(m===Number(__hj.nanD)?' selected':'')+'>'+m+'日</option>').join('')}</select></label>
      <label>时<select onchange="hjSet('nanH',Number(this.value))">${Array.from({length:24},(_,i)=>i).map(h=>'<option value="'+h+'"'+(h===Number(__hj.nanH)?' selected':'')+'>'+('0'+h).slice(-2)+'时</option>').join('')}</select></label>
      <label>分<select onchange="hjSet('nanMin',Number(this.value))">${Array.from({length:12},(_,i)=>i*5).map(m=>'<option value="'+m+'"'+(m===Number(__hj.nanMin)?' selected':'')+'>'+('0'+m).slice(-2)+'分</option>').join('')}</select></label>
      <label>择时<select onchange="hjSet('hour',this.value)">${['','子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'].map(z=>'<option value="'+z+'"'+(z===__hj.hour?' selected':'')+'>'+(z||'不选')+'时</option>').join('')}</select></label>
      <label>刻<select onchange="hjSet('kek',Number(this.value))">${Array.from({length:9},(_,i)=>i).map(k=>'<option value="'+k+'"'+(k===Number(__hj.kek)?' selected':'')+'>'+((k?HK_KCN[k-1]+'刻':'不选刻'))+'</option>').join('')}</select></label>
    </div>
    ${__kekHtml}
    <div class="ev-note" style="margin:2px 0 8px">男命出生：<b>${evEsc(hjFmtBirth(__hj.nanYear,__hj.nanM,__hj.nanD,__hj.nanH,__hj.nanMin))}</b></div>
    <div class="ev-section" style="margin-top:8px;background:#fff8ec;border:1px solid #e4d7bd;border-radius:8px;padding:8px 10px">
      <h4 style="margin:0 0 6px">女方完整命局（${evEsc(hjYearGZ(__hj.nvYear))}女）</h4>
      <div class="ev-note" style="line-height:1.8">夫星：<b>${evEsc(full[0]||'—')}</b>｜天嗣：<b>${evEsc(full[1]||'—')}</b>｜胎元：<b>${evEsc(full[2]||'—')}</b>｜命宫：<b>${evEsc(full[3]||'—')}</b>｜男女宫：<b>${evEsc(full[4]||'—')}</b>｜夫妻宫：<b>${evEsc(full[5]||'—')}</b></div>
      <div class="ev-note" style="margin-top:4px">大利月：${(HJ_MONTH[nv]||[]).slice(0,2).join('、')}；小利月：${(HJ_MONTH[nv]||[]).slice(2,4).join('、')}；妨翁姑：${(HJ_MONTH[nv]||[]).slice(4,6).join('、')}；妨父母：${(HJ_MONTH[nv]||[]).slice(6,8).join('、')}；妨夫：${(HJ_MONTH[nv]||[]).slice(8,10).join('、')}；妨自身：${(HJ_MONTH[nv]||[]).slice(10,12).join('、')}</div>
      <div class="ev-note" style="margin-top:4px">${evEsc(hjMiscNotes(nv).join(''))}</div>
      ${h60nv?`<div class="ev-note" style="margin-top:4px;line-height:1.8">六十甲子命局：孤辰寡宿：<b>${evEsc(h60nv.female.guChenGuaXiu)}</b>｜箭刃：<b>${evEsc(h60nv.female.jianRen)}</b>｜反目煞：<b>${evEsc(h60nv.female.fanMuSha)}</b>｜夫星死墓绝：<b>${evEsc(h60nv.female.fuXingSiMuJue)}</b>｜天嗣死墓绝：<b>${evEsc(h60nv.female.tianSiSiMuJue)}</b></div>
      <div class="ev-note" style="margin-top:4px"><b>十二日吉凶：</b>${Object.entries(h60nv.female.dayJi).map(([k,v])=>'<span style="display:inline-block;margin:2px 6px 2px 0" title="'+evEsc(v)+'">'+k+'日 <b style="'+(/凶/.test(v)?'color:#b02a1a':'color:#8a6a1f')+'">'+(/凶/.test(v)?'忌':'中')+'</b></span>').join('')}</div>
      <div class="ev-note" style="margin-top:4px"><b>时辰／月份忌：</b>${evEsc(h60nv.female.timeJi.jueFangMonth)}；${evEsc(h60nv.female.timeJi.maiErBad)}；${evEsc(h60nv.female.timeJi.chongBad)}；${evEsc(h60nv.female.timeJi.hongYan)}</div>`:''}
    </div>
    ${h60nan?`<div class="ev-section" style="margin-top:8px;background:#fff8ec;border:1px solid #e4d7bd;border-radius:8px;padding:8px 10px">
      <h4 style="margin:0 0 6px">男方命局（${evEsc(hjYearGZ(__hj.nanYear))}男）</h4>
      <div class="ev-note" style="line-height:1.8">箭刃：<b>${evEsc(h60nan.male.jianRen)}</b>｜真妻星：<b>${evEsc(h60nan.male.zhenQiXing||'原书未录，可手填')}</b>｜真天官：<b>${evEsc(h60nan.male.zhenTianGuan||'原书未录，可手填')}</b>｜正冲妻星：<b>${evEsc(h60nan.male.chongQiXing||'—')}</b>｜正冲天官：<b>${evEsc(h60nan.male.chongTianGuan||'—')}</b></div>
    </div>`:''}
    <div class="ev-section" style="margin-top:10px;border-left:3px solid #1f7a34;padding-left:8px">
      <h4 style="margin:0 0 6px">吉期（全年嫁娶吉日 · 按女命${evEsc(nv)}相排月）</h4>
      <div class="ev-note" style="line-height:1.8">
        <span style="color:#1f7a34;font-weight:700">■ 吉</span>：大利月、小利月，首选；
        <span style="color:#0e8a86;font-weight:700">■ 慎用</span>：妨翁姑、妨父母月，条件合适方可用；
        <span style="color:#b02a1a;font-weight:700">■ 禁用</span>：妨夫、妨女身月，及命中冲命、三煞等重忌日，不可选。
      </div>
    </div>
    ${hjBookHtml()}
    <div class="anz-in" style="margin-top:8px;flex-wrap:wrap;gap:8px 12px">
      <label>筛选年份<select onchange="hjYearSet(this.value)">${Array.from({length:61},(_,i)=>2000+i).map(y=>'<option value="'+y+'"'+(y===__hjYear?' selected':'')+'>'+y+'年</option>').join('')}</select></label>
      <label>筛选月份<select onchange="hjMonthSet(this.value)">${'<option value="all">全年（不选月）</option>'+[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>'<option value="'+m+'"'+(String(m)===__hjMonth?' selected':'')+'>'+EV_MONTH_CN[m-1]+'月</option>').join('')}</select></label>
    </div>
    <div id="hjDayList"></div>
    <div id="hjJieqi"></div>
    <div id="hjChosen"></div>
    <div id="hjAutoOut"></div>
    <div class="ev-status ${cls}" style="margin-top:10px">
      <div class="ev-meta">${evEsc(date)}｜${evEsc(lunar||'农历未取到')}｜${evEsc(gz)}日｜女命：${evEsc(nv)}｜男命：${evEsc(nan||'未填')}</div>
      <div class="ev-big">${bad.length?'民俗不宜（见忌项）':good.length?'吉神临日，可作参考':'无明显吉凶标注'}</div>
    </div>
    ${good.length?'<div class="ev-list"><li><b>吉：</b>'+good.map(evEsc).join('；')+'</li></div>':''}
    ${soft.length?'<div class="ev-list"><li><b>民俗忌（可酌情）：</b>'+soft.map(evEsc).join('；')+'</li></div>':''}
    ${bad.length?'<div class="ev-list bad"><li><b>重点忌：</b>'+bad.map(evEsc).join('；')+'</li></div>':''}
    ${notes.length?'<div class="ev-note">'+notes.map(evEsc).join('<br>')+'</div>':''}
    <div class="ev-note">择时：寅申日加子、卯酉日起寅、辰戌起辰、巳亥起午、子午起申、丑未起戌；依次青龙、明堂、天刑、朱雀、金匮、天德、白虎、玉堂、天牢、玄武、司命、勾陈。青龙、明堂、金匮、天德、玉堂、司命为吉时。</div>
    <div class="ev-note" style="color:#8a2b12;font-weight:600">【免责】以上为传统民俗文化参考，无科学依据，不可作为婚嫁决策依据；月份大小、周堂起例各派略有出入，务必核原书。</div>
  </div>`;
}

/* ---- 嫁娶自动筛选：按女命/男命全年扫日 ---- */
let __hjYear=2027, __hjAutoHtml='', __hjMonth='all', __hjChecked={};
function hjYearSet(v){__hjYear=Number(v);__hjAutoHtml='';hjRenderDays();}
function hjMonthSet(v){__hjMonth=v;hjRenderDays();}
function hjToggleDay(date,checked){__hjChecked[date]=!!checked;hjRenderChosen();}
function hjDayList(){
  const y=String(__hjYear), out=[];
  HJSRC().forEach(d=>{ if(d[0].slice(0,4)!==y) return; const v=hjDayVerdict(d); out.push({d,v}); });
  return out.filter(o=>__hjMonth==='all'||o.v.lm===Number(__hjMonth)).sort((a,b)=>a.d[0]<b.d[0]?-1:1);
}
/* ---- 大利月/小利月 逐日吉凶全表 ---- */
/* 吉期分级：吉＝绿｜慎用＝青｜禁用＝红 */
function hjMonthTier(lm){
  const nv=__hj.nv||'子', hm=HJ_MONTH[nv]||[], mi=hm.indexOf(lm);
  if(mi<0) return {t:'ok', name:'非利月', mi};
  if(mi<2) return {t:'ok', name:'大利月', mi};
  if(mi<4) return {t:'mid', name:'小利月', mi};
  if(mi<8) return {t:'warn', name:HJ_MONTH_NAME[mi], mi};   // 妨翁姑 / 妨父母：慎用
  return {t:'no', name:HJ_MONTH_NAME[mi], mi};            // 妨夫 / 妨女身：禁用
}
function hjDayVerdict(d){
  const gz=evDayPillar(d), zhi=gz[1];
  const lunar=d[3]||'', lm=evLunarMonth(lunar)||0, ld=evLunarDayNum(lunar);
  const nv=__hj.nv||'子', nan=__hj.nan||'';
  const bad=[], good=[];
  const mt=hjMonthTier(lm);
  if(mt.t==='warn') bad.push('慎用（'+mt.name+'）');
  if(mt.t==='no') bad.push('忌月（'+mt.name+'）');
  if(CHONG_MAP[nv]===zhi) bad.push('冲女命');
  if(nan&&CHONG_MAP[nan]===zhi) bad.push('冲男命');
  if(HJ_SANN[ld]!==undefined) bad.push('三娘煞');
  if(HJ_YINCHA.includes(gz)) bad.push('阴差阳错');
  if(HJ_WULI.includes(gz)) bad.push('五离');
  if(ygHit(lunar)) bad.push('杨公忌');
  const hsMap={1:'酉',4:'酉',7:'酉',10:'酉',2:'巳',5:'巳',8:'巳',11:'巳',3:'丑',6:'丑',9:'丑',12:'丑'};
  if(lm&&hsMap[lm]===zhi) bad.push('红沙');
  if([5,14,23].includes(ld)) bad.push('月忌');
  if(ld===1) bad.push('横天朱雀初一');
  if(HJ_DANGLIANG[nv]&&HJ_DANGLIANG[nv].includes(zhi)) bad.push('当梁勾绞');
  const yz=(d[1]||'').slice(1,2);
  if(yz){ if(HJ_M_NV[nv]===yz) bad.push('女命禁婚年'); if(nan&&HJ_M_NAN[nan]===yz) bad.push('男命禁婚年'); }
  const full=hjFull(__hj.nvYear);
  hjStarChecks(gz,full).forEach(o=>{if(o.t==='bad')bad.push(o.x.split('（')[0]);});
  hjDaySpecial(nv,lm,zhi,full).forEach(o=>{if(o.t==='bad')bad.push(o.x.split('（')[0]);});
  const nd=new Date(d[0]+'T00:00:00Z'); nd.setUTCDate(nd.getUTCDate()+1);
  const ni=byDate[nd.toISOString().slice(0,10)];
  const nj=ni!=null?String(DATA[ni][4]||'').trim():'';
  if(['立春','立夏','立秋','立冬','春分','秋分','夏至','冬至'].includes(nj)) bad.push('四离四绝');
  if(lm&&hjBjjCheck(lm,gz)) good.push('不将');
  if(LIUHE[nv]===zhi) good.push('六合');
  if(SANHE_SET[nv]&&SANHE_SET[nv].includes(zhi)) good.push('三合');
  if(/天德|月德|天赦|天愿|月恩/.test(String(d[21]||''))) good.push('德神');
  const shenAll=[String(d[6]||''),String(d[8]||'')].join('|');
  if(/司命|玉堂|青龙|明堂|金匮/.test(shenAll)) good.push('黄道');
  if(/朱雀|白虎/.test(shenAll)) bad.push('黑道');
  let lv='warn';
  if(mt.t==='no'||bad.some(x=>x!==mt.name&&x.indexOf('慎用')!==0)) lv='no';
  else if(mt.t==='warn') lv='warn';
  else if((good.includes('不将')&&good.length>=2)||good.length>=2) lv='ok';
  else lv='mid';
  return {gz,lv,bad,good,lunar,lm,ld,mt};
}
function hjMonthTables(){
  const y=Number(__hjYear), nv=__hj.nv||'子';
  const hm=HJ_MONTH[nv]||[], da=hm.slice(0,2), xiao=hm.slice(2,4);
  /* 取该农历年：正月初一 → 次年正月初一前 */
  let startDs=null, endDs=null;
  HJSRC().forEach(d=>{
    const dy=Number(d[0].slice(0,4));
    if(startDs===null && dy===y && evLunarMonth(d[3])===1 && evLunarDayNum(d[3])===1) startDs=d[0];
    if(startDs!==null && endDs===null && dy===y+1 && evLunarMonth(d[3])===1 && evLunarDayNum(d[3])===1) endDs=d[0];
  });
  if(startDs===null) startDs=y+'-01-01';
  if(endDs===null) endDs=(y+1)+'-12-31';
  const rows=[];
  HJSRC().forEach(d=>{ if(d[0]<startDs||d[0]>=endDs) return; const lm=evLunarMonth(d[3])||0; if(!da.includes(lm)&&!xiao.includes(lm)) return; rows.push({d,lm,v:hjDayVerdict(d)}); });
  const head=`<div class="ev-section" style="border-left:3px solid #8a6a1f;padding-left:8px">
    <h4>${y}年 大利月／小利月 逐日吉凶（女命${evEsc(nv)}相）</h4>
    <div class="ev-note">按农历正月起到腊月止顺序排，凡该女命的大利月、小利月全月逐日列出：○＝大吉；中吉＝无重忌；禁用＝命中冲命、三煞、灭子胎、彭祖忌、三娘煞、红沙、月忌、当梁勾绞、四离四绝等。大利月：${da.join('、')}月；小利月：${xiao.join('、')}月。农历年从${startDs}起算。</div></div>`;
  const body=[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>{
    const list=rows.filter(o=>o.lm===m).sort((a,b)=>a.d[0]<b.d[0]?-1:1);
    if(!list.length) return '';
    const tag=da.includes(m)?'大利月':'小利月';
    const tone=da.includes(m)?'#1f7a34':'#8a6a1f';
    const good=list.filter(o=>o.v.lv==='ok'||o.v.lv==='mid').length, no=list.filter(o=>o.v.lv==='no').length, warn=list.filter(o=>o.v.lv==='warn').length;
    return `<div class="ev-section" style="border-left:3px solid ${tone};padding-left:8px">
      <h4 style="font-size:14px">${EV_MONTH_CN[m-1]}月 · <span style="color:${tone}">${tag}</span>（${list.length}天｜吉${good}，慎用${warn}，禁用${no}）</h4>
      <table class="ev-table" style="width:100%;font-size:12.5px">${list.map(o=>{
        const v=o.v, st=HJ_LV_STYLE[v.lv]||HJ_LV_STYLE.warn;
        const mark=`<span style="display:inline-block;width:36px;text-align:center;font-weight:700;color:${st.fg};font-size:11px">${st.tag}</span>`;
        const note=v.lv==='no'?v.bad.slice(0,3).join('·'):(v.good.join('·')||v.bad.slice(0,2).join('·')||'');
        return `<tr style="background:${st.bg}">
          <td style="white-space:nowrap">${evEsc(o.d[0].slice(5))}</td><td style="white-space:nowrap">${evEsc(v.gz)}日</td>
          <td style="white-space:nowrap">${evEsc(o.d[3])}</td><td style="width:44px;text-align:center">${mark}</td>
          <td style="color:#7a3b12;font-size:11.5px">${evEsc(note)}</td></tr>`;
      }).join('')}</table></div>`;
  }).join('');
  return head+body;
}
function hjScoreDay(d){
  const gz=evDayPillar(d), zhi=gz[1], gan=gz[0];
  const lunar=d[3]||'', lm=evLunarMonth(lunar)||0, ld=evLunarDayNum(lunar);
  const nv=__hj.nv||'子', nan=__hj.nan||'';
  const out={gz,lm,ld,score:0,why:[],bad:[]};
  const hm=HJ_MONTH[nv]||[];
  const mi=hm.indexOf(lm);
  if(lm){ if(mi<2) out.score+=3, out.why.push('大利月'); else if(mi<4) out.score+=1, out.why.push('小利月'); else out.bad.push('妨月'); }
  if(CHONG_MAP[nv]===zhi) out.bad.push('冲女命');
  if(nan&&CHONG_MAP[nan]===zhi) out.bad.push('冲男命');
  const yz=(d[1]||'').slice(1,2);
  if(yz){
    if(HJ_M_NV[nv]===yz) out.bad.push('女命禁婚年');
    if(nan&&HJ_M_NAN[nan]===yz) out.bad.push('男命禁婚年');
    hjYearShen(nv,yz).forEach(x=>out.bad.push(x.split('（')[0]));
  }
  const full=hjFull(__hj.nvYear);
  hjStarChecks(gz,full).forEach(o=>{if(o.t==='bad')out.bad.push(o.x.split('（')[0]);});
  hjDaySpecial(nv,lm,zhi,full).forEach(o=>{if(o.t==='bad')out.bad.push(o.x.split('（')[0]);});
  if(HJ_SANN[ld]!==undefined) out.bad.push('三娘煞');
  if(HJ_YINCHA.includes(gz)) out.bad.push('阴差阳错');
  if(HJ_WULI.includes(gz)) out.bad.push('五离');
  const yg=ygHit(lunar); if(yg) out.bad.push('杨公忌');
  const hsMap={1:'酉',4:'酉',7:'酉',10:'酉',2:'巳',5:'巳',8:'巳',11:'巳',3:'丑',6:'丑',9:'丑',12:'丑'};
  if(lm&&hsMap[lm]===zhi) out.bad.push('红沙');
  if([5,14,23].includes(ld)) out.bad.push('月忌');
  if(ld===1) out.bad.push('横天朱雀初一');
  if(HJ_DANGLIANG[nv]&&HJ_DANGLIANG[nv].includes(zhi)) out.bad.push('当梁勾绞');
  if(lm&&hjBjjCheck(lm,gz)) out.score+=2, out.why.push('不将');
  if(LIUHE[nv]===zhi) out.score+=1, out.why.push('六合');
  if(SANHE_SET[nv]&&SANHE_SET[nv].includes(zhi)) out.score+=1, out.why.push('三合');
  if(/天德|月德|天赦|天愿/.test(String(d[21]||''))) out.score+=1, out.why.push(String(d[21]));
  // 四离四绝
  const nd=new Date(d[0]+'T00:00:00Z'); nd.setUTCDate(nd.getUTCDate()+1);
  const ni=byDate[nd.toISOString().slice(0,10)];
  const nj=ni!=null?String(DATA[ni][4]||'').trim():'';
  if(['立春','立夏','立秋','立冬','春分','秋分','夏至','冬至'].includes(nj)) out.bad.push('四离四绝');
  return out;
}
const HJ_SHICHEN=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const HJ_MINS=Array.from({length:60},(_,i)=>i);
function hjHourOpts(cur){return HJ_SHICHEN.map(z=>'<option value="'+z+'"'+(z===cur?' selected':'')+'>'+z+'时</option>').join('');}
function hjMinOpts(cur){return HJ_MINS.map(m=>'<option value="'+String(m).padStart(2,'0')+'"'+(String(m).padStart(2,'0')===cur?' selected':'')+'>'+String(m).padStart(2,'0')+'分</option>').join('');}
/* 吉期配色：吉＝绿 #1f7a34｜慎用＝青 #0e8a86｜禁用＝红 #b02a1a */
const HJ_LV_STYLE={
  ok:   {fg:'#1f7a34', bg:'#f1f9f2', tag:'吉',   dis:false},
  mid:  {fg:'#1f7a34', bg:'#f1f9f2', tag:'吉',   dis:false},
  warn: {fg:'#0e8a86', bg:'#effafa', tag:'慎用', dis:false},
  no:   {fg:'#b02a1a', bg:'#fdf3f1', tag:'禁用', dis:true}
};
/* 吉日清单：选年出全年吉凶日（吉／慎用／禁用同列），选月再筛月；勾选吉日 */
function hjRenderDays(){
  const box=document.getElementById('hjDayList'); if(!box) return;
  const list=hjDayList();
  const counts={ok:0,warn:0,no:0,mid:0}; list.forEach(o=>counts[o.v.lv]++);
  const head=`<div class="ev-note" style="margin:4px 0 8px">共 ${list.length} 天：<b style="color:#1f7a34">吉 ${counts.ok+counts.mid}</b>｜<b style="color:#0e8a86">慎用 ${counts.warn}</b>｜<b style="color:#b02a1a">禁用 ${counts.no}</b>。吉日、慎用月可勾选；禁用日锁定不可选。打勾后到下方配梳妆、发亲、出阁、进门吉时。</div>`;
  const rows=list.map(o=>{
    const d=o.d, v=o.v, st=HJ_LV_STYLE[v.lv]||HJ_LV_STYLE.warn;
    const ck=!!__hjChecked[d[0]];
    const note=v.lv==='no'?v.bad.slice(0,3).join('·'):(v.good.join('·')||v.bad.slice(0,2).join('·')||'');
    const dis=st.dis?' disabled':'';
    const monthTag=v.mt&&v.mt.name?`<span style="flex:0 0 78px;white-space:nowrap;color:${st.fg};font-size:11px">${v.mt.name}</span>`:'';
    return `<div class="hj-dayrow" style="display:flex;gap:8px;align-items:center;padding:7px 10px;border:1px solid ${st.fg}55;border-radius:8px;background:${st.bg};margin:6px 0;font-size:13px">
      <label style="display:flex;align-items:center;gap:6px;flex:0 0 auto">
        <input type="checkbox" ${ck?'checked':''}${dis} onchange="hjToggleDay('${d[0]}',this.checked)">
      </label>
      <span style="flex:0 0 118px;white-space:nowrap"><b>${d[0].slice(5)}</b>　${v.gz}日</span>
      <span style="flex:0 0 96px;white-space:nowrap;color:#555">${evEsc(d[3])}</span>
      ${monthTag}
      <span style="flex:1;color:#7a3b12;font-size:12px">${evEsc(note)||'—'}</span>
      <span style="flex:0 0 58px;text-align:center;font-weight:700;color:${st.fg}">${st.tag}</span>
    </div>`;
  }).join('');
  box.innerHTML=head+(rows||'<div class="ev-note">该范围没有日期。</div>');
  hjRenderChosen();
  hjRenderJieqi();
}
/* 已选吉日 + 四节点吉时（梳妆／发亲／出阁／进门） */
/* 所选年/月对应的二十四节气：选年出全年节气，选月只留该月前后节气 */
function hjRenderJieqi(){
  const box=document.getElementById('hjJieqi'); if(!box) return;
  const y=String(__hjYear);
  const jq=JIEQI[y]||{};
  const order=JQ_ORDER.filter(n=>jq[n]);
  const list=order.map(n=>{
    const v=jq[n], mm=Number(v.slice(0,2));
    return {n, v, mm, meta:'太阳黄经 '+(JQ_HJ[n]===0?'0°/360°':JQ_HJ[n]+'°')+'｜月建 '+JQ_YZ[n]+'月'};
  });
  const filtered=__hjMonth==='all'?list:list.filter(o=>o.mm===Number(__hjMonth));
  if(!filtered.length){box.innerHTML='';return;}
  const chips=filtered.map(o=>`<span style="display:inline-flex;flex-direction:column;gap:1px;padding:6px 10px;border:1px solid #e4d7bd;border-radius:8px;background:#fffdf6;min-width:104px">
    <b style="color:#8a6a1f">${o.n}</b><span style="font-size:12px;color:#333">${o.v.slice(0,2)}月${o.v.slice(3,5)}日 ${o.v.slice(6)}</span><span style="font-size:10.5px;color:#7a6a4c">${o.meta}</span></span>`).join('');
  box.innerHTML=`<div class="ev-section" style="margin-top:12px">
    <h4 style="margin:0 0 8px">${y}年${__hjMonth==='all'?'全年':EV_MONTH_CN[Number(__hjMonth)-1]+'月'}节气（${filtered.length}）</h4>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${chips}</div>
  </div>`;
}
function hjRenderChosen(){
  const box=document.getElementById('hjChosen'); if(!box) return;
  const keys=Object.keys(__hjChecked).filter(k=>__hjChecked[k]);
  if(!keys.length){box.innerHTML='<div class="ev-note" style="margin-top:10px">尚未勾选吉日。先在上方清单里给好日子打勾。</div>';return;}
  const nodes=[['XZh','XZm','梳妆'],['FQh','FQm','发亲'],['CGh','CGm','出阁'],['JMh','JMm','进门']];
  box.innerHTML=`<div class="ev-section" style="margin-top:12px;background:#fff8ec;border:1px solid #e4d7bd;border-radius:8px;padding:10px">
    <h4 style="margin:0 0 8px">已选吉日（${keys.length}）与嫁娶吉时</h4>
    <div style="display:flex;flex-wrap:wrap;gap:8px 16px;font-size:13px;margin-bottom:8px">
      ${keys.map(k=>`<span style="padding:4px 10px;border:1px solid #1f7a34;border-radius:16px;color:#1f7a34">${k.slice(5)} ${evEsc((DATA[byDate[k]]||[])[3]||'')}</span>`).join('')}
    </div>
    <div class="anz-in" style="flex-wrap:wrap;gap:8px 14px">
      ${nodes.map(([h,m,name])=>`<label>${name}<select id="hj${h}">${hjHourOpts('')}</select>时<select id="hj${m}">${hjMinOpts('')}</select>分</label>`).join('')}
    </div>
    <div class="ev-note" style="margin-top:6px">吉时按梳妆、发亲、出阁、进门四个节点分别选定；生成课单时一并带入。</div>
  </div>`;
}
function hjScan(){
  const y=String(__hjYear);
  const hits=[];
  HJSRC().forEach(d=>{
    if(d[0].slice(0,4)!==y) return;
    const o=hjScoreDay(d); if(o.bad.length) return;
    o.date=d[0]; hits.push(o);
  });
  hits.sort((a,b)=>(a.date<b.date?-1:a.date>b.date?1:0)); /* 按年初到年尾排序 */
  const best=hits.slice(0,48);
  __hjAutoHtml = `<div class="ev-section" style="margin-top:12px"><h4>${y}年 自动筛出吉日（${best.length} 天，已剔除：冲男女命、三娘煞、杨公忌、红沙、月忌、阴差阳错、五离、当梁勾绞、四离四绝、横天朱雀初一）</h4>
  <div class="ev-pills" style="display:block">`+
  best.map(o=>`<div style="margin:6px 0;padding:8px 10px;border:1px solid #e4d7bd;border-radius:8px;background:#fffdf6;font-size:13px"><b>${o.date}</b>　${o.gz}日　${EV_MONTH_CN[(o.lm||1)-1]}月${o.ld!=null?dayCN(o.ld):''}　<i>${o.why.join('·')||'无吉神'}</i></div>`).join('')+
  `</div><div class="ev-note">按公历年初到年尾排列（同分并列）。民俗参考，仍需先生核命局。</div></div>`;
  const box=document.getElementById('hjAutoOut');
  if(box) box.innerHTML=__hjAutoHtml;
}

function evRangeRender(){
  const rule=evRule(evCurrent);
  const gen=evIsGen(evCurrent);
  if(rule&&rule.info){
    const y0=document.getElementById('evYear')?document.getElementById('evYear').value:'';
    document.getElementById('evResult').innerHTML=evInfoCard(rule,y0,'');
    return;
  }
  const y=document.getElementById('evYear').value;
  const lv=document.getElementById('evRate').value;
  const cal=evCalMode;
  let m=evMode==='year'?'all':(cal==='g'?document.getElementById('evMonthR').value:document.getElementById('evMonthL').value);
  let mlabel;
  if(cal==='g'){ mlabel=m==='all'?'公历全年':m+' 月'; }
  else{ mlabel=m==='all'?'农历全年':EV_MONTH_CN[Number(m)-1]+'月'; }
  let dates=DATA.filter(d=>d[0].slice(0,4)===y);
  if(cal==='g'){ if(m!=='all') dates=dates.filter(d=>Number(d[0].slice(5,7))===Number(m)); }
  else{ if(m!=='all') dates=dates.filter(d=>evLunarMonth(d[3])===Number(m)); }
  let hits=[];
  dates.forEach(d=>{
    const lm=evLunarMonth(d[3])||0;
    const gz=evDayPillar(d);
    if(gen){ if(evGenHit(d,rule)) hits.push({d,gz,lm,why:(rule.kw.find(k=>String(d[16]).indexOf(k)>-1)||rule.label)+'日'}); }
    else {
      const ml=(rule.monthly&&rule.monthly[lm])||[];
      const fx=(rule.fixed||[]);
      if(ml.some(x=>evPillarMatch(x,gz))) hits.push({d,gz,lm,why:'原书'+EV_MONTH_CN[lm-1]+'月表'});
      else if(fx.some(x=>evPillarMatch(x,gz))) hits.push({d,gz,lm,why:'原书大吉日'});
    }
  });
  const rk=o=>{const r=rate(o.d);return r.lv==='you'?0:r.lv==='liang'?1:2;};
  if(lv==='you') hits=hits.filter(o=>rk(o)===0);
  if(lv==='youliang') hits=hits.filter(o=>rk(o)<2);
  hits.sort((a,b)=>a.d[0]<b.d[0]?-1:1);
  const c={you:0,liang:0,shen:0}; hits.forEach(o=>{const r=rate(o.d);c[r.lv]++;});
  evRangeLines=hits.map(o=>evLineText(rule,o.d));
  evRangeMeta={label:rule.label||rule.title||'',y,m,count:hits.length,cal,mlabel};
  const head=`<div class="ev-status neutral">
      <h3 class="ev-title">${evEsc(rule.label||rule.title)} · ${evEsc(y)}年 ${evEsc(mlabel)}</h3>
      <div class="ev-meta">命中 ${hits.length} 天｜优 ${c.you}｜良 ${c.liang}｜慎 ${c.shen}<br>${evEsc(rule.desc||'')}</div>
      ${hits.length?'<button type="button" class="ev-export" onclick="evExportRange()">导出 TXT 清单</button>':''}
    </div>`;
  const rows=hits.map(o=>{
    const d=o.d, r=rate(d);
    const hours=evGoodHours(d);
    return `<div class="ev-row" data-d="${d[0]}">
      <div class="ev-rd">${d[0]}<span>${wdOf(d[0])}</span></div>
      <div class="ev-rl">农历${d[3]}｜${o.gz}日｜${d[5]}${gjRowBrief(d)}<div class="ev-rh"><b>吉时：</b>${evEsc(hours.length?hours.join('、'):'当日无通书吉时')}</div></div>
      <div class="ev-rt"><span class="ev-badge ${r.lv}">${r.txt}</span><span class="ev-badge2">${evEsc(o.why)}</span></div>
    </div>`;
  }).join('');
  const box=document.getElementById('evResult');
  box.innerHTML=head+(rows?'<div class="ev-rows">'+rows+'</div>':'<div class="ev-note">该范围没有命中日，可换月份或把评级放宽。</div>')
    +(gen?'':'<div class="ev-note">原书月表按农历月份分列，此处自动按每天的农历月对照；农历月边界以节气定月，跨月首尾请复核。民俗资料，仅供查阅。</div>')
    +(gen?'<div class="ev-note">万年历宜忌为通书通用套语，实际择日仍需结合当事人命局与山向复核。</div>':'');
  box.querySelectorAll('.ev-row').forEach(r=>r.onclick=()=>{
    document.getElementById('evDate').value=r.dataset.d;
    evMode='day'; evSyncModes(); evSyncDate();
  });
}
let evRangeLines=[], evRangeMeta={label:'',y:'',m:'',count:0};
function evExportRange(){
  if(!evRangeLines.length){toast('当前没有可导出的吉日');return;}
  const mm=evRangeMeta.mlabel||'全年';
  const text=['《择吉清单》','事项：'+evRangeMeta.label,'范围：'+evRangeMeta.y+'年'+mm,'命中：'+evRangeMeta.count+' 天','',...evRangeLines,'','民俗资料，仅供查阅；实际用事请结合当事人命局、山向及专业先生复核。'].join('\n');
  const b=new Blob([text],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b); a.download='择吉清单_'+evRangeMeta.label+'_'+evRangeMeta.y+(evRangeMeta.m==='all'?'':'-'+evRangeMeta.m)+'.txt';
  document.body.appendChild(a); a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
  toast('已导出 TXT 清单');
}
function evSyncModes(){
  document.querySelectorAll('.ev-mode').forEach(b=>b.classList.toggle('on',b.dataset.m===evMode));
  const isDay=evMode==='day', isYear=evMode==='year';
  document.getElementById('evFormDay').hidden=!isDay;
  document.getElementById('evFormRange').hidden=isDay;
  const tg=document.getElementById('evRangeToggle');
  if(tg) tg.hidden=isYear;
  const gm=document.querySelector('.ev-gm'), lm=document.querySelector('.ev-lm');
  if(gm) gm.hidden=isYear||evCalMode!=='g';
  if(lm) lm.hidden=isYear||evCalMode!=='n';
}
function evSyncDate(){
  const date=document.getElementById('evDate').value;
  const info=evDayInfo(date);
  const m=evLunarMonth(info.lunar);
  evRenderMonthOptions(m||1);
  evRender();
}
(function initEv(){
  const ys=BOOK_YEARS;
  const ysel=document.getElementById('evYear');
  ysel.innerHTML=ys.map(v=>'<option'+(v===hlDate.slice(0,4)?' selected':'')+'>'+v+'</option>').join('');
  const msel=document.getElementById('evMonthR');
  msel.innerHTML='<option value="all">全年</option>'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' 月</option>').join('');
  const lsel=document.getElementById('evMonthL');
  lsel.innerHTML='<option value="all">全年</option>'+EV_MONTH_CN.map((cn,i)=>'<option value="'+(i+1)+'">'+cn+'月</option>').join('');
  function setCal(c){
    evCalMode=c;
    document.querySelectorAll('.ev-cal').forEach(b=>b.classList.toggle('on',b.dataset.c===c));
    document.querySelector('.ev-gm').hidden=(c!=='g');
    document.querySelector('.ev-lm').hidden=(c!=='n');
    evRender();
  }
  document.querySelectorAll('.ev-cal').forEach(b=>b.onclick=()=>setCal(b.dataset.c));
  document.querySelectorAll('.ev-mode').forEach(b=>b.onclick=()=>{evMode=b.dataset.m;evSyncModes();evRender();});
  const gsel=document.getElementById('evGroup');
  if(gsel){
    gsel.innerHTML='<option value="">全部事项</option>'+(window.__czGroups||[]).map(g=>'<option value="'+g+'">'+g+'</option>').join('');
    gsel.addEventListener('change',function(){ evRenderCats(); evRender(); });
  }
  evRenderCats(); evRenderMonthOptions(1); evSyncModes();
  document.getElementById('evDate').addEventListener('change',evSyncDate);
  document.getElementById('evXmYear').addEventListener('input',evRender);
  document.getElementById('evFuYear').addEventListener('input',evRender);
  document.getElementById('evYear').addEventListener('change',evRender);
  document.getElementById('evMonthR').addEventListener('change',evRender);
  document.getElementById('evMonthL').addEventListener('change',evRender);
  document.getElementById('evRate').addEventListener('change',evRender);
})();
evSyncDate();

/* ===== 择吉日历：农历/年月切换由通用日期弹层提供 ===== */





/* ---------- 时辰八刻 ---------- */
const HOURKE={
  子:{range:'23:00-01:00',k:[['凶'],['平'],['吉','旺财丁'],['吉','旺财丁'],['吉','旺人丁'],['平'],['凶'],['凶']]},
  丑:{range:'01:00-03:00',k:[['凶'],['凶'],['吉','生贵子'],['吉'],['吉','大吉利'],['凶'],['凶'],['凶']]},
  寅:{range:'03:00-05:00',k:[['凶'],['吉','旺子孙'],['吉','发大财'],['凶'],['吉','旺人丁'],['吉','旺人丁'],['凶'],['凶']]},
  卯:{range:'05:00-07:00',k:[['吉','发福吉'],['凶'],['凶'],['吉'],['凶'],['吉','发人丁'],['吉'],['吉','发横财']]},
  辰:{range:'07:00-09:00',k:[['吉','旺财吉'],['凶'],['吉','旺丁财'],['吉','大旺财'],['凶'],['吉','大旺财'],['吉'],['吉','发福吉']]},
  巳:{range:'09:00-11:00',k:[['吉','发横财'],['吉','发横财'],['吉','发横财'],['吉','发横财'],['吉','大福贵'],['吉','大福贵'],['凶'],['凶']]},
  午:{range:'11:00-13:00',k:[['凶'],['平'],['吉'],['吉','旺财吉'],['吉'],['吉','旺六畜'],['凶'],['凶']]},
  未:{range:'13:00-15:00',k:[['凶'],['凶'],['吉','旺财丁'],['吉','旺财丁'],['吉','旺财丁'],['吉','旺财丁'],['吉','旺六畜'],['凶']]},
  申:{range:'15:00-17:00',k:[['凶'],['凶'],['凶'],['凶'],['吉','旺财丁'],['吉','旺财丁'],['凶'],['凶']]},
  酉:{range:'17:00-19:00',k:[['吉','发财吉'],['吉','发财吉'],['吉','发财吉'],['吉','发财吉'],['吉','大吉利'],['吉','发财吉'],['凶'],['凶']]},
  戌:{range:'19:00-21:00',k:[['吉','发财丁'],['吉','发财丁'],['凶'],['凶'],['凶'],['凶'],['凶'],['凶']]},
  亥:{range:'21:00-23:00',k:[['吉'],['凶'],['凶'],['凶'],['凶'],['凶'],['凶'],['凶']]}
};
const HK_NAMES=Object.keys(HOURKE);
const HK_KEK_CN=['一','二','三','四','五','六','七','八'];
function hkKekText(a){return a.length>1?('吉'+a[1]):a[0];}
/* 时辰八刻吉凶（共用 HOURKE 一套数据，任何面板调用都一致） */
function keKekHtml(hz,mode){
  if(typeof HOURKE==='undefined'||!HOURKE[hz]) return '';
  return '<div class="khzk'+(mode==='col'?' khz-r':'')+'">'+HOURKE[hz].k.map(function(a,i){
    return '<span><i>'+HK_KEK_CN[i]+'刻</i><s class="'+(a[0]==='吉'?'kg':a[0]==='平'?'kp':'kb')+'">'+a[0]+'</s></span>';
  }).join('')+'</div>';
}
function hkClass(a){return a[0]==='吉'?'g':a[0]==='平'?'p':'b';}
function hkCalc(hh,mm){
  let start;
  if(hh>=23) start=23; else if(hh%2===1) start=hh; else start=hh-1;
  let elapsed=(hh*60+mm)-(start*60);
  if(elapsed<0) elapsed+=24*60;
  const kek=Math.floor(elapsed/15)+1;
  const idx=(((start+1)/2)%12+12)%12;
  return {name:HK_NAMES[idx],kek,start,elapsed};
}
function hkSync(){
  const v=document.getElementById('hkTime').value||'09:20';
  const hh=Number(v.slice(0,2)), mm=Number(v.slice(3,5));
  const r=hkCalc(hh,mm);
  const arr=HOURKE[r.name].k[r.kek-1];
  const txt=hkKekText(arr);
  const cls=arr[0]==='吉'?'':(arr[0]==='平'?'mid':'bad');
  const mm10=String(mm).padStart(2,'0');
  document.getElementById('hkResult').innerHTML=`
    <div class="hk-card ${cls}">
      <div class="hk-sub">${v} → ${hh}时${mm}分</div>
      <div class="hk-big">${r.name}时 · ${HK_KEK_CN[r.kek-1]}刻 · ${evEsc(txt)}</div>
      <div class="hk-sub">${r.name}时起于 ${HOURKE[r.name].range}；本刻为${r.kek<=4?'前一小时':'后一小时'}第${HK_KEK_CN[r.kek-1]}刻（${['0-15','15-30','30-45','45-60'][(r.kek-1)%4]} 分）。</div>
    </div>`;
  document.querySelectorAll('.hk-kek').forEach(el=>el.classList.toggle('now',el.dataset.h===r.name&&Number(el.dataset.k)===r.kek));
}
function hkRender(){
  document.getElementById('hkCards').innerHTML=HK_NAMES.map(n=>{
    const o=HOURKE[n];
    return '<div class="hk-cell"><h4>'+n+'时<span class="hk-range">'+o.range+'</span></h4><div class="hk-keks">'+
      o.k.map((a,i)=>'<span class="hk-kek '+hkClass(a)+'" data-h="'+n+'" data-k="'+(i+1)+'"><b>'+HK_KEK_CN[i]+'刻</b>：'+evEsc(hkKekText(a))+'</span>').join('')+
      '</div></div>';
  }).join('');
  hkSync();
}
hkRender();
document.getElementById('hkTime').addEventListener('input',hkSync);


/* ---------- 二十四节气 ---------- */
const JIEQI={"2026":{"小寒":"01-05 16:22","大寒":"01-20 09:44","立春":"02-04 04:01","雨水":"02-18 23:51","惊蛰":"03-05 21:58","春分":"03-20 22:45","清明":"04-05 02:39","谷雨":"04-20 09:38","立夏":"05-05 19:48","小满":"05-21 08:36","芒种":"06-05 23:48","夏至":"06-21 16:24","小暑":"07-07 09:56","大暑":"07-23 03:12","立秋":"08-07 19:42","处暑":"08-23 10:18","白露":"09-07 22:40","秋分":"09-23 08:04","寒露":"10-08 14:28","霜降":"10-23 17:37","立冬":"11-07 17:51","小雪":"11-22 15:23","大雪":"12-07 10:52","冬至":"12-22 04:49"},"2027":{"小寒":"01-05 22:09","大寒":"01-20 15:29","立春":"02-04 09:45","雨水":"02-19 05:33","惊蛰":"03-06 03:39","春分":"03-21 04:24","清明":"04-05 08:17","谷雨":"04-20 15:17","立夏":"05-06 01:24","小满":"05-21 14:17","芒种":"06-06 05:25","夏至":"06-21 22:10","小暑":"07-07 15:36","大暑":"07-23 09:04","立秋":"08-08 01:26","处暑":"08-23 16:13","白露":"09-08 04:28","秋分":"09-23 14:01","寒露":"10-08 20:16","霜降":"10-23 23:32","立冬":"11-07 23:38","小雪":"11-22 21:15","大雪":"12-07 16:37","冬至":"12-22 10:41"},"2028":{"小寒":"01-06 03:54","大寒":"01-20 21:21","立春":"02-04 15:30","雨水":"02-19 11:25","惊蛰":"03-05 09:24","春分":"03-20 10:16","清明":"04-04 14:02","谷雨":"04-19 21:09","立夏":"05-05 07:11","小满":"05-20 20:09","芒种":"06-05 11:15","夏至":"06-21 04:01","小暑":"07-06 21:29","大暑":"07-22 14:53","立秋":"08-07 07:20","处暑":"08-22 22:00","白露":"09-07 10:21","秋分":"09-22 19:44","寒露":"10-08 02:08","霜降":"10-23 05:13","立冬":"11-07 05:26","小雪":"11-22 02:54","大雪":"12-06 22:24","冬至":"12-21 16:19"},"2029":{"小寒":"01-05 09:41","大寒":"01-20 03:00","立春":"02-03 21:20","雨水":"02-18 17:07","惊蛰":"03-05 15:17","春分":"03-20 16:01","清明":"04-04 19:58","谷雨":"04-20 02:55","立夏":"05-05 13:07","小满":"05-21 01:55","芒种":"06-05 17:09","夏至":"06-21 09:47","小暑":"07-07 03:22","大暑":"07-22 20:41","立秋":"08-07 13:11","处暑":"08-23 03:51","白露":"09-07 16:11","秋分":"09-23 01:38","寒露":"10-08 07:57","霜降":"10-23 11:07","立冬":"11-07 11:16","小雪":"11-22 08:49","大雪":"12-07 04:13","冬至":"12-21 22:13"},"2030":{"小寒":"01-05 15:30","大寒":"01-20 08:54","立春":"02-04 03:08","雨水":"02-18 22:59","惊蛰":"03-05 21:02","春分":"03-20 21:51","清明":"04-05 01:40","谷雨":"04-20 08:43","立夏":"05-05 18:45","小满":"05-21 07:40","芒种":"06-05 22:44","夏至":"06-21 15:30","小暑":"07-07 08:55","大暑":"07-23 02:24","立秋":"08-07 18:46","处暑":"08-23 09:36","白露":"09-07 21:52","秋分":"09-23 07:26","寒露":"10-08 13:44","霜降":"10-23 17:00","立冬":"11-07 17:08","小雪":"11-22 14:44","大雪":"12-07 10:07","冬至":"12-22 04:09"},"2031":{"小寒":"01-05 21:22","大寒":"01-20 14:47","立春":"02-04 08:57","雨水":"02-19 04:50","惊蛰":"03-06 02:50","春分":"03-21 03:40","清明":"04-05 07:27","谷雨":"04-20 14:30","立夏":"05-06 00:34","小满":"05-21 13:27","芒种":"06-06 04:35","夏至":"06-21 21:16","小暑":"07-07 14:48","大暑":"07-23 08:10","立秋":"08-08 00:42","处暑":"08-23 15:22","白露":"09-08 03:49","秋分":"09-23 13:14","寒露":"10-08 19:42","霜降":"10-23 22:49","立冬":"11-07 23:05","小雪":"11-22 20:32","大雪":"12-07 16:02","冬至":"12-22 09:55"},"2032":{"小寒":"01-06 03:15","大寒":"01-20 20:30","立春":"02-04 14:48","雨水":"02-19 10:31","惊蛰":"03-05 08:39","春分":"03-20 09:21","清明":"04-04 13:17","谷雨":"04-19 20:13","立夏":"05-05 06:25","小满":"05-20 19:14","芒种":"06-05 10:27","夏至":"06-21 03:08","小暑":"07-06 20:40","大暑":"07-22 14:04","立秋":"08-07 06:32","处暑":"08-22 21:17","白露":"09-07 09:37","秋分":"09-22 19:10","寒露":"10-08 01:29","霜降":"10-23 04:45","立冬":"11-07 04:53","小雪":"11-22 02:30","大雪":"12-06 21:52","冬至":"12-21 15:55"},"2033":{"小寒":"01-05 09:07","大寒":"01-20 02:32","立春":"02-03 20:41","雨水":"02-18 16:33","惊蛰":"03-05 14:31","春分":"03-20 15:22","清明":"04-04 19:07","谷雨":"04-20 02:12","立夏":"05-05 12:13","小满":"05-21 01:10","芒种":"06-05 16:12","夏至":"06-21 09:00","小暑":"07-07 02:24","大暑":"07-22 19:52","立秋":"08-07 12:15","处暑":"08-23 03:01","白露":"09-07 15:19","秋分":"09-23 00:51","寒露":"10-08 07:13","霜降":"10-23 10:27","立冬":"11-07 10:40","小雪":"11-22 08:15","大雪":"12-07 03:44","冬至":"12-21 21:45"},"2034":{"小寒":"01-05 15:04","大寒":"01-20 08:26","立春":"02-04 02:40","雨水":"02-18 22:29","惊蛰":"03-05 20:31","春分":"03-20 21:17","清明":"04-05 01:05","谷雨":"04-20 08:03","立夏":"05-05 18:08","小满":"05-21 06:56","芒种":"06-05 22:06","夏至":"06-21 14:43","小暑":"07-07 08:17","大暑":"07-23 01:35","立秋":"08-07 18:08","处暑":"08-23 08:47","白露":"09-07 21:13","秋分":"09-23 06:39","寒露":"10-08 13:06","霜降":"10-23 16:15","立冬":"11-07 16:33","小雪":"11-22 14:04","大雪":"12-07 09:36","冬至":"12-22 03:33"},"2035":{"小寒":"01-05 20:55","大寒":"01-20 14:13","立春":"02-04 08:31","雨水":"02-19 04:15","惊蛰":"03-06 02:21","春分":"03-21 03:02","清明":"04-05 06:53","谷雨":"04-20 13:48","立夏":"05-05 23:54","小满":"05-21 12:42","芒种":"06-06 03:50","夏至":"06-21 20:32","小暑":"07-07 14:00","大暑":"07-23 07:28","立秋":"08-07 23:53","处暑":"08-23 14:43","白露":"09-08 03:01","秋分":"09-23 12:38","寒露":"10-08 18:57","霜降":"10-23 22:15","立冬":"11-07 22:23","小雪":"11-22 20:02","大雪":"12-07 15:24","冬至":"12-22 09:30"},"2036":{"小寒":"01-06 02:42","大寒":"01-20 20:10","立春":"02-04 14:19","雨水":"02-19 10:13","惊蛰":"03-05 08:11","春分":"03-20 09:02","清明":"04-04 12:45","谷雨":"04-19 19:49","立夏":"05-05 05:48","小满":"05-20 18:44","芒种":"06-05 09:46","夏至":"06-21 02:31","小暑":"07-06 19:57","大暑":"07-22 13:22","立秋":"08-07 05:48","处暑":"08-22 20:31","白露":"09-07 08:54","秋分":"09-22 18:22","寒露":"10-08 00:48","霜降":"10-23 03:58","立冬":"11-07 04:14","小雪":"11-22 01:44","大雪":"12-06 21:15","冬至":"12-21 15:12"},"2037":{"小寒":"01-05 08:33","大寒":"01-20 01:53","立春":"02-03 20:11","雨水":"02-18 15:58","惊蛰":"03-05 14:05","春分":"03-20 14:49","清明":"04-04 18:43","谷雨":"04-20 01:39","立夏":"05-05 11:48","小满":"05-21 00:34","芒种":"06-05 15:46","夏至":"06-21 08:21","小暑":"07-07 01:54","大暑":"07-22 19:12","立秋":"08-07 11:42","处暑":"08-23 02:21","白露":"09-07 14:44","秋分":"09-23 00:12","寒露":"10-08 06:37","霜降":"10-23 09:49","立冬":"11-07 10:03","小雪":"11-22 07:37","大雪":"12-07 03:06","冬至":"12-21 21:07"},"2038":{"小寒":"01-05 14:26","大寒":"01-20 07:48","立春":"02-04 02:03","雨水":"02-18 21:51","惊蛰":"03-05 19:54","春分":"03-20 20:40","清明":"04-05 00:28","谷雨":"04-20 07:27","立夏":"05-05 17:30","小满":"05-21 06:22","芒种":"06-05 21:25","夏至":"06-21 14:08","小暑":"07-07 07:31","大暑":"07-23 00:59","立秋":"08-07 17:20","处暑":"08-23 08:09","白露":"09-07 20:25","秋分":"09-23 06:01","寒露":"10-08 12:20","霜降":"10-23 15:40","立冬":"11-07 15:50","小雪":"11-22 13:30","大雪":"12-07 08:55","冬至":"12-22 03:01"},"2039":{"小寒":"01-05 20:16","大寒":"01-20 13:43","立春":"02-04 07:52","雨水":"02-19 03:45","惊蛰":"03-06 01:42","春分":"03-21 02:31","清明":"04-05 06:15","谷雨":"04-20 13:17","立夏":"05-05 23:17","小满":"05-21 12:10","芒种":"06-06 03:14","夏至":"06-21 19:56","小暑":"07-07 13:25","大暑":"07-23 06:47","立秋":"08-07 23:17","处暑":"08-23 13:58","白露":"09-08 02:23","秋分":"09-23 11:49","寒露":"10-08 18:16","霜降":"10-23 21:24","立冬":"11-07 21:42","小雪":"11-22 19:11","大雪":"12-07 14:44","冬至":"12-22 08:39"},"2040":{"小寒":"01-06 02:02","大寒":"01-20 19:20","立春":"02-04 13:39","雨水":"02-19 09:23","惊蛰":"03-05 07:30","春分":"03-20 08:11","清明":"04-04 12:04","谷雨":"04-19 18:58","立夏":"05-05 05:08","小满":"05-20 17:55","芒种":"06-05 09:07","夏至":"06-21 01:45","小暑":"07-06 19:18","大暑":"07-22 12:40","立秋":"08-07 05:09","处暑":"08-22 19:52","白露":"09-07 08:13","秋分":"09-22 17:44","寒露":"10-08 00:04","霜降":"10-23 03:19","立冬":"11-07 03:28","小雪":"11-22 01:04","大雪":"12-06 20:29","冬至":"12-21 14:32"},"2041":{"小寒":"01-05 07:47","大寒":"01-20 01:12","立春":"02-03 19:24","雨水":"02-18 15:16","惊蛰":"03-05 13:17","春分":"03-20 14:06","清明":"04-04 17:51","谷雨":"04-20 00:54","立夏":"05-05 10:53","小满":"05-20 23:48","芒种":"06-05 14:49","夏至":"06-21 07:35","小暑":"07-07 00:57","大暑":"07-22 18:26","立秋":"08-07 10:48","处暑":"08-23 01:35","白露":"09-07 13:52","秋分":"09-22 23:25","寒露":"10-08 05:46","霜降":"10-23 09:01","立冬":"11-07 09:12","小雪":"11-22 06:48","大雪":"12-07 02:15","冬至":"12-21 20:17"},"2042":{"小寒":"01-05 13:34","大寒":"01-20 06:59","立春":"02-04 01:12","雨水":"02-18 21:03","惊蛰":"03-05 19:05","春分":"03-20 19:52","清明":"04-04 23:39","谷雨":"04-20 06:39","立夏":"05-05 16:42","小满":"05-21 05:30","芒种":"06-05 20:37","夏至":"06-21 13:15","小暑":"07-07 06:46","大暑":"07-23 00:05","立秋":"08-07 16:38","处暑":"08-23 07:17","白露":"09-07 19:44","秋分":"09-23 05:10","寒露":"10-08 11:39","霜降":"10-23 14:48","立冬":"11-07 15:06","小雪":"11-22 12:36","大雪":"12-07 08:08","冬至":"12-22 02:03"},"2043":{"小寒":"01-05 19:24","大寒":"01-20 12:40","立春":"02-04 06:58","雨水":"02-19 02:40","惊蛰":"03-06 00:47","春分":"03-21 01:27","清明":"04-05 05:19","谷雨":"04-20 12:13","立夏":"05-05 22:21","小满":"05-21 11:08","芒种":"06-06 02:17","夏至":"06-21 18:57","小暑":"07-07 12:27","大暑":"07-23 05:52","立秋":"08-07 22:20","处暑":"08-23 13:09","白露":"09-08 01:29","秋分":"09-23 11:06","寒露":"10-08 17:27","霜降":"10-23 20:46","立冬":"11-07 20:55","小雪":"11-22 18:34","大雪":"12-07 13:56","冬至":"12-22 08:00"},"2044":{"小寒":"01-06 01:11","大寒":"01-20 18:36","立春":"02-04 12:43","雨水":"02-19 08:35","惊蛰":"03-05 06:30","春分":"03-20 07:19","清明":"04-04 11:02","谷雨":"04-19 18:06","立夏":"05-05 04:04","小满":"05-20 17:01","芒种":"06-05 08:03","夏至":"06-21 00:50","小暑":"07-06 18:15","大暑":"07-22 11:42","立秋":"08-07 04:07","处暑":"08-22 18:53","白露":"09-07 07:15","秋分":"09-22 16:47","寒露":"10-07 23:12","霜降":"10-23 02:25","立冬":"11-07 02:41","小雪":"11-22 00:14","大雪":"12-06 19:44","冬至":"12-21 13:42"},"2045":{"小寒":"01-05 07:01","大寒":"01-20 00:21","立春":"02-03 18:35","雨水":"02-18 14:21","惊蛰":"03-05 12:24","春分":"03-20 13:06","清明":"04-04 16:56","谷雨":"04-19 23:52","立夏":"05-05 09:58","小满":"05-20 22:45","芒种":"06-05 13:56","夏至":"06-21 06:33","小暑":"07-07 00:07","大暑":"07-22 17:26","立秋":"08-07 09:58","处暑":"08-23 00:38","白露":"09-07 13:04","秋分":"09-22 22:32","寒露":"10-08 04:59","霜降":"10-23 08:11","立冬":"11-07 08:29","小雪":"11-22 06:03","大雪":"12-07 01:34","冬至":"12-21 19:34"},"2046":{"小寒":"01-05 12:55","大寒":"01-20 06:15","立春":"02-04 00:30","雨水":"02-18 20:14","惊蛰":"03-05 18:17","春分":"03-20 18:57","清明":"04-04 22:44","谷雨":"04-20 05:38","立夏":"05-05 15:39","小满":"05-21 04:27","芒种":"06-05 19:31","夏至":"06-21 12:13","小暑":"07-07 05:39","大暑":"07-22 23:07","立秋":"08-07 15:32","处暑":"08-23 06:23","白露":"09-07 18:42","秋分":"09-23 04:20","寒露":"10-08 10:41","霜降":"10-23 14:02","立冬":"11-07 14:13","小雪":"11-22 11:55","大雪":"12-07 07:20","冬至":"12-22 01:27"},"2047":{"小寒":"01-05 18:41","大寒":"01-20 12:09","立春":"02-04 06:17","雨水":"02-19 02:09","惊蛰":"03-06 00:04","春分":"03-21 00:51","清明":"04-05 04:31","谷雨":"04-20 11:31","立夏":"05-05 21:27","小满":"05-21 10:19","芒种":"06-06 01:20","夏至":"06-21 18:02","小暑":"07-07 11:29","大暑":"07-23 04:54","立秋":"08-07 21:25","处暑":"08-23 12:10","白露":"09-08 00:37","秋分":"09-23 10:07","寒露":"10-08 16:36","霜降":"10-23 19:47","立冬":"11-07 20:06","小雪":"11-22 17:37","大雪":"12-07 13:10","冬至":"12-22 07:06"},"2048":{"小寒":"01-06 00:28","大寒":"01-20 17:46","立春":"02-04 12:03","雨水":"02-19 07:47","惊蛰":"03-05 05:53","春分":"03-20 06:33","清明":"04-04 10:24","谷雨":"04-19 17:16","立夏":"05-05 03:23","小满":"05-20 16:07","芒种":"06-05 07:17","夏至":"06-20 23:53","小暑":"07-06 17:26","大暑":"07-22 10:46","立秋":"08-07 03:18","处暑":"08-22 18:01","白露":"09-07 06:27","秋分":"09-22 15:59","寒露":"10-07 22:25","霜降":"10-23 01:41","立冬":"11-07 01:56","小雪":"11-21 23:32","大雪":"12-06 19:00","冬至":"12-21 13:01"},"2049":{"小寒":"01-05 06:17","大寒":"01-19 23:40","立春":"02-03 17:52","雨水":"02-18 13:41","惊蛰":"03-05 11:42","春分":"03-20 12:27","清明":"04-04 16:13","谷雨":"04-19 23:12","立夏":"05-05 09:11","小满":"05-20 22:03","芒种":"06-05 13:02","夏至":"06-21 05:46","小暑":"07-06 23:08","大暑":"07-22 16:35","立秋":"08-07 08:57","处暑":"08-22 23:46","白露":"09-07 12:04","秋分":"09-22 21:41","寒露":"10-08 04:04","霜降":"10-23 07:24","立冬":"11-07 07:37","小雪":"11-22 05:18","大雪":"12-07 00:45","冬至":"12-21 18:51"},"2050":{"小寒":"01-05 12:07","大寒":"01-20 05:33","立春":"02-03 23:43","雨水":"02-18 19:34","惊蛰":"03-05 17:31","春分":"03-20 18:18","清明":"04-04 22:02","谷雨":"04-20 05:01","立夏":"05-05 15:01","小满":"05-21 03:50","芒种":"06-05 18:54","夏至":"06-21 11:32","小暑":"07-07 05:01","大暑":"07-22 22:20","立秋":"08-07 14:51","处暑":"08-23 05:31","白露":"09-07 17:59","秋分":"09-23 03:27","寒露":"10-08 09:59","霜降":"10-23 13:11","立冬":"11-07 13:32","小雪":"11-22 11:05","大雪":"12-07 06:40","冬至":"12-22 00:37"},"2051":{"小寒":"01-05 18:01","大寒":"01-20 11:18","立春":"02-04 05:35","雨水":"02-19 01:16","惊蛰":"03-05 23:21","春分":"03-20 23:58","清明":"04-05 03:48","谷雨":"04-20 10:39","立夏":"05-05 20:46","小满":"05-21 09:30","芒种":"06-06 00:39","夏至":"06-21 17:17","小暑":"07-07 10:48","大暑":"07-23 04:12","立秋":"08-07 20:41","处暑":"08-23 11:28","白露":"09-07 23:50","秋分":"09-23 09:26","寒露":"10-08 15:49","霜降":"10-23 19:09","立冬":"11-07 19:21","小雪":"11-22 17:02","大雪":"12-07 12:27","冬至":"12-22 06:33"},"2052":{"小寒":"01-05 23:47","大寒":"01-20 17:13","立春":"02-04 11:22","雨水":"02-19 07:12","惊蛰":"03-05 05:08","春分":"03-20 05:55","清明":"04-04 09:36","谷雨":"04-19 16:37","立夏":"05-05 02:34","小满":"05-20 15:28","芒种":"06-05 06:28","夏至":"06-20 23:15","小暑":"07-06 16:39","大暑":"07-22 10:08","立秋":"08-07 02:32","处暑":"08-22 17:20","白露":"09-07 05:41","秋分":"09-22 15:14","寒露":"10-07 21:39","霜降":"10-23 00:54","立冬":"11-07 01:09","小雪":"11-21 22:45","大雪":"12-06 18:14","冬至":"12-21 12:16"},"2053":{"小寒":"01-05 05:35","大寒":"01-19 22:58","立春":"02-03 17:12","雨水":"02-18 13:01","惊蛰":"03-05 11:02","春分":"03-20 11:46","清明":"04-04 15:33","谷雨":"04-19 22:29","立夏":"05-05 08:32","小满":"05-20 21:18","芒种":"06-05 12:26","夏至":"06-21 05:03","小暑":"07-06 22:36","大暑":"07-22 15:55","立秋":"08-07 08:29","处暑":"08-22 23:09","白露":"09-07 11:37","秋分":"09-22 21:05","寒露":"10-08 03:35","霜降":"10-23 06:46","立冬":"11-07 07:05","小雪":"11-22 04:38","大雪":"12-07 00:11","冬至":"12-21 18:09"},"2054":{"小寒":"01-05 11:31","大寒":"01-20 04:50","立春":"02-03 23:07","雨水":"02-18 18:50","惊蛰":"03-05 16:54","春分":"03-20 17:33","清明":"04-04 21:22","谷雨":"04-20 04:14","立夏":"05-05 14:17","小满":"05-21 03:02","芒种":"06-05 18:06","夏至":"06-21 10:46","小暑":"07-07 04:13","大暑":"07-22 21:39","立秋":"08-07 14:06","处暑":"08-23 04:57","白露":"09-07 17:18","秋分":"09-23 02:58","寒露":"10-08 09:21","霜降":"10-23 12:44","立冬":"11-07 12:55","小雪":"11-22 10:38","大雪":"12-07 06:02","冬至":"12-22 00:09"},"2055":{"小寒":"01-05 17:21","大寒":"01-20 10:48","立春":"02-04 04:55","雨水":"02-19 00:46","惊蛰":"03-05 22:40","春分":"03-20 23:27","清明":"04-05 03:07","谷雨":"04-20 10:07","立夏":"05-05 20:03","小满":"05-21 08:55","芒种":"06-05 23:55","夏至":"06-21 16:39","小暑":"07-07 10:04","大暑":"07-23 03:31","立秋":"08-07 20:00","处暑":"08-23 10:47","白露":"09-07 23:14","秋分":"09-23 08:48","寒露":"10-08 15:18","霜降":"10-23 18:32","立冬":"11-07 18:51","小雪":"11-22 16:25","大雪":"12-07 11:57","冬至":"12-22 05:54"},"2056":{"小寒":"01-05 23:14","大寒":"01-20 16:32","立春":"02-04 10:46","雨水":"02-19 06:29","惊蛰":"03-05 04:31","春分":"03-20 05:10","清明":"04-04 08:59","谷雨":"04-19 15:51","立夏":"05-05 01:57","小满":"05-20 14:41","芒种":"06-05 05:51","夏至":"06-20 22:27","小暑":"07-06 16:01","大暑":"07-22 09:21","立秋":"08-07 01:55","处暑":"08-22 16:38","白露":"09-07 05:06","秋分":"09-22 14:38","寒露":"10-07 21:08","霜降":"10-23 00:24","立冬":"11-07 00:42","小雪":"11-21 22:19","大雪":"12-06 17:50","冬至":"12-21 11:50"},"2057":{"小寒":"01-05 05:09","大寒":"01-19 22:29","立春":"02-03 16:41","雨水":"02-18 12:26","惊蛰":"03-05 10:26","春分":"03-20 11:07","清明":"04-04 14:51","谷雨":"04-19 21:46","立夏":"05-05 07:45","小满":"05-20 20:34","芒种":"06-05 11:35","夏至":"06-21 04:18","小暑":"07-06 21:41","大暑":"07-22 15:09","立秋":"08-07 07:33","处暑":"08-22 22:24","白露":"09-07 10:43","秋分":"09-22 20:22","寒露":"10-08 02:45","霜降":"10-23 06:08","立冬":"11-07 06:22","小雪":"11-22 04:05","大雪":"12-06 23:33","冬至":"12-21 17:42"},"2058":{"小寒":"01-05 10:57","大寒":"01-20 04:25","立春":"02-03 22:33","雨水":"02-18 18:24","惊蛰":"03-05 16:19","春分":"03-20 17:04","清明":"04-04 20:43","谷雨":"04-20 03:40","立夏":"05-05 13:35","小满":"05-21 02:23","芒种":"06-05 17:23","夏至":"06-21 10:03","小暑":"07-07 03:30","大暑":"07-22 20:53","立秋":"08-07 13:24","处暑":"08-23 04:07","白露":"09-07 16:37","秋分":"09-23 02:07","寒露":"10-08 08:40","霜降":"10-23 11:53","立冬":"11-07 12:16","小雪":"11-22 09:50","大雪":"12-07 05:26","冬至":"12-21 23:24"},"2059":{"小寒":"01-05 16:48","大寒":"01-20 10:05","立春":"02-04 04:23","雨水":"02-19 00:04","惊蛰":"03-05 22:07","春分":"03-20 22:43","清明":"04-05 02:31","谷雨":"04-20 09:19","立夏":"05-05 19:23","小满":"05-21 08:03","芒种":"06-05 23:11","夏至":"06-21 15:46","小暑":"07-07 09:18","大暑":"07-23 02:40","立秋":"08-07 19:11","处暑":"08-23 09:59","白露":"09-07 22:25","秋分":"09-23 08:02","寒露":"10-08 14:29","霜降":"10-23 17:50","立冬":"11-07 18:04","小雪":"11-22 15:45","大雪":"12-07 11:12","冬至":"12-22 05:17"},"2060":{"小寒":"01-05 22:33","大寒":"01-20 15:57","立春":"02-04 10:07","雨水":"02-19 05:56","惊蛰":"03-05 03:53","春分":"03-20 04:37","清明":"04-04 08:18","谷雨":"04-19 15:16","立夏":"05-05 01:12","小满":"05-20 14:02","芒种":"06-05 05:00","夏至":"06-20 21:44","小暑":"07-06 15:06","大暑":"07-22 08:34","立秋":"08-07 00:58","处暑":"08-22 15:48","白露":"09-07 04:09","秋分":"09-22 13:47","寒露":"10-07 20:12","霜降":"10-22 23:32","立冬":"11-06 23:48","小雪":"11-21 21:27","大雪":"12-06 16:56","冬至":"12-21 11:00"},"2061":{"小寒":"01-05 04:17","大寒":"01-19 21:41","立春":"02-03 15:52","雨水":"02-18 11:42","惊蛰":"03-05 09:40","春分":"03-20 10:25","清明":"04-04 14:09","谷雨":"04-19 21:05","立夏":"05-05 07:05","小满":"05-20 19:51","芒种":"06-05 10:55","夏至":"06-21 03:31","小暑":"07-06 21:01","大暑":"07-22 14:19","立秋":"08-07 06:52","处暑":"08-22 21:32","白露":"09-07 10:01","秋分":"09-22 19:30","寒露":"10-08 02:03","霜降":"10-23 05:16","立冬":"11-07 05:39","小雪":"11-22 03:13","大雪":"12-06 22:49","冬至":"12-21 16:48"},"2062":{"小寒":"01-05 10:11","大寒":"01-20 03:29","立春":"02-03 21:46","雨水":"02-18 17:27","惊蛰":"03-05 15:30","春分":"03-20 16:06","清明":"04-04 19:54","谷雨":"04-20 02:43","立夏":"05-05 12:46","小满":"05-21 01:29","芒种":"06-05 16:34","夏至":"06-21 09:10","小暑":"07-07 02:37","大暑":"07-22 20:01","立秋":"08-07 12:28","处暑":"08-23 03:17","白露":"09-07 15:39","秋分":"09-23 01:19","寒露":"10-08 07:43","霜降":"10-23 11:07","立冬":"11-07 11:21","小雪":"11-22 09:06","大雪":"12-07 04:33","冬至":"12-21 22:41"},"2063":{"小寒":"01-05 15:56","大寒":"01-20 09:23","立春":"02-04 03:30","雨水":"02-18 23:20","惊蛰":"03-05 21:13","春分":"03-20 21:58","清明":"04-05 01:36","谷雨":"04-20 08:34","立夏":"05-05 18:27","小满":"05-21 07:18","芒种":"06-05 22:16","夏至":"06-21 15:01","小暑":"07-07 08:24","大暑":"07-23 01:52","立秋":"08-07 18:19","处暑":"08-23 09:08","白露":"09-07 21:32","秋分":"09-23 07:07","寒露":"10-08 13:36","霜降":"10-23 16:52","立冬":"11-07 17:11","小雪":"11-22 14:47","大雪":"12-07 10:19","冬至":"12-22 04:20"},"2064":{"小寒":"01-05 21:40","大寒":"01-20 15:00","立春":"02-04 09:14","雨水":"02-19 04:58","惊蛰":"03-05 02:58","春分":"03-20 03:37","清明":"04-04 07:23","谷雨":"04-19 14:15","立夏":"05-05 00:17","小满":"05-20 13:00","芒种":"06-05 04:09","夏至":"06-20 20:44","小暑":"07-06 14:18","大暑":"07-22 07:38","立秋":"08-07 00:13","处暑":"08-22 14:55","白露":"09-07 03:25","秋分":"09-22 12:56","寒露":"10-07 19:27","霜降":"10-22 22:41","立冬":"11-06 23:00","小雪":"11-21 20:36","大雪":"12-06 16:08","冬至":"12-21 10:08"},"2065":{"小寒":"01-05 03:28","大寒":"01-19 20:48","立春":"02-03 15:02","雨水":"02-18 10:46","惊蛰":"03-05 08:48","春分":"03-20 09:27","清明":"04-04 13:13","谷雨":"04-19 20:05","立夏":"05-05 06:04","小满":"05-20 18:49","芒种":"06-05 09:51","夏至":"06-21 02:31","小暑":"07-06 19:56","大暑":"07-22 13:23","立秋":"08-07 05:48","处暑":"08-22 20:40","白露":"09-07 09:01","秋分":"09-22 18:41","寒露":"10-08 01:05","霜降":"10-23 04:28","立冬":"11-07 04:41","小雪":"11-22 02:25","大雪":"12-06 21:52","冬至":"12-21 16:00"},"2066":{"小寒":"01-05 09:14","大寒":"01-20 02:41","立春":"02-03 20:48","雨水":"02-18 16:39","惊蛰":"03-05 14:33","春分":"03-20 15:19","清明":"04-04 18:56","谷雨":"04-20 01:54","立夏":"05-05 11:47","小满":"05-21 00:36","芒种":"06-05 15:35","夏至":"06-21 08:15","小暑":"07-07 01:41","大暑":"07-22 19:05","立秋":"08-07 11:36","处暑":"08-23 02:22","白露":"09-07 14:52","秋分":"09-23 00:26","寒露":"10-08 07:00","霜降":"10-23 10:15","立冬":"11-07 10:38","小雪":"11-22 08:12","大雪":"12-07 03:47","冬至":"12-21 21:44"},"2067":{"小寒":"01-05 15:06","大寒":"01-20 08:22","立春":"02-04 02:36","雨水":"02-18 22:16","惊蛰":"03-05 20:17","春分":"03-20 20:52","清明":"04-05 00:39","谷雨":"04-20 07:27","立夏":"05-05 17:31","小满":"05-21 06:12","芒种":"06-05 21:20","夏至":"06-21 13:55","小暑":"07-07 07:28","大暑":"07-23 00:49","立秋":"08-07 17:24","处暑":"08-23 08:11","白露":"09-07 20:41","秋分":"09-23 06:18","寒露":"10-08 12:50","霜降":"10-23 16:11","立冬":"11-07 16:29","小雪":"11-22 14:09","大雪":"12-07 09:39","冬至":"12-22 03:42"},"2068":{"小寒":"01-05 20:58","大寒":"01-20 14:19","立春":"02-04 08:28","雨水":"02-19 04:12","惊蛰":"03-05 02:08","春分":"03-20 02:48","清明":"04-04 06:28","谷雨":"04-19 13:23","立夏":"05-04 23:19","小满":"05-20 12:09","芒种":"06-05 03:08","夏至":"06-20 19:53","小暑":"07-06 13:16","大暑":"07-22 06:45","立秋":"08-06 23:10","处暑":"08-22 14:03","白露":"09-07 02:25","秋分":"09-22 12:06","寒露":"10-07 18:32","霜降":"10-22 21:56","立冬":"11-06 22:12","小雪":"11-21 19:56","大雪":"12-06 15:25","冬至":"12-21 09:31"},"2069":{"小寒":"01-05 02:47","大寒":"01-19 20:12","立春":"02-03 14:20","雨水":"02-18 10:08","惊蛰":"03-05 08:01","春分":"03-20 08:44","清明":"04-04 12:23","谷雨":"04-19 19:17","立夏":"05-05 05:13","小满":"05-20 18:00","芒种":"06-05 09:02","夏至":"06-21 01:40","小暑":"07-06 19:10","大暑":"07-22 12:31","立秋":"08-07 05:05","处暑":"08-22 19:48","白露":"09-07 08:19","秋分":"09-22 17:51","寒露":"10-08 00:26","霜降":"10-23 03:41","立冬":"11-07 04:06","小雪":"11-22 01:42","大雪":"12-06 21:21","冬至":"12-21 15:21"},"2070":{"小寒":"01-05 08:46","大寒":"01-20 02:04","立春":"02-03 20:21","雨水":"02-18 16:00","惊蛰":"03-05 14:01","春分":"03-20 14:34","清明":"04-04 18:19","谷雨":"04-20 01:03","立夏":"05-05 11:04","小满":"05-20 23:42","芒种":"06-05 14:47","夏至":"06-21 07:21","小暑":"07-07 00:51","大暑":"07-22 18:14","立秋":"08-07 10:45","处暑":"08-23 01:36","白露":"09-07 14:03","秋分":"09-22 23:44","寒露":"10-08 06:12","霜降":"10-23 09:37","立冬":"11-07 09:54","小雪":"11-22 07:40","大雪":"12-07 03:09","冬至":"12-21 21:18"},"2071":{"小寒":"01-05 14:35","大寒":"01-20 08:01","立春":"02-04 02:10","雨水":"02-18 21:58","惊蛰":"03-05 19:51","春分":"03-20 20:33","清明":"04-05 00:09","谷雨":"04-20 07:04","立夏":"05-05 16:54","小满":"05-21 05:42","芒种":"06-05 20:37","夏至":"06-21 13:20","小暑":"07-07 06:42","大暑":"07-23 00:11","立秋":"08-07 16:38","处暑":"08-23 07:31","白露":"09-07 19:57","秋分":"09-23 05:36","寒露":"10-08 12:07","霜降":"10-23 15:28","立冬":"11-07 15:47","小雪":"11-22 13:27","大雪":"12-07 09:00","冬至":"12-22 03:03"},"2072":{"小寒":"01-05 20:22","大寒":"01-20 13:44","立春":"02-04 07:56","雨水":"02-19 03:42","惊蛰":"03-05 01:40","春分":"03-20 02:20","清明":"04-04 06:02","谷雨":"04-19 12:54","立夏":"05-04 22:52","小满":"05-20 11:34","芒种":"06-05 02:39","夏至":"06-20 19:13","小暑":"07-06 12:44","大暑":"07-22 06:03","立秋":"08-06 22:38","处暑":"08-22 13:21","白露":"09-07 01:54","秋分":"09-22 11:27","寒露":"10-07 18:02","霜降":"10-22 21:19","立冬":"11-06 21:43","小雪":"11-21 19:19","大雪":"12-06 14:55","冬至":"12-21 08:55"},"2073":{"小寒":"01-05 02:18","大寒":"01-19 19:36","立春":"02-03 13:52","雨水":"02-18 09:34","惊蛰":"03-05 07:35","春分":"03-20 08:12","清明":"04-04 11:58","谷雨":"04-19 18:47","立夏":"05-05 04:47","小满":"05-20 17:28","芒种":"06-05 08:29","夏至":"06-21 01:06","小暑":"07-06 18:30","大暑":"07-22 11:54","立秋":"08-07 04:19","处暑":"08-22 19:10","白露":"09-07 07:32","秋分":"09-22 17:14","寒露":"10-07 23:40","霜降":"10-23 03:07","立冬":"11-07 03:23","小雪":"11-22 01:10","大雪":"12-06 20:39","冬至":"12-21 14:49"},"2074":{"小寒":"01-05 08:05","大寒":"01-20 01:33","立春":"02-03 19:40","雨水":"02-18 15:31","惊蛰":"03-05 13:23","春分":"03-20 14:08","清明":"04-04 17:44","谷雨":"04-20 00:40","立夏":"05-05 10:32","小满":"05-20 23:20","芒种":"06-05 14:16","夏至":"06-21 06:57","小暑":"07-07 00:20","大暑":"07-22 17:45","立秋":"08-07 10:12","处暑":"08-23 00:59","白露":"09-07 13:27","秋分":"09-22 23:03","寒露":"10-08 05:36","霜降":"10-23 08:55","立冬":"11-07 09:18","小雪":"11-22 06:57","大雪":"12-07 02:33","冬至":"12-21 20:34"},"2075":{"小寒":"01-05 13:57","大寒":"01-20 07:15","立春":"02-04 01:29","雨水":"02-18 21:11","惊蛰":"03-05 19:10","春分":"03-20 19:45","清明":"04-04 23:30","谷雨":"04-20 06:17","立夏":"05-05 16:18","小满":"05-21 04:58","芒种":"06-05 20:05","夏至":"06-21 12:39","小暑":"07-07 06:12","大暑":"07-22 23:32","立秋":"08-07 16:07","处暑":"08-23 06:52","白露":"09-07 19:23","秋分":"09-23 04:58","寒露":"10-08 11:30","霜降":"10-23 14:49","立冬":"11-07 15:10","小雪":"11-22 12:50","大雪":"12-07 08:23","冬至":"12-22 02:26"},"2076":{"小寒":"01-05 19:46","大寒":"01-20 13:06","立春":"02-04 07:19","雨水":"02-19 03:02","惊蛰":"03-05 01:00","春分":"03-20 01:38","清明":"04-04 05:19","谷雨":"04-19 12:11","立夏":"05-04 22:07","小满":"05-20 10:54","芒种":"06-05 01:53","夏至":"06-20 18:36","小暑":"07-06 11:59","大暑":"07-22 05:28","立秋":"08-06 21:53","处暑":"08-22 12:46","白露":"09-07 01:08","秋分":"09-22 10:49","寒露":"10-07 17:14","霜降":"10-22 20:38","立冬":"11-06 20:52","小雪":"11-21 18:36","大雪":"12-06 14:04","冬至":"12-21 08:12"},"2077":{"小寒":"01-05 01:27","大寒":"01-19 18:54","立春":"02-03 13:02","雨水":"02-18 08:52","惊蛰":"03-05 06:46","春分":"03-20 07:30","清明":"04-04 11:08","谷雨":"04-19 18:03","立夏":"05-05 03:57","小满":"05-20 16:44","芒种":"06-05 07:43","夏至":"06-21 00:22","小暑":"07-06 17:50","大暑":"07-22 11:13","立秋":"08-07 03:45","处暑":"08-22 18:31","白露":"09-07 07:02","秋分":"09-22 16:35","寒露":"10-07 23:10","霜降":"10-23 02:25","立冬":"11-07 02:49","小雪":"11-22 00:24","大雪":"12-06 20:01","冬至":"12-21 14:00"},"2078":{"小寒":"01-05 07:24","大寒":"01-20 00:40","立春":"02-03 18:56","雨水":"02-18 14:36","惊蛰":"03-05 12:37","春分":"03-20 13:10","清明":"04-04 16:55","谷雨":"04-19 23:40","立夏":"05-05 09:40","小满":"05-20 22:18","芒种":"06-05 13:24","夏至":"06-21 05:57","小暑":"07-06 23:28","大暑":"07-22 16:50","立秋":"08-07 09:23","处暑":"08-23 00:13","白露":"09-07 12:42","秋分":"09-22 22:23","寒露":"10-08 04:55","霜降":"10-23 08:19","立冬":"11-07 08:38","小雪":"11-22 06:22","大雪":"12-07 01:52","冬至":"12-21 19:57"},"2079":{"小寒":"01-05 13:12","大寒":"01-20 06:35","立春":"02-04 00:42","雨水":"02-18 20:27","惊蛰":"03-05 18:20","春分":"03-20 18:59","清明":"04-04 22:36","谷雨":"04-20 05:29","立夏":"05-05 15:21","小满":"05-21 04:09","芒种":"06-05 19:05","夏至":"06-21 11:48","小暑":"07-07 05:11","大暑":"07-22 22:41","立秋":"08-07 15:08","处暑":"08-23 06:03","白露":"09-07 18:29","秋分":"09-23 04:12","寒露":"10-08 10:42","霜降":"10-23 14:07","立冬":"11-07 14:26","小雪":"11-22 12:08","大雪":"12-07 07:39","冬至":"12-22 01:43"},"2080":{"小寒":"01-05 18:58","大寒":"01-20 12:20","立春":"02-04 06:27","雨水":"02-19 02:11","惊蛰":"03-05 00:04","春分":"03-20 00:43","清明":"04-04 04:22","谷雨":"04-19 11:13","立夏":"05-04 21:09","小满":"05-20 09:53","芒种":"06-05 00:57","夏至":"06-20 17:33","小暑":"07-06 11:04","大暑":"07-22 04:26","立秋":"08-06 21:02","处暑":"08-22 11:47","白露":"09-07 00:21","秋分":"09-22 09:55","寒露":"10-07 16:33","霜降":"10-22 19:51","立冬":"11-06 20:17","小雪":"11-21 17:55","大雪":"12-06 13:33","冬至":"12-21 07:32"},"2081":{"小寒":"01-05 00:55","大寒":"01-19 18:11","立春":"02-03 12:25","雨水":"02-18 08:03","惊蛰":"03-05 06:02","春分":"03-20 06:33","清明":"04-04 10:16","谷雨":"04-19 17:00","立夏":"05-05 02:59","小满":"05-20 15:37","芒种":"06-05 06:40","夏至":"06-20 23:15","小暑":"07-06 16:42","大暑":"07-22 10:07","立秋":"08-07 02:36","处暑":"08-22 17:28","白露":"09-07 05:53","秋分":"09-22 15:37","寒露":"10-07 22:05","霜降":"10-23 01:33","立冬":"11-07 01:52","小雪":"11-21 23:40","大雪":"12-06 19:11","冬至":"12-21 13:21"},"2082":{"小寒":"01-05 06:37","大寒":"01-20 00:05","立春":"02-03 18:11","雨水":"02-18 13:59","惊蛰":"03-05 11:49","春分":"03-20 12:29","清明":"04-04 16:02","谷雨":"04-19 22:54","立夏":"05-05 08:42","小满":"05-20 21:28","芒种":"06-05 12:21","夏至":"06-21 05:02","小暑":"07-06 22:24","大暑":"07-22 15:52","立秋":"08-07 08:20","处暑":"08-22 23:12","白露":"09-07 11:41","秋分":"09-22 21:22","寒露":"10-08 03:56","霜降":"10-23 07:19","立冬":"11-07 07:43","小雪":"11-22 05:24","大雪":"12-07 01:00","冬至":"12-21 19:04"},"2083":{"小寒":"01-05 12:25","大寒":"01-20 05:45","立春":"02-03 23:57","雨水":"02-18 19:39","惊蛰":"03-05 17:35","春分":"03-20 18:09","清明":"04-04 21:49","谷雨":"04-20 04:34","立夏":"05-05 14:30","小满":"05-21 03:08","芒种":"06-05 18:11","夏至":"06-21 10:43","小暑":"07-07 04:15","大暑":"07-22 21:35","立秋":"08-07 14:12","处暑":"08-23 04:58","白露":"09-07 17:33","秋分":"09-23 03:10","寒露":"10-08 09:48","霜降":"10-23 13:09","立冬":"11-07 13:35","小雪":"11-22 11:14","大雪":"12-07 06:51","冬至":"12-22 00:52"},"2084":{"小寒":"01-05 18:14","大寒":"01-20 11:32","立春":"02-04 05:45","雨水":"02-19 01:26","惊蛰":"03-04 23:24","春分":"03-19 23:58","清明":"04-04 03:39","谷雨":"04-19 10:27","立夏":"05-04 20:22","小满":"05-20 09:03","芒种":"06-05 00:02","夏至":"06-20 16:39","小暑":"07-06 10:02","大暑":"07-22 03:29","立秋":"08-06 19:55","处暑":"08-22 10:49","白露":"09-06 23:13","秋分":"09-22 08:58","寒露":"10-07 15:26","霜降":"10-22 18:55","立冬":"11-06 19:12","小雪":"11-21 17:01","大雪":"12-06 12:30","冬至":"12-21 06:40"},"2085":{"小寒":"01-04 23:55","大寒":"01-19 17:22","立春":"02-03 11:29","雨水":"02-18 07:18","惊蛰":"03-05 05:09","春分":"03-20 05:52","清明":"04-04 09:27","谷雨":"04-19 16:22","立夏":"05-05 02:12","小满":"05-20 14:58","芒种":"06-05 05:53","夏至":"06-20 22:32","小暑":"07-06 15:55","大暑":"07-22 09:18","立秋":"08-07 01:48","处暑":"08-22 16:35","白露":"09-07 05:06","秋分":"09-22 14:42","寒露":"10-07 21:19","霜降":"10-23 00:39","立冬":"11-07 01:06","小雪":"11-21 22:46","大雪":"12-06 18:26","冬至":"12-21 12:28"},"2086":{"小寒":"01-05 05:53","大寒":"01-19 23:10","立春":"02-03 17:25","雨水":"02-18 13:04","惊蛰":"03-05 11:03","春分":"03-20 11:34","清明":"04-04 15:17","谷雨":"04-19 21:59","立夏":"05-05 07:58","小满":"05-20 20:34","芒种":"06-05 11:38","夏至":"06-21 04:08","小暑":"07-06 21:39","大暑":"07-22 14:59","立秋":"08-07 07:32","处暑":"08-22 22:20","白露":"09-07 10:51","秋分":"09-22 20:31","寒露":"10-08 03:06","霜降":"10-23 06:31","立冬":"11-07 06:55","小雪":"11-22 04:40","大雪":"12-07 00:15","冬至":"12-21 18:22"},"2087":{"小寒":"01-05 11:41","大寒":"01-20 05:04","立春":"02-03 23:14","雨水":"02-18 18:58","惊蛰":"03-05 16:51","春分":"03-20 17:27","清明":"04-04 21:03","谷雨":"04-20 03:53","立夏":"05-05 13:44","小满":"05-21 02:28","芒种":"06-05 17:23","夏至":"06-21 10:05","小暑":"07-07 03:27","大暑":"07-22 20:57","立秋":"08-07 13:23","处暑":"08-23 04:19","白露":"09-07 16:43","秋分":"09-23 02:27","寒露":"10-08 08:56","霜降":"10-23 12:23","立冬":"11-07 12:42","小雪":"11-22 10:28","大雪":"12-07 05:59","冬至":"12-22 00:07"},"2088":{"小寒":"01-05 17:24","大寒":"01-20 10:50","立春":"02-04 04:57","雨水":"02-19 00:44","惊蛰":"03-04 22:36","春分":"03-19 23:16","清明":"04-04 02:52","谷雨":"04-19 09:43","立夏":"05-04 19:36","小满":"05-20 08:19","芒种":"06-04 23:19","夏至":"06-20 15:56","小暑":"07-06 09:25","大暑":"07-22 02:47","立秋":"08-06 19:23","处暑":"08-22 10:08","白露":"09-06 22:43","秋分":"09-22 08:17","寒露":"10-07 14:55","霜降":"10-22 18:13","立冬":"11-06 18:40","小雪":"11-21 16:17","大雪":"12-06 11:56","冬至":"12-21 05:55"},"2089":{"小寒":"01-04 23:20","大寒":"01-19 16:37","立春":"02-03 10:54","雨水":"02-18 06:33","惊蛰":"03-05 04:34","春分":"03-20 05:06","清明":"04-04 08:49","谷雨":"04-19 15:32","立夏":"05-05 01:31","小满":"05-20 14:07","芒种":"06-05 05:09","夏至":"06-20 21:42","小暑":"07-06 15:10","大暑":"07-22 08:33","立秋":"08-07 01:04","处暑":"08-22 15:55","白露":"09-07 04:23","秋分":"09-22 14:06","寒露":"10-07 20:37","霜降":"10-23 00:04","立冬":"11-07 00:24","小雪":"11-21 22:11","大雪":"12-06 17:42","冬至":"12-21 11:51"},"2090":{"小寒":"01-05 05:08","大寒":"01-19 22:34","立春":"02-03 16:41","雨水":"02-18 12:29","惊蛰":"03-05 10:20","春分":"03-20 11:01","清明":"04-04 14:35","谷雨":"04-19 21:27","立夏":"05-05 07:16","小满":"05-20 20:01","芒种":"06-05 10:54","夏至":"06-21 03:35","小暑":"07-06 20:55","大暑":"07-22 14:24","立秋":"08-07 06:52","处暑":"08-22 21:46","白露":"09-07 10:15","秋分":"09-22 19:58","寒露":"10-08 02:33","霜降":"10-23 05:58","立冬":"11-07 06:22","小雪":"11-22 04:05","大雪":"12-06 23:39","冬至":"12-21 17:43"},"2091":{"小寒":"01-05 11:01","大寒":"01-20 04:21","立春":"02-03 22:30","雨水":"02-18 18:12","惊蛰":"03-05 16:05","春分":"03-20 16:41","清明":"04-04 20:19","谷雨":"04-20 03:07","立夏":"05-05 13:02","小满":"05-21 01:42","芒种":"06-05 16:44","夏至":"06-21 09:18","小暑":"07-07 02:50","大暑":"07-22 20:10","立秋":"08-07 12:48","处暑":"08-23 03:35","白露":"09-07 16:12","秋分":"09-23 01:50","寒露":"10-08 08:30","霜降":"10-23 11:51","立冬":"11-07 12:20","小雪":"11-22 09:59","大雪":"12-07 05:37","冬至":"12-21 23:38"},"2092":{"小寒":"01-05 17:00","大寒":"01-20 10:15","立春":"02-04 04:28","雨水":"02-19 00:05","惊蛰":"03-04 22:02","春分":"03-19 22:33","清明":"04-04 02:13","谷雨":"04-19 08:58","立夏":"05-04 18:55","小满":"05-20 07:35","芒种":"06-04 22:37","夏至":"06-20 15:14","小暑":"07-06 08:40","大暑":"07-22 02:07","立秋":"08-06 18:35","处暑":"08-22 09:29","白露":"09-06 21:55","秋分":"09-22 07:41","寒露":"10-07 14:11","霜降":"10-22 17:41","立冬":"11-06 18:00","小雪":"11-21 15:49","大雪":"12-06 11:20","冬至":"12-21 05:31"},"2093":{"小寒":"01-04 22:46","大寒":"01-19 16:13","立春":"02-03 10:17","雨水":"02-18 06:05","惊蛰":"03-05 03:53","春分":"03-20 04:34","清明":"04-04 08:05","谷雨":"04-19 14:57","立夏":"05-05 00:45","小满":"05-20 13:31","芒种":"06-05 04:26","夏至":"06-20 21:06","小暑":"07-06 14:30","大暑":"07-22 07:56","立秋":"08-07 00:27","处暑":"08-22 15:17","白露":"09-07 03:49","秋分":"09-22 13:28","寒露":"10-07 20:05","霜降":"10-22 23:27","立冬":"11-06 23:55","小雪":"11-21 21:37","大雪":"12-06 17:16","冬至":"12-21 11:20"},"2094":{"小寒":"01-05 04:44","大寒":"01-19 22:03","立春":"02-03 16:16","雨水":"02-18 11:55","惊蛰":"03-05 09:50","春分":"03-20 10:21","清明":"04-04 13:59","谷雨":"04-19 20:40","立夏":"05-05 06:35","小满":"05-20 19:09","芒种":"06-05 10:11","夏至":"06-21 02:41","小暑":"07-06 20:13","大暑":"07-22 13:33","立秋":"08-07 06:11","处暑":"08-22 20:59","白露":"09-07 09:35","秋分":"09-22 19:16","寒露":"10-08 01:54","霜降":"10-23 05:19","立冬":"11-07 05:46","小雪":"11-22 03:30","大雪":"12-06 23:07","冬至":"12-21 17:12"},"2095":{"小寒":"01-05 10:34","大寒":"01-20 03:55","立春":"02-03 22:06","雨水":"02-18 17:47","惊蛰":"03-05 15:41","春分":"03-20 16:14","清明":"04-04 19:50","谷雨":"04-20 02:35","立夏":"05-05 12:25","小满":"05-21 01:05","芒种":"06-05 15:59","夏至":"06-21 08:38","小暑":"07-07 02:00","大暑":"07-22 19:30","立秋":"08-07 11:58","处暑":"08-23 02:55","白露":"09-07 15:22","秋分":"09-23 01:10","寒露":"10-08 07:41","霜降":"10-23 11:12","立冬":"11-07 11:32","小雪":"11-22 09:20","大雪":"12-07 04:51","冬至":"12-21 23:00"},"2096":{"小寒":"01-05 16:15","大寒":"01-20 09:40","立春":"02-04 03:46","雨水":"02-18 23:33","惊蛰":"03-04 21:22","春分":"03-19 22:02","清明":"04-04 01:35","谷雨":"04-19 08:26","立夏":"05-04 18:15","小满":"05-20 06:58","芒种":"06-04 21:53","夏至":"06-20 14:30","小暑":"07-06 07:56","大暑":"07-22 01:18","立秋":"08-06 17:52","处暑":"08-22 08:41","白露":"09-06 21:16","秋分":"09-22 06:54","寒露":"10-07 13:34","霜降":"10-22 16:55","立冬":"11-06 17:25","小雪":"11-21 15:04","大雪":"12-06 10:45","冬至":"12-21 04:45"},"2097":{"小寒":"01-04 22:10","大寒":"01-19 15:26","立春":"02-03 09:41","雨水":"02-18 05:19","惊蛰":"03-05 03:17","春分":"03-20 03:47","清明":"04-04 07:29","谷雨":"04-19 14:10","立夏":"05-05 00:07","小满":"05-20 12:41","芒种":"06-05 03:43","夏至":"06-20 20:12","小暑":"07-06 13:40","大暑":"07-22 07:00","立秋":"08-06 23:32","处暑":"08-22 14:21","白露":"09-07 02:52","秋分":"09-22 12:35","寒露":"10-07 19:10","霜降":"10-22 22:39","立冬":"11-06 23:03","小雪":"11-21 20:52","大雪":"12-06 16:27","冬至":"12-21 10:36"},"2098":{"小寒":"01-05 03:55","大寒":"01-19 21:20","立春":"02-03 15:28","雨水":"02-18 11:12","惊蛰":"03-05 09:03","春分":"03-20 09:39","清明":"04-04 13:12","谷雨":"04-19 20:01","立夏":"05-05 05:48","小满":"05-20 18:31","芒种":"06-05 09:22","夏至":"06-21 02:02","小暑":"07-06 19:21","大暑":"07-22 12:50","立秋":"08-07 05:15","处暑":"08-22 20:11","白露":"09-07 08:38","秋分":"09-22 18:23","寒露":"10-08 00:57","霜降":"10-23 04:26","立冬":"11-07 04:50","小雪":"11-22 02:37","大雪":"12-06 22:12","冬至":"12-21 16:20"},"2099":{"小寒":"01-05 09:38","大寒":"01-20 03:01","立春":"02-03 21:08","雨水":"02-18 16:52","惊蛰":"03-05 14:42","春分":"03-20 15:17","清明":"04-04 18:50","谷雨":"04-20 01:37","立夏":"05-05 11:28","小满":"05-21 00:07","芒种":"06-05 15:07","夏至":"06-21 07:41","小暑":"07-07 01:11","大暑":"07-22 18:32","立秋":"08-07 11:09","处暑":"08-23 01:56","白露":"09-07 14:33","秋分":"09-23 00:10","寒露":"10-08 06:51","霜降":"10-23 10:12","立冬":"11-07 10:42","小雪":"11-22 08:22","大雪":"12-07 04:02","冬至":"12-21 22:03"},"2100":{"小寒":"01-05 15:28","大寒":"01-20 08:45","立春":"02-04 02:59","雨水":"02-18 22:36","惊蛰":"03-05 20:34","春分":"03-20 21:03","清明":"04-05 00:43","谷雨":"04-20 07:24","立夏":"05-05 17:20","小满":"05-21 05:56","芒种":"06-05 20:57","夏至":"06-21 13:31","小暑":"07-07 06:58","大暑":"07-23 00:23","立秋":"08-07 16:53","处暑":"08-23 07:47","白露":"09-07 20:14","秋分":"09-23 05:59","寒露":"10-08 12:30","霜降":"10-23 16:00","立冬":"11-07 16:19","小雪":"11-22 14:08","大雪":"12-07 09:39","冬至":"12-22 03:50"}};
const JQ_ORDER=['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'];
const JQ_HJ={'小寒':285,'大寒':300,'立春':315,'雨水':330,'惊蛰':345,'春分':0,'清明':15,'谷雨':30,'立夏':45,'小满':60,'芒种':75,'夏至':90,'小暑':105,'大暑':120,'立秋':135,'处暑':150,'白露':165,'秋分':180,'寒露':195,'霜降':210,'立冬':225,'小雪':240,'大雪':255,'冬至':270};
const JQ_YZ={'小寒':'丑','大寒':'丑','立春':'寅','雨水':'寅','惊蛰':'卯','春分':'卯','清明':'辰','谷雨':'辰','立夏':'巳','小满':'巳','芒种':'午','夏至':'午','小暑':'未','大暑':'未','立秋':'申','处暑':'申','白露':'酉','秋分':'酉','寒露':'戌','霜降':'戌','立冬':'亥','小雪':'亥','大雪':'子','冬至':'子'};
function jqDT(y,name){
  const v=JIEQI[y]&&JIEQI[y][name];
  if(!v)return null;
  return new Date(y+'-'+v.slice(0,2)+'-'+v.slice(3,5)+'T'+v.slice(6,11)+':00+08:00');
}
function jqFmt(dt){return (dt.getMonth()+1)+'月'+dt.getDate()+'日 '+String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0');}
function jqRender(){
  const y=document.getElementById('jqYear').value;
  const now=new Date();
  const cells=[];let nextName='',nextDt=null;
  JQ_ORDER.forEach(function(n){
    const dt=jqDT(y,n); if(!dt)return;
    let cls='';
    const meta='太阳黄经 '+(JQ_HJ[n]===0?'0°/360°':JQ_HJ[n]+'°')+'｜此后月建 '+JQ_YZ[n]+'月';
    if(dt<now){cls='past';} else if(!nextDt){cls='next';nextDt=dt;nextName=n;}
    cells.push('<div class="jq-cell '+cls+'"><div class="jq-t">'+n+'</div><div class="jq-time">'+jqFmt(dt)+'</div><div class="jq-meta">'+meta+'</div></div>');
  });
  document.getElementById('jqGrid').innerHTML=cells.join('');
  const box=document.getElementById('jqNext');
  if(nextDt&&nextName){
    const d=new Date(nextDt-now);
    const days=Math.floor(d/86400000), hrs=Math.floor((d%86400000)/3600000), mins=Math.floor((d%3600000)/60000);
    const t=jqFmt(nextDt);
    box.innerHTML='<b>下一个节气：'+nextName+'</b><span>交节时刻 '+t+'（北京时间），距现在 '+(days>0?days+' 天 ':'')+hrs+' 小时 '+mins+' 分；太阳黄经 '+(JQ_HJ[nextName]===0?'0°/360°':JQ_HJ[nextName]+'°')+'，此后月建入'+JQ_YZ[nextName]+'月。</span>';
  } else {
    box.innerHTML='<b>本年节气已全部交过</b><span>切到下一年可查看下一轮节气时刻。</span>';
  }
}
(function initJq(){
  const ys=Object.keys(JIEQI);
  const sel=document.getElementById('jqYear');
  const cur=String(new Date().getFullYear());
  const pickY=JIEQI[cur]?cur:ys[0];
  sel.innerHTML=ys.map(function(y){return '<option'+(y===pickY?' selected':'')+'>'+y+'</option>';}).join('');
  sel.addEventListener('change',jqRender);
  jqRender();
})();


/* ---------- 宁和择日 ---------- */
const NH_ZHI=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const NH_DATA=[
 [1,0,1,1,0,1,1,0,1,1,0,1],
 [0,1,2,2,0,1,0,2,2,0,0,1],
 [2,0,2,1,2,0,1,0,0,1,2,0],
 [1,0,0,1,2,1,0,1,1,2,0,0],
 [2,0,0,0,1,0,2,1,2,1,0,0],
 [0,1,1,0,0,2,1,2,0,1,2,0],
 [1,0,1,1,0,0,1,1,0,1,1,0],
 [2,2,0,1,1,0,0,2,2,1,0,0],
 [0,1,1,0,0,1,2,0,0,0,0,2],
 [0,0,2,1,0,0,1,0,0,1,0,0],
 [0,1,2,1,0,2,1,0,0,1,0,0],
 [0,1,0,0,0,0,1,0,0,1,2,0]];
function nhCode(v){return v===2?'宁':v===1?'和':'—';}
function nhLookup(zhi,m){const r=NH_ZHI.indexOf(zhi);return r<0?null:NH_DATA[r][m-1];}
function nhRender(){
  const date=document.getElementById('nhDate').value;
  if(!requireBookDate(date,'nhResult'))return;
  const info=evDayInfo(date);
  const gz=info.gz, zhi=gz?gz.charAt(1):'';
  const m=evLunarMonth(info.lunar)||0;
  const code=(zhi&&m)?nhLookup(zhi,m):null;
  const box=document.getElementById('nhResult');
  if(code===null){box.innerHTML='<div class="ev-note">该日农历月份未识别，可换一日再查。</div>';}
  else{
    const txt=code===2?'宁日（上吉）':code===1?'和日（中吉）':'凶日（空格）';
    const cls=code===2?'good':code===1?'warn':'bad';
    box.innerHTML='<div class="ev-status '+cls+'"><h3 class="ev-title">'+evEsc(txt)+'</h3><div class="ev-meta">'+evEsc(date)+'｜'+evEsc(info.lunar)+'｜当日干支：<b>'+evEsc(gz)+'</b><br>查表：'+evEsc(zhi)+'日 × '+(m?EV_MONTH_CN[m-1]:'')+'月</div><div class="ev-big">'+(code===2?'百事和谐':code===1?'百事和谐':'不宜用事')+'</div></div>';
  }
  document.querySelectorAll('.nh-tb td[data-k]').forEach(td=>{
    td.classList.toggle('now',td.dataset.z===zhi&&Number(td.dataset.m)===m);
  });
}
function nhTable(){
  const head='<tr><th>日支＼月</th>'+EV_MONTH_CN.map(m=>'<th>'+m+'月</th>').join('')+'</tr>';
  const rows=NH_ZHI.map((z,i)=>'<tr><th>'+z+'日</th>'+NH_DATA[i].map((v,j)=>{
    const c=v===2?'ning':v===1?'he':'kong';
    return '<td class="'+c+'" data-z="'+z+'" data-m="'+(j+1)+'">'+(v?nhCode(v):'')+'</td>';
  }).join('')+'</tr>').join('');
  document.getElementById('nhTable').innerHTML='<table class="nh-tb">'+head+rows+'</table>';
}

/* ---------- 乌兔太阳 ---------- */
const UY_DAY=[
 [['庚子','丙午','庚午','丁未','癸未','甲申','壬申','戊申','戊戌','壬戌','己亥','癸亥'],[5,14,23]],
 [['乙丑','辛丑','壬寅','丙寅','甲辰','戊辰','庚辰','乙巳','己巳','辛巳'],[1,10,19,28]],
 [['丁丑','己丑','癸丑','甲寅','戊寅','乙卯','辛卯','壬辰','丁巳','癸巳'],[3,12,21,30]],
 [['乙未','丙申','庚申','丙戌','戊戌','乙亥','辛亥'],[4,13,22]],
 [['戊子','壬子','甲午','戊午','乙酉','辛酉'],[2,11,20,29]],
 [['庚寅','丁卯','己卯','癸卯','丙辰'],[8,17,28]],
 [['丙子','丁酉','己酉','癸酉'],[9,18,27]],
 [['甲子','壬午','辛未'],[6,15,24]],
 [['己未','甲戌','丁亥'],[7,16,25]]
];
const UY_GROUPS=[
 {name:'甲己日',idx:0},{name:'乙庚日',idx:1},{name:'丙辛日',idx:2},{name:'丁壬日',idx:3},{name:'戊癸日',idx:4}
];
const UY_HOUR=[
 {star:'水星',good:true, v:[['子','酉'],['午'],['寅','亥'],['丑','戌'],['巳']]},
 {star:'太阴',good:true, v:[['丑','戌'],['巳'],['丑','戌'],['寅','亥'],['午']]},
 {star:'木星',good:false,v:[['寅','亥'],['辰'],['子','酉'],['卯'],['未']]},
 {star:'计都',good:false,v:[['卯'],['卯'],['申'],['辰'],['申']]},
 {star:'土星',good:false,v:[['辰'],['寅','亥'],['未'],['巳'],['子','酉']]},
 {star:'罗睺',good:false,v:[['巳'],['丑','戌'],['午'],['午'],['丑','戌']]},
 {star:'金星',good:true, v:[['午'],['子','酉'],['巳'],['未'],['寅','亥']]},
 {star:'太阳',good:true, v:[['未'],['申'],['辰'],['申'],['卯']]},
 {star:'火星',good:false,v:[['申'],['未'],['卯'],['子','酉'],['辰']]}
];
const CN_NUM={'初一':1,'初二':2,'初三':3,'初四':4,'初五':5,'初六':6,'初七':7,'初八':8,'初九':9,'初十':10,'十一':11,'十二':12,'十三':13,'十四':14,'十五':15,'十六':16,'十七':17,'十八':18,'十九':19,'二十':20,'廿一':21,'廿二':22,'廿三':23,'廿四':24,'廿五':25,'廿六':26,'廿七':27,'廿八':28,'廿九':29,'三十':30};
function lunarDayNum(text){return evLunarDayNum(text);}
function firstDayGz(ds){
 const row=DATA[byDate[ds]]; if(!row)return '';
 const n=lunarDayNum(row[3]);if(!n)return '';
 const first=new Date(Date.parse(ds+'T00:00:00Z')-(n-1)*86400000);
 return hlDayGZ(first.getUTCFullYear(),first.getUTCMonth()+1,first.getUTCDate());
}

























function wtRender(){
  const date=document.getElementById('wtDate').value;
  if(!requireBookDate(date,'wtResult'))return;
  const time=document.getElementById('wtTime').value||'09:00';
  const info=evDayInfo(date);
  const gz=info.gz;
  const dayNo=lunarDayNum(info.lunar);
  const fgz=firstDayGz(date);
  const hh=Number(time.slice(0,2));
  const zhiIdx=Math.floor(((hh+1)%24)/2);
  const szhi=ZHI[zhiIdx];
  const gzGan=(document.getElementById('wtGan').value.trim()||gz.charAt(0));
  const gi=[0,3,1,4,2,0,2,1,4,1]; // 甲..癸 → group idx
  const giIdx=gi[GAN.indexOf(gzGan)]||0;
  let starHit=null;
  UY_HOUR.forEach(o=>{ if(o.v[giIdx].indexOf(szhi)>-1) starHit=o; });
  const isSunDay=UY_DAY.some(g=>g[0].indexOf(fgz)>-1 && dayNo && g[1].indexOf(dayNo)>-1);
  const good=(starHit&&starHit.good);
  document.getElementById('wtResult').innerHTML='<div class="ev-status '+(good?'good':'bad')+'">'+
    '<h3 class="ev-title">'+(good?'太阳吉时':'非太阳吉时')+'</h3>'+
    '<div class="ev-meta">'+evEsc(date)+' '+evEsc(time)+'｜'+evEsc(info.lunar)+'<br>当日干支：<b>'+evEsc(gz)+'</b>｜时辰：'+szhi+'时｜日干：'+gzGan+'</div>'+
    '<div class="ev-big">'+szhi+'时'+(starHit?' · '+starHit.star+(starHit.good?'吉':'凶'):' · 无星值')+'</div>'+
    '<div class="ev-meta">'+(gzGan?'日干所在组：'+UY_GROUPS[giIdx].name+'；':'')+'本月初一干支：<b>'+(fgz||'未查出')+'</b>；农历日：'+(dayNo||'—')+'；'+(!fgz||!dayNo?'资料不足，无法判断':isSunDay?'<b style="color:#1f6b4f">属乌兔太阳吉日</b>':'不属乌兔太阳吉日')+'</div></div>';
  document.querySelectorAll('.wt-tb td[data-s]').forEach(td=>td.classList.toggle('now',td.dataset.s===starHit?.star&&td.dataset.z===szhi));
  document.querySelectorAll('.wt-row[data-gz]').forEach(r=>r.classList.toggle('hit',r.dataset.g==='1'));
}
function wtTables(){
  document.getElementById('wtDay').innerHTML=UY_DAY.map((g,i)=>
    '<div class="wt-row"><div><b>'+g[0].join('、')+'</b></div><span>太阳日：'+g[1].map(cnDay).join('、')+'</span></div>'
  ).join('');
  const head='<tr><th>星＼日干</th>'+UY_GROUPS.map(g=>'<th>'+g.name+'</th>').join('')+'</tr>';
  const rows=UY_HOUR.map(o=>'<tr><td class="'+(o.good?'good':'bad')+'">'+o.star+(o.good?'吉':'凶')+'</td>'+
    o.v.map(list=>'<td class="'+(o.good?'good':'bad')+'" data-s="'+o.star+'" data-z="'+list.join(',')+'">'+list.join('、')+'</td>').join('')+'</tr>').join('');
  document.getElementById('wtHour').innerHTML='<table class="wt-tb">'+head+rows+'</table>';
}


const CN_DAY=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
function cnDay(n){return CN_DAY[n-1]||String(n);}

/* ---------- 奇门择日（时家奇门 · 转盘） ---------- */
const QM_JU={'冬至':[1,7,4],'小寒':[2,8,5],'大寒':[3,9,6],'立春':[8,5,2],'雨水':[9,6,3],'惊蛰':[1,7,4],
 '春分':[3,9,6],'清明':[4,1,7],'谷雨':[5,2,8],'立夏':[4,1,7],'小满':[5,2,8],'芒种':[6,3,9],
 '夏至':[9,3,6],'小暑':[8,2,5],'大暑':[7,1,4],'立秋':[2,5,8],'处暑':[1,4,7],'白露':[9,3,6],
 '秋分':[7,1,4],'寒露':[6,9,3],'霜降':[5,8,2],'立冬':[6,9,3],'小雪':[5,8,2],'大雪':[4,7,1]};
const QM_YANG=['冬至','小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种'];
const QM_FU={'甲子':0,'甲午':0,'己卯':0,'己酉':0,'甲寅':1,'甲申':1,'己巳':1,'己亥':1,'甲辰':2,'甲戌':2,'己丑':2,'己未':2};
const QM_YI=['戊','己','庚','辛','壬','癸','丁','丙','乙'];
const QM_XUN_YI={'甲子':'戊','甲戌':'己','甲申':'庚','甲午':'辛','甲辰':'壬','甲寅':'癸'};
const QM_STAR={1:'天蓬',2:'天芮',3:'天冲',4:'天辅',5:'天禽',6:'天心',7:'天柱',8:'天任',9:'天英'};
const QM_DOOR={1:'休门',2:'死门',3:'伤门',4:'杜门',6:'开门',7:'惊门',8:'生门',9:'景门'};
const QM_GOD=['值符','螣蛇','太阴','六合','白虎','玄武','九地','九天'];
const QM_PAL8=[1,8,3,4,9,2,7,6];
const QM_EDGE={1:'坎',2:'坤',3:'震',4:'巽',5:'中',6:'乾',7:'兑',8:'艮',9:'离'};
const QM_EL={1:'水',2:'土',3:'木',4:'木',5:'土',6:'金',7:'金',8:'土',9:'火'};
const QM_DOOR_EL={'休门':'水','生门':'土','伤门':'木','杜门':'木','景门':'火','死门':'土','惊门':'金','开门':'金'};
function qmKe(a,b){const m={'木':0,'火':1,'土':2,'金':3,'水':4};return a&&b&&a!==b&&(m[a]+2)%5===m[b];}
function qmJqPrev(dt){
  const cand=[];
  [String(dt.getFullYear()),String(dt.getFullYear()-1)].forEach(y=>{
    JQ_ORDER.forEach(n=>{const j=jqDT(y,n); if(j&&j<=dt) cand.push([j,n]);});
  });
  cand.sort((a,b)=>a[0]-b[0]);
  return cand.length?{dt:cand[cand.length-1][0],name:cand[cand.length-1][1]}:{dt:null,name:'冬至'};
}
function qmGzIdx(gz){
  const gi=GAN.indexOf(gz.charAt(0)), zi=ZHI.indexOf(gz.charAt(1));
  if(gi<0||zi<0)return null;
  for(let k=0;k<60;k++) if(k%10===gi&&k%12===zi) return k;
  return null;
}
function qmYuan(gzIdx){
  for(let k=0;k<5;k++){
    const g=(gzIdx-k+60)%60;
    const key=GAN[g%10]+ZHI[g%12];
    if(QM_FU[key]!==undefined) return QM_FU[key];
  }
  return 0;
}
function qmRender(){
  const date=document.getElementById('qmDate').value;
  if(!requireBookDate(date,'qmResult'))return;
  const time=document.getElementById('qmTime').value||'09:00';
  const info=evDayInfo(date);
  const dgz=info.gz||'甲子';
  const hh=Number(time.slice(0,2));
  const zi=Math.floor(((hh+1)%24)/2);
  const di=GAN.indexOf(dgz.charAt(0));
  const shiGan=GAN[(di%5*2+zi)%10];
  const sgz=shiGan+ZHI[zi];
  const dt=new Date(date+'T'+time+':00+08:00');
  const jq=qmJqPrev(dt);
  const yuan=qmYuan(qmGzIdx(dgz));
  const yang=QM_YANG.indexOf(jq.name)>-1;
  const ju=(QM_JU[jq.name]||[1,7,4])[yuan];
  const palSeq=yang?[1,2,3,4,5,6,7,8,9]:[9,8,7,6,5,4,3,2,1];
  const start=palSeq.indexOf(ju);
  const pan={};
  for(let i=0;i<9;i++) pan[palSeq[(start+i)%9]]=QM_YI[i];
  const gzIdx=qmGzIdx(sgz);
  const xunIdx=Math.floor(gzIdx/10)*10;
  const xun=GAN[xunIdx%10]+ZHI[xunIdx%12];
  const xunYi=QM_XUN_YI[xun]||'戊';
  let fuPal=1;
  Object.keys(pan).forEach(k=>{if(pan[k]===xunYi)fuPal=Number(k);});
  const shiGanPal=shrGanPal();
  function shrGanPal(){let r=fuPal;Object.keys(pan).forEach(k=>{if(pan[k]===shiGan)r=Number(k);});return r;}
  const tianStar={},tianGan={};
  const i8=QM_PAL8.indexOf(fuPal), j8=QM_PAL8.indexOf(shiGanPal);
  const off=j8-i8;
  QM_PAL8.forEach((p,idx)=>{
    const src=QM_PAL8[((idx-off)%8+8)%8];
    tianStar[p]=QM_STAR[src]; tianGan[p]=pan[src];
  });
  // 值使门：旬首宫起，按时辰步数（阳顺阴逆），在八宫环上走
  const steps=((zi-ZHI.indexOf(xun.charAt(1)))%12+12)%12;
  const q8=QM_PAL8.indexOf(fuPal);
  const shi8=((q8+(yang?steps:-steps))%8+8)%8;
  const doorAt={};
  QM_PAL8.forEach((p,idx)=>{
    const srcStarPal=QM_PAL8[((idx-(shi8-q8))%8+8)%8];
    doorAt[p]=QM_DOOR[srcStarPal];
  });
  // 八神：值符落时干宫
  const godAt={};
  const g8=QM_PAL8.indexOf(shiGanPal);
  QM_PAL8.forEach((p,idx)=>{
    const k=((idx-g8)%8+8)%8;
    godAt[p]=yang?QM_GOD[k]:QM_GOD[(8-k)%8];
  });
  const cells=[1,2,3,4,5,6,7,8,9].map(p=>{
    if(p===5) return '<div class="qm-cell center"><h5>中五宫</h5><div class="qm-line">地盘 '+pan[5]+'</div><div class="qm-line">寄坤二宫</div></div>';
    const st=tianStar[p]||'', dr=doorAt[p]||'';
    const ke=qmKe(QM_DOOR_EL[dr],QM_EL[p]);
    return '<div class="qm-cell"><h5>'+QM_EDGE[p]+'宫 ·'+p+'</h5><div class="qm-sh">'+st+'</div>'+
      '<div class="qm-line">'+dr+(ke?'（门迫）':'')+'</div><div class="qm-line">'+(godAt[p]||'')+'</div>'+
      '<div class="qm-line">天 '+(tianGan[p]||'')+'｜地 '+pan[p]+'</div></div>';
  }).join('');
  document.getElementById('qmPanels').innerHTML=cells;
  const ji=[];
  ['乙','丙','丁'].forEach(q=>{
    Object.keys(pan).forEach(k=>{
      const p=Number(k);
      if(tianGan[p]===q&&['开门','休门','生门'].indexOf(doorAt[p])>-1) ji.push(QM_EDGE[p]+'宫：'+q+'＋'+doorAt[p]);
    });
  });
  const use=document.getElementById('qmUse').value;
  document.getElementById('qmResult').innerHTML='<div class="ev-status '+(ji.length?'good':'warn')+'">'+
    '<h3 class="ev-title">'+evEsc(use)+' · '+ZHI[zi]+'时</h3>'+
    '<div class="ev-meta">'+evEsc(date)+' '+evEsc(time)+'（北京时间）｜'+evEsc(info.lunar||'')+
    '<br>日干支 <b>'+evEsc(dgz)+'</b>｜时干支 <b>'+evEsc(sgz)+'</b>｜节气 <b>'+evEsc(jq.name)+'</b>'+(jq.dt?'（'+jqFmt(jq.dt)+' 交）':'')+
    '<br>'+(['上元','中元','下元'][yuan])+'｜'+(yang?'阳遁':'阴遁')+' '+ju+' 局｜旬首 '+xun+'（'+xunYi+'）｜值符 '+QM_STAR[fuPal]+'｜值使 '+QM_DOOR[fuPal]+'</div>'+
    '<div class="ev-big">'+(ji.length?'吉格：'+ji.join('；'):'未得三奇临三吉门')+'</div>'+
    '<div class="ev-meta">取用提示：'+(use==='安葬'?'宜天盘三奇临生门、开门，忌死门、惊门临向。':use==='修造'?'宜生门、开门临方，忌门迫、击刑。':'宜三奇临开、休、生三门，忌白虎、玄武、门迫。')+'</div></div>';
}



/* ---------- 董公择日（《董公择日要览》逐月原文） ---------- */
const DG_M=[{"t":"正月","jie":"立春、雨水","pre":"立春前一日为四绝；立春后三煞在北，亥子丑方忌修造动土。","items":[{"b":"建","z":"寅","tag":"往亡","t":"不利起造、结婚、纳采；主家长病、招官司。六十日至一百二十日内损小口，一年内见重丧，百事不宜。"},{"b":"除","z":"卯","tag":"","t":"不宜起造、婚姻；犯之六十日内损家长、招官司，三五年内冷退，兄弟离散、恶人相逢、生离死别。"},{"b":"满","z":"辰","tag":"天富、天贼、天罗","t":"甲辰、戊辰煞集中宫，百事皆忌，犯之主起首伤人、退财，大凶；其余辰日亦不吉。"},{"b":"平","z":"巳","tag":"小红沙、朱雀勾绞、到州星","t":"犯之招官司、损伤妇孺，三五年破财、田蚕不收、多凶灾。"},{"b":"定","z":"午","tag":"","t":"黄沙，黄罗紫檀、天皇地皇、金银库楼、田塘财库诸吉星盖照。宜起造、安葬、移徙、开张、出行、婚姻；大作大发、小作小发。"},{"b":"执","z":"未","tag":"","t":"天赋，带朱雀勾绞，损六畜、生恶疾；乙未煞集中宫，忌起造、入宅、婚姻、开张。"},{"b":"破","z":"申","tag":"朱雀勾绞","t":"招口舌、退财；庚申为正四废，更凶。"},{"b":"危","z":"酉","tag":"","t":"辛酉正四废，一般不用；仅丁酉有天德，宜安葬、还愿、出行、见贵，不宜起造、嫁娶。"},{"b":"成","z":"戌","tag":"天喜、地网","t":"诸事不宜，主家长多病、人口不和、冷退；丙戌、戊戌、庚戌、壬戌煞集中宫尤忌。"},{"b":"收","z":"亥","tag":"勾绞","t":"不宜用事，损家长、害子孙，主南方刑伤灾病；唯合德之日次吉。"},{"b":"开","z":"子","tag":"","t":"甲子自死之金，壬子木打宝瓶，不宜起造、婚姻、入宅、开张；戊子、丙子、庚子，水土生人用之大吉，吉星盖照，主得财、贵人提携、谋事顺遂，亦宜安葬。"},{"b":"闭","z":"丑","tag":"","t":"不利婚姻、起造；防虎蛇咬伤、骡马踢伤、恶疾贫病，大凶。"}]},{"t":"二月","jie":"惊蛰、春分","pre":"春分前一日为四离；惊蛰后三煞在西，申酉戌方忌修造动土。","items":[{"b":"建","z":"卯","tag":"天地转煞","t":"不宜用事，犯之损家长、少房子孙，遭瘟疫贫苦哭泣，三至九年横讼败亡。"},{"b":"除","z":"辰","tag":"","t":"不利移居、入宅、婚姻、开张；犯之招官司、损财、败产业，甲辰、戊辰煞集中宫更凶。"},{"b":"满","z":"巳","tag":"往亡、天空","t":"不宜动土；修造百事吉，乾巽二宫起造、出行、开张、婚姻、入宅有吉星盖照，主添贵子、田蚕兴旺。"},{"b":"平","z":"午","tag":"","t":"只宜作生基；婚姻、修造用之，招官司、损人口，三六九年冷退。"},{"b":"定","z":"未","tag":"","t":"不利婚姻、屋内动作，屋外小修无妨；乙未白虎入中宫大凶；唯癸未水入秦州，吉星盖照，添丁进田大吉。"},{"b":"执","z":"申","tag":"","t":"天月二德，宜修造、动土、安葬、婚姻、开张、入宅、出行，吉星盖照，旺家添丁置产；庚申正四废忌用。"},{"b":"破","z":"酉","tag":"小红沙、天贼","t":"不利婚姻、修造，犯之招口舌、阴人耗损、小口病灾。"},{"b":"危","z":"戌","tag":"","t":"宜合板、做生基；修造、会亲、婚姻不利长房，退田产、火盗；丙戌、戊戌、庚戌、壬戌煞集中宫凶。"},{"b":"成","z":"亥","tag":"天喜","t":"天皇地皇、黄罗紫檀、玉堂聚宝吉星盖照，宜婚姻、开张、入宅、出行、起造、安葬；辛亥、癸亥上吉。"},{"b":"收","z":"子","tag":"","t":"忌婚姻、起造、入宅、开张；犯之三年内退财、是非虚耗。"},{"b":"开","z":"丑","tag":"","t":"不利造作、婚姻、会亲；犯之田蚕不收、汤火产厄；丁丑、癸丑煞入中宫更凶。"},{"b":"闭","z":"寅","tag":"黄沙","t":"宜合板、生基；不利修造动土、婚姻入宅开张，五行无气，不优先选用。"}]},{"t":"三月","jie":"清明、谷雨","pre":"清明前一日为四离；清明后三煞在南，巳午未方忌修造动土。","items":[{"b":"建","z":"辰","tag":"天罗","t":"天贼，不宜起造、婚姻、入宅、开张；甲辰、戊辰煞集中宫，大凶。"},{"b":"除","z":"巳","tag":"","t":"乙巳、辛巳有黄罗紫檀吉星，宜起造、安葬、开张、出行、入宅；其余巳日多凶。"},{"b":"满","z":"午","tag":"天富","t":"甲午带土鬼；壬午、丙午、戊午宜开张、出行、婚姻；庚午次吉。"},{"b":"平","z":"未","tag":"","t":"只宜安葬；其余营为不利，犯之冷退、损人口。"},{"b":"定","z":"申","tag":"","t":"甲申、丙申、戊申有吉星，宜起造、婚姻、开张、入宅；庚申、壬申慎用。"},{"b":"执","z":"酉","tag":"","t":"辛酉正四废；丁酉、己酉、癸酉宜安葬、小修；其余酉日不宜大用。"},{"b":"破","z":"戌","tag":"","t":"天贼，招口舌、损六畜；丙戌、戊戌、庚戌、壬戌煞集中宫凶。"},{"b":"危","z":"亥","tag":"","t":"乙亥、丁亥、己亥次吉；辛亥阴府决遣、癸亥六甲穷日、正四废大凶。"},{"b":"成","z":"子","tag":"天喜","t":"丙子、庚子、戊子有吉星，宜起造、婚姻、开张、入宅；甲子、壬子慎用。"},{"b":"收","z":"丑","tag":"","t":"不利婚姻、起造；丁丑、癸丑煞入中宫凶。"},{"b":"开","z":"寅","tag":"","t":"戊寅天赦吉；壬寅带天月二德宜安葬；其余寅日有六不成六不合之嫌，慎用。"},{"b":"闭","z":"卯","tag":"","t":"辛卯天德；癸卯、己卯吉星盖照，出行、婚姻、安葬、造作大吉；其余卯次吉。"}]},{"t":"四月","jie":"立夏、小满","pre":"立夏前一日为四绝；立夏后三煞在东，寅卯辰方忌修造动土。","items":[{"b":"建","z":"巳","tag":"天地转煞","t":"不宜婚姻、起造、入宅；乙巳、辛巳只宜安葬小修。"},{"b":"除","z":"午","tag":"","t":"甲午天赦；壬午、丙午次吉；戊午、庚午不利。"},{"b":"满","z":"未","tag":"天富","t":"癸未、丁未、己未宜安葬、开张；乙未煞集中宫凶。"},{"b":"平","z":"申","tag":"","t":"小红沙、朱雀勾绞，百事不宜，招官非损耗。"},{"b":"定","z":"酉","tag":"","t":"丁酉、己酉、癸酉吉星盖照，宜起造、婚姻、开张、入宅；辛酉正四废忌。"},{"b":"执","z":"戌","tag":"","t":"甲戌、戊戌、庚戌吉；丙戌、壬戌煞入中宫。"},{"b":"破","z":"亥","tag":"天贼","t":"不宜嫁娶、造作、安葬；壬子正四废更凶。"},{"b":"危","z":"子","tag":"","t":"丁丑、癸丑一类，多虎蛇、财物遗失之凶；慎用。"},{"b":"成","z":"丑","tag":"天喜","t":"乙丑次吉；己丑、丁丑、辛丑多带凶煞，稳妥起见不用。"},{"b":"收","z":"寅","tag":"往亡","t":"朱雀勾绞，小人刑害、官司连绵，百事不宜。"},{"b":"开","z":"卯","tag":"天成","t":"乙卯月德，己卯、辛卯吉星，田产兴旺、百事大吉。"},{"b":"闭","z":"辰","tag":"","t":"戊辰、甲辰煞入中宫；庚辰虽带月德，兼有转煞之疑；丙辰、壬辰只适合小营为。"}]},{"t":"五月","jie":"芒种、夏至","pre":"夏至前一日为四离；芒种后三煞在北，亥子丑方忌修造动土。","items":[{"b":"建","z":"午","tag":"天地转煞","t":"甲午天赦，仅安葬次吉；其余午日招口舌孤寡、贫困。"},{"b":"除","z":"未","tag":"","t":"乙未大凶；其余未日小作可用，次吉。"},{"b":"满","z":"申","tag":"天富、天喜","t":"甲申、丙申、戊申宜安葬、起造、婚姻、开张；庚申只宜安葬；壬申无气不宜。"},{"b":"平","z":"酉","tag":"小红沙、朱雀勾绞","t":"招官司、家道伶仃，百事不宜。"},{"b":"定","z":"戌","tag":"","t":"甲戌、戊戌、庚戌吉星盖照，起造、入宅、婚姻、开张大吉；丙戌、壬戌煞入中宫。"},{"b":"执","z":"亥","tag":"","t":"乙亥、丁亥、己亥次吉；辛亥阴府决遣、癸亥六甲穷日、正四废大凶。"},{"b":"破","z":"子","tag":"天贼","t":"不宜娶亲、造作、安葬；壬子正四废更凶。"},{"b":"危","z":"丑","tag":"","t":"丁丑、癸丑不宜嫁娶造作，财物脱失、虎蛇之凶；其余丑亦不吉。"},{"b":"成","z":"寅","tag":"黄沙、天喜","t":"丙寅天月二德，甲寅、庚寅、戊寅吉星盖照，兴工、入宅、开张大吉；壬寅次吉。"},{"b":"收","z":"卯","tag":"往亡","t":"朱雀勾绞，小人祸患、官司耗畜，大凶。"},{"b":"开","z":"辰","tag":"天成","t":"丙辰月德，庚辰、壬辰吉星，田产六畜兴旺；戊辰、甲辰煞入中宫大凶。"},{"b":"闭","z":"巳","tag":"","t":"乙巳、辛巳吉星，兴工、修造、入宅、婚姻、开张大吉；其余巳不吉。"}]},{"t":"六月","jie":"小暑、大暑","pre":"小暑前一日为四绝；小暑后三煞在东，寅卯辰方忌修造动土。","items":[{"b":"建","z":"未","tag":"天地转煞","t":"乙未白虎入中宫大凶；其余未日多不利。"},{"b":"除","z":"申","tag":"","t":"甲申、丙申、戊申次吉；庚申、壬申慎用。"},{"b":"满","z":"酉","tag":"天富","t":"丁酉、己酉、癸酉宜安葬、开张；辛酉正四废忌。"},{"b":"平","z":"戌","tag":"","t":"小红沙，招官非损耗。"},{"b":"定","z":"亥","tag":"","t":"乙亥、丁亥、己亥吉；辛亥、癸亥凶。"},{"b":"执","z":"子","tag":"","t":"丙子、庚子、戊子吉；甲子、壬子慎用。"},{"b":"破","z":"丑","tag":"天贼","t":"招口舌破财。"},{"b":"危","z":"寅","tag":"","t":"庚寅天月二德，甲寅、戊寅吉星，起造、婚姻、移居大吉；甲寅正四废忌。"},{"b":"成","z":"卯","tag":"天喜","t":"癸卯、己卯次吉；其余卯看煞星。"},{"b":"收","z":"辰","tag":"","t":"壬辰洁净吉；戊辰、甲辰凶；庚辰疑而慎用。"},{"b":"开","z":"巳","tag":"","t":"乙巳、己巳吉星，婚姻、入宅、动工、开张大吉。"},{"b":"闭","z":"午","tag":"","t":"壬午次吉；丙午、戊午、庚午多不利。"}]},{"t":"七月","jie":"立秋、处暑","pre":"立秋前一日为四离；立秋后三煞在南，巳午未方忌修造动土。","items":[{"b":"建","z":"申","tag":"天地转煞","t":"甲申天赦，只安葬次吉；其余申日不宜大用。"},{"b":"除","z":"酉","tag":"","t":"丁酉、己酉、癸酉次吉；辛酉正四废。"},{"b":"满","z":"戌","tag":"天富","t":"甲戌、戊戌、庚戌吉；丙戌、壬戌煞集中宫。"},{"b":"平","z":"亥","tag":"","t":"小红沙，官非损耗。"},{"b":"定","z":"子","tag":"","t":"丙子、庚子、戊子吉；甲子、壬子看用事。"},{"b":"执","z":"丑","tag":"","t":"乙丑次吉；丁丑、己丑、辛丑、癸未多凶煞。"},{"b":"破","z":"寅","tag":"天贼","t":"口舌是非。"},{"b":"危","z":"卯","tag":"","t":"辛卯、己卯吉星，嫁娶、开张、入宅大吉；乙卯正四废。"},{"b":"成","z":"辰","tag":"天喜","t":"丙辰、庚辰、壬辰吉；戊辰、甲辰凶。"},{"b":"收","z":"巳","tag":"往亡","t":"朱雀勾绞，祸患连绵。"},{"b":"开","z":"午","tag":"","t":"丙午天月二德，吉星盖照，起造、嫁娶、开张大吉；其余午次吉。"},{"b":"闭","z":"未","tag":"","t":"丁未、己未、辛未、癸未只适合斩草安葬；乙未大凶。"}]},{"t":"八月","jie":"白露、秋分","pre":"秋分前一日为四离；白露后三煞在东，寅卯辰方忌修造动土。","items":[{"b":"建","z":"酉","tag":"天地转煞","t":"辛酉正四废；丁酉、己酉、癸酉只宜安葬小修。"},{"b":"除","z":"戌","tag":"","t":"甲戌、戊戌、庚戌次吉；丙戌、壬戌煞集中宫。"},{"b":"满","z":"亥","tag":"天富","t":"乙亥、丁亥、己亥吉；辛亥、癸亥凶。"},{"b":"平","z":"子","tag":"","t":"小红沙、官非。"},{"b":"定","z":"丑","tag":"","t":"乙丑次吉；其余丑多凶。"},{"b":"执","z":"寅","tag":"","t":"庚寅天月二德，甲寅、戊寅吉星，起造、婚姻、动土大吉；甲寅正四废。"},{"b":"破","z":"卯","tag":"天贼","t":"口舌损耗。"},{"b":"危","z":"辰","tag":"","t":"壬辰、丙辰吉；甲辰、戊辰凶。"},{"b":"成","z":"巳","tag":"天喜","t":"乙巳、己巳吉星，婚姻、入宅、动工、开张大吉。"},{"b":"收","z":"午","tag":"","t":"壬午次吉；其余午多不利。"},{"b":"开","z":"未","tag":"","t":"戊申天赦、甲申适合安葬；其余申慎用，庚申白虎入中宫凶。"},{"b":"闭","z":"申","tag":"","t":"戊申、庚申、丙申天月二德，出行、修方、婚姻、入宅、安葬大吉；甲申、壬申次吉。"}]},{"t":"九月","jie":"寒露、霜降","pre":"寒露前一日为四绝；霜降后三煞在北，亥子丑方忌修造动土。","items":[{"b":"建","z":"戌","tag":"","t":"丙戌天月二德吉；其余戌日用之破财贫穷。"},{"b":"除","z":"亥","tag":"天成","t":"乙亥、丁亥宜起造、开张、嫁娶、入宅、出行大吉；癸亥六甲穷日不可用。"},{"b":"满","z":"子","tag":"黄沙、天富","t":"丙子天月二德，吉星盖照，嫁娶、开张、入宅、动工大吉；壬子木打宝瓶大凶；甲子可用。"},{"b":"平","z":"丑","tag":"小红沙","t":"朱雀勾绞，诸事拮据；丁丑、癸丑煞入中宫更凶。"},{"b":"定","z":"寅","tag":"","t":"丙寅天月二德，庚寅、戊寅吉星，起造、嫁娶、开张大吉；壬寅犯月厌受死；甲寅正四废。"},{"b":"执","z":"卯","tag":"","t":"辛卯、己卯吉星，嫁娶、开张、动土、修造大吉；乙卯正四废。"},{"b":"破","z":"辰","tag":"往亡","t":"天月二德小吉修造；忌嫁娶开张入宅，耗财招口舌。"},{"b":"危","z":"巳","tag":"","t":"乙巳宜斩草、安葬、造作、嫁娶、入宅，兴旺发财大吉。"},{"b":"成","z":"午","tag":"天喜","t":"丙午天月二德，黄罗紫檀吉星，起造、嫁娶、开张、安葬，添丁发财；其余午次吉。"},{"b":"收","z":"未","tag":"","t":"己未适合安葬；辛未、癸未次吉，不宜大事；乙未、丁未凶。"},{"b":"开","z":"申","tag":"天贼","t":"戊申天赦、甲申适合安葬；不宜起造婚姻开张；庚申白虎入中宫大凶。"},{"b":"闭","z":"酉","tag":"","t":"乙酉适合安葬；其余酉五行无气，不宜大用，冷退。"}]},{"t":"十月","jie":"立冬、小雪","pre":"立冬前一日为四绝；立冬后三煞在西，申酉戌方忌修造动土。","items":[{"b":"建","z":"亥","tag":"","t":"不利起造、开张、嫁娶、入宅、安葬；乙亥、己亥只可小作。"},{"b":"除","z":"子","tag":"","t":"秋冬交界带转煞；甲子天赦非转煞，其余审慎。"},{"b":"满","z":"丑","tag":"天富、天成、天贼","t":"丁丑、癸丑煞入中宫，忌鼓乐、钉造；其余丑只适合清魂入墓。"},{"b":"平","z":"寅","tag":"","t":"甲寅上吉；壬寅、庚寅次吉小修；其余寅凶。"},{"b":"定","z":"卯","tag":"","t":"乙卯天德，辛卯、己卯宜动土、上梁、嫁娶、入宅、开张大吉；其余卯次吉。"},{"b":"执","z":"辰","tag":"","t":"甲辰天月二德只适合偷修；戊辰煞入中宫大凶；丙辰只宜开山安葬。"},{"b":"破","z":"巳","tag":"小红沙","t":"朱雀勾绞；乙巳次吉小用；丁巳正四废，雷霆散败。"},{"b":"危","z":"午","tag":"黄沙","t":"甲午月德，吉星盖照，嫁娶、开张、起造、安葬大吉；其余午次吉；丙午正四废。"},{"b":"成","z":"未","tag":"月建三合","t":"乙未煞入中宫；癸未水入秦州，吉星盖照，起造、嫁娶、纳采大吉；其余未次吉。"},{"b":"收","z":"申","tag":"","t":"招官司损耗；甲申洁净，利安葬、嫁娶、入宅、动土；庚申受死、煞集中宫大凶。"},{"b":"开","z":"酉","tag":"","t":"己酉适合安葬；其余酉次吉。"},{"b":"闭","z":"戌","tag":"","t":"甲戌月德，宜嫁娶、开张、出行、入宅；丙戌、戊戌百事凶败。"}]},{"t":"十一月","jie":"大雪、冬至","pre":"冬至前一日为四离；大雪后三煞在南，巳午未方忌修造动土。","items":[{"b":"建","z":"子","tag":"火星","t":"甲子天赦，但是月建冲破，先吉后害；丙子水旺亦有隐患。"},{"b":"除","z":"丑","tag":"天瘟","t":"乙丑宜娶亲、起造、开张、动土，吉星接引；其余丑次吉。"},{"b":"满","z":"寅","tag":"黄沙、天富","t":"不宜动土；壬寅、戊寅上吉，丙寅、庚寅次吉，宜婚姻、入宅、起造、开张。"},{"b":"平","z":"卯","tag":"天贼","t":"辛卯火星，朱雀勾绞，争讼恶疾；乙卯次吉；其余卯凶。"},{"b":"定","z":"辰","tag":"","t":"天罗地网；壬辰带天德吉星，只适合安葬安门，其余慎用；煞入中宫则大凶。"},{"b":"执","z":"巳","tag":"","t":"乙巳、癸巳、己巳吉星，安葬、安门、动工、嫁娶、开张，添丁旺家大吉；辛巳次吉；丁巳正四废。"},{"b":"破","z":"午","tag":"天贼","t":"壬午只可急用；其余午招瘟疫、耗六畜；丙午正四废。"},{"b":"危","z":"未","tag":"","t":"丁未百事全吉；己未安葬次吉；辛未、癸未不利；乙未煞入中宫。"},{"b":"成","z":"申","tag":"天喜","t":"壬申天月二德、甲申吉星，诸事顺遂，生贵子旺财；庚申只适合屋外小修；丙申慎用。"},{"b":"收","z":"酉","tag":"小红沙","t":"只安葬次吉；忌起造、开张、嫁娶，官非冷退。"},{"b":"开","z":"戌","tag":"往亡","t":"甲戌玄女偷修可用；丙戌、壬戌煞入中宫忌用。"},{"b":"闭","z":"亥","tag":"","t":"乙亥、己亥文昌显贵，黄罗紫檀吉星，起造百事大吉；丁亥次吉；癸亥六甲穷日；辛亥除二月外其余时间不宜。"}]},{"t":"十二月","jie":"小寒、大寒","pre":"小寒后三煞在东，寅卯辰方忌修造动土。","items":[{"b":"建","z":"丑","tag":"往亡、红沙","t":"乙丑、己丑宜开山、动工、嫁娶、开张、出行次吉；丁丑、癸丑煞入中宫，刑伤宅母人口。"},{"b":"除","z":"寅","tag":"","t":"庚寅天月二德，甲寅、丙寅、壬寅吉星，起造、婚姻、安葬、开张大吉；戊寅次吉。"},{"b":"满","z":"卯","tag":"天富、土瘟","t":"不宜动土；娶亲小吉；辛卯造作次吉。"},{"b":"平","z":"辰","tag":"","t":"壬辰宜安葬、娶亲、动工次吉；庚辰天月二德小作次吉；戊辰煞入中宫、五行无气大凶。"},{"b":"定","z":"巳","tag":"天成","t":"癸巳只适合开山斩草；丁巳正四废；巳日本多口舌，要合本命、山向方可用。"},{"b":"执","z":"午","tag":"","t":"庚午天月二德，壬午同吉，吉星盖照，旺家、进田产、添禄位；其余午次吉；丙午正四废。"},{"b":"破","z":"未","tag":"","t":"癸未水入秦州，文昌吉星，动土、出行、嫁娶、开张大吉；己未、辛未、乙未凶。"},{"b":"危","z":"申","tag":"","t":"庚申天月二德适合小修安葬，大作不利；甲申起造安葬吉；丙申、壬申只宜埋葬。"},{"b":"成","z":"酉","tag":"天喜","t":"己酉、癸酉、乙酉吉星，娶亲、起造、开张、安葬全吉；丁酉安葬大吉；辛酉次吉。"},{"b":"收","z":"戌","tag":"","t":"庚戌天月二德先讼后吉；甲戌玄女偷修可用；丙戌、壬戌、戊戌煞集中宫忌。"},{"b":"开","z":"亥","tag":"天贼、月厌","t":"乙亥、己亥文昌吉星，定磉、婚姻、开张、入宅大吉；丁亥可用；辛亥阴气重；癸亥六甲穷日。"},{"b":"闭","z":"子","tag":"黄沙","t":"庚子虽带天月二德却是天地转煞；壬子、丙子天转地轴忌兴工；甲子、戊子只适合小修，大用凶。"}]}];

function dgJieMonth(dateStr){
  const d=new Date(dateStr+'T00:00:00+08:00');
  const jie=[['立春',1],['惊蛰',2],['清明',3],['立夏',4],['芒种',5],['小暑',6],['立秋',7],['白露',8],['寒露',9],['立冬',10],['大雪',11],['小寒',12]];
  let best=null;
  for(let y=d.getFullYear();y>=d.getFullYear()-1;y--){
    jie.forEach(function(it){
      const jt=jqDT(String(y),it[0]);
      if(jt&&jt<=d&&(!best||jt>best.t)) best={t:jt,no:it[1],nm:it[0]};
    });
  }
  return best||{t:null,no:1,nm:'立春'};
}
function dgVerdict(jian,text){
  let h='除危定执成开'.indexOf(jian)>-1;
  if(/大凶|正四废|煞集中宫|受死/.test(text)) h=false;
  return h;
}
const YG_MON={1:['正月'],2:['二月'],3:['三月'],4:['四月'],5:['五月'],6:['六月'],7:['七月'],8:['八月'],9:['九月'],10:['十月'],11:['十一月'],12:['十二月']};
const YG_MON_NAME={1:'正月',2:'二月',3:'三月',4:'四月',5:'五月',6:'六月',7:'七月',8:'八月',9:'九月',10:'十月',11:'十一月',12:'十二月'};
const YG_DAYS={1:[13],2:[11],3:[9],4:[7],5:[5],6:[3],7:[1,29],8:[27],9:[25],10:[23],11:[21],12:[19]};
const YG_MON_NAME2=YG_MON_NAME;
const CN_D={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10};
function ygLunParse(lun){
  const t=String(lun||'');
  let m=0,le=t.indexOf('闰')>-1,day=0;
  const tt=t.replace('闰','');
  for(const k in YG_MON_NAME){ if(tt.indexOf(YG_MON_NAME[k])===0){ m=Number(k); break; } }
  if(!m){ if(tt.indexOf('冬月')===0)m=11; else if(tt.indexOf('腊月')===0)m=12; }
  const r=tt.replace(/^[正二三四五六七八九十冬腊]+月/,'');
  if(r.indexOf('初')===0) day=CN_D[r.slice(1)]||0;
  else if(r==='十') day=10;
  else if(r.indexOf('十')===0) day=10+(CN_D[r.slice(1)]||0);
  else if(r.indexOf('廿')===0) day=20+(CN_D[r.slice(1)]||0);
  else if(r.indexOf('二十')===0) day=20+(CN_D[r.slice(2)]||0);
  else if(r.indexOf('三十')===0||r==='三十') day=30;
  return {m:m,day:day,le:le};
}
const CX_BAD={1:'西',8:'南',15:'东'};
const CX_HOURS=[['子时','西南','东北'],['丑时','西北','东南'],['寅时','四方皆宜','—'],['卯时','南方','北方'],['辰时','北方','东南'],['巳时','西南','东北'],['午时','北方','东南（西）'],['未时','西北','东南'],['申时','东南（西）','北方'],['酉时','四方皆宜','—'],['戌时','西北','东南'],['亥时','四方皆宜','—']];
function cxDayWarn(lun){
  const p=ygLunParse(lun); if(!p.m||!p.day) return '';
  if(p.day===29||p.day===30) return '晦日，不利行';
  return CX_BAD[p.day]?('忌'+CX_BAD[p.day]+'方行'):'';
}
function cxAbbr(v){ return v==='四方皆宜'?'四方':v; }
function cxRender(){
  let h='';
  [1,8,15].forEach(function(d){
    h+='<div class="cx-d">每月农历<b>'+dayCN(d)+'</b>　忌往<b>'+CX_BAD[d]+'方</b>行</div>';
  });
  h+='<div class="cx-d">每月<b>晦日</b>（廿九／三十）　不利出行</div>';
  h+='<div class="cx-d">其余日辰　不忌方向，按当日建除与黄黑道取舍</div>';
  document.getElementById('cxDays').innerHTML=h;
  let t='';
  CX_HOURS.forEach(function(x){
    t+='<tr><td><b>'+x[0]+'</b></td><td>'+x[1]+'</td><td>'+x[2]+'</td></tr>';
  });
  document.getElementById('cxHours').innerHTML=t;
}
(function initCx(){ cxRender(); })();

function ygMonHint(lun){
  const p=ygLunParse(lun);
  if(!p.m) return '';
  if(p.le) return '（闰月忌廿九）';
  const ds=(YG_DAYS[p.m]||[]).map(dayCN).join('、');
  return '（'+YG_MON_NAME[p.m]+'忌日：'+ds+'）';
}
function ygHit(lun){
  const p=ygLunParse(lun); if(!p.m||!p.day) return null;
  if(p.le) return p.day===29?(YG_MON_NAME[p.m]+'闰廿九'):null;
  return (YG_DAYS[p.m]||[]).indexOf(p.day)>-1? (YG_MON_NAME[p.m]+dayCN(p.day)) : null;
}
function dayCN(n){
  const a=['','初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
  return a[n]||('第'+n+'日');
}
function ygRender(){
  let html='';
  for(let m=1;m<=12;m++){
    html+='<div class="yg-m"><b>'+YG_MON_NAME[m]+'</b>　'+(YG_DAYS[m]||[]).map(dayCN).join('、')+'</div>';
  }
  $('#ygList').innerHTML=html;
  const y=$('#ygY').value;
  let days='';
  for(let i=0;i<DATA.length;i++){
    const d=DATA[i]; if(d[0].slice(0,4)!==y) continue;
    const hit=ygHit(d[3]);
    if(hit) days+='<div class="yg-day" data-ds="'+d[0]+'">'+d[0].slice(5)+'　'+evEsc(hit)+'　'+evEsc(d[14].split(' ')[2])+'</div>';
  }
  $('#ygYear').innerHTML=days||'<div class="gj-j">本年无（或数据未覆盖）</div>';
  $('#ygYear').querySelectorAll('.yg-day').forEach(function(x){
    x.onclick=function(){
    setBookDay(x.dataset.ds);switchView('huang');window.scrollTo({top:0,behavior:'smooth'});


    };
  });
}
(function initYg(){
  const ys=BOOK_YEARS;
  const cur=String(hlY||2026);
  $('#ygY').innerHTML=ys.map(y=>'<option '+(y===cur?'selected':'')+'>'+y+'</option>').join('');
  $('#ygY').addEventListener('change',ygRender);
  ygRender();
})();


/* ---------- 四大神煞（年·月·日·时）逐日核算 ---------- */
const SS_XING=[[3],[10,7],[5,8],[0],[4],[2,8],[6],[1,10],[2,5],[9],[1,7],[11]];
const SS_HAI=[[7],[6],[5],[4],[3],[2],[1],[0],[11],[10],[9],[8]];
const SS_SANHE={8:[0,4],0:[8,4],4:[8,0],2:[6,10],6:[2,10],10:[2,6],5:[9,1],9:[5,1],1:[5,9],11:[3,7],3:[11,7],7:[11,3]};
const SS_LIUHE=[1,0,11,10,9,8,7,6,5,4,3,2];
const SS_YUEYA=[0,11,10,9,8,7,6,5,4,3,2,1]; /* 按 月支 索引：子月厌子、寅月厌戌，逆行 */
const SS_TIANDE=[['丁'],['申'],['壬'],['辛'],['亥'],['甲'],['癸'],['寅'],['丙'],['乙'],['巳'],['庚']];
const SS_YUEDE=[2,2,2,5,5,5,9,9,9,7,7,7]; // 0丙1丁2戊3己4庚5辛6壬7癸8甲9乙
const SS_SS_GOOD=['岁德','岁德合','岁干合','岁支德','博士','奏书'];
const SS_SS_BAD=['岁破','大将军','太阴','黄幡','豹尾','岁煞','岁刑','金神','力士','蚕官','蚕宝','蚕命','丧门','吊客','死符','病符','劫煞','灾煞','飞廉','白虎','大耗','伏兵','大祸'];
const SS_MS_GOOD=['天德','月德','天德合','月德合','天赦','天愿','月恩','月空','要安','玉宇','金堂','敬堂','普护','福生','圣心','益后','续世','阴德','阳德','天马','五富','驿马'];
/* 阴阳不将：日干支表据《钦定协纪辨方书·义例·阴阳不将》历例 */
const BJJ={1:'辛亥 辛丑 辛卯 庚子 庚寅 己亥 己丑 己卯 丁亥 丁丑 丁卯 丙子 丙寅',
2:'庚戌 庚子 庚寅 己亥 己丑 丁亥 丁丑 丙戌 丙子 丙寅 乙亥 乙丑',
3:'己酉 己亥 己丑 丁酉 丁亥 丁丑 丙戌 丙子 乙酉 乙亥 乙丑 甲戌 甲子',
4:'丁酉 丁亥 丙申 丙戌 丙子 乙酉 乙亥 甲申 甲戌 甲子 戊申 戊戌 戊子',
5:'丙申 丙戌 乙未 乙酉 乙亥 甲申 甲戌 戊申 戊戌 癸未 癸酉 癸亥',
6:'乙未 乙酉 甲午 甲申 甲戌 戊午 戊申 戊戌 癸未 癸酉 壬午 壬申 壬戌',
7:'乙巳 乙未 乙酉 甲午 甲申 戊午 戊申 癸巳 癸未 癸酉 壬午 壬申',
8:'甲辰 甲午 甲申 戊辰 戊午 戊申 癸巳 癸未 壬辰 壬午 壬申 辛巳 辛未',
9:'戊辰 戊午 癸卯 癸巳 癸未 壬辰 壬午 辛卯 辛巳 辛未 庚辰 庚午',
10:'癸卯 癸巳 壬寅 壬辰 壬午 辛卯 辛巳 庚寅 庚辰 庚午 己卯 己巳',
11:'壬寅 壬辰 辛丑 辛卯 辛巳 庚寅 庚辰 己丑 己卯 己巳 丁丑 丁卯 丁巳',
12:'辛丑 辛卯 庚子 庚寅 庚辰 己丑 己卯 丁丑 丁卯 丙子 丙寅 丙辰'};
function bjjMonth(lun){
  const t=String(lun||'');
  const map=[['正月',1],['二月',2],['三月',3],['四月',4],['五月',5],['六月',6],['七月',7],['八月',8],['九月',9],['十月',10],['冬月',11],['十一月',11],['腊月',12],['十二月',12]];
  for(const it of map) if(t.indexOf(it[0])>-1) return it[1];
  return 0;
}
const SS_MS_BAD=['月煞','月刑','月害','月厌','大时','土符','大煞','游祸','天吏','九空','地囊','九坎','九焦','天官符','地官符','飞大煞','月游火','阴府太岁','月克山家'];
const SS_DS_GOOD=['天恩','五合','三合','宝日','义日','鸣吠日','鸣吠对日','王日','相日','守日','民日','天巫','天医','福德','四相','阳德','时阳','生气','六仪','时阴','临日','不将','福生','母仓','天喜','吉期'];
const SS_DS_BAD=['四忌','四穷','四废','四绝','致死','八风','触水龙','四击','河魁','五虚','五离','厌对','招摇','血忌','归忌','血支','天罡','死神','孤辰','往亡','大败','咸池','行狠','了戾','反支'];
const SS_GANHE={0:5,5:0,1:6,6:1,2:7,7:2,3:8,8:3,4:9,9:4};
const SS_WX={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
const SS_WX_Z=['水','土','木','木','土','火','火','土','金','金','土','水'];
const SS_SHENG={'木':'火','火':'土','土':'金','金':'水','水':'木'};
const SS_MINGFEI=['庚午','丙午','丁卯','癸酉','壬午','甲午','乙酉','庚寅','丙寅'];
const SS_LU={0:2,1:3,2:5,3:6,4:5,5:6,6:8,7:9,8:11,9:0};
const SS_GUI={0:[1,7],4:[1,7],6:[1,7],1:[0,8],5:[0,8],2:[11,9],3:[11,9],8:[5,2],9:[5,2],7:[6,2]};
const SS_XUEJI=[1,7,2,8,3,9,4,10,5,11,6,0];
const SS_YI=[2,2,3,3,5,5,6,6,8,8,9,9,11,11,0,0,2,2,3,3,6,6,9,9,11,11,0,0,2,2]; // 天医近支近似表（备用）
function ssTianDeHit(list,rg,dz){
  const e=list[0];
  if(e.length===1) return GAN[rg]===e;
  return ZHI[dz]===e;
}
function ssCalc(d,year){
  const [date,yn,sx,lun,jq,jc,zs,hd,su,nine,wdir,san,suipo,wu,bazi,rz,yi,ji,chong,dz,tg,sj,sxBad,nayin,peng,hou,roku,lu]=d;
  const mbz=ZHI.indexOf(bazi.split(' ')[1][1]);
  const yb=ZHI.indexOf(bazi.split(' ')[0][1]);
  const yg=GAN.indexOf(bazi.split(' ')[0][0]);
  const gz=bazi.split(' ')[2], rg=GAN.indexOf(gz[0]);
  const season=mbz>=2&&mbz<=4?0:(mbz>=5&&mbz<=7?1:(mbz>=8&&mbz<=10?2:3));
  const out={y:[],m:[],r:[],h:[]};
  const push=(arr,name,ok,note)=>arr.push({n:name,ok:ok,note:note||''});
  // 年神
  push(out.y,'太岁',dz===yb,'当值支');
  push(out.y,'岁破',dz===(yb+6)%12);
  push(out.y,'岁刑',SS_XING[yb].indexOf(dz)>-1);
  push(out.y,'岁煞',/犯年三煞/.test(san||''));
  push(out.y,'灾煞',/犯年三煞/.test(san||''));
  push(out.y,'丧门',dz===(yb+2)%12);
  push(out.y,'吊客',dz===(yb+10)%12);
  push(out.y,'病符',dz===(yb+11)%12);
  push(out.y,'死符',dz===(yb+1)%12);
  push(out.y,'劫煞',dz===[2,2,2,5,5,5,8,8,8,11,11,11][yb]);
  ['大将军','太阴','黄幡','豹尾','金神','力士','蚕官','蚕宝','蚕命','飞廉','白虎','大耗','伏兵','大祸','岁德','岁德合','岁干合','岁支德','博士','奏书'].forEach(function(n){push(out.y,n,null,'方位类');});
  // 月神
  push(out.m,'月建',dz===mbz);
  push(out.m,'月煞',/犯月三煞/.test(san||''));
  push(out.m,'月刑',SS_XING[mbz].indexOf(dz)>-1);
  push(out.m,'月害',SS_HAI[mbz].indexOf(dz)>-1);
  push(out.m,'月厌',dz===SS_YUEYA[mbz]);
  push(out.m,'天德',ssTianDeHit(SS_TIANDE[mbz],rg,dz));
  const tde=SS_TIANDE[mbz][0];
  push(out.m,'天德合',tde.length===1?(SS_GANHE[GAN.indexOf(tde)]===rg):(SS_LIUHE[ZHI.indexOf(tde)]===dz));
  push(out.m,'月德',SS_YUEDE[mbz]===rg);
  push(out.m,'月德合',SS_GANHE[SS_YUEDE[mbz]]===rg);
  push(out.m,'天赦',['戊寅','甲午','戊申','甲子'].indexOf(gz)>-1);
  push(out.m,'月恩',GAN[rg]===['丙','丁','戊','己','庚','辛','壬','癸','甲','乙','丙','丁'][mbz]);
  push(out.m,'要安',dz===[2,8,3,9,4,10,5,11,6,0,7,1][mbz]);
  push(out.m,'驿马',dz===[2,2,2,5,5,5,8,8,8,11,11,11][mbz]);
  ['天愿','月空','玉宇','金堂','敬堂','普护','福生','圣心','益后','续世','阴德','阳德','天马','五富','大时','土符','大煞','游祸','天吏','九空','地囊','九坎','九焦','天官符','地官符','飞大煞','月游火','阴府太岁','月克山家'].forEach(function(n){push(out.m,n,null,'方位类');});
  // 日神
  push(out.r,'三合',SS_SANHE[mbz].indexOf(dz)>-1);
  push(out.r,'宝日',SS_SHENG[SS_WX[gz[0]]]===SS_WX_Z[dz]);
  push(out.r,'义日',SS_SHENG[SS_WX_Z[dz]]===SS_WX[gz[0]]);
  push(out.r,'鸣吠日',SS_MINGFEI.indexOf(gz)>-1);
  push(out.r,'王日',[[2,5],[5,8],[8,11],[11,2]][season].indexOf(dz)>-1);
  push(out.r,'天医',dz===((mbz+11)%12));
  push(out.r,'四相',[['丙','丁'],['戊','己'],['壬','癸'],['甲','乙']][season].indexOf(GAN[rg])>-1);
  push(out.r,'母仓',(season===0?[11,0]:season===1?[2,3]:season===2?[4,5,6,7]:[8,9]).indexOf(dz)>-1);
  push(out.r,'天喜',dz===[10,1,4,7][season]);
  push(out.r,'往亡',dz===[2,5,8,11,3,6,9,0,4,7,10,1][mbz]);
  push(out.r,'四废',[['庚申','辛酉'],['壬子','癸亥'],['甲寅','乙卯'],['丙午','丁巳']][season].indexOf(gz)>-1);
  push(out.r,'五离',dz===8||dz===9);
  push(out.r,'咸池',dz===[9,9,9,6,6,6,3,3,3,0,0,0][mbz]);
  push(out.r,'厌对',dz===((SS_YUEYA[mbz]+6)%12));
  push(out.r,'血忌',dz===SS_XUEJI[mbz]);
  const lm=bjjMonth(lun), bjjArr=(BJJ[lm]||'').split(' ');
  const isBJ=bjjArr.indexOf(gz)>-1;
  push(out.r,'不将',isBJ);
  const yy=SS_YUEYA[mbz], yd=(yy+6)%12;
  if(!isBJ && dz!==yy && dz!==yd){
    push(out.r, (rg%2===0)?'阳将':'阴将', true);
  }
  if(year){
    const lichun=jqDT(year,'立春'), lixia=jqDT(year,'立夏'), liqiu=jqDT(year,'立秋'), lidong=jqDT(year,'立冬');
    const ds0=new Date(date+'T00:00:00+08:00');
    let jue=false;
    [lichun,lixia,liqiu,lidong].forEach(function(dt){ if(dt && Math.round((ds0-dt)/86400000)===-1) jue=true; });
    push(out.r,'四绝',jue);
  } else push(out.r,'四绝',null,'方位类');
  ['天恩','五合','鸣吠对日','相日','守日','民日','天巫','福德','阳德','时阳','生气','六仪','时阴','临日','福生','吉期','四忌','四穷','致死','八风','触水龙','四击','河魁','五虚','招摇','归忌','血支','天罡','死神','孤辰','大败','行狠','了戾','反支'].forEach(function(n){push(out.r,n,null,'方位类');});
  // 时神
  for(let hi=0;hi<12;hi++){
    const _so=shenOf(dz,hi); const shen=_so.s; const good=_so.good;
    const it=[{n:shen,ok:good,tag:'值神'}];
    if(hi===dz) it.push({n:'日建',ok:true});
    if(hi===((dz+6)%12)) it.push({n:'日破',ok:true});
    if(SS_HAI[dz].indexOf(hi)>-1) it.push({n:'日害',ok:true});
    if(SS_XING[dz].indexOf(hi)>-1) it.push({n:'日刑',ok:true});
    if(hi===SS_LIUHE[dz]) it.push({n:'日合',ok:true});
    if(SS_LU[rg]===hi) it.push({n:'日禄',ok:true});
    const ma=[2,2,2,5,5,5,8,8,8,11,11,11][dz];
    if(hi===ma) it.push({n:'日马',ok:true});
    if((SS_GUI[rg]||[]).indexOf(hi)>-1) it.push({n:'天乙贵人',ok:true});
    const shigan=GAN[(tg*2+hi)%10];
    const ke={'木':'土','土':'水','水':'火','火':'金','金':'木'};
    if(ke[SS_WX[gz[0]]]===SS_WX[shigan]) it.push({n:'五不遇时',ok:false});
    const kong=ssXunKong(gz);
    if(kong.indexOf(hi)>-1) it.push({n:'截路空亡',ok:false});
    out.h.push({hi:hi,items:it});
  }
  return out;
}
function ssXunKong(gz){
  const gi=GAN.indexOf(gz[0]), zi=ZHI.indexOf(gz[1]);
  const xun=((zi-gi)%12+12)%12;
  return [((xun+10)%12),((xun+11)%12)];
}
const SS_BAD_SET=new Set(SS_SS_BAD.concat(SS_MS_BAD,SS_DS_BAD,['日破','日害','日刑','五不遇时','截路空亡','月破','岁破']));
function ssChip(it){
  let cls='ss-w';
  if(it.ok===true) cls=SS_BAD_SET.has(it.n)?'ss-b':'ss-g';
  else if(it.ok===false) cls='ss-w off-w';
  else if(it.ok===null) cls='ss-w';
  if(it.n==='太岁') cls='ss-n';
  return '<span class="ss-chip '+cls+'">'+it.n+(it.note?'<i>'+it.note+'</i>':'')+'</span>';
}
function ssPanel(d,year){
  const r=ssCalc(d,year);
  const sec=(title,arr,note)=>{
    const hit=arr.filter(x=>x.ok===true);
    return '<div class="ss-sec"><h5>'+title+'<em>本日应 '+hit.length+' 项</em></h5>'+
      '<div class="ss-row">'+ (hit.length?hit.map(ssChip).join(''):'<span class="ss-null">本日无</span>') +'</div>'+
      (note?'<div class="ss-note">'+note+'</div>':'')+'</div>';
  };
  let h=sec('年神（'+d[1]+'年）',r.y);
  h+=sec('月神（'+ZHI[ZHI.indexOf(d[14].split(' ')[1][1])]+'月建）',r.m);
  h+=sec('日神（'+d[14].split(' ')[2]+'日）',r.r,'不将＝阴阳和合之日，凡事宜（据《协纪辨方书》历例）；非不将日按干支阳／阴分列阳将（伤夫）、阴将（伤妇），嫁娶尤避。');
  h+='<div class="ss-sec"><h5>时神（十二时辰）</h5><div class="ss-hours">'+
    r.h.map(function(x){
      const items=x.items.map(function(i){
        const c=i.ok?'ss-g':(i.ok===false?'ss-b':'');
        return '<span class="ss-chip '+c+'">'+i.n+'</span>';
      }).join('');
      return '<div class="ss-hrow"><span class="ss-hz">'+GAN[(d[20]*2+x.hi)%10]+ZHI[x.hi]+'时</span><span class="ss-hi">'+items+'</span></div>';
    }).join('')+'</div><div class="ss-note">绿为吉神、红为凶煞；只列本日实际出现者。方位类神煞（大将军、太阴、黄幡、豹尾、土符、地囊等）按年/月定方位，不逐日判定，见「四大神煞」页。</div></div>';
  return h;
}

function gjRender(){
  const y=$('#gjY').value, m=Number($('#gjM').value);
  const days=new Date(Number(y),m,0).getDate();
  let html='<table class="gj-tb"><thead><tr><th>日</th><th>干支·建</th><th>吉神</th><th>凶神</th></tr></thead><tbody>';
  for(let day=1;day<=days;day++){
    const ds=y+'-'+String(m).padStart(2,'0')+'-'+String(day).padStart(2,'0');
    const i=byDate[ds]; if(i==null) continue;
    const d=DATA[i], gi=godInfo(d);
    const wd=new Date(ds+'T00:00:00+08:00').getDay();
    html+='<tr data-ds="'+ds+'"'+(wd===0||wd===6?' class="we"':'')+'>'+
      '<td>'+day+'</td>'+
      '<td>'+evEsc(d[14].split(' ')[2])+'<br><span class="gj-j">'+evEsc(d[5])+'</span></td>'+
      '<td class="gj-g">'+evEsc(gi.good.slice(0,6).join('、')||'—')+'</td>'+
      '<td class="gj-b">'+evEsc(gi.bad.slice(0,6).join('、')||'—')+'</td></tr>';
  }
  html+='</tbody></table>';
  $('#gjBox').innerHTML=html;
  $('#gjBox').querySelectorAll('tr[data-ds]').forEach(function(tr){
    tr.onclick=function(){
    setBookDay(tr.dataset.ds);switchView('huang');window.scrollTo({top:0,behavior:'smooth'});


    };
  });
}
(function initGj(){
  const ys=BOOK_YEARS;
  $('#gjY').innerHTML=ys.map(y=>'<option '+((y===String(hlY))?'selected':'')+'>'+y+'</option>').join('');
  $('#gjM').innerHTML=Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+((i+1===hlM)?'selected':'')+'>'+(i+1)+'</option>').join('');
  $('#gjY').addEventListener('change',gjRender);
  $('#gjM').addEventListener('change',gjRender);
  gjRender();
})();

function dgDaily(ds,gz,jian){
  const jm=dgJieMonth(ds);
  const M=DG_M[jm.no-1];
  const b=String(jian||'建').trim().charAt(0);
  const it=(M.items.filter(function(x){return x.b===b;})[0])||M.items[0];
  const h=dgVerdict(b,it.t);
  let txt=evEsc(it.t);
  if(gz){ txt=txt.split(gz).join('<span class="dg-z">'+gz+'</span>'); }
  return '<b style="color:'+(h?'var(--green)':'var(--red)')+'">'+(h?'吉':'凶')+'</b>　'+
    evEsc(M.t)+'<b>'+evEsc(b+it.z)+'日</b>：'+txt;
}
function dgRender(){
  const date=document.getElementById('dgDate').value;
  if(!requireBookDate(date,'dgResult'))return;
  const info=evDayInfo(date);
  const jian=String(info.jian||'建').trim().charAt(0)||'建';
  const gz=info.gz||'';
  const jm=dgJieMonth(date);
  const M=DG_M[jm.no-1];
  const it=(M.items.filter(x=>x.b===jian)[0])||M.items[0];
  const h=dgVerdict(jian,it.t);
  const clauses=it.t.split('；');
  const named=clauses.filter(c=>gz&&c.indexOf(gz)>-1);
  const marks=[];
  if(/煞集中宫/.test(it.t)) marks.push('煞集中宫');
  if(/煞入中宫/.test(it.t)) marks.push('煞入中宫');
  if(/正四废/.test(it.t)) marks.push('正四废');
  if(/往亡/.test(it.t)) marks.push('往亡');
  if(/小红沙|红沙/.test(it.t)) marks.push('小红沙');
  if(/天月二德|天德|月德/.test(it.t)) marks.push('天月二德');
  if(/天赦/.test(it.t)) marks.push('天赦');
  if(/黄罗紫檀/.test(it.t)) marks.push('黄罗紫檀');
  document.getElementById('dgResult').innerHTML='<div class="ev-status '+(h?'good':'warn')+'">'+
    '<h3 class="ev-title">'+evEsc(M.t)+' · '+evEsc(jian+it.z)+'日'+(it.tag?'（'+evEsc(it.tag)+'）':'')+'</h3>'+
    '<div class="ev-meta">'+evEsc(date)+'｜'+evEsc(info.lunar||'')+'｜日干支 <b>'+evEsc(gz)+'</b>｜节气月：'+evEsc(M.jie)+'（'+evEsc(jm.nm)+' 交）'+
    (marks.length?'<br>本条涉及：'+evEsc(marks.join('、')):'')+'</div>'+
    '<div class="ev-big">'+evEsc(it.t)+'</div>'+
    (named.length?'<div class="ev-meta">本条点名今日干支：<b>'+evEsc(named.join('；'))+'</b></div>':'')+
    '<div class="ev-meta">'+evEsc(M.pre)+'</div></div>';
  document.getElementById('dgTable').innerHTML='';
}
function dgAll(){
  const box=document.getElementById('dgAll');
  if(box.style.display!=='none'){box.style.display='none';document.getElementById('dgAllBtn').textContent='展开十二月原文全表';return;}
  box.style.display='block';
  document.getElementById('dgAllBtn').textContent='收起全表';
  if(box.dataset.filled) return;
  box.dataset.filled='1';
  box.innerHTML=DG_M.map(function(M){
    return '<div class="dg-month"><h4>'+evEsc(M.t)+'（'+evEsc(M.jie)+'）</h4><div class="dg-pre">'+evEsc(M.pre)+'</div>'+
      M.items.map(function(it){
        const h=dgVerdict(it.b,it.t);
        return '<div class="dg-line"><b>'+evEsc(it.b+it.z)+'日</b>'+(it.tag?'<span class="dg-tag">'+evEsc(it.tag)+'</span>':'')+
          '<span class="dq-body '+(h?'gd':'bad')+'">'+evEsc(it.t)+'</span></div>';
      }).join('')+'</div>';
  }).join('');
}

(function initNewTabs(){
  const today=new Date();
  const dstr=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
  const clampD=bookDate;
  ['nhDate','wtDate','qmDate','dgDate'].forEach(id=>{const el=document.getElementById(id); if(el) el.value=clampD(dstr);});
  nhTable(); nhRender();
  document.getElementById('nhDate').addEventListener('change',nhRender);
  wtTables(); wtRender();
  ['wtDate','wtTime'].forEach(id=>document.getElementById(id).addEventListener('change',()=>{document.getElementById('wtGan').value='';wtRender();}));
  document.getElementById('wtGan').addEventListener('input',wtRender);
  qmRender();
  dgRender();
  document.getElementById('dgDate').addEventListener('change',dgRender);
  ['qmDate','qmTime','qmUse'].forEach(id=>document.getElementById(id).addEventListener('change',qmRender));
  /* 手机端页签折叠 */
const __tabBar=document.getElementById('tabBar'), __tabsBox=document.getElementById('tabsBox'), __tabCur=document.getElementById('tabCur');
if(__tabBar){
  __tabBar.onclick=()=>{ __tabsBox.classList.toggle('on'); __tabBar.classList.toggle('on'); };
  document.querySelectorAll('.tab').forEach(t=>{
    t.addEventListener('click',()=>{
      if(__tabCur) __tabCur.textContent=t.textContent.trim();
      __tabsBox.classList.remove('on'); __tabBar.classList.remove('on');
    });
  });
}
document.querySelectorAll('.tab').forEach(t=>{
    const v=t.dataset.v;
    t.addEventListener('click',()=>{ if(v==='ninghe') nhRender(); if(v==='wutu') wtRender(); if(v==='qimen') qmRender(); if(v==='donggong') dgRender(); });
  });
})();

renderDay(hlDate);

drawHuangCal();renderHuang(hlDate);

/* 到点自动更新“现在时辰”：每 20 秒核对一次，跨时辰即重绘 */
let __hiKey='';
function nowTick(){
  const N=nowInfo(), key=N.ds+'#'+N.hi;
  if(key===__hiKey) return;
  __hiKey=key;
  paintHlHours(); paintDayHours();
  const line=$('#hlNowLine');
  if(line){
    const tg=Number($('#hlHours').dataset.tg), dz=Number($('#hlHours').dataset.dz);
    line.textContent='现在 '+N.hms+'　'+ZHI[N.hi]+'时　'+GAN[(tg*2+N.hi)%10]+ZHI[N.hi]+'时';
  }
}
nowTick(); setInterval(nowTick,20000);

/* 顶部实时时间（到秒） */
const WK='日一二三四五六';
let __lastSec=null;
function clockTick(force){
 const n=new Date();
 const hh=String(n.getHours()).padStart(2,'0'), mm=String(n.getMinutes()).padStart(2,'0'), ss=String(n.getSeconds()).padStart(2,'0');
 const t=hh+':'+mm+':'+ss;
 if(t!==__lastSec||force){ __lastSec=t;
  const elT=document.getElementById('clockTime'), elD=document.getElementById('clockDate');
  if(elT) elT.textContent=t;
  const ds=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');
  const hi=Math.floor((n.getHours()+1)/2)%12;
  let d=null; if(byDate[ds]!=null) d=DATA[byDate[ds]];
  const civil=n.getFullYear()+'年'+(n.getMonth()+1)+'月'+n.getDate()+'日　星期'+WK[n.getDay()];
  const lunar=ZHI[hi]+'时'+(d?'（'+GAN[(d[20]*2+hi)%10]+ZHI[hi]+'时）　农历'+d[3]:'');
  if(elD&&elD.dataset.date!==civil+lunar){elD.dataset.date=civil+lunar;elD.replaceChildren(...[civil,lunar].map(text=>{const s=document.createElement('span');s.textContent=text;return s;}));}


 }
}
clockTick(true); setInterval(clockTick,1000);

/* 顶部定位：所在城市 + 经纬度 + 海拔 + 气压 */
function nearestCity(lat,lon){
  let best=null,bd=1e9;
  CITIES.forEach(c=>{const d=Math.abs(c[1]-lat)+Math.abs(c[2]-lon); if(d<bd){bd=d;best=c;}});
  return best;
}
function stdPressure(h){ return 1013.25*Math.pow(1-0.0065*h/288.15,5.255); }
let __watchId=null, __lastDraw=0, __live=false;
function drawLoc(pos){
  const bar=document.getElementById('locBar'); if(!bar) return;
  const now=Date.now();
  if(pos && now-__lastDraw<900) return;   /* 限速，避免刷屏 */
  __lastDraw=now;
  if(!pos) return;
  const c=pos.coords, lat=c.latitude, lon=c.longitude, alt=c.altitude, acc=c.accuracy;
  const city=nearestCity(lat,lon);
  const n=new Date();
  const hms=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')+':'+String(n.getSeconds()).padStart(2,'0');
  let t='更新 <b style="color:#a5321c">'+hms+'</b>　位置 '+(city?city[0]:'未知')+'　东经 '+lon.toFixed(3)+'°　北纬 '+lat.toFixed(3)+'°';
  if(alt!=null&&!isNaN(alt)&&alt>-500){
    t+='　海拔 '+Math.round(alt)+' 米　气压约 '+Math.round(stdPressure(alt))+' hPa';
  }else if(city&&city[3]!=null){
    t+='　海拔 '+city[3]+' 米（待GPS）　气压约 '+Math.round(stdPressure(city[3]))+' hPa';
  }
  if(acc!=null) t+='　精度±'+Math.round(acc)+'米';
  t+=(__live?'　<span style="color:#2e7d4f">● 实时</span>':'　<span style="color:#9a8a6a">○ 单次</span>');
  bar.innerHTML=t;
  const hAlt=(alt!=null&&!isNaN(alt)&&alt>-500)?alt:(city&&city[3]!=null?city[3]:null);
  window.__envL=['位置 '+(city?city[0]:'?'),'东经 '+lon.toFixed(2)+'°','北纬 '+lat.toFixed(2)+'°'+(hAlt!=null?' · 海拔'+Math.round(hAlt)+'米 · '+Math.round(stdPressure(hAlt))+'hPa':'')];
  envPaint();
}
function startLoc(){document.getElementById('locBar').click();}
function envPaint(){
  const mini=document.getElementById('envMini'); if(!mini) return;
  const L=window.__envL||[], W=window.__envW||[], H=window.__envH||[];
  let t=[];
  if(L.length) t.push(L.join(' '));
  if(W.length) t.push(W.join(' '));
  if(H.length) t.push(H.join(' '));
  mini.textContent=(t.join('　·　')||'环境信息待获取')+'　（点开 ▾）';
}
document.addEventListener('DOMContentLoaded',()=>{
  const bar=document.getElementById('locBar');
  if(bar)bar.onclick=()=>{if(!navigator.geolocation)return;bar.textContent='正在获取本机位置…';navigator.geolocation.getCurrentPosition(drawLoc,()=>bar.textContent='暂时无法定位，可继续手动选择城市。',{enableHighAccuracy:true,timeout:12000});};
  bar.textContent='点击获取本机位置（可选）';
  const spk=document.getElementById('newsSpk'); if(spk) spk.onclick=e=>{e.stopPropagation();speakNews();};
  if(window.speechSynthesis){ window.speechSynthesis.onvoiceschanged=()=>{}; }
  const box=document.getElementById('envBox'), mini=document.getElementById('envMini'), tg=document.getElementById('envToggle');
  const setOpen=o=>{ box.classList.toggle('on',o); mini.style.display=o?'none':''; tg.textContent=o?'收起 ▴':'环境信息 ▾'; try{localStorage.setItem('zeri_envOpen',o?'1':'0')}catch(e){} };
  let o='0'; try{o=localStorage.getItem('zeri_envOpen')||'0'}catch(e){}
  setOpen(o==='1');
  const flip=()=>setOpen(!box.classList.contains('on'));
  if(tg) tg.onclick=flip; if(mini) mini.onclick=flip;
  envPaint();
});

/* 最新新闻：中新网即时新闻（国家）＋含贵州关键词的条目（贵州） */
let __newsTimer=null, __newsLast=0;
const GZ_KEY=['贵州','贵阳','黔东南','黔南','黔西南','遵义','毕节','安顺','铜仁','六盘水','凯里','剑河','天柱','黄平','锦屏','镇远'];
function escT(x){ return x.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim(); }
function newsRender(force){showSavedNews();}
/* 每日经典名句：按公历天数取模，一天一句，不重复 */
const DAILY_Q=[["大学之道，在明明德，在亲民，在止于至善", "大学"], ["苟日新，日日新，又日新", "大学"], ["物有本末，事有终始，知所先后，则近道矣", "大学"], ["富润屋，德润身，心广体胖", "大学"], ["天命之谓性，率性之谓道，修道之谓教", "中庸"], ["中也者，天下之大本也；和也者，天下之达道也", "中庸"], ["致中和，天地位焉，万物育焉", "中庸"], ["博学之，审问之，慎思之，明辨之，笃行之", "中庸"], ["君子素其位而行，不愿乎其外", "中庸"], ["君子之道，暗然而日章", "中庸"], ["学而时习之，不亦说乎", "论语"], ["吾日三省吾身", "论语"], ["礼之用，和为贵", "论语"], ["君子和而不同，小人同而不和", "论语"], ["君子坦荡荡，小人长戚戚", "论语"], ["三人行，必有我师焉", "论语"], ["见贤思齐焉，见不贤而内自省也", "论语"], ["君子欲讷于言而敏于行", "论语"], ["岁寒，然后知松柏之后凋也", "论语"], ["士不可以不弘毅，任重而道远", "论语"], ["德不孤，必有邻", "论语"], ["知者不惑，仁者不忧，勇者不惧", "论语"], ["己所不欲，勿施于人", "论语"], ["不患人之不己知，患不知人也", "论语"], ["工欲善其事，必先利其器", "论语"], ["人无远虑，必有近忧", "论语"], ["君子喻于义，小人喻于利", "论语"], ["温故而知新，可以为师矣", "论语"], ["学而不思则罔，思而不学则殆", "论语"], ["知之者不如好之者，好之者不如乐之者", "论语"], ["仁者爱人，有礼者敬人", "孟子"], ["老吾老，以及人之老；幼吾幼，以及人之幼", "孟子"], ["富贵不能淫，贫贱不能移，威武不能屈", "孟子"], ["穷则独善其身，达则兼善天下", "孟子"], ["天时不如地利，地利不如人和", "孟子"], ["得道者多助，失道者寡助", "孟子"], ["生于忧患，死于安乐", "孟子"], ["爱人者，人恒爱之；敬人者，人恒敬之", "孟子"], ["人有不为也，而后可以有为", "孟子"], ["诚者，天之道也；思诚者，人之道也", "孟子"], ["尽信书，则不如无书", "孟子"], ["天行健，君子以自强不息", "周易"], ["地势坤，君子以厚德载物", "周易"], ["穷则变，变则通，通则久", "周易"], ["君子藏器于身，待时而动", "周易"], ["谦谦君子，卑以自牧", "周易"], ["二人同心，其利断金", "周易"], ["积善之家，必有余庆", "周易"], ["一阴一阳之谓道", "周易"], ["安而不忘危，存而不忘亡", "周易"], ["君子以顺德，积小以高大", "周易"], ["君子以言有物而行有恒", "周易"], ["道可道，非常道；名可名，非常名", "老子"], ["上善若水，水善利万物而不争", "老子"], ["人法地，地法天，天法道，道法自然", "老子"], ["致虚极，守静笃", "老子"], ["见素抱朴，少私寡欲", "老子"], ["知足不辱，知止不殆", "老子"], ["知足者富", "老子"], ["祸兮福之所倚，福兮祸之所伏", "老子"], ["合抱之木，生于毫末；九层之台，起于累土", "老子"], ["千里之行，始于足下", "老子"], ["柔弱胜刚强", "老子"], ["清静为天下正", "老子"], ["大音希声，大象无形", "老子"], ["慎终如始，则无败事", "老子"], ["天下难事必作于易，天下大事必作于细", "老子"], ["诸恶莫作，众善奉行", "佛经"], ["菩提本无树，明镜亦非台", "六祖坛经"], ["本来无一物，何处惹尘埃", "六祖坛经"], ["应无所住，而生其心", "金刚经"], ["一切有为法，如梦幻泡影", "金刚经"], ["平常心是道", "禅门"], ["莫轻小善，以为无福", "法句经"], ["改过生智慧，护短心非贤", "佛经"], ["一切众生皆具如来智慧德相", "华严经"], ["观今宜鉴古，无古不成今", "增广贤文"], ["读书须用意，一字值千金", "增广贤文"], ["有意栽花花不发，无心插柳柳成荫", "增广贤文"], ["钱财如粪土，仁义值千金", "增广贤文"], ["人情似纸张张薄，世事如棋局局新", "增广贤文"], ["枯木逢春犹再发，人无两度再少年", "增广贤文"], ["莫道君行早，更有早行人", "增广贤文"], ["人恶人怕天不怕，人善人欺天不欺", "增广贤文"], ["一年之计在于春，一日之计在于寅", "增广贤文"], ["忍一句，息一怒，饶一着，退一步", "增广贤文"], ["宁可正而不足，不可邪而有余", "增广贤文"], ["是非终日有，不听自然无", "增广贤文"], ["平生莫作皱眉事，世上应无切齿人", "增广贤文"], ["由俭入奢易，由奢入俭难", "增广贤文"], ["良药苦口利于病，忠言逆耳利于行", "增广贤文"], ["求人不如求己", "增广贤文"], ["差之毫厘，失之千里", "增广贤文"], ["长江后浪推前浪，世上新人赶旧人", "增广贤文"], ["宠辱不惊，闲看庭前花开花落", "菜根谭"], ["静中观心，真妄毕见", "菜根谭"], ["径路窄处，留一步与人行", "菜根谭"], ["德在人先，利居人后", "菜根谭"], ["心体光明，暗室中有青天", "菜根谭"], ["志之所趋，无远勿届", "格言联璧"], ["静坐常思己过，闲谈莫论人非", "格言联璧"], ["提得起，放得下；算得到，做得完", "格言联璧"], ["一粥一饭，当思来处不易", "朱子家训"], ["宜未雨而绸缪，毋临渴而掘井", "朱子家训"], ["读书志在圣贤，非徒科第", "朱子家训"], ["天地与我并生，而万物与我为一", "庄子"], ["吾生也有涯，而知也无涯", "庄子"], ["虚室生白，吉祥止止", "庄子"], ["至人无己，神人无功，圣人无名", "庄子"], ["命由我作，福自己求", "了凡四训"], ["一心为善，正念现前", "了凡四训"], ["一信字是立身之本，一恕字是接物之要", "围炉夜话"], ["俭以养廉，静以养心", "围炉夜话"], ["藏巧于拙，用晦而明", "小窗幽记"], ["闭门即是深山，读书随处净土", "小窗幽记"], ["伏久者，飞必高", "小窗幽记"]];
let __dqOn=false;
function dailyQuote(){
  const ds=new Date(); const tz=ds.getTimezoneOffset()*60000;
  const idx=Math.floor((ds.getTime()-tz)/86400000)%DAILY_Q.length;
  const q=DAILY_Q[idx];
  const tx=document.getElementById('dqText'), sr=document.getElementById('dqSrc');
  if(tx) tx.textContent=q[0];
  if(sr) sr.textContent='——《'+q[1]+'》';
  window.__dqText=q[0]+'。出自'+q[1]+'。';
}
function speakQuote(){if(window.NativeBook){if(window.__dqText)NativeBook.speak(window.__dqText);return;}
  const S=window.speechSynthesis, btn=document.getElementById('dqSpk');
  if(!S) return;
  if(__dqOn){ S.cancel(); __dqOn=false; if(btn){btn.style.background='#fffdf6';btn.style.color='#8a6a2a';} return; }
  if(!window.__dqText) return;
  const u=new SpeechSynthesisUtterance(window.__dqText);
  u.lang='zh-CN'; u.rate=1.0;
  const vs=S.getVoices().filter(v=>/zh|Chinese/i.test(v.lang+v.name)); if(vs.length)u.voice=vs[0];
  u.onend=()=>{__dqOn=false; if(btn){btn.style.background='#fffdf6';btn.style.color='#8a6a2a';}};
  S.cancel(); S.speak(u); __dqOn=true;
  if(btn){btn.style.background='#a5321c';btn.style.color='#fff';}
}

/* 新闻朗读（TTS） */
let __spkOn=false;
function speakNews(){if(window.NativeBook){if(window.__newsText)NativeBook.speak(window.__newsText);else toast('暂无新闻缓存');return;}
  const btn=document.getElementById('newsSpk');
  const S=window.speechSynthesis;
  if(!S){ if(btn) btn.textContent='不支持朗读'; return; }
  if(__spkOn){ S.cancel(); __spkOn=false; if(btn){btn.classList.remove('on');btn.textContent='🔊 朗读';} return; }
  const txt=window.__newsText;
  if(!txt||txt.length<6){ if(btn) btn.textContent='暂无新闻'; return; }
  /* 去掉"播报时间"这类尾缀，只读标题 */
  const say=txt.replace(/播报时间[^。]*。$/,'');
  const u=new SpeechSynthesisUtterance(say);
  u.lang='zh-CN'; u.rate=1.05; u.pitch=1;
  const vs=S.getVoices().filter(v=>/zh|Chinese|中文/i.test(v.lang+v.name));
  if(vs.length) u.voice=vs[0];
  u.onend=()=>{__spkOn=false; if(btn){btn.classList.remove('on');btn.textContent='🔊 朗读';}};
  u.onerror=()=>{__spkOn=false; if(btn){btn.classList.remove('on');btn.textContent='🔊 朗读';}};
  S.cancel(); S.speak(u); __spkOn=true;
  if(btn){btn.classList.add('on');btn.textContent='⏹ 停读';}
}

/* 高速路况快捷入口：按当前坐标生成实时路况深链 */
const HWY=[['凯里','G60 沪昆高速 · 凯里段'],['剑河县','G60 沪昆高速 · 剑河段'],['天柱县','G76 厦蓉高速 · 天柱段'],
 ['黄平县','G56 杭瑞高速 · 黄平段'],['锦屏县','G76 厦蓉高速 · 锦屏段'],['镇远县','G60 沪昆高速 · 镇远段'],
 ['贵阳','G60/G75 贵阳绕城'],['上海','G2/G60 上海段'],['北京','G4 京港澳 · 北京段'],
 ['广州','G4/G15 广州段'],['成都','G5/G42 成都段']];
function hwyRender(lat,lon){
  const seg=document.getElementById('hwySeg'), a1=document.getElementById('hwyAmap'), a2=document.getElementById('hwyBmap');
  if(!seg) return;
  const city=nearestCity(lat,lon);
  const idx=CITIES.findIndex(c=>city&&c[0]===city[0]);
  seg.textContent=(idx>=0?HWY[idx][1]:'当前位置周边高速');
  if(a1) a1.href='https://uri.amap.com/marker?position='+lon.toFixed(4)+','+lat.toFixed(4)+'&name='+encodeURIComponent('当前位置')+'&callnative=0&src=doubao&coordinate=gaode';
  if(a2) a2.href='https://map.baidu.com/mobile/webapp/index/index?traffic=1&lat='+lat.toFixed(4)+'&lng='+lon.toFixed(4);
  window.__envH=[seg.textContent];
  envPaint();
}

/* 实时天气 + 出行建议（Open-Meteo，免密钥） */
const WMO={0:'晴',1:'晴间多云',2:'多云',3:'阴',45:'雾',48:'雾凇',51:'毛毛雨',53:'毛毛雨',55:'毛毛雨',
 56:'冻毛毛雨',57:'冻毛毛雨',61:'小雨',63:'中雨',65:'大雨',66:'冻雨',67:'冻雨',
 71:'小雪',73:'中雪',75:'大雪',77:'雪粒',80:'阵雨',81:'阵雨',82:'强阵雨',
 85:'阵雪',86:'强阵雪',95:'雷阵雨',96:'雷阵雨伴冰雹',99:'强雷雨伴冰雹'};
/* 天气码→符号（时辰卡逐时显示用） */
const WMO_ICON={0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌦️',
 56:'🌧️',57:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',66:'🌧️',67:'🌧️',71:'🌨️',73:'🌨️',75:'❄️',77:'🌨️',
 80:'🌦️',81:'🌧️',82:'⛈️',85:'🌨️',86:'🌨️',95:'⛈️',96:'⛈️',99:'⛈️'};
let __wxKey='', __wxTimer=null, __wxLast=0;
function wxSuggest(t,code,wind,pr){
  const tt=t==null?null:t, tips=[];
  const rainy=(code>=51&&code<=67)||(code>=80&&code<=82)||code>=95;
  const snowy=(code>=71&&code<=77)||(code>=85&&code<=86);
  const foggy=(code===45||code===48);
  if(tt!=null){
    if(tt<=5) tips.push('严寒，注意防寒保暖，老人小孩少出门');
    else if(tt<=12) tips.push('偏冷，加件外套');
    else if(tt<=20) tips.push('温度适宜，出行舒适');
    else if(tt<=28) tips.push('温暖，注意防晒补水');
    else tips.push('炎热，避开午间高温时段');
  }
  if(code===95||code===96||code===99) tips.push('有雷雨，不宜远行，避开水边与高地');
  else if(rainy) tips.push('有雨，带伞、路滑慢行');
  else if(snowy) tips.push('有雪，注意防滑保暖');
  else if(foggy) tips.push('有雾，能见度低，驾车减速');
  if(pr!=null&&pr>=3) tips.push('降水明显，不宜长途');
  if(wind!=null&&wind>=6) tips.push('风大，注意防风');
  if(!tips.length) tips.push('天气平稳，宜出行');
  return tips.join('；');
}
try{
  const wc=JSON.parse(localStorage.getItem('wxDaily')||'null');
  
}catch(e){}
function wxRender(){markStoredWeather();}


/* 指南针（24 山） */
const SHAN24=['子','癸','丑','艮','寅','甲','卯','乙','辰','巽','巳','丙','午','丁','未','坤','申','庚','酉','辛','戌','乾','亥','壬'];
const CARD24=new Set([0,6,12,18]);   /* 子午卯酉：正四向 */
const WEI24=new Set([3,9,15,21]);    /* 艮巽坤乾：四维 */
let __shanEls=[];
function buildRing(){
  const ring=$('#cmpRing'); if(!ring||__shanEls.length) return;
  const R=32.5;
  SHAN24.forEach((ch,k)=>{
    const sp=el('span','shan24'+(CARD24.has(k)?' card':'')+(WEI24.has(k)?' wei':''));
    sp.textContent=ch; ring.append(sp); __shanEls.push(sp);
  });
  layoutRing(0);
}
/* 24 山随方位转动，字始终正立可读 */
function layoutRing(deg){
  __shanEls.forEach((sp,k)=>{
    const th=k*15-deg;
    sp.style.transform='rotate('+th+'deg) translateY(-32.5px) rotate('+(-th)+'deg)';
  });
}
buildRing();
const CMP_NAMES=['北','东北','东','东南','南','西南','西','西北'];
let cmpHeading=null, cmpOn=false;
function cmpPaint(deg){
 const nd=$('#cmpNeedle'), tx=$('#cmpTxt'); if(!nd) return;
 nd.style.transform='rotate('+(-deg)+'deg)';
 layoutRing(deg);
 const k=Math.round(((deg%360)+360)%360/45)%8;
 tx.textContent=CMP_NAMES[k]+' '+Math.round(((deg%360)+360)%360)+'°';
}
function cmpHandler(e){
 let h=null;
 if(typeof e.webkitCompassHeading==='number'&&!isNaN(e.webkitCompassHeading)) h=e.webkitCompassHeading;
 else if(typeof e.alpha==='number'){ h=360-e.alpha; if(h<0)h+=360; }
 if(h==null) return;
 cmpHeading=h; cmpPaint(h);
}
function cmpStart(){
 const C=window.DeviceOrientationEvent;
 if(!C){ $('#cmpTxt').textContent='无感应器'; return; }
 const need=typeof C.requestPermission==='function';
 const go=()=>{ if(cmpOn) return; cmpOn=true;
   window.addEventListener('deviceorientationabsolute',cmpHandler,true);
   window.addEventListener('deviceorientation',cmpHandler,true);
   setTimeout(()=>{ if(cmpHeading==null) $('#cmpTxt').textContent='请转动手机'; },1500);
 };
 if(need) C.requestPermission().then(r=>{ if(r==='granted') go(); else $('#cmpTxt').textContent='未授权'; }).catch(()=>{$('#cmpTxt').textContent='未授权';});
 else go();
}
document.addEventListener('DOMContentLoaded',()=>{
 const box=$('#compass'); if(!box) return;
 box.onclick=()=>{ if(!cmpOn) cmpStart(); else if(cmpHeading!=null) cmpPaint(cmpHeading); };
 
});
dailyQuote();
{const b=document.getElementById('dqSpk'); if(b) b.onclick=e=>{e.stopPropagation();speakQuote();};}
setInterval(()=>{dailyQuote();},5*60*1000);
/* ---- 语音唤醒：喊「小择小择」即应答 ---- */
let __rec=null, __wakeOn=false, __awake=false, __awakeUntil=0, __lastWakeHit=0, __wakeErr='';
function __awawkeUntilGuard(){ return Date.now()<__awakeUntil; }
function say(txt){if(window.NativeBook){if(txt)NativeBook.speak(String(txt));return;}
  const S=window.speechSynthesis; if(!S||!txt) return;
  const u=new SpeechSynthesisUtterance(txt);
  u.lang='zh-CN'; u.rate=1.05;
  const vs=S.getVoices().filter(v=>/zh|Chinese/i.test(v.lang+v.name)); if(vs.length)u.voice=vs[0];
  S.cancel(); S.speak(u);
}
function todaySummary(){
  const n=new Date(), ds=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');
  const i=byDate[ds]; if(i==null) return '今天不在通书范围内';
  const d=DATA[i];
  return '今天是'+ds+'，农历'+d[3]+'，'+d[14]+'日，'+d[5]+'，'+(d[1]+'年'+d[2]+'生肖')+'，宜'+String(d[16]).split(' ').slice(0,4).join('、')+'，忌'+String(d[17]).split(' ').slice(0,4).join('、')+'。';
}
/* ================= 小择 · 语音总控（全程序语音操作） ================= */
const XZ_VIEW_NAME={huang:'黄历版式',day:'查某一天',cal:'月历一览',ershan:'二十四山',xianming:'仙命配山',eventday:'择吉',hourke:'时辰八刻',jieqi:'二十四节气',ninghe:'宁和择日',wutu:'乌兔太阳',qimen:'奇门择日',donggong:'董公择日',gjshen:'每月吉凶神',yangong:'杨公忌日',chuxingfang:'出行方位',shensha:'四大神煞',music:'古典音乐'};
const XZ_VIEW_WORDS=[
 ['donggong',['董公']],
 ['qimen',['奇门']],
 ['wutu',['乌兔']],
 ['ninghe',['宁和']],
 ['ershan',['二十四山','罗盘山向','山向']],
 ['xianming',['仙命']],
 ['hourke',['时辰八刻','八刻']],
 ['jieqi',['二十四节气','节气']],
 ['yangong',['杨公忌']],
 ['chuxingfang',['出行方位']],
 ['shensha',['四大神煞','神煞页','神煞表']],
 ['gjshen',['每月吉凶神','吉凶神']],
 ['cal',['月历','日历']],
 ['day',['查某一天','查一天','某一天','单日页']],
 ['huang',['黄历','通书首页','首页']],
 ['music',['古典音乐','音乐页']],
 ['eventday',['择吉','择日','选日子','找吉日']]
];
const XZ_ITEMS=[
 ['anzang',['安葬','下葬','葬事','出殡']],
 ['potu',['破土']],
 ['ruzhai_proxy',['']],
 ['ruzhi',['入宅','搬家','乔迁','移居','移徙','入伙','归火','搬新房']],
 ['anchuang',['安床','铺床']],
 ['kaiye',['开业','开张','开市','开门做生意']],
 ['liquan',['立券','签约','签合同','交易']],
 ['ruxue',['入学','拜师','上学']],
 ['chuxingqc',['出行求财','求财','出门做生意']],
 ['chuxing',['出行','出门','远行']],
 ['qiufu',['祈福','求福','还愿','祭祀']],
 ['shangguan',['上官','赴任','上任','入职','面试']],
 ['xiuchufang',['修厨','厨房']],
 ['shuzao',['竖造','建房','起屋','修造','上梁']],
 ['dongtu',['动土','挖基','起基','装修动工']],
 ['gouche',['购车','提车','买车']],
 ['dinghun',['订婚','订盟','纳采']]
];
function xzGo(v){
  const tab=document.querySelector('.tab[data-v="'+v+'"]');
  if(tab){ tab.click(); return; }
  if(typeof switchView==='function') switchView(v);
}
function xzBubble(q,a){
  let p=document.getElementById('xzPanel');
  if(!p){ p=document.createElement('div'); p.id='xzPanel'; document.body.appendChild(p); }
  const esc=s=>String(s==null?'':s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  if(q){ p.innerHTML=''; } /* 每次新指令只留当前一问一答 */
  if(q){ const d=document.createElement('div'); d.className='xz-msg xz-q'; d.textContent=q; p.appendChild(d); }
  if(a){ const d=document.createElement('div'); d.className='xz-msg xz-a'; d.innerHTML='<b>小择：</b>'+esc(a); p.appendChild(d); }
  while(p.children.length>2) p.removeChild(p.firstChild);
  clearTimeout(window.__xzTimer);
  window.__xzTimer=setTimeout(()=>{ p.innerHTML=''; },15000);
}
function xzAnswer(txt){ xzBubble('',txt); say(txt); }
function xzScrollTo(el){
  setTimeout(()=>{
    const t=(typeof el==='string')?document.getElementById(el):el;
    if(!t) return;
    try{ t.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){ try{ t.scrollIntoView(); }catch(e2){} }
  },160);
}
/* --- 中文数字 / 日期解析 --- */
const XZ_CN={'零':0,'〇':0,'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'正':1,'冬':11,'腊':12};
function xzNum(t){
  t=String(t==null?'':t).trim();
  if(/^\d+$/.test(t)) return Number(t);
  if(XZ_CN[t]!=null) return XZ_CN[t];
  if(t==='十') return 10;
  let m=t.match(/^十([一二三四五六七八九])$/); if(m) return 10+XZ_CN[m[1]];
  m=t.match(/^([一二三四五六七八九])十([一二三四五六七八九])?$/); if(m) return XZ_CN[m[1]]*10+(m[2]?XZ_CN[m[2]]:0);
  m=t.match(/^([一二三四五六七八九])$/); if(m) return XZ_CN[m[1]];
  return NaN;
}
function xzLunarDay(t){
  t=String(t||'');
  if(/^\d+$/.test(t)) return Number(t);
  if(t==='初十') return 10;
  if(t==='二十') return 20;
  if(t==='三十') return 30;
  let m=t.match(/^初([一二三四五六七八九十])$/); if(m) return XZ_CN[m[1]]||10;
  m=t.match(/^十([一二三四五六七八九])$/); if(m) return 10+XZ_CN[m[1]];
  m=t.match(/^廿([一二三四五六七八九十])$/); if(m) return 20+(XZ_CN[m[1]]||10);
  return xzNum(t);
}
function xzP2(n){ return String(n).padStart(2,'0'); }
function xzTodayStr(){ const n=new Date(); return n.getFullYear()+'-'+xzP2(n.getMonth()+1)+'-'+xzP2(n.getDate()); }
function xzFmtYMD(y,m,d){
  if(!(y>=2026&&y<=2100)||!(m>=1&&m<=12)||!(d>=1&&d<=31)) return null;
  const ds=y+'-'+xzP2(m)+'-'+xzP2(d);
  return byDate[ds]!=null?ds:null;
}
function xzLunarToSolar(y,lm,ld){
  for(let i=0;i<DATA.length;i++){
    const d=DATA[i];
    if(d[0].slice(0,4)!==String(y)) continue;
    if((evLunarMonth(d[3])||0)!==lm) continue;
    if(evLunarDayNum(d[3])!==ld) continue;
    return d[0];
  }
  return null;
}
function xzDateStr(s){
  const n=new Date(), base=new Date(n.getFullYear(),n.getMonth(),n.getDate());
  const rel=[['大后天',3],['大前天',-3],['后天',2],['明天',1],['明日',1],['今天',0],['今日',0],['昨天',-1],['昨日',-1],['前天',-2]];
  for(const kv of rel){
    if(s.indexOf(kv[0])>-1){ const b=new Date(base); b.setDate(b.getDate()+kv[1]); return b.getFullYear()+'-'+xzP2(b.getMonth()+1)+'-'+xzP2(b.getDate()); }
  }
  let m=s.match(/(20\d{2})年(\d{1,2})月(\d{1,2})[日号]?/);
  if(m) return xzFmtYMD(+m[1],+m[2],+m[3]);
  m=s.match(/(20\d{2})年(?:农历|阴历|旧历)?([正冬腊一二三四五六七八九十]{1,3})月([初廿一二三四五六七八九十]{1,3})[日号]?/);
  if(m){ const r=xzLunarToSolar(+m[1],xzNum(m[2]),xzLunarDay(m[3])); if(r) return r; }
  m=s.match(/(?:农历|阴历|旧历)([正冬腊一二三四五六七八九十]{1,3})月([初廿一二三四五六七八九十]{1,3})/);
  if(m){
    const y=n.getFullYear(), lm=xzNum(m[1]), ld=xzLunarDay(m[2]);
    const r=xzLunarToSolar(y,lm,ld)||xzLunarToSolar(y+1,lm,ld); if(r) return r;
  }
  m=s.match(/(\d{1,2})月(\d{1,2})[日号]/);
  if(m){
    const y=n.getFullYear();
    let r=xzFmtYMD(y,+m[1],+m[2]);
    if(!r||r<xzTodayStr()) r=xzFmtYMD(y+1,+m[1],+m[2])||r;
    return r;
  }
  return null;
}
function xzQueryYear(s,def){
  let y=null;
  const m=s.match(/(20\d{2})/); if(m) y=+m[1];
  if(y==null){
    const now=new Date().getFullYear();
    if(/明年|下一年/.test(s)) y=now+1;
    else if(/后年/.test(s)) y=now+2;
    else y=def!=null?def:now;
  }
  if(y<2026) y=2026; if(y>2100) y=2100;
  return y;
}
function xzMonthIn(s){
  let m=s.match(/(\d{1,2})月份?/);
  if(m){ const v=+m[1]; if(v>=1&&v<=12) return v; }
  m=s.match(/([正冬腊一二三四五六七八九十]{1,3})月份?/);
  if(m){ const v=xzNum(m[1]); if(v>=1&&v<=12) return v; }
  return null;
}
function xzBirthYear(s,words){
  for(const w of words){
    const i=s.indexOf(w); if(i<0) continue;
    const seg=s.slice(i,i+14);
    const m=seg.match(/(19\d{2}|20\d{2})/);
    if(m){ const y=+m[1]; if(y>=1900&&y<=2043) return y; }
  }
  return null;
}
function xzCNDate(ds){
  const m=+ds.slice(5,7), d=+ds.slice(8,10);
  return (m)+'月'+(d)+'日';
}
/* --- 各功能 --- */
function xzQueryDay(s){
  const ds=xzDateStr(s)||xzTodayStr();
  const i=byDate[ds];
  if(i==null){ xzAnswer('这一天不在通书范围内，本册只有2026年到2100年。'); return; }
  const d=DATA[i];
  hlDate=ds; hlY=+ds.slice(0,4); hlM=+ds.slice(5,7);
  const hy=document.getElementById('hlY'), hm=document.getElementById('hlM');
  if(hy) hy.value=String(hlY); if(hm) hm.value=String(hlM);
  xzGo('huang');
  try{ renderHuang(ds); }catch(e){}
  try{ if(typeof drawHuangCal==='function') drawHuangCal(); }catch(e){}
  const tg=Number(d[20]), dz=Number(d[19]);
  const c=chongDetail(tg,dz), ps=chongPillars(tg,dz);
  const yi=String(d[16]||'').split(/[\s、]+/).filter(Boolean).slice(0,4).join('、');
  const ji=String(d[17]||'').split(/[\s、]+/).filter(Boolean).slice(0,4).join('、');
  let txt=ds+'，农历'+d[3]+'，'+d[14]+'日，'+(/日$/.test(String(d[5]))?d[5]:d[5]+'日')+'。日冲'+c.zheng.split('（')[0]+'，冲柱'+ps.map(o=>o.gz).join('、')+'，属'+ZOO[c.zn]+'年生人不宜大事。';
  txt+='宜'+(yi||'无')+'，忌'+(ji||'无')+'。';
  try{
    const o=gjHourInfo(evDayInfo(ds));
    if(o){ const b=o.rows.filter(r=>r.hits.length).slice(0,3); if(b.length) txt+='成格时辰：'+b.map(r=>r.hgz+'时'+r.hits[0]).join('，')+'。'; }
  }catch(e){}
  xzAnswer(txt);
  try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){}
}
function xzMarriage(s){
  const nvY=xzBirthYear(s,['女命','女方','新娘','坤造','女家']);
  const nanY=xzBirthYear(s,['男命','男方','新郎','乾造','男家']);
  const s2=s.replace(/(女命|男方|女方|男命|新娘|新郎|坤造|乾造)([^0-9]{0,4})(19\d{2}|20\d{2})/g,'$1');
  const y=xzQueryYear(s2,(new Date()).getFullYear()+1);
  const lm=xzMonthIn(s2);
  xzGo('eventday');
  evCurrent='jiaqu'; evRenderCats(); evMode='day'; evSyncModes();
  const ds=xzFmtYMD(y,lm||6,1)||xzFmtYMD(y,6,1)||xzTodayStr();
  const ed=document.getElementById('evDate'); if(ed) ed.value=ds;
  if(nvY) hjSetBirth('nv',nvY);
  if(nanY) hjSetBirth('nan',nanY);
  try{ evSyncDate(); }catch(e){}
  hjYearSet(y); try{ hjScan(); }catch(e){}
  const todayS=xzTodayStr();
  const hits=[];
  HJSRC().forEach(d=>{
    if(d[0].slice(0,4)!==String(y)) return;
    if(d[0]<todayS) return;
    let o; try{ o=hjScoreDay(d); }catch(e){ return; }
    if(!o) return;
    if(o.bad&&o.bad.length) return;
    if(lm&&(o.lm||0)!==lm) return;
    hits.push(Object.assign({date:d[0]},o));
  });
  hits.sort((a,b)=>(a.date<b.date?-1:a.date>b.date?1:0));
  const nv=__hj.nv||'', nan=__hj.nan||'';
  let head=(nv?'女命'+nv+'（'+ZHI_ZOO[nv]+'）':'女命未填')+'，'+y+'年'+(lm?(['正','二','三','四','五','六','七','八','九','十','冬','腊'][lm-1]+'月'):'')+'嫁娶吉日，筛出'+hits.length+'天。';
  if(hits.length){
    head+='先说前三个：'+hits.slice(0,3).map(o=>xzCNDate(o.date)+o.gz+'日'+(o.why&&o.why.length?'（'+o.why.slice(0,2).join('·')+'）':'')).join('；')+'。';
  }else{
    head+='这一年这个范围里没有合格的日子，可以换年份或换月份。';
  }
  head+='全部已列在下方。';
  xzAnswer(head);
  xzScrollTo('hjAutoOut');
}
function xzLiyue(s){
  const nvY=xzBirthYear(s,['女命','女方','新娘','坤造']);
  if(nvY) hjSetBirth('nv',nvY);
  const nv=__hj.nv||'子';
  const hm=HJ_MONTH[nv]||[];
  if(!hm.length){ xzAnswer('还没有女命地支，先说女命出生年份。'); return; }
  const names=['正','二','三','四','五','六','七','八','九','十','冬','腊'];
  xzAnswer('女命'+nv+'（属'+ZHI_ZOO[nv]+'），大利月是'+names[hm[0]-1]+'月和'+names[hm[1]-1]+'月，小利月是'+names[hm[2]-1]+'月和'+names[hm[3]-1]+'月。其余月份妨翁姑、妨父母、妨夫、妨自身，民俗不用。');
}
function xzItem(key,s){
  const y=xzQueryYear(s);
  const lm=xzMonthIn(s);
  xzGo('eventday');
  evCurrent=key; evRenderCats(); evMode='month'; evSyncModes();
  const ys=document.getElementById('evYear'); if(ys) ys.value=String(y);
  const ms=document.getElementById('evMonthR'); if(ms) ms.value=lm?String(lm):'all';
  const rs=document.getElementById('evRate'); if(rs) rs.value='all';
  evRender();
  const res=document.getElementById('evResult');
  const cnt=(res.textContent.match(/命中\s*(\d+)\s*天/)||[])[1];
  const rows=[].slice.call(res.querySelectorAll('.ev-row')).slice(0,5).map(r=>r.dataset.d);
  const label=(evRule(key)||{}).label||key;
  let txt=y+'年'+(lm?lm+'月':'')+label+'吉日，命中'+(cnt||0)+'天。';
  if(rows.length) txt+='前几个是：'+rows.map(xzCNDate).join('、')+'。';
  else txt+='这个范围没有命中的日子，换个年份或月份试试。';
  txt+='详细表已经列在下面。';
  xzAnswer(txt);
  xzScrollTo('evResult');
}
function xzHours(s){
  const ds=xzDateStr(s)||xzTodayStr();
  const i=byDate[ds];
  if(i==null){ xzAnswer('这一天不在通书范围内。'); return; }
  xzGo('hourke');
  let txt=ds+'，';
  try{
    const info=evDayInfo(ds), o=gjHourInfo(info);
    txt+=info.gz+'日。';
    if(o){
      const good=o.rows.filter(r=>GJ_SHEN_GOOD.indexOf(r.shen)>-1||r.hits.length);
      if(good.length) txt+='吉时：'+good.slice(0,6).map(r=>r.hgz+'时'+(r.hits[0]||r.shen)).join('，')+'。';
      else txt+='这天十二时辰都不成格，按黄道十二神取青龙明堂金匮天德玉堂司命六个时辰为吉。';
      if(o.dayHits&&o.dayHits.length) txt+='日柱成格：'+o.dayHits.slice(0,3).join('、')+'。';
    }
  }catch(e){ txt+='时辰数据没取到。'; }
  xzAnswer(txt);
  xzScrollTo('hkCards');
}
function xzMatchView(s){
  for(const row of XZ_VIEW_WORDS){
    if(row[1].some(k=>s.indexOf(k)>-1)) return row[0];
  }
  return null;
}
function xzMatchItem(s){
  for(const row of XZ_ITEMS){
    if(row[0]==='ruzhai_proxy') continue;
    if(row[1].some(k=>k&&s.indexOf(k)>-1)) return row[0];
  }
  return null;
}

function handleCommand(t){
  if(!t) return;
  const s=String(t).replace(/\s/g,'').replace(/小择|小泽|小则|晓择|小哲|小宅|xiaoze/gi,'');
  if(!s) return;
  xzBubble(s,'');
  /* 本月安葬吉日 */
  if(/安葬|下葬|葬/.test(s)&&/本月|这月|当月|这个月/.test(s)){
    switchView('cal'); drawCal();
    const arr=[]; const mp=String(calM).padStart(2,'0'), days=new Date(calY,calM,0).getDate();
    for(let n=1;n<=days;n++){const ds=calY+'-'+mp+'-'+String(n).padStart(2,'0'); if(byDate[ds]==null)continue; const gz=dayGZ(ds), lv=burLevel(gz); if(lv&&(lv==='大吉'||lv==='吉')) arr.push(n+'日（'+gz+'·'+lv+'）');}
    xzAnswer(calY+'年'+calM+'月安葬可用日：'+(arr.length?arr.join('、'):'本月无大吉/吉日')+'。民俗古诀仅供参考。');
    return;
  }
  /* 名人诞辰 */
  if(/名人|诞辰|出生|生日/.test(s)&&/今天|历史|哪|谁/.test(s)){
    const _t=todayMD(); hlDate=_t; hlY=+_t.slice(0,4); hlM=+_t.slice(5,7);
    if($('#hlY')) $('#hlY').value=hlY; if($('#hlM')) $('#hlM').value=hlM;
    drawHuangCal(); renderHuang(_t); switchView('huang');
    const now=new Date(), md=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    const l=(typeof BORNMAP!=='undefined'&&BORNMAP[md])||[];
    if(l.length) xzAnswer('今天 '+(now.getMonth()+1)+' 月 '+now.getDate()+' 日诞生的名人有：'+l.map(x=>x[1]+'（'+x[0]+'年，'+x[2]+'）').join('；')+'。');
    else xzAnswer('今天的名人诞辰暂未收录。');
    return;
  }
  /* 历史上的今天 */
  if(/历史上的今天|今天发生|历史事件|那年今天/.test(s)){
    const _t=todayMD(); hlDate=_t; hlY=+_t.slice(0,4); hlM=+_t.slice(5,7);
    if($('#hlY')) $('#hlY').value=hlY; if($('#hlM')) $('#hlM').value=hlM;
    drawHuangCal(); renderHuang(_t); switchView('huang');
    const now=new Date(), md=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    const l=(typeof HISTMAP!=='undefined'&&HISTMAP[md])||[];
    if(l.length){ xzAnswer('今天 '+(now.getMonth()+1)+' 月 '+now.getDate()+' 日：'+l.map(x=>x[0]+'年'+x[1]).join('；')+'。'); }
    else xzAnswer('今天 '+(now.getMonth()+1)+' 月 '+now.getDate()+' 日暂未收录条目。');
    return;
  }
  /* 控制类 */
  if(/关(闭)?(语音|麦克风|识别)|别听了|停止监听|闭麦/.test(s)){
    if(__wakeOn){ try{startWake();}catch(e){} }
    xzAnswer('语音已经关了，点麦克风可以再开。'); return;
  }
  if(/帮助|你会什么|能做什么|怎么用|有什么功能/.test(s)){
    xzAnswer('我会的：查今天日子、查某月某日、查结婚吉日、查搬家吉日、查开业吉日、查安葬吉日、查时辰吉时、查大利月小利月、打开董公择日、打开二十四山、打开各个页面、放音乐、听新闻、报天气。'); return;
  }
  /* 娱乐与信息类 */
  if(/音乐|古琴|琴声|曲子|听曲|放歌|来点曲/.test(s)){
    if(/关|停|别|不要|暂停|安静/.test(s)){
      if(__muOn){ muToggle(); }
      xzAnswer('音乐已关。'); return;
    }
    xzGo('music');if(!MU_TRACKS.length){toast('请先选择本地音乐文件');return;}
    if(!MU_TRACKS.length){toast('请先选择本地音乐文件');return;}if(!__muOn) muToggle();
    xzAnswer('好，放'+MU_TRACKS[__muIdx].n+'，'+MU_TRACKS[__muIdx].s+'。'); return;
  }
  if(/新闻/.test(s)){if(!window.__newsText){xzBubble('','暂无新闻缓存。可在环境信息中手动更新。');return;}speakNews(); xzBubble('','正在读新闻。'); return; }
  if(/名句|格言|经典/.test(s)){ speakQuote(); xzBubble('','已读今日名句。'); return; }
  if(/天气|气温|空气|空气质量/.test(s)){
    const w=document.getElementById('wxBar');
    xzAnswer(w?w.textContent.replace(/●.*?　/,'').slice(0,120):'天气还没取到。'); return;
  }
  if(/罗盘|航向|指北/.test(s)){
    xzAnswer(document.getElementById('cmpTxt')?('当前航向'+document.getElementById('cmpTxt').textContent):'罗盘还没感应到。'); return;
  }
  /* 择日类：先嫁娶，再其他事项 */
  if(/利月|大利月|小利月/.test(s)&&!/结婚|嫁娶|吉日/.test(s)){ xzLiyue(s); return; }
  if(/结婚|嫁娶|娶亲|办喜事|婚礼|办酒/.test(s)){ xzMarriage(s); return; }
  const item=xzMatchItem(s);
  if(item){ xzItem(item,s); return; }
  if(/时辰|吉时|几点.*好|哪个时间/.test(s)){ xzHours(s); return; }
  /* 查具体日子 */
  if(/今天|今日|明天|明日|后天|昨天|前天|\d{1,2}月\d{1,2}|20\d{2}年|查.*日|看.*日|日子/.test(s)){ xzQueryDay(s); return; }
  /* 打开页签 */
  const v=xzMatchView(s);
  if(v){ xzGo(v); xzAnswer('已打开'+XZ_VIEW_NAME[v]+'。'); return; }
  xzAnswer('这句我没听懂。你可以说：查今天日子、查结婚吉日、查搬家吉日、查时辰、打开董公择日。');
}
function wakeTip(msg){ const b=document.getElementById('wakeBtn'); if(b) b.title=msg; console.log('[wake]',msg); }
function wakeStatus(txt,on){ const b=document.getElementById('wakeBtn'); if(b){ b.textContent=txt; b.classList.toggle('on',!!on); } }
/* 输入法语音入口：App/微信内置浏览器不支持 SpeechRecognition 时，用键盘自带🎤说指令 */
const isMobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(('ontouchstart' in window)&&navigator.maxTouchPoints>1);
function wakeToast(msg){ if(typeof toast==='function'){ try{toast(msg);return;}catch(e){} } wakeTip(msg); }
function openCmdBar(){
  let bar=document.getElementById('cmdBar');
  if(!bar){
    bar=document.createElement('div'); bar.id='cmdBar';
    bar.innerHTML='<div id="cmdChips"></div>'+
      '<div class="cb-row"><input id="cmdIn" autocomplete="off" placeholder="点键盘🎤说，或直接打字">'+
      '<span class="cb-go" id="cmdGo">发送</span><span class="cb-x" id="cmdX">✕</span></div>';
    document.body.appendChild(bar);
    const chips=[['今天日子','查今天日子'],['明天','查明天'],['结婚吉日','查结婚吉日'],['搬家','查搬家吉日'],['开业','查开业吉日'],['安葬','查安葬吉日'],['订盟','查订婚吉日'],['安床','查安床吉日'],['吉时','查时辰'],['大利月','大利月'],['音乐','放音乐'],['新闻','听新闻']];
    const box=bar.querySelector('#cmdChips');
    box.innerHTML=chips.map(c=>'<span class="cb-chip" data-c="'+c[1]+'">'+c[0]+'</span>').join('');
    box.querySelectorAll('.cb-chip').forEach(el=>el.onclick=()=>{ bar.classList.remove('show'); document.body.classList.remove('cmd-open'); handleCommand(el.dataset.c); });
    const inp=bar.querySelector('#cmdIn');
    const send=()=>{ const t=inp.value.trim(); if(!t) return; inp.value=''; bar.classList.remove('show'); document.body.classList.remove('cmd-open'); handleCommand(t); };
    inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); send(); } });
    bar.querySelector('#cmdGo').onclick=send;
    bar.querySelector('#cmdX').onclick=()=>{ bar.classList.remove('show'); document.body.classList.remove('cmd-open'); };
  }
  bar.classList.add('show'); document.body.classList.add('cmd-open');
  setTimeout(()=>{ try{ bar.querySelector('#cmdIn').focus(); }catch(e){} },60);
}
function startWake(){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!R){
    wakeStatus('🎤 语音输入');
    wakeToast('此浏览器不支持语音唤醒，已改成输入法语音：下方输入框点一下，按住键盘上的🎤说“黄历”即可');
    openCmdBar(); return;
  }
  if(__wakeOn){ __wakeOn=false; try{__rec.onend=null;__rec.stop();}catch(e){}; wakeStatus('🎤 小择'); return; }
  __rec=new R(); __rec.lang='zh-CN'; __rec.continuous=true; __rec.interimResults=true; __rec.maxAlternatives=1;
  __lastWakeHit=Date.now(); __wakeErr='';
  __rec.onresult=e=>{
    __lastWakeHit=Date.now();
    let txt='', finalTxt='';
    for(let i=e.resultIndex;i<e.results.length;i++){
      const r=e.results[i];
      txt+=r[0].transcript;
      if(r.isFinal) finalTxt+=r[0].transcript;
    }
    const strip=t=>t.replace(/[\s，。,.！!？?、]/g,'');
    const clean=strip(txt);
    const finalClean=strip(finalTxt||txt);
    const hasWake=/小择|小泽|小则|xiaoze|晓择|小哲|小宅/.test(clean);
    const bare=clean.replace(/小择|小泽|小则|晓择|xiaoze|小哲|小宅/g,'');
    const bareFinal=finalClean.replace(/小择|小泽|小则|晓择|xiaoze|小哲|小宅/g,'');
    if(hasWake){
      /* 一句里既喊了唤醒词又带了指令：先听清（final）再执行 */
      if(finalTxt&&bareFinal.length>=2){
        __awake=false; __awakeUntil=0; wakeStatus('🎤 正在听',true);
        handleCommand(bareFinal); return;
      }
      if(!finalTxt) return;           /* 中间结果先等，避免重复执行 */
      if(bare.length>=2){ __awake=false; __awakeUntil=0; handleCommand(bare); return; }
      /* 只喊了唤醒词 */
      if(Date.now()<__awakeUntil) return;
      __awakeUntil=Date.now()+10000; __awake=true;
      say('我在，请讲。'); wakeStatus('🎤 聆听中',true);
      return;
    }
    if(__awake&&Date.now()<__awakeUntil&&finalTxt){
      const cmd=finalClean;
      if(cmd.length>=2){ __awake=false; wakeStatus('🎤 正在听',true); handleCommand(cmd); }
    }
  };
  __rec.onstart=()=>{ __lastWakeHit=Date.now(); };
  __rec.onend=()=>{ if(__wakeOn){ setTimeout(()=>{ if(__wakeOn){ try{__rec.start();}catch(e){ __wakeOn=false; wakeStatus('🎤 小择'); } } },600); } };
  __rec.onerror=ev=>{
    const er=(ev&&ev.error)||'';
    __wakeErr=er;
    if(er==='not-allowed'||er==='service-not-allowed'){
      __wakeOn=false; wakeStatus('🎤 未授权');
      wakeToast('麦克风被拒或系统语音服务不可用：请允许麦克风权限；若仍不行，改用输入法语音（点按钮会弹出输入框）');
      openCmdBar();
    } else if(er==='network'){
      wakeToast('语音识别需联网，本次离线；可改用键盘🎤或直接打字');
    } else if(er==='audio-capture'){
      __wakeOn=false; wakeStatus('🎤 无麦克风');
      wakeToast('没读到麦克风：检查是否被其他 App 占用，或改用输入法语音');
      openCmdBar();
    } else if(er==='language-not-supported'||er==='bad-grammar'){
      __wakeOn=false; wakeStatus('🎤 不支持中文'); wakeToast('本机语音引擎不支持中文识别，改用输入法语音'); openCmdBar();
    }
  };
  try{ __rec.start(); __wakeOn=true; wakeStatus('🎤 正在听',true); wakeTip('已开启，喊「小择」即可唤醒'); }
  catch(err){ __wakeOn=false; wakeStatus('🎤 重试'); wakeToast('启动失败：'+err.message+'；改用输入法语音'); openCmdBar(); }
  /* 看门狗：10 秒没任何识别回调，判定该环境语音不可用，自动切输入法语音 */
  setTimeout(()=>{
    if(__wakeOn && !__wakeErr && Date.now()-__lastWakeHit>9500){
      __wakeOn=false; try{__rec.onend=null;__rec.stop();}catch(e){}
      wakeStatus('🎤 语音输入');
      wakeToast('系统语音识别无响应，已切换为输入法语音：按住键盘🎤说“黄历”即可');
      openCmdBar();
    }
  },10000);
}
/* 无语音环境时的文字指令入口 */
function wakeTextCmd(){
  const t=prompt('输入指令（如：黄历 / 新闻 / 天气 / 方位 / 音乐）','黄历');
  if(t) handleCommand(t);
}
document.addEventListener('DOMContentLoaded',()=>{
  if(isMobile){ wakeStatus('🎤 说话'); wakeTip('点这里：快捷口令或键盘语音'); }
  if(!(window.SpeechRecognition||window.webkitSpeechRecognition)){ wakeStatus('🎤 说话'); wakeTip('本浏览器不支持语音唤醒，点此用快捷口令或键盘语音'); }
  const b=document.getElementById('wakeBtn'); if(b) b.onclick=e=>{
    e.stopPropagation();
    if(e.shiftKey||e.altKey){ wakeTextCmd(); return; }
    if(isMobile){ wakeStatus('🎤 说话'); wakeToast('点下面的快捷口令，或点输入框、按键盘🎤说话'); openCmdBar(); return; }
    startWake();
  };
  if(b) b.oncontextmenu=e=>{e.preventDefault(); wakeTextCmd();};
  const nb=document.getElementById('newsBar'), nt=nb&&nb.querySelector('.news-t');
  if(nb){
    if(localStorage.getItem('zeri_newsOpen')==='1') nb.classList.remove('coll');
    if(nt) nt.onclick=()=>{ nb.classList.toggle('coll');
      localStorage.setItem('zeri_newsOpen', nb.classList.contains('coll')?'0':'1'); };
  }
});

/* ---- 古典音乐：五声音阶实时合成 ---- */
let __muOn=false, __muIdx=0, __muLoop=true;
const MU_TRACKS=[];
    document.getElementById('musicFiles').addEventListener('change',e=>{
      const files=Array.from(e.target.files);if(!files.length)return;
      const audio=muAudioEl();audio.pause();audio.removeAttribute('src');
      for(const track of MU_TRACKS)URL.revokeObjectURL(track.u);
      MU_TRACKS.length=0;
      for(const f of files)MU_TRACKS.push({n:f.name,s:'本地音乐',d:'',u:URL.createObjectURL(f)});
      __muIdx=0;__muOn=false;muRenderList();muNowText();
    });
    function muAudioEl(){ return document.getElementById('muAudio'); }
function muFmt(t){ if(!isFinite(t)||t<0) t=0; const m=Math.floor(t/60), ss=Math.floor(t%60); return (m<10?'0':'')+m+':'+(ss<10?'0':'')+ss; }
function muRenderList(){
  const box=document.getElementById('muList'); if(!box) return;
  box.innerHTML=MU_TRACKS.map((t,i)=>
    '<div class="mu-item'+(i===__muIdx?' on':'')+'" data-i="'+i+'">'+
      '<span class="mu-no">'+(i+1)+'</span>'+
      '<span class="mu-t"><b>'+t.n.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</b><i>'+t.s+'</i></span>'+
      '<span class="mu-d">'+t.d+'</span>'+
      '<span class="mu-p">'+(i===__muIdx&&__muOn?'♪':'▶')+'</span>'+
    '</div>').join('');
  box.querySelectorAll('.mu-item').forEach(el=>{
    el.onclick=()=>{ const i=Number(el.dataset.i); muPlayIdx(i,i!==__muIdx||!__muOn); };
  });
}
function muNowText(){if(!MU_TRACKS.length)return;
  const t=MU_TRACKS[__muIdx]||MU_TRACKS[0];
  const n=document.getElementById('muNow');
  if(n) n.textContent=(__muOn?'正在播放：':'已选：')+t.n+'（'+t.s+'）';
}
function muPlayIdx(i,play){if(!MU_TRACKS.length){toast('请先选择本地音乐文件');return;}
  const a=muAudioEl(); if(!a) return;
  __muIdx=(i+MU_TRACKS.length)%MU_TRACKS.length;
  const t=MU_TRACKS[__muIdx];
  a.src=t.u;
  muRenderList(); muNowText(); muFloatSync();
  if(play){
    const p=a.play();
    if(p&&p.catch) p.catch(()=>{ __muOn=false; muRenderList(); muNowText(); muFloatSync(); if(typeof toast==='function') toast('无法播放选中的本地文件'); });
    __muOn=true;
  }
}
function muToggle(){if(!MU_TRACKS.length){toast('请先选择本地音乐文件');return;}
  const a=muAudioEl(), btn=document.getElementById('muPlay');
  if(!a) return;
  if(__muOn){ a.pause(); __muOn=false; if(btn) btn.textContent='▶ 播放'; muRenderList(); muNowText(); muFloatSync(); return; }
  if(!a.src) a.src=MU_TRACKS[__muIdx].u;
  const p=a.play();
  __muOn=true;
  if(btn) btn.textContent='⏸ 暂停';
  if(p&&p.catch) p.catch(()=>{ __muOn=false; if(btn) btn.textContent='▶ 播放'; if(typeof toast==='function') toast('浏览器拦了自动播放，请再点一次'); });
  muRenderList(); muNowText(); muFloatSync();
}
function muFloatSync(){
  const f=document.getElementById('muFloat'), nm=document.getElementById('mufName');
  if(!f||!nm) return;
  const inMusic=document.getElementById('v-music')&&document.getElementById('v-music').classList.contains('on');
  if(__muOn&&!inMusic){ nm.textContent='♪ '+MU_TRACKS[__muIdx].n+'（'+MU_TRACKS[__muIdx].s+'）'; f.classList.add('on'); }
  else{ f.classList.remove('on'); }
}
document.addEventListener('DOMContentLoaded',()=>{
  const a=muAudioEl();
  if(a){
    a.volume=0.75;
    a.addEventListener('ended',()=>{ if(__muLoop){ muPlayIdx(__muIdx+1,true); } else { __muOn=false; const b=document.getElementById('muPlay'); if(b) b.textContent='▶ 播放'; muRenderList(); muFloatSync(); } });
    a.addEventListener('timeupdate',()=>{
      const p=document.getElementById('muProg'), c=document.getElementById('muCur'), d=document.getElementById('muDur');
      if(a.duration){ if(p) p.style.width=(a.currentTime/a.duration*100)+'%'; }
      if(c) c.textContent=muFmt(a.currentTime);
      if(d) d.textContent=muFmt(a.duration);
    });
    a.addEventListener('play',()=>{ __muOn=true; const b=document.getElementById('muPlay'); if(b) b.textContent='⏸ 暂停'; muRenderList(); muNowText(); muFloatSync(); });
    a.addEventListener('pause',()=>{ const b=document.getElementById('muPlay'); if(b) b.textContent='▶ 播放'; muRenderList(); muNowText(); muFloatSync(); });
  }
  const b=document.getElementById('muPlay'); if(b) b.onclick=e=>{e.stopPropagation();muToggle();};
  const pv=document.getElementById('muPrev'); if(pv) pv.onclick=()=>muPlayIdx(__muIdx-1,true);
  const nx=document.getElementById('muNext'); if(nx) nx.onclick=()=>muPlayIdx(__muIdx+1,true);
  const vol=document.getElementById('muVol'); if(vol) vol.oninput=()=>{ const a2=muAudioEl(); if(a2) a2.volume=Number(vol.value)/100; };
  const bar=document.getElementById('muBar'); if(bar) bar.onclick=e=>{
    const a2=muAudioEl(); if(!a2||!a2.duration) return;
    const r=bar.getBoundingClientRect(); a2.currentTime=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*a2.duration;
  };
  const lt=document.getElementById('muLoopTag'); if(lt) lt.onclick=()=>{ __muLoop=!__muLoop; lt.textContent='循环：'+(__muLoop?'开':'关'); };
  muRenderList(); muNowText();
  const mf=document.getElementById('muFloat');
  if(mf){
    document.body.appendChild(mf);
    const nm=document.getElementById('mufName'); if(nm) nm.onclick=()=>{const t=document.querySelector('[data-v="music"]'); if(t) t.click();};
    const st=document.getElementById('mufStop'); if(st) st.onclick=e=>{e.stopPropagation(); if(__muOn) muToggle();};
    const vm=document.getElementById('v-music');
    if(vm) new MutationObserver(muFloatSync).observe(vm,{attributes:true,attributeFilter:['class']});
  }
});


/* 每日自动更新：未手动翻日子时，过零点自动切到当天 */
let __manualPick=false;
setInterval(()=>{
  const t=todayMD();
  if(t!==__autoDate){
    __autoDate=t;
    if(!__manualPick && typeof renderHuang==='function'){
      hlDate=t; hlY=+t.slice(0,4); hlM=+t.slice(5,7);
      if($('#hlY')) $('#hlY').value=hlY; if($('#hlM')) $('#hlM').value=hlM;
      drawHuangCal(); renderHuang(t);
      if(byDate[t]!=null){renderDay(t);if($('#v-cal').classList.contains('on'))drawCal();}
    }else{
      if(typeof histRender==='function') histRender(hlDate);
    }
  }
},60000);
document.addEventListener('click',e=>{
  if(e.target.closest('#hlCal,#hlM,#hlY,#cal,#prevM,#nextM')||e.target.closest('#jumpBtn')||e.target.closest('.tab[data-v="day"]')) __manualPick=true;
},true);

/* ================= 安葬择日 · 仙命定山 + 福主合参 ================= */
const ZG_SHAN24='子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'.split('');
const ZANG_TB={1:'乙卯 丁卯 辛卯 癸卯 丙午 戊午 壬午 乙酉 癸酉',2:'甲寅 丙寅 庚寅 壬寅 丁未 己未 癸未 甲申 丙申 壬申',
3:'甲子 丙子 庚子 壬子 乙酉 丁酉 辛酉 癸酉 甲午 丙午 庚午 壬午 乙卯 丁卯 辛卯 癸卯',
4:'甲午 庚午 戊午 乙丑 丁丑 辛丑 癸丑 庚子 辛酉 癸酉',5:'甲寅 丙寅 庚寅 甲申 丙申 庚申 壬申 戊申',
6:'甲寅 丙寅 庚寅 壬寅 乙卯 丁卯 辛卯 癸卯 甲申 丙申 庚申 壬申',
7:'丙子 壬子 丙辰 壬辰 乙卯 丁卯 辛卯 乙酉 丁酉 己酉 癸酉',
8:'甲寅 丙寅 戊寅 庚寅 壬寅 丁丑 癸丑 丙辰 壬辰 甲申 丙申 戊申 庚申 壬申',
9:'庚子 壬子 乙卯 丁卯 辛卯 癸卯 甲寅 丙寅 庚寅 壬寅 甲午 庚午 乙酉 丁酉',
10:'甲子 庚子 乙卯 丁卯 辛卯 癸卯 乙未 丁未 辛未 癸未 甲午 壬午',
11:'甲寅 丙寅 庚寅 甲辰 丙辰 壬辰 甲申 丙申 庚申 壬申',
12:'甲寅 丙寅 庚寅 壬寅 乙卯 丁卯 辛卯 甲午 丙午 庚午 壬午'};
ZANG_TB[1]=ZANG_TB[1]+' 甲寅 丙寅 庚寅 壬寅';   /* 正月原书页未收，按同月寅建通行补入 */
const ZANG_CJ='庚午 壬辰 甲辰 己巳 甲寅 丙辰 庚寅'.split(' ');
function zgMonNum(lun){const m=/^(正|二|三|四|五|六|七|八|九|十|冬|腊)月/.exec(lun); if(!m)return 0;
  const k=m[1]; return {正:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,冬:11,腊:12}[k];}
function zgGzOfYear(y){const t=((y-4)%60+60)%60; return GAN[t%10]+ZHI[t%12];}
function zgShanOfYi(txt){const out=[]; (txt||'').split(/[、，,\s]/).forEach(t=>{const c=t.replace(/[^子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬]/g,''); if(c&&c.length===1&&ZG_SHAN24.includes(c)) out.push(c);}); return out;}
function zgJiShan(src){
  const out=[];
  (src.ji||[]).forEach(x=>{
    if(!/大凶|勿用/.test(x)) return;
    const ms=x.match(/([子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬])山/g);
    if(ms) ms.forEach(m=>{const c=m[0]; if(!out.includes(c)) out.push(c);});
  });
  return out;
}
window.zgFuRows=function(){return Array.prototype.slice.call(document.querySelectorAll('#zgFuList .zf-row'));};
function zgFuAdd(y){
  const n=window.zgFuRows().length; if(n>=8){toast('福主最多 8 位');return;}
  const wrap=document.createElement('div'); wrap.className='zf-row';
  wrap.innerHTML='<span class="zf-tag">福主'+(n+1)+'</span><input inputmode="numeric" maxlength="4" placeholder="出生年" value="'+(y||'')+'">'+
    '<button class="zf-del" type="button" title="删除">✕</button>';
  wrap.querySelector('.zf-del').onclick=()=>{wrap.remove();zgRenumber();zgFuHint();};
  wrap.querySelector('input').oninput=()=>zgFuHint();
  $('#zgFuList').append(wrap); zgRenumber(); zgFuHint();
}
function zgRenumber(){zgFuRows().forEach((r,i)=>{const t=r.querySelector('.zf-tag'); if(t)t.textContent='福主'+(i+1);});}
function zgFuHint(){
  const arr=window.zgFuRows(); $('#zgFuHint').textContent='共 '+arr.length+' 人';
  arr.forEach(r=>{const inp=r.querySelector('input'); const y=Number(inp.value);
    let s=r.querySelector('.zf-gz'); if(!s){s=document.createElement('span'); s.className='zf-gz'; r.appendChild(s);}
    s.textContent = (y>1600&&y<2200)?zgGzOfYear(y):'';});
}
function zgInit(){
  const sh=$('#zgShan'); if(!sh) return;
  sh.innerHTML='<option value="">未定</option>'+ZG_SHAN24.map(c=>'<option value="'+c+'">'+c+'山</option>').join('');
  if(!window.zgFuRows().length){zgFuAdd();zgFuAdd();}
  $('#zgAddFu').onclick=()=>zgFuAdd();
  $('#zgRun').onclick=()=>zgRun();
  $('#zgClear').onclick=()=>{
    $('#zgFuList').innerHTML='';zgFuAdd();zgFuAdd();
    $('#zgShanBox').innerHTML='';$('#zgOut').innerHTML='';
    $('#zgPickBox').style.display='none'; var f=$('#zgFrame'); if(f) f.srcdoc='';
    if(window.__ZG){__ZG.info=null;__ZG.hours=[];__ZG.r=null;__ZG.sch=null;}
  };
  zgBindSheet();
  $('#zgXm').addEventListener('input',()=>{
    const y=Number($('#zgXm').value), g=$('#zgGz');
    g.textContent=(y>1600&&y<2200)?(zgGzOfYear(y)+'日仙命'):'—';
  });
  zgFuHint();
}
/* ============ 安葬山向煞忌库（手抄口诀，民俗参考，不做科学依据） ============ */
var burialTaboo=[
 {name:'地虎食骨',type:'lifeZhi',note:'忌山犯之大凶',rule:[
   {zhi:'子午',mountain:'甲山、庚山'},{zhi:'卯酉',mountain:'壬山、丙山'},
   {zhi:'寅申',mountain:'丁山、癸山'},{zhi:'巳亥',mountain:'乙山、辛山'},
   {zhi:'辰戌',mountain:'乾山、巽山'},{zhi:'丑未',mountain:'坤山、艮山'}
 ]},
 {name:'赤毒系',type:'lifeZhi',note:'',rule:[
   {zhi:'子午',mountain:'卯山、乙山',note:'子午生人忌卯乙山'},
   {zhi:'丑未',mountain:'甲山、卯山',note:'丑未生人忌甲卯山'},
   {zhi:'寅申',mountain:'乾山、戌山',note:'寅申生人忌乾戌山'},
   {zhi:'卯酉',mountain:'巳山、午山',note:'卯酉生人忌巳午山'},
   {zhi:'辰戌',mountain:'丑山、艮山',note:'辰戌生人忌丑艮山'},
   {zhi:'巳亥',mountain:'未山、申山',note:'巳亥生人忌未申山'}
 ]},
 {name:'化命忌山',type:'lifeGan',note:'亡命忌葬山',rule:[
   {gan:'甲己',mountain:'庚山、酉山、辛山',note:'退败家财六十年'},
   {gan:'乙庚',mountain:'癸山、坤山、艮山',note:'退败家财四十年'},
   {gan:'丙辛',mountain:'巽山、丙山',note:'退败家财三十年'},
   {gan:'丁壬',mountain:'甲山、乙山',note:'二十年中绝子孙'},
   {gan:'戊癸',mountain:'乾山、壬山',note:'退败家财五年'}
 ]},
 {name:'倒屋空亡',type:'lifeGan',note:'',rule:[
   {gan:'甲',mountain:'庚山、甲山',note:'仙命甲忌葬庚甲山'},
   {gan:'乙',mountain:'乙山、辛山',note:'仙命乙忌葬乙辛山'}
 ]},
 {name:'当生空亡',type:'lifeZhi',note:'天禁朱雀亡命忌',rule:[
   {zhi:'寅午戌申子辰',mountain:'甲山、乙山'},
   {zhi:'巳酉丑亥卯未',mountain:'丙山、丁山'}
 ]},
 {name:'当生空亡五行忌山',type:'lifeNaYin',note:'按仙命纳音五行',rule:[
   {naYin:'金',mountain:'亥山'},{naYin:'木',mountain:'巳山'},
   {naYin:'火',mountain:'申山'},{naYin:'水',mountain:'寅山'}
 ]},
 {name:'仙命忌葬',type:'lifeZhi',note:'',rule:[
   {zhi:'子午',mountain:'申山、庚山'},{zhi:'卯酉',mountain:'壬山、丙山'},
   {zhi:'寅申',mountain:'丁山、癸山'},{zhi:'巳亥',mountain:'乙山、辛山'},
   {zhi:'辰戌',mountain:'乾山、亥山'},{zhi:'丑未',mountain:'坤山、艮山'}
 ]},
 {name:'泥舌煞',type:'lifeZhi',note:'',rule:[
   {zhi:'寅申巳亥',mountain:'未山'},{zhi:'子丑',mountain:'卯山、酉山'},
   {zhi:'卯酉',mountain:'亥山'},{zhi:'辰戌',mountain:'午山'}
 ]},
 {name:'救贫空亡',type:'lifeGan',note:'',rule:[
   {gan:'甲丁',mountain:'巽山'},{gan:'丙辛',mountain:'坤山'},
   {gan:'戊癸',mountain:'乾山'},{gan:'壬乙',mountain:'艮山'}
 ]},
 {name:'山家罗天退',type:'lifeZhi',note:'',rule:[
   {zhi:'子',mountain:'卯山'},{zhi:'丑',mountain:'子山'},{zhi:'寅',mountain:'巳山'},
   {zhi:'卯',mountain:'午山'},{zhi:'辰',mountain:'卯山'},{zhi:'午',mountain:'卯山'},
   {zhi:'酉',mountain:'子山'},{zhi:'戌',mountain:'午山'},{zhi:'亥',mountain:'酉山'}
 ]},
 {name:'一世空亡',type:'lifeGan',note:'',rule:[
   {gan:'甲己',mountain:'乾山'},{gan:'丁壬',mountain:'申山'},{gan:'乙庚',mountain:'丁山'},
   {gan:'丙辛',mountain:'乙山'},{gan:'戊癸',mountain:'乾山'}
 ]}
];
function normalizeMountain(raw){return String(raw==null?'':raw).replace(/[山向、，,\s]/g,'');}
function checkBurialTaboo(lifeGan,lifeZhi,selYearGan,selYearZhi,selMountain,tabooLib,lifeNaYin){
  const hitList=[]; const lib=tabooLib||burialTaboo;
  const stdSel=normalizeMountain(selMountain);
  if(!stdSel) return hitList;
  for(const item of lib){
    const {name,type,rule,note}=item;
    if(!rule||!rule.length) continue;
    for(const r of rule){
      let matchFlag=false, condText='';
      switch(type){
        case 'lifeGan': condText=r.gan||''; if(condText.includes(lifeGan)) matchFlag=true; break;
        case 'lifeZhi': condText=r.zhi||''; if(condText.includes(lifeZhi)) matchFlag=true; break;
        case 'lifeNaYin': condText=r.naYin||''; if(condText.includes(lifeNaYin||'')) matchFlag=true; break;
        case 'yearGan': condText=r.gan||''; if(condText.includes(selYearGan)) matchFlag=true; break;
        case 'yearZhi': condText=r.zhi||''; if(condText.includes(selYearZhi)) matchFlag=true; break;
      }
      if(!matchFlag) continue;
      const stdMt=normalizeMountain(r.mountain);
      if(stdMt.indexOf(stdSel)!==-1||stdSel.indexOf(stdMt)!==-1){
        hitList.push({name:name,mountain:r.mountain,note:r.note?r.note:(note||''),
          sourceText:name+'：'+condText+'忌'+r.mountain+'。'+(r.note||note||'')});
      }
    }
  }
  return hitList;
}
function zgRun(){
  const xmY=Number($('#zgXm').value);
  if(!(xmY>1600&&xmY<2200)){toast('请先填仙命出生年');return;}
  const xmGz=zgGzOfYear(xmY), xmZhi=ZHI.indexOf(xmGz[1]);
  const src=XM_SOURCE_DATA[xmYearToIndex(xmY)]||{};
  const yiShan=zgShanOfYi(src.yi), jiShan=zgJiShan(src);
  const shan=$('#zgShan').value||'';
  const span=Number($('#zgSpan').value||365);
  const fu=[]; window.zgFuRows().forEach((r,i)=>{const y=Number(r.querySelector('input').value); if(y>1600&&y<2200) fu.push({i:i+1,y:y,gz:zgGzOfYear(y),zhi:ZHI.indexOf(zgGzOfYear(y)[1])});});
  /* 仙命宜忌山卡片 */
  const sb=$('#zgShanBox');
  sb.innerHTML='<div class="zshan"><div><span class="k">仙命：</span>'+xmY+' 年 · '+xmGz+'日生 · '+((src.nayin)||'')+'　<span class="k">年支：</span>'+xmGz[1]+'（属'+ZOO[xmZhi]+'）</div>'
    +'<div><span class="k">原书宜坐：</span>'+(src.yi?(''.concat(src.yi)):'原书此条未列宜山，可按三合、生扶取用')+'</div>'
    +'<div><span class="k">宜坐山（拆字）：</span><span class="ok">'+(yiShan.length?yiShan.join('、')+'（共'+yiShan.length+'山）':'—')+'</span></div>'
    +(jiShan.length?('<div><span class="k">大凶勿用：</span><span class="no">'+jiShan.join('、')+'（共'+jiShan.length+'山）</span></div>'):'')
    +'<div><span class="k">忌冲：</span><span class="no">'+ZHI[(xmZhi+6)%12]+'山（日支冲则为冲山日）</span>'
    +(fu.length?('　<span class="k">福主：</span>'+fu.map(f=>'福主'+f.i+' '+f.y+'年'+f.gz+'（属'+ZOO[f.zhi]+'）').join('；')):'　<span class="k">福主：</span>未填')
    +'</div></div>';
  /* 手抄山向忌煞校验（地虎食骨/赤毒杀/化命忌山等） */
  const btNaYin=(/[金木水火土]/.exec(src.nayin||'')||[''])[0];
  const btRes=checkBurialTaboo(xmGz[0],xmGz[1],'','',shan,burialTaboo,btNaYin);
  if(btRes.length){
    sb.innerHTML+='<div class="zshan" style="margin-top:8px;border-color:#b03030"><div><span class="k">手抄忌煞校验：</span><span class="no">检出犯忌 '+btRes.length+' 条，宜另择山向</span></div><ul style="margin:6px 0 0 18px;padding:0;color:#b03030;font-size:12.5px;line-height:1.7">'+btRes.map(h=>'<li>'+xmEsc(h.sourceText)+'</li>').join('')+'</ul></div>';
  }else{
    sb.innerHTML+='<div class="zshan" style="margin-top:8px"><div><span class="k">手抄忌煞校验：</span><span class="ok">此山向暂未犯录入忌煞（民俗口诀，仍须先生复核）</span></div></div>';
  }
  /* 排日 */
  const t0=todayMD(); const start=Date.parse(t0);
  const lim=Math.min(start+span*86400000, Date.parse('2100-12-31'));
  const rows=[]; const seen={};
  for(let t=start;t<=lim;t+=86400000){
    const d=new Date(t); const ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const idx=byDate[ds]; if(idx==null) continue;
    const D=DATA[idx], lun=D[3], m=zgMonNum(lun), gz=D[14].split(' ')[2];
    if(!m) continue;
    const lv=burLevel(gz); const isIn=(ZANG_TB[m]||'').split(' ').includes(gz); const isCJ=ZANG_CJ.includes(gz);
    if(!isIn&&!isCJ) continue;
    const dz=gz[1], dzI=ZHI.indexOf(dz);
    const why=[];
    if(dzI===((xmZhi+6)%12)) why.push('冲仙命（'+dz+'冲'+ZHI[xmZhi]+'）');
    fu.forEach(f=>{ if(dzI===((f.zhi+6)%12)) why.push('冲福主'+f.i+'（'+dz+'冲'+f.gz[1]+'）'); });
    if(dz==='巳'||dz==='亥') why.push('复日重丧（'+dz+'日）');
    if(typeof ygHit==='function'&&ygHit(lun)) why.push('杨公忌日');
    if(shan){ const si=ZHI.indexOf(shan); if(si>-1&&dzI===((si+6)%12)) why.push('冲坐山（'+dz+'冲'+shan+'山）'); }
    if(lv!=='大吉'&&lv!=='吉'&&lv!=='平') why.push('本日课'+lv);
    const zpair={'甲':'寅','乙':'卯','丙':'巳','丁':'午','庚':'申','辛':'酉','壬':'亥','癸':'子'};
    const okShan=yiShan.filter(c=>{const b=ZHI.indexOf(c)!==-1?c:(zpair[c]||''); return !b || b!==ZHI[(dzI+6)%12];});
    const st=why.length?'禁用':(lv==='大吉'?'大吉':(lv==='吉'?'中吉':'平'));
    const gO=gjHourInfo({gz:gz,row:D,lm:m});
    const gBr=zgHourBrief11(window.__ML.dayInfo(ds),shan,gO);
    rows.push({ds:ds,wd:'周'+'日一二三四五六'[d.getDay()],lun:lun,gz:gz,lv:st,why:why.join('；'),flag:(isIn?'月表':'次吉'),shan:okShan.join('、'),hb:gBr});
  }
  const ob=$('#zgOut');
  if(!rows.length){ob.innerHTML='<div class="zang-empty">此期内没有同时满足“原书月表 + 日课吉断 + 不冲仙命福主”的日子。可放宽查期到一年，或不指定坐山再看。</div>';return;}
  const lvc={'大吉':'lv-1','中吉':'lv-2','平':'lv-3','禁用':'lv-5'};
  ob.innerHTML='<div class="zang-scroll"><table class="zang-tb"><thead><tr><th>选</th><th>公历</th><th>星期</th><th>农历</th><th>日柱</th><th>课断</th><th>来源</th><th>当日吉时</th><th>当日可坐之山</th><th>说明</th></tr></thead><tbody>'
    +rows.map(r=>'<tr'+(r.lv==='禁用'?' style="opacity:.55"':'')+'><td class="c">'+(r.lv==='禁用'?'':'<input type="checkbox" class="zgPick" data-ds="'+r.ds+'" style="width:16px;height:16px">')+'</td><td class="c">'+r.ds+'</td><td class="c">'+r.wd+'</td><td class="c">'+r.lun+'</td><td class="c">'+r.gz+'</td>'
      +'<td class="c"><span class="bur-lv '+lvc[r.lv]+'">'+(r.lv==='大吉'?'○ 大吉':r.lv)+'</span></td><td class="c">'+r.flag+'</td>'
      +'<td class="c"><span class="zg-hb '+(r.lv==='禁用'?'bad':r.hb.cls)+'">'+(r.lv==='禁用'?'—':r.hb.txt)+'</span></td>'
      +'<td>'+(r.lv==='禁用'?'—':(r.shan||'—'))+'</td><td style="font-size:11px;color:#b03030">'+(r.why||'')+'</td></tr>').join('')+'</tbody></table></div>'
    +'<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px"><button type="button" id="zgDoc" style="font-family:inherit;font-weight:800;font-size:13px;padding:8px 14px;border-radius:8px;border:1px solid #6f140e;background:#8f1d16;color:#ffe9a8;cursor:pointer">选此吉日并生成日课单</button><span style="font-size:11.5px;color:#7a5c22">勾一个吉日 → 自动配吉时、按所选流派断课并写入日课单，可直接打印</span></div>'
    +'<div class="zang-note" style="margin-top:8px">共 '+rows.length+' 日：○ 大吉 '+rows.filter(r=>r.lv==='大吉').length+' 日，中吉 '+rows.filter(r=>r.lv==='中吉').length+' 日，平 '+rows.filter(r=>r.lv==='平').length+' 日，禁用 '+rows.filter(r=>r.lv==='禁用').length+' 日。民俗参考，请先生复核。</div>';
  Array.prototype.forEach.call(ob.querySelectorAll('input.zgPick'),function(c){
    c.onchange=function(){
      Array.prototype.forEach.call(ob.querySelectorAll('input.zgPick'),function(x){if(x!==c)x.checked=false;});
      if(c.checked){ zgPickDay(c.getAttribute('data-ds')); }
      else { $('#zgPickBox').style.display='none'; var f=$('#zgFrame'); if(f) f.srcdoc=''; }
    };
  });
  var gdoc=document.getElementById('zgDoc');
  if(gdoc) gdoc.onclick=function(){
    var ck=ob.querySelector('input.zgPick:checked');
    if(!ck){alert('请先在吉日表里勾选一个日子');return;}
    zgPickDay(ck.getAttribute('data-ds'));
    zgSheet();
  };
  ob.scrollIntoView({behavior:'smooth',block:'start'});
}

/* ===== 安葬日课：吉时 · 流派断课 · 课单 ===== */
var __ZG={ds:'',hi:0,hp:'',info:null,D:null,shan:'',xmY:0,fu:[],hours:[],r:null,sch:null};
var ZG_HOUR_RANGE=['23:00—01:00','01:00—03:00','03:00—05:00','05:00—07:00','07:00—09:00','09:00—11:00','11:00—13:00','13:00—15:00','15:00—17:00','17:00—19:00','19:00—21:00','21:00—23:00'];

function zgSchoolIdx(){
  var arr=[]; document.querySelectorAll('.zgSchool:checked').forEach(function(c){arr.push(+c.dataset.k);});
  return arr;
}
/* 时辰三档：吉=黄道吉神且成格(绿)；中=占其一(青)；差=凶神无成格(红) */
function zgHourGrade(r){
  if(r.good && r.hits.length) return 'best';
  if(r.good || r.hits.length) return 'mid';
  return 'bad';
}
var SCH11=['河洛','斗首','些子','江公','玄空','天心','六壬','大卦','三通','正五行','七政'];
/* 按当前时辰流派结果自动勾选：吉/平勾，凶不勾；正五行非大凶必留（首重），大凶则整课不取 */
function zgSyncSchools(sch){
  document.querySelectorAll('.zgSchool').forEach(function(c){
    var k=+c.dataset.k, s=sch?sch.rows[k]:null;
    if(!s){ c.checked=false; return; }
    c.checked=(k===window.__ML.SCH_LEAD)?!sch.veto:(s.cat!=='bad');
  });
}
function zgHourBrief(o){
  if(!o||!o.rows||!o.rows.length) return {txt:'—',cls:'bad'};
  var best=[],mid=[];
  o.rows.forEach(function(r){ var g=zgHourGrade(r); if(g==='best') best.push(r.hgz); else if(g==='mid') mid.push(r.hz+'时'); });
  if(best.length) return {txt:best.slice(0,3).join('、')+(best.length>3?'等'+best.length+'时':''),cls:'best'};
  if(mid.length) return {txt:mid.slice(0,2).join('、')+(mid.length>2?'等'+mid.length+'时':''),cls:'mid'};
  return {txt:'无成格',cls:'bad'};
}
/* 当日吉时列：先按黄道/格局筛，再以正五行复核否决（首重正五行） */
function zgHourBrief11(info,shan,gO){
  if(!info) return zgHourBrief(gO);
  var hours=[]; var guard=shan||'子';
  for(var hi=0;hi<12;hi++){
    var e;
    try{ e=window.__ML.evalHour11(info,guard,hi,'zang',0,[]); }catch(err){ continue; }
    if(!e||e.veto) continue;
    hours.push({hz:ZHI[hi],good:e.good,bad:e.bad});
  }
  if(!hours.length) return {txt:'正五行皆大凶',cls:'bad'};
  hours.sort(function(a,b){return (b.good-b.bad)-(a.good-a.bad);});
  var top=hours.filter(function(x){return x.bad===0;}), cls=top.length?'best':'mid';
  if(!top.length) top=hours.slice(0,2);
  var names=top.slice(0,3).map(function(x){return x.hz+'时';}).join('、');
  if(top.length>3) names+='等'+top.length+'时';
  return {txt:names,cls:cls};
}
function zgPickDay(ds){
  var info=window.__ML.dayInfo(ds); if(!info) return;
  var D=DATA[byDate[ds]];
  var h=__ZG;
  h.ds=ds; h.info=info; h.D=D; h.shan=$('#zgShan').value||''; h.xmY=Number($('#zgXm').value)||0;
  h.fu=[]; window.zgFuRows().forEach(function(r,i){var y=Number(r.querySelector('input').value); if(y>1600&&y<2200) h.fu.push({i:i+1,y:y,gz:zgGzOfYear(y)});});
  var o=gjHourInfo({gz:info.gz,row:D,lm:info.lunM});
  h.hours=o?o.rows:[];
  var type='zang', fuYears=h.fu.map(function(f){return f.y;});
  h.hours.forEach(function(r){
    r.sch=window.__ML.evalHour11(info,h.shan||'子',r.hi,type,h.xmY,fuYears);
  });
  var best=h.hours.find(function(r){return !r.sch.allBad && zgHourGrade(r)==='best';})||h.hours.find(function(r){return !r.sch.allBad && zgHourGrade(r)==='mid';})||h.hours.find(function(r){return !r.sch.allBad;})||h.hours[0];
  h.hi=best?best.hi:0; h.hp=window.__ML.hourPillar(info.dG,h.hi);
  var cur=h.hours.find(function(r){return r.hi===h.hi;});
  __ZG.sch=cur?cur.sch:null;
  zgSyncSchools(__ZG.sch);
  renderZgPick();
}
function renderZgPick(){
  var h=__ZG, info=h.info; if(!info) return;
  $('#zgPickBox').style.display='block';
  var wk='周'+'日一二三四五六'[new Date(h.ds+'T00:00:00').getDay()];
  var clashHi=(h.hi+6)%12, clashG=GAN.indexOf(h.hp[0]);
  var clashPs=chongPillarsOf(clashG,clashHi);
  var clashLine=clashPs.map(function(c){return c.gz;}).join('！')+'！'+ZHI_ZOO[ZHI[clashHi]]+'年生人大事勿用！';
  $('#zgPickInfo').innerHTML='<div class="zshan"><div><span class="k">已选吉日：</span>'+h.ds+'（'+wk+'）　农历 '+info.lunTxt+'　日柱 '+info.dG+info.dZ
    +'</div><div><span class="k">四柱：</span>'+info.yG+info.yZ+'年　'+info.mG+info.mZ+'月　'+info.dG+info.dZ+'日　'+h.hp+'时　<span class="k">冲：</span>'+clashLine+'</div></div>';
  function zgSchBox(sch){
    if(!sch) return '';
    var tags=window.__ML.SCH_ORDER.map(function(k){
      var s=sch.rows[k]; return '<span class="zg-scl '+s.cat+(k===window.__ML.SCH_LEAD?' lead':'')+'">'+SCH11[k]+'·'+s.lv+'</span>';
    }).join('');
    var detail=window.__ML.SCH_ORDER.map(function(k){
      var s=sch.rows[k];
      return '<div style="margin-top:3px"><b>'+(k===window.__ML.SCH_LEAD?'正五行（首重）':SCH11[k])+'</b>：'+window.__ML.esc(s.t)+(s.adj?'（'+window.__ML.esc(s.adj)+'）':'')+'</div>';
    }).join('');
    var head=sch.veto?('正五行大凶（'+window.__ML.esc(sch.lead.t)+'）——日课首重正五行，大凶一票否决，此课不取，宜另选吉时')
      :(sch.allGood?'十一家皆吉，可全√上日课单':'有 '+sch.bad+' 家不吉，仅√选吉的流派上日课单')
        +(sch.lead.lv==='凶'?'；正五行小凶，按首重仍列首位、由他派补救':'')
        +(sch.lead.lv==='大吉'||sch.lead.lv==='吉'?'（正五行'+sch.lead.lv+'，首重得吉）':'');
    return '<div class="zg-sch-box"><div class="zg-sch-t">选流派 · 当前时辰断课</div><div class="zg-sch-row">'+tags+'</div><div class="zg-sch-note">'+head+'</div>'+detail+'</div>';
  }
  var rows=h.hours.map(function(r){
    var g=zgHourGrade(r), on=h.hi===r.hi, hits=r.hits.join('、');
    var gLabel={best:'吉',mid:'中',bad:'差'}[g];
    var tags=window.__ML.SCH_ORDER.map(function(k){var s=r.sch.rows[k];return '<span class="zg-scl '+s.cat+(k===window.__ML.SCH_LEAD?' lead':'')+'">'+SCH11[k]+'</span>';}).join('');
    var hgi=GAN.indexOf(r.hgz[0]);
    var clashHi=(r.hi+6)%12, clash=chongPillarsOf(hgi,clashHi), zoo=ZOO[clashHi];
    var clashTxt=clash.length?clash.map(o=>o.gz).join('！')+'！':'—';
    var btn=r.sch.allBad?'<button class="ghost zd" disabled>'+(r.sch.veto?'正五行大凶':'勿用')+'</button>':'<button class="ghost zg-hpick" data-hi="'+r.hi+'">'+(on?'已选':'选此')+'</button>';
    if(r.sch.veto) btn='<button class="ghost zd" disabled>正五行大凶</button>';
    return '<tr class="'+(on?'on':'')+'" data-hi="'+r.hi+'"><td class="c">'+r.hgz+'时</td><td class="c '+g+'">'+r.shen+'·'+gLabel+'</td><td>'+hits+'</td><td>'+tags+'</td><td class="c zg-chong">'+clashTxt+'<br><span class="zg-chong-zoo">'+zoo+'年生人大事勿用</span></td><td class="c">'+btn+'</td></tr>';
  }).join('');
  var legend='<div class="zg-legend"><span class="best">■ 吉（黄道吉神且成格）</span><span class="mid">■ 中（黄道吉神或成格其一）</span><span class="bad">■ 差（凶神无成格）</span></div>';
  var allVeto=h.hours.length&&h.hours.every(function(r){return r.sch&&r.sch.veto;});
  if(allVeto) legend='<div class="zg-legend" style="background:#fbf1ee;border:1px solid #e3bcb2;border-radius:6px;padding:6px 10px"><span class="bad">■ 本日十二时辰正五行皆大凶，宜另择吉日（此课只能作研究留存，不作行用）</span></div>'+legend;
  $('#zgHourBox').innerHTML=zgSchBox(__ZG.sch)+legend+'<table class="zg-hour-tb" style="margin-top:6px"><thead><tr><th>时辰</th><th>黄道</th><th>命中格局</th><th>流派判定</th><th>冲生肖</th><th>选用</th></tr></thead><tbody>'+rows+'</tbody></table>';
  Array.prototype.forEach.call(document.querySelectorAll('.zg-hpick'),function(b){
    b.onclick=function(){ h.hi=+b.dataset.hi; h.hp=window.__ML.hourPillar(info.dG,h.hi); var rr=h.hours.find(function(x){return x.hi===h.hi;}); __ZG.sch=rr?rr.sch:null; zgSyncSchools(__ZG.sch); renderZgPick(); };
  });
}
function zgEval(){
  var h=__ZG, idx=zgSchoolIdx(); if(!idx.length) idx=[9,0,1,2,3,4];
  var cks=document.querySelectorAll('.mlck'), prev=[];
  cks.forEach(function(c,i){prev[i]=c.checked; c.checked=idx.indexOf(+c.dataset.k)>=0;});
  var r=window.__ML.evalMl(h.info,h.shan||'子','zang',h.xmY,h.fu.map(function(f){return f.y;}));
  cks.forEach(function(c,i){c.checked=prev[i];});
  return r;
}
function zgNaYin(y){ var s=XM_SOURCE_DATA[xmYearToIndex(y)]||{}; return s.nayin||''; }
function zgBuildDoc(r){
  var h=__ZG, info=h.info, idx=window.__ML.schSort(zgSchoolIdx()); if(!idx.length) idx=[9,0,1,2,3,4];
  if(idx.indexOf(9)<0) idx.unshift(9);   /* 正五行必列首位，不随勾选省略 */
  var curH=h.hours.find(function(x){return x.hi===h.hi;}), curSch=(curH&&curH.sch)?curH.sch:null;
  var leadCat=curSch?curSch.lead:null, leadVeto=!!(curSch&&curSch.veto);
  var leadWarnTxt=(leadCat&&leadVeto)?('正五行大凶：'+window.__ML.esc(leadCat.t)+'。日课首重正五行，大凶一票否决，此课不取，宜另择吉时或吉日。'):'';
  var leadSoftTxt=(leadCat&&leadCat.lv==='凶'&&!leadVeto)?('正五行小凶：'+window.__ML.esc(leadCat.t)+'。非大凶不弃，须赖河洛、斗首等派补救，用事宜慎。'):'';
  var hr=(curH&&curH.sch)?curH.sch:null;
  var act=idx.map(function(k){return hr?hr.rows[k]:r.five[k];});
  var hLv=hr?(hr.veto?'大凶':(hr.bad===0&&hr.mid===0?'大吉':(hr.bad===0?'吉':(hr.bad<=2?'平':'凶')))):r.lv;
  var hSumTxt=hr?('时课十一家：吉 '+hr.good+' · 平 '+hr.mid+' · 凶 '+hr.bad):'';
  var wk='周'+'日一二三四五六'[new Date(h.ds+'T00:00:00').getDay()];
  var xmGz=h.xmY?window.__ML.yearGz(h.xmY):'', xmZoo=h.xmY?ZOO[ZHI.indexOf(xmGz[1])]:'';
  var fuTxt=h.fu.length?h.fu.map(function(f){return '福主'+f.i+'　'+f.y+'年'+f.gz+'（属'+ZOO[ZHI.indexOf(f.gz[1])]+'）';}).join('；'):'未填';
  var gzPillars=[[info.yG,info.yZ],[info.mG,info.mZ],[info.dG,info.dZ],[h.hp[0],h.hp[1]]];
  var hourName=ZHI[h.hi]+'时', hourRange=ZG_HOUR_RANGE[h.hi];
  var clashHi=(h.hi+6)%12, clashG=GAN.indexOf(h.hp[0]);
  var clashPs=chongPillarsOf(clashG,clashHi);
  var clashLine=clashPs.map(function(c){return c.gz;}).join('！')+'！'+(ZHI_ZOO[ZHI[clashHi]]||'')+'年生人大事勿用！';
  var hf=(window.__HLFEN&&window.__HLFEN[h.shan])||null;
  var shanTxt=h.shan?(hf?h.shan+'山'+hf.xiang+'向':h.shan+'山'):'未指定';
  var jinRows='', jinDuan='';
  if(hf&&hf.lines){
    jinRows=hf.lines.map(function(l){return '<tr><td class="c">'+l[0]+'</td><td class="c">'+l[1]+l[2]+'分金</td><td>'+l[3]+'</td><td class="c">坐度 '+l[4]+'—'+l[5]+'°</td></tr>';}).join('');
    jinDuan=hf.duan?'<p><span class="hl">分金房分：</span>'+window.__ML.esc(hf.duan)+'</p>':'';
  }
  var actNames=idx.map(function(k){return (k===9?'正五行（首重）':window.__ML.NINE[k]);}).join(' + ');
  var rowsHtml=act.map(function(x,k){
    var isLead=idx[k]===9;
    return '<tr'+(isLead?' style="background:#f7f2e4"':'')+'><td>'+(isLead?'正五行（首重）':window.__ML.esc(x.n))+'</td><td class="lv '+window.__ML.LVCLS[x.lv]+'">'+x.lv+'</td><td>'+window.__ML.esc(x.t)+'</td><td>'+window.__ML.esc(x.note)+'</td></tr>';
  }).join('');
  var notes=window.__ML.noteOf(r,'zang');
  var sha=(r.rs.length?r.rs.join('、'):'无明显日辰神煞')+'　｜　年月山煞：'+(r.ny.length?r.ny.join('、'):'无');
  var whyTxt=(r.why.length||r.fw.length)?(r.why.join('、')+(r.fw.length?'；福主相冲 '+r.fw.join('、'):'')):'仙命、福主均无相冲';
  var fyTxt=r.fy.join('；')+(r.gui.length?'；贵人：'+r.gui.join('、'):'');
  var today=new Date(), openY=today.getFullYear(), openM=String(today.getMonth()+1).padStart(2,'0'), openD=String(today.getDate()).padStart(2,'0');
  var doc='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
    +'*{box-sizing:border-box;margin:0;padding:0}'
    +'body{background:#fff;color:#000;font-family:"KaiTi","STKaiti","AR PL UKai CN","楷体",serif;-webkit-print-color-adjust:exact}'
    +'.page{width:210mm;min-height:297mm;margin:0 auto;background:#fff;color:#000;padding:13mm 20mm 11mm;font-size:15.5px;line-height:1.82}'
    +'h1{text-align:center;font-size:32px;letter-spacing:10px;font-weight:700;margin-bottom:6px}'
    +'.sub{text-align:center;font-size:14px;letter-spacing:5px;margin-bottom:12px}'
    +'.rule{border-top:1.6px solid #000;margin:4px 0 3px}.rule2{border-top:.6px solid #000;margin-bottom:9px}'
    +'p{margin:3px 0}.hl{font-weight:700}'
    +'table{width:100%;border-collapse:collapse;margin:6px 0;font-size:14px}'
    +'th,td{border:1px solid #000;padding:5px 7px;vertical-align:middle}'
    +'th{background:#f0f0f0;white-space:nowrap}'
    +'td.c{text-align:center;white-space:nowrap}'
    +'.lv{font-weight:700;white-space:nowrap}'
    +'.sign{margin-top:16px;text-align:right;line-height:2}'
    +'@page{size:A4;margin:0}'+'@media print{html,body{background:#fff!important;color:#000!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{color:#000!important;background:#fff!important;border-color:#000!important;box-shadow:none!important;text-shadow:none!important}table th,table td{border-color:#000!important}iframe,button{display:none!important}}'
    +'</style></head><body><div class="page">'
    +'<h1>安葬日课单</h1><div class="sub">仙命定山　福主合参　择吉安葬</div>'
    +'<div class="rule"></div><div class="rule2"></div>'
    +'<p>仙命：<span class="hl">'+(h.xmY?h.xmY+'年　'+xmGz+'（属'+xmZoo+'）　'+zgNaYin(h.xmY):'未填')+'</span></p>'
    +'<p>福主：<span class="hl">'+window.__ML.esc(fuTxt)+'</span></p>'
    +'<p>坐山：<span class="hl">'+shanTxt+'</span></p>'
    +(jinRows?'<table><thead><tr><th>分金位</th><th>分金纳音</th><th>卦爻吉凶</th><th>坐度</th></tr></thead><tbody>'+jinRows+'</tbody></table>'+jinDuan:'')
    +'<p>用事：安葬 / 迁葬　公历 <span class="hl">'+h.ds+'（'+wk+'）</span>　农历 '+window.__ML.esc(info.lunTxt)+'</p>'
    +'<p>吉时：<span class="hl">'+hourName+'　'+hourRange+'</span>　时柱 '+h.hp+'　<span class="hl">冲：</span>'+clashLine+'</p>'
    +(leadWarnTxt?'<p style="color:#b03030;font-weight:700">⚠ 正五行大凶　'+leadWarnTxt+'</p>':'')
    +(leadSoftTxt?'<p style="font-weight:700">△ 正五行小凶　'+leadSoftTxt+'</p>':'')
    +'<table><thead><tr><th></th><th>年柱</th><th>月柱</th><th>日柱</th><th>时柱</th></tr></thead><tbody>'
    +'<tr><td>天干</td><td class="c">'+gzPillars[0][0]+'</td><td class="c">'+gzPillars[1][0]+'</td><td class="c">'+gzPillars[2][0]+'</td><td class="c">'+gzPillars[3][0]+'</td></tr>'
    +'<tr><td>地支</td><td class="c">'+gzPillars[0][1]+'</td><td class="c">'+gzPillars[1][1]+'</td><td class="c">'+gzPillars[2][1]+'</td><td class="c">'+gzPillars[3][1]+'</td></tr>'
    +'</tbody></table>'
    +'<p style="margin-top:6px"><span class="hl">参与流派：</span>'+window.__ML.esc(actNames)+'</p>'
    +'<table><thead><tr><th>流派</th><th>吉凶</th><th>论断要点</th><th>古诀</th></tr></thead><tbody>'+rowsHtml+'</tbody></table>'
    +'<p><span class="hl">时课定评：</span><b>'+hLv+'</b>'+(hSumTxt?'　（'+hSumTxt+'）':'')+(leadWarnTxt?'　<span style="color:#b03030;font-weight:700">〔正五行大凶，此课不取〕</span>':'')+'</p>'
    +'<p><span class="hl">日柱总评：</span>'+r.lv+'　加权得分 '+r.sum+'　（'+window.__ML.esc(actNames)+'）</p>'
    +'<p><span class="hl">批注：</span>'+window.__ML.esc(notes)+'</p>'
    +'<p><span class="hl">神煞：</span>'+window.__ML.esc(sha)+'</p>'
    +'<p><span class="hl">仙命福主：</span>'+window.__ML.esc(whyTxt)+'</p>'
    +'<p><span class="hl">五行扶抑：</span>'+window.__ML.esc(fyTxt)+'</p>'
    +'<p style="margin-top:6px"><span class="hl">取用次序：</span>日课首重正五行，正五行大凶者不取；小凶非弃，须他派补救，再参河洛、斗首、些子、江公、玄空等派。</p>'
    +'<p style="margin-top:8px">本单依河洛、斗首、些子、江公、玄空等传统民俗择日法推算，仅供文化研究与参考；安葬事宜须结合当地殡葬法规，并请专业先生复核。</p>'
    +'<div class="sign">择日通书<br>开具：'+openY+'-'+openM+'-'+openD+'</div>'
    +'</div></body></html>';
  return doc;
}
function zgSheet(){
  var h=__ZG; if(!h.info){alert('请先在吉日表里勾选一个吉日');return;}
  var r=zgEval(); h.r=r;
  var f=$('#zgFrame'); f.srcdoc=zgBuildDoc(r);
}
function zgBindSheet(){
  var s=$('#zgSheet'); if(s) s.onclick=zgSheet;
  var p=$('#zgSheetPrint'); if(p) p.onclick=function(){ var f=$('#zgFrame'); if(f&&f.contentWindow) window.NativeBook?printSheet(f):f.contentWindow.print(); };
}

try{ zgInit(); if($('#xmYear')){ $('#xmYear').addEventListener('input',()=>{ const y=$('#xmYear').value; if(y&&$('#zgXm')){ $('#zgXm').value=y; $('#zgGz').textContent=(Number(y)>1600&&Number(y)<2200)?zgGzOfYear(Number(y))+'日仙命':'—'; } }); if($('#xmYear').value){$('#zgXm').value=$('#xmYear').value;} } }catch(e){}























/* ================= 多流派综合择日（河洛·斗首·些子·江公·玄空） ================= */
(function(){
var GAN='甲乙丙丁戊己庚辛壬癸', ZHI='子丑寅卯辰巳午未申酉戌亥';
var Z24='子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬'.split('');
var ZOO='鼠牛虎兔龙蛇马羊猴鸡狗猪'.split('');
var SHX={'子':'水','癸':'水','丑':'土','艮':'土','寅':'木','甲':'木','卯':'木','乙':'木','辰':'土','巽':'木','巳':'火','丙':'火','午':'火','丁':'火','未':'土','坤':'土','申':'金','庚':'金','酉':'金','辛':'金','戌':'土','乾':'金','亥':'水'};
var SHZ={'子':'子','癸':'子','丑':'丑','艮':'寅','寅':'寅','甲':'寅','卯':'卯','乙':'卯','辰':'辰','巽':'巳','巳':'巳','丙':'巳','午':'午','丁':'午','未':'未','坤':'申','申':'申','庚':'申','酉':'酉','辛':'酉','戌':'戌','乾':'亥','亥':'亥'};
SHX['壬']='水';SHZ['壬']='子';
var GWX={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
var ZWX={'子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'};
var SHENG={'木':'火','火':'土','土':'金','金':'水','水':'木'};
var KE={'木':'土','土':'水','水':'火','火':'金','金':'木'};
var CHONG={子:'午',丑:'未',寅:'申',卯:'酉',辰:'戌',巳:'亥',午:'子',未:'丑',申:'寅',酉:'卯',戌:'辰',亥:'巳'};
var DS={'甲':'土','己':'土','乙':'金','庚':'金','丙':'水','辛':'水','丁':'木','壬':'木','戊':'火','癸':'火'};
var TIANDE={'寅':'丙','卯':'甲','辰':'壬','巳':'庚','午':'乙','未':'丁','申':'庚','酉':'辛','戌':'丙','亥':'甲','子':'壬','丑':'癸'};
var YUEDE={'寅':'丙','卯':'甲','辰':'壬','巳':'庚','午':'丙','未':'甲','申':'壬','酉':'庚','戌':'丙','亥':'甲','子':'壬','丑':'庚'};
var YINFU={'甲':'己','乙':'庚','丙':'辛','丁':'壬','戊':'癸','己':'甲','庚':'乙','辛':'丙','壬':'丁','癸':'戊'};
var LUOTUI={'寅':'辰','卯':'巳','辰':'午','巳':'未','午':'申','未':'酉','申':'戌','酉':'亥','戌':'子','亥':'丑','子':'寅','丑':'卯'};
var LUOHOU={'寅':'艮','卯':'甲','辰':'巽','巳':'丙','午':'坤','未':'丁','申':'乾','酉':'庚','戌':'辛','亥':'壬','子':'癸','丑':'乙'};
var HONGSHA={1:'酉',4:'酉',7:'酉',10:'酉',2:'巳',5:'巳',8:'巳',11:'巳',3:'丑',6:'丑',9:'丑',12:'丑'};
var SANSANG={'寅':'辰','卯':'辰','辰':'辰','巳':'戌','午':'戌','未':'戌','申':'丑','酉':'丑','戌':'丑','亥':'未','子':'未','丑':'未'};
var TYG={'甲':['丑','未'],'乙':['子','申'],'丙':['亥','酉'],'丁':['亥','酉'],'戊':['丑','未'],'己':['子','申'],'庚':['寅','午'],'辛':['寅','午'],'壬':['卯','巳'],'癸':['卯','巳']};
var LUSHEN={'甲':'寅','乙':'卯','丙':'巳','丁':'午','戊':'巳','己':'午','庚':'申','辛':'酉','壬':'亥','癸':'子'};
var SCORE={'大吉':5,'吉':4,'平':3,'凶':2,'大凶':1};
var LVCLS={'大吉':'ml-dj','吉':'ml-j','平':'ml-p','凶':'ml-x','大凶':'ml-dx'};
var CN={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
var HOURS=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];

function sheng(a,b){return SHENG[a]===b;}
function ke(a,b){return KE[a]===b;}
function cnNum(s){ // "十三"→13 "廿三"→23
  if(!s) return 0;
  if(s==='初十') return 10;
  if(s==='二十') return 20;
  if(s==='三十') return 30;
  if(s[0]==='初') return CN[s[1]]||0;
  if(s[0]==='廿') return 20+(CN[s[1]]||0);
  if(s[0]==='三'&&s[1]==='十') return 30;
  if(s[1]==='十') return (CN[s[0]]||0)*10;
  if(s[1]==='十'&&s[2]) return (CN[s[0]]||0)*10+(CN[s[2]]||0);
  return CN[s[0]]||0;
}
function lunParts(lun){ // "冬月十三" → {m:11,d:13}
  var mm=/^(正|二|三|四|五|六|七|八|九|十|冬|腊)月(.*)$/.exec(lun||'');
  if(!mm) return {m:0,d:0};
  var map={'正':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'冬':11,'腊':12};
  return {m:map[mm[1]]||0,d:cnNum(mm[2])};
}
function dayInfo(ds){
  var i=byDate[ds]; if(i==null) return null;
  var D=DATA[i], p=D[14].split(' ');
  var lun=lunParts(D[3]);
  return {ds:ds,D:D, yG:p[0][0], yZ:p[0][1], mG:p[1][0], mZ:p[1][1], dG:p[2][0], dZ:p[2][1],
          lunM:lun.m, lunD:lun.d, lunTxt:D[3], gz:p[2]};
}
function hourPillar(dG,hi){
  var dgi=GAN.indexOf(dG), zi=hi;
  var g=(dgi%5*2+zi)%10;
  return GAN[g]+ZHI[zi];
}
// ---------- 五流派 ----------
function pHeluo(info,shan){
  var s=SHX[shan], g=GWX[info.dG];
  if(sheng(g,s)) return {n:'河洛择日',lv:'大吉',t:'日干五行生山，河图生成有情',note:'生山为上格'};
  if(g===s)      return {n:'河洛择日',lv:'吉',  t:'日干与山家比和扶山',note:'比和相助'};
  if(sheng(s,g)) return {n:'河洛择日',lv:'平',  t:'山家生日干，气泄',note:'泄气平平'};
  if(ke(g,s))    return {n:'河洛择日',lv:'大凶',t:'日干克伐山家',note:'克山大忌'};
  return {n:'河洛择日',lv:'凶',t:'山家克日干，耗气',note:'克泄不和'};
}
function pDoshou(info,shan){
  var yc=DSW24[shan]||SHX[shan], ds=DS[info.dG], lv,t,note;
  if(sheng(ds,yc)){lv='大吉';t='武曲：日斗首生元辰';note='武曲发福';}
  else if(sheng(yc,ds)){lv='吉';t='贪狼：元辰所生';note='贪狼主贵秀';}
  else if(ds===yc){lv='吉';t='辅弼同气助元辰';note='辅弼帮扶';}
  else if(ke(ds,yc)){lv='大凶';t='破军：日斗首克元辰';note='破军为祸';}
  else {lv='凶';t='廉贞：元辰去克日斗首';note='廉贞是非';}
  return {n:'斗首择日',lv:lv,t:t,note:note};
}
function xzNum(ch){var i=Z24.indexOf(ch); return ((i<0?ch.charCodeAt(0):i)+1-1)%9+1;}
function xzGroup(n){ if([1,4,7].indexOf(n)>=0)return '阳些'; if([2,5,8].indexOf(n)>=0)return '阴些'; return '中些';}
function pXiezi(info,shan){
  var sn=xzNum(shan), dn=xzNum(info.dG), gs=xzGroup(sn), gd=xzGroup(dn);
  if(gs===gd) return {n:'些子择日',lv:'大吉',t:'山家'+gs+'与日课'+gd+'相合',note:'些子相逢为贵'};
  if(gs==='中些'||gd==='中些') return {n:'些子择日',lv:'吉',t:'中些调和（'+gs+'配'+gd+'）',note:'中和可用'};
  return {n:'些子择日',lv:'凶',t:'阴阳些子错配（'+gs+'配'+gd+'）',note:'错配非佳'};
}
function sanShaOf(mZ){ // 三煞方位（支）
  if('申子辰'.indexOf(mZ)>=0) return '巳午未';
  if('亥卯未'.indexOf(mZ)>=0) return '申酉戌';
  if('寅午戌'.indexOf(mZ)>=0) return '亥子丑';
  return '寅卯辰';
}
function pJiangGong(info,shan){
  var why=[], good=[];
  var lunDay=info.lunD;
  if([1,8,15,22,29].indexOf(lunDay)>=0) why.push('杨公忌日');
  var ss=sanShaOf(info.mZ), sz=SHZ[shan];
  if(ss.indexOf(sz)>=0 && '子丑寅卯辰巳午未申酉戌亥'.indexOf(sz)>=0) why.push('三煞到山（'+ss+'）');
  if(YINFU[info.yG]===shan) why.push('年阴府');
  if(CHONG[info.dZ]===sz) why.push('日支冲山');
  if(TIANDE[info.mZ]===info.dG) good.push('天德');
  if(YUEDE[info.mZ]===info.dG) good.push('月德');
  var lv='平',t='';
  if(why.length){ lv=why.length>1?'大凶':'凶'; t=why.join('、'); }
  else if(good.length){ lv='大吉'; t=good.join('、')+'临日，煞净扶山'; }
  else { lv='吉'; t='不犯冲煞，可扶山用'; }
  return {n:'江公择日',lv:lv,t:t||'煞净',note:'先避煞，后论吉神'};
}
function pXuanKong(info,shan){
  var d60=(GAN.indexOf(info.dG)-ZHI.indexOf(info.dZ)+10)%10; // 取日干支序
  var dayStar=((GAN.indexOf(info.dG)+ZHI.indexOf(info.dZ))%9)+1;
  var shanStar=xzNum(shan);
  if((dayStar+shanStar)===10) return {n:'玄空择日',lv:'大吉',t:'日星'+dayStar+'与山星'+shanStar+'合十',note:'合十为玄空上格'};
  if(dayStar===shanStar) return {n:'玄空择日',lv:'凶',t:'伏吟，日星与山星同宫（'+dayStar+'）',note:'伏吟主迟滞'};
  if([8,9,1].indexOf(dayStar)>=0) return {n:'玄空择日',lv:'吉',t:'旺星'+dayStar+'临课',note:'当令旺气可用'};
  if([4,5].indexOf(dayStar)>=0) return {n:'玄空择日',lv:'凶',t:'衰死星'+dayStar+'临课',note:'衰气不宜'};
  return {n:'玄空择日',lv:'平',t:'星气平常（日星'+dayStar+'）',note:'普通平课'};
}
// ---------- 神煞与校验 ----------
function riSha(info,shan){
  var list=[];
  if(TIANDE[info.mZ]===info.dG) list.push('天德');
  if(YUEDE[info.mZ]===info.dG) list.push('月德');
  if(HONGSHA[info.lunM]===info.dZ) list.push('红沙');
  if(SANSANG[info.mZ]===info.dZ) list.push('三丧');
  if(['卯','午','酉','子'].indexOf(info.dZ)>=0 && info.lunD===14) list.push('四离前一日？');
  return list;
}
function nianYueSha(info,shan){
  var list=[], sz=SHZ[shan];
  if(CHONG[info.yZ]===sz) list.push('岁破');
  if(CHONG[info.mZ]===sz) list.push('月破');
  if(LUOTUI[info.mZ]===shan) list.push('罗天大退');
  if(LUOHOU[info.mZ]===shan) list.push('巡山罗睺');
  if(YINFU[info.yG]===shan) list.push('年阴府');
  return list;
}
function yearGz(y){var t=((y-4)%60+60)%60; return GAN[t%10]+ZHI[t%12];}
// ---------- 汇总 ----------
function mlPickIdx(){
  var arr=[], cks=document.querySelectorAll('.mlck');
  for(var i=0;i<cks.length;i++){ if(cks[i].checked) arr.push(Number(cks[i].dataset.k)); }
  return arr;
}
function mlPickAll(on){
  document.querySelectorAll('.mlck').forEach(function(c){c.checked=!!on;});
  toast(on?'已全选十一家':'已清空，请至少勾一门');
}
function mlActive(){
  var idx=mlPickIdx(); if(!idx.length) return {idx:[],w:[],names:[]};
  var base=null;
  // 权重按用途归一（0河洛1斗首2些子3江公4玄空）
  var zz=[0.20,0.20,0.10,0.35,0.15], zao=[0.15,0.25,0.10,0.25,0.25];
  return {idx:idx, raw:(typeof mlTypeNow==='string'&&mlTypeNow==='zang'?zz:zao)};
}
function mlNormW(idx,raw){
  var sum=0; idx.forEach(function(k){sum+=raw[k];});
  if(sum<=0) return idx.map(function(){return 1/idx.length;});
  return idx.map(function(k){return raw[k]/sum;});
}
function weightOf(type){ return type==='zang'?[0.20,0.20,0.10,0.35,0.15]:[0.15,0.25,0.10,0.25,0.25]; }
function withHour(info,h){var c={};for(var k in info)c[k]=info[k];c.dG=h[0];c.dZ=h[1];c.gz=h;return c;}
function evaluate(info,shan,type,xmY,fuYears){
  var five=[pHeluo(info,shan),pDoshou(info,shan),pXiezi(info,shan),pJiangGong(info,shan),pXuanKong(info,shan)];
  var idx=mlPickIdx();
  if(!idx.length){ idx=[0,1,2,3,4]; }
  var w=mlNormW(idx,weightOf(type)), sum=0;
  idx.forEach(function(k,i){sum+=SCORE[five[k].lv]*w[i];});
  five.active=idx;
  var lv=sum>=4.25?'大吉':sum>=3.6?'吉':sum>=3.0?'平':sum>=2.0?'凶':'大凶';
  var rs=riSha(info,shan), ny=nianYueSha(info,shan);
  var sz=SHZ[shan], why=[];
  var xmZ=null, xmGz='';
  if(xmY){ xmGz=yearGz(xmY); xmZ=xmGz[1]; }
  if(xmZ){
    if(CHONG[xmZ]===sz) why.push('仙命冲坐山（大忌）');
    if(CHONG[xmZ]===info.dZ) why.push('日支冲仙命');
  }
  var fu=[], fw=[];
  (fuYears||[]).forEach(function(y){
    var g=yearGz(y), z=g[1];
    if(CHONG[z]===info.dZ) fw.push((y)+'年'+g+'（日冲）');
  });
  var gx=GWX[info.dG], zx=ZWX[info.dZ], sx=SHX[shan];
  var fy=[];
  if(sheng(gx,sx)||gx===sx) fy.push('日干扶山'); else fy.push('日干抑山');
  if(sheng(zx,sx)||zx===sx) fy.push('日支扶山'); else fy.push('日支抑山');
  var gr=TYG[info.dG]||[];
  var gui=[];
  if(xmZ && gr.indexOf(xmZ)>=0) gui.push('仙命得天乙贵人');
  if(LUSHEN[info.dG]===xmZ) gui.push('仙命得禄');
  var cap=null;
  if(why.join('').indexOf('仙命冲坐山')>=0) cap='大凶';
  if(rs.indexOf('三丧')>=0||rs.indexOf('红沙')>=0) cap='凶';
  if(ny.indexOf('岁破')>=0) cap='凶';
  if(ny.indexOf('三煞到山')>=0) cap='凶';
  if(cap && SCORE[lv]>SCORE[cap]){ lv=cap; }
  return {five:five,sum:sum.toFixed(2),lv:lv,rs:rs,ny:ny,why:why,fw:fw,fy:fy,gui:gui,xmGz:xmGz};
}
function noteOf(r,type){
  var s=[];
  var lv=r.lv;
  if(r.why.length) s.push('⚠️ '+r.why.join('、')+'，安葬大忌');
  if(r.ny.length) s.push('⚠️ 年月山煞：'+r.ny.join('、'));
  if(r.rs.indexOf('红沙')>=0) s.push('⚠️ 逢红沙，忌动土出行');
  if(r.rs.indexOf('三丧')>=0) s.push('⚠️ 逢三丧，安葬慎用');
  if(type==='zang'){
    if(!r.why.length&&lv==='大吉') s.push('煞静气稳，宜安葬、归葬、立碑');
    else if(lv==='吉') s.push('可用，宜安坟、修墓');
    else if(lv==='平') s.push('中平，非首选，宜缓办');
    else s.push('不宜安葬，另择他日');
  }else{
    if(lv==='大吉') s.push('旺气扶山，宜起基、竖造、修方、立向');
    else if(lv==='吉') s.push('可用，宜兴工、修造');
    else if(lv==='平') s.push('平课，宜小修，不宜大动');
    else s.push('课气不合，不宜动土大兴');
  }
  if(r.fy.join('').indexOf('扶山')>=0&&r.fy.join('').indexOf('抑山')<0) s.push('日课五行全扶山家');
  return s.join('｜');
}
// ---------- 渲染 ----------
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function initUI(){
  var dt=$('mlDate'); if(dt&&!dt.value) dt.value=todayStr();
  var sh=$('mlShan'); if(sh&&!sh.innerHTML) sh.innerHTML=Z24.map(function(c){return '<option value="'+c+'">'+c+'山</option>';}).join('');
  var hr=$('mlHour'); if(hr&&!hr.innerHTML) hr.innerHTML=HOURS.map(function(z,i){return '<option value="'+i+'">'+z+'时（'+(i*2+23)%24+'时前后）</option>';}).join('');
  var run=$('mlRun'); if(run) run.onclick=mlRun;
  var sc=$('mlShiChen'); if(sc) sc.onclick=mlShiChen;
  var bt=$('mlBatch'); if(bt) bt.onclick=mlBatchRun;
  var cp=$('mlCopy'); if(cp) cp.onclick=mlCopy;
  var ex=$('mlExport'); if(ex) ex.onclick=mlExport;
}
var lastText='';
function mlCtx(info,hp,shan,type,xmY,fuYears,r){
  var hh=((23+Number($('mlHour').value||0)*2)%24);
  var typeName=type==='zang'?'安葬 / 迁葬':'造宅 / 兴工';
  var fuName=($('mlName')&&$('mlName').value)||'';
  var xmZoo=xmY?ZOO[ZHI.indexOf(yearGz(xmY)[1])]:'';
  return {info:info,hp:hp,shan:shan,type:type,typeName:typeName,xmY:xmY,fuYears:fuYears,r:r,
          hh:hh<10?('0'+hh):hh,mm:'00',fuName:fuName,xmZoo:xmZoo};
}
function mlRun(){
  var ds=$('mlDate').value, hi=Number($('mlHour').value||0), shan=$('mlShan').value||'子';
  var type=($('mlType')&&$('mlType').value)||'zao';
  if(!mlPickIdx().length){toast('请至少勾选一门流派');return;}
  var info=dayInfo(ds);
  if(!info){toast('该日期不在 2026—2100 数据范围内');return;}
  var hp=hourPillar(info.dG,hi);
  hp0=hp;
  var xmY=Number($('mlXm').value)||0;
  var fuRaw=$('mlFu').value||'';
  var fuYears=fuRaw.split(/[,，\s]+/).filter(function(s){return /^\d{4}$/.test(s);}).slice(0,8).map(Number);
  var r=evalMl(info,shan,type,xmY,fuYears);
  var ctx=mlCtx(info,hp,shan,type,xmY,fuYears,r);
  var typeName=ctx.typeName;
  $('mlBase').innerHTML='<b>'+typeName+'</b>　'+info.ds+'（周'+'日一二三四五六'[new Date(ds+'T00:00:00').getDay()]+'）　'+info.lunTxt
    +'<br>课：'+info.yG+info.yZ+' '+info.mG+info.mZ+' '+info.dG+info.dZ+' '+hp
    +'　坐山：'+shan+'（'+SHX[shan]+'山 · '+SHZ[shan]+'支）';
  var sg=shanGua(shan);
  $('mlShanInfo').innerHTML='山家：<b>'+shan+'山</b>（'+SHX[shan]+'）｜地支 '+SHZ[shan]+'｜山家卦 '+sg.name+'（上'+sg.un+'下'+sg.ln+' 运'+sg.yun+'）｜天心五行 '+(TX24[shan]||SHX[shan]);
  var act=(r.five.active&&r.five.active.length)?r.five.active:[0,1,2,3,4];
  var rows=act.map(function(k){var x=r.five[k];
    return '<tr><td>'+x.n+'</td><td class="ml-lv '+LVCLS[x.lv]+'">'+x.lv+'</td><td>'+esc(x.t)+'</td><td class="ml-note">'+esc(x.note)+'</td></tr>';
  }).join('');
  var actNameArr=act.map(function(k){return NINE[k];});
  var actNames=actNameArr.join(' + ');
  $('mlPillar').innerHTML=pillarHtmlOf(info,hp,shan,type,actNameArr);
  $('mlTable').innerHTML='<div class="ml-scroll"><table class="ml-tb"><thead><tr><th>流派</th><th>吉凶</th><th>论断要点</th><th>古诀</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  $('mlSha').innerHTML='当日神煞：'+(r.rs.length?r.rs.join('、'):'无明显神煞')
    +'<br>年月山煞：'+(r.ny.length?r.ny.join('、'):'无')
    +'<br>仙命福主：'+(r.why.length||r.fw.length?((r.why.join('、')+(r.fw.length?'；福主相冲 '+r.fw.join('、'):''))):'无冲')
    +'<br>五行扶抑：'+r.fy.join('；')+(r.gui.length?('｜'+(r.gui.join('、'))):'');
  $('mlSum').innerHTML='<div class="ml-sum '+LVCLS[r.lv]+'"><strong>'+(act.length===1?'单流派断课':'综合总评')+'：'+r.lv+'</strong>　加权得分 '+r.sum+'　<span class="ml-w">参与：'+actNames+'</span></div>';
  var note=noteOf(r,type);
  $('mlNote').innerHTML='<strong>综合批注：</strong>'+esc(note);
  var reps=buildReports(ctx);
  $('mlReport').innerHTML=reps.map(function(x){
    return '<div class="ml-rpbox"><div class="ml-rp-t">'+(NINE[x.k])+' · 传统格式报告</div><pre class="ml-rp">'+esc(x.t)+'</pre></div>';
  }).join('');
  $('mlSumTable').innerHTML=sumHtml(ctx);
  lastText=buildText(ctx,reps,note);
  $('mlOut').value=lastText;
  $('mlResultWrap').style.display='block';
}
function buildText(ctx,reps,note){
  var info=ctx.info, hp=ctx.hp, r=ctx.r;
  var act=(r.five.active&&r.five.active.length)?r.five.active:[0,1,2,3,4];
  var names=act.map(function(k){return NINE[k];});
  var t='';
  t+='【择日通书 · 十一家综合日课】\n';
  t+='用途：'+ctx.typeName+'\n';
  t+='公历：'+info.ds+'　农历：'+info.lunTxt+'\n';
  t+='四柱：'+info.yG+info.yZ+'年　'+info.mG+info.mZ+'月　'+info.dG+info.dZ+'日　'+hp+'时\n';
  t+='坐山：'+ctx.shan+'山（'+SHX[ctx.shan]+'山）\n';
  if(ctx.xmY) t+='仙命：'+ctx.xmY+'年 '+yearGz(ctx.xmY)+'（'+ZOO[ZHI.indexOf(yearGz(ctx.xmY)[1])]+'）\n';
  if(ctx.fuYears&&ctx.fuYears.length) t+='福主：'+ctx.fuYears.map(function(y){return y+'年'+yearGz(y);}).join('、')+'\n';
  t+='\n---------- 四柱详批 ----------\n';
  t+=pillarTextOf(info,hp,ctx.shan,ctx.type,names);
  t+='\n---------- 分派传统报告 ----------\n\n';
  reps.forEach(function(x){ t+=x.t; });
  t+='---------- 综合 ----------\n';
  t+='总评：'+r.lv+'　加权得分 '+r.sum+'\n';
  t+='批注：'+note+'\n';
  t+=sumText(ctx);
  return t;
}

function mlCopy(){
  if(!lastText){toast('请先排课');return;}
  try{navigator.clipboard.writeText(lastText);toast('日课文本已复制');}catch(e){toast('请长按文本框手动复制');}
}
function mlExport(){
  if(!lastText){toast('请先排课');return;}
  var b=new Blob([lastText],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b); a.download='日课_'+($('mlDate').value||todayStr())+'.txt'; a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},1500);
  toast('已导出 txt');
}
function mlShiChen(){
  var ds=$('mlDate').value, shan=$('mlShan').value||'子', type=($('mlType')&&$('mlType').value)||'zao';
  var info=dayInfo(ds); if(!info){toast('日期超出范围');return;}
  var xmY=Number($('mlXm').value)||0, fuRaw=$('mlFu').value||'';
  var fuYears=fuRaw.split(/[,，\s]+/).filter(function(s){return /^\d{4}$/.test(s);}).slice(0,8).map(Number);
  var rows=[];
  for(var i=0;i<12;i++){
    var hp=hourPillar(info.dG,i);
    hp0=hp; var r=evalMl(withHour(info,hp),shan,type,xmY,fuYears);
    // 时辰单独：时支冲仙命/福主/山
    var tz=ZHI[i], warn=[];
    if(xmY&&CHONG[yearGz(xmY)[1]]===tz) warn.push('时冲仙命');
    if(CHONG[tz]===SHZ[shan]) warn.push('时冲坐山');
    fuYears.forEach(function(y){if(CHONG[yearGz(y)[1]]===tz) warn.push('时冲福主');});
    var idx=i;
    rows.push({h:HOURS[i]+'时',p:hp,s:Number(r.sum)-(warn.length*0.8),w:warn.join('、'),lv:r.lv,rs:r.rs.concat(r.ny).join('、')});
  }
  rows.sort(function(a,b){return b.s-a.s;});
  var html='<div class="ml-scroll"><table class="ml-tb"><thead><tr><th>时辰</th><th>时柱</th><th>评分</th><th>提示</th></tr></thead><tbody>'
    +rows.map(function(x,i){return '<tr><td>'+(i===0?'★ ':'')+x.h+'</td><td>'+x.p+'</td><td>'+x.s.toFixed(2)+'</td><td>'+(x.w?'<span class="ml-x">'+x.w+'</span>':(x.rs?'<span class="ml-note">'+x.rs+'</span>':'宜'))+'</td></tr>';}).join('')
    +'</tbody></table></div><div class="ml-tip">★ 为当日最优时辰；时冲仙命、福主、坐山者已扣分，民俗参考。</div>';
  $('mlShiOut').innerHTML=html;
}
function mlBatchRun(){
  var ds=$('mlDate').value, span=Number(($('mlSpan')&&$('mlSpan').value)||90);
  var shan=$('mlShan').value||'子', type=($('mlType')&&$('mlType').value)||'zao';
  var xmY=Number($('mlXm').value)||0, fuRaw=$('mlFu').value||'';
  var fuYears=fuRaw.split(/[,，\s]+/).filter(function(s){return /^\d{4}$/.test(s);}).slice(0,8).map(Number);
  var start=byDate[ds]; if(start==null){toast('起始日期超出范围');return;}
  var rows=[], n=0;
  for(var i=start;i<DATA.length&&n<span;i++){
    var d=DATA[i], info=dayInfo(d[0]);
    hp0=null; var r=evalMl(info,shan,type,xmY,fuYears);
    var s=Number(r.sum);
    if(r.why.length||r.ny.length) s-=0.6;
    rows.push({ds:d[0],lun:d[3],gz:info.gz,lv:r.lv,s:s,ny:r.ny.concat(r.why).join('、')});
    n++;
  }
  var pool=rows.filter(function(x){return x.lv==='大吉'||x.lv==='吉';});
  var fallback=!pool.length;
  if(!pool.length) pool=rows.filter(function(x){return x.lv==='平';});
  if(!pool.length) pool=rows.slice();
  var good=pool.slice().sort(function(a,b){return b.s-a.s;}).slice(0,20);
  /* 为入榜吉日预排当日吉时：先以五家筛，再以正五行复核否决 */
  good.forEach(function(x){
    var info=dayInfo(x.ds), best=[], all=[];
    for(var hi=0;hi<12;hi++){
      var sc=evalSchools(info,shan,hourPillar(info.dG,hi)[0],ZHI[hi]);
      var tot=sc.good*2+sc.rows.filter(function(y){return y.cat==='mid';}).length;
      all.push({hi:hi,tot:tot,bad:sc.bad});
      if(sc.bad===0){
        var e11=evalHour11(info,shan,hi,type,xmY,fuYears);
        if(!e11.veto) best.push(hi);
      }
    }
    if(!best.length){
      all.sort(function(a,b){return b.tot-a.tot;});
      best=all.filter(function(a){return a.bad===0;}).slice(0,2).map(function(a){return a.hi;});
    }
    var pick=best.slice(0,4).sort(function(a,b){return a-b;});
    x.hours=pick.length?pick.map(function(hi){return HOURS[hi]+'时';}).join('、'):'全日时辰正五行大凶';
    x.hourCls=pick.length?'best':'bad'; x.noUse=!pick.length;
  });
  var html='<div class="ml-tip">共排 '+rows.length+' 天，其中大吉 '+rows.filter(function(x){return x.lv==='大吉';}).length
    +' 天、吉 '+rows.filter(function(x){return x.lv==='吉';}).length+' 天、平 '+rows.filter(function(x){return x.lv==='平';}).length+' 天。'
    +(fallback?'十一家同断下本期无「吉」以上之日，下列为得分最高的前 '+good.length+' 天（平课，可单择流派再看）：':'下列为得分最高的前 '+good.length+' 天（勾一日→下方配时辰、选流派）：')+'</div>'
    +(good.filter(function(x){return x.noUse;}).length?'<div class="ml-tip" style="color:#b03030">其中 '+good.filter(function(x){return x.noUse;}).length+' 天虽日课为吉，但全日十二时辰正五行皆大凶——按「日课首重正五行」，大凶一票否决，不可行用，宜另择他日。</div>':'')
    +'<div class="ml-scroll"><table class="ml-tb"><thead><tr><th>选</th><th>公历</th><th>农历</th><th>日柱</th><th>总评</th><th>得分</th><th>当日吉时</th><th>煞</th></tr></thead><tbody>'
    +good.map(function(x){return '<tr><td class="c"><input type="checkbox" class="mlPickDay" data-ds="'+x.ds+'" style="width:15px;height:15px"></td><td>'+x.ds+'</td><td>'+x.lun+'</td><td>'+x.gz+'</td><td class="ml-lv '+LVCLS[x.lv]+'">'+x.lv+'</td><td>'+x.s.toFixed(2)+'</td><td class="c"><span class="zg-hb '+(x.hourCls||'mid')+'">'+(x.hours||'—')+'</span></td><td class="ml-note">'+(x.ny||'—')+'</td></tr>';}).join('')
    +'</tbody></table></div>';
  $('mlBatchOut').innerHTML=html;
  Array.prototype.forEach.call($('mlBatchOut').querySelectorAll('input.mlPickDay'),function(c){
    c.onchange=function(){
      Array.prototype.forEach.call($('mlBatchOut').querySelectorAll('input.mlPickDay'),function(o){if(o!==c)o.checked=false;});
      if(c.checked) mlPickDay(c.getAttribute('data-ds'));
      else { $('mlPickBox').style.display='none'; var f=$('mlFrame'); if(f) f.srcdoc=''; }
    };
  });
}
/* —— 勾吉日 → 配时辰 → 选流派 → 开日课单（与安葬择日同一套逻辑） —— */
var SCH11=['河洛','斗首','些子','江公','玄空','天心','六壬','大卦','三通','正五行','七政'];
var MLP={ds:'',info:null,shan:'',type:'zao',xmY:0,fuYears:[],hours:[],hi:0};
function mlPickDay(ds){
  var shan=$('mlShan').value||'子', type=($('mlType')&&$('mlType').value)||'zao';
  var xmY=Number($('mlXm').value)||0, fuRaw=$('mlFu').value||'';
  var fuYears=fuRaw.split(/[,，\s]+/).filter(function(s){return /^\d{4}$/.test(s);}).slice(0,8).map(Number);
  var info=dayInfo(ds); if(!info){toast('该日期超出数据范围');return;}
  MLP={ds:ds,info:info,shan:shan,type:type,xmY:xmY,fuYears:fuYears,hours:[],hi:0};
  for(var i=0;i<12;i++){
    var sc=evalHour11(info,shan,i,type,xmY,fuYears);
    sc.warn=zhHourWarn(info,i,shan,xmY,fuYears);
    sc.grade=sc.allGood?'best':(sc.allBad?'bad':'mid');
    MLP.hours.push(sc);
  }
  var best=MLP.hours.filter(function(x){return x.grade==='best';})[0]
        || MLP.hours.filter(function(x){return x.grade==='mid';})[0] || MLP.hours[0];
  MLP.hi=best.hi;
  mlSyncSchools(MLP.hours[MLP.hi]);
  renderMlPick();
}
function mlSyncSchools(sc){
  var ok={}; if(sc) sc.rows.forEach(function(x,k){ if((k===SCH_LEAD)?!sc.veto:(x.cat!=='bad')) ok[k]=1; });
  Array.prototype.forEach.call(document.querySelectorAll('.mlck'),function(c){ c.checked=!!ok[+c.dataset.k]; });
}
function renderMlPick(){
  var h=MLP; if(!h.info) return;
  $('mlPickBox').style.display='block';
  var wk='周'+'日一二三四五六'[new Date(h.ds+'T00:00:00').getDay()];
  var cur=h.hours[h.hi];
  $('mlPickInfo').innerHTML='<div class="zshan"><div><span class="k">已选吉日：</span>'+h.ds+'（'+wk+'）　农历 '+h.info.lunTxt+'　日柱 '+h.info.dG+h.info.dZ+'</div>'
    +'<div><span class="k">四柱：</span>'+h.info.yG+h.info.yZ+'年　'+h.info.mG+h.info.mZ+'月　'+h.info.dG+h.info.dZ+'日　'+cur.hp+'时</div>'
    +'<div><span class="k">坐山：</span>'+(h.shan||'未指定')+'山　<span class="k">用途：</span>'+(h.type==='zang'?'安葬 / 迁葬':'造宅 / 兴工')
    +(h.xmY?('　<span class="k">仙命：</span>'+h.xmY+'年'):'')+(h.fuYears.length?('　<span class="k">福主：</span>'+h.fuYears.join('、')+'年'):'')+'</div></div>';
  /* 当前时辰选流派详判 */
  var tags=SCH_ORDER.map(function(k){var s=cur.rows[k];return '<span class="zg-scl '+s.cat+(k===SCH_LEAD?' lead':'')+'">'+SCH11[k]+'·'+s.lv+'</span>';}).join('');
  var detail=SCH_ORDER.map(function(k){
    var s=cur.rows[k];
    return '<div style="margin-top:3px"><b>'+(k===SCH_LEAD?'正五行（首重）':SCH11[k])+'</b>：'+esc(s.t)+(s.adj?'（'+esc(s.adj)+'）':'')+'</div>';
  }).join('');
  var headTxt=cur.veto?('正五行大凶（'+esc(cur.lead.t)+'）——日课首重正五行，大凶一票否决，此课不取，宜另选吉时')
    :(cur.allGood?'十一家皆吉，可全√上日课单':'有 '+cur.bad+' 家不吉，仅√选吉的流派上日课单')
      +(cur.lead.lv==='凶'?'；正五行小凶，按首重仍列首位、由他派补救':'')
      +(cur.lead.lv==='大吉'||cur.lead.lv==='吉'?'（正五行'+cur.lead.lv+'，首重得吉）':'');
  var schBox='<div class="zg-sch-box"><div class="zg-sch-t">选流派 · 当前时辰（'+cur.hp+'时）断课</div>'
    +'<div class="zg-sch-row">'+tags+'</div><div class="zg-sch-note">'+headTxt+'</div>'+detail+'</div>';
  var legend='<div class="zg-legend"><span class="best">■ 全吉（无一家凶）</span><span class="mid">■ 参半（有吉有凶）</span><span class="bad">■ 全凶（勿用）</span></div>';
  var allVeto=h.hours.length&&h.hours.every(function(r){return r.veto;});
  if(allVeto) legend='<div class="zg-legend" style="background:#fbf1ee;border:1px solid #e3bcb2;border-radius:6px;padding:6px 10px"><span class="bad">■ 本日十二时辰正五行皆大凶，宜另择吉日（此课只能作研究留存，不作行用）</span></div>'+legend;
  var rows=h.hours.map(function(r){
    var on=r.hi===h.hi;
    var tg=SCH_ORDER.map(function(k){var s=r.rows[k];return '<span class="zg-scl '+s.cat+(k===SCH_LEAD?' lead':'')+'">'+SCH11[k]+'</span>';}).join('');
    var gcell={best:'best',mid:'mid',bad:'bad'}[r.grade];
    var gl={best:'全吉',mid:'参半',bad:'全凶'}[r.grade];
    var btn=r.grade==='bad'?'<button class="ghost zd" disabled>'+(r.veto?'正五行大凶':'勿用')+'</button>'
      :'<button class="ghost ml-hpick" data-hi="'+r.hi+'">'+(on?'已选':'选此')+'</button>';
    if(r.veto) btn='<button class="ghost zd" disabled>正五行大凶</button>';
    return '<tr class="'+(on?'on':'')+'" data-hi="'+r.hi+'"><td class="c">'+HOURS[r.hi]+'时</td><td class="c">'+r.hp+'</td>'
      +'<td class="c '+gcell+'">'+gl+'</td><td>'+tg+'</td>'
      +'<td>'+(r.warn.length?'<span style="color:#b03030;font-size:11.5px">'+esc(r.warn.join('；'))+'</span>':'—')+'</td><td class="c">'+btn+'</td></tr>';
  }).join('');
  $('mlHourBox').innerHTML=schBox+legend+'<table class="zg-hour-tb" style="margin-top:6px"><thead><tr><th>时辰</th><th>时柱</th><th>判</th><th>流派判定（十一家）</th><th>时冲忌</th><th>选用</th></tr></thead><tbody>'+rows+'</tbody></table>';
  Array.prototype.forEach.call(document.querySelectorAll('.ml-hpick'),function(b){
    b.onclick=function(){
      h.hi=+b.dataset.hi;
      mlSyncSchools(h.hours[h.hi]);
      renderMlPick();
    };
  });
  var bd=$('mlSheetDoc'), bp=$('mlSheetPrint');
  if(bd) bd.onclick=mlSheet;
  if(bp) bp.onclick=function(){ var f=$('mlFrame'); if(f&&f.contentWindow) window.NativeBook?printSheet(f):f.contentWindow.print(); };
}
/* 当前时辰 · 按勾选流派复算加权（临时同步勾选状态） */
function mlEvalCur(){
  var h=MLP, idx=mlPickIdx(); if(!idx.length) idx=[0,1,2];
  var cks=document.querySelectorAll('.mlck'), prev=[];
  Array.prototype.forEach.call(cks,function(c,i){prev[i]=c.checked; c.checked=idx.indexOf(+c.dataset.k)>=0;});
  var pv=hp0; hp0=h.hours[h.hi].hp;
  var r=evalMl(h.info,h.shan||'子',h.type,h.xmY,h.fuYears);
  hp0=pv;
  Array.prototype.forEach.call(cks,function(c,i){c.checked=prev[i];});
  return r;
}
function mlBuildDoc(r){
  var h=MLP, info=h.info, cur=h.hours[h.hi];
  var idx=schSort(mlPickIdx()); if(!idx.length) idx=[9,0,1];
  if(idx.indexOf(9)<0) idx.unshift(9);
  var leadCat=cur.lead||null;
  var leadWarnTxt=(leadCat&&cur.veto)?('正五行大凶：'+esc(leadCat.t)+'。日课首重正五行，大凶一票否决，此课不取，宜另择吉时或吉日。'):'';
  var leadSoftTxt=(leadCat&&leadCat.lv==='凶'&&!cur.veto)?('正五行小凶：'+esc(leadCat.t)+'。非大凶不弃，须赖他派补救，用事宜慎。'):'';
  var actNames=idx.map(function(k){return (k===SCH_LEAD?'正五行（首重）':NINE[k]);}).join(' + ');
  var wk='周'+'日一二三四五六'[new Date(h.ds+'T00:00:00').getDay()];
  var xmGz=h.xmY?yearGz(h.xmY):'', xmZoo=h.xmY?ZOO[ZHI.indexOf(xmGz[1])]:'';
  var fuTxt=h.fuYears.length?h.fuYears.map(function(y,i){return '福主'+(i+1)+'　'+y+'年'+yearGz(y)+'（属'+ZOO[ZHI.indexOf(yearGz(y)[1])]+'）';}).join('；'):'未填';
  var hp=cur.hp;
  var gzP=[[info.yG,info.yZ],[info.mG,info.mZ],[info.dG,info.dZ],[hp[0],hp[1]]];
  var hourName=ZHI[cur.hi]+'时';
  var hRange=['23:00—01:00','01:00—03:00','03:00—05:00','05:00—07:00','07:00—09:00','09:00—11:00','11:00—13:00','13:00—15:00','15:00—17:00','17:00—19:00','19:00—21:00','21:00—23:00'][cur.hi];
  var rowsHtml=idx.map(function(k){
    var s=cur.rows[k], isLead=(k===SCH_LEAD);
    return '<tr'+(isLead?' style="background:#f7f2e4"':'')+'><td>'+(isLead?'正五行（首重）':esc(s.n))+'</td><td class="lv '+LVCLS[s.lv]+'">'+s.lv+'</td><td>'+esc(s.t)+(s.adj?'（'+esc(s.adj)+'）':'')+'</td><td>'+esc(s.note)+'</td></tr>';
  }).join('');
  var hLv=cur.veto?'大凶':(cur.bad===0&&cur.mid===0?'大吉':(cur.bad===0?'吉':(cur.bad<=2?'平':'凶')));
  var unaIdx=cur.rows.map(function(s,k){return k;}).filter(function(k){return idx.indexOf(k)<0;});
  var unaTxt=unaIdx.length?unaIdx.map(function(k){return SCH11[k]+'（'+cur.rows[k].lv+'）';}).join('、'):'无';
  var note=noteOf(r,h.type);
  var sha=(r.rs.length?r.rs.join('、'):'无明显日辰神煞')+'　｜　年月山煞：'+(r.ny.length?r.ny.join('、'):'无');
  var warnTxt=cur.warn.length?cur.warn.join('；'):'时支不冲仙命、福主、坐山';
  var today=new Date(), oY=today.getFullYear(), oM=String(today.getMonth()+1).padStart(2,'0'), oD=String(today.getDate()).padStart(2,'0');
  var doc='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
    +'*{box-sizing:border-box;margin:0;padding:0}'
    +'body{background:#fff;color:#000;font-family:"KaiTi","STKaiti","AR PL UKai CN","楷体",serif;-webkit-print-color-adjust:exact}'
    +'.page{width:210mm;min-height:297mm;margin:0 auto;background:#fff;color:#000;padding:13mm 18mm 11mm;font-size:15px;line-height:1.8}'
    +'h1{text-align:center;font-size:31px;letter-spacing:8px;font-weight:700;margin-bottom:6px}'
    +'.sub{text-align:center;font-size:13.5px;letter-spacing:4px;margin-bottom:12px}'
    +'.rule{border-top:1.6px solid #000;margin:4px 0 3px}.rule2{border-top:.6px solid #000;margin-bottom:9px}'
    +'p{margin:3px 0}.hl{font-weight:700}'
    +'table{width:100%;border-collapse:collapse;margin:6px 0;font-size:13.5px}'
    +'th,td{border:1px solid #000;padding:5px 6px;vertical-align:middle}'
    +'th{background:#f0f0f0;white-space:nowrap}'
    +'td.c{text-align:center;white-space:nowrap}'
    +'.lv{font-weight:700;white-space:nowrap}'
    +'.sign{margin-top:14px;text-align:right;line-height:2}'
    +'@page{size:A4;margin:0}'+'@media print{html,body{background:#fff!important;color:#000!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}*{color:#000!important;background:#fff!important;border-color:#000!important;box-shadow:none!important;text-shadow:none!important}table th,table td{border-color:#000!important}iframe,button{display:none!important}}'
    +'</style></head><body><div class="page">'
    +'<h1>多流派日课单</h1><div class="sub">'+(h.type==='zang'?'安葬　迁葬　择吉':'造宅　兴工　择吉')+'</div>'
    +'<div class="rule"></div><div class="rule2"></div>'
    +'<p>用途：<span class="hl">'+(h.type==='zang'?'安葬 / 迁葬':'造宅 / 兴工')+'</span>　坐山：<span class="hl">'+(h.shan||'未指定')+'山</span></p>'
    +'<p>仙命：<span class="hl">'+(h.xmY?h.xmY+'年　'+xmGz+'（属'+xmZoo+'）':'未填')+'</span></p>'
    +'<p>福主：<span class="hl">'+esc(fuTxt)+'</span></p>'
    +'<p>用事：公历 <span class="hl">'+h.ds+'（'+wk+'）</span>　农历 '+esc(info.lunTxt)+'</p>'
    +'<p>吉时：<span class="hl">'+hourName+'　'+hRange+'</span>　时柱 '+hp+'</p>'
    +(leadWarnTxt?'<p style="color:#b03030;font-weight:700">⚠ 正五行大凶　'+leadWarnTxt+'</p>':'')
    +(leadSoftTxt?'<p style="font-weight:700">△ 正五行小凶　'+leadSoftTxt+'</p>':'')
    +'<table><thead><tr><th></th><th>年柱</th><th>月柱</th><th>日柱</th><th>时柱</th></tr></thead><tbody>'
    +'<tr><td>天干</td><td class="c">'+gzP[0][0]+'</td><td class="c">'+gzP[1][0]+'</td><td class="c">'+gzP[2][0]+'</td><td class="c">'+gzP[3][0]+'</td></tr>'
    +'<tr><td>地支</td><td class="c">'+gzP[0][1]+'</td><td class="c">'+gzP[1][1]+'</td><td class="c">'+gzP[2][1]+'</td><td class="c">'+gzP[3][1]+'</td></tr>'
    +'</tbody></table>'
    +'<p style="margin-top:6px"><span class="hl">参与流派：</span>'+esc(actNames)+'</p>'
    +'<p><span class="hl">未取流派：</span>'+esc(unaTxt)+'</p>'
    +'<table><thead><tr><th>流派</th><th>吉凶</th><th>论断要点</th><th>古诀</th></tr></thead><tbody>'+rowsHtml+'</tbody></table>'
    +'<p><span class="hl">时课定评：</span><b>'+hLv+'</b>　（时课十一家：吉 '+cur.good+' · 平 '+cur.mid+' · 凶 '+cur.bad+'）'+(leadWarnTxt?'　<span style="color:#b03030;font-weight:700">〔正五行大凶，此课不取〕</span>':'')+'</p>'
    +'<p><span class="hl">日柱总评：</span>'+r.lv+'　加权得分 '+r.sum+'　（'+esc(actNames)+'）</p>'
    +'<p><span class="hl">批注：</span>'+esc(note)+'</p>'
    +'<p><span class="hl">神煞：</span>'+esc(sha)+'</p>'
    +'<p><span class="hl">时辰冲忌：</span>'+esc(warnTxt)+'</p>'
    +'<p style="margin-top:6px"><span class="hl">取用次序：</span>日课首重正五行，正五行大凶者不取；小凶非弃，须他派补救，再参河洛、斗首、些子、江公、玄空等派。</p>'
    +'<p style="margin-top:8px">本单依河洛、斗首、些子、江公、玄空、天心、六壬、玄空大卦、三通地理、正五行、七政四余等传统民俗择日法推算，各派师传互有出入，仅供文化研究与参考，用事宜请专业先生复核。</p>'
    +'<div class="sign">择日通书<br>开具：'+oY+'-'+oM+'-'+oD+'</div>'
    +'</div></body></html>';
  return doc;
}
function mlSheet(){
  var h=MLP; if(!h.info){toast('请先在吉日表里勾选一个吉日');return;}
  var r=mlEvalCur(); h.r=r;
  var f=$('mlFrame'); if(f) f.srcdoc=mlBuildDoc(r);
}
/* —— 四柱详批 + 合局 —— */
var ZHI_ORDER='子丑寅卯辰巳午未申酉戌亥';
function shiShenOf(riGan,g){
  var rw=GWX[riGan], tw=GWX[g];
  if(rw===tw) return '比肩（同我）';
  if(SHENG[tw]===rw) return '印星（生我）';
  if(SHENG[rw]===tw) return '食伤（我生）';
  if(KE[tw]===rw) return '官杀（克我）';
  if(KE[rw]===tw) return '财星（我克）';
  return '';
}
function zhiRole(riGan,z){
  var rw=GWX[riGan], zw=ZWX[z];
  if(zw===rw) return '禄旺之地（同我）';
  if(SHENG[zw]===rw) return '印绶之地（生我）';
  if(SHENG[rw]===zw) return '食伤之地（我生）';
  if(KE[zw]===rw) return '官杀之地（克我）';
  if(KE[rw]===zw) return '财地（我克）';
  return '';
}
function sanHeGroup(z){ // 返回 [组名, 组内三支]
  var g={'水':['申','子','辰'],'木':['亥','卯','未'],'火':['寅','午','戌'],'金':['巳','酉','丑']};
  for(var k in g){ if(g[k].indexOf(z)>=0) return [k,g[k]]; }
  return null;
}
var LIU_HE={'子':'丑','丑':'子','寅':'亥','亥':'寅','卯':'戌','戌':'卯','辰':'酉','酉':'辰','巳':'申','申':'巳','午':'未','未':'午'};
var LIU_HAI={'子':'未','未':'子','丑':'午','午':'丑','寅':'巳','巳':'寅','卯':'辰','辰':'卯','申':'亥','亥':'申','酉':'戌','戌':'酉'};
var GAN_HE={'甲':'己','己':'甲','乙':'庚','庚':'乙','丙':'辛','辛':'丙','丁':'壬','壬':'丁','戊':'癸','癸':'戊'};
var GAN_CHONG={'甲':'庚','庚':'甲','乙':'辛','辛':'乙','丙':'壬','壬':'丙','丁':'癸','癸':'丁'};
function hejuOf(ganList,zhiList){
  var out=[], zu=[];
  zhiList.forEach(function(z){ if(zu.indexOf(z)<0) zu.push(z); });
  var gu=[];
  ganList.forEach(function(g){ if(gu.indexOf(g)<0) gu.push(g); });
  var groups={};
  zu.forEach(function(z){var g=sanHeGroup(z); if(g){ (groups[g[0]]=groups[g[0]]||[]).push(z); }});
  Object.keys(groups).forEach(function(k){
    var arr=groups[k];
    if(arr.length>=3) out.push({t:'三合'+k+'局（'+arr.join('')+'）',k:'吉',n:'三合成局，气聚有情，主福力厚、事易成'});
    else if(arr.length===2) out.push({t:'半合'+k+'局（'+arr.join('')+'）',k:'吉',n:'半合虽成，力减三分，可用而不厚'});
  });
  var hui={'巳午未':'南方火','申酉戌':'西方金','亥子丑':'北方水','寅卯辰':'东方木'};
  Object.keys(hui).forEach(function(k){
    var need=k.split('').every(function(z){return zu.indexOf(z)>=0;});
    if(need) out.push({t:'三会'+hui[k]+'（'+k+'）',k:'吉',n:'三会成方，气最专，旺极须防太过'});
  });
  for(var i=0;i<zu.length;i++)for(var j=i+1;j<zu.length;j++){
    if(LIU_HE[zu[i]]===zu[j]) out.push({t:'六合（'+zu[i]+zu[j]+'）',k:'吉',n:'六合，和合有情，主成事顺、人和'});
    if(CHONG[zu[i]]===zu[j]) out.push({t:'相冲（'+zu[i]+zu[j]+'）',k:'凶',n:'支冲气散，主变动、反复、应期不稳'});
    if(LIU_HAI[zu[i]]===zu[j]) out.push({t:'相害（'+zu[i]+zu[j]+'）',k:'凶',n:'六害，主暗损、小人、隔阻'});
  }
  var xing=[['寅','巳','申'],['丑','戌','未'],['子','卯']];
  xing.forEach(function(g){
    var has=g.every(function(z){return zu.indexOf(z)>=0;});
    if(has) out.push({t:'三刑（'+g.join('')+'）',k:'凶',n:'三刑全见，主刑伤、口舌、病讼'});
  });
  var selfXing=[];
  zu.forEach(function(z){ if(['辰','午','酉','亥'].indexOf(z)>=0 && zhiList.filter(function(x){return x===z;}).length>=2) selfXing.push(z); });
  if(selfXing.length) out.push({t:'自刑（'+selfXing.join('')+'）',k:'凶',n:'自刑，主自招烦恼、内耗'});
  for(var a=0;a<gu.length;a++)for(var b=a+1;b<gu.length;b++){
    if(GAN_HE[gu[a]]===gu[b]) out.push({t:'天干合（'+gu[a]+gu[b]+'）',k:'吉',n:'干合化气，主和顺、得助'});
    if(GAN_CHONG[gu[a]]===gu[b]) out.push({t:'天干冲（'+gu[a]+gu[b]+'）',k:'凶',n:'干冲，主争竞、变动'});
  }
  if(!out.length) out.push({t:'四柱无显合无显冲',k:'平',n:'格局平顺，无成局亦无破损'});
  return out;
}
function pillarRows(info,hp,shan,type){
  var dG=info.dG, dZ=info.dZ;
  var arr=[
    {n:'年柱',gz:info.yG+info.yZ,g:info.yG,z:info.yZ},
    {n:'月柱',gz:info.mG+info.mZ,g:info.mG,z:info.mZ},
    {n:'日柱',gz:dG+dZ,g:dG,z:dZ},
    {n:'时柱',gz:hp,g:hp[0],z:hp[1]}
  ];
  var s=SHX[shan], sz=SHZ[shan];
  return arr.map(function(p){
    var txt='';
    if(p.n==='年柱'){
      txt='年为根基、天时、远运，管久远祸福。'+(sheng(ZWX[p.z],s)?'年支生扶山家，根基有气。':(CHONG[p.z]===sz?'年支冲山（岁破之属），久后必应，大忌。':'年支与山家不合，久远气弱。'));
    }else if(p.n==='月柱'){
      txt='月为提纲、月令，统全局旺衰寒暖。'+(sheng(ZWX[p.z],s)||ZWX[p.z]===s?'月令扶山，课气有根，做事有力。':'月令不扶山，课气偏弱，须靠日时补。');
    }else if(p.n==='日柱'){
      txt='日为主事之柱，直面山家、仙命、福主。'+(KE[GWX[p.g]]&&KE[GWX[p.g]]===s?'日干克山，主事之柱失和，不宜大用。':(sheng(GWX[p.g],s)||GWX[p.g]===s?'日干扶山，主事得力，为全课之要。':'日干与山家平平，无大扶亦无大损。'));
    }else{
      txt='时为发用、应期，管快慢迟速。'+(type==='zang'?(sheng(ZWX[p.z],s)||ZWX[p.z]===s?'时支合山，葬后应吉较速。':'时支与山不合，应期较缓。'):(sheng(ZWX[p.z],s)?'时支生山，发福快。':'时支平山，应期平常。'));
    }
    return {n:p.n,gz:p.gz,ss:shiShenOf(dG,p.g),zr:zhiRole(dG,p.z),txt:txt};
  });
}
function lpNote(name,shan){
  var m={河洛:'河洛以河图生成数论四柱：干支生扶山家者为有情，克泄者为对待不合；年为先天之数，日为主事之数。',
   斗首:'斗首以坐山斗首五行为体，四柱天干化气分武财、贪官、破鬼、廉子，喜生旺元辰，忌破鬼当权。',
   些子:'些子重卦气吊星，四柱看阴阳些子是否相合；合者为贵，错配为闲。',
   江公:'江公重神煞避忌，四柱先看岁破、月破、红沙、三丧、重丧，叠煞则凶，贵德解煞为上。',
   玄空:'玄空看四柱卦气与山向合十、生成，忌反吟伏吟、上山下水。',
   正五行:'正五行以二十四山正五行为体，先看山家月令旺相休囚，再以四柱干支生扶山家，避冲山、三煞、岁破。',
   七政四余:'七政四余以日月五星与四余照临山向论吉凶，吉曜到山到向为得气，凶曜临方为受灾。'};
  return m[name]||'';
}
function pillarHtmlOf(info,hp,shan,type,actNames){
  var rows=pillarRows(info,hp,shan,type);
  var h='';
  rows.forEach(function(r){
    h+='<div class="ml-pl"><div class="ml-pl-h"><b>'+r.n+'</b>　'+r.gz+'　<span class="ml-w">十神 '+r.ss+'｜'+r.zr+'</span></div><div class="ml-pl-b">'+esc(r.txt)+'</div></div>';
  });
  var hj=hejuOf([info.yG,info.mG,info.dG,hp[0]],[info.yZ,info.mZ,info.dZ,hp[1]]);
  h+='<div class="ml-pl"><div class="ml-pl-h"><b>合局 · 冲刑害</b></div><div class="ml-pl-b">'
    + hj.map(function(x){return '<span class="ml-jj '+(x.k==='吉'?'ml-j':(x.k==='凶'?'ml-x':'ml-p'))+'">'+x.t+'</span><span class="ml-w">（'+x.n+'）</span>';}).join('<br>')
    +'</div></div>';
  if(actNames&&actNames.length){
    h+='<div class="ml-pl"><div class="ml-pl-h"><b>各流派对四柱的看法</b></div><div class="ml-pl-b">'
      + actNames.map(function(n){return '<div><b>'+n+'：</b>'+esc(lpNote(n,shan))+'</div>';}).join('')
      +'</div></div>';
  }
  return h;
}
function pillarTextOf(info,hp,shan,type,actNames){
  var rows=pillarRows(info,hp,shan,type);
  var t='';
  rows.forEach(function(r){ t+=r.n+'：'+r.gz+'（十神'+r.ss+'，'+r.zr+'）\n　'+r.txt+'\n'; });
  var hj=hejuOf([info.yG,info.mG,info.dG,hp[0]],[info.yZ,info.mZ,info.dZ,hp[1]]);
  t+='合局/冲刑害：\n';
  hj.forEach(function(x){ t+='　· '+x.t+'（'+x.k+'）— '+x.n+'\n'; });
  if(actNames&&actNames.length){ t+='各流派看法：\n'; actNames.forEach(function(n){t+='　'+n+'：'+lpNote(n,shan)+'\n';}); }
  return t;
}

/* ================= 十一家流派（河洛·斗首·些子·江公·玄空·天心·六壬·大卦·三通·正五行·七政四余） ================= */
/* ==================== 正五行择日 ==================== */
var ZW_WANG={'寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水','子':'水','丑':'土'};
var ZW_ZXN={'子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'};
function zwSanShaZhi(yZ){
  if('寅午戌'.indexOf(yZ)>=0) return ['亥','子','丑'];
  if('申子辰'.indexOf(yZ)>=0) return ['巳','午','未'];
  if('巳酉丑'.indexOf(yZ)>=0) return ['寅','卯','辰'];
  return ['申','酉','戌'];
}
function zwWangShuai(sw,mZ){
  var w=ZW_WANG[mZ]||'土';
  if(sw===w) return {t:'旺',v:2.0};
  if(SHENG[w]===sw) return {t:'相',v:1.0};
  if(SHENG[sw]===w) return {t:'休',v:-0.4};
  if(KE[sw]===w) return {t:'囚',v:-0.8};
  return {t:'死',v:-1.0};
}
function zwRel(x,sw){
  if(!x) return {t:'—',v:0};
  if(SHENG[x]===sw) return {t:'生山',v:1.0};
  if(x===sw) return {t:'比和',v:0.8};
  if(SHENG[sw]===x) return {t:'泄山',v:-0.6};
  if(KE[sw]===x) return {t:'山财',v:0.4};
  return {t:'克山',v:-0.6};
}
function pZhengWuXing(info,shan){
  var sw=SHX[shan]||'土', sz=SHZ[shan];
  /* 时辰复算以 hp0 为准；日课层面（hp0 未设）固定以子时位占位，避免因他页时辰下拉而漂移 */
  var hp=(hp0&&hp0.length>1)?hp0:hourPillar(info.dG,0);
  var ws=zwWangShuai(sw,info.mZ);
  var sc=2.0+ws.v, ok=[], bad=[], det=[];
  det.push('坐山「'+shan+'」正五行属'+sw+'，'+info.mZ+'月山家'+ws.t);
  if(ws.v>=1.5) ok.push('月令旺相，山家有气');
  if(ws.v<=-1.0) bad.push('月令'+ws.t+'，山家失气');
  var cols=[[info.yG,info.yZ,'年'],[info.mG,info.mZ,'月'],[info.dG,info.dZ,'日'],[hp[0],hp[1],'时']];
  cols.forEach(function(c){
    var r1=zwRel(GWX[c[0]]||'土',sw), r2=zwRel(ZW_ZXN[c[1]]||'土',sw);
    sc+=r1.v+r2.v;
    det.push(c[2]+'柱 '+c[0]+c[1]+'　干'+r1.t+'('+r1.v.toFixed(1)+')　支'+r2.t+'('+r2.v.toFixed(1)+')');
    if(r1.v<0) bad.push(c[2]+'干'+r1.t);
    if(r2.v<0) bad.push(c[2]+'支'+r2.t);
  });
  cols.forEach(function(c){
    var d=DS[c[0]]; if(!d) return;
    if(SHENG[d]===sw||d===sw){ sc+=0.5; det.push(c[2]+'干'+c[0]+'化气'+d+'，扶山'); }
    else if(KE[d]===sw){ sc-=0.6; det.push(c[2]+'干'+c[0]+'化气'+d+'，克山'); bad.push(c[2]+'干化气克山'); }
  });
  var zs=[info.yZ,info.mZ,info.dZ,hp[1]];
  ['申子辰','亥卯未','寅午戌','巳酉丑'].forEach(function(j){
    var n=0; j.split('').forEach(function(z){ if(zs.indexOf(z)>=0) n++; });
    if(n<3) return;
    var w=j==='申子辰'?'水':j==='亥卯未'?'木':j==='寅午戌'?'火':'金';
    if(SHENG[w]===sw||w===sw){ sc+=1.2; ok.push('四柱成'+j+w+'局，生扶山家'); }
    else if(KE[w]===sw){ sc-=1.5; bad.push('四柱成'+j+w+'局，克伐山家'); }
    det.push('四柱成'+j+'（'+w+'局）');
  });
  if(CHONG[info.dZ]===sz){ sc-=3.0; bad.push('日支'+info.dZ+'冲坐山'+sz+'（冲山大忌）'); }
  if(CHONG[info.yZ]===sz){ sc-=2.4; bad.push('年支'+info.yZ+'冲山（岁破到山）'); }
  if(CHONG[info.mZ]===sz){ sc-=2; bad.push('月支'+info.mZ+'冲山（月破）'); }
  if(zwSanShaZhi(info.yZ).indexOf(sz)>=0){ sc-=2.4; bad.push('年三煞临'+sz+'方（三煞到山）'); }
  var gj=zwGjScan({yg:info.yG,yz:info.yZ,mg:info.mG,mz:info.mZ,dg:info.dG,dz:info.dZ,hg:hp[0],hz:hp[1]});
  var skSel=(($('mlSk')&&$('mlSk').value)||'');
  var sk=zwSkAnalyze({yG:info.yG,yZ:info.yZ,mG:info.mG,mZ:info.mZ,dG:info.dG,dZ:info.dZ},hp,shan,skSel);
  if(gj.hits.length){ sc+=Math.min(1.2,gj.hits.length*0.4); if(ok.length<3) ok.push('成 '+gj.hits.slice(0,2).join('、')+' 格'); }
  if(sk&&sk.hitW.length){ sc+=0.4; }
  if(sk&&sk.hitS.length){ sc+=0.4; }
  if(sk&&sk.war.length){ sc-=0.6; bad.push('水口墓库受冲'); }
  var lv=sc>=5.2?'大吉':sc>=3.6?'吉':sc>=2.0?'平':sc>=0.5?'凶':'大凶';
  /* 冲山、岁破、三煞一犯即弃：直判大凶（对应「大凶才否决」的取用口径） */
  var hard=bad.some(function(x){ return x.indexOf('冲')>=0||x.indexOf('三煞')>=0||x.indexOf('岁破')>=0; });
  if(hard) lv='大凶';
  var t='';
  if(ok.length) t+='吉：'+ok.slice(0,2).join('；');
  if(bad.length) t+=(t?'。':'')+'忌：'+bad.slice(0,2).join('；');
  if(!t) t='课气中和，无冲无煞，小修可用';
  if(gj.hits.length) t+='｜成格'+gj.hits.length+'条';
  return {n:'正五行',lv:lv,t:t,note:'论山先看旺相，用课须补龙扶山；冲山、三煞、岁破一犯即弃',sc:sc.toFixed(2),det:det,gj:gj,sk:sk};
}
function rpZhengWuXing(ctx){
  var info=ctx.info, shan=ctx.shan, r=pZhengWuXing(info,shan);
  var t=rpHead(ctx);
  t+='正五行日课吉凶鉴定\n\n';
  t+='坐山：'+shan+'山　正五行属'+SHX[shan]+'　山支'+SHZ[shan]+'\n';
  t+='四柱：'+info.yG+info.yZ+'年　'+info.mG+info.mZ+'月　'+info.dG+info.dZ+'日　'+ctx.hp+'时\n\n';
  t+='逐项推演：\n';
  (r.det||[]).forEach(function(x){ t+='· '+x+'\n'; });
  t+='\n综合：'+r.lv+'（课气评分 '+r.sc+'）\n';
  t+='论断：'+r.t+'\n';
  t+='古诀：'+r.note+'\n\n';
  t+='【择日格局集锦 · 四柱自动配格】\n';
  if(r.gj&&r.gj.hits.length){
    t+='命中 '+r.gj.hits.length+' 格：'+r.gj.hits.join('、')+'\n';
  }else{
    t+='本课四柱未入集锦所列格局。\n';
  }
  t+='（依《择日格局集锦》原稿逐条比对：年干支、节令月、日干支、时干支）\n\n';
  if(r.sk){
    t+='【天盘双山水口秘本】\n';
    t+='水口（天盘）：'+r.sk.n+'　口诀：'+r.sk.t+'\n';
    t+='宜旺天干：'+(r.sk.w.length?r.sk.w.join('、'):'无')+'｜课中得：'+(r.sk.hitW.length?r.sk.hitW.join('、'):'无')+'\n';
    t+='宜生天干：'+(r.sk.s.length?r.sk.s.join('、'):'无')+'｜课中得：'+(r.sk.hitS.length?r.sk.hitS.join('、'):'无')+'\n';
    t+='墓库卦位：'+(r.sk.mu.length?r.sk.mu.join('、'):'无（本双山无墓库条）')+'\n';
    if(r.sk.war.length) r.sk.war.forEach(function(w){ t+='⚠ '+w+'\n'; });
    t+='（民间手抄水口秘层，仅供研读，不作实操依据）\n\n';
  }
  return t;
}

/* ================= 正五行 · 择日格局集锦（依《择日格局集锦.docx》原稿） ================= */
/* 判定上下文：yg 年干 yz 年支 mg 月干 mz 月支(节令) dg 日干 dz 日支 hg 时干 hz 时支 */
var ZW_GJ_MU={寅:1,卯:2,辰:3,巳:4,午:5,未:6,申:7,酉:8,戌:9,亥:10,子:11,丑:12};
function zwGjCtx(o){
  var g=[o.yg,o.mg,o.dg,o.hg].join('');
  var z=[o.yz,o.mz,o.dz,o.hz];
  return {yg:o.yg,yz:o.yz,mg:o.mg,mz:o.mz,dg:o.dg,dz:o.dz,hg:o.hg,hz:o.hz,
    gz:o.dg+o.dz,hgz:o.hg+o.hz,gans:g,zhi:z,ng:o.ng,zhiS:z.join('')};
}
function zwHas(st,set){ for(var i=0;i<set.length;i++){ if(st.indexOf(set[i])<0) return false; } return true; }
function zwJu(c,lm){ /* 三合局全（四支） */
  var z=c.zhi;
  return zwHas(z,lm.split(''));
}
function zwLZ(dg){ return {甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'}[dg]; }
function zwSameX(n){ /* 四干中同字 n 个 */ return function(c){ var s=c.gans,m=0; '甲乙丙丁戊己庚辛壬癸'.split('').forEach(function(x){ var k=s.split(x).length-1; if(k>=n) m=Math.max(m,k); }); return m>=n; }; }
var ZW_GEJU=[
/* —— 甲乙木日 —— */
['岁德吉日',(c)=>c.dg==='甲'&&(c.yg==='甲'||c.yg==='己')],
['岁德合日',(c)=>c.dg==='乙'&&(c.yg==='乙'||c.yg==='庚')],
['曲直仁寿',(c)=>'甲乙'.indexOf(c.dg)>=0&&('寅卯辰'.indexOf(c.dz)>=0||'亥卯未'.indexOf(c.dz)>=0)],
['海上锦帆',(c)=>c.dg==='甲'&&zwJu(c,'寅午戌')],
['扶桑倒影',(c)=>c.dg==='甲'&&zwJu(c,'申子辰')],
['天德吉日',(c)=>(c.dg==='甲'&&c.mz==='未')||(c.dg==='乙'&&c.mz==='亥')||(c.dz==='寅'&&c.mz==='酉')],
['拱禄拱贵',(c)=>c.gz==='甲寅'&&c.hz==='子'],
['月德吉日',(c)=>c.dg==='甲'&&'卯未亥'.indexOf(c.mz)>=0],
['月德合日',(c)=>c.dg==='乙'&&'巳酉丑'.indexOf(c.mz)>=0],
['贰拾肆气',(c)=>c.gz==='甲子'&&c.hgz==='癸亥'],
['六甲趋乾',(c)=>c.dg==='甲'&&c.hz==='亥'],
['天帝吉日',(c)=>(c.dz==='卯'&&c.mz==='卯')||(c.dz==='寅'&&c.mz==='寅')],
['日出扶桑',(c)=>c.dg==='甲'&&'寅卯'.indexOf(c.hz)>=0],
['天后吉日',(c)=>c.dg==='甲'&&'卯未亥'.indexOf(c.mz)>=0],
['玉兔望月',(c)=>c.dz==='卯'&&c.hz==='未'],
['天赦吉日',(c)=>(c.gz==='甲午'&&'巳午未'.indexOf(c.mz)>=0)||(c.gz==='甲子'&&'亥子丑'.indexOf(c.mz)>=0)],
['沧龙驾海',(c)=>c.gz==='甲辰'&&zwJu(c,'申子辰')],
['母仓吉日',(c)=>'寅卯'.indexOf(c.dz)>=0&&'巳午未'.indexOf(c.mz)>=0],
['时归日禄',(c)=>c.dz==='寅'&&c.hg==='甲'],
['月恩吉日',(c)=>(c.dg==='甲'&&c.mz==='子')||(c.dg==='乙'&&c.mz==='亥')],
['三德聚会',(c)=>'甲己'.indexOf(c.dg)>=0&&c.mz==='未'],
['益后吉日',(c)=>(c.dz==='寅'&&c.mz==='午')||(c.dz==='卯'&&c.mz==='申')],
['三德开花',(c)=>(c.dz==='寅'&&'丙丁'.indexOf(c.hg)>=0)||(c.dg==='乙'&&c.hz==='卯')],
['续世吉日',(c)=>(c.dz==='寅'&&c.mz==='辰')||(c.dz==='卯'&&c.mz==='午')],
['荣华高迁',(c)=>'甲乙'.indexOf(c.dg)>=0&&'寅卯辰'.indexOf(c.mz)>=0&&'寅卯'.indexOf(c.hz)>=0],
['三合吉日',(c)=>(c.dz==='寅'&&'午戌'.indexOf(c.mz)>=0)||(c.dz==='卯'&&'未亥'.indexOf(c.mz)>=0)],
['风云际会',(c)=>c.zhi.slice().sort().join('')===['寅','卯','辰','巳'].sort().join('')],
['六合吉日',(c)=>(c.dz==='寅'&&c.mz==='亥')||(c.dz==='卯'&&c.mz==='戌')],
['龙虎排衙',(c)=>(c.dz==='寅'&&c.hz==='辰')||(c.dz==='辰'&&c.hz==='寅')],
['天地合日',(c)=>c.gz==='甲寅'||c.gz==='乙卯'],
['魁罡指南',(c)=>(c.gz==='甲辰'||c.gz==='癸丑')&&'巳午未'.indexOf(c.hz)>=0],
['金马嘶凤',(c)=>(c.gz==='甲午'||c.gz==='庚午')&&c.hz==='巳'],
['三奇贵日',(c)=>zwHas(c.gans,'甲戊庚')],
['龙虎朝天',(c)=>'寅辰'.indexOf(c.dz)>=0&&c.hz==='亥'],
['重印逢财',(c)=>c.gz==='甲辰'&&c.hgz==='壬申'],
['日禄归时',(c)=>zwLZ(c.dg)===c.hz],
['青云得路',(c)=>zwLZ(c.dg)===c.hz],
['日贵居时',(c)=>(c.dg==='甲'&&'丑未'.indexOf(c.hz)>=0)||(c.dg==='乙'&&c.hz==='申')||('丑未'.indexOf(c.dz)>=0&&'甲戊庚'.indexOf(c.hg)>=0)],
['六乙鼠贵',(c)=>c.dg==='乙'&&c.hz==='子'],
['罗纹交贵',(c)=>(c.gz==='甲子'&&c.hgz==='乙丑')||(c.gz==='己巳'&&c.hgz==='壬申')],
['胞胎逢印',(c)=>(c.dg==='甲'&&c.hgz==='癸酉')||(c.dg==='庚'&&c.hgz==='己卯')||(c.gz==='己巳'&&c.hgz==='壬申')],
['纳粟秦名',(c)=>(c.mz==='卯'&&c.hgz==='辛巳')||(c.gz==='己丑'&&c.hgz==='乙丑')],
['虎卧凤阁',(c)=>(c.dz==='寅'&&c.hz==='酉')||(c.dz==='酉'&&c.hz==='寅')],
['天干双清（两干不杂）',(c)=>{var u={};c.gans.split('').forEach(x=>u[x]=(u[x]||0)+1);var k=Object.keys(u);return k.length===2&&k.every(x=>u[x]===2);}],
/* —— 丙丁火日 —— */
['岁德吉日（丙）',(c)=>c.dg==='丙'&&(c.yg==='丙'||c.yg==='辛')],
['岁德合日（丁）',(c)=>c.dg==='丁'&&(c.yg==='丁'||c.yg==='壬')],
['日出中天',(c)=>c.dg==='丙'&&c.hz==='午'],
['风月双清',(c)=>(c.dz==='巳'&&c.hz==='未')||(c.dz==='未'&&c.hz==='巳')||c.gz==='己未'],
['焰上有礼',(c)=>'巳丙午丁未'.indexOf(c.dg)>=0&&zwJu(c,'寅午戌')],
['日月齐明',(c)=>c.dz==='午'&&c.hz==='未'],
['水通天河',(c)=>'丙午丁未'.indexOf(c.gz)>=0&&'壬癸'.indexOf(c.hg)>=0],
['海上洋照',(c)=>c.dg==='丙'&&c.mz==='未'&&zwJu(c,'申子辰')],
['南域显达',(c)=>'丙丁'.indexOf(c.dg)>=0&&zwHas(c.zhi,'巳午未')],
['上海阳光',(c)=>c.dg==='丙'&&zwJu(c,'申子辰')],
['二德开花',(c)=>c.dg==='丙'&&c.mz==='寅'&&c.hgz==='丁卯'],
['宫过长生',(c)=>c.dg==='丁'&&c.hgz==='壬申'],
['财遇长生',(c)=>c.dg==='丙'&&c.hz==='寅'],
['真武当权',(c)=>c.dz==='午'&&'壬癸'.indexOf(c.hg)>=0],
['日丽天门',(c)=>c.dg==='丙'&&c.hz==='亥'],
['禄马同乡',(c)=>(c.gz==='丁卯'&&c.hz==='巳')||(c.gz==='壬午'&&c.hz==='辰')],
['日照龙门',(c)=>c.dg==='丙'&&c.hz==='辰'],
['蛇入龙宫',(c)=>(c.dz==='巳'&&c.hz==='辰')||(c.dz==='辰'&&c.hz==='巳')],
['禄元临宫',(c)=>c.dg==='丙'&&c.hz==='巳'],
['天德吉日（丙丁）',(c)=>(c.dg==='丙'&&c.mz==='戌')||(c.dg==='丁'&&c.mz==='寅')||(c.dz==='巳'&&c.mz==='卯')||(c.dg==='丙'&&c.mz==='巳')||(c.dg==='丁'&&c.mz==='辰')],
['天德合日（丙丁）',(c)=>(c.dz==='巳'&&c.mz==='卯')||(c.dg==='丙'&&c.mz==='巳')||(c.dg==='丁'&&c.mz==='辰')],
['月德吉日（丙丁）',(c)=>(c.dg==='丙'&&'寅午戌'.indexOf(c.mz)>=0)||(c.dg==='丁'&&'寅午戌'.indexOf(c.mz)>=0)],
['月德合日（丁）',(c)=>c.dg==='丁'&&'辰申子'.indexOf(c.mz)>=0],
/* —— 戊己土日 —— */
['岁德吉日（戊）',(c)=>c.dg==='戊'&&(c.yg==='戊'||c.yg==='癸')],
['岁德合日（己）',(c)=>c.dg==='己'&&(c.yg==='甲'||c.yg==='己')],
['天赦吉日（戊）',(c)=>(c.gz==='戊寅'&&'寅卯辰'.indexOf(c.mz)>=0)||(c.gz==='戊申'&&'申酉戌'.indexOf(c.mz)>=0)],
['龙蛇聚会',(c)=>c.dz==='辰'&&c.hz==='巳'],
['龙马负图',(c)=>c.dz==='辰'&&c.hz==='午'],
['龙虎排衙（辰）',(c)=>c.dz==='辰'&&c.hz==='寅'],
['龙吟凤阁（龙飞凤格）',(c)=>c.dz==='辰'&&c.hz==='酉'],
['飞龙在天（龙跃天门）',(c)=>c.dz==='辰'&&c.hz==='亥'],
['天开地闢',(c)=>(c.dz==='丑'&&c.hz==='子')||(c.dz==='子'&&c.hz==='丑')],
['日照寒潭',(c)=>c.gz==='己未'&&c.mz==='酉'&&'申酉'.indexOf(c.hz)>=0],
['凤月双清',(c)=>c.gz==='己未'],
['信全稼穑',(c)=>'戊己'.indexOf(c.dg)>=0&&['辰','戌','丑','未'].every(z=>c.zhi.indexOf(z)>=0)],
['人民吉日',(c)=>c.gz==='戊寅'||c.gz==='己卯'],
['上海菎崙',(c)=>c.dg==='戊'&&zwJu(c,'申子辰')],
['天德吉日（己）',(c)=>(c.dg==='戊'&&c.mz==='申')||(c.dg==='己'&&c.mz==='未')||(c.dg==='己'&&c.mz==='午')],
['天德合日（戊己）',(c)=>(c.dg==='戊'&&c.mz==='申')||(c.dg==='己'&&c.mz==='未')],
['月恩吉日（戊己）',(c)=>(c.dg==='戊'&&c.mz==='午')||(c.dg==='己'&&c.mz==='巳')],
['益后吉日（土日）',(c)=>(c.dz==='丑'&&c.mz==='辰')||(c.dz==='未'&&c.mz==='巳')||(c.dz==='辰'&&c.mz==='戌')||(c.dz==='戌'&&c.mz==='亥')],
['续世吉日（土日）',(c)=>(c.dz==='丑'&&c.mz==='寅')||(c.dz==='未'&&c.mz==='卯')||(c.dz==='辰'&&c.mz==='申')||(c.dz==='戌'&&c.mz==='酉')],
['母仓吉日（土日）',(c)=>'辰戌丑未'.indexOf(c.dz)>=0&&'申酉戌'.indexOf(c.mz)>=0],
['六合吉日（土日）',(c)=>(c.dz==='丑'&&c.mz==='亥')||(c.dz==='辰'&&c.mz==='酉')||(c.dz==='未'&&c.mz==='午')||(c.dz==='戌'&&c.mz==='卯')],
/* —— 庚辛金日 —— */
['岁德吉日（庚）',(c)=>c.dg==='庚'&&(c.yg==='乙'||c.yg==='庚')],
['岁德合日（辛）',(c)=>c.dg==='辛'&&(c.yg==='丙'||c.yg==='辛')],
['库合同情',(c)=>c.dg==='庚'&&c.hz==='丑'],
['忠臣入庙',(c)=>c.gz==='庚戌'&&c.hgz==='丁丑'],
['六阴朝阳（阴阳朝位）',(c)=>c.dg==='辛'&&'戌子'.indexOf(c.hz)>=0],
['贵人逢印',(c)=>'申酉'.indexOf(c.dz)>=0&&'戌亥'.indexOf(c.hz)>=0],
['金凤嘶风',(c)=>c.dz==='酉'&&c.hz==='巳'],
['金鸡唱马',(c)=>c.dz==='酉'&&c.hz==='午'],
['金凤朝阳',(c)=>c.dz==='酉'&&c.hz==='午'],
['龙凤双飞',(c)=>c.dz==='酉'&&c.hz==='辰'],
['西方提瑞',(c)=>c.dz==='酉'&&c.hz==='酉'],
['从革主义',(c)=>'庚辛'.indexOf(c.dg)>=0&&zwJu(c,'巳酉丑')],
['太白登殿',(c)=>'庚辛'.indexOf(c.dg)>=0&&zwHas(c.zhi,'辰丑酉')],
['门充驿马',(c)=>c.gz==='庚子'&&c.hgz==='丁丑'],
['高官显爵',(c)=>c.gz==='甲寅'&&c.hgz==='辛未'],
['金马嘶凤（庚）',(c)=>c.gz==='庚午'&&c.hz==='巳'],
['天德吉日（庚辛）',(c)=>(c.dz==='申'&&c.mz==='卯')||(c.dg==='辛'&&c.mz==='巳')||(c.dg==='庚'&&c.mz==='丑')||(c.dg==='庚'&&c.mz==='亥')||(c.dz==='申'&&c.mz==='子')],
['天德合日（庚辛）',(c)=>(c.dg==='庚'&&c.mz==='亥')||(c.dg==='辛'&&c.mz==='戌')||(c.dz==='申'&&c.mz==='子')],
['月德吉日（庚辛）',(c)=>(c.dg==='庚'&&'巳酉丑'.indexOf(c.mz)>=0)||(c.dg==='辛'&&'寅午戌'.indexOf(c.mz)>=0)],
['月德合日（辛）',(c)=>c.dg==='辛'&&'寅午戌'.indexOf(c.mz)>=0],
['母仓吉日（金日）',(c)=>'申酉'.indexOf(c.dz)>=0&&'亥子'.indexOf(c.mz)>=0],
['月恩吉日（辛庚）',(c)=>(c.dg==='辛'&&'未丑'.indexOf(c.mz)>=0)||(c.dg==='庚'&&'辰戌'.indexOf(c.mz)>=0)],
['益后吉日（金日）',(c)=>(c.dz==='申'&&c.mz==='未')||(c.dz==='酉'&&c.mz==='酉')],
['续世吉日（金日）',(c)=>(c.dz==='申'&&c.mz==='巳')||(c.dz==='酉'&&c.mz==='未')],
['三合吉日（金日）',(c)=>(c.dz==='申'&&'巳子'.indexOf(c.mz)>=0)||(c.dz==='酉'&&'辰巳'.indexOf(c.mz)>=0)],
['六合吉日（金日）',(c)=>(c.dz==='申'&&c.mz==='巳')||(c.dz==='酉'&&c.mz==='辰')],
['五月金综',(c)=>c.mz==='午'&&zwHas(c.gans,'辛壬癸')],
/* —— 壬癸水日 —— */
['岁德吉日（壬）',(c)=>c.dg==='壬'&&(c.yg==='丁'||c.yg==='壬')],
['岁德合日（癸）',(c)=>c.dg==='癸'&&(c.yg==='戊'||c.yg==='癸')],
['润下智临',(c)=>('壬癸'.indexOf(c.dg)>=0&&zwJu(c,'申子辰'))||('亥子'.indexOf(c.dz)>=0&&'亥子'.indexOf(c.mz)>=0)],
['剑冲牛斗',(c)=>c.gz==='壬申'&&c.hgz==='辛丑'],
['步上青云',(c)=>'壬癸'.indexOf(c.dg)>=0&&(c.mz==='子'||c.mz==='亥')&&'申辰丑'.indexOf(c.hz)>=0],
['双龙聚会',(c)=>c.gz==='壬辰'&&c.hz==='辰'],
['地支顺流',(c)=>['子丑寅卯','丑寅卯辰','寅卯辰巳','卯辰巳午','巳午未申','未申酉戌','申酉戌亥','酉戌亥子','戌亥子丑','亥子丑寅'].indexOf(c.zhi.join(''))>=0],
['禄贵支驰',(c)=>c.gz==='癸卯'&&c.hz==='卯'],
['财官双美',(c)=>c.gz==='癸巳'],
['圣人配齐',(c)=>('壬午'.indexOf(c.gz)>=0||'癸丑'.indexOf(c.gz)>=0)&&'丙癸'.indexOf(c.hg)>=0],
['花红柳绿',(c)=>c.gz==='壬午'&&c.hgz==='癸未'&&'寅卯辰'.indexOf(c.mz)>=0],
['花柳逢春',(c)=>'壬午癸未'.indexOf(c.gz)>=0&&c.hz==='申'],
['天清地宝',(c)=>c.gz==='壬申'&&c.hgz==='辛亥'],
['富贵到从',(c)=>c.gz==='壬寅'&&c.hz==='卯'],
['富贵由从',(c)=>c.gz==='壬寅'&&c.mz==='丑'&&c.hz==='卯'],
['拔茅莲茹',(c)=>(c.dg==='壬'&&c.hg==='乙')||(c.dg==='癸'&&c.hg==='甲')],
['三奇贵日（壬癸辛）',(c)=>zwHas(c.gans,'壬癸辛')],
['天德吉日（壬癸）',(c)=>(c.dg==='壬'&&c.mz==='辰')||(c.dg==='癸'&&c.mz==='申')||(c.dz==='亥'&&c.mz==='午')],
['天德合日（壬癸）',(c)=>(c.dg==='壬'&&c.mz==='寅')||(c.dz==='亥'&&c.mz==='酉')],
['月德吉日（壬癸）',(c)=>(c.dg==='壬'&&'申午卯'.indexOf(c.mz)>=0)||(c.dg==='癸'&&'寅午戌'.indexOf(c.mz)>=0)],
['母仓吉日（水日）',(c)=>'亥子'.indexOf(c.dz)>=0&&'寅卯'.indexOf(c.mz)>=0],
['月恩吉日（壬癸）',(c)=>(c.dg==='壬'&&c.mz==='申')||(c.dg==='癸'&&c.mz==='酉')],
['益后吉日（水日）',(c)=>(c.dz==='子'&&c.mz==='寅')||(c.dz==='亥'&&c.mz==='丑')],
['续世吉日（水日）',(c)=>(c.dz==='亥'&&c.mz==='亥')||(c.dz==='子'&&c.mz==='丑')],
['三合吉日（水日）',(c)=>(c.dz==='亥'&&'卯未'.indexOf(c.mz)>=0)||(c.dz==='子'&&'辰申'.indexOf(c.mz)>=0)],
['六合吉日（水日）',(c)=>(c.dz==='亥'&&c.mz==='寅')||(c.dz==='子'&&c.mz==='丑')],
['魁罡指南（癸丑）',(c)=>c.gz==='癸丑'&&'巳午'.indexOf(c.hz)>=0],
/* —— 杂吉神锦格（以四柱整体论） —— */
['天干三朋（三光之格）',(c)=>zwSameX(3)(c)],
['天干一气',(c)=>zwSameX(4)(c)],
['地支一气',(c)=>c.zhi.every(z=>z===c.zhi[0])],
['天干三奇（乙丙丁）',(c)=>zwHas(c.gans,'乙丙丁')],
['地下三奇（甲戊庚）',(c)=>zwHas(c.gans,'甲戊庚')],
['人中三奇（辛壬癸）',(c)=>zwHas(c.gans,'辛壬癸')],
['圣人登殿',(c)=>zwHas(c.zhi,'子午卯酉')],
['天地同流',(c)=>['己巳','壬寅','丁未','甲辰'].indexOf(c.gz)>=0],
['地支双清',(c)=>{var u={};c.zhi.forEach(x=>u[x]=(u[x]||0)+1);var k=Object.keys(u);return k.length===2&&k.every(x=>u[x]===2);}],
['地支三明',(c)=>{var u={};c.zhi.forEach(x=>u[x]=(u[x]||0)+1);return Object.keys(u).some(x=>u[x]>=3);}],
['隔干三朋',(c)=>c.yg===c.dg&&c.dg===c.hg],
['隔支三明',(c)=>c.yz===c.dz&&c.dz===c.hz],
['三十春格（长生三位）',(c)=>c.zhi.filter(z=>['寅','申','巳','亥'].indexOf(z)>=0).length>=3]
];
function zwGjScan(o){
  var c=zwGjCtx(o), hits=[];
  ZW_GEJU.forEach(function(g){
    var ok=false; try{ ok=!!g[1](c); }catch(e){ ok=false; }
    if(ok) hits.push(g[0]);
  });
  return {c:c,hits:hits};
}
/* ================= 天盘双山水口秘本（依《壬子.docx》原稿） ================= */
var ZW_SK=[
 {n:'壬子',t:'辛丁甲旺',wang:['辛','丁','甲'],sheng:[],mu:['巽','坤']},
 {n:'癸丑',t:'巽　坤墓',wang:[],sheng:[],mu:['巽','坤']},
 {n:'艮寅',t:'乙丁庚生',wang:[],sheng:['乙','丁','庚'],mu:[]},
 {n:'甲卯',t:'癸辛丙旺',wang:['癸','辛','丙'],sheng:[],mu:[]},
 {n:'乙辰',t:'坤　乾墓',wang:[],sheng:[],mu:['坤','乾']},
 {n:'巽巳',t:'丁辛壬生',wang:[],sheng:['丁','辛','壬'],mu:[]},
 {n:'丙午',t:'乙癸庚旺',wang:['乙','癸','庚'],sheng:[],mu:[]},
 {n:'丁未',t:'乾　艮墓',wang:[],sheng:[],mu:['乾','艮']},
 {n:'坤申',t:'辛癸甲生',wang:[],sheng:['辛','癸','甲'],mu:[]},
 {n:'庚酉',t:'丁乙壬旺',wang:['丁','乙','壬'],sheng:[],mu:[]},
 {n:'辛戌',t:'艮　巽墓',wang:[],sheng:[],mu:['艮','巽']},
 {n:'乾亥',t:'癸乙丙生',wang:[],sheng:['癸','乙','丙'],mu:[]}
];
/* 墓库卦所辖山/支：乾亥、坤申、艮寅、巽巳 */
var ZW_GUA={乾:['乾','亥'],坤:['坤','申'],艮:['艮','寅'],巽:['巽','巳']};
function zwSkAnalyze(o,hp,shan,skName){
  if(!skName) return null;
  var it=null; ZW_SK.forEach(function(x){ if(x.n===skName) it=x; });
  if(!it) return null;
  var gans=[o.yg,o.mg,o.dg,hp[0]], zhis=[o.yz,o.mz,o.dz,hp[1]];
  var hitW=it.wang.filter(function(g){return gans.indexOf(g)>=0;});
  var hitS=it.sheng.filter(function(g){return gans.indexOf(g)>=0;});
  var war=[];
  it.mu.forEach(function(gua){
    var inSit=ZW_GUA[gua]||[];
    var dzHit=zhis.filter(function(z){return inSit.indexOf(z)>=0;});
    if(dzHit.length) war.push('墓库卦「'+gua+'」见'+dzHit.join('、')+'（水口墓库受冲，宜慎）');
  });
  return {n:it.n,t:it.t,it:it,w:it.wang,s:it.sheng,mu:it.mu,hitW:hitW,hitS:hitS,war:war};
}
/* ================= 罗盘视图 · 天盘双山水口层 ================= */
var ZW_SK_SVG=null;
var ZW_SHAN24=['子','癸','丑','艮','寅','甲','卯','乙','辰','巽','巳','丙','午','丁','未','坤','申','庚','酉','辛','戌','乾','亥','壬'];
function lpsBuild(){
  var host=document.getElementById('lpsDisc'); if(!host||host.dataset.built) return;
  var R=0, out='';
  /* 天盘双山：字头一律朝内；双山仍在外、口诀紧贴内侧，每格 30°，壬子中心 0° */
  ZW_SK.forEach(function(x,i){
    var a=i*30-7.5;
    out+='<div class="lps-cell" style="transform:rotate('+(a+180)+'deg) translateY(132px)">'
      +'<span class="lps-kj">'+x.t+'</span><b class="lps-sk">'+x.n+'</b></div>';
  });
  /* 十二扇区分隔线：每 30° 一条，划出双山格 */
  for(var i=0;i<12;i++){
    var bb=i*30+15;
    out+='<div class="lps-div" style="transform:rotate('+bb+'deg) translateY(-132px)"></div>';
  }
  host.innerHTML=out+'<div class="lps-core"></div><div class="lps-n">天盘·纳水</div>';
  host.dataset.built='1';
}
try{window.lpsBuild=lpsBuild;}catch(e){}

/* ==================== 七政四余择日 ==================== */
var QZ_SHAN=['子','癸','丑','艮','寅','甲','卯','乙','辰','巽','巳','丙','午','丁','未','坤','申','庚','酉','辛','戌','乾','亥','壬'];
var QZ_STAR=[
  {k:'太阳',wx:'火',j:2.0},{k:'太阴',wx:'水',j:1.3},
  {k:'木星',wx:'木',j:1.7},{k:'金星',wx:'金',j:1.2},{k:'水星',wx:'水',j:1.0},
  {k:'火星',wx:'火',j:-0.9},{k:'土星',wx:'土',j:-1.0},
  {k:'紫气',wx:'木',j:1.0},{k:'月孛',wx:'水',j:-0.7},{k:'罗睺',wx:'火',j:-1.0},{k:'计都',wx:'土',j:-0.9}
];
var QZ_R=Math.PI/180;
function qzMoonLon(jd){
  var T=(jd-2451545)/36525;
  var Lp=218.3164477+481267.88123421*T-0.0015786*T*T;
  var D=(297.8501921+445267.1114034*T-0.0018819*T*T)*QZ_R;
  var M=(357.5291092+35999.0502909*T-0.0001536*T*T)*QZ_R;
  var Mp=(134.9633964+477198.8675055*T+0.0087414*T*T)*QZ_R;
  var F=(93.2720950+483202.0175233*T-0.0036539*T*T)*QZ_R;
  var lon=Lp
    +6.288774*Math.sin(Mp)+1.274027*Math.sin(2*D-Mp)+0.658314*Math.sin(2*D)
    +0.213618*Math.sin(2*Mp)-0.185116*Math.sin(M)-0.114332*Math.sin(2*F)
    +0.058793*Math.sin(2*D-2*Mp)+0.057066*Math.sin(2*D-M-Mp)+0.053322*Math.sin(2*D+Mp)
    +0.045758*Math.sin(2*D-M)+0.041024*Math.sin(2*Mp-M)+0.034720*Math.sin(2*D-2*M)
    +0.030465*Math.sin(2*D+M)+0.015758*Math.sin(2*D-2*F)+0.015326*Math.sin(2*D-M-2*F);
  return {lon:((lon%360)+360)%360, lat:5.128*Math.sin(F), prec:'精确'};
}
function qzPos(jd){
  var T=(jd-2451545)/36525, o={};
  o['太阳']={lon:hlSunLon(jd),lat:0};
  o['太阴']=qzMoonLon(jd);
  o['水星']={lon:((252.250906+149472.6746358*T)%360+360)%360,lat:0};
  o['金星']={lon:((181.979099+58517.81538729*T)%360+360)%360,lat:0};
  o['火星']={lon:((355.45332+19140.30268499*T)%360+360)%360,lat:0};
  o['木星']={lon:((34.40438+3034.74612775*T)%360+360)%360,lat:0};
  o['土星']={lon:((50.07587+1222.49362085*T)%360+360)%360,lat:0};
  var om=125.0445479-1934.1362891*T+0.0020754*T*T;
  o['罗睺']={lon:((om%360)+360)%360,lat:0};
  o['计都']={lon:(((om+180)%360)+360)%360,lat:0};
  var ap=83.3532465+4069.0137287*T-0.010320*T*T;
  o['月孛']={lon:(((ap+180)%360)+360)%360,lat:0};
  var qi=320.0-12.8571428*((jd-2451545)/365.2422);
  o['紫气']={lon:((qi%360)+360)%360,lat:0};
  return o;
}
function qzEq(lon,lat,jd){
  var T=(jd-2451545)/36525, eps=(23.43929111-0.0130041667*T)*QZ_R;
  var l=lon*QZ_R, b=(lat||0)*QZ_R;
  var ra=Math.atan2(Math.sin(l)*Math.cos(eps)-Math.tan(b)*Math.sin(eps),Math.cos(l));
  var dec=Math.asin(Math.sin(b)*Math.cos(eps)+Math.cos(b)*Math.sin(eps)*Math.sin(l));
  return {ra:((ra/QZ_R)%360+360)%360, dec:dec/QZ_R};
}
function qzAltAz(H,dec,phi){
  var h=H*QZ_R, d=dec*QZ_R, p=phi*QZ_R;
  var alt=Math.asin(Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(h))/QZ_R;
  var az=Math.atan2(Math.sin(h),Math.cos(h)*Math.sin(p)-Math.tan(d)*Math.cos(p))/QZ_R;
  return {alt:alt, az:((az+180)%360+360)%360};
}
function qzGST(jd){
  var T=(jd-2451545)/36525;
  return ((280.46061837+360.98564736629*(jd-2451545)+0.000387933*T*T-T*T*T/38710000)%360+360)%360;
}
function pQiZheng(info,shan){
  var lat=Number((($('qzLat')&&$('qzLat').value)||26.6));
  var lon=Number((($('qzLon')&&$('qzLon').value)||108.05));
  if(!(lat>-66&&lat<66)) lat=26.6;
  var hi=Number((($('mlHour')&&$('mlHour').value)||0));
  var hh=(23+hi*2+1)%24;
  var y=+info.ds.slice(0,4), m=+info.ds.slice(5,7), d=+info.ds.slice(8,10);
  var jd=Date.UTC(y,m-1,d,hh)/86400000+2440587.5-8/24;
  var lst=qzGST(jd)+lon;
  var pos=qzPos(jd);
  var sIdx=QZ_SHAN.indexOf(shan); if(sIdx<0) sIdx=0;
  var xIdx=(sIdx+12)%24;
  var shC=sIdx*15, xiC=xIdx*15;
  var rows=[], sc=2.6, ok=[], bad=[], sw=SHX[shan]||'土';
  QZ_STAR.forEach(function(st){
    var p=pos[st.k]; if(!p) return;
    var eq=qzEq(p.lon,p.lat,jd);
    var H=((lst-eq.ra+540)%360)-180;
    var aa=qzAltAz(H,eq.dec,lat);
    var idx=Math.floor(((aa.az+7.5)%360)/15)%24;
    var dh=Math.abs(((aa.az-shC+540)%360)-180);
    var dx=Math.abs(((aa.az-xiC+540)%360)-180);
    var rel='', v=0;
    if(aa.alt<0){ rel='伏'; }
    else if(dh<=7.5){ rel='到山'; v=st.j*1.4; }
    else if(dx<=7.5){ rel='到向'; v=st.j*0.9; }
    else if(Math.min(dh,dx)<=15){ rel='近山'; v=st.j*0.45; }
    if(v){
      if(SHENG[st.wx]===sw||st.wx===sw) v*=1.2;
      else if(KE[st.wx]===sw) v*=1.15;
      sc+=v;
      (v>0?ok:bad).push(st.k+rel+'（方位'+aa.az.toFixed(0)+'°·'+QZ_SHAN[idx]+'山）');
    }
    rows.push({k:st.k,lon:p.lon,az:aa.az,alt:aa.alt,shan:QZ_SHAN[idx],rel:rel,v:v});
  });
  var lv=sc>=4.4?'大吉':sc>=3.5?'吉':sc>=2.4?'平':sc>=1.4?'凶':'大凶';
  var t='';
  if(ok.length) t+='吉曜：'+ok.slice(0,3).join('、');
  if(bad.length) t+=(t?'。':'')+'凶曜：'+bad.slice(0,3).join('、');
  if(!t) t='十一曜皆不照山向，天星无功';
  return {n:'七政四余',lv:lv,t:t,note:'吉星到山到向则福禄骈臻，凶曜临方则灾咎立至',sc:sc.toFixed(2),rows:rows,lat:lat,lon:lon,hh:hh,lst:lst};
}
function rpQiZheng(ctx){
  var info=ctx.info, shan=ctx.shan, r=pQiZheng(info,shan);
  var sIdx=QZ_SHAN.indexOf(shan), xIdx=(sIdx+12)%24;
  var t=rpHead(ctx);
  t+='七政四余天星择日\n\n';
  t+='用事地：北纬'+r.lat.toFixed(2)+'°　东经'+r.lon.toFixed(2)+'°\n';
  t+='取时：'+ctx.hp+'时（约 '+r.hh+' 时）地方恒星时 '+r.lst.toFixed(1)+'°\n';
  t+='坐山：'+shan+'山（方位'+(sIdx*15)+'°）　向：'+QZ_SHAN[xIdx]+'山（方位'+(xIdx*15)+'°）\n';
  t+='山家正五行：'+SHX[shan]+'\n\n';
  t+='曜　黄经　方位　高度　所在山　照临\n';
  (r.rows||[]).forEach(function(x){
    t+=x.k+'　'+x.lon.toFixed(1)+'°　'+x.az.toFixed(0)+'°　'+x.alt.toFixed(0)+'°　'+x.shan+'山　'+(x.rel||'—')+'\n';
  });
  t+='\n综合：'+r.lv+'（天星评分 '+r.sc+'）\n';
  t+='论断：'+r.t+'\n';
  t+='古诀：'+r.note+'\n';
  t+='推步说明：太阳、太阴按天文黄经精算；五星取平黄经（误差数度，仅作参考）；罗睺、计都、月孛、紫气按古法周期推步。\n\n';
  return t;
}

var NINE=['河洛','斗首','些子','江公','玄空','天心五行','大六壬','玄空大卦','三通地理','正五行','七政四余'];
/* 日课首重正五行：正五行列首位、权重最高，并有取舍优先权 */
var SCH_ORDER=[9,0,1,2,3,4,5,6,7,8,10];
var SCH_LEAD=9;
function schSort(idx){ return idx.slice().sort(function(a,b){return SCH_ORDER.indexOf(a)-SCH_ORDER.indexOf(b);}); }
var W9=[0.15,0.20,0.10,0.20,0.15,0.10,0.08,0.12,0.15,0.35,0.12];
var W9Z=[0.20,0.20,0.10,0.30,0.15,0.10,0.08,0.12,0.15,0.42,0.14];

/* —— 卦与数 —— */
var BG_NUM={'乾':9,'兑':4,'离':3,'震':8,'巽':2,'坎':7,'艮':6,'坤':1};
var BG_WX={'乾':'金','兑':'金','离':'火','震':'木','巽':'木','坎':'水','艮':'土','坤':'土'};
var GAN_GUA={'甲':'乾','乙':'坤','丙':'艮','丁':'兑','戊':'坎','己':'离','庚':'震','辛':'巽','壬':'乾','癸':'坤'};
var ZHI_GUA={'子':'坎','丑':'艮','寅':'艮','卯':'震','辰':'巽','巳':'巽','午':'离','未':'坤','申':'坤','酉':'兑','戌':'乾','亥':'乾'};
var G64={'乾乾':'乾','乾兑':'履','乾离':'同人','乾震':'无妄','乾巽':'姤','乾坎':'讼','乾艮':'遁','乾坤':'否',
'兑乾':'夬','兑兑':'兑','兑离':'革','兑震':'随','兑巽':'大过','兑坎':'困','兑艮':'咸','兑坤':'萃',
'离乾':'大有','离兑':'睽','离离':'离','离震':'噬嗑','离巽':'鼎','离坎':'未济','离艮':'旅','离坤':'晋',
'震乾':'大壮','震兑':'归妹','震离':'丰','震震':'震','震巽':'恒','震坎':'解','震艮':'小过','震坤':'豫',
'巽乾':'小畜','巽兑':'中孚','巽离':'家人','巽震':'益','巽巽':'巽','巽坎':'涣','巽艮':'渐','巽坤':'观',
'坎乾':'需','坎兑':'节','坎离':'既济','坎震':'屯','坎巽':'井','坎坎':'坎','坎艮':'蹇','坎坤':'比',
'艮乾':'大畜','艮兑':'损','艮离':'贲','艮震':'颐','艮巽':'蛊','艮坎':'蒙','艮艮':'艮','艮坤':'剥',
'坤乾':'泰','坤兑':'临','坤离':'明夷','坤震':'复','坤巽':'升','坤坎':'师','坤艮':'谦','坤坤':'坤'};
var GONG_GUA={'子':'坎','癸':'坎','壬':'坎','丑':'艮','艮':'艮','寅':'艮','甲':'震','卯':'震','乙':'震',
'辰':'巽','巽':'巽','巳':'巽','丙':'离','午':'离','丁':'离','未':'坤','坤':'坤','申':'坤','庚':'兑','酉':'兑','辛':'兑','戌':'乾','乾':'乾','亥':'乾'};
var HLG={'甲':9,'己':9,'乙':8,'庚':8,'丙':7,'辛':7,'丁':6,'壬':6,'戊':5,'癸':5};
var HLZ={'子':9,'午':9,'丑':8,'未':8,'寅':7,'申':7,'卯':6,'酉':6,'辰':5,'戌':5,'巳':4,'亥':4};
var TX24={'艮':'金','丁':'金','酉':'金','辰':'金','壬':'木','寅':'木','辛':'木','未':'木','巽':'木',
'丙':'水','癸':'水','卯':'水','乾':'水','庚':'火','午':'火','乙':'火','丑':'火','亥':'火',
'甲':'土','戌':'土','巳':'土','子':'土','坤':'土','申':'土'};
var DSW24={'壬':'土','子':'土','巽':'土','巳':'土','辛':'土','戌':'土','艮':'木','寅':'木','丁':'木','未':'木','癸':'火','丑':'火','丙':'火','午':'火','乾':'火','亥':'火','甲':'水','卯':'水','坤':'水','申':'水','乙':'金','辰':'金','庚':'金','酉':'金'};
var CS_MAP={'金':'巳','木':'亥','水':'申','火':'寅','土':'申'};
var CS12=['长生','沐浴','冠带','临官','帝旺','衰','病','死','墓','绝','胎','养'];
var JIGONG={'甲':'寅','乙':'辰','丙':'巳','丁':'未','戊':'巳','己':'未','庚':'申','辛':'戌','壬':'亥','癸':'丑'};

function guaOf(gz){
  if(!gz||gz.length<2) return null;
  var up=GAN_GUA[gz[0]], low=ZHI_GUA[gz[1]];
  if(!up||!low) return null;
  var un=BG_NUM[up], ln=BG_NUM[low];
  return {up:up,low:low,un:un,ln:ln,name:G64[up+low]||(up+low),yun:((un+ln-1)%9)+1,wx:BG_WX[up],lwx:BG_WX[low]};
}
function shanGua(shan){
  var i=Z24.indexOf(shan); if(i<0) i=0;
  var xiang=Z24[(i+12)%24];
  var low=GONG_GUA[shan]||'坎', up=GONG_GUA[xiang]||'离';
  var un=BG_NUM[up], ln=BG_NUM[low];
  return {up:up,low:low,un:un,ln:ln,name:G64[up+low]||(up+low),yun:((un+ln-1)%9)+1,wx:BG_WX[up],lwx:BG_WX[low]};
}
function hlNum(gz){var s=(HLG[gz[0]]||0)+(HLZ[gz[1]]||0); var n=s%9; return n===0?9:n;}
function numWX(n){return {1:'水',2:'火',3:'木',4:'金',5:'土',6:'水',7:'火',8:'木',9:'金'}[n]||'土';}
function relWX(a,b){ if(!a||!b) return ''; if(a===b) return '比和'; if(SHENG[a]===b) return '生入'; if(SHENG[b]===a) return '生出'; if(KE[a]===b) return '克入'; if(KE[b]===a) return '克出'; return ''; }
function xunKong(gz){var g=GAN.indexOf(gz[0]),z=ZHI.indexOf(gz[1]); var zs=(z-g+12)%12; return [ZHI[(zs+10)%12],ZHI[(zs+11)%12]];}
function changsheng(wx,z){var s=CS_MAP[wx]; if(!s) return ''; var off=(ZHI.indexOf(z)-ZHI.indexOf(s)+12)%12; return CS12[off];}
function tongGua(a,b){ // 两组卦数是否交通：合十、合五、生成、比和
  if(!a||!b) return false;
  if(a.un===b.un&&a.ln===b.ln) return true;
  var s1=a.un+b.un, s2=a.ln+b.ln;
  if(s1===10||s2===10) return true;
  if(s1===5||s2===5||s1===15||s2===15) return true;
  var pair=[[1,6],[6,1],[2,7],[7,2],[3,8],[8,3],[4,9],[9,4],[5,10],[10,5]];
  for(var i=0;i<pair.length;i++){ if((a.un===pair[i][0]&&b.ln===pair[i][1])||(a.ln===pair[i][0]&&b.un===pair[i][1])) return true; }
  return false;
}

/* —— 新增四家判定 —— */
function pTianXin(info,shan){
  var sx=TX24[shan]||SHX[shan], dx=DS[info.dG], rel=relWX(dx,sx), lv,t,note;
  if(rel==='生入'){lv='大吉';t='日干化气'+dx+'生山家'+sx;note='生入为旺，主发福';}
  else if(rel==='比和'){lv='吉';t='日干化气与山家同属'+sx;note='比和扶山';}
  else if(rel==='克入'){lv='凶';t='日干化气'+dx+'克山家'+sx;note='克入主损丁破财';}
  else if(rel==='生出'){lv='平';t='山家'+sx+'生日干'+dx+'，气泄';note='泄气平平';}
  else {lv='平';t='山家'+sx+'克日干'+dx+'，克出';note='克出退气';}
  return {n:'天心五行',lv:lv,t:t,note:note};
}
function liurenPlate(info,hp){
  var mzi=ZHI.indexOf(info.mZ), jiang=(13-mzi+12)%12, shi=ZHI.indexOf(hp[1]), tp={};
  for(var i=0;i<12;i++){ tp[ZHI[i]]=ZHI[(jiang+((i-shi+12)%12))%12]; }
  return {jiang:ZHI[jiang],tp:tp,shi:ZHI[shi]};
}
function pLiuRen(info,shan){
  var hv=(hp0&&hp0.length>1)?hp0:null;
  var PL=liurenPlate(info,hv||(info.dG+info.dZ)), tp=PL.tp;
  var jg=JIGONG[info.dG]||'寅';
  var k1={lo:jg,up:tp[jg]}, k2={lo:tp[jg],up:tp[tp[jg]]}, k3={lo:info.dZ,up:tp[info.dZ]}, k4={lo:tp[info.dZ],up:tp[tp[info.dZ]]};
  var ks=[k1,k2,k3,k4], chuan=null;
  for(var i=0;i<ks.length;i++){ if(KE[ZWX[ks[i].lo]]===ZWX[ks[i].up]){ chuan=ks[i].up; break; } }
  if(!chuan){ for(var j=0;j<ks.length;j++){ if(KE[ZWX[ks[j].up]]===ZWX[ks[j].lo]){ chuan=ks[j].up; break; } } }
  if(!chuan) chuan=k1.up;
  var c2=tp[chuan], c3=tp[c2];
  var dg=GWX[info.dG], rel=relWX(ZWX[chuan],dg), lv,t,note;
  if(rel==='生入'||rel==='比和'){lv='吉';t='三传初传'+chuan+'生扶日干';note='传生日干，主事顺';}
  else if(rel==='克入'){lv='凶';t='初传'+chuan+'克日干，事多阻';note='传克日干，主阻隔';}
  else {lv='平';t='三传'+chuan+c2+c3+'，气平平';note='平常课传';}
  return {n:'大六壬',lv:lv,t:t,note:note,_chuan:chuan,_c2:c2,_c3:c3,_ks:ks,_pl:PL};
}
function pDaGua(info,shan,xmY){
  var sg=shanGua(shan), n=0, arr=[];
  var four=[[info.yG+info.yZ,'年'],[info.mG+info.mZ,'月'],[info.dG+info.dZ,'日']];
  if(hp0&&hp0.length>1) four.push([hp0,'时']);
  four.forEach(function(x){
    var g=guaOf(x[0]); if(g&&tongGua(g,sg)) n++;
    arr.push(x[1]+x[0]+'→'+(g?g.name+'卦':'-'));
  });
  var tot=four.length; var lv=n>=tot?'大吉':n>=tot-1?'吉':n>=2?'平':'凶';
  return {n:'玄空大卦',lv:lv,t:'四柱与山家交通 '+n+' 柱（'+arr.join('、')+'）',note:n>=2?'卦气相通可用':'卦气不通'};
}
function pTong3(info,shan,xmY){
  if(!xmY) return {n:'三通地理',lv:'平',t:'未填仙命，天地人三才不全',note:'需填仙命方可三通'};
  var sg=shanGua(shan), dg=guaOf(info.dG+info.dZ), mg=guaOf(yearGz(xmY));
  var a=tongGua(dg,sg)?1:0, b=tongGua(dg,mg)?1:0, c=tongGua(sg,mg)?1:0, n=a+b+c;
  var lv=n===3?'大吉':n===2?'吉':n===1?'平':'凶';
  return {n:'三通地理',lv:lv,t:'课与山'+(a?'通':'不通')+'、课与命'+(b?'通':'不通')+'、山与命'+(c?'通':'不通'),note:n===3?'三才三通，地理之福':(n===2?'两通，中平可用':'通数不足，不为吉课')};
}
var hp0=null;

/* —— 十一家综合 —— */
function evalMl(info,shan,type,xmY,fuYears){
  var nine=[pHeluo(info,shan),pDoshou(info,shan),pXiezi(info,shan),pJiangGong(info,shan),pXuanKong(info,shan),
            pTianXin(info,shan),pLiuRen(info,shan),pDaGua(info,shan,xmY),pTong3(info,shan,xmY),
            pZhengWuXing(info,shan),pQiZheng(info,shan)];
  var idx=mlPickIdx(); if(!idx.length) idx=[0,1,2,3,4];
  var raw=(type==='zang'?W9Z:W9), w=mlNormW(idx,raw), sum=0;
  idx.forEach(function(k,i){sum+=SCORE[nine[k].lv]*w[i];});
  nine.active=idx;
  var lv=sum>=4.25?'大吉':sum>=3.6?'吉':sum>=3.0?'平':sum>=2.0?'凶':'大凶';
  var rs=riSha(info,shan), ny=nianYueSha(info,shan);
  var sz=SHZ[shan], why=[], xmZ=null, xmGz='';
  if(xmY){ xmGz=yearGz(xmY); xmZ=xmGz[1]; }
  if(xmZ){
    if(CHONG[xmZ]===sz) why.push('仙命冲坐山（大忌）');
    if(CHONG[xmZ]===info.dZ) why.push('日支冲仙命');
  }
  var fu=[], fw=[];
  (fuYears||[]).forEach(function(y){ var g=yearGz(y), z=g[1];
    if(CHONG[z]===info.dZ) fw.push(y+'年'+g+'（日冲）'); });
  var gx=GWX[info.dG], sx=SHX[shan], zx=ZWX[info.dZ], fy=[];
  if(sheng(gx,sx)||gx===sx) fy.push('日干扶山'); else fy.push('日干抑山');
  if(sheng(zx,sx)||zx===sx) fy.push('日支扶山'); else fy.push('日支抑山');
  var gr=TYG[info.dG]||[], gui=[];
  if(xmZ&&gr.indexOf(xmZ)>=0) gui.push('仙命得天乙贵人');
  if(LUSHEN[info.dG]===xmZ) gui.push('仙命得禄');
  var cap=null;
  if(why.join('').indexOf('仙命冲坐山')>=0) cap='大凶';
  if(rs.indexOf('三丧')>=0||rs.indexOf('红沙')>=0) cap='凶';
  if(ny.indexOf('岁破')>=0) cap='凶';
  if(cap && SCORE[lv]>SCORE[cap]){ lv=cap; }
  return {five:nine,nine:nine,sum:sum.toFixed(2),lv:lv,rs:rs,ny:ny,why:why,fw:fw,fy:fy,gui:gui,xmGz:xmGz};
}
/* 档位升降：+升 -降 */
function stepLv(lv,n){
  var order=['大凶','凶','平','吉','大吉']; var i=order.indexOf(lv); if(i<0) i=2;
  i=Math.max(0,Math.min(4,i+n)); return order[i];
}
/* 按时柱复算五流派（日评复用 p 函数，时柱扶抑修正档位） */
function evalSchools(info,shan,hg,hz){
  var base=[pHeluo(info,shan),pDoshou(info,shan),pXiezi(info,shan),pJiangGong(info,shan),pXuanKong(info,shan)];
  var sx=SHX[shan], yc=DSW24[shan]||sx, sz=SHZ[shan];
  var hgw=GWX[hg], hds=DS[hg], hgGrp=xzGroup(xzNum(hg)), gs=xzGroup(xzNum(shan));
  var out=base.map(function(b,k){
    var lv=b.lv, adj='';
    if(k===0){ // 河洛：时干五行对山家
      if(ke(hgw,sx)){lv=stepLv(lv,-1);adj='时干克山';}
      else if(sheng(hgw,sx)||hgw===sx){lv=stepLv(lv,1);adj='时干扶山';}
    }else if(k===1){ // 斗首：时干斗首星对元辰
      if(ke(hds,yc)){lv=stepLv(lv,-1);adj='时为破鬼';}
      else if(sheng(hds,yc)||hds===yc){lv=stepLv(lv,1);adj='时武辅扶辰';}
    }else if(k===2){ // 些子：时干些子组与山组
      if(!(gs===hgGrp||gs==='中些'||hgGrp==='中些')){lv=stepLv(lv,-1);adj='时些错配';}
    }else if(k===3){ // 江公：时支不犯三煞、不冲山
      if(sanShaOf(info.mZ).indexOf(sz)>=0 && sz===hz){lv=stepLv(lv,-1);adj='时支三煞到山';}
      if(CHONG[hz]===sz){lv=stepLv(lv,-1);adj='时支冲山';}
    }else if(k===4){ // 玄空：时星与山星
      var hStar=((GAN.indexOf(hg)+ZHI.indexOf(hz))%9)+1, sStar=xzNum(shan);
      if(hStar===sStar){lv=stepLv(lv,-1);adj='时星伏吟';}
      else if([4,5].indexOf(hStar)>=0){lv=stepLv(lv,-1);adj='时星衰死';}
      else if((hStar+sStar)===10){lv=stepLv(lv,1);adj='时星合十';}
    }
    var cat=(lv==='大吉'||lv==='吉')?'good':(lv==='平'?'mid':'bad');
    return {n:b.n,lv:lv,t:b.t,note:b.note,adj:adj,cat:cat};
  });
  var good=out.filter(x=>x.cat==='good').length, bad=out.filter(x=>x.cat==='bad').length;
  return {rows:out,good:good,bad:bad,allGood:bad===0,allBad:good===0&&out.filter(x=>x.cat==='mid').length===0};
}
/* 十一流派 · 按时辰复算（五家在日课基础上加时柱修正，六壬/大卦直接以时柱起课） */
function evalHour11(info,shan,hi,type,xmY,fuYears){
  var hp=hourPillar(info.dG,hi), prev=hp0;
  hp0=hp;
  var r=evalMl(info,shan,type,xmY,fuYears);
  hp0=prev;
  var sch=evalSchools(info,shan,hp[0],hp[1]);
  var rows=r.nine.map(function(x,k){
    var lv=x.lv, adj='', t=x.t;
    if(k<5){ lv=sch.rows[k].lv; adj=sch.rows[k].adj; }
    var cat=(lv==='大吉'||lv==='吉')?'good':(lv==='平'?'mid':'bad');
    return {n:x.n,lv:lv,t:t,note:x.note,adj:adj,cat:cat};
  });
  var good=rows.filter(function(x){return x.cat==='good';}).length;
  var bad=rows.filter(function(x){return x.cat==='bad';}).length;
  var mid=rows.length-good-bad;
  /* 首重正五行：只「大凶」一票否决；小凶可由他派补救 */
  var lead=rows[SCH_LEAD];
  var veto=lead.lv==='大凶';
  return {hi:hi,hp:hp,rows:rows,good:good,bad:bad,mid:mid,lead:lead,veto:veto,
          allGood:bad===0&&mid===0,allBad:veto||(good===0&&mid===0)};
}
/* 十二时辰冲忌（时支冲仙命/坐山/福主） */
function zhHourWarn(info,hi,shan,xmY,fuYears){
  var tz=ZHI[hi], warn=[];
  if(xmY){ var xz=yearGz(xmY)[1]; if(CHONG[xz]===tz) warn.push('时冲仙命（'+tz+'冲'+xz+'）'); }
  if(CHONG[tz]===SHZ[shan]) warn.push('时冲坐山（冲'+shan+'山）');
  (fuYears||[]).forEach(function(y){ if(CHONG[yearGz(y)[1]]===tz) warn.push('时冲福主'+y+'年'); });
  return warn;
}
/* —— 报告文本 —— */
function pad2(s){return String(s);}
function gzLine(gzs){
  var a='　　年　　月　　日　　时\n';
  a+='日课：'+gzs.map(function(g){return g[0];}).join('　　')+'\n';
  a+='　　　'+gzs.map(function(g){return g[1];}).join('　　')+'\n';
  return a;
}
function rpHead(ctx){
  var i=ctx.info, wd='日一二三四五六'[new Date(i.ds+'T00:00:00').getDay()];
  var t='';
  t+='福主姓名：'+(ctx.fuName||'—')+'　　生肖：'+(ctx.xmZoo||'—')+'　　事由：'+ctx.typeName+'\n';
  t+='日课北京时间：择定公历'+i.ds+'　'+ctx.hh+'时'+ctx.mm+'分\n';
  t+='日课地方时间：公历'+i.ds+'　'+ctx.hh+'时'+ctx.mm+'分　星期'+wd+'\n';
  t+='日课农历时间：'+i.lunTxt+'　'+ctx.hp[1]+'时\n';
  t+='────────────────────────────\n';
  return t;
}
function rpHeluo(ctx){
  var i=ctx.info, sg=shanGua(ctx.shan);
  var gzs=[i.yG+i.yZ,i.mG+i.mZ,i.dG+i.dZ,ctx.hp];
  var nums=gzs.map(hlNum), wxs=gzs.map(function(g){var q=guaOf(g); return q?q.wx:'';});
  var host=BG_WX[sg.low]||'土';
  var body=wxs.map(function(w){var r=relWX(w,host); return {生入:'恩',比和:'旺',生出:'泄',克入:'克',克出:'财'}[r]||'—';});
  var ji=body.filter(function(b){return b==='恩'||b==='旺';}).length, cai=body.filter(function(b){return b==='财';}).length;
  var t=rpHead(ctx);
  t+='河洛日课吉凶鉴定\n\n';
  t+='坐山：'+ctx.shan+'山　先天五行属'+host+'　卦：'+sg.name+'（上'+sg.un+'下'+sg.ln+' 卦运'+sg.yun+'）\n\n';
  t+='课式：\n';
  t+=gzLine(gzs);
  t+='　　　'+nums.map(function(n){return n+'　　';}).join('')+'　←河洛神数\n';
  t+='　　　'+wxs.map(function(w){return w+'　　';}).join('')+'　←先天五行\n';
  t+='　　　'+body.map(function(b){return b+'　　';}).join('')+'　←体用关系\n\n';
  var judge='';
  if(ji+cai===4) judge='四课全吉（'+(ji?'恩旺'+ji+'柱':'')+(cai?'财'+cai+'柱':'')+'），大吉之课。';
  else if(ji+cai>=3) judge='恩旺财当令，为吉课'+(cai?'，主进财':'')+'。';
  else if(ji+cai===2) judge='吉凶参半，中平之课。';
  else judge='旺气不足，为凶课，不宜大用。';
  t+='日课评断：'+judge+'\n';
  if(ctx.xmGz) t+='生肖冲忌：'+ctx.xmZoo+'肖主命，'+(CHONG[i.dZ]===SHZ[ctx.shan]?'日支冲山，勿用':'可用')+'。\n';
  t+='\n';
  return t;
}
function BH_WXOF_NUM(n){return numWX(n);}
function rpDoshou(ctx){
  var i=ctx.info, yc=DSW24[ctx.shan]||SHX[ctx.shan]||'土';
  var gzs=[i.yG+i.yZ,i.mG+i.mZ,i.dG+i.dZ,ctx.hp];
  var stars=gzs.map(function(g){var d=DS[g[0]]; var r=relWX(d,yc);
    return {生入:'武财',比和:'辅弼',克入:'破鬼',生出:'贪狼',克出:'廉子'}[r]||'辅弼';});
  var cs=gzs.map(function(g){return changsheng(DS[g[0]],g[1])||'—';});
  var fh=gzs.map(function(g){return DS[g[0]];});
  var kong=xunKong(i.dG+i.dZ);
  var t=rpHead(ctx);
  t+='斗首日课择日术\n\n';
  t+='山家：'+ctx.shan+'山'+CHONG[SHZ[ctx.shan]]+'向　五行属'+yc+'\n\n';
  t+='日柱旬空：'+kong[0]+kong[1]+'日\n';
  t+='星曜杀：忌'+stxList(yc).join('、')+'（曜杀在'+stxList(yc)[0]+'）\n';
  t+='山方杀：忌'+sfList(yc).join('、')+'\n';
  t+='年命：忌'+nyList(yc).join('、')+'年生人（阳宅论主命，阴宅言亡命）\n\n';
  t+='          年柱     月柱     日柱     时柱\n';
  t+='          '+gzs.map(function(g){return g;}).join('     ')+'\n';
  t+='          '+stars.map(function(s){return s;}).join('     ')+'\n';
  t+='          '+cs.map(function(c){return c+'　';}).join('    ')+'\n';
  t+='番化五行：'+fh.join('　　')+'\n\n';
  var bad=stars.filter(function(s){return s==='破鬼';}).length;
  var good=stars.filter(function(s){return s==='武财'||s==='辅弼';}).length;
  var judge = bad? '此课破鬼凶宿泄克元辰，为凶课。' : (good>=2?'武财辅弼当权，生扶元辰，为吉课。':'斗首星气平常，中平之课。');
  t+='日课评断：'+judge+'\n';
  t+='注：运用斗首日课择吉时，应避以上诸忌才能获福。\n\n';
  return t;
}
var M60=null;
function all60(){ if(M60) return M60; var a=[]; for(var i=0;i<60;i++) a.push(GAN[i%10]+ZHI[i%12]); M60=a; return a; }
function stxList(yc){ var a=all60().filter(function(g){var gw=GZWX(g); return gw===yc;}).slice(0,4); if(!a.length) a=[yc]; return a; }
function sfList(yc){ var k=KE[yc]; var a=all60().filter(function(g){return DS[g[0]]===k;}).slice(0,2); return a.length?a:[yc]; }
function nyList(yc){ var k=KE[yc]; var a=[]; for(var y=1930;y<=2020;y++){ if(NY_WX(yearGz(y))===k&&a.length<2) a.push(yearGz(y)); } return a.length?a:['克'+yc+'者']; }
function GZWX(g){ var gwx=GWX[g[0]], zwx=ZWX[g[1]]; if(gwx===zwx) return gwx; if(SHENG[gwx]===zwx) return zwx; if(SHENG[zwx]===gwx) return gwx; if(KE[gwx]===zwx) return gwx; return zwx; }
var NA_YIN=null;
function NY_WX(gz){ if(!NA_YIN) NA_YIN=makeNayin(); return NA_YIN[gz]||''; }
function makeNayin(){
  var seq=['金','火','木','水','土','金','火','木','水','土','金','火','木','水','土','金','火','木','水','土','金','火','木','水','土','金','火','木','水','土'];
  var o={}; for(var i=0;i<60;i++){ o[GAN[i%10]+ZHI[i%12]]=seq[Math.floor(i/2)%30]; } return o;
}
function rpXiezi(ctx){
  var i=ctx.info, sg=shanGua(ctx.shan);
  var gzs=[i.yG+i.yZ,i.mG+i.mZ,i.dG+i.dZ,ctx.hp];
  var guas=gzs.map(guaOf);
  var t=rpHead(ctx);
  t+='玄空些子择日术\n\n';
  t+='坐山：'+ctx.shan+'山'+CHONG[SHZ[ctx.shan]]+'向　山家卦：'+sg.name+'（上'+sg.un+'下'+sg.ln+' 卦运'+sg.yun+'）五行属'+sg.wx+'\n\n';
  t+='      年        月        日        时\n';
  t+='课卦：'+guas.map(function(g){return (g?g.name:'—');}).join('　　')+'\n';
  t+='      '+guas.map(function(g){return (g?g.wx:'');}).join('　　')+'\n';
  t+='      '+guas.map(function(g){return (g?'运'+g.yun:'');}).join('　　')+'\n\n';
  var tong=0, lines=[];
  [['年柱',0],['月柱',1],['日柱',2],['时柱',3]].forEach(function(x){
    var g=guas[x[1]], w=g?g.wx:'', r=relWX(w,sg.wx), s='';
    if(r==='生入'){s='课卦生山家，生入吉。';tong++;}
    else if(r==='比和'){s='比合大旺吉。';tong++;}
    else if(r==='克入'){s='课卦克山家，克入凶。';}
    else if(r==='生出'){s='山家生日课，生出退气。';}
    else if(r==='克出'){s='山家卦位克出日课凶，退气主损丁。';tong++;}
    lines.push(x[0]+'：'+g.name+'　'+g.wx+'（上'+g.un+'下'+g.ln+' 卦运'+g.yun+'）— '+s);
  });
  t+=lines.join('\n')+'\n\n';
  t+='评断：'+(tong>=4?'此日课五通，吉课可用！':(tong>=2?'此日课部分相通，中平可用，宜慎。':'此日课不能五通，凶课不宜使用！'))+'\n\n';
  t+='附注：使用玄空些子择日术，不怕刑冲克害，不忌五黄、三煞、岁破、二五交加、六七交剑、九七合辙、二三斗牛等诸多神煞。些子日课适宜兴工动土、破土、进砖、奠基、行墙、造桥、开市、进人、造社庙、升殿、立碑、启攒、安葬。使用些子日课必须先从坐山卦位起首动土，方能催福有准！\n\n';
  return t;
}
function rpJiangGong(ctx){
  var i=ctx.info, r=ctx.r;
  var t=rpHead(ctx);
  t+='江公择日神煞鉴定\n\n';
  t+='坐山：'+ctx.shan+'山'+CHONG[SHZ[ctx.shan]]+'向\n';
  t+='日柱：'+i.dG+i.dZ+'　旬空：'+xunKong(i.dG+i.dZ).join('')+'\n\n';
  t+='一、当日神煞：'+(r.rs.length?r.rs.join('、'):'无明显神煞')+'\n';
  t+='二、年月山煞：'+(r.ny.length?r.ny.join('、'):'无')+'\n';
  t+='三、仙命福主：'+(r.why.length||r.fw.length?r.why.concat(r.fw).join('、'):'无冲')+'\n';
  t+='四、五行扶抑：'+r.fy.join('；')+(r.gui.length?'｜'+r.gui.join('、'):'')+'\n\n';
  var lv=r.five[3]?r.five[3].lv:'平';
  t+='评断：'+({大吉:'煞净德临，扶山有力，吉课可用。',吉:'不犯冲煞，可扶山而用。',平:'中平，宜缓办。',凶:'犯煞，不宜大用。',大凶:'重煞叠见，断不可用。'}[lv]||'')+'\n';
  t+='江公之法：先避杨公忌、三煞、阴府、岁破、月破、红沙、三丧，再论天德月德扶山。\n\n';
  return t;
}
function rpXuanKong(ctx){
  var i=ctx.info, sg=shanGua(ctx.shan);
  var dStar=((GAN.indexOf(i.dG)+ZHI.indexOf(i.dZ))%9)+1;
  var sStar=sg.ln%9||9;
  var t=rpHead(ctx);
  t+='玄空择日（运星）\n\n';
  t+='坐山：'+ctx.shan+'山　山星 '+sStar+'（'+sg.name+'下卦数）\n';
  t+='日星：'+dStar+'（日干支所值九星）\n\n';
  var rel = (dStar+sStar===10)?'合十，玄空上格，大吉':'';
  if(!rel && dStar===sStar) rel='伏吟，日星与山星同宫，主迟滞，凶';
  if(!rel && [8,9,1].indexOf(dStar)>=0) rel='旺星'+dStar+'临课，当令可用';
  if(!rel && [4,5].indexOf(dStar)>=0) rel='衰死星'+dStar+'临课，衰气不宜';
  if(!rel) rel='星气平常，平课';
  t+='评断：'+rel+'。\n';
  t+='注：玄空取日星与山星合十、生成、旺衰为断，忌伏吟、反吟、上山下水。\n\n';
  return t;
}
function rpTianXin(ctx){
  var i=ctx.info, sx=TX24[ctx.shan]||SHX[ctx.shan];
  var gzs=[i.yG+i.yZ,i.mG+i.mZ,i.dG+i.dZ,ctx.hp];
  var hq=gzs.map(function(g){return DS[g[0]];});
  var t=rpHead(ctx);
  t+='天心五行择日（天心正运）\n\n';
  t+='山家：'+ctx.shan+'山　天心大五行属'+sx+'\n';
  t+='山家卦：'+shanGua(ctx.shan).name+'（卦运'+shanGua(ctx.shan).yun+'）\n\n';
  t+='      年      月      日      时\n';
  t+='干支：'+gzs.join('　　')+'\n';
  t+='化气：'+hq.join('　　')+'\n\n';
  var rels=hq.map(function(w){return relWX(w,sx);});
  var good=rels.filter(function(r){return r==='生入'||r==='比和';}).length;
  var bad=rels.filter(function(r){return r==='克入';}).length;
  t+='体用：'+rels.map(function(r){return ({生入:'生入（吉）',比和:'比和（吉）',生出:'生出（泄）',克入:'克入（凶）',克出:'克出（退）'}[r]||'—');}).join('　')+'\n\n';
  t+='评断：'+(bad?'日课化气克山，天心不合，凶课不宜。':(good>=3?'化气生扶山家，天帝到局，吉课可用。':(good===2?'体用参半，中平之课。':'扶山不足，气弱，慎用。')))+'\n';
  t+='附注：天心正运以山家大五行配日干化气，喜生入、比和，忌克入；化气：甲己土、乙庚金、丙辛水、丁壬木、戊癸火。\n\n';
  return t;
}
function rpLiuRen(ctx){
  var i=ctx.info, r=pLiuRen(ctx.info);
  var PL=r._pl, ks=r._ks;
  var t=rpHead(ctx);
  t+='大六壬择日鉴定\n\n';
  t+='月将：'+PL.jiang+'　占时：'+PL.shi+'　（月将加时布天盘）\n\n';
  t+='四课：\n';
  ks.forEach(function(k,idx){ t+='　第'+(idx+1)+'课　下'+k.lo+'　上'+k.up+'\n'; });
  t+='三传：初传 '+r._chuan+'　中传 '+r._c2+'　末传 '+r._c3+'\n\n';
  t+='评断：'+r.t+'。'+(r.lv==='吉'?'课传生扶，事可顺遂。':(r.lv==='凶'?'传克日干，主阻隔反复。':'课传平平，无甚吉凶。'))+'\n';
  t+='注：六壬以月将加时起天地盘，取四课、发三传，观传神生克日干断吉凶；此为简法，仅供参看。\n\n';
  return t;
}
function rpDaGua(ctx){
  var i=ctx.info, sg=shanGua(ctx.shan);
  var gzs=[i.yG+i.yZ,i.mG+i.mZ,i.dG+i.dZ,ctx.hp], guas=gzs.map(guaOf);
  var t=rpHead(ctx);
  t+='玄空大卦择日（卦气）\n\n';
  t+='坐山：'+ctx.shan+'山　山家卦：'+sg.name+'（上'+sg.un+'下'+sg.ln+' 卦运'+sg.yun+'）\n\n';
  t+='      年        月        日        时\n';
  t+='干支：'+gzs.join('　　')+'\n';
  t+='课卦：'+guas.map(function(g){return g.name;}).join('　　')+'\n';
  t+='卦数：'+guas.map(function(g){return g.un+'/'+g.ln;}).join('　　')+'\n';
  t+='卦运：'+guas.map(function(g){return g.yun;}).join('　　')+'\n\n';
  var n=0; var lines=[];
  guas.forEach(function(g,idx){
    var ok=tongGua(g,sg);
    if(ok) n++;
    lines.push(['年柱','月柱','日柱','时柱'][idx]+g.name+(ok?'：与山家合十/合五/生成，通。':'：与山家不通。'));
  });
  t+=lines.join('\n')+'\n\n';
  t+='评断：四柱与山家交通 '+n+' 柱，'+(n>=4?'全通，吉课可取。':(n>=3?'三柱通，吉。':(n>=2?'两柱通，中平。':'不通，不合格之课，不可取用。')))+'\n';
  t+='附注：玄空大卦以卦气合十、合五、生成、比和为通；反吟伏吟为败。\n\n';
  return t;
}
function rpTong3(ctx){
  var i=ctx.info;
  if(!ctx.xmY){ var t0=rpHead(ctx)+'玄空大卦地理择日（天地人三通）\n\n未填仙命生年，天、地、人三才不全，无法定三通，请补仙命。\n\n'; return t0; }
  var sg=shanGua(ctx.shan), dg=guaOf(i.dG+i.dZ), mg=guaOf(yearGz(ctx.xmY));
  var a=tongGua(dg,sg), b=tongGua(dg,mg), c=tongGua(sg,mg), n=(a?1:0)+(b?1:0)+(c?1:0);
  var t=rpHead(ctx);
  t+='玄空大卦地理择日（天地人三通）\n\n';
  t+='      日课        山家        主命\n';
  t+='课卦：'+dg.name+'　　'+sg.name+'　　'+mg.name+'\n';
  t+='卦运：'+dg.yun+'　　'+sg.yun+'　　'+mg.yun+'\n\n';
  t+='日课：'+(a&&b?'合山家、合主命，可用。':'不合格之课，不可取用。')+'\n';
  t+='山家：与'+(a?'日课通。':'日课不通。')+'\n';
  t+='主命：与'+(b?'日课通，可祈福。':'日课不通，不可祈福。')+'\n';
  t+='主命：与山家'+(c?'交通，能获地理之福。':'不通。')+'\n\n';
  t+='评断：三通得 '+n+' 通，'+(n===3?'天、地、人三才三通，吉课可用。':(n===2?'两通，中平，可参用，非上吉。':'通数不足，不为吉课，用之不能生福。'))+'\n\n';
  t+='附注：玄空大卦地理择日法，造葬以坐山为山家，作灶、开门、安床等以行事方位所占之卦为山家。天（日课）地（山家）人（主命）三才联结，荣辱与共，祸福共享。\n\n';
  return t;
}
var REPORT_FN=[rpHeluo,rpDoshou,rpXiezi,rpJiangGong,rpXuanKong,rpTianXin,rpLiuRen,rpDaGua,rpTong3,rpZhengWuXing,rpQiZheng];
function buildReports(ctx){
  var idx=(ctx.r.five.active&&ctx.r.five.active.length)?ctx.r.five.active:[0,1,2,3,4];
  var out=[];
  idx.forEach(function(k){ try{ out.push({k:k,t:REPORT_FN[k](ctx)}); }catch(e){ out.push({k:k,t:'（'+NINE[k]+'报告生成异常：'+e.message+'）\n'}); } });
  return out;
}
function markOf(lv){ return lv==='大吉'?'✅大吉':lv==='吉'?'✅吉':lv==='平'?'🟡平':lv==='凶'?'❌凶':'❌大凶'; }
function summaryRows(ctx){
  var rows=[];
  for(var k=0;k<NINE.length;k++){ var x=ctx.r.five[k]; rows.push({no:k+1,name:NINE[k],result:markOf(x.lv),desc:x.t+'（'+x.note+'）'}); }
  return rows;
}
function advOf(rows){
  var ji=0,ping=0,xiong=0;
  rows.forEach(function(r){ if(r.result.indexOf('✅')>=0) ji++; else if(r.result.indexOf('🟡')>=0) ping++; else xiong++; });
  if(xiong>=3) return '多门流派判为凶，综合建议：不建议选用此课，另择他日。';
  if(xiong>=1) return '已有流派判凶，综合建议：谨慎，非上选，务请先生复核。';
  if(ji>=7) return '吉课占绝大多数，综合建议：可用，宜安葬造葬大事。';
  if(ji>=5) return '吉多于平，无凶判，综合建议：可酌情参考选用。';
  return '多为平课，吉气不足，综合建议：仅为平常课，非上等吉日。';
}
var DISCLAIM='本报告依据河洛、斗首、玄空些子、江公、玄空大卦、天心正运、大六壬等传统民俗择日法推算，各流派自成体系、师传口诀互有出入，同一课常见结论不一。所列吉凶、宜忌、批注，仅为民俗文化参考，不构成任何科学结论，也不作为安葬、动土、开业、婚嫁等大事的唯一决断依据。实际用事请结合实地勘察、主命实情，并由当事先生复核定夺。版权：舒清东　18285542881。';
function sumText(ctx){
  var rows=summaryRows(ctx);
  var t='\n────────── 十一家汇总简评 ──────────\n';
  t+='序号　流派　　　判定　　简要结论\n';
  rows.forEach(function(r){ t+=r.no+'　'+r.name+'　'+r.result+'　'+r.desc+'\n'; });
  t+='\n综合参考意见：'+advOf(rows)+'\n';
  t+='\n免责声明：'+DISCLAIM+'\n';
  return t;
}
function sumHtml(ctx){
  var rows=summaryRows(ctx);
  var h='<div class="ml-sumtb"><div class="ml-rp-t">十一家汇总简评表</div><div class="ml-scroll"><table class="ml-tb"><thead><tr><th>序</th><th>流派</th><th>判定</th><th>简要结论</th></tr></thead><tbody>';
  rows.forEach(function(r){ h+='<tr><td>'+r.no+'</td><td>'+r.name+'</td><td>'+r.result+'</td><td class="ml-note">'+esc(r.desc)+'</td></tr>'; });
  h+='</tbody></table></div>';
  h+='<div class="ml-adv"><b>综合参考意见：</b>'+advOf(rows)+'</div>';
  h+='<div class="ml-disc">'+DISCLAIM+'</div></div>';
  return h;
}

window.mlPickAll=mlPickAll; window.mlInit=initUI; window.mlRun=mlRun; window.mlShiChen=mlShiChen; window.mlBatchRun=mlBatchRun;
window.mlPickDay=mlPickDay; window.mlSheet=mlSheet; window.__MLP=MLP;
window.mlCopy=mlCopy; window.mlExport=mlExport;
window.__ML={dayInfo:dayInfo,evalMl:evalMl,evalSchools:evalSchools,evalHour11:evalHour11,zhHourWarn:zhHourWarn,noteOf:noteOf,hourPillar:hourPillar,yearGz:yearGz,esc:esc,LVCLS:LVCLS,NINE:NINE,SCORE:SCORE,mlPickIdx:mlPickIdx,SCH_ORDER:SCH_ORDER,SCH_LEAD:SCH_LEAD,schSort:schSort};
try{ if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',initUI);} else initUI(); }catch(e){}
})();
