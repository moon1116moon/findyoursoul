export type QuizCategory =
  | "全部卷軸"
  | "熱門占卜"
  | "性格解碼"
  | "品牌特展";

/**
 * 結果分享圖卡與展示頁的視覺皮膚主題（可隨時往後新增款式，未指定時預設為 "scroll"）
 */
export type QuizCardTheme =
  | "scroll"            // 預設：星夜羊皮卷軸
  | "apothecary"        // 煉金處方藥箋
  | "oracle_tarot"      // 神諭塔羅牌面
  | "festival_postcard"; // 節慶郵戳明信片

export interface QuizOption {
  id: string;
  label: string;
  scores: Record<string, number>;
}

export interface QuizQuestion {
  id: string;
  text: string;
  hint?: string;
  options: QuizOption[];
}

export interface SponsorCard {
  enabled: boolean;
  brandName: string;
  title: string;
  description: string;
  imageUrl?: string;
  ctaText: string;
  ctaUrl: string;
}

export interface QuizResultItem {
  key: string;
  title: string;
  subtitle?: string;
  resultImage?: string;
  keywords: string[];
  innerEssence: string;
  throughOthersEyes: string;
  prescription: string;
  soulmateTitle: string;
  soulmateNote?: string;
  clashTitle: string;
  clashNote?: string;
  sponsorCard?: SponsorCard;
}

export interface ThemeOverride {
  enabled: boolean;
  accentColor: string;
  waxColor: string;
  badgeText?: string;
}

export interface QuizStats {
  views: number;
  completions: number;
  sharesThreads: number;
  sharesDownload: number;
  sponsorClicks: number;
}

export interface QuizDoc {
  slug: string;
  title: string;
  subtitle: string;
  intro?: string;
  category: Exclude<QuizCategory, "全部卷軸">;
  estimatedMinutes: number;
  coverImage?: string;
  isFeatured?: boolean;
  status: "published" | "draft";
  createdAt: number;
  /** 選填：指定此測驗的結果卡視覺皮膚，未填時預設為 "scroll" */
  cardTheme?: QuizCardTheme;
  themeOverride?: ThemeOverride;
  questions: QuizQuestion[];
  results: Record<string, QuizResultItem>;
  stats: QuizStats;
}
