import { QuizCardTheme, QuizDoc } from "@/types/quiz";

export interface CardThemeConfig {
  id: QuizCardTheme;
  name: string;
  kicker: string;
  headerBadge: string;
  headerSub: string;
  // 網頁左欄載體配色
  frameBg: string;
  frameBorder: string;
  paperBg: string;
  paperTextPrimary: string;
  paperTextSecondary: string;
  titleColor: string;
  accentColor: string;
  accentSoft: string;
  ctaBg: string;
  ctaBorder: string;
  ctaText: string;
  // 1080x1440 PNG Canvas 繪圖配色
  canvasTopBg: [string, string];
  canvasPaperBg: [string, string];
  canvasOuterFrame: string;
  canvasInnerStroke: string;
  canvasTitleColor: string;
  canvasAccentColor: string;
  canvasKickerColor: string;
  canvasBodyColor: string;
  canvasCardFill: string;
  canvasCardStroke: string;
}

export const CARD_THEME_CONFIGS: Record<QuizCardTheme, CardThemeConfig> = {
  // 1. 星夜羊皮卷軸（預設：節慶占卜、招牌本命）
  scroll: {
    id: "scroll",
    name: "星夜羊皮卷軸",
    kicker: "✦ 命 定 占 卜 結 果 ✦",
    headerBadge: "✦ 靈 魂 占 卜 室 ✦",
    headerSub: "THE SOUL DIVINATION CHAMBER",
    frameBg: "linear-gradient(180deg, #0b1426 0%, #162647 100%)",
    frameBorder: "#c59b52",
    paperBg: "linear-gradient(180deg, #fdf6e6 0%, #f5e6c8 62%, #edd8b0 100%)",
    paperTextPrimary: "#2b2015",
    paperTextSecondary: "#5b4a36",
    titleColor: "#7d1d20",
    accentColor: "#9c702b",
    accentSoft: "rgba(182, 137, 60, 0.42)",
    ctaBg: "linear-gradient(135deg, #8e292c 0%, #631719 100%)",
    ctaBorder: "#d4af37",
    ctaText: "#fff6e0",
    canvasTopBg: ["#0b1426", "#162647"],
    canvasPaperBg: ["#fdf6e6", "#edd8b0"],
    canvasOuterFrame: "#0d182e",
    canvasInnerStroke: "#b88a3e",
    canvasTitleColor: "#7d1d20",
    canvasAccentColor: "#8a6224",
    canvasKickerColor: "#8a6224",
    canvasBodyColor: "#2b2015",
    canvasCardFill: "rgba(255, 250, 238, 0.82)",
    canvasCardStroke: "rgba(182, 137, 60, 0.48)",
  },

  // 2. 煉金處方藥箋（性格檢測單、魔藥學、香氛保養聯名）
  apothecary: {
    id: "apothecary",
    name: "煉金處方藥箋",
    kicker: "⚗ 靈 魂 萃 取 處 方 箋 ⚗",
    headerBadge: "✦ 午 夜 煉 金 藥 典 ✦",
    headerSub: "NOCTURNE APOTHECARY FORMULARY",
    frameBg: "linear-gradient(180deg, #10261e 0%, #1b3b2f 100%)",
    frameBorder: "#b89151",
    paperBg: "linear-gradient(180deg, #f6f2e4 0%, #ebe3cd 65%, #e1d6ba 100%)",
    paperTextPrimary: "#1f2922",
    paperTextSecondary: "#49584d",
    titleColor: "#1b4332",
    accentColor: "#9a6f2e",
    accentSoft: "rgba(154, 111, 46, 0.44)",
    ctaBg: "linear-gradient(135deg, #1d4736 0%, #122d22 100%)",
    ctaBorder: "#cfa65b",
    ctaText: "#f8f3e3",
    canvasTopBg: ["#10261e", "#1b3b2f"],
    canvasPaperBg: ["#f6f2e4", "#e1d6ba"],
    canvasOuterFrame: "#10261e",
    canvasInnerStroke: "#a87e3c",
    canvasTitleColor: "#1b4332",
    canvasAccentColor: "#8c6223",
    canvasKickerColor: "#315744",
    canvasBodyColor: "#1f2922",
    canvasCardFill: "rgba(252, 249, 240, 0.84)",
    canvasCardStroke: "rgba(49, 87, 68, 0.36)",
  },

  // 3. 神諭塔羅牌面（深度心靈指引、星象療癒）
  oracle_tarot: {
    id: "oracle_tarot",
    name: "神諭塔羅牌面",
    kicker: "☽ 正 位 命 運 神 諭 牌 ☾",
    headerBadge: "✦ 秘 境 星 象 神 諭 ✦",
    headerSub: "ARCANA SANCTUARY ORACLE",
    frameBg: "linear-gradient(180deg, #1b1330 0%, #2c1e4a 100%)",
    frameBorder: "#d4b06a",
    paperBg: "linear-gradient(180deg, #fbf7ee 0%, #f2e8d5 62%, #e6d7bc 100%)",
    paperTextPrimary: "#241b35",
    paperTextSecondary: "#524669",
    titleColor: "#3b2363",
    accentColor: "#a87c32",
    accentSoft: "rgba(168, 124, 50, 0.45)",
    ctaBg: "linear-gradient(135deg, #3b2363 0%, #22133d 100%)",
    ctaBorder: "#dfbe78",
    ctaText: "#fbf5e6",
    canvasTopBg: ["#1b1330", "#2c1e4a"],
    canvasPaperBg: ["#fbf7ee", "#e6d7bc"],
    canvasOuterFrame: "#19112c",
    canvasInnerStroke: "#c79f52",
    canvasTitleColor: "#3b2363",
    canvasAccentColor: "#9c702b",
    canvasKickerColor: "#53387d",
    canvasBodyColor: "#241b35",
    canvasCardFill: "rgba(255, 252, 245, 0.84)",
    canvasCardStroke: "rgba(83, 56, 125, 0.34)",
  },

  // 4. 節慶郵戳明信片（短籤詩、人際匹配、節慶快閃）
  festival_postcard: {
    id: "festival_postcard",
    name: "節慶郵戳明信片",
    kicker: "✉ 秘 境 郵 政 限 時 專 送 ✉",
    headerBadge: "✦ 星 夜 郵 政 局 ✦",
    headerSub: "SOUL SANCTUARY POSTAL EXPRESS",
    frameBg: "linear-gradient(180deg, #6e1e23 0%, #8f2a2e 100%)",
    frameBorder: "#d6ad66",
    paperBg: "linear-gradient(180deg, #fffcf5 0%, #f9efe0 65%, #f2e1c7 100%)",
    paperTextPrimary: "#2e1f18",
    paperTextSecondary: "#63493a",
    titleColor: "#8f2428",
    accentColor: "#9e6b2b",
    accentSoft: "rgba(158, 107, 43, 0.42)",
    ctaBg: "linear-gradient(135deg, #96282c 0%, #6b181b 100%)",
    ctaBorder: "#dfb872",
    ctaText: "#fff9ed",
    canvasTopBg: ["#6e1e23", "#8f2a2e"],
    canvasPaperBg: ["#fffcf5", "#f2e1c7"],
    canvasOuterFrame: "#5e181d",
    canvasInnerStroke: "#b88742",
    canvasTitleColor: "#8f2428",
    canvasAccentColor: "#96282c",
    canvasKickerColor: "#8f2428",
    canvasBodyColor: "#2e1f18",
    canvasCardFill: "rgba(255, 253, 248, 0.88)",
    canvasCardStroke: "rgba(150, 40, 44, 0.34)",
  },
};

export function resolveQuizCardTheme(quiz: QuizDoc): QuizCardTheme {
  if (quiz.cardTheme && CARD_THEME_CONFIGS[quiz.cardTheme]) {
    return quiz.cardTheme;
  }
  const slug = (quiz.slug || "").toLowerCase();
  if (slug.includes("grimoire") || slug.includes("alchemy")) {
    return "apothecary";
  }
  if (slug.includes("sanctuary") || slug.includes("tarot") || slug.includes("oracle")) {
    return "oracle_tarot";
  }
  if (slug.includes("flash") || slug.includes("role") || slug.includes("postcard")) {
    return "festival_postcard";
  }
  return "scroll";
}