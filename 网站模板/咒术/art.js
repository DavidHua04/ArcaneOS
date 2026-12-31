// 每个咒术的图案、颜料，和领域里的场景
// 写法：图案 颜料 场景:变化 场景里的东西 ^立起来的东西 !开放式怎样染到墙上。后面几样都可以不写
// 新加的咒术不用来这里登记：按名字和正文里的字自己找图案和场景（下面的 THEMES）。想给它单独定，再加一行
const DYES = { red: '#a93a26', teal: '#256470', green: '#3a6446', plum: '#4d2c4e', wine: '#75243a', brown: '#664529', sumi: '#262120', grey: '#4c5358', rust: '#8a472c', moss: '#575f33', rose: '#8f3b4e', ice: '#48686f' };
const WORKS = {
  操蛇: 'snake green snakes eye', 贷款: 'coin brown shelves coin,vase,sword,crown,scroll,mirror', 自我操术: 'puppet plum bars heart,hand', 封魔: 'lock sumi void lock', 龙吻: 'flame red fire',
  心之钢: 'heart red blast heart,fist', 破败: 'ghost green drift ghost,skull ^tomb !flood', 阴雨绵绵: 'drop teal rain', 冲击: 'fist grey blast fist', 时分复用: 'hourglass teal film clock,hourglass',
  分组交换: 'node red network', 欺瞒医术: 'syringe green drift plus,feather,syringe', 弑像: 'shard grey mirrors:broken face', 万众瞩目: 'eye wine theatre figure,eye ^heads', 美食家: 'plate wine table plate,fish,chalice,bowl,fork,bottle ^bowl,plate,bottle,chalice',
  人生日记: 'book brown shelves book,scroll,candle', 逆时: 'hourglass teal river:back clock,leaf', 抽帧: 'film sumi film:fast figure,eye', 掉帧: 'clock grey clocks:fast', 均衡: 'balance brown hang balance',
  意志: 'shield plum bloom shield', 长而无物: 'mailbox green shelves mailbox,book,quill,scroll', 糖果: 'candy rose falling candy ^candy', 德州扑克: 'card green table card,coin ^coin,card', 百宝袋: 'vase rust shelves vase,gem,lantern,mask,crown,key,bell',
  细雨: 'cloud ice rain ^sprout', 弹道: 'target sumi shots target', 熔刀: 'sword red fire sword ^sword', 无息: 'closedeye sumi void closedeye', 无生: 'virus ice orbs virus,hex',
  剑客: 'sword brown columns sword ^sword', 铸甲: 'shield grey bloom shield', 铭刻: 'scroll rust', 予我命中的胜利: 'crown red', 白泽: 'bagua brown runes bagua !turn',
  谛听: 'ear brown sound ear,speech', 太极: 'taiji sumi runes taiji !turn', 失败: 'stairs grey', 抽奖: 'coin red table coin,dice,star ^coin,dice', 递归: 'cube grey nest cube',
  血蛆: 'worm wine swarm worm', 回归基本功: 'fist brown', 该隐: 'cross wine pasture wheat,cross ^cross,wheat', 模仿: 'mask grey mirrors mask', 九命: 'cat plum hang bell,cat,lantern ^torii,cat',
  边际递减: 'infinity teal grid:decay infinity', 领导: 'speech brown crowd:bow figure', 角猎犬: 'paw green cracks paw', 伤痕: 'scar wine carve scar', 再来一次: 'hourglass plum',
  美梦成真: 'moon plum drift moon,cloud,star !flood', 咒力引燃: 'torch red blast flame', 抹除: 'quill grey script quill', 轮墓: 'tomb sumi graves ^tomb,cross', 气球塔防: 'balloon moss falling:up balloon,banana ^banana,tree',
  青玉: 'gem green columns gem ^mech,gem', 丧钟: 'bell plum toll bell', 替入妆造: 'mask wine theatre mask ^heads', 坐标系: 'axes teal grid:shear axes', 全能: 'star plum doors star,flame,wave,sword,moon',
  残影: 'figure grey crowd figure', 债务滚续: 'infinity brown nest coin,door', 黄金分割: 'spiral brown golden spiral !turn', 替罪羊: 'sheep moss pasture sheep ^sheep', 天人五衰: 'feather grey falling feather ^coffin',
  组装: 'puzzle teal build puzzle,gear !blocks', 拆分: 'wrench rust build:apart wrench,puzzle !blocks', 天缚诺语: 'speech plum sound speech,heart', 格物致知: 'magnifier green drift magnifier,leaf,gear,atom,stone', VPN: 'lock grey network lock',
  牺牲神祭: 'bowl rust candles bowl,sheep ^sheep,bowl', 五蕴皆空: 'ring sumi void ring', 六丁秘祝: 'seal red peaks seal ^tree,torii', 炁化三清: 'monk ice runes monk ^monk', 临终馈赠: 'hand plum',
  币易千物: 'crate brown shelves crate,coin,sword,bottle,book,gem', 守庚申: 'sun rust rays sun', 剪切线: 'scissors sumi cuts camera,eye', 心体相离: 'ghost wine bars ghost,heart', 失控狂思: 'head red crowd:dance figure,head',
  死线: 'rope sumi grid:decay skull', 虚境行走: 'door grey doors figure', 呼啸烈风: 'wind teal wind', 真知化咒: 'rune brown runes rune ^tower', 满堂花醉三千客: 'petal ice falling petal,snow ^sword',
  庄生晓梦: 'butterfly plum swarm:flutter butterfly !flood', 满月雕弓: 'bow sumi', 死生契阔: 'knot red threads knot,heart', 苦痛回馈: 'thorn plum thorns', 极速思维: 'brain grey stars star',
  超速: 'lightning teal clocks:slow', 时流: 'leaf moss river leaf', 朱颜改: 'tower red columns lotus ^vase', 光阴过客: 'foot brown road foot', 浮生若梦: 'candle plum',
  鼓角揭天: 'drum teal sea drum,ship ^waves', 武装附着: 'hammer rust shelves sword,shield,hammer,bow,dagger,lance', 械理秘构: 'gear grey gears ^mech', 玫瑰绽放: 'rose wine falling petal,rose ^rose,tomb', 正义游戏: 'people teal swap figure,ghost',
  痛不欲生: 'dagger red carve dagger', 先攻: 'arrowhead sumi cuts arrowhead', 致命节奏: 'note wine crowd:dance figure,note', 可怖战利品: 'skull moss shelves skull,bone,eye,tooth,crown', 风暴聚集: 'vortex teal wind:eye',
  阶段突破: 'stairs red', 时光堆集: 'hourglass brown columns hourglass ^hourglass,candle', 引力之种: 'orb sumi orbit orb,stone', 酒神之杯: 'chalice wine wine chalice !pour', 御剑: 'sword ice blades sword !pour',
  自愈: 'heart green wheel heart,leaf !turn', 食尸鬼: 'tooth moss drip bone,tooth', 洞隐无空: 'eye ice eyes eye !flood', 食脑秘仪: 'brain wine flesh brain ^coffin', 欢宴舞台: 'note red theatre figure,note ^heads',
  现实增强: 'anchor grey chains anchor !pour', 历史重演: 'film brown film crown,ship,sword,scroll', 情欲投射: 'heart wine sea heart ^waves', 情欲分割: 'face plum mirrors face', 齐谐志怪: 'book green shelves book,ghost,lantern,scroll,cat',
  游无穷: 'cloud grey mist tower,cloud', 无尽藏: 'moon teal peaks boat ^boat', 疾病症兆: 'virus moss network virus,figure', 掷雷电: 'lightning ice bolt ^mountain', 死驯归途: 'skull brown blades sword,dagger ^skull,sword',
  天旋地转: 'vortex plum flip figure', 古神之貌: 'tentacle green tentacles tentacle !flood', 跋涉苦途: 'foot rust crowd:slow figure', '两者皆有可能，这就是答案': 'splitroad plum', 完形崩溃: 'puzzle plum build:apart puzzle,digit',
  咒域展延: 'orb plum orbs orb !flood', 旧日辉光: 'lantern rust rays lantern,sun ^tomb', 强肌纤维: 'fist wine', '伤痕#2': 'scar plum bars scar,heart', 感同身受: 'people ice sea heart,people ^waves',
  浮游天击: 'orb ice orbs orb', 瞳中之扉: 'door plum eyes eye,door', 裂分之狼: 'wolf grey cracks wolf ^wolf', 寄物: 'crate rust falling leaf ^crate,tree', 水操术: 'wave ice sea fish ^waves',
  探照监察: 'lighthouse sumi beam lighthouse !sweep', 限制令: 'seal sumi script seal !pour', 止痛紊乱: 'needle red branches needle', 构人立像: 'people rust crowd figure,mask,crown', 房子和大象: 'elephant grey pasture elephant,house ^elephant,house',
  夺命残影: 'shard wine carve shard,skull', 黄金撞角: 'ship brown sea ship ^waves', 咒能激启: 'coil rust shots:bounce coil', 穿星刺神: 'lance ice rays star !sweep', 注射器: 'syringe ice drip syringe,bottle',
  愚神: 'blob plum tentacles blob', 虚忆泯灭: 'head plum script:back head', 凿破魂筏: 'boat teal sea ghost,boat ^waves', 虚空祭匕: 'dagger plum candles dagger ^dagger,candle', 角斗士: 'lance rust columns shield ^lance,shield',
  聆风猎手: 'ear moss forest eye ^trunks', 列车员: 'train grey rails train !sweep', 敏捷学习: 'quill teal shelves book,quill,candle,scroll', 阴阳路: 'lantern sumi road lantern', 避袭加护: 'wing ice bloom wing',
  终止符: 'note sumi sound note !turn', 尸块堆叠: 'bone wine flesh bone ^bone,skull', 暴食: 'fork rust jaws plate,fish,bowl', 群星之召: 'star ice stars star', 最优直感: 'arrowhead wine theatre arrowhead,coin',
  多维乘术: 'cube ice nest plus,cube', 熵增: 'blob sumi flesh blob', 蓄速: 'wing teal river wing', 严谨许愿机: 'lantern red script lantern', 虚构模组: 'dice plum build dice,cube !blocks',
  标靶猎印: 'target red city target !flood', 束灵封魂: 'rope plum chains:rope ghost', 缚道锁神: 'chain sumi chains ghost,seal', 恼羞成怒的剧作家: 'quill wine theatre:empty quill', 机械降神: 'mech rust',
  说教: 'speech rust crowd:bow kneel ^book', 禁忌教条: 'book sumi candles cross,book ^cross,candle', 嘹亮军歌: 'banner red crowd banner,figure ^banner,drum', 幻梦境的合唱: 'ghost teal drift ghost,note,cat,moon', 命运之骰: 'dice sumi table dice ^dice',
  自由: 'bird ice swarm:flutter bird !sweep', 量子分身: 'atom teal', 咒力本源: 'drop plum drip mask,drop', 归约: 'scroll teal', 模拟煤气: 'bottle moss',
  无机革命: 'stone rust crowd:dance stone,vase,crate,bottle,house', 虚衍建模: 'cube teal build cube', 鬼抓人: 'ghost red crowd:chase ghost,figure,figure', 自欺欺人: 'hand brown hands hand', 惧影: 'hand grey hands:shadow hand',
  '"善意"': 'heart rose drift heart,hand !flood', 自相矛盾: 'shield brown blades lance ^shield', 南辕北辙: 'wheel brown flip wheel', 殊途同归: 'splitroad teal branches figure', 刻舟求剑: 'boat brown',
  纸上谈兵: 'scroll red war', 伤符: 'seal red drift seal', 矢量操控: 'arrowhead grey field arrowhead', 虚妄分身: 'figure plum mirrors figure', 无依赖进程: 'people teal branches figure !flood',
  波峰: 'pendulum brown pendulums', 满载: 'crate sumi', 事不过三: 'tally sumi carve tally', 轮转: 'wheel rust wheel star', 未来跃迁: 'vortex brown wind:eye clock',
  时空蝗虫: 'bug moss', 镜中我: 'mirror plum mirrors:broken figure,face', 绝对力量: 'fist red blast fist', 人生如梦: 'moon grey', 有烟无伤: 'cloud grey mist',
  转魂仪式: 'ghost ice wheel ghost,people !turn', 修复一新: 'house rose build window,house,hammer ^house', 门锁洞开: 'key brown doors key,lock', 统统石化: 'stone grey cracks figure,stone ^stone', 缴械: 'wand plum',
  拉克丝之光: 'prism ice laser prism !sweep', 命星射轨: 'star teal stars:ray star', 赤茧之盾: 'shield red bloom:shell bug', 模拟链式反应: 'atom rust blast atom', 丛刃: 'dagger ice blades dagger ^dagger',
  动影: 'figure sumi', 掷向未来: 'clock rust', 衔尾之蛇: 'ouroboros green ouroboros', 快斩剃刀: 'razor grey forest razor ^trunks', 仁慈之剑: 'sword plum blades sword,lance !pour',
  逆转热熵: 'torch ice heat torch', 蜡雕师: 'candle rust candles figure,mask ^figure,candle', 熵兽: 'paw plum orbit paw,star', 虚幻蜃气: 'cloud ice mist tower,house,tree', 信息潜雷: 'node red mines',
  观察者协议: 'spool plum threads spool,eye', 懒惰: 'rope brown hang figure,rope', 唯独我不存在的世界: 'window grey void window', '末声之枪': 'gun grey shots:black gun', 壮丽奇观: 'tower rust city tower,torii,lighthouse ^tower',
  原初之火: 'torch red fire !flood', 分类讨论: 'tree teal branches leaf !flood', 守财奴: 'lock brown shelves coin,gem,crate,lock,key', 垂线操偶: 'puppet wine threads puppet', 马太效应: 'balance plum',
  随机恐怖: 'crow sumi swarm:flutter crow !sweep', 激素: 'bottle rose', 追忆: 'camera brown', 削足适履: 'shoe rust', 杯弓蛇影: 'bowl green', 守株待兔: 'rabbit moss', 魔鬼: 'flame sumi devil eye',
};
const THEMES = [ // 名字和领域名先对，都对不上再看正文
  [/蛇/, 'snake green snakes eye'], [/酒/, 'chalice wine table chalice,bottle'], [/信息|网络|代码|程序/, 'node red network'], [/玫瑰|花|莲/, 'rose wine falling petal,rose'], [/剑|刃|刀|斩/, 'sword grey blades sword'], [/火|焰|焚|燃|熔|龙/, 'flame red fire'],
  [/雨|露/, 'drop teal rain'], [/水|液|海|冰|浪/, 'wave teal sea boat ^waves'], [/血|蛆|尸|腐/, 'skull wine flesh bone'], [/死|亡|丧|葬|墓|坟/, 'tomb sumi graves ^tomb,cross'], [/镜|像/, 'mirror grey mirrors face'], [/眼|瞳|视|目|观察/, 'eye plum eyes'],
  [/钟|时|刻|昼|光阴/, 'clock teal clocks'], [/赌|扑克|骰|抽奖|运/, 'dice red table dice,coin,card'], [/币|债|贷|典当|财|宝/, 'coin brown shelves coin,gem,vase,crown'], [/梦|月|夜/, 'moon teal drift moon,cloud,star'], [/兽|犬|狼|猎/, 'paw brown forest paw ^trunks'],
  [/食|宴|味|糖/, 'plate wine table plate,bowl,fork'], [/枪|弹/, 'bullet sumi shots target'], [/雷|电/, 'lightning teal bolt'], [/风/, 'wind teal wind'], [/云|雾|烟|气/, 'cloud grey mist'], [/门|锁|钥/, 'door brown doors key'], [/书|文|字|史|教/, 'book brown shelves book,scroll,quill'],
  [/线|傀儡|偶/, 'puppet plum threads puppet'], [/星|引力|宇宙/, 'star grey stars star'], [/机械|械|组装|装/, 'gear grey gears'], [/虫|茧/, 'bug green swarm bug'], [/舞台|剧|妆|面/, 'mask wine theatre mask ^heads'], [/声|歌|曲|唱|音/, 'note brown sound note'],
  [/数|维|归|递|量/, 'digit grey nest digit'], [/魂|灵|鬼/, 'ghost plum drift ghost'], [/心|情/, 'heart wine drift heart'], [/肉|力|体|拳/, 'fist red blast fist'], [/树|木|林/, 'tree green forest tree ^trunks'], [/山|石|岩/, 'mountain moss peaks'], [/神|佛|道|符/, 'monk brown runes monk'],
];
const PLAIN = ['drift brown', 'mist teal', 'runes grey', 'void plum'];
function castOf(s) {
  const names = s.name + (s.domains[0]?.name ?? ''), body = s.text.join(''), row = WORKS[s.key] ?? (THEMES.find(t => t[0].test(names)) ?? THEMES.find(t => t[0].test(body)))?.[1] ?? 'none ' + PLAIN[s.i % 4].split(' ').reverse().join(' ');
  const [glyph, dye, ...rest] = row.split(' '), take = c => rest.find(p => p[0] === c)?.slice(1), [scene, props] = rest.filter(p => !/[\^!]/.test(p[0])), [kind, mode] = (scene ?? 'drift').split(':');
  Object.assign(s, { glyph: G[glyph] ? glyph : '', dye, pigment: DYES[dye], scene: kind, mode, props: props?.split(',') ?? [], stand: take('^')?.split(',') ?? [], pour: take('!') ?? { rain: 'pour', falling: 'pour', drip: 'pour', threads: 'pour', fire: 'flood', sea: 'flood', wind: 'sweep', rays: 'turn' }[kind] ?? 'bleed' });
  const word = [...s.name].filter(c => /\p{L}/u.test(c)).join(''); if (!s.glyph) s.glyph = word; if (!s.props.length) s.props = [s.glyph]; s.draw = G[s.glyph] ?? letters(word);
}
