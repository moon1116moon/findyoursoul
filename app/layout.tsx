import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-26X3E7LH0H";

export const metadata: Metadata = {
  metadataBase: new URL("https://findyoursoultw.com"),
  title: {
    default: "靈魂占卜室｜魔法羊皮書卷心理測驗",
    template: "%s｜靈魂占卜室",
  },
  description:
    "推開魔法羊皮書卷，在星夜秘境中探索你的靈魂特質與專屬處方箋，收藏你的命定占卜圖卡。",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: "/",
    siteName: "靈魂占卜室",
    title: "靈魂占卜室｜魔法羊皮書卷心理測驗",
    description:
      "推開魔法羊皮書卷，在星夜秘境中探索你的靈魂特質與專屬處方箋，收藏你的命定占卜圖卡。",
    images: [
      {
        url: "/og-soul-divination-1200x630.jpg",
        width: 1200,
        height: 630,
        alt: "靈魂占卜室｜魔法羊皮書卷心理測驗",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "靈魂占卜室｜魔法羊皮書卷心理測驗",
    description:
      "推開魔法羊皮書卷，在星夜秘境中探索你的靈魂特質與專屬處方箋，收藏你的命定占卜圖卡。",
    images: ["/og-soul-divination-1200x630.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW">
      <body>
        <div className="cloudinary-sanctuary-bg" aria-hidden="true" />
        <div className="page-shell">{children}</div>
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}', {
                  page_path: window.location.pathname,
                });
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}