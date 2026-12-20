"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { doc, increment, updateDoc } from "firebase/firestore";
import { quizAnalytics } from "@/lib/analytics";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { calculateQuizResult } from "@/lib/quiz-engine";
import {
  playOptionPluck,
  playRevealChord,
  playStartChime,
} from "@/lib/sanctuary-sound";
import { QuizDoc } from "@/types/quiz";
import ShareActionBar from "@/components/ShareActionBar";
import ResultShareCard from "@/components/ResultShareCard";
import QuizArtworkSlot from "@/components/QuizArtworkSlot";

const DEFAULT_INTROS: Record<string, string> = {
  "christmas-magic-gift":
    "冬夜微光灑落在秘境雪徑上，八份封存著不同心境的聖誕禮物正靜候著你。放慢呼吸，跟著直覺走進這場午夜占卜，看看此刻的靈魂最需要哪一份魔法陪伴。",
  "forbidden-grimoire":
    "午夜的煉金工坊裡，玻璃燒瓶正隨著細雨聲微微共鳴。每個人的靈魂都由兩層截然不同的成分調配而成——上層漂浮著應對世界的保護色，瓶底沉澱著深夜獨處時的真實底色。憑直覺投入八種神秘原料，看看你的靈魂會萃取出哪一瓶表裡反差魔藥。",
  "soul-sanctuary":
    "當喧囂與待辦事項把能量一點一滴抽乾，你的靈魂其實早有想去棲息的地方。走進夜空與花海交織的秘境，找出最適合你此刻喘息、回血與重啟的避難所。",
  "christmas-role-flash":
    "五題輕量籤詩，從裝飾、氣味、燈光、餐桌到拆禮物的第一秒，找出你在平安夜最真實的角色。",
};

const REVEAL_CAPTIONS: Record<string, { title: string; sub: string }> = {
  "christmas-magic-gift": {
    title: "正在替你拆開午夜禮盒的火漆封印…",
    sub: "冬夜微光正在凝結專屬於你此刻心境的魔法禮物",
  },
  "forbidden-grimoire": {
    title: "正在將你的表裡魔藥注入琉璃瓶…",
    sub: "坩堝裡的星塵與密語正在顯影你的雙層靈魂配方",
  },
  "soul-sanctuary": {
    title: "正在推開夜空與花海交織的秘境木門…",
    sub: "微風正指引你的靈魂前往最適合回血的棲息地",
  },
  "christmas-role-flash": {
    title: "正在抽出你的平安夜命定角色籤詩…",
    sub: "燭光與鈴聲正拼湊出你在聖誕夜最真實的模樣",
  },
};

const REVEAL_MOTES = [
  { left: "12%", top: "24%", size: 5, dx: "-10px", delay: "40ms" },
  { left: "22%", top: "48%", size: 4, dx: "12px", delay: "110ms" },
  { left: "31%", top: "18%", size: 6, dx: "-8px", delay: "70ms" },
  { left: "44%", top: "34%", size: 4, dx: "14px", delay: "150ms" },
  { left: "58%", top: "20%", size: 5, dx: "-12px", delay: "90ms" },
  { left: "69%", top: "42%", size: 4, dx: "9px", delay: "130ms" },
  { left: "78%", top: "22%", size: 6, dx: "11px", delay: "60ms" },
  { left: "86%", top: "52%", size: 4, dx: "-11px", delay: "160ms" },
  { left: "18%", top: "68%", size: 5, dx: "8px", delay: "180ms" },
  { left: "82%", top: "66%", size: 5, dx: "-9px", delay: "140ms" },
];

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
  const [coverExiting, setCoverExiting] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [stepDir, setStepDir] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<string[]>([]);
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showMotes, setShowMotes] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);

  const resultCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const revealHandledRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const isFinished = hasStarted && answers.length >= initialQuiz.questions.length;
  const currentQuestion = initialQuiz.questions[stepIndex];
  const computedResult = isFinished
    ? calculateQuizResult(initialQuiz, answers)
    : null;
  const computedResultKey = computedResult?.key ?? "";

  const introText =
    initialQuiz.intro?.trim() ||
    DEFAULT_INTROS[initialQuiz.slug] ||
    initialQuiz.subtitle;

  const revealCaption = REVEAL_CAPTIONS[initialQuiz.slug] || {
    title: "正在蓋下命定火漆蠟印…",
    sub: "羊皮書卷上的星光文字正在為你顯影",
  };

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    updateDoc(doc(db, "quizzes", initialQuiz.slug), {
      "stats.views": increment(1),
    }).catch(() => {});
  }, [initialQuiz.slug]);

  useEffect(() => {
    if (!isFinished) {
      revealHandledRef.current = false;
      setShowMotes(false);
      setIsRevealing(false);
      return;
    }

    if (!revealHandledRef.current) {
      revealHandledRef.current = true;
      playRevealChord(soundEnabledRef.current);
      if (computedResultKey) {
        quizAnalytics.completeQuiz(initialQuiz.slug, computedResultKey);
      }
      if (isFirebaseConfigured) {
        updateDoc(doc(db, "quizzes", initialQuiz.slug), {
          "stats.completions": increment(1),
        }).catch(() => {});
      }
    }

    // 啟動 1.5 秒火漆顯影過場與漂浮星塵
    setIsRevealing(true);
    setShowMotes(true);

    const revealTimer = window.setTimeout(() => {
      setIsRevealing(false);
    }, 1500);

    const moteTimer = window.setTimeout(() => {
      setShowMotes(false);
    }, 2400);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(moteTimer);
    };
  }, [isFinished, initialQuiz.slug, computedResultKey]);

  const handleStartQuiz = () => {
    if (coverExiting) return;
    playStartChime(soundEnabled);
    quizAnalytics.startQuiz(initialQuiz.slug, initialQuiz.category);
    setCoverExiting(true);

    transitionTimerRef.current = window.setTimeout(() => {
      setAnswers([]);
      setStepIndex(0);
      setStepDir(1);
      setPendingOptionId(null);
      setCoverExiting(false);
      setIsRevealing(false);
      setHasStarted(true);
    }, 180);
  };

  const handlePickOption = (optionId: string) => {
    if (pendingOptionId) return;
    setPendingOptionId(optionId);
    playOptionPluck(soundEnabled, stepIndex);

    transitionTimerRef.current = window.setTimeout(() => {
      const nextAnswers = [...answers];
      nextAnswers[stepIndex] = optionId;
      setAnswers(nextAnswers);
      setPendingOptionId(null);

      if (stepIndex + 1 < initialQuiz.questions.length) {
        setStepDir(1);
        setStepIndex(stepIndex + 1);
      }
    }, 140);
  };

  const handlePrevQuestion = () => {
    if (pendingOptionId || stepIndex <= 0) return;
    setStepDir(-1);
    setStepIndex(stepIndex - 1);
  };

  const handleRestart = () => {
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }
    setPendingOptionId(null);
    setAnswers([]);
    setStepIndex(0);
    setStepDir(1);
    setCoverExiting(false);
    setIsRevealing(false);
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
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes waxPulseGlow {
          0%, 100% {
            transform: scale(0.96);
            box-shadow: 0 0 0 0 rgba(181, 137, 56, 0.45), 0 12px 28px rgba(114, 24, 28, 0.36);
          }
          50% {
            transform: scale(1.04);
            box-shadow: 0 0 0 16px rgba(181, 137, 56, 0), 0 16px 36px rgba(114, 24, 28, 0.48);
          }
        }

        @keyframes waxRingSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes revealStageFade {
          0% { opacity: 0; transform: scale(0.985); }
          100% { opacity: 1; transform: scale(1); }
        }

        .wax-ceremony-stage {
          min-height: 360px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 36px 20px;
          animation: revealStageFade 0.32s ease-out forwards;
        }

        .wax-seal-medallion {
          width: 96px;
          height: 96px;
          border-radius: 50%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at 32% 30%, #b83338 0%, #7d191d 70%, #520d10 100%);
          border: 2px solid rgba(244, 212, 140, 0.78);
          color: #ffeab3;
          font-size: 32px;
          animation: waxPulseGlow 1.5s ease-in-out infinite;
          margin-bottom: 22px;
        }

        .wax-seal-medallion::before {
          content: "";
          position: absolute;
          inset: -11px;
          border-radius: 50%;
          border: 1.5px dashed rgba(181, 137, 56, 0.65);
          animation: waxRingSpin 9s linear infinite;
        }

        .wax-seal-medallion::after {
          content: "";
          position: absolute;
          inset: 7px;
          border-radius: 50%;
          border: 1px solid rgba(255, 234, 179, 0.42);
        }
      `}} />

      <div
        style={{
          marginBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Link href="/" style={{ color: "#E2C275", textDecoration: "none", fontSize: 14 }}>
          ← 回到靈魂占卜室
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {initialQuiz.themeOverride?.enabled && initialQuiz.themeOverride.badgeText && (
            <span style={{ fontSize: 12, color: "#FFE8A3" }}>
              ✦ {initialQuiz.themeOverride.badgeText}
            </span>
          )}
          <button
            type="button"
            className={`sound-toggle-btn ${soundEnabled ? "" : "is-muted"}`}
            aria-label={soundEnabled ? "關閉互動微音效" : "開啟互動微音效"}
            title={soundEnabled ? "微音效已開啟" : "微音效已靜音"}
            onClick={() => setSoundEnabled((prev) => !prev)}
          >
            {soundEnabled ? "♪" : "✕"}
          </button>
        </div>
      </div>

      {!hasStarted && (
        <section
          className={`parchment-panel ${coverExiting ? "cover-exit" : ""}`}
          aria-label="測驗封面導言"
        >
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
            ✦ {initialQuiz.category} ・ 預計 {initialQuiz.estimatedMinutes} 分鐘 ・ 共{" "}
            {initialQuiz.questions.length} 卷 ✦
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
        <section className="parchment-panel scroll-unfold">
          <div
            key={currentQuestion.id}
            className="parchment-folio-stage"
            style={{ "--folio-dir": stepDir } as React.CSSProperties}
          >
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

            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "clamp(20px, 3.8vw, 26px)",
                fontWeight: 900,
              }}
            >
              {currentQuestion.text}
            </h2>
            {currentQuestion.hint && (
              <p
                style={{
                  margin: "0 0 20px",
                  fontSize: 13.5,
                  color: "var(--ink-muted)",
                }}
              >
                {currentQuestion.hint}
              </p>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = pendingOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`btn-vellum-option ${isSelected ? "is-selected" : ""}`}
                    onClick={() => handlePickOption(opt.id)}
                  >
                    <span className="vellum-opt-badge">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {stepIndex > 0 && (
              <div style={{ marginTop: 18 }}>
                <button
                  type="button"
                  className="btn-parchment"
                  style={{ fontSize: 13, padding: "6px 12px" }}
                  onClick={handlePrevQuestion}
                >
                  ← 上一題
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {isFinished && computedResult && (
        <section className="parchment-panel result-reveal-stage">
          {showMotes && (
            <div className="reveal-motes-layer" aria-hidden="true">
              {REVEAL_MOTES.map((m, idx) => (
                <span
                  key={idx}
                  className="reveal-mote"
                  style={
                    {
                      left: m.left,
                      top: m.top,
                      width: m.size,
                      height: m.size,
                      "--mote-dx": m.dx,
                      "--mote-delay": m.delay,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {isRevealing ? (
            <div className="wax-ceremony-stage" role="status" aria-live="polite">
              <div className="wax-seal-medallion" aria-hidden="true">
                ✦
              </div>
              <div
                style={{
                  fontSize: "clamp(18px, 3.2vw, 22px)",
                  fontWeight: 900,
                  color: "var(--ink-primary)",
                  letterSpacing: "0.06em",
                  marginBottom: 8,
                }}
              >
                {revealCaption.title}
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: "var(--ink-muted)",
                  lineHeight: 1.7,
                }}
              >
                {revealCaption.sub}
              </p>
            </div>
          ) : (
            <>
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
                    onClick={() => {
                      trackMetric("stats.sponsorClicks");
                      quizAnalytics.clickSponsor(
                        initialQuiz.slug,
                        computedResult.sponsorCard!.brandName,
                        computedResult.sponsorCard!.ctaUrl
                      );
                    }}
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
                  if (ch === "native") {
                    trackMetric("stats.sharesThreads");
                    quizAnalytics.shareResult(
                      initialQuiz.slug,
                      computedResult.key,
                      "web_share"
                    );
                  }
                  if (ch === "copy") {
                    trackMetric("stats.sharesDownload");
                    quizAnalytics.shareResult(
                      initialQuiz.slug,
                      computedResult.key,
                      "download"
                    );
                  }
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
            </>
          )}
        </section>
      )}
    </main>
  );
}