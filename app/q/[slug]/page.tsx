import React from "react";
import type { Metadata } from "next";
import { doc, getDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEFAULT_QUIZZES } from "@/lib/quiz-engine";
import { QuizDoc } from "@/types/quiz";
import QuizRunnerClient from "./QuizRunnerClient";

async function getQuizBySlug(slug: string): Promise<QuizDoc | null> {
  const fallback =
    DEFAULT_QUIZZES.find((q) => q.slug === slug) || null;

  if (!isFirebaseConfigured) return fallback;

  try {
    const snap = await getDoc(doc(db, "quizzes", slug));
    if (snap.exists()) {
      return snap.data() as QuizDoc;
    }
  } catch {
    // 發生網路或權限錯誤時退回預設資料
  }
  return fallback;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const quiz = await getQuizBySlug(slug);

  if (!quiz) {
    return {
      title: "找不到這份卷軸｜靈魂占卜室",
    };
  }

  const title = `${quiz.title}｜靈魂占卜室`;
  const description = `${quiz.subtitle}（預計 ${quiz.estimatedMinutes} 分鐘）`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: quiz.coverImage ? [{ url: quiz.coverImage }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: quiz.coverImage ? [quiz.coverImage] : [],
    },
  };
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const quiz = await getQuizBySlug(slug);

  if (!quiz) {
    return (
      <main className="parchment-panel" style={{ textAlign: "center", marginTop: 40 }}>
        <h2>這份羊皮卷軸尚未現身</h2>
        <p style={{ color: "var(--ink-muted)" }}>
          連結可能已失效或尚未公開，回到藏書閣看看其他占卜吧。
        </p>
        <a href="/" className="btn-wax">
          返回靈魂占卜室首頁
        </a>
      </main>
    );
  }

  return <QuizRunnerClient initialQuiz={quiz} />;
}