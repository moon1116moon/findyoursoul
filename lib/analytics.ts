export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined" || !GA_ID || !window.gtag) return;
  window.gtag("event", eventName, params);
}

/** 提案簡報最常用的 4 個漏斗指標 */
export const quizAnalytics = {
  startQuiz: (slug: string, category: string) =>
    trackEvent("quiz_start", { quiz_slug: slug, quiz_category: category }),

  completeQuiz: (slug: string, resultKey: string) =>
    trackEvent("quiz_complete", { quiz_slug: slug, result_key: resultKey }),

  shareResult: (slug: string, resultKey: string, method: "web_share" | "download") =>
    trackEvent("quiz_share", {
      quiz_slug: slug,
      result_key: resultKey,
      share_method: method,
    }),

  clickSponsor: (slug: string, brandName: string, ctaUrl: string) =>
    trackEvent("sponsor_click", {
      quiz_slug: slug,
      brand_name: brandName,
      cta_url: ctaUrl,
    }),
};