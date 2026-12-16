"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { doc, increment, updateDoc } from "firebase/firestore";
import { quizAnalytics } from "@/lib/analytics";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { calculateQuizResult } from "@/lib/quiz-engine";
import {
  AmbientTheme,
  isSanctuaryAudioRunning,
  playOptionPluck,
  playRevealChord,
  playStartChime,
  startAmbientSoundscape,
  stopAmbientSoundscape,
  unlockSanctuaryAudio,
} from "@/lib/sanctuary-sound";
import { QuizDoc } from "@/types/quiz";
import ShareActionBar from "@/components/ShareActionBar";
import ResultShareCard from "@/components/ResultShareCard";
import QuizArtworkSlot from "@/components/QuizArtworkSlot";

type ChristmasBaseKey =
  | "starlight_box"
  | "hearth_ember"
  | "silver_key"
  | "nocturne_bloom";

const CHRISTMAS_BASE_KEYS: ChristmasBaseKey[] = [
  "starlight_box",
  "hearth_ember",
  "silver_key",
  "nocturne_bloom",
];

function resolveChristmasMagicGiftKey(
  quiz: QuizDoc,
  answerIds: string[]
): string {
  const totals: Record<ChristmasBaseKey, number> = {
    starlight_box: 0,
    hearth_ember: 0,
    silver_key: 0,
    nocturne_bloom: 0,
  };

  quiz.questions.forEach((question, index) => {
    const pickedId = answerIds[index];
    const picked = question.options.find((opt) => opt.id === pickedId);
    if (!picked?.scores) return;

    CHRISTMAS_BASE_KEYS.forEach((key) => {
      totals[key] += picked.scores[key] ?? 0;
    });
  });

  const ranked = CHRISTMAS_BASE_KEYS.map((key) => ({
    key,
    score: totals[key],
  })).sort((a, b) => b.score - a.score);

  const highest = ranked[0];
  const second = ranked[1];
  const lowest = ranked[ranked.length - 1];

  if (highest.score - lowest.score <= 2 && quiz.results.blank_scroll) {
    return "blank_scroll";
  }

  if (highest.score - second.score <= 2) {
    const pair = [highest.key, second.key].sort().join("+");
    if (
      pair === "nocturne_bloom+starlight_box" &&
      quiz.results.moonlight_hourglass
    ) {
      return "moonlight_hourglass";
    }
    if (
      pair === "hearth_ember+silver_key" &&
      quiz.results.brass_compass
    ) {
      return "brass_compass";
    }
    if (
      pair === "hearth_ember+starlight_box" &&
      quiz.results.cocoa_mug
    ) {
      return "cocoa_mug";
    }
  }

  return highest.key;
}

type AlchemyBaseKey =
  | "cedar_amber"
  | "champagne_moon"
  | "stardust_mint"
  | "peach_obsidian";

const ALCHEMY_BASE_KEYS: AlchemyBaseKey[] = [
  "cedar_amber",
  "champagne_moon",
  "stardust_mint",
  "peach_obsidian",
];

function resolveSoulAlchemyKey(quiz: QuizDoc, answerIds: string[]): string {
  const totals: Record<AlchemyBaseKey, number> = {
    cedar_amber: 0,
    champagne_moon: 0,
    stardust_mint: 0,
    peach_obsidian: 0,
  };

  quiz.questions.forEach((question, index) => {
    const pickedId = answerIds[index];
    const picked = question.options.find((opt) => opt.id === pickedId);
    if (!picked?.scores) return;

    ALCHEMY_BASE_KEYS.forEach((key) => {
      totals[key] += picked.scores[key] ?? 0;
    });
  });

  const ranked = ALCHEMY_BASE_KEYS.map((key) => ({
    key,
    score: totals[key],
  })).sort((a, b) => b.score - a.score);

  const highest = ranked[0];
  const second = ranked[1];
  const lowest = ranked[ranked.length - 1];

  // 四大維度極端平衡 -> 隱藏結局（ESTP / ESFP）
  if (highest.score - lowest.score <= 3 && quiz.results.iridescent_elixir) {
    return "iridescent_elixir";
  }

  // 雙維度融合魔藥（Ni / Ti / Si）
  if (highest.score - second.score <= 3) {
    const pair = [highest.key, second.key].sort().join("+");
    if (
      pair === "cedar_amber+peach_obsidian" &&
      quiz.results.earl_grey_rose
    ) {
      return "earl_grey_rose";
    }
    if (
      pair === "cedar_amber+champagne_moon" &&
      quiz.results.sparkling_ginkgo
    ) {
      return "sparkling_ginkgo";
    }
    if (
      pair === "peach_obsidian+stardust_mint" &&
      quiz.results.caramel_chamomile
    ) {
      return "caramel_chamomile";
    }
  }

  return highest.key;
}

const DEFAULT_INTROS: Record<string, string> = {
  "christmas-magic-gift":
    "冬夜微光灑落在秘境雪徑上，八份封存著不同心境的聖誕禮物正靜候著你。放慢呼吸，跟著直覺走進這場午夜占卜，看看此刻的靈魂最需要哪一份魔法陪伴。",
  "forbidden-grimoire":
    "午夜的煉金工坊裡，玻璃燒瓶正隨著細雨聲微微共鳴。每個人的靈魂都由兩層截然不同的成分調配而成——上層漂浮著應對世界的保護色，瓶底沉澱著深夜獨處時的真實底色。憑直覺投入八種神秘原料，看看你的靈魂會萃取出哪一瓶表裡反差魔藥。",
  "soul-sanctuary":
    "當喧囂與待辦事項把能量一點一滴抽乾，你的靈魂其實早有想去棲息的地方。走進夜空與花海交織的秘境，找出最適合你此刻喘息、回血與重啟的避難所。",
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

function getAmbientTheme(slug: string): AmbientTheme {
  if (slug.includes("christmas") || slug.includes("gift")) return "christmas";
  if (slug.includes("grimoire")) return "grimoire";
  return "sanctuary";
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
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [showMotes, setShowMotes] = useState(false);

  const resultCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const revealHandledRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const isFinished = hasStarted && answers.length >= initialQuiz.questions.length;
  const currentQuestion = initialQuiz.questions[stepIndex];

  let computedResult = null;
  if (isFinished) {
    if (initialQuiz.slug === "christmas-magic-gift") {
      computedResult =
        initialQuiz.results[resolveChristmasMagicGiftKey(initialQuiz, answers)] ??
        calculateQuizResult(initialQuiz, answers);
    } else if (initialQuiz.slug === "forbidden-grimoire") {
      computedResult =
        initialQuiz.results[resolveSoulAlchemyKey(initialQuiz, answers)] ??
        calculateQuizResult(initialQuiz, answers);
    } else {
      computedResult = calculateQuizResult(initialQuiz, answers);
    }
  }

  const computedResultKey = computedResult?.key ?? "";

  const introText =
    initialQuiz.intro?.trim() ||
    DEFAULT_INTROS[initialQuiz.slug] ||
    initialQuiz.subtitle;

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
      stopAmbientSoundscape();
    };
  }, []);

  useEffect(() => {
    const theme = getAmbientTheme(initialQuiz.slug);

    if (!soundEnabled) {
      stopAmbientSoundscape();
      return;
    }

    startAmbientSoundscape(true, theme).then((ok) => {
      if (ok) setAudioUnlocked(true);
    });

    const handleFirstInteraction = async () => {
      if (!soundEnabledRef.current) return;
      const unlocked = await unlockSanctuaryAudio();
      if (unlocked) {
        setAudioUnlocked(true);
        await startAmbientSoundscape(true, theme);
      }
    };

    window.addEventListener("touchstart", handleFirstInteraction, { passive: true });
    window.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
    window.addEventListener("click", handleFirstInteraction, { passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, [soundEnabled, initialQuiz.slug]);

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

    setShowMotes(true);
    const moteTimer = window.setTimeout(() => setShowMotes(false), 1450);

    return () => window.clearTimeout(moteTimer);
  }, [isFinished, initialQuiz.slug, computedResultKey]);

  const handleToggleSound = async () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      const unlocked = await unlockSanctuaryAudio();
      if (unlocked || isSanctuaryAudioRunning()) {
        setAudioUnlocked(true);
        await startAmbientSoundscape(true, getAmbientTheme(initialQuiz.slug));
      }
    } else {
      stopAmbientSoundscape();
    }
  };

  const handleStartQuiz = async () => {
    if (coverExiting) return;
    const unlocked = await unlockSanctuaryAudio();
    if (unlocked) setAudioUnlocked(true);
    playStartChime(soundEnabled);
    await startAmbientSoundscape(soundEnabled, getAmbientTheme(initialQuiz.slug));
    quizAnalytics.startQuiz(initialQuiz.slug, initialQuiz.category);
    setCoverExiting(true);

    transitionTimerRef.current = window.setTimeout(() => {
      setAnswers([]);
      setStepIndex(0);
      setStepDir(1);
      setPendingOptionId(null);
      setCoverExiting(false);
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
            aria-label={soundEnabled ? "關閉環境音與互動微音效" : "開啟環境音與互動微音效"}
            title={soundEnabled ? "環境音與微音效已開啟" : "音效已靜音"}
            onClick={handleToggleSound}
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

            {soundEnabled && !audioUnlocked && (
              <div
                style={{
                  marginTop: 10,
                  fontSize: 12,
                  color: "var(--ink-muted)",
                  opacity: 0.85,
                }}
              >
                ♪ 輕觸畫面任意處即可喚醒秘境環境音效（請確認手機未開啟靜音鍵）
              </div>
            )}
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
        </section>
      )}
    </main>
  );
}
