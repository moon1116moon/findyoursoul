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
    title: "靈魂煉金術：調配你的表裡反差魔藥",
    subtitle: "走進午夜煉金工坊，萃取出連熟人都未必看穿的雙層靈魂配方",
    category: "性格解碼",
    estimatedMinutes: 3,
    coverImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797412405/Gemini_Generated_Image_16bef9b025cc11f2.jpg",
    isFeatured: true,
    status: "published",
    createdAt: 1765468800000,
    questions: [
      {
        id: "sa1",
        text: "第 1 卷｜推開煉金工坊的門：深夜微雨中，你推開《靈魂占卜室》深處的煉金工坊木門，長桌上擺著四只正在發光的玻璃量杯，你會先靠近哪一只？",
        hint: "憑直覺選擇最吸引你目光的煉金器皿",
        options: [
          {
            id: "sa1a",
            label: "貼著工整手寫標籤、刻度精準到毫釐的透明量杯",
            scores: { cedar_amber: 3 },
          },
          {
            id: "sa1b",
            label: "冒著細密金色氣泡、像派對香檳一樣輕快跳動的寬口杯",
            scores: { champagne_moon: 3 },
          },
          {
            id: "sa1c",
            label: "液體會隨著視線變換星雲色澤、沒有蓋子的奇異燒瓶",
            scores: { stardust_mint: 3 },
          },
          {
            id: "sa1d",
            label: "靜靜躺在角落絨布上、封著暗紅蠟印的深色小藥瓶",
            scores: { peach_obsidian: 3 },
          },
        ],
      },
      {
        id: "sa2",
        text: "第 2 卷｜投入第一味基底原料：煉金爐火光微亮，你準備投入第一味基底原料，直覺告訴你該選哪一樣？",
        options: [
          {
            id: "sa2a",
            label: "烘烤得恰到好處的雪松木屑與海鹽結晶——踏實、穩定、不會出錯",
            scores: { cedar_amber: 2, peach_obsidian: 1 },
          },
          {
            id: "sa2b",
            label: "剛摘下還帶著露水的白桃與洋甘菊花瓣——溫柔、細膩、有記憶溫度",
            scores: { peach_obsidian: 2, champagne_moon: 1 },
          },
          {
            id: "sa2c",
            label: "一把在瓶中劈啪作響的星塵跳跳糖與薄荷葉——充滿未知變數才好玩",
            scores: { stardust_mint: 3 },
          },
          {
            id: "sa2d",
            label: "陳年伯爵茶葉與曬乾的銀杏葉——看似平淡，熬煮後卻層次極深",
            scores: { cedar_amber: 1, stardust_mint: 2 },
          },
        ],
      },
      {
        id: "sa3",
        text: "第 3 卷｜隔壁煉金師突然敲響玻璃門：當你正全神貫注調配藥液時，隔壁工坊的煉金師突然敲響你的窗戶，邀請你一起參加午夜長廊的試飲會，你的第一反應是？",
        options: [
          {
            id: "sa3a",
            label: "先確認手邊這爐藥液還剩幾分鐘完成、去一趟會不會耽誤明早的計畫",
            scores: { cedar_amber: 3 },
          },
          {
            id: "sa3b",
            label: "立刻笑著推開窗戶跟對方打趣幾句，順手帶上一瓶剛調好的飲品過去炒熱氣氛",
            scores: { champagne_moon: 3 },
          },
          {
            id: "sa3c",
            label: "「好啊，反正這爐先放著慢慢熬！」毫不猶豫披上斗篷就跟著去湊熱鬧",
            scores: { stardust_mint: 3 },
          },
          {
            id: "sa3d",
            label: "禮貌地隔著玻璃微笑婉拒，拉上天鵝絨窗簾，只想獨自守著安靜的爐火",
            scores: { peach_obsidian: 3 },
          },
        ],
      },
      {
        id: "sa4",
        text: "第 4 卷｜學徒捧著一瓶變色的失敗藥水向你求助：一位年輕學徒慌張地捧著一瓶正在冒黑煙的失敗藥水向你求助，你腦中第一個啟動的反應是？",
        options: [
          {
            id: "sa4a",
            label: "冷靜接過配方單，逐行幫他找出是哪一步的比例或火候出了錯",
            scores: { cedar_amber: 3 },
          },
          {
            id: "sa4b",
            label: "先拍拍他的肩膀陪他一起嘆氣，用誇張的玩笑話逗笑他、幫他緩解緊張",
            scores: { champagne_moon: 3 },
          },
          {
            id: "sa4c",
            label: "眼睛一亮：「雖然跟原本配方不同，但加點星塵說不定能變成全新的魔法藥水！」",
            scores: { stardust_mint: 3 },
          },
          {
            id: "sa4d",
            label: "安靜聽他把委屈說完，遞給他一塊溫熱毛巾，用一句最懂他挫敗感的話接住他",
            scores: { peach_obsidian: 3 },
          },
        ],
      },
      {
        id: "sa5",
        text: "第 5 卷｜突如其來的雷雨打亂了採集計畫：原本打算趁著午夜月圓去花園採集新鮮露水，窗外卻突然下起傾盆雷雨，你會怎麼調整今晚的煉金進度？",
        options: [
          {
            id: "sa5a",
            label: "立刻打開備用藥材櫃，從容啟動早已準備好的室內替代配方",
            scores: { cedar_amber: 2, champagne_moon: 1 },
          },
          {
            id: "sa5b",
            label: "「太好了，不用出門吹冷風！」乾脆熄掉一半爐火，聽著雨聲享受沒有打擾的夜晚",
            scores: { peach_obsidian: 2, cedar_amber: 1 },
          },
          {
            id: "sa5c",
            label: "披上防雨斗篷衝進雨中，覺得被雷雨洗過的夜空說不定能採到更罕見的原料",
            scores: { stardust_mint: 2, peach_obsidian: 1 },
          },
          {
            id: "sa5d",
            label: "點亮工坊裡所有的暖黃提燈，把其他被雨困住的旅人叫進來一起圍爐聊天",
            scores: { champagne_moon: 2, stardust_mint: 1 },
          },
        ],
      },
      {
        id: "sa6",
        text: "第 6 卷｜坩堝浮現出的「表裡倒影」：藥液開始沸騰，光滑的銅製坩堝表面映出一行只有你自己看得見的「靈魂密語」，上面寫著？",
        options: [
          {
            id: "sa6a",
            label: "「外表冷靜精準像座鐘塔，一旦遇到真正珍視的人事物卻會瞬間變得笨拙心軟。」",
            scores: { cedar_amber: 2, peach_obsidian: 2 },
          },
          {
            id: "sa6b",
            label: "「嘴上說著隨便調調就好，心裡其實早已把每一滴藥液的後路與比例算得清清楚楚。」",
            scores: { cedar_amber: 2, champagne_moon: 2 },
          },
          {
            id: "sa6c",
            label: "「在長廊裡總能把每個人逗笑，回到工坊關上門後卻會一個人靜音發呆好久。」",
            scores: { champagne_moon: 2, peach_obsidian: 2 },
          },
          {
            id: "sa6d",
            label: "「看起來隨和好說話、沒什麼脾氣，一旦有人越過結界底線會直接安靜消失。」",
            scores: { stardust_mint: 2, peach_obsidian: 2 },
          },
        ],
      },
      {
        id: "sa7",
        text: "第 7 卷｜等待藥液靜置沉澱的深夜時刻：爐火轉為微弱的餘燼，魔藥需要靜置一個小時才能分層，這段安靜的空檔你最常在腦海裡想些什麼？",
        options: [
          {
            id: "sa7a",
            label: "反覆回想剛才在長廊說過的某句話，擔心自己有沒有不小心冷落或誤傷了誰",
            scores: { peach_obsidian: 2, champagne_moon: 1 },
          },
          {
            id: "sa7b",
            label: "凝視著藥液裡緩慢旋轉的星光，在心裡悄悄推演未來半年、一年後的理想畫面",
            scores: { cedar_amber: 1, peach_obsidian: 2 },
          },
          {
            id: "sa7c",
            label: "腦洞大開，已經在構思下一瓶要加入什麼瘋狂原料的全新實驗",
            scores: { stardust_mint: 3 },
          },
          {
            id: "sa7d",
            label: "順手把剛才用過的量杯全部洗淨歸位，並把明天的煉金步驟在筆記本上排順",
            scores: { cedar_amber: 3 },
          },
        ],
      },
      {
        id: "sa8",
        text: "第 8 卷｜滴入最後一滴靈魂催化劑：晨曦微光即將穿透彩繪玻璃窗，你為這瓶魔藥滴入最後一滴催化劑，希望瓶底沉澱的微光帶給你什麼祝福？",
        options: [
          {
            id: "sa8a",
            label: "「允許自己偶爾不當那個最靠譜的大人，卸下盔甲好好被照顧一次。」",
            scores: { cedar_amber: 2, peach_obsidian: 2 },
          },
          {
            id: "sa8b",
            label: "「把分給全世界的快樂與溫度，留一半給深夜安靜下來的自己。」",
            scores: { champagne_moon: 3 },
          },
          {
            id: "sa8c",
            label: "「永遠保有對未知的好奇與自由，不被任何標籤或框架困住。」",
            scores: { stardust_mint: 3 },
          },
          {
            id: "sa8d",
            label: "「願這份藏在結界裡的溫柔，都能遇到真正懂它、珍惜它的同頻靈魂。」",
            scores: { peach_obsidian: 3 },
          },
        ],
      },
    ],
    results: {
      cedar_amber: {
        key: "cedar_amber",
        title: "冰霜雪松與暖琥珀凝露",
        subtitle: "給上層冷冽理智、瓶底卻凝結著一顆溫熱軟心的秩序派",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413452/%E5%86%B0%E9%9C%9C%E9%9B%AA%E6%9D%BE%E8%88%87%E6%9A%96%E7%90%A5%E7%8F%80%E5%87%9D%E9%9C%B2.png",
        keywords: ["外冷內熱", "嘴硬心軟", "隱形靠山", "細節控"],
        innerEssence:
          "你習慣用邏輯與條理替自己築起一層清冷的「冰霜雪松」保護色，遇到混亂總能第一個冷靜拆解。但其實你的瓶底沉澱著極度濃郁的「暖琥珀」——你比誰都重感情，只是不習慣把脆弱攤在陽光下，總是默默用行動護著在乎的人。",
        throughOthersEyes:
          "可靠、高效、自帶令人安心的氣場，像隨時能解決問題的定海神針；只有極少數親近的人見過你私底下呆萌、愛撒嬌或為小事心軟的一面。",
        prescription:
          "今晚暫時把腦袋裡的待辦清單鎖進抽屜，點一盞暖黃小燈、替自己泡杯熱飲或聞一縷沉穩的木質香氣，允許自己當一個不需要負責的大人。",
        soulmateTitle: "無色氣泡水與銀杏葉萃取",
        clashTitle: "白桃蜜露與黑曜石結界液",
      },
      champagne_moon: {
        key: "champagne_moon",
        title: "氣泡香檳與靜謐月光水",
        subtitle: "給白天在人群裡冒泡發光、深夜秒變靜音模式的反差派",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413452/%E6%B0%A3%E6%B3%A1%E9%A6%99%E6%AA%B3%E8%88%87%E9%9D%9C%E8%AC%90%E6%9C%88%E5%85%89%E6%B0%B4.png",
        keywords: ["社交變色龍", "深夜斷電", "氣氛擔當", "高敏共鳴"],
        innerEssence:
          "你擁有極高的情緒雷達，在社交場合就像一杯輕快跳動的「氣泡香檳」，總能精準接住每個人的梗、不讓任何人感到尷尬。但這份體貼其實很耗電，一旦回到獨處房間，你就會立刻沉澱成一池安靜的「月光水」，連訊息都懶得回。",
        throughOthersEyes:
          "幽默、好聊、有你在的聚會絕對不會冷場；大家常誤以為你是停不下來的外向派，卻不知道你其實極度需要獨處靜音來重新充電。",
        prescription:
          "社交電量見底時就大方開啟「勿擾模式」吧，找一個柔軟的角落窩著、聽首慢歌或敷片保濕面膜，把能量留給真正讓你感到自在的靈魂。",
        soulmateTitle: "白桃蜜露與黑曜石結界液",
        clashTitle: "無色氣泡水與銀杏葉萃取",
      },
      stardust_mint: {
        key: "stardust_mint",
        title: "跳跳糖與星塵薄荷酊劑",
        subtitle: "給看似不按牌理出牌、瓶底卻守著固執原則的自由派",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413455/%E8%B7%B3%E8%B7%B3%E7%B3%96%E8%88%87%E6%98%9F%E5%A1%B5%E8%96%84%E8%8D%B7%E9%85%8A%E5%8A%91.png",
        keywords: ["腦洞探險家", "外柔內剛", "原則底線", "直覺導航"],
        innerEssence:
          "你討厭一成不變的死板框架，腦袋裡隨時像灑了「跳跳糖與薄荷」般冒出各種奇思妙想，對許多小事都能笑笑帶過。然而在看似隨性灑脫的表面下，你的瓶底凝結著一顆堅硬的星辰——對真誠與自由有著極高標準，一旦踩到底線誰也留不住你。",
        throughOthersEyes:
          "有趣、有靈氣、總能帶出意想不到的新點子，跟你相處完全沒有壓力；但熟悉你的人都知道，你心裡其實有一套別人猜不透的神秘時區。",
        prescription:
          "別為了迎合別人的步調而調慢自己的靈感，挑一個午後換條路散步、逛逛選物店或帶走一抹清新的柑橘草本氣息，跟著直覺走就對了。",
        soulmateTitle: "冷萃伯爵茶與乾燥玫瑰露",
        clashTitle: "焦糖海鹽與洋甘菊安神劑",
      },
      peach_obsidian: {
        key: "peach_obsidian",
        title: "白桃蜜露與黑曜石結界液",
        subtitle: "給表面溫柔好親近、內心卻設下隱形防護罩的共感者",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413461/%E7%99%BD%E6%A1%83%E8%9C%9C%E9%9C%B2%E8%88%87%E9%BB%91%E6%9B%9C%E7%9F%B3%E7%B5%90%E7%95%8C%E6%B6%B2.png",
        keywords: ["溫柔結界", "超級樹洞", "慢熟防備", "細膩共感"],
        innerEssence:
          "你給人的第一印象像清甜的「白桃蜜露」，溫柔、真誠、總能第一時間察覺別人的低落。正因為太容易吸收外界情緒，你在瓶底放了一顆「黑曜石」替自己築起隱形結界——對誰都很友善，卻只讓極少數真正同頻的靈魂走進心房。",
        throughOthersEyes:
          "溫柔、有氣質、是大家遇到心事時第一個想找的避風港；但偶爾會覺得你身上帶著一層淡淡的神秘距離感，讓人既想靠近又怕打擾。",
        prescription:
          "替別人守住秘密的同時，也別忘了替自己清理情緒灰塵，用一場熱水澡、一首純音樂或一抹帶點甜意的花果香，溫柔地安撫緊繃的神經。",
        soulmateTitle: "氣泡香檳與靜謐月光水",
        clashTitle: "冰霜雪松與暖琥珀凝露",
      },
      earl_grey_rose: {
        key: "earl_grey_rose",
        title: "冷萃伯爵茶與乾燥玫瑰露",
        subtitle: "給理智線永遠在線、卻偷偷收藏每一份心動的浪漫怪癖派",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413461/%E5%86%B7%E8%90%83%E4%BC%AF%E7%88%B5%E8%8C%B6%E8%88%87%E4%B9%BE%E7%87%A5%E7%8E%AB%E7%91%B0%E9%9C%B2.png",
        keywords: ["理智浪漫", "儀式感控", "默默記小事", "高冷反差"],
        innerEssence:
          "你處理正事時像一杯清醒微苦的「冷萃伯爵茶」，邏輯清晰、看透局勢卻不輕易說破；但在沒人注意的瓶底，你其實浸泡著「乾燥玫瑰露」——會留著看過的電影票根、記得朋友半年前提過的喜好，把深沉的浪漫藏在不動聲色的細節裡。",
        throughOthersEyes:
          "看起來有點高冷、很有原則與洞察力，熟了才發現你根本是「嘴硬心軟天花板」，總在關鍵時刻送上最貼心的驚喜。",
        prescription:
          "別把所有的浪漫與細膩都只留給別人，今天也替自己挑選一件有質感的小物或一本好書，把這份儀式感正大光明地送給自己。",
        soulmateTitle: "跳跳糖與星塵薄荷酊劑",
        clashTitle: "會隨光線變色的彩虹萬用靈藥",
      },
      sparkling_ginkgo: {
        key: "sparkling_ginkgo",
        title: "無色氣泡水與銀杏葉萃取",
        subtitle: "給嘴上說著「隨便都好」、腦內早已演完三套劇本的軍師派",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413463/%E7%84%A1%E8%89%B2%E6%B0%A3%E6%B3%A1%E6%B0%B4%E8%88%87%E9%8A%80%E6%9D%8F%E8%91%89%E8%90%83%E5%8F%96.png",
        keywords: ["佛系細節控", "隱形軍師", "反差幽默", "冷靜旁觀"],
        innerEssence:
          "你在團體裡看起來像一杯透明無害的「無色氣泡水」，隨和、不愛強出頭、對許多規矩一笑了之；但瓶底的「銀杏葉萃取」其實正高速運轉，你早已把全場邏輯與最壞的備案拆解完畢，只是習慣用輕鬆幽默的方式化解緊張，不想讓別人有壓力。",
        throughOthersEyes:
          "又好笑又通透的神隊友，平時跟著大家一起吐槽，一旦遇到真正棘手的難題立刻切換成冷靜指揮官，反差感滿分。",
        prescription:
          "今天試著把大腦的「自動分析模式」關掉兩小時，不需要預測下一步會發生什麼，單純享受當下一口甜點或一杯手沖咖啡的純粹香氣。",
        soulmateTitle: "冰霜雪松與暖琥珀凝露",
        clashTitle: "氣泡香檳與靜謐月光水",
      },
      caramel_chamomile: {
        key: "caramel_chamomile",
        title: "焦糖海鹽與洋甘菊安神劑",
        subtitle: "給白天把甜美與穩定分給大家、半夜三點卻在內耗的守燈人",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413463/%E7%84%A6%E7%B3%96%E6%B5%B7%E9%B9%BD%E8%88%87%E6%B4%8B%E7%94%98%E8%8F%8A%E5%AE%89%E7%A5%9E%E5%8A%91.png",
        keywords: ["暖心內耗者", "深夜劇場", "嘴硬堅強", "細節記憶庫"],
        innerEssence:
          "你有一種不想讓身邊的人擔心的體貼，白天總是像「焦糖海鹽」般溫暖又靠譜，把最好的狀態與安全感分給大家。但一到夜深人靜，白天來不及消化的對話細節與腦內小劇場就會悄悄浮現，需要瓶底的「洋甘菊」替你慢慢安撫反芻的思緒。",
        throughOthersEyes:
          "細心、長情、記得所有人的重要日子，像一盞永遠為朋友亮著的夜燈；幾乎沒人猜得到你其實也有容易焦慮、需要被好好抱住的時刻。",
        prescription:
          "深夜的大腦最容易放大煩惱，睡前放下手機，點一縷舒緩的薰衣草或雪松氣息，告訴自己「今天已經做得很好了」，剩下的交給明天的太陽。",
        soulmateTitle: "會隨光線變色的彩虹萬用靈藥",
        clashTitle: "跳跳糖與星塵薄荷酊劑",
      },
      iridescent_elixir: {
        key: "iridescent_elixir",
        title: "會隨光線變色的彩虹萬用靈藥",
        subtitle: "給連煉金術都無法單一定義、自帶多重視角的神秘變色龍",
        resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797413472/%E6%9C%83%E9%9A%A8%E5%85%89%E7%B7%9A%E8%AE%8A%E8%89%B2%E7%9A%84%E5%BD%A9%E8%99%B9%E8%90%AC%E7%94%A8%E9%9D%88%E8%97%A5.png",
        keywords: ["隱藏結局", "無法被定義", "多面靈魂", "當下玩家"],
        innerEssence:
          "你沒有被單一的性格標籤或過去的包袱框住，該理智時能冷靜拆解問題、該熱鬧時能接住全場、獨處時又能把日子過得很有味道。這瓶會隨光線折射出不同色彩的隱藏魔藥，代表你的靈魂擁有極高的自由度與當下感知力。",
        throughOthersEyes:
          "好相處卻又帶著捉摸不透的魅力，不同圈子的朋友對你的形容常常完全不同，但大家都覺得跟你在一起很舒服、永遠有新鮮感。",
        prescription:
          "既然萃取出連煉金手札都沒記載的隱藏魔藥，今天就隨心所欲地寵愛自己一次，去吃那間想吃很久的店，或帶走任何讓你一眼心動的質感小物。",
        soulmateTitle: "焦糖海鹽與洋甘菊安神劑",
        clashTitle: "冷萃伯爵茶與乾燥玫瑰露",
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
