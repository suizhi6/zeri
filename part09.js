/* ============ 起名测算 · 三才五格 · 八字喜用 · 批量佳名 ============ */
(function(){
  var KX=window.NM_KX||{}, WXD=window.NM_WX||{}, PYD=window.NM_PY||{}, DEFD=window.NM_DEF||{};

  /* ---------- 人工精释（常用＋次常用＋生僻，含男女倾向/生僻标记） ---------- */
  var M2={
  '安':['安宁、平安，取安身立命、处世安稳之意。','N'],
  '宇':['宇宙、寰宇，喻胸怀广阔，气度不凡。','M'],
  '轩':['轩昂高朗，气宇不凡，格局开阔。','M'],
  '明':['光明、明达，心灵通透，前景明亮。','N'],
  '睿':['聪慧通达，见识深远，善于决断。','M'],
  '浩':['浩瀚广博，胸襟开阔，气度恢弘。','M'],
  '瀚':['瀚海无涯，学识渊博，志向远大。','M'],
  '泽':['恩泽润物，心地仁厚，福泽绵长。','M'],
  '润':['温润如玉，涵养深厚，处事圆融。','N'],
  '博':['博学多闻，见识广博，包容谦和。','M'],
  '文':['文采华赡，学识深厚，温文有礼。','N'],
  '彬':['文质彬彬，品性敦厚，谦和守礼。','M'],
  '嘉':['美善可嘉，品行端良，人皆称许。','N'],
  '欣':['欣然喜乐，生机蓬勃，一生舒心。','F'],
  '悦':['心悦和顺，性情开朗，人缘和善。','F'],
  '俊':['才智出众，清朗秀逸，爽朗有度。','M'],
  '彦':['才德之士，学有所成，品行端正。','M'],
  '哲':['明哲洞达，知理善断，思虑周全。','M'],
  '毅':['刚毅坚卓，意志坚定，遇事不挠。','M'],
  '恒':['持之以恒，守正不移，长久有恒。','M'],
  '思':['善于思虑，心思细密，审慎稳健。','N'],
  '景':['光景万千，前程可观，气象宏阔。','N'],
  '皓':['洁白光明，胸襟磊落，坦荡无私。','M'],
  '熙':['光明兴盛，和乐昌隆，暖意从容。','N'],
  '瑞':['祥瑞之兆，福气相伴，诸事顺遂。','N'],
  '涵':['涵容有度，内蕴丰盈，温润自持。','N'],
  '清':['清澈纯粹，心性明净，清正自守。','N'],
  '荣':['欣欣向荣，事业昌隆，光彩显达。','M'],
  '华':['风华璀璨，才气纵横，光彩照人。','N'],
  '靖':['安靖平和，沉稳持重，家宅安稳。','M'],
  '宸':['本指帝王居所，气度尊贵，格局高远。','M'],
  '凯':['凯旋得胜，喜乐吉祥，诸事顺意。','M'],
  '帆':['扬帆致远，乘风破浪，志在千里。','N'],
  '霖':['甘霖润物，福泽滋养，常得贵人。','M'],
  '鸿':['鸿鹄高飞，志向远大，宏图可展。','M'],
  '琪':['美玉之名，品质温润，珍贵难得。','F'],
  '琳':['美玉众多，华美温润，光彩内蕴。','F'],
  '瑶':['美玉洁白，品性高洁，光彩照人。','F'],
  '璐':['美玉美石，温润清朗，贤良可亲。','F'],
  '璟':['玉之光彩，内蕴明润，气质端方。','N'],
  '瑜':['美玉无瑕，品德纯正，才德兼备。','N'],
  '玮':['奇珍美玉，稀有可贵，才华出众。','M'],
  '璇':['美玉之名，玉色光华，聪慧清雅。','F'],
  '萱':['忘忧之草，性情和悦，可解烦忧。','F'],
  '若':['如、似，谦雅有度，和顺不争。','N'],
  '芝':['芝兰之香，品性高洁，秀雅温婉。','F'],
  '芸':['草木繁盛，书卷气浓，清雅自持。','F'],
  '蓉':['芙蓉之美，姿容清婉，柔韧有节。','F'],
  '慧':['聪慧明敏，内秀外和，见识通透。','F'],
  '颖':['颖异出众，才思敏捷，机敏过人。','F'],
  '映':['映照生辉，内外明澈，光采焕然。','F'],
  '晴':['晴空澄明，心地开朗，诸事明快。','F'],
  '曦':['朝阳初曦，光明新起，蒸蒸日上。','N'],
  '晗':['天将明时，曙光初现，前途可期。','F'],
  '阳':['朝阳之气，刚健开朗，进取有为。','M'],
  '晨':['清晨之始，勤勉有恒，朝气蓬勃。','N'],
  '旭':['旭日初升，气象一新，前程光明。','M'],
  '松':['松柏之姿，坚韧耐久，风骨清正。','M'],
  '柏':['柏树常青，坚贞不凋，志节清高。','M'],
  '桐':['梧桐嘉木，器量宏阔，清雅持重。','N'],
  '楠':['楠木良材，坚实贵重，稳重可托。','N'],
  '枫':['枫叶丹华，性情热烈，风致洒脱。','N'],
  '林':['林木茂盛，根基深固，人和众望。','M'],
  '山':['山岳巍然，稳重笃实，可堪依靠。','M'],
  '岳':['山岳高峻，气骨刚正，堪当大任。','M'],
  '峰':['高峰耸立，志向高远，志气凌云。','M'],
  '川':['川流不息，通达顺畅，胸襟开阔。','M'],
  '海':['海纳百川，心胸宽广，包容大气。','M'],
  '江':['江水浩荡，源远流长，气度从容。','M'],
  '波':['波澜起伏，灵动有致，应变自如。','M'],
  '澜':['波澜壮阔，气度宏阔，胸怀大志。','N'],
  '溪':['溪水清浅，清雅灵秀，心性纯澈。','F'],
  '泉':['泉水清冽，源流不息，心境明净。','M'],
  '渊':['渊深博厚，学识深沉，藏器待时。','M'],
  '云':['云舒霞卷，飘然自在，高远不凡。','N'],
  '雪':['白雪高洁，清白纯粹，风骨清冷。','F'],
  '露':['雨露润泽，温和柔韧，润物无声。','F'],
  '雨':['甘霖细雨，润泽万物，和顺可亲。','F'],
  '金':['金玉之质，贵重坚实，信义自重。','M'],
  '鑫':['三金相聚，财禄丰厚，兴盛有余。','M'],
  '锋':['锋锐之器，锐意进取，锋芒有度。','M'],
  '锐':['锐利精进，勇于开拓，锐气十足。','M'],
  '铭':['铭刻于心，重诺守信，令人铭记。','M'],
  '锦':['锦绣华美，前程似锦，光采焕发。','N'],
  '钧':['权衡有度，公正持中，器量沉稳。','M'],
  '玉':['玉质温润，德行高洁，君子所宝。','F'],
  '珍':['珍贵可宝，稀有难得，内外兼美。','F'],
  '珠':['明珠璀璨，光彩圆润，圆满可贵。','F'],
  '书':['书卷之气，学识渊深，文雅自持。','N'],
  '墨':['翰墨书香，才思隽永，气韵古雅。','M'],
  '诗':['诗心文雅，才情蕴藉，风韵清逸。','F'],
  '章':['文章卓然，条理分明，章法有度。','M'],
  '德':['德行为先，仁厚端正，众望所归。','M'],
  '仁':['仁心仁术，宽厚待人，心存慈悯。','M'],
  '义':['义气正气，行事正直，肝胆相照。','M'],
  '礼':['知礼有节，谦和守分，行事得体。','M'],
  '智':['智慧明达，善于筹谋，明辨是非。','M'],
  '信':['诚信立身，言出必行，取信于人。','M'],
  '忠':['忠厚诚恳，心志坚定，可托重任。','M'],
  '孝':['孝悌为本，心存亲恩，恭谨谦和。','M'],
  '廉':['廉正自守，清白不染，风骨端方。','M'],
  '谦':['谦光自抑，虚怀若谷，人皆敬服。','M'],
  '敏':['敏思捷才，反应迅捷，机敏警醒。','F'],
  '勤':['勤勉不怠，脚踏实地，功到自成。','M'],
  '俭':['俭约自守，持家有道，积少成多。','M'],
  '朴':['质朴无华，厚道实在，本真不伪。','M'],
  '静':['安静宁和，心不外驰，内敛深沉。','F'],
  '雅':['高雅不俗，格调清远，气韵端方。','F'],
  '和':['和气致祥，包容圆融，人我两安。','N'],
  '顺':['顺遂通达，随遇而安，诸事无碍。','N'],
  '平':['平和安定，无波无澜，稳中求进。','N'],
  '宁':['安宁泰然，心不浮乱，家宅康宁。','N'],
  '康':['康健安泰，身体强健，福寿绵长。','M'],
  '泰':['泰山安稳，通泰顺遂，上下安宁。','M'],
  '丰':['丰盈充实，收获有余，气象丰茂。','M'],
  '裕':['丰裕宽绰，家道殷实，用度从容。','M'],
  '厚':['厚德载物，根基深厚，福泽绵长。','M'],
  '广':['广博开阔，容量宽宏，接纳四方。','M'],
  '宽':['宽宏大量，能容能忍，胸襟坦荡。','M'],
  '容':['包容涵纳，气度雍容，不与人争。','N'],
  '强':['强健有力，意志刚强，无所畏惧。','M'],
  '健':['健旺有神，体魄康健，精力充沛。','M'],
  '伟':['伟岸宏阔，志向不凡，堪当大任。','M'],
  '豪':['豪迈爽朗，气魄雄浑，慷慨有度。','M'],
  '杰':['杰出超群，才具卓异，出类拔萃。','M'],
  '英':['英华出众，才华卓荦，气概不凡。','M'],
  '雄':['雄健刚毅，气概雄浑，可当一面。','M'],
  '冠':['冠冕之首，出类居先，首屈一指。','M'],
  '魁':['魁首之首，卓然不群，才气纵横。','M'],
  '龙':['龙腾之象，气势非凡，尊贵祥瑞。','M'],
  '凤':['凤凰之姿，华美高贵，祥瑞不凡。','F'],
  '鹏':['大鹏之志，图南万里，前程浩荡。','M'],
  '鹤':['仙鹤清逸，高洁脱俗，福寿绵长。','M'],
  '麟':['麒麟祥瑞，仁德尊贵，稀有可贵。','M'],
  '虎':['虎威雄健，勇武果决，威而不猛。','M'],
  '骏':['骏马千里，才力超群，疾行致远。','M'],
  '骥':['良骥千里，才俊难得，志在四方。','M'],
  '驰':['驰骋纵横，进取得志，行动果决。','M'],
  '楷':['楷模典范，端方正直，可为人表。','M'],
  '栋':['栋梁之材，堪负重任，担当有为。','M'],
  '梁':['梁柱之任，支撑家业，稳固有守。','M'],
  '柱':['中流砥柱，坚稳不移，可倚可托。','M'],
  '森':['林木森然，气象深茂，根基宏厚。','M'],
  '榆':['榆木坚韧，质地坚实，质朴可靠。','N'],
  '檀':['檀木芬芳，品性雅正，贵重难得。','N'],
  '朗':['朗然明彻，心性开阔，气质清朗。','M'],
  '晏':['晏然安和，天清日朗，从容自若。','N'],
  '晟':['光明盛德，日新其德，气象兴盛。','M'],
  '旸':['日出旸谷，光明初现，前途可期。','M'],
  '昊':['昊天广大，襟怀宏阔，气度不凡。','M'],
  '旻':['秋旻清朗，心怀苍天，宽厚仁慈。','N'],
  '昱':['日光明昱，光华明亮，前程辉映。','M'],
  '恬':['恬淡安然，心不浮躁，处变不惊。','F'],
  '怡':['怡然自得，心境欢悦，温婉可亲。','F'],
  '愉':['愉悦舒畅，心宽体泰，诸事和顺。','F'],
  '慕':['仰慕思齐，心存高远，向善而进。','N'],
  '巧':['灵巧精致，心思细密，机敏天成。','F'],
  '妙':['精妙绝伦，才思巧妙，别有意趣。','F'],
  '妍':['妍丽秀美，姿容清丽，内秀外华。','F'],
  '娟':['娟秀清丽，温婉柔美，品貌端好。','F'],
  '婉':['婉顺柔和，性情温雅，处事圆融。','F'],
  '婷':['婷婷玉立，姿容清雅，端庄有度。','F'],
  '淑':['淑德贤良，品性温正，闺范可称。','F'],
  '娴':['娴静雅正，从容有度，举止大方。','F'],
  '惠':['惠泽仁厚，待人宽和，福慧双修。','F'],
  '慈':['慈心仁厚，悲悯为怀，广结善缘。','F'],
  '善':['善行积德，心存利他，福报自厚。','N'],
  '柔':['柔和温润，性情柔顺，刚柔相济。','F'],
  '韧':['坚韧不折，柔中有刚，百折不移。','N'],
  '刚':['刚正不阿，意志坚定，威而不猛。','M'],
  '勇':['勇毅果决，敢于担当，临事不惧。','M'],
  '劲':['劲健有力，意志刚强，处事果断。','M'],
  '谋':['谋略周全，善于筹划，虑事深远。','M'],
  '策':['谋策得当，善断善谋，有条有理。','M'],
  '政':['政事有方，治理有法，公正持中。','M'],
  '治':['治理有序，条理分明，能理繁务。','M'],
  '邦':['邦国大任，格局宏阔，堪当重任。','M'],
  '东':['东方生发之气，朝阳初升，前景明朗。','M'],
  '国':['家国之重，格局宏正，担当有为。','M'],
  '建':['建树立业，开拓有功，基业稳成。','M'],
  '军':['军旅刚毅，纪律严明，意志坚韧。','M'],
  '志':['志向高远，心志坚定，矢志不渝。','M'],
  '永':['永续长久，源远流长，福泽绵延。','M'],
  '庆':['喜庆吉庆，家门欢欣，福禄相随。','M'],
  '春':['春阳和煦，生发向荣，万物更新。','N'],
  '飞':['高飞远举，志在云天，一往无前。','M'],
  '涛':['波涛壮阔，气度恢弘，胸有丘壑。','M'],
  '磊':['磊落坦荡，心地光明，正直可托。','M'],
  '超':['超然出众，跨越向前，锐意进取。','M'],
  '亮':['明亮清朗，心地透亮，风采焕然。','M'],
  '辉':['辉光远照，光采照人，声名可期。','M'],
  '娜':['婀娜柔美，姿容清丽，性情温婉。','F'],
  '玲':['玲珑清响，玉声悦耳，灵秀可人。','F'],
  '洁':['洁清自守，品性高洁，清白不染。','F'],
  '洋':['汪洋广阔，胸襟开阔，气量宏远。','M'],
  '航':['扬帆远航，乘风破浪，志在四方。','M'],
  /* ---- 生僻 / 次常用（新增） ---- */
  '翀':['鸟振翅直上，喻志向高远、一飞冲天。','M','R'],
  '珩':['玉器上端横玉，喻品行端方、贵重自持。','M','R'],
  '瑀':['似玉的美石，洁白温润，品性纯良。','F','R'],
  '珅':['美玉之名，光洁温润，贵重难得。','M','R'],
  '玥':['古传神珠，光明祥瑞，珍贵难得。','F','R'],
  '昶':['日长、舒畅，白昼悠长，前景舒朗。','M','R'],
  '曜':['日月五星之光，光明照耀，气度显赫。','M','R'],
  '嵩':['山高而峻，喻德望崇高、气象巍峨。','M','R'],
  '崧':['同「嵩」，山岳高峻，喻崇高稳重。','M','R'],
  '洵':['水清流貌，真实诚信，清澈可鉴。','M','R'],
  '洺':['水名，水流清长，源远不息。','N','R'],
  '淞':['水气凝霜之景，清寒高洁，风骨自持。','N','R'],
  '湉':['水流平静，安然和缓，心境平和。','F','R'],
  '燚':['火势炽盛，光焰腾腾，热烈进取。','M','R'],
  '燊':['木盛火明，兴盛繁茂，家业昌隆。','M','R'],
  '胤':['子孙相承，血脉绵延，家世昌盛。','M','R'],
  '瑄':['璧上大玉，端正厚重，器量宏正。','N','R'],
  '璎':['珠玉串饰，华美贵重，光彩内蕴。','F','R'],
  '頔':['美好、嘉善，品性善良，仪容端好。','M','R'],
  '暐':['光明盛大，光彩焕发，气象开阔。','M','R'],
  '曌':['日月当空，光明普照，气度尊贵。','N','R'],
  '槿':['木槿之花，朝开暮落，勤勉不息。','F','R'],
  '樾':['树荫，荫庇后人，福泽绵长。','N','R'],
  '霈':['大雨滂沛，恩泽广被，润物无声。','M','R'],
  '霁':['雨止天晴，云开见日，心境朗然。','N','R'],
  '雯':['云成花纹，文采斐然，气韵清雅。','F','R'],
  '霓':['虹霓之色，绚烂多彩，风华出众。','F','R'],
  '韬':['韬略深藏，胸有谋略，含而不露。','M','R'],
  '骐':['青黑纹马，才俊难得，志在千里。','M','R'],
  '麒':['麒麟祥瑞，仁德尊贵，稀有可贵。','M','R'],
  '鸾':['鸾鸟华美，高贵祥瑞，声名远播。','F','R'],
  '嫕':['柔顺和善，性情温婉，和睦可亲。','F','R'],
  '婧':['女子有才，身姿挺拔，清秀有节。','F','R'],
  '妤':['美好、聪慧，温婉可人，才情清雅。','F','R'],
  '姝':['美好女子，容貌端丽，品性温良。','F','R'],
  '嫣':['笑容美好，明媚动人，温婉有致。','F','R'],
  '彧':['文采繁盛，才思丰茂，学识渊博。','M','R'],
  '彰':['显明、昭著，德业彰显，声名远扬。','M'],
  '玠':['大圭，玉制礼器，端正贵重。','M','R'],
  '琤':['玉声清越，清脆悦耳，灵秀可人。','F','R'],
  '璠':['美玉，温润华美，品质上佳。','N','R'],
  '旖':['旗随风扬，柔美舒展，风姿绰约。','F','R'],
  '菡':['荷花，清雅高洁，出淤泥而不染。','F','R'],
  '蘅':['香草杜蘅，清芬幽雅，品性高洁。','F','R'],
  '芷':['白芷香草，清芬洁白，心性纯净。','F','R'],
  '芙':['芙蓉，清丽柔美，出水之姿。','F','R'],
  '苓':['茯苓，草木根实，安和沉稳。','F','R'],
  '荀':['香草名，清雅有度，谦和守礼。','N','R'],
  '芊':['草木茂盛，生机蓬勃，清秀可人。','F','R'],
  '菀':['草木茂盛貌，繁茂向荣，温婉有度。','F','R'],
  '蕤':['草木华垂，繁盛柔美，风姿婉约。','F','R'],
  '苾':['芳香，芬芳远播，气质清芬。','F','R'],
  '蓂':['瑞草蓂荚，祥瑞之兆，吉庆可期。','N','R'],
  '嫄':['周人始祖之母，德厚流长，端庄贤淑。','F','R'],
  '媗':['女子名用字，宽和娴雅，仪态从容。','F','R'],
  '婳':['女子娴静美好，温婉清雅。','F','R'],
  '劼':['谨慎勤勉，办事稳当，用力不懈。','M','R'],
  '勖':['勉励，自强不息，勤勉上进。','M','R'],
  '劭':['美好、高尚，德行嘉美，年高德劭。','M','R'],
  '琛':['珍宝，贵重难得，内蕴丰厚。','M','R'],
  '珉':['似玉之石，温润细腻，质朴可亲。','N','R'],
  '瑭':['玉名，温润光洁，品质端好。','N','R'],
  '璩':['玉环，圆融完满，贵而不骄。','N','R'],
  '瑨':['似玉美石，光洁可珍。','N','R'],
  '泓':['水深而广，学识深厚，胸襟开阔。','M'],
  '渝':['改变、坚守，守正不渝，心志坚定。','N'],
  '濯':['洗涤，清白自持，一尘不染。','M','R'],
  '灏':['水势浩大，气魄宏阔，胸怀宽广。','M','R'],
  '榛':['丛木茂盛，根基深厚，生生不息。','N','R'],
  '榕':['榕树垂荫，荫庇广远，福泽后人。','N','R'],
  '槐':['槐木高大，位列三公，贵显稳重。','M','R'],
  '樨':['桂花，芬芳清远，品性高洁。','F','R'],
  '栩':['生动传神，灵秀活泼，才思灵动。','N'],
  '荃':['香草，喻贤明君主，德被四方。','F','R'],
  '荻':['芦荻，柔韧不屈，风骨自在。','F','R'],
  '葳':['草木繁茂，生机盛大，气象丰茂。','N','R'],
  '蒨':['草木茂盛，鲜明艳丽，光彩照人。','F','R'],
  '蓥':['磨砺使锐利，砥砺精进，锋芒内蕴。','N','R'],
  '愔':['安和恬静，心境平和，从容自若。','F','R'],
  '恺':['和乐、凯旋，仁厚和顺，喜乐安康。','M'],
  '恪':['恭敬谨慎，守礼持重，行事端方。','M'],
  '恂':['诚信恭谨，笃实守信，为人可托。','M','R'],
  '懋':['勤勉盛大，功业昌隆，德业并进。','M','R'],
  '弈':['对弈博弈，谋略周全，从容有度。','M','R'],
  '奕':['神采奕奕，光明盛大，精神饱满。','M'],
  '竣':['事毕功成，圆满顺遂，善始善终。','M'],
  '翊':['辅佐、飞举，辅助有功，振翅高飞。','M'],
  '翎':['鸟羽，轻盈灵秀，风姿清举。','F','R'],
  '翾':['轻飞貌，轻盈灵动，姿态优美。','F','R'],
  '皎':['洁白明亮，清白纯粹，光明磊落。','F','R'],
  '皞':['广大明亮，光明浩荡，气象开阔。','M','R'],
  '稹':['草木丛生，繁茂紧密，根基深厚。','M','R'],
  '稷':['五谷之长，民生之本，厚重可托。','M','R'],
  '琮':['玉制礼器，外方内圆，端庄守正。','M','R'],
  '璘':['玉色光彩，明润有华，内蕴光华。','N','R'],
  '铖':['纯金，质地纯粹，贵重坚实。','M','R'],
  '锴':['精铁，坚利耐用，刚毅有力。','M','R'],
  '镕':['熔铸，包容化育，涵容万物。','M','R'],
  '铄':['光明闪耀，光彩夺目，锋锐精进。','M','R'],
  '铉':['举鼎之具，担当重任，举足轻重。','M','R'],
  '铨':['衡量人才，公正持中，选贤任能。','M','R'],
  '滢':['水清澈明，清莹通透，心地澄澈。','F'],
  '沄':['水流回转，绵延不绝，柔韧有恒。','F','R'],
  '洧':['水名，清澈流长，源远不绝。','N','R'],
  '娉':['娉婷美好，姿容秀丽，举止端雅。','F','R'],
  '嫒':['美女，清丽柔美，温婉可人。','F','R'],
  '岐':['山名，岐山鸣凤，祥瑞之兆。','M','R'],
  '岑':['小而高的山，清峻挺拔，品格孤高。','N','R'],
  '岫':['山穴岩穴，云出其间，清幽自在。','F','R'],
  '嵘':['山势高峻，气象峥嵘，志气不凡。','M','R'],
  '曈':['日出将明，曙光初现，前途可期。','F','R'],
  '暻':['日光，光明照耀，气象清朗。','N','R'],
  '珀':['琥珀，温润光洁，内蕴光华。','F','R'],
  '珈':['玉饰，华美端庄，贵重有仪。','F','R'],
  '珞':['玉石，坚硬光洁，品质坚贞。','N','R'],
  '琬':['美玉，温润圆润，品性纯良。','F','R'],
  '瑗':['玉器大孔璧，宽厚圆融，器量宽宏。','N','R'],
  '瓒':['礼器玉圭，端正贵重，可承大礼。','M','R'],
  '熹':['熹微之光，光明渐起，前景可望。','M','R'],
  '暄':['温暖，日光暖和，和气致祥。','F','R'],
  '晞':['日光初照，露将干，清新明净。','F','R'],
  '暹':['日光升起，日进有功，不断精进。','M','R'],
  '沁':['沁润心脾，清润宜人，温润可亲。','F'],
  '沐':['沐浴恩泽，受润于德，清洁自持。','N'],
  '沅':['沅水，清流绵长，源远流长。','N','R'],
  '峻':['高峻挺拔，品格清高，志向高远。','M'],
  '峤':['山尖而高，锐意进取，志气高昂。','M','R'],
  '素':['素朴纯净，不染浮华，清白自守。','F'],
  '绮':['华美绮丽，文采绚烂，风华出众。','F'],
  '绍':['承继祖业，赓续绵延，光大前绪。','M'],
  '维':['维系纲常，持守中正，担当有度。','N'],
  '纲':['纲举目张，条理分明，总揽全局。','M'],
  '绪':['端绪条理，传承有序，事业有承。','N'],
  '曼':['姿容柔美，气度舒展，风采从容。','F'],
  '丽':['秀丽端美，姿容清丽，光彩照人。','F'],
  '琦':['美玉，奇珍可贵，光彩内蕴。','F'],
  '岚':['山间雾气，清幽高远，气韵疏朗。','F'],
  '煜':['照耀光明，光采焕发，前程辉映。','M'],
  '炜':['光华炽盛，光明磊落，气度明朗。','M'],
  '灿':['光彩灿烂，明媚开朗，光采照人。','N'],
  '烨':['火光盛明，光彩闪耀，气象辉煌。','M'],
  '炫':['光彩耀目，才华外显，风采出众。','M'],
  '昀':['日光，光明和煦，温润明朗。','N'],
  '璟':['玉之光彩，明润内蕴，气质端方。','N']
  };

  var F_SET='欣悦琪琳瑶璐璇萱芝芸蓉慧颖映晴晗雪露雨溪玉珍珠诗敏静雅凤洁玲娜妤姝嫣婧婉娟婷淑娴惠慈柔梓沁雯霓澜滢旖菡蘅芷芙苓芊菀蕤苾蓂嫄媗婳槿樨荃荻蒨愔翎翾皎湉璎娉嫒岫曈珀珈琬晞沁沐沅曼丽琦岚素绮滢蓉';
  var M_SET='宇宙轩睿浩瀚泽润博文彬俊彦哲毅恒景皓熙瑞荣靖宸凯帆霖鸿玮阳旭松柏桐楠林山岳峰川海江波涛泉渊龙鹏鹤麟虎骏骥驰楷栋梁柱森榆檀朗晏晟旸昊旻昱慕刚勇劲谋策政治邦东国建军志永庆飞涛磊超亮辉洋航铭锐锋钧鑫墨德仁义礼智信忠孝廉谦勤俭朴康泰丰裕厚广宽容强健伟豪杰英雄冠魁煜炜烨炫劭劼勖琛瓒铖锴镕铄铉铨稹稷琮璘崧洵洺淞燚燊胤頔暐霈韬骐麒儡';

  /* ---------- 基础工具 ---------- */
  function strokeOf(c,ex){
    if(ex&&ex[c]) return Number(ex[c]);
    if(KX[c]!=null) return KX[c];
    return null;
  }
  function wxOfStroke(n){ var m=n%10; if(m===1||m===2) return '木'; if(m===3||m===4) return '火'; if(m===5||m===6) return '土'; if(m===7||m===8) return '金'; return '水'; }
  function wxOfChar(c){ return WXD[c]||(KX[c]?wxOfStroke(KX[c]):''); }
  var JI=[1,3,5,6,7,8,11,13,15,16,17,18,21,23,24,25,29,31,32,33,35,37,39,41,45,47,48,52,57,61,63,65,67,68,81];
  var BAN=[27,38,42,43,49,50,51,53,55,58,71,72,73,75,77,78];
  function tier(n){ if(JI.indexOf(n)>=0) return {t:'吉',v:1,cls:'nm-ji'}; if(BAN.indexOf(n)>=0) return {t:'半吉',v:0.5,cls:'nm-ban'}; return {t:'凶',v:0,cls:'nm-xiong'}; }
  var NUMTXT={
   1:'太极之数，万物开泰，利禄亨通。',3:'进取之数，智达明敏，名利双收。',
   5:'福寿之数，阴阳和合，家门荣光。',6:'安稳之数，天德地祥，稳中得进。',
   7:'精悍之数，刚毅果断，可成大事。',8:'坚刚之数，意志刚健，可期大成。',
   11:'旱苗逢雨，调顺发达，恢弘泽世。',13:'智略超群，博学多才，成就可期。',
   15:'福寿圆满，富贵荣誉，德高望重。',16:'厚重之数，能获众望，成就大业。',
   17:'刚强之数，权威显达，宜守正持中。',18:'铁镜重磨，有志竟成，百事亨通。',
   21:'明月中天，光风霁月，备受尊崇。',23:'旭日东升，权威旺盛，名显四方。',
   24:'掘藏得金，家门余庆，白手成家。',25:'荣俊之数，资性英敏，才德兼备。',
   29:'智谋兼备，宜守谦和，方得平顺。',31:'智勇得志，博得名利，可成大业。',
   32:'宝马金鞍，侥幸多能，财帛丰盈。',33:'旭日升天，才德开展，名闻天下。',
   35:'温和之数，技艺通达，宜静不宜动。',37:'权威显达，热诚忠信，终身荣富。',
   39:'富贵荣华，暗含风波，宜守中道。',41:'德高望重，名利双收，前途光明。',
   45:'新生泰和，顺风扬帆，富贵繁荣。',47:'点石成金，万事如意，福禄长寿。',
   48:'古松立鹤，德智兼备，洋洋大观。',52:'先见之明，智谋超群，名利双收。',
   57:'寒雪青松，历尽艰辛，终获成功。',61:'云遮半月，宜守谦谨，方得平顺。',
   63:'万物化育，慈祥有德，福禄绵长。',65:'巨流归海，家运隆昌，福寿绵长。',
   67:'顺风扬帆，天赋吉运，家道繁昌。',68:'思虑周详，兴家立业，财源广进。',
   9:'穷迫之数，宜静守待时，不宜强求。',10:'空虚之数，宜稳守根基，忌浮夸冒进。',
   12:'薄弱之数，外华内虚，宜积德养力。',14:'破兆之数，宜守本分，勿贪勿冒进。',
   19:'多难之数，宜积德修身，方得转机。',20:'虚耗之数，宜收敛守成。',
   22:'秋草逢霜，宜养气蓄势。',26:'变怪之数，宜守正持中。',
   34:'破家之数，宜谨慎守成。',44:'烦闷之数，宜静心养性。',
   2:'分离之数，混沌未定，宜守不宜进。',4:'凶变之数，万事休止，莫妄动。',
   27:'半吉半凶，宜守中道，可进可退。',30:'半吉半凶，浮沉不定，宜守本分。'
  };
  function shengMap(){ return {'木':'火','火':'土','土':'金','金':'水','水':'木'}; }
  function keMap(){ return {'木':'土','土':'水','水':'火','火':'金','金':'木'}; }
  function relTxt(a,b){ if(a===b) return '比和'; if(shengMap()[a]===b) return '顺生'; if(shengMap()[b]===a) return '逆生'; if(keMap()[a]===b) return '相克'; return '被克'; }

  function parseExtra(s){
    var o={};
    (s||'').replace(/，/g,',').split(/[,;；\s]+/).forEach(function(x){
      var m=/^([\u4e00-\u9fa5])\s*[:：]\s*(\d{1,2})$/.exec(x);
      if(m) o[m[1]]=Number(m[2]);
    });
    return o;
  }
  function meaningOf(c){
    if(M2[c]) return M2[c][0];
    var d=DEFD[c];
    if(!d) return '';
    d=d.replace(/^（[^）]*）/,'');
    d=d.replace(/，?与[“"][^”"]*[”"]相对/,'');
    d=d.replace(/^[，、]?/,'');
    var cut=d.search(/[：。；，]/);
    if(cut>=1) d=d.slice(0,cut);
    d=d.replace(/^[\s　]+/,'');
    if(d.length>26) d=d.slice(0,26);
    return d;
  }
  function genderOf(c){
    if(M2[c]) return M2[c][1]||'N';
    if(F_SET.indexOf(c)>=0) return 'F';
    if(M_SET.indexOf(c)>=0) return 'M';
    return 'N';
  }
  function isRare(c){
    if(M2[c] && M2[c][2]==='R') return true;
    if(M2[c]) return false;
    return !KX[c] || KX[c]>24 || !meaningOf(c);
  }
  function toneOf(c){
    var p=PYD[c]; if(!p) return 0;
    var t1='āēīōūǖ',t2='áéíóúǘ',t3='ǎěǐǒǔǚ',t4='àèìòùǜ';
    for(var i=0;i<p.length;i++){
      if(t1.indexOf(p[i])>=0) return 1;
      if(t2.indexOf(p[i])>=0) return 2;
      if(t3.indexOf(p[i])>=0) return 3;
      if(t4.indexOf(p[i])>=0) return 4;
    }
    return 0;
  }

  /* ---------- 五格 ---------- */
  function calcFive(sx, gm, ex){
    var chars=sx.split('').concat(gm.split(''));
    var st=chars.map(function(c){return strokeOf(c,ex);});
    var miss=chars.filter(function(c,i){return st[i]==null;});
    if(miss.length) return {miss:miss};
    var sxN=st.slice(0,sx.length), gN=st.slice(sx.length);
    var sxs=sxN.reduce(function(a,b){return a+b;},0);
    var gn=gN.reduce(function(a,b){return a+b;},0);
    var tian=sx.length>=2?sxs:sxs+1;
    var ren=(sx.length>=2?sxN[sxN.length-1]:sxs)+(gN[0]||1);
    var di=gN.length>1?gn:(gN[0]||1)+1;
    var zong=sxs+gn;
    var wai=zong-ren+1;
    var rows=[['天格',tian,'祖业·先天',wxOfStroke(tian)],['人格',ren,'主运·性格',wxOfStroke(ren)],['地格',di,'前运·少年',wxOfStroke(di)],['总格',zong,'后运·一生',wxOfStroke(zong)],['外格',wai,'外缘·人际',wxOfStroke(wai)]];
    var tx=wxOfStroke(tian),rx=wxOfStroke(ren),dx=wxOfStroke(di);
    var r1=relTxt(tx,rx), r2=relTxt(rx,dx);
    var hasKe=(r1==='相克'||r1==='被克'||r2==='相克'||r2==='被克');
    var good=hasKe?0:((r1==='顺生'||r1==='比和'?1:0)+(r2==='顺生'||r2==='比和'?1:0));
    return {st:st,rows:rows,tian:tian,ren:ren,di:di,zong:zong,wai:wai,tx:tx,rx:rx,dx:dx,r1:r1,r2:r2,good:good,gn:gn,gN:gN};
  }

  /* ---------- 评分（百分制，分档更细） ---------- */
  var UPG=[1,3,5,8,11,13,15,16,21,23,24,25,31,32,33,35,37,41,45,47,48,52,57,61,63,65,67,68,81];
  function numGrade(n){ if(UPG.indexOf(n)>=0) return 1; if(JI.indexOf(n)>=0) return 0.8; if(BAN.indexOf(n)>=0) return 0.4; return 0; }
  function relGrade(r){ if(r==='顺生') return 1; if(r==='比和') return 0.85; if(r==='逆生') return 0.4; if(r==='相克') return 0.2; return 0.1; }
  function scoreName(sx,gm,ex,likes,anti,sex,bei){
    var f=calcFive(sx,gm,ex); if(f.miss) return null;
    var s5=numGrade(f.tian)*3 + (numGrade(f.ren)+numGrade(f.di)+numGrade(f.zong)+numGrade(f.wai))*8;
    var s3=(relGrade(f.r1)+relGrade(f.r2))*12.5;
    var sxy=0;
    if(likes && likes.length){
      var prim=likes[0], sec=likes.slice(1);
      var sc=gm.slice(bei?bei.length:0); if(!sc) sc=gm;
      var n=sc.split('').length;
      sc.split('').forEach(function(c){
        var w=wxOfChar(c);
        if(w===prim) sxy+=1;
        else if(sec.indexOf(w)>=0) sxy+=0.8;
        else if(anti && anti.indexOf(w)>=0) sxy+=0;
        else sxy+=0.2;
      });
      sxy=25*(sxy/n);
    } else sxy=14;
    var sy=0;
    if(gm.split('').every(function(c){ return !!meaningOf(c); })) sy+=6;
    var tones=gm.split('').map(toneOf), tset={}; tones.forEach(function(t){ if(t) tset[t]=1; });
    var distinct=Object.keys(tset).length;
    if(distinct===gm.split('').length) sy+=5; else if(distinct>=Math.ceil(gm.split('').length/2)) sy+=3;
    if(sex==='M'||sex==='F'){
      if(gm.split('').every(function(c){ var g=genderOf(c); return g==='N'||g===sex; })) sy+=2;
    } else sy+=2;
    var rareN=gm.split('').filter(isRare).length;
    sy=Math.max(0, sy-rareN*3);
    var total=Math.max(0,Math.min(100,Math.round(s5+s3+sxy+sy)));
    return {score:total,f:f,s5:s5,s3:s3,sxy:sxy,sy:sy};
  }

  /* ---------- 八字四柱（1900-2100 通用算法） ---------- */
  var GAN='甲乙丙丁戊己庚辛壬癸', ZHI='子丑寅卯辰巳午未申酉戌亥';
  var GAN_WX={甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
  var ZHI_WX={子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水'};
  function termDay(y,n){return bookTermDay(y,n);}




  function jdn(y,m,d){
    var a=Math.floor((14-m)/12), yy=y+4800-a, mm=m+12*a-3;
    return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045;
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
    return {
      yg:GAN[yg]+ZHI[yz], mg:GAN[mg]+ZHI[mb], dg:GAN[dg]+ZHI[dz], hg:GAN[hg]+ZHI[hi],
      gans:[GAN[yg],GAN[mg],GAN[dg],GAN[hg]], zhis:[ZHI[yz],ZHI[mb],ZHI[dz],ZHI[hi]],
      dayGan:GAN[dg], dayZhi:ZHI[dz]
    };
  }
  function xiYong(p){
    var w={木:0,火:0,土:0,金:0,水:0};
    var gw=[0.8,1.0,1.2,0.9], zw=[0.9,2.4,1.2,1.0];
    p.gans.forEach(function(g,i){ w[GAN_WX[g]]+=gw[i]; });
    p.zhis.forEach(function(z,i){ w[ZHI_WX[z]]+=zw[i]; });
    var me=GAN_WX[p.dayGan];
    var shengMe=null, meSheng=null, meKe=null, keMe=null;
    Object.keys(shengMap()).forEach(function(k){ if(shengMap()[k]===me) shengMe=k; if(keMap()[k]===me) keMe=k; });
    meSheng=shengMap()[me]; meKe=keMap()[me];
    var same=w[me]+w[shengMe], other=w[meSheng]+w[meKe]+w[keMe];
    var strong=same>=other*0.95;
    var like=[],anti=[];
    if(strong){ like=[meSheng,meKe]; anti=[me,shengMe]; }
    else { like=[shengMe,me]; anti=[meKe,keMe]; }
    var order=[like[0],like[1]];
    /* 若某喜用五行本身极弱则优先使用 */
    if(w[order[1]]>w[order[0]]+2){ var t=order[0]; order[0]=order[1]; order[1]=t; }
    return {w:w,me:me,same:same,other:other,strong:strong,like:like,anti:anti,order:order,
      txt:'日主'+me+'，生于'+p.zhis[1]+'月；同类（印比）力 '+same.toFixed(1)+'，异类（食伤财官）力 '+other.toFixed(1)+'，判为'+(strong?'身强':'身弱')+'，宜'+(strong?'泄耗':'生扶')+'，喜用 '+like[0]+'、'+like[1]+'，忌 '+anti[0]+'、'+anti[1]+'。'};
  }

  /* ---------- UI ---------- */

  function $(id){ return document.getElementById(id); }
  function toast(t){ try{ var x=document.getElementById('toast'); if(x){ x.textContent=t; x.classList.add('on'); clearTimeout(window.__nmTt); window.__nmTt=setTimeout(function(){ x.classList.remove('on'); },1800); } }catch(e){} }
  function val(id){ var e=$(id); return e?e.value:''; }
  function card(title,body,cls){ return '<div class="nm-card '+(cls||'')+'"><div class="nm-card-t">'+title+'</div><div class="nm-card-b">'+body+'</div></div>'; }
  function gridHtml(rows){
    return '<div class="nm-grid">'+rows.map(function(r){
      var tr=tier(r[1]);
      return '<div class="nm-cell"><div class="nm-cell-n">'+r[0]+'</div><div class="nm-cell-v">'+r[1]+'</div><div class="nm-cell-w">'+r[3]+'</div><div class="nm-cell-t '+tr.cls+'">'+tr.t+'</div><div class="nm-cell-d">'+r[2]+'</div></div>';
    }).join('')+'</div>';
  }
  function numTxtHtml(rows){
    return '<div class="nm-numtxt">'+rows.map(function(r){
      return '<div><b>'+r[0]+' '+r[1]+'（'+r[3]+'）：</b>'+(NUMTXT[r[1]]||tier(r[1]).t+'之数')+'</div>';
    }).join('')+'</div>';
  }
  function wordHtml(gm,ex,showAll){
    return gm.split('').map(function(c){
      var st=strokeOf(c,ex);
      var flags=[];
      if(genderOf(c)==='F') flags.push('偏女');
      if(genderOf(c)==='M') flags.push('偏男');
      if(isRare(c)) flags.push('生僻');
      return '<div class="nm-word"><span class="nm-wc">'+c+'</span><span class="nm-ws">'+(st==null?'?':st)+' 画｜'+wxOfChar(c)+'</span><span class="nm-wm">'+(meaningOf(c)||'（字典释义未收录，建议核对字义）')+(flags.length?'　<span class="nm-flag">'+flags.join('·')+'</span>':'')+'</span></div>';
    }).join('');
  }

  function pickedLikes(){
    var out=[];
    ['木','火','土','金','水'].forEach(function(w){
      var c=$('nmL'+w); if(c&&c.checked) out.push(w);
    });
    return out;
  }

  window.__dbg={val:val,$:$,fourPillars:fourPillars,xiYong:xiYong,scoreName:scoreName,calcFive:calcFive};
  /* ================= 农历 / 历法 ================= */
  function pad2(n){ return (n<10?'0':'')+n; }
  function dstr(y,m,d){ return y+'-'+pad2(m)+'-'+pad2(d); }
  function lunarToSolar(y,m,d,leap){
    var T=window.NL_LUNAR||[]; if(y<1900||y>2100) return null;
    var row=T[y-1900]; if(!row) return null;
    var parts=row[2].split('|'), off=0, hit=false;
    for(var i=0;i<parts.length;i++){
      var q=parts[i].split(':'); var mm=+q[0], lp=+q[1], len=+q[2];
      if(mm===m && lp===(leap?1:0)){ off+=d-1; hit=true; break; }
      off+=len;
    }
    if(!hit || !Number.isInteger(d) || d<1 || d>len) return null;
    var t=new Date(row[1]+'T00:00:00Z'); t.setUTCDate(t.getUTCDate()+off);
    return t;
  }
  function solarToLunar(y,m,d){
    var T=window.NL_LUNAR||[];
    var t=Date.UTC(y,m-1,d);
    for(var i=0;i<T.length;i++){
      var row=T[i]; var s=Date.parse(row[1]+'T00:00:00Z');
      var e=(i+1<T.length)?Date.parse(T[i+1][1]+'T00:00:00Z'):null;
      if(t>=s && (e===null||t<e)){
        var diff=Math.round((t-s)/86400000), parts=row[2].split('|');
        for(var k=0;k<parts.length;k++){
          var q=parts[k].split(':'); var len=+q[2];
          if(diff<len) return {y:+row[0],m:+q[0],d:diff+1,leap:!!+q[1]};
          diff-=len;
        }
      }
    }
    return null;
  }
  var LUNAR_M=['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'];
  var LUNAR_D=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
  function lunarStr(k){
    if(!k) return '—';
    return k.y+'年'+(k.leap?'闰':'')+LUNAR_M[k.m-1]+LUNAR_D[k.d-1];
  }
  function curSolar(){
    if(val('nmCal')==='l'){
      var ly=+val('nmLy'), lm=+val('nmLm'), ld=+val('nmLd'), lf=!!($('nmLeap')&&$('nmLeap').checked);
      if(!ly||!lm||!ld) return {err:'请填农历 年／月／日'};
      var dt=lunarToSolar(ly,lm,ld,lf);
      if(!dt){
        var T=window.NL_LUNAR||[]; var row=T[ly-1900];
        var has=false; if(row){ row[2].split('|').forEach(function(q){ var a=q.split(':'); if(+a[0]===lm&&+a[1]===1) has=true; }); }
        return {err: lf && !has ? ('农历'+ly+'年没有闰'+lm+'月，请取消「闰月」') : ('农历'+ly+'年'+(lf?'闰':'')+lm+'月没有'+ld+'日')};
      }
      return {y:dt.getUTCFullYear(),m:dt.getUTCMonth()+1,d:dt.getUTCDate(),fromLunar:true,leap:lf};
    }
    var b=val('nmBirth'); if(!b) return null;
    var p=b.split('-'); if(p.length!==3) return {err:'日期格式应为 年-月-日'};
    if(!validCivil(+p[0],+p[1],+p[2]))return {err:'公历生日无效，请核对年月日'};
    return {y:+p[0],m:+p[1],d:+p[2]};
  }
  var HOUR_NAME=['子时 23-1','丑时 1-3','寅时 3-5','卯时 5-7','辰时 7-9','巳时 9-11','午时 11-13','未时 13-15','申时 15-17','酉时 17-19','戌时 19-21','亥时 21-23'];
  var XZ_CUT=[[1,20,'水瓶座'],[2,19,'双鱼座'],[3,21,'白羊座'],[4,20,'金牛座'],[5,21,'双子座'],[6,22,'巨蟹座'],[7,23,'狮子座'],[8,23,'处女座'],[9,23,'天秤座'],[10,23,'天蝎座'],[11,22,'射手座'],[12,22,'摩羯座']];
  function xingZuoOf(m,d){
    var cur = XZ_CUT[11][2];
    for(var i=0;i<XZ_CUT.length;i++){
      if(m===XZ_CUT[i][0]){ cur = d>=XZ_CUT[i][1] ? XZ_CUT[i][2] : XZ_CUT[(i+11)%12][2]; break; }
    }
    return cur;
  }
  var SX=['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
  var GAN_WX_G={'甲':'木','乙':'木','丙':'火','丁':'火','戊':'土','己':'土','庚':'金','辛':'金','壬':'水','癸':'水'};
  var ZHI_WX_Z={'子':'水','丑':'土','寅':'木','卯':'木','辰':'土','巳':'火','午':'火','未':'土','申':'金','酉':'金','戌':'土','亥':'水'};

  /* ================= 姓名资料总成 ================= */
  function nlCtx(){
    var sx=val('nmXing').trim(), bei=val('nmBei').trim(), gm=val('nmMing').trim();
    var ex=parseExtra(val('nmBi'));
    var full=bei+gm, all=sx+full;
    var f=calcFive(sx,full,ex); if(f.miss) return {miss:f.miss,sx:sx,bei:bei,gm:gm};
    var dm=curSolar();
    var ctx={sx:sx,bei:bei,gm:gm,full:full,all:all,f:f,ex:ex,
      sex:(({M:'男',F:'女',N:'不限'}[val('nmSex')])||'不限'),
      sexKey:val('nmSex'), hour:+(val('nmHour')||0),
      likes:pickedLikes(), lunar:null, solar:null, p:null, xy:null};
    if(dm && !dm.err){
      ctx.solar=dstr(dm.y,dm.m,dm.d);
      ctx.lunar=solarToLunar(dm.y,dm.m,dm.d);
      ctx.p=fourPillars(dm.y,dm.m,dm.d,ctx.hour);
      ctx.xy=xiYong(ctx.p);
      if(!ctx.likes.length) ctx.likes=ctx.xy.like.slice();
    } else if(dm && dm.err){ ctx.dateErr=dm.err; }
    return ctx;
  }
  function nayinOf(gz){ return (window.NL_NAYIN||{})[gz]||''; }
  function baziRows(ctx){
    var p=ctx.p, o=[];
    o.push(['四柱', p.yg+'　'+p.mg+'　'+p.dg+'　'+p.hg]);
    o.push(['八字', p.yg+' '+p.mg+' '+p.dg+' '+p.hg]);
    var wxs=[p.yg,p.mg,p.dg,p.hg].map(function(gz){ return (GAN_WX_G[gz.charAt(0)]||'')+(ZHI_WX_Z[gz.charAt(1)]||''); });
    o.push(['五行', wxs.join(' ')]);
    o.push(['纳音', [p.yg,p.mg,p.dg,p.hg].map(nayinOf).join('、')]);
    return o;
  }
  function wxCensus(ctx){
    var p=ctx.p, c={木:0,火:0,土:0,金:0,水:0};
    [p.yg,p.mg,p.dg,p.hg].forEach(function(gz){
      var a=GAN_WX_G[gz.charAt(0)], b=ZHI_WX_Z[gz.charAt(1)]; if(a) c[a]++; if(b) c[b]++;
    });
    return c;
  }
  function wxSummary(ctx){
    var c=wxCensus(ctx), me=ctx.xy.me;
    var shengMe=null, meSheng=shengMap()[me], meKe=keMap()[me], keMe=null;
    Object.keys(shengMap()).forEach(function(k){ if(shengMap()[k]===me) shengMe=k; if(keMap()[k]===me) keMe=k; });
    var same=c[me]+c[shengMe], other=c[meSheng]+c[meKe]+c[keMe];
    return {c:c,same:same,other:other,me:me,shengMe:shengMe,meSheng:meSheng,meKe:meKe,keMe:keMe,
      txt:ctx.xy.strong?'八字偏强':'八字偏弱'};
  }
  function poemOf(c){ var x=(window.NL_POEM||{})[c]; return x? x : null; }
  function cyOf(c){ return (window.NL_CY||{})[c]||''; }
  function wxOfChar2(c){
    var w=(window.NM_WX||{})[c];
    if(w) return w;
    return wxOfChar(c);
  }
  function pyOf(c){ return (window.NM_PY||{})[c]||''; }
  function pyStrOf(all){
    var arr=all.split('').map(function(c){ return pyOf(c)||c; });
    return arr.join(' ');
  }
  /* 三才断语 */
  function sanCaiText(f){
    var r1=f.r1, r2=f.r2;
    var good1=(r1==='顺生'||r1==='比和'), good2=(r2==='顺生'||r2==='比和');
    var lv = f.good;
    var zong= lv===2 ? '三才配置大吉：天、人、地三格气脉贯通，基础稳固，成功运顺遂，能得长辈与部属之助，一生少大波折，可望名利双收。'
      : lv===1 ? '三才配置中吉：三格之中一处相生、一处受制，气脉半通，早年或中年略有波折，得用字五行补其不足，仍可稳步上升。'
      : '三才配置不吉：天人地三格气脉受制，基础不稳，成功须倍加努力，易受同辈牵制、身心劳碌之象，宜以用字五行与德行补之。';
    var ji= good2?'基础稳固，境遇安定，家宅与事业根基牢靠，能得部属之力。'
      : (r2==='逆生'?'基础尚安，唯内藏不安，宜静守持中，不宜冒进。'
      : '基础不稳，家庭易生风波，身心劳碌，宜修德养身、稳守根基。');
    var cg= good1?'能得上级提拔与长辈之助，事业顺遂，有志竟成。'
      : (r1==='逆生'?'虽有志气，然须自己努力，得长辈扶持方可有成。'
      : '成功路上易受压制与同辈排挤，事倍功半，宜守中待时。');
    var rj=({木:'口才佳、心思巧，惟易直言伤人，宜柔以济刚。',火:'善交际、性急，气盛易躁，宜忍让为先。',土:'稳重诚信，得人信赖，惟略欠机变。',金:'刚直果断，重义气，易与人争锋，宜宽和。',水:'圆融灵活，人缘广，惟宜定心守一。'})[f.rx];
    var xg=({木:'性情直爽，进取心强，富同情，惟易执拗。',火:'性情急躁，名利心重，行事锐利，须防中途波折。',土:'性情敦厚，守成有余，开创稍缓。',金:'性情刚毅，意志坚定，锋芒外露，宜藏锋。',水:'性聪慧，机变多智，惟须防多虑寡断。'})[f.rx];
    return {zong:zong,ji:ji,cg:cg,rj:rj,xg:xg,lv:lv};
  }
  var TAGMAP={首领运:[21,23,31,33,39,45,47,48,52,57,61,63,65,67,68,81], 富贵运:[24,29,32,33,37,39,41,45,47,48,52,57,61,63,65,67,68], 艺能运:[13,18,26,28,35,38,42,48], 刚情运:[7,8,17,18,37,38], 温和运:[5,6,15,16,24,25,31,32,35,37,39,41,45,47,48,52,57,61,63,65,67,68,81], 吉祥运:[1,3,5,6,7,8,11,13,15,16,17,18,21,23,24,25,29,31,32,33,35,37,39,41,45,47,48,52,57,61,63,65,67,68,81]};
  function tagsOf(n){
    var t=[]; Object.keys(TAGMAP).forEach(function(k){ if(TAGMAP[k].indexOf(n)>=0) t.push(k); });
    return t;
  }

  /* ================= 报告生成（HTML） ================= */
  function nmReportHtml(ctx, sc){
    var f=ctx.f, all=ctx.all;
    var lv = sc.score>=95?'上上':sc.score>=90?'上吉':sc.score>=80?'吉':sc.score>=70?'中平':'欠佳';
    var lik = ctx.likes||[];
    var charWx = ctx.full.split('').map(wxOfChar2);
    var hit = lik.filter(function(w){ return charWx.indexOf(w)>=0; });
    var remind = lik.length
      ? (hit.length
          ? '<div class="rp-remind rp-good">生辰八字喜用神为『'+lik.join('、')+'』，名字含「'+hit.join('、')+'」五行，命理匹配度佳！</div>'
          : '<div class="rp-remind rp-bad">生辰八字喜用神为『'+lik.join('、')+'』，名字未含『'+lik.join('、')+'』，民俗角度不宜使用！</div>')
      : '';
    var h='';
    h+='<div class="rp">';
    h+='<h2 class="rp-title">'+all+'　五格剖象法评分：'+sc.score+' 分（'+lv+'）</h2>';
    h+=remind;
    /* 基本信息 */
    h+='<h3 class="rp-h">— 基本信息 —</h3>';
    h+='<div class="rp-p">姓名发音：'+pyStrOf(all)+'</div>';
    h+='<div class="rp-p">姓名结构：'+ctx.sx+(ctx.bei?'＋辈分「'+ctx.bei+'」':'')+'＋名「'+ctx.gm+'」　共 '+all.length+' 字</div>';
    h+='<div class="rp-p">出生日期公历：'+(ctx.solar||'—')+'　'+HOUR_NAME[ctx.hour]+'</div>';
    h+='<div class="rp-p">出生日期农历：'+(ctx.lunar? lunarStr(ctx.lunar)+'（'+(ctx.lunar.leap?'闰月':'非闰月')+'）':'—')+'　时辰：'+HOUR_NAME[ctx.hour]+'</div>';
    h+='<div class="rp-p">性别：'+ctx.sex+'　生肖属相：'+(ctx.p? SX[ZHI.indexOf(ctx.p.zhis[0])] : '—')+'　星座：'+(ctx.solar? xingZuoOf(+ctx.solar.split('-')[1], +ctx.solar.split('-')[2]) : '—')+'</div>';
    if(ctx.p){
      /* 八字 */
      h+='<h3 class="rp-h">— 生辰八字分析 —</h3>';
      baziRows(ctx).forEach(function(r){ h+='<div class="rp-p">'+r[0]+'：'+r[1]+'</div>'; });
      var wc=wxCensus(ctx), ws=wxSummary(ctx);
      h+='<div class="rp-p">五行统计：金'+wc['金']+'　木'+wc['木']+'　水'+wc['水']+'　火'+wc['火']+'　土'+wc['土']+'（同类为：'+ws.me+'、'+ws.shengMe+'；异类为：'+ws.meSheng+'、'+ws.meKe+'、'+ws.keMe+'）</div>';
      h+='<div class="rp-p">八字分析：日主天干为'+ws.me+'，生于'+ctx.p.zhis[1]+'月，'+ws.txt+'；同类（印比）力量 '+ctx.xy.same.toFixed(1)+'，异类（食伤财官）力量 '+ctx.xy.other.toFixed(1)+'。</div>';
      h+='<div class="rp-p">用神分析：〖同类合计〗'+ctx.xy.same.toFixed(1)+'；〖异类合计〗'+ctx.xy.other.toFixed(1)+'；〖差〗'+Math.abs(ctx.xy.same-ctx.xy.other).toFixed(1)+'；〖综合旺衰〗'+ws.txt+'；〖八字喜用神〗八字喜「'+ctx.xy.like.join('、')+'」，「'+ctx.xy.like[0]+'」就是此命的「喜神」。</div>';
      h+='<div class="rp-p">喜用神：'+ctx.xy.like.join('、')+'　｜　忌神：'+ctx.xy.anti.join('、')+'</div>';
      h+='<div class="rp-p">取名建议：'+ (hit.length? '名字已含喜用五行「'+hit.join('、')+'」，与命局相配，可用。' : '名字未含喜用五行「'+ctx.xy.like.join('、')+'」，建议改用带『'+ctx.xy.like[0]+'』五行的字，以补命局。') +'</div>';
    } else if(ctx.dateErr){
      h+='<div class="rp-p rp-bad">生辰未录入：'+ctx.dateErr+'（八字与喜用部分暂缺，仅列五格三才）</div>';
    }
    /* 五格 */
    h+='<h3 class="rp-h">— 姓名五格数理和五行属性分析 —</h3>';
    h+='<div class="rp-p">名字五行（字义五行）：'+ctx.full.split('').map(function(c){ return c+'('+wxOfChar2(c)+')'; }).join('　')+'</div>';
    h+='<div class="rp-p">五格：'+f.rows.map(function(r){ return r[0]+r[1]+'('+tier(r[1]).t+')'; }).join('　')+'</div>';
    h+='<div class="rp-p">三才：天才'+f.tian+'('+f.tx+') → 人才'+f.ren+'('+f.rx+') → 地才'+f.di+'('+f.dx+')　【'+(f.good===2?'大吉':(f.good===1?'吉':'凶'))+'】</div>';
    h+='<div class="rp-p">评分构成：五格数理 '+sc.s5.toFixed(1)+'/35　·　三才 '+sc.s3.toFixed(1)+'/25　·　喜用五行 '+sc.sxy.toFixed(1)+'/25　·　字义音韵 '+sc.sy+'/15</div>';
    /* 名字释义 */
    h+='<h3 class="rp-h">— 名字释义 —</h3>';
    ctx.full.split('').forEach(function(c){
      var po=poemOf(c), cy=cyOf(c);
      h+='<div class="rp-char"><div class="rp-char-h">【'+c+'】<span class="rp-tag">五行：'+wxOfChar2(c)+'</span><span class="rp-tag">康熙笔画：'+strokeOf(c,ctx.ex)+'</span><span class="rp-tag">'+(pyOf(c)||'')+'</span></div>';
      h+= po? '<div class="rp-p"><b>古诗出处</b>　'+po[0]+'　——'+po[1]+'</div>' : '<div class="rp-p"><b>古诗出处</b>　（此字古诗句库未收，以下列成语与释义为准）</div>';
      h+= cy? '<div class="rp-p"><b>成语引用</b>　'+cy+'</div>' : '';
      h+='<div class="rp-p"><b>用字解释</b>　'+(meaningOf(c)||'（康熙字典释义未收，可参照字书补录）')+'</div>';
      h+='</div>';
    });
    /* 五格释义 */
    h+='<h3 class="rp-h">— 五格释义 —</h3>';
    f.rows.forEach(function(r){
      var n=r[1], g=window.NL81[n];
      var t=tier(n);
      h+='<div class="rp-ge"><div class="rp-ge-h">'+r[0]+'：'+n+'（'+r[3]+'）　'+t.t+'　'+(g?g[0]:'')+'</div>';
      if(g){
        h+='<div class="rp-p"><b>诗曰</b>　第'+n+'数（'+g[0]+'）：'+g[2]+'</div>';
        h+='<div class="rp-p"><b>基业</b>　'+g[3]+'</div>';
        h+='<div class="rp-p"><b>家庭</b>　'+g[4]+'</div>';
        h+='<div class="rp-p"><b>健康</b>　'+g[5]+'</div>';
        h+='<div class="rp-p"><b>含义</b>　'+g[6]+'</div>';
      }
      var tg=tagsOf(n);
      if(tg.length) h+='<div class="rp-p"><b>暗示</b>　'+tg.join('、')+'</div>';
      h+='</div>';
    });
    /* 三才 */
    var st=sanCaiText(f);
    h+='<h3 class="rp-h">— 天地人三才释义 —</h3>';
    h+='<div class="rp-p">您的姓名三才配置为：'+f.tx+'→'+f.rx+'→'+f.dx+'　【'+(f.good===2?'大吉':f.good===1?'吉':'凶')+'】。它具有如下数理诱导力，据此会对人生产生一定的影响。</div>';
    h+='<div class="rp-p">'+st.zong+'</div>';
    h+='<div class="rp-p"><b>对基础运的影响：</b>'+st.ji+'</div>';
    h+='<div class="rp-p"><b>对成功运的影响：</b>'+st.cg+'</div>';
    h+='<div class="rp-p"><b>对人际关系的影响：</b>'+st.rj+'</div>';
    h+='<div class="rp-p"><b>对性格的影响：</b>'+st.xg+'</div>';
    /* 数理暗示 */
    h+='<h3 class="rp-h">— 数理暗示 —</h3>';
    f.rows.forEach(function(r){
      var tg=tagsOf(r[1]);
      if(tg.length) h+='<div class="rp-p">'+r[0]+' '+r[1]+'：'+tg.join('、')+'</div>';
    });
    /* 总评 */
    h+='<h3 class="rp-h">— 五格三才总评及建议 —</h3>';
    var good=f.good;
    var adv = sc.score>=90
      ? '此名五格数理多吉、三才'+(good===2?'贯通':'尚通')+(hit.length?'，且补足八字喜用，命理搭配得当，可优先取用。':'，但未补八字喜用，若能换一字属「'+lik[0]+'」则更佳。')
      : sc.score>=75
      ? '此名数理尚可，'+(good===2?'三才贯通':'三才略有牵制')+'，'+(hit.length?'已含喜用五行，可用。':'未合喜用，建议调整用字五行。')
      : '此名数理与三才均有欠缺，'+(hit.length?'虽含喜用':'亦未合喜用五行')+'，建议另择他名。';
    h+='<div class="rp-p">'+adv+'</div>';
    h+='<div class="rp-p rp-small">备注：以上为传统民俗姓名学（五格剖象、三才、81 数理）参考，仅供文化赏析，不构成人生的科学判定；笔画依《康熙字典》，命理请先生复核。版权：舒清东</div>';
    h+='<div class="btnrow" style="margin-top:10px"><button class="ghost" id="nmRepSave">导出此名报告TXT</button><button class="ghost" id="nmRepCopy">复制此名报告</button></div>';
    h+='</div>';
    return h;
  }
  function nmReportTxt(ctx, sc){
    var f=ctx.f, all=ctx.all, t='';
    var lik=ctx.likes||[], charWx=ctx.full.split('').map(wxOfChar2);
    var hit=lik.filter(function(w){ return charWx.indexOf(w)>=0; });
    t+=all+'    五格剖象法评分：'+sc.score+'分\n';
    t+=(lik.length? (hit.length? '生辰八字喜用神为『'+lik.join('、')+'』，名字包含喜用五行，命理匹配度佳！' : '生辰八字喜用神为『'+lik.join('、')+'』，名字未含『'+lik.join('、')+'』，不宜使用！') : '')+'\n\n';
    t+='-- 基本信息 --\n';
    t+='姓名发音：'+pyStrOf(all)+'\n';
    t+='出生日期公历：'+(ctx.solar||'—')+'　'+HOUR_NAME[ctx.hour]+'\n';
    t+='出生日期农历：'+(ctx.lunar? lunarStr(ctx.lunar)+'（'+(ctx.lunar.leap?'闰月':'非闰月')+'）':'—')+'　时辰：'+HOUR_NAME[ctx.hour]+'\n';
    t+='性别：'+ctx.sex+'\n生肖属相：'+(ctx.p?SX[ZHI.indexOf(ctx.p.zhis[0])]:'—')+'\n星座：'+(ctx.solar?xingZuoOf(+ctx.solar.split('-')[1],+ctx.solar.split('-')[2]):'—')+'\n\n';
    if(ctx.p){
      t+='-- 生辰八字分析 --\n';
      baziRows(ctx).forEach(function(r){ t+=r[0]+'：'+r[1]+'\n'; });
      var wc=wxCensus(ctx), ws=wxSummary(ctx);
      t+='五行统计：金'+wc['金']+' 木'+wc['木']+' 水'+wc['水']+' 火'+wc['火']+' 土'+wc['土']+'（同类为：'+ws.me+'、'+ws.shengMe+'；异类为：'+ws.meSheng+'、'+ws.meKe+'、'+ws.keMe+'）\n';
      t+='八字分析：日主天干为'+ws.me+'，生于'+ctx.p.zhis[1]+'月，'+ws.txt+'。\n';
      t+='用神分析：〖同类合计〗'+ctx.xy.same.toFixed(1)+'；〖异类合计〗'+ctx.xy.other.toFixed(1)+'；〖差〗'+Math.abs(ctx.xy.same-ctx.xy.other).toFixed(1)+'；〖综合旺衰〗'+ws.txt+'；〖八字喜用神〗八字喜「'+ctx.xy.like.join('、')+'」，「'+ctx.xy.like[0]+'」就是此命的「喜神」。\n';
      t+='喜用神：'+ctx.xy.like.join('、')+'　忌神：'+ctx.xy.anti.join('、')+'\n';
      t+='取名建议：'+(hit.length?'名字已含喜用五行「'+hit.join('、')+'」，可用。':'建议改用带『'+ctx.xy.like[0]+'』五行的字补命局。')+'\n\n';
    }
    t+='-- 姓名五格数理和五行属性分析 --\n';
    t+='名字五行：'+ctx.full.split('').map(function(c){ return c+'('+wxOfChar2(c)+')'; }).join('  ')+'\n';
    t+='五格：'+f.rows.map(function(r){ return r[0]+r[1]+'('+tier(r[1]).t+')'; }).join('  ')+'\n';
    t+='三才：'+f.tx+'→'+f.rx+'→'+f.dx+'　【'+(f.good===2?'大吉':f.good===1?'吉':'凶')+'】\n\n';
    t+='-- 名字释义 --\n';
    ctx.full.split('').forEach(function(c){
      var po=poemOf(c), cy=cyOf(c);
      t+='【'+c+'】五行：'+wxOfChar2(c)+'　康熙笔画：'+strokeOf(c,ctx.ex)+'\n';
      t+=(po? '古诗：'+po[0]+'　——'+po[1] : '古诗：（库未收）')+'\n';
      if(cy) t+='成语：'+cy+'\n';
      t+='释义：'+(meaningOf(c)||'—')+'\n\n';
    });
    t+='-- 五格释义 --\n';
    f.rows.forEach(function(r){
      var n=r[1], g=window.NL81[n];
      t+=r[0]+'：'+n+'（'+(g?g[0]:'')+'）'+tier(n).t+'\n';
      if(g){ t+='诗曰：'+g[2]+'\n基业：'+g[3]+'\n家庭：'+g[4]+'\n健康：'+g[5]+'\n含义：'+g[6]+'\n'; }
      var tg=tagsOf(n); if(tg.length) t+='暗示：'+tg.join('、')+'\n';
      t+='\n';
    });
    var st=sanCaiText(f);
    t+='-- 天地人三才释义 --\n';
    t+='三才配置：'+f.tx+'→'+f.rx+'→'+f.dx+'　【'+(f.good===2?'大吉':f.good===1?'吉':'凶')+'】\n';
    t+=st.zong+'\n';
    t+='对基础运的影响：'+st.ji+'\n对成功运的影响：'+st.cg+'\n对人际关系的影响：'+st.rj+'\n对性格的影响：'+st.xg+'\n\n';
    t+='-- 数理暗示 --\n';
    f.rows.forEach(function(r){ var tg=tagsOf(r[1]); if(tg.length) t+=r[0]+' '+r[1]+'：'+tg.join('、')+'\n'; });
    t+='\n-- 五格三才总评及建议 --\n';
    t+=(sc.score>=90?'五格数理多吉、三才'+(f.good===2?'贯通':'尚通')+(hit.length?'，且补足八字喜用，可优先取用。':'，但未补八字喜用，建议换一字属「'+lik[0]+'」。'):(sc.score>=75?'数理尚可，可用，宜按喜用微调用字。':'数理与三才欠缺，建议另择他名。'))+'\n\n';
    t+='备注：传统民俗姓名学参考，非科学判定；笔画依《康熙字典》。版权：舒清东 18285542881\n';
    return t;
  }

  window.nmBazi=function(){
    var dm=curSolar();
    var box=$('nmBazi');
    if(!dm){ toast('请先填出生日期'); return null; }
    if(dm.err){ toast(dm.err); if(box) box.innerHTML=card('日期有误',dm.err,'nm-warn'); return null; }
    var hi=+(val('nmHour')||0);
    var p=fourPillars(dm.y,dm.m,dm.d,hi), xy=xiYong(p);
    var lun=solarToLunar(dm.y,dm.m,dm.d);
    var ctx0={p:p,xy:xy,likes:xy.like,hour:hi};
    var wc=wxCensus(ctx0), ws=wxSummary(ctx0);
    var wlist=['木','火','土','金','水'].map(function(w){ return w+' '+wc[w]; }).join('　');
    if(box) box.innerHTML=card('八字四柱 · 喜用神',
      '<div class="nm-bz"><b>公历：</b>'+dstr(dm.y,dm.m,dm.d)+'　'+HOUR_NAME[hi]+'</div>'
      +'<div class="nm-bz"><b>农历：</b>'+lunarStr(lun)+'（'+(lun?(lun.leap?'闰月':'非闰月'):'—')+'）</div>'
      +'<div class="nm-bz"><b>四柱：</b>'+p.yg+'　'+p.mg+'　'+p.dg+'　'+p.hg+'</div>'
      +'<div class="nm-bz"><b>五行统计：</b>'+wlist+'</div>'
      +'<div class="nm-bz">'+xy.txt+'</div>'
      +'<div class="nm-bz nm-bz-t">已按八字自动勾选喜用五行；如需改定，直接改勾选即可覆盖。</div>','nm-ok');
    window.__AUTO=xy;
    ['木','火','土','金','水'].forEach(function(w){
      var c=$('nmL'+w); if(c) c.checked=(xy.like.indexOf(w)>=0);
    });
    xiNote();
    return {p:p,xy:xy};
  };

  function xiNote(){
    var n=$('nmXiNote'); if(!n) return;
    var a=window.__AUTO, cur=pickedLikes();
    if(!a){ n.style.display='none'; return; }
    var same=(a.like.slice().sort().join()===cur.slice().sort().join());
    n.style.display='block';
    n.innerHTML = same
      ? '当前为<b>自动推算喜用</b>（'+a.like.join('、')+'）　忌 '+a.anti.join('、')+'。手动改勾选即可覆盖。'
      : '⚠ 当前为<b>手动选定喜用</b>（'+(cur.join('、')||'未选')+'），已覆盖自动推算结果（自动为 '+a.like.join('、')+'）。';
  }
  window.__xiNote=xiNote;

window.nmRun=function(){
    var ctx=nlCtx();
    var out=$('nmOut');
    if(!ctx){ toast('请先填姓氏'); return; }
    if(ctx.miss){ out.innerHTML=card('待补笔画','以下字未收录康熙笔画：<b>'+ctx.miss.join('、')+'</b><br>请在「补字笔画」按「字:笔画」补录，如 <b>'+ctx.miss[0]+':12</b>，再算一次。','nm-warn'); return; }
    if(!ctx.gm){ toast('请填名字或用「生成佳名」'); return; }
    var anti=(ctx.xy?ctx.xy.anti:[]);
    var sc=scoreName(ctx.sx, ctx.full, ctx.ex, ctx.likes, anti, ctx.sexKey, ctx.bei);
    if(!sc){ out.innerHTML=card('无法评分','名字笔画异常，请检查用字或补录笔画。','nm-warn'); return; }
    out.innerHTML=nmReportHtml(ctx, sc);
    window.__LAST=sc; window.__CTX=ctx;
    var rb=$('nmRepSave'), rc=$('nmRepCopy');
    if(rb) rb.onclick=function(){
      var t=nmReportTxt(window.__CTX, window.__LAST);
      dlText(t,'姓名测评_'+window.__CTX.all+'.txt');
    };
    if(rc) rc.onclick=function(){
      var t=nmReportTxt(window.__CTX, window.__LAST);
      try{ navigator.clipboard.writeText(t).then(function(){ toast('已复制'); },function(){ toast('复制失败，请用导出TXT'); }); }catch(e){ toast('复制失败'); }
    };
  };

/* 生成 ≥90 分佳名 */
  window.__NM_HIST={used:{},round:0,max:5};
function nmHistKey(){ return val('nmXing').trim()+'|'+val('nmBei').trim()+'|'+(val('nmLen')||2)+'|'+(val('nmSex')||'N')+'|'+pickedLikes().sort().join(''); }
window.__NM_PARAM=nmHistKey();
window.nmResetHist=function(){
  window.__NM_HIST={used:{},round:0,max:5};
  var r=$('nmRetest'); if(r){ r.disabled=true; r.textContent='重测（剩 '+window.__NM_HIST.max+' 次）'; }
};
window.nmRetest=function(){
  var h=window.__NM_HIST;
  if(!h.round){ toast('请先生成第一批佳名'); return; }
  if(h.round-1>=h.max){ toast('重测次数已用完（最多 '+h.max+' 次）'); return; }
  window.nmGen(true);
};
window.nmGen=function(isRetest){
  var sx=val('nmXing').trim(), bei=val('nmBei').trim();
  var ex=parseExtra(val('nmBi'));
  var n=+(val('nmLen')||2), sex=val('nmSex')||'N';
  var allowRare=$('nmRare')&&$('nmRare').checked;
  var box=$('nmRec');
  if(!sx){ toast('请先填姓氏'); return; }
  if(sx.split('').some(function(c){return strokeOf(c,ex)==null;})){ toast('姓氏有字未收录笔画，请先补录'); return; }
  var pk=nmHistKey();
  if(window.__NM_PARAM!==pk){ window.nmResetHist(); window.__NM_PARAM=pk; }
  var h=window.__NM_HIST;
  if(isRetest && h.round-1>=h.max){ toast('重测次数已用完（最多 '+h.max+' 次）'); return; }
  var likes=pickedLikes(), anti=[];
  if(!likes.length){
    var dm=curSolar();
    if(dm && !dm.err){
      var xy=xiYong(fourPillars(dm.y,dm.m,dm.d,+(val('nmHour')||0)));
      likes=xy.like; anti=xy.anti; window.__AUTO=xy;
      ['木','火','土','金','水'].forEach(function(w){ var c=$('nmL'+w); if(c) c.checked=(likes.indexOf(w)>=0); });
      xiNote();
    }
  }
  if(!likes.length){ likes=['木','火','土','金','水']; }
  /* 候选字池 */
  var pool=[], BAD='死病凶恶贱贫苦孤寡夭折亡丧残废愁怨仇煞鬼魔妖淫色赌毒囚狱刑灾祸乱逆叛贼嫖赌咒尸殁殂殇孽冤孽疴疾疫瘟蛆虱蚤蚊蝇';
  Object.keys(M2).forEach(function(c){
    if(BAD.indexOf(c)>=0) return;
    if(sx.indexOf(c)>=0 || bei.indexOf(c)>=0) return;
    var st=strokeOf(c,ex); if(st==null||st<5||st>24) return;
    if(!allowRare && isRare(c)) return;
    var w=wxOfChar(c);
    if(likes.indexOf(w)<0) return;
    var g=genderOf(c);
    if(sex==='M' && g==='F') return;
    if(sex==='F' && g==='M') return;
    pool.push(c);
  });
  if(!pool.length){ box.innerHTML=card('无可用字','按当前喜用与性别筛选后没有可用字，请放宽喜用或勾选「含生僻字」。','nm-warn'); return; }
  var poemFirst=$('nmPoemFirst')&&$('nmPoemFirst').checked;
  var POEM=window.NL_POEM||{}, hasP=pool.filter(function(c){ return !!POEM[c]; });
  if(poemFirst && hasP.length>=8) pool=hasP;
  if(n>=4 && pool.length>26) pool=pool.slice(0,26);
  if(n===3 && pool.length>42) pool=pool.slice(0,42);

  var sxs=sx.split('').map(function(c){return strokeOf(c,ex);}).reduce(function(a,b){return a+b;},0);
  var beiN=bei?bei.split('').map(function(c){return strokeOf(c,ex)||0;}).reduce(function(a,b){return a+b;},0):0;
  var renBase=(sx.length>=2?strokeOf(sx.slice(-1),ex):sxs);
  if(bei){
    var rnFix=renBase+strokeOf(bei.split('')[0],ex);
    if(tier(rnFix).t==='凶'){ box.innerHTML=card('辈分字与姓不合','辈分字「'+bei+'」与姓构成人格 '+rnFix+'（'+tier(rnFix).t+'），五格欠佳；若辈分不可改，可在同辈中另择一字，或放宽评分看备选。','nm-warn'); return; }
  }
  var res=[], seen={};
  function pushRes(gm){
    if(seen[gm] || h.used[gm]) return; seen[gm]=1;
    var full=bei+gm;
    var everyone=scoreName(sx,full,ex,likes,anti,sex,bei);
    if(!everyone) return;
    if(everyone.score>=78) res.push({gm:gm,sc:everyone});
  }
  var i,j,k,l,c1,c2,c3,c4, s1,s2,s3,s4;
  if(n===1){
    for(i=0;i<pool.length;i++){
      c1=pool[i]; s1=strokeOf(c1,ex);
      if((!bei&&tier(renBase+s1).t==='凶')) continue;
      pushRes(c1);
    }
  } else if(n===2){
    for(i=0;i<pool.length;i++){
      c1=pool[i]; s1=strokeOf(c1,ex);
      if((!bei&&tier(renBase+s1).t==='凶')) continue;
      for(j=0;j<pool.length;j++){
        if(j===i) continue; c2=pool[j]; s2=strokeOf(c2,ex);
        if(toneOf(c1)&&toneOf(c1)===toneOf(c2)) continue;
        pushRes(c1+c2);
      }
    }
  } else if(n===3){
    for(i=0;i<pool.length;i++){
      c1=pool[i]; s1=strokeOf(c1,ex);
      if((!bei&&tier(renBase+s1).t==='凶')) continue;
      for(j=0;j<pool.length;j++){
        if(j===i) continue; c2=pool[j];
        for(k=0;k<pool.length;k++){
          if(k===i||k===j) continue; pushRes(c1+c2+pool[k]);
        }
      }
    }
  } else {
    for(i=0;i<pool.length;i++){
      c1=pool[i];
      if((!bei&&tier(renBase+strokeOf(c1,ex)).t==='凶')) continue;
      for(j=0;j<pool.length;j++){
        if(j===i) continue; c2=pool[j];
        for(k=0;k<pool.length;k++){
          if(k===i||k===j) continue; c3=pool[k];
          for(l=0;l<pool.length;l++){
            if(l===i||l===j||l===k) continue; pushRes(c1+c2+c3+pool[l]);
          }
        }
      }
    }
  }
  window.__DBGPOOL={pool:pool.length,likes:likes.slice(),res:res.length,n:n};window.__POOLARR=pool.slice();
  res.sort(function(a,b){ return b.sc.score-a.sc.score; });
  var top=res.filter(function(r){return r.sc.score>=90;});
  var rest=res.filter(function(r){return r.sc.score<90;});
  /* 结果去重：同首字最多 6 个，同五行组合最多 8 个，保证多样；每批取 20 个；先取 90 分以上，不足再补全量 */
  var TARGET=20;
  var show=[], fc={}, wc={}, used={};
  function take(list, caps){
    list.forEach(function(r){
      if(show.length>=TARGET) return;
      if(used[r.gm]) return;
      if(caps){
        var f0=r.gm.charAt(0), wpat=r.gm.split('').map(wxOfChar).join('');
        if((fc[f0]||0)>=6) return;
        if((wc[wpat]||0)>=8) return;
        fc[f0]=(fc[f0]||0)+1; wc[wpat]=(wc[wpat]||0)+1;
      }
      used[r.gm]=1; show.push(r);
    });
  }
  take(top,true);
  if(show.length<TARGET) take(rest,false);
  if(!res.length){ box.innerHTML=card('未找到候选','当前条件下没有合适的组合（多因辈分字或复姓笔画使五格、三才受限）。可放宽喜用五行、勾选「含生僻字」、改名字字数，或考虑换同辈另一字。','nm-warn'); return; }
  show.forEach(function(r){ h.used[r.gm]=1; });
  h.round++;
  var roundNo=h.round;
  var ceilNote=(!top.length&&res.length)? ('<div class="nm-warn2">本条件下最高分 '+res[0].sc.score+' 分：受姓与辈分字笔画所限，五格三才难达 90，下列为最优候选。</div>'):'';
  var head=top.length
    ? '共筛出 <b>'+top.length+'</b> 个 90–100 分备选佳名（本批显示 '+show.length+' 个，结构：'+sx+(bei?'+'+bei:'')+'+'+n+'字，喜用 '+likes.join('、')+'）'
    : '暂无 90 分以上组合，以下为当前最高分候选（结构：'+sx+(bei?'+'+bei:'')+'+'+n+'字，喜用 '+likes.join('、')+'）';
  if(show.length<TARGET){ head+='<div class="nm-warn2">不重复候选已不足 '+TARGET+' 个，下列为剩余全部可用组合。</div>'; }
  var roundHtml=card('第 '+roundNo+' 批佳名（'+show.length+' 个）','<div class="nm-rel">'+head+'</div>','nm-good')
    +ceilNote+'<div class="nm-reclist">'+show.map(function(r,idx){
      var f=r.sc.f;
      var all=(sx+bei+r.gm);
      var po=poemOf(r.gm.charAt(0)), cy=cyOf(r.gm.charAt(0));
      var chWx=r.gm.split('').map(function(c){ return '<span class="nm-chip">'+c+'·'+wxOfChar2(c)+'·'+strokeOf(c,ex)+'画</span>'; }).join('');
      return '<div class="nm-recitem">'
        +'<div class="nm-rec-h"><span class="nm-rec-no">'+(idx+1)+'</span><span class="nm-rec-nm">'+all+'</span><span class="nm-rec-sc">'+r.sc.score+' 分</span></div>'
        +'<div class="nm-rec-b">'
        +'<div class="nm-chips">'+chWx+'</div>'
        +'<div class="nm-line2">五格　'+f.rows.map(function(x){ var t=tier(x[1]); return x[0]+x[1]+'<i class="'+t.cls+'">'+t.t+'</i>'; }).join(' · ')+'</div>'
        +'<div class="nm-line2">三才　'+f.tx+'·'+f.rx+'·'+f.dx+'（'+(f.good===2?'大吉':f.good===1?'吉':'凶')+'）　喜用 '+likes.join('、')+'</div>'
        +(po? '<div class="nm-line2 nm-poem">'+po[0]+'<span>——'+po[1]+'</span></div>' : (cy? '<div class="nm-line2 nm-poem">'+cy+'</div>':''))
        +'<div class="btnrow" style="margin-top:8px"><button class="ghost nm-pick" data-nm="'+r.gm+'">选用并出详批</button><button class="ghost nm-detail" data-nm="'+r.gm+'">查看详情</button></div>'
        +'</div></div>';
    }).join('')+'</div>'
    +'<div class="nm-tip">评分＝五格数理35＋三才25＋喜用五行25＋字义音韵15；生僻字每字扣3分。民俗参考，请先生复核。</div>';
  if(roundNo===1) box.innerHTML='';
  box.innerHTML+=roundHtml;
  Array.prototype.forEach.call(box.querySelectorAll('.nm-pick'),function(b){
    b.onclick=function(){ $('nmMing').value=b.getAttribute('data-nm'); window.nmRun(); toast('已生成详批报告'); };
  });
  Array.prototype.forEach.call(box.querySelectorAll('.nm-detail'),function(b){
    b.onclick=function(){ $('nmMing').value=b.getAttribute('data-nm'); window.nmRun(); $('nmOut').scrollIntoView({behavior:'smooth'}); };
  });
  window.__REC=show;
  var rbtn=$('nmRetest');
  if(rbtn){
    var left=h.max-(h.round-1);
    if(left>0){ rbtn.disabled=false; rbtn.textContent='重测（剩 '+left+' 次）'; }
    else { rbtn.disabled=true; rbtn.textContent='重测次数已用完'; }
  }
};
  /* 导出 TXT */
  function dlText(t, fileName){
    try{
      var blob=new Blob([t],{type:'text/plain;charset=utf-8'});
      var a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download=fileName||'姓名测评.txt';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500);
      toast('已导出 TXT');
      return true;
    }catch(e){
      try{ window.open('data:text/plain;charset=utf-8,'+encodeURIComponent(t)); return true; }catch(e2){ toast('导出失败，请复制全文'); return false; }
    }
  }
  window.__dlText=dlText;

  function buildTxt(){
    var ctx=nlCtx();
    if(ctx && !ctx.miss && ctx.gm){
      var anti=(ctx.xy?ctx.xy.anti:[]);
      var sc=scoreName(ctx.sx, ctx.full, ctx.ex, ctx.likes, anti, ctx.sexKey, ctx.bei);
      if(sc) return nmReportTxt(ctx, sc);
    }
    var t='《起名测算单》\n';
    var sx=val('nmXing').trim(), bei=val('nmBei').trim(), gm=val('nmMing').trim();
    t+='姓名：'+sx+(bei?bei:'')+gm+'\n';
    if(window.__REC && window.__REC.length){
      t+='\n【推荐佳名】\n';
      window.__REC.forEach(function(r,i){ t+=(i+1)+'. '+sx+(bei?bei:'')+r.gm+'　'+r.sc.score+' 分\n'; });
    }
    t+='\n制作者：舒清东　18285542881\n';
    return t;
  }

  window.nmSave=function(){
    var ctx=nlCtx();
    var t=(window.__CTX && window.__LAST) ? nmReportTxt(window.__CTX, window.__LAST) : buildTxt();
    dlText(t,'姓名测评'+(ctx&&ctx.all?('_'+ctx.all):'')+'.txt');
  };
  window.nmCopy=function(){
    var t=(window.__CTX && window.__LAST) ? nmReportTxt(window.__CTX, window.__LAST) : buildTxt();
    try{ navigator.clipboard.writeText(t).then(function(){ toast('已复制'); },function(){ toast('请长按结果手抄'); }); }catch(e){ toast('请长按结果手抄'); }
  };

  window.nmInit=function(){
    var b=$('nmRun'); if(b) b.onclick=function(){ window.nmRun(); };
    var g=$('nmGen'); if(g) g.onclick=function(){ window.nmGen(false); };
    var rt=$('nmRetest'); if(rt) rt.onclick=function(){ window.nmRetest(); };
    ['nmXing','nmBei','nmLen','nmSex'].forEach(function(id){ var e=$(id); if(e) e.onchange=window.nmResetHist; });
    var y=$('nmBaziBtn'); if(y) y.onclick=function(){ window.nmBazi(); };
    var s=$('nmSave'); if(s) s.onclick=function(){ window.nmSave(); };
    var c=$('nmCopy2'); if(c) c.onclick=function(){ window.nmCopy(); };
    /* 农历年月日下拉 */
    var ly=$('nmLy'), lm=$('nmLm');
    if(ly && ly.options.length===0){
      for(var yy=1900;yy<=2100;yy++){ var o=document.createElement('option'); o.value=yy; o.text=yy+'年'; if(yy===1990) o.selected=true; ly.appendChild(o); }
    }
    if(lm && lm.options.length===0){
      for(var mm=1;mm<=12;mm++){ var o2=document.createElement('option'); o2.value=mm; o2.text=LUNAR_M[mm-1]; lm.appendChild(o2); }
    }
    function lunarNote(){
      var n=$('nmLunarNote'); if(!n) return;
      var y0=+val('nmLy'), m0=+val('nmLm'), lf=!!($('nmLeap')&&$('nmLeap').checked);
      var T=window.NL_LUNAR||[], row=T[y0-1900], hasLeap=false, leapM=0, lenDays=0;
      if(row){ row[2].split('|').forEach(function(q){ var a=q.split(':'); if(+a[1]===1){ hasLeap=true; leapM=+a[0]; } if(+a[0]===m0 && (+a[1]===(lf?1:0))) lenDays=+a[2]; }); }
      var msg = hasLeap? ('该年闰'+LUNAR_M[leapM-1]+'　') : '该年无闰月　';
      msg += lenDays? (LUNAR_M[m0-1]+'共'+lenDays+'天') : '此月不存在';
      n.textContent=msg;
      if(lf && !hasLeap) n.textContent='该年没有闰月，请取消「闰月」';
    }
    var cal=$('nmCal');
    if(cal) cal.onchange=function(){
      var isL=(this.value==='l');
      var lb=$('nmLunarBox'); if(lb) lb.style.display=isL?'':'none';
      var nr=$('nmLunarNoteRow'); if(nr) nr.style.display=isL?'':'none';
      var sb=$('nmBirth'); if(sb) sb.disabled=isL;
      lunarNote();
    };
    ['nmLy','nmLm','nmLd','nmLeap'].forEach(function(id){ var e=$(id); if(e) e.onchange=lunarNote; });
    lunarNote();
    /* 喜用勾选提示 */
    ['木','火','土','金','水'].forEach(function(w){ var e=$('nmL'+w); if(e) e.onchange=function(){ xiNote(); window.nmResetHist(); }; });
    /* 示例 */
    var d=$('nmDemo');
    if(d) d.onclick=function(){
      $('nmXing').value='杨'; $('nmBei').value=''; $('nmLen').value='2'; $('nmSex').value='M';
      $('nmCal').value='s'; $('nmLunarBox').style.display='none'; $('nmBirth').disabled=false;
      $('nmBirth').value='2014-06-15'; $('nmHour').value='11';
      $('nmMing').value='国利';
      window.nmBazi();
      setTimeout(function(){ window.nmRun(); },60);
      toast('已载入示例：杨国利 2014-06-15 亥时');
    };
  };
  try{ if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',window.nmInit); } else window.nmInit(); }catch(e){}
})();
