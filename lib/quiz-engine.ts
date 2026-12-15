import { QuizDoc, QuizResultItem } from "@/types/quiz";

export type ChristmasBaseKey =
  | "starlight_box"
  | "hearth_ember"
  | "silver_key"
  | "nocturne_bloom";

export type ChristmasResultKey =
  | ChristmasBaseKey
  | "moonlight_hourglass"
  | "brass_compass"
  | "cocoa_mug"
  | "blank_scroll";

const CHRISTMAS_BASE_KEYS: ChristmasBaseKey[] = [
  "starlight_box",
  "hearth_ember",
  "silver_key",
  "nocturne_bloom",
];

/**
 * 依四個基底維度的累計分數，判定午夜聖誕秘境的最終結果 key（共 8 款）
 * 1. 隱藏款：四維度最高與最低差距 <= 2
 * 2. 融合款：前兩名差距 <= 2 且落在指定雙修組合
 * 3. 純血款：最高分維度
 */
export function resolveChristmasMagicGiftResult(
  scores: Partial<Record<ChristmasBaseKey, number>>
): ChristmasResultKey {
  const ranked = CHRISTMAS_BASE_KEYS.map((key) => ({
    key,
    score: scores[key] ?? 0,
  })).sort((a, b) => b.score - a.score);

  const highest = ranked[0];
  const second = ranked[1];
  const lowest = ranked[ranked.length - 1];

  if (highest.score - lowest.score <= 2) {
    return "blank_scroll";
  }

  if (highest.score - second.score <= 2) {
    const pair = [highest.key, second.key].sort().join("+");
    if (pair === "nocturne_bloom+starlight_box") {
      return "moonlight_hourglass";
    }
    if (pair === "hearth_ember+silver_key") {
      return "brass_compass";
    }
    if (pair === "hearth_ember+starlight_box") {
      return "cocoa_mug";
    }
  }

  return highest.key;
}

export const DEFAULT_QUIZZES: QuizDoc[] = [
  {
    slug: "christmas-magic-gift",
    title: "午夜聖誕秘境：你的靈魂會收到哪一份魔法禮物？",
    subtitle: "走進冬夜微光花海，拆開專屬於你此刻心境的聖誕卷軸",
    category: "熱門占卜",
    estimatedMinutes: 2,
    coverImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797051437/gift.webp",
    isFeatured: true,
    status: "published",
    createdAt: 1765468800000,
    questions: [
      {
        id: "cm1",
        text: "聖誕夜雪花輕落，你推開《靈魂占卜室》的秘境木門，映入眼簾的是？",
        hint: "憑直覺選擇最吸引你目光的冬夜畫面",
        options: [
          {
            id: "cm1a",
            label: "一片在雪地裡悄悄綻放、泛著銀藍微光的夜花海",
            scores: { nocturne_bloom: 3, silver_key: 1 },
          },
          {
            id: "cm1b",
            label: "角落燒得正旺的暖黃壁爐，空氣裡有烤栗子與松針香",
            scores: { hearth_ember: 3, starlight_box: 1 },
          },
          {
            id: "cm1c",
            label: "一條蜿蜒向上的石階，盡頭懸掛著會發光的星象儀",
            scores: { silver_key: 3, nocturne_bloom: 1 },
          },
          {
            id: "cm1d",
            label: "一張鋪著厚羊皮紙的小圓桌，上面放著一杯熱呼呼的香料可可",
            scores: { starlight_box: 3, hearth_ember: 1 },
          },
        ],
      },
      {
        id: "cm2",
        text: "桌上擺著四個大小不一的禮盒，你最想先拆開哪一個？",
        options: [
          {
            id: "cm2a",
            label: "綁著深酒紅絲帶、蓋著古銅星芒封蠟的方盒",
            scores: { starlight_box: 3 },
          },
          {
            id: "cm2b",
            label: "摸起來溫溫的、邊緣帶點焦糖色皮革包邊的木盒",
            scores: { hearth_ember: 3 },
          },
          {
            id: "cm2c",
            label: "沒有上鎖、卻畫著神祕地圖紋路的羊皮卷筒",
            scores: { silver_key: 3 },
          },
          {
            id: "cm2d",
            label: "纏繞著乾燥尤加利與夜光小花的藤編禮盒",
            scores: { nocturne_bloom: 3 },
          },
        ],
      },
      {
        id: "cm3",
        text: "回顧這一年，如果可以交給聖誕夜風吹走一件小事，你最想放下的是？",
        options: [
          {
            id: "cm3a",
            label: "總是勉強自己撐住、不好意思說「我其實很累」的逞強",
            scores: { starlight_box: 3, nocturne_bloom: 1 },
          },
          {
            id: "cm3b",
            label: "三心二意、想太多卻還沒跨出第一步的猶豫",
            scores: { hearth_ember: 2, silver_key: 2 },
          },
          {
            id: "cm3c",
            label: "困在原地、怕踩雷而不敢嘗試新事物的拘謹",
            scores: { silver_key: 3 },
          },
          {
            id: "cm3d",
            label: "忙到連喝口水、看一眼窗外風景都忘了的匆忙",
            scores: { nocturne_bloom: 3, starlight_box: 1 },
          },
        ],
      },
      {
        id: "cm4",
        text: "當午夜十二點的鐘聲在秘境上空敲響，你心裡默念的第一句話會是？",
        options: [
          {
            id: "cm4a",
            label: "「願接下來的日子，溫柔都能剛剛好落在我的身邊。」",
            scores: { starlight_box: 3, nocturne_bloom: 1 },
          },
          {
            id: "cm4b",
            label: "「願我心裡那團火一直亮著，做出真正讓自己驕傲的事。」",
            scores: { hearth_ember: 3 },
          },
          {
            id: "cm4c",
            label: "「願新的一年有好多好玩的事、意想不到的驚喜等著我！」",
            scores: { silver_key: 3 },
          },
          {
            id: "cm4d",
            label: "「願生活裡還有許多值得慢慢品味、細細收藏的時刻。」",
            scores: { nocturne_bloom: 3 },
          },
        ],
      },
      {
        id: "cm5",
        text: "準備帶著禮物離開時，你回頭看了一眼秘境，最後停留在哪個畫面？",
        options: [
          {
            id: "cm5a",
            label: "窗邊灑進來的月光，把整張羊皮紙照得像發亮一樣",
            scores: { nocturne_bloom: 2, starlight_box: 2 },
          },
          {
            id: "cm5b",
            label: "遠方隱約傳來的笑聲與暖燈，像是一句「隨時歡迎回來」",
            scores: { starlight_box: 2, hearth_ember: 2 },
          },
          {
            id: "cm5c",
            label: "門外延伸出去的未知小徑，彷彿下一秒就會遇見新風景",
            scores: { silver_key: 3 },
          },
          {
            id: "cm5d",
            label: "手心裡握著那份禮物傳來的踏實熱度",
            scores: { hearth_ember: 3 },
          },
        ],
      },
    ],
    results: {
      starlight_box: {
        key: "starlight_box",
        title: "裝著星光的音樂盒",
        subtitle: "給總是替別人著想、需要好好被接住的你",
        resultImage:
          "https://res.cloudinary.com/vzwvoik9/image/upload/v1797069649/%E9%87%91%E8%89%B2%E6%98%9F%E5%A4%9C%E9%9B%AA%E5%A2%83%E9%9F%B3%E6%A8%82%E7%9B%92%E6%97%8B%E9%A6%AC.png",
        keywords: ["溫柔內耗者", "需要被抱抱", "慢拍療癒", "靜謐光澤"],
        innerEssence:
          "你習慣先照顧別人的情緒與節奏，很多時候你不是沒有力氣，而是把溫柔都先分出去了。這份音樂盒轉動時會漏出細碎星光，提醒你不需要一直當那個很懂事、很堅強的人。",
        throughOthersEyes:
          "大家覺得你貼心、好相處，甚至有點像心靈樹洞；但熟了才知道，你其實很需要安靜獨處與真誠的回應來充電。",
        prescription:
          "這個聖誕節別再拿「我很 OK」當擋箭牌，挑一件讓自己覺得舒服的小物，好好睡一覺或聽一首喜歡的歌，把能量還給自己。",
        soulmateTitle: "冬夜不凋的秘境花冠",
        clashTitle: "通往未知秘境的金鑰匙",
      },
      hearth_ember: {
        key: "hearth_ember",
        title: "永不熄滅的壁爐火種",
        subtitle: "給內心有光、正在醞釀下一步的行動派",
        resultImage:
          "https://res.cloudinary.com/vzwvoik9/image/upload/v1797069664/%E5%86%AC%E5%A4%9C%E9%87%91%E6%A1%86%E9%AD%94%E6%B3%95%E5%A3%81%E7%88%90%E8%AA%95%E8%BE%B0.png",
        keywords: ["內心有火", "低調醞釀", "重情重義", "實踐家"],
        innerEssence:
          "你看起來可能不聲不響，但心裡其實藏著很強的信念與熱度。一旦認定了方向或想守護的人，你就會默默把事情做到位，是一顆不會輕易熄滅的暖火。",
        throughOthersEyes:
          "靠譜、有擔當、關鍵時刻頂得住；平時雖然低調，但只要聊到你感興趣的事，眼睛就會發亮。",
        prescription:
          "把這份火種留給真正值得投入的目標與人，不用急著向所有人證明什麼，穩穩走完你自己的節奏就好。",
        soulmateTitle: "通往未知秘境的金鑰匙",
        clashTitle: "裝著星光的音樂盒",
      },
      silver_key: {
        key: "silver_key",
        title: "通往未知秘境的金鑰匙",
        subtitle: "給靈魂不安於現狀、準備迎接新篇章的探險家",
        resultImage:
          "https://res.cloudinary.com/vzwvoik9/image/upload/v1797069639/%E6%98%9F%E5%85%89%E7%A7%98%E5%A2%83%E7%9A%84%E9%AD%94%E6%B3%95%E9%87%91%E9%91%B0.png",
        keywords: ["好奇心爆棚", "自由靈魂", "新起點", "直覺派"],
        innerEssence:
          "你的靈魂天生帶著一點風的氣息，對未知、新鮮事物與可能性有著敏銳的嗅覺。待在太封閉或一成不變的框框裡太久，你會忍不住想推開一扇窗看看外面。",
        throughOthersEyes:
          "有趣、有創意、總是能帶出新點子或新話題，跟你在同一個群組裡很少會覺得無聊。",
        prescription:
          "這把金鑰匙不是要你立刻辭職或搬家，而是邀請你在日常裡跨出一個小小的第一步——換條路回家、試一個新興趣，好運往往藏在「願意試試看」裡。",
        soulmateTitle: "永不熄滅的壁爐火種",
        clashTitle: "裝著星光的音樂盒",
      },
      nocturne_bloom: {
        key: "nocturne_bloom",
        title: "冬夜不凋的秘境花冠",
        subtitle: "給懂得在平凡日子裡留住美感與儀式感的浪漫派",
        resultImage:
          "https://res.cloudinary.com/vzwvoik9/image/upload/v1797069631/%E6%98%9F%E5%A4%9C%E7%8E%AB%E7%91%B0%E7%8F%A0%E5%AF%B6%E7%9A%87%E5%86%A0%E0%B2%BF%E0%B2%B7%E0%B3%8D%E0%B2%A0.png",
        keywords: ["生活儀式感", "美感敏銳", "細膩浪漫", "光影收藏家"],
        innerEssence:
          "你很擅長在看似平淡的日子裡，看見光影、氣味、文字與情緒的微光。對你來說，生活不是只有趕路，而是「此刻的感受值不值得被記住」。",
        throughOthersEyes:
          "有品味、有溫度、很懂得挑禮物或營造氣氛，常常能把平凡的一天變得很有故事感。",
        prescription:
          "替自己留一點沒有 KPI 的生活片刻——拍下喜歡的天空、寫幾行心情、把喜歡的東西擺在眼前，你的細膩本身就是一種魔法。",
        soulmateTitle: "裝著星光的音樂盒",
        clashTitle: "永不熄滅的壁爐火種",
      },
      moonlight_hourglass: {
        key: "moonlight_hourglass",
        title: "封印月光的琉璃沙漏",
        subtitle: "給連難過都很有電影感、擅長自我消化的深夜詩人",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797305356/%E7%8E%BB%E7%92%83%E7%A0%82%E9%9C%B2.png",
        keywords: ["深夜詩人", "情緒慢半拍", "自帶濾鏡", "溫柔消化"],
        innerEssence:
          "你的感受比別人深一層，當下發生什麼事往往不會立刻爆炸，而是等夜深人靜才慢慢倒進沙漏裡整理。這份琉璃沙漏收著微涼的月光，把你的敏感變成了獨一無二的洞察力。",
        throughOthersEyes:
          "安靜卻很有存在感，說話常帶點意想不到的畫面感；朋友難過時很愛找你聊，因為你不會急著講大道理。",
        prescription:
          "不用把所有情緒都熬成詩再交出去，這個聖誕節試著把一件還沒想清楚的小煩惱直接說給信任的人聽，會輕鬆很多。",
        soulmateTitle: "會自動改道的黃銅羅盤",
        clashTitle: "寫滿悄悄話的熱可可馬克杯",
      },
      brass_compass: {
        key: "brass_compass",
        title: "會自動改道的黃銅羅盤",
        subtitle: "給一邊喊著好麻煩、一邊已經訂好車票的衝動派",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797305348/%E7%BE%85%E7%9B%A4.png",
        keywords: ["反差行動力", "說走就走", "熱血靈魂", "直覺導航"],
        innerEssence:
          "你嘴上偶爾會抱怨累、說這次想躺平，但只要心裡那股火被點燃，指針就會立刻轉向最有趣的那條路。你相信先出發再邊走邊修，比坐在原地沙盤推演更痛快。",
        throughOthersEyes:
          "超有生命力的氣氛製造機，大家還在群組投票去哪裡時，你通常已經把路線跟口袋名單都丟出來了。",
        prescription:
          "衝刺之餘記得替自己設一個「強制停靠站」，在年底前挑半天完全不排行程，讓指針也跟著放個假。",
        soulmateTitle: "封印月光的琉璃沙漏",
        clashTitle: "沒有署名的午夜空白卷軸",
      },
      cocoa_mug: {
        key: "cocoa_mug",
        title: "寫滿悄悄話的熱可可馬克杯",
        subtitle: "給自己也很累、卻還是忍不住幫朋友留一盞燈的暖心擔當",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797305417/%E7%86%B1%E5%8F%AF%E5%8F%AF.png",
        keywords: ["暖心擔當", "默默記小事", "嘴硬心軟", "安全感來源"],
        innerEssence:
          "你表達關心的方式很實際，可能不會說太肉麻的話，但會記得誰不吃香菜、誰最近加班到很晚。就算自己電量只剩兩格，還是習慣先把熱度分給身邊在意的人。",
        throughOthersEyes:
          "待在你身邊莫名有種踏實感，像冬天回家桌上剛好放著一杯溫熱飲料，不需要解釋太多就能被懂。",
        prescription:
          "杯子要先裝滿自己才能倒給別人，這個冬天把第一杯最濃的熱可可留給自己，順便大方收下別人的好意。",
        soulmateTitle: "沒有署名的午夜空白卷軸",
        clashTitle: "封印月光的琉璃沙漏",
      },
      blank_scroll: {
        key: "blank_scroll",
        title: "沒有署名的午夜空白卷軸",
        subtitle: "給什麼都能接住、連聖誕老人都猜不透的神秘變色龍",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797305344/%E7%A9%BA%E7%99%BD%E7%B4%99.png",
        keywords: ["隱藏結局", "自由切換", "通透觀察者", "不被定義"],
        innerEssence:
          "你沒有被單一標籤框住，該溫柔時能傾聽、該衝刺時能扛事，獨處時也能把日子過得很有味道。這份空白卷軸不是什麼都沒有，而是代表你正站在可以自由寫下新劇本的位置。",
        throughOthersEyes:
          "好相處卻又帶點捉摸不透的魅力，不同圈子的朋友對你的形容常常完全不一樣，但大家都覺得跟你聊得來。",
        prescription:
          "既然抽到了連秘境都沒署名的隱藏卷軸，聖誕夜就親手寫下一個只屬於明年的任性願望，不用管它合不合理。",
        soulmateTitle: "寫滿悄悄話的熱可可馬克杯",
        clashTitle: "會自動改道的黃銅羅盤",
      },
    },
    stats: {
      views: 0,
      completions: 0,
      sharesThreads: 0,
      sharesDownload: 0,
      sponsorClicks: 0,
    },
  },
  {
    slug: "forbidden-grimoire",
    title: "朋友眼中的魔法禁書：你表面上 vs. 熟了之後的反差設定",
    subtitle: "翻開秘境書架上的古老書冊，看看你在他人心中的真實樣貌與隱藏篇章",
    category: "性格解碼",
    estimatedMinutes: 2,
    coverImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797051443/bookper.webp",
    isFeatured: false,
    status: "published",
    createdAt: 1765382400000,
    questions: [
      {
        id: "fg1",
        text: "在《靈魂占卜室》的秘境書架深處，你看見一本散發微光的魔法禁書，它的封面材質是？",
        options: [
          {
            id: "fg1a",
            label: "冰涼光滑的深銀色皮革，書角包著細緻星紋",
            scores: { silver_moon_log: 3, alchemy_index: 1 },
          },
          {
            id: "fg1b",
            label: "厚重沉穩的暗褐牛皮，壓印著精密的星盤與刻度",
            scores: { alchemy_index: 3, silver_moon_log: 1 },
          },
          {
            id: "fg1c",
            label: "帶著夜露微光與淡雅花香的柔霧布面書衣",
            scores: { nocturne_poems: 3, prank_scroll: 1 },
          },
          {
            id: "fg1d",
            label: "邊緣微微捲曲、貼滿彩色小標籤與塗鴉的活頁卷軸",
            scores: { prank_scroll: 3, nocturne_poems: 1 },
          },
        ],
      },
      {
        id: "fg2",
        text: "剛和你認識沒多久的人，最容易對你產生哪一種第一印象？",
        options: [
          {
            id: "fg2a",
            label: "「這個人看起來很有距離感，是不是不太好聊？」",
            scores: { silver_moon_log: 3 },
          },
          {
            id: "fg2b",
            label: "「這個人好靠譜、做事一定很有計畫吧！」",
            scores: { alchemy_index: 3 },
          },
          {
            id: "fg2c",
            label: "「這個人好溫柔、好懂傾聽，讓人覺得很安心。」",
            scores: { nocturne_poems: 3 },
          },
          {
            id: "fg2d",
            label: "「這個人好幽默、好放得開，相處起來很輕鬆。」",
            scores: { prank_scroll: 3 },
          },
        ],
      },
      {
        id: "fg3",
        text: "當朋友和你熟到一定程度，他們最常驚訝於你哪一面？",
        options: [
          {
            id: "fg3a",
            label: "原來你觀察力這麼細，很多小細節你都看在眼裡卻不說破",
            scores: { silver_moon_log: 3, nocturne_poems: 1 },
          },
          {
            id: "fg3b",
            label: "原來你對某些冷門或熱愛的事物，會有超乎想像的執著與研究魂",
            scores: { alchemy_index: 3, silver_moon_log: 1 },
          },
          {
            id: "fg3c",
            label: "原來你內心戲這麼豐富，也很需要被好好理解與陪伴",
            scores: { nocturne_poems: 3, silver_moon_log: 1 },
          },
          {
            id: "fg3d",
            label: "原來你正經八百的時候，也能冷不防丟出超好笑的吐槽或點子",
            scores: { prank_scroll: 3, alchemy_index: 1 },
          },
        ],
      },
      {
        id: "fg4",
        text: "如果把朋友群組比喻成一場冒險，你通常是哪一頁的內容？",
        options: [
          {
            id: "fg4a",
            label: "默默記下所有線索與盲點的「暗線情報頁」",
            scores: { silver_moon_log: 3 },
          },
          {
            id: "fg4b",
            label: "負責盤點資源、釐清規則與風險的「核心指南頁」",
            scores: { alchemy_index: 3 },
          },
          {
            id: "fg4c",
            label: "接住大家情緒、把氣氛調得剛好的「暖心篇章」",
            scores: { nocturne_poems: 3 },
          },
          {
            id: "fg4d",
            label: "突然拋出新玩法、打破僵局的「驚喜彩蛋頁」",
            scores: { prank_scroll: 3 },
          },
        ],
      },
      {
        id: "fg5",
        text: "這本禁書的最後一頁「隱藏附錄」寫著什麼？",
        options: [
          {
            id: "fg5a",
            label: "「別看我平常安靜，心裡其實已經把劇本跑完三遍了。」",
            scores: { silver_moon_log: 3 },
          },
          {
            id: "fg5b",
            label: "「我不是沒想法，只是在等時機成熟再一次出手。」",
            scores: { alchemy_index: 3 },
          },
          {
            id: "fg5c",
            label: "「我把最柔軟的那一頁，只留給真正懂我的人翻閱。」",
            scores: { nocturne_poems: 3 },
          },
          {
            id: "fg5d",
            label: "「人生不需要太死板，偶爾歪樓才是最好玩的開始。」",
            scores: { prank_scroll: 3 },
          },
        ],
      },
    ],
    results: {
      silver_moon_log: {
        key: "silver_moon_log",
        title: "《銀月觀察手札》",
        subtitle: "封面冷靜克制，內頁卻寫滿清醒洞察與神吐槽",
        keywords: ["反差感十足", "清醒觀察家", "慢熱真誠", "內心戲滿分"],
        innerEssence:
          "你習慣先看清局勢再開口，對人際互動與氛圍變化有著極高的敏銳度。外人看你似乎波瀾不驚，其實你的腦海裡早就把許多細節默默記下並分析完畢。",
        throughOthersEyes:
          "剛開始可能會覺得你有點酷、有點難猜，但熟了之後會發現你其實很幽默、很重義氣，而且看事情常常一針見血。",
        prescription:
          "不用擔心自己太安靜或太慢熱，你的沈穩本身就是一種稀缺的質感；挑一兩個真正懂你的朋友，放心展現你的真實想法吧。",
        soulmateTitle: "《夜花漫遊詩集》",
        clashTitle: "《混亂惡作劇羊皮卷》",
      },
      alchemy_index: {
        key: "alchemy_index",
        title: "《古堡煉金索引》",
        subtitle: "看似沉穩有條理，其實藏著神祕寶藏與熱血靈魂",
        keywords: ["低調實力派", "深度專注", "可靠後盾", "隱藏寶藏"],
        innerEssence:
          "你喜歡把複雜的事物理出脈絡，一旦遇到感興趣的主題或想守護的目標，就會展現驚人的專注力與耐力。你不隨波逐流，更相信自己親手累積的底氣。",
        throughOthersEyes:
          "大家很喜歡在遇到難題或需要建議時找你，因為你給人的感覺踏實、理性又靠譜；熟了之後還會發現你藏著不少讓人驚喜的冷知識或私房愛好。",
        prescription:
          "在扛起責任與照顧別人的同時，也別忘了替自己留一點沒有目的的探索時間，讓靈感在放鬆時自然發酵。",
        soulmateTitle: "《混亂惡作劇羊皮卷》",
        clashTitle: "《夜花漫遊詩集》",
      },
      nocturne_poems: {
        key: "nocturne_poems",
        title: "《夜花漫遊詩集》",
        subtitle: "溫柔細膩的筆觸，字裡行間都是故事與共鳴",
        keywords: ["高共情力", "浪漫故事感", "溫柔鋒芒", "靈魂共鳴"],
        innerEssence:
          "你對情緒、語氣與生活細節有著詩人般的感受力，很容易理解別人的處境與心情。你的溫柔不是軟弱，而是一種能讓人卸下防備的包容力量。",
        throughOthersEyes:
          "你是大家很願意傾訴心事的對象，相處起來溫暖舒服；熟了之後會知道你其實很有自己的原則與審美，並不是誰都能隨便糊弄的。",
        prescription:
          "當你吸收太多別人的情緒時，記得替自己關上門、泡杯熱飲或寫寫字，把屬於自己的能量重新收回來。",
        soulmateTitle: "《銀月觀察手札》",
        clashTitle: "《古堡煉金索引》",
      },
      prank_scroll: {
        key: "prank_scroll",
        title: "《混亂惡作劇羊皮卷》",
        subtitle: "表面自在隨性，關鍵時刻總能丟出驚喜與火花",
        keywords: ["靈感奇兵", "打破無聊", "自由率性", "笑點擔當"],
        innerEssence:
          "你不喜歡被僵化的規則綁住，靈魂裡住著一位喜歡探索新玩法的冒險者。你的思維跳躍、反應快，總能從意想不到的角度切入問題。",
        throughOthersEyes:
          "和你在一起很少覺得沉悶，你常能帶動氣氛、提出新鮮點子；熟了之後會發現你其實很講義氣，而且在關鍵時刻比誰都認真。",
        prescription:
          "保持你這份不受限的創造力與幽默感，但遇到重要決定時，不妨多給自己一點緩衝時間，讓好點子穩穩落地。",
        soulmateTitle: "《古堡煉金索引》",
        clashTitle: "《銀月觀察手札》",
      },
    },
    stats: {
      views: 0,
      completions: 0,
      sharesThreads: 0,
      sharesDownload: 0,
      sponsorClicks: 0,
    },
  },
  {
    slug: "soul-sanctuary",
    title: "靈魂能量充電站：當你社交電量歸零時，需要哪座秘境避難所？",
    subtitle: "在夜空與花海交織的秘境裡，找出最適合你此刻喘息與回血的棲息地",
    category: "熱門占卜",
    estimatedMinutes: 2,
    coverImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797051481/place.webp",
    isFeatured: false,
    status: "published",
    createdAt: 1765296000000,
    questions: [
      {
        id: "ss1",
        text: "當你的能量快耗盡時，最常出現哪一種狀態？",
        options: [
          {
            id: "ss1a",
            label: "變得不想回訊息、只想躲進安靜角落一個人待著",
            scores: { firefly_treehouse: 3 },
          },
          {
            id: "ss1b",
            label: "腦袋有點昏沉，想喝點暖呼呼的東西、聽點輕柔的聲音",
            scores: { midnight_teahouse: 3 },
          },
          {
            id: "ss1c",
            label: "覺得空氣悶悶的、思緒卡住，很想出門走走或吹吹風",
            scores: { starlit_cliff: 3 },
          },
          {
            id: "ss1d",
            label: "節奏變得很慢，對吵雜或急促的步調特別敏感",
            scores: { moss_courtyard: 3 },
          },
        ],
      },
      {
        id: "ss2",
        text: "走進秘境避難所時，你希望耳邊傳來哪一種聲音？",
        options: [
          {
            id: "ss2a",
            label: "幾乎安靜到只聽見自己的呼吸與微風輕拂樹葉",
            scores: { firefly_treehouse: 3 },
          },
          {
            id: "ss2b",
            label: "輕柔的音樂聲、杯盤輕碰的聲響與低語",
            scores: { midnight_teahouse: 3 },
          },
          {
            id: "ss2c",
            label: "遠方海浪或夜風吹過山谷的遼闊聲響",
            scores: { starlit_cliff: 3 },
          },
          {
            id: "ss2d",
            label: "細雨滴落葉片、泉水潺潺流過的自然聲景",
            scores: { moss_courtyard: 3 },
          },
        ],
      },
      {
        id: "ss3",
        text: "如果只能帶一樣東西進到這座秘境避難所，你會帶？",
        options: [
          {
            id: "ss3a",
            label: "一盞會散發柔和微光的夜燈或小蠟燭",
            scores: { firefly_treehouse: 3, midnight_teahouse: 1 },
          },
          {
            id: "ss3b",
            label: "一壺剛沖好的熱茶、熱可可或暖湯",
            scores: { midnight_teahouse: 3, moss_courtyard: 1 },
          },
          {
            id: "ss3c",
            label: "一件保暖的外套與一張可以躺下來看天的毯子",
            scores: { starlit_cliff: 3 },
          },
          {
            id: "ss3d",
            label: "一本可以隨手畫畫、寫字或發呆的空白手札",
            scores: { moss_courtyard: 3, firefly_treehouse: 1 },
          },
        ],
      },
      {
        id: "ss4",
        text: "疲憊的時候，看到朋友傳來的訊息或週末邀約，你心裡最真實的想法是？",
        options: [
          {
            id: "ss4a",
            label: "「晚一點再回吧，現在真的需要完全放空。」",
            scores: { firefly_treehouse: 3 },
          },
          {
            id: "ss4b",
            label: "「如果不用社交面具、安靜待在一起倒是可以。」",
            scores: { midnight_teahouse: 3 },
          },
          {
            id: "ss4c",
            label: "「如果是一起去風景開闊的地方走走，好像不錯。」",
            scores: { starlit_cliff: 3 },
          },
          {
            id: "ss4d",
            label: "「先讓我慢慢喘口氣，不想趕行程也不想被打擾。」",
            scores: { moss_courtyard: 3 },
          },
        ],
      },
      {
        id: "ss5",
        text: "當靈魂能量慢慢回升，你覺得自己會先回到什麼狀態？",
        options: [
          {
            id: "ss5a",
            label: "眼神重新亮起來，找回內在的平靜與定力",
            scores: { firefly_treehouse: 2, moss_courtyard: 2 },
          },
          {
            id: "ss5b",
            label: "心情變柔和，開始想和喜歡的人聊聊天",
            scores: { midnight_teahouse: 3 },
          },
          {
            id: "ss5c",
            label: "胸口像是鬆開了一大截，對接下來的計畫又有動力",
            scores: { starlit_cliff: 3 },
          },
          {
            id: "ss5d",
            label: "重新感受到生活裡細微的美好與節奏",
            scores: { moss_courtyard: 3 },
          },
        ],
      },
    ],
    results: {
      firefly_treehouse: {
        key: "firefly_treehouse",
        title: "螢火蟲夜花樹屋",
        subtitle: "徹底抽離喧囂的靜謐高處，只留微光與自己",
        keywords: ["深度獨處", "安靜回血", "高敏感充電", "夜光守護"],
        innerEssence:
          "你的充電方式非常純粹，需要透過「不被打擾的獨處」來整理思緒與情緒。越是在人群中付出心力，越需要一處完全屬於自己的安靜空間。",
        throughOthersEyes:
          "大家知道你不是冷漠，只是偶爾需要關機休息；當你充飽電回到大家身邊時，狀態往往特別溫柔穩定。",
        prescription:
          "累的時候放心把通知靜音，給自己一段沒有人要求你回應的時光，哪怕只是發呆看窗外也在回血。",
        soulmateTitle: "苔蘚秘境玻璃屋",
        clashTitle: "星海懸崖觀星台",
      },
      midnight_teahouse: {
        key: "midnight_teahouse",
        title: "午夜暖燈喫茶屋",
        subtitle: "一杯熱飲與一盞暖燈，剛剛好不給壓力的陪伴",
        keywords: ["溫暖陪伴", "低壓社交", "微光治癒", "慢聊時刻"],
        innerEssence:
          "你不是完全討厭人群，而是討厭「勉強應酬」與「沒有溫度的寒暄」。在有暖光、有熱飲、且不用刻意表現的氛圍裡，你的心才能真正放鬆。",
        throughOthersEyes:
          "你是很適合一起窩著聊天、分享生活瑣事的夥伴，總能把緊繃的氣氛變得柔和。",
        prescription:
          "挑一個讓你覺得舒服的角落或一杯熱飲，只和真正讓你自在的人相處，不需要為了合群而硬撐。",
        soulmateTitle: "星海懸崖觀星台",
        clashTitle: "螢火蟲夜花樹屋",
      },
      starlit_cliff: {
        key: "starlit_cliff",
        title: "星海懸崖觀星台",
        subtitle: "迎著夜風與星光，把糾結的念頭放進開闊的天地",
        keywords: ["轉換視角", "吹風放空", "遼闊呼吸", "重啟能量"],
        innerEssence:
          "當你感到卡關或疲憊時，待在狹窄或重複的環境裡只會讓思緒打結。你需要換個空間、拉開視野，讓大自然的開闊感幫你把小事看淡。",
        throughOthersEyes:
          "你很有冒險與走出去的能量，常能帶大家看見不一樣的風景與想法。",
        prescription:
          "感到悶的時候就出門走走、看看天空或夜景，讓風吹散腦中的雜音，視野一開闊，答案往往就浮現了。",
        soulmateTitle: "午夜暖燈喫茶屋",
        clashTitle: "螢火蟲夜花樹屋",
      },
      moss_courtyard: {
        key: "moss_courtyard",
        title: "苔蘚秘境玻璃屋",
        subtitle: "被綠意與花海環繞的慢步調，喚醒五感與生活節奏",
        keywords: ["慢活療癒", "自然呼吸", "五感回溫", "溫和步調"],
        innerEssence:
          "你對生活節奏與環境氛圍很敏銳，當日子過得太快、太機械化時，你的靈魂會渴望回到自然與慢步調裡找回平衡。",
        throughOthersEyes:
          "你很有生活溫度與審美感，總能讓人慢下腳步、注意到平常忽略的美好。",
        prescription:
          "今天把步調放慢半拍，感受一杯茶的溫度、一片葉子的紋理或一段喜歡的旋律，讓自己回到舒服的節奏裡。",
        soulmateTitle: "螢火蟲夜花樹屋",
        clashTitle: "午夜暖燈喫茶屋",
      },
    },
    stats: {
      views: 0,
      completions: 0,
      sharesThreads: 0,
      sharesDownload: 0,
      sponsorClicks: 0,
    },
  },
];

export function calculateQuizResult(
  quiz: QuizDoc,
  selectedOptionIds: string[]
): QuizResultItem {
  const tally: Record<string, number> = {};

  for (const q of quiz.questions) {
    const picked = q.options.find((opt) => selectedOptionIds.includes(opt.id));
    if (!picked) continue;
    for (const [resultKey, pts] of Object.entries(picked.scores || {})) {
      tally[resultKey] = (tally[resultKey] || 0) + pts;
    }
  }

  const resultEntries = Object.values(quiz.results || {});
  if (!resultEntries.length) {
    return {
      key: "default",
      title: "秘境旅人",
      keywords: ["探索者"],
      innerEssence: "你擁有獨特的靈魂節奏，正在走出一條屬於自己的路。",
      throughOthersEyes: "真誠且充滿好奇心。",
      prescription: "保持對世界的好奇，好事正在靠近。",
      soulmateTitle: "星光旅伴",
      clashTitle: "迷霧行者",
    };
  }

  let bestKey = resultEntries[0].key;
  let bestScore = -Infinity;

  for (const res of resultEntries) {
    const s = tally[res.key] ?? 0;
    if (s > bestScore) {
      bestScore = s;
      bestKey = res.key;
    }
  }

  return quiz.results[bestKey] || resultEntries[0];
}
