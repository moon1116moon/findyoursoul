import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_QUIZZES } from "@/lib/quiz-engine";
import QuizRunnerClient from "./QuizRunnerClient";

const OG_IMAGE_BY_SLUG: Record<string, string> = {
  "christmas-magic-gift": "/og-soul-divination-1200x630.jpeg",
  "forbidden-grimoire": "/og-magic-grimoire-1200x630.jpg",
  "soul-sanctuary": "/og-soul-recharge-1200x630.jpeg",
  "christmas-role-flash": "/og-christmas-role-1200x630.jpg",
};

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const quiz = DEFAULT_QUIZZES.find((q) => q.slug === slug);

  if (!quiz) {
    return {
      title: "找不到此卷軸",
    };
  }

  const ogImage =
    OG_IMAGE_BY_SLUG[slug] || "/og-soul-divination-1200x630.jpg";
  const canonicalPath = `/q/${slug}`;

  return {
    title: quiz.title,
    description: quiz.subtitle,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "zh_TW",
      url: canonicalPath,
      siteName: "靈魂占卜室",
      title: `${quiz.title}｜靈魂占卜室`,
      description: quiz.subtitle,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: quiz.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${quiz.title}｜靈魂占卜室`,
      description: quiz.subtitle,
      images: [ogImage],
    },
  };
}

export default async function QuizPage({ params }: PageProps) {
  const { slug } = await params;
  const quiz = DEFAULT_QUIZZES.find((q) => q.slug === slug);

  if (!quiz) {
    notFound();
  }

  return <QuizRunnerClient initialQuiz={quiz} />;
}