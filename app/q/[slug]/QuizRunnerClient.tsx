"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { doc, increment, updateDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { calculateQuizResult } from "@/lib/quiz-engine";
import { QuizDoc } from "@/types/quiz";
import ShareActionBar from "@/components/ShareActionBar";
import ResultShareCard from "@/components/ResultShareCard";
import QuizArtworkSlot from "@/components/QuizArtworkSlot";

const DEFAULT_INTROS: Record<string, string> = {
  "christmas-magic-gift":
    "冬夜微光灑落在秘境雪徑上，四份封存著不同心境的聖誕禮物正靜候著你。放慢呼吸，跟著直覺走進這場午夜占卜，看看此刻的靈魂最需要哪一份魔法陪伴。",
  "forbidden-grimoire":
    "秘境書架深處放著一本只對有緣人顯影的禁書，一面寫著眾人眼中的你，另一面藏著熟人才能讀懂的反差篇章。翻開書頁，看看你的表裡之間有著怎樣的靈魂設定。",
  "soul-sanctuary":
    "當喧囂與待辦事項把能量一點一滴抽乾，你的靈魂其實早有想去棲息的地方。走進夜空與花海交織的秘境，找出最適合你此刻喘息、回血與重啟的避難所。",
};

function getArtworkVariant(slug: string) {
  if (slug.includes("grimoire")) return "grimoire" as const;
  if (slug.includes("sanctuary")) return "sanctuary" as const;
  if (slug.includes("christmas") || slug.includes("gift")) return "gift" as const;
  return "featured" as const;
}

export default function QuizRunnerClient({
  initialQuiz,
}: {
  initialQuiz: QuizDoc;
}) {
  const [hasStarted, setHasStarted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const resultCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const isFinished = hasStarted && answers.length >= initialQuiz.questions.length;
  const currentQuestion = initialQuiz.questions[stepIndex];
  const computedResult = isFinished
    ? calculateQuizResult(initialQuiz, answers)
    : null;

  const introText =
    initialQuiz.intro?.trim() ||
    DEFAULT_INTROS[initialQuiz.slug] ||
    initialQuiz.subtitle;

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    updateDoc(doc(db, "quizzes", initialQuiz.slug), {
      "stats.views": increment(1),
    }).catch(() => {});
  }, [initialQuiz.slug]);

  useEffect(() => {
    if (!isFinished || !isFirebaseConfigured) return;
    updateDoc(doc(db, "quizzes", initialQuiz.slug), {
      "stats.completions": increment(1),
    }).catch(() => {});
  }, [isFinished, initialQuiz.slug]);

  const handleStartQuiz = () => {
    setAnswers([]);
    setStepIndex(0);
    setHasStarted(true);
  };

  const handlePickOption = (optionId: string) => {
    const nextAnswers = [...answers];
    nextAnswers[stepIndex] = optionId;
    setAnswers(nextAnswers);

    if (stepIndex + 1 < initialQuiz.questions.length) {
      setStepIndex(stepIndex + 1);
    }
  };

  const handleRestart = () => {
    setAnswers([]);
    setStepIndex(0);
    setHasStarted(false);
  };

  const trackMetric = (field: string) => {
    if (!isFirebaseConfigured) return;
    updateDoc(doc(db, "quizzes", initialQuiz.slug), {
      [field]: increment(1),
    }).catch(() => {});
  };

  const themeStyle = initialQuiz.themeOverride?.enabled
    ? ({
        "--accent-gold": initialQuiz.themeOverride.accentColor,
        "--wax-red": initialQuiz.themeOverride.waxColor,
      } as React.CSSProperties)
    : undefined;

  return (
    <main style={themeStyle}>
      <div
        style={{
          marginBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Link href="/" style={{ color: "#E2C275", textDecoration: "none", fontSize: 14 }}>
          ← 回到靈魂占卜室
        </Link>
        {initialQuiz.themeOverride?.enabled && initialQuiz.themeOverride.badgeText && (
          <span style={{ fontSize: 12, color: "#FFE8A3" }}>
            ✦ {initialQuiz.themeOverride.badgeText}
          </span>
        )}
      </div>

      {!hasStarted && (
        <section className="parchment-panel" aria-label="測驗封面導言">
          <div
            style={{
              textAlign: "center",
              fontSize: 12.5,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: "var(--accent-gold)",
              marginBottom: 10,
            }}
          >
            ✦ {initialQuiz.category} ・ 預計 {initialQuiz.estimatedMinutes} 分鐘 ・ 共 {initialQuiz.questions.length} 卷 ✦
          </div>

          <h1
            style={{
              margin: "0 0 8px",
              textAlign: "center",
              fontSize: "clamp(22px, 4.2vw, 30px)",
              fontWeight: 900,
              lineHeight: 1.35,
              color: "var(--ink-primary)",
            }}
          >
            {initialQuiz.title}
          </h1>

          <p
            style={{
              margin: "0 auto 20px",
              maxWidth: 560,
              textAlign: "center",
              fontSize: 14,
              color: "var(--ink-muted)",
              lineHeight: 1.6,
            }}
          >
            {initialQuiz.subtitle}
          </p>

          <div style={{ maxWidth: 420, margin: "0 auto 22px" }}>
            <QuizArtworkSlot
              imageUrl={initialQuiz.coverImage}
              alt={initialQuiz.title}
              variant={getArtworkVariant(initialQuiz.slug)}
              height={210}
            />
          </div>

          <div
            style={{
              maxWidth: 560,
              margin: "0 auto 24px",
              padding: "16px 20px",
              borderRadius: 12,
              background: "rgba(255, 251, 242, 0.48)",
              border: "1px solid rgba(166, 124, 55, 0.34)",
              fontSize: 14.5,
              lineHeight: 1.8,
              color: "var(--ink-primary)",
              textAlign: "center",
            }}
          >
            {introText}
          </div>

          <div style={{ textAlign: "center" }}>
            <button
              type="button"
              className="btn-wax"
              style={{ padding: "12px 30px", fontSize: 15 }}
              onClick={handleStartQuiz}
            >
              推開秘境，開始占卜 ✦
            </button>
          </div>
        </section>
      )}

      {hasStarted && !isFinished && currentQuestion && (
        <section className="parchment-panel">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 13,
              color: "var(--accent-gold)",
              fontWeight: 700,
              marginBottom: 10,
            }}
          >
            <span>{initialQuiz.title}</span>
            <span>
              第 {stepIndex + 1} / {initialQuiz.questions.length} 卷
            </span>
          </div>

          <h2 style={{ margin: "0 0 8px", fontSize: "clamp(20px, 3.8vw, 26px)", fontWeight: 900 }}>
            {currentQuestion.text}
          </h2>
          {currentQuestion.hint && (
            <p style={{ margin: "0 0 20px", fontSize: 13.5, color: "var(--ink-muted)" }}>
              {currentQuestion.hint}
            </p>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {currentQuestion.options.map((opt, idx) => (
              <button
                key={opt.id}
                type="button"
                className="btn-vellum-option"
                onClick={() => handlePickOption(opt.id)}
              >
                <span className="vellum-opt-badge">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          {stepIndex > 0 && (
            <div style={{ marginTop: 18 }}>
              <button
                type="button"
                className="btn-parchment"
                style={{ fontSize: 13, padding: "6px 12px" }}
                onClick={() => setStepIndex(stepIndex - 1)}
              >
                ← 上一題
              </button>
            </div>
          )}
        </section>
      )}

      {isFinished && computedResult && (
        <section className="parchment-panel">
          <ResultShareCard
            quiz={initialQuiz}
            result={computedResult}
            canvasRef={resultCanvasRef}
          />

          {computedResult.sponsorCard?.enabled && (
            <div
              style={{
                padding: "16px 18px",
                marginBottom: 14,
                borderRadius: 12,
                background: "rgba(142, 41, 44, 0.07)",
                border: "1px solid rgba(142, 41, 44, 0.35)",
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--wax-red)" }}>
                ✦ 品牌特展配方・{computedResult.sponsorCard.brandName}
              </div>
              <div style={{ fontSize: 17, fontWeight: 900, marginTop: 4 }}>
                {computedResult.sponsorCard.title}
              </div>
              <p style={{ margin: "6px 0 12px", fontSize: 14, color: "var(--ink-muted)" }}>
                {computedResult.sponsorCard.description}
              </p>
              <a
                href={computedResult.sponsorCard.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-parchment"
                style={{ fontSize: 13.5 }}
                onClick={() => trackMetric("stats.sponsorClicks")}
              >
                {computedResult.sponsorCard.ctaText}
              </a>
            </div>
          )}

          <ShareActionBar
            quiz={initialQuiz}
            result={computedResult}
            resultCanvasRef={resultCanvasRef}
            onTrackShare={(ch) => {
              if (ch === "native") trackMetric("stats.sharesThreads");
              if (ch === "copy") trackMetric("stats.sharesDownload");
            }}
          />

          <div style={{ marginTop: 18, textAlign: "center" }}>
            <button
              type="button"
              className="btn-parchment"
              style={{ fontSize: 13 }}
              onClick={handleRestart}
            >
              ↻ 重新占卜這份卷軸
            </button>
          </div>
        </section>
      )}
    </main>
  );
}