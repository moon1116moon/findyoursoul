import type { QuizDoc, QuizQuestion, QuizResultItem } from "@/types/quiz";

export type ChristmasRoleKey =
  | "chef"
  | "snowman"
  | "nutcracker"
  | "tree_cat"
  | "stocking"
  | "gingerbread"
  | "lamplighter"
  | "strawberry";

export const CHRISTMAS_ROLE_ORDER: ChristmasRoleKey[] = [
  "chef",
  "snowman",
  "nutcracker",
  "tree_cat",
  "stocking",
  "gingerbread",
  "lamplighter",
  "strawberry",
];

export type ChristmasRoleScores = Record<ChristmasRoleKey, number>;

export interface ChristmasRoleResolution {
  roleKey: ChristmasRoleKey;
  scores: ChristmasRoleScores;
  tiedKeys: ChristmasRoleKey[];
}

function createEmptyScores(): ChristmasRoleScores {
  return {
    chef: 0,
    snowman: 0,
    nutcracker: 0,
    tree_cat: 0,
    stocking: 0,
    gingerbread: 0,
    lamplighter: 0,
    strawberry: 0,
  };
}

/**
 * 計算《你是哪一種聖誕角色？》得分與決勝結果：
 * 1. 5 題累加（每選項兩個角色各 +1）
 * 2. 同分依 Q4（index 3，吃飯）指向優先
 * 3. 再同分依 Q5（index 4，收禮）指向優先
 * 4. 最終依 CHRISTMAS_ROLE_ORDER 保底
 */
export function resolveChristmasRoleResult(
  questions: Pick<QuizQuestion, "options">[],
  selectedOptionIds: string[]
): ChristmasRoleResolution {
  const totalScores = createEmptyScores();
  const q4Scores = createEmptyScores();
  const q5Scores = createEmptyScores();

  questions.forEach((question, qIndex) => {
    const pickedId = selectedOptionIds[qIndex];
    const picked = question.options.find((opt) => opt.id === pickedId);
    if (!picked?.scores) return;

    for (const key of CHRISTMAS_ROLE_ORDER) {
      const pts = picked.scores[key] ?? 0;
      totalScores[key] += pts;
      if (qIndex === 3) q4Scores[key] += pts;
      if (qIndex === 4) q5Scores[key] += pts;
    }
  });

  const ranked = [...CHRISTMAS_ROLE_ORDER].sort((a, b) => {
    if (totalScores[b] !== totalScores[a]) {
      return totalScores[b] - totalScores[a];
    }
    if (q4Scores[b] !== q4Scores[a]) {
      return q4Scores[b] - q4Scores[a];
    }
    if (q5Scores[b] !== q5Scores[a]) {
      return q5Scores[b] - q5Scores[a];
    }
    return (
      CHRISTMAS_ROLE_ORDER.indexOf(a) - CHRISTMAS_ROLE_ORDER.indexOf(b)
    );
  });

  const topKey = ranked[0];
  const topScore = totalScores[topKey];
  const tiedKeys = CHRISTMAS_ROLE_ORDER.filter(
    (key) => totalScores[key] === topScore
  );

  return {
    roleKey: topKey,
    scores: totalScores,
    tiedKeys,
  };
}

export const CHRISTMAS_ROLE_QUESTIONS: QuizQuestion[] = [
  {
    id: "cr1",
    text: "第一個掛上樹的裝飾，你會選哪種形狀？",
    hint: "【裝飾・外型】憑第一眼直覺挑出最想掛上的那一個",
    options: [
      { id: "cr1a", label: "圓潤的玻璃球", scores: { stocking: 1, snowman: 1 } },
      { id: "cr1b", label: "尖尖的星星", scores: { nutcracker: 1, lamplighter: 1 } },
      { id: "cr1c", label: "柔軟的毛線球", scores: { tree_cat: 1, chef: 1 } },
      { id: "cr1d", label: "閃亮的小鈴鐺", scores: { gingerbread: 1, strawberry: 1 } },
    ],
  },
  {
    id: "cr2",
    text: "靠近那棵聖誕樹時，你最先聞到哪種味道？",
    hint: "【氣味】冬夜裡最先鑽進鼻尖的香氣",
    options: [
      { id: "cr2a", label: "剛烤好的焦糖與肉桂香", scores: { chef: 1, gingerbread: 1 } },
      { id: "cr2b", label: "剛下過雪、清冷乾淨的空氣", scores: { snowman: 1, lamplighter: 1 } },
      { id: "cr2c", label: "帶著木頭與松針的沉穩森林味", scores: { nutcracker: 1, tree_cat: 1 } },
      { id: "cr2d", label: "暖烘烘的毛衣與淡淡奶油甜香", scores: { stocking: 1, strawberry: 1 } },
    ],
  },
  {
    id: "cr3",
    text: "你覺得這棵聖誕樹的燈泡，該長什麼樣子？",
    hint: "【燈光】夜色降下後，你偏好的光影節奏",
    options: [
      { id: "cr3a", label: "暖黃色的微弱燭光，越暗越有感覺", scores: { chef: 1, lamplighter: 1 } },
      { id: "cr3b", label: "會一閃一閃、像煙火一樣跳動的彩燈", scores: { gingerbread: 1, nutcracker: 1 } },
      { id: "cr3c", label: "靜靜發著柔光的霧面小圓燈", scores: { snowman: 1, stocking: 1 } },
      { id: "cr3d", label: "乾脆不開燈，靠月光和電視微光就好", scores: { tree_cat: 1, strawberry: 1 } },
    ],
  },
  {
    id: "cr4",
    text: "平安夜晚，你最想怎麼過？",
    hint: "【吃飯】今晚的餐桌節奏",
    options: [
      { id: "cr4a", label: "煮我的拿手好菜請大家吃", scores: { chef: 1, stocking: 1 } },
      { id: "cr4b", label: "跑攤吃喝、行程排滿", scores: { gingerbread: 1, nutcracker: 1 } },
      { id: "cr4c", label: "一個人輕鬆地逛街、預約喜歡的餐廳", scores: { lamplighter: 1, tree_cat: 1 } },
      { id: "cr4d", label: "跟重要的人分一塊蛋糕", scores: { strawberry: 1, snowman: 1 } },
    ],
  },
  {
    id: "cr5",
    text: "結束平安夜行程回到家，先來拆開今天收到的禮物，你的反應？",
    hint: "【收禮】拆開禮物的直覺反應",
    options: [
      { id: "cr5a", label: "立刻以喜悅的心情和話語回饋送禮人", scores: { chef: 1, snowman: 1 } },
      { id: "cr5b", label: "都別動！先拍照紀念定格時光", scores: { gingerbread: 1, strawberry: 1 } },
      { id: "cr5c", label: "默默收好，心裡記著很久", scores: { tree_cat: 1, lamplighter: 1 } },
      { id: "cr5d", label: "喔！讓我看看今天的戰利品...", scores: { nutcracker: 1, stocking: 1 } },
    ],
  },
];

export const CHRISTMAS_ROLE_RESULTS: Record<ChristmasRoleKey, QuizResultItem> = {
  chef: {
    key: "chef",
    title: "準備大餐的廚師",
    subtitle: "奉獻型，溫暖大家，記得別累著自己",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584651/%E4%B8%80%E6%A1%8C%E8%8F%9C.png",
    keywords: ["餐桌守護者", "奉獻型", "暖心掌廚", "記得坐下"],
    innerEssence:
      "你習慣用熱騰騰的餐桌與照顧別人的胃，來證明自己的存在與愛。看著大家吃得滿足，你心裡會湧起很踏實的成就感；只是火候顧久了，常常忘了自己其實也餓了、也累了。",
    throughOthersEyes:
      "可靠、大方、最有節慶溫度的主理人；大家總覺得你什麼都能張羅好，卻很少想到你也想有人替你端上一碗熱湯。",
    prescription:
      "今晚端出最後一道菜後，幫自己留一盤喜歡的點心與一杯熱飲，坐在最角落的位置，允許自己把圍裙解下來十分鐘。",
    soulmateTitle: "聖誕襪",
    clashTitle: "薑餅人",
  },
  snowman: {
    key: "snowman",
    title: "雪人",
    subtitle: "明知會融化，還是笑著認真活",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584650/%E9%9B%AA%E4%BA%BA.png",
    keywords: ["冬日微笑", "溫柔無常", "認真當下", "純粹陪伴"],
    innerEssence:
      "你很清楚沒有什麼狀態能永遠不變，卻還是願意在有限的溫度裡把笑容撐得圓圓滿滿。你的溫柔不靠承諾維繫，而是靠「此刻我真的在這裡陪你」。",
    throughOthersEyes:
      "純粹、好親近、像冬日裡突然出現的驚喜；讓人忍不住想靠近，又會偷偷擔心你是不是太容易委屈自己。",
    prescription:
      "別急著替明年做太沉重的決定，今天只要拍下一張喜歡的光影、喝一口溫水，把當下的快樂收好就夠了。",
    soulmateTitle: "蛋糕上的草莓",
    clashTitle: "胡桃鉗士兵",
  },
  nutcracker: {
    key: "nutcracker",
    title: "胡桃鉗士兵",
    subtitle: "年底拚命工作，聖誕節終於鬆開發條大玩一場",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584649/%E8%83%A1%E6%A1%83%E9%89%97.png",
    keywords: ["發條解鎖", "衝刺收尾", "反差玩咖", "撐過年底"],
    innerEssence:
      "年底的你像上緊發條的士兵，把責任、進度與期待都扛在肩上往前衝。直到節慶鐘聲響起，你才終於允許自己把嚴肅的姿態放下來，切換成玩心全開的模式。",
    throughOthersEyes:
      "拚命、有擔當、反差感極強；平常嚴肅得像在出任務，一放鬆卻比誰都敢玩、敢笑。",
    prescription:
      "既然發條已經鬆開，就別在狂歡時偷看工作訊息了；挑一件讓你笑出聲的小事，把這份難得的假期完整花掉。",
    soulmateTitle: "窗邊點燈的人",
    clashTitle: "雪人",
  },
  tree_cat: {
    key: "tree_cat",
    title: "聖誕樹下的貓",
    subtitle: "與世隔絕，節日與他無關，但他過得最好",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584651/%E8%81%96%E8%AA%95%E8%B2%93.png",
    keywords: ["自成結界", "節日絕緣", "高冷鬆弛", "獨處滿電"],
    innerEssence:
      "節慶的喧囂與集體儀式對你來說像背景音，你不需要被熱鬧點亮，自己就能在安靜的角落自成結界。不是冷漠，而是你很清楚什麼能真正滋養自己。",
    throughOthersEyes:
      "通透、鬆弛、自帶好命感；大家嘴上說你太佛系，心裡其實很羨慕你不被節日情緒綁架的自由。",
    prescription:
      "今晚不必刻意回覆祝福或出門應酬，找一塊毛毯捲起來聽雨聲或看窗外燈火，你的安靜本身就是最好的禮物。",
    soulmateTitle: "窗邊點燈的人",
    clashTitle: "薑餅人",
  },
  stocking: {
    key: "stocking",
    title: "聖誕襪",
    subtitle: "交友圈穩定，不用刻意索取，驚喜自己會來",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584650/%E8%81%96%E8%AA%95%E8%A5%AA.png",
    keywords: ["穩定磁場", "被動接喜", "人緣底氣", "不求自來"],
    innerEssence:
      "你不擅長用算計或討好去換取關注，卻總能在對的時間吸引到對的人。你的磁場來自穩定與真誠，越是不急著索取，驚喜越容易自己靠過來。",
    throughOthersEyes:
      "人緣好、好相處、像個自帶好運氣的掛飾；跟你在同一個圈子裡，大家會覺得事情好像變得比較順利。",
    prescription:
      "收到稱讚或小禮物時別急著客氣否認，大方說一聲「謝謝，我很喜歡」，讓好意穩穩留在手心裡。",
    soulmateTitle: "準備大餐的廚師",
    clashTitle: "窗邊點燈的人",
  },
  gingerbread: {
    key: "gingerbread",
    title: "薑餅人",
    subtitle: "聖誕焦慮，怕空虛所以一直參加活動、透支自己",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584649/%E8%96%91%E9%A4%85%E4%BA%BA.png",
    keywords: ["節慶焦慮", "跑攤雷達", "怕漏掉", "需要關機"],
    innerEssence:
      "你對「被落下」或「安靜下來」有一種敏銳的焦慮，於是習慣用滿檔行程與不停奔跑來填滿時間。其實你不是真的那麼渴望熱鬧，只是怕停下來時聽見自己的疲憊。",
    throughOthersEyes:
      "超有活力、哪裡都有你的身影；朋友常以為你精力無限，卻偶爾會心疼你是不是一直在硬撐。",
    prescription:
      "今晚試著取消或延後一個可有可無的局，關掉群組通知半小時，讓自己練習「什麼都沒參加」也一樣安全。",
    soulmateTitle: "蛋糕上的草莓",
    clashTitle: "聖誕樹下的貓",
  },
  lamplighter: {
    key: "lamplighter",
    title: "窗邊點燈的人",
    subtitle: "清淨自足，餐廳、禮物犒賞自己一樣不少",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584649/%E9%9B%AA%E6%99%AF%E7%87%88.png",
    keywords: ["自我犒賞", "清淨自足", "儀式感主理", "獨享夜色"],
    innerEssence:
      "你很懂得替自己經營生活質感，不需要等別人送禮，自己就能把餐廳、香氣與夜晚安排得體面又舒服。你的獨立不是防備，而是對自我照顧的成熟。",
    throughOthersEyes:
      "有品味、清醒、很知道自己要什麼；像冬夜窗邊那盞穩定的燈，讓人覺得你永遠不會亂了陣腳。",
    prescription:
      "今晚挑一樣你早就想送給自己的小犒賞（香氛、甜點或一本書），寫下一句只給自己的年末評語。",
    soulmateTitle: "聖誕樹下的貓",
    clashTitle: "聖誕襪",
  },
  strawberry: {
    key: "strawberry",
    title: "蛋糕上的草莓",
    subtitle: "被珍視、也珍視重要的人，甜蜜地一起過",
    resultImage: "https://res.cloudinary.com/vzwvoik9/image/upload/v1797584648/%E8%8D%89%E8%8E%93%E8%9B%8B%E7%B3%95.png",
    keywords: ["雙向偏愛", "甜度剛剛好", "重要席位", "共享冬夜"],
    innerEssence:
      "你既渴望被放在最顯眼、最被疼愛的位置，也願意把最甜、最細膩的心意留給重要的人。對你來說，節日的意義不在排場，而在「有人記得分你一半」。",
    throughOthersEyes:
      "甜美、有記憶點、像整場聚會的亮點；在重要的人眼裡，你就是那個不可或缺的收尾。",
    prescription:
      "把這份甜分給一個你最想感謝的人傳一則訊息，同時也記得留一顆草莓給自己，別讓愛只單向流動。",
    soulmateTitle: "雪人",
    clashTitle: "準備大餐的廚師",
  },
};

export const CHRISTMAS_ROLE_QUIZ_SKELETON: Pick<
  QuizDoc,
  "slug" | "title" | "subtitle" | "estimatedMinutes" | "questions" | "results"
> = {
  slug: "christmas-role-flash",
  title: "你是哪一種聖誕角色？",
  subtitle: "五題輕量籤詩，找出你在平安夜最真實的角色",
  estimatedMinutes: 1,
  questions: CHRISTMAS_ROLE_QUESTIONS,
  results: CHRISTMAS_ROLE_RESULTS,
};