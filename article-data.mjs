import { prepareArticle } from "./practice-logic.mjs";

const encodings = (rows) => Object.fromEntries(rows.map(([character, pinyin, code]) => [character, { pinyin, code }]));

export const ARTICLE_CATALOG = [
  prepareArticle({
    title: "三国演义",
    author: "罗贯中",
    text: "话说天下大势，分久必合，合久必分。周末七国分争，并入于秦。及秦灭之后，楚、汉分争，又并入于汉。汉朝自高祖斩白蛇而起义，一统天下。后来光武中兴，传至献帝，遂分为三国。推其致乱之由，殆始于桓、灵二帝。桓帝禁锢善类，崇信宦官。及桓帝崩，灵帝即位，大将军窦武、太傅陈蕃，共相辅佐。时有宦官曹节等弄权，窦武、陈蕃谋诛之，作事不密，反为所害，中涓自此愈横。",
    encodings: encodings([
      ["话", "hua", "hx"], ["说", "shuo", "uo"], ["天", "tian", "tm"], ["下", "xia", "xx"], ["大", "da", "da"], ["势", "shi", "ui"],
      ["分", "fen", "ff"], ["久", "jiu", "jq"], ["必", "bi", "bi"], ["合", "he", "he"], ["周", "zhou", "vz"], ["末", "mo", "mo"],
      ["七", "qi", "qi"], ["国", "guo", "go"], ["争", "zheng", "vg"], ["并", "bing", "bk"], ["入", "ru", "ru"], ["于", "yu", "yu"],
      ["秦", "qin", "qb"], ["及", "ji", "ji"], ["灭", "mie", "mp"], ["之", "zhi", "vi"], ["后", "hou", "hz"], ["楚", "chu", "iu"],
      ["汉", "han", "hj"], ["又", "you", "yz"], ["朝", "chao", "ic"], ["自", "zi", "zi"], ["高", "gao", "gc"], ["祖", "zu", "zu"],
      ["斩", "zhan", "vj"], ["白", "bai", "bd"], ["蛇", "she", "ue"], ["而", "er", "er"], ["起", "qi", "qi"], ["义", "yi", "yi"],
      ["一", "yi", "yi"], ["统", "tong", "ts"], ["来", "lai", "ld"], ["光", "guang", "gl"], ["武", "wu", "wu"], ["中", "zhong", "vs"],
      ["兴", "xing", "xk"], ["传", "chuan", "ir"], ["至", "zhi", "vi"], ["献", "xian", "xm"], ["帝", "di", "di"], ["遂", "sui", "sv"],
      ["为", "wei", "ww"], ["三", "san", "sj"], ["推", "tui", "tv"], ["其", "qi", "qi"], ["致", "zhi", "vi"], ["乱", "luan", "lr"],
      ["由", "you", "yz"], ["殆", "dai", "dd"], ["始", "shi", "ui"], ["桓", "huan", "hr"], ["灵", "ling", "lk"], ["二", "er", "er"],
      ["禁", "jin", "jb"], ["锢", "gu", "gu"], ["善", "shan", "uj"], ["类", "lei", "lw"], ["崇", "chong", "is"], ["信", "xin", "xb"],
      ["宦", "huan", "hr"], ["官", "guan", "gr"], ["崩", "beng", "bg"], ["即", "ji", "ji"], ["位", "wei", "ww"], ["将", "jiang", "jl"],
      ["军", "jun", "jy"], ["窦", "dou", "dz"], ["太", "tai", "td"], ["傅", "fu", "fu"], ["陈", "chen", "if"], ["蕃", "fan", "fj"],
      ["共", "gong", "gs"], ["相", "xiang", "xl"], ["辅", "fu", "fu"], ["佐", "zuo", "zo"], ["时", "shi", "ui"], ["有", "you", "yz"],
      ["曹", "cao", "cc"], ["节", "jie", "jp"], ["等", "deng", "dg"], ["弄", "nong", "ns"], ["权", "quan", "qr"], ["谋", "mou", "mz"],
      ["诛", "zhu", "vu"], ["作", "zuo", "zo"], ["事", "shi", "ui"], ["不", "bu", "bu"], ["密", "mi", "mi"], ["反", "fan", "fj"],
      ["所", "suo", "so"], ["害", "hai", "hd"], ["涓", "juan", "jr"], ["此", "ci", "ci"], ["愈", "yu", "yu"], ["横", "heng", "hg"]
    ])
  }),
  prepareArticle({
    title: "西游记",
    author: "吴承恩",
    text: "那猴在山中，却会行走跳跃，食草木，饮涧泉，采山花，觅树果；与狼虫为伴，虎豹为群，獐鹿为友，猕猿为亲；夜宿石崖之下，朝游峰洞之中。真是：“山中无甲子，寒尽不知年。”一朝天气炎热，与群猴避暑，都在松阴之下顽耍。一群猴子耍了一会，却去那山涧中洗澡。见那股涧水奔流，真个似滚瓜涌溅。古云：“禽有禽言，兽有兽语。”众猴都道：“这股水不知是那里的水。我们今日赶闲无事，顺涧边往上溜头寻看源流，耍子去耶！”",
    encodings: encodings([
      ["那", "na", "na"], ["猴", "hou", "hz"], ["在", "zai", "zd"], ["山", "shan", "uj"], ["中", "zhong", "vs"], ["却", "que", "qt"],
      ["会", "hui", "hv"], ["行", "xing", "xk"], ["走", "zou", "zz"], ["跳", "tiao", "tn"], ["跃", "yue", "yt"], ["食", "shi", "ui"],
      ["草", "cao", "cc"], ["木", "mu", "mu"], ["饮", "yin", "yb"], ["涧", "jian", "jm"], ["泉", "quan", "qr"], ["采", "cai", "cd"],
      ["花", "hua", "hx"], ["觅", "mi", "mi"], ["树", "shu", "uu"], ["果", "guo", "go"], ["与", "yu", "yu"], ["狼", "lang", "lh"],
      ["虫", "chong", "is"], ["为", "wei", "ww"], ["伴", "ban", "bj"], ["虎", "hu", "hu"], ["豹", "bao", "bc"], ["群", "qun", "qy"],
      ["獐", "zhang", "vh"], ["鹿", "lu", "lu"], ["友", "you", "yz"], ["猕", "mi", "mi"], ["猿", "yuan", "yr"], ["亲", "qin", "qb"],
      ["夜", "ye", "ye"], ["宿", "su", "su"], ["石", "shi", "ui"], ["崖", "ya", "ya"], ["之", "zhi", "vi"], ["下", "xia", "xx"],
      ["朝", "zhao", "vc"], ["游", "you", "yz"], ["峰", "feng", "fg"], ["洞", "dong", "ds"], ["真", "zhen", "vf"], ["是", "shi", "ui"],
      ["无", "wu", "wu"], ["甲", "jia", "jx"], ["子", "zi", "zi"], ["寒", "han", "hj"], ["尽", "jin", "jb"], ["不", "bu", "bu"],
      ["知", "zhi", "vi"], ["年", "nian", "nm"], ["一", "yi", "yi"], ["天", "tian", "tm"], ["气", "qi", "qi"], ["炎", "yan", "yj"],
      ["热", "re", "re"], ["避", "bi", "bi"], ["暑", "shu", "uu"], ["都", "dou", "dz"], ["松", "song", "ss"], ["阴", "yin", "yb"],
      ["顽", "wan", "wj"], ["耍", "shua", "ux"], ["了", "le", "le"], ["去", "qu", "qu"], ["洗", "xi", "xi"], ["澡", "zao", "zc"],
      ["见", "jian", "jm"], ["股", "gu", "gu"], ["水", "shui", "uv"], ["奔", "ben", "bf"], ["流", "liu", "lq"], ["个", "ge", "ge"],
      ["似", "shi", "ui"], ["滚", "gun", "gy"], ["瓜", "gua", "gx"], ["涌", "yong", "ys"], ["溅", "jian", "jm"], ["古", "gu", "gu"],
      ["云", "yun", "yy"], ["禽", "qin", "qb"], ["有", "you", "yz"], ["言", "yan", "yj"], ["兽", "shou", "uz"], ["语", "yu", "yu"],
      ["众", "zhong", "vs"], ["道", "dao", "dc"], ["这", "zhe", "ve"], ["里", "li", "li"], ["的", "de", "de"], ["我", "wo", "wo"],
      ["们", "men", "mf"], ["今", "jin", "jb"], ["日", "ri", "ri"], ["赶", "gan", "gj"], ["闲", "xian", "xm"], ["事", "shi", "ui"],
      ["顺", "shun", "uy"], ["边", "bian", "bm"], ["往", "wang", "wh"], ["上", "shang", "uh"], ["溜", "liu", "lq"], ["头", "tou", "tz"],
      ["寻", "xun", "xy"], ["看", "kan", "kj"], ["源", "yuan", "yr"], ["耶", "ye", "ye"]
    ])
  })
];
