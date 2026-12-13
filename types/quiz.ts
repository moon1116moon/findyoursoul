export type QuizCategory =
  | "全部卷軸"
  | "熱門占卜"
  | "靈魂氣味"
  | "性格解碼"
  | "品牌特展";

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
  themeOverride?: ThemeOverride;
  questions: QuizQuestion[];
  results: Record<string, QuizResultItem>;
  stats: QuizStats;
}