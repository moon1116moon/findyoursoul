import type { Metadata } from "next";
import Script from "next/script";
import { Noto_Serif_TC, IM_Fell_English } from "next/font/google";
import { GA_ID } from "@/lib/analytics";
import "./globals.css";

const notoSerif = Noto_Serif_TC({
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
  variable: "--font-noto-serif",
  display: "swap",
});

const imFell = IM_Fell_English({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-im-fell",
  display: "swap",
});

export const metadata: Metadata = {
  title: "靈魂占卜室｜魔法羊皮書卷心理測驗",
  description: "翻開羊皮紙卷，走進夜空與神秘花海交織的秘境，探索你的靈魂氣味與性格密碼。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant" className={`${notoSerif.variable} ${imFell.variable}`}>
      <body>
        <div className="cloudinary-sanctuary-bg" aria-hidden="true" />
        <div className="page-shell">{children}</div>
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}