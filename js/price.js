/* ==== 値段と費用の表（作者の指示 2026-12-24「売値とかコスト関係は専用の計算システムで、全ての貨物や販売物を一斉管理できるように」） ====
   売り物・運ぶ仕事・機材・エンジン・水と食べ物の費用は、全部ここだけに書く。値段を決める計算もここにまとめる（ゲームの中の物は使わない）。
   ゲーム（econ.js の前に読む）と、値段の管理表 nedan.html の両方が読む。変えたら nedan.html の「検査」が全部 ok になることを確かめる（tenken も調べる）。 */
const PX={
towns:['ハルシャ','ドレン交易所','塩湖のケル','鉄塔市ヴァラ','南の検問所','チャルカム','ガルナ','タリアリ','クラーゾ','ルーメ','ルディナ','サッリ','ドゥルガル','ウリガリ','カンダラ','ビダラ'],
/* 売り物：n 名前・u 単位・base 元の値段（1単位のCr）・full 1つの街が満額で買う量（null はいくらでも）・m 街ごとの倍率（上の街の順。null は持ち込み禁止） */
goods:{
  // 食べ物と水
  food:{n:'保存食',u:'食',g:'食べ物と水',base:8,full:null,m:[1.1,1,1,1.4,1.2,.6,1.6,1.4,1.7,1.4,.5,1.6,1.4,.8,1.4,1.4]},
  veg:{n:'作物',u:'食',g:'食べ物と水',base:7,full:100,m:[1.3,1,.9,1.7,1.2,.5,1.6,1.1,1.8,1.4,.5,1.6,1.4,.4,1.5,1.6]},
  meat:{n:'生肉',u:'食',g:'食べ物と水',base:14,full:60,m:[1,1,1.2,1.5,1,.9,.8,.8,1.5,1.4,1,1.4,1.4,1.3,1.3,1.3]},
  jerky:{n:'干し肉',u:'食',g:'食べ物と水',base:30,full:60,m:[1,1,1.2,1.5,1,.9,.8,.8,1.5,1.4,1,1.4,1.4,1.3,1.3,1.3]},
  dish:{n:'合わせ料理',u:'食',g:'食べ物と水',base:20,full:60,m:[1.1,1,1,1.6,1.1,.8,1.2,.95,1.7,1.4,.8,1.5,1.4,1.1,1.4,1.4]},
  shio:{n:'塩',u:'kg',g:'食べ物と水',base:6,full:40,m:[1,1,.3,1,.8,1.2,1.5,1.4,1.4,1.2,1.3,1.2,1.2,1.2,1.2,1.3]},
  // 酒（2027-01-02）：麦や米のとれるルディナ・ウリガリ・チャルカムが安く、掘る人と炉の人が多いクラーゾとヴァラが高い。1つの街が満額で買う量を少なくして、小口の配送よりもうかりすぎないようにする
  sake:{n:'酒',u:'t',g:'食べ物と水',base:5000,full:.2,m:[1.2,1,.9,1.5,1.3,.65,1.2,1.2,1.5,1.1,.55,1.1,1.3,.6,1.3,1.3]},
  drink:{n:'飲料水',u:'L',g:'食べ物と水',base:3,full:40,m:[1.3,.9,.45,1.6,1.1,.35,1.9,1.7,2,.9,.55,.8,1.3,1,.9,1.6]},
  water:{n:'ただの水',u:'kL',g:'食べ物と水',base:100,full:2,m:[1.3,.9,.45,1.6,1.1,.35,1.9,1.7,2,.9,.55,.8,1.3,1,.9,1.6]},
  // 燃料と部品
  fuel:{n:'燃料',u:'kL',g:'燃料と部品',base:1350,full:5,m:[.9,1,1.1,.9,1.3,.9,1.3,1.3,1.1,1.05,1.2,1.35,1.3,1.2,1.3,1.35]},
  heavy:{n:'重油',u:'kL',g:'燃料と部品',base:700,full:5,m:[1,.9,.7,1.4,.9,.8,.7,.7,1,.8,.8,1.3,1.2,1,1.1,1.1]},
  coal:{n:'石炭',u:'t',g:'燃料と部品',base:90,full:20,m:[1.3,1,.9,1.7,1,1,1.4,1.3,.4,1,1.2,1.5,1.3,1.2,1.3,1.3]},
  spare:{n:'予備部品',u:'t',g:'燃料と部品',base:60,full:null,m:[1,.9,1,1,1,1,1,1,1,1,1.1,1.1,1.4,1.3,.6,1.3]},
  mat:{n:'建材',u:'t',g:'燃料と部品',base:150,full:null,m:[1,.9,1.1,.85,1.1,1.1,1,1,1.2,1,1.2,1.1,1.35,1.3,.7,1.25]},
  oil:{n:'原油',u:'kL',g:'燃料と部品',base:600,full:3,m:[1,.9,1,1,1.3,1,1,1,1,1,1,1,1.1,1,1.1,1.1]},
  // 掘った物・回収した物
  iron:{n:'鉄',u:'t',g:'掘った物・回収した物',base:30,full:40,m:[1.8,1,.5,4,.7,.5,.6,.5,.2,.7,.5,1,1,.5,.6,.6]},
  copper:{n:'銅',u:'t',g:'掘った物・回収した物',base:40,full:40,m:[1.8,1,.5,4,.7,.5,.6,.5,.2,.9,.5,1,.8,.5,.7,.8]},
  silver:{n:'銀',u:'t',g:'掘った物・回収した物',base:120,full:12,m:[1.1,.9,.5,2,.7,.5,.6,.5,.2,1.2,.5,.9,.7,.5,.7,.9]},
  alloy:{n:'合金素材',u:'t',g:'掘った物・回収した物',base:280,full:8,m:[1.1,.9,.5,1.6,.7,.5,.6,.5,.2,1.3,.5,1.2,1.4,.5,.5,1.3]},
  elec:{n:'電子部品',u:'t',g:'掘った物・回収した物',base:360,full:6,m:[1,.9,1.3,1.4,1,1,1.2,1,1,1,1.4,1.1,1.3,1.1,1.3,.6]},
  rare:{n:'レアメタル',u:'t',g:'掘った物・回収した物',base:900,full:3,m:[1,.9,.5,1.5,.7,.5,.6,.5,.2,1.5,.5,1.2,.9,.5,.9,.5]},
  // 甲殻パーツは、工房のある街（ハルシャ・ヴァラ・チャルカム）だけが買う（作者の決定 2026-12-26）。街では売っていない
  kara:{n:'甲殻パーツ',u:'t',g:'掘った物・回収した物',base:2400,full:2,m:[1,null,null,1.3,null,1.1,null,null,null,null,null,null,null,null,null,null],ing:1,only:1},
  // 巨大ムカデの脱皮殻：元の値段はレアメタルの3倍。価値の分かる5つの街（ドレン・ヴァラ・ガルナ・タリアリ・ルーメ）だけが買う（作者の決定 2026-12-28）
  slough:{n:'脱皮殻',u:'t',g:'掘った物・回収した物',base:2700,full:3,m:[null,1,null,1.1,null,null,1.05,1.1,null,1.15,null,null,null,null,null,null],ing:1,only:1},
  // 生け捕りの草食ダンゴムシ（作者の決定 2026-12-27「生きたまま車両に積み、街で高く売る」）。倒して採れる物の、約2倍の値打ち。重さで数える（ツチダマ約30kg・カナマル約0.5t・イワダマ約6t）
  reac:{n:'小型核融合炉',u:'基',g:'掘った物・回収した物',base:15000,full:1,m:[1,.95,.9,1.2,.9,1,1,.9,1.1,1.15,.9,1.05,1.15,1,1.05,1.1],ing:1,only:1}, // 2026-12-30より前の旅で積んだ、遺跡の炉。値打ちの半額
  reacS:{n:'超小型核融合炉',u:'基',g:'掘った物・回収した物',base:15000,full:1,m:[1,.95,.9,1.2,.9,1,1,.9,1.1,1.15,.9,1.05,1.15,1,1.05,1.1],ing:1,only:1}, // 遺跡で見つける炉（js/ruin-reac.js）。値打ち30,000Crの半額
  reacP:{n:'核融合炉の部品',u:'t',g:'掘った物・回収した物',base:1500,full:4,m:[1,.95,.9,1.2,.9,1,1,.9,1.1,1.15,.9,1.05,1.15,1,1.05,1.1],ing:1,only:1}, // 遺跡で見つける、壊れた炉の部品
  liveTsuchi:{n:'生きたツチダマ',u:'t',g:'掘った物・回収した物',base:3000,full:.3,m:[1.1,1,1.2,1.3,1,.9,1.2,1,1.4,1.2,.8,1.3,1,1,1.1,1.2],ing:1,only:1},
  liveKana:{n:'生きたカナマル',u:'t',g:'掘った物・回収した物',base:2600,full:2,m:[1.2,1,1.2,1.4,1,.9,1.2,1,1.3,1.2,.8,1.3,1,1,1.1,1.2],ing:1,only:1},
  liveIwa:{n:'生きたイワダマ',u:'t',g:'掘った物・回収した物',base:1900,full:7,m:[1.2,1,1.1,1.5,1,.9,1.1,1,1.2,1.2,.8,1.2,1,1,1.1,1.2],ing:1,only:1},
  rad:{n:'放射性物質',u:'t',g:'掘った物・回収した物',base:3600,full:1,m:[1,.9,1,1,null,1,1,1,1,1.3,1,1,1.1,1,1,1]},
  // インゴット：炉のない街ほど、少し高い
  ingIron:{n:'鉄インゴット',u:'t',g:'インゴット（炉で作った物。街では売っていない）',base:450,full:20,m:[1,1,1.05,.9,1.1,1.15,1.1,1.1,1,1.2,1.25,1.2,1.25,1.15,1.15,1.15],ing:1},
  ingCopper:{n:'銅インゴット',u:'t',g:'インゴット（炉で作った物。街では売っていない）',base:1000,full:12,m:[1,1,1.05,.9,1.1,1.15,1.1,1.1,1,1.2,1.25,1.2,1.1,1.15,1.1,1.15],ing:1},
  ingSilver:{n:'銀インゴット',u:'t',g:'インゴット（炉で作った物。街では売っていない）',base:2800,full:3,m:[1,1,1.05,.9,1.1,1.15,1.1,1.1,1,1.2,1.25,1.2,1,1.15,1,1.1],ing:1},
  ingAlloy:{n:'合金インゴット',u:'t',g:'インゴット（炉で作った物。街では売っていない）',base:1000,full:8,m:[1,1,1.05,.9,1.1,1.15,1.1,1.1,1,1.2,1.25,1.2,1.3,1.15,1,1.2],ing:1},
  ingRare:{n:'レアメタルのインゴット',u:'t',g:'インゴット（炉で作った物。街では売っていない）',base:17000,full:1,m:[1,1,1.05,.9,1.1,1.15,1.1,1.1,1,1.2,1.25,1.2,1.1,1.15,1.1,1.05],ing:1},
},
deal:{buy:1.25,acctSell:.05,acctBuy:.04,rep:.01,floor:.6,back:10}, // 買うときは元の1.25倍・経理1つ分の得（売る・買う。2つ分まで）・信用10ごとの値引き・金属を売ってくれる値段の下限・満額に戻る日数
/* 荒野の基地：mat 床1マス・1階あたりの建材(t)・min いちばん少ない量・tent 天幕の割合・park 駐車場と gar 格納庫の1㎡あたりの建材(t)・hour 建材1tを建てる時間（1人で）・back 取り壊して戻る割合・lad はしごの建材(t)・lev 壁の上辺を1段変える地面の差(m)
   farm 畑の1㎡あたりの建材・fur 炉の建材（値段は item.smelter と同じ）・work 残した人が1日に働く時間・haul 水をくむ量(kL/時)・drink 飲み水をためる日数・raw ただの水をためる量(kL)・plot 1人で世話できる畑(㎡)・men 1つの鉱脈・水場で働ける人数
   store 倉庫1㎡に置ける重さ(t)・pile 倉庫がなくても置ける重さ(t)・beds 寝床の数 */
base:{mat:.07,min:1,tent:.35,park:.012,gar:.035,hour:2,back:.5,
 farm:.01,fur:6,stand:3,lad:.2,lev:.6,brk:12,gunR:260,work:10,haul:.08,drink:20,raw:5,plot:60,men:2,store:.5,pile:5,rest:45,beds:{s_tent:2,s_hut:2,s_pod:3,s_home:4,s_two:8}},
/* 基地の壁：t 1mの建材(t)・hp 1枚(約6m)の丈夫さ・mm 厚さ（これより弱い攻撃は3割しか効かない）・y 高さ(m)。s 廃材の板・k 鋼板・c コンクリート・g 門
   上の base の stand 武器の台の建材(t)・brk これ以上の強さで攻撃する生き物は壁を壊す・gunR 武器の台が狙う距離(m)。武器の代金は車両の武器と同じ */
wallB:{s:{t:.05,hp:60,mm:0,y:2.9},k:{t:.12,hp:160,mm:40,y:3.5},c:{t:.24,hp:360,mm:60,y:3.9},g:{t:.3,hp:200,mm:40,y:3.5}},
/* 街の物件：size 大きさごとの [名前, 廃屋の値段, すぐ使える家の値段, 寝床, 倉庫(t), 店番の人数]・area その大きさの家の床(㎡、から〜まで)・n 1つの街で売りに出る数
   mat 廃屋を直す建材（床1㎡・1階あたり t）・back 手放すと戻る割合・day 店番が1日に売れる額(Cr)・eat 店番の1日の食費(Cr。売り上げから引く)・towns 物件を売る街 */
prop:{size:{s:['小',3000,8000,2,5,0],m:['中',8000,20000,4,20,1],l:['大',20000,50000,8,60,1]},area:{s:[32,52],m:[90,135],l:[300,340]},n:{s:4,m:4,l:10},mat:.07,back:.5,day:600,eat:12,cars:4,towns:['ハルシャ']},
// 移動販売：up 街の買取の何倍で売れるか（その街の店の値段より高くは売れない）・day 品物の設備1つが1日に売る額(Cr)・max 数える設備の数・keep 乗組員の食べ物と飲料水を残す日数
van:{up:1.25,day:400,max:4,keep:3},
dry:{len:8,mul:2,food:1.3,cut:.25}, // 水不足：続く日数・水の値段・食べ物の値段・売ってくれる飲料水の量
/* 費用：wage 担当の人の日給・farm 栽培係1人が育てる1日の食数・cook 調理師1人が作る1日の食数・cold 冷蔵 と freeze 冷凍の1食1日の費用（燃料で払う）
   filter ろ材1枚・purify 街の浄化の料金（飲料水の売値の何倍か）・dry 街に干し肉を頼む料金・trip 食べ物を運ぶ日数のめやす・hunt 狩り1回にかかる燃料と手間の費用と、肉の食数のめやす */
reac:{t:8,cr:8000}, // ルーメで核融合炉を建造する（js/reac-build.js）：要る部品（t。遺跡1か所で2t）とお金。仮の数
cost:{wage:22,farm:7,cook:9,water:.0033,cold:.04,freeze:.08,filter:100,purify:{water:1,lake:1.1,dirty:1.5,salt:1},dry:8,trip:4,hunt:[60,20]},
/* 作る物の材料（1食分）：keep は、できる割合 */
make:{jerky:{use:{meat:1,shio:.1},keep:.75,cook:1},dish:{use:{veg:.5,meat:.5},keep:1,cook:1}},
// 仕事の報酬＝（基本＋1kmごと×量）×信用×ランク×急ぎ
/* 酒の仕事：run 運ぶ仕事が1日に出る見込み（酒を作る街・ほかの街）、ask 酒場が納品を頼む見込み、amt 納品の量(t) */
bar:{made:['ルディナ','ウリガリ','チャルカム'],run:[.85,.35],ask:.5,amt:[.2,.3,.4,.5]},
job:{small:[150,30],big:[300,60],liquid:[200,70],rad:[600,450],pass:[150,45],survey:[300,60],hunt:6000,sick:[250,70],vip:[220,65],cold:[200,35],fix:[300,50],obs:[500,60],man:50,supply:1.4,supplyX:{water:6},urg:1.4,day:.15},
jobName:{small:'小口の荷物',big:'大きな荷物',liquid:'液体',rad:'危険物',pass:'人を乗せる',survey:'調査',hunt:'討伐（マチクイ1頭）',sick:'患者を運ぶ',vip:'上客を運ぶ',cold:'冷やす荷物',fix:'出張修理',obs:'観測と中継',man:'人の移送が出る信用',supply:'納品（資源の値段の何倍か）',supplyX:'納品の上乗せ（何倍か）',urg:'急ぎの倍率',day:'期限（1kmの日数）'},
/* 家具で増える依頼（作者の了承 2027-01-02。js/furn-jobs.js）：p 家具があるとき1日に出る割合・two 家具がない依頼を2件見せる日の割合・doc 医者が乗っているときの倍率・miss 途中で家具を外したときの倍率・tier 見た目の段階1つで増える割合・rot 全部解けた荷の報酬・thaw 全部解けるまでの時間
   cold 1つに入る荷(t)・fix shop 工作室の速さ、pay 工作室の報酬の倍率、car 荒野へ行く上乗せ・obs とどまる時間、r 範囲(m)、pay 中継の倍率 */
jobF:{p:.6,two:.4,doc:1.25,miss:.5,tier:.2,rot:.3,thaw:12,cold:{freezer:.12,coldroom:.3},fix:{shop:1.5,pay:1.25,car:200},obs:{weather:12,commroom:24,r:60,pay:1.35}},
repSlow:{'サッリ':1/3}, // 信用が上がりにくい街：依頼を1つ果たしたときに上がる量の倍率（作者の指示 2026-12-27）
/* 護送（作者の指示 2026-12-28「信用が上がると貨物輸送での護送を依頼できます」）：town 頼める街・rep 要る信用・base 基本の料金・km 1kmごと */
escort:{town:'ドゥルガル',rep:30,base:100,km:15},
/* ギルドごとのランク（作者の決定 2027-01-02。初等・高等・特級・最高位）：guild 果たした依頼の数・mul 報酬の倍率・gcut 関連する品とサービスの割引・near 初等のうちに行く仕事の遠さ(m) */
guild:{del:[0,5,15,35],pass:[0,3,8,18],mine:[0,2,5,10],scout:[0,3,8,18],fix:[0,2,5,10],guard:[0,2,5,10]},mul:[1,1.15,1.3,1.5],gcut:[0,.05,.1,.15],near:20000,
skill:[0,2,6,14,28,50],
// 車体（1マス）と寝床、置く機材、エンジン、武器・足回り・壁・腕の武装、家具の見た目の段階を1つ上げる値段（1マス）
hull:20,room:40,deck:20,bed:400,
item:{gcrane:2300,kcrane:2500,dcrane:2600,tcrane:2700,crane:2900,tower:3100,luffer:3300,pcrane:3400,derrick:3700,
    aframe:4000,fcrane:3000,ncrane:2900,swan:3100,mastbox:3200,ganarm:2600,tri:2500,bigmast:3900,drumhead:3300,
    cbeam:3100,drill:2400,smelter:20000,smelter2:80000,outrig:400,hopper:1500,exbucket:1600,exbreaker:1600,excrusher:1600,exdrill:1600,engine:1000,
    medbay:2000,greenhouse:2000,coldroom:2000,garage:3000,orelab:2000,workshop:2500,commroom:2000,refinery:3000,gunner:1000,
    repair:1000,wf_fire:800,lookout:800,radarcon:1500,enginemon:1000,tradeterm:1000,weather:1000,cctv:1000,mechbench:1000,periscope:600,
    commseat:1000,craneseat:1000,mineseat:1000,safe:800,saddle:200,bgseat:220,bgseat2:140,saddle2:300,pillion:120,tank:500,generator:800,
    rack:500,purifier:800,battery:500,coop:500,cargo:500,crates:100,shelf:500,freezer:500,toolchest:500,
    welder:500,compressor:500,partsshelf:500,radar:1500,mast:800,shipmast:800,bridgetower:1500,
    // 店の設備（移動販売車。js/shop-van.js）
    shp_crop:900,shp_pod:500,shp_salt:600,shp_desk:300,shp_rail:1200,shp_cold:1000,shp_dry:800,shp_cut:300,shp_pots:900,shp_boil:800,shp_serve:700,shp_filt:1500,shp_arm:600,shp_taps:900,shp_hop:1800,shp_weigh:1300,shp_assay:1000,shp_vault:2000,shp_talk:500,shp_cash:300,shp_rate:200,shp_line:50,shp_pass:400},
itemName:{"gcrane": "爪付きクレーン", "kcrane": "折れ腕クレーン", "dcrane": "双腕クレーン", "tcrane": "伸縮クレーン", "crane": "格子クレーン", "tower": "塔型クレーン", "luffer": "起伏ジブ付き格子クレーン", "pcrane": "塔の上のクレーン", "derrick": "デリック", "aframe": "Aフレーム", "fcrane": "箱腕の綱張りクレーン", "ncrane": "装甲砲塔のクレーン", "swan": "曲がり頭の格子クレーン", "mastbox": "二本柱の箱腕クレーン", "ganarm": "逆L字の工具クレーン", "tri": "三つ折れ腕のクレーン", "bigmast": "角塔と大頭のクレーン", "drumhead": "太鼓頭の格子クレーン", "cbeam": "梁とC形かぎのクレーン", "drill": "掘削ドリル塔", "smelter": "小さな炉", "smelter2": "大きな炉", "outrig": "アウトリガー", "hopper": "鉱石ホッパー", "exbucket": "ショベル", "exbreaker": "ブレーカー", "excrusher": "圧砕機", "exdrill": "削岩ドリル", "engine": "機関室", "medbay": "医務室", "greenhouse": "温室", "coldroom": "冷凍貯蔵室", "garage": "車両の整備場", "orelab": "鉱石の分析室", "workshop": "工作室", "commroom": "通信室", "refinery": "精製装置", "gunner": "火器管制席", "repair": "修理台", "lookout": "見張り台", "radarcon": "レーダー卓", "enginemon": "機関監視卓", "tradeterm": "交易端末", "weather": "気象観測卓", "cctv": "監視カメラ卓", "mechbench": "整備士の作業台", "periscope": "潜望鏡", "commseat": "通信席", "craneseat": "クレーン操作席", "mineseat": "採掘管制卓", "safe": "金庫と帳場", "saddle": "またがる席（1人）", "saddle2": "またがる席（2人）", "bgseat": "バギーの運転席", "bgseat2": "バギーの同乗席", "pillion": "後ろの席（同乗者）", "tank": "水タンク", "generator": "発電機", "rack": "水耕栽培棚", "purifier": "浄水器", "battery": "蓄電池", "coop": "鶏小屋", "cargo": "貨物箱", "crates": "収納ケース", "shelf": "貯蔵棚", "freezer": "冷凍庫", "toolchest": "工具箱", "welder": "溶接機", "compressor": "空気圧縮機", "partsshelf": "予備部品の棚", "radar": "回るレーダー", "mast": "センサーマスト", "shipmast": "船のマスト", "bridgetower": "艦橋塔", "shp_crop": "作物の陳列塔", "shp_pod": "保存食の回転棚", "shp_salt": "塩の漏斗タンク", "shp_desk": "食べ物の受け渡し台", "shp_rail": "肉の吊りレール", "shp_cold": "肉の冷蔵台", "shp_dry": "干し肉の乾燥塔", "shp_cut": "肉の切り分け台", "shp_pots": "煮炊きの台", "shp_boil": "煮込みの釜", "shp_serve": "食堂の配膳窓", "shp_filt": "水のろ過塔", "shp_arm": "給水の腕", "shp_taps": "給水の蛇口台", "shp_hop": "鉱石の受け口", "shp_weigh": "鉱石のはかり台", "shp_assay": "鉱石の鑑定器", "shp_vault": "インゴットの金庫", "shp_talk": "会話の窓口", "shp_cash": "会計台", "shp_rate": "値の札板", "shp_line": "順番待ちの柵", "shp_pass": "受け渡しの回し窓"},
eng:{apu:['補助発電機',300],batt:['蓄電池',500],batt2:['蓄電池（2×1）',1000],batt4:['蓄電池（2×2）',2000],batt6:['蓄電池（3×2）',3000],batt12:['蓄電池（4×3）',6000],i4:['直列4気筒ディーゼル',900],i6:['直列6気筒ディーゼル',1600],boxer:['水平対向8気筒',2000],v8:['V型8気筒ディーゼル',2800],radial:['星型9気筒',2400],v12:['V型12気筒ディーゼル',5200],marine:['重油2ストローク機関',6000],turbine:['ガスタービン',7000],x24:['X型24気筒',11000],motor:['蓄電モーター',2200],reactor:['小型核融合炉',30000],reactorS:['超小型核融合炉',30000],cy1:['単気筒エンジン',250],cy2:['V型2気筒エンジン',500],cyE:['小型モーター',700]},
gun:{mg:3000,ac:4000,he:5000,mortar:3000,missile:8000,rail:12000,laser:12000},gear:{track:1500,tire:1500,two:500,three:700,tri:2500,leg:4000,biped:4000,bipedT:4000},gearT:3,
sto:{t:200,food:.5,kL:500}, // 収納の部品：荷物1tあたり・食べ物1食あたり・液体や燃料1kLあたり（荷物棚・コンテナと同じ割合）
wall:{sponson:3000}/* 壁の荷物棚・ケースの棚は、入る量で決まる（上の sto） */,varm:{gatling:3000,cannon:5000,missile:8000,tubes:8000,twin:5000,pods:5500,mortar:3500,rail:12000,laser:12000,fork:12000,talon:5500,pile:6000,pilel:9000,tsclaw:4500,tsspike:4500}/* 車両の腕の武装。arm（人の武器）と同じ名前にすると、後ろの表に消されて全部無料になる */,
// ラム（前に付けてぶつかる武器）。倍率を変えると、値段は倍率の2乗
ram:{tusk:4000,horn:5000,fang:5500,batter:5000,drill:7500,beak:4500,lance:6000,roll:6500,thorn:1800,spine:2800},
tier:{0:10,1:30,2:100,3:250},
// 積荷の入れ物：big 大型タンク、hop 大型のばら積みホッパー（4×4）、tankW 横長の液体タンク、tank 液体タンク、rad 遮蔽コンテナ、box 大きいコンテナ、small 小さいコンテナ、deck 荷台の1マス
cargo:{big:12000,hop:6500,tankW:1400,tank:900,rad:5000,box:5000,small:300,deck:100},gunX:{rws:1500,he100:9000,he70:7000},
/* 採取（作者の指示 2026-12-24）。ore 鉱石の入れ物：t 積める量・p 値段。積める量は実物に合わせる：箱の中の広さ × 砕いた鉱石の重さ（1m³で約2t。1マス＝1m）。大型のばら積みホッパーは mineX.hop（4×4の量。ほかの大きさは広さに合わせる）と cargo.hop
   mine 道具の速さ（1時間に積める鉱石の t。小さなショベルで1時間に約10tを掘り、選り分けて3割が鉱石、と考える）：地表に転がる鉱石・岩肌の鉱脈・地下の鉱脈。drill は脚が2基あるとき（無いと半分）・hand は手掘り1人分（4人まで）
   mineX 機械の大きさ（小・中・大）ごとの速さの倍率 z と値段の倍率 p・deep 地下の鉱脈の量の倍率・bag 箱がなくても袋に積める量・hard 手で掘れる珍しさの上限・rock 荒野の岩1つの量（いちばん小さい・大きい） */
ore:{orebags:{n:'鉱石の袋',t:1.5,p:80},oretip:{n:'低いダンプ箱',t:2,p:120},orebin:{n:'鉱石箱',t:3,p:220},orebox:{n:'鉱石箱（まっすぐ）',t:3.3,p:260},bulkhatch:{n:'ばら積みコンテナ',t:3.6,p:300}},
mine:{hand:[.2,.12,0],exbucket:[3,.3,0],gcrane:[2.4,0,0],excrusher:[1.6,1.4,0],exbreaker:[.6,3,0],exdrill:[.3,3.6,.4],drill:[.3,1,6]},
mineX:{z:[1,3,6.5],p:[1,2.8,6],deep:2,bag:1,hop:65,hard:1,rock:[.5,2]},
/* 製錬（作者の指示 2026-12-24「製錬し加工してインゴットになるまでの手順を調べ、ゲームに落とし込む」）。手順は どの金属も 砕いて選ぶ → 焼いて固める → 製錬 → 精錬 → 鋳込む の5つ。
   ore 金属ごと：g 選り分けた鉱石1tに入っている金属(t)・fuel 自前の炉で鉱石1tに使う燃料(kL)・fee 街の炉の料金（鉱石1t）・shop 自前では工作室が要る（薬と電気で溶かし分ける金属）
   eff 入っている金属のうち取り出せる割合：town 街の炉（ほかの人の鉱石と混ぜて溶かし、かすに残る分を炉の持ち主が取る）・own 自前の炉・shop 自前の炉＋工作室（精錬まで自分でできる）
   rate 自前の炉が1時間に溶かす鉱石(t)・alt 燃料1kLの代わりになる石炭(t)と重油(kL)。炉は石炭、重油、燃料の順に使う・keep 走るために残す燃料（タンクの何割。ここまで減ると炉が止まる）・mat 工房で素材として渡すときの値打ち（元の値段の何倍）・max 素材で払える割合・towns 炉のある街と、溶かせる金属 */
smelt:{ore:{iron:{g:.65,fuel:.18,fee:60},copper:{g:.35,fuel:.1,fee:50},silver:{g:.2,fuel:.1,fee:60},alloy:{g:.9,fuel:.06,fee:40},rare:{g:.15,fuel:.3,fee:150,shop:1}},
 eff:{town:.75,own:.9,shop:1},rate:{smelter:.1,smelter2:.4},keep:.3,alt:{coal:1.35,heavy:.92},mat:1.2,max:.5,towns:{'鉄塔市ヴァラ':['iron','copper','silver','alloy','rare'],'ハルシャ':['iron','copper']}},
/* 燃料（作者の指示 2026-12-24「燃料の採集と運搬、売買と消費」「主要都市には精製施設があるが、精製効率がいいのは産業のレベルが高いハルシャ、ヴァラ、チャルカムの三都市」）
   out 原油1kLからできる量(kL)：hi 効率のいい3都市・own 車両の精製装置・town ほかの主要都市。残りは、精製の熱に使った分と、かす
   fee 街の精製の料金（原油1kL）・rate 精製装置1台が1時間に通す原油(kL)・hi と towns 精製所のある街
   power 電気1が1時間に使う燃料(kL)・low 走るために残す燃料（タンクの何割。ここまで減ると発電機が止まる）・can 燃料缶の棚1つに入る燃料(kL)・wreck 残骸を1t発掘するごとに抜き取れる燃料(kL) */
refine:{out:{hi:{fuel:.45,heavy:.5},own:{fuel:.38,heavy:.5},town:{fuel:.36,heavy:.5}},fee:60,rate:.025,power:.00015,bat:{cap:120,big:{batt2:300,batt4:720,batt6:1260,batt12:2880}/* 大きい蓄電池（1マスあたり 120→150→180→210→240） */,inp:12,back:.5}/* 蓄電池1つ：ためる量（電力×時間）・1時間にためる量・使い切ったあと、また使い始める割合 */,low:.1,can:.06,wreck:.01,
 hi:['ハルシャ','鉄塔市ヴァラ','チャルカム'],towns:['ドレン交易所','南の検問所','クラーゾ','ルーメ']},
/* クラーゾの章の頼みごと（作者の決定 2026-12-28）：res 品・a 量・to 運ぶ先（無ければクラーゾへ届ける）・cr 報酬。survey 大空洞の調査の報酬。near 「白い手」の噂が出る距離(m)。
   lend ダルマンが貸す物：i 必ず貸す・w この中から武器1つ・buy 調査のあと買い取る値段の割合。ore 約束のあと、大空洞で1日に掘れるレアメタルの鉱石(t)。water 約束のあとの、街の水の値段の割合 */
/* 章「セナとの協力」（2026-12-30）：ore 頼まれるレアメタル(t)・rep ドレンの信用・aim リタが乗っている間の命中の補正(%)・sen レーダーの補正（探査の仕事の効き目に足す） */
sena:{ore:1,rep:10,aim:10,sen:.3},
klazo:{job:{g1:{res:'coal',a:6,to:'鉄塔市ヴァラ',cr:1500},g2:{res:'mat',a:4,cr:1500},n1:{res:'veg',a:100,cr:1800},n2:{res:'elec',a:3,cr:2000}},survey:12000,near:16000,lend:{i:['exdrill','searchlight'],w:['w_twin','gatling','turret2'],buy:.5},ore:.5,water:.85}, // クラーゾの章
 // チャルカムの章：pay 報酬・rep 3つの街の信用・tell 伝え方で動く信用。raid 襲われて払うときの割合（積荷・所持金）、loot 襲ってきた車両1台から回収できる物、owner 雇い主調べの報酬、gift 土蜘蛛漠族へ届ける物、yona 部品集めの報酬、guard 運び屋を護衛に雇うお金（次の街まで）
 // run 協定のあと、チャルカムから毎日出る運送の依頼（ハルシャへ湖の収穫物、ヴァラへ水）。この量（小口は t、液体は kL）で1つずつ出る。運び賃は毎日同じで、ふつうの運び賃の mul 倍より下がらない（作者の決定 2026-12-29。2つの街の売り値は変えない）・vital 重要資源の運送（1日に出る見込みと、運び賃の倍率）
 first:{fuel:.02,food:10,cut:.5}, // 最初の章：運び屋に分ける燃料(kL)・礼の保存食(食)・ダルマンの浄水器の割引
 chalkam:{pay:15000,rep:12,tell:4,raid:[.3,.1],loot:{mat:.4,iron:.6,spare:.15,elec:.05,fuel:.05},owner:4000,gift:{drink:60,food:40},yona:8000,guard:400,run:{'鉄塔市ヴァラ':{id:'mizu',size:'liquid',what:'飲み水',amt:[.5,1.5],mul:1.6},'ハルシャ':{id:'sachi',size:'small',what:'湖の収穫物',amt:[1,2],mul:1.6}},vital:{day:.6,mul:1.6}},
fix:{hp:3,part:40},
// 弾代（作者の了承 2027-01-02）：弾の威力1あたりのCr。大砲（威力60）1発1.5、ミサイル（威力80）1発12。街の「修理」の画面で払う（js/ammo-fee.js）
ammo:{mg:.003,ac:.015,he:.025,mortar:.02,missile:.15,rail:.025,laser:0},
/* パワードスーツ（作者の決定 2026-12-26）：g 守り・p 力・s 速さ（1〜5）・h 動ける時間・c 中心部（0 使えない・1 短い間だけ・2 使える）・cr 値段。番号と形は js/suit.js
   suitX 働き：range 外の人が作業を続けられる、車両が動いた距離m・sell 売るときの値段（元の何倍）・hurt 危険な地域で1時間に下がる体調 [なし,黒い空,灰の嵐]・low 下がるのはここまで（死なない）・back これより下がると戻る・ride 乗っている間の電気の減り（車両から分けてもらう）・charge 安全な所で1時間にたまる電気（時間）
   far 人だけで行ける距離(m)・scout look 偵察と調査の時間（速さ3のとき）・see 偵察で見つかる距離 [基本, 速さ1ごと]・find 調査で持ち帰る量（t、力1ごと）・dig 力1ごとの手掘りの速さの上乗せ */
suit:{1:{n:'縦長の面と胸の筒',g:3,p:3,s:4,h:16,c:2,cr:45000},2:{n:'鋲の丸かぶと',g:5,p:4,s:1,h:8,c:0,cr:22000},3:{n:'穴あき笠と背の機関',g:3,p:4,s:3,h:18,c:0,cr:11000},4:{n:'格子の面ととげ',g:4,p:4,s:3,h:8,c:0,cr:18000},5:{n:'とんがり帽と箱の肩',g:5,p:5,s:2,h:16,c:2,cr:60000},6:{n:'ゴーグルと背の機関',g:2,p:2,s:5,h:12,c:0,cr:12000},7:{n:'くちばしの面と背負い機関',g:3,p:5,s:2,h:12,c:1,cr:15000},8:{n:'四つ目の胸と背骨の脚',g:4,p:4,s:4,h:10,c:1,cr:32000},9:{n:'ひさしのかぶとと筒の胸',g:2,p:2,s:3,h:8,c:0,cr:4000},10:{n:'目玉だらけ',g:3,p:3,s:4,h:12,c:1,cr:24000},11:{n:'三角帽と目玉の胸',g:2,p:2,s:4,h:24,c:0,cr:7000}},
// 強いスーツは、1つの街だけで売る（作者の指示 2026-12-27）。rep スーツの番号：要る信用
suitShop:{town:'サッリ',rep:{8:20,1:50,5:80}},
suitX:{range:40,sell:.5,hurt:[0,2,4],low:10,back:30,ride:.25,charge:3,far:110,scout:2,look:2.5,see:[400,200],find:.06,dig:.8,bite:1.6,fear:5,gloom:[0,1,2],see0:18,down:8,saved:10},
/* 人の武器（作者の決定 2026-12-26）：d 1回の威力・t 間の秒・r 届く距離m・mm 貫く殻の厚さ・cr 値段。
   suitX の bite 生き物の一撃がどれだけ体調に響くか・fear 一撃で下がる気分・gloom 危険な地域で1時間に下がる気分・see0 この距離まで来た人に生き物が気づく・down 倒れてから助けられる時間（1時間は、実際の約10秒）・saved 助かったときの体調 */
arm:{1:{n:'刃物',d:16,t:1.1,r:1.9,mm:24,cr:1500},2:{n:'銃',d:5,t:.42,r:24,mm:12,cr:5000},3:{n:'大型の銃',d:36,t:2.6,r:45,mm:55,cr:16000}},
/* 動けなくなった車両を街へ運ぶ費用（作者の指示 2026-12-25）：tow レッカー車・team 救助隊。base 基本・km 街まで1kmごと・ton 車両1tごと・h と hkm かかる時間（基本・1kmごと）・fix 運んだあとの応急の直し（どの場所も、ここまでは直す） */
resc:{tow:{base:150,km:30,ton:3,h:3,hkm:.6,fix:.25},team:{base:400,km:60,ton:6,h:1,hkm:.2,fix:.5}},
hire:{min:15,add:12,rare:8},start:{cr:300,loan:6000}}; // 修理（耐久1・部品1つ）、乗組員の日給（いちばん安い・ばらつき・めずらしい腕前の上乗せ）、旅の始まりの所持金と借金
/* ---- 値段の計算 ---- */
const PXF={
 mul:(c,k)=>{const g=PX.goods[k],i=PX.towns.indexOf(c);return!g?1:i<0?1:g.m[i];},
 at:(c,k,dry)=>{const g=PX.goods[k],m=PXF.mul(c,k);if(!g||m==null)return null;const p=Math.round(g.base*m);return dry?Math.round(p*(k==='water'||k==='drink'?PX.dry.mul:k==='food'||k==='veg'?PX.dry.food:1)):p;},
 // 売値・買値。p＝その街の元の値段、a＝経理の腕前、r＝信用（0〜100）
 sell:(p,a)=>p==null?null:Math.round(p*(1+PX.deal.acctSell*Math.min(2,a||0))*10)/10,
 buy:(p,base,a,r)=>p==null?null:Math.max(Math.ceil(PXF.sell(base,a)),Math.ceil(p*PX.deal.buy*(1-PX.deal.acctBuy*Math.min(2,a||0))*(1-PX.deal.rep*Math.floor((r||0)/10)))),
 metal:['iron','copper','silver','alloy','rare'],
 ing:k=>'ing'+k[0].toUpperCase()+k.slice(1),
 // 鉱石1tからできるインゴット(t)。how＝town・own・shop
 melt:(k,how)=>PX.smelt.ore[k].g*PX.smelt.eff[how],
 // 鉱石1tを溶かして街 c で売ったときに残るお金（満額のうち）
 meltGain:(k,how,c)=>PXF.melt(k,how)*PXF.at(c,PXF.ing(k))-(how==='town'?PX.smelt.ore[k].fee:PX.smelt.ore[k].fuel*PX.smelt.alt.coal*PX.goods.coal.base),
 // 街の精製：'hi'・'town'・null（精製所がない）と、原油1kLを精製して街 c で売ったときに残るお金
 refKind:c=>PX.refine.hi.includes(c)?'hi':PX.refine.towns.includes(c)?'town':null,
 refGain:(how,c)=>{const o=PX.refine.out[how];return o.fuel*PXF.at(c,'fuel')+o.heavy*PXF.at(c,'heavy')-(how==='own'?0:PX.refine.fee);},
 from:(c,k)=>{const p=PXF.at(c,k);if(PX.goods[k]&&PX.goods[k].ing||k==='oil'&&PXF.refKind(c))return null;/* 精製所のある街は、原油を自分で使うので売らない */return p!=null&&(k==='coal'||PXF.metal.includes(k))?Math.max(p,PX.goods[k].base*PX.deal.floor):p;},
 buyAt:(c,k,a,r)=>PXF.from(c,k)==null?null:PXF.buy(PXF.from(c,k),PXF.at(c,k),a,r),
 // 1つの街が満額で買う量。金属は、高く買う街（炉が大きい街）ほどたくさん買う（2倍まで）
 full:(c,k)=>{const f=PX.goods[k]&&PX.goods[k].full;return f==null?null:PXF.metal.includes(k)?Math.max(1,Math.round(f*Math.max(.5,Math.min(2,PXF.mul(c,k))))):f;},
 // 同じ物を t だけ売ったお金（満額の量を超えた分は半値）
 lot:(c,k,t)=>{const p=PXF.at(c,k)||0,f=PXF.full(c,k),a=Math.min(t,f==null?t:f);return p*(a+(t-a)*.5);},
 // 鉱石の入れ物を、積める量の小さい順に。[名前, 積める量, 値段]
 box:()=>[...Object.values(PX.ore).map(o=>[o.n,o.t,o.p]),['大型のばら積みホッパー（4×4）',PX.mineX.hop,PX.cargo.hop]].sort((a,b)=>a[1]-b[1]),
 food:['veg','meat','jerky','dish'],
 // 1食を作る費用。育てる・狩る物は c によらない。加工する物は、その街で材料を買った値段で計算する
 cost:(k,c)=>{const C=PX.cost,w=PX.goods.water.base;if(k==='veg')return C.wage/C.farm+C.water*w;if(k==='meat')return C.hunt[0]/C.hunt[1];const m=PX.make[k];if(!m)return null;
  let v=0;for(const q in m.use)v+=m.use[q]*(c?PXF.buyAt(c,q):PXF.buy(PX.goods[q].base,PX.goods[q].base));return v/m.keep+m.cook*C.wage/C.cook;},
 store:(k,days)=>k==='jerky'||k==='food'?0:PX.cost[k==='veg'?'cold':'freeze']*days,
 // 食べ物・水を運ぶ、いちばん良い道：どこで買ってどこで売ると、1単位いくら残るか
 route:(k,days)=>{let b=null;for(const x of PX.towns)for(const y of PX.towns){if(x===y)continue;const p=PXF.buyAt(x,k),s=PXF.sell(PXF.at(y,k));if(p==null||s==null)continue;const g=s-p-PXF.store(k,days);if(!b||g>b.g)b={from:x,to:y,buy:p,sell:s,store:PXF.store(k,days),g};}return b;},
 /* 検査：[ok か, 説明] の一覧 */
 check:()=>{const R=[],ok=(b,t)=>R.push([!!b,t]),nm=k=>PX.goods[k].n,bad=[];
  for(const c of PX.towns)for(const k in PX.goods)for(const a of[0,1,2])for(const r of[0,50,100]){const b=PXF.buyAt(c,k,a,r),s=PXF.sell(PXF.at(c,k),a);if(b!=null&&s!=null&&b<s)bad.push(c+'の'+nm(k));}
  ok(!bad.length,'同じ街で買ってすぐ売っても、もうからない'+(bad.length?'：'+[...new Set(bad)].join('・'):''));
  for(const k of PXF.food){const L=PX.towns.filter(c=>{if(k==='veg'&&c==='ウリガリ')return false;/* 作物をどこよりも安く売る街（0.4倍。作者の決定 2026-12-29）。よそで育てた作物をここへ売りに来ると損をする */const s=PXF.sell(PXF.at(c,k));return s!=null&&s<=PXF.cost(k,PX.make[k]?c:null);});ok(!L.length,`${nm(k)}：どの街でも、売値が作る費用より高い`+(L.length?`（足りない街：${L.join('・')}）`:''));}
  for(const k of['food',...PXF.food]){const q=PXF.route(k,PX.cost.trip);ok(q&&q.g>0&&q.sell-q.buy>q.store,`${nm(k)}：運ぶともうかり、冷やす費用より多く残る`+(q?`（${q.from}→${q.to} 1食 +${Math.round(q.g*10)/10}Cr）`:''));}
  for(const k of PXF.food)if(PX.goods[k].full!=null&&PX.make[k]){const L=PX.towns.filter(c=>PXF.sell(PXF.at(c,k),2)*.5>PXF.cost(k,c));ok(!L.length,`${nm(k)}：満額の量を超えて作り続けても、もうからない`);}
  ok(PX.towns.every(c=>{const s=PXF.sell(PXF.at(c,'jerky'));return s==null||s*PX.make.jerky.keep<PXF.buyAt(c,'meat')+PX.cost.dry;}),'街に頼んだ干し肉を、その街で売っても、もうからない');
  {const B=PXF.box(),far='鉄塔市ヴァラ',m=B.map(b=>PXF.lot(far,'iron',b[1]));
   ok(B.every((b,i)=>!i||b[2]>B[i-1][2]&&m[i]>m[i-1]),'鉱石の入れ物：高い物ほどたくさん積めて、1回のもうけも大きい');
   const L=B.filter((b,i)=>b[2]>m[i]*3);ok(!L.length,'鉱石の入れ物：鉄を満杯にしてヴァラへ3回運べば、箱の値段を取り返せる'+(L.length?'：'+L.map(b=>b[0]).join('・'):''));
   const h=Math.max(...['iron','copper','silver'].flatMap(k=>PX.towns.map(c=>PXF.lot(c,k,PX.mineX.bag)))),j=PX.job.small[0]+PX.job.small[1]*2*12.3;ok(h<j*.5,`手掘りで袋いっぱい（いちばん高くて${Math.round(h)}Cr）は、小口の配送1件（約${Math.round(j)}Cr）の半分より少ない`);
   const K=['地表','岩肌','地下'],T=[0,1,2].map(i=>Object.keys(PX.mine).filter(k=>k!=='hand').sort((a,b)=>PX.mine[b][i]-PX.mine[a][i])[0]);ok(new Set(T).size===3,'鉱脈の3種類で、いちばん速い道具がちがう（'+T.map((k,i)=>K[i]+'＝'+PX.itemName[k]).join('・')+'）');}
  {const L=Object.values(PX.suit),d=L.filter(a=>L.some(b=>b!==a&&b.cr<=a.cr&&b.g>=a.g&&b.p>=a.p&&b.s>=a.s&&b.h>=a.h&&b.c>=a.c));ok(!d.length,'スーツ：安いのに、どの性能も上の着がない'+(d.length?'（負けている着：'+d.map(a=>a.n).join('・')+'）':''));}
  {const V='鉄塔市ヴァラ',far='ルーメ',S=PX.smelt,Q=(f,t,h)=>{const L=PXF.metal.filter(k=>!f(k));ok(!L.length,'製錬：'+t+(L.length?'（ちがう物：'+L.map(nm).join('・')+'）':''));};
   Q(k=>PXF.meltGain(k,'town',V)>PXF.at(V,k),'街の炉で溶かして売ると、そのまま一番高い街で売るより、もうかる');
   Q(k=>PXF.meltGain(k,'own',V)>PXF.meltGain(k,'town',V)&&PXF.meltGain(k,'shop',V)>PXF.meltGain(k,'own',V),'自前の炉は街の炉より、工作室があるともっと、もうかる');
   Q(k=>PXF.at(far,PXF.ing(k))>PXF.at(V,PXF.ing(k)),'炉のある街より、炉のない街のほうがインゴットは高い');
   Q(k=>PXF.melt(k,'shop')<=S.ore[k].g&&S.ore[k].g<=1,'鉱石に入っている量より多くは取れない');
   Q(k=>PX.goods[PXF.ing(k)].base*S.mat*.5<PX.goods[PXF.ing(k)].base,'素材で組んだ車両を下取りに出しても、もうからない');
   const n=PX.item.smelter/(PXF.meltGain('alloy','own',far)-PXF.at(V,'alloy'));ok(n>0&&n<60,`製錬：小さな炉は、合金素材を約${Math.round(n)}t溶かすと元が取れる`);
   ok(PX.item.smelter>=PX.start.loan*3,'製錬：小さな炉は、初めの借金の3倍以上の値段（借金を返したあとの、大きな目標にする）');}
  {const T=[...PX.refine.hi,...PX.refine.towns],L=T.filter(c=>PXF.refGain(PXF.refKind(c),c)<=PXF.at(c,'oil'));ok(!L.length,'精製：精製所のある街では、原油のまま売るより、精製して売るほうがもうかる'+(L.length?'（ちがう街：'+L.join('・')+'）':''));
   const o=PX.refine.out;ok(o.hi.fuel>o.own.fuel&&o.own.fuel>o.town.fuel,'精製：取れる燃料は、ハルシャ・ヴァラ・チャルカム、車両の精製装置、ほかの街の順に多い');
   ok(Object.values(o).every(q=>q.fuel+q.heavy<=1),'精製：原油より多くは取れない');
   ok(T.every(c=>PXF.buyAt(c,'oil')==null),'精製：精製所のある街では、原油を買えない（その場で精製して売る、かせぎ方を防ぐ）');
   const g=k=>{let b=null;for(const x of PX.towns)for(const y of PX.towns){const p=PXF.buyAt(x,k),s=PXF.sell(PXF.at(y,k));if(p!=null&&s!=null&&(!b||s-p>b[2]))b=[x,y,s-p];}return b;};
   const j=PX.job.small[0]+PX.job.small[1]*2*12.3,F=[['fuel',1.6],['heavy',1.6],['coal',8]].map(([k,n])=>[...g(k),k,n]);ok(F.every(b=>b[2]>0&&b[2]*b[4]<j),'燃料を街で買って運ぶともうかり、小口の配送1件よりは少ない（'+F.map(b=>`${nm(b[3])} ${b[0]}→${b[1]} ${b[4]}${PX.goods[b[3]].u}で+${Math.round(b[2]*b[4])}Cr`).join('・')+'）');}
  {const q=PXF.route('sake',0),n=PX.goods.sake.full,j=PX.job.small[0]+PX.job.small[1]*2*12.3;ok(q&&q.g>0&&q.g*n<j,`酒：運ぶともうかり、1つの街が満額で買う分のもうけは、小口の配送1件より少ない（${q.from}→${q.to} ${n}tで+${Math.round(q.g*n)}Cr、配送は約${Math.round(j)}Cr）`);}
  ok(PX.goods.water.base/1000*20<PX.goods.drink.base,'ただの水は、同じ量の飲料水の20分の1より安い');
  ok(PX.gcut.every((v,i)=>!i||v>=PX.gcut[i-1])&&1-Math.max(...PX.gcut)>.5,'ギルドの割引：ランクが上がるほど大きく、安く買って下取りに出しても、もうからない');
  const v=[];(function f(o,p){for(const k in o){const x=o[k];if(typeof x==='number'){if(!(x>=0&&isFinite(x)))v.push(p+k);}else if(x&&typeof x==='object')f(x,p+k+'.');}})(PX,'');ok(!v.length,'数字でない物や、マイナスの数がない'+(v.length?'：'+v.join('・'):''));
  {const Z=Object.values(PX.prop.size);ok(Z.every(z=>z[1]<z[2]),'街の物件：廃屋は、すぐ使える家より安い');ok(PX.prop.back<=.5,'街の物件：買ってすぐ手放しても、もうからない');}
  return R;}};
/* ---- 値段の試し：nedan.html で変えた数字（この端末だけ）を、「ゲームで試す」にしたときだけ重ねる ---- */
const PXE={key:'crawlerPriceEdit',on:false,read:()=>{try{const o=JSON.parse(localStorage.getItem(PXE.key)||'null');if(!o||!o.d)return{try:0,d:{}};if(o.u!==2){/* 量を実物に合わせる前（2026-12-24）に変えた数字は、単位が合わないので外す */o.u=2;for(const p in o.d)if(/^goods\.(fuel|oil|water|rad)\.(base|full)$|^job\.(small|liquid|rad)\.1$/.test(p))delete o.d[p];try{localStorage.setItem(PXE.key,JSON.stringify(o));}catch(e){}}return o;}catch(e){return{try:0,d:{}};}},
 // 名札（例 goods.veg.base）の数を読む・書く。今ある数だけを変えられる
 at:(p,v)=>{const a=p.split('.');let o=PX;for(let i=0;i<a.length-1;i++){if(!o||!Object.prototype.hasOwnProperty.call(o,a[i]))return undefined;o=o[a[i]];}const k=a[a.length-1];if(!o||typeof o[k]!=='number')return undefined;if(v!==undefined&&typeof v==='number'&&isFinite(v)&&v>=0)o[k]=v;return o[k];}};
{const E=PXE.read();if(E.try&&typeof document!=='undefined'&&!window.PXPAGE){for(const p in E.d)PXE.at(p,E.d[p]);PXE.on=Object.keys(E.d).length>0;}}
/* ---- ゲームに渡す ---- */
if(typeof ITEMS!=='undefined'){for(const k in PX.ore)if(ITEMS[k])ITEMS[k].cargo.mul=PX.ore[k].t;for(const k in ITEMS){const d=ITEMS[k];if(d.bc==='hopper')d.cargo.mul=Math.round(PX.mineX.hop*d.w*d.d*d.cargo.h/38.4);}calcStats();} // 起動の組み立ては、この表を読む前に済んでいるので、積める量を計算し直す
if(typeof PRICE!=='undefined'){for(const k in PX.goods){PRICE[k]=PX.goods[k].base;PX.towns.forEach((c,i)=>{(CITYMUL[c]=CITYMUL[c]||{})[k]=PX.goods[k].m[i];});}
 for(const c of PX.towns)delete CITYMUL[c].all;for(const k in PX.eng)if(ENGINES[k])ENGINES[k].price=PX.eng[k][1];Object.assign(TIERPRICE,PX.tier);}
