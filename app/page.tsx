"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEFAULT_QUIZZES } from "@/lib/quiz-engine";
import { QuizCategory, QuizDoc } from "@/types/quiz";
import QuizArtworkSlot from "@/components/QuizArtworkSlot";
import ParchmentCategoryTabs from "@/components/ParchmentCategoryTabs";

const WAX_SEAL_URL =
  "https://res.cloudinary.com/vzwvoik9/image/upload/v1797046326/Gemini_Generated_Image_.png";

function getCardVariant(slug: string, index: number) {
  if (slug.includes("grimoire")) return "grimoire" as const;
  if (slug.includes("sanctuary")) return "sanctuary" as const;
  if (slug.includes("christmas") || slug.includes("gift")) return "gift" as const;
  return index % 2 === 0 ? ("grimoire" as const) : ("sanctuary" as const);
}

export default function HomePage() {
  const [quizzes, setQuizzes] = useState<QuizDoc[]>(DEFAULT_QUIZZES);
  const [activeCategory, setActiveCategory] = useState<QuizCategory>("全部卷軸");
  const [slideDir, setSlideDir] = useState<1 | -1>(1);

  useEffect(() => {
    let active = true;
    async function loadQuizzes() {
      if (!isFirebaseConfigured) return;
      try {
        const q = query(
          collection(db, "quizzes"),
          where("status", "==", "published")
        );
        const snap = await getDocs(q);
        if (!active || snap.empty) return;
        const remote = snap.docs.map((d) => d.data() as QuizDoc);
        remote.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setQuizzes(remote);
      } catch {
        // 離線或尚未建立集合時保留預設卷軸
      }
    }
    loadQuizzes();
    return () => {
      active = false;
    };
  }, []);

  const featuredQuiz = useMemo(
    () => quizzes.find((q) => q.isFeatured) || quizzes[0],
    [quizzes]
  );

  const filteredQuizzes = useMemo(() => {
    if (activeCategory === "全部卷軸") return quizzes;
    if (activeCategory === "熱門占卜") {
      return [...quizzes].sort(
        (a, b) => (b.stats?.completions || 0) - (a.stats?.completions || 0)
      );
    }
    return quizzes.filter((q) => q.category === activeCategory);
  }, [quizzes, activeCategory]);

  return (
    <main>
      <header
        style={{
          textAlign: "center",
          padding: "16px 14px 22px",
          borderRadius: 18,
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(7, 11, 22, 0.72) 0%, rgba(7, 11, 22, 0.25) 75%, transparent 100%)",
        }}
      >
        <div
          style={{
            fontSize: 12,
            letterSpacing: "0.28em",
            color: "#E7C67A",
            marginBottom: 4,
            opacity: 0.9,
          }}
        >
          ✦ ☾ ✦
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(34px, 6.2vw, 50px)",
            fontWeight: 900,
            letterSpacing: "0.18em",
            background:
              "linear-gradient(180deg, #FFF9E4 0%, #E9C77B 55%, #B6873B 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 4px 18px rgba(0, 0, 0, 0.75))",
          }}
        >
          靈魂占卜室
        </h1>
        <p
          className="font-fell"
          style={{
            margin: "6px 0 0",
            color: "#EADEC6",
            fontSize: 14.5,
            fontStyle: "italic",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
          }}
        >
          THE SOUL DIVINATION CHAMBER ・ 翻開羊皮紙卷，探索靈魂深處的秘境
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 16,
          }}
        >
          <ParchmentCategoryTabs
            active={activeCategory}
            onChange={(next, dir) => {
              setSlideDir(dir);
              setActiveCategory(next);
            }}
          />
        </div>
      </header>

      {featuredQuiz && (
        <section
          className="scroll-sheet"
          style={{ padding: "8px 26px 12px", marginBottom: 24 }}
          aria-label="主打卷軸"
        >
          {WAX_SEAL_URL && (
            <img
              src={WAX_SEAL_URL}
              alt=""
              aria-hidden="true"
              style={{
                position: "absolute",
                right: 26,
                bottom: 22,
                width: 44,
                height: 44,
                objectFit: "contain",
                mixBlendMode: "multiply",
                opacity: 0.88,
                pointerEvents: "none",
                zIndex: 2,
              }}
            />
          )}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 22,
              padding: "4px 0",
            }}
          >
            <div style={{ flex: "1 1 360px" }}>
              <h2
                style={{
                  margin: "0 0 8px",
                  fontSize: "clamp(20px, 3.3vw, 26px)",
                  fontWeight: 900,
                  lineHeight: 1.35,
                  color: "var(--ink-primary)",
                }}
              >
                {featuredQuiz.title}
              </h2>
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 14,
                  color: "var(--ink-muted)",
                }}
              >
                {featuredQuiz.subtitle}
              </p>
              <div
                style={{
                  fontSize: 12.5,
                  color: "var(--ink-muted)",
                  marginBottom: 14,
                }}
              >
                預計 {featuredQuiz.estimatedMinutes} 分鐘 ・{" "}
                {(featuredQuiz.stats?.completions || 0).toLocaleString()} 人已占卜
              </div>
              <Link href={`/q/${featuredQuiz.slug}`} className="btn-wax">
                開啟卷軸 ✦ START QUIZ
              </Link>
            </div>

            <div style={{ flex: "0 1 255px", width: "100%" }}>
              <QuizArtworkSlot
                imageUrl={featuredQuiz.coverImage}
                alt={featuredQuiz.title}
                variant="featured"
                height={150}
              />
            </div>
          </div>
        </section>
      )}

      <div
        key={activeCategory}
        className="parchment-folio-stage"
        style={{ "--folio-dir": slideDir } as React.CSSProperties}
      >
        {filteredQuizzes.length > 0 ? (
          <section
            aria-label="卷軸目錄"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 18,
            }}
          >
            {filteredQuizzes.map((quiz, idx) => (
              <article
                key={quiz.slug}
                className="scroll-sheet"
                style={{
                  padding: "6px 16px 10px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <QuizArtworkSlot
                  imageUrl={quiz.coverImage}
                  alt={quiz.title}
                  variant={getCardVariant(quiz.slug, idx)}
                  height={126}
                />

                <h3
                  style={{
                    margin: "12px 0 12px",
                    fontSize: 15.5,
                    fontWeight: 900,
                    lineHeight: 1.45,
                    textAlign: "center",
                    color: "var(--ink-primary)",
                    flex: 1,
                  }}
                >
                  {quiz.title}
                </h3>

                <div style={{ textAlign: "center" }}>
                  <Link
  href={`/q/${quiz.slug}`}
  className="btn-parchment"
  style={{ width: "100%", justifyContent: "center" }}
>
  <span>翻開卷軸</span>
  <span className="btn-arrow">→</span>
</Link>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section
            className="scroll-sheet"
            aria-label="卷軸目錄"
            style={{
              padding: "32px 24px",
              textAlign: "center",
              color: "var(--ink-muted)",
              fontSize: 14.5,
            }}
          >
            ✦ 「{activeCategory}」的羊皮卷軸尚在封蠟撰寫中，敬請期待。
          </section>
        )}
      </div>
    </main>
  );
}